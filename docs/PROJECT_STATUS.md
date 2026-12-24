# Project Status — Egna (እኛ) Ethiopia Accountability Platform

> **Start here for handoffs:** See [`THINKING.md`](../THINKING.md) for the live Main Goal, Current Plan, completed work log, honest limitations, and next concrete actions.

## Current Status: Sprints 1–8 + Launches Built & Hardened (Local Demo Mode Until Live Supabase Env Is Connected)

The platform UI, client engines, API claim guard, PWA shell, and PostgreSQL/RLS migration files are complete and building cleanly. **Live Supabase credentials (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are not yet configured in `.env.local`**, so runtime persistence currently falls back to `localStorage` demo mode.

---

## Feature & Sprint Checklist

### ✅ Sprint 1: Foundation, Onboarding & Discovery
- [x] Next.js 16 App Router architecture with TypeScript & Tailwind CSS v4.
- [x] Design System & Tokens: Light/Dark mode with `localStorage` persistence.
- [x] AppShell: Retractable Desktop Sidebar, Mobile Bottom Navigation, Offline Toast Banner.
- [x] 5-Step Interactive User Onboarding Flow (`/onboarding`).
- [x] Community Discovery & Filtering (`/discover`).

### ✅ Sprint 2: Goals, Routines & Evidence Check-Ins
- [x] Goal & Routine Builder with schedule types (`/goals`, `/goals/[id]`).
- [x] Routine Check-In Modal with notes & evidence image attachment.
- [x] Streak calculation algorithm with current & longest streak metrics.
- [x] Goal dashboard with category breakdown & completion percentages.

### ✅ Sprint 3: Community Feed, Announcements & Social Activity
- [x] Community Feed (`/communities/[slug]`): Posts, Comments drawer, Likes.
- [x] Official Pinned Community Announcements.
- [x] User Follow / Unfollow system.
- [x] Social Activity Feed (`/activity`) with reactive local check-in sync.

### ✅ Sprint 4: Direct Messaging & Accountability Partners
- [x] Direct Messaging System (`/messages`): Conversations list, chat window, timestamps.
- [x] Message Requests tab & User Block controls.
- [x] Accountability Partner Invitations flow.

### ✅ Sprint 5: Skill Challenges & Participation
- [x] Community Challenges (`/challenges`, `/challenges/[id]`).
- [x] Challenge detail page with participant metrics, end dates, and progress tracking.
- [x] Moderator challenge creation controls.

### ✅ Sprint 6: Moderation, Safety & Security
- [x] Safety & Moderation Admin Console (`/admin`): Pending safety reports queue & audit logs.
- [x] Role-gated `AdminRouteGuard` & CEO Verification Authority (`/admin/verification`).
- [x] Server-side Admin/Moderator Claim endpoint (`POST /api/admin/claim`) using `crypto.timingSafeEqual` + env vars (`ADMIN_INVITE_CODE`, `MOD_INVITE_CODE`) — zero hardcoded keys in client JS.
- [x] Open-redirect protection (`getSafeRedirectPath`) in `/auth/callback` and `/login`, plus `isSafeHttpUrl` validation on external launch URLs.
- [x] Complete PostgreSQL RLS migration (`supabase/migrations/20261224000000_launches_and_rls_policies.sql`) covering all 29 tables.

### ✅ Sprint 7: PWA, Offline Queueing & Notification Engine
- [x] Web App Manifest (`public/manifest.json`) & Service Worker (`public/sw.js`) for app shell caching & offline fallback.
- [x] Offline Check-In Queue (`src/lib/offline-queue.ts`) using IndexedDB (`EgnaOfflineDB`).
- [x] Automatic Network Sync Manager & offline queue inspector dialog.
- [x] Smart Notification Engine (`src/lib/notifications.ts` & header Bell drawer).
- [x] OpenGraph / Twitter card metadata in `src/app/layout.tsx` and `src/app/launches/layout.tsx`.

### ✅ Sprint 8: Architecture Hardening, Bandwidth Optimization & Localized Trust
- [x] Edge routing permissions in `middleware.ts` & `vercel.json` (`/discover`, `/launches`, `/onboarding`, `/challenges` open for public browsing).
- [x] Client-side canvas adaptive compression (`src/lib/image-compression.ts`), shrinking photos toward `<150 KB`.
- [x] Binary EXIF timestamp validator (`exif-validator.ts`) and AI pre-screening heuristic (`ai-screening.ts`).
- [x] Incentivized Peer Auditing UI (`ProofAuditSection.tsx`).
- [x] Multilingual UI & Ge'ez typography support (`en`, `am`, `om`) with reactive storage sync.
- [x] Localized hierarchy (nationwide Ethiopian regions, sub-cities, universities, active schedule windows, micro-squads).
- [x] Anti-spam link guard (`link-guard.ts`) and 1-click Face Auto-Blur (`ImagePrivacyEditor.tsx`).
- [x] React 19 `useSyncExternalStore` storage hooks (`src/lib/use-storage.ts`) fixing all ESLint errors.

### ✅ Sprint 9: Egna Launches ("Be Their First")
- [x] Dedicated `/launches` route with hero stats, category filters, expandable launch cards, founding perks, slot progress bars, and live demo buttons.
- [x] Verified-creator gating (`verification_badge !== 'none'`) with CTA to `/settings/verification`.
- [x] Persisted local state for created launches and idempotent founding backing (`getStoredLaunches`, `saveLaunch`, `backLaunch`).
- [x] Seed launches: **LearnAll** (`https://learnall.freebuff.app/dashboard`), **Egna Pro**, **CalisthenicsET**, **ASTU CTF Club Hub**.
- [x] Database migration for `launches`, `launch_backers`, and atomic `back_launch()` RPC.

---

## Remaining Work (Before Public Production Launch)
- [ ] Configure live Supabase env vars in `.env.local` & Vercel and run all 4 SQL migrations.
- [ ] Wire live Supabase queries/Server Actions to replace `localStorage` demo stores.
- [ ] Replace demo email OTP in `/settings/profile` with real Supabase email verification.
- [ ] Connect `POST /api/admin/claim` to Supabase service-role role updates once authenticated.
- [ ] Add automated unit, integration, and E2E tests (Vitest / Playwright).
- [ ] Add branded PNG PWA icons (`192x192`, `512x512`) and OpenGraph share image.
- [ ] Migrate `src/middleware.ts` to Next.js 16 `src/proxy.ts` convention when ready.

## Migrations
1. `supabase/migrations/20260811000000_initial_schema.sql`
2. `supabase/migrations/20260815000000_platform_v2_features.sql`
3. `supabase/migrations/20260825000000_platform_admins_and_verification.sql`
4. `supabase/migrations/20261224000000_launches_and_rls_policies.sql`

## Deployment Status
- **GitHub Repository:** `https://github.com/abenezer-abrham/ethiopia-accountability-platform` (Branch: `main`)
- **Live Vercel URL:** `https://egna.vercel.app` (auto-deployed from GitHub `main`; prior CLI token returned `Not authorized`)
