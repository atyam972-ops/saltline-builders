import type { Metadata } from 'next';
import CliffExperience from '@/components/cliff/CliffExperience';
import { loadCliff } from '@/lib/cliff-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Saltline Builders — Cliff House',
  description:
    'Saltline Builders: custom homes on the coast, built by one team from first survey to final handover.',
};

export default async function HomePage() {
  const content = await loadCliff();
  return <CliffExperience content={content} />;
}
