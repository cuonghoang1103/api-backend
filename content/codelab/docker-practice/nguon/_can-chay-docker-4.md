# Docker 10–12 · Chờ chạy thật

Chưa chạy Docker, chưa thu output, chưa đo ảnh. Các dự đoán bên dưới là điều cần đối chiếu. Thiếu khối nào thì giữ nguyên lỗi dựng và sửa lab hoặc lời giải khi chạy thật cho kết quả khác.

## Ảnh và lượt thu

Dùng Linux có cgroup v2, Docker Engine 29, Compose v2/v5, BuildKit, Bash, Python 3, curl và timeout. Dùng máy thử có sẵn ảnh, không dùng dữ liệu thật. Từ thư mục nguon, gọi từng nhóm như sau.

```bash
bash _thu-docker.sh c101a c101b c102a c102b c103a c103b c104a c104b c105a c105b c105c
bash _thu-docker.sh c111a c111b c112a c112b c113a c113b c114a c114b c115a c115b
bash _thu-docker.sh c121a c121b c122a c122b c123a c123b c124a c124b c125a c125b c125c c125d
```

Mỗi lượt phải trượt khi kiểm trước khi giải, sau đó có khối kiem kết thúc bằng ĐẠT. Xem thêm stderr nếu lượt thu hỏng. Thời hạn hiện tại là 60 giây mỗi lab. Nên kiểm riêng các lượt khởi tạo Postgres và dựng ảnh nguội. Lớp thu đọc tệp _compose.py cạnh _docker.sh. Các bài người học chỉ cần ba script được cấp.

Hai ảnh cũ là alpine:3.20 và nginx:1.27-alpine. Ba ảnh cần đo thêm bằng cột CONTENT SIZE của docker images trên amd64 trước khi điền pullSize trong _dung.mjs.

| Ảnh | Lý do |
|---|---|
| node:22-alpine | API, worker, kiểm HTTP, mô phỏng đóng gói frontend, thử bộ đệm, kiểm bản dựng. |
| postgres:17-alpine | Kiểm initdb, TCP, lưu dữ liệu và migration. Cung cấp psql trong ảnh dùng chung. |
| redis:8-alpine | Hàng đợi, AOF, trần bộ nhớ và chính sách đẩy khoá. |

Các lượt dựng dùng --network=none và --pull=false. Cần xác nhận bộ dựng đang dùng nhìn thấy ảnh nền có sẵn, nhất là khi máy có builder riêng. Với c105a và c105c, kiểm Node chép từ nền Alpine có chạy cùng psql trên nền Postgres hay không. Kiểm đường dẫn libstdc++ và libgcc, volume mặc định của ảnh Postgres, tmpfs ở ba vai ứng dụng và lệnh docker compose up --wait khi migration đã thoát 0.

## Các khối làm dữ kiện cho đề

Lệnh đầy đủ ở chay.sh tương ứng. Cột cuối là dự đoán để so với kết quả thật, không phải bản chép output.

| Lab và nhãn | Đề | Lệnh cần đối chiếu | Dự đoán |
|---|---|---|---|
| c101a#door | 10.1/1 | compose ps, trường Service và Ports | Chỉ nginx công bố 127.0.0.1:28101 tới 80. |
| c101a#route | 10.1/2 | exec api và db, ip route, đếm dòng default | API có một đường mặc định, db không có. |
| c101b#seed | 10.1/6 | compose config --services | Có seed khi dịch vụ không có profile. |
| c102a#ready | 10.2/1 | compose logs db, lọc ready và 01.sql | Hai mốc sẵn sàng bao quanh lượt khởi tạo. |
| c102a#again | 10.2/2 | thêm 02.sql rồi tạo lại db, lọc log | Bỏ qua khởi tạo, không chạy lại 01.sql hay 02.sql. |
| c102b#policy | 10.2/6 | redis-cli config get maxmemory maxmemory-policy | 32 MiB và noeviction. |
| c103a#roles | 10.3/1 | inspect Image và Config.Cmd | Cùng mã ảnh, ba lệnh khác nhau. |
| c104a#bundle | 10.4/1 | run ảnh old với biến lúc chạy mới | Tiến trình thấy new.example, gói JS giữ old.example. |
| c104a#files | 10.4/6 | ls -a /app và ls /app/.next/static | Có server.js và tệp tĩnh, thiếu public. |
| c111a#cap | 11.1/1 | inspect RestartCount, Status, ExitCode | Ba lượt thử lại, tổng cộng bốn lượt, mã cuối 7. |
| c111a#time | 11.1/6 | events từ một phút trước tới hiện tại, lọc start và die | Ba khoảng chờ tăng dần. So mốc thực, không đòi đúng từng mili giây. |
| c112a#limit | 11.2/1 | inspect Memory và MemorySwap | Cả hai bằng 67108864 byte. |
| c112b#cpu | 11.2/2 | stats --no-stream trên calc | Tải gần nửa nhân. Số đo tức thời có thể dao động. |
| c113a#size | 11.3/1 | ps --size, logs --tail 1, inspect LogConfig | Tầng ghi nhỏ, còn dòng 30000 và driver json-file. |
| c114a#bad | 11.4/1 | TAG=bad compose up --wait, mã trả về và ps | Chốt trượt, lệnh trả khác 0, API không khoẻ. |
| c115a#data | 11.5/1 | volume ls lọc nhãn và dangling | Cả archive lẫn scratch xuất hiện. |
| c121a#state | 12.1/1 | ps -a và logs của tally | Created và log trống do tên lệnh sai. |
| c121b#symptom | 12.1/5 | ps -a, inspect OOMKilled | Đã dừng với mã 143, không có cờ OOM. |
| c122a#bytes | 12.2/1 | head, od -c và ls -l send.sh | Có quyền chạy, dòng đầu kết thúc bằng CR rồi LF. |
| c122b#symptom | 12.2/5 | inspect và logs của old | Đã thoát, cat gặp thư mục thay vì tệp. |
| c123a#probe | 12.3/1 | wget nội bộ và Health.Log | Trang trả lời, phép kiểm thiếu curl. Xem mã thực của Engine. |
| c123b#symptom | 12.3/4 | compose ps -a và logs worker | Worker đang thử lại hoặc đã dừng, log chỉ ra ENOTFOUND. |
| c123b#refuse | 12.3/6 | compose run bản thử, gọi cùng tên qua cổng 3001 | ECONNREFUSED sau khi sửa tên. |
| c124a#build | 12.4/1 | grep lỗi từ failed.txt | Node tìm Totals.js trong khi tệp thật là totals.js. |
| c125a#symptom | 12.5/1 | curl /report | 404 do đang phục vụ bản cũ. |
| c125b#symptom | 12.5/2 | curl /api/story | 404 do proxy cắt tiền tố. |
| c125c#symptom | 12.5/3 | wc -c trên sổ và tệp bàn giao | Sổ trống, bản sao còn dữ liệu. |
| c125d#symptom | 12.5/4 | ps -a, logs --tail 2 | Lượt xuất dừng giữa chừng, thiếu dấu kết thúc. |

## Các phép kiểm cần xem kỹ

- c101a, c105b, c105c, c125a, c125b. Kiểm nginx -t, reload, độ trễ đổi worker và việc phân giải lại tên sau khi thay API. Chỉ gắn thư mục cấu hình của lab. Kiểm chuỗi X-Forwarded-For với địa chỉ thử 192.0.2.1, không ghi địa chỉ thật vào đề.
- c102a, c102b. Tạo lại container rồi truy vấn dòng 42 và phiếu 17. Xem thời điểm máy chủ tạm của Postgres trả lời pg_isready qua socket. Thử trên volume mới và volume đã có dữ liệu.
- c103b, c123a. Thử cả đường hỏng và đường tốt. Kiểm wget trong ảnh Node Alpine. c103b kiểm lại 503 khi bỏ tệp /ready, sau đó khôi phục.
- c105a, c105c. Kiểm lệnh đi từ nginx sang API, đẩy một phiếu, worker ghi đúng một dòng, đổi phiên bản giữ dữ liệu. Lệnh RPOP lấy việc ra khỏi hàng đợi ngay, nên đây chỉ là mô hình thử. Không dùng làm mẫu bảo đảm giao việc.
- c111a, c111b. Kiểm bộ đếm khi chỉ chạy vài phần giây, kiểm độ trễ events, kiểm ID và StartedAt sau update. Không khởi động lại máy hoặc daemon.
- c112a, c125d. Chỉ khởi động sau khi xác nhận Memory và MemorySwap đều bằng 64 MiB. Đối chiếu docker wait và State.OOMKilled. Cần máy có giới hạn swap hoạt động. Kiểm lượt mới của c125d đủ mười dòng và complete. Nếu Node tự thoát do heap hoặc máy thiếu hỗ trợ giới hạn, dừng và xem lại.
- c113a, c113b. Kiểm có xoay log và docker logs đọc được tệp mới nhất. Không đọc tệp dưới thư mục Docker. c114a kiểm bản tốt sau quay lui. c114b kiểm request đang chạy có kết thúc trước khi stop trả về, StopTimeout và mã cuối.
- c121a, c121b, c122a, c122b. Kiểm trạng thái khi không tìm được lệnh, tín hiệu đi qua init và mã trả về khi CRLF. So lỗi launch.txt với trạng thái thật, không suy mã thoát chỉ từ chữ trong lỗi.
- c123b, c124a, c124b. Kiểm lại tên dịch vụ, lệnh run dùng một lần, lỗi BuildKit trên cây sạch, tên tệp phân biệt hoa thường và ngoại lệ .dockerignore.
- c125c. So nội dung trước và sau khi thay ledger lần thứ hai. Kiểm volume còn nhãn và restore đã biến mất. Kiểm cleanup.sh chạy trần chỉ liệt kê, --yes mới dọn. Xác nhận không có tài nguyên ngoài dự án bị thay đổi ở mọi lab.

## Phần còn chờ ở bộ dựng

- Chương 7–9 đã khai trong _ds.mjs nhưng cây này thiếu output từ c71a. Cần thu các chương đó trước khi chạy trọn bộ.
- _soat.mjs còn cố định tổng số đề cũ và yêu cầu mọi bài có đúng hai bài máy, mở bằng đọc và kết bằng phỏng vấn. 10.5 có ba bài máy và 12.5 có bốn ca trực theo yêu cầu. Cần người duyệt quyết định cách kiểm riêng hai bài tổng hợp. Không sửa bộ kiểm để bỏ qua lỗi.
- Bài giảng 10.1 và 10.4 cần phân biệt rõ hai trường hợp của HOSTNAME. Gắn theo tên container có thể vẫn gọi được từ proxy cùng mạng nhưng phép kiểm loopback thất bại. Không kết luận mọi khách đều mất kết nối. Với Postgres 17, kiểm qua TCP tránh nhầm máy chủ tạm khi initdb.
- Bài 11.3 có thao tác trực tiếp vào tệp nội bộ của driver. Bài thực hành chỉ dùng docker logs, inspect và cấu hình xoay log. Bài 12.4 dùng --target src để dừng trước tầng hỏng. Chọn chính tầng có lệnh hỏng làm đích vẫn chạy lệnh đó.
