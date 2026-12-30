// 15.1
export default [
{ kind:"read",
  title:["A missing target","Đích dựng bị thiếu"],
  terms:["bake"],
  story:["A release engineer checks the default Bake plan for two images. The file defines both api and web.","Kỹ sư phát hành xem kế hoạch Bake mặc định cho hai ảnh. Tệp định nghĩa cả api lẫn web."],
  ask:["Which target is selected?","Đích nào được chọn?"],
  answer:[
    ["The default group lists api. The printed plan expands its settings.","Nhóm mặc định liệt kê api. Kế hoạch in ra đã khai triển cấu hình của nó."],
    ["Defining web does not select it. Inheritance supplies settings without adding another build.","Khai web chưa đủ để chọn nó. Kế thừa cấp cấu hình mà không thêm lượt dựng."],
    ["Inspect the plan before using it in CI.","Xem kế hoạch trước khi dùng trên CI."]],
  hints:[
    ["Find default","Tìm default"],
    ["Read targets","Đọc targets"]],
  mistakes:[
    ["You count definitions. Groups choose builds.","Bạn đếm khối vì thấy hai ảnh. Thật ra nhóm quyết định đích dựng."],
    ["You count the parent. It only supplies settings.","Bạn đếm đích cha vì có cấu hình. Thật ra nó chỉ cấp thuộc tính."]],
  options:["api","web",["Both targets","Cả hai đích"],["Only the common settings","Chỉ cấu hình chung"]],
  show:"c151a#doc" },
{ kind:"predict",
  title:["A rotated token","Token vừa đổi"],
  terms:[],
  story:["A build step uses a secret mount to download a dependency. The team rotates the token and repeats the build with the same inputs and warm cache. The build uses the same secret ID and mount path. No other files or arguments changed, and the developer wants to verify the new credentials.","Bước dựng dùng secret mount để tải thư viện. Nhóm đổi token rồi dựng lại với cùng đầu vào và cache còn nóng. Lượt dựng dùng cùng ID và đường gắn bí mật. Tệp và tham số khác giữ nguyên, còn bạn lập trình cần biết thông tin mới có dùng được không."],
  ask:["What may happen?","Điều gì có thể xảy ra?"],
  answer:[
    ["Secret content is excluded from the cache key.","Nội dung bí mật không tham gia khoá cache."],
    ["Rotation alone neither invalidates layers nor exports a variable. A cache hit skips authentication.","Đổi token không làm mất hiệu lực tầng hay xuất biến. Trúng cache thì bỏ qua xác thực."],
    ["Change a separate nonsecret build argument to force a fresh fetch.","Đổi tham số dựng riêng không chứa bí mật để buộc tải lại."]],
  hints:[
    ["What changed?","Thứ gì đổi?"],
    ["Did the command run?","Lệnh có chạy không?"]],
  mistakes:[
    ["You trust a green build. It may reuse cache.","Bạn tin bản dựng xanh vì vừa đổi token. Thật ra nó có thể dùng cache."],
    ["You use the token as ARG. Metadata can expose it.","Bạn dùng token làm ARG vì muốn phá cache. Thật ra siêu dữ liệu có thể làm lộ nó."]],
  options:[
    ["The step stays cached","Bước vẫn dùng cache"],
    ["The old token becomes an image variable","Token cũ thành biến trong ảnh"],
    ["The whole cache expires","Toàn bộ cache hết hạn"],
    ["The new token is tested automatically","Token mới tự được kiểm"]] },
{ kind:"order",
  title:["Two native nodes","Hai nút chạy gốc"],
  terms:["builder"],
  story:["A Mac builder called team uses docker-container. An amd64 Linux machine is available through the SSH alias buildbox. A compiler runs slowly under emulation.","Builder team trên Mac dùng docker-container. Máy Linux amd64 truy cập được qua bí danh SSH buildbox. Trình biên dịch chạy chậm khi giả lập."],
  ask:["Order inspection, adding the node, checking platforms and exporting a local image.","Xếp xem builder, thêm nút, kiểm nền tảng rồi xuất ảnh tại chỗ."],
  answer:[
    ["Append lets the native node handle amd64. Load imports the result locally.","Append cho nút gốc xử lý amd64. Load nạp kết quả tại chỗ."],
    ["The default docker driver cannot add that node. A build without output may stay in cache.","Driver docker mặc định không thêm được nút đó. Dựng thiếu đầu ra có thể chỉ giữ cache."],
    ["Removing a node from the builder leaves remote resources to inspect separately.","Gỡ nút khỏi builder vẫn cần kiểm tài nguyên ở máy xa."]],
  hints:[
    ["Check driver","Kiểm driver"],
    ["Find the export flag","Tìm cờ xuất"]],
  mistakes:[
    ["You append to default. Its driver lacks support.","Bạn thêm vào default vì có sẵn. Thật ra driver thiếu hỗ trợ."],
    ["You skip load. The image may stay cached.","Bạn bỏ load vì dựng đã xanh. Thật ra ảnh có thể chỉ nằm trong cache."]],
  steps:["docker buildx inspect team","docker buildx create --name team --append --node linux --platform linux/amd64 ssh://buildbox","docker buildx ls","docker buildx build --builder team --platform linux/amd64 --load -t tool:1 ."] },
{ kind:"manual",
  title:["A release plan","Kế hoạch phát hành"],
  terms:[],
  story:["The web team wants the same platforms as the API. Repair the HCL and inspect the plan without building.","Nhóm web cần cùng nền tảng với API. Hãy sửa HCL rồi xem kế hoạch mà không dựng."],
  answer:[
    ["The group chooses targets and the parent supplies both platforms.","Nhóm chọn đích còn khối cha cấp hai nền tảng."],
    ["A shared context would point web at API files. Printing alone builds nothing.","Dùng chung ngữ cảnh sẽ trỏ web tới tệp API. Chỉ in thì chưa dựng gì."],
    ["Check the expanded tags when changing TAG in CI.","Kiểm tag sau khai triển khi đổi TAG trên CI."]],
  hints:[
    ["Compare both blocks","So hai khối"],
    ["Check platforms","Kiểm nền tảng"]],
  mistakes:[
    ["You copy the API context. It selects wrong files.","Bạn chép ngữ cảnh API vì muốn giống nhau. Thật ra nó chọn sai tệp."],
    ["You run bake directly. That starts builds.","Bạn chạy bake trần vì muốn xem. Thật ra lệnh sẽ dựng ảnh."]],
  lab:"c151a",
  hide:true,
  steps:[
    ["Include api and web in default.","Đưa api và web vào default."],
    ["Make web inherit `_common` while keeping its own context.","Cho web kế thừa `_common` và giữ ngữ cảnh riêng."],
    ["Run `docker buildx bake -f docker-bake.hcl --print`.","Chạy `docker buildx bake -f docker-bake.hcl --print`."]] },
{ kind:"manual",
  title:["A strict Dockerfile","Dockerfile kiểm chặt"],
  show:"c151b#loi",
  terms:[],
  story:["A reviewer wants build warnings to fail the build. The file uses a secret supplied only during one step. Edit the file without building.","Người duyệt muốn cảnh báo làm lượt dựng thất bại. Tệp dùng bí mật chỉ cấp cho một bước. Hãy sửa tệp mà không dựng."],
  answer:[
    ["The directive makes violations fatal. Consistent casing and key=value fix the two warnings.","Chỉ thị biến vi phạm thành lỗi. Viết hoa thống nhất và dạng khoá=giá trị sửa hai cảnh báo."],
    ["Skipping rules hides problems. A permanent ENV token could leak.","Bỏ qua quy tắc sẽ che lỗi. Token đặt bằng ENV có thể lộ."],
    ["Run the builder check in CI with a compatible frontend.","Chạy phép kiểm của builder trên CI với frontend tương thích."]],
  hints:[
    ["Read the first line","Đọc dòng đầu"],
    ["Keep the mount","Giữ phép gắn"]],
  mistakes:[
    ["You skip rules. Warnings disappear without a fix.","Bạn bỏ qua luật vì muốn xanh. Thật ra lỗi vẫn còn."],
    ["You print the token. Logs can leak it.","Bạn in token vì muốn kiểm. Thật ra log có thể làm lộ."]],
  lab:"c151b",
  hide:true,
  steps:[
    ["Set `# check=error=true` on the first line.","Đặt `# check=error=true` ở dòng đầu."],
    ["Use uppercase AS and `ENV APP_ENV=production`.","Dùng AS viết hoa và `ENV APP_ENV=production`."],
    ["Keep the required token mount intact.","Giữ nguyên phép gắn token bắt buộc."]] },
{ kind:"incident",
  title:["A private dependency","Thư viện riêng"],
  terms:[],
  story:["A private repository allows SSH authentication. A build can access an agent, but the next step must have no key access. The release policy forbids private key material in image layers and build metadata. Only the dependency download needs authentication.","Kho riêng cho phép xác thực SSH. Lượt dựng có thể dùng agent nhưng bước sau phải hết quyền truy cập khoá. Quy định phát hành cấm để khoá riêng trong tầng ảnh và siêu dữ liệu dựng. Chỉ bước tải thư viện cần xác thực."],
  ask:["Which approach grants access for just one build step?","Cách nào chỉ cấp quyền truy cập cho đúng một bước dựng?"],
  answer:[
    ["The mount forwards agent access for a single RUN step.","Phép gắn chuyển quyền dùng agent cho một bước RUN."],
    ["A later deletion leaves older layers. ARG risks disclosure and the final stage ships the key.","Xoá sau vẫn còn tầng cũ. ARG có nguy cơ lộ, còn stage cuối mang khoá đi."],
    ["Restrict the agent to repositories needed by the build.","Giới hạn agent ở các kho cần cho lượt dựng."]],
  hints:[
    ["Which step needs access?","Bước nào cần quyền?"],
    ["What survives a layer?","Thứ gì còn ở tầng cũ?"]],
  mistakes:[
    ["You delete later. Old layers remain.","Bạn xoá sau vì tưởng đã sạch. Thật ra tầng cũ vẫn còn."],
    ["You forward all identities. The step gains extra access.","Bạn chuyển mọi danh tính vì tiện. Thật ra bước dựng có quyền thừa."]],
  options:[
    ["Use --ssh and one SSH mount","Dùng --ssh và một SSH mount"],
    ["Copy the key and delete it later","Chép khoá rồi xoá sau"],
    ["Store it in an ARG","Lưu trong ARG"],
    ["Put it in the final stage","Đặt ở stage cuối"]] },
{ kind:"incident",
  title:["A missing local image","Ảnh cục bộ chưa thấy"],
  terms:[],
  story:["A developer uses a docker-container builder for a single platform. The build succeeds but docker image ls has no new tag. The command had no output option and the team wants to test locally. The developer has a local Docker engine connected and expects to run the candidate image on the same machine.","Bạn lập trình dùng builder docker-container cho một nền tảng. Lượt dựng thành công nhưng docker image ls không có tag mới. Lệnh thiếu tuỳ chọn đầu ra và nhóm cần thử tại chỗ. Bạn ấy đã kết nối Docker trên máy và định chạy thử ảnh mới ngay tại đó."],
  ask:["Which option should the developer add?","Bạn ấy nên thêm tuỳ chọn nào?"],
  options:["--load","--push","--no-cache","--progress=plain"],
  answer:[
    ["The result can stay in builder cache. Load exports it to the local image store.","Kết quả có thể chỉ nằm trong cache của builder. Load xuất nó vào kho ảnh cục bộ."],
    ["Push sends it to a registry. Disabling cache and changing progress output leave the destination unspecified.","Push gửi tới kho từ xa. Tắt cache và đổi cách in tiến độ vẫn chưa chỉ định đích."],
    ["Check the driver when a build behaves differently on another laptop.","Kiểm driver khi lượt dựng cư xử khác trên laptop khác."]],
  hints:[
    ["Where is the result?","Kết quả ở đâu?"],
    ["Who will run it?","Ai sẽ chạy ảnh?"]],
  mistakes:[
    ["You rebuild without cache. The destination stays missing.","Bạn dựng lại không cache vì tưởng ảnh cũ. Thật ra đích xuất vẫn thiếu."],
    ["You push for testing. The registry receives it.","Bạn đẩy ảnh vì muốn thử ngay. Thật ra kho từ xa nhận ảnh."]] },
{ kind:"interview",
  title:["Evidence for an audit","Bằng chứng để kiểm toán"],
  terms:["SBOM","provenance"],
  ask:["How do you use SBOM and provenance to identify a release’s libraries and builder?","Bạn dùng SBOM và provenance để xác định thư viện và bộ dựng của bản phát hành ra sao?"],
  answer:[
    ["I checked a production nginx release after a library alert. I used imagetools to read the SBOM for the deployed platform and looked up the library version. Then I read provenance for the base image and builder platform. I saved the digest with the report because a tag can move. Generating attestations adds work and can expose build details, so I reviewed what we published. I still checked the actual running image and compared the version with the affected range.","Em từng kiểm bản nginx sau cảnh báo thư viện. Em dùng imagetools đọc SBOM của nền tảng đang chạy rồi tìm phiên bản thư viện. Em đọc provenance để biết ảnh nền và nền tảng dựng. Em lưu digest cùng báo cáo vì tag có thể đổi. Tạo chứng thực tốn thêm công và có thể lộ chi tiết dựng nên em duyệt nội dung trước khi công bố. Em vẫn đối chiếu ảnh đang chạy với dải phiên bản bị ảnh hưởng."]],
  hints:[
    ["Separate two records","Tách hai bản ghi"],
    ["Check platform","Kiểm nền tảng"]],
  mistakes:[
    ["You scan latest. It may differ.","Bạn quét latest vì dễ tìm. Thật ra nó có thể khác."],
    ["You trust a list alone. It lacks build history.","Bạn chỉ xem danh sách vì có phiên bản. Thật ra nó thiếu lịch sử dựng."]],
  follow:["Can you trust a tag alone?","Chỉ tin vào tag được không?"],
  followAnswer:["No. I record the digest and check that the attestations cover that release.","Không. Em ghi digest và kiểm chứng thực có khớp bản đó."],
  rubric:[
    ["Reads inventory","Đọc danh sách"],
    ["Checks origin","Kiểm nguồn"],
    ["Pins evidence","Ghim bằng chứng"]] },
]
