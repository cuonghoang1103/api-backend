// 14.4
export default [
{ kind:"read",
  title:["All devices","Tất cả thiết bị"],
  terms:["GPU"],
  story:["An engineer reads the normalized Compose file for an NVIDIA host. The service requests one GPU and nobody has started it.","Kỹ sư đọc tệp Compose đã chuẩn hoá cho máy NVIDIA. Dịch vụ xin một GPU và chưa ai bật nó."],
  ask:["What does count describe?","Count mô tả gì?"],
  answer:[
    ["The count sits under device reservations. It expresses a request.","Count nằm trong mục xin thiết bị. Nó thể hiện yêu cầu."],
    ["Config cannot inventory cards, measure memory or list processes.","Config không kiểm kê card, đo bộ nhớ hay liệt kê tiến trình."],
    ["Use nvidia-smi on a suitable host to check capacity.","Dùng nvidia-smi trên máy phù hợp để kiểm tài nguyên."]],
  hints:[
    ["Find the parent key","Tìm khoá cha"],
    ["Was anything started?","Đã chạy gì chưa?"]],
  mistakes:[
    ["You count cards from YAML. It is a request.","Bạn đếm card từ YAML vì có số. Thật ra đó là yêu cầu."],
    ["You trust config as a test. Hardware was untouched.","Bạn tin config vì đã qua kiểm. Thật ra phần cứng chưa được thử."]],
  options:[
    ["The number requested","Số lượng yêu cầu"],
    ["The number installed","Số lượng đã lắp"],
    ["The available memory","Bộ nhớ còn trống"],
    ["The active processes","Tiến trình đang chạy"]],
  show:"c144a#doc" },
{ kind:"predict",
  title:["A Mac demo","Buổi thử trên Mac"],
  terms:[],
  story:["A Mac has Apple silicon and Docker Desktop. A team runs Ollama inside the Linux VM and expects Metal acceleration. The demo needs fast responses, and the team can run a process directly on the laptop if necessary. The client app can stay in Compose and call an HTTP service.","Máy Mac chip Apple dùng Docker Desktop. Nhóm chạy Ollama trong máy ảo Linux và mong có tăng tốc Metal. Buổi thử cần phản hồi nhanh và nhóm có thể chạy tiến trình trực tiếp trên laptop. Ứng dụng gọi API vẫn có thể ở trong Compose và dùng HTTP."],
  ask:["Which route can use Metal?","Cách nào dùng được Metal?"],
  answer:[
    ["A native process can use the Mac graphics API.","Tiến trình chạy trực tiếp có thể dùng API đồ hoạ của Mac."],
    ["Device requests, CPU translation and more RAM cannot add Metal inside Linux.","Xin thiết bị, dịch lệnh CPU hay thêm RAM đều không đưa được Metal vào Linux."],
    ["The container can call a native server via host.docker.internal.","Container có thể gọi máy chủ chạy trên Mac qua host.docker.internal."]],
  hints:[
    ["Where is Metal?","Metal ở đâu?"],
    ["Where is Ollama?","Ollama ở đâu?"]],
  mistakes:[
    ["You request CUDA. Apple uses Metal.","Bạn xin CUDA vì có GPU. Thật ra Apple dùng Metal."],
    ["You increase RAM. The interface stays absent.","Bạn tăng RAM vì muốn tăng tốc. Thật ra giao diện vẫn thiếu."]],
  options:[
    ["Run the model natively on macOS","Chạy model trực tiếp trên macOS"],
    ["Request all GPUs inside the VM","Xin mọi GPU trong máy ảo"],
    ["Switch to amd64 emulation","Chuyển sang giả lập amd64"],
    ["Add more VM memory","Tăng RAM máy ảo"]] },
{ kind:"order",
  title:["A capacity review","Kiểm tài nguyên trước ca"],
  terms:[],
  story:["A Linux host already runs a model. A teammate plans to add a second one during a maintenance window. The operator wants to avoid interrupting the current workload and has permission to inspect the host without changing any settings.","Máy Linux đang chạy một model. Đồng đội định thêm model nữa trong giờ bảo trì. Người trực muốn tránh làm gián đoạn việc đang chạy và có quyền xem máy chủ mà không đổi thiết lập nào."],
  ask:["Order checks for driver, processes, runtime and the final decision.","Xếp kiểm driver, tiến trình, runtime rồi quyết định."],
  answer:[
    ["The first query shows memory use. The next lists processes and the third checks Docker runtimes.","Lượt đầu xem bộ nhớ. Lượt sau liệt kê tiến trình rồi kiểm runtime Docker."],
    ["A low utilisation reading can coexist with allocated memory. A runtime alone proves no capacity.","Mức sử dụng thấp vẫn có thể đi kèm bộ nhớ đã cấp. Runtime không nói còn bao nhiêu chỗ."],
    ["Leave room for the model’s working memory.","Chừa chỗ cho bộ nhớ làm việc của model."]],
  hints:[
    ["Look for allocations","Tìm phần đã cấp"],
    ["Which check is about Docker?","Lệnh nào hỏi Docker?"]],
  mistakes:[
    ["You trust idle status. Memory can be full.","Bạn tin máy rảnh vì tải thấp. Thật ra bộ nhớ vẫn có thể đầy."],
    ["You count host RAM. GPU memory is separate.","Bạn đếm RAM máy vì còn dư. Thật ra GPU có bộ nhớ riêng."]],
  steps:["nvidia-smi --query-gpu=driver_version,memory.total,memory.used --format=csv","nvidia-smi","docker info --format '{{json .Runtimes}}'","Compare free memory with the model budget"] },
{ kind:"manual",
  title:["A reservation on paper","Phiếu xin thiết bị"],
  terms:[],
  story:["A Linux team reviews an Ollama deployment before buying hardware. Keep this exercise offline and check the file only.","Nhóm Linux duyệt cấu hình Ollama trước khi mua phần cứng. Bài này chỉ kiểm tệp tại chỗ."],
  answer:[
    ["Compose can normalize all to minus one. This still describes a request.","Compose có thể chuẩn hoá all thành âm một. Đây vẫn là yêu cầu."],
    ["The volume stores models. Publishing the API widely would expose an unauthenticated endpoint.","Volume giữ model. Mở API rộng sẽ để lộ điểm gọi không có xác thực."],
    ["Check toolkit support separately before deployment.","Kiểm hỗ trợ toolkit riêng trước khi triển khai."]],
  hints:[
    ["Find count","Tìm count"],
    ["Keep the API private","Giữ API riêng"]],
  mistakes:[
    ["You replace the volume. Downloads are lost.","Bạn thay volume vì đổi phiên bản. Thật ra mất phần đã tải."],
    ["You remove gpu. The request lacks its capability.","Bạn bỏ gpu vì đã có driver. Thật ra yêu cầu thiếu loại thiết bị."]],
  lab:"c144a",
  hide:true,
  steps:[
    ["Open compose.yaml and find device reservations.","Mở compose.yaml rồi tìm mục xin thiết bị."],
    ["Request all NVIDIA GPUs with `count: all`.","Xin mọi GPU NVIDIA bằng `count: all`."],
    ["Keep loopback and the model volume, then validate with Compose.","Giữ loopback và volume model rồi kiểm bằng Compose."]] },
{ kind:"manual",
  title:["A model for the report app","Model cho ứng dụng báo cáo"],
  terms:[],
  story:["A Mac team plans to use Docker Model Runner with Compose 2.38 or newer. The app should receive the model URL and name from Compose.","Nhóm Mac dự tính dùng Docker Model Runner với Compose 2.38 trở lên. Ứng dụng cần nhận URL và tên model từ Compose."],
  answer:[
    ["The service references the model key. Compose can supply LLM_URL and LLM_MODEL.","Dịch vụ tham chiếu khoá model. Compose có thể cấp LLM_URL và LLM_MODEL."],
    ["A declaration alone does not connect app. Hardcoding the address prevents easy swaps.","Chỉ khai báo thì chưa nối app. Ghi cứng địa chỉ khiến đổi model khó hơn."],
    ["Check runner status separately before testing inference.","Kiểm trạng thái runner riêng trước khi thử suy luận."]],
  hints:[
    ["Find the short key","Tìm khoá ngắn"],
    ["Look under app","Xem dưới app"]],
  mistakes:[
    ["You repeat the full name. The reference uses llm.","Bạn lặp tên đầy đủ vì quen ảnh. Thật ra tham chiếu dùng llm."],
    ["You start the stack. It could fetch a model.","Bạn bật stack vì muốn kiểm cú pháp. Thật ra có thể phát sinh lượt tải."]],
  lab:"c144b",
  hide:true,
  steps:[
    ["Set the top-level llm model to `ai/smollm2`.","Đặt model llm cấp cao nhất thành `ai/smollm2`."],
    ["List llm under app models.","Liệt kê llm trong models của app."],
    ["Validate the file without starting services.","Kiểm tệp mà không bật dịch vụ."]] },
{ kind:"incident",
  title:["The driver works","Driver vẫn chạy"],
  terms:["CDI"],
  story:["A Linux server has a working NVIDIA driver. Docker lists only runc and has no NVIDIA toolkit or CDI specification. A GPU request fails. The operator wants to identify the missing layer before scheduling any changes.","Máy Linux có driver NVIDIA hoạt động. Docker chỉ liệt kê runc, thiếu toolkit NVIDIA và bản mô tả CDI. Lượt xin GPU hỏng. Người trực muốn xác định lớp còn thiếu trước khi hẹn giờ sửa."],
  ask:["Which component is missing?","Thiếu thành phần nào?"],
  answer:[
    ["The toolkit integrates the host driver with the container runtime or supplies CDI device descriptions.","Toolkit nối driver máy chủ với runtime hoặc cung cấp mô tả thiết bị CDI."],
    ["More image layers, a driver copy and ports cannot register that integration.","Thêm tầng ảnh, chép driver hay mở cổng đều không đăng ký được lớp nối này."],
    ["Schedule maintenance before restarting any shared engine.","Hẹn giờ bảo trì trước khi bật lại bộ máy dùng chung."]],
  hints:[
    ["What works already?","Thứ gì đã chạy?"],
    ["Who grants access?","Ai cấp quyền truy cập?"]],
  mistakes:[
    ["You rebuild CUDA. Host integration is missing.","Bạn dựng lại CUDA vì lỗi GPU. Thật ra máy chủ thiếu lớp nối."],
    ["You restart immediately. Other workloads may stop.","Bạn bật lại ngay vì muốn sửa nhanh. Thật ra việc khác có thể dừng."]],
  options:[
    ["Host device integration","Lớp nối thiết bị trên máy chủ"],
    ["A larger app image","Ảnh ứng dụng lớn hơn"],
    ["A second driver in the image","Driver thứ hai trong ảnh"],
    ["An extra HTTP port","Cổng HTTP phụ"]] },
{ kind:"incident",
  title:["A device by name","Thiết bị theo tên"],
  terms:[],
  story:["A Linux host has a working driver and the administrator generated a CDI specification. The team wants to request devices by qualified name rather than relying on a runtime alias. Nobody will run the command during review. The operator has the generated file and wants to check the exact flag in the proposed command.","Máy Linux đã có driver hoạt động và quản trị viên sinh bản mô tả CDI. Nhóm muốn xin thiết bị bằng tên đầy đủ thay vì dựa vào bí danh runtime. Buổi duyệt chỉ đọc lệnh. Người trực có tệp đã sinh và muốn đối chiếu chính xác cờ trong lệnh đề xuất."],
  ask:["Which flag requests all NVIDIA devices by CDI name?","Cờ nào xin mọi thiết bị NVIDIA theo tên CDI?"],
  options:["--device nvidia.com/gpu=all","--gpus all","--runtime=nvidia","--device /dev/nvidia0"],
  answer:[
    ["The qualified vendor and device class identify the CDI entry. All selects the whole set.","Tên nhà cung cấp và lớp thiết bị xác định mục CDI. All chọn cả tập."],
    ["The GPU flag is another request path. Runtime selects a runtime and the last path names one device.","Cờ GPU là đường yêu cầu khác. Runtime chọn bộ chạy còn đường dẫn cuối chỉ một thiết bị."],
    ["Check the generated specification before assigning a single device to a shared job.","Kiểm bản mô tả đã sinh trước khi cấp một thiết bị cho tác vụ chung."]],
  hints:[
    ["Find a vendor name","Tìm tên nhà cung cấp"],
    ["Check the selector","Xem phần chọn thiết bị"]],
  mistakes:[
    ["You select one path. It does not request all cards.","Bạn chọn một đường dẫn vì thấy thiết bị. Thật ra nó không xin mọi card."],
    ["You set only the runtime. It does not specify a CDI name.","Bạn chỉ đặt runtime vì đã có NVIDIA. Thật ra chưa chỉ tên CDI."]] },
{ kind:"interview",
  title:["Local inference","Suy luận tại chỗ"],
  terms:[],
  ask:["How would you choose a local model setup for two platforms?","Bạn chọn cách chạy model tại chỗ cho hai nền tảng ra sao?"],
  answer:[
    ["I tested our booking assistant on a Mac with a native runner and sent requests from the app container. On Linux I planned an Ollama service with a pinned image, a model volume and a GPU request after verifying the host toolkit. That required two setups to maintain. I kept the API private and read the model name and URL from configuration. Before promising speed I measured a few real requests and checked how much memory other jobs already held.","Em từng thử trợ lý trên Mac với bộ chạy trực tiếp rồi gọi từ container ứng dụng. Trên Linux em lên cấu hình Ollama với ảnh ghim phiên bản, volume giữ model và yêu cầu GPU sau khi kiểm toolkit. Điểm trừ là phải bảo trì hai cách dựng. Em giữ API riêng và đọc tên model cùng URL từ cấu hình. Trước khi hứa về tốc độ, em đo vài lượt gọi thật và kiểm bộ nhớ các việc khác đang giữ."]],
  hints:[
    ["Compare hardware","So phần cứng"],
    ["Name a cost","Nêu chi phí"]],
  mistakes:[
    ["You expose the API. It lacks authentication.","Bạn mở API vì tiện thử. Thật ra nó thiếu xác thực."],
    ["You delete volumes. Models disappear.","Bạn xoá volume vì muốn sạch. Thật ra model cũng mất."]],
  follow:["Why keep the model in a volume?","Vì sao giữ model trong volume?"],
  followAnswer:["It survives service replacement and avoids another large download.","Nó sống qua lần thay dịch vụ và tránh phải tải lại tệp lớn."],
  rubric:[
    ["Checks platform","Kiểm nền tảng"],
    ["Protects API","Giữ API riêng"],
    ["Measures load","Đo tải"]] },
]
