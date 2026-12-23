/**
 * Hàm THUẦN của bot Messenger (không mạng, không DB) — test ở fbBot.test.ts.
 */
import crypto from 'node:crypto';
import { EMAIL_HO_TRO, LIEN_KET } from '../kienThucCuongThai/index.js';

// ─── Chữ ký webhook ─────────────────────────────────────────────────────────

/**
 * Kiểm `X-Hub-Signature-256: sha256=<hex>` = HMAC-SHA256(appSecret, THÂN GỐC). So sánh timing-safe.
 * Thiếu header / sai định dạng / lệch độ dài ⇒ false (không ném).
 */
export function kiemChuKy(raw: Buffer, header: string | undefined | null, appSecret: string): boolean {
  if (!header || !appSecret) return false;
  const m = /^sha256=([0-9a-f]{64})$/i.exec(header.trim());
  if (!m) return false;
  const mongDoi = crypto.createHmac('sha256', appSecret).update(raw).digest();
  const nhan = Buffer.from(m[1]!, 'hex');
  return nhan.length === mongDoi.length && crypto.timingSafeEqual(nhan, mongDoi);
}

export function kyThan(raw: Buffer | string, appSecret: string): string {
  return `sha256=${crypto.createHmac('sha256', appSecret).update(raw).digest('hex')}`;
}

// ─── Chuẩn hoá chữ ──────────────────────────────────────────────────────────

/** Thường hoá, bỏ dấu tiếng Việt, bỏ dấu câu, gộp khoảng trắng. */
export function chuanHoa(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 4 câu hỏi gợi ý (FAQ) đã bật sẵn trên trang — Meta tự trả lời, bot phải IM để không trả lời lần hai. */
export const FAQ_MAC_DINH = [
  'CT Work là gì?',
  'CT Language học được gì?',
  'cuongthai.com có những gì?',
  'Mình cần hỗ trợ / báo lỗi',
];

/** Tin nhắn khớp ĐÚNG một câu FAQ (sau chuẩn hoá) — không phải "chứa". */
export function khopFaq(text: string, them: string[] = []): boolean {
  const t = chuanHoa(text);
  if (!t) return false;
  return [...FAQ_MAC_DINH, ...them].some((q) => chuanHoa(q) === t);
}

// ─── Ý định "gặp người thật" ────────────────────────────────────────────────

const AI_LA_NGUOI = '(admin|ad|addmin|quan tri vien|quan tri|chu trang|chu page|chu fanpage|chu kenh|nguoi that|con nguoi|nhan vien|tu van vien|nguoi ho tro|nguoi tu van|anh cuong|a cuong|cuong)';
const MAU_GAP_NGUOI: RegExp[] = [
  // "Ad ơi cho mình hỏi…" là câu hỏi THƯỜNG — chỉ bắt khi có động từ "gặp / nói chuyện / liên hệ…" đi trước.
  new RegExp(`\\b(gap|noi chuyen|noi chuyen voi|chat voi|chat cung|lien he|lien he voi|ket noi voi|ket noi|goi|chuyen cho|chuyen sang|chuyen qua) ${AI_LA_NGUOI}\\b`),
  /\b(can|muon) (nguoi that|con nguoi|nhan vien|tu van vien|nguoi ho tro|nguoi tu van)\b/,
  /^(admin|ad|addmin)( oi| a| nhe| voi| dau)*$/,
  /\b(talk|speak|chat) (to|with) (a |an |the |your )?(human|person|real person|real human|admin|agent|someone|representative|staff|owner|support)\b/,
  /\b(connect|transfer) me (to|with) (a |an |the )?(human|person|admin|agent|someone|representative|staff)\b/,
  /\b(human|live) (agent|support|operator)\b/,
  /^(human|real person|agent|admin) ?(please|pls)?$/,
];

export function muonGapNguoi(text: string): boolean {
  const t = chuanHoa(text);
  if (!t || t.length > 300) return false;
  return MAU_GAP_NGUOI.some((re) => re.test(t));
}

// ─── Ý định "xoá dữ liệu của tôi" ───────────────────────────────────────────

const MAU_XOA_DU_LIEU: RegExp[] = [
  /\bxoa (het |toan bo |tat ca )?(du lieu|lich su( tro chuyen| chat)?|thong tin|tin nhan)( cua (toi|minh|em|tui|tao))?\b/,
  /\b(delete|erase|remove|wipe) (all )?(of )?(my )?(data|history|chat history|messages|information|info)\b/,
];

/** Người nhắn đòi xoá dữ liệu bot đã lưu về họ. Chỉ bắt tin ngắn (tránh câu dài tình cờ chứa cụm từ). */
export function muonXoaDuLieu(text: string): boolean {
  const t = chuanHoa(text);
  if (!t || t.length > 120) return false;
  return MAU_XOA_DU_LIEU.some((re) => re.test(t));
}

// ─── Ngôn ngữ ───────────────────────────────────────────────────────────────

export type NgonNgu = 'vi' | 'en';
const DAU_VIET = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const TU_ANH = /\b(the|what|how|is|are|can|could|you|your|i|do|does|price|hello|hi|hey|thanks|thank|please|where|when|which|course|app|free|want|need|learn|my|me|delete|erase|data)\b/;
const TU_VIET_KHONG_DAU = /\b(la|gi|ko|khong|k|minh|ban|cho|hoc|duoc|nhe|oi|em|anh|chi|sao|nao|bao nhieu|co|cua|voi|va|nhu|the nao|lam|giup|hoi|ạ)\b/;

/** Đoán vi/en cho CÂU TRẢ LỜI SOẠN SẴN (LLM tự theo ngôn ngữ người hỏi). Mặc định vi. */
export function doanNgonNgu(text: string): NgonNgu {
  if (DAU_VIET.test(text)) return 'vi';
  const t = chuanHoa(text);
  const anh = (t.match(new RegExp(TU_ANH.source, 'g')) ?? []).length;
  const viet = (t.match(new RegExp(TU_VIET_KHONG_DAU.source, 'g')) ?? []).length;
  return anh > 0 && anh > viet ? 'en' : 'vi';
}

// ─── Câu soạn sẵn ───────────────────────────────────────────────────────────

export type LoaiCau = 'du_phong' | 'gap_nguoi' | 'tep' | 'vuot_tran' | 'xoa_du_lieu';

export function cauSoanSan(loai: LoaiCau, nn: NgonNgu): string {
  const vi: Record<LoaiCau, string> = {
    du_phong:
      'Cảm ơn bạn đã nhắn cho Cuong Hoang Tech! Mình chưa trả lời ngay được câu này, admin sẽ trả lời bạn sớm nhất có thể nhé.',
    gap_nguoi:
      `Mình đã chuyển cuộc trò chuyện cho admin rồi nhé — admin sẽ trả lời bạn trực tiếp tại đây sớm nhất có thể. Bạn cứ nhắn thêm chi tiết trong lúc chờ. Kênh khác: chat hỗ trợ ${LIEN_KET.chatHoTro} hoặc email ${EMAIL_HO_TRO}.`,
    tep:
      'Mình đã nhận được tệp/ảnh bạn gửi. Trợ lý tự động chưa xem được tệp đính kèm, admin sẽ xem và trả lời bạn sớm nhé.',
    xoa_du_lieu:
      'Mình đã xoá toàn bộ lịch sử trò chuyện mà trợ lý tự động lưu về bạn trên máy chủ cuongthai.com. Tin nhắn trong hộp thư Messenger do Facebook lưu — bạn xoá cuộc trò chuyện ngay trong ứng dụng Messenger nhé.',
    vuot_tran:
      `Cảm ơn bạn đã hỏi nhiều như vậy! Các câu tiếp theo admin sẽ trả lời bạn trực tiếp sớm nhất có thể nhé. Cần gấp thì bạn nhắn qua ${LIEN_KET.chatHoTro} hoặc email ${EMAIL_HO_TRO}.`,
  };
  const en: Record<LoaiCau, string> = {
    du_phong:
      "Thanks for messaging Cuong Hoang Tech! I can't answer this one right away — the admin will get back to you as soon as possible.",
    gap_nguoi:
      `I've passed this conversation to the admin — they'll reply to you here as soon as possible. Feel free to add any details meanwhile. Other channels: support chat ${LIEN_KET.chatHoTro} or email ${EMAIL_HO_TRO}.`,
    tep:
      "Got your file/photo, thanks! The automated assistant can't view attachments yet — the admin will take a look and reply soon.",
    xoa_du_lieu:
      "Done — I've deleted all chat history the automated assistant stored about you on the cuongthai.com server. Messages in your Messenger inbox are kept by Facebook; you can delete the conversation in the Messenger app.",
    vuot_tran:
      `Thanks for all your questions! The admin will answer your next messages personally as soon as possible. If it's urgent: ${LIEN_KET.chatHoTro} or email ${EMAIL_HO_TRO}.`,
  };
  return (nn === 'en' ? en : vi)[loai];
}

// ─── Định dạng cho Messenger ────────────────────────────────────────────────

/** Messenger không hiển thị Markdown ⇒ gỡ ký hiệu, giữ link dạng chữ thường. */
export function boMarkdown(s: string): string {
  return s
    .replace(/\[([^[\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g, (_m, t: string, u: string) => (t.trim() === u ? u : `${t} (${u})`))
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|\s)\*([^*\n]+)\*(?=\s|$|[.,!?])/g, '$1$2')
    .replace(/`{1,3}([^`]*)`{1,3}/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*•]\s+/gm, '- ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Tách tin dài (> max ký tự) theo đoạn → dòng → câu → cắt cứng. Messenger nhận tối đa 2000 ký tự/tin. */
export function tachTin(text: string, max = 1900): string[] {
  const t = text.trim();
  if (!t) return [];
  if (t.length <= max) return [t];
  const out: string[] = [];
  let cur = '';
  const day = (p: string, sep: string) => {
    if (!p) return;
    if (p.length > max) {
      if (cur) { out.push(cur); cur = ''; }
      const nho = sep === '\n\n' ? p.split('\n') : sep === '\n' ? p.split(/(?<=[.!?。])\s+/) : null;
      if (nho && nho.length > 1) { for (const x of nho) day(x, sep === '\n\n' ? '\n' : ' '); return; }
      for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max));
      return;
    }
    const ghep = cur ? `${cur}${sep}${p}` : p;
    if (ghep.length <= max) cur = ghep;
    else { out.push(cur); cur = p; }
  };
  for (const doan of t.split(/\n{2,}/)) day(doan, '\n\n');
  if (cur) out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

/** Khoá ngày theo giờ Việt Nam (UTC+7) — `YYYY-MM-DD`. */
export function ngayVN(now: number): string {
  return new Date(now + 7 * 3600_000).toISOString().slice(0, 10);
}
