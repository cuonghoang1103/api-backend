# Nhóm C · Những chi tiết cần đối chiếu trước khi dựng video

Các phép tính Python đã chạy trong lab. Danh sách dưới đây dành cho phần tra cứu ngoài lab và các mặc định có thể đổi theo phiên bản. Chưa mở các trang này trong phiên soạn bài.

| Bài | Câu hoặc chi tiết | Điều cần kiểm | Trang nên mở |
| --- | --- | --- | --- |
| 7.2 | Bảng tóm tắt dùng khoảng 89% và in cột eti89_lb, eti89_ub | Đối chiếu mặc định của ArviZ 1.4.0. Kiểm lại tên cột nếu đổi môi trường. | [ArviZ](https://python.arviz.org/) |
| 7.2 | PyMC chọn NUTS và khuyến nghị ít nhất bốn chuỗi | Đối chiếu thông báo của PyMC 6.5.1 khi quay màn hình. Thời gian chạy tùy máy. | [PyMC](https://www.pymc.io/) |
| 7.3 | Ví dụ tám trường học gắn với nghiên cứu năm 1981 | Kiểm mốc và cách mô tả bài toán luyện thi trong bài của Rubin. | [Tạp chí Journal of Educational Statistics](https://www.jstor.org/journal/jeducstat) |
| 7.4 | Khoảng Newcombe cho chênh lệch hai tỷ lệ | Kiểm chữ ký hàm và cách chọn phương pháp nếu đổi statsmodels. | [statsmodels](https://www.statsmodels.org/) |
| 8.1 | Bing đổi tiêu đề quảng cáo khoảng năm 2012, doanh thu tăng khoảng 12% | Đối chiếu mốc, thước đo doanh thu và cách mô tả thí nghiệm. | [Harvard Business Review](https://hbr.org/2017/09/the-surprising-power-of-online-experiments) |
| 8.1 | Google thử 41 sắc xanh khoảng năm 2009 | Kiểm nguồn kể lại và thời điểm. Bài chỉ dùng chuyện này để hỏi về cách chọn phương án thắng. | [Google Design](https://design.google/) |
| 8.4 | Deng và cộng sự mô tả CUPED năm 2013 | Kiểm tên bài, cách gọi và bối cảnh Microsoft. | [Microsoft Research](https://www.microsoft.com/en-us/research/publication/improving-the-sensitivity-of-online-controlled-experiments-by-utilizing-pre-experiment-data/) |
| 8.5 | GrowthBook, Statsig và Optimizely là ví dụ về nền tảng thí nghiệm | Kiểm tên sản phẩm và cách xuất dữ liệu nếu quay thao tác cụ thể. | [GrowthBook](https://docs.growthbook.io/), [Statsig](https://docs.statsig.com/), [Optimizely](https://docs.developers.optimizely.com/) |
| 8.5 | Kiểm định bảng hai nhân hai có hiệu chỉnh liên tục mặc định | Đối chiếu mặc định của SciPy nếu đổi phiên bản. | [SciPy](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.chi2_contingency.html) |
| 9.2 | Vẽ năm mũi tên rồi chọn can thiệp và kết quả | Đọc hiểu, chưa chạy. Kiểm giao diện và tập điều chỉnh trước khi quay. | [DAGitty](https://www.dagitty.net/) |
| 9.3 | Rosenbaum và Rubin năm 1983 về điểm xu hướng | Đối chiếu phát biểu cân bằng của điểm thật trong tổng thể. | [Biometrika](https://doi.org/10.1093/biomet/70.1.41) |
| 9.4 | Card và Krueger so hai bang năm 1994 | Kiểm đối tượng khảo sát và thời điểm đổi lương tối thiểu. | [American Economic Association](https://www.aeaweb.org/articles?id=10.1257/aer.84.4.772) |
| 9.4 | Giải Nobel Kinh tế năm 2021 | Đối chiếu cách ghi đóng góp của ba tác giả. | [Nobel Prize](https://www.nobelprize.org/prizes/economic-sciences/2021/summary/) |
| 9.5 | Hai phép bác bỏ của DoWhy | Kiểm lại tên phương pháp, tham số hạt giống và cách lấy new_effect nếu đổi khỏi bản 0.14. | [DoWhy](https://www.pywhy.org/dowhy/) |

## Vòng 2 · Đối chiếu ngày 31/12/2026

- Bài 7.2 sửa lỗi cấu hình nhật ký. PyMC đặt lại mức ghi khi nạp nên hai dòng logging cũ không có tác dụng. Đã bỏ cả hai, giữ cảnh báo số chuỗi và chạy lại hai lượt. [Ngưỡng chẩn đoán](https://mc-stan.org/learn-stan/diagnostics-warnings.html)
- Bài 7.3 dùng kết quả đối chiếu phòng 5, 17 và 14. Đoạn mô hình không đặt tâm chỉ để đọc hiểu. [Rubin](https://doi.org/10.3102/10769986006004377) · [PyMC](https://www.pymc.io/projects/examples/en/latest/diagnostics_and_criticism/Diagnosing_biased_Inference_with_Divergences.html)
- Bài 8.3 dùng ngưỡng SRM theo ví dụ từng đội. [Microsoft](https://www.microsoft.com/en-us/research/?p=691623) · [SRM Checker](https://lukasvermeer.nl/srm/docs/faq/)
- Bài 8.5 cập nhật đơn vị vận hành Statsig, chưa thử thao tác xuất dữ liệu. [Amplitude](https://www.amplitude.com/blog/amplitude-and-statsig-partnership)
- Bài 9.1–9.3 bổ sung tên khung kết cục tiềm năng và giới hạn ghép cặp. [Holland](https://doi.org/10.1080/01621459.1986.10478354) · [Abadie và Imbens](https://doi.org/10.3982/ECTA6474) · [King và Nielsen](https://doi.org/10.1017/pan.2019.11)
- Bài 9.4 dùng kết quả đối chiếu từ bản tóm tắt, cần mở nghiên cứu gốc khi dựng video. [Card và Krueger](https://www.nber.org/papers/w4509) · [Neumark và Wascher](https://www.nber.org/papers/w5224) · [Callaway và Sant’Anna](https://doi.org/10.1016/j.jeconom.2020.12.001) · [McCrary](https://doi.org/10.1016/j.jeconom.2007.05.005)
- Bài 9.5 nhắc giới hạn phiên bản Python của DoWhy 0.14. Phân tích độ nhạy với nguyên nhân chưa đo chỉ để đọc hiểu. [PyPI](https://pypi.org/project/dowhy/) · [DoWhy](https://www.pywhy.org/dowhy/v0.14/user_guide/refuting_causal_estimates/index.html)
