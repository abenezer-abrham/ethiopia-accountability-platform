'use client';

import React, { useMemo, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, FileCheck, Coins, Lock } from 'lucide-react';
import { Card, Badge, Avatar } from './ui/Card';
import { Button } from './ui/Button';
import { DEFAULT_MEMBER, STORAGE_KEYS } from '@/lib/user-session';
import { useStorageSnapshot } from '@/lib/use-storage';
import { Profile } from '@/lib/types';

export interface AuditSubmission {
  id: string;
  authorName: string;
  authorUsername: string;
  routineTitle: string;
  category: string;
  note: string;
  submittedLabel: string;
  requiredVouches: number;
  currentVouches: number;
}

const SAMPLE_AUDITS: AuditSubmission[] = [
  {
    id: 'aud-1',
    authorName: 'Samuel Alemu',
    authorUsername: 'samuel_b',
    routineTitle: 'Morning Push-ups & Core Workout',
    category: 'Fitness',
    note: 'Sample entry illustrating how squad peers will review check-in notes & proof photos once live Supabase storage is connected.',
    submittedLabel: 'Sample',
    requiredVouches: 3,
    currentVouches: 0,
  },
  {
    id: 'aud-2',
    authorName: 'Hiwot Mengistu',
    authorUsername: 'hiwot_m',
    routineTitle: '1-Hour Full-Stack Coding & Deep Practice',
    category: 'Programming',
    note: 'Sample entry illustrating peer review. Real AI vision checking and server-side reputation awards are not active yet.',
    submittedLabel: 'Sample',
    requiredVouches: 3,
    currentVouches: 0,
  },
];

export const ProofAuditSection: React.FC = () => {
  const userRaw = useStorageSnapshot(STORAGE_KEYS.USER);
  const currentUser = useMemo<Profile>(() => {
    if (!userRaw) return DEFAULT_MEMBER;
    try {
      return JSON.parse(userRaw) as Profile;
    } catch {
      return DEFAULT_MEMBER;
    }
  }, [userRaw]);

  const [auditedMap, setAuditedMap] = useState<Record<string, 'approved' | 'rejected'>>({});
  const [notice, setNotice] = useState<string | null>(null);

  const handleAudit = (item: AuditSubmission, decision: 'approved' | 'rejected') => {
    if (item.authorUsername === currentUser.username) {
      setNotice('Self-vouching is blocked. Another community member must review your check-in.');
      setTimeout(() => setNotice(null), 4000);
      return;
    }
    setAuditedMap((prev) => ({ ...prev, [item.id]: decision }));
    setNotice(
      decision === 'approved'
        ? 'Local preview: recorded your sample vouch. Server-side reputation scoring activates when live database is connected.'
        : 'Local preview: flagged sample submission for moderator review.'
    );
    setTimeout(() => setNotice(null), 4000);
  };

  return (
    <Card className="space-y-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Peer Check-In Review (Sample Preview)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Self-vouching is blocked. Anti-abuse rules (duplicate photo hash checks, mutual vouch limits, and server-side rep scoring) are documented for live rollout.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl self-start sm:self-auto">
          <Coins className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
            Rep Preview Only
          </span>
        </div>
      </div>

      {notice && (
        <div className="p-2.5 rounded-xl bg-amber-950/80 border border-amber-700/50 text-amber-200 text-xs font-semibold text-center">
          {notice}
        </div>
      )}

      <div className="space-y-4">
        {SAMPLE_AUDITS.map((item) => {
          const audited = auditedMap[item.id];
          const isSelf = item.authorUsername === currentUser.username;

          return (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-3"
            >
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-center space-x-3">
                  <Avatar name={item.authorName} size="sm" />
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {item.authorName}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      @{item.authorUsername} • {item.submittedLabel}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Badge variant="emerald">{item.category}</Badge>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {item.currentVouches + (audited === 'approved' ? 1 : 0)} / {item.requiredVouches} Vouches
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {item.routineTitle}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {item.note}
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/50 p-4 flex items-center gap-3 text-xs text-slate-500">
                <FileCheck className="w-5 h-5 text-slate-400 shrink-0" />
                <span>
                  Sample proof placeholder (no stock photo shown). Real proof uploads will be compressed on-device and stored privately once Supabase Storage is connected.
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[11px] text-slate-500">
                  {isSelf ? 'You cannot vouch for your own submission.' : 'Review this sample check-in:'}
                </span>

                {isSelf ? (
                  <span className="text-xs font-semibold text-amber-500 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Self-vouch blocked</span>
                  </span>
                ) : audited ? (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Recorded ({audited.toUpperCase()})</span>
                  </span>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      onClick={() => handleAudit(item, 'rejected')}
                      leftIcon={<XCircle className="w-3.5 h-3.5" />}
                    >
                      Flag
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      className="text-xs"
                      onClick={() => handleAudit(item, 'approved')}
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    >
                      Sample Vouch
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
