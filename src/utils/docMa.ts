import { AppError } from '../middleware/errorHandler.js';
import { coHan, QuaHan } from './coHan.js';

/** Đọc mã nguồn hoặc lược đồ CSDL người dùng đưa vào bằng nhiều phép dò nối nhau: dự án thật xong trong vài chục mili giây, quá 5 giây thì thôi. */
export function docMa<T>(viec: () => T): T {
  try { return coHan(5_000, viec); } catch (e) {
    if (e instanceof QuaHan) throw new AppError('This source code is too complex to read automatically. Try fewer or smaller files.', 422, 'SOURCE_TOO_COMPLEX');
    throw e;
  }
}
