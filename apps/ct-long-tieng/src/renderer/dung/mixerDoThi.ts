/**
 * J5 — phần WebAudio dùng chung của mixer: nạp AudioWorklet dải kênh, tạo nút, sổ đồng hồ (đỉnh + LUFS momentary / short-term).
 * Đồ thị trực tiếp nằm ở `ngheNhuXuat.ts` (cắm các nút này vào ba bus + master); bản dựng ngoại tuyến để đo đối chiếu ở
 * `mixerDoiChieu.ts`.
 */
import { DAI_MAC_DINH, kenhCua, lufsCuaKhoi, MASTER_MAC_DINH, type DaiKenh, type KenhId, type Mixer } from '../../shared/mixer';
import type { KhoiDo } from '../../shared/mixerDsp';

export type KenhDo = KenhId | 'master';
export const KENH_DO: KenhDo[] = ['giong', 'nhac', 'sfx', 'master'];

const daNap = new WeakMap<BaseAudioContext, Promise<boolean>>();
/** Nạp script worklet vào ngữ cảnh (một lần). Lỗi ⇒ false: đồ thị chạy như chưa có mixer. */
export function napWorklet(ctx: BaseAudioContext): Promise<boolean> {
  let p = daNap.get(ctx);
  if (!p) {
    p = import('./mixerWorklet.ts?worker&url').then((m) => ctx.audioWorklet.addModule(m.default)).then(() => true, (e) => { console.warn('[mixer] không nạp được AudioWorklet', e); return false; });
    daNap.set(ctx, p);
  }
  return p;
}

/** Nút dải kênh (stereo vào, stereo ra). Gọi sau khi `napWorklet` xong. */
export function taoNutDai(ctx: BaseAudioContext, khiDo?: (kh: KhoiDo[]) => void): AudioWorkletNode {
  const n = new AudioWorkletNode(ctx, 'ctlt-dai-kenh', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit' });
  if (khiDo) n.port.onmessage = (e: MessageEvent) => { const d = e.data as { kieu?: string; khoi?: KhoiDo[] } | null; if (d?.kieu === 'do' && d.khoi) khiDo(d.khoi); };
  return n;
}

/** Master của mixer có khác đường cũ không (khác ⇒ bộ chặn đỉnh chạy trong worklet theo trần riêng). */
export const masterRieng = (m: Mixer | null | undefined): boolean => !!m && (m.master.chan.bat !== MASTER_MAC_DINH.chan.bat || m.master.chan.tran !== MASTER_MAC_DINH.chan.tran);

/** Dải gửi cho nút của kênh `id` (null = cho qua, chỉ đo). */
export function daiCuaNut(m: Mixer | null | undefined, id: KenhDo): DaiKenh | null {
  if (id === 'master') return masterRieng(m) ? { ...DAI_MAC_DINH, chan: m!.master.chan } : null;
  return kenhCua(m, id);
}

// ── Sổ đồng hồ ──────────────────────────────────────────────────────────────────────────────────────────────────

export interface SoDongHo { dinhDb: number; dinhGiuDb: number; mLufs: number; sLufs: number; luc: number }
const TRONG: SoDongHo = { dinhDb: -Infinity, dinhGiuDb: -Infinity, mLufs: -Infinity, sLufs: -Infinity, luc: 0 };
const so: Record<KenhDo, { nl: number[]; dinh: number; giu: number; luc: number }> = {
  giong: { nl: [], dinh: 0, giu: 0, luc: 0 }, nhac: { nl: [], dinh: 0, giu: 0, luc: 0 }, sfx: { nl: [], dinh: 0, giu: 0, luc: 0 }, master: { nl: [], dinh: 0, giu: 0, luc: 0 },
};
const db = (x: number): number => (x > 0 ? 20 * Math.log10(x) : -Infinity);

export function ghiDo(id: KenhDo, kh: KhoiDo[]): void {
  const s = so[id];
  for (const k of kh) { s.nl.push(k.nangLuong); s.dinh = k.dinh; if (k.dinh > s.giu) s.giu = k.dinh; }
  if (s.nl.length > 30) s.nl.splice(0, s.nl.length - 30);
  s.luc = performance.now();
}
/** Số đang hiện của một kênh; quá 0,5 s không có khối mới (đồ thị dừng) ⇒ kim về −∞, giữ đỉnh. */
export function docDongHo(id: KenhDo): SoDongHo {
  const s = so[id];
  if (!s.luc) return TRONG;
  const cu = performance.now() - s.luc > 500;
  return { dinhDb: cu ? -Infinity : db(s.dinh), dinhGiuDb: db(s.giu), mLufs: cu ? -Infinity : lufsCuaKhoi(s.nl, 4), sLufs: cu ? -Infinity : lufsCuaKhoi(s.nl, 30), luc: s.luc };
}
export function datLaiDinh(): void { for (const id of KENH_DO) so[id].giu = 0; }
export function xoaDongHo(): void { for (const id of KENH_DO) { so[id].nl = []; so[id].dinh = 0; so[id].giu = 0; so[id].luc = 0; } }
