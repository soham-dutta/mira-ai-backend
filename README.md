# Mira AI Backend – OpenAI Edition (Organic Chemistry Quest – ICSE Class 10)

This secure Node.js + Express backend connects **Mira** to the **OpenAI Chat Completions API** (`gpt-4o-mini` by default) without ever exposing your `OPENAI_API_KEY` in frontend browser code.

## Setup & Deployment
1. Run `npm install`
2. Copy `.env.example` to `.env` and set your `OPENAI_API_KEY`.
3. Deploy to any HTTPS Node host (Render, Railway, Cloud Run, Fly.io, Vercel, etc.).
4. Open **Organic Chemistry Quest → Settings & Backup → Mira AI Companion Backend Connection** and paste your deployed `https://<your-domain>/api/mira-chat` URL.
