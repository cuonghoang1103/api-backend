# Machine Learning Fundamentals, Chương 5–7

Số cuối chỉ đề trong từng bài. Đề 1 đọc số, đề 2 viết hàm, đề 3 xử lý tình huống công việc. Đề 4 ghép các bước cuối chương.

| Bài | Nội dung luyện |
| --- | --- |
| 5.1 | 5.1.1 Điểm học, điểm kiểm tra và luật luôn đoán lớp đông. 5.1.2 Chia X và y cùng lúc, giữ tỷ lệ lớp, lặp lại với hạt giống cố định. 5.1.3 Kiểm mốc thời gian, mã lượt và mã khách chung khi phục vụ khách mới. |
| 5.2 | 5.2.1 Phân biệt tìm mốc, biến đổi và dự báo. 5.2.2 fit_transform trên bảng học, fit với y, transform và predict trên bảng mới. 5.2.3 Kiểm cùng một đơn lẻ và trong lô để tìm lỗi học lại. |
| 5.3 | 5.3.1 Mã hoá ô trống và tên lạ. 5.3.2 ColumnTransformer ghép nhánh số với nhánh điền và mã hoá chữ, Pipeline nối mô hình. 5.3.3 Giữ thứ tự cột và đếm tên lạ khi lô mới thiếu màu cũ. |
| 5.4 | 5.4.1 Dấu ô trống tiết lộ nhãn. 5.4.2 Kiểm mốc và độ phân tán học từ train. 5.4.3 Chọn tín hiệu trước khi mở test, xét thời điểm biết kết quả khi dựng lịch sử. |
| 5.5 | 5.5.1 Đưa số thô vào bước cuối. 5.5.2 Lưu cả chuỗi bằng joblib và thử lại trên vùng nhớ tự tạo. 5.5.3 Kiểm nguồn, bản duyệt, môi trường, cột và phương án pickle, skops, ONNX. 5.5.4 Chia theo ngày, học, nạp lại, đối chiếu dự báo và so MAE với mốc tập học. |
| 6.1 | 6.1.1 Đọc hệ số chặn và hệ số riêng khi giữ biến kia cố định. 6.1.2 Cập nhật đồng thời hệ số bằng gradient của lỗi bình phương. 6.1.3 Khớp mặt phẳng, kiểm phần dư theo nhóm và giới hạn diễn giải. |
| 6.2 | 6.2.1 Cùng MAE nhưng khác RMSE. 6.2.2 Tính MAE, MSE, RMSE, R² âm và trường hợp mẫu số bằng 0. 6.2.3 Phân biệt tỷ lệ đạt dung sai với R², kiểm đơn vị và thứ tự đầu vào. |
| 6.3 | 6.3.1 Hệ số bù nhau, L1 và L2. 6.3.2 Hai hàm mục tiêu theo alpha. 6.3.3 Chuẩn hoá trước khi phạt, so hệ số Ridge và Lasso, kiểm độ ổn định trước khi bỏ cột. |
| 6.4 | 6.4.1 Độ dốc thay đổi theo x. 6.4.2 Bình phương, tương tác và cột hằng. 6.4.3 Chọn bậc bằng MAE xác nhận và ưu tiên mô hình đơn giản. 6.4.4 Ghép chuẩn hoá, đa thức, Ridge, chọn bậc rồi so MAE và R² trên đợt cuối. |
| 7.1 | 7.1.1 Sigmoid và log loss. 7.1.2 Dấu hệ số, xác suất lớp 1 và thứ tự ưu tiên. 7.1.3 Xác suất đa lớp, tổng và thứ tự classes_. Ngưỡng quyết định luyện tiếp ở 7.2.3 và 7.3.3. |
| 7.2 | 7.2.1 Accuracy, precision và recall từ 4 ô. 7.2.2 Ma trận nhầm lẫn, F1 và mẫu số rỗng. 7.2.3 ROC tại một ngưỡng, AUC tính cả cặp hoà và precision trung bình từ điểm gốc. |
| 7.3 | 7.3.1 Lớp hiếm 1/100, ảnh hưởng của việc thêm hoặc bớt mẫu học. 7.3.2 class_weight và sự thay đổi của xác suất. 7.3.3 Chọn ngưỡng theo chi phí và sức xử lý trên tập xác nhận rồi chấm đợt cuối. |
| 7.4 | 7.4.1 Bỏ phiếu với 1 và 3 hàng xóm. 7.4.2 Khoảng cách theo thang từng trục và thứ tự khi hoà. 7.4.3 So k-NN và SVM tuyến tính trên cùng lượt, đọc điểm có dấu. |
| 7.5 | 7.5.1 Tỷ lệ văn bản và làm mượt Laplace. 7.5.2 Độc lập có điều kiện, từ lặp, log và chuẩn hoá hậu nghiệm. 7.5.3 So MultinomialNB trên số đếm với GaussianNB trên số đo. |
| 7.6 | 7.6.1 Lề mềm, vi phạm và giá C. 7.6.2 Tổng có dấu trên vector hỗ trợ, khoảng cách bình phương và gamma. 7.6.3 Chuẩn hoá rồi khớp RBF trên các góc đối diện. 7.6.4 Cân lớp, chọn kernel trên tập xác nhận, báo chi phí và recall trên tập kiểm. |

Các đề tập trung vào phép tính và quyết định vận hành. Phần đồ thị, chuyển đổi định dạng ngoài Python và kiểm kiểu skops thực tế nằm ở bài giảng. Đề 7.5.2 dùng Python chuẩn để thấy từng số hạng trước khi đối chiếu với thư viện.
