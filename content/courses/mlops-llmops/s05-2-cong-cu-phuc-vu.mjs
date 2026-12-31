import { bai, h, p, loi, bang, chay, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The booking application needs a prediction endpoint by Friday. Another team wants to host several models on shared GPUs next quarter. You’ll build the first endpoint and use its behavior to decide when a dedicated serving framework would earn its place.", "Ứng dụng đặt phòng cần điểm cuối dự đoán trước thứ Sáu. Đội khác muốn chạy nhiều model trên GPU dùng chung vào quý sau. Bạn sẽ dựng điểm cuối đầu tiên rồi dựa vào hành vi của nó để quyết định lúc nào cần bộ công cụ phục vụ chuyên dụng."],
  noiDung: [
    h("What is the service responsible for?",
      "Dịch vụ chịu trách nhiệm những gì?"),
    p("A predictor accepts numbers and returns a score. A service has to decide whether a request contains the right numbers, which model should answer it and what the caller sees when the input is invalid. It also has to load the model once and keep enough capacity available for concurrent callers.",
      "Bộ dự đoán nhận số rồi trả điểm. Dịch vụ phải quyết định yêu cầu có chứa đúng các số cần thiết không, model nào trả lời và bên gọi thấy gì khi đầu vào sai. Nó còn phải nạp model một lần và giữ đủ công suất cho nhiều người gọi cùng lúc."),
    p("FastAPI lets you define the HTTP contract in Python and control the code between validation and inference. That makes it a natural fit for a small CPU model with application-specific checks. You still own the deployment, worker count, timeouts and model lifecycle.",
      "FastAPI cho phép bạn định nghĩa quy ước HTTP bằng Python và kiểm soát mã giữa bước xác thực đầu vào và suy luận. Cách này hợp với model CPU nhỏ có nhiều luật riêng của ứng dụng. Bạn vẫn chịu trách nhiệm triển khai, số tiến trình, thời hạn chờ và vòng đời model."),
    p("When three teams each write a different script to ship their predictor, the platform team has to learn three release procedures. BentoML brings the service, model and dependencies together under shared packaging conventions. It joined Modular in February 2026 and retains its Apache 2.0 license.",
      "Khi ba đội mỗi đội tự viết một script đưa model lên máy chủ, đội nền tảng phải học ba quy trình phát hành. BentoML giúp họ dùng chung quy ước đóng gói dịch vụ, model và thư viện. Công cụ này thuộc Modular từ tháng 2/2026 và vẫn dùng giấy phép Apache 2.0."),

    p("Suppose the assistant and the booking model need to share a GPU. NVIDIA Dynamo-Triton, formerly Triton Inference Server, can host multiple models and schedule their work through backends that understand the exported formats. For LabFlow’s seven-column CPU predictor alone, first measure whether the extra server would save enough time to justify running it.",
      "Giả sử trợ lý và model đặt phòng cần dùng chung GPU. NVIDIA Dynamo-Triton, trước đây là Triton Inference Server, có thể chạy nhiều model rồi xếp lịch qua các bộ thực thi hiểu định dạng đã xuất. Nếu chỉ có bộ dự đoán bảy cột trên CPU của LabFlow, bạn đo trước xem thêm máy chủ riêng có tiết kiệm đủ thời gian để đáng vận hành không."),

    p("KServe manages model deployments on Kubernetes through resources that describe what to serve. A platform team can use it to standardize how applications request serving capacity and how deployments scale. A serving runtime still does the actual inference, so a platform choice can coexist with a runtime such as Triton.",
      "KServe quản lý triển khai model trên Kubernetes thông qua tài nguyên mô tả thứ cần phục vụ. Đội nền tảng có thể chuẩn hoá cách ứng dụng yêu cầu công suất và cách các bản triển khai co giãn. Bộ thực thi vẫn đảm nhiệm suy luận, nên lựa chọn nền tảng có thể đi cùng bộ thực thi như Triton."),
    bang([["Need", "Nhu cầu"], ["Starting point", "Nơi bắt đầu"], ["Question to test", "Câu hỏi cần thử"]],
      [["Custom booking rules", "Luật đặt phòng riêng"], ["FastAPI", "FastAPI"], ["Can we validate every field?", "Kiểm được mọi trường không?"]],
      [["Repeatable packaging", "Đóng gói lặp lại"], ["BentoML", "BentoML"], ["Can another team reproduce the release?", "Đội khác dựng lại được bản ấy không?"]],
      [["Shared accelerators", "Dùng chung GPU"], ["Triton", "Triton"], ["Can we keep devices busy within the deadline?", "Giữ thiết bị bận mà vẫn kịp hạn không?"]],
      [["Managed deployments", "Quản lý triển khai"], ["KServe", "KServe"], ["Can the platform control rollout and scaling?", "Nền tảng điều khiển phát hành và co giãn được không?"]]),
    h("How much waiting buys useful work?",
      "Chờ bao lâu thì gom được việc?"),
    p("Dynamic batching collects compatible requests arriving close together and executes them as a group. A GPU may process a batch much more efficiently than many tiny calls. The first caller pays for the wait while other requests arrive, so a scheduler needs a maximum delay as well as a batch size.",
      "Gom lô động (dynamic batching) tập hợp yêu cầu tương thích tới gần nhau rồi chạy chung. GPU có thể xử lý một lô hiệu quả hơn nhiều lần gọi nhỏ. Người gọi đầu tiên phải chờ các yêu cầu khác tới, nên bộ lập lịch cần giới hạn thời gian chờ bên cạnh kích thước lô."),
    soDo("A[Validate requests] --> B[Wait briefly] --> C[Run compatible rows together] --> D[Split results] --> E[Reply to each caller]", "A[Kiểm yêu cầu] --> B[Chờ ngắn] --> C[Chạy chung hàng tương thích] --> D[Tách kết quả] --> E[Trả từng người gọi]"),
    p("Imagine four requests arriving one millisecond apart. Waiting three milliseconds could combine them in one call, while waiting for a fifth would hurt the first caller if the next request arrived a second later. Measure the distribution of arrival times and compare the resulting latency with the service deadline.",
      "Giả sử bốn yêu cầu tới cách nhau một mili giây. Chờ ba mili giây có thể gom cả bốn vào một lần gọi, còn đợi yêu cầu thứ năm sẽ làm người đầu tiên chậm nếu một giây sau mới có khách. Bạn đo phân bố thời gian giữa các lượt tới rồi so độ trễ thu được với hạn dịch vụ."),
    p("BentoML also supports adaptive batching, disabled by default until you opt in with @bentoml.api(batchable=True). Ray Serve offers @serve.batch for the same problem. These examples are for reading only and have not been run.",
      "BentoML cũng gom lô thích ứng, mặc định tắt cho tới khi bạn bật bằng @bentoml.api(batchable=True). Ray Serve có @serve.batch để giải quyết cùng vấn đề. Đây là phần đọc hiểu, chưa chạy."),
    p("For a small logistic model, converting each request into a table may take longer than the calculation itself. A batching queue can add complexity without improving the experience. Start with one request per call and measure the cost before adding a scheduler.",
      "Với model logistic nhỏ, đổi từng yêu cầu thành bảng có thể lâu hơn phép tính. Hàng đợi gom lô có thể làm hệ thống phức tạp mà người dùng chẳng thấy nhanh hơn. Bạn bắt đầu với mỗi lần gọi một yêu cầu rồi đo chi phí trước khi thêm bộ lập lịch."),
    h("A contract that catches the wrong input",
      "Quy ước bắt được đầu vào sai"),
    p("The model expects a weekday from one to seven and a reminder flag of zero or one. The input schema names each field and constrains its type and range. A request containing the outcome column should fail because the service cannot know the future when it makes the prediction.",
      "Model cần thứ trong tuần từ một tới bảy và cờ đã nhắc bằng không hoặc một. Lược đồ đầu vào (schema) đặt tên từng trường rồi giới hạn kiểu và miền giá trị. Yêu cầu chứa cột kết quả cần bị từ chối vì dịch vụ chưa thể biết tương lai khi dự đoán."),
    p("A caller also needs to know what a successful response means. In this example score is the estimated probability of absence, and version identifies the deployed predictor. If the product team changes the reminder threshold, it can apply the new policy outside the endpoint while keeping a record of both the prediction and the decision.",
      "Bên gọi còn cần biết phản hồi thành công có ý nghĩa gì. Trong ví dụ này score là xác suất vắng ước lượng, version xác định bộ dự đoán đang chạy. Nếu đội sản phẩm đổi ngưỡng nhắc lịch, họ có thể áp chính sách mới bên ngoài điểm cuối rồi lưu cả dự đoán và quyết định."),
    p("A production request should carry a deadline through the feature lookup and the model call. If the caller has already given up, continuing to schedule new work wastes capacity that could serve another booking. A bounded queue with a clear overload response lets the caller decide whether to retry or skip the optional prediction.",
      "Yêu cầu trên production cần mang theo thời hạn qua bước lấy đặc trưng và gọi model. Nếu bên gọi đã bỏ cuộc thì tiếp tục xếp thêm việc chỉ làm phí công suất có thể phục vụ lượt khác. Hàng đợi có giới hạn cùng phản hồi quá tải rõ ràng giúp bên gọi quyết định thử lại hay bỏ qua dự đoán tuỳ chọn."),
    loi("An engineer trains the model inside the route to keep the example self-contained. Each request now pays for training and may receive a different version if the source data changes. Load once at startup and use an approved artifact in the deployed service.",
      "Kỹ sư huấn luyện model ngay trong hàm xử lý để ví dụ tự chạy được. Mỗi yêu cầu giờ mất thêm thời gian huấn luyện và có thể nhận bản khác khi dữ liệu nguồn thay đổi. Bạn nạp một lần lúc khởi động rồi dùng bản đã duyệt khi triển khai."),
    p("The testing pattern in <a href=\"/courses/fastapi/learn?lessonSlug=fa-9-1-testclient\">9.1 — TestClient basics</a> lets you exercise HTTP behavior inside the Python process. Here we use it to test an accepted booking and two invalid ones. The other serving platforms and GPU scheduling are reading material here and have not been run.",
      "Cách kiểm ở <a href=\"/courses/fastapi/learn?lessonSlug=fa-9-1-testclient\">9.1 — TestClient căn bản</a> cho phép thử hành vi HTTP trong tiến trình Python. Ở đây ta thử một lượt hợp lệ và hai lượt sai. Các nền tảng phục vụ khác và lập lịch GPU là phần đọc hiểu, chưa chạy."),
    p("Older tutorials may suggest TorchServe or Hugging Face TGI. Their repositories were archived on August 7, 2025 and March 21, 2026 respectively, so for new language model work consider TGI’s recommended alternatives vLLM, SGLang, llama.cpp or MLX. Read the Business Source License terms before using Seldon Core in production.",
      "Bài cũ có thể nhắc TorchServe hoặc Hugging Face TGI. Hai kho lần lượt được đưa vào lưu trữ ngày 07/08/2025 và 21/03/2026, nên khi làm model ngôn ngữ mới bạn xem các lựa chọn TGI khuyên dùng như vLLM, SGLang, llama.cpp hoặc MLX. Với Seldon Core, bạn đọc điều khoản Business Source License trước khi chạy production."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use lab.py from <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">lesson 4.1</a> and <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">the dataset from lesson 0.1</a> with FastAPI, Pydantic and httpx2 for recent Starlette versions. Save the solution as service.py and run python service.py.", "Dùng lab.py từ <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-4-1-registry\">bài 4.1</a> cùng <a href=\"/courses/mlops-llmops/learn?lessonSlug=mlops-0-1-cai-dat\">bộ dữ liệu ở bài 0.1</a> trong môi trường có FastAPI, Pydantic và httpx2 nếu dùng Starlette mới. Lưu lời giải thành service.py rồi chạy python service.py."],
    ["Predict the status of the valid booking, a weekday of zero and an unexpected no_show field. Check whether the two invalid requests can reach the predictor.", "Đoán mã phản hồi cho lượt hợp lệ, thứ trong tuần bằng không và trường no_show thừa. Kiểm xem hai yêu cầu sai có tới được bộ dự đoán không."],
    ["Change the input to a booking with lead_hours equal to 721 and repeat the test. Decide whether this is an input contract failure or evidence of poor model quality.", "Đổi đầu vào sang lượt đặt có lead_hours bằng 721 rồi thử lại. Xác định đây là lỗi quy ước đầu vào hay bằng chứng model có chất lượng kém."],
  ],
  giai: [
    chay(`from contextlib import asynccontextmanager
import pandas as pd
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict, Field
from lab import fit, sep, features

class Booking(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    lead_hours: int = Field(ge=1, le=720)
    start_hour: int = Field(ge=0, le=23)
    weekday: int = Field(ge=1, le=7)
    minutes: int = Field(gt=0)
    reminded: int = Field(ge=0, le=1)
    past_bookings: int = Field(ge=0)
    past_no_show_rate: float = Field(ge=0, le=1)

@asynccontextmanager
async def lifespan(app):
    app.state.model = fit()[0]
    yield

app = FastAPI(lifespan=lifespan)

@app.post("/predict")
def predict(booking: Booking):
    row = pd.DataFrame([booking.model_dump()], columns=features)
    score = app.state.model.predict_proba(row)[0, 1]
    return {"version": 1, "score": float(score)}

with TestClient(app) as client:
    row = sep[features].to_dict("records")[0]
    response = client.post("/predict", json=row)
    result = response.json()
    print(response.status_code, result["version"], f'{result["score"]:.4f}')
    for bad in [dict(row, weekday=0), dict(row, no_show=1)]:
        print(client.post("/predict", json=bad).status_code)`,
      `200 1 0.1847
422
422`, 'python'),
    p("Booking uses strict types and forbids unexpected fields. The bounds describe the allowed calendar values, the booking window and the historical counts and rates. They catch many mistakes, although a separate business rule would be needed to check that a zero count always has a zero historical rate.",
      "Booking dùng kiểu nghiêm ngặt và cấm trường thừa. Các giới hạn mô tả giá trị lịch, khoảng đặt trước và số lượt cùng tỷ lệ trong lịch sử. Chúng bắt được nhiều lỗi, dù vẫn cần luật riêng để kiểm khi số lượt bằng không thì tỷ lệ lịch sử cũng phải bằng không."),
    p("The lifespan function fits the model once before yield hands control to the application. The route then builds a table in feature order and returns the probability for class one with the version number. FastAPI runs this def route in a thread pool, whereas putting the same CPU work directly inside async def would block the event loop and could delay even the health check.",
      "Hàm lifespan huấn luyện một lần trước khi yield trao quyền điều khiển cho ứng dụng. Tuyến xử lý dựng bảng đúng thứ tự đặc trưng rồi trả xác suất lớp một cùng số phiên bản. FastAPI chạy tuyến def này trong nhóm luồng riêng, còn đặt nguyên phép tính nặng CPU vào async def sẽ chặn vòng lặp sự kiện và có thể làm chậm cả điểm kiểm sức khoẻ."),

    p("Entering TestClient starts the application, so the first September row reaches a ready model and returns HTTP 200 with the same score as in lesson 5.1. The loop then sends a weekday of zero and an extra outcome field, both rejected with 422 before inference. Starlette 1.11.2 warned about the older httpx integration in the lab, but the results remain valid and recent versions recommend httpx2.",
      "Khi vào khối TestClient, ứng dụng khởi động nên dòng đầu tháng 9 gặp model đã sẵn sàng và nhận HTTP 200 với điểm như bài 5.1. Vòng lặp gửi tiếp thứ bằng không và trường kết quả thừa, cả hai đều bị từ chối với mã 422 trước khi suy luận. Trong lab, Starlette 1.11.2 cảnh báo về cách dùng httpx cũ nhưng kết quả vẫn dùng được, còn với bản mới bạn nên dùng httpx2."),

  ],
  tuKiem: [
    [["Why specify column order after validating named fields?", "Sao phải chỉ rõ thứ tự cột sau khi kiểm trường có tên?"], ["The model consumes features in the order used during training. A table built from a fixed list preserves that order even if a client sends fields in another sequence.", "Model dùng đặc trưng theo thứ tự khi huấn luyện. Dựng bảng từ danh sách cố định giữ đúng thứ tự dù bên gọi gửi trường theo cách khác."]],
    [["Does TestClient measure production latency?", "TestClient đo độ trễ production được không?"], ["It calls the application in process and omits the real network and deployment path. Use it for behavior checks and measure performance separately under representative traffic.", "Nó gọi ứng dụng trong tiến trình và bỏ qua mạng thật cùng đường triển khai. Bạn dùng nó kiểm hành vi rồi đo hiệu năng riêng với lưu lượng đại diện."]],
    [["Can KServe and Triton work together?", "KServe và Triton có dùng chung được không?"], ["They address different parts of deployment. KServe can manage a serving workload whose runtime is responsible for executing a compatible model through Triton.", "Chúng đảm nhiệm các phần khác nhau khi triển khai. KServe có thể quản lý dịch vụ mà bộ thực thi dùng Triton chạy model tương thích."]],
    [["When can dynamic batching hurt users?", "Khi nào gom lô động làm người dùng chờ lâu?"], ["The first request may wait for companions that arrive too late. Set a maximum wait and measure the entire request time under both light and heavy traffic.", "Yêu cầu đầu có thể đợi những yêu cầu khác tới quá muộn. Bạn đặt thời gian chờ tối đa rồi đo cả yêu cầu lúc vắng lẫn lúc đông."]],
  ],
  phongVan: [
    [["Which tool would you pick for LabFlow today?", "Hôm nay bạn chọn công cụ nào cho LabFlow?"], ["“I’d start with FastAPI because we have one CPU model and several business checks. I’d keep the input contract independent of the runtime so we can change the serving layer once measurements justify it.”", "“Em bắt đầu với FastAPI vì chỉ có một model CPU và nhiều luật nghiệp vụ. Em giữ quy ước đầu vào độc lập với bộ thực thi để khi số đo cho thấy cần đổi thì có thể thay lớp phục vụ.”"]],
    [["How would you move to GPU serving?", "Bạn chuyển sang phục vụ GPU thế nào?"], ["“I’d replay representative requests against a supported backend and compare latency, throughput and memory at several batch sizes. I’d also test what happens to the first request when traffic is sparse.”", "“Em phát lại yêu cầu đại diện trên bộ thực thi được hỗ trợ rồi so độ trễ, lượng việc và bộ nhớ ở vài kích thước lô. Em còn thử xem yêu cầu đầu tiên phải chờ bao lâu khi ít khách.”"]],
  ],
  tiep: link("mlops-llmops", "mlops-5-3-kserve-autoscale", "5.3 — KServe on Kubernetes: InferenceService, autoscaling and scale-to-zero", "5.3 — KServe trên Kubernetes: InferenceService, tự co giãn và co về 0"),
  lien: [link("fastapi", "fa-9-1-testclient", "9.1 — TestClient basics", "9.1 — TestClient căn bản"), link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có")],
});
