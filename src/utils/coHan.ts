/**
 * Chạy một việc ĐỒNG BỘ với hạn giờ: quá hạn thì V8 cắt ngang, kể cả khi đang kẹt trong một regex, rồi ném `QuaHan`.
 * Đây là lưới cuối cho việc đọc tệp và chữ của người dùng qua thư viện ngoài hoặc hàng trăm regex; phép dò tự viết thì phải tuyến tính.
 * `viec` nên là hàm thuần: bị cắt giữa chừng thì những gì nó đã sửa vẫn nằm đó.
 */
import vm from 'node:vm';

export class QuaHan extends Error { constructor(ms: number) { super(`Quá ${ms} ms`); this.name = 'QuaHan'; } }

export function coHan<T>(ms: number, viec: () => T): T {
  const o: { viec: () => void; kq?: T } = { viec: () => { o.kq = viec(); } };
  try { vm.runInNewContext('viec()', o, { timeout: ms }); } catch (e) {
    if ((e as { code?: string })?.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') throw new QuaHan(ms);
    throw e;
  }
  return o.kq as T;
}
