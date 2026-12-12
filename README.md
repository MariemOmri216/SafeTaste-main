# SafeTaste

SafeTaste is a food-safety and ingredient-awareness web application. Users can
photograph or upload a meal, review AI-identified ingredients and possible
concerns, and manage a food profile with allergies and dietary preferences.
The project also provides recipe ideas based on scan ingredients and the
user's saved profile.

> **Food-safety notice:** Image analysis is informational, not a medical
> assessment or a guarantee. A photo may not reveal hidden ingredients or
> cross-contact. Always confirm ingredients and preparation details with the
> food provider.

## Features

- **Food scanning:** Capture a photo or upload an image for ingredient
  identification and a personalized food-safety assessment.
- **Personal food profile:** Save allergies, dietary restrictions, preferences,
  and other food-related details.
- **Scan history:** Review saved scan photos, detected ingredients, assessments,
  and possible concerns. Newly analyzed photos are private to the account that
  owns each scan.
- **Recipe ideas:** Generate recipe suggestions from scan ingredients and the
  user's saved allergies and dietary restrictions.
- **Recipe visuals:** Recipe cards include illustrative food photography and
  ingredient maps. Photos are inspiration, not a guarantee of the exact
  generated dish; maps present listed ingredients and do not verify them.
- **Sample content:** Clearly marked stock-photo examples help demonstrate the
  interface. They are separate from real scans and are not personalized AI
  results.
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
| AI integration | OpenAI-compatible API |

## Project structure

```text
client/       React application, pages, components, and hooks
server/       Express API, authentication, AI integration, and storage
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

Copy `.env.example` to `.env` and set `OPENAI_API_KEY` to enable AI-powered
features. The development stack uses a local PGlite database by default; it
does not require a separate PostgreSQL server. The `DATABASE_URL` in `.env`
is used by database tooling and production, not by the PGlite development
launcher.

The Neon CLI link stores credentials in the Git-ignored `.env.local`. The
`npm run db:push`, `npm run start`, and `npm run dev:server` commands load both
`.env` and `.env.local`, with `.env.local` taking precedence. `npm run dev`
continues to use PGlite for local development.

Start the full local development stack:

```powershell
npm run dev
```

Open [http://localhost:5000](http://localhost:5000). The development script
starts a persistent PGlite database in `.local-db`, applies the Drizzle schema,
and runs the client and API together. No separate PostgreSQL server or Replit
account is needed for local development.

Create an account at `/register`, then sign in at `/login`. Passwords are
hashed with bcryptjs. New passwords must contain at least 12 characters and
fit bcrypt's 72-byte input limit. Existing local scrypt password hashes are
upgraded to bcrypt after a successful login. Profiles, scans, recipes, and
conversations are scoped to their owning account.

The authentication API provides `POST /api/auth/register`,
`POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/user`.
Registration and login create PostgreSQL-backed server sessions; private
endpoints require the session cookie. Existing Replit-only accounts without a
password credential need a verified account migration before they can use
email/password sign-in.

## AI configuration

The application can start without AI credentials, but AI-powered features
require `OPENAI_API_KEY`. Set it in `.env`; `OPENAI_BASE_URL` is optional and
only needed for an OpenAI-compatible provider other than OpenAI. If the key is
not configured, AI endpoints return a configuration error rather than
simulated results. Never commit API keys or other credentials.

## Local data and photos

- PGlite database files are stored in `.local-db`.
- Newly analyzed food photos are stored in `.local-db/scan-images` by default,
  not in the database or a public static directory.
- The authenticated image endpoint only serves a photo to the account that
  owns its scan. To change the storage location, set `SCAN_IMAGE_DIR` before
  starting the server.
- Older scans created before photo storage was enabled remain in history
  without their original photo.
- Keep `.local-db` private and back it up if you need to preserve local accounts
  and scan data. It is excluded from Git.

## Useful commands

```powershell
npm run dev       # Start the local database, API, and Vite client
npm run check     # Run the TypeScript check
npm run build     # Build the production client and server
npm start         # Start the production build
npm run db:push   # Apply the Drizzle schema to DATABASE_URL
npm run test:auth # Test registration, login, logout, and authorization
```

Before deploying an existing database, back it up and apply the updated Drizzle
schema with `npm run db:push` while `DATABASE_URL` points to that database.
This adds case-insensitive email uniqueness, user ownership constraints for
profiles/scans/recipes, and an owner column for conversations. Existing
conversations without an owner remain inaccessible until explicitly assigned.
Resolve any pre-existing orphaned user records or duplicate emails that differ
only by letter case before applying the schema.

Production requires `DATABASE_URL` and a random `SESSION_SECRET` of at least
32 characters. Sessions are stored in PostgreSQL; cookies are HTTP-only,
SameSite=Lax, and Secure in production. Set `OPENAI_API_KEY` to enable AI
features.
