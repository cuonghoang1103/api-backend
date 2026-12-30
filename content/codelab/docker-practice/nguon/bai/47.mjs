export default [
{
  kind: "manual",
  title: ["A release notice","Thông báo phát hành"],
  terms: [],
  answer: [
    ["The image carries the notice and a local probe. Publishing maps a host port to the server.","Ảnh mang thông báo và phép kiểm nội bộ. Lệnh mở cổng nối cổng máy với máy chủ web."],
    ["EXPOSE cannot publish the port. A check inside the container does not test the host mapping.","EXPOSE không mở cổng ra máy. Phép kiểm bên trong container không thử được ánh xạ bên ngoài."],
    ["Check both the health state and the text served to a client.","Hãy kiểm cả trạng thái sức khoẻ lẫn nội dung trả cho khách."]
  ],
  hints: [
    ["What directory does nginx serve?","Nginx phục vụ thư mục nào?"],
    ["Which address belongs to the probe?","Địa chỉ nào dành cho phép kiểm?"]
  ],
  mistakes: [
    ["You use the host port in the probe. The server listens on 80.","Bạn dùng cổng máy trong phép kiểm vì thấy curl gọi được. Thật ra máy chủ web nghe ở 80."],
    ["You copy drafts alongside the page. A client could fetch them.","Bạn chép bản nháp cùng trang vì muốn giữ lịch sử. Thật ra khách có thể tải được."]
  ],
  story: ["A support team wants a local preview of a release notice. The preview must show only approved text and provide a health check before the team shares the page.", "Nhóm hỗ trợ cần xem trước thông báo phát hành trên máy. Bản thử chỉ được hiện nội dung đã duyệt và phải có phép kiểm sức khoẻ trước khi nhóm chia sẻ trang."],
  lab: "c47a",
  hide: true,
  steps: [
    ["Read `ctx/site` and `ctx/drafts`. Exclude drafts with `ctx/.dockerignore`.","Xem `ctx/site` và `ctx/drafts`. Loại bản nháp bằng `ctx/.dockerignore`."],
    ["Use `nginx:1.27-alpine` and copy the site contents to `/usr/share/nginx/html`. Keep the inherited start command and stop signal.","Dùng `nginx:1.27-alpine` rồi chép nội dung site vào `/usr/share/nginx/html`. Giữ lệnh khởi động và tín hiệu dừng kế thừa."],
    ["Set label `release=preview`, document port 80 and add a health check with `wget -qO- http://127.0.0.1/` every 2 seconds.","Đặt nhãn `release=preview`, khai cổng 80 và thêm phép kiểm bằng `wget -qO- http://127.0.0.1/` mỗi 2 giây."],
    ["Build `dkp-c47a:ok` with label `dkp.lab=c47a` from `ctx`.","Dựng `dkp-c47a:ok` từ `ctx` với nhãn `dkp.lab=c47a`."],
    ["Start `dkp-c47a-web` in the background with label `dkp.lab=c47a` and publish `127.0.0.1:28471:80`.","Chạy nền `dkp-c47a-web` với nhãn `dkp.lab=c47a` và mở `127.0.0.1:28471:80`."],
    ["Read the logs, wait for healthy status and check the page with `curl -fsS http://127.0.0.1:28471/`.","Đọc log, chờ trạng thái healthy rồi kiểm trang bằng `curl -fsS http://127.0.0.1:28471/`."]
  ],
},
{
  kind: "manual",
  title: ["A handover at the desk","Bàn giao ca trực"],
  terms: [],
  answer: [
    ["The build writes the edition once. The shell expands the current shift. The script passes all arguments to the selected command.","Lượt dựng ghi số kỳ một lần. Shell khai triển ca hiện tại. Script chuyển đủ tham số cho lệnh đã chọn."],
    ["A hardcoded command would ignore overrides. An unquoted argument list splits job names.","Viết cứng lệnh sẽ bỏ qua lệnh thay thế. Danh sách tham số không bọc nháy sẽ tách tên việc."],
    ["Keep preparation messages separate from printed data.","Hãy tách thông báo chuẩn bị khỏi dữ liệu in."]
  ],
  hints: [
    ["Which value belongs in a file?","Giá trị nào cần nằm trong tệp?"],
    ["Which line hands over PID 1?","Dòng nào bàn giao PID 1?"]
  ],
  mistakes: [
    ["You set the edition only at runtime. The file is missing.","Bạn chỉ đặt số kỳ lúc chạy vì muốn dễ đổi. Thật ra tệp vẫn thiếu."],
    ["You print readiness on stdout. It mixes with the data.","Bạn in báo sẵn sàng ra stdout vì muốn xem ngay. Thật ra thông báo lẫn vào dữ liệu."]
  ],
  story: ["A desk printer needs its edition fixed during the build. The shift can change at runtime and the operator must be able to replace the print command.", "Máy in quầy cần cố định số kỳ khi dựng ảnh. Ca trực có thể đổi lúc chạy và người vận hành phải thay được lệnh in."],
  lab: "c47b",
  hide: true,
  steps: [
    ["Read `ctx/start` and `ctx/Dockerfile`. Set `WORKDIR /desk` and copy the script with mode 755.","Đọc `ctx/start` và `ctx/Dockerfile`. Đặt `WORKDIR /desk` rồi chép script với quyền 755."],
    ["Write `ARG EDITION` to the file `edition` during build and give `SHIFT` the default `day` through ENV.","Ghi `ARG EDITION` vào tệp `edition` lúc dựng và đặt mặc định `day` cho `SHIFT` bằng ENV."],
    ["Make the entry script check that the edition file is nonempty, print `ready` to stderr and hand over the command with arguments intact.","Cho script kiểm tệp edition có nội dung, in `ready` ra stderr rồi bàn giao nguyên lệnh và tham số."],
    ["Set the default command to print the edition and shift on separate lines. Build `dkp-c47b:ok` with label `dkp.lab=c47b` and `--build-arg EDITION=42`.","Đặt lệnh mặc định in số kỳ và ca trên hai dòng. Dựng `dkp-c47b:ok` với nhãn `dkp.lab=c47b` và `--build-arg EDITION=42`."],
    ["Try `-e SHIFT=night` and replace the command with `printf \"<%s>\" \"job one\"` in a separate run.","Thử `-e SHIFT=night` rồi thay lệnh bằng `printf \"<%s>\" \"job one\"` ở lượt riêng."]
  ],
},
]
