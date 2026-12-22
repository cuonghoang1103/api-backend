/**
 * Nhận tệp tiếng của podcast (23/12/2026): ghi thẳng ra đĩa tạm thay vì ôm 60 MB trong RAM suốt lúc mạng chậm gửi lên.
 * Kiểm chỗ còn trống TRƯỚC khi nhận, mỗi người hai lượt cùng lúc, cả máy mười lượt. Thư mục tạm của mỗi lượt luôn được xoá,
 * kể cả khi người gửi ngắt giữa chừng: lúc đó multer không bao giờ gọi `next`, nên phải dọn theo sự kiện `close` của res.
 */
import { createWriteStream, type WriteStream } from 'node:fs';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import multer from 'multer';
import { AppError } from '../../middleware/errorHandler.js';

/** Phần vỏ multipart + mốc câu gửi kèm, không tính vào cỡ tiếng. */
const VO = 1024 * 1024;
/** Theo pid: trong container pid không đổi giữa các lần khởi động lại, nên lần nhận đầu tiên quét luôn rác của lần chạy trước. */
export const GOC_TAM = path.join(os.tmpdir(), `kg-podcast-${process.pid}`);
let sanGoc: Promise<unknown> | null = null;
const moGoc = () => (sanGoc ??= rm(GOC_TAM, { recursive: true, force: true }).then(() => mkdir(GOC_TAM, { recursive: true })).catch((e) => { sanGoc = null; throw e; }));

const quaLon = (tran: number) => new AppError(`Tệp tiếng tối đa ${Math.round(tran / 1048576)} MB`, 413, 'KG_TIENG_LON');
/** Lỗi khi đọc multipart là do phía gửi (tệp quá cỡ, thân cụt), trừ lỗi ghi đĩa của máy mình. */
function doiLoi(e: unknown, tran: number): unknown {
  if (e instanceof multer.MulterError) return e.code === 'LIMIT_FILE_SIZE' ? quaLon(tran) : new AppError('Tệp gửi lên không đúng khuôn', 400, 'KG_TIENG_KHUON');
  return (e as NodeJS.ErrnoException)?.code || e instanceof AppError ? e : new AppError('Tệp gửi lên bị cụt, thử gửi lại nhé.', 400, 'KG_TIENG_CUT');
}

export interface TepNhan { duong: string; co: number }
type ViecTiep = (req: Request, tep: TepNhan | null) => Promise<unknown>;

export function taoNhanTieng(o: { tranByte: number; moiNguoi?: number; caMay?: number; kiemTruoc: (req: Request, byte: number) => Promise<void> }) {
  const dang = new Map<number, number>(); let tong = 0;
  /** `viec` chạy khi đã nhận đủ tệp; trả JSON chuẩn. Tệp bị xoá ngay khi `viec` xong. */
  return (viec: ViecTiep): RequestHandler => async (req: Request, res: Response, next: NextFunction) => {
    const uid = req.userId as number;
    if ((dang.get(uid) ?? 0) >= (o.moiNguoi ?? 2)) { next(new AppError('Bạn đang gửi hai tệp rồi, đợi xong một tệp rồi gửi tiếp nhé.', 429, 'KG_TIENG_DANG_GUI')); return; }
    if (tong >= (o.caMay ?? 10)) { res.set('Retry-After', '30'); next(new AppError('Nhiều người đang gửi tiếng cùng lúc, thử lại sau nửa phút.', 429, 'KG_TIENG_DONG')); return; }
    dang.set(uid, (dang.get(uid) ?? 0) + 1); tong++;
    let thuMuc = ''; let ra: WriteStream | undefined; let xong = false; let dangLam = false;
    const don = async () => {
      if (xong) return; xong = true;
      const n = (dang.get(uid) ?? 1) - 1; if (n > 0) dang.set(uid, n); else dang.delete(uid);
      tong--;
      ra?.destroy(); // người gửi ngắt giữa chừng thì không ai kết thúc luồng ghi này
      if (thuMuc) await rm(thuMuc, { recursive: true, force: true }).catch(() => undefined);
    };
    // Đang lưu dở thì để lưu cho xong rồi mới dọn.
    res.on('close', () => { if (!dangLam) void don(); });
    try {
      const khai = Number(req.headers['content-length']) || 0;
      if (khai > o.tranByte + VO) throw quaLon(o.tranByte);
      await o.kiemTruoc(req, Math.max(0, khai - VO));
      await moGoc();
      const tm = await mkdtemp(path.join(GOC_TAM, 't-'));
      if (xong) { await rm(tm, { recursive: true, force: true }); return; } // người gửi đã bỏ đi trong lúc kiểm
      thuMuc = tm;
      const duong = path.join(tm, 'tieng');
      const kho: multer.StorageEngine = {
        _handleFile(_q, tep, cb) {
          const w = ra = createWriteStream(duong);
          tep.stream.pipe(w); w.on('error', cb); w.on('finish', () => cb(null, { path: duong, size: w.bytesWritten }));
        },
        _removeFile(_q, _tep, cb) { cb(null); }, // cả thư mục được xoá ở `don`
      };
      await new Promise<void>((ok, hong) => {
        multer({ storage: kho, limits: { fileSize: o.tranByte, files: 1, fields: 4, fieldSize: 200_000 } })
          .single('tieng')(req, res, (e: unknown) => { if (e) hong(doiLoi(e, o.tranByte)); else ok(); });
        res.once('close', () => hong(new AppError('Người gửi đã ngắt', 400, 'KG_NGAT')));
      });
      dangLam = true;
      const data = await viec(req, req.file ? { duong: req.file.path, co: req.file.size } : null);
      await don();
      res.set('Cache-Control', 'private, no-store').json({ success: true, data: data ?? null });
    } catch (e) {
      await don();
      if (res.destroyed || res.writableEnded) return;
      next(e);
    }
  };
}
