// 9.1
export default [
  {
    kind: "read",
    title: ["A short job", "Tác vụ chạy nhanh"],
    terms: ["Compose"],
    story: ["A developer started a reporting stack. The summary job disappeared from the usual list. She checks all services and the job log.", "Lập trình viên khởi động nhóm dịch vụ báo cáo. Tác vụ tổng hợp biến mất khỏi danh sách thường dùng. Bạn ấy xem tất cả dịch vụ và log của tác vụ đó."],
    show: "c91a#doc",
    ask: ["What happened to the job?", "Tác vụ đã gặp chuyện gì?"],
    options: [
      ["It finished successfully", "Nó đã hoàn tất thành công"],
      ["Compose never started it", "Compose chưa từng chạy nó"],
      ["It is still running in the background", "Nó vẫn chạy nền"],
      ["It crashed before printing anything", "Nó sập trước khi in gì"],
    ],
    answer: [
      ["`ps -a` shows the exit status and the log shows the final message.", "`ps -a` cho thấy mã thoát và log có thông báo cuối."],
      ["A running job would show up in the ordinary list. Its output and zero status rule out the other explanations.", "Tác vụ đang chạy sẽ hiện trong danh sách thường. Nội dung in ra và mã 0 loại trừ hai cách giải thích còn lại."],
      ["A successful start says little about what happens next.", "Lệnh khởi động thành công chưa nói được tiến trình sau đó ra sao."],
    ],
    hints: [
      ["Look for the exit code.", "Tìm mã thoát."],
      ["Compare the two lists.", "So hai danh sách."],
    ],
    mistakes: [
      ["You check ps alone. Completed jobs are hidden.", "Bạn chỉ xem ps vì muốn kiểm nhanh. Thật ra tác vụ đã thoát bị ẩn."],
      ["You rerun. The job may be complete.", "Bạn chạy lại ngay vì nghĩ tác vụ mất. Thật ra nó có thể đã làm xong."],
    ],
  },
  {
    kind: "predict",
    title: ["A project prefix", "Tiền tố dự án"],
    terms: ["Compose"],
    story: ["A team sets `name: dkp-c91a` in a Compose file with one service called `desk`. No custom name is set for the container. The lab also has a completed report job.", "Nhóm đặt `name: dkp-c91a` trong tệp Compose có dịch vụ `desk`. Không có tên container riêng hay tuỳ chọn ghi đè dự án. Lab còn có tác vụ báo cáo đã hoàn tất."],
    show: "docker compose up -d\ndocker compose ps --status running --format '{{.Name}}'",
    after: "c91a#doan",
    ask: ["What is the first container called?", "Container đầu tên gì?"],
    options: ["dkp-c91a-desk-1", "dkp-c91a_desk", "desk", "dkp-c91a-desk"],
    answer: [
      ["Compose uses project, service and replica number joined by hyphens.", "Compose ghép dự án, dịch vụ và số bản sao bằng dấu gạch ngang."],
      ["The underscore form is typical for networks and volumes. The service name alone is a DNS name. The last form lacks a number.", "Dạng gạch dưới thường dùng cho mạng và volume. Tên dịch vụ riêng là tên DNS. Dạng cuối thiếu số thứ tự."],
      ["Use the service name in application settings so scaling stays possible. Default volume and network names use an underscore between project and resource.", "Dùng tên dịch vụ trong cấu hình ứng dụng để có thể tăng số bản chạy. Tên mặc định của volume và mạng dùng dấu gạch dưới giữa dự án và tài nguyên."],
    ],
    hints: [
      ["Find the replica number.", "Tìm số thứ tự bản chạy."],
      ["Check the project name.", "Xem tên dự án."],
    ],
    mistakes: [
      ["You use folder name. Name is set.", "Bạn dùng tên thư mục vì quen mặc định. Thật ra đã có name."],
      ["You omit the number. Compose numbers replicas.", "Bạn bỏ số cuối vì chỉ chạy một bản. Thật ra Compose vẫn đánh số."],
    ],
  },
  {
    kind: "order",
    title: ["A one-off import", "Lượt nhập dùng một lần"],
    terms: ["Compose"],
    story: ["A project defines a service called `worker` with a shared data directory. The image includes the import command. An operator must validate the file, start the stack, import data in a fresh container and then inspect the running service.", "Dự án khai dịch vụ `worker` với thư mục dữ liệu chung. Lệnh nhập có sẵn trong ảnh. Người trực phải kiểm tra tệp, chạy hệ thống, nhập dữ liệu trong container mới rồi xem dịch vụ đang chạy."],
    ask: ["Order the operations for the import.", "Xếp các thao tác để bên đang chạy đọc được kết quả từ lượt nhập riêng."],
    steps: ["docker compose config -q", "docker compose up -d", "docker compose run --rm worker import-data", "docker compose exec worker cat /data/result"],
    answer: [
      ["`run --rm` creates a temporary worker. `exec` reads the result from the existing service.", "`run --rm` tạo tác vụ tạm. `exec` đọc kết quả từ dịch vụ đang chạy."],
      ["Using `exec` for both would run the import inside the live service. Reading first would miss the result.", "Dùng `exec` cả hai lần sẽ nhập trong dịch vụ đang chạy. Đọc trước sẽ thiếu kết quả."],
      ["A one-off run normally skips the service's published ports. When reviewing an active release, `logs --tail 50 -f` follows new lines after the last fifty.", "Lượt chạy một lần thường bỏ qua các cổng công bố của dịch vụ. Khi theo dõi bản phát hành, `logs --tail 50 -f` in 50 dòng cuối rồi chờ dòng mới."],
    ],
    hints: [
      ["Which command creates another container?", "Lệnh nào tạo thêm container?"],
      ["Where is the result shared?", "Kết quả được chia sẻ ở đâu?"],
    ],
    mistakes: [
      ["You exec before start. It needs a live container.", "Bạn dùng exec khi chưa chạy vì nghĩ nó tự tạo. Thật ra cần container đang chạy."],
      ["You write privately. The reader needs shared storage.", "Bạn ghi vào tầng riêng vì muốn tạm thời. Thật ra bên đọc cần volume chung."],
    ],
  },
  {
    kind: "manual",
    title: ["A second desk", "Bàn làm việc thứ hai"],
    terms: ["Compose"],
    story: ["A dispatcher has a Compose file with a catalog service. She needs a reader that can find the catalog by service name.", "Điều phối viên có tệp Compose chứa dịch vụ danh mục. Bạn ấy cần bên đọc tìm được danh mục theo tên dịch vụ."],
    lab: "c91a",
    steps: [
      ["Copy the `catalog` service block as `reader` in `compose.yaml`. Keep its image, labels, limits and command.", "Chép khối dịch vụ `catalog` thành `reader` trong `compose.yaml`. Giữ ảnh, nhãn, giới hạn và lệnh."],
      ["Validate the file and start the project in the background.", "Kiểm tra tệp và chạy dự án dưới nền."],
      ["List services and resolve `catalog` from `reader`.", "Liệt kê dịch vụ rồi tra tên `catalog` từ `reader`."],
    ],
    hide: true,
    answer: [
      ["Compose puts both services on the same default network. The service key is a network alias.", "Compose đưa cả hai dịch vụ vào mạng mặc định chung. Khoá dịch vụ là alias trên mạng."],
      ["A host lookup uses a different resolver. A second project would normally have its own network.", "Tra tên trên máy dùng bộ phân giải khác. Dự án thứ hai thường có mạng riêng."],
      ["Keep the project name fixed for repeatable runs.", "Giữ tên dự án cố định để các lượt chạy nhất quán."],
    ],
    hints: [
      ["Copy the indentation too.", "Chép cả cách thụt đầu dòng."],
      ["Use compose exec from the reader.", "Dùng compose exec từ bên đọc."],
    ],
    mistakes: [
      ["You copy networks. Both services need one network.", "Bạn chép cả khối networks vì muốn có mạng riêng. Thật ra hai dịch vụ cần chung mạng."],
      ["You use an IP. Service names are more stable.", "Bạn dùng IP vì thấy trong inspect. Thật ra tên dịch vụ ổn định hơn."],
    ],
  },
  {
    kind: "manual",
    title: ["A new container for the same ledger", "Container mới cho cùng sổ"],
    terms: ["Compose", "volume"],
    story: ["A clerk needs to replace a service while keeping its ledger. Setup started `book` with a named volume and wrote `open` to `/data/state`.", "Nhân viên cần thay dịch vụ mà vẫn giữ sổ. Script đã chạy `book` với volume có tên và ghi `open` vào `/data/state`."],
    lab: "c91b",
    steps: [
      ["Record the full container ID in `old.txt`.", "Ghi ID đầy đủ của container vào `old.txt`."],
      ["Recreate the service with Compose without deleting the volume.", "Tạo lại dịch vụ bằng Compose, giữ volume."],
      ["Read the state from the new container and append `closed` as a second line.", "Đọc trạng thái từ container mới rồi thêm dòng thứ hai `closed`."],
    ],
    hide: true,
    answer: [
      ["A forced recreation changes the ID but reuses named storage.", "Tạo lại bắt buộc làm đổi ID nhưng dùng lại vùng lưu trữ có tên."],
      ["Restart alone would keep the ID. Deleting storage would lose the opening record.", "Chỉ khởi động lại sẽ giữ ID. Xoá kho sẽ mất dòng mở sổ."],
      ["Compare the full ID rather than the reused container name.", "Hãy so ID đầy đủ vì tên container được dùng lại."],
    ],
    hints: [
      ["Use compose ps -q or inspect.", "Dùng compose ps -q hoặc inspect."],
      ["Check the first line before appending.", "Xem dòng đầu trước khi ghi thêm."],
    ],
    mistakes: [
      ["You restart. The ID stays.", "Bạn dùng restart vì muốn thay container. Thật ra ID vẫn cũ."],
      ["You overwrite. Preserve the first line.", "Bạn ghi đè vì muốn cập nhật. Thật ra cần giữ dòng đầu."],
    ],
  },
  {
    kind: "incident",
    title: ["The wrong project", "Nhầm dự án"],
    terms: ["Compose"],
    story: ["A team moved a Compose project to a differently named directory. Its data looks empty. The operator compares the effective names by explicitly selecting each project with `-p`.", "Nhóm chuyển dự án Compose sang thư mục tên khác. Dữ liệu trông như bị mất. Người trực so tên thực tế bằng cách chỉ định từng dự án với `-p`."],
    show: "c91b#loi",
    ask: ["Which repair reuses the original project?", "Cách nào dùng lại dự án gốc?"],
    options: [
      ["Set the original project name explicitly", "Đặt rõ tên dự án ban đầu"],
      ["Rename just the service", "Chỉ đổi tên dịch vụ"],
      ["Change the image tag", "Đổi tag ảnh"],
      ["Rebuild with cache disabled", "Dựng lại không dùng cache"],
    ],
    answer: [
      ["A different project name leads to another default volume name. Select the original project with `-p` or set `name` in the file.", "Tên dự án khác dẫn tới tên volume mặc định khác. Hãy chọn dự án ban đầu bằng `-p` hoặc đặt `name` trong tệp."],
      ["Changing a service or image does not restore the project identity. Rebuilding changes image content only.", "Đổi dịch vụ hay ảnh không khôi phục danh tính dự án. Dựng lại chỉ đổi nội dung ảnh."],
      ["Check the volume name and project label before removing any duplicate.", "Kiểm tra tên volume và nhãn dự án trước khi dọn bản trùng."],
    ],
    hints: [
      ["Compare the name lines.", "So các dòng name."],
      ["What sets the default project?", "Điều gì quyết định tên dự án mặc định?"],
    ],
    mistakes: [
      ["You remove the old project. It may hold the only copy.", "Bạn dọn dự án cũ vì nghĩ đã chuyển dữ liệu. Thật ra nó có thể giữ bản duy nhất."],
      ["You rename service. The prefix comes from the project.", "Bạn đổi tên dịch vụ vì thấy tên container khác. Thật ra tiền tố thuộc dự án."],
    ],
  },
  {
    kind: "interview",
    title: ["A safe teardown", "Dừng hệ thống an toàn"],
    terms: ["Compose"],
    ask: ["How do you update a Compose project without losing its data?", "Bạn cập nhật dự án Compose thế nào để giữ dữ liệu?"],
    follow: ["Do you add a version key to the file?", "Bạn có thêm khoá version vào tệp không?"],
    followAnswer: ["No. Modern Compose uses the current specification and treats the old key as obsolete.", "Không. Compose hiện dùng đặc tả hiện hành và coi khoá cũ là lỗi thời."],
    rubric: [
      ["Checks the project", "Kiểm dự án"],
      ["Updates changed services", "Cập nhật dịch vụ thay đổi"],
      ["Protects named volumes", "Bảo vệ volume có tên"],
    ],
    answer: [
      ["I checked the project name and volume mapping before updating a queue service. I ran compose config and then up with the build option for the locally built image. I checked the service list and logs after startup. Compose reused the named volume, so the pending jobs survived. The trade-off was that older data could need a schema change. I tested that change on a copy first. For a full teardown I used plain down because adding -v would remove project volumes.", "Em kiểm tra tên dự án và ánh xạ volume trước khi cập nhật dịch vụ hàng đợi. Em chạy compose config rồi dùng up với tuỳ chọn build cho ảnh dựng tại chỗ. Sau khi chạy em xem danh sách dịch vụ và log. Compose dùng lại volume có tên nên các việc đang chờ vẫn còn. Điểm trừ là dữ liệu cũ có thể cần đổi cấu trúc. Em thử thay đổi trên bản sao trước. Khi cần dừng cả hệ thống em dùng down vì thêm -v sẽ xoá volume của dự án."],
    ],
    hints: [
      ["Which resources survive down?", "Tài nguyên nào còn sau down?"],
      ["How do you verify the new service?", "Kiểm dịch vụ mới thế nào?"],
    ],
    mistakes: [
      ["You add -v. Data can disappear.", "Bạn thêm -v vì muốn dọn gọn. Thật ra dữ liệu dự án có thể mất."],
      ["You trust up. Check the process later.", "Bạn chỉ xem up vì thấy báo Started. Thật ra cần kiểm tiến trình sau đó."],
    ],
  },
]
