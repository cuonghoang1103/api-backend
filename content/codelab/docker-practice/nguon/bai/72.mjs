// 7.2
export default [
  {
    kind: "read",
    title: ["A path on a Mac", "Đường dẫn trên máy Mac"],
    terms: ["volume"],
    story: ["A technician opens a volume path in Finder and finds nothing. She checks the same volume on Docker Desktop before reporting a loss.", "Kỹ thuật viên mở đường dẫn của volume trong Finder nhưng không thấy gì. Bạn ấy kiểm tra lại bằng Docker Desktop trước khi báo mất dữ liệu."],
    show: "c72a#doc",
    ask: ["Where should she look?", "Bạn ấy nên tìm ở đâu?"],
    options: [
      ["In a container mounting it", "Trong container gắn volume"],
      ["In the current project folder", "Trong thư mục dự án hiện tại"],
      ["In the image layers", "Trong các tầng của ảnh"],
      ["On a remote backup server", "Trên máy chủ sao lưu từ xa"],
    ],
    answer: [
      ["`Mountpoint` belongs to the daemon. On Desktop it is inside the Linux VM. Mount by `Name` with `:ro`.", "`Mountpoint` thuộc máy chạy Docker. Trên Desktop đó là máy ảo Linux. Hãy gắn theo `Name` với `:ro`."],
      ["The project folder is unrelated. Image layers lack later writes. Local scope gives no remote copy.", "Thư mục dự án nằm riêng. Tầng ảnh thiếu các lượt ghi sau này. Phạm vi local không tạo bản sao từ xa."],
      ["On Linux the path may exist but require root access.", "Trên Linux đường dẫn có thể tồn tại nhưng cần quyền root."],
    ],
    hints: [
      ["Which system runs the daemon?", "Hệ thống nào chạy Docker?"],
      ["What does Scope tell you?", "Scope cho biết gì?"],
    ],
    mistakes: [
      ["You trust the path. It belongs to the VM.", "Bạn tìm trong Finder vì tin đường dẫn tuyệt đối. Thật ra đường dẫn thuộc máy ảo."],
      ["You try root on the Mac. The path is in the VM.", "Bạn dùng quyền root trên Mac vì nghĩ thiếu quyền. Thật ra bạn đang ở sai máy."],
    ],
  },
  {
    kind: "predict",
    title: ["The quiet queue", "Hàng đợi im lặng"],
    terms: ["volume"],
    story: ["A dispatcher stopped the only container using a named volume. The container still exists. She checks whether the volume has no links.", "Điều phối viên dừng container duy nhất dùng một volume có tên. Container vẫn còn. Bạn ấy kiểm tra xem volume đã hết liên kết chưa."],
    show: "docker volume ls -q --filter name=dkp-c72a-queue --filter dangling=true",
    after: "c72a#doan",
    ask: ["What matches?", "Lệnh tìm được gì?"],
    options: [
      ["Nothing", "Không có kết quả"],
      ["The queue name", "Tên hàng đợi"],
      ["The stopped container ID", "Mã container đã dừng"],
      ["The volume size", "Dung lượng volume"],
    ],
    answer: [
      ["A stopped container still counts as one link. The two filters must both match.", "Container đã dừng vẫn tính là một liên kết. Volume phải khớp cả hai bộ lọc."],
      ["The name alone matches. Volume listing returns volumes, and `-q` prints names only.", "Chỉ lọc tên thì mới thấy volume này. Lệnh liệt kê volume, còn `-q` chỉ in tên."],
      ["In `docker system df -v` look at LINKS and SIZE separately. Measuring size may take time.", "Trong `docker system df -v`, xem riêng LINKS và SIZE. Đo dung lượng có thể mất thời gian."],
    ],
    hints: [
      ["Does stopping remove a reference?", "Dừng có bỏ tham chiếu không?"],
      ["What does dangling mean?", "Dangling nghĩa là gì?"],
    ],
    mistakes: [
      ["count running containers only. Stopped ones count.", "Bạn đếm mỗi container đang chạy vì quen dùng ps. Thật ra container đã dừng vẫn giữ volume."],
      ["equate size with links. They measure different things.", "Bạn coi dung lượng là số liên kết vì thấy cả hai đều là số. Thật ra hai cột đo hai thứ riêng."],
    ],
  },
  {
    kind: "order",
    title: ["A forgotten box", "Chiếc hộp bỏ quên"],
    terms: ["volume"],
    story: ["A maintainer may delete `trial` only if it has no holders and contains just a test file. She must record its age and labels first, find all holders next and then inspect the contents. The current shift needs a record of the checks before deletion.", "Người bảo trì được phép xoá volume `trial` nếu nó không còn ai giữ và chỉ chứa một tệp thử. Bạn ấy phải ghi lại tuổi và nhãn trước, tìm người giữ rồi mới xem bên trong. Ca trực cần lưu các lần kiểm tra trước khi xoá."],
    ask: ["Order the checks and remove the volume only when both conditions hold.", "Xếp các bước kiểm tra và chỉ xoá sau khi đủ cả hai điều kiện."],
    steps: ["docker volume inspect trial -f '{{.CreatedAt}} {{json .Labels}}'", "docker ps -a --filter volume=trial", "docker run --rm -v trial:/d:ro alpine:3.20 ls -la /d", "docker volume rm trial"],
    answer: [
      ["The first two checks identify the object and its users. The temporary reader leaves before removal.", "Hai bước đầu xác định volume và người dùng. Container đọc tạm rời đi trước khi xoá."],
      ["A plain `ps` misses stopped holders. A name alone cannot prove that the data is disposable.", "Chỉ dùng `ps` sẽ bỏ sót container đã dừng. Tên gọi chưa đủ để kết luận dữ liệu có thể bỏ."],
      ["An unused volume may hold the only copy of a database. Stop if you see `PG_VERSION`. On Engine 29 the default volume cleanup targets unused anonymous volumes. The all option extends it to named ones.", "Volume chưa ai dùng có thể chứa bản duy nhất của cơ sở dữ liệu. Hãy dừng lại nếu thấy `PG_VERSION`. Trên Engine 29, lệnh dọn volume mặc định nhắm tới volume vô danh không còn liên kết. Tuỳ chọn all mở rộng phạm vi sang cả volume có tên."],
    ],
    hints: [
      ["Which command includes hidden files?", "Lệnh nào thấy cả tệp ẩn?"],
      ["Which check covers stopped containers?", "Bước nào tính cả container đã dừng?"],
    ],
    mistakes: [
      ["trust the name. It cannot prove the contents.", "Bạn chỉ xem tên vì thấy chữ trial. Thật ra tên không nói hết nội dung."],
      ["delete first. Removal is final.", "Bạn xoá trước khi xem vì muốn lấy lại chỗ trống. Thật ra thao tác xoá không hoàn tác được."],
    ],
  },
  {
    kind: "manual",
    title: ["A shelf for invoices", "Kệ chứa hoá đơn"],
    terms: ["volume"],
    story: ["An accountant needs a new volume for invoices. Another team filters by the label `team=books` to locate it later.", "Kế toán cần volume mới cho hoá đơn. Nhóm khác sẽ tìm nó theo nhãn `team=books`."],
    lab: "c72a",
    steps: [
      ["Create `dkp-c72a-books` with driver `local` and labels `team=books` and `dkp.lab=c72a`.", "Tạo `dkp-c72a-books` với driver `local` và hai nhãn `team=books`, `dkp.lab=c72a`."],
      ["List matching volumes by both labels and driver. Print name and driver.", "Lọc theo cả hai nhãn và driver. In tên và driver."],
      ["Save the matching name and driver separated by a space in `shelf.txt`.", "Ghi tên và driver cách nhau một dấu cách vào `shelf.txt`."],
    ],
    hide: true,
    answer: [
      ["`--label` adds metadata. `--filter` selects it later.", "`--label` gắn thông tin. `--filter` dùng thông tin đó để lọc."],
      ["The default driver works here. A name filter alone can match similar names.", "Driver mặc định dùng được ở đây. Chỉ lọc tên có thể lấy cả tên gần giống."],
      ["Use `--format` to keep a script independent of table headings. For an exact name, anchor the name filter at both ends with `^` and `$`.", "Dùng `--format` để script không phụ thuộc vào tiêu đề bảng. Nếu cần đúng một tên, hãy chặn hai đầu bộ lọc tên bằng `^` và `$`."],
    ],
    hints: [
      ["Repeat the label option.", "Hãy lặp tuỳ chọn nhãn."],
      ["Use Name and Driver.", "Dùng Name và Driver."],
    ],
    mistakes: [
      ["label the container. Labels are separate.", "Bạn gắn nhãn lên container vì nghĩ nhãn truyền sang volume. Thật ra mỗi tài nguyên có nhãn riêng."],
      ["save the whole table. Only two fields are needed.", "Bạn ghi cả bảng vì muốn đủ thông tin. Thật ra bên nhận chỉ cần hai trường."],
    ],
  },
  {
    kind: "manual",
    title: ["A reader at the dock", "Người đọc ở bến hàng"],
    terms: ["volume"],
    story: ["The dispatcher writes a manifest to `dkp-c72b-load`. A checker needs to see changes as they arrive without being able to edit them.", "Điều phối viên ghi danh sách hàng vào `dkp-c72b-load`. Người kiểm hàng cần thấy thay đổi ngay nhưng không được sửa."],
    lab: "c72b",
    steps: [
      ["Find the volume held by `dkp-c72b-writer` and read `/out/list`.", "Tìm volume của `dkp-c72b-writer` và đọc `/out/list`."],
      ["Start `dkp-c72b-reader` with `alpine:3.20 sleep 1d` and label `dkp.lab=c72b`. Mount the same volume read-only at `/in`.", "Chạy `dkp-c72b-reader` với `alpine:3.20 sleep 1d` và nhãn `dkp.lab=c72b`. Gắn cùng volume chỉ đọc vào `/in`."],
      ["Append `box2` through the writer and read both lines through the reader.", "Thêm dòng `box2` qua bên ghi rồi đọc cả hai dòng qua bên đọc."],
    ],
    hide: true,
    answer: [
      ["The two paths refer to the same storage. `RW` is false only for the reader.", "Hai đường dẫn trỏ tới cùng vùng lưu trữ. Chỉ bên đọc có `RW` bằng false."],
      ["A copy goes stale. A read-only mount still sees changes by the writer.", "Bản chép sẽ cũ đi. Bên gắn chỉ đọc vẫn thấy thay đổi do bên ghi tạo ra."],
      ["Use one writer unless the application handles concurrent edits.", "Chỉ nên có một bên ghi nếu ứng dụng chưa xử lý được sửa đồng thời."],
    ],
    hints: [
      ["Check the third field of -v.", "Xem trường thứ ba của -v."],
      ["Which side can append?", "Bên nào được ghi thêm?"],
    ],
    mistakes: [
      ["copy the list. Copies go stale.", "Bạn chép danh sách vì muốn có bản riêng. Thật ra bản sao không tự cập nhật."],
      ["make both read-only. The writer must update it.", "Bạn gắn cả hai chỉ đọc vì muốn bảo vệ dữ liệu. Thật ra bên ghi cần cập nhật."],
    ],
  },
  {
    kind: "incident",
    title: ["A locked toolbox", "Hộp dụng cụ bị giữ"],
    terms: ["volume"],
    story: ["A technician wants to remove an empty test volume. No running job uses it. He checks the failure and lists all references.", "Kỹ thuật viên muốn bỏ volume thử đã rỗng. Không có việc nào đang chạy dùng nó. Bạn ấy xem lỗi rồi liệt kê mọi tham chiếu."],
    show: "c72b#loi",
    ask: ["What blocks removal?", "Điều gì cản việc xoá?"],
    options: [
      ["A stopped job", "Tác vụ đã dừng"],
      ["The label on the volume", "Nhãn đã gắn trên volume"],
      ["The local driver", "Driver local"],
      ["The empty directory", "Thư mục rỗng"],
    ],
    answer: [
      ["The volume filter on `ps -a` shows the holder. Its state is exited.", "Bộ lọc volume trên `ps -a` cho thấy container giữ nó. Trạng thái là exited."],
      ["Labels and local storage allow removal. Empty data does not cancel a reference.", "Có nhãn hay dùng driver local vẫn xoá được. Dữ liệu rỗng không bỏ tham chiếu."],
      ["Confirm the stopped job is disposable before removing it.", "Hãy hỏi người phụ trách trước khi xoá việc đã dừng."],
    ],
    hints: [
      ["Read the status column.", "Đọc cột trạng thái."],
      ["Which command found a holder?", "Lệnh nào tìm ra bên giữ?"],
    ],
    mistakes: [
      ["restart Docker. The reference remains.", "Bạn khởi động lại Docker vì nghi bị kẹt. Thật ra tham chiếu vẫn còn."],
      ["remove labels. They identify the volume.", "Bạn bỏ nhãn vì nghĩ nhãn bảo vệ dữ liệu. Thật ra nhãn chỉ giúp nhận diện."],
    ],
  },
  {
    kind: "interview",
    title: ["A slow first mount", "Lần gắn đầu chậm"],
    terms: ["volume"],
    ask: ["A volume with NFS options was created instantly. Why might the first container hang before logging anything?", "Volume dùng NFS được tạo ngay. Vì sao container đầu tiên có thể treo trước khi ghi log?"],
    follow: ["Would a plain local volume help?", "Dùng volume local thông thường được không?"],
    followAnswer: ["Yes on one machine if we can give up shared storage and back it up separately.", "Được nếu chỉ dùng một máy, chấp nhận bỏ kho dùng chung và sao lưu riêng."],
    rubric: [
      ["Distinguishes creation from mounting", "Phân biệt tạo và gắn"],
      ["Checks the remote share", "Kiểm tra kho từ xa"],
      ["Tests safely", "Thử an toàn"],
    ],
    answer: [
      ["I once saw a report job wait before its first log line. I checked the volume options and found a network share. The local driver had stored the settings at creation. It only tried the mount when the job used it. I tested the same volume with a small reader and asked the storage team to check the export and address. A read-only test avoided changing the reports, but it could not prove that the job had permission to write new files.", "Em từng gặp tác vụ báo cáo chờ mãi trước dòng log đầu tiên. Em xem Options của volume thì thấy nhóm dùng kho NFS. Driver local chỉ lưu tuỳ chọn lúc tạo, đến khi tác vụ dùng mới thử gắn. Em thử bằng container nhỏ chỉ đọc rồi nhờ nhóm lưu trữ kiểm tra địa chỉ và thư mục chia sẻ. Cách đó tránh sửa báo cáo nhưng có điểm trừ là em chưa biết tác vụ có quyền ghi tệp mới hay không."],
    ],
    hints: [
      ["When does the mount happen?", "Khi nào việc gắn diễn ra?"],
      ["Look at Options.", "Xem Options."],
    ],
    mistakes: [
      ["edit the app. It may not have started.", "Bạn sửa mã báo cáo vì thấy nó im lặng. Thật ra chương trình có thể chưa chạy."],
      ["trust creation. The connection is untested.", "Bạn tin lệnh tạo vì thấy trả về tên. Thật ra kết nối chưa được thử."],
    ],
  },
]
