import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const switcher = `@app.get("/target")
def target(ready: bool):
    return "new" if ready else "old"
`;
const drain = `@app.get("/stop")
def stop(active: int, elapsed: int):
    return {"stop": active == 0 or elapsed >= 5}
`;
const change = `@app.get("/migration")
def migration(old: bool, copied: bool):
    return {"drop": not old and copied}
`;
export default lesson("fa-10-6-doi-ban-khong-roi", "10.6 — A new version without a lost request", [
  read("Đổi quầy|Changing desks", switcher, [number("/target?ready=false","old"),number("/target?ready=true","new"),number("/target?ready=false","old")], `
Nga thay bản chạy cho trang đăng ký đoàn du lịch. Nhân viên lo khách đang đặt phòng sẽ gặp lỗi. Cô kiểm đường chuyển khách mới.|Nga updates a group booking site. Staff fear failures during booking. She checks where new visitors go.
ready là kết quả kiểm bản mới. old vẫn đang phục vụ.|ready represents new-version health. old is still serving.
Theo điều kiện trong \`GET /target\` rồi ghi ba chuỗi.|Follow the condition in \`GET /target\` and record three strings.
Khi nào chuyển sang new?|When does traffic move to new?
Lượt cuối có nhớ lượt trước không?|Does the last call remember earlier ones?
Lượt đầu chọn old. Khi ready đúng, lượt hai chọn new. Lượt ba lại chọn old vì cờ sai.|The first gives old. With ready \`true\` the second gives new. The last gives old again.
Chuyển ngay lúc khởi động có vẻ nhanh. Khách có thể tới khi bản mới chưa sẵn sàng.|Switching at startup seems fast. Clients can arrive before readiness.
Cờ giả chỉ quyết định lượt mới. Cổng thật cần giữ các yêu cầu cũ đến khi hoàn tất.|This flag selects new traffic only. A real gateway must preserve existing requests.
Bạn chọn new mãi vì đã chuyển một lần. Hàm không giữ trạng thái.|You keep new after switching once. The handler has no memory.
Bạn chọn old khi ready đúng vì nó đang chạy. Cổng ưu tiên bản mới.|You keep old when ready because it works. The gateway prefers new.`),
  exercise("Hạn chờ tắt|Shutdown deadline", drain, [get("/stop?active=2&elapsed=4",{stop:false}),get("/stop?active=0&elapsed=1",{stop:true}),get("/stop?active=1&elapsed=5",{stop:true})], [["elapsed >= 5","elapsed > 5"],["active == 0 or","active == 0 and"],["active == 0","not active"]], `
An thay máy trực kênh radio. Một người nghe giữ kết nối rất lâu. Anh muốn đợi khách rời nhưng không để bản cũ sống mãi.|An updates a radio service. One listener stays connected for hours. He wants to wait without keeping the old service forever.
active là số kết nối còn lại. elapsed là số giây kể từ lúc ngừng nhận khách mới.|active counts remaining connections. elapsed counts seconds since the service stopped admitting visitors.
Viết \`GET /stop\` nhận active và elapsed nguyên không âm.~Trả 200 với \`{"stop": true}\` nếu không còn khách hoặc đã đủ 5 giây, còn lại trả \`false\`.|Write \`GET /stop\` \`with\` nonnegative integer active and elapsed.~Return 200 \`with\` \`{"stop": true}\` when empty or after five seconds, otherwise \`false\`.
Nếu hết khách sớm thì sao?|What if all clients leave early?
Hạn chờ có tính cả mốc 5 không?|Does the deadline include second five?
Còn hai khách lúc 4 giây nên hàm trả \`false\`. Khi tới giây 5, nó báo dừng dù khách còn kết nối.|Two clients remain at second 4 so the handler returns \`false\`. At 5 it allows shutdown even \`with\` a client left.
Chờ hết mọi khách bảo vệ luồng. Một luồng vô hạn sẽ giữ máy cũ mãi.|Waiting for all clients protects streams. An infinite stream keeps the old process alive.
Bài chỉ tính quyết định dừng. Máy thật cần báo khách nối lại và cho tiến trình thời gian dọn dẹp.|The lab only decides when to stop. Real services ask clients to reconnect and allow time for cleanup.
Bạn dùng and để chắc chắn. Khách cuối có thể không rời.|You use and for safety. The last listener may never leave.
Bạn đếm từ khi ứng dụng mở. Hạn bắt đầu lúc ngừng nhận khách.|You count from startup. The deadline starts when admission stops.`),
  fix("Cột cũ|Old column", change, [get("/migration?old=true&copied=true",{drop:false}),get("/migration?old=false&copied=false",{drop:false}),get("/migration?old=false&copied=true",{drop:true})], [["not old and copied","copied"],["not old and copied","not old"],["not old and copied","copied and not old"]], `
Thu đổi cột tên tuyến trong sổ vận tải. Bản cũ vẫn đọc cột cũ sau khi sao chép. Nếu xóa sớm, xe không lấy được tuyến.|Thu renames a route column. The old version still reads it after copying. Removing it early breaks dispatch.
old cho biết còn bản cũ. copied cho biết đã chuyển dữ liệu. Hàm chỉ xét copied.|old means an old version remains. copied means data moved. The handler checks copied alone.
Sửa \`GET /migration\` nhận hai cờ boolean old và copied.~Trả 200 với \`{"drop": true}\` khi đã sao chép và hết bản cũ, còn lại trả \`false\`.|Fix \`GET /migration\` for boolean old and copied.~Return 200 \`with\` \`{"drop": true}\` after copying and retiring old versions, otherwise \`false\`.
Bản nào còn cần cột?|Which version still uses the column?
Kiểm cả dữ liệu và mã chạy.|Check both data and running code.
Lượt đã sao chép nhưng old đúng vẫn trả \`false\`. Khi old sai, hàm mới cho phép bỏ cột.|A copied row \`with\` old \`true\` still gives \`false\`. Once old is \`false\` the column can be removed.
Thấy dữ liệu mới đầy đủ dễ tưởng có thể xóa. Xe dùng bản cũ sẽ mất tuyến.|Complete new data suggests deletion is safe. Old clients lose their routes.
Đây là cờ giả. Nhóm thật cần đợi cả thời gian có thể quay về bản cũ trước khi thu hẹp bảng.|These flags are simulated. Real teams also wait out the rollback window before dropping columns.
Bạn chỉ kiểm old vì đã đổi mã. Dữ liệu có thể chưa chuyển.|You check old alone after deployment. Data may still need copying.
Bạn dùng or để giảm chờ. Một điều kiện chưa đủ.|You use or to reduce waiting. One condition is insufficient.`)
]);
