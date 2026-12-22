/**
 * Tuyến tàu của khoá Dekiru (22/12/2026) — hàm THUẦN cho trang tổng quan: tên ga, chia chặng, ga đang học, vé tháng.
 * Mỗi bài là một ga. Số ga và chặng suy từ `title` của bài trong tenBai.ts, không ghi cứng.
 *
 * Chạy test từ gốc repo: npx tsx --test frontend/src/components/sach-hoc/gaTau.test.ts
 */
import type { Plan } from '@/components/sach-hoc/lichHoc';
import type { Day, Lesson } from '@/components/sach-hoc/types';
import { CACH_DOC } from './tenGa';

export type MaChang = 'N5' | 'N4' | 'N3' | 'N2' | 'kho';
export type Ga = {
  /** Số thứ tự buổi (`Day.n`, từ 1). */
  n: number;
  /** Số bài hiện cho người học (Bài 0 = buổi 1). */
  so: number;
  jp: string;
  /** Tên có furigana, dạng `{漢字|かな}`. */
  ruby: string;
  romaji: string;
  vi: string;
  en: string;
  chang: MaChang;
};
export type Chang = { ma: MaChang; ga: Ga[] };

/** "買い物・食事 — Mua sắm, ăn uống · N4: …" ⇒ tên Nhật + nghĩa ngắn. Bài 0 không có tên Nhật trong tenBai.ts. */
export function tachTen(title: string): { jp: string; vi: string } {
  const [truoc, sau] = title.split(' — ');
  const gon = (t: string) => t.split(' · ')[0].split(':')[0].replace(/\s*\(.*$/, '').trim();
  return sau ? { jp: truoc.trim(), vi: gon(sau) } : { jp: '', vi: gon(truoc) };
}

/**
 * Chặng của một bài theo tên: `語彙…` là kho từ bổ sung (phụ lục, học lúc nào cũng được), có "N4/N3/N2" thì theo đó,
 * không ghi gì là phần theo sách 初級 (N5).
 */
export function changCua(title: string): MaChang {
  if (title.startsWith('語彙')) return 'kho';
  return (/N([2-5])/.exec(title)?.[0] as MaChang | undefined) ?? 'N5';
}

export function dungGa(days: readonly Pick<Day, 'n' | 'title'>[]): Ga[] {
  return days.map((d, i) => {
    const title = d.title ?? '';
    const { jp, vi } = tachTen(title);
    const [ruby, romaji, en] = CACH_DOC[i] ?? [jp || vi, '', vi];
    return { n: d.n, so: d.n - 1, jp: jp || boRuby(ruby), ruby, romaji, vi, en, chang: changCua(title) };
  });
}

export const boRuby = (s: string) => s.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');

/** Gom ga theo chặng, giữ thứ tự xuất hiện. */
export function chiaChang(ga: readonly Ga[]): Chang[] {
  const ra: Chang[] = [];
  for (const g of ga) {
    const c = ra.find((x) => x.ma === g.chang);
    if (c) c.ga.push(g); else ra.push({ ma: g.chang, ga: [g] });
  }
  return ra;
}

export type TienDoGa = { xong: number; tong: number; daQua: boolean };

/** Tiến độ từng ga (khoá = `n`). Ga đã qua khi MỌI mục có nội dung đã đánh dấu xong — cùng luật với `dayDone`. */
export function tienDoGa(days: readonly Day[], done: readonly string[], coBai: (l: Lesson) => boolean): Map<number, TienDoGa> {
  const xong = new Set(done);
  return new Map(days.map((d) => {
    const co = d.lessons.filter(coBai);
    const x = co.filter((l) => xong.has(l.id)).length;
    return [d.n, { xong: x, tong: co.length, daQua: co.length > 0 && x === co.length }];
  }));
}

/** Ga đang học = ga đầu tiên chưa qua. null = đã qua hết. */
export function gaDangHoc(ga: readonly Ga[], td: ReadonlyMap<number, TienDoGa>): Ga | null {
  return ga.find((g) => !td.get(g.n)?.daQua) ?? null;
}

/** Ga vừa qua kể từ lần xem trước. `daXem` null = lần đầu mở trang này ⇒ không coi dấu cũ là dấu mới. */
export function dauMoi(daQua: readonly number[], daXem: readonly number[] | null): number[] {
  if (!daXem) return [];
  const cu = new Set(daXem);
  return daQua.filter((n) => !cu.has(n));
}

export type Ve = { moiTuan: number; tuan: number; den: string };

const ngay = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const raIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Vé tháng: còn `conLai` bài, mỗi ngày học một bài vào các thứ đã chọn ⇒ bài cuối rơi vào ngày nào.
 * Đếm từ hôm nay, hoặc từ ngày bắt đầu nếu ngày đó còn ở phía trước. null = chưa đủ dữ kiện, hoặc không còn bài nào.
 */
export function tinhVe(thu: readonly number[], batDau: string, homNay: string, conLai: number): Ve | null {
  const ds = [...new Set(thu)].filter((x) => x >= 0 && x <= 6);
  if (!ds.length || conLai <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(batDau) || !homNay) return null;
  const cur = ngay(batDau > homNay ? batDau : homNay);
  // Nhảy trọn tuần trước, còn dư (1…k bài) mới dò từng ngày.
  const du = ((conLai - 1) % ds.length) + 1;
  cur.setDate(cur.getDate() + ((conLai - du) / ds.length) * 7);
  for (let con = du; ; cur.setDate(cur.getDate() + 1)) {
    if (ds.includes(cur.getDay()) && --con === 0) break;
  }
  return { moiTuan: ds.length, tuan: Math.ceil(conLai / ds.length), den: raIso(cur) };
}

/** Vé gợi ý cho người chưa lưu lịch: mỗi tuần một bài, đúng thứ của hôm nay. Một bài học đủ mọi mục mất 15–20 giờ. */
export function veGoiY(homNay: string | null): Plan {
  return { start: homNay ?? '', days: homNay ? [ngay(homNay).getDay()] : [], time: '20:00' };
}

/** Phím 1–9 hoặc a–i ⇒ thứ tự đáp án; null = không phải phím chọn. */
export function phimDapAn(phim: string, soDapAn: number): number | null {
  if (phim.length !== 1) return null;
  const j = /[1-9]/.test(phim) ? Number(phim) - 1 : phim.toLowerCase().charCodeAt(0) - 97;
  return j >= 0 && j < soDapAn ? j : null;
}
