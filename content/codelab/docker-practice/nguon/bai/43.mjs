export default [
{
  kind: "read",
  title: ["The printed placeholder","Dấu đô la trên phiếu"],
  terms: [],
  answer: [
    ["The command array starts with `echo`. No shell expands the dollar sign.","Mảng lệnh bắt đầu bằng `echo`. Không có shell khai triển dấu đô la."],
    ["The variable exists and the option precedes the image. BuildKit stores the literal argument in CMD.","Biến có sẵn và tuỳ chọn đứng trước ảnh. BuildKit lưu nguyên tham số trong CMD."],
    ["For a dynamic message use a script or explicitly call `sh -c`.","Muốn in nội dung thay đổi, hãy dùng script hoặc gọi rõ `sh -c`."]
  ],
  hints: [
    ["Look at the first array element.","Xem phần tử đầu mảng."],
    ["Who reads dollar signs?","Ai hiểu dấu đô la?"]
  ],
  mistakes: [
    ["You change the default. The argument stays literal.","Bạn đổi giá trị mặc định vì nghĩ biến rỗng. Thật ra tham số vẫn là chữ nguyên văn."],
    ["You remove the flag. That changes only the variable.","Bạn bỏ cờ chạy vì nghĩ nó cản shell. Thật ra chỉ giá trị biến đổi."]
  ],
  story: ["A ticket printer should show a queue name. The tester checks the image command and runs it with a queue of her own.", "Máy in vé cần ghi tên hàng chờ. Người thử xem lệnh trong ảnh rồi chạy với tên hàng chờ tự chọn."],
  ask: ["What explains the printed text?","Vì sao phiếu in như vậy?"],
  options: [
    ["The argument goes straight to echo","Tham số đi thẳng tới echo"],
    ["The image has no queue variable","Ảnh không có biến hàng chờ"],
    ["The run option is too late","Tuỳ chọn chạy đặt quá muộn"],
    ["The shell expands the default at build time","Shell khai triển giá trị mặc định lúc dựng"]
  ],
  show: "c43a#doc",
},
{
  kind: "predict",
  title: ["The silent switch","Công tắc im lặng"],
  terms: ["ENTRYPOINT","CMD"],
  answer: [
    ["The shell runs `echo daily`. The command string never reads extra arguments.","Shell chạy `echo daily`. Chuỗi lệnh không đọc tham số thêm."],
    ["The new word replaces weekly but is not appended to echo. The default is unused too.","Chữ mới thay weekly nhưng không nối vào echo. Giá trị mặc định cũng không được dùng."],
    ["For adjustable arguments use an exec array for ENTRYPOINT. When you set a new ENTRYPOINT in a child recipe, restate any inherited CMD you still need.","Với tham số tuỳ chỉnh, hãy dùng mảng exec cho ENTRYPOINT. Khi đặt ENTRYPOINT mới trong ảnh con, hãy khai lại CMD cần dùng vì CMD kế thừa bị xoá."]
  ],
  hints: [
    ["What is inside the shell command?","Chuỗi lệnh của shell chứa gì?"],
    ["Does it refer to arguments?","Nó có dùng tham số không?"]
  ],
  mistakes: [
    ["You expect a suffix. The shell ignores it.","Bạn chờ chữ mới ở cuối vì quen dạng exec. Thật ra shell bỏ qua chữ đó."],
    ["You edit only CMD. The shell still prints daily.","Bạn chỉ sửa CMD vì nghĩ lỗi do mặc định. Thật ra shell vẫn in daily."]
  ],
  story: ["A meter uses a shell form ENTRYPOINT. The operator tries to switch modes by adding a word after the image name.", "Đồng hồ đo dùng ENTRYPOINT dạng shell. Người vận hành thử đổi chế độ bằng cách thêm một chữ sau tên ảnh."],
  ask: ["Which text appears?","Chữ nào xuất hiện?"],
  options: ["daily","weekly","monthly","daily monthly"],
  after: "c43b#shell",
  show: "ENTRYPOINT echo daily\nCMD [\"weekly\"]\n$ docker run meter monthly",
},
{
  kind: "order",
  title: ["An empty shell","Vào shell với lệnh riêng"],
  terms: [],
  answer: [
    ["The override clears the default CMD. Each run supplies a new shell command.","Lệnh thay thế xoá CMD mặc định. Mỗi lượt chạy cấp lệnh mới cho shell."],
    ["Adding `ls` alone would send it to the exporter. Inspect reads the image before either run.","Chỉ thêm `ls` thì trình xuất nhận chữ đó. Inspect đọc ảnh trước hai lượt chạy."],
    ["Check inherited settings too. An image with neither CMD nor ENTRYPOINT needs a command on the run line.","Hãy kiểm cả cấu hình kế thừa. Ảnh thiếu cả CMD lẫn ENTRYPOINT cần lệnh trên dòng docker run."]
  ],
  hints: [
    ["Which field is fixed?","Trường nào cố định?"],
    ["What does sh need after -c?","Sau -c, sh cần gì?"]
  ],
  mistakes: [
    ["You pass sh as an argument. The exporter still starts.","Bạn truyền sh sau tên ảnh vì nghĩ đó là lệnh mới. Thật ra trình xuất vẫn chạy."],
    ["You omit the new command. CMD has been cleared.","Bạn bỏ lệnh mới vì trông chờ CMD. Thật ra CMD đã bị xoá."]
  ],
  story: ["A report image runs an exporter by default. A reviewer wants to see both configured arrays and then inspect the folder without starting the exporter.", "Ảnh báo cáo mặc định chạy trình xuất dữ liệu. Người duyệt cần xem hai mảng cấu hình rồi kiểm thư mục mà không khởi động trình xuất."],
  ask: ["Read ENTRYPOINT, read CMD, print the working folder with an override, then list its contents the same way.","Đọc ENTRYPOINT, đọc CMD, dùng lệnh thay thế để in thư mục làm việc rồi liệt kê nội dung theo cách đó."],
  steps: ["docker image inspect report --format '{{json .Config.Entrypoint}}'","docker image inspect report --format '{{json .Config.Cmd}}'","docker run --rm --entrypoint sh report -c pwd","docker run --rm --entrypoint sh report -c ls"],
},
{
  kind: "manual",
  title: ["A greeting per shift","Lời chào theo ca"],
  terms: [],
  answer: [
    ["The last CMD wins. The explicit shell expands SHIFT at runtime and exec hands over the process.","CMD cuối thắng. Shell được gọi rõ ràng để khai triển SHIFT lúc chạy rồi exec bàn giao tiến trình."],
    ["A plain JSON argument keeps the dollar sign. Single quotes around array elements are invalid JSON.","Tham số JSON thông thường giữ dấu đô la. Nháy đơn quanh phần tử mảng sai cú pháp JSON."],
    ["Try a value with spaces when the shift name comes from a form.","Hãy thử cả tên ca chứa dấu cách nếu lấy từ biểu mẫu."]
  ],
  hints: [
    ["Which CMD survives?","CMD nào còn hiệu lực?"],
    ["Who expands SHIFT?","Ai khai triển SHIFT?"]
  ],
  mistakes: [
    ["You fix the first CMD. The last one wins.","Bạn sửa CMD đầu vì thấy nó trước. Thật ra CMD cuối mới có hiệu lực."],
    ["You use single quotes. JSON needs double quotes.","Bạn dùng nháy đơn vì quen viết shell. Thật ra JSON cần nháy kép."]
  ],
  story: ["A receptionist sets `SHIFT` when a shift begins. Two CMD lines survived a merge and the last one prints a placeholder.", "Lễ tân đặt `SHIFT` khi bắt đầu ca. Sau khi ghép mã còn hai dòng CMD và dòng cuối in nguyên tên biến."],
  lab: "c43a",
  hide: true,
  steps: [
    ["Read the recipe and identify the effective CMD.","Đọc Dockerfile và xác định CMD có hiệu lực."],
    ["Keep one JSON CMD that uses `sh -c` and `exec` to print the value of SHIFT.","Giữ một CMD dạng JSON dùng `sh -c` và `exec` để in giá trị SHIFT."],
    ["Build `dkp-c43a:ok` with label `dkp.lab=c43a` and try `-e SHIFT=late`.","Dựng `dkp-c43a:ok` với nhãn `dkp.lab=c43a` rồi thử `-e SHIFT=late`."]
  ],
},
{
  kind: "manual",
  title: ["Pass on the arguments","Bàn giao nguyên tham số"],
  terms: ["stderr"],
  answer: [
    ["`exec \"$@\"` preserves each argument and gives the job PID 1. The test runs before handover.","`exec \"$@\"` giữ từng tham số và giao PID 1 cho công việc. Phép kiểm chạy trước bàn giao."],
    ["Without quotes the name splits. Without exec the shell can stay. A hardcoded job ignores overrides.","Thiếu nháy thì tên bị tách. Thiếu exec thì shell có thể ở lại. Viết cứng lệnh sẽ bỏ qua phần thay thế."],
    ["Separate setup messages from machine-readable output.","Hãy tách thông báo chuẩn bị khỏi kết quả dành cho máy đọc."]
  ],
  hints: [
    ["Which stream carries the notice?","Thông báo đi theo luồng nào?"],
    ["How many arguments contain pages?","Có mấy tham số chứa chữ pages?"]
  ],
  mistakes: [
    ["You hardcode the job. The override is lost.","Bạn viết cứng lệnh in vì thấy mặc định đúng. Thật ra lệnh thay thế bị bỏ qua."],
    ["You remove quotes. The job splits.","Bạn bỏ nháy vì nghĩ mỗi chữ là một tham số. Thật ra tên việc bị tách."]
  ],
  story: ["A print worker checks a starter file before taking a job. Its script must keep the default job and also accept a replacement with spaces.", "Tiến trình in kiểm tệp khởi động trước khi nhận việc. Script phải giữ được việc mặc định và nhận cả lệnh thay thế có dấu cách."],
  lab: "c43b",
  hide: true,
  steps: [
    ["Read `ctx/start` and the recipe.","Đọc `ctx/start` và Dockerfile."],
    ["Stop on a failed test, write the notice to stderr and replace the shell with the supplied command.","Dừng nếu test hỏng, ghi thông báo ra stderr rồi thay shell bằng lệnh được truyền."],
    ["Build `dkp-c43b:ok` with label `dkp.lab=c43b` and try `printf \"<%s>\" \"two pages\"` as a replacement.","Dựng `dkp-c43b:ok` với nhãn `dkp.lab=c43b` rồi thử lệnh thay thế `printf \"<%s>\" \"two pages\"`."]
  ],
},
{
  kind: "incident",
  title: ["A hidden byte","Một byte khó thấy"],
  terms: ["CRLF"],
  answer: [
    ["CRLF leaves a carriage return in the interpreter name. LF removes that byte.","CRLF để lại ký tự xuống dòng trong tên trình thông dịch. LF bỏ byte đó."],
    ["Permissions are already set. A different shell or directory cannot correct the stored path.","Quyền đã đủ. Thêm shell hay đổi thư mục đều không sửa đường dẫn đã ghi."],
    ["Set `*.sh text eol=lf` in `.gitattributes` for shared scripts.","Hãy đặt `*.sh text eol=lf` trong `.gitattributes` cho script dùng chung."]
  ],
  hints: [
    ["Look at the two final bytes.","Xem hai byte cuối."],
    ["What reads the first line?","Ai đọc dòng đầu?"]
  ],
  mistakes: [
    ["You change permissions. The extra byte stays.","Bạn đổi quyền vì thấy script không chạy. Thật ra byte thừa vẫn còn."],
    ["You fix the local file only. The image stays old.","Bạn chỉ sửa tệp trên máy vì nghĩ ảnh đọc lại tệp. Thật ra ảnh vẫn giữ bản cũ."]
  ],
  story: ["A script works until a colleague saves it on Windows. It is executable and `/bin/sh` exists. A byte dump shows a possible CRLF ending with `0d 0a`.", "Script chạy được đến khi đồng nghiệp lưu trên Windows. Tệp có quyền chạy và `/bin/sh` tồn tại. Dòng đầu có dấu hiệu dùng CRLF vì kết thúc bằng `0d 0a`."],
  ask: ["Which repair keeps direct execution?","Sửa thế nào để vẫn chạy trực tiếp?"],
  options: [
    ["Save with LF and rebuild","Lưu kiểu LF rồi dựng lại"],
    ["Set execute permission again","Cấp lại quyền chạy"],
    ["Install a second shell","Cài thêm shell"],
    ["Change the working directory","Đổi thư mục làm việc"]
  ],
  show: "#!/bin/sh",
},
{
  kind: "interview",
  title: ["Starting without a wrapper","Chạy thẳng chương trình"],
  terms: [],
  answer: [
    ["I checked a queue worker with ps and found npm as PID 1 and Node underneath it. The npm version we used did forward the stop signal, but that extra process still took memory and hid the real command. I read the start script and ran Node directly with an exec array. I then stopped a worker during a test job and checked its final log. The downside is that we must keep the command in sync with changes to the package script.","Em xem ps của tiến trình xử lý hàng đợi và thấy npm giữ PID 1, bên dưới mới là Node. Bản npm nhóm em dùng có chuyển tín hiệu dừng nhưng tiến trình phụ vẫn tốn RAM và che lệnh thật. Em đọc script khởi động, gọi thẳng Node bằng mảng exec rồi thử dừng giữa một công việc và xem log cuối. Điểm trừ là phải cập nhật lệnh trong Dockerfile mỗi khi nhóm đổi script trong gói."]
  ],
  hints: [
    ["Which process takes signals?","Tiến trình nào nhận tín hiệu?"],
    ["What might the package script do first?","Script trong gói có thể làm gì trước?"]
  ],
  mistakes: [
    ["You assume npm always drops signals. Versions vary.","Bạn quy hết cho npm vì nhớ lỗi bản cũ. Thật ra hành vi tuỳ phiên bản."],
    ["You skip the start script. It may prepare files.","Bạn bỏ qua script vì nghĩ chỉ gọi Node. Thật ra nó có thể chuẩn bị tệp."]
  ],
  ask: ["Why would you replace npm start in a production image?","Vì sao bạn muốn thay npm start trong ảnh chạy thật?"],
  rubric: [
    ["Checks the real process","Kiểm tiến trình thật"],
    ["Tests signals","Thử tín hiệu"],
    ["Names the extra cost","Nêu chi phí"],
    ["Checks the script","Kiểm script"]
  ],
  follow: ["Is shell form always slow to stop?","Dạng shell lúc nào cũng dừng chậm à?"],
  followAnswer: ["No. Some shells replace themselves with the last command. Check PID 1 on the actual base.","Không. Có shell tự thay bằng lệnh cuối. Hãy kiểm PID 1 trên đúng ảnh nền."],
},
]
