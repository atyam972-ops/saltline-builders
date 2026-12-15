import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProjectScene from '@/components/projects/ProjectScene';
import SiteFooter from '@/components/cliff/SiteFooter';
import SiteNav from '@/components/cliff/SiteNav';
import { img } from '@/lib/cliff-content';
import { loadCliff } from '@/lib/cliff-store';
import { getProject } from '@/lib/sales';
import { money, statusLabel } from '@/lib/sales-ui';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: 'Project — Saltline Builders' };
  return {
    title: `${project.title} — Saltline Builders`,
    description: project.description || `${project.title}, ${project.place}.`,
  };
}

const shot = (src: string, width = 1600) => (/^https?:/i.test(src) ? img(src, width) : src);

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [c, project] = await Promise.all([loadCliff(), getProject(slug)]);
  if (!project) notFound();

  const cover = project.cover || project.images[0] || c.media.plate;
  const gallery = project.images.filter((image) => image !== project.cover).slice(0, 6);

  return (
    <div className="cliff pd" id="top">
      <SiteNav quote={c.nav.quote} />

      <header className="pdHero">
        <div className="pdHeroCopy">
          <p className="eyebrow">
            Project · {project.place || 'Coast'} {project.year ? `· ${project.year}` : ''}
          </p>
          <h1>{project.title}</h1>
          {project.subtitle && <p className="pdSub">{project.subtitle}</p>}

          <div className="pdPrice">
            {project.price > 0 && <b>{money(project.price, project.currency)}</b>}
            <span className={`caseBadge ${project.status}`}>{statusLabel[project.status]}</span>
          </div>

          <ul className="pdMeta">
            {project.bedrooms > 0 && <li><span>Bedrooms</span>{project.bedrooms}</li>}
            {project.area > 0 && <li><span>Built area</span>{project.area} m²</li>}
            {project.year && <li><span>Year</span>{project.year}</li>}
            {project.features.length > 0 && <li><span>Features</span>{project.features.length}</li>}
          </ul>

          <div className="pdActions">
            <Link className="btn" href="/contact">Enquire about this house</Link>
            <Link className="pdBack" href="/projects">← All projects</Link>
          </div>
        </div>

        <ProjectScene image={shot(cover)} title={project.title} />
      </header>

      <section className="pdCover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shot(cover)} alt={project.title} />
      </section>

      <section className="pdBody">
        <div className="pdStory">
          <p className="eyebrow">The house</p>
          <p className="pdLead">{project.description}</p>
          {project.story && <p className="pdText">{project.story}</p>}
        </div>

        {project.highlights.length > 0 && (
          <aside className="pdFacts">
            <p className="eyebrow">At a glance</p>
            <dl>
              {project.highlights.map((row) => (
                <div key={`${row.k}-${row.v}`}>
                  <dt>{row.k}</dt>
                  <dd>{row.v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </section>

      {project.features.length > 0 && (
        <section className="pdFeatures">
          <p className="eyebrow">Features</p>
          <ul>
            {project.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="pdGallery">
          {gallery.map((image, i) => (
            <figure key={image} className={i === 0 ? 'wide' : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shot(image, 1400)} alt={`${project.title} — view ${i + 1}`} loading="lazy" />
            </figure>
          ))}
        </section>
      )}

      <section className="pgCta">
        <h2>
          <span className="dim">This one is</span>
          <br />
          {project.status === 'sold' ? 'already home.' : 'still yours.'}
        </h2>
        <Link className="btn" href="/contact">Book a viewing</Link>
      </section>

      <SiteFooter f={c.footer} />
    </div>
  );
}
