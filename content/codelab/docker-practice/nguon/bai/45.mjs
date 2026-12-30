export default [
{
  kind: "read",
  title: ["The inherited server","Máy chủ có sẵn"],
  terms: [],
  answer: [
    ["Both arrays match. The final FROM supplies them.","Hai mảng trùng nhau. FROM cuối cung cấp chúng."],
    ["COPY adds files. HTML is served after startup. A port cannot select a program.","COPY thêm tệp. HTML được phục vụ sau khi khởi động. Cổng không chọn chương trình."],
    ["Inspect the base before overriding its script.","Hãy xem ảnh nền trước khi ghi đè script của nó."]
  ],
  hints: [
    ["Compare both arrays.","So hai mảng."],
    ["Which line selects the base?","Dòng nào chọn nền?"]
  ],
  mistakes: [
    ["You add CMD. It can replace useful defaults.","Bạn thêm CMD vì thấy thiếu lệnh. Thật ra có thể mất mặc định hữu ích."],
    ["You rely on the port. It runs nothing.","Bạn trông chờ vào cổng vì thấy số 80. Thật ra cổng không chạy chương trình."]
  ],
  story: ["A designer ships a static menu. The final recipe has no start command. A reviewer compares the base and the new image.", "Nhóm thiết kế phát hành thực đơn tĩnh. Dockerfile cuối không có lệnh khởi động. Người duyệt so ảnh nền và ảnh mới."],
  ask: ["Why can the image start a server?","Vì sao ảnh mới vẫn khởi động được máy chủ?"],
  options: [
    ["It inherited the startup settings","Nó kế thừa cấu hình khởi động"],
    ["COPY runs the server","COPY chạy máy chủ"],
    ["HTML starts nginx","HTML khởi động nginx"],
    ["Docker chooses a server by port","Docker chọn máy chủ theo cổng"]
  ],
  show: "c45b#doc",
},
{
  kind: "predict",
  title: ["A public link","Đường dẫn công khai"],
  terms: [],
  answer: [
    ["The bundle already contains blue.","Mã trình duyệt đã chứa blue."],
    ["Green reaches the server environment only. The browser neither joins the values nor loses the first.","Green chỉ vào môi trường máy chủ. Trình duyệt không ghép hai giá trị và cũng không mất giá trị cũ."],
    ["Build per public configuration or serve a separate runtime config.","Hãy dựng theo từng cấu hình công khai hoặc để máy chủ cấp cấu hình riêng lúc chạy."]
  ],
  hints: [
    ["When is JavaScript generated?","JavaScript sinh lúc nào?"],
    ["Does the browser read the container environment?","Trình duyệt có đọc môi trường container không?"]
  ],
  mistakes: [
    ["You restart. The bundle stays fixed.","Bạn bật lại máy chủ vì muốn đọc biến mới. Thật ra mã đã đóng gói vẫn giữ nguyên."],
    ["You use a public prefix for private data. Clients can read it.","Bạn dùng tiền tố công khai vì nghĩ biến chỉ ở máy chủ. Thật ra khách đọc được giá trị."]
  ],
  story: ["A Next.js page reads `process.env.NEXT_PUBLIC_SHOP` directly. The build embeds `blue` in the browser bundle. The operator starts the same image with a new value. The page was built for a test shop and the team wants to reuse the bundle for a second shop without compiling it again.", "Trang Next.js đọc trực tiếp `process.env.NEXT_PUBLIC_SHOP`. Lượt dựng nhúng `blue` vào mã trình duyệt. Người vận hành chạy cùng ảnh với giá trị mới. Trang được dựng cho cửa hàng thử nghiệm và nhóm muốn dùng lại mã đã đóng gói cho cửa hàng thứ hai mà không biên dịch lại."],
  ask: ["What does the browser display?","Trình duyệt hiện gì?"],
  options: ["blue","green","blue green",["Empty","Chuỗi rỗng"]],
  show: "docker run -e NEXT_PUBLIC_SHOP=green web",
},
{
  kind: "order",
  title: ["The production tree","Cây thư viện chạy thật"],
  terms: [],
  answer: [
    ["Build inherits manifests and replaces its own tree. The runtime takes the original tree and output.","Stage build kế thừa bản khai và thay cây thư viện riêng. Stage chạy lấy cây ban đầu và kết quả."],
    ["The production install lacks the compiler. Copying the build tree would include development tools.","Chỉ cài gói chạy thật thì thiếu trình biên dịch. Chép cây build sẽ mang theo công cụ phát triển."],
    ["If Prisma generates a client inside node_modules, verify the exact tree being shipped.","Nếu Prisma sinh client trong node_modules, hãy kiểm đúng cây thư viện đem đi."]
  ],
  hints: [
    ["Which stage gets the compiler?","Stage nào nhận trình biên dịch?"],
    ["Where does dist first exist?","dist xuất hiện đầu tiên ở đâu?"]
  ],
  mistakes: [
    ["You copy build dependencies. They include the compiler.","Bạn chép cây build vì thấy biên dịch thành công. Thật ra cây đó có cả trình biên dịch."],
    ["You install only production packages. Compilation needs more.","Bạn chỉ cài gói chạy thật vì muốn tiết kiệm. Thật ra biên dịch cần thêm gói."]
  ],
  story: ["A TypeScript service needs a compiler and production dependencies. The runtime takes only the production tree and compiled directory.", "Dịch vụ TypeScript cần trình biên dịch và thư viện chạy thật. Stage cuối chỉ lấy cây thư viện chạy thật và thư mục đã biên dịch."],
  ask: ["Create deps and install production packages, then build with all packages, then copy dependencies before output into a fresh runtime.","Tạo deps và cài gói chạy thật, sau đó biên dịch với đủ gói rồi chép thư viện trước kết quả vào stage chạy mới."],
  steps: ["FROM node:22-alpine AS deps","WORKDIR /app","COPY package*.json ./","RUN npm ci --omit=dev","FROM deps AS build","RUN npm ci","COPY src ./src","RUN npm run build","FROM node:22-alpine","COPY --from=deps /app/node_modules /app/node_modules","COPY --from=build /app/dist /app/dist"],
},
{
  kind: "manual",
  title: ["A certificate bundle","Bộ chứng chỉ cho ứng dụng"],
  terms: ["scratch"],
  answer: [
    ["Scratch has no trust store. The named source supplies the bundle.","Scratch không có kho chứng chỉ. Stage có tên cấp bộ chứng chỉ."],
    ["A static program can still need data files. The text stand-in cannot run.","Chương trình tĩnh vẫn có thể cần tệp dữ liệu. Tệp chữ mô phỏng không chạy được."],
    ["For Go, build on BUILDPLATFORM with CGO_ENABLED=0 and the target OS and CPU. Test HTTPS with a real binary. Distroless can supply certificates too.","Với Go, hãy dựng trên BUILDPLATFORM với CGO_ENABLED=0 cùng hệ điều hành và CPU đích. Thử HTTPS bằng chương trình thật. Distroless cũng có thể cấp chứng chỉ."]
  ],
  hints: [
    ["Which stage has the bundle?","Stage nào có bộ chứng chỉ?"],
    ["Where is the final root?","Gốc ảnh cuối nằm ở đâu?"]
  ],
  mistakes: [
    ["You assume static means no data. TLS needs trust roots.","Bạn bỏ chứng chỉ vì thấy chương trình tĩnh. Thật ra TLS vẫn cần nguồn tin cậy."],
    ["You use RUN in scratch. There is no shell.","Bạn gọi RUN trong scratch vì muốn kiểm tệp. Thật ra ở đó thiếu shell."]
  ],
  story: ["A Go tool uses a static binary and needs trusted certificates. For this exercise a text file models the binary. The output is a scratch image for inspection only.", "Công cụ Go chạy tĩnh cần bộ chứng chỉ tin cậy. Bài này dùng tệp chữ thay cho chương trình. Ảnh scratch chỉ để kiểm nội dung."],
  lab: "c45a",
  hide: true,
  steps: [
    ["Read `ctx/Dockerfile` and the mock file `ctx/tool`.","Đọc `ctx/Dockerfile` và tệp mô phỏng `ctx/tool`."],
    ["Copy `/etc/ssl/certs/ca-certificates.crt` from stage `certs` to the same path in scratch.","Chép `/etc/ssl/certs/ca-certificates.crt` từ stage `certs` vào cùng đường dẫn trong scratch."],
    ["Build `dkp-c45a:ok` with label `dkp.lab=c45a` from `ctx`.","Dựng `dkp-c45a:ok` từ `ctx` với nhãn `dkp.lab=c45a`."],
    ["Inspect the history without running the mock program.","Xem lịch sử ảnh và chỉ kiểm tệp mô phỏng."]
  ],
},
{
  kind: "manual",
  title: ["A route without a file","Đường dẫn không có tệp"],
  terms: [],
  answer: [
    ["The server checks the path first. A missing route falls back to the entry page.","Máy chủ tìm đường dẫn trước. Nếu thiếu thì trả trang vào của ứng dụng."],
    ["Always returning HTML breaks CSS. The base already starts nginx.","Luôn trả HTML sẽ làm hỏng CSS. Ảnh nền đã khởi động nginx."],
    ["Cache assets for long periods only if names change with content.","Chỉ nên lưu đệm lâu tài nguyên có tên đổi theo nội dung."]
  ],
  hints: [
    ["Which file exists?","Tệp nào có thật?"],
    ["What is the last fallback?","Đích dự phòng cuối là gì?"]
  ],
  mistakes: [
    ["You return HTML for all paths. CSS breaks.","Bạn trả HTML cho mọi đường dẫn vì muốn hỗ trợ trang con. Thật ra CSS sẽ hỏng."],
    ["You leave 404 as fallback. The route fails.","Bạn giữ 404 vì nghĩ thiếu tệp là lỗi. Thật ra trang con cần ứng dụng xử lý."]
  ],
  story: ["A shop has a client route `/orders`. Nginx must serve the main page there and still return the real file `/theme.css`.", "Trang bán hàng có đường dẫn `/orders` do trình duyệt xử lý. Nginx cần trả trang chính ở đó và vẫn trả đúng tệp `/theme.css`."],
  lab: "c45b",
  hide: true,
  steps: [
    ["Read `ctx/site.conf` and the two files in `ctx/site`.","Đọc `ctx/site.conf` và hai tệp trong `ctx/site`."],
    ["Use `try_files` to fall back to `/index.html` when a path is missing.","Dùng `try_files` để trả `/index.html` khi thiếu đường dẫn."],
    ["Build `dkp-c45b:ok` with label `dkp.lab=c45b` from `ctx`.","Dựng `dkp-c45b:ok` từ `ctx` với nhãn `dkp.lab=c45b`."],
    ["Check both paths with wget inside the container.","Kiểm cả hai đường dẫn bằng wget trong container."]
  ],
},
{
  kind: "incident",
  title: ["A page without pictures","Trang mất hình"],
  terms: [],
  answer: [
    ["Standalone leaves both directories out. Copy them beside the server.","Standalone bỏ cả hai thư mục. Hãy chép vào đúng đường dẫn cạnh máy chủ."],
    ["HOSTNAME affects listening. Public alone misses CSS. Installing packages cannot recover built assets.","HOSTNAME ảnh hưởng địa chỉ nghe. Chỉ public thì thiếu CSS. Cài gói không lấy lại tài nguyên đã dựng."],
    ["Test assets after a fresh start. Test localhost separately. A standalone server using the container hostname may need HOSTNAME=0.0.0.0 for a local probe.","Hãy thử tài nguyên sau khi khởi động mới. Kiểm riêng localhost. Máy chủ standalone dùng tên container có thể cần HOSTNAME=0.0.0.0 để phép kiểm nội bộ gọi được."]
  ],
  hints: [
    ["What was copied?","Đã chép những gì?"],
    ["Which requests reach the server?","Yêu cầu nào tới máy chủ?"]
  ],
  mistakes: [
    ["You change the port. HTTP works.","Bạn đổi cổng vì thấy trang lỗi. Thật ra HTTP đã hoạt động."],
    ["You copy only CSS. The logo still fails.","Bạn chỉ chép CSS vì muốn sửa giao diện. Thật ra logo vẫn thiếu."]
  ],
  story: ["Next.js standalone serves HTML. The browser gets 404 for CSS and a logo from `public`. The build output contains both directories. The release uses the generated server and has no external asset host.", "Next.js standalone trả HTML. Trình duyệt nhận 404 cho CSS và logo từ `public`. Kết quả dựng có đủ hai thư mục. Bản giao dùng máy chủ được sinh tự động và không có nơi phục vụ tài nguyên riêng."],
  ask: ["Which change brings back both assets?","Thay đổi nào khôi phục cả hai tài nguyên?"],
  options: [
    ["Copy `.next/static` and `public` separately","Chép riêng `.next/static` và `public`"],
    ["Set `HOSTNAME=0.0.0.0`","Đặt `HOSTNAME=0.0.0.0`"],
    ["Copy only `public`","Chỉ chép `public`"],
    ["Run `npm ci` in the final stage","Chạy `npm ci` ở stage cuối"]
  ],
  show: "COPY --from=build /app/.next/standalone ./",
},
{
  kind: "interview",
  title: ["A Python service","Dịch vụ Python"],
  terms: [],
  answer: [
    ["I packaged a small API with a driver that needed a compiler. I used Python slim in both stages and installed the build tools and headers in the first. I copied the installed packages from a separate prefix and kept only the runtime library in the last stage. I tested a real database call and set PYTHONUNBUFFERED so startup messages appeared quickly. Slim costs more space than some Alpine builds, but it let us use the wheels we had tested. I also checked the server address from outside the container.","Em từng đóng gói API nhỏ có trình điều khiển cần biên dịch. Em dùng Python slim ở cả hai stage, cài trình biên dịch và tệp tiêu đề ở stage đầu. Em chép gói đã cài từ thư mục riêng và chỉ giữ thư viện lúc chạy ở stage cuối. Em thử gọi cơ sở dữ liệu thật rồi đặt PYTHONUNBUFFERED để thấy log sớm. Slim có thể tốn thêm chỗ so với Alpine nhưng dùng được các gói dựng sẵn đã thử. Em còn kiểm địa chỉ nghe từ bên ngoài container."]
  ],
  hints: [
    ["What does the compiler need?","Trình biên dịch cần gì?"],
    ["What does the driver load at runtime?","Trình điều khiển nạp gì lúc chạy?"]
  ],
  mistakes: [
    ["You ship the compiler. It is only needed to build.","Bạn mang cả trình biên dịch vì thấy cài gói cần nó. Thật ra lúc chạy thường không cần."],
    ["You remove every system library. The driver can fail to load.","Bạn bỏ hết thư viện hệ thống vì muốn gọn. Thật ra trình điều khiển có thể không nạp được."]
  ],
  ask: ["How do you package a Python service with a compiled database driver?","Bạn đóng gói dịch vụ Python có trình điều khiển cơ sở dữ liệu cần biên dịch thế nào?"],
  rubric: [
    ["Separates build tools","Tách công cụ dựng"],
    ["Keeps runtime libraries","Giữ thư viện lúc chạy"],
    ["Tests a real call","Thử gọi thật"],
    ["Names a trade-off","Nêu điểm trừ"]
  ],
  follow: ["Why can a local probe pass while published requests fail?","Vì sao kiểm nội bộ qua mà gọi qua cổng đã mở lại hỏng?"],
  followAnswer: ["The service may listen on 127.0.0.1 alone. Check the bind address and use 0.0.0.0 if appropriate.","Dịch vụ có thể chỉ nghe trên 127.0.0.1. Hãy kiểm địa chỉ nghe và dùng 0.0.0.0 nếu phù hợp."],
},
]
