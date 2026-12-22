/** Testing · 10B.2 — Test script: thứ tự chạy script · "Create booking" · bảy bẫy xanh giả · danh sách admin không rơi vào forEach rỗng · test IDOR không xanh vì gõ sai biến. */
import { cs, dePm, modun, ord, bang1, c, pre, LOGIN } from './_pm.mjs';

const de1 = cs({
  ten: { en: 'Which script runs first? One request inside a folder', vi: 'Script nào chạy trước? Một request nằm trong folder' },
  kho: 'EASY', phut: 6, loai: 'order',
  en: 'A request sits in a folder; the collection, the folder and the request all have a pre-request script and a test script. Put the steps in the order Postman and Newman run them.',
  vi: 'Một request nằm trong folder; collection, folder và request đều có pre-request script và test script. Xếp các bước theo đúng thứ tự Postman và Newman chạy.',
  cau: [
    ord('o1', ['Order the seven steps of one request.', 'Xếp bảy bước của một request.'],
      ['Collection pre-request script', 'Folder pre-request script', 'Request pre-request script', 'The request is sent and the response arrives', 'Collection test script', 'Folder test script', 'Request test script'],
      ['Both halves go from the outside to the inside: collection, folder, request. So a token refreshed in the collection pre-request is ready before anything else, and the shared checks of the collection appear first in the report.', 'Cả hai nửa đều đi từ ngoài vào trong: collection, folder, request. Vì vậy token làm mới ở pre-request của collection có sẵn trước mọi thứ khác, và các phép kiểm dùng chung của collection hiện đầu tiên trong báo cáo.']),
    ord('o2', ['A test script creates a booking, then the next request reads it. Order the steps.', 'Test script tạo một lượt đặt, rồi request kế tiếp đọc lại. Xếp các bước.'],
      [`${c('POST /api/bookings')} is answered with 201`, `The test script reads the body with ${c('pm.response.json()')}`, `${c("pm.collectionVariables.set('bookingId', b.id)")}`, `The next request resolves ${c('{{bookingId}}')} in its URL`, `${c('GET /api/bookings/1')} is sent`],
      ['The id must be saved before the next URL is built. Saving it inside the test script of the first request is early enough, because the next request starts only after that script has finished.', 'Id phải được lưu trước khi URL kế tiếp được dựng. Lưu trong test script của request đầu là kịp, vì request sau chỉ bắt đầu khi script đó đã xong.']),
  ],
  goiY: [['The word "pre-request" tells you which three scripts come before the sending.', 'Chữ "pre-request" cho biết ba script nào đứng trước lúc gửi.'], ['Inside each half, start from the widest box: the collection.', 'Trong mỗi nửa, bắt đầu từ hộp rộng nhất: collection.']],
  loi: [['Expecting the order to turn around after the response (request, folder, collection). It does not.', 'Tưởng sau khi có phản hồi thứ tự đảo lại (request, folder, collection). Không phải vậy.'], ['Reading {{bookingId}} in the pre-request script of the request that creates the booking: it does not exist yet.', 'Đọc {{bookingId}} ở pre-request của chính request tạo lượt đặt: lúc đó nó chưa tồn tại.']],
  kn: ['pre-request script', 'test script', 'collection level'],
});

const de2 = dePm({
  ten: { en: 'The test script of "Create booking"', vi: 'Test script của "Create booking"' },
  kho: 'EASY', phut: 20, toiThieu: 3,
  en: `<p>The collection logs in and books BE-201 from 09:00 to 11:00 for 20 people. Its test only looks at the status code. Finish the script so that it also protects:</p>
<ul><li>the header ${c('Location')}: ${c('/api/bookings/')} followed by the id of the body;</li><li>the five fields that were sent;</li><li>the two fields the server computes: ${c('status')} is ${c('CONFIRMED')} and ${c('minutes')} is ${c('120')}.</li></ul>`,
  vi: `<p>Collection đăng nhập rồi đặt phòng BE-201 từ 09:00 tới 11:00 cho 20 người. Test hiện chỉ nhìn mã trạng thái. Viết nốt script để nó canh thêm:</p>
<ul><li>header ${c('Location')}: ${c('/api/bookings/')} kèm id có trong body;</li><li>năm trường đã gửi lên;</li><li>hai trường máy chủ tự tính: ${c('status')} là ${c('CONFIRMED')} và ${c('minutes')} là ${c('120')}.</li></ul>`,
  yc: [['Keep at least three pm.test in the run.', 'Lượt chạy có ít nhất ba pm.test.'], ['Every check stands inside a pm.test.', 'Mọi phép kiểm nằm trong pm.test.']],
  dau: `import { newman, pm } from './postman/newman.js';

${LOGIN}

newman({
  name: 'LabFlow Lite API',
  variable: { password: 'labflow-demo' },
  auth: '{{tokenAn}}',
  item: [
    login('an', 'tokenAn'),
    {
      name: 'Create booking', method: 'POST', url: '{{baseUrl}}/api/bookings',
      body: '{ "lab": "BE-201", "date": "2026-12-01", "start": "09:00", "end": "11:00", "seats": 20 }',
      test: () => {
        const b = pm.response.json();
        pm.test('201', () => pm.response.to.have.status(201));
        // TODO: Location, the five fields that were sent, status and minutes
        pm.test('there is an id', () => pm.expect(b.id).to.be.a('number'));
      },
    },
  ],
});
`,
  giai: `import { newman, pm } from './postman/newman.js';

${LOGIN}

newman({
  name: 'LabFlow Lite API',
  variable: { password: 'labflow-demo' },
  auth: '{{tokenAn}}',
  item: [
    login('an', 'tokenAn'),
    {
      name: 'Create booking', method: 'POST', url: '{{baseUrl}}/api/bookings',
      body: '{ "lab": "BE-201", "date": "2026-12-01", "start": "09:00", "end": "11:00", "seats": 20 }',
      test: () => {
        const b = pm.response.json();
        pm.test('201 + Location', () => {
          pm.response.to.have.status(201);
          pm.response.to.have.header('Location', '/api/bookings/' + b.id);
        });
        pm.test('body is the booking we sent', () => {
          pm.expect(b).to.include({ lab: 'BE-201', date: '2026-12-01', start: '09:00', end: '11:00', seats: 20 });
        });
        pm.test('the server computed status and minutes', () => {
          pm.expect(b.status).to.eql('CONFIRMED');
          pm.expect(b.minutes).to.eql(120);
        });
      },
    },
  ],
});
`,
  loi: [
    { label: 'Location points to /api/booking/1', from: "location: '/api/bookings/' +", to: "location: '/api/booking/' +", goiY: ['check the whole Location header', 'kiểm cả header Location'] },
    { label: 'the response forgets the lab', from: 'lab: b.lab, date', to: 'date', goiY: ['compare the fields you sent with to.include({...})', 'so các trường đã gửi bằng to.include({...})'] },
    { label: 'start and end are swapped in the response', from: 'start: b.start, end: b.end', to: 'start: b.end, end: b.start', goiY: ['check the values of start and end, not only that they exist', 'kiểm giá trị của start và end, không chỉ kiểm có mặt'] },
    { label: 'minutes is computed in hours', from: 'minutes: minutes(input.end) - minutes(input.start)', to: 'minutes: (minutes(input.end) - minutes(input.start)) / 60', goiY: ['two hours are 120 minutes', 'hai giờ là 120 phút'] },
    { label: 'every student booking waits for approval', from: 'input.seats > APPROVAL_SEATS', to: 'input.seats > 0', goiY: ['20 seats need no approval: which status?', '20 chỗ không cần duyệt: status nào?'], an: true },
  ],
  goiY: [['pm.response.to.have.header(name, value) checks one header; the name is case-insensitive.', 'pm.response.to.have.header(tên, giá trị) kiểm một header; tên không phân biệt hoa thường.'], ['pm.expect(b).to.include({ ... }) allows extra fields, so it does not break when the API adds one.', 'pm.expect(b).to.include({ ... }) cho phép thừa trường, nên không đỏ oan khi API thêm trường mới.']],
  hayGap: [['Checking only 201: the API can answer 201 with the wrong hours, and the app shows them to the user.', 'Chỉ kiểm 201: API có thể trả 201 với giờ sai, và app cứ thế hiện cho người dùng.'], ['Comparing the whole body with to.eql including id: the test turns red on the second run, when the id is 2.', 'So cả body bằng to.eql kể cả id: lượt chạy sau id là 2 thì test đỏ.']],
  gt: ['<p>Status, header and body together describe one answer. The id is not written by hand: the test takes it from the body and asks whether Location agrees with it, so the script works for any id.</p>', '<p>Mã trạng thái, header và body cùng nhau mới tả đủ một câu trả lời. Id không viết tay: test lấy id từ body rồi hỏi Location có khớp không, nên script đúng với mọi id.</p>'],
  kn: ['pm.response.to.have.header', 'to.include', 'Location'],
});

const KQ = ['green', 'red', 'never runs'];
const de3 = cs({
  ten: { en: 'Green, red or never run? Eight tests that look fine', vi: 'Xanh, đỏ hay không hề chạy? Tám test trông vẫn ổn' },
  kho: 'MEDIUM', phut: 12, loai: 'table',
  en: `All eight tests belong to requests of the same collection. The API is correct; ${c('GET /api/health')} answers 200 with ${c('{ "status": "ok" }')}, and the user has no bookings yet, so ${c('GET /api/bookings')} answers ${c('[]')}. What does the report show for each test?`,
  vi: `Tám test thuộc các request của cùng một collection. API đúng; ${c('GET /api/health')} trả 200 với ${c('{ "status": "ok" }')}, và người dùng chưa có lượt đặt nào nên ${c('GET /api/bookings')} trả ${c('[]')}. Báo cáo hiện gì cho từng test?`,
  bang: [bang1('b1', ['Choose the result of each test.', 'Chọn kết quả của từng test.'],
    [{ ma: 'req', ten: 'request' }, { ma: 'code', ten: 'test' }, { ma: 'kq', ten: 'result', luaChon: KQ }],
    [
      { o: { req: 'GET /api/bookings', code: "pm.test('t1', () => pm.response.json().forEach((b) => pm.expect(b.status).to.eql('CONFIRMED')))" }, a: { kq: 'green' } },
      { o: { req: 'GET /api/bookings', code: "pm.test('t2', () => pm.expect(pm.response.json()).to.have.length.above(0))" }, a: { kq: 'red' } },
      { o: { req: 'GET /api/health', code: "pm.test('t3', () => { pm.response.json().status === 'down'; })" }, a: { kq: 'green' } },
      { o: { req: 'GET /api/health', code: "pm.test('t4', () => pm.expect(pm.response.json()).to.equal({ status: 'ok' }))" }, a: { kq: 'red' } },
      { o: { req: 'GET /api/health', code: "pm.test('t5', () => pm.expect(pm.response.json()).to.eql({ status: 'ok' }))" }, a: { kq: 'green' } },
      { o: { req: 'GET /api/health', code: "pm.expect(pm.response.code).to.eql(500);  // next line:  pm.test('t6', () => pm.expect(1).to.eql(1))" }, a: { kq: 'never runs' } },
      { o: { req: 'GET /api/bookings/{{bookingID}}  (the variable is called bookingId)', code: "pm.test('t7', () => pm.response.to.have.status(404))" }, a: { kq: 'green' } },
      { o: { req: 'GET /api/health', code: "pm.test('t8', () => pm.response.to.have.header('content-type'))" }, a: { kq: 'green' } },
    ],
    ['t1: zero items, zero assertions. t3: a comparison without pm.expect is computed and thrown away. t4: equal asks for the same object, eql for the same content. t6: the bare pm.expect throws and the script stops there. t7: the API answers 404 to the nonsense id, so the test is green although nobody tested another user. t8: header names are case-insensitive.', 't1: không phần tử, không assertion. t3: phép so sánh không có pm.expect thì tính xong bị vứt đi. t4: equal hỏi có cùng một object không, eql hỏi có cùng nội dung không. t6: pm.expect đứng trần ném lỗi và script dừng ở đó. t7: API trả 404 cho cái id vô nghĩa nên test xanh dù chưa ai thử người dùng khác. t8: tên header không phân biệt hoa thường.'])],
  goiY: [['Ask for each test: which line can throw? If none can, it is green whatever the API says.', 'Hỏi với từng test: dòng nào có thể ném lỗi? Không dòng nào thì nó xanh dù API nói gì.'], ['An error outside pm.test ends the whole script, not one check.', 'Lỗi nằm ngoài pm.test kết thúc cả script, không phải một phép kiểm.']],
  loi: [['Counting green ticks as proof. Three of the green lines above check nothing.', 'Đếm dấu xanh làm bằng chứng. Ba dòng xanh ở trên chẳng kiểm gì.'], ['Fixing t4 by comparing JSON strings: use eql, that is what it is for.', 'Chữa t4 bằng cách so chuỗi JSON: hãy dùng eql, nó sinh ra để làm việc đó.']],
  kn: ['vacuous pass', 'eql / equal', 'assertion outside pm.test'],
});

const HAI_LUOT = (testAdmin) => `import { newman, pm } from './postman/newman.js';

${LOGIN}
const book = (lab, seats) => ({
  name: 'Book ' + lab + ' for ' + seats, method: 'POST', url: '{{baseUrl}}/api/bookings',
  body: '{ "lab": "' + lab + '", "date": "2026-12-01", "start": "09:00", "end": "11:00", "seats": ' + seats + ' }',
  test: () => {
    pm.test('201', () => pm.response.to.have.status(201));
    pm.collectionVariables.set('id' + seats, pm.response.json().id);
  },
});

newman({
  name: 'Admin list',
  variable: { password: 'labflow-demo' },
  auth: '{{tokenAn}}',
  item: [
    login('an', 'tokenAn'),
    login('boss', 'tokenBoss'),
    book('BE-201', 20),   // CONFIRMED, id saved as id20
    book('BE-202', 45),   // PENDING, id saved as id45
    {
      name: 'Admin lists all', url: '{{baseUrl}}/api/admin/bookings', auth: '{{tokenBoss}}',
      test: () => {
${testAdmin}
      },
    },
  ],
});
`;
const de4 = dePm({
  ten: { en: 'Test a list without falling into the empty forEach', vi: 'Test một danh sách mà không rơi vào forEach rỗng' },
  kho: 'MEDIUM', phut: 25, toiThieu: 6,
  en: `<p>Two bookings are created first: 20 seats (${c('CONFIRMED')}) and 45 seats (${c('PENDING')}); their ids are saved as ${c('id20')} and ${c('id45')}. The request "Admin lists all" then has a test that has never been red. Replace it. The list must be protected against: being empty, missing one of the two bookings, unknown or misspelt status values, and fields that must stay inside the server (${c('userId')}).</p>`,
  vi: `<p>Hai lượt đặt được tạo trước: 20 chỗ (${c('CONFIRMED')}) và 45 chỗ (${c('PENDING')}); id của chúng lưu thành ${c('id20')} và ${c('id45')}. Sau đó request "Admin lists all" có một test chưa bao giờ đỏ. Hãy thay nó. Danh sách phải được canh trước các chuyện: bị rỗng, thiếu một trong hai lượt, status lạ hoặc viết sai, và lộ trường chỉ được nằm trong máy chủ (${c('userId')}).</p>`,
  yc: [['The status of each of the two bookings is checked by its own expectation.', 'Status của từng lượt trong hai lượt được kiểm bằng khẳng định riêng.'], ['No forEach without a check of the length first.', 'Không forEach khi chưa kiểm độ dài.']],
  dau: HAI_LUOT(`        pm.test('200', () => pm.response.to.have.status(200));
        // TODO: green on an empty list, too
        pm.test('every booking has a status', () => {
          pm.response.json().forEach((b) => pm.expect(b.status).to.be.a('string'));
        });`),
  giai: HAI_LUOT(`        const list = pm.response.json();
        const find = (name) => list.find((b) => b.id === pm.collectionVariables.get(name));
        pm.test('200 and at least our two bookings', () => {
          pm.response.to.have.status(200);
          pm.expect(list).to.have.length.above(1);
        });
        pm.test('every status is a known one', () => {
          list.forEach((b) => pm.expect(b.status).to.be.oneOf(['CONFIRMED', 'PENDING', 'CANCELLED']));
        });
        pm.test('both bookings are there with the right status', () => {
          pm.expect(find('id20')).to.include({ lab: 'BE-201', status: 'CONFIRMED' });
          pm.expect(find('id45')).to.include({ lab: 'BE-202', status: 'PENDING' });
        });
        pm.test('no internal field leaves the server', () => {
          list.forEach((b) => pm.expect(b).to.not.have.property('userId'));
        });`),
  loi: [
    { label: 'the admin list is always empty', from: 'return reply(200, rows.map(toPublic));', to: 'return reply(200, []);', goiY: ['ask for the length before you loop', 'kiểm độ dài trước khi lặp'] },
    { label: 'the list only shows confirmed bookings', from: 'return reply(200, rows.map(toPublic));', to: "return reply(200, rows.filter((b) => b.status === 'CONFIRMED').map(toPublic));", goiY: ['look for the 45-seat booking by its id', 'tìm lượt 45 chỗ theo id'] },
    { label: 'PENDING is reported as CONFIRMED in the list', from: 'return reply(200, rows.map(toPublic));', to: "return reply(200, rows.map((b) => ({ ...toPublic(b), status: 'CONFIRMED' })));", goiY: ['CONFIRMED is a known status, but not the right one for 45 seats', 'CONFIRMED là status hợp lệ, nhưng không đúng cho 45 chỗ'] },
    { label: 'a new status value "WAITING" appears', from: "pending ? 'PENDING' : 'CONFIRMED'", to: "pending ? 'WAITING' : 'CONFIRMED'", goiY: ['to.be.oneOf([...]) lists what is allowed', 'to.be.oneOf([...]) kê ra những gì được phép'] },
    { label: 'the list leaks userId', from: 'return reply(200, rows.map(toPublic));', to: 'return reply(200, rows.map((b) => ({ ...toPublic(b), userId: b.userId })));', goiY: ['to.not.have.property(name)', 'to.not.have.property(tên)'], an: true },
  ],
  goiY: [['Find a booking by the id you saved: list.find((b) => b.id === pm.collectionVariables.get("id45")).', 'Tìm một lượt theo id đã lưu: list.find((b) => b.id === pm.collectionVariables.get("id45")).'], ['pm.expect(undefined).to.include({...}) throws, so a missing booking makes the test red by itself.', 'pm.expect(undefined).to.include({...}) ném lỗi, nên thiếu lượt đặt là test tự đỏ.']],
  hayGap: [['Checking only that every status is allowed: a list where everything is CONFIRMED passes.', 'Chỉ kiểm mọi status nằm trong nhóm cho phép: danh sách toàn CONFIRMED vẫn qua.'], ['Checking list[0] and list[1]: the test then depends on the order, which nobody promised.', 'Kiểm list[0] và list[1]: test phụ thuộc thứ tự, điều không ai hứa.']],
  gt: ['<p>A loop over a list says "for all"; it is true for an empty list. The test needs an existence claim as well: at least two items, and exactly these two with exactly these values. The absence of <code>userId</code> is a claim too, and it is the one that catches a leak after somebody changes the database query.</p>', '<p>Vòng lặp trên danh sách nói "với mọi"; danh sách rỗng thì câu đó luôn đúng. Test cần thêm khẳng định tồn tại: ít nhất hai phần tử, và đúng hai lượt này với đúng giá trị này. Việc không có <code>userId</code> cũng là một khẳng định, và chính nó bắt được chỗ rò khi ai đó đổi câu truy vấn.</p>'],
  kn: ['length.above', 'oneOf', 'to.not.have.property'],
});

const REQ = `// GIVEN: the two requests of the IDOR check. Another person may edit this file one day.
// READ ONLY: the grader uses its own copy.
export const readMine = { name: 'An reads her booking', url: '{{baseUrl}}/api/bookings/{{bookingId}}', auth: '{{tokenAn}}' };
export const readOther = { name: 'Binh reads An\\'s booking', url: '{{baseUrl}}/api/bookings/{{bookingId}}', auth: '{{tokenBinh}}' };
`;
const IDOR = (mine, other) => `import { newman, pm } from './postman/newman.js';
import { readMine, readOther } from './requests.js';

${LOGIN}

newman({
  name: 'IDOR',
  variable: { password: 'labflow-demo' },
  auth: '{{tokenAn}}',
  item: [
    login('an', 'tokenAn'),
    login('binh', 'tokenBinh'),
    {
      name: 'An books', method: 'POST', url: '{{baseUrl}}/api/bookings',
      body: '{ "lab": "BE-201", "date": "2026-12-01", "start": "09:00", "end": "11:00", "seats": 20 }',
      test: () => {
        pm.test('201', () => pm.response.to.have.status(201));
        pm.collectionVariables.set('bookingId', pm.response.json().id);
      },
    },
    {
      ...readMine,
      test: () => {
${mine}
      },
    },
    {
      ...readOther,
      test: () => {
${other}
      },
    },
  ],
});
`;
const de5 = dePm({
  ten: { en: 'An IDOR test that cannot pass by accident', vi: 'Một test IDOR không thể xanh nhờ may mắn' },
  kho: 'HARD', phut: 30, toiThieu: 5,
  en: `<p>"Another student gets 404" is the most valuable test of the collection and the easiest to fool: if the variable name in the URL is wrong, the API answers 404 to a nonsense id and the test is green. The two requests come from ${c('requests.js')}, which the grader will also damage.</p>
<p>Write the two scripts. An must get 200 and exactly the booking that was saved. Binh must get 404 with the code ${c('NOT_FOUND')}, no detail about the booking, and the request must really have asked for the saved id with Binh's token.</p>`,
  vi: `<p>"Sinh viên khác nhận 404" là test đáng giá nhất của collection và cũng dễ bị lừa nhất: tên biến trong URL sai thì API trả 404 cho cái id vô nghĩa và test xanh. Hai request lấy từ ${c('requests.js')}, tệp này máy chấm cũng sẽ làm hỏng.</p>
<p>Viết hai script. An phải nhận 200 và đúng lượt đặt đã lưu. Bình phải nhận 404 với mã ${c('NOT_FOUND')}, không kèm chi tiết nào về lượt đặt, và request phải thật sự hỏi đúng id đã lưu bằng token của Bình.</p>`,
  yc: [['Check the URL that was sent, not the one you meant.', 'Kiểm URL đã gửi đi, không phải URL bạn định gửi.'], ['Do not edit requests.js.', 'Không sửa requests.js.']],
  them: { 'requests.js': REQ },
  dau: IDOR(`        pm.test('200', () => pm.response.to.have.status(200));`, `        // TODO: can this be green although nobody tested another user?
        pm.test('another student gets 404', () => pm.response.to.have.status(404));`),
  giai: IDOR(`        pm.test('200, the booking we saved', () => {
          pm.response.to.have.status(200);
          pm.expect(pm.response.json().id).to.eql(pm.collectionVariables.get('bookingId'));
        });`, `        pm.test('the request asked for the saved id, as Binh', () => {
          pm.expect(pm.request.url.getPath()).to.eql('/api/bookings/' + pm.collectionVariables.get('bookingId'));
          pm.expect(pm.request.headers.get('Authorization')).to.eql('Bearer ' + pm.collectionVariables.get('tokenBinh'));
        });
        pm.test('404 NOT_FOUND and nothing else', () => {
          pm.response.to.have.status(404);
          pm.expect(pm.response.json()).to.eql({ error: { code: 'NOT_FOUND' } });
        });`),
  loi: [
    { label: 'IDOR: any student may read any booking', from: '(booking.userId === user.id ||', to: '(true ||', goiY: ['Binh must not get 200', 'Bình không được nhận 200'] },
    { label: 'the URL of Binh’s request says {{bookingID}}', file: 'requests.js', from: "name: 'Binh reads An\\'s booking', url: '{{baseUrl}}/api/bookings/{{bookingId}}'", to: "name: 'Binh reads An\\'s booking', url: '{{baseUrl}}/api/bookings/{{bookingID}}'", goiY: ['compare pm.request.url.getPath() with the saved id', 'so pm.request.url.getPath() với id đã lưu'] },
    { label: 'Binh’s request asks for booking 999', file: 'requests.js', from: "name: 'Binh reads An\\'s booking', url: '{{baseUrl}}/api/bookings/{{bookingId}}'", to: "name: 'Binh reads An\\'s booking', url: '{{baseUrl}}/api/bookings/999'", goiY: ['"no braces in the URL" is not enough: compare with the id', '"URL không còn ngoặc nhọn" là chưa đủ: hãy so với id'] },
    { label: 'the error tells who owns the booking', from: "if (!mine) return fail(404, 'NOT_FOUND');", to: "if (!mine) return fail(404, 'NOT_FOUND', booking ? { owner: booking.userId } : {});", goiY: ['compare the whole error body', 'so cả body lỗi'] },
    { label: 'An gets the newest booking whatever id she asks for, with a wrong id', from: 'return reply(200, toPublic(booking));', to: 'return reply(200, { ...toPublic(booking), id: booking.id + 1 });', goiY: ['check the id in An’s answer', 'kiểm id trong câu trả lời cho An'], an: true },
  ],
  goiY: [['Two tests for Binh: first "the right question was asked", then "the answer is a refusal".', 'Hai test cho Bình: trước hết "đã hỏi đúng câu", sau đó "câu trả lời là từ chối".'], ['pm.request.headers.get("Authorization") shows the token that was really sent.', 'pm.request.headers.get("Authorization") cho thấy token thật sự được gửi.']],
  hayGap: [['Only checking that the URL has no {{: a wrong but existing number, such as 999, still passes.', 'Chỉ kiểm URL không còn {{: một con số sai nhưng hợp lệ, như 999, vẫn lọt.'], ['Accepting 403 as well: it confirms to a stranger that the booking exists.', 'Chấp nhận cả 403: câu trả lời đó xác nhận cho người lạ rằng lượt đặt có thật.']],
  gt: ['<p>A test that expects a refusal has two ways to be green: the rule works, or the question was wrong. The first test removes the second way. Comparing the whole error body with <code>to.eql</code> also catches a server that refuses politely and leaks the owner in the same sentence.</p>', '<p>Test chờ một lời từ chối có hai cách để xanh: luật hoạt động, hoặc câu hỏi bị sai. Test thứ nhất loại bỏ cách sau. So cả body lỗi bằng <code>to.eql</code> còn bắt được máy chủ từ chối lịch sự mà lại lộ tên chủ trong cùng câu trả lời.</p>'],
  kn: ['IDOR', 'pm.request.url', 'vacuous pass'],
});
void pre;

export default modun('tst-10b-2-test-script', '10B.2 Test scripts: pm.test, Chai and seven traps', [de1, de2, de3, de4, de5]);
