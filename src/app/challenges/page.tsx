'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Trophy, Calendar, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, Badge } from '@/components/ui/Card';
import { INITIAL_CHALLENGES, Challenge } from '@/lib/store';
import { isDateExpiredEAT } from '@/lib/ethiopia-time';

export default function ChallengesPage() {
  const [challenges] = useState<Challenge[]>(INITIAL_CHALLENGES);
  const [joinedMap, setJoinedMap] = useState<Record<string, boolean>>({});

  const toggleJoin = (chg: Challenge) => {
    if (isDateExpiredEAT(chg.end_date)) return;
    setJoinedMap((prev) => ({ ...prev, [chg.id]: !prev[chg.id] }));
  };

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
          <Trophy className="w-6 h-6 text-amber-500" />
          <span>Community Challenges</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Timed habit sprints using Ethiopian Time (EAT). Expired challenges are closed to new joins.
        </p>
      </div>

      {challenges.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <Trophy className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">No active challenges right now</p>
          <p className="text-xs text-slate-500">Check back soon for the next community sprint.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((chg) => {
            const isJoined = !!joinedMap[chg.id];
            const expired = isDateExpiredEAT(chg.end_date);
            return (
              <Card key={chg.id} className="space-y-4 flex flex-col justify-between hover:border-amber-500/40 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="amber">{chg.community_name || 'Ethiopian Challenge'}</Badge>
                      {expired && <Badge variant="slate">Ended</Badge>}
                    </div>
                    <span className="text-xs text-slate-400 flex items-center space-x-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>{chg.participants_count + (isJoined ? 1 : 0)} Participants</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{chg.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{chg.description}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{chg.start_date} to {chg.end_date} (EAT)</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/challenges/${chg.id}`}>
                      <Button variant="ghost" size="sm" className="text-emerald-600 font-semibold" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                        Details
                      </Button>
                    </Link>

                    <Button
                      size="sm"
                      variant={expired ? 'outline' : isJoined ? 'outline' : 'primary'}
                      disabled={expired}
                      onClick={() => toggleJoin(chg)}
                    >
                      {expired ? 'Ended' : isJoined ? 'Joined' : 'Join Challenge'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
