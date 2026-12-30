export default [
{
  kind: "read",
  title: ["A lost index","Chỉ mục thất lạc"],
  terms: ["cache mount"],
  answer: [
    ["The output went into a temporary mount outside the layer.","Kết quả đi vào điểm gắn tạm ngoài tầng ảnh."],
    ["The build succeeded with a sort command. The base remains and ls only lists files.","Lượt dựng thành công với lệnh sort. Nền vẫn còn và ls chỉ liệt kê tệp."],
    ["Write deliverables outside temporary mounts.","Hãy ghi kết quả cần giao ngoài điểm gắn tạm."]
  ],
  hints: [
    ["Compare the two paths.","So hai đường dẫn."],
    ["Which command writes the file?","Lệnh nào ghi tệp?"]
  ],
  mistakes: [
    ["You add another RUN. It has no mount.","Bạn thêm RUN vì nghĩ thư mục vẫn còn. Thật ra lệnh mới không có điểm gắn."],
    ["You blame ls. It only reads.","Bạn đổ lỗi cho ls vì thấy thiếu tệp. Thật ra lệnh đó chỉ đọc."]
  ],
  story: ["A search tool generates a file in a cache mount. Its author checks the image before shipping.", "Công cụ tìm kiếm sinh tệp trong cache mount. Tác giả kiểm ảnh trước khi giao."],
  ask: ["Why is the file missing?","Vì sao thiếu tệp?"],
  options: [
    ["The mount ended with RUN","Điểm gắn hết hiệu lực sau RUN"],
    ["The sort never ran","Lệnh sort chưa chạy"],
    ["The base was lost","Ảnh mất nền"],
    ["The listing removed it","Lệnh liệt kê đã xoá tệp"]
  ],
  show: "c53a#doc",
},
{
  kind: "predict",
  title: ["One new package","Thêm một gói"],
  terms: ["cache"],
  answer: [
    ["A layer miss runs npm ci. The mount supplies old archives.","Trượt tầng thì npm ci chạy. Điểm gắn cấp gói cũ."],
    ["The lockfile changed. The old tree differs from the download cache and old archives need no new download.","Tệp khoá đã đổi. Cây đã cài khác kho tải về và gói cũ không cần tải lại."],
    ["Measure both unchanged and changed installs. For pip, look for the download cache under /root/.cache/pip when running as root.","Hãy đo cả lượt giữ nguyên lẫn lượt đổi thư viện. Với pip chạy bằng root, hãy kiểm kho tải về dưới /root/.cache/pip."]
  ],
  hints: [
    ["Which input changed?","Đầu vào nào đổi?"],
    ["What lives in the mount?","Điểm gắn chứa gì?"]
  ],
  mistakes: [
    ["You expect a layer hit. The lockfile changed.","Bạn chờ dùng lại tầng vì thấy cache ấm. Thật ra tệp khoá đã đổi."],
    ["You mount node_modules. Output disappears.","Bạn gắn node_modules vì muốn giữ gói đã cài. Thật ra kết quả sẽ biến mất."]
  ],
  story: ["A new lockfile forces npm ci to run. The download cache holds all the old valid archives. Only one new archive is needed.", "Tệp khoá mới buộc npm ci chạy. Cache tải về giữ đủ gói cũ còn hợp lệ. Chỉ cần thêm một gói mới."],
  ask: ["What work remains?","Còn việc gì phải làm?"],
  options: [
    ["Rebuild the tree and fetch the new archive","Dựng lại cây và tải gói mới"],
    ["Skip npm ci entirely","Bỏ qua hẳn npm ci"],
    ["Fetch every archive again","Tải lại mọi gói"],
    ["Reuse the old installed tree unchanged","Giữ nguyên cây thư viện đã cài"]
  ],
  show: "RUN --mount=type=cache,target=/root/.npm npm ci",
},
{
  kind: "order",
  title: ["A shared apt store","Kho apt dùng chung"],
  terms: ["cache"],
  answer: [
    ["Removing docker-clean retains downloads. Locked access makes concurrent users wait.","Gỡ docker-clean để giữ gói tải về. Khoá buộc lượt dùng đồng thời chờ."],
    ["Changing cleanup after installation is too late. Shared writes can conflict.","Sửa cách dọn sau khi cài thì quá muộn. Ghi chung có thể xung đột."],
    ["Mount apt lists separately to retain those too.","Hãy gắn riêng danh mục apt nếu cần giữ cả phần đó."]
  ],
  hints: [
    ["What removes downloads?","Thứ gì xoá gói đã tải?"],
    ["Who must wait?","Ai cần chờ?"]
  ],
  mistakes: [
    ["You use shared writes. Apt needs locking.","Bạn dùng ghi chung vì muốn song song. Thật ra apt cần khoá."],
    ["You keep docker-clean. It removes packages.","Bạn giữ docker-clean vì muốn ảnh gọn. Thật ra nó xoá gói tải về."]
  ],
  story: ["Two jobs share an apt cache. Debian clears downloads after installation and apt needs exclusive access. The team needs curl in the final image and wants to keep downloaded packages available for a future install on the same worker.", "Hai lượt dựng dùng chung cache apt. Debian xoá gói sau khi cài và apt cần truy cập riêng từng lượt. Nhóm cần curl trong ảnh cuối và muốn giữ gói đã tải cho lần cài sau trên cùng máy dựng."],
  ask: ["Select the base, disable cleanup, update and install with a locked cache, then set the default command.","Chọn nền, tắt dọn tự động, cập nhật và cài với cache có khoá rồi đặt lệnh mặc định."],
  steps: ["FROM debian:bookworm-slim","RUN rm -f /etc/apt/apt.conf.d/docker-clean","RUN --mount=type=cache,target=/var/cache/apt,sharing=locked apt-get update && apt-get install -y curl","CMD [\"curl\",\"--version\"]"],
},
{
  kind: "manual",
  title: ["Keep the result","Giữ lại kết quả"],
  terms: ["cache mount"],
  answer: [
    ["The result enters the layer. Temporary data can stay in the cache.","Kết quả được ghi vào tầng. Dữ liệu tạm có thể nằm trong cache."],
    ["Writing under the mount hides the result. Changing CMD cannot recover it.","Ghi dưới điểm gắn khiến bước sau không thấy kết quả. Đổi CMD không lấy lại được tệp."],
    ["Separate download folders from installed files.","Hãy tách thư mục tải gói khỏi tệp đã cài."]
  ],
  hints: [
    ["Which path is mounted?","Đường dẫn nào được gắn?"],
    ["Which path does CMD read?","CMD đọc đường dẫn nào?"]
  ],
  mistakes: [
    ["You move CMD. The file stays temporary.","Bạn dời CMD vì muốn đọc sớm hơn. Thật ra tệp vẫn tạm thời."],
    ["You remove the cache. The task needs it.","Bạn bỏ cache vì muốn giữ tệp. Thật ra bài này cần giữ điểm gắn."]
  ],
  story: ["A worker sorts names in a cache mount. The list disappears when the worker starts.", "Tiến trình sắp tên trong cache mount. Danh sách biến mất khi chạy ảnh."],
  lab: "c53a",
  hide: true,
  steps: [
    ["Read `ctx/Dockerfile` and locate the temporary folder.","Đọc `ctx/Dockerfile` rồi tìm thư mục tạm."],
    ["Keep the mount but write the list to `/result` outside it.","Giữ điểm gắn nhưng ghi danh sách ra `/result` bên ngoài."],
    ["Build `dkp-c53a:ok` with label `dkp.lab=c53a` from `ctx`.","Dựng `dkp-c53a:ok` từ `ctx` với nhãn `dkp.lab=c53a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["A shared word","Dùng lại một từ"],
  terms: ["cache"],
  answer: [
    ["The same ID links the targets on this builder.","Cùng ID nối hai đích trên bộ dựng này."],
    ["Different IDs select different stores. Changing CMD cannot help a failed RUN.","ID khác nhau chọn hai kho khác. Đổi CMD không giúp RUN đã hỏng."],
    ["A real build must also handle an empty cache.","Bản dựng thật còn phải xử lý được cache rỗng."]
  ],
  hints: [
    ["Which value identifies the store?","Giá trị nào nhận diện kho?"],
    ["Where does the word first appear?","Từ xuất hiện lần đầu ở đâu?"]
  ],
  mistakes: [
    ["You match paths only. IDs can differ.","Bạn chỉ so đường dẫn vì thấy cùng thư mục. Thật ra ID có thể khác."],
    ["You rely on permanent cache. It can be evicted.","Bạn tin cache tồn tại mãi vì thấy dùng lại được. Thật ra nó có thể bị thu hồi."]
  ],
  story: ["A translation worker saves a word for the next step. Two cache mounts have different targets and the second step cannot find the word.", "Bộ dịch lưu một từ cho bước sau. Hai điểm gắn cache có đích khác nhau và bước sau không tìm thấy từ đó."],
  lab: "c53b",
  hide: true,
  steps: [
    ["Compare both IDs in the recipe.","So hai ID trong Dockerfile."],
    ["Use `id=dkp-c53b` for both, keeping both targets.","Dùng `id=dkp-c53b` cho cả hai và giữ nguyên hai đích."],
    ["Build `dkp-c53b:ok` with label `dkp.lab=c53b` from `ctx`.","Dựng `dkp-c53b:ok` từ `ctx` với nhãn `dkp.lab=c53b`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "incident",
  title: ["The unwritable cache","Cache không ghi được"],
  terms: ["cache mount","UID"],
  answer: [
    ["Set ownership when creating the cache.","Đặt chủ khi tạo cache."],
    ["Locking controls concurrency. Root changes identity. The working directory does not change ownership.","Khoá điều phối truy cập. Dùng root đổi người dùng. Đổi thư mục không đổi chủ."],
    ["Use a fresh ID if the existing mount has the wrong owner.","Hãy dùng ID mới khi cache cũ đã sai chủ."]
  ],
  hints: [
    ["Who owns the mount?","Ai sở hữu điểm gắn?"],
    ["Who needs write access?","Ai cần quyền ghi?"]
  ],
  mistakes: [
    ["You lock it. The owner stays root.","Bạn khoá cache vì nghĩ có tranh chấp. Thật ra chủ vẫn là root."],
    ["You change the parent. The mount has its own owner.","Bạn đổi chủ thư mục cha vì muốn cấp quyền. Thật ra điểm gắn có chủ riêng."]
  ],
  story: ["A worker runs as UID and GID 1001. A fresh cache mount belongs to root and has mode 755. The worker cannot write.", "Tiến trình dùng UID và GID 1001. Cache mount mới thuộc root với quyền 755. Tiến trình không ghi được."],
  ask: ["How can it keep its identity and write?","Làm sao ghi được mà vẫn giữ người dùng?"],
  options: [
    ["Set `uid=1001,gid=1001`","Đặt `uid=1001,gid=1001`"],
    ["Set `sharing=locked` only","Chỉ đặt `sharing=locked`"],
    ["Set `USER root` for all steps","Đặt `USER root` cho mọi bước"],
    ["Change the working directory","Đổi thư mục làm việc"]
  ],
  show: "USER 1001:1001~RUN --mount=type=cache,target=/cache touch /cache/entry",
},
{
  kind: "interview",
  title: ["Sharing downloads","Chia sẻ gói tải về"],
  terms: [],
  answer: [
    ["I checked the download directory on a Node build before adding a cache mount. The install ran as root and used /root/.npm. I kept the installed tree outside the mount and tested again with a changed lockfile. For npm I used shared access, while apt needs locked access because concurrent writes can conflict. That can make one build wait for another. I also checked the builder disk usage and made sure a cold run worked after the cache was gone.","Em kiểm thư mục tải gói của bản dựng Node trước khi thêm cache mount. Lượt cài chạy bằng root và dùng /root/.npm. Em giữ cây thư viện bên ngoài điểm gắn rồi thử lại với tệp khoá đã đổi. Với npm em dùng shared, còn apt cần locked vì ghi đồng thời có thể xung đột. Điểm trừ là một lượt dựng có thể phải chờ lượt khác. Em còn xem dung lượng bộ dựng và thử dựng nguội khi cache đã mất."]
  ],
  hints: [
    ["Who writes the files?","Ai ghi tệp?"],
    ["What happens on eviction?","Khi cache bị thu hồi thì sao?"]
  ],
  mistakes: [
    ["You cache installed modules. They disappear.","Bạn lưu cả thư viện đã cài vì muốn nhanh. Thật ra chúng biến mất."],
    ["You ignore disk use. Mounts can grow.","Bạn bỏ qua dung lượng vì thấy ảnh nhỏ. Thật ra cache vẫn có thể phình ra."]
  ],
  ask: ["How do you choose a cache directory and sharing mode?","Bạn chọn thư mục cache và cách chia sẻ thế nào?"],
  rubric: [
    ["Finds target","Tìm đích"],
    ["Keeps output outside","Giữ kết quả bên ngoài"],
    ["Chooses sharing","Chọn cách chia sẻ"],
    ["Tests cold build","Thử dựng nguội"]
  ],
  follow: ["When would you use private?","Khi nào bạn dùng private?"],
  followAnswer: ["When concurrent writers need separate caches.","Khi các lượt ghi đồng thời cần cache riêng."],
},
]
