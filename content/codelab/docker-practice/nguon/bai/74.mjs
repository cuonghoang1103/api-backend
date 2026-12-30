// 7.4
export default [
  {
    kind: "read",
    title: ["Two writable paths", "Hai chỗ ghi được"],
    terms: ["tmpfs", "volume"],
    story: ["A service must keep receipts on a volume and discard scratch files in tmpfs. The operator checks the mounts and the root setting before a restart.", "Dịch vụ cần giữ biên lai trong volume và bỏ tệp nháp trong tmpfs. Người trực xem các phép gắn và chế độ của gốc trước khi khởi động lại."],
    show: "c74a#doc",
    ask: ["Which path keeps a receipt?", "Đường dẫn nào giữ được biên lai?"],
    options: ["/store", "/tmp", "/etc", "/run"],
    answer: [
      ["The separate mount at `/store` is a writable volume. Its files outlive the container.", "Phép gắn riêng ở `/store` là volume cho ghi. Tệp ở đó sống lâu hơn container."],
      ["`/tmp` is memory. The root is read-only, so neither `/etc` nor `/run` is writable here.", "`/tmp` nằm trong RAM. Gốc chỉ đọc nên ở đây cả `/etc` lẫn `/run` đều không ghi được."],
      ["Give the app only the writable paths it needs.", "Chỉ mở cho ghi đúng những chỗ ứng dụng cần."],
    ],
    hints: [
      ["Find the root flag.", "Tìm cờ của gốc."],
      ["Which mount lives on disk?", "Phép gắn nào nằm trên đĩa?"],
    ],
    mistakes: [
      ["write to /tmp. It clears on stop.", "Bạn ghi vào /tmp vì muốn nhanh. Thật ra tệp sẽ mất khi dừng."],
      ["write to /run. It has no separate mount.", "Bạn ghi vào /run vì quen lưu trạng thái. Thật ra ở đây chưa gắn riêng."],
    ],
  },
  {
    kind: "predict",
    title: ["A cleared scratchpad", "Trang nháp bị xoá"],
    terms: ["tmpfs"],
    story: ["A developer wrote `a` to `/tmp/a` on tmpfs and `b` to `/b` on the writable layer. The original command only sleeps. She restarts the same container.", "Lập trình viên ghi `a` vào `/tmp/a` trên tmpfs và `b` vào `/b` trên tầng ghi. Lệnh gốc chỉ chờ. Bạn ấy khởi động lại chính container đó."],
    show: "docker restart dkp-c74a-pad\ndocker exec dkp-c74a-pad ls /tmp\ndocker exec dkp-c74a-pad cat /b",
    after: "c74a#doan",
    ask: ["What remains?", "Còn tệp nào?"],
    options: [
      ["Only b", "Chỉ b"],
      ["Only a", "Chỉ a"],
      ["Both files", "Cả hai tệp"],
      ["Neither file", "Không tệp nào"],
    ],
    answer: [
      ["Restart includes a stop. Docker mounts fresh memory but keeps the writable layer.", "Khởi động lại có bước dừng. Docker gắn vùng nhớ mới nhưng giữ tầng ghi."],
      ["The memory file cannot survive that stop. Losing both would require replacing the container here.", "Tệp trong RAM mất khi dừng. Trong tình huống này phải thay container mới mất cả hai."],
      ["A temporary script may also fail to run because tmpfs normally uses `noexec`. If a tool must execute a temporary file, enable `exec` only for the required mount.", "Script tạm còn có thể không chạy được vì tmpfs thường dùng `noexec`. Nếu công cụ cần chạy tệp tạm, chỉ bật `exec` cho điểm gắn cần dùng."],
    ],
    hints: [
      ["Which part is new?", "Phần nào được tạo mới?"],
      ["Is restart a removal?", "Khởi động lại có xoá container không?"],
    ],
    mistakes: [
      ["save sessions in RAM. Restart clears them.", "Bạn giữ mã phiên trong RAM vì nghĩ restart vẫn giữ. Thật ra phiên sẽ mất."],
      ["reinstall the image. Scratch data was never in it.", "Bạn cài lại ảnh vì thấy thiếu tệp. Thật ra ảnh không chứa dữ liệu tạm."],
    ],
  },
  {
    kind: "order",
    title: ["A late write", "Lượt ghi muộn"],
    terms: ["tmpfs"],
    story: ["A developer tests uploads under a read-only root before choosing a tmpfs path. The handler image includes a command that triggers a sample upload. She must start a fresh container, send the sample, read the error log and finally remove the test container.", "Lập trình viên thử bộ nhận tệp dưới gốc chỉ đọc trước khi chọn đường dẫn gắn tmpfs. Ảnh có sẵn lệnh gửi mẫu. Bạn ấy cần chạy container mới, gửi lượt tải giả, đọc log lỗi rồi dọn container thử."],
    ask: ["Order the test. The handler writes to stdout after an upload attempt.", "Xếp phép thử. Bộ nhận ghi ra stdout sau mỗi lần thử tải."],
    steps: ["docker run -d --read-only --name test handler:v1", "docker exec test send-sample", "docker logs test", "docker rm -f test"],
    answer: [
      ["The upload triggers a late write. The log can now name the path that needs storage.", "Lượt tải kích hoạt ghi muộn. Log lúc này có thể chỉ ra đường dẫn cần chỗ ghi."],
      ["A startup check misses this path. Removing first would discard the logs.", "Chỉ kiểm tra lúc khởi động sẽ bỏ sót đường dẫn đó. Xoá trước thì mất log."],
      ["Use tmpfs for scratch space and a volume for the final file.", "Dùng tmpfs cho nháp và volume cho tệp cuối."],
    ],
    hints: [
      ["When is the first write?", "Khi nào có lượt ghi đầu?"],
      ["Which step destroys evidence?", "Bước nào xoá dấu vết?"],
    ],
    mistakes: [
      ["check status only. No upload ran.", "Bạn chỉ xem trạng thái vì thấy container chạy. Thật ra chưa thử tải tệp."],
      ["open the whole root. Only one path needs writes.", "Bạn mở cả gốc vì muốn hết lỗi. Thật ra chỉ cần mở đường ghi cụ thể."],
    ],
  },
  {
    kind: "manual",
    title: ["A small workbench", "Bàn làm việc nhỏ"],
    terms: ["tmpfs"],
    story: ["A printer needs a writable scratch folder under a read-only root. Its worker runs as user 1001 and must fit within 96 MiB.", "Máy in cần thư mục nháp cho ghi dưới gốc chỉ đọc. Tiến trình chạy bằng người dùng 1001 và phải nằm trong 96 MiB."],
    lab: "c74a",
    steps: [
      ["Run `dkp-c74a-print` with label `dkp.lab=c74a`, `alpine:3.20 sleep 1d`, user 1001, memory 96m and a read-only root.", "Chạy `dkp-c74a-print` với nhãn `dkp.lab=c74a`, `alpine:3.20 sleep 1d`, người dùng 1001, RAM 96m và gốc chỉ đọc."],
      ["Mount a 16m tmpfs at `/work` with mode 1777.", "Gắn tmpfs 16m ở `/work` với quyền 1777."],
      ["Write `ready` to `/work/job` and test a write to `/etc/job`.", "Ghi `ready` vào `/work/job` rồi thử ghi `/etc/job`."],
    ],
    hide: true,
    answer: [
      ["The tmpfs limit leaves room for the worker. Mode 1777 permits writing and restricts deleting other users' files.", "Giới hạn tmpfs chừa RAM cho tiến trình. Quyền 1777 cho ghi và hạn chế xoá tệp của người khác."],
      ["The root flag alone blocks the job. An unlimited scratch area could exhaust memory.", "Chỉ đặt cờ gốc sẽ chặn tác vụ. Vùng nháp thiếu giới hạn riêng có thể dùng hết RAM."],
      ["Test with the actual worker identity. Without a size cap, tmpfs can grow to about half the host memory, subject to the container limit.", "Hãy thử bằng chính người dùng của tác vụ. Nếu thiếu trần dung lượng, tmpfs có thể tăng tới khoảng nửa RAM máy, còn phải chịu giới hạn của container."],
    ],
    hints: [
      ["Check size and mode.", "Kiểm tra size và mode."],
      ["Try a write outside the mount.", "Thử ghi ngoài điểm gắn."],
    ],
    mistakes: [
      ["use 755. Reading is not writing.", "Bạn dùng 755 vì thấy người dùng đọc được. Thật ra ghi cần quyền khác."],
      ["allow 96m for scratch. The app needs memory too.", "Bạn đặt 96m cho nháp vì muốn tận dụng RAM. Thật ra ứng dụng cũng cần bộ nhớ."],
    ],
  },
  {
    kind: "manual",
    title: ["A temporary token", "Mã thử dùng một lần"],
    terms: ["tmpfs"],
    story: ["A tester needs to pass a fake token to a running process without adding a container variable. Setup made `dkp-c74b-test` with tmpfs at `/keys`.", "Người kiểm thử cần đưa mã giả vào tiến trình đang chạy mà không thêm biến cho container. Script đã tạo `dkp-c74b-test` với tmpfs ở `/keys`."],
    lab: "c74b",
    steps: [
      ["Send the line `sample` through standard input to `/keys/token` using a process inside the container.", "Truyền dòng `sample` qua đầu vào chuẩn cho tiến trình trong container để ghi `/keys/token`."],
      ["Set the file mode to 600 and read it inside.", "Đặt quyền tệp 600 rồi đọc bên trong."],
      ["Check that the token path is absent from `docker diff`.", "Kiểm tra đường dẫn mã không xuất hiện trong `docker diff`."],
    ],
    hide: true,
    answer: [
      ["`exec -i` keeps input open. The shell inside writes into the mounted memory.", "`exec -i` giữ đầu vào mở. Shell bên trong ghi vào vùng nhớ đã gắn."],
      ["A container variable appears in inspect. A host redirect alone writes on the host.", "Biến của container hiện trong inspect. Chuyển hướng ở shell máy chủ sẽ ghi trên máy."],
      ["Use fake data for this exercise. Keep real values out of command history.", "Bài này chỉ dùng dữ liệu giả. Đừng đưa giá trị thật vào lịch sử lệnh."],
    ],
    hints: [
      ["Where should the redirect run?", "Chuyển hướng phải chạy ở đâu?"],
      ["Which flag reads input?", "Cờ nào nhận đầu vào?"],
    ],
    mistakes: [
      ["omit -i. Input closes.", "Bạn bỏ -i vì thấy không cần terminal. Thật ra đầu vào sẽ đóng."],
      ["redirect outside quotes. The host shell handles it.", "Bạn đặt dấu > ngoài nháy vì quen gõ trên máy. Thật ra shell ngoài xử lý nó."],
    ],
  },
  {
    kind: "incident",
    title: ["The successful copy", "Chép thành công mà vẫn thiếu"],
    terms: ["tmpfs"],
    story: ["A tester copies a dummy key to a running container with tmpfs at `/keys`. The app cannot find it. She compares the live directory and the writable layer.", "Người kiểm thử chép khoá giả vào container đang chạy có tmpfs tại `/keys`. Ứng dụng không tìm thấy. Bạn ấy so thư mục đang dùng với tầng ghi."],
    show: "c74b#loi",
    ask: ["Where did the file go?", "Tệp nằm ở đâu?"],
    options: [
      ["Under the mount", "Dưới điểm gắn"],
      ["In the image layer", "Trong tầng ảnh"],
      ["In a named volume", "Trong volume có tên"],
      ["In the visible tmpfs", "Trong tmpfs đang hiện"],
    ],
    answer: [
      ["`docker diff` reports the added path while the live check misses it. The copy went into the writable layer below tmpfs.", "`docker diff` báo thêm đường dẫn nhưng kiểm tra trực tiếp lại thiếu tệp. Bản chép nằm dưới tmpfs."],
      ["Copying does not change the image. No named volume was mounted and the live view rules out tmpfs.", "Chép không sửa ảnh. Không gắn volume có tên và phép kiểm trực tiếp loại trừ tmpfs."],
      ["Replace the affected container and send the value through a process inside.", "Hãy thay container đó rồi truyền giá trị qua tiến trình bên trong."],
    ],
    hints: [
      ["Compare the two views.", "So hai góc nhìn."],
      ["What does diff track?", "Diff theo dõi gì?"],
    ],
    mistakes: [
      ["trust the exit status. The location is wrong.", "Bạn tin mã thoát vì thấy chép thành công. Thật ra vị trí thực tế vẫn sai."],
      ["restart. Fresh tmpfs hides it again.", "Bạn khởi động lại vì muốn thấy tệp. Thật ra tmpfs mới vẫn che nó."],
    ],
  },
  {
    kind: "interview",
    title: ["Memory under load", "Bộ nhớ khi có tải"],
    terms: ["tmpfs"],
    ask: ["How do you plan memory for a browser worker using tmpfs and shared memory?", "Bạn tính RAM cho tác vụ trình duyệt dùng tmpfs và bộ nhớ chia sẻ thế nào?"],
    follow: ["How do you supply a build secret?", "Bạn đưa bí mật vào lúc dựng ảnh bằng cách nào?"],
    followAnswer: ["I use a BuildKit secret mount for one RUN step and avoid copying the value into a layer.", "Em dùng phép gắn secret của BuildKit cho một bước RUN và tránh chép giá trị vào tầng ảnh."],
    rubric: [
      ["Counts temporary files", "Tính cả tệp tạm"],
      ["Checks shared memory", "Kiểm tra bộ nhớ chia sẻ"],
      ["Tests peak load", "Thử lúc tải cao"],
    ],
    answer: [
      ["I traced a browser crash to a full /dev/shm during a batch of screenshots. I measured the worker at peak load and raised shm-size within the memory budget. I also capped tmpfs because its files count against container memory. A small limit can reject a large batch, so I tested the error path and reduced concurrency. I checked the memory status after each run. A child can be killed for lack of memory even when the main shell exits successfully.", "Em từng tìm ra nguyên nhân trình duyệt sập khi chụp ảnh hàng loạt là /dev/shm đầy. Em đo lúc tải cao rồi tăng shm-size trong ngân sách RAM. Em cũng đặt trần tmpfs vì tệp ở đó tính vào bộ nhớ container. Trần nhỏ có thể khiến cả đợt xử lý thất bại nên em thử đường báo lỗi và giảm số việc chạy song song. Em kiểm tra trạng thái bộ nhớ sau mỗi lượt vì tiến trình con có thể bị nhân dừng do thiếu RAM dù shell chính thoát thành công."],
    ],
    hints: [
      ["Which folder do browser processes share?", "Các tiến trình trình duyệt dùng chung thư mục nào?"],
      ["What consumes memory besides the app?", "Ngoài ứng dụng còn gì tốn RAM?"],
    ],
    mistakes: [
      ["increase shm alone. Check total memory.", "Bạn chỉ tăng shm-size vì thấy trình duyệt sập. Thật ra cần kiểm tổng bộ nhớ."],
      ["trust the shell. A child may have died.", "Bạn tin mã thoát shell vì thấy số 0. Thật ra tiến trình con có thể đã chết."],
    ],
  },
]
