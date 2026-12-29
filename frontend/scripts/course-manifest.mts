/**
 * Sinh mục lục nhẹ (manifest.ts) cho các khoá kiểu sách — Dekiru và IELTS.
 *
 * Vì sao: trang khoá từng import TĨNH toàn bộ nội dung (Dekiru ~4 MB JS một
 * cục). Giờ trang chỉ mang mục lục + tóm tắt từng buổi (tệp sinh ra ở đây),
 * còn nội dung một buổi tải khi mở (`loadBai` / `loadNgay`, mỗi buổi một chunk).
 *
 *   npm run course:manifest          # ghi lại manifest.ts (cũng chạy ở `prebuild`)
 *   npm run course:manifest:check    # KHÔNG ghi; lệch nội dung thì exit 1
 *
 * Chạy bằng Node thuần (tách kiểu TS, Node ≥ 22.6) để không cần thêm `tsx` vào
 * image frontend; `npx tsx scripts/course-manifest.mts` cũng chạy được. Nhờ
 * vậy các tệp nội dung chỉ được có `import type` — đúng như hiện nay.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';

type Lesson = { id: string; kind: string; title: string; goal: string; minutes: number; blocks?: unknown[] };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANG = join(ROOT, 'src/app/language/[code]');
/*
 * Import TƯƠNG ĐỐI không đuôi giữa các tệp bài (`import { H } from './thiCuoiKy123'`, 09/11/2026) — webpack/Vite
 * tự thêm `.ts`, còn Node thì không ⇒ ERR_MODULE_NOT_FOUND. Hook nhỏ này thêm `.ts` khi tệp đó có thật.
 */
register('data:text/javascript,' + encodeURIComponent(`
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
export async function resolve(spec, ctx, next) {
  if ((spec.startsWith('./') || spec.startsWith('../')) && !/\\.[cm]?[jt]sx?$/.test(spec) && ctx.parentURL && ctx.parentURL.startsWith('file:')) {
    const u = new URL(spec + '.ts', ctx.parentURL);
    if (existsSync(fileURLToPath(u))) return next(u.href, ctx);
  }
  return next(spec, ctx);
}`));
const load = (p: string) => import(pathToFileURL(p).href);

const { dayMeta } = await load(join(ROOT, 'src/components/sach-hoc/manifest.ts'));

/** Số N của các tệp `<prefix>N.ts` trong thư mục, tăng dần. */
const numbered = (dir: string, prefix: string) =>
  readdirSync(dir)
    .map((f) => new RegExp(`^${prefix}(\\d+)\\.ts$`).exec(f)?.[1])
    .filter((x): x is string => !!x)
    .map(Number)
    .sort((a, b) => a - b);

type Spec = {
  name: string;
  dir: string;
  /** Tệp bộ nạp — phải có `import('./<prefix>N')` cho MỌI N trong manifest. */
  loader: string;
  prefix: string;
  /** Nội dung đầy đủ theo số tệp — PHẢI khớp với những gì bộ nạp trả về. */
  written: () => Promise<Record<number, Lesson[]>>;
  /**
   * (Tuỳ chọn) Tiền tố id BẮT BUỘC của buổi n — áp cho id bài VÀ id mọi bài tập (khối có `t` + `id`),
   * kèm kiểm trùng id toàn khoá. Dùng cho khoá mới tách tiến độ theo tiền tố (IELTS Tập 2: `t2dN-`).
   */
  idPrefix?: (n: number) => string;
};

/** Mọi khối có `t` + `id` (quiz, mcq, listen, essay, speak, phatam…) ở mọi độ sâu của nội dung bài. */
function idKhoi(x: unknown, out: string[] = []): string[] {
  if (Array.isArray(x)) for (const y of x) idKhoi(y, out);
  else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    if (typeof o.t === 'string' && typeof o.id === 'string') out.push(o.id);
    for (const v of Object.values(o)) if (v && typeof v === 'object') idKhoi(v, out);
  }
  return out;
}

/** Lỗi tiền tố id + id trùng (tiến độ & điểm lưu theo id — trùng là hai bài ghi đè điểm của nhau). */
function kiemId(spec: Spec, written: Record<number, Lesson[]>): string[] {
  if (!spec.idPrefix) return [];
  const loi: string[] = [];
  const thay = new Map<string, string>();
  for (const [k, ls] of Object.entries(written)) {
    const n = Number(k);
    const tt = spec.idPrefix(n);
    for (const l of ls) {
      for (const [loai, id] of [['bài', l.id] as const, ...idKhoi(l.blocks).map((id) => ['bài tập', id] as const)]) {
        if (!id.startsWith(tt)) loi.push(`${spec.name} ngày ${n}: id ${loai} "${id}" phải bắt đầu bằng "${tt}"`);
        // Bài (kind 'bai') và bài tập (kind 'baitap') lưu tiến độ ở hai ngăn riêng ⇒ chỉ trùng trong cùng loại mới hỏng.
        const khoa = `${loai}:${id}`, o = `ngày ${n} (${l.id})`;
        if (thay.has(khoa)) loi.push(`${spec.name}: id ${loai} "${id}" trùng — ${thay.get(khoa)} và ${o}`);
        else thay.set(khoa, o);
      }
    }
  }
  return loi;
}

const SPECS: Spec[] = [
  {
    name: 'Dekiru',
    dir: join(LANG, 'dekiru/bai'),
    loader: 'index.ts',
    prefix: 'bai',
    // Cùng luật với loadBai (bai/index.ts): các bài soạn + mục 📖 Theo sách ở cuối + Chữ Hán của lớp.
    written: async () => {
      const dir = join(LANG, 'dekiru/bai');
      const sach: Record<number, Lesson> = {
        ...(await load(join(dir, 'sach.ts'))).SACH,
        ...(await load(join(dir, 'sach2.ts'))).SACH_2,
      };
      // Bài "Chữ Hán của lớp" chèn sau bN-kanji — cùng hàm với bộ nạp.
      const { chenHanLop } = await load(join(dir, 'hanLop.ts'));
      // + mục 🃏 Luyện nhớ / 🎌 Luyện bảng chữ — cùng hàm với bộ nạp (luyenNho.ts).
      const { chenLuyenNho, chenHinh } = await load(join(dir, 'luyenNho.ts'));
      // + 🔁 Luyện câu 2 chiều + ✍️ Tập viết (Bài 1–10) — cùng hàm với bộ nạp (luyenCau.ts).
      const { chenLuyenCau } = await load(join(dir, 'luyenCau.ts'));
      const lc13 = (await load(join(dir, 'luyenCauB13.ts'))).LUYEN_CAU as Record<number, Lesson[]>;
      const lc47 = (await load(join(dir, 'luyenCauB47.ts'))).LUYEN_CAU as Record<number, Lesson[]>;
      const lc810 = (await load(join(dir, 'luyenCauB810.ts'))).LUYEN_CAU as Record<number, Lesson[]>;
      const hinh14 = await load(join(dir, 'hinhB14.ts'));
      const hinh57 = await load(join(dir, 'hinhB57.ts'));
      const hinh810 = await load(join(dir, 'hinhB810.ts'));
      const hinh1113 = await load(join(dir, 'hinhB1113.ts'));
      const hinh1415 = await load(join(dir, 'hinhB1415.ts'));
      const docTo = await load(join(dir, 'docTo14.ts'));
      const thi113 = (await load(join(dir, 'thiThu113.ts'))).THI_THU_113 as Lesson[];
      const kt49 = await load(join(dir, 'kiemTraBai49.ts'));
      const kt13 = (await load(join(dir, 'kiemTraBai13.ts'))).KIEM_TRA as Record<number, Lesson[]>;
      const ck123 = (await load(join(dir, 'thiCuoiKy123.ts'))).THI_CUOI_KY_123 as Lesson[];
      // 📝 Đề thi 50 câu Bài 4–10 (10/12/2026) — cùng hàm với bộ nạp (deThiBai.ts).
      const { deThiBai } = await load(join(dir, 'deThiBai.ts'));
      // 📌 Ôn thi JPD113 theo tài liệu thật của cô (10/12/2026) — cùng thứ tự với bộ nạp (onThi113Co.ts, Bài 0–3).
      const onThiCo = (await load(join(dir, 'onThi113Co.ts'))).ON_THI_CO as Record<number, Lesson[]>;
      // 🗓 Theo slot của cô (13/12/2026) — cùng thứ tự với bộ nạp (theoSlotCo.ts, Bài 0–3, sau onThi113Co).
      const slotCo = (await load(join(dir, 'theoSlotCo.ts'))).THEO_SLOT_CO as Record<number, Lesson[]>;
      const sl113 = await load(join(dir, 'slide113.ts'));
      const s45 = (await load(join(dir, 'slideB45.ts'))).SLIDE_B45 as Lesson[];
      const s67 = (await load(join(dir, 'slideB67.ts'))).SLIDE_B67 as Lesson[];
      const l45 = await load(join(dir, 'luyenThemB45.ts'));
      const l67 = await load(join(dir, 'luyenThemB67.ts'));
      const slotB4 = /^slot-0[1-4]-/;
      const slotB6 = /^(slot-1[0-4]-|slide-tong-hop-b6$)/;
      const j3 = await load(join(dir, 'jp113B3.ts'));
      const j12 = await load(join(dir, 'jp113B12.ts'));
      const slideVaLuyen = (n: number): Lesson[] =>
        n === 1 ? [...j12.JP113_B1, ...j12.LT_B1]
        : n === 2 ? [...j12.JP113_B2, ...j12.LT_B2]
        : n === 3 ? [...j3.JP113_B3, ...j3.LT_B3]
        : n === 4 ? [...s45.filter((l) => slotB4.test(l.id)), ...l45.LUYEN_THEM_B4]
        : n === 5 ? [...s45.filter((l) => !slotB4.test(l.id)), ...l45.LUYEN_THEM_B5]
        : n === 6 ? [...s67.filter((l) => slotB6.test(l.id)), ...l67.LUYEN_THEM_B6]
        : [...s67.filter((l) => !slotB6.test(l.id)), ...l67.LUYEN_THEM_B7];
      const lt0 = (await load(join(dir, 'luyenThemB0.ts'))).LUYEN_THEM_B0 as Lesson[];
      const l89 = await load(join(dir, 'luyenThemB89.ts'));
      const l10 = (await load(join(dir, 'luyenThemB10.ts'))).LUYEN_THEM_B10 as Lesson[];
      const l1112 = await load(join(dir, 'luyenThemB1112.ts'));
      const l1314 = await load(join(dir, 'luyenThemB1314.ts'));
      const l15 = (await load(join(dir, 'luyenThemB15.ts'))).LUYEN_THEM_B15 as Lesson[];
      const out: Record<number, Lesson[]> = {};
      // Tệp baiN.ts mà bộ nạp CHƯA import (agent đang soạn dở) ⇒ bỏ qua, không đưa vào mục lục (09/11/2026:
      // manifest từng commit kèm Bài 18 dở ⇒ kiểm "khớp nội dung" trên cây sạch báo đỏ).
      const boNap = readFileSync(join(dir, 'index.ts'), 'utf8');
      for (const n of numbered(dir, 'bai')) {
        if (!boNap.includes(`import('./bai${n}')`)) { console.warn(`… Dekiru: bỏ qua bai${n}.ts (chưa có trong bộ nạp index.ts)`); continue; }
        const m = await load(join(dir, `bai${n}.ts`));
        const bai: Lesson[] = m[`BAI_${n}`];
        if (!Array.isArray(bai)) throw new Error(`bai${n}.ts không export BAI_${n}`);
        const extra: Lesson | undefined = m[`SACH_${n}`] ?? sach[n];
        // Bài 4–7: thêm "Theo slide lớp" + "Luyện thêm" — cùng luật chia với loadGoc (bai/index.ts).
        const them: Lesson[] = n >= 1 && n <= 7 ? slideVaLuyen(n) : n === 0 ? lt0 : n === 8 || n === 9 ? l89[`LUYEN_THEM_B${n}`] : n === 10 ? l10 : n === 11 || n === 12 ? l1112[`LUYEN_THEM_B${n}`] : n === 13 || n === 14 ? l1314[`LUYEN_THEM_B${n}`] : n === 15 ? l15 : [];
        const hinh: Lesson[] | undefined = n >= 1 && n <= 4 ? hinh14[`HINH_B${n}`] : n >= 5 && n <= 7 ? hinh57[`HINH_B${n}`] : n >= 8 && n <= 10 ? hinh810[`HINH_B${n}`] : n >= 11 && n <= 13 ? hinh1113[`HINH_B${n}`] : n >= 14 && n <= 15 ? hinh1415[`HINH_B${n}`] : undefined;
        const sau: Lesson[] = [...(n >= 1 && n <= 4 ? [docTo[`DOC_TO_B${n}`]] : []), ...(n === 3 ? thi113 : []), ...(n >= 1 && n <= 3 ? sl113[`SLIDE_113_B${n}`] : []), ...(n >= 1 && n <= 3 ? kt13[n] : []), ...(n >= 4 && n <= 9 ? kt49[`KIEM_TRA_B${n}`] : []), ...(n === 7 ? ck123 : []), ...(n >= 4 && n <= 10 ? [deThiBai(n)] : []), ...(n <= 3 ? onThiCo[n] ?? [] : []), ...(n <= 3 ? slotCo[n] ?? [] : [])];
        const lc: Lesson[] | undefined = n >= 1 && n <= 3 ? lc13[n] : n >= 4 && n <= 7 ? lc47[n] : n >= 8 && n <= 10 ? lc810[n] : undefined;
        out[n] = chenLuyenCau(n, chenLuyenNho(n, chenHinh(n, [...chenHanLop(n, extra ? [...bai, ...them, extra] : [...bai, ...them]), ...sau], hinh)), lc);
      }
      return out;
    },
  },
  {
    name: 'IELTS',
    dir: join(LANG, 'ielts/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    written: async () => {
      const dir = join(LANG, 'ielts/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // IELTS Tập 2 (4.0 → 5.0, 12/11/2026): ielts/tap-2/ngay/ngayN.ts export NGAY_N; mọi id phải `t2dN-…`.
  {
    name: 'IELTS Tập 2',
    dir: join(LANG, 'ielts/tap-2/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `t2d${n}-`,
    written: async () => {
      const dir = join(LANG, 'ielts/tap-2/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`tap-2/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // IELTS Tập 3 (5.0 → 6.0, 18/11/2026): ielts/tap-3/ngay/ngayN.ts export NGAY_N; mọi id phải `t3dN-…`.
  {
    name: 'IELTS Tập 3',
    dir: join(LANG, 'ielts/tap-3/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `t3d${n}-`,
    written: async () => {
      const dir = join(LANG, 'ielts/tap-3/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`tap-3/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // IELTS Tập 4 (6.0 → 7.0, 18/11/2026): ielts/tap-4/ngay/ngayN.ts export NGAY_N; mọi id phải `t4dN-…`.
  {
    name: 'IELTS Tập 4',
    dir: join(LANG, 'ielts/tap-4/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `t4d${n}-`,
    written: async () => {
      const dir = join(LANG, 'ielts/tap-4/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`tap-4/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // IELTS Tập 5 (7.0 → 8.0, 24/11/2026): ielts/tap-5/ngay/ngayN.ts export NGAY_N; mọi id phải `t5dN-…`.
  {
    name: 'IELTS Tập 5',
    dir: join(LANG, 'ielts/tap-5/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `t5d${n}-`,
    written: async () => {
      const dir = join(LANG, 'ielts/tap-5/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`tap-5/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // Tiếng Anh giao tiếp (A2 → B2, 24/11/2026): giao-tiep/ngay/ngayN.ts export NGAY_N; mọi id phải `gtdN-…`.
  {
    name: 'Tiếng Anh giao tiếp',
    dir: join(LANG, 'giao-tiep/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `gtd${n}-`,
    written: async () => {
      const dir = join(LANG, 'giao-tiep/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`giao-tiep/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // Tiếng Anh từ số 0 — Nền tảng A0 (28 ngày, 01/12/2026): nen-tang/ngay/ngayN.ts export NGAY_N; mọi id phải `a0dN-…`.
  {
    name: 'Tiếng Anh Nền tảng A0',
    dir: join(LANG, 'nen-tang/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `a0d${n}-`,
    written: async () => {
      const dir = join(LANG, 'nen-tang/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`nen-tang/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // Bắc cầu nghe–nói A1 → A2 (20 ngày, 29/12/2026): bac-cau/ngay/ngayN.ts export NGAY_N; mọi id phải `bcdN-…`.
  {
    name: 'Tiếng Anh Bắc cầu nghe–nói',
    dir: join(LANG, 'bac-cau/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `bcd${n}-`,
    written: async () => {
      const dir = join(LANG, 'bac-cau/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`bac-cau/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // Quay vlog và dạy khoá bằng tiếng Anh (12 ngày, 29/12/2026): vlog/ngay/ngayN.ts export NGAY_N; mọi id phải `vldN-…`.
  {
    name: 'Tiếng Anh Quay vlog và dạy khoá',
    dir: join(LANG, 'vlog/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `vld${n}-`,
    written: async () => {
      const dir = join(LANG, 'vlog/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`vlog/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // Ra lệnh cho trợ lý và họp bằng tiếng Anh (8 ngày, 29/12/2026): lenh-hop/ngay/ngayN.ts export NGAY_N; mọi id phải `lhdN-…`.
  {
    name: 'Tiếng Anh Ra lệnh và họp',
    dir: join(LANG, 'lenh-hop/ngay'),
    loader: 'index.ts',
    prefix: 'ngay',
    idPrefix: (n) => `lhd${n}-`,
    written: async () => {
      const dir = join(LANG, 'lenh-hop/ngay');
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'ngay')) {
        const ls: Lesson[] = (await load(join(dir, `ngay${n}.ts`)))[`NGAY_${n}`];
        if (!Array.isArray(ls)) throw new Error(`lenh-hop/ngay${n}.ts không export NGAY_${n}`);
        out[n] = ls;
      }
      return out;
    },
  },
  // Khoá JP (tiếng Nhật 0→N1) và CH (tiếng Trung 0→HSK 6), 05/10/2026: baiN.ts export BAI_N.
  ...(['jp', 'ch'] as const).map((k): Spec => ({
    name: k.toUpperCase(),
    dir: join(LANG, `${k}/bai`),
    loader: 'index.ts',
    prefix: 'bai',
    written: async () => {
      const dir = join(LANG, `${k}/bai`);
      const out: Record<number, Lesson[]> = {};
      for (const n of numbered(dir, 'bai')) {
        const ls: Lesson[] = (await load(join(dir, `bai${n}.ts`)))[`BAI_${n}`];
        if (!Array.isArray(ls)) throw new Error(`${k}/bai${n}.ts không export BAI_${n}`);
        out[n] = ls;
      }
      return out;
    },
  })),
];

/** Mỗi phần tử một dòng — diff của git đọc được khi thêm/sửa một bài. */
function render(spec: Spec, written: Record<number, Lesson[]>): string {
  const j = (x: unknown) => JSON.stringify(x);
  const arr = (xs: unknown[], pad: string) => (xs.length ? `[\n${xs.map((x) => `${pad}  ${j(x)},`).join('\n')}\n${pad}]` : '[]');
  const days = Object.keys(written)
    .map(Number)
    .sort((a, b) => a - b)
    .map((n) => {
      const d = dayMeta(written[n]);
      return [
        `  ${n}: {`,
        `    lessons: ${arr(d.lessons, '    ')},`,
        `    grammar: ${arr(d.grammar, '    ')},`,
        `    vocab: ${arr(d.vocab, '    ')},`,
        `    quizzes: ${arr(d.quizzes, '    ')},`,
        `    minutes: ${d.minutes},`,
        '  },',
      ].join('\n');
    });
  return [
    '/**',
    ` * TỆP SINH TỰ ĐỘNG — đừng sửa tay. Nguồn: các tệp ${spec.prefix}N.ts cạnh đây.`,
    ' * Sinh lại: `npm run course:manifest` (tự chạy trước `next build`);',
    ' * kiểm lệch: `npm run course:manifest:check`.',
    ' *',
    ` * Mục lục ${spec.name} không kèm nội dung bài; khoá = số tệp (${spec.prefix}N).`,
    ' */',
    "import type { CourseManifest } from '@/components/sach-hoc/manifest';",
    '',
    'export const MANIFEST: CourseManifest = {',
    ...days,
    '};',
    '',
  ].join('\n');
}

const check = process.argv.includes('--check');
/** `--chi=vlog` chỉ sinh khoá có thư mục đó, để không ghi đè mục lục khoá người khác đang soạn dở trong cùng cây. */
const chi = process.argv.find((a) => a.startsWith('--chi='))?.slice(6);
const chon = chi ? SPECS.filter((s) => relative(LANG, s.dir).split('/').includes(chi)) : SPECS;
if (!chon.length) throw new Error(`--chi=${chi}: không có khoá nào ở thư mục này`);
let bad = 0;
for (const spec of chon) {
  const written = await spec.written();
  const file = join(spec.dir, 'manifest.ts');
  const rel = relative(ROOT, file);
  const next = render(spec, written);

  // Bộ nạp viết tay (switch với import tĩnh để webpack tách chunk) — thiếu
  // một case là buổi đó hiện trong mục lục mà mở ra không tải được.
  const loaderSrc = readFileSync(join(spec.dir, spec.loader), 'utf8');
  for (const n of Object.keys(written)) {
    if (!loaderSrc.includes(`import('./${spec.prefix}${n}')`)) {
      console.error(`✗ ${spec.name}: ${spec.loader} thiếu import('./${spec.prefix}${n}') trong bộ nạp`);
      bad++;
    }
  }
  for (const l of kiemId(spec, written)) { console.error(`✗ ${l}`); bad++; }

  let cur = '';
  try { cur = readFileSync(file, 'utf8'); } catch { /* chưa có */ }
  if (cur === next) {
    console.log(`✓ ${rel} khớp nội dung (${Object.keys(written).length} buổi, ${(next.length / 1024).toFixed(1)} KB)`);
  } else if (check) {
    console.error(`✗ ${rel} LỖI THỜI so với nội dung — chạy: npm run course:manifest`);
    bad++;
  } else {
    writeFileSync(file, next);
    console.log(`✎ đã ghi ${rel} (${Object.keys(written).length} buổi, ${(next.length / 1024).toFixed(1)} KB)`);
  }
}
if (bad) process.exit(1);
