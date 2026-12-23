/**
 * MỘT chỗ vẽ sơ đồ Mermaid cho bài học, đề thi, chat, blog (`MermaidDiagram`, `mermaidRuntime`, `ExamRichContent`). CT Work có bảng màu
 * riêng ở `components/work/diagrams/render.ts` nhưng chung hàng đợi.
 *
 *  - Theo chế độ sáng/tối của web (class `theme-dark` trên <html>), đổi chế độ thì vẽ lại ngay.
 *  - SVG nằm trong shadow root: CSS của bài (`.rich-content p`, `.prose …`) không với tới chữ trong hình. Trước đây nó đổi màu và cỡ chữ
 *    SAU khi mermaid đã đo khung, nên tên dài bị cắt đuôi và chữ chìm vào nền (SODOSANG2312).
 *  - Nhãn là chữ SVG thật, đo sau khi phông đã tải xong.
 *  - Hình rộng hơn khung thì thu nhỏ tới 80%, hẹp nữa thì cuộn ngang; có nút xem toàn màn hình.
 */
import { AA, chuDeSoDo, chuTrenNen, docMau, MAU, PHONG, tuongPhan } from './mauSoDo';
import { xepHangVe } from './hangDoi';

const THU_NHO = 0.8;
const CHU = {
  vi: { hinh: 'Sơ đồ', to: 'Xem toàn màn hình', dong: 'Đóng', lon: 'Phóng to', nho: 'Thu nhỏ', vua: 'Vừa màn hình', keo: 'Kéo ngang để xem hết', dang: 'Đang vẽ sơ đồ…', hong: 'Sơ đồ minh hoạ tạm thời không hiển thị được.' },
  en: { hinh: 'Diagram', to: 'View full screen', dong: 'Close', lon: 'Zoom in', nho: 'Zoom out', vua: 'Fit to screen', keo: 'Scroll sideways to see it all', dang: 'Drawing the diagram…', hong: 'This diagram could not be displayed.' },
};
/** Tiếng của sơ đồ: theo khối bài bao quanh, không có thì theo trang. */
export function chuSoDo(el?: Element | null): (typeof CHU)['vi'] {
  const n = el?.closest?.('[data-ml]')?.getAttribute('data-ml') ?? (typeof document === 'undefined' ? 'vi' : document.documentElement.lang);
  return String(n).toLowerCase().startsWith('en') ? CHU.en : CHU.vi;
}
export const dangToi = (): boolean => typeof document !== 'undefined' && document.documentElement.classList.contains('theme-dark');

let so = 0;
/** Vẽ ⇒ chuỗi SVG. `va` = cách vá nguồn khi bản gốc sai cú pháp. */
export function veSvg(nguon: string, toi: boolean, va?: (s: string) => string): Promise<string> {
  return xepHangVe(async () => {
    const mermaid = (await import('mermaid')).default;
    // Đo trước khi phông tải xong là đo bằng phông lùi, hẹp hơn chữ thật. Truyền chính nguồn để tải đúng phần chữ có dấu.
    await Promise.race([
      Promise.all(['400', '600', '700'].map((w) => document.fonts?.load(`${w} 15px ${PHONG}`, nguon.slice(0, 4000)))).catch(() => undefined),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
    const { themeVariables, themeCSS } = chuDeSoDo(toi); const vua = { useMaxWidth: false };
    mermaid.initialize({
      startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme: 'base', themeVariables, themeCSS, fontFamily: PHONG, fontSize: 15,
      htmlLabels: false, flowchart: { htmlLabels: false, ...vua }, class: { htmlLabels: false, ...vua } as never,
      sequence: { ...vua, messageFontSize: 14, noteFontSize: 14, actorFontSize: 15, messageFontFamily: PHONG, noteFontFamily: PHONG, actorFontFamily: PHONG },
      state: vua, er: vua, gantt: { ...vua, useWidth: 860, fontSize: 13, sectionFontSize: 13, leftPadding: 110 }, journey: vua, timeline: vua, mindmap: vua, pie: vua, quadrantChart: vua, gitGraph: vua, requirement: vua, c4: vua, sankey: vua, xyChart: vua, block: vua, architecture: vua, kanban: vua, packet: vua,
    } as Parameters<typeof mermaid.initialize>[0]);
    const thu = async (s: string) => {
      const id = `so-do-${++so}-${Math.random().toString(36).slice(2, 7)}`;
      try { return (await mermaid.render(id, s.trim())).svg; } finally { document.getElementById(`d${id}`)?.remove(); }
    };
    // Vẽ bản gốc trước để không bao giờ sửa một sơ đồ đang đúng.
    const svg = await thu(nguon).catch((e) => { if (!va) throw e; return thu(va(nguon)); });
    return chinhTuongPhan(svg, toi);
  });
}

const HINH = 'rect,polygon,circle,ellipse,path';
/**
 * Sơ đồ tự đặt màu nền ô (`style`, `classDef`) mà quên màu chữ thì chữ của chế độ kia có thể chìm vào nền. Đo từng chữ với hình nằm dưới nó,
 * dưới mức AA thì đổi sang chữ tối hoặc sáng. Đo ở một khung tạm ngoài màn hình, vì khối bài của ngôn ngữ kia đang ẩn thì không đo được.
 */
function chinhTuongPhan(svg: string, toi: boolean): string {
  const tam = document.createElement('div');
  tam.style.cssText = 'position:fixed;left:-99999px;top:0;opacity:0;pointer-events:none';
  tam.innerHTML = svg; document.body.appendChild(tam);
  try {
    const goc = tam.querySelector('svg'); if (!goc) return svg;
    const giay = docMau(MAU[toi ? 'toi' : 'sang'].giay)!;
    const hinh = [...goc.querySelectorAll<SVGGraphicsElement>(HINH)].filter((h) => !h.closest('defs,marker,clipPath')).map((h) => {
      const c = getComputedStyle(h); const mau = c.fill === 'none' || Number(c.fillOpacity) < 0.5 || Number(c.opacity) < 0.5 ? null : docMau(c.fill);
      return mau ? { mau, o: h.getBoundingClientRect() } : null;
    }).filter((x) => !!x);
    for (const t of goc.querySelectorAll<SVGTextElement>('text')) {
      const b = t.getBoundingClientRect(); if (!b.width) continue;
      const x = b.left + b.width / 2; const y = b.top + b.height / 2; let nen = giay;
      for (const h of hinh) if (x >= h.o.left && x <= h.o.right && y >= h.o.top && y <= h.o.bottom) nen = h.mau; // vẽ sau nằm trên
      for (const c of [t, ...t.querySelectorAll('tspan')]) {
        const m = docMau(getComputedStyle(c).fill); if (m && tuongPhan(m, nen) < AA) (c as SVGElement).style.setProperty('fill', chuTrenNen(nen), 'important');
      }
    }
    return goc.outerHTML;
  } catch { return svg; } finally { tam.remove(); }
}

const kichThuoc = (svg: string): { w: number; h: number } => {
  const m = /viewBox="[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/.exec(svg);
  return { w: Math.ceil(Number(m?.[1] ?? 640)), h: Math.ceil(Number(m?.[2] ?? 400)) };
};
const BIEU = {
  to: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>', dong: '<path d="M6 6l12 12M18 6L6 18"/>', lon: '<path d="M12 6v12M6 12h12"/>', nho: '<path d="M6 12h12"/>', vua: '<path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/>',
};
const nut = (loai: keyof typeof BIEU, nhan: string) => `<button type="button" data-nut="${loai}" aria-label="${nhan}" title="${nhan}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BIEU[loai]}</svg></button>`;
const cssNut = (toi: boolean) => { const m = MAU[toi ? 'toi' : 'sang']; return `
  button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9px;border:1px solid ${m.vien};background:${m.giay};color:${m.phu};cursor:pointer}
  button:hover{color:${m.muc};border-color:${m.oVien}} button:focus-visible,.cuon:focus-visible{outline:2px solid ${m.nhan};outline-offset:2px}`; };

interface Dang { nguon: string; va?: (s: string) => string; toi?: boolean; luot: number; hong?: (e: unknown) => void; xong?: () => void; moc?: Element }
const DS = new Map<HTMLElement, Dang>();
let canh: MutationObserver | null = null;
function canhCheDo(): void {
  canh ??= new MutationObserver(() => {
    const toi = dangToi();
    // Khối đã bị gỡ khỏi trang (đổi bài, đóng khung chat) thì quên đi.
    for (const [el, d] of DS) if (!el.isConnected && !d.xong) DS.delete(el); else if (d.toi !== toi) void ve(el, d);
  });
  canh.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

async function ve(el: HTMLElement, d: Dang): Promise<void> {
  const toi = dangToi(); const luot = ++d.luot; d.toi = toi;
  let svg: string;
  try { svg = await veSvg(d.nguon, toi, d.va); } catch (e) { if (luot === d.luot) { DS.delete(el); d.hong?.(e); } return; }
  if (luot !== d.luot || DS.get(el) !== d) return; // đã đổi chế độ hoặc đổi nguồn trong lúc vẽ
  const c = chuSoDo(d.moc?.isConnected ? d.moc : el); const m = MAU[toi ? 'toi' : 'sang']; const { w } = kichThuoc(svg);
  const goc = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
  goc.innerHTML = `<style>:host{all:initial;display:block;box-sizing:border-box;max-width:100%}
    .khung{position:relative;border:1px solid ${m.vien};border-radius:12px;background:${m.giay};color:${m.muc}}
    .cuon{overflow-x:auto;overflow-y:hidden;padding:16px;border-radius:12px;-webkit-overflow-scrolling:touch}
    .hinh{width:max(min(100%,${w}px),${Math.round(w * THU_NHO)}px);margin:0 auto} .hinh>svg{display:block;width:100%;height:auto;max-width:none}
    .goc{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:0 8px 8px 16px;font:500 13px/1.4 ${PHONG};color:${m.phu}} .keo{margin-right:auto;display:none} .tran .keo{display:block}${cssNut(toi)}</style>
    <div class="khung"><div class="cuon" tabindex="0" role="group" aria-label="${c.hinh}"><div class="hinh">${svg}</div></div><div class="goc"><span class="keo">↔ ${c.keo}</span>${nut('to', c.to)}</div></div>`;
  const cuon = goc.querySelector<HTMLElement>('.cuon')!;
  const xem = () => cuon.parentElement!.classList.toggle('tran', cuon.scrollWidth > cuon.clientWidth + 4);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(xem).observe(cuon); // tự hết khi phần tử bị thay ở lần vẽ sau
  goc.querySelector('[data-nut="to"]')?.addEventListener('click', () => moToanManHinh(svg, toi, c));
  d.xong?.(); d.xong = undefined;
}

/** Gắn sơ đồ vào `el` (giữ nguyên class của nó). Trả hàm gỡ. `hong` được gọi khi nguồn không vẽ được. */
export function ganSoDo(el: HTMLElement, nguon: string, o: { va?: (s: string) => string; hong?: (e: unknown) => void } = {}): () => void {
  const d: Dang = { nguon, ...o, luot: 0 }; DS.set(el, d); canhCheDo(); void ve(el, d);
  return () => { d.luot++; if (DS.get(el) === d) DS.delete(el); };
}

/** Cho nội dung HTML dựng sẵn: vẽ `nguon` vào `cho`, vẽ được rồi mới thay `cu` bằng `cho`. */
export function thayBangSoDo(cu: Element, cho: HTMLElement, nguon: string, o: { va?: (s: string) => string; hong?: (e: unknown) => void } = {}): () => void {
  const d: Dang = { nguon, ...o, luot: 0, moc: cu, xong: () => { if (cu.isConnected) cu.replaceWith(cho); } }; DS.set(cho, d); canhCheDo(); void ve(cho, d);
  return () => { d.luot++; if (DS.get(cho) === d) DS.delete(cho); };
}

function moToanManHinh(svg: string, toi: boolean, c: (typeof CHU)['vi']): void {
  const m = MAU[toi ? 'toi' : 'sang']; const { w, h } = kichThuoc(svg);
  const hop = document.createElement('dialog');
  hop.setAttribute('aria-label', c.hinh);
  hop.style.cssText = `position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:${m.giay};overflow:hidden`;
  const vo = document.createElement('div'); vo.style.cssText = 'width:100%;height:100%'; hop.appendChild(vo);
  const goc = vo.attachShadow({ mode: 'open' });
  goc.innerHTML = `<style>:host{all:initial;display:block;width:100%;height:100%} .trang{display:flex;flex-direction:column;height:100%;background:${m.giay};color:${m.muc}}
    .thanh{display:flex;gap:8px;justify-content:flex-end;padding:max(10px,env(safe-area-inset-top)) 12px 10px;border-bottom:1px solid ${m.vien}}
    .cuon{flex:1;min-height:0;overflow:auto;display:flex;padding:16px} .hinh{margin:auto;flex:none} .hinh>svg{display:block;width:100%;height:auto;max-width:none}${cssNut(toi)} button{width:44px;height:44px}</style>
    <div class="trang"><div class="thanh">${nut('nho', c.nho)}${nut('vua', c.vua)}${nut('lon', c.lon)}${nut('dong', c.dong)}</div><div class="cuon" tabindex="0"><div class="hinh">${svg}</div></div></div>`;
  const cuon = goc.querySelector<HTMLElement>('.cuon')!; const hinh = goc.querySelector<HTMLElement>('.hinh')!; let k = 1;
  const dat = (x: number) => { k = Math.min(4, Math.max(0.2, x)); hinh.style.width = `${Math.round(w * k)}px`; };
  const vua = () => dat(Math.min((cuon.clientWidth - 32) / w, (cuon.clientHeight - 32) / h, 2));
  const viec: Record<string, () => void> = { lon: () => dat(k * 1.25), nho: () => dat(k / 1.25), vua, dong: () => hop.close() };
  goc.addEventListener('click', (e) => { const n = (e.target as Element).closest?.('[data-nut]')?.getAttribute('data-nut'); if (n) viec[n]?.(); });
  hop.addEventListener('close', () => hop.remove());
  document.body.appendChild(hop); hop.showModal(); vua();
  // Hình rộng trên điện thoại mà ép vừa màn hình thì chữ nhỏ hơn cả ngoài bài ⇒ mở ở cỡ đọc được, cuộn để xem tiếp.
  if (k < THU_NHO) dat(Math.max(k, THU_NHO));
  goc.querySelector<HTMLElement>('[data-nut="dong"]')?.focus();
}
