// 7.1
export default [
  {
    kind: "read",
    title: ["A missing price list", "Bảng giá nằm ở đâu"],
    terms: ["volume", "bind mount"],
    story: ["A clerk put a price list in the local folder `dkp-c71a-rates`. The app sees an empty folder at `/rates`. The clerk checks the mount before replacing the app.", "Nhân viên kho đặt bảng giá trong thư mục `dkp-c71a-rates` trên máy. Ứng dụng lại thấy `/rates` trống. Bạn ấy kiểm tra phép gắn trước khi thay container."],
    show: "c71a#doc",
    ask: ["What did Docker use?", "Docker đã lấy gì làm nguồn?"],
    options: [
      ["A named volume", "Một volume có tên"],
      ["A bind mount of the local folder", "Thư mục trên máy qua bind mount"],
      ["The writable layer", "Tầng ghi của container"],
      ["A temporary folder in RAM", "Thư mục tạm trong RAM"],
    ],
    answer: [
      ["Read `Type` and `Name`. The left side has no slash, so Docker treats it as a volume name.", "Nhìn `Type` và `Name`. Vế trái thiếu dấu gạch chéo nên Docker hiểu đó là tên volume."],
      ["A bind needs a path like `./dkp-c71a-rates`. A mount covers the writable layer here. RAM would show `tmpfs`.", "Muốn gắn thư mục thì dùng đường dẫn như `./dkp-c71a-rates`. Phép gắn che tầng ghi ở đây. Nếu dùng RAM thì kiểu sẽ là `tmpfs`."],
      ["Use `--mount type=bind,src=\"$PWD/dkp-c71a-rates\",dst=/rates` to make the choice clear.", "Khi bàn giao lệnh cho ca sau, hãy ghi rõ `--mount type=bind,src=\"$PWD/dkp-c71a-rates\",dst=/rates`."],
    ],
    hints: [
      ["Look to the left of the colon.", "Nhìn sang trái dấu hai chấm."],
      ["Which field tells you the kind?", "Trường nào cho biết kiểu gắn?"],
    ],
    mistakes: [
      ["You check the spelling only. The form matters.", "Bạn chỉ so chính tả vì tên trùng khớp. Thật ra cách viết đường dẫn mới quyết định kiểu gắn."],
      ["You copy the list into the image. The mount hides it.", "Bạn chép bảng giá vào ảnh vì muốn có sẵn. Thật ra phép gắn vẫn che bảng giá."],
    ],
  },
  {
    kind: "predict",
    title: ["The old welcome page", "Trang chào cũ"],
    terms: ["volume"],
    story: ["A designer mounted an empty volume over the nginx page directory. She changed the page in the volume to say June. She now starts another copy with the same volume.", "Người thiết kế gắn volume rỗng vào thư mục trang web của ảnh nginx. Sau đó bạn ấy sửa trang trong volume thành chữ June. Bạn ấy chạy lượt mới với cùng volume."],
    show: "docker run --rm --label dkp.lab=c71a --name dkp-c71a-read -v dkp-c71a-page:/usr/share/nginx/html nginx:1.27-alpine cat /usr/share/nginx/html/index.html",
    after: "c71a#doan",
    ask: ["What appears?", "Lệnh in gì?"],
    options: [
      ["June", "Chữ June"],
      ["The default page", "Trang mặc định"],
      ["An empty file", "Tệp rỗng"],
      ["A missing file error", "Lỗi thiếu tệp"],
    ],
    answer: [
      ["Docker copies from the image when the volume is empty. Here it already has the June page. An empty volume also inherits the target directory’s ownership and mode.", "Docker chép từ ảnh khi volume rỗng. Lần này volume đã có trang ghi June. Volume rỗng còn nhận chủ sở hữu và quyền của thư mục đích."],
      ["The default page stays hidden. The mount neither clears the file nor removes it.", "Trang mặc định bị che. Phép gắn không làm rỗng hay xoá tệp June."],
      ["Keep changing pages in the image if you want every release to update them. Leave that path free of mounts.", "Nếu muốn mỗi bản phát hành cập nhật giao diện, hãy để trang trong ảnh và tránh gắn đè đường dẫn đó."],
    ],
    hints: [
      ["Who wrote to the volume last?", "Ai ghi vào volume gần đây nhất?"],
      ["Check the rule for an empty volume.", "Xem điều kiện để Docker chép dữ liệu."],
    ],
    mistakes: [
      ["You expect a fresh copy at every run. The volume wins.", "Bạn đợi bản mới vì vừa tạo container. Thật ra volume đã có nội dung nên Docker bỏ qua bước chép."],
      ["You delete the image to clean the page. The volume is separate.", "Bạn xoá ảnh vì muốn dọn trang cũ. Thật ra volume nằm riêng."],
    ],
  },
  {
    kind: "order",
    title: ["The ticket number", "Số phiếu cuối ca"],
    terms: ["volume"],
    story: ["A cashier needs to read the last number after the shift container is gone. The volume `counter` and the container `shift` do not exist yet. The team requires an explicit volume creation before the first run. The next shift must prove it can read the number without relying on the old container.", "Thu ngân cần đọc lại số phiếu cuối sau khi xoá container của ca. Volume `counter` và container `shift` chưa có. Nhóm yêu cầu tạo volume riêng trước khi chạy. Ca sau phải chứng minh vẫn đọc được số phiếu mà không cần container cũ."],
    ask: ["Order the commands to write, remove the shift container and verify the number.", "Xếp lệnh ghi phiếu, xoá container của ca rồi kiểm tra lại số phiếu bằng container mới."],
    steps: ["docker volume create counter", "docker run --name shift -v counter:/out alpine:3.20 sh -c 'echo 42 > /out/last'", "docker rm shift", "docker run --rm -v counter:/in:ro alpine:3.20 cat /in/last"],
    answer: [
      ["The first run writes `/out/last` to `counter`. After removal the reader sees it as `/in/last`.", "Lượt đầu ghi `/out/last` vào `counter`. Sau khi xoá container, bên đọc thấy tệp ở `/in/last`."],
      ["Reading first would miss the file. A bare `-v /out` would create an anonymous volume with a generated name.", "Đọc trước thì chưa có tệp. Chỉ ghi `-v /out` thì Docker tạo volume vô danh với tên tự sinh."],
      ["Record the name before deleting the only container that points to an anonymous volume. Removing a container with `rm -v` removes its anonymous volumes when unused and keeps named ones.", "Nếu gặp volume vô danh, hãy ghi lại tên trước khi xoá container duy nhất đang dùng nó. Khi xoá container bằng `rm -v`, Docker dọn volume vô danh không còn ai dùng và giữ volume có tên."],
    ],
    hints: [
      ["Which command creates the number?", "Lệnh nào sinh ra số phiếu?"],
      ["Find the read-only mount.", "Tìm phép gắn chỉ đọc."],
    ],
    mistakes: [
      ["You use the same path twice to share it. The source matters.", "Bạn dùng cùng đường dẫn vì muốn chia sẻ tệp. Thật ra hai bên cần chung nguồn."],
      ["You use an anonymous volume with --rm. It goes away too.", "Bạn dùng volume vô danh với `--rm` vì muốn dọn container. Thật ra volume đó cũng bị xoá."],
    ],
  },
  {
    kind: "manual",
    title: ["A stamp for the next shift", "Con dấu bàn giao"],
    terms: ["volume"],
    story: ["The print room saves a stamp and a temporary note in the same container. The next shift needs just the stamp. Setup made `dkp-c71a-seal` with a named volume at `/box`.", "Phòng in lưu con dấu và ghi chú tạm trong cùng container. Ca sau chỉ cần con dấu. Script đã tạo `dkp-c71a-seal` với volume có tên ở `/box`."],
    lab: "c71a",
    steps: [
      ["Inspect the mount and read `/box/stamp` and `/note`.", "Xem phép gắn rồi đọc `/box/stamp` và `/note`."],
      ["Remove the old container. Keep the volume.", "Xoá container cũ, giữ volume."],
      ["Start `dkp-c71a-next` from `alpine:3.20` with `sleep 1d` and label `dkp.lab=c71a`. Mount the same volume at `/desk` and read the stamp there.", "Chạy `dkp-c71a-next` từ `alpine:3.20` với `sleep 1d` và nhãn `dkp.lab=c71a`. Gắn lại volume ở `/desk` rồi đọc con dấu."],
    ],
    hide: true,
    answer: [
      ["The mount name identifies the storage. The path can change between shifts.", "Tên trong phép gắn chỉ đúng vùng lưu trữ. Mỗi ca có thể chọn đường dẫn riêng."],
      ["The note lives in the writable layer. A restart would keep it, so remove the first container to test the handover.", "Ghi chú nằm ở tầng ghi. Khởi động lại vẫn giữ ghi chú nên cần xoá container đầu để thử bàn giao."],
      ["Use a second reader to check a release before you retire the old app.", "Khi phát hành thật, hãy thử đọc bằng container thứ hai trước khi bỏ bản cũ."],
    ],
    hints: [
      ["Check the Name field under Mounts.", "Xem trường Name trong Mounts."],
      ["Where is the note outside the mount?", "Ghi chú nằm ở đâu so với điểm gắn?"],
    ],
    mistakes: [
      ["You copy both files to be safe. The stamp already lives outside.", "Bạn chép cả hai tệp vì sợ mất. Thật ra con dấu đã nằm ngoài container."],
      ["You reuse the old destination. The new reader needs /desk.", "Bạn giữ đích cũ vì nghĩ volume nhớ đường dẫn. Thật ra bên đọc cần `/desk`."],
    ],
  },
  {
    kind: "manual",
    title: ["A clean export folder", "Thư mục xuất bản sạch"],
    terms: ["volume"],
    story: ["An editor wants an empty space at the nginx page path for a new site. The image comes with sample pages. Setup created the empty volume `dkp-c71b-site`.", "Biên tập viên cần chỗ trống ngay tại thư mục trang của nginx để làm trang mới. Ảnh có sẵn trang mẫu. Script đã tạo volume rỗng `dkp-c71b-site`."],
    lab: "c71b",
    steps: [
      ["Inspect the original page in the image with a temporary container named `dkp-c71b-base` and label `dkp.lab=c71b`.", "Dùng container tạm `dkp-c71b-base` có nhãn `dkp.lab=c71b` để xem trang gốc trong ảnh."],
      ["Run `dkp-c71b-web` with the same label, `nginx:1.27-alpine` and `sleep 1d`. Mount the volume at `/usr/share/nginx/html` without copying the image files.", "Chạy `dkp-c71b-web` cùng nhãn, dùng `nginx:1.27-alpine` và `sleep 1d`. Gắn volume tại `/usr/share/nginx/html`, tắt chép tệp từ ảnh."],
      ["Check that the folder is empty and write just `draft.txt` with the line `spring`.", "Kiểm tra thư mục trống rồi ghi duy nhất tệp `draft.txt` chứa dòng `spring`."],
    ],
    hide: true,
    answer: [
      ["`volume-nocopy` skips the usual copy when Docker mounts an empty volume.", "`volume-nocopy` tắt bước chép mặc định khi Docker gắn volume rỗng."],
      ["A plain volume would include sample files. An empty host folder would hide them too but the editor wants Docker storage.", "Gắn volume bình thường sẽ lấy cả tệp mẫu. Thư mục máy rỗng cũng che được chúng nhưng biên tập viên cần kho Docker quản lý."],
      ["Use `ls -A` to include hidden files when checking a handover.", "Khi nhận bàn giao, dùng `ls -A` để thấy cả tệp ẩn."],
    ],
    hints: [
      ["Look for a volume option in --mount.", "Tìm tuỳ chọn dành cho volume trong --mount."],
      ["Check the folder before writing.", "Kiểm thư mục trước khi ghi."],
    ],
    mistakes: [
      ["You use ro to stop copying. It blocks your write.", "Bạn thêm `ro` vì muốn ngăn chép. Thật ra nó chặn cả lượt ghi của bạn."],
      ["You remove just index.html. Other files may remain.", "Bạn xoá riêng `index.html` vì thấy trang mẫu đó. Thật ra có thể còn tệp khác."],
    ],
  },
  {
    kind: "incident",
    title: ["A folder called tax.ini", "Thư mục tên tax.ini"],
    terms: ["bind mount"],
    story: ["A billing tool expects a file at `/tax.ini`. The operator typed the wrong local path and checked its type after the run. The real file is `tax.conf` in the current folder.", "Công cụ tính tiền cần tệp `/tax.ini`. Người trực gõ nhầm đường dẫn trên máy rồi kiểm tra kiểu của nó sau khi chạy. Tệp thật là `tax.conf` trong thư mục hiện tại."],
    show: "c71b#loi",
    ask: ["Which option uses the real file and fails on a missing path?", "Tuỳ chọn nào dùng đúng tệp và báo lỗi nếu thiếu đường dẫn?"],
    options: ["--mount type=bind,src=\"$PWD/tax.conf\",dst=/tax.ini", "-v \"$PWD/tax.conf:/tax.ini:ro\"", "--mount type=bind,src=\"$PWD/tax.ini\",dst=/tax.ini", "--mount type=volume,src=tax.conf,dst=/tax.ini"],
    answer: [
      ["The directory test succeeds because `-v` created a directory for the missing source. The bind form of `--mount` checks existence by default.", "Phép thử thư mục thành công vì `-v` đã tạo thư mục ở nguồn còn thiếu. Dạng bind của `--mount` mặc định kiểm tra nguồn có tồn tại."],
      ["The short form may create another folder. The second bind uses the wrong file. A volume name does not point to a local file.", "Dạng ngắn có thể tạo thêm thư mục. Lệnh bind còn lại lấy nhầm nguồn. Tên volume không trỏ tới tệp trên máy."],
      ["Check the source type before starting a service that silently falls back to defaults.", "Với dịch vụ âm thầm dùng cấu hình mặc định khi đọc lỗi, hãy kiểm tra kiểu của nguồn trước khi chạy."],
    ],
    hints: [
      ["Which name is on the host?", "Tên nào nằm trên máy?"],
      ["Compare the two ways to mount a missing path.", "So hai cách gắn khi thiếu đường dẫn."],
    ],
    mistakes: [
      ["You edit the target name to match. The program expects tax.ini.", "Bạn sửa tên đích cho giống nguồn vì thấy khác nhau. Thật ra ứng dụng đòi `tax.ini`."],
      ["You add a slash to the target. The source is still a folder.", "Bạn thêm dấu gạch vào đích vì nghi sai cú pháp. Thật ra nguồn vẫn là thư mục."],
    ],
  },
  {
    kind: "interview",
    title: ["Three kinds of files", "Ba loại tệp"],
    terms: ["volume", "tmpfs"],
    ask: ["How would you use a volume, a bind mount and tmpfs for uploads, live templates and temporary previews?", "Bạn dùng volume, bind mount và tmpfs thế nào cho ảnh tải lên, mẫu đang chỉnh và bản xem thử tạm?"],
    follow: ["What if the machine dies?", "Nếu máy hỏng thì sao?"],
    followAnswer: ["I need a copy off the machine and a restore test. A local volume stays on that machine.", "Em cần bản sao ở máy khác và một lần khôi phục thử. Volume local chỉ nằm trên máy đó."],
    rubric: [
      ["Keeps uploads across replacement", "Giữ ảnh khi thay container"],
      ["Makes edits visible", "Cho thấy thay đổi khi sửa mẫu"],
      ["Bounds temporary memory", "Giới hạn bộ nhớ tạm"],
    ],
    answer: [
      ["I worked on a photo tool where each release replaced the web container. I put uploads on a named volume and checked that a new container could read a sample. For local work I mounted the template folder from my laptop so the designer could edit it directly. I used a small tmpfs for preview files because the tool could make them again. The cost was memory: a large batch could fill the folder, so I set a size limit and made the app report a failed preview.", "Em từng làm công cụ xử lý ảnh, mỗi lần phát hành đều thay container web. Em đặt ảnh tải lên trong volume có tên rồi thử đọc một ảnh bằng container mới. Khi làm trên máy cá nhân, em gắn thư mục mẫu từ máy để người thiết kế sửa trực tiếp. Bản xem thử có thể tạo lại nên em để trong tmpfs. Cách này tốn RAM, một đợt xử lý lớn có thể làm đầy thư mục. Em đặt giới hạn dung lượng và cho ứng dụng báo lỗi khi tạo bản xem thử thất bại."],
    ],
    hints: [
      ["Think about the lifetime of each file.", "Xét tuổi thọ từng loại tệp."],
      ["Which data needs an editor on the host?", "Loại nào cần sửa trực tiếp trên máy?"],
    ],
    mistakes: [
      ["You use RAM for every file. Uploads must survive.", "Bạn dùng RAM cho hết vì muốn nhanh. Thật ra ảnh tải lên phải tồn tại lâu dài."],
      ["You put templates on a volume for easy edits. The editor uses the host folder.", "Bạn đặt mẫu trong volume vì muốn sửa nhanh. Thật ra người thiết kế đang dùng thư mục trên máy."],
    ],
  },
]
