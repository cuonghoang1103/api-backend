/**
 * "Nghe như bản xuất" — đồ thị WebAudio của khung xem trước. BẬT: mọi thẻ tiếng của khung xem (tiếng clip, nhạc nền, hiệu ứng)
 * được TẠO qua `taoThe` và đi qua đồ thị dưới đây; TẮT: `taoThe` trả `new Audio(url)` trần — đúng y đường cũ, không có nút
 * WebAudio nào dính vào (đổi chế độ là amXemTruoc tạo lại thẻ).
 *
 *   giọng ─ [thông cao 80 Hz] ─ [làm rõ: EQ + nén] ─ khử ồn (giãn xuống) ─┬────────────────┐
 *                                              (đo bao ⇒ điều khiển) ─────┘  nhạc ─ lùi ───┼─ trộn ─ bù −14 LUFS ─ chặn đỉnh ─ loa
 *                                                                            hiệu ứng ─────┘     (đo K ⇒ sổ độ to)
 *
 * Toán (đường cong lùi nhạc, khử ồn, độ to tích hợp) ở `shared/ngheXuat.ts`. Trễ thêm: nhìn trước 6 ms của bộ chặn + độ trễ
 * gốc của AudioContext (~5 ms).
 */
import { useSyncExternalStore } from 'react';
import { baoTheoMau, buChuanHoa, buTuDongMayNen, CHAN, giamNhac, KHU_ON, khuOn, LUFS_XUAT, SoDoTo, tuDb } from '../../shared/ngheXuat';
import { gatMaster, type Mixer } from '../../shared/mixer';
import { noiCoBuMono } from './buMono';
import { daiCuaNut, ghiDo, KENH_DO, masterRieng, napWorklet, taoNutDai, type KenhDo } from './mixerDoThi';

export type VaiAm = 'giong' | 'nhac' | 'sfx';
export interface CauHinhNghe { khuNhieu: boolean; giamNhac: boolean; chuanHoa: boolean; lamRo: boolean; khoa: string; mucId: string; /** Mixer của dự án (J5) — dải kênh ba bus + master. */ mixer?: Mixer | null }
export interface TrangThaiNghe { bat: boolean; chay: boolean; giongDb: number; nhacDb: number; khuDb: number; buDb: number; lufs: number | null; daNghe: number; treMs: number }

const KHOA_BAT = 'ctlt-nghe-nhu-xuat';
const KHOA_DO = 'ctlt-nghe-do-to';
const CHU_KY = 0.01;
/** Q của bộ thông cao WebAudio tính bằng dB: −3 dB = Butterworth (phẳng). Đặt 0,707 là thành +0,7 dB ⇒ gồ lên quanh tần số cắt (đo thật: giọng to thêm 0,6 dB). */
const Q_PHANG = -3.01;

let bat = (() => { try { return localStorage.getItem(KHOA_BAT) === '1'; } catch { return false; } })();
const nghe = new Set<() => void>();
const bao = () => { for (const f of nghe) f(); };

export const ngheBat = (): boolean => bat;
export function datNgheBat(b: boolean): void {
  if (b === bat) return;
  bat = b;
  try { localStorage.setItem(KHOA_BAT, b ? '1' : '0'); } catch { /* bỏ qua */ }
  if (!b) dungDo();
  bao();
}
const dangKy = (f: () => void) => { nghe.add(f); return () => { nghe.delete(f); }; };
/** Công tắc "Nghe như bản xuất" (đổi là mọi nơi dùng hook này vẽ lại). */
export function useNgheBat(): boolean { return useSyncExternalStore(dangKy, ngheBat); }

/** Tiếng của clip đang xem: tệp đã tách nếu có; đang "nghe như bản xuất" thì chính tệp video (phát qua đồ thị, thẻ video câm). */
export function useNguonTieng(tach: string | null | undefined, src: string | null): string | null {
  const b = useNgheBat();
  return tach || (b ? src : null);
}

interface DoThi {
  ctx: AudioContext;
  vao: Record<VaiAm, GainNode>;
  thongCao: BiquadFilterNode; eq1: BiquadFilterNode; eq2: BiquadFilterNode; nen: DynamicsCompressorNode; buNen: GainNode;
  khu: GainNode; lui: GainNode; tron: GainNode; chuan: GainNode;
  doGiong: AnalyserNode; doL: AnalyserNode; doR: AnalyserNode;
  loa: GainNode; ra: GainNode;
  /** J5 — bộ chặn cũ (DynamicsCompressor) + nút dải kênh của mixer (có sau khi nạp xong AudioWorklet). */
  chan: DynamicsCompressorNode; dai: Partial<Record<KenhDo, AudioWorkletNode>>;
}
let dt: DoThi | null = null;
const the = new Map<HTMLMediaElement, { nguon: MediaElementAudioSourceNode; g: GainNode; bu: AudioNode[] }>();
let ch: CauHinhNghe = { khuNhieu: false, giamNhac: false, chuanHoa: false, lamRo: false, khoa: '', mucId: '' };
const so = new SoDoTo(0.1);
let duPhong: number | null = null;
let tDung = 0;
let dangPhat = false;
let hen: number | null = null;
let baoGiong = 0;
let khuHien = 0;
let luiHien = 0;
let buHien = 0;
let lanDoTo = 0;
let lanBao = 0;
const tt: TrangThaiNghe = { bat: false, chay: false, giongDb: -Infinity, nhacDb: 0, khuDb: 0, buDb: 0, lufs: null, daNghe: 0, treMs: 0 };

function dung(): DoThi {
  if (dt) return dt;
  const ctx = new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 });
  const g = () => ctx.createGain();
  const vao = { giong: g(), nhac: g(), sfx: g() };
  const thongCao = ctx.createBiquadFilter(); thongCao.type = 'highpass'; thongCao.Q.value = Q_PHANG;
  const eq1 = ctx.createBiquadFilter(); eq1.type = 'peaking'; eq1.frequency.value = 250; eq1.Q.value = 1;
  const eq2 = ctx.createBiquadFilter(); eq2.type = 'peaking'; eq2.frequency.value = 3200; eq2.Q.value = 1.2;
  // Làm rõ giọng (gần đúng): acompressor threshold=-20dB ratio=3 makeup=2 (+6 dB) — trừ phần nút WebAudio tự bù.
  const nen = ctx.createDynamicsCompressor(); nen.threshold.value = -20; nen.knee.value = 6; nen.ratio.value = 3; nen.attack.value = 0.005; nen.release.value = 0.08;
  const buNen = g(); buNen.gain.value = tuDb(6 - buTuDongMayNen(-20, 3));
  const khu = g(); const lui = g(); const tron = g(); const chuan = g();
  const doGiong = ctx.createAnalyser(); doGiong.fftSize = 512;
  // Lọc K (BS.1770): kệ cao +4 dB quanh 1,7 kHz rồi thông cao 38 Hz; đo riêng hai kênh.
  const k1 = ctx.createBiquadFilter(); k1.type = 'highshelf'; k1.frequency.value = 1681; k1.gain.value = 4;
  const k2 = ctx.createBiquadFilter(); k2.type = 'highpass'; k2.frequency.value = 38; k2.Q.value = -6;
  const tach = ctx.createChannelSplitter(2);
  const doL = ctx.createAnalyser(); doL.fftSize = 4096;
  const doR = ctx.createAnalyser(); doR.fftSize = 4096;
  // Chặn đỉnh cuối chuỗi (bản xuất: alimiter trần −2 dBFS). Nút nén của WebAudio tự bù ⇒ trừ lại.
  const chan = ctx.createDynamicsCompressor(); chan.threshold.value = CHAN.nguongDb; chan.knee.value = 0; chan.ratio.value = CHAN.tiLe; chan.attack.value = CHAN.tanCong; chan.release.value = CHAN.nha;
  const ra = g(); ra.gain.value = tuDb(-buTuDongMayNen(CHAN.nguongDb, CHAN.tiLe));
  const loa = g();
  for (const n of [vao.giong, vao.nhac, vao.sfx, tron]) { n.channelCount = 2; n.channelCountMode = 'explicit'; }
  lui.connect(tron);
  tron.connect(chuan);
  loa.connect(ctx.destination);
  tron.connect(k1).connect(k2).connect(tach);
  tach.connect(doL, 0); tach.connect(doR, 1);
  dt = { ctx, vao, thongCao, eq1, eq2, nen, buNen, khu, lui, tron, chuan, doGiong, doL, doR, loa, ra, chan, dai: {} };
  noiGiong();
  noiBus();
  // J5 — nạp xong AudioWorklet thì cắm dải kênh + đồng hồ vào ba bus và master (chưa nạp / lỗi ⇒ đồ thị y như cũ).
  void napWorklet(ctx).then((ok) => {
    if (!ok || !dt || dt.ctx !== ctx) return;
    for (const id of KENH_DO) dt.dai[id] = taoNutDai(ctx, (kh) => ghiDo(id, kh));
    daGui = {};
    noiBus();
    guiDai();
  });
  return dt;
}

/**
 * Nối ba bus + master (J5). Không có nút dải ⇒ đúng các đường nối cũ:
 *   khử ồn ─[dải giọng]─┬─ trộn      nhạc ─[dải nhạc]─ lùi ─ trộn      hiệu ứng ─[dải hiệu ứng]─ trộn
 *                       └─ đo bao (khoá ducking = giọng SAU dải, như bản xuất)
 *   bù LUFS ─ chặn đỉnh cũ ─ ra ─[đồng hồ master]─ loa      (master có trần riêng: bù LUFS ─[chặn đỉnh worklet + đồng hồ]─ loa)
 */
function noiBus(): void {
  if (!dt) return;
  const d = dt;
  for (const n of [d.khu, d.vao.nhac, d.vao.sfx, d.chuan, d.chan, d.ra, ...Object.values(d.dai)]) n.disconnect();
  const g = d.dai.giong;
  if (g) { d.khu.connect(g); g.connect(d.tron); g.connect(d.doGiong); } else { d.khu.connect(d.tron); d.khu.connect(d.doGiong); }
  if (d.dai.nhac) d.vao.nhac.connect(d.dai.nhac).connect(d.lui); else d.vao.nhac.connect(d.lui);
  if (d.dai.sfx) d.vao.sfx.connect(d.dai.sfx).connect(d.tron); else d.vao.sfx.connect(d.tron);
  const m = d.dai.master;
  rieng = !!m && masterRieng(ch.mixer);
  if (m && rieng) d.chuan.connect(m).connect(d.loa);
  else { d.chuan.connect(d.chan).connect(d.ra); if (m) d.ra.connect(m).connect(d.loa); else d.ra.connect(d.loa); }
  noiDauDo(d);
}

// ── UI04 — điểm đo cho đồng hồ mức (dải kênh trên rãnh tiếng + mixer dock) ─────────────────────────────────────
// Chỉ tạo khi giao diện 0.4 xin đo (`layDauDo`). Nhánh rẽ vào AnalyserNode (nút "hút" — không ra loa, không đổi tiếng):
//   giọng = sau dải giọng (đúng chỗ vào trộn) · nhạc = sau lùi (ducking) · hiệu ứng = sau dải hiệu ứng · master = sau chặn đỉnh (loa).
// `noiBus` gỡ mọi đầu ra của khử ồn / dải kênh ⇒ nối lại điểm đo giọng / hiệu ứng ở cuối `noiBus`.
export type DiemDo = 'giong' | 'nhac' | 'sfx' | 'master';
export interface DauDo { l: AnalyserNode; r: AnalyserNode }
let dauDo: { ctx: AudioContext; tach: Record<DiemDo, ChannelSplitterNode>; do: Record<DiemDo, DauDo> } | null = null;
function noiDauDo(d: DoThi): void {
  if (!dauDo || dauDo.ctx !== d.ctx) return;
  (d.dai.giong ?? d.khu).connect(dauDo.tach.giong);
  (d.dai.sfx ?? d.vao.sfx).connect(dauDo.tach.sfx);
}
/** Điểm đo của đồ thị đang chạy (null = "Nghe như bản xuất" chưa bật / chưa có tiếng nào qua đồ thị). */
export function layDauDo(): Record<DiemDo, DauDo> | null {
  if (!dt || !bat) return null;
  if (!dauDo || dauDo.ctx !== dt.ctx) {
    const ctx = dt.ctx;
    const mot = () => {
      const tach = ctx.createChannelSplitter(2);
      const l = ctx.createAnalyser(); const r = ctx.createAnalyser();
      l.fftSize = 2048; r.fftSize = 2048;
      tach.connect(l, 0); tach.connect(r, 1);
      return { tach, do: { l, r } };
    };
    const g = mot(); const n = mot(); const s = mot(); const m = mot();
    dauDo = { ctx, tach: { giong: g.tach, nhac: n.tach, sfx: s.tach, master: m.tach }, do: { giong: g.do, nhac: n.do, sfx: s.do, master: m.do } };
    dt.lui.connect(n.tach);
    dt.loa.connect(m.tach);
    noiDauDo(dt);
  }
  return dauDo.do;
}
let rieng = false;
let daGui: Partial<Record<KenhDo, string>> = {};
/** Gửi dải kênh hiện hành xuống từng nút (chỉ khi đổi — dựng lại bộ xử lý là đặt lại trạng thái lọc). */
function guiDai(): void {
  if (!dt) return;
  for (const id of KENH_DO) {
    const n = dt.dai[id];
    if (!n) continue;
    const dai = daiCuaNut(ch.mixer, id);
    const k = JSON.stringify(dai);
    if (daGui[id] === k) continue;
    daGui[id] = k;
    n.port.postMessage({ kieu: 'dai', dai });
  }
}

/** Nối lại nhánh giọng theo cấu hình: chỉ chèn nút nào đang dùng (không dùng ⇒ đi thẳng, không thêm trễ). */
function noiGiong(): void {
  if (!dt) return;
  const d = dt;
  for (const n of [d.vao.giong, d.thongCao, d.eq1, d.eq2, d.nen, d.buNen]) n.disconnect();
  let n: AudioNode = d.vao.giong;
  if (ch.khuNhieu || ch.lamRo) { d.thongCao.frequency.value = KHU_ON.thongCao; n = n.connect(d.thongCao); }
  if (ch.lamRo) { d.eq1.gain.value = -2; d.eq2.gain.value = 3; n = n.connect(d.eq1).connect(d.eq2).connect(d.nen).connect(d.buNen); }
  n.connect(d.khu);
}

function docDuPhong(): void {
  duPhong = null;
  try {
    const o = JSON.parse(localStorage.getItem(KHOA_DO) ?? '{}') as Record<string, { khoa: string; lufs: number }>;
    const x = o[ch.mucId];
    if (x && x.khoa === ch.khoa && Number.isFinite(x.lufs)) duPhong = x.lufs;
  } catch { /* bỏ qua */ }
}
function ghiDuPhong(lufs: number): void {
  try {
    const o = JSON.parse(localStorage.getItem(KHOA_DO) ?? '{}') as Record<string, { khoa: string; lufs: number }>;
    o[ch.mucId] = { khoa: ch.khoa, lufs: Math.round(lufs * 10) / 10 };
    const ten = Object.keys(o);
    for (const k of ten.slice(0, Math.max(0, ten.length - 40))) delete o[k];
    localStorage.setItem(KHOA_DO, JSON.stringify(o));
  } catch { /* bỏ qua */ }
}

/** Trình dựng báo cấu hình tiếng của dự án (đổi bản trộn ⇒ bỏ độ to đã đo). */
export function datCauHinhNghe(c: CauHinhNghe): void {
  const doiTron = c.khoa !== ch.khoa || c.mucId !== ch.mucId;
  const doiNoi = c.khuNhieu !== ch.khuNhieu || c.lamRo !== ch.lamRo;
  ch = c;
  if (doiTron) { so.xoa(); docDuPhong(); tt.lufs = duPhong; tt.daNghe = 0; }
  if (doiNoi) noiGiong();
  if (dt && rieng !== (!!dt.dai.master && masterRieng(ch.mixer))) noiBus();
  guiDai();
}
/** Đầu phát (giây dựng) + đang phát hay dừng — để ghi sổ độ to theo đúng chỗ đang nghe. */
export function datDauPhatNghe(t: number, phat: boolean): void { tDung = t; dangPhat = phat; }

const binhPhuong = (a: Float32Array): number => { let s = 0; for (let i = 0; i < a.length; i += 1) s += a[i] * a[i]; return s / a.length; };
const bo512 = new Float32Array(512);
const bo4096 = new Float32Array(4096);

function nhip(): void {
  if (!dt) return;
  const d = dt;
  const now = d.ctx.currentTime;
  // Bao của tiếng nói SAU khử ồn (bản xuất khoá máy nén nhạc bằng tiếng đã khử ồn).
  d.doGiong.getFloatTimeDomainData(bo512);
  const e = binhPhuong(bo512);
  // `e` đo sau nút khử ồn ⇒ chia lại hệ số đang áp để có mức trước khử ồn.
  const truoc = e / Math.max(1e-6, tuDb(khuHien) ** 2);
  const mucTruoc = 10 * Math.log10(Math.max(1e-12, truoc));
  const khuMoi = ch.khuNhieu ? khuOn(mucTruoc) : 0;
  // Mở nhanh, đóng chậm: lời vừa cất lên không bị cắt đầu.
  khuHien += (khuMoi - khuHien) * (1 - Math.exp(-CHU_KY / (khuMoi > khuHien ? KHU_ON.tanCong : KHU_ON.nha)));
  d.khu.gain.setTargetAtTime(tuDb(khuHien), now, 0.005);
  // Bao cho máy nén nhạc: chạy từng mẫu trên phần mẫu MỚI kể từ nhịp trước (như ffmpeg).
  const moi = Math.min(bo512.length, Math.max(1, Math.round((now - lanBao) * d.ctx.sampleRate)));
  lanBao = now;
  baoGiong = baoTheoMau(baoGiong, bo512, bo512.length - moi, d.ctx.sampleRate);
  const mucGiong = 10 * Math.log10(Math.max(1e-12, baoGiong));
  luiHien = ch.giamNhac ? giamNhac(mucGiong) : 0;
  d.lui.gain.setTargetAtTime(tuDb(luiHien), now, 0.005);

  // Độ to bản trộn (trước bù): mỗi ~85 ms một khối, ghi theo giây dựng đang nghe.
  if (now - lanDoTo >= 4096 / d.ctx.sampleRate) {
    lanDoTo = now;
    if (dangPhat) {
      d.doL.getFloatTimeDomainData(bo4096); const eL = binhPhuong(bo4096);
      d.doR.getFloatTimeDomainData(bo4096); const eR = binhPhuong(bo4096);
      so.ghi(tDung, eL + eR);
      const l = so.khoi().length >= 3 ? so.tichHop() : null;
      if (l !== null) { tt.lufs = l; if (so.daNghe >= 3 && Math.round(so.daNghe * 10) % 20 === 0) ghiDuPhong(l); }
    }
  }
  const buMoi = ch.chuanHoa ? buChuanHoa(tt.lufs, duPhong, ch.mixer?.master.lufs ?? LUFS_XUAT) : 0;
  buHien += (buMoi - buHien) * (1 - Math.exp(-CHU_KY / 0.25));
  // MIXER-PSM — cần gạt master: bản xuất đặt `volume` TRƯỚC loudnorm + chặn đỉnh. Chuẩn hoá bật ⇒ loudnorm kéo về đúng LUFS mục
  // tiêu nên cần gạt không đổi độ to cuối (bù ở đây đo trên bản trộn TRƯỚC cần gạt ⇒ không cộng thêm); tắt ⇒ cộng thẳng vào nút
  // `chuan`, nút này đứng ngay trước bộ chặn đỉnh (cũ hoặc của mixer) — đúng vị trí bản xuất.
  const gat = ch.chuanHoa ? 0 : gatMaster(ch.mixer);
  d.chuan.gain.setTargetAtTime(tuDb(buHien + gat), now, 0.01);

  tt.giongDb = mucGiong; tt.nhacDb = luiHien; tt.khuDb = khuHien; tt.buDb = buHien; tt.daNghe = so.daNghe;
  tt.treMs = Math.round((d.ctx.baseLatency + 0.006) * 1000);
}

function chayDo(): void { if (hen === null) hen = window.setInterval(nhip, CHU_KY * 1000); tt.chay = true; }
function dungDo(): void { if (hen !== null) { window.clearInterval(hen); hen = null; } tt.chay = false; }

/** Tạo thẻ tiếng cho khung xem. Tắt "nghe như bản xuất" ⇒ thẻ trần như trước giờ. */
export function taoThe(url: string, vai: VaiAm): HTMLAudioElement {
  const a = new Audio(url);
  a.preload = 'auto';
  a.dataset.che = bat ? 'x' : '';
  if (!bat) return a;
  try {
    const d = dung();
    const nguon = d.ctx.createMediaElementSource(a);
    const gn = d.ctx.createGain();
    nguon.connect(gn);
    // Nguồn mono: bản xuất (ffmpeg aformat stereo) ra mỗi tai −3 dB, WebAudio chép nguyên ⇒ bù cho khớp (buMono.ts).
    const bu = noiCoBuMono(d.ctx, gn, d.vao[vai]) as AudioNode[];
    the.set(a, { nguon, g: gn, bu });
    if (d.ctx.state !== 'running') void d.ctx.resume().catch(() => undefined);
    chayDo();
  } catch { a.dataset.che = ''; }
  return a;
}
/** Thẻ này có được tạo đúng chế độ đang chọn không (sai ⇒ nơi gọi tạo lại). */
export const dungChe = (a: HTMLMediaElement): boolean => (a.dataset.che ?? '') === (bat ? 'x' : '');
/** Bỏ thẻ: dừng + gỡ khỏi đồ thị. */
export function boThe(a: HTMLMediaElement): void {
  a.pause();
  const x = the.get(a);
  if (!x) return;
  x.nguon.disconnect(); x.g.disconnect();
  for (const n of x.bu) n.disconnect();
  the.delete(a);
  if (!the.size) dungDo();
}
/** Âm lượng: thẻ trần thì trần 100 % như cũ; thẻ đi qua đồ thị thì phần vượt 100 % được nhân thật (bản xuất cũng nhân thật). */
export function datAmLuongThe(a: HTMLMediaElement, v: number): void {
  const x = the.get(a);
  a.volume = Math.max(0, Math.min(1, v));
  if (x) { const g = v > 1 ? Math.min(v, 8) : 1; if (x.g.gain.value !== g) x.g.gain.value = g; }
}

/** Độ trễ (giây) đồ thị thêm vào tiếng của thẻ này: 0 nếu là thẻ trần; qua đồ thị = trễ gốc của AudioContext + 6 ms nhìn trước của bộ chặn. */
export function treDoThi(a: HTMLMediaElement): number { return the.has(a) && dt ? dt.ctx.baseLatency + 0.006 : 0; }

export function trangThaiNghe(): TrangThaiNghe { return { ...tt, bat }; }

/** Móc đo bằng máy (CDP): thu tiếng ra loa (`tat` = bản trộn sau chặn đỉnh, `nhac` = riêng nhạc sau khi lùi) thành WebM/Opus. */
function thu(giay: number, diem: 'tat' | 'nhac' = 'tat', camLoa = false): Promise<string> {
  const d = dung();
  const dich = d.ctx.createMediaStreamDestination();
  const tu = diem === 'nhac' ? d.lui : d.loa; // loa = sau bộ chặn đỉnh (cũ hoặc của mixer)
  tu.connect(dich);
  if (camLoa) d.loa.disconnect(d.ctx.destination);
  const mr = new MediaRecorder(dich.stream, { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 256000 });
  const manh: Blob[] = [];
  mr.ondataavailable = (ev) => { if (ev.data.size) manh.push(ev.data); };
  return new Promise((xong) => {
    mr.onstop = () => {
      tu.disconnect(dich); if (camLoa) d.loa.connect(d.ctx.destination);
      const fr = new FileReader();
      fr.onload = () => xong(String(fr.result).split(',')[1] ?? '');
      fr.readAsDataURL(new Blob(manh, { type: 'audio/webm' }));
    };
    mr.start(250);
    window.setTimeout(() => mr.stop(), giay * 1000);
  });
}
// Test chạy ở node (không có window) cũng nạp module này qua amXemTruoc / TrinhDung.
if (typeof window !== 'undefined') (window as unknown as Record<string, unknown>).__ctltNghe = { trangThai: trangThaiNghe, bat: datNgheBat, thu, soThe: () => the.size, the: () => [...the.keys()] };
