export default [
{
  kind: "read",
  title: ["A warning before work","Cảnh báo trước khi dựng"],
  terms: [],
  answer: [
    ["The diagnostic points at COPY. The builder reads that variable itself.","Cảnh báo chỉ tới COPY. Bộ dựng tự đọc biến ở đó."],
    ["The shell handles the RUN text. FROM has no reference, so there is only one relevant use.","Shell xử lý nội dung RUN. FROM không dùng biến nên chỉ có một chỗ liên quan."],
    ["Run the check before a full build and watch its exit code. A successful check does not run the shell commands.","Hãy kiểm trước khi dựng đầy đủ và để ý mã thoát. Lượt kiểm qua vẫn chưa chạy các lệnh shell."]
  ],
  hints: [
    ["Find the line number.","Tìm số dòng."],
    ["Who reads the shell text?","Ai đọc lệnh shell?"]
  ],
  mistakes: [
    ["You expect both warnings. RUN delegates to sh.","Bạn chờ hai cảnh báo vì thấy cùng biến. Thật ra RUN giao việc cho sh."],
    ["You treat the check as a build. It does not create an image.","Bạn coi lượt kiểm là lượt dựng vì thấy tiến trình. Thật ra nó không tạo ảnh."]
  ],
  story: ["A reviewer uses `docker build --check` on a recipe with two references to the same missing variable. The CI job needs to know which line the checker can see.", "Người duyệt dùng `docker build --check` trên Dockerfile có hai chỗ gọi cùng biến chưa khai. Nhóm CI muốn biết bộ kiểm nhìn thấy dòng nào."],
  ask: ["Which use triggers UndefinedVar?","Chỗ nào gây cảnh báo UndefinedVar?"],
  options: [
    ["The COPY source","Nguồn của COPY"],
    ["The shell text in RUN","Nội dung shell trong RUN"],
    ["Both uses","Cả hai chỗ"],
    ["The FROM line","Dòng FROM"]
  ],
  show: "c55a#doc",
},
{
  kind: "predict",
  title: ["Two independent jobs","Hai việc độc lập"],
  terms: [],
  answer: [
    ["Both waits can start together. The last stage needs both results.","Hai lần chờ có thể bắt đầu cùng lúc. Stage cuối cần cả hai kết quả."],
    ["Six seconds assumes a dependency. There is no third wait and no cache to skip the work.","Sáu giây là khi có phụ thuộc. Không có lần chờ thứ ba hay cache để bỏ qua công việc."],
    ["Compare elapsed time with job durations instead of adding every line.","Hãy so thời gian thực với thời lượng từng việc thay vì cộng mọi dòng."]
  ],
  hints: [
    ["Does b read a?","Stage b có đọc a không?"],
    ["Which stage waits for both?","Stage nào chờ cả hai?"]
  ],
  mistakes: [
    ["You add all durations. Work overlaps.","Bạn cộng mọi thời lượng vì thấy hai dòng. Thật ra công việc có thể trùng thời gian."],
    ["You count the final stage as a wait. It only copies.","Bạn tính thêm lần chờ cuối vì thấy ba stage. Thật ra stage cuối chỉ chép."]
  ],
  story: ["Two independent stages each spend three seconds waiting. A third copies both results. Assume no cache and ignore startup and export time.", "Hai stage độc lập mỗi cái chờ ba giây. Stage thứ ba chép cả hai kết quả. Giả sử không có cache và bỏ qua thời gian khởi động, xuất ảnh."],
  ask: ["With two available workers, how long can the waits take together?","Có hai chỗ chạy song song thì hai lần chờ cộng lại có thể mất bao lâu?"],
  options: [
    ["About 3 seconds","Khoảng 3 giây"],
    ["About 6 seconds","Khoảng 6 giây"],
    ["About 9 seconds","Khoảng 9 giây"],
    ["Almost zero","Gần như bằng không"]
  ],
  after: "c55b#parallel",
  show: "FROM alpine:3.20 AS a\nRUN sleep 3 && touch /a\nFROM alpine:3.20 AS b\nRUN sleep 3 && touch /b\nFROM alpine:3.20\nCOPY --from=a /a /a\nCOPY --from=b /b /b",
},
{
  kind: "order",
  title: ["Three measurements","Ba phép đo"],
  terms: [],
  answer: [
    ["The first run bypasses cache. The second measures reuse and the third isolates one edit.","Lượt đầu bỏ qua cache. Lượt hai đo khả năng dùng lại và lượt ba tách riêng một lần sửa."],
    ["Editing earlier spoils the baseline. Using the bypass again would hide reuse.","Sửa sớm làm mất mốc đối chiếu. Dùng lại cờ bỏ cache sẽ che khả năng dùng lại."],
    ["Read real time in Bash and total in zsh.","Hãy đọc real trong Bash và total trong zsh."]
  ],
  hints: [
    ["Which run must be unchanged?","Lượt nào cần giữ nguyên?"],
    ["What captures progress?","Thứ gì thu log tiến trình?"]
  ],
  mistakes: [
    ["You compare CPU time. Waiting also matters.","Bạn so thời gian CPU vì muốn đo tốc độ. Thật ra thời gian chờ cũng có giá trị."],
    ["You bypass cache twice. Warm reuse is hidden.","Bạn bỏ cache hai lần vì muốn công bằng. Thật ra không đo được lượt ấm."]
  ],
  story: ["A release engineer needs to distinguish a slow cold build from a slow edit cycle. The file `src/msg` is the only planned change. The engineer starts with an existing Dockerfile and writes the log in the project. The log is excluded by .dockerignore.", "Kỹ sư phát hành cần phân biệt dựng nguội chậm với sửa mã chậm. Chỉ `src/msg` được phép đổi. Kỹ sư đã có Dockerfile và ghi log trong dự án. Tệp log đã được loại bằng .dockerignore."],
  ask: ["Measure cold, repeat unchanged, edit the file, then capture the timed build with its plain log.","Đo lượt nguội, lặp lại nguyên trạng, sửa tệp rồi đo lượt dựng có lưu log dạng chữ."],
  steps: ["time docker build --no-cache -t note:1 .","time docker build -t note:2 .","echo revised > src/msg","time docker build --progress=plain -t note:3 . > edit.log 2>&1"],
},
{
  kind: "manual",
  title: ["A clean lint run","Dọn cảnh báo trước khi dựng"],
  terms: [],
  answer: [
    ["The declaration supplies a default at the point COPY reads it.","Khai báo cấp giá trị mặc định tại chỗ COPY đọc biến."],
    ["Declaring it later cannot fix the earlier reference. A shell variable alone is insufficient.","Khai sau không sửa được chỗ dùng trước. Chỉ đặt biến trong shell chưa đủ."],
    ["Keep checking and building as separate CI steps.","Hãy giữ bước kiểm và dựng riêng trong CI."]
  ],
  hints: [
    ["Which instruction reads SOURCE?","Chỉ thị nào đọc SOURCE?"],
    ["Where does the default belong?","Mặc định nên đặt đâu?"]
  ],
  mistakes: [
    ["You put ARG last. The reference comes first.","Bạn đặt ARG cuối vì muốn gom cấu hình. Thật ra chỗ dùng nằm trước."],
    ["You skip the build. Checking creates no image.","Bạn bỏ bước dựng vì thấy kiểm đã qua. Thật ra lượt kiểm không tạo ảnh."]
  ],
  story: ["A label printer uses a variable in COPY. The check fails before the release and the team wants to keep the variable configurable.", "Máy in nhãn dùng biến trong COPY. Lượt kiểm hỏng trước khi phát hành và nhóm muốn giữ biến tuỳ chỉnh được."],
  lab: "c55a",
  hide: true,
  steps: [
    ["Run `docker build --check ctx` and read the warning.","Chạy `docker build --check ctx` rồi đọc cảnh báo."],
    ["Declare `ARG SOURCE=card` before COPY. Repeat the check.","Khai `ARG SOURCE=card` trước COPY. Kiểm lại."],
    ["Build `dkp-c55a:ok` with label `dkp.lab=c55a` from `ctx`.","Dựng `dkp-c55a:ok` từ `ctx` với nhãn `dkp.lab=c55a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["Uncouple two jobs","Tách hai việc dựng"],
  terms: [],
  answer: [
    ["The two preparation stages can now run together.","Hai stage chuẩn bị giờ có thể chạy cùng lúc."],
    ["Removing a final copy loses a label. Cached steps would hide the waits.","Bỏ lần chép cuối sẽ mất nhãn. Cache sẽ che thời gian chờ."],
    ["Check the dependency graph before trusting a timing difference.","Hãy kiểm quan hệ phụ thuộc trước khi tin chênh lệch thời gian."]
  ],
  hints: [
    ["Which stage needs both labels?","Stage nào cần cả hai nhãn?"],
    ["What does right actually use?","Right thật sự dùng gì?"]
  ],
  mistakes: [
    ["You delete the final copy. A label is lost.","Bạn xoá lần chép cuối vì muốn bỏ phụ thuộc. Thật ra mất một nhãn."],
    ["You time a warm build. It may skip both waits.","Bạn đo lượt ấm vì muốn nhanh. Thật ra có thể bỏ qua cả hai lần chờ."]
  ],
  story: ["A team prepares two labels. The second job unnecessarily reads the first label. Both labels must reach the result.", "Nhóm chuẩn bị hai nhãn. Việc thứ hai đọc nhãn đầu dù không cần. Cả hai nhãn phải tới kết quả."],
  lab: "c55b",
  hide: true,
  steps: [
    ["Find the dependency in stage `right`.","Tìm dòng tạo phụ thuộc ở stage `right`."],
    ["Remove it and keep both final copies. Use plain progress and `--no-cache` to watch the two waits.","Bỏ dòng đó, giữ hai lần chép cuối. Dùng tiến trình dạng chữ và `--no-cache` để xem hai lần chờ."],
    ["Build `dkp-c55b:ok` with label `dkp.lab=c55b` from `ctx`.","Dựng `dkp-c55b:ok` từ `ctx` với nhãn `dkp.lab=c55b`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "incident",
  title: ["A slow compiler on one machine","Biên dịch chậm trên một máy"],
  terms: ["amd64"],
  answer: [
    ["Run the same CPU task on both platforms with cache bypassed.","Hãy chạy cùng tác vụ CPU trên hai nền tảng và bỏ qua cache."],
    ["Registry access and transfer are not the slow steps. A warm run might skip compilation altogether.","Truy cập kho và chuyển tệp không phải bước chậm. Lượt ấm có thể bỏ qua biên dịch."],
    ["Use a native build stage with cross compilation when supported.","Hãy dùng stage dựng chạy trực tiếp và biên dịch chéo nếu hỗ trợ."]
  ],
  hints: [
    ["What work consumes CPU?","Việc nào ăn CPU?"],
    ["Which condition must stay fixed?","Điều kiện nào cần giữ nguyên?"]
  ],
  mistakes: [
    ["You clear cache repeatedly. Emulation remains.","Bạn xoá cache nhiều lần vì nghĩ cache hỏng. Thật ra giả lập vẫn còn."],
    ["You compare different projects. The workload changes.","Bạn so hai dự án vì muốn có số liệu. Thật ra khối lượng việc đã đổi."]
  ],
  story: ["A team builds an amd64 image on two machines with empty caches. The arm64 machine emulates amd64 and only the CPU-heavy compiler is much slower.", "Nhóm dựng ảnh amd64 trên hai máy có cache rỗng. Máy arm64 giả lập amd64 và chỉ bước biên dịch nặng CPU chậm hơn nhiều."],
  ask: ["Which test isolates emulation?","Phép thử nào tách riêng ảnh hưởng của giả lập?"],
  options: [
    ["Compare native and emulated builds on the same machine","So dựng gốc và giả lập trên cùng máy"],
    ["Change the registry password","Đổi mật khẩu kho ảnh"],
    ["Remove source files from context","Bỏ mã nguồn khỏi ngữ cảnh"],
    ["Compare a warm build with a cold build","So lượt ấm với lượt nguội"]
  ],
  show: "docker version --format '{{.Server.Arch}}'",
},
{
  kind: "interview",
  title: ["Where the seconds went","Thời gian mất ở đâu"],
  terms: [],
  answer: [
    ["I timed a cold run, a repeat with unchanged files and a run after one source edit. On our worker only the cold and edited runs were slow. The plain log showed a long install after a broad copy and a costly image export. I moved the manifest copy ahead of the install and tested again. That added a few lines to maintain when inputs changed. I checked context transfer, build flags and architecture too, then measured the export separately before changing the final image.","Em đo lượt nguội, lượt không sửa gì và lượt sau khi sửa một tệp. Máy nhóm em chỉ chậm ở lượt nguội và lượt sửa. Log dạng chữ cho thấy bước cài sau lần chép cả thư mục tốn nhiều thời gian, xuất ảnh cũng chậm. Em dời bản khai lên trước bước cài rồi thử lại. Điểm trừ là phải bảo trì thêm vài dòng khi đầu vào đổi. Em kiểm cả ngữ cảnh, cờ dựng, kiến trúc rồi đo riêng bước xuất trước khi sửa ảnh cuối."]
  ],
  hints: [
    ["Which run isolates the edit?","Lượt nào tách riêng lần sửa?"],
    ["Which line is outside the recipe?","Dòng nào nằm ngoài Dockerfile?"]
  ],
  mistakes: [
    ["You read only the total. Export time is hidden.","Bạn chỉ đọc tổng thời gian vì muốn nhanh. Thật ra khó thấy chi phí xuất ảnh."],
    ["You optimize a tiny step. The long step dominates.","Bạn tối ưu bước nhỏ vì dễ sửa. Thật ra bước dài mới chiếm phần lớn thời gian."]
  ],
  ask: ["How do you diagnose a build that feels slow after every edit?","Bạn chẩn đoán lượt dựng chậm sau mỗi lần sửa thế nào?"],
  rubric: [
    ["Takes three measurements","Đo ba lượt"],
    ["Finds a costly job","Tìm việc tốn thời gian"],
    ["Explains the change","Giải thích thay đổi"],
    ["Measures again","Đo lại"]
  ],
  follow: ["What if the unchanged build is slow too?","Nếu lượt giữ nguyên cũng chậm thì sao?"],
  followAnswer: ["Look for a changing argument, generated files, forced cache bypass or slow metadata requests.","Hãy tìm tham số hay đổi, tệp tự sinh, cờ bỏ cache hoặc truy vấn thông tin ảnh chậm."],
},
]
