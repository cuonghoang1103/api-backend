# Machine Learning Fundamentals, Mục 0 và Chương 1–11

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

## Mục 0, Chương 1–4, 9 và 11

| Bài | Nội dung luyện |
| --- | --- |
| 0.8 | 0.8.1 Luật viết tay so với mốc học từ ví dụ. 0.8.2 Chương trình học thuộc đạt điểm tuyệt đối trên dữ liệu cũ, tách điểm trên lượt đã gặp và lượt mới. |
| 0.9 | 0.9.1 Độ chính xác cao của luật không bao giờ báo. 0.9.2 Thử luật `if` trước, chỉ nhận mô hình khi bớt đủ lỗi. 0.9.3 Nhật ký mở tập niêm phong và những quyết định đưa ra sau khi đã xem. |
| 0.1 | 0.1.1 Sổ tay còn giữ giá trị cũ vì quên chạy lại ô. 0.1.2 So tệp khoá phiên bản giữa hai máy. Phần tải và cài đặt nằm ở bài giảng. |
| 0.2 | 0.2.1 AUC là tỷ lệ cặp xếp đúng, cặp hoà tính nửa điểm. 0.2.2 Chia học, chọn, chấm theo thời gian. 0.2.3 Danh sách gọi nhắc đầu bảng so với thói quen cũ. 0.2.4 Trọn một vòng: mốc đơn giản, mô hình, chọn trên tuần giữa, chấm tuần cuối. |
| 1.1 | 1.1.1 Tích vô hướng và thứ tự cột. 1.1.2 Nhân bảng với vector hệ số, dừng khi lệch số cột. 1.1.3 Đổi đơn vị thì hệ số phải đổi theo. |
| 1.2 | 1.2.1 Độ dốc đo từ hai bên và ý nghĩa của dấu. 1.2.2 Độ dốc riêng theo hệ số và hệ số chặn. 1.2.3 Độ dốc bằng 0 có thể là đáy, đỉnh hoặc chỗ bằng phẳng. |
| 1.3 | 1.3.1 Một bước với ba tốc độ học. 1.3.2 Ghi độ sai trước khi cập nhật. 1.3.3 Đặt lại điểm xuất phát cho từng tốc độ. |
| 1.4 | 1.4.1 Đọc hệ số trong đúng đơn vị, đoán ngoài khoảng đã học. 1.4.2 Từ chối khi vượt khoảng. 1.4.3 Hệ số cho 30 phút, MAE so với hằng số. 1.4.4 Tự viết gradient descent, chọn tốc độ học rồi đối chiếu với nghiệm của thư viện. |
| 2.1 | 2.1.1 Trung bình, trung vị và một giá trị quá lớn. 2.1.2 ddof bằng 0 và bằng 1 khi chuẩn hoá. 2.1.3 Hai nhóm trộn lẫn khiến mức trung bình chẳng giống ai. |
| 2.2 | 2.2.1 P(cháy khi chuông reo) khác P(chuông reo khi cháy). 2.2.2 Tỷ lệ nền đổi thì độ tin cậy đổi. 2.2.3 Chốt ngưỡng theo điểm tháng trước rồi mới áp dụng. |
| 2.3 | 2.3.1 Nghịch lý Simpson. 2.3.2 Tỷ lệ chung với cùng cơ cấu câu. 2.3.3 Tương quan trong từng lô trái dấu với tương quan chung. |
| 2.4 | 2.4.1 Lấy thêm dữ liệu lệch vẫn lệch. 2.4.2 Đếm theo lượt so với theo người. 2.4.3 Danh sách nhóm có tỷ lệ đổi quá nhiều. 2.4.4 Đặt lại trọng số theo cơ cấu sắp tới, tính số lượt kiểm và số ca tìm được. |
| 3.1 | 3.1.1 Shape khi lấy cột bằng số và bằng lát cắt. 3.1.2 Một mặt nạ cho cả X, y và mã. 3.1.3 Bản sao và vùng nhớ dùng chung. |
| 3.2 | 3.2.1 Lỗi bảng vuông khi trừ cột cho dãy phẳng. 3.2.2 Bảng giá bằng broadcasting. 3.2.3 Đưa hai dạng về dãy phẳng, từ chối khi lệch độ dài. |
| 3.3 | 3.3.1 axis và keepdims. 3.3.2 Trung bình bỏ qua ô trống. 3.3.3 Chia ma trận nhầm lẫn theo hàng và theo cột. |
| 3.4 | 3.4.1 Tạo lại bộ sinh số so với dùng tiếp. 3.4.2 Vị trí sau khi xáo khác mã. 3.4.3 Chia theo khách, chẳng ai nằm hai phía. 3.4.4 Bộ phân loại theo tâm gần nhất bằng numpy, điền và chuẩn hoá chỉ học từ phần học. |
| 4.1 | 4.1.1 dtype làm mất số 0 đầu mã. 4.1.2 sep, parse_dates và phiếu kiểm sau khi đọc. 4.1.3 So hai bản xuất theo mã. |
| 4.2 | 4.2.1 dropna xoá mất ca dương. 4.2.2 Cờ thiếu, trung vị học từ phần học. 4.2.3 Tách bản sao với dòng cùng mã khác nội dung. |
| 4.3 | 4.3.1 Mốc bằng đúng ngưỡng, loc và iloc. 4.3.2 Đặc trưng từ thời điểm đặt, tránh thời điểm chưa biết. 4.3.3 Dấu ngoặc khi ghép & và \|. |
| 4.4 | 4.4.1 Ghép nhiều với nhiều làm tăng dòng. 4.4.2 Lịch sử chỉ tính các ngày trước. 4.4.3 Khoá trống khi ghép và phép validate. 4.4.4 Dựng bảng huấn luyện từ tệp thô với quá khứ, giá trị thiếu và dòng lặp. |
| 9.1 | 9.1.1 Cột được chọn quyết định hàng xóm. 9.1.2 Đối chiếu nhóm với kết quả biết về sau, chú ý nhóm quá nhỏ. 9.1.3 Hàng xóm trước và sau khi chuẩn hoá. |
| 9.2 | 9.2.1 Gán, dời tâm và inertia bằng tay. 9.2.2 Một vòng k-means hai chiều, tâm chưa có điểm. 9.2.3 Chọn k bằng silhouette, đổi tâm về đơn vị gốc. |
| 9.3 | 9.3.1 Hình chiếu và phần bị mất. 9.3.2 Số thành phần đủ giữ tỷ lệ phương sai. 9.3.3 Sai số dựng lại của số đo mới. |
| 9.4 | 9.4.1 Khoảng cách tới tâm gần nhất so với độ chênh giữa hai tâm. 9.4.2 RFM tại ngày chốt, tách khách chưa đặt. 9.4.3 Pipeline chuẩn hoá và k-means, chọn vài ca lạ để xem. |
| 9.5 | 9.5.1 Ô trống khác điểm 0. 9.5.2 Gợi ý theo nhãn với bộ lọc bắt buộc. 9.5.3 Hàng xóm có đủ món chung. |
| 9.6 | 9.6.1 Tích vô hướng và một bước học. 9.6.2 Cập nhật đồng thời hai phía, có phần kéo về 0. 9.6.3 Mốc độ lệch của khách và của món trên phần để riêng. |
| 9.7 | 9.7.1 precision, recall và DCG ở ba vị trí. 9.7.2 Ba chỉ số trung bình theo người, NDCG lý tưởng. 9.7.3 Mất ở bước gom ứng viên so với mất ở bước xếp hạng. |
| 9.8 | 9.8.1 Điểm z có dấu và ngưỡng 3. 9.8.2 Gom các lần báo thành từng vụ. 9.8.3 Isolation Forest chạm trần ngoài khoảng đã học, giữ thêm giới hạn cứng. 9.8.4 So luật theo khoảng với LOF trên ca đã kiểm, báo cáo đợt cuối. |
| 11.1 | 11.1.1 Giá trị vượt thang, tên lạ và khách chưa có lịch sử. 11.1.2 Tính đặc trưng cho từng phiếu, chặn số đếm mâu thuẫn. 11.1.3 OneHotEncoder và MinMaxScaler học một lần trên phần học. |
| 11.2 | 11.2.1 Sai số có dấu bù nhau, đáp án nằm trong đầu vào. 11.2.2 Năm phép kiểm trước khi nhận bảng dữ liệu. 11.2.3 Thử trên ngày mới nhất, so với hằng số và đọc hướng lệch. Bài giảng dùng bộ diabetes, đề dùng bảng nhỏ viết sẵn. |
| 11.3 | 11.3.1 Cột xác suất theo tên lớp, mốc AUC 0,5. 11.3.2 Mỗi phiếu đúng một điểm sau khi ghép. 11.3.3 Chọn bộ cột qua ba lần chia theo thời gian. |
| 11.4 | 11.4.1 Số cuộc gọi, số bắt được và độ chính xác theo ngưỡng. 11.4.2 Giới hạn cuộc gọi theo ngày, so với gọi ngẫu nhiên. 11.4.3 Trọn dự án: đặc trưng quá khứ, chia thời gian, luật so với mô hình, báo cáo cuối. |

Bài 0.8 và 0.1 chỉ có 2 đề vì phần còn lại là định hướng và cài đặt trên máy. Bài 11.4 có 3 đề gồm đề dài khép lại cả khoá.
