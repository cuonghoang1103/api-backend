# Chương 4–6 · Đối chiếu trước khi dựng video

Các đoạn Python đã chạy với bộ dữ liệu ở bài 0.1. Các mục dưới đây cần đối chiếu khi đổi môi trường hoặc kiểm lại nguồn gốc thuật ngữ. Chưa mở các trang ngoài trong lượt soạn này.

| Bài | Câu hoặc đoạn cần kiểm | Điều cần đối chiếu | Nguồn nên mở |
| --- | --- | --- | --- |
| 4.3 | Hai lần gọi bootstrap dùng cùng hạt giống | Kiểm tên tham số rng, cách xử lý mẫu suy biến và cách lấy phân vị BCa khi đổi SciPy. Đối chiếu mốc 1979 với bài Bootstrap Methods của Efron. | https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html · https://doi.org/10.1214/aos/1176344552 |
| 4.4 | Khoảng Wilson cho tỷ lệ đặt lại | Kiểm cách truyền mảng số đếm và mức alpha khi đổi statsmodels. | https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.proportion_confint.html |
| 5.1 | Phép nếm trà năm 1935 | Đối chiếu phần mô tả thiết kế tám tách với chương II của The Design of Experiments. | https://digital.library.adelaide.edu.au/ |
| 5.2 | Sáu nguyên tắc đọc p-value và khu vườn những lối đi rẽ nhánh | Đối chiếu cách diễn đạt với tuyên bố ASA và bản thảo của Gelman và Loken. | https://doi.org/10.1080/00031305.2016.1154108 · https://sites.stat.columbia.edu/gelman/research/unpublished/p_hacking.pdf |
| 5.3 | So sánh tỷ lệ đặt lại | Kiểm cờ hiệu chỉnh liên tục. Kết quả 0,0051 dùng Pearson không hiệu chỉnh, còn mốc 0,0056 dùng hiệu chỉnh liên tục. | https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.chi2_contingency.html |
| 5.4 | Số người mỗi nhóm | Kiểm cách tính cỡ nhóm đầu trong thiết kế t hai mẫu cân bằng và cách làm tròn lên. | https://www.statsmodels.org/stable/generated/statsmodels.stats.power.TTestIndPower.solve_power.html |
| 5.5 | Điều kiện kiểm soát FDR của Benjamini–Hochberg | Đối chiếu bài gốc năm 1995 và kết quả về phụ thuộc dương. | https://doi.org/10.1111/j.2517-6161.1995.tb02031.x · https://doi.org/10.1214/aos/1013699998 |
| 5.6 | Wilcoxon với hiệu đã làm tròn | Kiểm tên phương pháp asymptotic và cách xử lý đồng hạng khi đổi SciPy. | https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.wilcoxon.html |
| 6.1 | Hai cách tiếp cận mô hình hoá | Đối chiếu tên bài và năm xuất bản của bài Two Cultures. | https://doi.org/10.1214/ss/1009213726 |
| 6.2–6.4 | Bảng hệ số, HC3 và phép so tuyến tính | Khi đổi statsmodels, chạy lại để kiểm cách in bảng, nhãn hệ số tương tác và khoảng cho tổng hai hệ số. | https://www.statsmodels.org/stable/regression.html |
| 6.5 | Chỉ báo cuối tuần và tham số phân tán | Kiểm thuộc tính day_of_week của pandas và quy ước alpha cố định của họ nhị thức âm trong GLM. | https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.day_of_week.html · https://www.statsmodels.org/stable/generated/statsmodels.genmod.families.family.NegativeBinomial.html |

## Đối chiếu vòng 2

Dựa trên kết quả đối chiếu ngày 31/12/2026 do người duyệt cung cấp. Bản quét chương II của Fisher và toàn văn các bài Efron, Benjamini–Hochberg, Shmueli vẫn cần mở bản gốc để kiểm chi tiết. Tỷ lệ phủ 77,7% và 91,4% ở bài 4.3 lấy từ lần mô phỏng của người duyệt, cần giữ lại thiết kế mô phỏng nếu muốn dựng lại hình.

| Bài | Đoạn đã sửa hoặc bổ sung | Nguồn đối chiếu |
| --- | --- | --- |
| 4.2 | Dùng thuật ngữ độ xiên, phân biệt sai số chuẩn độc lập với HAC 14 trễ. | https://www.statsmodels.org/stable/regression.html |
| 4.3 | Mở bài dùng đúng phòng 2 có năm phiếu. | ratings.csv từ bài 0.1 |
| 5.1 | Đối chiếu phép đếm tách trà và cách hoán vị. | https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.permutation_test.html |
| 5.2 | Nói rõ phép kiểm được lên kế hoạch trước khi xem kết quả, bổ sung tranh luận sau năm 2016. | https://doi.org/10.1080/00031305.2019.1583913 · https://magazine.amstat.org/blog/2021/08/01/task-force-statement-p-value/ |
| 5.3 | Welch ANOVA khi không giả định phương sai đều. | https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.f_oneway.html |
| 5.5 | Sửa tần suất báo động thành khoảng hai tuần trong ba tuần. | Mô phỏng 30.000 tuần trong bài |
| 6.1 | Một hạt giống cho cả vòng lặp, thêm bài đọc của Shmueli. | https://doi.org/10.1214/10-STS330 |
| 6.2 | Đọc đúng R² 0,7185 và phân biệt khoảng cho trung bình với khoảng cho cá nhân. | Bảng hệ số và get_prediction trong bài |
| 6.4–6.5 | Dùng DataFrame để dự đoán với công thức. Khi thêm kỳ nghỉ, phép khớp nhị thức âm báo chưa hội tụ, cần xem lại nếu thay dữ liệu hoặc phiên bản. | https://www.statsmodels.org/stable/regression.html |
