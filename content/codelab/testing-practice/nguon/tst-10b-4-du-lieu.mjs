/** Testing · 10B.4 — Bảng giá trị biên (đáp án do api.js trả lời thật) · đọc CSV có BOM + ngoặc kép · bẫy "{{seats}}" · viết tệp dữ liệu diệt 9 lỗi biên. */
import { cs, jsBai, dePm, modun, q, qn, bang1, c, pre } from './_pm.mjs';
import { createApi } from './_postman/api.js';

/* gọi API thật (trong bộ nhớ) để lấy đáp án — không viết tay */
const api = createApi();
const dangNhap = (u) => JSON.parse(api({ method: 'POST', path: '/api/login', headers: {}, body: JSON.stringify({ username: u, password: 'labflow-demo' }) }).text).token;
const hoi = (r) => {
  const p = api({ method: 'POST', path: '/api/bookings', headers: { authorization: 'Bearer ' + dangNhap(r.user) }, body: JSON.stringify({ lab: r.lab, date: '2026-12-01', start: r.start, end: r.end, seats: r.seats }) });
  const b = JSON.parse(p.text);
  return { status: String(p.code), code: p.code === 201 ? b.status : b.error.code };
};
const HANG = [
  { start: '17:00', end: '21:00', seats: 20, user: 'an' },
  { start: '17:00', end: '21:30', seats: 20, user: 'an' },
  { start: '06:30', end: '07:30', seats: 20, user: 'an' },
  { start: '12:00', end: '16:30', seats: 20, user: 'an' },
  { start: '10:00', end: '10:45', seats: 20, user: 'an' },
  { start: '06:15', end: '07:00', seats: 20, user: 'an' },
  { start: '14:00', end: '13:00', seats: 20, user: 'an' },
  { start: '08:00', end: '09:00', seats: 31, user: 'an' },
  { start: '08:00', end: '09:00', seats: 31, user: 'thay' },
  { start: '08:00', end: '09:00', seats: 201, user: 'thay' },
].map((r, i) => ({ ...r, lab: 'BE-3' + String(i + 1).padStart(2, '0') }));
const MA = ['CONFIRMED', 'PENDING', 'OFF_GRID', 'END_BEFORE_START', 'OUTSIDE_HOURS', 'TOO_LONG', 'VALIDATION'];
const de1 = cs({
  ten: { en: 'Fill in the expectation columns of a boundary table', vi: 'Điền hai cột kết quả mong đợi của bảng giá trị biên' },
  kho: 'EASY', phut: 12, loai: 'table',
  en: `Rules of LabFlow Lite: open 07:00 to 21:00, at most 4 hours, a 30-minute grid, end after start, 1 to 200 seats, and a student (${c('an')}) needs approval above 30 seats while a lecturer (${c('thay')}) never does. A malformed value gives ${c('400 VALIDATION')}, a broken rule ${c('422')} with the name of the rule, a booking ${c('201')} with its status. The rules are checked in this order: grid, end after start, opening hours, length. Every row uses its own lab.`,
  vi: `Luật của LabFlow Lite: mở cửa 07:00 tới 21:00, tối đa 4 giờ, lưới 30 phút, giờ kết thúc sau giờ bắt đầu, 1 tới 200 chỗ, và sinh viên (${c('an')}) cần duyệt khi trên 30 chỗ còn giảng viên (${c('thay')}) thì không bao giờ. Giá trị sai dạng cho ${c('400 VALIDATION')}, trái luật cho ${c('422')} kèm tên luật, đặt được cho ${c('201')} kèm status. Luật được kiểm theo thứ tự: lưới, kết thúc sau bắt đầu, giờ mở cửa, độ dài. Mỗi dòng dùng một phòng riêng.`,
  bang: [bang1('b1', ['Fill in expectStatus and expectCode.', 'Điền expectStatus và expectCode.'],
    [{ ma: 'start', ten: 'start' }, { ma: 'end', ten: 'end' }, { ma: 'seats', ten: 'seats' }, { ma: 'user', ten: 'user' }, { ma: 'status', ten: 'expectStatus', luaChon: ['201', '400', '422'] }, { ma: 'code', ten: 'expectCode', luaChon: MA }],
    HANG.map((r) => ({ o: { start: r.start, end: r.end, seats: String(r.seats), user: r.user }, a: hoi(r) })),
    ['17:00 to 21:00 stands on two edges at once: exactly 4 hours and exactly the closing time, both allowed. 06:15 breaks two rules; the grid is checked first. 201 seats never reaches the rules: the value itself is outside 1 to 200, so the answer is 400. These answers were produced by running the API, not written by hand.', '17:00 tới 21:00 đứng trên hai mép cùng lúc: đúng 4 giờ và đúng giờ đóng cửa, cả hai đều được phép. 06:15 phạm hai luật; lưới được kiểm trước. 201 chỗ không tới được phần luật: bản thân giá trị đã ngoài khoảng 1 tới 200 nên trả 400. Các đáp án này do chạy API mà có, không viết tay.'])],
  goiY: [['First ask whether each value is well formed (400), then walk through the rules in the given order (422).', 'Trước hết hỏi từng giá trị có đúng dạng không (400), rồi mới đi qua các luật theo thứ tự đã cho (422).'], ['Mark the edges: 21:00 is allowed as an end, 4 hours is allowed, 30 seats is allowed.', 'Đánh dấu các mép: 21:00 được phép làm giờ kết thúc, 4 giờ được phép, 30 chỗ được phép.']],
  loi: [['Writing the expectation from what the API returned yesterday: the table must come from the rules, otherwise it only confirms the bugs.', 'Ghi kết quả mong đợi theo thứ API trả hôm qua: bảng phải đến từ luật, không thì nó chỉ xác nhận lỗi.'], ['Forgetting the role: the same 31 seats give two different answers.', 'Quên vai trò: cùng 31 chỗ mà có hai câu trả lời khác nhau.']],
  kn: ['boundary value analysis', 'expectStatus', 'order of checks'],
});

const de2 = jsBai({
  ten: { en: 'Read the CSV the way the runner does: BOM, quotes, strings', vi: 'Đọc CSV như trình chạy: BOM, ngoặc kép, chuỗi' },
  kho: 'MEDIUM', phut: 30,
  en: `<p>The BA exports the cases from Excel. Write ${c('readRows(csv)')}: the first line holds the column names, every other line becomes an object. This is what ${c('pm.iterationData')} would hold for each iteration.</p>
<ul><li>A byte-order mark (${c('\\uFEFF')}) before the first header is removed.</li>
<li>Lines end with ${c('\\n')} or ${c('\\r\\n')}; empty lines are skipped.</li>
<li>A cell in double quotes may contain commas; two double quotes inside it mean one.</li>
<li>Every value stays a string, spaces included: ${c('20')} becomes ${c('"20"')}.</li></ul>`,
  vi: `<p>BA xuất các ca kiểm thử từ Excel. Viết ${c('readRows(csv)')}: dòng đầu là tên cột, mỗi dòng còn lại thành một object. Đó là thứ ${c('pm.iterationData')} giữ ở từng iteration.</p>
<ul><li>Dấu BOM (${c('\\uFEFF')}) đứng trước tiêu đề đầu tiên bị bỏ đi.</li>
<li>Dòng kết thúc bằng ${c('\\n')} hoặc ${c('\\r\\n')}; dòng trống bị bỏ qua.</li>
<li>Ô nằm trong ngoặc kép được chứa dấu phẩy; hai dấu ngoặc kép liền nhau bên trong nghĩa là một.</li>
<li>Mọi giá trị vẫn là chuỗi, giữ cả khoảng trắng: ${c('20')} thành ${c('"20"')}.</li></ul>`,
  yc: [['A quoted cell never contains a line break in this exercise.', 'Trong bài này ô có ngoặc kép không chứa xuống dòng.'], ['Missing cells at the end of a line become empty strings.', 'Ô thiếu ở cuối dòng thành chuỗi rỗng.']],
  dau: `function readRows(csv) {
  // TODO: fine for simple files, wrong for Excel
  const lines = csv.split('\\n');
  const names = lines[0].split(',');
  return lines.slice(1).map((line) => {
    const cells = line.split(',');
    return Object.fromEntries(names.map((n, i) => [n, cells[i]]));
  });
}
`,
  giai: `function readRows(csv) {
  const cells = (line) => {
    const out = [''];
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') { out[out.length - 1] += '"'; i++; }  // "" inside quotes = one "
        else quoted = !quoted;
      } else if (ch === ',' && !quoted) {
        out.push('');
      } else {
        out[out.length - 1] += ch;
      }
    }
    return out;
  };
  const lines = csv.replace(/^\\uFEFF/, '').split(/\\r?\\n/).filter((l) => l !== '');
  const names = cells(lines[0]);
  return lines.slice(1).map((line) => {
    const values = cells(line);
    return Object.fromEntries(names.map((n, i) => [n, values[i] ?? '']));
  });
}
`,
  cases: [
    { goi: `readRows("case,seats,expectStatus\\n30 seats student,30,201\\n31 seats student,31,201\\n")`, moTa: ['Two plain rows', 'Hai dòng thường'] },
    { goi: `readRows("\\uFEFFcase,seats\\r\\nopen at 07:00,20\\r\\n")`, moTa: ['Saved by Excel: BOM and CRLF', 'Excel lưu: BOM và CRLF'] },
    { goi: `readRows('case,seats\\n"start = end, not allowed",20')`, moTa: ['A comma inside quotes', 'Dấu phẩy trong ngoặc kép'] },
    { goi: `readRows('case,note\\n"the ""big"" lab",')`, moTa: ['Doubled quotes and an empty last cell', 'Ngoặc kép nhân đôi và ô cuối rỗng'] },
    { goi: `readRows("a,b,c\\n1,2\\n\\n4,5,6")`, an: true, moTa: ['A short row and an empty line', 'Dòng thiếu ô và dòng trống'] },
    { goi: `readRows('"x,y",z\\n1,"2"')`, an: true, moTa: ['Quotes in the header line', 'Ngoặc kép ở dòng tiêu đề'] },
    { goi: `readRows('only,header')`, an: true },
    { goi: `readRows('a,b\\n" x",y ')`, an: true, moTa: ['Spaces belong to the value', 'Khoảng trắng thuộc về giá trị'] },
  ],
  sai: [
    ['quên BOM', ".replace(/^\\uFEFF/, '')", ''],
    ['quên CRLF', 'split(/\\r?\\n/)', "split('\\n')"],
    ['bỏ quên dấu ngoặc kép nhân đôi', `if (quoted && line[i + 1] === '"') { out[out.length - 1] += '"'; i++; }`, 'if (false) {}'],
    ['cắt khoảng trắng của ô', '    return out;', '    return out.map((x) => x.trim());'],
    ['ô thiếu thành undefined', "values[i] ?? ''", 'values[i]'],
  ],
  goiY: [['split(",") cannot know about quotes. Walk through the line character by character and remember whether you are inside quotes.', 'split(",") không biết gì về ngoặc kép. Đi qua từng ký tự và nhớ mình đang ở trong hay ngoài ngoặc kép.'], ['The BOM is one invisible character at position 0. Remove it before you split the lines.', 'BOM là một ký tự vô hình ở vị trí 0. Bỏ nó trước khi tách dòng.']],
  loi: [['A first column that is always undefined although the file "looks right": the BOM is part of its name.', 'Cột đầu luôn undefined dù tệp "nhìn đúng": BOM đã dính vào tên cột.'], ['Converting "20" to a number while reading: 007 becomes 7 and the phone number of the customer loses its zero.', 'Đổi "20" thành số ngay lúc đọc: 007 thành 7 và số điện thoại của khách mất số 0.']],
  gt: ['A CSV file has no types, only text; that is why the request body writes {{seats}} without quotes. The function keeps one state (inside or outside quotes), which is enough for this format.', 'Tệp CSV không có kiểu, chỉ có chữ; vì thế body của request viết {{seats}} không có ngoặc kép. Hàm giữ một trạng thái (trong hay ngoài ngoặc kép), với định dạng này thế là đủ.'],
  kn: ['CSV', 'BOM', 'pm.iterationData'],
});

const de3 = cs({
  ten: { en: 'Fifteen iterations, twelve red: read the run', vi: 'Mười lăm iteration, mười hai đỏ: đọc lượt chạy' },
  kho: 'MEDIUM', phut: 12,
  en: 'Your colleague runs the boundary table from CI and asks for help. Every number below was measured in the lesson.',
  vi: 'Đồng nghiệp chạy bảng giá trị biên từ CI và nhờ bạn đọc giúp. Mọi con số dưới đây đều được đo trong bài.',
  cau: [
    q('c1', [`The body says ${c('"seats": "{{seats}}"')} and the data comes from a CSV file. What does the API receive for the row with 20 seats?`, `Body viết ${c('"seats": "{{seats}}"')} và dữ liệu lấy từ tệp CSV. Với dòng 20 chỗ, API nhận được gì?`],
      [`The string ${c('"20"')}, which the strict schema refuses with 400`, `The number ${c('20')}, because JSON converts it`, `The text ${c('{{seats}}')}, because quotes switch variables off`, 'Nothing: Newman reports an error and skips the row'],
      ['The variable is filled in, but the quotes around it stay, so the value is a JSON string. Write "seats": {{seats}} without quotes.', 'Biến vẫn được điền, nhưng cặp ngoặc kép quanh nó còn nguyên nên giá trị là chuỗi JSON. Hãy viết "seats": {{seats}} không có ngoặc kép.']),
    qn('c2', ['In that run three rows are still green. Which ones? (Choose all.)', 'Trong lượt chạy đó ba dòng vẫn xanh. Những dòng nào? (Chọn tất cả.)'],
      ['0 seats, expected 400 VALIDATION', '201 seats, expected 400 VALIDATION', 'hour 24, expected 400 VALIDATION', '31 seats student, expected 201 PENDING', 'before opening, expected 422 OUTSIDE_HOURS'], [0, 1, 2],
      ['They expected 400 VALIDATION and got it, for the wrong field. A check of details[0].path would have shown "seats" where nobody expected it.', 'Chúng chờ 400 VALIDATION và nhận đúng thế, nhưng vì sai trường khác. Kiểm thêm details[0].path là thấy ngay "seats" ở chỗ không ai ngờ.']),
    q('c3', ['The file is correct again. The first run is green, the second run on the same server shows seven red rows with 409. What is the cause?', 'Tệp đã đúng lại. Lượt đầu xanh, lượt hai trên cùng máy chủ có bảy dòng đỏ với 409. Nguyên nhân là gì?'],
      ['The bookings of the first run still occupy the slots', 'The data file is read in another order the second time', 'The tokens of the first run have expired', 'Newman stops creating bookings after fifteen iterations'],
      ['Seven rows create bookings. Without a reset they are still there, so the same slot is taken. Reset the store first or make lab or date unique for each run.', 'Bảy dòng tạo lượt đặt. Không reset thì chúng vẫn còn nên khung giờ đó đã có người. Hãy reset kho trước, hoặc làm phòng hay ngày khác nhau ở mỗi lượt chạy.']),
    q('c4', [`The CI command still contains ${c('-n 3')} from the time when the test was written. What does the pipeline show?`, `Lệnh trong CI vẫn còn ${c('-n 3')} từ hồi viết test. Pipeline hiện gì?`],
      ['Green, after checking only the first three rows', 'Red, because twelve rows were not run', 'Green, after running every one of the fifteen rows three times', 'A warning that the data file has more rows'],
      ['-n limits the number of iterations and nothing complains about the rest. Twelve boundaries are unprotected and the job is green.', '-n giới hạn số iteration và không có gì kêu về phần còn lại. Mười hai giá trị biên không được canh mà job vẫn xanh.']),
    q('c5', [`Why does the lesson build the test name from the row, ${c("pm.iterationData.get('case') + ' → ' + want")}?`, `Vì sao bài học dựng tên test từ dòng dữ liệu, ${c("pm.iterationData.get('case') + ' → ' + want")}?`],
      ['A red line in the CI log then says which case failed', 'Newman refuses two tests with the same name in one collection', 'The name decides the order in which rows are run', 'Longer names make the JUnit file valid'],
      ['Fifteen tests called "status is right" would all look the same. The name also reveals a shifted row: a cell with an unquoted comma produces a nonsense name.', 'Mười lăm test cùng tên "status is right" thì nhìn y hệt nhau. Tên còn làm lộ dòng bị lệch: ô có dấu phẩy không bọc ngoặc kép sẽ cho ra cái tên vô nghĩa.']),
  ],
  goiY: [['A green row means "expected equals received", not "the rule was tested".', 'Dòng xanh nghĩa là "mong đợi bằng nhận được", không phải "luật đã được kiểm".'], ['For question 3 think about what the first run left behind on the server.', 'Câu 3: nghĩ xem lượt đầu đã để lại gì trên máy chủ.']],
  loi: [['Deleting the three green rows from the bug report because "they work".', 'Bỏ ba dòng xanh khỏi báo cáo lỗi vì "chúng chạy đúng".'], ['Adding a retry for the 409: the slot will still be taken the second time.', 'Thêm chạy lại cho lỗi 409: lần sau khung giờ vẫn có người.']],
  kn: ['iteration', 'wrong-reason pass', '-n', 'fresh data'],
});

const DDT = (rows) => `import { newman, pm } from './postman/newman.js';

// The table is the specification: one line per case, every line in its own lab.
const table = \`
case                      | lab    | start | end   | seats | user | status | code
${rows}
\`;
const rows = table.trim().split('\\n').slice(1).map((line) => {
  const [name, lab, start, end, seats, user, status, code] = line.split('|').map((cell) => cell.trim());
  return { case: name, lab, start, end, seats, user, status, code };
});

newman({
  name: 'Boundaries',
  auth: '{{token}}',
  item: [{
    name: 'Book one row', method: 'POST', url: '{{baseUrl}}/api/bookings',
    body: '{ "lab": "{{lab}}", "date": "2026-12-01", "start": "{{start}}", "end": "{{end}}", "seats": {{seats}} }',
    prerequest: () => pm.sendRequest({
      url: pm.variables.replaceIn('{{baseUrl}}/api/login'), method: 'POST',
      body: { mode: 'raw', raw: JSON.stringify({ username: pm.iterationData.get('user'), password: 'labflow-demo' }) },
    }, (err, res) => pm.variables.set('token', res.json().token)),
    test: () => {
      const want = Number(pm.iterationData.get('status'));
      const code = pm.iterationData.get('code');
      pm.test(pm.iterationData.get('case') + ' → ' + want + ' ' + code, () => {
        pm.response.to.have.status(want);
        const b = pm.response.json();
        pm.expect(want === 201 ? b.status : b.error.code).to.eql(code);
      });
    },
  }],
}, { data: rows });
`;
const de4 = dePm({
  ten: { en: 'Write the data file that catches fourteen boundary bugs', vi: 'Viết tệp dữ liệu bắt được mười bốn lỗi ở giá trị biên' },
  kho: 'HARD', phut: 40, toiThieu: 12,
  en: `<p>The request, the login and the test script are finished. Your work is the table. The starter has twelve comfortable cases, all in the middle of their range, and none of them notices a rule that is off by one. Replace and add rows until every planted bug makes at least one row red.</p>
<p>Rules: open 07:00 to 21:00 · at most 4 hours · 30-minute grid · end after start · 1 to 200 seats · a student needs approval above 30 seats, a lecturer (${c('thay')}) never. Two bookings in the same lab may touch (09:00 to 11:00 and 11:00 to 12:00) but not overlap.</p>`,
  vi: `<p>Request, phần đăng nhập và test script đã xong. Việc của bạn là cái bảng. Bản khởi đầu có mười hai ca an toàn, đều nằm giữa khoảng, và không ca nào thấy được luật lệch một đơn vị. Hãy thay và thêm dòng tới khi mỗi lỗi được cài làm đỏ ít nhất một dòng.</p>
<p>Luật: mở cửa 07:00 tới 21:00 · tối đa 4 giờ · lưới 30 phút · kết thúc sau bắt đầu · 1 tới 200 chỗ · sinh viên cần duyệt khi trên 30 chỗ, giảng viên (${c('thay')}) thì không. Hai lượt cùng phòng được chạm nhau (09:00 tới 11:00 và 11:00 tới 12:00) nhưng không được trùng.</p>`,
  yc: [['At least twelve rows, all green on the correct API.', 'Ít nhất mười hai dòng, tất cả xanh với API đúng.'], ['Change only the table.', 'Chỉ sửa cái bảng.'], ['Rows run from top to bottom on the same store.', 'Các dòng chạy từ trên xuống trên cùng một kho.']],
  dau: DDT(`morning                   | BE-401 | 09:00 | 10:00 | 20    | an   | 201    | CONFIRMED
afternoon                 | BE-402 | 14:00 | 16:00 | 20    | an   | 201    | CONFIRMED
early night               | BE-403 | 05:00 | 06:00 | 20    | an   | 422    | OUTSIDE_HOURS
late night                | BE-404 | 22:00 | 23:00 | 20    | an   | 422    | OUTSIDE_HOURS
six hours                 | BE-405 | 09:00 | 15:00 | 20    | an   | 422    | TOO_LONG
off grid                  | BE-406 | 09:10 | 10:00 | 20    | an   | 422    | OFF_GRID
end long before start     | BE-407 | 15:00 | 10:00 | 20    | an   | 422    | END_BEFORE_START
ten seats                 | BE-408 | 09:00 | 10:00 | 10    | an   | 201    | CONFIRMED
sixty seats               | BE-409 | 09:00 | 10:00 | 60    | an   | 201    | PENDING
sixty seats, lecturer     | BE-410 | 09:00 | 10:00 | 60    | thay | 201    | CONFIRMED
three hundred seats       | BE-411 | 09:00 | 10:00 | 300   | an   | 400    | VALIDATION
same slot again           | BE-401 | 09:00 | 10:00 | 20    | an   | 409    | OVERLAP`),
  giai: DDT(`open at 07:00             | BE-401 | 07:00 | 07:30 | 20    | an   | 201    | CONFIRMED
half an hour too early    | BE-402 | 06:30 | 07:30 | 20    | an   | 422    | OUTSIDE_HOURS
last slot ends 21:00      | BE-403 | 20:30 | 21:00 | 20    | an   | 201    | CONFIRMED
ends 21:30                | BE-404 | 20:30 | 21:30 | 20    | an   | 422    | OUTSIDE_HOURS
exactly 4 hours           | BE-405 | 08:00 | 12:00 | 20    | an   | 201    | CONFIRMED
4 and a half hours        | BE-406 | 08:00 | 12:30 | 20    | an   | 422    | TOO_LONG
end = start               | BE-407 | 09:00 | 09:00 | 20    | an   | 422    | END_BEFORE_START
end off grid              | BE-408 | 09:00 | 10:15 | 20    | an   | 422    | OFF_GRID
30 seats, student         | BE-409 | 09:00 | 10:00 | 30    | an   | 201    | CONFIRMED
31 seats, student         | BE-410 | 09:00 | 10:00 | 31    | an   | 201    | PENDING
31 seats, lecturer        | BE-411 | 09:00 | 10:00 | 31    | thay | 201    | CONFIRMED
0 seats                   | BE-412 | 09:00 | 10:00 | 0     | an   | 400    | VALIDATION
1 seat                    | BE-413 | 09:00 | 10:00 | 1     | an   | 201    | CONFIRMED
200 seats                 | BE-414 | 09:00 | 10:00 | 200   | thay | 201    | CONFIRMED
201 seats                 | BE-415 | 09:00 | 10:00 | 201   | thay | 400    | VALIDATION
first of two              | BE-416 | 09:00 | 11:00 | 20    | an   | 201    | CONFIRMED
touches the first         | BE-416 | 11:00 | 12:00 | 20    | an   | 201    | CONFIRMED
overlaps by half an hour  | BE-416 | 11:30 | 12:30 | 20    | an   | 409    | OVERLAP`),
  loi: [
    { label: '07:00 is refused', from: 'if (start < OPEN ||', to: 'if (start <= OPEN ||', goiY: ['a booking that starts exactly at opening time', 'một lượt bắt đầu đúng giờ mở cửa'] },
    { label: 'the lab closes at 21:30', from: 'const CLOSE = 21 * 60;', to: 'const CLOSE = 21 * 60 + 30;', goiY: ['one grid step after closing time', 'quá giờ đóng cửa một bước lưới'] },
    { label: 'the lab opens at 06:30', from: 'const OPEN = 7 * 60;', to: 'const OPEN = 6 * 60 + 30;', goiY: ['one grid step before opening time', 'trước giờ mở cửa một bước lưới'] },
    { label: '4 and a half hours are allowed', from: 'const MAX_MINUTES = 240;', to: 'const MAX_MINUTES = 270;', goiY: ['one grid step longer than 4 hours', 'dài hơn 4 giờ một bước lưới'] },
    { label: 'exactly 4 hours is too long', from: 'if (end - start > MAX_MINUTES)', to: 'if (end - start >= MAX_MINUTES)', goiY: ['08:00 to 12:00', '08:00 tới 12:00'] },
    { label: 'end = start is allowed', from: 'if (end <= start)', to: 'if (end < start)', goiY: ['a booking of zero minutes', 'một lượt dài 0 phút'] },
    { label: 'only the start time must be on the grid', from: 'if (start % 30 !== 0 || end % 30 !== 0)', to: 'if (start % 30 !== 0)', goiY: ['a correct start and an end at a quarter past', 'giờ bắt đầu đúng lưới, giờ kết thúc lẻ 15 phút'] },
    { label: '30 seats needs approval', from: 'input.seats > APPROVAL_SEATS', to: 'input.seats >= APPROVAL_SEATS', goiY: ['30 seats booked by a student', 'sinh viên đặt 30 chỗ'] },
    { label: '31 seats need no approval', from: 'const APPROVAL_SEATS = 30;', to: 'const APPROVAL_SEATS = 31;', goiY: ['the first group that needs approval', 'nhóm đầu tiên cần duyệt'] },
    { label: 'a lecturer needs approval as well', from: "user.role === 'STUDENT' && input.seats", to: 'input.seats', goiY: ['the same large group, booked by thay', 'cùng nhóm đông đó, do thay đặt'] },
    { label: '0 seats is accepted', from: 'input.seats < 1', to: 'input.seats < 0', goiY: ['below the smallest group', 'dưới nhóm nhỏ nhất'] },
    { label: '200 seats is refused', from: 'input.seats > 200', to: 'input.seats >= 200', goiY: ['the largest group that is still allowed', 'nhóm lớn nhất còn được phép'], an: true },
    { label: '201 seats are accepted', from: 'input.seats > 200', to: 'input.seats > 201', goiY: ['one more than the largest group', 'hơn nhóm lớn nhất một người'], an: true },
    { label: 'touching bookings count as overlap', from: 'b.start < input.end && input.start < b.end', to: 'b.start <= input.end && input.start <= b.end', goiY: ['two rows in the same lab, the second starts when the first ends', 'hai dòng cùng phòng, dòng sau bắt đầu khi dòng trước kết thúc'], an: true },
  ],
  goiY: [['For every number in the rules write two rows: the last value that is allowed and the first one that is not.', 'Với mỗi con số trong luật, viết hai dòng: giá trị cuối cùng còn được phép và giá trị đầu tiên không được phép.'], ['The overlap rule needs two rows that share a lab; the first one creates the neighbour.', 'Luật trùng giờ cần hai dòng cùng một phòng; dòng đầu tạo ra người hàng xóm.']],
  hayGap: [['Using one lab for all rows: the cases start to collide and the 409 hides the rule you wanted to test.', 'Dùng một phòng cho mọi dòng: các ca va vào nhau và lỗi 409 che mất luật bạn muốn kiểm.'], ['Trying 06:00 for "too early": it is refused by the correct code and by many wrong ones. The step next to the edge tells them apart.', 'Thử 06:00 cho ca "quá sớm": code đúng từ chối, nhiều bản code sai cũng từ chối. Bước sát mép mới phân biệt được.']],
  gt: ['<p>The code of the test did not change; only the data did, and the number of caught bugs went from almost none to all fourteen. A boundary bug moves the edge by one step, so only a value on the edge or one step beside it can see the difference.</p>', '<p>Code của test không đổi; chỉ dữ liệu đổi, và số lỗi bắt được từ gần như không có lên đủ mười bốn. Lỗi biên dời mép đi một bước, nên chỉ giá trị nằm trên mép hoặc sát mép một bước mới thấy khác biệt.</p>'],
  kn: ['data-driven test', 'boundary value', 'pm.iterationData'],
});
void pre;

export default modun('tst-10b-4-du-lieu', '10B.4 Data-driven tests: boundaries from a table', [de1, de2, de3, de4]);
