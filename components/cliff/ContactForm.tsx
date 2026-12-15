'use client';

import { useState } from 'react';

type Props = { note: string; projects: { slug: string; title: string }[] };

/** Sends the enquiry to the sales desk. Every message lands in /cms/leads. */
export default function ContactForm({ note, projects }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (state === 'sending') return;
    setState('sending');
    const data = new FormData(form);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          phone: data.get('phone'),
          message: data.get('message'),
          project: data.get('project'),
          budget: Number(String(data.get('budget') || '').replace(/[^0-9.]/g, '')) || 0,
        }),
      });
      if (!res.ok) throw new Error('send failed');
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  };

  return (
    <form className="cform" onSubmit={submit}>
      <label>
        <span>Name</span>
        <input name="name" type="text" placeholder="Your name" required />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" placeholder="you@example.com" required />
      </label>
      <label>
        <span>Phone</span>
        <input name="phone" type="tel" placeholder="Optional" />
      </label>
      <label>
        <span>Project</span>
        <select name="project" defaultValue="">
          <option value="">General enquiry</option>
          {projects.map((project) => (
            <option key={project.slug} value={project.title}>
              {project.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Budget</span>
        <input name="budget" type="text" inputMode="numeric" placeholder="Optional, in your currency" />
      </label>
      <label>
        <span>Message</span>
        <textarea name="message" rows={4} placeholder="Budget, timeline, what you want the house to do" required />
      </label>
      <button className="btn" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send enquiry'}
      </button>
      <p className="formNote">
        {state === 'sent'
          ? 'Thank you. Your enquiry is in the studio inbox.'
          : state === 'error'
            ? 'That did not go through. Please try again.'
            : note}
      </p>
    </form>
  );
}
