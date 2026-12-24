import { ham, modun } from './_agents.mjs';

export default modun('agt-3-5-mcp-http', '3.5 The door of an HTTP server', [
  ham({
    ten: ['Who may knock?', 'Ai được gõ cửa?'], kho: 'MEDIUM', phut: 20, kn: ['HTTP status', 'Origin and Host'],
    mo: ['An MCP server on your computer also gets requests from web pages that you have open. Write `door(headers, hosts, origins, tokens)`, which gives the HTTP status.', 'Máy chủ MCP trên máy bạn cũng nhận được yêu cầu từ những trang web bạn đang mở. Viết `door(headers, hosts, origins, tokens)` trả mã trạng thái HTTP.'],
    yeu: [['Check in this order. `Host` missing or not in `hosts`: 421. `Origin` present and not in `origins`: 403. No valid `Authorization: Bearer <token>`: 401. Otherwise 200.', 'Kiểm theo đúng thứ tự này. `Host` thiếu hoặc không có trong `hosts`: 421. Có `Origin` mà không nằm trong `origins`: 403. Không có `Authorization: Bearer <token>` hợp lệ: 401. Còn lại 200.'], ['Names of headers may be written large or small (`host`, `Host`). So may the word `Bearer`, but not the token.', 'Tên header viết hoa hay thường đều được (`host`, `Host`). Chữ `Bearer` cũng vậy, còn token thì không.'], ['Programs send no `Origin`; that is fine.', 'Các chương trình thường không gửi `Origin`; vậy là bình thường.'], ['Compare whole values: `localhost:8000.evil.example` is not `localhost:8000`.', 'So nguyên cả giá trị: `localhost:8000.evil.example` không phải `localhost:8000`.']],
    dau: `def door(headers, hosts, origins, tokens):
    pass
`,
    giai: `def door(headers, hosts, origins, tokens):
    sent = {name.lower(): value for name, value in headers.items()}
    if sent.get("host") not in hosts:
        return 421
    if "origin" in sent and sent["origin"] not in origins:
        return 403
    word, _, token = sent.get("authorization", "").partition(" ")
    if word.lower() != "bearer" or token not in tokens:
        return 401
    return 200
`,
    ca: [
      ['door({"Host": "localhost:8000", "Authorization": "Bearer t1"}, H, O, T)', ['a program with a token', 'một chương trình có token'], { truoc: 'H, O, T = {"localhost:8000"}, {"https://saomai.example"}, {"t1"}', mong: '200' }],
      ['door({"host": "localhost:8000", "origin": "https://evil.example", "authorization": "Bearer t1"}, H, O, T)', ['a foreign web page, even with a token', 'một trang web lạ, dù có token'], { truoc: 'H, O, T = {"localhost:8000"}, {"https://saomai.example"}, {"t1"}', mong: '403' }],
      ['door({"Host": "localhost:8000"}, H, O, T)', ['no token', 'không có token'], { truoc: 'H, O, T = {"localhost:8000"}, {"https://saomai.example"}, {"t1"}', mong: '401' }],
      ['door({"Host": "localhost:8000.evil.example", "Authorization": "Bearer t1"}, H, O, T)', ['a host that only looks right', 'tên máy chỉ trông giống'], { truoc: 'H, O, T = {"localhost:8000"}, {"https://saomai.example"}, {"t1"}', mong: '421' }],
      ['door({"HOST": "localhost:8000", "Origin": "https://saomai.example", "AUTHORIZATION": "bearer t1"}, H, O, T)', ['our own page, other spelling', 'trang của mình, viết kiểu khác'], { truoc: 'H, O, T = {"localhost:8000"}, {"https://saomai.example"}, {"t1"}', mong: '200' }],
      ['[door({"Host": "localhost:8000", "Authorization": a}, H, O, T) for a in ("t1", "Basic t1", "Bearer T1", "Bearer ", "")]', ['five wrong ways to show a token', 'năm cách đưa token sai'], { truoc: 'H, O, T = {"localhost:8000"}, set(), {"t1"}', mong: '[401, 401, 401, 401, 401]' }],
      ['door({"Origin": "https://evil.example"}, H, O, T), door({"Host": "localhost:8000", "Origin": ""}, H, O, T)', ['everything wrong; an empty origin', 'sai hết; origin rỗng'], { truoc: 'H, O, T = {"localhost:8000"}, set(), {"t1"}', mong: '(421, 403)' }],
    ], an: 3,
    goiY: [['Turn the names of all headers into small letters once, at the beginning.', 'Đổi tên mọi header thành chữ thường một lần, ngay từ đầu.'], ['“Present” is a question about the key, not about the value.', '“Có mặt” là câu hỏi về khoá, không phải về giá trị.']],
    loi: [['`"localhost" in host` or `startswith`: an attacker can register such a name.', '`"localhost" in host` hoặc `startswith`: kẻ tấn công đăng ký được một cái tên như vậy.'], ['`if sent.get("origin") and …`: an empty `Origin` slips through.', '`if sent.get("origin") and …`: `Origin` rỗng lọt qua.']],
    gt: ['127.0.0.1 protects you against other computers, not against pages in your own browser: they are already inside. In real life, compare tokens with `hmac.compare_digest`, and store only their hashes (Lesson 3.5).', '127.0.0.1 che bạn trước máy khác, không che trước các trang trong chính trình duyệt của bạn: chúng đã ở bên trong rồi. Làm thật thì so token bằng `hmac.compare_digest`, và chỉ lưu mã băm (Bài 3.5).'],
    sai: [['so phần đầu', `def door(headers, hosts, origins, tokens):
    s = {k.lower(): v for k, v in headers.items()}
    if not any(s.get("host", "").startswith(h) for h in hosts):
        return 421
    if "origin" in s and s["origin"] not in origins:
        return 403
    w, _, t = s.get("authorization", "").partition(" ")
    return 200 if w.lower() == "bearer" and t in tokens else 401
`], ['origin rỗng', `def door(headers, hosts, origins, tokens):
    s = {k.lower(): v for k, v in headers.items()}
    if s.get("host") not in hosts:
        return 421
    if s.get("origin") and s["origin"] not in origins:
        return 403
    w, _, t = s.get("authorization", "").partition(" ")
    return 200 if w.lower() == "bearer" and t in tokens else 401
`], ['không xem chữ Bearer', `def door(headers, hosts, origins, tokens):
    s = {k.lower(): v for k, v in headers.items()}
    if s.get("host") not in hosts:
        return 421
    if "origin" in s and s["origin"] not in origins:
        return 403
    return 200 if s.get("authorization", "").split(" ")[-1] in tokens else 401
`]],
    dung: [['danh sách phép kiểm', `def door(headers, hosts, origins, tokens):
    def get(name):
        return next((v for k, v in headers.items() if k.casefold() == name), None)

    origin, shown = get("origin"), (get("authorization") or "").split(" ", 1)
    checks = (
        (421, get("host") in hosts),
        (403, origin is None or origin in origins),
        (401, len(shown) == 2 and shown[0].casefold() == "bearer" and shown[1] in tokens),
    )
    for status, fine in checks:
        if not fine:
            return status
    return 200
`]],
  }),
]);
