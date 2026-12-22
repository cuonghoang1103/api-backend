/** Lời podcast chạy theo tiếng — phần THUẦN. */

/** Cắt lời thành câu ngắn để hiện từng dòng: theo dấu câu và xuống dòng, câu quá dài cắt ở dấu phẩy. */
export function tachCau(loi: string): string[] {
  const ra: string[] = [];
  for (const dong of loi.split(/\n+/)) {
    for (const cau of dong.match(/[^.!?…。！？]+(?:[.!?…。！？]+["”’)\]]*|$)/g) ?? []) {
      let c = cau.trim();
      while (c.length > 160) { const i = Math.max(c.lastIndexOf(', ', 150), c.lastIndexOf('; ', 150)), cat = i > 40 ? i + 1 : c.lastIndexOf(' ', 150) > 40 ? c.lastIndexOf(' ', 150) : 150; ra.push(c.slice(0, cat).trim()); c = c.slice(cat).trim(); }
      if (c) ra.push(c);
    }
  }
  return ra;
}
export const demChu = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
/** Khoảng 165 chữ mỗi phút, mỗi câu thêm 0,35 giây nghỉ. */
export const uocGiay = (cau: string[]) => cau.reduce((t, c) => t + (demChu(c) * 60) / 165 + 0.35, 0);
/** Giây bắt đầu của từng câu: dùng mốc đã ghi nếu đủ, không thì chia độ dài theo số chữ. */
export function mocCau(cau: string[], dai: number, moc: number[] | null): number[] {
  if (moc && moc.length === cau.length) return moc;
  const nang = cau.map((c) => uocGiay([c])), tong = nang.reduce((a, b) => a + b, 0) || 1; let t = 0;
  return nang.map((n) => { const x = t; t += (n / tong) * dai; return x; });
}
/** Câu đang đọc ở giây `s` (−1 khi chưa tới câu đầu). */
export function cauDangDoc(moc: number[], s: number): number { let a = 0, b = moc.length - 1, k = -1; while (a <= b) { const m = (a + b) >> 1; if (moc[m]! <= s + 0.05) { k = m; a = m + 1; } else b = m - 1; } return k; }
