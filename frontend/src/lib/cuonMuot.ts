/**
 * Lăn chuột cho mượt ở các trang danh sách nhiều thẻ (24/12/2026). Khi trang trượt dưới con trỏ, từng thẻ lướt qua đều bật rồi tắt hiệu ứng rê chuột
 * (đổi màu, phóng ảnh): trình duyệt phải tính kiểu và vẽ lại ở mọi khung. Đo ở /courses, CPU chậm 4 lần: 23% khung trên 25 ms, sửa xong còn 2%.
 * Cách làm: đang lăn thì phủ một lớp trong suốt lên trên, thẻ bên dưới không biết có con trỏ. Ngừng lăn 120 ms, hoặc chuột nhúc nhích, thì gỡ ngay.
 * CHỈ ở TRANG_THE: các trang có vùng tự xử lý con lăn (sơ đồ, sân chơi 3D, soạn mã, phòng thi, CT Work, bài học) không bao giờ gắn.
 */
const NGUNG = 120;
/** Đúng các trang này, không tính trang con. Thêm trang mới thì phải thử vùng cuộn con, iframe và bấm ngay sau khi lăn. */
export const TRANG_THE: readonly string[] = ['/', '/courses', '/academy', '/roadmap'];
export interface CanhLan { duong: string; /** chuột thật, không phải cảm ứng */ chuot: boolean; /** Ctrl hoặc Cmd + lăn = phóng to */ phongTo: boolean; /** đang giữ nút chuột: kéo thả, bôi đen */ giuNut: boolean; /** con trỏ ở trong khung cuộn con, hộp thoại, iframe, canvas */ vungRieng: boolean }
/** Có được phủ lớp cho lần lăn này không. */
export const nenPhu = (c: CanhLan): boolean => c.chuot && !c.phongTo && !c.giuNut && !c.vungRieng && TRANG_THE.includes(c.duong.replace(/(.)\/$/, '$1'));

/** Phần tử (hoặc cha của nó) có tự cuộn, tự phóng, hay nằm trong lớp nổi không. */
function laVungRieng(goc: EventTarget | null): boolean {
  if (!(goc instanceof Element)) return false; if (goc.closest('iframe, canvas, video, textarea, select, [role="dialog"], [role="menu"], [role="listbox"], [contenteditable="true"]')) return true;
  for (let n: Element | null = goc; n && n !== document.body && n !== document.documentElement; n = n.parentElement) { const g = getComputedStyle(n); if (g.position === 'fixed') return true; if (/(auto|scroll)/.test(g.overflowY) && n.scrollHeight > n.clientHeight + 2) return true; if (/(auto|scroll)/.test(g.overflowX) && n.scrollWidth > n.clientWidth + 2) return true; }
  return false;
}
const BAM = 'a, button, input, textarea, select, label, summary, [role="button"], [role="tab"], [role="menuitem"], [tabindex]';

export function batCuonMuot(): () => void {
  if (typeof window === 'undefined' || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return () => undefined;
  const lop = document.createElement('div'); lop.setAttribute('aria-hidden', 'true'); lop.dataset.cuonMuot = ''; lop.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:none'; document.body.appendChild(lop);
  let lan = -1e9; let hen = 0; let hien = false; let nhoEl: EventTarget | null = null; let nhoRieng = false; let giu = false;
  const go = () => { if (hen) window.clearTimeout(hen); hen = 0; if (hien) { hien = false; lop.style.display = 'none'; } };
  const khiLan = (e: WheelEvent) => {
    if (e.target !== lop && e.target !== nhoEl) { nhoEl = e.target; nhoRieng = laVungRieng(e.target); }
    const duoc = nenPhu({ duong: window.location.pathname, chuot: true, phongTo: e.ctrlKey || e.metaKey, giuNut: giu || e.buttons !== 0, vungRieng: e.target !== lop && nhoRieng }); lan = duoc ? performance.now() : -1e9; if (!duoc) go();
  };
  const khiCuon = (e: Event) => { if (e.target !== document || performance.now() - lan > 160) return; if (!hien) { hien = true; lop.style.display = 'block'; } if (hen) window.clearTimeout(hen); hen = window.setTimeout(go, NGUNG); };
  /* Trình duyệt tự bắn pointermove khi trang trượt; chỉ gỡ khi con trỏ thật sự đổi chỗ. */
  let x = -1; let y = -1; const khiDi = (e: PointerEvent) => { const doi = x >= 0 && (Math.abs(e.screenX - x) > 1 || Math.abs(e.screenY - y) > 1); x = e.screenX; y = e.screenY; if (doi) go(); };
  /* Bấm ngay lúc vừa ngừng lăn mà chưa nhích chuột: chuyển cú bấm cho đúng thứ nằm dưới. Chuột giữa, Ctrl, Cmd: mở tab mới như thường. */
  const khiNhan = (e: PointerEvent) => {
    go(); if (e.button > 1) return; const dich = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(BAM); if (!dich) return; const tab = e.button === 1 || e.ctrlKey || e.metaKey; if (e.button === 1 && !dich.closest('a[href]')) return;
    const nha = (u: PointerEvent) => { if (Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) > 6) return; if (tab || e.shiftKey) dich.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, ctrlKey: tab, metaKey: tab, shiftKey: e.shiftKey })); else { dich.focus({ preventScroll: true }); dich.click(); } };
    /* Cú bấm gốc giờ rơi vào thẻ cha chung, bỏ đi kẻo menu đang mở tưởng là bấm ra ngoài hai lần. */
    const nuot = (c: MouseEvent) => { if (c.isTrusted) c.stopPropagation(); }; for (const l of ['click', 'auxclick'] as const) { window.addEventListener(l, nuot, true); window.setTimeout(() => window.removeEventListener(l, nuot, true), 400); }
    window.addEventListener('pointerup', nha, { once: true, capture: true });
  };
  const khiGiu = (e: Event) => { giu = e.type === 'pointerdown'; };
  const P = { passive: true, capture: true } as const; const GIU = ['pointerdown', 'pointerup', 'pointercancel', 'dragend', 'blur'] as const; for (const l of GIU) window.addEventListener(l, khiGiu, P); window.addEventListener('wheel', khiLan, P); window.addEventListener('scroll', khiCuon, P); window.addEventListener('pointermove', khiDi, P); lop.addEventListener('pointerdown', khiNhan);
  return () => { go(); for (const l of GIU) window.removeEventListener(l, khiGiu, P); window.removeEventListener('wheel', khiLan, P); window.removeEventListener('scroll', khiCuon, P); window.removeEventListener('pointermove', khiDi, P); lop.remove(); };
}
