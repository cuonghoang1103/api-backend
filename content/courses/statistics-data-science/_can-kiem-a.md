# Nhóm A · Những chỗ cần đối chiếu trước khi dựng video

Tài liệu dưới đây là điểm tra cứu đề xuất. Lượt soạn này dùng lab cục bộ, chưa mở nguồn bên ngoài.

| Bài | Câu hoặc chi tiết cần kiểm | Nguồn nên mở |
| --- | --- | --- |
| 0.1 | Chuỗi lệnh tạo dự án, thêm gói và chạy JupyterLab bằng uv. Kiểm cách chọn kernel trong VS Code, cách đồng bộ tệp khoá và khả năng cài cùng bộ gói trên Python 3.13. Phần này đọc hiểu, chưa chạy. | [uv](https://docs.astral.sh/uv/), [JupyterLab](https://jupyterlab.readthedocs.io/), [VS Code](https://code.visualstudio.com/docs/datascience/jupyter-notebooks) |
| 0.1 | Quarto kết hợp mã và kết quả trong báo cáo. Kiểm cách render với môi trường Python đã chọn khi làm video. Đọc hiểu, chưa chạy. | [Quarto](https://quarto.org/docs/computations/python.html) |
| 0.2, 2.6 | Polars thực thi theo luồng khi gọi collect với engine streaming. Kiểm khả năng xử lý theo lô của từng phép toán trên phiên bản dùng để quay. Lab chỉ thử tệp nhỏ. | [Polars](https://docs.pola.rs/user-guide/concepts/streaming/) |
| 1.1 | Sáu loại câu hỏi và cách gọi câu hỏi cơ chế. Kiểm lại cách phân loại trong bài của Leek và Peng năm 2015. | [Science](https://www.science.org/doi/10.1126/science.aaa6146) |
| 1.3 | Wald nghiên cứu độ dễ tổn thương của máy bay dựa trên dữ liệu máy bay sống sót. Bản đồ lỗ đạn và màn đối thoại bọc giáp là bản kể giản lược, cần kiểm nguồn nếu minh hoạ. Giả định hai phần trúng đạn ngang nhau chỉ thuộc ví dụ lớp học. | [Kho tài liệu DTIC](https://discover.dtic.mil/) tìm *A Method of Estimating Plane Vulnerability Based on Damage of Survivors* |
| 1.4 | Ba nguyên tắc tidy data và cách xác định đơn vị quan sát của Wickham. | [Journal of Statistical Software](https://www.jstatsoft.org/article/view/v059i10) |
| 2.4 | Dữ liệu tuyển sinh sau đại học Berkeley năm 1973, lựa chọn khoa và tỷ lệ nhận theo khoa. Kiểm phạm vi dữ liệu trong bài gốc trước khi đưa số lên hình. Bảng hai phòng là giả lập. | [Science](https://www.science.org/doi/10.1126/science.187.4175.398), [R datasets](https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/UCBAdmissions.html) |
| 2.5 | Cú pháp width_bucket với biên tăng, giá trị đúng biên trên và nhóm ngoài khoảng. Câu PostgreSQL đọc hiểu, chưa chạy. Đối chiếu API lấy kết quả nếu đổi bản DuckDB. | [PostgreSQL](https://www.postgresql.org/docs/current/functions-math.html), [DuckDB](https://duckdb.org/docs/stable/clients/python/relational_api) |
| 3.1 | Mốc 1999 của The Grammar of Graphics và quan hệ với ggplot2, plotnine, seaborn.objects. Kiểm tên tham số khi đổi phiên bản. | [Springer](https://link.springer.com/), [ggplot2](https://ggplot2.tidyverse.org/), [plotnine](https://plotnine.org/), [seaborn](https://seaborn.pydata.org/tutorial/objects_interface.html) |
| 3.2 | Mức chính xác khi so vị trí chung, chiều dài, góc và diện tích trong nghiên cứu Cleveland và McGill năm 1984. Kiểm thứ tự theo nhiệm vụ cụ thể. | [Journal of the American Statistical Association](https://www.tandfonline.com/doi/abs/10.1080/01621459.1984.10478080) |
| 3.3 | Đồ thị Fox News về thuế năm 2012. Đối chiếu bản phát sóng gốc, mốc trục 34% và hai mức 35% và 39,6% trước khi dùng hình. Bản dựng trong bài dùng dữ liệu LabFlow. | [Fox News](https://www.foxnews.com/) và [kho truyền hình Internet Archive](https://archive.org/details/tv) |
| 3.5 | Nút lùi theo ngày, tháng và nút toàn kỳ. Kiểm thao tác chuột, bàn phím và màn hình cảm ứng trên trình duyệt khi dựng video. Lab đã xuất HTML và kiểm dữ liệu chuỗi vẽ. | [Plotly](https://plotly.com/python/range-slider/) |
