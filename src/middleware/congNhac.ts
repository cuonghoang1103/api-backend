/**
 * CỔNG NHẠC — đứng trước MỌI tuyến `/api/v1/music/*` (MUS-14, 22/12/2026).
 *
 * Trước đó chỉ trang web hỏi `/music/access` rồi tự rời trang; máy chủ vẫn trả danh sách + link mp3 cho khách không cookie.
 * Nay: không quyền ⇒ khách 401, đã đăng nhập 403; có quyền ⇒ thân JSON trả về được che khoá kho và ký link phát.
 * Tuyến tự lo quyền nên đi qua: `/access` (chỉ trả có/không), `/stream/:id` + `/nguon-mo/phat/:ma` (kiểm vé trong tuyến) và
 * `/hoc-bai` (nhạc lúc học, chủ máy mở cho mọi người từng bài).
 */
import type { NextFunction, Request, Response } from 'express';
import { AppError } from './errorHandler.js';
import { optionalAuthConHan } from './auth.js';
import { quyenNhac, type NguoiNghe } from '../services/musicAccess.service.js';
import { cheKhapNoi } from '../services/nhac/nguonPhat.js';
import { nhoAppCu } from '../services/nhac/veNghe.js';

export type ReqNhac = Request & { nguoiNghe?: NguoiNghe };

export const loiKhongQuyenNhac = (daDangNhap: boolean): AppError =>
  daDangNhap
    ? new AppError('Trang nhạc chưa mở cho tài khoản này.', 403, 'NHAC_KHONG_CO_QUYEN')
    : new AppError('Đăng nhập để dùng trang nhạc.', 401, 'NHAC_CAN_DANG_NHAP');

export function congNhac(req: ReqNhac, res: Response, next: NextFunction): void {
  if (req.path === '/access' || req.path === '/hoc-bai' || /^\/(stream|nguon-mo\/phat)\/[^/]+\/?$/.test(req.path)) { next(); return; }
  // `ConHan`: JWT hết hạn 24 giờ nhưng còn làm mới được ⇒ 401 để web/app tự gia hạn rồi gọi lại, không coi là khách.
  optionalAuthConHan(req, res, (loi?: unknown) => {
    if (loi) { next(loi); return; }
    quyenNhac(req.userId, req.user?.roleVersion ?? 0).then((nguoi) => {
      if (!nguoi.duoc) { next(loiKhongQuyenNhac(!!req.userId)); return; }
      req.nguoiNghe = nguoi;
      const json = res.json.bind(res);
      res.json = ((than: unknown) => {
        // Thân có link riêng theo người ⇒ không bộ đệm chung nào được giữ.
        res.set('Cache-Control', 'private, no-store');
        res.json = json; // lỗi lúc che ⇒ errorHandler trả thẳng, không quay lại đây
        const daCap = new Set<number>();
        cheKhapNoi(than, nguoi, daCap).then((ra) => {
          if (nguoi.userId && daCap.size) nhoAppCu(req, nguoi.userId, daCap);
          if (!res.headersSent && !res.destroyed) json(ra);
        }).catch(next);
        return res;
      }) as typeof res.json;
      next();
    }).catch(next);
  });
}
