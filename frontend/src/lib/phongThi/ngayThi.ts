/** Ngày theo giờ Việt Nam, dạng "2026-12-23". */
export const ngayVn = (d: Date): string => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 10);
/** Còn mấy ngày: 0 = hôm nay, âm = đã qua. */
export const conNgay = (nay: string, ngay: string): number => Math.round((Date.parse(ngay) - Date.parse(nay)) / 86_400_000);
