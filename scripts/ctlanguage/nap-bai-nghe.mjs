/**
 * NẠP BÀI NGHE từ content/ctlanguage/bai-nghe vào `lang_listening_items`. Chạy lại bao nhiêu lần cũng được.
 *   node scripts/ctlanguage/nap-bai-nghe.mjs --chi-tiet         # XEM THỬ, in trước → sau, không ghi gì
 *   node scripts/ctlanguage/nap-bai-nghe.mjs --ghi --sao-luu /tmp
 *   node scripts/ctlanguage/nap-bai-nghe.mjs --hoan-tac <tệp>   # thêm --ghi để trả lại thật
 * Mọi cờ và luật an toàn: xem đầu napChung.mjs. Không bao giờ đổi địa chỉ tệp tiếng của bài đã có.
 */
import { bamNghe, docBanGocNghe, docKhoNghe, goiNghe, quyetDinhNghe } from './baiNgheGoi.mjs';
import { chayNap } from './napChung.mjs';

await chayNap({
  ten: 'bài nghe', lenh: 'nap-bai-nghe', bang: 'langListeningItem',
  cot: ['level', 'transcript', 'translation', 'questions'], cotJson: ['questions'],
  docKho: docKhoNghe, goi: goiNghe, bamDong: bamNghe, quyetDinh: quyetDinhNghe, banGoc: docBanGocNghe,
});
