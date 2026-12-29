/**
 * ============================================================
 * AI Routes — Chatbot SSE & Admin Endpoints
 *
 * Core endpoint:
 *   POST /api/v1/ai/chat
 *     → Server-Sent Events (SSE) streaming
 *     → Token-by-token response from Gemini
 *     → Real-time updates to browser
 *
 * SSE Format:
 *   data: {"text":"chunk","done":false}\n\n
 *   data: {"text":"","done":true,"tokens":45}\n\n
 *
 * Browser uses EventSource with POST body:
 *   const es = new EventSource(url, { method: 'POST' });
 *   // Note: EventSource only supports GET, so use fetch() + ReadableStream instead
 * ============================================================
 */

import { khungAiBan } from '../services/llm/loiCongAi.js';
import express, { Router, type Response, type Request, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import multer from 'multer';

import { prisma } from '../config/database.js';
import { aiService, DEFAULT_CHAT_MODEL_ID, moLuotChat, type ChatModelMeta, type LuotChat } from '../services/ai.service.js';
import { phienDuocGhi } from '../services/troLy/phienChat.js';
import { datTieuDeNeuCan } from '../services/chatTieuDe.js';
import { docDoKy, docTenKho, layKhoMa } from '../services/chatKhoMa.js';
import { chayTacVu, kiemDauVao, tinhLanToi, TOI_DA_MOI_NGUOI } from '../services/chatTacVu.js';
import { optionalAuth, authenticate, requireAdmin, extractToken } from '../middleware/auth.js';
import { quotaMiddleware } from '../services/quota.service.js';
import { chongSpamKhach } from '../services/chatKhach.js';
import { loiTuChoi, xemLuot } from '../services/cuongMini/luotModel.js';
import { batDauLuot, laAdminMien, TOKEN_TAM } from '../services/llm/giuCho.js';
import { AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import type { ApiResponse } from '../types/index.js';
import type { ChatMessageDto } from '../types/index.js';
import { getGenStats, getFeatureUsers } from '../services/genStats.service.js';
import { laAppIos } from '../utils/appIos.js';
import { docKyNang } from '../services/troLy/kyNangTroLy.js';
import { docNguCanhTrang } from '../services/troLy/nguCanhTrang.js';
import { khiKhachDong } from '../utils/khachDong.js';

const router = Router();

// Multer config for bulk file upload (.md / .txt)
const textUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per file is plenty for knowledge docs
  fileFilter: (_req, file, cb) => {
    const allowed = ['.md', '.txt', '.markdown', '.text', ''];
    const ext = file.originalname.toLowerCase().match(/\.[^.]+$/)?.[0] || '';
    const okExt = allowed.includes(ext);
    const okMime = ['text/plain', 'text/markdown', 'text/x-markdown', 'application/octet-stream'].includes(file.mimetype);
    if (okExt || okMime) cb(null, true);
    else cb(new AppError(`File type ${ext || file.mimetype} not allowed. Use .md or .txt`, 400, 'INVALID_FILE_TYPE'));
  },
});

// ─── Vision image limits (Pro/Max chat) ──────────────────
// Kept conservative so a request stays well under the 10mb express.json cap even
// with several images + history. Frontend compresses before upload; these are
// the server-side defense.
const MAX_CHAT_IMAGES = 4;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB decoded per image
const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

interface ParsedImage { media_type: string; data: string }

/**
 * Validate + normalize the `images` field (array of data URLs) from the chat
 * body into `{ media_type, data }` blocks. Throws AppError on any malformed or
 * oversized input. Returns [] when there are no images.
 */
function parseChatImages(raw: unknown): ParsedImage[] {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    throw new AppError('Ảnh đính kèm không hợp lệ (phải là danh sách ảnh).', 400, 'INVALID_IMAGES');
  }
  if (raw.length > MAX_CHAT_IMAGES) {
    throw new AppError(`Quá nhiều ảnh — tối đa ${MAX_CHAT_IMAGES} ảnh mỗi tin.`, 400, 'TOO_MANY_IMAGES');
  }
  const out: ParsedImage[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') {
      throw new AppError('Ảnh đính kèm không hợp lệ.', 400, 'INVALID_IMAGE');
    }
    const match = /^data:([^;,]+);base64,(.+)$/s.exec(item.trim());
    if (!match) {
      throw new AppError('Ảnh đính kèm không đọc được — hãy chọn lại ảnh.', 400, 'INVALID_IMAGE_FORMAT');
    }
    const mediaType = match[1].toLowerCase();
    const data = match[2];
    if (!ALLOWED_IMAGE_TYPES.has(mediaType)) {
      throw new AppError(
        mediaType === 'image/heic' || mediaType === 'image/heif'
          ? 'Ảnh HEIC (iPhone) chưa đọc được — hãy chụp màn hình ảnh đó hoặc lưu lại thành JPG/PNG rồi gửi.'
          : `Định dạng ảnh ${mediaType.replace(/^image\//, '').toUpperCase()} chưa hỗ trợ — chỉ nhận PNG, JPG, WEBP hoặc GIF.`,
        400,
        'UNSUPPORTED_IMAGE_TYPE',
      );
    }
    // base64 decodes to ~3/4 of its length; guard against oversized payloads.
    if (Math.floor((data.length * 3) / 4) > MAX_IMAGE_BYTES) {
      throw new AppError('Ảnh quá lớn — tối đa 4MB mỗi ảnh.', 400, 'IMAGE_TOO_LARGE');
    }
    out.push({ media_type: mediaType, data });
  }
  return out;
}

// ─── Document limits (Pro/Max chat) ──────────────────────
const MAX_CHAT_DOCS = 3;
const MAX_DOC_BYTES = 6 * 1024 * 1024; // 6MB decoded per file

/**
 * ⛔ TRẦN THÂN CỦA /ai/chat — SUY RA từ các hạn mức ở trên, KHÔNG gõ tay.
 *
 * Trước 22/09/2026 thân JSON của mọi route dùng chung `express.json({ limit:
 * '10mb' })` ở `index.ts`, trong khi chính file này cho phép 4 ảnh × 4MB +
 * 3 tệp × 6MB = 34MB — dạng base64 là ~45MB, GẤP 4,6 LẦN trần. Chú thích
 * cũ ở dòng trên ghi "6MB mỗi tệp, nằm dưới trần 10mb": đúng với MỘT tệp,
 * sai ngay khi gửi hai. Hai con số đặt ở hai file, không ai đối chiếu.
 *
 * Người dùng thấy gì: gửi hai PDF bài giảng từ iPhone/iPad → "Máy chủ trả
 * lỗi 413", không một lời nào nói là do tệp to. Đo thật trên production:
 * thân 6MB → 200, thân 10MB → 413 `request entity too large`, và nginx
 * KHÔNG phải thủ phạm (nó cho 500m).
 *
 * base64 phình đúng 4/3; cộng thêm 2MB cho câu hỏi, lịch sử và vỏ JSON.
 */
export const CHAT_BODY_LIMIT_BYTES =
  Math.ceil(((MAX_CHAT_IMAGES * MAX_IMAGE_BYTES + MAX_CHAT_DOCS * MAX_DOC_BYTES) * 4) / 3)
  + 2 * 1024 * 1024;

const chatJsonParser = express.json({ limit: CHAT_BODY_LIMIT_BYTES });

/**
 * Bộ đọc JSON cỡ lớn cho `/api/v1/ai/chat*`, gắn TRƯỚC bộ đọc 10mb toàn cục
 * (xem `index.ts`). body-parser tự bỏ qua khi `req._body` đã đặt, nên bộ
 * toàn cục phía sau không đọc lại lần hai.
 *
 * ⚠️ CHỈ cho người có token HỢP LỆ. `/ai/chat` dùng `optionalAuth` — khách
 * vãng lai cũng gọi được — mà thân JSON bị đọc TRỌN vào bộ nhớ TRƯỚC khi bất
 * kỳ bước kiểm quyền nào chạy. Mở 50MB cho khách là mở một cửa làm đầy RAM
 * không cần tài khoản. Khách vẫn giữ trần 10mb như trước.
 *
 * `extractToken` đọc được cả header `Cookie` thô nên chạy được ở đây, trước
 * `cookie-parser` — web dùng cookie httpOnly, app dùng header Bearer.
 */
export function chatBodyParser(req: Request, res: import('express').Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) { next(); return; }
  try {
    jwt.verify(token, config.jwtSecret);
  } catch {
    next(); return;
  }
  chatJsonParser(req, res, next);
}

/**
 * Kiểu file đọc được. PDF + Word (.docx) đi qua bộ rút chữ của CV Builder
 * (`extractPdf` / `extractDocx`); nhóm `text/*` đọc thẳng bằng utf8.
 *
 * `.doc` ĐỜI CŨ (application/msword) KHÔNG có ở đây một cách có chủ ý: nó là
 * định dạng nhị phân OLE, mammoth không mở được, và nhận vào rồi báo lỗi sau
 * còn tệ hơn từ chối ngay với lời khuyên lưu lại thành .docx.
 */
const ALLOWED_DOC_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  // Excel + PowerPoint (27/09/2026) — rút chữ bằng `services/chatFileText.ts`.
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
]);

interface ParsedDoc { media_type: string; data: string; name?: string }

/**
 * Validate + normalize the `documents` field (array of data URLs) into
 * `{ media_type, data }` blocks — PDF, Word (.docx) và văn bản thuần.
 * Throws AppError on malformed/oversized/unsupported input.
 *
 * `names` là mảng tên file do client gửi kèm (`documentNames`), chỉ dùng làm
 * nhãn trong prompt — luôn coi là dữ liệu người dùng nhập, không tin.
 */
function parseChatDocuments(raw: unknown, names?: unknown): ParsedDoc[] {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    throw new AppError('Tệp đính kèm không hợp lệ (phải là danh sách tệp).', 400, 'INVALID_DOCUMENTS');
  }
  if (raw.length > MAX_CHAT_DOCS) {
    throw new AppError(`Quá nhiều tệp — tối đa ${MAX_CHAT_DOCS} tệp mỗi tin.`, 400, 'TOO_MANY_DOCUMENTS');
  }
  const nameList = Array.isArray(names) ? names : [];
  const out: ParsedDoc[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (typeof item !== 'string') {
      throw new AppError('Tệp đính kèm không hợp lệ.', 400, 'INVALID_DOCUMENT');
    }
    const match = /^data:([^;,]+);base64,(.+)$/s.exec(item.trim());
    if (!match) {
      throw new AppError('Tệp đính kèm không đọc được — hãy chọn lại tệp.', 400, 'INVALID_DOCUMENT_FORMAT');
    }
    const mediaType = match[1].toLowerCase();
    if (!ALLOWED_DOC_TYPES.has(mediaType)) {
      const hint = mediaType === 'application/msword'
        ? 'Word đời cũ (.doc) chưa đọc được — hãy lưu lại thành .docx hoặc PDF.'
        : mediaType === 'application/vnd.ms-excel' || mediaType === 'application/vnd.ms-powerpoint'
          ? 'Excel/PowerPoint đời cũ (.xls/.ppt) chưa đọc được — hãy lưu lại thành .xlsx/.pptx.'
          : 'Chỉ nhận PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx) hoặc file văn bản (.txt/.md/.csv).';
      throw new AppError(hint, 400, 'UNSUPPORTED_DOCUMENT_TYPE');
    }
    const data = match[2];
    if (Math.floor((data.length * 3) / 4) > MAX_DOC_BYTES) {
      throw new AppError('Tệp quá lớn — tối đa 6MB mỗi tệp.', 400, 'DOCUMENT_TOO_LARGE');
    }
    const rawName = nameList[i];
    const name = typeof rawName === 'string' && rawName.trim()
      ? rawName.replace(/[<>\n\r"]/g, '').trim().slice(0, 80)
      : undefined;
    out.push({ media_type: mediaType, data, name });
  }
  return out;
}

// ════════════════════════════════════════════════════════════════
// POST /api/v1/ai/stt — nghe một đoạn tiếng, trả về chữ
// ════════════════════════════════════════════════════════════════
/**
 * Đường LÙI cho chế độ gọi trong khung chat.
 *
 * Đường CHÍNH là `SpeechRecognition` ngay trong trình duyệt (miễn phí, độ trễ
 * gần bằng không) — nhưng Safari và Firefox không có nó. Ở đó trình duyệt thu
 * âm rồi gửi lên đây, Whisper của Groq nghe hộ (dùng lại đúng khoá + đúng hàm
 * của phòng phỏng vấn, không thêm nhà cung cấp nào).
 *
 * ⚠️ Whisper KHÔNG bao giờ nói "tôi không nghe thấy gì". Cho nó nghe tiếng ồn
 * phòng, nó nhả ra thứ hay gặp nhất trong dữ liệu huấn luyện — với tiếng Việt
 * là phụ đề YouTube ("nhớ like share subscribe"). Nên mọi bản nghe đều phải đi
 * qua `checkHeardSpeech` trước khi được coi là lời người dùng nói.
 *
 * Tiếng nói là dữ liệu cá nhân: audio chỉ nằm trong RAM đúng một lần gọi,
 * không ghi đĩa, không ghi log.
 */
const voiceUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });
router.post('/stt', optionalAuth, voiceUpload.single('audio'), async (req: any, res: Response<ApiResponse>) => {
  const file = req.file as Express.Multer.File | undefined;
  if (!file?.buffer?.length) {
    res.status(400).json({ success: false, message: 'Thiếu audio', code: 'MISSING_AUDIO' });
    return;
  }
  // Gate theo KHOÁ chứ không theo `STT_PROVIDER`: biến đó là lựa chọn riêng của
  // phòng phỏng vấn (mặc định 'browser'), còn ở đây server-STT là đường lùi cho
  // những trình duyệt KHÔNG nghe được — chặn theo biến kia là chặn nhầm.
  if (!process.env.GROQ_API_KEY) {
    res.status(503).json({ success: false, message: 'Máy chủ chưa bật nhận dạng tiếng nói', code: 'STT_UNAVAILABLE' });
    return;
  }
  try {
    const [{ transcribeWithGroq }, { checkHeardSpeech, minCharsTheoTieng }] = await Promise.all([
      import('../services/interview/voice/stt.js'),
      import('../services/makerlab/hallucination.js'),
    ]);
    const language = typeof req.body?.language === 'string' && /^[a-z]{2}$/i.test(req.body.language)
      ? String(req.body.language).toLowerCase()
      : 'vi';
    const r = await transcribeWithGroq(file.buffer, file.originalname || 'audio.webm', file.mimetype || 'audio/webm', {
      language,
      detail: true,
    });
    // ~16 kB/s cho webm/opus một kênh — đủ chính xác để bắt "đọc 30 chữ trong 1 giây".
    const audioSec = file.buffer.length / 16_000;
    const check = checkHeardSpeech(r.text, { noSpeechProb: r.noSpeechProb, avgLogprob: r.avgLogprob, audioSec, minChars: minCharsTheoTieng(language, r.text) });
    if (!check.ok) {
      res.json({ success: true, message: 'no-speech', data: { text: '', heard: false, reason: check.reason } });
      return;
    }
    res.json({ success: true, data: { text: r.text, heard: true, provider: r.provider } });
  } catch (err) {
    logger.warn('AI STT thất bại', { error: err instanceof Error ? err.message : String(err) });
    res.status(502).json({ success: false, message: 'Không nghe được đoạn ghi âm', code: 'STT_FAILED' });
  }
});

// ─── SSE Constants ────────────────────────────────────────
const SSE_KEEPALIVE_INTERVAL_MS = 15_000; // 15s — keep connection alive through Nginx AND reset client idle timers before slow (Opus) first-token
/**
 * TRẦN TUYỆT ĐỐI cho một lượt SSE — chốt chặn cuối, KHÔNG phải phép đo sức khoẻ.
 *
 * ⚠️ 240 giây (giá trị cũ) đã GIẾT NHỮNG CÂU TRẢ LỜI ĐANG CHẢY TỐT. Từ khi bật
 * `reasoning_effort`, model nghĩ xong mới viết: một đề hai bài kèm ảnh ngốn 51
 * bước suy luận, quá 4 phút trước khi có chữ. Người dùng gặp thật 14/08 —
 * "Response timeout. Please try again." ngay dưới danh sách 51 bước.
 *
 * Đây là tầng thứ HAI mắc cùng một lỗi: `claudeChat.ts` cũng từng đặt đồng hồ
 * tuyệt đối 220s và đã tách làm hai (im lặng + trần). Vá một tầng mà quên tầng
 * kia thì người dùng vẫn thấy y hệt như cũ, chỉ đổi câu chữ báo lỗi.
 */
const SSE_TIMEOUT_MS = 900_000;           // 15 phút — chốt chặn cuối
/**
 * IM LẶNG bao lâu thì coi là hỏng thật.
 *
 * Đặt lại sau MỖI khung dữ liệu gửi được cho client — kể cả khung `reasoning`,
 * vì lúc model đang nghĩ thì đó chính là bằng chứng nó còn làm việc. Khung
 * keepalive KHÔNG tính: nó do server tự phát, có phát đều đến mấy cũng không
 * chứng minh model còn sống.
 */
const SSE_IDLE_MS = 150_000;              // 2,5 phút không có gói nào từ model
/** Trần số mẩu / ký tự của một câu trả lời — trên trần ra bậc Max (32k token, `maxTokensCuaBac`). */
const MAX_MAU_SSE = 60_000;
const MAX_KY_TU_SSE = 160_000;

// ════════════════════════════════════════════════════════════════
// POST /api/v1/ai/chat
// SSE streaming — real-time token-by-token Gemini response
// ════════════════════════════════════════════════════════════════
router.post('/chat', optionalAuth, ...chongSpamKhach(), quotaMiddleware(), async (req: any, res: Response) => {
  // ─── 1. Validate input FIRST ──────────────────────────────
  // Validation MUST happen before flushHeaders() to avoid double-response
  const { message, sessionId: sessionIdGui, documentType, topK } = req.body as ChatMessageDto;
  let sessionId = sessionIdGui;
  const requestedModel = typeof (req.body as { model?: unknown }).model === 'string'
    ? (req.body as { model: string }).model
    : DEFAULT_CHAT_MODEL_ID;

  // Parse/validate attached images FIRST (before SSE headers) so a bad payload
  // returns a plain 400 rather than an SSE error frame. Images are honored only
  // on the Pro/Max (Claude) path inside the service; other models ignore them.
  let images: Array<{ media_type: string; data: string }> = [];
  let documents: ParsedDoc[] = [];
  try {
    images = parseChatImages((req.body as { images?: unknown }).images);
    documents = parseChatDocuments(
      (req.body as { documents?: unknown }).documents,
      (req.body as { documentNames?: unknown }).documentNames,
    );
  } catch (err) {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({ success: false, message: err.message, code: err.code });
      return;
    }
    res.status(400).json({ success: false, message: 'Tệp đính kèm không hợp lệ.', code: 'INVALID_ATTACHMENTS' });
    return;
  }

  // A message is required unless the user sent at least one attachment.
  if (!message?.trim() && images.length === 0 && documents.length === 0) {
    // Cannot throw to next() here — headers not set yet
    res.status(400).json({
      success: false,
      message: 'Hãy nhập câu hỏi hoặc đính kèm ảnh/tệp.',
      code: 'MISSING_MESSAGE',
    });
    return;
  }

  if (message && message.length > 10000) {
    res.status(400).json({
      success: false,
      message: 'Tin nhắn quá dài — tối đa 10.000 ký tự. Hãy đính kèm thành tệp .txt/.md nếu cần gửi nội dung dài.',
      code: 'MESSAGE_TOO_LONG',
    });
    return;
  }

  /*
   * VÍ TIỀN RIÊNG của người dùng cho mảng AI Chat — cửa sổ 5 giờ trượt.
   *
   * Tách hẳn khỏi ví AI Code: agent tiêu gấp hàng chục lần chat cho cùng một
   * câu, nên chung ví nghĩa là một buổi dùng AI Code làm tắt luôn chat.
   *
   * Chặn TRƯỚC khi mở SSE. Mở luồng rồi mới báo lỗi thì client đã vào chế độ
   * chảy chữ và câu lỗi hiện ra như một câu trả lời dở dang.
   */
  if (req.userId) {
    const { xemViTien, loiCanViTien } = await import('../services/agent/viTien.js');
    const viChat = await xemViTien(req.userId, 'chat');
    if (viChat.canVi) {
      res.status(429).json({ success: false, message: loiCanViTien(viChat), code: 'CHAT_BUDGET_EXCEEDED' });
      return;
    }
  }

  /*
   * Quyền theo model + lượt trong ngày (docs/cuongmini-luot-model.md). Giữ chỗ ở đây, `streamChat` chốt hoặc trả. Không được dùng model đã
   * chọn: client có màn hết lượt (`hoiKhiHet`) nhận lỗi để hỏi người dùng; app cũ thì lượt này tự chạy 3.11 như trước nay.
   */
  const luot = await moLuotChat(req.userId, requestedModel, images.length + documents.length > 0);
  if (luot.tuChoi && (req.body as { hoiKhiHet?: unknown }).hoiKhiHet === true) {
    const loi = loiTuChoi(luot.tuChoi, { en: laTiengAnh(req), ios: laAppIos(req) });
    res.status(loi.statusCode).json({ success: false, message: loi.message, code: loi.code, data: loi.data });
    return;
  }

  /*
   * Chỉ ghi vào cuộc của chính người hỏi (`troLy/phienChat.ts`).
   * Mã phiên tạm của web (`local_…`) ⇒ cấp mã THẬT của máy chủ (`sess_…`) cho cuộc MỚI; khung `connected`
   * trả mã mới và client tự chuyển sang. Trước 10/11/2026 máy chủ dùng luôn `local_…` làm khoá thật, mà giao
   * diện coi mọi `local_…` là "chỉ ở máy" ⇒ Xoá không xoá trên máy chủ (tải lại là cuộc hiện lại), Ghim/Chuyển
   * dự án bị khoá. Cuộc cũ đã lưu dưới mã `local_…` vẫn giữ mã đó (không tách đôi hội thoại).
   */
  sessionId = await phienDuocGhi(sessionId, req.userId);

  // ─── 2. Set SSE headers BEFORE flushing ─────────────────
  // These headers are REQUIRED for SSE to work:
  // - Content-Type: tells browser to treat response as event stream
  // - Cache-Control: no-cache prevents browser caching
  // - Connection: keep-alive maintains TCP connection
  // - X-Accel-Buffering: no disables Nginx proxy buffering
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Critical: disable Nginx buffering
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-SSE-Enabled', 'true');

  // CORS for SSE (if needed)
  res.setHeader('Access-Control-Allow-Origin', '*');

  // Flush headers IMMEDIATELY to establish SSE connection
  // If this is not called, the browser waits forever
  res.flushHeaders();

  // ─── 3. Send initial "connected" event ──────────────────
  res.write(
    `data: ${JSON.stringify({ type: 'connected', sessionId })}\n\n`,
  );

  // ─── 4. Set up cleanup timers ─────────────────────────
  let keepaliveTimer: ReturnType<typeof setInterval>;
  let timeoutTimer: ReturnType<typeof setTimeout>;
  let idleTimer: ReturnType<typeof setTimeout>;

  const clearTimers = (): void => {
    clearInterval(keepaliveTimer);
    clearTimeout(timeoutTimer);
    clearTimeout(idleTimer);
  };

  /** Có gói THẬT từ model ⇒ nó còn sống ⇒ lùi hạn im lặng. */
  const datLaiImLang = (): void => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => batLoiHetGio('im lặng'), SSE_IDLE_MS);
  };

  const batLoiHetGio = (vi: 'im lặng' | 'trần'): void => {
    if (res.writableEnded) return;
    clearTimers();
    const loi = vi === 'im lặng'
      ? `Cổng AI im lặng quá ${Math.round(SSE_IDLE_MS / 1000)} giây — có thể nó đang quá tải.`
      : `Câu trả lời chạy quá ${Math.round(SSE_TIMEOUT_MS / 60000)} phút nên phải dừng.`;
    logger.warn('AI chat SSE hết giờ', { vi, sessionId });
    res.write(`data: ${JSON.stringify({ type: 'error', error: loi, done: true })}\n\n`);
    res.end();
  };

  // Keepalive: send comment ':' every 25s to prevent Nginx 60s timeout
  keepaliveTimer = setInterval(() => {
    if (!res.writableEnded) {
      res.write(': keepalive\n\n');
    }
  }, SSE_KEEPALIVE_INTERVAL_MS);

  // Đồng hồ IM LẶNG — đặt lại mỗi khi có gói thật từ model (xem `datLaiImLang`).
  idleTimer = setTimeout(() => batLoiHetGio('im lặng'), SSE_IDLE_MS);

  // Trần tuyệt đối
  timeoutTimer = setTimeout(() => batLoiHetGio('trần'), SSE_TIMEOUT_MS);

  // ─── 5. Handle client disconnect ──────────────────────
  /*
   * ⛔ KHÔNG dùng `req.on('close')` (13/11/2026): từ Node 16 `req` tự huỷ ngay khi `express.json()` đọc xong thân, và
   * `optionalAuth`/`quotaMiddleware` còn `await` trước handler ⇒ sự kiện đó bắn XONG trước khi listener được gắn, không
   * bao giờ chạy. Hậu quả cũ: bấm Dừng thì đồng hồ không dọn, lời gọi model chạy tới cùng và vẫn tính tiền.
   * `khiKhachDong` nghe `close` của `res` (chỉ khi ta chưa `end()` xong) ⇒ dọn đồng hồ + huỷ lời gọi model ngay, kể cả
   * lúc model đang im (chưa có mẩu nào để vòng lặp bên dưới kịp thấy `clientDaDong()`).
   */
  const huyLuot = new AbortController();
  khiKhachDong(res, () => {
    clearTimers();
    huyLuot.abort();
  });

  // ─── 6. Stream response from Gemini ────────────────────
  /*
   * Trang người dùng đang xem (khung CuongMini nổi, 21/12/2026 — CUONGMINITRANG2112). Kiểm schema + cắt trong
   * `docNguCanhTrang`; hỏng thì BỎ QUA (lượt chat vẫn chạy) và chỉ ghi LÝ DO — không ghi nội dung trang vào log.
   */
  const docTrang = docNguCanhTrang((req.body as { nguCanhTrang?: unknown }).nguCanhTrang);
  if (docTrang.ok === false) logger.warn('Bỏ qua nguCanhTrang không hợp lệ', { lyDo: docTrang.lyDo });

  const chatContext = {
    userId: req.userId,
    luot,
    sessionId,
    message: (message ?? '').trim(),
    documentType,
    topK: topK ?? 5,
    model: requestedModel,
    history: Array.isArray((req.body as { history?: unknown }).history)
      ? (req.body as { history: Array<{ role: 'user' | 'assistant'; content: string }> }).history
      : undefined,
    images: images.length > 0 ? images : undefined,
    documents: documents.length > 0 ? documents : undefined,
    // Khách đóng kết nối ⇒ huỷ lời gọi model đang chạy (xem `khiKhachDong` ở trên).
    signal: huyLuot.signal,
    // Chế độ GỌI: câu trả lời sẽ được đọc thành tiếng nên phải ngắn và
    // KHÔNG markdown — xem `VOICE_RULES` trong ai.service.ts.
    voice: (req.body as { voice?: unknown }).voice === true,
    /*
     * "Hôm nay" và "bây giờ" theo MÁY CỦA NGƯỜI DÙNG.
     *
     * ⚠️ Container chạy UTC còn người dùng ở +07. Tự tính ngày ở máy chủ thì
     * từ 17:00 giờ VN trở đi nó đã sang hôm sau — trợ lý sẽ đọc lịch của
     * ngày mai và nói chắc nịch. Máy người dùng biết chắc; máy chủ thì không.
     */
    homNay: ((v): string | undefined =>
      typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined)(
      (req.body as { homNay?: unknown }).homNay,
    ),
    gioPhut: ((v): string | undefined =>
      typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : undefined)(
      (req.body as { gioPhut?: unknown }).gioPhut,
    ),
    // Ngôn ngữ KHOÁ trong thiết đặt — danh sách trắng, không nhận chữ tự do.
    ngonNgu: ((v): 'vi' | 'en' | undefined => (v === 'vi' || v === 'en' ? v : undefined))(
      (req.body as { ngonNgu?: unknown }).ngonNgu,
    ),
    choTimWeb: (req.body as { choTimWeb?: unknown }).choTimWeb !== false,
    appIos: laAppIos(req),
    // Kỹ năng của robot CuongMini — danh sách trắng (xem troLy/kyNangTroLy.ts).
    kyNang: docKyNang((req.body as { kyNang?: unknown }).kyNang),
    nguCanhTrang: docTrang.ok === true ? docTrang.nguCanh : undefined,
    // Phiên Code (/chat → Code): CHỈ tên kho đã kiểm regex + mức nỗ lực trong danh sách trắng.
    khoMa: docTenKho((req.body as { khoMa?: unknown }).khoMa) ?? undefined,
    doKy: docDoKy((req.body as { doKy?: unknown }).doKy),
    banKyNang: (k: string) => {
      if (res.writableEnded) return;
      // KHÔNG đặt tên trường `text` — app cũ cộng `text` của mọi khung vào câu trả lời.
      res.write(`data: ${JSON.stringify({ type: 'kyNang', kyNang: k })}\n\n`);
    },

    /*
     * BƯỚC và NGUỒN đi bằng khung SSE RIÊNG, không lẫn vào `chunk`.
     *
     * ⚠️ KHÔNG được đặt tên trường là `text`. App cũ (`hoiOdin.ts`) cộng
     * `o.text` của MỌI khung vào câu trả lời mà không kiểm `type` — nên một
     * khung mới mang `text` sẽ bị robot ĐỌC THÀNH TIẾNG. Đã vá app, nhưng
     * người dùng bản cũ thì không, và họ không có lỗi gì ở đây.
     */
    banBuoc: (buoc: { viec: 'tim' | 'doc'; chu: string }) => {
      if (res.writableEnded) return;
      res.write(`data: ${JSON.stringify({ type: 'buoc', viec: buoc.viec, chu: buoc.chu })}\n\n`);
    },
    banNguon: (nguon: Array<{ tieuDe: string; url: string; mien: string }>) => {
      if (res.writableEnded) return;
      res.write(`data: ${JSON.stringify({ type: 'nguon', nguon })}\n\n`);
    },
  };

  // Mutable model metadata — streamChat fills this in; we forward it to the
  // client so a Claude→default fallback reverts the model switcher in the UI.
  const modelMeta: ChatModelMeta = { requested: requestedModel, effective: requestedModel, fellBack: false };
  let modelFrameSent = false;
  const sendModelFrame = (): void => {
    if (modelFrameSent || res.writableEnded) return;
    modelFrameSent = true;
    res.write(`data: ${JSON.stringify({ type: 'model', requested: modelMeta.requested, effective: modelMeta.effective, fellBack: modelMeta.fellBack, reason: modelMeta.reason })}\n\n`);
  };

  let tokenCount = 0;
  let accumulated = '';
  /** Người dùng bấm Dừng / đóng tab / mất mạng — xem chốt đầu vòng lặp. */
  const clientDaDong = (): boolean => res.destroyed || res.writableEnded;
  /** Dừng giữa chừng ⇒ generator không tới đoạn lưu ⇒ lưu phần đã chảy ở đây (`aiService.luuPhanDo`). */
  const luuPhanDo = async (lyDo: string): Promise<void> => {
    try { await aiService.luuPhanDo(chatContext, modelMeta, accumulated); }
    catch (e) { logger.warn('Không lưu được phần trả lời dở', { lyDo, sessionId, error: e instanceof Error ? e.message : String(e) }); }
  };

  let nhaLuot = (): void => {};
  try {
    // Mỗi người vài cuộc chat chảy cùng lúc; nhóm riêng vì chat gọi thêm lượt AI phụ bên trong (llm/giuCho.ts).
    if (req.userId) nhaLuot = await batDauLuot(req.userId, TOKEN_TAM, { nhom: 'chat', choMs: 20_000, mien: laAdminMien(req.userId) });
    // async generator: yields each text chunk from Gemini stream
    for await (const part of aiService.streamChat(chatContext, modelMeta)) {
      /*
       * ⛔ CLIENT ĐÃ ĐÓNG (13/11/2026). Sau khi trình duyệt/app huỷ kết nối, `res.write` trả `false` và `'drain'`
       * KHÔNG BAO GIỜ tới (đo thật bằng Node) ⇒ trước bản vá vòng lặp treo vĩnh viễn ở `await drain`: câu trả lời
       * không được lưu (mở lại cuộc chỉ thấy câu hỏi), ví chat không trừ, và luồng model bị giữ mở. Nay: thôi đọc
       * (thoát `for await` ⇒ generator đóng luồng upstream) rồi lưu phần đã chảy.
       */
      if (clientDaDong()) {
        clearTimers();
        await luuPhanDo('client_dong');
        return;
      }
      // Emit the resolved model once (before the first token) so the client can
      // revert the picker immediately if a Claude tier fell back to default.
      sendModelFrame();
      // Bất kỳ mẩu nào từ model — chữ, bước suy luận, hay hình vừa vẽ lại —
      // đều là bằng chứng nó còn làm việc. Keepalive KHÔNG tính: nó do server
      // tự phát, có phát đều đến mấy cũng không nói lên model còn sống.
      datLaiImLang();

      // ─── Bước suy luận ───────────────────────────────────
      // Khung RIÊNG, và trường tên `step` chứ KHÔNG phải `text`: mọi chỗ đọc
      // stream cũ đều làm `data.text ?? data.content ?? ''` rồi cộng vào câu
      // trả lời (xem ChatModal.tsx) — đặt tên `text` là suy luận lọt thẳng
      // vào bong bóng chat của những client chưa cập nhật.
      // Không tính vào tokenCount/accumulated: hai cái đó là chốt chặn ĐỘ DÀI
      // CÂU TRẢ LỜI, tính lẫn suy luận vào là cắt ngang câu trả lời thật.
      if (typeof part !== 'string') {
        if (part.type === 'figure_fix') {
          // Hình thứ `thuTu` vừa được kiểm bằng toạ độ, thấy sai và vẽ lại.
          // Client thay đúng khối svg đó tại chỗ, không đụng phần chữ.
          res.write(`data: ${JSON.stringify({ type: 'figure_fix', index: part.thuTu, svg: part.svg })}\n\n`);
        } else if (part.text) {
          res.write(`data: ${JSON.stringify({ type: 'reasoning', step: part.text })}\n\n`);
        }
        continue;
      }
      const chunk = part;

      // Chốt an toàn số MẨU (không phải token). Phải nằm TRÊN trần ra của bậc Max (32k token ≈ 100k+ ký tự, mỗi
      // mẩu vài ký tự): trước 13/11 là 10.000 mẩu / 50.000 ký tự ⇒ cắt ngang lời giải dài của chính bậc trả phí.
      tokenCount++;
      if (tokenCount > MAX_MAU_SSE) {
        clearTimers();
        await luuPhanDo('tran_mau');
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            error: 'Câu trả lời quá dài nên đã dừng ở đây — phần trên đã được lưu. Gõ "viết tiếp" để CuongMini viết nốt.',
            done: true,
          })}\n\n`,
        );
        res.end();
        return;
      }

      // Write SSE data frame
      // Format: "data: {"text":"chunk","done":false}\n\n"
      const sseFrame = JSON.stringify({ type: 'chunk', text: chunk, done: false });
      const ok = res.write(`data: ${sseFrame}\n\n`);

      accumulated += chunk;

      // If buffer is full (network slow), wait for drain — HOẶC client đóng (khi đó 'drain' không bao giờ tới).
      if (!ok) {
        await new Promise<void>((resolve) => {
          if (clientDaDong()) { resolve(); return; }
          const xong = (): void => { res.off('drain', xong); res.off('close', xong); resolve(); };
          res.once('drain', xong);
          res.once('close', xong);
        });
      }

      // Safety: accumulated text too long
      if (accumulated.length > MAX_KY_TU_SSE) {
        clearTimers();
        await luuPhanDo('tran_ky_tu');
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            error: 'Câu trả lời quá dài nên đã dừng ở đây — phần trên đã được lưu. Gõ "viết tiếp" để CuongMini viết nốt.',
            done: true,
          })}\n\n`,
        );
        res.end();
        return;
      }
    }

    // ─── 7. Send completion frame ───────────────────────
    clearTimers();
    // Khách đã đóng và lượt kết thúc vì bị huỷ (`huyLuot`) mà nhánh đó chưa tự lưu (vd. Groq) ⇒ lưu phần đã chảy.
    if (clientDaDong()) {
      if (!modelMeta.savedMessageId) await luuPhanDo('huy_luot');
      return;
    }
    sendModelFrame(); // ensure the client learns the effective model even if 0 chunks streamed
    res.write(
      `data: ${JSON.stringify({ type: 'done', text: '', done: true, tokens: tokenCount, model: modelMeta.effective, fellBack: modelMeta.fellBack, messageId: modelMeta.savedMessageId, ...khungLuot(luot) })}\n\n`,
    );
    // Lượt đầu xong ⇒ đặt tiêu đề cho cuộc (chỉ khi còn tên tạm). Khung riêng `title`, KHÔNG có trường `text`
    // (app cũ cộng `text` của mọi khung vào câu trả lời).
    if (sessionId && accumulated.trim() && !res.writableEnded) {
      try {
        const tieuDe = await datTieuDeNeuCan(sessionId, message ?? '', accumulated);
        if (tieuDe && !res.writableEnded) res.write(`data: ${JSON.stringify({ type: 'title', sessionId, title: tieuDe })}\n\n`);
      } catch (e) {
        logger.warn('Đặt tiêu đề chat hỏng', { error: e instanceof Error ? e.message : String(e) });
      }
    }
    res.end();
  } catch (streamError) {
    logger.error('AI-SSE stream error', { error: streamError instanceof Error ? streamError.message : String(streamError) });
    clearTimers();

    // If headers already sent, write error frame
    if (!res.writableEnded) {
      const tho = streamError instanceof Error ? streamError.message : 'Stream interrupted';
      /**
       * Cổng KHÔNG CÓ nhà cung cấp cho model — sự cố phía cổng, không phải
       * phía người dùng.
       *
       * Gặp thật 18/08/2026: cả 6 model chat của khoá này đều trả
       * `HTTP 400 unknown provider for model …` trong khi `GET /v1/models` vẫn
       * liệt kê đủ. Người dùng ở máy khác nhìn nguyên khối JSON đó rồi tưởng
       * máy mình hoặc bản app mình hỏng — trong khi mọi người đều đang gặp và
       * không ai sửa được gì từ phía app. Cùng câu chữ với `agent/turn.ts`.
       */
      const tenModel = /unknown provider for model ([\w.-]+)/i.exec(tho)?.[1];
      const errMsg = khungAiBan(streamError, req)?.cau ?? ((tenModel || /No available channel/i.test(tho))
        ? `Cổng AI hiện không phục vụ model "${tenModel ?? 'đang dùng'}". Đây là sự cố ở phía cổng `
          + '(nhà cung cấp chưa gắn kênh cho model này) — KHÔNG phải do máy bạn hay bản app bạn đang dùng, '
          + 'và mọi người đều đang gặp. Hãy báo cho chủ web để bật lại kênh model ở Console của cổng.'
        : tho);
      res.write(
        `data: ${JSON.stringify({ type: 'error', error: errMsg, done: true })}\n\n`,
      );
      res.end();
    }
  } finally {
    nhaLuot();
    luot.cho?.tra(); // chỉ có tác dụng khi `streamChat` chưa kịp chạy (hết làn, khách đóng sớm); đã chốt hay đã trả thì không làm gì
  }
});

/** Số câu còn lại của model người dùng chọn, cho khung `done`. Không có gì để báo ⇒ không thêm trường. */
const khungLuot = (l: LuotChat) => (l.cho ? { luot: { model: l.cho.model, con: l.cho.con, gioiHan: l.cho.gioiHan } } : {});
const laTiengAnh = (req: { body?: { ngonNgu?: unknown }; headers: Record<string, unknown> }): boolean => {
  const n = req.body?.ngonNgu; return n === 'en' || (n !== 'vi' && /^en\b/i.test(String(req.headers['accept-language'] ?? '')));
};

// GET /api/v1/ai/luot-model — model nào dùng được, còn mấy câu hôm nay (docs/cuongmini-luot-model.md §2). Khách cũng gọi được.
router.get('/luot-model', optionalAuth, async (req: any, res: Response<ApiResponse>, next) => {
  try { res.setHeader('Cache-Control', 'no-store'); res.json({ success: true, data: await xemLuot(req.userId) }); } catch (e) { next(e); }
});

// ════════════════════════════════════════════════════════════════
// TÁC VỤ ĐÃ LÊN LỊCH (10/11/2026) — /chat → Tác vụ đã lên lịch. Xem services/chatTacVu.ts.
//   GET    /chat/tac-vu              — danh sách của mình
//   POST   /chat/tac-vu              — tạo (mẫu chạy được + lịch); tối đa TOI_DA_MOI_NGUOI
//   PATCH  /chat/tac-vu/:id          — bật/tắt, đổi tên/lịch/chủ đề
//   DELETE /chat/tac-vu/:id
//   POST   /chat/tac-vu/:id/chay     — chạy ngay (cách nhau ≥ 2 phút)
// ════════════════════════════════════════════════════════════════
router.get('/chat/tac-vu', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const ds = await prisma.chatTacVu.findMany({ where: { userId: req.userId }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: ds });
  } catch (error) {
    next(error);
  }
});

router.post('/chat/tac-vu', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const so = await prisma.chatTacVu.count({ where: { userId: req.userId } });
    if (so >= TOI_DA_MOI_NGUOI) throw new AppError(`Tối đa ${TOI_DA_MOI_NGUOI} tác vụ mỗi người`, 400, 'TAC_VU_TOI_DA');
    const v = kiemDauVao(req.body ?? {});
    const tv = await prisma.chatTacVu.create({ data: { userId: req.userId, ...v, lanToi: tinhLanToi(v.lich, v.gio, v.thu) } });
    res.status(201).json({ success: true, data: tv });
  } catch (error) {
    next(error);
  }
});

router.patch('/chat/tac-vu/:id', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const cu = await prisma.chatTacVu.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!cu) throw new AppError('Không tìm thấy tác vụ', 404, 'TAC_VU_404');
    const b = (req.body ?? {}) as Record<string, unknown>;
    const chiBat = Object.keys(b).length === 1 && typeof b.bat === 'boolean';
    if (chiBat) {
      const tv = await prisma.chatTacVu.update({
        where: { id: cu.id },
        // Bật lại ⇒ tính lại lần tới từ BÂY GIỜ (không chạy bù những lần đã lỡ lúc tắt).
        data: { bat: b.bat as boolean, ...(b.bat ? { lanToi: tinhLanToi(cu.lich as 'ngay' | 'tuan', cu.gio, cu.thu) } : {}) },
      });
      res.json({ success: true, data: tv });
      return;
    }
    const v = kiemDauVao({ mau: cu.mau, ten: cu.ten, chuDe: cu.chuDe, loiNhac: cu.mau === 'tu-dat' ? cu.loiNhac : undefined, lich: cu.lich, gio: cu.gio, thu: cu.thu, ...b });
    const tv = await prisma.chatTacVu.update({
      where: { id: cu.id },
      data: { ...v, ...(typeof b.bat === 'boolean' ? { bat: b.bat } : {}), lanToi: tinhLanToi(v.lich, v.gio, v.thu) },
    });
    res.json({ success: true, data: tv });
  } catch (error) {
    next(error);
  }
});

router.delete('/chat/tac-vu/:id', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { count } = await prisma.chatTacVu.deleteMany({ where: { id: req.params.id, userId: req.userId } });
    res.json({ success: true, data: { daXoa: count > 0 } });
  } catch (error) {
    next(error);
  }
});

router.post('/chat/tac-vu/:id/chay', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const tv = await prisma.chatTacVu.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!tv) throw new AppError('Không tìm thấy tác vụ', 404, 'TAC_VU_404');
    if (tv.lanCuoi && Date.now() - tv.lanCuoi.getTime() < 120_000) throw new AppError('Vừa chạy xong — thử lại sau 2 phút', 429, 'TAC_VU_VUA_CHAY');
    const kq = await chayTacVu(tv.id);
    if (!kq.ok) throw new AppError(kq.loi ?? 'Chạy hỏng', 502, 'TAC_VU_HONG');
    const moi = await prisma.chatTacVu.findUnique({ where: { id: tv.id } });
    res.json({ success: true, data: moi });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/ai/chat/kho-ma?ten=owner/name — xem trước kho GitHub công khai cho phiên Code (10/11/2026)
// ════════════════════════════════════════════════════════════════
router.get('/chat/kho-ma', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const ten = docTenKho(req.query.ten);
    if (!ten) throw new AppError('Tên kho không hợp lệ — dạng owner/ten-kho hoặc link github.com', 400, 'INVALID_REPO');
    const k = await layKhoMa(ten);
    res.json({ success: true, data: { ten: k.ten, moTa: k.moTa, nhanh: k.nhanh, ngonNgu: k.ngonNgu, sao: k.sao, soMuc: k.cay.length, url: k.url } });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// POST /api/v1/ai/chat/sync
// Non-streaming fallback
// ════════════════════════════════════════════════════════════════
router.post('/chat/sync', optionalAuth, ...chongSpamKhach(), quotaMiddleware(), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { message, sessionId, documentType, topK } = req.body as ChatMessageDto;

    if (typeof message !== 'string' || !message.trim()) {
      throw new AppError('Message is required', 400, 'MISSING_MESSAGE');
    }
    // Cùng trần và cùng hạn mức (khách tính theo IP) với `/chat`.
    if (message.length > 10000) throw new AppError('Tin nhắn quá dài — tối đa 10.000 ký tự.', 400, 'MESSAGE_TOO_LONG');

    const result = await aiService.sendChat({
      userId: req.userId,
      sessionId: await phienDuocGhi(sessionId, req.userId),
      message: message.trim(),
      documentType,
      topK: topK ?? 5,
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/ai/chat/sessions
// ════════════════════════════════════════════════════════════════
router.get('/chat/sessions', optionalAuth, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const folderId = typeof req.query.folderId === 'string' ? req.query.folderId : undefined;
    // `?archived=1` mở màn lưu trữ. Mặc định (thiếu tham số) là danh sách
    // thường — app cũ đang cài trên máy người dùng không gửi cờ này, và nó
    // phải tiếp tục thấy đúng thứ nó vẫn thấy.
    const luuTru = req.query.archived === '1' || req.query.archived === 'true';
    const sessions = await aiService.getSessions(req.userId, folderId, luuTru);
    res.json({ success: true, data: sessions });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// POST /api/v1/ai/chat/sessions
// ════════════════════════════════════════════════════════════════
router.post('/chat/sessions', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { title } = req.body;
    const result = await aiService.createSession(req.userId, title);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// THƯ MỤC CHAT — gom cuộc theo chủ đề
//
// Vì sao cần: người dùng hỏi nhiều chủ đề trong một danh sách phẳng, và sau
// vài chục cuộc thì tìm lại một câu cũ là bới đống. Thư mục cho họ tự chia.
//
// Tất cả đều `authenticate` (KHÔNG phải `optionalAuth`): thư mục là của một
// người cụ thể, khách vãng lai không có gì để gom.
// ════════════════════════════════════════════════════════════════
router.get('/chat/folders', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const ds = await prisma.chatFolder.findMany({
      where: { userId: req.userId },
      include: { _count: { select: { sessions: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    res.json({ success: true, data: ds });
  } catch (error) { next(error); }
});

router.post('/chat/folders', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const ten = String((req.body as { ten?: unknown }).ten ?? '').trim().slice(0, 80);
    if (!ten) throw new AppError('Tên thư mục không được để trống', 400, 'BAD_NAME');
    const mau = typeof (req.body as { mau?: unknown }).mau === 'string'
      ? String((req.body as { mau: string }).mau).slice(0, 16)
      : null;

    // Trùng tên ⇒ trả về CHÍNH thư mục đang có, không tạo thêm và cũng không
    // ném lỗi. Người dùng gõ lại một cái tên họ đã có nghĩa là họ muốn dùng nó.
    const daCo = await prisma.chatFolder.findFirst({ where: { userId: req.userId, ten } });
    if (daCo) { res.status(200).json({ success: true, data: daCo }); return; }

    const moi = await prisma.chatFolder.create({ data: { userId: req.userId, ten, mau } });
    res.status(201).json({ success: true, data: moi });
  } catch (error) { next(error); }
});

router.delete('/chat/folders/:folderId', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { folderId } = req.params;
    // Kiểm chủ sở hữu TRƯỚC KHI xoá — thiếu bước này thì bất kỳ ai biết id là
    // xoá được thư mục của người khác.
    const tm = await prisma.chatFolder.findFirst({ where: { id: folderId, userId: req.userId } });
    if (!tm) throw new AppError('Không tìm thấy thư mục', 404, 'NOT_FOUND');

    // Cuộc bên trong KHÔNG bị xoá — FK là ON DELETE SET NULL, chúng rơi về
    // "Chưa phân loại". Xoá theo là biến một cú bấm dọn nhãn thành mất hàng
    // chục cuộc hội thoại.
    await prisma.chatFolder.delete({ where: { id: folderId } });
    res.json({ success: true, data: { deleted: true } });
  } catch (error) { next(error); }
});

/** Chuyển một cuộc vào thư mục (hoặc bỏ ra ngoài khi `folderId` là null). */
router.patch('/chat/sessions/:sessionId/folder', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { sessionId } = req.params;
    const raw = (req.body as { folderId?: unknown }).folderId;
    const folderId = typeof raw === 'string' && raw ? raw : null;

    const phien = await prisma.chatSession.findFirst({ where: { id: sessionId, userId: req.userId } });
    if (!phien) throw new AppError('Không tìm thấy cuộc trò chuyện', 404, 'NOT_FOUND');

    if (folderId) {
      const tm = await prisma.chatFolder.findFirst({ where: { id: folderId, userId: req.userId } });
      if (!tm) throw new AppError('Không tìm thấy thư mục', 404, 'NOT_FOUND');
    }
    const moi = await prisma.chatSession.update({ where: { id: sessionId }, data: { folderId } });
    res.json({ success: true, data: moi });
  } catch (error) { next(error); }
});

/**
 * ĐỔI TÊN · GHIM · LƯU TRỮ — một route cho cả ba.
 *
 * Ba thao tác này đều là "sửa một cột của chính cuộc đó", nên gộp vào một
 * PATCH thay vì ba đường riêng. Mỗi trường VẮNG MẶT nghĩa là không đụng tới —
 * gửi `{ pinned: true }` không được phép xoá mất tiêu đề.
 *
 * ⚠️ `title: null` và `title` vắng mặt là HAI ý khác nhau, nên phải phân biệt
 * bằng `in` chứ không bằng `?? undefined`. Bản đầu tôi viết `?? undefined` và
 * nó biến "xoá tên đi" thành "không làm gì" — im lặng, không lỗi.
 */
router.patch('/chat/sessions/:sessionId', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { sessionId } = req.params;
    const than = (req.body ?? {}) as { title?: unknown; pinned?: unknown; archived?: unknown };

    const phien = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId: req.userId },
      select: { id: true },
    });
    if (!phien) throw new AppError('Không tìm thấy cuộc trò chuyện', 404, 'NOT_FOUND');

    const dl: { title?: string | null; pinned?: boolean; archivedAt?: Date | null } = {};
    if ('title' in than) {
      const t = typeof than.title === 'string' ? than.title.trim().slice(0, 255) : '';
      // Tên rỗng ⇒ trả về `null` để máy chủ hiện lại tên mặc định, thay vì lưu
      // một chuỗi trắng làm cả danh sách có một dòng không nhãn.
      dl.title = t || null;
    }
    if (typeof than.pinned === 'boolean') dl.pinned = than.pinned;
    if (typeof than.archived === 'boolean') dl.archivedAt = than.archived ? new Date() : null;

    if (Object.keys(dl).length === 0) {
      throw new AppError('Không có gì để đổi', 400, 'NOTHING_TO_UPDATE');
    }

    const moi = await prisma.chatSession.update({ where: { id: sessionId }, data: dl });
    res.json({ success: true, data: moi });
  } catch (error) { next(error); }
});

/**
 * QUAY LUI — bỏ tin nhắn từ một chỗ trở đi.
 *
 * Bản web/app gửi ngữ cảnh bằng mảng `history` của CHÍNH nó, nên cắt ở màn
 * hình là đủ để model quên. Nhưng máy chủ vẫn giữ nguyên phần đuôi, và mở lại
 * cuộc đó ngày mai thì đoạn tưởng đã bỏ hiện lại nguyên vẹn — người dùng thấy
 * nút quay lui "không ăn", chỉ là chậm một ngày.
 *
 * ⚠️ Đây là XOÁ THẬT, không có đường lùi. Chấp nhận được vì đúng là thứ người
 * dùng vừa yêu cầu ("bỏ từ đây trở đi"), nhưng cũng chính vì thế mà nút "Tách
 * nhánh" phải nằm ngay bên cạnh: ai muốn giữ lại đường cũ thì bấm cái kia.
 */
router.post('/chat/sessions/:sessionId/cat', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { sessionId } = req.params;
    const raw = (req.body as { tuChiSo?: unknown })?.tuChiSo;
    const tuChiSo = typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 ? raw : null;
    if (tuChiSo === null) throw new AppError('Thiếu vị trí cắt', 400, 'BAD_INDEX');

    const phien = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId: req.userId },
      select: { id: true },
    });
    if (!phien) throw new AppError('Không tìm thấy cuộc trò chuyện', 404, 'NOT_FOUND');

    const tin = await prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      select: { id: true },
    });
    const boDi = tin.slice(tuChiSo).map((m) => m.id);
    if (boDi.length === 0) { res.json({ success: true, data: { daXoa: 0 } }); return; }

    const r = await prisma.chatMessage.deleteMany({ where: { id: { in: boDi } } });
    res.json({ success: true, data: { daXoa: r.count } });
  } catch (error) { next(error); }
});

/**
 * TÁCH NHÁNH — nhân bản một cuộc thành cuộc mới.
 *
 * Hai chỗ dùng, cùng một đường:
 *   • menu ⋮ trong thanh bên  → chép TRỌN cuộc
 *   • nút "Tách nhánh từ đây" dưới một tin nhắn → chép tới ĐÚNG tin đó
 *
 * Vì sao cần: người dùng muốn thử một hướng khác mà KHÔNG mất mạch cũ. Gõ
 * thêm "quên phần trên đi" thì phần trên vẫn nằm trong ngữ cảnh và vẫn kéo
 * model về hướng cũ — đó chính là lý do quay lui tồn tại. Tách nhánh là bản
 * KHÔNG PHÁ: cuộc gốc còn nguyên.
 *
 * ⚠️ Chép `createdAt` của từng tin. Để Prisma tự đặt `now()` thì mọi tin
 * trong bản sao mang cùng một mốc thời gian, và `orderBy: createdAt` sau đó
 * trả về thứ tự tuỳ hứng — hội thoại xáo trộn câu hỏi với câu trả lời.
 */
router.post('/chat/sessions/:sessionId/fork', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { sessionId } = req.params;
    /*
     * `denChiSo` = chép ĐÚNG ngần này tin đầu tiên, tức mọi thứ TRƯỚC tin thứ
     * `denChiSo` (đếm từ 0). Vắng mặt = chép trọn cuộc.
     *
     * Vì sao đếm bằng CHỈ SỐ chứ không bằng id tin: lượt vừa gửi xong chưa
     * được nạp lại từ máy chủ nên client chưa biết id của nó, mà "tách nhánh
     * từ đây" phải bấm được ngay trên tin vừa gửi. Chỉ số thì client luôn có.
     */
    const raw = (req.body as { denChiSo?: unknown })?.denChiSo;
    const denChiSo = typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 ? raw : null;

    const goc = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId: req.userId },
      select: { id: true, title: true, folderId: true },
    });
    if (!goc) throw new AppError('Không tìm thấy cuộc trò chuyện', 404, 'NOT_FOUND');

    const tin = denChiSo === 0 ? [] : await prisma.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      take: denChiSo === null ? 500 : Math.min(denChiSo, 500),
    });

    const idMoi = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    /*
     * Tách nhánh CỦA một bản nhánh phải ĐẾM SỐ, không chồng đuôi — nếu không
     * thì sau ba lần là "A (nhánh) (nhánh) (nhánh)". Cùng luật với bản desktop
     * (`tenNhanh` trong `desktop/src/main/agent/phien.ts`); hai bên lệch nhau
     * thì cùng một thao tác cho ra hai cái tên khác nhau tuỳ chỗ bấm.
     */
    const tenCu = goc.title?.trim() || 'Cuộc trò chuyện';
    const mNhanh = /^(.*) \(nhánh(?: (\d+))?\)$/.exec(tenCu);
    const tenGoc = mNhanh ? `${mNhanh[1]} (nhánh ${Number(mNhanh[2] ?? '1') + 1})` : `${tenCu} (nhánh)`;
    await prisma.$transaction(async (tx) => {
      await tx.chatSession.create({
        data: {
          id: idMoi,
          userId: req.userId,
          // Nhãn nói rõ đây là bản tách — hai dòng trùng tên trong danh sách
          // thì người dùng mở nhầm và tưởng bản sao không được tạo.
          title: tenGoc.slice(0, 255),
          folderId: goc.folderId,
        },
      });
      if (tin.length > 0) {
        await tx.chatMessage.createMany({
          data: tin.map((m) => ({
            sessionId: idMoi,
            role: m.role,
            content: m.content,
            tokenCount: m.tokenCount,
            createdAt: m.createdAt,
          })),
        });
      }
    });

    res.status(201).json({ success: true, data: { sessionId: idMoi, soTin: tin.length } });
  } catch (error) { next(error); }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/ai/chat/history/:sessionId
// ════════════════════════════════════════════════════════════════
router.get('/chat/history/:sessionId', optionalAuth, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId) throw new AppError('Session ID required', 400);

    // Ownership check (mirror of the DELETE route): a session that belongs
    // to a user may only be read by that user. Anonymous sessions
    // (userId = null, created before login) stay readable by anyone holding
    // the id — that's the anonymous chat case. Without this an IDOR let any
    // caller read another user's conversation by its session id.
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
      select: { userId: true },
    });
    if (session?.userId && session.userId !== req.user?.userId) {
      throw new AppError('You are not allowed to view this session', 403, 'FORBIDDEN');
    }

    const messages = await aiService.getChatHistory(sessionId);
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// Xoá nhiều cuộc một lần (10/11/2026) — người dùng từng phải xoá từng cuộc một.
//   POST /chat/sessions/xoa-nhieu  { ids: string[] }  — tối đa 200, chỉ cuộc CỦA MÌNH
//   POST /chat/sessions/xoa-trong                      — mọi cuộc của mình chưa có tin nhắn nào
// ════════════════════════════════════════════════════════════════
router.post('/chat/sessions/xoa-nhieu', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const raw = (req.body as { ids?: unknown }).ids;
    const ids = Array.isArray(raw) ? [...new Set(raw.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 80))] : [];
    if (ids.length === 0) throw new AppError('Chưa chọn cuộc trò chuyện nào', 400, 'MISSING_IDS');
    if (ids.length > 200) throw new AppError('Tối đa 200 cuộc mỗi lần', 400, 'TOO_MANY_IDS');
    const cuaMinh = await prisma.chatSession.findMany({ where: { id: { in: ids }, userId: req.userId }, select: { id: true } });
    let soXoa = 0;
    for (const p of cuaMinh) {
      const kq = await aiService.deleteSession(p.id);
      if (kq.deleted) soXoa++;
    }
    res.json({ success: true, data: { soXoa } });
  } catch (error) {
    next(error);
  }
});

router.post('/chat/sessions/xoa-trong', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { count } = await prisma.chatSession.deleteMany({ where: { userId: req.userId, messages: { none: {} } } });
    res.json({ success: true, data: { soXoa: count } });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// DELETE /api/v1/ai/chat/sessions/:sessionId
// ════════════════════════════════════════════════════════════════
router.delete('/chat/sessions/:sessionId', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId) throw new AppError('Session ID required', 400, 'MISSING_SESSION_ID');

    // 10/11/2026: KHÔNG còn bỏ qua mã `local_…` — web từng lưu cuộc thật dưới mã đó, bỏ qua là "xoá" xong
    // tải lại cuộc vẫn còn. Mã chỉ-ở-máy không có trong CSDL ⇒ nhánh "already removed" bên dưới (vẫn idempotent).

    // Verify ownership: a user can only delete their own session.
    const session = await prisma.chatSession.findUnique({
      where: { id: sessionId },
      select: { id: true, userId: true },
    });
    if (!session) {
      // Idempotent: pretend we deleted it. A second tab racing
      // with this one shouldn't surface as a 500 to the user.
      res.json({ success: true, message: 'Session already removed' });
      return;
    }
    if (session.userId && session.userId !== req.user?.userId) {
      throw new AppError('You are not allowed to delete this session', 403, 'FORBIDDEN');
    }

    await aiService.deleteSession(sessionId);
    res.json({ success: true, message: 'Session deleted' });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// POST /api/v1/ai/feedback
// ════════════════════════════════════════════════════════════════
router.post('/feedback', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { messageId, rating, feedbackType, comment } = req.body;

    if (!messageId) throw new AppError('messageId required', 400, 'MISSING_MESSAGE_ID');
    if (!rating || rating < 1 || rating > 5) {
      throw new AppError('rating must be 1-5', 400, 'INVALID_RATING');
    }
    if (!feedbackType) throw new AppError('feedbackType required', 400, 'MISSING_FEEDBACK_TYPE');

    const result = await aiService.submitFeedback({
      messageId,
      userId: req.userId,
      rating,
      feedbackType,
      comment,
    });

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/ai/usage
// ════════════════════════════════════════════════════════════════
/**
 * MỨC DÙNG CỦA CHÍNH NGƯỜI ĐANG ĐĂNG NHẬP — hai ví, tách theo mảng.
 *
 * ⚠️ KHÔNG nhận `userId` từ query. Nhận vào là mở một đường cho bất kỳ ai đọc
 * mức chi tiêu của người khác — đây là dữ liệu tài chính cá nhân, và đường ấy
 * không có lý do nào để tồn tại: người dùng chỉ cần xem của chính mình.
 */
router.get('/usage', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { xemViTien } = await import('../services/agent/viTien.js');
    const [code, chat] = await Promise.all([
      xemViTien(req.userId, 'code'),
      xemViTien(req.userId, 'chat'),
    ]);
    res.json({
      success: true,
      message: 'ok',
      data: { code, chat },
    });
  } catch (err) { next(err); }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/ai/feedback/stats
// ════════════════════════════════════════════════════════════════
router.get('/feedback/stats', authenticate, async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const stats = await aiService.getFeedbackStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/analytics/generation
// Live pulse of the bulk content generators (My Language, interview deepen, the
// EN backfill). Read-only aggregates over the existing LLM call log — the
// generators run detached on the VPS and write there already, so nothing has to
// change on their side and nothing here can disturb them.
// ════════════════════════════════════════════════════════════════
router.get('/analytics/generation', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    res.json({ success: true, data: await getGenStats() });
  } catch (err) { next(err); }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/admin/llm-config
// Cổng nào, khoá có chưa, tính năng nào ăn model nào, hôm nay tiêu bao nhiêu
// và còn cách trần bao xa. Đây là câu trả lời cho "tại sao tính năng X im" mà
// không phải SSH vào VPS đọc biến môi trường.
// KHÔNG trả về khoá — chỉ nói có hay không.
// ════════════════════════════════════════════════════════════════
router.get('/admin/llm-config', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const [{ allPurposeModels, gatewayConfigured, gatewayRoot }, { todaySpendUsd, softCapUsd, hardCapUsd }, { isForceStatic, backgroundLlmEnabled }, { thongKe: hangDoiThongKe }] = await Promise.all([
      import('../services/llm/gateway.js'),
      import('../services/llm/budget.js'),
      import('../services/interview/llm/index.js'),
      import('../services/llm/hangDoi.js'),
    ]);
    const spentUsd = await todaySpendUsd(true);
    const soft = softCapUsd();
    const hard = hardCapUsd();
    res.json({
      success: true,
      data: {
        gateway: { baseUrl: gatewayRoot(), hasKey: gatewayConfigured(), forceStatic: isForceStatic() },
        // Việc chạy nền: hai công tắc, cả hai mặc định TẮT.
        backgroundJobs: {
          llmEnabled: backgroundLlmEnabled(),
          newsAutopost: String(process.env.TECH_NEWS_AUTOPOST ?? 'false').toLowerCase() === 'true',
          note: 'Tắt = không có gì gọi AI khi không có người bấm. Bật bằng LLM_BACKGROUND_ENABLED / TECH_NEWS_AUTOPOST.',
        },
        budget: {
          spentUsdToday: Number(spentUsd.toFixed(4)),
          softCapUsd: soft,
          hardCapUsd: hard,
          backgroundBlocked: soft > 0 && spentUsd >= soft,
          allBlocked: hard > 0 && spentUsd >= hard,
          note: 'Chi phí là ƯỚC LƯỢNG theo giá niêm yết của nhà cung cấp gốc — cổng gộp không công khai giá.',
        },
        // Máy nhà có ĐÚNG MỘT luồng — không có bảng này thì "web chậm" và
        // "máy nhà đang bận" trông giống hệt nhau từ phía ngoài.
        hangDoiMayNha: hangDoiThongKe(),
        models: allPurposeModels(),
      },
    });
  } catch (err) { next(err); }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/analytics/feature-users?feature=interview|language|cv
// Who is spending Pro AI on what: per user, per feature — calls, tokens in/out,
// cost, first/last use, and a breakdown by task. Read-only.
// ════════════════════════════════════════════════════════════════
router.get('/analytics/feature-users', authenticate, requireAdmin(), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const f = String(req.query.feature ?? '');
    if (f !== 'interview' && f !== 'language' && f !== 'cv') {
      throw new AppError('feature must be interview | language | cv', 400, 'INVALID_FEATURE');
    }
    res.json({ success: true, data: await getFeatureUsers(f) });
  } catch (err) { next(err); }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/ai/analytics/overview
// ════════════════════════════════════════════════════════════════
router.get('/analytics/overview', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const [sessionCount, messageCount, userMsgCount, tokenAgg, identifiedSessions, recentMsgs] = await Promise.all([
      prisma.chatSession.count(),
      prisma.chatMessage.count(),
      prisma.chatMessage.count({ where: { role: 'user' } }),
      prisma.chatMessage.aggregate({ _sum: { tokenCount: true } }),
      prisma.chatSession.count({ where: { userId: { not: null } } }),
      // Real response time: user→assistant gap within a session, over recent msgs.
      prisma.chatMessage.findMany({
        orderBy: { createdAt: 'desc' },
        take: 2000,
        select: { sessionId: true, role: true, createdAt: true },
      }),
    ]);

    const bySession = new Map<string, Array<{ role: string; t: number }>>();
    for (const m of recentMsgs) {
      const arr = bySession.get(m.sessionId) ?? [];
      arr.push({ role: m.role, t: m.createdAt.getTime() });
      bySession.set(m.sessionId, arr);
    }
    const diffs: number[] = [];
    for (const arr of bySession.values()) {
      arr.sort((a, b) => a.t - b.t);
      for (let i = 1; i < arr.length; i++) {
        if (arr[i - 1].role === 'user' && arr[i].role === 'assistant') {
          const d = arr[i].t - arr[i - 1].t;
          if (d > 0 && d < 300000) diffs.push(d);
        }
      }
    }
    const avgResponseTimeMs = diffs.length ? Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length) : 0;

    res.json({
      success: true,
      data: {
        totalSessions: sessionCount,
        totalMessages: messageCount,
        totalUserMessages: userMsgCount,
        totalTokens: tokenAgg._sum.tokenCount ?? 0,
        avgResponseTimeMs,
        avgResponseTime: avgResponseTimeMs, // back-compat
        identifiedSessions,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/admin/usage/users
// Per-user chat usage (messages, tokens, sessions) + Pro/Max status — so admins
// can manage who's using the Pro/Max tiers and how heavily.
// ════════════════════════════════════════════════════════════════
router.get('/admin/usage/users', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const [msgAgg, sessions] = await Promise.all([
      prisma.chatMessage.groupBy({ by: ['sessionId'], _count: { _all: true }, _sum: { tokenCount: true } }),
      prisma.chatSession.findMany({ where: { userId: { not: null } }, select: { id: true, userId: true, updatedAt: true } }),
    ]);
    const sessMap = new Map(sessions.map((s) => [s.id, s]));
    const perUser = new Map<number, { messages: number; tokens: number; sessions: number; lastActive: number }>();
    for (const g of msgAgg) {
      const s = sessMap.get(g.sessionId);
      if (!s?.userId) continue;
      const u = perUser.get(s.userId) ?? { messages: 0, tokens: 0, sessions: 0, lastActive: 0 };
      u.messages += g._count._all;
      u.tokens += g._sum.tokenCount ?? 0;
      u.sessions += 1;
      u.lastActive = Math.max(u.lastActive, s.updatedAt.getTime());
      perUser.set(s.userId, u);
    }
    const userIds = [...perUser.keys()];
    const users = userIds.length
      ? await prisma.user.findMany({
          where: { id: { in: userIds } },
          select: { id: true, username: true, email: true, isPro: true, proExpiresAt: true },
        })
      : [];
    const uMap = new Map(users.map((u) => [u.id, u]));
    const rows = userIds
      .map((id) => {
        const agg = perUser.get(id)!;
        const u = uMap.get(id);
        return {
          userId: id,
          username: u?.username ?? null,
          email: u?.email ?? null,
          isPro: !!u?.isPro,
          proExpiresAt: u?.proExpiresAt ?? null,
          messages: agg.messages,
          tokens: agg.tokens,
          sessions: agg.sessions,
          lastActive: new Date(agg.lastActive).toISOString(),
        };
      })
      .sort((a, b) => b.tokens - a.tokens)
      .slice(0, 100);
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/admin/config
// ════════════════════════════════════════════════════════════════
router.get('/admin/config', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const config = await aiService.getConfig();
    res.json({ success: true, data: config });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: PUT /api/v1/ai/admin/config/:key
// ════════════════════════════════════════════════════════════════
router.put('/admin/config/:key', authenticate, requireAdmin(), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { key } = req.params;
    const { value, description } = req.body;

    const result = await aiService.updateConfig(key, value, description, req.userId);

    // Reset model if chat_model changed
    if (key === 'chat_model') {
      aiService.resetOpenAI();
    }

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/admin/stats
// ════════════════════════════════════════════════════════════════
router.get('/admin/stats', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const [feedbackStats, config, chunksPage] = await Promise.all([
      aiService.getFeedbackStats(),
      aiService.getConfig(),
      aiService.getAllChunks(),
    ]);

    res.json({
      success: true,
      data: {
        feedback: feedbackStats,
        config,
        totalChunks: chunksPage.total,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: POST /api/v1/ai/admin/documents/upload-files
// Bulk upload .md / .txt files → index into RAG store
// Multipart fields: files (1..N), documentType (optional, defaults to 'custom'),
//                   documentIdPrefix (optional, defaults to file basename)
// ════════════════════════════════════════════════════════════════
router.post(
  '/admin/documents/upload-files',
  authenticate,
  requireAdmin(),
  textUpload.array('files', 20),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files || files.length === 0) {
        throw new AppError('No files uploaded (field "files")', 400, 'NO_FILES');
      }
      const documentType = (req.body.documentType as string) || 'custom';
      const documentIdPrefix = (req.body.documentIdPrefix as string) || '';

      const results: Array<{
        fileName: string;
        documentId: string;
        documentType: string;
        chunksCreated: number;
        bytes: number;
      }> = [];

      const errors: Array<{ fileName: string; error: string }> = [];

      for (const file of files) {
        try {
          // Derive documentId from filename (strip extension, kebab-case it)
          const baseName = file.originalname.replace(/\.[^.]+$/, '').trim();
          const safeName = baseName
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 60) || 'unnamed';
          const documentId = documentIdPrefix
            ? `${documentIdPrefix}-${safeName}`
            : safeName;

          const content = file.buffer.toString('utf-8').trim();
          if (!content) {
            errors.push({ fileName: file.originalname, error: 'Empty file' });
            continue;
          }

          const result = await aiService.indexDocument({
            documentId,
            documentType,
            content,
            metadata: {
              source: 'bulk_upload',
              fileName: file.originalname,
              fileSizeBytes: file.size,
              uploadedAt: new Date().toISOString(),
            },
          });

          results.push({
            fileName: file.originalname,
            documentId,
            documentType,
            chunksCreated: result.chunksCreated,
            bytes: file.size,
          });
        } catch (err) {
          errors.push({
            fileName: file.originalname,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }

      const totalChunks = results.reduce((s, r) => s + r.chunksCreated, 0);

      res.status(201).json({
        success: true,
        data: {
          uploaded: results.length,
          failed: errors.length,
          totalChunks,
          results,
          errors,
        },
        message: `Uploaded ${results.length}/${files.length} files, indexed ${totalChunks} chunks`,
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// ADMIN: POST /api/v1/ai/admin/documents/backfill-embeddings
// Re-compute embeddings for chunks that don't have one yet.
// Run once after deploying the embedding feature to populate the
// 17 chunks that were indexed before embeddings existed.
// ════════════════════════════════════════════════════════════════
router.post('/admin/documents/backfill-embeddings', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const result = await aiService.backfillMissingEmbeddings();
    res.json({
      success: true,
      data: result,
      message: `Scanned ${result.scanned} chunks: ${result.embedded} embedded, ${result.failed} failed`,
    });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: POST /api/v1/ai/admin/documents
// Index document into RAG store
// ════════════════════════════════════════════════════════════════
router.post('/admin/documents', authenticate, requireAdmin(), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { documentId, documentType, content, metadata } = req.body;

    if (!documentId || !documentType || !content) {
      throw new AppError('documentId, documentType, content required', 400, 'MISSING_FIELDS');
    }

    const result = await aiService.indexDocument({ documentId, documentType, content, metadata });

    res.status(201).json({
      success: true,
      data: result,
      message: `Indexed ${result.chunksCreated} chunks`,
    });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: GET /api/v1/ai/admin/documents
// List all document chunks
// ════════════════════════════════════════════════════════════════
router.get('/admin/documents', authenticate, requireAdmin(), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { documentType, page, pageSize } = req.query;
    const result = await aiService.getAllChunks(
      documentType as string | undefined,
      page ? parseInt(page as string, 10) : 1,
      pageSize ? parseInt(pageSize as string, 10) : 50,
    );
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// ADMIN: DELETE /api/v1/ai/admin/documents/:documentId
// Delete all chunks belonging to a single document (by documentId + documentType)
// ════════════════════════════════════════════════════════════════
router.delete('/admin/documents/:documentId', authenticate, requireAdmin(), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const { documentId } = req.params;
    const { documentType } = req.query;

    if (!documentId) throw new AppError('documentId is required', 400);
    if (!documentType || typeof documentType !== 'string') {
      throw new AppError('documentType query param is required', 400);
    }

    const deleted = await prisma.documentChunk.deleteMany({
      where: {
        documentId,
        documentType,
      },
    }).catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('does not exist') || (msg.includes('relation') && msg.includes('does not exist'))) {
        return { count: 0 };
      }
      throw err;
    });

    res.json({
      success: true,
      data: { deleted: deleted.count },
      message: `Deleted ${deleted.count} chunks for ${documentId}`,
    });
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// ADMIN: DELETE /api/v1/ai/admin/knowledge/clear-all
// Clear all RAG chunks
// ════════════════════════════════════════════════════════════════
router.delete('/admin/knowledge/clear-all', authenticate, requireAdmin(), async (_req: any, res: Response<ApiResponse>, next) => {
  try {
    const { deleted } = await aiService.clearAllChunks();
    res.json({ success: true, message: `Cleared ${deleted} chunks` });
  } catch (error) {
    next(error);
  }
});

export default router;
