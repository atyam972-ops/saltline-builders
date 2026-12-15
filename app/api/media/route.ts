import { NextResponse } from 'next/server';
import { saveMedia } from '@/lib/sales';

export const dynamic = 'force-dynamic';

/** Image upload for project photos: the file arrives as a base64 data URL. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    return NextResponse.json(await saveMedia(body), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'upload_failed', detail: error instanceof Error ? error.message : 'unknown' },
      { status: 400 },
    );
  }
}
