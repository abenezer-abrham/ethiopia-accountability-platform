# AGENTS.md — Engineering Guidelines for AI Coding Agents

## Project Overview
You are working on **Ethiopia Accountability, Learning & Community Platform (Egna / እኛ)** — a high-impact, restrained, mobile-first social accountability and curated creator-launch platform for Ethiopia.

## Tech Stack
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + Vanilla CSS Variables (Light & Dark theme support)
- **Backend / Database**: Supabase (PostgreSQL, Row Level Security)
- **Icons**: Lucide React

## Mandatory Rule: Think & Hand Off in `THINKING.md`
**Whoever is working on this project (human developer or AI coding agent) MUST maintain [`THINKING.md`](./THINKING.md) as their working memory and handoff document.**

Before starting work:
1. Read `THINKING.md` first (along with `docs/PROJECT_STATUS.md`).
2. Understand the current main goal, active plan, completed work, and known gaps.

While working and before finishing every session:
1. Record your plan, key decisions, and trade-offs inside `THINKING.md`.
2. Keep these sections accurate and current:
   - **Main Goal** — the overarching outcome we are building toward.
   - **Current Plan to Get There** — ordered phases and status.
   - **What Has Been Done Up Till Now** — factual summary of completed work (distinguish live backend vs. local demo mode honestly).
   - **Known Gaps / Honest Limitations** — anything simulated, missing, or waiting on credentials.
   - **Next Concrete Actions** — exact next steps so whoever picks up the project knows immediately what to do without re-exploring from scratch.
3. Never leave stale claims or pretend unconfigured services are live.

## Core Constraints & Principles
1. **Never Hardcode Secrets**: Store keys in `.env.local` / server env vars and reference `process.env`. Never ship admin invite codes or fallback passwords to client bundles.
2. **Never Trust the Browser**: Always enforce server-side validation, safe URL/redirect checks, and database RLS.
3. **Mobile Priority**: Always verify UI at 360px+ viewport before desktop layouts. Core functionality must NOT depend on hover states.
4. **Minimal & Restrained Design**: Clean typography, low visual noise, no neon gradients, elegant slate hues with Ethiopian emerald & amber accents.
5. **Zero Blank States**: Ensure intentional empty states, skeleton loaders, and interactive retry blocks for all data feeds.
6. **Streak Integrity**: Streaks must be dynamically computed from verified `goal_checkins` records with idempotency enforcement.
7. **Offline Queue & Low Bandwidth**: Respect connection status with local queue synchronization and Data Saver image optimizations.
8. **React 19 Patterns**: Prefer `useSyncExternalStore` (`src/lib/use-storage.ts`) over synchronous `setState` inside `useEffect` when reading `localStorage`.

## Data & Database Rules
- Schema changes MUST be reflected in `supabase/migrations/`.
- Never execute raw SQL without corresponding migration files and documentation updates in `docs/DATABASE.md`.

## Workflow & Status Updates
After modifying features or schema:
1. Run `npm run lint` and `npm run build` to verify zero errors.
2. Validate client & mobile responsiveness.
3. Update `THINKING.md` (plan, decisions, what's done, exact next steps).
4. Update `docs/PROJECT_STATUS.md` with completed features, migration status, and known bugs.
