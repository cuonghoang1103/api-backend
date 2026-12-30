export default [
{
  kind: "read",
  title: ["A large temporary file","Tệp tạm chiếm chỗ"],
  terms: [],
  answer: [
    ["History lists the newest step first. The write has a nonzero size and deletion only hides the lower file.","Lịch sử xếp bước mới nhất lên đầu. Lần ghi có dung lượng và lần xoá chỉ che tệp tầng dưới."],
    ["The deletion records a marker. CMD is metadata and the base predates this file.","Lần xoá ghi dấu. CMD là cấu hình và nền có từ trước tệp này."],
    ["Check layer sizes even if the live directory looks empty.","Hãy kiểm dung lượng tầng dù thư mục lúc chạy trông rỗng."]
  ],
  hints: [
    ["Read history from the bottom.","Đọc lịch sử từ dưới lên."],
    ["Which command first wrote the bytes?","Lệnh nào ghi byte đầu tiên?"]
  ],
  mistakes: [
    ["You look only at du. It misses hidden data.","Bạn chỉ xem du vì thấy thư mục rỗng. Thật ra tệp bị che vẫn nằm trong tầng."],
    ["You read the top row as the first step. It is newest.","Bạn coi dòng đầu là bước đầu vì quen đọc xuôi. Thật ra đó là bước mới nhất."]
  ],
  story: ["A packaging job creates a temporary file and deletes it in the next step. The engineer checks history to find out why the image still takes space.", "Việc đóng gói tạo tệp tạm rồi xoá ở bước sau. Kỹ sư xem lịch sử để hiểu vì sao ảnh vẫn tốn chỗ."],
  ask: ["Which row accounts for the temporary data?","Dòng nào chứa dữ liệu tạm?"],
  options: [
    ["The earlier write","Lần ghi trước đó"],
    ["The later deletion","Lần xoá sau đó"],
    ["The CMD row","Dòng CMD"],
    ["The base image alone","Chỉ ảnh nền"]
  ],
  show: "c63a#doc",
},
{
  kind: "predict",
  title: ["A migrated gate","Cổng kiểm sau khi đổi máy"],
  terms: [],
  answer: [
    ["The compressed count can be smaller than the old measurement.","Số byte nén có thể nhỏ hơn số đo cũ."],
    ["Inspect reads metadata. It does not compress files, measure CPU or remove layers.","Inspect đọc thông tin ảnh. Nó không nén tệp, đo CPU hay xoá tầng."],
    ["Calibrate against both columns on the actual CI machine.","Hãy đối chiếu cả hai cột trên đúng máy CI."]
  ],
  hints: [
    ["Which number is being compared?","Con số nào được so?"],
    ["What changed besides the image?","Ngoài ảnh thì thứ gì đã đổi?"]
  ],
  mistakes: [
    ["You trust a familiar field. Its meaning changed.","Bạn tin trường quen thuộc vì thấy cùng tên. Thật ra ý nghĩa số đo đã đổi."],
    ["You compare unrelated units. The limit is in bytes.","Bạn so khác đơn vị vì thấy cùng con số. Thật ra ngưỡng tính bằng byte."]
  ],
  story: ["A CI worker used to report uncompressed bytes in `.Size`. Its replacement reports compressed bytes. The team kept the same limit for the same image. The policy was written to prevent an unpacked deployment from exceeding the space available on a small server.", "Máy CI cũ báo số byte giải nén ở `.Size`. Máy mới báo số byte nén. Nhóm giữ nguyên ngưỡng cho cùng ảnh. Chính sách ban đầu nhằm tránh việc giải nén ảnh vượt chỗ trống trên máy chủ nhỏ."],
  ask: ["What risk does this create?","Rủi ro nào xuất hiện?"],
  options: [
    ["A large unpacked image can pass","Ảnh giải nén lớn vẫn có thể qua"],
    ["The image is automatically compressed again","Ảnh tự nén lại lần nữa"],
    ["The old limit now measures CPU","Ngưỡng cũ nay đo CPU"],
    ["The image loses its layers","Ảnh mất tầng"]
  ],
  show: "docker image inspect app --format '{{.Size}}'",
},
{
  kind: "order",
  title: ["Find the largest package","Tìm gói lớn nhất"],
  terms: [],
  answer: [
    ["The first two commands measure the image and its history. The others inspect current files.","Hai lệnh đầu đo ảnh và lịch sử. Hai lệnh sau kiểm tệp hiện có."],
    ["A directory listing cannot explain hidden layers. A history row cannot name every package inside a copy.","Danh sách thư mục không giải thích tầng bị che. Một dòng lịch sử không kể hết gói trong COPY."],
    ["Check hidden folders separately. Tools such as dive can estimate wasted bytes.","Hãy kiểm riêng thư mục ẩn. Công cụ như dive có thể ước lượng dung lượng lãng phí."]
  ],
  hints: [
    ["Which command sees old layers?","Lệnh nào thấy tầng cũ?"],
    ["Which one ranks children?","Lệnh nào xếp hạng mục con?"]
  ],
  mistakes: [
    ["You use plain sorting. Units differ.","Bạn sắp chữ thông thường vì thấy có số. Thật ra đơn vị có thể khác nhau."],
    ["You ignore hidden folders. The glob skips them.","Bạn bỏ thư mục ẩn vì thấy đã dùng sao. Thật ra mẫu đó bỏ qua tên bắt đầu bằng dấu chấm."]
  ],
  story: ["A service image has a shell and GNU du. The reviewer wants to separate a large base from a bulky dependency directory. The image already exists locally and the final command must list the five largest visible entries in descending order.", "Ảnh dịch vụ có shell và GNU du. Người duyệt muốn phân biệt ảnh nền lớn với thư mục thư viện nặng. Ảnh đã có sẵn trên máy. Lệnh cuối phải liệt kê năm mục hiện được có dung lượng lớn nhất theo thứ tự giảm dần."],
  ask: ["Read both image sizes, inspect layer sizes, measure the dependency directory, then rank its visible children.","Đọc hai kích thước ảnh, xem dung lượng tầng, đo thư mục thư viện rồi xếp hạng các mục con hiện được."],
  steps: ["docker images api","docker history api --format '{{.Size}} {{.CreatedBy}}'","docker run --rm api du -sh /app/node_modules","docker run --rm api sh -c 'du -sh /app/node_modules/* | sort -hr | head -5'"],
},
{
  kind: "manual",
  title: ["Clean before committing","Dọn trước khi ghi tầng"],
  terms: [],
  answer: [
    ["The temporary file is gone before the layer is saved.","Tệp tạm biến mất trước khi lưu tầng."],
    ["Two separate steps keep the original data. Removing the receipt would break the job.","Hai bước riêng giữ dữ liệu gốc. Bỏ biên nhận sẽ làm hỏng công việc."],
    ["Use the same pattern for temporary package indexes. For pip, --no-cache-dir avoids storing the download cache.","Hãy dùng cách này cho danh mục gói tạm. Với pip, --no-cache-dir giúp tránh lưu cache tải gói."]
  ],
  hints: [
    ["When is the layer committed?","Tầng được ghi lúc nào?"],
    ["Which file must survive?","Tệp nào cần giữ?"]
  ],
  mistakes: [
    ["You delete later. The bytes remain.","Bạn xoá sau vì muốn tách lệnh. Thật ra byte vẫn còn."],
    ["You remove the whole RUN. The receipt is lost.","Bạn bỏ cả RUN vì muốn giảm dung lượng. Thật ra mất biên nhận."]
  ],
  story: ["A packaging job writes a temporary file and keeps only a short receipt. The image should not ship the temporary bytes.", "Việc đóng gói ghi tệp tạm và chỉ giữ biên nhận ngắn. Ảnh cần bỏ phần dữ liệu tạm."],
  lab: "c63a",
  hide: true,
  steps: [
    ["Compare the two RUN lines in `ctx/Dockerfile`.","So hai dòng RUN trong `ctx/Dockerfile`."],
    ["Combine creation and deletion in one RUN, preserving the receipt.","Gộp tạo và xoá trong cùng RUN, giữ biên nhận."],
    ["Build `dkp-c63a:ok` with label `dkp.lab=c63a` from `ctx`.","Dựng `dkp-c63a:ok` từ `ctx` với nhãn `dkp.lab=c63a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["A byte budget","Ngưỡng tính bằng byte"],
  terms: [],
  answer: [
    ["The test compares integer bytes on the current worker. Equality passes.","Phép kiểm so số byte nguyên trên máy hiện tại. Bằng ngưỡng thì qua."],
    ["Human-readable sizes are rounded. A copied limit may represent a different metric elsewhere.","Dung lượng dễ đọc đã làm tròn. Ngưỡng chép từ máy khác có thể ứng với chỉ số khác."],
    ["Document the measured column when setting a CI policy.","Hãy ghi rõ cột đo khi đặt chính sách CI."]
  ],
  hints: [
    ["Which field is numeric?","Trường nào là số?"],
    ["Which comparison includes equality?","Phép so nào nhận cả trường hợp bằng?"]
  ],
  mistakes: [
    ["You use rounded MB. The boundary moves.","Bạn dùng MB làm tròn vì muốn dễ đọc. Thật ra ranh giới bị lệch."],
    ["You reject equality. The limit permits it.","Bạn chặn cả khi bằng vì muốn chặt. Thật ra ngưỡng cho phép bằng."]
  ],
  story: ["A release team wants a local size gate. The worker may report a different metric from another machine, so the team needs a measurement before choosing a limit.", "Nhóm phát hành cần chốt dung lượng tại máy dựng. Chỉ số có thể khác máy khác nên nhóm cần đo trước khi chọn ngưỡng."],
  lab: "c63b",
  hide: true,
  steps: [
    ["Build `dkp-c63b:ok` with label `dkp.lab=c63b` from `ctx`.","Dựng `dkp-c63b:ok` từ `ctx` với nhãn `dkp.lab=c63b`."],
    ["Compare `docker images` with `docker image inspect` using `{{.Size}}`.","So `docker images` với `docker image inspect` dùng `{{.Size}}`."],
    ["Write `gate.sh` to accept a byte limit as its first argument. Return 0 at or below the limit and 1 above it.","Viết `gate.sh` nhận ngưỡng byte ở tham số đầu. Trả 0 khi bằng hoặc dưới ngưỡng, 1 khi vượt."],
    ["Test the boundary and one byte below it.","Thử đúng ngưỡng và thấp hơn một byte."]
  ],
},
{
  kind: "incident",
  title: ["The surviving CLI","Công cụ dòng lệnh còn sót"],
  terms: [],
  answer: [
    ["The CLI is optional for this runtime. Keep the client and its engine.","CLI không cần cho lượt chạy này. Hãy giữ client và engine của nó."],
    ["The other choices break a required component. The optional peer relationship explains why pruning kept the CLI.","Các cách kia bỏ thành phần cần thiết. Quan hệ phụ thuộc ngang hàng tuỳ chọn giải thích vì sao CLI còn lại."],
    ["Run a database query and measure the result with du.","Hãy thử truy vấn cơ sở dữ liệu và đo lại bằng du."]
  ],
  hints: [
    ["Which process runs migrations?","Tiến trình nào chạy migration?"],
    ["Which engine serves the API?","Engine nào phục vụ API?"]
  ],
  mistakes: [
    ["You trust prune alone. Optional peers can survive.","Bạn tin prune đã đủ vì thấy gói thuộc dev. Thật ra gói ngang hàng tuỳ chọn có thể còn."],
    ["You remove the hidden directory. It holds the client.","Bạn xoá thư mục ẩn vì muốn tiết kiệm. Thật ra nó chứa client."]
  ],
  story: ["An API runs migrations separately. After `npm prune --omit=dev`, the Prisma CLI is still present because the lockfile marks it devOptional. The service needs its generated client.", "API chạy migration riêng. Sau `npm prune --omit=dev`, Prisma CLI vẫn còn vì tệp khoá đánh dấu devOptional. Dịch vụ cần client đã sinh."],
  ask: ["Which removal should be tested first?","Nên thử loại phần nào trước?"],
  options: [
    ["Remove the CLI before copying","Bỏ CLI trước khi chép"],
    ["Remove the generated client","Bỏ client đã sinh"],
    ["Remove all Prisma packages","Bỏ mọi gói Prisma"],
    ["Remove the runtime engine only","Chỉ bỏ engine lúc chạy"]
  ],
  show: "node_modules/prisma~node_modules/@prisma/client~node_modules/.prisma/client",
},
{
  kind: "interview",
  title: ["The first cut","Cắt phần nào trước?"],
  terms: [],
  answer: [
    ["I examined the history of a Python service and found that its compiler and development headers accounted for most of the overhead. I moved them to a build stage and copied installed packages from a separate prefix into a slim runtime. I kept the required shared libraries and tested a real database request. The cost was an extra stage and more maintenance when native dependencies changed. I checked the download size again before considering smaller changes such as skipping bytecode compilation.","Em xem lịch sử ảnh dịch vụ Python và thấy trình biên dịch cùng tệp tiêu đề chiếm phần lớn dung lượng dư. Em chuyển chúng sang stage dựng rồi chép gói đã cài từ thư mục riêng vào nền slim. Em giữ thư viện dùng chung cần thiết và thử truy vấn thật. Điểm trừ là có thêm stage phải bảo trì khi thư viện native đổi. Em đo lại dung lượng tải trước khi cân nhắc thay đổi nhỏ hơn như bỏ biên dịch bytecode."]
  ],
  hints: [
    ["What is the largest row?","Dòng nào lớn nhất?"],
    ["What must stay available?","Thứ gì cần giữ lại?"]
  ],
  mistakes: [
    ["You remove all libraries. Native packages may break.","Bạn bỏ mọi thư viện vì muốn nhỏ hơn. Thật ra gói native có thể hỏng."],
    ["You count layers. A single layer can dominate.","Bạn đếm số tầng vì muốn đo độ nặng. Thật ra một tầng có thể chiếm phần lớn."]
  ],
  ask: ["How do you reduce a large image without losing important files?","Bạn giảm dung lượng ảnh lớn thế nào để vẫn giữ đủ tệp?"],
  rubric: [
    ["Measures before editing","Đo trước khi sửa"],
    ["Separates build tools","Tách công cụ dựng"],
    ["Tests runtime","Thử lúc chạy"],
    ["Measures again","Đo lại"]
  ],
  follow: ["Would flattening every image help a fleet?","Ép phẳng mọi ảnh có lợi cho cả cụm không?"],
  followAnswer: ["It can destroy sharing of common base layers, increasing total disk use.","Việc đó có thể làm mất khả năng dùng chung tầng nền và tăng tổng dung lượng đĩa."],
},
]
