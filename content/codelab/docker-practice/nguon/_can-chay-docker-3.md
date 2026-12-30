# Các lượt cần chạy trên Docker thật

Chưa thu output. Các kết quả dưới đây là dự đoán để đối chiếu. Dùng Engine 29, Compose v2 từ 2.24.4 hoặc v5, Linux trực tiếp không đổi ánh xạ UID cho c73b. Chỉ cần hai ảnh đã khai trong _dung.mjs là alpine:3.20 và nginx:1.27-alpine.

Từ thư mục content/codelab/docker-practice, chạy lần lượt ba lệnh dưới đây trên máy có Bash, GNU timeout, Python 3 và curl. Mỗi lab tự dựng lại tình huống, thử check trước và sau lời giải, rồi dọn theo nhãn.

```bash
bash nguon/_thu-docker.sh c71a c71b c72a c72b c73a c73b c74a c74b c75a c75b
bash nguon/_thu-docker.sh c81a c81b c82a c82b c83a c83b c84a c84b c85a c85b
bash nguon/_thu-docker.sh c91a c91b c92a c92b c93a c93b c94a c94b c95a c95b
```

Mỗi dòng ghi lab, đề dùng kết quả, lệnh chính và điều cần đối chiếu. Lệnh đầy đủ và dữ liệu ban đầu nằm trong chay.sh. Khối kiem của cả 30 lab dùng cho đề máy tương ứng. Với từng lab, kiểm tra bash check.sh trượt trước lời giải và kết thúc bằng ĐẠT sau lời giải.

| Lab | Đề | Lệnh chính | Dự đoán |
|---|---|---|---|
| `c71a#doc` | 7.1/1 | `docker inspect ... .Mounts` | Type là volume, tên dkp-c71a-rates, đích /rates. |
| `c71a#doan` | 7.1/2 | `docker run ... cat /usr/share/nginx/html/index.html` | Đọc được June sau khi thay container. |
| `c71b#loi` | 7.1/6 | `docker run -v "$PWD/tax.ini:/tax.ini" ...` | Nguồn và đích đều là thư mục. |
| `c72a#doc` | 7.2/1 | `docker volume inspect ... .Mountpoint` | Driver local, Scope local, đường dẫn thuộc máy chạy Docker. |
| `c72a#doan` | 7.2/2 | `docker volume ls --filter dangling=true` | Không thấy tên khi lọc true, thấy tên khi lọc false. |
| `c72b#loi` | 7.2/6 | `docker volume rm ...` | Bị từ chối, ps -a thấy container đã thoát. |
| `c73a#doc` | 7.3/1 | `ls /etc/nginx` | Ảnh có cấu hình, thư mục trống gắn đè che toàn bộ. |
| `c73a#doan` | 7.3/2 | `mv next rule` | Linux vẫn đọc old khi gắn riêng tệp. |
| `c73b#loi` | 7.3/6 | `docker exec ... touch /out/day` | Ghi lỗi, RW=false. |
| `c74a#doc` | 7.4/1 | `docker inspect ... .HostConfig.Tmpfs` | Gốc chỉ đọc, /tmp là tmpfs và /store là volume cho ghi. |
| `c74a#doan` | 7.4/2 | `docker restart ...` | Nháp trong /tmp mất, /b còn. |
| `c74b#loi` | 7.4/6 | `docker cp dummy ...` | Tiến trình không thấy tệp, diff báo thêm đường dẫn dưới điểm gắn. |
| `c75a#doc` | 7.5/1 | `tar -czf ... *` | Bản dùng dấu sao thiếu .index, bản dùng dấu chấm có đủ. |
| `c75a#doan` | 7.5/2 | `docker exec -t ... cat /data/record` | Tệp tty có thể dài thêm một byte so với raw. |
| `c75b#loi` | 7.5/6 | `bash -o pipefail -c ...` | Lượt không bật pipefail báo 0, lượt bật báo khác 0. |
| `c81a#doc` | 8.1/1 | `ip -o -4 addr` | Từ lo và một giao diện sang lo và hai giao diện. |
| `c81a#doan` | 8.1/2 | `grep -c ... /etc/resolv.conf` | Mạng riêng có một dòng trỏ tới 127.0.0.11. |
| `c81b#loi` | 8.1/6 | `docker network rm ...` | Mạng còn thành viên nên xoá thất bại. |
| `c82a#doc` | 8.2/1 | `docker inspect ... .HostConfig.PortBindings` | Ảnh khai báo 80/tcp, không có ánh xạ trên máy. |
| `c82a#doan` | 8.2/2 | `docker port ...` | Chỉ TCP. |
| `c82b#loi` | 8.2/6 | `docker ps -a ...` | Cổng máy 28206 đã được bên đầu giữ, lượt sau thất bại. |
| `c83a#doc` | 8.3/1 | `getent hosts ... | wc -l` | Hai địa chỉ cùng alias, một dòng DNS nhúng. |
| `c83a#doan` | 8.3/2 | `docker exec ... wget ...` | Đọc được ready qua cổng 80. |
| `c83b#loi` | 8.3/6 | `netstat -lnt` | Tên phân giải được, chỉ nghe loopback nên bên khác không gọi được. |
| `c84a#doc` | 8.4/1 | `grep -w localhost /etc/hosts` | Có cả vòng lặp IPv4 và IPv6, chỉ nghe IPv4. |
| `c84a#doan` | 8.4/2 | `grep -c host.docker.internal /etc/hosts` | Có ít nhất một mục tên máy chủ. |
| `c84b#loi` | 8.4/6 | `docker inspect ... .HostConfig.NetworkMode` | Hai mạng riêng, bên gọi không thấy cổng loopback của dịch vụ. |
| `c85a#doc` | 8.5/1 | `netstat -lnt` | Không có cổng 8123, tên phân giải được, HTTP lỗi. |
| `c85a#doan` | 8.5/2 | `time nc -w 3 ...` | Đối chứng cổng đóng thất bại ngay, khác với tình huống chờ đủ ba giây. |
| `c85b#loi` | 8.5/6 | `getent hosts ...` | Tra tên thất bại, hai mạng khác nhau. |
| `c91a#doc` | 9.1/1 | `docker compose ps -a` | Tác vụ kết thúc mã 0 và log có finished. |
| `c91a#doan` | 9.1/2 | `docker compose ps --format ...` | Tên container dkp-c91a-desk-1. |
| `c91b#loi` | 9.1/6 | `docker compose -p ... config` | Hai dự án có tiền tố khác nhau. |
| `c92a#doc` | 9.2/1 | `docker compose config` | target 8080, published 28292, TCP và loopback. |
| `c92a#doan` | 9.2/2 | `docker compose config | grep ZIP` | Số 012 được đọc thành 10. |
| `c92b#loi` | 9.2/6 | `docker inspect ... .Args` | Đối số có echo và ready, log có chữ echo thừa. |
| `c93a#doc` | 9.3/1 | `docker compose ps -a` | Bên đọc báo thiếu tệp trước khi nguồn khoẻ. |
| `c93a#doan` | 9.3/2 | `docker inspect ... .State.Health.Status` | Lượt đối chứng đạt healthy, thời gian kiểm khác ví dụ giả định. |
| `c93b#loi` | 9.3/6 | `docker compose up -d ...` | Loader thoát 1, API ở Created. |
| `c94a#doc` | 9.4/1 | `docker compose config` | COLOR là blue từ env_file, BANNER dùng red. |
| `c94a#doan` | 9.4/2 | `FLAG= docker compose ... config` | A là yes và B rỗng. |
| `c94b#loi` | 9.4/6 | `docker compose config -q` | Phụ thuộc bắt buộc bị ẩn, cấu hình bị từ chối. |
| `c95a#doc` | 9.5/1 | `docker compose config` | Tự nạp ghi đè thì có hai cổng, chỉ định riêng tệp nền thì còn một. |
| `c95a#doan` | 9.5/2 | `docker compose config | grep ...` | Lệnh mới thay lệnh cũ, MODE b và LOG info. |
| `c95b#loi` | 9.5/6 | `docker compose -f base.yaml -f local.yaml config` | Nguồn second thay first ở /data, phép gắn logs còn. |

## Những điểm cần đối chiếu

- 7.2. Bảng xoá volume có câu khuyên đọc danh sách trước khi xác nhận. Phần đo bên dưới cho biết lệnh chỉ in tên sau khi xoá. Hãy xem danh sách bằng lệnh liệt kê riêng. Volume hết liên kết vẫn có thể chứa dữ liệu cần giữ.
- 7.3. Phép thay tệp riêng ở c73a và phép đổi chủ ở c73b cần Linux trực tiếp. Kiểm thêm trường hợp Docker Desktop khi so inode.
- 7.4. Đối chiếu docker cp vào tmpfs với docker diff. Nếu kết quả khác, ghi lại phiên bản Engine và kiểu lưu trữ trước khi sửa đề.
- 7.5. Lệnh tar trong c75a cần giữ đường dẫn tương đối. Kiểm thêm việc biến đổi byte LF khi cấp terminal, kể cả khi lệnh trả mã 0.
- 8.1–8.5. Kiểm getent, ip, netstat và httpd trong Alpine. Chỉ thu số lượng, tên giao diện và trạng thái khi có thể lộ IP. Nếu c83a chỉ đếm được một địa chỉ, hãy kiểm tra cách getent trả lời trước khi kết luận về DNS.
- 8.2. Chẩn đoán cổng bận cần xem cả người giữ cổng. Câu chữ của lỗi thay đổi giữa phiên bản và cơ chế mạng. Với iptables, kiểm tra nhánh chuyển tiếp và DOCKER-USER. Với nftables cần kiểm tra luật tương ứng.
- 8.4. Bài giảng mô tả mạng host trên Mac theo máy ảo. Docker Desktop có tuỳ chọn host networking từ 4.34, hỗ trợ TCP và UDP. Cần ghi rõ phiên bản và trạng thái tuỳ chọn trước khi so kết quả.
- 9.2. Kiểm kiểu số YAML với đúng bản Compose. Đọc hạn mức trên container sau up.
- 9.3. Kiểm tên trường trong ps, trạng thái Created sau lỗi và số lần chạy lại job. Đề 2 mô tả lịch giả định, khối doan là lượt chạy riêng để xem trạng thái cuối.
- 9.4. Đối chiếu ưu tiên theo từng biến. Khi cùng khoá có mặt trong environment và env_file, environment ghi đè env_file kể cả khi giá trị rỗng. Kiểm lại cách diễn đạt bảng ưu tiên nếu hiểu là nội suy trong env_file luôn thắng environment.
- 9.5. Kiểm cách ghép cổng và thư mục, thẻ !reset và !override. Các bài chỉ chạy config, không mở cổng.

## Kiểm sau khi thu

Từ gốc repo, chạy node content/codelab/docker-practice/_dung.mjs rồi xuất JSON bằng node scripts/codelab-xuat-de.mjs --track docker-practice. Sau đó chạy lại với --kho và node content/codelab/docker-practice/_soat.mjs. Bộ soát hiện cố định tổng 109 đề và chặn lệnh gắn dữ liệu, nên cần người duyệt cập nhật phạm vi kiểm cho chương mới. Tổng dự kiến sau khi ghép là 214 đề gồm 30 đọc, 31 dự đoán, 27 xếp, 60 máy, 36 sự cố và 30 phỏng vấn.
