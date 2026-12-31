# Ghi chú khi đối chiếu bài giảng

Không sửa bài giảng. Tính nhẩm lại các ví dụ số của Mục 0 đến Chương 6 thì chưa thấy chỗ nào sai toán. Các chỗ dưới đây là lời văn hoặc phiên bản.

## Lời văn, có vẻ do thay chữ thành số tự động

- Bài 1.2: "0,5 người hay −một người đều vô lý" nên là "−1 người". Cùng bài có "Còn Một điều đáng thử" và câu bắt đầu bằng "một tầng mạng" viết thường.
- Bài 2.2: có chỗ chữ "quan tâm hai mũi tên" bị thành "quan t−2 mũi tên", và "tỉ lệ hai ca vẫn là 2:một". Nên đọc lại cả đoạn.
- Bài 5.5: "n khoảng cần n + một mốc thời gian" nên là "n + 1 mốc".
- Bài 1.2, 1.4, 2.1, 2.2, 3.1, 3.2 và 3.3 còn vài câu mở đầu bằng chữ "một" viết thường.

## Phiên bản numpy

- Bài 0.1, 4.2 và 5.5 dùng NumPy 2.5. Máy chấm Code Lab dùng 2.4.6. Ở 2.4.6, `np.linalg.eig` với ma trận đối xứng thực trả số thực (đã chạy thử), khác câu ở bài 4.2 rằng luôn trả số phức. Nên thêm một câu cho người học biết hai nơi khác phiên bản. Các đề chỉ dùng `eigh`.
- `np.trapz` không còn ở cả hai bản. Các đề không dùng tên cũ.
