import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const switcher = `@app.get("/target")
def target(ready: bool, existing: bool = False):
    if existing:
        return "old"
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
  read("Đổi quầy|Changing desks", switcher, [number("/target?ready=false","old"),number("/target?ready=true","new"),number("/target?ready=true&existing=true","old")], `
Nga đổi phiên bản trang đặt phòng khi một đoàn khách đang thanh toán. Nếu chuyển cả lượt đang chạy sang máy mới, khách có thể mất xác nhận. Cô muốn kiểm cách cổng chọn phiên bản cho từng lượt.|Nga is deploying a booking update while a group is paying. Moving their unfinished request could lose the confirmation. She checks how the gateway handles new and existing work.
\`ready\` cho biết bản mới đã sẵn sàng. \`existing\` đánh dấu yêu cầu đang chạy trên bản cũ, mặc định là sai.|The flag \`ready\` describes the new version. The optional \`existing\` flag marks work already running on the old version.
Đọc điều kiện đầu tiên trong \`target\` rồi xét cờ sẵn sàng nếu cần. Ghi tên bản nhận từng yêu cầu.|Check the first branch in \`target\` before considering readiness. Record the selected version for each request.
Lượt đang chạy có cần xét \`ready\` nữa không?|Does existing work reach the readiness check?
Khi thiếu \`existing\`, hàm dùng giá trị nào?|What is the default for \`existing\`?
Lượt đầu chưa có bản mới sẵn sàng nên chọn \`old\`. Lượt hai là yêu cầu mới và nhận \`new\`. Lượt cuối đã chạy trên bản cũ nên hàm trả \`old\` ngay dù bản mới sẵn sàng.|The first request stays on \`old\` because the replacement is unready. The second new request goes to \`new\`. The last is already in progress and stays on \`old\` despite readiness.
Chuyển mọi lượt ngay khi bản mới khỏe có vẻ nhanh. Khách đang thanh toán sẽ mất trạng thái mà máy cũ giữ cho họ.|Moving everything at readiness looks quick. The group could lose the state held by its original server.
Bài chỉ mô phỏng lựa chọn đích. Cổng thật cần ngừng gửi lượt mới tới bản cũ rồi đợi các lượt đang chạy kết thúc trước khi tắt máy.|The exercise models routing only. A real gateway stops sending fresh requests to the old version and lets existing work finish before shutdown.
Bạn chọn \`new\` cho lượt cuối vì thấy cờ sẵn sàng. Nhánh đầu đã trả kết quả.|You choose the new version on readiness alone. The first branch has already returned.
Bạn giữ \`old\` cho mọi lượt vì máy còn chạy. Yêu cầu mới được chuyển khi bản mới sẵn sàng.|You keep every request on the live old server. New traffic moves once the replacement is ready.`),
  exercise("Hạn chờ tắt|Shutdown deadline", drain, [get("/stop?active=2&elapsed=4",{stop:false}),get("/stop?active=0&elapsed=1",{stop:true}),get("/stop?active=1&elapsed=5",{stop:true})], [["elapsed >= 5","elapsed > 5"],["active == 0 or","active == 0 and"],["active == 0","not active"]], `
An thay máy phát radio trực tuyến. Một người nghe mở kết nối suốt buổi tối nên bản cũ không bao giờ tắt. An muốn chờ khách rời nhưng vẫn có hạn chót để hoàn tất lần đổi máy.|A listener keeps an online radio stream open all evening. The old server never shuts down after deployment. An needs a grace period that ends even if someone stays connected.
\`active\` là số kết nối còn lại. \`elapsed\` đếm giây từ lúc máy ngừng nhận khách mới.|The count \`active\` tracks remaining connections. The clock \`elapsed\` starts when the old service stops taking new listeners.
Viết \`GET /stop\` nhận hai tham số nguyên không âm trên URL là \`active\` và \`elapsed\`.~Trả 200 với \`{"stop": true}\` khi hết khách hoặc đã đủ 5 giây. Nếu chưa, trả \`{"stop": false}\`.|Implement \`GET /stop\` with nonnegative integer query values \`active\` and \`elapsed\`.~Return 200 with \`{"stop": true}\` when empty or at five seconds and beyond. Otherwise return \`{"stop": false}\`.
Nếu khách cuối rời ở giây đầu thì sao?|What if the last listener leaves in the first second?
Hãy xét riêng trường hợp vẫn còn khách ở giây thứ năm.|Test the exact deadline with a listener still connected.
Nếu còn hai khách ở giây thứ 4, cả điều kiện hết khách lẫn điều kiện hết hạn đều sai nên máy chờ tiếp. Nếu không còn khách, hàm cho dừng ngay. Khi tới giây 5, hạn chót cho phép dừng dù vẫn có người nghe.|Two listeners at second four satisfy neither condition. An empty room allows immediate shutdown. At second five the deadline takes effect even if a listener remains.
Đợi mọi khách rời giúp tránh cắt ngang bản tin. Với một luồng liên tục, An có thể phải giữ hai phiên bản cả đêm và hết chỗ cho lần triển khai sau.|Waiting for everyone protects the broadcast. A continuous stream could keep both versions alive all night and leave no room for another rollout.
Cờ này chỉ báo quyết định. Máy thật có thể báo người nghe nối lại và dành thêm thời gian dọn tài nguyên trước khi trình quản lý buộc dừng.|The flag only decides when to stop. A live service can invite reconnection and allow cleanup before a supervisor forces termination.
Bạn dùng \`and\` để chắc cả hai điều kiện đúng. Người nghe cuối có thể không bao giờ rời.|You require both conditions for safety. The last listener may never leave.
Bạn đếm từ lúc máy mở. Hạn chỉ bắt đầu khi ngừng nhận khách.|You count from startup. The grace period starts when new traffic stops.`),
  fix("Cột cũ|Old column", change, [get("/migration?old=true&copied=true",{drop:false}),get("/migration?old=false&copied=false",{drop:false}),get("/migration?old=false&copied=true",{drop:true})], [["not old and copied","copied"],["not old and copied","not old"],["not old and copied","copied and not old"]], `
Thu đổi tên cột tuyến đường trong sổ vận tải. Dữ liệu đã sang cột mới nhưng một số máy chủ vẫn chạy phiên bản cũ. Nếu xóa cột ngay, tài xế sẽ không lấy được lịch chuyến.|Thu is renaming a route column. The data has been copied, but some servers still run the old software. Dropping the column now would leave drivers without schedules.
\`copied\` cho biết đã chuyển dữ liệu. \`old\` cho biết còn bản cũ đang chạy. Hàm hiện chỉ xét kết quả sao chép.|The flag \`copied\` records the data transfer. The flag \`old\` marks a running old version. The current check considers only the copy.
Sửa \`GET /migration\` nhận hai cờ boolean \`old\` và \`copied\`.~Trả 200 với \`{"drop": true}\` chỉ khi đã sao chép xong và không còn bản cũ. Các trường hợp còn lại trả \`{"drop": false}\`.|Fix \`GET /migration\` with boolean \`old\` and \`copied\`.~Return 200 with \`{"drop": true}\` only after the copy is complete and old versions are gone. Otherwise return \`{"drop": false}\`.
Bản cũ còn đọc cột nào?|Which column does the old software still read?
Hãy thử từng trường hợp chỉ có một điều kiện đạt.|Try each case where just one requirement holds.
Khi dữ liệu đã chuyển nhưng \`old\` vẫn đúng, hàm từ chối bỏ cột. Nếu bản cũ đã dừng mà dữ liệu chưa đủ, kết quả cũng sai. Chỉ lượt cuối thỏa cả hai điều kiện.|A completed copy still leaves the column in use while \`old\` is true. Retiring the old app before copying is also insufficient. Only the last call satisfies both requirements.
Kiểm riêng dữ liệu có vẻ đủ vì cột mới đã đầy. Nếu yêu cầu đến máy chủ chạy bản cũ, truy vấn vẫn đọc tên cột đã xóa. Tài xế sẽ gặp lỗi thay vì thấy lịch xe.|A full replacement column looks like proof that migration is done. A request routed to an older server still triggers a query for the missing column. The driver sees an error instead of a schedule.
Các cờ chỉ mô phỏng trạng thái triển khai. Nhóm thật còn cần đợi hết thời gian có thể quay về bản cũ trước khi xóa cấu trúc cũ.|These flags model deployment state. A production team also waits until it no longer needs the old version for rollback.
Bạn chỉ xét \`old\` vì đã đổi mã. Dữ liệu vẫn có thể chưa chuyển hết.|You check only old workers. The copy may still be incomplete.
Bạn dùng \`or\` để rút ngắn thời gian chờ. Một điều kiện chưa đủ để xóa.|You use \`or\` to shorten the wait. Dropping the column requires both checks.`)
]);
