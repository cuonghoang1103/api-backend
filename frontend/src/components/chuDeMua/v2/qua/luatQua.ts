/** Luật và phép tính của cảnh ông Noel tặng quà: lúc nào ném, quà rơi theo đường nào, nhớ gì trong máy. Có test (quaNoel.test.ts). Ngày nào có Noel do lib/chuDeMua/leHoi.ts quyết, ở đây không ghi ngày. */

/** Từ lần thứ hai trong phiên: bao nhiêu phần số lần ông Noel bay qua thì có quà. */
export const TI_LE_SAU = 0.35;
/** Không ai bấm thì cất quà xuống cạnh chân. */
export const CHO_TOI_DA = 40_000;
export interface LucNem { /** số quà đã thả trong phiên này */ daNem: number; /** hộp lần trước còn nằm cạnh chân */ conHop: boolean; an: boolean; /** khung chat đang mở hay đang trả lời */ ban: boolean; cuon: boolean; go: boolean; hopThoai: boolean; /** đang xem video, toàn màn hình */ video: boolean; /** thấy CuongMini trong màn hình */ coRobot: boolean; ngau: number }
/** Phiên này đáng có quà ở chuyến này không: chuyến đầu chắc chắn có, sau đó thỉnh thoảng. */
export const denLuot = (c: Pick<LucNem, 'daNem' | 'conHop' | 'ngau'>): boolean => !c.conHop && (c.daNem === 0 || c.ngau < TI_LE_SAU);
/** Ngay lúc này diễn có làm phiền ai không. */
export const ranh = (c: Omit<LucNem, 'daNem' | 'conHop' | 'ngau'>): boolean => c.coRobot && !c.an && !c.ban && !c.cuon && !c.go && !c.hopThoai && !c.video;

export interface Duong { /** giây */ T: number; tai: (t: number) => { x: number; y: number; xoay: number; ti: number } }
/** Quà được tung nhẹ lên rồi rơi. Ngang thì chậm dần (gió cản) nên đoạn cuối gần như rơi thẳng vào tay, không quệt ngang người. Nhỏ dần về phía xe, to dần khi tới gần. */
export function duongRoi(x0: number, y0: number, x1: number, y1: number): Duong {
  const H = Math.max(40, y1 - y0), len = Math.min(34, H * 0.16), T = Math.min(2.05, Math.max(1.6, 1.25 + H / 800)), s = (Math.sqrt(2 * len) + Math.sqrt(2 * len + 2 * H)) / T, g = s * s, v = Math.sqrt(2 * g * len);
  return { T, tai: (t0) => { const t = Math.min(T, Math.max(0, t0)), u = t / T; return { x: x0 + (x1 - x0) * (1 - (1 - u) ** 2.2), y: y0 + (y1 - y0 < 40 ? (y1 - y0) * u : -v * t + (g * t * t) / 2), xoay: -20 * Math.sin(u * Math.PI * 2.5) * (1 - u) ** 0.55, ti: 0.5 + 0.5 * Math.min(1, u / 0.62) }; } };
}
/** Các khung cho Element.animate: vị trí tính sẵn, trình duyệt tự chạy ở luồng hợp thành. */
export const khungRoi = (d: Duong, n = 44) => Array.from({ length: n + 1 }, (_, i) => { const p = d.tai((d.T * i) / n); return { transform: `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.xoay.toFixed(1)}deg) scale(${p.ti.toFixed(3)})` }; });

/** Xe đi đều từ -260 px tới hết màn thêm 40 px (muaV2.module.css, `bay`): còn bao lâu (ms) nữa thì điểm `x` cách mép trái xe `lech` px tới nơi. */
export const conBaoLau = (xeTrai: number, lech: number, x: number, rong: number, giay: number): number => ((x - lech - xeTrai) / ((rong + 300) / giay)) * 1000;

const PHIEN = 'qn.nem', MAY = 'qn.mo'; let tam = 0;
export const docNem = (): number => { try { return Number(sessionStorage.getItem(PHIEN)) || 0; } catch { return tam; } };
export const ghiNem = (): void => { tam = docNem() + 1; try { sessionStorage.setItem(PHIEN, String(tam)); } catch { /* chế độ riêng tư */ } };
export interface DaMo { so: number; /** những lời chúc đã gặp, mới nhất ở cuối */ gap: number[] }
export function docMo(tho?: string | null): DaMo { try { const j = JSON.parse((tho === undefined ? localStorage.getItem(MAY) : tho) ?? ''); return { so: Number(j.so) || 0, gap: Array.isArray(j.gap) ? j.gap.filter(Number.isInteger) : [] }; } catch { return { so: 0, gap: [] }; } }
export function ghiMo(i: number, tong: number): void { const c = docMo(); try { localStorage.setItem(MAY, JSON.stringify({ so: c.so + 1, gap: [...c.gap.filter((x) => x !== i), i].slice(-(tong - 1)) })); } catch { /* chế độ riêng tư */ } }
/** Lời chúc chưa gặp gần đây. */
export function chonLoiChuc(tong: number, gap: readonly number[], ngau = Math.random()): number { const ds = Array.from({ length: tong }, (_, i) => i).filter((i) => !gap.includes(i)); const d = ds.length ? ds : [0]; return d[Math.min(d.length - 1, Math.floor(ngau * d.length))]; }
