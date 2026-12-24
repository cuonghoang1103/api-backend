import { NextResponse, type NextRequest } from 'next/server';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { getTypeBySlug } from '@/lib/ai-templates/catalog';
import { findRecord } from '@/lib/ai-templates/data.server';

/**
 * Middleware (edge) hỏi: sách / component AI này có trong máy chủ web không (lib/trangTonTai.ts). Hai kho này nằm trong bản dựng
 * chứ không ở backend, mà edge không đọc được tệp. Chỉ trả mã, không trả nội dung. 200 = có, 404 = không, 400 = hỏi sai.
 */
export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams; const ma = q.get('ma') ?? '';
  let co: boolean;
  if (q.get('loai') === 'sach') co = /^[a-z0-9-]+$/.test(ma) && existsSync(path.join(process.cwd(), 'public', 'books', `${ma}.html`));
  else if (q.get('loai') === 'ai-templates') { const t = getTypeBySlug(ma); co = !!t && !!findRecord(t.slug, q.get('nhom') ?? '', q.get('ten') ?? ''); }
  else return NextResponse.json({ success: false }, { status: 400 });
  return NextResponse.json({ success: co }, { status: co ? 200 : 404, headers: { 'Cache-Control': 'no-store' } });
}
