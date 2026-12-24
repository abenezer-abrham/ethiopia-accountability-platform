import Link from 'next/link';
import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing use of the Egna accountability platform and preview launches.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="space-y-2">
          <Link href="/" className="text-xs text-emerald-400 hover:underline">← Back to Egna</Link>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Terms of Service (Draft — Pre-Launch)</h1>
          <p className="text-xs text-slate-400">Last updated: December 24, 2026 • Subject to legal review before public launch.</p>
        </div>

        <Card className="bg-slate-900 border-slate-800 p-6 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">1. Preview Status & No Active Payments</h2>
            <p>Egna is currently running as an early preview. <strong>Payments are turned off.</strong> No listing on Egna Launches collects money, guarantees perks, or sells an official certificate until authorized creator agreements, refund terms, and local payment providers (such as Chapa or Telebirr) are live.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">2. Sample Listings & Endorsements</h2>
            <p>Items marked <strong>Sample</strong> or <strong>Concept Preview</strong> are placeholders showing how the interface works. They do not represent paid products, partnerships, or official university endorsements.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">3. Prohibited Conduct</h2>
            <p>Scams, guaranteed-return investment schemes, impersonation, harassment, spam links, fake proof submissions, and self-vouching or vouch-ring manipulation are strictly prohibited. See our <Link href="/rules" className="text-emerald-400 underline">Community Rules</Link>.</p>
          </section>

          <section className="space-y-1.5">
            <h2 className="text-base font-bold text-white">4. Eligibility</h2>
            <p>By using Egna, you confirm you are at least 16 years old (or using it with guardian consent once guardian flows are active).</p>
          </section>
        </Card>
      </div>
    </div>
  );
}
