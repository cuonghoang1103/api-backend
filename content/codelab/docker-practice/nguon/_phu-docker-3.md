# Phạm vi luyện tập Docker, Chương 7–9

Mỗi bài 1–5 có 7 đề. Số 1–7 dưới đây là thứ tự đề trong bài. Slide .0 là phần dẫn nhập, .6 là quiz. Ba chương đều kết thúc bằng quiz. Đề máy thứ hai của mỗi bài ghép nhiều thao tác để thực hành phần cuối chương.

| Bài | 1 · Đọc | 2 · Dự đoán | 3 · Xếp | 4 · Máy A | 5 · Máy B | 6 · Sự cố | 7 · Phỏng vấn |
|---|---|---|---|---|---|---|---|
| 7.1 | Chọn kiểu gắn qua Mounts, tầng ghi, -v và --mount | Chép lúc rỗng, che khi có dữ liệu | Tên volume và vòng đời | Tách dữ liệu khỏi tầng ghi | volume-nocopy và thư mục của ảnh | Lỗi đường dẫn tệp | Volume, bind, tmpfs, dữ liệu khi phát hành |
| 7.2 | Inspect và vị trí local | dangling và LINKS | lọc, kiểm nội dung trước xoá | nhãn, driver, format | chia sẻ chỉ đọc | container dừng giữ volume | driver local, NFS, xoá có chọn lọc |
| 7.3 | Che thư viện và volume lồng | inode khi thay tệp | UID GID | gắn thư mục cập nhật | kiểm quyền ghi | SELinux và ro | hiệu năng Docker Desktop, WSL2 và -V |
| 7.4 | Gốc chỉ đọc, tmpfs | vòng đời và noexec | đường ghi khi có tải | giới hạn và quyền | đưa bí mật qua stdin | docker cp | OOM, shm, secrets lúc build |
| 7.5 | tar -C và tệp ẩn | nhị phân và TTY | chuyển luồng | đóng gói | khôi phục và kiểm | script .part và pipefail | pg_dump, bản lạnh, phiên bản lớn, kiến trúc |
| 8.1 | Mạng bridge, veth, gateway | bridge mặc định | vòng đời mạng | connect, disconnect, DNS | internal và route | xoá khi còn gắn | driver, subnet và IP |
| 8.2 | EXPOSE, -p/-P | UDP TCP | port và kiểm HTTP | loopback | hai giao thức | hai lỗi cổng bận | DNAT, UFW, Docker Desktop |
| 8.3 | DNS nhúng TTL, tên, alias | port nội bộ | hai tầng | alias đa địa chỉ | proxy và mạng riêng | listen loopback | refused, retry, --link |
| 8.4 | localhost IPv4 IPv6 | host-gateway | network container | chia sẻ mạng | chọn địa chỉ | loopback Linux | host networking, IPv6 |
| 8.5 | Đọc socket, DNS và refused | timeout, ARP | trình tự chẩn đoán | kiểm từ namespace | chẩn đoán và sửa | DNS vs TCP | RST, công cụ và quyền |
| 9.1 | ps -a và logs | quy tắc tên dự án | config, up, exec, run | dịch vụ và mạng | volume qua thay container | đổi dự án | down và -v, build, version |
| 9.2 | Cổng dạng dài | YAML | build, image, dockerfile | environment | limits và restart | entrypoint và command | restart policy, volume, network |
| 9.3 | service_started và healthy | retries, start_period, start_interval | events, kiểm TCP | healthcheck | job | job lỗi | retry sau khởi động, idempotence |
| 9.4 | env_file vs nội suy | :- - :+ + | :? ? và ưu tiên | $$ và shell | profile | required | secret, down, run -e, .env |
| 9.5 | override tự động, -f | thay command và gộp map | thứ tự -f | !override | !reset | volume theo đích | include và extends |

## Phần tổng hợp

- 7.5/4–5. Tách nguồn chỉ đọc và thư mục nhận bản nén, giữ tệp ẩn, phục hồi sang volume mới rồi đối chiếu số tệp và mã kiểm.
- 8.5/4–5. Dùng container phụ xem cổng nghe, chẩn đoán từ bên gọi, thay đúng máy chủ và thử lại HTTP.
- 9.5/4–5. So cấu hình hai lớp, thu hẹp phạm vi mở cổng và gỡ thiết lập thử nghiệm. Chỉ xuất cấu hình để có thể duyệt trước khi chạy.

## Chi tiết dùng khi giải

- 7.1–7.2. Phân biệt volume có tên và vô danh, quyền ở điểm gắn, liên kết từ container đã dừng và thời điểm gắn NFS. Xem nội dung trước khi dọn theo tên.
- 7.3–7.4. So inode, UID và nhãn SELinux. Chọn nơi ghi theo vòng đời, thử khi có tải, phân biệt giới hạn tmpfs với bộ nhớ chia sẻ và RAM toàn container.
- 8.1–8.2. Theo dõi hai đầu veth, gateway, DNS, cổng công bố và đường đi qua tường lửa Linux. Các phép thử chỉ mở cổng trên loopback.
- 8.3–8.5. Phân biệt tên dịch vụ, alias và địa chỉ nghe. Kiểm mạng từ đúng phía, tách lỗi phân giải với lỗi TCP. Nhận diện trường hợp IPv4, IPv6 và Docker Desktop.
- 9.1–9.2. Kiểm tên dự án, trạng thái tiến trình và lệnh thực tế. So cách khai báo dịch vụ với cấu hình Docker nhận được.
- 9.3–9.5. Phân biệt thứ tự chạy với sẵn sàng, kiểm tác vụ chạy lặp, ưu tiên biến, dịch vụ tuỳ chọn và cách hợp nhất cấu hình theo từng loại khoá.
