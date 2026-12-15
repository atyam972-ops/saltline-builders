import { NextResponse } from 'next/server';
import { createLead, listLeads } from '@/lib/sales';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ leads: await listLeads() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json(
      { error: 'leads_unavailable', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 500 },
    );
  }
}

/** The public contact form posts here. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body?.name || (!body?.email && !body?.phone)) {
      return NextResponse.json({ error: 'name_and_contact_required' }, { status: 400 });
    }
    return NextResponse.json(await createLead(body), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'lead_failed', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 500 },
    );
  }
}
