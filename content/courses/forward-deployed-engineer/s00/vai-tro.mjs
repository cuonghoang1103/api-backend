/** 0.1 — FDE khác gì SWE, solutions engineer, tư vấn, BA, hỗ trợ kỹ thuật. */
import { bai, bang, bay, phongVan, tap, tomTat, thuatNgu, ve } from '../_chung.mjs';

export default bai({
  slug: 'fde-0-1-vai-tro', chuong: 0, so: '0.1',
  en: 'FDE and the neighbouring jobs', vi: 'FDE và các nghề bên cạnh',
  moTa: 'Software engineer, solutions engineer, consultant, business analyst, support engineer: one request, six different answers.|||Kỹ sư phần mềm, solutions engineer, tư vấn, BA, kỹ sư hỗ trợ: cùng một yêu cầu, sáu cách trả lời.',
  L: (t, en) => `
<p class="lead">${t(
    'Job titles mix. One company’s "solutions engineer" writes code all day, another’s only gives demos. Two questions tell them apart: <strong>who do you answer to</strong>, and <strong>what do you leave behind</strong>?',
    'Tên nghề hay lẫn vào nhau. "Solutions engineer" ở công ty này viết code cả ngày, ở công ty kia chỉ đi demo. Hai câu hỏi tách được chúng ra: <strong>bạn chịu trách nhiệm với ai</strong>, và <strong>bạn để lại thứ gì</strong>?')}</p>

<h3>${t('A leaking roof', 'Mái nhà bị dột')}</h3>
<p>${t(
    'You call for help because the roof leaks. The factory improves the tiles for every house. The salesperson shows you a brochure. The adviser writes a report about roofs. The surveyor draws your house and lists what must be done. The hotline tells you to put a bucket under the leak. The FDE climbs up, finds that the gutter is blocked, clears it, replaces two tiles, checks again when it rains, and tells the factory that this tile cracks near gutters.',
    'Bạn gọi người vì mái nhà dột. Nhà máy cải tiến viên ngói cho mọi căn nhà. Người bán đưa bạn tờ quảng cáo. Nhà tư vấn viết một báo cáo về mái. Người khảo sát vẽ căn nhà rồi liệt kê việc phải làm. Tổng đài bảo bạn hứng tạm cái xô. FDE thì leo lên, thấy máng xối bị nghẹt, thông máng, thay hai viên ngói, chờ mưa kiểm lại, rồi báo cho nhà máy rằng loại ngói này hay nứt chỗ gần máng.')}</p>

<h3>${t('One request, six answers', 'Một yêu cầu, sáu cách trả lời')}</h3>
<p>${t('Co Trang Delivery says: "Our support team is too slow."', 'Cò Trắng nói: "Nhóm chăm sóc khách của bên anh trả lời chậm quá."')}</p>
${bang([t('Job', 'Nghề'), t('What they do with that sentence', 'Làm gì với câu đó'), t('Answers to', 'Chịu trách nhiệm với'), t('Leaves behind', 'Để lại')], [
    [t('Software engineer (product)', 'Kỹ sư phần mềm (sản phẩm)'), t('Builds a ticket feature that fits a thousand companies', 'Làm tính năng phiếu hỗ trợ hợp cho cả nghìn công ty'), t('Product team', 'Nhóm sản phẩm'), t('A feature', 'Một tính năng')],
    [t('Solutions engineer (before the sale)', 'Solutions engineer (trước khi bán)'), t('Shows in a demo that the product could help', 'Demo cho thấy sản phẩm có thể giúp'), t('Sales', 'Nhóm bán hàng'), t('A demo, a signed contract', 'Bản demo, hợp đồng đã ký')],
    [t('Consultant', 'Tư vấn'), t('Studies the process, recommends changes', 'Nghiên cứu quy trình, khuyên nên đổi gì'), t('The customer’s management', 'Ban lãnh đạo của khách'), t('A report', 'Một báo cáo')],
    [t('Business analyst (BA)', 'BA (phân tích nghiệp vụ)'), t('Turns needs into requirements for developers', 'Biến nhu cầu thành yêu cầu cho lập trình viên'), t('The project', 'Dự án'), t('Requirements, diagrams', 'Tài liệu yêu cầu, sơ đồ')],
    [t('Support engineer', 'Kỹ sư hỗ trợ'), t('Fixes what stopped working today', 'Sửa thứ đang hỏng hôm nay'), t('The person who called', 'Người gọi tới'), t('A closed ticket', 'Một phiếu đã đóng')],
    ['<strong>FDE</strong>', t('Measures where the time goes, builds the smallest thing that saves it, stays until agents use it', 'Đo xem thời gian mất ở đâu, dựng thứ nhỏ nhất để bớt được, ở lại tới khi nhân viên dùng'), t('The result at the customer', 'Kết quả ở chỗ khách'), t('Working code, a runbook, a lesson for the product', 'Code đang chạy, sổ tay vận hành, bài học cho sản phẩm')],
  ])}
${ve(t(`flowchart LR
  BA[BA] -- requirements --> SWE[Software engineer]
  SE[Solutions engineer] -- signed customer --> FDE[FDE]
  FDE -- patterns seen at customers --> SWE
  SWE -- product --> FDE
  FDE -- handover --> SUP[Support engineer]`, `flowchart LR
  BA[BA] -- yêu cầu --> SWE[Kỹ sư phần mềm]
  SE[Solutions engineer] -- khách đã ký --> FDE[FDE]
  FDE -- điều lặp lại ở các khách --> SWE
  SWE -- sản phẩm --> FDE
  FDE -- bàn giao --> SUP[Kỹ sư hỗ trợ]`))}

<h3>${t('An FDE borrows from each of them', 'FDE mượn nghề của từng người')}</h3>
<ul>
<li>${t('From the BA: asking, drawing the process, writing a scope.', 'Của BA: hỏi, vẽ quy trình, viết phạm vi.')}</li>
<li>${t('From the consultant: talking about money and risk with the person who decides.', 'Của tư vấn: nói chuyện tiền bạc và rủi ro với người quyết định.')}</li>
<li>${t('From the software engineer: code that others can read, tests, deployment.', 'Của kỹ sư phần mềm: code người khác đọc được, có test, triển khai được.')}</li>
<li>${t('From the support engineer: staying calm when it breaks at 5 pm on a Friday.', 'Của kỹ sư hỗ trợ: giữ bình tĩnh khi nó hỏng lúc năm giờ chiều thứ Sáu.')}</li>
</ul>
<p>${t(
    'You do not have to be the best at any of them. You have to be good enough at all of them that nothing falls between two people.',
    'Bạn không cần giỏi nhất ở nghề nào. Bạn cần đủ tốt ở tất cả, để không có việc gì rơi vào khoảng trống giữa hai người.')}</p>
${bay(t('Trap — becoming the customer’s spare developer.', 'Bẫy — thành lập trình viên rảnh tay của khách.'), t(
    'After a month people like you and bring small jobs: a printer, a report, a spreadsheet. Each one is kind. Together they eat the project. Write each request down, compare it with the scope, and answer the same day. Chapter 2 gives you the words.',
    'Sau một tháng, mọi người quý bạn và nhờ việc vặt: cái máy in, một báo cáo, một bảng tính. Việc nào cũng dễ thương. Cộng lại thì chúng ăn hết dự án. Hãy ghi từng yêu cầu, so với phạm vi, và trả lời ngay trong ngày. Chương 2 đưa bạn câu để nói.'))}

${phongVan([
    [t('Why FDE and not a normal software engineering job?', 'Vì sao chọn FDE mà không phải kỹ sư phần mềm bình thường?'), t('Give one moment when you watched somebody use your software and changed it because of what you saw. Then say what you accept: travel, unclear problems, old systems.', 'Kể một lần bạn ngồi nhìn người ta dùng phần mềm của mình rồi sửa nó vì điều mình thấy. Sau đó nói rõ bạn chấp nhận gì: đi lại, vấn đề mơ hồ, hệ thống cũ.')],
    [t('How is an FDE different from a consultant?', 'FDE khác tư vấn ở đâu?'), t('A consultant’s work can end with advice. Mine ends when the thing runs and people use it.', 'Việc của tư vấn có thể kết thúc bằng lời khuyên. Việc của tôi kết thúc khi thứ đó chạy và có người dùng.')],
  ], en)}

${tap(en, t('who should do this?', 'việc này của ai?'), 15, `<ol>
<li>${t('A shop asks why its parcel is late.', 'Một shop hỏi vì sao đơn của mình trễ.')}</li>
<li>${t('Four customers all need orders imported from Excel.', 'Bốn khách đều cần nhập đơn từ Excel.')}</li>
<li>${t('The director wants to know whether to open a depot in Bien Hoa.', 'Giám đốc muốn biết có nên mở kho ở Biên Hoà không.')}</li>
<li>${t('The scan screen freezes on six phones at the East depot, and nobody knows what this does to customer support.', 'Màn hình quét bị treo trên sáu điện thoại ở kho Đông, và không ai biết việc đó ảnh hưởng thế nào tới chăm sóc khách.')}</li>
<li>${t('A possible customer asks: "Can your system read our database?"', 'Một khách đang cân nhắc hỏi: "Hệ thống của em đọc được CSDL bên anh không?"')}</li>
</ol>`, t('each task has one owner and one sentence of reason.', 'mỗi việc có một người chịu và một câu giải thích.'),
    `<ol><li>${t('The support agent.', 'Nhân viên chăm sóc khách.')}</li><li>${t('The software engineer: four customers with one need is a product feature. The FDE brings the evidence.', 'Kỹ sư phần mềm: bốn khách cùng một nhu cầu thì đó là tính năng sản phẩm. FDE mang bằng chứng về.')}</li><li>${t('A consultant.', 'Tư vấn.')}</li><li>${t('The FDE: it crosses phones, data and people.', 'FDE: nó đi qua cả điện thoại, dữ liệu và con người.')}</li><li>${t('The solutions engineer.', 'Solutions engineer.')}</li></ol>`)}
${thuatNgu([
    ['Solutions engineer', t('Technical person who helps to sell, usually before the contract', 'Người kỹ thuật hỗ trợ bán hàng, thường trước khi ký hợp đồng')],
    ['BA (business analyst)', t('Finds and writes down what the business needs', 'Người tìm và viết lại nhu cầu nghiệp vụ')],
    ['Runbook', t('Steps for running and repairing a system', 'Các bước vận hành và sửa một hệ thống')],
  ], en)}
${tomTat([
    t('Ask two questions about any title: who do you answer to, and what do you leave behind?', 'Gặp tên nghề nào cũng hỏi hai câu: chịu trách nhiệm với ai, để lại thứ gì?'),
    t('An FDE answers for the result at the customer.', 'FDE chịu trách nhiệm về kết quả ở chỗ khách.'),
    t('The same need at several customers goes back to the product team.', 'Nhu cầu lặp lại ở nhiều khách thì chuyển về nhóm sản phẩm.'),
  ], en)}`,
});
