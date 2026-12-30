# React · Chương 1–14

Track `react-practice` ở trạng thái **DRAFT**. Lượt này sửa 137 lời giải Chương 1–6 và thêm 111 đề Chương 7–14. Khóa có 60 bài học thường, 14 mốc và một bài bảo vệ cuối khóa. Mỗi bài học mới có một bài mở đầu trên web, hai câu đọc mã gộp thành một đề và một bài VS Code. Mỗi mốc mới có dự án chia chặng. Mục lục dùng tên chương trong `frontend/src/lib/codelabToc.ts`.

## Số đề và độ khó

Cột dạng ghi lần lượt **React trên web / choice / manual**. Cột độ khó ghi **EASY / MEDIUM / HARD**. Cột cuối đếm mã đầu có ít nhất ba tệp và 60–180 dòng, kể cả package.json và test. Chương 7–14 có 23 đề như vậy. Trong đó 21 đề có từ 3 đến 6 tệp.

| Chương | Module | Đề | Dạng | Độ khó | Nhiều tệp |
|---|---:|---:|---:|---:|---:|
| 1 | 5 | 21 | 17 / 4 / 0 | 12 / 8 / 1 | 4 |
| 2 | 6 | 26 | 21 / 5 / 0 | 12 / 10 / 4 | 7 |
| 3 | 5 | 22 | 17 / 4 / 1 | 8 / 8 / 6 | 6 |
| 4 | 5 | 21 | 17 / 4 / 0 | 8 / 8 / 5 | 2 |
| 5 | 6 | 26 | 21 / 5 / 0 | 10 / 10 / 6 | 2 |
| 6 | 5 | 21 | 17 / 4 / 0 | 8 / 8 / 5 | 2 |
| 7 | 6 | 16 | 5 / 5 / 6 | 10 / 3 / 3 | 6 |
| 8 | 5 | 13 | 4 / 4 / 5 | 8 / 4 / 1 | 1 |
| 9 | 5 | 13 | 4 / 4 / 5 | 8 / 3 / 2 | 4 |
| 10 | 5 | 13 | 4 / 4 / 5 | 8 / 4 / 1 | 3 |
| 11 | 6 | 16 | 5 / 5 / 6 | 10 / 5 / 1 | 1 |
| 12 | 5 | 13 | 4 / 4 / 5 | 8 / 3 / 2 | 2 |
| 13 | 5 | 13 | 4 / 4 / 5 | 8 / 4 / 1 | 2 |
| 14 | 6 | 14 | 4 / 4 / 6 | 8 / 2 / 4 | 4 |
| Tổng | 75 | 248 | 144 / 60 / 44 | 126 / 80 / 42 | 46 |

Khuôn biên soạn toàn bộ gồm 61 bài hợp đồng component, 60 đề đọc mã, 24 bài sắp lại mã, 22 bài thiết kế màn hình, 12 phiếu việc, 8 bài phỏng vấn, 14 bài sửa lỗi, 23 bài điều tra, 8 bài góp ý mã và 16 đề dự án. Bài 3.2 và phần bảo vệ cũng dùng khung dự án. Chương 9 có bốn bài viết test và mốc kiểm thử. Những bài này chạy test trên bản đúng rồi kiểm rằng bản cài lỗi bị phát hiện.

## Thay đổi trong Chương 1–6

Lời giải dẫn người học tới chỗ đọc đầu tiên trong mã, giải thích từng lượt thay đổi và trích nguyên hàm hoặc effect ngắn. Bài đọc mã có ví dụ để phân biệt quy tắc thư viện với mô hình JavaScript. Bài 3.2 thêm `npm test` để kiểm schema Zod 3.23.8. Bài 5.4 nêu quy tắc của React Router 8.4.0. Các bài 6.2–6.4 nói rõ hành vi của TanStack Query 5.103.2.

**0 câu tình huống bị chép nguyên vào lời giải** trên cả 248 đề. Bộ kiểm bỏ thẻ HTML và khối mã, chuẩn hóa khoảng trắng rồi so từng câu tiếng Việt và tiếng Anh với toàn văn lời giải cùng tiếng. Phép dò này chỉ bắt câu trùng nguyên văn. Lời giải mỗi tiếng có 150–286 từ ngoài khối mã.

## Chương 7–14

Mỗi ô ghi phút / số tệp / số dòng mã khởi đầu. Ba số liệu của bài thường lần lượt ứng với bài mở đầu, đề đọc mã và bài VS Code. Tệp answers.md là khung trả lời cho hai câu đọc mã.

| Bài | Nội dung thực hành trên máy | Phút / tệp / dòng |
|---|---|---|
| 7.1 | Mọi liên kết đều mở hồ sơ đầu tiên | 5/1/9 · 6/1/2 · 18/4/72 |
| 7.2 | Báo cáo con biến mất sau đăng nhập | 4/1/9 · 6/1/2 · 24/4/80 |
| 7.3 | Tách định dạng đơn hàng khỏi trang | 4/1/9 · 5/1/2 · 16/7/63 |
| 7.4 | Tách bộ lọc thành component phía khách trong Next.js | 5/1/9 · 6/1/2 · 21/6/66 |
| 7.5 | Thêm route thứ bảy cho hồ sơ nhân sự | 5/1/9 · 7/1/2 · 25/3/69 |
| 7.6 | Bảng quản trị có đăng nhập, phân quyền và quay lại đúng trang | 55/5/109 |
| 8.1 | Đếm lượt commit danh sách riêng với thanh công cụ | 5/1/9 · 6/1/2 · 20/3/58 |
| 8.2 | Dòng dùng memo vẫn render mỗi lần bấm | 4/1/9 · 6/1/2 · 22/3/54 |
| 8.3 | Giữ menu khi tải lười | 5/1/9 · 5/1/2 · 18/3/48 |
| 8.4 | Mở bảng trợ giúp bằng bàn phím | 4/1/9 · 7/1/2 · 19/3/49 |
| 8.5 | Đo thao tác lọc danh bạ bằng bàn phím | 38/5/72 |
| 9.1 | Viết test bắt lỗi xóa nhầm dòng | 5/1/9 · 6/1/2 · 18/4/62 |
| 9.2 | Viết test yêu cầu lỗi rồi thử lại thành công | 4/1/9 · 6/1/2 · 21/4/74 |
| 9.3 | Kiểm hai lượt cập nhật hook trong một lần act | 5/1/9 · 6/1/2 · 17/4/69 |
| 9.4 | Viết test bắt lỗi giảm giá ở điểm biên | 4/1/9 · 6/1/2 · 17/4/56 |
| 9.5 | Viết test đặt lịch bắt lỗi xác nhận sai | 36/6/83 |
| 10.1 | Chia sẻ giờ giữa bộ chọn và tóm tắt | 5/1/9 · 5/1/2 · 18/4/63 |
| 10.2 | Bỏ giờ đã có người đặt sau HTTP 409 | 5/1/9 · 6/1/2 · 23/4/66 |
| 10.3 | Khôi phục tiêu điểm sau khi đặt lịch bị từ chối | 4/1/9 · 6/1/2 · 20/3/52 |
| 10.4 | Chặn phát hành khi thiếu phép kiểm bắt buộc | 4/1/9 · 5/1/2 · 15/3/42 |
| 10.5 | Tiếp tục đặt lịch nhiều bước từ bản nháp sau khi tải lại | 65/5/134 |
| 11.1 | Giữ ô nhập khi tiêu đề đổi | 5/1/9 · 6/1/2 · 18/3/48 |
| 11.2 | Ghi chú chuyển sang kiện khác sau khi sắp xếp | 4/1/9 · 6/1/2 · 17/4/56 |
| 11.3 | Thông báo đến hai lần khi bật Strict Mode | 5/1/9 · 6/1/2 · 20/3/47 |
| 11.4 | Cú bấm trong portal đóng luôn bảng cha | 4/1/9 · 6/1/2 · 20/3/52 |
| 11.5 | Chỉ đặt lại trình sửa khi đổi lịch hẹn | 5/1/9 · 6/1/2 · 21/4/58 |
| 11.6 | Khôi phục riêng bảng lịch hẹn bị lỗi | 40/5/72 |
| 12.1 | Đọc promise báo cáo ổn định bằng use của React 19 | 5/1/9 · 6/1/2 · 23/4/55 |
| 12.2 | Hoãn danh sách kết quả mà vẫn gõ ngay | 4/1/9 · 6/1/2 · 21/3/52 |
| 12.3 | Khóa nút gửi trong lúc lưu | 5/1/9 · 6/1/2 · 24/4/63 |
| 12.4 | Bỏ sửa prop trước khi bật React Compiler | 5/1/9 · 6/1/2 · 22/3/49 |
| 12.5 | Xem trước tên mới và khôi phục khi action bị từ chối | 42/5/76 |
| 13.1 | Nối bảng và nút qua context | 5/1/9 · 6/1/2 · 22/4/61 |
| 13.2 | Tách nút bật tắt độc lập thành hook riêng | 4/1/9 · 5/1/2 · 18/5/54 |
| 13.3 | Render cửa sổ di động trên 5.000 dòng | 4/1/9 · 6/1/2 · 19/4/58 |
| 13.4 | Giữ định dạng an toàn trong ghi chú đa ngôn ngữ | 5/1/9 · 6/1/2 · 20/3/45 |
| 13.5 | Lọc 5.000 hồ sơ và khôi phục bộ lọc khi bấm Quay lại | 65/5/122 |
| 14.1 | Dùng chung một lượt làm mới cho các yêu cầu hết phiên | 5/1/9 · 6/1/2 · 25/4/68 |
| 14.2 | Thử lại đơn hết thời gian mà giữ nguyên khóa | 5/1/9 · 6/1/2 · 22/4/66 |
| 14.3 | Loại dữ liệu giả khỏi bản dựng Vite | 4/1/9 · 5/1/2 · 19/6/48 |
| 14.4 | Ngăn phản hồi muộn ghi đè hồ sơ đang mở | 5/1/9 · 6/1/2 · 21/3/57 |
| 14.5 | Hoàn thiện client đặt hàng theo phiên đăng nhập | 48/7/118 |
| 14.6 | Bảo vệ dự án cuối khóa bằng bằng chứng có thể chạy lại | 35/4/63 |

Ba dự án chính có ca nghiệm thu theo chặng.

- **Mốc 7** kiểm đường dẫn trực tiếp, đăng nhập, vai trò quản lý và nhân viên, đổi tài khoản và trang thiếu. Tài khoản mẫu chỉ mô phỏng phiên phía khách.
- **Mốc 10** kiểm tên, ngày, giờ, nháp riêng từng tài khoản, dữ liệu lưu bị hỏng, xung đột 409 và xóa nháp sau xác nhận.
- **Mốc 13** lọc 5.000 kiện, phân trang 25 dòng, giữ tham số khác, đọc liên kết trực tiếp và khôi phục bộ lọc khi quay lại. Bài 13.3 thực hành cửa sổ cuộn riêng.

Các bài mới trên web dùng React 18.3.1 và dữ liệu cục bộ. Các bài VS Code ghim React 19.1.1, Vitest 3.2.4, Testing Library React 16.3.0 và jsdom 26.1.0. Bài định tuyến trên máy dùng React Router 7.9.4. Phiên bản trong các bài cục bộ khác ví dụ của khóa học. Bài 7.4 cần Next.js, bài 12.4 chạy plugin Babel của React Compiler. Các bài API mới dùng hàm dịch vụ truyền vào component hoặc promise điều khiển được. Bài 6 sử dụng fetchGia của web.

## Kết quả kiểm lượt cuối

| Lệnh | Kết quả |
|---|---|
| `node scripts/codelab-xuat-de.mjs --track react-practice` | Xuất 75 JSON, 248 đề sạch. |
| `node scripts/codelab-xuat-de.mjs --track react-practice --kho` | 248 đề qua kiểm nguồn. |
| `node scripts/codelab-kiem-noi-dung.mjs --track react-practice --chi rx- --chi-tiet` | 120 câu, 0 lỗi. Vị trí đúng a 31, b 27, c 34, d 28. |
| `node content/codelab/react-practice/nguon/_kiem.mjs` | 75 module khớp khóa học. Chạy 120 đoạn mã đọc hiểu, kiểm đáp án đúng, sai và bỏ trống. So 6.338 tên đề. Phân tích cú pháp và đường dẫn import của 1.080 lượt tệp gồm mã đầu, lời giải và bài sai. Kiểm 34 bài mở đầu bằng JSX và mô hình state, cả 34 lời giải qua, mã đầu và bài sai đều trượt. |
| `node content/codelab/react-practice/nguon/_kiem-lab.mjs` | Kiểm độc lập 8 tệp logic về quyền, nháp, đổi tên, lọc, cửa sổ cuộn, làm mới phiên, gửi lại đơn và hủy yêu cầu. Đạt. |
| `node content/codelab/react-practice/nguon/_sai-mau.mjs --kiem` | Tạo 144 bài sai mẫu cho máy chấm React. |
| `node scripts/codelab-kiem-bo-yeu.mjs --track react-practice` | 0 bộ thuộc loại script này kiểm được. |
| `node --import ./.rx-load.mjs --test --test-reporter=spec src/services/codeLab.practice.test.ts src/services/codeLab.cham.test.ts frontend/src/lib/codelabToc.test.ts` | 58/58 đạt. Kiểm thêm 75 module nhận đúng 14 chương trong mục lục. |
| `node --import ./.rx-load.mjs --test --test-reporter=spec frontend/src/components/code-lab/cham/{daNgon,dichThongBao,loiGoi,loiMayCham,loiNap}.test.ts` | 40/40 đạt. |
| `git diff --check` | Đạt. |
| `node scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice` | Dừng khi nạp esbuild, chưa mở Chromium. |

Hai lệnh test dùng Node 26.8.1 và loader tạm để phân giải đường dẫn TypeScript, bản TypeScript 6.0.3 có sẵn trong kho và `__dirname` cho test của máy chấm. Không sửa test. Có thể chạy lại bằng `npx tsx --test` trên máy đã có gói.

**Chưa kiểm trên Chromium** trong lượt này. Bộ web hiện có 144 đề React với 516 kiểm, gồm 194 kiểm ẩn, cộng 60 đề choice với 120 câu. Lượt trước Claude đã chấm 136 đề và 466 kiểm. Kết quả cũ chỉ áp dụng cho bản trước khi sửa. Lần này chưa chạy 44 dự án VS Code với gói thật, chưa chạy Vitest, Next.js, Vite build, React Compiler hay kiểm giao diện trên trình duyệt. Các phép kiểm Node độc lập chỉ xác nhận phần logic đã nêu.

Lệnh cho Claude trên máy đã có gói và Chromium.

```sh
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice --chi-tiet
node content/codelab/react-practice/nguon/_sai-mau.mjs --chi-tiet
```

Với từng đề manual, lấy các tệp trong `starterCodeJson` hoặc `solutionCodeJson` vào thư mục riêng. Dùng Node 22, chạy `npm install` rồi `npm test` trong từng dự án. Với bài 3.2, chạy thêm `npm run dev` để thử form và `npm run build`. Với bài 9, `npm run check` chạy cả bản đúng lẫn bản cài lỗi. Đề bảo vệ cần người duyệt xem bằng chứng thực của học viên.

## Sáu đề cần xem kỹ

1. **7.4 · Tách bộ lọc thành component phía khách trong Next.js**. Test nút chỉ chạy Filter. Cần build thật để xác nhận ranh giới máy chủ và khách.
2. **8.1 · Đếm lượt commit danh sách riêng với thanh công cụ**. Đếm pha bằng Profiler, chưa đo thời lượng trên máy người học.
3. **9.2 · Viết test yêu cầu lỗi rồi thử lại thành công**. Dịch vụ truyền qua prop nên chưa kiểm hợp đồng HTTP với MSW. Cần chạy cả bản cài lỗi.
4. **12.4 · Bỏ sửa prop trước khi bật React Compiler**. Dò chuỗi import của runtime trong đầu ra Babel. Cần xác nhận plugin thực sự tối ưu component ở phiên bản đã ghim.
5. **13.3 · Render cửa sổ di động trên 5.000 dòng**. Bộ kiểm gán scrollTop trong jsdom. Cần thử cuộn và đo khung nhìn thật với bàn phím và chuột.
6. **Mốc 14 · Hoàn thiện client đặt hàng theo phiên đăng nhập**. Dùng dịch vụ giả và kiểm dấu hiệu trong bundle. Cần kiểm máy chủ thực thi chống trùng, hết phiên và quyền truy cập.

## Lịch sử Chương 1–6

Các bảng và số liệu bên dưới thuộc lượt trước, giữ để đối chiếu thời lượng và kích thước.

## Thời gian và kích thước

Mỗi ô ghi **phút / số tệp / số dòng mã khởi đầu**. Đếm từng tệp sau khi bỏ dòng trống ở hai đầu, tính cả dòng trống bên trong. Với `choice`, tệp answers.md chỉ là khung trả lời, đoạn mã nằm trong câu hỏi. Dữ liệu cột trước lấy từ JSON đầu lượt sửa. Mốc được đánh số theo vị trí trong mục lục Code Lab.

Đã hạ bài tách màn hình cảnh tập xuống EASY 6 phút vì chỉ thay một thẻ và truyền một prop. Mức MEDIUM yêu cầu theo dõi hai phần giao diện hoặc kết hợp hai thao tác. Mức HARD dành cho điều tra hoặc thiết kế nhiều bước. Thời gian là ước lượng biên soạn, chưa đo với người học.

Khuôn a là hợp đồng component, b sửa mã cũ, c điều tra, d sắp lại mã, e dựng giao diện, f phiếu việc, g góp ý rồi sửa, h phỏng vấn. Có 22 đề từ 3–6 tệp và 60–180 dòng, trong đó 16 đề thuộc ba chương đầu. Các bài b và f đều có nhiều tệp. Cả sáu mốc có các chặng riêng.

| Bài · đề | Tên tiếng Việt | Khuôn | Mức | Trước | Sau |
|---|---|---|---|---|---|
| 1.1 · 1 | Gắn component có tên | a | EASY | 6 / 1 / 10 | 4 / 1 / 10 |
| 1.1 · 2 | Hai lần gọi component dùng chung bộ đếm | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 1.1 · 3 | Dùng chung liên kết chỉ lối ở hai khu | d | EASY | 15 / 2 / 14 | 8 / 2 / 14 |
| 1.1 · 4 | Bàn phím bỏ qua liên kết hướng dẫn | e | EASY | 22 / 1 / 12 | 7 / 1 / 12 |
| 1.1 · 5 | Thêm thông báo ca trực cho khu thứ hai | f | MEDIUM | 30 / 1 / 12 | 14 / 5 / 64 |
| 1.2 · 1 | Số tầng tùy chọn trên nhãn tủ | a | EASY | 6 / 2 / 18 | 6 / 2 / 18 |
| 1.2 · 2 | Sắp xếp điểm dừng trong component con | choice | EASY | 8 / 2 / 19 | 4 / 1 / 3 |
| 1.2 · 3 | Phiếu kiểm tra có nội dung con tùy chọn | a | MEDIUM | 15 / 1 / 15 | 9 / 1 / 15 |
| 1.2 · 4 | Định dạng hai khoản tiền trên biên lai | d | EASY | 22 / 1 / 13 | 7 / 1 / 13 |
| 1.2 · 5 | Số đo độ cao bị thiếu và bằng không | h | MEDIUM | 30 / 1 / 12 | 12 / 1 / 12 |
| 1.3 · 1 | Nhãn kiện hàng có mã và trọng lượng | a | EASY | 6 / 1 / 9 | 5 / 1 / 9 |
| 1.3 · 2 | Khóa liên kết sau khi lọc thẻ | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 1.3 · 3 | Cảnh báo khóa trùng trên bảng phân bến | b | MEDIUM | 15 / 1 / 69 | 18 / 5 / 86 |
| 1.3 · 4 | Bốn trạng thái hàng đợi theo ca | e | MEDIUM | 22 / 1 / 22 | 14 / 1 / 22 |
| 1.3 · 5 | Ghi chú đã gõ biến mất khi làm mới | c | MEDIUM | 30 / 1 / 14 | 10 / 1 / 14 |
| 1.4 · 1 | Tiêu đề xưởng kèm số biên bản | a | EASY | 6 / 1 / 10 | 4 / 1 / 10 |
| 1.4 · 2 | Tiêu đề tìm được sau hai lần render | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 1.4 · 3 | Tách khối cảnh báo tùy chọn | d | EASY | 15 / 1 / 16 | 8 / 1 / 16 |
| 1.4 · 4 | Vị trí kệ nội bộ trên báo cáo cho khách | f | MEDIUM | 22 / 1 / 16 | 15 / 5 / 68 |
| 1.4 · 5 | Phiếu bàn giao thiếu liên kết liên hệ | h | MEDIUM | 30 / 1 / 14 | 12 / 1 / 14 |
| 1.5 · 1 | Bảng phiếu sửa chữa theo ca | project | HARD | 45 / 1 / 31 | 35 / 5 / 61 |
| 2.1 · 1 | Chuyển độ sáng bản đồ | a | EASY | 6 / 1 / 10 | 4 / 1 / 10 |
| 2.1 · 2 | Các cập nhật tồn kho trong một lần bấm | choice | EASY | 8 / 2 / 19 | 6 / 1 / 3 |
| 2.1 · 3 | Chuyển hai thùng nhưng số tồn chỉ giảm một | b | MEDIUM | 15 / 1 / 84 | 19 / 4 / 95 |
| 2.1 · 4 | Nhãn khu lên xe giữ giá trị cũ | c | EASY | 22 / 1 / 14 | 9 / 1 / 14 |
| 2.1 · 5 | Hoàn tác một lần đóng dấu | f | MEDIUM | 30 / 1 / 11 | 16 / 5 / 63 |
| 2.2 · 1 | Nút chuông không báo cho component cha | a | EASY | 6 / 1 / 9 | 5 / 1 / 9 |
| 2.2 · 2 | Thứ tự xử lý khi bấm nút lồng nhau | choice | EASY | 8 / 2 / 19 | 4 / 1 / 3 |
| 2.2 · 3 | Nút in gây vòng lặp render | b | MEDIUM | 15 / 1 / 77 | 14 / 4 / 88 |
| 2.2 · 4 | Lệnh bàn phím trên bảng điều khiển | e | MEDIUM | 22 / 1 / 13 | 10 / 1 / 13 |
| 2.2 · 5 | Ghim thông báo làm mở thẻ | h | HARD | 30 / 1 / 14 | 17 / 1 / 14 |
| 2.3 · 1 | Chuyển kệ làm mất mã kiện | a | EASY | 6 / 1 / 9 | 6 / 1 / 9 |
| 2.3 · 2 | Sửa ngăn lồng sau khi chép bản ghi | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 2.3 · 3 | Tồn kho chỉ đổi sau khi làm mới | b | HARD | 15 / 1 / 84 | 20 / 5 / 99 |
| 2.3 · 4 | Sửa nháp làm đổi địa chỉ gốc | c | MEDIUM | 22 / 1 / 17 | 13 / 1 / 17 |
| 2.3 · 5 | Sắp xếp hàng xuất mà vẫn giữ thứ tự đến | d | MEDIUM | 30 / 1 / 16 | 12 / 1 / 16 |
| 2.4 · 1 | Núm chỉnh và bảng loa hiện số khác nhau | a | EASY | 6 / 1 / 9 | 5 / 1 / 9 |
| 2.4 · 2 | Trọng lượng và tổng sau một lần bấm | choice | EASY | 8 / 2 / 19 | 4 / 1 / 3 |
| 2.4 · 3 | Số xe hai trạm lệch sau khi chuyển | c | MEDIUM | 15 / 1 / 17 | 12 / 1 / 17 |
| 2.4 · 4 | Tách màn hình hiển thị cảnh tập | d | EASY | 22 / 1 / 17 | 6 / 1 / 17 |
| 2.4 · 5 | Giới hạn ghế chung cho hai nhóm khách | f | MEDIUM | 30 / 1 / 18 | 18 / 5 / 70 |
| 2.5 · 1 | Lọc phòng còn trống | a | EASY | 6 / 2 / 11 | 6 / 2 / 11 |
| 2.5 · 2 | Chi tiết đã chọn sau khi tìm kiếm | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 2.5 · 3 | Tìm kiếm làm mất phòng đã ghim | g | MEDIUM | 15 / 2 / 18 | 14 / 2 / 18 |
| 2.5 · 4 | Tìm tuyến khi đang tải và khi lỗi | e | MEDIUM | 22 / 1 / 15 | 17 / 1 / 15 |
| 2.5 · 5 | Tìm điểm dừng không phân biệt dấu | f | HARD | 30 / 1 / 15 | 20 / 5 / 67 |
| 2.6 · 1 | Hàng đợi sửa chữa có tìm kiếm và đánh dấu hoàn tất | project | HARD | 45 / 1 / 37 | 42 / 4 / 67 |
| 3.1 · 1 | Xem trước nội dung ô nhập có kiểm soát | a | EASY | 6 / 1 / 9 | 5 / 1 / 9 |
| 3.1 · 2 | Sửa ô nhập trước khi giá trị mặc định đổi | choice | EASY | 8 / 2 / 19 | 4 / 1 / 3 |
| 3.1 · 3 | Cảnh báo ô kiểm soát khi gõ chữ đầu | b | MEDIUM | 15 / 1 / 76 | 16 / 4 / 87 |
| 3.1 · 4 | Một hàm xử lý ô chữ và ô đánh dấu | d | MEDIUM | 22 / 1 / 14 | 12 / 1 / 14 |
| 3.1 · 5 | Đưa tiêu điểm về ô nhập sau khi quét | f | HARD | 30 / 1 / 16 | 19 / 5 / 68 |
| 3.2 · 1 | Kiểm mã thùng chứa khoảng trắng | a | EASY | 6 / 2 / 14 | 4 / 2 / 14 |
| 3.2 · 2 | Kiểm dữ liệu sau lần rời ô đầu | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 3.2 · 3 | Xem trước và lưu dùng hai giới hạn độ dài | g | MEDIUM | 15 / 2 / 22 | 15 / 2 / 22 |
| 3.2 · 4 | Lỗi kiểm dữ liệu hiện trước khi gửi | c | MEDIUM | 22 / 1 / 13 | 10 / 1 / 13 |
| 3.2 · 5 | Đọc số lượng theo quy tắc nhập chặt | h | MEDIUM | 30 / 1 / 16 | 16 / 1 / 16 |
| 3.2 · 6 | VS Code: kiểm form đóng gói bằng React Hook Form và Zod | manual | HARD | Mới | 32 / 4 / 48 |
| 3.3 · 1 | Gắn lỗi máy chủ với ô nhập | a | EASY | 6 / 1 / 10 | 6 / 1 / 10 |
| 3.3 · 2 | Hai lần gọi gửi trong một sự kiện | choice | EASY | 8 / 2 / 19 | 4 / 1 / 3 |
| 3.3 · 3 | Một lần bấm gửi trùng phiếu bàn giao | b | HARD | 15 / 1 / 82 | 21 / 3 / 89 |
| 3.3 · 4 | Form gửi lô hàng khi chờ và bị từ chối | e | HARD | 22 / 1 / 17 | 17 / 1 / 17 |
| 3.3 · 5 | Lỗi cũ còn hiện sau khi gửi lại thành công | f | MEDIUM | 30 / 1 / 21 | 18 / 5 / 72 |
| 3.4 · 1 | Đếm chữ tiếng Việt sau chuẩn hóa | a | EASY | 6 / 1 / 10 | 5 / 1 / 10 |
| 3.4 · 2 | Các lần nhấn Enter khi đang soạn chữ | choice | EASY | 8 / 2 / 19 | 5 / 1 / 3 |
| 3.4 · 3 | Tên trạm dùng nhiều hệ chữ | e | MEDIUM | 15 / 1 / 13 | 14 / 1 / 13 |
| 3.4 · 4 | Cùng chữ tiếng Việt nhưng tra cứu không khớp | c | MEDIUM | 22 / 1 / 12 | 11 / 1 / 12 |
| 3.4 · 5 | Lưu nhãn khi bộ gõ đang soạn chữ | h | HARD | 30 / 1 / 20 | 18 / 1 / 20 |
| 3.5 · 1 | Tạo và sửa phiếu sửa chữa | project | HARD | 45 / 1 / 52 | 48 / 3 / 61 |
| 4.1 · 1 | Đổi tiêu đề tab theo quầy đang chọn | a | EASY | Mới | 6 / 1 / 10 |
| 4.1 · 2 | Thứ tự chạy effect và hàm dọn dẹp | choice | EASY | Mới | 7 / 1 / 2 |
| 4.1 · 3 | Bộ nghe phòng cũ vẫn nhận tin | c | MEDIUM | Mới | 13 / 1 / 16 |
| 4.1 · 4 | Tách bộ đếm hiển thị khỏi tên phòng | d | MEDIUM | Mới | 19 / 1 / 19 |
| 4.1 · 5 | Hiện trạng thái kết nối khi đổi kênh | e | HARD | Mới | 24 / 1 / 15 |
| 4.2 · 1 | Tính tiền khi in thêm bản | a | EASY | Mới | 5 / 1 / 9 |
| 4.2 · 2 | Giá trị thay đổi khi React render lại | choice | EASY | Mới | 6 / 1 / 2 |
| 4.2 · 3 | Ghi chú đi theo nhầm đơn in | c | MEDIUM | Mới | 12 / 1 / 16 |
| 4.2 · 4 | Chỉ in khi nhân viên yêu cầu | d | MEDIUM | Mới | 15 / 1 / 13 |
| 4.2 · 5 | Đặt lại báo giá khi đổi loại giấy | e | HARD | Mới | 20 / 1 / 18 |
| 4.3 · 1 | Effect chạy lại khi sửa thông tin ngoài kênh | a | EASY | Mới | 6 / 1 / 9 |
| 4.3 · 2 | Giá trị trong closure và tham chiếu phụ thuộc | choice | EASY | Mới | 5 / 1 / 2 |
| 4.3 · 3 | Hàm đã đăng ký báo mã cũ | c | MEDIUM | Mới | 16 / 1 / 16 |
| 4.3 · 4 | Tránh tạo giá trị phụ thuộc mới mỗi lần render | d | MEDIUM | Mới | 12 / 1 / 15 |
| 4.3 · 5 | Đếm tin mới sau khi đổi nguồn | e | HARD | Mới | 21 / 1 / 16 |
| 4.4 · 1 | Khôi phục bản nháp đã xóa chữ | a | EASY | Mới | 6 / 1 / 8 |
| 4.4 · 2 | Giá trị mặc định và tìm kiếm trì hoãn | choice | EASY | Mới | 7 / 1 / 2 |
| 4.4 · 3 | Một hook lưu hai bản nháp riêng | f | MEDIUM | Mới | 14 / 5 / 66 |
| 4.4 · 4 | Khôi phục tiêu đề tab khi đóng bản xem trước | c | MEDIUM | Mới | 18 / 1 / 22 |
| 4.4 · 5 | Hủy lượt tìm đang chờ trong hook tự viết | e | HARD | Mới | 24 / 1 / 30 |
| 4.5 · 1 | Lưu ghi chú sửa chữa và đồng bộ tiêu đề tab | project | HARD | Mới | 39 / 4 / 64 |
| 5.1 · 1 | Đọc tên quầy từ Context | a | EASY | Mới | 5 / 1 / 9 |
| 5.1 · 2 | Provider gần nhất và giá trị mặc định | choice | EASY | Mới | 6 / 1 / 2 |
| 5.1 · 3 | Bảng con hiển thị địa điểm của bảng ngoài | c | MEDIUM | Mới | 12 / 1 / 14 |
| 5.1 · 4 | Xử lý trường hợp thiếu provider địa điểm | d | MEDIUM | Mới | 16 / 1 / 16 |
| 5.1 · 5 | Tách thiết lập quầy khỏi chữ đang sửa | e | HARD | Mới | 22 / 1 / 18 |
| 5.2 · 1 | Gửi hành động có tên | a | EASY | Mới | 5 / 1 / 8 |
| 5.2 · 2 | Hành động của reducer và tham chiếu object | choice | EASY | Mới | 7 / 1 / 2 |
| 5.2 · 3 | Form chuyển quá bước cuối | c | MEDIUM | Mới | 14 / 1 / 18 |
| 5.2 · 4 | Làm lại phiếu mà vẫn giữ mã hồ sơ | d | MEDIUM | Mới | 17 / 1 / 16 |
| 5.2 · 5 | Chặn duyệt trước khi kiểm tra | e | HARD | Mới | 23 / 1 / 16 |
| 5.3 · 1 | Chọn một thiết lập hiển thị | a | EASY | Mới | 6 / 1 / 8 |
| 5.3 · 2 | Kết quả selector và giá trị đã lưu | choice | EASY | Mới | 6 / 1 / 2 |
| 5.3 · 3 | Chia sẻ cỡ chữ giữa hai bảng | d | MEDIUM | Mới | 12 / 1 / 17 |
| 5.3 · 4 | Từ tìm tạm thời còn sau khi tải lại | c | MEDIUM | Mới | 18 / 1 / 13 |
| 5.3 · 5 | So các trường đã chọn sau khi cập nhật store | e | HARD | Mới | 21 / 1 / 17 |
| 5.4 · 1 | Đọc khu vực từ liên kết chia sẻ | a | EASY | Mới | 5 / 1 / 6 |
| 5.4 · 2 | Đọc tham số URL bị thiếu và lặp lại | choice | EASY | Mới | 7 / 1 / 2 |
| 5.4 · 3 | Khu vực không hợp lệ làm mất mọi kết quả | c | MEDIUM | Mới | 13 / 1 / 14 |
| 5.4 · 4 | Giữ tham số khác khi đổi bộ lọc | f | MEDIUM | Mới | 16 / 5 / 66 |
| 5.4 · 5 | Khôi phục bộ lọc khi quay lại | e | HARD | Mới | 25 / 1 / 25 |
| 5.5 · 1 | Hiển thị bước đặt chỗ hiện tại | a | EASY | Mới | 5 / 1 / 8 |
| 5.5 · 2 | Đổi trạm trong lúc đặt chỗ | choice | EASY | Mới | 8 / 1 / 2 |
| 5.5 · 3 | Khung giờ vẫn thuộc trạm cũ | c | MEDIUM | Mới | 14 / 1 / 19 |
| 5.5 · 4 | Chặn xác nhận sai bước | d | MEDIUM | Mới | 18 / 1 / 19 |
| 5.5 · 5 | Chia sẻ bộ lọc mà không lưu lượt đặt | e | HARD | Mới | 26 / 1 / 18 |
| 5.6 · 1 | Hàng sửa chữa dùng chung và duyệt từng phiếu | project | HARD | Mới | 46 / 4 / 71 |
| 6.1 · 1 | Nhận biết mã HTTP thành công | a | EASY | Mới | 6 / 1 / 10 |
| 6.1 · 2 | Lỗi HTTP và phản hồi đến muộn | choice | EASY | Mới | 8 / 1 / 2 |
| 6.1 · 3 | Phản hồi 503 bị hiểu nhầm là bến trống | b | MEDIUM | Mới | 15 / 4 / 63 |
| 6.1 · 4 | Thử lại cùng yêu cầu sau lỗi | d | MEDIUM | Mới | 19 / 1 / 50 |
| 6.1 · 5 | Bỏ phản hồi chậm khi đổi bến | e | HARD | Mới | 28 / 1 / 50 |
| 6.2 · 1 | Tạo khóa truy vấn theo bến | a | EASY | Mới | 5 / 1 / 9 |
| 6.2 · 2 | Định danh truy vấn và độ mới | choice | EASY | Mới | 7 / 1 / 2 |
| 6.2 · 3 | Trang hai hiện dữ liệu trang đầu | c | MEDIUM | Mới | 16 / 1 / 19 |
| 6.2 · 4 | Kiểm độ mới ngay tại ngưỡng hết hạn | d | MEDIUM | Mới | 18 / 1 / 14 |
| 6.2 · 5 | Giữ dữ liệu đã lưu khi làm mới | e | HARD | Mới | 24 / 1 / 12 |
| 6.3 · 1 | Xem trước số lượng sau khi giữ hàng | a | EASY | Mới | 5 / 1 / 8 |
| 6.3 · 2 | Cập nhật lạc quan và hoàn tác | choice | EASY | Mới | 7 / 1 / 2 |
| 6.3 · 3 | Khôi phục tồn kho khi lượt giữ bị từ chối | c | MEDIUM | Mới | 15 / 1 / 24 |
| 6.3 · 4 | Đánh dấu các mục tồn kho cần làm mới | d | MEDIUM | Mới | 18 / 1 / 13 |
| 6.3 · 5 | Chặn thao tác ghi trùng khi đang chờ | h | HARD | Mới | 24 / 1 / 24 |
| 6.4 · 1 | Phân biệt phản hồi rỗng và lỗi | a | EASY | Mới | 5 / 1 / 8 |
| 6.4 · 2 | Chọn lúc thử lại và thông báo cần hiện | choice | EASY | Mới | 7 / 1 / 2 |
| 6.4 · 3 | Bến gặp lỗi nhưng thiếu nút thử lại | e | MEDIUM | Mới | 17 / 1 / 50 |
| 6.4 · 4 | Báo lỗi làm mới mà vẫn giữ danh sách | c | MEDIUM | Mới | 19 / 1 / 14 |
| 6.4 · 5 | Giới hạn lượt thử tự động khi dịch vụ lỗi | d | HARD | Mới | 25 / 1 / 15 |
| 6.5 · 1 | Danh bạ bến có hủy yêu cầu và khôi phục sau lỗi | project | HARD | Mới | 52 / 4 / 62 |

## Đối chiếu FER202

Các điểm gần nhau nhất khi đọc JSON và nguồn của `fer202-practice`. Cùng kỹ năng nền nhưng thay đổi dữ liệu, thao tác hoặc điều kiện cần giữ.

| Đề FER202 | Điểm khác ở React |
|---|---|
| 3.1 · Render a menu list with stable keys | Nhãn kiện có trọng lượng 0 và hai kiện cùng cân. Bảng phân bến có cả hai trường dễ trùng và cảnh báo thật. |
| 3.2 · Four UI states | Bốn trạng thái hàng đợi hiện đồng thời bốn ca, ghép tên vùng và liên kết. Tìm tuyến khi đang tải và khi lỗi dùng hai nút nhận phản hồi và ô tìm. |
| 5.1 · Destructured props with default values | Nhãn tủ có hợp đồng TSX, tầng trệt bằng 0 phải giữ nguyên khi dùng giá trị mặc định. |
| 5.1 · children: a reusable Panel | Phiếu kiểm tra có nội dung con tùy chọn có liên kết, đoạn văn hoặc thiếu nội dung. Kiểm con trực tiếp để bắt bọc sai. |
| 5.1 · Split a big component into small ones | Định dạng hai khoản tiền dùng chung định dạng xu nhưng truyền hai số khác nhau. Tách khối cảnh báo giữ điều kiện ở cha. |
| 5.2 · One state object, one change handler | Một hàm xử lý ô chữ và ô đánh dấu kiểm cả thứ tự sửa ngược và bỏ dấu để bắt cách đọc value của checkbox. |
| 5.2 · Shopping list: state vs derived values | Số xe hai trạm lệch giữ tổng xe hai bến. Giới hạn ghế chung khóa đồng thời hai nhóm khách. |
| 6.1 · Pass a handler, do not call it | Nút chuông truyền qua component con. Nút in gây vòng lặp có vòng lặp lúc render và kiểm in lại sau đặt về 0. |
| 6.1 · Keyboard events: Enter to add, Escape to clear | Lệnh bàn phím báo trạng thái lệnh, giữ nguyên khi gõ chữ. Lưu nhãn khi đang soạn chữ kiểm thêm hai tín hiệu bộ gõ. |
| 6.16 · stopPropagation: a delete button inside a clickable card | Ghim thông báo có hai trạng thái độc lập, nút đọc cần nổi bọt và nút ghim cần chặn. Kiểm cả ghim lại khi thẻ đã mở. |
| 6.18 · Fix the +3 button and the delayed alert | Chuyển hai thùng giữ tổng hai số đếm và chặn khi hết thùng. Cập nhật tồn kho xen phép thay giá trị giữa hai hàm cập nhật. |
| 8.12 · Search Filter | Tìm kiếm làm mất phòng đã ghim kiểm lựa chọn còn tồn tại khi dòng biến mất rồi xuất hiện. Tìm điểm dừng không phân biệt dấu giữ chính tả gốc và kiểm chữ Đ. |
| Lab 6 · Registration Form | Phiếu tiếp nhận có bản nháp và bản đã lưu, kiểm phục hồi đúng chuỗi sau lần sửa lỗi, không có đăng ký tài khoản. |


| 8.1 · useState và useEffect | Bài 4.1 theo dõi tên tab và dọn bộ nghe cũ. Bài 4.3 tách lần đổi kênh khỏi lần sửa ghi chú. |
| 8.2 · Context và useReducer | Bài 5.1 xét provider lồng nhau và giá trị rỗng. Bài 5.2 giữ mã hồ sơ khi bắt đầu lại. |
| 9 · Router | Bài 5.4 kiểm tham số thiếu, tham số lặp và lịch sử giả trong khung chấm, không tạo tuyến. |
| 11 · Fetch và Axios | Bài 6.1 kiểm lỗi 503, thao tác thử lại và phản hồi cũ đến muộn. Mốc 6 còn kiểm cấu trúc dữ liệu. |
| Deep Lab 11 · Optimistic Todos | Bài 6.3 dùng số tồn kho, kiểm lần thất bại sau một lần đã xác nhận và giới hạn một thao tác đang chờ. |

## Kiểm và chạy lại

Các lệnh sau chạy từ gốc kho trên Node 26.8.1. Bản Chrome mà Claude báo 251/251 thuộc phiên bản trước khi sửa.

| Lệnh | Kết quả |
|---|---|
| `node scripts/codelab-xuat-de.mjs --track react-practice` | 137 đề sạch, xuất 32 JSON. |
| `node scripts/codelab-xuat-de.mjs --track react-practice --kho` | 137 đề khớp nguồn. |
| `node scripts/codelab-kiem-noi-dung.mjs --track react-practice --chi rx- --chi-tiet` | 52 câu, 0 lỗi. Phân bố đáp án a 14, b 15, c 10, d 13. |
| `node content/codelab/react-practice/nguon/_kiem.mjs` | 32 module khớp slug, 137 đề, 22 đề nhiều tệp, 414 kiểm React gồm 160 kiểm ẩn. Lời giải 150–300 từ mỗi bản, bỏ khối mã. Đối chiếu 6.338 tên đề. Chạy 52 đoạn mã, kiểm đáp án đúng, sai và bỏ trống bằng chamTinh. |
| `node content/codelab/react-practice/nguon/_sai-mau.mjs --kiem` | Dựng 110 bài sai React, khác mã đầu. Các bài choice được kiểm trực tiếp qua chamTinh. |
| `node .rx-run.mjs` | Kiểm phụ ngoại tuyến bằng React 18.3.1, Sucrase trong react-hoc.js và tác tử DOM của repo. 414/414 kiểm lời giải qua. Cả 110 mã đầu và 110 bài sai trượt ít nhất một kiểm. Dùng DOM mô phỏng và kiểm regex cục bộ. |
| `node --import ./.rx-load.mjs --test --test-reporter=spec src/services/codeLab.practice.test.ts src/services/codeLab.cham.test.ts frontend/src/lib/codelabToc.test.ts` | 58/58 qua. Loader tạm ánh xạ import sang tệp TS, không sửa test. |
| `git diff --check` | Sạch. |

Bộ kiểm 52 câu gồm 39 đoạn JavaScript chạy trực tiếp và 13 đoạn đi qua `_probe.mjs`. Các câu JSX dùng trình dịch trong kho. Các câu về hàng đợi state, sự kiện, render của Testing Library và giá trị mặc định dùng mô hình cục bộ để chạy đoạn mã. Câu 3.2 mô phỏng thời điểm kiểm sau khi rời ô. Các kết quả này chưa xác nhận hành vi của thư viện bên ngoài.

Chưa chạy Chrome bản mới, CSP web/app, bộ gõ thật, trình đọc màn hình hoặc VS Code. Workspace thiếu esbuild và các gói cho bài manual. Không cài thêm gói hoặc gọi mạng. Các tệp thử tạm ở gốc đã được dọn. Khi có môi trường đầy đủ, Claude chạy lại bằng các lệnh sau. Tệp mẫu sai tạo track tạm và đưa bản sai vào cột mã khởi đầu của máy chấm gốc.

```sh
npx tsx --test src/services/codeLab.practice.test.ts src/services/codeLab.cham.test.ts frontend/src/lib/codelabToc.test.ts
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice --chi-tiet
node content/codelab/react-practice/nguon/_sai-mau.mjs --chi-tiet
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice --app
node content/codelab/react-practice/nguon/_sai-mau.mjs --app
```

## Sáu đề cần xem kỹ

1. **1.3 · Ghi chú đã gõ biến mất khi làm mới**. Ca ẩn kiểm biểu thức key. Trang chưa tạo được lần render mới của cha bằng thao tác người dùng.
2. **3.2 · VS Code: kiểm form đóng gói bằng React Hook Form và Zod**. Có package.json và lệnh chạy. Chưa cài gói, chạy Vite hoặc kiểm kết quả thực tế.
3. **3.4 · Lưu nhãn khi bộ gõ đang soạn chữ**. Nút mô phỏng hai tín hiệu IME. Cần kiểm thời điểm Enter với bộ gõ thật.
4. **5.3 · So các trường đã chọn sau khi cập nhật store**. Dùng so sánh cục bộ để minh họa selector. Chưa đo hành vi đăng ký của Zustand.
5. **5.4 · Khôi phục bộ lọc khi quay lại**. Mảng lịch sử giả giúp chạy trong iframe. Chưa kiểm popstate trên thanh địa chỉ thật.
6. **6.1 · Bỏ phản hồi chậm khi đổi bến**. Ca ẩn chờ phản hồi cũ từ fetchGia và kiểm tên bến mới. Máy giả không tự ngắt khi nhận signal nên cần xác nhận thêm trên Chrome và với dịch vụ thật.

## Ghi nhận về khóa học

- `content/courses/react/s03-form.mjs` dòng 37, regex CHU_TEN nhận cả `..` và `--` sau trim, NFC và kiểm độ dài 2–80. Thông báo “Họ tên chỉ gồm chữ cái và khoảng trắng” thiếu các dấu câu mà luật cho phép. Đã đối chiếu qua JavaScript, giữ nguyên khóa học.
- Khóa học minh họa React 19.3.0. Máy chấm ghim React 18.3.1 ở `frontend/src/components/code-lab/cham/chamKhung.ts` dòng 30. Bài dùng React 18, gồm Context.Provider. Bài 5.3 và 6.2–6.3 minh họa hợp đồng thư viện bằng mã cục bộ. Bài có fetch dùng fetchGia, không gửi yêu cầu ra ngoài.
- Các mốc `rx-moc-N` khớp bài dự án riêng. Trang slide gộp theo tiền tố `rx-N-` nên chỉ lấy bài thường. Mục lục Code Lab nhóm mốc bằng số trong tên module.
