# SafeTaste

SafeTaste is an academic food-safety and ingredient-awareness prototype. Users
can upload a meal photo, view a clearly labeled simulated sample analysis, and
manage a food profile with allergies and dietary preferences. The project also
provides predefined recipe ideas filtered against scan ingredients and the
user's saved profile.

> **Demonstration notice:** The scanner does not analyze images or assess food
> safety. It shows a predefined sample result. Do not rely on it for real
> allergy or dietary decisions; always confirm ingredients and preparation
> details with the food provider.

## Features

- **Food scanning:** Capture or upload a photo to display a predefined,
  clearly labeled sample ingredient result compared with the user's profile.
- **Personal food profile:** Save allergies, dietary restrictions, preferences,
  and other food-related details.
- **Scan history:** Review saved scan photos and simulated sample ingredients
  and risk indicators. Uploaded photos are private to the account that
  owns each scan.
- **Recipe ideas:** Generate recipe suggestions from scan ingredients and the
  user's saved allergies and dietary restrictions.
- **Recipe visuals:** Recipe cards include illustrative food photography and
  ingredient maps. Photos are inspiration, not a guarantee of the suggested
  dish; maps present listed ingredients and do not verify them.
- **Sample content:** Clearly marked stock-photo examples help demonstrate the
  interface. All food-analysis output is sample data and never represents
  image recognition.
- **Responsive interface:** Navigate and scan from desktop, tablet, or mobile
  layouts.

## Technology

| Area | Technologies |
| --- | --- |
| Client | React, TypeScript, Vite, Tailwind CSS, Radix UI |
| Client state and routing | TanStack React Query, Wouter |
| Server | Node.js, Express, TypeScript |
| Database access | Drizzle ORM, PostgreSQL |
| Local development database | PGlite (PostgreSQL-compatible) |
| Authentication | Email/password, bcryptjs, express-session, PostgreSQL session storage |
| Demonstration features | Predefined food analyses and recipe dataset; no AI provider |

## Project structure

```text
client/       React application, pages, components, and hooks
server/       Express API, authentication, demo routes, and storage
shared/       Shared API contracts and Drizzle database schemas
script/       Local development and production build scripts
dist/         Production build output (generated)
```

## Requirements

- Node.js **20.19+** or **22.12+**
- npm (included with Node.js)

## Install and run locally

Clone the repository and install dependencies:

```powershell
git clone https://github.com/MariemOmri216/SafeTaste-main.git
cd SafeTaste-main
npm install
```

Copy `.env.example` to `.env`. No AI provider or API key is required. With no
`DATABASE_URL`, the development stack uses a local PGlite database and requires
no separate PostgreSQL server. The Neon CLI link stores credentials in the
Git-ignored `.env.local`; when present, the development stack connects to that
database instead of starting PGlite.

The `npm run db:push`, `npm run start`, `npm run dev:server`, and `npm run dev`
commands load both `.env` and `.env.local`, with `.env.local` taking
precedence. Drizzle migrations use `DATABASE_URL_UNPOOLED` when available.

Start the full local development stack:

```powershell
npm run dev
```

Open [http://localhost:5000](http://localhost:5000). Without `DATABASE_URL`,
the development script starts persistent PGlite in `.local-db`, applies the
Drizzle schema locally, and runs the client and API together.

For a Neon database, set `DATABASE_URL` for application traffic and optionally
`DATABASE_URL_UNPOOLED` for schema operations. Apply the Drizzle schema with
`npm run db:push` before starting the app. For an existing database, back it up
first and review the schema changes; resolve duplicate case-insensitive emails
or orphaned user records before pushing.

Create an account at `/register`, then sign in at `/login`. Passwords are
hashed with bcryptjs. New passwords must contain at least 12 characters and
fit bcrypt's 72-byte input limit. Profiles, scans, recipes, and conversations
are scoped to their owning account.

The authentication API provides `POST /api/auth/register`,
`POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/user`.
Registration and login create PostgreSQL-backed server sessions; private
endpoints require the session cookie.

## Demonstration behavior

The food scanner accepts and stores uploaded photos, then selects a predefined
sample dish and compares its sample ingredients with the signed-in user's
saved allergies. The upload is not sent to an image recognition model or any
external provider. Results are marked **DEMONSTRATION / SIMULATED** and do not
assess a real meal or identify its contents.

Recipe ideas come from a predefined dataset, are filtered against saved
allergies and supported dietary preferences, and are saved to the user's
PostgreSQL account. Chat, image, and voice endpoints are demonstrations only;
they do not call paid AI services.

## Local data and photos

- PGlite database files are stored in `.local-db`.
- Uploaded scan photos and analysis records are stored in PostgreSQL and can
  only be retrieved by the account that owns the scan.
- Older scans created before photo storage was enabled remain in history
  without their original photo.
- Keep `.local-db` private and back it up if you use the local PGlite database.
  It is excluded from Git.

## Useful commands

```powershell
npm run dev       # Start the local database, API, and Vite client
npm run check     # Run the TypeScript check
npm run build     # Build the production client and server
npm start         # Start the production build
npm run db:push   # Apply the Drizzle schema (prefers DATABASE_URL_UNPOOLED)
npm run test:auth # Test registration, login, logout, and authorization
```

Production requires `DATABASE_URL` and a random `SESSION_SECRET` of at least
32 characters. Sessions are stored in PostgreSQL; cookies are HTTP-only,
SameSite=Lax, and Secure in production. The application does not require an
AI service or API key.
