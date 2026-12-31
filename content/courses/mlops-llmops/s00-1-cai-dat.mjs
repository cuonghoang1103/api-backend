import { bai, h, p, loi, soDo, chay, link, mau } from './_chung.mjs';

export default bai({
  lead: ["A colleague sends you a model that looks promising. You run it twice and get two different reports, and nobody can tell you which bookings went into either one. By the end of this lab you will have a repeatable training run and a map of where each piece of evidence belongs when the team shares a server.","Đồng nghiệp gửi bạn một model có vẻ triển vọng. Bạn chạy hai lần ra hai báo cáo khác nhau, hỏi quanh cũng chẳng ai biết từng lần dùng những lượt đặt nào. Hết bài này, bạn sẽ chạy lại được một lượt huấn luyện và biết từng thứ cần lưu ở đâu khi cả nhóm dùng chung máy chủ."],
  noiDung: [
    h("Start with a question the lab can answer", "Bắt đầu bằng một câu hỏi phòng lab trả lời được"),
    p("LabFlow can send a reminder when someone reserves a room. Which reservations should get attention first if the staff can only follow up on a hundred? We will estimate the probability of a no-show, then see how well that estimate holds up when the booking rules change.", "LabFlow có thể gửi lời nhắc khi có người đặt phòng. Nếu nhân viên chỉ theo sát được một trăm lượt, nên ưu tiên lượt nào? Ta sẽ ước lượng xác suất vắng mặt rồi xem con số ấy còn đáng tin đến đâu khi quy định đặt phòng thay đổi."),
    p("For the first run you need Python with pandas and scikit-learn in an isolated environment. The examples use Python 3.13 and scikit-learn 1.10. Later labs also use NumPy, PyYAML, MLflow, DuckDB and PyArrow. Keep the files in one fresh directory so a previous experiment cannot quietly supply an old CSV.", "Lần đầu bạn cần Python có pandas và scikit-learn trong môi trường riêng. Ví dụ dùng Python 3.13 và scikit-learn 1.10. Các bài sau còn dùng NumPy, PyYAML, MLflow, DuckDB và PyArrow. Đặt tệp trong một thư mục mới để thí nghiệm cũ khỏi âm thầm đưa vào bản CSV đã lỗi thời."),
    soDo("A[Booking records] --> B[Training on CPU] --> C[Trial report] --> D[Shared tracking server]", "A[Lượt đặt phòng] --> B[Huấn luyện trên CPU] --> C[Báo cáo thử nghiệm] --> D[Máy chủ theo dõi chung]"),
    h("What happens to the results?", "Kết quả đi đâu?"),
    p("A training run produces small facts such as the depth of a tree and larger files such as a fitted model. MLflow keeps the facts searchable in a database and calls the files artifacts. PostgreSQL holds those facts in the shared setup, while MinIO stores files as objects under names in a bucket.", "Một lượt huấn luyện sinh ra những thông tin nhỏ như độ sâu của cây và các tệp lớn hơn như model đã học xong. MLflow giữ thông tin trong cơ sở dữ liệu để tra cứu và gọi các tệp là artifact. Khi dùng chung, PostgreSQL giữ phần thông tin, còn MinIO lưu từng tệp thành đối tượng có tên trong một kho gọi là bucket."),
    p("A second question comes up when the service starts answering requests. How long is it taking, and is it still responding? Prometheus collects measurements from a running service and Grafana draws charts from them. A chart of response times cannot tell you which training dataset produced the model, so keep the run record as well.", "Khi dịch vụ bắt đầu nhận yêu cầu, bạn lại muốn biết mỗi lần trả lời mất bao lâu và máy còn đáp ứng không. Prometheus thu thập số đo từ dịch vụ đang chạy, Grafana vẽ biểu đồ từ đó. Nhìn biểu đồ thời gian phản hồi thì chẳng biết model học từ bộ dữ liệu nào, nên vẫn cần hồ sơ lượt chạy."),
    h("One Compose file for the course", "Một tệp Compose cho cả khoá"),
    p("The shared setup below is for reading, untested with live services. Save the first file as compose.yaml and the second as prometheus.yml. The sample passwords are public placeholders for an isolated laptop lab. The published ports bind only to the local machine.", "Cấu hình dùng chung dưới đây để đọc hiểu, chưa chạy với dịch vụ thật. Lưu tệp đầu thành compose.yaml và tệp thứ hai thành prometheus.yml. Mật khẩu mẫu được công khai để dùng trong lab riêng trên laptop. Các cổng công bố chỉ nhận kết nối từ máy cục bộ."),
    mau('yaml', `services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: local-demo-only
      POSTGRES_DB: tracking
    volumes: ["db:/var/lib/postgresql/data"]
  objects:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: lab
      MINIO_ROOT_PASSWORD: local-demo-only
    volumes: ["objects:/data"]
    ports: ["127.0.0.1:9001:9001"]
  tracking:
    build:
      context: .
      dockerfile_inline: |
        FROM python:3.13-slim
        RUN pip install mlflow==3.19.0 psycopg2-binary boto3
    environment:
      MLFLOW_S3_ENDPOINT_URL: http://objects:9000
      AWS_ACCESS_KEY_ID: lab
      AWS_SECRET_ACCESS_KEY: local-demo-only
    command: >-
      mlflow server --host 0.0.0.0 --port 5000
      --backend-store-uri postgresql://lab:local-demo-only@db/tracking
      --artifacts-destination s3://labflow
    depends_on: [db, objects]
    ports: ["127.0.0.1:5000:5000"]
  metrics:
    image: prom/prometheus:latest
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]
    ports: ["127.0.0.1:9090:9090"]
  charts:
    image: grafana/grafana:latest
    environment:
      GF_SECURITY_ADMIN_PASSWORD: local-demo-only
    ports: ["127.0.0.1:3000:3000"]
volumes:
  db:
  objects:`),
    mau('yaml', `scrape_configs:
  - job_name: metrics
    static_configs:
      - targets: ["localhost:9090"]`),
    p("The first two services reserve named volumes so their data survives container replacement. The tracking service builds a Python image with a PostgreSQL driver and an object storage client. Inside that network the names db and objects resolve to the other services. The server handles file transfers on behalf of clients, using the destination named in its command.", "Hai dịch vụ đầu dành riêng các volume có tên để dữ liệu còn đó khi thay container. Dịch vụ tracking dựng ảnh Python có trình kết nối PostgreSQL và thư viện truy cập kho đối tượng. Trong mạng này, tên db và objects trỏ tới hai dịch vụ kia. Máy chủ chuyển tệp thay khách hàng tới đích ghi trong lệnh khởi động."),
    p("On a machine with images and dependencies available, the intended sequence is docker compose up -d db objects, then create the labflow bucket in the MinIO console on port 9001. Once the database accepts connections, use docker compose up -d to start the rest. Startup order alone does not guarantee readiness, so inspect the tracking logs if port 5000 stays quiet.", "Trên máy có sẵn ảnh và thư viện, trình tự dự kiến là chạy docker compose up -d db objects rồi tạo bucket labflow trong giao diện MinIO ở cổng 9001. Khi cơ sở dữ liệu đã nhận kết nối, chạy docker compose up -d để mở các dịch vụ còn lại. Thứ tự khởi động chưa đảm bảo dịch vụ đã sẵn sàng, nên nếu cổng 5000 im lặng thì xem nhật ký tracking."),
    p("Prometheus initially checks itself on port 9090. In Grafana on port 3000 add a Prometheus data source pointing to http://metrics:9090 and try the query up. For a real model service you would add its own metrics endpoint. The Docker lesson linked below covers NVIDIA Container Toolkit on Linux for GPU workloads. This exercise runs on a CPU, and a short rental is another option for later experiments with large models.", "Ban đầu Prometheus tự kiểm tra mình ở cổng 9090. Trong Grafana ở cổng 3000, bạn thêm nguồn Prometheus trỏ tới http://metrics:9090 rồi thử truy vấn up. Khi có dịch vụ model, bạn thêm địa chỉ lấy số đo của nó. Bài Docker bên dưới hướng dẫn NVIDIA Container Toolkit trên Linux khi cần GPU. Bài này chạy bằng CPU, còn khi thử model lớn bạn có thể thuê GPU theo giờ."),
    p("The following local check reads both YAML files with PyYAML. It lists the services, checks each published address and prints the first collection job. This catches a misplaced port binding before anyone starts a container.", "Phép kiểm cục bộ dưới đây đọc hai tệp YAML bằng PyYAML. Nó liệt kê dịch vụ, kiểm tra từng địa chỉ công bố rồi in tên công việc thu thập đầu tiên. Nhờ vậy bạn phát hiện được cổng mở sai địa chỉ trước khi bật container."),
    chay(`import yaml
with open("compose.yaml") as f:
    services = yaml.safe_load(f)["services"]
print(*services)
for name, service in services.items():
    for port in service.get("ports", []):
        assert port.startswith("127.0.0.1:")
        print(name, port)
with open("prometheus.yml") as f:
    print(yaml.safe_load(f)["scrape_configs"][0]["job_name"])`, `db objects tracking metrics charts
objects 127.0.0.1:9001:9001
tracking 127.0.0.1:5000:5000
metrics 127.0.0.1:9090:9090
charts 127.0.0.1:3000:3000
metrics`, 'python'),
    h("Generate the bookings", "Sinh lượt đặt phòng"),
    p("Save this complete script as generate.py and run python generate.py. All records are simulated. The generator uses a fixed random sequence, gives each user a different tendency to miss bookings and advances the booking clock every fifteen minutes.", "Lưu nguyên đoạn sau thành generate.py rồi chạy python generate.py. Toàn bộ dữ liệu là giả lập. Bộ sinh dùng chuỗi ngẫu nhiên cố định, cho mỗi người một thói quen vắng mặt riêng và đẩy đồng hồ đặt phòng tiến thêm mười lăm phút mỗi lượt."),
    chay(`"""Dữ liệu dự đoán vắng mặt của LabFlow: chạy lại lúc nào cũng ra đúng cùng một bộ. Chỉ dùng thư viện chuẩn."""
import csv, math, random
from datetime import datetime, timedelta

r = random.Random(2027)
pick = lambda n: int(r.random() * n)          # chỉ dùng random() để mọi bản Python cho cùng kết quả
START = datetime(2026, 7, 1)
habit = {u: r.random() ** 3 for u in range(1, 401)}          # thói quen vắng mặt của từng người, 0..1
seen = {u: [0, 0] for u in habit}                            # [số lần đặt, số lần vắng] trước lượt này
rows = []
for i in range(1, 12001):
    booked = START + timedelta(minutes=i * 15)               # 125 ngày, xếp theo thời gian
    user = 1 + pick(400)
    # từ 01/10 được đặt trước tới 30 ngày thay vì 7 ngày: dữ liệu vào bắt đầu trôi
    window = 7 * 24 if booked < datetime(2026, 10, 1) else 30 * 24
    lead = 1 + pick(window)
    starts = (booked + timedelta(hours=lead)).replace(minute=0)
    minutes = 60 * (1 + pick(3))
    reminded = 1 if r.random() < .5 else 0
    n, miss = seen[user]
    z = -3.4 + 3.6 * habit[user] + .008 * lead + (.5 if starts.hour < 9 else 0) - .7 * reminded
    no_show = 1 if r.random() < 1 / (1 + math.exp(-z)) else 0
    rows.append((i, booked, user, lead, starts.hour, starts.isoweekday(), minutes, reminded, n, round(miss / n, 4) if n else 0, no_show))
    seen[user] = [n + 1, miss + no_show]

with open("noshow.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["booking_id", "booked_at", "user_id", "lead_hours", "start_hour", "weekday", "minutes", "reminded", "past_bookings", "past_no_show_rate", "no_show"])
    w.writerows(rows)
print("noshow.csv", len(rows), "rows,", sum(x[-1] for x in rows), "no-shows")`, `noshow.csv 12000 rows, 3183 no-shows`, "python"),
    p("Read the loop from the booking time down to the update of seen. The lead time is drawn in hours, and the booking window expands from seven to thirty days on October 1. The formula for z raises the chance of absence for long waits and lowers it for a reminder. The final draw turns that chance into a binary label, the outcome the model will learn to predict.", "Bạn đọc vòng lặp từ ngày giờ đặt tới lúc cập nhật seen. Thời gian đặt trước được lấy theo giờ, từ 01/10 cửa sổ đặt mở rộng từ bảy lên ba mươi ngày. Công thức z tăng khả năng vắng khi phải chờ lâu và giảm khi có lời nhắc. Lần rút cuối biến xác suất ấy thành nhãn nhị phân, tức kết quả model sẽ học cách đoán."),
    p("The history counters are read before the current label is added. This is a useful shortcut for a simulation, but a real attendance record arrives after the room session. In Chapter 3 you will account for that delay. For now, treat reminded as a decision already recorded before scoring.", "Chương trình đọc bộ đếm lịch sử trước khi cộng nhãn hiện tại. Cách giản lược này tiện cho mô phỏng, nhưng ngoài đời phải đợi buổi sử dụng phòng kết thúc mới có kết quả điểm danh. Sang Chương 3 bạn sẽ tính cả độ trễ đó. Ở đây coi việc có nhắc hay không đã được quyết định trước lúc chấm điểm."),
    h("Train once and read both reports", "Huấn luyện một lần rồi đọc hai báo cáo"),
    p("Save the following file as train.py and run python train.py. The imports load the table, two estimators and a ranking metric. The seven columns describe the wait, the session, reminders and past behavior. The July and August rows teach the models, September checks them, and later rows show what the rule change does.", "Lưu tệp sau thành train.py rồi chạy python train.py. Các dòng import nạp bảng dữ liệu, hai thuật toán ước lượng và một chỉ số xếp hạng. Bảy cột mô tả thời gian chờ, buổi đặt, lời nhắc và hành vi trước đây. Dữ liệu tháng 7–8 để học, tháng 9 để kiểm tra, phần sau cho thấy tác động của quy định mới."),
    chay(`import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

data = pd.read_csv("noshow.csv", parse_dates=["booked_at"])
cols = ["lead_hours", "start_hour", "weekday", "minutes",
        "reminded", "past_bookings", "past_no_show_rate"]
month = data.booked_at.dt.month
train = data[month.isin([7, 8])]
sep = data[month == 9]
later = data[month >= 10]

def fit(model, features=cols):
    return model.fit(train[features], train.no_show)

def report(model, sample, features=cols):
    scores = model.predict_proba(sample[features])[:, 1]
    print(len(sample), f"{roc_auc_score(sample.no_show, scores):.3f}",
          f"{scores.mean():.3f}", f"{sample.no_show.mean():.3f}")

if __name__ == "__main__":
    for m in range(7, 11):
        print(m, f"{data[month == m].no_show.mean():.1%}")
    for model in (make_pipeline(StandardScaler(), LogisticRegression()),
                  HistGradientBoostingClassifier(max_depth=3, random_state=0)):
        fit(model)
        for sample in (sep, later):
            report(model, sample)`, `7 17.7%
8 17.8%
9 16.9%
10 51.7%
2880 0.764 0.170 0.169
3169 0.857 0.550 0.518
2880 0.774 0.174 0.169
3169 0.724 0.301 0.518`, "python"),
    p("The first model learns a scale for each column before fitting logistic regression. The second builds a sequence of shallow trees. In report, column one of predict_proba counts from zero, so it gives the probability of class one, a no-show. AUC measures how often a random absence ranks above a random attendance, counting ties as half.", "Model đầu học cách chuẩn hoá từng cột trước khi khớp hồi quy logistic. Model thứ hai dựng liên tiếp các cây nông. Trong report, predict_proba đếm cột từ số không nên cột số một cho xác suất của lớp một, tức vắng mặt. AUC đo mức thường xuyên một lượt vắng ngẫu nhiên được xếp trên một lượt có mặt ngẫu nhiên, tính một nửa khi bằng điểm."),
    p("The last four lines give the row count, AUC, mean prediction and actual fraction absent. Look at the final line. The trees expect roughly three absences in ten while the lab sees more than five. That gap is the reason to keep a later sample around even when the September comparison looks convincing.", "Bốn dòng cuối lần lượt cho số dòng, AUC, xác suất dự đoán trung bình và tỷ lệ vắng thật. Nhìn dòng cuối, cây dự kiến khoảng ba lượt vắng trên mười trong khi phòng lab thấy hơn năm. Chính khoảng cách ấy khiến ta cần giữ lại mẫu về sau dù kết quả tháng 9 trông rất thuyết phục."),
    loi("It is tempting to split at random because every subset then looks balanced. That puts long bookings into training before the policy exists and hides the very problem the team wants to investigate.", "Nhiều người chia ngẫu nhiên vì thấy các tập cân đối hơn. Làm vậy đưa lượt đặt dài ngày vào tập học trước khi quy định ra đời và che mất đúng vấn đề đội đang cần tìm.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Run the generator and training script twice. Compare the counts and scores, then inspect a few CSV rows to identify the label and the time of the decision.","Chạy bộ sinh và chương trình huấn luyện hai lần. So số lượt và điểm rồi xem vài dòng CSV để tìm nhãn và thời điểm ra quyết định."],
    ["Write a separate audit that prints the first and last booking date, total reservations and absences for each split. Check that the three counts add up to the generator total.","Viết tệp kiểm toán riêng in ngày đặt đầu và cuối, tổng số lượt và số lượt vắng của mỗi tập. Kiểm tra tổng ba tập có khớp với bộ sinh không."]
  ],
  giai: [
    chay(`from train import *
for sample in (train, sep, later):
    print(sample.booked_at.min().date(), sample.booked_at.max().date(),
          len(sample), sample.no_show.sum())`, `2026-07-01 2026-08-31 5951 1055
2026-09-01 2026-09-30 2880 487
2026-10-01 2026-11-03 3169 1641`, 'python'),
    p("Importing train exposes the splits without retraining because the main block only runs when the file is executed directly. The three groups sum to 12,000 rows and 3,183 absences. Notice that the final period includes three November dates, which explains why its rate differs slightly from October alone.", "Khi import train, bạn lấy được các tập mà không huấn luyện lại vì khối main chỉ chạy khi gọi trực tiếp tệp. Ba nhóm cộng lại thành 12.000 dòng và 3.183 lượt vắng. Giai đoạn cuối có thêm ba ngày tháng 11 nên tỷ lệ hơi khác nếu chỉ tính tháng 10.")
  ],
  tuKiem: [
    [["Where does the model file go in the shared lab?","Tệp model nằm ở đâu khi dùng chung?"],["It belongs in the object store. MLflow keeps a reference so a colleague can find it from the run record.","Tệp nằm trong kho đối tượng. MLflow giữ đường dẫn để đồng nghiệp tìm được từ hồ sơ lượt chạy."]],
    [["Why is the label absent from the feature list?","Vì sao danh sách đặc trưng thiếu nhãn?"],["The label is the outcome we hope to predict. Including it would give the model the answer during training and leave it without that input when a booking arrives.","Nhãn là kết quả ta muốn đoán. Đưa vào thì model biết đáp án lúc học, đến khi có lượt đặt mới lại thiếu đầu vào đó."]],
    [["Can a healthy Prometheus target prove the classifier works?","Prometheus báo khoẻ có chứng minh bộ phân loại chạy đúng không?"],["It tells you that collection succeeded. You still need predictions paired with actual attendance to assess quality.","Nó cho biết lần thu thập thành công. Muốn đánh giá chất lượng vẫn phải ghép dự đoán với kết quả điểm danh."]],
    [["Why save the scaler with the classifier?","Vì sao lưu bộ chuẩn hoá cùng bộ phân loại?"],["The classifier learned on transformed values. A fresh scaler fitted on today's requests would change the meaning of those values.","Bộ phân loại học trên giá trị đã biến đổi. Khớp bộ chuẩn hoá mới theo yêu cầu hôm nay sẽ làm đổi ý nghĩa của các giá trị đó."]]
  ],
  phongVan: [
    [["How would you reproduce this experiment for a teammate?","Bạn giúp đồng đội tái lập thí nghiệm thế nào?"],["“I would send the generator, training script and package versions. My first check would be the row and absence counts, then I would compare the September and later reports separately.”","“Em gửi bộ sinh, mã huấn luyện và phiên bản thư viện. Em đối chiếu số dòng và số lượt vắng trước, rồi so riêng báo cáo tháng 9 và giai đoạn sau.” "]],
    [["What would you investigate first after October 1?","Bạn điều tra gì trước sau ngày 01/10?"],["“I would check the distribution of lead time. The new booking window gives the trees inputs far outside their training range, and the mean forecast is already well below observed attendance losses.”","“Em kiểm tra phân bố thời gian đặt trước. Cửa sổ mới đưa vào những giá trị vượt xa vùng cây từng học, trong khi dự báo trung bình đã thấp hơn nhiều so với tỷ lệ vắng thật.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-0-2-neu-da-hoc", "0.2 — If you took Deep Learning, LLM Apps and AI Agents: what is already covered and what this course adds", "0.2 — Nếu đã học Deep Learning, LLM Apps và AI Agents: phần đã có và phần khoá này thêm"),
  lien: [
    link("docker", "dk-14-4-gpu-ai", "GPU containers", "GPU trong container"),
    link("machine-learning", "ml-7-2-metric-phan-loai", "Classification metrics", "Chỉ số phân loại")
  ],
});
