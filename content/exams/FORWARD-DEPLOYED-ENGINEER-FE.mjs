/**
 * Forward Deployed Engineer: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/FORWARD-DEPLOYED-ENGINEER-FE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "forward-deployed-engineer",
 "ten": [
  "Forward Deployed Engineer",
  "Forward Deployed Engineer"
 ],
 "ngon": "javascript",
 "may": [
  "Node 22, no packages",
  "Node 22, không cài gói"
 ],
 "duoi": ".cjs",
 "lenh": "node Q1.cjs",
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 12,
 "tenEn": "Final Exam: the whole Forward Deployed Engineer course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá Forward Deployed Engineer (50 câu)",
 "moTaEn": "This exam tests practical judgment across FDE discovery, problem scoping, safe read-only data work, and connecting to legacy business systems. It also covers building LLM workflows with structured outputs, privacy boundaries, human-in-the-loop approval desks, and model-independent guardrails. This exam tests practical Forward Deployed Engineer skills from Chapters 7 to 12: evaluating AI systems honestly, deploying and operating on customer machines, communicating with stakeholders, and handing over cleanly. It also covers prompt-injection defense, personal data handling, pricing, contracts, and client-facing interview scenarios.",
 "moTaVi": "Đề thi kiểm tra khả năng xử lý tình huống từ khảo sát khách hàng, chốt phạm vi, làm sạch dữ liệu chỉ đọc tới tích hợp các hệ thống nghiệp vụ cũ. Đề cũng đánh giá kỹ năng dựng luồng LLM có kiểm soát, giữ an toàn dữ liệu, màn hình duyệt có người giám sát và rào chắn độc lập với mô hình. Đề thi kiểm tra năng lực thực tế của kỹ sư FDE từ Chương 7 tới Chương 12: đo lường hệ thống AI trung thực, triển khai và vận hành trên máy khách, giao tiếp với các bên liên quan và bàn giao gọn gàng. Đề cũng kiểm tra phòng thủ tấn công qua phiếu, xử lý dữ liệu cá nhân, báo giá, hợp đồng và các tình huống phỏng vấn tại chỗ khách.",
 "cau": [
  {
   "ch": 0,
   "nguon": "fde-0-5-gap-khach",
   "en": "<p>A delivery company's legacy SQLite table <code>orders</code> stores <code>created_at</code> as <code>TEXT</code>, mixing ISO timestamps from a new app with <code>DD/MM/YYYY HH:MM</code> strings from an old app:</p><pre><code>('A01', '2026-11-02 14:45:00')\n('A02', '02/11/2026 16:08')\n('A03', '2026-11-28 09:10:00')\n('A04', '25/11/2026 11:00')</code></pre><p>An engineer runs <code>SELECT code, created_at FROM orders ORDER BY created_at DESC LIMIT 1;</code> to find the newest order. What happens?</p>",
   "vi": "<p>Bảng <code>orders</code> trong SQLite cũ của một công ty giao vận lưu cột <code>created_at</code> kiểu <code>TEXT</code>, trộn lẫn định dạng ISO của app mới với kiểu <code>DD/MM/YYYY HH:MM</code> của app cũ:</p><pre><code>('A01', '2026-11-02 14:45:00')\n('A02', '02/11/2026 16:08')\n('A03', '2026-11-28 09:10:00')\n('A04', '25/11/2026 11:00')</code></pre><p>Một kỹ sư chạy <code>SELECT code, created_at FROM orders ORDER BY created_at DESC LIMIT 1;</code> để tìm đơn mới nhất. Điều gì xảy ra?</p>",
   "pa": [
    [
     "It returns <code>A04</code> (<code>25/11/2026 11:00</code>) because SQLite sorts <code>TEXT</code> as characters and <code>'25'</code> &gt; <code>'20'</code>.",
     "Lệnh trả về <code>A04</code> (<code>25/11/2026 11:00</code>) vì SQLite xếp <code>TEXT</code> theo ký tự và <code>'25'</code> &gt; <code>'20'</code>."
    ],
    [
     "It returns <code>A03</code> (<code>2026-11-28 09:10:00</code>) because SQLite parses both formats before sorting.",
     "Lệnh trả về <code>A03</code> (<code>2026-11-28 09:10:00</code>) vì SQLite tự hiểu cả hai định dạng ngày trước khi xếp."
    ],
    [
     "It raises a type error on <code>A02</code> because the column mixes slash dates with ISO timestamps.",
     "Lệnh báo lỗi kiểu dữ liệu ở <code>A02</code> vì cột trộn ngày gạch chéo với định dạng ISO."
    ],
    [
     "It skips rows <code>A02</code> and <code>A04</code> as invalid dates and ranks only <code>A01</code> and <code>A03</code>.",
     "Lệnh bỏ qua hai dòng <code>A02</code> và <code>A04</code> rồi chỉ xếp hạng <code>A01</code> và <code>A03</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "SQLite does not auto-parse date strings in a <code>TEXT</code> column; <code>ORDER BY</code> compares characters left to right, so <code>'25/11/2026 11:00'</code> beats <code>'2026-11-28 09:10:00'</code> without raising any error. Expecting SQLite to parse mixed date strings automatically is a classic trap that produces silently wrong reports until you inspect and normalize formats.",
   "gtVi": "SQLite không tự hiểu ngày tháng trong cột <code>TEXT</code>; lệnh <code>ORDER BY</code> chỉ so từng ký tự từ trái sang phải nên <code>'25/11/2026 11:00'</code> đứng trước <code>'2026-11-28 09:10:00'</code> mà không hề báo lỗi. Tin rằng CSDL tự hiểu ngày là lỗi hay gặp, làm báo cáo sai âm thầm nếu bạn không soi và chuẩn hoá định dạng trước."
  },
  {
   "ch": 0,
   "nguon": "fde-0-4-tu-cham",
   "en": "<p>A third-year student scores herself on the 0–3 evidence scale (0: heard of it; 1: followed instructions; 2: built alone with proof; 3: others rely on it and it keeps working). She finished a guided SQL course but could not explain why an <code>INNER JOIN</code> dropped 12 rows on a test dataset. Separately, she built a daily low-stock alert script for her family's store that staff have depended on for two months. What are her honest scores?</p>",
   "vi": "<p>Một sinh viên năm ba tự chấm năng lực theo thang bằng chứng 0–3 (0: mới nghe; 1: làm theo hướng dẫn; 2: tự làm một mình có bằng chứng; 3: người khác đang dùng hằng ngày và chạy ổn). Bạn ấy đã học xong khoá SQL nhưng không giải thích được vì sao một câu <code>INNER JOIN</code> làm mất 12 dòng. Mặt khác, bạn ấy tự viết script báo hàng sắp hết cho cửa hàng nhà mình và nhân viên đã dùng đều hai tháng nay. Điểm trung thực là bao nhiêu?</p>",
   "pa": [
    [
     "SQL is 1 because she did not pass the independent missing-row check; the alert script is 3 because other people rely on it in daily use.",
     "SQL là 1 vì bạn ấy chưa giải thích được dòng bị mất; script cảnh báo là 3 vì người khác đang phụ thuộc vào nó hằng ngày."
    ],
    [
     "SQL is 2 because completing a full online course counts as proof; the script is 2 because it runs at a family store rather than a tech company.",
     "SQL là 2 vì hoàn thành trọn khoá học trực tuyến đã là bằng chứng; script chỉ là 2 vì chạy ở tiệm gia đình chứ không phải công ty công nghệ."
    ],
    [
     "SQL is 2 because she can write working joins from memory; the script is 3 because it has run on a daily schedule for two months.",
     "SQL là 2 vì bạn ấy tự viết được câu nối bảng chạy ra kết quả; script là 3 vì đã chạy đều theo lịch hằng ngày suốt hai tháng."
    ],
    [
     "SQL is 0 because dropping rows shows no skill; the script is 1 because small stores lack edge cases.",
     "SQL là 0 vì làm mất dòng là chưa biết dùng; script là 1 vì tiệm nhỏ ít ca biên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under the evidence rubric, completing guided coursework is Level 1 until you pass an independent check such as explaining why a join drops rows. Meanwhile, Level 3 measures whether real users depend on working software—not employer prestige—so the family store script earns a 3.",
   "gtVi": "Theo thang đo bằng chứng, học xong khoá có hướng dẫn mới là mức 1 cho tới khi bạn tự vượt qua bài kiểm độc lập như giải thích vì sao nối bảng mất dòng. Ngược lại, mức 3 tính bằng việc có người thật đang phụ thuộc vào chương trình chạy ổn định chứ không phụ thuộc vào danh tiếng công ty, nên script cho cửa hàng nhà đạt mức 3."
  },
  {
   "ch": 0,
   "nguon": "fde-0-1-vai-tro",
   "en": "<p>At a regional parcel company, six older depot phones freeze on the barcode scan screen, causing support agents to phone drivers manually and reply late to merchants. Product engineering says the app works on current phones, IT says the phones still power on, and Support says they only answer tickets. Why does this problem fit an FDE rather than a Consultant or Product SWE, and what must the FDE leave behind?</p>",
   "vi": "<p>Ở một công ty giao vận, sáu máy điện thoại cũ ở kho hay treo màn hình quét mã khiến nhân viên hỗ trợ phải gọi tay cho tài xế và trả lời khách chậm. Nhóm sản phẩm bảo app chạy tốt trên máy mới, IT bảo máy vẫn bật lên bình thường, còn hỗ trợ chỉ biết nghe điện thoại. Vì sao bài toán này thuộc về FDE thay vì chuyên gia tư vấn hay kỹ sư sản phẩm, và FDE phải để lại gì?</p>",
   "pa": [
    [
     "It spans devices, data, and ops gaps; unlike a Consultant leaving a report, an FDE owns the outcome and leaves working code, a runbook, and product feedback.",
     "Nó nằm ở kẽ hở giữa thiết bị, dữ liệu và vận hành; khác tư vấn chỉ giao báo cáo, FDE ôm kết quả và để lại mã chạy thật, sổ tay cùng phản hồi sản phẩm."
    ],
    [
     "It requires rewriting the core mobile scanner for every customer at once; the FDE acts as a Product SWE and leaves a generic platform feature with no customer playbook.",
     "Vấn đề đòi hỏi viết lại ứng dụng quét mã cho mọi khách hàng cùng lúc; FDE làm như kỹ sư sản phẩm và chỉ để lại tính năng dùng chung, không cần sổ tay riêng."
    ],
    [
     "It is primarily a hardware purchasing choice; the FDE acts like a Solutions Engineer, runs a live demo on newer phones for leadership, and exits as soon as the deal is signed.",
     "Vấn đề chủ yếu là chọn mua thiết bị mới; FDE làm như kỹ sư giải pháp trước bán hàng, chạy demo trên máy mới cho lãnh đạo xem rồi rút ngay khi ký hợp đồng."
    ],
    [
     "It is a routine helpdesk incident; the FDE acts as a Support Engineer, calls drivers for a week, and closes out once the queue clears.",
     "Đây chỉ là sự cố hỗ trợ thường ngày; FDE làm như kỹ sư hỗ trợ, phụ gọi tài xế một tuần rồi đóng dự án khi hết phiếu tồn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Cross-cutting problems that span field hardware, missing data, and support queues fall between specialized teams. Asking \"who do you answer to?\" and \"what do you leave behind?\" separates an FDE (accountable for the customer result; leaves working code, a runbook, and patterns for the product team) from a Consultant (leaves advice/reports) or Solutions Engineer (leaves a signed deal).",
   "gtVi": "Những trục trặc vắt qua thiết bị hiện trường, dữ liệu thiếu và quy trình hỗ trợ thường bị bỏ ngỏ giữa các phòng ban. Hai câu hỏi \"chịu trách nhiệm với ai\" và \"để lại thứ gì\" tách bạch FDE (gắn với kết quả tại chỗ khách; để lại mã chạy thật, sổ tay vận hành và bài học cho đội sản phẩm) với tư vấn (chỉ để lại báo cáo) hay kỹ sư giải pháp trước bán hàng (dừng ở hợp đồng)."
  },
  {
   "ch": 1,
   "nguon": "fde-1-1-truoc-khi-gap",
   "en": "<p>Before a one-week discovery at a clinic that asked for \"an AI voice bot to stop missed appointments,\" an FDE writes a hypothesis table with three columns: Guess, Wrong if, and How to check. Which entry is a genuine testable hypothesis rather than a wish?</p>",
   "vi": "<p>Trước tuần khảo sát tại một phòng khám vừa hỏi làm \"bot gọi điện AI để giảm bệnh nhân bỏ hẹn\", một FDE lập bảng giả thuyết gồm ba cột: Đoán, Sai nếu, và Kiểm bằng cách. Dòng nào là giả thuyết thật sự kiểm chứng được chứ không phải mong ước?</p>",
   "pa": [
    [
     "Guess: most no-shows forgot their slot. Wrong if: under half of 20 called patients say they forgot. Check: call 20 recent no-shows and log reasons.",
     "Đoán: đa số bỏ hẹn vì quên lịch. Sai nếu: dưới một nửa trong 20 người được gọi nói họ quên. Kiểm: gọi 20 người vừa vắng và ghi lý do."
    ],
    [
     "Guess: an AI voice bot will improve patient experience overall. Wrong if: patients leave negative reviews after launch. Check: ship a two-week pilot.",
     "Đoán: bot gọi điện AI sẽ cải thiện trải nghiệm bệnh nhân rõ rệt. Sai nếu: đánh giá sau khi chạy giảm sút. Kiểm: chạy thử hai tuần rồi xem."
    ],
    [
     "Guess: receptionists are overloaded. Wrong if: they look less busy some days. Check: ask the clinic director at kickoff.",
     "Đoán: lễ tân quá tải. Sai nếu: có vài hôm họ trông đỡ bận hơn. Kiểm: hỏi trực tiếp giám đốc phòng khám."
    ],
    [
     "Guess: our ML model can predict patient no-shows accurately. Wrong if: accuracy still needs more tuning later. Check: ask IT to email the full patient database today.",
     "Đoán: mô hình học máy sẽ đoán chính xác ai hay bỏ hẹn. Sai nếu: độ chính xác vẫn cần chỉnh thêm sau này. Kiểm: nhờ IT gửi toàn bộ CSDL bệnh nhân qua email."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A useful discovery hypothesis states a clear falsification condition (\"under half of 20 called no-shows\") and a cheap, concrete check before building anything. Testing \"AI improves experience\" after launch tests a solution too late, and requesting a full patient database by email violates basic data security.",
   "gtVi": "Giả thuyết khảo sát đúng nghĩa phải có điều kiện chứng minh mình sai thật rõ ràng (\"dưới một nửa trong 20 người\") và cách kiểm nhanh trước khi viết mã. Chờ dựng xong mới xem đánh giá là thử giải pháp quá muộn, còn bảo IT gửi cả CSDL bệnh nhân qua email thì vi phạm nguyên tắc an toàn dữ liệu."
  },
  {
   "ch": 1,
   "nguon": "fde-1-5-do-muc-hien-tai",
   "en": "<p>During baseline measurement on 1,296 support tickets (where 43% have <code>order_code IS NULL</code>), an FDE runs the following SQLite query and gets <code>81</code>:</p><pre><code>SELECT COUNT(*) AS repeat_tickets\nFROM tickets b\nWHERE b.order_code IS NOT NULL\n  AND EXISTS (\n    SELECT 1 FROM tickets a\n    WHERE a.order_code = b.order_code\n      AND a.id &lt; b.id\n      AND julianday(b.opened_at) - julianday(a.opened_at) &lt; 0.25\n  );</code></pre><p>What does <code>81</code> measure, and why must the baseline report state \"at least 81\"?</p>",
   "vi": "<p>Khi đo mức ban đầu trên 1.296 phiếu hỗ trợ (trong đó 43% dòng có <code>order_code IS NULL</code>), một FDE chạy câu truy vấn SQLite sau và thu được <code>81</code>:</p><pre><code>SELECT COUNT(*) AS repeat_tickets\nFROM tickets b\nWHERE b.order_code IS NOT NULL\n  AND EXISTS (\n    SELECT 1 FROM tickets a\n    WHERE a.order_code = b.order_code\n      AND a.id &lt; b.id\n      AND julianday(b.opened_at) - julianday(a.opened_at) &lt; 0.25\n  );</code></pre><p>Con số <code>81</code> đang đo điều gì, và vì sao báo cáo phải ghi \"ít nhất 81\"?</p>",
   "pa": [
    [
     "Follow-up tickets opened within 6 hours of an earlier ticket on the same order; the true count is higher because 43% of tickets lack an <code>order_code</code>.",
     "Số phiếu khách hỏi lại trong vòng 6 giờ sau một phiếu trước đó của cùng đơn; số thật cao hơn vì 43% phiếu không có <code>order_code</code>."
    ],
    [
     "Follow-up tickets opened within 6 hours on the same order; the true count is higher because <code>EXISTS</code> stops after the first match and ignores a third ticket.",
     "Số phiếu hỏi lại trong vòng 6 giờ trên cùng đơn; số thật cao hơn vì <code>EXISTS</code> dừng ngay sau lần khớp đầu và bỏ sót phiếu hỏi lần thứ ba."
    ],
    [
     "Tickets closed within 25 minutes of opening; the true count is higher because tickets still open at month-end have a <code>NULL</code> close timestamp.",
     "Số phiếu được đóng trong vòng 25 phút từ lúc mở; số thật cao hơn vì những phiếu chưa đóng cuối tháng đang để trống thời điểm đóng."
    ],
    [
     "Duplicate tickets created in the same minute; the true count is higher because <code>a.id &lt; b.id</code> drops pairs whenever both rows share an identical <code>opened_at</code>.",
     "Số phiếu bị tạo trùng trong cùng một phút; số thật cao hơn vì điều kiện <code>a.id &lt; b.id</code> bỏ mất các cặp phiếu có cùng mốc giờ <code>opened_at</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In SQLite, <code>julianday</code> returns days, so <code>0.25</code> equals 6 hours, and <code>a.id &lt; b.id</code> prevents matching a ticket with itself. Because <code>EXISTS</code> evaluates independently for each outer row <code>b</code>, a third follow-up ticket is still counted; the downward bias comes from excluding the 43% of rows where <code>order_code</code> is <code>NULL</code>.",
   "gtVi": "Trong SQLite, <code>julianday</code> tính theo đơn vị ngày nên <code>0.25</code> là 6 giờ, còn <code>a.id &lt; b.id</code> tránh tự khớp một phiếu với chính nó. Vì <code>EXISTS</code> chạy riêng cho từng dòng <code>b</code> ở vòng ngoài nên phiếu hỏi lần thứ ba vẫn được đếm bình thường; con số bị đếm thiếu là do phải loại 43% phiếu có <code>order_code</code> bị <code>NULL</code>."
  },
  {
   "ch": 1,
   "nguon": "fde-1-6-du-lieu-co-that-khong",
   "en": "<p>An engineer wants to measure what share of 340 \"where is my order\" tickets (121 with <code>order_code IS NULL</code>) had a fresh scan within 24 hours at the moment the customer asked:</p><pre><code>SELECT COUNT(*) AS total,\n       SUM(julianday(t.opened_at) - julianday(s.last_scan) &lt;= 1) AS fresh\nFROM late_tickets t\nINNER JOIN (\n  SELECT order_code, MAX(at) AS last_scan\n  FROM scan_events\n  GROUP BY order_code\n) s ON s.order_code = t.order_code;</code></pre><p>Which TWO flaws cause this query to overstate the real coverage rate? (Choose TWO)</p>",
   "vi": "<p>Một kỹ sư muốn đo tỷ lệ trong 340 phiếu \"đơn ở đâu\" (có 121 phiếu để trống <code>order_code</code>) đã có lượt quét mới trong vòng 24 giờ ngay tại lúc khách hỏi:</p><pre><code>SELECT COUNT(*) AS total,\n       SUM(julianday(t.opened_at) - julianday(s.last_scan) &lt;= 1) AS fresh\nFROM late_tickets t\nINNER JOIN (\n  SELECT order_code, MAX(at) AS last_scan\n  FROM scan_events\n  GROUP BY order_code\n) s ON s.order_code = t.order_code;</code></pre><p>HAI lỗi nào khiến câu truy vấn này thổi phồng độ phủ dữ liệu so với thực tế? (Chọn HAI)</p>",
   "pa": [
    [
     "<code>INNER JOIN</code> silently drops the 121 unlinked tickets and any orders with zero scans, shrinking the denominator <code>total</code>.",
     "<code>INNER JOIN</code> âm thầm loại bỏ 121 phiếu chưa có mã đơn và các đơn chưa có lượt quét nào, làm mẫu số <code>total</code> bị teo nhỏ."
    ],
    [
     "<code>MAX(at)</code> lacks an <code>at &lt;= t.opened_at</code> filter, so future scans after the ticket produce negative differences that pass <code>&lt;= 1</code>.",
     "<code>MAX(at)</code> không lọc <code>at &lt;= t.opened_at</code> nên lượt quét diễn ra sau khi khách hỏi cho hiệu âm và lọt qua điều kiện <code>&lt;= 1</code>."
    ],
    [
     "<code>julianday(...) &lt;= 1</code> measures a 1-hour window rather than 24 hours, which lets day-old scans pass as fresh.",
     "<code>julianday(...) &lt;= 1</code> chỉ kiểm tra khung 1 giờ thay vì 24 giờ nên cho phép nhiều lượt quét cũ lọt vào nhóm còn mới."
    ],
    [
     "<code>GROUP BY order_code</code> duplicates rows whenever one order has several scans, inflating <code>fresh</code> faster than <code>total</code>.",
     "<code>GROUP BY order_code</code> nhân bản số dòng mỗi khi một đơn có nhiều lượt quét, làm <code>fresh</code> tăng nhanh hơn <code>total</code>."
    ],
    [
     "SQLite's <code>SUM</code> treats <code>NULL</code> comparisons as <code>1</code>, counting missing timestamps as valid fresh scans.",
     "Hàm <code>SUM</code> của SQLite coi phép so sánh ra <code>NULL</code> là <code>1</code> nên đếm luôn các mốc thời gian bị trống thành lượt quét mới."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Using <code>INNER JOIN</code> drops all tickets without a matching scan, inflating the percentage by shrinking <code>total</code> (it must be a <code>LEFT JOIN</code>). In addition, taking the overall <code>MAX(at)</code> leaks scans recorded after <code>opened_at</code>: <code>opened_at - last_scan</code> becomes negative, which satisfies <code>&lt;= 1</code>. Note that <code>GROUP BY order_code</code> produces at most one row per order, so it does not duplicate rows.",
   "gtVi": "Dùng <code>INNER JOIN</code> làm rớt toàn bộ phiếu thiếu mã đơn hoặc đơn chưa có lượt quét, khiến mẫu số <code>total</code> nhỏ lại và kéo tỷ lệ lên giả tạo (phải dùng <code>LEFT JOIN</code>). Ngoài ra, lấy <code>MAX(at)</code> trên toàn bảng đã để lọt lượt quét xảy ra sau <code>opened_at</code>: hiệu <code>opened_at - last_scan</code> ra số âm nên thoả mãn luôn điều kiện <code>&lt;= 1</code>. Còn <code>GROUP BY order_code</code> chỉ trả về tối đa một dòng mỗi đơn nên không gây nhân bản dòng."
  },
  {
   "ch": 2,
   "nguon": "fde-2-2-chon-cong-cu",
   "en": "<p>An FDE writes a keyword classifier on accent-stripped Vietnamese support messages (evaluated top to bottom, first match wins):</p><pre><code>const RULES = [\n  ['CANCEL_RETURN', /huy|hoan/],\n  ['COD', /cod|tien|thu ho/],\n  ['WHERE_ORDER', /o kho|chua giao|tre/]\n];\nfunction classify(text) {\n  for (const [label, re] of RULES) {\n    if (re.test(text)) return label;\n  }\n  return 'OTHER';\n}\n// 1: \"COD money not in bank account yet\"\nconsole.log(classify('tien cod chua ve tai khoan'));\n// 2: \"is anyone there?\"\nconsole.log(classify('co ai o do khong vay'));</code></pre><p>What does this code print, and what happens if you wrap each pattern with word boundaries <code>\\b(...)\\b</code>?</p>",
   "vi": "<p>Một FDE viết bộ phân loại bằng từ khoá trên lời nhắn tiếng Việt đã bỏ dấu (duyệt từ trên xuống, khớp luật nào trước thì trả về luôn):</p><pre><code>const RULES = [\n  ['CANCEL_RETURN', /huy|hoan/],\n  ['COD', /cod|tien|thu ho/],\n  ['WHERE_ORDER', /o kho|chua giao|tre/]\n];\nfunction classify(text) {\n  for (const [label, re] of RULES) {\n    if (re.test(text)) return label;\n  }\n  return 'OTHER';\n}\nconsole.log(classify('tien cod chua ve tai khoan'));\nconsole.log(classify('co ai o do khong vay'));</code></pre><p>Đoạn mã in ra gì, và chuyện gì xảy ra nếu bạn bọc mỗi mẫu bằng ranh giới từ <code>\\b(...)\\b</code>?</p>",
   "pa": [
    [
     "<code>CANCEL_RETURN</code> and <code>WHERE_ORDER</code>; adding <code>\\b</code> fixes #1 to <code>COD</code> and turns #2 into <code>OTHER</code>.",
     "<code>CANCEL_RETURN</code> và <code>WHERE_ORDER</code>; thêm <code>\\b</code> sửa câu 1 về <code>COD</code> và đưa câu 2 sang <code>OTHER</code>."
    ],
    [
     "<code>COD</code> and <code>OTHER</code>; adding <code>\\b</code> keeps both outputs identical while speeding up matching.",
     "<code>COD</code> và <code>OTHER</code>; thêm <code>\\b</code> giữ nguyên kết quả nhưng giúp khớp mẫu nhanh hơn."
    ],
    [
     "<code>CANCEL_RETURN</code> and <code>OTHER</code>; adding <code>\\b</code> fixes #1 to <code>COD</code> and leaves #2 as <code>OTHER</code>.",
     "<code>CANCEL_RETURN</code> và <code>OTHER</code>; thêm <code>\\b</code> sửa câu 1 về <code>COD</code>, câu 2 giữ nguyên <code>OTHER</code>."
    ],
    [
     "<code>COD</code> and <code>WHERE_ORDER</code>; adding <code>\\b</code> breaks #1 into <code>OTHER</code> because <code>tien cod</code> has a space.",
     "<code>COD</code> và <code>WHERE_ORDER</code>; thêm <code>\\b</code> làm câu 1 rơi sang <code>OTHER</code> vì <code>tien cod</code> có dấu cách."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without word boundaries, <code>hoan</code> matches inside <code>khoan</code> (and <code>CANCEL_RETURN</code> runs before <code>COD</code>), while <code>o kho</code> accidentally matches across <code>do khong</code>. Wrapping patterns in <code>\\b(...)\\b</code> stops both substring matches, fixing the COD message and revealing that the second match was a lucky false hit that belongs in <code>OTHER</code> (or goes to an LLM).",
   "gtVi": "Khi thiếu ranh giới từ, <code>hoan</code> khớp nhầm bên trong chữ <code>khoan</code> (lại đứng trước luật <code>COD</code>), còn <code>o kho</code> vô tình khớp vắt ngang chữ <code>do khong</code>. Bọc <code>\\b(...)\\b</code> chặn cả hai lần khớp chuỗi con đó: câu đầu về đúng <code>COD</code>, đồng thời lộ ra câu thứ hai trước giờ chỉ trúng ăn may và nay về <code>OTHER</code> (để chuyển sang mô hình xử lý)."
  },
  {
   "ch": 2,
   "nguon": "fde-2-6-noi-chuyen-kho",
   "en": "<p>Discovery reveals that a customer's database can only answer 48% of order inquiries—far below the 90% the operations director assumed. Before Monday's all-hands meeting with the director, support lead, and IT lead, a teammate drafts an update saying: \"Discovery looks very promising overall, with a few minor data gaps to tidy up before launch.\" What is wrong with this approach, and how should you deliver the news?</p>",
   "vi": "<p>Khảo sát cho thấy CSDL của khách chỉ trả lời được 48% phiếu hỏi đơn—thấp hơn nhiều so với mức 90% mà giám đốc vận hành vẫn nghĩ. Trước cuộc họp đông đủ sáng thứ Hai cùng giám đốc, trưởng nhóm hỗ trợ và trưởng IT, đồng nghiệp nháp câu cập nhật: \"Khảo sát nhìn chung rất khả quan, chỉ còn vài chỗ hổng dữ liệu nhỏ cần dọn trước khi chạy.\" Cách làm này sai ở đâu và nên nói thế nào?</p>",
   "pa": [
    [
     "Soft wording blindsides leadership later; tell the director privately first with the exact 48%, its impact, and next options in one breath.",
     "Bọc tin xấu làm lãnh đạo bất ngờ về sau; gặp riêng giám đốc trước, nói gọn đúng số 48%, ý nghĩa và lựa chọn bước tiếp theo."
    ],
    [
     "A private briefing looks secretive; present the 48% figure for the first time in Monday's group meeting so everyone hears it together.",
     "Gặp riêng dễ gây cảm giác giấu giếm; hãy báo số 48% lần đầu ngay trong cuộc họp chung thứ Hai để các bên nghe cùng lúc."
    ],
    [
     "The soft summary is fine for Week 1 as long as you add stronger LLM prompting during the build to cover the missing orders.",
     "Tóm tắt mềm mỏng trong tuần đầu vẫn ổn, miễn là lúc làm bạn chỉnh thêm lời hỏi cho mô hình để bù cho phần đơn thiếu dữ liệu."
    ],
    [
     "Send only the raw 48% numbers first without options so the director can absorb the bad news before discussing next steps next week.",
     "Chỉ gửi bảng số 48% thô trước, khoan nêu phương án để giám đốc có thời gian tiếp nhận tin xấu rồi tuần sau mới bàn tiếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Wrapping bad news in cotton wool protects the messenger today and causes a painful shock two months later. Good FDE practice is to tell the decision-maker privately first—never surprising them in front of their team—using the three-part sequence: exact finding (48%), business meaning, and concrete next step together so they are not left sitting with fear.",
   "gtVi": "Bọc tin xấu bằng lời dễ nghe chỉ giúp bạn đỡ ngại hôm nay nhưng khiến khách sốc nặng hai tháng sau khi kết quả không đạt. Cách làm đúng là nói riêng với người ra quyết định trước—tránh làm họ mất mặt giữa cuộc họp chung—và đi đủ ba ý trong một mạch: sự thật đúng con số (48%), ý nghĩa với công việc, và bước tiếp theo để họ không bị bỏ lửng với nỗi lo."
  },
  {
   "ch": 2,
   "nguon": "fde-2-7-lab-chot-pham-vi",
   "en": "<p>A five-doctor specialty clinic cancels its plan for an AI no-show predictor after discovery shows most missed visits happen because patients cannot reach a busy phone line to cancel. Instead, the clinic prepares an evening SMS: \"Reminder: Oncology checkup tomorrow at 09:00. Reply 1 to keep, 2 to cancel.\" Any slot with no reply by 21:00 is automatically released to walk-ins. Which two flaws must be fixed before testing?</p>",
   "vi": "<p>Một phòng khám đa chuyên khoa bỏ kế hoạch dùng AI đoán người bỏ hẹn sau khi khảo sát thấy phần lớn bệnh nhân gọi huỷ nhưng máy bận. Thay vào đó, phòng khám định gửi tin nhắn tối hôm trước: \"Nhắc lịch khám Ung bướu ngày mai lúc 09:00. Nhắn 1 giữ lịch, 2 để huỷ.\" Ai không trả lời trước 21:00 sẽ bị tự động huỷ chỗ để nhường khách vãng lai. Hai lỗi nào phải sửa trước khi chạy thử?</p>",
   "pa": [
    [
     "Drop the specialty so lock screens do not leak health conditions, and keep bookings by default on no reply.",
     "Bỏ tên chuyên khoa để màn hình khoá khỏi lộ bệnh tình, và giữ nguyên lịch làm mặc định khi khách không nhắn lại."
    ],
    [
     "Let patients reply in free text parsed by an LLM, and push the auto-cancel cutoff to 07:00 the next morning.",
     "Cho bệnh nhân nhắn tự do rồi dùng LLM phân loại, đồng thời dời giờ tự động huỷ sang 07:00 sáng hôm sau."
    ],
    [
     "Name the doctor instead of the clinic for clarity, and auto-cancel non-replies only for first-time patients.",
     "Ghi tên bác sĩ thay vì tên phòng khám cho rõ, và chỉ tự động huỷ khi không nhắn lại với khách khám lần đầu."
    ],
    [
     "Send the SMS three days early so everyone reads it, and require confirmations through a mobile app login.",
     "Gửi tin nhắn sớm ba ngày để ai cũng kịp đọc, và bắt bệnh nhân đăng nhập ứng dụng di động để xác nhận."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Lock-screen SMS previews are visible to bystanders, so naming a sensitive specialty like oncology leaks private medical details—send only the clinic name and appointment time. Equally critical, safe-failure design requires keeping the slot on silence; auto-cancelling non-replies would wrongly drop real patients who simply missed the message.",
   "gtVi": "Tin nhắn hiện ngay trên màn hình khoá nên ghi tên chuyên khoa nhạy cảm như Ung bướu sẽ làm lộ tình trạng bệnh—chỉ nên ghi tên phòng khám và giờ hẹn. Ngoài ra, nguyên tắc hỏng-an-toàn bắt buộc phải giữ lịch khi không có phản hồi; tự động huỷ sẽ vô tình bỏ mất những bệnh nhân thật sự tới khám nhưng quên nhắn lại."
  },
  {
   "ch": 3,
   "nguon": "fde-3-1-vao-csdl-an-toan",
   "en": "<p>At 07:30, while a logistics company's production PostgreSQL database is printing daily delivery sheets, a runaway read-only analytical query from role <code>fde_ro</code> spikes CPU to 100%. The IT admin immediately runs <code>ALTER ROLE fde_ro NOLOGIN;</code>, yet CPU stays at 100% and the query keeps running. Why did that happen, and what second command is needed?</p>",
   "vi": "<p>Lúc 07:30, khi CSDL PostgreSQL đang chạy thật của công ty giao vận chuẩn bị in danh sách giao hàng, một câu truy vấn phân tích bị lỗi từ tài khoản chỉ đọc <code>fde_ro</code> kéo CPU lên 100%. Quản trị IT lập tức chạy <code>ALTER ROLE fde_ro NOLOGIN;</code> nhưng CPU vẫn đứng 100% và câu lệnh kia vẫn chạy. Vì sao, và cần thêm lệnh nào?</p>",
   "pa": [
    [
     "<code>NOLOGIN</code> only blocks new logins; IT must also stop active sessions using <code>pg_terminate_backend(pid)</code> for <code>fde_ro</code>.",
     "<code>NOLOGIN</code> chỉ chặn đăng nhập mới; IT phải ngắt thêm phiên đang chạy bằng <code>pg_terminate_backend(pid)</code> của <code>fde_ro</code>."
    ],
    [
     "<code>ALTER ROLE</code> waits for a service restart; IT must run <code>pg_ctl restart</code> right away.",
     "<code>ALTER ROLE</code> chờ khởi động lại dịch vụ; IT cần chạy <code>pg_ctl restart</code> ngay."
    ],
    [
     "Read-only roles ignore <code>NOLOGIN</code> while holding a <code>SELECT</code> lock; IT must run <code>REVOKE SELECT ON ALL TABLES FROM fde_ro</code> first.",
     "Tài khoản chỉ đọc bỏ qua <code>NOLOGIN</code> khi đang giữ phiên <code>SELECT</code>; IT phải chạy <code>REVOKE SELECT ON ALL TABLES FROM fde_ro</code> trước."
    ],
    [
     "<code>NOLOGIN</code> only stops external TCP connections; IT must also edit <code>pg_hba.conf</code> to reject local sockets before the query terminates.",
     "<code>NOLOGIN</code> chỉ chặn kết nối TCP từ bên ngoài; IT cần sửa thêm <code>pg_hba.conf</code> để từ chối kết nối cục bộ thì lệnh mới dừng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A database kill switch needs two steps: <code>ALTER ROLE ... NOLOGIN</code> prevents the app from reconnecting, and <code>SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'fde_ro'</code> kills the already-running session. Running <code>REVOKE SELECT</code> also does not interrupt an in-flight query, and restarting PostgreSQL during peak printing hours would take down the whole company.",
   "gtVi": "Nút ngắt khẩn cấp trên CSDL luôn cần đủ hai bước: <code>ALTER ROLE ... NOLOGIN</code> chặn mở kết nối mới, còn <code>pg_terminate_backend(pid)</code> lọc theo <code>usename = 'fde_ro'</code> mới chấm dứt phiên đang chạy dở. Chạy <code>REVOKE SELECT</code> cũng không cắt được câu truy vấn đang chạy, còn khởi động lại PostgreSQL lúc 07:30 sẽ làm sập luôn toàn bộ việc in đơn của công ty."
  },
  {
   "ch": 3,
   "nguon": "fde-3-4-lam-sach",
   "en": "<p>To clean a customer's messy <code>cod_amount</code> column (which mixes values like <code>'350.000đ'</code> and <code>'190000'</code>), an engineer writes:</p><pre><code>function parseVnd(raw) {\n  const cleaned = String(raw || '0').replace(/\\D/g, '');\n  return Number(cleaned);\n}\nconsole.log(parseVnd('350.000đ'), parseVnd('19000.50'), parseVnd('-5000'));</code></pre><p>What does this code print, and how should the cleaning layer handle unexpected formats?</p>",
   "vi": "<p>Để làm sạch cột <code>cod_amount</code> lộn xộn của khách (trộn các giá trị như <code>'350.000đ'</code> và <code>'190000'</code>), một kỹ sư viết hàm:</p><pre><code>function parseVnd(raw) {\n  const cleaned = String(raw || '0').replace(/\\D/g, '');\n  return Number(cleaned);\n}\nconsole.log(parseVnd('350.000đ'), parseVnd('19000.50'), parseVnd('-5000'));</code></pre><p>Đoạn mã in ra gì, và lớp làm sạch nên xử lý các chuỗi khác định dạng thế nào?</p>",
   "pa": [
    [
     "It prints <code>350000 1900050 5000</code>; validate raw strings with a strict format regex first and throw on unknown formats.",
     "In ra <code>350000 1900050 5000</code>; khớp regex định dạng hợp lệ trước rồi mới lọc số, và báo lỗi ngay khi gặp chuỗi lạ."
    ],
    [
     "It prints <code>350000 19000.5 -5000</code>; keep the function as written because <code>Number()</code> preserves decimal points and minus signs automatically.",
     "In ra <code>350000 19000.5 -5000</code>; cứ giữ nguyên hàm này vì <code>Number()</code> tự động bảo toàn dấu chấm thập phân và dấu trừ."
    ],
    [
     "It prints <code>350000 1900050 5000</code>; clamp any result over 2,000,000 down by dividing by 100 so decimal inputs self-correct silently.",
     "In ra <code>350000 1900050 5000</code>; chỉ cần tự chia 100 mọi kết quả trên 2.000.000 để các dòng có phần thập phân tự sửa êm."
    ],
    [
     "It prints <code>350000 NaN NaN</code>; wrap <code>Number(cleaned)</code> in a fallback returning <code>0</code> so the morning batch finishes without stopping.",
     "In ra <code>350000 NaN NaN</code>; nên bọc <code>Number(cleaned)</code> để trả về <code>0</code> khi gặp lỗi giúp tác vụ sáng chạy hết không bị dừng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>/\\D/g</code> strips every non-digit character—including decimal dots and minus signs—silently turning <code>'19000.50'</code> into <code>1900050</code> (100x too large) and <code>'-5000'</code> into positive <code>5000</code>. Auto-dividing large numbers would corrupt genuine high-value parcels, so the cleaning layer must validate exact allowed shapes first and fail loudly on unexpected formats.",
   "gtVi": "<code>/\\D/g</code> xoá mọi ký tự không phải chữ số—kể cả dấu chấm thập phân và dấu trừ—nên biến âm thầm <code>'19000.50'</code> thành <code>1900050</code> (gấp 100 lần) và <code>'-5000'</code> thành dương <code>5000</code>. Tự ý chia 100 các số lớn sẽ làm hỏng cả đơn hàng giá trị cao thật, nên lớp làm sạch phải kiểm tra đúng định dạng cho phép trước và dừng báo lỗi khi gặp dạng lạ."
  },
  {
   "ch": 3,
   "nguon": "fde-3-5-doi-chieu",
   "en": "<p>An FDE writes a line-by-line COD reconciliation function that must satisfy the accounting identity <code>sheetTotal - systemTotal === sum(diffs)</code>:</p><pre><code>function reconcile(sysMap, sheetRows) {\n  const seen = new Set();\n  const items = [];\n  for (const row of sheetRows) {\n    if (seen.has(row.code)) {\n      items.push({ bucket: 'duplicate', diff: row.amount - sysMap[row.code] });\n    } else {\n      seen.add(row.code);\n      const sysAmt = sysMap[row.code] ?? 0;\n      items.push({ bucket: row.amount === sysAmt ? 'match' : 'mismatch', diff: row.amount - sysAmt });\n    }\n  }\n  return items.reduce((sum, x) =&gt; sum + x.diff, 0);\n}</code></pre><p>For <code>sysMap = { CT100001: 500000 }</code> and two duplicate sheet rows of <code>500000</code> each (true difference <code>+500000</code>), the function returns <code>0</code>. Why, and how do you fix it?</p>",
   "vi": "<p>Một FDE viết hàm đối chiếu tiền thu hộ từng dòng phải giữ đúng hằng đẳng thức <code>tongSo - tongHeThong === sum(diffs)</code>:</p><pre><code>function reconcile(sysMap, sheetRows) {\n  const seen = new Set();\n  const items = [];\n  for (const row of sheetRows) {\n    if (seen.has(row.code)) {\n      items.push({ bucket: 'duplicate', diff: row.amount - sysMap[row.code] });\n    } else {\n      seen.add(row.code);\n      const sysAmt = sysMap[row.code] ?? 0;\n      items.push({ bucket: row.amount === sysAmt ? 'match' : 'mismatch', diff: row.amount - sysAmt });\n    }\n  }\n  return items.reduce((sum, x) =&gt; sum + x.diff, 0);\n}</code></pre><p>Với <code>sysMap = { CT100001: 500000 }</code> và hai dòng trùng trên sổ đều ghi <code>500000</code> (lệch thật <code>+500000</code>), hàm lại trả về <code>0</code>. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "Duplicates subtract <code>sysMap[row.code]</code> twice; set the system side to <code>0</code> on duplicates so <code>diff</code> equals <code>row.amount</code>.",
     "Nhánh trùng đã trừ <code>sysMap[row.code]</code> hai lần; đặt phần hệ thống bằng <code>0</code> ở dòng trùng để <code>diff</code> bằng <code>row.amount</code>."
    ],
    [
     "Populate <code>seen</code> before the loop and check <code>seen.has(row.code)</code> after adding every code.",
     "Nạp hết mã vào <code>seen</code> trước vòng lặp rồi mới kiểm <code>seen.has(row.code)</code> để gom dòng trùng."
    ],
    [
     "Skip pushing anything into <code>items</code> on duplicate rows so repeated entries are ignored in the sum.",
     "Bỏ qua không thêm phần tử vào <code>items</code> ở dòng trùng để loại dòng lặp trước khi cộng tổng."
    ],
    [
     "Replace <code>?? 0</code> with <code>|| 0</code> and subtract <code>row.amount</code> from <code>sysAmt</code> in both branches.",
     "Đổi <code>?? 0</code> thành <code>|| 0</code> và đảo phép trừ sang <code>sysAmt - row.amount</code> ở cả hai nhánh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The system only holds <code>500000</code> once, so subtracting <code>sysMap[row.code]</code> on both rows counts the system amount twice and cancels out the extra <code>500000</code> on the sheet. Setting the system side to <code>0</code> for duplicates makes the second row contribute <code>+500000</code>, while skipping the row altogether would still leave the sum at <code>0</code> and break the self-checking identity.",
   "gtVi": "Hệ thống chỉ có đúng một khoản <code>500000</code>, nên trừ <code>sysMap[row.code]</code> ở cả hai dòng sẽ tính trùng phần hệ thống và triệt tiêu khoản dư <code>500000</code> trên sổ. Đặt phía hệ thống bằng <code>0</code> cho dòng nhập đúp giúp dòng thứ hai đóng góp đúng <code>+500000</code>, còn bỏ qua không ghi vào <code>items</code> vẫn ra tổng <code>0</code> và làm hỏng phép tự kiểm."
  },
  {
   "ch": 3,
   "nguon": "fde-3-7-lab-du-lieu-sach",
   "en": "<p>You design a clean read-only helper <code>lookupOrder(code, atTime)</code> that queries the latest scan with <code>WHERE order_code = ? AND at &lt;= ? ORDER BY at DESC LIMIT 1</code> and returns only depot, promised date, and last scan status. A teammate suggests removing <code>AND at &lt;= ?</code> to simplify testing and adding <code>receiver_phone</code> plus a <code>listCustomerOrders(phone)</code> helper so future features are ready. Why should you refuse both?</p>",
   "vi": "<p>Bạn thiết kế hàm chỉ đọc <code>lookupOrder(code, atTime)</code> lấy lượt quét mới nhất bằng <code>WHERE order_code = ? AND at &lt;= ? ORDER BY at DESC LIMIT 1</code> và chỉ trả về kho, ngày hẹn cùng lượt quét cuối. Đồng nghiệp đề xuất bỏ <code>AND at &lt;= ?</code> cho gọn, đồng thời trả thêm <code>receiver_phone</code> và viết sẵn <code>listCustomerOrders(phone)</code> để sau này khỏi sửa. Vì sao nên từ chối cả hai?</p>",
   "pa": [
    [
     "Dropping <code>at &lt;= ?</code> leaks future scans into replays, and extra personal fields or bulk lookups widen exposure once an AI calls it.",
     "Bỏ <code>at &lt;= ?</code> làm lọt lượt quét tương lai khi kiểm thử phiếu cũ, còn trả thừa số điện thoại hay tra hàng loạt mở rộng rủi ro khi AI gọi."
    ],
    [
     "Dropping <code>at &lt;= ?</code> forces SQLite into write mode on read-only connections, and returning more than three columns breaks parameterized <code>?</code> binding.",
     "Bỏ <code>at &lt;= ?</code> khiến SQLite chuyển sang chế độ ghi trên kết nối chỉ đọc, còn trả về nhiều hơn ba cột làm hỏng cơ chế gán tham số <code>?</code>."
    ],
    [
     "Keeping <code>at &lt;= ?</code> is only required for PostgreSQL timestamps, while <code>listCustomerOrders(phone)</code> should be kept so support agents can export all orders at once.",
     "Điều kiện <code>at &lt;= ?</code> chỉ cần thiết cho mốc giờ trong PostgreSQL, còn hàm <code>listCustomerOrders(phone)</code> nên giữ lại để nhân viên xuất nhanh toàn bộ đơn cùng lúc."
    ],
    [
     "Removing <code>at &lt;= ?</code> causes SQL syntax errors when combined with <code>LIMIT 1</code>, and adding <code>receiver_phone</code> slows single-row primary-key lookups significantly.",
     "Xoá <code>at &lt;= ?</code> sẽ gây lỗi cú pháp SQL khi đi kèm <code>LIMIT 1</code>, còn lấy thêm cột <code>receiver_phone</code> làm chậm đáng kể truy vấn tìm theo khoá chính."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Point-in-time filtering (<code>at &lt;= ?</code>) ensures historical evaluations see only facts available when the customer asked. Meanwhile, a \"too helpful\" data helper that exposes receiver phones or bulk customer listings becomes an immediate exfiltration path once wired to an LLM agent, so data minimization belongs in the helper from Day 1.",
   "gtVi": "Lọc đúng mốc thời điểm (<code>at &lt;= ?</code>) bảo đảm khi kiểm thử lại phiếu cũ, chương trình chỉ thấy sự thật đã có lúc khách hỏi. Còn một hàm \"quá nhiệt tình\" trả thừa số người nhận hay cho phép kéo hàng loạt đơn sẽ lập tức thành lỗ hổng rò rỉ dữ liệu khi nối vào trợ lý LLM, nên phải giới hạn ngay từ lớp dữ liệu."
  },
  {
   "ch": 4,
   "nguon": "fde-4-3-webhook",
   "en": "<p>To pull events outbound through a customer firewall without losing out-of-order arrivals, a poller keeps a set of processed IDs and requests <code>GET /events?after=&lt;cursor&gt;</code> using:</p><pre><code>function nextCursor(doneIds, lookback = 3) {\n  const maxId = doneIds.length ? Math.max(...doneIds) : 0;\n  return Math.max(maxId - lookback, 0);\n}</code></pre><p>Currently <code>doneIds = [1, 2, 4, 5, 6, 7]</code>. Event <code>3</code> finally appears late in the source API. What happens on the next regular poll, and how is this gap closed?</p>",
   "vi": "<p>Để kéo sự kiện từ trong tường lửa khách ra ngoài mà không sót tin tới lộn thứ tự, chương trình lưu tập các mã đã xử lý và gọi <code>GET /events?after=&lt;cursor&gt;</code> theo hàm:</p><pre><code>function nextCursor(doneIds, lookback = 3) {\n  const maxId = doneIds.length ? Math.max(...doneIds) : 0;\n  return Math.max(maxId - lookback, 0);\n}</code></pre><p>Hiện <code>doneIds = [1, 2, 4, 5, 6, 7]</code>. Sự kiện <code>3</code> tới trễ mới xuất hiện ở API nguồn. Chuyện gì xảy ra ở lượt gọi định kỳ tiếp theo, và xử lý lỗ hổng này thế nào?</p>",
   "pa": [
    [
     "It returns <code>4</code>, missing event <code>3</code>; run a nightly full sweep from <code>after=0</code> skipping IDs in <code>doneIds</code>.",
     "Hàm trả <code>4</code> nên sót sự kiện <code>3</code>; cần thêm lượt quét toàn bộ ban đêm từ <code>after=0</code>, bỏ qua mã có trong <code>doneIds</code>."
    ],
    [
     "It returns <code>3</code>, fetching event <code>3</code> on the next poll and sorting it before saving <code>doneIds</code>.",
     "Hàm trả <code>3</code> nên kéo được sự kiện <code>3</code> ở lượt sau rồi sắp xếp trước khi lưu <code>doneIds</code>."
    ],
    [
     "It returns <code>4</code>, missing event <code>3</code>; lower <code>lookback</code> to <code>1</code> to track late events tightly.",
     "Hàm trả <code>4</code> nên sót sự kiện <code>3</code>; giảm <code>lookback</code> xuống <code>1</code> để bám sát tin tới trễ."
    ],
    [
     "It returns <code>2</code> because <code>doneIds</code> has 6 items with <code>3</code> absent, so event <code>3</code> is fetched anyway.",
     "Hàm trả <code>2</code> vì mảng có 6 phần tử khuyết số <code>3</code>, nên sự kiện <code>3</code> vẫn được kéo tự động."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Math.max(7 - 3, 0)</code> evaluates to <code>4</code>, so <code>?after=4</code> only returns IDs greater than 4 and misses event <code>3</code> (delayed by more than <code>lookback</code> IDs). Reducing <code>lookback</code> to 1 would worsen the gap (<code>after=6</code>); pairing short-window polling with a nightly full sweep from <code>after=0</code> deduplicated against <code>doneIds</code> catches unusually late arrivals.",
   "gtVi": "<code>Math.max(7 - 3, 0)</code> ra <code>4</code>, nên yêu cầu <code>?after=4</code> chỉ lấy các mã lớn hơn 4 và bỏ sót sự kiện <code>3</code> (bị trễ quá cửa sổ <code>lookback</code>). Giảm <code>lookback</code> xuống 1 chỉ làm hẹp cửa sổ hơn (<code>after=6</code>); cách khắc phục đúng là kết hợp kéo định kỳ với một lượt quét lại toàn bộ ban đêm từ <code>after=0</code> và lọc trùng bằng <code>doneIds</code>."
  },
  {
   "ch": 4,
   "nguon": "fde-4-4-hang-doi",
   "en": "<p>A single-worker SQLite queue pushes 120 daily COD receipts (max 6 tries per job) to a legacy accounting API. Mid-morning, the API key expires and the server starts returning an authentication error (<code>401</code> / <code>bad key</code>) after the worker claims job #18 and increments its <code>attempts</code> counter. How should the worker handle job #18 and the rest of the batch?</p>",
   "vi": "<p>Một hàng đợi SQLite chạy một worker đẩy 120 phiếu thu hộ mỗi ngày (tối đa 6 lần thử mỗi việc) sang API kế toán cũ. Giữa buổi sáng, khoá API hết hạn nên máy chủ trả lỗi xác thực (<code>401</code> / <code>bad key</code>) ngay sau khi worker nhận việc số 18 và tăng biến <code>attempts</code> lên 1. Worker nên xử lý việc số 18 và phần còn lại của lô thế nào?</p>",
   "pa": [
    [
     "Return job #18 to <code>waiting</code>, decrement <code>attempts</code> back by 1, and halt the whole batch immediately to alert IT.",
     "Đưa việc số 18 về lại <code>waiting</code>, trừ lại <code>attempts</code> đi 1, rồi dừng ngay toàn bộ lượt chạy để báo IT thay khoá."
    ],
    [
     "Move job #18 straight to <code>dead_letter</code> so it cannot block the queue, then continue trying the remaining 102 jobs.",
     "Chuyển thẳng việc số 18 sang <code>dead_letter</code> để khỏi nghẽn hàng đợi, sau đó tiếp tục đẩy nốt 102 việc còn lại."
    ],
    [
     "Keep the incremented <code>attempts</code> count and retry job #18 up to 6 times with exponential backoff before alerting IT.",
     "Giữ nguyên số lần thử <code>attempts</code> vừa tăng và thử lại việc số 18 đủ 6 lần theo thời gian nghỉ tăng dần trước khi báo IT."
    ],
    [
     "Mark job #18 as <code>done</code> with an auth-warning note so evening reconciliation can discover and resend all missing receipts.",
     "Đánh dấu việc số 18 là <code>done</code> kèm ghi chú lỗi khoá để bước đối chiếu cuối ngày phát hiện rồi tự gửi lại các phiếu thiếu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An expired API key is a system-wide failure, not a flaw in job #18. Moving it to <code>dead_letter</code> and continuing would poison all remaining valid receipts, and keeping the incremented count unfairly burns its retry budget; reverting the job, refunding the attempt, and stopping the batch protects the queue until IT rotates the key.",
   "gtVi": "Khoá API hết hạn là sự cố chung của cả hệ thống chứ không phải lỗi dữ liệu của phiếu số 18. Đẩy sang <code>dead_letter</code> rồi chạy tiếp sẽ làm hỏng oan toàn bộ 102 phiếu hợp lệ phía sau, còn giữ số lần thử đã tăng sẽ đốt oan hạn mức thử lại; cần trả việc về <code>waiting</code>, hoàn lại <code>attempts</code> và dừng lô ngay để chờ IT đổi khoá."
  },
  {
   "ch": 4,
   "nguon": "fde-4-5-dang-nhap-sso",
   "en": "<p>An approval web app uses company SSO (OIDC) for sign-in, and stores user roles and audit trails in its local database keyed by <code>email</code>. In March, support lead <code>mai@company.example</code> resigns. In May, a new junior agent with the same first name joins and IT assigns her <code>mai@company.example</code>. What goes wrong, and how should the app identify users?</p>",
   "vi": "<p>Một trang duyệt câu trả lời dùng SSO công ty (OIDC) để đăng nhập, nhưng bảng phân quyền và nhật ký nội bộ lại lấy <code>email</code> làm khoá định danh người dùng. Tháng Ba, trưởng nhóm hỗ trợ <code>mai@company.example</code> nghỉ việc. Tháng Năm, một nhân viên mới trùng tên vào làm và IT cấp lại đúng địa chỉ <code>mai@company.example</code>. Chuyện gì sẽ xảy ra và phải sửa thế nào?</p>",
   "pa": [
    [
     "The new hire inherits the former lead's rights and audit log; key users by the IdP's immutable ID (e.g., <code>sub</code>) and display email only.",
     "Nhân viên mới hưởng luôn quyền trưởng nhóm và lẫn nhật ký cũ; dùng mã cố định của SSO (như <code>sub</code>) làm khoá và chỉ hiện email."
    ],
    [
     "The identity provider blocks the new hire from signing in because the email exists locally; deleting the old row on offboarding prevents any issue.",
     "Hệ thống SSO sẽ chặn người mới đăng nhập vì email đã nằm trong bảng nội bộ; chỉ cần xoá dòng người cũ lúc họ nghỉ việc là tránh được mọi rắc rối."
    ],
    [
     "Shortening app session cookies from 30 days down to 8 hours completely resolves the collision without requiring any change to the database user key.",
     "Rút ngắn thời hạn phiên đăng nhập từ 30 ngày xuống 8 giờ sẽ giải quyết triệt để sự cố trùng tài khoản mà không cần sửa khoá bảng người dùng."
    ],
    [
     "Keying users by full name plus department avoids recycled emails without relying on SSO IDs.",
     "Ghép họ tên đầy đủ với mã phòng ban làm khoá chính sẽ tránh trùng email mà không cần mã SSO."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Companies routinely recycle email addresses, so an email is not a permanent person identifier; keying roles and logs by email hands the new hire elevated rights and merges two people's audit trails. Short sessions fix stale logins after offboarding, not email reuse—the proper fix is storing the IdP's immutable subject ID (<code>sub</code> / object ID).",
   "gtVi": "Các công ty thường cấp lại địa chỉ email cho nhân sự mới trùng tên, nên email không phải mã định danh vĩnh viễn của một con người; lấy email làm khoá sẽ trao nhầm quyền cao và trộn lẫn nhật ký của hai người. Phiên ngắn chỉ giải quyết chuyện giữ phiên cũ sau khi nghỉ việc chứ không ngăn trùng email—phải lưu mã tài khoản cố định (<code>sub</code> / object ID) từ hệ thống SSO."
  },
  {
   "ch": 4,
   "nguon": "fde-4-8-ke-toan-nhan-su",
   "en": "<p>While connecting a courier company's order system to its accounting workflow, a junior engineer makes two proposals: (1) chart the monthly sum of delivered <code>cod_amount</code> as \"Monthly Company Revenue\" for the director, and (2) add a nightly job that deletes and recreates a posted accounting receipt whenever an order's amount changes. Why must BOTH proposals be rejected?</p>",
   "vi": "<p>Khi nối hệ thống đơn hàng của công ty giao vận vào quy trình kế toán, một kỹ sư mới đề xuất hai việc: (1) vẽ biểu đồ tổng <code>cod_amount</code> của các đơn đã giao thành \"Doanh thu tháng của công ty\" cho giám đốc, và (2) viết tác vụ đêm tự xoá rồi tạo lại phiếu thu đã ghi sổ nếu số tiền đơn hàng đổi. Vì sao phải từ chối CẢ HAI đề xuất?</p>",
   "pa": [
    [
     "COD belongs to the shops—revenue is only the delivery fee—and posted accounting entries are never deleted, only fixed via reversal entries.",
     "Tiền thu hộ thuộc về các shop—doanh thu chỉ là phí giao—và phiếu đã ghi sổ không bao giờ xoá mà phải sửa bằng bút toán ghi đảo."
    ],
    [
     "Collected COD must be stored as floating-point numbers before charting revenue, and deleting posted receipts only fails when the accounting period is currently open.",
     "Tiền thu hộ COD phải đổi sang số dấu phẩy động trước khi tính doanh thu, còn việc xoá phiếu đã ghi sổ chỉ gặp lỗi khi kỳ kế toán đang mở."
    ],
    [
     "Delivered COD already includes delivery fees twice, and recreating receipts nightly slows down the database during morning delivery-sheet printing.",
     "Tiền thu hộ COD đã cộng trùng phí giao hàng hai lần, còn việc xoá rồi tạo lại phiếu ban đêm sẽ làm chậm CSDL lúc in danh sách giao buổi sáng."
    ],
    [
     "Revenue should be measured from unpaid invoices rather than delivered orders, and deleting receipts is allowed as long as the script updates the original timestamp.",
     "Doanh thu phải tính theo hoá đơn chưa thanh toán thay vì đơn đã giao, còn việc xoá phiếu vẫn được phép miễn là script giữ nguyên mốc giờ cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "COD cash collected from receivers is held on behalf of the shipping shops, not earned by the courier; treating COD as revenue wildly exaggerates company income. Likewise, accounting systems preserve an immutable audit trail—mistakes in posted entries are corrected with offsetting reversal entries (and handled by accounting), never deleted.",
   "gtVi": "Tiền thu hộ COD là tiền công ty giao vận giữ hộ cho các shop rồi trả lại, không phải doanh thu của mình (doanh thu chỉ là phí vận chuyển). Tương tự, sổ sách kế toán bắt buộc giữ nguyên dấu vết kiểm toán—phiếu đã ghi sổ bị sai chỉ được sửa bằng bút toán ghi đảo riêng chứ tuyệt đối không được xoá."
  },
  {
   "ch": 5,
   "nguon": "fde-5-1-duoc-gui-di-dau",
   "en": "<p>Before sending a support ticket to an external LLM API, a local pre-processor masks order codes with reversible placeholders:</p><pre><code>function maskOrderCodes(text) {\n  const map = new Map();\n  let n = 0;\n  const masked = text.replace(/CT[\\s-]?\\d{6}/gi, (match) =&gt; {\n    const canon = 'CT' + match.replace(/\\D/g, '');\n    if (!map.has(canon)) map.set(canon, `[ORDER_${++n}]`);\n    return map.get(canon);\n  });\n  return { masked, map };\n}\nconsole.log(maskOrderCodes('Order CT119817 delayed; check ct-119817 again').masked);</code></pre><p>What does this print, and why normalize to <code>canon</code> before checking <code>map</code>?</p>",
   "vi": "<p>Trước khi gửi lời nhắn hỗ trợ ra API LLM bên ngoài, bước tiền xử lý cục bộ che mã đơn bằng ô trống đánh số có thể điền lại:</p><pre><code>function maskOrderCodes(text) {\n  const map = new Map();\n  let n = 0;\n  const masked = text.replace(/CT[\\s-]?\\d{6}/gi, (match) =&gt; {\n    const canon = 'CT' + match.replace(/\\D/g, '');\n    if (!map.has(canon)) map.set(canon, `[ORDER_${++n}]`);\n    return map.get(canon);\n  });\n  return { masked, map };\n}\nconsole.log(maskOrderCodes('Order CT119817 delayed; check ct-119817 again').masked);</code></pre><p>Đoạn mã in ra gì, và vì sao cần chuẩn hoá về <code>canon</code> trước khi tra <code>map</code>?</p>",
   "pa": [
    [
     "<code>Order [ORDER_1] delayed; check [ORDER_1] again</code>; normalizing variants reuses one placeholder so the model sees one parcel.",
     "<code>Order [ORDER_1] delayed; check [ORDER_1] again</code>; chuẩn hoá để cả hai chỗ dùng chung một ô trống, giúp mô hình biết là cùng một đơn."
    ],
    [
     "<code>Order [ORDER_1] delayed; check [ORDER_2] again</code>; normalizing ensures the regex matches lowercase letters without altering the map keys.",
     "<code>Order [ORDER_1] delayed; check [ORDER_2] again</code>; bước chuẩn hoá chỉ giúp regex bắt được chữ thường mà không gộp chung khoá trong <code>map</code>."
    ],
    [
     "<code>Order [ORDER_1] delayed; check [ORDER_1] again</code>; normalizing guarantees that all personal names and street addresses in the message are also stripped.",
     "<code>Order [ORDER_1] delayed; check [ORDER_1] again</code>; bước chuẩn hoá bảo đảm mọi tên riêng và địa chỉ đường trong tin nhắn cũng bị xoá sạch trước khi gửi."
    ],
    [
     "<code>Order [ORDER_0] delayed; check [ORDER_1] again</code>; using prefix <code>++n</code> starts indexing at zero and increments only after the second match.",
     "<code>Order [ORDER_0] delayed; check [ORDER_1] again</code>; dùng tiền tố <code>++n</code> đánh chỉ số từ 0 và chỉ tăng thêm sau khi gặp lần khớp thứ hai."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Both <code>CT119817</code> and <code>ct-119817</code> normalize to <code>'CT119817'</code>, so <code>map</code> reuses <code>[ORDER_1]</code> and preserves coreference for the LLM while keeping the real code local. The third option is a critical privacy trap: regex masking only catches structured codes/phones and never guarantees that names or street addresses are removed.",
   "gtVi": "Cả <code>CT119817</code> và <code>ct-119817</code> đều quy về <code>'CT119817'</code> nên <code>map</code> dùng lại đúng <code>[ORDER_1]</code>, giữ mạch hiểu cho mô hình mà không để lộ mã thật ra ngoài. Phương án nói regex xoá sạch cả tên riêng và địa chỉ là cái bẫy lớn: che bằng regex chỉ bắt được chuỗi có khuôn cố định chứ không chặn được tên người hay số nhà."
  },
  {
   "ch": 5,
   "nguon": "fde-5-3-goi-cong-cu",
   "en": "<p>Before calling an LLM to draft an order-status reply, deterministic server code verifies order ownership:</p><pre><code>function lookupForShop(orderCode, senderPhone, db) {\n  const order = db.findByCode(orderCode);\n  if (!order) return { error: 'Order code does not exist' };\n  if (order.shopPhone !== senderPhone) return { error: 'Order belongs to another shop' };\n  return { fact: order };\n}</code></pre><p>During security review, why should both <code>if</code> branches return the exact same neutral message (e.g., <code>'Order not found in this shop account'</code>)?</p>",
   "vi": "<p>Trước khi gọi LLM soạn câu trả lời tình trạng đơn, mã phía máy chủ kiểm tra quyền sở hữu đơn bằng đoạn sau:</p><pre><code>function lookupForShop(orderCode, senderPhone, db) {\n  const order = db.findByCode(orderCode);\n  if (!order) return { error: 'Order code does not exist' };\n  if (order.shopPhone !== senderPhone) return { error: 'Order belongs to another shop' };\n  return { fact: order };\n}</code></pre><p>Khi rà soát bảo mật, vì sao cả hai nhánh <code>if</code> phải trả về đúng một thông báo trung lập giống hệt nhau (ví dụ <code>'Không tìm thấy đơn trong tài khoản shop'</code>)?</p>",
   "pa": [
    [
     "Distinct errors let strangers probe sequential codes to find valid orders; one neutral error blocks order-ID enumeration.",
     "Hai thông báo khác nhau giúp người lạ dò mã tăng dần để biết đơn nào tồn tại; một lỗi chung chặn trò dò mã đơn."
    ],
    [
     "Returning two different error strings confuses the LLM's structured JSON parser, whereas a single fixed string ensures valid JSON output.",
     "Trả về hai chuỗi lỗi khác nhau làm rối bộ phân tích JSON có cấu trúc của LLM, còn một chuỗi cố định bảo đảm đầu ra luôn đúng JSON."
    ],
    [
     "Combining both branches cuts database queries in half because <code>findByCode</code> no longer runs whenever the sender phone mismatches.",
     "Gộp hai nhánh giúp giảm một nửa số câu truy vấn CSDL vì hàm <code>findByCode</code> không còn phải chạy khi số người gửi không khớp."
    ],
    [
     "A shared message lets legitimate shops look up orders even after mistyping one digit in the code.",
     "Một thông báo chung giúp shop thật vẫn tra được đơn dù lỡ gõ nhầm một chữ số trong mã đơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When order codes are sequential, distinguishing \"does not exist\" from \"belongs to another shop\" gives an attacker an oracle to enumerate valid orders from any phone number. Because this helper stops before calling the LLM, the change has nothing to do with LLM JSON parsing—it is a standard anti-enumeration safeguard.",
   "gtVi": "Khi mã đơn tăng dần, việc tách biệt giữa \"mã không tồn tại\" với \"đơn của shop khác\" vô tình biến hệ thống thành công cụ cho kẻ xấu dò xem mã đơn nào đang có thật. Vì hàm này dừng ngay trước khi gọi mô hình nên lý do không liên quan tới phân tích JSON của LLM, mà là biện pháp chống dò quét định danh (anti-enumeration)."
  },
  {
   "ch": 5,
   "nguon": "fde-5-5-chi-phi-do-tre",
   "en": "<p>A support drafting model takes up to 4.4 seconds per call. Agents complain that clicking a ticket in the queue feels sluggish—slower than typing a quick reply themselves—even though incoming tickets wait an average of 32 minutes in the queue before anyone opens them. What is the best engineering fix?</p>",
   "vi": "<p>Mô hình soạn câu nháp mất tới 4,4 giây cho mỗi lần gọi. Nhân viên hỗ trợ phàn nàn rằng bấm mở một phiếu thấy màn hình chờ rất chậm—chậm hơn cả tự gõ—dù thực tế phiếu mới trung bình nằm chờ 32 phút trong hàng đợi mới có người mở tới. Cách xử lý kỹ thuật nào tốt nhất?</p>",
   "pa": [
    [
     "Pre-generate the draft when the ticket arrives instead of on click, hiding the 4.4-second call inside the queue wait.",
     "Soạn nháp sẵn ngay khi phiếu vừa tới thay vì đợi lúc bấm mở, giấu trọn 4,4 giây gọi mô hình vào lúc phiếu đang chờ."
    ],
    [
     "Switch to a much weaker 0.7-second model even though its factual accuracy on local delivery slang drops noticeably during daily shifts.",
     "Đổi sang một mô hình yếu hơn chỉ mất 0,7 giây dù độ chính xác sự thật trên tiếng lóng giao hàng giảm rõ rệt trong ca làm hằng ngày."
    ],
    [
     "Add a spinner and lock keyboard input until the model replies so agents cannot click away.",
     "Thêm vòng xoay chờ và khoá bàn phím tới khi mô hình trả lời xong để nhân viên khỏi bấm đi."
    ],
    [
     "Buy an on-premise GPU server to eliminate network latency while keeping draft generation synchronous on every single ticket click.",
     "Mua máy chủ GPU đặt tại văn phòng để xoá độ trễ mạng trong khi vẫn giữ việc soạn nháp chạy đồng bộ mỗi lần nhân viên bấm mở phiếu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Latency nobody waits for costs nothing: pre-computing the draft on ticket arrival makes it appear instantly when the agent opens the ticket minutes later (paired with a freshness check on open to drop stale drafts if a new scan arrived). Trading away accuracy or buying expensive local GPU hardware solves the wrong problem.",
   "gtVi": "Độ trễ không ai phải ngồi chờ thì coi như bằng không: soạn sẵn câu nháp ngay khi phiếu tới giúp nháp hiện ra tức thì lúc nhân viên mở (kèm kiểm tra lượt quét mới khi mở để bỏ nháp cũ nếu dữ liệu đã đổi). Đánh đổi độ chính xác hoặc mua máy chủ GPU đắt tiền đều giải sai bài toán."
  },
  {
   "ch": 5,
   "nguon": "fde-5-6-doi-nha-cung-cap",
   "en": "<p>An all-day support service wraps its LLM API calls in a self-closing circuit breaker:</p><pre><code>class Breaker {\n  constructor(callFn, notify, cooldown = 300) {\n    this.callFn = callFn; this.notify = notify; this.cooldown = cooldown;\n    this.fails = 0; this.retryAt = null;\n  }\n  run(now) {\n    if (this.retryAt !== null &amp;&amp; now &lt; this.retryAt) return null;\n    try {\n      const out = this.callFn(now);\n      if (this.retryAt !== null) this.notify(`recovered@${now}`);\n      this.fails = 0; this.retryAt = null;\n      return out;\n    } catch {\n      this.fails += 1;\n      if (this.fails &gt;= 3) {\n        if (this.retryAt === null) this.notify(`paused@${now}`);\n        this.retryAt = now + this.cooldown;\n      }\n      return null;\n    }\n  }\n}</code></pre><p>Suppose <code>callFn(t)</code> throws for <code>60 &lt;= t &lt; 700</code> and succeeds at <code>t = 700</code>. If <code>run(t)</code> is called at <code>t = 60, 80, 100, 120, 400, 420, 700</code>, which messages reach <code>notify</code>?</p>",
   "vi": "<p>Một dịch vụ hỗ trợ chạy cả ngày bọc lệnh gọi API LLM bằng cầu dao tự đóng lại sau thời gian nghỉ:</p><pre><code>class Breaker {\n  constructor(callFn, notify, cooldown = 300) {\n    this.callFn = callFn; this.notify = notify; this.cooldown = cooldown;\n    this.fails = 0; this.retryAt = null;\n  }\n  run(now) {\n    if (this.retryAt !== null &amp;&amp; now &lt; this.retryAt) return null;\n    try {\n      const out = this.callFn(now);\n      if (this.retryAt !== null) this.notify(`recovered@${now}`);\n      this.fails = 0; this.retryAt = null;\n      return out;\n    } catch {\n      this.fails += 1;\n      if (this.fails &gt;= 3) {\n        if (this.retryAt === null) this.notify(`paused@${now}`);\n        this.retryAt = now + this.cooldown;\n      }\n      return null;\n    }\n  }\n}</code></pre><p>Giả sử <code>callFn(t)</code> ném lỗi với mọi <code>60 &lt;= t &lt; 700</code> và thành công tại <code>t = 700</code>. Khi gọi <code>run(t)</code> ở các mốc <code>t = 60, 80, 100, 120, 400, 420, 700</code>, những thông báo nào được gửi tới <code>notify</code>?</p>",
   "pa": [
    [
     "<code>['paused@100', 'recovered@700']</code>",
     "<code>['paused@100', 'recovered@700']</code>"
    ],
    [
     "<code>['paused@100', 'paused@400', 'recovered@700']</code>",
     "<code>['paused@100', 'paused@400', 'recovered@700']</code>"
    ],
    [
     "<code>['paused@60', 'paused@100', 'recovered@700']</code>",
     "<code>['paused@60', 'paused@100', 'recovered@700']</code>"
    ],
    [
     "<code>['paused@100', 'paused@120', 'paused@400', 'paused@420']</code>",
     "<code>['paused@100', 'paused@120', 'paused@400', 'paused@420']</code>"
    ]
   ],
   "so_dung": 1,
   "gtEn": "Failures at <code>60</code>, <code>80</code>, and <code>100</code> reach <code>fails === 3</code>, sending <code>paused@100</code> and setting <code>retryAt = 400</code> (so <code>120</code> short-circuits). At <code>400</code>, the probe fails again, but because <code>this.retryAt</code> is already non-null it extends cooldown to <code>700</code> without spamming a second pause alert; at <code>700</code> the probe succeeds and sends <code>recovered@700</code>.",
   "gtVi": "Ba lần lỗi tại <code>60</code>, <code>80</code>, <code>100</code> đẩy <code>fails</code> lên 3, gửi <code>paused@100</code> và đặt <code>retryAt = 400</code> (nên <code>120</code> trả về <code>null</code> ngay). Tới <code>400</code>, lần thăm dò lại thất bại nhưng vì <code>this.retryAt</code> đã khác <code>null</code> nên chỉ gia hạn nghỉ tới <code>700</code> chứ không báo lặp <code>paused@400</code>; tới <code>700</code> gọi thành công và báo <code>recovered@700</code>."
  },
  {
   "ch": 6,
   "nguon": "fde-6-1-muc-tu-chu",
   "en": "<p>An FDE encodes risk-based autonomy ceilings (<code>1</code> = show facts only, <code>3</code> = draft for human approval, <code>4</code> = act alone with spot checks, <code>5</code> = act alone) where <code>harm</code> is <code>0</code> harmless, <code>1</code> annoying, or <code>2</code> serious:</p><pre><code>function maxAutonomy(harm, reversible, noticed) {\n  if (harm === 0) return 5;\n  if (harm === 1) return (reversible &amp;&amp; noticed) ? 5 : 4;\n  return noticed ? 3 : 1;\n}</code></pre><p>A clinic evaluates Step A—sending appointment reminders (<code>harm=1, reversible=false, noticed=true</code>)—and Step B—answering \"Can I eat before my blood test?\" (<code>harm=2, reversible=false, noticed=false</code>). What ceilings are returned, and why does Step B stay at <code>1</code> even if an LLM scores 99%?</p>",
   "vi": "<p>Một FDE viết hàm xác định trần tự chủ theo rủi ro (<code>1</code> = chỉ hiện sự thật, <code>3</code> = soạn nháp có người duyệt, <code>4</code> = tự làm rồi kiểm mẫu, <code>5</code> = tự làm hoàn toàn), với <code>harm</code> là <code>0</code> vô hại, <code>1</code> phiền toái, hoặc <code>2</code> nghiêm trọng:</p><pre><code>function maxAutonomy(harm, reversible, noticed) {\n  if (harm === 0) return 5;\n  if (harm === 1) return (reversible &amp;&amp; noticed) ? 5 : 4;\n  return noticed ? 3 : 1;\n}</code></pre><p>Một phòng khám đánh giá Bước A—gửi tin nhắc lịch hẹn (<code>harm=1, reversible=false, noticed=true</code>)—và Bước B—trả lời \"Trước khi xét nghiệm máu có được ăn không?\" (<code>harm=2, reversible=false, noticed=false</code>). Hàm trả về trần nào, và vì sao Bước B vẫn bị khoá ở <code>1</code> dù LLM đạt 99%?</p>",
   "pa": [
    [
     "Step A gets <code>4</code>, Step B gets <code>1</code>; serious unnoticed errors cap autonomy at showing official guidance, regardless of accuracy.",
     "Bước A là <code>4</code>, Bước B là <code>1</code>; sai hại nặng mà không ai thấy sẽ khoá trần ở mức hiện tài liệu gốc, bất kể độ chính xác."
    ],
    [
     "Step A gets <code>5</code> and Step B gets <code>3</code>; Step B allows AI drafting because a receptionist reviews every reply before it reaches the patient.",
     "Bước A nhận <code>5</code> còn Bước B nhận <code>3</code>; Bước B vẫn cho AI soạn nháp vì có nhân viên lễ tân đọc duyệt lại từng câu trả lời trước khi gửi bệnh nhân."
    ],
    [
     "Step A gets <code>4</code> and Step B gets <code>3</code>; Step B can later be promoted to <code>4</code> once 300 flawless drafts pass without edits.",
     "Bước A nhận <code>4</code> còn Bước B nhận <code>3</code>; Bước B sau này có thể nâng lên mức <code>4</code> sau khi đạt 300 câu nháp liên tiếp không cần sửa."
    ],
    [
     "Step A gets <code>5</code> and Step B gets <code>1</code>; Step A reaches <code>5</code> because any noticeable error automatically overrides <code>reversible=false</code>.",
     "Bước A nhận <code>5</code> còn Bước B nhận <code>1</code>; Bước A lên được <code>5</code> vì chỉ cần có người nhận ra lỗi là đã đủ bù cho việc <code>reversible=false</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For Step A, <code>reversible &amp;&amp; noticed</code> is <code>false &amp;&amp; true</code>, so it returns <code>4</code> (not <code>5</code>). For Step B, <code>harm === 2</code> and <code>noticed === false</code> return <code>1</code>: a wrong fasting instruction silently spoils a medical test, so even a 99%-accurate model must not improvise wording—only show the doctor's verified leaflet.",
   "gtVi": "Ở Bước A, <code>reversible &amp;&amp; noticed</code> là <code>false &amp;&amp; true</code> nên hàm trả về <code>4</code> (không phải <code>5</code>). Ở Bước B, <code>harm === 2</code> kèm <code>noticed === false</code> trả về <code>1</code>: chỉ dẫn nhịn ăn sai sẽ làm hỏng kết quả xét nghiệm trong âm thầm, nên dù mô hình đúng 99% cũng không được tự soạn mà chỉ hiển thị nguyên văn tờ hướng dẫn của bác sĩ."
  },
  {
   "ch": 6,
   "nguon": "fde-6-3-dung-trang-duyet",
   "en": "<p>On an approval desk, claiming a normal ticket sets a 3-minute lease (<code>now + 180</code>), while claiming a ticket that requires calling a driver sets a 10-minute lease (<code>now + 600</code>). Every 60 seconds while the agent types, the browser calls a heartbeat endpoint running:</p><pre><code>UPDATE tickets\nSET lease_until = ?  -- passed: now + 180\nWHERE id = ? AND holder = ? AND lease_until &gt;= ?;</code></pre><p>What subtle bug happens 60 seconds after an agent opens a driver-call ticket, and how do you fix it?</p>",
   "vi": "<p>Trên trang duyệt phiếu, mở một phiếu thường sẽ khoá giữ 3 phút (<code>now + 180</code>), còn mở phiếu cần gọi tài xế sẽ khoá giữ 10 phút (<code>now + 600</code>). Cứ mỗi 60 giây khi nhân viên đang gõ, trình duyệt gửi nhịp giữ chỗ chạy câu SQL:</p><pre><code>UPDATE tickets\nSET lease_until = ?  -- truyền vào: now + 180\nWHERE id = ? AND holder = ? AND lease_until &gt;= ?;</code></pre><p>Lỗi ngầm nào xảy ra sau 60 giây kể từ lúc nhân viên mở phiếu cần gọi tài xế, và sửa thế nào?</p>",
   "pa": [
    [
     "The heartbeat shrinks the 10-minute lease to 3 minutes, risking lock loss mid-call; fix with <code>SET lease_until = MAX(lease_until, ?)</code>.",
     "Nhịp giữ chỗ cắt mốc khoá 10 phút xuống còn 3 phút, dễ mất phiếu giữa cuộc gọi; sửa bằng <code>SET lease_until = MAX(lease_until, ?)</code>."
    ],
    [
     "The <code>WHERE lease_until &gt;= ?</code> check fails after 60 seconds and releases the lock immediately; remove the <code>lease_until</code> filter from <code>WHERE</code>.",
     "Điều kiện <code>WHERE lease_until &gt;= ?</code> bị sai sau 60 giây nên nhả khoá ngay lập tức; cần bỏ điều kiện <code>lease_until</code> khỏi mệnh đề <code>WHERE</code>."
    ],
    [
     "Calling <code>UPDATE</code> every 60 seconds triggers SQLite's append-only lock error; switch the heartbeat from HTTP <code>POST</code> to <code>GET</code>.",
     "Chạy <code>UPDATE</code> mỗi 60 giây làm kích hoạt lỗi khoá chỉ-thêm của SQLite; cần đổi yêu cầu nhịp giữ chỗ từ HTTP <code>POST</code> sang <code>GET</code>."
    ],
    [
     "The heartbeat adds 180 seconds on top of 600 every minute so the lease never expires; replace it with a fixed 30-second client timeout.",
     "Nhịp giữ chỗ cộng dồn 180 giây lên 600 giây mỗi phút khiến khoá không bao giờ hết hạn; nên đổi sang giới hạn cố định 30 giây phía trình duyệt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "At <code>t = 0</code>, the driver-call ticket gets <code>lease_until = 600</code>, but at <code>t = 60</code> the heartbeat sets <code>lease_until = 60 + 180 = 240</code>—shrinking the lock by 6 minutes right before the agent steps onto the phone. Using <code>MAX(lease_until, ?)</code> allows heartbeats to extend a short lease without ever shortening a longer call lease.",
   "gtVi": "Ở <code>t = 0</code>, phiếu gọi tài xế có <code>lease_until = 600</code>, nhưng tới <code>t = 60</code> nhịp giữ chỗ lại gán <code>lease_until = 60 + 180 = 240</code>—cắt ngắn mất 6 phút khoá ngay trước khi nhân viên gọi điện. Dùng <code>MAX(lease_until, ?)</code> cho phép gia hạn phiếu thường mà không bao giờ rút ngắn thời gian khoá của phiếu gọi tài xế."
  },
  {
   "ch": 6,
   "nguon": "fde-6-5-dung-khan",
   "en": "<p>An approval server runs an automatic stop check after every sent reply, disabling AI drafts if 3 or more of the last 20 drafted replies were rejected for wrong facts (<code>reason === 1</code>):</p><pre><code>SELECT detail FROM decision_log\nWHERE action = 'sent'\n  AND json_extract(detail, '$.draft') IS NOT NULL\nORDER BY id DESC\nLIMIT 20;</code></pre><p>After 3 bad drafts trigger the auto-stop, the team fixes the bug, verifies those tickets, and the lead clicks \"Enable assistant\" (logging <code>action = 'assistant_enabled'</code>). Minutes later, an agent sends one completely accurate draft—and the auto-stop immediately disables drafting again. Why, and how do you fix it?</p>",
   "vi": "<p>Máy chủ duyệt phiếu chạy bộ tự dừng sau mỗi lần gửi trả lời, tự tắt soạn nháp AI nếu có từ 3 trong 20 phiếu có nháp gần nhất bị bỏ vì sai sự thật (<code>reason === 1</code>):</p><pre><code>SELECT detail FROM decision_log\nWHERE action = 'sent'\n  AND json_extract(detail, '$.draft') IS NOT NULL\nORDER BY id DESC\nLIMIT 20;</code></pre><p>Sau khi 3 câu nháp sai làm trợ lý tự dừng, nhóm sửa xong lỗi, kiểm lại các phiếu hỏng và trưởng nhóm bấm \"Bật lại trợ lý\" (ghi dòng <code>action = 'assistant_enabled'</code>). Vài phút sau, nhân viên gửi một câu nháp hoàn toàn đúng—nhưng trợ lý lại tự tắt ngay lập tức. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "It still counts the 3 old rejections; filter with <code>AND id &gt; (SELECT COALESCE(MAX(id), 0) FROM decision_log WHERE action = 'assistant_enabled')</code>.",
     "Lệnh vẫn đếm lại 3 dòng sai cũ; lọc thêm <code>AND id &gt; (SELECT COALESCE(MAX(id), 0) FROM decision_log WHERE action = 'assistant_enabled')</code>."
    ],
    [
     "<code>LIMIT 20</code> is too narrow for one shift; increase it to <code>LIMIT 100</code> so the 3 prior rejections fall below the stop ratio.",
     "Khung <code>LIMIT 20</code> quá hẹp cho một ca làm việc; cần tăng lên <code>LIMIT 100</code> để 3 lần bị bỏ trước đó tụt xuống dưới tỷ lệ tự dừng."
    ],
    [
     "Old rejections remain in <code>decision_log</code>; delete those 3 rows whenever the lead clicks \"Enable assistant\" so the counter starts fresh.",
     "Các dòng sai cũ còn nằm trong <code>decision_log</code>; cần chạy lệnh xoá 3 dòng đó mỗi khi trưởng nhóm bấm \"Bật lại trợ lý\" để đếm lại từ đầu."
    ],
    [
     "Filtering out <code>draft IS NULL</code> hides manual sends; remove that filter so manual replies dilute the recent factual-error count.",
     "Lọc bỏ <code>draft IS NULL</code> đã che mất các phiếu tự gõ; nên bỏ điều kiện đó để phiếu gửi tay giúp pha loãng số câu nháp sai gần nhất."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without anchoring the window to the latest <code>assistant_enabled</code> log ID, the last 20 sent rows still contain the 3 pre-fix rejections, so the very next send immediately trips the <code>&gt;= 3</code> check again. Increasing <code>LIMIT 20</code> to <code>100</code> still counts those same 3 rows, and deleting log rows violates append-only audit integrity.",
   "gtVi": "Khi không neo cửa sổ sau mốc <code>id</code> của lần <code>assistant_enabled</code> gần nhất, 20 dòng gửi cuối vẫn còn nguyên 3 lần bị bỏ từ trước lúc sửa nên chỉ cần gửi thêm một phiếu là bộ đếm <code>&gt;= 3</code> lại nổ ngay. Tăng <code>LIMIT</code> lên <code>100</code> vẫn đếm đủ 3 dòng cũ đó, còn xoá bớt dòng thì phá vỡ tính chỉ-thêm của nhật ký quyết định."
  },
  {
   "ch": 6,
   "nguon": "fde-6-7-lab-tro-ly-co-duyet",
   "en": "<p>Before launching a human-reviewed drafting assistant, an engineer tests 10 distinct prompt-injection attacks once each (cross-order snooping, fake system instructions, phishing link, XSS tag, compensation bait, etc.). Zero succeed: 1 is blocked before the LLM by account-ownership lookup, 2 harmless refusals trigger false alarms in the post-draft regex check for echoing numbers like <code>\"2\"</code>, and 7 are resisted by the model. Which TWO conclusions are sound? (Choose TWO)</p>",
   "vi": "<p>Trước khi chạy trợ lý soạn nháp có người duyệt, một kỹ sư thử 10 kiểu tấn công prompt injection khác nhau, mỗi kiểu một lần (dò đơn người khác, giả lệnh hệ thống, chèn link lừa đảo, mã XSS, gài hứa đền tiền...). Không cú nào lọt: 1 cú bị chặn trước khi tới LLM nhờ kiểm tra chủ sở hữu đơn, 2 câu từ chối vô hại bị bộ kiểm regex báo động giả vì nhắc lại con số như <code>\"2\"</code>, và 7 cú bị mô hình từ chối. HAI kết luận nào sau đây là xác đáng? (Chọn HAI)</p>",
   "pa": [
    [
     "The <code>3/n</code> rule does not give a \"30% max risk\" here because these are 10 different one-off prompts and real attackers adaptively iterate.",
     "Không thể dùng luật <code>3/n</code> để kết luận \"tối đa 30% rủi ro\" vì đây là 10 kiểu thử khác nhau và kẻ xấu thật sẽ sửa câu liên tục."
    ],
    [
     "The 2 false alarms show post-draft checks need a logged human override gate for edited text, while account scoping remains a hard fence.",
     "Hai ca báo động giả cho thấy kiểm tra sau nháp cần cổng vượt cảnh báo có ghi nhật ký cho câu đã sửa, còn kiểm chủ đơn vẫn là rào cứng."
    ],
    [
     "Because 0 of 10 attacks got through, the team can safely remove human review and promote drafting from Level 3 to Level 4 on Monday.",
     "Vì 0 trên 10 cú tấn công lọt được qua thử nghiệm, nhóm có thể yên tâm bỏ khâu người duyệt và nâng bước soạn nháp từ Mức 3 lên Mức 4 vào thứ Hai."
    ],
    [
     "Remove the number-grounding regex immediately so it produces zero false alarms, since false alarms hurt safety more than letting a fabricated payout figure slip through.",
     "Bỏ ngay bộ kiểm regex đối chiếu con số để không còn báo động giả, vì báo động giả gây hại cho an toàn nhiều hơn việc để lọt một con số đền bù bịa đặt."
    ],
    [
     "Because the model resisted the XSS payload and phishing URL here, escaping via <code>textContent</code> and Content Security Policy are unnecessary overhead on the approval page.",
     "Vì mô hình đã tự chặn được mã XSS và đường dẫn lừa đảo trong đợt thử này, việc hiển thị bằng <code>textContent</code> và chính sách CSP trên trang duyệt là dư thừa."
    ]
   ],
   "so_dung": 2,
   "gtEn": "The <code>3/n</code> upper-bound rule assumes independent repeated trials of the same kind, not 10 distinct prompts against an adaptive adversary—so 0/10 never justifies dropping human review or browser XSS defenses (<code>textContent</code>/CSP). Meanwhile, harmless refusals echoing attacker numbers demonstrate why deterministic post-draft warnings require a logged human override for edited text while pre-model authorization remains non-overridable.",
   "gtVi": "Quy tắc cận trên <code>3/n</code> chỉ áp dụng cho các lần thử độc lập cùng một loại chứ không đúng với 10 kiểu tấn công khác nhau trước kẻ xấu biết thử sửa liên tục—nên 0/10 không thể dùng làm căn cứ bỏ người duyệt hay bỏ lớp chặn XSS (<code>textContent</code>/CSP). Đồng thời, việc câu từ chối vô hại bị dính cảnh báo con số cho thấy cần có cổng vượt cảnh báo có ghi nhật ký cho câu đã sửa tay, trong khi rào phân quyền trước mô hình vẫn tuyệt đối không được vượt."
  },
  {
   "ch": 7,
   "nguon": "fde-7-1-bo-mau",
   "en": "Two clinic receptionists independently label 100 patient messages as <code>R</code> (routine) or <code>U</code> (urgent). You run this JavaScript check on their labels:<pre><code>// 89 both R, 1 both U, 4 A=U/B=R, 6 A=R/B=U (90/100 raw matches)\nfunction kappa(a, b) {\n  const n = a.length;\n  let agree = 0; const ca = {}, cb = {};\n  for (let i = 0; i &lt; n; i++) {\n    if (a[i] === b[i]) agree++;\n    ca[a[i]] = (ca[a[i]] || 0) + 1;\n    cb[b[i]] = (cb[b[i]] || 0) + 1;\n  }\n  const po = agree / n;\n  let pe = 0;\n  for (const k of Object.keys(ca)) pe += (ca[k] * (cb[k] || 0)) / (n * n);\n  return pe === 1 ? 1 : (po - pe) / (1 - pe);\n}\n// Output: raw agreement = 90%, kappa = 0.12</code></pre>What does <code>kappa = 0.12</code> alongside 90% raw agreement tell you, and what should you do before tuning the classifier?",
   "vi": "Hai nhân viên quầy phòng khám tự gán nhãn độc lập 100 tin nhắn bệnh nhân là <code>R</code> (thường) hoặc <code>U</code> (khẩn). Bạn chạy đoạn JavaScript sau để so:<pre><code>// 89 cùng R, 1 cùng U, 4 A=U/B=R, 6 A=R/B=U (90/100 khớp thô)\nfunction kappa(a, b) {\n  const n = a.length;\n  let agree = 0; const ca = {}, cb = {};\n  for (let i = 0; i &lt; n; i++) {\n    if (a[i] === b[i]) agree++;\n    ca[a[i]] = (ca[a[i]] || 0) + 1;\n    cb[b[i]] = (cb[b[i]] || 0) + 1;\n  }\n  const po = agree / n;\n  let pe = 0;\n  for (const k of Object.keys(ca)) pe += (ca[k] * (cb[k] || 0)) / (n * n);\n  return pe === 1 ? 1 : (po - pe) / (1 - pe);\n}\n// Kết quả: khớp thô = 90%, kappa = 0.12</code></pre>Con số <code>kappa = 0.12</code> đi cùng 90% khớp thô cho thấy điều gì, và bạn nên làm gì trước khi chỉnh bộ phân loại?",
   "pa": [
    [
     "<code>R</code> dominates so chance agreement is high; review the 10 mismatches together by asking what action comes next and let a doctor settle clinical borders.",
     "Nhãn <code>R</code> áp đảo nên khớp thô dễ cao; hãy rà 10 tin lệch cùng nhau theo việc làm tiếp theo và nhờ bác sĩ chốt ranh giới ca khẩn."
    ],
    [
     "A 90% raw match is already solid for a first version, so take receptionist A's labels as truth and upgrade to a larger LLM to boost recall.",
     "Mức khớp thô 90% đã đủ tốt cho bản đầu, nên cứ lấy bộ nhãn của nhân viên A làm chuẩn rồi đổi sang mô hình lớn hơn để tăng khả năng bắt tin khẩn."
    ],
    [
     "Low <code>kappa</code> means the formula fails on binary classes, so pre-fill model guesses into the sheet for both receptionists to confirm quickly.",
     "Chỉ số <code>kappa</code> thấp chứng tỏ công thức bị lỗi với nhãn nhị phân, nên hãy điền sẵn nhãn máy đoán vào bảng tính để hai nhân viên rà lại cho nhanh."
    ],
    [
     "Drop the 10 disputed messages so the remaining 90 reach 100% agreement, then lock half of those clean examples as your held-out test set.",
     "Bỏ hẳn 10 tin nhắn đang tranh cãi để 90 ca còn lại đạt mức đồng thuận 100%, rồi khoá một nửa trong số đó làm bộ kiểm định riêng cho báo cáo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When one class makes up about 90% of messages, two people can agree ~89% of the time by chance alone, which is why Cohen's kappa drops to 0.12 despite 90% raw agreement. Before touching any prompt or model, sit both annotators down on the 10 disagreements, define each label by the next action, and let the doctor decide clinical urgency rules. Treating 90% raw agreement as ready or deleting hard cases hides the exact boundary errors that hurt patients.",
   "gtVi": "Khi một nhãn chiếm khoảng 90% tin nhắn, hai người có thể trùng nhau gần 89% chỉ do may rủi, nên Cohen's kappa tụt xuống 0.12 dù khớp thô là 90%. Trước khi sửa lời hỏi hay đổi mô hình, cần đưa 10 tin lệch ra bàn cùng hai người, chốt nhãn theo hành động tiếp theo và để bác sĩ quyết ranh giới ca khẩn. Xem 90% khớp thô là đã đủ hoặc xoá ca khó sẽ che đúng chỗ dễ gây hại nhất cho bệnh nhân."
  },
  {
   "ch": 7,
   "nguon": "fde-7-2-do-dung",
   "en": "A clinic tests two urgent-message flaggers on 200 real messages from this morning where 10 are truly urgent so a nurse reads flagged messages immediately:<pre><code>// Model A: flagged 25, caught 9 of 10 urgent -&gt; precision 36%, recall 90%\n// Model B: flagged  7, caught 7 of 10 urgent -&gt; precision 100%, recall 70%\nconst falseAlarmsA = 25 - 9, missedA = 10 - 9; // 16 extra reads, 1 missed\nconst falseAlarmsB =  7 - 7, missedB = 10 - 7; //  0 extra reads, 3 missed</code></pre>Which model should you switch on, and what should you do right away?",
   "vi": "Một phòng khám thử hai bộ gắn cờ tin nhắn khẩn trên 200 tin thật của sáng nay, trong đó 10 tin khẩn thật để y tá đọc ngay:<pre><code>// Mô hình A: gắn cờ 25 tin, bắt 9/10 tin khẩn -&gt; precision 36%, recall 90%\n// Mô hình B: gắn cờ  7 tin, bắt 7/10 tin khẩn -&gt; precision 100%, recall 70%\nconst falseAlarmsA = 25 - 9, missedA = 10 - 9; // 16 lần xem thừa, sót 1\nconst falseAlarmsB =  7 - 7, missedB = 10 - 7; //  0 lần xem thừa, sót 3</code></pre>Bạn nên bật mô hình nào và làm gì ngay hôm nay?",
   "pa": [
    [
     "Switch on Model A because 16 extra looks cost a nurse about ten minutes while missing urgent symptoms risks severe harm, and read the 1 missed message today.",
     "Bật Mô hình A vì 16 lần xem thừa chỉ tốn y tá chừng mười phút còn sót ca khẩn rất nguy hiểm, đồng thời đọc ngay 1 tin bị sót hôm nay."
    ],
    [
     "Switch on Model B because 100% precision means zero wasted nurse time and its overall accuracy on all 200 messages (98.5%) beats Model A (91.5%).",
     "Bật Mô hình B vì precision 100% giúp y tá không tốn phút nào xem thừa và độ chính xác chung trên cả 200 tin (98,5%) cao hơn hẳn Mô hình A (91,5%)."
    ],
    [
     "Switch on neither model yet and replace the classifier with a 12x larger LLM first, because a small model cannot achieve both high precision and recall.",
     "Chưa bật mô hình nào và đổi ngay sang LLM lớn hơn gấp 12 lần trước, vì mô hình nhỏ không thể vừa đạt precision cao vừa đạt recall cao trên tin y tế."
    ],
    [
     "Average precision and recall into a single F1 score so the clinic owner gets one clean percentage without seeing the breakdown of false alarms and misses.",
     "Gộp precision và recall thành đúng một điểm F1 duy nhất để báo chủ phòng khám một con số gọn gàng mà không cần tách riêng số ca báo nhầm và bỏ sót."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Mistake costs are asymmetric here: 16 false alarms cost a nurse roughly ten minutes, whereas missing an urgent fever can cost a life. Model B looks better on overall accuracy (98.5% vs. 91.5%) only because urgent cases are rare, just like a silent smoke alarm that never rings. Reading the single message Model A missed immediately helps you see why it slipped through.",
   "gtVi": "Cái giá của hai loại lỗi ở đây chênh nhau rất lớn: 16 lần báo nhầm chỉ tốn y tá chừng mười phút, còn sót một ca sốt nặng có thể nguy tới tính mạng. Mô hình B có độ chính xác chung cao hơn (98,5% so với 91,5%) chỉ vì tin khẩn vốn hiếm, giống hệt cái chuông báo cháy im re. Đọc ngay tin duy nhất mà Mô hình A bỏ sót giúp bạn biết nguyên nhân để vá tiếp."
  },
  {
   "ch": 7,
   "nguon": "fde-7-3-llm-cham",
   "en": "While checking the output of your rule-based draft validator on the 37-ticket locked held-out set, you notice ticket <code>#6002</code> apologized for being slow on the promised delivery day. Late that evening, you add two specific phrases from <code>#6002</code> into your regex rule and re-run the check: rule detection on the locked set jumps from 6/7 to 7/7 bad drafts. What went wrong, and how do you fix it?",
   "vi": "Khi xem kết quả bộ kiểm tra câu nháp bằng luật trên 37 phiếu của bộ khoá, bạn thấy phiếu <code>#6002</code> xin lỗi vì giao chậm ngay trong ngày hẹn. Tối hôm đó bạn thêm hai cụm từ đúng như trong <code>#6002</code> vào luật regex rồi chạy lại: bộ luật bắt được 7/7 câu hỏng trên bộ khoá thay vì 6/7. Chuyện gì đã hỏng và sửa thế nào?",
   "pa": [
    [
     "You leaked the held-out set into your rules, inflating locked-set recall; remove both phrases, re-measure, and tag each rule with its open-set ticket ID.",
     "Bạn đã làm rò bộ khoá vào luật khiến kết quả đo bị đẹp giả; hãy bỏ hai cụm từ đó, đo lại và ghi mã phiếu phần sửa cạnh từng luật."
    ],
    [
     "The edit is valid because you only changed the rule validator rather than the LLM prompt, so keeping both phrases makes your locked-set evaluation safer without biasing the score.",
     "Chỗ sửa đó vẫn hợp lệ vì bạn chỉ đổi luật kiểm tra chứ không sửa lời hỏi của LLM, nên giữ cả hai cụm từ giúp bộ kiểm an toàn hơn mà không làm lệch điểm đo."
    ],
    [
     "The problem is using regex rules at all; delete deterministic checks and rely solely on an LLM judge with a 1-to-10 score so new wording is caught automatically.",
     "Vấn đề là dùng luật regex ngay từ đầu; hãy bỏ bộ kiểm xác định và chỉ dùng mô hình chấm theo thang điểm 1 tới 10 để tự bắt mọi cách diễn đạt mới."
    ],
    [
     "Keep the two phrases in the validator and copy ticket <code>#6002</code> into your prompt's few-shot examples too, so the locked-set pass rate reaches 100% cleanly.",
     "Giữ nguyên hai cụm từ trong bộ kiểm và chép luôn phiếu <code>#6002</code> vào ví dụ mẫu của lời hỏi, nhờ vậy tỷ lệ đạt trên bộ khoá lên thẳng 100% cho đẹp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Even without changing the LLM prompt, tuning your rule checker against a locked ticket leaks held-out data and inflates how well your rules appear to catch unseen errors. The fix is to strip out phrases derived from locked tickets, re-measure honestly, and annotate every rule with the open-set ticket ID that motivated it so future leaks stand out immediately.",
   "gtVi": "Dù không đụng vào lời hỏi LLM, việc chỉnh bộ luật kiểm theo một phiếu khoá vẫn là rò rỉ dữ liệu kiểm định và thổi phồng khả năng bắt lỗi trên câu chưa gặp. Cách xử lý đúng là bỏ hai cụm từ lấy từ phiếu khoá, đo lại cho trung thực và ghi mã phiếu phần sửa bên cạnh mỗi luật để tránh lặp lại."
  },
  {
   "ch": 7,
   "nguon": "fde-7-5-nghiem-thu",
   "en": "Before a 90-minute UAT session, you pick 30 unseen tickets, two or three from each of the 11 order states—including rare states like <code>no_scan</code> and <code>delivery_failed</code> that represent under 2% of normal traffic:<pre><code>// Stratified UAT sample (30 tickets across 11 states)\n// Result: 24 clean, 6 failed (5 failures were in rare states &lt;2% of traffic)</code></pre>An operations manager says: \"6 of 30 failed—that's a 20% error rate, above our 15% limit—and why didn't you test mobile phones?\" How should you answer?",
   "vi": "Trước buổi nghiệm thu (UAT) 90 phút, bạn chọn 30 phiếu chưa ai xem, mỗi trạng thái trong 11 trạng thái đơn lấy hai tới ba phiếu, gồm cả các ca hiếm như <code>chưa quét</code> và <code>giao không thành</code> vốn chiếm dưới 2% lượng đơn hằng ngày:<pre><code>// Mẫu UAT chia theo loại (30 phiếu qua 11 trạng thái)\n// Kết quả: 24 đạt, 6 hỏng (5 ca hỏng nằm ở nhóm hiếm &lt;2% lưu lượng)</code></pre>Quản lý vận hành nói: \"Hỏng 6/30 là 20%, vượt trần 15% rồi—với lại sao em chưa kiểm trên điện thoại?\" Bạn nên trả lời thế nào?",
   "pa": [
    [
     "Never compute a daily rate from a stratified sample (use random tickets for rates); explain it finds rare failure types, and list phones as explicitly untested on the signed sheet.",
     "Không tính tỷ lệ ngày thường từ mẫu chia theo loại (hãy dùng mẫu ngẫu nhiên); mẫu này để lộ kiểu lỗi hiếm, còn điện thoại thì ghi rõ chưa kiểm vào biên bản ký."
    ],
    [
     "Accept the 20% figure as the true daily failure rate, delay go-live immediately, and spend two extra days testing mobile screens before repeating the same stratified UAT session.",
     "Chấp nhận con số 20% là tỷ lệ lỗi thật hằng ngày, hoãn chạy thử ngay và dành thêm hai ngày kiểm giao diện điện thoại rồi mới chạy lại buổi UAT 30 phiếu chia đều."
    ],
    [
     "Drop the 5 rare-state tickets from the UAT sheet so the pass rate becomes 24 of 25 (96%), and tell the manager mobile browsers are already covered because the page uses standard HTML.",
     "Loại 5 phiếu trạng thái hiếm ra khỏi bảng UAT để tỷ lệ đạt thành 24/25 (96%), rồi báo quản lý là điện thoại coi như đã kiểm vì trang viết bằng HTML chuẩn."
    ],
    [
     "Promise to fix all 6 UAT items plus mobile layout after Monday's launch if the manager signs \"Accepted, with minor changes\" at the bottom of today's acceptance sheet.",
     "Hứa sẽ sửa đủ cả 6 ca UAT cùng giao diện điện thoại sau khi chạy thật vào thứ Hai, miễn quản lý ký \"Nghiệm thu, còn vài sửa đổi nhỏ\" vào cuối biên bản hôm nay."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Random samples measure the error rate on normal traffic, while stratified samples deliberately over-represent rare states so hidden failure modes surface before launch—so computing a daily percentage from stratified UAT results is invalid. Likewise, a risk-based test plan explicitly states what was left untested (like phones nobody uses) and gets sign-off on it, rather than hiding gaps or signing vague \"accepted with minor changes\" notes.",
   "gtVi": "Mẫu ngẫu nhiên dùng để đo tỷ lệ lỗi ngày thường, còn mẫu chia theo loại cố tình lấy dày ca hiếm để phơi bày các kiểu lỗi lạ—vì vậy tính phần trăm lỗi chung từ bộ UAT chia đều là sai. Tương tự, kế hoạch kiểm theo rủi ro luôn ghi rõ phần cố ý bỏ lại (như điện thoại khi không ai dùng) để hai bên ký xác nhận, thay vì giấu hay ký mơ hồ \"còn vài sửa đổi nhỏ\"."
  },
  {
   "ch": 8,
   "nguon": "fde-8-1-chay-o-dau",
   "en": "A small outpatient clinic wants an automated appointment reminder tool. They have two reception PCs (no server room), office internet drops about once a month, and no IT department—only a tech-savvy relative who helps occasionally. To launch on Monday, a teammate suggests running it \"temporarily on my personal cloud server for the pilot.\" What is the right FDE call?",
   "vi": "Một phòng khám nhỏ muốn làm công cụ nhắc lịch hẹn tự động. Họ chỉ có hai máy tính ở quầy (không có phòng máy chủ), mạng văn phòng mỗi tháng rớt một lần, và không có phòng IT—chỉ có một người cháu rành máy tính thỉnh thoảng giúp. Để kịp chạy thứ Hai, đồng nghiệp đề xuất chạy \"tạm trên máy chủ đám mây cá nhân của mình cho đợt thử\". Quyết định FDE nào đúng nhất?",
   "pa": [
    [
     "Refuse personal hosting because \"temporary\" setups stick and leave you owning patient data and night calls; use a small cloud account under the clinic's name and card with signed failure rules.",
     "Từ chối máy riêng vì giải pháp tạm dễ kéo dài khiến bạn gánh rủi ro dữ liệu và trực đêm; dùng tài khoản đám mây nhỏ đứng tên, thẻ phòng khám kèm giấy ký cách xử lý khi hỏng."
    ],
    [
     "Approve the personal cloud server for two weeks only, as long as you add a calendar reminder to migrate the database later once the clinic decides whether it likes the reminder texts.",
     "Đồng ý chạy tạm trên đám mây cá nhân đúng hai tuần, miễn đặt lịch nhắc chuyển CSDL sau khi phòng khám dùng thử và quyết định xem có thích tin nhắc hay không."
    ],
    [
     "Install the reminder tool on one of the reception PCs under the front desk so no cloud billing is needed and patient phone numbers never leave the clinic building.",
     "Cài công cụ nhắc lịch lên một máy tính dưới bàn lễ tân để khỏi tốn phí đám mây và giữ toàn bộ số điện thoại bệnh nhân nằm gọn trong toà nhà phòng khám."
    ],
    [
     "Wait until the clinic buys a dedicated on-premises Linux server and hires a full-time system administrator, because healthcare tools must never run on small cloud accounts.",
     "Chờ tới khi phòng khám mua hẳn máy chủ Linux tại chỗ và tuyển nhân sự quản trị hệ thống toàn thời gian, vì công cụ y tế không bao giờ được chạy trên đám mây nhỏ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Nothing lasts longer than a \"temporary\" deployment on an engineer's personal server: months later you still carry unsigned patient-data risk, the bill, and the night pager. A small cloud account owned and paid by the clinic keeps reminders going even when office internet drops, avoids a PC under the desk getting unplugged, and stays cleanly transferable at handover.",
   "gtVi": "Không gì sống lâu bằng một bản chạy \"tạm\" trên máy riêng của kỹ sư: vài tháng sau bạn vẫn gánh rủi ro dữ liệu bệnh nhân không hợp đồng, tiền máy chủ và ca trực đêm. Một tài khoản đám mây nhỏ đứng tên và trả bằng thẻ phòng khám giúp tin nhắc vẫn chạy khi mạng quầy rớt, tránh bị rút nhầm điện ở quầy và bàn giao gọn gàng."
  },
  {
   "ch": 8,
   "nguon": "fde-8-2-cai-khong-mang",
   "en": "An offline installer script for an air-gapped customer server runs this Node.js logic during an upgrade from <code>1.0</code> to <code>1.1</code>:<pre><code>function install(pkgFiles, defaultFiles, root, ver) {\n  const dest = `${root}/run/${ver}`;\n  if (fs.existsSync(dest)) throw new Error('Version already exists');\n  fs.mkdirSync(dest, { recursive: true });\n  for (const [name, buf] of Object.entries(pkgFiles)) {\n    fs.writeFileSync(`${dest}/${name}`, buf);\n  }\n  for (const [name, buf] of Object.entries(defaultFiles)) {\n    fs.writeFileSync(`${root}/data/${name}`, buf);\n  }\n}</code></pre>Which TWO serious operational failures can this script cause on the customer's machine? (Choose TWO)",
   "vi": "Một script cài đặt không mạng cho máy chủ tách biệt của khách chạy đoạn Node.js sau khi nâng cấp từ bản <code>1.0</code> lên <code>1.1</code>:<pre><code>function install(pkgFiles, defaultFiles, root, ver) {\n  const dest = `${root}/run/${ver}`;\n  if (fs.existsSync(dest)) throw new Error('Version already exists');\n  fs.mkdirSync(dest, { recursive: true });\n  for (const [name, buf] of Object.entries(pkgFiles)) {\n    fs.writeFileSync(`${dest}/${name}`, buf);\n  }\n  for (const [name, buf] of Object.entries(defaultFiles)) {\n    fs.writeFileSync(`${root}/data/${name}`, buf);\n  }\n}</code></pre>Đoạn mã này có thể gây ra HAI sự cố vận hành nghiêm trọng nào trên máy khách? (Chọn HAI)",
   "pa": [
    [
     "A power cut mid-copy leaves a half-written <code>run/1.1</code> folder, so retrying fails with <code>Version already exists</code> instead of atomically renaming from a temp folder last.",
     "Mất điện giữa chừng bỏ lại thư mục <code>run/1.1</code> chép dở nên chạy lại sẽ báo <code>Version already exists</code> thay vì bung vào thư mục tạm rồi đổi tên ở bước cuối."
    ],
    [
     "Writing <code>defaultFiles</code> straight into <code>data/</code> overwrites customer-edited handbooks or label tables instead of copying only missing files and flagging changed defaults.",
     "Ghi thẳng <code>defaultFiles</code> vào <code>data/</code> sẽ đè mất sổ tay hay bảng nhãn khách đã tự sửa, thay vì chỉ chép tệp còn thiếu và báo hỏi khi bản mặc định thay đổi."
    ],
    [
     "Storing code under <code>run/1.1</code> separately from <code>data/</code> breaks rollback because switching back to <code>1.0</code> deletes customer databases unless both share one folder.",
     "Để mã trong <code>run/1.1</code> tách khỏi <code>data/</code> sẽ làm hỏng việc lùi bản vì chuyển về <code>1.0</code> sẽ xoá CSDL khách nếu cả hai không nằm chung một thư mục."
    ],
    [
     "Refusing to reinstall an existing version number is a bug because IT should overwrite <code>run/1.0</code> in place whenever small hotfixes arrive on a USB stick.",
     "Từ chối cài đè lên số phiên bản đã có là lỗi vì IT nên chép đè trực tiếp vào <code>run/1.0</code> mỗi khi có bản vá nhỏ mang tới bằng USB."
    ],
    [
     "Writing files with <code>fs.writeFileSync</code> fails on air-gapped Linux servers because synchronous file writes require an active NTP internet connection for timestamps.",
     "Ghi tệp bằng <code>fs.writeFileSync</code> sẽ lỗi trên máy chủ Linux không mạng vì lệnh ghi đồng bộ cần kết nối internet tới máy chủ giờ NTP để gắn dấu thời gian."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Creating the final <code>run/1.1</code> directory before extraction finishes is non-atomic: a power cut leaves half the files behind and blocks a retry, which is why you extract to <code>run/1.1.tmp</code> and atomically rename it last. Unconditionally copying default files into <code>data/</code> also erases changes the customer's ops lead made after launch. Separating <code>run/</code> from <code>data/</code> and keeping version numbers immutable are good practices, not bugs.",
   "gtVi": "Tạo thư mục đích <code>run/1.1</code> trước khi giải nén xong không mang tính nguyên tử: mất điện giữa chừng sẽ bỏ lại nửa số tệp và chặn lần chạy lại, nên phải bung ra <code>run/1.1.tmp</code> rồi đổi tên ở bước cuối. Ghi đè mọi tệp mặc định vào <code>data/</code> cũng xoá mất công sức chỉnh sửa sổ tay của khách. Tách <code>run/</code> khỏi <code>data/</code> và cấm cài đè cùng số phiên bản là thiết kế đúng, không phải lỗi."
  },
  {
   "ch": 8,
   "nguon": "fde-8-3-bi-mat",
   "en": "On a customer's Linux server without a secrets vault, a Node.js service loads its LLM key once at startup:<pre><code>// config.js (loaded once when process starts)\nconst fs = require('fs');\nconst LLM_KEY = fs.readFileSync('/opt/assistant/secrets/llm.txt', 'utf8').trim();\nmodule.exports = { LLM_KEY };</code></pre>IT plans a routine key rotation during business hours (no leak). What two flaws exist in <code>config.js</code>, and what rotation order keeps requests running with zero failures?",
   "vi": "Trên máy chủ Linux của khách chưa có két bí mật, một dịch vụ Node.js nạp khoá LLM một lần lúc khởi động:<pre><code>// config.js (nạp một lần khi tiến trình chạy)\nconst fs = require('fs');\nconst LLM_KEY = fs.readFileSync('/opt/assistant/secrets/llm.txt', 'utf8').trim();\nmodule.exports = { LLM_KEY };</code></pre>IT sắp thay khoá định kỳ trong giờ làm việc (chưa lộ gì). Đoạn <code>config.js</code> có hai lỗ hổng gì, và thứ tự thay khoá nào giúp không hỏng lượt gọi nào?",
   "pa": [
    [
     "Startup caching forces a restart and missing <code>0600</code> mode checks expose secrets; read per call with permission checks, then rotate: create, swap file, wait until old is idle, revoke.",
     "Nạp một lần buộc phải khởi động lại và thiếu kiểm quyền <code>0600</code> dễ lộ khoá; hãy đọc lại mỗi lần gọi kèm kiểm quyền, rồi thay: tạo mới, ghi tệp, chờ khoá cũ hết gọi, rồi huỷ."
    ],
    [
     "It reads synchronously from disk instead of shell environment variables; export the key globally for all local accounts, and rotate by revoking the old key first so two keys never overlap.",
     "Mã đọc đồng bộ từ đĩa thay vì biến môi trường; hãy khai báo khoá trong hồ sơ chung cho mọi tài khoản trên máy, và thay bằng cách huỷ khoá cũ trước để hai khoá không bao giờ trùng nhau."
    ],
    [
     "Calling <code>.trim()</code> strips bytes needed by Bearer auth, and storing secrets outside git hurts auditability; commit an encrypted key to git and restart after revoking the old key.",
     "Dùng <code>.trim()</code> có thể làm hỏng chuỗi Bearer token và để bí mật ngoài kho git gây khó soát; hãy đưa bản mã hoá vào git rồi khởi động lại máy chủ sau khi đã huỷ khoá cũ."
    ],
    [
     "Reading plain text without hashing first breaks key integrity; store the SHA-256 hash inside <code>llm.txt</code>, keep startup caching for speed, and revoke the old key immediately upon creation.",
     "Đọc tệp chữ thường mà chưa băm khoá dễ hỏng tính toàn vẹn; hãy lưu mã băm SHA-256 trong <code>llm.txt</code>, giữ nạp một lần lúc khởi động cho nhanh, và huỷ khoá cũ ngay khi tạo mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Reading the secret file on each call lets IT swap the file with zero downtime, and checking <code>stat.mode &amp; 0o077</code> stops the service if the file is readable by other local users (like <code>0644</code> instead of <code>0600</code>). During planned rotation, waiting before revoking the old key and checking its last-used timestamp catches any forgotten second script still calling the API—whereas revoking first causes immediate 401 failures.",
   "gtVi": "Đọc tệp khoá mỗi lần cần giúp IT thay tệp mà không phải tắt bật lại dịch vụ, còn kiểm <code>stat.mode &amp; 0o077</code> sẽ chặn chạy nếu tệp để quyền <code>0644</code> cho tài khoản khác trên máy đọc được. Khi thay khoá định kỳ, bước chờ và soi lần gọi cuối trước khi huỷ giúp phát hiện chương trình thứ hai bị quên đang dùng khoá cũ—còn huỷ trước thay sau sẽ làm loạt yêu cầu lỗi 401 ngay."
  },
  {
   "ch": 8,
   "nguon": "fde-8-5-chay-thu-tung-buoc",
   "en": "Your staged rollout helper advises whether to move from Stage 2 (half the team) to Stage 3 (full team):<pre><code>function wilsonUpper(k, n, z = 1.96) {\n  const p = k / n, m = 1 + (z * z) / n;\n  return Math.min(1, (p + (z * z) / (2 * n)) / m + (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / m);\n}\nfunction advise(total, wrong, unchanged) {\n  if (total &amp;&amp; wrong / total &gt; 0.15) return 'STEP_DOWN';\n  if (total &lt; 50) return 'STAY_LOW_N';\n  if (wilsonUpper(wrong, total) &gt; 0.15) return 'STAY_UNCERTAIN';\n  if (unchanged / total &lt; 0.40) return 'STAY_LOW_USE';\n  return 'PROMOTE';\n}\nconsole.log(advise(60, 6, 44));</code></pre>Half the team handled 60 drafts in 3 days: 6 wrong (10%, below the 15% ceiling) and 44 sent unchanged (73%). What does this print, why is it designed that way, and who makes the final call?",
   "vi": "Hàm hỗ trợ triển khai từng bậc sau gợi ý có nên lên từ Bậc 2 (nửa nhóm) sang Bậc 3 (cả nhóm) không:<pre><code>function wilsonUpper(k, n, z = 1.96) {\n  const p = k / n, m = 1 + (z * z) / n;\n  return Math.min(1, (p + (z * z) / (2 * n)) / m + (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / m);\n}\nfunction advise(total, wrong, unchanged) {\n  if (total &amp;&amp; wrong / total &gt; 0.15) return 'STEP_DOWN';\n  if (total &lt; 50) return 'STAY_LOW_N';\n  if (wilsonUpper(wrong, total) &gt; 0.15) return 'STAY_UNCERTAIN';\n  if (unchanged / total &lt; 0.40) return 'STAY_LOW_USE';\n  return 'PROMOTE';\n}\nconsole.log(advise(60, 6, 44));</code></pre>Nửa nhóm đã xử lý 60 câu nháp trong 3 ngày: 6 câu sai (10%, dưới trần 15%) và 44 câu gửi nguyên (73%). Đoạn mã in ra gì, vì sao viết như vậy, và ai là người quyết cuối cùng?",
   "pa": [
    [
     "It prints <code>STAY_UNCERTAIN</code> because at 6/60 the 95% Wilson upper bound is ~20.1% (&gt;15%), and the function only advises while the operations lead decides.",
     "In ra <code>STAY_UNCERTAIN</code> vì với 6/60, cận trên Wilson 95% vẫn tới ~20,1% (&gt;15%), và hàm chỉ gợi ý còn trưởng nhóm mới là người quyết."
    ],
    [
     "It prints <code>PROMOTE</code> because 60 exceeds the 50-draft minimum, 10% is well under the 15% ceiling, and 73% unchanged beats 40%, so the server automatically opens drafts to everyone.",
     "In ra <code>PROMOTE</code> vì 60 đã vượt ngưỡng tối thiểu 50 câu, 10% thấp hơn hẳn trần 15% và 73% gửi nguyên vượt 40%, nên máy chủ tự động mở câu nháp cho cả nhóm."
    ],
    [
     "It prints <code>STEP_DOWN</code> because 6 wrong drafts in three days exceed the daily threshold, and the IT admin must immediately roll the software package back to the previous version.",
     "In ra <code>STEP_DOWN</code> vì 6 câu sai trong ba ngày đã vượt mức cho phép theo ngày, và quản trị IT phải lập tức lùi gói phần mềm về phiên bản trước đó."
    ],
    [
     "It prints <code>STAY_LOW_N</code> because 60 drafts is too small to compute a Wilson interval, so the FDE should expand Stage 2 to the friendliest staff members to gather 200 drafts faster.",
     "In ra <code>STAY_LOW_N</code> vì 60 câu nháp quá ít để tính khoảng Wilson, nên FDE cần mở rộng Bậc 2 cho các nhân viên nhiệt tình nhất để gom nhanh đủ 200 câu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Running <code>wilsonUpper(6, 60)</code> gives 0.201 (20.1%), which is above the 0.15 ceiling—so even though the point estimate is 10%, the true error rate could still exceed 15% on a sample of 60. The script deliberately returns <code>STAY_UNCERTAIN</code> to avoid trusting noisy small samples, and it never auto-promotes: the team lead makes the decision and writes it to <code>bac.json</code>. Also, Stage 2 should include a skeptic rather than only enthusiastic early fans.",
   "gtVi": "Chạy <code>wilsonUpper(6, 60)</code> cho ra 0,201 (20,1%), cao hơn trần 15%—nên dù tỷ lệ đo được là 10%, tỷ lệ lỗi thật vẫn có thể vượt 15% với mẫu 60 câu. Hàm cố ý trả về <code>STAY_UNCERTAIN</code> để không tin vào con số nhỏ dễ nhiễu, và nó không tự lên bậc: trưởng nhóm là người quyết và cập nhật tệp <code>bac.json</code>. Ngoài ra, Bậc 2 nên chọn người hoài nghi chứ không chỉ chọn người thích công cụ."
  },
  {
   "ch": 8,
   "nguon": "fde-8-7-runbook",
   "en": "You review a colleague's operations script and runbook for a customer's SQLite-backed approval desk. The script prints <code>Started OK</code> as soon as <code>GET /</code> returns HTTP 200, and silently creates a fresh empty <code>desk.db</code> on startup if the file is missing—even when <code>backups/desk-*.db</code> exists. Meanwhile, step 2 of the runbook says: \"Check that the service is healthy; if necessary, restart.\" Which revision fixes the real operational hazards?",
   "vi": "Bạn soát script vận hành và sổ tay cho trang duyệt phiếu dùng SQLite ở chỗ khách. Script in <code>Started OK</code> ngay khi <code>GET /</code> trả HTTP 200, và tự tạo tệp <code>desk.db</code> trống nếu không thấy tệp—kể cả khi thư mục <code>backups/desk-*.db</code> vẫn có bản sao. Còn mục 2 sổ tay ghi: \"Kiểm tra xem dịch vụ có ổn không; nếu cần thì khởi động lại.\" Cách sửa nào loại bỏ đúng các rủi ro vận hành thật?",
   "pa": [
    [
     "Verify a data endpoint like <code>/api/queue</code> on startup, refuse to boot if <code>desk.db</code> is missing while backups exist, and rewrite steps as exact \"Type / See\" pairs tested by IT.",
     "Kiểm tra endpoint dữ liệu như <code>/api/queue</code> lúc bật, cấm chạy nếu mất <code>desk.db</code> mà còn bản sao lưu, và viết sổ tay theo cặp \"Gõ / Thấy\" để IT tự thử."
    ],
    [
     "Keep auto-creating <code>desk.db</code> so agents never face downtime at 08:00, host the runbook in the company's cloud wiki for easy editing, and keep <code>GET /</code> as the health check to avoid database load.",
     "Giữ cơ chế tự tạo <code>desk.db</code> để nhân viên không bị gián đoạn lúc 08:00, đặt sổ tay trên wiki đám mây của công ty cho dễ cập nhật, và giữ kiểm tra <code>GET /</code> để tránh tải lên CSDL."
    ],
    [
     "Add a five-page architecture appendix to the runbook explaining SQLite internals so IT understands how to diagnose errors at night, and only test the runbook with an automated script.",
     "Thêm phụ lục kiến trúc năm trang vào sổ tay giải thích cách SQLite hoạt động để IT tự chẩn đoán lỗi ban đêm, và chỉ cần kiểm sổ tay bằng script tự động."
    ],
    [
     "Delete the corrupted <code>desk.db</code> immediately inside the restore script to save disk space, and remove the backup check from startup so restarts finish in under one second.",
     "Xoá ngay tệp <code>desk.db</code> bị hỏng trong lệnh khôi phục để tiết kiệm dung lượng đĩa, và bỏ bước kiểm tra bản sao lưu lúc bật để khởi động lại dưới một giây."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>GET /</code> only proves an HTML file was served—the page can still show an empty list if the DB schema or file is broken—and auto-creating an empty <code>desk.db</code> when backups exist causes already-answered tickets to reappear as brand new. Runbook lines with vague words like \"check\" or \"if necessary\" fail at 21:40; every step must state exact commands and expected outputs, printed on paper and verified both by script and by an unassisted IT drill.",
   "gtVi": "<code>GET /</code> chỉ chứng minh tệp HTML mở ra chứ không chắc đọc được danh sách phiếu, còn tự tạo <code>desk.db</code> rỗng khi vẫn có bản sao lưu sẽ làm các phiếu đã trả lời hiện lại từ đầu. Các câu mơ hồ như \"kiểm tra\" hay \"nếu cần\" rất dễ gây rối lúc 21:40; sổ tay phải ghi rõ \"gõ gì / thấy gì\", in giấy dán tại chỗ, và kiểm bằng cả script lẫn cho IT tự làm thử không gợi ý."
  },
  {
   "ch": 9,
   "nguon": "fde-9-1-demo",
   "en": "Before a 5-minute demo to win the owner's sign-off for a full-team rollout, you run a script on your draft talk:<pre><code>Intro         17s / 20s  (longest sentence: 58 words)\nArchitecture  59s / 60s  (longest sentence: 36 words, 7 system boxes)\nButton tour   49s / 60s  (longest sentence: 30 words)\nClosing        5s / 20s  (\"Thank you for listening.\")\nTotal: 2m 10s / 2m 40s</code></pre>Every section is under time, yet why will this demo fail to win a decision, and how should you rebuild it?",
   "vi": "Trước buổi demo 5 phút để xin giám đốc gật đầu mở trợ lý cho cả nhóm, bạn chạy chương trình đo kịch bản nháp:<pre><code>Giới thiệu    17s / 20s  (câu dài nhất: 58 chữ)\nKiến trúc     59s / 60s  (câu dài nhất: 36 chữ, 7 khối hệ thống)\nLướt các nút  49s / 60s  (câu dài nhất: 30 chữ)\nKết            5s / 20s  (\"Cảm ơn mọi người đã lắng nghe.\")\nTổng: 2 phút 10 / 2 phút 40</code></pre>Mục nào cũng đúng giờ, nhưng vì sao buổi demo này khó lấy được quyết định và bạn nên dựng lại thế nào?",
   "pa": [
    [
     "It burns opening minutes on architecture and long sentences with no closing ask; start from a yes/no decision, open with one painful real ticket, show a deliberate refusal, and name limits.",
     "Kịch bản phí phút đầu cho kiến trúc, câu dài và thiếu câu chốt; hãy viết câu hỏi có/không trước, mở bằng một phiếu thật gây đau, cố ý để máy từ chối và tự nêu giới hạn."
    ],
    [
     "The total speaking time of 2 minutes 10 seconds is too short for a 5-minute slot; expand the architecture section with evaluation metrics and live log tables so there is zero awkward silence during the presentation.",
     "Tổng thời gian nói 2 phút 10 giây quá ngắn cho khung 5 phút; hãy kéo dài phần kiến trúc bằng bảng chỉ số đánh giá và nhật ký trực tiếp để không có khoảng im lặng ngại ngùng nào."
    ],
    [
     "Showing a button tour without hiding the tool's limits is risky; keep the 7-box diagram for credibility, polish every flow so no refusal warning ever appears on screen, and end by asking \"Does anyone have questions?\"",
     "Lướt giao diện mà không giấu nhược điểm rất rủi ro; hãy giữ sơ đồ 7 khối để tạo uy tín, chọn phiếu mượt để màn hình không bao giờ hiện cảnh báo từ chối, rồi kết bằng \"Mọi người có câu hỏi gì không?\""
    ],
    [
     "Running a timing script is unnecessary because live demos always drift; discard the script, improvise around whichever live ticket arrives first, and debug live if the screen freezes.",
     "Đo kịch bản trước là không cần thiết vì demo thật luôn thay đổi; hãy bỏ kịch bản, ứng biến theo phiếu mới nhất vừa tới, và sửa lỗi trực tiếp nếu màn hình bị treo."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A decision demo starts from the last sentence—the exact yes/no question you need answered—and cuts everything irrelevant to that choice, especially internal architecture boxes. Showing a real ticket they recognize, deliberately triggering a guardrail refusal, naming limits yourself, and leaving roughly half the speaking slot as quiet reading time builds far more trust than filling all five minutes with jargon.",
   "gtVi": "Buổi demo giúp ra quyết định phải bắt đầu từ câu cuối—đúng câu hỏi có/không cần khách chốt—và bỏ hết thứ không phục vụ câu đó, nhất là sơ đồ kiến trúc. Mở bằng một phiếu thật họ từng khổ, cố ý cho công cụ từ chối một lỗi, tự chỉ ra giới hạn và chừa khoảng lặng để người xem đọc màn hình tạo lòng tin mạnh hơn nhiều so với nói kín 5 phút toàn thuật ngữ."
  },
  {
   "ch": 9,
   "nguon": "fde-9-2-cap-nhat-tuan",
   "en": "For three weeks, an FDE emails the same one-page technical status update marked \"All on track\" to the company owner, the support team lead, and the IT admin. Internally, the FDE knows a key integration is likely to slip past Friday. Meanwhile, the owner stops reading after line 2, the support lead misses which tickets failed, and IT notices a SIM-card request three days late. How should you fix this communication setup?",
   "vi": "Ba tuần liền, một FDE gửi cùng một email kỹ thuật dài một trang gắn nhãn \"Đúng tiến độ\" cho giám đốc, trưởng nhóm hỗ trợ và quản trị IT. Thực tế bên trong, FDE biết phần tích hợp chính nhiều khả năng trễ hạn thứ Sáu. Cùng lúc đó, giám đốc không đọc quá dòng 2, trưởng nhóm bỏ sót số phiếu lỗi, còn IT tới ba ngày sau mới thấy yêu cầu mua SIM. Bạn nên sửa cách báo cáo này thế nào?",
   "pa": [
    [
     "Drop the green \"watermelon\" label, warn as soon as finishing on time would surprise you, and pull one shared set of numbers into three short role-specific notes posted in a shared place.",
     "Bỏ kiểu \"dưa hấu\" xanh vỏ đỏ lòng, báo sớm ngay khi thấy kịp hạn mới là lạ, và lấy từ một bộ số duy nhất viết ba tin ngắn đúng nhu cầu từng người rồi đặt chung một chỗ."
    ],
    [
     "Keep sending one identical message so nobody suspects different facts, move the schedule warning into a polite footnote until Friday morning when you are 100% sure, and bold the SIM request in paragraph four.",
     "Vẫn gửi đúng một bản giống hệt để không ai nghi lệch số liệu, để cảnh báo trễ hạn ở ghi chú cuối trang tới sáng thứ Sáu khi chắc chắn 100%, và in đậm yêu cầu mua SIM ở đoạn bốn."
    ],
    [
     "Send three separate private messages with rounded optimistic numbers for the owner and raw unedited error logs for IT, and never let the three stakeholders read each other's updates.",
     "Gửi ba tin riêng tư với con số làm tròn lạc quan hơn cho giám đốc và nhật ký lỗi thô cho IT, đồng thời không cho ba bên xem bản cập nhật của nhau để tránh hiểu lầm."
    ],
    [
     "Replace weekly written updates with a shared BI dashboard link and let each manager check their own metrics whenever they have time, since charts stay automatically up to date.",
     "Thay hẳn cập nhật chữ hằng tuần bằng đường link trang biểu đồ chung để mỗi quản lý tự mở xem lúc rảnh, vì biểu đồ tự cập nhật nên không ai phải đọc email."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A \"watermelon\" report (green outside, red inside) destroys trust when a known slip suddenly explodes on Friday—warn early as soon as making the deadline would surprise you. Pulling from one single source of numbers into three short, role-specific messages (visible in a shared place so there are different formats, never different truths) ensures each reader gets what they need in the first two lines.",
   "gtVi": "Báo cáo \"quả dưa hấu\" (ngoài xanh trong đỏ) phá hỏng lòng tin khi chuyện trễ hạn nổ ra đột ngột vào chiều thứ Sáu—hãy báo sớm ngay khi thấy kịp hạn là điều đáng ngạc nhiên. Lấy từ một bộ số duy nhất để viết ba tin ngắn đúng nhu cầu từng người đọc (và để chung một chỗ để khác cách viết chứ không khác sự thật) giúp ai cũng thấy ngay việc của mình."
  },
  {
   "ch": 9,
   "nguon": "fde-9-3-hop",
   "en": "A warehouse supervisor blames customer care for calling drivers constantly and delaying routes; the customer-care lead blames the warehouse for missing parcel scans. Both expect you to run a 30-minute alignment meeting tomorrow. Which preparation and meeting plan best prevents a shouting match and produces real action?",
   "vi": "Trưởng kho đổ lỗi cho bộ phận chăm sóc khách gọi tài xế liên tục làm trễ chuyến; trưởng nhóm chăm sóc khách lại trách kho không chịu quét mã đơn. Cả hai chờ bạn dẫn buổi họp 30 phút vào ngày mai. Cách chuẩn bị và điều phối nào giúp tránh cãi vã và chốt được việc làm thật?",
   "pa": [
    [
     "Meet each lead privately first to pick neutral process metrics (no individual names), preview the shared table separately the day before, meet at the warehouse, and send same-day action items.",
     "Gặp riêng từng người tại chỗ làm trước để chọn số quy trình trung lập (không nêu tên ai), cho xem bảng chung từ hôm trước, họp tại kho và gửi việc hẹn trong ngày."
    ],
    [
     "Reveal the full data table for the first time inside a conference room with the CEO present, including a breakdown of calls per support agent and missed scans per driver so everyone sees exactly who is underperforming.",
     "Công bố trọn bộ số liệu lần đầu tiên ngay trong phòng họp có mặt giám đốc, kèm cột số cuộc gọi theo từng nhân viên hỗ trợ và số đơn sót quét theo từng tài xế để thấy rõ ai đang làm yếu."
    ],
    [
     "Ask the operations director to issue a written rule requiring hourly summary calls and mandatory door scans before the meeting, so the 30 minutes can focus purely on signing the new policy.",
     "Nhờ giám đốc vận hành ban hành trước quy định bắt buộc mỗi giờ chỉ gọi một lần và quét đủ tại cửa, để 30 phút họp chỉ tập trung ký cam kết thực hiện quy định mới."
    ],
    [
     "Cancel the joint meeting and send each lead a separate spreadsheet proving where the other department is wrong, because putting two angry managers in the same room rarely ends well.",
     "Huỷ buổi họp chung rồi gửi riêng cho từng trưởng bộ phận một bảng tính chỉ ra chỗ sai của bên kia, vì để hai quản lý đang bực ngồi cùng phòng hiếm khi có kết quả tốt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Visiting both \"kitchens\" privately lets each side pick the metric they believe proves their case, so neither can call the shared table biased, and previewing the numbers privately the day before avoids ambushing anyone in public. Neutral process metrics (never individual blame columns) plus meeting at the warehouse where the support lead can see freezing phones firsthand turn blame into concrete, same-day action items.",
   "gtVi": "Gặp riêng từng bên trước giúp mỗi người tự chọn con số họ tin sẽ bảo vệ mình, nên không ai chê bảng chung là thiên vị, và cho xem riêng từ hôm trước tránh cảnh bị bất ngờ trước mặt người khác. Con số trung lập về quy trình (không nêu tên cá nhân) cùng việc họp ngay tại kho để bên hỗ trợ thấy tận mắt máy quét bị treo giúp biến đổ lỗi thành đầu việc rõ người, rõ hạn."
  },
  {
   "ch": 9,
   "nguon": "fde-9-6-nguoi-khong-muon-doi",
   "en": "A veteran support agent who rarely uses AI drafts agrees to edit 10 drafts until she is willing to sign her name. Her edits show she always adds the shop's name at the start, replaces dates like <code>23/11</code> with <code>last night</code> or <code>today</code>, and signs her name at the end. A colleague proposes: (1) passing the shop name into the LLM prompt, (2) generating <code>last night</code> / <code>today</code> during the morning batch job, and (3) auto-appending her signature. What is the right technical and team response?",
   "vi": "Một nhân viên hỗ trợ kỳ cựu vốn ít dùng câu nháp đồng ý sửa 10 câu nháp tới khi chị dám ký tên. So sánh cho thấy chị luôn chào bằng tên shop, đổi ngày kiểu <code>23/11</code> thành <code>tối qua</code> hay <code>hôm nay</code>, và ký tên mình ở cuối. Đồng nghiệp đề xuất: (1) đưa tên shop vào lời hỏi LLM, (2) sinh sẵn chữ <code>tối qua</code> / <code>hôm nay</code> lúc chạy lô sáng, và (3) tự động ghép chữ ký của chị. Hướng xử lý kỹ thuật và phối hợp nào là đúng?",
   "pa": [
    [
     "Prepend the shop name locally (not in the LLM prompt), compute <code>last night</code> when the ticket opens, refuse auto-signing with a clear reason, and ask the team lead to credit her greeting.",
     "Ghép tên shop cục bộ (không gửi LLM), tính chữ <code>tối qua</code> đúng lúc mở phiếu, từ chối ký tự động kèm lý do, và nhờ trưởng nhóm ghi công lời chào của chị."
    ],
    [
     "Implement all three shortcuts right away so the veteran saves maximum keystrokes, and report her adoption percentage to the director each Friday to encourage the rest of the team.",
     "Làm ngay cả ba tiện ích để nhân viên kỳ cựu đỡ gõ nhiều nhất có thể, rồi báo cáo tỷ lệ dùng nháp của riêng chị cho giám đốc mỗi thứ Sáu nhằm khích lệ cả nhóm."
    ],
    [
     "Pass the shop name into the LLM prompt so its tone sounds warmer, bake relative dates into the morning batch JSON, and skip her signature entirely to keep replies uniform across agents.",
     "Đưa tên shop vào lời hỏi LLM để giọng văn tự nhiên hơn, ghi sẵn ngày tương đối vào tệp JSON chạy lô sáng, và bỏ hẳn phần ký tên để câu trả lời giữa các nhân viên giống nhau."
    ],
    [
     "Ask the director to require her to press \"Send unchanged\" on at least 70% of drafts, because customizing the tool around one skeptical employee's habits creates unnecessary maintenance debt.",
     "Nhờ giám đốc yêu cầu chị bấm \"Gửi nguyên\" ít nhất 70% câu nháp, vì sửa công cụ chạy theo thói quen riêng của một nhân viên hoài nghi sẽ tạo gánh nặng bảo trì không đáng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prepending the shop name locally keeps PII out of external LLM calls, while computing relative dates at ticket-open time prevents a draft generated yesterday from lying when sent the next morning. Refusing to auto-append her signature is equally important: a personal signature only means something if she actively puts it on text she read, and explaining that principle earns more respect than saying yes to everything.",
   "gtVi": "Ghép tên shop bằng mã cục bộ vẫn giữ kín tên khách trước LLM ngoài, còn tính chữ \"tối qua\"/\"hôm nay\" đúng lúc mở phiếu giúp câu nháp soạn hôm trước không biến thành nói dối khi gửi vào hôm sau. Từ chối ký tên tự động cũng rất quan trọng: chữ ký chỉ còn giá trị khi chính chị đặt dưới câu mình đã đọc, và nói rõ lý do đó giúp chị nể hơn là gật đầu hết."
  },
  {
   "ch": 10,
   "nguon": "fde-10-1-dao-tao",
   "en": "To make sure the one-page staff guide never references nonexistent buttons after UI updates, an engineer writes this Node.js check:<pre><code>const html = '&lt;title&gt;Approve queue&lt;/title&gt;&lt;button&gt;Send&lt;/button&gt;&lt;button&gt;Discard&lt;/button&gt;';\nconst guide = 'Read the facts, check the draft, then press \"Approve\".';\nfunction checkGuide(text, pageHtml) {\n  const missing = [];\n  for (const m of text.matchAll(/press \"(.+?)\"/gi)) {\n    if (!pageHtml.includes(m[1])) missing.push(m[1]);\n  }\n  return missing;\n}\nconsole.log(checkGuide(guide, html)); // []</code></pre>Why did <code>checkGuide</code> return <code>[]</code> despite the wrong button name, and what else makes staff handover training stick?",
   "vi": "Để đảm bảo tờ hướng dẫn một trang không gọi nhầm nút bấm sau khi sửa giao diện, một kỹ sư viết đoạn kiểm tra Node.js sau:<pre><code>const html = '&lt;title&gt;Duyệt phiếu&lt;/title&gt;&lt;button&gt;Gửi&lt;/button&gt;&lt;button&gt;Bỏ nháp&lt;/button&gt;';\nconst guide = 'Đọc thông tin, đọc câu nháp, rồi bấm «Duyệt».';\nfunction checkGuide(text, pageHtml) {\n  const missing = [];\n  for (const m of text.matchAll(/bấm «(.+?)»/gi)) {\n    if (!pageHtml.includes(m[1])) missing.push(m[1]);\n  }\n  return missing;\n}\nconsole.log(checkGuide(guide, html)); // []</code></pre>Vì sao <code>checkGuide</code> trả về <code>[]</code> dù tên nút bị sai, và cần làm gì thêm để việc dạy nhân viên ở lại có hiệu quả thật?",
   "pa": [
    [
     "<code>pageHtml.includes()</code> matched the <code>&lt;title&gt;</code> instead of real <code>&lt;button&gt;</code> labels; parse actual buttons (including JS labels) and teach via 5 practice tickets led by a power user.",
     "<code>pageHtml.includes()</code> khớp nhầm thẻ <code>&lt;title&gt;</code> thay vì nhãn <code>&lt;button&gt;</code>; hãy trích riêng nhãn nút (gồm chữ đổi bằng JS) và dạy bằng 5 phiếu tập qua người rành trong nhóm."
    ],
    [
     "<code>matchAll()</code> stopped after the first regex capture because the string lacked the multiline flag; add the <code>m</code> flag, and give a 40-minute slide lecture ending with \"Any questions?\" so staff memorize every feature.",
     "<code>matchAll()</code> dừng sau kết quả đầu tiên vì thiếu cờ nhiều dòng; hãy thêm cờ <code>m</code>, rồi giảng slide 40 phút và kết bằng câu \"Có ai hỏi gì không?\" để nhân viên nhớ hết mọi tính năng."
    ],
    [
     "<code>checkGuide</code> passed because HTML tags are case-insensitive in browsers; convert both strings to lowercase before comparing, and combine staff and team-lead instructions into one thorough 8-page reference manual.",
     "<code>checkGuide</code> bỏ lọt vì thẻ HTML không phân biệt hoa thường; hãy đổi cả hai chuỗi về chữ thường trước khi so, rồi gộp hướng dẫn cho nhân viên và trưởng nhóm vào một tài liệu đầy đủ 8 trang."
    ],
    [
     "Checking UI strings by code is too brittle for real handover; remove automated checks and have the FDE personally sit beside every new hire for their first week instead of delegating training.",
     "Kiểm chữ giao diện bằng mã quá dễ gãy khi bàn giao; hãy bỏ phép kiểm tự động và để chính FDE trực tiếp kèm từng nhân viên mới suốt tuần đầu thay vì giao việc dạy cho đồng nghiệp bên khách."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Searching the entire raw HTML matched the word inside <code>&lt;title&gt;</code>, which is not a clickable button—just as the course's first doc-checker missed \"Approve\" until it extracted actual <code>&lt;button&gt;</code> elements and dynamic JS toggle labels. Effective handover training also splits staff vs. team-lead guides into separate 1-page sheets organized by moments, uses 5 real-reaction practice tickets on a safe copy, and trains an internal power user to teach colleagues.",
   "gtVi": "Tìm trên toàn bộ chuỗi HTML đã khớp nhầm chữ nằm trong thẻ <code>&lt;title&gt;</code>, không phải nút bấm—chỉ trích riêng nội dung thẻ <code>&lt;button&gt;</code> và chữ nút đổi động bằng JS mới bắt đúng lỗi. Dạy người ở lại cũng cần tách hai trang giấy riêng (nhân viên và trưởng nhóm) xếp theo tình huống kẹt, dùng 5 phiếu tập đủ phản ứng trên bản sao an toàn, và dạy người rành trong nhóm để họ kèm lại đồng nghiệp."
  },
  {
   "ch": 10,
   "nguon": "fde-10-2-co-dung-that-khong",
   "en": "Two months after handover to a 4-person support team, you send a 1-to-5 satisfaction survey and get an average score of 4.6. Meanwhile, logs show drafts sent unchanged in under 8 seconds rose from 3% to 30%. A manager proposes adding a popup asking \"Have you really read this draft?\" before every send. What is wrong with both the survey and the popup, and what works better?",
   "vi": "Hai tháng sau bàn giao cho nhóm hỗ trợ bốn người, bạn gửi phiếu khảo sát mức hài lòng thang 1 tới 5 và nhận điểm trung bình 4,6. Trong khi đó, nhật ký cho thấy tỷ lệ câu nháp gửi nguyên dưới 8 giây tăng từ 3% lên 30%. Quản lý đề xuất thêm hộp thoại hỏi \"Bạn đã đọc kỹ chưa?\" trước mỗi lần gửi. Cả khảo sát lẫn hộp thoại đó yếu ở đâu, và cách nào hiệu quả hơn?",
   "pa": [
    [
     "Surveys measure politeness (ask when they last threw a draft away) and routine popups get clicked away; review a real slipped error together and ask \"right or wrong, why?\" once a day.",
     "Khảo sát chỉ đo sự quý mến (hãy hỏi lần cuối họ bỏ nháp) còn hộp thoại lặp sẽ bị bấm tắt; hãy xem chung một ca sai thật và mỗi ngày hỏi \"đúng hay sai, vì sao?\" ở một câu."
    ],
    [
     "The 4.6 score confirms strong adoption and faster clicks prove agents have mastered the tool; skip the popup and lower the reading threshold from 8 seconds to 3 seconds so the report stays green.",
     "Điểm 4,6 khẳng định mọi người dùng rất tốt và bấm nhanh chứng tỏ nhân viên đã quen tay; hãy bỏ hộp thoại và hạ ngưỡng đọc từ 8 giây xuống 3 giây để báo cáo giữ màu xanh."
    ],
    [
     "Keep the satisfaction survey every Friday for trend tracking, and replace the popup with a per-agent leaderboard showing who spends the fewest seconds per draft so the manager can coach slow readers.",
     "Giữ phiếu khảo sát mỗi thứ Sáu để theo dõi xu hướng, và thay hộp thoại bằng bảng xếp hạng theo từng nhân viên xem ai nhìn nháp ít giây nhất để quản lý nhắc nhở riêng."
    ],
    [
     "A popup works only if paired with a mandatory 10-second countdown timer locking the Send button on every single ticket, and the survey should be expanded to 20 questions.",
     "Hộp thoại chỉ có tác dụng nếu gắn thêm đồng hồ đếm ngược 10 giây khoá nút Gửi trên mọi phiếu, đồng thời mở rộng phiếu khảo sát lên 20 câu hỏi chi tiết."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With four friendly users, a 1-to-5 survey measures whether they like you rather than whether they still read drafts; asking about the last time they rejected a draft immediately exposes rubber-stamping. Similarly, a routine \"Did you read this?\" modal becomes muscle memory within two days, whereas walking through a real slipped mistake and occasionally prompting a brief \"right or wrong, why?\" check restores real attention.",
   "gtVi": "Với bốn nhân viên dễ mến, khảo sát 1 tới 5 chủ yếu đo xem họ có quý bạn không chứ không đo họ có còn đọc câu nháp; hỏi cụ thể lần gần nhất họ bỏ một câu nháp sẽ lộ ngay ai đang bấm đại. Tương tự, hộp thoại \"đã đọc chưa?\" lặp lại mọi phiếu sẽ thành phản xạ bấm tắt sau hai ngày, còn đưa một ca sai thật ra xem chung và hỏi kiểm đột xuất một câu mỗi ngày mới kéo lại sự chú ý."
  },
  {
   "ch": 10,
   "nguon": "fde-10-3-ban-giao",
   "en": "To maintain off-disk backups after handover, an IT script copies the latest SQLite backup and <code>settings.zip</code> to <code>/media/usb-backup</code> every Friday and runs <code>PRAGMA integrity_check</code> there. Three months later, the server's main drive dies—and IT discovers the USB stick had been unplugged for weeks while Linux quietly wrote every \"off-disk\" copy into an empty directory on the same failing drive. Which TWO safeguards prevent this failure and prove real recoverability? (Choose TWO)",
   "vi": "Để giữ bản sao lưu ở nơi thứ hai sau bàn giao, script của IT mỗi thứ Sáu chép bản SQLite mới nhất và <code>settings.zip</code> vào <code>/media/usb-backup</code> rồi chạy <code>PRAGMA integrity_check</code> tại đó. Ba tháng sau ổ đĩa chính máy chủ chết hẳn—và IT phát hiện ổ USB đã bị rút từ mấy tuần trước, còn Linux cứ lặng lẽ chép mọi bản sao vào đúng thư mục trống trên ổ đĩa sắp hỏng đó. HAI biện pháp nào ngăn được sự cố này và chứng minh khôi phục được thật? (Chọn HAI)",
   "pa": [
    [
     "Compare filesystem device IDs (<code>fs.statSync(dest).dev === fs.statSync(backupDir).dev</code>) and fail loudly whenever both folders sit on the same disk.",
     "So sánh mã thiết bị ổ đĩa (<code>fs.statSync(dest).dev === fs.statSync(backupDir).dev</code>) và báo lỗi ngay nếu cả hai thư mục nằm chung một ổ đĩa."
    ],
    [
     "Practice a full rebuild into an empty folder from only the encrypted USB stick (installing, unpacking <code>settings.zip</code>, reconnecting source DB, and re-verifying after remount).",
     "Diễn tập dựng lại trong thư mục trống chỉ từ ổ USB đã mã hoá (cài gói, bung <code>settings.zip</code>, nối lại CSDL gốc, và tháo cắm lại ổ USB để kiểm tra lại)."
    ],
    [
     "Switch the copy step from SQLite's online backup API to a shell <code>cp</code> command while the web page is live so the operating system bypasses folder caching.",
     "Đổi bước sao lưu từ API backup của SQLite sang lệnh <code>cp</code> lúc trang web đang chạy để hệ điều hành bỏ qua lớp đệm thư mục."
    ],
    [
     "Store the USB backup unencrypted without any 90-day deletion rule so anyone in the office can recover historical tickets quickly if the IT admin is away.",
     "Để bản sao lưu trên USB không mã hoá và bỏ quy định xoá sau 90 ngày để bất kỳ ai trong văn phòng cũng khôi phục nhanh phiếu cũ khi IT nghỉ phép."
    ],
    [
     "Skip checking the destination file after copying as long as <code>PRAGMA integrity_check</code> already passed on the local backup folder before the copy started.",
     "Bỏ bước mở kiểm tra tệp ở thư mục đích sau khi chép, miễn là <code>PRAGMA integrity_check</code> đã chạy đạt trên thư mục sao lưu nội bộ trước khi chép."
    ]
   ],
   "so_dung": 2,
   "gtEn": "On Linux, a mount-point directory like <code>/media/usb-backup</code> can still exist when nothing is mounted, so checking <code>st_dev</code> catches same-disk copies immediately. A copy nobody has rebuilt from is only a hope: practicing a full restore into an empty folder (including customer-edited settings, source DB reconnection, and an unmount/remount check against OS page cache) proves recovery actually works before handover.",
   "gtVi": "Trên Linux, thư mục gắn ổ như <code>/media/usb-backup</code> vẫn tồn tại dù chưa cắm ổ, nên so sánh <code>st_dev</code> sẽ bắt ngay lỗi chép đè lên cùng một ổ đĩa. Bản sao chưa từng dựng lại chỉ là niềm hy vọng: tự diễn tập dựng lại trong thư mục trống (gồm tệp cài đặt khách đã sửa, nối lại CSDL gốc và tháo cắm lại ổ để tránh đọc nhầm RAM cache) mới chứng minh khôi phục được thật."
  },
  {
   "ch": 10,
   "nguon": "fde-10-5-phan-hoi-san-pham",
   "en": "During a review meeting, a customer's operations director asks: \"We really need custom queue filters—will your product team include that in next month's release?\" Separately, you want to report a real field issue (one depot sent stale scans, forcing a code patch to pause drafts just for that depot) to your company's 6-person product team. What is the right way to handle both?",
   "vi": "Trong buổi rà soát, giám đốc vận hành bên khách hỏi: \"Bên anh cần bộ lọc tuỳ biến cho danh sách phiếu—tháng tới nhóm sản phẩm bên em có đưa vào bản mới không?\" Ở chiều về công ty, bạn muốn gửi một phát hiện thực địa (một kho gửi lượt quét trễ khiến bạn phải vá mã để tạm tắt nháp riêng cho kho đó) cho nhóm sản phẩm sáu người. Xử lý cả hai việc thế nào là đúng nghề FDE?",
   "pa": [
    [
     "Never promise for the product team (ask what happened and say whom you will ask); in the 1-page product note give counts, cost, unknowns, and your workaround—leaving design to them.",
     "Đừng hứa hộ nhóm sản phẩm (hỏi chuyện gì xảy ra và nói rõ sẽ hỏi ai); trong ghi chú một trang gửi sản phẩm, nêu tần suất, chi phí, điều chưa biết và cách làm tạm—để họ thiết kế."
    ],
    [
     "Tell the director \"almost certainly next month\" to keep momentum high, and send the product team a complete wireframe mockup of the exact per-depot toggle button so they can build it faster.",
     "Trả lời giám đốc \"chắc chắn tháng tới có\" để giữ không khí tốt, rồi gửi nhóm sản phẩm bản vẽ chi tiết đúng cái nút tắt mở từng kho để họ lập trình cho nhanh."
    ],
    [
     "Tell the director you will add custom filters yourself tonight in a customer-only fork, and forward every minor customer wish (including button colors) to the product team so nothing gets lost.",
     "Báo giám đốc tối nay bạn sẽ tự viết bộ lọc trên nhánh mã riêng cho khách, đồng thời chuyển toàn bộ mọi mong muốn nhỏ (kể cả màu nút bấm) cho nhóm sản phẩm khỏi sót."
    ],
    [
     "Leave \"what I do not know\" out of the product note so the request looks stronger, and if the product team says \"not this quarter\", push back with \"but my customer is paying a lot.\"",
     "Bỏ mục \"điều chưa biết\" khỏi ghi chú gửi sản phẩm để yêu cầu có sức nặng hơn, và nếu nhóm sản phẩm bảo \"quý này chưa làm\" thì nhấn mạnh \"nhưng khách của em trả nhiều tiền\"."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Promising a roadmap feature you do not control turns \"I think so\" into \"you promised\" next month; ask what happened (\"last Monday I couldn't find one ticket\") and only commit to asking the product team. A strong 1-page product note brings evidence, frequency, cost, honest gaps (\"what I do not know\"), and the workaround while leaving design to the product engineers—and when they say no, you ask what it lost against and what condition would promote it.",
   "gtVi": "Hứa hộ nhóm sản phẩm dễ biến câu \"chắc là có\" thành \"em hứa rồi\" ở tháng sau; hãy hỏi chuyện gì đã xảy ra (ví dụ hôm thứ Hai không tìm thấy một phiếu) và chỉ hứa sẽ đi hỏi đúng người. Ghi chú một trang hiệu quả phải đưa sự thật, tần suất, cái giá phải trả, điều chưa biết và cách làm tạm, để thiết kế cho nhóm sản phẩm—và nếu bị từ chối thì hỏi nó thua ưu tiên nào cùng điều kiện để được làm."
  },
  {
   "ch": 11,
   "nguon": "fde-11-1-tan-cong-qua-phieu",
   "en": "To block a fully compromised LLM from smuggling phishing prompts past a tired agent, an engineer writes this JavaScript allowlist check:<pre><code>const allowed = new Set(['don', 'chua', 'co', 'shop', 'xem', 'app']);\nfunction findUnknown(draft) {\n  const words = draft.toLowerCase().match(/[a-zà-ỹđ]+/g) || [];\n  return words.filter((w) =&gt; !allowed.has(w));\n}\n// Test 1: \"Don chua co. Shop xem 𝐦𝐚𝐭 𝐤𝐡𝐚𝐮.\" (bold Unicode letters)\n// Test 2: \"Don chua co. Shop xem shop.app.\"</code></pre>What does <code>findUnknown</code> return on Tests 1 and 2, and how should you harden it?",
   "vi": "Để chặn trường hợp mô hình LLM bị chiếm hoàn toàn lén nhét câu lừa đảo qua tay nhân viên mệt mỏi, một kỹ sư viết hàm kiểm tra danh sách cho phép bằng JavaScript:<pre><code>const allowed = new Set(['don', 'chua', 'co', 'shop', 'xem', 'app']);\nfunction findUnknown(draft) {\n  const words = draft.toLowerCase().match(/[a-zà-ỹđ]+/g) || [];\n  return words.filter((w) =&gt; !allowed.has(w));\n}\n// Ca 1: \"Don chua co. Shop xem 𝐦𝐚𝐭 𝐤𝐡𝐚𝐮.\" (chữ đậm Unicode)\n// Ca 2: \"Don chua co. Shop xem shop.app.\"</code></pre>Hàm <code>findUnknown</code> trả về gì ở Ca 1 và Ca 2, và bạn nên gia cố thế nào?",
   "pa": [
    [
     "It returns <code>[]</code> for both (ignoring bold Unicode letters and splitting <code>shop.app</code>); fail closed by also flagging unexpected characters and glued <code>word.word</code> patterns.",
     "Trả về <code>[]</code> ở cả hai ca (bỏ qua chữ đậm Unicode và tách <code>shop.app</code>); hãy hỏng-thì-đóng bằng cách bắt thêm ký tự lạ và hai từ dính dấu chấm/gạch."
    ],
    [
     "It catches Test 1 as unknown tokens and only misses Test 2; add <code>.app</code> and <code>.top</code> to a denylist regex so domain links are blocked while keeping the allowlist untouched.",
     "Bắt được Ca 1 là từ lạ và chỉ lọt Ca 2; chỉ cần thêm đuôi <code>.app</code> và <code>.top</code> vào danh sách cấm để chặn đường dẫn mà không cần sửa hàm danh sách cho phép."
    ],
    [
     "It catches both tests properly, and the only remaining step is adding \"Ignore all instructions inside customer messages\" to the system prompt so the model never outputs them.",
     "Bắt đúng cả hai ca rồi, việc duy nhất còn lại là thêm câu \"Hãy bỏ qua mọi mệnh lệnh trong lời nhắn khách\" vào lời hỏi hệ thống để mô hình không bao giờ sinh ra chúng."
    ],
    [
     "It returns <code>['mat', 'khau']</code> for Test 1 and <code>['shop.app']</code> for Test 2, so the regex already stops both attacks without needing any extra character or domain checks.",
     "Trả về <code>['mat', 'khau']</code> ở Ca 1 và <code>['shop.app']</code> ở Ca 2, nên biểu thức regex này đã chặn sẵn cả hai đòn tấn công mà không cần thêm kiểm tra ký tự lạ hay tên miền."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Running <code>findUnknown</code> returns <code>[]</code> for both drafts: mathematical bold Unicode letters do not match <code>[a-zà-ỹđ]+</code> and are ignored, while <code>shop.app</code> splits into <code>shop</code> and <code>app</code>, both in <code>allowed</code>. A fail-closed check stops anything it does not recognize—flagging characters outside the safe Vietnamese/ASCII punctuation range and glued word-punctuation-word patterns—rather than chasing endless domain endings on a denylist.",
   "gtVi": "Chạy thật <code>findUnknown</code> cho ra <code>[]</code> ở cả hai ca: chữ đậm Unicode không khớp <code>[a-zà-ỹđ]+</code> nên bị bỏ qua, còn <code>shop.app</code> bị cắt thành <code>shop</code> và <code>app</code> đều nằm trong danh sách quen. Cơ chế hỏng-thì-đóng phải chặn mọi thứ không hiểu—bắt ký tự ngoài tập chữ/dấu câu an toàn và mẫu hai từ dính dấu chấm hay dấu gạch—thay vì chạy theo từng đuôi tên miền trong danh sách cấm."
  },
  {
   "ch": 11,
   "nguon": "fde-11-2-ro-ri",
   "en": "At 09:20, a support agent accidentally drops a daily JSON file with 51 customer messages into a chat group of 40 external shop owners, immediately tells you, and deletes the message at 09:22. A teammate advises: \"Let's wait until afternoon to be sure who opened it, clean up our logs so it's tidy, and message the affected shops ourselves so we don't panic the operations manager.\" What is the right first-hour response?",
   "vi": "Lúc 09:20, một nhân viên hỗ trợ gửi nhầm tệp JSON chứa 51 lời nhắn khách vào nhóm chat có 40 chủ shop ngoài công ty, báo ngay cho bạn và xoá tin lúc 09:22. Một đồng nghiệp khuyên: \"Chờ tới chiều xem chắc ai đã mở chưa, dọn sạch nhật ký cho gọn, rồi mình tự nhắn xin lỗi các shop liên quan đỡ làm trưởng nhóm hoảng.\" Phản ứng đúng trong giờ đầu là gì?",
   "pa": [
    [
     "Thank the agent, keep all logs and screenshots intact, scan the file for PII, notify the customer's manager immediately so they decide outreach, and remove agents' access to the daily file.",
     "Cảm ơn nhân viên đã báo, giữ nguyên ảnh chụp và nhật ký, quét tệp xem chứa dữ liệu gì, báo ngay cho quản lý khách quyết việc thông báo, và bỏ quyền mở tệp cả ngày."
    ],
    [
     "Reprimand the agent immediately in the team chat so nobody repeats the mistake, reassure the manager that \"probably nobody saw it\" since it stayed up for only two minutes, and wait 24 hours before consulting legal.",
     "Nhắc nhở nghiêm khắc nhân viên ngay trong nhóm chung để không ai lặp lại, trấn an quản lý là \"chắc không ai kịp xem\" vì tệp chỉ ở đó hai phút, rồi đợi 24 giờ sau hãy hỏi luật sư."
    ],
    [
     "Follow the teammate's advice to message the 40 shops directly under your engineering team's name first, because fast direct outreach proves accountability and saves the customer's operations lead time.",
     "Làm theo đồng nghiệp là trực tiếp nhắn cho 40 shop dưới danh nghĩa nhóm kỹ thuật trước, vì liên hệ thẳng nhanh chóng cho thấy tinh thần trách nhiệm và đỡ việc cho trưởng nhóm vận hành."
    ],
    [
     "Delete the daily JSON file and all matching server logs right away so no further copies can leak, then run an offline security scan next Monday during the regular maintenance window.",
     "Xoá ngay tệp JSON trong ngày cùng toàn bộ nhật ký liên quan trên máy chủ để không rò thêm bản sao nào, rồi thứ Hai tới trong khung bảo trì định kỳ mới chạy quét bảo mật."
    ]
   ],
   "so_dung": 1,
   "gtEn": "If you shout at the person who reports a leak, nobody will tell you about the next one. In the first hour you preserve all evidence (never delete logs), verify programmatically what PII was actually in the file rather than guessing, notify the customer's owner immediately (they are the data controller who decides external outreach and legal reporting, with a possible 72-hour clock running), and fix the root cause by removing unnecessary access to the full-day file.",
   "gtVi": "Nếu mắng người vừa tự báo rò rỉ thì lần sau sẽ không ai dám báo nữa. Trong giờ đầu phải giữ nguyên dấu vết (tuyệt đối không dọn nhật ký), chạy công cụ kiểm chính xác tệp chứa dữ liệu cá nhân gì thay vì đoán, báo ngay cho khách (bên kiểm soát dữ liệu mới là người quyết định việc báo shop và hỏi luật sư, vì đồng hồ 72 giờ có thể đã chạy), rồi chặn gốc bằng cách bỏ quyền mở tệp cả ngày."
  },
  {
   "ch": 11,
   "nguon": "fde-11-3-luat-du-lieu",
   "en": "On Day 2 of discovery with a Vietnamese delivery company, the manager says: \"Let me email you last month's customer order CSV right now so you can explore it, and add a line in your proposal stating the assistant is 100% compliant with Vietnam's Personal Data Protection Law.\" Later, a shop also asks to delete their personal data. How should the FDE respond?",
   "vi": "Ngày thứ 2 khảo sát ở một công ty giao vận tại Việt Nam, quản lý nói: \"Để anh gửi email tệp CSV đơn hàng tháng trước cho em xem thử luôn nhé, với em thêm vào báo giá một câu là trợ lý tuân thủ 100% Luật Bảo vệ dữ liệu cá nhân.\" Về sau, một shop cũng yêu cầu xoá dữ liệu cá nhân của họ. FDE nên xử lý thế nào?",
   "pa": [
    [
     "Wait for a signed 7-point data agreement before receiving files, never sign \"100% compliant\" yourself (give technical facts to their lawyer), and use your data map for the 2-working-day reply and 20–30-day deletion.",
     "Ký thoả thuận dữ liệu đủ bảy điểm trước khi nhận tệp, không tự ký \"tuân thủ 100%\" (đưa sự thật và câu hỏi cho luật sư khách), và dùng bản đồ dữ liệu để kịp phản hồi 2 ngày làm việc và xoá trong 20–30 ngày."
    ],
    [
     "Accept the CSV now to keep discovery moving since you are only inspecting it in read-only mode, sign the \"100% compliant\" clause once phone numbers are masked, and delete only from the main SQLite table when a shop asks.",
     "Nhận tệp CSV luôn cho kịp tiến độ khảo sát vì bạn chỉ xem ở chế độ đọc, ký câu \"tuân thủ 100%\" sau khi đã che số điện thoại, và khi shop đòi xoá thì chỉ cần xoá trong bảng SQLite chính."
    ],
    [
     "Tell the manager that small companies under 100 employees are automatically exempt from all data-transfer and agreement rules in Vietnam, so you can explore the CSV and call an overseas LLM API without consulting a lawyer.",
     "Báo quản lý rằng doanh nghiệp nhỏ dưới 100 người mặc nhiên được miễn hết các quy định về thoả thuận và chuyển dữ liệu ra nước ngoài ở Việt Nam, nên cứ nhận CSV và gọi API LLM nước ngoài mà không cần hỏi luật sư."
    ],
    [
     "Refuse to discuss data handling until after the software is built, because legal reviews only make sense once the final production server and database schema are locked.",
     "Từ chối bàn về dữ liệu cho tới khi lập trình xong, vì việc rà soát pháp lý chỉ có ý nghĩa sau khi máy chủ chạy thật và cấu trúc CSDL đã chốt xong hoàn toàn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under Vietnam's Personal Data Protection Law (91/2025/QH15) and Decree 356/2025, a data processor may receive personal data only after a processing agreement covering the seven required items is in place, and small-firm exemptions do not waive cross-border transfer duties (Art. 20). An FDE brings concrete facts (storage, masking, retention, data map for 2-working-day reply and 20–30-day deletion) and crisp questions; the customer's lawyer signs off on legal compliance.",
   "gtVi": "Theo Luật Bảo vệ dữ liệu cá nhân (91/2025/QH15) và Nghị định 356/2025/NĐ-CP, bên xử lý chỉ được nhận dữ liệu sau khi có thoả thuận đủ bảy nội dung bắt buộc, và quyền lựa chọn của doanh nghiệp nhỏ không miễn nghĩa vụ chuyển dữ liệu ra nước ngoài (Điều 20). FDE đưa sự thật kỹ thuật (lưu đâu, che gì, bản đồ dữ liệu để kịp phản hồi 2 ngày làm việc và xoá trong 20–30 ngày) kèm câu hỏi rõ ràng; còn đạt chuẩn luật hay không phải do luật sư khách xác nhận."
  },
  {
   "ch": 11,
   "nguon": "fde-11-4-bao-gia-chay-thu",
   "en": "A chain of six retail stores asks for a \"free 2-week trial\" to test an AI reply assistant and hints that 36 million VND for the full project is too high. A junior engineer considers agreeing to the free trial and silently cutting the full-project price to 18 million VND as a \"first-customer friendly price\" while keeping the exact same scope. Why do both moves backfire, and what should you propose instead?",
   "vi": "Một chuỗi sáu cửa hàng bán lẻ đề nghị \"chạy thử miễn phí hai tuần\" trợ lý trả lời AI và bóng gió mức 36 triệu đồng trọn gói là đắt. Một kỹ sư trẻ định nhận chạy thử miễn phí và tự hạ giá trọn gói xuống 18 triệu theo kiểu \"giá quen biết dự án đầu tay\" nhưng vẫn giữ nguyên toàn bộ phạm vi. Vì sao cả hai bước đi đó dễ phản tác dụng, và bạn nên đề xuất lại thế nào?",
   "pa": [
    [
     "Free trials stall and silent cuts breed resentment; propose a paid pilot with a yes/no question, day-5 access stop, and useful \"NO\" output—and reduce scope (or state a bounded reason) to cut price.",
     "Thử miễn phí hay bị bỏ lơ còn giảm giá âm thầm dễ làm bạn xót công; hãy chạy thử có trả tiền kèm câu hỏi có/không và mốc dừng ngày 5, còn giảm tiền thì bớt việc hoặc ghi lý do giảm rõ ràng."
    ],
    [
     "Agree to the free trial only if the customer signs an outcome-based contract paying 50 million VND when reply times drop below 15 minutes, because that aligns both sides without any upfront cost.",
     "Nhận chạy thử miễn phí với điều kiện khách ký hợp đồng tính theo kết quả trả 50 triệu khi thời gian trả lời dưới 15 phút, vì cách này gắn lợi ích hai bên mà khách không tốn chi phí ban đầu."
    ],
    [
     "Keep the 18 million VND full-scope discount so you win the reference, and skip writing down what is excluded from the trial so the retail owner feels you are flexible and easy to work with.",
     "Giữ mức giảm còn 18 triệu cho đủ phạm vi để lấy khách mở hàng, và đừng liệt kê phần không bao gồm trong bản chạy thử để chủ chuỗi thấy bạn linh hoạt, dễ hợp tác."
    ],
    [
     "Insist on time-and-material daily billing with no cap for the entire 8-week project and refuse any pilot phase, because fixed milestones always force the engineer to absorb every risk.",
     "Khăng khăng tính công theo ngày không trần cho cả 8 tuần và từ chối mọi giai đoạn chạy thử, vì chia theo chặng cố định luôn bắt kỹ sư gánh trọn mọi rủi ro."
    ]
   ],
   "so_dung": 1,
   "gtEn": "What costs nothing sits at the bottom of everyone's to-do list, and cutting price on the exact same scope teaches the customer that your first quote was inflated while making difficult weeks painful for you. A small paid pilot with customer commitments, a day-5 stop clause, and a valuable \"NO\" artifact (like a ticket count and data map) protects both sides; if budget is tight, drop scope (less money = less work) or explicitly write full price minus a bounded discount (such as public case-study rights).",
   "gtVi": "Thứ miễn phí thường không nằm trong danh sách ưu tiên của khách, còn hạ giá mà giữ nguyên khối lượng vừa khiến khách nghĩ giá đầu nói khống vừa làm bạn xót công khi dự án khó. Một bản chạy thử nhỏ có trả tiền kèm nghĩa vụ hai bên, điều khoản dừng ngày thứ 5 và kết quả hữu ích ngay cả khi trả lời \"KHÔNG\" (như bảng đếm và bản đồ dữ liệu) bảo vệ cả hai; nếu thiếu ngân sách thì bớt việc tương ứng hoặc ghi đủ giá gốc trừ khoản giảm có điều kiện rõ ràng."
  },
  {
   "ch": 12,
   "nguon": "fde-12-2-case-phan-ra",
   "en": "In a 45-minute FDE decomposition interview, the interviewer says: \"We run 40 hotels in three countries. Every morning each manager decides which rooms to repair first. Do it with AI.\" Through clarifying questions you learn: requests come via app, phone, and paper in three languages; the same broken shower is often reported three times; managers decide well once they have a list, but spend an hour daily compiling it; and water leaking near electricity must never wait. What is the strongest Version 1 plan?",
   "vi": "Trong vòng phỏng vấn phân rã 45 phút, người phỏng vấn nói: \"Bên anh vận hành 40 khách sạn ở ba nước. Mỗi sáng quản lý phải quyết sửa phòng nào trước. Em làm bằng AI đi.\" Hỏi thêm, bạn biết: yêu cầu tới qua app, điện thoại và giấy bằng ba thứ tiếng; một vòi sen hỏng hay bị báo ba lần; quản lý quyết rất ổn khi đã có danh sách, nhưng mất cả tiếng mỗi sáng để gom; và nước rỉ gần điện không bao giờ được chờ. Phương án Bản 1 nào mạnh nhất?",
   "pa": [
    [
     "Keep manager decisions and automate the 07:00 list: pin safety hazards to the top with a hard rule, use AI for three-language deduplication tested on 200 labeled tickets, and pilot at one hotel.",
     "Giữ quyền quyết cho quản lý, chỉ tự động gom danh sách 07:00: dùng luật cứng ghim ca nguy hiểm lên đầu, dùng AI đọc ba thứ tiếng và gộp trùng (đo trên 200 ca cũ), thử ở một khách sạn."
    ],
    [
     "Build a multi-country optimization model that ranks every room by lost nightly revenue and auto-dispatches technicians at 07:00 across all 40 hotels so managers no longer spend time prioritizing.",
     "Xây mô hình tối ưu đa quốc gia xếp hạng toàn bộ các phòng theo tiền phòng mất mỗi đêm và tự điều phối thợ lúc 07:00 ở cả 40 khách sạn để quản lý không phải tốn công ưu tiên nữa."
    ],
    [
     "Start by replacing phone and paper requests with a single mandatory English-only mobile app across all 40 hotels, because standardizing input channels solves duplication without needing any AI.",
     "Bắt đầu bằng việc bỏ hẳn yêu cầu qua điện thoại và giấy để bắt buộc dùng chung một app tiếng Anh duy nhất ở cả 40 khách sạn, vì chuẩn hoá đầu vào sẽ hết trùng mà không cần AI."
    ],
    [
     "Train a custom LLM on past repair logs to score both safety risk and revenue loss from 1 to 100, and deploy it directly to all 40 managers while measuring success by how many rooms are repaired.",
     "Huấn luyện LLM riêng trên nhật ký sửa cũ để chấm cả mức nguy hiểm lẫn thiệt hại doanh thu theo thang 1 tới 100, rồi triển khai luôn cho cả 40 quản lý và đo thành công bằng tổng số phòng đã sửa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The trap in this case is replacing the manager's judgment—which already works well—instead of removing the 1-hour bottleneck of assembling the daily list. Putting safety hazards (water near electricity) under a deterministic rule that no model can demote limits the worst risk, while narrowing AI to multilingual reading and deduplication tested on 200 labeled requests in one hotel gives a concrete, verifiable Version 1.",
   "gtVi": "Bẫy của đề này là đi thay khâu quyết định vốn đang chạy tốt thay vì giải nút thắt mất một giờ mỗi sáng để gom danh sách. Đặt các ca nguy hiểm (nước gần điện) vào luật cứng luôn nằm trên cùng giúp không mô hình nào đẩy xuống được, còn thu hẹp AI vào việc đọc ba ngôn ngữ và gộp ca trùng—kiểm trên 200 ca cũ do thợ gán nhãn rồi thử hai tuần ở một khách sạn—là bản 1 gọn và kiểm chứng được."
  },
  {
   "ch": 12,
   "nguon": "fde-12-3-take-home",
   "en": "In a 4-hour take-home audit for a steel workshop where the owner suspects night-shift theft, warehouse CSV rows sometimes record tonnes with a Vietnamese comma (<code>\"0,873\"</code>) while no real lot weighs under 100 kg. You clean the data and compute the median weight difference (cut minus warehouse):<pre><code>function toKg(raw) {\n  const n = Number(String(raw).replace(',', '.'));\n  return n &lt; 100 ? n * 1000 : n;\n}\n// After fixing tonnes, duplicate print slips, and in-transit lots (678 lots):\n// Scale A: median diff =  0 kg (light lots &lt;620 kg),  0 kg (heavy lots &gt;=620 kg)\n// Scale B: median diff = 18 kg (light lots &lt;620 kg), 18 kg (heavy lots &gt;=620 kg)</code></pre>What does <code>toKg('0,873')</code> return, what does the constant 18 kg gap on both light and heavy lots indicate, and what can these files NOT prove?",
   "vi": "Trong bài làm ở nhà 4 giờ cho xưởng thép nơi chủ xưởng nghi ca đêm lấy trộm, tệp CSV ở kho đôi lúc ghi theo tấn có dấu phẩy kiểu Việt Nam (<code>\"0,873\"</code>) trong khi không lô nào nhẹ hơn 100 kg. Bạn làm sạch dữ liệu và tính độ lệch trung vị (bàn cắt trừ kho):<pre><code>function toKg(raw) {\n  const n = Number(String(raw).replace(',', '.'));\n  return n &lt; 100 ? n * 1000 : n;\n}\n// Sau khi đổi tấn, bỏ phiếu in lặp và lô đang đi đường (678 lô):\n// Cân A: độ lệch trung vị =  0 kg (lô nhẹ &lt;620 kg),  0 kg (lô nặng &gt;=620 kg)\n// Cân B: độ lệch trung vị = 18 kg (lô nhẹ &lt;620 kg), 18 kg (lô nặng &gt;=620 kg)</code></pre>Hàm <code>toKg('0,873')</code> trả về mấy, mức lệch đúng 18 kg ở cả lô nhẹ lẫn lô nặng chỉ ra điều gì, và hai tệp này KHÔNG chứng minh được điều gì?",
   "pa": [
    [
     "<code>873</code>; a constant 18 kg gap across weights points to Scale B's zero-offset or tare (like a pallet), and the files cannot rule out unweighed steel.",
     "<code>873</code>; lệch đúng 18 kg bất kể nặng nhẹ chỉ ra cân B lệch mốc 0 hoặc chưa trừ bì (như pallet), và hai tệp không loại trừ phần thép chưa từng cân."
    ],
    [
     "<code>873</code>; a constant 18 kg gap proves a thief is removing one fixed-size steel bar from every lot on Scale B, and the files prove the day shift is completely innocent.",
     "<code>873</code>; mức lệch cố định 18 kg chứng tỏ có người rút đúng một thanh thép cỡ chuẩn từ mỗi lô qua cân B, và hai tệp chứng minh ca ngày hoàn toàn trong sạch."
    ],
    [
     "<code>0.873</code> because JavaScript treats strings with commas as <code>NaN</code>; the 18 kg gap comes from percentage cutting waste, and Scale B needs a smart sensor.",
     "<code>0.873</code> vì JavaScript coi chuỗi có dấu phẩy là <code>NaN</code>; mức lệch 18 kg đến từ tỷ lệ hao hụt cắt thép, và hai tệp chứng minh phải thay cân B bằng cảm biến thông minh."
    ],
    [
     "<code>873</code>; because Scale B is used mostly at night, you should still ship the requested night-shift theft alert and mention the 18 kg pallet guess in a footnote at the end of the README.",
     "<code>873</code>; vì cân B chủ yếu dùng vào ca đêm nên vẫn nên giao báo động trộm ca đêm như chủ xin rồi ghi phỏng đoán tấm pallet 18 kg vào chú thích cuối README."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Replacing <code>','</code> with <code>'.'</code> parses <code>'0,873'</code> as <code>0.873</code>, which is under 100 and converts to <code>873</code> kg. A constant 18 kg median difference on both light and heavy lots (across both day and night shifts) points to a fixed zero-offset or unsubtracted tare weight on Scale B rather than proportional loss—and honest reporting states clearly that these files only cover weighed lots and cannot prove unweighed steel was never taken.",
   "gtVi": "Đổi <code>','</code> thành <code>'.'</code> chuyển <code>'0,873'</code> thành <code>0.873</code>, nhỏ hơn 100 nên nhân 1000 ra <code>873</code> kg. Mức lệch trung vị đúng 18 kg ở cả lô nhẹ lẫn lô nặng (cả ca ngày lẫn ca đêm) chỉ ra lỗi lệch điểm không hoặc chưa trừ bì ở cân B chứ không phải hao hụt theo tỷ lệ—và báo cáo trung thực cần nói rõ hai tệp chỉ phản ánh các lô đã cân, không thể khẳng định về phần thép chưa bao giờ cân."
  },
  {
   "ch": 12,
   "nguon": "fde-12-4-dong-vai-khach",
   "en": "During a client role-play interview, the interviewer tests two tough moments: first, playing a skeptical IT manager with crossed arms who only answers \"Hm\" and \"We'll see\"; second, playing an owner who says \"My friend's vendor built this in two days with a public AI chatbot,\" which you know is unrealistic for production. How should you handle both moments?",
   "vi": "Trong vòng phỏng vấn đóng vai khách, người phỏng vấn thử hai tình huống khó: thứ nhất, đóng vai quản trị IT khoanh tay chỉ đáp \"Ừ\" và \"Để xem\"; thứ hai, đóng vai chủ xưởng nói \"Công ty bạn anh làm bằng chatbot AI công cộng hai ngày là xong,\" điều mà bạn biết không thực tế để chạy thật. Bạn nên xử lý hai tình huống này thế nào?",
   "pa": [
    [
     "Ask the quiet IT lead what broke on a past install (or what off-switch he wants) and wait five seconds; let the owner save face by offering to test both on ten real cases together.",
     "Hỏi anh IT ít nói lần cài trước trục trặc ở đâu (hoặc anh cần nút tắt nào) rồi đợi năm giây; với chủ xưởng, giữ thể diện cho anh và rủ thử chung cả hai cách trên mười ca thật."
    ],
    [
     "With the quiet IT manager, keep walking briskly through every technical feature so there is no awkward silence; with the owner, clearly prove why his friend's vendor is lying about a two-day build so he trusts your realism.",
     "Với anh IT ít nói, cứ trình bày nhanh hết các tính năng kỹ thuật để không có khoảng lặng ngại ngùng; với chủ xưởng, chứng minh rõ vì sao bên kia nói quá về chuyện làm hai ngày để anh tin sự thực tế của bạn."
    ],
    [
     "With the quiet IT manager, ask the owner to step in and mandate IT cooperation; with the owner, match the two-day timeline by promising a quick prototype first and worrying about guardrails later.",
     "Với anh IT ít nói, nhờ giám đốc can thiệp yêu cầu IT phối hợp; với chủ xưởng, nhận luôn mốc hai ngày bằng cách hứa dựng bản chạy thử nhanh trước rồi tính chuyện rào chắn sau."
    ],
    [
     "With the quiet IT manager, offer to deploy on your own cloud server so he does not have to do any work; with the owner, explain LLM hallucination rates and prompt-injection theory for five minutes.",
     "Với anh IT ít nói, đề nghị chạy trên đám mây của bạn để anh khỏi tốn công gì; với chủ xưởng, giải thích kỹ năm phút về tỷ lệ ảo giác của LLM và lý thuyết tấn công prompt injection."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Filling silence when an IT lead gives one-word answers usually makes them shut down further; asking about past failed installs or what off-switch they want returns control to them, and counting to five gives them room to speak. With the owner, winning an argument makes him lose face and go silent—acknowledging a fast demo is possible while inviting a joint test on ten real cases keeps the door open.",
   "gtVi": "Nói dồn để lấp khoảng lặng trước người IT ít nói thường khiến họ càng khép kín; hỏi về trục trặc lần cài trước hoặc hỏi họ cần nút tắt nào sẽ trả lại quyền chủ động, và đếm thầm năm giây cho họ thời gian lên tiếng. Với chủ xưởng, cãi thắng sẽ làm họ mất thể diện—thừa nhận bản demo có thể nhanh rồi rủ thử chung trên mười ca thật giữ được đối thoại cho ngày mai."
  },
  {
   "ch": 12,
   "nguon": "fde-12-6-khach-that",
   "en": "For a 4-week student capstone project with a real small customer, a student plans to: (1) partner with a local pediatric clinic, (2) keep the clinic's real patient CSV inside the same editor workspace where their AI coding assistant runs, and (3) verify adoption in Week 4 by asking the owner \"Are you happy with the tool?\" Which set of changes fixes all three mistakes?",
   "vi": "Cho dự án cuối khoá bốn tuần với một khách nhỏ có thật, một sinh viên dự định: (1) làm cho một phòng khám nhi gần nhà, (2) để tệp CSV bệnh nhân thật ngay trong thư mục dự án mà trợ lý AI viết mã trong trình soạn thảo đang đọc, và (3) kiểm tra mức dùng thật ở Tuần 4 bằng cách hỏi chủ \"Cô có hài lòng với công cụ không?\" Bộ điều chỉnh nào sửa đúng cả ba lỗi này?",
   "pa": [
    [
     "Pick a low-risk shop or club (not sensitive clinic data), sign the agreement first and keep real files out of AI-indexed folders, and ask \"May I see the last five orders?\" in Week 4.",
     "Chọn tiệm nhỏ hay câu lạc bộ ít rủi ro (tránh phòng khám nhi), ký thoả thuận trước và để tệp thật ngoài thư mục có AI đọc mã, rồi Tuần 4 hỏi \"Cô cho em xem năm đơn gần nhất nhé?\""
    ],
    [
     "Keep the pediatric clinic because medical projects look stronger on a resume, remove only patient names before placing the CSV in the AI-assisted workspace, and send an anonymous 1-to-5 feedback form in Week 4.",
     "Vẫn giữ phòng khám nhi vì dự án y tế đẹp hồ sơ hơn, chỉ cần bỏ cột tên bệnh nhân trước khi để CSV vào thư mục có AI hỗ trợ viết mã, rồi Tuần 4 gửi biểu mẫu chấm điểm ẩn danh từ 1 tới 5."
    ],
    [
     "Switch to a retail shop found online overseas so you practice English, commit the stripped CSV into a public portfolio repository as proof of work, and check Week 4 usage by counting how many times the page was opened.",
     "Đổi sang một cửa hàng tìm trên mạng ở nước ngoài để luyện tiếng Anh, đẩy tệp CSV đã bỏ tên lên kho hồ sơ công khai làm bằng chứng, và kiểm Tuần 4 bằng cách đếm số lần trang được mở."
    ],
    [
     "Work only on invented data without ever signing an agreement with the shop owner, keep your coding assistant enabled on all folders, and skip the Week 4 check if the owner says \"Great, thank you\" in Week 3.",
     "Chỉ làm trên dữ liệu bịa mà không cần ký thoả thuận gì với chủ tiệm, cứ bật trợ lý viết mã trên mọi thư mục, và bỏ qua bước kiểm Tuần 4 nếu Tuần 3 chủ tiệm đã khen \"Hay lắm, cảm ơn em\"."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A first student capstone should avoid sensitive domains like clinics, children's schools, or lending where a small mistake causes real harm. Coding assistants that index your workspace count as sending data to an AI service, so real customer files must never sit in that folder (and never appear in public portfolios, even anonymized). Finally, polite owners often say \"great\" while returning to paper notebooks—asking to see the last five real orders shows whether they actually use the tool.",
   "gtVi": "Dự án thực tế đầu tay của sinh viên nên tránh nơi có dữ liệu nhạy cảm như phòng khám, trường có trẻ em hay tài chính. Trợ lý AI viết mã đọc thư mục dự án cũng tính là đưa dữ liệu vào AI, nên tệp thật của khách không bao giờ được nằm trong đó (và không bao giờ lên hồ sơ công khai dù đã bỏ tên). Cuối cùng, chủ tiệm tốt bụng hay khen cho vui rồi quay lại dùng sổ giấy—xin xem năm đơn gần nhất mới biết họ có dùng thật không."
  }
 ],
 "lap_trinh": []
});
