/**
 * Người học muốn gì ở một thứ tiếng, và đang học khoá nào (29/12/2026). Một tiếng có nhiều khoá: câu hỏi "Bạn muốn học gì?",
 * nút "Đổi khoá" trong mọi khoá, biển cửa tiệm và nút "Học tiếp" ở /language đều đọc bảng KHOA_HOC này.
 *
 * Nhớ ở một khoá lưu MỚI trên máy (KHO_NHO); tiến độ vẫn nằm nguyên ở `<storageKey>:state` và /ielts/tien-do, tệp này chỉ đọc.
 * Người đã học từ trước khi có câu hỏi: khoá đang học suy ra từ tiến độ, không bao giờ bị hỏi chặn đường.
 * Tệp thuần, có test (mucTieuNgonNgu.test.ts). Hook: useNhoKhoa.ts.
 */
import type { Hinh } from '@/app/language/doNghe';
import { KHOA_CHINH } from './khoaChinh';
import { BA_KHOA, type HangTienDo, type MaTieng } from './tienDoBaKhoa';

type Hai = { vi: string; en: string };
const h = (vi: string, en: string): Hai => ({ vi, en });

export type MaKhoa = 'giao-tiep' | 'so-0' | 'ielts' | 'di-lam-it' | 'cau-nen' | 'bac-cau' | 'vlog' | 'lenh-hop' | 'ja-noi' | 'jp' | 'dekiru' | 'kana' | 'zh-noi' | 'ch' | 'viet-chu' | 'han-viet';
export type KhoaHoc = {
  ma: MaKhoa; tieng: MaTieng; href: string;
  /** Tên ngắn trên nút, biển. */
  ngan: Hai;
  /** Mục tiêu, viết như người học nói. */
  hoi: Hai;
  /** Trong khoá có gì, một câu. */
  mo: Hai;
  hinh: Hinh;
  /** Nơi lưu tiến độ; rỗng = trang không có tiến độ theo bài. */
  tap: readonly { stage: string; kho?: string }[];
  /** Có trong câu hỏi đầu tiên; không thì chỉ ở nút "Đổi khoá". */
  hoiDau: boolean;
};

const tapChinh = (t: MaTieng) => BA_KHOA.find((k) => k.code === t)!.tap;

export const KHOA_HOC: readonly KhoaHoc[] = [
  { ma: 'giao-tiep', tieng: 'en', href: '/language/en/giao-tiep', hinh: 'coc', hoiDau: true, tap: [{ stage: 'giaotiep1', kho: 'en-giao-tiep' }],
    ngan: h('Giao tiếp', 'Conversation'), hoi: h('Nói chuyện hằng ngày', 'Everyday conversation'), mo: h('Cho người đã biết cơ bản (A2). 30 ngày nghe và nói: gọi điện, đi lại, kể chuyện', 'For learners who know the basics (A2). 30 days of listening and speaking: calls, travel, stories') },
  { ma: 'so-0', tieng: 'en', href: '/language/en/nen-tang', hinh: 'abc', hoiDau: true, tap: [{ stage: 'nentang1', kho: 'en-nen-tang' }],
    ngan: h('Từ số 0', 'From zero'), hoi: h('Mình chưa biết gì', 'I am a complete beginner'), mo: h('28 ngày, bắt đầu từ bảng chữ cái và câu ngắn', '28 days, starting with the alphabet and short sentences') },
  { ma: 'ielts', tieng: 'en', href: '/language/en/ielts', hinh: 'thi', hoiDau: true, tap: tapChinh('en'),
    ngan: h('IELTS', 'IELTS'), hoi: h('Thi IELTS', 'Take the IELTS'), mo: h('Đủ bốn kỹ năng theo từng ngày, có đề thi thử', 'All four skills day by day, with mock tests') },
  { ma: 'di-lam-it', tieng: 'en', href: '/courses/tieng-anh-ky-thuat-di-lam', hinh: 'cap', hoiDau: true, tap: [],
    ngan: h('Đi làm IT', 'IT work'), hoi: h('Đi làm IT', 'Work in IT'), mo: h('Đọc tài liệu, viết ticket, email, họp với khách nước ngoài', 'Read docs, write tickets and emails, join meetings') },
  { ma: 'cau-nen', tieng: 'en', href: '/language/en/cau-nen', hinh: 'cau', hoiDau: false, tap: [{ stage: 'caunen1' }],
    ngan: h('1000 câu nền', '1000 sentences'), hoi: h('Biết chút ít, chưa nói thành câu', 'I know a little but cannot make sentences'), mo: h('1000 câu nền trong 30 ngày, nghe rồi tự nói lại', '1000 core sentences in 30 days: listen, then say them yourself') },
  { ma: 'bac-cau', tieng: 'en', href: '/language/en/bac-cau', hinh: 'sach', hoiDau: false, tap: [{ stage: 'baccau1', kho: 'en-bac-cau' }],
    ngan: h('Bắc cầu nghe nói', 'A1 to A2 bridge'), hoi: h('Nói liền được một phút', 'Speak for a full minute'), mo: h('Nối từ số 0 sang giao tiếp, 20 ngày, mỗi ngày một bài tự nói', 'From zero to conversation in 20 days, with a short talk every day') },
  { ma: 'vlog', tieng: 'en', href: '/language/en/vlog', hinh: 'dien', hoiDau: false, tap: [{ stage: 'vlog1', kho: 'en-vlog' }],
    ngan: h('Quay vlog, dạy khoá', 'Vlog and teach'), hoi: h('Quay video, dạy bằng tiếng Anh', 'Make videos and teach in English'), mo: h('12 ngày cho người đã nói được một phút, ngày nào cũng quay một đoạn', '12 days for people who can already speak for a minute, one recording a day') },
  { ma: 'lenh-hop', tieng: 'en', href: '/language/en/lenh-hop', hinh: 'cap', hoiDau: false, tap: [{ stage: 'lenhhop1', kho: 'en-lenh-hop' }],
    ngan: h('Ra lệnh và họp', 'Commands and meetings'), hoi: h('Ra lệnh cho trợ lý, họp bằng tiếng Anh', 'Talk to your assistant and join meetings'), mo: h('8 ngày: bốn ngày ra lệnh bằng giọng nói, bốn ngày họp ngắn', '8 days: four on voice commands, four on short meetings') },

  { ma: 'ja-noi', tieng: 'ja', href: '/language/ja/conversation', hinh: 'coc', hoiDau: true, tap: [],
    ngan: h('Hội thoại', 'Dialogues'), hoi: h('Nói chuyện hằng ngày', 'Everyday conversation'), mo: h('Câu hỏi đáp mẫu, nghe giọng đọc rồi ghi âm so lại', 'Model questions and answers to hear, record and compare') },
  { ma: 'jp', tieng: 'ja', href: '/language/ja/jp', hinh: 'sach', hoiDau: true, tap: [{ stage: 'jp1', kho: 'jp-v1' }],
    ngan: h('Từ số 0', 'From zero'), hoi: h('Mình chưa biết gì', 'I am a complete beginner'), mo: h('Tự học từ hiragana, katakana rồi tới những bài đầu của N5', 'Self-study: hiragana, katakana, then the first N5 lessons') },
  { ma: 'dekiru', tieng: 'ja', href: '/language/ja/dekiru', hinh: 'thi', hoiDau: true, tap: tapChinh('ja'),
    ngan: h('Sách Dekiru', 'Dekiru book'), hoi: h('Học theo sách, thi JLPT', 'Follow the textbook, take the JLPT'), mo: h('Sách Dekiru Nihongo trên lớp, rồi lên N4, N3, N2, có thi thử', 'The Dekiru Nihongo class book, then N4, N3, N2 with mock tests') },
  { ma: 'kana', tieng: 'ja', href: '/language/ja/alphabet', hinh: 'abc', hoiDau: true, tap: [],
    ngan: h('Bảng chữ', 'Kana'), hoi: h('Chỉ học bảng chữ cái', 'Just the alphabet'), mo: h('Hiragana, katakana, bấm vào chữ để nghe', 'Hiragana and katakana, tap a letter to hear it') },

  { ma: 'zh-noi', tieng: 'zh', href: '/language/zh/conversation', hinh: 'coc', hoiDau: true, tap: [],
    ngan: h('Hội thoại', 'Dialogues'), hoi: h('Nói chuyện hằng ngày', 'Everyday conversation'), mo: h('Câu hỏi đáp mẫu, nghe giọng đọc rồi ghi âm so lại', 'Model questions and answers to hear, record and compare') },
  { ma: 'ch', tieng: 'zh', href: '/language/zh/ch', hinh: 'thi', hoiDau: true, tap: tapChinh('zh'),
    ngan: h('Khoá HSK', 'HSK course'), hoi: h('Học từ số 0, thi HSK', 'Start from zero, take the HSK'), mo: h('Pinyin, thanh điệu, hội thoại, chữ Hán, theo cấp HSK', 'Pinyin, tones, dialogues and characters, by HSK level') },
  { ma: 'viet-chu', tieng: 'zh', href: '/language/zh/viet-chu', hinh: 'but', hoiDau: true, tap: [],
    ngan: h('Viết chữ', 'Writing'), hoi: h('Viết chữ Hán', 'Write characters'), mo: h('Từng nét một, 3000 chữ HSK 1 đến 9', 'Stroke by stroke, 3000 characters, HSK 1 to 9') },
  { ma: 'han-viet', tieng: 'zh', href: '/language/zh/han-viet', hinh: 'sach', hoiDau: true, tap: [],
    ngan: h('Hán Việt', 'Sino-Vietnamese'), hoi: h('Đoán nghĩa nhờ từ Hán Việt', 'Guess words from Vietnamese'), mo: h('Dùng vốn tiếng Việt sẵn có để hiểu chữ mới', 'Use the Vietnamese you know to read new words') },
];

export const khoaTheo = (ma: MaKhoa): KhoaHoc => KHOA_HOC.find((k) => k.ma === ma)!;
export const cacKhoa = (t: MaTieng) => KHOA_HOC.filter((k) => k.tieng === t);
export const hoiCua = (t: MaTieng) => cacKhoa(t).filter((k) => k.hoiDau);
/** Khoá của trang đang mở (kể cả trang con); null = trang không thuộc khoá nào. */
export const khoaCua = (duong: string): KhoaHoc | null => KHOA_HOC.find((k) => duong === k.href || duong.startsWith(`${k.href}/`)) ?? null;

/** Chữ trên biển cửa tiệm: tiếng này học được những gì. */
const BIEN: Record<MaTieng, Hai> = {
  en: h('Giao tiếp, IELTS', 'Conversation, IELTS'),
  ja: h('Hội thoại, JLPT', 'Dialogues, JLPT'),
  zh: h('Hội thoại, HSK', 'Dialogues, HSK'),
};
export const bienCua = (t: MaTieng) => BIEN[t];

/** Chữ trên nút đổi khoá: hai khoá khác khoá đang mở. */
export const tenDoiKhoa = (t: MaTieng, dang: MaKhoa | null, nn: 'vi' | 'en') => cacKhoa(t).filter((k) => k.ma !== dang).slice(0, 2).map((k) => k.ngan[nn]).join(', ');

/* ── đang học gì, đọc từ tiến độ thật ── */
export type TinhKhoa = { /** Số bài (hay ngày) đã xong. */ bai: number; /** Lần ghi gần nhất trên máy chủ (ms); 0 = không rõ. */ luc: number };
export type HoatDong = Partial<Record<MaKhoa, TinhKhoa>>;
const KHO_CAU_NEN = 'en-cau-nen:v1';

/** Có làm gì trong khoá hay chưa, từ bản trên máy (`doc` = đọc localStorage) và các hàng của máy chủ. Khoá chưa đụng tới thì không có mặt. */
export function hoatDong(doc: (khoa: string) => string | null, hang: readonly HangTienDo[]): HoatDong {
  const may = (kho: string) => { try { const v = JSON.parse(doc(kho) || 'null'); return v && typeof v === 'object' ? v as Record<string, unknown> : null; } catch { return null; } };
  const ra: HoatDong = {};
  for (const k of KHOA_HOC) {
    let co = false, luc = 0, bai = 0;
    for (const t of k.tap) {
      const xong = new Set<string>();
      if (t.kho) {
        const v = may(`${t.kho}:state`);
        if (Array.isArray(v?.done)) for (const x of v.done) if (typeof x === 'string') xong.add(x);
        if (xong.size || v?.plan || Object.keys((v?.scores as object | undefined) ?? {}).length) co = true;
      } else if (k.ma === 'cau-nen') {
        const v = may(KHO_CAU_NEN); const ngay = Object.entries((v?.ngay as Record<string, { xong?: boolean }> | undefined) ?? {});
        for (const [n, d] of ngay) if (d?.xong) xong.add(`cn${n}`);
        if (ngay.length || Object.keys((v?.the as object | undefined) ?? {}).length) co = true;
      }
      for (const r of hang) {
        if (r.stage !== t.stage) continue;
        co = true; luc = Math.max(luc, Date.parse(r.updatedAt ?? '') || 0);
        if (r.kind === 'bai' && r.xong && (k.ma !== 'cau-nen' || /^cn\d+$/.test(r.muc))) xong.add(r.muc);
      }
      bai += xong.size;
    }
    if (co) ra[k.ma] = { bai, luc };
  }
  return ra;
}

/** Số bài đã học của từng tiếng, tính mọi khoá. */
export function tongBai(td: HoatDong): Record<MaTieng, number> {
  const ra = { en: 0, ja: 0, zh: 0 };
  for (const k of KHOA_HOC) ra[k.tieng] += td[k.ma]?.bai ?? 0;
  return ra;
}

/* ── nhớ lựa chọn ── */
export const KHO_NHO = 'ngonngu:khoa:v1';
export type NhoTieng = {
  /** Khoá người học tự chọn (câu hỏi, nút đổi khoá). */
  chon?: { ma: MaKhoa; luc: number };
  /** Lần HỌC gần nhất của từng khoá trên máy này: làm bài, đánh dấu xong, lật thẻ. Mở ra xem thử thì không ghi (XEMTHU2912). */
  hoc?: Partial<Record<MaKhoa, number>>;
  /** Người cũ đã bỏ qua dải câu hỏi. */
  boQua?: number;
};
export type NhoKhoa = Partial<Record<MaTieng, NhoTieng>>;

const laMa = (x: unknown, t: MaTieng): x is MaKhoa => KHOA_HOC.some((k) => k.ma === x && k.tieng === t);
const laSo = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
export function docNho(tho?: string | null): NhoKhoa {
  try {
    const v = JSON.parse((tho === undefined ? localStorage.getItem(KHO_NHO) : tho) || '{}');
    const ra: NhoKhoa = {};
    for (const t of ['en', 'ja', 'zh'] as const) {
      const x = v?.[t]; if (!x || typeof x !== 'object') continue;
      const hoc = Object.fromEntries(Object.entries(x.hoc ?? {}).filter(([m, l]) => laMa(m, t) && laSo(l))) as NhoTieng['hoc'];
      ra[t] = { ...(laMa(x.chon?.ma, t) && laSo(x.chon.luc) ? { chon: { ma: x.chon.ma, luc: x.chon.luc } } : null), ...(Object.keys(hoc!).length ? { hoc } : null), ...(laSo(x.boQua) ? { boQua: x.boQua } : null) };
    }
    return ra;
  } catch { return {}; }
}
/** Trang đang mở nghe sự kiện này để vẽ lại sau khi nhớ. */
export const SU_KIEN_NHO = 'ngonngu:khoa';
function ghi(t: MaTieng, sua: (x: NhoTieng) => NhoTieng) {
  try { const v = docNho(); localStorage.setItem(KHO_NHO, JSON.stringify({ ...v, [t]: sua(v[t] ?? {}) })); if (typeof window !== 'undefined') window.dispatchEvent(new Event(SU_KIEN_NHO)); } catch { /* chế độ riêng tư, hết chỗ */ }
}
export const ghiChon = (ma: MaKhoa, luc = Date.now()) => ghi(khoaTheo(ma).tieng, (x) => ({ ...x, chon: { ma, luc } }));
/** Gọi khi người học thật sự học trong khoá có tập `stage`. Trang chỉ mở ra thì KHÔNG gọi. */
export function ghiHoc(stage: string, luc = Date.now()) {
  const k = KHOA_HOC.find((x) => x.tap.some((t) => t.stage === stage));
  if (k) ghi(k.tieng, (x) => ({ ...x, hoc: { ...x.hoc, [k.ma]: luc } }));
}
export const dongBoQua = (t: MaTieng, luc = Date.now()) => ghi(t, (x) => ({ ...x, boQua: luc }));

/* ── học tiếp ── */
function gan(t: MaTieng, nho: NhoKhoa, td: HoatDong): { khoa: KhoaHoc; luc: number } | null {
  const x = nho[t], ds = cacKhoa(t).flatMap((k) => {
    const d = td[k.ma], chon = x?.chon?.ma === k.ma ? x.chon.luc : 0;
    return d || chon ? [{ khoa: k, luc: Math.max(chon, d?.luc ?? 0, d ? x?.hoc?.[k.ma] ?? 0 : 0), bai: d?.bai ?? 0 }] : [];
  });
  return ds.sort((a, b) => b.luc - a.luc || b.bai - a.bai)[0] ?? null;
}
/** Khoá đang học gần nhất của một tiếng; null = chưa chọn và chưa học gì, nên hỏi. */
export const khoaTiep = (t: MaTieng, nho: NhoKhoa, td: HoatDong): KhoaHoc | null => gan(t, nho, td)?.khoa ?? null;
/** Lần học gần nhất của một tiếng (ms). -1 = chưa có gì; 0 = có học nhưng không rõ lúc nào. */
export const mocCuaTieng = (t: MaTieng, nho: NhoKhoa, td: HoatDong): number => gan(t, nho, td)?.luc ?? -1;
/** Bấm vào một tiếng thì tới đâu. `daHoc`: chưa có bài khoá nào nhưng đã học từ hoặc có thẻ cần ôn, vào khoá chính như trước. */
export const duongVao = (t: MaTieng, nho: NhoKhoa, td: HoatDong, daHoc: boolean): string => khoaTiep(t, nho, td)?.href ?? (daHoc ? KHOA_CHINH[t].href : `/language/${t}`);
