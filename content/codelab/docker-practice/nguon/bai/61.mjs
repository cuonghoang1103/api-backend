export default [
{
  kind: "read",
  title: ["The unused test","Bài kiểm thử bị bỏ qua"],
  terms: [],
  answer: [
    ["The final copy reads only prep. BuildKit skips test.","Lần chép cuối chỉ đọc prep. BuildKit bỏ qua test."],
    ["A cached test would still be a dependency. A failed RUN cannot be repaired by COPY or delayed until export.","Test dùng cache vẫn phải là phụ thuộc. RUN hỏng không được sửa bằng COPY hay dời tới lúc xuất ảnh."],
    ["Require a separate test target in CI.","Hãy bắt buộc dựng target test riêng trong CI."]
  ],
  hints: [
    ["Follow COPY backwards.","Lần ngược từ COPY."],
    ["Is test an ancestor?","Test có nằm trên đường phụ thuộc không?"]
  ],
  mistakes: [
    ["You trust file order. Dependencies decide.","Bạn tin thứ tự tệp vì thấy test đứng trước. Thật ra phụ thuộc mới quyết định."],
    ["You blame cache. The stage is unused.","Bạn đổ cho cache vì thấy dựng xanh. Thật ra stage đó không được dùng."]
  ],
  story: ["A release recipe contains a failing test stage. The maintainer compares it with the default build log to see why the release succeeds.", "Dockerfile phát hành có stage kiểm thử chắc chắn hỏng. Người bảo trì đối chiếu log dựng mặc định để biết vì sao vẫn thành công."],
  ask: ["Why did the build succeed?","Vì sao dựng thành công?"],
  options: [
    ["The final stage does not need test","Stage cuối không cần test"],
    ["The test passed from cache","Kiểm thử đã qua nhờ cache"],
    ["The test ran after export","Kiểm thử chạy sau khi xuất ảnh"],
    ["COPY reset the exit code","COPY đặt lại mã thoát"]
  ],
  show: "c61a#doc",
},
{
  kind: "predict",
  title: ["A borrowed folder","Thư mục kế thừa"],
  terms: [],
  answer: [
    ["Dev inherits tools and adds the file.","Dev kế thừa tools rồi thêm tệp."],
    ["Prod copies the earlier directory from tools. The dev write does not change its parent.","Prod chép thư mục từ tools. Thay đổi ở dev không sửa stage cha."],
    ["Check the named source when adding a debug variant.","Hãy kiểm tên nguồn khi thêm bản gỡ lỗi."]
  ],
  hints: [
    ["Which stage writes the file?","Stage nào ghi tệp?"],
    ["Which stage supplies prod?","Stage nào cấp dữ liệu cho prod?"]
  ],
  mistakes: [
    ["You expect inheritance backwards. Parents are unchanged.","Bạn trông chờ kế thừa ngược vì thấy cùng thư mục. Thật ra stage cha vẫn giữ nguyên."],
    ["You read the last COPY as dev. Its source is tools.","Bạn đọc nhầm nguồn là dev vì thấy nó ngay trên. Thật ra nguồn là tools."]
  ],
  story: ["A tools stage creates `/kit`. The developer builds the dev target and then the default target using the same recipe.", "Stage tools tạo `/kit`. Người viết dựng target dev rồi dựng target mặc định bằng cùng Dockerfile."],
  ask: ["Where is `/kit/sample`?","Tệp `/kit/sample` có ở đâu?"],
  options: [
    ["Only in dev","Chỉ trong dev"],
    ["Only in prod","Chỉ trong prod"],
    ["In both","Trong cả hai"],
    ["In neither","Không bản nào"]
  ],
  after: "c61b#inherit",
  show: "FROM alpine:3.20 AS tools\nRUN mkdir /kit\nFROM tools AS dev\nRUN touch /kit/sample\nFROM alpine:3.20 AS prod\nCOPY --from=tools /kit /kit",
},
{
  kind: "order",
  title: ["Three outputs","Ba bản từ một Dockerfile"],
  terms: ["stage"],
  answer: [
    ["The target selects the stage. The last FROM is the default.","Target chọn stage. FROM cuối là mặc định."],
    ["Tag names alone do not select stages. Building prod alone may skip test.","Chỉ đặt tag không chọn stage. Dựng prod riêng có thể bỏ qua test."],
    ["Stop the release job when the test target fails.","Hãy dừng việc phát hành khi target test hỏng."]
  ],
  hints: [
    ["Which flag selects a stage?","Cờ nào chọn stage?"],
    ["Which command has no target?","Lệnh nào thiếu target?"]
  ],
  mistakes: [
    ["You rely on tags. They name results.","Bạn dựa vào tag vì thấy tên giống stage. Thật ra tag chỉ đặt tên kết quả."],
    ["You ship debug. It includes extra tools.","Bạn giao bản debug vì muốn tiện kiểm tra. Thật ra nó mang thêm công cụ."]
  ],
  story: ["A team has a dev stage, a test stage and a debug stage followed by prod. It wants to test first and prepare three images from one recipe. The release team needs to distinguish the build target from the tag because an earlier script created identical images with different names.", "Nhóm có các stage dev, test và debug đứng trước prod. Nhóm muốn kiểm trước rồi chuẩn bị ba ảnh từ một Dockerfile. Nhóm phát hành cần phân biệt target dựng với tag vì script cũ từng tạo các ảnh giống hệt nhau dưới những tên khác nhau."],
  ask: ["Run the test target, build dev, build debug and finally use the default target.","Dựng target test, dựng dev, dựng debug rồi dùng target mặc định."],
  steps: ["docker build --target test -t app:test .","docker build --target dev -t app:dev .","docker build --target debug -t app:debug .","docker build -t app:prod ."],
},
{
  kind: "manual",
  title: ["A failing test","Phép kiểm phải trượt"],
  terms: ["stage"],
  answer: [
    ["The release depends on prep alone. Selecting test executes its failing command.","Bản giao chỉ phụ thuộc prep. Chọn test trực tiếp sẽ chạy lệnh hỏng."],
    ["Removing test loses the check. Reordering alone cannot remove a dependency.","Xoá test sẽ mất phép kiểm. Chỉ đổi thứ tự không bỏ được phụ thuộc."],
    ["CI must call the test target explicitly.","CI phải gọi rõ target cần kiểm."]
  ],
  hints: [
    ["Which stage produces the label?","Stage nào sinh nhãn?"],
    ["What forces test to run?","Thứ gì buộc test chạy?"]
  ],
  mistakes: [
    ["You remove test. The check is gone.","Bạn xoá test vì muốn dựng qua. Thật ra mất phép kiểm riêng."],
    ["You reorder stages. COPY still requires test.","Bạn đổi thứ tự vì nghĩ chạy tuần tự. Thật ra COPY vẫn cần test."]
  ],
  story: ["A team needs a release label and a separate test that deliberately fails. The default build should skip the test.", "Nhóm cần nhãn phát hành và phép kiểm riêng cố ý hỏng. Lượt dựng mặc định phải bỏ qua phép kiểm."],
  lab: "c61a",
  hide: true,
  steps: [
    ["Make the final COPY read from stage `prep` instead of `test`.","Sửa COPY cuối để lấy từ stage `prep` thay cho `test`."],
    ["Try `--target test` and confirm that it fails.","Thử `--target test` và xác nhận lượt dựng hỏng."],
    ["Build `dkp-c61a:ok` with label `dkp.lab=c61a` from `ctx`.","Dựng `dkp-c61a:ok` từ `ctx` với nhãn `dkp.lab=c61a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["A developer copy","Bản dành cho người phát triển"],
  terms: ["stage"],
  answer: [
    ["Dev inherits the result and adds the sample. Prod copies just the result.","Dev kế thừa kết quả rồi thêm mẫu. Prod chỉ chép kết quả."],
    ["Inheriting dev in prod brings the sample. Tags alone build the same target twice.","Cho prod kế thừa dev sẽ mang theo mẫu. Chỉ đổi tag thì dựng cùng target hai lần."],
    ["Use named targets for troubleshooting. A numeric source such as 0 can point elsewhere if someone inserts a stage.","Hãy đặt tên target cho bản dùng để tìm lỗi. Nguồn đánh số như 0 có thể trỏ sang stage khác khi có người chèn thêm stage."]
  ],
  hints: [
    ["Which stage should inherit?","Stage nào cần kế thừa?"],
    ["What does prod need?","Prod cần gì?"]
  ],
  mistakes: [
    ["You copy everything. The sample ships.","Bạn chép cả thư mục vì muốn đủ tệp. Thật ra mẫu đi theo ảnh giao."],
    ["You build twice without a target. Both are prod.","Bạn dựng hai lần giống nhau vì nghĩ tag chọn stage. Thật ra cả hai tag đều trỏ prod."]
  ],
  story: ["A team needs a development image with a sample and a release image with only the result. Both must use one recipe.", "Nhóm cần ảnh phát triển có tệp mẫu và ảnh giao chỉ chứa kết quả. Cả hai dùng chung Dockerfile."],
  lab: "c61b",
  hide: true,
  steps: [
    ["Make stage dev inherit `base`.","Cho stage dev kế thừa `base`."],
    ["Build `dkp-c61b:dev, dkp-c61b:prod` from ctx with label `dkp.lab=c61b`. Select dev explicitly and use the default for prod.","Dựng `dkp-c61b:dev, dkp-c61b:prod` từ ctx với nhãn `dkp.lab=c61b`. Chọn rõ dev và dùng mặc định cho prod."],
    ["Compare files in both images.","So tệp trong hai ảnh."]
  ],
},
{
  kind: "incident",
  title: ["A compiler on the server","Trình biên dịch trên máy chủ"],
  terms: ["stage"],
  answer: [
    ["A separate install omits development packages before the copy.","Lượt cài riêng bỏ gói phát triển trước khi chép."],
    ["Later deletion hides files but preserves the layer. Names and IDs do not filter files.","Xoá sau chỉ che tệp mà vẫn giữ tầng. Tên và số người dùng không lọc tệp."],
    ["Verify the generated clients are still present.","Hãy kiểm client sinh tự động vẫn có mặt."]
  ],
  hints: [
    ["Where did the compiler enter?","Trình biên dịch vào từ đâu?"],
    ["Which copy should change?","Lần chép nào cần đổi?"]
  ],
  mistakes: [
    ["You delete after copying. Lower bytes stay.","Bạn xoá sau khi chép vì muốn giảm dung lượng. Thật ra byte ở tầng dưới vẫn còn."],
    ["You trust two stages alone. Copies decide.","Bạn tin cứ hai stage là sạch vì thấy nền mới. Thật ra còn tuỳ tệp được chép."]
  ],
  story: ["A service copied all of node_modules from build. Stage proddeps already has a production-only install. The runtime needs only production packages, but the compiler is still installed. The service must keep its generated output and ship without the compiler bytes in any runtime layer.", "Dịch vụ chép cả node_modules từ build. Stage proddeps đã có bản cài chỉ gồm gói chạy thật. Lúc chạy chỉ cần gói production nhưng vẫn có trình biên dịch. Dịch vụ phải giữ kết quả đã sinh và loại byte của trình biên dịch khỏi mọi tầng lúc chạy."],
  ask: ["Which change avoids shipping it?","Thay đổi nào tránh mang trình biên dịch theo?"],
  options: [
    ["Copy from proddeps","Chép từ stage proddeps"],
    ["Delete it in a later runtime layer","Xoá ở tầng chạy sau đó"],
    ["Change the stage name","Đổi tên stage"],
    ["Change USER to a numeric ID","Đổi USER thành số"]
  ],
  show: "COPY --from=build /app/node_modules ./node_modules",
},
{
  kind: "interview",
  title: ["A private build file","Tệp riêng lúc dựng"],
  terms: [],
  answer: [
    ["I reviewed a report build that copied a private file into a temporary stage. The final image copied only the reports, so the original layer was absent there. But the builder could still keep it and a full cache export could share it. I switched to a secret mount and checked the output for accidental copies. That required a change to our CI setup and a test with a missing input. I also checked the saved image layers before approving the release.","Em từng duyệt bản dựng báo cáo chép tệp riêng vào stage tạm. Ảnh cuối chỉ lấy báo cáo nên không có tầng chứa tệp gốc. Tuy vậy bộ dựng vẫn có thể lưu tầng đó và bản xuất cache đầy đủ có thể chia sẻ nó. Em chuyển sang secret mount rồi kiểm kết quả xem có chép nhầm không. Điểm trừ là phải sửa cấu hình CI và thử cả khi thiếu đầu vào. Em còn kiểm các tầng của ảnh đã lưu trước khi duyệt."]
  ],
  hints: [
    ["What survives outside the image?","Thứ gì còn ngoài ảnh?"],
    ["What did the build copy?","Lượt dựng đã chép gì?"]
  ],
  mistakes: [
    ["You inspect only live files. Earlier layers can keep data.","Bạn chỉ xem tệp lúc chạy vì thấy đã xoá. Thật ra tầng trước có thể giữ dữ liệu."],
    ["You trust an empty search. The layout may be wrong.","Bạn tin kết quả tìm rỗng vì thấy không khớp gì. Thật ra có thể đang tìm sai bố cục."]
  ],
  ask: ["Does a fresh final stage guarantee that a credential used in the build is safe?","Stage cuối sạch có đảm bảo thông tin đăng nhập lúc dựng an toàn không?"],
  rubric: [
    ["Separates image and cache","Phân biệt ảnh và cache"],
    ["Uses a mount","Dùng điểm gắn"],
    ["Checks output","Kiểm kết quả"],
    ["Names a cost","Nêu chi phí"]
  ],
  follow: ["Where do you look in a modern saved image?","Bạn xem ở đâu trong ảnh lưu theo định dạng mới?"],
  followAnswer: ["Read the OCI manifest and inspect layer blobs under blobs/sha256. Check exact paths and deletion markers.","Đọc manifest OCI rồi kiểm các khối tầng dưới blobs/sha256. Hãy so đúng đường dẫn và dấu xoá."],
},
]
