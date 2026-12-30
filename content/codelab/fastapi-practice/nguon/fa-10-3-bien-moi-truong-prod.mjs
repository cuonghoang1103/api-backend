import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const env = `settings = {"mode": "dev"}

@app.get("/mode")
def mode():
    return settings.get("mode", "prod")
`;
const config = `@app.get("/config")
def config(mode: str = "prod", key: str = ""):
    if mode == "prod" and not key:
        raise HTTPException(503, "missing")
    return {"mode": mode, "configured": bool(key)}
`;
const checks = [get("/config?key=test",{mode:"prod",configured:true}),error("GET /config",503,"missing"),get("/config?mode=dev",{mode:"dev",configured:false})];
const health = `db_ok = False

@app.get("/live")
def live():
    return {"ok": True}

@app.get("/ready")
def ready():
    if not db_ok:
        raise HTTPException(503, "wait")
    return {"ok": True}
`;
export default lesson("fa-10-3-bien-moi-truong-prod", "10.3 — Environment variables and secrets in production", [
  read("Chế độ mặc định|Default mode", env, [number("/mode","dev"),number("/mode","prod","settings.clear()"),number("/mode","test","settings['mode']='test'")], `
Huy chuyển máy nhận mẫu từ phòng thử sang quầy chính thức. Một máy thiếu dòng cấu hình chọn chế độ, nên anh lo nó sẽ bật chức năng thử nghiệm cho khách. Anh kiểm giá trị mặc định trước khi mở quầy.|Huy is moving a sample intake kiosk into production. One installation has no mode setting. He checks whether missing configuration could leave test features open to customers.
\`settings\` mô phỏng cấu hình lúc khởi động, ban đầu có \`mode\` bằng \`dev\`. Hàm \`mode\` dùng \`get\` để đọc khóa đó.|The dictionary \`settings\` stands in for startup configuration. It begins with \`mode\` set to \`dev\`. The route looks up that key with a fallback.
Theo các thay đổi trong \`settings\` rồi ghi chuỗi trả về từ mỗi lượt \`GET /mode\`.|Follow changes to \`settings\` and record the string returned by each request.
Khi nào \`get\` dùng đối số thứ hai?|When does \`get\` use its second argument?
Lượt cuối có còn thiếu khóa không?|Is the key missing in the last group?
Lượt đầu có sẵn \`dev\` nên hàm trả giá trị đó. Sau \`clear()\`, từ điển trống nên hàm chọn \`prod\`. Khi nhóm cuối gán \`test\`, giá trị mới lại được ưu tiên.|The first lookup finds \`dev\`. Clearing the dictionary removes the key and activates the \`prod\` default. The last group explicitly sets \`test\`, which takes precedence.
Nhìn dữ liệu mẫu, Huy có thể nghĩ mọi máy thiếu cấu hình sẽ chọn \`dev\`. Nếu dựa vào phỏng đoán ấy, anh sẽ kiểm sai quy trình khởi động.|The sample value can make development mode look like the default. Huy would then test the wrong startup path for the kiosk with missing settings.
Từ điển chỉ mô phỏng nguồn cấu hình. Khi triển khai, nhóm nên từ chối cả giá trị không nhận diện được để một lỗi gõ chữ không âm thầm đổi hành vi.|A dictionary models the configuration source. Real startup should reject unknown values so a typo cannot silently change behavior.
Bạn tưởng \`clear()\` xóa luôn ứng dụng. Nó chỉ xóa các mục trong từ điển.|You think clearing settings removes the app. Only dictionary entries disappear.
Bạn chọn \`prod\` cho mọi lượt vì đó là mặc định. Khóa có sẵn được ưu tiên.|You always choose the default. A present key wins.`),
  exercise("Máy thiếu chìa|Missing setting", config, checks, [["mode: str = \"prod\"","mode: str = \"dev\""],["bool(key)","False"],["bool(key)","key != ''"]], `
Tú nhận bàn giao máy tra cứu trước giờ mở cửa. Bản cài thiếu khóa nhưng trang trạng thái vẫn báo hoạt động. Cô cần phát hiện thiếu cấu hình mà không in giá trị bí mật lên màn hình.|A new kiosk reports healthy despite a missing key. Tu wants to detect incomplete production settings without displaying the secret. She uses dummy values to rehearse the check.
Hai tham số trên URL, \`mode\` và \`key\`, mô phỏng chế độ chạy và khóa truy cập. Chỉ dùng chuỗi thử như \`test\`, vì đường dẫn có thể xuất hiện trong nhật ký.|The query fields represent mock settings. Use dummy text such as \`test\` because URLs can appear in logs.
Viết \`GET /config\` nhận hai chuỗi, \`mode\` mặc định \`prod\` và \`key\` mặc định rỗng.~Nếu \`prod\` thiếu khóa, trả 503 với \`{"detail": "missing"}\`.~Các lượt khác trả 200 với \`mode\` và cờ \`configured\` cho biết khóa có giá trị hay không. Không gửi lại khóa.|Implement \`GET /config\` with string defaults \`prod\` for \`mode\` and empty text for \`key\`.~Return 503 with \`{"detail": "missing"}\` for production without a key.~Otherwise return 200 with the mode and a boolean \`configured\` indicating key presence. Omit the key itself.
Lượt không có query sẽ dùng chế độ nào?|Which mode applies when neither parameter is supplied?
Hãy xét điều kiện từ chối trước khi tạo phản hồi công khai.|Check the refusal rule before building the public response.
Với \`key=test\`, FastAPI chọn chế độ mặc định và hàm thấy khóa có giá trị. Hàm trả \`{"mode": "prod", "configured": true}\` để Tú biết đã có khóa mà không thấy giá trị của nó. Nếu không gửi gì, điều kiện thiếu khóa ở \`prod\` dẫn tới 503.|The call with \`key=test\` defaults to production. The handler detects a key and reports its presence without returning it. With no parameters the production check fails and returns 503.
Mặc định \`dev\` giúp máy thử mở được ngay. Nếu mang lựa chọn đó lên quầy, Tú có thể đưa máy thiếu khóa vào hoạt động mà không thấy cảnh báo.|A development default makes local testing easy. On the kiosk it could hide a missing production key until customers arrive.
Ở đây query chỉ là dữ liệu giả. Dịch vụ thật đọc khóa từ biến môi trường hoặc tệp lúc khởi động và dừng nếu thiếu, trước khi nhận yêu cầu.|These query values are simulated. A real service reads secrets from its environment or a mounted file and stops before accepting requests if a required value is absent.
Bạn trả \`key\` để kiểm nhập đúng. Quầy chỉ cần biết khóa có mặt.|You echo the value to confirm entry. The desk needs only a presence flag.
Bạn bắt buộc khóa ở mọi chế độ vì muốn an toàn. Bản thử \`dev\` được phép thiếu.|You require a key in every mode. Development may omit it.`),
  fix("Đèn xanh sai|Wrong health light", health, [get("/live",{ok:true}),error("GET /ready",503,"wait"),get("/ready",{ok:true},"db_ok=True")], [["if not db_ok:","if False:"],["503","500"],["if not db_ok:","if db_ok is False:"]], `
Nhi trực hệ thống bán vé xe buýt. Khi cơ sở dữ liệu ngừng ba giây, cổng vẫn chuyển khách tới máy không thể bán vé. Cô muốn tạm ngừng nhận khách mới mà không khởi động lại ứng dụng.|A bus ticket service loses its database for three seconds. The gateway keeps sending buyers to a desk that cannot serve them. Nhi needs to pause traffic without restarting a healthy process.
\`db_ok\` giả lập kết nối cơ sở dữ liệu. \`live\` báo tiến trình còn chạy, còn \`ready\` đang báo sẵn sàng bất kể kết nối.|A flag represents database availability. The liveness route reports process health. The readiness route currently ignores that flag.
Sửa \`GET /ready\` để trả 503 với \`{"detail": "wait"}\` khi \`db_ok\` sai. Khi đúng, trả 200 với \`{"ok": true}\`.~Giữ \`GET /live\` luôn trả 200 với \`{"ok": true}\`.|Fix \`GET /ready\` to return 503 with \`{"detail": "wait"}\` when the database flag is false and 200 with \`{"ok": true}\` otherwise.~Keep \`GET /live\` at 200 with \`{"ok": true}\`.
Máy còn trả lời được có nhất thiết bán được vé không?|Can a responding process always sell a ticket?
Hãy phân biệt câu hỏi của bộ quản lý tiến trình với câu hỏi của cổng.|Separate the supervisor's check from the gateway's check.
Khi kho mất kết nối, \`live\` vẫn trả 200 vì ứng dụng còn chạy. \`ready\` thấy cờ sai nên trả 503 để cổng tạm ngừng chuyển khách. Khi cờ bật lại, đường này trả 200.|During the outage the process answers its liveness check. Readiness returns 503 so the gateway can stop sending traffic. When the flag recovers, readiness returns 200 again.
Dùng chung một phép kiểm trông đơn giản. Nếu cả hai đều báo lỗi khi kho tắt, bộ quản lý có thể khởi động lại hàng loạt máy đang khỏe và kéo dài sự cố.|One check seems easier to maintain. Failing liveness on a database outage can restart healthy workers and prolong the disruption.
Ở đây \`db_ok\` thay cho một lần thử kết nối. Trên máy thật, nhóm của Nhi có thể đặt thời hạn cho truy vấn kiểm tra để cổng nhận được câu 503 kịp lúc khi cơ sở dữ liệu treo.|The flag stands in for a short query. Production probes need timeouts so health checks do not add to database congestion.
Bạn luôn báo sẵn sàng vì máy còn chạy. Khách vẫn không mua được vé.|You report readiness whenever the process runs. Ticket sales may still fail.
Bạn trả 200 với cờ sai vì dễ đọc. Cổng dùng mã HTTP để quyết định.|You return 200 with a false flag. The gateway uses the status code.`)
]);
