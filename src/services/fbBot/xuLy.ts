/**
 * Xử lý một lô sự kiện webhook Messenger (đã qua kiểm chữ ký). Mọi phụ thuộc tiêm vào (`PhuThuoc`) ⇒ test chạy với kho
 * RAM + Graph giả + LLM giả, không mạng, không DB. Thứ tự quyết định cho một tin của người nhắn:
 *
 *   echo của trang ─▶ của bot (metadata / mid / app_id) ⇒ bỏ · tự động (FAQ/tin chào, trong khoảng grace) ⇒ bỏ ·
 *                     còn lại = ADMIN trả lời tay ⇒ bot im 12 giờ cho cuộc đó
 *   tin người nhắn ─▶ trùng mid ⇒ bỏ · khớp ĐÚNG câu FAQ ⇒ im (Meta đã trả lời) · đang tạm im ⇒ im ·
 *                     xin gặp người thật ⇒ xác nhận MỘT lần + im 24 giờ · vượt trần giờ/ngày ⇒ báo một lần rồi im ·
 *                     chỉ tệp ⇒ câu "admin sẽ xem" · còn lại ⇒ hỏi AI (lỗi ⇒ câu dự phòng, không bao giờ im lặng)
 */
import { logger } from '../../utils/logger.js';
import type { CauHinhFbBot } from './cauHinh.js';
import { METADATA_BOT, type GuiTin } from './graph.js';
import type { KhoFb, TrangThaiTro } from './kho.js';
import { NGAY_GIU_DU_LIEU, SO_TIN_LICH_SU } from './kho.js';
import { cauSoanSan, doanNgonNgu, khopFaq, muonGapNguoi, muonXoaDuLieu, ngayVN, tachTin, type NgonNgu } from './thuan.js';
import { dungTinChoAi, lamSachTraLoi, taoSystemPrompt, type HoiAi } from './traLoiAi.js';

export const IM_KHI_ADMIN_MS = 12 * 3600_000;
export const IM_KHI_XIN_NGUOI_MS = 24 * 3600_000;
const MOT_GIO = 3600_000;
const MOT_NGAY = 24 * MOT_GIO;
let lanDonCuoi = 0;

/** Dọn cuộc trò chuyện quá hạn — chạy kèm sự kiện, tối đa một lần mỗi 6 giờ (không cần cron riêng). */
async function donDinhKy(d: PhuThuoc): Promise<void> {
  const now = d.now();
  if (now - lanDonCuoi < 6 * MOT_GIO) return;
  lanDonCuoi = now;
  try {
    const n = await d.kho.donCu(new Date(now - NGAY_GIU_DU_LIEU * MOT_NGAY));
    if (n) logger.info('fb-bot: đã xoá cuộc trò chuyện quá hạn', { soCuoc: n, ngay: NGAY_GIU_DU_LIEU });
  } catch (e) {
    logger.warn('fb-bot: dọn dữ liệu cũ hỏng', { err: (e as Error)?.message?.slice(0, 200) });
  }
}

/** Cho test: quên mốc dọn lần trước. */
export function _datLaiDonDinhKy(): void { lanDonCuoi = 0; }

export interface PhuThuoc {
  cauHinh: CauHinhFbBot;
  kho: KhoFb;
  gui: GuiTin;
  hoiAi: HoiAi;
  kienThuc: () => Promise<string>;
  now: () => number;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type SuKien = Record<string, any>;

const duoi = (psid: string) => `…${String(psid).slice(-4)}`;

// Xếp hàng THEO NGƯỜI: hai tin liền nhau (hoặc tin + echo của chính bot) không đọc-ghi chồng lên một bản ghi.
const hang = new Map<string, Promise<void>>();
function xepHang(psid: string, viec: () => Promise<void>): Promise<void> {
  const truoc = hang.get(psid) ?? Promise.resolve();
  const sau = truoc.then(viec, viec).catch((e) => {
    logger.error('fb-bot: xử lý sự kiện hỏng', { psid: duoi(psid), err: (e as Error)?.message?.slice(0, 200) });
  });
  hang.set(psid, sau);
  void sau.finally(() => { if (hang.get(psid) === sau) hang.delete(psid); });
  return sau;
}

export async function xuLyWebhook(body: unknown, d: PhuThuoc): Promise<void> {
  const b = body as SuKien;
  if (!b || b.object !== 'page' || !Array.isArray(b.entry)) return;
  const viec: Promise<void>[] = [];
  for (const entry of b.entry) {
    const pageId = String(entry?.id ?? '');
    for (const ev of Array.isArray(entry?.messaging) ? entry.messaging : []) {
      const psid = ev?.message?.is_echo ? ev?.recipient?.id : ev?.sender?.id;
      if (!psid) continue;
      viec.push(xepHang(String(psid), () => xuLySuKien(ev, pageId, d)));
    }
  }
  await Promise.all(viec);
  if (viec.length) await donDinhKy(d);
}

async function xuLySuKien(ev: SuKien, pageId: string, d: PhuThuoc): Promise<void> {
  if (ev.delivery || ev.read || ev.reaction || ev.optin || (ev.referral && !ev.message && !ev.postback)) return;
  if (ev.message?.is_echo) return xuLyEcho(ev, d);

  const psid = String(ev.sender?.id ?? '');
  if (!psid || psid === pageId) return; // tin từ chính trang

  const msg = ev.message as SuKien | undefined;
  const pb = ev.postback as SuKien | undefined;
  if (!msg && !pb) return;

  const text = String(msg?.text ?? pb?.title ?? '').trim();
  const tep = (Array.isArray(msg?.attachments) ? msg!.attachments : [])
    .filter((a: SuKien) => !a?.payload?.sticker_id && a?.type !== 'fallback');
  if (!text && !tep.length) return; // nhãn dán / nút like ⇒ không trả lời

  const now = d.now();
  const luc = typeof ev.timestamp === 'number' ? ev.timestamp : now;
  const s = await d.kho.lay(psid);
  const mid = typeof msg?.mid === 'string' ? msg.mid : undefined;
  if (mid && s.history.some((h) => h.mid === mid)) return; // Meta gửi lại cùng một tin

  // 0. "Xoá dữ liệu của tôi" ⇒ xoá bản ghi TRƯỚC rồi mới xác nhận, và KHÔNG lưu lại gì (echo mang METADATA_BOT nên không tạo bản ghi mới).
  if (text && !tep.length && muonXoaDuLieu(text)) {
    await d.kho.xoa(psid);
    for (const phan of tachTin(cauSoanSan('xoa_du_lieu', doanNgonNgu(text)))) await d.gui.guiChu(psid, phan);
    logger.info('fb-bot: người nhắn yêu cầu xoá dữ liệu — đã xoá', { psid: duoi(psid) });
    return;
  }

  s.lastUserAt = new Date(luc);
  themLichSu(s, { r: 'u', t: text || '[tệp đính kèm]', at: new Date(luc).toISOString(), ...(mid ? { mid } : {}) });

  // 1. Câu hỏi gợi ý của Meta — Meta đã tự trả lời ⇒ bot im.
  if (text && !tep.length && khopFaq(text, d.cauHinh.faqThem)) {
    await d.kho.luu(s);
    return;
  }
  // 2. Đang tạm im (admin đang trả lời / người nhắn đã xin gặp admin).
  if (s.pausedUntil && s.pausedUntil.getTime() > now) {
    await d.kho.luu(s);
    return;
  }
  const nn: NgonNgu = doanNgonNgu(text || '');
  // 3. Xin gặp người thật ⇒ xác nhận MỘT lần rồi im 24 giờ.
  if (text && muonGapNguoi(text)) {
    await guiVaGhi(s, cauSoanSan('gap_nguoi', nn), d);
    s.pausedUntil = new Date(now + IM_KHI_XIN_NGUOI_MS);
    s.pauseReason = 'USER_HANDOFF';
    await d.kho.luu(s);
    logger.info('fb-bot: người nhắn xin gặp admin — bot im 24 giờ', { psid: duoi(psid) });
    return;
  }
  // 4. Trần tin/giờ/người và tin/ngày cả trang.
  if (!s.hourWindowStart || now - s.hourWindowStart.getTime() >= MOT_GIO) {
    s.hourWindowStart = new Date(now);
    s.hourCount = 0;
  }
  const vuotGio = s.hourCount >= d.cauHinh.maxMoiGio;
  const conNgay = !vuotGio && (await d.kho.tangNgay(ngayVN(now), d.cauHinh.maxMoiNgay));
  if (vuotGio || !conNgay) {
    const daBao = s.limitNotifiedAt && now - s.limitNotifiedAt.getTime() < MOT_GIO;
    if (!daBao) {
      await guiVaGhi(s, cauSoanSan('vuot_tran', nn), d);
      s.limitNotifiedAt = new Date(now);
    }
    await d.kho.luu(s);
    logger.warn('fb-bot: chạm trần tin nhắn', { psid: duoi(psid), loai: vuotGio ? 'gio' : 'ngay' });
    return;
  }
  s.hourCount += 1;

  // 5. Chỉ có tệp ⇒ câu soạn sẵn, không gọi AI.
  if (!text) {
    await guiVaGhi(s, cauSoanSan('tep', nn), d);
    await d.kho.luu(s);
    return;
  }

  // 6. Hỏi AI.
  await d.gui.dangGo(psid);
  let traLoi = '';
  let canAdmin = false;
  try {
    const system = taoSystemPrompt(await d.kienThuc());
    const ra = lamSachTraLoi(await d.hoiAi(system, dungTinChoAi(s.history)));
    traLoi = ra.text;
    canAdmin = ra.canAdmin;
  } catch (e) {
    logger.warn('fb-bot: AI hỏng — gửi câu dự phòng', { psid: duoi(psid), err: (e as Error)?.message?.slice(0, 200) });
  }
  if (!traLoi) traLoi = cauSoanSan('du_phong', nn);
  if (tep.length) traLoi = `${traLoi}\n\n${cauSoanSan('tep', nn)}`;
  if (canAdmin) logger.info('fb-bot: câu hỏi cần admin', { psid: duoi(psid) });
  await guiVaGhi(s, traLoi, d);
  await d.kho.luu(s);
}

async function xuLyEcho(ev: SuKien, d: PhuThuoc): Promise<void> {
  const psid = String(ev.recipient?.id ?? '');
  const msg = ev.message as SuKien;
  if (!psid) return;
  const s = await d.kho.lay(psid);
  const mid = typeof msg.mid === 'string' ? msg.mid : '';
  const appId = msg.app_id != null ? String(msg.app_id) : null;
  // Tin của chính bot.
  if (msg.metadata === METADATA_BOT || (mid && s.botMids.includes(mid)) || (appId && d.cauHinh.appId && appId === d.cauHinh.appId)) return;
  // App tự động khác được khai bỏ qua.
  if (appId && d.cauHinh.appIdBoQua.has(appId)) return;
  // Trả lời TỰ ĐỘNG của Meta (câu FAQ, tin chào) đến ngay sau tin người nhắn / tin bot ⇒ không phải admin gõ tay.
  const luc = typeof ev.timestamp === 'number' ? ev.timestamp : d.now();
  const grace = d.cauHinh.graceEchoGiay * 1000;
  const ganUser = s.lastUserAt && luc - s.lastUserAt.getTime() >= 0 && luc - s.lastUserAt.getTime() < grace;
  const ganBot = s.lastBotAt && luc - s.lastBotAt.getTime() >= 0 && luc - s.lastBotAt.getTime() < grace;
  if (ganUser || ganBot) return;

  // Admin trả lời tay ⇒ bot im 12 giờ cho cuộc này (mỗi tin admin gia hạn lại).
  const den = luc + IM_KHI_ADMIN_MS;
  if (!s.pausedUntil || s.pausedUntil.getTime() < den) {
    s.pausedUntil = new Date(den);
    s.pauseReason = 'ADMIN';
  }
  const t = String(msg.text ?? '').trim();
  if (t) themLichSu(s, { r: 'a', t, at: new Date(luc).toISOString(), ...(mid ? { mid } : {}) });
  await d.kho.luu(s);
  logger.info('fb-bot: admin trả lời tay — bot im 12 giờ', { psid: duoi(psid), appId });
}

function themLichSu(s: TrangThaiTro, h: TrangThaiTro['history'][number]): void {
  s.history.push(h);
  if (s.history.length > SO_TIN_LICH_SU) s.history.splice(0, s.history.length - SO_TIN_LICH_SU);
}

async function guiVaGhi(s: TrangThaiTro, text: string, d: PhuThuoc): Promise<void> {
  const now = d.now();
  s.lastBotAt = new Date(now);
  for (const phan of tachTin(text)) {
    const mid = await d.gui.guiChu(s.psid, phan);
    if (mid) s.botMids.push(mid);
  }
  themLichSu(s, { r: 'b', t: text, at: new Date(now).toISOString() });
}
