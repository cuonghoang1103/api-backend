// 13.4
export default [
{ kind:"read",
  title:["Two paths for one cache","Hai đường dẫn của cache"],
  terms:[],
  story:["A developer sees a slow frontend build on a Mac. The build writes thousands of small files under /app/cache. The reviewer needs to find those files on the host from the Compose file.","Bạn lập trình thấy lượt dựng frontend chậm trên Mac. Lượt dựng ghi hàng nghìn tệp nhỏ ở /app/cache. Người duyệt cần tìm chúng trên máy dựa vào tệp Compose."],
  ask:["Where are the writes sent?","Các lượt ghi đi tới đâu?"],
  answer:[
    ["The second mount covers /app/cache and ends with ro. The build cannot write there.","Phép gắn thứ hai phủ /app/cache và kết thúc bằng ro. Lượt dựng không ghi được vào đó."],
    ["The more specific path hides ./src/cache. Neither ./cache nor the writable layer receives the writes.","Đường dẫn cụ thể hơn che ./src/cache. Cả ./cache lẫn tầng ghi đều không nhận được dữ liệu."],
    ["Check permissions before timing file sharing. A writable Mac bind can still be slow through VirtioFS.","Kiểm quyền trước khi đo chia sẻ tệp. Bind cho phép ghi trên Mac vẫn có thể chậm qua VirtioFS."]],
  hints:[
    ["Which path is more specific?","Đường nào cụ thể hơn?"],
    ["Read the last field.","Đọc trường cuối."]],
  mistakes:[
    ["You inspect src first. The nested mount wins.","Bạn xem src trước vì gắn cả thư mục. Thật ra phép gắn con được ưu tiên."],
    ["You blame slow writes. They are blocked.","Bạn đổ cho ghi chậm vì đang dùng Mac. Thật ra lượt ghi bị chặn."]],
  options:[
    ["They are blocked by a read-only bind","Bị chặn bởi bind chỉ đọc"],
    ["They go into ./src/cache","Đi vào ./src/cache"],
    ["They go into ./cache","Đi vào ./cache"],
    ["They go into the writable layer","Đi vào tầng ghi"]],
  show:"c134a#doc" },
{ kind:"predict",
  title:["A local mock","Máy giả lập trên laptop"],
  terms:["host-gateway"],
  story:["A container on Docker Desktop for Mac calls a mock on host loopback via host.docker.internal. The team moves to native Linux and only adds the host-gateway mapping.","Container trên Docker Desktop cho Mac gọi dịch vụ giả lập ở loopback máy chủ qua host.docker.internal. Nhóm chuyển sang Linux thuần và chỉ thêm ánh xạ host-gateway."],
  ask:["What happens on Linux?","Trên Linux sẽ ra sao?"],
  answer:[
    ["The mapping points to the bridge address. The mock listens only on host loopback.","Ánh xạ trỏ tới địa chỉ cầu mạng. Dịch vụ chỉ nghe trên loopback máy chủ."],
    ["The name works but the listener is elsewhere. Container loopback stays private.","Tên dùng được nhưng dịch vụ nghe ở chỗ khác. Loopback container vẫn riêng."],
    ["On Desktop use host.docker.internal directly. On Linux add `--add-host host.docker.internal:host-gateway` and bind the mock to the bridge address with access restricted.","Trên Desktop gọi thẳng host.docker.internal. Trên Linux thêm `--add-host host.docker.internal:host-gateway` rồi cho dịch vụ nghe ở địa chỉ cầu và giới hạn truy cập."]],
  hints:[
    ["Separate name and port","Tách tên và cổng"],
    ["Where does it listen?","Dịch vụ nghe ở đâu?"]],
  mistakes:[
    ["You use localhost. It points inside.","Bạn dùng localhost vì cùng máy. Thật ra nó trỏ vào container."],
    ["You map the name again. The listener stays.","Bạn thêm ánh xạ vì tưởng lỗi DNS. Thật ra địa chỉ nghe vẫn vậy."]],
  options:[
    ["The name resolves but the mock is unreachable","Tên phân giải được nhưng không tới dịch vụ"],
    ["The mock works as before","Dịch vụ chạy như cũ"],
    ["Both names point at container loopback","Cả hai tên trỏ về loopback container"],
    ["The host name still cannot resolve","Tên máy chủ vẫn không phân giải được"]] },
{ kind:"order",
  title:["Two engines","Hai bộ máy"],
  terms:["context"],
  story:["A Mac has two Docker contexts. An engineer needs to check memory before a build on desktop-linux and leave the previous context active afterward.","Máy Mac có hai context Docker. Kỹ sư cần kiểm bộ nhớ trước khi dựng trên desktop-linux rồi trả về context cũ."],
  ask:["Order saving the old name, switching, checking RAM and restoring.","Xếp theo thứ tự lưu tên cũ, chuyển, kiểm RAM rồi trả lại."],
  answer:[
    ["The selected context decides which engine answers. MemTotal reports its memory in bytes.","Context quyết định bộ máy nào trả lời. MemTotal cho biết bộ nhớ của nó theo byte."],
    ["Checking before switching measures the old engine. Saving after switching loses its name.","Kiểm trước khi chuyển sẽ đo máy cũ. Lưu sau khi chuyển thì mất tên cũ."],
    ["On Desktop the VM limit may explain a failed build on a laptop with free RAM.","Trên Desktop, trần máy ảo có thể giải thích vì sao dựng hỏng dù laptop dư RAM."]],
  hints:[
    ["Which command changes state?","Lệnh nào đổi trạng thái?"],
    ["Identify the old name","Tìm tên cũ"]],
  mistakes:[
    ["You read laptop RAM. The VM has a limit.","Bạn đọc RAM laptop vì cùng máy. Thật ra máy ảo có trần riêng."],
    ["You switch first. The old name is lost.","Bạn chuyển trước vì cần dựng ngay. Thật ra tên cũ chưa được lưu."]],
  steps:["old=$(docker context show)","docker context use desktop-linux","docker info --format '{{.MemTotal}}'","docker context use \"$old\""] },
{ kind:"manual",
  title:["A faster build folder","Thư mục dựng nhanh hơn"],
  terms:[],
  story:["A frontend team needs to keep editing src from a Mac. Move its generated cache away from shared storage by editing Compose only.","Nhóm frontend cần tiếp tục sửa src trên Mac. Hãy tách cache sinh ra khỏi vùng chia sẻ bằng cách chỉ sửa Compose."],
  answer:[
    ["The more specific mount covers just the cache folder.","Phép gắn cụ thể hơn chỉ che thư mục cache."],
    ["A read-only cache blocks writes. Replacing the whole bind hides source edits.","Cache chỉ đọc sẽ chặn ghi. Thay cả bind sẽ che phần sửa mã."],
    ["On WSL2 keep source on the Linux file system too.","Trên WSL2 hãy đặt cả mã nguồn trong hệ tệp Linux."]],
  hints:[
    ["Which folder is generated?","Thư mục nào được sinh ra?"],
    ["Check the nested path","Kiểm đường dẫn con"]],
  mistakes:[
    ["You use a bind for speed. It still crosses the VM.","Bạn dùng bind vì tiện xem tệp. Thật ra vẫn đi qua máy ảo."],
    ["You keep ro. Writes fail.","Bạn giữ ro vì muốn an toàn. Thật ra cache cần quyền ghi."]],
  lab:"c134a",
  hide:true,
  steps:[
    ["Keep `./src:/app:ro`.","Giữ `./src:/app:ro`."],
    ["Mount a writable volume libs at `/app/cache`.","Gắn volume libs cho phép ghi tại `/app/cache`."],
    ["Declare `dkp-c134a-libs` with label `dkp.lab=c134a` and validate.","Khai `dkp-c134a-libs` với nhãn `dkp.lab=c134a` rồi kiểm."]] },
{ kind:"manual",
  title:["A Windows checkout","Bản mã lấy từ Windows"],
  terms:["CRLF"],
  story:["A teammate sends a shell script with CRLF. Linux rejects its interpreter and the team needs a rule for future checkouts.","Đồng đội gửi script shell có CRLF. Linux từ chối trình thông dịch và nhóm cần quy tắc cho các lần lấy mã sau."],
  answer:[
    ["The extra byte becomes part of the interpreter path. LF ends the line cleanly.","Byte thừa thành một phần đường dẫn trình thông dịch. LF kết thúc dòng đúng cách."],
    ["Changing permissions leaves bytes intact. A Git rule alone leaves this copy unchanged.","Đổi quyền giữ nguyên byte. Chỉ thêm luật Git thì bản đang có vẫn vậy."],
    ["Use relative paths in Compose for a mixed team.","Dùng đường dẫn tương đối trong Compose khi nhóm dùng nhiều hệ điều hành."]],
  hints:[
    ["Inspect bytes","Xem từng byte"],
    ["Check future copies","Tính cả bản sau"]],
  mistakes:[
    ["You change chmod. The line still ends in CRLF.","Bạn đổi chmod vì tưởng thiếu quyền. Thật ra dòng vẫn có CRLF."],
    ["You fix only Git. This copy still fails.","Bạn chỉ sửa Git vì muốn sửa chung. Thật ra bản này vẫn lỗi."]],
  lab:"c134b",
  show:"c134b#loi",
  hide:true,
  steps:[
    ["Inspect `start.sh` with `od -c`.","Dùng `od -c` xem `start.sh`."],
    ["Remove CR and keep the greeting.","Bỏ CR và giữ câu chào."],
    ["Set `*.sh text eol=lf` in `.gitattributes`.","Đặt `*.sh text eol=lf` trong `.gitattributes`."]] },
{ kind:"incident",
  title:["A silent watcher","Trình theo dõi im lặng"],
  terms:["WSL2"],
  story:["On Windows with WSL2 a bind reads new text from /mnt/c/shop. The app waits for Linux change events and never reloads. The developer has already confirmed that the watcher works when the same source lives on a native Linux disk.","Trên Windows dùng WSL2, bind đọc được chữ mới từ /mnt/c/shop. Ứng dụng đợi sự kiện đổi tệp của Linux nhưng mã không nạp lại. Bạn ấy đã kiểm và thấy trình theo dõi hoạt động khi đặt cùng mã nguồn trên đĩa Linux thuần."],
  ask:["What should the developer move?","Bạn lập trình nên chuyển gì?"],
  answer:[
    ["Windows sharing can miss Linux file events. Work from the WSL distribution instead.","Chia sẻ từ Windows có thể thiếu sự kiện tệp Linux. Hãy làm việc trong bản phân phối WSL."],
    ["A tag changes the image. A bridge or port changes networking only.","Tag đổi ảnh. Cầu mạng hay cổng chỉ đổi đường mạng."],
    ["Use the WSL terminal and open the project there. In Compose use a relative path such as `./src`.","Dùng terminal WSL và mở dự án ở đó. Trong Compose hãy dùng đường dẫn tương đối như `./src`."]],
  hints:[
    ["Where is source stored?","Mã nằm đâu?"],
    ["What event is missing?","Thiếu sự kiện gì?"]],
  mistakes:[
    ["You reinstall Node. The mount stays.","Bạn cài lại Node vì nghĩ lỗi chương trình. Thật ra chỗ gắn vẫn vậy."],
    ["You switch ports. Events still fail.","Bạn đổi cổng vì thấy trang cũ. Thật ra sự kiện tệp vẫn thiếu."]],
  options:[
    ["The project into the Linux file system","Dự án vào hệ tệp Linux"],
    ["The image to another tag","Ảnh sang tag khác"],
    ["The container to a new bridge","Container sang cầu mạng khác"],
    ["The port to a higher number","Cổng lên số cao hơn"]] },
{ kind:"incident",
  title:["The size of a virtual disk","Kích thước đĩa ảo"],
  terms:[],
  story:["A Mac user finds a sparse Docker.raw file. Its apparent size is 64 GB but du reports 12 GB. The user needs to know how much host storage the file currently occupies. The laptop is nearly full and the user wants to identify the biggest files before moving any project data.","Người dùng Mac thấy tệp thưa Docker.raw. Kích thước biểu kiến là 64 GB nhưng du báo 12 GB. Bạn ấy cần biết tệp đang chiếm bao nhiêu chỗ trên máy. Laptop gần đầy nên bạn ấy muốn tìm tệp lớn nhất trước khi dời dữ liệu dự án."],
  ask:["Which number answers that question?","Con số nào cho biết dung lượng thực đang dùng?"],
  options:["12 GB","64 GB","52 GB","76 GB"],
  answer:[
    ["Du measures allocated blocks. Sparse files can have large holes without allocated storage.","Du đo số khối đã cấp. Tệp thưa có thể chứa khoảng trống lớn chưa cấp chỗ."],
    ["The apparent size includes the holes. The difference and the sum describe neither allocation nor free space.","Kích thước biểu kiến tính cả khoảng trống. Hiệu và tổng không nói được chỗ đã cấp hay chỗ còn trống."],
    ["Use docker system df to inspect Docker objects separately.","Dùng docker system df để xem riêng các đối tượng Docker."]],
  hints:[
    ["Which command measures blocks?","Lệnh nào đo các khối?"],
    ["What is a hole?","Khoảng trống trong tệp là gì?"]],
  mistakes:[
    ["You count the whole file. Some blocks are unallocated.","Bạn tính cả tệp vì thấy 64 GB. Thật ra vài khối chưa được cấp."],
    ["You subtract sizes. That is not host free space.","Bạn lấy hiệu vì muốn biết đĩa trống. Thật ra đĩa còn chứa nhiều tệp khác."]] },
{ kind:"interview",
  title:["One team, three laptops","Ba laptop trong một nhóm"],
  terms:[],
  ask:["How do you compare a Mac, a Windows laptop and a Linux server before release?","Bạn so máy Mac, laptop Windows và máy chủ Linux ra sao trước khi phát hành?"],
  answer:[
    ["I compared docker info on three machines after a build died on Windows. Desktop runs Linux in a VM on Mac and Windows, so I checked its CPU and memory limits first. I moved our Windows checkout into WSL and kept dependencies on a volume on Mac. That made local inspection less convenient. For release I checked the server architecture and built for amd64 in CI. Rosetta helped me test locally, but I still ran a final check on native Linux.","Em từng so docker info trên ba máy sau khi lượt dựng chết trên Windows. Desktop chạy Linux trong máy ảo trên Mac và Windows nên em kiểm trần CPU và RAM trước. Em dời mã vào WSL và giữ thư viện trong volume trên Mac. Cách này hơi bất tiện khi cần xem tệp. Em kiểm kiến trúc máy chủ rồi dựng bản amd64 trên CI. Rosetta giúp em thử tại chỗ nhưng em vẫn kiểm lần cuối trên Linux thuần."]],
  hints:[
    ["Compare the machines","So từng máy"],
    ["Name a cost","Nêu điểm bất tiện"]],
  mistakes:[
    ["You trust the Mac test. Translation may hide a mismatch.","Bạn tin bản thử Mac vì chạy được. Thật ra bộ dịch có thể che lỗi kiến trúc."],
    ["You compare only RAM. Disk limits differ too.","Bạn chỉ so RAM vì vừa sập. Thật ra trần đĩa cũng có thể khác."]],
  follow:["What else matters on company laptops?","Còn điểm nào cần kiểm trên máy công ty?"],
  followAnswer:["I would check the Desktop licence and the approved tools before choosing Desktop, Colima or OrbStack.","Em kiểm giấy phép Desktop và danh sách công cụ được duyệt trước khi chọn Desktop, Colima hay OrbStack."],
  rubric:[
    ["Checks limits","Kiểm giới hạn"],
    ["Explains sharing","Giải thích chia sẻ"],
    ["Checks target","Kiểm đích"]] },
]
