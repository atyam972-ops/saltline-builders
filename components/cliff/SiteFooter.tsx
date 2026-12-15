import Link from 'next/link';
import type { CliffFooter } from '@/lib/cliff-content';

/** Footer for every Saltline page. All copy comes from the content studio. */
export default function SiteFooter({ f }: { f: CliffFooter }) {
  return (
    <footer className="site-foot">
      <div className="footTop">
        <div className="footBrand">
          <div className="footMark">
            <svg viewBox="0 0 26 14" width="30" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M1 9c3-5 5-5 8 0s5 5 8 0 5-5 8 0" />
            </svg>
            <span>Saltline Builders</span>
          </div>
          <p>{f.blurb}</p>
          <p className="footNote">{f.note}</p>
        </div>

        <div className="footCol">
          <p className="eyebrow">{f.explore}</p>
          <Link href="/">Home</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
        </div>

        <div className="footCol">
          <p className="eyebrow">{f.contact}</p>
          <a href={`mailto:${f.email}`}>{f.email}</a>
          <a href={`tel:${f.phone.replace(/\s+/g, '')}`}>{f.phone}</a>
          <p className="footPlain">{f.address}</p>
        </div>

        <div className="footCol">
          <p className="eyebrow">{f.studio}</p>
          <Link href="/#gallery">Selected work</Link>
          <Link href="/contact">Request a quote</Link>
          <Link href="/cms">Sales desk</Link>
        </div>
      </div>

      <div className="footBase">
        <span>© {new Date().getFullYear()} Saltline Builders</span>
        <span className="footCredit">{f.credit}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
