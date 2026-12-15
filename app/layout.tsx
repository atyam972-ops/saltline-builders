import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Saltline Builders',
  description: 'Custom homes on the coast, built by one team from first survey to final handover.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-ink font-sans text-paper antialiased">{children}</body>
    </html>
  );
}
