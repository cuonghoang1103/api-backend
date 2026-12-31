# Kiểm tra khi nhận bài

- Bản kiểm tại máy dùng CPython 3.15.2. Cả 128 đề chỉ dùng thư viện chuẩn. Cần chạy lại với CPython 3.14.2 và máy chấm Pyodide của web, nhất là các lượt rút có hạt giống, phép tính phân vị và kết quả làm tròn.
- Đợt Chương 5, 6 và 8 dùng python3 trong PATH vì CODELAB_PY theo đề bài nằm ngoài phạm vi được phép đọc. Máy hiện thiếu NumPy. Các bài mới chỉ dùng thư viện chuẩn, cần kiểm lại trên Pyodide, nhất là hashlib, math.erfc, statistics và fractions.
- Đã khôi phục deLon.mjs từ HEAD trong checkout để chạy lệnh xuất. Bản checkout ban đầu thiếu `content/codelab/_chung/deLon.mjs` do chỉ lấy một phần cây mã. Khi xuất đề, dùng đúng tệp cùng đường dẫn trong HEAD. Nếu tệp này vắng, lệnh xuất dừng ngay ở bước nạp bộ dựng chung.
- Công cụ `so-khong.mjs` nằm ngoài thư mục làm việc. Đã đọc lại phần tiếng Việt, rà cụm chỉ số 0 và dấu thập phân trên văn bản ngoài khối mã. Cần chạy công cụ gốc khi nhận bài.
- Ví dụ về SQL, biểu đồ và bảng theo dõi dùng Python để tính số liệu đầu vào. Các bài không yêu cầu cài công cụ bên ngoài, dựng biểu đồ hoặc kiểm chứng tính năng của phiên bản thư viện cụ thể.
