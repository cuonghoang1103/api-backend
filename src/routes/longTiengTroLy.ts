/**
 * `POST /api/v1/long-tieng/tro-ly/turn` — Trợ lý AI của app CT Studio chạy bằng CuongMini (15/12/2026).
 *
 * Gắn trong `longTieng.routes.ts` SAU `xacThuc` ⇒ cùng cửa với mọi tuyến long-tieng: `Authorization: Bearer ctlt_…`
 * (mã kết nối, chủ mã phải còn ADMIN) hoặc JWT ADMIN. Hợp đồng giống `/agent/turn` (SSE: start · text · tool_call ·
 * done{append, stop} · error), nhưng:
 *   • model CỐ ĐỊNH CuongMini Default (`cm-default`) — app không chọn được model;
 *   • prompt hệ thống + bộ tool do MÁY CHỦ dựng từ danh sách trắng (`services/longTiengTroLy.ts`);
 *   • tool ngoài danh sách (khai báo hoặc trong lịch sử) ⇒ 400 `TRO_LY_CONG_CU_LA` trước khi mở SSE.
 *   • mặc định BẬT; env `CTLT_TRO_LY_BAT=0` / công tắc admin (`services/longTiengTroLyCongTac.ts`) tắt ⇒ 503 `TRO_LY_TAT`;
 *     trần an toàn `CTLT_TRO_LY_USD_NGAY` / admin (mặc định 5 $/ngày) ⇒ 429 `TRO_LY_HET_TRAN_NGAY`. `GET /long-tieng/tro-ly/trang-thai` cho app.
 * Không thêm vào smoke-test của deploy.sh (tuyến POST).
 */
import type { Request, Response } from 'express';
import { logger } from '../utils/logger.js';
import { khiKhachDong } from '../utils/khachDong.js';
import { isProEffective } from '../services/pro.service.js';
import { MA_DEFAULT } from '../services/agent/bangModel.js';
import { ipChongSpam, kiemVaGhiBuocFree, kiemVaGhiLuotDefault } from '../services/agent/defaultGioiHan.js';
import { MA_LOI_CHAN, biChanCuongMini, cauBiChan } from '../services/agent/cuongMiniChan.js';
import { AgentInputError, type AgentEvent } from '../services/agent/turn.js';
import {
  LoiThanTroLy, MUC_NO_LUC_TRO_LY, TRAN_THAN_BYTE, dungHeThongTroLy, kiemThanTroLy, layChayLuot, tenTrongDanhSach,
} from '../services/longTiengTroLy.js';
import {
  CAU_TRO_LY_TAT, DAU_SO_TRO_LY, MA_TRO_LY_HET_TRAN, MA_TRO_LY_TAT, daDungUsdHomNay, tranUsdNgay, troLyCtltBat,
} from '../services/longTiengTroLyCongTac.js';

const KEEPALIVE_MS = 25_000;

export async function xuLyTroLyTurn(req: Request, res: Response): Promise<void> {
  const userId = req.userId!;
  const loi = (status: number, code: string, message: string, data?: unknown) => {
    res.status(status).json({ success: false, code, message, ...(data ? { data } : {}) });
  };

  // ─── 0. Công tắc (mặc định BẬT, admin/env tắt được) + trần $/ngày an toàn riêng ─────
  if (!(await troLyCtltBat()).bat) { loi(503, MA_TRO_LY_TAT, CAU_TRO_LY_TAT); return; }
  const tran = (await tranUsdNgay()).usd;
  if ((await daDungUsdHomNay()) >= tran) {
    loi(429, MA_TRO_LY_HET_TRAN, `Trợ lý CuongMini đã chạm trần an toàn ${tran} $ hôm nay — dùng Claude Code (Cài đặt › Kết nối Claude Code) hoặc thử lại ngày mai.`);
    return;
  }

  // ─── 1. Kiểm TRƯỚC khi mở SSE ─────────────────────────────────
  const doDai = Number(req.headers['content-length'] ?? 0);
  if (doDai > TRAN_THAN_BYTE) { loi(413, 'TRO_LY_QUA_LON', 'Yêu cầu quá lớn — bấm "Cuộc mới" để bắt đầu lại.'); return; }
  let than;
  try {
    than = kiemThanTroLy(req.body);
  } catch (e) {
    if (e instanceof LoiThanTroLy) { loi(e.status, e.code, e.message, e.data); return; }
    throw e;
  }

  if (await biChanCuongMini(userId, 'AI_CODE')) { loi(403, MA_LOI_CHAN, cauBiChan('AI_CODE')); return; }

  /* Cùng luật với `/agent/turn` cho CuongMini Default: Pro (admin luôn Pro) — rambo trước, cổng hỏng thì lùi model trả
     phí có ví + trần; KHÔNG Pro ⇒ chỉ rambo (gói trọn) + trần bước/ngày. Chống spam đếm câu hỏi MỚI (tin cuối của người). */
  const free = !(await isProEffective(userId));
  if (free) {
    const kb = await kiemVaGhiBuocFree(userId);
    if (!kb.ok) { loi(429, kb.ma, kb.cau, { thuLaiSauGiay: kb.thuLaiSauGiay }); return; }
  }
  const cuoi = than.messages[than.messages.length - 1] as { role?: unknown } | undefined;
  if (cuoi?.role === 'user') {
    const kq = await kiemVaGhiLuotDefault({ userId, ip: ipChongSpam(req), free });
    if (!kq.ok) { loi(429, kq.ma, kq.cau, { thuLaiSauGiay: kq.thuLaiSauGiay }); return; }
  }

  // ─── 2. SSE ───────────────────────────────────────────────────
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.flushHeaders();

  let daKetThuc = false;
  const guiKhung = (e: AgentEvent): void => {
    if (res.writableEnded) return;
    // Lưới thứ hai: động cơ đã lọc theo bộ tool, nhưng một tool_call ngoài danh sách trắng không bao giờ được rời máy chủ.
    if (e.type === 'tool_call' && !tenTrongDanhSach(e.name)) return;
    if (e.type === 'done' || e.type === 'error') daKetThuc = true;
    res.write(`data: ${JSON.stringify(e)}\n\n`);
  };
  const nhipTim = setInterval(() => { if (!res.writableEnded) res.write(': keepalive\n\n'); }, KEEPALIVE_MS);
  const dungLai = new AbortController();
  khiKhachDong(res, () => { clearInterval(nhipTim); dungLai.abort(); });

  try {
    const chay = await layChayLuot();
    await chay(
      {
        messages: than.messages,
        capabilities: [],
        model: MA_DEFAULT,
        mucNoLuc: MUC_NO_LUC_TRO_LY,
        ...(than.ngayGio !== undefined ? { ngayGio: than.ngayGio } : {}),
        cheDoRieng: { system: dungHeThongTroLy(than.huongDan, than.ngayGio), tools: than.tools, dauSo: DAU_SO_TRO_LY },
        ...(free ? { free: true } : {}),
        userId,
      },
      guiKhung,
      dungLai.signal,
    );
  } catch (err) {
    if (err instanceof AgentInputError) guiKhung({ type: 'error', error: err.message, code: err.code });
    else {
      logger.error('long-tieng/tro-ly/turn hỏng', { error: (err as Error).message, userId });
      guiKhung({ type: 'error', error: 'Lỗi máy chủ khi chạy trợ lý.', code: 'INTERNAL' });
    }
  } finally {
    clearInterval(nhipTim);
    if (!daKetThuc && !dungLai.signal.aborted) guiKhung({ type: 'error', error: 'Lượt kết thúc bất thường — thử lại.', code: 'LLM_ERROR' });
    if (!res.writableEnded) res.end();
  }
}

/** `GET /api/v1/long-tieng/tro-ly/trang-thai` — app hỏi trước để hiện "đang tắt" ở ô chọn bộ não (không lộ chi phí). */
export async function xuLyTroLyTrangThai(_req: Request, res: Response): Promise<void> {
  const { bat } = await troLyCtltBat();
  res.json({ success: true, data: { bat, ...(bat ? {} : { cau: CAU_TRO_LY_TAT }) } });
}
