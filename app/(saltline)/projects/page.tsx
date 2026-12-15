import type { Metadata } from 'next';
import Link from 'next/link';
import { img } from '@/lib/cliff-content';
import { loadCliff } from '@/lib/cliff-store';
import { listProjects } from '@/lib/sales';
import { money, statusLabel } from '@/lib/sales-ui';
import SiteFooter from '@/components/cliff/SiteFooter';
import SiteNav from '@/components/cliff/SiteNav';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Projects — Saltline Builders',
  description: 'Houses built on the coast: recent projects with prices, status and features.',
};

/** Width-capped proxy for remote photos; uploaded photos are served as they are. */
const shot = (src: string) => (/^https?:/i.test(src) ? img(src, 1200) : src);

export default async function ProjectsPage() {
  const [c, projects] = await Promise.all([loadCliff(), listProjects({ publishedOnly: true })]);
  const p = c.pages.projects;

  return (
    <div className="cliff pg" id="top">
      <SiteNav quote={c.nav.quote} />

      <header className="pgHero">
        <p className="eyebrow">{p.label}</p>
        <h1>
          <span className="dim">{p.l1}</span>
          <br />
          {p.l2}
        </h1>
        <p className="pgLead">{p.intro}</p>
      </header>

      <section className="pgList">
        {projects.map((project, i) => {
          const cover = project.cover || project.images[0] || c.media.plate;
          return (
            <article className="case" key={project.id}>
              <Link className="caseImg" href={`/projects/${project.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shot(cover)} alt={project.title} loading="lazy" />
              </Link>
              <div className="caseTxt">
                <div className="eyebrow">
                  Project {String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                  <span className={`caseBadge ${project.status}`}>{statusLabel[project.status]}</span>
                </div>
                <h2>
                  <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                </h2>
                <ul className="caseMeta">
                  {project.place && <li>{project.place}</li>}
                  {project.year && <li>{project.year}</li>}
                  {project.price > 0 && <li>{money(project.price, project.currency)}</li>}
                  {project.bedrooms > 0 && <li>{project.bedrooms} bed</li>}
                  {project.area > 0 && <li>{project.area} m²</li>}
                </ul>
                {project.description && <p>{project.description}</p>}
                {project.features.length > 0 && (
                  <ul className="caseFeatures">
                    {project.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                )}
                <Link className="caseOpen" href={`/projects/${project.slug}`}>
                  Open project →
                </Link>
              </div>
            </article>
          );
        })}

        {projects.length === 0 && (
          <p className="pgLead">No projects are published yet. Add one from the sales desk.</p>
        )}
      </section>

      <section className="pgCta">
        <h2>
          <span className="dim">Your site is</span>
          <br />
          the next one.
        </h2>
        <a className="btn" href="/contact">Start a house</a>
      </section>

      <SiteFooter f={c.footer} />
    </div>
  );
}
