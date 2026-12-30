// 9.2
export default [
  {
    kind: "read",
    title: ["An unexpected port", "Cổng bất ngờ"],
    terms: ["Compose"],
    story: ["A reviewer reads a Compose mapping in its expanded form. She needs the port for a caller on the same network.", "Người duyệt xem ánh xạ Compose ở dạng đầy đủ. Bạn ấy cần biết cổng cho bên gọi cùng mạng."],
    show: "c92a#doc",
    ask: ["Which port should the peer use?", "Bên cùng mạng dùng cổng nào?"],
    options: ["8080", "28292", "80", "443"],
    answer: [
      ["`target` is the container port. The peer uses the service name and this port.", "`target` là cổng container. Bên gọi dùng tên dịch vụ và cổng này."],
      ["`published` is the host port. Neither default HTTP nor HTTPS port appears in this rule.", "`published` là cổng máy. Quy tắc này không dùng cổng HTTP hay HTTPS mặc định."],
      ["Read `host_ip` and `protocol` when reviewing exposure.", "Khi xét phạm vi truy cập hãy đọc `host_ip` và `protocol`."],
    ],
    hints: [
      ["Which field is inside?", "Trường nào ở phía trong?"],
      ["Check the target number.", "Xem số ở target."],
    ],
    mistakes: [
      ["You use published. The peer is inside.", "Bạn dùng published vì thấy số quen. Thật ra bên gọi ở mạng chung."],
      ["You read mode. It does not select a port.", "Bạn đọc mode vì thấy ingress. Thật ra trường đó không chọn cổng."],
    ],
  },
  {
    kind: "predict",
    title: ["A postal code", "Mã bưu chính"],
    terms: ["Compose"],
    story: ["An importer needs the string `012`. A developer writes the value without quotes in a Compose environment map.", "Bên nhập cần chuỗi `012`. Lập trình viên ghi giá trị không có dấu nháy trong bảng biến của Compose."],
    show: "environment:\n  ZIP: 012",
    after: "c92a#doan",
    ask: ["What value does the current parser normally give the container?", "Bộ đọc hiện tại thường cho container giá trị nào?"],
    options: ["10", "012", "12", "0"],
    answer: [
      ["The leading zero can mark an octal integer. Eight plus two is ten.", "Số 0 đầu có thể đánh dấu số hệ tám. Tám cộng hai bằng mười."],
      ["The original string needs quotes. Decimal parsing would yield twelve and the value is not zero.", "Muốn giữ chuỗi gốc phải dùng dấu nháy. Đọc hệ mười sẽ thành mười hai và giá trị này không bằng không."],
      ["Quote identifiers and version strings even when they look numeric. For example, an unquoted `1.10` can become `1.1`.", "Hãy bọc nháy mã định danh và chuỗi phiên bản dù trông giống số. Chẳng hạn `1.10` thiếu nháy có thể thành `1.1`."],
    ],
    hints: [
      ["Which base uses digits 0 to 7?", "Hệ nào dùng các chữ số từ 0 đến 7?"],
      ["Compare with a quoted value.", "So với giá trị có nháy."],
    ],
    mistakes: [
      ["You omit quotes. YAML parses first.", "Bạn bỏ nháy vì nghĩ biến luôn là chữ. Thật ra YAML đọc số trước."],
      ["You edit the app. The value changed earlier.", "Bạn sửa mã ứng dụng vì tưởng lỗi nhập. Thật ra giá trị đã đổi trước khi chạy."],
    ],
  },
  {
    kind: "order",
    title: ["An explicit build", "Dựng đúng tệp"],
    terms: ["Compose"],
    story: ["A team uses `build.context`, `dockerfile: Workerfile` and `image: registry.invalid/team/task:4`. The repository contains multiple build files. The team must validate, build, inspect the tagged image and only then publish it.", "Nhóm dùng `build.context`, `dockerfile: Workerfile` và `image: registry.invalid/team/task:4`. Kho mã có nhiều tệp dựng cho các công cụ khác nhau. Nhóm cần kiểm cấu hình, dựng, xem ảnh đã gắn tag rồi mới công bố."],
    ask: ["Order the release commands for service task.", "Xếp lệnh phát hành dịch vụ task."],
    steps: ["docker compose config -q", "docker compose build task", "docker image inspect registry.invalid/team/task:4", "docker compose push task"],
    answer: [
      ["The build uses the named file and tags the result with `image`.", "Lượt dựng dùng tệp đã chỉ định và gắn tên theo `image`."],
      ["Without the explicit file a different Dockerfile might be used. Inspecting before building could show an old image.", "Thiếu tên tệp có thể dùng nhầm Dockerfile. Xem trước khi dựng có thể thấy ảnh cũ."],
      ["Check pull policy when a service has both build and image settings.", "Hãy xem chính sách kéo khi dịch vụ có cả build và image."],
    ],
    hints: [
      ["Which step creates the tag?", "Bước nào tạo tag?"],
      ["Check the service key.", "Xem khoá dịch vụ."],
    ],
    mistakes: [
      ["You use build only. Specify the registry name.", "Bạn chỉ ghi build vì nghĩ tên tự sinh dùng được ở kho. Thật ra cần tên ảnh đầy đủ."],
      ["You run up first. It may reuse an image.", "Bạn chạy up trước vì muốn tự dựng. Thật ra có thể dùng ảnh đã có."],
    ],
  },
  {
    kind: "manual",
    title: ["A version string", "Chuỗi phiên bản"],
    terms: ["Compose"],
    story: ["A tool expects `1.20` and a mode string `0750`. Setup created a Compose service with those values as bare numbers. The service is called `tool`.", "Công cụ cần `1.20` và chuỗi quyền `0750`. Script tạo dịch vụ Compose với hai giá trị viết như số. Dịch vụ tên `tool`."],
    lab: "c92a",
    steps: [
      ["Read the effective values with `docker compose config`.", "Xem giá trị thực tế bằng `docker compose config`."],
      ["Quote both `RELEASE` and `MASK` in `compose.yaml`.", "Bọc nháy cả `RELEASE` và `MASK` trong `compose.yaml`."],
      ["Start `tool` and save its RELEASE and MASK values in that order, one per line in `values.txt`.", "Chạy `tool` rồi lưu hai giá trị RELEASE và MASK theo thứ tự đó, mỗi giá trị một dòng trong `values.txt`."],
    ],
    hide: true,
    answer: [
      ["Quoting preserves the trailing and leading zeros. The container sees strings.", "Bọc nháy giữ số 0 cuối và đầu. Container nhận chuỗi."],
      ["A decimal number can lose its last zero. An octal number can become decimal.", "Số thập phân có thể mất số 0 cuối. Số hệ tám có thể đổi sang hệ mười."],
      ["Check the final environment rather than the original spelling. A service value under `environment` overrides the same key from `env_file`.", "Hãy kiểm tra môi trường cuối cùng thay vì chỉ nhìn cách viết ban đầu. Giá trị dưới `environment` của dịch vụ ghi đè khoá cùng tên trong `env_file`."],
    ],
    hints: [
      ["Check both values.", "Kiểm tra cả hai giá trị."],
      ["Use printenv in the running service.", "Dùng printenv trong dịch vụ đang chạy."],
    ],
    mistakes: [
      ["You fix RELEASE only. MASK also changes.", "Bạn chỉ sửa RELEASE vì thấy sai phiên bản. Thật ra MASK cũng bị đổi."],
      ["You copy from YAML. Read the container.", "Bạn ghi từ tệp gốc vì muốn nhanh. Thật ra cần giá trị trong container."],
    ],
  },
  {
    kind: "manual",
    title: ["A worker budget", "Ngân sách cho tác vụ"],
    terms: ["Compose"],
    story: ["A background worker must restart after a crash but respect a manual stop. Its Compose file already has a service called `batch`.", "Tác vụ nền cần chạy lại sau khi sập nhưng phải tôn trọng lệnh dừng tay. Tệp Compose đã có dịch vụ `batch`."],
    lab: "c92b",
    steps: [
      ["Set `restart: unless-stopped` and limit the service to 128 MiB and half a CPU under `deploy.resources.limits`. Remove the old service limits first.", "Đặt `restart: unless-stopped` và giới hạn dịch vụ ở 128 MiB cùng nửa CPU trong `deploy.resources.limits`. Bỏ giới hạn cũ của dịch vụ trước."],
      ["Run the project and inspect `HostConfig`.", "Chạy dự án rồi xem `HostConfig`."],
      ["Save memory in bytes and NanoCpus separated by a space to `limits.txt`.", "Lưu RAM theo byte và NanoCpus cách nhau một dấu cách vào `limits.txt`."],
    ],
    hide: true,
    answer: [
      ["Compose applies these limits with ordinary up. Half a CPU is 500 million NanoCpus.", "Compose áp dụng các giới hạn này với lệnh up thông thường. Nửa CPU là 500 triệu NanoCpus."],
      ["Conflicting limits can invalidate the file. `always` can bring back a manually stopped service after daemon restart.", "Giới hạn xung đột có thể làm tệp không hợp lệ. `always` có thể bật lại dịch vụ đã dừng tay khi Docker khởi động lại."],
      ["Read the live settings to verify what reached the engine.", "Đọc thiết lập đang chạy để biết Docker thực sự nhận gì."],
    ],
    hints: [
      ["Use 128m and 0.5.", "Dùng 128m và 0.5."],
      ["Check the restart policy name.", "Xem tên chính sách khởi động lại."],
    ],
    mistakes: [
      ["You write 128. Bare numbers mean bytes.", "Bạn ghi 128 vì nghĩ đơn vị là MB. Thật ra giá trị trần tính theo byte."],
      ["You keep old limits. Both settings must agree.", "Bạn giữ giới hạn cũ vì muốn dự phòng. Thật ra hai cách đặt phải nhất quán."],
    ],
  },
  {
    kind: "incident",
    title: ["A command twice", "Lệnh bị lặp"],
    terms: ["Compose"],
    story: ["A service should print only `ready`. Its Compose file overrides both entrypoint and command. The operator checks the final arguments and log.", "Dịch vụ chỉ cần in `ready`. Tệp Compose ghi đè cả entrypoint lẫn command. Người trực xem đối số cuối cùng và log."],
    show: "c92b#loi",
    ask: ["Which change removes the extra word?", "Đổi gì để bỏ chữ thừa?"],
    options: [
      ["Set command to `[\"ready\"]`", "Đặt command thành `[\"ready\"]`"],
      ["Set command to `[\"echo\",\"ready\"]`", "Đặt command thành `[\"echo\",\"ready\"]`"],
      ["Set entrypoint to `[\"ready\"]`", "Đặt entrypoint thành `[\"ready\"]`"],
      ["Clear the whole command", "Xoá hết command"],
    ],
    answer: [
      ["The entrypoint already runs `echo`. The command supplies its arguments.", "Entrypoint đã chạy `echo`. Command cung cấp đối số cho nó."],
      ["Repeating echo prints the word again. The new entrypoint would try to execute ready. Empty arguments give a blank line.", "Lặp echo sẽ in thêm chữ đó. Entrypoint mới sẽ thử chạy ready. Đối số rỗng chỉ in dòng trống."],
      ["Inspect the combined arguments when a wrapper script receives surprising input.", "Hãy xem đối số ghép lại khi script khởi động nhận dữ liệu lạ."],
    ],
    hints: [
      ["Which word is the executable?", "Chữ nào là lệnh chạy?"],
      ["What remains as arguments?", "Chữ nào còn lại làm đối số?"],
    ],
    mistakes: [
      ["You repeat echo. Entrypoint supplies it.", "Bạn lặp echo vì quen viết lệnh đầy đủ. Thật ra entrypoint đã có nó."],
      ["You drop command. Ready goes too.", "Bạn bỏ command vì muốn bỏ chữ thừa. Thật ra bạn bỏ luôn ready."],
    ],
  },
  {
    kind: "interview",
    title: ["A service and a job", "Dịch vụ và tác vụ"],
    terms: ["Compose"],
    ask: ["How do you choose Compose restart and storage settings for a service and its import job?", "Bạn chọn chế độ khởi động lại và lưu trữ trong Compose cho dịch vụ cùng tác vụ nhập thế nào?"],
    follow: ["When would you use on-failure?", "Khi nào bạn dùng on-failure?"],
    followAnswer: ["For a retryable job that should stay stopped after a clean exit. I would limit retries.", "Với tác vụ thử lại được và cần dừng sau khi thoát tốt. Em sẽ giới hạn số lượt thử."],
    rubric: [
      ["Separates lifetimes", "Phân biệt vòng đời"],
      ["Protects data", "Bảo vệ dữ liệu"],
      ["Checks live settings", "Kiểm cấu hình thật"],
    ],
    answer: [
      ["I ran a long-lived catalog service with unless-stopped and a separate import job with restart set to the quoted word no. The job read a bind-mounted input file and wrote to a named volume. The catalog mounted that volume read-only. I checked the settings with inspect and verified the last imported record. The drawback was that failed imports required operator action, so I added an alert and a documented retry procedure that checked for duplicate records first. I tested the retry on a copy.", "Em từng chạy dịch vụ danh mục lâu dài với unless-stopped và đặt restart thành chữ no có nháy cho tác vụ nhập riêng. Tác vụ đọc tệp gắn từ máy rồi ghi vào volume có tên. Dịch vụ danh mục gắn volume đó chỉ đọc. Em kiểm thiết lập bằng inspect rồi xem bản ghi cuối. Điểm trừ là nhập lỗi thì cần người xử lý, nên em thêm cảnh báo và viết cách chạy lại có bước kiểm tra bản ghi trùng trước khi nhập."],
    ],
    hints: [
      ["Which process should finish?", "Tiến trình nào cần kết thúc?"],
      ["Who needs write access?", "Bên nào cần quyền ghi?"],
    ],
    mistakes: [
      ["You use always for both. Imports may repeat.", "Bạn dùng always cho cả hai vì muốn tự hồi phục. Thật ra tác vụ có thể nhập lặp."],
      ["You allow both to write. Readers need less access.", "Bạn gắn kho cho ghi ở cả hai vì muốn tiện. Thật ra dịch vụ đọc không cần quyền đó."],
    ],
  },
]
