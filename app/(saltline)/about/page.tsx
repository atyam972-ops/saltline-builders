import type { Metadata } from 'next';
import { img } from '@/lib/cliff-content';
import { loadCliff } from '@/lib/cliff-store';
import SiteFooter from '@/components/cliff/SiteFooter';
import SiteNav from '@/components/cliff/SiteNav';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About — Saltline Builders',
  description: 'A small building studio on the coast: one team, a fixed price, houses built to outlast us.',
};

export default async function AboutPage() {
  const c = await loadCliff();
  const a = c.pages.about;

  return (
    <div className="cliff pg" id="top">
      <SiteNav quote={c.nav.quote} />

      <header className="pgHero">
        <p className="eyebrow">{a.label}</p>
        <h1>
          <span className="dim">{a.l1}</span>
          <br />
          {a.l2}
        </h1>
        <p className="pgLead">{a.intro}</p>
      </header>

      <section className="aboutBody">
        <p className="aboutPara">{a.para}</p>
        <div className="aboutStats">
          {c.proof.stats.map((s) => (
            <div key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="pgBand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(c.media.process, 1600)} alt="" loading="lazy" />
      </section>

      <section className="pgValues">
        {a.values.map((v, i) => (
          <article key={v.t}>
            <div className="eyebrow">0{i + 1}</div>
            <h2>{v.t}</h2>
            <p>{v.d}</p>
          </article>
        ))}
      </section>

      <section className="pgTeam">
        <p className="eyebrow">The people on site</p>
        <div className="teamRow">
          {a.team.map((m) => (
            <div className="teamCard" key={m.name}>
              <div className="teamMark">{m.name.split(' ').map((w) => w[0]).join('')}</div>
              <b>{m.name}</b>
              <span>{m.role}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="pgCta">
        <h2>
          <span className="dim">Four houses</span>
          <br />
          a year, no more.
        </h2>
        <a className="btn" href="/contact">Talk to the studio</a>
      </section>

      <SiteFooter f={c.footer} />
    </div>
  );
}
