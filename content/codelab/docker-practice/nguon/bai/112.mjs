// 11.2
export default [
{ kind:"read",
  title:["A narrow ceiling","Trần bộ nhớ"],
  terms:["cgroup"],
  story:["A scientist limits a simulation with a cgroup. She reads the byte limits in Docker.","Bạn chạy mô phỏng giới hạn tài nguyên bằng cgroup. Bạn ấy đọc trần theo byte trong Docker."],
  ask:["How much swap is allowed?","Được dùng bao nhiêu swap?"],
  answer:[
    ["MemorySwap includes RAM. Both values equal 64 MiB.","MemorySwap tính cả RAM. Hai giá trị đều bằng 64 MiB."],
    ["64 is the RAM limit. Adding the fields counts RAM twice. Unlimited needs another setting.","64 là trần RAM. Cộng hai trường sẽ tính RAM hai lần. Muốn không giới hạn cần giá trị khác."],
    ["Check both fields when a job slows down under pressure.","Xem cả hai trường khi tác vụ chậm lúc thiếu RAM."]],
  hints:[
    ["Subtract RAM.","Trừ RAM."],
    ["Read the total.","Đọc tổng."]],
  mistakes:[
    ["You add the fields.","Bạn cộng hai số vì tên trường dễ nhầm. Thật ra RAM đã nằm trong tổng."],
    ["You use host free.","Bạn xem free vì muốn biết swap. Thật ra container có trần riêng."]],
  options:["0","64 MiB","128 MiB",["Unlimited","Không giới hạn"]],
  show:"c112a#limit" },
{ kind:"predict",
  title:["A busy core","Một nhân bận"],
  terms:[],
  story:["A calculation uses one busy thread on an idle host. Its limit is half a CPU and it has enough memory.","Phép tính dùng một luồng liên tục trên máy rảnh. Trần CPU là nửa nhân và RAM đủ dùng."],
  ask:["What happens during sustained load?","Khi tải kéo dài sẽ ra sao?"],
  answer:[
    ["The scheduler limits CPU time per period.","Bộ lập lịch giới hạn thời gian CPU mỗi chu kỳ."],
    ["Throttling does not kill. Idle capacity cannot override a hard cap. One thread cannot run in parallel with itself.","Bóp CPU không giết tiến trình. Máy rảnh vẫn chịu trần cứng. Một luồng không thể tự chạy song song."],
    ["Expect roughly 50 percent of one core over time.","Về lâu dài hãy chờ mức gần 50 phần trăm một nhân."]],
  hints:[
    ["Compare time and memory.","So thời gian và bộ nhớ."],
    ["Is the limit a weight?","Trần có phải trọng số không?"]],
  mistakes:[
    ["You add RAM.","Bạn thêm RAM vì tác vụ chậm. Thật ra trần CPU mới chi phối."],
    ["You expect 50 percent exactly.","Bạn đòi đúng 50 phần trăm vì đã giới hạn. Thật ra mẫu đo có dao động."]],
  options:[
    ["The thread slows down","Luồng chạy chậm lại"],
    ["It exits 137","Nó thoát 137"],
    ["It gets a whole core","Nó được cả nhân"],
    ["It runs on two cores at once","Nó chạy đồng thời trên hai nhân"]],
  after:"c112b#cpu" },
{ kind:"order",
  title:["A measured budget","Ngân sách theo số đo"],
  terms:[],
  story:["A billing team measures load over a full week. They want a peak sample, a written budget, a deployment and a check of the applied limits. The project name is desk and the service has a single replica. Its container is named desk-bill-1.","Nhóm tính phí đo tải cả tuần. Họ cần mẫu giờ cao điểm, ngân sách ghi thành tệp, lượt áp dụng và phép kiểm trần thực tế. Dự án tên desk và dịch vụ chỉ chạy một bản. Container của nó tên desk-bill-1."],
  ask:["Order the commands for the billing service, starting with the sample taken at peak traffic.","Xếp các lệnh cho dịch vụ tính phí, bắt đầu bằng việc đo tải vào giờ cao điểm."],
  answer:[
    ["Stats gives a sample. Set a budget with headroom and inspect the actual container.","Stats cho một mẫu. Hãy đặt ngân sách có phần dự phòng rồi xem container thật."],
    ["An early inspect reads the old limit. A single idle sample misses peaks.","Inspect quá sớm thì đọc trần cũ. Mẫu lúc rảnh bỏ sót đỉnh tải."],
    ["Compare the whole week and reserve space for the host.","So cả tuần và chừa RAM cho máy chủ."]],
  hints:[
    ["Find the live setting.","Tìm cấu hình thực tế."],
    ["Which step creates it?","Bước nào tạo cấu hình đó?"]],
  mistakes:[
    ["You use the average.","Bạn lấy mức trung bình vì muốn tiết kiệm. Thật ra đỉnh tải có thể vượt trần."],
    ["You trust YAML.","Bạn tin tệp YAML vì đã sửa xong. Thật ra container cũ còn cấu hình cũ."]],
  steps:["docker stats --no-stream bill","vi compose.yaml","docker compose up -d bill","docker inspect desk-bill-1 -f '{{.HostConfig.Memory}}'"] },
{ kind:"manual",
  title:["A contained failure","Lỗi trong giới hạn"],
  terms:["OOM"],
  story:["A lab simulates a leak with a single Node process. Only run it with a hard 64 MiB memory limit and no swap.","Lab mô phỏng rò RAM bằng một tiến trình Node. Chỉ chạy khi có trần cứng 64 MiB và không swap."],
  lab:"c112a",
  steps:[
    ["Read leak.js and the safety check in run.sh.","Đọc leak.js và phép kiểm an toàn trong run.sh."],
    ["Run bash run.sh to start the bounded test.","Chạy bash run.sh để thử trong giới hạn."],
    ["Inspect exit code and OOMKilled on dkp-c112a-leak.","Xem mã thoát và OOMKilled của dkp-c112a-leak."]],
  answer:[
    ["The kernel can kill the only process when it touches too many pages.","Nhân có thể giết tiến trình duy nhất khi nó dùng quá nhiều trang nhớ."],
    ["Allocating without touching pages can hide the issue. A heap error is different from a kernel kill.","Cấp phát mà chưa ghi vào trang nhớ có thể che lỗi. Lỗi heap khác với bị nhân giết."],
    ["Keep the test small and check the limits before starting.","Giữ phép thử nhỏ và kiểm trần trước khi chạy."]],
  hints:[
    ["Read the two byte values.","Đọc hai giá trị byte."],
    ["Inspect State after exit.","Xem State sau khi thoát."]],
  mistakes:[
    ["You remove the cap.","Bạn bỏ trần vì muốn thử nhanh. Thật ra lỗi có thể lan cả máy."],
    ["You use only the code.","Bạn chỉ xem mã vì thấy 137. Thật ra cần kiểm thêm cờ OOM."]],
  hide:true },
{ kind:"manual",
  title:["A CPU budget","Ngân sách CPU"],
  terms:["Compose"],
  story:["A Compose service computes checksums. The team needs half a CPU, 64 MiB of RAM, no swap and a limit of 32 processes.","Dịch vụ Compose tính mã kiểm tra. Nhóm cần nửa CPU, 64 MiB RAM, không swap và tối đa 32 tiến trình."],
  lab:"c112b",
  steps:[
    ["Read compose.yaml.","Đọc compose.yaml."],
    ["Set cpus, mem_limit, memswap_limit and pids_limit for calc.","Đặt cpus, mem_limit, memswap_limit và pids_limit cho calc."],
    ["Apply and inspect HostConfig.","Áp dụng rồi xem HostConfig."]],
  answer:[
    ["NanoCpus counts billionths of a CPU. Equal memory and swap totals leave no swap.","NanoCpus tính theo phần tỉ CPU. Tổng RAM và swap bằng trần RAM thì không còn swap."],
    ["A reservation is soft. A process limit affects fork rather than CPU usage.","Mức dành trước là giới hạn mềm. Trần tiến trình ảnh hưởng fork chứ không giới hạn CPU."],
    ["Check actual values on the target engine.","Kiểm giá trị thực tế trên Engine đích."]],
  hints:[
    ["Use 0.5 for cpus.","Dùng 0.5 cho cpus."],
    ["Read PidsLimit.","Đọc PidsLimit."]],
  mistakes:[
    ["You set swap to zero.","Bạn đặt swap bằng 0 vì muốn tắt. Thật ra Docker coi đó là chưa đặt."],
    ["You use shares.","Bạn dùng shares vì muốn chia CPU. Thật ra trọng số không tạo trần cứng."]],
  hide:true },
{ kind:"incident",
  title:["A victim far from the leak","Nạn nhân ở xa chỗ rò"],
  terms:["OOM"],
  difficulty:"HARD",
  story:["A worker grows without a limit while the database uses its usual amount of memory. The host reports a global OOM and names the database process as the victim. The worker remains alive and the team wants to prevent another outage on the same machine.","Worker phình bộ nhớ không có trần trong khi cơ sở dữ liệu dùng lượng RAM như mọi ngày. Máy báo OOM toàn hệ thống và nêu tên tiến trình cơ sở dữ liệu bị giết. Worker vẫn sống và nhóm muốn tránh sự cố thứ hai trên cùng máy."],
  ask:["Which investigation should the operator start before changing any limits?","Người trực nên điều tra vấn đề nào trước khi thay đổi các hạn mức?"],
  answer:[
    ["The kernel chose a victim under host pressure. The growing worker is a lead.","Nhân chọn nạn nhân khi máy thiếu RAM. Worker đang phình là đầu mối."],
    ["The victim name alone gives no leak source. CPU and login errors do not explain global memory pressure.","Tên nạn nhân chưa cho biết nguồn rò. Lỗi CPU hay đăng nhập không giải thích được thiếu RAM toàn máy."],
    ["Compare memory trends and kernel evidence from the same time.","Đối chiếu xu hướng RAM với bằng chứng của nhân cùng thời điểm."]],
  hints:[
    ["Who grew?","Bên nào phình lên?"],
    ["Who died?","Bên nào chết?"]],
  mistakes:[
    ["You blame the victim.","Bạn đổ cho cơ sở dữ liệu vì thấy tên nó trong log. Thật ra nhân có thể chọn tiến trình khác."],
    ["You raise its cap.","Bạn tăng trần cơ sở dữ liệu vì muốn tránh lỗi. Thật ra máy đang thiếu RAM."]],
  options:[
    ["Worker growth and host headroom","Đà tăng của worker và RAM dự phòng"],
    ["A database query leak","Truy vấn làm rò RAM trong cơ sở dữ liệu"],
    ["A CPU throttle","CPU bị bóp"],
    ["A bad database password","Mật khẩu cơ sở dữ liệu sai"]] },
{ kind:"interview",
  title:["Heap and headroom","Heap và phần dự phòng"],
  terms:["OOM"],
  ask:["How did you size a Node service after an OOM?","Bạn chọn trần cho dịch vụ Node sau một lần OOM thế nào?"],
  answer:[
    ["I measured the worker under normal load and during a large import. Its peak was close to the container limit, so I checked the heap, buffers and native allocations separately. I set a lower old space limit through NODE_OPTIONS and left room for the rest of the process. That caused more frequent garbage collection and slightly slower imports. I replayed the largest batch and watched memory over time to see whether it fell back after each run. Then I checked the total budget against the host.","Em đo worker lúc bình thường và khi nhập lô lớn. Đỉnh sát trần container nên em xem riêng heap, bộ đệm và phần cấp phát của thư viện native. Em đặt giới hạn old space thấp hơn qua NODE_OPTIONS và chừa chỗ cho phần còn lại. Cách này khiến thu gom rác thường xuyên hơn nên nhập chậm chút. Em chạy lại lô lớn nhất và theo dõi RAM có giảm sau mỗi lượt không. Sau đó em so tổng ngân sách với RAM máy chủ."]],
  rubric:[
    ["Measures peaks","Đo đỉnh"],
    ["Reserves space","Chừa RAM"],
    ["Tests under load","Thử có tải"]],
  follow:["Does old space cap the whole process?","Old space có giới hạn cả tiến trình không?"],
  followAnswer:["No. Buffers and native memory also count toward the container limit.","Không. Bộ đệm và bộ nhớ native cũng tính vào trần container."],
  hints:[
    ["Compare two limits.","So hai trần."],
    ["Consider buffers.","Xét bộ đệm."]],
  mistakes:[
    ["You cap heap at the full budget.","Bạn đặt heap bằng trần container vì muốn tận dụng RAM. Thật ra còn bộ đệm."],
    ["You sample once.","Bạn đo một lần vì thấy đủ thấp. Thật ra chưa biết đỉnh tải."]] },
]
