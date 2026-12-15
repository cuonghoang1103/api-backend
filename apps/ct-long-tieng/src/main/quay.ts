/**
 * QUAY (đợt I1) — phía main: quyền máy, danh sách nguồn màn hình, ghi từng mẩu ra tệp, rãnh con trỏ, ghép thành mục
 * thư viện + dự án dựng, khôi phục phiên quay dở. Phần thuần (kiểu, lệnh ffmpeg, bố trí PiP) ở `shared/quay.ts`.
 *
 * Renderer KHÔNG đưa đường dẫn: phiên quay gọi bằng mã do main sinh, tệp nằm trong `<thư viện>/.dang-quay/<phiên>/`.
 * Trợ lý AI không có kênh nào ở đây để bật camera / mic / ghi màn hình — chỉ người dùng bấm trong hộp Quay.
 */
import { desktopCapturer, globalShortcut, powerSaveBlocker, screen, shell, systemPreferences, type Session } from 'electron';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { lamSachTen, tenKhongTrung, tenThuMucViec } from '../shared/tenTep';
import {
  chuanHoaBanGhi, chuanHoaNhacChuQuay, chuanHoaVung, duAnBanQuay, giayVideo, lenhGhepCamera, lenhGhepChinh, tenBanQuay, RANH_QUAY, TEP_CON_TRO, TEP_QUAY, TEP_RANH,
  THU_MUC_DANG_QUAY, THU_MUC_QUAY_GOC,
  type BanGhiQuay, type KetQuaQuay, type NguonManHinh, type QuyenMay, type RanhConTro, type RanhQuay, type TienDoQuay, type TrangThaiQuayMay,
} from '../shared/quay';
import { doTep, layFfmpeg } from './doVideo';
import { TEP_GHI_CHU, type GhiChuApp } from './thuVien';
import { luuDuAn } from './trinhDung';

const laPhien = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9]{8,32}$/.test(v);
const thuMucPhien = (goc: string, phien: string) => path.join(goc, THU_MUC_DANG_QUAY, phien);

interface PhienGhi {
  phien: string;
  thuMuc: string;
  banGhi: BanGhiQuay;
  luong: Partial<Record<RanhQuay, fs.WriteStream>>;
  daGhi: Partial<Record<RanhQuay, number>>;
  /** Con trỏ: mốc + trạng thái tạm dừng (ms từ mốc bắt đầu). */
  dungTu: number | null;
  mauConTro: Array<[number, number, number]>;
  henConTro: NodeJS.Timeout | null;
  henLuu: NodeJS.Timeout | null;
  khungConTro: { x: number; y: number; rong: number; cao: number } | null;
  chanNgu: number | null;
}

let dangGhi: PhienGhi | null = null;
/** Nguồn màn hình người dùng vừa chọn trong hộp Quay — `getDisplayMedia` của renderer nhận đúng nguồn này. */
let nguonChon: { id: string; het: number } | null = null;

// ── Quyền máy ────────────────────────────────────────────────────────────────

function quyenCua(loai: 'screen' | 'camera' | 'microphone'): QuyenMay {
  if (process.platform !== 'darwin' && process.platform !== 'win32') return 'duoc';
  try {
    const s = systemPreferences.getMediaAccessStatus(loai);
    return s === 'granted' ? 'duoc' : s === 'not-determined' ? 'chua-hoi' : s === 'denied' || s === 'restricted' ? 'tu-choi' : 'khong-ro';
  } catch { return 'khong-ro'; }
}

/** Hỏi quyền camera / mic của macOS (hộp thoại hệ thống hiện MỘT lần). Ghi màn hình: macOS không có API hỏi — xem `moCaiDatQuyen`. */
export async function xinQuyen(loai: unknown): Promise<QuyenMay> {
  if (loai !== 'camera' && loai !== 'mic') return 'khong-ro';
  const ten = loai === 'camera' ? 'camera' : 'microphone';
  if (process.platform === 'darwin' && quyenCua(ten) === 'chua-hoi') await systemPreferences.askForMediaAccess(ten).catch(() => false);
  return quyenCua(ten);
}

/** Mở đúng trang Quyền riêng tư của System Settings (người dùng tự bật — app không cấp hộ được). */
export async function moCaiDatQuyen(loai: unknown): Promise<void> {
  if (process.platform !== 'darwin') return;
  const muc = loai === 'camera' ? 'Privacy_Camera' : loai === 'mic' ? 'Privacy_Microphone' : 'Privacy_ScreenCapture';
  await shell.openExternal(`x-apple.systempreferences:com.apple.preference.security?${muc}`);
}

/**
 * Quyền của phiên: toàn màn hình (trình phát) như cũ + camera/mic/ghi màn hình CHỈ cho giao diện của app. Nguồn ghi màn
 * hình không do trang chọn: main trả đúng nguồn người dùng vừa bấm trong hộp Quay (hết hạn sau 60 s).
 */
export function caiQuyenQuay(ses: Session, laGocApp: (url: string | undefined) => boolean): void {
  const duoc = (quyen: string, url: string | undefined) => quyen === 'fullscreen' || ((quyen === 'media' || quyen === 'display-capture') && laGocApp(url));
  ses.setPermissionRequestHandler((wc, quyen, cb, chiTiet) => cb(duoc(quyen, chiTiet.requestingUrl || wc?.getURL())));
  ses.setPermissionCheckHandler((wc, quyen, goc, chiTiet) => duoc(quyen, chiTiet.requestingUrl || wc?.getURL() || goc));
  ses.setDisplayMediaRequestHandler((yeuCau, cb) => {
    const chon = nguonChon;
    nguonChon = null;
    if (!chon || chon.het < Date.now() || !laGocApp(yeuCau.frame?.url)) { cb({}); return; }
    void desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 0, height: 0 } }).then((ds) => {
      const n = ds.find((x) => x.id === chon.id);
      cb(n ? { video: n } : {});
    }).catch(() => cb({}));
  });
}

// ── Nguồn màn hình ───────────────────────────────────────────────────────────

/** Màn hình + cửa sổ đang mở, có ảnh nhỏ. Lần gọi đầu trên macOS làm hệ thống hiện hộp xin quyền Ghi màn hình. */
export async function dsNguon(): Promise<{ ok: boolean; loi?: string; ds: NguonManHinh[] }> {
  try {
    const ds = await desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 200 }, fetchWindowIcons: false });
    const manHinh = screen.getAllDisplays();
    return {
      ok: true,
      ds: ds.slice(0, 60).map((x) => {
        const laMan = x.id.startsWith('screen:');
        const d = laMan ? manHinh.find((m) => String(m.id) === x.display_id) ?? (manHinh.length === 1 ? manHinh[0] : null) : null;
        return {
          id: x.id, ten: x.name.slice(0, 120), loai: laMan ? 'man-hinh' as const : 'cua-so' as const,
          anh: x.thumbnail.isEmpty() ? '' : x.thumbnail.toDataURL(),
          khung: d ? { x: d.bounds.x, y: d.bounds.y, rong: d.bounds.width, cao: d.bounds.height } : null,
        };
      }),
    };
  } catch (e) {
    return { ok: false, loi: (e as Error).message, ds: [] };
  }
}

export function chonNguon(id: unknown): boolean {
  if (typeof id !== 'string' || !/^(screen|window):[0-9]+:[0-9]+$/.test(id)) { nguonChon = null; return false; }
  nguonChon = { id, het: Date.now() + 60_000 };
  return true;
}

// ── Trạng thái ───────────────────────────────────────────────────────────────

async function diaTrong(goc: string): Promise<number | null> {
  let p = goc;
  for (let i = 0; i < 6; i += 1) {
    try { const s = await fsp.statfs(p); return Number(s.bavail) * Number(s.bsize); } catch { p = path.dirname(p); }
  }
  return null;
}

async function docBanGhi(thuMuc: string): Promise<BanGhiQuay | null> {
  try { return chuanHoaBanGhi(JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_QUAY), 'utf8'))); } catch { return null; }
}

export async function trangThai(goc: string): Promise<TrangThaiQuayMay> {
  const doDang: TrangThaiQuayMay['doDang'] = [];
  const cha = path.join(goc, THU_MUC_DANG_QUAY);
  for (const ten of await fsp.readdir(cha).catch(() => [] as string[])) {
    if (!laPhien(ten) || ten === dangGhi?.phien) continue;
    const thuMuc = path.join(cha, ten);
    const bg = await docBanGhi(thuMuc);
    if (!bg) continue;
    let dungLuong = 0;
    const ranh: RanhQuay[] = [];
    for (const r of RANH_QUAY) {
      const st = await fsp.stat(path.join(thuMuc, TEP_RANH[r])).catch(() => null);
      if (st && st.size > 1024) { dungLuong += st.size; ranh.push(r); }
    }
    // Phiên rỗng (mở hộp rồi đóng, chưa quay) ⇒ dọn luôn, không hỏi người dùng.
    if (!ranh.some((r) => r !== 'mic')) { await fsp.rm(thuMuc, { recursive: true, force: true }).catch(() => undefined); continue; }
    doDang.push({ phien: ten, tieuDe: bg.tieuDe, taoLuc: bg.taoLuc, dungLuong, ranh });
  }
  return {
    quyen: { manHinh: quyenCua('screen'), camera: quyenCua('camera'), mic: quyenCua('microphone') },
    diaTrong: await diaTrong(goc),
    dangGhi: dangGhi?.phien ?? null,
    doDang: doDang.sort((a, b) => (a.taoLuc < b.taoLuc ? 1 : -1)),
    heDieuHanh: process.platform,
  };
}

// ── Ghi ──────────────────────────────────────────────────────────────────────

async function luuBanGhi(p: PhienGhi): Promise<void> {
  const tam = path.join(p.thuMuc, `${TEP_QUAY}.tam`);
  await fsp.writeFile(tam, JSON.stringify(p.banGhi, null, 1), 'utf8');
  await fsp.rename(tam, path.join(p.thuMuc, TEP_QUAY));
}

function ranhConTro(p: PhienGhi): RanhConTro | null {
  if (!p.khungConTro) return null;
  return {
    phienBan: 1, tanSo: 30, he: p.banGhi.nguon?.loai === 'cua-so' ? 'man-hinh-chua-cua-so' : 'nguon', nguon: p.banGhi.nguon,
    khung: p.khungConTro, vung: p.banGhi.vung, mau: p.mauConTro, click: [],
  };
}

async function luuConTro(p: PhienGhi): Promise<void> {
  const r = ranhConTro(p);
  if (!r || !r.mau.length) return;
  const tam = path.join(p.thuMuc, `${TEP_CON_TRO}.tam`);
  await fsp.writeFile(tam, JSON.stringify(r), 'utf8');
  await fsp.rename(tam, path.join(p.thuMuc, TEP_CON_TRO));
}

function dungConTro(p: PhienGhi): void {
  if (p.henConTro) clearInterval(p.henConTro);
  if (p.henLuu) clearInterval(p.henLuu);
  p.henConTro = null;
  p.henLuu = null;
  if (p.chanNgu !== null) { try { powerSaveBlocker.stop(p.chanNgu); } catch { /* đã dừng */ } p.chanNgu = null; }
}

/** Mở phiên quay: tạo thư mục + `quay.json`. Một lúc chỉ một phiên. */
export async function mo(goc: string, o: unknown): Promise<{ ok: boolean; loi?: string; phien?: string }> {
  if (dangGhi) return { ok: false, loi: 'Đang có một phiên quay khác.' };
  const x = (typeof o === 'object' && o !== null ? o : {}) as Record<string, unknown>;
  const phien = randomBytes(8).toString('hex');
  const thuMuc = thuMucPhien(goc, phien);
  try {
    await fsp.mkdir(thuMuc, { recursive: true });
    const tieuDe = typeof x.tieuDe === 'string' && x.tieuDe.trim() ? x.tieuDe : tenBanQuay(new Date());
    const banGhi = chuanHoaBanGhi({ phien, tieuDe, taoLuc: new Date().toISOString(), mocBatDau: null, ranh: {}, vung: x.vung, nguon: x.nguon, tamDung: [], dai: null });
    if (!banGhi) return { ok: false, loi: 'Cấu hình quay không hợp lệ.' };
    dangGhi = { phien, thuMuc, banGhi, luong: {}, daGhi: {}, dungTu: null, mauConTro: [], henConTro: null, henLuu: null, khungConTro: null, chanNgu: null };
    await luuBanGhi(dangGhi);
    return { ok: true, phien };
  } catch (e) {
    dangGhi = null;
    return { ok: false, loi: `Không tạo được thư mục quay: ${(e as Error).message}` };
  }
}

/** Ghi nối một mẩu của một rãnh. Chờ `drain` khi bộ đệm đầy ⇒ RAM không phình dù đĩa chậm. */
export async function ghi(phien: unknown, ranh: unknown, mau: unknown): Promise<{ ok: boolean; loi?: string; daGhi?: number }> {
  const p = dangGhi;
  if (!p || p.phien !== phien) return { ok: false, loi: 'Phiên quay không còn.' };
  if (ranh !== 'manHinh' && ranh !== 'camera' && ranh !== 'mic') return { ok: false, loi: 'Rãnh không hợp lệ.' };
  if (!(mau instanceof Uint8Array) || mau.byteLength === 0 || mau.byteLength > 256 * 1024 * 1024) return { ok: false, loi: 'Mẩu dữ liệu không hợp lệ.' };
  const s = (p.luong[ranh] ??= fs.createWriteStream(path.join(p.thuMuc, TEP_RANH[ranh]), { flags: 'a' }));
  try {
    await new Promise<void>((resolve, reject) => {
      const loi = (e: Error) => reject(e);
      s.once('error', loi);
      const xong = () => { s.off('error', loi); resolve(); };
      if (s.write(Buffer.from(mau.buffer, mau.byteOffset, mau.byteLength))) xong(); else s.once('drain', xong);
    });
  } catch (e) {
    return { ok: false, loi: /ENOSPC/.test(String(e)) ? 'Đĩa đầy — không ghi tiếp được.' : `Không ghi được: ${(e as Error).message}` };
  }
  p.daGhi[ranh] = (p.daGhi[ranh] ?? 0) + mau.byteLength;
  return { ok: true, daGhi: p.daGhi[ranh] };
}

/**
 * Mốc của phiên: `bat-dau` (kèm thông tin từng rãnh: mime, độ lệch khởi động, cỡ hình) ⇒ chạy rãnh con trỏ + chặn máy
 * ngủ; `tam-dung` / `tiep` ⇒ ghi khoảng tạm dừng (rãnh con trỏ bỏ qua khoảng đó, như MediaRecorder).
 */
export async function moc(phien: unknown, su: unknown, o: unknown): Promise<{ ok: boolean; loi?: string }> {
  const p = dangGhi;
  if (!p || p.phien !== phien) return { ok: false, loi: 'Phiên quay không còn.' };
  const x = (typeof o === 'object' && o !== null ? o : {}) as Record<string, unknown>;
  // `tre` = ms renderer đã chờ từ lúc bộ ghi chạy tới lúc báo mốc ⇒ lùi mốc lại cho khớp giây 0 của video.
  const tre = su === 'bat-dau' && typeof x.tre === 'number' && Number.isFinite(x.tre) ? Math.min(5000, Math.max(0, x.tre)) : 0;
  const nay = Date.now() - tre;
  if (su === 'bat-dau') {
    const bg = chuanHoaBanGhi({ ...p.banGhi, ranh: x.ranh, vung: x.vung === undefined ? p.banGhi.vung : x.vung, mocBatDau: nay });
    if (!bg) return { ok: false, loi: 'Thông tin rãnh không hợp lệ.' };
    p.banGhi = bg;
    p.chanNgu = powerSaveBlocker.start('prevent-display-sleep');
    if (bg.ranh.manHinh) {
      const diem = screen.getCursorScreenPoint();
      const k = bg.nguon?.khung ?? screen.getDisplayNearestPoint(diem).bounds;
      p.khungConTro = 'rong' in k ? k : { x: k.x, y: k.y, rong: k.width, cao: k.height };
      const kc = p.khungConTro;
      p.henConTro = setInterval(() => {
        const t = giayVideo(Date.now() - nay, p.banGhi.tamDung, p.dungTu);
        if (t === null) return;
        const c = screen.getCursorScreenPoint();
        const m: [number, number, number] = [Math.round(t * 1000) / 1000, Math.round(((c.x - kc.x) / kc.rong) * 10000) / 10000, Math.round(((c.y - kc.y) / kc.cao) * 10000) / 10000];
        const cu = p.mauConTro[p.mauConTro.length - 1];
        const truoc = p.mauConTro[p.mauConTro.length - 2];
        // Con trỏ đứng yên: kéo dài mẫu cuối thay vì chép lại (tệp gọn, vẫn nội suy đúng).
        if (cu && truoc && cu[1] === m[1] && cu[2] === m[2] && truoc[1] === m[1] && truoc[2] === m[2]) cu[0] = m[0];
        else p.mauConTro.push(m);
      }, 33);
      p.henLuu = setInterval(() => { void luuConTro(p).catch(() => undefined); }, 10_000);
    }
  } else if (su === 'tam-dung') {
    if (p.banGhi.mocBatDau !== null && p.dungTu === null) p.dungTu = nay - p.banGhi.mocBatDau;
  } else if (su === 'tiep') {
    if (p.banGhi.mocBatDau !== null && p.dungTu !== null) { p.banGhi.tamDung.push([p.dungTu, nay - p.banGhi.mocBatDau]); p.dungTu = null; }
  } else return { ok: false, loi: 'Mốc không hợp lệ.' };
  await luuBanGhi(p).catch(() => undefined);
  return { ok: true };
}

async function dongLuong(p: PhienGhi): Promise<void> {
  dungConTro(p);
  await Promise.all(Object.values(p.luong).map((s) => new Promise<void>((r) => { if (!s) r(); else s.end(() => r()); })));
  p.luong = {};
}

/** Bỏ phiên (đóng hộp khi chưa quay, hoặc người dùng bấm Bỏ bản quay dở): xoá thư mục. */
export async function huy(goc: string, phien: unknown): Promise<void> {
  if (!laPhien(phien)) return;
  if (dangGhi?.phien === phien) { const p = dangGhi; dangGhi = null; await dongLuong(p); }
  await fsp.rm(thuMucPhien(goc, phien), { recursive: true, force: true }).catch(() => undefined);
}

// ── Ghép thành mục thư viện ──────────────────────────────────────────────────

function chayFf(ff: string, args: string[], dai: number | null, tienDo: (pt: number | null) => void): Promise<{ ma: number; loi: string }> {
  return new Promise((resolve) => {
    const p = spawn(ff, args, { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
    let loi = '';
    p.stderr.on('data', (d: Buffer) => {
      const s = d.toString();
      loi = (loi + s).slice(-6000);
      const m = /time=(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(s);
      if (m && dai && dai > 0) tienDo(Math.min(99, Math.round(((+m[1] * 3600 + +m[2] * 60 + +m[3]) / dai) * 100)));
    });
    p.on('error', (e) => resolve({ ma: -1, loi: e.message }));
    p.on('close', (ma) => resolve({ ma: ma ?? 1, loi }));
  });
}

/** Độ dài THẬT của một tệp ghi dở (webm/mkv của MediaRecorder không có độ dài ở đầu tệp): đọc hết gói, lấy mốc cuối. */
async function doDaiThat(ff: string, tep: string): Promise<number | null> {
  const r = await chayFf(ff, ['-hide_banner', '-nostdin', '-i', tep, '-map', '0:v:0?', '-map', '0:a:0?', '-c', 'copy', '-f', 'null', '-'], null, () => undefined);
  const ds = [...r.loi.matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)];
  const m = ds[ds.length - 1];
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : null;
}

async function ghepPhien(goc: string, thuMuc: string, bg: BanGhiQuay, bao: (t: TienDoQuay) => void): Promise<KetQuaQuay> {
  const ff = await layFfmpeg();
  if (!ff) return { ok: false, loi: 'Không tìm thấy ffmpeg — tệp quay gốc vẫn còn, mở lại app để ghép.' };
  const co: Partial<Record<RanhQuay, string>> = {};
  for (const r of RANH_QUAY) {
    const tep = path.join(thuMuc, TEP_RANH[r]);
    const st = await fsp.stat(tep).catch(() => null);
    if (st && st.size > 1024) co[r] = tep;
  }
  const ranhChinh: RanhQuay | null = co.manHinh ? 'manHinh' : co.camera ? 'camera' : null;
  if (!ranhChinh) return { ok: false, loi: 'Bản quay không có hình (chưa ghi được khung nào).' };
  const hinh = co[ranhChinh]!;
  const dt = await doTep(hinh);
  const mime = bg.ranh[ranhChinh]?.mime || (dt.codec && /h264|avc/i.test(dt.codec) ? 'video/webm;codecs=h264' : 'video/webm');
  const lech = (r: RanhQuay) => bg.ranh[r]?.lech ?? 0;
  const daiHinh = await doDaiThat(ff, hinh);
  const daiUoc = daiHinh ?? (bg.dai !== null ? bg.dai / 1000 : null);

  await fsp.mkdir(goc, { recursive: true });
  const tieuDe = bg.tieuDe || tenBanQuay(new Date(bg.taoLuc));
  const daCo = new Set(await fsp.readdir(goc));
  const mucId = tenKhongTrung(tenThuMucViec(new Date(), tieuDe), (t) => daCo.has(t));
  const thuMucMuc = path.join(goc, mucId);
  await fsp.mkdir(thuMucMuc);
  const ten = `${lamSachTen(tieuDe)}.mp4`;
  const don = async () => { await fsp.rm(thuMucMuc, { recursive: true, force: true }).catch(() => undefined); };

  // Vùng cắt chỉ áp cho hình màn hình.
  const vung = ranhChinh === 'manHinh' ? bg.vung : null;
  let maHoaLai = false;
  let kq = { ma: 1, loi: '' };
  for (const maHoa of ['h264_videotoolbox', 'libx264'] as const) {
    if (maHoa === 'h264_videotoolbox' && process.platform !== 'darwin') continue;
    const { args, saoChep } = lenhGhepChinh({ hinh, mimeHinh: mime, rong: dt.rong, cao: dt.cao, mic: co.mic ?? null, lechMic: (lech('mic') - lech(ranhChinh)) / 1000, daiIm: daiUoc, vung, maHoa, ra: path.join(thuMucMuc, `${ten}.part.mp4`) });
    maHoaLai = !saoChep;
    bao({ phien: bg.phien, buoc: 'ghep-chinh', phanTram: 0 });
    kq = await chayFf(ff, args, daiUoc, (pt) => bao({ phien: bg.phien, buoc: 'ghep-chinh', phanTram: pt }));
    if (kq.ma === 0 || saoChep) break;
  }
  if (kq.ma !== 0) { await don(); return { ok: false, loi: `ffmpeg không ghép được bản quay: ${kq.loi.trim().split('\n').slice(-2).join(' ').slice(0, 300)}` }; }
  await fsp.rename(path.join(thuMucMuc, `${ten}.part.mp4`), path.join(thuMucMuc, ten));
  const ghiChu: GhiChuApp = { jobId: '', tieuDe, tep: { vi: ten }, taiLuc: new Date().toISOString(), loai: 'tu-quay' };
  await fsp.writeFile(path.join(thuMucMuc, TEP_GHI_CHU), JSON.stringify(ghiChu, null, 1), 'utf8');
  const chinh = await doTep(path.join(thuMucMuc, ten));

  // Camera ⇒ mục ẩn làm nguồn video phủ tròn.
  let camera: { mucId: string; dai: number; lech: number } | null = null;
  let canhBao: string | undefined;
  if (ranhChinh === 'manHinh' && co.camera) {
    const camId = tenKhongTrung(`${mucId} · camera`, (t) => daCo.has(t));
    const thuMucCam = path.join(goc, camId);
    await fsp.mkdir(thuMucCam);
    const dtCam = await doTep(co.camera);
    const mimeCam = bg.ranh.camera?.mime || (dtCam.codec && /h264|avc/i.test(dtCam.codec) ? 'video/webm;codecs=h264' : 'video/webm');
    let kc = { ma: 1, loi: '' };
    for (const maHoa of ['h264_videotoolbox', 'libx264'] as const) {
      if (maHoa === 'h264_videotoolbox' && process.platform !== 'darwin') continue;
      bao({ phien: bg.phien, buoc: 'ghep-camera', phanTram: 0 });
      kc = await chayFf(ff, lenhGhepCamera(co.camera, mimeCam, maHoa, path.join(thuMucCam, 'Camera.part.mp4')), daiUoc, (pt) => bao({ phien: bg.phien, buoc: 'ghep-camera', phanTram: pt }));
      if (kc.ma === 0) break;
    }
    if (kc.ma === 0) {
      await fsp.rename(path.join(thuMucCam, 'Camera.part.mp4'), path.join(thuMucCam, 'Camera.mp4'));
      const gc: GhiChuApp = { jobId: '', tieuDe: `${tieuDe} · camera`, tep: { vi: 'Camera.mp4' }, taiLuc: new Date().toISOString(), loai: 'tu-quay', phuCua: mucId };
      await fsp.writeFile(path.join(thuMucCam, TEP_GHI_CHU), JSON.stringify(gc, null, 1), 'utf8');
      const d = await doTep(path.join(thuMucCam, 'Camera.mp4'));
      camera = { mucId: camId, dai: d.thoiLuong ?? 0, lech: (lech('camera') - lech('manHinh')) / 1000 };
    } else {
      await fsp.rm(thuMucCam, { recursive: true, force: true }).catch(() => undefined);
      canhBao = 'Không ghép được rãnh camera — tệp gốc vẫn nằm trong thư mục quay của mục.';
    }
  }

  bao({ phien: bg.phien, buoc: 'du-an', phanTram: null });
  await luuDuAn(goc, mucId, duAnBanQuay({ dai: chinh.thoiLuong ?? daiUoc ?? 0, rong: chinh.rong ?? 16, cao: chinh.cao ?? 9, camera }));
  // Tệp gốc theo mục (giữ để cắt lại vùng / lấy lại rãnh riêng); khác ổ thì để nguyên chỗ cũ.
  await fsp.writeFile(path.join(thuMuc, TEP_QUAY), JSON.stringify({ ...bg, mucId }, null, 1), 'utf8').catch(() => undefined);
  await fsp.rename(thuMuc, path.join(thuMucMuc, THU_MUC_QUAY_GOC)).catch(() => undefined);
  bao({ phien: bg.phien, buoc: 'xong', phanTram: 100 });
  return { ok: true, mucId, maHoaLai, ...(canhBao ? { canhBao } : {}) };
}

/** Dừng quay ⇒ đóng tệp, ghép thành mục thư viện + dự án dựng. `o.dai` = ms đã quay (đã trừ tạm dừng). */
export async function xong(goc: string, phien: unknown, o: unknown, bao: (t: TienDoQuay) => void): Promise<KetQuaQuay> {
  const p = dangGhi;
  if (!p || p.phien !== phien) return { ok: false, loi: 'Phiên quay không còn.' };
  const x = (typeof o === 'object' && o !== null ? o : {}) as Record<string, unknown>;
  if (p.dungTu !== null && p.banGhi.mocBatDau !== null) { p.banGhi.tamDung.push([p.dungTu, Date.now() - p.banGhi.mocBatDau]); p.dungTu = null; }
  if (typeof x.dai === 'number' && Number.isFinite(x.dai) && x.dai >= 0) p.banGhi.dai = x.dai;
  if (x.vung !== undefined) p.banGhi.vung = chuanHoaVung(x.vung);
  // Máy nhắc chữ: mốc câu tới theo đồng hồ thật (ms kể từ `tu`) ⇒ đổi sang giây VIDEO (trừ tạm dừng); mốc rơi vào lúc tạm dừng thì bỏ.
  const nc = (typeof x.nhacChu === 'object' && x.nhacChu !== null ? x.nhacChu : null) as Record<string, unknown> | null;
  if (nc && p.banGhi.mocBatDau !== null && typeof nc.tu === 'number' && Number.isFinite(nc.tu)) {
    const goc0 = p.banGhi.mocBatDau;
    const moc = (Array.isArray(nc.moc) ? nc.moc : []).flatMap((m) => {
      const y = (typeof m === 'object' && m !== null ? m : {}) as Record<string, unknown>;
      if (typeof y.giay !== 'number' || !Number.isFinite(y.giay)) return [];
      const g = giayVideo(Math.max(0, (nc.tu as number) + y.giay * 1000 - goc0), p.banGhi.tamDung, null);
      return g === null ? [] : [{ ...y, giay: g }];
    });
    const chuan = chuanHoaNhacChuQuay({ tieuDe: nc.tieuDe, kichBan: nc.kichBan, moc });
    if (chuan) p.banGhi.nhacChu = chuan;
  }
  if (typeof x.tieuDe === 'string' && x.tieuDe.trim()) p.banGhi.tieuDe = x.tieuDe.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
  await dongLuong(p);
  await luuConTro(p).catch(() => undefined);
  await luuBanGhi(p).catch(() => undefined);
  dangGhi = null;
  try {
    const kq = await ghepPhien(goc, p.thuMuc, p.banGhi, bao);
    if (!kq.ok) bao({ phien: p.phien, buoc: 'loi', phanTram: null });
    return kq;
  } catch (e) {
    bao({ phien: p.phien, buoc: 'loi', phanTram: null });
    return { ok: false, loi: `Không ghép được bản quay: ${(e as Error).message} — tệp gốc vẫn còn, mở lại hộp Quay để khôi phục.` };
  }
}

/** Ghép một phiên quay dở của lần chạy trước (app chết giữa chừng): dùng phần đã ghi của từng rãnh. */
export async function khoiPhuc(goc: string, phien: unknown, bao: (t: TienDoQuay) => void): Promise<KetQuaQuay> {
  if (!laPhien(phien) || dangGhi?.phien === phien) return { ok: false, loi: 'Phiên quay không hợp lệ.' };
  const thuMuc = thuMucPhien(goc, phien);
  const bg = await docBanGhi(thuMuc);
  if (!bg) return { ok: false, loi: 'Không đọc được thông tin phiên quay.' };
  try { return await ghepPhien(goc, thuMuc, bg, bao); } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

// ── Phím tắt toàn máy (app thường bị thu nhỏ trong lúc quay màn hình) ──────────

export const PHIM_QUAY = { quay: 'Alt+CommandOrControl+R', tamDung: 'Alt+CommandOrControl+P' } as const;

export function datPhimTat(bat: unknown, gui: (phim: 'quay' | 'tam-dung') => void): { ok: boolean; phim: string[] } {
  for (const k of Object.values(PHIM_QUAY)) globalShortcut.unregister(k);
  if (bat !== true) return { ok: true, phim: [] };
  const dk: string[] = [];
  try {
    if (globalShortcut.register(PHIM_QUAY.quay, () => gui('quay'))) dk.push(PHIM_QUAY.quay);
    if (globalShortcut.register(PHIM_QUAY.tamDung, () => gui('tam-dung'))) dk.push(PHIM_QUAY.tamDung);
  } catch { /* phím đã bị app khác giữ */ }
  return { ok: dk.length === 2, phim: dk };
}

/** App sắp thoát: đóng tệp đang ghi cho trọn (phiên vẫn nằm ở `.dang-quay`, lần sau khôi phục). */
export function dongKhiThoat(): void {
  for (const k of Object.values(PHIM_QUAY)) { try { globalShortcut.unregister(k); } catch { /* app chưa sẵn sàng */ } }
  const p = dangGhi;
  if (!p) return;
  dungConTro(p);
  for (const s of Object.values(p.luong)) s?.end();
}
