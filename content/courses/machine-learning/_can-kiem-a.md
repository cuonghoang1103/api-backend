# Nhóm A · Machine Learning căn bản

Các mục dưới đây dùng tờ sự thật ngày 31/12/2026 và bản đối chiếu ngày 01/01/2027. Phần thiết lập và kết nối bên ngoài lab dành cho đọc hiểu. Kiểm lại khi đổi môi trường học.

- **0.1 · Cài đặt**. Đoạn tạo dự án và mở notebook dùng uv. Kiểm lệnh khởi tạo với Python 3.13, việc chọn kernel .venv và khởi chạy JupyterLab trên máy người học. [Hướng dẫn uv và Jupyter](https://docs.astral.sh/uv/guides/integration/jupyter/)
- **0.1 · Cài đặt**. Đoạn chọn Python dựa trên khoảng hỗ trợ của pandas 3 và NumPy 2.5. Khi đổi phiên bản, kiểm lại giao của hai khoảng và đối chiếu tệp khoá. [pandas 3.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html) · [NumPy 2.5](https://numpy.org/doc/stable/release/2.5.0-notes.html)
- **4.1 · Đọc dữ liệu**. Đoạn PostgreSQL nói về kết nối SQLAlchemy. Kiểm trình điều khiển và quyền đọc trên hệ thống thực tế. [pandas.read_sql](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html)
- **4.1–4.2 · Đọc và làm sạch**. Khi nâng pandas, đối chiếu kiểu str, cách gán qua loc và cảnh báo ChainedAssignmentError. [pandas 3.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html) · [pandas 3.1](https://pandas.pydata.org/docs/whatsnew/v3.1.0.html)
- **3.2 · Broadcasting**. Số đo 23,5 ms và 0,69 ms là thời gian một đợt 100 lần gọi trên một máy. Đo lại bằng đoạn timeit trong bài nếu đổi máy hoặc dữ liệu. [timeit](https://docs.python.org/3/library/timeit.html)

## Điều chỉnh sau đối chiếu ngày 01/01/2027

- **0.2**. Đã sửa thứ tự nhãn Anh–Việt trên 2 hình. Điểm AUC 0,681 dùng lịch sử trong bộ sinh. Khi dùng sổ thật cần kiểm ngày biết kết quả từng lượt.
- **2.2**. Đã bổ sung vạch lẻ ở cả 2 trục để mỗi ô nhỏ ứng với 1 lượt. Trước đó lưới cách 2 đơn vị nên mỗi ô nhìn thấy chứa 4 lượt.
- **3.3**. Đã bỏ số trên trục dọc hình đầu vì vị trí vẽ không phải mã lượt.
- **2.1, 4.1, 4.4**. Đối chiếu quy ước ddof, cách giữ mã dạng chữ và cách ghép khoá thiếu theo [Series.std](https://pandas.pydata.org/docs/reference/api/pandas.Series.std.html), [read_json](https://pandas.pydata.org/docs/reference/api/pandas.read_json.html) và [merge](https://pandas.pydata.org/docs/reference/api/pandas.merge.html).
