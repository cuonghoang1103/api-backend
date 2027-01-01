# Ghi chú khi đối chiếu bài giảng

Không sửa bài giảng. Tính nhẩm lại các ví dụ số của Mục 0 đến Chương 13 thì chưa thấy chỗ nào sai toán. Các chỗ dưới đây là lời văn hoặc phiên bản.

## Lời văn, có vẻ do thay chữ thành số tự động

- Bài 1.2: "0,5 người hay −một người đều vô lý" nên là "−1 người". Cùng bài có "Còn Một điều đáng thử" và câu bắt đầu bằng "một tầng mạng" viết thường.
- Bài 2.2: có chỗ chữ "quan tâm hai mũi tên" bị thành "quan t−2 mũi tên", và "tỉ lệ hai ca vẫn là 2:một". Nên đọc lại cả đoạn.
- Bài 5.5: "n khoảng cần n + một mốc thời gian" nên là "n + 1 mốc".
- Bài 1.2, 1.4, 2.1, 2.2, 3.1, 3.2 và 3.3 còn vài câu mở đầu bằng chữ "một" viết thường.

## Chương 7 đến 13, cùng kiểu lỗi ở bản tiếng Anh

- Số và chữ bị đổi lẫn nhau: "2 copies of w" (10.1), "larger 1" (10.1: "a poor choice on a larger 1", "the biggest 1"), "1, two and 4" (11.4), "take either one or minus 1" (10.4).
- Bài 8.4 và 9.5: câu sau "Common mistake" thiếu động từ hoặc bị ghép dở ("Add the variances because the means add would give…", "Replace every NaN…").
- Bài 10.2 và 13.4 nói tới scikit-learn 1.10 với `LogisticRegression(alpha=…)` thay cho `C`. Đã thử trên scikit-learn 1.10.0: bài viết đúng, `C` mới là tên đang bị bỏ dần. Các đề không dùng scikit-learn.

## Phiên bản numpy

- Bài 0.1, 4.2 và 5.5 dùng NumPy 2.5. Máy chấm Code Lab dùng 2.4.6. Ở 2.4.6, `np.linalg.eig` với ma trận đối xứng thực trả số thực (đã chạy thử), khác câu ở bài 4.2 rằng luôn trả số phức. Nên thêm một câu cho người học biết hai nơi khác phiên bản. Các đề chỉ dùng `eigh`.
- `np.trapz` không còn ở cả hai bản. Các đề không dùng tên cũ.
