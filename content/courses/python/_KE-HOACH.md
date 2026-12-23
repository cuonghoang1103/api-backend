# Khoá Python: kế hoạch và cách làm

Người học: biết JavaScript, chưa biết Python. Đích: dùng được trong việc thật, làm nền cho FastAPI, RAG, AI Agents, Machine Learning và hướng Forward Deployed Engineer.
Bối cảnh ví dụ xuyên suốt: công ty giao hàng giả tưởng "Sao Mai Express", mã đơn `SM-…`, thành phố HN, DN, HCM.

## Luật

- Không có output viết tay. Khối `chay`, `repl`, `vet` trong `_chung.mjs` được `_chay.py` chạy bằng Python thật rồi lưu ở `_ket-qua.json`. Sửa mã mà chưa chạy lại thì nạp khoá sẽ báo lỗi.
- Chạy lại: `node content/courses/python/_chay.mjs --py <python 3.15 có pydantic, pytest, pyright, ruff, httpx, openpyxl, typer> [--xem]`, với `uv` nằm trong PATH (dự án 2.4 cài thật từ thư mục trống). Bản đã dùng: Python 3.15.3, pydantic 2.14.4.
- Kiểm: `node content/courses/python/_kiem.mjs --py <python 3.13+> --link`, `node scripts/course-content-check.mjs content/courses/python.mjs`, `node scripts/course-lang-check.mjs content/courses/python.mjs`.
- Không dùng cú pháp, hàm hay lệnh nào trước bài dạy nó. Bảng "bài nào dạy gì" nằm ở đầu `_kiem.py`; dạy thứ mới thì thêm vào đó. Cần dùng sớm thì giải thích một câu ngay chỗ dùng.
- Đề bài phải tự chấm được mà không mở lời giải: dữ liệu thử và kết quả nằm trong đề. Trong `lab.giai`, dòng `#---` tách định nghĩa với phần thử; bài lab lớn dùng `phaiRa(...)`.
- Lời giải làm đủ từng ý của đề, theo đúng thứ tự.
- Mọi lệnh khác `python3 …` đơn thuần phải có `win:` cho Windows. Chỉ cần vài dòng cuối của output thì viết ` ⟨2⟩` sau lệnh, đừng dùng `| tail`.
- Không đặt tên tệp trùng module có sẵn của Python (người học để mọi tệp trong một thư mục).
- Hàm đọc số tiền dùng chung ở `_mau.mjs`; luôn thử đủ: 12.5 đ, 12.500đ, 1,250,000, 12,5, ô trống, chữ.
- Dòng mã dài quá 84 ký tự bị che trên trang bài: xuống dòng (kiểu `ruff format`), chú thích dài đặt lên dòng trên.
- Khung ở `../python.mjs`: chỉ được THÊM bài ở cuối chương hoặc thêm chương ở cuối. Không đổi slug, không đổi tên chương.
- Mỗi bài: so với JS, bảng vết hoặc sơ đồ, bẫy, góc kẻ xấu và cách phòng, thực hành có lời giải chạy thật, thuật ngữ, tóm tắt, nguồn. Mỗi chương: một lab 60 tới 75 phút có thang điểm và một quiz 10 câu.

## Tiến độ

| Phần | Trạng thái |
|---|---|
| Mục 0, Chương 1 tới 4 | xong 23/12/2026 |
| Code Lab `python-practice` Chương 0 tới 12: 63 module, 110 đề | xong 23/12/2026 |
| Chương 5 | xong 23/12/2026 |
| Chương 6 | xong 23/12/2026 |
| Chương 7 | xong 23/12/2026 |
| Chương 8 | xong 23/12/2026 |
| Chương 9 | xong 23/12/2026 |
| Chương 10 | xong 23/12/2026 |
| Chương 11 | xong 23/12/2026 (dự án `rainlate`, mã chung ở `_rainlate.mjs`; không có quiz vì là chương dự án) |
| Chương 12 và đề cuối khoá | xong 23/12/2026 (dự án `codcheck` ở `_cod.mjs`, 66 test; lab 12.6 ở `_bao-cao-sang.mjs`, 20 test; đề 40 câu) |

## Việc còn lại

- **Slide:** chưa có. Làm theo khuôn slide PostgreSQL, lấy con số từ khối đã chạy, không gõ tay.
- **Video:** chưa có. Chờ Gemini sau 27/12/2026.
- **Lệnh Windows:** mọi `win:` viết theo tài liệu, chưa chạy trên Windows thật. Ưu tiên thử: 12.4 (Task Scheduler, `run_limited` với `taskkill`), 0.1 (cài đặt), 6.5 tới 6.8 (đóng gói).
- **Chưa thử thật:** SMTP có TLS với máy chủ thật, mở tệp bằng Excel thật, đẩy lên PyPI thật, notebook ở 10.4.

## Xem lại khi khoá xong

- `httpx` hay `httpx2`: quyết 23/12/2026 là giữ `httpx`, bài 8.1 có một đoạn về `httpx2` (nhóm Pydantic tiếp quản từ 5/2026, SDK của OpenAI và Anthropic đã dùng). Khi khoá xong thì xem lại: `httpx` còn được vá lỗi bảo mật không, Pyodide có `httpx2` chưa. Đổi thì phải chạy lại Chương 8, 9, 11, 12 và máy chấm.

## Khoá này dạy, khoá kia dạy

Chủ máy dặn 23/12/2026: học chuyên sâu, dùng được thật, không lặp lại khoá đã có trên /courses. Kiến thức nền có khoá riêng thì nhắc một hai câu đủ dùng rồi đặt thẻ link (`lien:` trong `bai()`), dành chỗ cho thứ chỉ Python mới có. FastAPI, RAG, AI Agents, Data Engineering: chỉ dạy tới chỗ nối. Khoá FDE (`forward-deployed-engineer`, đang soạn) giữ phần làm việc với khách: khảo sát, phỏng vấn, phạm vi, dữ liệu của khách, tích hợp hệ thống khách, họp bàn giao; Python giữ phần viết mã.
Không trỏ người học sang bài còn "Đang soạn": thứ cần ngay thì giữ một đoạn đủ dùng tại chỗ.

| Chương | Khoá Python dạy | Khoá khác dạy (link, không dạy lại) |
|---|---|---|
| 0 | cài Python, venv, bản đồ JS sang Python, traceback đầu tiên | VS Code: `web-foundations` 1.2 · mã thoát trong shell: `linux-bash` 6.4 · traceback dài, ngoại lệ lồng nhau: `debug-co-phuong-phap` 2.4 |
| 1 | int, float, Decimal, chuỗi Unicode, truthiness, `match`, vòng lặp kiểu Python | cú pháp lập trình cơ bản: người học đã có từ `web-foundations` Chương 4 |
| 2 | tham số theo tên, `*`/`**`, mặc định dùng chung, import, package, cài bằng uv | npm và semver: `nodejs` Chương 4 |
| 3 | dict, set, comprehension, generator, itertools | Big-O và bài thuật toán: `dsa-interview` · generator trong JS: `web-foundations` 15.3 |
| 4 | dataclass, dunder, Protocol, Pydantic cho dữ liệu vào của script | thiết kế dễ test: `testing` 3.4 · Pydantic làm hợp đồng API, settings, response model: `fastapi` Chương 1, 2 · kiểm đầu ra LLM: `llm-apps` 9.2 |
| 5 | `raise from`, nhóm ngoại lệ, `with` tự viết, pathlib, csv, openpyxl, dữ liệu bẩn tiếng Việt, module `logging`, zoneinfo, module `re` | đọc log, trường chung, log có cấu trúc: `log-tu-a-den-z` 10.8 · cú pháp regex: `ide-va-do-nghe-dev` Chương 4, `web-foundations` 11.5 · chất lượng dữ liệu của kho phân tích: `data-engineering` Chương 8 (đang soạn, chưa link) · đối chiếu dữ liệu với khách: FDE Chương 3 |
| 6 | uv, type hint, pyright, ruff, argparse và Typer, wheel, PyPI | semver, chuỗi cung ứng: `nodejs` 4.2, 4.3 · phát hành trong CI: `github-actions` Chương 14 |
| 7 | pytest: fixture, parametrize, monkeypatch, tmp_path, autospec, Hypothesis (máy chủ giả MockTransport dạy ở Chương 8, sau khi đã biết httpx) | thế nào là test tốt, stub/mock/fake, TDD, độ phủ: `testing` Chương 1, 3, 8, 10 |
| 8 | httpx, retry viết bằng decorator, generator đi qua các trang, client sống được với API trục trặc | HTTP và mã trạng thái: `web-foundations` Chương 6 · lùi dần, idempotency, thiết kế phân trang phía máy chủ: `api-design` Chương 3, 5 · hạn mức của API AI: `llm-apps` 6.3 · tích hợp hệ thống cũ của khách: FDE Chương 4 |
| 9 | coroutine khác Promise, TaskGroup, Semaphore; 9.5 chọn và viết `concurrent.futures` cho việc văn phòng; 9.6 `timeit`, `tracemalloc`, đọc `cProfile` của script | GIL, threading, multiprocessing, asyncio có đo: `operating-systems-for-developers` 4.4 · profiler: `operating-systems-for-developers` 15.4 · event loop: `web-foundations` 5.1, `nodejs` 2.2 · gọi nhiều tool AI song song: `llm-apps` 9.3 |
| 10 | numpy vừa đủ, pandas cho bảng văn phòng, giá trị thiếu trong Excel thật, merge có kiểm, sqlite3 và psycopg | numpy và pandas cho mô hình: `machine-learning` Chương 3, 4 (đang soạn, chưa link) · thống kê, EDA: `statistics-data-science` (đang soạn, chưa link) · SQL: `postgresql` · ETL, Airflow, dbt: `data-engineering` |
| 11 | ráp CLI + httpx + asyncio + pandas thành một công cụ có test | làm API: `fastapi` |
| 12 | việc làm tay thành bước và ca test, thu gom tệp, báo cáo Excel, chạy theo lịch, nhật ký và tự kiểm | phỏng vấn và quan sát người dùng: FDE Chương 1 · đào tạo, họp bàn giao, playbook: FDE Chương 10 · cú pháp cron và systemd timer: `linux-bash` 11.2 · cron nhiều máy, hàng đợi: `background-jobs` 4.1 · Actions theo lịch: `github-actions` |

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
