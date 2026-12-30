// 15.3
export default [
{ kind:"read",
  title:["A rollout plan","Kế hoạch thay bản"],
  terms:["Swarm"],
  story:["A reviewer reads a Compose model intended for Swarm. Three healthy replicas are required. The reviewer checks the draft before deployment.","Người duyệt đọc mô hình Compose dành cho Swarm. Dịch vụ cần ba bản khoẻ. Bạn ấy kiểm bản nháp trước khi triển khai."],
  ask:["What does the draft request?","Bản nháp yêu cầu gì?"],
  answer:[
    ["Replicas sets the desired count. Parallelism controls replacements.","Replicas đặt số bản mong muốn. Parallelism điều khiển số lượt thay đồng thời."],
    ["Three refers to the batch size. Five seconds is a delay. There is no global mode.","Ba là cỡ đợt thay. Năm giây là thời gian chờ. Không có chế độ global."],
    ["Check actual tasks after deployment.","Kiểm task thật sau khi triển khai."]],
  hints:[
    ["Find replicas","Tìm replicas"],
    ["Check the delay unit","Kiểm đơn vị chờ"]],
  mistakes:[
    ["You count batches. They control updates.","Bạn đếm cỡ đợt vì thấy số ba. Thật ra nó điều khiển cập nhật."],
    ["You assume global mode. Replicated is the default.","Bạn nghĩ mỗi nút một bản vì có cụm. Thật ra mặc định là replicated."]],
  options:[
    ["One replica","Một bản"],
    ["Three replicas","Ba bản"],
    ["One per node","Mỗi nút một bản"],
    ["Five replicas","Năm bản"]],
  show:"c153a#doc" },
{ kind:"predict",
  title:["A failed slot","Vị trí vừa hỏng"],
  terms:["task"],
  story:["A Swarm service wants three replicas. Task 2 exits unexpectedly and the manager can still schedule work. The restart policy allows replacement. The operator checks the history for the same slot after recovery.","Dịch vụ Swarm cần ba bản. Task ở vị trí 2 thoát bất ngờ và manager vẫn xếp việc được. Chính sách cho phép thay thế. Người trực xem lịch sử cùng vị trí sau khi phục hồi."],
  ask:["What should happen?","Chuyện gì sẽ xảy ra?"],
  answer:[
    ["The manager reconciles the desired count by replacing the failed task.","Manager đưa cụm về số lượng mong muốn bằng cách thay task hỏng."],
    ["The slot survives with a new ID. Neither the desired count nor other tasks need to change.","Vị trí còn đó với ID mới. Số bản mong muốn và task khác không cần đổi."],
    ["Use service ps to distinguish history from active tasks.","Dùng service ps để phân biệt lịch sử và task đang chạy."]],
  hints:[
    ["Compare desired and actual","So mong muốn với thực tế"],
    ["Track the slot","Theo dõi vị trí"]],
  mistakes:[
    ["You count old tasks. History includes failures.","Bạn đếm task cũ vì còn trong danh sách. Thật ra lịch sử có cả lượt hỏng."],
    ["You scale down. That changes the goal.","Bạn giảm số bản vì thấy còn hai. Thật ra đó là đổi mục tiêu."]],
  options:[
    ["A new task fills slot 2","Task mới lấp vị trí 2"],
    ["The old task ID returns","ID task cũ quay lại"],
    ["The service scales to two","Dịch vụ giảm còn hai"],
    ["All tasks restart together","Mọi task cùng bật lại"]] },
{ kind:"order",
  title:["A maintenance window","Giờ bảo trì"],
  terms:[],
  story:["An operator has an approved plan for an isolated new cluster. The initial manager must be inactive. A worker can join only after firewall checks. The team has IP addresses for all nodes and wants to keep cluster traffic private.","Người vận hành có kế hoạch đã duyệt cho cụm mới biệt lập. Máy quản lý ban đầu phải ở trạng thái inactive. Worker chỉ được vào sau khi kiểm tường lửa. Nhóm có địa chỉ các nút và muốn giữ lưu lượng cụm riêng tư."],
  ask:["Order state check, network review, manager setup and worker admission.","Xếp kiểm trạng thái, duyệt mạng, lập manager rồi nhận worker."],
  answer:[
    ["State protects an existing cluster. The ports allow management, discovery and overlay traffic.","Kiểm trạng thái giúp bảo vệ cụm có sẵn. Các cổng phục vụ quản lý, tìm nút và mạng overlay."],
    ["Joining needs a live manager and a private token. An overlay alone cannot create a cluster.","Gia nhập cần manager đang chạy và token riêng. Chỉ có overlay thì chưa tạo được cụm."],
    ["Keep an odd number of managers for quorum planning.","Chọn số manager lẻ khi tính đa số biểu quyết."]],
  hints:[
    ["Which node starts?","Nút nào bật trước?"],
    ["Who receives the token?","Ai nhận token?"]],
  mistakes:[
    ["You share the token publicly. Others can join.","Bạn đăng token vì muốn tiện tham gia. Thật ra người khác có thể vào."],
    ["You open only TCP. Overlay needs UDP.","Bạn chỉ mở TCP vì quản lý dùng TCP. Thật ra overlay cần UDP."]],
  steps:["docker info --format '{{.Swarm.LocalNodeState}}'","Check TCP 2377, TCP/UDP 7946 and UDP 4789 between nodes","docker swarm init","Send the worker join command privately to the approved node"] },
{ kind:"manual",
  title:["One slot at a time","Mỗi lượt một vị trí"],
  terms:[],
  story:["A team needs three web replicas. Its draft must replace one at a time in both directions and wait five seconds between updates.","Nhóm cần ba bản web. Bản nháp phải thay từng bản khi cập nhật lẫn quay lui và chờ năm giây giữa các lượt cập nhật."],
  answer:[
    ["Separate rollout policies control each direction.","Hai chính sách riêng điều khiển từng chiều."],
    ["Changing replicas alone leaves a large update batch. Delay does not test availability.","Chỉ đổi replicas thì đợt cập nhật vẫn lớn. Delay không kiểm khả năng phục vụ."],
    ["Measure real requests during a rollout later.","Khi triển khai thật hãy đo lượt gọi trong lúc thay bản."]],
  hints:[
    ["Find both policies","Tìm hai chính sách"],
    ["Read the count","Đọc số lượng"]],
  mistakes:[
    ["You change only update. Rollback has its own policy.","Bạn chỉ sửa update vì nghĩ dùng chung. Thật ra rollback có luật riêng."],
    ["You promise zero downtime. Health still matters.","Bạn hứa không gián đoạn vì thay từng bản. Thật ra còn tuỳ sức khoẻ dịch vụ."]],
  lab:"c153a",
  hide:true,
  steps:[
    ["Set replicas to 3.","Đặt replicas thành 3."],
    ["Set update and rollback parallelism to 1.","Đặt parallelism cho cập nhật và quay lui thành 1."],
    ["Keep the update delay at 5s and validate Compose.","Giữ delay cập nhật 5s rồi kiểm Compose."]] },
{ kind:"manual",
  title:["A secret for one service","Bí mật cho một dịch vụ"],
  terms:[],
  story:["A stack draft contains a sample secret. Only cache needs it. The team will handle startup retries in code.","Bản nháp stack có bí mật mẫu. Chỉ cache cần nó. Nhóm sẽ xử lý thử lại kết nối trong mã."],
  answer:[
    ["The service grant makes the secret available under /run/secrets in Swarm.","Khai quyền ở dịch vụ đưa bí mật tới /run/secrets trong Swarm."],
    ["Declaring a secret alone grants no access. A dependency does not order Swarm startup.","Chỉ khai bí mật chưa cấp quyền. Phụ thuộc không sắp thứ tự bật trong Swarm."],
    ["Swarm stores secrets in encrypted Raft logs and mounts them read-only in memory.","Swarm lưu bí mật trong log Raft mã hoá rồi gắn chỉ đọc trong RAM."]],
  hints:[
    ["Find the grant","Tìm chỗ cấp quyền"],
    ["Who needs access?","Ai cần đọc?"]],
  mistakes:[
    ["You grant web too. It gets unnecessary access.","Bạn cấp cả web vì dùng chung stack. Thật ra web có quyền thừa."],
    ["You rely on inspect. It hides the value.","Bạn dùng inspect vì muốn xem nội dung. Thật ra nó giấu giá trị."]],
  lab:"c153b",
  hide:true,
  steps:[
    ["Remove depends_on.","Bỏ depends_on."],
    ["Grant db_pass only to cache under secrets.","Cấp db_pass riêng cho cache trong secrets."],
    ["Keep data mounted at /data and validate the file.","Giữ data gắn ở /data rồi kiểm tệp."]] },
{ kind:"incident",
  title:["The skipped dependency","Phụ thuộc bị bỏ qua"],
  terms:[],
  story:["A team deploys a Swarm stack with prebuilt images and depends_on. The API starts before the database is ready. No warning mentions the dependency.","Nhóm triển khai stack Swarm với ảnh dựng sẵn và depends_on. API bật trước khi cơ sở dữ liệu sẵn sàng. Không cảnh báo nào nhắc đến phụ thuộc."],
  ask:["What should change?","Nên đổi gì?"],
  answer:[
    ["Stack deployment ignores depends_on. The app must tolerate a late database.","Triển khai stack bỏ qua depends_on. Ứng dụng phải chịu được cơ sở dữ liệu bật muộn."],
    ["File order gives no guarantee. Stack also ignores build and container_name.","Thứ tự tệp không bảo đảm gì. Stack cũng bỏ qua build và container_name."],
    ["Review the supported stack format before reusing Compose settings.","Kiểm định dạng stack hỗ trợ trước khi dùng lại cấu hình Compose."]],
  hints:[
    ["Who starts tasks?","Ai bật task?"],
    ["Which rule was ignored?","Luật nào bị bỏ qua?"]],
  mistakes:[
    ["You trust silence. Some keys are ignored quietly.","Bạn tin cấu hình vì không cảnh báo. Thật ra có khoá bị bỏ qua âm thầm."],
    ["You reorder YAML. Scheduling stays independent.","Bạn đổi thứ tự YAML vì muốn db trước. Thật ra lập lịch vẫn độc lập."]],
  options:[
    ["Retry database connections in API","Cho API thử lại kết nối"],
    ["Move db to the top of the file","Đưa db lên đầu tệp"],
    ["Set container_name for db","Đặt container_name cho db"],
    ["Add build to API","Thêm build cho API"]],
  show:"c153b#loi" },
{ kind:"incident",
  title:["A node with no web task","Nút không có task web"],
  terms:[],
  story:["The cluster publishes a web port in ingress mode. The client reaches a worker with no local web task. The other two nodes have healthy tasks and overlay connectivity is working. The operator checks the service after the client receives a response and sees only two replicas in the cluster.","Cụm công bố cổng web ở chế độ ingress. Khách gọi tới worker không có task web tại chỗ. Hai nút còn lại có task khoẻ và mạng overlay đang hoạt động. Người trực kiểm dịch vụ sau khi khách nhận phản hồi và thấy cả cụm chỉ có hai bản."],
  ask:["Why can the request still succeed?","Vì sao yêu cầu vẫn có thể thành công?"],
  options:[
    ["Routing mesh forwards it to a task","Routing mesh chuyển đến một task"],
    ["The worker starts a task for every request","Worker bật task cho từng yêu cầu"],
    ["The client finds the task through local DNS","Khách tìm task qua DNS tại chỗ"],
    ["The manager runs a copy outside the service","Manager chạy bản riêng ngoài dịch vụ"]],
  answer:[
    ["Ingress accepts traffic on every node and forwards it to an available task.","Ingress nhận lưu lượng ở mọi nút rồi chuyển tới task đang phục vụ."],
    ["A request does not create a task. The client already contacted the worker and the manager needs no extra copy.","Yêu cầu không tạo task. Khách đã gọi worker và manager không cần bản phụ."],
    ["Inside the overlay, a virtual service IP differs from the individual addresses returned for tasks.web.","Trong overlay, IP ảo của dịch vụ khác các địa chỉ riêng trả về cho tasks.web."]],
  hints:[
    ["Which mode is active?","Đang dùng chế độ nào?"],
    ["Where are the tasks?","Task nằm đâu?"]],
  mistakes:[
    ["You check only local containers. Traffic can cross nodes.","Bạn chỉ kiểm container tại chỗ vì khách gọi nút này. Thật ra lưu lượng có thể qua nút khác."],
    ["You assume every node has a copy. Replicas can be elsewhere.","Bạn nghĩ nút nào cũng có bản chạy vì đều nhận khách. Thật ra các bản có thể nằm nơi khác."]] },
{ kind:"interview",
  title:["A second machine","Máy thứ hai"],
  terms:[],
  ask:["When would you choose Swarm over a single Compose host?","Khi nào bạn chọn Swarm thay cho Compose trên một máy?"],
  answer:[
    ["I used Compose for a demo that tolerated a short outage. For a service that must survive a host failure I would spread replicas across machines and check manager quorum. I tested a rolling change with repeated requests and recorded failed responses before trying rollback. Routing mesh can accept traffic on nodes without a local replica. The cost is managing more machines and private network ports. I would also plan shared storage because a local volume cannot follow a replacement task automatically.","Em từng dùng Compose cho bản demo chịu được gián đoạn ngắn. Với dịch vụ cần sống qua lỗi máy, em sẽ trải các bản trên nhiều máy và kiểm số manager còn đủ biểu quyết. Em từng gửi yêu cầu liên tục lúc cập nhật rồi ghi nhận lỗi trước khi thử quay lui. Routing mesh nhận được cả ở nút không có bản chạy tại chỗ. Đổi lại phải quản lý thêm máy và cổng nội bộ. Em còn phải tính chỗ lưu chung vì volume cục bộ không tự đi theo task mới."]],
  hints:[
    ["Think of host failure","Nghĩ tới lỗi máy"],
    ["Follow the data","Theo dấu dữ liệu"]],
  mistakes:[
    ["You run three copies on one host. One fault stops them all.","Bạn chạy ba bản cùng máy vì muốn dự phòng. Thật ra một lỗi máy dừng cả ba."],
    ["You trust local disks. Tasks can move.","Bạn tin ổ cục bộ vì dữ liệu còn. Thật ra task có thể chuyển máy."]],
  follow:["Does removing a stack remove its data volumes?","Gỡ stack có xoá volume dữ liệu không?"],
  followAnswer:["No. I would inventory and verify them separately before any cleanup.","Không. Em kiểm kê và xác minh riêng trước khi dọn."],
  rubric:[
    ["Compares hosts","So số máy"],
    ["Checks rollout","Kiểm cập nhật"],
    ["Plans storage","Tính lưu trữ"]] },
]
