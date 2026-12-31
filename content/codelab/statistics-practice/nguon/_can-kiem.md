# Kiểm tra khi nhận bài

- Chương 10–12 dùng Python 3.15.2 trong PATH. Theo giới hạn thư mục làm việc, chưa chạy đường dẫn CODELAB_PY và so-khong.mjs ở ngoài cây mã. Cần đối chiếu lại trên Python 3.14.2 và Pyodide, nhất là sqlite3, hàm cửa sổ, so tuple chứa số thực và cách làm tròn. Đã rà riêng văn bản tiếng Việt ngoài mã để tìm cụm chỉ số 0 và dấu thập phân.
- Các ngưỡng xét duyệt, ngưỡng cảnh báo và quy tắc che ô là giả định riêng của từng tình huống. Cần kiểm lại quy định áp dụng cho dữ liệu thật, điều kiện cấp chứng chỉ và hướng dẫn sử dụng công cụ khi cập nhật bài giảng.

- Chương 7 và 9 dùng Python chuẩn, chạy bằng python3 3.15.2 trong PATH. Đường dẫn CODELAB_PY và công cụ so-khong.mjs nằm ngoài worktree nên chưa chạy. Cần kiểm lại trên Python 3.14.2 và Pyodide, nhất là phép nội suy, làm tròn và so số thực. Bài Metropolis dùng chuỗi đề xuất và số rút đã ghi sẵn, bài kiểm giả dược dùng nhãn đã chia sẵn.
- Các bài PyMC và DoWhy luyện phép tính trên dữ liệu nhỏ, dùng chỉ số chẩn đoán cho trước và đồ thị dạng dict. Ngưỡng quyết định là quy tắc của từng tình huống. Phần thao tác thư viện và diễn giải lịch sử nằm trong bài giảng.

- Bản kiểm tại máy dùng CPython 3.15.2. Cả 128 đề chỉ dùng thư viện chuẩn. Cần chạy lại với CPython 3.14.2 và máy chấm Pyodide của web, nhất là các lượt rút có hạt giống, phép tính phân vị và kết quả làm tròn.
- Đợt Chương 5, 6 và 8 dùng python3 trong PATH vì CODELAB_PY theo đề bài nằm ngoài phạm vi được phép đọc. Máy hiện thiếu NumPy. Các bài mới chỉ dùng thư viện chuẩn, cần kiểm lại trên Pyodide, nhất là hashlib, math.erfc, statistics và fractions.
- Đã khôi phục deLon.mjs từ HEAD trong checkout để chạy lệnh xuất. Bản checkout ban đầu thiếu `content/codelab/_chung/deLon.mjs` do chỉ lấy một phần cây mã. Khi xuất đề, dùng đúng tệp cùng đường dẫn trong HEAD. Nếu tệp này vắng, lệnh xuất dừng ngay ở bước nạp bộ dựng chung.
- Công cụ `so-khong.mjs` nằm ngoài thư mục làm việc. Đã đọc lại phần tiếng Việt, rà cụm chỉ số 0 và dấu thập phân trên văn bản ngoài khối mã. Cần chạy công cụ gốc khi nhận bài.
- Ví dụ về SQL, biểu đồ và bảng theo dõi dùng Python để tính số liệu đầu vào. Các bài không yêu cầu cài công cụ bên ngoài, dựng biểu đồ hoặc kiểm chứng tính năng của phiên bản thư viện cụ thể.
