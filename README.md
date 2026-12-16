# EvalLab

Test one prompt on two LLMs side by side and score the outputs against your own test cases.

**Live demo:** https://evallab-vercel.vercel.app
**API:** https://evallab-k3o8.onrender.com/health

> The API runs on a free tier and sleeps when idle. The first request can take up to 50 seconds.

![Playground](docs/playground.png)

## What it does

1. Sign up and log in (JWT auth)
2. Create a dataset of test cases (input and expected output)
3. Write a system prompt and pick 1 or 2 models
4. Run it. Each case runs on each model in parallel
5. See PASS/FAIL per case, pass count and average latency per model

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express (ES modules) |
| Database | MongoDB Atlas, Mongoose |
| Auth | JWT, bcrypt |
| LLM | Groq API (`openai/gpt-oss-20b`, `openai/gpt-oss-120b`) |
| Hosting | Vercel (client), Render (server) |

## Architecture

```
React (Vercel)  -->  Express API (Render)  -->  Groq API
                            |
                       MongoDB Atlas
```

## Scoring

Exact match after normalization: lowercase, with trailing punctuation and whitespace trimmed.
Example: `Paris.` matches `paris`.

## Daily limits

The live demo uses a free LLM API, so usage is capped:

| Limit | Default |
|---|---|
| Per user, per day | 40 runs |
| All users, per day | 300 runs |

Limits reset daily (UTC) and are stored in MongoDB.

## API

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Get JWT |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/datasets` | List and create datasets |
| POST | `/api/runs` | Run a prompt on models |
| GET | `/api/runs` | Run history |
| GET | `/api/runs/usage` | Remaining daily calls |

## Run locally

Requirements: Node 20+, a MongoDB Atlas URI, a Groq API key.

```bash
git clone https://github.com/thegamma47/evallab.git
cd evallab

# server
cd server
cp .env.example .env     # fill in your values
npm install
npm run dev

# client (new terminal)
cd client
cp .env.example .env
npm install
npm run dev
```

### Environment variables (server)

| Name | Purpose |
|---|---|
| `PORT` | Server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing tokens |
| `GROQ_API_KEY` | Groq API key |
| `ALLOWED_MODELS` | Comma-separated model allowlist |
| `DAILY_CALL_LIMIT` | Per-user daily runs |
| `GLOBAL_DAILY_LIMIT` | Total daily runs |
| `CLIENT_ORIGIN` | Allowed frontend origin (CORS) |

Client: `VITE_API_URL` (backend URL).

## Security notes

- No secrets in the repo, `.env` only
- Passwords hashed with bcrypt
- Datasets and runs are scoped to the logged-in user
- Models are restricted to an allowlist

## Future work

- LLM-as-judge scoring
- Prompt v1 vs v2 comparison
- Tests and CI