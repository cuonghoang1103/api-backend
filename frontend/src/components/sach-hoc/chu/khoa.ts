/**
 * Khoá học theo ngôn ngữ giao diện (23/12/2026). Dữ liệu khoá (data.ts, bai/*.ts) viết tiếng Việt và không đổi; ở giao diện tiếng Anh,
 * hàm `khoaTheoNgonNgu` trả một bản của khoá với TÊN hiện ra bằng tiếng Anh: đơn vị, loại bài, tên khoá, tên bài có sẵn bản EN.
 * Mã bài, mã khoá lưu, thứ tự, nội dung, cách chấm giữ nguyên ⇒ tiến độ và đáp án là một. Tên chưa có bản EN thì hiện bản gốc.
 */
import type { Course, NhomMuc } from '../course';
import type { Day, Kind, Lesson } from '../types';
import type { NhomHocDef } from '../nhomHoc';
import type { NgonNgu } from './nen';

/** Tên bằng tiếng Anh riêng của một khoá. */
export type KhoaEn = {
  title: string;
  giaSu: string;
  /** Tên một buổi; undefined = giữ bản gốc. */
  ngay?: (d: Day) => string | undefined;
  /** Tên và mục tiêu của một bài; undefined = giữ bản gốc. */
  bai?: (l: Lesson) => { title?: string; goal?: string } | undefined;
  /** Tên loại bài khác tên chung (vd. kanji của khoá tiếng Trung là "Characters"). */
  loai?: Partial<Record<Kind, string>>;
  /** Chữ tiếng Việt ⇒ tiếng Anh cho tên nhóm, nhãn link, tên cụm video. */
  chuoi?: Record<string, string>;
};

const DON_VI: Record<string, string> = { Bài: 'Lesson', Ngày: 'Day', Buổi: 'Session' };
export const LOAI_EN: Record<Kind, string> = {
  intro: 'Start', grammar: 'Grammar', vocab: 'Vocabulary', listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking',
  homework: 'Exercises', conversation: 'Dialogue', kanji: 'Kanji', kana: 'Kana', review: 'Review',
};
const KHAC_EN: NhomHocDef = { id: '_khac', ten: 'Other sections', bieuTuong: '📎', moTa: 'Sections not in a group yet.', thuTu: 9999 };

/** Khoá chia theo ngày ("hôm nay", "ngày sau") hay theo bài ("của bài", "bài sau"). */
export const theoNgayHoc = (donVi: string) => donVi === 'Ngày' || donVi === 'Day';

export function khoaTheoNgonNgu(goc: Course, l: NgonNgu, en?: KhoaEn): Course {
  if (l === 'vi') return goc;
  const t = (s: string) => en?.chuoi?.[s] ?? s;
  const loai = (k: Kind) => en?.loai?.[k] ?? LOAI_EN[k];
  const bai = new Map<string, Lesson>();
  const b = (x: Lesson): Lesson => {
    let y = bai.get(x.id);
    if (!y) { const e = en?.bai?.(x); y = e ? { ...x, title: e.title ?? x.title, goal: e.goal ?? x.goal } : x; bai.set(x.id, y); }
    return y;
  };
  const days = goc.days.map((d) => ({ ...d, title: en?.ngay?.(d) ?? d.title, lessons: d.lessons.map(b) }));
  const theoN = new Map(days.map((d) => [d.n, d]));
  const unit = DON_VI[goc.unit] ?? goc.unit;
  const nhomMuc = goc.nhomMuc, video = goc.videoLoTrinh, nhomHoc = goc.nhomHoc;
  return {
    ...goc,
    title: en?.title ?? goc.title,
    unit,
    badgeWord: DON_VI[goc.badgeWord] ?? goc.badgeWord,
    intro: b(goc.intro),
    extras: goc.extras?.map(b),
    ghim: goc.ghim && b(goc.ghim),
    days,
    allLessons: goc.allLessons.map(b),
    readyLessons: goc.readyLessons.map(b),
    links: goc.links?.map((k) => ({ ...k, label: t(k.label) })),
    boTap: goc.boTap?.map((x) => ({ ...x, ten: t(x.ten).replace(/^Tập\s+/, 'Book '), mota: t(x.mota) })),
    tutor: { ...goc.tutor, name: en?.giaSu ?? goc.tutor.name },
    nhomHoc: nhomHoc && { ...nhomHoc, khac: KHAC_EN, ds: nhomHoc.ds.map((n) => ({ ...n, ten: t(n.ten), moTa: t(n.moTa) })) },
    nhomMuc: nhomMuc && ((ls: Lesson[]) => nhomMuc(ls)?.map((n): NhomMuc => ({ ...n, ten: t(n.ten), mota: t(n.mota) })) ?? null),
    videoLoTrinh: video && ((ls: Lesson[], n: number) => video(ls, n).map((g) => ({ ...g, ten: t(g.ten), mota: t(g.mota) }))),
    dayOf: (id: string) => { const d = goc.dayOf(id); return d && theoN.get(d.n); },
    dayName: (n: number) => `${unit} ${goc.shownNum ? goc.shownNum(n) : n}`,
    label: loai,
    /** "会話 · Hội thoại" ⇒ "会話 · Dialogue"; nhãn chỉ có tiếng nước ngoài thì để nguyên. */
    en: (k: Kind) => { const g = goc.en(k), i = g.indexOf(' · '); return i > 0 ? `${g.slice(0, i)} · ${loai(k)}` : /[À-ỹ]/.test(g) ? loai(k) : g; },
  };
}
