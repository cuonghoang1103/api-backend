/**
 * Khoá TIẾNG ANH TỪ SỐ 0 — "Nền tảng A0" (28 ngày, 30–45 phút/ngày). Hạ tầng dựng 01/12/2026.
 *
 * Cửa vào cho người chưa biết gì: đứng TRƯỚC IELTS Tập 1, Tiếng Anh giao tiếp (A2) và Technical English at Work.
 * Ưu tiên NÓI được + phát âm đúng + tự giới thiệu / phỏng vấn thực tập IT. Kế hoạch, khung 28 ngày, quy trình soạn:
 * `docs/en-nen-tang-a0.md` (nguồn sự thật — tệp này chỉ là mục lục + cấu hình).
 *
 * Khuôn ngày: **vocab** "Âm & từ" (giảng một nhóm âm + từ vựng + khối `phatam`) · **conversation** "Mẫu câu & hội thoại"
 * (patterns, dialogue, listen, mcq, build, dịch) · **speaking** "Nói" (khối `speak` chấm theo mức A0 — `muc: 'a0'`) ·
 * **homework** (≥ 25 câu, ≥ 1/3 ôn ngày trước). Ngày 7 / 14 / 21 / 28: bài 4 là **review** (kiểm tra chặng) thay homework.
 *
 * TÁCH khỏi các khoá khác (cùng bộ khung `components/sach-hoc`):
 *   - `stage: 'nentang1'`, `storageKey: 'en-nen-tang'` — tiến độ riêng. Đổi là MẤT tiến độ người học.
 *     Máy chủ chỉ nhận stage có trong `CAC_SACH` (src/services/ielts/ielts.service.ts).
 *   - id bài / bài tập: `a0dN-…`. `npm run course:manifest` chặn id sai tiền tố.
 *   - App CT Language đọc JSON tĩnh `/sach-hoc/en-nen-tang/` (frontend/scripts/sach-hoc-xuat.mts).
 */

import { loadNgay } from './ngay';
import { MANIFEST } from './ngay/manifest';
import { VIDEO_BAI_A0 } from './videos';

import { defineCourse } from '@/components/sach-hoc/course';
import type { Lesson, Day } from '@/components/sach-hoc/types';

export type { Ex, Block, Voice, Role, Kind, Lesson, Day } from '@/components/sach-hoc/types';

/* ───────────────────────── Bắt đầu ───────────────────────── */

const INTRO: Lesson = {
  id: 'a0-bat-dau',
  kind: 'intro',
  title: 'Bắt đầu: tiếng Anh từ số 0',
  goal: 'Biết khoá này dành cho ai, mỗi ngày học gì, học thế nào để dám nói — và học xong thì sang khoá nào.',
  minutes: 5,
  blocks: [
    {
      t: 'recap',
      title: 'Khoá này dành cho ai',
      items: [
        'Bạn **chưa biết gì** hoặc đã quên hết: chưa đọc được phiên âm, chưa nói được câu nào, **sợ phải mở miệng**. Không sao — khoá bắt đầu từ **tên của 26 chữ cái**.',
        '**28 ngày**, mỗi ngày **30–45 phút**, 4 bài ngắn. Ngày **7, 14, 21, 28** là ngày ôn + **kiểm tra chặng**.',
        'Đích cuối khoá: **tự giới thiệu 1,5–2 phút** kiểu phỏng vấn thực tập IT, trả lời 10 câu hỏi phỏng vấn cơ bản, phát âm rõ các âm người Việt hay sai, nghe hiểu hội thoại chậm.',
        'Học xong: sang **IELTS Tập 1** (thi), **Tiếng Anh giao tiếp** (nói chuyện) hoặc **Technical English at Work** (đi làm IT).',
      ],
    },
    { t: 'h', text: 'Mỗi ngày học gì?' },
    {
      t: 'table',
      head: ['Bài', 'Bạn làm gì', 'Phút'],
      rows: [
        ['1 · Âm & từ', 'Học **một nhóm âm** (cách đặt lưỡi, môi, lỗi người Việt hay mắc) + 12–18 từ có phiên âm và âm thanh, rồi **đọc cho máy chấm** từng âm', '12–15'],
        ['2 · Mẫu câu & hội thoại', 'Mẫu câu nói được ngay, một chút ngữ pháp giảng bằng tiếng Việt, hội thoại ở trường/công ty, bài nghe, ghép câu, dịch', '12–15'],
        ['3 · Nói', 'Nghe câu hỏi → **ghi âm câu trả lời** → AI nhận xét (khen chỗ làm được, sửa 1–2 lỗi, đưa câu mẫu)', '6–8'],
        ['4 · Bài tập', '≥ 25 câu có đáp án: điền từ, trắc nghiệm, nghe chép, dịch — một phần ba là ôn ngày trước', '7–10'],
      ],
    },
    {
      t: 'note',
      title: 'Mẹo học không nản',
      items: [
        '**Đọc to mọi từ, mọi câu** — đọc thầm không làm miệng quen. Bấm 🔊 nghe trước, nói theo 3 lần.',
        'Phiên âm trong dấu **/…/** (IPA) cho biết **cách đọc thật** của từ. Bài 1 Ngày 1 giảng cách đọc; mỗi ngày học thêm vài âm.',
        'Nói sai là bình thường. Máy chấm phát âm tô **xanh / vàng / đỏ** từng âm — sửa dần chỗ đỏ, không cần hoàn hảo.',
        'Mỗi ngày một bài, **đừng học dồn**. Bỏ lỡ một ngày thì quay lại học tiếp, đừng làm bù hai ngày một lúc.',
        'Không hiểu chỗ nào: bôi đen đoạn đó rồi hỏi **Gia sư** ở góc màn hình — gia sư giảng bằng tiếng Việt.',
      ],
    },
  ],
};

/* ─────────────── Mục lục 28 ngày (docs/en-nen-tang-a0.md mục 3) ─────────────── */

type Stub = [Lesson['kind'], string];

const stub = (n: number, i: number, [kind, title]: Stub): Lesson => ({
  id: `a0d${n}-${i}`,
  kind,
  title,
  goal: '',
  minutes: 12,
});

/** Mỗi ngày: âm & từ · mẫu câu & hội thoại · nói. Bài tập / Kiểm tra chặng tự thêm ở `DAYS`. */
const MUC_LUC: Stub[][] = [
  /* Chặng 1 — Dám mở miệng: nói 30 giây về mình */
  /* 1 */ [['vocab', 'Bảng chữ cái & phiên âm IPA'], ['conversation', 'Hello! Chào hỏi, nói tên & đánh vần'], ['speaking', 'Chào, nói tên, đánh vần tên']],
  /* 2 */ [['vocab', 'Số 0–20 & âm cuối'], ['conversation', 'Tuổi & số điện thoại'], ['speaking', 'Nói tuổi, đọc số điện thoại']],
  /* 3 */ [['vocab', 'Hai âm TH /θ/ – /ð/'], ['conversation', 'Bạn đến từ đâu? — động từ to be'], ['speaking', 'Giới thiệu quê và nơi đang sống']],
  /* 4 */ [['vocab', 'Âm /s/ – /ʃ/'], ['conversation', 'Tôi là sinh viên IT — a / an & nghề'], ['speaking', 'Học gì, ở đâu, muốn làm gì']],
  /* 5 */ [['vocab', 'Âm /ɪ/ – /iː/'], ['conversation', 'Gia đình — my / his / her & have / has'], ['speaking', 'Giới thiệu gia đình']],
  /* 6 */ [['vocab', 'Âm /r/ – /l/ & đuôi -s'], ['conversation', 'Sở thích — I like / Do you like…?'], ['speaking', 'Ba sở thích và lý do']],
  /* 7 */ [['vocab', 'Ôn âm & từ chặng 1'], ['conversation', 'Ghép bài tự giới thiệu 30 giây'], ['speaking', 'Introduce yourself — 30 giây']],
  /* Chặng 2 — Một ngày của tôi & hỏi–đáp */
  /* 8 */ [['vocab', 'Số tới 100 — 13 hay 30?'], ['conversation', 'Giờ, thứ, tháng & lịch hẹn'], ['speaking', 'Lịch học, lịch làm tuần này']],
  /* 9 */ [['vocab', 'Đuôi -s/-es của động từ'], ['conversation', 'Thói quen hằng ngày — he / she + V-s'], ['speaking', 'My day — 45 giây']],
  /* 10 */ [['vocab', 'Ngữ điệu câu hỏi'], ['conversation', 'Hỏi & trả lời — do / does, Wh-'], ['speaking', 'Hỏi lại bạn 5 câu']],
  /* 11 */ [['vocab', 'Âm /æ/ – /e/'], ['conversation', 'Văn phòng & máy tính — this / that, there is / are'], ['speaking', 'Tả chỗ học, chỗ làm']],
  /* 12 */ [['vocab', 'Âm /v/ – /w/ – /f/'], ['conversation', 'Ở đâu? — giới từ nơi chốn & chỉ đường'], ['speaking', 'Chỉ đường tới phòng họp']],
  /* 13 */ [['vocab', 'Nối âm'], ['conversation', 'Ăn uống & mua đồ — can / could, would like'], ['speaking', 'Gọi món ở canteen']],
  /* 14 */ [['vocab', 'Ôn âm & từ chặng 2'], ['conversation', 'Ghép bài "My day" 1 phút'], ['speaking', 'My day — 1 phút']],
  /* Chặng 3 — Quá khứ, kế hoạch & việc học IT */
  /* 15 */ [['vocab', 'Âm /ɜː/'], ['conversation', 'Hôm qua & cuối tuần — was / were'], ['speaking', 'Cuối tuần trước']],
  /* 16 */ [['vocab', 'Đuôi -ed: /t/ /d/ /ɪd/'], ['conversation', 'Tôi đã làm gì — quá khứ đơn'], ['speaking', 'Kể một ngày đã qua']],
  /* 17 */ [['vocab', 'Âm yếu /ə/'], ['conversation', 'Kế hoạch — be going to, want to, would like to'], ['speaking', 'Kế hoạch kỳ tới']],
  /* 18 */ [['vocab', 'Trọng âm từ IT'], ['conversation', 'Kỹ năng — can / can\'t'], ['speaking', 'Năm kỹ năng của tôi']],
  /* 19 */ [['vocab', 'Trọng âm từ dài'], ['conversation', 'Điểm mạnh, điểm yếu — because / so / but'], ['speaking', 'Hai điểm mạnh, một điểm yếu']],
  /* 20 */ [['vocab', 'Ngữ điệu lịch sự'], ['conversation', 'Câu "sống sót" khi không hiểu'], ['speaking', 'Khi nghe không kịp']],
  /* 21 */ [['vocab', 'Ôn âm & từ chặng 3'], ['conversation', 'Ghép bài "My IT studies" 1,5 phút'], ['speaking', 'My IT studies — 1,5 phút']],
  /* Chặng 4 — Phỏng vấn & nơi làm việc */
  /* 22 */ [['vocab', 'Ngắt cụm & nhấn từ khoá'], ['conversation', '"Tell me about yourself"'], ['speaking', 'Tự giới thiệu 60–90 giây']],
  /* 23 */ [['vocab', 'Ôn -ed & trọng âm từ IT'], ['conversation', 'Kể về một dự án'], ['speaking', 'Kể dự án môn học']],
  /* 24 */ [['vocab', 'Ngữ điệu xuống = tự tin'], ['conversation', 'Câu hỏi phỏng vấn thường gặp'], ['speaking', 'Trả lời 5 câu phỏng vấn']],
  /* 25 */ [['vocab', 'Câu hỏi lịch sự'], ['conversation', 'Hỏi lại nhà tuyển dụng & email ngắn'], ['speaking', 'Hai câu hỏi cho nhà tuyển dụng']],
  /* 26 */ [['vocab', 'Nối âm & rút gọn'], ['conversation', 'Daily stand-up'], ['speaking', 'Stand-up 30 giây']],
  /* 27 */ [['vocab', 'Ngữ điệu thái độ'], ['conversation', 'Họp & nhắn tin công việc'], ['speaking', 'Xin làm rõ yêu cầu']],
  /* 28 */ [['vocab', 'Tổng ôn 18 nhóm âm'], ['conversation', 'Ghép bài phỏng vấn đầy đủ'], ['speaking', 'Phỏng vấn thử 5 phút']],
];

/** Ngày có bài kiểm tra chặng (`kind: 'review'`, id `a0dN-kiem-tra`) — thay cho bài tập của ngày đó. */
export const CHANG_A0: Record<number, string> = { 7: 'Ngày 1–6', 14: 'Ngày 8–13', 21: 'Ngày 15–20', 28: 'cả khoá' };

const khungNgay = (n: number, ba: Stub[]): Lesson[] => [
  ...ba,
  (CHANG_A0[n] ? ['review', `Kiểm tra chặng (${CHANG_A0[n]})`] : ['homework', `Bài tập Ngày ${n}`]) as Stub,
].map((s, j) => stub(n, j + 1, s));

export const DAYS: Day[] = MUC_LUC.map((ba, i) => ({ n: i + 1, lessons: MANIFEST[i + 1]?.lessons ?? khungNgay(i + 1, ba) }));

/** Tra cứu toàn bộ từ vựng / mẫu câu của khoá — khối `vocabAll` tự đọc từ mục lục. */
const TRA_TU_VUNG_A0: Lesson = {
  id: 'a0-tra-tu-vung',
  kind: 'vocab',
  title: 'Tra cứu: từ vựng & phiên âm của khoá',
  goal: 'Tìm nhanh mọi từ đã học (gõ tiếng Anh hoặc tiếng Việt), lọc theo ngày, che nghĩa để tự kiểm tra, bấm 🔊 để nghe lại.',
  minutes: 10,
  blocks: [
    {
      t: 'recap',
      title: 'Ôn từ mỗi ngày 10 phút',
      items: [
        'Chọn **ngày vừa học** → **Che nghĩa** → nhìn từ tiếng Anh, đọc to rồi nói nghĩa.',
        'Đổi sang **Che từ**: nhìn nghĩa, **nói ra từ tiếng Anh** — nhìn phiên âm để kiểm cách đọc.',
      ],
    },
    { t: 'vocabAll' },
  ],
};

export { INTRO };

export const NEN_TANG = defineCourse({
  // ⚠️ Máy chủ chỉ nhận stage có trong `CAC_SACH` (src/services/ielts/ielts.service.ts) — 'nentang1' thêm 01/12/2026.
  stage: 'nentang1',
  storageKey: 'en-nen-tang',
  title: 'Tiếng Anh từ số 0 · Nền tảng A0',
  backHref: '/language/en',
  ngonNgu: 'en',
  unit: 'Ngày',
  badgeWord: 'Day',
  intro: INTRO,
  extras: [TRA_TU_VUNG_A0],
  links: [
    { href: '/language/en/bac-cau', label: '🌉 Học tiếp: Bắc cầu nghe nói A1 → A2 (đang có Ngày 1–15, soạn tiếp) →' },
    { href: '/language/en/ielts', label: '📘 Học xong: IELTS Tập 1 (mất gốc → band 4.0) →' },
    { href: '/language/en/giao-tiep', label: '💬 Học xong: Tiếng Anh giao tiếp 30 ngày (A2 → B2) →' },
    { href: '/language/en/cau-nen', label: '🔁 1000 câu nền — dịch 2 chiều, ôn lặp' },
    { href: '/language/en/nhan-xet-tuan', label: '📊 Nhận xét tuần của CuongMini' },
    { href: '/courses/tieng-anh-ky-thuat-di-lam', label: '💼 Technical English at Work — tiếng Anh khi đi làm IT' },
  ],
  videos: VIDEO_BAI_A0,
  days: DAYS,
  manifest: MANIFEST,
  loadDay: loadNgay,
  kindLabel: { vocab: 'Âm & từ', conversation: 'Mẫu câu & hội thoại', review: 'Kiểm tra' },
  kindEn: {
    intro: 'Start Here', vocab: 'Sounds & Words', conversation: 'Phrases & Dialogue', speaking: 'Speaking',
    homework: 'Homework', review: 'Checkpoint Test',
  },
  kindHue: {},
  voice: 'uk-nu',
  tutor: { name: 'Gia sư tiếng Anh', mon: 'ielts' },
  planContext: 'Trang kế hoạch học Tiếng Anh từ số 0 (Nền tảng A0): 28 ngày, 30–45 phút/ngày; mỗi ngày một nhóm âm + từ vựng có phiên âm, mẫu câu & hội thoại, luyện nói ghi âm, bài tập; kiểm tra chặng Ngày 7/14/21/28. Bốn chặng: dám mở miệng · một ngày của tôi · quá khứ, kế hoạch & việc học IT · phỏng vấn & nơi làm việc. Người học bắt đầu từ con số 0, rất sợ nói — giảng bằng tiếng Việt, câu ngắn, khích lệ.',
});
