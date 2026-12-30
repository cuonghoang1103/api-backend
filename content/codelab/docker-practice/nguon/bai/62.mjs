export default [
{
  kind: "read",
  title: ["A file that cannot start","Có tệp mà không chạy được"],
  terms: ["loader","scratch"],
  answer: [
    ["The kernel needs the loader recorded in the executable before starting it.","Nhân cần trình nạp ghi trong tệp chạy trước khi khởi động chương trình."],
    ["The recipe and source are build inputs. Certificates matter later for TLS.","Dockerfile và mã nguồn là đầu vào lúc dựng. Chứng chỉ cần sau đó cho TLS."],
    ["Read the interpreter path when a file exists but execution says it is missing.","Hãy xem đường dẫn trình nạp khi tệp có mặt mà lệnh chạy báo thiếu."]
  ],
  hints: [
    ["What starts before the program?","Thứ gì chạy trước chương trình?"],
    ["What does scratch contain by default?","Scratch có sẵn gì?"]
  ],
  mistakes: [
    ["You add source code. The loader is absent.","Bạn thêm mã nguồn vì nghĩ chương trình thiếu tệp. Thật ra thứ thiếu là trình nạp."],
    ["You switch CPU. The architecture already matches.","Bạn đổi CPU vì thấy lỗi khởi động. Thật ra kiến trúc đã khớp."]
  ],
  story: ["A technician moves an Alpine executable into scratch. The file is present and executable. The CPU matches and the program is dynamically linked. The kernel reports a missing path.", "Kỹ thuật viên chuyển chương trình Alpine sang scratch. Tệp có mặt, có quyền chạy và CPU khớp. Chương trình dùng liên kết động. Nhân báo thiếu đường dẫn."],
  ask: ["Which missing file can explain the error?","Tệp thiếu nào giải thích được lỗi?"],
  options: [
    ["The dynamic loader","Trình nạp động"],
    ["The original Dockerfile","Dockerfile gốc"],
    ["A certificate bundle","Bộ chứng chỉ"],
    ["The source code","Mã nguồn"]
  ],
  show: "c62a#doc",
},
{
  kind: "predict",
  title: ["The wrong engine","Engine sai nền"],
  terms: ["libc"],
  answer: [
    ["Alpine uses musl. The supplied engine expects glibc.","Alpine dùng musl. Engine được cấp cần glibc."],
    ["The CPUs already match. Tags and ports cannot prove binary compatibility.","CPU đã khớp. Tag và cổng không chứng minh được tương thích nhị phân."],
    ["Generate for the runtime platform and test the first connection before release.","Hãy sinh engine cho nền lúc chạy và thử kết nối đầu tiên trước khi giao."]
  ],
  hints: [
    ["Which library changed?","Thư viện nào đổi?"],
    ["Does COPY translate a binary?","COPY có chuyển đổi chương trình không?"]
  ],
  mistakes: [
    ["You check OpenSSL alone. libc still differs.","Bạn chỉ kiểm OpenSSL vì thấy tên engine có openssl. Thật ra libc vẫn khác."],
    ["You trust build success. The engine has not run.","Bạn tin lượt dựng xanh vì thấy chép xong. Thật ra engine chưa chạy."]
  ],
  story: ["A database API uses a glibc engine generated on Debian. The final image runs Alpine on the same CPU and includes OpenSSL. Only the Debian engine is present.", "API cơ sở dữ liệu dùng engine glibc sinh trên Debian. Ảnh cuối chạy Alpine cùng CPU và có OpenSSL. Chỉ engine Debian có mặt."],
  ask: ["Which check should reject the release?","Phép kiểm nào cần chặn bản giao?"],
  options: [
    ["Compare libc and engine family","So libc với họ engine"],
    ["Compare CPU names only","Chỉ so tên CPU"],
    ["Check the image tag only","Chỉ kiểm tag ảnh"],
    ["Count exposed ports","Đếm cổng khai báo"]
  ],
  show: "FROM node:22-alpine\nCOPY --from=build /app/node_modules /app/node_modules",
},
{
  kind: "order",
  title: ["Pin a tested base","Ghim nền đã kiểm"],
  terms: ["digest"],
  answer: [
    ["The reference pins the index. Docker can select the appropriate platform entry.","Tham chiếu ghim chỉ mục. Docker có thể chọn mục đúng nền tảng."],
    ["A moving tag alone can change the OS release. A single platform digest may exclude the other CPU.","Chỉ dùng tag di động có thể đổi bản hệ điều hành. Digest một nền tảng có thể loại CPU kia."],
    ["Review updates on a schedule so pins do not freeze old fixes.","Hãy duyệt cập nhật định kỳ để bản ghim nhận được bản vá mới."]
  ],
  hints: [
    ["Which file contains the reference?","Tệp nào chứa tham chiếu?"],
    ["Which command prints both sizes?","Lệnh nào in hai kích thước?"]
  ],
  mistakes: [
    ["You pin a single variant. Other CPUs may fail.","Bạn ghim một bản riêng vì thấy digest cố định. Thật ra CPU khác có thể hỏng."],
    ["You freeze updates. Fixes stop arriving.","Bạn ngừng cập nhật vì muốn ổn định. Thật ra bản vá không tự tới."]
  ],
  story: ["A maintainer wants a repeatable base for two CPU families. The approved digest is an index digest stored in `base.ref`, including the image name.", "Người bảo trì cần nền tái lập cho hai họ CPU. Digest đã duyệt là digest của chỉ mục, lưu trong `base.ref` kèm tên ảnh."],
  ask: ["Read the approved reference, write the FROM line, build, then check both size columns.","Đọc tham chiếu đã duyệt, ghi dòng FROM, dựng rồi xem hai cột dung lượng."],
  steps: ["cat base.ref","printf \"FROM %s\\n\" \"$(cat base.ref)\" > Dockerfile","docker build -t base:test .","docker images base:test"],
},
{
  kind: "manual",
  title: ["Supply the loader","Đưa trình nạp vào ảnh"],
  terms: ["loader"],
  answer: [
    ["The kernel looks up the loader by its original path. The wildcard selects the native variant.","Nhân tìm trình nạp theo đường dẫn gốc. Mẫu chọn bản phù hợp CPU."],
    ["Renaming the loader breaks lookup. Copying the full base defeats the minimal image.","Đổi tên khiến nhân không tìm được. Chép cả nền làm mất mục tiêu tối giản."],
    ["Check other shared libraries for larger programs.","Với chương trình lớn hơn, hãy kiểm thêm thư viện dùng chung."]
  ],
  hints: [
    ["Where does the interpreter live?","Trình nạp nằm ở đâu?"],
    ["What suffix changes with CPU?","Phần đuôi nào đổi theo CPU?"]
  ],
  mistakes: [
    ["You copy only the executable. Its loader is missing.","Bạn chỉ chép tệp chạy vì thấy đã đủ quyền. Thật ra thiếu trình nạp."],
    ["You hardcode amd64. ARM uses another name.","Bạn ghi cứng amd64 vì thấy máy mình chạy. Thật ra ARM dùng tên khác."]
  ],
  story: ["A minimal image contains only the dynamic BusyBox executable from Alpine. The release needs to run on either amd64 or arm64 without hardcoding a loader filename.", "Ảnh tối giản chỉ chứa BusyBox liên kết động từ Alpine. Bản giao cần chạy được trên amd64 hoặc arm64 mà không ghi cứng tên trình nạp."],
  lab: "c62a",
  hide: true,
  steps: [
    ["Find the loader in the `tools` stage under `/lib/ld-musl-*`.","Tìm trình nạp trong stage `tools` ở `/lib/ld-musl-*`."],
    ["Copy it into `/lib/` in the final stage, preserving its name.","Chép vào `/lib/` trong stage cuối và giữ tên."],
    ["Build `dkp-c62a:ok` with label `dkp.lab=c62a` from `ctx`.","Dựng `dkp-c62a:ok` từ `ctx` với nhãn `dkp.lab=c62a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["A release guard","Chốt trước khi phát hành"],
  terms: ["loader"],
  answer: [
    ["The script checks the loader and the marker together. The file only models an engine.","Script kiểm trình nạp cùng dấu nhận diện. Tệp chỉ mô phỏng engine."],
    ["Checking one file allows mismatches. A marker alone cannot prove a real database connection.","Chỉ kiểm một tệp có thể bỏ sót lệch nền. Dấu nhận diện chưa chứng minh kết nối thật."],
    ["For Prisma check the real filenames, OpenSSL version and CPU too.","Với Prisma hãy kiểm thêm tên engine thật, phiên bản OpenSSL và CPU."]
  ],
  hints: [
    ["Which path identifies musl?","Đường dẫn nào nhận diện musl?"],
    ["What should happen if both markers exist?","Nếu có cả hai dấu thì sao?"]
  ],
  mistakes: [
    ["You accept both markers. This policy allows one.","Bạn nhận cả hai dấu vì muốn linh hoạt. Thật ra quy định chỉ cho một."],
    ["You check the base name. The files can disagree.","Bạn chỉ kiểm tên nền vì thấy Alpine. Thật ra tệp engine vẫn có thể lệch."]
  ],
  story: ["A team models a Prisma engine with an empty file. Its Alpine image must contain only a musl marker and a startup check must reject a Debian marker.", "Nhóm mô phỏng engine Prisma bằng tệp rỗng. Ảnh Alpine chỉ được có dấu musl và phép kiểm lúc chạy phải từ chối dấu Debian."],
  lab: "c62b",
  hide: true,
  steps: [
    ["Read `ctx/check-engine` and the recipe. Replace the Debian marker with `/engine/musl`.","Đọc `ctx/check-engine` và Dockerfile. Thay dấu Debian bằng `/engine/musl`."],
    ["Require a musl loader and the musl marker, and reject `/engine/debian`.","Yêu cầu có trình nạp musl và dấu musl, đồng thời từ chối `/engine/debian`."],
    ["Build `dkp-c62b:ok` with label `dkp.lab=c62b` from `ctx`.","Dựng `dkp-c62b:ok` từ `ctx` với nhãn `dkp.lab=c62b`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "incident",
  title: ["A slow Python install","Cài Python chậm"],
  terms: ["wheel","libc"],
  answer: [
    ["Manylinux targets glibc. A matching Python slim image can use the wheel.","Manylinux nhắm tới glibc. Ảnh Python slim phù hợp dùng được wheel."],
    ["Alpine still uses musl after a tag change. Scratch lacks Python itself.","Alpine vẫn dùng musl sau khi đổi tag. Scratch thiếu cả Python."],
    ["Check for a musllinux wheel before ruling out Alpine for another package.","Hãy kiểm có wheel musllinux trước khi loại Alpine cho gói khác."]
  ],
  hints: [
    ["Which libc is required?","Cần libc nào?"],
    ["Which base includes Python?","Nền nào có Python?"]
  ],
  mistakes: [
    ["You assume every wheel fits. Tags encode compatibility.","Bạn tin mọi wheel đều dùng được vì thấy đúng CPU. Thật ra tag còn ghi khả năng tương thích."],
    ["You add a compiler. That still builds from source.","Bạn thêm trình biên dịch vì muốn cài nhanh. Thật ra vẫn phải dựng từ mã nguồn."]
  ],
  story: ["A scientific package has only a manylinux wheel for the required version and CPU. The Alpine build compiles from source and times out.", "Gói tính toán chỉ có wheel manylinux cho đúng phiên bản và CPU cần dùng. Lượt dựng Alpine phải biên dịch từ mã nguồn rồi quá giờ."],
  ask: ["Which base has a libc that lets pip use that wheel?","Nền nào có libc cho phép pip dùng wheel đó?"],
  options: [
    ["A compatible Debian slim image","Ảnh Debian slim tương thích"],
    ["A smaller Alpine release","Bản Alpine nhỏ hơn"],
    ["An empty scratch image","Ảnh scratch trống"],
    ["The same Alpine image with a new tag","Cùng ảnh Alpine với tag mới"]
  ],
  show: "FROM python:3.12-alpine",
},
{
  kind: "interview",
  title: ["A smaller base","Chọn nền nhẹ hơn"],
  terms: [],
  answer: [
    ["I tested an image processing service on Alpine and Debian slim. The native module already had a glibc build, so I chose slim and ran an actual conversion on the target CPU. I compared download size and disk use separately and reviewed the scan findings by package. The extra download was worth avoiding a source build. I would consider distroless once the service is stable, but I would keep a debug variant because the release would have no shell for a quick inspection.","Em từng thử dịch vụ xử lý ảnh trên Alpine và Debian slim. Mô-đun native đã có bản glibc nên em chọn slim rồi chạy thử chuyển đổi ảnh trên CPU đích. Em so riêng dung lượng tải và dung lượng đĩa, sau đó xem từng gói có cảnh báo. Điểm trừ là tải thêm dữ liệu nhưng tránh được việc biên dịch từ nguồn. Khi dịch vụ ổn định em cân nhắc distroless và giữ bản gỡ lỗi vì ảnh giao sẽ không có shell để kiểm nhanh."]
  ],
  hints: [
    ["What does the binary require?","Chương trình cần gì?"],
    ["Which metric describes a download?","Chỉ số nào nói về lượt tải?"]
  ],
  mistakes: [
    ["You choose by size alone. The module may fail.","Bạn chỉ chọn theo dung lượng vì muốn tải nhanh. Thật ra mô-đun có thể hỏng."],
    ["You count all findings equally. Exposure varies.","Bạn đếm mọi cảnh báo như nhau vì muốn so nhanh. Thật ra mức ảnh hưởng khác nhau."]
  ],
  ask: ["How do you choose a base for a service with native modules?","Bạn chọn ảnh nền cho dịch vụ có mô-đun native thế nào?"],
  rubric: [
    ["Checks compatibility","Kiểm tương thích"],
    ["Measures both sizes","Đo hai kích thước"],
    ["Runs a real task","Chạy thử việc thật"],
    ["Names a trade-off","Nêu điểm trừ"]
  ],
  follow: ["What else might differ on Alpine?","Trên Alpine còn gì có thể khác?"],
  followAnswer: ["DNS resolution and allocation under load can differ. Test the actual workload.","Phân giải DNS và cấp phát bộ nhớ khi tải cao có thể khác. Hãy thử tải thực tế."],
},
]
