export default [
{
  kind: "read",
  title: ["A new footnote","Thêm chú thích cuối trang"],
  terms: ["cache"],
  answer: [
    ["COPY takes the entire folder. Its changed input invalidates the following sort.","COPY lấy cả thư mục. Đầu vào đổi khiến bước sort sau đó trượt cache."],
    ["The command, base and prices stayed fixed. The notes alone are enough.","Lệnh, nền và giá đều giữ nguyên. Chỉ ghi chú đổi đã đủ."],
    ["Copy the table by name before processing it. Put stable assets in their own copy before the source.","Hãy chép riêng bảng theo tên trước khi xử lý. Tài nguyên ổn định nên được chép riêng trước mã nguồn."]
  ],
  hints: [
    ["What does the dot include?","Dấu chấm bao gồm gì?"],
    ["Which job follows COPY?","Việc nào theo sau COPY?"]
  ],
  mistakes: [
    ["You blame sort. Its parent changed.","Bạn đổ cho sort vì thấy lệnh chạy lại. Thật ra bước trước đã đổi."],
    ["You rename the tag. Inputs remain identical.","Bạn đổi tag vì muốn đổi thứ tự dựng. Thật ra đầu vào vẫn như cũ."]
  ],
  story: ["An editor changes only the notes beside a price table. The build team wants to know why the expensive sorting step ran again.", "Biên tập viên chỉ sửa ghi chú cạnh bảng giá. Nhóm dựng cần biết vì sao bước sắp xếp tốn thời gian lại chạy."],
  ask: ["Which input caused the miss?","Đầu vào nào làm trượt cache?"],
  options: [
    ["The notes","Tệp ghi chú"],
    ["The sort command changed","Lệnh sort đổi"],
    ["The base was replaced","Ảnh nền bị thay"],
    ["A new price was added","Có giá mới"]
  ],
  show: "c52a#doc",
},
{
  kind: "predict",
  title: ["A schema change","Sửa lược đồ"],
  terms: ["cache"],
  answer: [
    ["The package files precede the changed schema, so npm ci keeps its key.","Bản khai gói đứng trước lược đồ đổi nên npm ci giữ khoá."],
    ["Generation needs the new schema. Compilation depends on it even if source is unchanged.","Bước sinh mã cần lược đồ mới. Biên dịch phụ thuộc nó dù mã nguồn giữ nguyên."],
    ["Keep generated clients close to their true inputs. Copy the compiler configuration before compiling.","Hãy đặt bước sinh client cạnh đúng đầu vào cần dùng. Nhớ chép cấu hình trình biên dịch trước bước biên dịch."]
  ],
  hints: [
    ["Find the first changed copy.","Tìm lần chép đầu tiên bị đổi."],
    ["What follows that copy?","Sau lần chép đó còn bước nào?"]
  ],
  mistakes: [
    ["You assume source controls everything. Schema matters too.","Bạn chỉ xét mã nguồn vì thấy src giữ nguyên. Thật ra lược đồ cũng là đầu vào."],
    ["You reinstall unnecessarily. The manifests are stable.","Bạn cài lại gói vì thấy lược đồ đổi. Thật ra bản khai thư viện vẫn giữ nguyên."]
  ],
  story: ["A team installs packages, generates a client from a schema and compiles the service. The cache is warm and only the schema changes. The team has not built this revision before.", "Nhóm cài gói, sinh client từ lược đồ rồi biên dịch dịch vụ. Cache đã ấm và chỉ lược đồ đổi. Nhóm chưa từng dựng bản lược đồ mới này."],
  ask: ["Which costly step is still reusable?","Bước tốn thời gian nào còn dùng lại được?"],
  options: ["npm ci","npx prisma generate","npm run build",["All three","Cả ba"]],
  show: "COPY package*.json ./\nRUN npm ci\nCOPY prisma ./prisma\nRUN npx prisma generate\nCOPY src ./src\nRUN npm run build",
},
{
  kind: "order",
  title: ["Three package lists","Ba bản khai gói"],
  terms: ["workspace"],
  answer: [
    ["The installer sees the same member paths as the workspace.","Trình cài thấy đúng đường dẫn của từng thành viên trong kho mã."],
    ["Root files alone omit member inputs. Copying all files first ties installation to edits.","Chỉ lấy tệp gốc thì thiếu đầu vào thành viên. Chép hết trước sẽ khiến sửa mã cũng phải cài lại."],
    ["Add a manifest copy when a new member joins.","Hãy thêm dòng chép bản khai khi có thành viên mới."]
  ],
  hints: [
    ["Which files describe the members?","Tệp nào mô tả thành viên?"],
    ["Which step should ignore source edits?","Bước nào cần bỏ qua thay đổi mã?"]
  ],
  mistakes: [
    ["You flatten the manifests. Names collide.","Bạn gom bản khai vào một chỗ vì muốn gọn. Thật ra tên tệp trùng nhau."],
    ["You copy the whole workspace first. Every edit matters.","Bạn chép cả kho trước vì sợ thiếu tệp. Thật ra mọi lần sửa đều ảnh hưởng."]
  ],
  story: ["A workspace has a root lockfile and two members, api and web. The installer needs all three manifests but no source files.", "Workspace có tệp khoá ở gốc và hai thành viên api, web. Trình cài cần cả ba bản khai nhưng chưa cần mã nguồn."],
  ask: ["Copy the root files, then api and web manifests in that order. Install before copying all source files.","Chép tệp gốc rồi bản khai api và web theo thứ tự đó. Cài gói trước khi chép toàn bộ mã nguồn."],
  steps: ["COPY package.json package-lock.json ./","COPY api/package.json api/","COPY web/package.json web/","RUN npm ci","COPY . ."],
},
{
  kind: "manual",
  title: ["A stable price table","Bảng giá ổn định"],
  terms: [],
  answer: [
    ["The note is downstream of sorting. The two outputs still reach the container.","Ghi chú đứng sau bước sắp. Cả hai kết quả vẫn vào container."],
    ["A broad copy would include the note too early. Dropping the note would lose required output.","Chép cả thư mục sẽ lấy ghi chú quá sớm. Bỏ hẳn ghi chú sẽ thiếu kết quả."],
    ["Check the saved step and the changed output together.","Hãy kiểm cả bước dùng lại và kết quả vừa đổi."]
  ],
  hints: [
    ["Which file is stable?","Tệp nào ổn định?"],
    ["Which one can wait?","Tệp nào chép sau được?"]
  ],
  mistakes: [
    ["You ignore the note. It must ship.","Bạn loại ghi chú vì muốn giữ cache. Thật ra ghi chú vẫn cần giao."],
    ["You keep broad COPY. It includes the note.","Bạn giữ COPY cả thư mục vì đỡ viết thêm dòng. Thật ra ghi chú vẫn vào sớm."]
  ],
  story: ["A shop ships a sorted price list and a changing note. Sorting must stay reusable when only the note changes.", "Cửa hàng giao bảng giá đã sắp và ghi chú hay đổi. Bước sắp phải dùng lại được khi chỉ ghi chú thay đổi."],
  lab: "c52a",
  hide: true,
  steps: [
    ["Read the recipe and identify what sort reads.","Đọc Dockerfile và xác định đầu vào của sort."],
    ["Copy only `prices` before sorting. Copy `notes` afterwards.","Chỉ chép `prices` trước khi sắp. Chép `notes` sau đó."],
    ["Build `dkp-c52a:ok` with label `dkp.lab=c52a` from `ctx`.","Dựng `dkp-c52a:ok` từ `ctx` với nhãn `dkp.lab=c52a`."],
    ["Edit `ctx/notes` to `sale` and repeat the build.","Sửa `ctx/notes` thành `sale` rồi dựng lại."]
  ],
},
{
  kind: "manual",
  title: ["A daily stamp","Dấu ngày phát hành"],
  terms: [],
  answer: [
    ["Only the plan feeds generation. The stamp is added after that work.","Chỉ kế hoạch cấp đầu vào cho bước sinh lộ trình. Dấu ngày được thêm sau đó."],
    ["Placing the stamp before the plan would invalidate both steps. Ignoring it would lose the date.","Đặt dấu trước kế hoạch khiến cả hai bước trượt. Loại nó thì mất ngày."],
    ["Watch for generated files that change even without a commit.","Hãy để ý tệp tự sinh thay đổi cả khi không có commit."]
  ],
  hints: [
    ["Which input changes every day?","Đầu vào nào đổi mỗi ngày?"],
    ["Does the generator read the stamp?","Bộ sinh có đọc dấu ngày không?"]
  ],
  mistakes: [
    ["You move the plan instead. The stamp still comes first.","Bạn dời kế hoạch vì muốn tách đầu vào. Thật ra dấu ngày vẫn đứng đầu."],
    ["You omit the stamp. The release loses its date.","Bạn bỏ dấu ngày vì nghĩ chỉ CI cần. Thật ra bản giao thiếu ngày."]
  ],
  story: ["A delivery job generates a route from a stable plan. The CI stamp changes on every run and must appear in the final output.", "Công việc giao hàng sinh lộ trình từ kế hoạch ổn định. Dấu CI đổi mỗi lượt và phải có trong kết quả cuối."],
  lab: "c52b",
  hide: true,
  steps: [
    ["Read `ctx/plan` and `ctx/stamp`.","Đọc `ctx/plan` và `ctx/stamp`."],
    ["Move the stamp copy after route generation. Keep the plan and generated route in the image.","Dời bước chép stamp xuống sau khi sinh lộ trình. Giữ cả kế hoạch lẫn lộ trình trong ảnh."],
    ["Build `dkp-c52b:ok` with label `dkp.lab=c52b` from `ctx`.","Dựng `dkp-c52b:ok` từ `ctx` với nhãn `dkp.lab=c52b`."],
    ["Change `ctx/stamp` to `day2` and build again.","Đổi `ctx/stamp` thành `day2` rồi dựng lại."]
  ],
},
{
  kind: "incident",
  title: ["The vanished dictionary","Từ điển biến mất"],
  terms: ["bind mount"],
  answer: [
    ["The temporary mount ends with RUN. COPY stores the file in the image.","Điểm gắn tạm kết thúc cùng RUN. COPY lưu tệp trong ảnh."],
    ["A larger mount or a second temporary mount still disappears. Tags cannot add files.","Gắn rộng hơn hay gắn tạm lần hai vẫn mất tệp. Tag không thêm tệp."],
    ["Mount only needed inputs because their contents affect the cache key.","Chỉ gắn đầu vào cần thiết vì nội dung ảnh hưởng khoá cache."]
  ],
  hints: [
    ["Which path is temporary?","Đường dẫn nào tạm thời?"],
    ["What remains outside it?","Thứ gì còn bên ngoài?"]
  ],
  mistakes: [
    ["You mount the whole source. Edits now affect the key.","Bạn gắn cả mã nguồn vì sợ thiếu tệp. Thật ra mọi lần sửa đều ảnh hưởng khoá."],
    ["You assume the mount persists. It ends with RUN.","Bạn trông chờ điểm gắn còn đó vì thấy RUN đọc được. Thật ra nó hết hiệu lực sau RUN."]
  ],
  story: ["A build reads a dictionary through a bind mount and generates an index outside the mount. The service needs the dictionary too, but only the index survives.", "Lượt dựng đọc từ điển qua bind mount rồi sinh chỉ mục bên ngoài điểm gắn. Dịch vụ cần cả từ điển nhưng chỉ còn chỉ mục."],
  ask: ["How should the team keep the dictionary?","Nhóm nên giữ từ điển bằng cách nào?"],
  options: [
    ["Copy it into the final image","Chép nó vào ảnh cuối"],
    ["Mount the entire repository during RUN","Gắn cả kho mã trong RUN"],
    ["Add a second temporary mount","Thêm điểm gắn tạm thứ hai"],
    ["Change the build tag","Đổi tag bản dựng"]
  ],
  show: "RUN --mount=type=bind,source=dict,target=/dict sort /dict > /idx",
},
{
  kind: "interview",
  title: ["How many RUN lines?","Nên gộp bao nhiêu dòng RUN?"],
  terms: [],
  answer: [
    ["I once measured a build that installed a compiler every time a package changed. I put the rarely changed tools in a separate step in the build stage, then installed dependencies and copied the source. That kept the tool layer reusable. The downside was more space in the local build cache. I copied only the compiled output into the final image. For a single stage I would install and remove temporary tools within one RUN, then measure again after a package change.","Em từng đo một lượt dựng cứ đổi gói là cài lại trình biên dịch. Em tách công cụ ít đổi thành bước riêng trong stage dựng rồi mới cài thư viện và chép mã nguồn. Nhờ vậy tầng công cụ được dùng lại. Điểm trừ là cache trên máy tốn thêm chỗ. Em chỉ chép kết quả biên dịch sang ảnh cuối. Nếu chỉ có một stage, em sẽ cài và gỡ công cụ tạm trong cùng RUN rồi đo lại sau khi đổi gói."]
  ],
  hints: [
    ["What changes most often?","Thứ gì đổi thường xuyên nhất?"],
    ["Which files ship?","Tệp nào được giao?"]
  ],
  mistakes: [
    ["You group everything. Small edits repeat installation.","Bạn gộp hết vì muốn ít tầng. Thật ra sửa nhẹ cũng cài lại."],
    ["You delete in a later step. The old bytes remain.","Bạn xoá ở bước sau vì muốn ảnh nhẹ. Thật ra byte cũ vẫn còn."]
  ],
  ask: ["When would you group installation and cleanup, and when would you split them?","Khi nào bạn gộp cài đặt với dọn dẹp, khi nào tách ra?"],
  rubric: [
    ["Measures changes","Đo khi có thay đổi"],
    ["Protects expensive work","Giữ bước đắt"],
    ["Explains cleanup","Giải thích cách dọn"],
    ["Names a cost","Nêu chi phí"]
  ],
  follow: ["Would fewer layers always help?","Ít tầng hơn lúc nào cũng tốt à?"],
  followAnswer: ["No. One large step can repeat expensive work after a small change.","Không. Một bước lớn có thể lặp lại việc tốn kém chỉ vì thay đổi nhỏ."],
},
]
