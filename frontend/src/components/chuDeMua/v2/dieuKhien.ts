/**
 * Bộ điều khiển tuyết đọng, bản nhẹ (24/12/2026). Mỗi thanh có canvas RIÊNG vừa khít đống tuyết của nó, đặt theo toạ độ trang nên cuộn
 * là đi theo trang, không cần JavaScript. Vòng lặp chỉ chạy khi có thứ đang lăn hoặc đang bị quét; đứng yên là dừng hẳn.
 * Tuyết rơi nằm ở tuyetRoi.ts (hoạt ảnh của trình duyệt). Mọi bộ nghe đều thụ động, không gì nhận chuột ⇒ không chặn cú bấm nào.
 */
import type { Le } from '@/lib/chuDeMua/logic';
import { PHU_KIN, PHU_TU, PHU_TU_HOI_THOAI, duocPhu, mucPhu } from '@/lib/chuDeMua/phuTuyet';
import type { AmMua } from './amMua';
import { hopChua, mauRo, vuongChu } from './choBam';
import { BoTuyet, DX, datMuc, dungGo, nenThanh, taoThanh, type Thanh } from './tuyetDong';
import { veSong, veThanh } from './veTuyet';

export interface TuyChon {
  le: Le | null; toi: boolean;
  /** không quét, không mọc: giảm chuyển động, công tắc của web, hoặc máy yếu */ tinh: boolean;
  duongDan: () => string; /** trang có nút trợ lý nổi ⇒ không tìm chỗ cho con thứ hai */ coNut: () => boolean; nhacPhat: () => boolean; am: () => AmMua | null;
  baoBien: (thanhTren: number) => void; /** chỗ CuongMini đứng, null = không có chỗ nào trống */ baoCho: (c: ChoDung | null) => void;
}
/** Chỗ đứng của CuongMini: góc trái dưới khung 108×60, đặt trong lớp cuộn cùng trang hoặc lớp đứng theo màn. */
export interface ChoDung { host: HTMLElement; x: number; y: number }
interface Tim { el: HTMLElement; x: number; y: number; w: number; bo: number; tran: number; lon: boolean }

export const matThanh = () => { const b = document.querySelector('.app-top-nav')?.getBoundingClientRect(); return b ? Math.max(0, Math.min(b.bottom, 120)) : 0; };
const ro = (m: string) => mauRo(m);
/** Nền trùng màu với nền phía sau thì mắt không thấy khung nào: tuyết đọng ở đó trông như trôi giữa chữ. */
const nenKhac = (el: HTMLElement, m: string) => { if (!ro(m)) return false; for (let n = el.parentElement; n; n = n.parentElement) { const g = getComputedStyle(n); if (g.backgroundImage !== 'none') return true; if (ro(g.backgroundColor)) return g.backgroundColor !== m; } return true; };
const coKhung = (el: HTMLElement, g: CSSStyleDeclaration) => (parseFloat(g.borderTopWidth) > 0 && ro(g.borderTopColor)) || g.backgroundImage !== 'none' || (g.boxShadow !== 'none' && g.boxShadow !== '') || nenKhac(el, g.backgroundColor);
/** Chữ nằm vắt ngang hoặc sát ngay dưới mép trên (tiêu đề gắn trên viền khung) ⇒ không để tuyết đọng ở đó. Chỉ xem mấy đoạn chữ đầu. */
const chuSatMep = (el: HTMLElement, y: number) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), khung: DOMRect[] = []; for (let i = 0; i < 8 && w.nextNode(); ) { if (!w.currentNode.textContent?.trim()) continue; i++; const g = document.createRange(); g.selectNodeContents(w.currentNode); khung.push(...g.getClientRects()); } return vuongChu(khung, y); };

/** Thứ có mép trên để tuyết đọng: ô nhập lớn, thẻ, nút lớn. Dò theo hình và kiểu tính được, không theo tên class. */
export function timThanh(w: number, h: number, mat: number): Tim[] {
  const ra: Tim[] = [], nho = w < 700, he = nho ? 0.8 : 1;
  const them = (el: HTMLElement, tran: number, lon: boolean, hopLe: (b: DOMRect, g: CSSStyleDeclaration) => boolean) => {
    if (ra.some((o) => o.el === el) || el.closest('[role="dialog"],[data-lop-mua],.aw-scene')) return; // cửa sổ mã trong làng pixel tự ẩn hiện, tuyết không bám
    const b = el.getBoundingClientRect(); if (b.top < mat + 14 || b.top > h - 40 || b.left < -4 || b.right > w + 4) return;
    const g = getComputedStyle(el); if (!coKhung(el, g) || !hopLe(b, g) || chuSatMep(el, b.top)) return;
    const giua = document.elementFromPoint(b.left + b.width / 2, b.top + 3); if (!giua || !(el.contains(giua) || giua.contains(el))) return; // bị thứ khác che
    if (ra.some((o) => b.top < o.y + 60 && b.top > o.y - 44 && b.left < o.x + o.w && b.right > o.x)) return; // lồng nhau
    ra.push({ el, x: b.left, y: b.top, w: b.width, bo: Math.min(parseFloat(g.borderTopLeftRadius) || 0, b.height / 2, 28), tran, lon });
  };
  // 1. Ô nhập: leo lên khung bao có viền hoặc nền, bo góc
  for (const o of document.querySelectorAll<HTMLElement>('textarea, input[type="search"], input[type="text"], input:not([type]), [role="search"], [role="combobox"]')) {
    let n: HTMLElement | null = o; for (let d = 0; n && d < 6; n = n.parentElement, d++) { const b = n.getBoundingClientRect(); if (b.width < 200 || b.height > 300) { if (b.width >= 200) break; continue; } if (b.width > w * 0.965) break; const g = getComputedStyle(n); if ((parseFloat(g.borderTopLeftRadius) || 0) >= 6 && coKhung(n, g)) { them(n, (o.tagName === 'TEXTAREA' ? 16 : 11) * he, o.tagName === 'TEXTAREA', () => true); break; } }
    if (ra.length >= 3) break;
  }
  // 2. Thẻ, theo lưới điểm trên màn
  const cot = nho ? 2 : 7, ung = new Set<HTMLElement>();
  for (let i = 0; i < cot; i++) for (let j = 0; j < 6; j++) { let n = document.elementFromPoint((w * (i + 0.5)) / cot, mat + ((h - mat) * (j + 0.5)) / 6) as HTMLElement | null; for (let d = 0; n && n !== document.body && d < 9; n = n.parentElement, d++) { if (ung.has(n)) break; const b = n.getBoundingClientRect(); if (b.width > w * 0.96) break; if (b.width >= 170 && b.height >= 64) ung.add(n); } }
  for (const el of ung) { if (ra.length >= 12) break; them(el, 7 * he, false, (b, g) => b.top <= h - 80 && (parseFloat(g.borderTopLeftRadius) || 0) >= 6 && g.position !== 'fixed' && g.position !== 'sticky'); }
  // 3. Nút lớn có nền
  let nut = 0; for (const el of document.querySelectorAll<HTMLElement>('main a, main button')) { if (nut >= 3) break; const b = el.getBoundingClientRect(); if (b.width < 104 || b.width > 360 || b.height < 38 || b.height > 66) continue; const n = ra.length; them(el, 5 * he, false, (_b, g) => (ro(g.backgroundColor) || g.backgroundImage !== 'none') && (parseFloat(g.borderTopLeftRadius) || 0) >= 5); if (ra.length > n) nut++; }
  return ra;
}

/** Thẻ nằm ngoài màn, trong hai màn trên dưới: chuẩn bị sẵn để cuộn tới là đã có tuyết. Gọi lúc rảnh. */
export function timXa(w: number, h: number, co: (e: HTMLElement) => boolean): Tim[] {
  const ra: Tim[] = [], he = w < 700 ? 0.8 : 1, goc = document.querySelector('main'); if (!goc) return ra; const ds = goc.querySelectorAll<HTMLElement>('a, li, article, section > div, div');
  for (let i = 0; i < ds.length && i < 2600 && ra.length < 26; i++) { const el = ds[i], b = el.getBoundingClientRect(); if (b.width < 170 || b.width > w * 0.94 || b.height < 64 || b.height > 900 || b.top < -2 * h || b.top > 3 * h || (b.top > 60 && b.top < h - 80) || b.left < -4 || b.right > w + 4) continue; if (co(el) || ra.some((o) => b.top < o.y + 60 && b.top > o.y - 44 && b.left < o.x + o.w && b.right > o.x)) continue; const g = getComputedStyle(el), bo = parseFloat(g.borderTopLeftRadius) || 0; if (bo < 6 || g.position === 'fixed' || g.position === 'sticky' || g.opacity === '0' || g.visibility === 'hidden' || !coKhung(el, g) || el.closest('.aw-scene') || chuSatMep(el, b.top)) continue; ra.push({ el, x: b.left, y: b.top, w: b.width, bo: Math.min(bo, b.height / 2, 28), tran: 7 * he, lon: false }); }
  return ra;
}

/** Khoảng trống phía trên một đoạn ngang (toạ độ màn), theo từng cột DX: đi lên tới khi gặp chữ, ảnh hay nút. */
export function doTrong(x0: number, w: number, y: number, cao: number, le = 12): Float32Array {
  const n = Math.max(4, Math.floor(w / DX)), ra = new Float32Array(n).fill(cao), B = 20, D = 9, hop = new Map<Element, DOMRect[]>(), DAC = /^(IMG|SVG|PATH|VIDEO|CANVAS|BUTTON|A|INPUT|TEXTAREA|SELECT|IFRAME)$/i;
  const chu = (e: Element) => { let r = hop.get(e); if (r) return r; r = []; for (const k of e.childNodes) if (k.nodeType === 3 && k.textContent?.trim()) { const g = document.createRange(); g.selectNodeContents(k); r.push(...g.getClientRects()); } hop.set(e, r); return r; };
  for (let x = x0 + B / 2; x < x0 + w; x += B) for (let d = 5; d <= cao + 6; d += D) { const py = y - d; if (py < 0) break; const e = document.elementFromPoint(Math.max(1, Math.min(window.innerWidth - 2, x)), py); if (!e || e.closest('[data-lop-mua]')) continue; if (DAC.test(e.tagName) || chu(e).some((b) => x > b.left - le && x < b.right + le && py > b.top - 3 && py < b.bottom + 5)) { const i0 = Math.max(0, Math.floor((x - B / 2 - x0) / DX)), i1 = Math.min(n - 1, Math.ceil((x + B / 2 - x0) / DX)); for (let i = i0; i <= i1; i++) ra[i] = Math.min(ra[i], Math.max(0, d - 9)); break; } }
  return ra;
}

/** Có gì đang diễn ra khiến không nên cho tuyết mọc cao. */
function canhBao(o: TuyChon) {
  const h = window.innerHeight, w = window.innerWidth, thay = (e: Element) => { const b = e.getBoundingClientRect(); return b.width > 60 && b.height > 20 && b.bottom > 0 && b.top < h && b.right > 0 && b.left < w; };
  const phim = [...document.querySelectorAll('video, audio')].some((v) => { const m = v as HTMLMediaElement; return !m.paused && !m.ended && ((!m.muted && m.volume > 0) || (!m.loop && thay(m))); }) || [...document.querySelectorAll('iframe')].some((f) => /youtube|vimeo|player/.test(f.src) && thay(f));
  const go = [...document.querySelectorAll<HTMLElement>('textarea, input, [contenteditable="true"]')].some((e) => { const i = e as HTMLInputElement; if (e.tagName === 'INPUT' && !/^(text|search|email|url|tel|number|password|)$/.test(i.type)) return false; return ((i.value ?? e.textContent) || '').trim() !== '' && thay(e); });
  return { duongDan: o.duongDan(), dangPhat: o.nhacPhat() || phim, dangGo: go, aiDangTraLoi: !!document.querySelector('.ctc-caret, .ctc-send[data-stop], [data-dang-tra-loi], main [aria-busy="true"]'), coHopThoai: [...document.querySelectorAll('[role="dialog"], dialog[open]')].some(thay) };
}

/** Một đống tuyết: thanh + canvas tĩnh vừa khít + (chỉ khi cần) canvas cho phần đang lăn. */
interface Dong { el: HTMLElement | null; t: Thanh; ks: KhongGian; lon: boolean; /** các cột robot đang đứng */ cam: [number, number] | null; /** không gắn được vào khung cuộn: giấu khi đang trôi, ngừng thì đặt lại */ an: boolean; /** khung cuộn hoặc khung ghim mà canvas nằm hẳn bên trong ⇒ trình duyệt tự kéo cả hai, không lệch khung hình nào */ hop: Hop | null; cuon: HTMLElement | null; tren: number; duoi: number; cv: HTMLCanvasElement; c: CanvasRenderingContext2D; daVe: Float32Array; thay: boolean; song: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; x: number; y: number; ban: [number, number, number, number] | null; roi: number } | null }
interface Hop { el: HTMLElement; host: HTMLDivElement; /** khung có cuộn thì lớp chứa phải cắt mép, kẻo canvas làm khung cuộn dài thêm */ cat: boolean; ox: number; oy: number }
/** 'trang': toạ độ tài liệu, cuộn cùng trang. 'man': toạ độ màn, cho phần tử cố định và lớp tuyết ở đáy. */
interface KhongGian { trang: boolean; host: HTMLDivElement; bo: BoTuyet }

export function chayTuyetDong(o: TuyChon): () => void {
  let w = window.innerWidth, h = window.innerHeight, mat = matThanh(), day = 0, raf = 0, truoc = 0, hoat = performance.now(), ban = true, dau = true, trang = o.duongDan(), muc = 0, goDo = false, mua = performance.now(), hen: ReturnType<typeof setTimeout> | undefined;
  const dpr = () => Math.min(2, window.devicePixelRatio || 1), nho = () => w < 700, nhoEl = new WeakMap<HTMLElement, Dong>(), ds = new Set<Dong>();
  const taoHost = (tr: boolean): KhongGian => { const d = document.createElement('div'); d.setAttribute('data-lop-mua', 'dong-tuyet'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = `position:${tr ? 'absolute' : 'fixed'};top:0;left:0;width:0;height:0;z-index:${tr ? 30 : 37};pointer-events:none`; document.body.appendChild(d); return { trang: tr, host: d, bo: new BoTuyet() }; };
  const hienCv = (d: Dong) => { const v = d.thay && !d.an ? '' : 'hidden'; if (d.cv.style.visibility !== v) d.cv.style.visibility = v; };
  const cacHop = new Map<HTMLElement, Hop>();
  const layHop = (el: HTMLElement, cat: boolean): Hop => {
    let k = cacHop.get(el); if (k && k.host.parentNode === el) return k; const host = document.createElement('div'); host.setAttribute('data-lop-mua', 'dong-tuyet'); host.setAttribute('aria-hidden', 'true');
    host.style.cssText = `position:absolute;top:0;left:0;width:${cat ? '100%' : '0'};height:0;margin:0;z-index:30;pointer-events:none${cat ? ';overflow:hidden' : ''}`; el.appendChild(host); k = { el, host, cat, ox: 0, oy: 0 }; cacHop.set(el, k); return k;
  };
  /** Gốc toạ độ của lớp chứa trên màn, đọc một lần cho mỗi lượt. */
  const doHop = () => { for (const [el, k] of cacHop) { if (!el.isConnected) { cacHop.delete(el); continue; } const b = el.getBoundingClientRect(); k.ox = b.left + el.clientLeft - el.scrollLeft; k.oy = b.top + el.clientTop - el.scrollTop; } };
  /** Lớp chứa chỉ cao tới đống tuyết thấp nhất, nên không bao giờ dài hơn nội dung của khung. */
  const coHop = () => { for (const k of cacHop.values()) if (k.cat) { let c = 0; for (const d of ds) if (d.hop === k) c = Math.max(c, d.t.y - k.oy + d.duoi); const v = `${Math.ceil(c)}px`; if (k.host.style.height !== v) k.host.style.height = v; } };
  const TR = taoHost(true), MAN = taoHost(false); TR.bo.day = 1e9; MAN.bo.day = h + 20;
  const io = new IntersectionObserver((es) => { for (const e of es) { const d = theoCv.get(e.target); if (!d) continue; d.thay = e.isIntersecting; if (d.thay) veDong(d, true); hienCv(d); } }, { rootMargin: `${-Math.round(mat)}px 0px 0px 0px` }), theoCv = new WeakMap<Element, Dong>();

  const datCv = (d: Dong) => { const { t, cv } = d, D = d.el ? dpr() : Math.min(1.5, dpr()), W = Math.ceil(t.w + 8), H = d.tren + d.duoi, pw = Math.round(W * D), ph = Math.round(H * D); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; cv.style.width = `${W}px`; cv.style.height = `${H}px`; d.daVe.fill(-1); } const v = `translate(${Math.round(t.x - 4 - (d.hop?.ox ?? 0))}px, ${Math.round(t.y - d.tren - (d.hop?.oy ?? 0))}px)`; if (cv.style.transform !== v) cv.style.transform = v; };
  /** Chỉ vẽ lại những cột đã đổi. */
  const veDong = (d: Dong, ep = false) => {
    const { t, c, daVe } = d; let a = -1, b = -1; for (let i = 0; i < t.h.length; i++) if (Math.abs(t.h[i] - daVe[i]) > 0.22) { if (a < 0) a = i; b = i; } if (a < 0) return; if (!d.thay && !ep) return;
    const D = d.cv.width / Math.ceil(t.w + 8), gx = Math.round(t.x - 4), gy = Math.round(t.y - d.tren), x0 = (a - 3) * DX + t.x - gx, x1 = (b + 4) * DX + t.x - gx; daVe.set(t.h);
    c.setTransform(D, 0, 0, D, 0, 0); c.save(); c.beginPath(); c.rect(Math.max(0, x0), 0, x1 - x0, d.tren + d.duoi); c.clip(); c.clearRect(0, 0, d.cv.width, d.cv.height); c.translate(-gx, -gy); veThanh(c, t, o.toi); c.restore();
  };
  const boSong = (d: Dong) => { d.song?.cv.remove(); d.song = null; };
  const veChay = (d: Dong, luc: number) => {
    const { bo } = d.ks, co = bo.cau.some((k) => k.nha === d.t) || bo.manh.some((k) => k.nha === d.t); if (!co) { if (d.song) { if (!d.song.roi) d.song.roi = luc; if (d.song.ban) { d.song.c.setTransform(1, 0, 0, 1, 0, 0); d.song.c.clearRect(0, 0, d.song.cv.width, d.song.cv.height); d.song.ban = null; } if (luc - d.song.roi > 1500) boSong(d); } return; }
    if (!d.song) { const M = 210, T = d.lon || !d.el ? 170 : 74, cv = document.createElement('canvas'), W = Math.ceil(d.t.w + M * 2), H = T + (d.el ? 130 : 10), D = dpr(); cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; (d.hop?.host ?? d.ks.host).appendChild(cv); const c = cv.getContext('2d'); if (!c) return; d.song = { cv, c, x: Math.round(d.t.x - M), y: Math.round(d.t.y - T), ban: null, roi: 0 }; cv.style.transform = `translate(${Math.round(d.song.x - (d.hop?.ox ?? 0))}px, ${Math.round(d.song.y - (d.hop?.oy ?? 0))}px)`; }
    const s = d.song, D = dpr(); s.roi = 0; s.c.setTransform(D, 0, 0, D, 0, 0); if (s.ban) s.c.clearRect(s.ban[0] - s.x, s.ban[1] - s.y, s.ban[2] - s.ban[0], s.ban[3] - s.ban[1]); s.c.translate(-s.x, -s.y); s.ban = veSong(s.c, bo, d.t, { toi: o.toi, noel: o.le === 'noel', t: luc / 1000 });
  };
  /** Mặt tuyết đã quét của thẻ bị dỡ canvas vì ở quá xa: cuộn lại gần thì dựng lại đúng hình cũ. */
  const matCu = new WeakMap<HTMLElement, Float32Array>();
  const bao = (d: Dong) => { if (d.el) matCu.set(d.el, d.t.h.slice()); io.unobserve(d.cv); d.cv.remove(); boSong(d); ds.delete(d); };
  const datBo = () => { for (const k of [TR, MAN]) k.bo.datThanh([...ds].filter((d) => d.ks === k).map((d) => d.t)); };
  const taoDong = (el: HTMLElement | null, ks: KhongGian, r: { x: number; y: number; w: number; bo: number; tran: number }, lon: boolean, cuon: HTMLElement | null, dayBan: number, hop: Hop | null = null): Dong | null => {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'); if (!c) return null; cv.style.cssText = 'position:absolute;left:0;top:0';
    const t = taoThanh({ ...r, hat: (Math.round(r.x * 7 + r.w) % 900) + ds.size }, dayBan), d: Dong = { el, t, ks, lon, cam: null, an: false, hop, cuon, tren: el ? (lon ? 98 : Math.ceil(r.tran * 2.4 + 10)) : Math.ceil(caoDay() + 24), duoi: el ? 6 + Math.ceil(Math.min(20, r.bo * 0.7)) : 4, cv, c, daVe: new Float32Array(t.h.length).fill(-1), thay: true, song: null };
    const cu = el && matCu.get(el); if (cu && cu.length === t.h.length) t.h.set(cu);
    datCv(d); (hop?.host ?? ks.host).appendChild(cv); ds.add(d); if (el) { nhoEl.set(el, d); theoCv.set(cv, d); io.observe(cv); } return d;
  };
  const caoDay = () => Math.min(96, Math.round(h * 0.1)) * (nho() ? 0.55 : 1);

  /** Phần tử cuộn theo trang hay đứng theo màn? */
  const thuoc = (el: HTMLElement): [KhongGian, HTMLElement | null, Hop | null] => {
    const cha: HTMLElement[] = []; for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) cha.push(n);
    const k = hopChua(cha.map((n) => { const g = getComputedStyle(n); return { viTri: g.position, cuon: /(auto|scroll)/.test(g.overflowY) && n.scrollHeight > n.clientHeight + 4 }; }));
    return k.kieu === 'trang' ? [TR, null, null] : [MAN, k.cuon < 0 ? null : cha[k.cuon], k.kieu === 'hop' ? layHop(cha[k.vao], getComputedStyle(cha[k.vao]).overflowY !== 'visible') : null];
  };
  /** Khung đã dời chỗ (nội dung vừa tải, đổi cỡ, cuộn trong khung con) ⇒ dời canvas, giữ nguyên mặt tuyết. */
  const capNhat = (chi?: (d: Dong) => boolean, dangLuot = false) => {
    let doi = false; doHop(); const cac = [...ds].filter((d) => d.el && (!chi || chi(d))).map((d) => [d, d.el!.getBoundingClientRect(), d.cuon && !d.hop ? d.cuon.getBoundingClientRect() : null] as const);
    for (const [d, b, k] of cac) {
      if (!d.el) continue; if (!d.el.isConnected || b.width < 40 || Math.abs(b.width - d.t.w) > 3) { nhoEl.delete(d.el); bao(d); doi = ban = true; continue; }
      const x = b.left + (d.ks.trang ? window.scrollX : 0), y = b.top + (d.ks.trang ? window.scrollY : 0), dx = x - d.t.x, dy = y - d.t.y, dich = Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5;
      if (dich) {
        d.t.x = x; d.t.y = y; datCv(d); const v = d.song;
        // Nằm trong khung cuộn: cầu tuyết và người tuyết trôi cùng khung, chỉ phải sửa sổ toạ độ. Còn lại thì vẽ lại ở chỗ mới.
        if (v && d.hop) { v.x += dx; v.y += dy; if (v.ban) v.ban = [v.ban[0] + dx, v.ban[1] + dy, v.ban[2] + dx, v.ban[3] + dy]; } else if (v) { boSong(d); goi(); }
      }
      if (!d.ks.trang && !d.hop) { if (dangLuot) { if (dich) d.an = true; } else d.an = !!k && !(b.top > k.top + 4 && b.top < k.bottom); hienCv(d); }
    }
    if (doi) datBo(); if (choCu?.d && (choCu.y !== choCu.d.t.y)) timCho();
  };
  const tiaBot = () => { if (ds.size > 44) { const xa = [...ds].filter((d) => d.el && d.ks.trang).sort((a, b) => Math.abs(b.t.y - window.scrollY) - Math.abs(a.t.y - window.scrollY)); for (const d of xa.slice(0, ds.size - 44)) { nhoEl.delete(d.el!); bao(d); } } };
  const quetMan = () => {
    ban = false; mat = matThanh(); capNhat(); for (const d of ds) d.t.trong = null;
    /* Đọc hết rồi mới ghi: xen kẽ hai việc thì mỗi canvas thêm vào là một lần trình duyệt phải tính lại kiểu (đo: 77 tới 123 ms một mạch ở máy chậm). */
    const moi = timThanh(w, h, mat).filter((x) => !nhoEl.has(x.el)).map((x) => [x, thuoc(x.el)] as const); doHop();
    for (const [f, [ks, cuon, hop]] of moi) {
      if (hop?.cat && f.y - hop.oy < f.tran + 2) continue; // sát mép trên của khung cuộn: tuyết sẽ bị khung cắt cụt
      taoDong(f.el, ks, { ...f, x: f.x + (ks.trang ? window.scrollX : 0), y: f.y + (ks.trang ? window.scrollY : 0) }, f.lon, cuon, o.tinh ? 0.55 : dau ? 0.3 : 0.75, hop);
    }
    coHop();
    tiaBot(); chuanBi();
    let dd = 0; for (const x of [0.12, 0.5, 0.88]) for (const n of document.elementsFromPoint(w * x, h - 6)) { for (let p: Element | null = n; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') { const b = p.getBoundingClientRect(); if (b.width > w * 0.6 && b.height < h * 0.4) dd = Math.max(dd, h - b.top); break; } }
    if (!dayTuyet || Math.abs(dd - day) > 1 || Math.abs(dayTuyet.t.w - w - 40) > 1) { if (dayTuyet) bao(dayTuyet); day = Math.round(dd); dayTuyet = taoDong(null, MAN, { x: -20, y: h - day, w: w + 40, bo: 0, tran: nho() ? 5 : 8 }, false, null, o.tinh ? 0.7 : 0.2); }
    o.baoBien(mat); datBo(); dau = false; goDo = false; timCho(); for (const d of ds) veDong(d);
  };
  let dayTuyet: Dong | null = null;
  /**
   * Tìm chỗ cho CuongMini: mép ô chat hoặc ô tìm, dò từ phải sang; không được thì các góc dưới màn. Chỗ nào có chữ, ảnh, nút trong vùng
   * 108×62 thì bỏ. Đang đứng yên ổn thì giữ nguyên, khỏi nhảy qua nhảy lại.
   */
  let choCu: { d: Dong | null; ks: KhongGian; x: number; y: number } | null = null; const RC = 108, CC = 62;
  const trongVung = (x: number, y: number) => { if (x < 2 || x + RC > w - 2 || y - CC < mat + 6 || y > h) return false; const t = doTrong(x + 8, RC - 16, y, CC, 4); for (const v of t) if (v < CC - 8) return false; return true; };
  const timCho = () => {
    const sx = (k: KhongGian) => (k.trang ? window.scrollX : 0), sy = (k: KhongGian) => (k.trang ? window.scrollY : 0); let moi: typeof choCu = null; const khong = o.coNut();
    const thanh = [...ds].filter((d) => d.el && d.t.w >= 250).sort((a, b) => Number(b.lon) - Number(a.lon) || b.t.tran - a.t.tran || a.t.y - b.t.y); // ô chat, ô tìm, rồi mới tới thẻ
    if (!khong && choCu?.d && ds.has(choCu.d)) { const y = choCu.d.t.y, x = choCu.d.t.x + choCu.d.t.w - (choCu.d.t.w - (choCu.x - choCu.d.t.x)), my = y - sy(choCu.ks); if (my < -80 || my > h + 80 || trongVung(x - sx(choCu.ks), my)) moi = { ...choCu, x, y }; }
    for (const d of khong ? [] : thanh) { if (moi) break; const y = d.t.y - sy(d.ks); if (y < 60 || y > h) continue; for (let x = d.t.x + d.t.w - RC - 4; x > d.t.x + d.t.w * 0.3; x -= 12) if (trongVung(x - sx(d.ks), y)) { moi = { d, ks: d.ks, x, y: d.t.y }; break; } }
    if (!moi && !khong) for (const [x, y] of [[14, h - day - 6], [2, h - day - 6], [w - RC - 14, h - day - 6], [14, h - day - 92], [w - RC - 86, h - day - 6]]) if (trongVung(x, y)) { moi = { d: null, ks: MAN, x, y }; break; }
    if (moi?.d !== choCu?.d || moi?.x !== choCu?.x || moi?.y !== choCu?.y || !moi !== !choCu) { choCu = moi; o.baoCho(moi && { host: moi.ks.host, x: moi.x, y: moi.y }); }
    // Tuyết chừa chỗ cho robot: dưới chân chỉ còn lớp mỏng, gò và quả cầu không đè lên
    for (const d of ds) { const cam = moi?.d === d ? [(moi.x - d.t.x) / DX, (moi.x + RC - d.t.x) / DX] : moi && !moi.d && !d.el ? [(moi.x - d.t.x) / DX, (moi.x + RC - d.t.x) / DX] : null; d.cam = cam as [number, number] | null; }
  };
  /** Lúc rảnh: đặt sẵn tuyết cho các thẻ sắp cuộn tới. */
  let lucCuon = -1e9; const vuaCuon = () => performance.now() - lucCuon < 400; // đang cuộn thì không dò, không vẽ gì: việc nào cũng đợi được nửa giây
  let ranh = 0, hoan: ReturnType<typeof setTimeout> | undefined; const ric = window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void };
  const chuanBi = () => { if (!ric.requestIdleCallback) return; ric.cancelIdleCallback?.(ranh); clearTimeout(hoan); doi = []; ranh = ric.requestIdleCallback(() => { if (raf) return; if (vuaCuon()) { hoan = setTimeout(chuanBi, 500); return; } const cx = window.scrollX, cy = window.scrollY; doi = timXa(w, h, (e) => nhoEl.has(e)).map((f) => ({ f, t: thuoc(f.el), x: f.x + cx, y: f.y + cy })).filter((v) => v.t[0].trang); if (doi.length) ranh = ric.requestIdleCallback!(dungDan, { timeout: 2500 }); }, { timeout: 2500 }); };
  /** Dựng dần: mỗi lần rảnh vài đống, không gom thành một việc dài. */
  let doi: Array<{ f: Tim; t: [KhongGian, HTMLElement | null, Hop | null]; x: number; y: number }> = [];
  const dungDan = () => { if (raf || vuaCuon()) { ranh = 0; if (doi.length) hoan = setTimeout(dungDan, 500); return; } const lo = doi.splice(0, 4).filter((v) => v.f.el.isConnected && !nhoEl.has(v.f.el)); const moi = lo.map((v) => taoDong(v.f.el, v.t[0], { ...v.f, x: v.x, y: v.y }, false, v.t[1], o.tinh ? 0.55 : 0.75)); if (moi.length) { datBo(); for (const d of moi) if (d) veDong(d, true); } if (doi.length) ranh = ric.requestIdleCallback!(dungDan, { timeout: 2500 }); else tiaBot(); };

  const chua = (d: Dong, t: Float32Array) => { if (d.cam) for (let i = Math.max(0, Math.floor(d.cam[0])); i < Math.min(t.length, d.cam[1]); i++) t[i] = 0; return t; };
  /** Dựng gò theo chỗ trống thật, một lần cho mỗi vị trí cuộn. */
  const dungCacGo = () => { goDo = true; for (const d of ds) { if (d.el && !d.lon) continue; const y = d.t.y - (d.ks.trang ? window.scrollY : 0), x = d.t.x - (d.ks.trang ? window.scrollX : 0); if (y < 60 || y > h + 4) continue; const cao = d.el ? (nho() ? 52 : 88) : caoDay(); dungGo(d.t, cao, chua(d, doTrong(x, d.t.w, y, cao))); } };
  /** Trang vừa đổi chỗ: lớp ở đáy lún xuống chỗ trống mới, không bao giờ nằm lại trên chữ. */
  let lun = false; const lunXuong = () => { muc = 0; for (const d of ds) if (d.t.go) { datMuc(d.t, 0); if (!d.el) { lun = true; d.t.go = null; } } goDo = false; if (lun) goi(); };

  const nhip = () => {
    if (document.visibilityState === 'hidden' || vuaCuon()) return; const luc = performance.now(), dt = (luc - mua) / 1000; mua = luc;
    if (o.duongDan() !== trang) { trang = o.duongDan(); hoat = luc; lunXuong(); ban = true; }
    if (ban && !raf) quetMan(); if (o.tinh) return;
    const yen = (luc - hoat) / 1000; if (yen > PHU_TU - 2 && muc < 1) { const cam = canhBao(o), tu = cam.duongDan === '/chat' && !document.querySelector('.ctc-home') ? PHU_TU_HOI_THOAI : PHU_TU; if (duocPhu(cam)) { if (!goDo) dungCacGo(); muc = mucPhu(yen, tu, tu + PHU_KIN - PHU_TU); for (const d of ds) if (d.t.go) datMuc(d.t, muc); } else hoat = luc - (PHU_TU - 6) * 1000; }
    for (const k of [TR, MAN]) if (k.bo.conThieu()) k.bo.them(Math.min(dt, 900), muc > 0 && yen > PHU_TU ? 9 : 1); for (const d of ds) veDong(d);
  };

  const tro = { x: 0, y: 0, x0: 0, y0: 0, luc: -1e9, moi: false, cham: false }; let tay: HTMLElement | null = null;
  const vong = (luc: number) => {
    raf = 0; const dt = Math.min(0.05, truoc ? (luc - truoc) / 1000 : 0.016); truoc = luc; let con = false;
    if (tro.moi) { tro.moi = false; let v = 0; for (const d of ds) if (d.lon && !d.t.trong) d.t.trong = chua(d, doTrong(d.t.x - (d.ks.trang ? window.scrollX : 0), d.t.w, d.t.y - (d.ks.trang ? window.scrollY : 0), 96)); for (const k of [TR, MAN]) { const sx = k.trang ? window.scrollX : 0, sy = k.trang ? window.scrollY : 0; v += k.bo.quet(tro.x0 + sx, tro.y0 + sy, tro.x + sx, tro.y + sy, Math.max(dt, 0.008), tro.cham ? 15 : 11); } if (v > 6) o.am()?.laoXao(Math.min(1, v / 160)); tro.x0 = tro.x; tro.y0 = tro.y; con = true; }
    if (lun && dayTuyet) { const t = dayTuyet.t; let cao = 0; for (let i = 0; i < t.h.length; i++) { const d = t.h[i] - t.goc[i]; if (d > 0.4) { t.h[i] -= d * Math.min(1, dt * 9); cao = Math.max(cao, d); } } lun = cao > 0.6; con = con || lun; }
    for (const k of [TR, MAN]) if (k.bo.dangDong()) { k.bo.buoc(dt); con = true; }
    for (const d of ds) { veDong(d); if (d.song || d.ks.bo.cau.length || d.ks.bo.manh.length) { veChay(d, luc); if (d.song?.roi) con = true; } }
    if (con || luc - tro.luc < 160) raf = requestAnimationFrame(vong); else truoc = 0;
  };
  const goi = () => { if (!raf && document.visibilityState !== 'hidden') { raf = requestAnimationFrame(vong); } };

  /** Con trỏ có đang chạm tuyết không (chỉ tính số, không đọc bố cục). */
  const gan = (x: number, y: number, le: number): Dong | null => { for (const d of ds) { const px = x + (d.ks.trang ? window.scrollX : 0) - d.t.x, py = y + (d.ks.trang ? window.scrollY : 0) - d.t.y; if (px < -le || px > d.t.w + le || py > 15 + le || py < -110 - le) continue; const i = Math.max(0, Math.min(d.t.h.length - 1, Math.floor(px / DX))); if (py > -(d.t.h[i] + 5 + le) + nenThanh(d.t, Math.max(0, Math.min(d.t.w, px)))) return d; for (const k of d.ks.bo.cau) if (k.th === d.t && Math.abs(k.u - px) < k.r + 6 + le && py > -(k.r * 2 + k.dau * 2 + 10 + d.t.h[i])) return d; } return null; };
  const datTay = (el: HTMLElement | null) => { if (tay === el) return; if (tay) tay.style.cursor = tay.dataset.troCu ?? ''; if (tay) delete tay.dataset.troCu; tay = el; if (el) { el.dataset.troCu = el.style.cursor; el.style.cursor = 'grab'; } };
  const diChuyen = (x: number, y: number, cham: boolean, dich: EventTarget | null) => {
    const luc = performance.now(); hoat = luc; const lau = luc - tro.luc > 260, x0 = lau ? x : tro.x, y0 = lau ? y : tro.y, trung = gan(x, y, 14) || (Math.hypot(x - x0, y - y0) > 24 && gan((x + x0) / 2, (y + y0) / 2, 14)); if (!cham) datTay(gan(x, y, 0) && dich instanceof HTMLElement ? dich : null);
    if (trung) { if (!tro.moi) { tro.x0 = x0; tro.y0 = y0; } tro.moi = true; tro.cham = cham; } tro.x = x; tro.y = y; tro.luc = luc; if (trung) goi();
  };
  const khiChuot = (e: PointerEvent) => { if (e.pointerType !== 'touch') diChuyen(e.clientX, e.clientY, false, e.target); };
  const khiCham = (e: TouchEvent) => { const t = e.touches[0]; if (t) diChuyen(t.clientX, t.clientY, true, null); };
  const khiLam = () => { hoat = performance.now(); if (muc > 0) lunXuong(); };
  const khiBam = (e: MouseEvent) => { for (const k of [TR, MAN]) if (k.bo.vayTay(e.clientX + (k.trang ? window.scrollX : 0), e.clientY + (k.trang ? window.scrollY : 0))) goi(); };
  let cho = 0; const khiCuon = (e: Event) => { hoat = lucCuon = performance.now(); if (muc > 0) lunXuong(); if (!cho && [...ds].some((d) => d.el && !d.ks.trang && e.target instanceof Node && e.target.contains(d.el))) cho = requestAnimationFrame(() => { cho = 0; capNhat((d) => !d.ks.trang, true); }); clearTimeout(hen); hen = setTimeout(() => { if (!raf) quetMan(); else ban = true; }, 180); };
  const khiCo = () => { w = window.innerWidth; h = window.innerHeight; MAN.bo.day = h + 20; khiCuon(new Event('scroll')); lucCuon = -1e9; };
  const khiAn = () => { if (document.visibilityState === 'hidden') { cancelAnimationFrame(raf); raf = 0; truoc = 0; } else nhip(); };
  const ro_ = new ResizeObserver(() => { clearTimeout(hen); hen = setTimeout(() => { if (!raf) quetMan(); else ban = true; }, 160); }), mo = new MutationObserver((ds2) => {
    /* Robot và làng pixel cũng nằm trong trang, đổi hình vài lần mỗi giây: đó không phải nội dung mới, đừng quét lại cả trang vì chúng (đo 24/12/2026: 870 lần dò điểm trong 45 giây đứng yên ở trang chủ). */
    if (!ban && ds2.some((m) => !(m.target instanceof Element && m.target.closest('.cmr, .cm-cho, .aw-scene, [data-lop-mua]')))) ban = true;
  });

  quetMan(); const lai = setTimeout(() => { if (!raf) quetMan(); }, 1200), dinhKy = setInterval(nhip, 1500), P = { passive: true } as const; ro_.observe(document.body); mo.observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true });
  window.addEventListener('scroll', khiCuon, { passive: true, capture: true }); window.addEventListener('resize', khiCo); document.addEventListener('visibilitychange', khiAn);
  if (!o.tinh) { window.addEventListener('pointermove', khiChuot, P); window.addEventListener('touchmove', khiCham, P); window.addEventListener('click', khiBam, P); for (const l of ['keydown', 'wheel']) window.addEventListener(l, khiLam, P); }
  return () => {
    cancelAnimationFrame(raf); cancelAnimationFrame(cho); ric.cancelIdleCallback?.(ranh); clearTimeout(hoan); clearTimeout(hen); clearTimeout(lai); clearInterval(dinhKy); ro_.disconnect(); mo.disconnect(); io.disconnect(); datTay(null);
    window.removeEventListener('scroll', khiCuon, { capture: true }); window.removeEventListener('resize', khiCo); document.removeEventListener('visibilitychange', khiAn); window.removeEventListener('pointermove', khiChuot); window.removeEventListener('touchmove', khiCham); window.removeEventListener('click', khiBam); for (const l of ['keydown', 'wheel']) window.removeEventListener(l, khiLam); TR.host.remove(); MAN.host.remove(); for (const k of cacHop.values()) k.host.remove();
  };
}
