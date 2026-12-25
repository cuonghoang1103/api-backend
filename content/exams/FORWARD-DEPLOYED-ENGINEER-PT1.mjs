/**
 * Forward Deployed Engineer: đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 4), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/FORWARD-DEPLOYED-ENGINEER-PT1.mjs --apply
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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "FDE Foundations: Discovery, Scoping, Clean Data, and Legacy Integration",
 "tenVi": "Nền tảng FDE: Khảo sát, Chốt phạm vi, Dữ liệu sạch và Tích hợp hệ thống cũ",
 "moTaEn": "Tests practical Forward Deployed Engineer judgment across Chapters 0–4: handling on-site discovery, scoping and ROI, safe read-only data cleaning and reconciliation, and reliable integration with legacy APIs. Includes 24 scenario-based multiple-choice questions and 2 JavaScript coding tasks.",
 "moTaVi": "Kiểm tra tư duy thực chiến của Forward Deployed Engineer từ Chương 0 tới 4: khảo sát tại chỗ, chốt phạm vi và tính ROI, làm sạch và đối chiếu dữ liệu chỉ đọc, cùng tích hợp an toàn với API cũ. Đề gồm 24 câu trắc nghiệm tình huống và 2 bài lập trình JavaScript.",
 "cau": [
  {
   "ch": 0,
   "nguon": "fde-0-1-vai-tro",
   "en": "Three weeks into an on-site deployment at a logistics client, warehouse staff enjoy working with you and start asking for small daily favors—fixing a label printer script, exporting an ad-hoc stock sheet, and tweaking an unrelated report. What is the best way to handle these requests?",
   "vi": "Sau ba tuần triển khai tại chỗ cho một công ty giao vận, nhân viên kho rất quý bạn và bắt đầu nhờ những việc vặt hằng ngày như sửa script in tem, xuất bảng tồn kho đột xuất và chỉnh một báo cáo không liên quan. Cách xử lý nào là tốt nhất?",
   "pa": [
    [
     "Log each request, check it against scope, and answer the same day.",
     "Ghi từng yêu cầu, đối chiếu phạm vi, và trả lời rõ trong ngày."
    ],
    [
     "Do quick favors right away for goodwill, and catch up on milestones later.",
     "Làm ngay các việc vặt cho thân thiện, rồi làm bù mốc chính sau."
    ],
    [
     "Quietly ignore messages outside your contract so staff stop interrupting.",
     "Lặng lẽ bỏ qua tin nhắn ngoài hợp đồng để nhân viên thôi làm phiền."
    ],
    [
     "Forward every warehouse tweak to the product team for the core app.",
     "Chuyển mọi yêu cầu của kho về nhóm sản phẩm để làm tính năng chung."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Becoming the customer's spare developer eats the project through dozens of polite favors. Logging each request, checking it against scope, and replying the same day keeps trust without derailing milestones. Saying yes to every quick favor is the most tempting trap because each one feels small, yet together they cause missed deadlines.",
   "gtVi": "Trở thành lập trình viên rảnh tay của khách sẽ làm dự án trễ hạn vì hàng chục việc vặt. Ghi nhận từng yêu cầu, so với phạm vi và trả lời trong ngày giúp giữ lòng tin mà không vỡ tiến độ. Nhận làm ngay các việc nhỏ nghe rất thiện chí nhưng cộng dồn lại sẽ ăn hết thời gian cho mục tiêu chính."
  },
  {
   "ch": 0,
   "nguon": "fde-0-2-mot-tuan",
   "en": "On Tuesday morning at a client site, you are blocked waiting for the IT team to provision a read-only database account, which may take two days. Your five-line Friday update (Done, Number, Problem, Need, Next) is the message everybody reads. How should you handle the delay?",
   "vi": "Sáng thứ Ba tại văn phòng khách, bạn bị kẹt vì chờ nhóm IT cấp tài khoản CSDL chỉ đọc và việc này có thể mất hai ngày. Bản cập nhật năm dòng mỗi thứ Sáu (Xong, Con số, Vướng, Cần, Tiếp theo) là tin ai cũng đọc. Bạn nên xử lý thế nào?",
   "pa": [
    [
     "Ask IT today, switch to a task that needs nobody, and name one person and a date under Need.",
     "Hỏi IT ngay hôm nay, chuyển sang việc không phụ thuộc ai, và ghi đúng một người cùng ngày hẹn ở dòng Cần."
    ],
    [
     "Pause all coding until access arrives, and delay the update until something runs.",
     "Tạm dừng code chờ cấp quyền, và dời bản cập nhật tuần tới khi có phần chạy được."
    ],
    [
     "Borrow an analyst's login for a few days so that your plan stays on track until the account arrives.",
     "Mượn tạm tài khoản của một bạn phân tích vài ngày để kịp tiến độ tới khi được cấp quyền."
    ],
    [
     "Write \"waiting on IT\" in the update without a name or a date so nobody feels blamed for the delay.",
     "Ghi \"đang chờ IT\" mà không nêu tên hay ngày để không ai cảm thấy bị trách vì việc chậm trễ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Waiting for access is normal in FDE work, so you should always keep a second task that does not depend on anyone. In the five-line Friday update, the Need line only works when it names one specific person and one deadline. Writing a vague \"waiting on IT\" looks polite, but nobody feels responsible for unblocking you.",
   "gtVi": "Chờ cấp quyền là chuyện thường gặp khi làm FDE, nên luôn cần có sẵn việc thứ hai không phụ thuộc ai. Trong bản cập nhật năm dòng ngày thứ Sáu, dòng Cần chỉ hiệu quả khi gọi đúng một người và một mốc ngày. Ghi chung chung \"đang chờ IT\" tưởng là lịch sự nhưng chẳng ai đứng ra xử lý."
  },
  {
   "ch": 0,
   "nguon": "fde-0-3-doc-tin-tuyen",
   "en": "You read a job posting titled \"Forward Deployed Engineer.\" It highlights \"driving digital transformation,\" ties 40% of pay to sales commission, never mentions writing production code, and lists no engineering team. What is the smartest move?",
   "vi": "Bạn đọc một tin tuyển \"Forward Deployed Engineer\". Tin nhấn mạnh \"dẫn dắt chuyển đổi số\", 40% thu nhập là hoa hồng bán hàng, không nhắc tới viết code chạy thật và không nêu nhóm kỹ thuật nào. Cách ứng xử nào tỉnh táo nhất?",
   "pa": [
    [
     "Treat it as sales-leaning, and ask who reviews code and how much FDEs coded last week.",
     "Coi đây là việc nghiêng bán hàng; hỏi ai review code và tuần rồi FDE code bao lâu."
    ],
    [
     "Assume it is a senior FDE track where engineers delegate coding to contractors.",
     "Hiểu đây là vị trí FDE cấp cao thiên về chiến lược, giao phần code cho bên ngoài."
    ],
    [
     "Add \"familiar with Kafka and Kubernetes\" to your resume to look enterprise-ready.",
     "Thêm dòng \"có biết Kafka và Kubernetes\" vào CV để tỏ ra sẵn sàng cho hệ thống lớn."
    ],
    [
     "Skip asking about code reviews because FDEs normally deploy solo at customer sites.",
     "Không cần hỏi về review code vì FDE đi khách vốn thường triển khai độc lập một mình."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Vague transformation wording, heavy commission pay, no mention of production code, and no named engineering team are classic signs of a sales-heavy role rather than an engineering one. Asking \"Who reviews my code?\" and \"How much of last week did your FDEs spend coding?\" exposes the reality fast. Padding a CV with \"familiar with\" tools invites tough questions without proving anything.",
   "gtVi": "Câu chữ mơ hồ kiểu chuyển đổi số, thu nhập dựa nhiều vào hoa hồng, thiếu nhắc tới code chạy thật và không rõ nhóm kỹ thuật là dấu hiệu việc nghiêng về bán hàng. Hỏi thẳng ai review code và tuần rồi các bạn FDE code bao lâu sẽ lộ ngay thực tế. Ghi \"có biết qua\" nhiều công cụ vào CV không chứng minh được gì mà còn tự rước câu hỏi khó."
  },
  {
   "ch": 0,
   "nguon": "fde-0-6-ban-do-nang-luc",
   "en": "A junior engineer scores herself with evidence across 15 FDE skill groups: level 2 in SQL and backend, level 1 in ten groups, and level 0 in accounting workflows, security, and deployment. She has 6 hours a week to study. What should she prioritize first?",
   "vi": "Một kỹ sư mới tự chấm điểm có bằng chứng trên 15 nhóm năng lực FDE: mức 2 ở SQL và backend, mức 1 ở mười nhóm, và mức 0 ở nghiệp vụ kế toán, bảo mật và triển khai. Cô có 6 giờ mỗi tuần để học. Nên ưu tiên gì trước?",
   "pa": [
    [
     "Bring the level-0 areas to level 1 so she knows what to ask, focusing on two priorities at a time.",
     "Đưa nhóm mức 0 lên mức 1 để biết phải hỏi gì, mỗi lúc chỉ chọn hai kỹ năng."
    ],
    [
     "Push her two strongest areas from level 2 to level 3 before touching unfamiliar domains.",
     "Đẩy hai kỹ năng mạnh nhất lên mức 3 trước rồi mới đụng vào mảng chưa quen."
    ],
    [
     "Split the 6 hours evenly across all 15 groups every week until every group hits level 2.",
     "Chia đều 6 giờ mỗi tuần cho cả 15 nhóm năng lực cho tới khi đều đạt mức 2."
    ],
    [
     "Skip accounting workflows because domain rules belong to business analysts, not engineers.",
     "Bỏ qua nghiệp vụ kế toán vì luật nghiệp vụ là việc của BA chứ không phải kỹ sư."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Zeros are more dangerous than ones because at level 0 you do not even know what questions to ask—for example, deploying during month-end closing. Choosing at most two priorities at a time avoids the trap of trying to fix ten weak areas at once. Pushing strengths to level 3 while leaving blind spots at 0 leaves projects exposed to avoidable failures.",
   "gtVi": "Điểm 0 nguy hiểm hơn điểm 1 vì ở mức 0 bạn thậm chí không biết phải hỏi câu nào, ví dụ đưa bản mới lên đúng ngày chốt sổ cuối tháng. Mỗi lúc chỉ chọn tối đa hai ưu tiên giúp tránh bẫy ôm đồm sửa cả chục kỹ năng cùng lúc. Chăm chăm đẩy điểm mạnh lên mức 3 trong khi để trống điểm 0 rất dễ vấp lỗi sơ đẳng tại chỗ khách."
  },
  {
   "ch": 1,
   "nguon": "fde-1-1-truoc-khi-gap",
   "en": "A wholesale distributor emails you: \"Our warehouse makes too many picking errors. We need an AI vision camera system by next quarter. Send a quote today, and I will attach our full order database to my next email.\" What should your reply propose?",
   "vi": "Một công ty bán sỉ gửi email: \"Kho bên anh nhặt hàng sai nhiều quá. Cần hệ thống camera AI nhận diện trước quý sau. Em báo giá hôm nay nhé, email sau anh đính kèm toàn bộ CSDL đơn hàng.\" Bạn nên trả lời thế nào?",
   "pa": [
    [
     "Set a date for the quote after a short discovery, and ask for a half-page data agreement with safer file transfer.",
     "Hẹn ngày báo giá sau đợt khảo sát ngắn, kèm thoả thuận dữ liệu nửa trang và cách gửi tệp an toàn hơn email."
    ],
    [
     "Send a rough quote for the camera system today with a disclaimer, and ask them to zip the database before emailing.",
     "Gửi báo giá ước chừng cho hệ thống camera ngay hôm nay kèm lưu ý, và nhờ họ nén zip CSDL trước khi gửi email."
    ],
    [
     "Hold off on discussing any timeline until the emailed database arrives so you can inspect the error rate first.",
     "Chưa bàn gì về tiến độ cho tới khi nhận được CSDL qua email để tự kiểm tra tỷ lệ lỗi trước."
    ],
    [
     "Confirm the camera system fits their budget and promise to sign data privacy paperwork once coding starts.",
     "Xác nhận hệ thống camera hợp ngân sách và hẹn sẽ ký giấy tờ bảo mật dữ liệu khi bắt đầu viết code."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Quoting in the first reply locks a price onto the customer's unverified guess; giving a clear date after discovery keeps trust while letting you see the real work. Asking for a half-page data agreement and avoiding ordinary email attachments prevents customer data from sitting in two mailboxes for years. Zipping the database before emailing still leaves sensitive data in email history.",
   "gtVi": "Báo giá ngay email đầu sẽ đóng khung con số vào giải pháp khách tự đoán; hẹn ngày cụ thể sau đợt khảo sát vừa giữ thiện chí vừa giúp bạn xem đúng thực tế. Ký thoả thuận dữ liệu nửa trang và tránh đính kèm CSDL vào email thường giúp dữ liệu không nằm lại nhiều năm trong hộp thư. Nén zip trước khi gửi email vẫn không giải quyết rủi ro lưu trữ trong hộp thư."
  },
  {
   "ch": 1,
   "nguon": "fde-1-2-phong-van",
   "en": "During an interview with a dispatch team lead, she pauses after explaining how orders are assigned. Earlier, the VP of Operations gave you a conflicting description of that exact step. What is the best practice during and right after the meeting?",
   "vi": "Trong buổi phỏng vấn trưởng nhóm điều phối, chị ngừng lại sau khi kể cách chia đơn. Trước đó, giám đốc vận hành lại mô tả bước này khác hẳn. Thực hành nào đúng nhất trong và ngay sau buổi gặp?",
   "pa": [
    [
     "Wait silently a few seconds, then within an hour sort notes into facts, guesses, quotes, and checks.",
     "Im lặng chờ vài giây, rồi trong một giờ tách ghi chép thành sự thật, đoán, nguyên văn và cần kiểm."
    ],
    [
     "Fill the pause by suggesting bottlenecks, and trust the VP's version since he runs operations.",
     "Lấp khoảng lặng bằng cách gợi ý điểm nghẽn, và tin bản của giám đốc vì anh quản lý chung."
    ],
    [
     "Ask whether an automated dashboard would help, and write a clean summary at the end of the week.",
     "Hỏi xem có dashboard tự động thì có đỡ không, rồi cuối tuần mới tổng hợp ghi chép cho gọn."
    ],
    [
     "Confront the lead immediately with the VP's quote to settle who is wrong before ending the meeting.",
     "Đưa nguyên văn lời giám đốc ra đối chất ngay để phân xử ai sai trước khi kết thúc buổi gặp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Staying silent for three seconds often brings out the most valuable half of an answer, and sorting notes within an hour stops memory from blending your assumptions with what was said. When two people disagree, do not trust rank or pick a side verbally—note what check or data settles it. Suggesting bottlenecks or asking future-facing \"would it help\" questions produces polite guesses instead of facts.",
   "gtVi": "Giữ im lặng ba giây thường kéo ra nửa sau đáng giá nhất của câu trả lời, còn phân loại ghi chép trong vòng một giờ tránh để trí nhớ tự lấp bằng ý mình. Khi hai người nói khác nhau, không vội tin chức cao hơn hay đối chất mà ghi lại cách kiểm chứng bằng dữ liệu. Gợi ý sẵn điểm nghẽn hoặc hỏi giả định về tương lai chỉ thu về câu trả lời lịch sự."
  },
  {
   "ch": 1,
   "nguon": "fde-1-3-ngoi-canh",
   "en": "You sit beside two support agents and time 12 calls with a stopwatch:<pre><code>const secs = [180, 195, 200, 210, 220, 230, 240, 245, 250, 260, 890, 940];\n// mean = 338.3s, median = 235s</code></pre>How should you report these timings to management for planning daily staffing hours and describing a typical call?",
   "vi": "Bạn ngồi cạnh hai nhân viên hỗ trợ và bấm giờ 12 cuộc gọi:<pre><code>const secs = [180, 195, 200, 210, 220, 230, 240, 245, 250, 260, 890, 940];\n// mean = 338.3s, median = 235s</code></pre>Khi báo cáo cho quản lý để tính tổng giờ công mỗi ngày và tả một cuộc gọi điển hình, bạn trình bày thế nào?",
   "pa": [
    [
     "Use the mean for staffing hours, median for a typical call, include n = 12, and strip agent names.",
     "Dùng trung bình tính giờ công, trung vị tả ca điển hình, ghi n = 12 và bỏ tên nhân viên."
    ],
    [
     "Use the median for total staffing hours, the mean for a typical call, and show each agent's individual speed.",
     "Dùng trung vị để tính tổng giờ công, dùng trung bình để tả ca điển hình, và ghi tốc độ riêng từng nhân viên."
    ],
    [
     "Drop 890 and 940 as outliers before taking the mean so staffing plans are not distorted by rare long calls.",
     "Bỏ hai ca 890 và 940 coi như ngoại lệ trước khi tính trung bình để kế hoạch giờ công không bị lệch."
    ],
    [
     "Report only 338.3 seconds without sample size so management gets one simple figure for both decisions.",
     "Chỉ báo một số 338,3 giây không cần cỡ mẫu để quản lý có một con số gọn cho cả hai việc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Total work hours depend on the sum of all calls, including the long ones, so the mean (338.3s) is right for staffing while the median (235s) describes a typical call. Always include the sample size and strip worker names so the stopwatch measures the work rather than policing individuals. Dropping the two longest calls hides real workload and underestimates staffing needs.",
   "gtVi": "Tổng giờ công phụ thuộc vào tổng thời gian mọi cuộc gọi kể cả ca dài, nên dùng trung bình (338,3 giây) để tính nhân lực và dùng trung vị (235 giây) để tả ca điển hình. Luôn kèm cỡ mẫu và bỏ tên người làm để đồng hồ bấm giờ đo công việc chứ không thành công cụ soi nhân viên. Bỏ hai ca dài nhất sẽ làm thiếu hụt giờ công thực tế."
  },
  {
   "ch": 1,
   "nguon": "fde-1-4-ve-quy-trinh",
   "en": "While mapping a parcel company's support workflow, you observe that agents rely on a paper notebook for driver numbers and read out delivery details to anyone who messages a sequential code like <code>CT118007</code>. How should you build and review the process map?",
   "vi": "Khi vẽ quy trình hỗ trợ của công ty giao hàng, bạn thấy nhân viên mở sổ giấy tìm số tài xế và đọc thông tin đơn cho bất kỳ ai nhắn mã tăng dần như <code>CT118007</code>. Bạn nên vẽ và rà sơ đồ thế nào?",
   "pa": [
    [
     "Draw the notebook and waits as-is, have agents mark red edits, and log the sequential-code leak.",
     "Vẽ đúng thực tế gồm sổ giấy và chỗ chờ (as-is), nhờ nhân viên sửa đỏ, và ghi lỗ hổng mã tăng dần."
    ],
    [
     "Draw the official handbook workflow so staff can see how the process should run once your new tool launches.",
     "Vẽ theo tài liệu quy trình chính thức của công ty để nhân viên thấy luồng chuẩn sau khi có công cụ mới."
    ],
    [
     "Leave the paper notebook off the diagram to avoid embarrassing staff, and quietly randomize order codes in production.",
     "Bỏ cuốn sổ giấy khỏi sơ đồ để nhân viên khỏi ngại, rồi âm thầm đổi mã đơn sang dạng ngẫu nhiên trên hệ thống thật."
    ],
    [
     "Merge today's manual steps and your proposed automated steps into one chart so managers review both together.",
     "Gộp các bước thủ công hôm nay và các bước tự động đề xuất vào chung một hình để quản lý duyệt luôn một lần."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An as-is map must capture real workarounds like paper notebooks and waits; if you automate the official handbook instead, staff keep using the notebook beside your app. Having the frontline agent mark corrections in red validates accuracy, and noting the sequential-code leak early prepares security fixes later. Mixing as-is and to-be in one chart hides where today's process actually breaks.",
   "gtVi": "Sơ đồ as-is phải phản ánh đúng thực tế gồm cả sổ giấy và các khúc chờ; nếu tự động hoá theo quy trình trên giấy, nhân viên sẽ tiếp tục dùng sổ cạnh phần mềm của bạn. Để người làm trực tiếp sửa bằng bút đỏ giúp hình sát thực tế, đồng thời ghi nhận sớm lỗ hổng dò mã tăng dần để xử lý bảo mật. Trộn as-is và to-be vào một hình dễ làm mờ chỗ hỏng hiện tại."
  },
  {
   "ch": 1,
   "nguon": "fde-1-6-du-lieu-co-that-khong",
   "en": "Many support tickets leave <code>order_code</code> blank or mistyped, while customers write codes inside the message body. Look at this JavaScript helper:<pre><code>function findOrderCode(fieldCode, message, validCodes) {\n  for (const text of [fieldCode || '', message || '']) {\n    for (const m of text.matchAll(/CT[\\s-]*(\\d{6})/gi)) {\n      const code = 'CT' + m[1];\n      if (validCodes.has(code)) return code;\n    }\n  }\n  return null;\n}</code></pre>Given <code>validCodes = new Set(['CT118007', 'CT120750'])</code>, what does <code>findOrderCode('CT000000', 'where is ct 118007?', validCodes)</code> return, and why?",
   "vi": "Nhiều phiếu hỗ trợ bỏ trống hoặc gõ sai ô <code>order_code</code>, trong khi khách lại ghi mã trong lời nhắn. Xem hàm JavaScript sau:<pre><code>function findOrderCode(fieldCode, message, validCodes) {\n  for (const text of [fieldCode || '', message || '']) {\n    for (const m of text.matchAll(/CT[\\s-]*(\\d{6})/gi)) {\n      const code = 'CT' + m[1];\n      if (validCodes.has(code)) return code;\n    }\n  }\n  return null;\n}</code></pre>Với <code>validCodes = new Set(['CT118007', 'CT120750'])</code>, lệnh gọi <code>findOrderCode('CT000000', 'where is ct 118007?', validCodes)</code> trả về gì và vì sao?",
   "pa": [
    [
     "<code>\"CT118007\"</code>, because <code>CT000000</code> fails the lookup and scanning moves to the message.",
     "<code>\"CT118007\"</code>, vì <code>CT000000</code> không có trong tập nên vòng lặp quét tiếp lời nhắn."
    ],
    [
     "<code>\"CT000000\"</code>, because a non-empty <code>fieldCode</code> returns before reading the message.",
     "<code>\"CT000000\"</code>, vì ô <code>fieldCode</code> có chữ nên luôn trả về trước khi đọc lời nhắn."
    ],
    [
     "<code>null</code>, because failing <code>validCodes.has('CT000000')</code> exits the function at once.",
     "<code>null</code>, vì khi <code>validCodes.has('CT000000')</code> sai thì hàm dừng ngay lập tức."
    ],
    [
     "<code>null</code>, because lowercase letters and a space in <code>\"ct 118007\"</code> fail the regex.",
     "<code>null</code>, vì chữ thường và dấu cách trong <code>\"ct 118007\"</code> không khớp mẫu tìm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The regex <code>/CT[\\s-]*(\\d{6})/gi</code> is case-insensitive and allows optional spaces or dashes, so it matches both <code>CT000000</code> and <code>ct 118007</code>. Checking <code>validCodes.has(code)</code> skips the invalid field code instead of returning early, allowing the outer loop to find and normalize <code>\"CT118007\"</code> from the message. Assuming a non-empty field always wins misses that invalid codes are filtered out by the lookup.",
   "gtVi": "Biểu thức <code>/CT[\\s-]*(\\d{6})/gi</code> không phân biệt hoa thường và chấp nhận dấu cách hoặc gạch ngang, nên khớp cả <code>CT000000</code> lẫn <code>ct 118007</code>. Phép kiểm <code>validCodes.has(code)</code> bỏ qua mã sai trong ô mã thay vì dừng sớm, giúp vòng lặp đọc tiếp lời nhắn và chuẩn hoá thành <code>\"CT118007\"</code>. Nghĩ rằng ô mã có chữ là trả về luôn là bỏ sót bước kiểm tồn tại trong tập mã thật."
  },
  {
   "ch": 2,
   "nguon": "fde-2-1-phan-ra",
   "en": "A university library asks: \"Students return books late; build us an AI to solve this.\" An engineer splits the project into four phases: Database, Backend API, Frontend UI, and AI Model. Why is this split weak, and what is a better approach?",
   "vi": "Thư viện trường đề nghị: \"Sinh viên hay trả sách trễ, làm giúp chị một hệ thống AI giải quyết chuyện này.\" Một kỹ sư chia dự án thành bốn phần: CSDL, Backend API, Frontend UI và Mô hình AI. Cách chia này yếu ở đâu và nên làm gì thay thế?",
   "pa": [
    [
     "No tech layer helps alone; check cheaper levels like a due-date reminder and slice by flow.",
     "Xong riêng từng lớp không giúp ai; nên xét tin nhắc trước hạn và cắt dọc theo luồng việc."
    ],
    [
     "Technical layers are the right split as long as you build the AI model first to prove accuracy before any UI.",
     "Chia theo lớp kỹ thuật là hợp lý, miễn bạn dựng mô hình AI trước để chứng minh độ chính xác rồi mới làm giao diện."
    ],
    [
     "Skip the database layer in version 1 and connect a chatbot directly to the librarian's sheet for faster launch.",
     "Bỏ qua lớp CSDL ở bản 1 và nối thẳng chatbot vào bảng tính của thủ thư để kịp chạy sớm."
    ],
    [
     "Keep the four technical phases because each phase already has clear inputs, outputs, and unit tests for staff.",
     "Giữ nguyên bốn phần kỹ thuật vì mỗi phần đã có đầu vào, đầu ra và unit test rõ ràng cho nhân viên kiểm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Cutting by technology produces a list of tools rather than usable slices: finishing only a database or an API gives the librarian zero value if the project stops early. A strong FDE first checks intervention levels above automation—such as sending a rule-based reminder two days before the due date—and cuts vertically along one case with a check and safe failure per step. Building the AI model first jumps straight into the costliest, least proven layer.",
   "gtVi": "Cắt theo công nghệ chỉ ra danh sách đồ nghề chứ không ra miếng việc dùng được: làm xong riêng CSDL hay API mà dự án dừng thì thủ thư chẳng nhận được gì. FDE giỏi xét trước các tầng can thiệp rẻ hơn như nhắc trước hạn hai ngày, rồi cắt dọc theo đường đi một ca có cách kiểm và cách hỏng an toàn. Dựng mô hình AI trước là nhảy ngay vào phần đắt và bấp bênh nhất."
  },
  {
   "ch": 2,
   "nguon": "fde-2-2-chon-cong-cu",
   "en": "You are reviewing an architecture proposal for a logistics operations tool. Which TWO tasks should NOT be handed to a language model? (Choose TWO)",
   "vi": "Bạn đang rà soát thiết kế cho một công cụ vận hành giao vận. HAI việc nào KHÔNG nên giao cho mô hình ngôn ngữ? (Chọn HAI)",
   "pa": [
    [
     "Calculating exact monthly invoice tax totals that must be 100% accurate every time.",
     "Tính tổng thuế hoá đơn hằng tháng đòi hỏi đúng chính xác 100% mọi lần."
    ],
    [
     "Deciding who receives monetary compensation under an unwritten, confidential management rule.",
     "Quyết định ai được nhận tiền đền bù theo một quy định nội bộ chưa viết ra và giữ kín."
    ],
    [
     "Classifying angry, slang-heavy customer messages that keyword rules fail to catch.",
     "Phân loại các lời nhắn khách hàng dùng tiếng lóng và nói vòng vo mà luật từ khoá bỏ sót."
    ],
    [
     "Drafting a polite two-sentence status reply from verified database facts for an agent to approve.",
     "Soạn câu trả lời nháp hai câu lịch sự từ dữ liệu đã kiểm trong CSDL để nhân viên duyệt."
    ],
    [
     "Rewording a verified delivery delay explanation to match the tone of a specific customer message.",
     "Diễn đạt lại thông tin giao trễ đã xác thực cho hợp giọng điệu của từng tin nhắn khách hàng."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Language models can make confident mistakes and hide accountability, so they must not be used where 100% precision is required (tax, money) or where a secret/unfair rule would obscure who made the decision. By contrast, handling messy free-form text and drafting human-reviewed replies from verified query facts are exactly where a model adds value.",
   "gtVi": "Mô hình ngôn ngữ có thể sai rất tự tin và che mất người chịu trách nhiệm, nên không được dùng cho việc phải đúng tuyệt đối như tiền và thuế, hoặc để quyết định theo luật kín. Ngược lại, hiểu lời nhắn tự do nhiều cách nói và soạn nháp dựa trên dữ liệu đã truy vấn để người duyệt mới là chỗ mô hình phát huy giá trị."
  },
  {
   "ch": 2,
   "nguon": "fde-2-3-dang-tien-khong",
   "en": "A support desk handles 60 tickets/day. Half ask \"where is my order,\" averaging 300 seconds overall—mixing 180 seconds when scan data exists (50% of those tickets) and 420 seconds when agents must phone a driver (50%). Your draft tool only helps when scan data exists. An engineer writes:<pre><code>const dailyHelpful = 60 * 0.5 * 0.5;\nconst hoursNow = (dailyHelpful * 300) / 3600;</code></pre>What is wrong with this ROI calculation?",
   "vi": "Phòng hỗ trợ xử lý 60 phiếu/ngày. Một nửa hỏi \"đơn ở đâu\", mất trung bình 300 giây, gồm hai nhóm: 180 giây khi đã có lượt quét (50%) và 420 giây khi phải gọi tài xế (50%). Công cụ soạn nháp chỉ giúp khi đã có lượt quét. Một kỹ sư viết:<pre><code>const dailyHelpful = 60 * 0.5 * 0.5;\nconst hoursNow = (dailyHelpful * 300) / 3600;</code></pre>Phép tính ROI này sai ở chỗ nào?",
   "pa": [
    [
     "It uses the blended 300s average instead of 180s, overstating addressable work time by two-thirds.",
     "Nó dùng trung bình gộp 300 giây thay vì 180 giây, thổi phồng giờ công tiết kiệm lên hai phần ba."
    ],
    [
     "It should use 420 seconds because driver-call tickets are the slowest and represent the biggest time savings.",
     "Lẽ ra phải dùng 420 giây vì phiếu phải gọi tài xế tốn thời gian nhất nên mang lại mức tiết kiệm lớn nhất."
    ],
    [
     "It multiplies by <code>0.5</code> twice by mistake, cutting the eligible ticket count in half unnecessarily.",
     "Nó nhân với <code>0.5</code> hai lần do nhầm lẫn, làm giảm mất một nửa số phiếu công cụ có thể hỗ trợ."
    ],
    [
     "It omits LLM token fees, which normally outweigh engineering time and ongoing support costs.",
     "Nó bỏ sót phí token LLM, vốn thường tốn kém hơn nhiều so với công dựng và chi phí vận hành."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The tool only helps on the 15 daily tickets that already have scan data, which currently take 180s each (0.75 hours/day), not the blended 300s (1.25 hours/day). Using 300s inflates the baseline by 67% because it pulls in the 420s driver-call tickets that the tool cannot help with. Multiplying by 0.5 twice is actually correct (half ask about orders, half of those have scan data).",
   "gtVi": "Công cụ chỉ giúp được 15 phiếu mỗi ngày đã có lượt quét, hiện mất 180 giây mỗi phiếu (0,75 giờ/ngày), không phải mức gộp 300 giây (1,25 giờ/ngày). Dùng 300 giây làm thổi phồng thêm 67% vì kéo cả các phiếu 420 giây phải gọi tài xế mà công cụ không đụng tới được. Nhân 0,5 hai lần là đúng (một nửa hỏi đơn, một nửa trong đó có dữ liệu)."
  },
  {
   "ch": 2,
   "nguon": "fde-2-4-tieu-chi-thanh-cong",
   "en": "Before starting an 8-week pilot for a support-reply assistant, the client sponsor proposes two criteria: \"Cut late deliveries by 25%\" and \"Commit to running for six months before reviewing whether to stop.\" How should an FDE respond?",
   "vi": "Trước đợt chạy thử 8 tuần cho trợ lý soạn câu trả lời hỗ trợ, giám đốc bên khách đề nghị hai tiêu chí: \"Giảm 25% đơn giao trễ\" và \"Cứ chạy đủ sáu tháng rồi mới bàn chuyện dừng hay không\". FDE nên phản hồi thế nào?",
   "pa": [
    [
     "Pick a result metric your tool can move, add guardrail metrics, and agree in advance on a clear stopping rule.",
     "Chọn con số kết quả mà công cụ đẩy được, thêm con số canh chừng, và thống nhất trước ngưỡng dừng rõ ràng."
    ],
    [
     "Accept \"cut late deliveries by 25%\" as the main goal because leadership cares most about delivery performance.",
     "Nhận mục tiêu \"giảm 25% đơn giao trễ\" làm chỉ số chính vì ban lãnh đạo quan tâm nhất tới hiệu quả giao hàng."
    ],
    [
     "Keep the six-month commitment without an early stop so agents have enough time to adopt the new habit.",
     "Giữ cam kết chạy sáu tháng không có điểm dừng sớm để nhân viên có đủ thời gian quen công cụ mới."
    ],
    [
     "Add five separate result metrics so every department sees at least one number improving each month.",
     "Thêm năm con số kết quả song song để phòng ban nào cũng thấy ít nhất một con số đi lên mỗi tháng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Late deliveries depend on drivers and traffic, not a support-reply tool, so tying success to them teaches you nothing if they miss. Naming one result metric you control, two or three guardrails, and an upfront stop condition earns trust and prevents dragging out a failing pilot out of pride. Having five result metrics lets everyone cherry-pick whichever number looks green.",
   "gtVi": "Đơn giao trễ phụ thuộc vào tài xế và đường sá chứ không nằm trong tay công cụ trả lời, nên gắn mục tiêu vào đó sẽ không chứng minh được hiệu quả công cụ. Chọn một chỉ số kết quả bạn tác động được, kèm vài chỉ số canh chừng và luật dừng rõ từ đầu giúp tăng lòng tin và tránh kéo lê dự án hỏng. Đặt năm chỉ số kết quả sẽ khiến ai cũng chỉ nhìn vào số đang đẹp."
  },
  {
   "ch": 2,
   "nguon": "fde-2-5-ban-pham-vi",
   "en": "Your ROI math shows saved agent hours alone will not pay back a 36M VND assistant build, though keeping two major accounts and faster peak-season onboarding might. The client hesitates to commit 36M upfront. How should you structure the scope and terms?",
   "vi": "Phép tính ROI cho thấy riêng giờ công tiết kiệm không đủ hoàn vốn cho bản dựng 36 triệu đồng, dù giữ hai shop lớn và đào tạo người mới mùa cao điểm có thể đáng tiền. Khách ngại cam kết 36 triệu ngay từ đầu. Bạn nên cấu trúc phạm vi và điều khoản thế nào?",
   "pa": [
    [
     "Itemize the price, add a gate after a small phase 1, and keep legal terms in a contract.",
     "Tách rõ từng khoản giá, đặt cửa quyết sau chặng 1 nhỏ, và giữ điều khoản pháp lý ở hợp đồng."
    ],
    [
     "Quote one lump-sum 36M price without itemizing so the client focuses on business value.",
     "Báo trọn gói 36 triệu không tách ngày công để khách chỉ nhìn giá trị kinh doanh."
    ],
    [
     "Write a 30-page scope covering liability, payment, and code ownership instead of a contract.",
     "Viết bản phạm vi 30 trang gồm cả thanh toán và sở hữu code để thay luôn hợp đồng."
    ],
    [
     "Build the full assistant free first, then agree on payment once weekly numbers improve.",
     "Dựng miễn phí trọn bộ trợ lý trước, rồi mới chốt giá khi con số tuần đẹp lên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An offer with transparent itemized pricing and a mid-project decision gate lets the customer verify early value for a fraction of the cost before committing to the rest. Keep the scope to two readable pages and put payment, liability, and IP in a proper contract. A 30-page scope goes unread and still does not replace legal terms, while building everything free invites unpaid work.",
   "gtVi": "Đề nghị tách giá rõ ràng kèm cửa quyết giữa chừng cho phép khách kiểm chứng kết quả sớm với chi phí nhỏ trước khi đi tiếp. Bản phạm vi nên gọn trong hai trang dễ đọc, còn thanh toán, trách nhiệm và sở hữu mã phải nằm trong hợp đồng riêng. Tài liệu 30 trang vừa không ai đọc vừa không thay được hợp đồng, còn làm miễn phí trọn bộ rất dễ mất trắng công sức."
  },
  {
   "ch": 3,
   "nguon": "fde-3-1-vao-csdl-an-toan",
   "en": "You give a client's IT lead this PostgreSQL script to create your read-only role:<pre><code>GRANT SELECT (code, status, depot) ON orders TO fde_doc;\nALTER ROLE fde_doc SET statement_timeout = '5s';\nALTER ROLE fde_doc SET default_transaction_read_only = on;</code></pre>During review, IT asks: \"What if someone using <code>fde_doc</code> runs <code>SET default_transaction_read_only = off; DELETE FROM orders;</code>?\" What is the accurate answer?",
   "vi": "Bạn gửi IT bên khách đoạn script PostgreSQL sau để tạo tài khoản chỉ đọc:<pre><code>GRANT SELECT (code, status, depot) ON orders TO fde_doc;\nALTER ROLE fde_doc SET statement_timeout = '5s';\nALTER ROLE fde_doc SET default_transaction_read_only = on;</code></pre>Khi rà soát, IT hỏi: \"Nếu ai đó dùng <code>fde_doc</code> chạy <code>SET default_transaction_read_only = off; DELETE FROM orders;</code> thì sao?\" Câu trả lời nào chính xác?",
   "pa": [
    [
     "<code>DELETE</code> still fails with permission denied; <code>ALTER ROLE ... SET</code> only sets defaults.",
     "<code>DELETE</code> vẫn bị từ chối quyền; <code>ALTER ROLE ... SET</code> chỉ là mặc định chống lỡ tay."
    ],
    [
     "<code>DELETE</code> succeeds because turning off <code>default_transaction_read_only</code> overrides grants.",
     "<code>DELETE</code> chạy được vì tắt <code>default_transaction_read_only</code> sẽ ghi đè quyền bảng."
    ],
    [
     "PostgreSQL blocks <code>SET</code> itself because non-superusers cannot change <code>ALTER ROLE</code> settings.",
     "PostgreSQL chặn lệnh <code>SET</code> vì tài khoản thường không đổi được tham số của <code>ALTER ROLE</code>."
    ],
    [
     "<code>DELETE</code> fails only after 5 seconds because <code>statement_timeout</code> is the sole real lock.",
     "<code>DELETE</code> chỉ dừng nếu quá 5 giây vì <code>statement_timeout</code> là lớp khoá thật duy nhất."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In PostgreSQL, the privilege grants are the actual lock: without <code>DELETE</code> privilege on <code>orders</code>, any delete fails with permission denied. The <code>ALTER ROLE ... SET</code> clauses are session defaults that the role itself can override via <code>SET</code>, so they protect against accidental mistakes rather than malicious actors. Explaining that distinction honestly earns IT's trust.",
   "gtVi": "Trong PostgreSQL, quyền <code>GRANT</code> mới là ổ khoá thật: không được cấp quyền <code>DELETE</code> trên bảng <code>orders</code> thì mọi lệnh xoá đều bị từ chối. Các dòng <code>ALTER ROLE ... SET</code> chỉ là mặc định cho phiên mà chính tài khoản có thể dùng <code>SET</code> đổi lại, chủ yếu chặn lỡ tay chứ không chặn kẻ xấu. Giải thích rõ điểm này giúp bên IT tin tưởng bạn hơn."
  },
  {
   "ch": 3,
   "nguon": "fde-3-2-sql-tren-du-lieu-la",
   "en": "Profiling a client's database shows two surprises: <code>customers</code> has 147 rows but only 130 distinct cleaned phone numbers, and 402 rows in <code>orders</code> have <code>note = 'Customer changed address, see chat'</code> even though <code>district</code> is 0% empty. What should you do next?",
   "vi": "Khi soi dữ liệu của khách, bạn thấy hai bất ngờ: bảng <code>customers</code> có 147 dòng nhưng chỉ 130 số điện thoại sạch khác nhau, và 402 dòng bảng <code>orders</code> ghi <code>note = 'KH đổi địa chỉ, xem chat'</code> dù cột <code>district</code> trống 0%. Bạn nên làm gì tiếp?",
   "pa": [
    [
     "Ask operations before merging duplicate profiles, and flag <code>district</code> as unreliable on those 402 rows.",
     "Hỏi vận hành trước khi gộp hồ sơ trùng, và báo cột <code>district</code> không tin được ở 402 đơn đó."
    ],
    [
     "Merge all 17 duplicate customer rows in the raw database immediately, and ignore <code>note</code> since most rows leave it blank.",
     "Gộp ngay 17 hồ sơ trùng số trong bảng gốc, và bỏ qua cột <code>note</code> vì đa số dòng đều để trống."
    ],
    [
     "Keep reporting 147 distinct shops because every auto-increment ID in <code>customers</code> guarantees a separate business.",
     "Tiếp tục báo cáo có 147 shop khác nhau vì mỗi mã ID tự tăng trong bảng <code>customers</code> đại diện cho một đơn vị riêng."
    ],
    [
     "Trust <code>district</code> as ground truth for all orders because it has 0% missing values and clean district names.",
     "Tin cột <code>district</code> là địa chỉ đúng cho mọi đơn vì cột này không có ô trống và chỉ gồm các tên quận hợp lệ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Two shops in one family may legitimately share a phone number, so you must verify with operations before merging customer records—and never mutate the raw database. Meanwhile, a 0%-empty <code>district</code> column can still hold stale values when real address changes are written into a free-text <code>note</code>. Profiling catches both traps before bad charts reach management.",
   "gtVi": "Hai shop trong cùng một nhà vẫn có thể dùng chung số điện thoại, nên phải hỏi vận hành trước khi gộp và không được tự sửa CSDL gốc. Cột <code>district</code> dù trống 0% vẫn chứa địa chỉ cũ khi thay đổi thật lại nằm trong cột ghi chú <code>note</code>. Soi dữ liệu giúp phát hiện cả hai bẫy này trước khi đưa số sai lên báo cáo."
  },
  {
   "ch": 3,
   "nguon": "fde-3-3-excel-lon-xon",
   "en": "An accountant maintains a weekly COD spreadsheet (<code>.xlsx</code>) with page subtotals, color highlights, comments, and a final <code>TOTAL</code> row. A teammate suggests opening her original file directly to standardize the date column and wrapping row parsing in an empty <code>catch (e) {}</code> block so the script never crashes. What is wrong with this plan?",
   "vi": "Chị kế toán giữ sổ thu hộ tuần dạng <code>.xlsx</code> có dòng cộng trang, tô màu, ghi chú và dòng <code>TỔNG</code> cuối bảng. Một đồng nghiệp đề xuất mở trực tiếp tệp gốc để chuẩn hoá cột ngày và bọc phần đọc dòng trong khối <code>catch (e) {}</code> rỗng để script không bao giờ sập. Kế hoạch này sai ở đâu?",
   "pa": [
    [
     "Overwriting can strip formulas and colors, while an empty <code>catch</code> drops rows silently.",
     "Lưu đè làm mất công thức và màu tô, còn <code>catch</code> rỗng âm thầm bỏ rơi dòng dữ liệu."
    ],
    [
     "Editing the original file at night is safe, and an empty <code>catch</code> cleanly skips subtotals.",
     "Sửa tệp gốc ban đêm là an toàn, còn <code>catch</code> rỗng giúp bỏ qua các dòng cộng trang gọn gàng."
    ],
    [
     "Reading <code>.xlsx</code> files in code requires overwriting them first to unpack shared strings.",
     "Đọc tệp <code>.xlsx</code> bằng code bắt buộc ghi đè tệp trước để giải nén bảng chuỗi dùng chung."
    ],
    [
     "Swallowing errors is fine as long as the script finishes and prints the parsed row sum.",
     "Nuốt lỗi từng dòng không sao miễn chương trình chạy xong và in tổng các dòng đọc được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Always read a copy and leave the accountant's original untouched, because programmatic saves often strip Excel formatting, formulas, and comments—instantly breaking trust. Wrapping parsing in an empty <code>catch</code> hides malformed lines so rows vanish silently instead of failing loudly and checking against the <code>TOTAL</code> row. Skipping subtotals by explicit label is safe; skipping them via silent exceptions is dangerous.",
   "gtVi": "Luôn đọc trên bản sao và để nguyên tệp gốc của kế toán, vì lưu đè bằng chương trình rất dễ làm mất công thức, màu tô và ghi chú khiến chị mất lòng tin ngay. Bọc phần đọc trong <code>catch</code> rỗng sẽ làm rơi dòng lỗi trong im lặng thay vì báo lỗi rõ ràng và đối chiếu dòng <code>TỔNG</code>. Bỏ dòng cộng trang phải kiểm đúng tên nhãn chứ không dùng cách nuốt lỗi."
  },
  {
   "ch": 3,
   "nguon": "fde-3-4-lam-sach",
   "en": "Your morning pipeline rebuilds a clean read-only SQLite file while the support screen is querying it. During the run, it spots an order with COD amount <code>2,650,000</code> when most orders are under <code>500,000</code>. How should the pipeline handle both situations?",
   "vi": "Tác vụ buổi sáng dựng lại tệp SQLite sạch chỉ đọc trong lúc màn hình hỗ trợ vẫn đang truy vấn nó. Khi chạy, tác vụ thấy một đơn có tiền thu hộ <code>2.650.000</code> trong khi phần lớn đơn dưới <code>500.000</code>. Tác vụ nên xử lý hai tình huống này thế nào?",
   "pa": [
    [
     "Build and check a temp file before atomic replace, and flag <code>2,650,000</code> for a person to verify.",
     "Dựng và kiểm tệp tạm rồi đổi tên một lần, còn khoản <code>2.650.000</code> thì đưa ra cho người kiểm."
    ],
    [
     "Update the live clean file in place, and auto-fix <code>2,650,000</code> to <code>265,000</code> as a typo.",
     "Cập nhật thẳng tệp sạch đang chạy, và tự sửa <code>2.650.000</code> thành <code>265.000</code> vì lỗi gõ."
    ],
    [
     "Overwrite the live clean file directly, and drop <code>2,650,000</code> so daily averages stay smooth.",
     "Ghi đè trực tiếp tệp sạch đang mở, và bỏ dòng <code>2.650.000</code> để khỏi lệch trung bình ngày."
    ],
    [
     "Run <code>UPDATE</code> on the client's raw table, and drop the raw status column to save disk space.",
     "Chạy <code>UPDATE</code> trên bảng gốc của khách, và bỏ cột trạng thái gốc cho gọn dung lượng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Building under a temporary name, running checks, and swapping atomically ensures the live screen never reads a half-written table—and keeps yesterday's good file if a check fails. Cleaning means standardizing formats, never inventing or altering business facts: 2,650,000 might be a real high-value item, so flag it for the customer rather than \"fixing\" it yourself.",
   "gtVi": "Dựng tệp dưới tên tạm, kiểm đạt hết rồi mới đổi tên thay một lần giúp màn hình không bao giờ đọc phải bảng dở dang và vẫn giữ bản hôm qua nếu phép kiểm hỏng. Làm sạch chỉ chuẩn hoá định dạng chứ không tự sửa sự thật: 2.650.000 có thể là món hàng giá trị thật, nên phải liệt kê để khách xác nhận thay vì tự ý cắt số 0."
  },
  {
   "ch": 3,
   "nguon": "fde-3-6-du-lieu-ca-nhan",
   "en": "You need stable aliases for customer phone numbers in test data so you can tell when the same shop writes twice. A teammate proposes plain SHA-256:<pre><code>const alias = 'PH_' + crypto.createHash('sha256').update(cleanPhone).digest('hex').slice(0, 10);</code></pre>Why is HMAC with a secret key stored outside Git much safer than this approach?",
   "vi": "Bạn cần tạo bí danh cố định cho số điện thoại khách trong dữ liệu thử để vẫn nhận ra khi cùng một shop nhắn hai lần. Đồng nghiệp đề xuất băm SHA-256 thường:<pre><code>const alias = 'PH_' + crypto.createHash('sha256').update(cleanPhone).digest('hex').slice(0, 10);</code></pre>Vì sao dùng HMAC kèm khoá bí mật lưu ngoài Git an toàn hơn hẳn cách này?",
   "pa": [
    [
     "Phone numbers form a small space, so anyone can hash all of them in minutes and reverse plain SHA-256.",
     "Số điện thoại có ít khả năng nên ai cũng băm hết trong vài phút để tra ngược SHA-256 thường."
    ],
    [
     "Plain SHA-256 generates a different hash each time it runs on the same phone number, breaking repeat-message matching.",
     "SHA-256 thường sinh ra chuỗi khác nhau mỗi lần chạy trên cùng một số điện thoại, làm hỏng việc nhận ra tin nhắn lặp."
    ],
    [
     "Plain SHA-256 fails on punctuation like dots and <code>+84</code>, whereas HMAC automatically normalizes phone formats first.",
     "SHA-256 thường không xử lý được dấu chấm hay <code>+84</code>, còn HMAC tự động chuẩn hoá định dạng số trước khi băm."
    ],
    [
     "HMAC allows storing the secret key directly inside the repository so any teammate can inspect original phones easily.",
     "HMAC cho phép đặt thẳng khoá bí mật trong kho Git để đồng đội nào cũng dễ dàng tra ngược lại số điện thoại gốc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "There are only around a billion possible phone numbers, so an attacker can precompute plain SHA-256 hashes for every number in minutes and look up aliases. HMAC requires a secret key kept outside code and Git, preventing reversal by anyone without the key while still mapping the same phone to the same alias. Plain SHA-256 is deterministic, so consistency is not its weakness—brute-force lookup is.",
   "gtVi": "Số điện thoại chỉ nằm trong khoảng một tỷ khả năng, nên kẻ xấu có thể băm sẵn mọi số bằng SHA-256 thường trong vài phút rồi tra ngược ra số thật. HMAC đòi hỏi khoá bí mật giữ ngoài code và ngoài Git, vừa giữ bí danh cố định cho cùng một số vừa chặn tra ngược. SHA-256 thường vốn vẫn cho kết quả giống nhau mỗi lần chạy, điểm yếu của nó nằm ở chỗ dễ bị vét cạn."
  },
  {
   "ch": 4,
   "nguon": "fde-4-1-goi-api-la",
   "en": "A legacy accounting API returns HTTP <code>200</code> even on errors, with bodies like <code>{\"ok\": false, \"err\": \"bad key\"}</code> or <code>{\"ok\": false, \"err\": \"invalid amount\"}</code>, and HTTP <code>503</code> when busy. Your adapter classifies responses as:<pre><code>function classify(http, body) {\n  if (http &gt;= 500 || http === 429) return 'TEMP';\n  if (http === 401 || http === 403 || body.err === 'bad key') return 'BAD_KEY';\n  if (http &gt;= 400 || !body.ok) return 'REJECTED';\n  return 'OK';\n}</code></pre>Why must a batch sync worker separate <code>BAD_KEY</code> from <code>REJECTED</code>?",
   "vi": "Một API kế toán cũ luôn trả HTTP <code>200</code> kể cả khi lỗi, với thân như <code>{\"ok\": false, \"err\": \"bad key\"}</code> hay <code>{\"ok\": false, \"err\": \"invalid amount\"}</code>, và trả <code>503</code> khi bận. Lớp chuyển đổi phân loại câu trả lời như sau:<pre><code>function classify(http, body) {\n  if (http &gt;= 500 || http === 429) return 'TEMP';\n  if (http === 401 || http === 403 || body.err === 'bad key') return 'BAD_KEY';\n  if (http &gt;= 400 || !body.ok) return 'REJECTED';\n  return 'OK';\n}</code></pre>Vì sao chương trình đồng bộ theo lô phải tách riêng <code>BAD_KEY</code> khỏi <code>REJECTED</code>?",
   "pa": [
    [
     "<code>REJECTED</code> sets aside one bad receipt and continues, while <code>BAD_KEY</code> must stop the whole run.",
     "<code>REJECTED</code> chỉ để riêng một phiếu lỗi rồi chạy tiếp, còn <code>BAD_KEY</code> phải dừng cả lượt."
    ],
    [
     "<code>BAD_KEY</code> is a transient load issue solved by backoff, while <code>REJECTED</code> needs a server restart.",
     "<code>BAD_KEY</code> là lỗi tải tạm thời xử bằng nghỉ dài dần, còn <code>REJECTED</code> phải khởi động lại máy."
    ],
    [
     "Both <code>BAD_KEY</code> and <code>REJECTED</code> mean the API is busy, so retry both up to five times.",
     "Cả <code>BAD_KEY</code> lẫn <code>REJECTED</code> đều báo máy bận nên cần thử lại cả hai tối đa năm lần."
    ],
    [
     "<code>REJECTED</code> must halt the entire batch, while <code>BAD_KEY</code> marks one receipt failed and moves on.",
     "<code>REJECTED</code> phải dừng ngay cả lô, còn <code>BAD_KEY</code> chỉ đánh hỏng một phiếu rồi chạy tiếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Always ask whether an error belongs to one job or the whole system. An invalid amount is a problem with one receipt, so you set it aside for a person and keep syncing valid orders. A bad API key breaks every call, so continuing would wrongly mark the entire day's receipts as failed; instead, revert that job to waiting and stop immediately to alert IT.",
   "gtVi": "Gặp lỗi nào cũng cần hỏi đây là chuyện của một việc hay cả hệ thống. Số tiền không hợp lệ là lỗi riêng của một phiếu nên để riêng cho người xem và chạy tiếp các phiếu khác. Sai khoá API làm hỏng mọi lời gọi, nếu chạy tiếp sẽ đánh hỏng oan phiếu của cả ngày; thay vào đó phải trả việc về trạng thái chờ và dừng ngay để báo IT."
  },
  {
   "ch": 4,
   "nguon": "fde-4-2-thu-lai-chong-trung",
   "en": "On a refund screen, an agent clicks \"Refund\" three times when the UI hangs. The frontend creates a fresh <code>crypto.randomUUID()</code> idempotency key inside the button's <code>onClick</code> handler and retries timeouts immediately in a tight loop. What goes wrong?",
   "vi": "Trên màn hình hoàn tiền, nhân viên bấm nút \"Hoàn tiền\" ba lần khi giao diện bị đơ. Frontend tạo mới <code>crypto.randomUUID()</code> làm idempotency key ngay trong hàm <code>onClick</code> của nút và thử lại ngay lập tức không nghỉ khi hết giờ chờ. Chuyện gì sẽ xảy ra?",
   "pa": [
    [
     "Each click sends a new key causing three refunds, and tight retries overload a slow server.",
     "Mỗi lần bấm gửi khoá mới gây hoàn tiền ba lần, và thử lại dồn dập làm máy chủ càng nghẽn."
    ],
    [
     "The payment server automatically merges all three requests because they carry the same amount within sixty seconds.",
     "Máy chủ thanh toán sẽ tự gộp cả ba yêu cầu làm một vì chúng có cùng số tiền và gửi trong vòng sáu mươi giây."
    ],
    [
     "Generating a UUID inside <code>onClick</code> is correct; the only mistake is forgetting to gray out the button with CSS.",
     "Tạo UUID ngay trong <code>onClick</code> là đúng chuẩn; lỗi duy nhất chỉ là quên làm mờ nút bấm bằng CSS."
    ],
    [
     "Retrying immediately without backoff is safer for money calls because it finishes before database locks expire.",
     "Thử lại ngay không nghỉ an toàn hơn cho giao dịch tiền vì hoàn tất nhanh trước khi khoá CSDL hết hạn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "An idempotency key created when a button is clicked is decoration: three clicks produce three distinct keys and three refunds. The key must be tied to the business decision (such as the complaint ID) before clicking, and retries must use increasing backoff so you do not hammer a struggling server. Relying only on disabling a button in CSS fails on page reloads or network timeouts.",
   "gtVi": "Khoá chống trùng mà tạo ngay lúc bấm nút thì chỉ để trang trí: bấm ba lần sinh ra ba khoá khác nhau và hoàn tiền ba lần. Khoá phải gắn với quyết định nghiệp vụ (như mã khiếu nại) từ trước khi bấm, còn khi thử lại phải nghỉ dài dần để không đánh sập máy chủ đang bận. Chỉ dựa vào làm mờ nút trên giao diện vẫn hỏng khi tải lại trang hay hết giờ chờ."
  },
  {
   "ch": 4,
   "nguon": "fde-4-4-hang-doi",
   "en": "Before creating a receipt, your sender always searches the accounting system for the job's mark. Your single-worker SQLite queue sets a job's status to <code>'running'</code> before calling the accounting API and to <code>'done'</code> afterward. The server loses power mid-request while one job is still <code>'running'</code>. On restart, what happens without recovery code, and why is resetting <code>'running'</code> to <code>'waiting'</code> safe here?",
   "vi": "Trước khi tạo phiếu, chương trình gửi luôn tìm dấu của việc đó bên phần mềm kế toán. Hàng đợi SQLite một worker đổi trạng thái việc sang <code>'running'</code> trước khi gọi API kế toán rồi đổi sang <code>'done'</code> khi xong. Máy chủ mất điện giữa chừng khi một việc đang ở <code>'running'</code>. Khi bật lại mà chưa có mã phục hồi thì sao, và vì sao đặt lại về <code>'waiting'</code> ở đây là an toàn?",
   "pa": [
    [
     "It stays stuck in <code>'running'</code> forever; resetting is safe with one worker and a pre-write mark check.",
     "Việc đó kẹt mãi ở <code>'running'</code>; đặt lại an toàn nhờ có một worker và bước tìm dấu trước khi ghi."
    ],
    [
     "SQLite automatically rolls back committed <code>'running'</code> rows to <code>'waiting'</code> on restart, so no startup reset query is needed.",
     "SQLite tự động trả các dòng <code>'running'</code> đã commit về <code>'waiting'</code> khi khởi động lại nên không cần lệnh khôi phục lúc mở máy."
    ],
    [
     "Resetting <code>'running'</code> to <code>'waiting'</code> is unsafe because it always creates a second receipt even when the sender searches by mark first.",
     "Đặt lại <code>'running'</code> về <code>'waiting'</code> rất nguy hiểm vì luôn tạo phiếu thu thứ hai kể cả khi chương trình gửi tìm dấu trước."
    ],
    [
     "Launching twenty parallel workers instead of one prevents stuck jobs and clears the legacy accounting backlog much faster.",
     "Chạy song song hai mươi worker thay vì một sẽ tránh việc bị kẹt và xử lý tồn đọng trên phần mềm kế toán cũ nhanh hơn nhiều."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Once <code>'running'</code> is committed to SQLite, restarting the process does not revert it, so a worker that only selects <code>'waiting'</code> rows will never touch it again. Running <code>UPDATE jobs SET status = 'waiting' WHERE status = 'running'</code> on startup is safe here because only one worker runs at a time and the sender looks up its mark before creating a receipt. Running 20 parallel workers would overwhelm the legacy server and risk race conditions.",
   "gtVi": "Khi trạng thái <code>'running'</code> đã ghi vào SQLite thì khởi động lại không tự hoàn tác, nên worker chỉ lấy dòng <code>'waiting'</code> sẽ bỏ quên việc đó mãi mãi. Chạy lệnh đặt lại <code>'running'</code> về <code>'waiting'</code> lúc khởi động là an toàn vì chỉ có một worker chạy và bộ gửi luôn tìm dấu trước khi tạo phiếu. Chạy hai mươi worker song song sẽ làm quá tải hệ thống kế toán cũ và gây tranh chấp."
  },
  {
   "ch": 4,
   "nguon": "fde-4-6-n8n-mcp",
   "en": "A client wants an MCP tool for order lookups across multiple assistants, plus an automated daily 17:00 summary message to accounting. Which TWO practices follow sound FDE engineering? (Choose TWO)",
   "vi": "Khách muốn mở một công cụ MCP tra cứu đơn cho nhiều trợ lý dùng chung, kèm một luồng tự động nhắn tổng kết lúc 17:00 hằng ngày cho kế toán. HAI cách làm nào đúng nguyên tắc kỹ thuật FDE? (Chọn HAI)",
   "pa": [
    [
     "Enforce single-order lookup and omit receiver PII inside the MCP tool function itself rather than in prompt text.",
     "Đặt giới hạn chỉ tra một đơn và bỏ dữ liệu cá nhân người nhận ngay trong hàm của công cụ MCP thay vì chỉ dặn trong prompt."
    ],
    [
     "Attach an error workflow with a named owner to the 17:00 message flow, and keep money-moving receipt creation in tested code.",
     "Gắn luồng báo lỗi kèm tên người phụ trách cho tin nhắn 17:00, còn phần tạo phiếu thu dính tới tiền thì giữ trong code có test."
    ],
    [
     "Install popular third-party MCP servers straight onto the client's server without reading what they can access.",
     "Cài thẳng các máy chủ MCP phổ biến từ cộng đồng lên máy chủ khách mà không cần xem chúng chạm được vào đâu."
    ],
    [
     "Put both the 17:00 summary message and all 151 daily accounting receipts into one visual workflow so staff can edit both.",
     "Đưa cả tin nhắn tổng kết 17:00 lẫn 151 phiếu thu kế toán hằng ngày vào chung một luồng kéo thả để nhân viên tự sửa cả hai."
    ],
    [
     "Skip checking the workflow tool's license terms as long as the package installs and starts locally via <code>npx</code>.",
     "Không cần xem giấy phép của công cụ nối luồng miễn là tải về và khởi chạy nội bộ được bằng <code>npx</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Putting safety limits inside the tool function guarantees every assistant plugged into MCP obeys them even if prompted maliciously. Visual flows fit changeable notifications with an error workflow and clear owner, whereas money-moving integrations belong in tested code with idempotency. Unaudited MCP servers run with host privileges, and downloadable tools can still have commercial license restrictions.",
   "gtVi": "Đặt giới hạn ngay trong hàm công cụ đảm bảo mọi trợ lý cắm qua MCP đều phải tuân thủ kể cả khi bị lừa qua lời nhắn. Luồng kéo thả hợp với tin báo hay đổi câu chữ có luồng bắt lỗi và người giữ rõ ràng, còn việc dính tới tiền phải viết bằng code có test và chống trùng. Máy chủ MCP chưa kiểm tra chạy với quyền của máy chủ khách, còn công cụ tải miễn phí vẫn có thể bị ràng buộc giấy phép."
  },
  {
   "ch": 4,
   "nguon": "fde-4-9-lab-noi-erp",
   "en": "Your nightly sync checks its local SQLite queue and reports <code>127 done, 0 failed</code>. However, your end-of-run reconciliation reads receipts back from the accounting API and finds <code>0</code> receipts because IT restored a database backup earlier that day. What should your program do?",
   "vi": "Tác vụ đồng bộ tối xem hàng đợi SQLite nội bộ và báo <code>127 xong, 0 hỏng</code>. Tuy nhiên, bước đối chiếu cuối lượt đọc ngược phiếu thu từ API kế toán thì thấy <code>0</code> phiếu vì ban ngày IT vừa khôi phục bản sao lưu cũ. Chương trình nên làm gì?",
   "pa": [
    [
     "Stop, alert IT and accounting, and re-send only after they confirm what happened.",
     "Dừng lại, báo IT và kế toán, rồi chỉ gửi lại sau khi họ xác nhận nguyên nhân."
    ],
    [
     "Trust the queue's <code>127 done</code> report because every call originally returned HTTP <code>200</code>.",
     "Tin báo cáo <code>127 xong</code> của hàng đợi vì mọi lời gọi lúc đầu đều nhận HTTP <code>200</code>."
    ],
    [
     "Silently reset all 127 jobs to <code>'waiting'</code> and re-send them overnight so books match.",
     "Âm thầm đặt lại 127 việc về <code>'waiting'</code> rồi gửi lại trong đêm để sổ tự khớp."
    ],
    [
     "Delete the queue and ask accounting to delete partial entries before re-running on the 1st.",
     "Xoá hàng đợi và nhờ kế toán xoá các phiếu lẻ trước khi chạy lại vào mùng 1 đầu tháng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Trusting your own queue is like grading your own exam; reading back from the accounting API is what caught the backup rollback. Losing 127 receipts in one day is an incident, not a minor retry—silently re-sending would hide a major operational event and risk colliding with IT's recovery. Also, accountants reverse rather than delete entries, and the 1st to 5th are month-end closing days to stay away from.",
   "gtVi": "Chỉ tin hàng đợi của chính mình giống như học sinh tự chấm bài; đọc ngược từ phía kế toán mới phát hiện vụ khôi phục sao lưu. Mất trắng 127 phiếu trong một ngày là sự cố lớn, âm thầm gửi lại sẽ che giấu sự cố và dễ va chạm với việc xử lý của IT. Ngoài ra kế toán ghi bút toán đảo chứ không xoá, và mùng 1 tới mùng 5 là kỳ chốt sổ không được đụng vào."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>Write <code>reconcileCod(systemOrders, sheetRows, statusMap)</code> to clean raw order data, validate an accountant's COD spreadsheet, and reconcile both sources line by line without modifying inputs.</p><p><strong>Inputs:</strong></p><ul><li><code>systemOrders</code>: array of <code>{ code, status, cod }</code>.</li><li><code>sheetRows</code>: array of <code>{ row, label, code, amount }</code>.</li><li><code>statusMap</code>: plain object mapping raw status strings to canonical values (<code>\"DELIVERED\"</code>, <code>\"ON_THE_WAY\"</code>, <code>\"RETURNED\"</code>, <code>\"CANCELLED\"</code>).</li></ul><p><strong>Rules (fail loudly by throwing an <code>Error</code> on invalid data):</strong></p><ul><li><strong>Order code normalization:</strong> trim whitespace, match <code>/^\\s*ct[\\s-]*(\\d{6})\\s*$/i</code>, normalize to <code>\"CT\" + 6 digits</code>. Throw an <code>Error</code> if invalid.</li><li><strong>Strict amount parsing:</strong> <code>null</code>, <code>undefined</code>, or empty/blank string parses to <code>0</code>. Non-negative integer numbers are valid. Strings (after <code>trim()</code>) must match either plain digits (<code>/^\\d+$/</code>) or dot-grouped thousands with trailing <code>d</code> (<code>/^\\d{1,3}(\\.\\d{3})*d$/</code>, e.g. <code>\"350.000d\"</code>). Any negative, decimal, or malformed value must throw an <code>Error</code>.</li><li><strong>System expected map:</strong> for each order, if <code>status</code> is not an own property of <code>statusMap</code>, throw an <code>Error</code>. Validate code and amount for every order. Keep only orders whose canonical status is <code>\"DELIVERED\"</code> and cleaned <code>cod &gt; 0</code> in the system map.</li><li><strong>Spreadsheet parsing &amp; control total:</strong> skip rows where <code>label === \"Subtotal\"</code>. If <code>label === \"TOTAL\"</code>, parse its amount as the expected control total and skip it from data rows. For all other rows, normalize <code>code</code> and parse <code>amount</code>. After reading all rows, if a <code>TOTAL</code> row existed and the sum of data row amounts does not equal it, throw an <code>Error</code>.</li><li><strong>Line-by-line reconciliation:</strong> iterate cleaned sheet rows in order with a <code>seen</code> set of normalized codes. Each row goes into exactly one group (with <code>diff = sheetAmount - sysAmount</code>):<ul><li>Already in <code>seen</code>: <code>\"duplicate\"</code> (<code>sysAmount = 0</code>).</li><li>Not in system map: <code>\"sheet_only\"</code> (<code>sysAmount = 0</code>).</li><li>Equal to system amount: <code>\"match\"</code>.</li><li><code>sheetAmount * 10 === sysAmount</code>: <code>\"missing_zero\"</code>.</li><li><code>sheetAmount &lt; sysAmount</code>: <code>\"lower\"</code>.</li><li><code>sheetAmount &gt; sysAmount</code>: <code>\"higher\"</code>.</li></ul>Add each row's code to <code>seen</code>. Finally, every code in the system map not in <code>seen</code> goes into <code>\"system_only\"</code> (<code>sheetAmount = 0</code>, <code>diff = -sysAmount</code>).</li></ul><p><strong>Return:</strong> <code>{ groups, sysTotal, sheetTotal, netDiff, grossDiff }</code> where <code>groups</code> maps all 7 keys (<code>match</code>, <code>missing_zero</code>, <code>lower</code>, <code>higher</code>, <code>duplicate</code>, <code>sheet_only</code>, <code>system_only</code>) to <code>{ count, diff }</code>, <code>netDiff = sheetTotal - sysTotal</code>, and <code>grossDiff</code> is the sum of <code>Math.abs(groups[k].diff)</code> across all 7 groups.</p><p><code>sysTotal</code> is the sum of the system map; <code>sheetTotal</code> is the sum of every data row of the sheet, repeated and sheet-only rows included.</p>",
   "vi": "<p>Viết hàm <code>reconcileCod(systemOrders, sheetRows, statusMap)</code> để làm sạch dữ liệu đơn hàng thô, kiểm tra sổ thu hộ của kế toán và đối chiếu hai nguồn theo từng dòng mà không sửa dữ liệu gốc.</p><p><strong>Đầu vào:</strong></p><ul><li><code>systemOrders</code>: mảng các đối tượng <code>{ code, status, cod }</code>.</li><li><code>sheetRows</code>: mảng các đối tượng <code>{ row, label, code, amount }</code>.</li><li><code>statusMap</code>: đối tượng ánh xạ trạng thái thô sang trạng thái chuẩn (<code>\"DELIVERED\"</code>, <code>\"ON_THE_WAY\"</code>, <code>\"RETURNED\"</code>, <code>\"CANCELLED\"</code>).</li></ul><p><strong>Quy tắc (gặp dữ liệu sai phải ném <code>Error</code> ngay, không bỏ qua im lặng):</strong></p><ul><li><strong>Chuẩn hoá mã đơn:</strong> bỏ khoảng trắng thừa, khớp <code>/^\\s*ct[\\s-]*(\\d{6})\\s*$/i</code>, chuẩn hoá thành <code>\"CT\" + 6 chữ số</code>. Không khớp thì ném <code>Error</code>.</li><li><strong>Đọc số tiền nghiêm ngặt:</strong> <code>null</code>, <code>undefined</code> hoặc chuỗi rỗng/chỉ khoảng trắng tính là <code>0</code>. Số nguyên không âm là hợp lệ. Chuỗi (sau <code>trim()</code>) phải khớp hoặc toàn chữ số (<code>/^\\d+$/</code>) hoặc nhóm ba số cách bằng dấu chấm kết thúc bằng <code>d</code> (<code>/^\\d{1,3}(\\.\\d{3})*d$/</code>, ví dụ <code>\"350.000d\"</code>). Số âm, số thập phân hoặc chuỗi sai dạng đều phải ném <code>Error</code>.</li><li><strong>Bản đồ hệ thống:</strong> với mỗi đơn, nếu <code>status</code> không phải thuộc tính riêng của <code>statusMap</code> thì ném <code>Error</code>. Kiểm tra mã và tiền cho mọi đơn. Chỉ giữ các đơn có trạng thái chuẩn <code>\"DELIVERED\"</code> và <code>cod &gt; 0</code> vào tập đối chiếu hệ thống.</li><li><strong>Đọc sổ và tổng kiểm:</strong> bỏ qua dòng có <code>label === \"Subtotal\"</code>. Nếu <code>label === \"TOTAL\"</code>, đọc số tiền làm tổng kiểm dự kiến và không tính vào dòng dữ liệu. Với các dòng còn lại, chuẩn hoá <code>code</code> và đọc <code>amount</code>. Đọc xong, nếu có dòng <code>TOTAL</code> mà tổng tiền các dòng dữ liệu không bằng tổng kiểm thì ném <code>Error</code>.</li><li><strong>Đối chiếu từng dòng:</strong> duyệt các dòng dữ liệu đã làm sạch theo thứ tự cùng tập <code>seen</code> lưu mã đã gặp. Mỗi dòng rơi vào đúng một nhóm (<code>diff = sheetAmount - sysAmount</code>):<ul><li>Đã có trong <code>seen</code>: <code>\"duplicate\"</code> (<code>sysAmount = 0</code>).</li><li>Không có trong bản đồ hệ thống: <code>\"sheet_only\"</code> (<code>sysAmount = 0</code>).</li><li>Bằng số tiền hệ thống: <code>\"match\"</code>.</li><li><code>sheetAmount * 10 === sysAmount</code>: <code>\"missing_zero\"</code>.</li><li><code>sheetAmount &lt; sysAmount</code>: <code>\"lower\"</code>.</li><li><code>sheetAmount &gt; sysAmount</code>: <code>\"higher\"</code>.</li></ul>Thêm mã vào <code>seen</code>. Cuối cùng, mọi mã có trong bản đồ hệ thống nhưng không có trong <code>seen</code> đưa vào <code>\"system_only\"</code> (<code>sheetAmount = 0</code>, <code>diff = -sysAmount</code>).</li></ul><p><strong>Trả về:</strong> <code>{ groups, sysTotal, sheetTotal, netDiff, grossDiff }</code>, trong đó <code>groups</code> gồm đủ 7 khoá (<code>match</code>, <code>missing_zero</code>, <code>lower</code>, <code>higher</code>, <code>duplicate</code>, <code>sheet_only</code>, <code>system_only</code>) ứng với <code>{ count, diff }</code>, <code>netDiff = sheetTotal - sysTotal</code>, và <code>grossDiff</code> là tổng <code>Math.abs(groups[k].diff)</code> của cả 7 nhóm.</p><p><code>sysTotal</code> là tổng của bản đồ hệ thống; <code>sheetTotal</code> là tổng mọi dòng dữ liệu của sổ, tính cả dòng trùng và dòng chỉ có trong sổ.</p>",
   "cho": "const STATUS_MAP = {\n  'DELIVERED': 'DELIVERED',\n  'Da giao': 'DELIVERED',\n  'da giao': 'DELIVERED',\n  'Giao xong': 'DELIVERED',\n  'OUT_FOR_DELIVERY': 'ON_THE_WAY',\n  'Dang giao': 'ON_THE_WAY',\n  'RETURNED': 'RETURNED',\n  'Hoan': 'RETURNED',\n  'CANCELLED': 'CANCELLED',\n  'Huy': 'CANCELLED'\n};\n\nfunction formatResult(res) {\n  const keys = ['match', 'missing_zero', 'lower', 'higher', 'duplicate', 'sheet_only', 'system_only'];\n  const lines = keys.map(k => `${k}: count=${res.groups[k].count} diff=${res.groups[k].diff}`);\n  lines.push(`totals: sys=${res.sysTotal} sheet=${res.sheetTotal} net=${res.netDiff} gross=${res.grossDiff}`);\n  return lines.join('\\n');\n}",
   "viet": "function reconcileCod(systemOrders, sheetRows, statusMap) {\n  // write your solution here\n}",
   "chay": "// Case 1: full reconciliation with dirty formats and all 7 groups\nconst orders1 = [\n  { code: 'CT110001', status: 'DELIVERED', cod: '350.000d' },\n  { code: 'ct-110002', status: 'Da giao', cod: 790000 },\n  { code: ' CT 110003 ', status: 'Giao xong', cod: '520.000d' },\n  { code: 'CT110004', status: 'da giao', cod: '400000' },\n  { code: 'CT110005', status: 'DELIVERED', cod: '600.000d' },\n  { code: 'CT110006', status: 'DELIVERED', cod: '320.000d' },\n  { code: 'CT110007', status: 'OUT_FOR_DELIVERY', cod: '250.000d' },\n  { code: 'CT110008', status: 'RETURNED', cod: '180.000d' },\n  { code: 'CT110009', status: 'DELIVERED', cod: '0' },\n  { code: 'CT110010', status: 'CANCELLED', cod: '' }\n];\nconst sheet1 = [\n  { row: 5, label: 'data', code: 'CT110001', amount: '350.000d' },\n  { row: 6, label: 'data', code: ' ct 110002 ', amount: 79000 },\n  { row: 7, label: 'data', code: 'CT-110003', amount: '500000' },\n  { row: 8, label: 'Subtotal', code: '', amount: 929000 },\n  { row: 9, label: 'data', code: 'CT110004', amount: '450.000d' },\n  { row: 10, label: 'data', code: 'CT110005', amount: 600000 },\n  { row: 11, label: 'data', code: 'ct110005', amount: '600.000d' },\n  { row: 12, label: 'data', code: 'CT110007', amount: 250000 },\n  { row: 13, label: 'TOTAL', code: '', amount: 2829000 }\n];\nconsole.log('=== Case 1 ===');\nconsole.log(formatResult(reconcileCod(orders1, sheet1, STATUS_MAP)));\n\n// Case 2: empty inputs\nconst res2 = reconcileCod([], [], STATUS_MAP);\nconsole.log(`=== Case 2 === sys=${res2.sysTotal} sheet=${res2.sheetTotal} net=${res2.netDiff} gross=${res2.grossDiff}`);\n\n// Case 3-6: fail-loudly checks\nfunction expectThrow(name, fn) {\n  try {\n    fn();\n    console.log(name + ': NO_ERROR');\n  } catch (e) {\n    console.log(name + ': ERROR');\n  }\n}\n\nexpectThrow('case3_unknown_status', () =>\n  reconcileCod([{ code: 'CT110020', status: 'Giao roi', cod: 100000 }], [], STATUS_MAP)\n);\nexpectThrow('case4_negative_amount', () =>\n  reconcileCod([{ code: 'CT110021', status: 'DELIVERED', cod: '-5000' }], [], STATUS_MAP)\n);\nexpectThrow('case5_decimal_amount', () =>\n  reconcileCod([{ code: 'CT110022', status: 'DELIVERED', cod: '19000.50' }], [], STATUS_MAP)\n);\nexpectThrow('case6_bad_total', () =>\n  reconcileCod(\n    [{ code: 'CT110023', status: 'DELIVERED', cod: 100000 }],\n    [\n      { row: 5, label: 'data', code: 'CT110023', amount: 100000 },\n      { row: 6, label: 'TOTAL', code: '', amount: 101000 }\n    ],\n    STATUS_MAP\n  )\n);",
   "giai": "function reconcileCod(systemOrders, sheetRows, statusMap) {\n  // Normalize order code to CT + 6 digits\n  function normCode(raw, ctx) {\n    if (typeof raw !== 'string') throw new Error('Invalid code: ' + ctx);\n    const m = raw.match(/^\\s*ct[\\s-]*(\\d{6})\\s*$/i);\n    if (!m) throw new Error('Invalid code: ' + ctx);\n    return 'CT' + m[1];\n  }\n\n  // Strictly parse integer VND amount\n  function parseAmount(raw, ctx) {\n    if (raw === null || raw === undefined || raw === '') return 0;\n    if (typeof raw === 'number') {\n      if (!Number.isInteger(raw) || raw < 0) throw new Error('Invalid amount: ' + ctx);\n      return raw;\n    }\n    if (typeof raw === 'string') {\n      const s = raw.trim();\n      if (s === '') return 0;\n      if (!/^(?:\\d+|\\d{1,3}(?:\\.\\d{3})*d)$/.test(s)) {\n        throw new Error('Invalid amount: ' + ctx);\n      }\n      return Number(s.replace(/\\D/g, ''));\n    }\n    throw new Error('Invalid amount: ' + ctx);\n  }\n\n  const sysMap = new Map();\n  for (const o of systemOrders) {\n    if (!Object.prototype.hasOwnProperty.call(statusMap, o.status)) {\n      throw new Error('Unknown status: ' + o.status);\n    }\n    const cleanStatus = statusMap[o.status];\n    const code = normCode(o.code, 'order ' + o.code);\n    const amount = parseAmount(o.cod, code);\n    if (cleanStatus === 'DELIVERED' && amount > 0) {\n      sysMap.set(code, amount);\n    }\n  }\n\n  const cleanedRows = [];\n  let expectedControlTotal = null;\n  for (const r of sheetRows) {\n    if (r.label === 'Subtotal') continue;\n    if (r.label === 'TOTAL') {\n      expectedControlTotal = parseAmount(r.amount, 'TOTAL');\n      continue;\n    }\n    const code = normCode(r.code, 'row ' + r.row);\n    const amount = parseAmount(r.amount, 'row ' + r.row);\n    cleanedRows.push({ code, amount });\n  }\n\n  const sheetTotal = cleanedRows.reduce((acc, r) => acc + r.amount, 0);\n  if (expectedControlTotal !== null && sheetTotal !== expectedControlTotal) {\n    throw new Error('Control total mismatch');\n  }\n\n  const keys = ['match', 'missing_zero', 'lower', 'higher', 'duplicate', 'sheet_only', 'system_only'];\n  const groups = {};\n  for (const k of keys) groups[k] = { count: 0, diff: 0 };\n\n  const seen = new Set();\n  for (const r of cleanedRows) {\n    let g;\n    let diff;\n    if (seen.has(r.code)) {\n      g = 'duplicate';\n      diff = r.amount;\n    } else if (!sysMap.has(r.code)) {\n      g = 'sheet_only';\n      diff = r.amount;\n    } else {\n      const expected = sysMap.get(r.code);\n      diff = r.amount - expected;\n      if (r.amount === expected) g = 'match';\n      else if (r.amount * 10 === expected) g = 'missing_zero';\n      else if (r.amount < expected) g = 'lower';\n      else g = 'higher';\n    }\n    seen.add(r.code);\n    groups[g].count += 1;\n    groups[g].diff += diff;\n  }\n\n  let sysTotal = 0;\n  for (const [code, expected] of sysMap.entries()) {\n    sysTotal += expected;\n    if (!seen.has(code)) {\n      groups.system_only.count += 1;\n      groups.system_only.diff -= expected;\n    }\n  }\n\n  const netDiff = sheetTotal - sysTotal;\n  const grossDiff = keys.reduce((acc, k) => acc + Math.abs(groups[k].diff), 0);\n  return { groups, sysTotal, sheetTotal, netDiff, grossDiff };\n}",
   "rubric": [
    [
     "clean",
     "Strict normalization of order codes, status map check, and VND amounts (fails loudly on invalid values)",
     "Chuẩn hoá đúng mã đơn, kiểm bảng trạng thái và đọc tiền chặt chẽ (ném lỗi khi sai dạng)",
     1
    ],
    [
     "sheet",
     "Skips Subtotal rows and validates data sum against TOTAL control row",
     "Bỏ qua dòng Subtotal và kiểm khớp tổng các dòng dữ liệu với dòng TOTAL",
     1
    ],
    [
     "groups",
     "Classifies every row into exactly one of the 7 reconciliation groups with accurate counts and diffs",
     "Xếp mỗi dòng vào đúng một trong 7 nhóm đối chiếu với số dòng và phần lệch chính xác",
     1
    ],
    [
     "totals",
     "Computes sysTotal, sheetTotal, netDiff, and grossDiff correctly including edge cases",
     "Tính đúng sysTotal, sheetTotal, netDiff và grossDiff kể cả trường hợp biên",
     1
    ]
   ],
   "sai": [
    [
     "forget_skip_subtotal",
     "if (r.label === 'Subtotal') continue;",
     "if (false) continue;"
    ],
    [
     "lower_before_missing_zero",
     "else if (r.amount * 10 === expected) g = 'missing_zero';\n      else if (r.amount < expected) g = 'lower';",
     "else if (r.amount < expected) g = 'lower';\n      else if (r.amount * 10 === expected) g = 'missing_zero';"
    ],
    [
     "include_non_delivered_or_zero",
     "if (cleanStatus === 'DELIVERED' && amount > 0) {",
     "if (amount >= 0) {"
    ],
    [
     "loose_amount_strip",
     "if (!/^(?:\\d+|\\d{1,3}(?:\\.\\d{3})*d)$/.test(s)) {\n        throw new Error('Invalid amount: ' + ctx);\n      }",
     "if (false) throw new Error('Invalid amount');"
    ],
    [
     "skip_control_total_check",
     "if (expectedControlTotal !== null && sheetTotal !== expectedControlTotal) {\n    throw new Error('Control total mismatch');\n  }",
     "if (false) throw new Error('Control total mismatch');"
    ],
    [
     "gross_equals_abs_net",
     "const grossDiff = keys.reduce((acc, k) => acc + Math.abs(groups[k].diff), 0);",
     "const grossDiff = Math.abs(netDiff);"
    ]
   ],
   "dung": [
    [
     "object_hasOwn",
     "if (!Object.prototype.hasOwnProperty.call(statusMap, o.status)) {",
     "if (!Object.hasOwn(statusMap, o.status)) {"
    ],
    [
     "loop_for_grossDiff",
     "const grossDiff = keys.reduce((acc, k) => acc + Math.abs(groups[k].diff), 0);",
     "let grossDiff = 0;\n  for (const k of keys) grossDiff += Math.abs(groups[k].diff);"
    ]
   ],
   "ket_qua": "=== Case 1 ===\nmatch: count=2 diff=0\nmissing_zero: count=1 diff=-711000\nlower: count=1 diff=-20000\nhigher: count=1 diff=50000\nduplicate: count=1 diff=600000\nsheet_only: count=1 diff=250000\nsystem_only: count=1 diff=-320000\ntotals: sys=2980000 sheet=2829000 net=-151000 gross=1951000\n=== Case 2 === sys=0 sheet=0 net=0 gross=0\ncase3_unknown_status: ERROR\ncase4_negative_amount: ERROR\ncase5_decimal_amount: ERROR\ncase6_bad_total: ERROR"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>Write <code>runReceiptSync(jobs, api, maxTries)</code> to push COD receipts through a resilient queue to a legacy accounting API that may time out after writing, return HTTP 200 with <code>ok: false</code>, or go offline.</p><p><strong>Inputs:</strong></p><ul><li><code>jobs</code>: array of <code>{ orderCode, amount, date }</code> where <code>date</code> is ISO <code>\"YYYY-MM-DD\"</code> and <code>amount</code> is an integer.</li><li><code>api</code>: synchronous client with <code>findByNote(note)</code> and <code>createReceipt({ orderCode, amountStr, dateVN, note })</code>. Each returns either <code>{ timeout: true }</code> or <code>{ http, body }</code>.</li><li><code>maxTries</code>: positive integer maximum attempts for temporary errors per job.</li></ul><p><strong>Rules:</strong></p><ul><li><strong>Deduplication &amp; queue setup:</strong> deduplicate input jobs by <code>(orderCode, date)</code>, keeping the first occurrence (the same order delivered again on another date is a new receipt). Create each queue item as <code>{ orderCode, amount, date, mark, status: \"waiting\", tries: 0, receiptNo: null, error: null }</code> with <code>mark = \"CT-SYNC/\" + orderCode + \"/\" + date</code>.</li><li><strong>Response classification:</strong><ul><li><code>TEMP</code>: <code>!res || res.timeout || res.http &gt;= 500 || res.http === 429</code>.</li><li><code>BAD_KEY</code>: <code>res.http === 401 || res.http === 403 || (res.body &amp;&amp; res.body.err === \"bad key\")</code>.</li><li><code>REJECTED</code>: <code>res.http &gt;= 400 || !res.body || !res.body.ok</code>.</li><li><code>OK</code>: otherwise.</li></ul></li><li><strong>Queue loop &amp; circuit breaker:</strong> track <code>consecutiveTemp = 0</code>. While <code>consecutiveTemp &lt; 3</code>, pick the <code>\"waiting\"</code> job with the lowest <code>tries</code> (breaking ties by earliest position in the queue). If none exist, stop with <code>stoppedReason = \"completed\"</code>.</li><li><strong>Per-job execution:</strong> increment <code>job.tries += 1</code>.<ul><li>First call <code>api.findByNote(job.mark)</code>. If <code>OK</code> and <code>body.receipts.length &gt; 0</code>, reset <code>consecutiveTemp = 0</code>, set <code>status = \"done\"</code>, <code>receiptNo = body.receipts[0].receiptNo</code>, <code>error = null</code>, and move to the next job.</li><li>Otherwise, convert <code>date</code> from <code>YYYY-MM-DD</code> to <code>DD/MM/YYYY</code> and call <code>api.createReceipt({ orderCode: job.orderCode, amountStr: String(job.amount), dateVN, note: job.mark })</code>. If <code>OK</code>, reset <code>consecutiveTemp = 0</code>, set <code>status = \"done\"</code>, <code>receiptNo = body.receiptNo</code>, <code>error = null</code>.</li><li>On either call: if <code>BAD_KEY</code>, decrement <code>job.tries -= 1</code>, leave <code>status = \"waiting\"</code>, and stop immediately with <code>stoppedReason = \"bad_key\"</code>. If <code>TEMP</code>, increment <code>consecutiveTemp += 1</code>, set <code>error = \"unknown\"</code>, and set <code>status = job.tries &gt;= maxTries ? \"failed_unknown\" : \"waiting\"</code>. If <code>REJECTED</code>, reset <code>consecutiveTemp = 0</code>, set <code>status = \"failed_rejected\"</code>, and record the error message.</li></ul></li><li>If the loop exits because <code>consecutiveTemp &gt;= 3</code>, set <code>stoppedReason = \"server_down\"</code>.</li></ul><p><strong>Return:</strong> <code>{ stoppedReason, jobs }</code> where <code>jobs</code> is the deduplicated queue array in original order.</p><p>The error reason of a rejected job is <code>body.err</code>, or <code>\"HTTP \" + http</code> when there is none. A receipt is created only when the search answers <code>OK</code> with an empty list.</p>",
   "vi": "<p>Viết hàm <code>runReceiptSync(jobs, api, maxTries)</code> để đẩy phiếu thu hộ qua hàng đợi chống trùng vào một API kế toán cũ có thể hết giờ chờ sau khi đã ghi, trả HTTP 200 kèm <code>ok: false</code> hoặc ngừng hoạt động.</p><p><strong>Đầu vào:</strong></p><ul><li><code>jobs</code>: mảng các việc <code>{ orderCode, amount, date }</code> với <code>date</code> dạng ISO <code>\"YYYY-MM-DD\"</code> và <code>amount</code> là số nguyên.</li><li><code>api</code>: client đồng bộ có hai hàm <code>findByNote(note)</code> và <code>createReceipt({ orderCode, amountStr, dateVN, note })</code>, trả về <code>{ timeout: true }</code> hoặc <code>{ http, body }</code>.</li><li><code>maxTries</code>: số lần thử tối đa (số nguyên dương) cho lỗi tạm thời của mỗi việc.</li></ul><p><strong>Quy tắc:</strong></p><ul><li><strong>Khử trùng và khởi tạo hàng đợi:</strong> loại bỏ việc trùng theo cặp <code>(orderCode, date)</code>, giữ phần tử xuất hiện đầu tiên (cùng mã đơn nhưng giao lại vào ngày khác vẫn là phiếu mới). Mỗi phần tử hàng đợi gồm <code>{ orderCode, amount, date, mark, status: \"waiting\", tries: 0, receiptNo: null, error: null }</code> với <code>mark = \"CT-SYNC/\" + orderCode + \"/\" + date</code>.</li><li><strong>Phân loại phản hồi:</strong><ul><li><code>TEMP</code>: <code>!res || res.timeout || res.http &gt;= 500 || res.http === 429</code>.</li><li><code>BAD_KEY</code>: <code>res.http === 401 || res.http === 403 || (res.body &amp;&amp; res.body.err === \"bad key\")</code>.</li><li><code>REJECTED</code>: <code>res.http &gt;= 400 || !res.body || !res.body.ok</code>.</li><li><code>OK</code>: các trường hợp còn lại.</li></ul></li><li><strong>Vòng lặp hàng đợi và ngắt mạch:</strong> theo dõi <code>consecutiveTemp = 0</code>. Khi <code>consecutiveTemp &lt; 3</code>, chọn việc đang <code>\"waiting\"</code> có <code>tries</code> nhỏ nhất (bằng nhau thì chọn việc đứng trước trong hàng đợi). Hết việc chờ thì dừng với <code>stoppedReason = \"completed\"</code>.</li><li><strong>Xử lý từng việc:</strong> tăng <code>job.tries += 1</code>.<ul><li>Gọi <code>api.findByNote(job.mark)</code> trước. Nếu <code>OK</code> và <code>body.receipts.length &gt; 0</code>, đặt <code>consecutiveTemp = 0</code>, <code>status = \"done\"</code>, <code>receiptNo = body.receipts[0].receiptNo</code>, <code>error = null</code> và chuyển sang việc kế.</li><li>Nếu chưa có, đổi <code>date</code> từ <code>YYYY-MM-DD</code> sang <code>DD/MM/YYYY</code> rồi gọi <code>api.createReceipt({ orderCode: job.orderCode, amountStr: String(job.amount), dateVN, note: job.mark })</code>. Nếu <code>OK</code>, đặt <code>consecutiveTemp = 0</code>, <code>status = \"done\"</code>, <code>receiptNo = body.receiptNo</code>, <code>error = null</code>.</li><li>Ở cả hai lời gọi: nếu <code>BAD_KEY</code>, trả lại <code>job.tries -= 1</code>, giữ <code>status = \"waiting\"</code> và dừng ngay với <code>stoppedReason = \"bad_key\"</code>. Nếu <code>TEMP</code>, tăng <code>consecutiveTemp += 1</code>, ghi <code>error = \"unknown\"</code>, và đặt <code>status = job.tries &gt;= maxTries ? \"failed_unknown\" : \"waiting\"</code>. Nếu <code>REJECTED</code>, đặt <code>consecutiveTemp = 0</code>, <code>status = \"failed_rejected\"</code> và ghi lý do lỗi.</li></ul></li><li>Nếu vòng lặp dừng do <code>consecutiveTemp &gt;= 3</code> thì đặt <code>stoppedReason = \"server_down\"</code>.</li></ul><p><strong>Trả về:</strong> <code>{ stoppedReason, jobs }</code>, trong đó <code>jobs</code> là mảng hàng đợi đã khử trùng theo đúng thứ tự ban đầu.</p><p>Lý do lỗi của việc bị từ chối là <code>body.err</code>, không có thì là <code>\"HTTP \" + http</code>. Chỉ tạo phiếu khi lượt tìm trả <code>OK</code> với danh sách rỗng.</p>",
   "cho": "function makeMockApi(options = {}) {\n  const receipts = [];\n  let seq = 0;\n  let findCalls = 0;\n  let createCalls = 0;\n  const timeoutAfterWrite = new Set(options.timeoutAfterWrite || []);\n  const busyOnCreate = new Set(options.busyOnCreate || []);\n  const busyOnFind = new Set(options.busyOnFind || []);\n  const alwaysDown = Boolean(options.alwaysDown);\n  const badKey = Boolean(options.badKey);\n\n  return {\n    findByNote(note) {\n      findCalls += 1;\n      if (badKey) return { http: 200, body: { ok: false, err: 'bad key' } };\n      if (alwaysDown || busyOnFind.has(findCalls)) {\n        return { http: 503, body: { ok: false, err: 'busy' } };\n      }\n      const found = receipts.filter(r => r.note === note);\n      return { http: 200, body: { ok: true, receipts: found.map(r => ({ ...r })) } };\n    },\n    createReceipt({ orderCode, amountStr, dateVN, note }) {\n      createCalls += 1;\n      if (badKey) return { http: 200, body: { ok: false, err: 'bad key' } };\n      if (alwaysDown || busyOnCreate.has(createCalls)) {\n        return { http: 503, body: { ok: false, err: 'busy' } };\n      }\n      if (!/^\\d{2}\\/\\d{2}\\/\\d{4}$/.test(dateVN)) {\n        return { http: 200, body: { ok: false, err: 'bad date' } };\n      }\n      if (typeof amountStr !== 'string' || !/^[1-9]\\d*$/.test(amountStr)) {\n        return { http: 200, body: { ok: false, err: 'invalid amount' } };\n      }\n      seq += 1;\n      const receiptNo = 'PT' + String(seq).padStart(5, '0');\n      receipts.push({ receiptNo, orderCode, amountStr, dateVN, note });\n      if (timeoutAfterWrite.has(createCalls)) {\n        return { timeout: true };\n      }\n      return { http: 200, body: { ok: true, receiptNo } };\n    },\n    dumpReceipts() {\n      return receipts.map(r => `${r.receiptNo}:${r.orderCode}:${r.dateVN}:${r.amountStr}`);\n    }\n  };\n}\n\nfunction printSummary(title, res, api) {\n  console.log(`${title}: stopped=${res.stoppedReason}`);\n  for (const j of res.jobs) {\n    console.log(`  ${j.orderCode} ${j.date} ${j.status} tries=${j.tries} receipt=${j.receiptNo || '-'}`);\n  }\n  if (api) console.log('  ledger=' + (api.dumpReceipts().join(',') || 'EMPTY'));\n}",
   "viet": "function runReceiptSync(jobs, api, maxTries) {\n  // write your solution here\n}",
   "chay": "// Case 1: dedup, redelivery on new date, 0-amount rejection, timeout after write, transient 503\nconst batch1 = [\n  { orderCode: 'CT100001', amount: 350000, date: '2026-11-19' },\n  { orderCode: 'CT100002', amount: 220000, date: '2026-11-19' },\n  { orderCode: 'CT100003', amount: 0, date: '2026-11-19' },\n  { orderCode: 'CT100001', amount: 350000, date: '2026-11-19' },\n  { orderCode: 'CT100001', amount: 350000, date: '2026-11-21' }\n];\nconst api1 = makeMockApi({ timeoutAfterWrite: [2], busyOnCreate: [4] });\nprintSummary('Case1_run1', runReceiptSync(batch1, api1, 3), api1);\n\n// Case 2: re-run entire batch against same ledger (idempotency check)\nprintSummary('Case2_rerun', runReceiptSync(batch1, api1, 3), api1);\n\n// Case 3: one job exceeds maxTries while another succeeds in between\nconst batch3 = [\n  { orderCode: 'CT200001', amount: 150000, date: '2026-11-20' },\n  { orderCode: 'CT200002', amount: 200000, date: '2026-11-20' }\n];\nconst api3 = makeMockApi({ busyOnCreate: [1, 3] });\nprintSummary('Case3_maxTries', runReceiptSync(batch3, api3, 2), api3);\n\n// Case 4: remote server down -> circuit breaker stops after 3 consecutive temp errors\nconst batch4 = [\n  { orderCode: 'CT300001', amount: 100000, date: '2026-11-20' },\n  { orderCode: 'CT300002', amount: 110000, date: '2026-11-20' },\n  { orderCode: 'CT300003', amount: 120000, date: '2026-11-20' },\n  { orderCode: 'CT300004', amount: 130000, date: '2026-11-20' }\n];\nconst api4 = makeMockApi({ alwaysDown: true });\nprintSummary('Case4_down', runReceiptSync(batch4, api4, 3));\n\n// Case 5: bad API key -> revert tries and stop immediately\nconst api5 = makeMockApi({ badKey: true });\nprintSummary('Case5_badKey', runReceiptSync(batch4.slice(0, 2), api5, 3));",
   "giai": "function runReceiptSync(jobs, api, maxTries) {\n  // Classify legacy API responses into 4 outcomes\n  function classify(res) {\n    if (!res || res.timeout || res.http >= 500 || res.http === 429) return 'TEMP';\n    if (res.http === 401 || res.http === 403 || (res.body && res.body.err === 'bad key')) return 'BAD_KEY';\n    if (res.http >= 400 || !res.body || !res.body.ok) return 'REJECTED';\n    return 'OK';\n  }\n\n  // Convert ISO YYYY-MM-DD to DD/MM/YYYY\n  function toDateVN(iso) {\n    const [y, m, d] = iso.split('-');\n    return `${d}/${m}/${y}`;\n  }\n\n  const seenKeys = new Set();\n  const queue = [];\n  for (const j of jobs) {\n    const key = j.orderCode + '|' + j.date;\n    if (seenKeys.has(key)) continue;\n    seenKeys.add(key);\n    queue.push({\n      orderCode: j.orderCode,\n      amount: j.amount,\n      date: j.date,\n      mark: `CT-SYNC/${j.orderCode}/${j.date}`,\n      status: 'waiting',\n      tries: 0,\n      receiptNo: null,\n      error: null\n    });\n  }\n\n  let consecutiveTemp = 0;\n  let stoppedReason = 'completed';\n\n  while (consecutiveTemp < 3) {\n    // Pick waiting job with lowest tries, tie-break by earliest index\n    let next = null;\n    for (const item of queue) {\n      if (item.status !== 'waiting') continue;\n      if (next === null || item.tries < next.tries) next = item;\n    }\n    if (!next) break;\n\n    next.tries += 1;\n    const findRes = api.findByNote(next.mark);\n    const findKind = classify(findRes);\n\n    if (findKind === 'BAD_KEY') {\n      next.tries -= 1;\n      stoppedReason = 'bad_key';\n      break;\n    }\n    if (findKind === 'TEMP') {\n      consecutiveTemp += 1;\n      next.error = 'unknown';\n      next.status = next.tries >= maxTries ? 'failed_unknown' : 'waiting';\n      continue;\n    }\n    if (findKind === 'REJECTED') {\n      consecutiveTemp = 0;\n      next.error = (findRes.body && findRes.body.err) || ('HTTP ' + findRes.http);\n      next.status = 'failed_rejected';\n      continue;\n    }\n\n    if (findRes.body.receipts.length > 0) {\n      consecutiveTemp = 0;\n      next.status = 'done';\n      next.receiptNo = findRes.body.receipts[0].receiptNo;\n      next.error = null;\n      continue;\n    }\n\n    const createRes = api.createReceipt({\n      orderCode: next.orderCode,\n      amountStr: String(next.amount),\n      dateVN: toDateVN(next.date),\n      note: next.mark\n    });\n    const createKind = classify(createRes);\n\n    if (createKind === 'BAD_KEY') {\n      next.tries -= 1;\n      stoppedReason = 'bad_key';\n      break;\n    }\n    if (createKind === 'TEMP') {\n      consecutiveTemp += 1;\n      next.error = 'unknown';\n      next.status = next.tries >= maxTries ? 'failed_unknown' : 'waiting';\n      continue;\n    }\n    if (createKind === 'REJECTED') {\n      consecutiveTemp = 0;\n      next.error = (createRes.body && createRes.body.err) || ('HTTP ' + createRes.http);\n      next.status = 'failed_rejected';\n      continue;\n    }\n\n    consecutiveTemp = 0;\n    next.status = 'done';\n    next.receiptNo = createRes.body.receiptNo;\n    next.error = null;\n  }\n\n  if (consecutiveTemp >= 3) {\n    stoppedReason = 'server_down';\n  }\n\n  return { stoppedReason, jobs: queue };\n}",
   "rubric": [
    [
     "dedup_format",
     "Deduplicates by (orderCode, date), formats DD/MM/YYYY and string amount correctly",
     "Khử trùng theo cặp (orderCode, date), đổi đúng ngày DD/MM/YYYY và chuỗi số tiền",
     1
    ],
    [
     "idempotency",
     "Checks findByNote(mark) before every write so timeouts and re-runs never create duplicates",
     "Luôn kiểm tra findByNote(mark) trước khi ghi để timeout và chạy lại không tạo phiếu trùng",
     1
    ],
    [
     "classify",
     "Classifies HTTP 200 ok:false, 5xx/timeout, and bad key into distinct error behaviors",
     "Phân loại đúng HTTP 200 ok:false, lỗi tạm thời 5xx/timeout và sai khoá thành hành vi riêng",
     1
    ],
    [
     "queue_breaker",
     "Schedules lowest-tries waiting job first, respects maxTries, and stops after 3 consecutive temp errors",
     "Chọn việc chờ ít lượt thử nhất trước, tôn trọng maxTries và ngắt mạch sau 3 lỗi tạm thời liên tiếp",
     1
    ]
   ],
   "sai": [
    [
     "skip_find_before_write",
     "if (findRes.body.receipts.length > 0) {",
     "if (false) {"
    ],
    [
     "ignore_http_200_ok_false",
     "if (res.http >= 400 || !res.body || !res.body.ok) return 'REJECTED';",
     "if (res.http >= 400) return 'REJECTED';"
    ],
    [
     "dedup_by_order_only",
     "const key = j.orderCode + '|' + j.date;",
     "const key = j.orderCode;"
    ],
    [
     "no_circuit_breaker",
     "while (consecutiveTemp < 3) {",
     "while (true) {"
    ],
    [
     "treat_bad_key_as_rejected",
     "if (res.http === 401 || res.http === 403 || (res.body && res.body.err === 'bad key')) return 'BAD_KEY';",
     "if (false) return 'BAD_KEY';"
    ],
    [
     "send_iso_date_instead_of_vn",
     "return `${d}/${m}/${y}`;",
     "return iso;"
    ]
   ],
   "dung": [
    [
     "slice_date_conversion",
     "const [y, m, d] = iso.split('-');\n    return `${d}/${m}/${y}`;",
     "return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);"
    ],
    [
     "reduce_pick_next_job",
     "let next = null;\n    for (const item of queue) {\n      if (item.status !== 'waiting') continue;\n      if (next === null || item.tries < next.tries) next = item;\n    }",
     "const next = queue.reduce((best, item) => {\n      if (item.status !== 'waiting') return best;\n      return !best || item.tries < best.tries ? item : best;\n    }, null);"
    ]
   ],
   "ket_qua": "Case1_run1: stopped=completed\n  CT100001 2026-11-19 done tries=1 receipt=PT00001\n  CT100002 2026-11-19 done tries=2 receipt=PT00002\n  CT100003 2026-11-19 failed_rejected tries=1 receipt=-\n  CT100001 2026-11-21 done tries=2 receipt=PT00003\n  ledger=PT00001:CT100001:19/11/2026:350000,PT00002:CT100002:19/11/2026:220000,PT00003:CT100001:21/11/2026:350000\nCase2_rerun: stopped=completed\n  CT100001 2026-11-19 done tries=1 receipt=PT00001\n  CT100002 2026-11-19 done tries=1 receipt=PT00002\n  CT100003 2026-11-19 failed_rejected tries=1 receipt=-\n  CT100001 2026-11-21 done tries=1 receipt=PT00003\n  ledger=PT00001:CT100001:19/11/2026:350000,PT00002:CT100002:19/11/2026:220000,PT00003:CT100001:21/11/2026:350000\nCase3_maxTries: stopped=completed\n  CT200001 2026-11-20 failed_unknown tries=2 receipt=-\n  CT200002 2026-11-20 done tries=1 receipt=PT00001\n  ledger=PT00001:CT200002:20/11/2026:200000\nCase4_down: stopped=server_down\n  CT300001 2026-11-20 waiting tries=1 receipt=-\n  CT300002 2026-11-20 waiting tries=1 receipt=-\n  CT300003 2026-11-20 waiting tries=1 receipt=-\n  CT300004 2026-11-20 waiting tries=0 receipt=-\nCase5_badKey: stopped=bad_key\n  CT300001 2026-11-20 waiting tries=0 receipt=-\n  CT300002 2026-11-20 waiting tries=0 receipt=-"
  }
 ]
});
