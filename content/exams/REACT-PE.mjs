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
   "en": "<p>A drawing tool needs undo and redo. The whole history is kept by one reducer, and the page can be tested without React.</p><p>Implement <code>reduce(state, action)</code>. <code>state</code> is <code>{past, present, future}</code>: two arrays of strings and one string.</p><ul><li><code>{type: \"edit\", value}</code>: append <code>present</code> to <code>past</code>, make <code>value</code> the new <code>present</code>, empty <code>future</code>. Keep only the <b>three newest</b> entries of <code>past</code>.</li><li><code>{type: \"undo\"}</code>: the last entry of <code>past</code> becomes <code>present</code>, and the old <code>present</code> is appended to <code>future</code>.</li><li><code>{type: \"redo\"}</code>: the other way round, with the last entry of <code>future</code>.</li><li>Return the <b>original state object</b> when nothing happens: undo or redo without entries, an edit with the same value, an unknown type.</li><li>Never change the input. At the start, <code>past</code> has at most three entries.</li></ul><p><b>Example.</b> Start with <code>{past: [\"P\"], present: \"Q\", future: []}</code>.</p><ul><li><code>undo</code> gives <code>past</code> empty, <code>present</code> \"P\", <code>future</code> <code>[\"Q\"]</code>.</li><li>Then <code>edit</code> with \"R\" gives <code>past</code> <code>[\"P\"]</code>, <code>present</code> \"R\", <code>future</code> empty. \"Q\" can no longer be restored, because a new edit starts a new line of history.</li><li><code>redo</code> now returns the same object.</li></ul><p><b>Grading (10 parts):</b> edits with the limit of three 3, undo and redo in the right order 3, same object when nothing happens 2, input unchanged 2. <code>push</code> and <code>pop</code> change arrays; use the spread and <code>slice</code>.</p>",
   "vi": "<p>Công cụ vẽ cần hoàn tác và làm lại. Một reducer giữ toàn bộ lịch sử, và có thể kiểm mà không cần React.</p><p>Viết <code>reduce(state, action)</code>. <code>state</code> là <code>{past, present, future}</code>: hai mảng chuỗi và một chuỗi.</p><ul><li><code>{type: \"edit\", value}</code>: thêm <code>present</code> vào cuối <code>past</code>, đặt <code>value</code> làm <code>present</code> mới, làm rỗng <code>future</code>. Chỉ giữ <b>ba mục mới nhất</b> của <code>past</code>.</li><li><code>{type: \"undo\"}</code>: mục cuối của <code>past</code> thành <code>present</code>, và <code>present</code> cũ được thêm vào cuối <code>future</code>.</li><li><code>{type: \"redo\"}</code>: làm ngược lại, với mục cuối của <code>future</code>.</li><li>Trả về <b>chính object state gốc</b> khi không có gì xảy ra: undo hoặc redo mà không có mục nào, edit trùng giá trị, loại action lạ.</li><li>Không bao giờ sửa đầu vào. Lúc bắt đầu, <code>past</code> có nhiều nhất ba mục.</li></ul><p><b>Ví dụ.</b> Bắt đầu với <code>{past: [\"P\"], present: \"Q\", future: []}</code>.</p><ul><li><code>undo</code> cho <code>past</code> rỗng, <code>present</code> là \"P\", <code>future</code> là <code>[\"Q\"]</code>.</li><li>Sau đó <code>edit</code> với \"R\" cho <code>past</code> là <code>[\"P\"]</code>, <code>present</code> là \"R\", <code>future</code> rỗng. Không lấy lại \"Q\" được nữa, vì lần sửa mới mở ra một nhánh lịch sử mới.</li><li>Giờ <code>redo</code> trả về chính object đó.</li></ul><p><b>Cách chấm (10 phần):</b> sửa với giới hạn ba mục 3, undo và redo đúng thứ tự 3, trả đúng object cũ khi không có gì xảy ra 2, không sửa đầu vào 2. <code>push</code> và <code>pop</code> làm đổi mảng; hãy dùng dấu ba chấm và <code>slice</code>.</p>",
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
   "en": "<p>A custom hook reads a value from outside React, for example the connection status. Its effect has one line, <code>useEffect(() =&gt; watch(source, onChange), [source])</code>, and all the work is done by <code>watch</code>.</p><p>Implement <code>watch(source, onChange)</code>. <code>source.read()</code> gives the current value, <code>source.subscribe(listener)</code> returns a function that ends the subscription:</p><ul><li>Subscribe exactly once, then report the current value at once with <code>onChange(value)</code>.</li><li>On every notification read again. Call <code>onChange</code> only if the value differs from the last one <b>reported</b>, compared with <code>Object.is</code>.</li><li>Return a cleanup function. Calling it several times ends the subscription only once.</li><li>After the cleanup nothing is reported any more, even if a late notification arrives.</li><li><code>subscribe</code> does not notify during the call itself, and <code>onChange</code> does not trigger notifications.</li></ul><p><b>Example.</b> The source starts with \"on\". <code>watch</code> reports \"on\" immediately. After that come three notifications with the values \"on\", \"off\", \"off\". Only one more report follows, \"off\". After the cleanup the value changes to \"on\" and the listener is called again: no report.</p><p><b>Grading (10 parts):</b> one subscription and the first report 3, comparison with <code>Object.is</code> 3, cleanup that can be repeated 2, late notifications ignored 2. The first value can be <code>undefined</code>, so <code>previous === undefined</code> does not tell you whether something has been reported yet.</p>",
   "vi": "<p>Một custom hook đọc giá trị nằm ngoài React, ví dụ tình trạng kết nối mạng. Effect của nó chỉ có một dòng, <code>useEffect(() =&gt; watch(source, onChange), [source])</code>, còn mọi việc do <code>watch</code> làm.</p><p>Viết <code>watch(source, onChange)</code>. <code>source.read()</code> cho giá trị hiện tại, <code>source.subscribe(listener)</code> trả về hàm để ngừng đăng ký:</p><ul><li>Đăng ký đúng một lần, rồi báo ngay giá trị hiện tại bằng <code>onChange(value)</code>.</li><li>Mỗi lần có thông báo thì đọc lại. Chỉ gọi <code>onChange</code> nếu giá trị khác với giá trị <b>đã báo</b> lần trước, so bằng <code>Object.is</code>.</li><li>Trả về hàm dọn dẹp. Gọi nó nhiều lần cũng chỉ ngừng đăng ký một lần.</li><li>Dọn dẹp xong thì không báo gì nữa, kể cả khi có thông báo tới muộn.</li><li><code>subscribe</code> không báo ngay trong lúc được gọi, và <code>onChange</code> không gây ra thông báo mới.</li></ul><p><b>Ví dụ.</b> Nguồn bắt đầu với \"on\". <code>watch</code> báo \"on\" ngay. Sau đó có ba thông báo với các giá trị \"on\", \"off\", \"off\". Chỉ có thêm một lần báo, \"off\". Dọn dẹp xong, giá trị đổi thành \"on\" và listener lại được gọi: không báo gì.</p><p><b>Cách chấm (10 phần):</b> một lần đăng ký và lần báo đầu 3, so bằng <code>Object.is</code> 3, dọn dẹp gọi lại nhiều lần được 2, bỏ qua thông báo muộn 2. Giá trị đầu tiên có thể là <code>undefined</code>, nên <code>previous === undefined</code> không cho biết đã báo lần nào chưa.</p>",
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
   "en": "<p>Several components ask for the same record at the same time, and each one sends a request. Build a small cache that shares the work, like the core of TanStack Query.</p><p>Implement <code>createCache(load)</code>, which returns <code>{get, invalidate}</code>. <code>load(account, id)</code> returns a promise, and both parameters are strings:</p><ul><li><code>get(account, id)</code> returns the promise for this pair. While it is pending, further calls get <b>the very same promise</b>.</li><li>A successful result is reused, even if it is <code>null</code>.</li><li>After a failure the next <code>get</code> starts a new request.</li><li><code>invalidate(account, id)</code> removes just this pair at once, also while it is loading.</li><li>A request that was invalidated may still finish for those who are waiting for it. It must <b>never</b> remove or replace a newer entry.</li><li>Different pairs must never share an entry. <code>(\"a:b\", \"c\")</code> and <code>(\"a\", \"b:c\")</code> are different.</li></ul><p><b>Example.</b> <code>get(\"u1\", \"7\")</code> twice in a row calls <code>load</code> once. If this request fails, both callers see the error, and the next <code>get(\"u1\", \"7\")</code> calls <code>load</code> again. If instead <code>invalidate(\"u1\", \"7\")</code> is called while it is loading and then <code>get</code>, a second request starts. When the first one fails afterwards, the second stays in the cache.</p><p><b>Grading (10 parts):</b> pairs kept apart and pending promise shared 3, successes reused and failures retried 3, exact invalidation 2, late failures harmless 2. In the <code>catch</code>, check whether the entry is still <b>yours</b> before deleting it.</p>",
   "vi": "<p>Vài component cùng lúc cần một bản ghi, và cái nào cũng gửi request riêng. Hãy dựng một cache nhỏ để dùng chung, giống phần lõi của TanStack Query.</p><p>Viết <code>createCache(load)</code>, trả về <code>{get, invalidate}</code>. <code>load(account, id)</code> trả về promise, và cả hai tham số là chuỗi:</p><ul><li><code>get(account, id)</code> trả promise của cặp này. Khi nó còn đang chờ, các lời gọi tiếp theo nhận <b>chính promise đó</b>.</li><li>Kết quả thành công được dùng lại, kể cả khi là <code>null</code>.</li><li>Sau khi lỗi, lần <code>get</code> kế tiếp gửi request mới.</li><li><code>invalidate(account, id)</code> xoá ngay đúng cặp này, kể cả khi đang tải.</li><li>Request đã bị invalidate vẫn có thể hoàn tất cho những ai đang chờ nó. Nó <b>không bao giờ</b> được xoá hay thay mục mới hơn.</li><li>Các cặp khác nhau không được chung mục. <code>(\"a:b\", \"c\")</code> và <code>(\"a\", \"b:c\")</code> là hai cặp khác nhau.</li></ul><p><b>Ví dụ.</b> <code>get(\"u1\", \"7\")</code> hai lần liền thì <code>load</code> chỉ được gọi một lần. Nếu request đó hỏng, cả hai nơi gọi đều thấy lỗi, và <code>get(\"u1\", \"7\")</code> kế tiếp gọi <code>load</code> lần nữa. Còn nếu gọi <code>invalidate(\"u1\", \"7\")</code> lúc đang tải rồi <code>get</code>, request thứ hai bắt đầu. Sau đó request đầu có hỏng thì request thứ hai vẫn nằm trong cache.</p><p><b>Cách chấm (10 phần):</b> tách riêng các cặp và dùng chung promise đang chờ 3, dùng lại kết quả thành công và gọi lại khi lỗi 3, invalidate đúng mục 2, lỗi về muộn không gây hại 2. Trong <code>catch</code>, hãy kiểm mục đó có còn là <b>của mình</b> không rồi mới xoá.</p>",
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
   "en": "<p>A task board receives updates over a WebSocket, several per second. The cards are wrapped in <code>memo</code>, so an update must create new objects only for cards that really look different afterwards.</p><p>Implement <code>apply(state, patch)</code>. <code>state</code> is <code>{order, byId}</code>: <code>order</code> is an array of IDs, <code>byId</code> maps each ID to <code>{id, title, rank}</code>. <code>patch</code> is an array of complete records for existing IDs:</p><ul><li>If an ID occurs several times in <code>patch</code>, the <b>last</b> record wins.</li><li>Compare the final record with the one in <code>state</code>. Copy it only if <code>title</code> or <code>rank</code> differs.</li><li>Unchanged records and <code>order</code> remain the same objects.</li><li>If in the end nothing differs, return the original <code>state</code>.</li><li>Never change the input. IDs are ordinary letters and digits; names such as <code>constructor</code> do not occur.</li></ul><p><b>Example.</b> <code>byId</code> contains <code>m = {id: \"m\", title: \"Call\", rank: 1}</code> and <code>n</code>. The patch is <code>[{id: \"m\", title: \"Mail\", rank: 1}, {id: \"m\", title: \"Call\", rank: 1}]</code>. The first record would change the title, the second changes it back. What counts is the final state, so <code>apply</code> returns the original <code>state</code>. If the patch contains only the first record, there is a new <code>state</code>, a new <code>byId</code> and a new <code>m</code>, while <code>n</code> and <code>order</code> are the old objects.</p><p><b>Grading (10 parts):</b> last record wins 3, final values compared 3, unchanged objects reused 2, input not modified 2. First determine the last record for each ID, then compare. Whoever copies while going through the patch copies too much.</p>",
   "vi": "<p>Bảng công việc nhận cập nhật qua WebSocket, mỗi giây vài lần. Các thẻ được bọc trong <code>memo</code>, nên một lần cập nhật chỉ được tạo object mới cho những thẻ thật sự khác đi.</p><p>Viết <code>apply(state, patch)</code>. <code>state</code> là <code>{order, byId}</code>: <code>order</code> là mảng ID, <code>byId</code> ánh xạ mỗi ID sang <code>{id, title, rank}</code>. <code>patch</code> là mảng các bản ghi đầy đủ cho những ID đã có:</p><ul><li>Một ID xuất hiện nhiều lần trong <code>patch</code> thì bản ghi <b>cuối cùng</b> thắng.</li><li>So bản ghi cuối đó với bản trong <code>state</code>. Chỉ chép khi <code>title</code> hoặc <code>rank</code> khác.</li><li>Bản ghi không đổi và <code>order</code> vẫn là object cũ.</li><li>Nếu rốt cuộc không có gì khác, trả về <code>state</code> gốc.</li><li>Không bao giờ sửa đầu vào. ID chỉ gồm chữ và số thường; không có tên như <code>constructor</code>.</li></ul><p><b>Ví dụ.</b> <code>byId</code> có <code>m = {id: \"m\", title: \"Call\", rank: 1}</code> và <code>n</code>. Patch là <code>[{id: \"m\", title: \"Mail\", rank: 1}, {id: \"m\", title: \"Call\", rank: 1}]</code>. Bản ghi đầu đổi tiêu đề, bản ghi sau đổi lại như cũ. Cái được tính là trạng thái cuối, nên <code>apply</code> trả về <code>state</code> gốc. Nếu patch chỉ có bản ghi đầu thì có <code>state</code> mới, <code>byId</code> mới và <code>m</code> mới, còn <code>n</code> và <code>order</code> là object cũ.</p><p><b>Cách chấm (10 phần):</b> bản ghi cuối thắng 3, so theo giá trị cuối 3, dùng lại object không đổi 2, không sửa đầu vào 2. Hãy tìm bản ghi cuối của từng ID trước, rồi mới so. Vừa duyệt patch vừa chép là chép thừa.</p>",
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
   "en": "<p>\"Something went wrong\" helps nobody. Write the one place in the app that turns an HTTP response into a clear result, so that the page can say what happened.</p><p>Implement <code>async decode(response, parse)</code>. <code>response</code> has <code>status</code> (number), <code>contentType</code> (string) and <code>text()</code> (returns a promise). Check in this order:</p><ul><li>Status 204: return <code>{kind: \"empty\"}</code>.</li><li>Any other status outside 200 to 299: return <code>{kind: \"http\", status}</code>.</li><li>Content type is not <code>application/json</code>: return <code>{kind: \"type\"}</code>. Ignore upper and lower case, spaces around the name, and everything after the first <code>;</code>.</li><li>In these three cases do <b>not</b> read the body. Otherwise read it exactly once with <code>text()</code>.</li><li>Reading fails: <code>{kind: \"network\"}</code>. The text is not valid JSON: <code>{kind: \"syntax\"}</code>. <code>parse(value)</code> throws: <code>{kind: \"shape\"}</code>.</li><li>Everything worked: <code>{kind: \"ok\", data}</code>, where <code>data</code> is what <code>parse</code> returned.</li></ul><p><b>Example.</b> Status 200, content type <code>application/json; charset=utf-8</code>, body <code>[1]</code>, and a <code>parse</code> that throws for anything but a string. The JSON is valid, but it is not what the app expects, so the result is <code>{kind: \"shape\"}</code>. With the body <code>[1</code> it would be <code>{kind: \"syntax\"}</code>, and <code>parse</code> would not be called.</p><p><b>Grading (10 parts):</b> status and content type checked before reading 3, the three kinds of failure kept apart 3, <code>data</code> from <code>parse</code> 2, body read once 2. One large <code>try</code> around everything cannot tell the errors apart. And check the type exactly: <code>application/jsonp</code> is not JSON.</p>",
   "vi": "<p>\"Đã có lỗi xảy ra\" chẳng giúp được ai. Hãy viết nơi duy nhất trong ứng dụng đổi một phản hồi HTTP thành kết quả rõ ràng, để trang nói được chuyện gì đã xảy ra.</p><p>Viết <code>async decode(response, parse)</code>. <code>response</code> có <code>status</code> (số), <code>contentType</code> (chuỗi) và <code>text()</code> (trả về promise). Kiểm theo thứ tự này:</p><ul><li>Mã 204: trả <code>{kind: \"empty\"}</code>.</li><li>Mã khác nằm ngoài 200 tới 299: trả <code>{kind: \"http\", status}</code>.</li><li>Kiểu nội dung không phải <code>application/json</code>: trả <code>{kind: \"type\"}</code>. Bỏ qua chữ hoa thường, khoảng trắng quanh tên, và mọi thứ sau dấu <code>;</code> đầu tiên.</li><li>Trong ba trường hợp trên <b>không</b> đọc phần thân. Còn lại thì đọc đúng một lần bằng <code>text()</code>.</li><li>Đọc bị lỗi: <code>{kind: \"network\"}</code>. Chữ không phải JSON hợp lệ: <code>{kind: \"syntax\"}</code>. <code>parse(value)</code> ném lỗi: <code>{kind: \"shape\"}</code>.</li><li>Mọi thứ ổn: <code>{kind: \"ok\", data}</code>, trong đó <code>data</code> là thứ <code>parse</code> trả về.</li></ul><p><b>Ví dụ.</b> Mã 200, kiểu nội dung <code>application/json; charset=utf-8</code>, phần thân <code>[1]</code>, và một <code>parse</code> ném lỗi với mọi thứ không phải chuỗi. JSON hợp lệ, nhưng không phải thứ ứng dụng chờ đợi, nên kết quả là <code>{kind: \"shape\"}</code>. Với phần thân <code>[1</code> thì là <code>{kind: \"syntax\"}</code>, và <code>parse</code> không được gọi.</p><p><b>Cách chấm (10 phần):</b> kiểm mã và kiểu nội dung trước khi đọc 3, tách riêng ba loại lỗi 3, <code>data</code> lấy từ <code>parse</code> 2, đọc phần thân một lần 2. Một khối <code>try</code> lớn bọc tất cả thì không phân biệt được lỗi nào. Và hãy so kiểu cho đúng: <code>application/jsonp</code> không phải JSON.</p>",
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
