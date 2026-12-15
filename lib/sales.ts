import { all, first, run } from './db';
import { CLIFF_DEFAULT } from './cliff-content';

/** Sales data for the Saltline dashboard: projects, stock, images and enquiries. */

export type ProjectStatus = 'for-sale' | 'reserved' | 'sold';

export type Highlight = { k: string; v: string };

export type SalesProject = {
  id: string;
  slug: string;
  title: string;
  place: string;
  year: string;
  status: ProjectStatus;
  price: number;
  currency: string;
  area: number;
  bedrooms: number;
  subtitle: string;
  description: string;
  story: string;
  highlights: Highlight[];
  cover: string;
  images: string[];
  features: string[];
  published: boolean;
  sort: number;
  createdAt: string;
  updatedAt: string;
};

export type LeadStage = 'new' | 'contacted' | 'won' | 'lost';

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  project: string;
  budget: number;
  stage: LeadStage;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type SalesStats = {
  totalProjects: number;
  published: number;
  forSale: number;
  reserved: number;
  sold: number;
  stockValue: number;
  soldValue: number;
  leadsTotal: number;
  leadsNew: number;
  leadsOpen: number;
  leadsWon: number;
  leadsLost: number;
  pipelineValue: number;
  wonValue: number;
  conversion: number;
};

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  place: string;
  year: string;
  status: string;
  price: number;
  currency: string;
  area: number;
  bedrooms: number;
  description: string;
  subtitle: string;
  story: string;
  highlights: string;
  cover: string;
  images: string;
  features: string;
  published: number;
  sort: number;
  created_at: string;
  updated_at: string;
};

type LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  project: string;
  budget: number;
  stage: string;
  note: string;
  created_at: string;
  updated_at: string;
};

const text = (value: unknown, fallback = '') =>
  typeof value === 'string' ? value.trim() : fallback;

const num = (value: unknown, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const jsonPairs = (value: unknown): Highlight[] => {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value || '[]') : value;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({ k: text(item?.k), v: text(item?.v) }))
      .filter((item) => item.k || item.v);
  } catch {
    return [];
  }
};

const jsonList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((item) => text(item)).filter(Boolean);
  try {
    const parsed = JSON.parse(String(value ?? '[]'));
    return Array.isArray(parsed) ? parsed.map((item) => text(item)).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const STATUSES: ProjectStatus[] = ['for-sale', 'reserved', 'sold'];
const STAGES: LeadStage[] = ['new', 'contacted', 'won', 'lost'];

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || `project-${Date.now().toString(36)}`;

const newId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function toProject(row: ProjectRow): SalesProject {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    place: row.place,
    year: row.year,
    status: (STATUSES.includes(row.status as ProjectStatus) ? row.status : 'for-sale') as ProjectStatus,
    price: num(row.price),
    currency: row.currency || 'EUR',
    area: num(row.area),
    bedrooms: num(row.bedrooms),
    subtitle: row.subtitle ?? '',
    description: row.description,
    story: row.story ?? '',
    highlights: jsonPairs(row.highlights),
    cover: row.cover,
    images: jsonList(row.images),
    features: jsonList(row.features),
    published: Number(row.published) === 1,
    sort: num(row.sort),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    message: row.message,
    project: row.project,
    budget: num(row.budget),
    stage: (STAGES.includes(row.stage as LeadStage) ? row.stage : 'new') as LeadStage,
    note: row.note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Adds the columns that arrived after the first version of the table. Safe to retry. */
let migrated = false;
async function ensureColumns() {
  if (migrated) return;
  migrated = true;
  for (const statement of [
    "ALTER TABLE projects ADD COLUMN subtitle TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE projects ADD COLUMN story TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE projects ADD COLUMN highlights TEXT NOT NULL DEFAULT '[]'",
  ]) {
    try {
      await run(statement);
    } catch {
      /* the column is already there */
    }
  }
}

/** Puts the four demo houses in an empty table once, so the dashboard starts with real rows. */
let seeded = false;
async function ensureSeed() {
  if (seeded) return;
  seeded = true;
  await ensureColumns();
  try {
    const marker = await first<{ value: string }>("SELECT value FROM meta WHERE key = 'sales_seed'");
    if (marker) return;
    const now = new Date().toISOString();
    const shots = [
      CLIFF_DEFAULT.media.plate,
      CLIFF_DEFAULT.media.gallery,
      CLIFF_DEFAULT.media.process,
      CLIFF_DEFAULT.media.band,
    ];
    const cases = CLIFF_DEFAULT.pages.projects.cases;
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      const price = Number(c.value.replace(/[^0-9.]/g, '')) || 0;
      await run(
        `INSERT OR IGNORE INTO projects
         (id, slug, title, place, year, status, price, currency, area, bedrooms, description, cover, images, features, published, sort, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        `proj_${i + 1}`,
        slugify(c.title),
        c.title,
        c.place,
        c.year,
        i < 3 ? 'sold' : 'for-sale',
        price,
        'EUR',
        0,
        0,
        c.text,
        shots[i % shots.length],
        JSON.stringify([shots[i % shots.length]]),
        JSON.stringify([]),
        1,
        i,
        now,
        now,
      );
    }
    await run("INSERT OR REPLACE INTO meta (key, value) VALUES ('sales_seed', ?)", now);
  } catch {
    /* a database without the new tables still renders the old pages */
  }
}

/** Gives the four demo houses a story and facts once, so a project page is never empty. */
let demoCopy = false;
const DEMO_COPY = [
  {
    id: 'proj_1',
    subtitle: 'A cliff-edge villa of limestone, glass and open sea.',
    story:
      'The client wanted a house that could take the weather and still feel open. We cut the lower floor into the rock so the wind passes over it, then set a light timber and glass top floor back from the edge.\n\nEvery wall that meets the sea is limestone from a quarry two hours away. The house was handed over in 2024, on the date in the contract.',
    highlights: [
      { k: 'Plot', v: '1,400 m²' },
      { k: 'View', v: 'Open sea, south-west' },
      { k: 'Completed', v: '2024' },
      { k: 'Warranty', v: '10 years' },
    ],
    area: 320,
    bedrooms: 4,
  },
  {
    id: 'proj_2',
    subtitle: 'A low limestone house that steps down the headland.',
    story:
      'Three terraces follow the slope, each one a little lower than the last, so the roof of one becomes the terrace of the next. The pool sits on the middle level and faces the evening sun.\n\nWe kept every mature tree on the site and built around them.',
    highlights: [
      { k: 'Plot', v: '2,100 m²' },
      { k: 'Pool', v: 'Infinity, 14 m' },
      { k: 'Completed', v: '2023' },
      { k: 'Orientation', v: 'West' },
    ],
    area: 410,
    bedrooms: 5,
  },
  {
    id: 'proj_3',
    subtitle: 'Two whitewashed floors among old olive trees.',
    story:
      'A restoration and an extension: the old dry-stone terraces stay exactly where they were, and the new floors sit inside them. Deep balconies keep the summer sun off the glass.\n\nThe olives were surveyed before the first stake went in.',
    highlights: [
      { k: 'Plot', v: '980 m²' },
      { k: 'Bedrooms', v: '3' },
      { k: 'Completed', v: '2022' },
      { k: 'Materials', v: 'Lime plaster, stone' },
    ],
    area: 240,
    bedrooms: 3,
  },
  {
    id: 'proj_4',
    subtitle: 'A quiet courtyard villa behind a stone wall.',
    story:
      'The courtyard is the centre of the house: every room opens onto it, and the noise of the street stays outside the wall. Blue-grey shutters, hand-laid stone and a fig tree that was already there.\n\nRestored and extended for a family of five, and ready to view.',
    highlights: [
      { k: 'Plot', v: '620 m²' },
      { k: 'Bedrooms', v: '4' },
      { k: 'Courtyard', v: 'Private, 90 m²' },
      { k: 'Handover', v: 'Ready now' },
    ],
    area: 280,
    bedrooms: 4,
  },
];

async function ensureDemoCopy() {
  if (demoCopy) return;
  demoCopy = true;
  try {
    const marker = await first<{ value: string }>("SELECT value FROM meta WHERE key = 'sales_copy_v2'");
    if (marker) return;
    const now = new Date().toISOString();
    for (const row of DEMO_COPY) {
      await run(
        "UPDATE projects SET subtitle = ?, story = ?, highlights = ?, area = ?, bedrooms = ?, updated_at = ? WHERE id = ? AND subtitle = ''",
        row.subtitle,
        row.story,
        JSON.stringify(row.highlights),
        row.area,
        row.bedrooms,
        now,
        row.id,
      );
    }
    await run("INSERT OR REPLACE INTO meta (key, value) VALUES ('sales_copy_v2', ?)", now);
  } catch {
    /* an older database still renders the pages */
  }
}

export async function listProjects(options: { publishedOnly?: boolean } = {}): Promise<SalesProject[]> {
  await ensureSeed();
  await ensureDemoCopy();
  const sql = options.publishedOnly
    ? 'SELECT * FROM projects WHERE published = 1 ORDER BY sort ASC, created_at DESC'
    : 'SELECT * FROM projects ORDER BY sort ASC, created_at DESC';
  try {
    const rows = await all<ProjectRow>(sql);
    return rows.map(toProject);
  } catch {
    return [];
  }
}

export async function getProject(id: string): Promise<SalesProject | null> {
  await ensureColumns();
  try {
    const row = await first<ProjectRow>('SELECT * FROM projects WHERE id = ? OR slug = ?', id, id);
    return row ? toProject(row) : null;
  } catch {
    return null;
  }
}

export async function saveProject(input: any): Promise<SalesProject> {
  const now = new Date().toISOString();
  const existing = text(input?.id) ? await getProject(text(input.id)) : null;
  const id = existing?.id ?? (text(input?.id) || newId('proj'));
  const title = text(input?.title, existing?.title ?? 'Untitled project');
  const slug = text(input?.slug) || existing?.slug || slugify(title);
  const status = (STATUSES.includes(input?.status) ? input.status : existing?.status ?? 'for-sale') as ProjectStatus;
  const images = jsonList(input?.images);
  const cover = text(input?.cover) || images[0] || existing?.cover || '';
  const features = jsonList(input?.features);
  const highlights = jsonPairs(input?.highlights);
  const published = input?.published === undefined ? existing?.published ?? true : Boolean(input.published);

  await run(
    `INSERT INTO projects
       (id, slug, title, place, year, status, price, currency, area, bedrooms, description, subtitle, story, highlights, cover, images, features, published, sort, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       slug = excluded.slug, title = excluded.title, place = excluded.place, year = excluded.year,
       status = excluded.status, price = excluded.price, currency = excluded.currency,
       area = excluded.area, bedrooms = excluded.bedrooms,        description = excluded.description, subtitle = excluded.subtitle,
       story = excluded.story, highlights = excluded.highlights,
       cover = excluded.cover, images = excluded.images, features = excluded.features,
       published = excluded.published, sort = excluded.sort, updated_at = excluded.updated_at`,
    id,
    slug,
    title,
    text(input?.place, existing?.place ?? ''),
    text(input?.year, existing?.year ?? String(new Date().getFullYear())),
    status,
    num(input?.price, existing?.price ?? 0),
    text(input?.currency, existing?.currency ?? 'EUR') || 'EUR',
    num(input?.area, existing?.area ?? 0),
    num(input?.bedrooms, existing?.bedrooms ?? 0),
    text(input?.description, existing?.description ?? ''),
    text(input?.subtitle, existing?.subtitle ?? ''),
    text(input?.story, existing?.story ?? ''),
    JSON.stringify(highlights),
    cover,
    JSON.stringify(images),
    JSON.stringify(features),
    published ? 1 : 0,
    num(input?.sort, existing?.sort ?? 0),
    existing?.createdAt ?? now,
    now,
  );

  const saved = await getProject(id);
  if (!saved) throw new Error('Project was not saved');
  return saved;
}

export async function deleteProject(id: string) {
  await run('DELETE FROM projects WHERE id = ?', id);
}

export async function listLeads(): Promise<Lead[]> {
  try {
    const rows = await all<LeadRow>('SELECT * FROM leads ORDER BY created_at DESC');
    return rows.map(toLead);
  } catch {
    return [];
  }
}

export async function createLead(input: any): Promise<Lead> {
  const now = new Date().toISOString();
  const id = newId('lead');
  await run(
    `INSERT INTO leads (id, name, email, phone, message, project, budget, stage, note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?)`,
    id,
    text(input?.name, 'Unknown'),
    text(input?.email),
    text(input?.phone),
    text(input?.message),
    text(input?.project),
    num(input?.budget),
    now,
    now,
  );
  return {
    id,
    name: text(input?.name, 'Unknown'),
    email: text(input?.email),
    phone: text(input?.phone),
    message: text(input?.message),
    project: text(input?.project),
    budget: num(input?.budget),
    stage: 'new',
    note: '',
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateLead(id: string, patch: any): Promise<void> {
  const stage = STAGES.includes(patch?.stage) ? patch.stage : undefined;
  const note = typeof patch?.note === 'string' ? patch.note : undefined;
  const now = new Date().toISOString();
  if (stage && note !== undefined) {
    await run('UPDATE leads SET stage = ?, note = ?, updated_at = ? WHERE id = ?', stage, note, now, id);
  } else if (stage) {
    await run('UPDATE leads SET stage = ?, updated_at = ? WHERE id = ?', stage, now, id);
  } else if (note !== undefined) {
    await run('UPDATE leads SET note = ?, updated_at = ? WHERE id = ?', note, now, id);
  }
}

export async function deleteLead(id: string) {
  await run('DELETE FROM leads WHERE id = ?', id);
}

export async function salesStats(): Promise<SalesStats> {
  const [projects, leads] = await Promise.all([listProjects(), listLeads()]);
  const sold = projects.filter((p) => p.status === 'sold');
  const reserved = projects.filter((p) => p.status === 'reserved');
  const forSale = projects.filter((p) => p.status === 'for-sale');
  const open = leads.filter((l) => l.stage === 'new' || l.stage === 'contacted');
  const won = leads.filter((l) => l.stage === 'won');
  const lost = leads.filter((l) => l.stage === 'lost');

  return {
    totalProjects: projects.length,
    published: projects.filter((p) => p.published).length,
    forSale: forSale.length,
    reserved: reserved.length,
    sold: sold.length,
    stockValue: [...forSale, ...reserved].reduce((sum, p) => sum + p.price, 0),
    soldValue: sold.reduce((sum, p) => sum + p.price, 0),
    leadsTotal: leads.length,
    leadsNew: leads.filter((l) => l.stage === 'new').length,
    leadsOpen: open.length,
    leadsWon: won.length,
    leadsLost: lost.length,
    pipelineValue: open.reduce((sum, l) => sum + l.budget, 0),
    wonValue: won.reduce((sum, l) => sum + l.budget, 0),
    conversion: won.length + lost.length ? Math.round((won.length / (won.length + lost.length)) * 100) : 0,
  };
}

/** Stores an uploaded image as base64, so no extra file service is needed. */
export async function saveMedia(input: any): Promise<{ id: string; url: string }> {
  const dataUrl = text(input?.dataUrl);
  const match = /^data:([^;,]+);base64,(.+)$/.exec(dataUrl);
  if (!match) throw new Error('Upload a PNG, JPEG or WebP image.');
  const mime = match[1];
  if (!/^image\/(png|jpe?g|webp|avif|gif)$/.test(mime)) throw new Error('That file is not an image.');
  const base64 = match[2];
  const bytes = Math.floor((base64.length * 3) / 4);
  if (bytes > 4 * 1024 * 1024) throw new Error('Each image must stay under 4 MB.');
  const id = newId('img');
  await run(
    'INSERT INTO media (id, mime, data, bytes, created_at) VALUES (?, ?, ?, ?, ?)',
    id,
    mime,
    base64,
    bytes,
    new Date().toISOString(),
  );
  return { id, url: `/api/media/${id}` };
}

export async function getMedia(id: string) {
  return first<{ mime: string; data: string }>('SELECT mime, data FROM media WHERE id = ?', id);
}
