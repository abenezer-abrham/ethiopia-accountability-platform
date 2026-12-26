# THINKING.md — Living Working Memory & Handoff Log

> **Rule for every contributor (human or AI):** Before editing code, read this file. While working, think through decisions here. Before finishing your turn/session, update **Main Goal**, **Current Plan**, **What Has Been Done Up Till Now**, and **Next Concrete Actions** so the next contributor knows exactly where things stand and what to do next. See [`AGENTS.md`](./AGENTS.md).

**Last Updated:** 2026-12-24  
**Repository:** `ethiopia-accountability-platform` (`branch: main`)  
**Root Admin / CEO:** `abenezerabrham61@gmail.com` (Abenezer Abrham)

---

## 1. Main Goal

Turn **Egna (እኛ)** into a **customer-ready, live Supabase-backed, mobile-first social accountability, learning, and curated creator-launch platform for Ethiopia** — reliable on low-bandwidth 3G/4G networks, trilingual (English / አማርኛ / Afaan Oromoo), spam-resistant, and strictly enforced by server-side validation and PostgreSQL Row Level Security (RLS).

Specifically, the product delivers:
1. **Verified daily habits & streaks** with low-bandwidth proof compression (`<150 KB`), EXIF/anti-fraud checks, and offline check-in queueing.
2. **Hyper-local community & micro-squads** (5–8 people matched by region/sub-city, university campus, and active schedule window).
3. **Egna Launches ("Be Their First")** — curated launchpad where *only verified creators* (`verification_badge !== 'none'`) post products (including **LearnAll**, **Egna Pro**, **CalisthenicsET**, **ASTU CTF Club Hub**) so early community members become founding backers.
4. **Trust & safety** — strict moderation console, admin email cross-reference table (`platform_admins`), immutable audit logs, zero hardcoded secrets, and real auth/RLS enforcement.

---

## 2. Current Plan to Get There

| Phase | Goal | Status |
|---|---|---|
| **Phase 1 — UI, Features & Demo Flows** | Build Sprints 1–8 (onboarding, goals, check-ins, communities, squads, DMs, challenges, admin, i18n, `/launches` + LearnAll). | Done |
| **Phase 2 — Security, Patch & Quality Hardening** | Remove hardcoded secrets/passwords, add server-side `/api/admin/claim`, add concrete RLS & `launches` SQL migration, persist `/launches` + backing state, fix open redirects & URL safety, fix all ESLint errors, add PWA service worker (`public/sw.js`), add OpenGraph/Twitter metadata. | Done (`eslint`, `tsc`, `next build` passing 21/21) |
| **Phase 3 — Connect Live Supabase & Wire Real DB Queries** | Provision/link real Supabase project env vars, push all 4 migrations, replace `localStorage` demo stores in `src/lib/user-session.ts` and pages with live Supabase queries / Server Actions (starting with auth/profiles, goals/check-ins, launches, admin/verification). | **Next** |
| **Phase 4 — Server-Side Verification, Uploads & Rate Limiting** | Replace simulated OTP in `/settings/profile` with real Supabase email confirmation, replace simulated `preScreenProofWithAI` with real vision/moderation endpoint or label as heuristic, store compressed proof photos in Supabase Storage with MIME/size validation, add rate limiting on API routes. | Planned |
| **Phase 5 — Automated Tests & Closed Beta** | Add unit/integration/E2E tests (Playwright/Vitest) for auth, RLS isolation, goal streaks, and `back_launch` concurrency; run 360px mobile & 3G QA; launch closed beta at AAU & ASTU. | Planned |

---

## 3. What Has Been Done Up Till Now

### Historical Milestones (Committed on `main`)
- **`fd934a5` – `9b65b6b`**: Built Sprints 1–7 (Next.js App Router, onboarding, goals/routines/streaks, communities, DMs, challenges, moderation console, PWA manifest, offline queue, notifications).
- **`73bd3f9`**: Sprint 8 hardening (canvas image compression `<150 KB`, IndexedDB `EgnaOfflineDB`, EXIF validator, AI screening heuristic, peer audit vouching, Noto Sans Ethiopic / trilingual i18n, link guard, privacy face blur).
- **`ec5e0a5` – `3423775`**: OAuth login/signup UI, CEO verification authority, role-gated `AdminRouteGuard`, strict TypeScript build fixes, `patches/` security fixes.
- **`05f92fc`**: Nationwide regions & campuses expansion, email verification UI, `platform_admins` table migration (`20260825000000`).
- **`4f2f3e0`**: Purged hardcoded "Abebe" names from greetings, seed records, comments, and home avatar.
- **`5ae5d21` & `3e77dd4`**: Built `/launches` page with verified-creator gating, founding perks, progress bars, category filtering, nav entry in `AppShell`, i18n labels (`en`/`am`/`om`), and added **LearnAll** with live link (`https://learnall.freebuff.app/dashboard`).

### Completed in This Session (2026-12-24 — Uncommitted Working Tree Ready to Review)
- **Launches persistence & UX (`src/lib/user-session.ts`, `src/app/launches/page.tsx`)**:
  - Persisted created launches (`egna_user_launches`) and backed launch IDs (`egna_backed_launches`) across reloads with idempotent `backLaunch()`.
  - Validated `demo_url` with `isSafeHttpUrl()` (blocks `javascript:` / `data:` URLs).
  - Replaced plain `<a>` links with Next.js `<Link>`, fixed `spotsLeft` floor, added form validation error display, progressbar ARIA attributes, and toast feedback.
- **Database schema & RLS (`supabase/migrations/20261224000000_launches_and_rls_policies.sql`)**:
  - Added `profiles.verification_badge` + role/badge `CHECK` constraints.
  - Added `launches`, `launch_backers`, indexes, security helper functions (`is_platform_admin()`, `is_ceo_founder()`, `is_verified_creator()`), and atomic `back_launch()` RPC (`FOR UPDATE` row lock).
  - Enabled RLS on all 29 public tables and replaced placeholder RLS comments with concrete policies.
- **Security patches**:
  - Created `src/lib/supabase/config.ts` (`isSupabaseConfigured()`, `getSafeRedirectPath()`).
  - Created `src/app/api/admin/claim/route.ts` with `crypto.timingSafeEqual` reading `ADMIN_INVITE_CODE` / `MOD_INVITE_CODE` server-side.
  - Removed hardcoded `'ET-OWNER-2026-ADMIN'` and `'ET-MOD-2026'` from client bundle in `src/app/admin/claim/page.tsx`.
  - Removed hardcoded `'TestPass123!'` password fallback and client-side admin login bypass in `src/app/login/page.tsx`; quick demo login buttons now render only when Supabase is unconfigured.
  - Fixed open-redirect risk in `src/app/auth/callback/route.ts` and `src/app/login/page.tsx`.
  - Updated `src/middleware.ts` to use `isSupabaseConfigured()` and explicitly include `/launches` as public.
  - Replaced `otpCode.length >= 4 || otpCode === '123456'` bypass in `src/app/settings/profile/page.tsx` with a CSPRNG 6-digit demo code clearly labeled as demo preview.
  - Updated `env.local.example` and removed remaining `Abebe Kebede` / `abebe_k` input placeholders.
- **React 19 / ESLint cleanup**:
  - Created `src/lib/use-storage.ts` (`useStorageSnapshot`, `useIsClient` using `useSyncExternalStore`).
  - Migrated `AppShell.tsx`, `AdminRouteGuard.tsx`, `home/page.tsx`, `goals/page.tsx`, `activity/page.tsx`, `discover/page.tsx`, `messages/page.tsx`, `profile/[username]/page.tsx`, `admin/page.tsx`, `admin/verification/page.tsx`, and `launches/page.tsx` off synchronous `setState` in `useEffect`.
  - Fixed `setCheckins` declared-after-use in `src/app/home/page.tsx`, `prefer-const` in `src/lib/ai-screening.ts`, `window.location.href` -> `router.push` in `AppShell.tsx`, and unused imports in `AppShell.tsx` / `activity/page.tsx` / `signup/page.tsx`.
  - Dispatched `'storage'` event in `setStoredLanguage()` (`src/lib/i18n.ts`) so language changes sync instantly across all components.
- **PWA & Social Metadata**:
  - Added `public/sw.js` (app shell + offline fallback cache) and registered it in production inside `AppShell.tsx`.
  - Added OpenGraph, Twitter card, manifest link, and themeColor metadata in `src/app/layout.tsx` and `src/app/launches/layout.tsx`.
- **Documentation**:
  - Added mandatory `THINKING.md` rule in `AGENTS.md`.
  - Updated `docs/PROJECT_STATUS.md`, `docs/DATABASE.md`, and `docs/SECURITY.md` to match the real codebase.

### Completed in Third Pass (2026-12-26 — 3 Targeted UI/Auth Repairs)
- **Landing Log In link (`src/app/page.tsx`)**: Fixed `<Link href="/home">` → `<Link href="/login">` on the navbar **Log In** button.
- **Messaging sender identity (`src/app/messages/page.tsx`)**: Eliminated stale `selectedUser` / `'me'` catch-all bug so users can never accidentally message as or chat with themselves; locked sends strictly to `currentUser.id`, labeled sender on every bubble, showed `Signed in as` / `Sending as` identity banners, and switched block state to per-user `blockedMap`.
- **Check-in modal viewport height (`src/components/ui/Dialog.tsx`, `src/app/home/page.tsx`)**: Changed `Dialog` to `max-h-[calc(100dvh-1.5rem)] sm:max-h-[85dvh]` with `flex-1 min-h-0 overflow-y-auto overscroll-contain` and a pinned `footer` prop so Cancel & Check-In buttons stay visible without zooming out.

### Completed in Second Pass (2026-12-24 — Trust, Honesty, UX & Legal Readiness)
- **Demo honesty & auth UX**: Added persistent **"Demo data preview"** banner across `AppShell.tsx` whenever Supabase is not configured; relabeled `"Log In"` to **"Try Demo Preview"** in demo mode (no silent login pretending to be real auth); changed `"Production Alpha"` badge to `"Demo Preview"`.
- **Launches trust cleanup (`src/lib/store.ts`, `src/app/launches/page.tsx`)**: Removed all fake ETB prices (500 / 200 ETB), fake backer counts (48 / 7 / 23 / 11 → `0`), `"100% Verified Creators"` claim, and unauthorized `"Official certificate from ASTU Cybersecurity Club"` wording. Turned off payments (`payments_enabled: false`), added explicit **Sample** badges on concept placeholders, and kept **LearnAll** labeled as a free early preview.
- **Unproven claims removed**:
  - `ProofAuditSection.tsx`: Removed fake `"AI Pre-Screen: 98% Match"` / `"94% Match"` and fake stock proof images; enforced **self-vouch blocking** (`authorUsername === currentUser.username`).
  - `home/page.tsx`: Replaced `"AI Pre-Screen"` badge with honest `"Local File Check"` (client-side metadata check, no AI vision yet).
  - `messages/page.tsx`: Replaced `"Encrypted 1-on-1 communication"` with honest local browser preview notice (not end-to-end encrypted).
  - `admin/page.tsx`: Replaced `"cryptographic audit logs"` and fake hardcoded stats (`1,248`, `3,410`, `18,920`) with honest local counts.
  - `page.tsx`: Rewrote landing card to state clearly that full server-side enforcement/rate-limiting/RLS activates once live Supabase is connected.
- **Ethiopian Time (EAT) & dates (`src/lib/ethiopia-time.ts`)**: Used `Africa/Addis_Ababa` (UTC+3) for Home greeting date, `calculateStreak()`, and dynamic challenge dates. Renamed `"10,000 Pushups August Streak"` → `"10,000 Pushups 30-Day Streak"`. Challenges page and detail page now disable joining expired challenges and show an **`Ended`** badge.
- **Consistency, blank states & navigation**:
  - Home now reads `activeGoals` from the exact same `STORAGE_KEYS.GOALS` + `INITIAL_GOALS` store as `/goals`.
  - Home and Discover now read the exact same `INITIAL_SQUADS[0]` count without double-counting the default joined squad.
  - Deduplicated squad avatars on Home so Samuel Alemu never appears twice.
  - Changed Home `"Squad Chat"` button to link directly to `/messages` (with secondary link to `/discover`).
  - Added intentional empty states to `/goals`, `/activity`, and `/challenges`.
  - Fixed mobile bottom nav to **Home, Discover, Launches, Messages, More** (slide-up drawer exposes **Goals, Activity, Challenges, Profile, Settings, Rules, Privacy, Terms** at 360px+).
- **Stock photos & mobile zoom**: Removed `images.unsplash.com` stock photos from all demo users, squads, verification requests, activity feed, goals detail, audit section, and launches (Avatar renders clean initials instead). Removed `maximumScale` from `src/app/layout.tsx` so phone users can pinch-zoom freely.
- **Legal, consent, deletion & rate limiting**:
  - Added `/privacy`, `/terms`, and `/rules` pages (draft pre-launch, explicitly highlighting **Ethiopia Proclamation No. 1321/2024**, ECA registration, data residency/cross-border transfer consent, lawyer review, age 16+, anti-vouch abuse rules, and no active payments).
  - Added required **16+ age & Privacy/Terms/Rules consent checkbox** on `/signup`.
  - Added **Delete Local Account Data** control in `/settings/profile`.
  - Added sliding-window rate limiter (`src/lib/rate-limit.ts`) applied to `POST /api/admin/claim` (`429` + `Retry-After`).
- **Automated tests (`tests/core.test.ts`)**: Added native Node 22 unit tests (`npm test`) covering Ethiopian time conversion, challenge expiration, open-redirect blocking, and sliding-window rate limiting.

---

## 4. Known Gaps / Honest Limitations Right Now

- **No live Supabase env vars in `.env.local`** — currently `.env.local` only has `VERCEL_OIDC_TOKEN`, so the app runs in **localStorage demo mode**. Real verified signup, login, logout, password reset, server-side account deletion, RLS, and real database records cannot go live until Supabase is provisioned.
- **Legal compliance (Ethiopia Proclamation No. 1321/2024)** — **MUST consult a qualified Ethiopian lawyer** before processing real personal data (ECA registration, in-country data residency vs. foreign servers, explicit informed consent for cross-border transfers, and age/guardian consent rules).
- **Payments disabled** — Do not accept ETB or card payments until creator agreements, refund workflows, and local payment integration (**Chapa** or **Telebirr**) are live.
- **Native language review** — Amharic (`am`) and Afaan Oromoo (`om`) translations need review and completion by native speakers.
- **Real founder photo** — Replace blank founder avatar with your real uploaded photo when ready.
- **Production ops not yet wired** — Backups, error monitoring (e.g. Sentry), Redis-backed multi-instance rate limiting, real proof-image upload to Supabase Storage with SHA-256 duplicate-photo rejection & mutual vouch-ring detection on the server, and full E2E tests (Playwright) for signup/check-in/vouching remain in Phase 3–5.
- **Vercel CLI deploy token** from earlier turns returned `Error: Not authorized`.
- **Brand favicon & PWA icons (2026-12-24)**: Replaced the default Vercel `src/app/favicon.ico` and boilerplate SVGs with custom **Egna (እኛ)** brand icons (`src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/favicon.ico`, `public/icon.svg`, `public/icon-192.png`, `public/icon-512.png`) and updated `public/manifest.json` + `public/sw.js`.
- **Static `public/manifest.json` icons** now point to real PNG brand icons (`/icon-192.png`, `/icon-512.png`).
- **Untracked proposal files** (`BUSINESS_PROPOSAL.md`, `ONE_PAGE_PROPOSAL.md`, `Egna_*.pdf`) exist in the repo root — decide whether to commit or `.gitignore` them.

---

## 5. Next Concrete Actions (Start Here)

1. **Connect real Supabase project**: Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_INVITE_CODE`, and `MOD_INVITE_CODE` in `.env.local` and Vercel project settings.
2. **Apply migrations in order**:
   - `20260811000000_initial_schema.sql`
   - `20260815000000_platform_v2_features.sql`
   - `20260825000000_platform_admins_and_verification.sql`
   - `20261224000000_launches_and_rls_policies.sql`
3. **Wire live Supabase data access** (replacing `localStorage` fallback inside `user-session.ts` and pages one domain at a time):
   - Auth + `profiles` + `platform_admins` lookup via Server Actions / route handlers
   - `goals` + `goal_routines` + `goal_checkins` (with Supabase Storage upload for proof images)
   - `launches` + `back_launch()` RPC
   - `verification_requests` + `reports` + `moderation_actions`
4. **Update `/api/admin/claim` & `/admin/claim`**: Once live Supabase Auth is connected, require an authenticated user and update role server-side using a service-role client inside the route handler (instead of returning role to client `setUserRole`).
5. **Migrate `src/middleware.ts` to Next.js 16 `proxy.ts`** when ready (currently shows deprecation warning only; builds cleanly).
6. **Add Vitest/Playwright tests** covering RLS isolation, streak calculation, and `back_launch()` idempotency.
7. **Add branded PNG PWA icons** + OpenGraph preview image (`opengraph-image.png`) and commit/ignore the business proposal docs as desired.

---

## 6. Decision Log

- **2026-12-24**: Used `useSyncExternalStore` (`src/lib/use-storage.ts`) instead of `useEffect` + `setState` so client components stay React 19 lint-clean and reactively sync across tabs and same-tab updates.
- **2026-12-24**: Never ship invite codes or fallback passwords to client JS; `/api/admin/claim` fails closed (`503`) if server env vars aren't set.
- **2026-12-24**: Made `THINKING.md` mandatory in `AGENTS.md` so context survives session switches and multiple contributors/agents.
