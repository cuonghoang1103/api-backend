/**
 * Phụ đề kiểu mạng xã hội: (1) mẫu kiểu phụ đề đốt (datPhuDe), (2) "phụ đề động từng từ" — dựng lớp chữ karaoke /
 * từng từ từ MỐC TỪNG TỪ của Whisper (`.tu.json`), đặt đúng giây dựng qua các clip (cắt/tốc độ vẫn khớp).
 */
import type { Clip, KieuPhuDe } from './duAn';
import { daiDung, dungTai } from './toc';
import type { Lenh } from './lenh';

export interface Tu { a: number; b: number; w: string }

export const KIEU_PHU_DE: Record<string, { ten: string; phuDe: Partial<KieuPhuDe> }> = {
  'toi-gian': { ten: 'Tối giản (nền mờ)', phuDe: { font: 'Be Vietnam Pro', co: 42, mau: '#ffffff', kieu: 'nen', viTri: 'duoi' } },
  'tiktok-vang': { ten: 'TikTok vàng viền đen', phuDe: { font: 'Be Vietnam Pro', co: 58, mau: '#ffe14d', kieu: 'vien', viTri: 'duoi' } },
  'youtube-trang': { ten: 'YouTube trắng bóng', phuDe: { font: 'Be Vietnam Pro', co: 46, mau: '#ffffff', kieu: 'bong', viTri: 'duoi' } },
  'bai-giang': { ten: 'Bài giảng (song ngữ)', phuDe: { font: 'Be Vietnam Pro', co: 40, mau: '#ffffff', mauGoc: '#f3c26b', kieu: 'nen', viTri: 'duoi', nguon: 'ca-hai' } },
  'tieu-de-tren': { ten: 'Trên đầu khung', phuDe: { font: 'Be Vietnam Pro', co: 48, mau: '#ffffff', kieu: 'vien', viTri: 'tren' } },
};

export const KIEU_CHU_DONG = {
  karaoke: { ten: 'Karaoke (từ đang nói đổi màu)', kieu: 'karaoke' as const, mau: '#ffffff', mauTu: ['#ffe14d'] },
  'tung-tu': { ten: 'Hiện từng từ', kieu: 'tung-tu' as const, mau: '#ffffff', mauTu: [] as string[] },
  'nay-tu': { ten: 'Nảy từng từ (TikTok)', kieu: 'nay-tu' as const, mau: '#ffffff', mauTu: ['#ffffff', '#6ee7ff', '#ffe14d'] },
  // K4 — caption creator: dựng bằng `lenhCaption` (shared/chuDongLoi.ts — từ khoá tô màu + phóng, 1–3 từ, emoji).
  hormozi: { ten: 'Hormozi (từ khoá tô màu)', kieu: 'pop-tu' as const, mau: '#ffffff', mauTu: [] as string[] },
  mrbeast: { ten: 'MrBeast (nảy + emoji)', kieu: 'nay-tu' as const, mau: '#ffffff', mauTu: [] as string[] },
};
export type KieuChuDongPD = keyof typeof KIEU_CHU_DONG;

/** Mốc từng từ (giây nguồn của từng nguồn) ⇒ từ trên timeline (giây dựng), bỏ từ rơi ngoài khúc dùng. */
export function tuTrenTimeline(chuoi: Clip[], tuCua: (nguon: string) => Tu[] | undefined): Tu[] {
  const ra: Tu[] = [];
  let T = 0;
  for (const c of chuoi) {
    for (const x of tuCua(c.nguon) ?? []) {
      const giua = (x.a + x.b) / 2;
      if (giua < c.a || giua >= c.b) continue;
      ra.push({ a: T + dungTai(c, Math.max(c.a, x.a)), b: T + dungTai(c, Math.min(c.b, x.b)), w: x.w.trim() });
    }
    T += daiDung(c);
  }
  return ra.filter((x) => x.w).sort((p, q) => p.a - q.a);
}

/** Gom từ thành cụm ngắn (≤ toiDa từ, ngắt ở dấu câu hoặc khoảng nghỉ > 0,6 s). */
export function gomCum(tu: Tu[], toiDa = 4): Tu[][] {
  const ra: Tu[][] = [];
  let cum: Tu[] = [];
  for (const x of tu) {
    const truoc = cum[cum.length - 1];
    if (cum.length && (cum.length >= toiDa || x.a - truoc.b > 0.6 || /[.,!?;:…]$/.test(truoc.w))) { ra.push(cum); cum = []; }
    cum.push(x);
  }
  if (cum.length) ra.push(cum);
  return ra;
}

/** Lệnh dựng lớp chữ động cho từng cụm. Lớp chữ dùng y theo khung (dọc ⇒ cao hơn mép dưới). */
export function lenhPhuDeDong(tu: Tu[], kieu: KieuChuDongPD = 'karaoke', o: { y?: number; co?: number; toiDa?: number; inHoa?: boolean; nen?: boolean } = {}): Lenh[] {
  const k = KIEU_CHU_DONG[kieu];
  return gomCum(tu, o.toiDa ?? 4).map((cum, i, ds) => {
    const batDau = cum[0].a;
    const cuoi = cum[cum.length - 1].b;
    const ketThuc = Math.max(cuoi, Math.min(ds[i + 1]?.[0].a ?? Infinity, cuoi + 0.4));
    const chu = cum.map((x) => x.w).join(' ');
    return {
      loai: 'themChu', noiDung: o.inHoa ? chu.toLocaleUpperCase('vi') : chu, batDau, ketThuc,
      kieu: {
        ten: `Phụ đề động ${i + 1}`, co: o.co ?? 64, dam: true, mau: k.mau, y: o.y ?? 0.78, vien: { bat: true, mau: '#000000', day: 7 }, bong: true,
        ...(o.nen ? { nen: { bat: true, mau: '#000000', doMo: 0.6, bo: 10 } } : {}),
        chuDong: { kieu: k.kieu, tu: cum.map((x) => Math.max(0, Math.round((x.a - batDau) * 1000) / 1000)), daiTu: 0.12, mauTu: k.mauTu, nhoe: false },
      },
    } as Lenh;
  });
}

/** Thay các từ nằm trong câu [a, b) bằng chữ mới, rải đều thời gian trong khoảng các từ cũ chiếm (giữ nhịp câu). */
export function suaTuTrongCau(tu: Tu[], a: number, b: number, chu: string): Tu[] {
  const trong = tu.filter((x) => x.a >= a - 1e-3 && x.a < b);
  const moi = chu.split(/\s+/).filter(Boolean);
  if (!moi.length) return tu.filter((x) => !trong.includes(x));
  const dau = trong[0]?.a ?? a;
  const cuoi = trong[trong.length - 1]?.b ?? b;
  // Cùng số từ ⇒ giữ nguyên mốc từng từ, chỉ đổi chữ.
  const thay = trong.length === moi.length
    ? trong.map((x, i) => ({ ...x, w: ` ${moi[i]}` }))
    : moi.map((w, i) => ({ a: +(dau + ((cuoi - dau) * i) / moi.length).toFixed(3), b: +(dau + ((cuoi - dau) * (i + 1)) / moi.length).toFixed(3), w: ` ${w}` }));
  return [...tu.filter((x) => !trong.includes(x)), ...thay].sort((p, q) => p.a - q.a);
}
