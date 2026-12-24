-- Migration: 20261224000000_launches_and_rls_policies.sql
-- Description: Adds launches & launch_backers tables, verification_badge column,
--              enables RLS on all public tables, and replaces placeholder policies
--              with concrete row-level security policies.

-- ─── 1. Profile Verification Badge & Role Constraint ─────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verification_badge TEXT NOT NULL DEFAULT 'none';

-- Ensure root CEO profile carries the ceo_founder badge when present
UPDATE public.profiles
SET verification_badge = 'ceo_founder'
WHERE email = 'abenezerabrham61@gmail.com' AND verification_badge = 'none';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_role_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_role_check
      CHECK (role IN ('user', 'moderator', 'admin', 'ceo_founder'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_verification_badge_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_verification_badge_check
      CHECK (verification_badge IN ('none', 'ceo_founder', 'verified_admin', 'verified_org', 'verified_partner'));
  END IF;
END $$;

-- ─── 2. Security Helper Functions (SECURITY DEFINER) ─────────────────────────
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.platform_admins pa
    WHERE lower(pa.email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
  )
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role IN ('admin', 'moderator', 'ceo_founder')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_ceo_founder()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.platform_admins pa
    WHERE lower(pa.email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
      AND pa.role = 'ceo_founder'
  )
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'ceo_founder'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_verified_creator()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.verification_badge <> 'none'
  );
$$;

-- ─── 3. Launches & Founding Backers Tables ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.launches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
    tagline TEXT NOT NULL CHECK (char_length(trim(tagline)) BETWEEN 5 AND 240),
    description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
    category TEXT NOT NULL CHECK (category IN (
      'SaaS / Web App', 'Mobile App', 'Course / Learning', 'Community',
      'Open Source Tool', 'Content / Newsletter', 'Physical Product', 'Service / Agency', 'Other'
    )),
    logo_url TEXT,
    demo_url TEXT CHECK (demo_url IS NULL OR demo_url ~* '^https?://'),
    founding_perks JSONB NOT NULL DEFAULT '[]'::jsonb,
    founding_price INT CHECK (founding_price IS NULL OR founding_price >= 0),
    founding_slots INT CHECK (founding_slots IS NULL OR founding_slots >= 1),
    founding_backers INT NOT NULL DEFAULT 0 CHECK (founding_backers >= 0),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'funded', 'closed')),
    tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    launched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.launch_backers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    launch_id UUID NOT NULL REFERENCES public.launches(id) ON DELETE CASCADE,
    backer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(launch_id, backer_id)
);

CREATE INDEX IF NOT EXISTS idx_launches_category ON public.launches(category);
CREATE INDEX IF NOT EXISTS idx_launches_status ON public.launches(status);
CREATE INDEX IF NOT EXISTS idx_launches_creator_id ON public.launches(creator_id);
CREATE INDEX IF NOT EXISTS idx_launch_backers_launch_id ON public.launch_backers(launch_id);

-- Atomic, race-condition-safe RPC for backing a launch
CREATE OR REPLACE FUNCTION public.back_launch(p_launch_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_launch public.launches%ROWTYPE;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_launch
  FROM public.launches
  WHERE id = p_launch_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Launch not found';
  END IF;

  IF v_launch.status <> 'active' THEN
    RAISE EXCEPTION 'This launch is not accepting new backers';
  END IF;

  IF v_launch.founding_slots IS NOT NULL AND v_launch.founding_backers >= v_launch.founding_slots THEN
    RAISE EXCEPTION 'All founding spots are filled';
  END IF;

  INSERT INTO public.launch_backers (launch_id, backer_id)
  VALUES (p_launch_id, v_user_id)
  ON CONFLICT (launch_id, backer_id) DO NOTHING;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'already_backed', 'founding_backers', v_launch.founding_backers);
  END IF;

  UPDATE public.launches
  SET founding_backers = founding_backers + 1,
      status = CASE
        WHEN founding_slots IS NOT NULL AND founding_backers + 1 >= founding_slots THEN 'funded'
        ELSE status
      END,
      updated_at = NOW()
  WHERE id = p_launch_id
  RETURNING * INTO v_launch;

  RETURN jsonb_build_object('status', 'backed', 'founding_backers', v_launch.founding_backers, 'launch_status', v_launch.status);
END;
$$;

-- ─── 4. Enable RLS on ALL Public Tables ──────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accountability_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.squad_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proof_vouches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.launches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.launch_backers ENABLE ROW LEVEL SECURITY;

-- ─── 5. Concrete RLS Policies ────────────────────────────────────────────────

-- platform_admins: locked strictly to admins / CEO
DROP POLICY IF EXISTS platform_admins_select ON public.platform_admins;
CREATE POLICY platform_admins_select ON public.platform_admins
  FOR SELECT USING (public.is_platform_admin());

DROP POLICY IF EXISTS platform_admins_ceo_manage ON public.platform_admins;
CREATE POLICY platform_admins_ceo_manage ON public.platform_admins
  FOR ALL USING (public.is_ceo_founder()) WITH CHECK (public.is_ceo_founder());

-- profiles: readable by all; users can only edit own non-privileged fields
DROP POLICY IF EXISTS profiles_select_all ON public.profiles;
CREATE POLICY profiles_select_all ON public.profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'user' AND verification_badge = 'none');

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_platform_admin())
  WITH CHECK (
    public.is_ceo_founder()
    OR (
      auth.uid() = id
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
      AND verification_badge = (SELECT p.verification_badge FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

-- interests & user_interests
DROP POLICY IF EXISTS interests_select_all ON public.interests;
CREATE POLICY interests_select_all ON public.interests FOR SELECT USING (true);

DROP POLICY IF EXISTS user_interests_select_all ON public.user_interests;
CREATE POLICY user_interests_select_all ON public.user_interests FOR SELECT USING (true);

DROP POLICY IF EXISTS user_interests_manage_own ON public.user_interests;
CREATE POLICY user_interests_manage_own ON public.user_interests
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- communities & community_members
DROP POLICY IF EXISTS communities_select_public ON public.communities;
CREATE POLICY communities_select_public ON public.communities
  FOR SELECT USING (
    NOT is_private
    OR public.is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.community_members cm
      WHERE cm.community_id = communities.id AND cm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS communities_insert_auth ON public.communities;
CREATE POLICY communities_insert_auth ON public.communities
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

DROP POLICY IF EXISTS communities_update_owner_or_admin ON public.communities;
CREATE POLICY communities_update_owner_or_admin ON public.communities
  FOR UPDATE USING (auth.uid() = creator_id OR public.is_platform_admin())
  WITH CHECK (auth.uid() = creator_id OR public.is_platform_admin());

DROP POLICY IF EXISTS community_members_select ON public.community_members;
CREATE POLICY community_members_select ON public.community_members FOR SELECT USING (true);

DROP POLICY IF EXISTS community_members_join_leave ON public.community_members;
CREATE POLICY community_members_join_leave ON public.community_members
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS community_members_delete ON public.community_members;
CREATE POLICY community_members_delete ON public.community_members
  FOR DELETE USING (auth.uid() = user_id OR public.is_platform_admin());

-- posts, comments, reactions
DROP POLICY IF EXISTS posts_select ON public.posts;
CREATE POLICY posts_select ON public.posts FOR SELECT USING (true);

DROP POLICY IF EXISTS posts_insert_own ON public.posts;
CREATE POLICY posts_insert_own ON public.posts
  FOR INSERT WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS posts_modify_own_or_admin ON public.posts;
CREATE POLICY posts_modify_own_or_admin ON public.posts
  FOR UPDATE USING (auth.uid() = author_id OR public.is_platform_admin());

DROP POLICY IF EXISTS posts_delete_own_or_admin ON public.posts;
CREATE POLICY posts_delete_own_or_admin ON public.posts
  FOR DELETE USING (auth.uid() = author_id OR public.is_platform_admin());

DROP POLICY IF EXISTS comments_select ON public.comments;
CREATE POLICY comments_select ON public.comments FOR SELECT USING (true);

DROP POLICY IF EXISTS comments_insert_own ON public.comments;
CREATE POLICY comments_insert_own ON public.comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS comments_delete_own_or_admin ON public.comments;
CREATE POLICY comments_delete_own_or_admin ON public.comments
  FOR DELETE USING (auth.uid() = author_id OR public.is_platform_admin());

DROP POLICY IF EXISTS reactions_select ON public.reactions;
CREATE POLICY reactions_select ON public.reactions FOR SELECT USING (true);

DROP POLICY IF EXISTS reactions_manage_own ON public.reactions;
CREATE POLICY reactions_manage_own ON public.reactions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- goals, goal_routines, goal_checkins
DROP POLICY IF EXISTS goals_select ON public.goals;
CREATE POLICY goals_select ON public.goals
  FOR SELECT USING (
    visibility = 'public'
    OR auth.uid() = user_id
    OR public.is_platform_admin()
    OR (
      visibility = 'partners' AND EXISTS (
        SELECT 1 FROM public.accountability_partners ap
        WHERE ap.status = 'accepted'
          AND (
            (ap.requester_id = goals.user_id AND ap.partner_id = auth.uid())
            OR (ap.partner_id = goals.user_id AND ap.requester_id = auth.uid())
          )
      )
    )
  );

DROP POLICY IF EXISTS goals_manage_own ON public.goals;
CREATE POLICY goals_manage_own ON public.goals
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS goal_routines_select ON public.goal_routines;
CREATE POLICY goal_routines_select ON public.goal_routines
  FOR SELECT USING (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_routines.goal_id AND g.visibility = 'public')
  );

DROP POLICY IF EXISTS goal_routines_manage_own ON public.goal_routines;
CREATE POLICY goal_routines_manage_own ON public.goal_routines
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS goal_checkins_select ON public.goal_checkins;
CREATE POLICY goal_checkins_select ON public.goal_checkins
  FOR SELECT USING (
    auth.uid() = user_id
    OR public.is_platform_admin()
    OR EXISTS (SELECT 1 FROM public.goals g WHERE g.id = goal_checkins.goal_id AND g.visibility = 'public')
  );

DROP POLICY IF EXISTS goal_checkins_manage_own ON public.goal_checkins;
CREATE POLICY goal_checkins_manage_own ON public.goal_checkins
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- challenges & participants
DROP POLICY IF EXISTS challenges_select ON public.challenges;
CREATE POLICY challenges_select ON public.challenges FOR SELECT USING (true);

DROP POLICY IF EXISTS challenges_insert_auth ON public.challenges;
CREATE POLICY challenges_insert_auth ON public.challenges
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

DROP POLICY IF EXISTS challenges_update_owner_or_admin ON public.challenges;
CREATE POLICY challenges_update_owner_or_admin ON public.challenges
  FOR UPDATE USING (auth.uid() = creator_id OR public.is_platform_admin());

DROP POLICY IF EXISTS challenge_participants_select ON public.challenge_participants;
CREATE POLICY challenge_participants_select ON public.challenge_participants FOR SELECT USING (true);

DROP POLICY IF EXISTS challenge_participants_manage_own ON public.challenge_participants;
CREATE POLICY challenge_participants_manage_own ON public.challenge_participants
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- follows & accountability_partners
DROP POLICY IF EXISTS follows_select ON public.follows;
CREATE POLICY follows_select ON public.follows FOR SELECT USING (true);

DROP POLICY IF EXISTS follows_manage_own ON public.follows;
CREATE POLICY follows_manage_own ON public.follows
  FOR ALL USING (auth.uid() = follower_id) WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS partners_select_own ON public.accountability_partners;
CREATE POLICY partners_select_own ON public.accountability_partners
  FOR SELECT USING (auth.uid() = requester_id OR auth.uid() = partner_id);

DROP POLICY IF EXISTS partners_insert_requester ON public.accountability_partners;
CREATE POLICY partners_insert_requester ON public.accountability_partners
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

DROP POLICY IF EXISTS partners_update_party ON public.accountability_partners;
CREATE POLICY partners_update_party ON public.accountability_partners
  FOR UPDATE USING (auth.uid() = requester_id OR auth.uid() = partner_id);

-- conversations, conversation_members, messages (strict member isolation)
DROP POLICY IF EXISTS conversations_select_member ON public.conversations;
CREATE POLICY conversations_select_member ON public.conversations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversations.id AND cm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS conversation_members_select_member ON public.conversation_members;
CREATE POLICY conversation_members_select_member ON public.conversation_members
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = conversation_members.conversation_id AND cm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS messages_select_member ON public.messages;
CREATE POLICY messages_select_member ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = messages.conversation_id AND cm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS messages_insert_member ON public.messages;
CREATE POLICY messages_insert_member ON public.messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.conversation_members cm
      WHERE cm.conversation_id = messages.conversation_id AND cm.user_id = auth.uid()
    )
  );

-- notifications (private to recipient)
DROP POLICY IF EXISTS notifications_own ON public.notifications;
CREATE POLICY notifications_own ON public.notifications
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- reports & moderation_actions
DROP POLICY IF EXISTS reports_insert_auth ON public.reports;
CREATE POLICY reports_insert_auth ON public.reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS reports_select_own_or_admin ON public.reports;
CREATE POLICY reports_select_own_or_admin ON public.reports
  FOR SELECT USING (auth.uid() = reporter_id OR public.is_platform_admin());

DROP POLICY IF EXISTS reports_update_admin ON public.reports;
CREATE POLICY reports_update_admin ON public.reports
  FOR UPDATE USING (public.is_platform_admin()) WITH CHECK (public.is_platform_admin());

DROP POLICY IF EXISTS moderation_actions_admin_select ON public.moderation_actions;
CREATE POLICY moderation_actions_admin_select ON public.moderation_actions
  FOR SELECT USING (public.is_platform_admin());

DROP POLICY IF EXISTS moderation_actions_admin_insert ON public.moderation_actions;
CREATE POLICY moderation_actions_admin_insert ON public.moderation_actions
  FOR INSERT WITH CHECK (public.is_platform_admin() AND auth.uid() = moderator_id);

-- blocks (private to blocker)
DROP POLICY IF EXISTS blocks_own ON public.blocks;
CREATE POLICY blocks_own ON public.blocks
  FOR ALL USING (auth.uid() = blocker_id) WITH CHECK (auth.uid() = blocker_id);

-- squads & squad_members
DROP POLICY IF EXISTS squads_select ON public.squads;
CREATE POLICY squads_select ON public.squads
  FOR SELECT USING (
    NOT is_private
    OR leader_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.squad_members sm
      WHERE sm.squad_id = squads.id AND sm.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS squads_insert_auth ON public.squads;
CREATE POLICY squads_insert_auth ON public.squads
  FOR INSERT WITH CHECK (auth.uid() = leader_id);

DROP POLICY IF EXISTS squads_update_leader_or_admin ON public.squads;
CREATE POLICY squads_update_leader_or_admin ON public.squads
  FOR UPDATE USING (auth.uid() = leader_id OR public.is_platform_admin());

DROP POLICY IF EXISTS squad_members_select ON public.squad_members;
CREATE POLICY squad_members_select ON public.squad_members FOR SELECT USING (true);

DROP POLICY IF EXISTS squad_members_manage_own ON public.squad_members;
CREATE POLICY squad_members_manage_own ON public.squad_members
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- proof_verifications & proof_vouches
DROP POLICY IF EXISTS proof_verifications_select ON public.proof_verifications;
CREATE POLICY proof_verifications_select ON public.proof_verifications FOR SELECT USING (true);

DROP POLICY IF EXISTS proof_verifications_insert_own ON public.proof_verifications;
CREATE POLICY proof_verifications_insert_own ON public.proof_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS proof_vouches_select ON public.proof_vouches;
CREATE POLICY proof_vouches_select ON public.proof_vouches FOR SELECT USING (true);

DROP POLICY IF EXISTS proof_vouches_insert_own ON public.proof_vouches;
CREATE POLICY proof_vouches_insert_own ON public.proof_vouches
  FOR INSERT WITH CHECK (
    auth.uid() = auditor_id
    AND NOT EXISTS (
      SELECT 1 FROM public.proof_verifications pv
      WHERE pv.id = proof_vouches.verification_id AND pv.user_id = auth.uid()
    )
  );

-- launches & launch_backers
DROP POLICY IF EXISTS launches_select_public ON public.launches;
CREATE POLICY launches_select_public ON public.launches FOR SELECT USING (true);

DROP POLICY IF EXISTS launches_insert_verified ON public.launches;
CREATE POLICY launches_insert_verified ON public.launches
  FOR INSERT WITH CHECK (
    auth.uid() = creator_id
    AND (public.is_verified_creator() OR public.is_platform_admin())
  );

DROP POLICY IF EXISTS launches_update_creator_or_admin ON public.launches;
CREATE POLICY launches_update_creator_or_admin ON public.launches
  FOR UPDATE USING (auth.uid() = creator_id OR public.is_platform_admin());

DROP POLICY IF EXISTS launch_backers_select_own_or_creator ON public.launch_backers;
CREATE POLICY launch_backers_select_own_or_creator ON public.launch_backers
  FOR SELECT USING (
    auth.uid() = backer_id
    OR public.is_platform_admin()
    OR EXISTS (
      SELECT 1 FROM public.launches l
      WHERE l.id = launch_backers.launch_id AND l.creator_id = auth.uid()
    )
  );
