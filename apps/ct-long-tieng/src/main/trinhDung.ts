/**
 * Trình dựng — phía main: dự án chỉnh sửa (`du-an-chinh-sua.json` cạnh video), ảnh/logo người dùng chèn
 * (`<mục>/tai-nguyen/<sha>.<đuôi>`), và XUẤT bằng ffmpeg cục bộ.
 *
 * Xuất (renderer vẽ, main mã hoá):
 *   1. `xuatMo`  — kiểm dự án, mở phiên + thư mục tạm.
 *   2. `xuatKhung` × N — renderer gửi các ảnh phủ PNG (chữ, logo, hình, phụ đề đốt cứng) đã vẽ ĐÚNG như khung xem.
 *   3. `xuatChay` — danh sách (khung, độ dài) ⇒ concat demuxer ⇒ overlay lên video ⇒ cắt ⇒ mã hoá ⇒
 *      `<Tên> [chỉnh sửa].mp4` (ghi `.part` rồi đổi tên — không bao giờ ghi đè bản gốc hay bản xuất cũ).
 * Mọi đường dẫn do main dựng từ mã mục đã kiểm; renderer không đưa đường dẫn nào.
 */
import { laNhanXuat } from '../shared/presetXuat';
import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { batDauClip, cauTheoChuoi, tongDaiChuoi, viTriTrongChuoi } from '../shared/chuoi';
import { matNguoiAnh, matNguoiVideo, theoDoiVung } from './tachNguoi';
import { chuanHoaHieuUngVung } from '../shared/matNaClip';
import { tamTai } from '../shared/reframe';
import { locTuZoom, zoomCuaClip, zoomRaKhung } from '../shared/tuZoom';
import { laDinhDangTieng, type DinhDangTieng } from '../shared/xuatTieng';
import { chayXuatTieng } from './xuatTieng';
import { kiemGlb, kiemLottie } from '../shared/lopDong';
import { videoPhuMulticam } from '../shared/multicam';
import { apVai } from '../shared/vai';
import { chuanHoaDuAn, kichThuocXuat, laTenTaiNguyen, tiLeKhung, vietSrt, vungCat, HOA_TRON, TEP_DU_AN, THU_MUC_TAI_NGUYEN, type CauTg, type DuAn, type HoaTron } from '../shared/duAn';
import type { AmPhuXuat, ClipXuat, MaHoaXuat, ThamSoXuat, VuaKhung } from '../shared/lenhXuat';
import { heSoChuanHoa } from '../shared/kho';
import { ghiNguonChoDuAn } from '../shared/khoLoi';
import { docKho, tepTrongKho } from './khoStudio';
import { ketQuaTach } from './congCuAi';
import { buocToc, coDoiToc, daiDung, nguonTai } from '../shared/toc';
import { cuaSoKhungXuat, locCuaSo, oDauClip } from '../shared/khungXuat';
import { khungXuatO, luongKhungXuat, tuyLuong } from '../shared/khungChuoi';
import { chuoiTinhKhung, chuoiXuatJ7, coRubberband } from './tepJ7';
import { tepCuaClip } from './khungXem';
import { tepSieuNetCua } from './hinhAi';
import { lechKhungDau } from './khungDau';
import { locNet } from '../shared/netClip';
import { BLEND_FFMPEG, giaiChuyen, coHieuUngNhip, gopXung, laMauMacDinh, locMau, locThemChuyen, locXungTinh } from '../shared/hieuUng';
import { cuCuaDuAn, khoangNhoe, mocNhipCua } from '../shared/creator';
import { locLook, lookCoTacDung, type Look } from '../shared/look';
import { locMauLop } from '../shared/mauLop';
import { khauMauCuaClip } from './mauLopXuat';
import type { CauHinhXuat, KetQuaThaoTac, MoDuAn, TienDoXuat } from '../shared/ipc';
import { boTriClip, docTienDo, dungLenhXuat, locVua, thuTuMaHoa, vietDsPhu } from '../shared/lenhXuat';
import { locVaoNguon, sangRgb } from '../shared/mau709';
import { docSrt } from '../shared/srt';
import { chayFfmpeg, doTep, dsMaHoaXuat, layFfmpeg } from './doVideo';
import { doCacKenh, docDoAm, ghiDoAm, type KetQuaDoAm, type TenKenhDo } from './mixerDo';
import { kfHieuLuc, mixerCoTacDung } from '../shared/mixer';
import { docPhuDe, duongDanMuc, tepVideoCua } from './thuVien';
import { ghiTepNguyenTu } from './ghiDuAn';

// ── Dự án ───────────────────────────────────────────────────────────────────

export async function docDuAn(goc: string, mucId: string): Promise<MoDuAn> {
  const thuMuc = duongDanMuc(goc, mucId);
  const video = await tepVideoCua(goc, mucId, 'vi') ?? await tepVideoCua(goc, mucId, 'viGoc');
  const dt = video ? await doTep(video) : null;
  const d = { thoiLuong: dt?.thoiLuong ?? null, rong: dt?.rong ?? null, cao: dt?.cao ?? null };
  if (!thuMuc) return { duAn: null, canhBao: null, ...d };
  let tho: string;
  try { tho = await fsp.readFile(path.join(thuMuc, TEP_DU_AN), 'utf8'); } catch { return { duAn: null, canhBao: null, ...d }; }
  try {
    return { duAn: chuanHoaDuAn(JSON.parse(tho), d.thoiLuong ?? 0), canhBao: null, ...d };
  } catch {
    return { duAn: null, canhBao: 'Tệp dự án chỉnh sửa bị hỏng — đã mở dự án trống (tệp cũ vẫn giữ nguyên tới khi bạn sửa).', ...d };
  }
}

export async function luuDuAn(goc: string, mucId: string, v: unknown): Promise<void> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc || !fs.existsSync(thuMuc)) throw new Error('Không tìm thấy mục thư viện.');
  const d = { ...chuanHoaDuAn(v), capNhat: new Date().toISOString() };
  await ghiTepNguyenTu(path.join(thuMuc, TEP_DU_AN), JSON.stringify(d, null, 1));
}

// ── Ảnh / logo ──────────────────────────────────────────────────────────────

const MIME_ANH: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', json: 'application/json', glb: 'model/gltf-binary' };
const TRAN_ANH = 25 * 1024 * 1024;
/** Mô hình .glb (texture nhúng) lớn hơn ảnh — trần riêng. */
const TRAN_MO_HINH = 80 * 1024 * 1024;

/**
 * Chép tệp lớp (ảnh người dùng chọn / mục kho: ảnh, Lottie `.json`, mô hình `.glb`) vào `<mục>/tai-nguyen/<sha>.<đuôi>`.
 * Lottie và .glb được KIỂM trước khi chép (đúng định dạng, không tham chiếu tệp ngoài, không nén app chưa đọc).
 */
export async function chepAnhVaoMuc(goc: string, mucId: string, nguon: string): Promise<{ tep: string; url: string }> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) throw new Error('Không tìm thấy mục thư viện.');
  const duoi = path.extname(nguon).slice(1).toLowerCase();
  if (!MIME_ANH[duoi]) throw new Error('Chỉ nhận ảnh PNG, JPG, WebP, SVG, hoạt hình Lottie (.json) hoặc mô hình .glb.');
  const st = await fsp.stat(nguon);
  if (duoi === 'glb' ? st.size > TRAN_MO_HINH : st.size > TRAN_ANH) throw new Error(duoi === 'glb' ? 'Mô hình lớn quá 80 MB.' : duoi === 'json' ? 'Tệp Lottie lớn quá 25 MB.' : 'Ảnh lớn quá 25 MB.');
  const buf = await fsp.readFile(nguon);
  if (duoi === 'json') {
    let j: unknown;
    try { j = JSON.parse(buf.toString('utf8')); } catch { throw new Error('Tệp JSON không đọc được.'); }
    const k = kiemLottie(j);
    if ('loi' in k) throw new Error(k.loi);
  } else if (duoi === 'glb') {
    const k = kiemGlb(buf);
    if ('loi' in k) throw new Error(k.loi);
  } else if (!laAnhThat(buf, duoi)) throw new Error('Tệp không phải ảnh PNG/JPG/WebP hợp lệ.');
  const tep = `${crypto.createHash('sha256').update(buf).digest('hex').slice(0, 24)}.${duoi === 'jpeg' ? 'jpg' : duoi}`;
  const thuMucTn = path.join(thuMuc, THU_MUC_TAI_NGUYEN);
  await fsp.mkdir(thuMucTn, { recursive: true });
  await fsp.writeFile(path.join(thuMucTn, tep), buf);
  return { tep, url: `data:${MIME_ANH[duoi]};base64,${buf.toString('base64')}` };
}

function laAnhThat(b: Buffer, duoi: string): boolean {
  if (duoi === 'png') return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (duoi === 'jpg' || duoi === 'jpeg') return b[0] === 0xff && b[1] === 0xd8;
  if (duoi === 'webp') return b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP';
  if (duoi === 'svg') return /<svg[\s>]/i.test(b.subarray(0, 4096).toString('utf8'));
  return false;
}

/** Ảnh lớp ⇒ data URL (vẽ lên canvas không bị "taint" như URL khác gốc). */
export async function docAnhLop(goc: string, mucId: string, tep: unknown): Promise<string | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc || !laTenTaiNguyen(tep)) return null;
  const p = path.join(thuMuc, THU_MUC_TAI_NGUYEN, tep);
  try {
    const buf = await fsp.readFile(p);
    return `data:${MIME_ANH[path.extname(tep).slice(1).toLowerCase()]};base64,${buf.toString('base64')}`;
  } catch { return null; }
}

/** `CTLT_THU_MA_HOA_HONG=<giây>`: giả lập VideoToolbox chết giữa chừng (kiểm thử đường lùi sang x264). Bình thường = null. */
const GIAY_THU_HONG = process.env.CTLT_THU_MA_HOA_HONG ? Number(process.env.CTLT_THU_MA_HOA_HONG) : null;

// ── Xuất ────────────────────────────────────────────────────────────────────

interface Phien {
  mucId: string;
  nhan?: string;
  duAn: DuAn;
  soKhung: number;
  thuMucTam: string;
  proc: ChildProcess | null;
  /** Tiến trình phụ (ống tách người) — huỷ thì giết cả. */
  phu?: Array<{ kill: () => void }>;
  huy: boolean;
  ra: string | null;
  /** Chuyển cảnh GL đã lấy khung (chỉ số clip đã kẹp, tên shader, số khung). */
  gl?: Array<{ i: number; ten: string; so: number }>;
  /** Xuất CHỈ TIẾNG (I6b, main/xuatTieng.ts) — định dạng tệp ra. */
  chiTieng?: DinhDangTieng;
}

const phien = new Map<string, Phien>();
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export async function xuatMo(goc: string, mucId: string, c: unknown): Promise<{ ok: boolean; loi?: string; phien?: string }> {
  const o = (typeof c === 'object' && c ? c : {}) as Partial<CauHinhXuat>;
  if (!duongDanMuc(goc, mucId)) return { ok: false, loi: 'Không tìm thấy mục thư viện.' };
  if (!(await layFfmpeg())) return { ok: false, loi: 'Máy này không có ffmpeg — không xuất được video.' };
  const soKhung = typeof o.soKhung === 'number' && Number.isInteger(o.soKhung) && o.soKhung >= 0 && o.soKhung <= 5000 ? o.soKhung : -1;
  if (soKhung < 0) return { ok: false, loi: 'Số khung ảnh phủ không hợp lệ.' };
  if ([...phien.values()].some((p) => p.proc)) return { ok: false, loi: 'Đang có một bản xuất khác chạy — chờ xong hoặc huỷ nó trước.' };
  const id = crypto.randomUUID();
  const thuMucTam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-xuat-'));
  // Vai tắt (J2, shared/vai.ts) ⇒ ẩn/câm — cùng hàm với xem trước; không vai nào tắt thì giữ nguyên đối tượng.
  phien.set(id, { mucId, duAn: apVai(chuanHoaDuAn(o.duAn)), soKhung, thuMucTam, proc: null, huy: false, ra: null, ...(laNhanXuat(o.nhan) ? { nhan: o.nhan } : {}), ...(laDinhDangTieng(o.chiTieng) ? { chiTieng: o.chiTieng } : {}) });
  return { ok: true, phien: id };
}

const tenKhung = (i: number) => `k${String(i).padStart(5, '0')}.png`;

export async function xuatKhung(id: unknown, chiSo: unknown, png: unknown): Promise<KetQuaThaoTac> {
  const p = typeof id === 'string' ? phien.get(id) : undefined;
  if (!p || p.proc) return { ok: false, loi: 'Phiên xuất không tồn tại.' };
  if (typeof chiSo !== 'number' || !Number.isInteger(chiSo) || chiSo < 0 || chiSo >= p.soKhung) return { ok: false, loi: 'Chỉ số khung sai.' };
  if (!(png instanceof Uint8Array) || png.byteLength > 32 * 1024 * 1024) return { ok: false, loi: 'Khung ảnh không hợp lệ.' };
  const b = Buffer.from(png.buffer, png.byteOffset, png.byteLength);
  if (!b.subarray(0, 8).equals(PNG)) return { ok: false, loi: 'Khung ảnh không phải PNG.' };
  await fsp.writeFile(path.join(p.thuMucTam, tenKhung(chiSo)), b);
  return { ok: true };
}

const tenAnhCanh = (ben: 'a' | 'b' | 'g', k: number) => `${ben}${String(k).padStart(4, '0')}.png`;

/**
 * Chuyển cảnh GL, bước 1: lấy khung hai bên mỗi chỗ nối GL đúng như khi vào xfade (một lượt ffmpeg, ảnh PNG RGB).
 * Renderer đọc từng cặp, vẽ shader bằng WebGL, gửi lại bằng `xuatKhungCanh`; `xuatChay` phủ các khung đó lên bản xuất.
 */
export async function xuatCanhGL(goc: string, id: unknown): Promise<{ ok: boolean; loi?: string; canh?: Array<{ i: number; ten: string; so: number; rong: number; cao: number }> }> {
  const p = typeof id === 'string' ? phien.get(id) : undefined;
  if (!p || p.proc) return { ok: false, loi: 'Phiên xuất không tồn tại.' };
  const cb = await chuanBiClip(goc, p);
  if (typeof cb === 'string') return { ok: false, loi: cb };
  const bt = boTriClip(cb.clipXuat);
  const ds = cb.clipXuat.flatMap((c, i) => {
    const g = i > 0 && c.chuyen ? giaiChuyen(c.chuyen.kieu) : null;
    return g?.gl && bt[i].d > 0 ? [{ i, ten: g.gl }] : [];
  });
  p.gl = [];
  if (!ds.length) return { ok: true, canh: [] };
  for (const c of ds) await fsp.mkdir(path.join(p.thuMucTam, `gl${c.i}`), { recursive: true });
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không có ffmpeg.' };
  const args = dungLenhXuat({
    clip: cb.clipXuat, amPhu: [], rong: cb.rong, cao: cb.cao, fps: 30, coTieng: false, dsPhu: null, phuDeMem: [],
    maHoa: 'libx264', chatLuong: p.duAn.xuat.chatLuong, ra: '',
    ...(await (async () => { const m = await khauMauCuaClip(p.duAn, cb.chuoi); return typeof m !== 'string' && m.some((x) => x) ? { mauLop: m } : {}; })()),
    layCanh: ds.map((c) => ({ i: c.i, raA: path.join(p.thuMucTam, `gl${c.i}`, 'a%04d.png'), raB: path.join(p.thuMucTam, `gl${c.i}`, 'b%04d.png') })),
  });
  const kq = await new Promise<{ ma: number | null; loi: string }>((resolve) => {
    const proc = spawn(ff, args, { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    p.proc = proc;
    let loi = '';
    proc.stderr.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-3000); });
    proc.on('close', (code) => { p.proc = null; resolve({ ma: code, loi }); });
    proc.on('error', (e) => { p.proc = null; resolve({ ma: -1, loi: e.message }); });
  });
  if (p.huy) return { ok: false, loi: 'Đã huỷ.' };
  if (kq.ma !== 0) return { ok: false, loi: `ffmpeg lỗi khi lấy khung chuyển cảnh: ${kq.loi.trim().split('\n').slice(-2).join(' | ')}` };
  const ra: Array<{ i: number; ten: string; so: number; rong: number; cao: number }> = [];
  for (const c of ds) {
    const tep = await fsp.readdir(path.join(p.thuMucTam, `gl${c.i}`));
    const so = Math.min(tep.filter((x) => /^a\d{4}\.png$/.test(x)).length, tep.filter((x) => /^b\d{4}\.png$/.test(x)).length);
    if (!so) return { ok: false, loi: `Không lấy được khung cho chuyển cảnh trước clip ${c.i + 1}.` };
    p.gl.push({ i: c.i, ten: c.ten, so });
    ra.push({ ...c, so, rong: cb.rong, cao: cb.cao });
  }
  return { ok: true, canh: ra };
}

/** Đọc một khung hai bên chỗ nối GL (PNG) đã lấy ở `xuatCanhGL`. */
export async function xuatDocCanh(id: unknown, i: unknown, ben: unknown, k: unknown): Promise<Uint8Array | null> {
  const p = typeof id === 'string' ? phien.get(id) : undefined;
  const g = p?.gl?.find((x) => x.i === i);
  if (!p || !g || (ben !== 'a' && ben !== 'b') || typeof k !== 'number' || !Number.isInteger(k) || k < 0 || k >= g.so) return null;
  try { return new Uint8Array(await fsp.readFile(path.join(p.thuMucTam, `gl${g.i}`, tenAnhCanh(ben, k)))); } catch { return null; }
}

/** Nhận một khung chuyển cảnh GL renderer đã vẽ. */
export async function xuatKhungCanh(id: unknown, i: unknown, k: unknown, png: unknown): Promise<KetQuaThaoTac> {
  const p = typeof id === 'string' ? phien.get(id) : undefined;
  const g = p?.gl?.find((x) => x.i === i);
  if (!p || p.proc || !g) return { ok: false, loi: 'Phiên xuất không tồn tại.' };
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 0 || k >= g.so) return { ok: false, loi: 'Chỉ số khung sai.' };
  if (!(png instanceof Uint8Array) || png.byteLength > 32 * 1024 * 1024) return { ok: false, loi: 'Khung ảnh không hợp lệ.' };
  const b = Buffer.from(png.buffer, png.byteOffset, png.byteLength);
  if (!b.subarray(0, 8).equals(PNG)) return { ok: false, loi: 'Khung ảnh không phải PNG.' };
  await fsp.writeFile(path.join(p.thuMucTam, `gl${g.i}`, tenAnhCanh('g', k)), b);
  return { ok: true };
}

export async function xuatHuy(id: unknown): Promise<void> {
  const p = typeof id === 'string' ? phien.get(id) : undefined;
  if (!p) return;
  p.huy = true;
  for (const x of p.phu ?? []) { try { x.kill(); } catch { /* đã thoát */ } }
  if (p.proc) p.proc.kill('SIGKILL');
  else if (!p.phu?.length) await donPhien(id as string);
}

async function donPhien(id: string): Promise<void> {
  const p = phien.get(id);
  if (!p) return;
  phien.delete(id);
  await fsp.rm(p.thuMucTam, { recursive: true, force: true });
  if (p.ra) await fsp.rm(`${p.ra}.part`, { force: true });
}

/** Tên gốc của mục (tên tệp video bỏ nhãn `[VI…]`). */
export function tenGoc(video: string): string {
  return path.basename(video, path.extname(video)).replace(/\s*\[VI[^\]]*\]\s*$/i, '').trim() || 'Video';
}

/** Chuẩn bị clip cho ffmpeg (tệp nguồn, khúc đã kẹp, khung ra, reframe, tốc độ, chuyển cảnh). Chuỗi = lỗi. (Stems J2 dùng lại: `xuatVai.ts`.) */
/** MCVUA — vừa khung của góc multicam khi chọn "giống góc 1": cùng quy tắc với clip góc 1 (`vuaCua` trong chuanBiClip). */
export function vuaGocMulticam(d: DuAn, rN: number, cN: number, tl: number): VuaKhung {
  if (Math.abs(rN / cN - tl) < 0.01) return { kieu: 'gian' };
  return d.xuat.cachVua === 'nen-mo' ? { kieu: 'nen-mo' } : { kieu: 'cat', ...vungCat(rN, cN, tl, d.xuat.reX, d.xuat.reY) };
}

export async function chuanBiClip(goc: string, p: Phien): Promise<string | {
  tepNguon: Map<string, { tep: string; thoiLuong: number; rong: number; cao: number; coAm: boolean }>;
  chuoi: DuAn['chuoi']; tong: number; video: string; rong: number; cao: number; clipXuat: ClipXuat[];
}> {
  // Clip chạy ngược / đóng băng (J7) ⇒ clip phát xuôi trên tệp dựng sẵn — CHUNG tệp với xem trước.
  const j7 = await chuoiXuatJ7(goc, p.mucId, p.duAn);
  if (typeof j7 === 'string') return j7;
  const d = j7.tep.size ? { ...p.duAn, chuoi: j7.chuoi } : p.duAn;
  // Tệp của từng nguồn: '' = video chính (bản theo rãnh âm thanh đã chọn), còn lại = mục thư viện khác.
  const tepNguon = new Map<string, { tep: string; thoiLuong: number; rong: number; cao: number; coAm: boolean; hdr?: 'hlg' | 'pq' | null; maTran?: '601' | '709' }>(j7.tep);
  // Nguồn của dự án GỐC cũng nạp: clip J7 đã đổi sang tệp dựng sẵn, nhưng tên/khung bản xuất vẫn theo video chính ('').
  for (const nguon of new Set([...p.duAn.chuoi.map((c) => c.nguon), ...d.chuoi.map((c) => c.nguon)])) {
    if (tepNguon.has(nguon)) continue;
    const muc = nguon || p.mucId;
    const ban = nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
    const tep = await tepVideoCua(goc, muc, ban) ?? await tepVideoCua(goc, muc, ban === 'vi' ? 'viGoc' : 'vi');
    if (!tep) return (nguon ? `Không tìm thấy video của clip "${nguon}" (đã xoá khỏi thư viện?).` : 'Không tìm thấy tệp video của mục này.');
    const dt = await doTep(tep);
    if (!dt.thoiLuong) return (`Không đọc được video ${path.basename(tep)} (ffmpeg không mở được tệp).`);
    tepNguon.set(nguon, { tep, thoiLuong: dt.thoiLuong, rong: dt.rong ?? 1920, cao: dt.cao ?? 1080, coAm: dt.coAm !== false, hdr: dt.hdr ?? null, maTran: dt.maTran });
  }
  // Kẹp khúc của từng clip theo độ dài thật của nguồn (dự án v1 "tới hết" mang mốc rất lớn).
  const chuoi = d.chuoi.flatMap((c) => {
    const n = tepNguon.get(c.nguon)!;
    const b = Math.min(c.b, n.thoiLuong);
    return b - c.a >= 0.05 ? [{ ...c, b }] : [];
  });
  if (!chuoi.length) return ('Không còn đoạn nào để xuất — rãnh video chính đang trống.');
  const tong = tongDaiChuoi(chuoi);
  const chinh = tepNguon.get('') ?? [...tepNguon.values()][0];
  const video = chinh.tep;

  const { rong, cao } = kichThuocXuat(d.xuat.chatLuong, d.xuat.khung, chinh.rong, chinh.cao);
  const tl = tiLeKhung(d.xuat.khung, chinh.rong, chinh.cao);
  const vuaCua = (rN: number, cN: number): VuaKhung => {
    if (Math.abs(rN / cN - tl) < 0.01) return { kieu: 'gian' };
    return d.xuat.cachVua === 'nen-mo' ? { kieu: 'nen-mo' } : { kieu: 'cat', ...vungCat(rN, cN, tl, d.xuat.reX, d.xuat.reY) };
  };
  /** Reframe theo người: vệt tâm chuẩn ⇒ góc trên-trái vùng cắt (px, chẵn, kẹp trong khung nguồn). */
  const vuaTheo = (v: VuaKhung, theo: Array<[number, number, number]> | undefined, rN: number, cN: number): VuaKhung => {
    if (v.kieu !== 'cat' || !theo?.length) return v;
    const chan = (x: number) => Math.floor(x / 2) * 2;
    return {
      ...v,
      theo: theo.map(([t, cx, cy]) => ({
        t,
        x: chan(Math.min(rN - v.rong, Math.max(0, cx * rN - v.rong / 2))),
        y: chan(Math.min(cN - v.cao, Math.max(0, cy * cN - v.cao / 2))),
      })),
    };
  };
  const clipXuat: ClipXuat[] = [];
  for (const c of chuoi) {
    const nGoc = tepNguon.get(c.nguon)!;
    // K3 — clip có tệp SIÊU NÉT đã dựng (cùng trục thời gian, hình ×2, tiếng chép nguyên) ⇒ đọc tệp đó; chưa dựng thì đọc nguồn.
    const sn = await tepSieuNetCua(nGoc.tep, c);
    const n = sn ? { ...nGoc, tep: sn.tep, rong: sn.rong, cao: sn.cao, hdr: null, maTran: '709' as const } : nGoc; // tệp siêu nét đã là 709
    const netLoc = locNet(c.net, !!sn);
    let tepAm: string | undefined;
    if (c.amNguon) {
      const t = await ketQuaTach(nGoc.tep);
      if (!t) return ('Có clip dùng tiếng đã tách (giọng/nhạc) nhưng chưa tách xong — đợi việc tách hoặc đổi lại “Tiếng gốc”.');
      tepAm = c.amNguon === 'giong' ? t.giong : t.nhac;
    }
    // Tiếng thay (I4 — đồng bộ theo sóng âm): tiếng clip lấy từ mục mic rời theo t_mic = lech + toc · t.
    const tt = !tepAm ? d.tiengThay?.find((x) => x.nguon === c.nguon) : undefined;
    if (tt) {
      tepAm = await tepVideoCua(goc, tt.muc || p.mucId, 'vi') ?? await tepVideoCua(goc, tt.muc || p.mucId, 'viGoc') ?? undefined;
      if (!tepAm) return (`Không tìm thấy tệp tiếng thay "${tt.muc}" (đã xoá khỏi thư viện?) — bỏ thay tiếng hoặc nhập lại tệp mic.`);
    }
    clipXuat.push({
      tep: n.tep, a: c.a, b: c.b, coAm: n.coAm, amLuong: c.tat ? 0 : d.amThanh.amLuong * c.amLuong, vua: c.tuZoom ? vuaCua(n.rong, n.cao) : vuaTheo(vuaCua(n.rong, n.cao), c.theo, n.rong, n.cao),
      thoiLuongNguon: n.thoiLuong,
      ...(n.hdr ? { hdr: n.hdr } : {}),
      ...(n.maTran === '601' ? { maTran: n.maTran } : {}),
      ...(c.kfAm ? { kfAm: c.kfAm } : {}),
      ...(tepAm ? { tepAm } : {}),
      ...(tt ? { amLech: tt.lech, amToc: tt.toc } : {}),
      ...(coDoiToc(c) || c.tiengToc ? { buoc: buocToc(c) } : {}),
      ...(c.chuyen ? { chuyen: c.chuyen } : {}),
      ...(c.chuyenDong ? { chuyenDong: c.chuyenDong } : {}),
      ...(c.onDinh ? { onDinh: true } : {}),
      ...(c.noiSuy ? { noiSuy: true } : {}),
      ...(netLoc ? { net: netLoc } : {}),
      ...zoomRaKhung(c.tuZoom, vuaCua(n.rong, n.cao), n.rong, n.cao),
    });
  }
  return { tepNguon, chuoi, tong, video, rong, cao, clipXuat };
}

export async function xuatChay(
  goc: string,
  id: unknown,
  doanVao: unknown,
  bao: (t: TienDoXuat) => void,
  doanSauVao: unknown = [],
  tangHoaVao: unknown = [],
  chonMaHoa: unknown = 'tu-dong',
  matNaVao: unknown = null,
): Promise<KetQuaThaoTac> {
  const p = typeof id === 'string' ? phien.get(id) : undefined;
  if (!p || p.proc) return { ok: false, loi: 'Phiên xuất không tồn tại.' };
  const ma = id as string;
  const d = p.duAn;
  const huyVoi = async (loi: string): Promise<KetQuaThaoTac> => { await donPhien(ma); return { ok: false, loi }; };
  const cb = await chuanBiClip(goc, p);
  if (typeof cb === 'string') return huyVoi(cb);
  const { tepNguon, chuoi, tong, video, rong, cao, clipXuat } = cb;

  // Danh sách khung phủ: phải phủ đúng [0, tổng độ dài bản dựng]. Hai tầng: thường (trên cùng) và SAU người.
  const docDs = async (vao: unknown, ten: string): Promise<string | null | false> => {
    const ds = Array.isArray(vao) ? vao.slice(0, 100_000) : [];
    if (!ds.length) return null;
    const ok = ds.every((x) => x && typeof x === 'object' && Number.isInteger(x.k) && x.k >= 0 && x.k < p.soKhung && typeof x.dai === 'number' && x.dai > 0 && Number.isFinite(x.dai));
    const co = ds.reduce((s2: number, x: { dai: number }) => s2 + (ok ? x.dai : 0), 0);
    if (!ok || Math.abs(co - tong) > 0.05) return false;
    const f = path.join(p.thuMucTam, ten);
    await fsp.writeFile(f, vietDsPhu((ds as Array<{ k: number; dai: number }>).map((x) => ({ tep: path.join(p.thuMucTam, tenKhung(x.k)), dai: x.dai }))));
    return f;
  };
  let dsPhu: string | null = null;
  let dsPhuSau: string | null = null;
  const tangHoa: Array<{ ds: string; che: string }> = [];
  if (p.soKhung > 0) {
    for (let i = 0; i < p.soKhung; i += 1) {
      if (!fs.existsSync(path.join(p.thuMucTam, tenKhung(i)))) return huyVoi(`Thiếu khung ảnh phủ số ${i}.`);
    }
    const a = await docDs(doanVao, 'phu.txt');
    const b = await docDs(doanSauVao, 'phu-sau.txt');
    const hoaVao = Array.isArray(tangHoaVao) ? tangHoaVao.slice(0, 9) : [];
    for (let j = 0; j < hoaVao.length; j += 1) {
      const h = hoaVao[j] as { che?: unknown; doan?: unknown };
      const ff = typeof h?.che === 'string' && h.che in HOA_TRON ? HOA_TRON[h.che as HoaTron].ff : null;
      const f = ff ? await docDs(h.doan, `phu-hoa-${j}.txt`) : false;
      if (!ff || !f) return huyVoi('Danh sách khung phủ hoà trộn không hợp lệ.');
      tangHoa.push({ ds: f, che: ff });
    }
    if (a === false || b === false || (a === null && b === null && !tangHoa.length && !matNaVao)) return huyVoi('Danh sách khung phủ không khớp thời lượng bản dựng.');
    dsPhu = a;
    dsPhuSau = b;
  }
  // J3 — mặt nạ clip / video phủ: mỗi luồng là một danh sách khung PNG (mặt nạ ở kênh alpha) phủ đúng [0, tổng].
  const tangMatNa: NonNullable<ThamSoXuat['tangMatNa']> = [];
  const matNaPhu = new Map<string, string>();
  let truocXuat: ThamSoXuat['truoc'];
  let sauCanVision = true;
  if (matNaVao && typeof matNaVao === 'object' && p.soKhung > 0) {
    const mn = matNaVao as { tang?: unknown; truoc?: { doan?: unknown; khoang?: unknown; canVision?: unknown }; phu?: unknown };
    const tang = (Array.isArray(mn.tang) ? mn.tang : []).slice(0, 12) as Array<{ hu?: unknown; doan?: unknown }>;
    for (let j = 0; j < tang.length; j += 1) {
      const f = await docDs(tang[j]?.doan, `mat-na-${j}.txt`);
      if (!f) return huyVoi('Danh sách khung mặt nạ không hợp lệ.');
      tangMatNa.push({ ds: f, hu: chuanHoaHieuUngVung(tang[j].hu) });
    }
    const phu = (Array.isArray(mn.phu) ? mn.phu : []).slice(0, 100) as Array<{ id?: unknown; doan?: unknown }>;
    for (let j = 0; j < phu.length; j += 1) {
      const f = typeof phu[j]?.id === 'string' ? await docDs(phu[j].doan, `mat-na-phu-${j}.txt`) : false;
      if (!f) return huyVoi('Danh sách khung mặt nạ video phủ không hợp lệ.');
      matNaPhu.set(phu[j].id as string, f);
    }
    if (mn.truoc && dsPhuSau) {
      const f = await docDs(mn.truoc.doan, 'mat-na-truoc.txt');
      if (!f) return huyVoi('Danh sách khung mặt nạ roto không hợp lệ.');
      const khoang = (Array.isArray(mn.truoc.khoang) ? mn.truoc.khoang : []).slice(0, 500).filter((x): x is { a: number; b: number } => !!x && typeof x.a === 'number' && typeof x.b === 'number' && Number.isFinite(x.a) && Number.isFinite(x.b) && x.b > x.a);
      truocXuat = { ds: f, dsPhuSau, khoang };
      sauCanVision = mn.truoc.canVision !== false;
    }
  }

  // Phụ đề mềm: phụ đề của từng nguồn ⇒ thời gian dựng.
  const phuDeMem: Array<{ duongDan: string; ngonNgu: string; ten: string }> = [];
  if (d.xuat.kemPhuDeMem) {
    for (const [loai, ngonNgu, ten] of [['vi', 'vie', 'Tiếng Việt'], ['goc', 'und', 'Phụ đề gốc']] as const) {
      const cauCua = new Map<string, CauTg[]>();
      for (const nguon of tepNguon.keys()) {
        const s = await docPhuDe(goc, nguon || p.mucId, loai).catch(() => null);
        if (s) cauCua.set(nguon, docSrt(s));
      }
      const cau = cauTheoChuoi(chuoi, (n) => cauCua.get(n));
      if (!cau.length) continue;
      const f = path.join(p.thuMucTam, `${loai}.srt`);
      await fsp.writeFile(f, vietSrt(cau), 'utf8');
      phuDeMem.push({ duongDan: f, ngonNgu, ten });
    }
  }

  // Âm thanh phụ từ kho: tệp phải còn trong kho; khúc vượt cuối bản dựng bị xén.
  const amPhuXuat: AmPhuXuat[] = [];
  { const r = await amPhuKho(d, tong); if (typeof r === 'string') return huyVoi(r); amPhuXuat.push(...r); }
  // Video phủ (B-roll / PiP): tệp của mục nguồn; khúc vượt cuối bản dựng bị xén; có âm lượng ⇒ trộn như âm phụ.
  const videoPhu: NonNullable<ThamSoXuat['videoPhu']> = [];
  const nChinh = tepNguon.get('') ?? [...tepNguon.values()][0];
  const tlChinh = tiLeKhung(d.xuat.khung, nChinh.rong, nChinh.cao);
  // Multicam (J1): đoạn góc 2..4 là video phủ phủ kín khung, nằm DƯỚI video phủ người dùng tự thêm.
  for (const v of [...videoPhuMulticam(d), ...d.videoPhu]) {
    if (v.an || v.batDau >= tong - 0.05) continue;
    const muc = v.nguon || p.mucId;
    const tep = await tepVideoCua(goc, muc, 'vi') ?? await tepVideoCua(goc, muc, 'viGoc');
    if (!tep) return huyVoi(`Không tìm thấy video của video phủ "${v.ten || v.nguon || 'video chính'}".`);
    const dt = await doTep(tep);
    const b = Math.min(v.b, dt.thoiLuong ?? v.b, v.a + (tong - v.batDau));
    if (b - v.a < 0.05) continue;
    // KBMC — góc multicam thay hình một clip có Ken Burns ⇒ bản xuất áp cùng chuyển động lên góc (chỉ số clip trong `chuoi` đã kẹp).
    const iKb = 'clipGoc1' in v ? chuoi.findIndex((c) => c.id === v.clipGoc1) : -1;
    const kb = iKb >= 0 && chuoi[iKb].chuyenDong ? { kb: { kieu: chuoi[iKb].chuyenDong!, clip: iKb } } : {};
    // CHUYENGOC — đánh dấu góc multicam (lớp màu chuyển cảnh phủ lên). MCVUA — "Góc phụ: giống góc 1" ⇒ vừa khung như góc 1.
    const laGoc = 'clipGoc1' in v;
    const vuaGoc = laGoc && d.multicam?.vuaGoc === 'giong-goc-1' && dt.rong && dt.cao ? { vuaGoc: vuaGocMulticam(d, dt.rong, dt.cao, tlChinh) } : {};
    videoPhu.push({ ...kb, ...(laGoc ? { goc: true } : {}), ...vuaGoc, tep, a: v.a, b, batDau: v.batDau, vua: v.vua, x: v.x, y: v.y, rong: v.rong, bo: v.bo, khoaMau: v.khoaMau, ...(v.hinh ? { hinh: v.hinh } : {}), ...(v.vien ? { vien: v.vien } : {}), ...(matNaPhu.has(v.id) ? { matNa: matNaPhu.get(v.id)! } : {}), ...(dt.hdr ? { hdr: dt.hdr } : {}), ...(dt.maTran === '601' ? { maTran: dt.maTran } : {}) });
    if (v.amLuong > 0 && dt.coAm !== false) amPhuXuat.push({ tep, a: v.a, batDau: v.batDau, dai: b - v.a, lapLai: false, heSo: v.amLuong, moVao: 0, moRa: 0, kieu: 'sfx' });
  }
  // Ghi nguồn: mọi mục kho đã dùng (lớp ảnh/lottie/3D, âm thanh phụ, LUT + lớp phủ) — cùng hàm với gói đăng bài.
  const kho = await docKho();
  const ghiNguon = ghiNguonChoDuAn(d, kho.muc).vanBan;
  if (p.chiTieng) {
    // Chỉ tiếng (I6b): cùng clip + âm phụ + xử lý tiếng như bản video; bỏ mọi phần hình.
    const tm = duongDanMuc(goc, p.mucId);
    if (!tm) return huyVoi('Không tìm thấy mục thư viện.');
    return chayXuatTieng({
      p, ma, bao, don: () => donPhien(ma), thuMuc: tm, base: tenGoc(video), tong, clip: clipXuat, amPhu: amPhuXuat, coTieng: d.amThanh.ranh !== 'tat', ghiNguon: ghiNguon || null,
      xuLyAm: xuLyAmCua(d), // J5: cùng dải kênh mixer + LUFS mục tiêu với bản video
    });
  }

  // Chuyển cảnh GL: mọi chỗ nối GL phải có đủ khung renderer đã vẽ (bước xuatCanhGL ⇒ xuatKhungCanh).
  const btGL = boTriClip(clipXuat);
  const canGL = clipXuat.filter((c, i) => i > 0 && c.chuyen && giaiChuyen(c.chuyen.kieu)?.gl && btGL[i].d > 0).length;
  const chuyenGL: Array<{ i: number; mau: string }> = [];
  for (const g of p.gl ?? []) {
    for (let k = 0; k < g.so; k += 1) if (!fs.existsSync(path.join(p.thuMucTam, `gl${g.i}`, tenAnhCanh('g', k)))) return huyVoi(`Chuyển cảnh GL trước clip ${g.i + 1} chưa vẽ đủ khung.`);
    chuyenGL.push({ i: g.i, mau: path.join(p.thuMucTam, `gl${g.i}`, 'g%04d.png') });
  }
  if (chuyenGL.length !== canGL) return huyVoi('Chuyển cảnh GL chưa được vẽ — mở lại hộp Xuất rồi thử lại.');
  // Màu toàn bài: LUT + lớp phủ là tệp trong kho (phải còn trên máy).
  let mauXuat: { m: typeof d.mau; lut: string | null; lopPhu: string | null } | undefined;
  if (!laMauMacDinh(d.mau)) {
    const lut = d.mau.lut ? await tepTrongKho(d.mau.lut) : null;
    if (d.mau.lut && !lut) return huyVoi(`Không tìm thấy bộ màu "${d.mau.lutTen || d.mau.lut}" trong kho CT Studio.`);
    const lopPhu = d.mau.lopPhu ? await tepTrongKho(d.mau.lopPhu.tep) : null;
    if (d.mau.lopPhu && !lopPhu) return huyVoi(`Không tìm thấy lớp phủ "${d.mau.lopPhu.ten}" trong kho CT Studio.`);
    mauXuat = { m: d.mau, lut, lopPhu };
  }
  const lookXuat = await lookCuaClip(chuoi.map((c) => c.look ?? d.look));
  if (typeof lookXuat === 'string') return huyVoi(lookXuat);
  const mauLopXuat = await khauMauCuaClip(d, chuoi); // J6: lớp chỉnh màu (clip rồi dự án) ⇒ khâu .cube + mặt nạ
  if (typeof mauLopXuat === 'string') return huyVoi(mauLopXuat);
  const mocNhip = d.danhDau.filter((x) => (d.hieuUngNhip.theo === 'beat' ? x.loai === 'beat' || x.loai === 'downbeat' : x.loai === 'downbeat')).map((x) => x.t).filter((x) => x < tong).sort((a, b) => a - b);
  const thuMuc = duongDanMuc(goc, p.mucId);
  if (!thuMuc) return huyVoi('Không tìm thấy mục thư viện.');
  const coSan = new Set(await fsp.readdir(thuMuc));
  const base = tenGoc(video);
  const nhan = p.nhan ?? 'chỉnh sửa';
  let ten = `${base} [${nhan}].mp4`;
  for (let i = 2; coSan.has(ten) || coSan.has(`${ten}.part`); i += 1) ten = `${base} [${nhan} ${i}].mp4`;
  const ra = path.join(thuMuc, ten);
  p.ra = ra;

  // Chuỗi bộ mã hoá sẽ thử theo lựa chọn ở hộp Xuất (tự động / phần mềm / HEVC); bộ sau là đường lùi của bộ trước.
  const dsMa = thuTuMaHoa(chonMaHoa === 'phan-mem' || chonMaHoa === 'hevc' ? chonMaHoa : 'tu-dong', await dsMaHoaXuat());
  if (!dsMa.length) { await donPhien(ma); return { ok: false, loi: 'ffmpeg trên máy này không có bộ mã hoá H.264 (videotoolbox / libx264).' }; }
  /** Chạy lần lượt các bộ mã hoá cho tới khi một bộ xong. Bộ phần cứng hỏng ở BẤT KỲ lúc nào (không chỉ giây đầu) ⇒ dựng lại bằng bộ kế. */
  const chayLui = async (tepDo: string): Promise<{ ma: number | null; loi: string; daLam: number }> => {
    let kq = { ma: -1 as number | null, loi: '', daLam: 0 };
    for (let i = 0; i < dsMa.length; i += 1) {
      if (i > 0) {
        await fsp.rm(tepDo, { force: true });
        console.warn(`[xuat] ${dsMa[i - 1]} lỗi ở giây ${kq.daLam.toFixed(1)} (mã ${kq.ma}) ⇒ dựng lại bằng ${dsMa[i]}: ${kq.loi.trim().split('\n').slice(-1)[0] ?? ''}`);
      }
      kq = await chay(dsMa[i]);
      if (kq.ma === 0 || p.huy) break;
    }
    return kq;
  };

  // Tách người (chữ sau người / xoá phông): lượt 1 dựng hình nền, rồi Vision làm mặt nạ, lượt 2 ghép.
  const dauClip = batDauClip(chuoi);
  const xoaPhong = chuoi.flatMap((c, i) => (c.xoaPhong ? [{ a: dauClip[i], b: dauClip[i] + daiDung(c), kieu: c.xoaPhong }] : []));
  // J3 — lớp "sau người" chỉ nằm trên clip đã có vật roto "trước" thì khỏi chạy Vision (một lượt dựng).
  const canTach = (!!dsPhuSau && sauCanVision) || xoaPhong.length > 0;
  const nenTam = path.join(p.thuMucTam, 'nen.mp4');
  const matTam = path.join(p.thuMucTam, 'mat.mkv');
  let them: Partial<ThamSoXuat> = {};
  let khoang: [number, number] = [0, 99];
  let giaiHien: TienDoXuat['giai'] = 'ma-hoa';

  // J5 — dự án có mixer ⇒ bản xuất tách thêm từng kênh (sau dải kênh) + bản trộn cuối ra WAV tạm để đo ebur128 rồi ghi do-am.json.
  const tachKenh = mixerCoTacDung(d.amThanh.mixer) ? Object.fromEntries((['giong', 'nhac', 'sfx', 'master'] as const).map((k) => [k, path.join(p.thuMucTam, `kenh-${k}.wav`)])) as Record<TenKenhDo, string> : null;
  const rb = await coRubberband();
  const chay = (maHoa: MaHoaXuat) => new Promise<{ ma: number | null; loi: string; daLam: number }>((resolve) => {
    void layFfmpeg().then((ff) => {
      const args = dungLenhXuat({
        ...(rb ? { rubberband: true } : {}),
        clip: clipXuat, amPhu: amPhuXuat, rong, cao, fps: 30, coTieng: d.amThanh.ranh !== 'tat', dsPhu, phuDeMem,
        maHoa, vtQ: process.platform === 'darwin' && process.arch === 'arm64', chatLuong: d.xuat.chatLuong, ra: `${ra}.part`,
        xuLyAm: xuLyAmCua(d),
        ...(tachKenh ? { tachKenh } : {}),
        ...(mauXuat ? { mau: mauXuat } : {}),
        ...(lookXuat.some((x) => x) ? { look: lookXuat } : {}),
        ...(mauLopXuat.some((x) => x) ? { mauLop: mauLopXuat } : {}),
        ...(coHieuUngNhip(d.hieuUngNhip) && mocNhip.length ? { nhip: { n: d.hieuUngNhip, moc: mocNhip } } : {}),
        ...(cuCuaDuAn(d).length ? { cu: cuCuaDuAn(d).filter((x) => x.t < tong) } : {}),
        ...(d.hieuUngNhip.nhoe ? { nhoe: { manh: d.hieuUngNhip.nhoe, khoang: d.hieuUngNhip.nhoeTatCa ? null : khoangNhoe({ ...d, chuoi }) } } : {}),
        ...(tangHoa.length ? { tangHoa } : {}),
        ...(chuyenGL.length ? { chuyenGL } : {}),
        ...(videoPhu.length ? { videoPhu } : {}),
        ...(tangMatNa.length ? { tangMatNa } : {}),
        ...(truocXuat ? { truoc: truocXuat } : {}),
        ...them,
      });
      const proc = spawn(ff!, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      p.proc = proc;
      let loi = '';
      let daLam = 0;
      let du = '';
      proc.stdout.on('data', (c: Buffer) => {
        du += c.toString();
        const dong = du.split('\n');
        du = dong.pop() ?? '';
        for (const x of dong) {
          const t = docTienDo(x);
          if (t !== null) {
            daLam = Math.min(tong, t);
            // Móc THỬ đường lùi (chỉ khi đặt biến môi trường): giết bộ mã hoá phần cứng ở giây N để kiểm việc dựng lại bằng bộ kế.
            if (GIAY_THU_HONG !== null && maHoa !== 'libx264' && daLam >= GIAY_THU_HONG) proc.kill('SIGKILL');
            bao({ phien: ma, giai: giaiHien, phanTram: Math.min(99, Math.round(khoang[0] + (daLam / tong) * (khoang[1] - khoang[0]))), daLam, tong, maHoa });
          }
        }
      });
      proc.stderr.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-4000); });
      proc.on('close', (code) => { p.proc = null; resolve({ ma: code, loi, daLam }); });
      proc.on('error', (e) => { p.proc = null; resolve({ ma: -1, loi: e.message, daLam }); });
    });
  });

  void (async () => {
    try {
      if (canTach) {
        giaiHien = 'nen';
        khoang = [0, 30];
        them = { chiHinh: true, ra: nenTam, dsPhu: null, phuDeMem: [], amPhu: [], tangHoa: [] };
        bao({ phien: ma, giai: 'nen', phanTram: 0, daLam: 0, tong, maHoa: dsMa[0] });
        const k1 = await chayLui(nenTam);
        if (p.huy) { bao({ phien: ma, giai: 'huy', phanTram: 0, daLam: 0, tong }); await donPhien(ma); return; }
        if (k1.ma !== 0) throw new Error(`ffmpeg lỗi khi dựng hình nền (mã ${k1.ma}): ${k1.loi.trim().split('\n').slice(-2).join(' | ')}`);
        bao({ phien: ma, giai: 'tach-nguoi', phanTram: 30, daLam: 0, tong });
        const km = await matNguoiVideo(nenTam, matTam, rong, cao, 30, tong,
          (x) => bao({ phien: ma, giai: 'tach-nguoi', phanTram: Math.round(30 + (x / tong) * 30), daLam: x, tong }),
          { huy: () => p.huy, giu: (pr) => { p.phu = [...(p.phu ?? []), pr]; } },
          // MATNGUOI047: mốc nối clip ⇒ ô cắt cảnh, bộ bám người chính chọn lại đúng khung đó (không đoán sau 1/3 s).
          dauClip.slice(1).map((s) => oDauClip(s, 30)));
        if (p.huy) { bao({ phien: ma, giai: 'huy', phanTram: 0, daLam: 0, tong }); await donPhien(ma); return; }
        if (!km.ok) throw new Error(km.loi ?? 'Tách người lỗi.');
        giaiHien = 'ma-hoa';
        khoang = [60, 99];
        them = { nenSan: nenTam, tachNguoi: { mat: matTam, dsPhuSau, xoaPhong } };
      }
      bao({ phien: ma, giai: 'ma-hoa', phanTram: khoang[0], daLam: 0, tong, maHoa: dsMa[0] });
      // VideoToolbox có thể từ chối ngay (máy ảo, phiên không có GPU) HOẶC chết giữa chừng ⇒ dựng lại bằng bộ kế trong chuỗi.
      const kq = await chayLui(`${ra}.part`);
      if (p.huy) { bao({ phien: ma, giai: 'huy', phanTram: 0, daLam: 0, tong }); await donPhien(ma); return; }
      if (kq.ma !== 0) {
        const dongLoi = kq.loi.trim().split('\n').slice(-3).join(' | ');
        bao({ phien: ma, giai: 'loi', phanTram: 0, daLam: kq.daLam, tong, loi: `ffmpeg lỗi (mã ${kq.ma}): ${dongLoi}` });
        await donPhien(ma);
        return;
      }
      await fsp.rename(`${ra}.part`, ra);
      if (tachKenh) await ghiDoAm(thuMuc, { ...(await doCacKenh(tachKenh, d.amThanh.chuanHoa ? d.amThanh.mixer?.master.lufs ?? -14 : null)), tep: path.basename(ra) }).catch(() => undefined);
      if (d.anhBia.bat) {
        bao({ phien: ma, giai: 'anh-bia', phanTram: 99, daLam: tong, tong });
        await ganAnhBia(ra, Math.min(d.anhBia.t, Math.max(0, tong - 0.1)), p.thuMucTam);
      }
      if (ghiNguon) await fsp.writeFile(ra.replace(/\.mp4$/i, ' — ghi nguồn.txt'), ghiNguon, 'utf8').catch(() => undefined);
      p.ra = null; // đã thành tệp thật — dọn phiên không được xoá
      bao({ phien: ma, giai: 'xong', phanTram: 100, daLam: tong, tong, tep: path.basename(ra), ...(ghiNguon ? { ghiNguon } : {}) });
      await donPhien(ma);
    } catch (e) {
      bao({ phien: ma, giai: 'loi', phanTram: 0, daLam: 0, tong, loi: (e as Error).message });
      await donPhien(ma);
    }
  })();
  return { ok: true };
}

/** Xử lý tiếng của bản xuất theo dự án — MỘT chỗ cho bản video, bản chỉ tiếng, stems và phép đo (J5: kèm mixer + LUFS mục tiêu của master). */
export function xuLyAmCua(d: DuAn): NonNullable<ThamSoXuat['xuLyAm']> {
  const am = d.amThanh;
  return {
    khuNhieu: am.khuNhieu, giamNhacKhiNoi: am.giamNhacKhiNoi, lufs: am.chuanHoa ? am.mixer?.master.lufs ?? -14 : null, lamRoGiong: !!am.lamRoGiong,
    ...(am.lamSach ? { lamSach: am.lamSach } : {}),
    ...(am.mixer ? { mixer: am.mixer } : {}),
  };
}

/** Âm thanh phụ từ kho ⇒ tham số xuất: tệp phải còn trong kho; khúc vượt cuối bản dựng bị xén. Chuỗi = lỗi. */
async function amPhuKho(d: DuAn, tong: number): Promise<AmPhuXuat[] | string> {
  const ra: AmPhuXuat[] = [];
  for (const m of d.amPhu) {
    const dai = Math.min(m.ketThuc, tong) - m.batDau;
    if (dai < 0.05 || m.amLuong <= 0) continue;
    const tep = await tepTrongKho(m.tep);
    if (!tep) return `Không tìm thấy "${m.ten || m.tep}" trong kho CT Studio (~/Documents/ct-studio-kho) — kho đã đổi hoặc chưa có trên máy này.`;
    ra.push({ tep, a: m.a, batDau: m.batDau, dai, lapLai: m.lapLai, heSo: heSoChuanHoa(m.lufs) * m.amLuong, moVao: m.moVao, moRa: m.moRa, kieu: m.kieu, ...(kfHieuLuc(m) ? { kfAm: kfHieuLuc(m) } : {}) });
  }
  return ra;
}

/**
 * J5 — công cụ `do_am`: dựng RIÊNG PHẦN TIẾNG của dự án `v` (cùng `dungLenhXuat`, cùng dải kênh / ducking / chuẩn hoá / chặn đỉnh
 * như bản xuất; hình thay bằng một nền đen 64×36 dựng sẵn nên không giải mã video) rồi đo ebur128 từng kênh sau dải kênh +
 * bản trộn cuối. `buoc` > 0 ⇒ kèm độ to tức thời mỗi `buoc` giây. Kèm số đo của bản xuất gần nhất (do-am.json) nếu có.
 */
export async function doAmDuAn(goc: string, mucId: string, v: unknown, buoc: unknown = 0): Promise<{ ok: boolean; loi?: string; do?: KetQuaDoAm; banXuat?: KetQuaDoAm | null; tong?: number }> {
  const thuMuc = duongDanMuc(goc, mucId);
  const ff = await layFfmpeg();
  if (!thuMuc || !ff) return { ok: false, loi: !thuMuc ? 'Không tìm thấy mục thư viện.' : 'Máy này không có ffmpeg.' };
  const d = chuanHoaDuAn(v);
  const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-do-am-'));
  try {
    const cb = await chuanBiClip(goc, { mucId, duAn: d, soKhung: 0, thuMucTam: tam, proc: null, huy: false, ra: null });
    if (typeof cb === 'string') return { ok: false, loi: cb };
    const amPhu = await amPhuKho(d, cb.tong);
    if (typeof amPhu === 'string') return { ok: false, loi: amPhu };
    // Tiếng của video phủ (B-roll / góc máy) trộn như hiệu ứng — cùng quy tắc với xuatChay.
    for (const vp of [...videoPhuMulticam(d), ...d.videoPhu]) {
      if (vp.an || vp.amLuong <= 0 || vp.batDau >= cb.tong - 0.05) continue;
      const tep = await tepVideoCua(goc, vp.nguon || mucId, 'vi') ?? await tepVideoCua(goc, vp.nguon || mucId, 'viGoc');
      if (!tep) continue;
      const dt = await doTep(tep);
      const b = Math.min(vp.b, dt.thoiLuong ?? vp.b, vp.a + (cb.tong - vp.batDau));
      if (b - vp.a >= 0.05 && dt.coAm !== false) amPhu.push({ tep, a: vp.a, batDau: vp.batDau, dai: b - vp.a, lapLai: false, heSo: vp.amLuong, moVao: 0, moRa: 0, kieu: 'sfx' });
    }
    const coTieng = d.amThanh.ranh !== 'tat';
    if (!coTieng && !amPhu.length) return { ok: false, loi: 'Bản dựng không có tiếng (rãnh âm thanh đang tắt, không nhạc nền) — không có gì để đo.' };
    const nen = path.join(tam, 'nen.mp4');
    const rn = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=64x36:r=30:d=${Math.ceil(cb.tong + 1)}`, '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', nen], 120_000);
    if (rn.ma !== 0) return { ok: false, loi: `Không dựng được nền đo: ${rn.loi.trim().split('\n').slice(-1)[0]}` };
    const tach = Object.fromEntries((['giong', 'nhac', 'sfx', 'master'] as const).map((k) => [k, path.join(tam, `kenh-${k}.wav`)])) as Record<TenKenhDo, string>;
    const args = dungLenhXuat({
      clip: cb.clipXuat.map((c) => ({ tep: c.tep, a: c.a, b: c.b, coAm: c.coAm, amLuong: c.amLuong, vua: { kieu: 'gian' as const }, ...(c.tepAm ? { tepAm: c.tepAm } : {}), ...(c.amLech !== undefined ? { amLech: c.amLech } : {}), ...(c.amToc !== undefined ? { amToc: c.amToc } : {}), ...(c.buoc ? { buoc: c.buoc } : {}), ...(c.kfAm ? { kfAm: c.kfAm } : {}) })),
      amPhu, rong: 64, cao: 36, fps: 30, coTieng, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: path.join(tam, 'ra.mp4'),
      xuLyAm: xuLyAmCua(d), nenSan: nen, tachKenh: tach,
    });
    const r = await chayFfmpeg(args, 30 * 60_000);
    if (r.ma !== 0) return { ok: false, loi: `ffmpeg lỗi khi dựng tiếng để đo: ${r.loi.trim().split('\n').slice(-2).join(' | ')}` };
    const kq = await doCacKenh(tach, d.amThanh.chuanHoa ? d.amThanh.mixer?.master.lufs ?? -14 : null, typeof buoc === 'number' && buoc > 0 ? Math.max(0.1, Math.min(10, buoc)) : 0);
    // Đo đối chiếu bằng máy: CTLT_GIU_DO_AM=<thư mục> ⇒ giữ lại WAV từng kênh (bình thường xoá cùng thư mục tạm).
    const giu = process.env.CTLT_GIU_DO_AM;
    if (giu) for (const k of Object.keys(tach) as TenKenhDo[]) await fsp.copyFile(tach[k], path.join(giu, `kenh-${k}.wav`)).catch(() => undefined);
    return { ok: true, do: kq, banXuat: await docDoAm(thuMuc), tong: Math.round(cb.tong * 100) / 100 };
  } finally {
    await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Ảnh bìa: chụp khung ở mốc `t` của bản xuất ⇒ `<tên>.jpg` cạnh video + nhúng vào mp4 (attached_pic). */
async function ganAnhBia(ra: string, t: number, tam: string): Promise<void> {
  const jpg = ra.replace(/\.mp4$/i, '.jpg');
  const r1 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-ss', String(Math.max(0, t)), '-i', ra, '-frames:v', '1', '-q:v', '2', jpg], 60_000);
  if (r1.ma !== 0 || !fs.existsSync(jpg)) return;
  const tamMp4 = path.join(tam, 'bia.mp4');
  const r2 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-i', ra, '-i', jpg, '-map', '0', '-map', '1', '-c', 'copy', '-c:v:1', 'mjpeg', '-disposition:v:1', 'attached_pic', '-movflags', '+faststart', '-f', 'mp4', tamMp4], 300_000);
  if (r2.ma === 0 && fs.existsSync(tamMp4)) await fsp.copyFile(tamMp4, ra);
}

/** Look hiệu lực từng clip (K1) ⇒ LUT tuyệt đối trong kho; thiếu LUT ⇒ chuỗi lỗi. */
export async function lookCuaClip(ds: Array<Look | undefined>): Promise<Array<{ look: Look; lut: string | null } | null> | string> {
  const ra: Array<{ look: Look; lut: string | null } | null> = [];
  for (const l of ds) {
    if (!lookCoTacDung(l)) { ra.push(null); continue; }
    const lut = l.lut ? await tepTrongKho(l.lut) : null;
    if (l.lut && !lut) return `Không tìm thấy LUT của look "${l.lutTen || l.lut}" trong kho CT Studio.`;
    ra.push({ look: l, lut });
  }
  return ra;
}

/**
 * "Xem khung màu thật": dựng đúng MỘT khung ở giây dựng T với chuỗi màu của bản xuất (LUT kho, chỉnh màu, tối viền,
 * hạt, lớp phủ) — để xem LUT mà CSS không mô phỏng được. Trả data URL JPEG cỡ khung ra (cạnh ngắn 540).
 */
export async function khungMauThat(goc: string, mucId: string, v: unknown, T: unknown, cheDo: 'mau' | 'nguoi' = 'mau'): Promise<{ ok: boolean; loi?: string; url?: string }> {
  if (typeof T !== 'number' || !Number.isFinite(T)) return { ok: false, loi: 'Thiếu giây.' };
  const d0an = chuanHoaDuAn(v);
  // KHUNG047 — clip ngược / đóng băng ⇒ clip phát xuôi trên tệp J7 (đúng tệp bản xuất đọc) để mô hình khung áp được.
  const d = { ...d0an, chuoi: chuoiTinhKhung(d0an.chuoi, (n) => (n === '' && d0an.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi')) };
  const vt0 = viTriTrongChuoi(d.chuoi, T);
  if (!vt0) return { ok: false, loi: 'Bản dựng trống.' };
  // KHUNG043 — clip + ô khung trên lưới của cả bài (clip 2+ của chuỗi nối thẳng, tốc độ không đổi); sát mép clip bản xuất có
  // thể đang hiện clip kề ⇒ dựng khung của clip đó (reframe / zoom / màu của nó, ở giây nguồn giữa ô).
  const kx = khungXuatO(d.chuoi, T);
  const kxKe = kx && kx.i !== vt0.i ? d.chuoi[kx.i] : null;
  const vt = kx && kxKe ? { i: kx.i, tn: kx.v !== null ? Math.min(kxKe.b, kxKe.a + ((kx.m + 0.5) * kx.v) / 30) : nguonTai(kxKe, Math.min(daiDung(kxKe), (kx.m + 0.5) / 30)) } : vt0;
  const c = d.chuoi[vt.i];
  const tep = await tepCuaClip(goc, mucId, c, d.amThanh.ranh);
  if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
  const dt = await doTep(tep);
  const ban = c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const chinhTep = await tepVideoCua(goc, mucId, ban) ?? tep;
  const chinh = chinhTep === tep ? dt : await doTep(chinhTep);
  const k = kichThuocXuat('720p', d.xuat.khung, chinh.rong ?? 1920, chinh.cao ?? 1080);
  const s = 540 / Math.min(k.rong, k.cao);
  const W = Math.round((k.rong * s) / 2) * 2;
  const H = Math.round((k.cao * s) / 2) * 2;
  const tl = tiLeKhung(d.xuat.khung, chinh.rong ?? 1920, chinh.cao ?? 1080);
  // K3 — tệp siêu nét đã dựng của clip (cỡ ×2) + lọc làm nét / khử nhiễu ở cỡ nguồn: đọc + đặt y như bản xuất.
  const sn = await tepSieuNetCua(tep, c);
  const tepDoc = sn?.tep ?? tep;
  const netLoc = locNet(c.net, !!sn);
  // HDR / ma trận 601 ⇒ YUV 709 ngay đầu vào, như clip của bản xuất (`locVaoNguon`); tệp siêu nét đã là 709.
  const vaoMau = sn ? '' : locVaoNguon(dt);
  const quaVaoMau = (ds: string[]) => (vaoMau ? [`[0:v]${vaoMau}[vmau]`, ...ds.map((x) => x.replace('[0:v]', '[vmau]'))] : ds);
  const rN = sn?.rong ?? dt.rong ?? 1920;
  const cN = sn?.cao ?? dt.cao ?? 1080;
  const vua: VuaKhung = Math.abs(rN / cN - tl) < 0.01 ? { kieu: 'gian' } : d.xuat.cachVua === 'nen-mo' ? { kieu: 'nen-mo' } : { kieu: 'cat', ...vungCat(rN, cN, tl, d.xuat.reX, d.xuat.reY) };
  const tamR = vua.kieu === 'cat' && !c.tuZoom ? tamTai(c.theo ?? [], vt.tn) : null;
  if (vua.kieu === 'cat' && tamR) {
    vua.x = Math.floor(Math.min(rN - vua.rong, Math.max(0, tamR[0] * rN - vua.rong / 2)) / 2) * 2;
    vua.y = Math.floor(Math.min(cN - vua.cao, Math.max(0, tamR[1] * cN - vua.cao / 2)) / 2) * 2;
  }
  // MAU — đọc ĐÚNG khung bản xuất hiện ở giây T (shared/khungXuat.ts): cửa sổ ngắn kết thúc ở mép ô khung 1/30, lấy khung
  // CUỐI. Clip đổi tốc độ / ngược / đóng băng / có chuyển cảnh vào (tay cầm dời gốc lưới) ⇒ giữ `-ss tn` như cũ.
  // LECHKHUNG — lưới khung của bản xuất bắt đầu ở khung nguồn ĐẦU TIÊN sau mốc tua (`n0`), và mép cửa sổ chặn bằng trim
  // (`-t` đo từ khung đầu đọc được ⇒ lọt khung sau mép).
  // KHUNG043 — ô khung lấy trên lưới của cả bài (`khungXuatO`); clip đổi tốc độ KHÔNG ĐỔI: lưới tính từ khung đầu q0, ô dài v/30.
  // KHUNG047 — luồng hình y như bản xuất (đường cong tốc độ, tay cầm chuyển cảnh vào): mốc tua đầu luồng = a − tay cầm.
  const lkx = kx ? luongKhungXuat(d.chuoi, kx, dt.thoiLuong ?? undefined) : null;
  const cs = lkx ? cuaSoKhungXuat(lkx.goc, vt.tn, tuyLuong(lkx, await lechKhungDau(tepDoc, lkx.goc))) : null;
  const docKhung = (dung: boolean) => (dung && cs ? ['-ss', cs.ss.toFixed(6), '-t', cs.dai.toFixed(6)] : ['-ss', String(Math.max(0, vt.tn))]);
  const quaCuaSo = (ds: string[], dung: boolean) => (dung && cs ? [`[0:v]${locCuaSo(cs)}[vcs]`, ...ds.map((x) => x.replace('[0:v]', '[vcs]'))] : ds);
  if (cheDo === 'nguoi') {
    // Người tách khỏi nền ở khung này (PNG trong suốt) — để xem trước chữ SAU người khi dừng.
    const tamRaw = path.join(os.tmpdir(), `ctlt-ng-${process.pid}-${Date.now()}`);
    try {
      const locNg = quaVaoMau([...(netLoc ? [`[0:v]${netLoc}[vnet]`] : []), ...locVua(netLoc ? '[vnet]' : '[0:v]', vua, W, H, '[ra]', sangRgb('bgra'))]);
      // Cửa sổ khung bản xuất: ra vài khung liền ⇒ giữ khung CUỐI; cửa sổ rỗng (nguồn thưa khung) ⇒ lùi về `-ss tn`.
      let khung: Buffer | null = null;
      for (const dung of cs ? [true, false] : [false]) {
        const r1 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', ...docKhung(dung), '-i', tepDoc, '-filter_complex', quaCuaSo(locNg, dung).join(';'), '-map', '[ra]', ...(dung ? ['-fps_mode', 'passthrough'] : ['-frames:v', '1']), '-f', 'rawvideo', '-pix_fmt', 'bgra', `${tamRaw}.bgra`], 30_000);
        const b = r1.ma === 0 ? await fsp.readFile(`${tamRaw}.bgra`).catch(() => null) : null;
        if (b && b.length >= W * H * 4) { khung = b.subarray(b.length - W * H * 4); break; }
      }
      if (!khung) return { ok: false, loi: 'Không trích được khung.' };
      await fsp.writeFile(`${tamRaw}.bgra`, khung);
      const mk = await matNguoiAnh(khung, W, H);
      if (!mk) return { ok: false, loi: 'Không tách được người (chỉ có trên macOS).' };
      await fsp.writeFile(`${tamRaw}.gray`, mk);
      const r2 = await chayFfmpeg(['-hide_banner', '-nostdin', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', `${W}x${H}`, '-i', `${tamRaw}.bgra`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', `${W}x${H}`, '-i', `${tamRaw}.gray`, '-filter_complex', '[1:v]gblur=sigma=1[m];[0:v][m]alphamerge,format=rgba[ra]', '-map', '[ra]', '-frames:v', '1', `${tamRaw}.png`], 30_000);
      if (r2.ma !== 0) return { ok: false, loi: 'Không ghép được mặt nạ.' };
      return { ok: true, url: `data:image/png;base64,${(await fsp.readFile(`${tamRaw}.png`)).toString('base64')}` };
    } finally {
      for (const d2 of ['bgra', 'gray', 'png']) await fsp.rm(`${tamRaw}.${d2}`, { force: true });
    }
  }
  const lut = d.mau.lut ? await tepTrongKho(d.mau.lut) : null;
  const lopPhu = d.mau.lopPhu ? await tepTrongKho(d.mau.lopPhu.tep) : null;
  // Tự zoom (I6b) ở giây này: một khoá tĩnh, cùng bộ lọc với bản xuất.
  const zmT = zoomCuaClip(c, vt.tn);
  const zmLoc = zmT ? locTuZoom(zoomRaKhung([[0, zmT.z, zmT.cx, zmT.cy]], vua, rN, cN).zoom ?? [], W, H) : '';
  // K2 — hiệu ứng nhịp / mốc + phần nhoè của chuyển cảnh ở đúng giây T (cùng bảng xung với bản xuất, quy về cỡ khung này).
  const tyLeHu = Math.min(W, H) / (d.xuat.chatLuong === '720p' ? 720 : 1080);
  const tongHu = tongDaiChuoi(d.chuoi);
  const huTinh = locXungTinh(gopXung(coHieuUngNhip(d.hieuUngNhip) ? d.hieuUngNhip : null, mocNhipCua(d, tongHu), cuCuaDuAn(d)), T, W, H, tyLeHu);
  const dauHu = batDauClip(d.chuoi);
  d.chuoi.forEach((x, i) => {
    const g = i > 0 && x.chuyen ? giaiChuyen(x.chuyen.kieu) : null;
    if (g?.them && g.them !== 'xoay' && g.them !== 'nhieu' && Math.abs(T - dauHu[i]) <= x.chuyen!.dai / 2) huTinh.push(...locThemChuyen(g.them, 0, 1, tyLeHu).map((f) => f.replace(/:enable='[^']*'/, '')));
  });
  const loc = [...locVua('[0:v]', vua, W, H, '[v0]', `${zmLoc ? `${zmLoc},` : ''}${huTinh.length ? `${huTinh.join(',')},` : ''}format=yuv420p`)];
  if (netLoc) { loc[0] = loc[0].replace('[0:v]', '[vnet]'); loc.unshift(`[0:v]${netLoc}[vnet]`); }
  if (vaoMau) loc.splice(0, loc.length, ...quaVaoMau(loc));
  // J6: lớp chỉnh màu của clip ở giây T (cùng khâu với bản xuất), ngay sau khi vừa khung.
  const ml = await khauMauCuaClip(d, [c]);
  if (typeof ml === 'string') return { ok: false, loi: ml };
  if (ml[0]) { loc[loc.length - 1] = loc[loc.length - 1].replace(/\[v0\]$/, '[vq0]'); loc.push(...locMauLop(ml[0], W, H, 30, '[vq0]', '[v0]', '', (cs?.dai ?? 0) + 1 / 30)); } // đủ dài cho cả cửa sổ khung
  if (lopPhu && d.mau.lopPhu) {
    loc.push(...locMau(d.mau, lut, '[v0]', '[m0]'));
    loc.push(`[1:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},format=gbrp[lp]`, `[m0]${sangRgb('gbrp')}[m1]`, `[m1][lp]blend=all_mode=${BLEND_FFMPEG[d.mau.lopPhu.cheDo]}:all_opacity=${d.mau.lopPhu.doMo}[ra]`);
  } else loc.push(...locMau(d.mau, lut, '[v0]', '[ra]'));
  // Look (K1) của clip ở giây T, sau màu toàn bài — cùng hàm với bản xuất. Hạt lấy khung 0 của nguồn nhiễu.
  const lk = await lookCuaClip([c.look ?? d.look]);
  if (typeof lk === 'string') return { ok: false, loi: lk };
  if (lk[0]) {
    const i = loc.length - 1;
    loc[i] = loc[i].replace(/\[ra\]$/, '[rm]');
    loc.push(...locLook(lk[0].look, lk[0].lut, W, H, 30, '[rm]', '[ra]'));
  }
  // Ra RGB theo BT.709 (hệ màu bản xuất) TRƯỚC khi ghi JPEG: để mjpeg tự đổi yuv420p ⇒ yuvj420p thì dữ liệu 709 bị
  // trình duyệt đọc theo 601 của JPEG ⇒ "khung màu thật" lệch ΔE ~1,4 (p95 4,7) so với bản xuất.
  loc[loc.length - 1] = loc[loc.length - 1].replace(/\[ra\]$/, '[rx]');
  loc.push(`[rx]${sangRgb('rgb24')}[ra]`);
  const tam = path.join(os.tmpdir(), `ctlt-mau-${process.pid}-${Date.now()}.jpg`);
  // Cửa sổ khung bản xuất (MAU): `-update 1` ghi đè ⇒ ảnh = khung CUỐI của cửa sổ. `-t` ra chặn lớp phủ video chạy tiếp —
  // phải dư một khung (`-t` = dai thì ffmpeg bỏ khung cuối vì khung đó kéo dài quá mốc); `-fps_mode passthrough` vì ảnh
  // JPEG mặc định đi lưới 25 khung/s.
  const lenh = (dung: boolean) => {
    const a = ['-hide_banner', '-nostdin', '-y', '-v', 'error', ...docKhung(dung), '-i', tepDoc];
    if (lopPhu) a.push('-ss', '0.5', '-i', lopPhu);
    a.push('-filter_complex', quaCuaSo(loc, dung).join(';'), '-map', '[ra]', ...(dung && cs ? ['-t', (cs.dai + 1 / 30).toFixed(6), '-fps_mode', 'passthrough', '-update', '1'] : ['-frames:v', '1']), '-q:v', '3', tam);
    return a;
  };
  let r = await chayFfmpeg(lenh(true), 30_000);
  if (cs && (r.ma !== 0 || !fs.existsSync(tam))) r = await chayFfmpeg(lenh(false), 30_000);
  try {
    if (r.ma !== 0) return { ok: false, loi: `ffmpeg: ${r.loi.trim().split('\n').slice(-1)[0] ?? 'lỗi'}` };
    // ffmpeg trả 0 mà KHÔNG ghi ảnh khi giây tua vượt cuối tệp ⇒ báo lỗi thay vì ném ENOENT qua IPC.
    const anh = await fsp.readFile(tam).catch(() => null);
    if (!anh) return { ok: false, loi: `Không có khung ở giây ${vt.tn.toFixed(2)} (vượt cuối tệp?).` };
    return { ok: true, url: `data:image/jpeg;base64,${anh.toString('base64')}` };
  } finally { await fsp.rm(tam, { force: true }); }
}

/**
 * Bám vật cho một lớp: lấy điểm neo của lớp ở giây bắt đầu, bám vật dưới điểm đó (Vision, trên máy) suốt khúc clip đang
 * chứa nó, rồi trả các khoá vị trí (giây dựng, x/y chuẩn của khung ra) — renderer biến thành keyframe qua lớp lệnh.
 */
export async function bamLop(goc: string, mucId: string, v: unknown, lopId: unknown): Promise<{ ok: boolean; loi?: string; khoa?: Array<{ t: number; x: number; y: number }> }> {
  const d = chuanHoaDuAn(v);
  const l = d.lop.find((x) => x.id === lopId);
  if (!l) return { ok: false, loi: 'Không thấy lớp.' };
  const T0 = l.batDau;
  const vt = viTriTrongChuoi(d.chuoi, T0);
  if (!vt) return { ok: false, loi: 'Bản dựng trống.' };
  const c = d.chuoi[vt.i];
  const toc = c.duongCong ? 1 : c.toc ?? 1;
  const dau = batDauClip(d.chuoi)[vt.i];
  const ban = c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi';
  const tep = await tepVideoCua(goc, c.nguon || mucId, ban) ?? await tepVideoCua(goc, c.nguon || mucId, ban === 'vi' ? 'viGoc' : 'vi');
  if (!tep) return { ok: false, loi: 'Không tìm thấy video.' };
  const dt = await doTep(tep);
  const chinhTep = await tepVideoCua(goc, mucId, ban) ?? tep;
  const chinh = chinhTep === tep ? dt : await doTep(chinhTep);
  const tl = tiLeKhung(d.xuat.khung, chinh.rong ?? 1920, chinh.cao ?? 1080);
  const rN = dt.rong ?? 1920;
  const cN = dt.cao ?? 1080;
  const kieu = Math.abs(rN / cN - tl) < 0.01 ? 'gian' : d.xuat.cachVua === 'nen-mo' ? 'nen-mo' : 'cat';
  const cat = vungCat(rN, cN, tl, d.xuat.reX, d.xuat.reY);
  // Khung ra chuẩn (x, y ∈ 0..1) ⇔ px nguồn, ở giây nguồn tn (vùng cắt có thể chạy theo người).
  const goc0 = (tn: number) => {
    if (kieu !== 'cat') return { x: cat.x, y: cat.y };
    const tm = tamTai(c.theo ?? [], tn);
    return tm ? { x: Math.min(rN - cat.rong, Math.max(0, tm[0] * rN - cat.rong / 2)), y: Math.min(cN - cat.cao, Math.max(0, tm[1] * cN - cat.cao / 2)) } : { x: cat.x, y: cat.y };
  };
  const k = Math.min(tl / rN, 1 / cN);
  const raNguon = (x: number, y: number, tn: number): [number, number] => {
    if (kieu === 'gian') return [x * rN, y * cN];
    if (kieu === 'cat') { const g = goc0(tn); return [g.x + x * cat.rong, g.y + y * cat.cao]; }
    return [(x * tl - (tl - rN * k) / 2) / k, (y - (1 - cN * k) / 2) / k];
  };
  const nguonRa = (px: number, py: number, tn: number): [number, number] => {
    if (kieu === 'gian') return [px / rN, py / cN];
    if (kieu === 'cat') { const g = goc0(tn); return [(px - g.x) / cat.rong, (py - g.y) / cat.cao]; }
    return [(px * k + (tl - rN * k) / 2) / tl, py * k + (1 - cN * k) / 2];
  };
  const [px, py] = raNguon(l.x, l.y, vt.tn);
  if (px < 0 || py < 0 || px > rN || py > cN) return { ok: false, loi: 'Điểm neo của lớp nằm ngoài hình video.' };
  const canh = Math.min(rN, cN) * 0.14;
  const vung: [number, number, number, number] = [
    Math.max(0, (px - canh / 2) / rN), Math.max(0, (py - canh / 2) / cN), Math.min(1, canh / rN), Math.min(1, canh / cN),
  ];
  const ketThucNguon = Math.min(c.b, vt.tn + (Math.min(l.ketThuc, dau + daiDung(c)) - T0) * toc);
  if (ketThucNguon - vt.tn < 0.2) return { ok: false, loi: 'Lớp quá ngắn để bám.' };
  const r = await theoDoiVung(tep, vt.tn, ketThucNguon, 'bam', vung);
  if (!r.ok || !r.mau) return { ok: false, loi: r.loi ?? 'Không bám được.' };
  const khoa: Array<{ t: number; x: number; y: number }> = [];
  let mat = 0;
  for (let i = 0; i < r.mau.length; i += 1) {
    const m = r.mau[i];
    if (!m.r || (m.c ?? 1) < 0.3) { mat += 1; if (mat >= 8) break; continue; }
    mat = 0;
    if (i % 3 !== 0 && i !== r.mau.length - 1) continue; // ~5 khoá/giây là đủ mượt
    const [x, y] = nguonRa((m.r[0] + m.r[2] / 2) * rN, (m.r[1] + m.r[3] / 2) * cN, m.t);
    khoa.push({ t: Math.round((dau + (m.t - c.a) / toc) * 1000) / 1000, x: Math.round(x * 1e4) / 1e4, y: Math.round(y * 1e4) / 1e4 });
  }
  if (khoa.length < 2) return { ok: false, loi: 'Vật mất dấu ngay từ đầu — thử đặt lớp lên vật rõ nét hơn.' };
  return { ok: true, khoa };
}
