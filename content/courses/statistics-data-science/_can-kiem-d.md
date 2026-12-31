# Nhóm D · Những điểm cần đối chiếu trước khi xuất bản

Các phép chạy dùng dữ liệu giả lập và môi trường lab đã cấp. Các địa chỉ dưới đây là nơi đề nghị người duyệt tra cứu. Mình chưa mở mạng.

| Bài | Câu hoặc nội dung cần đối chiếu | Việc cần kiểm | Nơi tra |
|---|---|---|---|
| 10.1 | Gom tuần kết thúc Chủ nhật, STL và biểu đồ | Kiểm quy ước biên tuần, tên thuộc tính ngày trong tuần, tham số robust và cách lưu hình nếu đổi môi trường. | https://pandas.pydata.org/docs/ · https://www.statsmodels.org/stable/ · https://matplotlib.org/stable/ |
| 10.2 | ADF với result_object=False | Kiểm kiểu trả về, tham số và giá trị mặc định khi nâng statsmodels. | https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.adfuller.html |
| 10.3 | ETS, ARIMA và khoảng dự báo | Kiểm quy ước bậc mùa vụ và cách lấy khoảng dự báo khi dùng phiên bản khác. | https://www.statsmodels.org/stable/ |
| 10.3 | Prophet do nhóm nay thuộc Meta giới thiệu năm 2017 | Đối chiếu mốc giới thiệu, cách khai báo ngày nghỉ và lựa chọn mùa vụ. Phần Prophet chỉ đọc hiểu, chưa chạy. | https://facebook.github.io/prophet/ |
| 11.1 | Kim tự tháp Minto | Kiểm cách ghi tên phương pháp và nguồn gốc trước khi dẫn thêm tài liệu. | https://www.barbaraminto.com/ |
| 11.2 | Quarto kết xuất HTML/PDF, Jupyter chạy từ phiên sạch | Kiểm công cụ thực thi, phụ thuộc dàn trang, bộ nhớ đệm và cách chạy lại toàn bộ. Đọc hiểu, chưa chạy. | https://quarto.org/docs/ · https://docs.jupyter.org/ |
| 11.3 | Streamlit chạy lại, cache_data và AppTest | Kiểm cách xử lý bộ đệm, chọn widget và thông báo ScriptRunContext nếu dùng phiên bản khác. | https://docs.streamlit.io/ |
| 11.3 | Tự host qua nginx | Kiểm kết nối WebSocket, đường dẫn, xác thực và TLS theo cấu hình triển khai. Chỉ thử ứng dụng cục bộ bằng AppTest. | https://nginx.org/en/docs/ · https://docs.streamlit.io/ |
| 11.4 | Nghiên cứu tái định danh Netflix Prize năm 2008 | Đối chiếu năm công bố, phạm vi dữ liệu và cách liên kết điểm phim. | https://www.cs.utexas.edu/~shmat/shmat_oak08netflix.pdf |
| 11.4 | Quyền riêng tư và phạm vi chia sẻ | Đối chiếu yêu cầu áp dụng tại nơi xử lý dữ liệu trước khi dùng dữ liệu thật. Bài chỉ dùng hồ sơ mô phỏng. | https://vanban.chinhphu.vn/ |
| 12.1 | Kiểm định hai tỷ lệ và chi bình phương | Kiểm quy ước hiệu chỉnh liên tục khi đổi thư viện. Kết quả hiện tại là 0,0051 với xấp xỉ chuẩn và 0,0056 với chi bình phương có hiệu chỉnh. | https://docs.scipy.org/doc/scipy/reference/stats.html |
| 12.3 | SQL chạy trong DuckDB | Kiểm cú pháp cộng ngày, ép kiểu và đọc CSV nếu chuyển sang PostgreSQL. | https://duckdb.org/docs/ · https://www.postgresql.org/docs/ |
| 12.4 | Google Data Analytics Professional Certificate | Kiểm tên, nơi cấp, nội dung, điều kiện hoàn thành, giá theo khu vực và cách thanh toán. Chưa xác minh giá. | https://www.coursera.org/professional-certificates/google-data-analytics |
| 12.4 | IBM Data Science Professional Certificate | Kiểm tên, nơi cấp, nội dung, điều kiện hoàn thành, giá theo khu vực và cách thanh toán. Chưa xác minh giá. | https://www.coursera.org/professional-certificates/ibm-data-science |
| 12.4 | Microsoft PL-300 và Power BI Data Analyst | Kiểm tên chứng chỉ, mã bài thi, nội dung hiện hành, lịch thi, giá theo khu vực, điều kiện gia hạn và khả năng ngừng thi. Chưa xác minh giá. | https://learn.microsoft.com/credentials/certifications/power-bi-data-analyst-associate/ |
| 12.4 | Kho GitHub công khai | Kiểm quyền chia sẻ dữ liệu, quyền truy cập và nội dung lịch sử trước khi công bố. Bài tập làm cục bộ. | https://docs.github.com/ |
| 13.1–13.5 | Dữ liệu dự án và các phép kiểm đầu vào | Kiểm lại seed, phiên bản NumPy và pandas nếu đổi môi trường. Lịch học, phân nhóm bảo trì và hồ sơ bổ sung đều là kịch bản giả lập. | https://numpy.org/doc/ · https://pandas.pydata.org/docs/ |
| 13.5 | Quarto năm trang và Streamlit AppTest | Kiểm số trang thực tế, phông chữ và bộ lọc trong bài nộp. Phần Quarto đọc hiểu, chưa chạy. | https://quarto.org/docs/ · https://docs.streamlit.io/ |
