# Sổ tay vận hành: trợ lý trả lời, Cò Trắng

Viết cho người đang mệt. Mỗi mục: gõ gì, phải thấy gì. Không thấy đúng vậy thì sang mục 6.
Mọi lệnh gõ trong thư mục `tro-ly`. Người giữ sổ: anh Khoa. Bản này thử lần cuối: 08/01/2027.

## 1. Sáng nay nó có ổn không?

    python3 van_hanh.py trang-thai
Thấy: trang: chạy

Có dòng BÁO thì làm theo chữ sau mũi tên. Có chữ QUÁ LÂU thì mở `tu-chay.log`: việc tự chạy đã dừng.
Trên máy chủ, dòng đầu phải ghi "giờ thật". Ghi "đồng hồ TẬP" là thiếu tệp `GIO_DAU`.

## 2. Bật và tắt

    python3 van_hanh.py tat
Thấy: Đã tắt.

    python3 van_hanh.py bat
Thấy: Đã bật bản

Tắt trang thì nhóm chị Hạnh trả lời trong hộp thư như trước. Nhắn chị một câu trước khi tắt.

## 3. Sao lưu (tự chạy 12:00 và 18:00, ngày nào cũng vậy)

    python3 van_hanh.py sao-luu
Thấy: Đã sao lưu và mở thử

Cũng tự chạy: nạp phiếu mới, năm phút một lần. Xoá dữ liệu quá 90 ngày, 19:00 mỗi tối.

## 4. CSDL của trang bị hỏng

    python3 van_hanh.py tat
Thấy: Đã tắt.

    python3 van_hanh.py khoi-phuc
Thấy: Đã khôi phục từ

    python3 van_hanh.py bat
Thấy: Đã bật bản

Rồi nhắn chị Hạnh giờ của bản sao lưu: phiếu trả lời sau giờ đó có thể hiện lại.

## 5. Vừa lên bản mới mà thấy lạ

    python3 cai_dat.py lui
Thấy: Đang dùng bản

    python3 van_hanh.py tat
Thấy: Đã tắt.

    python3 van_hanh.py bat
Thấy: Đã bật bản

Lùi rồi mà máy nói KHÔNG dùng được: bản mới đã đổi dữ liệu, bản cũ không đọc nổi.
Làm mục 4, chọn bản sao có giờ TRƯỚC lúc lên bản: `python3 van_hanh.py khoi-phuc sao-luu/<tên tệp>`.

## 6. Không giống sổ này

1. Nhắn chị Hạnh: "Tạm dùng hộp thư, đừng dùng trang."
2. Chụp màn hình, chép 20 dòng cuối của `trang.log`.
3. Gọi người trực: ______________ (tới 26/01/2027 là người làm ra nó, sau đó là ______________).
