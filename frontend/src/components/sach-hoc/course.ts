/**
 * Một khoá học: mô tả + các hàm tổng hợp dựng từ danh sách ngày.
 * Mỗi khoá tạo một `Course` bằng `defineCourse` (vd. ielts/data.ts).
 *
 * Tải theo buổi: `days` chỉ là MỤC LỤC (bài không kèm blocks, cờ `ready`),
 * tóm tắt từng buổi nằm ở `manifest` (sinh bởi scripts/course-manifest.mts),
 * còn nội dung một buổi tải qua `loadDay` khi mở — mỗi buổi một chunk JS.
 * Buổi viết thẳng trong data.ts (Mở đầu, IELTS Ngày 1) thì không cần tải.
 */
import type { Day, Kind, Lesson, LessonVideo, VideoNeoMap, Voice } from './types';
import type { KanjiDict } from './kanji';
import type { NhomHocKhoa } from './nhomHoc';
import { dayMeta, isReady, type CourseManifest, type DayMeta, type VocabMeta } from './manifest';

export { isReady };

export type NhomMuc = { key: string; ten: string; mota: string; lessons: Lesson[]; batDau?: boolean };

export type CourseDef = {
  /** Khoá lưu tiến độ trên máy chủ (`/ielts/tien-do` stage) — đổi là mất tiến độ cũ. */
  stage: string;
  /** Tiền tố localStorage. */
  storageKey: string;
  /** Chữ trên thanh trên cùng. */
  title: string;
  /** Nút quay lại. */
  backHref: string;
  /** "Ngày" / "Bài" — ở mục lục và lịch học. */
  unit: string;
  /** Chữ nhỏ trong khối tròn đầu bài: "Day" / "Lesson". */
  badgeWord: string;
  /** Số hiển thị của buổi n (mặc định n). Khoá Nhật có Bài 0 nên hiện n − 1. */
  shownNum?: (n: number) => number;
  intro: Lesson;
  /**
   * Mục tra cứu đứng ngoài các buổi (vd. "Chia động từ & tính từ" của khoá Nhật) —
   * hiện ngay dưới "Mở đầu" ở mục lục, mở bằng `?bai=<id>`. Viết thẳng (có blocks).
   */
  extras?: Lesson[];
  /**
   * Trang luyện tập GHIM ở đầu mục lục, trên cả Bài 0 (09/11/2026 — "CuongMini_Kana Practice": người mới vào là thấy
   * ngay chỗ luyện bảng chữ, chữ Hán, từ vựng theo bài). Mở bằng `?bai=<id>` như extras.
   */
  ghim?: Lesson;
  /**
   * Khoá tiếng Nhật: dữ liệu chữ Hán (chữ của lớp + chỉ mục từ đi chung) — TẢI CHẬM,
   * chỉ khi mở thẻ chữ Hán / bài "Chữ Hán của lớp". Có hàm này thì chữ Hán trong
   * bài chạm được (KanjiSheet).
   */
  kanji?: () => Promise<KanjiDict>;
  /**
   * Video bài giảng theo id bài (hiện đầu bài, trước nội dung). Tách khỏi blocks để
   * thay video không phải đụng vào bài.
   */
  videos?: Record<string, LessonVideo[]>;
  /**
   * Video mp4 tự làm gắn theo MỤC trong bài (neo = tiêu đề `h` hoặc 'dau-bai') —
   * hiện NGAY DƯỚI mục đó, kèm danh sách "🎬 Video của bài" ở đầu bài. Xem `VideoNeoMap`.
   */
  videoNeo?: VideoNeoMap;
  /**
   * Sắp các bài của MỘT buổi thành nhóm có thứ tự học (nhóm đầu = "học trước", mở sẵn; còn lại gập).
   * Trả null = buổi ít bài, hiện phẳng như cũ. Không đổi nội dung bài, chỉ đổi cách xếp mục lục.
   */
  nhomMuc?: (lessons: Lesson[]) => NhomMuc[] | null;
  /**
   * (29/11/2026) Nhóm HỌC của mỗi bài — đặc tả chung web + app iOS (nhomHoc.ts): mục lục bài chia nhóm có số thứ tự,
   * gập/mở, nút "Học tiếp". Có thì mục lục + Tổng quan dùng cái này thay `nhomMuc`; `nhomMuc` còn cho Bản sách (in).
   * `scripts/sach-hoc-xuat.mts` ghi `nhomHoc`/`thuTuHoc` từng mục + `nhomHocDs` ở gốc index.json.
   */
  nhomHoc?: NhomHocKhoa;
  /**
   * Video của buổi n xếp theo THỨ TỰ HỌC (nhóm → đánh số 1…N, không lặp) — hiện đầu trang tổng quan buổi.
   * Rỗng = không có video ⇒ không hiện khối. Bấm một video mở bài chứa nó (video đã gắn đúng mục trong bài).
   */
  videoLoTrinh?: (lessons: Lesson[], dayN: number) => Array<{ ten: string; mota: string; videos: Array<{ id: string; tieuDe: string; giay?: number; lessonId: string }> }>;
  /** Trang riêng đi kèm khoá (vd. Phòng thi thử) — hiện ngay dưới "Kế hoạch & tiến độ". */
  links?: { href: string; label: string }[];
  /**
   * Bộ nhiều tập của cùng một lộ trình (vd. IELTS Tập 1→5, 07/12/2026): hiện dải chọn tập ở thanh trên + đầu mục lục,
   * tập đang mở tô đậm (so `usePathname()` với `href`). Trước đây Tập 2–5 chỉ là link cuối trang ⇒ người học tưởng
   * khoá chỉ có 15 ngày.
   */
  boTap?: { href: string; ten: string; mota: string }[];
  /** Mục lục các buổi. Buổi tải chậm: bài chỉ có metadata + `ready`, không có blocks. */
  days: Day[];
  /** Buổi phụ (kho từ bổ sung…): có trong mục lục và lịch nhưng không tính vào "còn bao nhiêu bài" của lịch học. */
  buoiPhu?: (d: Day) => boolean;
  /** Tóm tắt các buổi tải chậm, khoá theo `Day.n` (từ manifest.ts sinh tự động). */
  manifest?: CourseManifest;
  /**
   * Nạp nội dung đầy đủ của buổi n (dynamic import → một chunk). Trả `null`
   * khi buổi đó không có tệp nội dung (viết thẳng trong data.ts / chưa soạn).
   */
  loadDay?: (n: number) => Promise<Lesson[]> | null;
  kindLabel: Partial<Record<Kind, string>>;
  kindEn: Partial<Record<Kind, string>>;
  kindHue: Partial<Record<Kind, string>>;
  /** Giọng đọc mặc định của nút 🔊. */
  voice: Voice;
  /** Gia sư: tên hiển thị + môn gửi lên backend (đổi lời dặn cho AI). */
  tutor: { name: string; mon: 'ielts' | 'nhat' | 'jp' | 'trung' };
  /** Thứ tiếng của khoá (cuộc gọi CuongMini, chấm phát âm, giọng câu mẫu). Mặc định suy từ `voice`. */
  ngonNgu?: 'en' | 'ja' | 'zh';
  /** Bối cảnh cho gia sư khi đang ở trang Kế hoạch. */
  planContext: string;
};

const DEFAULT_LABEL: Record<Kind, string> = {
  intro: 'Bắt đầu', grammar: 'Ngữ pháp', vocab: 'Từ vựng', listening: 'Nghe', reading: 'Đọc',
  writing: 'Viết', speaking: 'Nói', homework: 'Bài tập', conversation: 'Hội thoại', kanji: 'Chữ Hán',
  kana: 'Bảng chữ', review: 'Ôn tập',
};
const DEFAULT_HUE: Record<Kind, string> = {
  intro: '#6366f1', grammar: '#f59e0b', vocab: '#10b981', listening: '#0ea5e9', reading: '#f97316',
  writing: '#8b5cf6', speaking: '#ec4899', homework: '#4f46e5', conversation: '#e11d48', kanji: '#b45309',
  kana: '#0d9488', review: '#64748b',
};

const SKILLS: Kind[] = ['listening', 'reading', 'writing', 'speaking'];

/** Chờ lúc trình duyệt rảnh (Safari chưa có requestIdleCallback). */
function whenIdle(f: () => void) {
  if (typeof window === 'undefined') return;
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(f, { timeout: 4000 });
  else setTimeout(f, 1500);
}

export function defineCourse(def: CourseDef) {
  // Mục tra cứu (extras) đứng CUỐI thứ tự đọc: "Bài tiếp" của Mở đầu vẫn là Bài 0.
  const allLessons: Lesson[] = [def.intro, ...def.days.flatMap((d) => d.lessons), ...(def.extras ?? []), ...(def.ghim ? [def.ghim] : [])];
  const readyLessons = allLessons.filter(isReady);

  // Tóm tắt từng buổi: buổi tải chậm lấy từ manifest, buổi viết thẳng thì tính từ nội dung.
  const metas = new Map<number, DayMeta>(def.days.map((d) => [d.n, def.manifest?.[d.n] ?? dayMeta(d.lessons)]));

  // Tra từ cho ô 💡 Gợi ý — dựng từ manifest nên không phải tải mọi buổi.
  // Từ tiếng Nhật viết `{学生|がくせい}` nên đăng ký CẢ ba khoá: nguyên văn,
  // dạng chữ Hán (学生) và dạng đọc (がくせい). Từ gặp trước thắng (thứ tự bài).
  const vocabIndex: Map<string, VocabMeta> = new Map();
  for (const v of [...dayMeta([def.intro]).vocab, ...def.days.flatMap((d) => metas.get(d.n)!.vocab)]) {
    const base = v.w.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
    const kana = v.w.replace(/\{[^|}]+\|([^}]+)\}/g, '$1');
    for (const k of [v.w, base, kana]) if (!vocabIndex.has(k.toLowerCase())) vocabIndex.set(k.toLowerCase(), v);
  }

  /* ── Nội dung theo buổi: tải một lần, giữ trong bộ nhớ suốt phiên ── */
  const loaded = new Map<number, Lesson[]>();
  const pending = new Map<number, Promise<Lesson[]>>();
  const dayByN = (n: number) => def.days.find((d) => d.n === n);

  /** Nội dung đầy đủ của buổi n nếu đã có sẵn (đã tải, hoặc viết thẳng) — không thì undefined. */
  function contentOf(n: number): Lesson[] | undefined {
    const d = dayByN(n);
    if (!d) return undefined;
    if (loaded.has(n)) return loaded.get(n);
    return d.lessons.some((l) => isReady(l) && !l.blocks?.length) ? undefined : d.lessons;
  }

  /** Tải nội dung buổi n (gộp các lời gọi trùng; lỗi thì lần sau thử lại). */
  function load(n: number): Promise<Lesson[]> {
    const have = contentOf(n);
    if (have) return Promise.resolve(have);
    const p0 = pending.get(n);
    if (p0) return p0;
    const src = def.loadDay?.(n);
    if (!src) return Promise.resolve(dayByN(n)?.lessons ?? []);
    const p = src.then(
      (ls) => {
        pending.delete(n);
        // Mục lục (manifest.ts) phải khớp nội dung — lệch là quên `npm run course:manifest`.
        const want = dayByN(n)?.lessons.map((l) => l.id).join(',');
        const got = ls.map((l) => l.id).join(',');
        if (want !== got) console.error(`[sach-hoc] ${def.stage}: mục lục buổi ${n} lệch nội dung (${want} ≠ ${got}) — chạy npm run course:manifest`);
        loaded.set(n, ls);
        return ls;
      },
      (e) => {
        pending.delete(n);
        throw e;
      },
    );
    pending.set(n, p);
    return p;
  }

  return {
    ...def,
    allLessons,
    readyLessons,
    vocabIndex,
    contentOf,
    load,
    /** Tải trước buổi n khi trình duyệt rảnh — mở "Bài tiếp" là có ngay. */
    prefetch: (n: number) => {
      if (dayByN(n) && !contentOf(n)) whenIdle(() => { load(n).catch(() => {}); });
    },
    /** Bài đầy đủ (có blocks) theo id — undefined nếu buổi của nó chưa tải. */
    fullLesson: (l: Lesson): Lesson | undefined => {
      if (l.blocks?.length || !isReady(l)) return l;
      const d = def.days.find((x) => x.lessons.some((y) => y.id === l.id));
      return d ? contentOf(d.n)?.find((y) => y.id === l.id) : undefined;
    },
    /** Những gì một buổi gói gọn: điểm ngữ pháp, từ vựng, kỹ năng, bài tập — không cần tải nội dung. */
    summary: (d: Day) => {
      const m = metas.get(d.n) ?? dayMeta(d.lessons);
      return {
        grammar: m.grammar,
        vocab: m.vocab,
        quizzes: m.quizzes,
        skills: d.lessons.filter((l) => SKILLS.includes(l.kind)),
        minutes: m.minutes,
        ready: d.lessons.some(isReady),
      };
    },
    lang: def.ngonNgu ?? (def.voice.startsWith('ja') ? 'ja' : def.voice.startsWith('zh') ? 'zh' : 'en') as 'en' | 'ja' | 'zh',
    label: (k: Kind) => def.kindLabel[k] ?? DEFAULT_LABEL[k],
    en: (k: Kind) => def.kindEn[k] ?? DEFAULT_LABEL[k],
    hue: (k: Kind) => def.kindHue[k] ?? DEFAULT_HUE[k],
    dayOf: (lessonId: string) => def.days.find((d) => d.lessons.some((l) => l.id === lessonId)),
    /** "Ngày 3" / "Bài 2" — tên hiển thị của buổi n. */
    dayName: (n: number) => `${def.unit} ${def.shownNum ? def.shownNum(n) : n}`,
    dayNum: (n: number) => String(def.shownNum ? def.shownNum(n) : n).padStart(2, '0'),
  };
}
export type Course = ReturnType<typeof defineCourse>;

/** Chữ thuần của một bài — làm bối cảnh cho gia sư (backend cắt ở 4000 ký tự). */
export function lessonText(l: Lesson): string {
  const out: string[] = [`Bài: ${l.title}. Mục tiêu: ${l.goal}`];
  // Bỏ markup: **đậm**, ~~gạch~~, ==dạ quang==, {漢字|かな} → 漢字(かな).
  const strip = (s: string) => s.replace(/\*\*|~~|==/g, '').replace(/\{([^|}]+)\|([^}]+)\}/g, '$1($2)');
  for (const b of l.blocks ?? []) {
    switch (b.t) {
      case 'h': case 'p': out.push(strip(b.text)); break;
      case 'patterns': for (const r of b.rows) out.push(`${r.formula} (${r.vi}): ${r.examples.map((e) => e.en).join(' / ')}`); break;
      case 'table': out.push([b.caption, b.head.join(' | '), ...b.rows.map((r) => strip(r.join(' | ')))].filter(Boolean).join('\n')); break;
      case 'note': out.push(`${b.title}: ${b.items.map(strip).join(' ')}`); break;
      case 'examples': out.push(b.items.map((e) => e.en).join(' ')); break;
      case 'vocab': out.push(b.items.map((v) => `${v.w} (${v.pos}) = ${v.vi}`).join('; ')); break;
      case 'recap': out.push(`${b.title ?? 'Tóm tắt'}: ${b.items.map(strip).join(' / ')}`); break;
      case 'rule': out.push(`Công thức: ${b.formula}${b.vi ? ` (${strip(b.vi)})` : ''}`); break;
      case 'vocabAll': out.push('Tra cứu toàn bộ từ vựng của khoá: tìm, lọc theo buổi, thẻ nhớ.'); break;
      case 'alphabet': out.push(b.groups.map((g) => `${g.sound}: ${g.letters.map((x) => x.l).join(' ')}`).join('; ')); break;
      case 'dictation': out.push(`Bài nghe chép ${b.items.length} câu đánh vần.`); break;
      case 'quiz': out.push(`${b.title}: ${b.items.map((q) => q.q).join(' / ')}`); break;
      case 'mcq': out.push(`${b.title}: ${b.items.map((q) => q.q).join(' / ')}`); break;
      case 'passage': out.push(`${b.title}\n${b.paras.map((x) => `${x.label ? `${x.label}. ` : ''}${x.text}`).join('\n')}`); break;
      case 'listen': out.push(`Bài nghe "${b.title}": ${b.lines.map((x) => `${x.who ? `${x.who}: ` : ''}${x.text}`).join(' ')}`); break;
      case 'dialogue': out.push(b.lines.map((x) => `${x.who}: ${x.text}`).join('\n')); break;
      case 'essay': out.push(`Đề viết ${b.task}: ${b.prompt}`); break;
      case 'chart': out.push(`Biểu đồ: ${b.title} (${b.labels.join(', ')})`); break;
      case 'speak': out.push(`Câu hỏi Speaking Part ${b.part}: ${b.questions.join(' / ')}`); break;
      case 'phatam': out.push(`Luyện phát âm: ${b.items.map((x) => `${x.text} /${x.ipa}/`).join(' · ')}`); break;
      case 'write': out.push(`${b.title} — tập viết tay: ${b.chars.join(' ')}`); break;
      case 'readkanji': out.push(`${b.title}: ${b.items.map((x) => strip(x.text)).join(' / ')}`); break;
      case 'build': out.push(`${b.title}: ${b.items.map((x) => `${x.vi} → ${x.answer.join('')}`).join(' / ')}`); break;
      case 'hanlop': out.push(`Thẻ chữ Hán của lớp — Bài ${b.bai}.`); break;
      case 'chia': out.push('Công cụ chia động từ & tính từ: nhóm I/II/III, thể ます/て/た/ない/từ điển/普通形, tính từ い/な.'); break;
      case 'onthe': out.push(`Ôn tập bằng thẻ: từ vựng, chữ Hán của lớp, mẫu ngữ pháp ${b.bai?.length ? `Bài ${b.bai.join(', ')}` : 'Bài 1–15'} — thẻ lật, học, trắc nghiệm, gõ, nghe, ghép cặp, kiểm tra 20 câu, ôn từ sai theo hộp.`); break;
      case 'luyenKana': out.push('Luyện bảng chữ cái hiragana/katakana: nhìn chữ gõ romaji, nhìn romaji chọn chữ, nghe chọn chữ, bảng tiến độ từng chữ.'); break;
      case 'hinh': out.push(`${b.title ?? 'Từ vựng bằng hình'}: ${b.items.map((x) => `${strip(x.w)} = ${x.vi}`).join('; ')}`); break;
      case 'canh': out.push(`Cảnh: ${strip(b.caption)}`); break;
      case 'figure': {
        const f = b.fig;
        const so = f.series?.map((x) => `${x.name}: ${x.values.join(', ')}`).join('; ')
          ?? f.slices?.map((x) => `${x.label} ${x.value}`).join(', ')
          ?? f.steps?.map((x, k) => `${k + 1}. ${x.label}`).join(' → ') ?? '';
        out.push(`Hình Task 1 (${f.kind}) "${f.title}"${f.categories ? ` [${f.categories.join(', ')}]` : ''}${f.unit ? ` (${f.unit})` : ''}: ${so}`);
        break;
      }
      case 'sodo': {
        const chu =
          b.kind === 'timeline' ? b.marks.map((m) => `${strip(m.label)} (${m.from}${m.to !== undefined ? `→${m.to}` : ''})`).join('; ')
          : b.kind === 'flow' ? b.steps.map((x, k) => `${k + 1}. ${strip(x.label)}${x.sub ? ` — ${strip(x.sub)}` : ''}`).join(' → ')
          : b.kind === 'mindmap' ? `${strip(b.center)}: ${b.branches.map((x) => `${strip(x.label)}${x.items ? ` (${x.items.map(strip).join(', ')})` : ''}`).join('; ')}`
          : b.cols.map((c) => `${strip(c.title)}: ${c.items.map(strip).join(', ')}`).join(' | ');
        out.push(`Sơ đồ${b.title ? ` "${strip(b.title)}"` : ''}: ${chu}${b.caption ? `. ${strip(b.caption)}` : ''}`);
        break;
      }
      case 'slides': out.push(`Slide "${b.title}": ${b.slides.map((x) => [x.tieuDe, ...(x.dong ?? []), x.hoi].filter(Boolean).map((t) => strip(t as string)).join(' · ')).join(' / ')}`); break;
    }
  }
  return out.join('\n').slice(0, 3900);
}
