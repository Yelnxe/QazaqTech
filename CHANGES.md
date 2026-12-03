# What changed in this update

## How to apply it (Windows, PowerShell)

1. **Stop** the running backend and website (Ctrl+C in their terminals).
2. **Make a safety commit** of your current state:
   ```powershell
   cd C:\Users\User\Projects\QazaqTech
   git add .
   git commit -m "Before website rebuild"
   ```
3. **Delete your old `frontend\src` folder** (the new one replaces every file in it):
   ```powershell
   Remove-Item -Recurse -Force frontend\src
   ```
4. **Copy the contents of this zip's `QazaqTech` folder over your project** and choose *Replace* when asked.
   Your `frontend\package.json`, `frontend\node_modules`, `frontend\public` and `tsconfig*.json` stay as they are.
5. **Make sure Tailwind is installed** (this fixes the white, unstyled page):
   ```powershell
   cd frontend
   npm install tailwindcss @tailwindcss/vite
   npm run dev
   ```
6. **Start the backend** in a second terminal. The 78 new terms are added to the database automatically on startup:
   ```powershell
   cd backend
   mvn spring-boot:run
   ```
7. Open http://localhost:5173. Then commit:
   ```powershell
   git add .
   git commit -m "Add quiz, category pages, 78 new terms, fix Tailwind and extension setup"
   ```

---

## 1. The white, unstyled page (your screenshot)

**What you saw:** a white page, a default serif font, and almost-white text.

**Why:** Tailwind was not processing `index.css`. Without the Tailwind plugin, the browser does not
understand `@theme { ... }` and ignores it. Then `--color-ink` and `--font-sans` do not exist, so
`background-color: var(--color-ink)` fails (the background stays white) and `font-family` falls back
to the browser's serif. Only `color: #eef2ea` worked, which is why the text was almost white on white.

**Fix:**
- `frontend/vite.config.ts`: `tailwindcss()` is in `plugins`.
- `frontend/src/main.tsx`: imports `./index.css`.
- `npm install tailwindcss @tailwindcss/vite` (step 5 above).

## 2. More terms and better search

- **78 new terms**, so there are now **334**. Most are software engineering words: Specification, Functional and
  Non-functional requirements, Coupling, Cohesion, SOLID, DRY, Clean code, Singleton, Factory, Observer, MVC, UML, User story,
  Backlog, Kanban, Iteration, Git, Clone, Fork, Merge conflict, Hotfix, Semantic versioning, Code coverage, Mock,
  Regression testing, Linter, IDE, SDK, Build, Debugger, Breakpoint, Scope, Enum, Abstract class and more.
  They are in `backend/src/main/resources/data.sql` (the same file is copied to `database/seed.sql`).
- **"Implementation" was already in the database file.** If the website did not show it, the website was
  still using the old sample data instead of the backend. The new website always reads from the backend.
- **Search** (backend, `TermMatcher.java`) finds a term by English name, Kazakh translation, tags (synonyms,
  abbreviations, Russian names) or explanation. It ignores upper/lower case, extra spaces, hyphens and punctuation,
  and it works without Kazakh letters (`иске асыру` finds *Іске асыру*). Best matches come first.
- **If the search request fails**, the website searches the already loaded terms in the browser
  (`frontend/src/utils/text.ts → localSearch`), using the same text rules.

## 3. Separate category pages

- Each category has its own page: `#/dictionary/programming`, `#/dictionary/software-engineering`,
  `#/dictionary/web`, and so on. A tab row switches between them, and the search text is kept when you switch.
- The navigation bar has: Басты бет, Сөздік, Санаттар, VS Code, and a lime **Тест** button.
- `frontend/src/router.ts` is a small "hash router": it reads the part of the address after `#`. Changing
  it never reloads the page, so we need no extra library.

## 4. Quiz page (`#/quiz`)

- Settings: category, direction (English → Kazakh or Kazakh → English), type (4 choices or typing the answer), 5/10/20 questions.
- Wrong choices come **from the same category first**, so they look similar and the quiz is not too easy.
- Typed answers are compared with `normalize()`, so case, extra spaces and missing Kazakh letters do not count as mistakes.
- After every answer you see right or wrong, the correct answer, the explanation and an example.
- At the end you see your score, a list of your mistakes, **Retry mistakes** (a new quiz with only the missed words), **Restart** and **Change settings**.

## 5. VS Code extension: how it works and what was wrong

**How it works:** you select a word, then press `Ctrl+Alt+K` or right-click → *Translate to Kazakh*.
The extension sends only the selected text to `GET {apiUrl}/api/terms/search?word=...`. The backend searches PostgreSQL,
and the result appears in a notification. The extension has no dictionary of its own. Its only setting,
`qazaqtech.apiUrl`, is stored by VS Code in `settings.json` and is read again on every translation.

**Configuration problems found and fixed:**

| Problem | Fix |
|---|---|
| `F5` only worked when the `vscode-extension` folder itself was open. With the `QazaqTech` folder open, VS Code had no launch configuration, so nothing started | New `QazaqTech/.vscode/launch.json` and `tasks.json`: F5 now compiles and starts the extension from the project root too |
| **Set Backend URL** always saved to *User* settings. If a folder had `qazaqtech.apiUrl` in its own `.vscode/settings.json`, that value won and the new address was ignored | It now saves where the current value lives (`settingTarget` in `extension.ts`) and shows where it saved |
| The backend allowed the website only on port 5173. When Vite moved to 5174 (because 5173 was busy), every request was blocked by CORS | `CorsConfig.java` allows any port on `localhost` / `127.0.0.1` |
| A wrong URL such as `/api/termz` returned **500** instead of **404**, so the extension's "this is not the QazaqTech backend" message never appeared, and real server errors were not printed | `GlobalExceptionHandler.java` returns 404 and 405 correctly and prints unexpected errors in the backend terminal |

## 6. Other cleanups

- Backend methods renamed from `get_all` / `get_by_id` to `getAll` / `getById`. Java uses camelCase.
- The website uses `http://127.0.0.1:8080` by default, the same as the extension.
- Long code examples on cards now wrap instead of being cut off, and cards no longer stick out of the screen on phones.

## Files

| File | Status |
|---|---|
| `frontend/index.html`, `frontend/vite.config.ts` | replaced |
| `frontend/src/**` | **all new**: delete your old `src` first |
| `backend/src/main/resources/data.sql`, `database/seed.sql` | 78 terms added |
| `backend/.../CorsConfig.java`, `GlobalExceptionHandler.java`, `TermService.java`, `TermController.java` | changed |
| `vscode-extension/src/extension.ts`, `package.json` (version 1.2.0), `README.md` | changed |
| `.vscode/launch.json`, `.vscode/tasks.json` (in the project root) | new |
| `README.md` | updated |
