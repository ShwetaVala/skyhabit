# Skyflow Life Management System

This repository contains design references (Stitch HTML mockups) and the production **SkyHabit** application.

## Run the app

```bash
cd skyhabit
npm install
cp .env.example .env.local
# Edit .env.local with MongoDB URI and JWT_SECRET
npm run dev
```

Full documentation: **[skyhabit/README.md](./skyhabit/README.md)**

## Repository layout

| Path | Description |
|------|-------------|
| `skyhabit/` | Production Next.js app (deploy this) |
| `celestial_minimalism/` | Design system specification |
| `*/code.html` | Original UI mockups (reference only) |
