import type { Metadata } from 'next';
import { Inter_Tight } from 'next/font/google';
import '../cliff/cliff.css';

const inter = Inter_Tight({
  subsets: ['latin'],
  weight: 'variable',
  display: 'swap',
  variable: '--font-inter-tight',
});

export const metadata: Metadata = {
  title: 'Saltline Builders',
  description: 'Custom homes on the coast, built by one team from first survey to final handover.',
};

export default function SaltlineLayout({ children }: { children: React.ReactNode }) {
  return <div className={inter.variable}>{children}</div>;
}
