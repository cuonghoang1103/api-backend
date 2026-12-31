# Kiểm tra khi nhận bài

## Chương 8 và 10

- Máy được chỉ định dùng Python 3.14.6, NumPy 2.4.6, SciPy 1.18.0 và scikit-learn 1.8.0. Bộ xuất đã kiểm đủ 83 đề, gồm cả 48 đề cũ. Trong 35 đề mới có 19 đề Python thuần và 16 đề khai scikit-learn. Cả 70 bài sai mẫu đều trượt và 35 cách giải khác đều đạt.
- Đã đối chiếu 151 ca mới bằng cách giải độc lập. Chạy lại lời giải qua pyHarness.mjs 2 lần cho 302 kết quả khớp. Sau khi nạp thư viện, đề chậm nhất mất 58,96 ms cho toàn bộ ca trong 1 lượt trên máy này.
- Cần kiểm lại trên Pyodide 3.14.2, nhất là mẫu rút theo hạt giống ở 8.2.2, thứ tự xác suất ở 8.4.4, hiệu chỉnh với FrozenEstimator ở 10.6.3 và thời gian chạy. Đề 10.6.3 đặt cv=2 vì mặc định 5 phần đòi nhiều mẫu hơn trong mỗi lớp. Các đề mới dùng dữ liệu Python, không cần pandas.
- Đã rà số trong lời Việt bằng kiểm tra tại chỗ, bỏ qua mã và số phiên bản. Công cụ so-khong.mjs ở ngoài phạm vi đọc được phép nên cần chạy lại khi nhận bài.

## Ghi nhận trước đó cho Chương 5–7

- Phạm vi làm việc chỉ cho phép đọc trong checkout. Python 3.15.2 trong PATH thiếu scikit-learn, NumPy và pandas. Chưa dùng được CODELAB_PY, mã nguồn sklearn và so-khong.mjs ở ngoài checkout. Đã rà cách ghi số trong văn bản tiếng Việt, bỏ qua mã và số phiên bản. Cần chạy lại công cụ gốc.
- 28 đề thuần Python đã qua máy chấm của repo, gồm 56 bài sai mẫu bị bắt và 28 cách giải khác đạt. Đã chạy lại lời giải 2 lần, so với kết quả ghi sẵn và kiểm lệnh ví dụ. Cần kiểm thêm trên Python 3.14.2 và Pyodide.
- 20 đề thư viện có 87 ca. Đã kiểm cú pháp và đối chiếu kết quả theo dữ kiện nhỏ, ví dụ dùng đường thẳng qua 2 điểm, hệ số Ridge trên các cột trực giao và đếm cặp để tính AUC. Các phép tính đó chỉ kiểm số mong đợi. Chưa chạy được đối tượng sklearn, các bài sai và cách giải khác của nhóm này. JSON của nhóm này được dựng từ nguồn với kết quả ghi tay bằng hàm định dạng của bộ xuất. Chạy lại bộ xuất chính thức trên máy chấm trước khi nhận.
- Máy đích cần kiểm Python 3.14.2, NumPy 2.4.6, SciPy 1.18.0 và scikit-learn 1.8.0. Các đề thư viện khai gói scikit-learn, cần kiểm joblib đi kèm trên Pyodide ở 5.5.2 và 5.5.4. Không dùng pandas. Cần đo thời gian từng đề sau khi nạp gói và kiểm ngưỡng 2 giây.
- Cần kiểm đặc biệt stratify và hạt giống ở 5.1.2, dữ liệu hỗn hợp và tên lạ ở 5.3.2, kiểu trả về và làm tròn của Ridge ở 6.4.4, dấu hệ số và thứ tự lớp ở 7.1, class_weight ở 7.3.2, điểm SVC và các bài sai ở 7.4.3, 7.6.3 và 7.6.4. Các bài logistic dùng cấu hình mặc định, không truyền alpha hay penalty. SVC dùng decision_function.
- Checkout thiếu content/codelab/_chung/deLon.mjs. Đã lấy đúng nội dung từ HEAD để nạp bộ xuất. Không sửa tệp dùng chung hay máy chấm.

## Mục 0, Chương 1–4, 9 và 11

- 100 đề mới, cả bộ có 183 đề. Lời giải, mọi bài sai mẫu và mọi cách giải khác đã chạy trên Python 3.14 với numpy 2.4.6, pandas 3.0.2, scikit-learn 1.8.0.
- Đã giải lại 68 đề viết hàm chỉ từ đề tiếng Việt bằng mã khác, chủ yếu dùng Python thuần, rồi so với mọi ca chấm. Lượt đó phát hiện công thức tương quan ở 2.3.3 bị hai dấu sao biến thành chữ đậm, đã viết lại bằng lời.
- Các đề có mô hình hội tụ (0.2.4, 1.4.4, 9.2.3, 9.4.3, 9.8.4, 11.3.3, 11.4.3) dùng dữ liệu tách rõ hoặc làm tròn. Ở 11.4.3 đã đổi C từ 0,95 tới 1,05 mà mọi con số trong kết quả vẫn giữ nguyên.
- Đề 9.8.3 chỉ so hai điểm có bằng nhau hay không. Đã thử 6 giá trị random_state và câu trả lời giống nhau.
- Đề 3.4.1 và 3.4.3 chỉ chấm tính chất của bộ sinh số, không ghi con số ngẫu nhiên nào.
- Cần người đọc thử: các đề dài 0.2.4, 1.4.4, 2.4.4, 3.4.4, 4.4.4, 9.8.4 và 11.4.3 có nhiều quy định, nên xem người mới có đọc hết được không.
