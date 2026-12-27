'use client';

/**
 * Chữ giao diện của gia sư CuongMini (mục cuối bài, khung trong robot, câu hỏi thường gặp, ô soạn) — VI / EN.
 *
 * CT Design v1 giai đoạn 8 (07/12/2026): trước đây mọi chữ ở đây viết cứng tiếng Việt nên giao diện EN vẫn hiện
 * "Nâng cấp Pro để hỏi AI", "Câu hỏi thường gặp"… Bản tiếng Việt giữ NGUYÊN từng chữ cũ.
 *
 * Ngôn ngữ: trong `LocaleProvider` (web) theo ngữ cảnh; ngoài provider (màn môn học của app desktop dựng lại các
 * component này) thì mặc định TIẾNG VIỆT, chỉ đổi khi người dùng đã chọn English (cookie / localStorage `locale=en`) —
 * cùng luật với `sach-hoc/goi/chu.ts`, để app desktop không tự nhiên chuyển sang tiếng Anh.
 *
 * Câu trả lời của AI KHÔNG đi qua đây (gia sư đáp theo tiếng của câu hỏi; có nút "Bản tiếng Anh").
 */
import { useContext, useEffect, useState } from 'react';
import { LocaleContext } from '@/context/LocaleContext';
import { HOI_TIEP } from '@/lib/mucLucVideo';

const vi = {
  // CourseTutor (mục cuối bài)
  tieuDe: 'Hỏi CuongMini',
  tieuDeQuiz: 'Hỏi CuongMini về câu trong đề',
  phuQuiz: 'Gia sư đã biết đề — chọn câu bạn thấy khó',
  phu: (ten: string) => `Gia sư riêng cho “${ten}”`,
  khoaHoc: 'khoá học',
  daNgheVideo: '🎬 Đã nghe video',
  daNgheVideoTitle: 'Gia sư đã đọc lời giảng của video đang phát',
  daNgheVideoTitleRobot: 'Gia sư đã đọc lời giảng của video đang phát — hỏi về bất kỳ phút nào',
  gioiThieuQuiz1: 'Chọn câu bạn thấy khó bên dưới (hoặc gõ thẳng “câu 3 …”) rồi trình bày chỗ chưa hiểu — gia sư sẽ giảng vì sao đúng, khỏi cần chép lại đề.',
  gioiThieu: 'Hỏi bất cứ điều gì về bài này — chỗ chưa hiểu, kiến thức nền, xin bài tập, dán bài nhờ chữa.',
  bam: ' Bấm ',
  hoiPhanNay: 'Hỏi phần này',
  oMucLucVideo: ' ở mục lục dưới video để hỏi đúng một đoạn.',
  phimTat: 'Phím tắt: ',
  moGiaSu: ' mở gia sư',
  hoiDoanDangXemPhim: ' hỏi đoạn đang xem',
  dangNhapDeDung: 'Đăng nhập để dùng gia sư AI',
  nangCapDeHoi: 'Nâng cấp Pro để hỏi AI',
  cau: (n: number) => `Câu ${n}`,
  cauChuaHieu: (n: number) => `Câu ${n}: mình chưa hiểu `,
  goiYQuiz: 'Ví dụ: câu 3 vì sao đáp án là B…',
  quanh: (m: string) => `Quanh ${m}`,
  goiY: {
    start: 'Bài này học gì? Tôi nên bắt đầu từ đâu?',
    exercises: 'Cho tôi 3 bài tập luyện + đáp án để tự kiểm tra.',
    prereq: 'Kiến thức nền nào cần có trước khi học bài này?',
    hard: 'Giảng lại phần khó nhất của bài một cách dễ hiểu.',
  } as Record<string, string>,

  // Câu hỏi thường gặp
  faq: 'Câu hỏi thường gặp',
  faqTitle: 'Câu hỏi mọi người đã hỏi ở bài này, kèm câu trả lời của AI',
  faqTitleRobot: 'Câu hỏi thường gặp của bài này',
  dangTai: 'Đang tải…',
  faqRong: 'Chưa ai hỏi gì ở bài này. Câu bạn hỏi sẽ được lưu lại đây cho người sau.',
  bamXemTraLoi: ' · bấm để xem câu trả lời',
  bamXem: ' · bấm để xem',
  xoaCau: 'Xoá câu hỏi này',
  hoiTiep: 'Hỏi tiếp từ câu này',
  xemCuHon: 'Xem thêm câu cũ hơn',
  ngay: 'vi-VN',

  // Chọn slide
  hoiTheoSlide: 'Hỏi theo slide',
  hoiTheoSlideTitle: 'Chọn một slide để gia sư giảng kỹ — không cần chụp màn hình',
  khongTieuDe: '(không có tiêu đề)',
  hoiSlideNay: '💬 Hỏi slide này',
  hoiSlideNayTitle: (so: number, ten?: string) => `Hỏi CuongMini về slide ${so}${ten ? ` — ${ten}` : ''}`,

  // Ô soạn
  goiYDoan: 'Hỏi về đoạn này…',
  goiYSlide: 'Hỏi về slide này…',
  goiYBai: 'Hỏi về bài này…',
  boAnh: 'Bỏ ảnh',
  kemAnhTitle: 'Gửi kèm ảnh (hoặc dán thẳng bằng Ctrl+V)',
  kemAnh: 'Gửi kèm ảnh',
  oCauHoi: 'Câu hỏi cho gia sư',
  guiCauHoi: 'Gửi câu hỏi',
  tenSlide: (so: number, tong: number | undefined, bo: string, ten?: string) =>
    `slide ${so}${tong ? `/${tong}` : ''} của bộ ${bo}${ten ? ` (“${ten}”)` : ''}`,
  chipSlide: { giang: 'Giảng kỹ slide này', viDu: 'Ví dụ đời thường', tomTat: 'Tóm tắt slide này', do: 'Đố mình 3 câu', tu: 'Từ tiếng Anh trên slide' },
  cauViDu: (ten: string) => `Cho mình một ví dụ đời thường để hiểu ${ten}.`,
  cauTomTat: (ten: string) => `Tóm tắt ${ten} thành 3 ý chính, kèm thuật ngữ cần nhớ.`,
  cauDo: (ten: string) => `Đố mình 3 câu về ${ten} (đáp án để ở cuối, sau dòng "Đáp án").`,
  cauTu: (ten: string) => `Mình chưa hiểu các từ tiếng Anh trên ${ten}. Lập bảng: từ hoặc cụm từ | nghĩa trong ngữ cảnh này | một câu ví dụ tiếng Anh ngắn kèm dịch. Sau đó nói lại cả slide bằng tiếng Việt thật dễ hiểu.`,

  // Tin nhắn
  doanVideo: 'Đoạn video',
  boNguCanh: 'Bỏ ngữ cảnh này',
  chepTitle: 'Chép câu trả lời',
  daChep: 'Đã chép',
  chep: 'Chép',
  dangSoan: 'CuongMini đang soạn…',
  dangChoCauTruoc: 'Đang chờ câu trước trả lời xong…',
  huyCauHoi: 'Huỷ câu này',
  coSan: '⚡ Trả lời có sẵn',
  banTiengAnh: 'Bản tiếng Anh',
  hoiLaiMoi: 'Hỏi lại mới',
  /** Gợi ý hỏi tiếp dưới câu trả lời cuối. */
  hoiTiepGoiY: HOI_TIEP,

  // Khung trong robot
  baiDangHoc: 'bài đang học',
  giaSuBaiHoc: 'Gia sư bài học',
  dangSoanTraLoi: 'Đang soạn câu trả lời…',
  robotHoiVe: 'Robot đang hỏi về',
  cauDangLuyen: (a: number, b: number) => `Câu đang luyện · ${a}/${b}`,
  baiHoc: 'Bài học',
  dangNhapDeHoiBai: 'Đăng nhập để hỏi CuongMini về bài này.',
  dangNhap: 'Đăng nhập',
  laTinhNangPro: 'Gia sư riêng từng bài là tính năng Pro.',
  nangCapPro: 'Nâng cấp Pro',
  chao1: 'Chào bạn! Mình là ',
  chao2: ', gia sư của bài này. Mình đã đọc nội dung bài',
  chaoVideo1: ' và ',
  chaoVideo2: 'nghe hết lời giảng trong video',
  chaoVideo3: ' (có mốc thời gian)',
  chao3: ' — hỏi chỗ chưa hiểu, xin ví dụ, nhờ chữa bài, hoặc bấm một gợi ý bên dưới.',
  videoDangHoc: 'Video đang học',
  hoiDoanDangXem: 'Hỏi đoạn đang xem (±30 giây)',
  tomTatVideo: 'Tóm tắt video theo từng phần',
  slideCuaBai: 'Slide của bài',
  goiYNhom: 'Gợi ý',
  meo1: 'Enter để gửi · Shift+Enter xuống dòng · phím ',
  meo2: ' mở gia sư, ',
  meo3: ' hỏi đoạn đang xem',
};

export type ChuGiaSu = typeof vi;

const en: ChuGiaSu = {
  tieuDe: 'Ask CuongMini',
  tieuDeQuiz: 'Ask CuongMini about a question',
  phuQuiz: 'The tutor knows the questions — pick the one you find hard',
  phu: (ten) => `Your personal tutor for “${ten}”`,
  khoaHoc: 'this course',
  daNgheVideo: '🎬 Watched the video',
  daNgheVideoTitle: 'The tutor has read the transcript of the video on this page',
  daNgheVideoTitleRobot: 'The tutor has read the transcript of the video on this page — ask about any minute',
  gioiThieuQuiz1: 'Pick a question you find hard below (or type “question 3 …”) and say what is unclear — the tutor explains why the answer is right, no need to copy the question.',
  gioiThieu: 'Ask anything about this lesson — what is unclear, background knowledge, practice exercises, or paste your work for feedback.',
  bam: ' Press ',
  hoiPhanNay: 'Ask about this part',
  oMucLucVideo: ' in the chapter list under the video to ask about one section.',
  phimTat: 'Shortcuts: ',
  moGiaSu: ' opens the tutor',
  hoiDoanDangXemPhim: ' asks about the part you are watching',
  dangNhapDeDung: 'Sign in to use the AI tutor',
  nangCapDeHoi: 'Upgrade to Pro to ask the AI',
  cau: (n) => `Q${n}`,
  cauChuaHieu: (n) => `Question ${n}: I don't understand `,
  goiYQuiz: 'E.g. question 3 — why is the answer B…',
  quanh: (m) => `Around ${m}`,
  goiY: {
    start: 'What does this lesson cover? Where should I start?',
    exercises: 'Give me 3 practice exercises with answers to check myself.',
    prereq: 'What background knowledge do I need before this lesson?',
    hard: 'Re-explain the hardest part of this lesson in simple terms.',
  },

  faq: 'Frequently asked',
  faqTitle: 'Questions other learners asked in this lesson, with the AI answers',
  faqTitleRobot: 'Frequently asked questions for this lesson',
  dangTai: 'Loading…',
  faqRong: 'Nobody has asked anything here yet. Your question will be saved here for the next learner.',
  bamXemTraLoi: ' · tap to see the answer',
  bamXem: ' · tap to view',
  xoaCau: 'Delete this question',
  hoiTiep: 'Follow up on this question',
  xemCuHon: 'Show older questions',
  ngay: 'en-GB',

  hoiTheoSlide: 'Ask about a slide',
  hoiTheoSlideTitle: 'Pick a slide for the tutor to explain in depth — no screenshot needed',
  hoiSlideNay: '💬 Ask about this slide',
  hoiSlideNayTitle: (so: number, ten?: string) => `Ask CuongMini about slide ${so}${ten ? ` — ${ten}` : ''}`,
  khongTieuDe: '(untitled)',

  goiYDoan: 'Ask about this part…',
  goiYSlide: 'Ask about this slide…',
  goiYBai: 'Ask about this lesson…',
  boAnh: 'Remove image',
  kemAnhTitle: 'Attach an image (or paste it with Ctrl+V)',
  kemAnh: 'Attach an image',
  oCauHoi: 'Question for the tutor',
  guiCauHoi: 'Send question',
  tenSlide: (so, tong, bo, ten) => `slide ${so}${tong ? `/${tong}` : ''} of deck ${bo}${ten ? ` (“${ten}”)` : ''}`,
  chipSlide: { giang: 'Explain this slide', viDu: 'Everyday example', tomTat: 'Summarise this slide', do: 'Quiz me (3 questions)', tu: 'Words on this slide' },
  cauViDu: (ten) => `Give me an everyday example to understand ${ten}.`,
  cauTomTat: (ten) => `Summarise ${ten} in 3 key points, with the terms to remember.`,
  cauDo: (ten) => `Quiz me with 3 questions about ${ten} (answers at the end, after a line "Answers").`,
  cauTu: (ten) => `I do not understand the words on ${ten}. Make a table: word or phrase | meaning here, in simple English | a short example sentence. Then explain the whole slide in very simple English.`,

  doanVideo: 'Video segment',
  boNguCanh: 'Remove this context',
  chepTitle: 'Copy the answer',
  daChep: 'Copied',
  chep: 'Copy',
  dangSoan: 'CuongMini is writing…',
  dangChoCauTruoc: 'Waiting for your previous question to finish…',
  huyCauHoi: 'Cancel this question',
  coSan: '⚡ Saved answer',
  banTiengAnh: 'English version',
  hoiLaiMoi: 'Ask again',
  hoiTiepGoiY: [
    { nhan: 'Explain more slowly', cau: 'Explain that again more slowly and simply, as if for a beginner.' },
    { nhan: 'Everyday example', cau: 'Give me an everyday example for that point.' },
    { nhan: 'Summarise this part', cau: 'Summarise that part in 3–5 key points.' },
    { nhan: 'Quiz me (3 questions)', cau: 'Quiz me with 3 short questions about that part (answers at the end, after a line "Answers").' },
  ],

  baiDangHoc: 'the current lesson',
  giaSuBaiHoc: 'Lesson tutor',
  dangSoanTraLoi: 'Writing an answer…',
  robotHoiVe: 'The robot is asking about',
  cauDangLuyen: (a, b) => `Practice question · ${a}/${b}`,
  baiHoc: 'Lesson',
  dangNhapDeHoiBai: 'Sign in to ask CuongMini about this lesson.',
  dangNhap: 'Sign in',
  laTinhNangPro: 'A personal tutor for every lesson is a Pro feature.',
  nangCapPro: 'Upgrade to Pro',
  chao1: 'Hi! I am ',
  chao2: ', the tutor for this lesson. I have read the lesson',
  chaoVideo1: ' and ',
  chaoVideo2: 'listened to the whole video',
  chaoVideo3: ' (with timestamps)',
  chao3: ' — ask what is unclear, ask for examples or feedback on your work, or tap a suggestion below.',
  videoDangHoc: 'Video in this lesson',
  hoiDoanDangXem: 'Ask about the part you are watching (±30 s)',
  tomTatVideo: 'Summarise the video section by section',
  slideCuaBai: 'Lesson slides',
  goiYNhom: 'Suggestions',
  meo1: 'Enter to send · Shift+Enter for a new line · key ',
  meo2: ' opens the tutor, ',
  meo3: ' asks about the part you are watching',
};

export const CHU_GIA_SU = { vi, en };

/** Ngoài LocaleProvider: tiếng Việt trừ khi người dùng đã chọn English. */
function nguoiDungChonEn(): boolean {
  if (typeof document === 'undefined') return false;
  if (/(?:^|;\s*)locale=en\b/.test(document.cookie)) return true;
  try { return localStorage.getItem('locale') === 'en'; } catch { return false; }
}

/** Ngôn ngữ giao diện quanh gia sư — cũng gửi lên máy chủ để biết đáp bằng tiếng gì khi câu hỏi quá ngắn. */
export function useNgonNguGiaSu(): 'vi' | 'en' {
  const ctx = useContext(LocaleContext);
  const [ngoaiEn, datNgoaiEn] = useState(false);
  useEffect(() => { if (!ctx) datNgoaiEn(nguoiDungChonEn()); }, [ctx]);
  const en_ = ctx ? ctx.locale === 'en' : ngoaiEn;
  return en_ ? 'en' : 'vi';
}

export function useChuGiaSu(): ChuGiaSu {
  return CHU_GIA_SU[useNgonNguGiaSu()];
}
