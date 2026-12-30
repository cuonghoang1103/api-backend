export default [
{
  kind: "read",
  title: ["An exported cache","Cache đã xuất"],
  terms: ["cache"],
  answer: [
    ["The destination contains an OCI index and content blobs.","Thư mục đích chứa chỉ mục OCI và các khối dữ liệu."],
    ["A tag identifies an image. Neither the recipe nor its copied file proves an export.","Tag nhận diện ảnh. Dockerfile và tệp đã chép đều chưa chứng minh cache được xuất."],
    ["Check a second builder to prove a hit came from the export.","Hãy thử bộ dựng thứ hai để chứng minh kết quả đến từ cache đã xuất."]
  ],
  hints: [
    ["Read the destination after dest=.","Xem đích sau dest=."],
    ["Which files form the index layout?","Tệp nào tạo bố cục chỉ mục?"]
  ],
  mistakes: [
    ["You inspect only the image. The cache is separate.","Bạn chỉ xem ảnh vì thấy tag mới. Thật ra cache nằm riêng."],
    ["You trust a local hit. The builder may already know it.","Bạn tin lượt trúng trên máy vì thấy CACHED. Thật ra bộ dựng có thể đã lưu từ trước."]
  ],
  story: ["A CI operator wants a folder to pass to another job. She checks the output directory after building with the default Docker 29 containerd store.", "Người vận hành CI cần thư mục chuyển sang việc khác. Bạn ấy kiểm thư mục kết quả sau khi dựng với kho containerd mặc định của Docker 29."],
  ask: ["What identifies a local cache export?","Dấu hiệu nào nhận ra cache xuất cục bộ?"],
  options: [
    ["The index and blobs","Chỉ mục và blobs"],
    ["The image tag alone","Chỉ tag ảnh"],
    ["The Dockerfile in ctx","Dockerfile trong ctx"],
    ["The source file in the image","Tệp nguồn trong ảnh"]
  ],
  show: "c54a#doc",
},
{
  kind: "predict",
  title: ["A new runner","Máy CI mới"],
  terms: ["cache mount"],
  answer: [
    ["The export carries layer results. The mutable mount belongs to the original builder.","Bản xuất mang kết quả tầng. Điểm gắn ghi được thuộc bộ dựng cũ."],
    ["Max includes intermediate layers but no mount data. Neither the final image nor installed modules become downloads.","Max có tầng trung gian nhưng thiếu dữ liệu điểm gắn. Ảnh cuối và thư viện đã cài đều không thành gói tải về."],
    ["Measure changed lockfiles separately on fresh runners.","Hãy đo riêng trường hợp đổi tệp khoá trên máy mới."]
  ],
  hints: [
    ["What does max export?","Max xuất thứ gì?"],
    ["Which store is local?","Kho nào nằm cục bộ?"]
  ],
  mistakes: [
    ["You trust max for downloads. Mounts stay local.","Bạn tin max mang gói tải về vì thấy chữ tối đa. Thật ra điểm gắn vẫn ở máy cũ."],
    ["You expect a hit. The lockfile changed.","Bạn chờ trúng cache vì đã nhập tầng cũ. Thật ra tệp khoá đã đổi."]
  ],
  story: ["A clean runner imports a registry cache exported with mode=max. A changed lockfile forces an install that uses a cache mount. The runner has no local downloads.", "Máy CI mới nhập cache registry đã xuất với mode=max. Tệp khoá đổi buộc cài lại bằng cache mount. Máy chưa có gói tải về."],
  ask: ["What happens to the download store?","Kho tải gói ra sao?"],
  options: [
    ["It starts empty","Nó bắt đầu rỗng"],
    ["It contains every old archive","Nó có mọi gói cũ"],
    ["It contains the final image only","Nó chỉ chứa ảnh cuối"],
    ["It receives the previous node_modules tree","Nó nhận cây node_modules trước đó"]
  ],
  show: "RUN --mount=type=cache,target=/root/.npm npm ci",
},
{
  kind: "order",
  title: ["Read access for review","Quyền đọc cho lượt duyệt"],
  terms: ["cache"],
  answer: [
    ["The main job writes the cache reference. Review only imports it and loads a local image.","Việc chính ghi vào tag cache. Lượt duyệt chỉ nhập và nạp ảnh cục bộ."],
    ["Reversing the flags loses reuse or needs write rights. The release tag should stay separate.","Đảo cờ sẽ mất khả năng dùng lại hoặc cần quyền ghi. Tag phát hành nên để riêng."],
    ["Keep publication restricted to trusted jobs.","Hãy giới hạn phát hành cho công việc đáng tin cậy."]
  ],
  hints: [
    ["Which flag writes?","Cờ nào ghi?"],
    ["Which tag holds the image?","Tag nào giữ ảnh?"]
  ],
  mistakes: [
    ["You export on review. It lacks write rights.","Bạn xuất khi duyệt vì muốn cập nhật cache. Thật ra lượt duyệt thiếu quyền ghi."],
    ["You share a release tag. The cache can replace it.","Bạn dùng chung tag phát hành vì muốn gọn. Thật ra cache có thể ghi đè tag đó."]
  ],
  story: ["A main branch job writes a separate registry cache. A review job can only read it. Both jobs already have access to the registry. The team needs to keep its release tag available and avoid publishing any image from the review job.", "Việc trên nhánh chính ghi cache riêng lên kho. Việc duyệt chỉ được đọc. Cả hai đã có quyền truy cập kho. Nhóm cần giữ tag phát hành riêng và tránh đẩy ảnh từ lượt duyệt."],
  ask: ["Check the builder, export from main, import in review, then inspect the local review image.","Kiểm bộ dựng, xuất từ nhánh chính, nhập khi duyệt rồi xem ảnh duyệt trên máy."],
  steps: ["docker buildx ls","docker buildx build --cache-to type=registry,ref=team/shop:buildcache,mode=max --load -t shop:main .","docker buildx build --cache-from type=registry,ref=team/shop:buildcache --load -t shop:review .","docker image inspect shop:review"],
},
{
  kind: "manual",
  title: ["A local handoff","Chuyển cache qua thư mục"],
  terms: ["stage"],
  answer: [
    ["Max includes intermediate results. The local destination is a directory.","Max gồm kết quả trung gian. Đích cục bộ là thư mục."],
    ["Min only exports final image layers. An image tag alone is no local export.","Min chỉ xuất tầng ảnh cuối. Chỉ đặt tag ảnh thì chưa xuất ra thư mục."],
    ["Keep exports outside context so COPY cannot collect them.","Hãy để bản xuất ngoài ngữ cảnh để COPY không lấy nhầm."]
  ],
  hints: [
    ["Where is the prepare stage?","Stage chuẩn bị ở đâu?"],
    ["Which mode includes its layers?","Chế độ nào gồm tầng của nó?"]
  ],
  mistakes: [
    ["You use min. Intermediate results are omitted.","Bạn dùng min vì muốn tiết kiệm. Thật ra thiếu kết quả trung gian."],
    ["You export into ctx. A broad COPY could include it.","Bạn xuất vào ctx vì muốn gom tệp. Thật ra COPY rộng có thể lấy cả cache."]
  ],
  story: ["A runner with Docker 29 and the containerd image store needs to hand off a two-stage build. The next job needs intermediate results too.", "Máy Docker 29 dùng kho ảnh containerd cần chuyển bản dựng hai stage. Việc sau cần cả kết quả trung gian."],
  lab: "c54a",
  hide: true,
  steps: [
    ["Read the recipe and identify the stage that prepares the label.","Đọc Dockerfile và tìm stage tạo nhãn."],
    ["Add `--cache-to type=local,dest=dkp-c54a-cache,mode=max` to the build. Keep the export outside ctx.","Thêm `--cache-to type=local,dest=dkp-c54a-cache,mode=max` vào lệnh dựng. Đặt bản xuất ngoài ctx."],
    ["Build `dkp-c54a:ok` with label `dkp.lab=c54a` from `ctx`.","Dựng `dkp-c54a:ok` từ `ctx` với nhãn `dkp.lab=c54a`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "manual",
  title: ["Import without a registry","Nhập cache không cần kho ảnh"],
  terms: ["cache"],
  answer: [
    ["The import reads a directory. The log records the cache importer and the step status.","Lệnh nhập đọc thư mục. Log ghi việc nhập cache và trạng thái bước."],
    ["A local hit alone could come from the same builder. Exporting again would not prove an import.","Trúng cache trên máy có thể nhờ bộ dựng cũ. Xuất lại không chứng minh đã nhập."],
    ["A clean runner gives a stronger test.","Máy CI mới cho phép thử chắc chắn hơn."]
  ],
  hints: [
    ["Which flag reads?","Cờ nào đọc?"],
    ["Where does progress go?","Tiến trình được in vào đâu?"]
  ],
  mistakes: [
    ["You capture stdout only. Progress goes to stderr.","Bạn chỉ thu stdout vì thấy chữ trên màn hình. Thật ra tiến trình đi qua stderr."],
    ["You claim the source of a hit. The builder has its own cache.","Bạn khẳng định nguồn cache vì thấy CACHED. Thật ra bộ dựng có cache riêng."]
  ],
  story: ["A local worker with the containerd image store has a prepared cache directory. It needs to use that directory for a new build and keep a plain log.", "Máy dựng dùng kho containerd có sẵn thư mục cache. Nhóm cần dùng thư mục ấy khi dựng mới và giữ log dạng chữ."],
  lab: "c54b",
  hide: true,
  steps: [
    ["Inspect `dkp-c54b-cache/index.json` and `ctx/Dockerfile`.","Xem `dkp-c54b-cache/index.json` và `ctx/Dockerfile`."],
    ["Use `--cache-from type=local,src=dkp-c54b-cache` and save the entire build log to `build.log` with `> build.log 2>&1`.","Dùng `--cache-from type=local,src=dkp-c54b-cache` và lưu cả log vào `build.log` bằng `> build.log 2>&1`."],
    ["Build `dkp-c54b:seed, dkp-c54b:ok` with label `dkp.lab=c54b` from `ctx`.","Dựng `dkp-c54b:seed, dkp-c54b:ok` từ `ctx` với nhãn `dkp.lab=c54b`."],
    ["Run the default command and compare the result.","Chạy lệnh mặc định rồi đối chiếu kết quả."]
  ],
},
{
  kind: "incident",
  title: ["A cache that shrinks away","Cache bị đẩy ra"],
  terms: ["cache"],
  answer: [
    ["Limit large exports to the job that benefits. Measure quota use after the change.","Hãy giới hạn bản xuất lớn cho việc có lợi. Đo lại mức dùng sau khi đổi."],
    ["More exports add pressure. A release tag cannot increase the cache quota.","Xuất thêm làm tăng áp lực. Tag phát hành không tăng hạn mức cache."],
    ["Use separate scopes and check branch access before sharing. A pull request may read the default branch cache without being able to update it.","Hãy đặt phạm vi riêng và kiểm quyền theo nhánh trước khi chia sẻ. Lượt duyệt có thể đọc cache nhánh mặc định mà không ghi lại được vào đó."]
  ],
  hints: [
    ["Which job needs intermediate layers?","Việc nào cần tầng trung gian?"],
    ["What is shared?","Thứ gì dùng chung?"]
  ],
  mistakes: [
    ["You add exports. They consume space.","Bạn tăng số lượt xuất vì muốn giữ cache. Thật ra chúng tốn chỗ."],
    ["You change a tag. The quota stays fixed.","Bạn đổi tag vì nghĩ kho sẽ rộng hơn. Thật ra hạn mức vẫn vậy."]
  ],
  story: ["A GitHub Actions repository shares a fixed cache quota. Large mode=max exports started evicting old test caches. The team needs intermediate layers for one service only and cannot raise its quota. The cost of exporting intermediate results now exceeds the time saved on the other services.", "Kho GitHub Actions dùng chung hạn mức cache. Bản xuất mode=max lớn bắt đầu đẩy cache kiểm thử cũ ra. Chỉ một dịch vụ cần tầng trung gian và nhóm không thể tăng hạn mức. Chi phí xuất kết quả trung gian nay lớn hơn thời gian tiết kiệm ở các dịch vụ còn lại."],
  ask: ["Which change best fits the constraint?","Thay đổi nào hợp với giới hạn này?"],
  options: [
    ["Reserve max for that service","Chỉ dùng max cho dịch vụ cần nó"],
    ["Export every branch again","Xuất lại trên mọi nhánh"],
    ["Use max for all tests too","Dùng max cho mọi lượt kiểm thử"],
    ["Change the release tag only","Chỉ đổi tag phát hành"]
  ],
  show: "cache-to: type=gha,mode=max",
},
{
  kind: "interview",
  title: ["Choosing a CI store","Chọn kho cho CI"],
  terms: [],
  answer: [
    ["I had two teams building the same service on different CI systems. I used a separate registry reference and exported with mode=max from the trusted main job. The review jobs only imported it. I verified the install step on a fresh worker after a source edit. The downside was more storage and upload time, so I measured both costs and set a retention policy. For a small single-stage image I would consider inline caching instead. I also checked whether the builder supported export.","Em từng có hai nhóm dựng cùng dịch vụ trên hai hệ CI. Em dùng tag riêng trong kho ảnh và xuất mode=max từ việc đáng tin trên nhánh chính. Lượt duyệt chỉ nhập cache. Em kiểm bước cài trên máy mới sau khi sửa mã. Điểm trừ là tốn thêm dung lượng và thời gian tải lên nên em đo cả hai rồi đặt thời hạn lưu. Với ảnh nhỏ chỉ có một stage, em cân nhắc cache inline. Em còn kiểm bộ dựng có hỗ trợ xuất không."]
  ],
  hints: [
    ["Who can write?","Ai được ghi?"],
    ["Which layers must travel?","Tầng nào cần chuyển?"]
  ],
  mistakes: [
    ["You choose inline for all stages. It supports min only.","Bạn chọn inline cho mọi stage vì đỡ tạo kho. Thật ra nó chỉ hỗ trợ min."],
    ["You compare two warm runs. Local cache hides errors.","Bạn so hai lượt ấm vì muốn nhanh. Thật ra cache cục bộ che lỗi."]
  ],
  ask: ["How would you share a slow build stage across CI systems?","Bạn chia sẻ stage dựng chậm giữa nhiều hệ CI thế nào?"],
  rubric: [
    ["Chooses a backend","Chọn kho"],
    ["Uses max","Dùng max"],
    ["Tests fresh worker","Thử máy mới"],
    ["Measures cost","Đo chi phí"]
  ],
  follow: ["What if the default driver rejects export?","Nếu driver mặc định từ chối xuất thì sao?"],
  followAnswer: ["Check the image store. A separate docker-container builder supports export on older setups.","Hãy xem kho ảnh. Bộ dựng docker-container riêng hỗ trợ xuất trên cấu hình cũ."],
},
]
