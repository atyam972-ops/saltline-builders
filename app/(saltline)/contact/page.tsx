import type { Metadata } from 'next';
import { img } from '@/lib/cliff-content';
import { loadCliff } from '@/lib/cliff-store';
import { listProjects } from '@/lib/sales';
import ContactForm from '@/components/cliff/ContactForm';
import SiteFooter from '@/components/cliff/SiteFooter';
import SiteNav from '@/components/cliff/SiteNav';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact — Saltline Builders',
  description: 'Send the studio the plot, the budget and the plan. We answer every enquiry in two working days.',
};

export default async function ContactPage() {
  const [c, projects] = await Promise.all([loadCliff(), listProjects({ publishedOnly: true })]);
  const k = c.pages.contact;

  return (
    <div className="cliff pg" id="top">
      <SiteNav quote={c.nav.quote} />

      <header className="pgHero">
        <p className="eyebrow">{k.label}</p>
        <h1>
          <span className="dim">{k.l1}</span>
          <br />
          {k.l2}
        </h1>
        <p className="pgLead">{k.intro}</p>
      </header>

      <section className="contactGrid">
        <div className="cFormWrap">
          <ContactForm note={k.formNote} projects={projects.map((p) => ({ slug: p.slug, title: p.title }))} />
        </div>

        <aside className="cDetails">
          <div>
            <p className="eyebrow">Email</p>
            <a href={`mailto:${k.email}`}>{k.email}</a>
          </div>
          <div>
            <p className="eyebrow">Phone</p>
            <a href={`tel:${k.phone.replace(/\s+/g, '')}`}>{k.phone}</a>
          </div>
          <div>
            <p className="eyebrow">Studio</p>
            <p>{k.address}</p>
          </div>
          <div>
            <p className="eyebrow">Hours</p>
            <p>{k.hours}</p>
          </div>
          <p className="cNote">{k.note}</p>
        </aside>
      </section>

      <section className="pgBand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(c.media.band, 1600)} alt="" loading="lazy" />
      </section>

      <SiteFooter f={c.footer} />
    </div>
  );
}
