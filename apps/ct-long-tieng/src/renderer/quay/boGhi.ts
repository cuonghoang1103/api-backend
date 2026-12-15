/**
 * BỘ GHI của hộp Quay (I1) — không phụ thuộc React: giữ luồng màn hình / camera / mic, ba MediaRecorder (mỗi nguồn MỘT
 * tệp riêng), gửi từng mẩu ~1 s qua cầu `window.ctlt` cho main ghi nối (không giữ bản quay trong RAM), đếm ngược,
 * tạm dừng, canh đĩa. Hình/tiếng bắt bằng API web chuẩn (getDisplayMedia / getUserMedia) ⇒ bản iPad dùng lại được.
 *
 * Trạng thái là một kho nhỏ đăng ký được (`dangKy` / `layTrangThai`) — hộp Quay vẽ theo nó, công cụ Trợ lý
 * `trang_thai_quay` chỉ ĐỌC nó. Không có hàm nào ở đây cho AI gọi để tự bật camera / mic / ghi màn hình.
 */
import { cau } from '../cauNoi';
import { nhacChu } from '../nhacChu/api';
import { DIA_CANH_BAO, DIA_DUNG, type KetQuaQuay, type NguonManHinh, type RanhDaGhi, type RanhQuay, type TienDoQuay, type VungQuay } from '../../shared/quay';

export type GiaiQuay = 'san-sang' | 'dem-nguoc' | 'dang-quay' | 'tam-dung' | 'dang-ghep' | 'xong' | 'loi';

export interface TrangThaiBoGhi {
  /** Hộp Quay đang mở. */
  moHop: boolean;
  giai: GiaiQuay;
  demNguoc: number;
  /** ms đã quay (đã trừ tạm dừng). */
  daQuay: number;
  /** Tên nguồn đang bật (null = tắt). */
  nguon: { manHinh: string | null; camera: string | null; mic: string | null };
  /** Byte đã ghi ra đĩa của từng rãnh. */
  daGhi: Partial<Record<RanhQuay, number>>;
  lech: Partial<Record<RanhQuay, number>>;
  vung: VungQuay | null;
  diaTrong: number | null;
  canhBao: string | null;
  loi: string | null;
  tienDo: TienDoQuay | null;
  ketQua: KetQuaQuay | null;
}

const BAN_DAU: TrangThaiBoGhi = {
  moHop: false, giai: 'san-sang', demNguoc: 0, daQuay: 0, nguon: { manHinh: null, camera: null, mic: null }, daGhi: {}, lech: {},
  vung: null, diaTrong: null, canhBao: null, loi: null, tienDo: null, ketQua: null,
};

let tt: TrangThaiBoGhi = BAN_DAU;
const nghe = new Set<() => void>();
export const layTrangThai = (): TrangThaiBoGhi => tt;
export const dangKy = (f: () => void): (() => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
function dat(p: Partial<TrangThaiBoGhi>): void { tt = { ...tt, ...p }; for (const f of nghe) f(); }

// ── Luồng ────────────────────────────────────────────────────────────────────

const luong: Partial<Record<RanhQuay, MediaStream>> = {};
let nguonManHinh: NguonManHinh | null = null;
export const layLuong = (r: RanhQuay): MediaStream | null => luong[r] ?? null;

function tatLuong(r: RanhQuay): void {
  for (const t of luong[r]?.getTracks() ?? []) { t.onended = null; t.stop(); }
  delete luong[r];
}

const dangQuay = () => tt.giai === 'dang-quay' || tt.giai === 'tam-dung' || tt.giai === 'dem-nguoc' || tt.giai === 'dang-ghep';

const loiThietBi = (e: unknown, ten: string): string => {
  const n = (e as { name?: string }).name ?? '';
  if (n === 'NotAllowedError' || n === 'SecurityError') return `Chưa có quyền dùng ${ten} — bật trong System Settings › Privacy & Security rồi mở lại app.`;
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return `Không tìm thấy ${ten}.`;
  if (n === 'NotReadableError') return `${ten} đang bị app khác giữ, hoặc macOS chưa cho phép.`;
  return `Không mở được ${ten}: ${(e as Error).message ?? n}`;
};

/** Chọn nguồn màn hình / cửa sổ (null = không quay màn hình). `chatLuong`: '1080p' giới hạn khung 1920×1200, 'goc' = nguyên cỡ. */
export async function datManHinh(n: NguonManHinh | null, chatLuong: '1080p' | 'goc'): Promise<void> {
  if (dangQuay()) return;
  tatLuong('manHinh');
  nguonManHinh = null;
  dat({ nguon: { ...tt.nguon, manHinh: null }, vung: null, loi: null });
  if (!n) return;
  try {
    await cau().quayChonNguon(n.id);
    const s = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: 30, max: 30 }, ...(chatLuong === '1080p' ? { width: { max: 1920 }, height: { max: 1200 } } : {}) },
      audio: false,
    });
    luong.manHinh = s;
    nguonManHinh = n;
    // Cửa sổ bị đóng / màn hình rút ra giữa lúc quay ⇒ dừng và ghép phần đã có.
    s.getVideoTracks()[0].onended = () => { if (tt.giai === 'dang-quay' || tt.giai === 'tam-dung') void dung(); else { tatLuong('manHinh'); dat({ nguon: { ...tt.nguon, manHinh: null } }); } };
    dat({ nguon: { ...tt.nguon, manHinh: n.ten } });
  } catch (e) {
    dat({ loi: loiThietBi(e, 'ghi màn hình') });
  }
}

export async function datCamera(deviceId: string | null, ten = 'Camera'): Promise<void> {
  if (dangQuay()) return;
  tatLuong('camera');
  dat({ nguon: { ...tt.nguon, camera: null }, loi: null });
  if (deviceId === null) return;
  try {
    luong.camera = await navigator.mediaDevices.getUserMedia({ video: { ...(deviceId ? { deviceId: { exact: deviceId } } : {}), width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false });
    dat({ nguon: { ...tt.nguon, camera: luong.camera.getVideoTracks()[0].label || ten } });
  } catch (e) {
    dat({ loi: loiThietBi(e, 'camera') });
  }
}

export async function datMic(deviceId: string | null, ten = 'Micro'): Promise<void> {
  if (dangQuay()) return;
  tatLuong('mic');
  dat({ nguon: { ...tt.nguon, mic: null }, loi: null });
  if (deviceId === null) return;
  try {
    // Giọng bài giảng: KHÔNG khử vọng / khử ồn / tự chỉnh mức của trình duyệt (méo giọng, bơm tiếng nền) — trình dựng có khử ồn riêng.
    // Micro có thể KHÔNG BAO GIỜ trả lời (đo thật: macOS chưa cấp quyền cho tiến trình / thiết bị vào bị hệ thống giữ ⇒
    // getUserMedia treo vô hạn, không lỗi) ⇒ chờ tối đa 10 s rồi báo; luồng tới muộn thì tắt ngay, không để micro mở ngầm.
    const xin = navigator.mediaDevices.getUserMedia({ audio: { ...(deviceId ? { deviceId: { exact: deviceId } } : {}), echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 }, video: false });
    let hetCho = false;
    const kq = await Promise.race([xin, new Promise<null>((r) => setTimeout(() => { hetCho = true; r(null); }, 10_000))]);
    if (!kq) {
      void xin.then((m) => { if (hetCho) for (const t of m.getTracks()) t.stop(); }).catch(() => undefined);
      dat({ loi: 'Micro không trả lời sau 10 giây. Kiểm quyền Microphone của app trong System Settings › Privacy & Security, hoặc chọn micro khác.' });
      return;
    }
    luong.mic = kq;
    dat({ nguon: { ...tt.nguon, mic: luong.mic.getAudioTracks()[0].label || ten } });
  } catch (e) {
    dat({ loi: loiThietBi(e, 'micro') });
  }
}

/**
 * CHỈ CHO BÀI THỬ (chế độ --mock): cắm một luồng dựng sẵn (canvas.captureStream, WebAudio…) làm nguồn của một rãnh —
 * để thử trọn đường ghi → ghép trên máy không cấp được quyền ghi màn hình / micro cho tiến trình thử.
 */
export function datLuongThu(r: RanhQuay, s: MediaStream | null, ten = 'Luồng thử'): void {
  if (dangQuay()) return;
  tatLuong(r);
  if (s) luong[r] = s;
  if (r === 'manHinh') nguonManHinh = s ? { id: 'screen:0:0', ten, loai: 'man-hinh', anh: '', khung: null } : null;
  dat({ nguon: { ...tt.nguon, [r]: s ? ten : null }, loi: null });
}

export function datVung(v: VungQuay | null): void { if (tt.giai === 'san-sang') dat({ vung: v }); }

// ── Ghi ──────────────────────────────────────────────────────────────────────

const MIME_HINH = ['video/webm;codecs=h264', 'video/webm;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
const MIME_TIENG = ['audio/webm;codecs=opus', 'audio/webm'];
export const mimeDuoc = (ds: string[]): string => ds.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ?? '';

interface MayGhi { ranh: RanhQuay; may: MediaRecorder; hang: Promise<void>; xong: Promise<void>; chay: () => void }
let phien: string | null = null;
let may: MayGhi[] = [];
let tieuDe = '';
let mocChay = 0;
let daTichLuy = 0;
/** Epoch ms của mốc máy nhắc chữ (null = không dùng máy nhắc trong bản quay này). */
let mocNhac: number | null = null;
let henDongHo: number | undefined;
let henDia: number | undefined;
let henDem: number | undefined;
let boPhim: (() => void) | null = null;
let boTienDo: (() => void) | null = null;

const daQuayMs = () => daTichLuy + (tt.giai === 'dang-quay' ? performance.now() - mocChay : 0);

/** ms từ `t0` tới lúc khung hình kế tiếp của rãnh tới (đọc một khung qua bản sao của rãnh); không đo được ⇒ 0. */
async function khungDau(ranh: MediaStreamTrack, t0: number): Promise<number> {
  const Lop = (globalThis as unknown as { MediaStreamTrackProcessor?: new (o: { track: MediaStreamTrack }) => { readable: ReadableStream<{ close(): void }> } }).MediaStreamTrackProcessor;
  if (!Lop) return 0;
  const sao = ranh.clone();
  try {
    const doc = new Lop({ track: sao }).readable.getReader();
    const kq = await Promise.race([doc.read().then((x) => { x.value?.close(); return performance.now() - t0; }), new Promise<number>((r) => setTimeout(() => r(0), 1200))]);
    void doc.cancel().catch(() => undefined);
    return kq;
  } catch { return 0; } finally { sao.stop(); }
}

function taoMay(ranh: RanhQuay, s: MediaStream, ph: string, t0: number, thongTin: Partial<Record<RanhQuay, RanhDaGhi>>): MayGhi {
  const hinh = ranh !== 'mic';
  const mime = mimeDuoc(hinh ? MIME_HINH : MIME_TIENG);
  const cd = hinh ? s.getVideoTracks()[0]?.getSettings() : null;
  const diem = (cd?.width ?? 1280) * (cd?.height ?? 720);
  const may = new MediaRecorder(s, {
    ...(mime ? { mimeType: mime } : {}),
    ...(hinh ? { videoBitsPerSecond: ranh === 'camera' ? 4_000_000 : diem > 2_400_000 ? 14_000_000 : 8_000_000 } : { audioBitsPerSecond: 128_000 }),
  });
  const m: MayGhi = { ranh, may, hang: Promise.resolve(), xong: Promise.resolve(), chay: () => undefined };
  // Độ lệch khởi động: tệp của MediaRecorder bắt đầu (giây 0) ở KHUNG / MẪU ĐẦU TIÊN tới sau `start()`. Tiếng chảy liên
  // tục ⇒ ≈ 0; hình ⇒ đo lúc khung đầu tới (`khungDau`). KHÔNG dùng lúc `onstart` bắn: đó là độ trễ khởi tạo bộ mã hoá
  // (đo thật: bù theo `onstart` làm tiếng sớm thêm 41 ms; không bù chỉ lệch 8 ms).
  const ghi = (lech: number) => { thongTin[ranh] = { mime: may.mimeType || mime, lech: Math.round(lech * 10) / 10, ...(cd?.width && cd.height ? { rong: cd.width, cao: cd.height } : {}) }; };
  m.chay = () => {
    may.start(1000);
    if (hinh) void khungDau(s.getVideoTracks()[0], t0).then(ghi); else ghi(0);
  };
  may.ondataavailable = (e) => {
    if (!e.data.size) return;
    // Nối hàng: giữ đúng thứ tự mẩu; mẩu gửi xong là trình duyệt giải phóng (không tích trong RAM).
    m.hang = m.hang.then(async () => {
      const r = await cau().quayGhi(ph, ranh, new Uint8Array(await e.data.arrayBuffer()));
      if (r.ok) dat({ daGhi: { ...tt.daGhi, [ranh]: r.daGhi ?? 0 } });
      else if (!tt.loi) { dat({ loi: r.loi ?? 'Không ghi được tệp quay.' }); if (tt.giai === 'dang-quay' || tt.giai === 'tam-dung') void dung(); }
    }).catch(() => undefined);
  };
  may.onerror = () => { if (!tt.loi) dat({ loi: `Bộ ghi ${ranh === 'manHinh' ? 'màn hình' : ranh} gặp lỗi — dừng và giữ phần đã quay.` }); if (tt.giai === 'dang-quay' || tt.giai === 'tam-dung') void dung(); };
  m.xong = new Promise<void>((resolve) => { may.onstop = () => resolve(); });
  return m;
}

async function kiemDia(): Promise<void> {
  const s = await cau().quayTrangThai().catch(() => null);
  if (!s) return;
  const d = s.diaTrong;
  dat({
    diaTrong: d,
    canhBao: d !== null && d < DIA_CANH_BAO ? `Đĩa chỉ còn ${(d / 1024 ** 3).toFixed(1)} GB trống${d < DIA_DUNG ? ' — đã tự dừng quay để giữ bản ghi.' : ' — nên dọn chỗ; dưới 1 GB app sẽ tự dừng quay.'}` : null,
  });
  if (d !== null && d < DIA_DUNG && (tt.giai === 'dang-quay' || tt.giai === 'tam-dung')) void dung();
}

/** Bấm Quay: đếm ngược 3-2-1 rồi ghi. Cần ít nhất một nguồn hình. */
export async function batDau(ten: string, demNguoc = 3): Promise<void> {
  if (tt.giai !== 'san-sang') return;
  if (!luong.manHinh && !luong.camera) { dat({ loi: 'Chọn màn hình / cửa sổ hoặc bật camera trước khi quay.' }); return; }
  tieuDe = ten.trim();
  dat({ loi: null, ketQua: null, tienDo: null, daGhi: {}, lech: {}, daQuay: 0 });
  await kiemDia();
  if (tt.diaTrong !== null && tt.diaTrong < DIA_DUNG) { dat({ loi: 'Đĩa còn dưới 1 GB — dọn chỗ rồi quay.' }); return; }
  const mo = await cau().quayMo({
    tieuDe, vung: luong.manHinh ? tt.vung : null,
    nguon: nguonManHinh && luong.manHinh ? { id: nguonManHinh.id, ten: nguonManHinh.ten, loai: nguonManHinh.loai, khung: nguonManHinh.khung } : null,
  });
  if (!mo.ok || !mo.phien) { dat({ loi: mo.loi ?? 'Không mở được phiên quay.' }); return; }
  phien = mo.phien;
  const chay = () => { void chayGhi(); };
  if (demNguoc <= 0) { chay(); return; }
  dat({ giai: 'dem-nguoc', demNguoc });
  henDem = window.setInterval(() => {
    const con = tt.demNguoc - 1;
    if (con <= 0) { window.clearInterval(henDem); chay(); } else dat({ demNguoc: con });
  }, 1000);
}

async function chayGhi(): Promise<void> {
  const ph = phien;
  if (!ph) return;
  const thongTin: Partial<Record<RanhQuay, RanhDaGhi>> = {};
  const t0 = performance.now();
  try {
    may = (['manHinh', 'camera', 'mic'] as RanhQuay[]).filter((r) => luong[r]).map((r) => taoMay(r, luong[r]!, ph, t0, thongTin));
    // Cùng một nhịp: ba bộ ghi chạy liền nhau; độ lệch khởi động thật của từng rãnh = lúc khung đầu tới (`khungDau`).
    for (const m of may) m.chay();
  } catch (e) {
    dat({ giai: 'san-sang', demNguoc: 0, loi: `Không bắt đầu ghi được: ${(e as Error).message}` });
    await cau().quayHuy(ph);
    phien = null;
    return;
  }
  daTichLuy = 0;
  mocChay = t0;
  dat({ giai: 'dang-quay', demNguoc: 0, daQuay: 0 });
  henDongHo = window.setInterval(() => dat({ daQuay: daQuayMs() }), 250);
  henDia = window.setInterval(() => { void kiemDia(); }, 5000);
  // Chờ khung đầu của các rãnh hình (vài chục ms) rồi báo mốc cho main (rãnh con trỏ chạy từ mốc này, đã bù trễ).
  const cho = performance.now();
  while (may.some((m) => !thongTin[m.ranh]) && performance.now() - cho < 1500) await new Promise((r) => setTimeout(r, 10));
  dat({ lech: Object.fromEntries(Object.entries(thongTin).map(([k, v]) => [k, v.lech])) });
  // Máy nhắc chữ (I2) đang mở ⇒ đặt lại mốc câu từ lúc bắt đầu ghi; dừng ghi sẽ lưu "câu nào ở giây nào" cùng bản quay.
  mocNhac = await nhacChu.trangThai().then((n) => (n.mo && n.kichBan ? nhacChu.datLaiMoc() : null)).catch(() => null);
  await cau().quayMoc(ph, 'bat-dau', { ranh: thongTin, vung: luong.manHinh ? tt.vung : null, tre: Math.round(performance.now() - t0) });
}

export async function tamDung(): Promise<void> {
  if (!phien) return;
  if (tt.giai === 'dang-quay') {
    daTichLuy = daQuayMs();
    for (const m of may) if (m.may.state === 'recording') m.may.pause();
    dat({ giai: 'tam-dung', daQuay: daTichLuy });
    await cau().quayMoc(phien, 'tam-dung');
  } else if (tt.giai === 'tam-dung') {
    for (const m of may) if (m.may.state === 'paused') m.may.resume();
    mocChay = performance.now();
    dat({ giai: 'dang-quay' });
    await cau().quayMoc(phien, 'tiep');
  }
}

/** Dừng ⇒ chờ mẩu cuối xuống đĩa ⇒ main ghép thành mục thư viện + dự án dựng. */
export async function dung(): Promise<void> {
  if (tt.giai === 'dem-nguoc') { await huyDem(); return; }
  if ((tt.giai !== 'dang-quay' && tt.giai !== 'tam-dung') || !phien) return;
  const ph = phien;
  const dai = daQuayMs();
  window.clearInterval(henDongHo);
  window.clearInterval(henDia);
  dat({ giai: 'dang-ghep', daQuay: dai, tienDo: null });
  for (const m of may) if (m.may.state !== 'inactive') m.may.stop();
  await Promise.all(may.map((m) => Promise.race([m.xong, new Promise((r) => setTimeout(r, 4000))])));
  await Promise.all(may.map((m) => m.hang));
  may = [];
  phien = null;
  const vung = tt.vung;
  for (const r of ['manHinh', 'camera', 'mic'] as RanhQuay[]) tatLuong(r);
  nguonManHinh = null;
  dat({ nguon: { manHinh: null, camera: null, mic: null } });
  const tu = mocNhac;
  mocNhac = null;
  const nc = tu === null ? null : await Promise.all([nhacChu.trangThai(), nhacChu.mocCau(tu)]).then(([n, moc]) => (n.kichBan ? { tu, tieuDe: n.kichBan.tieuDe, kichBan: n.kichBan.chu, moc } : null)).catch(() => null);
  const kq = await cau().quayXong(ph, { dai: Math.round(dai), vung, ...(tieuDe ? { tieuDe } : {}), ...(nc ? { nhacChu: nc } : {}) }).catch((e) => ({ ok: false, loi: (e as Error).message } as KetQuaQuay));
  dat({ giai: kq.ok ? 'xong' : 'loi', ketQua: kq, loi: kq.ok ? tt.loi : kq.loi ?? 'Không ghép được bản quay.' });
}

async function huyDem(): Promise<void> {
  window.clearInterval(henDem);
  if (phien) await cau().quayHuy(phien);
  phien = null;
  dat({ giai: 'san-sang', demNguoc: 0 });
}

/** Quay bản khác sau khi xong / lỗi. */
export function lamLai(): void {
  if (tt.giai === 'xong' || tt.giai === 'loi') dat({ giai: 'san-sang', ketQua: null, tienDo: null, loi: null, daQuay: 0, daGhi: {}, lech: {}, vung: null });
}

// ── Mở / đóng hộp ────────────────────────────────────────────────────────────

/** Mở hộp: bật phím tắt toàn máy (⌥⌘R quay / dừng, ⌥⌘P tạm dừng) + nghe tiến độ ghép. */
export function moHop(): void {
  if (tt.moHop) return;
  dat({ moHop: true });
  void cau().quayPhimTat(true);
  boPhim = cau().onQuayPhim((p) => {
    if (p === 'tam-dung') void tamDung();
    else if (tt.giai === 'san-sang') void batDau(tieuDe);
    else void dung();
  });
  boTienDo = cau().onQuayTienDo((t) => dat({ tienDo: t }));
  void kiemDia();
}

/** Đóng hộp — KHÔNG đóng được khi đang quay / đang ghép (hộp chặn nút). Tắt mọi thiết bị. */
export function dongHop(): boolean {
  if (dangQuay()) return false;
  for (const r of ['manHinh', 'camera', 'mic'] as RanhQuay[]) tatLuong(r);
  nguonManHinh = null;
  boPhim?.(); boPhim = null;
  boTienDo?.(); boTienDo = null;
  void cau().quayPhimTat(false);
  tt = { ...BAN_DAU };
  for (const f of nghe) f();
  return true;
}

/** Tên bản quay người dùng đang gõ (phím tắt toàn máy bắt đầu quay với tên này). */
export function datTieuDe(ten: string): void { tieuDe = ten; }
