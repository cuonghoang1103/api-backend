// 14.1
export default [
{ kind:"read",
  title:["An unattended script","Script chạy vắng người"],
  terms:["TTY"],
  story:["A CI script starts an Alpine tool with input from /dev/null. The same command worked in an interactive terminal.","Script CI chạy công cụ Alpine với đầu vào từ /dev/null. Lệnh này từng chạy được ở terminal tương tác."],
  ask:["What should the script drop?","Script nên bỏ gì?"],
  answer:[
    ["The error names the missing terminal. The command needs neither input nor a TTY.","Lỗi chỉ ra thiếu terminal. Lệnh này không cần đầu vào hay TTY."],
    ["The other flags control cleanup, networking and image fetching.","Các cờ khác lo dọn dẹp, mạng và tải ảnh."],
    ["Keep just `-i` for a tool reading a pipe.","Với công cụ đọc qua ống dẫn, giữ riêng `-i`."]],
  hints:[
    ["Read stdin","Xem stdin"],
    ["Check the flags","Kiểm các cờ"]],
  mistakes:[
    ["You add a terminal to CI. The tool needs none.","Bạn cấp terminal vì quen chạy tay. Thật ra công cụ không cần."],
    ["You drop cleanup. The error stays.","Bạn bỏ tự dọn vì tưởng xoá sớm. Thật ra lỗi vẫn còn."]],
  options:["-it","--rm","--network=none","--pull=never"],
  show:"c141a#doc" },
{ kind:"predict",
  title:["A report on Linux","Báo cáo trên Linux"],
  terms:["UID"],
  story:["A Linux laptop runs ordinary Docker without UID remapping. A root tool creates a new file in a writable bind. The same user also tests on Docker Desktop for Mac.","Laptop Linux chạy Docker thường, không ánh xạ lại UID. Công cụ root tạo tệp trong bind cho phép ghi. Người dùng cũng thử trên Docker Desktop cho Mac."],
  ask:["Who owns the new Linux file?","Ai sở hữu tệp mới trên Linux?"],
  answer:[
    ["The writing process has UID 0. The host sees the same number.","Tiến trình ghi có UID 0. Máy chủ thấy cùng con số."],
    ["The caller and folder owner need not match it. The image author has no role.","Người gọi và chủ thư mục có thể mang số khác. Tác giả ảnh không liên quan."],
    ["Use `-u \"$(id -u):$(id -g)\"` on Linux. Desktop on Mac handles ownership through file sharing.","Dùng `-u \"$(id -u):$(id -g)\"` trên Linux. Desktop cho Mac xử lý quyền qua lớp chia sẻ."]],
  hints:[
    ["Who writes?","Ai ghi?"],
    ["Check remapping","Kiểm ánh xạ"]],
  mistakes:[
    ["You rely on folder ownership. New files use process UID.","Bạn tin chủ thư mục vì tệp nằm trong đó. Thật ra tệp mới lấy UID tiến trình."],
    ["You assume Mac behavior. Linux has no sharing layer here.","Bạn áp kết quả Mac vì cùng lệnh. Thật ra Linux ở đây không qua lớp chia sẻ."]],
  options:["root",["The caller","Người gọi"],["The folder owner","Chủ thư mục"],["The image author","Tác giả ảnh"]] },
{ kind:"order",
  title:["A CSV threshold","Ngưỡng lọc CSV"],
  terms:[],
  story:["An analyst imports CSV into SQLite as text. She needs scores of at least 7, including decimals. The local CSV has a header with name and score. The analyst enters the dot commands at the SQLite prompt.","Bạn phân tích nhập CSV vào SQLite dưới dạng chữ. Bạn ấy cần điểm từ 7 trở lên, kể cả số lẻ. Tệp CSV tại chỗ có dòng đầu ghi name và score. Bạn ấy gõ các lệnh bắt đầu bằng dấu chấm trong SQLite."],
  ask:["Order invocation, CSV mode, import and numeric filter.","Xếp theo thứ tự gọi công cụ, chọn chế độ CSV, nhập rồi lọc số."],
  answer:[
    ["The mount gives access to the CSV. The cast compares numeric values.","Phép gắn cho đọc CSV. Cast giúp so theo giá trị số."],
    ["Text comparison can rank 10 below 7. Import must follow mode selection.","So chữ có thể xếp 10 dưới 7. Phải chọn chế độ trước khi nhập."],
    ["Include a two-digit score in your check.","Hãy thử cả điểm hai chữ số."]],
  hints:[
    ["Locate the input","Tìm đầu vào"],
    ["Check the type","Kiểm kiểu dữ liệu"]],
  mistakes:[
    ["You compare strings. Their order differs.","Bạn so chữ vì nhìn giống số. Thật ra thứ tự khác nhau."],
    ["You omit the workdir. Relative paths can fail.","Bạn bỏ thư mục chạy vì đã gắn. Thật ra đường dẫn tương đối có thể sai."]],
  steps:["docker run --rm -v \"$PWD\":/w:ro -w /w keinos/sqlite3:3.53.4 sqlite3 :memory:",".mode csv",".import marks.csv marks","SELECT * FROM marks WHERE CAST(score AS REAL)>=7;"] },
{ kind:"manual",
  title:["A folder with spaces","Thư mục có dấu cách"],
  terms:[],
  story:["A coordinator needs a sorted list of distinct fruit names. The original list must stay read-only inside the tool.","Bạn điều phối cần danh sách trái cây đã sắp, mỗi tên một lần. Công cụ chỉ được đọc danh sách gốc."],
  answer:[
    ["The host shell writes the output. The tool only reads the input.","Shell trên máy ghi kết quả. Công cụ chỉ đọc đầu vào."],
    ["Writing inside /w would fail. Without quotes the path splits.","Ghi trong /w sẽ hỏng. Thiếu nháy thì đường dẫn bị tách."],
    ["In PowerShell use the current path from PWD and quote it too.","Trong PowerShell cũng lấy đường dẫn hiện tại từ PWD và đặt trong nháy."]],
  hints:[
    ["Quote the folder","Đặt nháy cho thư mục"],
    ["Which shell writes?","Shell nào ghi?"]],
  mistakes:[
    ["You omit quotes. Spaces split arguments.","Bạn bỏ nháy vì tên quen. Thật ra dấu cách tách đối số."],
    ["You redirect inside. The mount is read-only.","Bạn chuyển đầu ra bên trong vì tiện. Thật ra chỗ gắn chỉ đọc."]],
  lab:"c141a",
  hide:true,
  steps:[
    ["Enter `daily notes`.","Vào `daily notes`."],
    ["Run `alpine:3.20` as `dkp-c141a` with `--rm`, label `dkp.lab=c141a` and a read-only bind at `/w`. Use `sort -u` there.","Chạy `alpine:3.20` tên `dkp-c141a` với `--rm`, nhãn `dkp.lab=c141a` và bind chỉ đọc ở `/w`. Dùng `sort -u` tại đó."],
    ["Save stdout as `sorted.txt` beside `list.txt`.","Lưu stdout thành `sorted.txt` cạnh `list.txt`."]] },
{ kind:"manual",
  title:["A function for arguments","Hàm giữ nguyên đối số"],
  terms:[],
  story:["A Node tool loses spaces in report names. Its shell function receives the entire argument list correctly from the caller.","Công cụ Node làm mất dấu cách trong tên báo cáo. Hàm shell nhận đúng toàn bộ đối số từ người gọi."],
  answer:[
    ["Quoted at-sign expansion preserves argument boundaries.","Khai triển dấu a còng trong nháy giữ ranh giới từng đối số."],
    ["Unquoted star splits words. Quoted star joins the list.","Dấu sao trần tách chữ. Đặt sao trong nháy lại ghép cả danh sách."],
    ["Use a named cache for frequent downloads if needed.","Có thể dùng volume cache cho lượt tải thường xuyên."]],
  hints:[
    ["Count arguments","Đếm đối số"],
    ["Inspect expansion","Xem cách khai triển"]],
  mistakes:[
    ["You quote star. It joins arguments.","Bạn đặt sao trong nháy vì muốn giữ dấu cách. Thật ra các đối số bị ghép."],
    ["You run bash tool.sh. The function ends with it.","Bạn chạy bash tool.sh vì muốn nạp hàm. Thật ra hàm mất khi shell con thoát."]],
  lab:"c141b",
  hide:true,
  steps:[
    ["Open `tool.sh`.","Mở `tool.sh`."],
    ["Forward each argument separately with `\"$@\"`.","Chuyển từng đối số bằng `\"$@\"`."],
    ["Source the file and run `tool args.js 'a b' c`.","Nạp tệp rồi chạy `tool args.js 'a b' c`."]] },
{ kind:"incident",
  title:["A video tool","Công cụ cắt video"],
  terms:["ENTRYPOINT"],
  story:["A teammate writes a wrapper for ffmpeg. Its image has ENTRYPOINT ffmpeg and the input clip is in the mounted working folder. The wrapper should create a GIF in that folder and remove the container afterward.","Đồng đội viết hàm gọi ffmpeg. Ảnh có ENTRYPOINT ffmpeg và video nằm trong thư mục làm việc đã gắn. Hàm cần tạo GIF ở thư mục đó rồi tự dọn container."],
  ask:["Which suffix should follow the image?","Sau tên ảnh nên ghi gì?"],
  answer:[
    ["The image already starts ffmpeg. Pass its input and output arguments.","Ảnh đã chạy ffmpeg. Hãy truyền đầu vào và đầu ra cho nó."],
    ["Repeating ffmpeg adds an extra argument. Node is unrelated and Docker flags belong before the image.","Lặp ffmpeg sẽ thừa đối số. Node không liên quan và cờ Docker nằm trước ảnh."],
    ["Inspect the entrypoint when swapping tools.","Xem entrypoint khi đổi công cụ."]],
  hints:[
    ["Find the executable","Tìm chương trình"],
    ["Separate flags","Tách cờ"]],
  mistakes:[
    ["You repeat ffmpeg. It becomes an argument.","Bạn gõ lại ffmpeg vì quen lệnh máy. Thật ra nó thành đối số."],
    ["You put cleanup last. The tool receives it.","Bạn đặt cờ dọn cuối vì muốn xoá sau. Thật ra công cụ nhận cờ đó."]],
  options:["-i clip.mp4 clip.gif","ffmpeg -i clip.mp4 clip.gif","node clip.mp4","--rm -i clip.mp4 clip.gif"] },
{ kind:"interview",
  title:["A tool for one afternoon","Công cụ dùng một buổi"],
  terms:[],
  ask:["When do you borrow a tool from an image?","Khi nào bạn mượn công cụ từ ảnh?"],
  answer:[
    ["I borrowed Pandoc to convert one set of notes. I pinned the image and mounted only the notes folder, then checked the HTML on my laptop. The first download took longer than the conversion, but I avoided changing anyone’s local setup. For Node I used two tags to compare a script without switching my local version. I would install a tool I use every minute. For a frequent container command I would keep a small shell function and a separate download cache.","Em từng mượn Pandoc để đổi một bộ ghi chú. Em ghim ảnh, chỉ gắn thư mục ghi chú rồi kiểm HTML trên laptop. Lần tải đầu lâu hơn cả lúc chuyển đổi nhưng không ảnh hưởng bộ cài của nhóm. Với Node em dùng hai tag để so một script mà không đổi bản trên máy. Công cụ dùng liên tục thì em cài hẳn. Với lệnh container hay dùng, em viết hàm shell và giữ cache tải riêng."]],
  hints:[
    ["Recall a one-off task","Nhớ việc làm một lần"],
    ["Count downloads","Tính lượt tải"]],
  mistakes:[
    ["You mount everything. The tool sees extra files.","Bạn gắn cả ổ vì tiện. Thật ra công cụ thấy thêm tệp."],
    ["You reuse a moving tag. Versions may drift.","Bạn dùng tag động vì dễ nhớ. Thật ra phiên bản có thể đổi."]],
  follow:["Does a major tag freeze the exact patch?","Tag phiên bản lớn có ghim đúng bản vá không?"],
  followAnswer:["No. I would pin the exact release or digest for reproducibility.","Không. Em ghim bản cụ thể hoặc digest để chạy lại đúng bản."],
  rubric:[
    ["Limits access","Giới hạn truy cập"],
    ["Pins versions","Ghim phiên bản"],
    ["Weighs startup cost","Cân nhắc thời gian bật"]] },
]
