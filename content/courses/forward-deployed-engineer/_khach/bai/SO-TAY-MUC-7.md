
## 7. Máy chủ chết hẳn, dựng lại trên máy khác

Cần: ổ USB trong ngăn kéo của anh Khoa (đã mã hoá, mật khẩu trong phong bì ở phòng chị Tâm),
gói `tro-ly-….zip` và mười sáu chữ của nó, `cai_dat.py`, `van_hanh.py`. Tất cả nằm trên ổ.

1. Chép bốn thứ đó vào một thư mục trống tên `tro-ly`, rồi đứng trong đó.
2. `python3 cai_dat.py cai <gói> <mười sáu chữ>`, rồi `python3 cai_dat.py dung <bản>`
3. `python3 -m zipfile -e <ổ USB>/cai-dat.zip du-lieu` : tệp chị Hạnh đã sửa quay về.
4. Nối lại tài khoản chỉ đọc tới hệ thống của mình. (Bản tập: chép `cotrang.db` vào `du-lieu/`.)
5. `python3 van_hanh.py khoi-phuc <ổ USB>/duyet-….db` : lấy tệp có ngày mới nhất.
6. `python3 van_hanh.py nap`, rồi `python3 van_hanh.py bat`. Phải thấy: Đã bật bản
7. Dùng thật thì thêm: `echo bay-gio > GIO_DAU`, rồi đặt lại bốn dòng hẹn giờ và dịch vụ (bài 8.6, 8.7).

Thứ Sáu nào cũng vậy: cắm ổ, `python3 chep_noi_hai.py <ổ USB>`, tháo ổ đúng cách, cất đi.
Ổ nằm trong ngăn kéo thì không ai xoá gì trên đó. Lần cắm sau, bản quá 90 ngày sẽ bị xoá.
