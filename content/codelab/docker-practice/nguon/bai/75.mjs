// 7.5
export default [
  {
    kind: "read",
    title: ["A hidden index", "Mục lục bị bỏ sót"],
    terms: ["volume"],
    story: ["An archivist needs a backup that includes `.index` and `list`. She compares two archives from the same volume mounted read-only at `/data`.", "Người lưu trữ cần bản sao có cả `.index` và `list`. Bạn ấy so hai bản nén từ cùng volume gắn chỉ đọc ở `/data`."],
    show: "c75a#doc",
    ask: ["Why does the second archive include more?", "Vì sao bản thứ hai có thêm tệp?"],
    options: [
      ["The dot includes hidden entries", "Dấu chấm lấy cả tệp ẩn"],
      ["Gzip adds a file index", "Gzip thêm mục lục tệp"],
      ["The source became writable", "Nguồn chuyển sang cho ghi"],
      ["The second run used another volume", "Lượt sau dùng volume khác"],
    ],
    answer: [
      ["The shell expands `*` without dot files. Archiving `.` includes the whole directory.", "Shell mở rộng `*` mà bỏ qua tệp bắt đầu bằng dấu chấm. Đóng gói `.` lấy cả thư mục."],
      ["Both commands use gzip and the same read-only source. Neither changes the volume.", "Hai lệnh cùng dùng gzip và nguồn chỉ đọc. Không lệnh nào sửa volume."],
      ["List archive members before sending a backup away.", "Hãy liệt kê thành phần bản nén trước khi gửi đi."],
    ],
    hints: [
      ["Compare the last argument.", "So đối số cuối."],
      ["Who expands the star?", "Ai mở rộng dấu sao?"],
    ],
    mistakes: [
      ["count visible files. The index is missing.", "Bạn chỉ đếm tệp thường vì thấy đủ số. Thật ra mục lục ẩn vẫn thiếu."],
      ["change compression. The shell omitted the file.", "Bạn đổi mức nén vì nghi gzip bỏ tệp. Thật ra shell đã loại tệp trước đó."],
    ],
  },
  {
    kind: "predict",
    title: ["A binary stream", "Luồng dữ liệu nhị phân"],
    terms: ["TTY"],
    story: ["A developer exports a record containing the byte for a line feed. The terminal has normal Linux output processing. Both commands write to separate files.", "Lập trình viên xuất bản ghi nhị phân có byte xuống dòng. Terminal dùng chế độ xử lý đầu ra thông thường trên Linux. Hai lệnh ghi vào hai tệp riêng."],
    show: "docker exec dkp-c75a-src cat /data/record > raw\ndocker exec -t dkp-c75a-src cat /data/record > tty",
    after: "c75a#doan",
    ask: ["Which copy can gain an extra byte?", "Bản nào có thể dài thêm một byte?"],
    options: ["tty", "raw", "Both", "Neither"],
    answer: [
      ["The TTY can turn LF into CRLF. That adds a byte inside binary data.", "TTY có thể đổi LF thành CRLF. Việc này thêm một byte vào dữ liệu nhị phân."],
      ["Raw output has no terminal conversion. Redirection alone does not translate either file.", "Luồng thô không qua xử lý terminal. Chuyển hướng tự nó không dịch nội dung tệp nào."],
      ["Avoid `-t` for binary dumps even if the command exits successfully.", "Tránh `-t` khi xuất bản nhị phân dù lệnh báo thành công."],
    ],
    hints: [
      ["Which option allocates a terminal?", "Tuỳ chọn nào cấp terminal?"],
      ["Count CR and LF separately.", "Đếm riêng CR và LF."],
    ],
    mistakes: [
      ["use -it. Terminals can change bytes.", "Bạn dùng -it vì quen vào shell. Thật ra terminal có thể đổi byte."],
      ["check exit only. The copy may be corrupt.", "Bạn chỉ kiểm mã thoát vì thấy lệnh thành công. Thật ra bản sao vẫn có thể hỏng."],
    ],
  },
  {
    kind: "order",
    title: ["A direct transfer", "Chuyển thẳng giữa hai kho"],
    terms: ["volume"],
    story: ["A team has no space for a temporary archive. The only writer `feed` writes to volume `source`, and `clone` does not exist. Stop writes before creating the destination.", "Nhóm thiếu chỗ chứa bản nén tạm. Bên ghi duy nhất `feed` đang ghi vào volume `source` và đích `clone` chưa có. Hãy dừng ghi trước khi tạo đích."],
    ask: ["Order the direct transfer of the entire directory tree and the final file count.", "Xếp lệnh chuyển thẳng cả cây thư mục rồi đếm số tệp ở đích để đối chiếu với nguồn."],
    steps: ["docker stop feed", "docker volume create clone", "docker run --rm -v source:/s:ro alpine:3.20 tar -C /s -cf - . | docker run --rm -i -v clone:/d alpine:3.20 tar -C /d -xf -", "docker run --rm -v clone:/d:ro alpine:3.20 find /d -type f | wc -l"],
    answer: [
      ["The pipe sends the archive directly to the extractor. `-i` keeps its input open.", "Ống dẫn chuyển bản nén thẳng tới bên giải nén. `-i` giữ đầu vào mở."],
      ["Copying during writes risks an inconsistent snapshot. Counting before extraction measures an empty destination.", "Chép khi đang ghi có thể lấy dữ liệu thiếu nhất quán. Đếm trước khi giải nén chỉ đo đích trống."],
      ["Compare checksums too and retain the source until the new copy is verified. For a remote transfer, SSH can carry the same stream between the two helpers.", "Hãy so thêm mã kiểm và giữ nguồn đến khi xác minh bản mới. Khi chuyển sang máy khác, SSH có thể chở cùng luồng dữ liệu giữa hai container phụ."],
    ],
    hints: [
      ["Which command reads from stdin?", "Lệnh nào đọc từ đầu vào chuẩn?"],
      ["When is the source stable?", "Khi nào nguồn ổn định?"],
    ],
    mistakes: [
      ["add -t. The stream may break.", "Bạn thêm -t vì quen chạy tương tác. Thật ra luồng tar có thể hỏng."],
      ["delete after counting. Content may differ.", "Bạn xoá nguồn sau khi đếm vì thấy đủ tệp. Thật ra nội dung vẫn có thể sai."],
    ],
  },
  {
    kind: "manual",
    title: ["The night archive", "Bản nén cuối ngày"],
    terms: ["volume"],
    story: ["A clerk closed the day's orders. Setup left a stable volume `dkp-c75a-orders` and an empty folder `out` for the backup.", "Nhân viên đã chốt đơn trong ngày. Script chuẩn bị volume ổn định `dkp-c75a-orders` và thư mục trống `out` để sao lưu."],
    lab: "c75a",
    steps: [
      ["Start `dkp-c75a-pack` with `alpine:3.20 sleep 1d` and label `dkp.lab=c75a`. Mount the volume at `/from` read-only and `out` at `/to`.", "Chạy `dkp-c75a-pack` với `alpine:3.20 sleep 1d` và nhãn `dkp.lab=c75a`. Gắn volume chỉ đọc tại `/from` và `out` tại `/to`."],
      ["Create `/to/day.tgz` from the contents of `/from` including hidden files. Keep the container running.", "Tạo `/to/day.tgz` từ nội dung `/from`, lấy cả tệp ẩn. Giữ container chạy."],
      ["List the archive on the container and check the host file.", "Liệt kê bản nén trong container rồi kiểm tra tệp trên máy."],
    ],
    hide: true,
    answer: [
      ["`tar -C` changes the starting directory. The archive contains relative names.", "`tar -C` đổi thư mục bắt đầu. Bản nén chứa tên tương đối."],
      ["Archiving `/from` directly adds a directory level. A writable source risks accidental changes.", "Đóng gói trực tiếp `/from` sẽ thêm một tầng thư mục. Nguồn cho ghi dễ bị sửa nhầm."],
      ["Use a separate output folder so the archive cannot include itself.", "Dùng thư mục đích riêng để bản nén không tự chứa chính nó."],
    ],
    hints: [
      ["Use gzip with tar.", "Dùng gzip với tar."],
      ["Check where the archive lands.", "Xem bản nén rơi vào đâu."],
    ],
    mistakes: [
      ["write to /from. It is read-only.", "Bạn ghi vào /from vì muốn đặt cạnh dữ liệu. Thật ra nguồn chỉ đọc."],
      ["skip -C. Paths will differ.", "Bạn bỏ -C vì nghĩ tar tự đổi thư mục. Thật ra tên bên trong sẽ khác."],
    ],
  },
  {
    kind: "manual",
    title: ["A restore drill", "Diễn tập khôi phục"],
    terms: ["volume"],
    story: ["A librarian has `stock.tgz` and the original volume `dkp-c75b-old`. She needs to prove that the archive restores both records before moving the collection. Both records have ordinary file names at the root.", "Thủ thư có `stock.tgz` và volume gốc `dkp-c75b-old`. Bạn ấy cần chứng minh bản nén khôi phục đủ hai bản ghi trước khi chuyển kho. Cả hai bản ghi là tệp thường ở thư mục gốc."],
    lab: "c75b",
    steps: [
      ["Create `dkp-c75b-new` with label `dkp.lab=c75b`. Use `dkp-c75b-unpack` with that label and `alpine:3.20` to mount the current folder read-only at `/src` and extract the archive into the new volume.", "Tạo `dkp-c75b-new` với nhãn `dkp.lab=c75b`. Dùng `dkp-c75b-unpack` cùng nhãn và `alpine:3.20` để gắn thư mục hiện tại chỉ đọc tại `/src` rồi giải nén vào volume mới."],
      ["Use `dkp-c75b-audit` with the same label and image to mount both volumes read-only at `/old` and `/new`. Compare file counts and SHA-256 hashes.", "Dùng `dkp-c75b-audit` cùng nhãn và ảnh để gắn cả hai volume chỉ đọc tại `/old` và `/new`. So số tệp và mã SHA-256."],
      ["Save the sorted output of `sha256sum ./*` from the restored root to `hashes.txt`. Use `LC_ALL=C` for sorting and keep both volumes.", "Ghi kết quả `sha256sum ./*` từ gốc bản khôi phục vào `hashes.txt` sau khi sắp xếp với `LC_ALL=C`. Giữ cả hai volume."],
    ],
    hide: true,
    answer: [
      ["Extraction into a fresh volume protects the original. Hashes compare bytes by name.", "Giải nén sang volume mới bảo vệ bản gốc. Mã kiểm giúp đối chiếu từng tệp theo tên."],
      ["A count misses changed bytes. Disk usage can differ across file systems.", "Đếm tệp bỏ sót thay đổi nội dung. Dung lượng chiếm trên đĩa có thể khác giữa các hệ thống tệp."],
      ["Keep the source through a real application test.", "Hãy giữ nguồn đến khi thử bằng ứng dụng thật."],
    ],
    hints: [
      ["Check the archive path inside the helper.", "Xem đường dẫn bản nén trong container phụ."],
      ["Use the same relative names.", "Dùng cùng tên tương đối."],
    ],
    mistakes: [
      ["overwrite. The source may be lost.", "Bạn giải nén đè vì muốn tiết kiệm chỗ. Thật ra có thể mất bản gốc."],
      ["compare du. Disk blocks do not prove content.", "Bạn so du vì muốn kiểm nhanh. Thật ra số khối đĩa không chứng minh nội dung."],
    ],
  },
  {
    kind: "incident",
    title: ["An empty export", "Lượt xuất rỗng"],
    terms: ["exit code"],
    story: ["An operator sends output from a failed export through gzip. The last command worked, so the script reports success. She needs to protect yesterday’s file.", "Người trực đưa đầu ra của lượt xuất lỗi qua gzip. Script báo thành công vì lệnh cuối chạy được. Bạn ấy cần bảo vệ bản hôm qua."],
    show: "c75b#loi",
    ask: ["Which change handles the exit code correctly?", "Cách nào xử lý đúng mã thoát?"],
    options: [
      ["Use pipefail and rename only on success", "Dùng pipefail và chỉ đổi tên khi thành công"],
      ["Check that gzip produced a nonempty file", "Kiểm tra gzip tạo tệp khác rỗng"],
      ["Use set -e alone and write to the final path", "Chỉ dùng set -e rồi ghi vào đường dẫn cuối"],
      ["Print the exit code after the rename", "In mã thoát sau khi đổi tên"],
    ],
    answer: [
      ["With `pipefail` the pipeline reports the failed export. Write to a `.part` file and use `&& mv` after it.", "Với `pipefail`, cả ống dẫn báo lỗi xuất. Ghi vào `.part` rồi dùng `&& mv` sau đó."],
      ["Gzip can compress empty input. `set -e` alone sees the last status here. A later rename masks the export status.", "Gzip nén được cả đầu vào rỗng. Chỉ dùng `set -e` thì ở đây shell thấy mã cuối. Đổi tên sau đó che mã của lượt xuất."],
      ["Schedule restore drills and store a copy elsewhere. A nightly Bash job can use `set -Eeuo pipefail` so that a failed export stops the script.", "Hãy lên lịch khôi phục thử và giữ thêm một bản ở nơi khác. Tác vụ Bash ban đêm có thể dùng `set -Eeuo pipefail` để dừng script khi xuất lỗi."],
    ],
    hints: [
      ["Which status does Bash use by default?", "Bash mặc định lấy mã nào?"],
      ["When is the old file replaced?", "Bản cũ bị thay khi nào?"],
    ],
    mistakes: [
      ["write directly. The shell opens the file first.", "Bạn ghi thẳng vào bản cũ vì muốn gọn. Thật ra shell mở tệp trước khi chạy lệnh."],
      ["trust size. Gzip has a header.", "Bạn tin kích thước vì thấy có dữ liệu. Thật ra gzip vẫn có phần đầu tệp."],
    ],
  },
  {
    kind: "interview",
    title: ["A database upgrade", "Nâng phiên bản cơ sở dữ liệu"],
    terms: ["volume"],
    ask: ["Would you copy the volume or use a dump to move a live PostgreSQL database to a newer major version on another CPU?", "Bạn chép volume hay dùng bản xuất để chuyển PostgreSQL đang chạy sang phiên bản chính mới hơn trên CPU khác?"],
    follow: ["Can you use a cold archive instead?", "Dùng bản nén khi đã dừng được không?"],
    followAnswer: ["I would only consider it for a compatible system with the same major version and a clean shutdown.", "Em chỉ cân nhắc khi hệ thống tương thích, cùng phiên bản chính và cơ sở dữ liệu đã dừng sạch."],
    rubric: [
      ["Picks a logical dump", "Chọn bản xuất logic"],
      ["Checks versions", "Kiểm tra phiên bản"],
      ["Verifies restored data", "Xác minh dữ liệu khôi phục"],
    ],
    answer: [
      ["I moved an order database with pg_dump and restored it into a fresh database on the target. I checked tool versions and extensions first. The dump gave me a consistent view while the service ran. Rebuilding indexes took time, so I measured a trial restore and planned a final pause for writes to avoid missing later orders. I compared row counts and totals from the same point in time. I kept the source until the new service passed a real order test.", "Em từng chuyển cơ sở dữ liệu đơn hàng bằng pg_dump rồi khôi phục vào cơ sở dữ liệu mới trên máy đích. Em kiểm trước phiên bản công cụ và các phần mở rộng. Bản xuất cho em dữ liệu nhất quán trong lúc dịch vụ chạy. Điểm trừ là dựng lại chỉ mục mất thời gian nên em đo một lượt khôi phục thử và lên lịch dừng ghi lần cuối để khỏi thiếu đơn mới. Em so số dòng và tổng tiền ở cùng thời điểm, giữ nguồn đến khi thử đặt hàng thành công."],
    ],
    hints: [
      ["What changes across major versions?", "Điều gì thay đổi giữa các phiên bản chính?"],
      ["How do you handle later writes?", "Bạn xử lý lượt ghi sau đó thế nào?"],
    ],
    mistakes: [
      ["copy live files. They may disagree.", "Bạn chép dữ liệu sống vì muốn tránh dừng. Thật ra các tệp có thể lệch nhau."],
      ["test connection only. Data may be missing.", "Bạn chỉ thử mở kết nối vì thấy máy trả lời. Thật ra dữ liệu có thể thiếu."],
    ],
  },
]
