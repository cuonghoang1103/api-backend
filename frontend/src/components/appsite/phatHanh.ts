/**
 * MỘT cờ phát hành (`ThongTinStore.coTren`, hỏi App Store thật) điều khiển mọi câu chữ trong DỮ LIỆU của app (22/12/2026).
 * Trước đó chỉ huy hiệu ở đầu trang theo cờ; bên dưới vẫn "Mở App Store…", "quét mã QR ở trang này" khi app chưa lên store.
 *
 * Câu nào chỉ đúng khi app ĐÃ có trên store thì khai kèm bản `chuaCo`; hàm này chọn đúng bản. Chữ khung nằm ở chu.ts.
 */
import type { AppSite } from './types';

export function theoPhatHanh(site: AppSite, coTren: boolean): AppSite {
  if (coTren) return site;
  return {
    ...site,
    huongDan: site.huongDan.map((n) => ({ ...n, buoc: n.buoc.map((b) => (b.chuaCo ? { ...b, ...b.chuaCo } : b)) })),
    hoiDap: site.hoiDap.map((c) => (c.dapChuaCo ? { ...c, dap: c.dapChuaCo } : c)),
  };
}
