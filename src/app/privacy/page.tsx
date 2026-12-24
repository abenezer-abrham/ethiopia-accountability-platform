import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Egna handles personal data, consent, proof photos, and Ethiopian data protection requirements.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-2">
          <Link href="/" className="text-xs text-emerald-400 hover:underline">← Back to Egna</Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Privacy Policy (Draft — Pre-Launch)</h1>
          <p className="text-xs text-slate-400">Last updated: December 24, 2026 • Legal counsel review required before public launch.</p>
        </div>

        <Card className="bg-amber-950/40 border-amber-700/50 p-4 text-xs text-amber-200 leading-relaxed">
          <strong>Important Notice (Ethiopia Proclamation No. 1321/2024):</strong> This platform is currently in <strong>local demo preview mode</strong>. Before collecting real personal data from Ethiopian residents on live servers, the operator must consult a qualified Ethiopian lawyer regarding registration with the <strong>Ethiopian Communications Authority (ECA)</strong>, in-country data residency requirements, and explicit informed consent for any cross-border data transfers (e.g. foreign cloud hosting).
        </Card>

        <Card className="bg-slate-900 border-slate-800 p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">1. Current Demo Mode</h2>
            <p>While live Supabase credentials are not connected, anything you type or click is stored locally in your own browser (<code>localStorage</code> / <code>IndexedDB</code>) and is not sent to an Egna database.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">2. Data We Plan to Collect When Live</h2>
            <p>Display name, username, verified email address, optional region/campus/schedule preferences, personal goals, routine check-ins, optional compressed proof photos, and moderation/safety reports.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">3. Proof Photos & Location Privacy</h2>
            <p>Proof photos are compressed on your device to reduce bandwidth usage. Users should blur faces, IDs, addresses, and sensitive screens before posting publicly. Exact street addresses are never required.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">4. Minimum Age</h2>
            <p>You must be at least <strong>16 years old</strong> to create an account. Younger students require verified parent or guardian consent before any live personal data is processed.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">5. Your Rights & Account Deletion</h2>
            <p>You can clear all local data immediately under <Link href="/settings/profile" className="text-emerald-400 underline">Settings → Profile → Delete Local Account Data</Link>. When live accounts launch, full server-side data export and permanent deletion will be provided.</p>
          </section>
        </Card>
      </div>
    </div>
  );
}
