/**
 * Khoá tiếng Nhật theo giáo trình できる日本語 初級 (Dekiru Nihongo) — môn
 * JPD113/JPD123 của trường. Người học bắt đầu từ con số 0 (mới biết nửa bảng
 * hiragana), nên có "Bài 0" dạy trọn kana trước Bài 1.
 *
 * Như khoá IELTS: sách có bản quyền và trang này công khai → giữ ĐỦ kiến thức
 * (mọi ポイント ngữ pháp, mọi từ trong danh sách từ mới của cô, mọi mẫu câu hỏi–
 * đáp), còn lời giảng / câu ví dụ / hội thoại / bài nghe VIẾT MỚI; không đưa
 * ảnh scan của sách lên. Quy tắc đầy đủ: SOAN-BAI.md.
 */
import { defineCourse } from '@/components/sach-hoc/course';
import type { Day, Lesson } from '@/components/sach-hoc/types';
import { loadBai } from './bai';
import { MANIFEST } from './bai/manifest';
import { OUTLINE } from './tenBai';
import { DE_LUYEN_67 } from './bai/deLuyen67';
import { ON_CUOI_KY } from './bai/onCuoiKy';
import { ON_113 } from './bai/jp113B3';
import { VIDEO_NEO } from './videos';
import { VIDEO_YT } from './videoYt';
import { nhomMucDekiru } from './nhom';
import { NHOM_HOC_DEKIRU, ganNhomHocDekiru } from './nhomHoc';
import { videoLoTrinh } from './videoLoTrinh';

export type { Ex, Block, Voice, Role, Kind, Lesson, Day } from '@/components/sach-hoc/types';

const INTRO: Lesson = {
  id: 'bat-dau',
  kind: 'intro',
  title: 'Bắt đầu tại đây',
  goal: 'Biết khoá học gồm những gì, thi JPD thế nào, và học mỗi ngày ra sao để theo kịp lớp.',
  minutes: 5,
  blocks: [
    { t: 'h', text: 'Khoá này dạy gì?' },
    {
      t: 'p',
      text: 'Khoá đi theo đúng giáo trình **できる日本語 初級** (Dekiru Nihongo – Sơ cấp) mà lớp đang học, từ **Bài 0** (bảng chữ hiragana, katakana) đến **Bài 15** — trọn cuốn sách (124 điểm ngữ pháp). Mỗi bài có: **hội thoại** theo tình huống, **từ vựng** (đúng danh sách từ mới của môn), **ngữ pháp** đóng khung kèm mẫu câu hỏi–đáp, **chữ Hán**, **luyện nghe**, **luyện nói** theo dạng thi, và **bài tập có đáp án**.',
    },
    {
      t: 'note',
      title: 'Cách học để nói được',
      items: [
        'Học từ vựng của bài TRƯỚC, rồi mới học ngữ pháp — mỗi mẫu câu đều dùng lại đúng từ của bài.',
        'Mỗi câu mẫu: bấm 🔊 nghe → đọc to theo 3 lần → tắt furigana/romaji và tự đọc lại.',
        'Làm phần **Ghép câu** và **Hỏi–đáp** cho tới khi trả lời được không cần nhìn.',
        'Không hiểu chỗ nào thì hỏi **gia sư** ở khung bên phải — bôi đen đúng câu đó rồi hỏi.',
      ],
    },
    {
      t: 'note',
      title: 'Mẹo: chạm vào chữ Hán + mục tra cứu chia động từ',
      items: [
        '**Chạm vào một chữ Hán bất kỳ** trong bài (bảng chữ Hán, câu đọc, chữ có furigana) để mở thẻ chữ đó: **hoạt hình thứ tự nét**, Hán Việt, On/Kun, cách nhớ, **các từ đi chung** (kể cả từ ghép với chữ đã học ở bài trước), câu ví dụ và ô tập viết.',
        'Mỗi bài có mục **"Chữ Hán của lớp"** ngay sau phần chữ Hán cũ: Bài 5 đúng 12 chữ trên slide của môn; các bài khác là danh sách dự kiến, sẽ khớp slide khi có ảnh.',
        'Mục **"Chia động từ & tính từ"** (ở mục lục, ngay dưới Mở đầu): nhận biết nhóm I/II/III, bảng đổi đuôi mọi thể trong sách, mỗi thể dùng trong mẫu câu nào, ô tra nhanh và bài luyện chia.',
      ],
    },
    { t: 'h', text: 'Thi nói JPD113 gồm gì?' },
    {
      t: 'table',
      head: ['Phần', 'Điểm', 'Bạn phải làm gì'],
      rows: [
        ['Reading (đọc)', '40/100', 'Chuẩn bị 30 giây, rồi đọc to một câu hoặc đoạn văn giám thị chọn.'],
        ['Talking (trả lời)', '55/100', 'Trả lời 3 câu hỏi có tranh + 1 câu hỏi không có tranh.'],
        ['Presenting (tác phong)', '5/100', 'Chào hỏi, thái độ, ngồi đúng tư thế.'],
      ],
    },
  ],
};

/** Mục tra cứu đứng ngoài các bài — hiện dưới "Mở đầu" ở mục lục (`?bai=chia-dong-tu`). */
const CHIA: Lesson = {
  id: 'chia-dong-tu',
  kind: 'grammar',
  title: 'Chia động từ & tính từ — tổng hợp Bài 3–15',
  goal: 'Nhận ra nhóm của mọi động từ, chia đúng mọi thể trong sách (ます, て, た, ない, từ điển, thể thường) và tính từ い/な — và biết mỗi thể dùng trong mẫu câu nào, ở bài mấy.',
  minutes: 40,
  blocks: [{ t: 'chia' }],
};

/** Ôn tập bằng thẻ — dữ liệu sinh từ chính các bài (`npm run dekiru:onthe`), `?bai=on-tap-the`. */
const ON_THE: Lesson = {
  id: 'on-tap-the',
  kind: 'homework',
  title: 'Ôn tập bằng thẻ — từ vựng, chữ Hán, ngữ pháp (8 cách ôn)',
  goal: 'Ôn lại toàn bộ từ vựng, chữ Hán của lớp và mẫu ngữ pháp của bất kỳ bài nào bằng 8 cách: thẻ lật, học, trắc nghiệm, gõ, nghe, ghép cặp, kiểm tra 20 câu và ôn lại từ sai theo hộp.',
  minutes: 20,
  blocks: [
    { t: 'p', text: 'Chọn **bài** (mặc định Bài 4 + 5), **loại thẻ** và **chiều** hỏi, rồi chọn một trong 8 cách ôn. Thẻ bạn sai ở bất kỳ cách nào sẽ tự vào mục **🔁 Ôn từ sai** — ôn lại theo hộp (đúng thì lên hộp, giãn ngày; sai thì về hộp 1). Tiến độ lưu trên máy này.' },
    { t: 'onthe' },
  ],
};

type Stub = [Lesson['kind'], string];
/**
 * 🎌 CuongMini_Kana Practice (09/11/2026) — trang luyện GHIM ở đầu mục lục, trên Bài 0. Người dùng: "một nút cố định
 * để luyện chữ cái, chữ Hán, từ vựng theo bài… nhất là chữ cái kiểu kana.pro — người mới học ấn vào luyện cho dễ".
 * Gom hai bộ luyện đã có: bảng chữ (khối luyenKana, như Bài 0) + thẻ ôn theo bài (khối onthe, chọn bài nào cũng được).
 */
const KANA_PRACTICE: Lesson = {
  id: 'cuongmini-kana',
  kind: 'review',
  title: 'CuongMini_Kana Practice',
  goal: 'Luyện bảng chữ cái kiểu kana.pro, rồi chữ Hán, từ vựng, ngữ pháp của bất kỳ bài nào — mỗi ngày 10–15 phút.',
  minutes: 15,
  ready: true,
  blocks: [
    {
      t: 'note',
      title: 'Luyện ở đây thế nào',
      items: [
        '**Mới bắt đầu:** chỉ làm phần ① — mỗi ngày **2–3 hàng chữ mới**, luyện tới khi đúng ≥ 90% rồi mới thêm hàng. Thuộc hết hiragana rồi mới sang katakana.',
        '**Đang học một bài:** xuống phần ② — chọn đúng bài đó, lật thẻ → học → tự kiểm tra; từ sai tự vào hộp **ôn lại**.',
        '**Trước kỳ thi:** phần ② chọn nhiều bài một lúc (vd. Bài 1–3 cho JPD113, Bài 4–7 cho JPD123) rồi làm **Kiểm tra**.',
        'Tiến độ lưu trên máy: chữ nào hay sai sẽ được hỏi lại nhiều hơn.',
      ],
    },
    { t: 'h', text: '① Bảng chữ cái — hiragana · katakana (nhìn chữ gõ romaji · chọn chữ · nghe · bảng tiến độ)' },
    { t: 'luyenKana' },
    { t: 'h', text: '② Chữ Hán · từ vựng · ngữ pháp theo bài (thẻ lật, học, trắc nghiệm, gõ, nghe, ghép cặp, ghép câu, kiểm tra)' },
    { t: 'onthe' },
  ],
};

const stub = (n: number, i: number, [kind, title]: Stub): Lesson => ({ id: `b${n}-${i}`, kind, title, goal: '', minutes: 30 });

export const DAYS: Day[] = OUTLINE.map(({ n, title }) => ({
  // Bài 0 hiện là "Bài 0" nhưng lịch học vẫn đánh số từ 1 — n ở đây là số thứ tự buổi.
  n: n + 1,
  title,
  // Chỉ MỤC LỤC (manifest.ts, sinh tự động) — nội dung bài tải khi mở, qua loadDay.
  lessons: MANIFEST[n]?.lessons ?? [stub(n, 1, [n === 0 ? 'kana' : 'conversation', title])],
}));

export const DEKIRU = defineCourse({
  stage: 'dekiru1',
  storageKey: 'dekiru-v1',
  title: 'Tiếng Nhật できる日本語 · Bài 0–15 theo sách → N2',
  backHref: '/language',
  ngonNgu: 'ja',
  unit: 'Bài',
  shownNum: (n) => n - 1,
  badgeWord: 'Bài',
  buoiPhu: (d) => (d.title ?? '').startsWith('語彙'),
  intro: INTRO,
  extras: [CHIA, ON_THE, DE_LUYEN_67, ...ON_113, ...ON_CUOI_KY],
  ghim: KANA_PRACTICE,
  // 🎬 Video giảng mp4 gắn theo mục (ポイント, tiêu đề…) — videos.ts, sinh bởi xuat/gan-sach.mts của dự án video.
  videoNeo: VIDEO_NEO,
  // 🎬 Video YouTube TUYỂN CHỌN (nguồn ngoài, soạn tay) — videoYt.ts; hiện đầu bài, tách hẳn mp4 chính chủ.
  videos: VIDEO_YT,
  // Mục lục mỗi bài gom 5 nhóm (học trước → luyện thêm → ôn thi → tra sách) — nhom.ts.
  nhomMuc: nhomMucDekiru,
  // Nhóm HỌC mỗi bài (29/11/2026, chung với app iOS): 11 nhóm có thứ tự + Học tiếp — nhomHoc.ts.
  nhomHoc: { ds: NHOM_HOC_DEKIRU, gan: ganNhomHocDekiru },
  videoLoTrinh,
  days: DAYS,
  // Chữ Hán: chữ của lớp (soạn tay) + chỉ mục từ đi chung (sinh lúc build) — tải chậm, 3 chunk.
  kanji: () =>
    Promise.all([import('./bai/hanTu'), import('./bai/hanLop'), import('./bai/kanjiIndex'), import('./bai/hanTuTiep')]).then(([h, l, k, t]) => ({
      ...k.KANJI_INDEX,
      // Chữ của lớp (Bài 1–15) thắng khi trùng — bảng tiếp sau sách chỉ bổ sung chữ mới.
      han: { ...t.HAN_TU_TIEP, ...h.HAN_TU },
      lop: l.LOP,
    })),
  // Manifest khoá theo số tệp baiN; buổi n = Bài n − 1.
  manifest: Object.fromEntries(Object.entries(MANIFEST).map(([k, v]) => [Number(k) + 1, v])),
  loadDay: (n) => loadBai(n - 1),
  // `review` dùng cho mục 📖 Theo sách: đi theo từng trang sách, câu cô hay hỏi + cách trả lời.
  kindLabel: { review: 'Theo sách' },
  kindEn: {
    intro: 'はじめに', kana: 'ひらがな・カタカナ', conversation: '会話 · Hội thoại', vocab: 'ことば · Từ vựng',
    grammar: '文法 · Ngữ pháp', kanji: '漢字 · Chữ Hán', listening: '聞く · Nghe', speaking: '話す · Nói',
    reading: '読む · Đọc', homework: '練習 · Bài tập', review: '教科書 · Theo sách',
  },
  kindHue: {},
  voice: 'ja-nu',
  tutor: { name: 'Gia sư tiếng Nhật', mon: 'nhat' },
  planContext: 'Trang kế hoạch học tiếng Nhật: Bài 0–15 theo giáo trình できる日本語 初級 (môn JPD113/JPD123), Bài 16–55 tiếp cùng khuôn lớp lên N4 → N3 → N2 (thi thử ở Bài 25, 40, 55).',
});
