/** 4.6 — Khi nào không viết code: luồng n8n khách tự sửa; MCP để một trợ lý bất kỳ gọi được tra_don. Ai sửa lúc 8 giờ tối. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, kh, py, ra, tap, thuatNgu, tomTat, ve } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-4-6-n8n-mcp', chuong: 4, so: '4.6',
  en: 'n8n and MCP: when you should not write code', vi: 'n8n và MCP: khi không nên viết code',
  moTa: 'A flow that the customer can change alone, the point where it stops being enough, and one small server that lets any assistant look up an order.|||Một luồng khách tự sửa được, lúc nào thì nó không còn đủ, và một máy chủ nhỏ cho mọi trợ lý tra được đơn.',
  L: (t, en) => `
<p class="lead">${t(
    'You can program everything. That is a danger. A program that only you understand is a small debt that the customer pays back every time something changes. Before you write code, ask who will change it next year.',
    'Bạn lập trình được mọi thứ. Đó cũng là mối nguy. Một chương trình chỉ mình bạn hiểu là một món nợ nhỏ, và cứ mỗi lần có thay đổi là khách phải trả. Trước khi viết code, hãy hỏi sang năm ai sẽ sửa nó.')}</p>

<h3>${t('Furniture with or without a carpenter', 'Tủ lắp ghép hay tủ thợ đóng')}</h3>
<p>${t('Shelves from a kit are not beautiful, but the family can move a board without calling anybody. A built-in cupboard fits perfectly and needs the carpenter for every change. Both are right, in different rooms.', 'Kệ lắp ghép không đẹp lắm, nhưng muốn dời một tấm ván thì cả nhà tự làm, khỏi gọi ai. Tủ âm tường vừa khít, mà đổi gì cũng phải gọi thợ mộc. Cả hai đều đúng, ở hai căn phòng khác nhau.')}</p>

<h3>${t('n8n: boxes that the customer can move', 'n8n: những chiếc hộp khách tự dời được')}</h3>
<p>${t('In n8n you connect boxes in the browser: "every day at 17:00", "read this sheet", "send this message". To look at it on your own machine, start it with Node.js and open <code>http://localhost:5678</code>:', 'Trong n8n, bạn nối các hộp ngay trên trình duyệt: "17:00 mỗi ngày", "đọc bảng tính này", "gửi tin này". Muốn xem thử trên máy mình thì chạy bằng Node.js rồi mở <code>http://localhost:5678</code>:')}</p>
${bash('npx n8n')}
<p class="ghi-chu">${t('According to the <a href="https://docs.n8n.io/hosting/installation/npm/" target="_blank" rel="noopener">n8n documentation</a> it needs Node.js 20.19 to 24 (read 23 December 2026). We did not run it for this lesson; the flow below is a plan, not a screenshot.', 'Theo <a href="https://docs.n8n.io/hosting/installation/npm/" target="_blank" rel="noopener">tài liệu n8n</a>, nó cần Node.js từ 20.19 tới 24 (xem ngày 23/12/2026). Bài này chưa chạy thử nó; luồng bên dưới là bản vẽ, không phải ảnh chụp.')}</p>
${ve(t(`flowchart TD
  A[Every day at 17:00] --> B[Read the list for Tam]
  B --> C{Any lines?}
  C -- yes --> D[Message with the lines]
  C -- no --> E[Message, all fine today]
  D --> F[Write the date into a log sheet]
  E --> F`, `flowchart TD
  A[17:00 mỗi ngày] --> B[Đọc danh sách của chị Tâm]
  B --> C{Có dòng nào không?}
  C -- có --> D[Nhắn kèm các dòng đó]
  C -- không --> E[Nhắn, hôm nay ổn hết]
  D --> F[Ghi ngày vào một trang nhật ký]
  E --> F`))}
<p>${t('This is the 17:00 message from lesson 4.4. Next month Tam wants it at 16:30 and with a different first sentence. She changes it herself in a minute, and that is the whole point.', 'Đây chính là tin nhắn 17:00 của bài 4.4. Tháng sau chị Tâm muốn 16:30 và đổi câu mở đầu. Chị tự sửa trong một phút, và toàn bộ ý nghĩa nằm ở đó.')}</p>

<h3>${t('Where it stops being enough', 'Tới đâu thì nó không còn đủ')}</h3>
${bang([t('Use boxes when', 'Dùng hộp khi'), t('Write code when', 'Viết code khi')], [
    [t('A step can be repeated without harm', 'Làm lại một bước cũng không hại gì'), t('Money moves, and "once" matters (4.2)', 'Có tiền chạy qua, và "một lần" là quan trọng (4.2)')],
    [t('Fewer than about ten boxes, one or two branches', 'Dưới chừng mười hộp, một hai nhánh rẽ'), t('The picture no longer fits on the screen', 'Hình vẽ không còn vừa một màn hình')],
    [t('The words and times change often', 'Câu chữ và giờ giấc hay đổi'), t('The rule needs a test', 'Luật đó cần có test')],
    [t('Somebody at the customer wants to own it', 'Bên khách có người muốn giữ nó'), t('Nobody there will ever open it', 'Bên đó sẽ không ai mở nó ra')],
  ])}
<p>${t('At Co Trang both live side by side: the receipts are code with a queue, the message to Tam is a flow. The border runs exactly where harm begins.', 'Ở Cò Trắng, hai thứ sống cạnh nhau: gửi phiếu thu là code có hàng đợi, tin nhắn cho chị Tâm là một luồng. Ranh giới nằm đúng chỗ bắt đầu có thể gây hại.')}</p>
${cl('warn', `<p>${t(
    'Read the licence before you offer it. n8n’s <a href="https://github.com/n8n-io/n8n/blob/master/LICENSE.md" target="_blank" rel="noopener">Sustainable Use License</a> allows use "only for your own internal business purposes or for non-commercial or personal use" (read 23 December 2026). Co Trang running it for its own office is one thing; you selling access to an n8n of yours is another. According to the maker’s <a href="https://docs.n8n.io/n8n-community-license/community-license/license-faq.md" target="_blank" rel="noopener">licence FAQ</a>, paid services such as building, installing and maintaining flows for a customer are fine, which is exactly your job. When in doubt, ask in writing.',
    'Đọc giấy phép trước khi đề nghị khách dùng. <a href="https://github.com/n8n-io/n8n/blob/master/LICENSE.md" target="_blank" rel="noopener">Sustainable Use License</a> của n8n chỉ cho dùng cho việc nội bộ của chính doanh nghiệp, hoặc cho mục đích cá nhân, phi thương mại (xem ngày 23/12/2026). Cò Trắng tự chạy cho văn phòng mình là một chuyện; bạn bán quyền dùng một n8n của bạn là chuyện khác. Theo <a href="https://docs.n8n.io/n8n-community-license/community-license/license-faq.md" target="_blank" rel="noopener">trang hỏi đáp về giấy phép</a> của nhà làm ra nó, làm dịch vụ có trả tiền như dựng, cài và bảo trì luồng cho khách thì được, mà đó đúng là việc của bạn. Chưa chắc thì hỏi bằng văn bản.')}</p>`)}

<h3>${t('It is 8 pm and it does not work', '8 giờ tối, và nó không chạy')}</h3>
<p>${t('Every flow needs an answer to this before it goes live. n8n can start a second flow when the first one fails: that flow must begin with the box <strong>Error Trigger</strong>, and you choose it in the settings of the first flow under <strong>Error workflow</strong>. Let it send one message to one named person. Then write a card and hang it where the flow is:', 'Luồng nào cũng phải có câu trả lời cho chuyện này trước khi chạy thật. n8n cho chạy một luồng thứ hai khi luồng đầu hỏng: luồng đó phải mở đầu bằng hộp <strong>Error Trigger</strong>, rồi bạn chọn nó trong phần cài đặt của luồng đầu, mục <strong>Error workflow</strong>. Cho nó gửi một tin tới đúng một người có tên. Rồi viết một tấm thẻ, để ngay cạnh luồng:')}</p>
${chu(t(`Flow: "17:00 message to Tam"
Owner: Hanh        Second person: Khoa
If it fails: nothing is lost. Tam opens the list by hand (link).
Repair: open the flow, look for the red box, press "Execute" once.
Still red: switch it off, write to us before 10:00 the next day.`, `Luồng: "tin 17:00 cho chị Tâm"
Người giữ: chị Hạnh        Người thứ hai: anh Khoa
Khi hỏng: không mất gì. Chị Tâm tự mở danh sách (đường dẫn).
Cách chữa: mở luồng, tìm hộp màu đỏ, bấm chạy lại một lần.
Vẫn đỏ: tắt đi, nhắn cho bên em trước 10:00 sáng hôm sau.`))}

<h3>${t('MCP: one plug for many assistants', 'MCP: một ổ cắm cho nhiều trợ lý')}</h3>
<p>${t('The second case where you should write <em>less</em>. Dung tries one assistant this month and another one next month. Each wants to look up orders. The Model Context Protocol, MCP, is an agreed way for a program to say "I can do this" and for an assistant to use it. You write the plug once. Here it is around <code>tra_don</code> from Lab 3, with nothing but Python’s own library, so that you see there is no magic:', 'Đây là trường hợp thứ hai mà bạn nên viết <em>ít đi</em>. Tháng này anh Dũng thử trợ lý này, tháng sau thử trợ lý khác. Trợ lý nào cũng muốn tra đơn. Model Context Protocol, gọi tắt MCP, là quy ước chung để một chương trình nói "tôi làm được việc này" và để trợ lý dùng nó. Bạn làm cái ổ cắm một lần. Đây là ổ cắm bọc quanh <code>tra_don</code> của Lab 3, chỉ dùng thư viện có sẵn của Python, để bạn thấy chẳng có phép màu nào:')}</p>
${py(CODE['mcp_tra_don.py'])}
<p>${t('An assistant starts this program and talks to it in lines of JSON. You can play the assistant with the official test tool:', 'Trợ lý sẽ khởi động chương trình này và nói chuyện với nó bằng từng dòng JSON. Bạn đóng vai trợ lý được, nhờ công cụ thử chính thức:')}</p>
${bash("npx @modelcontextprotocol/inspector --cli python3 mcp_tra_don.py \\\n  --method tools/call --tool-name tra_don --tool-arg ma=CT120750 --tool-arg 'luc=2026-11-24 13:41:08'")}
${ra(OUT.mcp_that)}
<p>${t(
    `One order, no name, no phone number: the limits you built into <code>tra_don</code> also hold for every assistant that is plugged in. That is why the limit belongs in the function and not in a sentence to the model. In a real project take the official library, which handles the many details left out here. ${kh('ai-agents', 'AI Agents')} will teach MCP fully.`,
    `Một đơn, không tên, không số điện thoại: giới hạn bạn đặt trong <code>tra_don</code> có hiệu lực với mọi trợ lý cắm vào. Vì vậy giới hạn phải nằm trong hàm, đừng nằm trong một câu dặn mô hình. Dự án thật thì dùng thư viện chính thức, nó lo nhiều chi tiết mà đoạn trên bỏ qua. Khoá ${kh('ai-agents', 'AI Agents')} sẽ dạy MCP đầy đủ.`)}</p>
${bay(t('Trap — plugging in a stranger.', 'Bẫy — cắm đồ của người lạ.'), t(
    'There are thousands of ready-made MCP servers. Each one runs on the customer’s machine with the rights of the person who started it. Treat an unknown one like a USB stick from the car park: read who made it and what it can touch, or leave it.',
    'Có hàng nghìn máy chủ MCP làm sẵn. Cái nào cũng chạy trên máy của khách, với đúng quyền của người khởi động nó. Gặp cái lạ thì xử như USB nhặt ở bãi xe: xem ai làm ra, nó đụng được vào đâu, không thì thôi.'))}
${cauAnh([
    ['You can change the time and the text yourself. You do not need us for that.', 'Giờ và câu chữ thì anh chị tự đổi được, không cần gọi bên em.', 'Handing over a flow', 'Khi bàn giao một luồng'],
    ['Who repairs this when it fails at eight in the evening?', '8 giờ tối nó hỏng thì ai sửa ạ?', 'Before anything goes live', 'Trước khi cho bất cứ gì chạy thật'],
    ['This part touches money, so it stays in code with tests.', 'Phần này dính tới tiền nên phải là code có test.', 'When somebody wants boxes for everything', 'Khi có người muốn dùng hộp cho mọi việc'],
  ], en)}
${tap(en, t('boxes, code or neither?', 'hộp, code, hay không làm gì?'), 15, `<p>${t('(a) Send new drivers a welcome message with the app link. (b) Calculate the drivers’ pay from delivered parcels. (c) Copy the price list into a chat group whenever it changes, about twice a year.', '(a) Gửi tài xế mới tin chào kèm đường dẫn tải app. (b) Tính lương tài xế theo số đơn đã giao. (c) Chép bảng giá vào nhóm chat mỗi khi đổi, chừng hai lần một năm.')}</p>`,
    t('for each one you name the owner next year.', 'việc nào bạn cũng nói được sang năm ai giữ.'),
    `<p>${t('(a) Boxes, owned by HR: the text will change. (b) Code with tests, or better the payroll software they already have. (c) Neither. Twice a year is five minutes by hand, and the flow would be forgotten and broken by then.', '(a) Hộp, nhân sự giữ: câu chữ rồi sẽ đổi. (b) Code có test, hoặc tốt hơn là phần mềm lương họ đang có. (c) Không làm gì. Một năm hai lần, gõ tay mất năm phút, còn luồng thì tới lúc đó đã bị quên và hỏng.')}</p>`)}
${thuatNgu([
    [t('Workflow tool', 'Workflow tool (công cụ nối luồng)'), t('Automation by connecting boxes instead of writing code', 'Tự động hoá bằng cách nối hộp thay vì viết code')],
    ['MCP', t('An agreed language between assistants and the tools they may use', 'Ngôn ngữ chung giữa trợ lý và các công cụ nó được dùng')],
    [t('Owner', 'Owner (người giữ)'), t('The person who changes it and is called when it fails', 'Người sửa nó, và được gọi khi nó hỏng')],
  ], en)}
${tomTat([
    t('Choose by who will change it next year.', 'Chọn theo việc sang năm ai sẽ sửa.'),
    t('Boxes for words and times, code where a mistake costs money.', 'Hộp cho câu chữ và giờ giấc, code cho chỗ sai là mất tiền.'),
    t('Limits live in the function, so every assistant inherits them.', 'Giới hạn nằm trong hàm, trợ lý nào cũng phải theo.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-4-7-odoo-jira', t('4.7 living inside Odoo and Jira', '4.7 sống bên trong Odoo và Jira'))}.</p>`,
});
