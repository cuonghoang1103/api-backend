/**
 * Đồng hồ chung của cảnh tặng quà. Trình duyệt dựng khung theo từng lần có gì đổi: robot một nhịp, hộp quà một nhịp, sao một nhịp, xe tuần lộc một nhịp thì cộng lại
 * gần trăm khung một giây ở luồng chính (đo web thật 24/12/2026: 14,6% lúc quà rơi). Ở đây mọi thứ nhích trên cùng một lưới thời gian, chia nhỏ từ bước của xe
 * (muaV2.module.css, `bay`: 180 bước), nên mỗi khung làm hết việc của cả bốn.
 * Xe bay một mình thì để hoạt hình CSS chạy, rẻ nhất. Nhưng hễ thứ khác vẽ lại là hoạt hình đó bị kéo về luồng chính và đòi khung 120 lần một giây, nên lúc diễn cảnh
 * này giữ xe lại, tự đặt chỗ cho nó theo vạch chung, diễn xong thì trả cho CSS bay tiếp.
 */
import { dangCuon } from '../../../cuongmini/giacQuan';
import { docNac } from '../../../cuongmini/mucMay';

export const SO_BUOC = 180;
/** Từ lúc `nay`, còn bao lâu (ms) tới vạch đầu tiên cách ít nhất `dai`. */
export const denVach = (nay: number, dai: number, goc: number, buoc: number): number => { const t = nay + dai - goc; return Math.max(1, dai + Math.ceil(t / buoc) * buoc - t); };
/** Một vạch dài chừng bao nhiêu ms. vay: ngước nhìn, vẫy, đúng bằng bước của xe nên hai thứ chung khung; mung: chụp quà, nhảy; roi: quà đang rơi. */
export const DO_DAY = { vay: 83, mung: 42, roi: 28 } as const;
export type DoDay = keyof typeof DO_DAY;
/** Máy yếu (nấc 2, 3) thì hai đoạn nhiều động tác chậm đi một bậc. */
export const daiVach = (xeBuoc: number, k: DoDay, nac = 0): number => xeBuoc / Math.max(1, Math.round(xeBuoc / (nac >= 2 ? { vay: 83, mung: 83, roi: 42 }[k] : DO_DAY[k])));
export interface NhipCanh {
  /** hẹn tới vạch chung, xa ít nhất chừng này ms */ vach: (dai: number) => number; /** vạch gần `dai` nhất, để chuỗi dáng không dài thêm vì làm tròn */ gan: (dai: number) => number; day: (k: DoDay) => void;
  /** gọi mỗi vạch: xe nhích khi tới bước của nó. false = xe đã đi hết hoặc đã trả */ xe: (nay: number) => boolean; /** trả xe cho CSS */ tra: () => void;
}
export function taoNhip(xe: Element | null): NhipCanh {
  const ds = xe ? [xe, ...xe.children].flatMap((e) => e.getAnimations?.() ?? []) : [], a = ds[0], het = Number(a?.effect?.getComputedTiming().duration) || 15_000, buoc = het / SO_BUOC, dau = Number(a?.currentTime ?? 0), nay0 = performance.now(), goc = nay0 - (dau % buoc);
  let v = daiVach(buoc, 'vay', docNac()), qua = dau, truoc = nay0, cu = -1, giu = ds.length > 0; const moc = ds.map((x) => Number(x.currentTime ?? 0) - dau);
  try { ds.forEach((x) => x.pause()); } catch { giu = false; }
  const tra = () => { if (!giu) return; giu = false; ds.forEach((x, i) => { try { x.currentTime = qua + moc[i]; x.play(); } catch { /* xe đã gỡ */ } }); };
  return {
    vach: (d) => denVach(performance.now(), d, goc + 1, v), gan: (d) => denVach(performance.now(), Math.max(8, d - v / 2), goc + 1, v), day: (k) => { v = daiVach(buoc, k, docNac()); }, tra,
    xe: (nay) => { if (!giu) return false; if (!dangCuon()) qua += nay - truoc; truoc = nay; if (qua >= het - buoc) { tra(); return false; } const i = Math.floor(qua / buoc + 0.02); if (i !== cu) { cu = i; ds.forEach((x, j) => { x.currentTime = i * buoc + 1 + moc[j]; }); } return true; },
  };
}
