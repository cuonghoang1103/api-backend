import { lesson, spring } from './_chung.mjs';

export default lesson(import.meta.url, [
  { ...spring(
    "Hai đèn lệch nhau~Conflicting indicators",
    "Máy quầy báo UP ngay cả khi không đọc được kho. Trên bảng Prometheus, ba lần kiểm đều được tính thành công dù lần đầu thất bại.~The desk reports UP even when storage is unreachable. Prometheus counts three successes despite an initial failure.",
    "Sửa Desk để health phản ánh lần kiểm gần nhất. Đếm từng lần theo nhãn result bằng ok hoặc failed. Chạy mvn test và đối chiếu ba test. Bài gọi trực tiếp bean, không cần mở cổng.~Fix Desk so health reflects the latest check. Count each check using result tags ok or failed. Run mvn test and compare all three tests. The lab invokes the bean directly without opening a port.",
    ["Sau false, true, true, trạng thái là UP nhưng failed vẫn bằng 1.~After false, true, true the status is UP but failed remains 1.","DeskTest thử lỗi, phục hồi và đọc dữ liệu từ registry Prometheus.~DeskTest checks failure, recovery and the Prometheus registry."],
    "Xóa bộ đếm khi phục hồi làm mất lịch sử lỗi.~Resetting on recovery erases failures.",
    "Gauge cho biết giá trị hiện tại nhưng không giữ số lần lỗi.~A gauge shows current state but loses the failure count.", /^OBS /, "lab"),
    concept: "HealthIndicator trả trạng thái hiện tại, còn counter của Micrometer cộng dồn số lần xảy ra từng kết quả.~A HealthIndicator reports current state. Micrometer counters accumulate outcomes.",
    guide: ["Máy quầy báo UP ngay cả khi không đọc được kho. Trên bảng Prometheus, ba lần kiểm đều được tính thành công dù lần đầu thất bại.~The desk reports UP even when storage is unreachable. Prometheus counts three successes despite an initial failure.","Một lần lỗi rồi hai lần thành công thì trạng thái và hai số đếm là gì?~What status and counts follow one failure and two successes?","DeskTest thử lỗi, phục hồi và đọc dữ liệu từ registry Prometheus.~DeskTest checks failure, recovery and the Prometheus registry.","Desk có hai quyết định riêng ở check và health.~Desk makes separate decisions in check and health.","Sau false, true, true, trạng thái là UP nhưng failed vẫn bằng 1.~After false, true, true the status is UP but failed remains 1."] }
]);
