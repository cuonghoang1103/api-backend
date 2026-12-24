/** Cái cây mùa xuân: lớn theo việc học thật. Phần tính và kịch bản, thuần, có test. */
import { TAY } from '../../cuongmini/dang';
import type { BuocKich } from './kich';
import { CO_MINI, TI } from './tayMini';

// ── Cây lớn tới đâu ──
export type MucCay = 1 | 2 | 3;
export interface Cay { muc: MucCay; /** số bông vẽ trên cây */ bong: number; chim: boolean; to: boolean }
/** Mỗi điểm một bông. 5 bông thành cây non, 25 bông thành cây lớn và chim về, 40 bông chim làm tổ. Vẽ tối đa 60 bông, số thật vẫn ghi ở lời nhắc. */
export const cayCua = (diem: number): Cay => ({ muc: diem >= 25 ? 3 : diem >= 5 ? 2 : 1, bong: Math.max(0, Math.min(60, Math.floor(diem))), chim: diem >= 25, to: diem >= 40 });
/** Bông mới nở từ lần xem trước, tối đa 6 bông nở cùng lúc cho khỏi rối. Chưa xem bao giờ thì không có bông nào "mới". */
export const bongMoi = (diem: number, lanTruoc: number | null): number => (lanTruoc == null ? 0 : Math.max(0, Math.min(6, cayCua(diem).bong - cayCua(lanTruoc).bong)));

// ── Điều nhớ trong trình duyệt ──
export interface NhoCay { /** số ngày khách đã ghé */ ngay: number; /** ngày ghé gần nhất, để mỗi ngày tính một lần */ cuoi: string; /** điểm lúc xem lần trước */ thay: number | null; /** ngày đã tưới gần nhất */ tuoi: string }
export const TRONG: NhoCay = { ngay: 0, cuoi: '', thay: null, tuoi: '' };
export function docNho(tho: string | null): NhoCay { try { const o = JSON.parse(tho ?? '') as Partial<NhoCay>; return { ngay: Number.isFinite(o.ngay) ? Math.max(0, Math.floor(o.ngay as number)) : 0, cuoi: typeof o.cuoi === 'string' ? o.cuoi : '', thay: typeof o.thay === 'number' ? o.thay : null, tuoi: typeof o.tuoi === 'string' ? o.tuoi : '' }; } catch { return TRONG; } }
/** Ghé trong một ngày mới thì thêm một. Nghỉ bao lâu cũng không trừ. */
export const ghe = (n: NhoCay, homNay: string): NhoCay => (n.cuoi === homNay ? n : { ...n, ngay: n.ngay + 1, cuoi: homNay });
export const loiCay = (diem: number, khach: boolean) => khach
  ? { vi: `Cây của bạn có ${diem} bông, mỗi ngày ghé thêm một bông. Đăng nhập thì cây lớn theo bài bạn học xong.`, en: `Your tree has ${diem} ${diem === 1 ? 'blossom' : 'blossoms'}, one more each day you visit. Sign in and it grows with the lessons you finish.` }
  : diem === 0 ? { vi: 'Học xong một bài là cây nở bông đầu tiên.', en: 'Finish one lesson and the first blossom opens.' }
    : { vi: `Cây của bạn có ${diem} bông, mỗi bài học xong là một bông.`, en: `Your tree has ${diem} ${diem === 1 ? 'blossom' : 'blossoms'}, one for every lesson you finish.` };

// ── Kịch bản CuongMini ──
/** Bề ngang sân và mép trái của cây theo cách bày; gốc cây cách mép trái cây 70, ụ đất bắt đầu ở 29. */
export const SAN_XUAN = [{ rong: 400, cay: 252, xa: 34 }, { rong: 296, cay: 152, xa: 22 }] as const;
/** Lúc nghiêng, đầu vòi cách bàn tay chừng này sang phải. */
export const VOI = 13;
export type DangXuan = 'nghi' | 'xem' | 'ngoi' | 'di' | 'cam' | 'tuoi' | 'khen';
export interface BuocXuan extends BuocKich { dang: DangXuan; k: number; x: number; trai?: boolean; /** bình ở tay, hay đặt dưới đất cách mép trái CuongMini chừng này */ binh: 'tay' | number }
/** Đứng ở đâu để nước rơi đúng vào ụ đất. */
export const choTuoi = (bo: number) => { const s = SAN_XUAN[bo] ?? SAN_XUAN[0]; return Math.max(0, Math.round(s.cay + 42 - VOI - TAY.cam[1].phai[0] * TI)); };
const buoc = (tu: number, toi: number, trai = false): BuocXuan[] => { const n = Math.max(1, Math.min(6, Math.round(Math.abs(toi - tu) / 24))); return toi === tu ? [] : Array.from({ length: n }, (_, i) => ({ ms: 280, dang: 'di', k: i % 4, x: Math.round(tu + ((toi - tu) * (i + 1)) / n), trai, binh: 'tay' })); };
/** Chỗ đặt bình: ngay bên trái chân, đúng chỗ tay với xuống. */
const DE = -20;
/** Mỗi ngày một lần (và khi người xem bấm vào cây): cầm bình tới gốc cây, tưới, mừng, quay về. */
export function kichTuoi(bo: number): BuocXuan[] {
  const xa = SAN_XUAN[bo]?.xa ?? 34, t = choTuoi(bo); return [{ ms: 1500, dang: 'xem', k: 0, x: xa, binh: DE }, { ms: 520, dang: 'cam', k: 1, x: xa, trai: true, binh: 'tay' }, { ms: 420, dang: 'cam', k: 1, x: xa, binh: 'tay' }, ...buoc(xa, t), { ms: 420, dang: 'cam', k: 1, x: t, binh: 'tay' }, { ms: 2700, dang: 'tuoi', k: 1, x: t, binh: 'tay' },
    { ms: 700, dang: 'cam', k: 1, x: t, binh: 'tay' }, { ms: 420, dang: 'cam', k: 1, x: t, trai: true, binh: 'tay' }, { ms: 1900, dang: 'khen', k: 0, x: t, binh: DE }, { ms: 420, dang: 'cam', k: 1, x: t, trai: true, binh: 'tay' }, ...buoc(t, xa, true)];
}
/** Ngày thường: ngắm cây, ngồi nghỉ. Mỗi dáng giữ lâu, gần như đứng yên. */
export const kichNghi = (bo: number): BuocXuan[] => { const x = SAN_XUAN[bo]?.xa ?? 34; return [{ ms: 9000, dang: 'nghi', k: 0, x, binh: DE }, { ms: 12_000, dang: 'xem', k: 0, x, binh: DE }, { ms: 22_000, dang: 'ngoi', k: 0, x, binh: DE }]; };
