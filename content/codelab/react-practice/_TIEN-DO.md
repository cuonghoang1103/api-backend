# React · Bản mẫu Chương 1–3

Track `react-practice` để **DRAFT** chờ duyệt. 13 bài học, mỗi bài 5 đề, thêm 3 mốc dự án. Tổng 68 đề song ngữ. Bỏ 3 bài slide và 3 bài kiểm tra. Mốc dùng quầy sửa chữa tự tạo, dữ liệu cục bộ. Hợp đồng nhập liệu phù hợp để nối với Spring Boot sau này.

## Đề theo bài

Mỗi dòng theo thứ tự học. Ký hiệu a là hợp đồng props, b là sửa mã cũ, c là điều tra, d là sắp lại, e là dựng màn hình, f là phiếu việc, g là góp ý, h là phỏng vấn. **g?** là câu đọc mã chọn một đáp án. **g+** yêu cầu chọn góp ý ưu tiên rồi sửa mã. Đề đầu của mỗi bài thường là Làm quen, 6 phút.

| Bài | Đề 1 | Đề 2 | Đề 3 | Đề 4 | Đề 5 |
|---|---|---|---|---|---|
| 1.1 | a Lối vào ban đêm | g? Hai con dấu | d Biển chỉ lối chung | e Bàn đọc yên tĩnh | f Thông báo ca thứ hai |
| 1.2 | a Tủ dự phòng | g? Bản sao tuyến đường | a Chứng cứ bên lề | d Phiếu cho hai người đọc | h Độ cao bỏ ngỏ |
| 1.3 | a Nhãn kiện hàng | g? Bản kê bị cắt | b Bến trùng tên | e Sảnh chờ | c Ghi chú biến mất |
| 1.4 | a Tiêu đề đoàn kiểm tra | g? Dữ liệu của phép thử thứ hai | d Tách phần dưới nếp gấp | f Bản công khai | h Phiếu bàn giao |
| 1.5 · rx-moc-1 | Bảng quầy sửa chữa | | | | |
| 2.1 | a Bản đồ mờ | g? Lệnh sửa trong hàng đợi | b Chuyển ca qua đêm | c Vé lên xe bị chậm | f Hoàn tác dấu cuối |
| 2.2 | a Chuông riêng | g? Nút nằm bên trong | b Lệnh in chạy liên tục | e Khay bàn phím | h Ghim trong thẻ |
| 2.3 | a Mã kệ mới | g? Ngăn chung | b Sửa tồn kho im lặng | c Địa chỉ mượn | d Thứ tự xuất hàng |
| 2.4 | a Một núm, hai mặt | g? Hai số đọc cùng lúc | c Lượt chuyển bị mất | d Tín hiệu tập chung | f Sức chứa cả nhóm |
| 2.5 | a Lọc phòng còn trống | g? Lựa chọn bị ẩn | g+ Ghim trở lại | e Tên tuyến dài | f Tìm không dấu |
| 2.6 · rx-moc-2 | Quầy sửa chữa tương tác | | | | |
| 3.1 | a Nhãn trong gương | g? Mặc định đến muộn | b Cảnh báo lần sửa đầu | d Một form, hai kiểu giá trị | f Trở về máy quét |
| 3.2 | a Mã thùng sạch | g? Lần rời ô đầu | g+ Một luật ở hai nơi | c Lỗi hiện sớm | h Số từ ô chữ |
| 3.3 | a Lỗi cạnh ô nhập | g? Lần gửi thứ hai quá nhanh | b Bàn giao bị lặp | e Lô hàng bị từ chối | f Thử lại với ghi chú cũ |
| 3.4 | a Con dấu một chữ | g? Phím Enter dành riêng | e Quầy nhập song ngữ | c Chữ ký trùng | h Chữ chưa chốt |
| 3.5 · rx-moc-3 | Phiếu tiếp nhận sửa chữa | | | | |

Tổng theo khuôn a 14, b 6, c 6, d 6, e 6, f 7, g 15, h 5, dự án 3. Khuôn nhiều nhất chiếm 15/68. Các đề đầu có 3–10 dòng trong tệp làm bài. Có 6 bài mã cũ dài 60–150 dòng. Mỗi lời giải có năm bước, đoạn mã quyết định, lỗi mẫu và cách khác. Đếm chữ theo khoảng trắng sau khi bỏ thẻ và khối mã, mỗi bản EN/VI có 150–299 từ.

## Đối chiếu FER202

Các điểm gần nhau nhất khi đọc JSON và nguồn của `fer202-practice`. Cùng kỹ năng nền nhưng thay đổi dữ liệu, thao tác hoặc điều kiện cần giữ.

| Đề FER202 | Điểm khác ở React |
|---|---|
| 3.1 · Render a menu list with stable keys | Nhãn kiện có trọng lượng 0 và hai kiện cùng cân. Bến trùng tên có cả hai trường dễ trùng và cảnh báo thật. |
| 3.2 · Four UI states | Sảnh chờ hiện đồng thời bốn ca, ghép tên vùng và liên kết. Tên tuyến dài dùng hai nút nhận phản hồi và ô tìm. |
| 5.1 · Destructured props with default values | Tủ dự phòng có hợp đồng TSX, tầng trệt bằng 0 phải giữ nguyên khi dùng giá trị mặc định. |
| 5.1 · children: a reusable Panel | Chứng cứ bên lề có liên kết, đoạn văn hoặc thiếu nội dung. Kiểm con trực tiếp để bắt bọc sai. |
| 5.1 · Split a big component into small ones | Phiếu cho hai người đọc dùng chung định dạng xu nhưng truyền hai số khác nhau. Tách phần dưới nếp gấp giữ điều kiện ở cha. |
| 5.2 · One state object, one change handler | Một form, hai kiểu giá trị kiểm cả thứ tự sửa ngược và bỏ dấu để bắt cách đọc value của checkbox. |
| 5.2 · Shopping list: state vs derived values | Lượt chuyển bị mất giữ tổng xe hai bến. Sức chứa cả nhóm khóa đồng thời hai nhóm khách. |
| 6.1 · Pass a handler, do not call it | Chuông riêng truyền qua component con. Lệnh in chạy liên tục có vòng lặp lúc render và kiểm in lại sau đặt về 0. |
| 6.1 · Keyboard events: Enter to add, Escape to clear | Khay bàn phím báo trạng thái lệnh, giữ nguyên khi gõ chữ. Chữ chưa chốt kiểm thêm hai tín hiệu bộ gõ. |
| 6.16 · stopPropagation: a delete button inside a clickable card | Ghim trong thẻ có hai trạng thái độc lập, nút đọc cần nổi bọt và nút ghim cần chặn. Kiểm cả ghim lại khi thẻ đã mở. |
| 6.18 · Fix the +3 button and the delayed alert | Chuyển ca qua đêm giữ tổng hai số đếm và chặn khi hết thùng. Lệnh sửa trong hàng đợi xen phép thay giá trị giữa hai hàm cập nhật. |
| 8.12 · Search Filter | Ghim trở lại kiểm lựa chọn còn tồn tại khi dòng biến mất rồi xuất hiện. Tìm không dấu giữ chính tả gốc và kiểm chữ Đ. |
| Lab 6 · Registration Form | Phiếu tiếp nhận có bản nháp và bản đã lưu, kiểm phục hồi đúng chuỗi sau lần sửa lỗi, không có đăng ký tài khoản. |

## Kiểm và chạy lại

Từ gốc kho, các lệnh không cần trình duyệt đã chạy trên Node 26.8.1.

| Lệnh | Kết quả |
|---|---|
| `node scripts/codelab-xuat-de.mjs --track react-practice` | 68 đề sạch, ghi 16 JSON. |
| `node scripts/codelab-xuat-de.mjs --track react-practice --kho` | 68 đề sạch, JSON khớp nguồn. |
| `node scripts/codelab-kiem-noi-dung.mjs --track react-practice --chi rx- --chi-tiet` | 0 lỗi. Công cụ đếm 0 câu loại choice vì toàn bộ dùng react. |
| `node content/codelab/react-practice/nguon/_kiem.mjs` | 16 module, 68 đề, 251 kiểm, 93 ẩn. Đối chiếu 6.338 tên đề khác. Cả 13 câu đọc mã có đáp án đúng ngắn hơn ít nhất một phương án nhiễu. |
| `node content/codelab/react-practice/nguon/_sai-mau.mjs --kiem` | Dựng đủ 68 bài sai riêng, khác mã đầu. |
| `node scripts/codelab-kiem-bo-yeu.mjs --track react-practice` | 0 bộ áp dụng. Công cụ này dành cho JS. |
| `node --import ./.rx-load.mjs --test --test-reporter=spec src/services/codeLab.practice.test.ts src/services/codeLab.cham.test.ts frontend/src/lib/codelabToc.test.ts` | 58/58 qua. Node chạy trực tiếp thiếu đường dẫn import. Dùng loader tạm ánh xạ .js và import không đuôi sang .ts, giữ nguyên test. Chạy lại bằng tsx như bên dưới. |
| `node --import ./.rx-load.mjs .rx-run.mjs` | Kiểm phụ ngoại tuyến, React 18.3.1, Sucrase trong `frontend/public/tai-lieu/ttg/react/react-hoc.js`, TypeScript vendor và tác tử DOM của repo. 251/251 lời giải qua, 68/68 mã đầu và 68/68 bài sai trượt ít nhất một kiểm. DOM mô phỏng bằng Node, không xác nhận trình duyệt thật. |
| `git diff --check` | Sạch. |
| `node scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice` | Dừng khi nạp `esbuild`. Chưa chạy Chromium, CSP web/app hoặc bộ gõ thật. |

Hai tệp thử tạm ở gốc đã được dọn. Khi có môi trường đầy đủ, Claude chạy các lệnh sau. Lượt thứ ba dùng cùng máy chấm gốc, đưa mẫu sai vào cột khởi đầu trong một track tạm rồi dọn thư mục đó. Lượt này phải báo mọi mẫu sai trượt và mọi lời giải qua.

```sh
npx tsx --test src/services/codeLab.practice.test.ts src/services/codeLab.cham.test.ts frontend/src/lib/codelabToc.test.ts
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice --chi-tiet
node content/codelab/react-practice/nguon/_sai-mau.mjs --chi-tiet
npx tsx scripts/codelab-kiem-cham-trinh-duyet.mjs --track react-practice --app
node content/codelab/react-practice/nguon/_sai-mau.mjs --app
```

## Năm đề cần xem kỹ nhất

1. **Ghi chú biến mất** (1.3). Sự cố sau khi đổi phiên bản được mô tả trong đề. Bài kiểm được thao tác gõ và cấu trúc key, chưa kích hoạt lần vẽ lại của cha.
2. **Bàn đọc yên tĩnh** (1.1). Link gốc có đích thật. Cần thử Tab và đọc tên liên kết bằng trình đọc màn hình. Chương này chưa dạy state nên bài chỉ có một màn hình tĩnh.
3. **Chứng cứ bên lề** (1.2). Gần bài Panel của FER202 nhất. Ca ẩn kiểm kết cấu nội dung và khung trống, chưa kiểm thay đổi dữ liệu từ cha.
4. **Lần rời ô đầu** (3.2). Đây là câu đọc mã React Hook Form. Các bài viết mã dùng hàm cục bộ vì máy chấm không nạp React Hook Form, Zod hay resolver. Chưa kiểm hành vi thư viện thật.
5. **Chữ chưa chốt** (3.4). Hai nút tạo tín hiệu mô phỏng cho hàm xử lý. Cần xác nhận thời điểm composition và Enter với bộ gõ thật.

Các câu đọc mã dùng `src/answer.js` để chọn chữ cái, vì `cacKiem` trong `src/services/codeLab.cham.ts` đặt `an: false` cho choice. Dùng bộ xáo chung để đổi vị trí đáp án ổn định. Máy chấm React kiểm chữ đã chọn, sau đó bấm nút xem nội dung lựa chọn ở ca ẩn. Hai bài g+ có thêm `src/review.js` và kiểm hành vi sửa mã. Cảnh báo ở bài b là thông báo phát triển hoặc nhật ký gỡ lỗi, máy chấm dùng React production nên kiểm bằng hành vi và cấu trúc.

## Ghi nhận về khóa học

- `content/courses/react/s03-form.mjs` dòng 37, `CHU_TEN` chỉ kiểm tập ký tự. Thử regex gốc sau trim, NFC và điều kiện độ dài 2–80 cho `..` và `--` đều trả true. Không có chữ cái nào trong hai đầu vào. Thông báo “Họ tên chỉ gồm chữ cái và khoảng trắng” cũng thiếu nháy đơn, chấm, gạch nối mà luật cho phép. Đối chiếu phần giải thích ở dòng 1680–1683.
- Ví dụ khóa học dùng React 19.3.0 theo đầu `s03-form.mjs`. Máy chấm ghim React 18.3.1 trong `frontend/src/components/code-lab/cham/chamKhung.ts` dòng 30. Các đề dùng API React 18 và JSX, có TSX cho hợp đồng Locker. Máy chấm biên dịch TSX nhưng không kiểm kiểu.
- Các mốc `rx-moc-N` khớp bài dự án riêng. Trang slide gộp theo tiền tố `rx-N-` nên chỉ lấy bài thường. Mục lục Code Lab nhóm dự án bằng số trong tên module.
