/**
 * Khoá QUAY VLOG VÀ DẠY KHOÁ BẰNG TIẾNG ANH, A2 → B1 (12 ngày, 55–60 phút/ngày). Dựng 29/12/2026.
 *
 * Cho người đã nói được khoảng một phút (xong Bắc cầu Ngày 20 hoặc tương đương) và muốn quay video, dạy bài bằng tiếng Anh. Ngày nào cũng
 * để lại một đoạn quay được. Không dạy lại lời chào, giới thiệu đời thường, chỉ thao tác, nêu ý kiến của Bắc cầu và Giao tiếp.
 *
 * Khuôn ngày: **listening** · **conversation** · **speaking** · **homework**; Ngày 4 / 8 / 12: bài 4 là **review** (kiểm tra chặng).
 *
 * Đủ 12 ngày. Sửa bài xong thì chạy `npm run course:manifest -- --chi=vlog`.
 *
 * TÁCH khỏi các khoá khác (cùng bộ khung `components/sach-hoc`):
 *   - `stage: 'vlog1'`, `storageKey: 'en-vlog'`. Đổi là MẤT tiến độ người học. Máy chủ chỉ nhận stage có trong `CAC_SACH`.
 *   - id bài / bài tập: `vldN-…`. `npm run course:manifest` chặn id sai tiền tố.
 */

import { loadNgay } from './ngay';
import { MANIFEST } from './ngay/manifest';
import { VIDEO_BAI_VL } from './videos';

import { defineCourse } from '@/components/sach-hoc/course';
import type { Lesson, Day } from '@/components/sach-hoc/types';

export type { Ex, Block, Voice, Role, Kind, Lesson, Day } from '@/components/sach-hoc/types';

const INTRO: Lesson = {
  id: 'vl-bat-dau',
  kind: 'intro',
  title: 'Bắt đầu: từ nói được tới quay được',
  goal: 'Biết khoá này dành cho ai, 12 ngày đi qua những gì và cần chuẩn bị gì để quay.',
  minutes: 5,
  blocks: [
    {
      t: 'recap',
      title: 'Khoá này dành cho ai',
      items: [
        'Bạn **nói liền được khoảng một phút** bằng câu đơn giản, và muốn quay video hoặc dạy một bài bằng tiếng Anh.',
        'Chưa nói được một phút thì học **Bắc cầu nghe nói A1 → A2** trước. Muốn nói chuyện đời thường rộng hơn thì học **Giao tiếp**.',
        'Khoá có **12 ngày**, mỗi ngày **55–60 phút**, chia ba chặng: **vlog → bài dạy → lớp học**.',
        'Ngày nào cũng có **một đoạn quay**. Không cần đăng. Quay để nghe lại giọng mình là đủ.',
      ],
    },
    { t: 'h', text: 'Mỗi ngày học gì?' },
    {
      t: 'table',
      head: ['Bài', 'Bạn làm gì', 'Phút'],
      rows: [
        ['1. Nghe', 'Nghe một cảnh quay hoặc cảnh dạy, chậm rồi thường, trả lời, chép bốn câu', '13'],
        ['2. Nói theo và thay từ', 'Nói đè theo 12 cụm câu, máy chấm phát âm, thay đề tài của bạn vào mẫu', '16'],
        ['3. Trả lời và quay', 'Năm câu bất ngờ của người xem, rồi quay sản phẩm của ngày', '15'],
        ['4. Kiểm nhanh', 'Khoảng 20 câu có ôn ngày trước. Ngày 4, 8, 12 là kiểm tra chặng 30 câu', '10–15'],
      ],
    },
    {
      t: 'note',
      title: 'Chuẩn bị để quay',
      items: [
        '**Điện thoại là đủ.** Đặt ngang tầm mắt, dựa vào chồng sách cũng được.',
        '**Mặt hướng ra chỗ sáng**, lưng quay vào chỗ tối. Tắt quạt nếu micro bắt tiếng gió.',
        '**Một đề tài cho cả khoá.** Chọn thứ bạn biết rõ: một phần mềm, một món ăn, một trò chơi. Mười hai ngày đều nói về nó thì tới Ngày 12 bạn có một bài dạy hoàn chỉnh.',
        'Trước khi đăng, xem lại khung hình có lộ **mật khẩu, địa chỉ, tin nhắn riêng** không.',
      ],
    },
  ],
};

type Stub = [Lesson['kind'], string];

const stub = (n: number, i: number, [kind, title]: Stub): Lesson => ({ id: `vld${n}-${i}`, kind, title, goal: '', minutes: 14 });

/** [chủ đề, bài quay]. Ngày đã soạn lấy tên thật trong tệp ngày; bảng này dùng cho ngày chưa có tệp. */
const MUC_LUC: [chuDe: string, quay: string][] = [
  /* Chặng 1: vlog */
  /* 1 */ ['Mở và kết video', 'Mở 15 giây, kết 10 giây'],
  /* 2 */ ['Giới thiệu mình và kênh', 'Giới thiệu kênh 45 giây'],
  /* 3 */ ['Một ngày kiểu vlog', 'Vlog 60 giây, bốn đoạn'],
  /* 4 */ ['Tả nơi chốn', 'Dẫn đi một vòng 60 giây'],
  /* Chặng 2: bài dạy */
  /* 5 */ ['Nói với máy quay cho tự nhiên', 'Nói 75 giây từ năm từ khoá'],
  /* 6 */ ['Mở một bài dạy', 'Mở bài 60 giây'],
  /* 7 */ ['Giảng một khái niệm', 'Một khái niệm trong 60 giây'],
  /* 8 */ ['Làm mẫu trên màn hình', 'Làm mẫu 90 giây'],
  /* Chặng 3: lớp học */
  /* 9 */ ['Đọc lỗi và sửa', 'Sửa một lỗi trong 90 giây'],
  /* 10 */ ['Hỏi và trả lời người học', 'Sáu câu hỏi của người học'],
  /* 11 */ ['Giao bài và góp ý', 'Giao bài 60 giây, góp ý 45 giây'],
  /* 12 */ ['Tổng kết và kêu gọi', 'Bài dạy mini 3 phút'],
];

/** Ngày có bài kiểm tra chặng (`kind: 'review'`, id `vldN-kiem-tra`), thay cho kiểm nhanh. */
const CHANG_VL: Record<number, string> = { 4: 'Ngày 1–4', 8: 'Ngày 5–8', 12: 'cả khoá' };

const khungNgay = (n: number, [chuDe, quay]: [string, string]): Lesson[] =>
  ([
    ['listening', `Nghe: ${chuDe}`],
    ['conversation', `Nói theo & thay từ: ${chuDe}`],
    ['speaking', `Quay: ${quay}`],
    CHANG_VL[n] ? ['review', `Kiểm tra chặng (${CHANG_VL[n]})`] : ['homework', `Kiểm nhanh Ngày ${n}`],
  ] as Stub[]).map((s, j) => stub(n, j + 1, s));

export const DAYS: Day[] = MUC_LUC.map((d, i) => ({ n: i + 1, lessons: MANIFEST[i + 1]?.lessons ?? khungNgay(i + 1, d) }));

/** Tra cứu mọi cụm câu của khoá. Khối `vocabAll` tự đọc từ mục lục. */
const TRA_CUM_CAU: Lesson = {
  id: 'vl-tra-cum-cau',
  kind: 'vocab',
  title: 'Tra cứu: cụm câu của khoá',
  goal: 'Tìm lại mọi cụm câu đã học, lọc theo ngày, che nghĩa để tự kiểm tra, bấm loa để nghe.',
  minutes: 10,
  blocks: [
    { t: 'recap', title: 'Trước khi quay', items: ['Chọn **ngày hợp với đoạn sắp quay**, bấm **Che từ**, nhìn nghĩa rồi **nói to** cụm tiếng Anh. Nói xong mới mở ra so.'] },
    { t: 'vocabAll' },
  ],
};

export { INTRO };

export const VLOG = defineCourse({
  // Máy chủ chỉ nhận stage có trong `CAC_SACH` (src/services/ielts/ielts.service.ts): 'vlog1' thêm 29/12/2026.
  stage: 'vlog1',
  storageKey: 'en-vlog',
  title: 'Quay vlog và dạy khoá bằng tiếng Anh',
  backHref: '/language/en',
  ngonNgu: 'en',
  unit: 'Ngày',
  badgeWord: 'Day',
  intro: INTRO,
  extras: [TRA_CUM_CAU],
  links: [
    { href: '/language/en/bac-cau', label: 'Học trước: Bắc cầu nghe nói A1 → A2' },
    { href: '/language/en/giao-tiep', label: 'Học song song: Tiếng Anh giao tiếp 30 ngày (A2 → B2)' },
    { href: '/language/en/kiem-tra-noi', label: 'Kiểm tra nói A2, B1, B2 (tự thu âm, tự chấm)' },
    { href: '/language/en/qna', label: 'Hỏi đáp: 160 câu trả lời ngắn và đầy đủ' },
    { href: '/language/en/lenh-hop', label: 'Học song song: Ra lệnh cho trợ lý và họp bằng tiếng Anh (8 ngày)' },
  ],
  videos: VIDEO_BAI_VL,
  days: DAYS,
  manifest: MANIFEST,
  loadDay: loadNgay,
  kindLabel: { listening: 'Nghe', conversation: 'Nói theo', speaking: 'Quay', homework: 'Kiểm nhanh', review: 'Kiểm tra' },
  kindEn: {
    intro: 'Start Here', listening: 'Listening', conversation: 'Repeat & Swap', speaking: 'Record It',
    homework: 'Quick Check', review: 'Checkpoint Test',
  },
  kindHue: {},
  voice: 'us-nu',
  tutor: { name: 'Gia sư tiếng Anh', mon: 'ielts' },
  planContext: 'Trang kế hoạch khoá Quay vlog và dạy khoá bằng tiếng Anh (A2 → B1): 12 ngày, 55–60 phút/ngày, ba chặng vlog, bài dạy, lớp học. Mỗi ngày: nghe cảnh, nói theo cụm và thay từ, trả lời câu bất ngờ, quay một đoạn, kiểm nhanh. Kiểm tra chặng ở Ngày 4, 8, 12.',
});
