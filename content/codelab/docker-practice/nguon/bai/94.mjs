// 9.4
export default [
  {
    kind: "read",
    title: ["Two sources for a variable", "Hai nguồn cho một biến"],
    terms: ["Compose"],
    story: ["A developer puts `COLOR=blue` in `runtime.txt` and lists it under `env_file`. The shell has no COLOR and the Compose file uses a fallback for `BANNER`. The fallback is red.", "Lập trình viên ghi `COLOR=blue` trong `runtime.txt` rồi khai dưới `env_file`. Shell không có COLOR và tệp Compose đặt giá trị dự phòng cho `BANNER`. Giá trị dự phòng là red."],
    show: "c94a#doc",
    ask: ["Why do the values differ?", "Vì sao hai giá trị khác nhau?"],
    options: [
      ["YAML expands first", "YAML được nội suy trước"],
      ["The file overrides every YAML value", "Tệp ghi đè mọi giá trị YAML"],
      ["Compose ignores the runtime file", "Compose bỏ qua tệp lúc chạy"],
      ["The shell supplied both values", "Shell cấp cả hai giá trị"],
    ],
    answer: [
      ["`env_file` supplies COLOR to the service. The YAML expression already used its fallback.", "`env_file` cấp COLOR cho dịch vụ. Biểu thức trong YAML đã dùng giá trị dự phòng từ trước."],
      ["The file clearly supplied one value. It did not override BANNER and the shell had no COLOR.", "Tệp đã cấp một giá trị. Nó không ghi đè BANNER và shell không có COLOR."],
      ["Use a project environment file for interpolation and inspect the result with `config`. The project file `.env` supplies interpolation values by default. Keep real values outside version control.", "Dùng tệp biến của dự án để nội suy rồi xem kết quả bằng `config`. Tệp `.env` của dự án mặc định cấp giá trị nội suy. Hãy giữ giá trị thật ngoài kho mã."],
    ],
    hints: [
      ["Which value came from the file?", "Giá trị nào đến từ tệp?"],
      ["When is the expression expanded?", "Biểu thức được thay lúc nào?"],
    ],
    mistakes: [
      ["You rename the variable. The stages differ.", "Bạn đổi tên biến vì nghi gõ sai. Thật ra hai nguồn phục vụ hai giai đoạn."],
      ["You use env_file alone. YAML needs interpolation input.", "Bạn đặt mọi biến trong env_file vì muốn gom lại. Thật ra YAML cần nguồn nội suy riêng."],
    ],
  },
  {
    kind: "predict",
    title: ["An empty variable", "Biến có giá trị rỗng"],
    terms: ["environment variable"],
    story: ["A tester explicitly sets `FLAG` to an empty string in the shell. She compares two default forms in a Compose file.", "Người kiểm thử đặt `FLAG` thành chuỗi rỗng trong shell. Bạn ấy so hai cách đặt mặc định trong tệp Compose."],
    show: "FLAG= docker compose config\nA: \"${FLAG:-yes}\"\nB: \"${FLAG-yes}\"",
    after: "c94a#doan",
    ask: ["What are A and B?", "A và B có giá trị gì?"],
    options: [
      ["yes and empty", "yes và rỗng"],
      ["Both yes", "Cả hai là yes"],
      ["Both empty", "Cả hai rỗng"],
      ["Empty and yes", "Rỗng và yes"],
    ],
    answer: [
      ["The colon form treats empty as missing. The other form checks only whether FLAG exists.", "Dạng có dấu hai chấm coi rỗng là thiếu. Dạng kia chỉ kiểm tra FLAG đã được đặt chưa."],
      ["FLAG exists but has no text. That rules out identical results and the reversed pair.", "FLAG đã đặt nhưng không có chữ. Vì thế hai kết quả khác nhau và không thể đảo thứ tự."],
      ["The same distinction applies to `:+` and `+` when choosing an alternate value.", "Khi chọn giá trị thay thế, `:+` và `+` cũng phân biệt như vậy."],
    ],
    hints: [
      ["Is the variable set?", "Biến đã được đặt chưa?"],
      ["Find the colon.", "Tìm dấu hai chấm."],
    ],
    mistakes: [
      ["You treat empty as unset. The variable exists.", "Bạn coi rỗng như chưa đặt vì thấy không có chữ. Thật ra shell vẫn có biến."],
      ["You drop the colon. The condition changes.", "Bạn bỏ dấu hai chấm vì nghĩ chỉ khác cách viết. Thật ra điều kiện thay đổi."],
    ],
  },
  {
    kind: "order",
    title: ["A release setting", "Biến phát hành"],
    terms: ["Compose"],
    story: ["A release requires a nonempty `CHANNEL`. The file uses `${CHANNEL:?choose a channel}`. First test missing input, then create `release.txt` with the stable channel and check it. Finally override it for one command without editing the file.", "Bản phát hành cần `CHANNEL` khác rỗng. Tệp dùng `${CHANNEL:?choose a channel}`. Hãy thử khi thiếu, tạo `release.txt` với kênh stable rồi kiểm tra. Cuối cùng ghi đè cho một lượt lệnh mà không sửa tệp."],
    ask: ["Order the commands. The first failure is intentional.", "Xếp lệnh. Lỗi đầu là chủ ý."],
    steps: ["CHANNEL= docker compose config", "echo CHANNEL=stable > release.txt", "docker compose --env-file release.txt config", "CHANNEL=trial docker compose --env-file release.txt config"],
    answer: [
      ["The required expression rejects an empty setting. Shell input wins over the explicit file.", "Biểu thức bắt buộc từ chối giá trị rỗng. Biến shell ưu tiên hơn tệp chỉ định."],
      ["The file must exist before it is read. The last override lasts for one command.", "Tệp phải tồn tại trước khi đọc. Giá trị cuối chỉ áp dụng cho một lệnh."],
      ["An explicit `--env-file` replaces the default project file. Use multiple flags for layers.", "`--env-file` thay tệp mặc định của dự án. Dùng nhiều cờ nếu cần xếp lớp."],
    ],
    hints: [
      ["Which command supplies an empty value?", "Lệnh nào cấp giá trị rỗng?"],
      ["Find the temporary override.", "Tìm phần ghi đè tạm."],
    ],
    mistakes: [
      ["You use ? alone. It checks only absence.", "Bạn dùng ? không có dấu hai chấm vì muốn chặn rỗng. Thật ra dạng đó chỉ chặn thiếu."],
      ["You edit the file for one run. Shell input is enough.", "Bạn sửa tệp cho lượt thử vì muốn đổi nhanh. Thật ra biến shell đủ dùng."],
    ],
  },
  {
    kind: "manual",
    title: ["A variable for the inner shell", "Biến dành cho shell bên trong"],
    terms: ["Compose"],
    story: ["A worker should print its own `ZONE`. The current command expands the variable while Compose reads the file. Setup provides `ZONE=west` in the service environment. The service is called `job`.", "Tác vụ phải in `ZONE` của chính nó. Lệnh hiện tại thay biến lúc Compose đọc tệp. Script đặt `ZONE=west` trong môi trường dịch vụ. Dịch vụ tên `job`."],
    lab: "c94a",
    steps: [
      ["Run `ZONE=east docker compose config` and inspect the command.", "Chạy `ZONE=east docker compose config` rồi xem lệnh."],
      ["Edit the command in `compose.yaml` so the container shell expands ZONE instead.", "Sửa lệnh trong `compose.yaml` để shell trong container thay ZONE."],
      ["Start with `ZONE=east` on the command line and save the raw container log to `zone.txt`.", "Chạy với `ZONE=east` trên dòng lệnh rồi lưu log gốc của container vào `zone.txt`."],
    ],
    hide: true,
    answer: [
      ["`$$` passes a literal dollar sign to the inner shell. The service environment supplies west.", "`$$` chuyển dấu đô la cho shell bên trong. Môi trường dịch vụ cấp west."],
      ["A single dollar lets Compose substitute east. Removing the shell would prevent expansion at runtime.", "Một dấu đô la cho Compose thay bằng east. Bỏ shell sẽ khiến biến không được thay lúc chạy."],
      ["Use a harmless value when tracing expansion with config.", "Hãy dùng giá trị giả khi theo dõi nội suy bằng config."],
    ],
    hints: [
      ["Count the dollar signs.", "Đếm dấu đô la."],
      ["Check the sh -c argument.", "Xem đối số của sh -c."],
    ],
    mistakes: [
      ["You change service environment. The command was expanded earlier.", "Bạn đổi môi trường dịch vụ vì muốn ép giá trị. Thật ra lệnh đã bị thay từ trước."],
      ["You remove sh -c. Expansion needs a shell.", "Bạn bỏ sh -c vì muốn đơn giản. Thật ra cần shell để thay biến."],
    ],
  },
  {
    kind: "manual",
    title: ["Tools on request", "Công cụ khi cần"],
    terms: ["profile"],
    story: ["A team wants a diagnostic service only on request. Setup provides `core` and `probe` in a Compose file without profiles.", "Nhóm chỉ muốn chạy công cụ chẩn đoán khi cần. Script cung cấp `core` và `probe` trong tệp Compose chưa có profile."],
    lab: "c94b",
    steps: [
      ["Assign `probe` to the `tools` profile. Keep `core` active by default.", "Đặt `probe` vào profile `tools`. Giữ `core` bật mặc định."],
      ["Save the default service list from `config --services` to `base.txt`.", "Lưu danh sách mặc định từ `config --services` vào `base.txt`."],
      ["Enable tools, start both services and check their running states.", "Bật tools, chạy cả hai dịch vụ rồi kiểm trạng thái."],
    ],
    hide: true,
    answer: [
      ["The profile hides probe from an ordinary up. Enabling tools adds it to the active model.", "Profile ẩn probe khi chạy up thường. Bật tools đưa nó vào cấu hình đang dùng."],
      ["Putting both in tools would hide core too. Removing probe would make it unavailable on demand.", "Đặt cả hai vào tools sẽ ẩn cả core. Xoá probe thì không gọi được khi cần."],
      ["Explicitly targeting a service activates it without starting every peer in the same profile. For teardown, `docker compose --profile \"*\" down` includes optional services.", "Gọi đích danh một dịch vụ sẽ bật nó mà không kéo theo mọi dịch vụ cùng profile. Khi dọn dự án, `docker compose --profile \"*\" down` tính cả dịch vụ tuỳ chọn."],
    ],
    hints: [
      ["Check profiles under probe.", "Xem profiles dưới probe."],
      ["Use --profile before up.", "Dùng --profile trước up."],
    ],
    mistakes: [
      ["You profile core. It must stay active.", "Bạn gắn profile cho core vì muốn gom nhóm. Thật ra core cần chạy mặc định."],
      ["You use plain up. The profile is inactive.", "Bạn chỉ chạy up thường vì thấy tệp có probe. Thật ra profile chưa bật."],
    ],
  },
  {
    kind: "incident",
    title: ["A missing dependency", "Phụ thuộc bị ẩn"],
    terms: ["profile"],
    story: ["A default service depends on a mail simulator available only in the `tools` profile. The team wants to run without it locally. The app already tolerates missing mail.", "Dịch vụ mặc định phụ thuộc bộ giả lập thư chỉ có trong profile `tools`. Nhóm muốn chạy cục bộ khi thiếu bộ này. Ứng dụng đã xử lý được việc thiếu thư."],
    show: "c94b#loi",
    ask: ["Which change keeps the dependency optional?", "Cách nào giữ phụ thuộc ở dạng tuỳ chọn?"],
    options: [
      ["Set `required: false` for mail", "Đặt `required: false` cho mail"],
      ["Set `restart: always` on mail", "Đặt `restart: always` cho mail"],
      ["Add a healthcheck to mail", "Thêm healthcheck cho mail"],
      ["Put the core service in tools too", "Đưa cả dịch vụ chính vào tools"],
    ],
    answer: [
      ["The active model lacks mail. The long dependency form can mark it optional.", "Cấu hình đang bật thiếu mail. Dạng phụ thuộc dài cho phép đánh dấu tuỳ chọn."],
      ["Restart and healthcheck apply only to active services. Moving core into tools would hide it too.", "Khởi động lại và healthcheck chỉ áp dụng cho dịch vụ đang bật. Chuyển core vào tools sẽ ẩn cả nó."],
      ["Validate with and without the profile to catch configuration errors early.", "Kiểm cấu hình cả khi bật và tắt profile để phát hiện lỗi sớm."],
    ],
    hints: [
      ["Which service is disabled?", "Dịch vụ nào đang tắt?"],
      ["Look at the dependency requirement.", "Xem mức bắt buộc của phụ thuộc."],
    ],
    mistakes: [
      ["You keep tools active. Mail must be optional.", "Bạn bật tools mãi vì muốn hết lỗi. Thật ra nhóm cần chạy khi thiếu mail."],
      ["You set restart. The service is inactive.", "Bạn đặt restart vì nghĩ nó sẽ tự bật. Thật ra dịch vụ chưa được chọn."],
    ],
  },
  {
    kind: "interview",
    title: ["Secrets and cleanup", "Bí mật và dọn dự án"],
    terms: ["Compose"],
    ask: ["How would you supply a local secret and clean up optional tools in Compose?", "Bạn cấp bí mật cục bộ và dọn công cụ tuỳ chọn trong Compose thế nào?"],
    follow: ["What if run -e sets a variable already in environment?", "Nếu run -e đặt biến đã có trong environment thì sao?"],
    followAnswer: ["The explicit run value wins for that one-off container. It does not change the running service.", "Giá trị từ run thắng trong container dùng một lần đó. Dịch vụ đang chạy vẫn giữ giá trị cũ."],
    rubric: [
      ["Uses a secret file", "Dùng tệp secret"],
      ["Protects the source", "Bảo vệ tệp nguồn"],
      ["Includes profiles in cleanup", "Tính cả profile khi dọn"],
    ],
    answer: [
      ["I gave a test service a Compose secret file under /run/secrets and kept the source outside version control. I checked that only the intended service received the mount. The drawback was that the source file still needed protection on the host. I limited access and avoided logging its contents. For optional tools I enabled all profiles during teardown so no tool kept the network busy. I checked the remaining project containers afterwards. I also tested a fresh start with the tools disabled.", "Em từng cấp tệp secret cho dịch vụ thử qua Compose tại /run/secrets và giữ tệp nguồn ngoài kho mã. Em kiểm tra chỉ dịch vụ cần dùng mới nhận phép gắn. Điểm trừ là trên máy chủ vẫn phải bảo vệ tệp nguồn. Em giới hạn quyền đọc và tránh ghi nội dung vào log. Khi dọn dự án em bật mọi profile để công cụ tuỳ chọn không giữ mạng lại. Sau đó em kiểm tra các container còn thuộc dự án."],
    ],
    hints: [
      ["What remains on disk?", "Trên đĩa còn gì?"],
      ["Which services does plain down see?", "Down thường thấy dịch vụ nào?"],
    ],
    mistakes: [
      ["You use environment. Inspect may expose it.", "Bạn đưa bí mật vào environment vì muốn tiện. Thật ra inspect có thể hiện giá trị."],
      ["You omit profiles. Optional tools may remain.", "Bạn dọn không kèm profile vì nghĩ mọi công cụ đều đi. Thật ra bản tuỳ chọn có thể còn chạy."],
    ],
  },
]
