/**
 * Content for the Saltline Builders cliff-house page.
 * Every string here is editable from /cms/cliff and stored in the `site_content` table.
 */

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export type CliffStat = { value: string; label: string };
export type CliffProject = { t1: string; t2: string; value: number; text: string };
export type CliffStage = {
  label: string;
  h1: string;
  h2: string;
  para: string;
  items: string[];
  caption: string;
  cell: [number, number];
};
export type CliffMedia = { plate: string; gallery: string; process: string; band: string; video: string };
export type CliffFooter = {
  blurb: string;
  explore: string;
  contact: string;
  studio: string;
  address: string;
  phone: string;
  email: string;
  note: string;
  credit: string;
};
export type CliffCase = { title: string; place: string; year: string; value: string; text: string };
export type CliffValue = { t: string; d: string };
export type CliffPerson = { name: string; role: string };
export type CliffPages = {
  projects: { label: string; l1: string; l2: string; intro: string; cases: CliffCase[] };
  about: {
    label: string;
    l1: string;
    l2: string;
    intro: string;
    para: string;
    values: CliffValue[];
    team: CliffPerson[];
  };
  contact: {
    label: string;
    l1: string;
    l2: string;
    intro: string;
    email: string;
    phone: string;
    address: string;
    hours: string;
    note: string;
    formNote: string;
  };
};

export type CliffContent = {
  nav: { quote: string };
  hero: {
    pA: string;
    lA1: string;
    lA2: string;
    pB: string;
    lB1: string;
    lB2: string;
    cta: string;
    ctaAlt: string;
  };
  proof: { l1: string; l2a: string; l2b: string; para: string; stats: CliffStat[] };
  projects: CliffProject[];
  stages: CliffStage[];
  band: { l1: string; l2: string; stat: string; statLabel: string };
  media: CliffMedia;
  footer: CliffFooter;
  pages: CliffPages;
};

export const CLIFF_DEFAULT: CliffContent = {
  nav: { quote: 'Get a quote' },
  hero: {
    pA: 'Custom homes, built for coastal living. Timeless design, natural materials, and a commitment to lasting quality.',
    lA1: 'Walls of stone',
    lA2: 'and open sea —',
    pB: 'From first survey to final handover, one team builds your home on the cliff edge and stands behind it for decades.',
    lB1: '— and a home',
    lB2: "that's built to stay.",
    cta: 'Request a quote',
    ctaAlt: 'See our work',
  },
  proof: {
    l1: 'Built, signed off,',
    l2a: 'and standing ',
    l2b: 'today.',
    para: 'A cross-section of recent work on the coast — private villas, terraced retreats and restorations. Every project is real, every figure is the contract value as signed.',
    stats: [
      { value: '€24,000,000+', label: 'Value delivered' },
      { value: '140+', label: 'Homes completed' },
      { value: '22 yrs', label: 'On the coast' },
      { value: '98%', label: 'On-time handover' },
    ],
  },
  projects: [
    {
      t1: 'Cliff',
      t2: 'House',
      value: 2140000,
      text: 'A modern coastal villa with panoramic sea views, natural textures and seamless indoor-outdoor living on a dramatic clifftop site.',
    },
    {
      t1: 'Sun',
      t2: 'Terrace',
      value: 3480000,
      text: 'A low limestone house stepping down the headland, built around an infinity pool that faces the evening sun.',
    },
    {
      t1: 'Olive',
      t2: 'Steps',
      value: 1760000,
      text: 'Two stacked whitewashed floors with deep shaded balconies, set among old olive trees and dry-stone terraces.',
    },
    {
      t1: 'Cypress',
      t2: 'Court',
      value: 1290000,
      text: 'A quiet courtyard villa with blue-grey shutters and hand-laid stone walls, restored and extended for a family.',
    },
  ],
  stages: [
    {
      label: 'Stage / Design',
      h1: 'It starts on paper,',
      h2: 'not on the cliff.',
      para: 'Surveys, structure and permits come first. We draw the house around the rock, the wind and the view before a single stake goes in.',
      items: ['Site survey', 'Design & permits', 'Fixed price'],
      caption: 'Cliff House / Site survey 2022',
      cell: [0, 0],
    },
    {
      label: 'Stage / Structure',
      h1: 'We get the bones',
      h2: 'right first.',
      para: 'Foundations anchored into the limestone, a concrete frame poured in stages and inspected at every floor.',
      items: ['Foundations', 'Concrete frame', 'Roof & shell'],
      caption: 'Cliff House / Shell complete 2023',
      cell: [1, 0],
    },
    {
      label: 'Stage / Build',
      h1: 'From foundation',
      h2: 'to final detail.',
      para: 'We manage every stage with precision and care — from site preparation and structural work to finishes that bring your home to life.',
      items: ['Structure & shell', 'Interiors & finishes', 'Final handover'],
      caption: 'Cliff House / Completed 2024',
      cell: [0, 1],
    },
    {
      label: 'Stage / Handover',
      h1: 'Done means',
      h2: 'signed off.',
      para: 'Snagging closed, certificates filed, keys handed over — and a ten-year structural warranty that starts the day you move in.',
      items: ['Snagging & sign-off', 'Certificates & docs', 'Warranty & aftercare'],
      caption: 'Cliff House / Handed over 2024',
      cell: [1, 1],
    },
  ],
  band: { l1: 'Cliff House', l2: 'Built for a higher life', stat: '140+', statLabel: 'Homes completed' },
  media: {
    plate: CDN + 'hf_20261211_091429_cd32b187-b886-487e-a3bd-445c4f4c09cf.png',
    gallery: CDN + 'hf_20261211_091400_d96c2f2d-88e6-4e09-8dca-34af356060e3.png',
    process: CDN + 'hf_20261211_091403_907c1310-d2e2-4d83-9f67-623cd096170e.png',
    band: CDN + 'hf_20261211_091407_3a5e19ff-1859-45a5-9215-a92b39bdf22b.png',
    video: CDN + 'hf_20261211_103652_486a9bb0-be56-46eb-802b-06dc5a156977.mp4',
  },
  footer: {
    blurb: 'Saltline Builders. One team, from the first survey to the keys — homes on the coast that hold their ground.',
    explore: 'Explore',
    contact: 'Contact',
    studio: 'Studio',
    address: '14 Harbour Row, Valletta VLT 1100',
    phone: '+356 2100 0000',
    email: 'hello@saltline.builders',
    note: 'Placeholder details — swap them in the content studio.',
    credit: 'Designed & developed by Mahmoud Atya Kasem · 2026',
  },
  pages: {
    projects: {
      label: 'Selected work / 04',
      l1: 'Houses that',
      l2: 'hold the cliff.',
      intro:
        'Four projects from the last five years. Every contract value is the one signed, and every house is still standing where we put it.',
      cases: [
        {
          title: 'Cliff House',
          place: 'Valletta coast',
          year: '2024',
          value: '€2,140,000',
          text: 'A modern coastal villa with panoramic sea views, natural textures and seamless indoor-outdoor living on a dramatic clifftop site.',
        },
        {
          title: 'Sun Terrace',
          place: 'Gozo headland',
          year: '2023',
          value: '€3,480,000',
          text: 'A low limestone house stepping down the headland, built around an infinity pool that faces the evening sun.',
        },
        {
          title: 'Olive Steps',
          place: 'Marsaxlokk',
          year: '2022',
          value: '€1,760,000',
          text: 'Two stacked whitewashed floors with deep shaded balconies, set among old olive trees and dry-stone terraces.',
        },
        {
          title: 'Cypress Court',
          place: 'Mdina',
          year: '2021',
          value: '€1,290,000',
          text: 'A quiet courtyard villa with blue-grey shutters and hand-laid stone walls, restored and extended for a family.',
        },
      ],
    },
    about: {
      label: 'About the studio',
      l1: 'Twenty-two years',
      l2: 'on the same coast.',
      intro:
        'Saltline Builders is a small building studio. We design, build and hand over our own houses, with the same crew from the survey to the keys.',
      para:
        'We started in 2004 with one van, three men and a restored farmhouse above the water. Today the studio is forty people: engineers, masons, joiners and one site office that never moves. We take on four houses a year, never more, because the coast asks for patience — limestone dries slowly, salt eats the wrong mortar, and a view is not a reason to hurry.',
      values: [
        { t: 'One team', d: 'The people who pour the foundation also fit the last handle. No rotating subcontractors, no handover gaps.' },
        { t: 'Fixed price', d: 'We price the finished house before the first stake goes in, and the number on the contract is the number you pay.' },
        { t: 'Built to outlast', d: 'Local stone, marine-grade steel, and a ten-year structural warranty that starts the day you move in.' },
      ],
      team: [
        { name: 'Mariam Sultana', role: 'Founder, architecture' },
        { name: 'Joseph Borg', role: 'Site director' },
        { name: 'Ines Farrugia', role: 'Interiors & finishes' },
      ],
    },
    contact: {
      label: 'Start a house',
      l1: 'Tell us about',
      l2: 'the site.',
      intro:
        'Send a note with the plot, the budget and what you want the house to do. We answer every enquiry in two working days.',
      email: 'hello@saltline.builders',
      phone: '+356 2100 0000',
      address: '14 Harbour Row, Valletta VLT 1100, Malta',
      hours: 'Monday to Friday, 09:00 – 17:00 CET',
      note: 'These are placeholder details from the demo build. Replace them in the content studio.',
      formNote: 'Demo form — the message is not sent yet.',
    },
  },
};

/** Image proxy with the width and quality flags the page needs. */
export function img(url: string, width: number) {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${width}&q=85`;
}

const str = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim() ? value : fallback;

/** Keeps stored content on the known shape, so an old or partial row still renders. */
export function normalizeCliff(raw: unknown): CliffContent {
  const d = CLIFF_DEFAULT;
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, any>;
  const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, any>) : {});

  const nav = obj(r.nav);
  const hero = obj(r.hero);
  const proof = obj(r.proof);
  const band = obj(r.band);
  const media = obj(r.media);
  const footer = obj(r.footer);

  const stats = Array.isArray(proof.stats) ? proof.stats : [];
  const projects = Array.isArray(r.projects) ? r.projects : [];
  const stages = Array.isArray(r.stages) ? r.stages : [];

  return {
    nav: { quote: str(nav.quote, d.nav.quote) },
    hero: {
      pA: str(hero.pA, d.hero.pA),
      lA1: str(hero.lA1, d.hero.lA1),
      lA2: str(hero.lA2, d.hero.lA2),
      pB: str(hero.pB, d.hero.pB),
      lB1: str(hero.lB1, d.hero.lB1),
      lB2: str(hero.lB2, d.hero.lB2),
      cta: str(hero.cta, d.hero.cta),
      ctaAlt: str(hero.ctaAlt, d.hero.ctaAlt),
    },
    proof: {
      l1: str(proof.l1, d.proof.l1),
      l2a: str(proof.l2a, d.proof.l2a),
      l2b: str(proof.l2b, d.proof.l2b),
      para: str(proof.para, d.proof.para),
      stats: d.proof.stats.map((s, i) => ({
        value: str(obj(stats[i]).value, s.value),
        label: str(obj(stats[i]).label, s.label),
      })),
    },
    projects: d.projects.map((p, i) => ({
      t1: str(obj(projects[i]).t1, p.t1),
      t2: str(obj(projects[i]).t2, p.t2),
      value: Number.isFinite(Number(obj(projects[i]).value)) ? Number(obj(projects[i]).value) : p.value,
      text: str(obj(projects[i]).text, p.text),
    })),
    stages: d.stages.map((s, i) => {
      const row = obj(stages[i]);
      const cell = Array.isArray(row.cell) ? row.cell : s.cell;
      const items = Array.isArray(row.items) ? row.items : s.items;
      return {
        label: str(row.label, s.label),
        h1: str(row.h1, s.h1),
        h2: str(row.h2, s.h2),
        para: str(row.para, s.para),
        items: s.items.map((fallback, k) => str(items[k], fallback)),
        caption: str(row.caption, s.caption),
        cell: [
          Number.isFinite(Number(cell[0])) ? Math.max(0, Math.min(1, Number(cell[0]))) : s.cell[0],
          Number.isFinite(Number(cell[1])) ? Math.max(0, Math.min(1, Number(cell[1]))) : s.cell[1],
        ] as [number, number],
      };
    }),
    band: {
      l1: str(band.l1, d.band.l1),
      l2: str(band.l2, d.band.l2),
      stat: str(band.stat, d.band.stat),
      statLabel: str(band.statLabel, d.band.statLabel),
    },
    media: {
      plate: str(media.plate, d.media.plate),
      gallery: str(media.gallery, d.media.gallery),
      process: str(media.process, d.media.process),
      band: str(media.band, d.media.band),
      video: str(media.video, d.media.video),
    },
    footer: {
      blurb: str(footer.blurb, d.footer.blurb),
      explore: str(footer.explore, d.footer.explore),
      contact: str(footer.contact, d.footer.contact),
      studio: str(footer.studio, d.footer.studio),
      address: str(footer.address, d.footer.address),
      phone: str(footer.phone, d.footer.phone),
      email: str(footer.email, d.footer.email),
      note: str(footer.note, d.footer.note),
      credit: str(footer.credit, d.footer.credit),
    },
    pages: normalizePages(r.pages),
  };
}

/** Keeps the three inner pages on the known shape. */
function normalizePages(raw: unknown): CliffPages {
  const d = CLIFF_DEFAULT.pages;
  const r = obj(raw);
  const about = obj(r.about);
  const contact = obj(r.contact);
  const projects = obj(r.projects);

  const cases = Array.isArray(projects.cases) ? projects.cases : [];
  const values = Array.isArray(about.values) ? about.values : [];
  const team = Array.isArray(about.team) ? about.team : [];

  return {
    projects: {
      label: str(projects.label, d.projects.label),
      l1: str(projects.l1, d.projects.l1),
      l2: str(projects.l2, d.projects.l2),
      intro: str(projects.intro, d.projects.intro),
      cases: d.projects.cases.map((c, i) => ({
        title: str(obj(cases[i]).title, c.title),
        place: str(obj(cases[i]).place, c.place),
        year: str(obj(cases[i]).year, c.year),
        value: str(obj(cases[i]).value, c.value),
        text: str(obj(cases[i]).text, c.text),
      })),
    },
    about: {
      label: str(about.label, d.about.label),
      l1: str(about.l1, d.about.l1),
      l2: str(about.l2, d.about.l2),
      intro: str(about.intro, d.about.intro),
      para: str(about.para, d.about.para),
      values: d.about.values.map((v, i) => ({
        t: str(obj(values[i]).t, v.t),
        d: str(obj(values[i]).d, v.d),
      })),
      team: d.about.team.map((p, i) => ({
        name: str(obj(team[i]).name, p.name),
        role: str(obj(team[i]).role, p.role),
      })),
    },
    contact: {
      label: str(contact.label, d.contact.label),
      l1: str(contact.l1, d.contact.l1),
      l2: str(contact.l2, d.contact.l2),
      intro: str(contact.intro, d.contact.intro),
      email: str(contact.email, d.contact.email),
      phone: str(contact.phone, d.contact.phone),
      address: str(contact.address, d.contact.address),
      hours: str(contact.hours, d.contact.hours),
      note: str(contact.note, d.contact.note),
      formNote: str(contact.formNote, d.contact.formNote),
    },
  };
}

/** `obj` is shared by the two normalizers. */
function obj(v: unknown): Record<string, any> {
  return v && typeof v === 'object' ? (v as Record<string, any>) : {};
}
