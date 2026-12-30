import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const shared = `cache = {}
log = []

def fetch(user):
    log.append(user)
    return {"owner": user}

@app.get("/badge/{user}")
def badge(user: str):
    if user not in cache:
        cache[user] = fetch(user)
    return cache[user]
`;
const once = "client.get('/badge/A')";
const warm = `cache = {}
log = []

@app.get("/price/{code}")
def price(code: str):
    if code not in cache:
        log.append(code)
        cache[code] = len(log)
    return {"value": cache[code]}

@app.delete("/price/{code}")
def clear(code: str):
    cache.pop(code, None)
    return {"ok": True}
`;
const first = "client.get('/price/a')";
export default lesson("fa-8-6-cache-redis", "8.6 — Caching with Redis: response caching, invalidation and caching LLM answers", [
  read("Sổ khách quen|Repeat visits", shared, [["log",["A"],once],["log",["A"],once+"\n"+once],["log",["A","B"],once+"\nclient.get('/badge/B')"]], `
Nụ in thẻ cho câu lạc bộ cờ. Máy lưu tạm tên chủ thẻ. Cô muốn đếm số lần phải hỏi sổ gốc.|Nu prints chess club badges. The terminal caches names. She wants to count register lookups.
fetch ghi tên vào log. cache lưu kết quả theo tên.|fetch logs the name. cache stores results by name.
Theo từng lần tra cache rồi ghi log.|Follow cache lookups and record each log.
Lượt nào thiếu dữ liệu?|Which call misses?
Lượt lặp có chạy fetch không?|Does a repeat call run fetch?
Lần đầu ghi A. Hai lần hỏi A vẫn chỉ ghi A. Khi hỏi thêm B thì sổ có A và B.|The first logs A. Two reads of A still log only A. Adding B gives A and B.
Đếm số yêu cầu có vẻ đúng. Nụ sẽ tính thừa lượt tra sổ.|Counting requests seems right. Nu would overcount register reads.
Ở nhiều máy, một cache dùng chung có thể giảm lượt tra. Từ điển này chỉ sống trong một tiến trình.|A shared cache can reduce lookups across servers. This dictionary belongs to one process.
Bạn cộng dồn log vì thấy biến toàn cục. Nhóm mới có sổ mới.|You carry over the global log. Each group starts fresh.
Bạn bỏ B vì cache đã có dữ liệu. Khóa B vẫn thiếu.|You skip B because the cache is populated. B is still missing.`, {sample:"GET /badge/A"}),
  exercise("Bảng giá hoa|Flower prices", warm, [get("/price/a",{value:1}),get("/price/a",{value:1},first),get("/price/a",{value:2},first+"\nclient.delete('/price/a')"),["DELETE /price/b",[200,{ok:true}]]], [["cache.pop(code, None)","pass"],["if code not in cache:","if True:"],["cache.pop(code, None)","if code in cache: del cache[code]"]], `
Xuân báo giá hoa theo lô. Giá mới đã công bố nhưng máy vẫn đọc giá cũ. Cô cần xóa riêng bản lưu của lô vừa đổi.|Xuan quotes flowers by batch. The terminal still sees an old price. She needs to clear a single cached batch.
cache và log đang trống. Mỗi lần đọc nguồn giả, giá bằng số lượt ghi log.|cache and log start empty. Each simulated lookup uses the new log length as price.
Viết \`GET /price/{code}\` để lưu giá theo mã chuỗi, chỉ ghi mã vào log khi thiếu giá. Trả 200 với \`{"value": 1}\` ở lượt đầu.~Viết \`DELETE /price/{code}\` để xóa giá của mã đó và luôn trả 200 với \`{"ok": true}\`.|Write \`GET /price/{code}\` to cache by string code and log the code on a miss. Return 200 \`with\` \`{"value": 1}\` first.~Implement \`DELETE /price/{code}\` to clear that key and always return 200 \`with\` \`{"ok": true}\`.
Lúc nào cần đọc nguồn?|When is a lookup needed?
Xóa khóa vắng có nên báo lỗi không?|Should deleting an absent key fail?
Lượt đầu lưu 1 cho a. Sau khi xóa, lượt đọc mới ghi thêm vào log và trả 2.|The first call stores 1 for a. After deletion a new lookup appends to log and returns 2.
Xóa cả bảng giúp dễ làm mới. Các quầy khác lại phải hỏi nguồn cùng lúc.|Clearing everything refreshes prices. Other desks then query the source together.
\`Redis\` có thể đặt hạn cho từng khóa. Nếu một lượt đọc cũ ghi lại sau khi xóa, nhóm cần kiểm phiên bản giá.|\`Redis\` can expire keys. A stale reader writing after deletion needs a version check.
Bạn xóa log vì giá dựa vào nó. Giá cũ vẫn ở cache.|You clear log because it determines price. The cache remains.
Bạn dùng del trực tiếp vì thường có giá. Khóa vắng sẽ gây lỗi.|You use del directly for existing prices. Missing keys fail.`),
  fix("Thẻ hội diễn|Festival badges", shared, [get("/badge/A",{owner:"A"}),get("/badge/B",{owner:"B"},once),["log",["A"],once+"\n"+once]], [["if user not in cache:","if not cache:"],["return cache[user]","return fetch(user)"],["return cache[user]","return cache.get(user)"]], `
Khôi in thẻ hội diễn. Máy nhớ thẻ đầu tiên rồi báo lỗi khi gặp đoàn khác. Khách mới phải đợi nhân viên khởi động lại.|Khoi prints festival badges. The first badge works but another group gets an error. Staff must restart the desk.
fetch trả chủ thẻ và ghi log. badge chỉ kiểm cache có trống không.|fetch returns the owner and logs it. badge checks only whether cache is empty.
Sửa \`GET /badge/{user}\` để trả 200 với \`{"owner": "B"}\` cho B.~Chỉ gọi fetch một lần cho mỗi tên trong cùng tiến trình.|Fix \`GET /badge/{user}\` to return 200 \`with\` \`{"owner": "B"}\` for B.~Call fetch only once per name in the process.
Cache có dữ liệu đã đủ chưa?|Is any cached data enough?
Kiểm khóa của khách hiện tại.|Check the current visitor's key.
A làm cache có một mục. B chưa có mục riêng nên hàm gọi fetch rồi trả B.|A fills one cache entry. B has no entry, so the handler calls fetch and returns B.
Kiểm bảng trống có vẻ đủ khi chỉ thử A. B sẽ gặp lỗi tra khóa vì giá trị chưa được lưu.|Checking for an empty cache works for A alone. B gets a lookup error because the value is missing.
Khi lưu câu trả lời riêng, khóa cần chứa cả người dùng và nội dung yêu cầu. Nếu \`Redis\` ngừng, ứng dụng nên đọc nguồn trực tiếp.|Private answers need both user and request in the key. If \`Redis\` fails, fall back to the source.
Bạn luôn gọi fetch để tránh lỗi. Sổ gốc lại chịu mọi lượt đọc.|You always call fetch for safety. The register gets every read.
Bạn dùng một khóa chung để tiết kiệm. B có thể nhận thẻ A.|You share a key to save space. B could receive A's badge.`)
]);
