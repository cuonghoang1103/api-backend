# Kiểm tra khi nhận bài

- 97 đề, 31 module: Mục 0 có 10, Chương 1 có 13, Chương 2 có 13, Chương 3 đến 5 mỗi chương 16, Chương 6 có 13. Trong đó 17 đề khai numpy, 80 đề Python thuần. Không đề nào dùng scipy.
- Máy xuất dùng Python 3.14 và numpy 2.4.6. Bộ xuất đã chạy lời giải, mọi bài sai mẫu và mọi cách giải khác.
- Các ca ghi xấp xỉ (dấu ~ trong nguồn) có kết quả tính riêng, `_dung-track.mjs` so lại với JSON ở mức 1e-6 mỗi lần dựng.
- Vector riêng và hướng PCA (4.2.2, 4.4.2) chấm bằng hàm check: Av = λv, độ dài 1, vuông góc, sai lệch khi dựng lại. Người học trả v hay −v đều đạt. Trong ca của hai đề này, trị riêng đứng đầu luôn cách xa trị riêng kế tiếp.
- Đề 5.2.2 cố ý dùng h = 1e-15 và 1e-16 để lộ nhiễu làm tròn. Kết quả chỉ cần h đó thua, không ghi con số nhiễu nào.
- 66 đề viết hàm đã được giải lại từ lời đề bằng mã khác, chạy trên mọi ca của JSON: 300 ca, không lệch. Người giải lại cũng là người soạn, nên vẫn cần một lượt giải mù của người khác.
- Nên cho người mới đọc thử các đề dài: 1.4.4, 3.4.2, 4.2.3, 4.4.2, 4.5.4, 5.2.3, 6.4.2, 6.4.4.
- `soChuongTuSlug` trong codelabToc.ts phải biết tiền tố `math-ml` thì mới tách được số chương. Đã thêm và có test.
