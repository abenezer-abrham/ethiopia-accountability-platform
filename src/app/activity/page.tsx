'use client';

import React, { useMemo } from 'react';
import { Activity, Flame, CheckCircle2, Trophy, Users, Sparkles } from 'lucide-react';
import { Card, Badge, Avatar } from '@/components/ui/Card';
import { DEFAULT_MEMBER, STORAGE_KEYS } from '@/lib/user-session';
import { INITIAL_CHECKINS, INITIAL_ROUTINES, GoalCheckin } from '@/lib/store';
import { useStorageSnapshot } from '@/lib/use-storage';
import { Profile } from '@/lib/types';

export default function ActivityPage() {
  const userRaw = useStorageSnapshot(STORAGE_KEYS.USER);
  const checkinsRaw = useStorageSnapshot(STORAGE_KEYS.CHECKINS);

  const dynamicActivities = useMemo(() => {
    let user: Profile = DEFAULT_MEMBER;
    if (userRaw) {
      try {
        user = JSON.parse(userRaw) as Profile;
      } catch {
        user = DEFAULT_MEMBER;
      }
    }

    let checkins: GoalCheckin[] = INITIAL_CHECKINS;
    if (checkinsRaw) {
      try {
        const stored: GoalCheckin[] = JSON.parse(checkinsRaw);
        checkins = [...stored, ...INITIAL_CHECKINS.filter(c => !stored.some(uc => uc.id === c.id))];
      } catch {
        checkins = INITIAL_CHECKINS;
      }
    }

    const userActivities = checkins.map((c) => {
      const routine = INITIAL_ROUTINES.find((r) => r.id === c.routine_id);
      return {
        id: c.id,
        user: user.display_name,
        avatar: user.avatar_url,
        action: 'verified daily routine',
        detail: routine?.title || c.note || 'Verified daily habit routine',
        streak: 3,
        time: c.completed_at ? 'Today' : 'Recently',
        type: 'routine',
      };
    });

    const defaultActivities = [
      {
        id: 'act-1',
        user: 'Abenezer Abrham',
        avatar: '',
        action: 'completed a sample daily routine',
        detail: '1 Hour Full-Stack Coding & Deep Practice',
        streak: 2,
        time: 'Sample',
        type: 'routine'
      },
      {
        id: 'act-2',
        user: 'Meron Tadesse',
        avatar: '',
        action: 'completed a sample daily routine',
        detail: 'Forex Trade Journaling & Risk Check',
        streak: 1,
        time: 'Sample',
        type: 'routine'
      },
      {
        id: 'act-3',
        user: 'Samuel Alemu',
        avatar: '',
        action: 'joined sample challenge',
        detail: '10,000 Pushups 30-Day Streak',
        time: 'Sample',
        type: 'challenge'
      }
    ];

    return [...userActivities, ...defaultActivities];
  }, [userRaw, checkinsRaw]);

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
          <Activity className="w-6 h-6 text-emerald-600" />
          <span>Social Activity Stream</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Verified progress and habit milestones from your partners and joined communities.
        </p>
      </div>

      <div className="space-y-4">
        {dynamicActivities.length === 0 ? (
          <Card className="p-10 text-center space-y-2">
            <Activity className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">No activity yet</p>
            <p className="text-xs text-slate-500">Complete a daily routine check-in on Home to see your streak updates here.</p>
          </Card>
        ) : (
          dynamicActivities.map((act) => (
          <Card key={act.id} className="flex items-start space-x-4 p-4">
            <Avatar name={act.user} src={act.avatar} size="md" />
            <div className="space-y-1 flex-1">
              <p className="text-xs text-slate-800 dark:text-slate-200">
                <span className="font-bold text-slate-900 dark:text-slate-100">{act.user}</span>{' '}
                <span className="text-slate-500">{act.action}</span>{' '}
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">{act.detail}</span>
              </p>

              <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                <span>{act.time}</span>
                {act.streak && (
                  <span className="flex items-center space-x-1 text-amber-500 font-bold">
                    <Flame className="w-3 h-3 fill-amber-500" />
                    <span>{act.streak}-day streak</span>
                  </span>
                )}
              </div>
            </div>
          </Card>
        )))}
      </div>
    </div>
  );
}
