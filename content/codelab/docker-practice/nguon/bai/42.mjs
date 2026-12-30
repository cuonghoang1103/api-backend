export default [
{
  kind: "read",
  title: ["The missing bundle","Gói tài liệu biến mất"],
  terms: [],
  answer: [
    ["The listing under `/keep` contains the archive name. COPY keeps its bytes.","Danh sách dưới `/keep` có tên tệp nén. COPY giữ nguyên nội dung."],
    ["ADD expands a local tar into `/open`. The extracted file there is only one member of the archive.","ADD bung tar cục bộ vào `/open`. Tệp ở đó chỉ là một thành viên trong gói."],
    ["Use COPY for a download. For a remote ADD, pin the expected checksum so a changed file stops the build.","Hãy dùng COPY cho tệp tải về. Nếu dùng ADD từ URL, hãy ghim mã kiểm tổng để lượt dựng dừng khi nội dung đổi."]
  ],
  hints: [
    ["Look for the extension.","Tìm phần đuôi tên tệp."],
    ["Compare the verbs.","So hai chỉ thị."]
  ],
  mistakes: [
    ["You expect both to copy. ADD unpacks tar.","Bạn chọn ADD cho tệp tải về vì nghĩ nó chép nguyên gói. Thật ra nó bung tar cục bộ."],
    ["You look for an unpack step. ADD already did it.","Bạn tìm lệnh tar riêng vì đã thấy tệp lẻ. Thật ra ADD tự bung gói."]
  ],
  story: ["A librarian expects a tar file for download. She compares two directories in a test image before opening the download page.", "Thủ thư cần tệp tar để cho tải về. Trước khi mở trang tải, bạn ấy so hai thư mục trong ảnh thử."],
  ask: ["Where is the original archive?","Tệp nén nguyên vẹn nằm ở đâu?"],
  options: [
    ["`/keep`","`/keep`"],
    ["`/open`","`/open`"],
    ["Both folders","Cả hai thư mục"],
    ["Neither folder","Không thư mục nào"]
  ],
  show: "c42a#doc",
},
{
  kind: "predict",
  title: ["A fresh counter","Bộ đếm mới mỗi lượt"],
  terms: ["volume","BuildKit"],
  answer: [
    ["BuildKit keeps the file. Each new anonymous volume starts with a copy of the directory.","BuildKit giữ tệp. Mỗi volume vô danh mới nhận bản sao nội dung thư mục."],
    ["A path does not name a shared volume. The old builder could discard later writes. A fresh volume here gets the seed file too.","Đường dẫn không đặt tên volume chung. Bộ dựng cũ có thể bỏ phần ghi sau VOLUME. Ở đây volume mới vẫn nhận tệp ban đầu."],
    ["Avoid implicit storage for a disposable counter. Stopped containers can leave volumes behind.","Với bộ đếm dùng tạm, nên tránh tạo kho ngầm. Container đã dừng có thể để lại volume."]
  ],
  hints: [
    ["Who creates the directory?","Ai tạo thư mục?"],
    ["Is there a shared name?","Có tên chung nào không?"]
  ],
  mistakes: [
    ["You rely on the path for sharing. Each run gets a new volume.","Bạn trông chờ dùng chung vì thấy cùng đường dẫn. Thật ra mỗi lượt có volume mới."],
    ["You skip mkdir. VOLUME does not create it at build time.","Bạn bỏ mkdir vì nghĩ VOLUME đã tạo thư mục. Thật ra lúc dựng vẫn cần mkdir."]
  ],
  story: ["A kiosk image declares `VOLUME /tally`. The builder is BuildKit. The team runs it twice without mounting anything or using `--rm`.", "Ảnh quầy vé khai `VOLUME /tally`. Nhóm dùng BuildKit và chạy hai lần, không gắn gì thêm, không dùng `--rm`."],
  ask: ["What happens to the count?","Bộ đếm sẽ ra sao?"],
  options: [
    ["Each run reads 1 in its own volume","Mỗi lượt đọc 1 trong volume riêng"],
    ["Both read 1 from a shared volume","Cả hai đọc 1 từ volume chung"],
    ["Both fail because the file is lost","Cả hai lỗi vì mất tệp"],
    ["The second run starts with an empty volume","Lượt sau có volume rỗng"]
  ],
  show: "VOLUME /tally\nRUN mkdir -p /tally && echo 1 > /tally/count\nCMD [\"cat\",\"/tally/count\"]",
},
{
  kind: "order",
  title: ["A clean export","Xuất danh sách sạch"],
  terms: ["pipefail"],
  answer: [
    ["WORKDIR sets the destination and the working folder. SHELL applies pipefail to the later RUN.","WORKDIR đặt cả đích chép lẫn thư mục làm việc. SHELL áp dụng pipefail cho RUN sau đó."],
    ["A separate `RUN cd` would end with its shell. Setting SHELL after the pipe cannot change its result.","`RUN cd` riêng kết thúc cùng shell. Đặt SHELL sau ống dẫn thì quá muộn."],
    ["For a single sort, `sort items` avoids the pipe. A plain shell normally returns the status of the last command in a pipe.","Nếu chỉ cần sắp xếp, `sort items` giúp bỏ hẳn ống dẫn. Shell thường lấy mã thoát của lệnh cuối trong ống dẫn."]
  ],
  hints: [
    ["Which step needs items?","Bước nào cần items?"],
    ["Which shell reads the pipe?","Shell nào đọc ống dẫn?"]
  ],
  mistakes: [
    ["You rely on cd. Each RUN starts fresh.","Bạn dùng cd riêng vì quen gõ ở terminal. Thật ra mỗi RUN mở shell mới."],
    ["You trust sort. It can succeed on empty input.","Bạn tin mã thoát của sort vì thấy nó chạy xong. Thật ra nó vẫn có thể thành công với đầu vào rỗng."]
  ],
  story: ["A shop must sort a list in `/work`. The input is `items` at the context root. Its build must fail if either side of the pipe fails.", "Cửa hàng cần sắp danh sách trong `/work`. Tệp `items` nằm ở gốc ngữ cảnh. Lượt dựng phải hỏng nếu một trong hai đầu ống dẫn lỗi."],
  ask: ["Select Alpine, set the directory, copy the input, set the shell, then sort.","Chọn Alpine, đặt thư mục, chép đầu vào, đặt shell rồi sắp danh sách."],
  steps: ["FROM alpine:3.20","WORKDIR /work","COPY items ./","SHELL [\"/bin/sh\",\"-eo\",\"pipefail\",\"-c\"]","RUN cat items | sort > sorted"],
},
{
  kind: "manual",
  title: ["Keep the original","Giữ bản gốc để đối chiếu"],
  terms: [],
  answer: [
    ["COPY takes the file into a directory when the destination ends in `/`. ADD unpacks it separately.","COPY đưa tệp vào thư mục khi đích kết thúc bằng `/`. ADD bung gói riêng."],
    ["Using ADD for both loses the download. Copying to `/keep` alone could create a file with that name.","Dùng ADD cả hai lần thì mất bản tải về. Chép tới `/keep` có thể tạo tệp mang tên đó."],
    ["Check the file path a client uses, including the last slash in the recipe.","Hãy đối chiếu đường dẫn khách dùng với cả dấu gạch chéo cuối trong Dockerfile."]
  ],
  hints: [
    ["Which operation preserves bytes?","Thao tác nào giữ nguyên từng byte?"],
    ["Is keep a folder yet?","Thư mục keep đã có chưa?"]
  ],
  mistakes: [
    ["You unpack twice. The download is missing.","Bạn bung hai lần vì đều dùng chung gói. Thật ra khách cần bản nguyên vẹn."],
    ["You omit the slash. The destination can be a file.","Bạn bỏ dấu cuối vì nghĩ đích luôn là thư mục. Thật ra đích có thể thành tên tệp."]
  ],
  story: ["An archive desk needs the original package and an extracted card. The test image has the card but the download folder is wrong.", "Quầy lưu trữ cần cả gói gốc và phiếu đã bung. Ảnh thử có phiếu nhưng thư mục tải về đang sai."],
  lab: "c42a",
  hide: true,
  steps: [
    ["Read `ctx/Dockerfile` and list `ctx/cards.tar` with `tar -tf`.","Đọc `ctx/Dockerfile` rồi xem `ctx/cards.tar` bằng `tar -tf`."],
    ["Keep the archive at `/keep/cards.tar` and unpack it under `/open`.","Giữ gói ở `/keep/cards.tar` và bung vào `/open`."],
    ["Build `dkp-c42a:ok` with label `dkp.lab=c42a` and run the listing.","Dựng `dkp-c42a:ok` với nhãn `dkp.lab=c42a` rồi chạy lệnh liệt kê."]
  ],
},
{
  kind: "manual",
  title: ["A failed import","Lượt nhập lỗi vẫn báo xong"],
  terms: ["heredoc"],
  answer: [
    ["The heredoc runs as a script. `set -e` stops it at the failed standalone test.","Khối heredoc chạy như script. `set -e` dừng ngay khi lệnh test độc lập hỏng."],
    ["The last echo would otherwise hide the error. A file on the host alone cannot satisfy the test.","Nếu thiếu cờ này, echo cuối che mất lỗi. Chỉ có tệp trên máy thì phép kiểm vẫn trượt."],
    ["Try the failure path. Docker 29 supports this heredoc with its built-in frontend. A syntax directive can select a different frontend.","Hãy thử cả trường hợp hỏng. Bộ đọc có sẵn trong Docker 29 hỗ trợ heredoc này. Dòng chỉ dẫn syntax có thể chọn bộ đọc khác."]
  ],
  hints: [
    ["What sets the exit status?","Lệnh nào quyết định mã thoát?"],
    ["Where must list exist?","Tệp list phải có ở đâu?"]
  ],
  mistakes: [
    ["You add the file after RUN. The test comes first.","Bạn chép sau RUN vì nghĩ cả ảnh được xét cùng lúc. Thật ra lệnh test chạy trước."],
    ["You add set -e after the test. It comes too late.","Bạn đặt set -e cuối khối vì thấy đó là chỗ báo kết quả. Thật ra lỗi đã qua."]
  ],
  story: ["A store checks a manifest before writing a receipt. The first command fails but the last one succeeds. Make the build stop at the first error.", "Kho kiểm danh sách trước khi ghi biên nhận. Lệnh đầu hỏng nhưng lệnh cuối thành công. Hãy cho lượt dựng dừng ngay khi có lỗi."],
  lab: "c42b",
  hide: true,
  steps: [
    ["Read the RUN heredoc in `ctx/Dockerfile`.","Đọc khối heredoc RUN trong `ctx/Dockerfile`."],
    ["Start the block with `set -e`. Try building `dkp-c42b:ok` with label `dkp.lab=c42b` before adding the missing file.","Mở đầu khối bằng `set -e`. Thử dựng `dkp-c42b:ok` với nhãn `dkp.lab=c42b` trước khi thêm tệp thiếu."],
    ["Create `ctx/list` with `ok`, copy it to `/list` before RUN and build again.","Tạo `ctx/list` chứa `ok`, chép vào `/list` trước RUN rồi dựng lại."]
  ],
},
{
  kind: "incident",
  title: ["The inherited check","Phép kiểm từ ảnh cha"],
  terms: [],
  answer: [
    ["ONBUILD records a trigger. The child executes it just after FROM.","ONBUILD đăng ký lệnh chờ. Ảnh con thực hiện ngay sau FROM."],
    ["The parent only records the instruction. Neither run performs a build-time copy.","Ảnh cha chỉ ghi lại chỉ thị. Cả hai lượt chạy đều không thực hiện COPY lúc dựng."],
    ["Inspect inherited triggers before debugging a child recipe that looks complete.","Hãy xem lệnh kế thừa khi Dockerfile con trông đã đầy đủ."]
  ],
  hints: [
    ["Which recipe declares the trigger?","Dockerfile nào khai lệnh chờ?"],
    ["Who supplies the context later?","Ai cung cấp ngữ cảnh sau đó?"]
  ],
  mistakes: [
    ["You add it to the parent. The child needs it.","Bạn thêm tệp vào ảnh cha vì thấy lệnh ở đó. Thật ra ngữ cảnh con mới cần tệp."],
    ["You change CMD. The build fails earlier.","Bạn sửa CMD vì nghĩ lỗi lúc chạy. Thật ra lượt dựng đã hỏng trước đó."]
  ],
  story: ["A template maintainer adds `ONBUILD COPY manifest /manifest` to a base. A child uses that base and has no manifest in its context. The parent build succeeded yesterday, and the child recipe has no explicit copy step.", "Người quản lý mẫu thêm `ONBUILD COPY manifest /manifest` vào ảnh nền. Ảnh con dùng nền đó nhưng ngữ cảnh thiếu manifest. Ảnh cha đã dựng thành công hôm qua, còn Dockerfile con không ghi dòng chép tệp nào."],
  ask: ["When does the missing input matter?","Khi nào tệp thiếu gây lỗi?"],
  options: [
    ["When building the child","Khi dựng ảnh con"],
    ["When running the parent","Khi chạy ảnh cha"],
    ["When building the parent","Khi dựng ảnh cha"],
    ["When starting the child","Khi chạy ảnh con"]
  ],
  show: "ONBUILD COPY manifest /manifest",
},
{
  kind: "interview",
  title: ["A smaller release","Giảm dung lượng khi đổi chủ"],
  terms: [],
  answer: [
    ["I once found a large ownership change in the history of a document service. Changing a file in a lower layer can copy the whole file up. I set the owner during COPY and set the script mode there too. I put USER after the steps that needed root and checked the service with a real request. The trade-off is that numeric IDs need a clear agreement across teams. I also checked the health command and the stop signal for that specific service.","Có lần em xem lịch sử ảnh của dịch vụ tài liệu và thấy tầng đổi chủ rất lớn. Sửa quyền có thể khiến cả tệp ở tầng dưới bị chép lên. Em đặt chủ ngay khi COPY, đặt luôn quyền chạy cho script rồi chuyển USER sau các bước cần root. Em gọi thử dịch vụ để kiểm quyền. Điểm trừ là các nhóm phải thống nhất số người dùng. Em còn kiểm lệnh thử sức khoẻ và tín hiệu dừng phù hợp với dịch vụ đó."]
  ],
  hints: [
    ["Which change rewrites data?","Thay đổi nào ghi lại dữ liệu?"],
    ["When does the service lose root?","Dịch vụ bỏ quyền root lúc nào?"]
  ],
  mistakes: [
    ["You change USER alone. File owners stay the same.","Bạn chỉ đổi USER vì nghĩ chủ tệp cũng đổi. Thật ra quyền sở hữu vẫn giữ nguyên."],
    ["You drop the stop signal blindly. Programs differ.","Bạn bỏ tín hiệu dừng vì nghĩ mọi chương trình giống nhau. Thật ra mỗi dịch vụ có cách dừng riêng."]
  ],
  ask: ["A release adds a large layer just to change ownership. How would you review the recipe?","Bản phát hành thêm một tầng lớn chỉ để đổi chủ tệp. Bạn duyệt Dockerfile thế nào?"],
  rubric: [
    ["Reads history","Đọc lịch sử"],
    ["Explains copy-up","Giải thích chép lên"],
    ["Sets ownership during COPY","Đặt chủ khi chép"],
    ["Tests runtime access","Thử quyền lúc chạy"]
  ],
  follow: ["Does a label start a health test?","Nhãn có khởi động phép kiểm sức khoẻ không?"],
  followAnswer: ["No. LABEL records metadata. HEALTHCHECK defines the test.","Không. LABEL ghi thông tin mô tả. HEALTHCHECK mới khai phép kiểm."],
},
]
