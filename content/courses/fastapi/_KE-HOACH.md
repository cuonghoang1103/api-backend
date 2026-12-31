# Khoá FastAPI: kế hoạch (đã duyệt 24/12/2026)

| Chương | Trạng thái |
|---|---|
| Thế giới Tra Đơn, bộ chạy, bộ kiểm | xong |
| 0 | xong, đã sửa theo bản soát 24/12 |
| 1 | xong, đã sửa theo bản soát 24/12. Bộ chấm Lab 1: bộ lỗi của người soát, lần đầu 11/16; sau khi sửa 112/112 lỗi TỰ CÀI (`_du-lieu/thu-lab.py 1 <data>`), bộ của người soát không dùng để đo lại |
| 2 | xong, đã sửa theo bản soát 24/12. Bộ chấm Lab 2: bộ lỗi của người soát, lần đầu 22/33 (9 lọt thật, 1 lỗi cài hỏng, 1 do hợp đồng mâu thuẫn); sau khi sửa 126/126 lỗi TỰ CÀI (`_du-lieu/thu-lab.py 2 <data>`). Đo lại bằng bộ khoá đó sau khi sửa: 29/32, chỉ để tham khảo vì đã sửa theo bản soát; trong bài giữ con số lần đầu 22/33. Bộ khoá người soạn không mở |
| 3 | xong 25/12/2026, chưa ai soát. Kho giả `_ma/desk.py` (phòng lưu trữ ba bàn) đóng vai cơ sở dữ liệu tới Chương 4. Bộ chấm Lab 3 nạp thẳng `main.py`, thay kho qua `dependency_overrides`; hai lời giải trọn 65, 70/70 lỗi TỰ CÀI bị bắt, chưa có bộ lỗi của người khác |
| 4 | xong 30/12/2026, chờ soát. PostgreSQL 18 thật từ gói `pixeltable-pgserver` (nhóm `db` trong pyproject; đã chạy trên Mac, CHƯA thử Windows và Linux). Tệp sẵn mới: `pg.py` (địa chỉ, câu lệnh SQL, `--empty`, `--stop`), `stock.py` (đổ dữ liệu). Bộ chấm Lab 4 chạy migration, gửi SQL thô vào bảng, đếm câu hỏi, cho nhiều bên gọi cùng lúc; hai lời giải trọn 65, 75/75 lỗi TỰ CÀI bị bắt, chưa có bộ lỗi của người khác. `regex=` trong `Field` của SQLModel 0.0.51 không làm gì (bài 4.1 có nói), dùng `StringConstraints` |
| 5 | xong 30/12/2026, chờ soát. Nhóm gói mới trong pyproject: `login`, `jobs`, `cache` (bài 5.1 bảo `uv sync --all-groups` một lần). Tệp sẵn mới: `login.py` (đăng nhập rồi hỏi, che token), `check_lab5.py`. Bài 5.1 tới 5.5 dùng CHUNG một thư mục `5-gate`; `start.py` bỏ hẳn cơ sở dữ liệu cũ. Bộ chấm Lab 5: hai lời giải trọn 65 (JWT + `def`; vé số trong bảng + `async def`), 84/84 lỗi TỰ CÀI bị bắt, chưa có bộ lỗi của người ngoài |
| 6 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `check_lab6.py`. Hàng đợi việc bằng bảng PostgreSQL (`FOR UPDATE SKIP LOCKED`), hộp thư đi, hẹn giờ. Bộ chấm Lab 6 giết worker giữa chừng và rút phích ngẫu nhiên; hai lời giải trọn 65, 60/60 lỗi TỰ CÀI bị bắt, chưa có bộ lỗi của người ngoài |
| 7 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `listen.py` (nghe một dòng chảy, đo giờ từng mẩu), `model.py` (mô hình giả có đồng hồ token), `check_lab7.py`. Khối có `web:` chạy trong Chromium thật qua `_trinh-duyet.mjs`. Bộ chấm Lab 7 đóng cả vai mô hình lẫn chiếc điện thoại mất sóng; hai lời giải trọn 65, 60/60 lỗi TỰ CÀI bị bắt, chưa có bộ lỗi của người ngoài |
| 8 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `shelf.py` (Redis giả bằng `fakeredis` ở cổng 6380, đặt `REDIS_URL` thì dùng Redis thật), `check_lab8.py`. 200 MB: đọc hết một lúc tốn 208 MB bộ nhớ, đọc từng khúc 7 MB, có trần thì 413 ngay. Câu 413 của `max_body_size` là chữ trơn và thay mọi câu trả lời của ứng dụng; bài 8.7 dạy cách chặn trước. Bộ chấm Lab 8: hai lời giải trọn 65, 73/73 lỗi TỰ CÀI bị bắt, chưa có bộ lỗi của người ngoài. Chưa chạy với Redis thật, S3 thật (bài nói rõ) |
| 9 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `breaker.py` (làm hỏng một tệp trong bộ nhớ rồi chạy test), `tour.py`, `check_lab9.py` (32 lỗi trong bản hỏng, 90 điểm; hai lời giải 90/90; 18 bộ test lười đều mất điểm). Bộ chấm từng hỏng khi thư mục ví dụ nằm trong dự án có `pyproject.toml` (tên test tính từ gốc dự án), nay `thu-lab.py` thử đúng cảnh đó |
| 10 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `serve.py` (bật máy chủ thật rồi tắt), `gate.py` (cổng trước giả, có bốn thói quen của Nginx); nhóm gói mới `serve` (Gunicorn). Chạy thật: nhiều worker, chết và thay, ảnh gói gầy, sống và sẵn sàng, dòng chảy qua cổng gom, log JSON, số đo, vết OpenTelemetry, đổi bản không rơi khách. **CHƯA chạy**: Dockerfile, compose.yaml (chỉ `docker compose config` đọc được), nginx.conf, gửi vết tới một nơi thu thật; trong bài ghi rõ từng khối. Làm theo trang EN + VI: 20 khối, lộ một lỗi thật (địa chỉ PostgreSQL có `?host=`), đã sửa và chạy lại sạch |
| 11 | xong 30/12/2026, chờ soát. Hợp đồng HTTP trong 11.1, bảy mốc / mười buổi tối. Bộ chấm `check_lab11.py` (14 nhóm, 70 điểm; 30 điểm còn lại do người chấm). Thử từ hai phía: hai lời giải dựng khác kiểu đều 70/70, 86 lỗi cài sẵn đều mất điểm (`_du-lieu/lab11`, không vào gói, không hiện trên trang). Buổi diễn tập sau `gate.py` lộ một lỗi mà bộ chấm không thấy (thiếu `X-Accel-Buffering`), kể lại trong 11.4. **CHƯA chạy**: đoạn Compose thêm vào. **CHƯA có**: người lạ thử bộ chấm. Giải lại hai lab từ lời đề: khớp. Làm theo trang EN + VI: 8 khối, 0 chỗ khác. `model.py` có thêm `GET /last`; các khối Chương 7 dùng nó đã chạy lại |
| 12 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `house.py` (ngôi nhà lạ, 14 lỗ cài cố ý, SQLite trong bộ nhớ), `check_lab12.py` (14 lỗ + 6 việc phải còn chạy, 100 điểm; `--show` mới nói tên lỗ). Con số lần đầu, trước khi vá: 14 lỗ hở, 25/100. Hai lời giải dựng khác kiểu đều 100, 32 bản vá nửa vời TỰ CÀI đều mất điểm (lượt đầu 4 bản lọt, đã siết). **CHƯA có**: người lạ thử bộ chấm; phần đổi dự án cho nhau chưa ai làm thử. `_kiem.mjs` nới: vài địa chỉ số chỉ là chữ đem kiểm (12.3). Giải lại bốn lab nhỏ từ lời đề bằng mã khác: khớp. Làm theo trang EN + VI: 21 khối; lộ một chỗ in số ký tự tuỳ đường dẫn thư mục (12.4), đã sửa, chạy lại EN 0 chỗ khác |
| 13 | xong 30/12/2026, chờ soát. Tệp sẵn mới: `load.py` (đo tải, có người kiên nhẫn có hạn), `gauges.py` (đồng hồ: pool, luồng, vòng lặp, CPU, SQL), `slow.py` + `partner.py` (API chậm, ba nút thắt khác loại), `check_lab13.py` (70 điểm máy, so hai bản lần lượt trên cùng máy theo TỈ LỆ; 30 điểm báo cáo do người). Mọi số đo lúc máy đang bận (tải trung bình chừng 9), nên bài chỉ kết luận theo tỉ lệ. `slow.py` đấu chính nó: 25/70. Hai lời giải dựng khác kiểu (luồng, async) đều 70/70, 27 bản sửa nửa vời đều mất điểm. Sửa kèm: khung tự chấm của 12.1 tới 12.4 trước đây giấu dữ liệu thử trong lời giải (`thu` trong `_chung.mjs`), nay `try_it.py` luôn hiện. Giải lại ba lab nhỏ bằng mã khác: khớp. Làm theo trang EN + VI: 14 khối, chỗ khác duy nhất là dấu cộng/trừ của phép đo hai bản giống hệt nhau (13.1, chủ ý). **CHƯA có**: người lạ thử bộ chấm |
| 14 | xong 30/12/2026, chờ soát. 14.1: hai mươi câu, mỗi câu có trả lời một phút, câu nối tiếp, bài xem lại; số dẫn lấy từ khối đã chạy; công cụ nhỏ `cards.py` soát bộ thẻ. 14.2: 40 câu tình huống, có giải thích và số bài từng câu, không lặp 110 câu quiz cũ; vị trí đáp án 10/10/10/10. **CHƯA có**: người học thật làm thử để biết mức 32/40 có vừa không |

Chạy lại output: `FA_BO=<thư mục có data/ và pyproject.toml> node content/courses/fastapi/_chay.mjs --py <python 3.14 có đủ gói>` (thêm `--het` để chạy lại tất cả). Từ Chương 4 cần thêm `PG_SERVER=postgresql://…` trỏ vào một cụm PostgreSQL RIÊNG để thử (khối nào có `pg.py` thì cơ sở dữ liệu `lesson_…` của khối đó bị xoá sạch trước khi chạy); `thu-lab.py 4` cũng vậy. Kiểm: `node content/courses/fastapi/_kiem.mjs --py <python> --link`. Dựng gói tải: `_du-lieu/dong-goi.sh`. **Làm theo đúng trang** (bắt trang thiếu tệp): `node content/courses/fastapi/_trang.mjs --goi <tra-don đã giải nén và uv sync> [--vi] [--bai 1.6]`, chừng 10 phút, chạy trước mỗi commit nội dung; mỗi lượt (EN, VI) một gói mới giải nén và `uv sync --group db`, vì từ Chương 4 thư mục ví dụ nhớ dữ liệu của lượt trước.

Làm theo cách của khoá RAG và AI Agents: output nào cũng chạy thật, không viết tay; mỗi phần một commit; người khác soát từng chương. Khoá này không gọi mô hình trả tiền ở bất cứ đâu.

## 1. Đang có gì

- `content/courses/fastapi.mjs`: 12 chương, 54 bài. Hai bài mở đầu có chữ thật (`fa-0-8`, `fa-0-9`, dữ liệu ở `_chung/mo-dau/fastapi.mjs`), 52 bài khung. Không quiz, không lab, không Code Lab, không video.
- Slug giữ nguyên hết. Bài khác đang dẫn tới 10 slug: `fa-1-2`, `fa-2-1`, `fa-7-1` tới `fa-7-4`, `fa-8-1`, `fa-9-1`, `fa-10-1`, `fa-10-2`.
- `content/bo-cong-cu/khoa/fastapi.json` ghi Docker cần "ngay" cho cả 54 bài: sai với kế hoạch này, sửa thành "tới" ở Bài 10.2.
- Đề cương cũ có chỗ đã lỗi thời: `python-jose`, `passlib`, `UvicornWorker`, `python:3.13-slim`. Sửa chữ trong đề cương khi soạn, không đổi slug hay tên bài.

## 2. Học xong làm được gì

1. Dựng một API có kiểu, có tài liệu tự sinh, trả lỗi một kiểu duy nhất, và nói được FastAPI làm gì giữa lúc nhận byte đầu tiên và lúc hàm của mình chạy.
2. Chọn đúng `def` hay `async def`, và chứng minh bằng số đo.
3. Nối PostgreSQL bằng SQLAlchemy 2.1, viết migration đã tự đọc lại, chịu được hai người bấm cùng lúc.
4. Đăng nhập, phân quyền tới từng đối tượng và từng trường; tự tấn công API của mình, có test giữ lỗ đã vá.
5. Tải tệp, việc nền, SSE, WebSocket, cache, giới hạn tần suất: biết giới hạn của từng cách.
6. Test không cần mở cổng, đo tải và tìm nút thắt đầu tiên, đưa bản mới lên mà không rơi yêu cầu nào.

## 3. Dự án xuyên khoá: "Tra Đơn"

API công khai của Sao Mai Express (công ty bịa của khoá Python, RAG, AI Agents). Ba loại người: **khách** xem đơn của mình, **tài xế** cập nhật đơn mình chở và gửi ảnh giao hàng, **điều phối** thấy một kho. Dữ liệu dựng lại y hệt mỗi lần; mọi tên và số điện thoại đều bịa.

Chọn thế giới này vì lỗ hổng có sẵn trong đề, không phải gắn thêm: khách đọc được đơn người khác, tài xế tự sửa tiền thu hộ, điều phối kho này xem kho kia.

## 4. Chương và bài

`+` là bài thêm mới. Mỗi bài: một thứ thấy được, một chỗ tự làm có dữ liệu tự chấm, góc kẻ xấu kèm cách phòng.

| Chương | Bài | Thấy được hoặc đo gì |
|---|---|---|
| 0 Vì sao | 0-8, 0-9, 0.1 cài đặt, 0.2 cấu trúc dự án, +0.3 quiz | viết tay một ứng dụng ASGI 15 dòng trước, rồi mới dùng FastAPI: thấy nó làm hộ gì |
| 1 Đường đi của yêu cầu | 1.1 tới 1.5, +1.6 `def` hay `async def`, +1.7 lab, +1.8 quiz | 1.6: cùng việc chờ 0,1 s, 100 yêu cầu cùng lúc, ba cách viết |
| 2 Pydantic | 2.1 tới 2.4, +2.5 lab, +2.6 quiz | PATCH: bỏ trống, `null`, và có giá trị là ba chuyện khác nhau (`MISSING`) |
| 3 Dependency | 3.1 tới 3.4, +3.5 lab, +3.6 quiz | nhật ký mở và đóng session; quên `finally` thì gặp lỗi là không đóng |
| 4 Cơ sở dữ liệu | 4.1 tới 4.4, +4.5 hai người cùng bấm, +4.6 lab, +4.7 quiz | PostgreSQL thật, không Docker; đếm câu SQL của N+1; hai mươi người giành một suất; migration tự sinh bỏ sót gì |
| 5 Ai được làm gì | 5.1 tới 5.5, +5.6 lab, +5.7 quiz | ma trận người × đơn × việc, chạy tự động cho mọi đường có id |
| 6 Việc nền | 6.1 tới 6.4, +6.5 lab, +6.6 quiz | giết tiến trình giữa lúc chạy việc nền: mất bao nhiêu tin; hộp thư đi thì không mất |
| 7 Truyền dần | 7.1 tới 7.5, +7.6 lab, +7.7 quiz | byte SSE thật trên dây; ngắt rồi nối lại bằng `Last-Event-ID`; mô hình giả trả từng chữ |
| 8 Lỗi, middleware, tệp, cache | 8.1 tới 8.6, +8.7 lab, +8.8 quiz | tệp 200 MB và bộ nhớ của tiến trình, trước và sau khi đặt trần |
| 9 Test | 9.1 tới 9.4, +9.5 lab, +9.6 quiz | cài lỗi vào API, xem bộ test có đỏ không |
| 10 Đưa lên | 10.1 tới 10.5, +10.6 đổi bản không rơi yêu cầu, +10.7 quiz | gửi yêu cầu liên tục trong lúc đổi bản, đếm số hỏng |
| 11 Dự án cuối khoá | 11.1 tới 11.4 | dịch vụ chat có lịch sử, mô hình giả; xem mục 5 |
| +12 Tự tấn công | 12.1 nhận thừa trường và trả thừa trường, 12.2 tiêm SQL qua `text()` và sắp xếp, 12.3 tệp tải lên và địa chỉ do người dùng đưa, 12.4 lộ lỗi, lộ `/docs`, đếm thử, 12.5 lab: người khác tấn công dự án của bạn | ghi con số lần đầu, trước khi vá |
| +13 Chịu tải | 13.1 đo cho đúng, 13.2 tìm nút thắt: pool, luồng, SQL, JSON, 13.3 trần và từ chối tử tế, 13.4 lab | cùng máy, trước và sau; chỉ kết luận về tỉ lệ trên máy đó |
| +14 Kết | 14.1 phỏng vấn 20 câu, 14.2 đề cuối khoá 40 câu | con số của chính người học |

Tổng 88 bài: 54 cũ, 34 thêm (11 lab, 11 quiz, 1 đề cuối khoá, 11 bài học). Code Lab `fastapi-practice` chừng 40 đề.

Thứ tự 11 rồi mới 12, 13 vì slug gắn với số chương, chèn vào giữa là đổi slug. Cũng hợp lý về dạy: dựng xong dự án, rồi phá nó, rồi đo nó.

## 5. Dự án cuối khoá và bộ chấm

- Khung bài 11 đã đặt sẵn: API chat có lịch sử, truyền dần câu trả lời trong lúc vẫn lưu. Mô hình là một máy chủ giả đi kèm gói (trả từng chữ, có lúc chậm, có lúc hỏng giữa chừng).
- **Chấm từ bên ngoài, qua HTTP**: người học tổ chức mã thế nào cũng được, dùng thư viện gì cũng được, miễn đúng hợp đồng. Bảy mốc, máy chấm 70, người chấm 30.
- **Thử bộ chấm từ hai phía ngay từ đầu**, theo thứ tự này: viết hợp đồng → hai lời giải đầy đủ khác kiểu (đồng bộ với SQLModel; bất đồng bộ với SQLAlchemy) → cài lỗi vào cả hai → rồi mới viết phép kiểm. Hai lời giải phải trọn điểm, lỗi cài phải mất điểm.
- Lỗi tự cài không đo được bộ chấm (bài học Agents: 61 lỗi tự cài đều bị bắt, người khác cài 32 thì 9 lọt). Xin người soát cài một bộ lỗi riêng, chạy **một lần**, ghi con số lần đầu vào bài.
- Phép kiểm chỉ đòi điều hợp đồng có viết. Mã trạng thái, tên trường, kiểu số phải nói rõ trong hợp đồng; thứ không nói thì không chấm.
- Đáp án không nằm trong gói; bài dặn đừng để AI đọc tệp chấm.

## 6. Tài liệu chính hãng, tra ngày 24/12/2026

| Thứ | Bản hiện hành | Khác với bài cũ trên mạng |
|---|---|---|
| FastAPI | 0.168.4 (21/12/2026), Python ≥ 3.11 | SSE có sẵn: `fastapi.sse.EventSourceResponse` + `yield` (0.135). Trần thân yêu cầu `max_body_size`, `form_limits` (0.164, 0.165). `Depends(scope="lifespan")` (0.166), `Depends(max_concurrency=…)` (0.163). OpenTelemetry có sẵn (0.142), bộ xuất phải tự bật (0.143). Thân JSON thiếu `Content-Type` bị từ chối (0.132). `null` khác bỏ trống (0.151). Ô chọn không đánh dấu không còn thành `False` (0.162). Bỏ hẳn Pydantic v1. `ORJSONResponse` và tham số `root_path` hết dùng cho mã mới |
| | | Phần sau `yield` chạy **sau khi** gửi xong trả lời (từ 0.118); muốn sớm hơn thì `scope="function"` (0.121). Bài viết cho các bản ngay trước 0.118 nói ngược lại |
| Starlette | 1.11.2 (19/12/2026); 1.0 ra 22/03/2026 | `TestClient` dùng `httpx2`; chỉ có `httpx` thì hiện cảnh báo hết dùng (đã chạy thử) |
| Pydantic | 2.14.4 (19/11/2026) | `MISSING` thành chính thức: phân biệt "không gửi" với "gửi null" |
| SQLAlchemy | 2.1.10 (04/12/2026), Python ≥ 3.11 | `postgresql://` mặc định dùng `psycopg` 3. Bất đồng bộ phải cài `sqlalchemy[asyncio]`. `tstring()` với t-string của Python 3.14: viết SQL liền tay mà giá trị vẫn thành tham số |
| SQLModel | 0.0.51 (16/12/2026) | tài liệu FastAPI dùng nó; khoá dạy ở 4.1 rồi chuyển sang SQLAlchemy cho phần khó |
| Alembic | 1.20.1 (22/10/2026) | có mẫu `pyproject` và `pyproject_async` |
| Uvicorn | 0.58.0 (16/12/2026) | `uvicorn.workers` hết dùng cho mã mới. `--timeout-lame-duck` (0.57) giữ phục vụ lúc sắp tắt. SIGHUP đổi worker gối đầu (0.51) |
| Gunicorn | 27.0.1 (12/11/2026) | có worker ASGI riêng, `gunicorn -k asgi` (đã chạy thử), không cần gói thêm |
| Mật khẩu, JWT | `pwdlib` 0.4.2, `pyjwt` 2.15.1 | tài liệu FastAPI không còn dùng `passlib` và `python-jose` cho ví dụ |
| OWASP API Top 10 | bản 2023 vẫn là bản mới nhất trang gốc đang hiện | bảng đối chiếu ở 12.1 |

Nguồn: fastapi.tiangolo.com (release-notes, tutorial/server-sent-events, advanced/request-body-limits, advanced/lifespan, advanced/advanced-dependencies, advanced/opentelemetry, tutorial/security/oauth2-jwt) · github.com/Kludex/starlette và /uvicorn (releases) · pydantic.dev (changelog) · docs.sqlalchemy.org/en/21/changelog/migration_21 · alembic.sqlalchemy.org · gunicorn (docs/content/news.md) · owasp.org/API-Security · pypi.org.

FastAPI ra hơn 30 bản số giữa trong năm 2026: ghim phiên bản trong `uv.lock`, ghi ngày và phiên bản ở đầu bài.

## 7. Đã chạy thử trước khi hứa (24/12/2026, máy Mac, Python 3.14)

| Câu hỏi | Kết quả |
|---|---|
| PostgreSQL thật mà không cần Docker? | Được trên máy này. Gói `pixeltable-pgserver` 0.7.2 mang sẵn PostgreSQL 16 và 18; `pg.py` chọn bản 18 (đo bằng `SELECT version()`: 18.6), khởi động 2,7 s, tải 21 tới 30 MB. Có bản cho Mac, Linux, Windows (x64, ARM); **Windows và Linux chưa chạy thử** (30/12/2026: máy Ubuntu định thử không có uv lẫn pip) |
| `async def` mà bên trong chờ kiểu cũ thì sao? | 100 yêu cầu cùng lúc, mỗi cái chờ 0,1 s: 10,79 s. Viết `def`: 0,33 s. `await` đúng cách: 0,13 s. Một lần đo, một tiến trình |
| Quên `finally` sau `yield` | gặp `HTTPException` là phần đóng không chạy |
| `max_body_size` | gửi quá trần: 413 |
| **Code Lab chấm trong trình duyệt** | **Được trên web.** Pyodide của máy chấm có sẵn FastAPI 0.136.1, SQLAlchemy 2.0.48, Pydantic 2.12.5, sqlite3, pytest. Chromium, qua đúng máy chấm và CSP của web: route, 422, 401, 404, dependency có `yield`, SQLAlchemy trên SQLite, middleware, trình xử lý lỗi, việc nền, SSE đều chạy; mỗi yêu cầu chừng 0,24 ms. Tải thêm 4,4 MB lần đầu (gồm cả Pydantic và SQLAlchemy) |
| Cái gì không chạy trong đó | `TestClient` (không có luồng): đề kèm sẵn `client.py` chừng 100 dòng của ta. `Form` và tải tệp (thiếu `python-multipart`). `pyjwt`, `alembic`, `sqlmodel` không có. FastAPI 0.136 chưa có các thứ từ 0.142 trở đi. Chỉ ra đề chạy giống nhau trên cả hai bản |
| **App desktop** | **Chưa được** (thử ở chế độ giả lập app của bộ kiểm). Bản cài không mang gói `anyio`, `fastapi`: 10/10 phép kiểm hỏng. Muốn chấm trong app thì thêm gói vào `desktop/scripts/tai-goi-python.mjs` (chừng 2,5 MB) và phát hành bản mới |

## 8. Khoá này dạy, khoá kia dạy

| Chủ đề | FastAPI dạy | Đã có ở, chỉ nhắc và dẫn |
|---|---|---|
| HTTP, mã trạng thái, đặt tên, định dạng lỗi, phân trang, phiên bản | cách khai báo và chỗ FastAPI tự làm khác | API Design 0.1, Chương 1 tới 4 |
| Pydantic cho script, uv, pytest, async, sqlite3 | dùng cho hợp đồng API: hai chiều, PATCH, alias | Python 4.5, 6.1, Chương 7, 9, 10.5 |
| Index, EXPLAIN, khoá, mức cô lập | nhìn từ phía ORM: câu SQL nào thật sự được gửi | PostgreSQL |
| Băm mật khẩu, JWT, refresh, phiên, OAuth | ráp vào dependency; không giảng lại lý thuyết | Authentication Chương 2, 4, 5, 9; API Design 6.1 |
| BOLA, nhận thừa trường, tiêm SQL, CORS, tải tệp, SSRF | lỗ và cách vá riêng của Pydantic, SQLAlchemy, Starlette | Web Security 1.1, 3.1, 3.3, 5.2, 6.1, 6.2; API Design 6.2 tới 6.4 (đều bằng Node) |
| Hàng đợi, thử lại, outbox | `BackgroundTasks` hỏng khi nào, và một worker nhỏ trên PostgreSQL | Background Jobs Chương 2, 6; AI Agents 11.2 |
| Chuyển tiếp câu trả lời của mô hình thật qua SSE | SSE có sẵn, nối lại, mô hình giả | LLM Apps 3.3, 9.1, 9.4 |
| Cache, giới hạn tần suất | gắn vào dependency | Redis 3.5, Chương 6; API Design 5.3, 9.2 |
| Test là gì, mock, test chập chờn | `dependency_overrides`, giao dịch cho từng test | Testing; Python Chương 7 |
| Dockerfile, Compose | ảnh cho Python với uv | Docker Chương 4 tới 6, 9 |
| Tên miền, HTTPS, sao lưu, lùi bản | phần của Uvicorn và Alembic | Deploy VPS Chương 3, 5, 12, 13; Nginx Chương 3 |
| p95, mô hình tải, k6 | tìm nút thắt của một ứng dụng FastAPI | Performance Chương 1 tới 3 |
| Trang duyệt cho khách | không dạy | FDE 6.3 |

Phân vân đã gặp: LLM Apps 9.1 đang dạy `StreamingResponse` khá sâu. Chương 7 không làm lại bộ chuyển tiếp đó; dạy cách mới (`EventSourceResponse`), nối lại và áp lực ngược, rồi dẫn sang.

## 9. Cách làm

- Người học chỉ cần Python và uv tới hết Chương 9, 11 tới 13. Docker chỉ cần ở 10.2 tới 10.4, và có đường không Docker (chạy thẳng Uvicorn).
- *Đổi 30/12/2026:* Chương 10 KHÔNG chạy trên máy nào khác; Docker và Nginx ghi thẳng là chưa chạy, phần còn lại chạy thật bằng `gate.py`. Ý định ban đầu ở dòng sau để lại cho lần soát.
- Chương 10 "triển khai thật": chạy trên máy linux-nha đóng vai VPS, container nhỏ tiền tố `fastapi-`, Nginx phía trước, chứng chỉ tự ký. **Không đụng VPS đang chạy web.** Tên miền thật và Let's Encrypt thì dẫn sang Deploy VPS 12.1, 12.2 và ghi rõ là không chạy lại ở đây.
- Đo tải: máy phát và máy phục vụ ghi rõ; so trước với sau trên cùng máy, chạy lặp nhiều lần, không đưa ra con số "FastAPI chịu được N yêu cầu mỗi giây".
- Bộ kiểm lấy của AI Agents: tệp mồi `.env` và khoá SSH giả, chạy hai lần, link, quiz, dòng mã dài. Thêm: mọi khối mở cổng phải tự đóng.
- Mỗi đề Code Lab có ít nhất ba bài sai mẫu và hai bài đúng viết kiểu khác; bài sai mẫu viết trước phép kiểm; chỗ kiểu số không quan trọng thì không chấm kiểu.
- Tiền: 0 đồng. Ổ đĩa: môi trường thử 172 MB, cây làm việc cắt còn phần cần dùng.

## 10. Chỗ chưa chắc

1. `pixeltable-pgserver` do một công ty nhỏ giữ. Nếu nó ngừng thì đường lùi là PostgreSQL cài thẳng, hoặc Docker. Bài 4.1 đã chỉ đường lùi đó (biến `PG_SERVER`). Mặc định của gói là bản 16, nên `pg.py` phải ghi rõ `postgres_version=18`.
2. Không ép được "mỗi lần chạy ra cùng con số" cho bài đo giờ: bài ghi khoảng và tỉ lệ, phép tự chấm so tỉ lệ với biên rộng.
3. Linux đã thử 30/12/2026 (Ubuntu 26.04 trong WSL, x86_64, uv 0.14.0 tải từ astral.sh, Python 3.14.4 của hệ thống): giải nén gói, `uv sync --all-groups`, `pg.py`, rồi làm đúng theo trang trọn Chương 4: 36 khối, 0 chỗ khác. Không cần Docker, không cần PostgreSQL của hệ thống. Windows chưa kiểm được: Uvicorn nhiều worker, `uvloop` và gói PostgreSQL là ba chỗ dễ khác.
4. FastAPI đổi nhanh; bài viết hôm nay có thể lệch sau vài tháng. Có tệp kiểm chạy lại toàn bộ khối khi nâng phiên bản.
5. Bản trong trình duyệt cũ hơn bản trong bài 32 số giữa. Nếu nâng Pyodide thì phải chạy lại mọi đề.
6. Tên bài phải khớp khung trong `fastapi.mjs`: 18 bài của Chương 4 tới 9 từng bị đặt tên khác, ngày 30/12/2026 đã trả lại và `_kiem.mjs` canh từ nay.
7. Bốn trang tài liệu từng trả 429 vì hỏi dồn (PyJWT, Celery, APScheduler, ASGI www) đã mở lại 30/12/2026, cách nhau 5 giây: cả bốn trả 200, đúng nội dung được dẫn. `_kiem.mjs --link` nay tự chờ 5 giây rồi hỏi lại khi gặp 429.
