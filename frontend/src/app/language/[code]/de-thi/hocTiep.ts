/** Thi xong thì học gì: chỉ dẫn tới trang có thật trên web. Test kiểm từng địa chỉ có thư mục trang. */
import type { DiemPhan, KyNang, NnThi } from './kieu';

type Hai = { vi: string; en: string };
const h = (vi: string, en: string): Hai => ({ vi, en });
export type BuocHoc = { href: string; ten: Hai; mo: Hai };

/** Dưới mức này coi là phần cần học lại. */
export const YEU = 0.7;
export const phanYeu = (phan: readonly DiemPhan[]): DiemPhan[] => phan.filter((p) => p.tong > 0 && p.dung / p.tong < YEU).sort((a, b) => a.dung / a.tong - b.dung / b.tong);

const KHOA: Record<string, BuocHoc> = {
  KANA: { href: '/language/ja/jp', ten: h('Tiếng Nhật từ số 0', 'Japanese from zero'), mo: h('Bắt đầu từ hiragana, katakana', 'Starts with hiragana and katakana') },
  N5: { href: '/language/ja/dekiru', ten: h('Dekiru, Bài 1 đến 15', 'Dekiru, Lessons 1 to 15'), mo: h('Trọn phần N5', 'All of N5') },
  N4: { href: '/language/ja/dekiru', ten: h('Dekiru, Bài 16 đến 25', 'Dekiru, Lessons 16 to 25'), mo: h('Trọn phần N4', 'All of N4') },
  N3: { href: '/language/ja/dekiru', ten: h('Dekiru, Bài 26 đến 40', 'Dekiru, Lessons 26 to 40'), mo: h('Trọn phần N3', 'All of N3') },
  N2: { href: '/language/ja/dekiru', ten: h('Dekiru, Bài 41 đến 55', 'Dekiru, Lessons 41 to 55'), mo: h('Trọn phần N2', 'All of N2') },
  JPD113: { href: '/language/ja/dekiru', ten: h('Dekiru, Bài 1 đến 3', 'Dekiru, Lessons 1 to 3'), mo: h('Đúng phần JPD113 thi', 'Exactly what JPD113 covers') },
  HSK1: { href: '/language/zh/ch', ten: h('Khoá HSK 1', 'HSK 1 course'), mo: h('Bài 0 đến 7, từ pinyin', 'Lessons 0 to 7, from pinyin') },
  A1: { href: '/language/en/nen-tang', ten: h('Tiếng Anh từ số 0', 'English from zero'), mo: h('28 ngày cho người mới', '28 days for beginners') },
  A2: { href: '/language/en/giao-tiep', ten: h('Tiếng Anh giao tiếp', 'Everyday English'), mo: h('30 ngày, từ A2 lên B2', '30 days, A2 to B2') },
  B1: { href: '/language/en/ielts/tap-2', ten: h('IELTS Tập 2', 'IELTS Book 2'), mo: h('Từ 4.0 lên 5.0', '4.0 to 5.0') },
  B2: { href: '/language/en/ielts/tap-3', ten: h('IELTS Tập 3', 'IELTS Book 3'), mo: h('Từ 5.0 lên 6.0', '5.0 to 6.0') },
  C1: { href: '/language/en/ielts/tap-4', ten: h('IELTS Tập 4', 'IELTS Book 4'), mo: h('Từ 6.0 lên 7.0', '6.0 to 7.0') },
};
const capKhoa = (cap: string) => (cap.startsWith('JPD113') ? 'JPD113' : cap === 'HSKK-SO' ? 'HSK1' : cap);
const tenCap = (cap: string) => cap.replace(/^HSK(\d)$/, 'HSK $1');

function theoKyNang(nn: NnThi, cap: string, k: KyNang): BuocHoc {
  const g = `/language/${nn}`, coCap = /^(HSK\d|N\d)$/.test(cap), duoi = coCap ? `?level=${cap}` : '', c = coCap ? ` ${tenCap(cap)}` : '';
  switch (k) {
    case 'nghe': return { href: `${g}/listening`, ten: h('Luyện nghe', 'Listening practice'), mo: h('Phần Nghe của bạn còn thấp', 'Your listening score is low') };
    case 'doc': return { href: `${g}/reading`, ten: h('Luyện đọc', 'Reading practice'), mo: h('Phần Đọc của bạn còn thấp', 'Your reading score is low') };
    case 'viet': return { href: nn === 'zh' ? `${g}/viet-chu` : `${g}/grammar${duoi}`, ten: nn === 'zh' ? h('Viết chữ Hán', 'Write characters') : h(`Ngữ pháp${c}`, `Grammar${c}`), mo: h('Phần Viết của bạn còn thấp', 'Your writing score is low') };
    case 'noi': return { href: `${g}/conversation`, ten: h('Hội thoại mẫu', 'Model dialogues'), mo: h('Nghe, ghi âm rồi so lại', 'Listen, record and compare') };
    case 'ngu-phap': return { href: `${g}/grammar${duoi}`, ten: h(`Ngữ pháp${c}`, `Grammar${c}`), mo: h('Phần Ngữ pháp của bạn còn thấp', 'Your grammar score is low') };
    default: return { href: `${g}/vocab${duoi}`, ten: h(`Từ vựng${c}`, `Vocabulary${c}`), mo: h('Phần Từ vựng của bạn còn thấp', 'Your vocabulary score is low') };
  }
}

/** Nhiều nhất ba việc: khoá đúng mức trước, rồi hai phần yếu nhất. Mức chưa có khoá theo bài (HSK 2 trở lên) thì dẫn sang từ và ngữ pháp của mức đó. */
export function hocTiep(o: { nn: NnThi; cap: string; phan: readonly DiemPhan[]; xepLop?: boolean }): BuocHoc[] {
  const cap = capKhoa(o.cap), khoa = KHOA[cap], ra: BuocHoc[] = khoa ? [khoa] : [];
  const yeu: KyNang[] = o.xepLop ? [] : phanYeu(o.phan).slice(0, 2).map((p) => p.kyNang);
  for (const k of yeu) ra.push(theoKyNang(o.nn, cap, k));
  if (ra.length < 2) {
    const g = `/language/${o.nn}`, coCap = /^(HSK\d|N\d)$/.test(cap), duoi = coCap ? `?level=${cap}` : '';
    ra.push({ href: `${g}/vocab${duoi}`, ten: coCap ? h(`Từ vựng ${tenCap(cap)}`, `${tenCap(cap)} vocabulary`) : h('Kho từ vựng', 'Word bank'), mo: h('Thẻ theo cấp, ôn mỗi ngày', 'Cards by level, review daily') });
    if (coCap) ra.push({ href: `${g}/grammar${duoi}`, ten: h(`Ngữ pháp ${tenCap(cap)}`, `${tenCap(cap)} grammar`), mo: h('Mẫu câu của cấp này', 'Patterns for this level') });
  }
  return ra.filter((x, i) => ra.findIndex((y) => y.href === x.href) === i).slice(0, 3);
}
