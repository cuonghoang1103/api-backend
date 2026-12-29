'use client';

/**
 * Giác quan của CuongMini: cả trang dùng chung một bộ nghe, chỉ gắn khi có robot đang chơi.
 *   · Ba phút rưỡi không ai đụng tới robot ⇒ ngáp rồi ngủ một giấc ngắn. Rê chuột lại gần, bấm vào, hoặc đi lâu mới quay lại trang ⇒ giật mình, dụi mắt, vẫy tay.
 *     Người dùng vẫn đọc trang mà không để ý tới nó thì ngủ chưa tới một phút rồi tự dậy chơi tiếp.
 *   · Đang gõ chữ ⇒ nghiêng đầu tò mò. Con trỏ ở ô mật khẩu ⇒ bịt mắt. Có nhạc ⇒ nhún nhảy. Đang cuộn ⇒ đứng yên cho trang mượt.
 *   · Nơi khác báo chuyện vừa xảy ra bằng `dien('coVu')` (làm đúng quiz), `dien('ngai')` (được cảm ơn).
 * Sự kiện chuột, cuộn chỉ ghi lại mốc giờ, không vẽ lại gì; chỉ báo cho robot khi trạng thái thật sự đổi.
 * Nội dung người dùng gõ KHÔNG được đọc ở đây, chỉ biết là có gõ.
 */
import { useSyncExternalStore } from 'react';
import type { ViecRobot } from './dang';

export const NGU_SAU = 210_000; export const NGU_TOI_DA = 45_000; const NGAP = 2600; const GIAT = 700; const DUI = 1900; const CHAO = 2200; const THOI_GO = 2600;
export type Giac = 'thuc' | 'ngap' | 'ngu' | 'giat' | 'dui' | 'vay';
export interface GiacQuan { giac: Giac; go: boolean; matKhau: boolean; nhac: boolean; su: ViecRobot | null }
const DAU: GiacQuan = { giac: 'thuc', go: false, matKhau: false, nhac: false, su: null };
let tt = DAU; const nghe = new Set<() => void>(); let goBo: (() => void) | null = null;
const doi = (x: Partial<GiacQuan>) => { if ((Object.keys(x) as Array<keyof GiacQuan>).every((k) => tt[k] === x[k])) return; tt = { ...tt, ...x }; nghe.forEach((f) => f()); };

let lucTrang = 0; let lucDung = 0; let lucNgu = 0; let henNgu = 0; let henGo = 0; let henSu = 0; let henCuon = 0; let ngacLuc = 0; let cuon = false;
const hen = (f: () => void, ms: number) => window.setTimeout(f, ms);
/** Các robot đang chơi: tạm dừng hoạt hình của chúng khi trang đang cuộn. */
const dsRobot = new Set<HTMLElement>();
export const themRobot = (el: HTMLElement) => { dsRobot.add(el); return () => { dsRobot.delete(el); }; };
export const dangCuon = () => cuon;
const doiCuon = new Map<object, () => void>();
/** Việc phải vẽ lại (đổi chỗ robot, bật tắt trò) thì đợi trang ngừng cuộn; cùng một chủ thì chỉ giữ việc mới nhất. */
export function khiNgungCuon(chu: object, f: () => void) { if (cuon) doiCuon.set(chu, f); else { doiCuon.delete(chu); f(); } }
/** Thôi không đợi nữa (chủ đã gỡ khỏi trang). */
export const boCho = (chu: object) => { doiCuon.delete(chu); };
const xaCuon = () => { const ds = [...doiCuon.values()]; doiCuon.clear(); ds.forEach((f) => f()); };

/** Một hẹn giờ duy nhất: tới hạn mà vừa có người dùng robot thì hẹn tiếp phần còn thiếu. */
function canhNgu() {
  window.clearTimeout(henNgu);
  henNgu = hen(() => {
    if (Date.now() - lucDung < NGU_SAU - 50 || tt.su || tt.matKhau) { if (tt.su || tt.matKhau) lucDung = Date.now() - NGU_SAU + 8000; canhNgu(); return; }
    doi({ giac: 'ngap', go: false }); henNgu = hen(() => { lucNgu = Date.now(); doi({ giac: 'ngu' }); tuDay(); }, NGAP);
  }, Math.max(50, NGU_SAU - (Date.now() - lucDung)));
}
/** Có người đang xem trang mà không gọi: ngủ đủ giấc thì tự dậy, chơi một lúc rồi lại ngủ. Không có ai thì ngủ luôn. */
function tuDay() {
  henNgu = hen(() => { if (Date.now() - lucTrang < 20_000) { lucDung = Date.now(); doi({ giac: 'dui' }); henNgu = hen(() => { doi({ giac: 'thuc' }); canhNgu(); }, DUI); } else tuDay(); }, NGU_TOI_DA);
}
function tinhDay() {
  window.clearTimeout(henNgu); doi({ giac: 'giat' });
  henNgu = hen(() => { doi({ giac: 'dui' }); henNgu = hen(() => { doi({ giac: 'vay' }); henNgu = hen(() => { doi({ giac: 'thuc' }); canhNgu(); }, CHAO); }, DUI); }, GIAT);
}
/** Người dùng vừa đụng tới robot: rê lại gần, bấm, gõ trong khung chat, vừa có câu trả lời. */
export function dungRobot() {
  lucDung = Date.now(); if (!nghe.size) return;
  if (tt.giac === 'ngu') tinhDay(); else if (tt.giac === 'ngap') { window.clearTimeout(henNgu); doi({ giac: 'thuc' }); canhNgu(); }
}
/** Trang có người: chỉ đánh thức khi họ vừa quay lại sau một lúc đi vắng, đọc bài bình thường thì để yên cho nó ngủ. */
function trangDong() { const nay = Date.now(); const vang = nay - lucTrang; lucTrang = nay; if (tt.giac === 'ngu' && vang > 45_000 && nay - lucNgu > 1500) dungRobot(); }
const laMatKhau = (e: EventTarget | null) => e instanceof HTMLInputElement && e.type === 'password';
const trongKhung = (e: EventTarget | null) => e instanceof Element && !!e.closest('[data-cm-chat], .cmr, .cmr-fab');

function gan() {
  lucTrang = lucDung = Date.now(); const P = { passive: true, capture: true } as const; let an = 0;
  const cuonTrang = () => { trangDong(); if (!cuon) { cuon = true; dsRobot.forEach((e) => { e.dataset.cuon = ''; }); } window.clearTimeout(henCuon); henCuon = hen(() => { cuon = false; dsRobot.forEach((e) => { delete e.dataset.cuon; }); xaCuon(); }, 220); };
  const bam = (e: Event) => { trangDong(); if (trongKhung(e.target)) dungRobot(); };
  const nhap = (e: Event) => { trangDong(); if (trongKhung(e.target)) dungRobot(); if (laMatKhau(e.target) || tt.giac !== 'thuc') return; doi({ go: true }); window.clearTimeout(henGo); henGo = hen(() => doi({ go: false }), THOI_GO); };
  const vao = (e: Event) => { const m = laMatKhau(e.target); if (m && tt.giac !== 'thuc') { window.clearTimeout(henNgu); doi({ giac: 'thuc' }); lucDung = Date.now(); canhNgu(); } doi({ matKhau: m }); }; const ra = () => doi({ matKhau: false });
  const hienLai = () => { const nay = Date.now(); if (document.hidden) { an = nay; return; } if (an && nay - an > 15_000 && tt.giac === 'thuc' && nay - ngacLuc > 10 * 60_000) { ngacLuc = nay; dien('ngacNhien'); } };
  const ds: Array<[EventTarget, string, (e: Event) => void]> = [[window, 'pointermove', trangDong], [window, 'pointerdown', bam], [window, 'keydown', trangDong], [window, 'scroll', cuonTrang], [document, 'input', nhap], [document, 'focusin', vao], [document, 'focusout', ra], [document, 'visibilitychange', hienLai]];
  ds.forEach(([d, t, f]) => d.addEventListener(t, f, P)); if (laMatKhau(document.activeElement)) doi({ matKhau: true }); canhNgu();
  return () => { ds.forEach(([d, t, f]) => d.removeEventListener(t, f, P)); [henNgu, henGo, henSu, henCuon].forEach((h) => window.clearTimeout(h)); cuon = false; xaCuon(); tt = { ...DAU, nhac: tt.nhac }; };
}
const dangKy = (f: () => void) => { nghe.add(f); goBo ??= gan(); return () => { nghe.delete(f); if (!nghe.size) { goBo?.(); goBo = null; } }; };
/** Robot không chơi (cảnh mùa, đầu khung) cũng phải biết lúc nào trang đang cuộn để đứng yên. Trả hàm thôi nghe. */
export const theoCuon = (): (() => void) => dangKy(() => undefined);
const khong = () => () => undefined; const lay = () => tt; const layDau = () => DAU;

/** Đọc giác quan. `bat=false` (avatar tĩnh) thì không nghe gì. */
export const useGiacQuan = (bat: boolean): GiacQuan => useSyncExternalStore(bat ? dangKy : khong, bat ? lay : layDau, layDau);

const DAI_SU: Partial<Record<ViecRobot, number>> = { ngacNhien: 1500, khuya: 7000, ruHoc: 7000 };
/** Cho mọi CuongMini đang chơi trên trang diễn một việc, ngắt việc đang làm. Không có robot nào thì không làm gì. */
export function dien(v: ViecRobot) {
  if (!nghe.size) return; window.clearTimeout(henSu); if (v !== 'khuya' && v !== 'ruHoc') lucDung = Date.now(); // tự nhắc thì không tính là có người dùng tới
  if (tt.giac !== 'thuc') { window.clearTimeout(henNgu); doi({ giac: 'thuc' }); canhNgu(); }
  doi({ su: v }); henSu = hen(() => doi({ su: null }), DAI_SU[v] ?? 3200);
}
export const datNhac = (v: boolean) => doi({ nhac: v });

/** Từ 23 giờ tới trước 5 giờ sáng, theo giờ máy người dùng. */
export const laKhuya = (d = new Date()) => d.getHours() >= 23 || d.getHours() < 5;
/** Câu cảm ơn, viết có dấu hay không dấu. */
export const laCamOn = (s: string) => /(?:^|[^\p{L}])(?:c[aảá]m [oơ]n|thanks?|thank you|tks|arigat[oō]|ありがとう|谢谢|謝謝)(?![\p{L}])/iu.test(s);
