/** Testing · 10B.3 — Auth kế thừa, bí mật nằm ở đâu, client credentials · kế hoạch làm mới token (server làm tròn iat) · bốn token phải bị từ chối, có chốt "token giả đã được gửi thật" · quét báo cáo tìm bí mật. */
import { cs, jsBai, dePm, modun, q, c, pre, LOGIN } from './_pm.mjs';

const de1 = cs({
  ten: { en: 'Tokens, roles and secrets in a collection: six decisions', vi: 'Token, vai trò và bí mật trong collection: sáu quyết định' },
  kho: 'EASY', phut: 10,
  en: 'You take over the LabFlow Lite collection before it goes to the customer and into CI. Decide each point.',
  vi: 'Bạn nhận collection LabFlow Lite trước khi nó được gửi cho khách và đưa vào CI. Quyết định từng điểm.',
  cau: [
    q('c1', [`The collection has Bearer auth with ${c('{{tokenAn}}')}. The request "Login as an" must be sent without any token. What do you set on it?`, `Collection đặt auth Bearer với ${c('{{tokenAn}}')}. Request "Login as an" phải gửi mà không kèm token nào. Bạn đặt gì ở request đó?`],
      ['No Auth, which switches the inherited auth off', 'Inherit auth from parent, which is the default', `Bearer Token with an empty ${c('{{tokenAn}}')}`, 'A pre-request script that deletes the collection'],
      ['Inherit is the default, so a request sends the collection token until you override it. No Auth ("type": "noauth" in the JSON) is that override.', 'Inherit là mặc định nên request gửi token của collection cho tới khi bạn ghi đè. No Auth ("type": "noauth" trong JSON) chính là phần ghi đè đó.']),
    q('c2', [`Inside a test you call ${c("pm.sendRequest(url + '/api/admin/bookings', …)")} while the collection has the admin token as Bearer auth. The callback receives 401. Why?`, `Trong một test bạn gọi ${c("pm.sendRequest(url + '/api/admin/bookings', …)")} trong lúc collection đặt auth Bearer là token admin. Callback nhận 401. Vì sao?`],
      [`${c('pm.sendRequest')} does not inherit the auth of the collection`, 'The admin token is only valid for requests sent by a person', 'A callback always runs with the token of the first login', 'The sandbox removes every header for security'],
      ['pm.sendRequest sends exactly what you give it. Add the header yourself: header: { Authorization: "Bearer " + token }.', 'pm.sendRequest chỉ gửi đúng những gì bạn đưa. Tự thêm header: header: { Authorization: "Bearer " + token }.']),
    q('c3', ['A nightly report job has to read all bookings. There is no person and no login form. Which OAuth 2.0 grant fits?', 'Một job báo cáo ban đêm cần đọc mọi lượt đặt. Không có người dùng, không có form đăng nhập. Kiểu cấp quyền OAuth 2.0 nào hợp?'],
      ['Client credentials: client id and secret in exchange for an access token', 'Authorization code: open the login page and copy the code from the address bar', 'The password of the admin, saved as an environment variable', 'No grant at all: the job calls the admin route without a token'],
      ['Client credentials is made for a machine that acts for itself. The token carries a scope such as bookings:read, so it can do less than an admin.', 'Client credentials sinh ra cho máy tự hành động thay chính nó. Token mang scope như bookings:read nên làm được ít hơn một admin.']),
    q('c4', ['Where does the client secret of that job live when Newman runs in GitHub Actions?', 'Khi Newman chạy trong GitHub Actions thì client secret của job đó nằm ở đâu?'],
      [`In the CI secret store, passed with ${c('--env-var')}`, 'In the initial value of a collection variable', 'In the environment file that is committed next to the collection', 'In the name of the workflow step, so that everybody finds it'],
      ['Whatever is in the collection or in a committed file is readable by everybody who can read the repository, and stays in the git history.', 'Thứ gì nằm trong collection hay tệp đã commit thì ai đọc được repo đều đọc được, và nó ở lại trong lịch sử git.']),
    q('c5', ['The repository is public. Which report may be uploaded as a CI artifact?', 'Repo là công khai. Báo cáo nào được phép tải lên làm artifact của CI?'],
      ['The JUnit XML', 'The full HTML report (htmlextra)', 'The Newman JSON report', 'Any of them, because artifacts are encrypted'],
      ['Measured in the lesson: the JUnit file held neither the password nor a token. The JSON and HTML reports record whole requests and responses, so both contained the password and the tokens.', 'Đo trong bài: tệp JUnit không chứa mật khẩu lẫn token. Báo cáo JSON và HTML ghi cả request lẫn phản hồi nên đều chứa mật khẩu và token.']),
    q('c6', [`The pre-request script that forges a token crashes. What does Postman do with the request, and what does the test ${c('401')} show?`, `Pre-request script làm token giả bị lỗi giữa chừng. Postman xử lý request thế nào, và test ${c('401')} hiện gì?`],
      ['The request is still sent, and the test is green', 'The request is skipped, and the test is red', 'The request is skipped, and the test is missing from the report', 'The whole run stops at once with exit code 0'],
      ['The literal text {{bad}} is sent as the token, the API refuses it, and "refused with 401" is green. Newman counts the script error, so the exit code is 1, but the green tick misleads anyone who only looks at the tests.', 'Nguyên chữ {{bad}} được gửi làm token, API từ chối, và "refused with 401" xanh. Newman có đếm lỗi script nên mã thoát là 1, nhưng dấu xanh đánh lừa ai chỉ nhìn phần test.']),
  ],
  goiY: [['For every value ask who can read it: the workspace, the repository, or only the CI job.', 'Với mỗi giá trị, hỏi ai đọc được nó: cả workspace, cả repo, hay chỉ job CI.'], ['A refusal can come from the rule or from a broken request. Two of the questions turn on that.', 'Một lời từ chối có thể đến từ luật hoặc từ request hỏng. Hai câu hỏi xoay quanh điều đó.']],
  loi: [['Saving a real token as an initial value: it is synchronised to everybody in the workspace.', 'Lưu token thật vào initial value: nó được đồng bộ cho mọi người trong workspace.'], ['Giving a machine the account of a person: when that person leaves, the nightly job stops.', 'Cho máy dùng tài khoản của một người: người đó nghỉ việc là job ban đêm chết.']],
  kn: ['inherit auth', 'client credentials', 'CI secret'],
});

const de2 = jsBai({
  ten: { en: 'When must the collection log in again? A token plan for a slow run', vi: 'Khi nào collection phải đăng nhập lại? Kế hoạch token cho lượt chạy chậm' },
  kho: 'MEDIUM', phut: 25,
  en: `<p>The collection pre-request script of the lesson runs before every request and logs in again when the token is about to expire. Simulate it. ${c('tokenPlan(times, ttl, margin)')} receives the moments (in milliseconds) at which the requests are sent, the lifetime of a token in seconds and the safety margin in milliseconds.</p>
<ul><li>The script keeps ${c('tokenExp')}, starting at 0. Before each request at time ${c('t')}: if ${c('t < tokenExp - margin')} it does nothing; otherwise it logs in and sets ${c('tokenExp = t + ttl * 1000')}.</li>
<li>The server rounds down to whole seconds: a token created at ${c('t')} has ${c('exp = floor(t / 1000) + ttl')}, and it is refused (401) as soon as ${c('floor(now / 1000) >= exp')}.</li></ul>
<p>Return one object per request: ${c('{ login: true | false, status: 200 | 401 }')}. With a margin of 0 you will see the reason for the margin.</p>`,
  vi: `<p>Pre-request script của collection trong bài chạy trước mỗi request và đăng nhập lại khi token sắp hết hạn. Hãy mô phỏng nó. ${c('tokenPlan(times, ttl, margin)')} nhận các thời điểm (mili giây) gửi request, tuổi thọ token (giây) và khoảng dự phòng (mili giây).</p>
<ul><li>Script giữ ${c('tokenExp')}, ban đầu bằng 0. Trước mỗi request ở thời điểm ${c('t')}: nếu ${c('t < tokenExp - margin')} thì không làm gì; ngược lại nó đăng nhập và đặt ${c('tokenExp = t + ttl * 1000')}.</li>
<li>Máy chủ làm tròn xuống giây: token tạo lúc ${c('t')} có ${c('exp = floor(t / 1000) + ttl')}, và bị từ chối (401) ngay khi ${c('floor(now / 1000) >= exp')}.</li></ul>
<p>Trả một object cho mỗi request: ${c('{ login: true | false, status: 200 | 401 }')}. Với khoảng dự phòng bằng 0 bạn sẽ thấy vì sao cần nó.</p>`,
  yc: [['times is in ascending order.', 'times tăng dần.'], ['Do not use Date.now(): the times are given.', 'Không dùng Date.now(): thời gian đã cho sẵn.']],
  dau: `function tokenPlan(times, ttl, margin) {
  // TODO: this version logs in once, at the first request, like collection A of the lesson
  return times.map((t, i) => ({ login: i === 0, status: 200 }));
}
`,
  giai: `function tokenPlan(times, ttl, margin) {
  let tokenExp = 0;   // what the script believes (milliseconds)
  let serverExp = 0;  // what the server wrote into the token (whole seconds)
  return times.map((t) => {
    const login = !(t < tokenExp - margin);
    if (login) {
      tokenExp = t + ttl * 1000;
      serverExp = Math.floor(t / 1000) + ttl;
    }
    const refused = Math.floor(t / 1000) >= serverExp;
    return { login, status: refused ? 401 : 200 };
  });
}
`,
  cases: [
    { goi: 'tokenPlan([1500, 3000, 4500], 2, 1000)', moTa: ['TTL 2 s, one request every 1.5 s (the run of the lesson)', 'TTL 2 giây, 1,5 giây một request (lượt chạy trong bài)'] },
    { goi: 'tokenPlan([1000, 2000, 3000, 800000, 899500, 900500], 900, 1000)', moTa: ['A real 15-minute token', 'Token 15 phút như thật'] },
    { goi: 'tokenPlan([1900, 3100, 3800], 2, 0)', moTa: ['No margin: the script believes, the server refuses', 'Không có dự phòng: script tin là còn hạn, máy chủ từ chối'] },
    { goi: 'tokenPlan([1000, 2000], 2, 1000)', an: true, moTa: ['Exactly at the margin', 'Đúng ngay mép dự phòng'] },
    { goi: 'tokenPlan([], 60, 1000)', an: true },
    { goi: 'tokenPlan([100, 60099, 60100, 60101, 119000], 60, 0)', an: true },
  ],
  sai: [
    ['biên khoảng dự phòng', 't < tokenExp - margin', 't <= tokenExp - margin'],
    ['máy chủ không làm tròn', 'serverExp = Math.floor(t / 1000) + ttl', 'serverExp = t / 1000 + ttl'],
    ['quên khoảng dự phòng', 't < tokenExp - margin', 't < tokenExp'],
  ],
  goiY: [['Keep two values: what the script believes (milliseconds) and what the server wrote (seconds). They are not equal.', 'Giữ hai giá trị: điều script tin (mili giây) và điều máy chủ đã ghi (giây). Chúng không bằng nhau.'], ['A login at the current request changes both values before the status is computed.', 'Nếu đăng nhập ở request này thì cả hai giá trị đổi trước khi tính status.']],
  loi: [['Computing exp from the unrounded time: the simulation then never shows the 401 that the real server gives.', 'Tính exp từ thời gian chưa làm tròn: mô phỏng không bao giờ hiện ra lỗi 401 mà máy chủ thật trả.'], ['Using "log in on every request" to be safe: 14 requests become 28, and a server with a login limit blocks you.', 'Cho chắc thì "request nào cũng đăng nhập": 14 request thành 28, và máy chủ có giới hạn đăng nhập sẽ chặn bạn.']],
  gt: ['A token created at 1.9 s is written as created at 1 s, so a "2-second" token dies at 3.0 s, not at 3.9 s. The script that only looks at its own clock sends it at 3.1 s and gets 401. The margin of one second covers exactly this rounding.', 'Token tạo lúc 1,9 giây được ghi là tạo lúc 1 giây, nên token "2 giây" chết lúc 3,0 chứ không phải 3,9 giây. Script chỉ nhìn đồng hồ của mình sẽ gửi nó lúc 3,1 giây và nhận 401. Khoảng dự phòng một giây bù đúng phần làm tròn này.'],
  kn: ['TTL', 'exp', 'safety margin', 'pre-request refresh'],
});

const FORGE = `// GIVEN: helpers that build tokens the API must refuse (in Postman you would write them with btoa/atob).
// READ ONLY: the grader uses its own copy.
import { encode, decode } from './postman/api.js';

// "alg": "none", no signature: the JWT library bug of 2015
export function unsigned(claims) {
  return encode({ alg: 'none' }) + '.' + encode({ exp: 9999999999, ...claims }) + '.';
}
// keep header and signature, change the claims inside
export function tampered(token, change) {
  const [head, payload, signature] = token.split('.');
  return head + '.' + encode({ ...decode(payload), ...change }) + '.' + signature;
}
`;
const GIA = (muc) => `import { newman, pm } from './postman/newman.js';
import { unsigned, tampered } from './forge.js';

${LOGIN}

newman({
  name: 'Tokens that must be refused',
  variable: { password: 'labflow-demo' },
  auth: 'none',
  item: [
    login('an', 'tokenAn'),
${muc}
  ],
}, { ttl: 60 });   // a token lives 60 seconds
`;
const de3 = dePm({
  ten: { en: 'Four tokens the API must refuse', vi: 'Bốn token mà API phải từ chối' },
  kho: 'HARD', phut: 35, toiThieu: 3,
  en: `<p>Write the security folder of the collection. Ask for ${c('{{baseUrl}}/api/bookings')} four times and expect ${c('401')} with the code ${c('UNAUTHENTICATED')}: without a token; with an unsigned token that claims to be the admin ${c('boss')}; with An's token whose role was changed to ${c('ADMIN')}; and with An's own token after it has expired (the property ${c('wait: 61000')} lets 61 seconds pass before that request).</p>
<p>${c('forge.js')} builds the forged tokens; put them into ${c('{{bad}}')} in a pre-request script. The grader will also break ${c('forge.js')}, so a test must prove that the forged token was really sent.</p>`,
  vi: `<p>Viết folder bảo mật của collection. Gọi ${c('{{baseUrl}}/api/bookings')} bốn lần và chờ ${c('401')} với mã ${c('UNAUTHENTICATED')}: không có token; với token không chữ ký tự nhận là admin ${c('boss')}; với token của An đã bị sửa role thành ${c('ADMIN')}; và với chính token của An sau khi hết hạn (thuộc tính ${c('wait: 61000')} cho 61 giây trôi qua trước request đó).</p>
<p>${c('forge.js')} dựng token giả; đặt nó vào ${c('{{bad}}')} trong pre-request script. Máy chấm sẽ làm hỏng cả ${c('forge.js')}, nên phải có test chứng minh token giả đã thật sự được gửi.</p>`,
  yc: [['Prove first that An’s fresh token works, otherwise a 401 says nothing.', 'Trước hết chứng minh token mới của An dùng được, không thì 401 chẳng nói lên gì.'], ['Do not edit forge.js.', 'Không sửa forge.js.']],
  them: { 'forge.js': FORGE },
  dau: GIA(`    {
      name: 'Fresh token works', url: '{{baseUrl}}/api/bookings', auth: '{{tokenAn}}',
      test: () => pm.test('200', () => pm.response.to.have.status(200)),
    },
    {
      name: 'Garbage', url: '{{baseUrl}}/api/bookings', auth: 'not-a-token',
      test: () => pm.test('401', () => pm.response.to.have.status(401)),
    },
    // TODO: no token · unsigned admin token · role changed · expired`),
  giai: GIA(`    {
      name: 'Fresh token works', url: '{{baseUrl}}/api/bookings', auth: '{{tokenAn}}',
      test: () => pm.test('200', () => pm.response.to.have.status(200)),
    },
    { name: 'No token', url: '{{baseUrl}}/api/bookings', auth: 'none', test: refused },
    {
      name: 'Unsigned admin token', url: '{{baseUrl}}/api/bookings', auth: '{{bad}}',
      prerequest: () => pm.variables.set('bad', unsigned({ sub: 'boss', role: 'ADMIN' })),
      test: () => { reallySent(); refused(); },
    },
    {
      name: 'Role changed, old signature', url: '{{baseUrl}}/api/bookings', auth: '{{bad}}',
      prerequest: () => pm.variables.set('bad', tampered(pm.collectionVariables.get('tokenAn'), { role: 'ADMIN' })),
      test: () => { reallySent(); refused(); },
    },
    { name: 'Expired token', url: '{{baseUrl}}/api/bookings', auth: '{{tokenAn}}', wait: 61000, test: refused },`).replace("\nnewman({", `
function refused() {
  pm.test(pm.info.requestName + ': 401 UNAUTHENTICATED', () => {
    pm.response.to.have.status(401);
    pm.expect(pm.response.json().error.code).to.eql('UNAUTHENTICATED');
  });
}
// a forged token has three parts; "{{bad}}", "undefined" and an empty text do not
function reallySent() {
  pm.test(pm.info.requestName + ': the forged token was really sent', () => {
    const header = pm.request.headers.get('Authorization');
    pm.expect(header).to.match(/^Bearer [^.]+\\.[^.]+\\.[^.]*$/);
    pm.expect(header).to.not.eql('Bearer ' + pm.collectionVariables.get('tokenAn'));
  });
}

newman({`),
  loi: [
    { label: 'the API accepts alg: none', from: "if (alg !== 'HS256') return null;", to: "if (alg === 'none') return { id: decode(payload).sub, role: decode(payload).role };\n      if (alg !== 'HS256') return null;", goiY: ['send the unsigned token', 'gửi token không chữ ký'] },
    { label: 'the signature is never compared', from: "if (sig !== signature(head + '.' + payload)) return null;", to: '', goiY: ['change the role but keep the old signature', 'đổi role mà giữ chữ ký cũ'] },
    { label: 'expired tokens still work', from: 'if (claims.exp <= seconds()) return null;', to: '', goiY: ['use wait: 61000 on a request with An’s own token', 'dùng wait: 61000 ở request mang chính token của An'] },
    { label: 'a request without a token is treated as a guest', from: "auth.startsWith('Bearer ') ? verify(auth.slice(7)) : null", to: "auth.startsWith('Bearer ') ? verify(auth.slice(7)) : { id: 'guest', role: 'STUDENT' }", goiY: ['one request with auth: "none"', 'một request với auth: "none"'] },
    { label: 'every token is refused, even a fresh one', from: 'return { id: claims.sub, role: claims.role };', to: 'return null;', goiY: ['four times 401 says nothing when a good token is refused as well', 'bốn lần 401 chẳng nói lên gì nếu token tốt cũng bị từ chối'] },
    { label: 'forge.js returns nothing for the unsigned token', file: 'forge.js', from: "return encode({ alg: 'none' }) + '.' + encode({ exp: 9999999999, ...claims }) + '.';", to: 'return undefined;', goiY: ['look at pm.request.headers.get("Authorization")', 'nhìn pm.request.headers.get("Authorization")'] },
    { label: 'forge.js returns the original token cut in half', file: 'forge.js', from: "return head + '.' + encode({ ...decode(payload), ...change }) + '.' + signature;", to: "return head + '.' + payload;", goiY: ['a JWT has three parts', 'JWT có ba phần'], an: true },
  ],
  goiY: [['Write the check once as a function and use it in the test script of all four requests.', 'Viết phép kiểm một lần thành hàm rồi dùng ở test script của cả bốn request.'], ['pm.variables.set("bad", …) never leaves the run: it is not saved in the collection or the environment.', 'pm.variables.set("bad", …) không ra khỏi lượt chạy: nó không được lưu vào collection hay environment.'], ['A forged token that was really sent has three parts. Check the shape of the Authorization header, and let the last part be empty: the unsigned token has no signature.', 'Token giả đã gửi thật thì có ba phần. Hãy kiểm hình dạng của header Authorization, và cho phép phần cuối rỗng: token không chữ ký thì không có chữ ký.']],
  hayGap: [['Only testing garbage: every broken library refuses garbage. The dangerous tokens look correct.', 'Chỉ thử token rác: thư viện hỏng nào cũng từ chối rác. Token nguy hiểm là token trông đúng.'], ['Not proving that the fresh token works: if the login is broken, all four "401" tests are green.', 'Không chứng minh token mới dùng được: đăng nhập hỏng thì cả bốn test "401" đều xanh.']],
  gt: ['<p>Each request attacks one line of the verification: the algorithm, the signature, the expiry, the presence of the token. The guard test looks at what left the client, because a forged-token test is only worth something when the forged token arrived.</p>', '<p>Mỗi request tấn công một dòng của phần xác minh: thuật toán, chữ ký, hạn dùng, việc có token hay không. Test chốt nhìn vào thứ đã rời khỏi client, vì test token giả chỉ có giá trị khi token giả đã tới nơi.</p>'],
  kn: ['alg none', 'tampered payload', 'expired token', 'guard test'],
});

const de4 = jsBai({
  ten: { en: 'Which report files leak? Scan the artifacts before the upload', vi: 'Tệp báo cáo nào làm lộ bí mật? Quét artifact trước khi tải lên' },
  kho: 'MEDIUM', phut: 25,
  en: `<p>Before the CI job uploads its reports, a small script checks them. Write ${c('findLeaks(files, secrets)')}: ${c('files')} is an object ${c('{ name: text }')}, ${c('secrets')} an array of values that must never appear.</p>
<p>For each file that contains something, return ${c('{ file, secrets, tokens }')}: how many times any of the secrets occurs, and how many JWTs occur. A JWT here is three base64url parts joined by dots, the first two starting with ${c('eyJ')} (that is what ${c('{"')} becomes); the last part may be empty. Clean files are left out; keep the order of the files.</p>`,
  vi: `<p>Trước khi job CI tải báo cáo lên, một script nhỏ kiểm chúng. Viết ${c('findLeaks(files, secrets)')}: ${c('files')} là object ${c('{ tên: nội dung }')}, ${c('secrets')} là mảng các giá trị không bao giờ được xuất hiện.</p>
<p>Với mỗi tệp có chứa thứ gì đó, trả ${c('{ file, secrets, tokens }')}: số lần các bí mật xuất hiện, và số JWT xuất hiện. JWT ở đây là ba phần base64url nối bằng dấu chấm, hai phần đầu bắt đầu bằng ${c('eyJ')} (đó là dạng mã hoá của ${c('{"')}); phần cuối có thể rỗng. Tệp sạch thì bỏ qua; giữ thứ tự các tệp.</p>`,
  yc: [['Count every occurrence, not only the first one.', 'Đếm mọi lần xuất hiện, không chỉ lần đầu.'], ['A secret may contain characters such as . + $ ? and must be found as plain text. Ignore empty secrets.', 'Bí mật có thể chứa ký tự như . + $ ? và phải được tìm như chữ thường. Bỏ qua bí mật rỗng.']],
  dau: `function findLeaks(files, secrets) {
  const out = [];
  for (const [file, text] of Object.entries(files)) {
    // TODO: count every occurrence, and the tokens
    if (secrets.some((s) => text.includes(s))) out.push({ file, secrets: 1, tokens: 0 });
  }
  return out;
}
`,
  giai: `function findLeaks(files, secrets) {
  const JWT = /eyJ[A-Za-z0-9_-]*\\.eyJ[A-Za-z0-9_-]*\\.[A-Za-z0-9_-]*/g;
  const out = [];
  for (const [file, text] of Object.entries(files)) {
    let count = 0;
    for (const secret of secrets) {
      // split() looks for plain text, so . + $ ? have no special meaning
      if (secret) count += text.split(secret).length - 1;
    }
    const tokens = (text.match(JWT) || []).length;
    if (count > 0 || tokens > 0) out.push({ file, secrets: count, tokens });
  }
  return out;
}
`,
  cases: [
    { goi: `findLeaks({ 'newman.xml': '<testcase name="200 and a token"/>', 'report.json': '{"password":"labflow-demo","again":"labflow-demo","header":"Bearer eyJhIjoxfQ.eyJiIjoyfQ.c2ln"}' }, ['labflow-demo'])` },
    { goi: `findLeaks({ 'r.html': 'Bearer eyJhIjoxfQ.eyJiIjozfQ. and Bearer {{bad}}' }, ['bot-secret-demo'])`, moTa: ['An unsigned token is a token, too', 'Token không chữ ký cũng là token'] },
    { goi: `findLeaks({ 'log.txt': 'secret=p.w$1+ secret=pxw$1+' }, ['p.w$1+'])`, moTa: ['Special characters are plain text', 'Ký tự đặc biệt là chữ thường'] },
    { goi: `findLeaks({ 'a.txt': 'nothing', 'b.txt': 'eyJ is how {" looks in base64' }, ['x-y'])`, an: true },
    { goi: `findLeaks({ 'a.txt': 'eyJhIjoxfQ.abc.def and eyJhIjoxfQ' }, [])`, an: true, moTa: ['The second part must start with eyJ, too', 'Phần thứ hai cũng phải bắt đầu bằng eyJ'] },
    { goi: `findLeaks({ 'a.txt': 'k1 k2 k1' }, ['k1', '', 'k2'])`, an: true, moTa: ['Two secrets, one empty value in the list', 'Hai bí mật, một giá trị rỗng trong danh sách'] },
  ],
  sai: [
    ['chỉ đếm một lần', 'count += text.split(secret).length - 1', 'count += text.includes(secret) ? 1 : 0'],
    ['dùng RegExp không thoát ký tự', 'text.split(secret).length - 1', "(text.match(new RegExp(secret.replace(/[$+]/g, '\\\\$&'), 'g')) || []).length"],
    ['bắt buộc có chữ ký', '\\.[A-Za-z0-9_-]*/g', '\\.[A-Za-z0-9_-]+/g'],
    ['không xét phần thứ hai', '\\.eyJ[A-Za-z0-9_-]*', '\\.[A-Za-z0-9_-]*'],
    ['không bỏ bí mật rỗng', 'if (secret) count', 'count'],
  ],
  goiY: [['A text cut at every secret has one piece more than there are secrets. split works with plain text, not with patterns.', 'Cắt văn bản tại mỗi chỗ có bí mật thì số mảnh nhiều hơn số bí mật đúng một. split tìm chữ thường, không tìm theo mẫu.'], ['With the flag g, String.match returns all matches, or null when there are none.', 'Có cờ g, String.match trả mọi đoạn khớp, hoặc null nếu không có.']],
  loi: [['Building a RegExp from the secret: the dot in "p.w" then matches any character, and a $ breaks the pattern.', 'Dựng RegExp từ bí mật: dấu chấm trong "p.w" khớp mọi ký tự, còn $ làm hỏng mẫu.'], ['Printing the secret in the warning of the script: the CI log is an artifact, too.', 'In luôn bí mật trong cảnh báo của script: log CI cũng là một artifact.']],
  gt: ['The two searches complement each other: known secrets are found by value, tokens by their shape, because a token is created during the run and nobody knows it in advance. The function returns counts, never the values themselves.', 'Hai phép tìm bù cho nhau: bí mật đã biết tìm theo giá trị, token tìm theo hình dạng, vì token sinh ra trong lượt chạy nên không ai biết trước. Hàm trả số đếm, không bao giờ trả chính giá trị.'],
  kn: ['CI artifact', 'JWT shape', 'plain-text search'],
});
void pre;

export default modun('tst-10b-3-xac-thuc', '10B.3 APIs behind authentication: refresh, forged tokens, leaks', [de1, de2, de3, de4]);
