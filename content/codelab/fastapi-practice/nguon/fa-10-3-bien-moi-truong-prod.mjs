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
Huy chuyển máy nhận mẫu sang môi trường thật. Một bản cấu hình bị thiếu. Anh cần biết máy chọn chế độ nào.|Huy moves a sample intake service to production. One setting is missing. He needs to know the selected mode.
settings mô phỏng cấu hình nạp lúc mở máy.|settings simulates startup configuration.
Đọc settings trước từng \`GET /mode\` và ghi ba chuỗi \`JSON\`.|Read settings before each \`GET /mode\` and record three \`JSON\` strings.
Giá trị đầu là gì?|What is the initial value?
get dùng mặc định khi nào?|When does get use its default?
Ban đầu hàm đọc dev. Sau clear, hàm trả prod. Khi có giá trị test, hàm trả test.|Initially the result is dev. After clear it is prod. An explicit test value gives test.
Chọn dev cho mọi lượt vì thấy dữ liệu mẫu dễ gây nhầm. Huy sẽ bỏ qua việc kiểm cấu hình thật.|The sample suggests dev for every call. Huy would miss a production check.
Từ điển chỉ mô phỏng nguồn cấu hình. Máy thật phải từ chối chế độ lạ khi khởi động.|The dictionary models settings. Real startup should reject unknown modes.
Bạn coi clear là xóa ứng dụng. Nó chỉ xóa dữ liệu.|You think clear removes the app. It clears the dictionary.
Bạn tưởng prod luôn thắng vì là mặc định. Khóa có sẵn được ưu tiên.|You expect prod always. Existing keys take priority.`),
  exercise("Máy thiếu chìa|Missing setting", config, checks, [["mode: str = \"prod\"","mode: str = \"dev\""],["bool(key)","False"],["bool(key)","key != ''"]], `
Tú kiểm máy tra cứu trước khi mở cửa. Bản cài thiếu khóa giả lập. Cô cần máy báo lỗi mà không in giá trị khóa.|Tu checks a kiosk before opening. Its test key is missing. The terminal must report the failure without displaying the key.
Hai query mô phỏng cấu hình. Chỉ dùng dữ liệu giả.|Two query values simulate configuration. Use only test values.
Viết \`GET /config\` với mode mặc định prod và key mặc định chuỗi rỗng.~Nếu prod thiếu key, trả 503 với \`{"detail": "missing"}\`.~Còn lại trả 200 với mode và configured kiểu boolean cho biết có key hay không.|Write \`GET /config\` \`with\` mode default prod and key default empty.~For prod without key return 503 \`with\` \`{"detail": "missing"}\`.~Otherwise return 200 \`with\` mode and boolean configured indicating key presence.
Quy tắc nào áp dụng khi thiếu cả hai?|Which rule applies when both are missing?
Hãy chỉ trả trạng thái của key.|Return only key presence.
Hàm nhận key giả test và chọn prod. Vì khóa có mặt, nó trả configured là \`true\` mà không gửi giá trị.|The handler receives test and defaults to prod. It returns configured \`true\` without exposing the value.
Dùng dev mặc định giúp máy mở dễ hơn. Tú sẽ vận hành máy thiếu cấu hình bắt buộc.|Defaulting to dev makes startup easy. Tu could operate without a required setting.
Query chỉ để mô phỏng. Khóa thật lấy từ biến môi trường hoặc tệp khi mở máy, tránh đưa vào URL.|Queries are a simulation. Real keys come from environment or files at startup, away from URLs.
Bạn trả key để tiện kiểm. Khách chỉ cần biết có khóa.|You return key for checking. Clients need presence only.
Bạn bắt buộc key ở mọi chế độ. Bản dev được phép thiếu.|You require key in all modes. Dev may omit it.`),
  fix("Đèn xanh sai|Wrong health light", health, [get("/live",{ok:true}),error("GET /ready",503,"wait"),get("/ready",{ok:true},"db_ok=True")], [["if not db_ok:","if False:"],["503","500"],["if not db_ok:","if db_ok is False:"]], `
Nhi trực hệ thống bán vé xe buýt. Cơ sở dữ liệu ngừng trong ba giây. Máy vẫn nhận khách mới rồi báo lỗi.|Nhi runs bus ticketing. The database stops for three seconds. New customers reach a failing service.
db_ok giả lập kết nối. ready hiện luôn báo thành công.|db_ok simulates connectivity. ready always reports success.
Sửa \`GET /ready\` để trả 503 với \`{"detail": "wait"}\` khi db_ok sai, còn lại trả 200 với \`{"ok": true}\`.~Giữ \`GET /live\` luôn trả 200 với \`{"ok": true}\`.|Fix \`GET /ready\` to return 503 \`with\` \`{"detail": "wait"}\` when db_ok is \`false\` and 200 \`with\` \`{"ok": true}\` otherwise.~Keep \`GET /live\` at 200 \`with\` \`{"ok": true}\`.
Máy còn sống có nhất thiết bán được vé không?|Can a live server always sell tickets?
Hãy kiểm db_ok ở đúng đường.|Check db_ok on the right route.
Khi kho tắt, live vẫn trả 200. ready thấy db_ok sai và báo 503 để cổng dừng chuyển khách.|During a database outage live gives 200. ready sees \`false\` and returns 503 so the gateway stops routing traffic.
Dùng một đèn cho cả hai có vẻ đơn giản. Bản cũ nhận khách dù chưa thể bán vé.|One light for both seems simple. The old route accepts customers it cannot serve.
Biến giả thay cho truy vấn ngắn. Máy thật cần giới hạn thời gian kiểm để tránh làm nghẽn cơ sở dữ liệu.|The flag replaces a short query. Real probes need deadlines to avoid database congestion.
Bạn tắt live vì kho hỏng. Máy vẫn phục vụ được yêu cầu kiểm sống.|You fail live on database errors. The app still handles liveness checks.
Bạn trả 200 với \`false\` vì dễ đọc. Cổng dùng mã HTTP.|You return 200 \`with\` \`false\`. The gateway uses status codes.`)
]);
