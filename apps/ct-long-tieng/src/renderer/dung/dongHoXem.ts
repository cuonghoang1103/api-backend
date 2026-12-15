/**
 * UI04 — sổ đồng hồ mức SỐNG của khung xem trước: đọc mẫu thời gian thật từ các điểm đo của đồ thị "Nghe như bản xuất"
 * (`layDauDo` trong ngheNhuXuat.ts) ~25 lần/giây, qua đạn đạo + giữ đỉnh (`dongHoMuc.ts`), rồi báo cho dải kênh trên rãnh tiếng
 * và mixer dock. Không ai nghe ⇒ không chạy. Đồ thị chưa có (nghe như bản xuất tắt) ⇒ kim rơi về im, `coDo()` = false.
 */
import { useSyncExternalStore } from 'react';
import { buocDongHo, datLaiGiu, DONG_HO_IM, gopKenh, khacDangKe, mucCuaMau, type DongHoKenh } from './dongHoMuc';
import { layDauDo, type DiemDo } from './ngheNhuXuat';

export type SoDo = Record<DiemDo, DongHoKenh>;
export const DIEM_DO: DiemDo[] = ['giong', 'nhac', 'sfx', 'master'];

const IM: SoDo = { giong: DONG_HO_IM, nhac: DONG_HO_IM, sfx: DONG_HO_IM, master: DONG_HO_IM };
type LR = { l: DongHoKenh; r: DongHoKenh };
/** Trạng thái đạn đạo bên trong (đổi mỗi nhịp) và bản đã công bố cho React (chỉ đổi khi khác đủ để vẽ lại). */
let trong: SoDo = IM;
let trongLR: LR = { l: DONG_HO_IM, r: DONG_HO_IM };
let so: SoDo = IM;
let soLR: LR = trongLR;
let co = false;
const nghe = new Set<() => void>();
let hen: number | null = null;
let lan = 0;
const bo = new Float32Array(2048);

function doMot(a: AnalyserNode): { dinh: number; rms: number } {
  const n = Math.min(bo.length, a.fftSize);
  const b = n === bo.length ? bo : bo.subarray(0, n);
  a.getFloatTimeDomainData(b);
  return mucCuaMau(b);
}

function nhip(): void {
  const bay = performance.now();
  const dt = lan ? bay - lan : 0;
  lan = bay;
  const dd = layDauDo();
  let doi = !!dd !== co;
  co = !!dd;
  const moi = { ...trong };
  for (const k of DIEM_DO) {
    let d: { dinh: number; rms: number } | null = null;
    if (dd) {
      const l = doMot(dd[k].l);
      const r = doMot(dd[k].r);
      d = gopKenh([l, r]);
      if (k === 'master') trongLR = { l: buocDongHo(trongLR.l, l, bay, dt), r: buocDongHo(trongLR.r, r, bay, dt) };
    } else if (k === 'master') trongLR = { l: buocDongHo(trongLR.l, null, bay, dt), r: buocDongHo(trongLR.r, null, bay, dt) };
    moi[k] = buocDongHo(trong[k], d, bay, dt);
    if (khacDangKe(moi[k], so[k])) doi = true;
  }
  trong = moi;
  if (khacDangKe(trongLR.l, soLR.l) || khacDangKe(trongLR.r, soLR.r)) doi = true;
  if (doi) { so = trong; soLR = trongLR; for (const f of nghe) f(); }
}

function batDau(): void { if (hen === null) { lan = 0; hen = window.setInterval(nhip, 40); } }
function dung(): void { if (hen !== null) { window.clearInterval(hen); hen = null; } }

const dangKy = (f: () => void) => {
  nghe.add(f);
  batDau();
  return () => { nghe.delete(f); if (!nghe.size) dung(); };
};
const chup = () => so;

/** Số đo đang hiện của bốn điểm (vẽ lại khi đổi ≥ 0,25 dB). */
export function useDongHo(): SoDo { return useSyncExternalStore(dangKy, chup, chup); }
/** Master L / R. */
export function useDongHoLR(): { l: DongHoKenh; r: DongHoKenh } { return useSyncExternalStore(dangKy, () => soLR, () => soLR); }
/** Đồ thị đo có đang chạy không. */
export function coDo(): boolean { return co; }
/** Bấm vào đồng hồ: đặt lại vạch giữ đỉnh + đèn cắt (một điểm hoặc tất cả). */
export function datLaiDongHo(k?: DiemDo): void {
  trong = { ...trong };
  for (const x of k ? [k] : DIEM_DO) trong[x] = datLaiGiu(trong[x]);
  if (!k || k === 'master') trongLR = { l: datLaiGiu(trongLR.l), r: datLaiGiu(trongLR.r) };
  so = trong; soLR = trongLR;
  for (const f of nghe) f();
}
