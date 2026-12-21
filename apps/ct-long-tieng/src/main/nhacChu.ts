/**
 * MÁY NHẮC CHỮ — phần main: cửa sổ nhắc (BrowserWindow nhỏ, luôn ở trên, dính mép trên giữa màn hình = sát camera
 * MacBook, `setContentProtection(true)` để không lọt vào bản ghi màn hình), trạng thái chung (kịch bản, câu đang đọc,
 * cài đặt, kịch bản gần đây, mốc câu), bám giọng (`ngheNhacChu.ts`) và công cụ MCP `nap_kich_ban_nhac_chu`.
 *
 * Nguồn sự thật của VỊ TRÍ ĐANG ĐỌC là cửa sổ nhắc (nó cuộn theo khung hình); nó báo về đây khi đổi câu / mỗi
 * ~300 ms. Bảng điều khiển (trong cửa sổ chính, hoặc trang Quay) chỉ gửi lệnh. Lưu ở `<userData>/nhac-chu.json`.
 */
import { app, BrowserWindow, dialog, screen, type IpcMainInvokeEvent } from 'electron';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { KENH } from '../shared/ipc';
import {
  CAI_DAT_NHAC_CHU_MAC_DINH, chuanHoaCaiDatNhacChu, chuanHoaChuKichBan, docKichBan, goiYQuanh, themGanDay, tieuDeTuChu,
  type CaiDatNhacChu, type KichBanDoc, type KichBanLuu, type LenhNhacChu, type MocCau, type TrangThaiNhacChu, type ViTriCuaNhacChu,
} from '../shared/nhacChu';
import { NgheTrucTiep } from './ngheNhacChu';

export interface MoiTruongNhacChu {
  preload: string;
  urlApp: string;
  laGocApp: (url: string | undefined) => boolean;
  devTools: boolean;
}

interface Luu { caiDat: CaiDatNhacChu; ganDay: KichBanLuu[]; hienTai: string | null; viTriCua: { x: number; y: number } | null }

let mt: MoiTruongNhacChu | null = null;
let cua: BrowserWindow | null = null;
let luu: Luu = { caiDat: CAI_DAT_NHAC_CHU_MAC_DINH, ganDay: [], hienTai: null, viTriCua: null };
let daNap = false;
let kbDoc: KichBanDoc | null = null;
let cauHienTai = 0;
let viTriTu = 0;
let dangChay = false;
let moc: MocCau[] = [];
let mocTu = Date.now();
let datViTriBangMa = false;

const tep = () => path.join(app.getPath('userData'), 'nhac-chu.json');

function napLuu(): void {
  if (daNap) return;
  daNap = true;
  try {
    const o = JSON.parse(fs.readFileSync(tep(), 'utf8')) as Partial<Luu>;
    const ganDay = Array.isArray(o.ganDay) ? o.ganDay.filter((k): k is KichBanLuu => !!k && typeof k.id === 'string' && typeof k.chu === 'string').slice(0, 12) : [];
    const vt = o.viTriCua && typeof o.viTriCua.x === 'number' && typeof o.viTriCua.y === 'number' ? { x: o.viTriCua.x, y: o.viTriCua.y } : null;
    luu = { caiDat: chuanHoaCaiDatNhacChu(o.caiDat), ganDay, hienTai: typeof o.hienTai === 'string' ? o.hienTai : null, viTriCua: vt };
  } catch { /* chưa có tệp */ }
  const k = kichBanHienTai();
  kbDoc = k ? docKichBan(k.chu) : null;
}

let henGhi: NodeJS.Timeout | null = null;
function ghiLuu(): void {
  if (henGhi) clearTimeout(henGhi);
  henGhi = setTimeout(() => { henGhi = null; void fsp.writeFile(tep(), JSON.stringify(luu, null, 1)).catch(() => undefined); }, 300);
}

const kichBanHienTai = (): KichBanLuu | null => luu.ganDay.find((k) => k.id === luu.hienTai) ?? null;

// ── Bám giọng ──
const nghe = new NgheTrucTiep(
  () => baoDoi(),
  (k) => { if (cua && !cua.isDestroyed()) cua.webContents.send(KENH.nhacChuNghe, k); },
  // Gợi ý từ vựng cho Whisper = đoạn kịch bản ĐÃ ĐỌC ngay trước vị trí (thử: 'quanh' = cả phía trước, '0' = không).
  () => {
    const che = process.env.CTLT_NHAC_CHU_GOI_Y ?? 'truoc';
    if (!kbDoc || che === '0') return '';
    return che === 'quanh' ? goiYQuanh(kbDoc, viTriTu) : goiYQuanh(kbDoc, viTriTu, 24, 0);
  },
);

function capNhatNghe(): void {
  const can = !!cua && !cua.isDestroyed() && luu.caiDat.bamGiong && !!kbDoc;
  if (kbDoc) nghe.ngonNgu = luu.caiDat.ngonNgu === 'tu-nhan' ? kbDoc.ngonNgu : luu.caiDat.ngonNgu;
  if (can) void nghe.batDau();
  else if (nghe.trangThai !== 'tat' && nghe.trangThai !== 'khong-co') nghe.dung();
}

// ── Trạng thái ──

export function trangThaiNhacChu(): TrangThaiNhacChu {
  napLuu();
  const k = kichBanHienTai();
  return {
    mo: !!cua && !cua.isDestroyed(),
    kichBan: k ? { id: k.id, tieuDe: k.tieuDe, chu: k.chu } : null,
    soCau: kbDoc?.cau.length ?? 0,
    cauHienTai,
    viTriTu,
    dangChay,
    caiDat: luu.caiDat,
    nghe: { trangThai: nghe.trangThai, ...(nghe.loi ? { loi: nghe.loi } : {}), ...(nghe.treMs != null ? { treMs: nghe.treMs } : {}) },
    ganDay: luu.ganDay.map((x) => ({ id: x.id, tieuDe: x.tieuDe, luc: x.luc, soCau: x.id === k?.id && kbDoc ? kbDoc.cau.length : docKichBan(x.chu).cau.length, dau: x.chu.slice(0, 140) })),
    moc,
    mocTu,
    cua: viTriCua(),
  };
}

/** NHACCHU2112: cửa sổ nhắc đang ở màn hình nào (để bảng điều khiển nói rõ chỗ tìm). */
function viTriCua(): ViTriCuaNhacChu | null {
  if (!cua || cua.isDestroyed()) return null;
  const b = cua.getBounds();
  const ds = screen.getAllDisplays();
  const d = screen.getDisplayMatching(b);
  const sat = khungSatCamera({ ...luu.caiDat, rong: b.width, cao: b.height });
  const ten = d.internal ? 'màn hình tích hợp (có camera)' : (d.label ? `màn hình "${d.label}"` : 'màn hình ngoài');
  return {
    manHinh: ten, tichHop: !!d.internal, soManHinh: ds.length, x: b.x, y: b.y, rong: b.width, cao: b.height,
    satCamera: Math.abs(b.x - sat.x) < 8 && Math.abs(b.y - sat.y) < 8, anKhoiChup: luu.caiDat.anKhoiChup,
  };
}

/** NHACCHU2112: đưa cửa sổ nhắc lên mép trên giữa màn hình đang có con trỏ chuột (người dùng vừa bấm nút ở đó). */
function veManHinhNay(): void {
  if (!cua || cua.isDestroyed()) return;
  const wa = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const b = cua.getBounds();
  const rong = Math.min(b.width, wa.width);
  const r = { x: Math.round(wa.x + (wa.width - rong) / 2), y: wa.y, width: rong, height: Math.min(b.height, wa.height) };
  const sat = khungSatCamera({ ...luu.caiDat, rong: r.width, cao: r.height });
  luu = { ...luu, viTriCua: Math.abs(r.x - sat.x) < 8 && Math.abs(r.y - sat.y) < 8 ? null : { x: r.x, y: r.y } };
  ghiLuu();
  datKhung(r);
  cua.showInactive();
  cua.moveTop();
}

/** NHACCHU2112: nháy cửa sổ 3 lần để mắt tìm ra (bỏ qua khi app thử ẩn cửa sổ — độ mờ 0). */
function nhayCua(): void {
  const w = cua;
  if (!w || w.isDestroyed()) return;
  w.showInactive();
  w.moveTop();
  if (w.getOpacity() === 0) return;
  let i = 0;
  const h = setInterval(() => {
    if (w.isDestroyed()) { clearInterval(h); return; }
    i += 1;
    w.setOpacity(i % 2 ? 0.25 : 1);
    if (i >= 6) { clearInterval(h); w.setOpacity(1); }
  }, 200);
}

let henBao: NodeJS.Timeout | null = null;
function baoDoi(): void {
  if (henBao) return;
  henBao = setTimeout(() => {
    henBao = null;
    const s = trangThaiNhacChu();
    for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && mt?.laGocApp(w.webContents.getURL())) w.webContents.send(KENH.nhacChuDoi, s);
  }, 60);
}

function datCau(c: number): void {
  if (c === cauHienTai && moc.length) return;
  cauHienTai = c;
  moc.push({ cau: c, luc: Date.now() });
  if (moc.length > 5000) moc = moc.slice(-5000);
}

// ── Cửa sổ nhắc ──

function manHinhCamera(): Electron.Display {
  // Camera MacBook nằm giữa mép trên màn hình TÍCH HỢP — ưu tiên nó kể cả khi màn ngoài là màn chính.
  return screen.getAllDisplays().find((d) => d.internal) ?? screen.getPrimaryDisplay();
}

function khungSatCamera(c: CaiDatNhacChu): Electron.Rectangle {
  const wa = manHinhCamera().workArea;
  const rong = Math.min(c.rong, wa.width);
  return { x: Math.round(wa.x + (wa.width - rong) / 2), y: wa.y, width: rong, height: Math.min(c.cao, wa.height) };
}

function khungCua(): Electron.Rectangle {
  const k = khungSatCamera(luu.caiDat);
  const vt = luu.viTriCua;
  if (!vt) return k;
  // Vị trí người dùng kéo tới — chỉ dùng khi còn nằm trong một màn hình đang cắm.
  const trong = screen.getAllDisplays().some((d) => vt.x >= d.workArea.x - 40 && vt.x < d.workArea.x + d.workArea.width - 40 && vt.y >= d.workArea.y - 10 && vt.y < d.workArea.y + d.workArea.height - 40);
  return trong ? { ...k, x: vt.x, y: vt.y } : k;
}

function datKhung(r: Electron.Rectangle): void {
  if (!cua || cua.isDestroyed()) return;
  datViTriBangMa = true;
  cua.setBounds(r);
  setTimeout(() => { datViTriBangMa = false; }, 250);
}

export async function moNhacChu(): Promise<{ ok: boolean; loi?: string }> {
  napLuu();
  if (!mt) return { ok: false, loi: 'Máy nhắc chữ chưa khởi tạo.' };
  if (cua && !cua.isDestroyed()) { cua.showInactive(); cua.moveTop(); baoDoi(); return { ok: true }; }
  const m = mt;
  const w = new BrowserWindow({
    ...khungCua(),
    minWidth: 320,
    minHeight: 110,
    show: false,
    frame: false,
    transparent: false,
    backgroundColor: '#000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    fullscreenable: false,
    minimizable: false,
    maximizable: false,
    hasShadow: true,
    title: 'Máy nhắc chữ',
    roundedCorners: true,
    webPreferences: { preload: m.preload, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, sandbox: true, webSecurity: true, devTools: m.devTools, spellcheck: false },
  });
  cua = w;
  // Không lọt vào bản ghi / chia sẻ màn hình (macOS: NSWindowSharingNone; Windows: WDA_EXCLUDEFROMCAPTURE).
  w.setContentProtection(luu.caiDat.anKhoiChup);
  // Trên cả ứng dụng toàn màn hình (Keynote, VS Code toàn màn hình) và mọi Space.
  w.setAlwaysOnTop(true, 'screen-saver');
  w.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, url) => { if (!m.laGocApp(url)) e.preventDefault(); });
  w.webContents.on('will-attach-webview', (e) => e.preventDefault());
  let henKhung: NodeJS.Timeout | null = null;
  const khiDoiKhung = () => {
    if (datViTriBangMa) return;
    if (henKhung) clearTimeout(henKhung);
    henKhung = setTimeout(() => {
      if (w.isDestroyed()) return;
      const b = w.getBounds();
      const sat = khungSatCamera({ ...luu.caiDat, rong: b.width, cao: b.height });
      luu = { ...luu, caiDat: chuanHoaCaiDatNhacChu({ rong: b.width, cao: b.height }, luu.caiDat), viTriCua: Math.abs(b.x - sat.x) < 8 && Math.abs(b.y - sat.y) < 8 ? null : { x: b.x, y: b.y } };
      ghiLuu();
      baoDoi();
    }, 250);
  };
  w.on('move', khiDoiKhung);
  w.on('resize', khiDoiKhung);
  w.on('closed', () => { if (cua === w) cua = null; dangChay = false; capNhatNghe(); baoDoi(); });
  w.once('ready-to-show', () => { w.showInactive(); capNhatNghe(); baoDoi(); });
  await w.loadURL(`${m.urlApp}#/nhac-chu-cua-so`);
  return { ok: true };
}

export function dongNhacChu(): void {
  if (cua && !cua.isDestroyed()) cua.close();
}

export function datKichBanNhacChu(chu: unknown, tieuDe?: unknown): { ok: boolean; loi?: string; soCau?: number } {
  napLuu();
  const s = chuanHoaChuKichBan(chu);
  if (!s) return { ok: false, loi: 'Kịch bản trống.' };
  const kb = docKichBan(s);
  if (!kb.cau.length) return { ok: false, loi: 'Kịch bản không có câu nào đọc được (chỉ có mã / ký hiệu?).' };
  const td = typeof tieuDe === 'string' && tieuDe.trim() ? tieuDe.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120) : tieuDeTuChu(s);
  const cu = luu.ganDay.find((x) => x.chu.trim() === s.trim());
  const k: KichBanLuu = { id: cu?.id ?? randomUUID(), tieuDe: td, chu: s, luc: new Date().toISOString() };
  luu = { ...luu, ganDay: themGanDay(luu.ganDay, k), hienTai: k.id };
  kbDoc = kb;
  viTriTu = 0;
  dangChay = false;
  cauHienTai = -1;
  datCau(0);
  ghiLuu();
  if (cua && !cua.isDestroyed()) cua.webContents.send(KENH.nhacChuLenhToi, { loai: 'cau', cau: 0 } satisfies LenhNhacChu);
  capNhatNghe();
  baoDoi();
  return { ok: true, soCau: kb.cau.length };
}

function dungLaiGanDay(id: unknown, xoa: unknown): { ok: boolean; loi?: string } {
  napLuu();
  const k = luu.ganDay.find((x) => x.id === id);
  if (!k) return { ok: false, loi: 'Không còn kịch bản này.' };
  if (xoa === true) {
    luu = { ...luu, ganDay: luu.ganDay.filter((x) => x.id !== id), hienTai: luu.hienTai === id ? null : luu.hienTai };
    if (luu.hienTai === null) kbDoc = null;
    ghiLuu();
    capNhatNghe();
    baoDoi();
    return { ok: true };
  }
  return datKichBanNhacChu(k.chu, k.tieuDe);
}

export function datCaiDatNhacChu(v: unknown): TrangThaiNhacChu {
  napLuu();
  const cu = luu.caiDat;
  const moi = chuanHoaCaiDatNhacChu(v, cu);
  luu = { ...luu, caiDat: moi };
  ghiLuu();
  if (cua && !cua.isDestroyed() && moi.anKhoiChup !== cu.anKhoiChup) cua.setContentProtection(moi.anKhoiChup);
  if (cua && !cua.isDestroyed() && (moi.rong !== cu.rong || moi.cao !== cu.cao)) {
    const b = cua.getBounds();
    // Đang dính sát camera ⇒ giữ giữa; đã kéo đi chỗ khác ⇒ giữ tâm cũ.
    datKhung(luu.viTriCua ? { x: Math.round(b.x + (b.width - moi.rong) / 2), y: b.y, width: moi.rong, height: moi.cao } : khungSatCamera(moi));
  }
  capNhatNghe();
  baoDoi();
  return trangThaiNhacChu();
}

export async function lenhNhacChu(v: unknown): Promise<void> {
  napLuu();
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const loai = o.loai;
  if (loai === 'datLaiMoc') { moc = [{ cau: cauHienTai, luc: Date.now() }]; mocTu = Date.now(); baoDoi(); return; }
  if (loai === 'satCamera') { luu = { ...luu, viTriCua: null }; ghiLuu(); datKhung(khungSatCamera(luu.caiDat)); baoDoi(); return; }
  if (loai === 'veManHinhNay') { veManHinhNay(); baoDoi(); return; }
  if (loai === 'timCua') { nhayCua(); return; }
  let l: LenhNhacChu | null = null;
  if (loai === 'chay' || loai === 'dung' || loai === 'chayDung' || loai === 'toi' || loai === 'lui') l = { loai };
  else if (loai === 'cau' && typeof o.cau === 'number' && Number.isFinite(o.cau)) l = { loai, cau: Math.max(0, Math.floor(o.cau)) };
  else if (loai === 'tocDo' && typeof o.delta === 'number' && Number.isFinite(o.delta)) l = { loai, delta: Math.max(-100, Math.min(100, o.delta)) };
  if (!l) return;
  if (l.loai === 'tocDo') { datCaiDatNhacChu({ tocDo: luu.caiDat.tocDo + l.delta }); return; }
  if ((l.loai === 'chay' || l.loai === 'chayDung') && (!cua || cua.isDestroyed())) await moNhacChu();
  if (cua && !cua.isDestroyed()) { cua.webContents.send(KENH.nhacChuLenhToi, l); return; }
  // Cửa sổ đóng: vẫn chọn câu được (lần mở sau bắt đầu từ đó).
  const n = kbDoc?.cau.length ?? 0;
  if (!n) return;
  const c = l.loai === 'cau' ? Math.min(n - 1, l.cau) : l.loai === 'toi' ? Math.min(n - 1, cauHienTai + 1) : l.loai === 'lui' ? Math.max(0, cauHienTai - 1) : cauHienTai;
  datCau(c);
  viTriTu = kbDoc!.cau[c].tuDau;
  baoDoi();
}

function baoViTri(e: IpcMainInvokeEvent, v: unknown): void {
  if (!cua || e.sender !== cua.webContents) return;
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const n = kbDoc?.cau.length ?? 0;
  if (typeof o.viTriTu === 'number' && Number.isFinite(o.viTriTu)) viTriTu = Math.max(0, Math.min(kbDoc?.tu.length ?? 0, o.viTriTu));
  if (typeof o.cau === 'number' && Number.isInteger(o.cau) && o.cau >= 0 && o.cau < Math.max(1, n)) datCau(o.cau);
  if (typeof o.dangChay === 'boolean') dangChay = o.dangChay;
  baoDoi();
}

function nhanAm(e: IpcMainInvokeEvent, v: unknown): void {
  if (!cua || e.sender !== cua.webContents) return;
  if (!(v instanceof Float32Array) || v.length > 16000 * 2) return;
  nghe.nhan(v);
}

async function moTepKichBan(): Promise<{ ok: boolean; chu?: string; ten?: string; loi?: string }> {
  const w = BrowserWindow.getFocusedWindow();
  const tuyChon: Electron.OpenDialogOptions = { properties: ['openFile'], filters: [{ name: 'Kịch bản', extensions: ['txt', 'md', 'markdown', 'srt'] }] };
  const r = w ? await dialog.showOpenDialog(w, tuyChon) : await dialog.showOpenDialog(tuyChon);
  if (r.canceled || !r.filePaths[0]) return { ok: false };
  const p = r.filePaths[0];
  const st = await fsp.stat(p);
  if (st.size > 2_000_000) return { ok: false, loi: 'Tệp quá lớn (> 2 MB) — kịch bản đọc thường chỉ vài KB.' };
  let chu = await fsp.readFile(p, 'utf8');
  // .srt ⇒ bỏ số thứ tự + mốc giờ, giữ lời.
  if (/\.srt$/i.test(p)) chu = chu.replace(/\r/g, '').split(/\n\n+/).map((k) => k.split('\n').filter((d) => !/^\d+$/.test(d.trim()) && !/-->/.test(d)).join(' ')).join('\n');
  return { ok: true, chu, ten: path.basename(p).replace(/\.[^.]+$/, '') };
}

// ── Đăng ký ──

type XuLy = (kenh: string, fn: (...a: never[]) => unknown) => void;

export function khoiTaoNhacChu(m: MoiTruongNhacChu, xuLy: XuLy, ipcGoc: Electron.IpcMain): void {
  mt = m;
  xuLy(KENH.nhacChuTrangThai, () => trangThaiNhacChu());
  xuLy(KENH.nhacChuMo, () => moNhacChu());
  xuLy(KENH.nhacChuDong, () => dongNhacChu());
  xuLy(KENH.nhacChuKichBan, (chu: unknown, td: unknown) => datKichBanNhacChu(chu, td));
  xuLy(KENH.nhacChuCaiDat, (c: unknown) => datCaiDatNhacChu(c));
  xuLy(KENH.nhacChuLenh, (l: unknown) => lenhNhacChu(l));
  xuLy(KENH.nhacChuMoTep, () => moTepKichBan());
  xuLy(KENH.nhacChuGanDay, (id: unknown, xoa: unknown) => dungLaiGanDay(id, xoa));
  // Hai kênh chỉ cửa sổ nhắc được gọi (kiểm người gửi trong hàm).
  ipcGoc.handle(KENH.nhacChuViTri, (e, v: unknown) => { if (m.laGocApp(e.senderFrame?.url)) baoViTri(e, v); });
  ipcGoc.handle(KENH.nhacChuAm, (e, v: unknown) => { if (m.laGocApp(e.senderFrame?.url)) nhanAm(e, v); });
  app.on('before-quit', () => nghe.dung());
}

// ── Công cụ MCP (cấp app: không cần mở trình dựng) ──

export async function xuLyCongCuNhacChu(ten: string, o: Record<string, unknown>): Promise<{ ketQua?: unknown; loi?: string } | null> {
  if (ten !== 'nap_kich_ban_nhac_chu') return null;
  const r = datKichBanNhacChu(o.chu, o.tieuDe);
  if (!r.ok) return { loi: r.loi };
  const caiDat: Record<string, unknown> = {};
  for (const k of ['cheDo', 'tocDo', 'coChu', 'latGuong', 'ngonNgu', 'bamGiong']) if (o[k] !== undefined) caiDat[k] = o[k];
  if (Object.keys(caiDat).length) datCaiDatNhacChu(caiDat);
  if (o.mo !== false) {
    const m = await moNhacChu();
    if (!m.ok) return { loi: m.loi };
  }
  const s = trangThaiNhacChu();
  return {
    ketQua: {
      daNap: true, tieuDe: s.kichBan?.tieuDe, soCau: r.soCau, cuaSoMo: s.mo, cheDo: s.caiDat.cheDo, tocDo: s.caiDat.tocDo,
      ngonNgu: kbDoc?.ngonNgu, cau: kbDoc?.cau.slice(0, 60).map((c) => c.chu),
      goiY: s.mo ? 'Cửa sổ nhắc chữ đã mở sát camera. Người dùng bấm Space để chạy (↑↓ tốc độ, ←→ câu); bám giọng tự đẩy theo lời đọc nếu máy có Whisper.' : 'Đã nạp — mở bằng nút "Máy nhắc chữ" trên trang chủ.',
    },
  };
}
