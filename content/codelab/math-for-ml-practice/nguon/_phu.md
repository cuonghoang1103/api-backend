# Toán cho Machine Learning, Mục 0 và Chương 1 đến 6

Mỗi dòng theo thứ tự trong khoá. Số cuối chỉ đề trong module. Đề 1 thường là đọc mã rồi tính tay, đề 2 viết hàm, đề 3 xử lý một việc cụ thể. Đề 4 ghép cả chương và chỉ có ở bài cuối chương.

| Bài | Nội dung người học thực hành |
| --- | --- |
| 0.8 | 0.8.1 Ba trụ của khoá: tổng có trọng số, độ dốc, tỷ lệ. 0.8.2 Sai số nhỏ cộng dồn qua nhiều bước. |
| 0.9 | 0.9.1 Đổi một con số rồi đoán kết quả trước khi chạy. 0.9.2 Mỗi lần chỉ đổi một thứ, đọc nhật ký thử nghiệm. |
| 0.1 | 0.1.1 Tính trung bình bằng hai cách và so. 0.1.2 Đọc số từ chữ, dòng thiếu, phương trình một ẩn. |
| 0.2 | 0.2.1 Vector sai lệch và MSE. 0.2.2 Độ hợp lý của dữ liệu theo một giả thuyết. 0.2.3 Bias dùng chung và bias riêng. 0.2.4 Độ dốc bằng 0 mà dự báo vẫn sai. |
| 1.1 | 1.1.1 Σ, Π, chỉ số trên là địa chỉ hay luỹ thừa. 1.1.2 Trung bình có trọng số. 1.1.3 Π bắt đầu từ 1, chữ "với mọi", argmin và trường hợp bằng nhau. |
| 1.2 | 1.2.1 Thứ tự ghép hàm và ReLU. 1.2.2 Chuỗi hàm affine với ReLU. 1.2.3 Phân biệt tuyến tính, affine và hàm gãy khúc. |
| 1.3 | 1.3.1 Log cơ số 2, log của tích, log âm. 1.3.2 Tràn dưới, trung bình log, log của 0. 1.3.3 Softmax bền với số lớn. |
| 1.4 | 1.4.1 Hợp, giao, tập con, khoảng nửa mở. 1.4.2 Ảnh trùng giữa tập học và tập kiểm tra. 1.4.3 Mệnh đề kéo theo, mệnh đề đảo, phản ví dụ. 1.4.4 Ghép z, sigmoid và log loss. |
| 2.1 | 2.1.1 Vector dời chỗ và số chiều. 2.1.2 Cộng dồn các bước đi. 2.1.3 Thứ tự ô và đơn vị khi đổi bản ghi thành vector. |
| 2.2 | 2.2.1 Cộng danh sách khác cộng vector, hai vector cùng hướng. 2.2.2 Tổ hợp tuyến tính, không sửa đầu vào. 2.2.3 Phép loại suy từ, bỏ các từ đầu vào khi tìm. |
| 2.3 | 2.3.1 Tích vô hướng, chuẩn L1 và L2. 2.3.2 Cosine và vector toàn 0. 2.3.3 Gợi ý bằng tích thô so với tích đã chuẩn hoá. |
| 2.4 | 2.4.1 Hệ số chiếu, phần chiếu, phần dư. 2.4.2 Tách dọc và ngang, hướng bằng 0. 2.4.3 Bỏ một hướng, làm hai lần không đổi thêm. 2.4.4 Ghép tìm mẫu gần nhất theo L2, theo cosine và phần dư. |
| 3.1 | 3.1.1 Shape (n, d), (n,) và (n, 1), lấy hàng và cột. 3.1.2 Cột là ảnh của bước đơn vị, phép tịnh tiến không tuyến tính. 3.1.3 Nhân từng điểm với ma trận rồi cộng phần dời. |
| 3.2 | 3.2.1 `*` khác `@`, đổi thứ tự là đổi kết quả. 3.2.2 Nhân ma trận bằng vòng lặp, kích thước giữa phải khớp. 3.2.3 Liệt kê cách ghép có thể có, bảng vuông che mất lỗi. |
| 3.3 | 3.3.1 Định thức và chuyển vị. 3.3.2 Nghịch đảo 2×2, ma trận suy biến. 3.3.3 Ma trận trực giao gỡ bằng chuyển vị, còn lại dùng solve. |
| 3.4 | 3.4.1 Một, vô số hoặc không có nghiệm. 3.4.2 Khử Gauss có đổi hàng. 3.4.3 Bình phương tối thiểu và danh sách residuals rỗng. |
| 3.5 | 3.5.1 Chuyển vị khác reshape, thứ tự trục của lô ảnh. 3.5.2 Dời trục màu bằng tay, trung bình theo màu. 3.5.3 Điểm attention theo lô với swapaxes. 3.5.4 Ghép kiểm shape, học trọng số và dự báo theo lô. |
| 4.1 | 4.1.1 Hạng của bảng có cột tổng, số tham số của LoRA. 4.1.2 Đổi cơ sở trong mặt phẳng. 4.1.3 Bỏ cột phụ thuộc, bẫy one-hot cạnh cột 1. |
| 4.2 | 4.2.1 Thử Av = λv bằng tay. 4.2.2 eigh, cột là vector riêng, chấm bằng tính chất. 4.2.3 PageRank bằng phép lặp, chòi không có lối ra. |
| 4.3 | 4.3.1 Năng lượng σ², sai lệch khi cắt, số con số phải lưu. 4.3.2 Dựng lại từ k lớp, Vt đã lật sẵn. 4.3.3 Chọn hạng theo phần giữ lại và so với gửi bản gốc. |
| 4.4 | 4.4.1 Trừ trung bình, phương sai chia n−1, tỷ lệ giải thích. 4.4.2 PCA bằng SVD, chấm bằng trực giao và sai lệch dựng lại. 4.4.3 Mã hoá dữ liệu mới bằng trung bình đã lưu, dòng lạ lộ ra khi dựng lại. |
| 4.5 | 4.5.1 Chuẩn Frobenius, chuẩn phổ, số điều kiện. 4.5.2 Ridge với hai cột trùng nhau. 4.5.3 Số điều kiện trước và sau khi chỉnh thang cột. 4.5.4 Ghép trừ trung bình, hạng, số điều kiện và số hướng cần giữ. |
| 5.1 | 5.1.1 Giới hạn trái và phải, bước nhảy khác góc gãy. 5.1.2 Giới hạn bằng số tại điểm hàm không có giá trị. 5.1.3 Xác suất liên tục, quyết định nhảy bậc. |
| 5.2 | 5.2.1 Cát tuyến và sai phân trung tâm. 5.2.2 Bước h quá lớn, quá nhỏ. 5.2.3 Kiểm gradient với sai số tuyệt đối cộng tương đối, lỗi trung bình và tổng. |
| 5.3 | 5.3.1 Độ dốc của sigmoid, tanh, ReLU. 5.3.2 Quy tắc chuỗi cho một nơ-ron logistic. 5.3.3 Gradient biến mất qua nhiều tầng. |
| 5.4 | 5.4.1 f′ và f″ tại điểm dừng, trường hợp x³. 5.4.2 Taylor bậc một và bậc hai, đi xa thì hỏng. 5.4.3 Cực tiểu trên khoảng số nguyên, nghiệm ở mép. |
| 5.5 | 5.5.1 Tổng trái, tổng phải, hình thang. 5.5.2 Diện tích cộng dồn khi mốc thời gian không đều. 5.5.3 Chuẩn hoá mật độ và kỳ vọng. 5.5.4 Ghép độ dốc, cực đại, diện tích và trung bình theo thời gian. |
| 6.1 | 6.1.1 Đạo hàm riêng, đi ngược gradient. 6.1.2 Gradient bằng số, một biến xuất hiện hai lần. 6.1.3 Bước quá dài và cách chia đôi bước. |
| 6.2 | 6.2.1 Hàng là đầu ra, cột là đầu vào. 6.2.2 Jacobian bằng số và dự đoán cái nhích nhỏ. 6.2.3 Hessian 2×2, thung lũng, đỉnh, yên ngựa, độ cong theo hướng. |
| 6.3 | 6.3.1 Cộng qua mọi đường đi. 6.3.2 Đi ngược trên đồ thị có nhánh dùng chung. 6.3.3 Nhân Jacobian đã lật với vector lỗi, qua nhiều tầng. |
| 6.4 | 6.4.1 Lượt đi xuôi và δ của mạng hai nơ-ron. 6.4.2 dW, db, dv bằng tay. 6.4.3 Nơ-ron chết trên cả lô. 6.4.4 Ghép một bước huấn luyện, chỉnh cùng lúc, mất mát trước và sau. |

## Ý của bài chưa có đề riêng

- Chuẩn L∞ (2.3), κ(AᵀA) = κ² (4.5), cách viết QΛQᵀ (4.2), Monte Carlo (5.5) và chế độ đi xuôi của đạo hàm (6.3) chỉ được nhắc trong lời giải hoặc chưa nhắc. Có thể thêm khi làm đợt sau.
- einsum (3.5) có trong một cách giải khác, chưa thành đề.
