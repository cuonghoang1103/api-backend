# API phần mềm kế toán KT-Pro, bản 3.1 (cập nhật lần cuối 03/2016) / Accounting API manual, last updated March 2016

Địa chỉ / Address: `http://<máy chủ>:8099/api` · Khoá gửi ở header `X-Khoa` / the key goes into the header `X-Khoa`

**Tạo phiếu thu / Create a receipt** — `POST /api/phieu-thu`

    {"maDon": "CT118007", "soTien": 45000, "ngay": "2026-11-19", "ghiChu": ""}

Thành công trả mã 200: `{"ok": true, "so": 123}`. Có lỗi trả mã 500. / Success returns 200, any error returns 500.
Mỗi mã đơn chỉ tạo được một phiếu thu. / Only one receipt can be created per order code.

**Xem phiếu thu / List receipts** — `GET /api/phieu-thu` trả tất cả phiếu / returns all receipts.
