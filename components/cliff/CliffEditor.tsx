'use client';

import { useMemo, useState } from 'react';
import { CLIFF_DEFAULT, type CliffContent } from '@/lib/cliff-content';

type Field = { path: string; label: string; multiline?: boolean; number?: boolean };
type Group = { id: string; title: string; note?: string; fields: Field[] };

function setPath(source: CliffContent, path: string, value: unknown): CliffContent {
  const keys = path.split('.');
  const clone = JSON.parse(JSON.stringify(source)) as CliffContent;
  let cursor = clone as unknown as Record<string, any>;
  for (let i = 0; i < keys.length - 1; i++) {
    cursor = cursor[keys[i]];
  }
  cursor[keys[keys.length - 1]] = value;
  return clone;
}

function getPath(source: CliffContent, path: string): string {
  const value = path
    .split('.')
    .reduce<any>((acc, key) => (acc == null ? acc : acc[key]), source);
  return value == null ? '' : String(value);
}

const groupsOf = (): Group[] => [
  {
    id: 'nav',
    title: 'Navigation',
    note: 'The quote button in the menu on every page.',
    fields: [{ path: 'nav.quote', label: 'Quote button label' }],
  },
  {
    id: 'hero',
    title: 'Home — hero',
    note: 'The first screen of the home page, in two scroll states.',
    fields: [
      { path: 'hero.pA', label: 'First paragraph', multiline: true },
      { path: 'hero.lA1', label: 'Headline line 1' },
      { path: 'hero.lA2', label: 'Headline line 2' },
      { path: 'hero.pB', label: 'Second paragraph', multiline: true },
      { path: 'hero.lB1', label: 'Second headline line 1' },
      { path: 'hero.lB2', label: 'Second headline line 2' },
      { path: 'hero.cta', label: 'Button' },
      { path: 'hero.ctaAlt', label: 'Text link' },
    ],
  },
  {
    id: 'proof',
    title: 'Home — proof',
    fields: [
      { path: 'proof.l1', label: 'Heading line 1' },
      { path: 'proof.l2a', label: 'Heading line 2 (dim part)' },
      { path: 'proof.l2b', label: 'Heading line 2 (accent part)' },
      { path: 'proof.para', label: 'Paragraph', multiline: true },
      ...Array.from({ length: 4 }, (_, i) => [
        { path: `proof.stats.${i}.value`, label: `Stat ${i + 1} value` },
        { path: `proof.stats.${i}.label`, label: `Stat ${i + 1} label` },
      ]).flat(),
    ],
  },
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `project-${i}`,
    title: `Home — project ${i + 1}`,
    note: 'The four project cards inside the home page gallery.',
    fields: [
      { path: `projects.${i}.t1`, label: 'Title line 1' },
      { path: `projects.${i}.t2`, label: 'Title line 2' },
      { path: `projects.${i}.value`, label: 'Contract value (number)', number: true },
      { path: `projects.${i}.text`, label: 'Description', multiline: true },
    ],
  })),
  ...Array.from({ length: 4 }, (_, i) => ({
    id: `stage-${i}`,
    title: `Home — stage ${i + 1}`,
    fields: [
      { path: `stages.${i}.label`, label: 'Label' },
      { path: `stages.${i}.h1`, label: 'Heading line 1' },
      { path: `stages.${i}.h2`, label: 'Heading line 2' },
      { path: `stages.${i}.para`, label: 'Paragraph', multiline: true },
      { path: `stages.${i}.items.0`, label: 'List item 1' },
      { path: `stages.${i}.items.1`, label: 'List item 2' },
      { path: `stages.${i}.items.2`, label: 'List item 3' },
      { path: `stages.${i}.caption`, label: 'Photo caption' },
    ],
  })),
  {
    id: 'band',
    title: 'Home — final band',
    fields: [
      { path: 'band.l1', label: 'Headline line 1' },
      { path: 'band.l2', label: 'Headline line 2' },
      { path: 'band.stat', label: 'Stat value' },
      { path: 'band.statLabel', label: 'Stat label' },
    ],
  },
  {
    id: 'media',
    title: 'Media',
    note: 'Direct links to the source images and the build clip.',
    fields: [
      { path: 'media.plate', label: 'Hero still', multiline: true },
      { path: 'media.gallery', label: 'Gallery sheet (2×2)', multiline: true },
      { path: 'media.process', label: 'Process sheet (2×2)', multiline: true },
      { path: 'media.band', label: 'Band photo', multiline: true },
      { path: 'media.video', label: 'Build clip (mp4)', multiline: true },
    ],
  },
  {
    id: 'footer',
    title: 'Footer',
    note: 'Shown at the bottom of every page.',
    fields: [
      { path: 'footer.blurb', label: 'Brand line', multiline: true },
      { path: 'footer.explore', label: 'Links column heading' },
      { path: 'footer.contact', label: 'Contact column heading' },
      { path: 'footer.studio', label: 'Studio column heading' },
      { path: 'footer.address', label: 'Address' },
      { path: 'footer.phone', label: 'Phone' },
      { path: 'footer.email', label: 'Email' },
      { path: 'footer.note', label: 'Small note', multiline: true },
      { path: 'footer.credit', label: 'Credit line' },
    ],
  },
  {
    id: 'projects-page',
    title: 'Projects page — header',
    fields: [
      { path: 'pages.projects.label', label: 'Eyebrow label' },
      { path: 'pages.projects.l1', label: 'Headline line 1 (dim)' },
      { path: 'pages.projects.l2', label: 'Headline line 2' },
      { path: 'pages.projects.intro', label: 'Intro paragraph', multiline: true },
    ],
  },
  {
    id: 'about',
    title: 'About page',
    fields: [
      { path: 'pages.about.label', label: 'Eyebrow label' },
      { path: 'pages.about.l1', label: 'Headline line 1 (dim)' },
      { path: 'pages.about.l2', label: 'Headline line 2' },
      { path: 'pages.about.intro', label: 'Intro paragraph', multiline: true },
      { path: 'pages.about.para', label: 'Studio story', multiline: true },
      ...Array.from({ length: 3 }, (_, i) => [
        { path: `pages.about.values.${i}.t`, label: `Value ${i + 1} title` },
        { path: `pages.about.values.${i}.d`, label: `Value ${i + 1} text`, multiline: true },
      ]).flat(),
      ...Array.from({ length: 3 }, (_, i) => [
        { path: `pages.about.team.${i}.name`, label: `Person ${i + 1} name` },
        { path: `pages.about.team.${i}.role`, label: `Person ${i + 1} role` },
      ]).flat(),
    ],
  },
  {
    id: 'contact',
    title: 'Contact page',
    fields: [
      { path: 'pages.contact.label', label: 'Eyebrow label' },
      { path: 'pages.contact.l1', label: 'Headline line 1 (dim)' },
      { path: 'pages.contact.l2', label: 'Headline line 2' },
      { path: 'pages.contact.intro', label: 'Intro paragraph', multiline: true },
      { path: 'pages.contact.email', label: 'Email' },
      { path: 'pages.contact.phone', label: 'Phone' },
      { path: 'pages.contact.address', label: 'Address' },
      { path: 'pages.contact.hours', label: 'Hours' },
      { path: 'pages.contact.note', label: 'Small note', multiline: true },
      { path: 'pages.contact.formNote', label: 'Form note' },
    ],
  },
];

export default function CliffEditor({ initial }: { initial: CliffContent }) {
  const [content, setContent] = useState<CliffContent>(initial);
  const [saved, setSaved] = useState<CliffContent>(initial);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [detail, setDetail] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string>('hero');

  const groups = useMemo(groupsOf, []);
  const dirty = JSON.stringify(content) !== JSON.stringify(saved);

  const update = (path: string, value: unknown) => {
    setContent((current) => setPath(current, path, value));
    setState('idle');
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => ({
        ...group,
        fields: group.fields.filter(
          (field) => field.label.toLowerCase().includes(q) || field.path.toLowerCase().includes(q),
        ),
      }))
      .filter((group) => group.fields.length > 0);
  }, [groups, query]);

  const save = async () => {
    setState('saving');
    setDetail('');
    try {
      const res = await fetch('/api/cliff', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      if (!res.ok) throw new Error(await res.text());
      const next = (await res.json()) as CliffContent;
      setContent(next);
      setSaved(next);
      setState('saved');
    } catch (error) {
      setState('error');
      setDetail(error instanceof Error ? error.message : 'Save failed');
    }
  };

  return (
    <div>
      <header className="sticky top-0 z-20 -mx-4 border-b border-white/10 bg-ink/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Site content</p>
            <h1 className="mt-1 font-display text-2xl">Words on the site</h1>
          </div>
          <div className="flex items-center gap-2">
            {dirty && <span className="text-[10px] uppercase tracking-[0.18em] text-amber-200">Unsaved</span>}
            <a href="/" target="_blank" className="rounded-full border border-white/15 px-4 py-2 text-[10px] uppercase tracking-[0.16em] text-paper/65 hover:border-white/40">
              View site
            </a>
            <button type="button" onClick={save} disabled={state === 'saving'} className="btn-brass disabled:opacity-60">
              {state === 'saving' ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
        {(state === 'saved' || state === 'error') && (
          <p className={`mt-2 text-xs ${state === 'error' ? 'text-red-300' : 'text-emerald-300'}`}>
            {state === 'error' ? detail || 'Save failed.' : 'Saved. Every page shows the new words on reload.'}
          </p>
        )}
      </header>

      <div className="mt-5 flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-60 lg:shrink-0">
          <label className="block">
            <span className="lbl">Find a field</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. phone, headline"
              className="inp text-xs"
            />
          </label>
          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {visible.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => {
                  setOpen(group.id);
                  document.getElementById(`group-${group.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className={`shrink-0 rounded-lg px-3 py-2 text-left text-[11px] uppercase tracking-[0.12em] transition-colors ${open === group.id ? 'bg-white/10 text-brass' : 'text-paper/55 hover:bg-white/5 hover:text-paper'}`}
              >
                {group.title}
                <span className="ml-2 font-mono text-[9px] text-paper/30">{group.fields.length}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1 space-y-4 pb-24">
          {visible.length === 0 && (
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-paper/50">
              No field matches “{query}”. Clear the search to see every section.
            </p>
          )}

          {visible.map((group) => {
            const expanded = query.trim().length > 0 || open === group.id;
            return (
              <section key={group.id} id={`group-${group.id}`} className="scroll-mt-32 rounded-xl border border-white/10 bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => setOpen(expanded && !query ? '' : group.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span>
                    <span className="font-display text-lg">{group.title}</span>
                    {group.note && <span className="mt-0.5 block text-[11px] text-paper/40">{group.note}</span>}
                  </span>
                  <span className="flex items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-paper/35">
                    {group.fields.length} fields
                    <span className={`transition-transform ${expanded ? 'rotate-180' : ''}`}>⌄</span>
                  </span>
                </button>

                {expanded && (
                  <div className="grid gap-4 border-t border-white/10 px-4 py-4 sm:grid-cols-2">
                    {group.fields.map((field) => (
                      <label key={field.path} className={field.multiline ? 'sm:col-span-2' : undefined}>
                        <span className="lbl">{field.label}</span>
                        {field.multiline ? (
                          <textarea
                            value={getPath(content, field.path)}
                            onChange={(event) => update(field.path, event.target.value)}
                            rows={3}
                            className="inp"
                          />
                        ) : (
                          <input
                            value={getPath(content, field.path)}
                            onChange={(event) =>
                              update(field.path, field.number ? Number(event.target.value.replace(/[^0-9.-]/g, '')) || 0 : event.target.value)
                            }
                            inputMode={field.number ? 'numeric' : undefined}
                            className="inp"
                          />
                        )}
                      </label>
                    ))}
                  </div>
                )}
              </section>
            );
          })}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="button" onClick={save} disabled={state === 'saving'} className="btn-brass disabled:opacity-60">
              {state === 'saving' ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={() => {
                setContent(CLIFF_DEFAULT);
                setState('idle');
              }}
              className="rounded-full border border-white/15 px-5 py-2 text-[11px] uppercase tracking-[0.16em] text-paper/60 hover:border-white/40"
            >
              Reset fields (not saved yet)
            </button>
            <span className="text-xs text-paper/35">Reset fills the boxes; press Save to publish it.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
