import { NextResponse } from 'next/server';
import { CLIFF_DEFAULT } from '@/lib/cliff-content';
import { loadCliff, saveCliff } from '@/lib/cliff-store';

export const dynamic = 'force-dynamic';

/** Page content for the CMS and the Saltline page. */
export async function GET() {
  try {
    return NextResponse.json(await loadCliff(), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json(
      { error: 'content_unavailable', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 500 },
    );
  }
}

/** Saves the edited page content for the content studio. */
export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const saved = await saveCliff(body ?? CLIFF_DEFAULT);
    return NextResponse.json(saved, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json(
      { error: 'save_failed', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 500 },
    );
  }
}
