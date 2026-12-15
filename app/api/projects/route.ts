import { NextResponse } from 'next/server';
import { listProjects, saveProject } from '@/lib/sales';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ projects: await listProjects() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json(
      { error: 'projects_unavailable', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return NextResponse.json(await saveProject(body), { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return NextResponse.json(
      { error: 'save_failed', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 500 },
    );
  }
}
