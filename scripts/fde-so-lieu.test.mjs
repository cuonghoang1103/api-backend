/**
 * Khoá Forward Deployed Engineer: mọi con số trong bài phải do dữ liệu tính ra.
 *   node --test scripts/fde-so-lieu.test.mjs          bản nhanh, nằm trong npm test: so dấu vân tay, con số gõ tay, link (chừng một giây)
 *   npm run test:fde                                  bản đầy đủ: chạy thật mọi chương trình (chừng nửa phút)
 *  1. Bản đầy đủ: sinh lại dữ liệu khách từ hạt giống, chạy lại mọi mã trong bài, tính lại mọi con số ⇒ phải y hệt _ma.mjs, _so.mjs và tệp zip đang phát.
 *  2. Bài chỉ được viết con số của Cò Trắng bằng {{tên}}. Con số gõ tay phải có trong DUOC_PHEP kèm lý do, không thì ĐỎ.
 *  4. EN và VI khớp nhau, so riêng từng phần: khối slide với khối slide, bài chữ với bài chữ.
 *  3. Mã đơn CT… nhắc trong bài phải có thật trong CSDL (trừ mã thứ ba của ví dụ dò mã). Link sang bài khác phải mở được.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { DAU, dau } from './fde-dau-van-tay.mjs';

const K = path.resolve('content/courses/forward-deployed-engineer');
const khoa = (await import(pathToFileURL(`${K}.mjs`).href)).default;
const { SO } = await import(pathToFileURL(`${K}/_so.mjs`).href);
const coPython = spawnSync('python3', ['-c', 'import sys; sys.exit(sys.version_info < (3, 9))']).status === 0;

/** Con số gõ tay được phép, theo tệp. Mỗi nhóm một lý do. */
const CHUNG = [
  [/\b(?:150|40 (?:parcels|đơn)|25 (?:parcels|đơn)|30 (?:million|triệu)|500[.,]000|500 nghìn)\b/g, 'lời anh Dũng, chị Vy trong phỏng vấn'],
  [/\b(?:Mon|Tue|Wed|Thu|Fri|Thứ (?:Hai|Ba|Tư|Năm|Sáu))[^0-9]{0,12}\d{1,2}:\d\d(?:–\d{1,2}:\d\d)?|\b\d{1,2}:\d\d(?:–\d{1,2}:\d\d)?/g, 'giờ hẹn, giờ trong ngày'],
  [/\b\d{1,2}(?:–\d{1,2})?\/\d{1,2}(?:\/\d{4})?|\b\d{1,2}(?:[–-]\d{1,2})? (?:November|December|January|February|March|July|October|Nov|Dec|Oct)(?: \d{4})?|\btháng \d{1,2}(?:\/\d{4})?|\b20[12]\d\b/g, 'ngày tháng'],
  [/\b\d{1,3}(?:[–-]\d{1,3})? ?(?:minutes?|phút|hours?|giờ|tiếng|days?|ngày|weeks?|tuần|years?|năm|min|s|seconds?|giây|characters|chữ|words|USD|token)/g, 'thời lượng làm bài, thời gian biểu, giá giả định ghi rõ trong câu'],
  [/\b(?:lessons?|bài|Lesson|Bài|Chapters?|Chương|Section|Mục|Lab|app|Ch\.|Python|Rule|Quy tắc|tệp|file|phần|part|version|bản) \d+(?:\.\d+)?(?:[,–]\s?\d+)*|\b\d{1,2}\.\d(?= (?:is it|có|from|từ|bringing|mang|buổi|dạy|teaching|the|bản|hôm|where|FDE|vẽ|đo|dữ|cách|ngồi|draw|meas|is|ques|sit|có|chọn|tiêu|những|luật|a |phân|installing|cài|secrets|bí|CI|rolling|đưa|knowing|biết|updates|cập|two|hai|English|nói|three|ba|people|người|how|Viet|prices|báo|reading|đọc))/g, 'số bài, số chương, phiên bản'],
];
/** Số bài trong ngoặc, ví dụ (12.2). */
const SO_BAI = Object.fromEntries(['8.8', '10.2', '11.6', '12.1', '12.2', '12.3', '12.4', '12.5', '12.6', '12.7'].map((x) => [x, 'số bài']));
const RIENG = {
  's12/phan-ra.mjs': 'năm đề phân rã, công ty và con số đặt ra, bài ghi rõ', 's12/khach-that.mjs': 'mẫu thoả thuận, trang kết quả ví dụ (ghi rõ là đặt ra), thang điểm',
  's11/luat.mjs': 'số hiệu văn bản, số điều, mức trong luật; mỗi dòng ghi điều nào, có link bản gốc',
  's00/bat-dau-1.mjs': 'thị trường, có link nguồn', 's00/doc-tin.mjs': 'tin tuyển, có link nguồn, và ví dụ của Minh', 's00/tu-cham.mjs': 'thang tự chấm và nhân vật Minh, bịa có ghi rõ',
  's00/mot-tuan.mjs': 'tin nhắn minh hoạ, bài ghi rõ là đặt ra', 's00/ban-do.mjs': 'thang năng lực của khoá', 's00/bat-dau-2.mjs': 'quy mô công ty và nhịp học', 's00/vai-tro.mjs': 'tình huống chung', 's00/quiz.mjs': 'thị trường, có ở bài 0.8',
};
const TUNG_SO = {
  's12/vong.mjs': { ...SO_BAI, 25: 'phần trăm đi lại, có link', 50: 'phần trăm đi lại, có link', 95: 'câu hỏi phỏng vấn mẫu', 60: 'cỡ Cò Trắng, bài 0.5' },
  's12/take-home.mjs': { '0,770': 'ô đầu tiên ghi bằng tấn trong can-kho.csv', 100: 'mẫu số', 10: 'thang điểm', 60: 'cỡ bài tập', 24: 'bài tập hai lớp', 30: 'bài tập hai lớp' },
  's12/dong-vai.mjs': { ...SO_BAI, 12: 'số bài', 6069: 'phiếu của chị Vy, đoạn thoại đặt ra', 20000: 'giá trong phi_1.py', '20,000': 'giá trong phi_1.py', '20.000': 'giá trong phi_1.py', '30,000': 'giá trong phi_1.py', '30.000': 'giá trong phi_1.py', '5,000': 'giá trong phi_1.py', '5.000': 'giá trong phi_1.py', 100: 'phần trăm', 10: 'thang điểm' },
  's12/sau-chuyen.mjs': { ...SO_BAI, 10: 'tên bài pv-10-3', 400: 'ảnh đi chơi', 100: 'mẫu số', 32: 'ví dụ đặt ra', 9: 'ví dụ đặt ra', 71: 'ví dụ đặt ra' },
  's12/quiz.mjs': { ...SO_BAI, 9.1: 'số bài', 9: 'tên bài pv-9-1', 10: 'số chương', 12: 'phút trong kịch bản; tiền trong tình huống', 14: 'mức đạt', 20: 'số câu, thang điểm; tiền trong tình huống', 30: 'phút trong kịch bản', 38: 'phút trong kịch bản', 42: 'phút trong kịch bản', 45: 'phút trong kịch bản', 2000: 'đề đặt ra', '2,000': 'đề đặt ra', '2.000': 'đề đặt ra', '45,000': 'đề đặt ra', '45.000': 'đề đặt ra', 70: 'mục tiêu', 100: 'mẫu số' },
  's00/gap-khach.mjs': { 10: 'LIMIT 10', '1.1': 'cỡ tệp zip', '1,1': 'cỡ tệp zip', 3.9: 'phiên bản Python', 40: 'số phiếu bấm giờ trong bảng tệp' },
  's01/truoc-khi-gap.mjs': { 35: 'lịch khảo sát', 30: 'phòng khám trong bài tập', 15: 'phòng khám', 60: 'phòng khám', 50: 'cỡ mẫu tự chọn', 24: 'thời hạn báo lộ dữ liệu' },
  's01/phong-van.mjs': { 50: '', 10: 'số câu hỏi trong bài đóng vai' },
  's01/ngoi-canh.mjs': { 24: 'ngày bấm giờ', 84: '+84' },
  's01/do-hien-tai.mjs': { 24: 'giờ trong ngày', 50: 'cỡ mẫu tự gán nhãn', 1440: 'phút trong ngày', 1: '', 32: 'bốn người × 8 giờ' },
  's01/du-lieu-that.mjs': { 100: '100%', 7: 'Quận 7' },
  's01/lab.mjs': { 1.5: 'thang điểm', 50: 'cỡ mẫu', 42: 'ngưỡng tham khảo', 46: 'ngưỡng tham khảo', 1.96: 'hệ số 95%', 0: '', 20: 'cỡ mẫu nên gọi', 10: 'thang điểm', 7: 'Quận 7' },
  's01/quiz.mjs': { 13: 'số câu', 50: 'cỡ mẫu', 100: 'lời hứa trong đề', 32: 'bốn người × 8 giờ', 200: 'phương án sai', 60: '' },
  's01/ve-quy-trinh.mjs': { 30: '17 giờ 30' },
  's02/phan-ra.mjs': { 1: '', 20: 'cỡ thử', 50: 'cỡ mẫu' }, 's02/chon-cong-cu.mjs': { 50: 'cỡ mẫu', 300: 'số dòng luật, ví dụ', 500: 'luật đền bù' },
  's02/dang-tien.mjs': { '0,009': 'phép tính giả định', '0,0045': 'phép tính giả định', 20000: 'phí giả định', 0.7: 'giả định', 0.3: 'giả định', 15: 'máy rửa chén; giá giả định', 40: 'lời anh Dũng', 26: 'ngày làm một tháng', 20: 'giả định', 11: 'ngày trước Tết', 3: '', 300: 'token giả định', 0.009: 'phép tính giả định', 0.0045: 'phép tính giả định' },
  's02/tieu-chi.mjs': { 20: 'mục tiêu xấu, ví dụ', 15: 'mục tiêu, cộng từ 5 + 5 + 5', 10: 'mục tiêu hụt, để so', 70: 'mục tiêu', 100: 'cỡ mẫu tuần', 40: 'ngưỡng dừng', 1: '' },
  's02/ban-pham-vi.mjs': { 0.5: 'giá giả định', 0.3: 'giá giả định', 15: 'mục tiêu', 100: 'cỡ mẫu tuần', 70: 'mục tiêu', 40: 'ngưỡng dừng', 20: 'câu mẫu; dự phòng', 36: 'giá giả định, bảng tách giá', 30: 'giá giả định', 25: 'ngày công giả định', 12: 'mỗi chặng', 3.2: 'mỗi tháng', 11: 'ngày trước Tết' },
  's02/noi-kho.mjs': { 99: 'lời hứa trong tình huống', 45: '' }, 's02/lab.mjs': 'phòng khám, đặt ra và ghi rõ trong bài',
  's03/ca-nhan.mjs': { 47: 'thẻ gửi áo', 12: 'địa chỉ trong lời nhắn mẫu', 300: 'cỡ bộ kiểm, kế hoạch Chương 7', 20: 'cỡ mẫu' },
  's03/doi-chieu.mjs': { 20000: 'sổ chi tiêu gia đình' }, 's03/excel.mjs': { 46: 'số dòng một trang sổ', 17: 'ngày sai kiểu', 11: 'ngày sai kiểu', 40: 'ví dụ', 1000: 'phép thử' },
  's03/lab.mjs': { 10: 'thang điểm', 99: 'phép thử', 99000000: 'phép thử' }, 's03/lam-sach.mjs': { 2650000: 'ví dụ', 265000: 'ví dụ', 1900050: 'số đoán sai, ví dụ', 5000: 'số đoán sai, ví dụ' }, 's03/hoi-csdl.mjs': {}, 's03/quiz.mjs': { 12: 'số câu; địa chỉ mẫu', 9: 'giờ', 11: 'ngày', 23: 'ngày' },
  's04/api-la.mjs': { 200: 'mã HTTP', 500: 'mã HTTP', 503: 'mã HTTP', 1000: 'phiếu thử', '45.5': 'phép thử', 2030: 'phép thử' }, 's04/dang-nhap.mjs': { 365: 'Microsoft 365' },
  's04/hang-doi.mjs': { 11: 'ngày trong cái dấu', 19: 'ngày trong cái dấu', 4000: 'ví dụ chung', 20: 'số việc đưa vào, khớp mã' }, 's04/ke-toan-nhan-su.mjs': { 350000: 'ví dụ một đơn', 113: 'số điều luật', 12: 'ngày phép theo luật', 14: 'ngày phép theo luật', 16: 'ngày phép theo luật', 90: 'ví dụ', 18: 'ngày trong tháng', 20: 'ngày trong tháng', 28: 'ngày trong tháng' },
  's04/lab.mjs': { 20: 'cỡ trang danh sách, khớp mã', 19: 'ngày', 10: 'thang điểm', 50: 'dung_sau trong mã', 503: 'mã HTTP' }, 's04/n8n-mcp.mjs': { 11: 'ngày trong lệnh', 24: 'ngày trong lệnh' }, 's04/odoo-jira.mjs': { 21.1: 'phiên bản Odoo Online', 22: 'phiên bản Odoo', 19: 'phiên bản Odoo', 9: 'số bản ghi trong máy giả', 403: 'mã HTTP', 3000: 'ví dụ chung' },
  's04/quiz.mjs': { 12: 'số câu', 200: 'mã HTTP' }, 's04/thu-lai.mjs': { 429: 'mã HTTP', 500: 'mã HTTP', 502: 'mã HTTP', 503: 'mã HTTP', 504: 'mã HTTP', 0.05: 'quãng nghỉ trong mã', 0.1: 'quãng nghỉ trong mã' }, 's04/tuong-lua.mjs': { '203.0.113.24': 'địa chỉ ví dụ', '10.0.4.12': 'địa chỉ ví dụ', 443: 'cổng', 86400: 'giây một ngày', 720: 'phép tính' },
  's05/di-dau.mjs': { 30: 'thời gian lưu, có nguồn', 60: 'giả định ghi rõ', 9: 'giờ hẹn ví dụ' }, 's05/bay-nhan.mjs': { 200: 'mã', 50: 'cỡ bộ phiếu', 100: 'câu nên tránh' }, 's05/mot-don.mjs': { 5058: 'số phiếu có thật', 6167: 'số phiếu có thật' },
  's05/quy-dinh.mjs': { 1000000: 'mức trong tệp quy-dinh/', 30000: 'ví dụ', 120000: 'bốn lần phí ví dụ', 3000000: 'ví dụ', 300: 'ví dụ chung' }, 's05/sap.mjs': { 60: 'giây trong mã', 700: 'giây trong mã', 100: 'giây in ra', 5136: 'số phiếu có thật', 30: 'cỡ mẫu' },
  's05/hoa-don.mjs': { 9000: 'ví dụ đời thường', 0.3: 'dự toán ở bài 2.5', 20: 'tỷ lệ bảng giá 2 / 0,1; trần nói miệng', 200000: 'ví dụ', 1000: 'hạn mức trong mã', 40: 'ví dụ', 5400: 'công ty giả định', 54: 'một phần trăm của 5.400', 12: 'đồng xin trước trong mã', 130: 'đồng xin trước, mô hình lớn', 100: 'bậc giá 100.000 token', 11: 'ngày', 24: 'ngày' },
  's05/lab.mjs': { 11: 'ngày', 24: 'ngày', 10: 'thang điểm', 6071: 'số phiếu có thật', 6044: 'số phiếu có thật', 6048: 'số phiếu có thật', 6063: 'số phiếu có thật', 6079: 'số phiếu có thật', 6069: 'số phiếu có thật' }, 's05/quiz.mjs': { 12: 'số câu', 50: 'cỡ bộ phiếu', 100: 'câu nên tránh' },
  's06/muc.mjs': { 12: 'từ kết quả muc_tu_chu.py', 100: 'mẫu số', 300: 'từ kết quả muc_tu_chu.py', 30: 'ba chia cho mười', 200: 'ví dụ chung' }, 's06/giay.mjs': { 23: 'số phiếu chờ lúc 10:36, bản vẽ', 400: 'ví dụ chung' }, 's06/dung.mjs': { 19: 'từ hai_nguoi.py', 6044: 'số phiếu có thật', 415: 'mã HTTP' },
  's06/rao.mjs': { 409: 'mã HTTP', 118: 'dạng viết mã đơn', 118007: 'dạng viết mã đơn', 763: 'số điện thoại giả', 900: 'số điện thoại giả', '0900': 'số điện thoại giả' }, 's06/dung-khan.mjs': { 12: 'từ tu_dung.py', 100: 'mục tiêu trong bản phạm vi' }, 's06/nhat-ky.mjs': { 6071: 'số phiếu có thật', 41: 'từ dien_tap.py', 60: 'ví dụ, bài ghi rõ', 90: 'hạn lưu trong mã', 25: 'số luật 91/2025', 91: 'số luật; phép thử', 356: 'số nghị định', 89: 'phép thử' },
  's06/lab.mjs': { 10: 'thang điểm' }, 's06/quiz.mjs': { 12: 'số câu', 10: 'mốc phần trăm', 14: 'ba chia cho 22', 100: 'mẫu số', 300: 'từ muc_tu_chu.py', 400: 'ví dụ chung', 409: 'mã HTTP' },
  's07/bo-mau.mjs': { 100: 'cỡ bộ phiếu', 50: 'cỡ bộ phiếu Chương 1', 99: 'ví dụ chung' }, 's07/do-dung.mjs': { 100: 'mẫu số', 50: 'cỡ mẫu trong loi_dat.py', 1000: 'cỡ mẫu trong loi_dat.py', 82: 'ví dụ so 82 với 85', 85: 'ví dụ so 82 với 85', 200: 'bài tập phòng khám', 10: 'bài tập phòng khám', 25: 'bài tập phòng khám', 9: 'bài tập phòng khám', 36: 'bài tập phòng khám' },
  's07/llm-cham.mjs': { 10: 'thang điểm 1 tới 10', 35: 'kết quả của bản đầu, trước khi gỡ hai mẫu rò', 6002: 'số phiếu có thật', 20: 'số câu tự chấm' }, 's07/chong-tut.mjs': { 20: 'ví dụ chung', 12: 'ví dụ chung', 50: 'ví dụ chung; bài tập', 30: 'ví dụ chung', 41: 'bài tập phòng khám', 46: 'bài tập phòng khám', 5207: 'số phiếu có thật' }, 's07/nghiem-thu.mjs': { 30: 'cỡ mẫu trong chon_30.py', 10: 'số phiếu bấm giờ' },
  's07/bao-cao-tuan.mjs': { 15: 'mục tiêu trong bản phạm vi', 70: 'mục tiêu trong bản phạm vi', 100: 'mẫu số', 11: 'ngày', 18: 'ngày', 10: 'bài tập phòng khám', '6.1.0': 'phiên bản Superset', 8088: 'cổng', '100.0': 'số trong câu SQL', 100.0: 'số trong câu SQL' },
  's07/lab.mjs': { 100: 'câu nên tránh', 15: 'số câu tự chấm', 10: 'thang điểm', 5368: 'số phiếu có thật', 6002: 'số phiếu có thật', 5977: 'số phiếu có thật' }, 's07/quiz.mjs': { 12: 'số câu', 82: 'ví dụ so 82 với 85', 85: 'ví dụ so 82 với 85', 100: 'mẫu số', 30: 'cỡ mẫu trong chon_30.py' },
  's08/bi-mat.mjs': { 644: 'quyền tệp', 600: 'quyền tệp', 40: 'số lần hỏi trong doi_khoa.py' }, 's08/cai-khong-mang.mjs': { 33: 'từ kết quả kiem-lai', 8.3: 'số bài' }, 's08/chay-o-dau.mjs': { 8098: 'cổng' }, 's08/cicd.mjs': { 32: 'từ phiếu thay đổi', 40: 'bài tập phòng khám' },
  's08/giam-sat.mjs': { 20: 'ngưỡng trong giam_sat.py', 19: 'giờ trong cron', 12: 'từ giam_sat.py; giờ trong cron', 17: 'giờ trong cron', '12,18': 'giờ trong cron', 11: 'số bài', 120: 'ngưỡng trong giam_sat.py', 26: 'ngày' }, 's08/tung-buoc.mjs': { 22: 'từ bac_thang.py', 57: 'từ bac_thang.py', 60: 'từ bac_thang.py', 31: 'từ bac_thang.py', 10: 'từ bac_thang.py', 20: 'từ bac_thang.py', 50: 'ngưỡng trong bac_thang.py', 15: 'mức trần', 100: 'mẫu số', 25: 'ngày', 11: 'ngày' },
  's08/runbook.mjs': { 10: 'từ kết quả nap', 400: 'từ thu_mat_dien.py', 90: 'ngày giữ nhật ký', 154: 'từ kết quả trang-thai', 22: 'từ kết quả sao-luu', 20: 'số dòng log', 6000: 'số byte ghi đè, khớp sinh_8.py', 40: 'giây, câu chuyện', 11: 'số bài' }, 's08/su-co.mjs': { 35: 'phút, câu chuyện', 17: 'giờ trong cron', 60: 'bài tập phòng khám' },
  's10/dao-tao.mjs': { 21: 'ngày', 22: 'ngày', 23: 'ngày', 25: 'ngày', 6037: 'số phiếu, từ phieu_tap.py' }, 's10/co-dung.mjs': { 100: 'mẫu số', 70: 'mục tiêu', 15: 'mục tiêu', '4,6': 'điểm khảo sát, ví dụ đặt ra' },
  's11/tan-cong.mjs': {}, 's11/ro-ri.mjs': { 8.3: 'số bài' },
  's11/bao-gia.mjs': { 36: 'giá giả định, từ bao_gia.py', 12: 'giá giả định một chặng', 44: 'giả định trong bao_gia.py', 48: 'từ bao_gia.py', 30: 'từ bao_gia.py', '1,2': 'giá giả định một ngày công', '0,9': 'từ bao_gia.py', '0,2': 'từ bao_gia.py', 24: 'hai chặng', 20: 'số tiền trong đoạn đóng vai', 300: 'ví dụ taxi', 200: 'cỡ mẫu trong bản chạy thử', 14: 'ngày quyết', 10: 'ngày công phòng khám', 60: 'phòng khám', 100: 'mẫu số' },
  's11/hop-dong.mjs': { '3,2': 'giá trong bản phạm vi', 9: 'số thứ tự điều khoản', 39: 'số điều luật, có link', 19: 'số điều luật', 19.3: 'số điều luật', 20: 'số điều luật', 22: 'số điều luật, có link', 29: 'ngày của văn bản hợp nhất', 11.3: 'số bài' }, 's11/lab.mjs': { 20: 'số câu cho sẵn', 10: 'số câu tự viết; thang điểm' },
  's11/quiz.mjs': { 12: 'số câu', 20: 'số câu độc, từ bi_chiem.py; tiền trong đoạn đóng vai', 36: 'giá giả định', 39: 'số điều luật' },
  's10/ban-giao.mjs': { 51: 'từ kết quả nap', 21: 'từ kết quả bat', 22: 'từ kết quả bat', 100: 'mẫu số', '3,2': 'giá trong bản phạm vi', 10: 'phút trong buổi bàn giao', 15: 'phút trong buổi bàn giao', 20: 'phút trong buổi bàn giao', 30: 'phút trong buổi bàn giao', 40: 'phút trong buổi bàn giao', 45: 'phút trong buổi bàn giao', 27: 'ngày', 9: 'giờ hỗ trợ; tên bài lgc-9-3', 11: 'giờ hỗ trợ' },
  's10/playbook.mjs': { 100: 'mẫu số', 30: 'ngưỡng gợi ý trong playbook', 40: 'số phiếu ngồi xem ở Chương 1', 15: 'mức trần' }, 's10/san-pham.mjs': { 76: 'tin tuyển, bài Bắt đầu tại đây (1/2)', 185: 'tin tuyển, bài Bắt đầu tại đây (1/2)', 7648: 'số phiếu, từ ba_nguoi_doc.py', 7626: 'số phiếu', 7624: 'số phiếu', 14: 'bài tập xe buýt', 9: 'bài tập xe buýt' },
  's10/lab.mjs': { 10: 'thang điểm; số chương', 15: 'số dòng tối đa; ngày trong lệnh', 25: 'ngày trong lệnh' }, 's10/quiz.mjs': { 12: 'số câu', 80: 'từ co_dung.py, làm tròn; đáp án sai', 100: 'mẫu số' },
  's09/demo.mjs': { 25: 'ngày', 11: 'giờ', 15: 'mức trần, có trong kịch bản', 100: 'mẫu số', 6046: 'số phiếu, từ chuan_bi_demo.py', 6044: 'số phiếu', 6037: 'số phiếu' }, 's09/cap-nhat.mjs': { 15: 'mục tiêu, từ ba_nguoi_doc.py', 100: 'mẫu số', 27: 'ngày', 12: 'bài tập phòng khám', 80: 'bài tập phòng khám', 9: 'bài tập phòng khám', 10: 'bài tập phòng khám' },
  's09/hai-phong.mjs': { 100: 'mẫu số', 12: 'phút trong lịch họp', 22: 'phút trong lịch họp; ngày', 27: 'phút trong lịch họp', 30: 'phút trong lịch họp', 20: 'ngày', 29: 'ngày' }, 's09/tieng-anh.mjs': { 10: 'số câu một nhóm, ngày tập', 9: 'ngày tập', 4471: 'mã khách đặt ra trong cuộc gọi mẫu' },
  's09/ba-ngay.mjs': { '1,700': 'quãng đường, câu chuyện', '1.700': 'quãng đường, câu chuyện', 11: 'giờ' }, 's09/khong-muon.mjs': { 6054: 'số phiếu', 24: 'ngày', 22: 'ngày', 10: 'từ sua_gi.py', 9: 'từ sua_gi.py' }, 's09/lab.mjs': { 11: 'bản Windows', 6072: 'số phiếu', 6071: 'số phiếu', 6068: 'số phiếu', 24: 'ngày', 10: 'thang điểm' }, 's09/quiz.mjs': { 12: 'số câu', 100: 'mẫu số' },
  's08/lab.mjs': { 11: 'ngày', 24: 'ngày', 9: 'tín hiệu kill', 6000: 'số byte ghi đè', 100: 'vị trí ghi đè', 10: 'thang điểm', 22: 'từ kết quả khoi-phuc' }, 's08/quiz.mjs': { 12: 'số câu', 22: 'từ bac_thang.py', 14: 'ba chia cho 22', 50: 'ngưỡng trong bac_thang.py' },
  's02/quiz.mjs': { 14: 'số câu', 20000: 'phí giả định', 50: 'cỡ mẫu', 100: 'cỡ mẫu tuần', 300: 'phương án sai', 15: 'mục tiêu', 11: 'phòng khám', 20: 'phòng khám; giả định', 40: 'lời anh Dũng', 45: '' },
};
/** Chữ của bài sau khi bỏ mã, token, thuộc tính, chú thích. */
const chuGoc = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^import .*$/gm, ' ').replace(/\{\{[a-z0-9_]+\}\}/g, ' ').replace(/https?:\/\/[^\s'"`)]+/g, ' ').replace(/(?:fde|auth|agt|ir|dm5|agl|pay|api|rx|nodejs|postgresql|llm|tst|dk|ga|deploy|obs|sec|tak)-[\w-]+/g, ' ')
  .replace(/CODE\[[^\]]*\]|OUT\[[^\]]*\]/g, ' ').replace(/<code>[\s\S]*?<\/code>/g, ' ').replace(/slug: [^\n]*|chuong: \d+|so: '[^']*'|en\), \d+|\), \d+, `|'\), \d+,/g, ' ').replace(/Q\('fde\d+q\d+'/g, ' ').replace(/\], \d,/g, ' ');

describe('khoá FDE: con số đi theo dữ liệu', () => {
  it('mã, dữ liệu, con số và tệp zip khớp lần chạy thật gần nhất', () => {
    assert.deepEqual(dau(), JSON.parse(fs.readFileSync(DAU, 'utf8')), 'có tệp trong _khach/, _ma.mjs, _so.mjs hoặc zip đã đổi: chạy bash _khach/lam-lai.sh <thư mục tạm>');
  });

  it('sinh lại dữ liệu, mã và con số ra y hệt bản đang phát', { skip: !process.env.FDE_DAY_DU ? 'bản đầy đủ: npm run test:fde' : coPython ? false : 'máy không có Python 3.9+' }, () => {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'fde-')); const D = `${T}/khach-co-trang`; const env = { ...process.env, FDE_RA: T, PYTHONIOENCODING: 'utf-8' };
    execFileSync('python3', [`${K}/_khach/tao_du_lieu.py`, D], { env }); fs.copyFileSync(`${K}/_khach/phat/hoi.py`, `${D}/hoi.py`);
    // Chương 4 nói chuyện với một phần mềm giả có hạn chờ 0,4 giây: máy quá tải có thể trễ thật, nên cho làm lại tối đa 3 lần.
    const cu = (f) => fs.readFileSync(`${K}/${f}`, 'utf8'); const lan = () => { try { for (const f of ['sinh_ma.py', 'so_lieu.py']) execFileSync('python3', [`${K}/_khach/${f}`, D], { env, stdio: ['ignore', 'ignore', 'pipe'] }); } catch (e) { return String(e.stderr || e); } return ['_so.mjs', '_ma.mjs'].every((f) => fs.readFileSync(`${T}/${f}`, 'utf8') === cu(f)) ? '' : 'khác bản đang phát'; };
    let loi = lan(); for (let i = 0; loi && i < 2; i++) loi = lan(); assert.ok(!loi || loi === 'khác bản đang phát', loi);
    for (const f of ['_so.mjs', '_ma.mjs']) assert.equal(fs.readFileSync(`${T}/${f}`, 'utf8'), fs.readFileSync(`${K}/${f}`, 'utf8'), `${f} cũ: chạy bash _khach/lam-lai.sh <thư mục tạm>`);
    execFileSync('python3', [`${K}/_khach/thu_goi_that.py`, D], { env, stdio: ['ignore', 'ignore', 'inherit'] });      // Chương 5: nhà cung cấp trả lời kiểu xấu
    execFileSync('python3', ['-c', 'import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])', 'frontend/public/tai-lieu/fde-co-trang-v1.zip', `${T}/zip`]);
    // tệp .db không so từng byte: SQLite khác phiên bản ghi khác nhau. Bản .sql chứa đủ cùng dữ liệu.
    for (const f of ['cotrang-postgres.sql', 'quan-sat-linh.csv', 'dap-an-nhan-50-phieu.csv', 'bo-mau.csv', 'nhan-mai.csv']) assert.equal(fs.readFileSync(`${T}/zip/khach-co-trang/${f}`, 'utf8'), fs.readFileSync(`${D}/${f}`, 'utf8'), `zip cũ: ${f}`);
    for (const f of ['he_thong_gia.py', 'tai-lieu-api-2016.md']) assert.equal(fs.readFileSync(`${T}/zip/khach-co-trang/ke-toan/${f}`, 'utf8'), fs.readFileSync(`${K}/_khach/phat/ke-toan/${f}`, 'utf8'), `zip cũ: ${f}`);
    for (const f of fs.readdirSync(`${K}/_khach/phat/phong-van`)) assert.equal(fs.readFileSync(`${T}/zip/khach-co-trang/phong-van/${f}`, 'utf8'), fs.readFileSync(`${K}/_khach/phat/phong-van/${f}`, 'utf8'), `zip cũ: ${f}`);
    fs.rmSync(T, { recursive: true, force: true });
  });

  it('trang luyện nói sáu mươi câu khớp từng chữ với các bài', async () => {
    const { layCau, trang, RA } = await import(pathToFileURL(`${K}/_khach/lam_cau.mjs`).href); const n = await layCau();
    assert.equal(new Set(n.flatMap((x) => x.cau.map((c) => c.en))).size, 60); assert.equal(fs.readFileSync(RA, 'utf8'), trang(n), 'chạy lại node content/courses/forward-deployed-engineer/_khach/lam_cau.mjs');
  });

  it('không gõ tay con số của Cò Trắng', () => {
    const loi = [];
    for (const d of fs.readdirSync(K).filter((x) => /^s\d\d$/.test(x))) for (const f of fs.readdirSync(`${K}/${d}`)) {
      const ten = `${d}/${f}`; if (typeof RIENG[ten] === 'string' || typeof TUNG_SO[ten] === 'string') continue;
      let s = chuGoc(fs.readFileSync(`${K}/${ten}`, 'utf8')); for (const [re] of CHUNG) s = s.replace(re, ' ');
      for (const m of s.matchAll(/(?<![\w.,+#])\d+(?:[.,]\d+)*(?![\w])/g)) {
        const x = m[0].replace(/[.,]$/, ''); const so = x.replace(/[.,](?=\d{3}(?!\d))/g, '');
        if (Number(so) <= 8 || x in (TUNG_SO[ten] ?? {}) || so in (TUNG_SO[ten] ?? {}) || String(Number(so.replace(',', '.'))) in (TUNG_SO[ten] ?? {})) continue;
        loi.push(`${ten}: ${x} … ${s.slice(Math.max(0, m.index - 45), m.index + 30).replace(/\s+/g, ' ')}`);
      }
    }
    assert.deepEqual(loi, [], `con số lạ, viết {{tên}} hoặc thêm lý do vào TUNG_SO:\n${loi.join('\n')}`);
  });

  it('mã đơn trong bài có thật, link sang bài khác mở được', async () => {
    const sql = fs.existsSync('frontend/public/tai-lieu/fde-co-trang-v1.zip'); assert.ok(sql);
    const that = new Set(Object.entries(SO).filter(([k]) => /^(don_(?:vy|mau|ting|dian)|do_[123])$/.test(k)).map(([, v]) => v)); that.add('CT129999'); that.add('CT120014'); that.add('CT118007'); that.add('CT112038'); that.add('CT110926'); that.add('CT120519'); /* phiếu 6054, câu nháp thật */ /* phiếu 0 đồng đặt ra trong hang_doi.py */ const cache = new Map(); const loi = [];
    const bai = async (k) => { if (!cache.has(k)) { const f = path.resolve(`content/courses/${k}.mjs`); cache.set(k, fs.existsSync(f) ? new Set((await import(pathToFileURL(f).href)).default.sections.flatMap((x) => x.lessons.map((l) => l.slug))) : null); } return cache.get(k); };
    for (const s of khoa.sections) for (const l of s.lessons) {
      const van = l.content.replace(/<pre[\s\S]*?<\/pre>/g, ' '); for (const [m] of van.matchAll(/CT1\d{5}/g)) if (!that.has(m)) loi.push(`${l.slug}: mã ${m} gõ tay`);
      for (const [, k, b] of l.content.matchAll(/href="\/courses\/([a-z0-9-]+)(?:\/learn\?lessonSlug=([a-z0-9-]+))?"/g)) { const ds = await bai(k); if (!ds) loi.push(`${l.slug}: không có khoá ${k}`); else if (b && !ds.has(b)) loi.push(`${l.slug}: ${k} không có bài ${b}`); }
      assert.ok(!/\{\{[a-z0-9_]+\}\}/.test(l.content + l.title + l.description), `${l.slug}: còn {{…}} chưa thay`);
    }
    assert.deepEqual(loi, []);
  });

  it('bản EN và bản VI khớp nhau, khối slide so riêng, bài chữ so riêng', async () => {
    const { GIANG } = await import(pathToFileURL(`${K}/giang/index.mjs`).href); const { tachPhan } = await import(pathToFileURL(path.resolve('content/courses/_chung/slide-hai-tieng.mjs')).href);
    const loi = []; let slide = 0;
    for (const s of khoa.sections) for (const l of s.lessons) for (const { ten, en, vi } of tachPhan(l.content, GIANG[l.slug])) {
      if (ten === 'slide') slide++;
      for (const the of ['<pre', 'class="out"', '<li', '<tr', '<td', '<h2', '<h3', '<img', 'class="diagram"', 'class="giang"']) { const [a, b] = [en, vi].map((h) => h.split(the).length - 1); if (a !== b) loi.push(`${l.slug} (${ten}): ${the} EN ${a}, VI ${b}`); }
      if (ten === 'slide') for (const h of [en, vi]) { const m = h.replace(/<[^>]+>/g, ' ').match(/.{0,40}[—–].{0,30}/); if (m && !/\d–\d/.test(m[0])) loi.push(`${l.slug} (slide): gạch ngang dài: ${m[0]}`); }
    }
    assert.deepEqual(loi, []); assert.equal(slide, Object.keys(GIANG).length, 'có khối slide không gắn vào bài nào');
  });
});
