/**
 * Thư viện = các thư mục con của `<thuMucTai>/CT Lồng Tiếng/` có `thong-tin.json` (trạm ghi) hoặc `.ctlt.json`
 * (app ghi lúc tải về). Mục được gọi bằng TÊN THƯ MỤC (đã kiểm), không bao giờ bằng đường dẫn renderer đưa.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { TEP_DU_AN } from '../shared/duAn';
import type { MucThuVien } from '../shared/ipc';
import { lamSachTen, tenKhongTrung, tenThuMucViec, tenTuTep } from '../shared/tenTep';
import { banDoTep, laBanXuat, type BanDoTep } from '../shared/thuVien';
import { doTep } from './doVideo';

export const TEP_GHI_CHU = '.ctlt.json';

export interface GhiChuApp {
  jobId: string;
  tieuDe: string;
  tep: BanDoTep;
  taiLuc: string;
  /** 'tu-quay' = video người dùng tự nhập để dựng (không qua trạm lồng tiếng). */
  loai?: 'long-tieng' | 'tu-quay';
  /** Mục nhập từ video STOCK của kho (B-roll cho video phủ) — thư viện ẩn, dùng lại theo id kho. */
  khoId?: string;
  /** Mục PHỤ của một bản quay (rãnh camera làm video phủ) — thư viện ẩn như mục kho; giá trị = mã mục bản quay. */
  phuCua?: string;
}

/** Đuôi video Chromium phát được — chỉ những loại này mới nhập để dựng. Thêm tệp TIẾNG (mic rời / máy ghi âm, I4):
 * nhập thành mục để đồng bộ theo sóng âm rồi thay tiếng camera (Chromium phát được m4a/mp3/wav/aac/flac/ogg/opus). */
const DUOI_NHAP = /\.(mp4|mov|m4v|webm|mkv|m4a|mp3|wav|aac|flac|ogg|opus)$/i;

/**
 * Nhập video tự quay (iPhone, Pocket 3, quay màn hình…) vào thư viện để dựng: mỗi tệp thành một mục
 * `<ngày> <tên>/` chứa bản sao (clone APFS khi cùng ổ — tức thì, không tốn thêm chỗ) + `.ctlt.json` loại tu-quay.
 */
export async function nhapVideo(goc: string, dsDuongDan: string[]): Promise<{ them: string[]; boQua: string[] }> {
  const them: string[] = [];
  const boQua: string[] = [];
  await fsp.mkdir(goc, { recursive: true });
  for (const p of dsDuongDan) {
    const tenTep = path.basename(p);
    try {
      if (!path.isAbsolute(p) || !DUOI_NHAP.test(p)) throw new Error('đuôi');
      const st = await fsp.stat(p);
      if (!st.isFile() || st.size === 0) throw new Error('rỗng');
      const tieuDe = tenTuTep(tenTep);
      const daCo = new Set(await fsp.readdir(goc));
      const mucId = tenKhongTrung(tenThuMucViec(new Date(), tieuDe), (t) => daCo.has(t));
      const thuMuc = path.join(goc, mucId);
      await fsp.mkdir(thuMuc);
      const ten = lamSachTen(tenTep);
      try { await fsp.copyFile(p, path.join(thuMuc, `${ten}.part`), fs.constants.COPYFILE_FICLONE); } catch (e) { await fsp.rm(thuMuc, { recursive: true, force: true }); throw e; }
      await fsp.rename(path.join(thuMuc, `${ten}.part`), path.join(thuMuc, ten));
      const ghi: GhiChuApp = { jobId: '', tieuDe, tep: { vi: ten }, taiLuc: new Date().toISOString(), loai: 'tu-quay' };
      await fsp.writeFile(path.join(thuMuc, TEP_GHI_CHU), JSON.stringify(ghi, null, 1), 'utf8');
      them.push(mucId);
    } catch {
      boQua.push(tenTep);
    }
  }
  return { them, boQua };
}

/** Đường dẫn TUYỆT ĐỐI của mục — null nếu tên mục cố thoát ra ngoài gốc. */
export function duongDanMuc(goc: string, mucId: string): string | null {
  const p = path.resolve(goc, mucId);
  if (path.dirname(p) !== path.resolve(goc)) return null;
  return p;
}

/** Đường dẫn TUYỆT ĐỐI của một tệp trong mục, đã kiểm nằm trong gốc. */
export function duongDanTep(goc: string, mucId: string, ten: string): string | null {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  const p = path.resolve(thuMuc, ten);
  if (path.dirname(p) !== thuMuc) return null;
  return p;
}

/** Tên mục người dùng thấy — cùng luật `tieuDe` của docMuc nhưng không đo tệp (câu báo huỷ việc của huyTheoMuc). */
export async function tieuDeMuc(goc: string, mucId: string): Promise<string | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  let ds: string[];
  try { ds = await fsp.readdir(thuMuc); } catch { return null; }
  let ghiChu: GhiChuApp | null = null;
  try { ghiChu = JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_GHI_CHU), 'utf8')) as GhiChuApp; } catch { /* không có */ }
  const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);
  if (s(ghiChu?.tieuDe)) return ghiChu!.tieuDe;
  const tep = banDoTep(ds, ghiChu?.tep ?? null)['thong-tin'];
  let tt: Record<string, unknown> = {};
  if (tep) { try { tt = JSON.parse(await fsp.readFile(path.join(thuMuc, tep), 'utf8')) as Record<string, unknown>; } catch { /* hỏng */ } }
  return s(tt.tenVideo) ?? s(tt.tieuDe) ?? mucId.replace(/^\d{4}-\d{2}-\d{2} /, '');
}

const urlMedia = (mucId: string, ten: string) => `ctlt-media://thu-vien/${encodeURIComponent(mucId)}/${encodeURIComponent(ten)}`;

async function docMuc(goc: string, mucId: string): Promise<MucThuVien | null> {
  const thuMuc = path.join(goc, mucId);
  let ds: string[];
  try { ds = (await fsp.readdir(thuMuc)).filter((t) => !t.endsWith('.part')); } catch { return null; }
  let ghiChu: GhiChuApp | null = null;
  try { ghiChu = JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_GHI_CHU), 'utf8')) as GhiChuApp; } catch { /* không có */ }
  const bd = banDoTep(ds, ghiChu?.tep ?? null);
  if (!bd['thong-tin'] && !ghiChu) return null;
  if (!bd.vi && !bd['vi-goc']) return null;

  let tt: Record<string, unknown> = {};
  if (bd['thong-tin']) {
    try { tt = JSON.parse(await fsp.readFile(path.join(thuMuc, bd['thong-tin']), 'utf8')) as Record<string, unknown>; } catch { /* hỏng */ }
  }
  const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  let tong = 0;
  const co = new Map<string, fs.Stats>();
  for (const t of ds) { try { const st = await fsp.stat(path.join(thuMuc, t)); co.set(t, st); if (st.isFile()) tong += st.size; } catch { /* bỏ */ } }
  const ngay = /^(\d{4}-\d{2}-\d{2}) /.exec(mucId)?.[1] ?? s(tt.ngay)?.slice(0, 10) ?? '';
  let taoLuc = 0;
  try { const st = await fsp.stat(thuMuc); taoLuc = st.birthtimeMs || st.mtimeMs; } catch { /* bỏ */ }
  if (ngay && !taoLuc) taoLuc = Date.parse(ngay);
  // Bản xuất mới nhất lên đầu.
  const banXuat = ds.filter(laBanXuat)
    .sort((a, b) => (co.get(b)?.mtimeMs ?? 0) - (co.get(a)?.mtimeMs ?? 0))
    .map((ten) => ({ ten, url: urlMedia(mucId, ten), dungLuong: co.get(ten)?.size ?? 0 }));
  const bia = banXuat.map((b) => b.ten.replace(/\.mp4$/i, '.jpg')).find((t) => co.has(t)) ?? null;
  let thoiLuong = n(tt.thoiLuong);
  const tepXem = bd.vi ?? bd['vi-goc'];
  if (thoiLuong === null && tepXem) thoiLuong = (await doTep(path.join(thuMuc, tepXem))).thoiLuong;
  return {
    id: mucId,
    tieuDe: ghiChu?.tieuDe ?? s(tt.tenVideo) ?? s(tt.tieuDe) ?? mucId.replace(/^\d{4}-\d{2}-\d{2} /, ''),
    ngay,
    nguon: s(tt.nguon),
    link: s(tt.link) ?? s(tt.url),
    ngonNgu: s(tt.ngonNgu) ?? s(tt.lang),
    thoiLuong,
    vi: bd.vi ? urlMedia(mucId, bd.vi) : null,
    viGoc: bd['vi-goc'] ? urlMedia(mucId, bd['vi-goc']) : null,
    coPhuDeVi: !!bd['srt-vi'],
    coPhuDeGoc: !!bd['srt-goc'],
    tongDungLuong: tong,
    taoLuc,
    loai: ghiChu?.loai === 'tu-quay' ? 'tu-quay' : 'long-tieng',
    daChinhSua: co.has(TEP_DU_AN) || banXuat.length > 0,
    banXuat,
    anhBia: bia ? urlMedia(mucId, bia) : null,
    // `khoId` của MucThuVien = "ẩn khỏi lưới, chỉ làm nguồn video phủ": mục kho, hoặc rãnh camera của bản quay (`quay:<mục chính>`).
    ...(typeof ghiChu?.khoId === 'string' && ghiChu.khoId ? { khoId: ghiChu.khoId } : typeof ghiChu?.phuCua === 'string' && ghiChu.phuCua ? { khoId: `quay:${ghiChu.phuCua}` } : {}),
  };
}

/** Đường dẫn tuyệt đối của bản VI / VI + giọng gốc của mục (đã kiểm nằm trong gốc), null nếu không có. */
export async function tepVideoCua(goc: string, mucId: string, ban: 'vi' | 'viGoc'): Promise<string | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  let ds: string[];
  try { ds = (await fsp.readdir(thuMuc)).filter((t) => !t.endsWith('.part')); } catch { return null; }
  let ghiChu: GhiChuApp | null = null;
  try { ghiChu = JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_GHI_CHU), 'utf8')) as GhiChuApp; } catch { /* không có */ }
  const ten = banDoTep(ds, ghiChu?.tep ?? null)[ban === 'vi' ? 'vi' : 'vi-goc'];
  return ten ? duongDanTep(goc, mucId, ten) : null;
}

export async function quetThuVien(goc: string): Promise<MucThuVien[]> {
  if (!fs.existsSync(goc)) return [];
  const con = await fsp.readdir(goc, { withFileTypes: true });
  const ds = await Promise.all(con.filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => docMuc(goc, d.name)));
  return ds.filter((m): m is MucThuVien => !!m).sort((a, b) => (a.id < b.id ? 1 : -1));
}

/** Đường dẫn phụ đề tiếng Việt của mục (null = chưa có). */
async function tepPhuDeVi(goc: string, mucId: string, vai: 'srt-vi' | 'srt-goc' = 'srt-vi'): Promise<string | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  const ds = await fsp.readdir(thuMuc).catch(() => null);
  if (!ds) return null;
  let ghiChu: GhiChuApp | null = null;
  try { ghiChu = JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_GHI_CHU), 'utf8')) as GhiChuApp; } catch { /* không có */ }
  const ten = banDoTep(ds, ghiChu?.tep ?? null)[vai];
  return ten ? duongDanTep(goc, mucId, ten) : null;
}

const laTu = (v: unknown): v is Array<{ a: number; b: number; w: string }> => Array.isArray(v) && v.length <= 50_000
  && v.every((x) => x && typeof x === 'object' && Number.isFinite((x as { a: number }).a) && Number.isFinite((x as { b: number }).b) && typeof (x as { w: unknown }).w === 'string');

export async function docMocTu(goc: string, mucId: string): Promise<Array<{ a: number; b: number; w: string }> | null> {
  // Bản tự quay nói tiếng Anh (Whisper ngonNgu en) chỉ có `.en.srt` (vai srt-goc) ⇒ không có phụ đề Việt thì đọc mốc từ
  // của bản gốc — sửa theo lời / cắt từ đệm / phụ đề động chạy được với video tiếng Anh. Có `.vi.srt` thì giữ như cũ.
  const p = (await tepPhuDeVi(goc, mucId)) ?? (await tepPhuDeVi(goc, mucId, 'srt-goc'));
  if (!p) return null;
  try { const v: unknown = JSON.parse(await fsp.readFile(p.replace(/\.srt$/i, '.tu.json'), 'utf8')); if (laTu(v)) return v; } catch { /* thử bản Whisper cạnh video */ }
  // Mục lồng tiếng: phụ đề Việt là bản dịch ("<tên>.vi.srt") nhưng tao_phu_de ghi bản Whisper theo tên VIDEO
  // ("<tên> [VI].vi.srt" + ".tu.json") ⇒ trước đây mốc từ không bao giờ được đọc, Trợ lý chờ Whisper mãi (M1, 15/12).
  const thuMuc = path.dirname(p);
  const duoi = /\.en\.srt$/i.test(p) ? '.en.tu.json' : '.vi.tu.json';
  const ds = (await fsp.readdir(thuMuc).catch(() => [] as string[])).filter((x) => x.endsWith(duoi));
  for (const ten of ds) {
    try { const v: unknown = JSON.parse(await fsp.readFile(path.join(thuMuc, ten), 'utf8')); if (laTu(v) && v.length) return v; } catch { /* bỏ */ }
  }
  return null;
}

export async function ghiPhuDe(goc: string, mucId: string, srt: unknown, tu: unknown): Promise<{ ok: boolean; loi?: string }> {
  if (typeof srt !== 'string' || srt.length > 5_000_000 || !/-->/.test(srt)) return { ok: false, loi: 'Phụ đề không hợp lệ.' };
  const p = await tepPhuDeVi(goc, mucId);
  if (!p) return { ok: false, loi: 'Mục chưa có phụ đề tiếng Việt.' };
  if (!fs.existsSync(`${p}.bak`)) await fsp.copyFile(p, `${p}.bak`).catch(() => undefined);
  await fsp.writeFile(p, srt, 'utf8');
  if (laTu(tu)) await fsp.writeFile(p.replace(/\.srt$/i, '.tu.json'), JSON.stringify(tu));
  return { ok: true };
}

export async function docPhuDe(goc: string, mucId: string, loai: 'vi' | 'goc'): Promise<string | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  let ds: string[];
  try { ds = await fsp.readdir(thuMuc); } catch { return null; }
  let ghiChu: GhiChuApp | null = null;
  try { ghiChu = JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_GHI_CHU), 'utf8')) as GhiChuApp; } catch { /* không có */ }
  const ten = banDoTep(ds, ghiChu?.tep ?? null)[loai === 'vi' ? 'srt-vi' : 'srt-goc'];
  if (!ten) return null;
  const p = duongDanTep(goc, mucId, ten);
  if (!p) return null;
  const st = await fsp.stat(p);
  if (st.size > 20 * 1024 * 1024) return null;
  return fsp.readFile(p, 'utf8');
}
