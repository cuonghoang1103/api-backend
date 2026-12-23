/** Testing · 10B.5 — Cờ và mã thoát của Newman · thứ tự các bước workflow · mô phỏng --bail/--folder/--suppress-exit-code · đọc JUnit tìm nguyên nhân đầu tiên của chuỗi đỏ. */
import { cs, jsBai, modun, q, ord, c, pre } from './_pm.mjs';

const de1 = cs({
  ten: { en: 'Flags and exit codes: what will the pipeline do?', vi: 'Cờ và mã thoát: pipeline sẽ làm gì?' },
  kho: 'EASY', phut: 10,
  en: 'Six moments from the pipeline of the LabFlow Lite collection (14 requests, 42 assertions).',
  vi: 'Sáu tình huống từ pipeline của collection LabFlow Lite (14 request, 42 assertion).',
  cau: [
    q('c1', [`The password secret is wrong. Newman shows 42 assertions, 12 failed. What is the exit code, and where do you start reading?`, `Secret mật khẩu bị sai. Newman hiện 42 assertion, 12 đỏ. Mã thoát là bao nhiêu và bạn đọc từ đâu?`],
      ['Exit code 1; start at the first failure, the login', 'Exit code 12; start at the last failure', 'Exit code 0; the job is green because the API answered', 'Exit code 1; the failures have nothing to do with each other'],
      ['Newman exits with 1 for any number of failures. Three refused logins are the cause, the other nine are requests that had no token.', 'Đỏ bao nhiêu thì Newman cũng thoát với mã 1. Ba lần đăng nhập bị từ chối là nguyên nhân, chín dòng còn lại là các request không có token.']),
    q('c2', ['Which flag makes the same run stop after the first failing request, so that the log shows only the cause?', 'Cờ nào làm chính lượt chạy đó dừng sau request đỏ đầu tiên, để log chỉ còn nguyên nhân?'],
      [c('--bail'), c('--suppress-exit-code'), c('--delay-request 1500'), c('-n 1')],
      ['Measured: with --bail the run ended after 2 requests with 1 failed assertion and exit code 1. -n 1 limits the iterations of a data file, not the requests.', 'Đo thật: có --bail thì lượt chạy kết thúc sau 2 request với 1 assertion đỏ và mã thoát 1. -n 1 giới hạn số iteration của tệp dữ liệu, không phải số request.']),
    q('c3', [`Somebody added ${c('--suppress-exit-code')} "because the job was always red". What does the pull request show now?`, `Ai đó thêm ${c('--suppress-exit-code')} "vì job lúc nào cũng đỏ". Giờ pull request hiện gì?`],
      ['A green check, however many assertions fail', 'A red check with a shorter log', 'A yellow check for a skipped job', 'A green check only when fewer than ten assertions fail'],
      ['The flag always returns 0. It is meant for jobs that only collect a report; in a quality gate it switches the gate off.', 'Cờ này luôn trả 0. Nó dành cho job chỉ thu báo cáo; trong cổng chất lượng thì nó tắt luôn cái cổng.']),
    q('c4', ['The API never started in the job. What does the Newman log look like?', 'API không hề lên trong job. Log của Newman trông thế nào?'],
      [`${c('ECONNREFUSED')} on every request, and exit code 1`, `${c('404 Not Found')} on every request, and exit code 0`, 'An empty log, because Newman waits for the server', `${c('401 Unauthorized')} on every request except the login`],
      ['No server means no connection, not an HTTP status. The start step should wait for /api/health and fail by itself, otherwise you read 41 red assertions instead of one clear message.', 'Không có máy chủ nghĩa là không nối được, chứ không phải một mã HTTP. Bước khởi động nên chờ /api/health và tự báo lỗi, không thì bạn phải đọc 41 assertion đỏ thay vì một câu rõ ràng.']),
    q('c5', [`Why does the step that uploads the report have ${c('if: always()')}?`, `Vì sao bước tải báo cáo lên có ${c('if: always()')}?`],
      ['A failing step stops the job, and then the report is needed most', 'GitHub refuses to upload files from a green job', 'The report has to be uploaded before the collection is run by Newman', 'It repeats the upload until it succeeds'],
      ['By default a step is skipped after a failure. The report of a red run is the one people want to open.', 'Mặc định một bước bị bỏ qua khi bước trước hỏng. Báo cáo của lượt đỏ mới là thứ người ta muốn mở.']),
    q('c6', ['The unit tests and the Supertest suite are green in the pull request. What can a Newman run against staging still find?', 'Unit test và bộ Supertest đều xanh ở pull request. Lượt Newman chạy vào staging còn tìm ra được gì?'],
      [`A proxy that strips the ${c('Authorization')} header, or a missing environment variable`, 'A wrong boundary in a pure function, such as 30 instead of 31 seats', 'A missing semicolon in a source file that the unit tests import', 'A unit test that has no assertion and is therefore always green'],
      ['Supertest imports the app and never passes the network, the proxy or the real configuration. Only a run against the deployed URL sees those.', 'Supertest import app và không bao giờ đi qua mạng, proxy hay cấu hình thật. Chỉ lượt chạy vào URL đã triển khai mới thấy những thứ đó.']),
  ],
  goiY: [['CI looks at one number: the exit code. Ask for each flag whether it changes that number.', 'CI nhìn một con số: mã thoát. Với mỗi cờ, hỏi nó có đổi con số đó không.'], ['A refused connection and a refused request are different things.', 'Bị từ chối kết nối và bị từ chối request là hai chuyện khác nhau.']],
  loi: [['Making a red job green with a flag instead of reading the first failure.', 'Dùng một cái cờ làm job đỏ thành xanh thay vì đọc lỗi đầu tiên.'], ['Not pinning the version of Newman: a new release can change the result of a night run.', 'Không ghim phiên bản Newman: bản mới có thể làm đổi kết quả của lượt chạy đêm.']],
  kn: ['exit code', '--bail', '--suppress-exit-code', 'smoke test'],
});

const de2 = cs({
  ten: { en: 'Put the CI job in order', vi: 'Xếp thứ tự cho job CI' },
  kho: 'EASY', phut: 8, loai: 'order',
  en: 'The steps of the workflow lie on the table like cards. Put them in an order in which every step finds what it needs.',
  vi: 'Các bước của workflow nằm lộn xộn như những tấm thẻ. Xếp lại sao cho bước nào cũng có sẵn thứ nó cần.',
  cau: [
    ord('o1', ['The whole job "API tests (Postman)".', 'Cả job "API tests (Postman)".'],
      ['Check out the repository', 'Set up Node 22', `Install the packages with ${c('npm ci --omit=dev')}`, `Start the API in the background (${c('… &')})`, `Wait until ${c('/api/health')} answers`, `Run ${c('npx newman@6.2.3 run …')} with the CI environment and the secret`, `Upload ${c('newman.xml')} and ${c('api.log')} with ${c('if: always()')}`],
      ['The API needs its packages, Newman needs an API that answers, and the upload needs the report that Newman writes. The waiting step matters: a process that was started is not yet a server that listens.', 'API cần các gói đã cài, Newman cần một API đã trả lời, bước tải lên cần báo cáo do Newman ghi. Bước chờ rất quan trọng: tiến trình đã khởi động chưa phải là máy chủ đã nghe cổng.']),
    ord('o2', ['A wrong password must give a red step called "auth" and nothing else. Order the two-step version.', 'Mật khẩu sai phải cho đúng một bước đỏ tên "auth". Xếp phiên bản hai bước.'],
      [`Step "auth": run ${c('--folder "0 Setup" --folder "1 Auth" --bail')}`, 'Newman sees a refused login and stops', 'Exit code 1 makes the step red', 'The step with the full collection is skipped'],
      ['Because a step runs only when the previous one succeeded, a failing login folder protects you from the cascade of twelve red lines.', 'Một bước chỉ chạy khi bước trước thành công, nên folder đăng nhập đỏ sẽ chặn luôn chuỗi mười hai dòng đỏ phía sau.']),
  ],
  goiY: [['Ask for each card: what must already exist before it can run?', 'Hỏi từng thẻ: cái gì phải có sẵn thì nó mới chạy được?'], ['Two cards look alike: starting the API and waiting for it. They are not the same moment.', 'Hai thẻ trông giống nhau: khởi động API và chờ nó. Đó không phải cùng một thời điểm.']],
  loi: [['Running the collection right after the start command: on a slow runner the first request is refused.', 'Chạy collection ngay sau lệnh khởi động: runner chậm là request đầu tiên bị từ chối kết nối.'], ['Uploading the report without if: always(): you get it only when nobody needs it.', 'Tải báo cáo lên mà thiếu if: always(): chỉ có báo cáo vào lúc không ai cần.']],
  kn: ['workflow step', 'health check', 'artifact'],
});

const de3 = jsBai({
  ten: { en: 'Simulate a Newman run: --bail, --folder, --suppress-exit-code', vi: 'Mô phỏng một lượt Newman: --bail, --folder, --suppress-exit-code' },
  kho: 'MEDIUM', phut: 25,
  en: `<p>To explain the flags to the team you write a small model. ${c('newmanRun(requests, flags)')} receives the requests in order; each has a ${c('folder')}, a ${c('name')} and ${c('tests')}, an array of ${c('true')} (green) and ${c('false')} (red). Return ${c('{ requests, assertions, failed, exitCode }')}.</p>
<ul><li>${c('flags.folder')}, an array of names: only requests of these folders run, in the order of the collection.</li>
<li>${c('flags.bail')}: after a request with at least one red test nothing else runs. The tests of that request are all counted.</li>
<li>${c('exitCode')} is 1 when something failed, otherwise 0; ${c('flags.suppressExitCode')} makes it 0 in any case.</li></ul>`,
  vi: `<p>Để giải thích các cờ cho cả nhóm, bạn viết một mô hình nhỏ. ${c('newmanRun(requests, flags)')} nhận các request theo thứ tự; mỗi cái có ${c('folder')}, ${c('name')} và ${c('tests')}, một mảng gồm ${c('true')} (xanh) và ${c('false')} (đỏ). Trả ${c('{ requests, assertions, failed, exitCode }')}.</p>
<ul><li>${c('flags.folder')}, một mảng tên: chỉ các request thuộc những folder này chạy, theo thứ tự trong collection.</li>
<li>${c('flags.bail')}: sau một request có ít nhất một test đỏ thì không chạy gì nữa. Mọi test của request đó vẫn được đếm.</li>
<li>${c('exitCode')} là 1 khi có gì đó đỏ, không thì 0; ${c('flags.suppressExitCode')} làm nó bằng 0 trong mọi trường hợp.</li></ul>`,
  yc: [['flags may be an empty object or missing.', 'flags có thể là object rỗng hoặc không truyền.'], ['Do not modify the arguments.', 'Không sửa các đối số.']],
  dau: `function newmanRun(requests, flags) {
  // TODO: the flags are ignored
  const tests = requests.flatMap((r) => r.tests);
  const failed = tests.filter((ok) => !ok).length;
  return { requests: requests.length, assertions: tests.length, failed, exitCode: failed };
}
`,
  giai: `function newmanRun(requests, flags = {}) {
  const result = { requests: 0, assertions: 0, failed: 0, exitCode: 0 };
  for (const request of requests) {
    if (flags.folder && !flags.folder.includes(request.folder)) continue;
    const red = request.tests.filter((ok) => !ok).length;
    result.requests += 1;
    result.assertions += request.tests.length;
    result.failed += red;
    if (flags.bail && red > 0) break;   // the red request itself is counted
  }
  if (result.failed > 0 && !flags.suppressExitCode) result.exitCode = 1;
  return result;
}
`,
  cases: [
    { goi: "newmanRun([{ folder: '0 Setup', name: 'Reset', tests: [true, true] }, { folder: '1 Auth', name: 'Login', tests: [true, true, false] }, { folder: '2 Bookings', name: 'Create', tests: [true, false, false] }], {})", moTa: ['Without flags', 'Không cờ nào'] },
    { goi: "newmanRun([{ folder: '0 Setup', name: 'Reset', tests: [true, true] }, { folder: '1 Auth', name: 'Login', tests: [true, true, false] }, { folder: '2 Bookings', name: 'Create', tests: [true, false, false] }], { bail: true })", moTa: ['--bail: 2 requests, 5 assertions, as measured in the lesson', '--bail: 2 request, 5 assertion, đúng như đo trong bài'] },
    { goi: "newmanRun([{ folder: '1 Auth', name: 'Login', tests: [false] }, { folder: '2 Bookings', name: 'Create', tests: [true] }], { suppressExitCode: true })", moTa: ['--suppress-exit-code', '--suppress-exit-code'] },
    { goi: "newmanRun([{ folder: 'A', name: 'x', tests: [false] }, { folder: 'B', name: 'y', tests: [true] }, { folder: 'C', name: 'z', tests: [true, true] }], { folder: ['C', 'B'], bail: true })", an: true, moTa: ['A red request outside the chosen folders does not run', 'Request đỏ nằm ngoài folder đã chọn thì không chạy'] },
    { goi: "newmanRun([{ folder: 'A', name: 'x', tests: [true] }, { folder: 'B', name: 'y', tests: [false] }], { folder: ['B', 'A'], bail: true })", an: true, moTa: ['The order of the collection counts, not the order of the flag', 'Tính theo thứ tự trong collection, không theo thứ tự của cờ'] },
    { goi: "(() => { const requests = [{ folder: 'A', name: 'x', tests: [false] }, { folder: 'B', name: 'y', tests: [true] }]; const before = JSON.stringify(requests); newmanRun(requests, { bail: true, folder: ['B'] }); return JSON.stringify(requests) === before; })()", an: true, moTa: ['The arguments are unchanged after the call', 'Gọi xong các đối số vẫn nguyên'] },
    { goi: "newmanRun([{ folder: 'A', name: 'x', tests: [] }])", an: true, moTa: ['A request without tests, no flags given', 'Request không có test, không truyền cờ'] },
    { goi: "newmanRun([{ folder: 'A', name: 'x', tests: [true] }, { folder: 'A', name: 'y', tests: [false, false, true] }, { folder: 'A', name: 'z', tests: [false] }], { bail: true, suppressExitCode: true })", an: true },
  ],
  sai: [
    ['bail bỏ luôn request đỏ khỏi số đếm', 'result.requests += 1;', 'if (flags.bail && red > 0) { result.failed += red; break; }\n    result.requests += 1;'],
    ['exitCode = số lỗi', 'result.exitCode = 1', 'result.exitCode = result.failed'],
    ['quên suppressExitCode', ' && !flags.suppressExitCode', ''],
    ['chạy theo thứ tự của cờ', 'for (const request of requests) {', 'for (const request of flags.folder ? flags.folder.flatMap((f) => requests.filter((r) => r.folder === f)) : requests) {'],
    ['sửa đối số', '  for (const request of requests) {', '  if (flags.folder) requests.splice(0, requests.length, ...requests.filter((r) => flags.folder.includes(r.folder)));\n  for (const request of requests) {'],
    ['bail xét cả request bị lọc', 'if (flags.folder && !flags.folder.includes(request.folder)) continue;', 'if (flags.bail && request.tests.includes(false) && flags.folder && !flags.folder.includes(request.folder)) break;\n    if (flags.folder && !flags.folder.includes(request.folder)) continue;'],
  ],
  goiY: [['A for…of loop with continue (folder) and break (bail) reads almost like the description.', 'Vòng for…of với continue (folder) và break (bail) đọc lên gần y như lời mô tả.'], ['Count first, then break: the failing request belongs to the report.', 'Đếm trước rồi mới break: request đỏ vẫn thuộc về báo cáo.']],
  loi: [['Returning the number of failures as the exit code: Newman always uses 1.', 'Trả số lỗi làm mã thoát: Newman luôn dùng 1.'], ['Leaving failed at 0 because of --suppress-exit-code: the report still shows the failures, only the exit code lies.', 'Để failed bằng 0 vì --suppress-exit-code: báo cáo vẫn hiện lỗi, chỉ mã thoát là nói dối.']],
  gt: ['The model separates two things that people mix up: what the report shows and what the pipeline sees. --bail changes the first (less noise, same exit code), --suppress-exit-code changes the second (same report, no gate).', 'Mô hình tách hai thứ hay bị lẫn: báo cáo hiện gì và pipeline thấy gì. --bail đổi cái thứ nhất (bớt nhiễu, mã thoát vẫn thế), --suppress-exit-code đổi cái thứ hai (báo cáo vẫn thế, cổng thì mất).'],
  kn: ['--bail', '--folder', 'exit code'],
});

const X = (ds) => '<?xml version="1.0" encoding="UTF-8"?>\n<testsuites name="LabFlow Lite API">\n' + ds.map(([s, ts]) => `  <testsuite name="${s}" tests="${ts.length}" failures="${ts.filter((t) => t[1]).length}">\n` + ts.map(([n, f]) => (f ? `    <testcase name="${n}" time="0.01"><failure type="AssertionError">${f}</failure></testcase>\n` : `    <testcase name="${n}" time="0.01"/>\n`)).join('') + '  </testsuite>\n').join('') + '</testsuites>';
const g = (ds) => `firstCause(${JSON.stringify(X(ds))})`;
const de4 = jsBai({
  ten: { en: 'Twelve red lines, one cause: read the JUnit file', vi: 'Mười hai dòng đỏ, một nguyên nhân: đọc tệp JUnit' },
  kho: 'HARD', phut: 35,
  en: `<p>The team channel gets a message after each night run. Instead of "12 failed" it should name the first failure. Write ${c('firstCause(xml)')} for the JUnit report of Newman: one ${c('testsuite')} per request, one ${c('testcase')} per assertion.</p>
${pre('<testsuite name="1 Auth / Login as an" tests="2" failures="1">\n  <testcase name="JSON body" time="0.01"/>\n  <testcase name="200 and a token" time="0.01"><failure type="AssertionError">expected …</failure></testcase>\n</testsuite>')}
<p>Return ${c('{ suite, test, others }')}: the request and the assertion that failed first in the file, and how many further failures follow. Return ${c('null')} when nothing failed. In names, ${c('&amp;')}, ${c('&lt;')}, ${c('&gt;')} and ${c('&quot;')} must be turned back into characters.</p>`,
  vi: `<p>Kênh chat của nhóm nhận một tin sau mỗi lượt chạy đêm. Thay vì "12 failed", tin nên nêu lỗi đầu tiên. Viết ${c('firstCause(xml)')} cho báo cáo JUnit của Newman: mỗi request một ${c('testsuite')}, mỗi assertion một ${c('testcase')}.</p>
${pre('<testsuite name="1 Auth / Login as an" tests="2" failures="1">\n  <testcase name="JSON body" time="0.01"/>\n  <testcase name="200 and a token" time="0.01"><failure type="AssertionError">expected …</failure></testcase>\n</testsuite>')}
<p>Trả ${c('{ suite, test, others }')}: request và assertion đỏ đầu tiên trong tệp, cùng số lỗi còn lại phía sau. Không có gì đỏ thì trả ${c('null')}. Trong tên, ${c('&amp;')}, ${c('&lt;')}, ${c('&gt;')} và ${c('&quot;')} phải được đổi lại thành ký tự.</p>`,
  yc: [['A testcase is either self-closing (green) or has a failure element inside (red).', 'Một testcase hoặc tự đóng (xanh), hoặc có phần tử failure bên trong (đỏ).'], ['Regular expressions are enough here; no XML library is available.', 'Ở đây biểu thức chính quy là đủ; không có thư viện XML.']],
  dau: `function firstCause(xml) {
  // TODO: this takes the first testcase of the file, red or not
  const m = /<testcase name="([^"]*)"/.exec(xml);
  return { suite: '', test: m[1], others: 0 };
}
`,
  giai: `function firstCause(xml) {
  const text = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  let suite = '';
  let first = null;
  let failures = 0;
  // read the tags in file order: a suite opens, then its testcases
  for (const m of xml.matchAll(/<testsuite name="([^"]*)"|<testcase name="([^"]*)"[^>]*?(\\/?)>\\s*(<failure\\b)?/g)) {
    if (m[1] !== undefined) { suite = m[1]; continue; }
    const red = m[3] !== '/' && m[4] !== undefined;
    if (!red) continue;
    failures += 1;
    if (!first) first = { suite: text(suite), test: text(m[2]) };
  }
  return first && { ...first, others: failures - 1 };
}
`,
  cases: [
    { goi: g([['0 Setup / Reset store', [['204', '']]], ['1 Auth / Login as an', [['JSON body', ''], ['200 and a token', 'expected 200 but got 401']]], ['2 Bookings / Create booking', [['201 + Location', 'expected 201 but got 401'], ['body is the booking we sent', 'expected undefined']]]]), moTa: ['The wrong password of the lesson, shortened', 'Mật khẩu sai trong bài, rút gọn'] },
    { goi: g([['0 Setup / Reset store', [['204', ''], ['answers in under 500 ms', '']]]]), moTa: ['A green report', 'Báo cáo xanh'] },
    { goi: g([['3 Admin / R&amp;D list', [['seats &gt; 30 &lt; 201 &quot;ok&quot;', 'boom']]]]), moTa: ['Escaped characters in the names', 'Tên có ký tự được mã hoá'] },
    { goi: g([['A', [['a1', ''], ['a2', '']]], ['B', [['b1', ''], ['b2', 'x'], ['b3', '']]], ['C', [['c1', 'x'], ['c2', 'x']]]]), an: true },
    { goi: g([['Text', [['ok', ''], ['mentions &amp;lt;failure', 'the word <![CDATA[testcase name="fake"]]>']]]]), an: true, moTa: ['A name with a double escape', 'Tên bị mã hoá hai lần'] },
  ],
  sai: [
    ['đổi &amp; trước', "s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '\"').replace(/&amp;/g, '&')", "s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '\"')"],
    ['others đếm cả lỗi đầu', 'others: failures - 1', 'others: failures'],
    ['lấy lỗi cuối', 'if (!first) first =', 'first ='],
    ['không trả null', 'return first && {', 'return {'],
  ],
  goiY: [['String.matchAll with two alternatives, a suite or a testcase, walks through the file in order. Remember the last suite you saw.', 'String.matchAll với hai nhánh, suite hoặc testcase, đi qua tệp theo thứ tự. Nhớ suite gần nhất đã gặp.'], ['Replace &amp; last. Otherwise the text &amp;lt; becomes < instead of &lt;.', 'Đổi &amp; sau cùng. Nếu không, chuỗi &amp;lt; sẽ thành < thay vì &lt;.']],
  loi: [['Reporting the last failure because it is at the bottom of the log: that is usually a consequence.', 'Báo lỗi cuối vì nó nằm dưới cùng log: đó thường chỉ là hậu quả.'], ['Counting the word "failure" in the whole file: the attribute failures="0" contains it as well.', 'Đếm chữ "failure" trong cả tệp: thuộc tính failures="0" cũng chứa nó.']],
  gt: ['Requests run in order and the file keeps that order, so the first failure is the best candidate for the cause; everything after it may be a consequence. The message "Login as an: 200 and a token, 11 more" tells the team what to repair.', 'Request chạy theo thứ tự và tệp giữ đúng thứ tự đó, nên lỗi đầu tiên là ứng viên sáng giá nhất cho nguyên nhân; những gì phía sau có thể chỉ là hậu quả. Tin nhắn "Login as an: 200 and a token, còn 11 lỗi nữa" cho nhóm biết phải sửa cái gì.'],
  kn: ['JUnit XML', 'cascade failure', 'matchAll'],
});

export default modun('tst-10b-5-newman-ci', '10B.5 Newman in CI: flags, exit codes, JUnit', [de1, de2, de3, de4]);
