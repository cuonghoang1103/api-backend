// 15.4
export default [
{ kind:"read",
  title:["A Pod that keeps restarting","Pod cứ bật lại"],
  terms:["Pod","liveness","readiness"],
  story:["A Pod starts slowly but responds once it has warmed up. Its first probe fails repeatedly. The reviewer reads the manifest.","Pod bật chậm nhưng trả lời sau khi khởi động xong. Phép kiểm đầu tiên trượt liên tiếp. Người duyệt đọc manifest."],
  ask:["Which probe can trigger a restart?","Phép kiểm nào có thể gây bật lại?"],
  answer:[
    ["Repeated liveness failures can restart the container.","Liveness trượt liên tiếp có thể khiến container bật lại."],
    ["Readiness gates traffic. A selector picks Pods and CPU limits throttle work.","Readiness điều khiển luồng khách. Bộ chọn tìm Pod còn giới hạn CPU hãm tải."],
    ["Check startup time before tuning the probe.","Kiểm thời gian khởi động trước khi chỉnh phép kiểm."]],
  hints:[
    ["Find the probe","Tìm phép kiểm"],
    ["Which one gates traffic?","Cái nào chặn khách?"]],
  mistakes:[
    ["You change the selector. It only routes traffic.","Bạn đổi bộ chọn vì Pod lỗi. Thật ra nó chỉ định tuyến."],
    ["You remove all probes. Failures go unseen.","Bạn bỏ mọi phép kiểm vì thấy bật lại. Thật ra lỗi sẽ khó phát hiện."]],
  options:["livenessProbe","readinessProbe",["The service selector","Bộ chọn của Service"],["The CPU limit","Giới hạn CPU"]],
  show:"c154a#doc" },
{ kind:"predict",
  title:["A different suffix","Đuôi tên khác"],
  terms:[],
  story:["A Deployment owns two Pods. An operator deletes one while the template stays unchanged. With spare capacity, a reviewer compares the replacement name with the one in yesterday’s notes. Both belong to the same ReplicaSet and no rollout is running.","Deployment quản lý hai Pod. Người vận hành xoá một Pod trong khi khuôn giữ nguyên. Cụm còn chỗ và người duyệt so tên Pod thay thế với tên đầy đủ đã ghi hôm qua. Cả hai thuộc cùng ReplicaSet và không có lượt cập nhật nào đang chạy."],
  ask:["What should the replacement Pod name look like?","Tên đầy đủ của Pod thay thế sẽ có dạng nào?"],
  answer:[
    ["The controller reconciles the count using the same template.","Bộ điều khiển bù đủ số bản bằng cùng khuôn."],
    ["A new Pod has a fresh identity. A template change would create a different hash.","Pod mới có danh tính mới. Đổi khuôn mới tạo mã băm khác."],
    ["Use a Service for a stable address.","Dùng Service để có địa chỉ ổn định."]],
  hints:[
    ["What changed?","Thứ gì đổi?"],
    ["Who owns the Pods?","Ai quản lý Pod?"]],
  mistakes:[
    ["You pin the old address. Pods are replaceable.","Bạn ghim địa chỉ cũ vì từng chạy. Thật ra Pod có thể bị thay."],
    ["You edit replicas. The controller already restores them.","Bạn sửa replicas vì thấy thiếu. Thật ra bộ điều khiển đã tự bù."]],
  options:[
    ["Same template hash, new suffix","Cùng mã băm khuôn, đuôi mới"],
    ["Same full name and ID","Cùng tên đầy đủ và ID"],
    ["New template hash, old suffix","Mã băm khuôn mới, đuôi cũ"],
    ["No replacement","Không có bản thay"]] },
{ kind:"order",
  title:["A failed release","Bản phát hành hỏng"],
  terms:[],
  story:["A cluster operator updates the web container of deploy/web. The new release starts but fails a business check. The previous revision is healthy. The operator has permission to change the Deployment and wants to record the new revision before reverting.","Người vận hành cập nhật container web của deploy/web. Bản mới bật được nhưng trượt phép kiểm nghiệp vụ. Bản trước vẫn tốt. Người trực có quyền sửa Deployment và muốn ghi phiên bản mới trước khi quay lui."],
  ask:["Order the image change, waiting, history review and undo.","Xếp đổi ảnh, chờ, xem lịch sử rồi quay lui."],
  answer:[
    ["Changing the image creates a new template revision. Undo uses the previous revision.","Đổi ảnh tạo phiên bản khuôn mới. Undo dùng phiên bản trước."],
    ["Deleting a Pod would recreate it from the current template. Rollout success alone misses business bugs.","Xoá Pod sẽ tạo lại từ khuôn hiện tại. Chỉ kiểm rollout sẽ bỏ sót lỗi nghiệp vụ."],
    ["Check status and the business route again after undo.","Kiểm trạng thái và tuyến nghiệp vụ lần nữa sau undo."]],
  hints:[
    ["Find the template change","Tìm bước đổi khuôn"],
    ["What restores it?","Lệnh nào trả lại?"]],
  mistakes:[
    ["You delete a Pod. The bad template remains.","Bạn xoá Pod vì muốn bản cũ. Thật ra khuôn lỗi vẫn còn."],
    ["You trust readiness alone. Business checks may fail.","Bạn tin sẵn sàng vì đã có khách. Thật ra nghiệp vụ có thể hỏng."]],
  steps:["kubectl set image deploy/web web=nginx:1.27-alpine","kubectl rollout status deploy/web --timeout=120s","kubectl rollout history deploy/web","kubectl rollout undo deploy/web"] },
{ kind:"manual",
  title:["A traffic gate","Chốt nhận khách"],
  terms:[],
  story:["A reviewer prepares a Deployment for a small web service. Only ready Pods should take traffic. Edit the manifest locally.","Người duyệt chuẩn bị Deployment cho dịch vụ web nhỏ. Chỉ Pod sẵn sàng mới nhận khách. Hãy sửa manifest tại chỗ."],
  answer:[
    ["Readiness controls traffic. A quarter CPU is 250 millicores.","Readiness điều khiển luồng khách. Một phần tư CPU là 250 millicore."],
    ["Liveness can restart a process. A limit of 1 means a full CPU.","Liveness có thể bật lại tiến trình. Giới hạn 1 là trọn một CPU."],
    ["Validate against the cluster schema before deploying this draft.","Kiểm theo lược đồ cụm trước khi triển khai bản nháp."]],
  hints:[
    ["Find the probe type","Tìm loại phép kiểm"],
    ["Check the unit","Kiểm đơn vị"]],
  mistakes:[
    ["You keep liveness. It serves a different purpose.","Bạn giữ liveness vì cùng gọi HTTP. Thật ra mục đích khác nhau."],
    ["You write 250. It means 250 CPUs.","Bạn ghi 250 vì quên đơn vị. Thật ra đó là 250 CPU."]],
  lab:"c154a",
  hide:true,
  steps:[
    ["Set two replicas in `web.yaml`.","Đặt hai bản trong `web.yaml`."],
    ["Use readinessProbe on HTTP / at port 80.","Dùng readinessProbe với HTTP / ở cổng 80."],
    ["Limit CPU to 250m and memory to 64Mi.","Giới hạn CPU ở 250m và RAM ở 64Mi."]] },
{ kind:"manual",
  title:["The database address","Địa chỉ cơ sở dữ liệu"],
  terms:[],
  story:["A converted manifest needs a private database Service. The database Pods carry app=dkp-c154b-db and listen on 5432.","Manifest sau chuyển đổi cần Service riêng cho cơ sở dữ liệu. Các Pod dữ liệu có nhãn app=dkp-c154b-db và nghe cổng 5432."],
  answer:[
    ["The selector chooses endpoints and targetPort reaches the process.","Bộ chọn tìm đích và targetPort tới tiến trình."],
    ["An API label sends traffic to the wrong Pods. Port 80 misses the listener.","Nhãn API đưa khách tới Pod sai. Cổng 80 không tới chỗ nghe."],
    ["A PVC keeps data separate from the Pod lifecycle.","PVC tách dữ liệu khỏi vòng đời Pod."]],
  hints:[
    ["Compare labels","So nhãn"],
    ["Follow traffic","Theo đường đi"]],
  mistakes:[
    ["You match the client. The selector targets servers.","Bạn chọn bên gọi vì cần kết nối. Thật ra bộ chọn nhắm tới bên phục vụ."],
    ["You change only port. The target stays wrong.","Bạn chỉ đổi port vì thấy số đúng. Thật ra đích vẫn sai."]],
  lab:"c154b",
  show:"c154b#loi",
  hide:true,
  steps:[
    ["Keep ClusterIP in `db.yaml`.","Giữ ClusterIP trong `db.yaml`."],
    ["Match the database Pods by app label.","Khớp Pod cơ sở dữ liệu bằng nhãn app."],
    ["Use 5432 for port and targetPort.","Dùng 5432 cho port và targetPort."]] },
{ kind:"incident",
  title:["A local registry","Kho ảnh cục bộ"],
  terms:[],
  story:["A kind cluster reports ErrImagePull after a Kompose conversion. The API image exists only on the laptop. The manifest points to localhost:5000. The operator has confirmed the tag exists in the laptop image store and the cluster has no access to that store.","Cụm kind báo ErrImagePull sau khi chuyển bằng Kompose. Ảnh API chỉ có trên laptop. Manifest trỏ tới localhost:5000. Người trực xác nhận tag có trong kho ảnh laptop và cụm không truy cập được kho đó."],
  ask:["What should the operator fix first?","Người vận hành cần sửa gì trước để các nút có thể khởi động API?"],
  answer:[
    ["Localhost belongs to the node. Load the image into kind or use a reachable registry.","Localhost thuộc nút. Hãy nạp ảnh vào kind hoặc dùng kho mà nút tới được."],
    ["Service discovery, probes and storage cannot fix a missing image.","Tìm dịch vụ, phép kiểm và lưu trữ không giải quyết được ảnh thiếu."],
    ["Then check for a missing db Service and add connection retries.","Sau đó kiểm Service db bị thiếu và thêm lượt thử lại kết nối."]],
  hints:[
    ["Whose localhost?","Localhost của ai?"],
    ["Has the process started?","Tiến trình đã bật chưa?"]],
  mistakes:[
    ["You inspect laptop images. Nodes have another store.","Bạn xem ảnh laptop vì đã dựng. Thật ra nút có kho riêng."],
    ["You add startup order. Kubernetes has no such guarantee.","Bạn thêm thứ tự bật vì quen Compose. Thật ra Kubernetes không bảo đảm thứ tự đó."]],
  options:[
    ["Make the image available to the nodes","Đưa ảnh tới các nút"],
    ["Add a database Service first","Thêm Service cho cơ sở dữ liệu trước"],
    ["Change the readiness path","Đổi đường kiểm sẵn sàng"],
    ["Increase the PVC size","Tăng dung lượng PVC"]] },
{ kind:"incident",
  title:["A new kind cluster","Cụm kind vừa tạo"],
  terms:[],
  story:["A local kind cluster has just started. The first node check says NotReady and the network plugin is still starting. The client is kubectl 1.34 and the server is 1.37. A teammate wants to run a deployment immediately because a read-only command already returned a result.","Cụm kind tại chỗ vừa bật. Lượt kiểm đầu báo NotReady và bộ mạng còn khởi động. Client kubectl là 1.34 còn máy chủ là 1.37. Đồng đội muốn triển khai ngay vì một lệnh chỉ đọc đã trả kết quả từ máy chủ."],
  ask:["What should the operator check before applying a manifest?","Người trực cần kiểm gì ở cả máy khách lẫn cụm trước khi áp manifest?"],
  options:[
    ["Wait for Ready and use a supported client version","Chờ Ready và dùng client đúng dải hỗ trợ"],
    ["Apply now because the API answered","Áp ngay vì API đã trả lời"],
    ["Change the Service to NodePort","Chuyển Service sang NodePort"],
    ["Increase the number of web replicas","Tăng số bản web"]],
  answer:[
    ["A working API does not guarantee node readiness. The client should be within one minor version of the server.","API trả lời chưa bảo đảm nút sẵn sàng. Client nên lệch tối đa một phiên bản phụ so với máy chủ."],
    ["Changing a Service or replica count cannot fix the plugin or version gap. Applying immediately risks misleading errors.","Đổi Service hay số bản không sửa được bộ mạng hoặc khoảng lệch phiên bản. Áp ngay dễ gặp lỗi gây hiểu nhầm."],
    ["Use a separate kubeconfig for a local cluster to avoid targeting another environment.","Dùng kubeconfig riêng cho cụm local để tránh nhắm nhầm môi trường."]],
  hints:[
    ["Compare minor versions","So phiên bản phụ"],
    ["Which component is starting?","Thành phần nào đang bật?"]],
  mistakes:[
    ["You trust one working command. The version gap remains.","Bạn tin một lệnh chạy được vì đã có phản hồi. Thật ra khoảng lệch phiên bản vẫn còn."],
    ["You change the web image. The node is still warming up.","Bạn đổi ảnh web vì chưa thấy Pod. Thật ra nút vẫn đang khởi động."]] },
{ kind:"interview",
  title:["A cluster decision","Quyết định dùng cụm"],
  terms:[],
  ask:["When would you move a small Compose app to Kubernetes?","Khi nào bạn chuyển ứng dụng Compose nhỏ sang Kubernetes?"],
  answer:[
    ["I kept our small app on a single server with Compose and used kind to learn rollouts. I mapped replicas to a Deployment, internal traffic to a Service and storage to a PVC. I kept ordinary settings in a ConfigMap and private values in a Secret. For external traffic I would need a controller for Ingress or Gateway. That adds maintenance and costs. I would move to a managed cluster when several teams need isolation and scaling enough to justify that work.","Em từng giữ máy chủ đơn chạy Compose và dùng kind để học cập nhật. Em chuyển số bản sang Deployment, luồng nội bộ sang Service và lưu trữ sang PVC. Em đặt cấu hình thường trong ConfigMap và giá trị riêng trong Secret. Để nhận khách ngoài em cần controller cho Ingress hoặc Gateway. Việc đó tăng chi phí bảo trì. Em chỉ chuyển sang cụm có quản lý khi nhiều nhóm cần tách biệt và mở rộng đến mức đáng công vận hành."]],
  hints:[
    ["Compare maintenance","So công bảo trì"],
    ["Follow a request","Theo một yêu cầu"]],
  mistakes:[
    ["You expect speed. A cluster adds work.","Bạn mong chạy nhanh vì có cụm. Thật ra cụm thêm việc vận hành."],
    ["You trust base64. It is reversible.","Bạn tin base64 vì khó đọc. Thật ra có thể giải mã dễ dàng."]],
  follow:["Does base64 protect a Kubernetes Secret?","Base64 có bảo vệ Secret Kubernetes không?"],
  followAnswer:["No. I restrict access and check encryption at rest separately.","Không. Em giới hạn quyền đọc và kiểm mã hoá khi lưu riêng."],
  rubric:[
    ["Maps objects","Ghép đối tượng"],
    ["Explains cost","Nêu chi phí"],
    ["Chooses scale","Chọn quy mô"]] },
]
