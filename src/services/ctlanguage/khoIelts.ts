/**
 * CT Language — KHO ĐỀ IELTS NÓI + VIẾT (29/11/2026): nạp `content/ctlanguage/kho-ielts/{noi,viet}/*.json`, danh mục, chi tiết.
 * Luật kiểm + khuôn: `khoIeltsThuan.ts`. Tuyến: `/api/v1/ctlanguage/thi/kho-ielts/*` (công khai, nội dung tĩnh).
 *
 * Thẻ Nói còn được dựng thành kịch bản giám khảo AI (`deNoiTuThe`, id `ielts-noi-kho-NNN`, cấp `IELTS-NOI-KHO`) và nạp vào
 * kho đề nói (`thiNoi.ts › napDeNoi`) ⇒ `/ctlanguage/thi/noi/de/:id/bat-dau` + chấm dùng nguyên luồng phòng thi nói.
 * Các kịch bản này KHÔNG hiện trong `/noi/danh-muc` (giữ nguyên 13 bộ đề + HSKK như app đang hiển thị) — app/web mở chúng
 * từ thẻ kho qua trường `deNoiId`.
 *
 * Tệp không hợp lệ bị BỎ khi nạp (ghi log) — kho không bao giờ trả nửa thẻ. Kiểm trước khi ghép:
 *   npx tsx scripts/ctlanguage-kiem-kho-ielts.mts
 */
import fs from 'node:fs';
import path from 'node:path';
import { NotFoundError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import {
  DANG_T1, DANG_T2, NHOM_NOI, TEN_DANG_VIET, TEN_NHOM_NOI, deNoiTuThe, kiemDeViet, kiemTheNoi, tomTatDeViet, tomTatThe,
  type DeVietKho, type TheNoiKho,
} from './khoIeltsThuan.js';
import type { DeNoi } from './thiNoiThuan.js';

export const THU_MUC_KHO_IELTS = path.join(process.cwd(), 'content', 'ctlanguage', 'kho-ielts');

interface Kho { noi: Map<string, TheNoiKho>; viet: Map<string, DeVietKho> }
let kho: Kho | null = null;

function docThuMuc<T extends { id: string }>(thuMuc: string, kiem: (x: T) => { loi: string[] }): Map<string, T> {
  const ra = new Map<string, T>();
  let tep: string[] = [];
  try { tep = fs.readdirSync(thuMuc).filter((f) => f.endsWith('.json')).sort(); } catch { /* chưa có thư mục */ }
  for (const f of tep) {
    try {
      const x = JSON.parse(fs.readFileSync(path.join(thuMuc, f), 'utf8')) as T;
      const { loi } = kiem(x);
      if (loi.length || x.id !== f.replace(/\.json$/, '')) { logger.error('[ctl-kho-ielts] bỏ tệp không hợp lệ', { tep: f, loi: loi.slice(0, 5) }); continue; }
      ra.set(x.id, x);
    } catch (e) { logger.error('[ctl-kho-ielts] không đọc được tệp', { tep: f, error: e instanceof Error ? e.message : String(e) }); }
  }
  return ra;
}

export function napKhoIelts(thuMuc = THU_MUC_KHO_IELTS): Kho {
  return {
    noi: docThuMuc<TheNoiKho>(path.join(thuMuc, 'noi'), kiemTheNoi),
    viet: docThuMuc<DeVietKho>(path.join(thuMuc, 'viet'), kiemDeViet),
  };
}

const layKho = () => (kho ??= napKhoIelts());
/** Test: thay kho. */
export function _datKhoIelts(k: Kho | null) { kho = k; }

/** Kịch bản giám khảo của mọi thẻ Nói (thiNoi.ts nạp vào kho đề nói). */
export function deNoiTuKho(): DeNoi[] { return [...layKho().noi.values()].map(deNoiTuThe); }

/** Danh mục kho Nói: gom theo nhóm chủ đề. `?nhom=` lọc. */
export function danhMucKhoNoi(nhomRaw?: unknown) {
  const nhom = typeof nhomRaw === 'string' && (NHOM_NOI as readonly string[]).includes(nhomRaw) ? nhomRaw : null;
  const the = [...layKho().noi.values()].filter((t) => !nhom || t.nhom === nhom);
  return {
    tong: the.length,
    nhom: NHOM_NOI.map((n) => ({ id: n, ten: TEN_NHOM_NOI[n], items: the.filter((t) => t.nhom === n).map(tomTatThe) })).filter((g) => g.items.length),
  };
}

/** Danh mục kho Viết: Task 1 / Task 2 gom theo dạng. `?task=1|2` lọc. */
export function danhMucKhoViet(taskRaw?: unknown) {
  const task = Number(taskRaw) === 1 ? 1 : Number(taskRaw) === 2 ? 2 : null;
  const de = [...layKho().viet.values()].filter((d) => !task || d.task === task);
  const theoDang = (t: 1 | 2, ds: readonly string[]) => ds.map((g) => ({ id: g, ten: TEN_DANG_VIET[g] ?? g, items: de.filter((d) => d.task === t && d.dang === g).map(tomTatDeViet) })).filter((g) => g.items.length);
  return { tong: de.length, task1: theoDang(1, DANG_T1), task2: theoDang(2, DANG_T2) };
}

export function theNoiCho(id: unknown): TheNoiKho & { deNoiId: string } {
  const t = layKho().noi.get(String(id ?? ''));
  if (!t) throw new NotFoundError('Không tìm thấy thẻ đề Nói này.');
  return { ...t, deNoiId: tomTatThe(t).deNoiId };
}

export function deVietCho(id: unknown): DeVietKho {
  const d = layKho().viet.get(String(id ?? ''));
  if (!d) throw new NotFoundError('Không tìm thấy đề Viết này.');
  return d;
}
