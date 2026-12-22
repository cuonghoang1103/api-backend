/** Tách mục CV (WEB-53): npx tsx --test src/services/cv/tachMuc.test.ts — mọi người, trường, công ty ở đây đều bịa. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRawText } from './import.service.js';
import { chuanThang, timNgay } from './tachMuc.js';

const DAU = 'Trần Bịa Đặt\nBackend Developer\nbia.dat@example.com | 0900 000 000\n\n';
/** Mỗi mục: "K|tên|nơi|từ|đến|dòng thành tích;…" (đến = nay khi đang làm). */
const gon = (cv: string) => parseRawText(DAU + cv).draft.items.map((i) =>
  [i.kind[0], i.title, i.organization ?? '', i.startDate ?? '', i.isCurrent ? 'nay' : i.endDate ?? '', i.bullets.map((b) => b.text).join(';')].join('|'));

const CV: Array<[string, string, string[]]> = [
  ['VI: ngày ở dòng riêng sau tiêu đề (đúng CV ở WEB-53)', `KINH NGHIỆM
Thực tập sinh Backend (Intern) - Công ty Mẫu Thử
06/2026 - 09/2026
- Giảm thời gian phản hồi API từ 1,8 giây xuống 0,4 giây
- Viết 24 API

DỰ ÁN
Web đặt sân bóng
01/2026 - 05/2026
- Tự động hoá việc nhắc lịch cho 5 nhóm

HỌC VẤN
Đại học Ví Dụ
Kỹ thuật phần mềm
2022 – 2026`, [
    'E|Thực tập sinh Backend (Intern)|Công ty Mẫu Thử|2026-06|2026-09|Giảm thời gian phản hồi API từ 1,8 giây xuống 0,4 giây;Viết 24 API',
    'P|Web đặt sân bóng||2026-01|2026-05|Tự động hoá việc nhắc lịch cho 5 nhóm',
    'E|Kỹ thuật phần mềm|Đại học Ví Dụ|2022|2026|']],
  ['VI: chức danh, công ty, ngày ở ba dòng; hai mục liền nhau', `KINH NGHIỆM LÀM VIỆC
Lập trình viên Backend
Công ty TNHH Sao Mẫu
Tháng 6/2026 – nay
- Viết API đặt hàng
Thực tập sinh kiểm thử
Công ty Cổ phần Trăng Mẫu
Tháng 1/2026 – Tháng 5/2026
- Viết 40 ca kiểm thử`, [
    'E|Lập trình viên Backend|Công ty TNHH Sao Mẫu|2026-06|nay|Viết API đặt hàng',
    'E|Thực tập sinh kiểm thử|Công ty Cổ phần Trăng Mẫu|2026-01|2026-05|Viết 40 ca kiểm thử']],
  ['VI: công ty đứng trước chức danh, ngày cùng dòng chức danh', `KINH NGHIỆM
Công ty Mây Mẫu
Kỹ sư phần mềm (03/2024 - 02/2026)
- Tách một khối thành 4 dịch vụ`, ['E|Kỹ sư phần mềm|Công ty Mây Mẫu|2024-03|2026-02|Tách một khối thành 4 dịch vụ']],
  ['VI: ngày đứng TRƯỚC tiêu đề', `KINH NGHIỆM
06/2026 - 09/2026
Thực tập sinh Backend
Công ty Mẫu Thử
- Viết API kho hàng
01/2026 - 05/2026
Cộng tác viên
Câu lạc bộ Lập trình Mẫu
- Hướng dẫn 5 người mới

HỌC VẤN
2022 - 2026
Đại học Ví Dụ
Kỹ thuật phần mềm
2019 - 2022
THPT Mẫu`, [
    'E|Thực tập sinh Backend|Công ty Mẫu Thử|2026-06|2026-09|Viết API kho hàng',
    'E|Cộng tác viên|Câu lạc bộ Lập trình Mẫu|2026-01|2026-05|Hướng dẫn 5 người mới',
    'E|Kỹ thuật phần mềm|Đại học Ví Dụ|2022|2026|', 'E|THPT Mẫu||2019|2022|']],
  ['EN: Jun 2026 - Present trên dòng riêng', `EXPERIENCE
Backend Intern
Sample Cloud Inc
Jun 2026 - Present
- Reduced p95 latency from 900ms to 200ms
QA Tester
Mock Labs LLC
January 2025 – Dec 2025
- Wrote 60 test cases

EDUCATION
Example University
Bachelor of Software Engineering
2022 - 2026
GPA: 3.4/4`, [
    'E|Backend Intern|Sample Cloud Inc|2026-06|nay|Reduced p95 latency from 900ms to 200ms',
    'E|QA Tester|Mock Labs LLC|2025-01|2025-12|Wrote 60 test cases',
    'E|Bachelor of Software Engineering|Example University|2022|2026|']],
  ['EN: ngày cùng dòng, kiểu cũ vẫn đúng', `WORK EXPERIENCE
Backend Engineer — Mock Corp    2021 - Present
• Cut build time by 40%
Junior Developer at Fake Studio (03/2019 - 12/2020)
• Built an order API

PROJECTS
Chat App | 2024 - 2025
• Handled 2k users`, [
    'E|Backend Engineer|Mock Corp|2021|nay|Cut build time by 40%',
    'E|Junior Developer|Fake Studio|2019-03|2020-12|Built an order API',
    'P|Chat App||2024|2025|Handled 2k users']],
  ['VI: học vấn hai dòng, GPA, ngày ở cuối, hai trường', `HỌC VẤN
Đại học Ví Dụ
Chuyên ngành: Khoa học máy tính
09/2022 - 06/2026
GPA: 3.5/4
Trung tâm Ngoại ngữ Mẫu
Khoá luyện thi tiếng Anh
2021 - 2022`, ['E|Khoa học máy tính|Đại học Ví Dụ|2022-09|2026-06|', 'E|Trung tâm Ngoại ngữ Mẫu|Khoá luyện thi tiếng Anh|2021|2022|']],
  ['VI: trường, ngày, rồi tới ngành', `HỌC VẤN
Trường Đại học Ví Dụ
2022 - 2026 (dự kiến)
Công nghệ thông tin
Trường THPT Mẫu
2019 - 2022`, ['E|Công nghệ thông tin|Trường Đại học Ví Dụ|2022|2026|', 'E|Trường THPT Mẫu||2019|2022|']],
  ['VI: dòng trống giữa mọi dòng (dán từ Word)', `KINH NGHIỆM

Thực tập sinh Backend - Công ty Mẫu Thử

06/2026 - 09/2026

- Viết API kho hàng

- Sửa 12 lỗi

Trợ giảng - Trung tâm Mẫu

01/2025 - 05/2026

- Hướng dẫn 30 học viên`, [
    'E|Thực tập sinh Backend|Công ty Mẫu Thử|2026-06|2026-09|Viết API kho hàng;Sửa 12 lỗi',
    'E|Trợ giảng|Trung tâm Mẫu|2025-01|2026-05|Hướng dẫn 30 học viên']],
  ['VI: thành tích không có dấu đầu dòng', `KINH NGHIỆM
Thực tập sinh Backend - Công ty Mẫu Thử
06/2026 - 09/2026
Giảm thời gian phản hồi API từ 1,8 giây xuống 0,4 giây
Viết 24 API cho phần quản lý kho
Trợ giảng - Trung tâm Mẫu
01/2025 - 05/2026
Hướng dẫn 30 học viên`, [
    'E|Thực tập sinh Backend|Công ty Mẫu Thử|2026-06|2026-09|Giảm thời gian phản hồi API từ 1,8 giây xuống 0,4 giây;Viết 24 API cho phần quản lý kho',
    'E|Trợ giảng|Trung tâm Mẫu|2025-01|2026-05|Hướng dẫn 30 học viên']],
  ['PDF: dòng thành tích bị bẻ xuống hàng', `KINH NGHIỆM
Kỹ sư Backend - Công ty Mẫu Thử
06/2024 - nay
● Giảm thời gian tải danh sách đơn hàng từ 1,8 giây xuống
0,4 giây bằng chỉ mục PostgreSQL và bộ nhớ đệm
dùng chung cho 3 dịch vụ
● Viết 24 API`, ['E|Kỹ sư Backend|Công ty Mẫu Thử|2024-06|nay|Giảm thời gian tải danh sách đơn hàng từ 1,8 giây xuống 0,4 giây bằng chỉ mục PostgreSQL và bộ nhớ đệm dùng chung cho 3 dịch vụ;Viết 24 API']],
  ['VI: dự án có dòng công nghệ, đường dẫn, mô tả', `DỰ ÁN CÁ NHÂN
Website bán sách
03/2026 - 05/2026
Công nghệ: Node.js, PostgreSQL
https://example.com/ban-sach
Mô tả: Trang bán sách cho sinh viên
- Xử lý 200 đơn mỗi ngày
Ứng dụng chấm công
2025
- Dùng cho 40 nhân viên`, [
    'P|Website bán sách||2026-03|2026-05|Trang bán sách cho sinh viên;Xử lý 200 đơn mỗi ngày',
    'P|Ứng dụng chấm công||2025||Dùng cho 40 nhân viên']],
  ['VI: dự án không ghi ngày, tên bắt đầu bằng động từ', `DỰ ÁN
Xây dựng website bán hàng
- Viết giao diện bằng React
Phát triển ứng dụng đặt lịch
- Viết API bằng NestJS`, ['P|Xây dựng website bán hàng||||Viết giao diện bằng React', 'P|Phát triển ứng dụng đặt lịch||||Viết API bằng NestJS']],
  ['VI: ngày kèm địa điểm và hình thức làm việc', `KINH NGHIỆM
Kỹ sư Backend - Công ty Mẫu Thử
06/2024 - 09/2026 | Hà Nội
- Viết 24 API
Kỹ sư dữ liệu - Công ty Khác Mẫu
Thời gian: 01/2023 - 05/2024 (1 năm 5 tháng) - Full-time
- Dựng 6 luồng dữ liệu`, [
    'E|Kỹ sư Backend|Công ty Mẫu Thử|2024-06|2026-09|Viết 24 API', 'E|Kỹ sư dữ liệu|Công ty Khác Mẫu|2023-01|2024-05|Dựng 6 luồng dữ liệu']],
  ['VI: có nhãn "Vị trí:", "Công ty:"', `KINH NGHIỆM
Công ty: Mẫu Thử
Vị trí: Thực tập sinh Backend
Thời gian: Từ tháng 6/2026 đến tháng 9/2026
Nhiệm vụ:
+ Viết 24 API
+ Sửa 12 lỗi`, ['E|Thực tập sinh Backend|Mẫu Thử|2026-06|2026-09|Viết 24 API;Sửa 12 lỗi']],
  ['EN: ngày cả ngày tháng năm, tên công ty không có chữ Inc', `EXPERIENCE
Software Engineer Intern
Mockify
15/06/2026 - 30/09/2026
- Built 12 endpoints
Freelance Web Developer
02.2025 - 05.2026
- Delivered 4 websites`, [
    'E|Software Engineer Intern|Mockify|2026-06|2026-09|Built 12 endpoints', 'E|Freelance Web Developer||2025-02|2026-05|Delivered 4 websites']],
  ['EN: nhiều vai trò, mô tả là câu, học vấn có Expected', `EXPERIENCE
Mock Corp
Backend Developer
Mar 2024 - Present
Responsible for the billing service.
Built a retry queue that saved 300 orders per day.

EDUCATION
BSc Computer Science
Example College
Expected 06/2027`, [
    'E|Backend Developer|Mock Corp|2024-03|nay|Responsible for the billing service.;Built a retry queue that saved 300 orders per day.',
    'E|BSc Computer Science|Example College||2027-06|']],
];

for (const [ten, cv, mong] of CV) {
  test(ten, () => assert.deepEqual(gon(cv), mong));
  test(`${ten} — dòng CRLF, chữ tổ hợp`, () => assert.deepEqual(gon(cv.normalize('NFD').replace(/\n/g, '\r\n')), mong));
}

test('ô phụ vào đúng mục', () => {
  const muc = (cv: string) => parseRawText(DAU + cv).draft.items;
  const [p] = muc(CV.find((c) => c[0].includes('dòng công nghệ'))![1]);
  assert.deepEqual([p.techStack, p.url], [['Node.js', 'PostgreSQL'], 'https://example.com/ban-sach']);
  assert.equal(muc(CV.find((c) => c[0].includes('địa điểm'))![1])[0].location, 'Hà Nội');
  assert.equal(muc(CV.find((c) => c[0].includes('GPA, ngày'))![1])[0].gpa, '3.5/4');
});

test('đọc ngày: các kiểu viết, và không nhận nhầm số khác là ngày', () => {
  const n = (s: string) => { const x = timNgay(s); return x && [x.batDau, x.dangLam ? 'nay' : x.ketThuc, x.con]; };
  assert.deepEqual(n('06/2026 - 09/2026'), ['2026-06', '2026-09', '']);
  assert.deepEqual(n('Tháng 6/2026 – nay'), ['2026-06', 'nay', '']);
  assert.deepEqual(n('từ tháng 6 năm 2026 đến nay'), ['2026-06', 'nay', '']);
  assert.deepEqual(n('T6/2026 – T9/2026'), ['2026-06', '2026-09', '']);
  assert.deepEqual(n('Jun 2026 - Present'), ['2026-06', 'nay', '']);
  assert.deepEqual(n("Sept. 2025 to May 2026"), ['2025-09', '2026-05', '']);
  assert.deepEqual(n('2022 – 2026'), ['2022', '2026', '']);
  assert.deepEqual(n('2026-06 → 2026-09'), ['2026-06', '2026-09', '']);
  assert.deepEqual(n('Web đặt sân (2025 - 2026)'), ['2025', '2026', 'Web đặt sân']);
  for (const s of ['0900 000 000', 'ISO 9001', 'Giảm từ 1,8 giây xuống 0,4 giây', 'Phòng 2020 toà nhà A', '1/2 nhóm hoàn thành']) assert.equal(n(s), null, s);
  assert.deepEqual([chuanThang('13/2026'), chuanThang('nay'), chuanThang('June 2026')], ['2026', null, '2026-06']);
});
