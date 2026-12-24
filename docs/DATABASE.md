# Database Schema & Connection Pooling — Ethiopia Accountability Platform

## 1. Connection Pooling & High Concurrency Architecture (Port 6543)

The platform is designed to handle **1,000+ concurrent active users** without database connection bottlenecks:

1. **HTTPS REST API (`@supabase/ssr`)**:
   - Web requests via `@supabase/ssr` (in `src/lib/supabase/client.ts` and `server.ts`) communicate over HTTPS with Supabase's auto-pooled PostgREST layer.

2. **Supavisor Transaction Pooler (Port 6543)**:
   - For direct database drivers or ORMs (Prisma / Drizzle), connections use **Supavisor Transaction Mode** on port `6543`.
   - **Transaction Mode** allows 200+ concurrent user requests to share ~15 active PostgreSQL connections with sub-10ms query execution times.

```env
DATABASE_URL="postgres://postgres.[project-id]:[password]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
```

---

## 2. Core Tables & Relationships

### `profiles`
Stores user profile information, display name, username, region, role (`user`, `moderator`, `admin`), and reputation score.

### `goals` & `goal_routines` & `goal_checkins`
- `goals`: Long term objective, category, target dates, target quantity, visibility (`public`, `partners`, `private`).
- `goal_routines`: Individual recurring schedules (daily, weekly, weekdays) belonging to a goal.
- `goal_checkins`: Checked-in sessions containing scheduled date, completion timestamp, note, and evidence URL. Idempotency enforced via `UNIQUE(routine_id, scheduled_date)`.

### `communities` & `community_members` & `posts` & `comments`
- `communities`: Interest group, category, member counts, verified badge, description.
- `posts`: Community posts with title, body, optional media attachment, and announcement flag.
- `comments`: Direct parent-child comments under posts.

### `conversations` & `messages`
- Direct messaging store enforcing membership authorization checks and link guards.

### `squads` & `squad_members` (New in Migration 20260815)
- `squads`: 5-8 person micro-accountability circles with shared daily streaks, active schedule window (`Early Bird`, `Night Owl`), sub-city, and university campus.
- `squad_members`: Membership records, daily check-in states, and personal streak within the squad.

### `proof_verifications` & `proof_vouches` (New in Migration 20260815)
- `proof_verifications`: Client-compressed evidence logs, EXIF timestamp validation flags, AI vision pre-screening confidence scores, and privacy face-blur flags.
- `proof_vouches`: Incentivized peer audit records with 10 Rep point staking and +15 Rep consensus rewards.

### `reports` & `moderation_actions` & `audit_logs`
- System moderation tracking for reports (spam, scam, harassment, misinformation), regex link guard violations, and moderator audit history.

### `platform_admins` (Migration `20260825000000`)
- Authoritative admin/moderator/CEO email cross-reference table seeded with `abenezerabrham61@gmail.com` (`ceo_founder`).
- Also adds `email` and `email_verified` columns to `profiles`.

### `launches` & `launch_backers` (Migration `20261224000000`)
- `launches`: Verified-creator product launches with category/status/URL `CHECK` constraints, `founding_perks` (`JSONB`), optional `founding_price` (ETB) and `founding_slots`, `founding_backers` count, and `tags`.
- `launch_backers`: Unique `(launch_id, backer_id)` backing ledger preventing duplicate spot claims.
- `back_launch(p_launch_id UUID)`: Atomic `SECURITY DEFINER` RPC using `FOR UPDATE` row locking to increment backer count, enforce slot limits, and flip status to `'funded'` when sold out.
- Adds `profiles.verification_badge` with role/badge `CHECK` constraints.

---

## 3. Row Level Security (RLS) Coverage
Migration `20261224000000_launches_and_rls_policies.sql` enables RLS and defines concrete policies across **all 29 public tables**, powered by helper functions:
- `public.is_platform_admin()`
- `public.is_ceo_founder()`
- `public.is_verified_creator()`

Users cannot self-escalate `profiles.role` or `profiles.verification_badge`, cannot read other users' private goals/DMs/blocks/notifications, cannot vouch for their own proof submissions, and cannot publish launches without verification.

