# Khoá Python: kế hoạch và cách làm

Người học: biết JavaScript, chưa biết Python. Đích: dùng được trong việc thật, làm nền cho FastAPI, RAG, AI Agents, Machine Learning và hướng Forward Deployed Engineer.
Bối cảnh ví dụ xuyên suốt: công ty giao hàng giả tưởng "Sao Mai Express", mã đơn `SM-…`, thành phố HN, DN, HCM.

## Luật

- Không có output viết tay. Khối `chay`, `repl`, `vet` trong `_chung.mjs` được `_chay.py` chạy bằng Python thật rồi lưu ở `_ket-qua.json`. Sửa mã mà chưa chạy lại thì nạp khoá sẽ báo lỗi.
- Chạy lại: `node content/courses/python/_chay.mjs --py <python 3.15 có pydantic, pytest, pyright, ruff, httpx, openpyxl, typer> [--xem]`. Bản đã dùng: Python 3.15.3, pydantic 2.14.4.
- Kiểm: `node content/courses/python/_kiem.mjs --link`, `node scripts/course-content-check.mjs content/courses/python.mjs`, `node scripts/course-lang-check.mjs content/courses/python.mjs`.
- Dòng mã dài quá 84 ký tự bị che trên trang bài: xuống dòng (kiểu `ruff format`), chú thích dài đặt lên dòng trên.
- Khung ở `../python.mjs`: chỉ được THÊM bài ở cuối chương hoặc thêm chương ở cuối. Không đổi slug, không đổi tên chương.
- Mỗi bài: so với JS, bảng vết hoặc sơ đồ, bẫy, góc kẻ xấu và cách phòng, thực hành có lời giải chạy thật, thuật ngữ, tóm tắt, nguồn. Mỗi chương: một lab 60 tới 75 phút có thang điểm và một quiz 10 câu.

## Tiến độ

| Phần | Trạng thái |
|---|---|
| Mục 0, Chương 1 tới 4 | xong 23/12/2026 |
| Code Lab `python-practice` cho các chương trên | đang làm |
| Chương 5, 6, 7 | chưa |
| Chương 8, 9, 10, 11 | chưa |
| Chương 12 và đề cuối khoá | chưa |

## Yêu cầu của chủ máy nằm ở bài nào

| Yêu cầu | Bài |
|---|---|
| cú pháp so với JS | 0.3 và bảng JS trong mọi bài |
| kiểu dữ liệu, hàm | 1.1 tới 1.4, 2.1, 2.2 |
| lỗi, tệp | 5.1, 5.2, 5.3 |
| venv, uv | 0.1, 6.1 |
| kiểu tĩnh | 4.4, 6.2, 6.3 |
| dataclass, pydantic | 4.3, 4.5 |
| CSV, Excel, JSON bừa bộn | 1.5, 3.5, 5.3, 5.7, 5.8, 5.9 |
| SQL từ Python | 10.5, 10.6 |
| API: thử lại, phân trang, hạn mức | 8.1 tới 8.6 |
| async | Chương 9 |
| pytest | Chương 7 |
| đóng gói CLI | 6.5, 6.6, 6.8 |
| lịch chạy, log | 5.5, 12.4, 12.5 |
| tự động hoá một việc văn phòng thật | Chương 12 |
