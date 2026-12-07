'use client';

/**
 * Âm thanh "cute" của màn nổi bật trang chủ (giai đoạn 7b) — TỰ TỔNG HỢP bằng WebAudio, không tải tệp nào.
 *
 * Luật (chủ web dặn 07/12/2026):
 *  1. KHÔNG BAO GIỜ kêu lúc tải trang. `AudioContext` chỉ được TẠO bên trong một sự kiện có thao tác thật của người
 *     dùng (pointerdown / keydown / click) — trình duyệt cũng chỉ cho `resume()` lúc đó. Trước lần thao tác đầu, rê chuột
 *     (hover) không tạo gì, không kêu gì.
 *  2. Mặc định: BẬT nhưng chỉ kêu sau lần tương tác đầu. Người dùng tắt ⇒ nhớ trong localStorage (`ct-am-thanh` = 'tat').
 *  3. `prefers-reduced-motion: reduce` ⇒ mặc định TẮT (ai đã chọn "giảm chuyển động" thường cũng không muốn hiệu ứng);
 *     vẫn bật lại được bằng nút, và lựa chọn đó được nhớ.
 *  4. Âm lượng nhỏ (đỉnh ~0,07), mỗi tiếng < 0,5 s, tiếng hover cách nhau ≥ 140 ms — không thành tiếng ồn khi rê qua lại.
 *
 * Tôn trọng cài đặt âm thanh giao diện chung (`lib/amThanhUi.ts`, /settings/notifications): tắt ở đó ⇒ ở đây cũng im;
 * âm lượng nhân theo mức âm lượng chung. Các phần tử có tiếng riêng gắn `data-im` để hệ chung không kêu chồng tiếng "click".
 *
 * Kiểm thử: `window.__ctAmThanhCute` cho biết đã tạo AudioContext chưa (`daTao`) và đã kêu bao nhiêu lần (`soLan`).
 */

import { docCaiDat } from '@/lib/amThanhUi';

export type KieuTieng = 'pop' | 'bip' | 'chuong';

const KHOA = 'ct-am-thanh';
const SU_KIEN = 'ct-am-thanh-doi';

type TrangThai = { daTao: boolean; soLan: number; daTuongTac: boolean };

let ctx: AudioContext | null = null;
let daTuongTac = false;
let lanCuoiHover = 0;
let daNghe = false;

function trangThai(): TrangThai {
  const w = window as Window & { __ctAmThanhCute?: TrangThai };
  if (!w.__ctAmThanhCute) w.__ctAmThanhCute = { daTao: false, soLan: 0, daTuongTac: false };
  return w.__ctAmThanhCute;
}

function giamChuyenDong(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/** Âm thanh có đang bật không (lựa chọn đã nhớ, nếu chưa chọn: bật — trừ khi người dùng giảm chuyển động). */
export function amThanhDangBat(): boolean {
  if (typeof window === 'undefined') return false;
  if (!docCaiDat().bat) return false;
  try {
    const v = localStorage.getItem(KHOA);
    if (v === 'bat') return true;
    if (v === 'tat') return false;
  } catch {
    /* localStorage bị chặn ⇒ theo mặc định */
  }
  return !giamChuyenDong();
}

export function datAmThanh(bat: boolean) {
  try {
    localStorage.setItem(KHOA, bat ? 'bat' : 'tat');
  } catch {
    /* bỏ qua */
  }
  window.dispatchEvent(new Event(SU_KIEN));
}

export function ngheDoiAmThanh(cb: () => void): () => void {
  window.addEventListener(SU_KIEN, cb);
  const st = (e: StorageEvent) => e.key === KHOA && cb();
  window.addEventListener('storage', st);
  return () => {
    window.removeEventListener(SU_KIEN, cb);
    window.removeEventListener('storage', st);
  };
}

/** Gắn MỘT lần: ghi nhận lần thao tác thật đầu tiên trên trang (chỉ lúc đó mới tạo AudioContext, không kêu). */
export function ganNgheTuongTac() {
  if (daNghe || typeof window === 'undefined') return;
  daNghe = true;
  const danh = () => {
    daTuongTac = true;
    trangThai().daTuongTac = true;
    // Đang ở trong một thao tác thật ⇒ được phép tạo/đánh thức AudioContext (chưa kêu gì) để lần rê chuột sau có tiếng.
    if (amThanhDangBat()) layCtx();
    window.removeEventListener('pointerdown', danh, true);
    window.removeEventListener('keydown', danh, true);
  };
  window.addEventListener('pointerdown', danh, true);
  window.addEventListener('keydown', danh, true);
}

/** Tạo/đánh thức AudioContext — CHỈ gọi từ trong một trình xử lý thao tác thật (click/pointerdown/keydown). */
function layCtx(): AudioContext | null {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
    return ctx;
  }
  const AC = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    trangThai().daTao = true;
    return ctx;
  } catch {
    return null;
  }
}

/** Một nốt: dao động + đường bao âm lượng (tấn công 6 ms, tắt dần theo hàm mũ). */
function not(c: AudioContext, t0: number, tan: number, dai: number, kieu: OscillatorType, to: number, truotXuong?: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = kieu;
  o.frequency.setValueAtTime(tan, t0);
  if (truotXuong) o.frequency.exponentialRampToValueAtTime(truotXuong, t0 + dai * 0.8);
  // Âm lượng chung (mặc định 0,6) ⇒ hệ số 1 ở mức mặc định.
  const amLuong = Math.max(0.0002, to * (docCaiDat().amLuong / 0.6));
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(amLuong, t0 + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dai + 0.02);
}

function phat(c: AudioContext, kieu: KieuTieng) {
  const t = c.currentTime + 0.005;
  if (kieu === 'pop') {
    // "bốp" nhỏ như bong bóng: sin trượt từ cao xuống, rất ngắn.
    not(c, t, 920, 0.11, 'sine', 0.07, 380);
  } else if (kieu === 'bip') {
    // "bíp" kiểu máy game 8-bit: hai nốt vuông, âm lượng thấp hơn vì sóng vuông chói hơn.
    not(c, t, 1318.5, 0.07, 'square', 0.025);
    not(c, t + 0.075, 1760, 0.09, 'square', 0.022);
  } else {
    // "chuông nhỏ": hợp âm rải Đô–Mi–Son (C6–E6–G6), mỗi nốt thêm một bội âm ×2 rất nhẹ cho tiếng leng keng.
    [1046.5, 1318.5, 1568].forEach((f, i) => {
      const t0 = t + i * 0.085;
      not(c, t0, f, 0.42, 'sine', 0.06);
      not(c, t0, f * 2, 0.22, 'sine', 0.012);
    });
  }
  trangThai().soLan += 1;
}

/**
 * Kêu khi rê chuột/đưa tiêu điểm: CHỈ khi người dùng đã thao tác ít nhất một lần, âm thanh bật, và AudioContext đã có
 * (được tạo ở một lần bấm trước đó). Không bao giờ tạo AudioContext từ hover.
 */
export function keuHover(kieu: KieuTieng = 'pop') {
  if (typeof window === 'undefined' || !daTuongTac || !ctx || !amThanhDangBat()) return;
  const now = performance.now();
  if (now - lanCuoiHover < 140) return;
  lanCuoiHover = now;
  if (ctx.state !== 'running') return;
  phat(ctx, kieu);
}

/** Kêu khi bấm — đây là chỗ DUY NHẤT được phép tạo AudioContext (đang ở trong sự kiện bấm thật). */
export function keuBam(kieu: KieuTieng = 'chuong') {
  if (typeof window === 'undefined' || !amThanhDangBat()) return;
  daTuongTac = true;
  trangThai().daTuongTac = true;
  const c = layCtx();
  if (c) phat(c, kieu);
}
