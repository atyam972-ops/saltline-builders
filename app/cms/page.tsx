import Link from 'next/link';
import { listLeads, listProjects, salesStats } from '@/lib/sales';
import { dateOnly, money, shortMoney, stageLabel, statusLabel } from '@/lib/sales-ui';

export const dynamic = 'force-dynamic';

const stageTone: Record<string, string> = {
  new: 'text-brass',
  contacted: 'text-paper/70',
  won: 'text-emerald-300',
  lost: 'text-red-300',
};

const statusTone: Record<string, string> = {
  'for-sale': 'border-brass/40 text-brass',
  reserved: 'border-amber-300/40 text-amber-200',
  sold: 'border-white/15 text-paper/50',
};

function Kpi({ label, value, note, tone }: { label: string; value: string; note?: string; tone?: string }) {
  return (
    <div className="plate-dark p-5">
      <p className="text-[10px] uppercase tracking-[0.24em] text-paper/40">{label}</p>
      <p className={`mt-3 font-display text-3xl tracking-tight ${tone ?? 'text-paper'}`}>{value}</p>
      {note && <p className="mt-2 text-xs text-paper/45">{note}</p>}
    </div>
  );
}

export default async function SalesOverview() {
  const [stats, projects, leads] = await Promise.all([salesStats(), listProjects(), listLeads()]);
  const pipeline = [
    { key: 'new', label: 'New', count: stats.leadsNew },
    { key: 'contacted', label: 'Contacted', count: stats.leadsOpen - stats.leadsNew },
    { key: 'won', label: 'Won', count: stats.leadsWon },
    { key: 'lost', label: 'Lost', count: stats.leadsLost },
  ];
  const maxLead = Math.max(1, ...pipeline.map((p) => p.count));
  const recent = leads.slice(0, 5);
  const topProjects = [...projects].sort((a, b) => b.price - a.price).slice(0, 5);

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="eyebrow">Live from the database</p>
          <h1 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">Sales overview</h1>
          <p className="mt-2 max-w-xl text-sm text-paper/55">
            Stock, signed contracts and every enquiry the site takes. All figures come from the projects and enquiries you keep here.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/cms/projects" className="btn-brass">Add a project</Link>
          <Link href="/cms/leads" className="rounded-full border border-white/15 px-5 py-2 text-[11px] uppercase tracking-[0.18em] text-paper/70 hover:border-brass hover:text-brass">
            Open enquiries
          </Link>
        </div>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Stock value" value={shortMoney(stats.stockValue)} note={`${stats.forSale + stats.reserved} units not sold`} tone="text-brass" />
        <Kpi label="Signed / sold" value={shortMoney(stats.soldValue)} note={`${stats.sold} units handed over`} />
        <Kpi label="Open pipeline" value={shortMoney(stats.pipelineValue)} note={`${stats.leadsOpen} live enquiries`} />
        <Kpi label="Conversion" value={`${stats.conversion}%`} note={`${stats.leadsWon} won · ${stats.leadsLost} lost`} tone={stats.conversion >= 50 ? 'text-emerald-300' : undefined} />
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="plate-dark p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-paper/40">Units</p>
          <div className="mt-4 flex items-end gap-5">
            <div>
              <p className="font-display text-3xl">{stats.totalProjects}</p>
              <p className="text-xs text-paper/45">total</p>
            </div>
            <div>
              <p className="font-display text-3xl text-brass">{stats.forSale}</p>
              <p className="text-xs text-paper/45">for sale</p>
            </div>
            <div>
              <p className="font-display text-3xl text-amber-200">{stats.reserved}</p>
              <p className="text-xs text-paper/45">reserved</p>
            </div>
            <div>
              <p className="font-display text-3xl text-paper/60">{stats.sold}</p>
              <p className="text-xs text-paper/45">sold</p>
            </div>
          </div>
        </div>

        <div className="plate-dark p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-paper/40">Enquiry pipeline</p>
          <ul className="mt-4 space-y-2">
            {pipeline.map((row) => (
              <li key={row.key} className="flex items-center gap-3 text-xs">
                <span className="w-20 text-paper/55">{row.label}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full rounded-full bg-brass/70" style={{ width: `${(row.count / maxLead) * 100}%` }} />
                </span>
                <span className="w-6 text-right font-mono text-paper/70">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="plate-dark p-5">
          <p className="text-[10px] uppercase tracking-[0.24em] text-paper/40">Site</p>
          <p className="mt-3 text-sm text-paper/60">
            {stats.published} of {stats.totalProjects} projects are live on the public Projects page.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            <Link href="/projects" target="_blank" className="text-brass hover:underline">View public page →</Link>
            <Link href="/cms/cliff" className="text-paper/60 hover:text-paper">Edit site copy →</Link>
          </div>
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-xl">Latest enquiries</h2>
            <Link href="/cms/leads" className="text-[11px] uppercase tracking-[0.18em] text-paper/45 hover:text-brass">All →</Link>
          </div>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
            {recent.length === 0 && (
              <p className="bg-white/[0.03] p-5 text-sm text-paper/45">
                No enquiries yet. They arrive here as soon as someone sends the form on the Contact page.
              </p>
            )}
            {recent.map((lead) => (
              <div key={lead.id} className="flex items-center justify-between gap-3 border-b border-white/5 bg-white/[0.03] px-4 py-3 last:border-b-0">
                <div className="min-w-0">
                  <p className="truncate text-sm text-paper/85">{lead.name}</p>
                  <p className="truncate text-xs text-paper/40">
                    {lead.project || 'General enquiry'} · {dateOnly(lead.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-[10px] uppercase tracking-[0.18em] ${stageTone[lead.stage] ?? 'text-paper/50'}`}>{stageLabel[lead.stage]}</p>
                  <p className="font-mono text-xs text-paper/70">{lead.budget ? money(lead.budget) : '—'}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-display text-xl">Biggest units</h2>
            <Link href="/cms/projects" className="text-[11px] uppercase tracking-[0.18em] text-paper/45 hover:text-brass">Manage →</Link>
          </div>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
            {topProjects.length === 0 && (
              <p className="bg-white/[0.03] p-5 text-sm text-paper/45">No projects yet. Add the first one.</p>
            )}
            {topProjects.map((project) => (
              <div key={project.id} className="flex items-center justify-between gap-3 border-b border-white/5 bg-white/[0.03] px-4 py-3 last:border-b-0">
                <div className="min-w-0">
                  <p className="truncate text-sm text-paper/85">{project.title}</p>
                  <p className="truncate text-xs text-paper/40">{project.place || '—'} · {project.year || '—'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] ${statusTone[project.status] ?? 'border-white/15 text-paper/50'}`}>
                    {statusLabel[project.status]}
                  </span>
                  <span className="font-mono text-xs text-paper/75">{money(project.price, project.currency)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
