/**
 * Khoá RA LỆNH CHO TRỢ LÝ MÁY TÍNH VÀ HỌP BẰNG TIẾNG ANH, A2 → B1 (8 ngày, 55–60 phút/ngày). Dựng 29/12/2026.
 *
 * Ngày 1–4: ra lệnh rõ bằng giọng nói. Ngày 5–8: họp ngắn. Trợ lý trong bài luôn gọi chung là "your assistant", không nhắc sản phẩm nào.
 * Khoá IT "Technical English at Work" chương 6 dạy standup, demo, họp khách ở dạng bài đọc và bài mẫu; khoá này luyện NÓI có máy chấm,
 * câu ngắn hơn, và không dạy lại mic, chia sẻ màn hình (Giao tiếp Ngày 17) hay làm mẫu (Quay vlog Ngày 8).
 *
 * Khuôn ngày: **listening** · **conversation** · **speaking** · **homework**; Ngày 4 / 8: bài 4 là **review** (kiểm tra chặng).
 *
 * CHƯA MỞ LỐI VÀO: chưa có link ở trang chính, doNghe.ts hay lib/mucTieuNgonNgu.ts cho tới khi đủ 8 ngày. Thêm ngày: tạo ngay/ngayN.ts,
 * thêm `case` ở ngay/index.ts, thêm tên ở tenEn.ts, chạy `npm run course:manifest -- --chi=lenh-hop`.
 *
 * TÁCH khỏi các khoá khác (cùng bộ khung `components/sach-hoc`):
 *   - `stage: 'lenhhop1'`, `storageKey: 'en-lenh-hop'`. Đổi là MẤT tiến độ người học. Máy chủ chỉ nhận stage có trong `CAC_SACH`.
 *   - id bài / bài tập: `lhdN-…`. `npm run course:manifest` chặn id sai tiền tố.
 */

import { loadNgay } from './ngay';
import { MANIFEST } from './ngay/manifest';
import { VIDEO_BAI_LH } from './videos';

import { defineCourse } from '@/components/sach-hoc/course';
import type { Lesson, Day } from '@/components/sach-hoc/types';

export type { Ex, Block, Voice, Role, Kind, Lesson, Day } from '@/components/sach-hoc/types';

const INTRO: Lesson = {
  id: 'lh-bat-dau',
  kind: 'intro',
  title: 'Bắt đầu: rõ với máy, lịch sự với người',
  goal: 'Biết khoá này dành cho ai, 8 ngày đi qua những gì và luyện thế nào khi máy bạn chưa có trợ lý giọng nói.',
  minutes: 5,
  blocks: [
    {
      t: 'recap',
      title: 'Khoá này dành cho ai',
      items: [
        'Bạn **nói được câu ngắn** và đi làm có dùng tiếng Anh: nói với máy, nói với đồng nghiệp.',
        'Chưa nói được câu ngắn thì học **Bắc cầu nghe nói A1 → A2** trước.',
        'Khoá có **8 ngày**, mỗi ngày **55–60 phút**: bốn ngày **ra lệnh cho trợ lý**, bốn ngày **họp ngắn**.',
        'Hai nửa cùng luyện một thứ: **nói đủ, nói rõ, kiểm lại**. Khác nhau ở độ lịch sự.',
      ],
    },
    { t: 'h', text: 'Mỗi ngày học gì?' },
    {
      t: 'table',
      head: ['Bài', 'Bạn làm gì', 'Phút'],
      rows: [
        ['1. Nghe', 'Nghe một cảnh ra lệnh hoặc một đoạn họp, chậm rồi thường, trả lời, chép bốn câu', '13'],
        ['2. Nói theo và thay từ', 'Nói đè theo 12 cụm câu, máy chấm phát âm, thay việc của bạn vào mẫu', '16'],
        ['3. Trả lời và tự nói', 'Năm câu bất ngờ, rồi nói trọn một việc của ngày', '15'],
        ['4. Kiểm nhanh', 'Khoảng 20 câu có ôn ngày trước. Ngày 4 và 8 là kiểm tra chặng 30 câu', '10–15'],
      ],
    },
    {
      t: 'note',
      title: 'Luyện thế nào',
      items: [
        '**Máy có trợ lý giọng nói**: đổi ngôn ngữ của nó sang tiếng Anh rồi thử thật. Mỗi trợ lý làm được những việc khác nhau, câu nào không chạy thì đổi cách nói.',
        '**Máy chưa có**: ghi âm lại rồi nghe xem người lạ có làm theo được không. Vẫn luyện đủ.',
        '**Phần họp**: nói to một mình cũng được. Có bạn học cùng thì thay vai.',
        'Đừng đọc **mật khẩu, mã xác nhận, dữ liệu khách hàng** cho trợ lý. Công ty có quy định riêng thì theo quy định đó.',
      ],
    },
  ],
};

type Stub = [Lesson['kind'], string];

const stub = (n: number, i: number, [kind, title]: Stub): Lesson => ({ id: `lhd${n}-${i}`, kind, title, goal: '', minutes: 14 });

/** [chủ đề, bài nói]. Ngày đã soạn lấy tên thật trong tệp ngày; bảng này dùng cho ngày chưa có tệp. */
const MUC_LUC: [chuDe: string, noi: string][] = [
  /* Chặng 1: ra lệnh cho trợ lý */
  /* 1 */ ['Mở, tìm, đọc', 'Sáu lệnh trong 45 giây'],
  /* 2 */ ['Sửa đúng chỗ', 'Sửa một email bằng miệng'],
  /* 3 */ ['Dừng, làm lại, hỏi tiến độ', 'Giao một việc dài'],
  /* 4 */ ['Nói lại khi máy hiểu sai', 'Giao trọn một việc 60 giây'],
  /* Chặng 2: họp ngắn */
  /* 5 */ ['Báo việc đã làm và đang vướng', 'Cập nhật 45 giây'],
  /* 6 */ ['Hỏi lại khi chưa hiểu', 'Hỏi tới khi rõ'],
  /* 7 */ ['Nêu ý kiến và từ chối lịch sự', 'Từ chối kèm phương án khác'],
  /* 8 */ ['Chốt việc và hạn', 'Chốt cuộc họp 60 giây'],
];

/** Ngày có bài kiểm tra chặng (`kind: 'review'`, id `lhdN-kiem-tra`), thay cho kiểm nhanh. */
const CHANG_LH: Record<number, string> = { 4: 'Ngày 1–4', 8: 'Ngày 5–8' };

const khungNgay = (n: number, [chuDe, noi]: [string, string]): Lesson[] =>
  ([
    ['listening', `Nghe: ${chuDe}`],
    ['conversation', `Nói theo & thay từ: ${chuDe}`],
    ['speaking', `Tự nói: ${noi}`],
    CHANG_LH[n] ? ['review', `Kiểm tra chặng (${CHANG_LH[n]})`] : ['homework', `Kiểm nhanh Ngày ${n}`],
  ] as Stub[]).map((s, j) => stub(n, j + 1, s));

export const DAYS: Day[] = MUC_LUC.map((d, i) => ({ n: i + 1, lessons: MANIFEST[i + 1]?.lessons ?? khungNgay(i + 1, d) }));

/** Tra cứu mọi cụm câu của khoá. Khối `vocabAll` tự đọc từ mục lục. */
const TRA_CUM_CAU: Lesson = {
  id: 'lh-tra-cum-cau',
  kind: 'vocab',
  title: 'Tra cứu: cụm câu của khoá',
  goal: 'Tìm lại mọi cụm câu đã học, lọc theo ngày, che nghĩa để tự kiểm tra, bấm loa để nghe.',
  minutes: 10,
  blocks: [
    { t: 'recap', title: 'Trước khi vào họp', items: ['Lọc **đúng ngày bạn cần**, bấm **Che từ**, nhìn nghĩa rồi **nói to** cụm tiếng Anh. Nói xong mới mở ra so.'] },
    { t: 'vocabAll' },
  ],
};

export { INTRO };

export const LENH_HOP = defineCourse({
  // Máy chủ chỉ nhận stage có trong `CAC_SACH` (src/services/ielts/ielts.service.ts): 'lenhhop1' thêm 29/12/2026.
  stage: 'lenhhop1',
  storageKey: 'en-lenh-hop',
  title: 'Ra lệnh cho trợ lý và họp bằng tiếng Anh',
  backHref: '/language/en',
  ngonNgu: 'en',
  unit: 'Ngày',
  badgeWord: 'Day',
  intro: INTRO,
  extras: [TRA_CUM_CAU],
  links: [
    { href: '/language/en/bac-cau', label: 'Học trước: Bắc cầu nghe nói A1 → A2' },
    { href: '/language/en/vlog', label: 'Học song song: Quay vlog và dạy khoá bằng tiếng Anh (12 ngày)' },
    { href: '/courses/tieng-anh-ky-thuat-di-lam', label: 'Đọc thêm: Tiếng Anh kỹ thuật khi đi làm (ticket, email, họp khách)' },
  ],
  videos: VIDEO_BAI_LH,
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
  planContext: 'Trang kế hoạch khoá Ra lệnh cho trợ lý máy tính và họp bằng tiếng Anh (A2 → B1): 8 ngày, 55–60 phút/ngày. Ngày 1–4 ra lệnh bằng giọng nói, Ngày 5–8 họp ngắn. Mỗi ngày: nghe cảnh, nói theo cụm và thay từ, trả lời câu bất ngờ, tự nói một việc, kiểm nhanh. Kiểm tra chặng ở Ngày 4 và 8.',
});
