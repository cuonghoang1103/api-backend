/**
 * Máy phát tiếng động của khoá học (nạp lười từ index.ts). Mỗi tiếng kết xuất sẵn bằng OfflineAudioContext rồi giữ trong bộ nhớ,
 * nên lúc bấm chỉ còn `start()`. Đường ra: từng tiếng → tổng (to nhỏ theo tình huống) → chặn đỉnh −3 dBFS → loa.
 */
import { dangCoLuotPhat, dangPhatTieng } from '@/components/sach-hoc/audio';
import { robotVuaNoi } from '@/lib/banTieng';
import { dangGhiAm, ngheGhiAm } from '@/components/sach-hoc/useMicro';
import { doanPhat, duocKeu, heSo } from './quyTac';
import { tepTinh } from '@/components/sach-hoc/moiTruong';
import { gotTep, ketXuat, TIENG, type TenTieng } from './tieng';
import { dangIm, layCaiDat, type LuaKeu } from './index';

type Dang = { ten: TenTieng; s: AudioBufferSourceNode; g: GainNode; mo?: boolean };
const kho = new Map<string, Promise<AudioBuffer>>();
const san = new Map<string, AudioBuffer>();
const lan = new Map<TenTieng, number>();
let dang: Dang[] = [];
let ac: AudioContext | null = null, tong: GainNode | null = null, tongNen: GainNode | null = null;
let nhip: ReturnType<typeof setInterval> | undefined, ngu: ReturnType<typeof setTimeout> | undefined;
let nen: { ten: TenTieng; d?: Dang } | null = null;
const TOI_DA = 4;

async function dung(ten: TenTieng, ban: number): Promise<AudioBuffer> {
  const ds = TIENG[ten].tep, t = ds?.[ban % ds.length];
  if (t) {
    try {
      const r = await fetch(tepTinh(`/sounds/khoa-hoc/${t[0]}.mp3`));
      if (r.ok) return gotTep(await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer()), t[1]);
    } catch { /* mất mạng: dùng bản tổng hợp */ }
  }
  return ketXuat(ten, ban * 97 + ten.length * 13 + ten.charCodeAt(0));
}
/** Số bản khác nhau của một tiếng. */
const soBan = (ten: TenTieng) => TIENG[ten].tep?.length ?? 2;
function lay(ten: TenTieng, ban: number): Promise<AudioBuffer> {
  const k = `${ten}:${ban}`;
  let p = kho.get(k);
  if (!p) { p = dung(ten, ban); kho.set(k, p); p.then((b) => san.set(k, b), () => kho.delete(k)); }
  return p;
}
/** Dựng sẵn vài tiếng sắp dùng, lần lượt cho nhẹ máy. */
export async function chuanBi(ds: readonly TenTieng[]): Promise<void> { for (const t of ds) await lay(t, 0).catch(() => undefined); }

/** Thẳng tới 0,5 rồi cong dần, không bao giờ quá 0,7 (−3,1 dBFS). */
export function duongChan(n = 4097): Float32Array<ArrayBuffer> {
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x); c[i] = a <= 0.5 ? x : Math.sign(x) * (0.5 + 0.2 * Math.tanh((a - 0.5) / 0.2)); }
  return c;
}
function dungMay(a: AudioContext) {
  if (ac === a) return;
  ac = a; tong = a.createGain(); tongNen = a.createGain(); tong.gain.value = 0; tongNen.gain.value = 0;
  const chan = a.createWaveShaper(); chan.curve = duongChan();
  tong.connect(chan); tongNen.connect(chan); chan.connect(a.destination);
}

const coVideo = () => {
  for (const v of document.querySelectorAll<HTMLMediaElement>('video, audio')) if (!v.paused && !v.ended && !v.muted && v.volume > 0) return true;
  // Khung YouTube không cho biết đang chạy hay dừng: người học vừa bấm vào khung thì coi như đang xem.
  return document.activeElement?.tagName === 'IFRAME';
};
const mucLuc = (giong: boolean, to = layCaiDat().to) => heSo({ bat: layCaiDat().bat, to, an: document.hidden, ghiAm: dangGhiAm(), im: dangIm(), giong });
const dich = [-1, -1];
function chinh(gap = false) {
  if (!ac || !tong || !tongNen) return;
  const v = robotVuaNoi() || coVideo(), t = ac.currentTime; // CuongMini nói thì cũng nhường như nhường giọng đọc
  // Đặt kim, bụi đĩa: chỉ nhường lúc giọng đang cất lên. Còn lại nhường suốt lượt đọc, kể cả quãng nghỉ của bài nghe.
  const mot = mucLuc(v || (dang.some((d) => d.mo) ? dangPhatTieng() : dangCoLuotPhat()));
  const nenTo = nen?.ten === 'buiDia' ? mucLuc(v || dangPhatTieng()) : mucLuc(v || dangCoLuotPhat(), (nen && layCaiDat().nen[nen.ten]) ?? 0);
  [mot, nenTo].forEach((m, i) => {
    const g = (i ? tongNen : tong)!.gain;
    if (!gap && m === dich[i]) return;
    g.cancelScheduledValues(t);
    if (gap || m === 0) g.setValueAtTime(m, t); else g.setTargetAtTime(m, t, m < dich[i] ? 0.04 : 0.25);
    dich[i] = m;
  });
  if (m0() && dang.length) dungHet();
}
const m0 = () => mucLuc(false) === 0;
function canh() {
  clearTimeout(ngu);
  nhip ??= setInterval(() => {
    chinh();
    if (dang.length || nen?.d) return;
    clearInterval(nhip); nhip = undefined;
    ngu = setTimeout(() => { if (!dang.length && !nen?.d) void ac?.suspend().catch(() => {}); }, 15_000);
  }, 100);
}
function tat(d: Dang, cham = 0.02) {
  dang = dang.filter((x) => x !== d);
  if (!ac) return;
  d.g.gain.cancelScheduledValues(ac.currentTime); d.g.gain.setTargetAtTime(0, ac.currentTime, cham);
  try { d.s.stop(ac.currentTime + cham * 6); } catch { /* đã dừng */ }
}
function dungHet() { [...dang].forEach((d) => tat(d, 0.008)); }

/** Trình duyệt chưa cho phát (chưa có cú bấm nào) thì bỏ hẳn: không để tiếng dồn lại rồi kêu muộn. */
async function thuc(a: AudioContext): Promise<boolean> {
  if (a.state === 'running') return true;
  await Promise.race([a.resume().catch(() => {}), new Promise((ok) => setTimeout(ok, 350))]);
  return (a.state as string) === 'running';
}

export async function phat(a: AudioContext, ten: TenTieng, o: LuaKeu): Promise<boolean> {
  const T = TIENG[ten], bam = performance.now() / 1000;
  if (!duocKeu(bam, lan.get(ten), T.gian ?? 0.09)) return false;
  lan.set(ten, bam);
  dungMay(a);
  if (m0()) return false;
  const n = soBan(ten), nhom = Array.from({ length: n }, (_, i) => i).filter((i) => i === 0 || san.has(`${ten}:${i}`));
  const ban = nhom[Math.floor(Math.random() * nhom.length)];
  const b = san.get(`${ten}:${ban}`) ?? await lay(ten, ban);
  if (!(await thuc(a)) || m0() || !tong) return false;
  const cho = performance.now() / 1000 - bam;
  const it = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Tiếng có hẹn giờ thì trừ phần đã chờ; tiếng khớp hoạt ảnh thì hỏi hoạt ảnh đang ở đâu; tiếng bấm thì phát từ đầu.
  const sau = it ? 0 : Math.max(0, (o.sau ?? 0) - cho);
  const d = doanPhat(b.duration, { tre: o.daChay?.() ?? 0, it, gon: T.gon });
  if (!d) return false;
  for (let i = 1; i < n; i++) void lay(ten, i).catch(() => undefined); // các bản khác cho lần sau khỏi giống hệt
  dang.filter((x) => x.ten === ten).forEach((x) => tat(x));
  while (dang.length >= TOI_DA) tat(dang[0]);
  const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + sau, lech = T.lech ?? 0.03;
  s.buffer = b; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * lech;
  const to = lech ? 0.88 + Math.random() * 0.12 : 1, het = t + d.dai / s.playbackRate.value;
  g.gain.setValueAtTime(d.tu > 0 ? 0 : to, t); if (d.tu > 0) g.gain.linearRampToValueAtTime(to, t + 0.012);
  if (d.tu + d.dai < b.duration - 0.01) { g.gain.setValueAtTime(to, het - 0.05); g.gain.linearRampToValueAtTime(0, het); }
  s.connect(g).connect(tong); s.start(t, d.tu, d.dai);
  const m: Dang = { ten, s, g, mo: o.truocGiong };
  s.onended = () => { dang = dang.filter((x) => x !== m); g.disconnect(); };
  dang.push(m); chinh(dang.length === 1); canh();
  return true;
}

/** Tiếng nền chạy vòng; null = tắt. Đổi sang nền khác thì nền cũ tắt dần. */
export async function datNen(a: AudioContext, ten: TenTieng | null): Promise<void> {
  if (nen?.ten === ten) return;
  const cu = nen?.d;
  if (cu) tat(cu, 0.15);
  nen = ten ? { ten } : null;
  if (!ten) return;
  const toi = nen;
  dungMay(a);
  const b = await lay(ten, 0).catch(() => null);
  const duoc = b && (await thuc(a));
  if (nen !== toi) return;
  if (!b || !duoc || !tongNen) { nen = null; return; }
  const s = a.createBufferSource(), g = a.createGain();
  s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, a.currentTime); g.gain.setTargetAtTime(1, a.currentTime, 0.3);
  s.connect(g).connect(tongNen); s.start(0, Math.random() * b.duration);
  toi!.d = { ten, s, g }; chinh(); canh();
}

/** Mức vừa đổi, vừa vào bài có giờ… */
export const capNhat = () => chinh(true);
// Micro vừa mở: cắt ngay, trước khi máy ghi kịp chạy.
ngheGhiAm(() => chinh(true));
document.addEventListener('visibilitychange', () => {
  chinh(true);
  if (document.hidden) { dungHet(); void ac?.suspend().catch(() => {}); } else if (nen?.d) void ac?.resume().catch(() => {});
});
