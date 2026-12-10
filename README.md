# SafeTaste

## Run locally

Install dependencies and start the development stack:

```powershell
npm install
npm run dev
```

Open [http://localhost:5000](http://localhost:5000). Development uses a local
PGlite database stored in `.local-db`; it does not require Replit authentication
or a separately installed PostgreSQL service. Create an account at
`/register`, then sign in at `/login`. Local accounts use unique email/password
credentials (passwords are stored as scrypt hashes), and each account has its
own profile, scan history, and recipes. The first local account keeps any
existing data associated with the former development user.

Newly analyzed food photos are stored outside the database in the private
`.local-db/scan-images` directory and served only to the account that owns the
scan. Set `SCAN_IMAGE_DIR` to use a different storage directory. Older scans
created before photo storage was enabled remain in history without an original
photo. The sample reports shown in history are illustrative examples, not real
scans or personalized safety assessments. Recipe-photo examples and ingredient
maps are also visual aids only; they do not verify ingredients or guarantee an
exact match to a generated recipe. Sample recipe ideas are not personalized.

AI-powered scanning, recipes, chat, image generation, and audio features require
an OpenAI-compatible API key. Set `OPENAI_API_KEY` before starting the server.
If using a compatible provider, set `OPENAI_BASE_URL` as well. Without a key,
the app still runs, but AI endpoints return a configuration error.

The local database listens on `127.0.0.1:5432` while the app runs. Production
continues to use `DATABASE_URL` and Replit authentication.
