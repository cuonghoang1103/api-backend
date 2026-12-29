/**
 * NẠP CÂU HỎI ĐÁP từ content/ctlanguage/hoi-dap vào `lang_qna_items`. Chạy lại bao nhiêu lần cũng được.
 *   node scripts/ctlanguage/nap-hoi-dap.mjs --chi-tiet         # XEM THỬ, in trước → sau, không ghi gì
 *   node scripts/ctlanguage/nap-hoi-dap.mjs --ghi --sao-luu /tmp
 *   node scripts/ctlanguage/nap-hoi-dap.mjs --hoan-tac <tệp>   # thêm --ghi để trả lại thật
 * Mọi cờ và luật an toàn: xem đầu napChung.mjs. Khớp theo đúng chữ của câu hỏi; câu đã có sẵn mà không phải bản script từng ghi thì
 * giữ nguyên. Không đụng cách đọc, tệp tiếng, thứ tự.
 */
import { bamHoiDap, docBanGocHoiDap, docKhoHoiDap, goiHoiDap, quyetDinhHoiDap } from './hoiDapGoi.mjs';
import { chayNap } from './napChung.mjs';

await chayNap({
  ten: 'câu hỏi đáp', lenh: 'nap-hoi-dap', bang: 'langQnaItem', khoa: 'question',
  cot: ['level', 'answer', 'meaningVi'], cotJson: [],
  docKho: docKhoHoiDap, goi: goiHoiDap, bamDong: bamHoiDap, quyetDinh: quyetDinhHoiDap, banGoc: docBanGocHoiDap,
});
