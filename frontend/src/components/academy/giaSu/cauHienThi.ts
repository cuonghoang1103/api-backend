/**
 * Câu do NÚT của giao diện gửi luôn là tiếng Việt, vì máy chủ nhận ra câu mẫu theo đúng từng chữ (`src/services/courseTutor.cauMau.ts`).
 * Người đọc bản tiếng Anh thì thấy bản dịch dưới đây; câu gửi đi và câu lưu lại không đổi. Câu người học tự gõ giữ nguyên.
 */
import { CAU_TOM_TAT_VIDEO, HOI_NHANH_DOAN, HOI_TIEP } from '../../../lib/mucLucVideo';

const NHAN_DOAN: Record<string, string> = { pgt: 'Explain simply', pvd: 'Everyday example', ptt: 'Summarise this part', pdo: 'Quiz me: 3 questions' };
/** Nhãn nút hỏi nhanh trên một đoạn video. */
export const nhanDoanTiengAnh = (kieu: string): string => NHAN_DOAN[kieu] ?? HOI_NHANH_DOAN.find((k) => k.kieu === kieu)?.nhan ?? kieu;

const DOAN = '(\\[[\\d:]+ - [\\d:]+\\](?: “.*”)?)';
const MAU: [RegExp, string][] = [
  [/^Giảng kỹ slide (\d+(?:\/\d+)?) của bộ (.+) trong bài này: ý chính là gì, vì sao nó quan trọng, và một ví dụ dễ hiểu\.$/, 'Explain slide $1 of $2 in this lesson: the main idea, why it matters, and an easy example.'],
  [new RegExp(`^Giải thích chậm và dễ hiểu đoạn ${DOAN} của video: ý chính là gì, vì sao quan trọng\\.$`), 'Explain part $1 of the video slowly and simply: the main idea and why it matters.'],
  [new RegExp(`^Cho mình một ví dụ đời thường để hiểu đoạn ${DOAN} của video\\.$`), 'Give me an everyday example to understand part $1 of the video.'],
  [new RegExp(`^Tóm tắt đoạn ${DOAN} của video thành vài ý chính, kèm thuật ngữ cần nhớ\\.$`), 'Summarise part $1 of the video in a few key points, with the terms to remember.'],
  [new RegExp(`^Đố mình 3 câu về đoạn ${DOAN} của video .*$`), 'Quiz me with 3 questions about part $1 of the video (answers at the end).'],
];
const NGUYEN: Record<string, string> = {
  [CAU_TOM_TAT_VIDEO]: 'Summarise this video by part, with timestamps.',
  'Bài này học gì? Tôi nên bắt đầu từ đâu?': 'What does this lesson cover? Where should I start?',
  'Cho tôi 3 bài tập luyện + đáp án để tự kiểm tra.': 'Give me 3 practice exercises with answers to check myself.',
  'Kiến thức nền nào cần có trước khi học bài này?': 'What background knowledge do I need before this lesson?',
  'Giảng lại phần khó nhất của bài một cách dễ hiểu.': 'Re-explain the hardest part of this lesson in simple terms.',
  'Giải thích giúp mình chỗ trong ảnh này (liên hệ với nội dung bài đang học).': 'Explain what is in this image, in the context of this lesson.',
  'Liệt kê các thuật ngữ chuyên môn xuất hiện trong video, kèm nghĩa tiếng Việt và giải thích ngắn.': 'List the technical terms in this video, with their Vietnamese meaning and a short explanation.',
  'Vẽ sơ đồ mermaid tóm tắt kiến thức chính của video này.': 'Draw a diagram that sums up the main ideas of this video.',
  'Cho ví dụ thực tế dễ hình dung cho kiến thức trong video này.': 'Give an easy real-life example for the ideas in this video.',
  'Đặt 5 câu hỏi kiểm tra xem tôi đã hiểu video chưa (kèm đáp án ở cuối).': 'Ask me 5 questions to check that I understood the video (answers at the end).',
  'Tóm tắt nội dung bài học này.': 'Summarise this lesson.',
  ...Object.fromEntries(HOI_TIEP.map((h, i) => [h.cau, ['Explain that again more slowly and simply, as if for a beginner.', 'Give me an everyday example for that point.', 'Summarise that part in 3–5 key points.', 'Quiz me with 3 short questions about that part (answers at the end).'][i] ?? h.cau])),
};

export function cauHienThi(cau: string, ngon: 'vi' | 'en'): string {
  if (ngon !== 'en') return cau;
  const c = cau.trim(); const n = Object.hasOwn(NGUYEN, c) ? NGUYEN[c] : undefined;
  if (n) return n;
  for (const [re, en] of MAU) if (c.length < 1000 && re.test(c)) return c.replace(re, en);
  return cau;
}
