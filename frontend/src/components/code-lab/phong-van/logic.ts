/**
 * Khu "Luyện phỏng vấn" (/code-lab/phong-van) — logic THUẦN: lọc, sắp xếp, lộ trình theo dạng,
 * thống kê, lưới lịch hoạt động. Không đụng React/DOM ⇒ test được:
 *   npx tsx --test frontend/src/components/code-lab/phong-van/logic.test.ts
 */
import type { CodeDifficulty, PvCuaToi, PvDe, PvGoi } from '@/types/code-lab';
import { dich } from '../../../lib/dich';

export type TrangThai = 'SOLVED' | 'IN_PROGRESS' | 'TODO';
export type KhoaSapXep = 'thuTu' | 'ten' | 'doKho' | 'tiLe' | 'phut';
export type ChieuSapXep = 'tang' | 'giam';

export interface BoLoc {
  /** slug track; '' = mọi bộ. */
  bo: string;
  q: string;
  /** moduleId; null = mọi dạng. */
  dang: number | null;
  doKho: CodeDifficulty | '';
  trangThai: TrangThai | '';
}

export const LOC_RONG: BoLoc = { bo: '', q: '', dang: null, doKho: '', trangThai: '' };

const THU_TU_DO_KHO: Record<CodeDifficulty, number> = { EASY: 0, MEDIUM: 1, HARD: 2, EXPERT: 3 };

/** Tên chương theo bộ đề (khớp khoá học). Bộ/chương không có trong bảng ⇒ "Chương N". */
export const TEN_CHUONG: Record<string, Record<number, string>> = {
  'dsa-interview-practice': {
    get 1() { return dich('Mảng & băm', 'Arrays & hashing'); },
    get 2() { return dich('Hai con trỏ & cửa sổ trượt', 'Two pointers & sliding window'); },
    get 3() { return dich('Stack, queue & danh sách liên kết', 'Stacks, queues & linked lists'); },
    get 4() { return dich('Tìm kiếm nhị phân', 'Binary search'); },
    get 5() { return dich('Cây', 'Trees'); },
    get 6() { return dich('Heap & khoảng', 'Heaps & intervals'); },
    get 7() { return dich('Đồ thị', 'Graphs'); },
    8: 'Quay lui',
    get 9() { return dich('Quy hoạch động', 'Dynamic programming'); },
    get 10() { return dich('Thể hiện khi phỏng vấn', 'Performing in the interview'); },
    get 11() { return dich('Phỏng vấn thử', 'Mock interviews'); },
  },
  'csd201-practice': {
    get 0() { return dich('Độ phức tạp', 'Complexity'); },
    get 1() { return dich('Mảng & danh sách liên kết', 'Arrays & linked lists'); },
    2: 'Stack, queue & heap',
    get 3() { return dich('Đệ quy', 'Recursion'); },
    get 4() { return dich('Cây', 'Trees'); },
    get 5() { return dich('Đồ thị', 'Graphs'); },
    get 6() { return dich('Sắp xếp', 'Sorting'); },
    get 7() { return dich('Băm', 'Hashing'); },
    get 8() { return dich('Xử lý văn bản', 'Text processing'); },
    get 9() { return dich('Cấu trúc nâng cao', 'Advanced structures'); },
    get 10() { return dich('Đề phỏng vấn', 'Interview problems'); },
    get 11() { return dich('PE luyện', 'PE practice'); },
  },
};

/** "2.1 Two pointers: one pass…" ⇒ { so: 2, ten: "Two pointers: one pass…" }. Không có số ⇒ so = null. */
export function tachTenDang(name: string): { so: number | null; ma: string | null; ten: string } {
  const m = /^\s*(\d+)\.(\d+)\s+(.*)$/.exec(name);
  if (!m) return { so: null, ma: null, ten: name.trim() };
  return { so: Number(m[1]), ma: `${m[1]}.${m[2]}`, ten: m[3].replace(/^[⭐🧪🎯\s]+/u, '').trim() };
}

/** Phần trước dấu ":" — tên dạng ngắn cho cột bảng ("Two pointers"). */
export function tenDangNgan(name: string): string {
  const { ten } = tachTenDang(name);
  const i = ten.indexOf(':');
  return (i > 0 ? ten.slice(0, i) : ten).trim();
}

export function trangThaiCua(id: number, me: PvCuaToi | null): TrangThai {
  return me?.status[id]?.s ?? 'TODO';
}

export function chuanHoa(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
}

export function locDe(ds: readonly PvDe[], loc: BoLoc, me: PvCuaToi | null): PvDe[] {
  const q = chuanHoa(loc.q.trim());
  return ds.filter((p) =>
    (!loc.bo || p.trackSlug === loc.bo)
    && (loc.dang == null || p.moduleId === loc.dang)
    && (!loc.doKho || p.difficulty === loc.doKho)
    && (!loc.trangThai || trangThaiCua(p.id, me) === loc.trangThai)
    && (!q || chuanHoa(p.title).includes(q)),
  );
}

/** Sắp xếp ỔN ĐỊNH; `thuTu` = thứ tự lộ trình máy chủ trả (chỉ số trong `ds` gốc). */
export function sapXep(ds: readonly PvDe[], khoa: KhoaSapXep, chieu: ChieuSapXep, thuTuGoc: Map<number, number>): PvDe[] {
  const dau = chieu === 'tang' ? 1 : -1;
  const goc = (p: PvDe) => thuTuGoc.get(p.id) ?? 0;
  const so = (a: PvDe, b: PvDe): number => {
    switch (khoa) {
      case 'ten': return a.title.localeCompare(b.title, 'vi');
      case 'doKho': return THU_TU_DO_KHO[a.difficulty] - THU_TU_DO_KHO[b.difficulty];
      case 'phut': return (a.minutes ?? 1e6) - (b.minutes ?? 1e6);
      case 'tiLe': {
        // chưa có số liệu luôn xuống cuối, bất kể chiều
        if (a.acceptance == null && b.acceptance == null) return 0;
        if (a.acceptance == null) return 1 * dau;
        if (b.acceptance == null) return -1 * dau;
        return a.acceptance - b.acceptance;
      }
      default: return goc(a) - goc(b);
    }
  };
  return [...ds].sort((a, b) => so(a, b) * dau || goc(a) - goc(b));
}

/** Bài ngẫu nhiên: ưu tiên đề CHƯA đạt trong danh sách đang lọc; hết thì lấy bất kỳ. */
export function chonNgauNhien(ds: readonly PvDe[], me: PvCuaToi | null, rnd: () => number = Math.random): PvDe | null {
  if (!ds.length) return null;
  const chua = ds.filter((p) => trangThaiCua(p.id, me) !== 'SOLVED');
  const kho = chua.length ? chua : ds;
  return kho[Math.min(kho.length - 1, Math.floor(rnd() * kho.length))];
}

export interface DangLoTrinh { id: number; ma: string | null; ten: string; tong: number; dat: number; dang: number }
export interface ChuongLoTrinh { so: number | null; ten: string; dangs: DangLoTrinh[]; tong: number; dat: number }

/** Lộ trình kiểu NeetCode: dạng (module) gom theo chương, giữ thứ tự học; dạng chưa có đề bị bỏ. */
export function loTrinh(goi: Pick<PvGoi, 'patterns' | 'problems' | 'me'>, bo: string): ChuongLoTrinh[] {
  const theoDang = new Map<number, PvDe[]>();
  for (const p of goi.problems) {
    if (p.trackSlug !== bo) continue;
    const arr = theoDang.get(p.moduleId) ?? [];
    arr.push(p);
    theoDang.set(p.moduleId, arr);
  }
  const out: ChuongLoTrinh[] = [];
  for (const m of goi.patterns) {
    if (m.trackSlug !== bo) continue;
    const des = theoDang.get(m.id);
    if (!des?.length) continue;
    const { so, ma, ten } = tachTenDang(m.name);
    let ch = out[out.length - 1];
    if (!ch || ch.so !== so) {
      ch = { so, ten: so != null ? (TEN_CHUONG[bo]?.[so] ?? dich(`Chương ${so}`, `Chapter ${so}`)) : dich('Khác', 'Other'), dangs: [], tong: 0, dat: 0 };
      out.push(ch);
    }
    const dat = des.filter((p) => trangThaiCua(p.id, goi.me) === 'SOLVED').length;
    const dang = des.filter((p) => trangThaiCua(p.id, goi.me) === 'IN_PROGRESS').length;
    ch.dangs.push({ id: m.id, ma, ten, tong: des.length, dat, dang });
    ch.tong += des.length;
    ch.dat += dat;
  }
  return out;
}

export interface ThongKe {
  theoDoKho: Array<{ doKho: CodeDifficulty; dat: number; tong: number }>;
  dat: number;
  tong: number;
  /** Dạng đã đạt nhiều nhất (theo tỉ lệ, ≥ 1 đề đạt). */
  manh: DangLoTrinh[];
  /** Dạng cần luyện: đã thử mà tỉ lệ đạt thấp nhất, rồi tới dạng chưa đụng theo thứ tự học. */
  yeu: DangLoTrinh[];
}

export function thongKe(goi: Pick<PvGoi, 'patterns' | 'problems' | 'me'>, bo: string): ThongKe {
  const ds = goi.problems.filter((p) => !bo || p.trackSlug === bo);
  const theoDoKho = (['EASY', 'MEDIUM', 'HARD'] as const).map((d) => {
    const nhom = ds.filter((p) => p.difficulty === d || (d === 'HARD' && p.difficulty === 'EXPERT'));
    return { doKho: d as CodeDifficulty, tong: nhom.length, dat: nhom.filter((p) => trangThaiCua(p.id, goi.me) === 'SOLVED').length };
  });
  const dangs = (bo ? loTrinh(goi, bo) : [...new Set(goi.problems.map((p) => p.trackSlug))].flatMap((b) => loTrinh(goi, b))).flatMap((c) => c.dangs);
  const tiLe = (d: DangLoTrinh) => d.dat / d.tong;
  const manh = dangs.filter((d) => d.dat > 0).sort((a, b) => tiLe(b) - tiLe(a) || b.dat - a.dat).slice(0, 3);
  const daThu = dangs.filter((d) => d.dat + d.dang > 0 && d.dat < d.tong).sort((a, b) => tiLe(a) - tiLe(b));
  const chuaDung = dangs.filter((d) => d.dat + d.dang === 0);
  const yeu = [...daThu, ...chuaDung].filter((d) => !manh.includes(d)).slice(0, 3);
  return { theoDoKho, dat: theoDoKho.reduce((s, x) => s + x.dat, 0), tong: ds.length, manh, yeu };
}

export interface ONgay { ngay: string; nop: number; dat: number; muc: 0 | 1 | 2 | 3 | 4; tuongLai: boolean }

function congNgay(ngay: string, n: number): string {
  return new Date(Date.parse(`${ngay}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Lưới lịch: mảng TUẦN (cột), mỗi tuần 7 ô thứ Hai → Chủ nhật. Ô sau hôm nay đánh `tuongLai`. */
export function luoiLich(tuNgay: string, homNay: string, hoatDong: PvCuaToi['hoatDong']): ONgay[][] {
  const tuan: ONgay[][] = [];
  let d = tuNgay;
  while (d <= homNay) {
    const cot: ONgay[] = [];
    for (let i = 0; i < 7; i++, d = congNgay(d, 1)) {
      const h = hoatDong[d];
      const nop = h?.nop ?? 0;
      const dat = h?.dat ?? 0;
      const tong = Math.max(nop, dat);
      const muc = (tong === 0 ? 0 : tong === 1 ? 1 : tong <= 3 ? 2 : tong <= 6 ? 3 : 4) as ONgay['muc'];
      cot.push({ ngay: d, nop, dat, muc, tuongLai: d > homNay });
    }
    tuan.push(cot);
  }
  return tuan;
}

export const NHAN_DO_KHO: Record<CodeDifficulty, string> = { get EASY() { return dich('Dễ', 'Easy'); }, get MEDIUM() { return dich('Vừa', 'Medium'); }, get HARD() { return dich('Khó', 'Hard'); }, get EXPERT() { return dich('Rất khó', 'Very hard'); } };
