/** Phần chạm DOM của bong bóng lời nhắn: CuongMini đang đứng đâu, chỗ nào quanh nó trống, người dùng có đang gõ, xem video, mở hộp thoại không. Chỉ chạy đúng lúc sắp hiện. */
const thay = (e: Element | null): DOMRect | null => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 20 && r.left >= 0 && r.right <= window.innerWidth + 8 && r.top >= 56 && r.bottom <= window.innerHeight + 8 ? r : null; };
/** Con CuongMini duy nhất đang thấy: nút ở góc, chỗ đứng trang chủ, hoặc trong cảnh theo mùa. */
export function timRobot(): { el: Element; o: DOMRect; canh: boolean } | null {
  for (const [ds, canh] of [['.ai-robot-fab .cmr-fab', false], ['.cm-cho-nut', false], ['[data-canh-mua] .cmr', true]] as const) for (const el of document.querySelectorAll(ds)) { if (getComputedStyle(el).visibility === 'hidden') continue; const o = thay(el); if (o) return { el, o, canh }; }
  return null;
}
const DAC = 'a, button, input, textarea, select, label, img, svg, video, iframe, canvas, table, pre, code, nav, header, [role="dialog"], [data-tranh-mua], [data-canh-mua], .cmr';
/** Khung này có đè lên chữ, nút, ảnh nào không. */
export function trong(l: number, t: number, w: number, h: number): boolean {
  if (l < 8 || t < 64 || l + w > window.innerWidth - 6 || t + h > window.innerHeight - 6) return false;
  for (let x = l + 1; ; x += 14) { const px = Math.min(x, l + w - 1); for (let y = t + 1; ; y += 12) { const py = Math.min(y, t + h - 1); const e = document.elementFromPoint(px, py); if (!e || e.closest(DAC)) return false;
    for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent?.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const c of g.getClientRects()) if (c.right > l && c.left < l + w && c.bottom > t && c.top < t + h) return false; }
    if (py === t + h - 1) break; } if (px === l + w - 1) break; }
  return true;
}
export interface Cho { x: number; y: number; /** đuôi bong bóng: ở cạnh phải chỉ sang robot, hay cạnh dưới chỉ xuống */ duoi: 'phai' | 'day' }
/** Ưu tiên trên đầu, rồi bên trái ngang đầu, rồi bên trái ngang chân. */
export function timCho(o: DOMRect, w: number, h: number): Cho | null {
  const p = Math.min(o.right, window.innerWidth - 8); const LE = window.innerWidth < 640 ? 1 : 7; // chừa ra để không dính sát dòng chữ bên cạnh; điện thoại chật nên chỉ cần không chạm
  for (const c of [{ x: p - w, y: o.top - h - 8, duoi: 'day' }, { x: o.left - w - 8, y: o.top - 2, duoi: 'phai' }, { x: o.left - w - 8, y: o.bottom - h - 6, duoi: 'phai' }] as const) if ((c.duoi === 'day' ? trong(c.x - LE, c.y - LE, w + LE + 2, h + LE) : trong(c.x - LE, c.y - LE, w + LE, h + LE * 2))) return c;
  return null;
}
/** Chỗ đặt khi người dùng đã bấm xin nghe (không cần tránh chữ nữa), miễn nằm trọn trong màn hình và không che robot. */
export function choMo(o: DOMRect, w: number, h: number): Cho { return o.top - h - 8 >= 64 ? { x: Math.max(8, Math.min(o.right, window.innerWidth - 8) - w), y: o.top - h - 8, duoi: 'day' } : { x: Math.max(8, o.left - w - 8), y: Math.max(64, o.top), duoi: 'phai' }; }

/** Con trỏ đang ở ô có chữ hay trình soạn. Ô tìm kiếm tự nhận con trỏ mà còn trống thì không tính. */
export function dangSoan(): boolean { const e = document.activeElement; if (!(e instanceof HTMLElement)) return false; if (e.isContentEditable || e.closest('.monaco-editor, .cm-editor, .ProseMirror')) return true; if (e instanceof HTMLTextAreaElement || (e instanceof HTMLInputElement && !/^(?:button|submit|reset|checkbox|radio|range|color|file)$/.test(e.type))) return e.value.trim() !== ''; return false; }
const trongMan = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth; };
/** Có video đang chạy, hoặc khung phát nhúng đang nằm trong màn hình (trang không biết nó đang phát hay dừng, nên coi như đang xem). Video nền câm lặp lại thì bỏ qua. */
export const dangXem = (): boolean => !!document.fullscreenElement || [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended && !(v.muted && v.loop)) || [...document.querySelectorAll('iframe')].some((f) => /youtube|youtu\.be|vimeo|player|embed|stream|drive\.google/.test(f.src) && trongMan(f));
export const coHopThoai = (): boolean => [...document.querySelectorAll('dialog[open], [role="dialog"], [role="alertdialog"], [aria-modal="true"]')].some((e) => trongMan(e) && getComputedStyle(e).visibility !== 'hidden');
