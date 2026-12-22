/**
 * CHẤM PHẦN NÓI — nghe câu trả lời rồi chấm theo bốn tiêu chí IELTS Speaking.
 * ─────────────────────────────────────────────────────────────────────────
 * Hai chặng: phiên âm bằng Whisper (Groq) → chấm bằng model chữ.
 *
 * Không dùng `scorePronunciation` của My Language: hàm đó so giọng đọc với
 * một câu ĐÃ BIẾT TRƯỚC (`target`) để chấm phát âm. Speaking IELTS thì người
 * học nói TỰ DO — không có câu đích nào để so, và cái cần chấm là bốn tiêu
 * chí của kỳ thi chứ không phải độ khớp âm.
 *
 * ⚠️ AUDIO KHÔNG BAO GIỜ ĐƯỢC LƯU. Nó đi thẳng từ RAM sang Whisper rồi bị
 * bỏ. Giọng nói là dữ liệu sinh trắc học; giữ lại một bản sao "để cải thiện
 * dịch vụ" là thứ phải xin phép riêng, và ở đây không có nhu cầu đó.
 */
import { docGiaoDien, theoGiaoDien } from './giaoDienEn.js';
import { transcribeWithGroq } from '../interview/voice/stt.js';
import { isAiAvailable, llmComplete } from '../interview/llm/index.js';
import { BadRequestError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';

/**
 * Thang nhận xét cho khoá Nền tảng A0 (`muc: 'a0'`, 01/12/2026): người học từ số 0, rất sợ nói. Band IELTS ở mức này
 * luôn ra 2–3 ⇒ chỉ làm nản; thay bằng: khen điều làm được, sửa tối đa 2 lỗi, đưa câu mẫu ngắn nói lại được ngay.
 */
const HE_THONG_A0 = [
  'Bạn là giáo viên tiếng Anh kiên nhẫn cho người Việt mới bắt đầu từ SỐ 0 (A0), họ rất sợ nói. Trả lời bằng TIẾNG VIỆT, ngắn.',
  'Được dùng **đậm**. App dựng markdown thật.',
  'Bạn nhận BẢN PHIÊN ÂM câu trả lời, không nghe được giọng thật ⇒ KHÔNG nhận xét phát âm.',
  'TUYỆT ĐỐI KHÔNG cho band IELTS, không cho điểm số, không nhắc tiêu chí thi.',
  'Viết đúng 4 phần:',
  '  1. "✅ Làm được": 1–2 điều cụ thể người học đã làm đúng (trích câu của họ).',
  '  2. "🔧 Sửa": TỐI ĐA 2 lỗi quan trọng nhất (ngữ pháp/từ sai làm đổi nghĩa hoặc trả lời lạc câu hỏi). Mỗi lỗi:',
  '     ~~câu sai~~ → **câu đúng** + một câu giải thích dễ hiểu. Không có lỗi thì ghi "Không có lỗi cần sửa".',
  '  3. "🗣️ Nói lại thế này": 2–3 câu tiếng Anh NGẮN, đơn giản (mức A1), giữ đúng ý của người học, kèm nghĩa tiếng Việt.',
  '  4. Một câu động viên ngắn, cụ thể (không sáo rỗng).',
  'Nếu câu trả lời không liên quan câu hỏi: nói nhẹ nhàng câu hỏi muốn gì, rồi đưa câu mẫu.',
].join('\n');

export async function chamBaiNoi(
  userId: number,
  input: { audio: Buffer; filename: string; mimetype: string; cauHoi?: string; part?: string; muc?: 'a0'; giaoDien?: unknown },
) {
  const a0 = input.muc === 'a0';
  if (!input.audio?.length) throw new BadRequestError('Thiếu audio');

  let chu = '';
  let imLang = false;
  try {
    const tr = await transcribeWithGroq(input.audio, input.filename, input.mimetype, {
      language: 'en',
      // Gợi ý cho Whisper biết đây là câu trả lời IELTS — nó bớt phiên âm
      // nhầm tên riêng và thuật ngữ thành từ thông dụng gần giống.
      hints: a0
        ? (input.cauHoi ? `Short beginner English answer. Question: ${input.cauHoi}` : 'Short beginner English answer.')
        : input.cauHoi ? `IELTS Speaking answer. Question: ${input.cauHoi}` : 'IELTS Speaking answer.',
      detail: true,
    });
    chu = (tr.text ?? '').trim();
    // Whisper KHÔNG BAO GIỜ nói "tôi không nghe thấy gì" — cho nó nghe tiếng
    // phòng trống thì nó sinh ra câu phổ biến nhất trong dữ liệu huấn luyện.
    // Nên phải tự nhận ra clip rỗng, nếu không người học im lặng 30 giây vẫn
    // nhận về một bài chấm nghiêm túc cho câu họ chưa từng nói.
    const im = (tr as { noSpeechProb?: number }).noSpeechProb;
    // Người mới (A0) trả lời rất ngắn ("I'm Nam." = 8 ký tự) ⇒ ngưỡng chữ thấp hơn, vẫn giữ ngưỡng im lặng của Whisper.
    imLang = chu.length < (a0 ? 3 : 8) || (typeof im === 'number' && im > 0.6);
  } catch (e) {
    logger.error('[ielts] phiên âm hỏng', { error: (e as Error).message });
    return { chu: null, ketQua: null, lyDo: 'stt_unavailable' as const };
  }

  if (imLang) {
    return {
      chu,
      ketQua: null,
      lyDo: 'khong_nghe_thay' as const,
    };
  }

  if (!isAiAvailable()) return { chu, ketQua: null, lyDo: 'ai_unavailable' as const };

  const kq = await llmComplete({
    step: 'generation',
    purpose: 'language_tutor',
    feature: 'chat',
    userId,
    maxTokens: 1000,
    system: theoGiaoDien(a0 ? HE_THONG_A0 : [
      'Bạn là giám khảo IELTS Speaking. Trả lời bằng TIẾNG VIỆT.',
      'Được dùng **đậm** cho tên tiêu chí và band. App dựng markdown thật.',
      '',
      'Bạn nhận BẢN PHIÊN ÂM câu trả lời, không nghe được giọng thật. Vì vậy:',
      '  · Chấm được: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy',
      '  · KHÔNG chấm được: Pronunciation — nói thẳng là không chấm được qua chữ,',
      '    đừng đoán một con số cho nó.',
      '',
      'Với mỗi tiêu chí chấm được: cho band (thang 0.5), một điểm mạnh và một',
      'việc cần sửa, TRÍCH đúng chỗ trong bài nói làm dẫn chứng.',
      'Sau đó: "NÓI LẠI THẾ NÀY" — viết lại câu trả lời ở mức cao hơn một band,',
      'giữ nguyên ý của người học chứ không thay bằng ý khác.',
      'Kết thúc bằng đúng một dòng: "⚠️ Band này do AI ước lượng từ bản phiên âm, không phải điểm thi thật."',
    ].join('\n'), docGiaoDien(input.giaoDien)),
    messages: [{
      role: 'user',
      content: (a0 ? 'Mức: người mới bắt đầu (A0)\n' : `Phần: ${input.part ?? 'Part 1'}\n`)
        + `Câu hỏi: ${String(input.cauHoi ?? '(không rõ)').slice(0, 600)}\n\n`
        + `Bản phiên âm câu trả lời:\n${chu.slice(0, 6000)}`,
    }],
  });

  return { chu, ketQua: kq?.text?.trim() || null };
}
