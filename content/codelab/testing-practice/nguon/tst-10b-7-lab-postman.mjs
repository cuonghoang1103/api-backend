/** Testing · Lab 10B — Đọc kết quả máy chấm · Lab: collection bắt đủ 8 bug (đúng danh sách của bài) · đợt hai: 7 bug không báo trước. */
import { cs, dePm, modun, q, c, LOGIN } from './_pm.mjs';

const de1 = cs({
  ten: { en: 'Read the grader: why did these tests miss the bug?', vi: 'Đọc kết quả máy chấm: vì sao các test này bỏ lọt lỗi?' },
  kho: 'EASY', phut: 10,
  en: 'A classmate’s collection is green on the real API and catches 6 of the 8 planted bugs. Explain the result before you write your own.',
  vi: 'Collection của một bạn cùng lớp xanh với API thật và bắt 6 trong 8 lỗi được cài. Giải thích kết quả trước khi viết bản của bạn.',
  cau: [
    q('c1', [`The bug: ${c('09:00–11:00')} also blocks ${c('11:00–12:00')}. The test books 11:00 to 12:00 in a fresh lab ${c('BE-205')} and expects 201. Why is it green on the broken API?`, `Lỗi: ${c('09:00–11:00')} chặn luôn ${c('11:00–12:00')}. Test đặt 11:00 tới 12:00 ở một phòng mới ${c('BE-205')} và chờ 201. Vì sao nó vẫn xanh trên API hỏng?`],
      ['The lab is empty, so there is no neighbour to collide with', 'The API treats a lab it has never seen before as a room without any rules', '201 is also the answer for a refused booking', 'The overlap rule is only checked for lecturers'],
      ['The test has the right name and the wrong setup. The second booking must be in the same lab on the same day as the first.', 'Test có cái tên đúng và phần dựng dữ liệu sai. Lượt thứ hai phải cùng phòng, cùng ngày với lượt đầu.']),
    q('c2', ['The bug: a class of exactly 30 has to wait for approval. The test books 30 seats and expects 201. Why does it miss the bug?', 'Lỗi: lớp đúng 30 người phải chờ duyệt. Test đặt 30 chỗ và chờ 201. Vì sao bỏ lọt?'],
      [`Both versions answer 201; only the field ${c('status')} differs`, 'The boundary is 31, so 30 is never affected', 'The booking of the first run is still there and hides the difference', 'Newman does not read the body of a 201'],
      ['The edge is right, the observation is wrong. Look at what changes for the user: CONFIRMED becomes PENDING.', 'Mép thì đúng, chỗ nhìn thì sai. Hãy nhìn thứ thay đổi đối với người dùng: CONFIRMED thành PENDING.']),
    q('c3', [`The bug: "not an admin" was changed to "is a student". Which login do you need to see it?`, `Lỗi: "không phải admin" bị đổi thành "là sinh viên". Bạn cần đăng nhập bằng ai để thấy nó?`],
      ['A lecturer', 'A second student with bookings of his own', 'The admin, with a wrong password', 'Nobody: the request without a token shows it'],
      ['For students and for the admin both versions agree. Only the group in between gets a different answer.', 'Với sinh viên và với admin hai bản trả lời giống nhau. Chỉ nhóm ở giữa nhận câu trả lời khác.']),
    q('c4', ['The bug: "my bookings" returns the bookings of everybody. Which assertion finds it?', 'Lỗi: "lượt đặt của tôi" trả lượt đặt của mọi người. Khẳng định nào tìm ra nó?'],
      ['Binh’s list does not include the id of An’s booking', 'An’s list includes the id of An’s booking', 'The status of the list request is 200 and its body is valid JSON', 'The answer is a JSON array'],
      ['The bug adds something, so you must assert an absence. An’s own booking is in her list with and without the bug.', 'Lỗi này thêm thứ thừa vào, nên phải khẳng định sự vắng mặt. Lượt của An thì có lỗi hay không vẫn nằm trong danh sách của An.']),
    q('c5', ['A collection that is red on the real API scores 0, whatever it catches. Why is that fair?', 'Collection đỏ trên API thật thì được 0 điểm, bắt được bao nhiêu cũng vậy. Vì sao thế là công bằng?'],
      ['A test that is always red cannot tell a good API from a broken one', 'Red tests take longer to run than green ones', 'The real API must never be tested', 'The grader cannot count red tests'],
      ['Such a collection would "catch" all eight bugs without looking at any of them.', 'Collection như thế sẽ "bắt" đủ tám lỗi mà chẳng hề nhìn tới lỗi nào.']),
  ],
  goiY: [['For every bug ask: which user, which data and which field make the two versions answer differently?', 'Với mỗi lỗi hỏi: người dùng nào, dữ liệu nào, trường nào làm hai bản trả lời khác nhau?'], ['A test can fail in its setup or in its assertion. Decide which half is guilty.', 'Test có thể hỏng ở phần dựng dữ liệu hoặc phần khẳng định. Xác định nửa nào có lỗi.']],
  loi: [['Believing the name of a test. "Back-to-back is free" was green without any neighbour.', 'Tin vào tên test. "Back-to-back is free" xanh trong khi chẳng có hàng xóm nào.'], ['Adding more assertions to a request that can never show the bug.', 'Thêm khẳng định vào một request vốn không bao giờ làm lộ lỗi.']],
  kn: ['planted bug', 'setup', 'assertion'],
});

const KHUNG = (muc) => `import { newman, pm } from './postman/newman.js';

${LOGIN}
const code = (status, name) => () => pm.test(status + ' ' + name, () => {
  pm.response.to.have.status(status);
  pm.expect(pm.response.json().error.code).to.eql(name);
});
const booking = (lab, start, end, seats, extra = '') =>
  '{ "lab": "' + lab + '", "date": "2026-12-01", "start": "' + start + '", "end": "' + end + '", "seats": ' + seats + extra + ' }';
const book = { method: 'POST', url: '{{baseUrl}}/api/bookings' };

newman({
  name: 'LabFlow Lite API',
  variable: { password: 'labflow-demo' },
  auth: '{{tokenAn}}',
  test: () => {
    if (pm.response.code !== 204) pm.test('JSON body', () => pm.response.to.be.json);
  },
  item: [
    { name: '0 Setup', item: [{ name: 'Reset store', method: 'POST', url: '{{baseUrl}}/api/test/reset', auth: 'none', test: () => pm.test('204', () => pm.response.to.have.status(204)) }] },
    { name: '1 Auth', item: [login('an', 'tokenAn'), login('binh', 'tokenBinh'), login('boss', 'tokenBoss')] },
${muc}
  ],
});
`;
const BOOKINGS = `    {
      name: '2 Bookings',
      item: [
        {
          ...book, name: 'Create booking', body: booking('BE-201', '09:00', '11:00', 20),
          test: () => {
            const b = pm.response.json();
            pm.test('201 + Location', () => {
              pm.response.to.have.status(201);
              pm.response.to.have.header('Location', '/api/bookings/' + b.id);
            });
            pm.collectionVariables.set('bookingId', b.id);
          },
        },
        { name: 'Another student cannot read it', url: '{{baseUrl}}/api/bookings/{{bookingId}}', auth: '{{tokenBinh}}', test: code(404, 'NOT_FOUND') },
        { ...book, name: 'Same slot again', body: booking('BE-201', '10:00', '12:00', 20), test: code(409, 'OVERLAP') },
        { ...book, name: 'Role in the body', body: booking('BE-202', '09:00', '11:00', 20, ', "role": "ADMIN"'), test: code(400, 'VALIDATION') },
        { ...book, name: 'Off the grid', body: booking('BE-203', '09:15', '11:00', 20), test: code(422, 'OFF_GRID') },
      ],
    },
    { name: '3 Admin', item: [{ name: 'Student cannot list all', url: '{{baseUrl}}/api/admin/bookings', test: code(403, 'FORBIDDEN') }] },`;
const de2 = dePm({
  ten: { en: 'Lab 10B in the browser: a collection that catches all 8 planted bugs', vi: 'Lab 10B trên trình duyệt: collection bắt đủ 8 lỗi được cài' },
  kho: 'HARD', phut: 60, dangBai: 'lab', toiThieu: 15,
  en: `<p>This is the Lab of the chapter without Newman on your machine: the same API, the same eight bugs, the same question. The starter is the collection of lessons 10B.1 and 10B.2; it catches four bugs. Add a folder ${c('4 Lab')} for the rules nobody tested: who counts as an admin, bookings that touch, the edge at 30 seats, and "my bookings" (${c('GET /api/bookings')}).</p>
<p>The lecturer's account is ${c('thay')}, with the same demo password.</p>`,
  vi: `<p>Đây là Lab của chương mà không cần Newman trên máy: cùng API, cùng tám lỗi, cùng câu hỏi. Bản khởi đầu là collection của bài 10B.1 và 10B.2; nó bắt bốn lỗi. Hãy thêm folder ${c('4 Lab')} cho những luật chưa ai test: ai được tính là admin, hai lượt đặt chạm nhau, mép 30 chỗ, và "lượt đặt của tôi" (${c('GET /api/bookings')}).</p>
<p>Tài khoản giảng viên là ${c('thay')}, dùng cùng mật khẩu demo.</p>`,
  yc: [['Green on the correct API.', 'Xanh với API đúng.'], ['All eight bugs turn the run red.', 'Cả tám lỗi đều làm lượt chạy đỏ.'], ['Name every new test after the rule it protects.', 'Đặt tên mỗi test mới theo luật nó bảo vệ.']],
  dau: KHUNG(`${BOOKINGS}
    // TODO: { name: '4 Lab', item: [ … ] }`),
  giai: KHUNG(`${BOOKINGS}
    {
      name: '4 Lab',
      item: [
        login('thay', 'tokenThay'),
        { name: 'A lecturer is not an admin', url: '{{baseUrl}}/api/admin/bookings', auth: '{{tokenThay}}', test: code(403, 'FORBIDDEN') },
        {
          // same lab, same day, starts exactly when "Create booking" ends
          ...book, name: 'Right after mine is free', body: booking('BE-201', '11:00', '12:00', 20),
          test: () => pm.test('back-to-back is 201, not 409', () => pm.response.to.have.status(201)),
        },
        {
          ...book, name: '30 seats: no approval', body: booking('BE-204', '09:00', '10:00', 30),
          test: () => pm.test('30 seats → CONFIRMED', () => pm.expect(pm.response.json().status).to.eql('CONFIRMED')),
        },
        {
          ...book, name: '31 seats: approval', body: booking('BE-205', '09:00', '10:00', 31),
          test: () => pm.test('31 seats → PENDING', () => pm.expect(pm.response.json().status).to.eql('PENDING')),
        },
        {
          name: 'Binh does not see An’s bookings', url: '{{baseUrl}}/api/bookings', auth: '{{tokenBinh}}',
          test: () => pm.test('my bookings are only mine', () => {
            pm.response.to.have.status(200);
            const ids = pm.response.json().map((b) => b.id);
            pm.expect(ids).to.not.include(pm.collectionVariables.get('bookingId'));
          }),
        },
        {
          name: 'An sees her own', url: '{{baseUrl}}/api/bookings',
          test: () => pm.test('and mine are there', () => {
            const ids = pm.response.json().map((b) => b.id);
            pm.expect(ids).to.include(pm.collectionVariables.get('bookingId'));
          }),
        },
      ],
    },`),
  loi: [
    { label: 'B1 another student can read my booking', from: '(booking.userId === user.id ||', to: '(true ||', goiY: ['the starter already has this test: keep it', 'bản khởi đầu đã có test này: giữ lại'] },
    { label: 'B2 a lecturer passes the admin check', from: "if (user.role !== 'ADMIN') return", to: "if (user.role === 'STUDENT') return", goiY: ['log in as thay and ask for the admin list', 'đăng nhập bằng thay rồi xin danh sách admin'] },
    { label: 'B3 back-to-back bookings count as overlap', from: 'b.start < input.end && input.start < b.end', to: 'b.start <= input.end && input.start <= b.end', goiY: ['same lab, same day, 11:00 to 12:00', 'cùng phòng, cùng ngày, 11:00 tới 12:00'] },
    { label: 'B4 exactly 30 seats needs approval', from: 'input.seats > APPROVAL_SEATS', to: 'input.seats >= APPROVAL_SEATS', goiY: ['look at status, not at 201', 'nhìn status, đừng nhìn 201'] },
    { label: 'B5 Location points to a wrong path', from: "location: '/api/bookings/' +", to: "location: '/api/booking/' +", goiY: ['the starter already checks Location: keep it', 'bản khởi đầu đã kiểm Location: giữ lại'] },
    { label: 'B6 unknown fields are accepted', from: 'for (const key of Object.keys(input)) if (!allowed.includes(key))', to: 'for (const key of []) if (!allowed.includes(key))', goiY: ['the request with role in the body', 'request có role trong body'] },
    { label: 'B7 rule errors answer 400, not 422', from: 'if (rule) return fail(422, rule);', to: 'if (rule) return fail(400, rule);', goiY: ['the request off the grid', 'request lệch lưới'] },
    { label: 'B8 "my bookings" lists everyone', from: 'rows.filter((b) => b.userId === user.id).map(toPublic)', to: 'rows.map(toPublic)', goiY: ['assert what must NOT be in Binh’s list', 'khẳng định thứ KHÔNG được có trong danh sách của Bình'] },
  ],
  goiY: [['B2 only shows for somebody who is neither a student nor an admin.', 'B2 chỉ lộ với người không phải sinh viên cũng không phải admin.'], ['B3 needs a neighbour: same lab, same day, starting exactly when the first booking ends.', 'B3 cần một người hàng xóm: cùng phòng, cùng ngày, bắt đầu đúng lúc lượt đầu kết thúc.'], ['B4 changes nothing about 201. B8 makes a list longer.', 'B4 không đổi gì ở 201. B8 làm một danh sách dài ra.']],
  hayGap: [['Booking the neighbour in a new lab: an empty lab cannot show an overlap bug.', 'Đặt lượt hàng xóm ở phòng mới: phòng trống không thể làm lộ lỗi trùng giờ.'], ['Testing only 31 seats: PENDING is correct in both versions.', 'Chỉ test 31 chỗ: PENDING đúng ở cả hai bản.']],
  gt: ['<p>Each new request is placed where the two versions of the API disagree: a third role, a shared edge in time, a shared edge in number, and somebody else’s list. The four old tests stay, because the lab counts bugs, not new lines.</p><p>In the course the same collection is graded by <code>cham-lab.mjs</code> with the real Newman and a real server; the result is the same, 8 of 8.</p>', '<p>Mỗi request mới được đặt đúng chỗ hai bản API bất đồng: một vai trò thứ ba, một mép chung về giờ, một mép về số lượng, và danh sách của người khác. Bốn test cũ vẫn giữ, vì Lab đếm số lỗi bắt được chứ không đếm dòng mới.</p><p>Trong khoá, chính collection này được chấm bằng <code>cham-lab.mjs</code> với Newman thật và máy chủ thật; kết quả như nhau, 8 trên 8.</p>'],
  kn: ['planted bug', 'collection', 'regression suite'],
});

const DOT2 = (muc) => KHUNG(`    {
      name: '2 Bookings',
      item: [
        {
          ...book, name: 'Create booking', body: booking('BE-201', '09:00', '11:00', 20),
          test: () => {
            pm.test('201', () => pm.response.to.have.status(201));
            pm.collectionVariables.set('bookingId', pm.response.json().id);
          },
        },
${muc}
      ],
    },`);
const de3 = dePm({
  ten: { en: 'Second wave: seven bugs, and only the bug reports of the users', vi: 'Đợt hai: bảy lỗi, và chỉ có lời than của người dùng' },
  kho: 'HARD', phut: 60, dangBai: 'deep-lab', toiThieu: 10,
  en: `<p>A week later support forwards seven complaints. Nobody says which line is wrong, as in real life. For each complaint write the request and the test that would have caught it.</p>
<ol><li>"BE-201 is taken on Tuesday morning, so I cannot book it on Wednesday morning either."</li>
<li>"The room is full from 09:00 to 11:00, but the system let me book 08:30 to 11:30."</li>
<li>"I am a lecturer. My class of 60 has been waiting for approval for two days."</li>
<li>"The admin opens my booking from the list and gets 'not found'."</li>
<li>"I typed my password wrong and I was logged in anyway."</li>
<li>"The app says 'internal problem' when I forget the date. It should tell me which field is missing."</li>
<li>"My two-hour booking is shown as 200 minutes."</li></ol>`,
  vi: `<p>Một tuần sau, bộ phận hỗ trợ chuyển sang bảy lời than. Không ai nói dòng nào sai, y như ngoài đời. Với mỗi lời than, viết request và test đáng lẽ đã bắt được nó.</p>
<ol><li>"BE-201 có người sáng thứ Ba, nên sáng thứ Tư tôi cũng không đặt được."</li>
<li>"Phòng kín từ 09:00 tới 11:00 mà hệ thống vẫn cho tôi đặt 08:30 tới 11:30."</li>
<li>"Tôi là giảng viên. Lớp 60 người của tôi chờ duyệt hai ngày nay."</li>
<li>"Admin mở lượt đặt của tôi từ danh sách thì bị báo 'không tìm thấy'."</li>
<li>"Tôi gõ sai mật khẩu mà vẫn vào được."</li>
<li>"App báo 'lỗi nội bộ' khi tôi quên nhập ngày. Đáng lẽ phải nói thiếu trường nào."</li>
<li>"Lượt đặt hai tiếng của tôi hiện là 200 phút."</li></ol>`,
  yc: [['One test per complaint, named after the rule.', 'Mỗi lời than một test, đặt tên theo luật.'], ['Everything stays green on the correct API.', 'Mọi thứ vẫn xanh với API đúng.']],
  dau: DOT2(`        { ...book, name: 'Same slot again', body: booking('BE-201', '09:00', '11:00', 20), test: code(409, 'OVERLAP') },
        // TODO: one request per complaint`),
  giai: DOT2(`        { ...book, name: 'Same slot again', body: booking('BE-201', '09:00', '11:00', 20), test: code(409, 'OVERLAP') },
        {
          // 1: same lab and hours, another day
          ...book, name: 'The next day is free', body: booking('BE-201', '09:00', '11:00', 20).replace('2026-12-01', '2026-12-02'),
          test: () => pm.test('another day does not collide', () => pm.response.to.have.status(201)),
        },
        { ...book, name: 'Around the existing booking', body: booking('BE-201', '08:30', '11:30', 20), test: code(409, 'OVERLAP') },   // 2
        login('thay', 'tokenThay'),
        {
          ...book, name: 'A large class of a lecturer', auth: '{{tokenThay}}', body: booking('BE-301', '09:00', '11:00', 60),   // 3
          test: () => pm.test('a lecturer needs no approval', () => pm.expect(pm.response.json().status).to.eql('CONFIRMED')),
        },
        {
          name: 'The admin opens An’s booking', url: '{{baseUrl}}/api/bookings/{{bookingId}}', auth: '{{tokenBoss}}',   // 4
          test: () => pm.test('200, the booking of another user', () => {
            pm.response.to.have.status(200);
            pm.expect(pm.response.json().id).to.eql(pm.collectionVariables.get('bookingId'));
          }),
        },
        {
          name: 'Wrong password', method: 'POST', url: '{{baseUrl}}/api/login', auth: 'none',   // 5
          body: '{ "username": "an", "password": "nope" }', test: code(401, 'BAD_LOGIN'),
        },
        {
          ...book, name: 'The date is missing', body: '{ "lab": "BE-302", "start": "09:00", "end": "11:00", "seats": 20 }',   // 6
          test: () => pm.test('400 names the missing field', () => {
            pm.response.to.have.status(400);
            const { code: name, details } = pm.response.json().error;
            pm.expect(name).to.eql('VALIDATION');
            pm.expect(details.map((d) => d.path)).to.include('date');
          }),
        },
        {
          ...book, name: 'Two hours', body: booking('BE-303', '13:30', '15:30', 20),   // 7
          test: () => pm.test('two hours are 120 minutes', () => pm.expect(pm.response.json().minutes).to.eql(120)),
        },`),
  loi: [
    { label: 'complaint 1: the date', from: 'b.lab === input.lab && b.date === input.date &&', to: 'b.lab === input.lab &&', goiY: ['same lab, same hours, the next day', 'cùng phòng, cùng giờ, ngày hôm sau'] },
    { label: 'complaint 2: 08:30 to 11:30', from: 'b.start < input.end && input.start < b.end', to: 'b.start <= input.start && input.start < b.end', goiY: ['a booking that begins before and ends after the existing one', 'một lượt bắt đầu trước và kết thúc sau lượt đã có'] },
    { label: 'complaint 3: the lecturer', from: "user.role === 'STUDENT' && input.seats", to: 'input.seats', goiY: ['60 seats with the token of thay', '60 chỗ với token của thay'] },
    { label: 'complaint 4: the admin', from: "(booking.userId === user.id || user.role === 'ADMIN')", to: 'booking.userId === user.id', goiY: ['read An’s booking with the token of boss', 'đọc lượt của An bằng token của boss'] },
    { label: 'complaint 5: the password', from: 'if (!role || input.password !== PASSWORD)', to: 'if (!role)', goiY: ['a login that must fail', 'một lần đăng nhập phải thất bại'] },
    { label: 'complaint 6: the missing date', from: "if (details.length) return fail(400, 'VALIDATION', { details });", to: "if (details.length) return fail(400, 'VALIDATION');", goiY: ['the code is not enough: look for the field name in details', 'chỉ mã lỗi là chưa đủ: tìm tên trường trong details'], an: true },
    { label: 'complaint 7: the minutes', from: 'minutes: minutes(input.end) - minutes(input.start)', to: "minutes: Number(input.end.replace(':', '')) - Number(input.start.replace(':', ''))", goiY: ['check the computed field', 'kiểm trường do máy chủ tính'], an: true },
  ],
  goiY: [['Turn each sentence into three parts: who, what is sent, what must come back.', 'Tách mỗi câu thành ba phần: ai, gửi gì, phải nhận lại gì.'], ['For complaint 2 draw both bookings on a time line. The new one surrounds the old one.', 'Lời than 2: vẽ hai lượt đặt lên trục thời gian. Lượt mới bao trùm lượt cũ.'], ['booking(...) returns a text; .replace("2026-12-01", "2026-12-02") changes the day.', 'booking(...) trả về một chuỗi; .replace("2026-12-01", "2026-12-02") đổi ngày.']],
  hayGap: [['Testing complaint 2 with 10:00 to 12:00: that overlap is caught by the broken version, too.', 'Kiểm lời than 2 bằng 10:00 tới 12:00: kiểu trùng này thì bản hỏng cũng bắt được.'], ['Checking only the status 400 for the missing date: the user still would not know what to fix.', 'Chỉ kiểm mã 400 khi thiếu ngày: người dùng vẫn không biết phải sửa gì.']],
  gt: ['<p>A complaint describes a symptom; the test must reproduce the smallest situation in which the symptom appears. Two of the bugs were invisible to the usual overlap test because it only tries one kind of overlap. After the fix these seven requests stay in the collection, so the same complaint cannot come back unnoticed.</p>', '<p>Lời than tả triệu chứng; test phải dựng lại tình huống nhỏ nhất làm triệu chứng đó hiện ra. Hai lỗi trong số này vô hình với test trùng giờ thông thường vì nó chỉ thử một kiểu trùng. Sửa xong, bảy request này ở lại trong collection để lời than cũ không quay lại mà không ai hay.</p>'],
  kn: ['regression test', 'reproduce a bug report', 'overlap'],
});

export default modun('tst-10b-7-lab-postman', '10B.7 Lab: a collection that catches planted bugs', [de1, de2, de3]);
