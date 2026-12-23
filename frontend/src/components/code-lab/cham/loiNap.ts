/**
 * Lỗi BIÊN DỊCH / NẠP của máy chấm trong trình duyệt (21/12/2026, mục 70).
 *
 * Khi code không biên dịch được (sucrase cho React/JSX) hay không nạp được (JS: `new Function`/eval; Python: lỗi cú pháp
 * lúc nạp module), các máy chấm gán CÙNG một thông báo cho từng kiểm ⇒ khung kết quả lặp "Lỗi cú pháp ở src/App.js: …
 * (12:5)" 6 lần. Kết quả từng kiểm vẫn giữ nguyên (điểm, lượt nộp không đổi) — hàm này chỉ NHẬN RA trường hợp đó để giao
 * diện in thông báo MỘT lần, như "Compile Error" của Java.
 */
import type { KetQuaKiem } from './kieu';

const MAU_NAP = /^(Lỗi cú pháp ở |lỗi khi nạp|SyntaxError|IndentationError|TabError)|\bSyntaxError\b/;
/** Lỗi của MÁY CHẤM (mạng, quá giờ nạp, Pyodide không tải được) không phải lỗi code người học. */
const MAU_MAY = /nạp (được )?Python|quá 30 giây|lỗi máy chấm|khung chấm không phản hồi/;

export function tachLoiNap(ketQua: KetQuaKiem[] | null | undefined): string | null {
  if (!ketQua?.length) return null;
  const truot = ketQua.filter((r) => !r.boQua && !r.dat);
  if (!truot.length) return null;
  const thay = truot[0].thay;
  if (!thay || !truot.every((r) => r.thay === thay)) return null;
  if (MAU_MAY.test(thay) || !MAU_NAP.test(thay)) return null;
  return thay;
}

/** Nhãn ngắn cho thông báo: lỗi cú pháp (biên dịch) hay lỗi lúc nạp (chạy cấp module). */
export function nhanLoiNap(loi: string): 'cu-phap' | 'nap' {
  return /cú pháp|SyntaxError|IndentationError|TabError/.test(loi) ? 'cu-phap' : 'nap';
}
