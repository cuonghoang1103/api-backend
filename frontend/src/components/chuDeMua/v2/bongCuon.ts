/**
 * Tuyết rơi trong lúc CUỘN (24/12/2026, WEB-60: chủ web muốn cuộn vẫn thấy tuyết mà không giật).
 * Tấm vẽ kín màn mà nằm chồng lên trang đang trượt thì card đồ hoạ phải trộn lại cả màn ở mỗi khung. Thay vào đó, đúng lúc bắt đầu cuộn, những bông dễ thấy nhất được trao cho một
 * mẩu nhỏ chừng 4 tới 16 px ở đúng chỗ nó đang bay; các mẩu rơi tiếp, mỗi giây nhích chín lần. Ngừng cuộn thì trả vị trí về cho luồng vẽ, nên không thấy chỗ nối.
 * Mẩu dựng sẵn từ lúc trang yên, bình thường trong suốt hẳn (không tốn gì); lúc cuộn chỉ đổi `transform` và độ đậm.
 */
/** [bán kính, độ đậm, là hoa tuyết, góc xoay, nhóm 0 chậm, 1 nhanh] */
export type HinhBong = readonly [number, number, 0 | 1, number, 0 | 1];
/** Lúc cuộn mọi bông rơi cùng một tốc độ (px mỗi giây): cả đám nằm trong một lớp, mỗi bước chỉ phải ghi một chỗ. */
export const TOC = 34;
/** Lúc cuộn giữ lại bao nhiêu bông. Mỗi mẩu là một lớp riêng, trình duyệt phải xếp lại cả chồng lớp ở mọi khung khi trang trượt. */
export const SO_CUON = 24;
/** Giữ những bông dễ thấy nhất: hoa tuyết trước, rồi bông to và đậm. Mấy bông nhỏ mờ thì lúc trang đang trượt không ai thấy thiếu. */
export const chonBong = (hinh: readonly HinhBong[], so = SO_CUON): number[] => hinh.map((x, i) => [i, (x[2] ? 10 : 0) + x[0] * x[1]] as const).sort((a, b) => b[1] - a[1]).slice(0, so).map(([i]) => i);
const LE = 10;
/** Mỗi bước rơi cách nhau bao lâu (ms). Đo 24/12/2026 ở /courses, CPU chậm 4 lần: hoạt ảnh của trình duyệt chạy suốt lúc cuộn làm mỗi khung dài từ 11,0 lên 13,9 ms, còn nhích theo hẹn giờ thì gần như không thấy. */
const NHIP = 110;
/** Rơi hết màn cộng lề trên dưới thì quay lên đầu. */
export const vongRoi = (h: number) => h + LE * 2;
/** Vị trí sau khi rơi thêm `d`, vẫn nằm trong khoảng từ -10 tới h + 10. */
export const roiThem = (y: number, d: number, h: number) => { const v = vongRoi(h); return ((((y + LE + d) % v) + v) % v) - LE; };

export interface BongCuon { hien: (cho: ReadonlyArray<readonly [number, number]>) => void; /** đã rơi thêm bao nhiêu ở mỗi nhóm */ daRoi: () => [number, number]; an: () => void; huy: () => void }
export function taoBongCuon(goc: HTMLElement, hinh: readonly HinhBong[], h: number, toi: boolean, cham: number, so = SO_CUON): BongCuon {
  const V = vongRoi(h); const mau = toi ? '230,238,252' : '127,159,216'; const lop = document.createElement('div'); lop.dataset.bongCuon = ''; lop.style.cssText = 'position:absolute;inset:0;opacity:0;will-change:opacity';
  const nhom = document.createElement('div'); nhom.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;will-change:transform'; lop.appendChild(nhom);
  const mau2 = chonBong(hinh, so).map((goc0) => {
    const [r, a, hoa, goc2] = hinh[goc0];
    const ban = hoa ? 6 + r : r; const e = document.createElement('i'); e.style.cssText = `position:absolute;left:0;top:0;width:${(ban * 2).toFixed(1)}px;height:${(ban * 2).toFixed(1)}px;will-change:transform;` + (hoa ? '' : `border-radius:50%;background:rgba(${mau},${a.toFixed(2)})`);
    if (hoa) { let d = ''; for (let i = 0; i < 6; i += 1) { const q = i * 1.0472 + goc2; d += `M${ban.toFixed(1)} ${ban.toFixed(1)}l${(Math.cos(q) * (5 + r)).toFixed(1)} ${(Math.sin(q) * (5 + r)).toFixed(1)}`; } e.innerHTML = `<svg width="${(ban * 2).toFixed(1)}" height="${(ban * 2).toFixed(1)}" style="display:block"><path d="${d}" stroke="rgba(${mau},${a.toFixed(2)})" fill="none"/></svg>`; }
    nhom.append(e); return { e, ban, goc0 };
  });
  goc.appendChild(lop); let hen: ReturnType<typeof setInterval> | undefined; let dau = 0; let roi = 0; const y0: number[] = []; const x0: number[] = []; const lan: number[] = [];
  const dat = (i: number) => { const m = mau2[i]; m.e.style.transform = `translate(${(x0[i] - m.ban).toFixed(1)}px,${(y0[i] - lan[i] * V - m.ban).toFixed(1)}px)`; };
  const buoc = () => {
    roi = ((performance.now() - dau) / 1000 / cham) * TOC; nhom.style.transform = `translate3d(0,${roi.toFixed(1)}px,0)`;
    mau2.forEach((_, i) => { if (y0[i] + roi - lan[i] * V >= h + LE) { lan[i] += 1; dat(i); } });
  };
  return {
    hien: (cho) => { clearInterval(hen); roi = 0; dau = performance.now(); nhom.style.transform = 'translate3d(0,0,0)'; mau2.forEach((m, i) => { [x0[i], y0[i]] = cho[m.goc0] ?? [0, -99]; lan[i] = 0; dat(i); }); lop.style.opacity = '1'; hen = setInterval(buoc, NHIP); },
    daRoi: () => [roi, roi], an: () => { lop.style.opacity = '0'; clearInterval(hen); }, huy: () => { clearInterval(hen); lop.remove(); },
  };
}
