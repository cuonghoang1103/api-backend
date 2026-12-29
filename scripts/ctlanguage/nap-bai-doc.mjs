/**
 * NẠP BÀI ĐỌC ba tiếng từ content/ctlanguage/bai-doc vào `lang_reading_articles`. Chạy lại bao nhiêu lần cũng được.
 *   node scripts/ctlanguage/nap-bai-doc.mjs --chi-tiet         # XEM THỬ, in trước → sau, không ghi gì
 *   node scripts/ctlanguage/nap-bai-doc.mjs --ghi --sao-luu /tmp
 *   node scripts/ctlanguage/nap-bai-doc.mjs --hoan-tac <tệp>   # thêm --ghi để trả lại thật
 * Mọi cờ và luật an toàn: xem đầu napChung.mjs.
 */
import { bamDong, docBanGoc, docKho, goiBai, quyetDinh } from './baiDocGoi.mjs';
import { chayNap } from './napChung.mjs';

await chayNap({
  ten: 'bài đọc', lenh: 'nap-bai-doc', bang: 'langReadingArticle',
  cot: ['level', 'content', 'translation', 'questions'], cotJson: ['content', 'translation', 'questions'],
  docKho, goi: goiBai, bamDong, quyetDinh, banGoc: docBanGoc, macDinh: { images: [] },
});
