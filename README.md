# SafeTaste

SafeTaste is an academic AI-powered food recognition and allergy-awareness web
application. It helps users identify a likely food category from a photo,
review typical ingredient estimates against a personal allergy profile, and
explore a small collection of recipe ideas.

> **Safety notice:** SafeTaste is an educational prototype, not a medical
> device or food-safety authority. A photo cannot reveal exact or hidden
> ingredients, a recipe, or cross-contact. Recognition and ingredient
> estimates can be wrong or incomplete. Never use a scan to decide that food
> is safe; verify ingredients and preparation with the food provider.

## What SafeTaste does

- **Recognizes food from a photo:** Upload or take a JPEG, PNG, or WebP photo.
  The server runs a pretrained image classifier and returns a likely food
  category with a recognition score. Images can be up to 12 MiB.
- **Maintains a personal food profile:** Save allergies, dietary restrictions,
  medical conditions, and other profile preferences.
- **Estimates typical ingredients:** For supported food categories, SafeTaste
  looks up typical ingredients in its local recipe-reference catalog. These
  estimates are not ingredients detected in the image.
- **Highlights possible allergy matches:** The catalog estimate is compared
  with the signed-in user's saved allergies. A match is a prompt to verify,
  not confirmation that the food contains an allergen. No match does not mean
  that a meal is safe.
- **Recommends and saves recipes:** A predefined recipe collection is filtered
  using supported allergy and dietary preference rules, then ranked by overlap
  with scan ingredients. Suggested recipes are saved to the user's account.
  Recipe-card photos are illustrative, not verification of the listed food.
- **Keeps scan history:** Review previous scan results and photos associated
  with the signed-in account.
- **Uses individual accounts:** Register and sign in with email and password.
  Profile, recipe, scan, and session data are scoped to the user's account.

## Food recognition and its limitations

The scanner uses the
[Swin Food-101 ONNX model](https://huggingface.co/onnx-community/swin-finetuned-food101-ONNX),
loaded on the Express server with the Transformers.js image-classification
pipeline. The model is quantized to `q4` in the current implementation. It
classifies images into Food-101 categories; it does not identify every
possible dish or ingredient.

The server returns an unidentified result when the top model score is below
the app's `0.35` threshold. This threshold is a handling rule, not a guarantee
of correctness. The model's recognition score is not a calibrated probability
that a food label is correct, and it says nothing about allergen safety.
Different photos, preparation styles, lighting, and foods outside the
classifier's categories can affect results.

After classification, SafeTaste may look up a separate, local catalog of
typical ingredients for the recognized category. If there is no catalog entry,
the app does not invent an ingredient list or perform an allergy comparison.
The scanner does not call OpenAI or a paid image-analysis API.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Radix UI |
| Client routing and data | Wouter, TanStack React Query |
| Server | Node.js, Express, TypeScript |
| Database | PostgreSQL, Drizzle ORM, `pg` (node-postgres) |
| Hosted PostgreSQL | Neon-compatible PostgreSQL connection strings |
| Local development database | PGlite with a PostgreSQL wire-protocol socket server |
| Authentication | bcryptjs, express-session, connect-pg-simple, Zod |
| Image recognition | Transformers.js, ONNX model inference, Swin fine-tuned on Food-101 |
| Tests | Node.js test runner, PGlite |

Food recognition and the recipe catalog run without a paid AI provider or
provider API key. The model itself is downloaded from its public model
repository when it is first needed.

## Project structure

```text
.
├── attached_assets/                 # Static project assets
├── client/
│   ├── public/                      # Public client assets
│   ├── replit_integrations/audio/   # Audio integration client code
│   └── src/
│       ├── components/
│       │   ├── food/                # Food and recipe visual components
│       │   ├── layout/              # Application layout and navigation
│       │   └── ui/                  # Shared UI components
│       ├── data/                    # Client-side sample data
│       ├── hooks/                   # Authentication and API hooks
│       ├── lib/                     # Client utilities
│       └── pages/                   # Landing, scan, recipes, history, profile, auth
├── script/
│   ├── build.ts                    # Production client/server build
│   └── dev.ts                      # Local PGlite and development startup
├── server/
│   ├── auth/                       # Password hashing and verification
│   ├── replit_integrations/        # Audio, batch, chat, and image modules
│   ├── auth-routes.ts              # Registration, login, logout, current user
│   ├── food-analysis.ts            # Prediction threshold and result analysis
│   ├── food-classifier.ts          # Transformers.js model loading and inference
│   ├── food-ingredient-estimates.ts # Typical ingredient catalog
│   ├── routes.ts                   # Profile, scan, history, and recipe routes
│   └── storage.ts                  # User-scoped database operations
├── shared/
│   ├── models/                     # Authentication and conversation schemas
│   ├── demo-data.ts                # Predefined recipe collection
│   ├── routes.ts                   # Shared API contracts and validation
│   └── schema.ts                   # Drizzle application schema
├── tests/                          # Authentication and food-analysis tests
├── .env.example                    # Safe environment-variable template
├── drizzle.config.ts               # Drizzle Kit PostgreSQL configuration
├── neon.ts                         # Neon branch configuration
├── package.json                    # Dependencies and npm commands
└── vite.config.ts                  # Client development/build configuration
```

The production build is generated in `dist/`; it is not source code.

## Requirements

- Node.js **20.19+** or **22.12+**
- npm
- For hosted database use: a PostgreSQL database, such as a Neon project

## Install and run locally

Clone the repository and install its dependencies:

```powershell
git clone https://github.com/MariemOmri216/SafeTaste-main.git
cd SafeTaste-main
npm install
```

Copy the safe template to a local environment file, then edit it:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env`. The template contains variable
names and placeholders only; do not put real credentials in the README or
commit `.env` files.

With `DATABASE_URL` left blank, `npm run dev` starts a local PGlite database in
`.local-db`, applies the Drizzle schema, and starts the Express API and Vite
client together. Open [http://localhost:5000](http://localhost:5000).

To use Neon or another PostgreSQL service, set `DATABASE_URL` in `.env` to the
provider's application connection string. Before the first run, apply the
schema with `npm run db:push`. `DATABASE_URL_UNPOOLED` is optional and is
preferred by Drizzle Kit for schema operations when supplied. Review the
schema changes and back up any existing database before applying them.

The application also loads `.env.local` when present. Both `.env` and
`.env.local` are excluded from Git; keep database credentials and secrets in
those local files or your deployment platform's secret manager.

## Environment variables

The existing [.env.example](./.env.example) is the configuration template.

| Variable | Required? | Purpose |
| --- | --- | --- |
| `PORT` | No | HTTP port; defaults to `5000`. |
| `DATABASE_URL` | Production: yes | PostgreSQL connection string used by the app. In development, leave it empty to use PGlite. |
| `DATABASE_URL_UNPOOLED` | No | Direct PostgreSQL URL for Drizzle schema operations; Drizzle Kit prefers this over `DATABASE_URL`. |
| `SESSION_SECRET` | Production: yes | Random session-signing secret of at least 32 characters. Replace the template placeholder; never reuse it as a real secret. |
| `FOOD_MODEL_CACHE_DIR` | No | Writable model-cache directory; defaults to `.local-model-cache`. Use persistent storage in deployments to avoid downloading the model again after restarts. |

Generate a production session secret locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Do not share or commit the generated value.

## AI model download and cache

The classifier is initialized when the first food scan is processed. If the
model is not already cached, Transformers.js downloads the model files from
the model repository. The server therefore needs outbound HTTPS access for the
first uncached scan. Model files are stored under `.local-model-cache` by
default; set `FOOD_MODEL_CACHE_DIR` to use another writable directory. Keep
that directory persistent on a deployment if you want to avoid downloading
the model again after the application restarts.

Model inference runs on the server. Uploaded photos are processed by the
application backend and scan records and image data are saved in PostgreSQL
for the owning account.

## Authentication and data security

- Registration and login validate input with Zod, normalize email addresses,
  and apply rate limits to authentication attempts.
- Passwords are stored as bcryptjs hashes, never as plain text.
- Sessions are stored in PostgreSQL and use an HTTP-only cookie with
  `SameSite=Lax`; the cookie is marked `Secure` in production.
- Production requires `DATABASE_URL` and a `SESSION_SECRET` of at least 32
  characters.
- Private profile, scan, image, and recipe routes use the signed-in session
  and scope database queries to that account.
- Scan uploads accept JPEG, PNG, and WebP files up to 12 MiB.
- `.gitignore` excludes `.env`, `.env.*` (except `.env.example`), secret
  directories, and local database/model-cache directories.

The authentication API routes are:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/user
```

The current implementation does not include email verification, password
reset, or self-service account deletion.

## Tests and useful commands

```powershell
npm run check      # TypeScript check
npm run test:auth  # Authentication, session, and per-user access tests
npm run test:food  # Food-analysis threshold and ingredient-match tests
npm run build      # Production client and server build
npm start          # Run the production build
npm run db:push    # Apply the Drizzle schema to the configured PostgreSQL DB
```

`npm run test:auth` uses a temporary PGlite database. Before running it, make
sure `DATABASE_URL_UNPOOLED` is not set in the shell: Drizzle Kit prefers that
variable over the temporary test `DATABASE_URL`. `npm run test:food` tests
prediction-analysis behavior; it does not download or benchmark the
image-classification model.

## Limitations and future improvements

- The classifier is limited to Food-101 categories and can misclassify images.
  Its score is not calibrated as a real-world accuracy or safety probability.
- Ingredient data is a small, maintained catalog of typical ingredients, not
  visual ingredient recognition. Recipes and products can differ.
- Allergen matching can miss ingredients, substitutions, labels, and
  cross-contact. A missing match must never be treated as an assurance of
  safety.
- Recipe recommendations use a predefined dataset and rule-based filtering;
  they are not generated by an AI recipe service.
- The project is an academic prototype. More model evaluation with diverse
  real-world images, broader ingredient data, account recovery flows, and a
  formal production migration process would be useful future work.
