# Security Architecture — Ethiopia Accountability Platform

## Security Model
1. **Row Level Security (RLS)**: Enabled with concrete policies across all 29 public tables in `supabase/migrations/20261224000000_launches_and_rls_policies.sql`. Users cannot self-elevate `role` or `verification_badge`, and only verified creators or admins can insert into `launches`.
2. **Direct Messaging Isolation**: Users can only access conversations and messages where their `auth.uid()` exists in `conversation_members`.
3. **Server-Side Secret Verification**: Admin/Moderator invitation keys are validated strictly server-side at `POST /api/admin/claim` using `crypto.timingSafeEqual` against `ADMIN_INVITE_CODE` / `MOD_INVITE_CODE`. The endpoint fails closed (`503`) if neither env var is configured. No invitation secrets or fallback passwords exist in client bundles.
4. **Auth & Redirect Safety**:
   - `src/app/login/page.tsx` requires password verification against Supabase when configured; Quick Demo Login buttons render only when Supabase is unconfigured (and `NEXT_PUBLIC_ENABLE_DEMO_LOGIN !== 'false'`).
   - `getSafeRedirectPath()` (`src/lib/supabase/config.ts`) blocks protocol-relative (`//evil.com`) and external redirects in `/login` and `/auth/callback`.
   - `isSafeHttpUrl()` validates user-supplied launch `demo_url` links to allow only `http://` and `https://`.
5. **Audit Logging**: Administrative actions (warning, content removal, user suspension/ban) are tracked in `moderation_actions` (insert/select restricted to admins).
6. **Input Sanitization & Rate Limiting**: Shared validation on client and server, link-guard anti-spam screening, and planned server-side rate limiting on auth, claims, messages, posts, and uploads before public launch.
