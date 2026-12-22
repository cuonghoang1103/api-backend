/** Testing · 10B.6 — Mock nói được gì · viết một mock nhỏ từ hợp đồng · HTTPie = và := (đáp án do api.js trả lời thật). */
import { cs, jsBai, modun, q, bang1, c, pre } from './_pm.mjs';
import { createApi } from './_postman/api.js';

const de1 = cs({
  ten: { en: 'What can a mock tell you? Seven situations', vi: 'Mock nói được gì cho bạn? Bảy tình huống' },
  kho: 'EASY', phut: 12,
  en: 'The mobile team starts before the backend exists. You run Prism from the OpenAPI contract, and later point the same collection at the real API.',
  vi: 'Nhóm mobile bắt đầu khi backend chưa có. Bạn chạy Prism từ hợp đồng OpenAPI, rồi về sau trỏ cùng collection đó vào API thật.',
  cau: [
    q('c1', [`The contract declares only types and patterns, no examples. The mock answers a booking from the year 1898 that ends at 28:44. What is wrong?`, `Hợp đồng chỉ khai kiểu và pattern, không có ví dụ. Mock trả một lượt đặt năm 1898, kết thúc lúc 28:44. Sai ở đâu?`],
      ['Nothing in the mock: the contract needs examples', 'Prism is broken: a mock must never answer with an impossible date', 'The clock of the machine is wrong', 'The mock has copied the data of another project'],
      ['28:44 really matches ^[0-2][0-9]:[0-5][0-9]$. A mock can only be as realistic as the contract it reads.', '28:44 đúng là khớp ^[0-2][0-9]:[0-5][0-9]$. Mock chỉ giống thật được tới mức hợp đồng nó đọc.']),
    q('c2', [`You send ${c('"start": "09:15"')} to the mock. It answers ${c('201')} and the body says 09:00. Why?`, `Bạn gửi ${c('"start": "09:15"')} cho mock. Nó trả ${c('201')} và body ghi 09:00. Vì sao?`],
      ['It returns the saved example; it does not know the 30-minute rule', 'It rounds the time down to the 30-minute grid, as the real API does for students', 'It created the booking and corrected the time', 'It read the request wrongly, because the JSON was invalid'],
      ['The example in the contract is a 09:00 booking and the mock sends it to everybody. The real API answers 422 OFF_GRID.', 'Ví dụ trong hợp đồng là một lượt lúc 09:00 và mock gửi nó cho tất cả mọi người. API thật trả 422 OFF_GRID.']),
    q('c3', [`The app must show a message when the slot is taken. How do you get a ${c('409')} from the mock?`, `App phải hiện thông báo khi khung giờ đã có người. Làm sao để mock trả ${c('409')}?`],
      [`Send the header ${c('Prefer: code=409')}`, 'Book the same slot twice', 'Wait until two people use the mock at the same time', `Send ${c('"status": 409')} in the body`],
      ['The mock keeps no state, so booking twice gives 201 twice. The header asks for the example of that status.', 'Mock không giữ trạng thái nên đặt hai lần thì cả hai lần đều 201. Header đó xin đúng ví dụ của mã trạng thái này.']),
    q('c4', ['The collection runs against the mock: 10 of 43 assertions are red. Which group do they belong to?', 'Collection chạy vào mock: 10 trong 43 assertion đỏ. Chúng thuộc nhóm nào?'],
      ['Rules and permissions, such as overlap and admin only', 'Wrong field names and wrong types in the bodies of the answers', 'Slow answers of more than 500 ms', 'Requests that the network lost'],
      ['Shapes and types come from the contract, so those checks are green. Whatever depends on who asks or what happened before needs the real API.', 'Hình dạng và kiểu lấy từ hợp đồng nên các phép kiểm đó xanh. Thứ gì phụ thuộc người hỏi là ai hay trước đó đã xảy ra gì thì cần API thật.']),
    q('c5', ['"Admin lists all contains our booking" is green against the mock. Is that good news?', '"Admin lists all contains our booking" xanh khi chạy với mock. Đó có phải tin tốt không?'],
      ['No: the generated id happens to be 1, the same id the collection saved', 'Yes: the mock has stored the booking from the earlier request', 'Yes: the mock checked that the caller is an admin', 'No: a green test against a mock always means that the test is wrong'],
      ['The mock stores nothing and does not know roles. The ids agree by luck; add an example to the contract and the test is green on purpose.', 'Mock không lưu gì và không biết vai trò. Hai id trùng nhau nhờ may; thêm ví dụ vào hợp đồng thì test xanh có chủ ý.']),
    q('c6', ['The real API is finished. Now you want to notice when it drifts away from the contract. What do you start?', 'API thật đã xong. Giờ bạn muốn biết khi nó lệch dần khỏi hợp đồng. Bạn chạy cái gì?'],
      ['Prism as a proxy in front of the real API, with the same collection', 'The mock again, this time with one example for every status in the contract', 'The mock and the real API on the same port', 'A second collection without tests'],
      ['The proxy forwards every request and validates requests and responses against the contract. A renamed field appears as a violation.', 'Proxy chuyển tiếp mọi request và kiểm cả request lẫn phản hồi theo hợp đồng. Một trường bị đổi tên sẽ hiện ra thành vi phạm.']),
    q('c7', ['The contract with the customer forbids request data in a third-party cloud, and the team wants to review requests in pull requests. Which tool fits best?', 'Hợp đồng với khách cấm đưa dữ liệu request lên đám mây bên thứ ba, và nhóm muốn duyệt request trong pull request. Công cụ nào hợp nhất?'],
      [`Bruno: one ${c('.bru')} text file per request in the repository`, 'A public Postman workspace', 'A Postman mock server in the cloud, with real data in its examples', 'Screenshots of the requests in the ticket'],
      ['Bruno keeps everything in the repository and needs no account, and a changed assertion is a one-line diff.', 'Bruno giữ mọi thứ trong repo, không cần tài khoản, và đổi một assertion là diff một dòng.']),
  ],
  goiY: [['Shape or behaviour? A mock knows the first and has none of the second.', 'Hình dạng hay hành vi? Mock biết cái thứ nhất và không có cái thứ hai.'], ['Ask what the mock would answer to a different person with the same request.', 'Hỏi: cùng request đó mà người khác gửi thì mock trả gì.']],
  loi: [['Reporting "all green against the mock" as if the rules were tested.', 'Báo "chạy với mock xanh hết" như thể luật đã được kiểm.'], ['Making the mock smarter and smarter until it is a second backend with its own bugs.', 'Làm mock thông minh dần tới khi nó thành backend thứ hai với lỗi của riêng nó.']],
  kn: ['mock server', 'example', 'validating proxy', 'Prefer header'],
});

const HD = `{
  paths: {
    'POST /api/bookings': {
      security: true,
      required: ['lab', 'date', 'start', 'end', 'seats'],
      examples: { 201: { id: 1, lab: 'BE-201' }, 401: { error: 'UNAUTHENTICATED' }, 409: { error: 'OVERLAP' }, 422: { error: 'OFF_GRID' } },
    },
    'GET /api/health': { examples: { 200: { status: 'ok' } } },
  },
}`;
const HD1 = HD.replace(/\s+/g, ' ');
const de2 = jsBai({
  ten: { en: 'Build a tiny mock server from a contract', vi: 'Dựng một mock server tí hon từ hợp đồng' },
  kho: 'HARD', phut: 35,
  en: `<p>Write ${c('mock(contract, request)')}, the heart of a mock server. The contract is a shortened form of OpenAPI:</p>
${pre(HD)}
<p>${c('request')} has ${c('method')}, ${c('path')}, ${c('headers')} (names in lower case) and sometimes ${c('body')} (an object). Return ${c('{ code, body }')} by these steps, in this order:</p>
<ol><li>an unknown route: ${c('404')} with ${c('{ error: "NO_ROUTE" }')};</li>
<li>${c('security: true')} and no ${c('authorization')} header starting with ${c('Bearer ')}: the 401 example;</li>
<li>a header ${c('prefer: code=409')}: the example of that status, if the contract has one;</li>
<li>a missing required field in the body: the 422 example;</li>
<li>otherwise the example with the lowest status from 200 to 299.</li></ol>
<p>Your mock does not read the values of the fields. That is not a mistake; it is what a mock is.</p>`,
  vi: `<p>Viết ${c('mock(contract, request)')}, phần lõi của một mock server. Hợp đồng là dạng rút gọn của OpenAPI:</p>
${pre(HD)}
<p>${c('request')} có ${c('method')}, ${c('path')}, ${c('headers')} (tên viết thường) và đôi khi có ${c('body')} (một object). Trả ${c('{ code, body }')} theo các bước sau, đúng thứ tự:</p>
<ol><li>route lạ: ${c('404')} với ${c('{ error: "NO_ROUTE" }')};</li>
<li>${c('security: true')} mà không có header ${c('authorization')} bắt đầu bằng ${c('Bearer ')}: ví dụ của 401;</li>
<li>có header ${c('prefer: code=409')}: ví dụ của mã đó, nếu hợp đồng có;</li>
<li>body thiếu một trường bắt buộc: ví dụ của 422;</li>
<li>còn lại: ví dụ có mã nhỏ nhất trong khoảng 200 tới 299.</li></ol>
<p>Mock của bạn không đọc giá trị các trường. Đó không phải thiếu sót; mock là như thế.</p>`,
  yc: [['code is a number.', 'code là số.'], ['A Prefer code that the contract does not have is ignored.', 'Mã trong Prefer mà hợp đồng không có thì bỏ qua.']],
  dau: `function mock(contract, request) {
  const route = contract.paths[request.method + ' ' + request.path];
  // TODO: unknown route, security, Prefer, required fields
  return { code: 201, body: route.examples[201] };
}
`,
  giai: `function mock(contract, request) {
  const route = contract.paths[request.method + ' ' + request.path];
  if (!route) return { code: 404, body: { error: 'NO_ROUTE' } };
  const headers = request.headers || {};
  const example = (code) => ({ code: Number(code), body: route.examples[code] });

  if (route.security && !(headers.authorization || '').startsWith('Bearer ')) return example(401);

  const wanted = /code=(\\d{3})/.exec(headers.prefer || '');
  if (wanted && route.examples[wanted[1]] !== undefined) return example(wanted[1]);

  const body = request.body || {};
  if ((route.required || []).some((field) => body[field] === undefined)) return example(422);

  const ok = Object.keys(route.examples).map(Number).filter((code) => code >= 200 && code < 300);
  return example(Math.min(...ok));
}
`,
  cases: [
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer x' }, body: { lab: 'BE-201', date: '2026-12-01', start: '09:15', end: '11:00', seats: 20 } })`, moTa: ['09:15 is off the grid, the mock says 201', '09:15 lệch lưới, mock vẫn trả 201'] },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer x', prefer: 'code=409' }, body: { lab: 'BE-201', date: '2026-12-01', start: '09:00', end: '11:00', seats: 20 } })`, moTa: ['Prefer: code=409', 'Prefer: code=409'] },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: {}, body: { lab: 'BE-201' } })`, moTa: ['No token comes before a bad body', 'Thiếu token được xét trước body sai'] },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer x' }, body: { lab: 'BE-201', seats: 500 } })`, moTa: ['Required fields are missing', 'Thiếu trường bắt buộc'] },
    { goi: `mock(${HD1}, { method: 'GET', path: '/api/health', headers: {} })`, an: true },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { prefer: 'code=409' }, body: {} })`, an: true, moTa: ['Prefer without a token', 'Có Prefer mà không có token'] },
    { goi: `mock(${HD1}, { method: 'GET', path: '/api/login', headers: { prefer: 'code=201' } })`, an: true },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer x', prefer: 'code=409' }, body: { lab: 'BE-201' } })`, an: true, moTa: ['Prefer comes before the check of the body', 'Prefer được xét trước body'] },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { authorization: 'Basic x' }, body: {} })`, an: true, moTa: ['Another kind of authorization', 'Kiểu xác thực khác'] },
    { goi: `mock(${HD1}, { method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer x', prefer: 'code=418' }, body: { lab: '', date: '', start: '', end: '', seats: 0 } })`, an: true, moTa: ['Unknown Prefer code; empty values are present values', 'Mã Prefer lạ; giá trị rỗng vẫn là có mặt'] },
    { goi: `mock({ paths: { 'GET /x': { examples: { 404: { e: 1 }, 204: { n: 1 }, 200: { ok: true } } } } }, { method: 'GET', path: '/x' })`, an: true, moTa: ['Two successful examples, no headers at all', 'Hai ví dụ thành công, không có headers'] },
  ],
  sai: [
    ['Prefer xét trước bảo mật', "if (route.security && !(headers", "if (route.security && !headers.prefer && !(headers"],
    ['kiểm truthy: 0 và chuỗi rỗng bị coi là thiếu', 'body[field] === undefined', '!body[field]'],
    ['nhận mọi header authorization', "!(headers.authorization || '').startsWith('Bearer ')", '!headers.authorization'],
    ['xét body trước Prefer', "if (wanted && route.examples[wanted[1]] !== undefined)", "if (wanted && !(route.required || []).some((f) => (request.body || {})[f] === undefined) && route.examples[wanted[1]] !== undefined)"],
    ['mã lạ trong Prefer', 'if (wanted && route.examples[wanted[1]] !== undefined)', 'if (wanted)'],
    ['luôn trả ví dụ 201', 'return example(Math.min(...ok));', 'return example(201);'],
  ],
  goiY: [['Write one early return for each step; the order of the returns is the order of the list.', 'Mỗi bước là một lệnh return sớm; thứ tự các return chính là thứ tự trong danh sách.'], ['The keys of an object are strings. Turn the code into a number only when you return it.', 'Khoá của object là chuỗi. Chỉ đổi mã thành số lúc trả về.']],
  loi: [['Checking the 30-minute grid in the mock: now there are two implementations of the rule, and they will disagree one day.', 'Kiểm lưới 30 phút ngay trong mock: giờ luật có hai bản cài đặt và một ngày nào đó chúng lệch nhau.'], ['Using !body[field] for "missing": 0 seats is a wrong value, not a missing one.', 'Dùng !body[field] để hỏi "thiếu": 0 chỗ là giá trị sai, không phải giá trị thiếu.']],
  gt: ['About fifteen lines are enough for a useful mock, because it only needs the shapes. Compare the first case with the real API: 201 here, 422 OFF_GRID there. That difference is exactly what a collection finds when you switch the base URL from the mock to the backend.', 'Chừng mười lăm dòng là đủ cho một mock dùng được, vì nó chỉ cần hình dạng. So ca đầu tiên với API thật: ở đây 201, ở kia 422 OFF_GRID. Đó chính là thứ collection tìm ra khi bạn đổi baseUrl từ mock sang backend.'],
  kn: ['mock server', 'contract', 'Prefer: code'],
});

/* đáp án bảng HTTPie: dựng body đúng như HTTPie (= chuỗi, := JSON thô) rồi hỏi API thật */
const api = createApi();
const token = JSON.parse(api({ method: 'POST', path: '/api/login', headers: {}, body: '{"username":"an","password":"labflow-demo"}' }).text).token;
const NEN = { lab: 'BE-501', date: '2026-12-02', start: '09:00', end: '10:00', seats: 12 };
let phong = 500;
const DONG = ['seats=12', 'seats:=12', `seats:='"12"'`, 'seats:=0', 'seats:=12.5', 'role=ADMIN seats:=12', 'start=09:15 seats:=12'].map((d) => {
  const body = { ...NEN, lab: 'BE-' + (++phong) };
  delete body.seats;
  let kieu = '';
  for (const t of d.split(' ')) {
    const m = /^(\w+)(:?=)(.*)$/.exec(t);
    body[m[1]] = m[2] === ':=' ? JSON.parse(m[3].replace(/^'|'$/g, '')) : m[3];
    if (m[1] === 'seats') kieu = typeof body.seats;
  }
  const r = api({ method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
  return { d, kieu, status: String(r.code) };
});
const de3 = cs({
  ten: { en: 'HTTPie in a script: = or := ?', vi: 'HTTPie trong script: = hay := ?' },
  kho: 'MEDIUM', phut: 10, loai: 'table',
  en: `Each row replaces the last part of this command; the lab is free every time and ${c('$T')} is a valid token:${pre('http --ignore-stdin --check-status POST :43180/api/bookings \\\n  "Authorization:Bearer $T" lab=BE-501 date=2026-12-02 start=09:00 end=10:00 …')}With ${c('key=value')} HTTPie sends a JSON string, with ${c('key:=value')} it sends raw JSON; a later value for the same key wins. What type does ${c('seats')} have in the body, and which status does the API answer?`,
  vi: `Mỗi hàng thay phần cuối của lệnh này; lần nào phòng cũng trống và ${c('$T')} là token hợp lệ:${pre('http --ignore-stdin --check-status POST :43180/api/bookings \\\n  "Authorization:Bearer $T" lab=BE-501 date=2026-12-02 start=09:00 end=10:00 …')}Với ${c('key=value')} HTTPie gửi chuỗi JSON, với ${c('key:=value')} nó gửi JSON thô; cùng một khoá thì giá trị viết sau thắng. ${c('seats')} trong body có kiểu gì, và API trả mã nào?`,
  bang: [bang1('b1', ['Fill in both columns.', 'Điền cả hai cột.'],
    [{ ma: 'd', ten: 'end of the command' }, { ma: 'kieu', ten: 'type of seats', luaChon: ['string', 'number'] }, { ma: 'st', ten: 'status', luaChon: ['201', '400', '422'] }],
    DONG.map((x) => ({ o: { d: x.d }, a: { kieu: x.kieu, st: x.status } })),
    ['seats=12 sends "12": the schema wants a number, so 400. := with quotes that reach HTTPie (the single quotes protect them from the shell) is a string again. 0 and 12.5 are numbers but not allowed values: still 400. An unknown key such as role is refused by the strict schema. 09:15 is well formed and breaks a rule, so it is 422, not 400. The statuses come from running the API.', 'seats=12 gửi "12": schema cần số nên 400. := mà ngoặc kép tới được HTTPie (nháy đơn che chúng khỏi shell) thì lại là chuỗi. 0 và 12.5 là số nhưng không phải giá trị cho phép: vẫn 400. Khoá lạ như role bị schema chặt từ chối. 09:15 đúng dạng nhưng trái luật nên là 422, không phải 400. Các mã này do chạy API mà có.'])],
  goiY: [['Write down the JSON body for each row first; the status follows from it.', 'Viết ra body JSON của từng hàng trước; mã trạng thái suy ra từ đó.'], ['400 means "I cannot accept this request as written", 422 means "I understood it, and it is against a rule".', '400 nghĩa là "tôi không nhận được request viết như thế này", 422 nghĩa là "tôi hiểu, nhưng nó trái luật".']],
  loi: [['Thinking that := only matters for true and false. Every number needs it, too.', 'Tưởng := chỉ cần cho true và false. Mọi con số cũng cần nó.'], ['Forgetting --ignore-stdin in CI: HTTPie then refuses to mix the body from stdin with key=value.', 'Quên --ignore-stdin trong CI: HTTPie sẽ từ chối trộn body từ stdin với key=value.']],
  kn: ['HTTPie', 'JSON types', '400 and 422'],
});

export default modun('tst-10b-6-mock-cong-cu', '10B.6 Mock servers and other tools', [de1, de2, de3]);
