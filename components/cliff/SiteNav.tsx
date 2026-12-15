import Link from 'next/link';

/** The pill menu. It sits on every Saltline page. */
export default function SiteNav({ quote }: { quote: string }) {
  return (
    <nav className="cliff-nav">
      <Link href="/" aria-label="Saltline Builders home">
        <svg viewBox="0 0 26 14" width="26" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0" />
        </svg>
      </Link>
      <Link href="/#process">Process</Link>
      <Link href="/projects">Projects</Link>
      <Link href="/about">About</Link>
      <Link href="/contact" className="opt">Contact</Link>
      <Link href="/contact" className="q">{quote}</Link>
    </nav>
  );
}
