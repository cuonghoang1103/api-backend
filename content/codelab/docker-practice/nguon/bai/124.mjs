// 12.4
export default [
{ kind:"read",
  title:["The line above","Dòng ở phía trên"],
  terms:["BuildKit"],
  story:["A report build fails in BuildKit. The operator reads the plain progress log from the bottom up.","Lượt dựng báo cáo lỗi trong BuildKit. Người trực đọc log ở chế độ plain từ dưới lên."],
  ask:["Which detail points to the first fix?","Chi tiết nào chỉ ra chỗ cần sửa trước?"],
  answer:[
    ["The error above the final summary names the module that Node tried to load.","Lỗi phía trên dòng tổng kết nêu module mà Node tìm nạp."],
    ["A duration and a step number locate a run. The tag names its result. None identifies the missing file.","Thời gian và số thứ tự giúp tìm bước chạy. Tag đặt tên kết quả. Chúng không chỉ ra tệp thiếu."],
    ["Keep the lines above the final error in CI reports.","Giữ các dòng phía trên lỗi cuối trong báo cáo CI."]],
  hints:[
    ["Find the first Node error.","Tìm lỗi Node đầu tiên."],
    ["Read the path carefully.","Đọc kỹ đường dẫn."]],
  mistakes:[
    ["You read only the last line.","Bạn chỉ đọc dòng cuối vì thấy chữ ERROR. Thật ra nguyên nhân nằm phía trên."],
    ["You retag the image.","Bạn đổi tag vì nghĩ trùng tên. Thật ra bản dựng chưa tới bước đó."]],
  options:[
    ["The missing module name","Tên module bị thiếu"],
    ["The build duration","Thời gian dựng"],
    ["The final image tag","Tag của ảnh cuối"],
    ["The last progress number","Số thứ tự bước cuối"]],
  show:"c124a#build",
  difficulty:"MEDIUM" },
{ kind:"predict",
  title:["A different root","Gốc dựng khác"],
  terms:["build context"],
  story:["A repository has config.json at its root and a Dockerfile in ops. The command runs from the root. The build context has no ignore rules.","Kho mã có config.json ở gốc và Dockerfile trong ops. Lệnh chạy từ gốc. Ngữ cảnh dựng không có quy tắc loại trừ."],
  ask:["Where does COPY look?","COPY tìm ở đâu?"],
  answer:[
    ["The final dot selects the repository root as context.","Dấu chấm cuối chọn gốc kho mã làm ngữ cảnh."],
    ["The Dockerfile directory and destination do not select the source. The parent directory lies outside the context.","Thư mục Dockerfile và đích không chọn nguồn. Thư mục cha nằm ngoài ngữ cảnh."],
    ["Put the ignore file at the context root unless using a Dockerfile-specific rule.","Đặt tệp loại trừ ở gốc ngữ cảnh trừ khi dùng quy tắc riêng cho Dockerfile."]],
  hints:[
    ["Read the last argument.","Đọc đối số cuối."],
    ["Which path is the destination?","Đường nào là đích?"]],
  mistakes:[
    ["You move the file.","Bạn chuyển tệp vì Dockerfile ở ops. Thật ra nguồn tính từ ngữ cảnh."],
    ["You read the destination.","Bạn đọc đích vì thấy đường tuyệt đối. Thật ra đó là đường trong ảnh."]],
  options:["./config.json","./ops/config.json","/app/config.json","../config.json"],
  show:"COPY config.json /app/\ndocker build -f ops/Dockerfile .",
  difficulty:"MEDIUM" },
{ kind:"order",
  title:["Inside the failed build","Bên trong bản dựng lỗi"],
  terms:[],
  story:["The release engineer has a src stage that copies files and a later build stage that fails. She wants plain logs, the src image, a listing and a replay of the failing command. The command runs node src/index.js from the working directory of the src stage. The engineer wants to compare its output with the original log.","Kỹ sư phát hành có tầng src chép tệp và tầng build phía sau bị lỗi. Bạn ấy muốn xem log plain, dựng ảnh src, liệt kê tệp rồi chạy lại lệnh lỗi. Lệnh chạy node src/index.js từ thư mục làm việc của tầng src. Kỹ sư muốn so kết quả với log ban đầu."],
  ask:["Order the commands. Continue after the expected build failure.","Xếp lệnh. Tiếp tục sau lỗi dựng đã biết."],
  answer:[
    ["The target stops before the failing instruction. The debug image lets you inspect and replay the command.","Đích src dừng trước chỉ thị lỗi. Ảnh debug cho phép xem tệp và chạy lại lệnh."],
    ["Targeting build would hit the same failure. The failed full build cannot supply a new runnable image.","Chọn đích build sẽ gặp lại lỗi. Lượt dựng đầy đủ đã trượt nên không cấp ảnh mới chạy được."],
    ["Separate source preparation from compilation for easier inspection.","Tách bước chuẩn bị mã khỏi biên dịch để dễ kiểm."]],
  hints:[
    ["Which stage completes?","Tầng nào hoàn tất?"],
    ["Which tag can run?","Tag nào chạy được?"]],
  mistakes:[
    ["You target build.","Bạn chọn build vì lỗi ở đó. Thật ra tầng này chưa hoàn tất."],
    ["You run full.","Bạn chạy full vì đã đặt tag. Thật ra tag có thể vẫn trỏ bản cũ."]],
  steps:["docker build --progress=plain -t job:full .","docker build --target src -t job:debug .","docker run --rm job:debug ls src","docker run --rm job:debug node src/index.js"] },
{ kind:"manual",
  title:["Case matters","Chữ hoa chữ thường"],
  terms:["CI"],
  story:["A report passes a local test on a case-insensitive disk. CI fails inside a Linux image. Setup keeps the same files in a small build context.","Báo cáo chạy trên đĩa không phân biệt hoa thường. CI lỗi trong ảnh Linux. Setup giữ cùng bộ tệp trong ngữ cảnh dựng nhỏ."],
  lab:"c124a",
  steps:[
    ["Read failed.txt and inspect the src stage with bash inspect.sh.","Đọc failed.txt rồi xem tầng src bằng bash inspect.sh."],
    ["Correct the import in index.js to match the actual filename.","Sửa lệnh nhập trong index.js cho khớp tên tệp thật."],
    ["Run bash build.sh and test the resulting image.","Chạy bash build.sh rồi thử ảnh kết quả."]],
  answer:[
    ["Linux distinguishes the two spellings. The copied file and requested module must agree.","Linux phân biệt hai cách viết. Tệp đã chép và module được gọi phải trùng tên."],
    ["A local bind mount can inherit the host rules. Rebuilding without changing the name repeats the error.","Gắn thư mục máy có thể giữ quy tắc của máy. Dựng lại mà chưa sửa tên sẽ lặp lỗi."],
    ["Run the build on a clean Linux filesystem in CI.","Chạy bản dựng trên hệ thống tệp Linux sạch trong CI."]],
  hints:[
    ["Compare capital letters.","So chữ hoa."],
    ["Inspect the copied files.","Xem tệp đã chép."]],
  mistakes:[
    ["You clear cache.","Bạn xoá cache vì nghi tầng cũ. Thật ra tên trong mã vẫn sai."],
    ["You test on the host.","Bạn thử trên máy vì tiện hơn. Thật ra đĩa máy có thể bỏ qua khác biệt."]],
  hide:true,
  phut:20 },
{ kind:"manual",
  title:["The excluded rate table","Bảng giá bị loại"],
  terms:["build context"],
  story:["A build cannot copy rates.csv even though it exists. The team wants the rate table in the image and draft.csv excluded from the build context.","Bản dựng không chép được rates.csv dù tệp tồn tại. Nhóm cần bảng giá trong ảnh và muốn loại draft.csv khỏi ngữ cảnh dựng."],
  lab:"c124b",
  steps:[
    ["Read failed.txt and .dockerignore.","Đọc failed.txt và .dockerignore."],
    ["Keep the CSV exclusion but add an exception for rates.csv.","Giữ quy tắc loại CSV nhưng thêm ngoại lệ cho rates.csv."],
    ["Run bash build.sh and inspect the resulting file list.","Chạy bash build.sh rồi xem danh sách tệp kết quả."]],
  answer:[
    ["The last matching rule wins. A negated rule can restore a single file.","Quy tắc khớp cuối cùng quyết định. Quy tắc phủ định có thể đưa một tệp trở lại."],
    ["Removing the entire rule also sends the draft. Changing the destination never restores an excluded source.","Bỏ cả quy tắc sẽ gửi cả bản nháp. Đổi đích không đưa lại được nguồn đã loại."],
    ["Review the build context before sending it to a remote builder.","Duyệt ngữ cảnh trước khi gửi tới bộ dựng từ xa."]],
  hints:[
    ["Look for a wildcard.","Tìm ký tự đại diện."],
    ["Put the exception last.","Đặt ngoại lệ cuối."]],
  mistakes:[
    ["You remove all rules.","Bạn bỏ hết quy tắc vì muốn COPY chạy được. Thật ra bản nháp cũng lọt vào."],
    ["You change COPY.","Bạn đổi COPY vì thấy lỗi ở đó. Thật ra nguồn vẫn bị loại."]],
  hide:true,
  phut:20 },
{ kind:"incident",
  title:["A cold runner","Máy dựng chưa có cache"],
  terms:["CI"],
  difficulty:"HARD",
  story:["CI builds two services at the same time using the same locked inputs on every run. Both pass alone but together one exits 137 and the runner reports a memory kill. The team wants to test one change before buying a bigger machine. They can accept a longer build during the investigation.","CI dựng hai dịch vụ cùng lúc với đầu vào đã ghim giống nhau qua mọi lượt. Từng bản dựng riêng đều qua nhưng khi chạy chung một bên thoát 137 và máy báo có tiến trình bị giết vì thiếu RAM. Nhóm muốn thử đúng một thay đổi trước khi mua máy lớn hơn. Họ chấp nhận dựng lâu hơn trong lúc điều tra."],
  ask:["Which change tests the leading cause while preserving the inputs of both builds?","Thay đổi nào kiểm được nguyên nhân đáng nghi nhất mà vẫn giữ đầu vào của cả hai lượt dựng?"],
  answer:[
    ["The simultaneous memory peaks can exceed the runner budget. Serial builds isolate that factor.","Hai đỉnh RAM cùng lúc có thể vượt ngân sách máy dựng. Dựng tuần tự giúp tách yếu tố này."],
    ["Changing bases adds variables. TLS and path names do not fit the kill evidence.","Đổi nền thêm biến số. TLS và tên đường dẫn không khớp dấu vết bị giết."],
    ["Measure peak use before increasing parallelism again.","Đo đỉnh tài nguyên trước khi tăng mức song song trở lại."]],
  hints:[
    ["Compare the two runs.","So hai lượt dựng."],
    ["Where was the limit?","Trần nằm ở đâu?"]],
  mistakes:[
    ["You change runtime limits.","Bạn đổi trần lúc chạy vì thấy 137. Thật ra lỗi nằm ở máy dựng."],
    ["You blame cache.","Bạn đổ cho cache vì máy mới. Thật ra chạy riêng đã qua."]],
  options:[
    ["Build one service at a time","Dựng lần lượt từng dịch vụ"],
    ["Change both base images","Đổi cả hai ảnh nền"],
    ["Disable TLS verification","Tắt kiểm chứng TLS"],
    ["Rename both source trees","Đổi tên cả hai cây mã"]] },
{ kind:"incident",
  title:["A stale dictionary","Từ điển cũ trong bản dựng"],
  terms:["BuildKit"],
  difficulty:"HARD",
  story:["A search team downloads a dictionary in a RUN step. The URL and Dockerfile stayed the same but the file at that URL changed yesterday. BuildKit reused the step and the search image still uses the old words.","Nhóm tìm kiếm tải từ điển ở bước RUN. URL và Dockerfile giữ nguyên nhưng tệp ở URL đó đổi hôm qua. BuildKit dùng lại bước này nên ảnh tìm kiếm vẫn dùng từ cũ."],
  ask:["The team wants to keep the build cache for unchanged steps. How can they make a change in the dictionary invalidate the download step?","Nhóm muốn giữ cache cho những bước không đổi. Làm sao để khi từ điển thay đổi, bước tải từ điển sẽ được dựng lại?"],
  answer:[
    ["A version or checksum used by RUN changes its cache key. Verify the downloaded bytes against the checksum.","Phiên bản hoặc mã kiểm dùng trong RUN làm đổi khoá cache. Hãy đối chiếu nội dung tải về với mã kiểm."],
    ["The final tag and output folder do not change the instruction. A later label cannot invalidate an earlier layer.","Tag cuối và thư mục đầu ra không đổi chỉ thị. Nhãn đặt sau không làm mất hiệu lực tầng trước."],
    ["A clean build can confirm the suspicion. A pinned input keeps later builds reproducible.","Dựng sạch giúp kiểm giả thuyết. Ghim đầu vào giúp các lượt sau tái lập được."]],
  hints:[
    ["What does the builder see?","Bộ dựng nhìn thấy gì?"],
    ["Which input changed outside the build?","Đầu vào nào đổi bên ngoài lượt dựng?"]],
  mistakes:[
    ["You change the tag.","Bạn đổi tag vì muốn lấy bản mới. Thật ra bước RUN vẫn trúng cache."],
    ["You add a label last.","Bạn thêm nhãn cuối vì muốn đổi ảnh. Thật ra tầng tải vẫn được dùng lại."]],
  options:[
    ["Use a versioned input in the download step","Dùng đầu vào có phiên bản ở bước tải"],
    ["Change the final image tag on every build","Đổi tag ảnh cuối trong mỗi lần dựng"],
    ["Put a new label after the download","Thêm nhãn mới sau bước tải"],
    ["Run the same build with a different output folder","Dựng lại với thư mục đầu ra khác"]] },
{ kind:"interview",
  title:["A green laptop","Máy cá nhân dựng xanh"],
  terms:["CI"],
  ask:["How do you reproduce a build that fails only in CI?","Bạn tái hiện bản dựng chỉ hỏng trên CI thế nào?"],
  answer:[
    ["I checked out the same commit in a clean folder and used the runner platform and build context. A teammate had an untracked settings file, so the local build could copy it and CI could not. I checked the file list and ignore rules before testing without cache. A clean rebuild took longer, but it removed a source of confusion. If the failure persisted I compared runner memory, network access and the availability of private dependencies. I ran the final image before approving it.","Em lấy đúng commit vào thư mục sạch rồi dùng nền tảng và ngữ cảnh của máy dựng. Một bạn có tệp cấu hình chưa được theo dõi nên máy cá nhân chép được còn CI thì thiếu. Em xem danh sách tệp và quy tắc loại trừ trước khi thử bỏ cache. Dựng sạch lâu hơn nhưng giúp loại một nguồn gây nhầm. Nếu lỗi còn, em so RAM, đường mạng và khả năng lấy phụ thuộc riêng. Em chạy ảnh cuối trước khi duyệt."]],
  rubric:[
    ["Matches inputs","Khớp đầu vào"],
    ["Tests cache","Thử cache"],
    ["Runs the image","Chạy ảnh"]],
  follow:["Why run the image after a clean build?","Sao phải chạy ảnh sau khi dựng sạch?"],
  followAnswer:["A runtime loader can still fail on a copied binary.","Bộ nạp lúc chạy vẫn có thể lỗi với tệp nhị phân vừa chép."],
  hints:[
    ["Start from a clean tree.","Bắt đầu từ cây mã sạch."],
    ["Compare machines.","So hai máy."]],
  mistakes:[
    ["You trust the local folder.","Bạn tin thư mục máy mình vì dựng được. Thật ra có thể còn tệp chưa theo dõi."],
    ["You skip startup.","Bạn bỏ thử khởi động vì dựng xanh. Thật ra ảnh có thể thiếu bộ nạp."]] },
]
