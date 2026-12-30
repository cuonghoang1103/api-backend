// 12.2
export default [
{ kind:"read",
  title:["A file with no interpreter","Tệp thiếu trình thông dịch"],
  terms:["CRLF"],
  story:["A shipping script exists and has execute permission. It reports a missing file on Linux. The operator examines the first line as bytes.","Script giao hàng có sẵn và có quyền chạy. Linux báo thiếu tệp. Người trực xem từng byte dòng đầu."],
  ask:["What should the team fix?","Nhóm cần sửa gì?"],
  answer:[
    ["The carriage return becomes part of the interpreter name. Linux looks for a name ending in a CR byte.","Ký tự về đầu dòng trở thành một phần tên trình thông dịch. Linux tìm tên có byte CR ở cuối."],
    ["The file exists with execute permission. The bytes identify a script rather than a CPU binary.","Tệp có sẵn và có quyền chạy. Dãy byte cho thấy đây là script chứ không phải mã máy."],
    ["Set shell scripts to LF in .gitattributes.","Đặt đuôi LF cho script shell trong .gitattributes."]],
  hints:[
    ["Read the byte before LF.","Đọc byte trước LF."],
    ["What follows /bin/sh?","Sau /bin/sh có gì?"]],
  mistakes:[
    ["You add execute permission.","Bạn thêm quyền chạy vì thấy lỗi lúc bật. Thật ra quyền đã có."],
    ["You reinstall sh.","Bạn cài lại sh vì nghĩ thiếu trình đọc. Thật ra tên cần tìm có thêm CR."]],
  options:[
    ["CRLF line endings","Đuôi dòng CRLF"],
    ["A missing execute bit","Thiếu quyền thực thi"],
    ["The CPU architecture","Kiến trúc CPU"],
    ["The path to the script","Đường dẫn tới script"]],
  show:"c122a#bytes",
  difficulty:"MEDIUM" },
{ kind:"predict",
  title:["A literal dollar","Dấu đô la nguyên dạng"],
  terms:["CMD"],
  story:["An image has CMD in exec form. The operator sets FILE to report.js at runtime. No shell or entry script changes the arguments.","Ảnh dùng CMD dạng exec. Người trực đặt FILE thành report.js lúc chạy. Không có shell hay script khởi động sửa đối số."],
  ask:["Which file does Node try to load?","Node tìm tệp nào?"],
  answer:[
    ["Exec form passes the second argument literally.","Dạng exec truyền nguyên đối số thứ hai."],
    ["Both report paths require expansion. Dropping just the dollar sign would also change the argument.","Cả hai đường dẫn report đều cần khai triển biến. Bỏ riêng dấu đô la cũng làm đổi đối số."],
    ["Use a fixed argument or explicitly invoke a shell when expansion is needed.","Dùng đối số cố định hoặc gọi shell rõ ràng khi cần khai triển."]],
  hints:[
    ["Who expands variables?","Ai khai triển biến?"],
    ["Read the array.","Đọc mảng đối số."]],
  mistakes:[
    ["You set FILE again.","Bạn đặt lại FILE vì nghĩ biến chưa tới. Thật ra không có shell thay biến."],
    ["You add a path.","Bạn thêm đường dẫn vì muốn tìm đúng thư mục. Thật ra tên vẫn chứa dấu đô la."]],
  options:["$FILE","report.js","FILE","/app/report.js"],
  show:"CMD [\"node\", \"$FILE\"]",
  difficulty:"MEDIUM" },
{ kind:"order",
  title:["A port that stays busy","Cổng vẫn bận"],
  terms:[],
  story:["A preview fails to bind port 28122. The operator must find the Docker owner, verify the failed container is Created, remove that failed attempt and retry on a free port. The current service must stay available during a live demonstration. Port 28123 is free and reserved for this preview.","Trang xem thử không gắn được cổng 28122. Người trực cần tìm bên giữ cổng trong Docker, xác nhận lượt lỗi ở Created, xoá lượt đó rồi thử trên cổng trống. Dịch vụ hiện tại phải tiếp tục chạy trong buổi trình diễn. Cổng 28123 đang trống và được dành riêng cho trang xem thử."],
  ask:["Order the commands to restore the preview without disturbing the current owner.","Xếp lệnh để phục hồi trang xem thử mà không làm gián đoạn bên giữ cổng."],
  answer:[
    ["A failed bind can leave the name reserved. Remove only the failed attempt after checking it.","Gắn cổng lỗi có thể để lại tên đã chiếm. Chỉ xoá lượt lỗi sau khi kiểm."],
    ["Retrying early can collide with the name. Removing the current owner would interrupt another service.","Thử lại sớm có thể trùng tên. Xoá bên giữ cổng sẽ làm gián đoạn dịch vụ khác."],
    ["Check the host listener too when Docker shows no owner.","Kiểm cả tiến trình nghe trên máy nếu Docker không hiện chủ cổng."]],
  hints:[
    ["Which name should survive?","Tên nào cần giữ?"],
    ["Look for Created.","Tìm Created."]],
  mistakes:[
    ["You remove the owner.","Bạn xoá bên giữ cổng vì muốn lấy lại cổng. Thật ra dịch vụ khác đang dùng."],
    ["You retry unchanged.","Bạn thử y nguyên vì nghĩ lỗi thoáng qua. Thật ra tên có thể còn bị giữ."]],
  steps:["docker ps --filter publish=28122","docker inspect preview -f '{{.State.Status}}'","docker rm preview","docker run -d --name preview -p 127.0.0.1:28123:80 nginx:1.27-alpine"] },
{ kind:"manual",
  title:["A shipping script","Script giao hàng"],
  terms:["CRLF"],
  story:["A shipping job fails even though send.sh is executable. The file may have CRLF endings. Setup keeps the original and the failed container.","Tác vụ giao hàng lỗi dù send.sh có quyền chạy. Tệp có thể dùng đuôi dòng CRLF. Setup giữ bản gốc và container lỗi."],
  lab:"c122a",
  steps:[
    ["Inspect the state and first line bytes.","Xem trạng thái và byte dòng đầu."],
    ["Convert the script to LF and preserve its executable bit.","Đổi script sang LF và giữ quyền chạy."],
    ["Run bash retry.sh and verify the new job prints shipped.","Chạy bash retry.sh rồi xác nhận tác vụ mới in shipped."]],
  answer:[
    ["The shebang must end after the interpreter path. Removing CR fixes the lookup.","Dòng shebang phải kết thúc ngay sau đường dẫn trình thông dịch. Bỏ CR giúp tìm đúng tên."],
    ["Changing the platform leaves the bytes intact. Invoking sh directly bypasses the broken line.","Đổi nền tảng vẫn giữ các byte. Gọi sh trực tiếp bỏ qua dòng đang lỗi."],
    ["Commit a line ending rule for future checkouts.","Đưa quy tắc đuôi dòng vào kho mã cho những lần lấy mã sau."]],
  hints:[
    ["Use od -c.","Dùng od -c."],
    ["Check chmod after editing.","Kiểm chmod sau khi sửa."]],
  mistakes:[
    ["You only chmod.","Bạn chỉ dùng chmod vì nghĩ thiếu quyền. Thật ra dòng đầu vẫn sai."],
    ["You run sh manually.","Bạn gọi sh bằng tay vì thấy chạy được. Thật ra lệnh trực tiếp vẫn lỗi."]],
  hide:true,
  phut:20 },
{ kind:"manual",
  title:["An empty directory","Thư mục trống"],
  terms:["bind mount"],
  story:["A pricing tool cannot read its settings. The host has rates.txt but the launch script uses a bind mount from an empty folder.","Công cụ tính giá không đọc được cấu hình. Máy có rates.txt nhưng script chạy dùng bind mount từ thư mục trống."],
  lab:"c122b",
  show:"c122b#symptom",
  steps:[
    ["Inspect the stopped container and its log.","Xem container đã dừng và log."],
    ["Compare its mount with the local file. Fix retry.sh to mount rates.txt directly as /rates.txt read-only.","So chỗ gắn với tệp trên máy. Sửa retry.sh để gắn trực tiếp rates.txt vào /rates.txt ở chế độ chỉ đọc."],
    ["Run the corrected job and check the price.","Chạy lại tác vụ đã sửa và kiểm giá."]],
  answer:[
    ["The application expects a file. The old source supplies a directory instead.","Ứng dụng cần tệp. Nguồn cũ lại cung cấp thư mục."],
    ["Changing the image leaves the mount in place. A writable mount grants unnecessary access.","Đổi ảnh vẫn giữ phép gắn. Gắn cho phép ghi sẽ cấp quyền thừa."],
    ["Validate the source path before creating the container.","Kiểm đường dẫn nguồn trước khi tạo container."]],
  hints:[
    ["Read Mounts.","Đọc Mounts."],
    ["Check the source type.","Kiểm kiểu của nguồn."]],
  mistakes:[
    ["You edit the image.","Bạn sửa ảnh vì thiếu tệp. Thật ra phép gắn che nội dung."],
    ["You change permissions.","Bạn đổi quyền vì đọc thất bại. Thật ra nguồn sai kiểu."]],
  hide:true,
  phut:20 },
{ kind:"incident",
  title:["A missing release","Bản phát hành vắng mặt"],
  terms:["registry"],
  story:["A release account can pull a previous tag from a private registry. The new pull reports manifest unknown and the publishing job stopped before upload.","Tài khoản phát hành kéo được tag trước từ registry riêng. Lượt kéo mới báo manifest unknown và tác vụ công bố dừng trước lúc tải lên."],
  ask:["What should the operator check first?","Người trực nên kiểm gì trước?"],
  answer:[
    ["The failure is at image lookup. The interrupted upload makes a missing tag likely.","Lỗi nằm ở bước tìm ảnh. Lượt tải lên bị ngắt khiến khả năng thiếu tag cao."],
    ["Memory, ports and app settings do not explain the missing manifest.","RAM, cổng và cấu hình ứng dụng không giải thích được manifest vắng mặt."],
    ["Distinguish missing tags from denied access and rate limits.","Phân biệt thiếu tag với bị từ chối quyền và giới hạn lượt tải."]],
  hints:[
    ["Which step failed?","Bước nào hỏng?"],
    ["Has the app started?","Ứng dụng đã bật chưa?"]],
  mistakes:[
    ["You restart the service.","Bạn bật lại dịch vụ vì muốn tải lại. Thật ra bản mới chưa có."],
    ["You reset credentials.","Bạn đổi thông tin đăng nhập vì kho riêng từ chối kéo. Thật ra tag cũ vẫn kéo được."]],
  options:[
    ["Whether the new tag exists","Tag mới đã có chưa"],
    ["Whether the daemon needs more RAM","Daemon có cần thêm RAM không"],
    ["Whether the API port is busy","Cổng API có bận không"],
    ["Whether the app can read its settings","Ứng dụng đọc được cấu hình không"]] },
{ kind:"incident",
  title:["The deployment account","Tài khoản triển khai"],
  terms:["registry"],
  difficulty:"HARD",
  story:["An engineer can read a private registry from her terminal. A deployment under another account gets denied on the exact same tag. The team confirms the tag exists and the registry is reachable from both sessions.","Kỹ sư đọc được registry riêng từ terminal. Lượt triển khai dưới tài khoản khác bị từ chối với đúng tag đó. Nhóm xác nhận tag tồn tại và cả hai phiên đều tới được kho ảnh."],
  ask:["Before changing the release or the host, which difference between the two sessions should the operator investigate to explain the denial?","Trước khi đổi bản phát hành hay máy chủ, người trực nên điều tra khác biệt nào giữa hai phiên để giải thích việc bị từ chối kéo ảnh?"],
  answer:[
    ["The two sessions use different identities. Check whether the deployment account has permission to read the package.","Hai phiên dùng danh tính khác nhau. Hãy kiểm tài khoản triển khai có quyền đọc gói ảnh không."],
    ["A CPU mismatch appears at platform selection. Ports affect startup. A rate limit has its own message.","Sai CPU lộ ra khi chọn nền tảng. Cổng ảnh hưởng lúc bật. Giới hạn lượt kéo có thông báo riêng."],
    ["Check permissions without printing any credentials into logs.","Kiểm quyền mà không in thông tin đăng nhập vào log."]],
  hints:[
    ["Who ran the failed pull?","Ai thực hiện lượt kéo lỗi?"],
    ["What did the successful request prove?","Lượt thành công chứng minh điều gì?"]],
  mistakes:[
    ["You fix the tag.","Bạn sửa tag vì thấy lỗi khi kéo. Thật ra cùng tag đã dùng được."],
    ["You check your own account.","Bạn kiểm tài khoản mình vì đang ở terminal. Thật ra lượt triển khai dùng tài khoản khác."]],
  options:[
    ["The deployment account and its read permission","Tài khoản triển khai và quyền đọc của nó"],
    ["The CPU type on the deployment host","Loại CPU của máy triển khai"],
    ["The free port range on the host","Dải cổng trống trên máy chủ"],
    ["The number of anonymous pulls today","Số lượt kéo ẩn danh hôm nay"]] },
{ kind:"interview",
  title:["The wrong machine","Sai nền tảng"],
  terms:[],
  ask:["How did you diagnose a binary that failed to start on a new server?","Bạn chẩn đoán tệp nhị phân không chạy trên máy chủ mới thế nào?"],
  answer:[
    ["I compared the host CPU with the image platform and checked the exact file that failed. In a report service the image was amd64 but a helper copied from a laptop was arm64. I rebuilt the helper for the server and tested it inside the final image. We later built both variants in CI. That cost more build time and storage, but it caught a second problem where the loader was missing. I also checked that the registry listed both platforms before release.","Em so CPU máy chủ với nền tảng ảnh rồi kiểm chính tệp báo lỗi. Ở dịch vụ báo cáo, ảnh là amd64 nhưng công cụ phụ chép từ laptop lại là arm64. Em dựng lại công cụ cho máy chủ rồi thử trong ảnh cuối. Sau đó nhóm dựng cả hai bản trong CI. Cách này tốn thời gian và chỗ lưu hơn nhưng bắt thêm được lỗi thiếu bộ nạp. Em còn kiểm kho ảnh có đủ hai nền tảng trước khi phát hành."]],
  rubric:[
    ["Checks the binary","Kiểm chính tệp"],
    ["Matches platform","So nền tảng"],
    ["Tests the image","Thử ảnh"]],
  follow:["What if both architectures match?","Nếu kiến trúc đã khớp thì sao?"],
  followAnswer:["Check the interpreter or dynamic loader and the file permissions.","Kiểm trình thông dịch hoặc bộ nạp động cùng quyền trên tệp."],
  hints:[
    ["Separate the image and its files.","Tách ảnh với từng tệp."],
    ["Consider the loader.","Xét bộ nạp."]],
  mistakes:[
    ["You trust the tag.","Bạn tin tag vì ghi amd64. Thật ra tệp chép vào có thể khác."],
    ["You assume missing files.","Bạn tìm tệp vì thấy báo thiếu. Thật ra bộ nạp cũng có thể thiếu."]] },
]
