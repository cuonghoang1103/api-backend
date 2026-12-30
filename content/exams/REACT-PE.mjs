import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "react",
 "ten": [
  "React",
  "React"
 ],
 "ngon": "javascript",
 "may": [
  "Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
  "JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM"
 ],
 "duoi": ".js",
 "lenh": "node Q1.js",
 "loai": "PE",
 "thuTu": 10,
 "ma": "PE",
 "tu": 0,
 "den": 14,
 "tenEn": "React · Practical exam",
 "tenVi": "React · Thi thực hành",
 "moTaEn": "Plain JavaScript on Node 22, no packages. Only the logic behind React components is assessed, with no JSX or DOM",
 "moTaVi": "JavaScript thuần trên Node 22, không dùng gói ngoài. Chỉ chấm logic của component React, không chạy JSX hay DOM",
 "cau": [],
 "lap_trinh": [
  {
   "id": "PE-A",
   "ch": 5,
   "nguon": "rx-5-2-reducer",
   "points": 2,
   "en": "<p><b>Chapter 5</b> · <code>history</code></p><p>Implement <code>reduce(state, action)</code> for a drawing tool. State has past and future arrays of strings and a present string. For edit with value different from present, append present to past, keep only its newest three entries, set present to value and clear future. Undo moves the last past item to present and appends the old present to future. Redo does the reverse. Empty undo or redo, repeated edits and unknown types return the original state. Never mutate input. History starts within the limit.</p>",
   "vi": "<p><b>Chương 5</b> · <code>history</code></p><p>Viết <code>reduce(state, action)</code> cho công cụ vẽ. State gồm hai mảng chuỗi past, future và chuỗi present. Với edit có value khác present, thêm present vào cuối past, chỉ giữ ba mục mới nhất, đặt present thành value và xoá future. Undo đưa mục cuối past sang present và thêm present cũ vào cuối future. Redo làm ngược lại. Undo hoặc redo khi rỗng, sửa trùng và action lạ trả state gốc. Không sửa đầu vào. Lịch sử ban đầu nằm trong giới hạn.</p>",
   "cho": "const initial = {past: [], present: \"A\", future: []};",
   "viet": "// history",
   "chay": "let state = initial;\nfor (const step of [\"undo\", \"B\", \"C\", \"D\", \"E\", \"undo\", \"undo\", \"C\", \"redo\", \"undo\", \"X\", \"redo\", \"unknown\"]) {\n  const action = step.length === 1 ? {type: \"edit\", value: step} : {type: step};\n  const next = reduce(state, action);\n  console.log(next.past.join(\"\") + \"|\" + next.present + \"|\" + next.future.join(\"\"), next === state);\n  state = next;\n}\nconsole.log(JSON.stringify(initial));",
   "giai": "function reduce(state, action) {\n  const {past, present, future} = state;\n  if (action.type === \"edit\" && action.value !== present) {\n    return {past: [...past, present].slice(-3), present: action.value, future: []};\n  }\n  if (action.type === \"undo\" && past.length) {\n    return {past: past.slice(0, -1), present: past.at(-1), future: [...future, present]};\n  }\n  if (action.type === \"redo\" && future.length) {\n    return {past: [...past, present], present: future.at(-1), future: future.slice(0, -1)};\n  }\n  return state;\n}",
   "ket_qua": "|A| true\nA|B| false\nAB|C| false\nABC|D| false\nBCD|E| false\nBC|D|E false\nB|C|ED false\nB|C|ED true\nBC|D|E false\nB|C|ED false\nBC|X| false\nBC|X| true\nBC|X| true\n{\"past\":[],\"present\":\"A\",\"future\":[]}",
   "rubric": [
    [
     "part1",
     "Implement edits with bounded history",
     "Thực hiện sửa với lịch sử có giới hạn",
     4
    ],
    [
     "part2",
     "Support undo and redo in order",
     "Hỗ trợ undo và redo đúng thứ tự",
     4
    ],
    [
     "part3",
     "Preserve snapshots and no-op identity",
     "Giữ snapshot và danh tính khi không đổi",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     ".slice(-3)",
     ".slice(-2)"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "past.at(-1)",
     "past[past.length - 1]"
    ]
   ]
  },
  {
   "id": "PE-B",
   "ch": 4,
   "nguon": "rx-4-4-custom-hook",
   "points": 2,
   "en": "<p><b>Chapter 4</b> · <code>subscription</code></p><p>Write <code>watch(source, onChange)</code>, the plain JavaScript setup for a custom hook’s effect. Source has read() and subscribe(listener), returning an unsubscribe function. Subscribe once, then immediately report the current reading. For each notification read again and call onChange only when the reading differs by Object.is from the last reported value. Return an idempotent cleanup. Unsubscribe once, and ignore even late notifications after cleanup. Assume subscribe does not notify synchronously and onChange does not trigger notifications.</p>",
   "vi": "<p><b>Chương 4</b> · <code>subscription</code></p><p>Viết <code>watch(source, onChange)</code>, phần setup bằng JavaScript thuần cho effect của custom hook. Source có read() và subscribe(listener) trả hàm huỷ đăng ký. Đăng ký một lần rồi báo ngay giá trị hiện tại. Mỗi thông báo thì đọc lại, chỉ gọi onChange nếu giá trị khác lần báo trước theo Object.is. Trả cleanup gọi nhiều lần vẫn chỉ huỷ một lần. Bỏ qua cả thông báo muộn sau cleanup. Giả sử subscribe không báo đồng bộ và onChange không kích hoạt thông báo.</p>",
   "cho": "let current;\nlet listener;\nlet subscriptions = 0, removals = 0;\nconst source = {\n  read: () => current,\n  subscribe(fn) {\n    listener = fn;\n    subscriptions++;\n    return () => { removals++; };\n  }\n};",
   "viet": "// subscription",
   "chay": "const stop = watch(source, value => console.log(Object.is(value, -0) ? \"-0\" : String(value)));\nfor (const value of [undefined, NaN, NaN, 0, -0, 5, 5]) {\n  current = value;\n  listener();\n}\nstop();\nstop();\ncurrent = 8;\nlistener();\nconsole.log(subscriptions, removals);",
   "giai": "function watch(source, onChange) {\n  let active = true;\n  let previous;\n  let first = true;\n  function update() {\n    if (!active) return;\n    const value = source.read();\n    if (first || !Object.is(previous, value)) {\n      first = false;\n      previous = value;\n      onChange(value);\n    }\n  }\n  const unsubscribe = source.subscribe(update);\n  update();\n  return () => {\n    if (!active) return;\n    active = false;\n    unsubscribe();\n  };\n}",
   "ket_qua": "undefined\nNaN\n0\n-0\n5\n1 1",
   "rubric": [
    [
     "part1",
     "Subscribe once and report initial data",
     "Đăng ký một lần và báo dữ liệu đầu",
     4
    ],
    [
     "part2",
     "Compare readings with Object.is",
     "So giá trị bằng Object.is",
     4
    ],
    [
     "part3",
     "Make cleanup idempotent and ignore late calls",
     "Cleanup chỉ huỷ một lần và bỏ qua lời gọi muộn",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "!Object.is(previous, value)",
     "previous !== value"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "if (!active) return;",
     "if (active === false) return;"
    ]
   ]
  },
  {
   "id": "PE-C",
   "ch": 6,
   "nguon": "rx-6-2-tanstack",
   "points": 2,
   "en": "<p><b>Chapter 6</b> · <code>cache</code></p><p>Implement <code>createCache(load)</code> returning <code>get(account, id)</code> and <code>invalidate(account, id)</code>. Both keys are strings. Load returns a promise. Share the exact pending promise for concurrent reads of the same pair. Reuse successful results, even null. A rejection must allow a fresh call. Invalidate removes only that pair immediately, even during a load. An old promise can still settle for its original callers but must never modify a newer entry. Do not concatenate keys ambiguously.</p>",
   "vi": "<p><b>Chương 6</b> · <code>cache</code></p><p>Viết <code>createCache(load)</code> trả <code>get(account, id)</code> và <code>invalidate(account, id)</code>. Hai khoá đều là chuỗi. Load trả promise. Lượt đọc đồng thời cùng cặp phải dùng chung chính promise đang chờ. Dùng lại kết quả thành công kể cả null. Khi lỗi phải cho phép gọi mới. Invalidate xoá ngay đúng cặp, kể cả đang tải. Promise cũ vẫn có thể hoàn tất cho bên gọi ban đầu nhưng không được sửa mục mới hơn. Tránh ghép khoá gây nhập nhằng.</p>",
   "cho": "const pending = [];\nfunction load(account, id) {\n  return new Promise((resolve, reject) => pending.push({account, id, resolve, reject}));\n}",
   "viet": "// cache",
   "chay": "(async () => {\n  const {get, invalidate} = createCache(load);\n  const old = get(\"a:b\", \"c\");\n  console.log(old === get(\"a:b\", \"c\"));\n  const other = get(\"a\", \"b:c\");\n  invalidate(\"a:b\", \"c\");\n  const fresh = get(\"a:b\", \"c\");\n  pending[0].reject(new Error(\"old\"));\n  pending[1].resolve(null);\n  pending[2].resolve(7);\n  console.log(await old.catch(e => e.message), await other, await fresh);\n  console.log(get(\"a:b\", \"c\") === fresh, get(\"a\", \"b:c\") === other, pending.length);\n  const bad = get(\"x\", \"y\");\n  pending.at(-1).reject(new Error(\"retry\"));\n  console.log(await bad.catch(e => e.message));\n  const retry = get(\"x\", \"y\");\n  pending.at(-1).resolve(9);\n  console.log(await retry, pending.length);\n})().catch(error => { console.error(error); process.exitCode = 1; });",
   "giai": "function createCache(load) {\n  const entries = new Map();\n  const key = (account, id) => JSON.stringify([account, id]);\n  function get(account, id) {\n    const k = key(account, id);\n    if (entries.has(k)) return entries.get(k);\n    const request = load(account, id).catch(error => {\n      if (entries.get(k) === request) entries.delete(k);\n      throw error;\n    });\n    entries.set(k, request);\n    return request;\n  }\n  function invalidate(account, id) {\n    entries.delete(key(account, id));\n  }\n  return {get, invalidate};\n}",
   "ket_qua": "true\nold null 7\ntrue true 3\nretry\n9 5",
   "rubric": [
    [
     "part1",
     "Isolate pairs and share pending promises",
     "Tách cặp khoá và dùng chung promise đang chờ",
     4
    ],
    [
     "part2",
     "Reuse successes and retry failures",
     "Dùng lại kết quả thành công và thử lại lỗi",
     4
    ],
    [
     "part3",
     "Invalidate precisely and guard late results",
     "Invalidate đúng mục và bảo vệ khỏi kết quả muộn",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "if (entries.get(k) === request) entries.delete(k);",
     "entries.delete(k);"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "JSON.stringify([account, id])",
     "account.length + \":\" + account + id"
    ]
   ]
  },
  {
   "id": "PE-D",
   "ch": 5,
   "nguon": "rx-5-3-zustand",
   "points": 2,
   "en": "<p><b>Chapter 5</b> · <code>normalize</code></p><p>Implement <code>apply(state, patch)</code> for a normalized board. State holds order, an array of unique IDs, and byId, a plain object mapping those IDs to records with id, title and rank. IDs are nonempty alphanumeric strings excluding prototype names. Patch is an array of complete records for existing IDs. Last record wins. Copy only records whose final title or rank differs. Reuse the original order and unchanged records. If nothing changes, return the original state. Never mutate input.</p>",
   "vi": "<p><b>Chương 5</b> · <code>normalize</code></p><p>Viết <code>apply(state, patch)</code> cho bảng state chuẩn hoá. State có order là mảng ID duy nhất và byId là object ánh xạ ID sang bản ghi gồm id, title, rank. ID là chuỗi chữ và số không rỗng, loại tên thuộc prototype. Patch là mảng bản ghi đầy đủ cho ID đã có. Bản ghi cuối cùng thắng. Chỉ sao chép bản ghi có title hoặc rank cuối khác. Dùng lại order và bản ghi không đổi. Nếu không đổi gì trả state gốc. Không sửa đầu vào.</p>",
   "cho": "const a = {id: \"a\", title: \"Red\", rank: 1};\nconst b = {id: \"b\", title: \"Blue\", rank: 2};\nconst state = {order: [\"b\", \"a\"], byId: {a, b}};",
   "viet": "// normalize",
   "chay": "for (const patch of [[], [{...a}], [{...a, rank: 4}, a], [{...b, rank: 3}],\n                     [{...a, title: \"Pink\"}, {...b, rank: 8}, {...a, title: \"Gold\"}]]) {\n  const next = apply(state, patch);\n  console.log(next.byId.a.title, next.byId.b.rank, next === state, next.order === state.order,\n    next.byId.a === a, next.byId.b === b);\n}\nconsole.log(a.title, b.rank);",
   "giai": "function apply(state, patch) {\n  const latest = new Map();\n  for (const row of patch) latest.set(row.id, row);\n  let byId = state.byId;\n  for (const [id, row] of latest) {\n    const old = state.byId[id];\n    if (old.title === row.title && old.rank === row.rank) continue;\n    if (byId === state.byId) byId = {...byId};\n    byId[id] = {...row};\n  }\n  return byId === state.byId ? state : {...state, byId};\n}",
   "ket_qua": "Red 2 true true true true\nRed 2 true true true true\nRed 2 true true true true\nRed 3 false true true false\nGold 8 false true false false\nRed 2",
   "rubric": [
    [
     "part1",
     "Apply last-write-wins by ID",
     "Áp bản ghi cuối theo ID",
     4
    ],
    [
     "part2",
     "Compare final values and preserve references",
     "So giá trị cuối và giữ tham chiếu",
     4
    ],
    [
     "part3",
     "Copy only changed records without mutation",
     "Chỉ sao chép bản ghi đổi, không sửa đầu vào",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "old.title === row.title && old.rank === row.rank",
     "old.title === row.title"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "byId = {...byId};",
     "byId = Object.assign({}, byId);"
    ]
   ]
  },
  {
   "id": "PE-E",
   "ch": 14,
   "nguon": "rx-14-2-api-that",
   "points": 2,
   "en": "<p><b>Chapter 14</b> · <code>decode</code></p><p>Write <code>decode(response, parse)</code> for a frontend API adapter. Response has numeric status, contentType string and async text(). Return {kind:\"empty\"} for 204 without reading. For other non-2xx statuses return {kind:\"http\", status} without reading. For remaining successes accept only application/json, ignoring case, surrounding whitespace and parameters after the first semicolon. Otherwise return {kind:\"type\"} without reading. Read the body exactly once. Return {kind:\"network\"} on read failure, {kind:\"syntax\"} on invalid JSON and {kind:\"shape\"} if the supplied synchronous parser throws. Return {kind:\"ok\", data} with the parser output otherwise.</p>",
   "vi": "<p><b>Chương 14</b> · <code>decode</code></p><p>Viết <code>decode(response, parse)</code> cho lớp đọc API phía frontend. Response có status dạng số, contentType dạng chuỗi và text() bất đồng bộ. Với 204 trả {kind:\"empty\"} không đọc body. Với mã ngoài 2xx trả {kind:\"http\", status} không đọc. Các mã thành công còn lại chỉ nhận application/json, bỏ qua hoa thường, khoảng trắng quanh tên và tham số sau dấu chấm phẩy đầu tiên. Nếu sai trả {kind:\"type\"} không đọc. Đọc body đúng một lần. Trả {kind:\"network\"} khi đọc lỗi, {kind:\"syntax\"} khi JSON sai và {kind:\"shape\"} nếu parser đồng bộ được cấp ném lỗi. Còn lại trả {kind:\"ok\", data} với kết quả parser.</p>",
   "cho": "function parse(value) {\n  if (!Number.isInteger(value?.total)) throw new Error(\"shape\");\n  return value.total;\n}",
   "viet": "// decode",
   "chay": "(async () => {\n  const json = \" Application/JSON ; charset=utf-8\";\n  for (const [status, contentType, body] of [\n    [204, \"\", null], [404, json, \"{}\"], [300, json, \"{}\"], [200, \"text/html\", \"{}\"],\n    [200, \"application/jsonp\", \"{}\"], [201, json, null], [200, json, \"{\"],\n    [200, json, \"{}\"], [200, json, '{\"total\":0}'], [299, json, '{\"total\":7}']\n  ]) {\n    let reads = 0;\n    const response = {status, contentType, async text() {\n      reads++;\n      if (body === null) throw new Error(\"offline\");\n      return body;\n    }};\n    console.log(JSON.stringify(await decode(response, parse)), reads);\n  }\n})().catch(error => { console.error(error); process.exitCode = 1; });",
   "giai": "async function decode(response, parse) {\n  const {status, contentType} = response;\n  if (status === 204) return {kind: \"empty\"};\n  if (status < 200 || status >= 300) return {kind: \"http\", status};\n  const media = contentType.split(\";\")[0].trim().toLowerCase();\n  if (media !== \"application/json\") return {kind: \"type\"};\n  let text;\n  try {\n    text = await response.text();\n  } catch {\n    return {kind: \"network\"};\n  }\n  let value;\n  try {\n    value = JSON.parse(text);\n  } catch {\n    return {kind: \"syntax\"};\n  }\n  try {\n    return {kind: \"ok\", data: parse(value)};\n  } catch {\n    return {kind: \"shape\"};\n  }\n}",
   "ket_qua": "{\"kind\":\"empty\"} 0\n{\"kind\":\"http\",\"status\":404} 0\n{\"kind\":\"http\",\"status\":300} 0\n{\"kind\":\"type\"} 0\n{\"kind\":\"type\"} 0\n{\"kind\":\"network\"} 1\n{\"kind\":\"syntax\"} 1\n{\"kind\":\"shape\"} 1\n{\"kind\":\"ok\",\"data\":0} 1\n{\"kind\":\"ok\",\"data\":7} 1",
   "rubric": [
    [
     "part1",
     "Handle status and media type before reading",
     "Xử lý mã và media type trước khi đọc",
     4
    ],
    [
     "part2",
     "Separate read, syntax and shape failures",
     "Phân biệt lỗi đọc, cú pháp và cấu trúc",
     4
    ],
    [
     "part3",
     "Return parsed values with one body read",
     "Trả giá trị đã parse và chỉ đọc body một lần",
     4
    ]
   ],
   "sai": [
    [
     "Sai điều kiện",
     "status >= 300",
     "status > 300"
    ]
   ],
   "dung": [
    [
     "Cách khác",
     "contentType.split(\";\")[0]",
     "contentType.split(\";\", 1)[0]"
    ]
   ]
  }
 ]
});
