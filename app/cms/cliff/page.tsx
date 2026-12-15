import CliffEditor from '@/components/cliff/CliffEditor';
import { loadCliff } from '@/lib/cliff-store';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Site content — Saltline Builders',
  robots: { index: false, follow: false },
};

export default async function CliffCmsPage() {
  const content = await loadCliff();
  return <CliffEditor initial={content} />;
}
