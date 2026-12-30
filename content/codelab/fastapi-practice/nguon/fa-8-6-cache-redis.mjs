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
Nụ in thẻ cho câu lạc bộ cờ. Mỗi khi khách quay lại, quầy có thể tra bản lưu tạm thay vì mở sổ hội viên. Nụ muốn biết sổ gốc đã được mở bao nhiêu lần khi hai người dùng chung máy.|Nu prints chess club badges. The terminal keeps a local copy after a lookup. She wants to see which visits still reach the register when two members share a terminal.
\`fetch\` ghi tên vào \`log\` rồi trả thông tin chủ thẻ. \`badge\` giữ kết quả theo tên trong \`cache\`.|The function \`fetch\` records a name in \`log\` and returns its owner record. The route caches that result by name.
Lần theo từng lượt gọi trong nhóm rồi ghi danh sách \`log\` cuối nhóm. Hãy phân biệt số lượt tra sổ với số lượt gọi API.|Follow the calls in each group and record its final \`log\`. Count register lookups separately from API requests.
Khóa của A có sẵn sau lượt nào?|When does A first have a cached entry?
Khi B đến, hàm kiểm toàn bộ bảng hay chỉ một khóa?|Does the handler check the whole cache or just B's key?
Nhóm đầu tra A nên sổ có \`["A"]\`. Nhóm hai gọi A hai lần nhưng lượt sau dùng bản lưu, nên sổ vẫn chỉ có A. Nhóm ba hỏi thêm B, một khóa mới, nên nhận \`["A", "B"]\`.|The first group logs A. The next group asks twice but the second request uses the cached record, so only A appears. The final group needs a separate lookup for B and logs both names.
Đếm mọi lượt vào cửa có vẻ hợp lý vì mỗi lượt đều trả tên. Nụ sẽ tính thừa số lần tra sổ và có thể mua thêm máy không cần thiết.|Every visit returns a name, so request counts can look like lookup counts. Nu might buy another register terminal for work the cache already handles.
Từ điển này chỉ tồn tại trong một tiến trình. Nếu hai quầy dùng Redis chung, lượt đọc ở quầy thứ hai có thể dùng lại kết quả của quầy thứ nhất.|This dictionary belongs to one worker. With a shared Redis cache, a second desk could reuse the first desk's lookup.
Bạn cộng dồn vì \`log\` nằm ngoài hàm. Mỗi nhóm tạo lại sổ.|You carry over global state. Each group starts a fresh log.
Bạn bỏ B vì bảng đã có dữ liệu. Khóa B vẫn chưa có.|You skip B because the cache is populated. B's own key is missing.`, {sample:"GET /badge/A"}),
  exercise("Bảng giá hoa|Flower prices", warm, [get("/price/a",{value:1}),get("/price/a",{value:1},first),get("/price/a",{value:2},first+"\nclient.delete('/price/a')"),["DELETE /price/b",[200,{ok:true}]]], [["cache.pop(code, None)","cache.pop(code.upper(), None)"],["if code not in cache:","if True:"],["cache.pop(code, None)","if code in cache: del cache[code]"]], `
Xuân báo giá hoa theo từng lô. Giá lô mới đã đổi nhưng máy bán hàng vẫn lấy con số cũ trong bộ nhớ tạm. Cô muốn làm mới đúng lô đó để các quầy khác tiếp tục bán hàng.|Xuan has updated the price of one flower batch. The point of sale keeps quoting the old value. She needs to clear just that entry without forcing every desk to look up prices again.
\`cache\` và \`log\` đang trống. Mỗi lần cần đọc nguồn giả, bạn ghi mã lô vào \`log\` và dùng độ dài mới của sổ làm giá.|The cache and log start empty. A simulated lookup appends the batch code to \`log\` and uses the resulting length as the new price.
Viết \`GET /price/{code}\` nhận mã chuỗi. Nếu chưa có giá, đọc nguồn như trên và lưu vào \`cache\`. Trả 200 với \`{"value": 1}\` ở lượt đầu.~Viết \`DELETE /price/{code}\` để xóa riêng giá đó và trả 200 với \`{"ok": true}\` kể cả khi khóa vắng.|Implement \`GET /price/{code}\` for a string code. On a miss, perform the lookup and cache its value. The first call returns 200 with \`{"value": 1}\`.~Use \`DELETE /price/{code}\` to remove just that entry. Return 200 with \`{"ok": true}\` even if absent.
Lượt đọc nào cần ghi sổ?|Which visit should add a log entry?
Hãy tìm cách xóa khóa mà không báo lỗi khi khóa vắng.|Look for a dictionary operation that tolerates missing keys.
Khi quầy hỏi giá lô \`a\` lần đầu, hàm chưa tìm thấy mã trong \`cache\` nên ghi vào \`log\` và lưu giá 1. Lần sau đã có giá, hàm trả ngay mà không đọc nguồn. Khi Xuân xóa khóa \`a\`, lần đọc kế tiếp phải ghi dòng thứ hai nên quầy nhận giá 2.|The first visit to \`a\` logs one entry and stores 1. The next visit reuses it. After deletion the next lookup adds a second entry and returns 2.
Xóa cả bảng dễ bảo đảm giá cũ biến mất. Nhưng khi hàng trăm lô cùng mất bản lưu, các quầy sẽ quay về hỏi nguồn cùng lúc.|Clearing the entire cache removes the stale price. It also sends every other desk back to the source at once.
Với Redis, một lượt đọc đang chạy có thể ghi lại giá cũ sau khi Xuân xóa khóa. Nhóm có thể gắn phiên bản vào khóa để lần đọc mới không dùng nhầm bản đó.|A slow reader can repopulate Redis with an old price after deletion. A versioned key keeps later readers away from that copy.
Bạn xóa \`log\` vì giá dựa vào nó. Bản cũ vẫn nằm trong \`cache\`.|You clear the log because it determines the price. The cached value survives.
Bạn dùng \`del\` vì thường có giá. Lượt xóa lại sẽ gặp khóa vắng.|You use \`del\` for an existing price. A repeat deletion would fail.`),
  fix("Thẻ hội diễn|Festival badges", shared, [get("/badge/A",{owner:"A"}),get("/badge/B",{owner:"B"},once),["log",["A"],once+"\n"+once]], [["if user not in cache:","if not cache:"],["return cache[user]","return fetch(user)"],["return cache[user]","return cache.get(user)"]], `
Khôi in thẻ tại hội diễn. Máy nhận đoàn đầu tiên rất nhanh nhưng báo lỗi khi đoàn thứ hai tới. Mỗi lần đổi đoàn, nhân viên phải khởi động lại máy và cả hàng đứng chờ.|The first group gets festival badges quickly. The next group gets a lookup error. Khoi has to restart the terminal for every new group.
\`fetch\` ghi tên vào \`log\` rồi trả dữ liệu thẻ. \`badge\` chỉ gọi hàm này khi cả \`cache\` còn trống.|The function \`fetch\` logs the name and returns badge data. The route currently calls it only when the entire cache is empty.
Sửa \`GET /badge/{user}\` để mỗi tên chuỗi có mục riêng. Trả 200 với \`{"owner": "B"}\` cho B ngay cả khi A đã đến trước.~Chỉ gọi \`fetch\` một lần cho mỗi tên trong cùng tiến trình.|Fix \`GET /badge/{user}\` to cache each string name separately. Return 200 with \`{"owner": "B"}\` even after A visits.~Call \`fetch\` once per name within the process.
Sau khi A tới, bảng có những khóa nào?|Which keys exist after A visits?
Hãy kiểm sự có mặt của tên hiện tại trước khi đọc giá trị.|Check membership for the requested name before reading its value.
A làm bảng có một mục. Khi B đến, hàm thấy khóa B còn thiếu nên gọi \`fetch\` rồi lưu kết quả. B quay lại thì hàm lấy bản đã lưu mà không ghi thêm nhật ký.|A fills one cache entry. B's key is absent, so the route calls \`fetch\` and stores the result. A repeat visit finds that entry and adds nothing to the log.
Kiểm bảng trống cho kết quả đúng nếu chỉ thử một khách. Khi nhận đoàn mới, máy bỏ qua bước lấy dữ liệu rồi tra khóa chưa có, khiến Khôi thấy lỗi máy chủ.|An empty-cache check works with a single visitor. The next name skips the lookup and causes a missing-key error.
Nếu lưu câu trả lời của trợ lý, khóa cần phân biệt cả người dùng lẫn câu hỏi. Khi kho tạm hỏng, dịch vụ có thể đọc nguồn trực tiếp để khách vẫn nhận được kết quả.|A cached assistant reply needs a key that includes both user and question. If the cache fails, the service can fall back to the original source.
Bạn luôn gọi \`fetch\` để tránh thiếu dữ liệu. Quầy sẽ tra sổ ở mọi lượt.|You always fetch to avoid misses. Every visit then hits the register.
Bạn dùng một khóa chung vì mẫu thẻ giống nhau. B có thể nhận tên A.|You share a key for identical badge layouts. B may receive A's name.`)
]);
