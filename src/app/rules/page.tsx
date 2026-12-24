import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Community Rules',
  description: 'Trust, safety, and anti-abuse rules for Egna squads, posts, check-ins, and launches.',
};

export default function RulesPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-2">
          <Link href="/" className="text-xs text-emerald-400 hover:underline">← Back to Egna</Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Community Rules & Anti-Abuse Policy</h1>
          <p className="text-xs text-slate-400">Built to keep Egna high-trust, spam-free, and genuinely useful.</p>
        </div>

        <Card className="bg-slate-900 border-slate-800 p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">1. Zero Scams & Unverified Financial Claims</h2>
            <p>No forex/crypto signal groups, fake return promises, pyramid schemes, or unsolicited promotional Telegram/WhatsApp link drops.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">2. Honest Check-Ins & Anti-Vouch Abuse</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>No self-vouching:</strong> You may never approve your own proof submission.</li>
              <li><strong>No vouching rings:</strong> Repeated mutual vouching between the same small accounts will be flagged and excluded from reputation calculations.</li>
              <li><strong>No reused proof photos:</strong> Duplicate image hashes and recycled screenshots are rejected or flagged for moderator review.</li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">3. Protect Privacy</h2>
            <p>Never upload photos showing other people&apos;s faces, student IDs, private chats, or home addresses without permission. Use the on-device blur tool before posting publicly.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">4. Respect & Accountability</h2>
            <p>Give constructive feedback, respect squad schedules, and report harassment or spam immediately. Violating these rules may result in warnings, content removal, or suspension.</p>
          </section>
        </Card>
      </div>
    </div>
  );
}
