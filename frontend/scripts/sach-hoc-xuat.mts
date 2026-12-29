/**
 * Xuất các khoá kiểu sách (Dekiru, IELTS nền tảng, JP, CH) ra JSON tĩnh cho
 * APP iOS NATIVE đọc — `public/sach-hoc/<khoa>/…`, phục vụ ở
 * `https://cuongthai.com/sach-hoc/<khoa>/index.json`.
 *
 * Vì sao JSON tĩnh: nội dung các khoá này nằm TRONG MÃ frontend (data.ts +
 * bai/*.ts, ~8 MB TypeScript), không có API. Script gọi NGUYÊN VĂN code của web
 * — `defineCourse` (course.load → loadBai/loadNgay, chenHanLop, Theo slide,
 * Luyện thêm, Theo sách) — nên luật ghép bài chỉ có MỘT chỗ; web đổi gì thì
 * lần build sau app thấy y như vậy. Không chép luật, không chép nội dung.
 *
 *   npm run sach-hoc:xuat                    # mọi khoá (chạy ở `prebuild`)
 *   npm run sach-hoc:xuat -- --khoa dekiru   # một khoá
 *   npm run sach-hoc:xuat -- --nghiem        # lỗi ⇒ exit 1 (mặc định chỉ cảnh báo)
 *
 * Tệp ra (mỗi khoá):
 *   index.json       mục lục: meta khoá, Mở đầu (đủ blocks), danh sách buổi + bài con
 *                    (từ manifest), mục tra cứu (extras), băm từng tệp, `phienBan`
 *   bai-<n>.json     nội dung đủ của buổi n (n = Day.n của web; Dekiru: Bài n−1)
 *   phu-<id>.json    một mục tra cứu (extras: Chia động từ, Ôn thẻ, đề luyện…)
 *   chu-han.json     (khoá có `kanji()`) dữ liệu thẻ chữ Hán
 *   chia.json        (khoá tiếng Nhật) bảng chia mọi động từ/tính từ trong sách —
 *                    tính bằng chính `conjugate`/`conjugateAdj` của web
 *   tu-vung.json     từ vựng CẢ khoá (khối `vocabAll`) — lấy từ `course.summary(d).vocab`
 *                    như TraTuVung.tsx, bỏ trùng như web
 *   on-the.json      bộ thẻ "Ôn tập bằng thẻ" (khối `onthe`): thẻ + câu trắc nghiệm — Dekiru dùng
 *                    onTheData riêng; khoá khác dựng từ tu-vung + mcq bài ngữ pháp/từ vựng (boTheChung),
 *                    đáp án chấp nhận (ansJp/ansVi) TÍNH SẴN bằng hàm của web (onThe.ts)
 *   net.json         (khoá tiếng Nhật) thứ tự nét KanjiVG của MỌI chữ xuất hiện trong khoá —
 *                    tập con của public/kanjivg/strokes.json (khối `write`, thẻ chữ Hán)
 *
 * `phienBan` và `hash` từng tệp = sha256 NỘI DUNG (không gồm giờ sinh) ⇒ app chỉ
 * tải lại tệp đã đổi; nội dung không đổi thì phiên bản không đổi dù build lại.
 * nginx dán `no-store` lên `/` — chấp nhận: app tự đệm theo phiên bản.
 *
 * Mức truy cập: các trang khoá này CÔNG KHAI (không chặn đăng nhập/Pro — xem
 * dekiru/page.tsx), JSON tĩnh giữ đúng mức đó. 📷 Sách gốc (riêng tư, mã hoá)
 * KHÔNG nằm trong đây.
 *
 * Chạy bằng Node thuần (tách kiểu TS) + móc alias `scripts/lib/nap-ts-alias.mjs`
 * — image frontend không có tsx. `npx tsx scripts/sach-hoc-xuat.mts` cũng chạy.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

type Lesson = { id: string; kind: string; title: string; goal: string; minutes: number; blocks?: unknown[]; ready?: boolean };
type Day = { n: number; lessons: Lesson[] };

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANG = join(ROOT, 'src/app/language/[code]');
const OUT = join(ROOT, 'public/sach-hoc');
const load = (p: string) => import(pathToFileURL(p).href);

/** Phiên bản định dạng — app từ chối (báo "cần cập nhật app") khi số này lớn hơn số nó hiểu. */
const SCHEMA = 1;

type Spec = {
  khoa: string;
  /** Tệp data.ts + tên export `defineCourse(...)`. */
  data: string;
  ten: string;
  /**
   * (Tuỳ chọn) Nhóm hiển thị của từng bài trong mục lục app ("Bài học", "Theo slide lớp",
   * "Luyện thêm", "Theo sách"). Suy từ NGUỒN của bài (tệp nào export nó), không đoán theo tên.
   */
  nhom?: () => Promise<(l: Lesson) => string | undefined>;
};

/** Mọi bài (Lesson[]) mà các tệp khớp `re` trong thư mục export ra — để biết bài đến từ nguồn nào. */
async function idTuTep(dir: string, re: RegExp): Promise<Set<string>> {
  const ids = new Set<string>();
  for (const f of readdirSync(dir).filter((x) => re.test(x))) {
    const m = await load(join(dir, f));
    for (const v of Object.values(m)) {
      const ls = Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : [];
      for (const l of ls) if (l && typeof l === 'object' && typeof (l as Lesson).id === 'string' && 'kind' in (l as object)) ids.add((l as Lesson).id);
    }
  }
  return ids;
}

const SPECS: Spec[] = [
  {
    khoa: 'dekiru',
    data: join(LANG, 'dekiru/data.ts'),
    ten: 'DEKIRU',
    nhom: async () => {
      const dir = join(LANG, 'dekiru/bai');
      const slide = await idTuTep(dir, /^slideB\d+\.ts$/);
      const luyen = await idTuTep(dir, /^luyenThem.*\.ts$/);
      const sach = await idTuTep(dir, /^sach\d*\.ts$/);
      return (l) => (luyen.has(l.id) ? 'Luyện thêm' : slide.has(l.id) ? 'Theo slide lớp' : sach.has(l.id) || /-sach$/.test(l.id) ? 'Theo sách' : 'Bài học');
    },
  },
  { khoa: 'ielts', data: join(LANG, 'ielts/data.ts'), ten: 'IELTS' },
  // IELTS Tập 2 (band 4.0→5.0, 24 ngày, id `t2dN-…`) — app CT Language xin 12/11/2026 (docs/ct-language-app.md mục 8).
  { khoa: 'ielts-tap2', data: join(LANG, 'ielts/tap-2/data.ts'), ten: 'IELTS_T2' },
  { khoa: 'ielts-tap3', data: join(LANG, 'ielts/tap-3/data.ts'), ten: 'IELTS_T3' },
  { khoa: 'ielts-tap4', data: join(LANG, 'ielts/tap-4/data.ts'), ten: 'IELTS_T4' },
  { khoa: 'ielts-tap5', data: join(LANG, 'ielts/tap-5/data.ts'), ten: 'IELTS_T5' },
  { khoa: 'en-giao-tiep', data: join(LANG, 'giao-tiep/data.ts'), ten: 'GIAO_TIEP' },
  // Tiếng Anh từ số 0 — Nền tảng A0 (01/12/2026, stage `nentang1`, id `a0dN-…`). App iOS: thêm khoá vào HocCTL.KHOA để hiện.
  { khoa: 'en-nen-tang', data: join(LANG, 'nen-tang/data.ts'), ten: 'NEN_TANG' },
  // Bắc cầu nghe–nói A1 → A2 (29/12/2026, stage `baccau1`, id `bcdN-…`). App iOS: thêm khoá vào HocCTL.KHOA để hiện.
  { khoa: 'en-bac-cau', data: join(LANG, 'bac-cau/data.ts'), ten: 'BAC_CAU' },
  // Quay vlog và dạy khoá bằng tiếng Anh (29/12/2026, stage `vlog1`, id `vldN-…`).
  { khoa: 'en-vlog', data: join(LANG, 'vlog/data.ts'), ten: 'VLOG' },
  // Ra lệnh cho trợ lý và họp bằng tiếng Anh (29/12/2026, stage `lenhhop1`, id `lhdN-…`).
  { khoa: 'en-lenh-hop', data: join(LANG, 'lenh-hop/data.ts'), ten: 'LENH_HOP' },
  { khoa: 'jp', data: join(LANG, 'jp/data.ts'), ten: 'JP' },
  { khoa: 'ch', data: join(LANG, 'ch/data.ts'), ten: 'CH' },
];

const bam = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const KINDS = ['intro', 'grammar', 'vocab', 'listening', 'reading', 'writing', 'speaking', 'homework', 'conversation', 'kanji', 'kana', 'review'] as const;

/** Bỏ cờ `ready` (chỉ có nghĩa ở mục lục) khỏi bài đầy đủ. */
const baiDu = (l: Lesson) => ({ id: l.id, kind: l.kind, title: l.title, goal: l.goal, minutes: l.minutes, blocks: (l.blocks ?? []).map(nhungNganHang) });

/**
 * Khối `nganHang` (Kiểm tra Dekiru, 07/12/2026): web tải câu hỏi CHẬM từ `dekiru/bai/nganHangB13.ts`, khối chỉ mang `bai`.
 * App đọc JSON tĩnh ⇒ NHÚNG câu vào khối: `cau: { "<bài>": CauNH[] }`. Thiếu bài nào ⇒ dừng (đừng xuất khối rỗng câm).
 */
let NGAN_HANG: Record<number, unknown[]> | null = null;
/** "Đề thi 50 câu" (09/12/2026, dekiru/bai/deThiB12.ts): nhúng dưới khoá `deThi: { "<bài>": CauDeThi[50][5] }` — chỉ bài có đề. */
let DE_THI: Record<number, unknown[][]> | null = null;
async function napNganHang() {
  if (!NGAN_HANG) NGAN_HANG = (await load(join(LANG, 'dekiru/bai/nganHangB13.ts'))).NGAN_HANG as Record<number, unknown[]>;
  if (!DE_THI) DE_THI = {
    ...((await load(join(LANG, 'dekiru/bai/deThiB12.ts'))).DE_THI as Record<number, unknown[][]>),
    ...((await load(join(LANG, 'dekiru/bai/deThiB310.ts'))).DE_THI as Record<number, unknown[][]>), // Bài 3–10, 3 đề (10/12/2026)
  };
  if (!DE_KHUON) DE_KHUON = (await load(join(LANG, 'dekiru/bai/thiThuKhuonCo113.ts'))).DE_KHUON_CO as unknown[][];
}
/** Thi thử cuối kỳ theo khuôn cô (10/12/2026, dekiru/bai/thiThuKhuonCo113.ts): khối `thiThuKhuon` nhúng `de: CauDeThi[][]`. */
let DE_KHUON: unknown[][] | null = null;
function nhungNganHang(b: unknown) {
  const k = b as { t?: string; bai?: number[]; id?: string };
  if (k?.t === 'thiThuKhuon') {
    if (!DE_KHUON?.length) throw new Error(`khối thiThuKhuon ${k.id}: chưa nạp đề thi thử khuôn cô`);
    return { ...k, de: DE_KHUON };
  }
  if (k?.t !== 'nganHang') return b;
  if (!NGAN_HANG) throw new Error(`khối nganHang ${k.id}: chưa nạp ngân hàng câu`);
  const cau: Record<string, unknown[]> = {};
  for (const n of k.bai ?? []) {
    const ds = NGAN_HANG[n];
    // Bài 4–10 chỉ có đề thi (10/12/2026) ⇒ không có câu ngân hàng là hợp lệ khi có đề; thiếu cả hai mới dừng.
    if (!ds?.length && !DE_THI?.[n]?.length) throw new Error(`khối nganHang ${k.id}: không có câu lẫn đề thi cho Bài ${n}`);
    if (ds?.length) cau[String(n)] = ds;
  }
  const deThi: Record<string, unknown[][]> = {};
  for (const n of k.bai ?? []) if (DE_THI?.[n]?.length) deThi[String(n)] = DE_THI[n];
  return { ...k, cau, ...(Object.keys(deThi).length ? { deThi } : {}) };
}
type KhoiViet = { t: 'write'; id: string; title?: string; chars?: string[] };
/**
 * Khối tập viết của bài — app iOS dựng mục "✍ Luyện viết" ở mục lục (mở thẳng khối viết, khỏi lục
 * cuối bài dài) mà không phải tải hết ~7,7 MB nội dung. `so` = số mục khác nhau, `mau` = vài chữ đầu.
 */
const vietCua = (l: Lesson) => {
  const ds = (l.blocks ?? []).filter((b): b is KhoiViet =>
    !!b && typeof b === 'object' && (b as { t?: unknown }).t === 'write' && typeof (b as { id?: unknown }).id === 'string');
  if (!ds.length) return {};
  return {
    viet: ds.map((b) => {
      const c = [...new Set(b.chars ?? [])];
      return { id: b.id, title: b.title ?? '', so: c.length, mau: c.slice(0, 8) };
    }),
  };
};
type GanNhomHoc = { nhomHoc: string; thuTuHoc: number };
type NhomHocKhoa = { ds: { id: string; ten: string; bieuTuong: string; moTa: string; thuTu: number }[]; gan: (ls: Lesson[]) => Record<string, GanNhomHoc> | null };
const baiMeta = (l: Lesson, nhom?: (l: Lesson) => string | undefined, nhomHoc?: GanNhomHoc) => ({
  id: l.id, kind: l.kind, title: l.title, goal: l.goal, minutes: l.minutes,
  ready: l.ready ?? !!l.blocks?.length,
  ...(nhom?.(l) ? { nhom: nhom(l) } : {}),
  // Nhóm học (29/11/2026, đặc tả chung web + iOS — components/sach-hoc/nhomHoc.ts): app xếp theo (nhóm.thuTu, thuTuHoc, thứ tự gốc).
  ...(nhomHoc ? { nhomHoc: nhomHoc.nhomHoc, thuTuHoc: nhomHoc.thuTuHoc } : {}),
  ...vietCua(l),
});

type Tep = { tep: string; hash: string; kb: number };

async function xuatKhoa(spec: Spec): Promise<string> {
  if (spec.khoa === 'dekiru') await napNganHang();
  const mod = await load(spec.data);
  const c = mod[spec.ten];
  if (!c?.days || !c?.load) throw new Error(`${relative(ROOT, spec.data)} không export ${spec.ten} (defineCourse)`);
  const nhom = spec.nhom ? await spec.nhom() : undefined;
  // Khoá khai `nhomHoc` trong defineCourse (Dekiru) ⇒ gán nhóm học cho từng mục mỗi buổi; khoá khác để phẳng.
  const nhomHoc = c.nhomHoc as NhomHocKhoa | undefined;
  const ganBuoi = (ls: Lesson[]) => (nhomHoc ? nhomHoc.gan(ls) ?? {} : {});
  const dir = join(OUT, spec.khoa);
  // Dọn bản cũ: một buổi bị bỏ khỏi khoá thì tệp của nó cũng phải biến mất.
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  // Mọi ký tự đã ghi ra — để cắt tập con thứ tự nét (net.json) đúng những chữ khoá dùng.
  const kyTu = new Set<string>();
  const ghi = (ten: string, obj: unknown): Tep => {
    const s = JSON.stringify(obj);
    for (const ch of s) kyTu.add(ch);
    writeFileSync(join(dir, ten), s);
    return { tep: ten, hash: bam(s), kb: Math.round(s.length / 102.4) / 10 };
  };

  // Video gắn theo bài (YouTube/mp4) và theo MỤC (mp4) — đi cùng nội dung buổi.
  const videoCua = (id: string) => {
    const v: Record<string, unknown> = {};
    if (c.videos?.[id]) v.videos = c.videos[id];
    if (c.videoNeo?.[id]) v.videoNeo = c.videoNeo[id];
    return v;
  };

  const buoi = [];
  let tongBai = 0;
  for (const d of c.days as Day[]) {
    const ls: Lesson[] = await c.load(d.n);
    // Mục lục (manifest) phải khớp nội dung — y như kiểm của course.load ở web.
    const want = d.lessons.map((l) => l.id).join(',');
    const got = ls.map((l) => l.id).join(',');
    if (want !== got) console.warn(`  ⚠ ${spec.khoa} buổi ${d.n}: mục lục ≠ nội dung — dùng NỘI DUNG (chạy npm run course:manifest)`);
    const coNoiDung = ls.some((l) => l.blocks?.length);
    const tep = coNoiDung ? ghi(`bai-${d.n}.json`, { schema: SCHEMA, khoa: spec.khoa, n: d.n, bai: ls.map((l) => ({ ...baiDu(l), ...videoCua(l.id) })) }) : null;
    const sum = c.summary(d) as { grammar: string[]; vocab: unknown[]; quizzes: { id: string; title: string; lessonId: string; count: number }[]; minutes: number };
    tongBai += ls.filter((l) => l.blocks?.length).length;
    buoi.push({
      n: d.n,
      so: c.shownNum ? c.shownNum(d.n) : d.n,
      ten: c.dayName(d.n),
      phut: sum.minutes,
      nguPhap: sum.grammar,
      soTu: sum.vocab.length,
      baiTap: sum.quizzes,
      // Bài con lấy từ NỘI DUNG vừa nạp (luôn đúng), cờ ready theo blocks.
      bai: (() => { const g = ganBuoi(ls); return ls.map((l) => baiMeta(l, nhom, g[l.id])); })(),
      ...(tep ?? {}),
    });
  }

  const phu = [];
  for (const l of (c.extras ?? []) as Lesson[]) {
    const t = ghi(`phu-${l.id}.json`, { schema: SCHEMA, khoa: spec.khoa, bai: { ...baiDu(l), ...videoCua(l.id) } });
    phu.push({ ...baiMeta(l), ...t });
  }

  const them: Record<string, Tep> = {};
  if (c.kanji) them.chuHan = ghi('chu-han.json', await c.kanji());
  if (c.lang === 'ja' && spec.khoa === 'dekiru') them.chia = ghi('chia.json', await bangChia());

  // Từ vựng cả khoá (khối vocabAll) — đúng như TraTuVung.tsx: theo thứ tự buổi, bỏ trùng theo `w` thường.
  const daCo = new Set<string>();
  const tuVung: { w: string; pos: string; ipa: string; vi: string; n: number }[] = [];
  for (const d of c.days as Day[]) {
    for (const v of (c.summary(d) as { vocab: { w: string; pos: string; ipa: string; vi: string }[] }).vocab) {
      const k = v.w.toLowerCase();
      if (daCo.has(k)) continue;
      daCo.add(k);
      tuVung.push({ w: v.w, pos: v.pos ?? '', ipa: v.ipa ?? '', vi: v.vi ?? '', n: d.n });
    }
  }
  if (tuVung.length) them.tuVung = ghi('tu-vung.json', { schema: SCHEMA, khoa: spec.khoa, tu: tuVung });
  if (spec.khoa === 'dekiru') them.onThe = ghi('on-the.json', await boThe());
  else if (tuVung.length) them.onThe = ghi('on-the.json', await boTheChung(c, spec.khoa, tuVung));

  // Thứ tự nét (KanjiVG) — ghi SAU CÙNG để gom đủ chữ của mọi tệp trên.
  if (c.lang === 'ja') {
    const tat = JSON.parse(readFileSync(join(ROOT, 'public/kanjivg/strokes.json'), 'utf8')) as Record<string, string[]>;
    const net: Record<string, string[]> = {};
    for (const ch of [...kyTu].sort()) if (tat[ch]) net[ch] = tat[ch];
    them.net = ghi('net.json', net);
  }

  const index = {
    schema: SCHEMA,
    khoa: spec.khoa,
    tieuDe: c.title,
    donVi: c.unit,
    chuHuyHieu: c.badgeWord,
    ngonNgu: c.lang,
    giong: c.voice,
    stage: c.stage,
    duongWeb: c.backHref,
    nhanLoai: Object.fromEntries(KINDS.map((k) => [k, c.label(k)])),
    nhanLoaiPhu: Object.fromEntries(KINDS.map((k) => [k, c.en(k)])),
    mauLoai: Object.fromEntries(KINDS.map((k) => [k, c.hue(k)])),
    gioiThieu: { ...baiDu(c.intro), ...(ganBuoi([c.intro])[c.intro.id] ?? {}) },
    // Danh sách nhóm học (thứ tự hiện) — chỉ khoá có `nhomHoc`. Mục mang nhomHoc lạ ⇒ app dồn vào nhóm cuối.
    ...(nhomHoc ? { nhomHocDs: [...nhomHoc.ds].sort((a, b) => a.thuTu - b.thuTu).map(({ id, ten, bieuTuong, moTa, thuTu }) => ({ id, ten, bieuTuong, moTa, thuTu })) } : {}),
    buoi,
    phu,
    ...them,
  };
  // Phiên bản = băm của mục lục (đã gồm băm từng tệp) ⇒ một bài đổi là phiên bản đổi.
  const s0 = JSON.stringify(index);
  const phienBan = bam(s0);
  const s = JSON.stringify({ ...index, phienBan, sinhLuc: new Date().toISOString() });
  writeFileSync(join(dir, 'index.json'), s);
  const tong = readdirSync(dir).length;
  return `${spec.khoa}: ${buoi.length} buổi · ${tongBai} bài · ${phu.length} mục tra cứu · ${tong} tệp · phiên bản ${phienBan}`;
}

/**
 * Bảng chia của mọi động từ/tính từ trong sách — tính bằng CHÍNH hàm của web
 * (`components/sach-hoc/nhat/chia.ts`, có test 105 động từ). Nhãn hàng lấy theo
 * mục "Tra nhanh" của ChiaDongTu.tsx (tệp .tsx — Node không nạp được — nên ghi
 * lại ở đây; chỉ là NHÃN, không phải luật chia).
 */
async function bangChia() {
  const ch = await load(join(ROOT, 'src/components/sach-hoc/nhat/chia.ts'));
  const dongTu = (ch.VERBS as { d: string; vi: string; nhom: number; bai: number }[]).map((v) => ({ ...v, the: ch.conjugate(v.d, v.nhom) }));
  const tinhTu = (ch.ADJS as { d: string; vi: string; loai: 'i' | 'na'; bai: number }[]).map((a) => ({ ...a, the: ch.conjugateAdj(a.d, a.loai) }));
  return {
    dongTu,
    tinhTu,
    nhomDongTu: [
      { ten: 'Lịch sự (ます)', hang: [['Hiện tại', 'masu', 'B3'], ['Phủ định', 'masen', 'B3'], ['Quá khứ', 'mashita', 'B5'], ['Quá khứ phủ định', 'masendeshita', 'B5'], ['Rủ: …nhé', 'mashou', 'B6'], ['Muốn …', 'tai', 'B5'], ['Cách …', 'kata', 'B7']] },
      { ten: 'Thể thường (普通形)', hang: [['Từ điển (hiện tại)', 'jisho', 'B9'], ['ない (phủ định)', 'nai', 'B10'], ['た (quá khứ)', 'ta', 'B11'], ['なかった (quá khứ phủ định)', 'nakatta', 'B11']] },
      { ten: 'Thể nối và mẫu hay dùng', hang: [['て', 'te', 'B7'], ['ないで (xin đừng…)', 'naide', 'B10'], ['たら (nếu…)', 'tara', 'B15'], ['ても (dù…)', 'temo', 'B15']] },
    ],
    hangTinhTu: [['Hiện tại', 'hien'], ['Phủ định', 'phu'], ['Quá khứ', 'qua'], ['Quá khứ phủ định', 'quaPhu'], ['Bổ nghĩa N', 'bn'], ['Nối câu (て)', 'te'], ['Trở nên', 'naru'], ['Thường · hiện tại', 'ffHien'], ['Thường · phủ định', 'ffPhu'], ['Thường · quá khứ', 'ffQua'], ['Thường · quá khứ phủ định', 'ffQuaPhu'], ['Nếu… thì', 'tara'], ['Dù… cũng', 'temo']],
    tenNhom: { 1: 'Nhóm I', 2: 'Nhóm II', 3: 'Nhóm III' },
  };
}

/**
 * Bộ thẻ của "Ôn tập bằng thẻ" (Dekiru) — dữ liệu sinh `dekiru/bai/onTheData.ts`, thẻ dựng
 * như `buildCards()` của nhat/OnTapThe.tsx (tệp .tsx — Node không nạp được — nên dựng lại ở
 * đây; ⚠️ sửa luật dựng thẻ ở đó thì sửa cả chỗ này). Đáp án chấp nhận tính SẴN bằng chính
 * `jpVariants`/`viAnswers`/`foldJp`/`foldVi` của web (onThe.ts) ⇒ app chỉ việc fold câu gõ rồi so.
 */
async function boThe() {
  const d = await load(join(LANG, 'dekiru/bai/onTheData.ts'));
  const ch = await load(join(ROOT, 'src/components/sach-hoc/nhat/chia.ts'));
  const ot = await load(join(ROOT, 'src/components/sach-hoc/nhat/onThe.ts'));
  const cleanKana = (w: string) => ch.reading(w.replace(/［[^］]*］/g, '').replace(/\s*\d+\s*$/, '')).replace(/[（）()]/g, '').replace(/～/g, '').trim();
  const the: Record<string, unknown>[] = [];
  // 29/11: ảnh thẻ từ (app CT Language đọc `anh` = tên ảnh hoc/hinh/<anh>.webp) — lấy từ ANH_TU, khoá y hệt khoaTuJa của scripts/xuat-cau-nen.mts.
  const khoaTuJa = (w: string) => w.replace(/\{([^|}]+)\|[^}]*\}/g, '$1').replace(/［[^］]*］/g, '').replace(/\s*\d+\s*$/, '').replace(/（[^）]*）|\([^)]*\)/g, '').replace(/[～〜]/g, '').trim();
  const anhTu = new Map(((await load(join(LANG, 'dekiru/bai/luyenCauAnh.ts'))).ANH_TU as { w: string; anh: string }[]).map((x) => [khoaTuJa(x.w), x.anh] as const));
  for (const [n, g, w, pos, ipa, vi] of d.TU as [number, number, string, string, string, string][]) {
    const anh = anhTu.get(khoaTuJa(w));
    the.push({ id: `t:${n}:${ch.bare(w)}`, loai: 'tu', n, nhom: d.NHOM[n]?.[g] ?? '', jp: w, kana: cleanKana(w), ro: ipa, vi, meta: pos, ...(anh ? { anh } : {}), ansJp: ot.jpVariants(w, ipa), ansVi: ot.viAnswers(vi) });
  }
  for (const [c0, n, hv, nghia, on, kun, slide] of d.HAN as [string, number, string, string, string, string, 0 | 1][]) {
    const kunList = kun.split('、').filter(Boolean);
    const onList = on.split('・').filter(Boolean);
    const docChinh = (kunList[0] ?? '').replace(/・/g, '') || ot.toHira(onList[0] ?? '');
    the.push({
      id: `h:${c0}`, loai: 'han', n, nhom: slide ? 'Chữ Hán của lớp (đúng slide)' : 'Chữ Hán của lớp', jp: c0, kana: docChinh,
      ro: ch.toRomaji(docChinh), vi: `${hv} — ${nghia}`, meta: `On: ${on || '—'} · Kun: ${kun || '—'}`,
      ansJp: [...new Set([c0, ...kunList.map((k: string) => k.replace(/・/g, '')), ...kunList.map((k: string) => k.split('・')[0]), ...onList.map(ot.toHira)].map(ot.foldJp).filter(Boolean))],
      ansVi: [ot.foldVi(hv), ...ot.viAnswers(nghia)],
    });
  }
  (d.NP as [number, string, string, string, string, string, string][]).forEach(([n, p, f, vi, en, ro, exVi], i) => {
    the.push({ id: `g:${n}:${i}`, loai: 'np', n, nhom: p, jp: f, kana: '', ro: '', vi, meta: p, ...(en ? { ex: { en, ro, vi: exVi } } : {}), ansJp: [], ansVi: ot.viAnswers(vi) });
  });
  const cau = (d.CAU as [number, string, 'np' | 'han', string, string[], number, string, string][]).map(([n, id, loai, q, opts, correct, why, title]) => ({ id: `q:${id}`, loai, n, q, opts, correct, why, title }));
  return { schema: SCHEMA, the, cau };
}

/**
 * Bộ thẻ ôn cho khoá KHÔNG có `onTheData` riêng (IELTS, Tập 2, JP, CH) — app CT Language xin 13/11/2026.
 * Thẻ `tu` = từ vựng cả khoá (đúng danh sách tu-vung.json); câu `cau` = khối `mcq` của bài ngữ pháp /
 * từ vựng (bài nghe/đọc bỏ — câu hỏi dựa vào đoạn văn, tách ra là vô nghĩa).
 *
 * Cùng khuôn on-the.json của Dekiru, THÊM ở gốc: `ngonNgu` (en|ja|zh), `giong` (giọng TTS của khoá),
 * `soKhop` — luật fold câu gõ tiếng ngoại để so với `ansJp`:
 *   'ja'     foldJp (như Dekiru)
 *   'en'     NFKC, chữ thường, ’→', bỏ mọi ký tự ngoài a-z 0-9 ' và khoảng trắng, gộp khoảng trắng
 *   'zh'     chữ Hán giữ nguyên (bỏ khoảng trắng/dấu câu); pinyin: bỏ dấu thanh + số thanh + khoảng trắng + ', ü→v
 * Với en/zh: `kana` rỗng; câu đọc to = chữ trần của `jp` (bỏ ruby {漢|pinyin}) bằng `giong`.
 */
const foldEn = (t: string) => t.normalize('NFKC').toLowerCase().replace(/[’‘`]/g, "'")
  .replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
const foldZh = (t: string) => {
  const x = t.normalize('NFKC').toLowerCase().replace(/[\s'’·•,，。.!?！？、:：;；~～〜（）()…-]/g, '');
  if (/[㐀-鿿]/.test(x)) return x;
  // ü (kể cả ǖǘǚǜ) sau NFD = u + U+0308 ⇒ thay CẢ CẶP thành 'v' (lǜ ⇒ lv, không phải luv).
  return x.normalize('NFD').replace(/ü/g, 'v').replace(/[̀-ͯ]/g, '').replace(/[0-9]/g, '').replace(/ü/g, 'v');
};
const bienTheEn = (w: string) => {
  const ra = new Set<string>();
  for (const p of w.split(/\s*\/\s*|\s*,\s*|\s*;\s*/)) {
    const keep = p.replace(/[()]/g, '');
    const drop = p.replace(/\([^)]*\)/g, '');
    for (const v of [keep, drop, drop.replace(/\b(sb|sth|somebody|something|one's|oneself)\b/g, '')]) { const f = foldEn(v); if (f) ra.add(f); }
  }
  return [...ra];
};

async function boTheChung(c: { lang: string; voice: string; dayName: (n: number) => string; days: Day[]; load: (n: number) => Promise<Lesson[]> }, khoa: string,
  tuVung: { w: string; pos: string; ipa: string; vi: string; n: number }[]) {
  const ch = await load(join(ROOT, 'src/components/sach-hoc/nhat/chia.ts'));
  const ot = await load(join(ROOT, 'src/components/sach-hoc/nhat/onThe.ts'));
  const nn = c.lang === 'ja' ? 'ja' : c.lang === 'zh' ? 'zh' : 'en';
  const daId = new Set<string>();
  const the = tuVung.map((v) => {
    let id = `t:${v.n}:${ch.bare(v.w)}`;
    while (daId.has(id)) id += "'";
    daId.add(id);
    const ans = nn === 'ja' ? ot.jpVariants(v.w, v.ipa)
      : nn === 'zh' ? [...new Set([ch.bare(v.w), ch.reading(v.w), v.ipa].map(foldZh).filter(Boolean))]
      : bienTheEn(ch.bare(v.w));
    return {
      id, loai: 'tu', n: v.n, nhom: c.dayName(v.n), jp: v.w,
      kana: nn === 'ja' ? ch.reading(v.w).replace(/[（）()]/g, '').replace(/[～〜]/g, '').trim() : '',
      ro: v.ipa, vi: v.vi, meta: v.pos, ansJp: ans,
      // Bỏ phần giải thích trong ngoặc TRƯỚC khi tách theo dấu phẩy — "tôi (dùng cho cả nam, nữ)" ⇒ ["toi"].
      ansVi: ot.viAnswers(v.vi.replace(/\([^)]*\)|（[^）]*）/g, '')),
    };
  });
  type Mcq = { t: string; id: string; title?: string; items?: { q: string; options: string[]; correct: number; why?: string }[] };
  const cau: Record<string, unknown>[] = [];
  for (const d of c.days) {
    for (const l of await c.load(d.n)) {
      if (l.kind !== 'grammar' && l.kind !== 'vocab') continue;
      for (const b of (l.blocks ?? []) as Mcq[]) {
        if (b?.t !== 'mcq' || !Array.isArray(b.items)) continue;
        b.items.forEach((it, i) => {
          if (!it?.q || !Array.isArray(it.options) || typeof it.correct !== 'number' || !it.options[it.correct]) return;
          cau.push({ id: `q:${b.id}:${i}`, loai: l.kind === 'vocab' ? 'tu' : 'np', n: d.n, q: it.q, opts: it.options, correct: it.correct, why: it.why ?? '', title: b.title ?? l.title });
        });
      }
    }
  }
  return { schema: SCHEMA, khoa, ngonNgu: nn, giong: c.voice, soKhop: nn, the, cau };
}

const args = process.argv.slice(2);
const nghiem = args.includes('--nghiem');
const iK = args.indexOf('--khoa');
const chon = iK >= 0 ? args[iK + 1] : null;
const ds = chon ? SPECS.filter((s) => s.khoa === chon) : SPECS;
if (!ds.length) { console.error(`✗ không có khoá "${chon}" (có: ${SPECS.map((s) => s.khoa).join(', ')})`); process.exit(1); }

let loi = 0;
const t0 = Date.now();
for (const spec of ds) {
  try {
    console.log(`✓ sach-hoc ${await xuatKhoa(spec)}`);
  } catch (e) {
    loi++;
    // Mặc định KHÔNG làm đổ `next build`: web vẫn chạy, app giữ bản đã đệm. CI/chạy tay dùng --nghiem.
    console.error(`✗ sach-hoc ${spec.khoa}: ${(e as Error).stack ?? e}`);
  }
}
console.log(`  → ${relative(ROOT, OUT)}/ (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
if (loi && nghiem) process.exit(1);
