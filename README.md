# SafeTaste

## Run locally

Install dependencies and start the development stack:

```powershell
npm install
npm run dev
```

Open [http://localhost:5000](http://localhost:5000). Development uses a local
PGlite database stored in `.local-db` and a local development user; it does not
require Replit authentication or a separately installed PostgreSQL service.

AI-powered scanning, recipes, chat, image generation, and audio features require
an OpenAI-compatible API key. Set `OPENAI_API_KEY` before starting the server.
If using a compatible provider, set `OPENAI_BASE_URL` as well. Without a key,
the app still runs, but AI endpoints return a configuration error.

The local database listens on `127.0.0.1:5432` while the app runs. Production
continues to use `DATABASE_URL` and Replit authentication.
