import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["LabFlow introduces a Pro plan. A customer upgrades in October, and by November the September chart credits their old bookings to Pro. The finance team wants to know how much business came from people who were already on Pro when they booked. You’ll model the change, test the boundaries and see what a scheduled snapshot can actually establish.",
      "LabFlow ra mắt gói Pro. Một khách nâng cấp tháng Mười, đến tháng Mười Một biểu đồ tháng Chín đã tính các lượt cũ của họ cho Pro. Đội tài chính muốn biết bao nhiêu doanh thu đến từ người đã dùng Pro lúc đặt. Bạn sẽ mô hình hoá lần đổi gói, kiểm ranh giới và xem bản chụp định kỳ thực sự xác nhận được điều gì."],
  noiDung: [
    h("Which version of a person belongs in the report?",
      "Báo cáo cần phiên bản nào của người dùng?"),
    p("The customer can book eleven times while changing plans only once. If you update the plan on the user record, what stops the September report from changing too? A slowly changing dimension (SCD) gives the team a way to decide which changes should affect earlier visits and which should leave a history. Even two changes on the same day need that decision.",
      "Khách có thể đặt mười một lượt mà chỉ đổi gói một lần. Nếu bạn sửa gói ngay trên dòng người dùng, điều gì giữ cho báo cáo tháng Chín khỏi đổi theo? Chiều thay đổi chậm (SCD) giúp đội quyết định thay đổi nào cần áp dụng cho lượt cũ, thay đổi nào phải lưu lại lịch sử. Dù khách đổi gói hai lần trong ngày, bạn vẫn phải quyết định như vậy."),
    p("There is no subscription column in the original files, so add a hypothetical upgrade for user 298 to " + lab[0] + ".",
      "Tệp gốc không có cột gói thuê bao, nên bạn giả lập lần nâng cấp của người dùng 298 trên " + lab[1] + "."),
    p("The customer starts on Free and moves to Pro at midnight on 1 October 2026. We’ll use the time the reservation was made, since the team asked about the plan at purchase. The first query selects four visits in booking order to let us check the result by hand.",
      "Khách bắt đầu ở Free rồi chuyển sang Pro lúc nửa đêm đầu ngày 1 tháng 10 năm 2026. Ta dùng thời điểm đặt vì đội hỏi về gói lúc mua. Truy vấn đầu chọn bốn lượt theo thứ tự đặt để ta kiểm kết quả bằng tay."),
    chay(`python sql.py <<'SQL'
SELECT booking_id, booked_at, starts_at, fee_vnd
FROM read_csv('bookings.csv')
WHERE user_id = 298 AND status = 'completed'
ORDER BY booked_at, booking_id LIMIT 4;
SQL`,
      `booking_id,booked_at,starts_at,fee_vnd
4875,2026-09-08 04:26:00,2026-09-08 16:26:00,30000
1440,2026-09-17 09:49:00,2026-09-19 01:49:00,30000
520,2026-09-17 11:06:00,2026-09-24 22:06:00,30000
1191,2026-10-04 00:46:00,2026-10-08 18:46:00,90000`, 'bash'),
    p("The first three reservations were made in September. Their fees add up to 90,000 đồng, which happens to equal the price of the first October booking alone. If someone switched the report to use visit dates, the effect would depend on how many reservations crossed the upgrade boundary.",
      "Ba lượt đầu được đặt trong tháng Chín. Phí cộng lại là 90.000 đồng, tình cờ bằng giá riêng lượt đầu tháng Mười. Nếu ai đó đổi báo cáo sang ngày dùng phòng, tác động sẽ tuỳ số lượt đặt đi qua ranh giới nâng cấp."),
    h("One row or one row per version?",
      "Một dòng hay mỗi phiên bản một dòng?"),
    p("With SCD Type 1, you overwrite the old plan on the user row. That works for a current mailing list or a spelling correction, because the team wants the latest description everywhere. A historical join on the user identifier then gives every visit the current plan, including visits that predate it.",
      "Với SCD Type 1, bạn ghi đè gói cũ trên dòng người dùng. Cách này hợp danh sách gửi thư hiện tại hoặc sửa lỗi chính tả vì đội muốn dùng mô tả mới nhất ở mọi nơi. Phép nối lịch sử theo mã người dùng khi đó gán gói hiện tại cho mọi lượt, kể cả lượt trước khi có gói ấy."),
    p("With SCD Type 2, you close the old row and open a new one. Both versions keep the same business identifier, while each gets a separate version key that the warehouse assigns, often called a surrogate key. A fact can store that key once the loader has identified the version valid at the relevant time.",
      "Với SCD Type 2, bạn đóng dòng cũ rồi mở dòng mới. Cả hai phiên bản giữ cùng mã nghiệp vụ, còn mỗi phiên bản nhận khoá riêng do kho cấp, thường gọi là khoá thay thế (surrogate key). Fact có thể lưu khoá đó sau khi bộ nạp tìm ra phiên bản có hiệu lực vào thời điểm cần xét."),
    soDo("A[Booking time] --> B[Find valid user version] --> C[Store version key] --> D[Group visits by plan]",
      "A[Giờ đặt] --> B[Tìm phiên bản người dùng có hiệu lực] --> C[Lưu khoá phiên bản] --> D[Gom lượt theo gói]"),
    p("The opening block selects the completed bookings for user 298 once so both calculations start from the same visits. The first branch assigns Pro to every row and totals the fees. The second asks whether the booking predates 1 October, then groups by the resulting label in column two. The final sort lets you compare the models without confusing a change in the distribution with a change in total revenue.",
      "Khối đầu chọn lượt hoàn tất của người 298 một lần để hai phép tính dùng chung dữ liệu. Nhánh đầu gán Pro cho mọi dòng rồi cộng phí. Nhánh sau xét lượt đặt có trước ngày 1 tháng 10 không rồi gom theo nhãn ở cột thứ hai. Bước sắp cuối giúp bạn so hai mô hình mà khỏi nhầm thay đổi cách chia tiền với thay đổi tổng doanh thu."),
    chay(`python sql.py <<'SQL'
WITH visits AS (
  SELECT * FROM read_csv('bookings.csv')
  WHERE user_id = 298 AND status = 'completed'
)
SELECT 'type1' AS model, 'Pro' AS plan, count(*) AS n, sum(fee_vnd) AS fees
FROM visits
UNION ALL
SELECT 'type2', CASE WHEN booked_at < DATE '2026-10-01' THEN 'Free' ELSE 'Pro' END,
       count(*), sum(fee_vnd)
FROM visits GROUP BY 2
ORDER BY model, plan;
SQL`,
      `model,plan,n,fees
type1,Pro,11,630000
type2,Free,3,90000
type2,Pro,8,540000`, 'bash'),
    p("Under Type 1 the report says customers who are now on Pro brought in 630,000 đồng. Under Type 2 the customer made only eight of those bookings while on Pro, worth 540,000 đồng. The other three belong to Free, which is exactly what our manual check predicted.",
      "Theo Type 1, báo cáo nói khách hiện dùng Pro mang về 630.000 đồng. Theo Type 2, khách chỉ đặt tám lượt khi dùng Pro, trị giá 540.000 đồng. Ba lượt còn lại thuộc Free, đúng như phép kiểm bằng tay dự đoán."),
    h("How do we keep a history when the source overwrites it?",
      "Giữ lịch sử thế nào khi nguồn ghi đè?"),
    p("What if the application keeps only the current plan? A dbt snapshot compares the source with the versions it recorded on earlier runs, so the warehouse can remember an upgrade even after the source overwrites Free. This example uses the older SQL syntax, which still works, while new projects can declare snapshots and their sources in YAML from dbt 1.9 onward. Save it as <code>snapshots/user_plans.sql</code> for the exercise below.",
      "Nếu ứng dụng chỉ giữ gói hiện tại thì sao? Snapshot của dbt so nguồn với các phiên bản đã ghi ở lần chạy trước, nên kho vẫn nhớ lần nâng cấp dù nguồn đã ghi đè Free. Ví dụ này dùng cú pháp SQL cũ vẫn chạy được, còn từ dbt 1.9, dự án mới có thể khai snapshot và nguồn bằng YAML. Bạn lưu đoạn này thành <code>snapshots/user_plans.sql</code> để thử bên dưới."),
    mau("sql", `{% snapshot user_plans %}
{{ config(target_schema='history', unique_key='user_id',
          strategy='check', check_cols=['plan']) }}
select user_id, plan from current_plans
{% endsnapshot %}`),
    p("The opening tag names the snapshot and its configuration sends the result to <code>history</code>. The user identifier ties successive observations together, and the check strategy compares just the plan selected by the query. That’s why an email correction won’t create a new version. If the source reliably records every update time, the timestamp strategy can use that field instead.",
      "Thẻ mở đặt tên snapshot, còn cấu hình đưa kết quả vào <code>history</code>. Mã người dùng nối các lần quan sát, còn chiến lược check chỉ so gói mà truy vấn chọn ra. Vì vậy sửa email sẽ không sinh phiên bản mới. Nếu nguồn ghi giờ mọi lần sửa đáng tin cậy, bạn có thể dùng chiến lược timestamp dựa vào trường ấy."),
    p("What happens if user 298 disappears from the source altogether? By default dbt ignores the deletion, so the last plan still looks current. In a project that needs to track departures, <code>hard_deletes: invalidate</code> closes the last version, while <code>new_record</code> adds a row marking the deletion.",
      "Nếu người 298 biến mất hẳn khỏi nguồn thì sao? Mặc định dbt bỏ qua lần xoá nên gói cuối vẫn trông như còn hiệu lực. Với dự án cần theo dõi người rời đi, <code>hard_deletes: invalidate</code> đóng phiên bản cuối, còn <code>new_record</code> thêm dòng đánh dấu đã xoá."),
    p("For the optional dbt run, use a new practice directory with its own <code>labflow.duckdb</code> and a copy of the user CSV. The script clears the practice snapshot table at the start so the same two versions appear on each run. Each call builds a current user table and runs the snapshot command after closing the writing connection. The third call repeats Pro to check that an unchanged value doesn’t create a third version.",
      "Với phần dbt tuỳ chọn, bạn dùng thư mục thực hành mới có <code>labflow.duckdb</code> riêng và bản chép CSV người dùng. Đoạn mã xoá bảng snapshot thực hành ở đầu để mỗi lượt chạy đều hiện cùng hai phiên bản. Mỗi lần gọi dựng bảng người dùng hiện tại rồi chạy lệnh snapshot sau khi đóng kết nối ghi. Lần gọi thứ ba lặp Pro để kiểm giá trị giữ nguyên không sinh phiên bản thứ ba."),
    p("In that directory, create <code>snapshots</code> and put the SQL file above inside it. Save the first YAML block as <code>dbt_project.yml</code> and the second as <code>profiles.yml</code>. The project names the profile and the folder to search, while the profile selects DuckDB and points to the practice file.",
      "Trong thư mục đó, bạn tạo <code>snapshots</code> rồi đặt tệp SQL bên trên vào. Bạn lưu khối YAML đầu là <code>dbt_project.yml</code> và khối sau là <code>profiles.yml</code>. Dự án nêu tên cấu hình kết nối và thư mục cần tìm, còn cấu hình chọn DuckDB rồi trỏ tới tệp thực hành."),
    mau("yaml", `name: labflow
version: '1.0'
profile: labflow
snapshot-paths: ["snapshots"]`),
    mau("yaml", `labflow:
  target: local
  outputs:
    local:
      type: duckdb
      path: labflow.duckdb
      threads: 1`),
    p("Run the next block from the project directory with <code>dbt</code> available on the command path. Set <code>DBT_PROFILES_DIR</code> to the current directory so dbt reads the local profile. The Python call captures the changing log output and stops on an error, leaving just the result of the final check on screen.",
      "Bạn chạy khối tiếp theo từ thư mục dự án khi lệnh <code>dbt</code> đã dùng được. Bạn đặt <code>DBT_PROFILES_DIR</code> thành thư mục hiện tại để dbt đọc cấu hình cục bộ. Lệnh Python thu nhật ký thay đổi theo lần chạy rồi dừng nếu có lỗi, nên màn hình chỉ hiện kết quả kiểm cuối."),
    chay(`export DBT_PROFILES_DIR="$PWD"
python - <<'PY'
import duckdb
import subprocess

def set_plan(plan):
    with duckdb.connect('labflow.duckdb') as db:
        db.execute("""CREATE OR REPLACE TABLE current_plans AS
                      SELECT user_id, 'Free' AS plan FROM read_csv('users.csv')""")
        db.execute("UPDATE current_plans SET plan = ? WHERE user_id = 298", [plan])
    subprocess.run(['dbt', 'snapshot', '--select', 'user_plans'],
                   check=True, stdout=subprocess.PIPE)

with duckdb.connect('labflow.duckdb') as db:
    db.execute("DROP TABLE IF EXISTS history.user_plans")
set_plan('Free')
set_plan('Pro')
set_plan('Pro')
with duckdb.connect('labflow.duckdb') as db:
    print(db.execute("""SELECT plan, dbt_valid_to IS NULL AS current_version
                        FROM history.user_plans WHERE user_id = 298
                        ORDER BY dbt_valid_from""").fetchall())
PY`,
      `[('Free', False), ('Pro', True)]`, 'bash'),
    p("The script first points dbt at the local profile and imports the two Python libraries. Each call to <code>set_plan</code> rebuilds a Free list, changes only user 298 and closes the database before starting dbt, so the two processes don’t compete for write access. After clearing the practice history, the script calls Free, Pro and Pro again, then orders the versions by their start and checks which one remains open.",
      "Đầu tiên đoạn mã trỏ dbt tới cấu hình cục bộ rồi nạp hai thư viện Python. Mỗi lần gọi <code>set_plan</code> dựng lại danh sách Free, sửa riêng người 298 rồi đóng cơ sở dữ liệu trước khi chạy dbt để hai tiến trình khỏi tranh quyền ghi. Sau khi xoá lịch sử thực hành, đoạn mã gọi Free, Pro rồi Pro lần nữa, cuối cùng sắp phiên bản theo lúc bắt đầu và kiểm bản nào còn mở."),
    p("The observed change time comes from the runs in this example, so the script cannot recover the hypothetical October date. For that date you need a source that retained it in the first place.",
      "Giờ đổi quan sát được đến từ lúc chạy trong ví dụ này nên đoạn mã không thể khôi phục ngày tháng Mười giả định. Muốn có ngày ấy, bạn cần nguồn đã giữ nó từ đầu."),
    loi("A developer uses an inclusive end on both versions because midnight looks like a convenient boundary. A booking exactly at midnight then matches twice, doubling its fee. Use an inclusive start and an exclusive end so the new plan owns the boundary.",
      "Lập trình viên lấy cả điểm cuối ở hai phiên bản vì nửa đêm trông như ranh giới thuận tiện. Lượt đặt đúng nửa đêm khi đó khớp hai lần và phí tăng gấp đôi. Bạn lấy cả điểm đầu và loại điểm cuối để gói mới nhận đúng mốc chuyển."),
    h("What happens to facts that arrive out of order?",
      "Chuyện gì xảy ra khi fact tới sai thứ tự?"),
    p("Suppose a September booking arrives in November after the customer has already upgraded. A loader that only looks for the current user row will find Pro, even if the dimension contains the correct history. The loader needs to search by both the business identifier and the time of the booking before it can assign the version key.",
      "Giả sử lượt đặt tháng Chín tới vào tháng Mười Một sau khi khách đã nâng cấp. Bộ nạp chỉ tìm dòng người dùng hiện tại sẽ thấy Pro dù chiều có sẵn lịch sử đúng. Nó cần tìm theo cả mã nghiệp vụ lẫn lúc đặt trước khi gán khoá phiên bản."),
    p("Sometimes the fact arrives first and the corresponding user record arrives a day later. You can hold the fact for another attempt or assign an explicit unknown version and return to it when the dimension catches up. In either design, count unresolved visits and show how much revenue they represent so the analyst can judge the size of the gap.",
      "Đôi khi fact đến trước, còn bản ghi người dùng tương ứng tới sau một ngày. Bạn có thể giữ fact để thử lại hoặc gán phiên bản chưa biết rõ ràng rồi quay lại khi chiều cập nhật kịp. Với cả hai cách, bạn đếm lượt chưa xử lý được và hiện doanh thu tương ứng để chuyên viên đánh giá khoảng thiếu lớn đến đâu."),
    p("Now imagine a correction arrives saying the upgrade happened two days earlier. Closing and opening versions at the new time fixes the lookup, but facts that already store a version key may still point to the wrong row. Revisit bookings in the affected interval and check that the overall revenue remains unchanged while the distribution by plan moves.",
      "Giờ bạn hình dung có bản sửa nói khách nâng cấp sớm hơn hai ngày. Đóng và mở phiên bản ở mốc mới sửa được phép tra cứu, nhưng fact đã lưu khoá phiên bản vẫn có thể trỏ sai dòng. Bạn xét lại lượt đặt trong khoảng bị ảnh hưởng rồi kiểm doanh thu chung vẫn giữ nguyên trong khi phân bố theo gói thay đổi."),
  ],
  may: true, phut: 35,
  viec: [
    ["Use two explicit version rows for user 298 with the October change. Join completed bookings to the version valid when they were made and report counts and fees by plan.",
      "Dùng hai dòng phiên bản rõ ràng cho người dùng 298 với lần đổi tháng Mười. Nối lượt hoàn tất với phiên bản có hiệu lực lúc đặt rồi báo số lượt và phí theo gói."],
    ["Check the number of matching versions for each booking using a left join. Explain what a zero or a two would mean before publishing the report.",
      "Kiểm số phiên bản khớp mỗi lượt bằng phép nối trái. Bạn giải thích số 0 hay 2 nghĩa là gì trước khi công bố báo cáo."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
WITH plans(version_id, user_id, plan, valid_from, valid_to) AS (
  VALUES (1, 298, 'Free', DATE '2026-09-01', DATE '2026-10-01'),
         (2, 298, 'Pro', DATE '2026-10-01', NULL)
)
SELECT p.plan, count(*) AS visits, sum(b.fee_vnd) AS revenue
FROM read_csv('bookings.csv') b JOIN plans p
  ON b.user_id = p.user_id AND b.booked_at >= p.valid_from
 AND (p.valid_to IS NULL OR b.booked_at < p.valid_to)
WHERE b.status = 'completed'
GROUP BY p.plan ORDER BY p.plan;
SQL`,
      `plan,visits,revenue
Free,3,90000
Pro,8,540000`, 'bash'),
    p("The first comparison includes the start, and the second accepts an open end or a booking strictly before the end. The version key distinguishes the two rows even though the person’s identifier is unchanged.",
      "Phép so đầu lấy cả điểm bắt đầu, còn phép sau chấp nhận điểm cuối bỏ ngỏ hoặc lượt đặt sớm hơn hẳn điểm cuối. Khoá phiên bản phân biệt hai dòng dù mã người dùng giữ nguyên."),
    chay(`python sql.py <<'SQL'
WITH plans(user_id, valid_from, valid_to) AS (
  VALUES (298, DATE '2026-09-01', DATE '2026-10-01'),
         (298, DATE '2026-10-01', NULL)
), matches AS (
  SELECT b.booking_id, count(p.user_id) AS n
  FROM read_csv('bookings.csv') b LEFT JOIN plans p
    ON b.user_id = p.user_id AND b.booked_at >= p.valid_from
   AND (p.valid_to IS NULL OR b.booked_at < p.valid_to)
  WHERE b.user_id = 298 AND b.status = 'completed'
  GROUP BY b.booking_id
)
SELECT n AS versions, count(*) AS bookings
FROM matches GROUP BY n ORDER BY n;
SQL`,
      `versions,bookings
1,11`, 'bash'),
    p("All eleven visits find one version. A zero would reveal a gap or a missing user, while two would indicate overlapping periods or duplicate records. Counting the matched key rather than all joined rows exposes the missing case.",
      "Cả mười một lượt tìm được một phiên bản. Số 0 cho thấy khoảng trống hoặc thiếu người dùng, còn số 2 báo thời kỳ chồng nhau hoặc bản ghi trùng. Đếm khoá khớp thay vì mọi dòng sau nối giúp lộ trường hợp thiếu."),
  ],
  tuKiem: [
    [["When is Type 1 appropriate?",
      "Khi nào nên dùng Type 1?"],
     ["Use it when old reports should show the corrected description. A spelling mistake is a good example because it rarely represents a real change of identity.",
      "Bạn dùng khi báo cáo cũ cần hiện mô tả đã sửa. Lỗi chính tả là ví dụ tốt vì hiếm khi thể hiện thay đổi danh tính thật."]],
    [["Why keep a version key?",
      "Vì sao giữ khoá phiên bản?"],
     ["One user identifier can now match several rows. A version key lets a fact refer to one specific description.",
      "Một mã người dùng giờ có thể khớp nhiều dòng. Khoá phiên bản giúp fact trỏ tới một mô tả cụ thể."]],
    [["Which plan owns the exact change time?",
      "Gói nào nhận đúng thời điểm chuyển?"],
     ["The new plan owns it under our interval rule. The old version ends just before that instant for matching purposes.",
      "Gói mới nhận mốc đó theo quy tắc khoảng của ta. Khi xét khớp, phiên bản cũ loại chính thời điểm ấy."]],
    [["Can a daily snapshot see every change?",
      "Bản chụp hằng ngày thấy mọi thay đổi không?"],
     ["A change that reverses between runs can go unseen. A source history is needed if every transition matters.",
      "Thay đổi bị đảo ngược giữa hai lần chạy có thể không được thấy. Nếu cần từng lần chuyển, bạn cần lịch sử từ nguồn."]],
  ],
  phongVan: [
    [["What would you do with a late correction?",
      "Bạn xử lý bản sửa tới muộn thế nào?"],
     ["“I’d find the effective time and rebuild the affected intervals. Then I’d recheck the bookings in those intervals and compare the old and new totals before publishing.”",
      "“Em tìm thời điểm có hiệu lực rồi dựng lại các khoảng bị ảnh hưởng. Sau đó em kiểm lại lượt đặt trong các khoảng ấy và so tổng cũ với tổng mới trước khi công bố.”"]],
    [["How do you choose the time for the join?",
      "Bạn chọn thời điểm nối thế nào?"],
     ["“I’d ask whether the team cares about the plan when the person booked or when they visited. I’d put that choice in the report definition so someone can reproduce it later.”",
      "“Em hỏi đội quan tâm gói lúc đặt hay lúc đến. Em ghi lựa chọn đó vào định nghĩa báo cáo để sau này người khác tái hiện được.”"]],
  ],
  tiep: link("data-engineering", "dataeng-2-4-su-kien", "2.4 — Event data and tracking plans", "2.4 — Dữ liệu sự kiện và kế hoạch tracking"),
  lien: [
    link("data-engineering", "dataeng-2-1-kimball", "2.1 — Dimensional modelling: facts and dimensions", "2.1 — Mô hình chiều: bảng fact và bảng dimension"),
    link("data-engineering", "dataeng-2-2-star-snowflake", "2.2 — Star vs snowflake schemas, and wide tables", "2.2 — Star, snowflake và bảng rộng"),
  ],
});
