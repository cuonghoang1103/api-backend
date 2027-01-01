# Kiểm tra khi nhận bài

- 217 đề, 70 module. Mục 0 có 28, Chương 1 có 13, Chương 2 có 13, Chương 3 đến 5 mỗi chương 16, Chương 6 có 13, Chương 7 có 19, Chương 8 có 22, Chương 9 có 16, Chương 10 có 13, Chương 11 có 13, Chương 12 có 6, Chương 13 có 13. Trong đó 32 đề khai numpy, 185 đề Python thuần. Không đề nào dùng scipy.
- Máy xuất dùng Python 3.14 và numpy 2.4.6. Bộ xuất đã chạy lời giải, mọi bài sai mẫu và mọi cách giải khác.
- Gốc 1 đến Gốc 6 thêm 18 đề Python thuần. Bộ xuất bắt đủ 36 bài sai mẫu và chấp nhận 18 cách giải khác. Cần đo thời gian người mới đọc đề, nhất là khi phải nhập tuple lồng ở Gốc 4 và Gốc 6.
- Bài chữ 4.2 kiểm trị riêng và dựng lại ma trận bằng eigh. Bài 5.3 so hai biểu thức bằng số. Bài 9.4 truyền xác suất cho log_loss ở đối số thứ hai. Đã chạy trên môi trường chấm, cần đối chiếu thêm nếu đổi phiên bản thư viện.
- Các ca ghi xấp xỉ (dấu ~ trong nguồn) có kết quả tính riêng, `_dung-track.mjs` so lại với JSON ở mức 1e-6 mỗi lần dựng.
- Vector riêng và hướng PCA (4.2.2, 4.4.2) chấm bằng hàm check: Av = λv, độ dài 1, vuông góc, sai lệch khi dựng lại. Người học trả v hay −v đều đạt. Trong ca của hai đề này, trị riêng đứng đầu luôn cách xa trị riêng kế tiếp.
- Đề 5.2.2 cố ý dùng h = 1e-15 và 1e-16 để lộ nhiễu làm tròn. Kết quả chỉ cần h đó thua, không ghi con số nhiễu nào.
- Mục 0 đến Chương 6: 66 đề viết hàm đã được giải lại từ lời đề bằng mã khác, chạy trên mọi ca của JSON: 300 ca, không lệch. Người giải lại cũng là người soạn, nên vẫn cần một lượt giải mù của người khác.
- Chương 7 đến 13: 69 đề viết hàm cũng giải lại như vậy, 356 ca, không lệch. Gradient của 10.3.3 kiểm bằng sai phân với 50 chữ số. Lượt này cũng do người soạn làm.
- Hai mô hình khác đã giải mù 109 đề (102 đề Chương 7 đến 13 và 7 đề cũ vừa sửa): 108 đề đạt. Đề 10.1.1 trượt vì lời đề hở, người giải nộp tổng của `miss` thay cho cả danh sách. Mọi đề đoán kết quả nay ghi rõ biểu thức nào cho ra nhiều giá trị.
- Đã soát 199 đề cũ theo hai câu: người mới có phải đoán không, mở riêng một đề có hiểu được không. Các đề đã sửa lời chưa qua lượt giải mù mới.
- Nên cho người mới đọc thử các đề dài: 1.4.4, 3.4.2, 4.2.3, 4.4.2, 4.5.4, 5.2.3, 6.4.2, 6.4.4, 8.7.4, 10.3.3, 10.4.4, 13.2.2, 13.3.3, 13.4.4.
- `soChuongTuSlug` trong codelabToc.ts phải biết tiền tố `math-ml` thì mới tách được số chương. Đã thêm và có test.
