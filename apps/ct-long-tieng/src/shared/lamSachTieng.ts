/** Hàm thuần cho "làm sạch tiếng" và phụ đề tự động — có test. */
import type { CauTg } from './duAn';

/** Đọc stderr của `silencedetect` ⇒ các khoảng lặng [a, b] (giây). Khoảng chưa đóng ở cuối tệp đóng bằng `thoiLuong`. */
export function docKhoangLang(stderr: string, thoiLuong: number | null): Array<{ a: number; b: number }> {
  const ra: Array<{ a: number; b: number }> = [];
  let mo: number | null = null;
  for (const m of stderr.matchAll(/silence_(start|end):\s*(-?[\d.]+)/g)) {
    const x = Math.max(0, Number(m[2]));
    if (m[1] === 'start') mo = x;
    else if (mo !== null) { if (x > mo) ra.push({ a: mo, b: x }); mo = null; }
  }
  if (mo !== null && thoiLuong && thoiLuong > mo) ra.push({ a: mo, b: thoiLuong });
  return ra;
}

/**
 * Câu Whisper ⇒ câu phụ đề dễ đọc: bỏ câu rỗng / lặp ảo giác, câu dài hơn `toiDa` ký tự chia ở ranh giới từ
 * (ưu tiên sau dấu câu), thời gian chia theo tỉ lệ số ký tự.
 */
export function chiaCauPhuDe(ds: Array<{ start: number; end: number; text: string }>, toiDa = 84): CauTg[] {
  const ra: CauTg[] = [];
  let truoc = '';
  for (const s of ds) {
    const chu = s.text.replace(/\s+/g, ' ').trim();
    if (!chu || !(s.end > s.start)) continue;
    if (chu === truoc) continue; // Whisper hay lặp nguyên câu khi gặp đoạn im
    truoc = chu;
    const phan: string[] = [];
    let con = chu;
    while (con.length > toiDa) {
      const dau = con.slice(0, toiDa + 1);
      let cat = Math.max(dau.lastIndexOf(', '), dau.lastIndexOf('. '), dau.lastIndexOf('? '), dau.lastIndexOf('! '));
      cat = cat > toiDa * 0.4 ? cat + 1 : dau.lastIndexOf(' ');
      if (cat <= 0) cat = toiDa;
      phan.push(con.slice(0, cat).trim());
      con = con.slice(cat).trim();
    }
    if (con) phan.push(con);
    const tong = phan.reduce((n, p) => n + p.length, 0);
    let t = s.start;
    for (const p of phan) {
      const dai = ((s.end - s.start) * p.length) / tong;
      ra.push({ batDau: Math.round(t * 1000) / 1000, ketThuc: Math.round((t + dai) * 1000) / 1000, chu: p });
      t += dai;
    }
  }
  return ra;
}
