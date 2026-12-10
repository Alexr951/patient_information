# Patient Information

A single-page web app for providers to add, view, edit and delete patient records, backed by a local Supabase (Postgres) database.

## Quickstart

Prerequisites:

- Node.js LTS, version 22.13 or newer, with npm
- Docker Desktop, running

Steps, from the project folder:

1. Install dependencies:

   ```sh
   npm install
   ```

2. Start the local database. The first start downloads the Supabase Docker images, which takes a few minutes, then creates the schema and loads 50 synthetic patients:

   ```sh
   npx supabase start
   ```

3. Create your `.env` file from the example:

   ```sh
   cp .env.example .env
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env`.

4. Print the local connection details and copy the publishable key (it starts with `sb_publishable_`):

   ```sh
   npx supabase status
   ```

   Paste it into `.env` after `VITE_SUPABASE_PUBLISHABLE_KEY=`. Leave `VITE_SUPABASE_URL` as it is.

5. Start the app:

   ```sh
   npm run dev
   ```

6. Open the local URL that Vite prints, usually http://localhost:5173.

If the page shows "Missing environment variable …", step 3 or 4 was skipped. Restart `npm run dev` after editing `.env`.

Afterwards:

- `npm run db:reset` restores the initial 50 patients.
- `npx supabase stop` stops the database and keeps the data; `npx supabase start` brings it back.
- Supabase Studio, a database browser, runs at http://127.0.0.1:54323 while the database is up.

## Features

- Patient table with server-side pagination (20 per page, page controls above and below), sorting by name, date of birth and date added, and a multi-select status filter
- Case-insensitive search by last name
- Create and edit in a side drawer with one shared form, grouped into Name, Details and Address; closing the drawer clears the form and its errors
- Field-level validation messages that match the database rules
- Delete from the edit drawer, behind a confirmation
- Success and error notifications for every save and delete, including the database's own error message
- Table scrolls horizontally on narrow screens

## Stack and why

- **React + TypeScript + Vite:** standard, fast setup; strict TypeScript catches mistakes at compile time
- **Refine (`@refinedev/core`, `@refinedev/antd`, `@refinedev/supabase`):** owns server state (fetching, pagination, sorting, filters, mutations, cache invalidation), so the app has almost no hand-written data plumbing
- **Ant Design 5:** complete component set (table, form, drawer, select) with accessible defaults; version 5 is the major `@refinedev/antd` supports
- **React 18.3:** antd 5 officially supports React 16–18; on React 19 it logs a compatibility warning and its click effects fail
- **Supabase (local, via the CLI in Docker):** real Postgres with a generated REST API, so the backend is the database schema itself; no server code to maintain
- **Generated types (`npm run db:types`):** one source of truth for the patient shape, status values and state codes
- **dayjs:** only to get today's date and to show "Date added" in local time; everywhere else dates are plain `YYYY-MM-DD` strings
- **ESLint (`typescript-eslint` strict type-checked + React hooks rules), Prettier, Vitest:** linting, formatting and unit tests in one `npm run check`

## Data model

One table, `patients` (`supabase/migrations/`):

| Column         | Type                  | Rules                                                              |
| -------------- | --------------------- | ------------------------------------------------------------------ |
| id             | uuid                  | primary key, generated                                             |
| first_name     | text                  | required, trimmed, 1–100 chars                                     |
| middle_name    | text                  | optional; if present, trimmed, 1–100 chars (never empty)           |
| last_name      | text                  | required, trimmed, 1–100 chars                                     |
| date_of_birth  | date                  | required, from 1900-01-01 to today                                 |
| status         | `patient_status` enum | required, no default: `inquiry`, `onboarding`, `active`, `churned` |
| street_address | text                  | required, trimmed, 1–200 chars                                     |
| city           | text                  | required, trimmed, 1–100 chars                                     |
| state          | `us_state` enum       | required: 50 states + DC                                           |
| postal_code    | text                  | required, `12345` or `12345-6789`                                  |
| created_at     | timestamptz           | set on insert                                                      |
| updated_at     | timestamptz           | set on insert, updated by a trigger                                |

- Every CHECK constraint is named `patients_<column>_<rule>` (e.g. `patients_postal_code_format`), so a raw database error explains itself.
- Row level security is on, with select, insert, update and delete policies for the `anon` role. `truncate` is revoked.

## Decisions and assumptions

- US-only addresses with a single street address line.
- Local-only with no login: a writable patient database must not be public before authentication exists.
- Patients can be deleted (hard delete) from the edit drawer after a confirmation. `truncate` stays revoked so the whole table can't be wiped through the API.
- Any status can change to any other status.
- The database enforces every rule; the form repeats them only to show clear messages next to each field. The form trims before saving.
- Dates of birth are plain ISO dates with no time zone. "Date added" is shown in the viewer's local time zone.
- Search is by last name only.
- Names accept any characters (accents, apostrophes, hyphens, spaces); only length and surrounding whitespace are checked.
- Date of birth uses the browser's native date field (`<input type="date">`), limited to 1900-01-01 through today.

## Known issues

- Patients with the same last name have no tiebreaker, so their order across page boundaries isn't guaranteed. Fix: a sort-name column or a secondary sort.
- In development, Refine logs one warning on load that the edit form has no `id`; the id is supplied when the drawer opens.
- When the database rejects a save, the error appears as a notification and also as an uncaught promise error in the browser console.

## Next steps

- Authentication and deployment, with policies scoped to signed-in providers
- Full-name search with a trigram index
- Status transition rules
- Audit history
- Soft delete instead of hard delete, for record retention
- Apartment/unit address line, and international addresses starting with Canada
- Location filter
- End-to-end tests

## Scripts

| Script                 | What it does                                               |
| ---------------------- | ---------------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                                  |
| `npm run build`        | Type-check and build for production                        |
| `npm run typecheck`    | TypeScript only                                            |
| `npm run lint`         | ESLint                                                     |
| `npm run format`       | Format all files with Prettier                             |
| `npm run format:check` | Check formatting without changing files                    |
| `npm run test`         | Run unit tests once (Vitest)                               |
| `npm run check`        | typecheck, lint, format:check and test                     |
| `npm run db:types`     | Regenerate `src/database.types.ts` from the local database |
| `npm run db:reset`     | Recreate the local database from the migration and seed    |

## Data and AI

- All patient data is synthetic, generated by Claude. Names and street addresses are fictional; city, state and ZIP combinations are real.
- Built with AI assistance.
