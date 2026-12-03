# QazaqTech Translator (VS Code extension)

Select an English IT term in any editor, press `Ctrl+Alt+K` (`Cmd+Alt+K` on macOS) or right-click
and choose **QazaqTech: Translate to Kazakh**. The Kazakh translation and a short explanation appear
in a notification, with buttons to copy the translation or show a code example.

## How it works

```
 VS Code editor                 this extension                      QazaqTech backend        PostgreSQL
┌──────────────┐  selection  ┌─────────────────────┐  HTTP GET   ┌───────────────────┐  SQL  ┌──────────┐
│ "framework"  │ ──────────► │ src/extension.ts    │ ──────────► │ Spring Boot :8080 │ ────► │ terms    │
└──────────────┘             │  1. read selection  │  /api/terms │ TermService.search│       │ table    │
        ▲                    │  2. read apiUrl     │  /search?   └───────────────────┘       └──────────┘
        │ notification       │  3. call the API    │  word=...            │
        └─────────────────── │  4. show the result │ ◄────────────────────┘ JSON list of terms
                             └─────────────────────┘
```

- **The extension has no dictionary of its own.** Every translation is looked up live from the
  backend, the same one the website uses. Add a term to the database and it shows up in VS Code
  immediately, with no extension update.
- **It never reads your files.** Only the text you selected (at most 100 characters, one line) is
  sent to the backend, as the `word` query parameter.
- **Matching is done by the backend.** It searches English name, Kazakh translation, tags
  (synonyms such as `regex` or `k8s`), and explanation, ignoring case and punctuation. An exact
  match is shown straight away; if several terms match you pick one from a list.

### Where the configuration lives

There is exactly one setting, and it is stored by VS Code itself, not by the extension:

| Setting | Default | Meaning |
|---|---|---|
| `qazaqtech.apiUrl` | `http://127.0.0.1:8080` | Address of the Spring Boot backend |

- It is stored in VS Code's **User settings** (`settings.json`), so it applies to every window.
  A workspace's `.vscode/settings.json` may override it for one project. **Set Backend URL** saves
  the new address in the same place the current value comes from, so the change always takes effect
  (before version 1.2.0 it always saved to User settings, and a workspace value silently won).
- The extension reads the value **each time you translate**, so a change takes effect immediately.
  No reload and no restart are needed.
- The value is cleaned up automatically: a missing `http://`, a trailing `/`, or a pasted
  `/api/terms` suffix are all fixed.

### Files

| File | Purpose |
|---|---|
| `package.json` | The extension manifest: commands, the right-click menu entry, the `Ctrl+Alt+K` key binding and the `qazaqtech.apiUrl` setting |
| `src/extension.ts` | All of the logic (translate, Set Backend URL, Check Connection, error messages) |
| `.vscode/launch.json` | The **Run Extension** debug configuration used by F5 when this folder is open (the repository root has its own copy) |
| `out/extension.js` | Compiled output. Created by `npm run compile`. VS Code runs *this*, not the `.ts` file |

## Setup, step by step

You need Node.js 22+, VS Code 1.85+, and the backend running (see the main README).

1. **Start the backend first.** In `backend/`: `mvn spring-boot:run`. Check it in a browser:
   <http://127.0.0.1:8080/api/terms/search?word=api> must show JSON, not an error page.
2. **Install and compile the extension:**
   ```powershell
   cd vscode-extension
   npm install
   npm run compile
   ```
   After this the file `out/extension.js` must exist.
3. **Open the project in VS Code** (File → Open Folder). Either folder works: the whole `QazaqTech`
   folder (it uses `QazaqTech/.vscode/launch.json`) or only `vscode-extension` (it uses
   `vscode-extension/.vscode/launch.json`). Both compile the extension and start it.
4. **Press `F5`.** A second window titled **[Extension Development Host]** opens. The extension is
   active **only in that window**.
5. **In the Extension Development Host window**, run **Ctrl+Shift+P → QazaqTech: Check Connection**.
   You should see *"connected to http://127.0.0.1:8080"*. If you see an error, it names the problem
   and has buttons to fix it (see Troubleshooting).
6. Open any file, select `framework`, and press `Ctrl+Alt+K`.

### Changing the backend address

Use any one of these (in the Extension Development Host window or in a normal VS Code with the
extension installed):

- **Ctrl+Shift+P → QazaqTech: Set Backend URL**. It validates the address, saves it, and tests the
  connection straight away. This is the easiest way.
- Settings UI: **Ctrl+,** → search `qazaqtech.apiUrl`.
- `settings.json`: `"qazaqtech.apiUrl": "http://192.168.1.20:8080"`.

### Installing it permanently (no F5)

```powershell
cd vscode-extension
npm run package            # creates qazaqtech-translator-1.2.0.vsix
code --install-extension qazaqtech-translator-1.2.0.vsix
```

Restart VS Code once. After this the extension works in every normal window.

## Troubleshooting

| What you see | Cause | Fix |
|---|---|---|
| Nothing happens, the command is missing from the menu and palette | Running in the wrong window, or `out/` was never built | Run `npm run compile`, open the `vscode-extension` folder, press `F5` and use the **[Extension Development Host]** window |
| Pressing `F5` does nothing useful or asks to pick an environment | A folder without a launch configuration is open (for example `backend/`) | Open the `QazaqTech` folder or the `vscode-extension` folder, then press `F5` |
| `F5` stops with *"The preLaunchTask … terminated with exit code 1"* | `npm install` was never run, so `tsc` is missing | In `vscode-extension/` run `npm install`, then press `F5` again |
| **Set Backend URL** saved a new address but the old one is still used | Before 1.2.0: a workspace `.vscode/settings.json` overrode the user setting | Update to 1.2.0, or delete `qazaqtech.apiUrl` from the workspace `settings.json` |
| *Cannot reach the backend at …* | The backend is not running, or runs on another port | Start it with `mvn spring-boot:run`, then **QazaqTech: Check Connection** |
| *Cannot reach the backend* although the backend **is** running, and the address contains `localhost` | `localhost` resolves to IPv6 (`::1`) on some Windows machines, while the backend listens on IPv4 | **QazaqTech: Set Backend URL** → `http://127.0.0.1:8080` (this is now the default) |
| *Reported an error (HTTP 500)* | The backend is up but cannot reach PostgreSQL | Start PostgreSQL, check `DB_PASSWORD`, and look at the backend terminal |
| *Is not the QazaqTech backend (HTTP 404)* | The address answers, but something else runs on that port | Fix the port in **Set Backend URL** |
| *Did not answer in 5 seconds* | A firewall, VPN or wrong host drops the connection | Check the address and your network |
| *Not a valid backend address* | The setting contains something that is not an http(s) address | **QazaqTech: Set Backend URL** |
| *"…" was not found in the dictionary* | The term is not in the database | Add it (see the main README) or search for its synonym |

Backend on another machine? Make sure its firewall allows port 8080. The backend's CORS rule applies
only to the website (a browser), not to this extension.
