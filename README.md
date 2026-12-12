# SafeTaste

SafeTaste is an academic food-awareness prototype. Users can upload a meal
photo for on-server classification with a pretrained Food-101 model, review
clearly labeled recipe-based ingredient estimates, and manage a food profile.
The project also provides predefined recipe ideas filtered against saved
allergies and dietary preferences.

> **Important:** Image classification can be wrong and cannot reveal exact or
> hidden ingredients, recipes, or cross-contact. Ingredient lists are typical
> recipe estimates, not image-confirmed facts. Do not use the scanner to decide
> whether a meal is safe; confirm ingredients and preparation with the provider.

## Features

- **Food scanning:** Capture or upload a photo to classify it into a likely
  Food-101 category and compare a separate local recipe-reference estimate
  with the user's saved allergy profile.
- **Personal food profile:** Save allergies, dietary restrictions, preferences,
  and other food-related details.
- **Scan history:** Review saved scan photos, model confidence scores, recipe
  estimates, and potential allergy matches. Uploaded photos are private to the account that
  owns each scan.
- **Recipe ideas:** Generate recipe suggestions from scan ingredients and the
  user's saved allergies and dietary restrictions.
- **Recipe visuals:** Recipe cards include illustrative food photography and
  ingredient maps. Photos are inspiration, not a guarantee of the suggested
  dish; maps present listed ingredients and do not verify them.
- **Model limits:** The classifier recognizes the 101 Food-101 categories and
  can be uncertain or wrong, especially outside its training categories.
  Confidence scores are model scores, not calibrated safety probabilities.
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
| Food classification | Transformers.js, ONNX Runtime, Apache-2.0 Swin fine-tuned on Food-101 |
| Ingredient estimates | Local curated recipe-reference catalog; not image recognition |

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
no separate PostgreSQL server. The Food-101 model weights are downloaded from
Hugging Face on the first scan (about 60 MB for the quantized model) and cached
in `.local-model-cache`; set `FOOD_MODEL_CACHE_DIR` to use another writable,
persistent directory. The Neon CLI link stores credentials in the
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

## Food model and ingredient estimates

The food scanner runs the open-source Food-101 ONNX classifier in the Express
server. It does not send uploaded images to a hosted inference API. A low
top-score is reported as unidentified rather than assigned an ingredient list.
The Food-101 classes and confidence scores do not establish exact ingredients.
Where a local recipe-reference estimate exists, the UI labels it separately
and compares it with saved allergies. Those matches are potential matches in
typical ingredients only—not confirmation of what is in the image.

The local database schema stores the model confidence, top predictions, and
ingredient-estimate source with each scan. Apply schema updates with
`npm run db:push` before deploying this version.

The Food-101 model card reports approximately 91% validation accuracy on its
Food-101 validation set; this does not guarantee real-world performance. The
classifier only knows the Food-101 categories. See the [model card](https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX)
and [ingredient estimate catalog](./server/food-ingredient-estimates.ts).

Recipe ideas come from a predefined dataset, are filtered against saved
allergies and supported dietary preferences, and are saved to the user's
PostgreSQL account. Chat, image, and voice endpoints remain demonstrations;
they do not call paid AI services.

## Local data and photos

- PGlite database files are stored in `.local-db`.
- Food-101 ONNX weights are cached in `.local-model-cache` unless
  `FOOD_MODEL_CACHE_DIR` overrides it.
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
npm run test:food # Test low-confidence handling and ingredient matching
```

Production requires `DATABASE_URL` and a random `SESSION_SECRET` of at least
32 characters. Sessions are stored in PostgreSQL; cookies are HTTP-only,
SameSite=Lax, and Secure in production. The server needs outbound HTTPS access
to Hugging Face when the model weights are not already cached.
