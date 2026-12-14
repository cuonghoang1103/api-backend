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

/** Một từ Whisper (giây nguồn). */
export interface TuNoi { a: number; b: number; w: string }

/** Từ đệm / ngập ngừng hay gặp (Việt + Anh): ờ, à, ừm, ơ, ạ kéo dài, um, uh, hmm… */
const TU_DEM = /^(ờ+m*|ơ+m*|ớ+m*|ầ+m+|à+|ừ+m*|ư+m+|hừm+|hử+|ạ+m+|um+|uhm*|uh+|ah+|eh+|er+m*|hmm+|mm+|ừa)$/u;
/** Whisper hay chép "ờ" thành "ở," — giới từ "ở" luôn cần tân ngữ nên "ở" + dấu ngắt ⇒ coi là từ đệm. */
export const laTuDem = (w: string): boolean => {
  const tho = w.toLowerCase().normalize('NFC').trim();
  const g = tho.replace(/[\s.,!?…"'“”-]+/gu, '');
  return TU_DEM.test(g) || (g === 'ở' && /^ở[,.…!?]/u.test(tho));
};

/**
 * Chỗ nói ngập ngừng nên cắt: (1) từ đệm Whisper đã chép (ờ, à, um…); (2) "khoảng hở có tiếng" giữa hai từ — Whisper
 * hay BỎ QUA tiếng ậm ừ nên chỗ đó không có từ nào. `nhe` = các đoạn NHỎ hơn mức tiếng nói (dò −30 dB): thở, đuôi
 * từ, nền đều nằm trong đó. Mốc từ của Whisper hay kết thúc SỚM hơn tiếng thật (đuôi "Docker" lọt vào khoảng hở), nên
 * chỉ xét LÕI khoảng hở (bỏ 0,15 s đầu, 0,1 s cuối): lõi có ≥ `coTiengToiThieu` giây tiếng to ⇒ ngập ngừng, cắt lõi.
 */
export function timTuDem(tu: TuNoi[], nhe: Array<{ a: number; b: number }>, hoToiThieu = 0.45, coTiengToiThieu = 0.2): Array<{ a: number; b: number; ly: 'tu' | 'ngap' }> {
  const ds = tu.filter((x) => x.b > x.a).sort((x, y) => x.a - y.a);
  const ra: Array<{ a: number; b: number; ly: 'tu' | 'ngap' }> = [];
  const imTrong = (a: number, b: number) => nhe.reduce((s, k) => s + Math.max(0, Math.min(b, k.b) - Math.max(a, k.a)), 0);
  for (let i = 0; i < ds.length; i += 1) {
    const x = ds[i];
    if (laTuDem(x.w)) ra.push({ a: x.a, b: x.b, ly: 'tu' });
    const y = ds[i + 1];
    if (!y) continue;
    const a = x.b + 0.15;
    const b = y.a - 0.1;
    if (y.a - x.b >= hoToiThieu && b - a - imTrong(a, b) >= coTiengToiThieu) ra.push({ a: +a.toFixed(3), b: +b.toFixed(3), ly: 'ngap' });
  }
  // Gộp chỗ sát nhau (≤ 0,2 s — từ đệm ngay cạnh khoảng hở): cắt một lần, không để lại mẩu tiếng lẻ.
  ra.sort((x, y) => x.a - y.a);
  const gop: typeof ra = [];
  for (const k of ra) {
    const t = gop[gop.length - 1];
    if (t && k.a <= t.b + 0.2) { t.b = Math.max(t.b, k.b); if (k.ly === 'tu') t.ly = 'tu'; } else gop.push({ ...k });
  }
  return gop;
}
