// 13.1
export default [
{ kind:"read",
  title:["A port in the editor","Cổng trong trình soạn thảo"],
  terms:["Dev Container"],
  story:["A developer opens a Dev Container using only the CLI. The app listens on all interfaces inside. She needs a direct connection from her laptop.","Bạn mới mở Dev Container chỉ bằng CLI. Ứng dụng nghe trên mọi giao diện bên trong. Bạn ấy cần gọi thẳng từ laptop."],
  ask:["How can Docker publish a local port?","Làm sao để Docker mở cổng cục bộ?"],
  answer:[
    ["The editor handles forwarding. Use `-p 127.0.0.1:28131:3000` in runArgs for Docker.","Trình soạn thảo lo chuyển tiếp. Muốn Docker ánh xạ thì dùng `-p 127.0.0.1:28131:3000` trong runArgs."],
    ["Exec adds a process. Repeating the editor request or changing the name adds no port.","Exec tạo tiến trình. Nhắc lại yêu cầu với trình soạn thảo hay đổi tên đều chẳng thêm cổng."],
    ["Check Ports when testing without an editor.","Hãy xem cột Ports khi thử ngoài trình soạn thảo."]],
  hints:[
    ["Who reads forwardPorts?","Ai đọc forwardPorts?"],
    ["Which field takes Docker flags?","Trường nào nhận cờ?"]],
  mistakes:[
    ["You trust yesterday’s editor test. The CLI skips forwarding.","Bạn báo cổng đã mở vì hôm qua dùng được trong VS Code. Thật ra CLI chạy riêng bỏ qua chuyển tiếp."],
    ["You restart for speed. The mapping stays.","Bạn bật lại vì đã sửa JSON. Thật ra ánh xạ cũ vẫn còn."]],
  options:[
    ["Map it in runArgs and recreate","Ánh xạ trong runArgs rồi tạo lại"],
    ["Repeat CLI exec","Chạy lại lệnh exec của CLI"],
    ["List the port twice in forwardPorts","Ghi cổng hai lần trong forwardPorts"],
    ["Rename the workspace","Đổi tên thư mục làm việc"]],
  show:"c131a#doc" },
{ kind:"predict",
  title:["Two visits","Hai lần ghé"],
  terms:[],
  story:["A tool runs install in postCreateCommand and serve in postStartCommand. It creates the environment today and starts the same container tomorrow. Both commands succeed. The team wants to know if tomorrow’s restart repeats the installation inside the container.","Công cụ chạy install ở postCreateCommand và serve ở postStartCommand. Hôm nay nó tạo môi trường, mai bật lại đúng container đó. Hai lệnh đều thành công. Nhóm cần biết lần bật ngày mai có chạy lại bộ cài hay không."],
  ask:["How many calls in total, install then serve?","Tổng số lượt gọi install rồi serve là bao nhiêu?"],
  answer:[
    ["Creation happens once and each start runs serve.","Chỉ có một lần tạo, còn mỗi lần khởi động đều gọi serve."],
    ["Two installs need two creations. One serve misses tomorrow. Swapping counts reverses the hooks.","Muốn cài hai lần phải tạo hai lần. Một lượt serve thì thiếu ngày mai. Đảo số lượt là nhầm hai mốc."],
    ["Use postAttachCommand for each editor connection.","Việc cần làm mỗi khi trình soạn thảo kết nối thì đặt ở postAttachCommand."]],
  hints:[
    ["Count creations first.","Đếm lượt tạo trước."],
    ["Does a restart create anything?","Bật lại có tạo mới không?"]],
  mistakes:[
    ["You reinstall on start for safety. It costs time.","Bạn cài lại mỗi lần bật vì muốn chắc ăn. Thật ra sáng nào cũng phải chờ."],
    ["You expect setup on reconnect. Attach has its own hook.","Bạn chờ cài mới vì vừa nối lại. Thật ra lúc kết nối có lệnh riêng."]],
  options:["1, 2","2, 2","1, 1","2, 1"] },
{ kind:"order",
  title:["Which Node ran the test?","Bản Node nào chạy test?"],
  terms:[],
  story:["A reviewer has the CLI installed as devcontainer. She needs both Node versions on record before testing inside the project container. The workspace is new and the host version must be recorded before any startup command.","Người duyệt đã cài CLI tên devcontainer. Bạn ấy cần ghi lại hai phiên bản Node trước khi chạy test trong container dự án. Đây là môi trường mới và nhóm cần ghi bản trên máy trước khi bật."],
  ask:["Order the host check, startup, inner check and test.","Xếp theo thứ tự kiểm máy, bật môi trường, kiểm bên trong rồi chạy test."],
  answer:[
    ["The plain command reads the host. Up prepares the workspace and exec uses its tools.","Lệnh trần đọc bản trên máy. Up chuẩn bị môi trường rồi exec dùng công cụ ở đó."],
    ["A plain test would use host tools. Exec before up needs an existing session.","Chạy test trần sẽ dùng công cụ trên máy. Muốn exec trước up thì phải có sẵn phiên làm việc."],
    ["The CLI finds an existing container by workspace labels.","CLI tìm lại container qua nhãn thư mục làm việc."]],
  hints:[
    ["Find the version checks.","Tìm hai lệnh hỏi phiên bản."],
    ["Which needs up first?","Lệnh nào cần up trước?"]],
  mistakes:[
    ["You compare host runs. Both use local tools.","Bạn so hai lượt trên máy vì tiện. Thật ra cả hai dùng cùng bộ công cụ."],
    ["You search by display name. The CLI uses labels.","Bạn tìm theo tên hiển thị vì dễ thấy. Thật ra CLI dùng nhãn."]],
  steps:["node -v","devcontainer up --workspace-folder .","devcontainer exec --workspace-folder . node -v","devcontainer exec --workspace-folder . npm test"] },
{ kind:"manual",
  title:["An editor for invoices","Môi trường soát hoá đơn"],
  terms:[],
  story:["A team needs ESLint inside its editor session. Repair the JSON without launching an editor or fetching tools.","Nhóm làm hoá đơn cần ESLint trong phiên soạn mã. Hãy sửa JSON trong lab, chỉ kiểm tệp tại chỗ."],
  answer:[
    ["The extension belongs to the remote editor. The version check runs inside on creation.","Extension thuộc phiên soạn thảo từ xa. Lệnh kiểm phiên bản chạy bên trong lúc tạo."],
    ["RunArgs goes to Docker. A host check would report a different installation.","RunArgs chuyển cờ cho Docker. Kiểm trên máy lại hỏi bộ cài khác."],
    ["Debian supplies glibc for tools that may fail on Alpine.","Debian có glibc cho những công cụ có thể gặp lỗi trên Alpine."]],
  hints:[
    ["Find the editor key.","Tìm khoá của trình soạn thảo."],
    ["Use arrays for lists.","Danh sách trong JSON dùng mảng."]],
  mistakes:[
    ["You add a shell command. The editor needs an extension.","Bạn thêm lệnh shell vì ESLint là công cụ. Thật ra trình soạn thảo cần extension."],
    ["You pick Alpine for size. Some tools need glibc.","Bạn đổi sang Alpine vì nhẹ. Thật ra một số công cụ cần glibc."]],
  lab:"c131a",
  hide:true,
  steps:[
    ["Keep the Debian image in `.devcontainer/devcontainer.json`.","Giữ ảnh Debian trong `.devcontainer/devcontainer.json`."],
    ["Add `dbaeumer.vscode-eslint` to `customizations.vscode.extensions`.","Thêm `dbaeumer.vscode-eslint` vào `customizations.vscode.extensions`."],
    ["Set `postCreateCommand` to `node -v` and keep the port rule.","Đặt `postCreateCommand` thành `node -v` và giữ quy tắc cổng."]] },
{ kind:"manual",
  title:["The import team’s desk","Chỗ làm việc cho nhóm nhập hàng"],
  terms:[],
  story:["The import team keeps two services in compose.yaml. Its editor should attach to app, which must stay alive after the import.","Nhóm nhập hàng có hai dịch vụ trong compose.yaml. Trình soạn thảo cần gắn vào app và app phải sống sau lần nhập."],
  answer:[
    ["A long-running process holds the workspace open. The bind gives tools access to source files.","Tiến trình chạy lâu giữ môi trường mở. Phép gắn cho công cụ đọc mã nguồn."],
    ["An import command exits. A copy would miss later edits.","Lệnh nhập xong sẽ thoát. Bản chép sẽ thiếu các lần sửa sau."],
    ["A read-only mount fits a review. Editing needs write access.","Gắn chỉ đọc hợp với buổi duyệt. Muốn sửa mã thì cần quyền ghi."]],
  hints:[
    ["Which service hosts the terminal?","Dịch vụ nào chứa terminal?"],
    ["Start at compose.yaml.","Tính đường dẫn từ compose.yaml."]],
  mistakes:[
    ["You put sleep on db. It replaces the server.","Bạn đặt sleep cho db vì muốn giữ nó sống. Thật ra lệnh ấy thay tiến trình cơ sở dữ liệu."],
    ["You copy once. Later edits are missing.","Bạn chép một lần vì tiện. Thật ra lần sửa sau sẽ không theo vào."]],
  lab:"c131b",
  hide:true,
  steps:[
    ["Set the app command to `sleep infinity`.","Đặt lệnh của app thành `sleep infinity`."],
    ["Mount the current folder read-only at `/work` for app.","Gắn thư mục hiện tại vào `/work` cho app ở chế độ chỉ đọc."],
    ["Check the Compose file and keep the database gate.","Kiểm tệp Compose và giữ chốt chờ cơ sở dữ liệu."]] },
{ kind:"incident",
  title:["The first import fails","Lượt nhập đầu tiên hỏng"],
  terms:["healthcheck"],
  story:["A fresh workspace calls db in postCreateCommand. The database is still initialising and the later install never runs. There is already a TCP healthcheck on db.","Môi trường mới gọi db trong postCreateCommand. Cơ sở dữ liệu còn đang khởi tạo nên bước cài phía sau bị bỏ qua. Tệp đã có healthcheck đi TCP cho db."],
  ask:["Which gate should the team keep?","Nhóm nên giữ điều kiện chờ nào?"],
  answer:[
    ["Wait for db to pass its probe before starting app.","Hãy chờ db qua phép kiểm trước khi bật app."],
    ["Started allows early calls. Completion waits for a server to exit. A second may be too short.","Started cho gọi sớm. Completion đợi máy chủ thoát. Một giây có thể quá ngắn."],
    ["Try empty data on a slower laptop.","Hãy thử với dữ liệu trống trên laptop chậm hơn."]],
  hints:[
    ["Which condition uses the probe?","Điều kiện nào dùng phép kiểm?"],
    ["Is db a one-off job?","Db có chạy một lần rồi thoát không?"]],
  mistakes:[
    ["You wait a second. Startup times vary.","Bạn chờ một giây vì máy mình chạy được. Thật ra thời gian khởi tạo thay đổi."],
    ["You move the install first. The race remains.","Bạn đưa bước cài lên trước vì muốn hết lỗi import. Thật ra lượt gọi cơ sở dữ liệu vẫn có thể đến sớm."]],
  options:["service_healthy","service_started","service_completed_successfully",["A fixed delay of one second","Chờ cố định một giây"]],
  show:"c131b#loi" },
{ kind:"incident",
  title:["A tool in the wrong place","Công cụ ở sai chỗ"],
  terms:[],
  story:["The invoice team opens a new workspace from a plain image. The editor terminal can run a formatter, but the host terminal cannot. The source file is visible in both. A new teammate wants to know which environment to fix when the formatter version changes next month.","Nhóm hoá đơn mở môi trường mới từ một ảnh có sẵn. Terminal trong trình soạn thảo chạy được công cụ định dạng nhưng terminal trên máy thì không. Cả hai đều thấy tệp mã. Bạn mới muốn biết cần sửa môi trường nào khi công cụ đổi phiên bản vào tháng sau."],
  ask:["Why can the team share edits but not the formatter?","Vì sao nhóm chia sẻ được bản sửa mà không dùng chung công cụ định dạng?"],
  options:[
    ["The source folder is mounted and the tool runs inside","Thư mục mã được gắn, công cụ chạy bên trong"],
    ["The editor copied both to the host","Trình soạn thảo đã chép cả hai về máy"],
    ["The host runs both terminals with different ports","Máy chạy cả hai terminal qua hai cổng khác nhau"],
    ["The container changes the host PATH at startup","Container đổi PATH của máy khi bật"]],
  answer:[
    ["The editor connects to a server in the container. Its terminal uses the image tools and the bind gives both sides the source.","Trình soạn thảo nối tới máy chủ trong container. Terminal dùng công cụ trong ảnh, còn bind cho hai bên cùng thấy mã."],
    ["A copy would not explain live edits. Ports do not select binaries and container startup does not change the host PATH.","Bản chép khó giải thích việc thấy ngay phần sửa. Cổng không chọn chương trình và container không đổi PATH của máy."],
    ["For a missing system package, the team can switch from image to build.dockerfile.","Khi thiếu gói hệ thống, nhóm có thể chuyển từ image sang build.dockerfile."]],
  hints:[
    ["Where does each terminal run?","Mỗi terminal chạy ở đâu?"],
    ["Which path is shared?","Đường dẫn nào dùng chung?"]],
  mistakes:[
    ["You install locally. Others still lack the formatter.","Bạn cài trên máy vì muốn chạy ngay. Thật ra đồng đội vẫn thiếu công cụ."],
    ["You copy the repo again. The tool remains inside.","Bạn chép lại kho mã vì nghĩ thiếu tệp. Thật ra công cụ vẫn nằm bên trong."]] },
{ kind:"interview",
  title:["A shared workspace","Môi trường chung"],
  terms:[],
  ask:["When would you choose a Dev Container for a new team?","Khi nào bạn chọn Dev Container cho nhóm mới?"],
  answer:[
    ["I used a Dev Container when our invoice team had three Node versions. I put the image and setup command in the repo. Each person kept local source files and used the same tools in the container. When we needed a database, I added Compose and selected the app service. Features made setup easy but added build time and disk use. For a tiny script I would use local Node. I would keep the debugger and editor tools out of the image we ship.","Nhóm em từng dùng ba bản Node để làm phần hoá đơn. Em ghi ảnh và lệnh cài đặt vào kho mã để ai cũng dùng cùng bộ công cụ trong container. Mã vẫn nằm trên máy từng người. Khi cần thêm cơ sở dữ liệu, em chuyển sang Compose và chọn dịch vụ app. Cài thêm công cụ bằng features thì tiện nhưng tốn thời gian dựng và chỗ trên đĩa. Với script nhỏ em dùng Node trên máy. Em tách ảnh phát hành khỏi môi trường gỡ lỗi."]],
  hints:[
    ["Recall a first day.","Nhớ lại ngày đầu vào nhóm."],
    ["What stays local?","Thứ gì nằm trên máy?"]],
  mistakes:[
    ["You ship the dev image. It carries extra tools.","Bạn đem ảnh dev đi chạy thật vì đỡ dựng lại. Thật ra ảnh mang thêm công cụ."],
    ["You add every feature. Each can add build work.","Bạn thêm hết features vì tiện. Thật ra mỗi bộ cài có thể làm lượt dựng lâu hơn."]],
  follow:["Can a teammate use the same file from a browser?","Bạn cùng nhóm có dùng được tệp đó từ trình duyệt không?"],
  followAnswer:["Yes, Codespaces reads the same folder. I would check its core-hour budget first.","Có, Codespaces đọc cùng thư mục. Em sẽ kiểm hạn mức giờ-lõi trước."],
  rubric:[
    ["Pins tools","Ghim công cụ"],
    ["Explains source location","Nêu chỗ lưu mã"],
    ["Weighs cost","Cân nhắc chi phí"]] },
]
