# LT Prompter

LT Prompter is an Angular 18 progressive web app for language teachers. It builds prompts locally from form values and language-specific templates. The German interface supports English, French, Italian and Spanish at CEFR levels A1–C2, including intermediate “+” levels.

Teachers copy the prompt to their preferred AI tool. If the prompt refers to a source file, they attach it **in that tool**. See the [teacher’s guide](app-description.md) for all nine editors and the library workflow.

## Local development

Use Node.js 22 (see `.nvmrc`) and npm. Local browser tests use Google Chrome.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). The development server reloads changed files. Only production builds enable the Angular service worker.

| Command | What it runs |
| --- | --- |
| `npm test` | Jasmine and Karma in watch mode |
| `npm run test:ci` | One unit test run in headless Chrome |
| `npm run e2e` | Playwright in Chrome, starting the development server if needed |
| `npm run build` | Angular production build and service worker postprocessing |

## Code map

- [Routes](src/app/app.routes.ts) lazy-load standalone Angular Material components. Use German UI text, reactive forms, signals and Angular's built-in control flow.
- [Shared editor components](src/app/components/shared/) handle language and level fields, output options, the editable result and the save dialog. `BaseExerciseComponent` captures the editor settings when generating a prompt. Saving stores the displayed text alongside that snapshot.
- [PromptTemplateService](src/app/services/prompt-template.service.ts) composes prompts from [templates](src/app/templates/) and typed [models](src/app/models/). Keep template behavior covered by unit tests and exercise the full workflow in [Playwright](e2e/smoke.spec.ts).
- [Learning goals and checks](src/app/templates/didactic-guidance.ts) and [level guidance](src/app/templates/level-guidance.ts) are separate from the teacher-approved exercise instructions, solutions and [file formats](src/app/templates/output-format-prompts.ts). Older grammar and reading snapshots use the default goal when reopened. Regeneration leaves the saved text untouched.
- [Worksheet guidance](src/app/templates/worksheet-guidance.ts) covers handwriting and answer length across languages. Grammar lists belong to individual phenomena. The editor keeps the original text for reopening and parses entries for generation, preserving multi-word verbs, order and duplicates.
- [Mindmap and puzzle editors](src/app/components/markdown-editor/) share form controls. Both support German and an optional CEFR level. BAF Maps consumes a Markdown outline with one H1, H2 branches and bullet entries. Puzzle Maker accepts a dropped plain-text `.md` in an open puzzle or a pasted list. Use headerless word–clue pairs separated by a single comma, or one search word per line. The file picker in Puzzle Maker filters out `.md`.
- [LibraryService](src/app/services/library.service.ts) persists prompts in the IndexedDB `library` store. [Library import](src/app/services/library-import.ts) validates JSON backups. Settings and the last seen version live in local storage.
- [Theme](src/styles/theme.scss) and [shared editor styles](src/styles/_editors.scss) define colors, typography and responsive layout.

## Production and releases

Netlify publishes `dist/lt-prompter/browser` using `npm run build`. The [postbuild script](scripts/unhash-index.mjs) removes only the `index.html` hash from `ngsw.json` because Netlify can modify the served HTML. The service worker still caches the page and checks the other assets.

For a release, move the previous `CURRENT_VERSION` into [changelog history](src/app/components/changelog/history.ts). Update [the current entry](src/app/services/version.service.ts) with the next ID, date and German release notes. Keep the version in sync with both [environment files](src/environments/), `package.json` and the root package in `package-lock.json`.

Run the checks above. To verify offline use, serve the production output over localhost or HTTPS with an SPA fallback, let the service worker finish caching, then reload offline and try generating and reopening a saved prompt.
