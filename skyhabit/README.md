# SkyHabit

A production-ready **habit tracker and productivity platform** with a calm sky-blue aesthetic. Fully generic and user-driven — no hardcoded lifestyles, routines, or personal content.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

## Features

- **Custom habits** — study, work, fitness, wellness, or any plan type you define
- **Weekly planner** — daily tasks with priorities, categories, and completion tracking
- **Wellness module** — user-defined mindfulness, meditation, or recovery practices
- **Analytics** — weekly charts, monthly heatmaps, streaks, insights
- **Rewards** — XP, levels, badges, achievements
- **Categories** — create, rename, and organize unlimited custom categories
- **Auth** — JWT (httpOnly cookies), signup, login, forgot password
- **Notifications** — in-app reminders API (push-ready)

## Tech stack

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 16, React 19, Tailwind CSS 4, Framer Motion, Zustand |
| Backend | Next.js API Routes |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |

## Quick start

### Prerequisites

- Node.js 18+
- MongoDB ([local](https://www.mongodb.com/try/download/community) or [Atlas](https://www.mongodb.com/atlas))

### Installation

```bash
git clone <your-repo-url>
cd skyhabit
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/skyhabit
JWT_SECRET=generate-a-long-random-string-here
JWT_EXPIRES_IN=7d
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret for signing JWTs (32+ random chars) |
| `JWT_EXPIRES_IN` | No | Token expiry (default `7d`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public app URL for CORS/links |

Never commit `.env.local` or secrets to Git.

## API reference

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register (seeds generic categories only) |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/forgot-password` | Request password reset |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories?type=habit` | List categories |
| POST | `/api/categories` | Create category |
| PUT | `/api/categories/:id` | Update (renames linked habits/tasks) |
| DELETE | `/api/categories/:id` | Delete category |

### Habits

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/habits` | List habits (`?category=&module=&date=`) |
| POST | `/api/habits` | Create habit |
| PUT | `/api/habits/:id` | Update or `{ toggleComplete: true }` |
| DELETE | `/api/habits/:id` | Delete habit |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks?date=YYYY-MM-DD` | List tasks for date |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Analytics & dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Dashboard aggregates |
| GET | `/api/analytics` | Charts, heatmap, insights |
| GET | `/api/wellness` | Wellness habits for today |
| GET | `/api/rewards` | Badges & achievements |

### User & notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| PUT | `/api/user` | Update profile |
| GET/POST | `/api/notifications` | List / create notifications |

## Project structure

```
src/
├── app/
│   ├── (app)/          # Authenticated pages
│   ├── (auth)/         # Login, signup
│   └── api/            # REST API
├── components/         # UI components
├── hooks/              # useCategories, etc.
├── lib/                # Auth, DB, validators, services
├── models/             # Mongoose schemas
└── store/              # Zustand global state
```

## Deployment

### Vercel (recommended)

1. Push repo to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Set root directory to `skyhabit` if monorepo
4. Add environment variables from `.env.example`
5. Deploy

### MongoDB Atlas

1. Create a free cluster
2. Add database user + network access (`0.0.0.0/0` for Vercel)
3. Copy connection string to `MONGODB_URI`

### Production checklist

- [ ] Strong `JWT_SECRET`
- [ ] MongoDB Atlas with IP allowlist
- [ ] `NODE_ENV=production`
- [ ] `NEXT_PUBLIC_APP_URL` set to production domain
- [ ] Run `npm run build` locally before deploy

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint
```

## License

MIT — use freely for personal or commercial projects.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit with clear messages
4. Open a pull request

---

Built with the **Celestial Minimalism** design language — calm, minimal, and adaptable to any lifestyle.
