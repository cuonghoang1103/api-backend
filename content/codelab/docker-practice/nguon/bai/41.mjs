export default [
{
  kind: "read",
  title: ["A file beside the recipe","Tệp nằm cạnh Dockerfile"],
  terms: ["context"],
  answer: [
    ["The last argument is `ctx`. The printed value matches the file at its root.","Tham số cuối là `ctx`. Dòng in ra khớp với tệp ở gốc thư mục này."],
    ["`-f` selects the recipe only. `/app` is the destination in the image. The shell folder is one level above the context.","`-f` chỉ chọn Dockerfile. `/app` là đích trong ảnh. Thư mục đang đứng cao hơn ngữ cảnh một cấp."],
    ["When a team moves recipes into one folder, check the last word of each build command.","Khi gom Dockerfile về một chỗ, hãy kiểm chữ cuối trong từng lệnh dựng."]
  ],
  hints: [
    ["Compare the two cat results.","So hai kết quả của cat."],
    ["Find the last word of the build command.","Tìm chữ cuối của lệnh dựng."]
  ],
  mistakes: [
    ["You move the price list beside the recipe. The source stays relative to ctx.","Bạn dời bảng giá cạnh Dockerfile vì nghĩ COPY tìm ở đó. Thật ra nguồn tính từ ctx."],
    ["You search the host for /app. It is inside the image.","Bạn tìm /app trên máy vì thấy WORKDIR ghi vậy. Thật ra đó là đường dẫn trong ảnh."]
  ],
  story: ["A packing team keeps its Dockerfile in `ops/`. The clerk wants to know which price list from the build context went into the image before printing labels.", "Nhóm đóng hàng để Dockerfile trong `ops/`. Trước khi in nhãn, nhân viên kho muốn biết bảng giá nào trong ngữ cảnh dựng đã được đưa vào ảnh."],
  ask: ["Which file did COPY read?","COPY đã đọc tệp nào?"],
  options: [
    ["`ctx/rate`","`ctx/rate`"],
    ["`ctx/ops/rate`","`ctx/ops/rate`"],
    ["`ctx/app/rate`","`ctx/app/rate`"],
    ["`rate` in the current folder","`rate` ở thư mục đang đứng"]
  ],
  show: "c41a#doc",
},
{
  kind: "predict",
  title: ["The unseen recordings","Kho ghi âm nằm ngoài lượt chép"],
  terms: ["BuildKit"],
  answer: [
    ["BuildKit asks for the paths it needs. The greeting is the only payload copied here.","BuildKit yêu cầu đúng đường dẫn cần dùng. Ở đây chỉ có lời chào được chép vào ảnh."],
    ["A fresh builder still selects paths. It needs the greeting as well as the recipe. The audio folder is never requested by COPY.","Bộ dựng mới vẫn chọn đường dẫn. Nó cần cả lời chào lẫn Dockerfile. COPY không yêu cầu thư mục ghi âm."],
    ["Check the context transfer line on a fresh machine. A repeat may send only changes.","Hãy xem dòng chuyển ngữ cảnh trên máy mới. Dựng lại có thể chỉ gửi phần thay đổi."]
  ],
  hints: [
    ["Which paths does COPY name?","COPY gọi tên những đường dẫn nào?"],
    ["Would a broad COPY change the request?","Chép cả thư mục thì yêu cầu có đổi không?"]
  ],
  mistakes: [
    ["You estimate traffic from du because it counts every file. The builder selects inputs.","Bạn lấy số của du vì lệnh đó đếm hết tệp. Thật ra bộ dựng chọn đầu vào theo nhu cầu."],
    ["You drop the ignore list because today is fast. A later COPY can include the audio.","Bạn bỏ danh sách loại trừ vì hôm nay dựng nhanh. Thật ra lần sau có người chép cả thư mục thì bản ghi cũng đi theo."]
  ],
  story: ["A call centre keeps 2 GB of audio beside its greeting. On a fresh builder, the only input named by COPY is a short text file.", "Tổng đài để 2 GB ghi âm bên cạnh lời chào. Bộ dựng còn mới và COPY chỉ gọi tên một tệp văn bản ngắn."],
  ask: ["What does BuildKit need from this folder?","BuildKit cần lấy gì từ thư mục này?"],
  options: [
    ["The greeting and build inputs","Lời chào và dữ liệu phục vụ việc dựng"],
    ["All audio and the greeting","Cả kho ghi âm và lời chào"],
    ["Only the Dockerfile","Chỉ Dockerfile"],
    ["All audio metadata and contents","Toàn bộ nội dung và thông tin từng bản ghi"]
  ],
  show: "FROM alpine:3.20\nCOPY greeting /greeting",
},
{
  kind: "order",
  title: ["The first route sheet","Tờ chỉ đường đầu tiên"],
  terms: [],
  answer: [
    ["The build creates the tag. History shows the recipe from the last step back. The run creates `trial` and its log survives exit.","Lệnh dựng tạo tag. Lịch sử hiện các bước từ cuối về đầu. Lượt chạy tạo `trial` và log còn sau khi tiến trình thoát."],
    ["History needs the image. Logs need the container, so reading them before the run cannot work.","Lịch sử cần ảnh. Log cần container nên đọc trước lượt chạy sẽ hỏng."],
    ["Keep a failed trial until you have read its log. A run with `--rm` would remove it.","Hãy giữ lượt thử hỏng tới khi đọc xong log. Thêm `--rm` thì container bị xoá ngay."]
  ],
  hints: [
    ["Which name belongs to the image?","Tên nào thuộc về ảnh?"],
    ["Which command creates trial?","Lệnh nào tạo trial?"]
  ],
  mistakes: [
    ["You ask for logs of route:1 because it names the release. Logs belong to trial.","Bạn đọc log của route:1 vì đó là tên bản phát hành. Thật ra log thuộc về trial."],
    ["You use history for the printed route because it lists commands. It records build steps.","Bạn tìm lộ trình trong history vì thấy lệnh ở đó. Thật ra nó ghi các bước dựng."]
  ],
  story: ["A courier has a Dockerfile that prints a route and exits. The dispatcher wants a record of the build and the output of a named test container. The dispatcher has not built the image on this machine yet.", "Nhân viên giao hàng có Dockerfile in lộ trình rồi thoát. Điều phối viên cần lưu thông tin bản dựng và kết quả của một container thử có tên. Điều phối viên chưa dựng ảnh trên máy này."],
  ask: ["Build `route:1`, check its history, run it as `trial`, then read its logs.","Dựng `route:1`, xem lịch sử ảnh, chạy với tên `trial` rồi đọc log."],
  steps: ["docker build -t route:1 .","docker history route:1","docker run --name trial route:1","docker logs trial"],
},
{
  kind: "manual",
  title: ["The correct tariff","Chọn đúng bảng giá"],
  terms: ["context"],
  answer: [
    ["The context supplies `rate`. WORKDIR creates `/app` and the relative destination lands there.","Ngữ cảnh cung cấp `rate`. WORKDIR tạo `/app` và đích tương đối nằm ở đó."],
    ["Choosing `ctx/ops` would build fine with the test rate. A successful build alone misses this.","Chọn `ctx/ops` vẫn dựng được với giá thử. Chỉ nhìn trạng thái dựng thì bỏ sót lỗi."],
    ["Keep the context explicit in release scripts so that a change of folder cannot change a tariff.","Hãy ghi rõ ngữ cảnh trong script phát hành để việc đổi thư mục không làm lệch giá."]
  ],
  hints: [
    ["Read the source of COPY from the final argument.","Đọc nguồn COPY từ tham số cuối."],
    ["Look for the default command in Pack.","Tìm lệnh mặc định trong Pack."]
  ],
  mistakes: [
    ["You use ctx/ops because Pack lives there. That selects the test rate.","Bạn chọn ctx/ops vì Pack nằm đó. Thật ra cách này lấy giá thử."],
    ["You pass cat at runtime because you want to see the rate. The default already does it.","Bạn truyền cat lúc chạy vì muốn xem giá. Thật ra lệnh mặc định đã làm việc đó."]
  ],
  story: ["A warehouse has a test tariff in `ctx/ops` and a live one at the root of `ctx`. The release must use the live file and print it by default.", "Kho có bảng giá thử trong `ctx/ops` và bảng giá đang áp dụng ở gốc `ctx`. Bản phát hành phải dùng bảng giá thật và tự in ra khi chạy."],
  lab: "c41a",
  hide: true,
  steps: [
    ["Read both files and `ctx/ops/Pack`.","Đọc hai tệp và `ctx/ops/Pack`."],
    ["Build `dkp-c41a:ok` with label `dkp.lab=c41a`, using `-f ctx/ops/Pack` and context `ctx`.","Dựng `dkp-c41a:ok` với nhãn `dkp.lab=c41a`, dùng `-f ctx/ops/Pack` và ngữ cảnh `ctx`."],
    ["Run the image without a command and check the tariff.","Chạy ảnh không thêm lệnh rồi đối chiếu giá."]
  ],
},
{
  kind: "manual",
  title: ["Only the signed notices","Chỉ giữ thông báo đã duyệt"],
  terms: ["context"],
  answer: [
    ["The first pattern excludes all entries. The exception lets the builder walk the public tree.","Mẫu đầu loại hết. Dòng ngoại lệ cho bộ dựng đi vào cây thư mục public."],
    ["A list of today’s logs would miss tomorrow’s names. The ignore file must sit at the context root.","Liệt kê log hôm nay sẽ sót tên mới ngày mai. Tệp loại trừ phải nằm ở gốc ngữ cảnh."],
    ["A broad copy is worth checking with `find` when a project adds generated files.","Khi dự án thêm tệp sinh tự động, hãy kiểm bằng `find` nếu đang chép cả thư mục."]
  ],
  hints: [
    ["Which pattern admits an excluded path?","Mẫu nào nhận lại đường dẫn đã loại?"],
    ["Check the order of the two patterns.","Xem thứ tự hai mẫu."]
  ],
  mistakes: [
    ["You place the list outside ctx because that is where you type. Docker looks inside ctx.","Bạn đặt danh sách ngoài ctx vì đang gõ lệnh ở đó. Thật ra Docker tìm trong ctx."],
    ["You allow only one notice because it is the current one. Future notices would be lost.","Bạn chỉ cho phép một thông báo vì hôm nay chỉ có tệp đó. Thật ra thông báo mới sẽ bị bỏ qua."]
  ],
  story: ["A help desk ships notices from `ctx`. Draft logs keep changing and the team wants an allow list that also admits future notices under `public/`.", "Bộ phận hỗ trợ phát hành thông báo từ `ctx`. Nhật ký nháp đổi liên tục nên nhóm muốn dùng danh sách cho phép, kể cả thông báo mới sau này trong `public/`."],
  lab: "c41b",
  hide: true,
  steps: [
    ["Inspect the context `ctx` and keep the broad COPY in the Dockerfile.","Xem ngữ cảnh `ctx` và giữ nguyên dòng COPY cả thư mục trong Dockerfile."],
    ["Write `ctx/.dockerignore` to exclude everything except `public/` and its contents.","Viết `ctx/.dockerignore` để loại hết trừ `public/` và nội dung bên trong."],
    ["Build `dkp-c41b:ok` with label `dkp.lab=c41b` and run its default listing.","Dựng `dkp-c41b:ok` với nhãn `dkp.lab=c41b` rồi chạy lệnh liệt kê mặc định."]
  ],
},
{
  kind: "incident",
  title: ["Two versions of a library","Hai bản khai thư viện"],
  terms: ["lockfile"],
  answer: [
    ["`npm ci` checks that the two declarations agree. Regenerate the lockfile with `npm install --package-lock-only` and review the change.","`npm ci` kiểm hai bản khai có khớp nhau không. Hãy tạo lại tệp khoá bằng `npm install --package-lock-only` rồi xem phần thay đổi."],
    ["Deleting the lockfile takes away a required input. Pulling a base cannot fix it. Installing during release could resolve a new tree without review.","Xoá tệp khoá là bỏ đầu vào bắt buộc. Kéo nền mới không sửa được tệp này. Cài bằng `npm install` lúc phát hành có thể chọn cây thư viện chưa qua duyệt."],
    ["Test the pair on a clean checkout before handing it to CI.","Hãy thử cả cặp trên bản mã mới lấy về trước khi giao cho CI."]
  ],
  hints: [
    ["Which input describes exact versions?","Đầu vào nào ghi phiên bản cụ thể?"],
    ["What changed outside the image?","Thứ gì vừa đổi bên ngoài ảnh?"]
  ],
  mistakes: [
    ["You clear the cache because the build stopped. The two files still disagree.","Bạn xoá cache vì lượt dựng dừng. Thật ra hai tệp vẫn lệch nhau."],
    ["You edit only the image recipe because CI failed. The missing change belongs in source control.","Bạn chỉ sửa Dockerfile vì CI báo lỗi. Thật ra phần thiếu cần được lưu cùng mã nguồn."]
  ],
  story: ["A booking service adds a library to `package.json` but forgets to update the lockfile. The release script runs `npm ci` with both files present and the registry is reachable.", "Dịch vụ đặt lịch thêm thư viện vào `package.json` nhưng quên cập nhật tệp khoá. Script phát hành chạy `npm ci` với đủ hai tệp và vẫn truy cập được kho gói."],
  ask: ["What should the author do before the next build?","Tác giả cần làm gì trước lượt dựng tiếp theo?"],
  options: [
    ["Update and commit the lockfile","Cập nhật và lưu tệp khoá vào Git"],
    ["Delete the lockfile and keep `npm ci`","Xoá tệp khoá rồi giữ `npm ci`"],
    ["Force a fresh base with `--pull`","Dùng `--pull` để lấy nền mới"],
    ["Replace `npm ci` with `npm install` in the release","Đổi `npm ci` thành `npm install` trong bản phát hành"]
  ],
  show: "npm ci --omit=dev",
},
{
  kind: "interview",
  title: ["A change after lunch","Sửa câu chào sau giờ nghỉ"],
  terms: [],
  answer: [
    ["I once changed a greeting for a support team and built a new tag. I checked that the build used the right folder and ran a short test with that tag. The running container still used the old image. I started another container on a free local port and called its greeting route. That took extra memory while both copies ran. Once I saw the new text I moved traffic and kept the old tag for a quick return if the next check failed.","Có lần em sửa lời chào của tổng đài rồi dựng ảnh với tag mới. Em kiểm tra thư mục dựng và chạy thử đúng tag đó. Container đang phục vụ khách vẫn dùng ảnh cũ. Em tạo container thứ hai trên một cổng trống ở máy, gọi đường dẫn trả lời chào rồi so nội dung. Cách này tốn thêm RAM trong lúc chạy cả hai bản. Khi thấy đúng câu mới, em chuyển khách sang bản mới và giữ tag cũ để quay lại nếu cần."]
  ],
  hints: [
    ["Separate building from serving requests.","Tách lúc dựng với lúc phục vụ khách."],
    ["Think about a safe trial port.","Nghĩ xem thử trên cổng nào."]
  ],
  mistakes: [
    ["You restart because the tag moved. The old container keeps its image.","Bạn bật lại vì tag đã đổi. Thật ra container cũ giữ ảnh ban đầu."],
    ["You check only the build because it finished. The client may still reach the old copy.","Bạn chỉ kiểm lượt dựng vì đã chạy xong. Thật ra khách có thể vẫn gọi bản cũ."]
  ],
  ask: ["A service still prints the old greeting after you build its new image. How do you release the change and verify it?","Dịch vụ vẫn in lời chào cũ sau khi bạn dựng ảnh mới. Bạn phát hành thay đổi và kiểm tra thế nào?"],
  rubric: [
    ["Checks context and tag","Kiểm ngữ cảnh và tag"],
    ["Creates a new container","Tạo container mới"],
    ["Tests the actual response","Thử nội dung trả về"],
    ["Names a cost","Nêu cái giá phải trả"]
  ],
  follow: ["Would restarting the old container work?","Bật lại container cũ có được không?"],
  followAnswer: ["No. It keeps its original image ID.","Không. Nó giữ ID ảnh ban đầu."],
},
]
