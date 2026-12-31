# Nhóm A · Machine Learning căn bản

Các mục dưới đây dùng tờ sự thật ngày 31/12/2026. Phần thiết lập và kết nối bên ngoài lab dành cho đọc hiểu. Kiểm lại khi đổi môi trường học.

- **0.1 · Cài đặt (bài 0.3 nếu đếm cả hai bài mở đầu)**. Đoạn tạo dự án và mở notebook dùng uv. Kiểm lệnh khởi tạo với Python 3.13, việc chọn kernel .venv và khởi chạy JupyterLab trên máy người học. [Hướng dẫn uv và Jupyter](https://docs.astral.sh/uv/guides/integration/jupyter/)
- **0.1 · Cài đặt**. Đoạn chọn Python dựa trên khoảng hỗ trợ của pandas 3 và NumPy 2.5. Khi đổi phiên bản, kiểm lại giao của hai khoảng và đối chiếu tệp khoá. [pandas 3.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html) · [NumPy 2.5](https://numpy.org/doc/stable/release/2.5.0-notes.html)
- **4.1 · Đọc dữ liệu**. Đoạn PostgreSQL nói về kết nối SQLAlchemy. Kiểm trình điều khiển và quyền đọc trên hệ thống thực tế. [pandas.read_sql](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html)
- **4.1–4.2 · Đọc và làm sạch**. Khi nâng pandas, đối chiếu kiểu str, cách gán qua loc và cảnh báo ChainedAssignmentError. [pandas 3.0](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html) · [pandas 3.1](https://pandas.pydata.org/docs/whatsnew/v3.1.0.html)
- **3.2 · Broadcasting**. Số đo 23,5 ms và 0,69 ms là thời gian một đợt 100 lần gọi trên một máy. Đo lại bằng đoạn timeit trong bài nếu đổi máy hoặc dữ liệu. [timeit](https://docs.python.org/3/library/timeit.html)
