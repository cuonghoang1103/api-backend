/**
 * Khung Chương 3–12 (chưa soạn). Mỗi bài: [slug, EN, VI, 'ý EN · ý EN', 'ý VI · ý VI', type?].
 * Slug và tiêu đề chương ở đây là bản CHỐT: khi soạn chương thật thì giữ nguyên, chỉ thay phần tử trong tệp khoá.
 * Khối "Coming soon / Đang soạn" cùng khuôn với content/courses/_chung/khung.mjs.
 */
import { esc } from '../agile-teamwork/_chung.mjs';

const LAB = 'EXERCISE';
export const CHUONG = [
  [3, 'The customer’s data', 'Dữ liệu của khách', 'Read old databases and messy spreadsheets without breaking or leaking anything.', 'Đọc CSDL cũ và bảng tính lộn xộn mà không làm hỏng, không làm lộ.', [
    ['fde-3-1-vao-csdl-an-toan', 'Entering a production database safely', 'Vào CSDL đang chạy cho an toàn', 'A read-only account and why you ask for it · Time limits and row limits · What a careless query does to a busy system', 'Tài khoản chỉ đọc và vì sao phải xin · Giới hạn thời gian và số dòng · Một câu truy vấn ẩu làm gì với hệ thống đang bận'],
    ['fde-3-2-sql-de-hieu-khach', 'The SQL an FDE needs', 'Phần SQL mà FDE cần', 'JOIN, grouping, dates, window functions on Co Trang · Counting without counting twice · Reading a query plan', 'JOIN, gộp nhóm, ngày giờ, hàm cửa sổ trên dữ liệu Cò Trắng · Đếm mà không đếm trùng · Đọc kế hoạch thực thi'],
    ['fde-3-3-excel-lon-xon', 'When the truth lives in a spreadsheet', 'Khi sự thật nằm trong Excel', 'Merged cells, dates as text, hidden rows · Reading Ms Tam’s cash file with Python · A check that fails loudly', 'Ô gộp, ngày ở dạng chữ, dòng ẩn · Đọc tệp thu hộ của chị Tâm bằng Python · Phép kiểm biết báo lỗi thật to'],
    ['fde-3-4-lam-sach', 'Cleaning without changing the original', 'Làm sạch mà không đụng bản gốc', 'Eighteen spellings of a status · A mapping table the customer approves · Clean views on top of raw data', 'Mười tám cách viết một trạng thái · Bảng quy đổi do khách duyệt · Lớp dữ liệu sạch đặt trên dữ liệu thô'],
    ['fde-3-5-doi-chieu', 'Reconciliation: making two sources agree', 'Đối chiếu: làm hai nguồn khớp nhau', 'Cash on delivery in the system and in Excel · Missing, extra and different rows · Reporting a difference in money', 'Tiền thu hộ trong phần mềm và trong Excel · Dòng thiếu, dòng thừa, dòng lệch · Báo chênh lệch bằng tiền'],
    ['fde-3-6-du-lieu-ca-nhan', 'Personal data in your hands', 'Dữ liệu cá nhân trong tay bạn', 'What counts as personal data · Masking names and phone numbers · Test data that is safe to share', 'Cái gì là dữ liệu cá nhân · Che tên và số điện thoại · Dữ liệu thử có thể chia sẻ'],
    ['fde-3-7-lab-du-lieu-sach', '🧪 Lab 3: a clean, read-only data layer', '🧪 Lab 3: lớp dữ liệu sạch, chỉ đọc', 'Views for orders, scans and tickets · A reconciliation report for Ms Tam · Checks that run every morning', 'Lớp nhìn cho đơn, lượt quét và phiếu · Báo cáo đối chiếu cho chị Tâm · Phép kiểm chạy mỗi sáng', LAB],
    ['fde-3-8-quiz', 'Chapter 3 quiz', 'Quiz Chương 3', 'Twelve situations about data at the customer', 'Mười hai tình huống về dữ liệu ở chỗ khách'],
  ]],
  [4, 'Connecting to old systems', 'Nối vào hệ thống cũ', 'APIs, webhooks, queues and logins in systems that were never meant to talk to each other.', 'API, webhook, hàng đợi và đăng nhập trong những hệ thống vốn không định nói chuyện với nhau.', [
    ['fde-4-1-goi-api-la', 'Calling an API you do not control', 'Gọi một API không phải của mình', 'Reading bad documentation · Errors, time limits and pages · A small client you can test', 'Đọc tài liệu viết dở · Lỗi, giới hạn thời gian, phân trang · Một lớp gọi API nhỏ, kiểm thử được'],
    ['fde-4-2-thu-lai-chong-trung', 'Retry without doing it twice', 'Thử lại mà không làm hai lần', 'Which errors may be retried · Idempotency keys · The refund that was sent three times', 'Lỗi nào được thử lại · Khoá chống trùng · Khoản hoàn tiền bị gửi ba lần'],
    ['fde-4-3-webhook', 'Webhooks: when the other side calls you', 'Webhook: khi bên kia gọi cho mình', 'Checking the signature · Answer fast, work later · Events that arrive twice or out of order', 'Kiểm chữ ký · Trả lời ngay, làm sau · Sự kiện tới hai lần hoặc sai thứ tự'],
    ['fde-4-4-hang-doi', 'Queues for slow and fragile work', 'Hàng đợi cho việc chậm và dễ hỏng', 'A queue in PostgreSQL before any new tool · Failed jobs somebody can see · Load at Tet', 'Hàng đợi ngay trong PostgreSQL trước khi thêm công cụ · Việc hỏng phải có người thấy · Tải dịp Tết'],
    ['fde-4-5-dang-nhap-sso', 'Company logins: SSO and roles', 'Đăng nhập công ty: SSO và phân quyền', 'OAuth and OpenID Connect in one picture · Using the customer’s accounts · Who may approve what', 'OAuth và OpenID Connect trong một hình · Dùng tài khoản của khách · Ai được duyệt việc gì'],
    ['fde-4-6-n8n-mcp', 'Low-code and MCP: when you should not write code', 'n8n và MCP: khi không nên viết code', 'A flow in n8n and where it stops being enough · Giving an assistant tools through MCP · Who maintains it afterwards', 'Một luồng n8n và lúc nào nó không còn đủ · Đưa công cụ cho trợ lý qua MCP · Sau này ai chăm nó'],
    ['fde-4-7-lab-noi-erp', '🧪 Lab 4: connect to Co Trang’s accounting system', '🧪 Lab 4: nối vào phần mềm kế toán của Cò Trắng', 'A fake ERP that is slow, fails and sends duplicates · A sync that survives all three · Proof by numbers', 'Một ERP giả vừa chậm, vừa lỗi, vừa gửi trùng · Bộ đồng bộ sống sót qua cả ba · Chứng minh bằng con số', LAB],
    ['fde-4-8-quiz', 'Chapter 4 quiz', 'Quiz Chương 4', 'Twelve situations about integration', 'Mười hai tình huống về tích hợp'],
  ]],
  [5, 'Language models in real work', 'LLM trong việc thật', 'Structured output, tools, documents with sources, and a bill you can explain.', 'Đầu ra có cấu trúc, gọi công cụ, tài liệu có trích nguồn, và hoá đơn giải thích được.', [
    ['fde-5-1-goi-model', 'The first call, done properly', 'Lời gọi đầu tiên, làm cho đúng', 'What the model sees and what it does not · Time limits and errors · Keys that never reach the browser', 'Mô hình thấy gì và không thấy gì · Giới hạn thời gian và lỗi · Khoá không bao giờ ra tới trình duyệt'],
    ['fde-5-2-dau-ra-co-cau-truc', 'Structured output for tickets', 'Đầu ra có cấu trúc cho phiếu hỗ trợ', 'Seven labels as a schema · Checking every answer · What happens with an answer that does not fit', 'Bảy nhãn viết thành lược đồ · Kiểm mọi câu trả lời · Xử lý khi câu trả lời không khớp'],
    ['fde-5-3-goi-cong-cu', 'Tools: let the model ask for facts', 'Gọi công cụ: để mô hình xin sự thật', 'One tool that looks up one order · The loop, step by step · Refusing what is not allowed', 'Một công cụ tra đúng một đơn · Vòng lặp, từng bước · Từ chối điều không được phép'],
    ['fde-5-4-tai-lieu-trich-nguon', 'Answers from documents, with sources', 'Trả lời từ tài liệu, có trích nguồn', 'Co Trang’s compensation rules · Splitting, searching, quoting · Saying "I could not find it"', 'Quy định đền bù của Cò Trắng · Cắt, tìm, trích dẫn · Biết nói "tôi không tìm thấy"'],
    ['fde-5-5-chi-phi-do-tre', 'Cost and waiting time', 'Chi phí và độ trễ', 'Counting tokens on real tickets · Caching and smaller models · A daily limit', 'Đếm token trên phiếu thật · Bộ nhớ đệm và mô hình nhỏ hơn · Hạn mức mỗi ngày'],
    ['fde-5-6-doi-nha-cung-cap', 'When the provider is down or changes', 'Khi nhà cung cấp sập hoặc thay đổi', 'A second provider behind one interface · Degrading to today’s way of working · Versions of prompts', 'Nhà cung cấp thứ hai sau cùng một giao diện · Lùi về cách làm như hôm nay · Phiên bản của prompt'],
    ['fde-5-7-lab-soan-nhap', '🧪 Lab 5: draft replies for Co Trang', '🧪 Lab 5: soạn câu trả lời nháp cho Cò Trắng', 'Rules first, model for the rest · Drafts that quote only known facts · A practice mode that costs nothing', 'Luật trước, phần còn lại dùng mô hình · Câu nháp chỉ dùng sự thật đã biết · Chế độ tập không tốn tiền', LAB],
    ['fde-5-8-quiz', 'Chapter 5 quiz', 'Quiz Chương 5', 'Twelve situations about language models at work', 'Mười hai tình huống dùng LLM trong việc thật'],
  ]],
  [6, 'An agent under control', 'Agent có kiểm soát', 'A person approves, limits hold, and every decision can be traced.', 'Con người duyệt, giới hạn luôn giữ, quyết định nào cũng truy lại được.', [
    ['fde-6-1-muc-tu-chu', 'How much may it do alone?', 'Nó được tự làm tới đâu?', 'Five levels from suggestion to action · Risk against benefit for each step · Moving up a level with evidence', 'Năm mức, từ gợi ý tới tự làm · Rủi ro so với lợi ích ở từng bước · Lên mức khi có bằng chứng'],
    ['fde-6-2-man-hinh-duyet', 'The approval screen', 'Màn hình duyệt', 'Approve, edit, reject · Facts next to the draft · Designing against blind clicking', 'Duyệt, sửa, từ chối · Sự thật nằm cạnh câu nháp · Thiết kế để người ta không bấm bừa'],
    ['fde-6-3-rao-chan', 'Guard rails that do not depend on the model', 'Rào chắn không phụ thuộc mô hình', 'Read-only by permission, not by prompt · Limits per run and per day · Blocking destructive commands', 'Chỉ đọc bằng quyền, không bằng prompt · Hạn mức mỗi lượt và mỗi ngày · Chặn thao tác phá huỷ'],
    ['fde-6-4-dung-khan', 'The emergency stop', 'Nút dừng khẩn cấp', 'Who may press it and what happens next · Stopping by itself when numbers go wrong · Rehearsing the stop', 'Ai được bấm và sau đó ra sao · Tự dừng khi con số xấu đi · Diễn tập việc dừng'],
    ['fde-6-5-nhat-ky-quyet-dinh', 'The decision log', 'Nhật ký quyết định', 'What was suggested, what was known, who decided · Answering "why did it say that?" · How long to keep it', 'Đã gợi ý gì, lúc đó biết gì, ai quyết · Trả lời câu "sao nó nói vậy?" · Lưu bao lâu'],
    ['fde-6-6-lab-tro-ly-co-duyet', '🧪 Lab 6: the assistant with approval', '🧪 Lab 6: trợ lý có người duyệt', 'A small web screen for Linh · Limits, stop and log in place · Attacks from a list of bad messages', 'Một màn hình web nhỏ cho Linh · Đủ hạn mức, nút dừng, nhật ký · Thử tấn công bằng một danh sách lời nhắn xấu', LAB],
    ['fde-6-7-quiz', 'Chapter 6 quiz', 'Quiz Chương 6', 'Twelve situations about control', 'Mười hai tình huống về kiểm soát'],
  ]],
  [7, 'Evals: is it any good?', 'Evals: nó có tốt không?', 'A labelled set, a weekly number, and the courage to believe it.', 'Bộ mẫu có nhãn, con số hằng tuần, và dám tin con số đó.', [
    ['fde-7-1-bo-mau', 'Building the labelled set', 'Dựng bộ mẫu có nhãn', 'From 50 tickets to 300 · Two people label, then compare · Difficult cases on purpose', 'Từ 50 phiếu lên 300 · Hai người gán nhãn rồi so · Cố ý lấy cả ca khó'],
    ['fde-7-2-do-dung', 'Measuring right and wrong', 'Đo đúng và sai', 'Accuracy, precision and recall on Co Trang · Which mistake is expensive · How sure is 82 out of 100?', 'Accuracy, precision, recall trên Cò Trắng · Lỗi nào đắt · 82 trên 100 thì chắc tới đâu'],
    ['fde-7-3-llm-cham', 'A model as the judge, and its traps', 'Dùng mô hình để chấm, và các bẫy', 'Scoring free text with a rubric · Checking the judge against people · Favouring long answers', 'Chấm câu chữ tự do bằng thang điểm · Kiểm người chấm máy với người thật · Thiên vị câu dài'],
    ['fde-7-4-chong-tut', 'No step backwards', 'Không để tụt lùi', 'Evals that run with every change · Failing the build · Comparing two prompts honestly', 'Evals chạy mỗi lần sửa · Không đạt thì chặn · So hai prompt cho công bằng'],
    ['fde-7-5-bao-cao-tuan', 'The weekly quality report', 'Báo cáo chất lượng hằng tuần', 'From approval clicks to a trend · Reading ten failures by hand · One page Hanh can use', 'Từ các lần bấm duyệt tới xu hướng · Tự đọc mười ca hỏng · Một trang chị Hạnh dùng được'],
    ['fde-7-6-lab-evals', '🧪 Lab 7: rules against model on the same tickets', '🧪 Lab 7: luật và mô hình trên cùng bộ phiếu', 'Measure both, combine them, measure again · A test that stops a bad prompt · The first weekly report', 'Đo cả hai, ghép lại, đo lần nữa · Phép kiểm chặn được prompt tệ · Báo cáo tuần đầu tiên', LAB],
    ['fde-7-7-quiz', 'Chapter 7 quiz', 'Quiz Chương 7', 'Twelve situations about evals', 'Mười hai tình huống về evals'],
  ]],
  [8, 'Deploying at the customer', 'Triển khai ở chỗ khách', 'Their server, their rules, their Friday evening.', 'Máy của họ, luật của họ, tối thứ Sáu của họ.', [
    ['fde-8-1-chay-o-dau', 'Where will it run?', 'Nó sẽ chạy ở đâu?', 'Cloud, the customer’s cloud, a machine in the office · What each one forbids · Questions for Khoa', 'Đám mây, đám mây của khách, máy đặt tại văn phòng · Mỗi nơi cấm điều gì · Câu hỏi cho anh Khoa'],
    ['fde-8-2-dong-goi', 'Packing it with Docker', 'Đóng gói bằng Docker', 'One image, the same everywhere · Installing without internet · Database changes you can undo', 'Một ảnh, chạy đâu cũng giống nhau · Cài ở nơi không có mạng · Đổi CSDL mà quay lại được'],
    ['fde-8-3-bi-mat', 'Secrets and access', 'Bí mật và quyền truy cập', 'Where keys live · Changing a key without stopping · Leaving with no way back in', 'Khoá để ở đâu · Đổi khoá mà không dừng · Rời đi thì trả lại chìa'],
    ['fde-8-4-giam-sat', 'Knowing before the customer calls', 'Biết trước khi khách gọi', 'Four signals for a small system · Alerts somebody will read · A check from outside', 'Bốn tín hiệu cho một hệ thống nhỏ · Cảnh báo có người đọc · Kiểm từ bên ngoài'],
    ['fde-8-5-runbook', 'The runbook', 'Sổ tay vận hành', 'Written for someone who is tired · Start, stop, restore, call · Tested by a person who did not write it', 'Viết cho người đang mệt · Bật, tắt, khôi phục, gọi ai · Nhờ người không viết nó làm thử'],
    ['fde-8-6-su-co', 'The incident', 'Sự cố', 'First stop the damage, then look for the cause · Messages to the customer during the incident · A report without blame', 'Chặn thiệt hại trước, tìm nguyên nhân sau · Nhắn gì cho khách lúc đang hỏng · Báo cáo không đổ lỗi'],
    ['fde-8-7-lab-trien-khai', '🧪 Lab 8: deploy, break it, bring it back', '🧪 Lab 8: triển khai, làm hỏng, dựng lại', 'Install on a clean machine from your own runbook · Three planned failures · A timed restore', 'Cài lên máy trắng theo đúng sổ tay của bạn · Ba lần làm hỏng có chủ ý · Khôi phục có bấm giờ', LAB],
    ['fde-8-8-quiz', 'Chapter 8 quiz', 'Quiz Chương 8', 'Twelve situations about operation', 'Mười hai tình huống về vận hành'],
  ]],
  [9, 'Working with people', 'Làm việc với người', 'Demos, updates, bad news and short clear English.', 'Demo, báo cáo tuần, tin xấu, và tiếng Anh ngắn mà rõ.', [
    ['fde-9-1-demo', 'A demo that helps to decide', 'Buổi demo giúp ra quyết định', 'Their data, their problem, five minutes · A plan for when it breaks · Ending with one question', 'Dữ liệu của họ, vấn đề của họ, năm phút · Có sẵn cách khi demo hỏng · Kết bằng một câu hỏi'],
    ['fde-9-2-cap-nhat-tuan', 'The weekly update', 'Bản cập nhật tuần', 'Done, next, blocked, numbers · Written for someone with one minute · Being early with a delay', 'Đã xong, sắp làm, đang vướng, con số · Viết cho người chỉ có một phút · Trễ thì báo sớm'],
    ['fde-9-3-hop', 'Meetings that end with names and dates', 'Buổi họp kết thúc bằng tên và ngày', 'An agenda of three lines · Bringing quiet people in · Notes sent the same day', 'Chương trình họp ba dòng · Mời người ít nói lên tiếng · Gửi ghi chép ngay trong ngày'],
    ['fde-9-4-tieng-anh-hang-ngay', 'English for the working day', 'Tiếng Anh cho một ngày làm việc', 'Sixty sentences with sound · Asking again without shame · A short call practised aloud', 'Sáu mươi câu có tiếng · Hỏi lại mà không ngại · Tập thành tiếng một cuộc gọi ngắn'],
    ['fde-9-5-nguoi-khong-muon-doi', 'People who do not want it', 'Người không muốn thay đổi', 'What they are protecting · Making a sceptic your first tester · Training in ten minutes', 'Họ đang giữ điều gì · Mời người hoài nghi thử đầu tiên · Hướng dẫn trong mười phút'],
    ['fde-9-6-lab-buoi-demo', '🧪 Lab 9: record your demo and your update', '🧪 Lab 9: quay buổi demo và bản cập nhật', 'Five minutes in Vietnamese, two in English · A role play with an impatient Dung · Marking yourself with a rubric', 'Năm phút tiếng Việt, hai phút tiếng Anh · Đóng vai với một anh Dũng đang nóng ruột · Tự chấm theo thang điểm', LAB],
    ['fde-9-7-quiz', 'Chapter 9 quiz', 'Quiz Chương 9', 'Twelve situations with people', 'Mười hai tình huống với con người'],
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
  [11, 'Security, law and contracts', 'Bảo mật, pháp luật và hợp đồng', 'Attacks on assistants, Vietnamese rules on personal data, and what to read before you sign.', 'Tấn công vào trợ lý AI, quy định Việt Nam về dữ liệu cá nhân, và điều cần đọc trước khi ký.', [
    ['fde-11-1-prompt-injection', 'Prompt injection', 'Prompt injection', 'Orders hidden in a ticket, a file, a web page · Why a better prompt is not enough · Limiting what can go wrong', 'Mệnh lệnh giấu trong phiếu, trong tệp, trong trang web · Vì sao prompt hay hơn vẫn chưa đủ · Giới hạn thiệt hại'],
    ['fde-11-2-ro-ri', 'Leaks: how data leaves a company', 'Rò rỉ: dữ liệu rời công ty bằng đường nào', 'Logs, screenshots, test copies, chat tools · Access that nobody removed · What to do in the first hour', 'Nhật ký, ảnh chụp màn hình, bản sao để thử, công cụ chat · Quyền không ai thu lại · Làm gì trong giờ đầu'],
    ['fde-11-3-luat-du-lieu', 'Vietnamese law on personal data', 'Luật Việt Nam về dữ liệu cá nhân', 'The rules in force today, read at the source · Consent, purpose, sending data abroad · Questions for the customer’s lawyer', 'Quy định đang có hiệu lực, đọc ở bản gốc · Đồng ý, mục đích, chuyển dữ liệu ra nước ngoài · Câu hỏi cho luật sư của khách'],
    ['fde-11-4-hop-dong', 'Reading a contract', 'Đọc hợp đồng', 'Payment steps, acceptance, liability · Who owns the code · Confidentiality you can really keep', 'Các đợt thanh toán, nghiệm thu, trách nhiệm · Code thuộc về ai · Cam kết bảo mật mà bạn giữ được thật'],
    ['fde-11-5-lab-ra-soat', '🧪 Lab 11: attack your own assistant', '🧪 Lab 11: tự tấn công trợ lý của mình', 'Twenty attacks on your own copy only · Fix, then attack again · A security note for Khoa', 'Hai mươi đòn, chỉ trên bản của bạn · Sửa rồi thử lại · Bản ghi bảo mật cho anh Khoa', LAB],
    ['fde-11-6-quiz', 'Chapter 11 quiz', 'Quiz Chương 11', 'Twelve situations about security and law', 'Mười hai tình huống về bảo mật và luật'],
  ]],
  [12, 'Getting the job, and a real customer', 'Xin việc, và một khách thật', 'Case interviews, take-home tasks, your stories, and the same work once more for someone real.', 'Phỏng vấn tình huống, bài làm ở nhà, câu chuyện của bạn, và làm lại tất cả cho một người thật.', [
    ['fde-12-1-vong-phong-van', 'What an FDE interview looks like', 'Một buổi phỏng vấn FDE trông ra sao', 'The usual rounds and what each one tests · Reading the ad again as a checklist · Questions you should ask', 'Các vòng thường gặp và mỗi vòng thử điều gì · Đọc lại tin tuyển như một danh sách kiểm · Câu bạn nên hỏi lại'],
    ['fde-12-2-case-phan-ra', 'Decomposition cases', 'Đề phân rã', 'Five cases with a clock · What a strong and a weak answer sound like · Mistakes that end the round', 'Năm đề có bấm giờ · Câu trả lời mạnh và yếu nghe khác nhau ra sao · Lỗi làm hỏng cả vòng'],
    ['fde-12-3-take-home', 'The take-home task', 'Bài làm ở nhà', 'Reading the task twice · A small thing that works, with a README · Saying what you left out', 'Đọc đề hai lần · Một thứ nhỏ mà chạy, kèm README · Nói rõ đã bỏ lại gì'],
    ['fde-12-4-live-coding', 'Live coding for FDEs', 'Live coding kiểu FDE', 'Data, APIs and strings rather than puzzles · Thinking aloud · When you are stuck', 'Dữ liệu, API và chuỗi, ít câu đố · Nghĩ thành tiếng · Khi bị kẹt'],
    ['fde-12-5-ke-chuyen', 'Your stories', 'Câu chuyện của bạn', 'Situation, task, action, result · Six stories from Co Trang and your own projects · Being honest about a failure', 'Tình huống, nhiệm vụ, hành động, kết quả · Sáu câu chuyện từ Cò Trắng và đồ án của bạn · Kể thật về một lần thất bại'],
    ['fde-12-6-cv', 'CV and portfolio', 'CV và hồ sơ dự án', 'One line with a number · What to show and what to protect · The same CV for three ads', 'Một dòng có con số · Khoe gì và giữ kín gì · Một CV cho ba tin tuyển'],
    ['fde-12-7-khach-that', '🧪 Final project: one real small customer', '🧪 Dự án cuối: một khách thật, nhỏ', 'From the first visit to the handover · What you may and may not do with their data · A page of results they agree with', 'Từ lần gặp đầu tới bàn giao · Được làm gì và không được làm gì với dữ liệu của họ · Một trang kết quả mà họ đồng ý', LAB],
    ['fde-12-8-quiz', 'Final exam and mock interview', 'Thi cuối khoá và phỏng vấn thử', 'Questions from all chapters · A 45-minute mock interview with a rubric', 'Câu hỏi từ mọi chương · Buổi phỏng vấn thử 45 phút có thang điểm'],
  ]],
];

const li = (s) => s.split(' · ').map((x) => `<li>${esc(x)}</li>`).join('');
const baiKhung = (n) => ([slug, en, vi, yEn, yVi, type = 'LESSON']) => {
  const m = slug.match(/^fde-\d+-(\d+)-/)[1];
  const quiz = slug.endsWith('-quiz');
  const so = quiz ? '' : `${n}.${m} — `;
  return {
    title: `${so}${en}|||${so}${vi}`, slug, type, isFreePreview: true,
    description: `${yEn.split(' · ').join('; ')}.|||${yVi.split(' · ').join('; ')}.`,
    content: `
<div class="ml-en">
<span class="eyebrow">Chapter ${n} · Coming soon</span>
<h2>${esc(so + en)}</h2>
<p class="lead">This lesson is being written. The outline below is what it will teach, with the same customer, data that really runs, and work you can show.</p>
<h3>What this lesson will cover</h3>
<ul>${li(yEn)}</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương ${n} · Đang soạn</span>
<h2>${esc(so + vi)}</h2>
<p class="lead">Bài này đang được biên soạn. Dưới đây là những gì bài sẽ dạy, vẫn với khách này, dữ liệu chạy thật, và sản phẩm để bạn mang ra khoe được.</p>
<h3>Bài này sẽ dạy</h3>
<ul>${li(yVi)}</ul>
</div>
`,
  };
};
export const khungChuong = (tu = 3) => CHUONG.filter(([n]) => n >= tu).map(([n, en, vi, dEn, dVi, ds]) => ({
  title: `Chapter ${n} — ${en}|||Chương ${n} — ${vi}`,
  description: `${dEn}|||${dVi}`,
  lessons: ds.map(baiKhung(n)),
}));
