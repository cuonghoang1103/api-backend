/**
 * Khoá BẮC CẦU NGHE–NÓI A1 → A2 (20 ngày, 45–60 phút/ngày). Dựng 29/12/2026.
 *
 * Đứng giữa Nền tảng A0 (28 ngày) và Tiếng Anh giao tiếp (A2 → B2). A0 dừng ở câu chuẩn bị sẵn; Giao tiếp mở ra với cảnh dài, nhiều
 * giọng. Khoá này luyện phần thiếu ở giữa: đáp câu hỏi không báo trước, thay từ trong mẫu, tự nói 30–60 giây về đời thường.
 *
 * Khuôn ngày: **listening** (nghe 0,75× rồi 1×, chép) · **conversation** (cụm câu, phát âm, thay từ) · **speaking** (câu hỏi bất ngờ,
 * tự nói, câu dùng ngay cho video và lệnh máy) · **homework**. Ngày 5 / 10 / 15 / 20: bài 4 là **review** thay homework.
 *
 * Đã có đủ Ngày 1–20. Ngày nào mất tệp thì hiện khung "sắp có" theo `MUC_LUC`. Thêm ngày: tạo ngay/ngayN.ts, thêm `case` ở
 * ngay/index.ts, thêm tên ở tenEn.ts, chạy `npm run course:manifest`, rồi sửa số ngày ở INTRO và ở lib/mucTieuNgonNgu.ts.
 *
 * TÁCH khỏi các khoá khác (cùng bộ khung `components/sach-hoc`):
 *   - `stage: 'baccau1'`, `storageKey: 'en-bac-cau'`. Đổi là MẤT tiến độ người học. Máy chủ chỉ nhận stage có trong `CAC_SACH`.
 *   - id bài / bài tập: `bcdN-…`. `npm run course:manifest` chặn id sai tiền tố.
 */

import { loadNgay } from './ngay';
import { MANIFEST } from './ngay/manifest';
import { VIDEO_BAI_BC } from './videos';

import { defineCourse } from '@/components/sach-hoc/course';
import type { Lesson, Day } from '@/components/sach-hoc/types';

export type { Ex, Block, Voice, Role, Kind, Lesson, Day } from '@/components/sach-hoc/types';

/* ───────────────────────── Bắt đầu ───────────────────────── */

const INTRO: Lesson = {
  id: 'bc-bat-dau',
  kind: 'intro',
  title: 'Bắt đầu: từ câu đơn tới nói liền một phút',
  goal: 'Biết khoá này dành cho ai, lộ trình ra sao, mỗi ngày học gì và chỉnh tốc độ nghe ở đâu.',
  minutes: 5,
  blocks: [
    {
      t: 'recap',
      title: 'Khoá này dành cho ai',
      items: [
        'Bạn **nói được câu đơn** về mình, nhưng gặp câu hỏi bất ngờ thì khựng lại, và nghe người ta nói thường thì hụt nhiều từ.',
        'Vừa xong **Tiếng Anh từ số 0** là vào được. Học xong khoá này thì sang **Tiếng Anh giao tiếp** Ngày 1.',
        'Lộ trình **20 ngày**, mỗi ngày **45–60 phút**. Chia bốn chặng, hết mỗi chặng có một ngày ôn. Ngày cuối bạn nói liền **hai phút**.',
        'Mỗi ngày có vài câu dùng được ngay để **mở đầu video** hoặc **ra lệnh ngắn cho máy** bằng tiếng Anh.',
      ],
    },
    { t: 'h', text: 'Mỗi ngày học gì?' },
    {
      t: 'table',
      head: ['Bài', 'Bạn làm gì', 'Phút'],
      rows: [
        ['1. Nghe', 'Nghe chậm **0.75×** không nhìn chữ, rồi nghe **1×**, trả lời, chép bốn câu', '12–13'],
        ['2. Nói theo và thay từ', 'Nói đè theo 12 cụm câu, máy chấm phát âm, thay từ của bạn vào mẫu', '14–16'],
        ['3. Trả lời và tự nói', 'Năm câu hỏi bất ngờ, rồi tự nói 30–60 giây có ghi âm', '14'],
        ['4. Kiểm nhanh', 'Khoảng 20 câu, có ôn ngày trước. Ngày 5, 10, 15, 20 là bài kiểm tra chặng', '10–15'],
      ],
    },
    {
      t: 'note',
      title: 'Ba việc nên làm',
      items: [
        '**Chỉnh tốc độ nghe**: đầu trang bài học có các nút 0.75×, 1× và 1.25×. Bấm một lần, máy nhớ cho lần sau.',
        '**Đừng mở lời thoại sớm**. Nghe hụt vài từ mà vẫn nắm ý là đúng kỹ năng bạn cần.',
        '**Nói to**. Nói thầm trong đầu không làm miệng quen. Mỗi ngày nên có ít nhất 10 phút phát ra tiếng.',
      ],
    },
    { t: 'h', text: 'Phiên âm ở đây hơi khác khoá trước' },
    {
      t: 'p',
      text: 'Tiếng Anh từ số 0 ghi phiên âm **giọng Anh**. Khoá này ghi **giọng Mỹ**, giống khoá Tiếng Anh giao tiếp mà bạn sẽ học tiếp. Trong bài nghe vẫn có cả hai giọng. Bạn nói giọng nào cũng được, miễn là rõ.',
    },
    {
      t: 'table',
      head: ['Từ', 'Giọng Anh', 'Giọng Mỹ', 'Chỗ khác'],
      rows: [
        ['work', '/wɜːk/', '/wɝːk/', 'Người Mỹ đọc rõ âm r'],
        ['go', '/ɡəʊ/', '/ɡoʊ/', 'Âm đầu tròn môi hơn'],
        ['not', '/nɒt/', '/nɑːt/', 'Miệng mở rộng hơn'],
        ['near', '/nɪə/', '/nɪr/', 'Có âm r cuối'],
      ],
    },
  ],
};

/* ─────────────── Mục lục 20 ngày ─────────────── */

type Stub = [Lesson['kind'], string];

const stub = (n: number, i: number, [kind, title]: Stub): Lesson => ({ id: `bcd${n}-${i}`, kind, title, goal: '', minutes: 13 });

/** [chủ đề, bài tự nói]. Ngày đã soạn lấy tên thật trong tệp ngày; bảng này dùng cho ngày chưa soạn. */
const MUC_LUC: [chuDe: string, tuNoi: string][] = [
  /* Chặng 1: mình và tuần của mình */
  /* 1 */ ['Giới thiệu mình', 'Tự giới thiệu 30 giây'],
  /* 2 */ ['Một ngày bình thường', 'Kể một ngày trong 45 giây'],
  /* 3 */ ['Hỏi lại đúng chỗ bị mất', 'Kể lại một tin nhắn thoại'],
  /* 4 */ ['Cuối tuần vừa rồi', 'Kể cuối tuần trong 1 phút'],
  /* 5 */ ['Ôn Ngày 1–4', 'Bài nói 1 phút về mình'],
  /* Chặng 2: hẹn, nhờ, đi lại */
  /* 6 */ ['Dự định', 'Kế hoạch cuối tuần và lý do'],
  /* 7 */ ['Hẹn giờ', 'Rủ, chọn giờ và chốt hẹn'],
  /* 8 */ ['Nhờ vả và ra lệnh ngắn cho máy', 'Nhờ một việc và nhận lời'],
  /* 9 */ ['Hỏi đường ngoài phố', 'Chỉ đường gần nhà bạn'],
  /* 10 */ ['Ôn Ngày 6–9', 'Kế hoạch một buổi đi chơi'],
  /* Chặng 3: đời sống và công việc */
  /* 11 */ ['Mua đồ', 'Hỏi, thử, mua hoặc thôi'],
  /* 12 */ ['So sánh hai thứ', 'Chọn một thứ và nói vì sao'],
  /* 13 */ ['Sức khoẻ', 'Nói mình bị gì và xin về'],
  /* 14 */ ['Công việc', 'Tả việc mình làm trong 1 phút'],
  /* 15 */ ['Ôn Ngày 11–14', 'Giới thiệu một món đồ hoặc công việc'],
  /* Chặng 4: kể, giải thích, quay */
  /* 16 */ ['Giải thích một bước trên màn hình', 'Dẫn người khác làm bốn bước'],
  /* 17 */ ['Kể chuyện ngắn', 'Một câu chuyện 1 phút'],
  /* 18 */ ['Nêu ý kiến đơn giản', 'Ý kiến, lý do, ví dụ'],
  /* 19 */ ['Quay một video ngắn', 'Quay video 60 giây, vấp thì nói lại'],
  /* 20 */ ['Ôn cả khoá', 'Bài nói 2 phút'],
];

/** Ngày có bài kiểm tra chặng (`kind: 'review'`, id `bcdN-kiem-tra`), thay cho kiểm nhanh. */
const CHANG_BC: Record<number, string> = { 5: 'Ngày 1–4', 10: 'Ngày 6–9', 15: 'Ngày 11–14', 20: 'cả khoá' };

const khungNgay = (n: number, [chuDe, tuNoi]: [string, string]): Lesson[] =>
  ([
    ['listening', `Nghe: ${chuDe}`],
    ['conversation', `Nói theo & thay từ: ${chuDe}`],
    ['speaking', `Tự nói: ${tuNoi}`],
    CHANG_BC[n] ? ['review', `Kiểm tra chặng (${CHANG_BC[n]})`] : ['homework', `Kiểm nhanh Ngày ${n}`],
  ] as Stub[]).map((s, j) => stub(n, j + 1, s));

export const DAYS: Day[] = MUC_LUC.map((d, i) => ({ n: i + 1, lessons: MANIFEST[i + 1]?.lessons ?? khungNgay(i + 1, d) }));

/** Tra cứu mọi cụm câu của khoá. Khối `vocabAll` tự đọc từ mục lục. */
const TRA_CUM_CAU: Lesson = {
  id: 'bc-tra-cum-cau',
  kind: 'vocab',
  title: 'Tra cứu: cụm câu của khoá',
  goal: 'Tìm lại mọi cụm câu đã học, lọc theo ngày, che nghĩa để tự kiểm tra, bấm loa để nghe.',
  minutes: 10,
  blocks: [
    { t: 'recap', title: 'Ôn 10 phút mỗi ngày', items: ['Chọn **ngày vừa học**, bấm **Che từ**, nhìn nghĩa rồi **nói to** cụm tiếng Anh. Nói xong mới mở ra so.'] },
    { t: 'vocabAll' },
  ],
};

export { INTRO };

export const BAC_CAU = defineCourse({
  // Máy chủ chỉ nhận stage có trong `CAC_SACH` (src/services/ielts/ielts.service.ts): 'baccau1' thêm 29/12/2026.
  stage: 'baccau1',
  storageKey: 'en-bac-cau',
  title: 'Bắc cầu nghe–nói A1 → A2',
  backHref: '/language/en',
  ngonNgu: 'en',
  unit: 'Ngày',
  badgeWord: 'Day',
  intro: INTRO,
  extras: [TRA_CUM_CAU],
  links: [
    { href: '/language/en/nen-tang', label: 'Học trước: Tiếng Anh từ số 0' },
    { href: '/language/en/giao-tiep', label: 'Học tiếp: Tiếng Anh giao tiếp 30 ngày (A2 → B2)' },
    { href: '/language/en/vlog', label: 'Học tiếp: Quay vlog và dạy khoá bằng tiếng Anh (12 ngày)' },
    { href: '/language/en/lenh-hop', label: 'Học tiếp: Ra lệnh cho trợ lý và họp bằng tiếng Anh (8 ngày)' },
    { href: '/language/en/kiem-tra-noi', label: 'Kiểm tra nói A2, B1, B2 (tự thu âm, tự chấm)' },
    { href: '/language/en/qna', label: 'Hỏi đáp: 160 câu trả lời ngắn và đầy đủ' },
    { href: '/language/en/cau-nen', label: '1000 câu nền: luyện dịch hai chiều' },
  ],
  videos: VIDEO_BAI_BC,
  days: DAYS,
  manifest: MANIFEST,
  loadDay: loadNgay,
  kindLabel: { listening: 'Nghe', conversation: 'Nói theo', speaking: 'Tự nói', homework: 'Kiểm nhanh', review: 'Kiểm tra' },
  kindEn: {
    intro: 'Start Here', listening: 'Listening', conversation: 'Repeat & Swap', speaking: 'Speak Up',
    homework: 'Quick Check', review: 'Checkpoint Test',
  },
  kindHue: {},
  voice: 'us-nu',
  tutor: { name: 'Gia sư tiếng Anh', mon: 'ielts' },
  planContext: 'Trang kế hoạch khoá Bắc cầu nghe–nói A1 → A2: đủ 20 ngày, 45–60 phút/ngày, bốn chặng. Mỗi ngày: nghe chậm rồi nghe thường, nói theo cụm và thay từ, trả lời câu hỏi bất ngờ, tự nói 30–60 giây, kiểm nhanh. Kiểm tra chặng ở Ngày 5, 10, 15; kiểm tra cuối khoá và bài nói 2 phút ở Ngày 20.',
});
