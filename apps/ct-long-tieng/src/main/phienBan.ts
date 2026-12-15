/**
 * L4b — PHIÊN BẢN THEO LƯỢT AI trên đĩa: `<mục>/.phien-ban/<id>.json` (dự án trước + sau một lượt, không media) +
 * `muc-luc.json` (meta, mới nhất trước). Trần: 30 bản / tổng 40 MB (xoá cũ nhất), một bản > 8 MB thì bỏ qua.
 * Mọi thao tác ghi của một mục xếp hàng tuần tự (tự lưu + lượt kế tiếp không giẫm mục lục). Mục lục mất / hỏng ⇒ dựng
 * lại từ các tệp bản. Dự án cũ không có `.phien-ban` ⇒ danh sách rỗng, không tạo gì cho tới lượt AI đầu tiên.
 * Logic thuần (tóm tắt, chọn xoá, chuẩn hoá): `shared/phienBan.ts`.
 */
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { chuanHoaDuAn } from '../shared/duAn';
import {
  chonXoa, chuanHoaMeta, idPhienBan, laIdPhienBan, TEP_MUC_LUC, THU_MUC_PHIEN_BAN, tomTatKhacBiet, TRAN_DUNG_LUONG, TRAN_MOT_BAN,
  TRAN_SO_PHIEN_BAN, xepMoiTruoc, type MetaPhienBan, type NguonPhienBan, type PhienBan,
} from '../shared/phienBan';
import { ghiTepNguyenTu } from './ghiDuAn';
import { duongDanMuc } from './thuVien';

const hang = new Map<string, Promise<unknown>>();
/** Xếp hàng theo mục: lần ghi sau đợi lần trước. */
function theoMuc<T>(khoa: string, viec: () => Promise<T>): Promise<T> {
  const truoc = hang.get(khoa) ?? Promise.resolve();
  const p = truoc.catch(() => undefined).then(viec);
  hang.set(khoa, p);
  void p.catch(() => undefined).then(() => { if (hang.get(khoa) === p) hang.delete(khoa); });
  return p;
}

function thuMucPb(goc: string, mucId: string): string {
  const m = duongDanMuc(goc, mucId);
  if (!m) throw new Error('Mã mục không hợp lệ.');
  return path.join(m, THU_MUC_PHIEN_BAN);
}

async function docMucLuc(tm: string): Promise<MetaPhienBan[]> {
  let tep: string[];
  try { tep = (await fsp.readdir(tm)).filter((t) => t.endsWith('.json') && laIdPhienBan(t.slice(0, -5))); } catch { return []; }
  const coTep = new Set(tep.map((t) => t.slice(0, -5)));
  try {
    const tho = JSON.parse(await fsp.readFile(path.join(tm, TEP_MUC_LUC), 'utf8')) as unknown;
    if (Array.isArray(tho)) {
      const ds = tho.map(chuanHoaMeta).filter((x): x is MetaPhienBan => !!x && coTep.has(x.id));
      // Mục lục khớp đủ các tệp ⇒ dùng luôn; thiếu (ghi dở / sửa tay) ⇒ dựng lại.
      if (ds.length === coTep.size) return xepMoiTruoc(ds);
    }
  } catch { /* dựng lại */ }
  const ds: MetaPhienBan[] = [];
  for (const t of tep) {
    try {
      const tho = await fsp.readFile(path.join(tm, t), 'utf8');
      const m = chuanHoaMeta({ ...(JSON.parse(tho) as object), dungLuong: Buffer.byteLength(tho) });
      if (m) ds.push(m);
    } catch { /* tệp hỏng: bỏ qua, không xoá */ }
  }
  return xepMoiTruoc(ds);
}

export interface VaoLuuPhienBan { cau?: unknown; nguon?: unknown; soLenh?: unknown; soBuoc?: unknown; truoc?: unknown; sau?: unknown; luc?: unknown }

/** Lưu một bản; trả meta (hoặc `boQua` khi không đổi / quá lớn). Xoá bản cũ vượt trần trong cùng lượt ghi. */
export function luuPhienBan(goc: string, mucId: string, v: VaoLuuPhienBan): Promise<{ ok: boolean; loi?: string; meta?: MetaPhienBan; boQua?: string; daXoa?: string[] }> {
  let tm: string;
  try { tm = thuMucPb(goc, mucId); } catch (e) { return Promise.resolve({ ok: false, loi: (e as Error).message }); }
  return theoMuc(tm, async () => {
    if (typeof v?.truoc !== 'object' || !v.truoc || typeof v.sau !== 'object' || !v.sau) return { ok: false, loi: 'Thiếu dự án trước / sau.' };
    const truoc = chuanHoaDuAn(v.truoc);
    const sau = chuanHoaDuAn(v.sau);
    const boCapNhat = (d: object) => JSON.stringify({ ...d, capNhat: '' });
    if (boCapNhat(truoc) === boCapNhat(sau)) return { ok: true, boQua: 'Lượt không đổi dự án.' };
    const luc = typeof v.luc === 'number' && Number.isFinite(v.luc) ? v.luc : Date.now();
    const nguon: NguonPhienBan = v.nguon === 'cuongmini' || v.nguon === 'cong-thuc' ? v.nguon : 'ai';
    const so = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.round(x) : 0);
    const meta0 = {
      id: idPhienBan(luc, crypto.randomBytes(4).toString('hex')),
      luc, cau: typeof v.cau === 'string' ? v.cau.trim().slice(0, 2000) : '', nguon,
      soLenh: so(v.soLenh), soBuoc: so(v.soBuoc), tomTat: tomTatKhacBiet(truoc, sau),
    };
    const noiDung = JSON.stringify({ ...meta0, truoc, sau });
    const dl = Buffer.byteLength(noiDung);
    if (dl > TRAN_MOT_BAN) return { ok: true, boQua: `Dự án quá lớn để lưu phiên bản (${Math.round(dl / 1048576)} MB > ${TRAN_MOT_BAN / 1048576} MB).` };
    const meta: MetaPhienBan = { ...meta0, dungLuong: dl };
    await fsp.mkdir(tm, { recursive: true });
    await ghiTepNguyenTu(path.join(tm, `${meta.id}.json`), noiDung);
    let ds = [meta, ...(await docMucLuc(tm)).filter((x) => x.id !== meta.id)];
    const xoa = chonXoa(ds, TRAN_SO_PHIEN_BAN, TRAN_DUNG_LUONG);
    for (const id of xoa) await fsp.rm(path.join(tm, `${id}.json`), { force: true });
    ds = xepMoiTruoc(ds.filter((x) => !xoa.includes(x.id)));
    await ghiTepNguyenTu(path.join(tm, TEP_MUC_LUC), JSON.stringify(ds, null, 1));
    return { ok: true, meta, ...(xoa.length ? { daXoa: xoa } : {}) };
  });
}

/** Danh sách bản (mới nhất trước) + trần. Mục chưa có `.phien-ban` ⇒ rỗng. */
export async function dsPhienBan(goc: string, mucId: string): Promise<{ ds: MetaPhienBan[]; tran: { so: number; dungLuong: number }; tongDungLuong: number }> {
  const tran = { so: TRAN_SO_PHIEN_BAN, dungLuong: TRAN_DUNG_LUONG };
  let tm: string;
  try { tm = thuMucPb(goc, mucId); } catch { return { ds: [], tran, tongDungLuong: 0 }; }
  const ds = await theoMuc(tm, () => docMucLuc(tm));
  return { ds, tran, tongDungLuong: ds.reduce((s, x) => s + x.dungLuong, 0) };
}

/** Đọc trọn một bản (dự án trước + sau đã chuẩn hoá). Không có / hỏng ⇒ null. */
export async function docPhienBan(goc: string, mucId: string, id: unknown): Promise<PhienBan | null> {
  if (!laIdPhienBan(id)) return null;
  let tm: string;
  try { tm = thuMucPb(goc, mucId); } catch { return null; }
  try {
    const tho = await fsp.readFile(path.join(tm, `${id}.json`), 'utf8');
    const o = JSON.parse(tho) as Record<string, unknown>;
    const m = chuanHoaMeta({ ...o, id, dungLuong: Buffer.byteLength(tho) });
    if (!m || typeof o.truoc !== 'object' || !o.truoc || typeof o.sau !== 'object' || !o.sau) return null;
    return { ...m, truoc: chuanHoaDuAn(o.truoc), sau: chuanHoaDuAn(o.sau) };
  } catch { return null; }
}
