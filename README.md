# Scholar Web

The React front end for Scholar. It talks to [scholar-api](../scholar-api) over HTTP with JWT auth and
deploys to Azure Static Web Apps.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router · TanStack Query ·
React Hook Form + Zod · openapi-fetch (typed from the API's OpenAPI document)

## Run locally

1. Start the API (`scholar-api`, the `http` profile on `http://localhost:5198`).
2. Install and start the app:
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173.

In development the app calls `/api/...` on its own origin and Vite forwards it to the API, so there's
no CORS or HTTPS certificate setup. To use the API's `https` profile instead, create `.env.local` with
`API_PROXY_TARGET=https://localhost:7089`.

## Scripts

| Command             | What it does                                                                |
| ------------------- | --------------------------------------------------------------------------- |
| `npm run dev`       | Dev server with hot reload                                                  |
| `npm run build`     | Type-check and build to `dist/`                                             |
| `npm run lint`      | Lint with oxlint                                                            |
| `npm run format`    | Format every file with Prettier (CI fails on unformatted files)             |
| `npm run api:types` | Regenerate `src/@types/api.ts` from the running API (run after API changes) |

## Structure

```
src/
├── @types/        Global types: generated API types (api.ts), paging, Vite env
├── assets/        Styles, images, fonts
├── components/    Reusable UI: ui/ primitives, the generic data-table/, errors/ (error screens)
├── constants/     App-wide constants: env, roles, navigation, paging, validation messages
├── context/       Global providers (AuthProvider)
├── features/      One folder per business area (auth, dashboard, lookups, sections, …)
│   └── <area>/
│       ├── components/   UI used only by this feature
│       ├── hooks/        TanStack Query hooks and query keys
│       ├── services/     API calls for this feature
│       ├── types/        Types for this feature
│       └── index.ts      The feature's public API; import from here
├── hooks/         App-wide hooks (useAuth)
├── layouts/       MainLayout (top bar + sidebar), AuthLayout, layout components
├── pages/         Route screens that put features and layouts together
├── routes/        Router config, auth guards and error boundaries
├── services/      API client (tokens + refresh), errors, query client, stale-build reload, error logging
├── utils/         Pure helpers, and the shared form schema fields (validation.ts)
├── App.tsx        Providers and router
└── main.tsx       Entry point
```

**Adding a feature:**

1. Create `features/<area>/` with `services/` (API calls), `hooks/` (queries and mutations), `types/`,
   `components/`, and an `index.ts` that exports them.
2. Build the screen in `pages/<Area>Page.tsx`, importing only from `@/features/<area>`.
3. Register it in `pages` in `src/routes/index.tsx`.

The sidebar link already exists in `constants/navigation.ts`; until a page is registered it shows "Coming soon".

**Forms:** build schemas from the shared fields in `utils/validation.ts` (`requiredText`, `optionalText`,
`requiredEmail`, `optionalEmail`, `instituteIdField`), so a rule reads the same on every form; their
messages are in `constants/validation.ts`. A super admin's institute picker is `InstituteCombobox` from
`@/features/lookups`, which loads the institutes itself.

**Formatting:** Prettier (`.prettierrc.json`) and `.editorconfig`: no semicolons, single quotes, 140
columns, LF line endings (`.gitattributes` keeps LF on Windows checkouts too). Turn on format-on-save in
your editor, or run `npm run format` before committing.

## Auth

- The access token is kept in memory. The refresh token is an `HttpOnly` cookie the API sets on
  `/api/v1/auth`, so no script can read it; a reload trades it for a new session. Sign-in, refresh and
  sign-out send `credentials: 'include'`.
- Sign-in and refresh return only tokens. The signed-in user's details (avatar menu, roles, institute)
  come from `GET /api/v1/auth/me`, which needs the access token.
- `localStorage` holds only a `scholar.hasSession` flag (no secret), so a visitor who never signed in
  goes straight to the sign-in page instead of attempting a refresh.
- On a 401 the client refreshes once and replays the request.
- Only one refresh runs at a time, across all open tabs (a Web Lock). Every tab sends the same cookie,
  and the API rotates refresh tokens and treats reuse of an old one as theft, which would sign the user
  out everywhere. A tab that waited for the lock reuses the session another tab just obtained (shared
  over a `BroadcastChannel`).
- The session ends when the API rejects the refresh cookie (400/401/403) or any tab signs out (the
  flag's removal reaches the other tabs). A 5xx, 429 or network error keeps it for the next attempt.
- The cookie is `SameSite=None; Secure` because the app and the API are on different sites, which
  makes it a third-party cookie. Browsers that block those (Safari) can't refresh, so a reload there
  needs a new sign-in. Serving both from one site (custom domains such as `app.` and `api.` of one
  domain) fixes that.

## Errors and deploys

- A page that throws or fails to load shows an error in place of the page; the top bar and sidebar
  stay, so the user can go elsewhere (`PageErrorBoundary` in `routes/error-boundaries.tsx`). Failures
  outside a page (guards, layouts, the login page) fill the window, and `AppErrorBoundary` catches
  anything above the router, so the app never goes blank.
- A deploy replaces every hashed chunk, so a tab opened before it can't load pages it hasn't visited.
  When that happens the page reloads once, on the page the user asked for, and shows "Updating" while
  the new build loads (`services/stale-build.ts`). It doesn't reload while offline (the page opens once
  the connection is back), and it won't reload again within 30 seconds, so a broken deploy shows an
  error with a Reload button instead of looping.
- Every error a boundary catches goes through `logError` (`services/error-reporting.ts`), which logs
  it to the console and, when `VITE_SENTRY_DSN` is set, reports it to Sentry. Sentry also reports
  errors no boundary sees (unhandled promise rejections, errors in event handlers).
- Sentry loads as its own chunk after the first render, so it never delays the app. A build without a
  DSN leaves it out entirely. Reports carry the environment (stage or production), the commit and the
  signed-in user's id and institute id. Names and email addresses are never sent.

## Deploy (Azure Static Web Apps)

| Workflow            | Trigger                               | Does                                                                      |
| ------------------- | ------------------------------------- | ------------------------------------------------------------------------- |
| `build.yml`         | Pull request into `stage` or `master` | Lint, format check + build                                                |
| `deploy-stage.yml`  | Push to `stage`                       | Build against the stage API, deploy to the stage Static Web App           |
| `deploy-master.yml` | Push to `master`                      | Build against the production API, deploy to the production Static Web App |

GitHub settings (**Settings → Secrets and variables → Actions**):

| Kind     | Name                                         | Value                                                       |
| -------- | -------------------------------------------- | ----------------------------------------------------------- |
| Secret   | `AZURE_STATIC_WEB_APPS_API_TOKEN_STAGE`      | Stage Static Web App → Overview → _Manage deployment token_ |
| Secret   | `AZURE_STATIC_WEB_APPS_API_TOKEN_PRODUCTION` | Same, from the production Static Web App                    |
| Variable | `API_URL_STAGE`                              | e.g. `https://scholar-api-stage.azurewebsites.net`          |
| Variable | `API_URL_PRODUCTION`                         | e.g. `https://scholar-api.azurewebsites.net`                |
| Variable | `SENTRY_DSN_STAGE`                           | Optional: the Sentry project's DSN for stage                |
| Variable | `SENTRY_DSN_PRODUCTION`                      | Optional: the Sentry project's DSN for production           |

On each API Web App, set `Cors__AllowedOrigins__0` and `Frontend__BaseUrl` to this app's URL.
`public/staticwebapp.config.json` sends every unknown path to `index.html` so deep links work.
