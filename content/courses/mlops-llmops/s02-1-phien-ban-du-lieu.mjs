import { bai, h, p, loi, soDo, chay, link } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, MinIO, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, MinIO, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["Two colleagues check out the same LabFlow training code. One gets 12,000 bookings and the other gets a slightly larger file because someone refreshed the shared folder overnight. You will give the input a durable identity, verify a copy and choose where to keep the data itself.","Hai đồng nghiệp lấy cùng phiên bản mã huấn luyện LabFlow. Một người nhận 12.000 lượt đặt, người kia có tệp lớn hơn chút vì ai đó làm mới thư mục chung qua đêm. Bạn sẽ đặt mã nhận diện bền vững cho đầu vào, kiểm một bản sao và chọn nơi giữ chính dữ liệu."],
  noiDung: [
    h("The question a commit cannot answer", "Câu hỏi một commit chưa trả lời được"),
    p("A Git commit records a particular state of the files in a repository. It works well for a small script whose changes a reviewer can read line by line. A large dataset may be rewritten every day, and a binary table offers little useful text for a reviewer to compare. Keeping every revision alongside the source can make an ordinary clone expensive for the whole team.", "Commit Git ghi trạng thái cụ thể của các tệp trong kho. Cách này hợp với script nhỏ mà người duyệt đọc được thay đổi từng dòng. Bộ dữ liệu lớn có thể bị ghi lại mỗi ngày, còn bảng nhị phân ít có văn bản hữu ích để so. Giữ mọi bản cùng mã nguồn có thể khiến việc lấy kho về trở nên tốn kém cho cả nhóm."),
    p("A path such as noshow.csv only names a location. If the team puts a new file at that location, the path remains valid while the experiment changes. A content digest is a short fingerprint calculated from the bytes of the file. The same bytes give the same digest, so the team can check a restored copy against a saved record.", "Đường dẫn như noshow.csv chỉ đặt tên cho một vị trí. Nếu đội đặt tệp mới vào đó, đường dẫn vẫn hợp lệ trong khi thí nghiệm đã đổi. Mã băm nội dung (content digest) là dấu nhận dạng ngắn tính từ các byte của tệp. Cùng dãy byte cho cùng mã nên đội kiểm được bản khôi phục với hồ sơ đã lưu."),
    soDo("A[Source revision] --> B[Small data manifest] --> C[Stored snapshot] --> D[Verified training input]", "A[Bản mã nguồn] --> B[Bản kê dữ liệu nhỏ] --> C[Ảnh chụp đã lưu] --> D[Đầu vào huấn luyện đã kiểm]"),
    h("Make a manifest you can inspect", "Tạo bản kê có thể kiểm tra"),
    p("A manifest is a small record describing what should be present. Here it holds the file size and a SHA-256 digest. The function reads the bytes directly, counts them and converts the digest to hexadecimal text. The last three lines save the record as JSON and print its two values.", "Bản kê (manifest) là hồ sơ nhỏ mô tả những thứ cần có. Ở đây nó giữ kích thước tệp và mã băm SHA-256. Hàm đọc trực tiếp các byte, đếm rồi chuyển mã băm thành văn bản hệ mười sáu. Ba dòng cuối lưu hồ sơ dạng JSON và in hai giá trị."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`from pathlib import Path
import hashlib
import json

def manifest(path):
    raw = Path(path).read_bytes()
    return dict(size=len(raw), sha256=hashlib.sha256(raw).hexdigest())

original = manifest("noshow.csv")
Path("snapshot.json").write_text(json.dumps(original))
print(original["size"], original["sha256"])`, `646436 c76a9e50922c0b6326f5388e45edfc79a0a7f8684b05619f7f2ea471e9513cc2`, 'python'),
    p("The count is a useful first check when a transfer stops halfway. Equal sizes alone tell you very little about the contents, since replacing one digit with another leaves the size unchanged. Compare the full digest with the one saved at training time, before trusting any result from the new copy.", "Số byte là phép kiểm đầu hữu ích khi truyền tệp bị ngắt giữa chừng. Kích thước bằng nhau cho biết rất ít về nội dung vì đổi một chữ số thành số khác vẫn giữ nguyên kích thước. Bạn so toàn bộ mã băm với mã đã lưu lúc học trước khi tin kết quả từ bản mới."),
    p("For a larger export, read the file in chunks and update the same digest object each time. The result identifies the concatenated bytes in order. For a directory of daily files, record every relative path and digest, then sort the records before saving the manifest. That makes the list stable across machines with different directory iteration orders.", "Với bản xuất lớn hơn, bạn đọc từng khối rồi cập nhật cùng đối tượng tính mã băm. Kết quả nhận diện dãy byte nối đúng thứ tự. Với thư mục tệp theo ngày, ghi từng đường dẫn tương đối và mã băm rồi sắp xếp bản ghi trước khi lưu bản kê. Nhờ đó danh sách ổn định trên các máy duyệt thư mục theo thứ tự khác nhau."),
    h("Where the actual data lives", "Dữ liệu thật nằm ở đâu?"),
    p("DVC, short for Data Version Control, lets the team track a small metadata file in Git while keeping the large content in a separate cache and remote store. The remote can be an object store such as MinIO or R2. The following workflow is for reading and has not been run with DVC or a remote service here.", "DVC, viết tắt của Data Version Control, giúp đội theo dõi tệp siêu dữ liệu nhỏ trong Git còn nội dung lớn nằm trong bộ nhớ đệm và kho từ xa riêng. Kho từ xa có thể là kho đối tượng như MinIO hoặc R2. Quy trình dưới đây để đọc hiểu, chưa chạy với DVC hay dịch vụ từ xa ở đây."),
    p("In an initialized repository, the author adds the CSV to DVC, reviews the resulting metadata and makes the content available in the team's remote store. A colleague checks out the source revision and asks DVC to retrieve the matching content. The digest in our demonstration is an independent check, and DVC manages its own metadata format.", "Trong kho đã khởi tạo, tác giả thêm CSV vào DVC, xem lại siêu dữ liệu tạo ra rồi đưa nội dung lên kho từ xa của đội. Đồng nghiệp lấy đúng bản mã nguồn và yêu cầu DVC tải nội dung tương ứng. Mã băm trong ví dụ của ta là phép kiểm độc lập, DVC tự quản lý định dạng siêu dữ liệu riêng."),
    loi("Someone saves the pointer and assumes the data is now backed up. The only copy is still in a laptop cache, so a teammate can identify the missing file perfectly and has no way to retrieve it.", "Có người lưu tệp trỏ rồi nghĩ dữ liệu đã được sao lưu. Bản duy nhất vẫn ở bộ nhớ đệm laptop nên đồng đội nhận diện chính xác tệp thiếu mà chẳng lấy được nó về."),
    h("When the unit of change is a whole lake", "Khi mỗi lần thay đổi liên quan cả hồ dữ liệu"),
    p("Consider a batch containing booking records, attendance and room schedules. Three separately refreshed tables can give inconsistent answers. lakeFS offers Git-like branches and commits over objects in a data lake. A team can prepare a new collection on a branch, check the join and publish the approved state together.", "Bạn xét lô gồm hồ sơ đặt phòng, điểm danh và lịch phòng. Ba bảng làm mới riêng có thể cho câu trả lời không nhất quán. lakeFS cung cấp nhánh và commit giống Git trên các đối tượng trong hồ dữ liệu. Đội có thể chuẩn bị bộ mới trên nhánh, kiểm phép ghép rồi công bố trạng thái đã duyệt cùng nhau."),
    p("If the source is already an Iceberg table, a snapshot identifier may be enough to read an older view through time travel. The linked lakehouse lesson explains that mechanism. In a training record, save the table name and snapshot identity alongside the query, and check how long the underlying files will survive.", "Nếu nguồn đã là bảng Iceberg, mã ảnh chụp có thể đủ để đọc lại bản cũ bằng truy vấn lịch sử (time travel). Bài lakehouse bên dưới giải thích cơ chế đó. Trong hồ sơ học, bạn lưu tên bảng và mã ảnh chụp cạnh câu truy vấn rồi kiểm thời hạn giữ các tệp bên dưới."),
    p("Keeping a pointer forever is easy. Keeping its contents available forever may conflict with storage limits or data retention rules. Agree on a retention period for reproducible experiments and test restoration from a clean workspace before relying on a remote snapshot.", "Giữ tệp trỏ mãi thì dễ. Giữ nội dung mãi có thể vướng giới hạn lưu trữ hoặc quy định thời hạn giữ dữ liệu. Bạn thống nhất thời hạn cho thí nghiệm cần tái lập rồi thử khôi phục từ thư mục sạch trước khi trông cậy vào ảnh chụp từ xa."),
    h("Trace a disagreement back to one day", "Truy chênh lệch về một ngày"),
    p("Suppose the two colleagues compare their files and the fingerprints differ. Their first instinct may be to run both models again and look at the scores. A faster investigation starts with the exports themselves. Compare daily counts of booking identifiers, then find the first day where the counts diverge.", "Giả sử hai đồng nghiệp so tệp và thấy mã băm khác. Phản xạ đầu có thể là chạy lại cả hai model rồi nhìn điểm. Điều tra nhanh hơn bắt đầu từ chính bản xuất. Bạn so số mã lượt đặt theo ngày rồi tìm ngày đầu tiên số đếm khác nhau."),
    p("If the counts match, one export may contain a corrected attendance label. Join the two copies by booking identifier and compare the label and features for each pair. A corrected label can affect the training target for one row and the historical absence rate in many later rows for the same person.", "Nếu số đếm khớp, một bản xuất có thể chứa nhãn điểm danh đã sửa. Bạn ghép hai bản theo mã lượt đặt rồi so nhãn và đặc trưng từng cặp. Một nhãn sửa có thể tác động đích huấn luyện của một dòng và tỷ lệ vắng trong lịch sử ở nhiều dòng sau của cùng người."),
    p("Now the team has a reason to keep both versions. The older snapshot explains the released model, and the corrected one can support the next candidate. Give the correction its own record with a date and a reason. A reviewer can then decide whether the difference justifies retraining rather than trying to reconstruct the edit from a score change.", "Giờ đội có lý do giữ cả hai bản. Ảnh cũ giải thích model đã phát hành, còn bản sửa có thể phục vụ ứng viên kế tiếp. Bạn ghi riêng lần sửa kèm ngày và lý do. Người duyệt khi ấy có thể xét xem thay đổi có đáng huấn luyện lại hay không, khỏi phải lần mò nội dung chỉnh sửa từ chênh lệch điểm."),
    p("For the exercise, make a prediction before running the code. The generator uses the CSV writer's default line terminator, so the replacement should affect every row including the header. If a colleague has already converted the source to Unix line endings, the first comparison will give a different result. Check the original manifest before investigating Python.", "Trước khi chạy bài tập, bạn thử đoán kết quả. Bộ sinh dùng dấu kết dòng mặc định của trình ghi CSV nên phép thay sẽ tác động mọi dòng kể cả tiêu đề. Nếu đồng nghiệp đã đổi nguồn sang kiểu xuống dòng Unix, phép so đầu sẽ cho kết quả khác. Bạn kiểm bản kê gốc trước khi điều tra Python.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["Save the original manifest somewhere separate from the copy. Rewrite the line endings of a copy from carriage return plus newline to newline alone, keeping the original intact.","Lưu bản kê gốc riêng khỏi bản sao. Đổi dấu xuống dòng của bản sao từ cặp về đầu dòng và xuống dòng thành chỉ xuống dòng, giữ nguyên tệp gốc."],
    ["Compare the two manifests and then compare the decoded text. Explain which equality a colleague should require for a byte-for-byte reproduction.","So hai bản kê rồi so văn bản đã giải mã. Giải thích đồng nghiệp cần kiểu bằng nhau nào khi muốn tái lập từng byte."]
  ],
  giai: [
    chay(`from pathlib import Path
import hashlib
import json

def manifest(path):
    raw = Path(path).read_bytes()
    return dict(size=len(raw), sha256=hashlib.sha256(raw).hexdigest())

source = Path("noshow.csv").read_bytes()
Path("copy.csv").write_bytes(source.replace(b"\\r\\n", b"\\n"))
print(manifest("copy.csv") == manifest("noshow.csv"))
print(Path("copy.csv").read_text() == Path("noshow.csv").read_text())`, `False
True`, 'python'),
    p("The files differ as byte sequences, but Python's text reader normalizes the line endings. That explains the two different Boolean results. If the aim is to reproduce an exact artifact, restore the original bytes. If the aim is to compare tables, define a separate check for values, types and ordering.", "Hai tệp khác nhau về dãy byte nhưng trình đọc văn bản Python chuẩn hoá dấu xuống dòng. Điều đó giải thích hai kết quả đúng sai khác nhau. Muốn tái lập chính xác artifact thì khôi phục byte gốc. Muốn so bảng thì định nghĩa phép kiểm riêng cho giá trị, kiểu và thứ tự.")
  ],
  tuKiem: [
    [["Why keep the query as well as the snapshot?","Vì sao giữ cả truy vấn lẫn ảnh chụp?"],["One snapshot can support many training sets. The query explains which rows and columns the experiment selected.","Một ảnh chụp có thể tạo nhiều tập học. Truy vấn giải thích thí nghiệm chọn dòng và cột nào."]],
    [["What does a digest mismatch prove?","Mã băm lệch chứng minh gì?"],["The bytes differ from the recorded input. You still need to inspect the contents to learn whether the difference affects training.","Dãy byte khác đầu vào đã ghi. Bạn vẫn phải xem nội dung để biết khác biệt có ảnh hưởng huấn luyện không."]],
    [["Can a manifest recover missing data?","Bản kê khôi phục được dữ liệu mất không?"],["It identifies the expected file. Recovery requires another accessible copy of its contents.","Nó nhận diện tệp cần có. Muốn khôi phục phải có bản nội dung khác còn truy cập được."]],
    [["When would you choose lakeFS?","Khi nào chọn lakeFS?"],["I would consider it for a group of related objects that must move together. A single project with one CSV can start with a much smaller workflow.","Tôi cân nhắc khi có nhóm đối tượng liên quan cần thay đổi cùng nhau. Dự án chỉ có một CSV có thể bắt đầu với quy trình nhỏ hơn."]]
  ],
  phongVan: [
    [["How did you identify the LabFlow dataset?","Bạn nhận diện bộ dữ liệu LabFlow thế nào?"],["“I recorded the byte count and digest, then changed line endings in a copy. The text still matched, which helped me explain why we need to agree on what reproduction means.”","“Em ghi số byte và mã băm rồi đổi dấu xuống dòng trên bản sao. Văn bản vẫn khớp, qua đó em giải thích được vì sao cần thống nhất tái lập nghĩa là gì.”"]],
    [["What would you ask before trusting a remote store?","Bạn hỏi gì trước khi tin kho từ xa?"],["“I would ask a teammate to restore the snapshot from a fresh directory. That tests access and retention as well as the accuracy of the pointer.”","“Em nhờ đồng đội khôi phục ảnh chụp từ thư mục mới. Việc đó kiểm cả quyền truy cập, thời hạn giữ và độ chính xác của tệp trỏ.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-2-2-mlflow-tracking", "2.2 — Experiment tracking with MLflow: params, metrics, artifacts", "2.2 — Theo dõi thí nghiệm với MLflow: tham số, chỉ số, artifact"),
  lien: [
    link("spark-lakehouse", "spark-lh-5-4-time-travel", "Iceberg time travel", "Truy vấn lịch sử Iceberg"),
    link("mlops-llmops", "mlops-2-2-mlflow-tracking", "2.2 — Experiment tracking with MLflow: params, metrics, artifacts", "2.2 — Theo dõi thí nghiệm với MLflow: tham số, chỉ số, artifact")
  ],
});
