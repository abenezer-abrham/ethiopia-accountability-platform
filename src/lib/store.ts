export * from './types';
import type {
  Profile,
  Community,
  Post,
  Goal,
  Routine,
  GoalCheckin,
  Challenge,
  Report,
  Squad,
  VerificationRequest,
  Launch,
} from './types';
import { getEthiopiaDateOffset, getEthiopiaDateString } from './ethiopia-time';

// Sample demo profiles (no stock photos — Avatar renders clean initials until users upload real photos)
export const INITIAL_PROFILES: Profile[] = [
  {
    id: 'usr-ceo',
    username: 'abenezer',
    display_name: 'Abenezer Abrham',
    email: 'abenezerabrham61@gmail.com',
    email_verified: true,
    bio: 'Platform Founder & Software Engineer building Egna for Ethiopia.',
    avatar_url: '',
    location_region: 'Addis Ababa',
    sub_city: 'Bole',
    university_campus: 'AAU (Addis Ababa University)',
    active_window: 'Early Bird (5 AM – 8 AM)',
    trust_tier: 'tier_3_leader',
    verification_badge: 'ceo_founder',
    experience_summary: 'Platform Founder',
    role: 'ceo_founder',
    reputation_score: 0,
    created_at: new Date(Date.now() - 90 * 86400000).toISOString(),
  },
  {
    id: 'usr-2',
    username: 'meron_t',
    display_name: 'Meron Tadesse',
    bio: 'Sample moderator profile — trading discipline & accounting enthusiast.',
    avatar_url: '',
    location_region: 'Bahir Dar',
    university_campus: 'Bahir Dar University',
    active_window: 'Morning Focus (8 AM – 12 PM)',
    trust_tier: 'tier_2_verified',
    verification_badge: 'verified_admin',
    experience_summary: 'Sample Moderator',
    role: 'moderator',
    reputation_score: 0,
    created_at: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
  {
    id: 'usr-3',
    username: 'samuel_b',
    display_name: 'Samuel Alemu',
    bio: 'Sample member profile — calisthenics & 5 AM workout routine.',
    avatar_url: '',
    location_region: 'Hawassa',
    university_campus: 'Hawassa University',
    active_window: 'Early Bird (5 AM – 8 AM)',
    trust_tier: 'tier_1_new',
    verification_badge: 'none',
    experience_summary: 'Sample Member',
    role: 'user',
    reputation_score: 0,
    created_at: new Date(Date.now() - 40 * 86400000).toISOString(),
  },
  {
    id: 'usr-4',
    username: 'hiwot_m',
    display_name: 'Hiwot Mengistu',
    bio: 'Sample member profile — cybersecurity learner & study group host.',
    avatar_url: '',
    location_region: 'Addis Ababa',
    sub_city: 'Kirkos',
    university_campus: 'ASTU (Adama Science & Tech)',
    active_window: 'Night Owl (10 PM – 1 AM)',
    trust_tier: 'tier_1_new',
    verification_badge: 'none',
    experience_summary: 'Sample Member',
    role: 'user',
    reputation_score: 0,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
];

// Sample verification requests for demo moderation queue
export const INITIAL_VERIFICATION_REQUESTS: VerificationRequest[] = [
  {
    id: 'vr-1',
    user_id: 'usr-3',
    user_name: 'Samuel Alemu',
    username: 'samuel_b',
    user_avatar: '',
    type: 'individual_creator',
    reason: '[Sample Request] Calisthenics community coach applying for creator badge review.',
    status: 'pending',
    badge_requested: 'verified_partner',
    submitted_at: 'Sample',
  },
  {
    id: 'vr-2',
    user_id: 'usr-4',
    user_name: 'Hiwot Mengistu',
    username: 'hiwot_m',
    user_avatar: '',
    type: 'organization',
    organization_name: 'Campus Study Circle (Sample)',
    official_email: 'example@university.edu.et',
    reason: '[Sample Request] Student study circle organizer requesting community review.',
    status: 'pending',
    badge_requested: 'verified_org',
    submitted_at: 'Sample',
  },
];

export const INITIAL_COMMUNITIES: Community[] = [
  {
    id: 'com-1',
    name: 'Python & Next.js Ethiopia',
    slug: 'python-nextjs-ethiopia',
    description: 'Community of Ethiopian developers practicing full-stack web engineering & accountability.',
    category: 'Programming',
    sub_city: 'Bole',
    university_campus: 'AAU (Addis Ababa University)',
    is_verified: false,
    is_private: false,
    creator_id: 'usr-ceo',
    member_count: 1,
    created_at: new Date(Date.now() - 100 * 86400000).toISOString(),
  },
  {
    id: 'com-2',
    name: 'Ethiopia Calisthenics & Fitness',
    slug: 'ethiopia-fitness',
    description: 'Daily bodyweight workouts, nutrition tips, and streak check-ins across Ethiopian cities.',
    category: 'Fitness',
    sub_city: 'Kirkos',
    is_verified: false,
    is_private: false,
    creator_id: 'usr-3',
    member_count: 1,
    created_at: new Date(Date.now() - 80 * 86400000).toISOString(),
  },
  {
    id: 'com-3',
    name: 'Forex Journaling & Risk ET',
    slug: 'forex-journaling-et',
    description: 'Strict trade logging, risk management rules, and educational accountability. No fake hype or signals.',
    category: 'Forex',
    is_verified: false,
    is_private: false,
    creator_id: 'usr-2',
    member_count: 1,
    created_at: new Date(Date.now() - 45 * 86400000).toISOString(),
  },
  {
    id: 'com-4',
    name: 'Addis Tech Founders & Innovators',
    slug: 'addis-tech-founders',
    description: 'Building sustainable products for local and global problems from Ethiopia.',
    category: 'Business',
    sub_city: 'Yeka',
    is_verified: false,
    is_private: false,
    creator_id: 'usr-ceo',
    member_count: 1,
    created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
];

// Initial 5–8 Person Sample Micro-Squads
// Note: current_members_count represents the ACTUAL baseline count (including seeded members).
export const INITIAL_SQUADS: Squad[] = [
  {
    id: 'sqd-1',
    name: 'Bole 5 AM Calisthenics Circle',
    slug: 'bole-5am-calisthenics',
    category: 'Fitness',
    focus: 'Daily 5:15 AM bodyweight workout & streak check-ins',
    max_members: 6,
    current_members_count: 4,
    sub_city: 'Bole',
    active_window: 'Early Bird (5 AM – 8 AM)',
    leader_id: 'usr-3',
    leader_name: 'Samuel Alemu',
    leader_avatar: '',
    total_squad_streak: 0,
    is_private: false,
    created_at: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
  {
    id: 'sqd-2',
    name: 'AAU 4-Kilo Night Coders',
    slug: 'aau-4kilo-night-coders',
    category: 'Programming',
    focus: 'Nightly 10 PM Next.js & Rust problem solving group',
    max_members: 6,
    current_members_count: 3,
    sub_city: 'Arada',
    university_campus: 'AAU (Addis Ababa University)',
    active_window: 'Night Owl (10 PM – 1 AM)',
    leader_id: 'usr-ceo',
    leader_name: 'Abenezer Abrham',
    leader_avatar: '',
    total_squad_streak: 0,
    is_private: false,
    created_at: new Date(Date.now() - 35 * 86400000).toISOString(),
  },
  {
    id: 'sqd-3',
    name: 'Kirkos Cybersecurity & Network Study',
    slug: 'kirkos-cybersec-study',
    category: 'Education',
    focus: 'CCNA & Linux certification accountability',
    max_members: 6,
    current_members_count: 2,
    sub_city: 'Kirkos',
    active_window: 'Evening Wind-down (6 PM – 9 PM)',
    leader_id: 'usr-4',
    leader_name: 'Hiwot Mengistu',
    leader_avatar: '',
    total_squad_streak: 0,
    is_private: false,
    created_at: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
];

export const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal-1',
    user_id: 'usr-3',
    title: 'Master Next.js 16 & Supabase Architecture',
    description: 'Sample goal: build production-ready apps with strict TypeScript and PostgreSQL RLS.',
    category: 'Programming',
    start_date: getEthiopiaDateOffset(-14),
    target_date: getEthiopiaDateOffset(45),
    status: 'active',
    visibility: 'public',
    target_value: 60,
    current_value: 24,
    unit: 'hours studied',
    created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
  {
    id: 'goal-2',
    user_id: 'usr-3',
    title: '5 AM Morning Calisthenics Routine',
    description: 'Sample goal: build chest/core strength and daily habit discipline.',
    category: 'Fitness',
    start_date: getEthiopiaDateOffset(-20),
    target_date: getEthiopiaDateOffset(60),
    status: 'active',
    visibility: 'public',
    target_value: 30,
    current_value: 16,
    unit: 'days completed',
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
];

export const INITIAL_ROUTINES: Routine[] = [
  {
    id: 'rout-1',
    goal_id: 'goal-1',
    user_id: 'usr-3',
    title: '1 Hour Full-Stack Coding & Deep Practice',
    frequency: 'daily',
    target_minutes: 60,
    created_at: new Date().toISOString(),
  },
  {
    id: 'rout-2',
    goal_id: 'goal-2',
    user_id: 'usr-3',
    title: 'Morning Push-ups & Core Workout',
    frequency: 'daily',
    target_minutes: 30,
    created_at: new Date().toISOString(),
  },
];

const yesterdayEAT = getEthiopiaDateOffset(-1);
const twoDaysAgoEAT = getEthiopiaDateOffset(-2);

export const INITIAL_CHECKINS: GoalCheckin[] = [
  {
    id: 'chk-1',
    goal_id: 'goal-1',
    routine_id: 'rout-1',
    user_id: 'usr-3',
    scheduled_date: yesterdayEAT,
    completed_at: new Date(Date.now() - 86400000).toISOString(),
    status: 'completed',
    note: 'Sample check-in: completed database migration module and RLS security policies.',
  },
  {
    id: 'chk-2',
    goal_id: 'goal-1',
    routine_id: 'rout-1',
    user_id: 'usr-3',
    scheduled_date: twoDaysAgoEAT,
    completed_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    status: 'completed',
    note: 'Sample check-in: practiced React server actions and validation.',
  },
  {
    id: 'chk-3',
    goal_id: 'goal-2',
    routine_id: 'rout-2',
    user_id: 'usr-3',
    scheduled_date: yesterdayEAT,
    completed_at: new Date(Date.now() - 86400000).toISOString(),
    status: 'completed',
    note: 'Sample check-in: morning push-ups and plank workout.',
  },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    community_id: 'com-1',
    author_id: 'usr-ceo',
    author: INITIAL_PROFILES[0],
    title: 'Weekly Developer Accountability Sprint (Sample Post)',
    body: 'Focus on clean architecture, honest validation, and consistent daily practice. Share your study goals below.',
    is_announcement: true,
    likes_count: 0,
    comments_count: 0,
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'post-2',
    community_id: 'com-2',
    author_id: 'usr-3',
    author: INITIAL_PROFILES[2],
    title: 'Morning Calisthenics Check-In (Sample Post)',
    body: 'Consistency beats motivation. Log even a short workout session on tough days.',
    is_announcement: false,
    likes_count: 0,
    comments_count: 0,
    created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];

export const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'chg-1',
    community_id: 'com-1',
    community_name: 'Python & Next.js Ethiopia',
    creator_id: 'usr-ceo',
    title: '30 Days of Code & Build Ethiopia',
    description: 'Commit to coding for at least 1 hour every day for 30 consecutive days. Share daily progress and GitHub commits.',
    start_date: getEthiopiaDateOffset(-3),
    end_date: getEthiopiaDateOffset(27),
    participants_count: 1,
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'chg-2',
    community_id: 'com-2',
    community_name: 'Ethiopia Calisthenics & Fitness',
    creator_id: 'usr-3',
    title: '10,000 Pushups 30-Day Streak',
    description: 'Build consistency with progressive daily bodyweight reps over 30 days.',
    start_date: getEthiopiaDateOffset(-5),
    end_date: getEthiopiaDateOffset(25),
    participants_count: 1,
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: 'rep-1',
    reporter_id: 'usr-2',
    reporter_name: 'Meron Tadesse',
    target_id: 'post-99',
    target_type: 'post',
    reason: 'Scam',
    description: '[Sample Report] Promoting unverified automated trading bot promising 500% daily returns.',
    status: 'pending',
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
];

// Calculation utility: Calculate streak from checkins using Ethiopian Time (EAT)
export function calculateStreak(
  checkins: GoalCheckin[],
  routineId: string,
  referenceDate: Date = new Date()
): { currentStreak: number; longestStreak: number; completionRate: number } {
  const routineCheckins = checkins
    .filter((c) => c.routine_id === routineId && c.status === 'completed')
    .map((c) => c.scheduled_date);

  if (routineCheckins.length === 0) {
    return { currentStreak: 0, longestStreak: 0, completionRate: 0 };
  }

  const uniqueDates = Array.from(new Set(routineCheckins)).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));

  const todayEAT = getEthiopiaDateString(referenceDate);
  const yesterdayEAT = getEthiopiaDateOffset(-1, referenceDate);

  let currentStreak = 0;
  let offset = 0;

  if (uniqueDates.includes(todayEAT)) {
    offset = 0;
  } else if (uniqueDates.includes(yesterdayEAT)) {
    offset = -1;
  } else {
    offset = 1; // streak broken
  }

  if (offset <= 0) {
    while (uniqueDates.includes(getEthiopiaDateOffset(offset, referenceDate))) {
      currentStreak++;
      offset--;
    }
  }

  // Calculate longest streak
  let longestStreak = currentStreak;
  let tempStreak = 0;
  const sortedAsc = [...uniqueDates].sort();

  for (let i = 0; i < sortedAsc.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prev = new Date(`${sortedAsc[i - 1]}T00:00:00Z`);
      const curr = new Date(`${sortedAsc[i]}T00:00:00Z`);
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
      tempStreak = diffDays === 1 ? tempStreak + 1 : 1;
    }
    if (tempStreak > longestStreak) longestStreak = tempStreak;
  }

  const completionRate = Math.min(100, Math.round((uniqueDates.length / 30) * 100));

  return { currentStreak, longestStreak, completionRate };
}

// ─── Launches (Early Access Preview — Payments Disabled) ──────────────────────
// Zero fake prices, zero fake backer counts, zero unauthorized official certificates.
export const INITIAL_LAUNCHES: Launch[] = [
  {
    id: 'launch-learnall',
    creator_id: 'usr-ceo',
    creator_name: 'Abenezer Abrham',
    creator_avatar: '',
    creator_badge: 'ceo_founder',
    name: 'LearnAll',
    tagline: 'Interactive programming language study paths and dashboards.',
    description:
      'Explore structured roadmaps and learning dashboards across multiple programming languages. Payments are disabled — this listing invites early learners to try the live web preview and share feedback.',
    category: 'SaaS / Web App',
    demo_url: 'https://learnall.freebuff.app/dashboard',
    founding_perks: [
      { label: 'Early Preview Access', description: 'Try the live web app at learnall.freebuff.app and share bug reports or suggestions' },
      { label: 'Roadmap Feedback', description: 'Help prioritize which language tracks and study exercises come next' },
    ],
    founding_price: undefined,
    founding_slots: 200,
    founding_backers: 0,
    status: 'active',
    launched_at: getEthiopiaDateOffset(-1),
    tags: ['learnall', 'programming', 'coding', 'web-dev', 'preview'],
    is_sample: false,
    payments_enabled: false,
  },
  {
    id: 'launch-sample-egna-pro',
    creator_id: 'usr-ceo',
    creator_name: 'Abenezer Abrham',
    creator_avatar: '',
    creator_badge: 'ceo_founder',
    name: 'Egna Pro (Concept Preview)',
    tagline: 'Future optional supporter tier — not yet on sale.',
    description:
      'Sample preview of what an optional Egna supporter tier may include once live accounts, refund policies, and local payments (Chapa / Telebirr) are integrated. No payments are accepted right now.',
    category: 'Community',
    founding_perks: [
      { label: 'Planned: Advanced Analytics', description: 'Long-term habit insights once live database storage launches' },
      { label: 'Planned: Waitlist Updates', description: 'Register free interest to hear when real beta pricing is finalized' },
    ],
    founding_price: undefined,
    founding_slots: 100,
    founding_backers: 0,
    status: 'active',
    launched_at: getEthiopiaDateOffset(-2),
    tags: ['sample', 'concept', 'payments-off'],
    is_sample: true,
    payments_enabled: false,
  },
  {
    id: 'launch-sample-fitness',
    creator_id: 'usr-3',
    creator_name: 'Samuel Alemu',
    creator_avatar: '',
    creator_badge: 'none',
    name: 'Calisthenics Routine Pack (Sample)',
    tagline: 'Sample listing showing how fitness coaches can preview programs.',
    description:
      'Demo placeholder illustrating how verified Ethiopian coaches will eventually share structured calisthenics plans with accountability squads. Not an active paid product.',
    category: 'Course / Learning',
    founding_perks: [
      { label: 'Sample Perk', description: 'Example slot showing early-tester perk formatting' },
    ],
    founding_price: undefined,
    founding_slots: 50,
    founding_backers: 0,
    status: 'active',
    launched_at: getEthiopiaDateOffset(-4),
    tags: ['sample', 'fitness', 'demo-data'],
    is_sample: true,
    payments_enabled: false,
  },
];
