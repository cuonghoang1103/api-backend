# Khách của bạn: Chuyển phát Cò Trắng / Your customer: Co Trang Delivery

Công ty và mọi người trong bộ này đều **không có thật**. / The company and everybody in it are **fictional**.

| Tệp / File | Là gì / What it is |
|---|---|
| `email-mo-dau.md` | Email đầu tiên của giám đốc vận hành / First email from the head of operations |
| `phong-van/` | Ghi chép sáu cuộc nói chuyện, và một câu hỏi thêm (tệp 7, mở ở bài 1.5) / Notes from six conversations, plus one follow-up question (file 7, open in lesson 1.5) |
| `quan-sat-linh.csv` | Bấm giờ 40 phiếu khi ngồi cạnh Linh, 24–27/11 / 40 tickets timed while sitting next to Linh |
| `cotrang.db` | Bản sao hệ thống đơn hàng, 2–28/11/2026 (SQLite) / Copy of the order system |
| `cotrang-postgres.sql` | Cùng dữ liệu, cho PostgreSQL / Same data for PostgreSQL |
| `so-cod-tuan-47.xlsx` | Sổ tiền thu hộ kho Nam, một tuần / The accountant's cash-on-delivery sheet, South depot, one week |
| `ke-toan/` | Phần mềm kế toán, Odoo và Jira giả, chạy trên máy bạn; dùng ở Chương 4 / Fake accounting, Odoo and Jira for Chapter 4 |
| `bai-o-nha/` | Bài làm ở nhà của bài 12.3: hai sổ cân của một xưởng thép, khách khác / Take-home task of lesson 12.3: two weighing lists of a steel workshop, another customer |
| `hoi.py` | Hỏi CSDL ở chế độ chỉ đọc / Query the database read-only |
| `dap-an-nhan-50-phieu.csv` | Đáp án Lab 1, mở sau khi tự làm / Lab 1 answers, open after you try |

Thử ngay / Try it (Windows: `py` thay cho / instead of `python3`):

    python3 hoi.py "SELECT channel, COUNT(*) AS n FROM tickets GROUP BY channel ORDER BY n DESC"

Cột / Columns: `customers` (cửa hàng gửi hàng / shops), `drivers` (tài xế), `orders` (đơn), `scan_events` (mỗi lần quét mã / every scan),
`tickets` (phiếu hỗ trợ; `type` do nhân viên gõ tay / typed by hand).
