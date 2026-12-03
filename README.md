# QazaqTech

English to Kazakh IT terminology dictionary: a website and a VS Code extension that share one Spring Boot backend and one PostgreSQL database.

```
React website ──┐
                ├──► Spring Boot API ───► PostgreSQL
VS Code extension ┘     /api/terms/search?word=...
```

## Project structure

```
QazaqTech/
├── frontend/          React + Vite + TypeScript + Tailwind CSS
├── backend/           Spring Boot 3, Spring Data JPA, REST API
├── vscode-extension/  QazaqTech Translator (TypeScript)
├── database/          schema.sql and seed.sql (334 terms, 8 categories)
└── README.md
```

## Requirements

- JDK 17 or newer (you have 25)
- Maven 3.9+
- Node.js 22+
- PostgreSQL 16+
- VS Code

## Run it (3 terminals)

### 1. Database (once)

```powershell
psql -U postgres -c "CREATE DATABASE qazaqtech;"
```

The backend creates the table and loads the terms by itself on startup. To do it by hand instead, run `database/schema.sql` and `database/seed.sql` with `psql -U postgres -d qazaqtech -f <file>`.

### 2. Backend (terminal 1)

```powershell
cd backend
$env:DB_PASSWORD = "your_postgres_password"
mvn spring-boot:run
```

It starts on http://localhost:8080. Without `DB_PASSWORD` the default is `postgres123`.

### 3. Website (terminal 2)

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

If `npm install` has not been run since Tailwind was added, also run `npm install tailwindcss @tailwindcss/vite`.

### Website pages

| Address | Page |
|---|---|
| `#/` | Home: search bar, features, category cards |
| `#/dictionary` | All terms with live search |
| `#/dictionary/<slug>` | One category, e.g. `#/dictionary/software-engineering`. Tabs switch category and keep the search text |
| `#/categories` | All 8 categories |
| `#/quiz` | Quiz: English → Kazakh or Kazakh → English, multiple choice or typing, 5/10/20 questions, any category, instant feedback, score and "retry missed words" |
| `#/vscode` | How to set up the VS Code extension |

The part after `#` changes without reloading the page, so no router library and no server setup are needed (`frontend/src/router.ts`).

### 4. VS Code extension (terminal 3)

```powershell
cd vscode-extension
npm install
npm run compile
```

Then open the `QazaqTech` folder (or only `vscode-extension`) in VS Code and press **F5**. A new "Extension Development Host" window opens. In that window open any file, select a word such as `framework`, right-click and choose **Translate to Kazakh** (or press `Ctrl+Alt+K`).

In that window run **Ctrl+Shift+P → QazaqTech: Check Connection** to confirm the backend is reachable. To change the backend address use **QazaqTech: Set Backend URL** or the setting `qazaqtech.apiUrl` (default `http://127.0.0.1:8080`). How the extension works, how to install it permanently and a troubleshooting table are in [`vscode-extension/README.md`](vscode-extension/README.md).

## API

| Method | URL | Description |
|---|---|---|
| GET | `/api/terms` | All terms, sorted by English name. Optional `?category=Желілер` |
| GET | `/api/terms/search?word=inher` | Searches English name, Kazakh translation, tags (synonyms, abbreviations, Russian names) and the explanation. Ignores case, accents and punctuation (`front end` finds `Frontend`), and also finds Kazakh words typed without Kazakh letters (`мурагерлик` finds `Мұрагерлік`). Best matches first. Optional `&category=Желілер`. Empty list if nothing matches |
| GET | `/api/terms/{id}` | One term, or 404 |

Errors have this shape: `{ "timestamp": "...", "status": 400, "error": "Bad Request", "message": "..." }`.

Quick checks:

```powershell
curl "http://localhost:8080/api/terms/search?word=inheritance"
curl "http://localhost:8080/api/terms/1"
curl "http://localhost:8080/api/terms/9999"
curl "http://localhost:8080/api/terms/search?word="
```

## Adding a term

```sql
INSERT INTO terms (english_term, kazakh_translation, kazakh_explanation, category, example, tags)
VALUES ('Idempotency', 'Идемпотенттілік', 'Бір әрекетті бірнеше рет қайталағанда нәтиженің өзгермеуі.', 'Веб-әзірлеу', 'PUT /users/1', 'idempotent, retry, REST, идемпотентность');
```

`tags` is a comma-separated list of synonyms, abbreviations and Russian names. It is not shown on the website cards; it only helps search find the term (`regex` finds *Regular expression*, `k8s` finds *Orchestration*). Leave it as `''` if you have none.

The terms live in `backend/src/main/resources/data.sql` (copied to `database/seed.sql`, keep the two identical). On every backend start the file is applied with `ON CONFLICT (english_term) DO UPDATE SET tags = ...`, so new rows are added and tags of existing rows are refreshed, but translations you edited in the database are never overwritten. Databases created before tags existed get the new column automatically from `schema.sql`.

The new term shows up on the website and in VS Code without restarting anything.

## Test checklist

1. `/api/terms` returns 334 terms.
2. Searching `inher` returns Inheritance. Searching `implementation` returns Implementation first.
3. Searching `qqqq` returns `[]`. `front end`, `Front-End` and `frontend` all find Frontend; `иске асыру` finds Implementation.
4. An empty `word` returns 400. An unknown id returns 404.
5. Website: the page has the dark design (if it is white, Tailwind is not set up), search finds `implementation` and `иске асыру`, each category tab opens its own page, the quiz gives feedback and a score, stopping the backend shows the error message with a retry button.
6. Extension: a known word shows the translation, an unknown word shows "not found", no selection shows a warning, a stopped backend shows "cannot reach the backend" with **Set backend URL** and **Open Settings** buttons, and **QazaqTech: Check Connection** reports success when the backend runs.
7. Backend tests: `mvn test` runs `TermMatcherTest` (search rules).
