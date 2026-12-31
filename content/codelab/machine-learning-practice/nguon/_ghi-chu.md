# Ghi chú khi đối chiếu bài giảng

- Bài 5.5 in phiên bản scikit-learn 1.10.0, bài 7.1 và 7.2 dùng LogisticRegression(alpha=1.0). Máy chấm của bộ luyện là 1.8.0 nên cần kiểm riêng trước khi dùng lại ví dụ trong bài giảng. Các đề dùng LogisticRegression mặc định.
- Bài 5.5 có câu “kiểm tra từng bước có chuyển được 0 rồi so đầu ra”. Nên đọc lại chữ 0 ở đây vì câu đang hỏi khả năng chuyển đổi sang ONNX.
- Bài 7.2 có câu “Bình phương giữ thứ tự các số 0 âm”. Điều kiện trong ví dụ là xác suất từ 0 đến 1. Cần sửa cụm “0 âm” trong bài giảng.

## Mục 0, Chương 1–4, 9 và 11

- Bài 2.3 viết “16 điểm%” (hai chỗ) và bài 2.4 viết “6 điểm%”. Nên viết “16 điểm phần trăm” và “6 điểm phần trăm”, đúng như bản tiếng Anh ghi percentage points.
- Bài 0.1 ghi NumPy 2.5.5, pandas 3.1.2 và scikit-learn 1.10.0. Máy chấm Code Lab dùng NumPy 2.4.6, pandas 3.0.2 và scikit-learn 1.8.0. Nên thêm một câu cho người học biết hai nơi khác phiên bản.
- Bài 9.2 giải thích mặc định của n_init theo scikit-learn 1.10. Các đề luôn ghi rõ n_init=10 nên kết quả không phụ thuộc mặc định.
- Bài 11.3 nói tới mức phạt alpha của hồi quy logistic. LogisticRegression ở scikit-learn 1.8.0 dùng C, chưa nhận alpha. Các đề dùng LogisticRegression mặc định. Ghi chú này trùng với ghi chú cũ cho bài 7.1 và 7.2.
