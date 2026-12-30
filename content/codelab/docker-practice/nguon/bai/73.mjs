// 7.3
export default [
  {
    kind: "read",
    title: ["A missing configuration", "Cấu hình biến mất"],
    terms: ["bind mount"],
    story: ["A developer mounted her empty work folder over `/etc/nginx` to edit one file. She compares the files with and without that bind mount.", "Lập trình viên gắn thư mục làm việc trống lên `/etc/nginx` để sửa một tệp. Bạn ấy so danh sách tệp khi có và khi bỏ bind mount."],
    show: "c73a#doc",
    ask: ["Why is the list shorter?", "Vì sao danh sách ngắn hơn?"],
    options: [
      ["The mount hides them", "Phép gắn che tệp"],
      ["The image lost its configuration", "Ảnh mất cấu hình"],
      ["Docker copied the files to a volume", "Docker chép tệp sang volume"],
      ["The process deleted the files", "Tiến trình xoá các tệp"],
    ],
    answer: [
      ["The second listing shows the host directory. Even an empty directory covers the target.", "Danh sách thứ hai phản ánh thư mục trên máy. Thư mục rỗng cũng che đích."],
      ["The first listing proves the image has files. No volume is involved and `ls` does not delete files.", "Danh sách đầu cho thấy ảnh có tệp. Ở đây không dùng volume và `ls` không xoá tệp."],
      ["A source mount over `/app` can hide `node_modules` in exactly this way. A nested volume can expose the image dependencies while the source remains editable.", "Gắn mã nguồn lên `/app` cũng có thể che `node_modules` theo cách này. Volume lồng có thể đưa thư viện trong ảnh trở lại trong khi mã nguồn vẫn sửa được."],
    ],
    hints: [
      ["Compare the two targets.", "So hai đích."],
      ["Where did the second list come from?", "Danh sách thứ hai lấy từ đâu?"],
    ],
    mistakes: [
      ["rebuild. The folder still hides the files.", "Bạn dựng lại ảnh vì nghi thiếu tệp. Thật ra thư mục gắn vẫn che chúng."],
      ["wait for a copy. Bind mounts do not copy.", "Bạn chờ tự chép vì quen dùng volume. Thật ra bind mount không chép."],
    ],
  },
  {
    kind: "predict",
    title: ["A new inode", "Cùng tên, khác inode"],
    terms: ["inode"],
    story: ["An editor on Linux mounts only `rule` into a running container. She replaces the host file by renaming another file over it. The container has not restarted.", "Biên tập viên trên Linux chỉ gắn tệp `rule` vào container đang chạy. Bạn ấy đổi tên tệp khác đè lên tệp đó trên máy. Container chưa khởi động lại."],
    show: "mv next rule\ndocker exec dkp-c73a-single cat /rule",
    after: "c73a#doan",
    ask: ["What does the reader see?", "Bên đọc thấy gì?"],
    options: [
      ["Old content", "Bản cũ"],
      ["The new file", "Tệp mới"],
      ["Both versions", "Cả hai bản"],
      ["A merged file", "Tệp gộp"],
    ],
    answer: [
      ["The single-file mount holds the old inode. The directory entry now points to another one.", "Phép gắn tệp đơn giữ inode cũ. Tên trong thư mục giờ trỏ tới inode khác."],
      ["The new file is visible by name on the host. No command combines or lists both files.", "Tệp mới hiện ra theo tên trên máy. Không có lệnh nào gộp hay liệt kê cả hai."],
      ["Compare hashes from both sides. Desktop may also report a missing file.", "Hãy so mã kiểm hai phía. Desktop còn có thể báo thiếu tệp."],
    ],
    hints: [
      ["What did mv replace?", "Lệnh mv thay cái gì?"],
      ["Think about the file identity.", "Xét danh tính của tệp."],
    ],
    mistakes: [
      ["reload. The old inode remains.", "Bạn nạp lại cấu hình vì nghĩ tên vẫn đúng. Thật ra ứng dụng vẫn đọc inode cũ."],
      ["overwrite after renaming. You now write to the new file.", "Bạn ghi đè tại chỗ sau khi đổi tên vì muốn sửa ngay. Thật ra lúc đó bạn đang ghi vào tệp mới."],
    ],
  },
  {
    kind: "order",
    title: ["A report for its owner", "Báo cáo đúng chủ"],
    terms: ["UID"],
    story: ["A tester on native Linux runs Docker without user remapping. She must create a report under her own UID and group. First record both numbers, then create the missing folder.", "Người kiểm thử dùng Docker trên Linux không đổi ánh xạ người dùng. Bạn ấy phải tạo báo cáo dưới UID và nhóm của mình. Hãy ghi hai số trước rồi tạo thư mục còn thiếu."],
    ask: ["Order the commands through the ownership check.", "Xếp lệnh đến bước kiểm tra chủ sở hữu."],
    steps: ["id -u; id -g", "mkdir reports", "docker run --rm -u \"$(id -u):$(id -g)\" -v \"$PWD/reports:/out\" alpine:3.20 touch /out/day", "ls -ln reports/day"],
    answer: [
      ["The kernel uses numbers. `-u` passes both to the process that creates the file.", "Nhân dùng số. `-u` truyền cả hai số cho tiến trình tạo tệp."],
      ["Root would usually create a root-owned file. A matching user name alone proves little.", "Root thường tạo tệp thuộc root. Chỉ trùng tên người dùng chưa đủ."],
      ["Check the parent directory permissions too when a non-root job fails.", "Khi tác vụ chạy bằng người dùng thường thất bại, hãy kiểm cả quyền thư mục cha."],
    ],
    hints: [
      ["Find the group number.", "Tìm số nhóm."],
      ["Which command prints numbers?", "Lệnh nào in ra các con số?"],
    ],
    mistakes: [
      ["omit the group. It may differ.", "Bạn bỏ số nhóm vì nghĩ Docker tự chọn đúng nhóm. Thật ra nhóm mặc định có thể khác."],
      ["change the whole tree. Only the output folder matters.", "Bạn đổi quyền cả cây vì muốn ghi nhanh. Thật ra bạn chỉ cần quyền ở thư mục xuất."],
    ],
  },
  {
    kind: "manual",
    title: ["Live rules", "Cập nhật quy tắc"],
    terms: ["bind mount"],
    story: ["A reviewer wants a running reader to see every replacement of `rules/day`. Setup created that file with the word `old`.", "Người duyệt muốn container đang chạy thấy mọi lần thay tệp `rules/day`. Script đã tạo tệp đó với chữ `old`."],
    lab: "c73a",
    steps: [
      ["Mount the folder read-only at `/rules` in `dkp-c73a-reader` using `alpine:3.20 sleep 1d` and label `dkp.lab=c73a`.", "Gắn thư mục chỉ đọc vào `/rules` trong `dkp-c73a-reader` bằng `alpine:3.20 sleep 1d` và nhãn `dkp.lab=c73a`."],
      ["Read `/rules/day` and replace the file on the host with a new file containing `new`.", "Đọc `/rules/day` rồi thay tệp trên máy bằng tệp mới chứa chữ `new`."],
      ["Read it again without restarting.", "Đọc lại mà không khởi động lại."],
    ],
    hide: true,
    answer: [
      ["The directory mount lets each new open follow the current name.", "Gắn thư mục giúp mỗi lần mở lại tìm theo tên hiện tại."],
      ["A single file can stay attached to its old inode. Read-only applies to the container side.", "Gắn riêng tệp có thể giữ inode cũ. Chế độ chỉ đọc áp dụng ở phía container."],
      ["A program watching a specific file may still need to renew its watch.", "Chương trình theo dõi riêng một tệp vẫn có thể cần đăng ký theo dõi lại."],
    ],
    hints: [
      ["Mount the parent.", "Gắn thư mục cha."],
      ["Use mv inside the folder.", "Dùng mv trong thư mục."],
    ],
    mistakes: [
      ["mount one file. Changes may be missed.", "Bạn gắn tệp riêng vì muốn ít quyền hơn. Thật ra lần thay tệp có thể bị bỏ qua."],
      ["replace the folder. The mount stays on the old folder.", "Bạn đổi tên cả thư mục vì muốn cập nhật đồng loạt. Thật ra điểm gắn cũ vẫn giữ thư mục cũ."],
    ],
  },
  {
    kind: "manual",
    title: ["A private workspace", "Thư mục riêng cho tác vụ"],
    terms: ["UID", "bind mount"],
    story: ["A translator needs a container to write a file into `drafts`. Setup made this empty folder. The tool must run with UID and group 1002. Use native Linux without user remapping.", "Người dịch cần container ghi kết quả vào `drafts`. Script đã tạo thư mục trống này. Công cụ phải chạy với UID và nhóm 1002. Hãy dùng Linux trực tiếp, không đổi ánh xạ người dùng."],
    lab: "c73b",
    steps: [
      ["Use `dkp-c73b-prep` with `alpine:3.20` and label `dkp.lab=c73b` to mount `drafts` at `/out` and set its ownership to 1002:1002 and mode 700.", "Dùng `dkp-c73b-prep` với `alpine:3.20` và nhãn `dkp.lab=c73b` để gắn `drafts` vào `/out` rồi đổi chủ thư mục thành 1002:1002 và quyền 700."],
      ["Start `dkp-c73b-job` with the same image and label, `sleep 1d` and user 1002:1002. Mount `drafts` at `/out`.", "Chạy `dkp-c73b-job` cùng ảnh và nhãn, lệnh `sleep 1d`, người dùng 1002:1002. Gắn `drafts` tại `/out`."],
      ["Write `done` to `/out/result` and check its contents.", "Ghi `done` vào `/out/result` rồi kiểm tra nội dung."],
    ],
    hide: true,
    answer: [
      ["The owner can write with mode 700. The job runs with the matching UID and group.", "Chủ thư mục được ghi với quyền 700. Tác vụ chạy đúng UID và nhóm đó."],
      ["Changing the owner in the image would not affect the bind source. Running as root would bypass the test.", "Đổi chủ trong ảnh không tác động tới nguồn bind. Chạy bằng root sẽ bỏ qua phép thử quyền."],
      ["Use the same preparation container to return ownership to your account when done.", "Xong việc hãy dùng container chuẩn bị để trả quyền sở hữu về tài khoản của bạn."],
    ],
    hints: [
      ["Check id inside the job.", "Kiểm tra id trong tác vụ."],
      ["Use chown on the mount.", "Dùng chown trên điểm gắn."],
    ],
    mistakes: [
      ["use 777. Everyone can write.", "Bạn dùng 777 vì muốn hết lỗi quyền. Thật ra mọi người đều ghi được."],
      ["change the file owner. Creation needs directory access.", "Bạn chỉ đổi chủ tệp vì nghĩ thế là đủ. Thật ra tạo tệp cần quyền trên thư mục."],
    ],
  },
  {
    kind: "incident",
    title: ["A policy or a mount?", "Chính sách hay phép gắn?"],
    terms: ["SELinux"],
    story: ["A developer suspects SELinux after an export failed. She reads the mount flags before asking for a policy change.", "Lập trình viên nghi SELinux sau khi xuất tệp thất bại. Bạn ấy xem cờ gắn trước khi xin đổi chính sách."],
    show: "c73b#loi",
    ask: ["What must change to allow writes?", "Cần đổi gì để cho phép ghi?"],
    options: [
      ["Recreate with a writable mount", "Tạo lại với phép gắn cho ghi"],
      ["Add `:z` to the read-only mount", "Thêm `:z` vào phép gắn chỉ đọc"],
      ["Change the file owner to root", "Đổi chủ tệp thành root"],
      ["Give the directory mode 777", "Cho thư mục quyền 777"],
    ],
    answer: [
      ["`RW=false` prevents writing even for the owner. Recreate with a writable mount if the job needs it.", "`RW=false` chặn ghi kể cả với chủ tệp. Nếu tác vụ cần ghi thì tạo lại với phép gắn cho ghi."],
      ["`:z` deals with shared SELinux labels. Neither ownership nor mode removes a read-only mount.", "`:z` xử lý nhãn SELinux dùng chung. Đổi chủ hay quyền đều không bỏ được chế độ chỉ đọc."],
      ["Check `docker info` for SELinux before relabeling. Reserve `:Z` for private lab folders, away from system paths.", "Kiểm tra SELinux trong `docker info` trước khi đổi nhãn. Chỉ dùng `:Z` với thư mục riêng cho container, tránh đường dẫn hệ thống."],
    ],
    hints: [
      ["Read RW.", "Đọc RW."],
      ["Does mode change the mount?", "Quyền tệp có đổi phép gắn không?"],
    ],
    mistakes: [
      ["relabel first. Check the mount.", "Bạn đổi nhãn ngay vì gặp lỗi ghi. Thật ra cần kiểm chế độ gắn trước."],
      ["use root. The mount stays read-only.", "Bạn dùng root vì nghĩ root luôn ghi được. Thật ra điểm gắn vẫn chỉ đọc."],
    ],
  },
  {
    kind: "interview",
    title: ["A slow development build", "Dựng chậm trên máy cá nhân"],
    terms: ["volume"],
    ask: ["How did a volume help you speed up a project with many dependencies on Docker Desktop?", "Bạn dùng volume để tăng tốc dự án có nhiều thư viện trên Docker Desktop thế nào?"],
    follow: ["What happens after a library update?", "Sau khi cập nhật thư viện thì sao?"],
    followAnswer: ["I refresh the anonymous dependency volume with compose up -V and check the new package. I inspect old volumes separately.", "Em làm mới volume thư viện vô danh bằng compose up -V rồi kiểm tra gói mới. Em kiểm riêng các volume cũ."],
    rubric: [
      ["Keeps source editable", "Giữ mã nguồn dễ sửa"],
      ["Separates dependencies", "Tách thư viện"],
      ["Checks platform differences", "Kiểm tra khác biệt nền tảng"],
    ],
    answer: [
      ["I measured install time on a Mac and found many small writes across the VM boundary. I kept the source on a bind mount and added a separate anonymous volume at /app/node_modules. That nested mount also exposed the dependencies that the source folder had hidden. The cost was stale packages after a rebuild, so I added a refresh step to our guide. On Windows I kept the project inside WSL2 for file events. I measured again on Linux before recommending the same change there.", "Em đo thời gian cài thư viện trên Mac và thấy nhiều lượt ghi nhỏ qua ranh giới máy ảo. Em giữ mã nguồn trên bind mount rồi gắn thêm volume vô danh ở /app/node_modules. Phép gắn lồng này cũng trả lại các thư viện bị thư mục mã nguồn che. Điểm trừ là sau khi dựng lại ảnh, thư viện có thể vẫn cũ nên em ghi thêm bước làm mới vào hướng dẫn. Trên Windows em đặt dự án trong WSL2 để nhận sự kiện sửa tệp. Em đo lại riêng trên Linux."],
    ],
    hints: [
      ["Which folder has many files?", "Thư mục nào có nhiều tệp?"],
      ["What survives the rebuild?", "Thứ gì còn sau khi dựng lại?"],
    ],
    mistakes: [
      ["copy source into a volume. Editing gets harder.", "Bạn chép mã vào volume vì muốn tăng tốc. Thật ra trình sửa trên máy khó cập nhật trực tiếp."],
      ["measure once. Linux may differ.", "Bạn đo một máy vì nghĩ mọi hệ giống nhau. Thật ra Linux có thể cho kết quả khác."],
    ],
  },
]
