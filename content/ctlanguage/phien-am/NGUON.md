# Phiên âm tiếng Anh bổ sung: nguồn, giấy phép, cách làm

`en-bo-sung.json` chứa IPA cho các mục còn thiếu `doc` ở `chu-de-tu/en` và `so-chuyen-nganh/en`, dựng ngày 29/12/2026 bằng `scripts/ctlanguage/sinh-ipa-en.mjs`.
Đã điền vào kho từ ngày 29/12/2026 bằng `scripts/ctlanguage/nap-ipa-en.mjs --ghi` (1.436 mục trống, 19 mục thêm dấu trọng âm, giọng Mỹ). 31 mục ở `canXem` vẫn để trống. Muốn biết `doc` nào trong kho lấy từ misaki thì đối chiếu với `muc` của tệp này.

## Nguồn

- **misaki 0.9.4**, tác giả hexgrad, https://github.com/hexgrad/misaki. **Apache License 2.0**, toàn văn ở `LICENSE-misaki.txt`; gói không kèm tệp NOTICE.
- Lấy từ gói đã có sẵn trên máy (`misaki-0.9.4-py3-none-any.whl`, sha256 `90e2eeb169786c014c429e5058d2ea6bcd02d651f2a24450ba6c9ffc0f8da15a`), không tải thêm. Chỉ đọc dữ liệu, không chạy mã của gói.
- `us_gold.json` (3.000.469 byte, sha256 `dc414872a49a28ae…`) là nguồn chính; `us_silver.json` (3.099.517 byte, sha256 `de8f67be911bb6c6…`) chỉ dùng cho "wakeup", "internetwork", "schoolbag".
- Không chép từ điển gốc vào repo, chỉ giữ phiên âm của những mục mình cần.
- **Chỗ chưa rõ:** gói khai Apache-2.0 cho cả gói nhưng không nói dữ liệu từ điển lấy từ đâu mà ra.

## Đã đổi gì so với nguồn

- Giọng Mỹ. Đổi ký hiệu riêng của misaki sang IPA kiểu sách học (`ʧ` → `tʃ`, `A` → `eɪ`…), dấu trọng âm dời về đầu âm tiết, bỏ trọng âm phụ đứng sau trọng âm chính, theo đúng cách kho đang ghi.
- Từ có đuôi -s, -ed, -ing mà nguồn không có thì ghép theo quy tắc từ từ gốc. Viết tắt đọc từng chữ thì nhấn chữ cuối. Từ chức năng trong cụm ghi dạng yếu.
- Từ đơn mà sổ chuyên ngành đã có phiên âm soạn tay, khớp với nguồn về số âm và chỗ nhấn, thì dùng cách ghi của sổ để cụm và từ đơn giống nhau.
- Từ đọc khác theo từ loại: chọn theo nghĩa của mục, ghi ở `tuLoai`. Các quyết định nằm ở `scripts/ctlanguage/ipaEnChon.mjs`.

## Các phần của tệp

- `muc`: tự điền được. `nguon`: `vang`, `bac` (hai từ điển trên), `duoi` (ghép đuôi), `chu-cai` (viết tắt), `kho` (chỗ nhấn lấy từ chính mục ấy ở tệp khác trong kho).
- `trongAm`: mục đã có IPA mà thiếu dấu trọng âm; chỉ thêm dấu, không đổi âm.
- `canXem`: nguồn không có hoặc có hai cách đọc. `goiY` do người soạn viết, **không có nguồn**, script không điền.
- `giuNguyen`: tên hàm, tên thẻ, tên tệp và vài từ ghép không có nguồn cho chỗ nhấn; để như đang ghi.
