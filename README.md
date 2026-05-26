# SkyFlow Life Management System

Production monorepo for **SkyHabit** — a premium habit tracker and productivity platform.

## Repository layout

| Path | Description |
|------|-------------|
| [`skyhabit/`](./skyhabit/) | Next.js 16 full-stack app (UI + API routes + MongoDB) |

## Quick start

```bash
cd skyhabit
npm install
cp .env.example .env.local
# Edit .env.local — see skyhabit/README.md
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repository to GitHub.
2. [Import the project in Vercel](https://vercel.com/new).
3. Set **Root Directory** to `skyhabit`.
4. Add environment variables (see [skyhabit/README.md](./skyhabit/README.md#deployment)).
5. Deploy.

Full instructions: **[skyhabit/README.md](./skyhabit/README.md)**

## License

MIT
