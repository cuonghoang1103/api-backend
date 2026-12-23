/** 0.6 — Bản đồ năng lực FDE: 15 nhóm, ba mức, học ở đâu, và chỗ người mới không biết là mình thiếu. Kèm phiếu tự chấm. */
import { bai, bang, bay, chu, cl, cs, da, fd, tap, tomTat } from '../_chung.mjs';

const k = (khoa, slug, en, vi) => (t) => cs(khoa, slug, t(en, vi));
const soan = (slug, ten) => (t) => `<a href="/courses/${slug}">${ten}</a> (${t('being written', 'đang soạn')})`;
/** [tên EN, tên VI, [junior], [3 năm], [chuyên gia], chương khoá này, [link khoá khác], [điều không biết là mình thiếu]] — mỗi ô là [EN, VI]. */
const NHOM = [
  [['Understand the customer', 'Hiểu khách'], [
    [['Discovery and requirements', 'Khảo sát và yêu cầu'], ['Interviews with a list of questions, separates fact from opinion', 'Phỏng vấn theo danh sách câu hỏi, tách được sự thật và ý kiến'], ['Finds the real cause and measures it before proposing', 'Tìm ra nguyên nhân thật và đo được trước khi đề xuất'], ['Sees in two days which project should not be done', 'Hai ngày là thấy dự án nào không nên làm'],
      '1, 2', [k('du-an-mot-minh-5-vai', 'dm5-4-1-khoi-goi-yeu-cau', 'Eliciting requirements', 'Khơi gợi yêu cầu'), k('du-an-mot-minh-5-vai', 'dm5-4-5-user-story-ac', 'User stories and acceptance criteria', 'User story và tiêu chí nghiệm thu')],
      ['The person who asks for the system is rarely the one who will use it', 'Người đặt hàng hiếm khi là người sẽ dùng']],
    [['Knowledge of the business', 'Nghiệp vụ ngành'], ['Can explain one process, for example cash on delivery', 'Kể lại được một quy trình, ví dụ tiền thu hộ'], ['Speaks the words of accounting, HR or logistics', 'Nói được ngôn ngữ của kế toán, nhân sự hoặc giao vận'], ['Knows where that industry loses money', 'Biết ngành đó mất tiền ở đâu'],
      '3, 4', [k('online-payments', 'pay-0-8-bat-dau-tai-day', 'Online Payments', 'Thanh toán trực tuyến')],
      ['Month-end closing exists. Go live on the 30th, and accounting will never forgive you', 'Có thứ gọi là chốt sổ cuối tháng. Đưa hệ thống lên ngày 30 là kế toán nhớ bạn suốt đời']],
    [['Product and business', 'Sản phẩm và kinh doanh'], ['Calculates saved hours', 'Tính được giờ công tiết kiệm'], ['Tells revenue from profit, sets a price that can be taken apart', 'Phân biệt doanh thu với lợi nhuận, báo giá tách ra được từng khoản'], ['Turns what repeats at five customers into a product', 'Biến điều lặp lại ở năm khách thành sản phẩm'],
      '2, 10', [soan('solo-product', 'Solo Product')],
      ['A tool that works perfectly can still be a bad investment', 'Công cụ chạy hoàn hảo vẫn có thể là khoản đầu tư tệ']],
  ]],
  [['Build', 'Dựng'], [
    [['Design', 'Thiết kế'], ['Draws the current process and the data flow', 'Vẽ được quy trình đang có và luồng dữ liệu'], ['Chooses the simplest design that survives next year', 'Chọn thiết kế đơn giản nhất mà sang năm vẫn dùng được'], ['Designs so that parts can be removed again', 'Thiết kế để gỡ từng phần ra được'],
      '2, 6', [k('du-an-mot-minh-5-vai', 'dm5-5-1-chon-kien-truc', 'Choosing an architecture', 'Chọn kiến trúc'), k('api-design', 'api-11-1-khung', 'A framework for system design', 'Khung thiết kế hệ thống')],
      ['Somebody has to maintain it after you leave, and that person is often alone', 'Sau khi bạn đi có người phải chăm nó, và thường chỉ có một mình']],
    [['Front end and back end', 'Frontend và backend'], ['One screen, one API, a login that works', 'Một màn hình, một API, đăng nhập chạy được'], ['Ships a small internal app alone in two weeks', 'Một mình đưa lên một ứng dụng nội bộ nhỏ trong hai tuần'], ['Knows which part must be solid and which may be ugly', 'Biết phần nào phải chắc, phần nào xấu cũng được'],
      '6', [k('react', 'rx-6-1-fetch', 'React: loading data', 'React: lấy dữ liệu'), k('nodejs', 'nodejs-5-5-notes-api', 'Node.js: a small API', 'Node.js: một API nhỏ')],
      ['Agents use it 200 times a day: one extra click is an hour a week', 'Nhân viên bấm 200 lần một ngày: thêm một cú bấm là mất một giờ mỗi tuần']],
    [['Data and SQL', 'Dữ liệu và SQL'], ['JOIN, GROUP BY, reads a CSV with Python', 'JOIN, GROUP BY, đọc CSV bằng Python'], ['Reconciles two sources that disagree', 'Đối chiếu được hai nguồn lệch nhau'], ['Tells in an hour which columns can be trusted', 'Một giờ là biết cột nào tin được'],
      '1, 3', [k('postgresql', 'postgresql-5-2-outer-join', 'Outer joins', 'OUTER JOIN'), k('postgresql', 'postgresql-8-3-lag-running-total', 'Window functions', 'Hàm cửa sổ')],
      ['A column name is a promise nobody checked', 'Tên cột là lời hứa chưa ai kiểm']],
    [['Integration', 'Tích hợp'], ['Calls an API and handles errors', 'Gọi được API và xử lý lỗi'], ['Retries without creating duplicates', 'Thử lại mà không tạo bản ghi trùng'], ['Connects systems without documentation, and leaves some behind', 'Nối được hệ thống không có tài liệu, và để lại tài liệu'],
      '4', [k('api-design', 'api-5-1-idempotency', 'Idempotency', 'Chống trùng (idempotency)'), k('api-design', 'api-10-4-nhan-webhook', 'Receiving webhooks', 'Nhận webhook')],
      ['The other system is slow at 9 am, and your retry makes it slower', '9 giờ sáng hệ thống bên kia chậm, và việc bạn thử lại làm nó chậm thêm']],
    [['AI, language models, agents', 'AI, LLM, agent'], ['Structured output, one tool call', 'Đầu ra có cấu trúc, gọi được một công cụ'], ['Documents with sources, cost under control, a person approves', 'Trả lời từ tài liệu có trích nguồn, kiểm soát chi phí, có người duyệt'], ['Knows when not to use AI, and proves it', 'Biết khi nào không dùng AI, và chứng minh được'],
      '5, 6', [k('llm-apps', 'llm-4-2-json-schema', 'Output as JSON', 'Đầu ra theo JSON schema'), k('llm-apps', 'llm-5-3-thuc-thi-tool', 'Executing tools', 'Thực thi công cụ')],
      ['Most steps of an AI project need no AI', 'Phần lớn các bước trong một dự án AI không cần AI']],
  ]],
  [['Keep it running', 'Giữ cho nó chạy'], [
    [['Testing and evals', 'Testing và evals'], ['Unit tests, 50 labelled examples', 'Unit test, 50 ví dụ có nhãn'], ['Evals block a bad change; acceptance test with the customer', 'Evals chặn được bản sửa tệ; nghiệm thu cùng khách'], ['Decides which error is expensive and measures that one', 'Quyết định lỗi nào đắt và đo đúng lỗi đó'],
      '7', [k('testing', 'tst-1-1-cau-truc', 'Structure of a test', 'Cấu trúc một bài test'), k('testing', 'tst-4-1-vi-sao', 'Integration tests', 'Test tích hợp'), k('du-an-mot-minh-5-vai', 'dm5-9-6-uat-cong-khach-ct-work', 'Acceptance by the customer', 'Khách nghiệm thu (UAT)')],
      ['An AI test never says "pass". It says "82 out of 100", and you must know if that is enough', 'Kiểm AI không bao giờ ra chữ "đạt". Nó ra "82 trên 100", và bạn phải biết vậy đã đủ chưa']],
    [['DevOps and deployment', 'DevOps và triển khai'], ['Docker, a script that installs everything', 'Docker, một script cài được tất cả'], ['CI/CD, rollback, a step-by-step rollout', 'CI/CD, lùi bản, đưa lên từng bước'], ['Installs in a network without internet, under the customer’s rules', 'Cài được trong mạng không có internet, theo luật của khách'],
      '8', [k('docker', 'dk-9-1-file-dau-tien', 'Docker Compose', 'Docker Compose'), k('github-actions', 'ga-0-3-doc-mot-workflow', 'Reading a CI workflow', 'Đọc một workflow CI'), k('deploy-vps', 'deploy-6-1-lui-chay-duoc', 'Rolling back', 'Lùi bản')],
      ['You may not have the right to install Docker there', 'Có khi bạn không được phép cài Docker ở đó']],
    [['Monitoring and incidents', 'Giám sát và sự cố'], ['A health check and readable logs', 'Phép kiểm sống chết và log đọc được'], ['Alerts, a runbook, calm messages during an outage', 'Cảnh báo, sổ tay vận hành, nhắn tin bình tĩnh khi hệ thống sập'], ['The customer hears about it from you first', 'Khách biết sự cố từ bạn trước tiên'],
      '8', [k('observability-monitoring', 'obs-8-5-kiem-tu-ben-ngoai', 'Checks from outside', 'Kiểm từ bên ngoài'), k('agile-teamwork', 'agl-5-4-postmortem', 'Writing a postmortem', 'Viết postmortem')],
      ['It can be "up" and wrong. Nobody gets an alert for a polite, false answer', 'Nó có thể "đang chạy" mà sai. Không có cảnh báo nào cho một câu trả lời lịch sự nhưng bịa']],
    [['Security and law', 'Bảo mật và pháp lý'], ['Read-only access, no secrets in Git', 'Quyền chỉ đọc, không để bí mật trong Git'], ['Limits that hold even when the model is tricked; data agreement', 'Rào chắn vẫn giữ khi mô hình bị lừa; thoả thuận dữ liệu'], ['Answers the questions of the customer’s lawyer', 'Trả lời được câu hỏi của luật sư bên khách'],
      '6, 11', [k('web-security', 'sec-3-1-idor', 'Looking up other people’s records', 'Xem trộm bản ghi của người khác (IDOR)'), k('agile-teamwork', 'agl-10-3-du-lieu-khach', 'Customer data at work', 'Dữ liệu khách khi đi làm')],
      ['A screenshot in a group chat is a data leak too', 'Một tấm ảnh chụp màn hình gửi vào nhóm chat cũng là lộ dữ liệu']],
  ]],
  [['Work with people', 'Làm việc với người'], [
    [['Scope and project', 'Phạm vi và dự án'], ['Weekly plan, says early what is late', 'Kế hoạch tuần, trễ thì nói sớm'], ['Two-page scope, trades wishes for time', 'Bản phạm vi hai trang, đổi mong muốn lấy thời gian'], ['Ends a project in time when it does not work', 'Kết thúc đúng lúc khi dự án không hiệu quả'],
      '2, 9', [k('du-an-mot-minh-5-vai', 'dm5-2-4-quan-ly-rui-ro-raid', 'Managing risks', 'Quản lý rủi ro'), k('agile-teamwork', 'agl-9-1-mo-hinh-hop-dong', 'Contract models', 'Các kiểu hợp đồng')],
      ['Twenty small favours are one missed deadline', 'Hai mươi việc nhỏ làm giùm là một lần trễ hạn']],
    [['Communication, demo, English', 'Giao tiếp, demo, tiếng Anh'], ['Five-line weekly update, short clear sentences', 'Cập nhật tuần năm dòng, câu ngắn và rõ'], ['Leads a demo, delivers bad news, handles a call in English', 'Dẫn được buổi demo, báo tin xấu, gọi điện bằng tiếng Anh'], ['Two departments that disagree both leave satisfied', 'Hai phòng đang cãi nhau, họp xong bên nào cũng yên tâm'],
      '9', [k('tieng-anh-ky-thuat-di-lam', 'tak-6-2-demo', 'Demo in English', 'Demo bằng tiếng Anh'), k('tieng-anh-ky-thuat-di-lam', 'tak-4-3-bao-tre', 'Reporting a delay', 'Báo trễ hạn')],
      ['Asking "let me say it back" sounds more professional than nodding', 'Nói "để em nhắc lại xem đúng chưa" chuyên nghiệp hơn là gật đầu']],
    [['Handover and new habits', 'Bàn giao và đổi thói quen'], ['Writes a guide that somebody else can follow', 'Viết hướng dẫn mà người khác làm theo được'], ['Trains users and counts whether they use it in week four', 'Dạy người dùng, và đếm xem tuần thứ tư họ còn dùng không'], ['Builds so that the customer no longer needs him or her', 'Làm sao để khách không còn cần tới mình'],
      '10', [k('agile-teamwork', 'agl-5-1-readme', 'Writing a README', 'Viết README'), k('du-an-mot-minh-5-vai', 'dm5-10-5-report6-user-guides', 'User guides', 'Hướng dẫn người dùng')],
      ['The old spreadsheet is still in use next to your system. Ask to see it', 'Bảng tính cũ vẫn được dùng ngay cạnh hệ thống của bạn. Hãy xin xem']],
  ]],
];
const phieu = (en) => NHOM.flatMap(([, ds]) => ds).map(([ten], i) => `${String(i + 1).padStart(2)}. ${(en ? ten[0] : ten[1]).padEnd(32)} __   __________________`).join('\n');

export default bai({
  slug: 'fde-0-6-ban-do-nang-luc', chuong: 0, so: '0.6',
  en: 'The FDE skill map', vi: 'Bản đồ năng lực FDE',
  moTa: 'Fifteen groups of skills, three levels each, where to learn them on this site, and what beginners do not know they are missing. With a score sheet.|||Mười lăm nhóm năng lực, mỗi nhóm ba mức, học ở đâu trên web này, và điều người mới không biết là mình thiếu. Kèm phiếu tự chấm.',
  L: (t, en) => `
<p class="lead">${t(
    'Does an FDE need DevOps? Testing? Requirements? Yes, all of it, but not all at the same depth and not on the first day. This map shows the whole field, so that you can see which part you are standing on.',
    'FDE có cần DevOps không? Testing? Phân tích yêu cầu? Cần hết, nhưng không phải cái gì cũng sâu như nhau, và không phải ngay ngày đầu. Bản đồ này cho bạn thấy cả vùng, để biết mình đang đứng ở đâu.')}</p>

<h3>${t('A house doctor, not fifteen specialists', 'Bác sĩ gia đình, không phải mười lăm chuyên khoa')}</h3>
<p>${t(
    'A family doctor does not operate on hearts. But she recognises a sick heart, does the first treatment herself, and knows whom to call. An FDE works like that. You go deep in two or three groups, you can manage in all the others, and you know when to bring in a specialist.',
    'Bác sĩ gia đình không mổ tim. Nhưng bác sĩ nhận ra trái tim có bệnh, tự xử lý bước đầu, và biết phải gọi ai. FDE cũng vậy. Bạn giỏi sâu hai ba nhóm, xoay xở được ở mọi nhóm còn lại, và biết lúc nào cần mời chuyên gia.')}</p>
${cl('info', `<p>${t(
    `The levels are the view of this course, based on the ads in ${fd('fde-0-8-bat-dau-nghe-fde', 'Start here (1/2)')} and lesson 0.3. They are not an official standard. "Junior" means: enough to be useful in a team with an experienced FDE.`,
    `Các mức này là cách xếp của khoá, dựa trên tin tuyển ở bài ${fd('fde-0-8-bat-dau-nghe-fde', 'Bắt đầu tại đây (1/2)')} và bài 0.3, không phải chuẩn chính thức. "Junior" nghĩa là đủ để có ích trong một nhóm có FDE lâu năm.`)}</p>`)}

${NHOM.map(([[gEn, gVi], ds]) => `
<h3>${t(gEn, gVi)}</h3>
${bang([t('Group', 'Nhóm'), 'Junior', t('3 years', '3 năm'), t('Expert', 'Chuyên gia')], ds.map(([ten, a, b, c]) => [`<strong>${t(...ten)}</strong>`, t(...a), t(...b), t(...c)]))}
${bang([t('Group', 'Nhóm'), t('In this course', 'Trong khoá này'), t('Foundations on this site', 'Nền tảng ở khoá khác'), t('What beginners do not know they are missing', 'Người mới thường không biết là mình thiếu')], ds.map(([ten, , , , ch, lk, mu]) => [t(...ten), `${t('Ch.', 'Chương')} ${ch}`, lk.map((f) => f(t)).join('<br>'), t(...mu)]))}`).join('\n')}

<h3>${t('What this course teaches, and what it does not', 'Khoá này dạy gì, và không dạy gì')}</h3>
<p>${t(
    'The courses in the third column teach the foundation: how a test is built, how Docker works, how to write a JOIN. This course does not repeat them. It teaches what changes <strong>at the customer</strong>: testing answers that have no single correct version, deploying where you have no administrator rights, collecting requirements from people who disagree. Where you need a foundation, you get the minimum in a few sentences and a link.',
    'Các khoá ở cột thứ ba dạy nền: một bài test dựng thế nào, Docker chạy ra sao, viết JOIN thế nào. Khoá này không lặp lại. Nó dạy điều thay đổi khi <strong>ở chỗ khách</strong>: kiểm những câu trả lời không có một đáp án duy nhất, triển khai ở nơi bạn không có quyền quản trị, lấy yêu cầu từ những người không đồng ý với nhau. Chỗ nào cần nền, bạn có vài câu đủ dùng và một đường link.')}</p>
${bay(t('Trap — reading the map as a to-do list.', 'Bẫy — đọc bản đồ thành danh sách phải học.'), t(
    'Fifteen groups at expert level would take several lives. Nobody hires that person, because that person does not exist. Teams hire someone who is strong in two groups, honest about the rest, and quick to learn.',
    'Mười lăm nhóm cùng ở mức chuyên gia thì mấy đời cũng không đủ. Không ai tuyển người đó, vì không có người đó. Người ta tuyển người mạnh hai nhóm, thật thà về phần còn lại, và học nhanh.'))}

${tap(en, t('your score sheet', 'phiếu tự chấm của bạn'), 30, `<p>${t('Copy this into <code>ban-do-cua-toi.md</code>. Give each group 0 to 3 as in lesson 0.4 (0 heard of it, 1 did it with instructions, 2 did it alone, 3 did it for others). The last column is the proof: a link, a file, a name. No proof, no 2.', 'Chép vào <code>ban-do-cua-toi.md</code>. Cho mỗi nhóm điểm 0 tới 3 như ở bài 0.4 (0 mới nghe tên, 1 làm được khi có hướng dẫn, 2 tự làm được, 3 đã làm cho người khác). Cột cuối là bằng chứng: một link, một tệp, một cái tên. Không có bằng chứng thì không được 2.')}</p>
${chu(`${t('    Group                            Score  Proof', '    Nhóm                             Điểm  Bằng chứng')}
${phieu(en)}`)}
<ol>
<li>${t('Circle the two groups you want to be known for. They should already be at 1 or 2, and you should enjoy them.', 'Khoanh hai nhóm bạn muốn người ta nhớ tới mình. Nên là nhóm đang ở mức 1 hoặc 2, và bạn thấy thích.')}</li>
<li>${t('Underline every 0. These are the places where you cannot even ask a good question yet. Bring them to 1 first: one lesson each is enough.', 'Gạch chân mọi điểm 0. Đó là chỗ bạn còn chưa hỏi nổi một câu cho ra câu. Đưa chúng lên 1 trước: mỗi nhóm một bài là đủ.')}</li>
<li>${t('Read the last column of the tables again and mark the lines that surprised you.', 'Đọc lại cột cuối của các bảng, đánh dấu những dòng làm bạn bất ngờ.')}</li>
</ol>`,
    t('you have two circles, no 0 without a planned lesson, and at least one surprise.', 'bạn có hai vòng khoanh, điểm 0 nào cũng có sẵn bài sẽ học, và ít nhất một điều bất ngờ.'), null)}
${da(t('What most companies expect from a first FDE job', 'Vị trí FDE đầu tiên thường cần gì'), `<p>${t(
      'Reading the ads in lesson 0.3 against this map: around 2 in data and SQL, AI, and front end or back end; 1 in all other groups; and one project that touched at least eight groups with real users. That last one is why this course ends with a real customer.',
      'Đặt các tin tuyển ở bài 0.3 cạnh bản đồ này: chừng mức 2 ở dữ liệu và SQL, AI, và frontend hoặc backend; mức 1 ở mọi nhóm còn lại; và một dự án có người dùng thật, chạm tới ít nhất tám nhóm. Vì ý cuối đó mà khoá này kết thúc bằng một khách thật.')}</p>`)}
${tomTat([
    t('Fifteen groups: understand, build, keep running, work with people.', 'Mười lăm nhóm: hiểu khách, dựng, giữ cho chạy, làm việc với người.'),
    t('Deep in two or three, able to manage in the rest.', 'Sâu hai ba nhóm, xoay xở được ở các nhóm còn lại.'),
    t('Zeros are more dangerous than ones: you do not know what to ask.', 'Điểm 0 nguy hiểm hơn điểm 1: bạn không biết phải hỏi gì.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-0-6-quiz', t('the Section 0 quiz', 'quiz Mục 0'))}, ${t('then', 'rồi')} ${fd('fde-1-1-truoc-khi-gap', t('Chapter 1: before the first meeting', 'Chương 1: trước buổi gặp đầu tiên'))}.</p>`,
});
