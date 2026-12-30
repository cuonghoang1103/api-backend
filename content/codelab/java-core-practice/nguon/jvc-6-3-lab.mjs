import { moduleOf } from './_chung.mjs';
import { exercise as ex } from './_mau.mjs';
export default moduleOf(import.meta.url, '6.3 Lab · Thống kê theo nhóm', 'Lab · Thống kê theo nhóm', [

  ex("lab",
    90,
    "Thống kê lượt giao hàng~Delivery analytics",
    "Đội điều phối xem số chuyến và tổng kiện theo vùng. Khi ghép báo cáo từ hai ca trực, số kiện của ca đầu biến mất.~Dispatchers report trips and packages per region. Combining two shifts drops the first shift’s package total.",
    "Bước 1. Bạn nhập ngưỡng số kiện trên một dòng, rồi ghi các cặp tên vùng và số kiện từ 0 đến 1000 trên cùng dòng đó. Bước 2 giữ chuyến đạt hoặc vượt ngưỡng rồi nhóm theo vùng. Bước 3 gom số chuyến, tổng kiện và chuyến lớn nhất bằng Collector tự viết. In mỗi vùng theo thứ tự tên, hoặc EMPTY. Main đối chiếu kết quả tuần tự và song song.~Read a threshold and region, package-count pairs from 0 to 1000. Keep qualifying trips at or above the threshold and group by region. Build a custom Collector for trip count, package sum and maximum. Print regions alphabetically or EMPTY. Main compares sequential and parallel results.",
    ["2 b 4 a 1 a 2 b 7","9 a 3","0 a 0 a 1 a 2","3 z 3 x 5 z 4"],
    {"Trip":"chứa vùng và số kiện~holds region and package count","Report":"lọc và nhóm~filters and groups","Stats":"gom số liệu~accumulates statistics","Summary":"giữ kết quả~holds results"},
    {
"Main.java":`import java.util.ArrayList;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        var input = new Scanner(System.in);
        int threshold = input.nextInt();
        var trips = new ArrayList<Trip>();
        while (input.hasNext()) trips.add(new Trip(input.next(), input.nextInt()));
        var report = Report.build(trips.stream(), threshold);
        if (!report.equals(Report.build(trips.parallelStream(), threshold))) {
            throw new AssertionError();
        }
        if (report.isEmpty()) System.out.println("EMPTY");
        report.forEach((region, result) -> System.out.println(region + " " + result));
    }
}`,
"Trip.java":`record Trip(String region, int packages) {}`,
"Summary.java":`record Summary(long count, long total, int peak) {
    public String toString() {
        return count + " " + total + " " + peak;
    }
}`,
"Report.java":`import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.Stream;

final class Report {
    static TreeMap<String, Summary> build(Stream<Trip> trips, int threshold) {
        //>> return new TreeMap<>();
        return trips.filter(t -> t.packages() >= threshold)
            .collect(Collectors.groupingBy(Trip::region, TreeMap::new, Stats.collector()));
        //<<
    }
}`,
"Stats.java":`import java.util.stream.Collector;

final class Stats {
    private long count;
    private long total;
    private int peak;

    void add(Trip trip) {
        //>> // TODO
        count++;
        total += trip.packages();
        peak = Math.max(peak, trip.packages());
        //<<
    }

    Stats merge(Stats other) {
        //>> return this;
        count += other.count;
        total += other.total;
        peak = Math.max(peak, other.peak);
        return this;
        //<<
    }

    Summary finish() {
        return new Summary(count, total, peak);
    }

    static Collector<Trip, Stats, Summary> collector() {
        return Collector.of(Stats::new, Stats::add, Stats::merge, Stats::finish);
    }
}`
},
    ["Stats","total += other.total;","total = other.total;"],
    "Ngưỡng là 2 nên chuyến 1 kiện của vùng a bị loại. Vùng a còn một chuyến 2 kiện. Vùng b có hai chuyến 4 và 7 kiện, tổng 11 và lớn nhất 7.~a has one trip with two packages. b has two trips totaling 11 with a maximum of 7.",
    ["Lọc trước khi gom để không tạo nhóm trống.~Filter before grouping to avoid empty groups.","Mỗi vùng có bộ đếm riêng. Cộng số chuyến và số kiện, giữ giá trị lớn nhất.~Each region owns an accumulator. Add counts and totals, retaining the maximum.","Ghép hai bộ đếm theo cùng quy tắc. Chuyển sang Summary sau khi ghép.~Merge accumulators by the same rules. Finish into Summary after combining.","Với b, hai bộ đếm có tổng 4 và 7. merge đưa total lên 11 và peak lên 7.~For b the partial sums are 4 and 7. merge raises total to 11 and peak to 7."],
    "Ghi đè tổng làm sai nhóm b ở ca đầu khi ghép.~Overwriting the sum breaks region b in the first merge.",
    "Dùng summarizingInt khi chỉ cần các thống kê có sẵn.~Use summarizingInt for standard statistics.",
    "Không dựa vào thứ tự xử lý của các luồng.~Do not rely on worker scheduling."),

]);
