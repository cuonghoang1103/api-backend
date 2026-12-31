import { bai, h, p, loi, bang, chay, link, soDo, mau } from './_chung.mjs';

export const bai73 = bai({
  lead: ["A LabFlow training job stops at step 300. The team saved the adapter, but nobody can tell which cleaned conversations produced it or whether resuming will repeat the last batch. You’ll write a run description, calculate the size of the update and test what it means to resume from a checkpoint.", "Lượt huấn luyện LabFlow dừng ở bước 300. Nhóm đã lưu adapter nhưng không ai biết bộ hội thoại sạch nào tạo ra nó hay chạy tiếp có lặp lại lô cuối không. Bạn sẽ viết hồ sơ lượt chạy, tính kích thước phần cập nhật và kiểm tra thế nào là tiếp tục từ điểm kiểm."],
  noiDung: [
    h("What are we actually saving?",
      "Thực ra ta đang lưu gì?"),
    p("The assistant already knows how to write a sentence. We want it to ask for the missing room before giving a cancellation deadline. Instead of changing every learned weight, low-rank adaptation (LoRA) learns a compact update alongside selected layers while the original weights remain frozen. That update is the adapter the team saved.",
      "Trợ lý đã biết viết câu. Ta muốn nó hỏi phòng còn thiếu trước khi báo hạn huỷ. Thay vì sửa mọi trọng số đã học, cách thích nghi hạng thấp (LoRA) học phần cập nhật nhỏ bên cạnh các tầng được chọn trong khi giữ cố định trọng số gốc. Phần cập nhật ấy chính là adapter nhóm đã lưu."),
    p("Think of a layer that takes 4,096 input numbers and produces 4,096 outputs. A full update would need a matrix with over sixteen million entries. LoRA passes the input through a narrower intermediate representation and expands it again. The width of that intermediate step is the configured rank, an upper bound on the rank of the resulting update.",
      "Hình dung một tầng nhận 4.096 số đầu vào và tạo 4.096 số đầu ra. Cập nhật đầy đủ cần ma trận hơn mười sáu triệu phần tử. LoRA đưa đầu vào qua biểu diễn trung gian hẹp hơn rồi mở rộng trở lại. Bề rộng bước trung gian là hạng cấu hình, tức cận trên cho hạng của phần cập nhật tạo ra."),
    chay(`import numpy as np

def parameters(inputs, outputs, rank):
    return rank * (inputs + outputs)

for rank in (4, 8, 16):
    count = 2 * 32 * parameters(4096, 4096, rank)
    print(rank, count, f"{count * 2 / 2**20:.1f} MiB")

a = np.array([[1, 2]])
b = np.array([[3], [4]])
print("update", (b @ a).tolist())`, `4 2097152 4.0 MiB
8 4194304 8.0 MiB
16 8388608 16.0 MiB
update [[3, 6], [4, 8]]`, 'python'),
    p("The function counts the entries in two matrices, one that narrows the input and another that expands it. The loop applies that count to two projections in each of 32 layers, then converts two bytes per entry to MiB. Rank eight gives eight MiB before file overhead. The final multiplication shows how one intermediate coordinate can still produce a two-by-two update.",
      "Hàm đếm phần tử của hai ma trận, một ma trận thu hẹp đầu vào và một ma trận mở rộng trở lại. Vòng lặp tính cho hai phép chiếu trong mỗi tầng của 32 tầng rồi đổi từ hai byte mỗi phần tử sang MiB. Hạng tám cho tám MiB chưa tính phần phụ của tệp. Phép nhân cuối cho thấy một toạ độ trung gian vẫn tạo được cập nhật hai nhân hai."),
    p("We chose equal dimensions to make the arithmetic easy. In Llama 3 8B, grouped-query attention shares values across query heads, so <code>v_proj</code> maps 4,096 inputs to just 1,024 outputs. That makes the adapter smaller for the same targets and rank. Read the shapes of <code>q_proj</code> and <code>v_proj</code> or call <code>model.print_trainable_parameters()</code> before budgeting memory for gradients and the optimiser.",
      "Ta chọn kích thước bằng nhau để dễ tính. Trong Llama 3 8B, nhiều đầu truy vấn dùng chung giá trị nên <code>v_proj</code> chỉ đưa 4.096 đầu vào thành 1.024 đầu ra. Cùng tầng đích và hạng thì adapter nhỏ hơn. Bạn đọc kích thước <code>q_proj</code> và <code>v_proj</code> hoặc gọi <code>model.print_trainable_parameters()</code> trước khi tính thêm bộ nhớ cho gradient và bộ tối ưu."),
    h("A run description you can hand to someone else",
      "Hồ sơ lượt chạy có thể giao cho người khác"),
    p("The following training setup is for reading only, untested here. PEFT 0.22.0 provides tools for adapting a small set of parameters and TRL 1.21.0 can drive supervised training on conversations. With QLoRA, the frozen base is stored in a quantized representation to reduce memory while the trainable adapter uses its own precision. The linked Deep Learning lesson covers library usage.",
      "Thiết lập huấn luyện sau chỉ để đọc hiểu, chưa chạy ở đây. PEFT 0.22.0 cung cấp công cụ tinh chỉnh một tập nhỏ tham số, TRL 1.21.0 có thể điều khiển huấn luyện có giám sát trên hội thoại. Với QLoRA, model gốc cố định được lưu ở dạng lượng tử hoá để giảm bộ nhớ trong khi adapter học được dùng độ chính xác riêng. Bài Deep Learning bên dưới hướng dẫn cách dùng thư viện."),
    p("Hydra combines configuration pieces and lets a run override selected values. Below is a project-owned YAML description for that workflow, with invented revision labels. The fields are our own contract for the training script. The script must translate them into the parameters supported by the installed libraries.",
      "Hydra ghép các phần cấu hình và cho phép ghi đè giá trị ở từng lượt chạy. Dưới đây là mô tả YAML do dự án tự đặt cho quy trình ấy với nhãn phiên bản giả lập. Các trường là quy ước riêng của script huấn luyện. Script phải chuyển chúng sang tham số mà thư viện đã cài hỗ trợ."),
    mau('yaml', `base: assistant-v1
data: clarified-v2
template: chat-v1
seed: 17
rank: 8
targets: [query, value]
precision: frozen-4bit
checkpoint_every: 100
evaluation: booking-v3`),
    p("The first three entries pin the base, the cleaned examples and the template that turns roles into text. The seed starts the random sequence. Rank and targets describe the adapter, here attached to the projections that form queries and values. Resolve those names against the actual architecture before training, since a target that matches no layer should fail early.",
      "Ba dòng đầu cố định model gốc, ví dụ đã làm sạch và mẫu chuyển vai trò thành văn bản. Seed khởi đầu chuỗi ngẫu nhiên. Hạng và đích mô tả adapter, ở đây gắn vào các phép chiếu tạo truy vấn và giá trị. Đối chiếu tên với kiến trúc thật trước khi huấn luyện vì đích không khớp tầng nào cần báo lỗi sớm."),
    p("The precision entry records the intended four-bit base. The next value asks for a checkpoint every hundred training steps, and the final line names the evaluation suite. Store the resolved configuration after all overrides, along with the exact code revision, environment, tokenizer and data manifest. That is what someone needs to repeat the experiment later.",
      "Dòng độ chính xác ghi ý định dùng model gốc bốn bit. Giá trị tiếp theo yêu cầu lưu điểm kiểm mỗi trăm bước huấn luyện, dòng cuối đặt tên bộ đánh giá. Lưu cấu hình đã ghép sau mọi lần ghi đè cùng bản mã, môi trường, bộ tách token và manifest dữ liệu chính xác. Đó là những thứ người khác cần để lặp lại thí nghiệm."),
    soDo("A[Resolved configuration] --> B[Train adapter]; B --> C[Save checkpoint]; C --> B; B --> D[Evaluate]; D --> E[Register approved package]",
      "A[Cấu hình đã ghép] --> B[Huấn luyện adapter]; B --> C[Lưu điểm kiểm]; C --> B; B --> D[Đánh giá]; D --> E[Đăng ký gói đã duyệt]"),
    h("What belongs in MLflow?",
      "Ghi gì vào MLflow?"),
    p("An MLflow run is a record of one experiment. Log the resolved settings as parameters, the training loss and held-out scores as metrics, and the configuration and adapter as files associated with the run. Training loss measures how poorly the model predicts the approved text. A falling loss can coexist with a decline in useful answers on unfamiliar questions.",
      "Một lượt chạy MLflow là hồ sơ của một thí nghiệm. Ghi thiết lập đã ghép thành tham số, độ mất mát khi học và điểm trên tập giữ riêng thành chỉ số, còn cấu hình và adapter thành tệp đính kèm lượt chạy. Độ mất mát đo mức model dự đoán văn bản đã duyệt kém ra sao. Chỉ số này có thể giảm trong khi câu trả lời hữu ích cho câu mới cũng giảm."),
    bang([["Record", "Hồ sơ"], ["What it answers", "Câu hỏi nó trả lời"]],
      [["Parameters", "Tham số"], ["Which settings produced this run?", "Thiết lập nào tạo lượt chạy?"]],
      [["Metrics", "Chỉ số"], ["Did clarification improve?", "Khả năng hỏi lại có tiến bộ?"]],
      [["Artifacts", "Tệp đi kèm"], ["Which exact package was tested?", "Gói nào đã được kiểm?"]],
      [["Parent run", "Lượt cha"], ["Where did the restart come from?", "Lượt khởi động lại bắt đầu từ đâu?"]]),
    p("To test the record itself, use a temporary SQLite database with MLflow installed. The following script logs a synthetic clarification score and a short progress note, then reads them back. The printed values below come from standard output. MLflow may also display setup messages and a download progress bar.",
      "Để kiểm chính hồ sơ, dùng cơ sở dữ liệu SQLite tạm với MLflow đã cài. Script sau ghi điểm hỏi lại giả lập và ghi chú tiến độ ngắn rồi đọc lại. Các giá trị bên dưới lấy từ đầu ra chuẩn. MLflow có thể hiện thêm thông báo thiết lập và thanh tiến độ tải."),
    chay(`from pathlib import Path
from tempfile import TemporaryDirectory
import mlflow

with TemporaryDirectory() as folder:
    root = Path(folder)
    mlflow.set_tracking_uri("sqlite:///" + str(root / "runs.db"))
    experiment = mlflow.create_experiment(
        "booking-demo", artifact_location=(root / "artifacts").as_uri()
    )
    with mlflow.start_run(experiment_id=experiment) as run:
        mlflow.log_params({"base": "assistant-v1", "rank": 8, "data": "clarified-v2"})
        mlflow.log_metric("clarify", 0.95)
        mlflow.log_text("step: 300", "progress.txt")
    saved = mlflow.get_run(run.info.run_id)
    print(saved.data.params["base"], saved.data.params["rank"])
    print(saved.data.params["data"], saved.data.metrics["clarify"])
    print(mlflow.artifacts.load_text(saved.info.artifact_uri + "/progress.txt"))`, `assistant-v1 8
clarified-v2 0.95
step: 300`, 'python'),
    p("The script puts both the SQLite database and the artifact directory inside the temporary folder. It creates an experiment, starts a run and records the base, rank and data revision alongside the score and progress file. After the run closes, its identifier lets us retrieve those values and read the file. For real training, use durable storage because this folder disappears on exit.",
      "Script đặt cả cơ sở dữ liệu SQLite và thư mục artifact trong thư mục tạm. Nó tạo thí nghiệm, mở lượt chạy rồi ghi model gốc, hạng và bản dữ liệu cùng điểm số và tệp tiến độ. Khi lượt chạy kết thúc, mã định danh giúp ta lấy lại các giá trị và đọc tệp. Với lượt huấn luyện thật, bạn cần kho bền vững vì thư mục này biến mất khi thoát."),
    p("A checkpoint is a saved training state. To resume, store adapter weights, optimiser state, learning-rate schedule, random generator states and the position in the shuffled data. Write a completion marker only after the whole checkpoint is durable. A restart can then select the latest complete state rather than a half-written directory.",
      "Điểm kiểm (checkpoint) là trạng thái huấn luyện được lưu. Để tiếp tục, lưu trọng số adapter, trạng thái bộ tối ưu, lịch tốc độ học, trạng thái các bộ sinh ngẫu nhiên và vị trí trong dữ liệu đã xáo trộn. Chỉ đánh dấu hoàn tất khi toàn bộ điểm kiểm đã lưu bền vững. Khi khởi động lại, máy chọn được trạng thái hoàn chỉnh gần nhất thay vì thư mục ghi dở."),
    p("There is a subtle difference between the step number and the number of examples consumed. A training process can accumulate gradients from several small batches before making a single update. If the machine fails midway through that accumulation, resume from the last completed update unless you also saved the partial gradients. Record the accumulation setting so a colleague can reconstruct what step 300 means.",
      "Số bước và số ví dụ đã đọc có khác biệt dễ bỏ qua. Tiến trình huấn luyện có thể cộng dồn gradient từ vài lô nhỏ trước khi cập nhật một lần. Nếu máy hỏng giữa lúc cộng dồn, hãy chạy tiếp từ lần cập nhật hoàn chỉnh gần nhất trừ khi bạn đã lưu cả gradient dở dang. Ghi thiết lập cộng dồn để đồng nghiệp hiểu bước 300 nghĩa là gì."),
    h("One package or two?",
      "Một gói hay hai?"),
    p("Merging adds the learned update to the base weights for a standalone deployment. Keeping the adapter separate lets several tasks share one base and makes it easier to switch back. If you merge into a different numerical format, evaluate the resulting package again because rounding can change the answer.",
      "Gộp adapter nghĩa là cộng cập nhật đã học vào trọng số gốc để triển khai độc lập. Giữ riêng adapter cho phép nhiều tác vụ dùng chung một model gốc và dễ chuyển về bản trước. Nếu gộp sang định dạng số khác, đánh giá lại gói kết quả vì làm tròn có thể đổi câu trả lời."),
    p("For LabFlow, the release record should connect the adapter to the evaluation of missing-room questions and to a few unchanged tasks such as reading opening hours. That link lets the next operator decide whether an older package is a safe fallback.",
      "Với LabFlow, hồ sơ phát hành cần nối adapter với kết quả kiểm câu thiếu tên phòng và vài tác vụ cũ như đọc giờ mở cửa. Nhờ liên kết đó, người vận hành sau có thể quyết định gói cũ có dùng làm dự phòng an toàn được không."),
    loi("The team saves only the adapter because it can already generate an answer. The next training job starts with a fresh optimiser and sees a different data order. It can continue learning, but its results no longer represent a faithful continuation of the interrupted experiment.",
      "Nhóm chỉ lưu adapter vì thấy đã sinh được câu trả lời. Lượt huấn luyện sau khởi đầu với bộ tối ưu mới và thứ tự dữ liệu khác. Model vẫn học tiếp được nhưng kết quả không còn phản ánh đúng việc tiếp tục thí nghiệm bị ngắt."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Simulate a training counter that adds a random integer from one through nine at each step. Use NumPy’s default generator with seed 17, save after three steps and continue for four more.", "Mô phỏng bộ đếm huấn luyện cộng số nguyên ngẫu nhiên từ một đến chín mỗi bước. Dùng bộ sinh mặc định của NumPy với seed 17, lưu sau ba bước rồi chạy thêm bốn bước."],
    ["Save the counter and generator state in a temporary file. Restore them into a fresh generator and compare the final counter with a run that only resets the seed.", "Lưu bộ đếm và trạng thái bộ sinh vào tệp tạm. Khôi phục chúng vào bộ sinh mới rồi so bộ đếm cuối với lượt chỉ đặt lại seed."],
    ["Write down two other pieces of state a real training job would need. This exercise uses only a counter and simulates no actual model training.", "Ghi thêm hai phần trạng thái mà lượt huấn luyện thật cần. Bài tập chỉ dùng bộ đếm và không mô phỏng việc học của model."],
  ],
  giai: [
    chay(`from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np

def advance(value, rng, steps):
    for _ in range(steps):
        value += int(rng.integers(1, 10))
    return value

with TemporaryDirectory() as folder:
    path = Path(folder) / "step.npz"
    rng = np.random.default_rng(17)
    value = advance(0, rng, 3)
    np.savez(path, value=value, state=str(rng.bit_generator.state["state"]["state"]),
             inc=str(rng.bit_generator.state["state"]["inc"]),
             cached=rng.bit_generator.state["uinteger"],
             pending=rng.bit_generator.state["has_uint32"])
    full = advance(value, rng, 4)
    with np.load(path) as saved:
        other = np.random.default_rng(17)
        state = other.bit_generator.state
        state["state"] = {k: int(saved[k]) for k in ("state", "inc")}
        state["uinteger"] = int(saved["cached"])
        state["has_uint32"] = int(saved["pending"])
        other.bit_generator.state = state
        print("full", full)
        print("resumed", advance(int(saved["value"]), other, 4))
        print("seed only", advance(int(saved["value"]), np.random.default_rng(17), 4))`, `full 36
resumed 36
seed only 34`, 'python'),
    p("The saved values describe the generator used in this lab. The two large integers are stored as decimal strings so they fit safely in the file. The cached integer and its flag matter because a call can consume only part of a generated value. The temporary directory disappears when the block exits.",
      "Các giá trị lưu mô tả bộ sinh dùng trong lab này. Hai số nguyên lớn được lưu dạng chuỗi thập phân để chứa đủ trong tệp. Số nguyên đệm và cờ đi kèm quan trọng vì một lần gọi có thể chỉ dùng một phần giá trị sinh ra. Thư mục tạm biến mất khi ra khỏi khối."),
    p("The restored generator continues at the same point, whereas the reset seed repeats the beginning of the sequence. In a real job I would also restore the optimiser and the next batch position. Identical state still leaves hardware and library differences to check when comparing results.",
      "Bộ sinh khôi phục tiếp tục từ đúng chỗ cũ, còn đặt lại seed sẽ lặp đoạn đầu chuỗi. Trong lượt thật, tôi sẽ khôi phục cả bộ tối ưu và vị trí lô tiếp theo. Trạng thái giống nhau rồi vẫn cần kiểm khác biệt phần cứng và thư viện khi so kết quả."),
  ],
  tuKiem: [
    [["Why keep the base revision with the adapter?", "Vì sao giữ phiên bản model gốc cùng adapter?"], ["The update was learned relative to specific weights. A different base may accept the file yet produce different behaviour.", "Phần cập nhật được học dựa trên bộ trọng số cụ thể. Model gốc khác có thể nhận tệp nhưng cho hành vi khác."]],
    [["What does rank control?", "Hạng kiểm soát điều gì?"], ["It sets the intermediate width of the update. Increasing it adds trainable parameters and changes the capacity of the adapter.", "Nó đặt bề rộng trung gian của phần cập nhật. Tăng hạng làm tăng tham số cần học và thay đổi năng lực adapter."]],
    [["Why record settings after Hydra overrides?", "Vì sao ghi thiết lập sau khi Hydra ghi đè?"], ["The defaults alone cannot tell you which settings actually ran. The resolved version captures the choices used by that experiment.", "Chỉ xem mặc định chưa biết thiết lập nào thật sự chạy. Bản đã ghép ghi lại lựa chọn được dùng trong thí nghiệm ấy."]],
    [["Is a checkpoint suitable for serving?", "Điểm kiểm có dùng để phục vụ được không?"], ["It may contain usable weights and extra training state. Publish the tested serving package with its required base and template after evaluation.", "Nó có thể chứa trọng số dùng được và trạng thái huấn luyện bổ sung. Sau đánh giá, phát hành gói đã kiểm cùng model gốc và mẫu cần thiết."]],
  ],
  phongVan: [
    [["How would you investigate a failed restart?", "Bạn điều tra lượt khởi động lại thất bại thế nào?"], ["“I’d locate the last complete checkpoint and compare its data revision with the resumed run. Then I’d check the next batch and learning rate against an uninterrupted short run.”", "“Em tìm điểm kiểm hoàn chỉnh gần nhất rồi so phiên bản dữ liệu với lượt chạy tiếp. Sau đó em kiểm lô tiếp theo và tốc độ học bằng một lượt ngắn chạy liền mạch.”"]],
    [["When would you merge an adapter?", "Khi nào bạn gộp adapter?"], ["“I’d merge when a single task needs a simple standalone package and the merged version passes evaluation. For several customers sharing a base I’d keep separate adapters and deploy them by revision.”", "“Em gộp khi một tác vụ cần gói độc lập đơn giản và bản gộp vượt đánh giá. Với nhiều khách dùng chung model gốc, em giữ adapter riêng và triển khai theo phiên bản.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-7-4-dpo", "7.4 — Preference tuning: RLHF in brief, DPO in practice", "7.4 — Tinh chỉnh theo sở thích: RLHF tóm tắt, DPO thực hành"),
  lien: [
    ["<a href=\"https://huggingface.co/docs/peft/main/en/package_reference/lora\">PEFT · LoRA</a>", "<a href=\"https://huggingface.co/docs/peft/main/en/package_reference/lora\">PEFT · LoRA</a>"],

    link("deep-learning", "dl-8-3-lora-peft", "8.3 — LoRA and PEFT", "8.3 — LoRA và PEFT"),
    link("deep-learning", "dl-7-3-gradient-accumulation", "7.3 — Gradient accumulation for larger effective batches", "7.3 — Gradient accumulation để mô phỏng batch lớn hơn"),
  ],
});
