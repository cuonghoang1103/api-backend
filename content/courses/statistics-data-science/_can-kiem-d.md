# Nhóm D · Những điểm cần đối chiếu trước khi xuất bản

Các phép chạy dùng dữ liệu giả lập và môi trường lab đã cấp. Các địa chỉ dưới đây là nơi đề nghị người duyệt tra cứu. Mình chưa mở mạng.

| Bài | Câu hoặc nội dung cần đối chiếu | Việc cần kiểm | Nơi tra |
|---|---|---|---|
| 10.1 | Gom tuần kết thúc Chủ nhật, STL và biểu đồ | Kiểm quy ước biên tuần, tên thuộc tính ngày trong tuần, tham số robust và cách lưu hình nếu đổi môi trường. | https://pandas.pydata.org/docs/ · https://www.statsmodels.org/stable/ · https://matplotlib.org/stable/ |
| 10.2 | ADF với result_object=False | Kiểm kiểu trả về, tham số và giá trị mặc định khi nâng statsmodels. | https://www.statsmodels.org/stable/generated/statsmodels.tsa.stattools.adfuller.html |
| 10.3 | ETS, ARIMA và khoảng dự báo | Kiểm quy ước bậc mùa vụ và cách lấy khoảng dự báo khi dùng phiên bản khác. | https://www.statsmodels.org/stable/ |
| 10.3 | Prophet do Facebook (nay là Meta) phát hành năm 2017 | Đối chiếu mốc giới thiệu, cách khai báo ngày nghỉ và lựa chọn mùa vụ. Phần Prophet chỉ đọc hiểu, chưa chạy. | https://research.facebook.com/blog/2017/2/prophet-forecasting-at-scale/ · https://meta.github.io/prophet/ |
| 11.1 | Kim tự tháp Minto | Kiểm cách ghi tên phương pháp và nguồn gốc trước khi dẫn thêm tài liệu. | https://www.barbaraminto.com/ |
| 11.2 | Quarto kết xuất HTML/PDF, Jupyter chạy từ phiên sạch | Kiểm công cụ thực thi, phụ thuộc dàn trang, bộ nhớ đệm và cách chạy lại toàn bộ. Đọc hiểu, chưa chạy. | https://quarto.org/docs/computations/python.html · https://docs.jupyter.org/ |
| 11.3 | Streamlit chạy lại, cache_data và AppTest | Kiểm cách xử lý bộ đệm, chọn widget và thông báo ScriptRunContext nếu dùng phiên bản khác. | https://docs.streamlit.io/ |
| 11.3 | Tự host qua nginx | Kiểm kết nối WebSocket, đường dẫn, xác thực và TLS theo cấu hình triển khai. Chỉ thử ứng dụng cục bộ bằng AppTest. | https://nginx.org/en/docs/http/websocket.html · https://docs.streamlit.io/ |
| 11.4 | Nghiên cứu tái định danh Netflix Prize năm 2008 | Đối chiếu năm công bố, phạm vi dữ liệu và cách liên kết điểm phim. | https://arxiv.org/abs/cs/0610105 · PDF hội nghị cũ trả 404, cần tra bản xuất bản năm 2008 |
| 11.4 | Quyền riêng tư và phạm vi chia sẻ | Đối chiếu yêu cầu áp dụng tại nơi xử lý dữ liệu trước khi dùng dữ liệu thật. Bài chỉ dùng hồ sơ mô phỏng. | https://vanban.chinhphu.vn/ |
| 12.1 | Kiểm định hai tỷ lệ và chi bình phương | Kiểm quy ước hiệu chỉnh liên tục khi đổi thư viện. Kết quả hiện tại là 0,0051 với xấp xỉ chuẩn và 0,0056 với chi bình phương có hiệu chỉnh. | https://docs.scipy.org/doc/scipy/reference/stats.html |
| 12.3 | SQL chạy trong DuckDB | Kiểm cú pháp cộng ngày, ép kiểu và đọc CSV nếu chuyển sang PostgreSQL. | https://duckdb.org/docs/2.0/data/csv/overview.html · https://www.postgresql.org/docs/ |
| 12.4 | Google Data Analytics Professional Certificate | Kiểm tên, nơi cấp, nội dung, điều kiện hoàn thành, giá theo khu vực và cách thanh toán. Chưa xác minh giá. | https://www.coursera.org/professional-certificates/google-data-analytics |
| 12.4 | IBM Data Science Professional Certificate | Kiểm tên, nơi cấp, nội dung, điều kiện hoàn thành, giá theo khu vực và cách thanh toán. Chưa xác minh giá. | https://www.coursera.org/professional-certificates/ibm-data-science |
| 12.4 | Microsoft PL-300 và Power BI Data Analyst | Kiểm tên chứng chỉ, mã bài thi, nội dung hiện hành, lịch thi, giá theo khu vực, điều kiện gia hạn và khả năng ngừng thi. Chưa xác minh giá. | https://learn.microsoft.com/credentials/certifications/power-bi-data-analyst-associate/ · https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/pl-300 |
| 12.4 | Kho GitHub công khai | Kiểm quyền chia sẻ dữ liệu, quyền truy cập và nội dung lịch sử trước khi công bố. Bài tập làm cục bộ. | https://docs.github.com/ |
| 13.1–13.5 | Dữ liệu dự án và các phép kiểm đầu vào | Kiểm lại seed, phiên bản NumPy và pandas nếu đổi môi trường. Lịch học, phân nhóm bảo trì và hồ sơ bổ sung đều là kịch bản giả lập. | https://numpy.org/doc/ · https://pandas.pydata.org/docs/ |
| 13.5 | Quarto năm trang và Streamlit AppTest | Kiểm số trang thực tế, phông chữ và bộ lọc trong bài nộp. Phần Quarto đọc hiểu, chưa chạy. | https://quarto.org/docs/ · https://docs.streamlit.io/ |

## Vòng 2 · Đối chiếu ngày 31/12/2026 theo tài liệu người duyệt cung cấp

- 11.1, 11.4 và 12.4. Chưa mở được trang Minto, PDF hội nghị Netflix, toàn văn Luật 91/2025/QH15 và trang IBM. Đối chiếu luật và Nghị định 356/2025/NĐ-CP tại https://vanban.chinhphu.vn/ và thông tin triển khai ngày 05/12/2025 tại https://sbv.gov.vn/. Kiểm lại giá tại Việt Nam và nội dung chương trình trước khi đăng ký.
- 11.3. Đối chiếu thời hạn và phạm vi bộ đệm tại https://docs.streamlit.io/develop/api-reference/caching-and-state/st.cache_data. Phần nginx, Quarto, Jupyter và Prophet đọc hiểu, chưa chạy.
- 12.1. Đã sửa thẻ 2 để nói rõ p-value được tính khi giả sử H0 đúng. Bổ sung phần tiếng Việt về tổng thể thật và cách luyện thẻ.
- 12.3. Đổi read_csv_auto sang read_csv. DuckDB 2.0.1 báo lỗi cú pháp với tên cột at không có dấu ngoặc kép trong bảng thử, nên ví dụ phễu dùng "at" ở cả khai báo lẫn truy vấn. Hai lần chạy đều cho 2 người mở và 1 người xác nhận.
- 13.4. Lịch công chức nghỉ Tết là gợi ý cho kịch bản, cần hỏi lịch thực của phòng. Nguồn https://hatinh.gov.vn/vi/bai-viet/tet-nguyen-dan-2027-cong-chuc-vien-chuc-duoc-nghi-7-ngay-lien-tuc

## Mốc đối chiếu dành cho người chấm dự án

- 13.1. Có 36 dòng lặp tổ hợp người, ngày và giờ sau lần đầu. Không tự xoá nếu chưa xác định đó là lỗi hay đặt hộ.
- 13.2. Bộ sinh dùng cùng xác suất vắng cho mọi phòng. Trong nhóm đã đến hoặc vắng, tỷ lệ thật là 0,12/(0,12+0,78) = 13,3%. Phòng 1 có 13,4% trên 14.877 lượt, phòng 2 có 13,3% trên 10.810, phòng 3 có 12,5% trên 6.506 và phòng 4 có 3 trên 31, tức 9,7%. Chi bình phương ba phòng đầu cho p = 0,17. Không kết luận phòng 4 đáng tin nhất. Khi gộp một phần, xem mức kéo về gần 13% và độ nhạy với prior.
- 13.3. Bộ sinh đặt hiệu ứng bảo trì −4 điểm phần trăm mỗi máy mỗi ngày. Nhóm so từ 5,4% lên 7,5%, nhóm đích từ 9,8% xuống 5,9%. Sai khác kép −6,0 điểm, khoảng 95% theo cụm máy [−8,1; −3,8] chứa −4. Mốc giả 01/02/2026 cho −0,5 [−3,0; 2,1]. Kiểm cách tính khoảng và tính hoán đổi của nhãn khi chỉ có 24 máy.
- 13.4. Tính cả ô trống, phòng 1 có 2.046 trên 4.800 ô vượt ba máy, riêng ca 10 giờ có 700 trên 960 ô. Nếu chỉ nhóm các ô có lượt, tỷ lệ sẽ khác.
