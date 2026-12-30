import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const routes = `@app.get("/status")
def status():
    return {"ok": True}

@app.get("/draft", include_in_schema=False)
def draft():
    return {"ready": False}
`;
const logger = `from fastapi.responses import JSONResponse

log = []

@app.get("/meter/{code}")
def meter(code: str):
    log.append("fault " + code)
    return JSONResponse({"id": len(log)}, status_code=500)
`;
const secret = `@app.get("/count")
def count(staff: bool):
    if not staff:
        raise HTTPException(403, "denied")
    return {"count": 4}
`;
export default lesson("fa-12-4-lo-loi", "12.4 — Leaking errors, leaking docs, counting by trying", [
  read("Đường ẩn trên bản đồ|Hidden route", routes, [["'/draft' in client.get('/openapi.json').json()['paths']",false],status("/draft",200),status("/status",200)], `
Hạnh soát trang bảo trì trước khi mở cho khách. Đội đã ẩn đường thử khỏi tài liệu, nhưng một đồng nghiệp vẫn mở được bằng liên kết cũ. Hạnh muốn kiểm xem đường đó còn đăng ký trong ứng dụng không.|The maintenance team removed a draft link from its documentation. A colleague still opens the draft using an old bookmark. Hanh checks whether the route itself is still registered.
\`draft\` dùng \`include_in_schema=False\`. Đường \`/status\` giữ cấu hình mặc định.|The draft route opts out of the OpenAPI schema. The status route uses the default setting.
Đọc danh sách đường trong tài liệu rồi lần theo hai lượt gọi trực tiếp. Ghi giá trị đúng sai của phép kiểm đầu và hai mã HTTP.|Inspect the documented paths and then the two direct requests. Record the membership result followed by two status codes.
Tùy chọn trên thay đổi tài liệu hay việc tìm đường?|Does the option control documentation or routing?
Hàm \`draft\` còn decorator đăng ký không?|Is the draft handler still decorated as a route?
Tài liệu bỏ qua \`/draft\` nên phép kiểm đầu trả \`False\`. Khi gọi trực tiếp, FastAPI vẫn tìm được \`draft\` và trả 200. Đường \`/status\` cũng trả 200.|The schema omits \`/draft\`, so the first expression is false. A direct request still reaches the registered handler and gets 200. The status route also returns 200.
Ẩn khỏi tài liệu trông giống đóng cửa vì khách không còn thấy liên kết. Nhưng bất kỳ ai có đường dẫn cũ vẫn đọc được nội dung nháp.|Removing the link looks like removing the feature. Someone who kept the old URL can still view the draft.
Nhóm nên bỏ đăng ký những đường không dùng nữa. Với đường nội bộ cần giữ, hãy kiểm quyền tại chính đường đó và thử bằng tài khoản không có quyền.|Remove obsolete routes from the app. For internal routes that remain, enforce permissions and test with an account that lacks them.
Bạn chọn 404 vì không thấy trong tài liệu. Đường vẫn tồn tại.|You choose 404 because the docs omit it. The route still exists.
Bạn chọn đúng ở lượt đầu vì thấy decorator. Tùy chọn đã loại đường khỏi tài liệu.|You expect a schema entry because of the decorator. The option excludes it.`, {sample:"GET /status"}),
  exercise("Phiếu hỏng máy|Fault ticket", logger, [["GET /meter/a",[500,{id:1}]],["GET /meter/b",[500,{id:2}],"client.get('/meter/a')"],["log",["fault a"],"client.get('/meter/a')"]], [["len(log)","1"],["status_code=500","status_code=200"],["len(log)","log.__len__()"]], `
Dũng bảo trì máy đo độ mặn ở trạm cấp nước. Màn hình hiện cả lời báo kỹ thuật, nhưng khách chỉ cần một số để đọc qua điện thoại. Dũng muốn tra đúng sự cố trong sổ mà không gửi chi tiết máy ra ngoài.|A salinity meter shows technical details on a public screen. Customers need a short number to report over the phone. Dung wants that number to identify the corresponding log entry.
\`log\` là danh sách trống. \`JSONResponse\` cho phép đặt riêng mã HTTP và nội dung phản hồi.|The log starts empty. A \`JSONResponse\` lets you choose the status and the public body.
Viết \`GET /meter/{code}\` nhận mã dạng chuỗi.~Thêm một dòng vào \`log\` gồm chữ \`fault\`, một dấu cách rồi đến mã thiết bị. Trả 500 với JSON chỉ có trường \`id\` bằng số dòng trong \`log\` sau khi thêm. Lỗi đầu tiên nhận \`{"id": 1}\`.|Implement \`GET /meter/{code}\` for a string code.~Append \`fault\`, one space and the code to \`log\`. Return 500 with only \`{"id": 1}\` on the first failure and increment the ID per entry.
Khách cần đọc gì cho Dũng?|What should the caller read to Dung?
Hãy đếm sau khi thêm dòng mới.|Count the entries after logging.
Lượt \`a\` ghi \`fault a\` vào sổ. Độ dài lúc đó là 1 nên máy chỉ gửi số 1 cùng mã 500. Lượt \`b\` tiếp theo nhận số 2.|For \`a\` the handler logs \`fault a\`. The list now has one item, so the public response carries ID 1 and status 500. A subsequent fault gets ID 2.
Gửi nguyên lời lỗi giúp thợ tra nhanh khi thử máy. Nhưng màn hình công cộng sẽ lộ thông tin thiết bị mà khách không cần biết.|The full error helps technicians during testing. On a public screen it reveals internal details that customers do not need.
Số dòng ở đây chỉ có nghĩa trong một tiến trình. Trạm thật cần mã yêu cầu duy nhất và nhật ký giới hạn người đọc để Dũng luôn tìm đúng lỗi.|A list index works within one process. The station needs unique request IDs and restricted logs for reliable support across machines.
Bạn gửi cả \`log\` vì sổ có sẵn. Khách chỉ cần số của lượt hiện tại.|You send the entire log. The customer needs one reference.
Bạn đếm trước khi ghi vì muốn cấp số sớm. Lỗi đầu sẽ mang số 0.|You count before appending. The first ticket becomes zero.`),
  fix("Số lượt nội bộ|Private count", secret, [get("/count?staff=true",{count:4}),error("GET /count?staff=false",403,"denied"),["client.get('/count').status_code",422]], [["if not staff:","if False:"],["403","401"],["if not staff:","if staff is False:"]], `
Tuyết quản lý một xưởng thủ công. Khách tải trang đặt hàng và thấy cả tổng số đơn trong ngày. Cô cần giới hạn số liệu này cho nhân viên vì nó cho biết quy mô bán hàng của xưởng.|A craft shop's order page reveals the day's total sales count. Tuyet wants that figure available only to staff. Hiding it on the screen would still leave it in the response.
\`staff\` mô phỏng quyền đã kiểm. Hàm \`count\` hiện bỏ qua cờ này và trả tổng số 4 cho mọi người.|The flag \`staff\` stands in for verified permission. The current handler returns four regardless of the flag.
Sửa \`GET /count\` nhận query \`staff\` kiểu boolean bắt buộc.~Trả 200 với \`{"count": 4}\` cho nhân viên và 403 với \`{"detail": "denied"}\` khi cờ sai. Thiếu cờ thì để FastAPI trả 422.|Fix \`GET /count\` with required boolean query \`staff\`.~Return 200 with \`{"count": 4}\` for staff and 403 with \`{"detail": "denied"}\` otherwise. Let FastAPI return 422 when the flag is missing.
Hàm cần quyết định quyền trước dòng nào?|Which line must come after the permission check?
Hãy phân biệt cờ sai với việc thiếu hẳn tham số.|Distinguish a false value from a missing parameter.
FastAPI đọc \`staff\` trên URL và chuyển nó thành giá trị đúng sai trước khi gọi hàm. Khi \`staff\` là \`false\`, hàm dừng ở câu 403 trước khi gửi số liệu. Nhân viên nhận số 4, còn lượt thiếu cờ bị từ chối ngay lúc kiểm đầu vào.|FastAPI parses the flag. A visitor gets 403 before the count is returned. Staff get four, while a missing parameter fails validation before the handler runs.
Ẩn con số trong giao diện có vẻ đủ vì khách không còn thấy nó. Tuyết vẫn gửi dữ liệu cho mọi người qua phản hồi HTTP.|Hiding the display looks sufficient. The raw HTTP response would still carry the count to every visitor.
Cờ query chỉ dùng để mô phỏng. Quyền thật phải lấy từ phiên đã kiểm, và nhóm cũng nên tránh mã đơn tăng liên tiếp nếu số lượng đơn cần giữ kín.|The query flag is a stand-in. Real access depends on a verified session. Sequential public order IDs can also reveal sales volume.
Bạn dùng 401 vì bị từ chối. Người dùng đã có danh tính nhưng thiếu quyền.|You use 401 for rejection. The caller is known but lacks permission.
Bạn mặc định \`staff\` đúng để dễ thử. Lượt thiếu cờ phải nhận 422.|You default to staff for testing. Missing input must give 422.`)
]);
