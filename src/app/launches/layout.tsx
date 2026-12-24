import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Launches — Be Their First',
  description:
    'Discover and back new products, learning hubs, and communities launched by verified Ethiopian creators — including LearnAll, Egna Pro, CalisthenicsET, and ASTU CTF Club Hub.',
  openGraph: {
    title: 'Egna Launches — Be Their First',
    description:
      'Verified Ethiopian creators launch here first. Claim founding perks and help builders land their first real users.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Egna Launches — Be Their First',
    description:
      'Back verified Ethiopian builders early and unlock exclusive founding perks.',
  },
};

export default function LaunchesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
