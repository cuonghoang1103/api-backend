/**
 * Khung Chương 3–12 (chưa soạn). Mỗi bài: [slug, EN, VI, 'ý EN · ý EN', 'ý VI · ý VI', type?].
 * Slug và tiêu đề chương ở đây là bản CHỐT: khi soạn chương thật thì giữ nguyên, chỉ thay phần tử trong tệp khoá.
 * Khối "Coming soon / Đang soạn" cùng khuôn với content/courses/_chung/khung.mjs.
 */
import { esc, haiNgon, thaySo } from './_chung.mjs';

const LAB = 'EXERCISE';
export const CHUONG = [
  [3, 'The customer’s data', 'Dữ liệu của khách', 'Read old databases and messy spreadsheets without breaking or leaking anything.', 'Đọc CSDL cũ và bảng tính lộn xộn mà không làm hỏng, không làm lộ.', [
    ['fde-3-1-vao-csdl-an-toan', 'Entering a production database safely', 'Vào CSDL đang chạy cho an toàn', 'The request for a read-only account, word for word · Time limits and row limits · The report that froze Co Trang for ten minutes', 'Email xin tài khoản chỉ đọc, viết sẵn từng chữ · Giới hạn thời gian và số dòng · Báo cáo từng làm Cò Trắng đứng mười phút'],
    ['fde-3-2-sql-tren-du-lieu-la', 'Questions to a database nobody has explained', 'Hỏi một CSDL không ai giải thích', 'Finding out what a table means without documentation · Counting without counting twice when keys are dirty · Three questions to IT that save a day', 'Đoán ra nghĩa của bảng khi không có tài liệu · Đếm mà không đếm trùng khi khoá bị bẩn · Ba câu hỏi IT đỡ được một ngày'],
    ['fde-3-3-excel-lon-xon', 'When the truth lives in a spreadsheet', 'Khi sự thật nằm trong Excel', 'Merged cells, dates as text, page totals between the rows · Reading Ms Tam’s cash file without touching it · A check that fails loudly', 'Ô gộp, ngày ở dạng chữ, dòng cộng trang xen giữa · Đọc sổ thu hộ của chị Tâm mà không đụng vào · Phép kiểm biết báo lỗi thật to'],
    ['fde-3-4-lam-sach', 'Cleaning without changing the original', 'Làm sạch mà không đụng bản gốc', 'Eighteen spellings of a status · A mapping table that Khoa and Hanh sign · Clean views on top of raw data', 'Mười tám cách viết một trạng thái · Bảng quy đổi có anh Khoa và chị Hạnh ký · Lớp dữ liệu sạch đặt trên dữ liệu thô'],
    ['fde-3-5-doi-chieu', 'Reconciliation: making two sources agree', 'Đối chiếu: làm hai nguồn khớp nhau', 'Cash on delivery in the system and in Tam’s sheet · Missing, extra and different rows · Telling an accountant that her sheet has a mistake', 'Tiền thu hộ trong phần mềm và trong sổ chị Tâm · Dòng thiếu, dòng thừa, dòng lệch · Nói với kế toán rằng sổ của chị có chỗ sai'],
    ['fde-3-6-du-lieu-ca-nhan', 'Personal data in your hands', 'Dữ liệu cá nhân trong tay bạn', 'What may leave the building · Masking names and phone numbers so that the data stays useful · Returning and deleting at the end', 'Cái gì được mang ra khỏi công ty · Che tên và số điện thoại mà dữ liệu vẫn dùng được · Trả lại và xoá khi xong việc'],
    ['fde-3-7-lab-du-lieu-sach', '🧪 Lab 3: a clean, read-only data layer', '🧪 Lab 3: lớp dữ liệu sạch, chỉ đọc', 'Views for orders, scans and tickets · A reconciliation report for Ms Tam · Checks that run every morning', 'Lớp nhìn cho đơn, lượt quét và phiếu · Báo cáo đối chiếu cho chị Tâm · Phép kiểm chạy mỗi sáng', LAB],
    ['fde-3-8-quiz', 'Chapter 3 quiz', 'Quiz Chương 3', 'Twelve situations about data at the customer', 'Mười hai tình huống về dữ liệu ở chỗ khách'],
  ]],
  [4, 'Connecting to old systems', 'Nối vào hệ thống cũ', 'Working inside software that you do not own, cannot change and may not switch off.', 'Làm việc bên trong phần mềm không phải của mình, không được sửa, cũng không được tắt.', [
    ['fde-4-1-goi-api-la', 'An API with an old manual', 'Một API có tài liệu cũ', 'Finding out how it really answers · Recording real answers for your tests · Writing to a vendor who does not reply', 'Dò xem nó thật sự trả lời thế nào · Ghi lại câu trả lời thật để làm test · Viết cho bên cung cấp mãi không trả lời'],
    ['fde-4-2-thu-lai-chong-trung', 'Retry when money is involved', 'Thử lại khi có dính tới tiền', 'Which errors may be repeated here · The refund that was sent three times · Agreeing with accounting on what "once" means', 'Ở đây lỗi nào được thử lại · Khoản hoàn tiền bị gửi ba lần · Thống nhất với kế toán thế nào là "một lần"'],
    ['fde-4-3-webhook', 'Behind the customer’s firewall', 'Phía sau tường lửa của khách', 'When nobody can call you from outside · Asking for one open door, in writing · Polling as an honest second choice', 'Khi bên ngoài không gọi vào được · Xin mở đúng một cửa, bằng văn bản · Hỏi định kỳ, lựa chọn thứ hai mà tử tế'],
    ['fde-4-4-hang-doi', 'A queue where you may not install anything', 'Hàng đợi ở nơi không được cài thêm gì', 'A queue inside the database they already have · Failed jobs that a person sees · Three times the load at Tet', 'Hàng đợi ngay trong CSDL họ đang có · Việc hỏng phải có người thấy · Tải gấp ba dịp Tết'],
    ['fde-4-5-dang-nhap-sso', 'Using the customer’s logins', 'Dùng tài khoản của khách', 'What to ask IT before SSO · Roles that match the real team · The person who left last month', 'Hỏi IT điều gì trước khi làm SSO · Vai trò khớp với nhóm có thật · Người đã nghỉ việc tháng trước'],
    ['fde-4-6-n8n-mcp', 'n8n and MCP: when you should not write code', 'n8n và MCP: khi không nên viết code', 'A flow the customer can change without you · Where it stops being enough · Who repairs it at 8 pm', 'Một luồng mà khách tự sửa được · Lúc nào nó không còn đủ · 8 giờ tối hỏng thì ai sửa'],
    ['fde-4-7-odoo-jira', 'Living inside Odoo and Jira', 'Sống bên trong Odoo và Jira', 'Reading and writing an Odoo record · Turning a decision into a Jira ticket · Adding to their tools instead of replacing them', 'Đọc và ghi một bản ghi Odoo · Biến một quyết định thành phiếu Jira · Thêm vào đồ nghề của họ thay vì thay thế'],
    ['fde-4-8-ke-toan-nhan-su', 'How accounting and HR really work', 'Kế toán và nhân sự thật ra làm việc thế nào', 'Invoice, payment, reconciliation, closing the month · Leave, attendance, payroll · The days on which you must not change anything', 'Hoá đơn, thanh toán, đối soát, chốt sổ tháng · Nghỉ phép, chấm công, tính lương · Những ngày không được đụng vào thứ gì'],
    ['fde-4-9-lab-noi-erp', '🧪 Lab 4: connect to Co Trang’s accounting system', '🧪 Lab 4: nối vào phần mềm kế toán của Cò Trắng', 'A fake ERP that is slow, fails and sends duplicates · A sync that survives all three · Proof by numbers for Ms Tam', 'Một ERP giả vừa chậm, vừa lỗi, vừa gửi trùng · Bộ đồng bộ sống sót qua cả ba · Chứng minh bằng con số cho chị Tâm', LAB],
    ['fde-4-10-quiz', 'Chapter 4 quiz', 'Quiz Chương 4', 'Twelve situations about integration', 'Mười hai tình huống về tích hợp'],
  ]],
  [5, 'Language models in real work', 'LLM trong việc thật', 'What changes when the text, the rules and the bill belong to a customer.', 'Điều gì khác đi khi lời nhắn, quy định và hoá đơn là của khách.', [
    ['fde-5-1-duoc-gui-di-dau', 'Where may the text go?', 'Lời nhắn được phép gửi đi đâu?', 'Provider, region, storage: three questions to settle first · A model inside the building and what it costs · Removing names before sending', 'Nhà cung cấp, khu vực, lưu trữ: ba câu phải chốt trước · Mô hình chạy trong nhà và cái giá của nó · Bỏ tên trước khi gửi'],
    ['fde-5-2-dau-ra-co-cau-truc', 'Seven labels that seven people understand', 'Bảy nhãn mà bảy người hiểu giống nhau', 'Labels written with Hanh’s team · The answer that does not fit · Rules first, model for the rest', 'Nhãn viết cùng nhóm chị Hạnh · Câu trả lời không khớp nhãn nào · Luật trước, phần còn lại dùng mô hình'],
    ['fde-5-3-goi-cong-cu', 'One tool, one order', 'Một công cụ, một đơn hàng', 'A tool that can only look up the order of this ticket · Facts with the time they were true · Saying "no scan today"', 'Công cụ chỉ tra được đơn của đúng phiếu này · Sự thật kèm giờ nó còn đúng · Biết nói "hôm nay chưa có lượt quét"'],
    ['fde-5-4-tai-lieu-trich-nguon', 'Rules that contradict each other', 'Quy định mâu thuẫn nhau', 'Three versions of the compensation rule · Quoting the source so that Hanh can check it · Asking who owns a document', 'Ba bản quy định đền bù khác nhau · Trích nguồn để chị Hạnh kiểm được · Hỏi xem ai chịu trách nhiệm tài liệu'],
    ['fde-5-5-chi-phi-do-tre', 'A bill you can explain to Dung', 'Hoá đơn giải thích được cho anh Dũng', 'Cost per ticket, not per million tokens · A daily limit he can change himself · What three times the tickets will cost at Tet', 'Tiền cho một phiếu, không phải cho một triệu token · Hạn mức ngày mà anh tự chỉnh được · Tết phiếu gấp ba thì tốn bao nhiêu'],
    ['fde-5-6-doi-nha-cung-cap', 'When the provider is down or changes', 'Khi nhà cung cấp sập hoặc thay đổi', 'Falling back to today’s way of working · A new model that is better on average and worse for this customer · Telling the agents within a minute', 'Lùi về cách làm như hôm nay · Mô hình mới giỏi hơn nói chung mà tệ hơn với khách này · Báo cho nhân viên trong một phút'],
    ['fde-5-7-lab-soan-nhap', '🧪 Lab 5: draft replies for Co Trang', '🧪 Lab 5: soạn câu trả lời nháp cho Cò Trắng', 'Rules first, model for the rest · Drafts that quote only known facts · A practice mode that costs nothing', 'Luật trước, phần còn lại dùng mô hình · Câu nháp chỉ dùng sự thật đã biết · Chế độ tập không tốn tiền', LAB],
    ['fde-5-8-quiz', 'Chapter 5 quiz', 'Quiz Chương 5', 'Twelve situations about language models at work', 'Mười hai tình huống dùng LLM trong việc thật'],
  ]],
  [6, 'An agent under control', 'Agent có kiểm soát', 'A person approves, limits hold, and every decision can be traced.', 'Con người duyệt, giới hạn luôn giữ, quyết định nào cũng truy lại được.', [
    ['fde-6-1-muc-tu-chu', 'How much may it do alone?', 'Nó được tự làm tới đâu?', 'Five levels from suggestion to action · Risk against benefit for each step · Moving up a level with evidence', 'Năm mức, từ gợi ý tới tự làm · Rủi ro so với lợi ích ở từng bước · Lên mức khi có bằng chứng'],
    ['fde-6-2-man-hinh-duyet', 'Designing the approval screen with Linh', 'Thiết kế màn hình duyệt cùng Linh', 'A paper version first · Facts next to the draft · Designing against blind clicking', 'Vẽ ra giấy trước · Sự thật nằm cạnh câu nháp · Thiết kế để người ta không bấm bừa'],
    ['fde-6-3-dung-trang-duyet', 'Building the approval page', 'Dựng trang duyệt trên web', 'A small web page and the API behind it · Two agents who open the same ticket · Keyboard first, because the mouse costs an hour a week', 'Một trang web nhỏ và API phía sau · Hai nhân viên cùng mở một phiếu · Dùng bàn phím là chính, vì con chuột tốn một giờ mỗi tuần'],
    ['fde-6-4-rao-chan', 'Guard rails that do not depend on the model', 'Rào chắn không phụ thuộc mô hình', 'Read-only by permission, not by prompt · Limits per run and per day · Blocking destructive commands', 'Chỉ đọc bằng quyền, không bằng prompt · Hạn mức mỗi lượt và mỗi ngày · Chặn thao tác phá huỷ'],
    ['fde-6-5-dung-khan', 'The emergency stop', 'Nút dừng khẩn cấp', 'Who may press it and what happens next · Stopping by itself when numbers go wrong · Rehearsing the stop', 'Ai được bấm và sau đó ra sao · Tự dừng khi con số xấu đi · Diễn tập việc dừng'],
    ['fde-6-6-nhat-ky-quyet-dinh', 'The decision log', 'Nhật ký quyết định', 'What was suggested, what was known, who decided · Answering "why did it say that?" · How long to keep it', 'Đã gợi ý gì, lúc đó biết gì, ai quyết · Trả lời câu "sao nó nói vậy?" · Lưu bao lâu'],
    ['fde-6-7-lab-tro-ly-co-duyet', '🧪 Lab 6: the assistant with approval', '🧪 Lab 6: trợ lý có người duyệt', 'The web page for Linh, with the sound after five minutes · Limits, stop and log in place · Attacks from a list of bad messages', 'Trang web cho Linh, có tiếng chuông sau năm phút · Đủ hạn mức, nút dừng, nhật ký · Thử tấn công bằng một danh sách lời nhắn xấu', LAB],
    ['fde-6-8-quiz', 'Chapter 6 quiz', 'Quiz Chương 6', 'Twelve situations about control', 'Mười hai tình huống về kiểm soát'],
  ]],
  [7, 'Testing and evals with the customer', 'Testing và evals cùng khách', 'How do you test something that has no single right answer, for people who must trust it?', 'Kiểm một thứ không có đáp án duy nhất, cho những người phải tin nó, thì làm thế nào?', [
    ['fde-7-1-bo-mau', 'Building the labelled set', 'Dựng bộ mẫu có nhãn', 'From 50 tickets to 300 · Hanh and Mai label the same tickets, then compare · Difficult cases on purpose', 'Từ 50 phiếu lên 300 · Chị Hạnh và Mai gán nhãn cùng phiếu rồi so · Cố ý lấy cả ca khó'],
    ['fde-7-2-do-dung', 'Which mistake is expensive?', 'Lỗi nào đắt?', 'Precision and recall in the words of a delivery company · A wrong promise against a missed ticket · How sure is 82 out of 100?', 'Precision và recall nói bằng lời của công ty giao hàng · Hứa sai so với bỏ sót phiếu · 82 trên 100 thì chắc tới đâu'],
    ['fde-7-3-llm-cham', 'A model as the judge, and its traps', 'Dùng mô hình để chấm, và các bẫy', 'Scoring free text with a rubric · Checking the judge against Hanh · Favouring long answers', 'Chấm câu chữ tự do bằng thang điểm · Kiểm người chấm máy với chị Hạnh · Thiên vị câu dài'],
    ['fde-7-4-chong-tut', 'No step backwards', 'Không để tụt lùi', 'Evals that run with every change · A change that is blocked, and the talk that follows · Comparing two prompts fairly', 'Evals chạy mỗi lần sửa · Một bản sửa bị chặn, và cuộc nói chuyện sau đó · So hai prompt cho công bằng'],
    ['fde-7-5-nghiem-thu', 'Three days to test, and the customer signs', 'Ba ngày để kiểm, rồi khách ký', 'What to test when there is no time for everything · Acceptance with Linh at the keyboard · The list of known errors, signed', 'Kiểm cái gì khi không đủ thời gian kiểm hết · Nghiệm thu với Linh ngồi trước bàn phím · Danh sách lỗi đã biết, có chữ ký'],
    ['fde-7-6-bao-cao-tuan', 'The weekly report, in Superset', 'Báo cáo tuần, dựng bằng Superset', 'From approval clicks to a chart that Hanh opens herself · Reading ten failures by hand · One number too many', 'Từ các lần bấm duyệt tới biểu đồ chị Hạnh tự mở · Tự đọc mười ca hỏng · Thừa một con số'],
    ['fde-7-7-lab-evals', '🧪 Lab 7: rules against model on the same tickets', '🧪 Lab 7: luật và mô hình trên cùng bộ phiếu', 'Measure both, combine them, measure again · A test that stops a bad prompt · The first weekly report', 'Đo cả hai, ghép lại, đo lần nữa · Phép kiểm chặn được prompt tệ · Báo cáo tuần đầu tiên', LAB],
    ['fde-7-8-quiz', 'Chapter 7 quiz', 'Quiz Chương 7', 'Twelve situations about testing and evals', 'Mười hai tình huống về testing và evals'],
  ]],
  [8, 'DevOps at the customer', 'DevOps ở chỗ khách', 'Their server, their rules, their Friday evening.', 'Máy của họ, luật của họ, tối thứ Sáu của họ.', [
    ['fde-8-1-chay-o-dau', 'Where will it run?', 'Nó sẽ chạy ở đâu?', 'Your cloud, their cloud, a machine under a desk · What each one forbids · Questions for Khoa', 'Đám mây của mình, của khách, hay cái máy dưới gầm bàn · Mỗi nơi cấm điều gì · Câu hỏi cho anh Khoa'],
    ['fde-8-2-cai-khong-mang', 'Installing without internet', 'Cài ở nơi không có internet', 'One file that contains everything · Proving that nothing was changed on the way · When Docker is not allowed', 'Một tệp chứa đủ mọi thứ · Chứng minh dọc đường không ai sửa · Khi không được phép dùng Docker'],
    ['fde-8-3-bi-mat', 'Secrets and access that end with you', 'Bí mật và quyền, hết việc là hết', 'Where secrets live in somebody else’s company · Changing one without stopping · Handing back everything on the last day', 'Bí mật để đâu trong công ty của người khác · Đổi mà không dừng hệ thống · Ngày cuối trả lại tất cả'],
    ['fde-8-4-cicd-qua-nguoi-duyet', 'CI/CD when you may not deploy', 'CI/CD khi bạn không được tự deploy', 'Your tests, Khoa’s button · A change request he can approve in two minutes · Code review for a team of one', 'Test của bạn, nút bấm của anh Khoa · Phiếu thay đổi anh duyệt trong hai phút · Review code khi cả nhóm có một người'],
    ['fde-8-5-chay-thu-tung-buoc', 'Rolling out in steps', 'Đưa vào dùng từng bước', 'Silent run, one person, half the team, everybody · The number that opens the next gate · Going one step back without shame', 'Chạy ngầm, một người, nửa nhóm, cả nhóm · Con số mở cửa cho bước kế tiếp · Lùi một bước mà không ngại'],
    ['fde-8-6-giam-sat', 'Knowing before the customer calls', 'Biết trước khi khách gọi', 'Four signals for a small system · An alert for polite but wrong answers · Who reads it when your contract ends', 'Bốn tín hiệu cho một hệ thống nhỏ · Cảnh báo cho câu trả lời lịch sự mà sai · Hết hợp đồng thì ai đọc'],
    ['fde-8-7-runbook', 'The runbook', 'Sổ tay vận hành', 'Written for someone who is tired · Start, stop, restore, call · Tested by Khoa, who did not write it', 'Viết cho người đang mệt · Bật, tắt, khôi phục, gọi ai · Nhờ anh Khoa, người không viết nó, làm thử'],
    ['fde-8-8-su-co', 'The incident', 'Sự cố', 'First stop the damage, then look for the cause · Messages to Dung during the incident · A report without blame', 'Chặn thiệt hại trước, tìm nguyên nhân sau · Nhắn gì cho anh Dũng lúc đang hỏng · Báo cáo không đổ lỗi'],
    ['fde-8-9-lab-trien-khai', '🧪 Lab 8: deploy, break it, bring it back', '🧪 Lab 8: triển khai, làm hỏng, dựng lại', 'Install on a clean machine without internet, from your own runbook · Three planned failures · A timed restore', 'Cài lên máy trắng không có mạng, theo đúng sổ tay của bạn · Ba lần làm hỏng có chủ ý · Khôi phục có bấm giờ', LAB],
    ['fde-8-10-quiz', 'Chapter 8 quiz', 'Quiz Chương 8', 'Twelve situations about operation', 'Mười hai tình huống về vận hành'],
  ]],
  [9, 'Working with people', 'Làm việc với người', 'Demos, updates, bad news, travel, and short clear English.', 'Demo, báo cáo tuần, tin xấu, đi công tác, và tiếng Anh ngắn mà rõ.', [
    ['fde-9-1-demo', 'A demo that helps to decide', 'Buổi demo giúp ra quyết định', 'Their data, their problem, five minutes · A plan for when it breaks · Ending with one question', 'Dữ liệu của họ, vấn đề của họ, năm phút · Có sẵn cách khi demo hỏng · Kết bằng một câu hỏi'],
    ['fde-9-2-cap-nhat-tuan', 'Updates for three readers', 'Cập nhật cho ba người đọc', 'Dung has one minute, Hanh wants names, Khoa wants dates · Being early with a delay · The week without results', 'Anh Dũng có một phút, chị Hạnh cần tên người, anh Khoa cần ngày · Trễ thì báo sớm · Tuần không có kết quả gì'],
    ['fde-9-3-hop', 'Two departments that disagree', 'Hai phòng không đồng ý với nhau', 'Meeting each of them before the meeting · Putting the number on the table, not the person · Notes with names and dates the same day', 'Gặp riêng từng bên trước buổi họp · Đặt con số lên bàn, không đặt con người · Ghi chép có tên, có ngày, gửi ngay hôm đó'],
    ['fde-9-4-tieng-anh-tai-cho', 'English on site', 'Tiếng Anh ở chỗ khách', 'Sixty sentences with sound, all from this course · Asking again without shame · A short call practised aloud', 'Sáu mươi câu có tiếng, đều lấy từ khoá này · Hỏi lại mà không ngại · Tập thành tiếng một cuộc gọi ngắn'],
    ['fde-9-5-o-cho-khach', 'Three days at the customer', 'Ba ngày ở chỗ khách', 'What to prepare before you travel · Badge, desk, lunch: the first hour · What you never discuss in their lift', 'Chuẩn bị gì trước khi đi công tác · Thẻ ra vào, chỗ ngồi, bữa trưa: giờ đầu tiên · Chuyện không bao giờ nói trong thang máy của họ'],
    ['fde-9-6-nguoi-khong-muon-doi', 'People who do not want it', 'Người không muốn thay đổi', 'What they are protecting · Making a sceptic your first tester · Changing the tool instead of the person', 'Họ đang giữ điều gì · Mời người hoài nghi thử đầu tiên · Sửa công cụ thay vì sửa người'],
    ['fde-9-7-lab-buoi-demo', '🧪 Lab 9: record your demo and your update', '🧪 Lab 9: quay buổi demo và bản cập nhật', 'Five minutes in Vietnamese, two in English · A role play with an impatient Dung · Marking yourself with a rubric', 'Năm phút tiếng Việt, hai phút tiếng Anh · Đóng vai với một anh Dũng đang nóng ruột · Tự chấm theo thang điểm', LAB],
    ['fde-9-8-quiz', 'Chapter 9 quiz', 'Quiz Chương 9', 'Twelve situations with people', 'Mười hai tình huống với con người'],
  ]],
  [10, 'Handover and playbook', 'Bàn giao và playbook', 'Leave so that it keeps running, and take something back to the product.', 'Rời đi mà nó vẫn chạy, và mang bài học về cho sản phẩm.', [
    ['fde-10-1-dao-tao', 'Teaching the people who stay', 'Dạy cho người ở lại', 'Two kinds of user, two short guides · Letting them do it while you watch · The first week without you', 'Hai loại người dùng, hai bản hướng dẫn ngắn · Để họ làm, mình ngồi xem · Tuần đầu không có bạn'],
    ['fde-10-2-co-dung-that-khong', 'Is it really used?', 'Có ai dùng thật không?', 'Counting use, not opinions · Why people stop in week three · Comparing with the numbers of Chapter 1', 'Đếm lượt dùng, không đếm lời khen · Vì sao tới tuần ba người ta bỏ · So với con số ở Chương 1'],
    ['fde-10-3-ban-giao', 'The handover', 'Buổi bàn giao', 'What must exist on paper · Who owns what from Monday · An honest list of what is not finished', 'Những gì phải có trên giấy · Từ thứ Hai ai giữ phần nào · Danh sách thật thà những gì chưa xong'],
    ['fde-10-4-playbook', 'From one customer to a playbook', 'Từ một khách thành playbook', 'What repeats and what was special · A template for the second customer · Code worth sharing', 'Điều gì lặp lại, điều gì chỉ riêng khách này · Khuôn cho khách thứ hai · Phần code đáng dùng chung'],
    ['fde-10-5-phan-hoi-san-pham', 'Bringing it back to the product', 'Mang về cho sản phẩm', 'Evidence instead of wishes · A one-page product note · When the product team says no', 'Bằng chứng thay cho mong muốn · Bản ghi một trang cho nhóm sản phẩm · Khi nhóm sản phẩm từ chối'],
    ['fde-10-6-lab-ban-giao', '🧪 Lab 10: hand Co Trang over', '🧪 Lab 10: bàn giao Cò Trắng', 'A folder somebody else can run · A friend installs it without asking you · Before and after, on one page', 'Một thư mục người khác chạy được · Nhờ bạn cài mà không hỏi bạn câu nào · Trước và sau, trên một trang', LAB],
    ['fde-10-7-quiz', 'Chapter 10 quiz', 'Quiz Chương 10', 'Twelve situations about leaving well', 'Mười hai tình huống về bàn giao'],
  ]],
  [11, 'Security, law, prices and contracts', 'Bảo mật, pháp luật, giá và hợp đồng', 'Attacks on assistants, Vietnamese rules on personal data, and how a trial becomes a contract.', 'Tấn công vào trợ lý AI, quy định Việt Nam về dữ liệu cá nhân, và chuyện từ chạy thử tới hợp đồng.', [
    ['fde-11-1-tan-cong-qua-phieu', 'An attack that arrives as a ticket', 'Đòn tấn công tới dưới dạng một phiếu', 'Orders hidden in a message, a file, a picture · What it could reach at Co Trang · Limiting the damage, not only the text', 'Mệnh lệnh giấu trong lời nhắn, trong tệp, trong ảnh · Ở Cò Trắng nó với tới được gì · Giới hạn thiệt hại, không chỉ lọc chữ'],
    ['fde-11-2-ro-ri', 'How data leaves a company', 'Dữ liệu rời công ty bằng đường nào', 'Logs, screenshots, test copies, chat tools · Access that nobody removed · What to do in the first hour', 'Nhật ký, ảnh chụp màn hình, bản sao để thử, công cụ chat · Quyền không ai thu lại · Làm gì trong giờ đầu'],
    ['fde-11-3-luat-du-lieu', 'Vietnamese law on personal data', 'Luật Việt Nam về dữ liệu cá nhân', 'The rules in force today, read at the source · Consent, purpose, sending data abroad · Questions for the customer’s lawyer', 'Quy định đang có hiệu lực, đọc ở bản gốc · Đồng ý, mục đích, chuyển dữ liệu ra nước ngoài · Câu hỏi cho luật sư của khách'],
    ['fde-11-4-bao-gia-chay-thu', 'Prices and the paid trial', 'Báo giá và chạy thử có trả tiền', 'Per day, per step, per result · A trial that ends with a decision · What to say when the price is too high', 'Theo ngày, theo chặng, theo kết quả · Bản chạy thử kết thúc bằng một quyết định · Nói gì khi bị chê đắt'],
    ['fde-11-5-hop-dong', 'Reading a contract', 'Đọc hợp đồng', 'Payment steps, acceptance, liability · Who owns the code · Confidentiality you can really keep', 'Các đợt thanh toán, nghiệm thu, trách nhiệm · Code thuộc về ai · Cam kết bảo mật mà bạn giữ được thật'],
    ['fde-11-6-lab-ra-soat', '🧪 Lab 11: attack your own assistant', '🧪 Lab 11: tự tấn công trợ lý của mình', 'Twenty attacks on your own copy only · Fix, then attack again · A security note for Khoa', 'Hai mươi đòn, chỉ trên bản của bạn · Sửa rồi thử lại · Bản ghi bảo mật cho anh Khoa', LAB],
    ['fde-11-7-quiz', 'Chapter 11 quiz', 'Quiz Chương 11', 'Twelve situations about security, law and prices', 'Mười hai tình huống về bảo mật, luật và giá'],
  ]],
  [12, 'Getting the job, and a real customer', 'Xin việc, và một khách thật', 'What FDE interviews add to normal ones, and the same work once more for someone real.', 'Phỏng vấn FDE khác phỏng vấn thường ở đâu, và làm lại tất cả cho một người thật.', [
    ['fde-12-1-vong-phong-van', 'What an FDE interview looks like', 'Một buổi phỏng vấn FDE trông ra sao', 'The rounds that other jobs do not have · Reading the ad again as a checklist · Questions you should ask them', 'Những vòng mà nghề khác không có · Đọc lại tin tuyển như một danh sách kiểm · Câu bạn nên hỏi họ'],
    ['fde-12-2-case-phan-ra', 'Decomposition cases', 'Đề phân rã', 'Five cases with a clock, one from HR and one from accounting · What a strong and a weak answer sound like · Mistakes that end the round', 'Năm đề có bấm giờ, có một đề nhân sự và một đề kế toán · Câu trả lời mạnh và yếu nghe khác nhau ra sao · Lỗi làm hỏng cả vòng'],
    ['fde-12-3-take-home', 'The take-home task with messy data', 'Bài làm ở nhà với dữ liệu bẩn', 'Finding the trap in the data · A small thing that works, with a README for the customer · Saying what you left out', 'Tìm ra cái bẫy trong dữ liệu · Một thứ nhỏ mà chạy, kèm README viết cho khách · Nói rõ đã bỏ lại gì'],
    ['fde-12-4-dong-vai-khach', 'The interviewer plays the customer', 'Người phỏng vấn đóng vai khách', 'An angry Dung, a silent Khoa · Coding while somebody asks questions · When you do not know the answer', 'Một anh Dũng đang giận, một anh Khoa im lặng · Vừa code vừa bị hỏi · Khi bạn không biết câu trả lời'],
    ['fde-12-5-sau-cau-chuyen', 'Six stories from this course', 'Sáu câu chuyện từ khoá này', 'The {{phut_cho_mo}} minutes, the wrong promise, the no · Your own project in the same form · Being honest about a failure', '{{phut_cho_mo}} phút chờ, lời hứa sai, lần nói không · Đồ án của bạn theo cùng khuôn · Kể thật về một lần thất bại'],
    ['fde-12-6-khach-that', '🧪 Final project: one real small customer', '🧪 Dự án cuối: một khách thật, nhỏ', 'From the first visit to the handover · What you may and may not do with their data · A page of results they agree with', 'Từ lần gặp đầu tới bàn giao · Được làm gì và không được làm gì với dữ liệu của họ · Một trang kết quả mà họ đồng ý', LAB],
    ['fde-12-7-quiz', 'Final exam and mock interview', 'Thi cuối khoá và phỏng vấn thử', 'Questions from all chapters · A 45-minute mock interview with a rubric', 'Câu hỏi từ mọi chương · Buổi phỏng vấn thử 45 phút có thang điểm'],
  ]],
];

const li = (s, en) => thaySo(s, en).split(' · ').map((x) => `<li>${esc(x)}</li>`).join('');
const baiKhung = (n) => ([slug, en, vi, yEn, yVi, type = 'LESSON']) => {
  const m = slug.match(/^fde-\d+-(\d+)-/)[1];
  const quiz = slug.endsWith('-quiz');
  const so = quiz ? '' : `${n}.${m} — `;
  return {
    title: `${so}${en}|||${so}${vi}`, slug, type, isFreePreview: true,
    description: haiNgon(`${yEn.split(' · ').join('; ')}.|||${yVi.split(' · ').join('; ')}.`),
    content: `
<div class="ml-en">
<span class="eyebrow">Chapter ${n} · Coming soon</span>
<h2>${esc(so + en)}</h2>
<p class="lead">This lesson is being written. The outline below is what it will teach, with the same customer, data that really runs, and work you can show.</p>
<h3>What this lesson will cover</h3>
<ul>${li(yEn, true)}</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương ${n} · Đang soạn</span>
<h2>${esc(so + vi)}</h2>
<p class="lead">Bài này đang được biên soạn. Dưới đây là những gì bài sẽ dạy, vẫn với khách này, dữ liệu chạy thật, và sản phẩm để bạn mang ra khoe được.</p>
<h3>Bài này sẽ dạy</h3>
<ul>${li(yVi, false)}</ul>
</div>
`,
  };
};
export const khungChuong = (tu = 3) => CHUONG.filter(([n]) => n >= tu).map(([n, en, vi, dEn, dVi, ds]) => ({
  title: `Chapter ${n} — ${en}|||Chương ${n} — ${vi}`,
  description: `${dEn}|||${dVi}`,
  lessons: ds.map(baiKhung(n)),
}));
