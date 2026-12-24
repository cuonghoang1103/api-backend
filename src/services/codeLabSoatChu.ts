/**
 * Chốt chữ của đề Code Lab trước khi ghi vào CSDL (LOIMAY2412): lời máy sinh đề tự nói ("Wait, let me recalculate") và số
 * trong ví dụ mâu thuẫn. Luật nằm ở MỘT chỗ, scripts/lib/codelab-so-vi-du.mjs, dùng chung với các kịch bản nạp đề.
 *
 * Nạp lúc chạy vì tsconfig chỉ nhận src/. Ảnh Docker có thư mục scripts/ (Dockerfile.backend). Không nạp được thì ném lỗi,
 * không cho đề đi qua mà chưa soát.
 */
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { BadRequestError } from '../middleware/errorHandler.js';

type LoiChu = (de: Record<string, unknown>) => string[];
let nap: Promise<LoiChu> | null = null;

function layPhep(): Promise<LoiChu> {
  nap ??= import(pathToFileURL(path.join(process.cwd(), 'scripts/lib/codelab-so-vi-du.mjs')).href)
    .then((m: { loiChuCuaDe: LoiChu }) => m.loiChuCuaDe)
    .catch((e: unknown) => { nap = null; throw new Error(`Không nạp được phép soát chữ của Code Lab: ${e instanceof Error ? e.message : String(e)}`); });
  return nap;
}

export interface DeLoi { thu: number; title: string; loi: string[] }

/** Các đề có lỗi, kèm thứ tự trong danh sách gửi lên (tính từ 1). */
export async function soatChuDe(ds: ReadonlyArray<{ title: string }>): Promise<DeLoi[]> {
  const loiChu = await layPhep();
  return ds.map((d, i) => ({ thu: i + 1, title: d.title, loi: loiChu(d as unknown as Record<string, unknown>) })).filter((x) => x.loi.length > 0);
}

/** Có đề lỗi thì từ chối CẢ lượt, chưa ghi đề nào; lời báo nói rõ đề nào, chỗ nào. */
export async function chanDeLoiChu(ds: ReadonlyArray<{ title: string }>): Promise<void> {
  const loi = await soatChuDe(ds);
  if (!loi.length) return;
  const dong = loi.map((x) => `Đề ${x.thu} "${x.title}": ${x.loi.slice(0, 4).join('; ')}${x.loi.length > 4 ? `; và ${x.loi.length - 4} chỗ nữa` : ''}`);
  throw new BadRequestError(`Chưa lưu đề nào. ${loi.length} trên ${ds.length} đề cần sửa chữ trước:\n${dong.join('\n')}`, 'CODELAB_LOI_CHU');
}
