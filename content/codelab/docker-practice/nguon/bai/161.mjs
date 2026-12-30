// 16.1
export default [
{ kind:"read",
  title:["The first clinic image","Ảnh đầu tiên của phòng khám"],
  terms:[],
  story:["The clinic team reviews a small API Dockerfile before build. Its security rule requires a nonroot process and no compiler in the final image. The reviewer checks the last stage.","Nhóm đặt lịch duyệt Dockerfile API nhỏ trước khi dựng. Quy định yêu cầu tiến trình chạy bằng user thường và ảnh cuối không chứa trình biên dịch. Người duyệt xem stage cuối."],
  ask:["Which instruction violates the user rule even if the script path is fixed?","Chỉ thị nào vi phạm quy định về user dù đã sửa đường dẫn script?"],
  answer:[
    ["USER selects the account for the default command. The final stage explicitly selects root.","USER chọn tài khoản chạy lệnh mặc định. Stage cuối chọn thẳng root."],
    ["COPY changes file ownership. WORKDIR sets a directory and CMD chooses the program and arguments.","COPY đổi chủ tệp. WORKDIR đặt thư mục còn CMD chọn chương trình và đối số."],
    ["Check both the configured user and the effective identity on a running image.","Kiểm cả user trong cấu hình và danh tính thực lúc chạy ảnh."]],
  hints:[
    ["Find the last USER.","Tìm USER cuối."],
    ["Who owns the copied files?","Ai sở hữu tệp đã chép?"]],
  mistakes:[
    ["You trust chown. It only changes file ownership.","Bạn tin chown vì thấy tên node. Thật ra nó chỉ đổi chủ tệp."],
    ["You read node as a user. Here it names the program.","Bạn đọc node là tên user vì thấy trong CMD. Thật ra chỗ đó là tên chương trình."]],
  options:["USER root","COPY --from=build --chown=node:node /app/dist ./dist","WORKDIR /app","CMD [\"node\", \"src/index.js\"]"],
  show:"c161a#doc" },
{ kind:"predict",
  title:["The clinic’s query engine","Engine theo nền tảng"],
  terms:["libc"],
  story:["The clinic API uses Prisma 6 with only the native engine generated on Debian with glibc. The runtime switches to Alpine with musl on the same CPU. The database itself is reachable and the connection settings are correct.","API đặt lịch dùng Prisma 6, chỉ sinh engine native trên Debian với glibc. Runtime chuyển sang Alpine dùng musl trên cùng CPU. Cơ sở dữ liệu vẫn truy cập được và cấu hình kết nối đúng."],
  ask:["What is most likely on the first query?","Điều gì dễ xảy ra khi truy vấn lần đầu?"],
  answer:[
    ["The generated engine targets a different libc.","Engine sinh ra nhắm tới libc khác."],
    ["The server cannot convert native code. Neither a database switch nor package installation happens automatically.","Máy chủ không chuyển mã máy. Không có bước tự đổi cơ sở dữ liệu hay cài gói."],
    ["Match the base and OpenSSL target at generation and runtime.","Khớp ảnh nền và đích OpenSSL lúc sinh mã và lúc chạy."]],
  hints:[
    ["Compare the two bases","So hai ảnh nền"],
    ["Where is the engine generated?","Engine sinh ở đâu?"]],
  mistakes:[
    ["You match CPU alone. Libraries differ.","Bạn chỉ so CPU vì cùng kiến trúc. Thật ra thư viện khác nhau."],
    ["You rebuild the same stages. The mismatch persists.","Bạn dựng lại vì nghĩ cache cũ. Thật ra hai stage vẫn lệch."]],
  options:[
    ["The engine fails to load","Engine không nạp được"],
    ["The query silently uses SQLite","Truy vấn tự chuyển sang SQLite"],
    ["The runtime installs glibc automatically","Runtime tự cài glibc"],
    ["The database converts the library","Cơ sở dữ liệu đổi thư viện"]] },
{ kind:"order",
  title:["A cache-friendly build","Dựng ảnh để tận dụng cache"],
  terms:[],
  story:["The clinic API generates Prisma during npm ci. Source changes daily. The schema and lock file change rarely. The team is reviewing four Dockerfile instructions and wants to reuse installed dependencies after editing a route.","API đặt lịch sinh Prisma trong npm ci. Mã nguồn đổi hằng ngày. Schema và tệp khoá ít đổi. Nhóm đang duyệt bốn bước Dockerfile và muốn dùng lại thư viện đã cài sau khi sửa một tuyến."],
  ask:["Order dependency inputs, installation, source copy and compilation.","Xếp đầu vào phụ thuộc, cài đặt, chép mã rồi biên dịch."],
  answer:[
    ["Install before copying frequently edited code. Keep schema available for generation.","Cài trước khi chép mã thường sửa. Cần có schema khi sinh engine."],
    ["Copying source early breaks useful cache hits. Compiling before source is present cannot work.","Chép mã sớm làm mất lượt dùng cache. Thiếu mã thì không biên dịch được."],
    ["The first two COPY lines form one dependency step here. Keep the schema under prisma.","Hai dòng COPY đầu được xếp chung thành một bước chuẩn bị. Giữ schema dưới prisma."]],
  hints:[
    ["Which files affect install?","Tệp nào ảnh hưởng lượt cài?"],
    ["When does compilation run?","Khi nào biên dịch?"]],
  mistakes:[
    ["You copy everything early. Edits invalidate installation.","Bạn chép hết trước vì tiện. Thật ra sửa mã làm mất cache cài đặt."],
    ["You omit the lock file. npm ci requires it.","Bạn bỏ tệp khoá vì đã có package.json. Thật ra npm ci cần nó."]],
  steps:["COPY package.json package-lock.json ./\nCOPY prisma ./prisma","RUN --mount=type=cache,target=/root/.npm npm ci","COPY src ./src","RUN npm run build"] },
{ kind:"manual",
  title:["A small API package","Gói API nhỏ"],
  terms:[],
  story:["The clinic team uses a minimal Node script to check its runtime stage. The file already copies source to dist without a compiler.","Nhóm đặt lịch dùng script Node tối giản để kiểm stage runtime. Tệp đã chép mã vào dist mà không cần trình biên dịch."],
  answer:[
    ["The final stage ships only dist and uses a nonroot account.","Stage cuối chỉ mang dist và dùng tài khoản thường."],
    ["Copying all source would defeat the packaging goal. Running a custom command would skip the default.","Chép cả mã nguồn sẽ sai mục tiêu đóng gói. Ghi lệnh riêng sẽ bỏ qua lệnh mặc định."],
    ["For the full app test a database query too.","Với ứng dụng đầy đủ hãy thử thêm truy vấn cơ sở dữ liệu."]],
  hints:[
    ["Read the final stage","Đọc stage cuối"],
    ["Check user and path","Kiểm user và đường dẫn"]],
  mistakes:[
    ["You override CMD. The default stays broken.","Bạn ghi đè CMD vì muốn chạy ngay. Thật ra lệnh mặc định vẫn hỏng."],
    ["You test as root. Permissions differ.","Bạn thử bằng root vì tiện. Thật ra quyền khác nhau."]],
  lab:"c161a",
  hide:true,
  steps:[
    ["Run the runtime as node and point CMD to `dist/index.js`.","Chạy runtime bằng node và trỏ CMD tới `dist/index.js`."],
    ["Build target runtime as `dkp-c161a:api` with `--network=none --pull=false --label dkp.lab=c161a`.","Dựng đích runtime thành `dkp-c161a:api` với `--network=none --pull=false --label dkp.lab=c161a`."],
    ["Run it with `--rm --name dkp-c161a --label dkp.lab=c161a` and check the greeting.","Chạy với `--rm --name dkp-c161a --label dkp.lab=c161a` rồi kiểm câu chào."]] },
{ kind:"manual",
  title:["A clean context","Ngữ cảnh sạch"],
  terms:["build context"],
  story:["The clinic team wants a clean build context. Local engines and private settings must stay out, but the sample settings should remain available.","Nhóm đặt lịch muốn build context sạch. Engine trên máy và cấu hình riêng phải nằm ngoài, còn tệp mẫu vẫn cần dùng được."],
  answer:[
    ["The last matching rule allows the sample file. Local dependencies stay outside the context.","Luật khớp cuối cho phép tệp mẫu. Thư viện trên máy nằm ngoài ngữ cảnh."],
    ["Git ignore alone does not filter the Docker context. Reversing the rules hides the sample.","Chỉ dùng Git ignore thì không lọc ngữ cảnh Docker. Đảo luật sẽ che tệp mẫu."],
    ["Measure context size on a clean build.","Đo kích thước ngữ cảnh khi dựng sạch."]],
  hints:[
    ["Check the last match","Xem luật khớp cuối"],
    ["Where is the context root?","Gốc ngữ cảnh ở đâu?"]],
  mistakes:[
    ["You edit Git rules. Docker uses its own file.","Bạn sửa luật Git vì quen tay. Thật ra Docker dùng tệp riêng."],
    ["You keep local packages. Native modules may differ.","Bạn giữ gói trên máy vì đỡ cài. Thật ra mô đun native có thể khác."]],
  lab:"c161b",
  show:"c161b#loi",
  hide:true,
  steps:[
    ["Edit `.dockerignore` beside the Dockerfile.","Sửa `.dockerignore` cạnh Dockerfile."],
    ["Exclude node_modules, dist, .git and Dockerfile* on separate lines.","Loại node_modules, dist, .git và Dockerfile* trên từng dòng riêng."],
    ["Exclude `.env*` then allow `!.env.example`.","Loại `.env*` rồi cho phép `!.env.example`."]] },
{ kind:"incident",
  title:["The missing calendar styles","Lịch mất kiểu hiển thị"],
  terms:["standalone"],
  story:["The clinic web app starts with Next.js standalone. Its HTML arrives but requests for /_next/static CSS return 404. The final stage copied just standalone. The browser requests the same static paths shown in the page source.","Web đặt lịch chạy Next.js standalone. HTML tới được nhưng CSS ở /_next/static trả 404. Stage cuối chỉ chép standalone. Trình duyệt gọi đúng các đường dẫn tài nguyên tĩnh trong mã nguồn của trang."],
  ask:["What should the build add?","Bản dựng cần thêm gì?"],
  answer:[
    ["Standalone contains the server and traced dependencies. Static assets need a separate copy.","Standalone có máy chủ và phụ thuộc đã truy vết. Tài nguyên tĩnh cần chép riêng."],
    ["Public covers another path. A different user or timeout cannot supply missing files.","Public phục vụ đường khác. Đổi user hay thời hạn không tạo tệp thiếu."],
    ["Test a representative asset as well as the page.","Thử một tài nguyên cụ thể cùng với trang."]],
  hints:[
    ["Read the failing URL","Đọc URL lỗi"],
    ["Check the copy list","Kiểm danh sách chép"]],
  mistakes:[
    ["You test HTML only. Styles may be missing.","Bạn chỉ thử HTML vì trang trả 200. Thật ra kiểu hiển thị có thể thiếu."],
    ["You copy public. The CSS lives elsewhere.","Bạn chép public vì chứa ảnh. Thật ra CSS nằm chỗ khác."]],
  options:[
    ["Copy .next/static into the runtime","Chép .next/static vào runtime"],
    ["Copy only public","Chỉ chép public"],
    ["Set a different Node user","Đổi user Node"],
    ["Increase the health timeout","Tăng thời hạn kiểm sức khoẻ"]] },
{ kind:"interview",
  title:["A release candidate","Bản chờ phát hành"],
  terms:[],
  ask:["The build finished without errors. How would you verify the clinic API image before shipping?","Lượt dựng đã xong mà không báo lỗi. Bạn kiểm ảnh API đặt lịch thế nào trước khi phát hành?"],
  answer:[
    ["I built the clinic API in stages and kept the compiler outside runtime. I checked the transfer size separately from disk use, then started the image with a disposable database and queried slots. I verified the health endpoint and tried writing to the code directory as the node user. That extra test added time but caught a native engine mismatch. I also stopped the container and checked the shutdown log to confirm that the app handled SIGTERM before the deadline.","Em từng dựng API đặt lịch nhiều stage và để trình biên dịch ngoài runtime. Em kiểm dung lượng truyền riêng với chỗ chiếm trên đĩa, rồi bật ảnh với cơ sở dữ liệu tạm và truy vấn giờ trống. Em kiểm đường sức khoẻ và thử ghi vào thư mục mã bằng user node. Bước thử thêm tốn giờ nhưng bắt được lỗi engine native. Em còn dừng container và xem log để xác nhận ứng dụng xử lý SIGTERM kịp hạn."]],
  hints:[
    ["Test a query","Thử truy vấn"],
    ["Check the signal","Kiểm tín hiệu"]],
  mistakes:[
    ["You compare disk only. Transfers differ.","Bạn chỉ so đĩa vì thấy ảnh lớn. Thật ra dung lượng tải khác."],
    ["You trust health alone. Queries may fail.","Bạn tin sức khoẻ vì trả 200. Thật ra truy vấn vẫn có thể hỏng."]],
  follow:["Why use tini?","Vì sao dùng tini?"],
  followAnswer:["It forwards signals and reaps child processes. I still test that Node closes its server.","Nó chuyển tín hiệu và thu dọn tiến trình con. Em vẫn kiểm Node có đóng máy chủ không."],
  rubric:[
    ["Checks runtime","Kiểm runtime"],
    ["Tests access","Thử quyền"],
    ["Verifies shutdown","Kiểm lúc dừng"]] },
]
