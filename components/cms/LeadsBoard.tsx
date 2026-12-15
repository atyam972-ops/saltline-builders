'use client';

import { useState } from 'react';
import type { Lead, LeadStage } from '@/lib/sales';
import { dateOnly, money, stageLabel } from '@/lib/sales-ui';

const stages: LeadStage[] = ['new', 'contacted', 'won', 'lost'];

const tone: Record<LeadStage, string> = {
  new: 'border-brass/40 text-brass',
  contacted: 'border-white/20 text-paper/70',
  won: 'border-emerald-400/40 text-emerald-300',
  lost: 'border-red-400/30 text-red-300',
};

export default function LeadsBoard({ initial }: { initial: Lead[] }) {
  const [leads, setLeads] = useState<Lead[]>(initial);
  const [filter, setFilter] = useState<'all' | LeadStage>('all');
  const [error, setError] = useState('');

  const patch = async (lead: Lead, body: Partial<{ stage: LeadStage; note: string }>) => {
    setError('');
    const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      setError('Could not update that enquiry.');
      return;
    }
    setLeads((list) =>
      list.map((row) => (row.id === lead.id ? { ...row, ...body, updatedAt: new Date().toISOString() } : row)),
    );
  };

  const remove = async (lead: Lead) => {
    if (!window.confirm(`Delete the enquiry from ${lead.name}?`)) return;
    const res = await fetch(`/api/leads/${encodeURIComponent(lead.id)}`, { method: 'DELETE' });
    if (res.ok) setLeads((list) => list.filter((row) => row.id !== lead.id));
    else setError('Could not delete that enquiry.');
  };

  const shown = filter === 'all' ? leads : leads.filter((lead) => lead.stage === filter);

  return (
    <div>
      <header className="border-b border-white/10 pb-6">
        <p className="eyebrow">Pipeline</p>
        <h1 className="mt-2 font-display text-3xl tracking-tight sm:text-4xl">Enquiries</h1>
        <p className="mt-2 max-w-xl text-sm text-paper/55">
          Every message from the Contact page lands here. Move each one through the stages and add a note for the team.
        </p>
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        {(['all', ...stages] as const).map((key) => {
          const count = key === 'all' ? leads.length : leads.filter((lead) => lead.stage === key).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] ${filter === key ? 'border-brass text-brass' : 'border-white/12 text-paper/50 hover:border-white/30'}`}
            >
              {key === 'all' ? 'All' : stageLabel[key]} · {count}
            </button>
          );
        })}
      </div>

      {error && <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-2 text-xs text-red-200">{error}</p>}

      <div className="mt-5 space-y-3">
        {shown.length === 0 && (
          <p className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-sm text-paper/45">
            Nothing here yet. Send the form on the Contact page to see a live enquiry.
          </p>
        )}
        {shown.map((lead) => (
          <article key={lead.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm text-paper/90">{lead.name}</h2>
                  <span className={`rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] ${tone[lead.stage]}`}>
                    {stageLabel[lead.stage]}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-paper/40">
                  {lead.project || 'General enquiry'} · {dateOnly(lead.createdAt)}
                  {lead.budget > 0 ? ` · budget ${money(lead.budget)}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={lead.stage}
                  onChange={(e) => patch(lead, { stage: e.target.value as LeadStage })}
                  className="rounded-lg border border-white/15 bg-ink px-2 py-1.5 text-xs text-paper/80"
                  aria-label="Stage"
                >
                  {stages.map((stage) => (
                    <option key={stage} value={stage}>{stageLabel[stage]}</option>
                  ))}
                </select>
                <button type="button" onClick={() => remove(lead)} className="rounded-lg border border-white/10 px-2 py-1.5 text-[10px] uppercase tracking-[0.14em] text-paper/40 hover:border-red-400/40 hover:text-red-300">
                  Delete
                </button>
              </div>
            </div>

            {lead.message && <p className="mt-3 border-l-2 border-white/10 pl-3 text-sm leading-relaxed text-paper/65">{lead.message}</p>}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-paper/50">
              {lead.email && <a href={`mailto:${lead.email}`} className="text-brass hover:underline">{lead.email}</a>}
              {lead.phone && <a href={`tel:${lead.phone}`} className="hover:text-paper">{lead.phone}</a>}
            </div>

            <input
              defaultValue={lead.note}
              onBlur={(e) => {
                if (e.target.value !== lead.note) patch(lead, { note: e.target.value });
              }}
              placeholder="Team note — saved when you leave the field"
              className="mt-3 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs text-paper/75 outline-none focus:border-white/35"
            />
          </article>
        ))}
      </div>
    </div>
  );
}
