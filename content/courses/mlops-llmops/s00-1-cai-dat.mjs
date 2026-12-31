import { bai, h, p, loi, soDo, chay, link, mau } from './_chung.mjs';

export default bai({
  lead: ["A colleague sends you a model that looks promising. You run it twice and get two different reports, and nobody can tell you which bookings went into either one. By the end of this lab you will have a repeatable training run and a map of where each piece of evidence belongs when the team shares a server.","Đồng nghiệp gửi bạn một model có vẻ triển vọng. Bạn chạy hai lần ra hai báo cáo khác nhau, hỏi quanh cũng chẳng ai biết từng lần dùng những lượt đặt nào. Hết bài này, bạn sẽ chạy lại được một lượt huấn luyện và biết từng thứ cần lưu ở đâu khi cả nhóm dùng chung máy chủ."],
  noiDung: [
    h("Start with a question the lab can answer", "Bắt đầu bằng một câu hỏi phòng lab trả lời được"),
    p("LabFlow can send a reminder when someone reserves a room. Which reservations should get attention first if the staff can only follow up on a hundred? We will estimate the probability of a no-show, then see how well that estimate holds up when the booking rules change.", "LabFlow có thể gửi lời nhắc khi có người đặt phòng. Nếu nhân viên chỉ theo sát được một trăm lượt, nên ưu tiên lượt nào? Ta sẽ ước lượng xác suất vắng mặt rồi xem con số ấy còn đáng tin đến đâu khi quy định đặt phòng thay đổi."),
    p("For the first run you need Python with pandas and scikit-learn in an isolated environment. The examples use Python 3.13 and scikit-learn 1.10. Later labs also use NumPy, PyYAML, MLflow, DuckDB and PyArrow. Keep the files in one fresh directory so a previous experiment cannot quietly supply an old CSV.", "Lần đầu bạn cần Python có pandas và scikit-learn trong môi trường riêng. Ví dụ dùng Python 3.13 và scikit-learn 1.10. Các bài sau còn dùng NumPy, PyYAML, MLflow, DuckDB và PyArrow. Đặt tệp trong một thư mục mới để thí nghiệm cũ khỏi âm thầm đưa vào bản CSV đã lỗi thời."),
    soDo("A[Booking records] --> B[Training on CPU] --> C[Trial report] --> D[Shared tracking server]", "A[Lượt đặt phòng] --> B[Huấn luyện trên CPU] --> C[Báo cáo thử nghiệm] --> D[Máy chủ theo dõi chung]"),
    h("What happens to the results?", "Kết quả đi đâu?"),
    p("When you ask which tree depth won, MLflow can look up the answer in PostgreSQL. When you ask for the fitted model, it retrieves a file called an artifact from the object store. SeaweedFS speaks the S3 protocol, so MLflow can use the same client with a different endpoint and credentials.", "Khi bạn hỏi cây sâu bao nhiêu thì thắng, MLflow tra được câu trả lời trong PostgreSQL. Khi bạn xin model đã học, nó lấy một tệp gọi là artifact từ kho đối tượng. SeaweedFS dùng giao thức S3 nên MLflow chỉ cần đổi địa chỉ và thông tin truy cập để dùng cùng thư viện kết nối."),
    p("A second question comes up when the service starts answering requests. How long is it taking, and is it still responding? Prometheus collects measurements from a running service and Grafana draws charts from them. A chart of response times cannot tell you which training dataset produced the model, so keep the run record as well.", "Khi dịch vụ bắt đầu nhận yêu cầu, bạn lại muốn biết mỗi lần trả lời mất bao lâu và máy còn đáp ứng không. Prometheus thu thập số đo từ dịch vụ đang chạy, Grafana vẽ biểu đồ từ đó. Nhìn biểu đồ thời gian phản hồi thì chẳng biết model học từ bộ dữ liệu nào, nên vẫn cần hồ sơ lượt chạy."),
    h("One Compose file for the course", "Một tệp Compose cho cả khoá"),
    p("The shared setup below is for reading, untested with live services. Save the first file as compose.yaml and the second as prometheus.yml. The sample passwords are public placeholders for an isolated laptop lab. The published ports bind only to the local machine.", "Cấu hình dùng chung dưới đây để đọc hiểu, chưa chạy với dịch vụ thật. Lưu tệp đầu thành compose.yaml và tệp thứ hai thành prometheus.yml. Mật khẩu mẫu được công khai để dùng trong lab riêng trên laptop. Các cổng công bố chỉ nhận kết nối từ máy cục bộ."),
    mau('yaml', `services:
  db:
    image: postgres:16.16
    environment:
      POSTGRES_USER: lab
      POSTGRES_PASSWORD: local-demo-only
      POSTGRES_DB: tracking
    volumes: ["db:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "lab", "-d", "tracking"]
      interval: 5s
      timeout: 3s
      retries: 12
  objects:
    image: chrislusf/seaweedfs:4.60
    environment:
      AWS_ACCESS_KEY_ID: lab
      AWS_SECRET_ACCESS_KEY: local-demo-only
      S3_BUCKET: labflow
    volumes: ["objects:/data"]
  tracking:
    build:
      context: .
      dockerfile_inline: |
        FROM python:3.13-slim
        RUN pip install mlflow==3.19.0 psycopg2-binary==2.9.11 boto3==1.40.0
    environment:
      MLFLOW_S3_ENDPOINT_URL: http://objects:8333
      AWS_ACCESS_KEY_ID: lab
      AWS_SECRET_ACCESS_KEY: local-demo-only
    command: >-
      mlflow server --host 0.0.0.0 --port 5000
      --allowed-hosts "tracking:5000,localhost:5000,127.0.0.1:5000"
      --backend-store-uri postgresql://lab:local-demo-only@db/tracking
      --artifacts-destination s3://labflow
    depends_on:
      db:
        condition: service_healthy
      objects:
        condition: service_started
    ports: ["127.0.0.1:5000:5000"]
  metrics:
    image: prom/prometheus:v3.17.0
    volumes: ["./prometheus.yml:/etc/prometheus/prometheus.yml:ro"]
    ports: ["127.0.0.1:9090:9090"]
  charts:
    image: grafana/grafana:13.4.1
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
    p("Read down from db. PostgreSQL 16 keeps its files under /var/lib/postgresql/data, so the named volume survives container replacement. The health check asks pg_isready whether the database accepts connections. If you upgrade to PostgreSQL 18, check the official image guide because the mount moves to /var/lib/postgresql.", "Bạn đọc từ db xuống. PostgreSQL 16 giữ tệp dưới /var/lib/postgresql/data nên volume có tên giúp dữ liệu còn nguyên khi thay container. Phép kiểm dùng pg_isready hỏi cơ sở dữ liệu đã nhận kết nối chưa. Nếu nâng lên PostgreSQL 18, bạn xem hướng dẫn ảnh chính thức vì điểm gắn chuyển sang /var/lib/postgresql."),
    p("The objects service reads the example credentials and creates the labflow bucket from S3_BUCKET at startup. Only tracking uses it, so the internal address objects:8333 is enough. The tracking image installs MLflow, a database driver and an S3 client. The pinned package versions are proposed for this lab and still need a build check.", "Dịch vụ objects đọc thông tin truy cập mẫu rồi tạo sẵn bucket labflow theo S3_BUCKET lúc khởi động. Chỉ tracking dùng kho nên địa chỉ nội bộ objects:8333 là đủ. Ảnh tracking cài MLflow, trình kết nối cơ sở dữ liệu và thư viện S3. Hai phiên bản thư viện ghim trong ví dụ còn cần kiểm khi dựng ảnh."),
    p("The server listens on port 5000. MLflow 3 checks the requested host name, so allowed-hosts includes tracking for other containers and the two local addresses for your browser. The backend URI points to PostgreSQL and the artifact destination names the bucket. Run docker compose up -d once, since depends_on waits for db to become healthy. If the first upload fails, check whether the object store was ready when tracking started.", "Máy chủ nghe cổng 5000. MLflow 3 kiểm tên máy trong yêu cầu nên allowed-hosts có tracking cho container khác và hai địa chỉ cục bộ cho trình duyệt. URI chỉ tới PostgreSQL, còn đích artifact ghi tên bucket. Bạn chạy docker compose up -d một lần vì depends_on đợi db báo khoẻ. Nếu lần tải tệp đầu thất bại, bạn kiểm kho đối tượng đã sẵn sàng lúc tracking khởi động chưa."),
    p("The metrics service mounts prometheus.yml read-only so Prometheus can read the collection job without changing the file. Its port mapping makes the dashboard available on the laptop. The charts service starts Grafana with the sample administrator password. The final volumes section declares the two stores used by db and objects above.", "Dịch vụ metrics gắn prometheus.yml ở chế độ chỉ đọc để Prometheus đọc công việc thu thập mà không sửa tệp. Ánh xạ cổng cho phép mở bảng theo dõi trên laptop. Dịch vụ charts khởi động Grafana với mật khẩu quản trị mẫu. Mục volumes cuối khai báo hai nơi lưu trữ mà db và objects đã dùng bên trên."),
    p("Prometheus initially checks itself on port 9090. In Grafana on port 3000 add a Prometheus data source pointing to http://metrics:9090 and try the query up. For a real model service you would add its own metrics endpoint. The Docker lesson linked below covers NVIDIA Container Toolkit on Linux for GPU workloads. This exercise runs on a CPU, and a short rental is another option for later experiments with large models.", "Ban đầu Prometheus tự kiểm tra mình ở cổng 9090. Trong Grafana ở cổng 3000, bạn thêm nguồn Prometheus trỏ tới http://metrics:9090 rồi thử truy vấn up. Khi có dịch vụ model, bạn thêm địa chỉ lấy số đo của nó. Bài Docker bên dưới hướng dẫn NVIDIA Container Toolkit trên Linux khi cần GPU. Bài này chạy bằng CPU, còn khi thử model lớn bạn có thể thuê GPU theo giờ."),
    p("Older tutorials often use MinIO, whose open-source project is no longer maintained. For your first training run, leave the shared services off and use the local files below. You can then distinguish a training failure from a problem reaching the storage service.", "Nhiều tài liệu cũ dùng MinIO, dự án mã mở đã ngừng bảo trì. Lần đầu huấn luyện, bạn cứ để các dịch vụ dùng chung tắt và dùng tệp cục bộ bên dưới. Nhờ vậy bạn phân biệt được lỗi huấn luyện với lỗi kết nối kho lưu trữ."),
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
    p("Why start with a fixed seed of 2027? The generator draws a habit for each of 400 people before it creates bookings, so a different random sequence would change the very people we are studying. The dictionary seen starts their counts at zero. Each trip through the loop advances the clock by fifteen minutes, picks a person and draws a wait from the booking window in force that day.", "Vì sao bắt đầu bằng seed cố định 2027? Bộ sinh rút thói quen cho từng người trong 400 người trước khi tạo lượt đặt, nên đổi chuỗi ngẫu nhiên là đổi ngay nhóm người ta đang nghiên cứu. Từ điển seen khởi tạo số đếm bằng không. Mỗi vòng lặp đẩy đồng hồ thêm mười lăm phút, chọn một người rồi rút thời gian chờ trong cửa sổ đặt đang áp dụng hôm ấy."),
    p("On October 1 that window grows from seven to thirty days. The code rounds the session start down to the hour, picks its duration and flips a coin for the reminder. The expression for z makes absence more likely for a long wait and less likely with a reminder. One last random draw produces the label, and the CSV writer saves the rows in the order the model will read them.", "Ngày 01/10 cửa sổ ấy tăng từ bảy lên ba mươi ngày. Mã làm tròn giờ bắt đầu xuống đầu giờ, chọn thời lượng rồi tung đồng xu quyết định có nhắc hay không. Biểu thức z làm khả năng vắng tăng khi chờ lâu và giảm khi có nhắc. Lần rút cuối tạo nhãn, rồi trình ghi CSV lưu các dòng theo thứ tự model sẽ đọc."),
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
    link("docker", "dk-14-4-gpu-ai", "14.4 — GPUs and local AI in containers", "14.4 — GPU và AI cục bộ trong container"),
    link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ")
  ],
});
