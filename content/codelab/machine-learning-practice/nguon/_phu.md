# Machine Learning Fundamentals, Chương 5–8 và 10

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

## Chương 8 và 10

| Bài | Nội dung luyện |
| --- | --- |
| 8.1 | 8.1.1 Lần theo nhánh tại mốc chia, phân biệt nhãn và xác suất lá. 8.1.2 Tìm trung điểm, tính Gini có trọng số và mức giảm. 8.1.3 Giới hạn độ sâu, số mẫu tối thiểu, số lá và độ nhạy với mẫu lẻ. |
| 8.2 | 8.2.1 Trung bình xác suất, bỏ phiếu và lỗi chung. 8.2.2 Lấy mẫu có hoàn lại, đếm lượt lặp và mẫu vắng. 8.2.3 Chọn đặc trưng ngẫu nhiên, tráo chung hai cột trùng tín hiệu, so AUC với tỷ trọng giảm độ lẫn. |
| 8.3 | 8.3.1 Gradient âm và tốc độ học. 8.3.2 Sửa phần dư qua 2 lượt, giữ cả dòng đã đoán đúng. 8.3.3 Chọn số vòng bằng MAE xác nhận, xử lý dữ liệu thiếu và cân nhắc biến thể chia khoảng. |
| 8.4 | 8.4.1 AUC và vị trí đầu. 8.4.2 Số ca trúng trong ngân sách, xử lý hoà và mốc ngẫu nhiên. 8.4.3 So chênh lệch cùng kỳ và phân biệt phát hiện với tác dụng can thiệp ở 8.4.2. 8.4.4 So logistic, rừng và boosting trên cùng khảo sát, chốt bằng valid rồi kiểm trên test. |
| 10.1 | 10.1.1 Nhận diện học chưa tới và học thuộc. 10.1.2 Đường học tập trên phần xác nhận cố định, thay đổi số mẫu và cân nhắc thời điểm lấy mẫu. 10.1.3 Chọn độ sâu trong mức chấp nhận được và giữ riêng phép kiểm cuối. |
| 10.2 | 10.2.1 Số lượt học và người trùng giữa hai phần. 10.2.2 StratifiedKFold và thước chuẩn hoá riêng từng lượt. 10.2.3 GroupKFold, pipeline, dự báo ngoài phần học theo thứ tự gốc và kiểm số lớp trước khi tính AUC. |
| 10.3 | 10.3.1 Tham số học được, siêu tham số và ngân sách tìm theo lưới hoặc lấy mẫu. 10.3.2 GridSearchCV, học lại và chấm trên tập cuối. 10.3.3 Phá hoà theo độ ổn định và số trang truy xuất. |
| 10.4 | 10.4.1 Điểm trung bình và khoảng quan sát. 10.4.2 Điểm từng kỳ, độ lệch chuẩn tổng thể, khoảng dao động và giới hạn khi diễn giải độ bất định. 10.4.3 Tính chênh lệch trước khi làm tròn và đếm số kỳ thắng. |
| 10.5 | 10.5.1 Đọc đóng góp SHAP cho một dự báo. 10.5.2 Tỷ trọng giảm độ lẫn và mức giảm điểm sau hoán vị, kể cả mức âm. 10.5.3 Phụ thuộc từng phần, tổ hợp ít gặp và giới hạn suy luận nhân quả. |
| 10.6 | 10.6.1 Số ca kỳ vọng và Brier. 10.6.2 So xác suất với tần suất từng khoảng, đếm mẫu và bỏ khoảng rỗng. 10.6.3 Giữ cây cố định, hiệu chỉnh sigmoid và isotonic trên tập riêng rồi kiểm Brier trên ca mới. |
| 10.7 | 10.7.1 Độ trễ và cửa sổ lẫn đích. 10.7.2 Ngày thiếu và số đo 0. 10.7.3 Chia theo thời gian, chừa khoảng trống và lọc nhãn về muộn. 10.7.4 Dự báo từng ngày, so MAE hồi quy với số hôm qua và trung bình đích học. |

Đề 8.2.3 tắt bootstrap để cô lập tác động của việc tráo cột. Đề 8.2.2 luyện riêng cách rút mẫu. Đề 8.3.3 dùng dữ liệu số và đề 10.5.1 đọc đóng góp có sẵn. Bài giảng trình bày thêm cách chọn thư viện boosting, xử lý cột phân loại và tính SHAP.
