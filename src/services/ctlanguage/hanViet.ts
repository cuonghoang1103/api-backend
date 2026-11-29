/**
 * CT Language — ⭐ CẦU HÁN VIỆT (29/11/2026): nạp dữ liệu tĩnh `content/ctlanguage/han-viet/` MỘT lần + nhớ kết quả tra.
 * Luật tra (thuần): `hanVietThuan.ts`. Tuyến công khai: `routes/ctlanguage.hanViet.routes.ts`. Dựng dữ liệu:
 * `scripts/ctlanguage-han-viet.mts`. Không bảng CSDL nào.
 */
import fs from 'node:fs';
import path from 'node:path';
import { BadRequestError, NotFoundError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { dungChiMuc, theChu, tongQuan, tra, type ChiMucHV, type KhoHanViet } from './hanVietThuan.js';
import { laChuHan } from './tuDienChuan.js';

export const THU_MUC_HV = path.join(process.cwd(), 'content', 'ctlanguage', 'han-viet');

let chiMuc: ChiMucHV | null = null;

export function napHanViet(thuMuc = THU_MUC_HV): KhoHanViet {
  try {
    const chu = JSON.parse(fs.readFileSync(path.join(thuMuc, 'chu.json'), 'utf8')) as { phienBan: string; chu: KhoHanViet['chu'] };
    const tu = JSON.parse(fs.readFileSync(path.join(thuMuc, 'tu-ghep.json'), 'utf8')) as { tu: KhoHanViet['tu'] };
    return { phienBan: chu.phienBan, chu: chu.chu ?? [], tu: tu.tu ?? [] };
  } catch (e) {
    // Thiếu/hỏng tệp ⇒ kho rỗng (tuyến vẫn trả 200 rỗng, không làm sập backend).
    logger.error('[ctl-han-viet] không đọc được dữ liệu', { error: e instanceof Error ? e.message : String(e) });
    return { phienBan: '', chu: [], tu: [] };
  }
}

function cm(): ChiMucHV { return (chiMuc ??= dungChiMuc(napHanViet())); }
/** Test: thay kho. */
export function _datKhoHanViet(k: KhoHanViet | null) { chiMuc = k ? dungChiMuc(k) : null; NHO.clear(); }

// Nhớ kết quả (dữ liệu tĩnh — không bao giờ cũ cho tới lần deploy sau). Trần 2000 mục, đầy thì xoá mục cũ nhất.
const NHO = new Map<string, unknown>();
function nho<T>(k: string, f: () => T): T {
  if (NHO.has(k)) return NHO.get(k) as T;
  const v = f();
  if (NHO.size >= 2000) NHO.delete(NHO.keys().next().value as string);
  NHO.set(k, v);
  return v;
}

/** `GET /ctlanguage/han-viet?tim=` — không `tim` ⇒ trang mở đầu (số liệu + bạn giả + từ mẫu). */
export function timHanViet(timV: unknown) {
  const tim = typeof timV === 'string' ? timV.trim() : '';
  if (!tim) return nho('#tq', () => ({ tongQuan: tongQuan(cm()) }));
  if (tim.length > 40) throw new BadRequestError('Chuỗi tra quá dài (tối đa 40 ký tự)', 'CTL_HV_TIM_DAI');
  return nho(`t:${tim.normalize('NFC')}`, () => tra(cm(), tim));
}

/** `GET /ctlanguage/han-viet/:chu` — thẻ một chữ (hoặc một từ, ≤ 8 chữ Hán). */
export function theChuHanViet(chuV: string) {
  const chu = (chuV ?? '').normalize('NFC').trim();
  if (![...chu].some(laChuHan)) throw new BadRequestError('Cần ít nhất một chữ Hán (漢字/汉字)', 'CTL_HV_KHONG_CHU');
  if ([...chu].length > 8) throw new BadRequestError('Tối đa 8 chữ', 'CTL_HV_CHU_DAI');
  const ra = nho(`c:${chu}`, () => theChu(cm(), chu));
  if (!ra) throw new NotFoundError('Chưa có chữ này trong Cầu Hán Việt');
  return ra;
}
