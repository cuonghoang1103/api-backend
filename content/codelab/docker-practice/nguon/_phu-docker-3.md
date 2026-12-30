# Mỗi đề Chương 7–9 luyện điều gì

Thứ tự trong bài luôn là: đọc output, dự đoán, xếp lệnh, bài máy A, bài máy B, sự cố, phỏng vấn.

| Bài | Đọc | Dự đoán | Xếp | Máy A | Máy B | Sự cố | Phỏng vấn |
|---|---|---|---|---|---|---|---|
| 7.1 | Tên trơn sau `-v` là volume | Volume có dữ liệu che tệp của ảnh | Dữ liệu qua hai đời container | Thay container, giữ volume | `volume-nocopy` | Nguồn thiếu, `-v` tạo thư mục | Volume, bind mount, tmpfs |
| 7.2 | `Mountpoint` của driver local | Container đã dừng vẫn giữ volume | Xem bên trong rồi mới xoá | Nhãn và lọc theo nhãn | Một bên ghi, một bên chỉ đọc | `volume is in use` | Đĩa đầy vì volume |
| 7.3 | Thư mục trống che thư mục của ảnh | Gắn riêng tệp rồi `mv` đè | Chủ tệp và `-u` | Gắn thư mục thay vì tệp | Trả tệp của root về đúng chủ | Root vẫn bị `ro` chặn | Mac chậm, `node_modules` |
| 7.4 | `--read-only`, tmpfs, volume | Bật lại thì tmpfs mất | Tìm chỗ cần ghi qua log | nginx gốc chỉ đọc | Đưa khoá qua stdin vào RAM | `docker cp` vào tmpfs | Mật khẩu, secret lúc build |
| 7.5 | `*` bỏ sót tệp ẩn | `-t` làm hỏng tệp nhị phân | Diễn tập khôi phục | Đóng gói volume | So mã kiểm hai volume | Mã thoát của pipe | Sao lưu Postgres |
| 8.1 | Tên chỉ tra được trong mạng tự tạo | Nối thêm mạng lúc đang chạy | Vòng đời một mạng | `network connect`, `disconnect` | Mạng `--internal` | Mạng còn thành viên | Bridge, trùng dải địa chỉ |
| 8.2 | `EXPOSE` không mở cổng | Nối nhầm cổng bên trong | Kiểm từ ngoài vào | Chỉ mở ở 127.0.0.1 | Cổng bị container cũ giữ | Cổng bị chương trình trên máy giữ | Docker và ufw |
| 8.3 | Hai container chung alias | Cổng máy khác cổng container | Hai mạng, API đứng giữa | Đổi phiên bản bằng alias | Proxy 502 | Chỉ nghe loopback | Kết nối lại, `--link` |
| 8.4 | `localhost` trong container | Dùng chung mạng container khác | Gọi ra máy chủ | Container phụ để chẩn đoán | Địa chỉ chép từ trình duyệt | API trên máy chỉ nghe loopback | `--network host`, IPv6 |
| 8.5 | Không ra tên khác với bị từ chối | Khác mạng thì hết giờ | Trình tự chẩn đoán | Hai lỗi nối tiếp | nginx nghe sai địa chỉ | Container dừng thì mất tên | Connection reset |
| 9.1 | `ps` khác `ps -a` | Tên Compose tự đặt | Lần chạy đầu tiên | Bốn lệnh thành một tệp | Đổi thư mục, đổi dự án | `run` để sót container | Compose trên máy chủ |
| 9.2 | Cổng dạng dài | Số không nháy bị đổi | Build rồi thay container | Sửa giá trị biến | Giới hạn và bật lại | Lệnh có `&&` không có shell | Vòng lặp bật lại |
| 9.3 | `depends_on` trơn | `health: starting` | Chuỗi bốn dịch vụ | Healthcheck | Migration chạy lại được | `Created` vì migrate hỏng | Kết nối lại, healthcheck sâu |
| 9.4 | `env_file` khác thay biến | `:-` khác `-` | Thứ tự ưu tiên | `.env`, `:?` | Profile | Biến bắt buộc của dịch vụ ẩn | Mật khẩu, đổi mật khẩu Postgres |
| 9.5 | Tệp override tự nạp | `ports` cộng, `command` thay | Phát hành hai tệp | `!override` | `!reset` | `!override` mất biến | Ba môi trường |

Chưa có đề riêng: volume NFS, IPv6, `include` và `extends` chỉ nằm trong câu phỏng vấn, driver overlay chỉ được nhắc ở 8.1 đề 7, còn macvlan thì chưa nhắc tới.
