# SkyHabit

A production-ready **habit tracker and productivity platform** with a calm sky-blue aesthetic. Fully user-driven — habits, planner tasks, wellness practices, analytics, and rewards.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)

## Screenshots

| Dashboard | Habits timeline | Planner |
|-----------|-----------------|---------|
| Premium KPI cards, day schedule, heatmap | Time-based timeline + list views | Task timeline + checklist |

_Add your own screenshots after deploy and place them in `docs/screenshots/`._

## Features

- **Smart onboarding** — wake/sleep schedule generates starter habits
- **Dashboard** — progress rings, day timeline, weekly heatmap, categories
- **Habits** — list + timeline views, drag-reorder on schedule, CRUD
- **Planner** — dated tasks with schedule times and premium timeline UI
- **Today** — unified day view for habits and tasks
- **Wellness** — mood check-in, tickable wellness tools with suggestions, practices
- **Routines, Stats, Profile, Settings, Pro** — full app shell
- **Analytics & rewards** — charts, streaks, XP, badges
- **Auth** — JWT in httpOnly cookies (signup, login, logout)
- **Categories** — custom habit/task categories

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, Tailwind CSS 4, Framer Motion |
| State | Zustand |
| Backend | Next.js App Router API routes (serverless on Vercel) |
| Database | MongoDB Atlas + Mongoose |
| Auth | `jose` (JWT), bcrypt |

## Installation

### Prerequisites

- **Node.js 18+**
- **MongoDB** — [Atlas](https://www.mongodb.com/atlas) (recommended) or local

### Local setup

```bash
git clone <your-repo-url>
cd skyhabit   # or: cd <repo>/skyhabit if monorepo root
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/skyhabit
JWT_SECRET=<32+ character random string>
JWT_EXPIRES_IN=7d
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Generate a secret (PowerShell):

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) → **Sign up** → complete onboarding.

### Production build (pre-deploy check)

```bash
npm run build
npm run lint
npm run start
```

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWTs (32+ random chars) |
| `JWT_EXPIRES_IN` | No | Token expiry (default `7d`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL, e.g. `https://your-app.vercel.app` |

**Never commit** `.env`, `.env.local`, or secrets. Only `.env.example` is tracked.

## Deployment

### 1. MongoDB Atlas

1. Create a free [Atlas](https://www.mongodb.com/atlas) cluster.
2. **Database Access** → create user with read/write.
3. **Network Access** → allow `0.0.0.0/0` (required for Vercel serverless) or Vercel IP ranges.
4. Copy connection string → set as `MONGODB_URI`.

### 2. GitHub

```bash
git init
git add .
git commit -m "feat: production-ready SkyHabit platform"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

If this repo is a **monorepo**, push from the repository root; set Vercel **Root Directory** to `skyhabit`.

### 3. Vercel

1. Go to [vercel.com/new](https://vercel.com/new) → Import Git repository.
2. **Root Directory:** `skyhabit` (if app lives in subfolder).
3. **Framework Preset:** Next.js (auto-detected).
4. **Environment variables** (Production + Preview):

   | Name | Value |
   |------|--------|
   | `MONGODB_URI` | Atlas connection string |
   | `JWT_SECRET` | Strong random secret |
   | `JWT_EXPIRES_IN` | `7d` |
   | `NEXT_PUBLIC_APP_URL` | `https://<your-project>.vercel.app` |

5. Deploy → wait for build → open production URL.

6. After first deploy, update `NEXT_PUBLIC_APP_URL` to the final domain if using a custom domain, then **Redeploy**.

### Post-deployment checklist

- [ ] Sign up / log in works
- [ ] Onboarding creates habits
- [ ] Dashboard timeline and habits list load
- [ ] Planner tasks create and toggle
- [ ] Wellness practices toggle
- [ ] Mobile layout (sidebar + bottom nav)
- [ ] No 500 errors in Vercel → Functions logs

### Troubleshooting

| Issue | Fix |
|-------|-----|
| `MONGODB_URI` error | Set env var in Vercel; redeploy |
| 401 after deploy | New `JWT_SECRET` invalidates old cookies — log in again |
| Build fails on Vercel | Run `npm run build` locally; fix TypeScript errors |
| API timeout | Use Atlas M0+; check IP allowlist |

## API overview

| Area | Base path |
|------|-----------|
| Auth | `/api/auth/*` |
| Habits | `/api/habits` |
| Tasks | `/api/tasks` |
| Dashboard | `/api/dashboard` |
| Analytics | `/api/analytics` |
| Wellness | `/api/wellness` |
| Categories | `/api/categories` |

See route files under `src/app/api/` for request bodies.

## Project structure

```
src/
├── app/
│   ├── (app)/          # Authenticated pages
│   ├── (auth)/         # Login, signup
│   ├── api/            # REST API (serverless)
│   └── onboarding/
├── components/         # UI, layout, habits, tasks, wellness
├── lib/                # auth, db, jwt, validators, schedule-utils
├── models/             # Mongoose schemas
└── store/              # Zustand
```

## Scripts

```bash
npm run dev      # Development (localhost:3000)
npm run build    # Production build
npm run start    # Run production build locally
npm run lint     # ESLint
```

## License

MIT
