# Nhóm C · Chương 7–9

Các ví dụ LabFlow là dữ liệu giả định. Mã Python và đầu ra đã được đối chiếu trong phòng lab. Các điểm dưới đây dành cho lần rà soát trước khi xuất bản.

- **7.3** · Đoạn đối chiếu Adam với PyTorch chỉ đọc hiểu, chưa chạy. Nếu thực hiện phép so sánh, cần dùng cùng điểm đầu, kiểu số, tốc độ 0,2, hai beta, epsilon và không phạt trọng số. Kiểm tra [công thức Adam](https://docs.pytorch.org/docs/2.16/generated/torch.optim.Adam.html) và [bài gốc](https://arxiv.org/abs/1412.6980).
- **7.6** · Phần giải thích hàm gọi lại của PyTorch chỉ đọc hiểu, chưa chạy. Đường đi trong hình lấy từ SciPy với L-BFGS-B không đặt giới hạn. Đối chiếu [LBFGS của PyTorch](https://docs.pytorch.org/docs/2.16/generated/torch.optim.LBFGS.html) và [tài liệu SciPy](https://docs.scipy.org/doc/scipy/reference/optimize.minimize-lbfgsb.html) nếu đổi bộ giải.
- **8.5** · Đoạn về hạt giống và mẫu nhị thức cần chạy lại nếu đổi NumPy. Đối chiếu [ghi chú phát hành NumPy 2.5](https://numpy.org/doc/stable/release/2.5.0-notes.html). Hạt giống cố định chỉ dùng để tái hiện trong cùng môi trường.
- **9.4** · Đoạn về logits của PyTorch chỉ đọc hiểu, chưa chạy. Đối chiếu [CrossEntropyLoss](https://docs.pytorch.org/docs/2.16/generated/torch.nn.CrossEntropyLoss.html). Phần so sánh với scikit-learn đã chạy bằng tham số y_proba.
- **9.4** · Khi dựng video về RLHF, DPO và VAE, kiểm tra cách diễn giải vai trò của KL theo từng mục tiêu trong [bài RLHF](https://arxiv.org/abs/2203.02155), [bài DPO](https://arxiv.org/abs/2305.18290) và [bài VAE](https://arxiv.org/abs/1312.6114). Các nguồn này chưa được mở trong phiên làm việc ngoại tuyến.

## Rà soát ngày 01/01/2027

- **7.1** · Sửa tỉ lệ loss còn lại từ hơn 1/2 thành gần 48% vì 3,87706/8 ≈ 0,485.
- **7.4** · Hình đã trừ 1 ở cả 2 lát cắt. Điểm yên ngựa có cả hướng tăng và hướng giảm, còn điều kiện độc lập tuyến tính chỉ loại tổ hợp triệt tiêu với các hệ số không đồng thời bằng 0.
- **8.1** · Sửa chú thích biểu đồ. Cột đầu dùng 20 lượt muộn trong 100 lượt, chỉ 2 cột sau dùng chung tử số 18.
- **7.3 và 7.6** · Các mặc định PyTorch theo tờ đối chiếu ngày 01/01/2027, chưa chạy trong lab. Xem [RMSprop](https://docs.pytorch.org/docs/2.16/generated/torch.optim.RMSprop.html) và [Linear](https://docs.pytorch.org/docs/2.16/generated/torch.nn.Linear.html).
- **9.4** · Tờ đối chiếu xác nhận chiều KL trong VAE và vai trò của mô hình tham chiếu trong DPO. Khi đọc công thức, xem [VAE](https://arxiv.org/html/1312.6114) và [DPO](https://arxiv.org/html/2305.18290).
