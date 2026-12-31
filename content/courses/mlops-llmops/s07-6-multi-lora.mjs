import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export const bai76 = bai({
  lead: ["LabFlow has one assistant for booking visitors and another for staff who handle support tickets. Both use the same language model and a different learned update. The team wants to share a GPU without letting visitors receive staff replies. You’ll design the routing and retirement rules for those updates.", "LabFlow có một trợ lý cho khách đặt phòng và một trợ lý cho nhân viên xử lý phiếu hỗ trợ. Cả hai dùng cùng model ngôn ngữ nhưng có phần cập nhật đã học khác nhau. Nhóm muốn dùng chung GPU mà không để khách nhận câu trả lời dành cho nhân viên. Bạn sẽ thiết kế quy tắc định tuyến và gỡ các bản cập nhật ấy."],
  noiDung: [
    h("One base, two different decisions",
      "Một model gốc, hai quyết định khác nhau"),
    p("A LoRA adapter is the small set of learned parameters attached to selected layers of a frozen base model. The booking adapter learned to ask for missing fields. The support adapter learned to produce a summary for staff. Loading two complete merged models would duplicate the shared weights in a straightforward deployment.",
      "Adapter LoRA là tập nhỏ tham số đã học gắn vào các tầng được chọn của model gốc cố định. Adapter đặt phòng học cách hỏi trường còn thiếu. Adapter hỗ trợ học cách tóm tắt cho nhân viên. Nếu triển khai đơn giản bằng cách nạp hai model đã gộp hoàn chỉnh thì bộ trọng số chung sẽ bị nhân đôi."),
    p("Multi-LoRA serving keeps the base available once and selects an adapter for each request. In a mixed batch the engine can perform the common operation on several inputs while still applying the right update to each result. The implementation must carry that selection through every decoding step, including when the batch changes.",
      "Phục vụ nhiều adapter (Multi-LoRA) giữ một bản model gốc và chọn adapter cho từng lời gọi. Trong một lô hỗn hợp, engine có thể làm phép tính chung cho nhiều đầu vào rồi áp đúng cập nhật cho từng kết quả. Hệ thống phải giữ lựa chọn ấy qua mọi bước giải mã, kể cả khi thành phần lô thay đổi."),
    p("The following toy example uses two-dimensional vectors to make the effect visible. The base is an identity matrix, which copies the input. Both adapters use a rank-one update, meaning the first multiplication reduces the input to one intermediate number. The second multiplication sends it to a different output coordinate for each task.",
      "Ví dụ nhỏ sau dùng vector hai chiều để thấy tác động. Model gốc là ma trận đơn vị, tức sao chép đầu vào. Hai adapter đều cập nhật hạng một, nghĩa là phép nhân đầu rút đầu vào thành một số trung gian. Phép nhân thứ hai đưa số đó tới toạ độ đầu ra khác nhau cho mỗi tác vụ."),
    chay(`import numpy as np

base = np.array([[1, 0], [0, 1]])
x = np.array([2, 3])
adapters = {"booking": np.array([[1], [0]]),
            "support": np.array([[0], [1]])}
shared = base @ x
for task, b in adapters.items():
    a = np.array([[1, -1]])
    print(task, (shared + b @ (a @ x)).tolist())
print("base", (base @ x).tolist())`, `booking [1, 3]
support [2, 2]
base [2, 3]`, 'python'),
    p("The input is two and three. Matrix A subtracts three from two, giving minus one. Matrix B directs that change to the first coordinate for booking and the second for support. The final print confirms that the common base still produces the original pair. This is a calculation with synthetic values and no model inference.",
      "Đầu vào là hai và ba. Ma trận A lấy hai trừ ba được âm một. Ma trận B đưa thay đổi ấy vào toạ độ đầu cho đặt phòng và toạ độ thứ hai cho hỗ trợ. Lệnh in cuối xác nhận model gốc chung vẫn tạo cặp ban đầu. Đây là phép tính với số giả lập, không chạy suy luận model."),
    h("Who selects the adapter?",
      "Ai chọn adapter?"),
    p("A customer may need a different style or terminology from another customer. A task within that customer may also require a different adapter. Let an authenticated service translate the customer and task into an approved package. A visitor who types the name of a staff adapter into a message has supplied text, not authorisation.",
      "Một khách hàng có thể cần văn phong hoặc thuật ngữ khác khách hàng khác. Từng tác vụ của cùng khách hàng cũng có thể cần adapter riêng. Để dịch vụ đã xác thực ánh xạ khách hàng và tác vụ sang gói đã duyệt. Khách gõ tên adapter nhân viên vào tin nhắn chỉ mới cung cấp văn bản chứ chưa được cấp quyền."),
    soDo("A[Authenticated task] --> B[Resolve approved revision]; B --> C[Pin for request]; C --> D[Shared base and selected update]; D --> E[Release reference]",
      "A[Tác vụ đã xác thực] --> B[Tra bản đã duyệt]; B --> C[Ghim cho lời gọi]; C --> D[Model gốc và cập nhật đã chọn]; D --> E[Trả tham chiếu]"),
    p("The model registry is a catalogue of approved packages and their history. Give each adapter a permanent revision and store the exact base revision it expects. A friendly alias such as current can point to a newer revision later. Resolve it once when the request starts and retain the resolved identifier until the last token has been sent.",
      "Registry model là danh mục các gói đã duyệt và lịch sử của chúng. Cấp cho mỗi adapter phiên bản cố định rồi lưu đúng phiên bản gốc mà nó cần. Tên tiện dùng như current có thể trỏ tới bản mới hơn sau này. Tra tên đó một lần khi lời gọi bắt đầu rồi giữ mã đã tra đến khi gửi token cuối."),
    bang([["Registry field", "Trường registry"], ["Synthetic value", "Giá trị giả lập"], ["Purpose", "Mục đích"]],
      [["Base revision", "Bản gốc"], "base1", ["Check compatibility", "Kiểm tương thích"]],
      [["Adapter revision", "Bản adapter"], "ask2", ["Identify the update", "Xác định phần cập nhật"]],
      [["Task", "Tác vụ"], "booking", ["Restrict selection", "Giới hạn lựa chọn"]],
      [["Evaluation", "Đánh giá"], "booking-v3", ["Find release evidence", "Tìm bằng chứng phát hành"]]),
    p("Record the tokenizer, chat template, target layer names and rank as well. Two base models can have matrices of the same shape while assigning different meanings to their coordinates. A successful file load proves little about the quality of the resulting answers. Test the exact pair under the expected prompt format.",
      "Ghi thêm bộ tách token, mẫu hội thoại, tên tầng đích và hạng. Hai model gốc có thể có ma trận cùng kích thước nhưng gán ý nghĩa khác nhau cho các toạ độ. Nạp tệp thành công chưa nói được nhiều về chất lượng câu trả lời. Kiểm đúng cặp với định dạng prompt dự kiến."),
    p("A new base revision makes this distinction especially important. Suppose the platform team replaces base1 with base2 to improve Vietnamese output. The booking adapter still points to base1, so a single change to the shared model could silently affect every customer. Build a compatibility list for base2, evaluate each adapter on its own tasks and move the approved pairs one at a time. Keep the old base available while the remaining pairs still depend on it.",
      "Phiên bản gốc mới khiến phân biệt này đặc biệt quan trọng. Giả sử đội nền tảng thay base1 bằng base2 để cải thiện tiếng Việt. Adapter đặt phòng vẫn trỏ tới base1 nên chỉ một lần đổi model chung có thể âm thầm ảnh hưởng mọi khách hàng. Lập danh sách tương thích cho base2, đánh giá từng adapter trên tác vụ riêng rồi chuyển từng cặp đã duyệt. Giữ model cũ sẵn dùng khi các cặp còn lại vẫn phụ thuộc nó."),
    h("Loading and retiring an update",
      "Nạp và gỡ một bản cập nhật"),
    p("The following vLLM 0.36.0 command is for reading only, untested. It starts a server with one approved adapter already declared. Substitute the exact base revision and check that the directory contains the adapter evaluated with that base.",
      "Lệnh vLLM 0.36.0 dưới đây chỉ để đọc hiểu, chưa chạy. Nó khởi động máy chủ với một adapter đã duyệt được khai báo trước. Bạn thay đúng phiên bản model gốc rồi kiểm thư mục có chứa adapter đã đánh giá cùng bản ấy."),
    mau('bash', `vllm serve <model-gốc> --enable-lora \\
  --lora-modules labflow-v3=/adapters/labflow-v3 \\
  --max-loras 2 --max-cpu-loras 8 --max-lora-rank 16`),
    p("The first line enables LoRA for the base. The second maps the name labflow-v3 to its directory, so the gateway can select it through the request’s <code>model</code> field. The last line allows two adapters in a batch and eight in CPU memory. Set <code>--max-lora-rank</code> at least as high as the largest adapter rank. Reserving much more than needed wastes memory.",
      "Dòng đầu bật LoRA cho model gốc. Dòng hai nối tên labflow-v3 với thư mục để gateway chọn qua trường <code>model</code> của lời gọi. Dòng cuối cho phép hai adapter trong một lô và tám trong bộ nhớ CPU. Đặt <code>--max-lora-rank</code> ít nhất bằng hạng lớn nhất của các adapter. Đặt dư quá nhiều sẽ phí bộ nhớ."),
    p("Runtime loading requires <code>VLLM_ALLOW_RUNTIME_LORA_UPDATING=True</code>. The documentation warns against enabling it in production except in a fully trusted, isolated environment. For LabFlow, declare the adapter at startup and replace workers one at a time. Route new requests only after the replacement passes a test question, and let the old worker finish its streams before retiring it.",
      "Muốn nạp lúc chạy phải bật <code>VLLM_ALLOW_RUNTIME_LORA_UPDATING=True</code>. Tài liệu cảnh báo tránh bật trên production trừ môi trường cô lập và tin cậy hoàn toàn. Với LabFlow, bạn khai báo adapter lúc khởi động rồi thay từng tiến trình. Chỉ chuyển lượt mới khi bản thay thế trả lời đúng câu thử, còn tiến trình cũ gửi xong các luồng mới được gỡ."),
    p("Now consider a failed load on one worker. If the router sends every request to that worker as soon as the registry changes, some visitors receive errors while others succeed. Wait for each worker to report the loaded revision and pass the same short check. Route only to ready workers, and hold the switch if the ready group cannot handle the expected load.",
      "Giờ xét trường hợp một tiến trình nạp thất bại. Nếu bộ định tuyến gửi yêu cầu tới tiến trình đó ngay khi registry đổi, một số khách gặp lỗi trong khi những người khác vẫn thành công. Đợi từng tiến trình báo phiên bản đã nạp và qua cùng phép kiểm ngắn. Chỉ gửi tới tiến trình sẵn sàng, hoãn chuyển nếu nhóm sẵn sàng chưa đủ sức chịu tải dự kiến."),
    p("A useful incident record includes the selected base, adapter and worker for each request. That lets you tell whether a wrong answer followed a particular adapter revision or appeared only on one machine with a stale deployment.",
      "Bản ghi sự cố hữu ích cần có model gốc, adapter và tiến trình đã chọn cho từng lời gọi. Nhờ vậy bạn biết câu trả lời sai đi theo phiên bản adapter nào hay chỉ xuất hiện trên một máy đang chạy bản cũ."),
    p("Suppose the team has only one GPU and cannot keep both revisions loaded during the switch. In that case, stop admitting new work, let the active requests finish and replace the worker during a quiet period. A brief planned pause gives the operator time to verify the replacement without interrupting a visitor halfway through a booking question.",
      "Giả sử nhóm chỉ có một GPU và không thể giữ cả hai bản trong bộ nhớ lúc chuyển. Bạn ngừng nhận việc mới, đợi các lượt đang chạy xong rồi thay tiến trình vào giờ vắng. Một quãng dừng ngắn có kế hoạch cho người vận hành thời gian kiểm bản thay thế mà không ngắt ngang câu hỏi đặt phòng của khách."),
    loi("The team keys its response cache only by the question because all tasks share the same base. A support summary can then appear in the visitor interface. Include access scope, task and resolved adapter revision in the cache decision, and keep private support material out of shared entries.",
      "Nhóm chỉ lấy câu hỏi làm khoá bộ đệm câu trả lời vì mọi tác vụ dùng chung model gốc. Bản tóm tắt hỗ trợ có thể hiện trong giao diện khách. Đưa phạm vi truy cập, tác vụ và phiên bản adapter đã tra vào quyết định dùng đệm, đồng thời giữ nội dung hỗ trợ riêng tư khỏi mục dùng chung."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Simulate two synthetic customers A and B using base1. Give A the booking revision ask2 and B the support revision help1. Reject a request from A that tries to use help1.", "Mô phỏng hai khách hàng giả lập A và B dùng base1. Gán A bản đặt phòng ask2 và B bản hỗ trợ help1. Từ chối lời gọi của A muốn dùng help1."],
    ["Start a valid request from A, then change the approved revision to ask3. Test admission for both revisions and try retiring ask2 before and after the original request finishes.", "Bắt đầu lượt hợp lệ của A rồi đổi bản được duyệt thành ask3. Thử nhận cả hai bản rồi thử gỡ ask2 trước và sau khi lượt gốc kết thúc."],
    ["Add a check that prevents unloading an adapter still selected by any route. Explain what would need to be atomic in a concurrent server.", "Thêm phép kiểm ngăn gỡ adapter vẫn được tuyến nào đó chọn. Giải thích thao tác nào cần thực hiện liền khối trên máy chủ xử lý đồng thời."],
  ],
  giai: [
    chay(`approved = {"A": ("base1", "ask2"), "B": ("base1", "help1")}
active = {}
def admit(customer, version):
    pair = approved.get(customer)
    if pair != ("base1", version):
        return "reject"
    active[version] = active.get(version, 0) + 1
    return "admit"

def unload(version):
    if active.get(version, 0):
        return "busy"
    if any(pair[1] == version for pair in approved.values()):
        return "routed"
    return "unload"

print(admit("A", "help1"))
print(admit("A", "ask2"))
approved["A"] = ("base1", "ask3")
print(admit("A", "ask2"))
print(admit("A", "ask3"))
print(unload("ask2"))
active["ask2"] -= 1
print(unload("ask2"))
print(unload("ask3"))`, `reject
admit
reject
admit
busy
unload
busy`, 'python'),
    p("The approved dictionary represents the routing table. The admission function checks the full pair and increments its active count. The unload function checks both active references and current routes. Its return value describes a decision in this simulation, without modifying any actual engine.",
      "Từ điển approved biểu diễn bảng định tuyến. Hàm nhận lượt kiểm cả cặp rồi tăng số tham chiếu hoạt động. Hàm gỡ kiểm cả tham chiếu đang dùng lẫn tuyến hiện hành. Giá trị trả về mô tả quyết định trong mô phỏng, không sửa engine thật."),
    p("The old version becomes eligible for removal only after its last request ends. The new version still has a route and an active request. In a concurrent implementation, resolving the route and acquiring a reference must happen together with respect to retirement, otherwise an unload can slip between them.",
      "Bản cũ chỉ đủ điều kiện gỡ sau khi lời gọi cuối kết thúc. Bản mới vẫn có tuyến và lời gọi đang chạy. Khi triển khai đồng thời, tra tuyến và lấy tham chiếu phải diễn ra liền khối so với thao tác gỡ, nếu không thao tác gỡ có thể chen vào giữa."),
  ],
  tuKiem: [
    [["Why pin the adapter for the whole request?", "Vì sao ghim adapter suốt lời gọi?"], ["The routing alias can change while a reply is being generated. Pinning keeps every token on the same approved version.", "Tên trỏ có thể đổi khi câu trả lời đang được sinh. Ghim bản giúp mọi token dùng cùng phiên bản đã duyệt."]],
    [["Why check the base even when shapes match?", "Vì sao kiểm model gốc dù kích thước khớp?"], ["The learned update depends on the particular base weights. Matching dimensions alone cannot guarantee the same behaviour.", "Cập nhật đã học phụ thuộc bộ trọng số gốc cụ thể. Kích thước khớp chưa đảm bảo hành vi giống nhau."]],
    [["When can an adapter be unloaded?", "Khi nào gỡ được adapter?"], ["No current route should select it and all active requests must have released it. Coordinate those checks with new admissions.", "Không tuyến hiện hành nào được chọn nó và mọi lời gọi đang chạy phải đã trả tham chiếu. Phối hợp các phép kiểm ấy với việc nhận lượt mới."]],
    [["Why measure cold adapter latency?", "Vì sao đo độ trễ khi adapter chưa nạp?"], ["A rare task may trigger a transfer before generation begins. A warm-only measurement would miss that delay.", "Tác vụ hiếm có thể cần chuyển dữ liệu trước khi sinh chữ. Chỉ đo khi đã nạp sẽ bỏ sót quãng chờ đó."]],
  ],
  phongVan: [
    [["How would you isolate two customers on one engine?", "Bạn tách hai khách hàng trên cùng engine thế nào?"], ["“I’d resolve the adapter from authenticated customer and task information. I’d test cross-customer requests and cache hits explicitly, because selecting the right weights alone does not enforce access to booking data.”", "“Em tra adapter từ thông tin khách hàng và tác vụ đã xác thực. Em thử riêng lời gọi chéo khách hàng và lượt dùng lại bộ đệm vì chỉ chọn đúng trọng số chưa kiểm soát được quyền đọc dữ liệu đặt phòng.”"]],
    [["How would you roll back a bad adapter?", "Bạn quay lui adapter lỗi thế nào?"], ["“I’d restore the previous approved route after checking that the matching base is available. I’d stop new admissions to the bad revision, handle its existing streams according to the incident policy and verify a known booking case.”", "“Em khôi phục tuyến đã duyệt trước đó sau khi kiểm model gốc tương ứng còn sẵn. Em dừng nhận lượt mới vào bản lỗi, xử lý luồng đang chạy theo quy định sự cố rồi kiểm lại một tình huống đặt phòng đã biết.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-8-1-loai-drift", "8.1 — Kinds of drift: data drift, concept drift, label shift", "8.1 — Các kiểu trôi dạt: data drift, concept drift, label shift"),
  lien: [
    ["<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/features/lora.md\">vLLM · LoRA</a>", "<a href=\"https://github.com/vllm-project/vllm/blob/main/docs/features/lora.md\">vLLM · LoRA</a>"],

    link("deep-learning", "dl-8-3-lora-peft", "8.3 — LoRA and PEFT", "8.3 — LoRA và PEFT"),
    link("llm-apps", "llm-7-2-phong-thu", "7.2 — Defenses: separation, least privilege, output checks", "7.2 — Phòng thủ: tách biệt, quyền tối thiểu, kiểm output"),
  ],
});
