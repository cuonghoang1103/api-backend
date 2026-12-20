/**
 * Bài mở đầu khoá Phỏng vấn Big Tech & công ty khu vực — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Quy trình tuyển chỉ nêu điều các công ty tự công bố trên trang tuyển dụng chính thức (liên kết kèm theo);
 * không nêu mức lương, không truyền miệng.
 */
export default {
  'pvbt-0-8-bat-dau-tai-day': {
    description: 'Big tech và công ty công nghệ khu vực tuyển người thế nào bằng hình ảnh kỳ thi có barem chung, lịch sử phỏng vấn kỹ thuật từ câu đố mẹo tới phỏng vấn có cấu trúc, khác phỏng vấn ở Việt Nam ra sao, và bậc thang FPT → công ty sản phẩm → Shopee/Grab → big tech.',
    en: {
      lead: 'Welcome. You have done IT Interview Prep, Coding Interview Prep and System Design on this site. This course aims higher: regional product companies such as Shopee and Grab, and global big tech such as Amazon/AWS, Google, Microsoft, Apple, NVIDIA and Meta. This lesson explains how these companies hire, why it is a different game from a typical interview in Vietnam, and why that is good news: the bar is high, but the process is published and can be learned.',
      picture: { body: '<p>Think of the difference between a <strong>job you get through an acquaintance</strong> and a <strong>national exam with a published marking scheme</strong>. In the first, a lot depends on who you know and one person’s impression. In the second, every candidate gets similar questions, several examiners mark against the same criteria, and a strong answer scores well no matter where you studied.</p><p>Big tech interviews are much closer to the exam. Several interviewers each test one skill, write down evidence, and a decision is made from those written notes against a shared bar. That sounds frightening, but it means you can study the marking scheme — and that is what this course does.</p>' },
      oneLine: 'big tech and regional product companies hire through structured loops — several interviews, each testing one skill against a shared rubric — so preparation is not luck: you learn what each round measures and practise producing that evidence, in English, under time pressure.',
      what: '<p>Technical interviews were not always this structured. In the 1990s and early 2000s some companies were famous for puzzle questions ("how would you move Mount Fuji?"). Google’s then head of people operations, Laszlo Bock, said publicly in 2013 that such brainteasers did not predict job performance, and large companies moved towards <strong>structured interviews</strong>: the same kinds of questions, scored on defined criteria. Preparation became a field of its own — "Cracking the Coding Interview" (first edition 2008), practice sites such as LeetCode (2015) and HackerRank — and companies began publishing how they hire.</p><p>Today the official pages say a lot. <strong>Amazon</strong> publishes its 16 Leadership Principles and explains that behavioral questions are tied to them, and that a trained "Bar Raiser" takes part in interview loops. <strong>Google</strong> explains on its own how-we-hire page how applications and interviews work and what it looks for. Others, including Microsoft, Apple, NVIDIA, Meta, Shopee and Grab, publish their own hiring and university-recruiting pages. The ladder many Vietnamese engineers climb looks like this: an outsourcing company such as FPT Software → a Vietnamese product company → a regional player like Shopee or Grab → global big tech. This course gives you the tools for each step, using only what companies publish themselves.</p>',
      neighbors: [
        { k: 'IT Interview Prep (this site)', v: 'CV, self-introduction, basic STAR, Node/React/Git/Docker questions and offers in Vietnam at intern level. Here each chapter starts with "↪ already covered in" and goes further.' },
        { k: 'Coding Interview Prep', v: 'Twelve algorithm patterns. This course adds harder patterns, timed practice, online assessments and how big tech scores a coding round.' },
        { k: 'System Design in Practice', v: 'Designing systems with numbers. Here you rehearse the 45-minute interview version at new-grad and mid level, plus SRE-style NALSD.' },
        { k: 'Typical Vietnamese company interview', v: 'Often one or two rounds, a technical chat and a manager talk, mostly in Vietnamese. Big tech loops have more rounds, written rubrics and are usually in English.' },
      ],
      realWorld: [
        { name: 'Amazon — How we hire', v: 'Amazon’s official description of its interview process, including the Bar Raiser and preparation advice.', src: 'https://www.amazon.jobs/content/en/how-we-hire' },
        { name: 'Amazon Leadership Principles', v: 'The 16 principles that Amazon’s behavioral questions are built around — Chapter 7 builds one real story per principle.', src: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles' },
        { name: 'Google — How we hire', v: 'Google’s own page on applications, interviews and what it assesses.', src: 'https://www.google.com/about/careers/applications/how-we-hire/' },
        { name: 'Google SRE — Non-abstract large system design', v: 'The free SRE Workbook chapter behind the NALSD rounds in Chapter 5.', src: 'https://sre.google/workbook/non-abstract-design/' },
        { name: 'Grab careers', v: 'Grab’s official careers site — the regional example in Chapter 1, read from the source rather than rumours.', src: 'https://grab.careers/' },
      ],
      outcomes: [
        'Explain the hiring process of Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple and NVIDIA from their official pages, and pick targets for your current level.',
        'Solve medium coding problems in 35–45 minutes while thinking aloud and testing your own code.',
        'Present a new-grad system design with estimates and trade-offs; pass a DevOps/SRE round with methodical debugging and designs with numbers.',
        'Handle ML/AI engineer rounds: ML fundamentals, ML system design and LLM applications.',
        'Tell 10–12 behavioral stories with numbers, linked to Leadership Principles, in fluent-enough English.',
        'Read an offer that includes equity, negotiate politely, and plan a 2–5 year path from FPT to big tech.',
      ],
      terms: [
        { k: 'Loop / onsite', v: 'The set of interviews, usually four to six, held in one day or over several days.' },
        { k: 'OA (online assessment)', v: 'A timed coding test on a platform such as HackerRank or CodeSignal, often the first filter.' },
        { k: 'Rubric', v: 'The written criteria each interviewer scores against.' },
        { k: 'Bar Raiser', v: 'At Amazon, a trained interviewer from outside the hiring team who helps keep the bar consistent.' },
        { k: 'Level', v: 'Your grade (intern, new grad, SDE I/II, L3/L4…); it decides scope and pay more than the job title.' },
        { k: 'NALSD', v: 'Non-abstract large system design — a design with real numbers for machines, bandwidth and cost.' },
      ],
      summary: [
        'Big tech hires like a national exam with a published marking scheme: several rounds, shared rubrics, written evidence.',
        'Interviews moved from puzzles to structured questions, and companies now publish how they hire — use only those sources.',
        'The realistic ladder: FPT Software → Vietnamese product company → Shopee/Grab → global big tech.',
      ],
      next: '"Start here" part 2 — why strong candidates still fail these loops, and a realistic multi-year plan.',
    },
    vi: {
      lead: 'Chào bạn. Bạn đã học IT Interview Prep, Coding Interview Prep và System Design trên trang này. Khoá này nhắm cao hơn: các công ty sản phẩm trong khu vực như Shopee, Grab, và big tech toàn cầu như Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta. Bài này giải thích những công ty đó tuyển người thế nào, vì sao đó là một cuộc chơi khác với buổi phỏng vấn thường gặp ở Việt Nam, và vì sao đó lại là tin tốt: chuẩn cao, nhưng quy trình được công bố và học được.',
      picture: { body: '<p>Hãy nghĩ tới khác biệt giữa <strong>xin việc qua người quen</strong> và <strong>một kỳ thi quốc gia có barem công khai</strong>. Ở cách thứ nhất, nhiều thứ phụ thuộc vào bạn quen ai và ấn tượng của một người. Ở cách thứ hai, mọi thí sinh nhận câu hỏi tương tự, nhiều giám khảo chấm theo cùng tiêu chí, và một bài làm tốt được điểm cao dù bạn học ở đâu.</p><p>Phỏng vấn big tech gần với kỳ thi hơn nhiều. Mỗi người phỏng vấn kiểm một kỹ năng, ghi lại bằng chứng, và quyết định được đưa ra từ những ghi chép đó so với một chuẩn chung. Nghe thì đáng sợ, nhưng nghĩa là bạn học được barem — và khoá này làm đúng việc đó.</p>' },
      oneLine: 'big tech và công ty sản phẩm khu vực tuyển bằng vòng phỏng vấn có cấu trúc — nhiều buổi, mỗi buổi kiểm một kỹ năng theo barem chung — nên chuẩn bị không phải chuyện may rủi: bạn học xem mỗi vòng đo gì và luyện tạo ra đúng bằng chứng đó, bằng tiếng Anh, dưới áp lực thời gian.',
      what: '<p>Phỏng vấn kỹ thuật không phải lúc nào cũng có cấu trúc như vậy. Thập niên 1990 và đầu 2000, vài công ty nổi tiếng với câu đố mẹo ("làm sao dời núi Phú Sĩ?"). Năm 2013, Laszlo Bock, khi đó phụ trách nhân sự của Google, nói công khai rằng những câu đố mẹo đó không dự đoán được hiệu quả làm việc, và các công ty lớn chuyển dần sang <strong>phỏng vấn có cấu trúc</strong>: cùng dạng câu hỏi, chấm theo tiêu chí định sẵn. Việc chuẩn bị thành hẳn một lĩnh vực — cuốn "Cracking the Coding Interview" (bản đầu năm 2008), các trang luyện như LeetCode (2015) và HackerRank — và các công ty bắt đầu công bố cách họ tuyển.</p><p>Ngày nay các trang chính thức nói khá nhiều. <strong>Amazon</strong> công bố 16 Leadership Principles, giải thích rằng câu hỏi behavioral gắn với các nguyên tắc đó, và rằng một "Bar Raiser" được đào tạo riêng tham gia vòng phỏng vấn. <strong>Google</strong> giải thích trên trang how-we-hire của chính họ cách nộp hồ sơ, cách phỏng vấn diễn ra và những gì họ tìm ở ứng viên. Các công ty khác như Microsoft, Apple, NVIDIA, Meta, Shopee, Grab cũng có trang tuyển dụng và tuyển sinh viên riêng. Bậc thang mà nhiều kỹ sư Việt Nam đi trông như sau: công ty outsourcing như FPT Software → công ty sản phẩm Việt Nam → công ty khu vực như Shopee, Grab → big tech toàn cầu. Khoá này trang bị cho bạn từng bậc, chỉ dựa trên những gì chính các công ty công bố.</p>',
      neighbors: [
        { k: 'IT Interview Prep (trên trang này)', v: 'CV, tự giới thiệu, STAR cơ bản, câu hỏi Node/React/Git/Docker và offer ở Việt Nam mức intern. Ở đây mỗi chương mở bằng "↪ đã học ở" rồi đi sâu hơn.' },
        { k: 'Coding Interview Prep', v: 'Mười hai mẫu thuật toán. Khoá này thêm mẫu khó hơn, luyện có bấm giờ, bài kiểm tra trực tuyến và cách big tech chấm một vòng coding.' },
        { k: 'System Design in Practice', v: 'Thiết kế hệ thống có số liệu. Ở đây bạn luyện bản 45 phút của buổi phỏng vấn mức new grad và mid, cộng NALSD kiểu SRE.' },
        { k: 'Phỏng vấn ở công ty Việt Nam thường gặp', v: 'Thường một hai vòng, nói chuyện kỹ thuật và gặp quản lý, chủ yếu bằng tiếng Việt. Vòng big tech nhiều buổi hơn, có barem viết sẵn và thường bằng tiếng Anh.' },
      ],
      realWorld: [
        { name: 'Amazon — How we hire', v: 'Mô tả chính thức của Amazon về quy trình phỏng vấn, gồm Bar Raiser và lời khuyên chuẩn bị.', src: 'https://www.amazon.jobs/content/en/how-we-hire' },
        { name: 'Amazon Leadership Principles', v: '16 nguyên tắc mà câu hỏi behavioral của Amazon xoay quanh — Chương 7 dựng một câu chuyện thật cho mỗi nguyên tắc.', src: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles' },
        { name: 'Google — How we hire', v: 'Trang của chính Google về nộp hồ sơ, phỏng vấn và những gì họ đánh giá.', src: 'https://www.google.com/about/careers/applications/how-we-hire/' },
        { name: 'Google SRE — Non-abstract large system design', v: 'Chương miễn phí trong SRE Workbook, nền của các vòng NALSD ở Chương 5.', src: 'https://sre.google/workbook/non-abstract-design/' },
        { name: 'Grab careers', v: 'Trang tuyển dụng chính thức của Grab — ví dụ công ty khu vực ở Chương 1, đọc từ nguồn chứ không nghe đồn.', src: 'https://grab.careers/' },
      ],
      outcomes: [
        'Giải thích quy trình tuyển của Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple, NVIDIA theo trang chính thức, và chọn công ty theo mức hiện tại của mình.',
        'Giải bài coding mức medium trong 35–45 phút, vừa nói to suy nghĩ vừa tự test code.',
        'Trình bày system design mức new grad có ước lượng và đánh đổi; qua vòng DevOps/SRE bằng gỡ lỗi có phương pháp và thiết kế có con số.',
        'Xử lý vòng ML/AI Engineer: nền tảng ML, thiết kế hệ thống ML và ứng dụng LLM.',
        'Kể 10–12 câu chuyện behavioral có số liệu, gắn với Leadership Principles, bằng tiếng Anh đủ trôi chảy.',
        'Đọc offer có cổ phiếu, thương lượng lịch sự, và lập lộ trình 2–5 năm từ FPT tới big tech.',
      ],
      terms: [
        { k: 'Loop / onsite', v: 'Chuỗi buổi phỏng vấn, thường bốn tới sáu buổi, trong một ngày hoặc vài ngày.' },
        { k: 'OA (online assessment)', v: 'Bài thi code có giờ trên nền tảng như HackerRank, CodeSignal, thường là vòng lọc đầu tiên.' },
        { k: 'Rubric (barem)', v: 'Tiêu chí viết sẵn mà mỗi người phỏng vấn chấm theo.' },
        { k: 'Bar Raiser', v: 'Ở Amazon: người phỏng vấn được đào tạo riêng, ngoài nhóm tuyển, giúp giữ chuẩn đồng đều.' },
        { k: 'Level (cấp bậc)', v: 'Bậc của bạn (intern, new grad, SDE I/II, L3/L4…); nó quyết định phạm vi việc và đãi ngộ hơn là chức danh.' },
        { k: 'NALSD', v: 'Thiết kế hệ thống lớn không trừu tượng — thiết kế kèm con số thật về máy, băng thông và chi phí.' },
      ],
      summary: [
        'Big tech tuyển giống một kỳ thi có barem công khai: nhiều vòng, tiêu chí chung, bằng chứng ghi lại.',
        'Phỏng vấn đã chuyển từ câu đố mẹo sang câu hỏi có cấu trúc, và các công ty nay công bố cách tuyển — chỉ dùng những nguồn đó.',
        'Bậc thang thực tế: FPT Software → công ty sản phẩm Việt Nam → Shopee/Grab → big tech toàn cầu.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — vì sao ứng viên giỏi vẫn trượt những vòng này, và kế hoạch nhiều năm thực tế.',
    },
  },
  'pvbt-0-9-bat-dau-khi-khong-co': {
    description: 'Vì sao ứng viên giỏi vẫn trượt (làm giỏi mà không nói ra được, luyện thuật toán bỏ behavioral, tiếng Anh tắc khi căng thẳng), khi nào chưa nên học khoá này, cần nền gì, vị trí nhắm tới, bản đồ khoá và kế hoạch nhiều năm thực tế.',
    en: {
      lead: 'Part 1 showed how these companies hire. This part explains why good engineers still fail their loops, when you are not ready for this course yet, what to finish first, which roles to aim for, and a realistic plan that takes years, not weeks.',
      withoutIt: [
        { title: 'Strong at the work, silent in the room.', body: 'Many capable developers solve the problem in their head and type in silence. Interviewers can only score what they see and hear, so the round reads as "no evidence". Chapter 2 trains you to narrate, test and optimise out loud.' },
        { title: 'Algorithms only, behavioral skipped.', body: 'Candidates grind hundreds of problems and then answer "tell me about a conflict" with a vague sentence. At companies that weigh behavioral rounds heavily, that alone can sink a loop. Chapter 7 builds a bank of real stories with numbers.' },
        { title: 'English that freezes under stress.', body: 'Reading documentation is not the same as explaining a design to a foreign interviewer while the clock runs. Without practised phrases for clarifying and for "let me think", nerves take over. Chapter 8 gives you a daily speaking routine.' },
      ],
      whenNot: '<p>This course is <strong>not</strong> the place to start if you have not finished IT Interview Prep, Coding Interview Prep and System Design, or if core university courses are still at risk — fix the foundations first. It is also not a shortcut: moving from a first job to big tech usually takes several years of real work plus steady practice. If your goal this year is an internship or first job in Vietnam, IT Interview Prep is the right course now; come back here when you have a real project to talk about and can solve medium problems with some confidence. Information about processes, levels and visas in this course always points to official pages, because rumours are often out of date.</p>',
      prereq: [
        { href: '/courses/interview-prep', title: 'IT Interview Prep', why: 'CV, STAR, common technical questions and offers in Vietnam — the base this course builds on.' },
        { href: '/courses/dsa-interview', title: 'Coding Interview Prep', why: 'The twelve core patterns; Chapter 3 here adds the harder ones.' },
        { href: '/courses/system-design', title: 'System Design in Practice', why: 'Designs with numbers before the 45-minute interview format in Chapter 4.' },
        { href: '/courses/tieng-anh-ky-thuat-di-lam', title: 'Technical English at Work', why: 'A strong plus: the loops are usually in English.' },
      ],
      jobs: '<p>Targets in this course include <strong>software engineer</strong> (intern, new grad, SDE I/II), <strong>DevOps/SRE</strong>, <strong>cloud roles</strong> such as solutions architect or cloud support engineer, and <strong>ML/AI engineer</strong>. Each has a different loop: SRE rounds add live troubleshooting and NALSD, ML rounds add ML system design and LLM application design. The ladder is long, so the course treats every step as valuable: an FPT Software internship and first job give you real stories, a Vietnamese product company or Shopee/Grab gives you scale, and big tech applications — including re-applying after a rejection — come when your evidence is ready.</p>',
      roadmap: true,
      studyPlan: [
        'Start with lesson 0.1: score yourself on coding, design, behavioral and English, and write the gap list with evidence, not feelings.',
        'Pick target companies for this year based on that score; do not prepare for everything at once.',
        'Practise on a timer every week (Code Lab sessions plus an error log), and record yourself answering one behavioral question in English.',
        'Use the mock rounds in Chapter 11 as checkpoints; repeat a mock until the rubric score improves before moving on.',
      ],
      related: [
        { href: '/courses/incident-response', title: 'Incident Response & SRE On-call', why: 'Alongside Chapter 5: triage, mitigation and postmortems for SRE loops.' },
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Alongside Chapter 5: the commands you narrate in live troubleshooting.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'Before Chapter 6 if you aim for ML/AI engineer roles.' },
        { href: '/courses/llm-apps', title: 'Building AI Apps with LLMs', why: 'Alongside Chapter 6: RAG, agents and evaluation questions.' },
      ],
      projects: [
        'Your full kit: an English CV tailored to three companies, portfolio, story bank and target list, plus five scored mock loops (the capstone).',
        'A 12-story behavioral bank, each story with numbers and mapped to Leadership Principles, recorded in English.',
        'A timed practice log of 60 problems with error categories and a weekly review of what keeps going wrong.',
        'Three written system designs at new-grad level (rate limiter, notification service, booking system) with estimates.',
        'A blameless postmortem written from a real incident on your own project, ready to discuss in an SRE round.',
      ],
      summary: [
        'Good engineers fail by staying silent, skipping behavioral preparation, or freezing in English.',
        'Finish IT Interview Prep, Coding Interview Prep and System Design first; this course is not a shortcut.',
        'Treat it as a multi-year ladder with measured steps, using only official sources about each company.',
      ],
      next: 'Lesson 0.1 — self-assessment: where you are against each loop, and your gap list.',
    },
    vi: {
      lead: 'Phần 1 cho thấy các công ty này tuyển thế nào. Phần này giải thích vì sao kỹ sư giỏi vẫn trượt, khi nào bạn chưa nên học khoá này, cần học xong gì trước, nên nhắm vị trí nào, và một kế hoạch thực tế tính bằng năm chứ không phải bằng tuần.',
      withoutIt: [
        { title: 'Làm giỏi mà vào phòng lại im lặng.', body: 'Nhiều lập trình viên có năng lực giải bài trong đầu rồi gõ trong im lặng. Người phỏng vấn chỉ chấm được thứ họ thấy và nghe, nên buổi đó bị ghi là "không có bằng chứng". Chương 2 luyện bạn nói to cách nghĩ, tự test và tối ưu thành lời.' },
        { title: 'Chỉ luyện thuật toán, bỏ behavioral.', body: 'Ứng viên cày hàng trăm bài rồi trả lời câu "kể về một lần xung đột" bằng một câu chung chung. Ở những công ty coi trọng vòng behavioral, riêng điều đó đã đủ làm trượt cả loop. Chương 7 dựng một kho câu chuyện thật có số liệu.' },
        { title: 'Tiếng Anh tắc khi căng thẳng.', body: 'Đọc được tài liệu không giống với giải thích một thiết kế cho người phỏng vấn nước ngoài khi đồng hồ đang chạy. Không có sẵn những câu để hỏi làm rõ và để nói "để tôi nghĩ một chút", sự hồi hộp sẽ lấn át. Chương 8 cho bạn một thói quen luyện nói hằng ngày.' },
      ],
      whenNot: '<p>Khoá này <strong>không</strong> phải nơi bắt đầu nếu bạn chưa học xong IT Interview Prep, Coding Interview Prep và System Design, hoặc các môn chính ở trường vẫn còn nguy cơ trượt — hãy vững nền trước. Nó cũng không phải đường tắt: từ công việc đầu tiên tới big tech thường mất vài năm làm việc thật cộng luyện tập đều đặn. Nếu mục tiêu năm nay là thực tập hay việc đầu tiên ở Việt Nam, khoá đúng lúc này là IT Interview Prep; hãy quay lại đây khi đã có một dự án thật để kể và giải được bài mức medium với chút tự tin. Thông tin về quy trình, cấp bậc và visa trong khoá luôn trỏ tới trang chính thức, vì tin truyền miệng thường đã cũ.</p>',
      prereq: [
        { href: '/courses/interview-prep', title: 'IT Interview Prep', why: 'CV, STAR, câu hỏi kỹ thuật thường gặp và offer ở Việt Nam — nền mà khoá này dựng tiếp.' },
        { href: '/courses/dsa-interview', title: 'Coding Interview Prep', why: 'Mười hai mẫu cốt lõi; Chương 3 ở đây thêm các mẫu khó hơn.' },
        { href: '/courses/system-design', title: 'System Design in Practice', why: 'Thiết kế có con số trước khi vào khuôn phỏng vấn 45 phút ở Chương 4.' },
        { href: '/courses/tieng-anh-ky-thuat-di-lam', title: 'Tiếng Anh kỹ thuật đi làm', why: 'Điểm cộng lớn: các vòng thường bằng tiếng Anh.' },
      ],
      jobs: '<p>Vị trí nhắm tới trong khoá gồm <strong>software engineer</strong> (intern, new grad, SDE I/II), <strong>DevOps/SRE</strong>, <strong>các vị trí cloud</strong> như solutions architect hay cloud support engineer, và <strong>ML/AI engineer</strong>. Mỗi vị trí có loop khác nhau: vòng SRE thêm gỡ lỗi trực tiếp và NALSD, vòng ML thêm thiết kế hệ thống ML và thiết kế ứng dụng LLM. Bậc thang dài, nên khoá coi mỗi bậc đều có giá trị: kỳ thực tập và việc đầu tiên ở FPT Software cho bạn câu chuyện thật, công ty sản phẩm Việt Nam hay Shopee/Grab cho bạn quy mô, còn hồ sơ vào big tech — kể cả nộp lại sau khi bị từ chối — đến khi bằng chứng của bạn đã sẵn sàng.</p>',
      roadmap: true,
      studyPlan: [
        'Bắt đầu bằng bài 0.1: tự chấm coding, thiết kế, behavioral và tiếng Anh, rồi viết danh sách khoảng trống bằng bằng chứng, không bằng cảm giác.',
        'Chọn công ty mục tiêu cho năm nay dựa trên điểm đó; đừng chuẩn bị cho tất cả cùng lúc.',
        'Mỗi tuần luyện có bấm giờ (phiên Code Lab kèm sổ lỗi), và tự ghi âm trả lời một câu behavioral bằng tiếng Anh.',
        'Dùng các buổi mô phỏng ở Chương 11 làm mốc kiểm tra; làm lại một buổi tới khi điểm theo barem tăng rồi mới đi tiếp.',
      ],
      related: [
        { href: '/courses/incident-response', title: 'Incident Response & SRE On-call', why: 'Học kèm Chương 5: phân loại, giảm thiệt hại và postmortem cho vòng SRE.' },
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Học kèm Chương 5: những lệnh bạn vừa gõ vừa giải thích khi gỡ lỗi trực tiếp.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'Học trước Chương 6 nếu nhắm vị trí ML/AI engineer.' },
        { href: '/courses/llm-apps', title: 'Building AI Apps with LLMs', why: 'Học kèm Chương 6: câu hỏi về RAG, agent và đánh giá.' },
      ],
      projects: [
        'Bộ hồ sơ hoàn chỉnh: CV tiếng Anh viết riêng cho ba công ty, portfolio, kho câu chuyện, danh sách mục tiêu, cộng năm loop phỏng vấn thử có chấm điểm (dự án cuối khoá).',
        'Kho 12 câu chuyện behavioral, mỗi câu có số liệu và gắn với Leadership Principles, ghi âm bằng tiếng Anh.',
        'Sổ luyện có bấm giờ 60 bài, phân loại lỗi và mỗi tuần xem lại lỗi nào cứ lặp lại.',
        'Ba bản thiết kế hệ thống viết tay mức new grad (bộ giới hạn lượt gọi, dịch vụ thông báo, hệ thống đặt chỗ) có ước lượng.',
        'Một postmortem không đổ lỗi viết từ sự cố thật trong dự án của chính bạn, sẵn sàng đem ra bàn ở vòng SRE.',
      ],
      summary: [
        'Kỹ sư giỏi trượt vì im lặng, bỏ qua chuẩn bị behavioral, hoặc tắc tiếng Anh.',
        'Học xong IT Interview Prep, Coding Interview Prep và System Design trước; khoá này không phải đường tắt.',
        'Coi đây là bậc thang nhiều năm có đo đếm từng bước, và chỉ dùng nguồn chính thức về từng công ty.',
      ],
      next: 'Bài 0.1 — tự đánh giá: bạn đứng đâu so với từng vòng, và danh sách khoảng trống.',
    },
  },
};
