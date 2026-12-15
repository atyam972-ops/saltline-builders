import type { Metadata } from 'next';
import Link from 'next/link';
import { today } from '@/lib/sales-ui';

export const metadata: Metadata = {
  title: 'Sales dashboard — Saltline Builders',
  robots: { index: false, follow: false },
};

const links = [
  { href: '/cms', label: 'Overview' },
  { href: '/cms/projects', label: 'Projects & stock' },
  { href: '/cms/leads', label: 'Enquiries' },
  { href: '/cms/cliff', label: 'Site content' },
];

export default function CmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/cms" className="flex items-center gap-3">
            <span className="font-display text-xl tracking-tight">Saltline</span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-paper/40">Sales desk</span>
          </Link>
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-paper/45">
            <span className="hidden sm:inline">{today()}</span>
            <a href="/" target="_blank" className="rounded-full border border-white/15 px-3 py-1.5 hover:border-brass hover:text-brass">
              View site
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:px-8">
        <nav className="flex gap-2 overflow-x-auto pb-1 lg:w-52 lg:shrink-0 lg:flex-col lg:overflow-visible lg:pb-0">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 rounded-full border border-white/10 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-paper/65 transition-colors hover:border-brass hover:text-brass lg:rounded-lg lg:border-transparent lg:hover:bg-white/5"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 flex-1 pb-16">{children}</main>
      </div>
    </div>
  );
}
