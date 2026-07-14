# Forum Grammar Checker

A full-stack app that corrects grammar in forum posts using the **Groq LLM API** (Llama 3.3 70B).

Built with **Next.js 16** (App Router) — the backend API lives inside the frontend as a serverless Next.js API Route, so the whole project deploys as a single Vercel project.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | Next.js 16, React 19, Tailwind CSS v4 |
| API Route | Next.js App Router (`/app/api/grammar/check/route.ts`) |
| LLM | [Groq](https://console.groq.com/) — `llama-3.3-70b-versatile` |
| Deploy | Vercel |

---

## Local Development

### Prerequisites
- Node.js 18+
- A free [Groq API key](https://console.groq.com/)

### Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd mini-project

# 2. Install frontend dependencies
cd frontend
npm install

# 3. Create a local env file
cp ../.env.example .env.local
# Then open .env.local and paste your GROQ_API_KEY

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> The Express `backend/` folder is kept for reference only. All API logic now lives in `frontend/app/api/`.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Set the **Root Directory** to `frontend`.
4. Under **Environment Variables**, add:
   - `GROQ_API_KEY` → your Groq API key
5. Click **Deploy**. Done!

---

## Project Structure

```
mini-project/
├── frontend/                  ← Next.js app (deploy this to Vercel)
│   ├── app/
│   │   ├── api/grammar/check/
│   │   │   └── route.ts       ← Grammar check API (serverless)
│   │   ├── page.tsx           ← Main UI
│   │   └── globals.css
│   └── .env.local             ← Local secrets (git-ignored)
├── backend/                   ← Original Express server (reference only)
├── .env.example               ← Required env var keys
└── README.md
```
