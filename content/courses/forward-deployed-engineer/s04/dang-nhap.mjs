/** 4.5 — Không thêm mật khẩu mới: sáu câu hỏi cho IT, vai trò theo nhóm có thật, người đã nghỉ mà vẫn vào được. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-5-dang-nhap-sso', chuong: 4, so: '4.5',
  en: 'Using the customer’s logins', vi: 'Dùng tài khoản của khách',
  moTa: 'Six questions for IT, roles that match the real team, and the person who left last month and can still get in.|||Sáu câu hỏi cho IT, vai trò khớp với nhóm có thật, và người đã nghỉ tháng trước mà vẫn vào được.',
  L: (t, en) => `
<p class="lead">${t(
    'Your tool shows orders and will soon propose answers. Who may open it? You could build a user table with passwords in an afternoon. Then the six people of Co Trang have one more password on a yellow note, and you have a list of people that is wrong from the next resignation on.',
    'Công cụ của bạn hiện thông tin đơn, và sắp tới sẽ soạn câu trả lời. Ai được mở nó? Bạn có thể làm bảng người dùng kèm mật khẩu trong một buổi chiều. Rồi mỗi người ở Cò Trắng có thêm một mật khẩu trên tờ giấy vàng, còn bạn có một danh sách nhân sự sai kể từ người nghỉ việc kế tiếp.')}</p>

<h3>${t('The staff badge', 'Thẻ nhân viên')}</h3>
<p>${t('An office tower does not give you a new key for every meeting room. You have one badge from your employer, and each door asks: is this badge valid, and does its owner belong to this floor? When you leave the company, one person cancels one badge, and all doors close at once.', 'Toà nhà văn phòng không đưa bạn mỗi phòng họp một chìa. Bạn có một tấm thẻ do công ty cấp, và cửa nào cũng hỏi: thẻ còn hiệu lực không, chủ thẻ có thuộc tầng này không? Khi bạn nghỉ việc, một người huỷ một tấm thẻ là mọi cánh cửa cùng khoá lại.')}</p>
<p>${t('That is single sign-on, SSO. The customer’s Microsoft 365 or Google Workspace says who somebody is. Your tool decides only what this person may do.', 'Đó là đăng nhập một lần, SSO. Microsoft 365 hay Google Workspace của khách nói người này là ai. Công cụ của bạn chỉ quyết người này được làm gì.')}</p>

<h3>${t('Six questions for Khoa, before any code', 'Sáu câu hỏi anh Khoa, trước khi viết code')}</h3>
${bang([t('Question', 'Câu hỏi'), t('Why it decides your week', 'Vì sao nó quyết định cả tuần của bạn')], [
    [t('Where do your people log in today?', 'Hằng ngày mọi người đăng nhập ở đâu ạ?'), t('Microsoft, Google, a server in the cellar, or nowhere: four different projects', 'Microsoft, Google, một máy chủ dưới hầm, hay chẳng đâu cả: bốn dự án khác nhau')],
    [t('Does everybody have an account of their own?', 'Mỗi người có tài khoản riêng không ạ?'), t('Three agents who share "cskh@" cannot be told apart, also not in your log', 'Ba nhân viên dùng chung "cskh@" thì không phân biệt được ai, trong nhật ký cũng vậy')],
    [t('Which groups exist, and who keeps them up to date?', 'Đang có những nhóm nào, ai cập nhật?'), t('Your roles stand on these groups', 'Vai trò trong công cụ dựa vào các nhóm này')],
    [t('What happens on the day somebody leaves?', 'Hôm có người nghỉ việc thì làm những gì?'), t('Tells you whether the account is really closed', 'Cho biết tài khoản có thật sự bị khoá không')],
    [t('Who can register an application, and how long does it take?', 'Ai đăng ký ứng dụng được, mất bao lâu?'), t('Often the only person is on holiday. Ask in week one', 'Thường chỉ một người làm được, và người đó đang nghỉ phép. Hỏi ngay tuần đầu')],
    [t('Is a second factor switched on?', 'Có bật xác thực hai lớp không ạ?'), t('If not, that is a finding for your report, not for your code', 'Chưa thì đó là một điều cần nêu trong báo cáo, không phải việc của code')],
  ])}
${cl('info', `<p>${t(
    `<strong>How the login itself works</strong> is taught step by step in ${cs('authentication', 'auth-8-2-luong-code-pkce', 'the code flow with PKCE')} and ${cs('authentication', 'auth-8-5-lam-client-that', 'building a real client')}. What you need to remember here: use a proven library, and never invent a login of your own at a customer.`,
    `<strong>Bản thân việc đăng nhập</strong> được dạy từng bước ở bài ${cs('authentication', 'auth-8-2-luong-code-pkce', 'luồng code với PKCE')} và ${cs('authentication', 'auth-8-5-lam-client-that', 'làm một client thật')}. Ở đây chỉ cần nhớ: dùng thư viện đã được kiểm chứng, và đừng bao giờ tự chế màn hình đăng nhập ở chỗ khách.`)}</p>`)}

<h3>${t('Roles that match the real team', 'Vai trò khớp với nhóm có thật')}</h3>
<p>${t('Do not begin with "admin, editor, viewer". Begin with what the interviews told you. Linh answers, and must be able to stop the assistant within seconds. Hanh leads, and only she may switch it on again. Dung wants numbers and never answers customers. Khoa runs the machines and has no reason to read customer messages.', 'Đừng bắt đầu bằng "admin, editor, viewer". Hãy bắt đầu từ những gì buổi phỏng vấn đã cho biết. Linh trả lời khách, và phải dừng được trợ lý trong vài giây. Chị Hạnh dẫn nhóm, và chỉ chị được bật lại. Anh Dũng cần con số, không bao giờ trả lời khách. Anh Khoa lo máy móc, và không có lý do gì để đọc tin nhắn của khách.')}</p>
${py(CODE['quyen.py'])}
${bash('python3 quyen.py')}
${ra(OUT['quyen.py'])}
${en ? '<p class="ghi-chu">duyệt nháp = may approve a draft, tắt trợ lý = may switch the assistant off, bật lại = may switch it on again. Third line: the person who left last month.</p>' : ''}
<p>${t('The answer is "no" unless somebody has said "yes": for an unknown group, for an unknown action, for a person who has left. Khoa gets "no" three times, and he will be pleased about it: what he cannot see, he cannot be blamed for.', 'Câu trả lời là "không", trừ khi có người đã nói "có": nhóm lạ thì không, việc chưa khai thì không, người đã nghỉ thì không. Anh Khoa bị ba chữ "không", và anh sẽ mừng vì điều đó: thứ anh không xem được thì không ai trách anh được.')}</p>
<p>${t('Check it in the server for every request, not by hiding a button. A hidden button is still a door for everyone who can type an address.', 'Kiểm ở máy chủ trong mọi yêu cầu, đừng chỉ giấu cái nút. Giấu nút đi thì ai biết gõ địa chỉ vẫn vào được.')}</p>

<h3>${t('The person who left last month', 'Người đã nghỉ tháng trước')}</h3>
<p>${t('Khoa closes the Microsoft account of a former agent at 17:00. At 17:01 her phone is still logged in to your tool, because your session lives for thirty days. SSO only guards the entrance. So keep sessions short, for example one working day, and ask the customer’s directory again when somebody wants to do something important, such as approving an answer.', 'Lúc 17:00 anh Khoa khoá tài khoản Microsoft của một nhân viên cũ. 17:01 điện thoại của cô ấy vẫn đang đăng nhập trong công cụ của bạn, vì phiên của bạn sống ba mươi ngày. SSO chỉ gác ở cổng. Vì vậy hãy để phiên ngắn, ví dụ một ngày làm việc, và hỏi lại danh bạ của khách khi ai đó muốn làm việc quan trọng, chẳng hạn duyệt một câu trả lời.')}</p>
${chu(t(`For Khoa's leaving list (one new line, please)

[ ] Microsoft account closed      -> our tool: no new login from this moment,
                                     open sessions end the same evening
[ ] Shared passwords changed      -> list: Zalo account, "cskh@" mailbox`, `Thêm vào danh sách việc khi có người nghỉ của anh Khoa (một dòng mới)

[ ] Khoá tài khoản Microsoft      -> công cụ bên em: từ lúc đó không đăng nhập mới
                                     được, phiên đang mở hết hạn ngay tối đó
[ ] Đổi mật khẩu dùng chung       -> danh sách: tài khoản Zalo, hộp thư "cskh@"`))}
<p>${t('The second line has nothing to do with your tool. You noticed it while asking question four, and it is the reason why customers like to have you around.', 'Dòng thứ hai chẳng liên quan gì tới công cụ của bạn. Bạn để ý thấy nó khi hỏi câu bốn, và đó là lý do khách thích có bạn ở quanh.')}</p>
${bay(t('Trap — an address is not a person.', 'Bẫy — địa chỉ email không phải là một người.'), t(
    'An agent called Mai leaves, a new Mai starts, and IT gives her the same address mai@. If your tool recognises people by email, the new Mai inherits the rights and the history of the old one. Login systems send a fixed identifier for each account. Store that one, and use the email only for display.',
    'Một nhân viên tên Mai nghỉ, một bạn Mai khác vào làm, và IT cấp lại đúng địa chỉ mai@. Nếu công cụ nhận người bằng email thì bạn Mai mới thừa hưởng cả quyền lẫn lịch sử của người cũ. Hệ đăng nhập có gửi một mã cố định cho từng tài khoản. Hãy lưu mã đó, còn email chỉ để hiển thị.'))}
${cauAnh([
    ['We would like to use your existing accounts, not add another password.', 'Bên em muốn dùng tài khoản sẵn có, không thêm mật khẩu mới.', 'First talk with IT about logins', 'Buổi đầu nói với IT về đăng nhập'],
    ['What happens on somebody’s last working day?', 'Ngày làm việc cuối của một người thì bên mình làm những gì ạ?', 'Finding accounts that are never closed', 'Để tìm ra tài khoản không ai khoá'],
    ['The default is no. Tell me who needs a yes.', 'Mặc định là không. Anh cho em biết ai cần được phép.', 'Collecting roles', 'Khi gom các vai trò'],
  ], en)}
${tap(en, t('roles for the clinic', 'vai trò cho phòng khám'), 20, `<p>${t('The clinic from Lab 2 has two receptionists, three doctors and Lan, the manager. Your tool shows tomorrow’s appointments and drafts reminder messages. Write the table: who may see the names, approve a message, switch the reminders off, see the number of missed appointments?', 'Phòng khám ở Lab 2 có hai lễ tân, ba bác sĩ và chị Lan quản lý. Công cụ của bạn hiện lịch hẹn ngày mai và soạn tin nhắc. Viết bảng: ai được xem tên, duyệt tin, tắt việc nhắc, xem số ca bỏ hẹn?')}</p>`,
    t('nobody has a right that you cannot explain with a task.', 'không ai có quyền nào mà bạn không giải thích được bằng một việc cụ thể.'),
    `<p>${t('Receptionists: names, approve, switch off (they notice first when something is wrong). Doctors: names of their own patients only. Lan: switch off and the numbers; names only if she also works at the desk, so ask her.', 'Lễ tân: xem tên, duyệt, tắt (họ là người thấy sai đầu tiên). Bác sĩ: chỉ tên bệnh nhân của mình. Chị Lan: tắt, và xem con số; tên thì chỉ khi chị cũng ngồi quầy, nên hãy hỏi chị.')}</p>`)}
${thuatNgu([
    [t('SSO', 'SSO (đăng nhập một lần)'), t('One company account opens all tools', 'Một tài khoản công ty mở được mọi công cụ')],
    [t('Role', 'Role (vai trò)'), t('A name for a set of rights that belongs to a job', 'Tên của một nhóm quyền, gắn với một công việc')],
    [t('Offboarding', 'Offboarding (việc khi có người nghỉ)'), t('Everything that is closed when somebody leaves', 'Mọi thứ phải khoá lại khi có người nghỉ việc')],
  ], en)}
${tomTat([
    t('They say who it is. You say what they may do, and "no" is the default.', 'Khách nói đó là ai. Bạn quyết được làm gì, và mặc định là "không".'),
    t('Ask about the last working day before you ask about the login page.', 'Hỏi về ngày làm việc cuối trước khi hỏi về trang đăng nhập.'),
    t('Short sessions, fixed identifiers, checks in the server.', 'Phiên ngắn, mã cố định, kiểm ở máy chủ.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-6-n8n-mcp', t('4.6 n8n and MCP', '4.6 n8n và MCP'))}.</p>`,
});
