import * as vscode from 'vscode'

type Term = {
  id: number
  englishTerm: string
  kazakhTranslation: string
  kazakhExplanation: string
  category: string
  example: string | null
  tags?: string[]
}

const MAX_LENGTH = 100
const TIMEOUT_MS = 5000
// 127.0.0.1 and not "localhost": on many Windows machines "localhost" resolves to the IPv6
// address ::1 first, while the Spring Boot backend listens on IPv4 only, so the connection fails.
const DEFAULT_API_URL = 'http://127.0.0.1:8080'
const SETTING = 'apiUrl'
const SETTING_ID = 'qazaqtech.apiUrl'

const SET_URL_BUTTON = 'Set backend URL'
const OPEN_SETTINGS_BUTTON = 'Open Settings'

class ConfigError extends Error {}

class HttpError extends Error {
  constructor(readonly status: number) {
    super(`Server responded with status ${status}`)
  }
}

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * Cleans up what the user typed into the setting so that common mistakes still work:
 *   "localhost:8080"                 -> "http://localhost:8080"   (missing http://)
 *   "http://127.0.0.1:8080/"         -> "http://127.0.0.1:8080"   (trailing slash)
 *   "http://127.0.0.1:8080/api/terms"-> "http://127.0.0.1:8080"   (pasted a full endpoint)
 * Returns undefined when the text cannot be an http(s) address at all.
 */
function normalizeApiUrl(raw: string): string | undefined {
  let text = raw.trim()
  if (text === '') {
    return undefined
  }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    text = `http://${text}`
  }
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return undefined
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return undefined
  }
  const path = url.pathname.replace(/\/+$/, '').replace(/\/api(\/.*)?$/, '')
  return `${url.protocol}//${url.host}${path}`
}

function getApiUrl(): string {
  const raw = vscode.workspace.getConfiguration('qazaqtech').get<string>(SETTING, DEFAULT_API_URL)
  const value = raw.trim() === '' ? DEFAULT_API_URL : raw
  const normalized = normalizeApiUrl(value)
  if (!normalized) {
    throw new ConfigError(
      `QazaqTech: "${value}" is not a valid backend address. Use something like ${DEFAULT_API_URL}.`,
    )
  }
  return normalized
}

// ---------------------------------------------------------------------------
// Talking to the backend
// ---------------------------------------------------------------------------

async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      throw new HttpError(response.status)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

function searchTerm(word: string, apiUrl: string): Promise<Term[]> {
  return getJson<Term[]>(`${apiUrl}/api/terms/search?word=${encodeURIComponent(word)}`)
}

/** Turns a low-level failure into a sentence that tells the user what to do next. */
function describeError(error: unknown, apiUrl: string): string {
  if (error instanceof ConfigError) {
    return error.message
  }
  if (error instanceof HttpError) {
    if (error.status === 404) {
      return `QazaqTech: ${apiUrl} answered, but it is not the QazaqTech backend (HTTP 404). Check the address and port.`
    }
    if (error.status >= 500) {
      return `QazaqTech: the backend at ${apiUrl} reported an error (HTTP ${error.status}). Look at the backend terminal; a stopped PostgreSQL database is the usual cause.`
    }
    return `QazaqTech: the backend at ${apiUrl} refused the request (HTTP ${error.status}).`
  }
  if (error instanceof Error && error.name === 'AbortError') {
    return `QazaqTech: the server did not answer in ${TIMEOUT_MS / 1000} seconds. Check that the backend is running at ${apiUrl}.`
  }
  // Node's fetch hides the real reason inside error.cause (ECONNREFUSED, ENOTFOUND, ...).
  const code = (error as { cause?: { code?: string } } | undefined)?.cause?.code
  if (code === 'ENOTFOUND') {
    return `QazaqTech: the host name in ${apiUrl} cannot be found. Check the address for typos.`
  }
  const localhostHint = /\/\/localhost[:/]/i.test(apiUrl)
    ? ' Your address uses "localhost"; try 127.0.0.1 instead.'
    : ''
  return `QazaqTech: cannot reach the backend at ${apiUrl}. Start the Spring Boot server (mvn spring-boot:run) and try again.${localhostHint}`
}

async function showError(message: string): Promise<void> {
  const choice = await vscode.window.showErrorMessage(message, SET_URL_BUTTON, OPEN_SETTINGS_BUTTON)
  if (choice === SET_URL_BUTTON) {
    await vscode.commands.executeCommand('qazaqtech.setApiUrl')
  } else if (choice === OPEN_SETTINGS_BUTTON) {
    await vscode.commands.executeCommand('workbench.action.openSettings', SETTING_ID)
  }
}

// ---------------------------------------------------------------------------
// Translate command
// ---------------------------------------------------------------------------

async function pickTerm(word: string, results: Term[]): Promise<Term | undefined> {
  const exact = results.find((t) => t.englishTerm.toLowerCase() === word.toLowerCase())
  if (exact) {
    return exact
  }
  if (results.length === 1) {
    return results[0]
  }
  const items = results.slice(0, 20).map((t) => ({
    label: t.englishTerm,
    description: t.kazakhTranslation,
    detail: t.category,
    term: t,
  }))
  const picked = await vscode.window.showQuickPick(items, {
    placeHolder: `Several terms match "${word}". Choose one`,
    matchOnDescription: true,
  })
  return picked?.term
}

async function showTerm(term: Term): Promise<void> {
  const message = `${term.englishTerm} → ${term.kazakhTranslation}\n${term.kazakhExplanation}`
  const copy = 'Copy translation'
  const example = 'Show example'
  const buttons = term.example ? [copy, example] : [copy]

  const choice = await vscode.window.showInformationMessage(message, ...buttons)

  if (choice === copy) {
    await vscode.env.clipboard.writeText(term.kazakhTranslation)
    vscode.window.setStatusBarMessage(`Copied: ${term.kazakhTranslation}`, 3000)
  } else if (choice === example && term.example) {
    await vscode.window.showInformationMessage(`${term.englishTerm}: ${term.example}`)
  }
}

async function translateSelection(): Promise<void> {
  const editor = vscode.window.activeTextEditor
  if (!editor) {
    vscode.window.showWarningMessage('QazaqTech: open a file and select an English IT term first.')
    return
  }

  const word = editor.document.getText(editor.selection).trim()

  if (word === '') {
    vscode.window.showWarningMessage('QazaqTech: no word selected. Select an English IT term first.')
    return
  }
  if (word.length > MAX_LENGTH || word.includes('\n')) {
    vscode.window.showWarningMessage('QazaqTech: please select a single word or a short term, not a whole block of code.')
    return
  }

  let apiUrl = DEFAULT_API_URL
  try {
    apiUrl = getApiUrl()
    const url = apiUrl
    const results = await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `QazaqTech: searching "${word}"…` },
      () => searchTerm(word, url),
    )

    if (results.length === 0) {
      vscode.window.showInformationMessage(`QazaqTech: "${word}" was not found in the dictionary.`)
      return
    }

    const term = await pickTerm(word, results)
    if (term) {
      await showTerm(term)
    }
  } catch (error) {
    await showError(describeError(error, apiUrl))
  }
}

// ---------------------------------------------------------------------------
// Configuration commands
// ---------------------------------------------------------------------------

async function checkConnection(): Promise<void> {
  let apiUrl = DEFAULT_API_URL
  try {
    apiUrl = getApiUrl()
    const url = apiUrl
    const results = await vscode.window.withProgress(
      { location: vscode.ProgressLocation.Notification, title: `QazaqTech: connecting to ${url}…` },
      () => searchTerm('api', url),
    )
    vscode.window.showInformationMessage(
      `QazaqTech: connected to ${apiUrl}. The dictionary is working (test search found ${results.length} term${results.length === 1 ? '' : 's'}).`,
    )
  } catch (error) {
    await showError(describeError(error, apiUrl))
  }
}

/**
 * Where the setting must be saved so that it actually takes effect.
 *
 * VS Code reads a setting in this order: Workspace settings win over User settings.
 * The old code always saved to User settings. If the opened folder had its own
 * "qazaqtech.apiUrl" in .vscode/settings.json, the new address was saved but ignored,
 * so "Set Backend URL" seemed to do nothing. Now we save where the active value lives.
 */
function settingTarget(config: vscode.WorkspaceConfiguration): vscode.ConfigurationTarget {
  const info = config.inspect<string>(SETTING)
  if (info !== undefined && info.workspaceValue !== undefined && vscode.workspace.workspaceFolders !== undefined) {
    return vscode.ConfigurationTarget.Workspace
  }
  return vscode.ConfigurationTarget.Global
}

async function setApiUrl(): Promise<void> {
  const config = vscode.workspace.getConfiguration('qazaqtech')
  const current = config.get<string>(SETTING, DEFAULT_API_URL)

  const input = await vscode.window.showInputBox({
    title: 'QazaqTech backend address',
    prompt: 'Address where the Spring Boot backend is running',
    value: current,
    placeHolder: DEFAULT_API_URL,
    ignoreFocusOut: true,
    validateInput: (text) =>
      normalizeApiUrl(text) ? undefined : 'Enter an address like http://127.0.0.1:8080',
  })
  if (input === undefined) {
    return
  }

  const normalized = normalizeApiUrl(input) ?? DEFAULT_API_URL
  const target = settingTarget(config)
  await config.update(SETTING, normalized, target)
  const where = target === vscode.ConfigurationTarget.Workspace ? 'workspace settings' : 'user settings'
  vscode.window.setStatusBarMessage(`QazaqTech: backend address saved to ${where}`, 4000)
  await checkConnection()
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('qazaqtech.translate', translateSelection),
    vscode.commands.registerCommand('qazaqtech.setApiUrl', setApiUrl),
    vscode.commands.registerCommand('qazaqtech.checkConnection', checkConnection),
  )
}

export function deactivate(): void {}
