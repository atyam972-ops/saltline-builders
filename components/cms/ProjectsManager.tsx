'use client';

import { useMemo, useState } from 'react';
import type { Highlight, SalesProject } from '@/lib/sales';
import { money, statusLabel } from '@/lib/sales-ui';

type Draft = {
  id?: string;
  title: string;
  place: string;
  year: string;
  status: 'for-sale' | 'reserved' | 'sold';
  price: string;
  currency: string;
  area: string;
  bedrooms: string;
  description: string;
  subtitle: string;
  story: string;
  highlights: Highlight[];
  features: string[];
  images: string[];
  cover: string;
  published: boolean;
};

const blank = (): Draft => ({
  title: '',
  place: '',
  year: String(new Date().getFullYear()),
  status: 'for-sale',
  price: '',
  currency: 'EUR',
  area: '',
  bedrooms: '',
  description: '',
  subtitle: '',
  story: '',
  highlights: [],
  features: [],
  images: [],
  cover: '',
  published: true,
});

const fromProject = (p: SalesProject): Draft => ({
  id: p.id,
  title: p.title,
  place: p.place,
  year: p.year,
  status: p.status,
  price: String(p.price || ''),
  currency: p.currency,
  area: String(p.area || ''),
  bedrooms: String(p.bedrooms || ''),
  description: p.description,
  subtitle: p.subtitle,
  story: p.story,
  highlights: p.highlights,
  features: p.features,
  images: p.images,
  cover: p.cover,
  published: p.published,
});

/** Shrinks the photo in the browser before it is stored, so a phone shot stays light. */
async function compress(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const max = 1600;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot resize the image.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', 0.82);
}

export default function ProjectsManager({ initial }: { initial: SalesProject[] }) {
  const [projects, setProjects] = useState<SalesProject[]>(initial);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => (current ? { ...current, [key]: value } : current));

  const total = useMemo(
    () => projects.reduce((sum, p) => sum + (p.status === 'sold' ? 0 : p.price), 0),
    [projects],
  );

  const upload = async (files: FileList | null) => {
    if (!files || !files.length || !draft) return;
    setError('');
    setBusy(`Uploading ${files.length} photo${files.length > 1 ? 's' : ''}…`);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const dataUrl = await compress(file);
        const res = await fetch('/api/media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: file.name, dataUrl }),
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.detail || body.error || 'Upload failed');
        uploaded.push(body.url as string);
      }
      if (uploaded.length) {
        setDraft((current) =>
          current
            ? { ...current, images: [...current.images, ...uploaded], cover: current.cover || uploaded[0] }
            : current,
        );
        setNotice(`${uploaded.length} photo${uploaded.length > 1 ? 's' : ''} ready.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setBusy('');
    }
  };

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setError('Give the project a title.');
      return;
    }
    setBusy('Saving…');
    setError('');
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...draft,
          price: Number(draft.price) || 0,
          area: Number(draft.area) || 0,
          bedrooms: Number(draft.bedrooms) || 0,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.detail || body.error || 'Save failed');
      const saved = body as SalesProject;
      setProjects((list) => {
        const rest = list.filter((p) => p.id !== saved.id);
        return [saved, ...rest].sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title));
      });
      setDraft(null);
      setNotice(`Saved “${saved.title}”. It is live on the Projects page.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setBusy('');
    }
  };

  const remove = async (project: SalesProject) => {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    setBusy('Deleting…');
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setProjects((list) => list.filter((p) => p.id !== project.id));
      if (draft?.id === project.id) setDraft(null);
      setNotice(`Deleted “${project.title}”.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setBusy('');
    }
  };

  const togglePublished = async (project: SalesProject) => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...project, published: !project.published }),
    });
    if (res.ok) {
      const saved = (await res.json()) as SalesProject;
      setProjects((list) => list.map((p) => (p.id === saved.id ? saved : p)));
    }
  };

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="eyebrow">Stock</p>
          <h1 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">Projects &amp; stock</h1>
          <p className="mt-2 max-w-xl text-sm text-paper/55">
            Add a house, upload its photos, set the price and the sale status. Published projects appear on the public Projects page at once.
          </p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.22em] text-paper/40">Open stock value</p>
          <p className="font-display text-2xl text-brass">{money(total)}</p>
        </div>
      </header>

      {(error || notice) && (
        <p className={`mt-4 rounded-lg border px-4 py-2 text-xs ${error ? 'border-red-400/30 bg-red-400/10 text-red-200' : 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'}`}>
          {error || notice}
        </p>
      )}

      {!draft && (
        <button
          type="button"
          onClick={() => {
            setDraft(blank());
            setNotice('');
            setError('');
          }}
          className="mt-5 btn-brass"
        >
          + New project
        </button>
      )}

      {draft && (
        <section className="mt-5 plate-dark p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl">{draft.id ? 'Edit project' : 'New project'}</h2>
            <button type="button" onClick={() => setDraft(null)} className="text-[11px] uppercase tracking-[0.18em] text-paper/50 hover:text-paper">
              Close ✕
            </button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="lbl">Title</span>
              <input className="inp" value={draft.title} onChange={(e) => set('title', e.target.value)} placeholder="Cliff House" />
            </label>
            <label>
              <span className="lbl">Place</span>
              <input className="inp" value={draft.place} onChange={(e) => set('place', e.target.value)} placeholder="Valletta coast" />
            </label>
            <label>
              <span className="lbl">Year</span>
              <input className="inp" value={draft.year} onChange={(e) => set('year', e.target.value)} placeholder="2026" />
            </label>
            <label>
              <span className="lbl">Price</span>
              <input className="inp" inputMode="numeric" value={draft.price} onChange={(e) => set('price', e.target.value.replace(/[^0-9.]/g, ''))} placeholder="2140000" />
            </label>
            <label>
              <span className="lbl">Currency</span>
              <select className="inp" value={draft.currency} onChange={(e) => set('currency', e.target.value)}>
                {['EUR', 'USD', 'GBP', 'EGP', 'AED'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="lbl">Status</span>
              <select className="inp" value={draft.status} onChange={(e) => set('status', e.target.value as Draft['status'])}>
                <option value="for-sale">For sale</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
              </select>
            </label>
            <label>
              <span className="lbl">Bedrooms</span>
              <input className="inp" inputMode="numeric" value={draft.bedrooms} onChange={(e) => set('bedrooms', e.target.value.replace(/[^0-9]/g, ''))} placeholder="4" />
            </label>
            <label>
              <span className="lbl">Built area (m²)</span>
              <input className="inp" inputMode="numeric" value={draft.area} onChange={(e) => set('area', e.target.value.replace(/[^0-9.]/g, ''))} placeholder="280" />
            </label>
            <label className="sm:col-span-2">
              <span className="lbl">Short line (under the title on the project page)</span>
              <input className="inp" value={draft.subtitle} onChange={(e) => set('subtitle', e.target.value)} placeholder="A cliffside villa of stone and glass" />
            </label>
            <label className="sm:col-span-2">
              <span className="lbl">Description</span>
              <textarea className="inp" rows={3} value={draft.description} onChange={(e) => set('description', e.target.value)} placeholder="What the house is, and what makes it worth the money." />
            </label>
            <label className="sm:col-span-2">
              <span className="lbl">Story (longer text on the project page)</span>
              <textarea className="inp" rows={5} value={draft.story} onChange={(e) => set('story', e.target.value)} placeholder="The site, the brief, the materials, how long it took." />
            </label>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="lbl">At a glance (facts on the project page)</span>
              <button type="button" onClick={() => set('highlights', [...draft.highlights, { k: '', v: '' }])} className="text-[11px] uppercase tracking-[0.18em] text-brass">
                + Add fact
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {draft.highlights.length === 0 && (
                <p className="text-xs text-paper/40">For example “Plot” / “1,200 m²”, “View” / “Open sea”, “Handover” / “Spring 2027”.</p>
              )}
              {draft.highlights.map((row, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    className="inp sm:w-1/3"
                    value={row.k}
                    onChange={(e) => set('highlights', draft.highlights.map((h, i) => (i === index ? { ...h, k: e.target.value } : h)))}
                    placeholder="Label"
                  />
                  <input
                    className="inp"
                    value={row.v}
                    onChange={(e) => set('highlights', draft.highlights.map((h, i) => (i === index ? { ...h, v: e.target.value } : h)))}
                    placeholder="Value"
                  />
                  <button
                    type="button"
                    onClick={() => set('highlights', draft.highlights.filter((_, i) => i !== index))}
                    className="rounded-lg border border-white/15 px-3 text-xs text-paper/50 hover:border-red-400/50 hover:text-red-300"
                    aria-label="Remove fact"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="lbl">Features</span>
              <button type="button" onClick={() => set('features', [...draft.features, ''])} className="text-[11px] uppercase tracking-[0.18em] text-brass">
                + Add feature
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {draft.features.length === 0 && <p className="text-xs text-paper/40">No features yet — for example “Sea-facing pool”, “Underfloor heating”, “Ten-year warranty”.</p>}
              {draft.features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    className="inp"
                    value={feature}
                    onChange={(e) => set('features', draft.features.map((f, i) => (i === index ? e.target.value : f)))}
                    placeholder="Feature"
                  />
                  <button
                    type="button"
                    onClick={() => set('features', draft.features.filter((_, i) => i !== index))}
                    className="rounded-lg border border-white/15 px-3 text-xs text-paper/50 hover:border-red-400/50 hover:text-red-300"
                    aria-label="Remove feature"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="lbl">Photos</span>
              <label className="cursor-pointer text-[11px] uppercase tracking-[0.18em] text-brass">
                + Upload photos
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
              </label>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {draft.images.map((url) => (
                <div key={url} className={`group relative overflow-hidden rounded-lg border ${draft.cover === url ? 'border-brass' : 'border-white/10'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-24 w-full object-cover" />
                  {draft.cover === url && <span className="absolute left-1 top-1 rounded bg-ink/80 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-brass">Cover</span>}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/85 px-1.5 py-1 text-[9px] uppercase tracking-[0.1em]">
                    <button type="button" onClick={() => set('cover', url)} className="text-paper/70 hover:text-brass">Cover</button>
                    <button type="button" onClick={() => set('images', draft.images.filter((i) => i !== url))} className="text-paper/50 hover:text-red-300">Remove</button>
                  </div>
                </div>
              ))}
              {draft.images.length === 0 && <p className="col-span-full text-xs text-paper/40">No photos yet. Upload a few — the first becomes the cover.</p>}
            </div>
          </div>

          <label className="mt-5 flex items-center gap-2 text-xs text-paper/70">
            <input type="checkbox" checked={draft.published} onChange={(e) => set('published', e.target.checked)} />
            Published on the public site
          </label>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} disabled={Boolean(busy)} className="btn-brass disabled:opacity-60">
              {busy || (draft.id ? 'Save changes' : 'Create project')}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-full border border-white/15 px-5 py-2 text-[11px] uppercase tracking-[0.18em] text-paper/60 hover:border-white/40">
              Cancel
            </button>
          </div>
        </section>
      )}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <article key={project.id} className="plate-dark overflow-hidden">
            <div className="h-40 bg-black/40">
              {project.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.cover} alt={project.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-paper/30">No photo</div>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg leading-tight">{project.title}</h3>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] ${project.status === 'for-sale' ? 'border-brass/40 text-brass' : project.status === 'reserved' ? 'border-amber-300/40 text-amber-200' : 'border-white/15 text-paper/50'}`}>
                  {statusLabel[project.status]}
                </span>
              </div>
              <p className="mt-1 text-xs text-paper/40">{project.place || '—'} · {project.year || '—'}</p>
              <p className="mt-2 font-mono text-sm text-paper/80">{money(project.price, project.currency)}</p>
              <p className="mt-1 text-[11px] text-paper/40">
                {project.features.length} features · {project.images.length} photos · {project.published ? 'live' : 'hidden'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-[0.14em]">
                <button type="button" onClick={() => { setDraft(fromProject(project)); setNotice(''); setError(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="rounded-full border border-white/15 px-3 py-1 text-paper/70 hover:border-brass hover:text-brass">
                  Edit
                </button>
                <a href={`/projects/${project.slug}`} target="_blank" className="rounded-full border border-white/15 px-3 py-1 text-paper/60 hover:border-white/40">
                  View page
                </a>
                <button type="button" onClick={() => togglePublished(project)} className="rounded-full border border-white/15 px-3 py-1 text-paper/60 hover:border-white/40">
                  {project.published ? 'Hide' : 'Publish'}
                </button>
                <button type="button" onClick={() => remove(project)} className="rounded-full border border-white/10 px-3 py-1 text-paper/40 hover:border-red-400/40 hover:text-red-300">
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {projects.length === 0 && !draft && (
        <p className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-6 text-sm text-paper/45">
          No projects yet. Use <strong className="text-paper/70">+ New project</strong> to add the first house.
        </p>
      )}
    </div>
  );
}
