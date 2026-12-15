/**
 * HÀNG ĐỢI DỰNG ĐÊM (G4) + EX HẰNG NGÀY (G7) — phía main.
 *
 * Thiết kế tiến trình nền: launchd (LaunchAgent `~/Library/LaunchAgents/<nhãn>.plist`) gọi CHÍNH app với cờ
 * `--hang-dem` lúc 1:00 (cấu hình được), bọc `taskpolicy -b` + plist `ProcessType Background` / `LowPriorityIO` /
 * `Nice 15` ⇒ chỉ chạy trên nhân tiết kiệm điện, IO ưu tiên thấp; ffmpeg thêm `-threads` thấp. App ở chế độ này không
 * có cửa sổ, không Dock, không khay: chép lời (Whisper, main), nhập thư viện (main), rồi mở MỘT cửa sổ ẨN của trình
 * dựng làm "máy vẽ" — gọi đúng các công cụ của Trợ lý AI (ap_mau_du_an, ap_brand, mo_xuat…) như MCP gọi, nên bản nháp
 * là một dự án bình thường mở tiếp được trong app, và bản xuất giống hệt bản xuất bằng tay (chữ / phụ đề động do
 * renderer vẽ). App đang mở lúc launchd gọi ⇒ khoá một-phiên chuyển lời gọi sang app đang chạy (`second-instance`),
 * app đó chạy lượt đêm bằng cửa sổ ẩn của nó (và tự hạ mình xuống nền bằng `taskpolicy -b -p`, xong thì trả lại).
 *
 * KHÔNG tự bật: launchd chỉ được nạp khi người dùng bấm công tắc (tắt = bootout + xoá plist).
 */
import { app, BrowserWindow, type WebContents } from 'electron';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { docSrt } from '../shared/srt';
import {
  baoCaoHtml, baoCaoMd, chonDoanEx, chuanHoaHangDem, HANG_DEM_MAC_DINH, laVideoVao, NHAN_LAUNCHD, SAN_PHAM_EX, taoPlist, tenAnToan, tenNgay,
  type CauHinhHangDem, type DongBaoCao, type DoanEx,
} from '../shared/hangDem';
import type { TrangThaiHangDemIpc } from '../shared/ipc';
import type { MaMauDuAn } from '../shared/mauDuAn';
import type { MaPreset } from '../shared/presetXuat';
import { PRESET_XUAT } from '../shared/presetXuat';
import { docBrand, thuMucBrand } from './brand';
import { thuMucKho } from './khoStudio';
import { trangThaiCongCu } from './congCuAi';
import { datFfmpeg, doTep, layFfmpeg } from './doVideo';
import { taoPhuDe } from './phuDeTuDong';
import { docPhuDe, duongDanMuc, nhapVideo, TEP_GHI_CHU, tepVideoCua, type GhiChuApp } from './thuVien';
import { chayTuDung, trangThaiTuDung } from './tuDung';
import { choMucRanh, giuMucNen, loiMucDangMo } from './khoaMuc';
import { layTrinhDungMo } from './mcpNgoai';

type KetQuaCong = { ketQua?: unknown; loi?: string };
export interface MoiTruongHangDem {
  goc: () => string;
  preload: string;
  urlApp: string;
  laGocApp: (url: string) => boolean;
  goiCongCu: (wc: WebContents, ten: string, thamSo: unknown, hetGio: number) => Promise<KetQuaCong>;
  mock: boolean;
}

let mt: MoiTruongHangDem | null = null;
export function khoiTaoHangDem(m: MoiTruongHangDem): void { mt = m; }

const ngu = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const tron = (n: number) => Math.round(n * 100) / 100;

// ── Đường dẫn ──

export const thuMucStudio = (): string => (process.env.CTLT_STUDIO_DIR ? path.resolve(process.env.CTLT_STUDIO_DIR) : path.join(os.homedir(), 'Movies', 'CT-Studio'));
const thuMucVao = () => path.join(thuMucStudio(), 'vao');
const thuMucRa = () => path.join(thuMucStudio(), 'ra');
const thuMucEx = () => path.join(thuMucStudio(), 'ex-hang-ngay');
const nhan = () => (mt?.mock ? `${NHAN_LAUNCHD}.thu` : NHAN_LAUNCHD);
const tepPlist = () => path.join(os.homedir(), 'Library', 'LaunchAgents', `${nhan()}.plist`);
const tepCauHinh = () => path.join(app.getPath('userData'), 'hang-dem.json');
const tepNhatKy = () => path.join(app.getPath('userData'), 'hang-dem.log');

interface DuLieu { cauHinh: CauHinhHangDem; lanCuoi?: { luc: string; soVideo: number; soLoi: number; thuMuc: string | null; ghiChu: string } }

async function docDuLieu(): Promise<DuLieu> {
  try {
    const o = JSON.parse(await fsp.readFile(tepCauHinh(), 'utf8')) as Record<string, unknown>;
    return { cauHinh: chuanHoaHangDem(o.cauHinh), ...(o.lanCuoi && typeof o.lanCuoi === 'object' ? { lanCuoi: o.lanCuoi as DuLieu['lanCuoi'] } : {}) };
  } catch { return { cauHinh: HANG_DEM_MAC_DINH }; }
}
async function ghiDuLieu(d: DuLieu): Promise<void> {
  const p = tepCauHinh();
  await fsp.writeFile(`${p}.tam`, JSON.stringify(d, null, 1));
  await fsp.rename(`${p}.tam`, p);
}

async function ghiLog(s: string): Promise<void> {
  await fsp.appendFile(tepNhatKy(), `[${new Date().toISOString()}] ${s}\n`).catch(() => undefined);
}

// ── launchd ──

function chay(lenh: string, args: string[]): Promise<{ ma: number; ra: string }> {
  return new Promise((r) => execFile(lenh, args, { timeout: 20_000 }, (e, out, err) => r({ ma: e ? (typeof (e as { code?: unknown }).code === 'number' ? (e as { code: number }).code : 1) : 0, ra: `${out}${err}` })));
}
const miEn = () => `gui/${process.getuid?.() ?? 501}`;

async function daNap(): Promise<boolean> {
  if (process.platform !== 'darwin') return false;
  return (await chay('/bin/launchctl', ['print', `${miEn()}/${nhan()}`])).ma === 0;
}

/** Lệnh launchd gọi: chính app (bản đóng gói: tệp chạy; bản dev: electron + thư mục app), bọc `taskpolicy -b`. */
function lenhLaunchd(): string[] {
  const app0 = app.isPackaged ? [process.execPath] : [process.execPath, app.getAppPath()];
  return ['/usr/sbin/taskpolicy', '-b', ...app0, '--hang-dem', ...(mt?.mock ? ['--mock'] : [])];
}

async function vietPlist(c: CauHinhHangDem): Promise<void> {
  const moiTruong: Record<string, string> = { PATH: '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin' };
  for (const k of ['CTLT_USER_DATA', 'CTLT_BRAND_DIR', 'CTLT_STUDIO_DIR', 'CTLT_DUNG_SH', 'CTLT_KHO']) if (process.env[k]) moiTruong[k] = process.env[k]!;
  // Chế độ thử: mã kết nối GIẢ của máy chủ giả (không phải bí mật) — để cửa sổ ẩn qua được màn hình kết nối.
  if (mt?.mock && process.env.CTLT_MOCK_MA) moiTruong.CTLT_MOCK_MA = process.env.CTLT_MOCK_MA;
  await fsp.mkdir(path.dirname(tepPlist()), { recursive: true });
  await fsp.writeFile(tepPlist(), taoPlist({ nhan: nhan(), lenh: lenhLaunchd(), moiTruong, gio: c.gio, phut: c.phut, nhatKy: tepNhatKy() }));
}

export type TrangThaiHangDem = TrangThaiHangDemIpc;

async function soVideoCho(): Promise<number> {
  try { return (await fsp.readdir(thuMucVao(), { withFileTypes: true })).filter((e) => e.isFile() && laVideoVao(e.name)).length; } catch { return 0; }
}

export async function trangThaiHangDem(): Promise<TrangThaiHangDem> {
  const d = await docDuLieu();
  return {
    bat: fs.existsSync(tepPlist()) && await daNap(),
    plist: tepPlist(),
    cauHinh: d.cauHinh,
    dangChay: !!luotDang,
    tienDo: tienDo,
    lanCuoi: d.lanCuoi ?? null,
    soVideoCho: await soVideoCho(),
    thuMuc: { vao: thuMucVao(), ra: thuMucRa(), ex: thuMucEx() },
    ex: trangThaiEx,
  };
}

/** Bật = ghi plist + `launchctl bootstrap`; tắt = `bootout` + xoá plist. */
export async function datHangDem(o: { bat?: boolean; cauHinh?: unknown }): Promise<{ ok: boolean; loi?: string }> {
  if (process.platform !== 'darwin') return { ok: false, loi: 'Hàng đợi dựng đêm dùng launchd — chỉ có trên macOS.' };
  const d = await docDuLieu();
  if (o.cauHinh !== undefined) { d.cauHinh = chuanHoaHangDem(o.cauHinh, d.cauHinh); await ghiDuLieu(d); }
  const dangBat = await daNap();
  const bat = o.bat ?? dangBat;
  await fsp.mkdir(thuMucVao(), { recursive: true });
  if (dangBat) await chay('/bin/launchctl', ['bootout', `${miEn()}/${nhan()}`]);
  if (!bat) {
    await fsp.rm(tepPlist(), { force: true });
    await ghiLog('Đã tắt hàng đợi dựng đêm (bootout + xoá plist).');
    return { ok: true };
  }
  await vietPlist(d.cauHinh);
  const r = await chay('/bin/launchctl', ['bootstrap', miEn(), tepPlist()]);
  if (r.ma !== 0 && !(await daNap())) return { ok: false, loi: `launchctl bootstrap lỗi: ${r.ra.trim().slice(0, 200)}` };
  await ghiLog(`Đã bật hàng đợi dựng đêm lúc ${d.cauHinh.gio}:${String(d.cauHinh.phut).padStart(2, '0')} (${tepPlist()}).`);
  return { ok: true };
}

/** "Chạy ngay" qua launchd (đúng tiến trình nền) nếu đã bật; chưa bật thì chạy trong app này. */
export async function chayNgayHangDem(quaLaunchd = true): Promise<{ ok: boolean; loi?: string; cach?: string }> {
  if (luotDang) return { ok: false, loi: 'Đang có một lượt chạy.' };
  if (quaLaunchd && await daNap()) {
    const r = await chay('/bin/launchctl', ['kickstart', `${miEn()}/${nhan()}`]);
    return r.ma === 0 ? { ok: true, cach: 'launchd' } : { ok: false, loi: r.ra.trim().slice(0, 200) };
  }
  void chayLuot('tay');
  return { ok: true, cach: 'trong-app' };
}

// ── Chế độ nền (app chạy với --hang-dem, không cửa sổ) ──

/** ffmpeg của lượt nền: ít luồng (bọc tệp chạy thật trong một script nhỏ). */
export async function batFfmpegNen(luong: number): Promise<void> {
  const that = await layFfmpeg();
  if (!that) return;
  const p = path.join(app.getPath('userData'), 'ffmpeg-nen.sh');
  const n = Math.max(1, Math.min(8, Math.round(luong)));
  await fsp.writeFile(p, `#!/bin/bash\n# ffmpeg của hàng đợi dựng đêm: ít luồng để không giành máy.\nif [ "$#" -ge 2 ] && [ "$1" != "-version" ]; then exec '${that.replace(/'/g, `'\\''`)}' -threads ${n} -filter_threads ${n} -filter_complex_threads ${n} "$@"; fi\nexec '${that.replace(/'/g, `'\\''`)}' "$@"\n`, { mode: 0o755 });
  datFfmpeg(p);
}

// ── Cửa sổ ẩn của trình dựng (máy vẽ + lớp lệnh) ──

async function moCuaSoAn(mucId: string): Promise<BrowserWindow> {
  if (!mt) throw new Error('Hàng đợi chưa khởi tạo.');
  const m = mt;
  const w = new BrowserWindow({
    show: false, width: 1280, height: 820,
    webPreferences: { preload: m.preload, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, sandbox: true, webSecurity: true, devTools: !app.isPackaged, spellcheck: false },
  });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, url) => { if (!m.laGocApp(url)) e.preventDefault(); });
  await w.loadURL(`${m.urlApp}#/dung/${encodeURIComponent(mucId)}`);
  // Cửa sổ ẩn của tiến trình nền không có khung hình nào được vẽ ⇒ Chromium không có "lúc rảnh", mà canvas.toBlob
  // mã hoá PNG đúng vào lúc rảnh: đo thật ~1 khung lớp phủ/giây (14 s video = 6 phút). Riêng cửa sổ này: mã hoá
  // đồng bộ bằng toDataURL (kết quả từng byte như nhau), không đụng mã xuất dùng chung.
  await w.webContents.executeJavaScript(`(() => {
    const P = HTMLCanvasElement.prototype;
    if (P.__ctltNen) return;
    P.__ctltNen = true;
    P.toBlob = function (cb, type, q) {
      const u = this.toDataURL(type, q);
      const b = atob(u.slice(u.indexOf(',') + 1));
      const a = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i += 1) a[i] = b.charCodeAt(i);
      Promise.resolve().then(() => cb(new Blob([a], { type: type || 'image/png' })));
    };
  })()`);
  // Trình dựng chỉ mở khi app đã kết nối tài khoản (giống mở tay) — chưa kết nối thì báo rõ, không đợi mãi.
  let sanSang = false;
  for (let i = 0; i < 24 && !sanSang; i += 1) {
    const r = await m.goiCongCu(w.webContents, 'doc_du_an', {}, 5000);
    sanSang = !r.loi;
    if (!sanSang) await ngu(500);
  }
  if (!sanSang) {
    w.destroy();
    throw new Error('Trình dựng không mở được trong cửa sổ nền — app đã kết nối tài khoản chưa? (mở CT Lồng Tiếng, kết nối, rồi chạy lại).');
  }
  // Kho (nhạc nền của mẫu) nạp không đồng bộ — đợi tối đa 10 s.
  for (let i = 0; i < 20; i += 1) {
    const r = await m.goiCongCu(w.webContents, 'doc_kho', {}, 5000);
    const so = (r.ketQua as { soMuc?: Record<string, number> } | undefined)?.soMuc;
    if (so && Object.keys(so).length) break;
    await ngu(500);
  }
  return w;
}

const motKq = (x: unknown): string => {
  if (typeof x === 'string') return x;
  if (x && typeof x === 'object') { const o = x as { loai?: unknown; loi?: unknown; ketQua?: unknown }; return [o.loai, o.loi ?? (typeof o.ketQua === 'string' ? o.ketQua : 'ok')].filter((v) => typeof v === 'string').join(': '); }
  return String(x);
};
const chuoiKq = (r: KetQuaCong): string => r.loi ?? (Array.isArray(r.ketQua) ? r.ketQua.map(motKq).join(' · ') : typeof r.ketQua === 'string' ? r.ketQua : 'xong');

export interface KetQuaDungMuc { tep: Array<{ preset: string; duong: string }>; daiTruoc: number; daiSau: number; buoc: string[]; loi: string[] }

/** Dựng nháp một mục bằng cửa sổ ẩn: (cắt đoạn) → mẫu dự án → brand → xuất preset. Dự án lưu như sửa tay. */
export async function dungMuc(mucId: string, o: { mau: MaMauDuAn; preset: MaPreset[]; brand: boolean; doan?: DoanEx; tieuDe?: string }, bao: (s: string) => void = () => undefined): Promise<KetQuaDungMuc> {
  if (!mt) throw new Error('Hàng đợi chưa khởi tạo.');
  const m = mt;
  const kq: KetQuaDungMuc = { tep: [], daiTruoc: 0, daiSau: 0, buoc: [], loi: [] };
  // Khoá mục (CHEO): cửa sổ chính đang mở mục ⇒ đợi đóng (hết hạn thì bỏ qua); chạy thì GIỮ mục ⇒ cửa sổ chính chỉ đọc.
  if (!(await choMucRanh(mucId, layTrinhDungMo))) throw new Error(loiMucDangMo());
  const tha = giuMucNen(mucId, 'dựng nháp');
  let w: BrowserWindow;
  try { w = await moCuaSoAn(mucId); } catch (e) { tha(); throw e; }
  const goi = (ten: string, ts: unknown, hetGio = 600_000) => m.goiCongCu(w.webContents, ten, ts, hetGio);
  try {
    const tong = async () => { const r = await goi('doc_du_an', {}); return Number((r.ketQua as { tongDai?: number } | undefined)?.tongDai) || 0; };
    kq.daiTruoc = await tong();
    if (o.doan) {
      const r = await goi('thuc_hien_lenh', { lenh: [{ loai: 'datLaiCat' }, { loai: 'catDauCuoi', dau: o.doan.a, cuoi: o.doan.b }] });
      kq.buoc.push(`Chọn đoạn ${tron(o.doan.a)}–${tron(o.doan.b)} s (${o.doan.ly}): ${chuoiKq(r)}`);
      if (r.loi) kq.loi.push(`Chọn đoạn: ${r.loi}`);
    }
    bao('Áp mẫu dự án (cắt từ đệm, khoảng lặng, phụ đề động…)');
    const rm = await goi('ap_mau_du_an', { mau: o.mau });
    kq.buoc.push(`Mẫu "${o.mau}": ${chuoiKq(rm)}`);
    if (rm.loi) kq.loi.push(`Mẫu: ${rm.loi}`);
    if (o.brand) {
      const rb = await goi('ap_brand', { tieuDe: o.tieuDe });
      kq.buoc.push(`Brand kit: ${chuoiKq(rb)}`);
      if (rb.loi) kq.loi.push(`Brand: ${rb.loi}`);
    }
    kq.daiSau = await tong();
    bao(`Xuất ${o.preset.join(' + ')}`);
    const rx = await goi('mo_xuat', { preset: o.preset });
    if (rx.loi) { kq.loi.push(`Xuất: ${rx.loi}`); return kq; }
    const den = Date.now() + 90 * 60_000;
    let tt: { dang?: boolean; ban?: Array<{ preset: string; giai: string; tep?: string; loi?: string; phanTram?: number }> } = {};
    while (Date.now() < den) {
      await ngu(2000);
      const r = await goi('trang_thai_xuat', {}, 15_000);
      tt = (r.ketQua && typeof r.ketQua === 'object' ? r.ketQua : {}) as typeof tt;
      const cuoi = tt.ban?.[tt.ban.length - 1];
      if (cuoi) bao(`Xuất ${cuoi.preset}: ${cuoi.giai} ${cuoi.phanTram ?? 0}%`);
      if (tt.dang === false) break;
    }
    const thuMuc = duongDanMuc(m.goc(), mucId);
    for (const b of tt.ban ?? []) {
      if (b.tep && thuMuc) kq.tep.push({ preset: b.preset, duong: path.join(thuMuc, path.basename(b.tep)) });
      else kq.loi.push(`Xuất ${b.preset}: ${b.loi ?? b.giai}`);
    }
    if (!tt.ban?.length) kq.loi.push('Xuất không xong trong 90 phút.');
    kq.buoc.push(`Xuất: ${kq.tep.map((t) => t.preset).join(', ') || 'không có bản nào'}`);
  } finally {
    await ngu(1500); // tự lưu dự án (0,7 s sau thay đổi cuối)
    w.destroy();
    tha();
  }
  return kq;
}

// ── Chép lời (Whisper trên máy) và đợi xong ──

async function choChepLoi(mucId: string, clip: string, ngonNgu: 'auto' | 'vi' | 'en', bao: (s: string) => void): Promise<string | null> {
  const r = await taoPhuDe(clip, mucId, ngonNgu, () => undefined);
  if (!r.ok) return r.loi ?? 'Không chép lời được.';
  const dai = (await doTep(clip)).thoiLuong ?? 600;
  const den = Date.now() + Math.max(15 * 60_000, dai * 4000);
  while (Date.now() < den) {
    await ngu(2000);
    const v = (await trangThaiCongCu()).viec.find((x) => x.id === `phu-de-${mucId}`);
    if (v) bao(`Chép lời ${Math.round(v.phanTram)}%`);
    if (v?.giai === 'xong') return null;
    if (v?.giai === 'loi') return v.loi ?? 'Whisper lỗi.';
  }
  return 'Chép lời quá lâu.';
}

async function chepVao(nguon: string, dich: string): Promise<string> {
  await fsp.mkdir(path.dirname(dich), { recursive: true });
  let d = dich;
  for (let i = 2; fs.existsSync(d); i += 1) d = dich.replace(/(\.[^./]+)$/, ` ${i}$1`);
  await fsp.copyFile(nguon, d, fs.constants.COPYFILE_FICLONE);
  return d;
}

/** Đọc thử thư mục, có hạn giờ (false = treo — thường do macOS đang chờ cấp quyền). Thư mục chưa có vẫn là đọc được. */
const thuTruyCap = (p: string, ms: number): Promise<boolean> => Promise.race([
  fsp.readdir(p).then(() => true, (e: NodeJS.ErrnoException) => e.code !== 'EPERM' && e.code !== 'EACCES'),
  ngu(ms).then(() => false),
]);

async function ghiBaoCao(thuMuc: string, tieuDe: string, ds: DongBaoCao[], ghiChu: string[]): Promise<string> {
  await fsp.mkdir(thuMuc, { recursive: true });
  let ten = 'bao-cao';
  for (let i = 2; fs.existsSync(path.join(thuMuc, `${ten}.md`)); i += 1) ten = `bao-cao-${i}`;
  await fsp.writeFile(path.join(thuMuc, `${ten}.md`), baoCaoMd(tieuDe, ds, ghiChu));
  await fsp.writeFile(path.join(thuMuc, `${ten}.html`), baoCaoHtml(tieuDe, ds, ghiChu));
  return path.join(thuMuc, `${ten}.md`);
}

// ── Một lượt hàng đêm ──

let luotDang: Promise<void> | null = null;
let tienDo = '';

export function chayLuot(nguon: 'launchd' | 'tay' | 'nen'): Promise<void> {
  if (luotDang) return luotDang;
  luotDang = (async () => {
    // Lượt launchd gọi sang app đang mở ⇒ tự hạ app xuống nền trong lúc chạy (con sinh ra sau cũng thừa hưởng).
    const haNen = nguon === 'launchd' && process.platform === 'darwin';
    if (haNen) await chay('/usr/sbin/taskpolicy', ['-b', '-p', String(process.pid)]);
    try { await luot(nguon); } catch (e) { await ghiLog(`Lượt lỗi: ${(e as Error).stack ?? e}`); } finally {
      if (haNen) await chay('/usr/sbin/taskpolicy', ['-B', '-p', String(process.pid)]);
      tienDo = '';
      luotDang = null;
    }
  })();
  return luotDang;
}

async function luot(nguon: string): Promise<void> {
  if (!mt) throw new Error('Hàng đợi chưa khởi tạo.');
  const goc = mt.goc();
  const d = await docDuLieu();
  const c = d.cauHinh;
  await fsp.mkdir(thuMucVao(), { recursive: true });
  const bayGio = Date.now();
  const ds: string[] = [];
  for (const e of await fsp.readdir(thuMucVao(), { withFileTypes: true })) {
    if (!e.isFile() || !laVideoVao(e.name)) continue;
    const p = path.join(thuMucVao(), e.name);
    const st = await fsp.stat(p);
    if (st.size > 0 && bayGio - st.mtimeMs > 30_000) ds.push(p); // đang chép dở thì để lượt sau
  }
  await ghiLog(`Bắt đầu lượt (${nguon}): ${ds.length} video trong ${thuMucVao()}.`);
  const ngay = tenNgay(new Date());
  const ra = path.join(thuMucRa(), ngay);
  // macOS chặn ~/Documents… với tiến trình chưa được cấp quyền: open() treo chờ hộp thoại. Thử trước, có hạn giờ,
  // để lượt đêm báo rõ thay vì treo tới sáng (bản đóng gói: mở app một lần và bấm Cho phép là xong).
  if (ds.length) {
    const khongVao: string[] = [];
    for (const p of [goc, thuMucBrand(), thuMucKho()]) if (!(await thuTruyCap(p, 20_000))) khongVao.push(p);
    if (khongVao.length) {
      const loi = `macOS chưa cho tiến trình nền đọc ${khongVao.join(', ')} (quyền Tệp và Thư mục). Mở CT Lồng Tiếng một lần, bấm Cho phép nếu được hỏi — hoặc Cài đặt hệ thống › Quyền riêng tư › Tệp và Thư mục — rồi chạy lại.`;
      await ghiLog(`DỪNG: ${loi}`);
      await ghiBaoCao(ra, `Hàng đợi dựng đêm — ${ngay}`, ds.map((p) => ({ ten: path.basename(p), tep: [], buoc: [], loi: [loi], giay: 0 })), ['Lượt dừng trước khi đụng tới video nào; video vẫn nằm nguyên trong "vao".']);
      return;
    }
  }
  const { brand } = await docBrand();
  const mau = c.mau === 'theo-brand' ? brand.mauDuAn : c.mau;
  const dong: DongBaoCao[] = [];
  for (const p of ds) {
    const t0 = Date.now();
    const ten = path.basename(p);
    const x: DongBaoCao = { ten, tep: [], buoc: [], loi: [], giay: 0 };
    dong.push(x);
    const bao = (s: string) => { const moi = `${ten}: ${s}`; if (moi !== tienDo && !/\d+%/.test(s)) void ghiLog(moi); tienDo = moi; };
    try {
      bao('Nhập thư viện');
      const { them } = await nhapVideo(goc, [p]);
      const mucId = them[0];
      if (!mucId) throw new Error('Không nhập được vào thư viện (đuôi / tệp rỗng?).');
      x.mucId = mucId;
      const daNhap = path.join(thuMucVao(), 'da-nhap', ngay);
      await fsp.mkdir(daNhap, { recursive: true });
      await fsp.rename(p, path.join(daNhap, ten)).catch(() => undefined);
      x.buoc.push(`Nhập thư viện ⇒ mục "${mucId}"; tệp gốc chuyển vào vao/da-nhap/${ngay}/.`);
      const clip = await tepVideoCua(goc, mucId, 'vi');
      if (!clip) throw new Error('Không thấy video trong mục vừa nhập.');
      x.daiTruoc = (await doTep(clip)).thoiLuong ?? undefined;
      const loiCL = await choChepLoi(mucId, clip, 'auto', bao);
      x.buoc.push(loiCL ? `Chép lời: LỖI — ${loiCL} (bỏ qua cắt từ đệm / phụ đề động).` : 'Chép lời (Whisper trên máy) xong.');
      if (loiCL) x.loi.push(`Chép lời: ${loiCL}`);
      const kq = await dungMuc(mucId, { mau, preset: c.preset, brand: c.brand, tieuDe: path.basename(ten, path.extname(ten)) }, bao);
      x.buoc.push(...kq.buoc);
      x.loi.push(...kq.loi);
      x.daiSau = kq.daiSau || undefined;
      for (const t of kq.tep) x.tep.push(await chepVao(t.duong, path.join(ra, `${tenAnToan(path.basename(ten, path.extname(ten)))} [${PRESET_XUAT[t.preset as MaPreset]?.nhan ?? t.preset}].mp4`)));
    } catch (e) {
      x.loi.push((e as Error).message);
    }
    x.giay = (Date.now() - t0) / 1000;
    await ghiLog(`${ten}: ${x.loi.length ? `LỖI ${x.loi.join(' | ')}` : 'xong'} (${Math.round(x.giay)} s).`);
  }
  let tepBc: string | null = null;
  if (dong.length) {
    tepBc = await ghiBaoCao(ra, `Hàng đợi dựng đêm — ${ngay}`, dong, [
      `Mẫu: ${mau} · xuất: ${c.preset.join(', ')} · brand: ${c.brand ? 'có' : 'không'} · chạy: ${nguon === 'launchd' ? 'launchd (nền)' : nguon === 'nen' ? 'tiến trình nền --hang-dem' : 'bấm tay'}.`,
      'Đây là BẢN NHÁP: mở mục tương ứng trong app CT Studio để chỉnh tiếp. Không có gì được đăng hay gửi đi.',
    ]);
  }
  d.lanCuoi = { luc: new Date().toISOString(), soVideo: dong.length, soLoi: dong.filter((y) => y.loi.length).length, thuMuc: tepBc ? ra : null, ghiChu: dong.length ? `Báo cáo: ${tepBc}` : 'Không có video nào trong thư mục vao.' };
  await ghiDuLieu({ ...(await docDuLieu()), lanCuoi: d.lanCuoi });
  await ghiLog(`Hết lượt: ${d.lanCuoi.ghiChu}`);
}

// ── EX hằng ngày: một bản quay ⇒ 4 sản phẩm ──

export type TrangThaiEx = TrangThaiHangDemIpc['ex'];
let trangThaiEx: TrangThaiEx = { dang: false, buoc: '', thuMuc: null, sanPham: [], loi: null };
export const layTrangThaiEx = (): TrangThaiEx => trangThaiEx;

/** Mục thư viện mới là BẢN SAO (clone APFS) của mục nguồn — kèm phụ đề + mốc từ, để mỗi sản phẩm là một dự án riêng. */
export async function nhanBanMuc(goc: string, mucId: string, hauTo: string, ngay?: string | null): Promise<string> {
  const nguon = duongDanMuc(goc, mucId);
  if (!nguon) throw new Error('Mục không hợp lệ.');
  const clip = await tepVideoCua(goc, mucId, 'vi');
  if (!clip) throw new Error('Mục không có video.');
  let ghi: GhiChuApp | null = null;
  try { ghi = JSON.parse(await fsp.readFile(path.join(nguon, TEP_GHI_CHU), 'utf8')) as GhiChuApp; } catch { /* không có */ }
  const tieuDe = `${ghi?.tieuDe ?? mucId.replace(/^\d{4}-\d{2}-\d{2} /, '')} · ${hauTo}`;
  const daCo = new Set(await fsp.readdir(goc));
  // Ngày tính MỘT lần (trước đây gọi new Date() hai nơi ⇒ qua nửa đêm giữa chừng thì tên đổi ngày).
  const n = ngay ?? tenNgay(new Date());
  let id = tenAnToan(`${n} ${tieuDe}`);
  for (let i = 2; daCo.has(id); i += 1) id = tenAnToan(`${n} ${tieuDe} ${i}`);
  const dich = path.join(goc, id);
  await fsp.mkdir(dich);
  const base = path.basename(clip).replace(/\.[^.]+$/, '');
  for (const t of await fsp.readdir(nguon)) {
    if (t === path.basename(clip) || (t.startsWith(`${base}.`) && (t.endsWith('.srt') || t.endsWith('.tu.json')))) await fsp.copyFile(path.join(nguon, t), path.join(dich, t), fs.constants.COPYFILE_FICLONE);
  }
  const moi: GhiChuApp = { jobId: '', tieuDe, tep: { vi: path.basename(clip) }, taiLuc: new Date().toISOString(), loai: 'tu-quay' };
  await fsp.writeFile(path.join(dich, TEP_GHI_CHU), JSON.stringify(moi, null, 1));
  return id;
}

export function chayExHangNgay(mucId: string, o: { ngonNgu?: 'vi' | 'en'; tieuDe?: string; boQua?: string[] }): { ok: boolean; loi?: string } {
  if (trangThaiEx.dang) return { ok: false, loi: 'EX hằng ngày đang chạy — xem trạng thái.' };
  if (luotDang) return { ok: false, loi: 'Hàng đợi dựng đêm đang chạy — đợi xong.' };
  trangThaiEx = { dang: true, buoc: 'Bắt đầu', thuMuc: null, sanPham: [], loi: null };
  void exHangNgay(mucId, o).catch((e: Error) => { trangThaiEx.loi = e.message; }).finally(() => { trangThaiEx.dang = false; trangThaiEx.buoc = trangThaiEx.loi ? 'Lỗi' : 'Xong'; });
  return { ok: true };
}

async function exHangNgay(mucId: string, o: { ngonNgu?: 'vi' | 'en'; tieuDe?: string; boQua?: string[] }): Promise<void> {
  if (!mt) throw new Error('Hàng đợi chưa khởi tạo.');
  const goc = mt.goc();
  const ngonNgu = o.ngonNgu === 'vi' ? 'vi' : 'en';
  const boQua = new Set(o.boQua ?? []);
  const bao = (s: string) => { trangThaiEx.buoc = s; };
  const clip = await tepVideoCua(goc, mucId, 'vi') ?? await tepVideoCua(goc, mucId, 'viGoc');
  if (!clip) throw new Error('Không thấy video của mục.');
  const t0 = Date.now();
  let srt = await docPhuDe(goc, mucId, 'vi') ?? await docPhuDe(goc, mucId, 'goc');
  if (!srt) {
    bao('Chép lời bằng Whisper…');
    const l = await choChepLoi(mucId, clip, ngonNgu, bao);
    if (l) throw new Error(`Chép lời: ${l}`);
    srt = await docPhuDe(goc, mucId, 'vi') ?? await docPhuDe(goc, mucId, 'goc');
  }
  const tong = (await doTep(clip)).thoiLuong ?? 0;
  const cau = srt ? docSrt(srt) : [];
  const doan = chonDoanEx(cau, tong);
  const tieuDe = (o.tieuDe ?? '').trim() || mucId.replace(/^\d{4}-\d{2}-\d{2} /, '');
  const thuMuc = path.join(thuMucEx(), tenNgay(new Date()), tenAnToan(tieuDe));
  trangThaiEx.thuMuc = thuMuc;
  const { brand } = await docBrand();
  const dong: DongBaoCao[] = [];
  for (const sp of SAN_PHAM_EX) {
    if (boQua.has(sp.ma)) continue;
    const ts = Date.now();
    const x: DongBaoCao = { ten: `${sp.thuMuc} — ${sp.ten}`, tep: [], buoc: [], loi: [], giay: 0, daiTruoc: tong };
    dong.push(x);
    const muc = { ma: sp.ma, ten: sp.ten, tep: [] as string[] } as TrangThaiEx['sanPham'][number];
    trangThaiEx.sanPham.push(muc);
    try {
      if (sp.ma === 'youtube') {
        bao('YouTube EN: dung.sh (intro/outro/watermark, phụ đề EN)…');
        const tt = trangThaiTuDung();
        if (!tt.daCai) throw new Error(tt.loi ?? 'Chưa có dung.sh.');
        // dung.sh ghi <thư mục clip>/<tên>_xong/ ⇒ chạy trên bản clone ở thư mục tạm, không để rác trong mục thư viện.
        const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-ex-'));
        try {
          const ban = path.join(tam, path.basename(clip));
          await fsp.copyFile(clip, ban, fs.constants.COPYFILE_FICLONE);
          const r = await chayTuDung(`ex-${mucId}`, ban, { khung: 'ngang', tieuDe, ngonNgu, nhanh: true }, (dongLog) => bao(`dung.sh: ${dongLog.slice(0, 80)}`));
          if (!r.ok || !r.tep) throw new Error(r.loi ?? 'dung.sh không xong.');
          x.buoc.push(`dung.sh --ngang --ngon-ngu ${ngonNgu} --model small (chạy trên bản sao tạm, xong thì xoá)`);
          for (const t of r.tep) if (t.kieu !== 'khac') x.tep.push(await chepVao(t.duongDan, path.join(thuMuc, sp.thuMuc, t.ten)));
          const v = r.tep.find((t) => t.kieu === 'video');
          if (v) x.daiSau = (await doTep(v.duongDan)).thoiLuong ?? undefined;
        } finally {
          await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
        }
      } else {
        const d = sp.ma === 'reel' ? doan.reel : sp.ma === 'tiktok' ? doan.tiktok : undefined;
        bao(`${sp.thuMuc}: tạo bản nháp…`);
        const id = await nhanBanMuc(goc, mucId, sp.ma === 'ex' ? 'EX' : sp.ma === 'reel' ? 'Reel' : 'TikTok');
        x.mucId = id;
        const kq = await dungMuc(id, { mau: sp.mau ?? brand.mauDuAn, preset: [sp.preset ?? 'reels'], brand: true, ...(d ? { doan: d } : {}), tieuDe }, (s) => bao(`${sp.thuMuc}: ${s}`));
        x.buoc.push(...kq.buoc);
        x.loi.push(...kq.loi);
        x.daiSau = kq.daiSau || undefined;
        for (const t of kq.tep) x.tep.push(await chepVao(t.duong, path.join(thuMuc, sp.thuMuc, `${tenAnToan(tieuDe)} · ${sp.ma === 'ex' ? 'EX' : sp.ma === 'reel' ? 'Reel' : 'TikTok'}.mp4`)));
      }
    } catch (e) { x.loi.push((e as Error).message); }
    x.giay = (Date.now() - ts) / 1000;
    muc.tep = x.tep;
    if (x.loi.length) muc.loi = x.loi.join(' | ');
  }
  bao('Ghi báo cáo');
  await ghiBaoCao(thuMuc, `EX hằng ngày — ${tieuDe}`, dong, [
    `Một bản quay ⇒ ${dong.length} sản phẩm (LICH-QUAY.md). Reel: ${doan.reel.ly} ${tron(doan.reel.a)}–${tron(doan.reel.b)} s; TikTok: ${doan.tiktok.ly} ${tron(doan.tiktok.a)}–${tron(doan.tiktok.b)} s.`,
    `Brand: ${brand.ten}. Tổng thời gian ${Math.round((Date.now() - t0) / 1000)} s.`,
    'CHƯA ĐĂNG GÌ: xem lại từng tệp, đọc lướt .srt, rồi mới tự đăng.',
  ]);
}
