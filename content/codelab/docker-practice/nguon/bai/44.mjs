export default [
{
  kind: "read",
  title: ["The edition on the cover","Số kỳ trên bìa"],
  terms: ["ARG","ENV"],
  answer: [
    ["The first line comes from the file written by RUN. The second reads the current environment.","Dòng đầu lấy từ tệp do RUN ghi. Dòng sau đọc môi trường hiện tại."],
    ["The override replaces the image default for this run. It cannot rewrite an earlier file or change both values.","Giá trị mới thay mặc định của ảnh trong lượt chạy này. Nó không viết lại tệp cũ nên không thể đổi cả hai."],
    ["Check whether a setting was baked into a file before changing a deployment variable.","Hãy kiểm cấu hình có được ghi sẵn vào tệp trước khi đổi biến triển khai."]
  ],
  hints: [
    ["Which value comes from cat?","Giá trị nào do cat đọc?"],
    ["When did RUN finish?","RUN kết thúc lúc nào?"]
  ],
  mistakes: [
    ["You expect a file rewrite. The variable only changes the process.","Bạn chờ tệp đổi theo vì thấy hai giá trị liên quan. Thật ra biến chỉ đổi ở tiến trình."],
    ["You inspect the image alone. The override belongs to the run.","Bạn chỉ xem ảnh vì muốn biết giá trị mới. Thật ra giá trị ghi đè thuộc lượt chạy."]
  ],
  story: ["A magazine writes an edition from ARG into a file at build time. The editor also overrides the display name from ENV at runtime and checks both values.", "Tạp chí dùng ARG để ghi số kỳ vào tệp lúc dựng. Biên tập viên đổi tên hiển thị từ ENV lúc chạy rồi kiểm hai giá trị."],
  ask: ["Which value did the run option change?","Tuỳ chọn lúc chạy đã đổi giá trị nào?"],
  options: [
    ["Display name","Tên hiển thị"],
    ["Only the file","Chỉ nội dung tệp"],
    ["Both values","Cả hai giá trị"],
    ["Neither value","Không giá trị nào"]
  ],
  show: "c44a#doc",
},
{
  kind: "predict",
  title: ["A second workshop","Xưởng thứ hai"],
  terms: ["stage","ARG"],
  answer: [
    ["The last stage has no local ARG declaration. The global value is available to FROM.","Stage cuối thiếu khai báo ARG riêng. Giá trị toàn cục dùng được ở FROM."],
    ["Blue reached the first stage only. COPY transfers a file. Neither the stage name nor the base becomes ED.","Blue chỉ vào stage đầu. COPY chuyển tệp. Tên stage và tên nền đều không thành ED."],
    ["Redeclare the argument inside each independent stage. A stage based on draft inherits arguments declared there.","Hãy khai lại tham số trong mỗi stage độc lập cần dùng. Stage dùng draft làm nền sẽ kế thừa tham số đã khai ở đó."]
  ],
  hints: [
    ["What crossed the stage boundary?","Thứ gì đi qua ranh giới stage?"],
    ["Where is ED declared again?","ED được khai lại ở đâu?"]
  ],
  mistakes: [
    ["You trust the global declaration. RUN needs local scope.","Bạn tin khai báo toàn cục vì thấy nó ở đầu tệp. Thật ra RUN cần khai báo trong stage."],
    ["You expect COPY to bring variables. It copies files.","Bạn chờ COPY mang cả biến vì thấy tệp đã sang. Thật ra nó chỉ chép tệp."]
  ],
  story: ["A builder sets `ED` before the first FROM. The first stage declares it again and the last stage starts afresh. No build argument is passed.", "Bộ dựng đặt `ED` trước FROM đầu. Stage đầu khai lại, stage cuối bắt đầu từ nền mới. Không có tham số truyền thêm."],
  ask: ["What is the value after `final=`?","Sau `final=` là giá trị gì?"],
  options: [
    ["Empty","Rỗng"],
    "blue",
    "draft",
    "alpine:3.20"
  ],
  after: "c44b#scope",
  show: "ARG ED=blue\nFROM alpine:3.20 AS draft\nARG ED\nRUN echo \"$ED\" > /draft\nFROM alpine:3.20\nCOPY --from=draft /draft /draft\nRUN echo \"final=$ED\"",
},
{
  kind: "order",
  title: ["The target label","Ghi nền tảng đích"],
  terms: [],
  answer: [
    ["BuildKit supplies the platform values. The stage opts into the target arguments before RUN.","BuildKit cung cấp giá trị nền tảng. Stage khai tham số đích trước RUN."],
    ["Writing before ARG loses the values. CMD reads the file only at runtime.","Ghi trước ARG sẽ mất giá trị. CMD chỉ đọc tệp lúc chạy."],
    ["A cross compiler can use the same target values. Proxy arguments such as HTTP_PROXY can be supplied without declaring ARG and are excluded from history by default.","Trình biên dịch chéo dùng được các giá trị này. Có thể truyền HTTP_PROXY mà không khai ARG. Mặc định tham số proxy này được loại khỏi lịch sử ảnh."]
  ],
  hints: [
    ["Which platform runs the tools?","Công cụ chạy trên nền nào?"],
    ["Which platform goes into the file?","Nền nào được ghi vào tệp?"]
  ],
  mistakes: [
    ["You use BUILDARCH in the file. It describes the builder.","Bạn ghi BUILDARCH vì thấy máy dựng chạy lệnh. Thật ra đó là CPU máy dựng."],
    ["You omit ARG. The automatic values need stage scope.","Bạn bỏ ARG vì nghe nói biến có sẵn. Thật ra trong stage vẫn phải khai."]
  ],
  story: ["A packager needs a file naming the target OS and CPU. The command must run on the builder platform even when the target differs. The file will be read by a release script that checks the destination before it signs the package.", "Người đóng gói cần tệp ghi hệ điều hành và CPU đích. Lệnh ghi phải chạy trên nền tảng máy dựng dù đích khác. Script phát hành sẽ đọc tệp này để đối chiếu nền tảng đích trước khi ký gói."],
  ask: ["Select the build platform, declare the target arguments, write the file and set a default reader.","Chọn nền tảng dựng, khai tham số đích, ghi tệp rồi đặt lệnh đọc mặc định."],
  steps: ["FROM --platform=$BUILDPLATFORM alpine:3.20","ARG TARGETOS TARGETARCH","RUN echo \"$TARGETOS/$TARGETARCH\" > /target","CMD [\"cat\",\"/target\"]"],
},
{
  kind: "manual",
  title: ["One edition, two names","Một kỳ, hai tên hiển thị"],
  terms: ["ARG","ENV"],
  answer: [
    ["RUN reads ISSUE during the build. The command reads DISPLAY at runtime.","RUN đọc ISSUE lúc dựng. Lệnh khởi động đọc DISPLAY lúc chạy."],
    ["A runtime override cannot rewrite `/issue`. ARG alone cannot supply the default display name.","Ghi đè lúc chạy không viết lại `/issue`. Chỉ dùng ARG thì thiếu tên mặc định lúc chạy."],
    ["The edition is public. Check docker history for build arguments and image inspect for ENV. You can also pass an exported value with --build-arg ISSUE.","Số kỳ được công khai. Hãy xem tham số dựng trong docker history và ENV trong image inspect. Có thể truyền giá trị đã export bằng --build-arg ISSUE."]
  ],
  hints: [
    ["What must survive in a file?","Thứ gì phải nằm trong tệp?"],
    ["What must remain adjustable?","Thứ gì cần thay đổi được?"]
  ],
  mistakes: [
    ["You set ISSUE with -e. The file already exists.","Bạn đặt ISSUE bằng -e vì muốn đổi số kỳ. Thật ra tệp đã được ghi trước đó."],
    ["You declare DISPLAY as ARG. It disappears at runtime.","Bạn khai DISPLAY bằng ARG vì thấy RUN đọc được. Thật ra lúc chạy biến này không còn."]
  ],
  story: ["A publisher keeps an edition number fixed but lets each kiosk choose a display name. The starter recipe only has a hardcoded file.", "Nhà xuất bản giữ số kỳ cố định nhưng cho từng quầy chọn tên hiển thị. Dockerfile ban đầu chỉ ghi cứng một tệp."],
  lab: "c44a",
  hide: true,
  steps: [
    ["Use `ARG ISSUE=1` to write `/issue` and set `ENV DISPLAY=desk`.","Dùng `ARG ISSUE=1` để ghi `/issue` và đặt `ENV DISPLAY=desk`."],
    ["Build `dkp-c44a:ok` from `ctx` with label `dkp.lab=c44a` and `--build-arg ISSUE=8`.","Dựng `dkp-c44a:ok` từ `ctx` với nhãn `dkp.lab=c44a` và `--build-arg ISSUE=8`."],
    ["Run once by default and again with `-e DISPLAY=hall`.","Chạy mặc định rồi chạy lại với `-e DISPLAY=hall`."]
  ],
},
{
  kind: "manual",
  title: ["A private approval","Phiếu duyệt riêng"],
  terms: ["secret mount"],
  answer: [
    ["The mount supplies the file for a single RUN. Only the result is written into the layer.","Điểm gắn cấp tệp cho đúng một RUN. Chỉ kết quả được ghi vào tầng."],
    ["COPY cannot reach this file. ARG could expose the value in history.","COPY không với tới tệp này. ARG có thể làm lộ giá trị trong lịch sử."],
    ["Never print a real credential even when using a secret mount.","Ngay cả khi dùng secret mount, đừng in thông tin đăng nhập thật."]
  ],
  hints: [
    ["Where does the file appear?","Tệp hiện ở đâu?"],
    ["Which option links the two IDs?","Tuỳ chọn nào nối hai ID?"]
  ],
  mistakes: [
    ["You copy the file. It lies outside ctx.","Bạn chép tệp vì thấy nó cạnh thư mục dựng. Thật ra nó nằm ngoài ctx."],
    ["You echo the value. Logs can expose it.","Bạn in giá trị vì muốn kiểm nhanh. Thật ra log có thể làm lộ nó."]
  ],
  story: ["A team wants a build to require a private approval. The exercise uses a dummy file outside the context. The image may contain only the result of the check.", "Nhóm cần phiếu duyệt riêng khi dựng. Bài này dùng tệp giả bên ngoài ngữ cảnh. Ảnh chỉ được chứa kết quả kiểm tra."],
  lab: "c44b",
  hide: true,
  steps: [
    ["Read `approval` and `ctx/Dockerfile`.","Đọc `approval` và `ctx/Dockerfile`."],
    ["Use a required secret mount with id `permit` to test `/run/secrets/permit` and write `approved` to `/status`.","Dùng secret mount bắt buộc với id `permit` để kiểm `/run/secrets/permit` rồi ghi `approved` vào `/status`."],
    ["Build `dkp-c44b:ok` with label `dkp.lab=c44b` and `--secret id=permit,src=approval`.","Dựng `dkp-c44b:ok` với nhãn `dkp.lab=c44b` và `--secret id=permit,src=approval`."]
  ],
},
{
  kind: "incident",
  title: ["The missing region","Vùng triển khai bị bỏ trống"],
  terms: ["ARG"],
  answer: [
    ["The names differ. A standalone `RUN test -n \"$REGION\"` fails on an empty string.","Hai tên khác nhau. `RUN test -n \"$REGION\"` đứng riêng sẽ hỏng khi chuỗi rỗng."],
    ["ENV would hide an omission and override ARG. Runtime is too late. A fresh build keeps the typo.","ENV che lỗi bỏ sót và thắng ARG. Lúc chạy đã quá muộn. Dựng mới vẫn giữ lỗi gõ."],
    ["Validate required public inputs before expensive steps.","Hãy kiểm đầu vào công khai bắt buộc trước bước tốn thời gian."]
  ],
  hints: [
    ["Compare the letters.","So từng chữ cái."],
    ["What does -n test?","Cờ -n kiểm gì?"]
  ],
  mistakes: [
    ["You trust a warning. BuildKit can ignore an unused argument.","Bạn chờ cảnh báo vì nghĩ bộ dựng biết lỗi gõ. Thật ra BuildKit có thể bỏ qua tham số lạ."],
    ["You set a fallback. Missing input now passes.","Bạn đặt mặc định vì muốn tránh lỗi. Thật ra thiếu đầu vào vẫn qua."]
  ],
  story: ["A release must reject an empty region. The script passes `--build-arg REGOIN=east` and the recipe declares `ARG REGION` without a default. The build succeeds but the label that should identify the destination is blank. The team must stop the next incomplete image before publication.", "Bản phát hành phải từ chối vùng rỗng. Script truyền `--build-arg REGOIN=east` còn Dockerfile khai `ARG REGION` không có mặc định. Lượt dựng thành công nhưng nhãn ghi vùng đích lại rỗng. Nhóm cần ngăn ảnh thiếu thông tin ngay trước khi phát hành."],
  ask: ["What fixes the typo and prevents silent omissions?","Cách nào sửa lỗi gõ và chặn lần bỏ sót sau?"],
  options: [
    ["Correct the name and test `-n \"$REGION\"`","Sửa tên rồi kiểm `-n \"$REGION\"`"],
    ["Set `ENV REGION=east` before the test","Đặt `ENV REGION=east` trước phép kiểm"],
    ["Pass `-e REGION=east` to the container","Truyền `-e REGION=east` cho container"],
    ["Add `--no-cache` to the same command","Thêm `--no-cache` vào lệnh cũ"]
  ],
  show: "ARG REGION",
},
{
  kind: "interview",
  title: ["The vanished compiler","Trình biên dịch biến mất"],
  terms: [],
  answer: [
    ["I saw this on a small service where TypeScript was a development dependency. I read the install log and found that we had set NODE_ENV to production before npm ci. That made npm omit development packages by default. I moved that setting to the final stage and installed the full tree in the build stage. I ran the compiler and tested the final image with the production packages alone. The extra install costs time when the lockfile changes, so I keep its inputs separate from the source.","Em gặp lỗi này ở dịch vụ dùng TypeScript làm thư viện phát triển. Em đọc log cài đặt và thấy nhóm đặt NODE_ENV thành production trước npm ci. Mặc định npm bỏ qua gói phát triển khi đó. Em dời biến sang stage cuối và cài đủ thư viện trong stage dựng. Em chạy trình biên dịch rồi thử ảnh cuối với riêng gói cần lúc chạy. Điểm trừ là phải cài thêm một lượt khi tệp khoá đổi nên em tách đầu vào cài đặt khỏi mã nguồn."]
  ],
  hints: [
    ["Which command reads NODE_ENV?","Lệnh nào đọc NODE_ENV?"],
    ["Which stage needs the compiler?","Stage nào cần trình biên dịch?"]
  ],
  mistakes: [
    ["You install globally. The version can drift.","Bạn cài toàn cục vì muốn có tsc ngay. Thật ra phiên bản có thể lệch."],
    ["You set production earlier. It hides the tools.","Bạn đặt production sớm vì muốn ảnh nhỏ. Thật ra công cụ bị bỏ qua."]
  ],
  ask: ["A Node build loses its compiler after you set NODE_ENV. What do you check?","Lượt dựng Node mất trình biên dịch sau khi đặt NODE_ENV. Bạn kiểm gì?"],
  rubric: [
    ["Checks install order","Kiểm thứ tự cài"],
    ["Finds the development dependency","Tìm gói phát triển"],
    ["Tests final image","Thử ảnh cuối"],
    ["Explains the cost","Nêu chi phí"]
  ],
  follow: ["Would moving ENV after compilation remove installed tools?","Dời ENV sau biên dịch có gỡ công cụ đã cài không?"],
  followAnswer: ["No. Use a clean stage with a production install.","Không. Hãy dùng stage sạch với lượt cài dành cho production."],
},
]
