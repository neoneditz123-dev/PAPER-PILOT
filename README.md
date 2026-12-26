# PaperPilot
1. Push this folder to GitHub (or run `vercel` in it).
2. Vercel → Project → Settings → Environment Variables → add `GROQ_API_KEY`, plus optional `GEMINI_API_KEY` and `OPENROUTER_API_KEY` as backups.
3. Redeploy. Keys stay server-side in `api/chat.js`.
Local test: `vercel dev` (with a `.env` copied from `.env.example`).

## Fallback order
Groq main model → smaller Groq model → Gemini → OpenRouter → a saved answer to the identical request in this browser.
Search still works when all AI is down.
