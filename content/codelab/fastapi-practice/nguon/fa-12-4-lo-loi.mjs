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
Hạnh kiểm trang thử nghiệm của đội bảo trì. Đường nháp biến mất khỏi tài liệu. Cô muốn biết máy còn phục vụ nó không.|Hanh reviews a maintenance app. A draft route disappears from documentation. She wants to know if it still works.
draft đặt \`include_in_schema=False\`. status dùng mặc định.|draft sets \`include_in_schema=False\`. status uses the default.
Theo đăng ký route rồi ghi kết quả kiểm tài liệu và hai mã HTTP.|Trace route registration and record the schema check and two HTTP codes.
Tài liệu và bảng đường dẫn có giống nhau không?|Are documentation and routing identical?
Hàm draft còn được đăng ký không?|Is draft still registered?
Tài liệu không có draft nên lượt đầu cho \`false\`. \`GET /draft\` vẫn nhận 200. \`GET /status\` cũng nhận 200.|The schema omits draft so the first result is \`false\`. \`GET /draft\` still gets 200. \`GET /status\` also gets 200.
Ẩn tài liệu có vẻ như đã đóng cửa. Hạnh vẫn có thể nhận dữ liệu nháp.|Hiding docs looks like removal. Hanh can still get draft data.
Khi triển khai, nhóm phải kiểm quyền tại đường thật. Nếu không dùng nữa, hãy bỏ đăng ký route.|Production needs access checks on the actual route. Remove unused routes.
Bạn chọn 404 vì không thấy trong docs. Route vẫn tồn tại.|You choose 404 because docs omit it. The route still exists.
Bạn chọn \`true\` vì có decorator. Tùy chọn schema loại đường này.|You choose \`true\` for a decorator. The schema setting excludes it.`, {sample:"GET /status"}),
  exercise("Phiếu hỏng máy|Fault ticket", logger, [["GET /meter/a",[500,{id:1}]],["GET /meter/b",[500,{id:2}],"client.get('/meter/a')"],["log",["fault a"],"client.get('/meter/a')"]], [["len(log)","1"],["status_code=500","status_code=200"],["len(log)","log.__len__()"]], `
Dũng bảo trì máy đo nồng độ muối. Màn hình hiện cả thông báo kỹ thuật. Khách chỉ cần số để trình báo.|Dung maintains a salt meter. The screen shows internal details. Customers only need a number to report.
log là danh sách lỗi trống. \`JSONResponse\` tạo phản hồi có mã tùy chọn.|log starts empty. \`JSONResponse\` can set the status.
Viết \`GET /meter/{code}\` nhận chuỗi.~Ghi fault nối dấu cách và code vào log. Trả 500 chỉ với \`{"id": 1}\` cho lỗi đầu, tăng theo số dòng.|Write \`GET /meter/{code}\` \`with\` a string code.~Log fault, a space and code. Return 500 \`with\` only \`{"id": 1}\` for the first fault and increment per entry.
Khách cần trường nào?|What should customers see?
Đếm sau khi ghi sổ.|Count after logging.
Hàm ghi fault a rồi đếm một dòng. Khách nhận 500 kèm mã 1 để báo cho Dũng.|The handler logs fault a and counts one line. Customers get 500 and ID 1 for Dung.
Gửi lời lỗi giúp tìm nguyên nhân nhanh. Nhưng thông tin nội bộ sẽ hiện trên màn hình công cộng.|Sending details helps debugging. It also exposes internal data on a public screen.
Bài dùng số dòng giả. Máy thật nên gắn mã yêu cầu và giới hạn người đọc nhật ký.|This uses mock line numbers. Real services should attach request IDs and restrict log access.
Bạn trả cả log vì có sẵn. Máy cần đúng một mã.|You return the log because it exists. The screen needs one number.
Bạn đếm trước khi ghi. Lỗi đầu sẽ mang mã 0.|You count before logging. The first ID becomes zero.`),
  fix("Số lượt nội bộ|Private count", secret, [get("/count?staff=true",{count:4}),error("GET /count?staff=false",403,"denied"),["client.get('/count').status_code",422]], [["if not staff:","if False:"],["403","401"],["if not staff:","if staff is False:"]], `
Tuyết quản lý số đơn hàng thủ công. Trang khách cũng đọc được tổng số đơn. Cô muốn giữ số liệu trong nội bộ.|Tuyet manages craft orders. Visitors can read the total. She needs the count kept internal.
staff mô phỏng quyền đã kiểm. Hàm đang bỏ qua cờ này.|staff represents verified permission. The handler ignores it.
Sửa \`GET /count\` nhận staff boolean bắt buộc.~Trả 200 với \`{"count": 4}\` cho nhân viên, còn lại trả 403 với \`{"detail": "denied"}\`.|Fix \`GET /count\` \`with\` required boolean staff.~Return 200 \`with\` \`{"count": 4}\` for staff and 403 \`with\` \`{"detail": "denied"}\` otherwise.
Ai được đọc?|Who may read?
Hãy kiểm quyền nhân viên trước khi trả số liệu.|Check the flag first.
Với staff sai, hàm dừng ở 403. Với staff đúng, hàm trả tổng là 4.|\`False\` stops at 403. \`True\` returns a count of four.
Bỏ số liệu khỏi giao diện giúp trang gọn. Khách vẫn có thể đọc phản hồi từ API.|Hiding the number cleans up the page. The API reply still exposes it.
Cờ query chỉ là giả. Quyền thật phải lấy từ phiên, và mã đơn công khai cũng cần tránh tiết lộ số lượng.|The query flag is simulated. Real rights come from a session. Public order IDs should also avoid revealing totals.
Bạn trả 401 vì bị từ chối. Người dùng đã được xác thực.|You use 401 for rejection. Identity is already known.
Bạn mặc định staff đúng để dễ thử. Lượt thiếu cờ phải báo 422.|You default staff to \`true\` for tests. A missing flag must give 422.`)
]);
