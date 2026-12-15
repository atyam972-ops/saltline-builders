import { getMedia } from '@/lib/sales';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const row = await getMedia(id);
    if (!row) return new Response('Not found', { status: 404 });
    return new Response(Buffer.from(row.data, 'base64'), {
      headers: {
        'Content-Type': row.mime,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
