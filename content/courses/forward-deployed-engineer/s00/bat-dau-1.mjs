/** Mục 0 · Bắt đầu 1/2 — FDE là gì, từ đâu ra, ai đang tuyển. Nguồn đã mở đọc 23/12/2026. */
import { bai, bang, bay, cl, ng, ra, tap, thuatNgu, tomTat, ve, fd } from '../_chung.mjs';

const VMAP = 'https://freehire.me/jobs/forward-deployed-engineer-fde-vietmap-7risfqrh';
const OAI = 'https://openai.com/careers/forward-deployed-engineer-(fde)-sf-san-francisco/';
const PLT = 'https://jobs.lever.co/palantir/7ea66860-ae93-4139-9388-b7284cb33f37';
const TIN = 'https://meethayat.com/blog/forward-deployed-engineer-role-responsibilities-2026-10-02';
const PRAG = 'https://newsletter.pragmaticengineer.com/p/forward-deployed-engineers';
const DEX = 'https://dexity.com/intel/fde-jobs-data-2026';

export default bai({
  slug: 'fde-0-8-bat-dau-nghe-fde', chuong: 0, so: null,
  en: 'Start here (1/2) — What a forward deployed engineer is', vi: 'Bắt đầu tại đây (1/2) — Forward deployed engineer là gì',
  moTa: 'What the job is, where it came from, who is hiring, and the numbers with their sources.|||Nghề này là gì, từ đâu ra, ai đang tuyển, và các con số kèm nguồn.',
  L: (t, en) => `
<p class="lead">${t(
    'A <strong>forward deployed engineer (FDE)</strong> is a software engineer who works next to the customer. You find out what is really wrong, write code against the customer’s own data and systems, stay until people use it, and bring what you learned back to the product team.',
    '<strong>Forward deployed engineer (FDE)</strong> là kỹ sư phần mềm làm việc ngay cạnh khách hàng. Bạn tìm ra chỗ thật sự hỏng, viết code trên chính dữ liệu và hệ thống của khách, ở lại tới khi có người dùng, rồi mang điều học được về cho nhóm làm sản phẩm.')}</p>

<h3>${t('The tailor who comes to your house', 'Người thợ may tới tận nhà')}</h3>
<p>${t(
    'Buying ordinary software is like buying a shirt off the rack: cheap, quick, and never quite right in the shoulders. An FDE is the tailor who comes to your house. The tailor watches how you move, measures, cuts, lets you try it on, and fixes the sleeve. The cloth is still the same cloth. What changes is the fit.',
    'Mua phần mềm bình thường giống mua áo may sẵn: rẻ, nhanh, nhưng vai không bao giờ vừa hẳn. FDE là người thợ may tới tận nhà. Thợ nhìn bạn cử động, đo, cắt, cho mặc thử rồi sửa tay áo. Vải vẫn là loại vải đó. Khác ở chỗ vừa người.')}</p>

<h3>${t('The job in one picture', 'Cả nghề trong một hình')}</h3>
${ve(t(`flowchart TD
  A[Discover] --> B[Break down and scope]
  B --> C[Build on real data]
  C --> D[Deploy at the customer]
  D --> E[Measure]
  E --> C
  E --> F[Hand over]
  F --> G[Feedback to the product]`, `flowchart TD
  A[Khảo sát] --> B[Phân rã, chốt phạm vi]
  B --> C[Dựng trên dữ liệu thật]
  C --> D[Triển khai ở chỗ khách]
  D --> E[Đo]
  E --> C
  E --> F[Bàn giao]
  F --> G[Phản hồi về sản phẩm]`))}
<p>${t(
    'An ordinary developer usually starts at "Build". An FDE owns the whole line, and the two ends decide whether the middle was worth doing. The chapters of this course follow the same line.',
    'Lập trình viên bình thường hay bắt đầu ở ô "Dựng". FDE lo trọn cả đường, và hai đầu quyết định phần giữa có đáng làm không. Các chương của khoá đi đúng theo đường này.')}</p>

<h3>${t('Where the job came from', 'Nghề này từ đâu ra')}</h3>
<p>${t(
    `The data company <strong>Palantir</strong> made the role known. Its own job page says about the forward deployed software engineer: "We pioneered this unique position" (${ng(PLT, 'Palantir, read 23 Dec 2026')}). The newsletter The Pragmatic Engineer dates it to the early 2010s, when the role was called "Delta" inside the company (${ng(PRAG, 'August 2025')}).`,
    `Công ty dữ liệu <strong>Palantir</strong> làm nghề này nổi tiếng. Chính trang tuyển dụng của họ viết về vị trí này: "We pioneered this unique position", tức là họ mở đường (${ng(PLT, 'Palantir, xem 23/12/2026')}). Bản tin The Pragmatic Engineer ghi nó ra đời đầu những năm 2010, trong công ty gọi là "Delta" (${ng(PRAG, 'tháng 8/2025')}).`)}</p>
<p>${t(
    'AI companies copied it for a simple reason. A language model gives a good demo in one afternoon, but a company needs it to work with its own messy orders, its own rules and its own old software. Somebody has to go there and connect the two.',
    'Các công ty AI làm theo vì một lý do đơn giản. Mô hình ngôn ngữ cho ra bản demo đẹp trong một buổi chiều, còn công ty thì cần nó chạy với đơn hàng bừa bộn của mình, luật riêng của mình và phần mềm cũ của mình. Phải có người tới tận nơi nối hai đầu lại.')}</p>

<h3>${t('What the job ads really ask for', 'Tin tuyển thật đòi những gì')}</h3>
<p>${t(
    `On 2 October 2026 one author read 185 engineering ads with "forward deployed" in the title, from 10 companies, and counted words in the job descriptions (${ng(TIN, 'source, read 23 Dec 2026')}).`,
    `Ngày 02/10/2026, một tác giả đọc 185 tin tuyển kỹ sư có chữ "forward deployed" trong tên, của 10 công ty, rồi đếm từ trong phần mô tả việc (${ng(TIN, 'nguồn, xem 23/12/2026')}).`)}</p>
${bang([t('The ad mentions', 'Tin có nhắc tới'), t('Ads out of 185', 'Số tin trên 185'), t('Taught in', 'Học ở')], [
    [t('The customer', 'Khách hàng'), '175', t('Chapters 1 and 9', 'Chương 1 và 9')],
    ['Production', '115', t('Chapter 8', 'Chương 8')],
    [t('Stakeholders or executives', 'Người liên quan, lãnh đạo'), '100', t('Chapters 2 and 9', 'Chương 2 và 9')],
    [t('Integration', 'Tích hợp hệ thống'), '79', t('Chapter 4', 'Chương 4')],
    [t('Feedback to the product team', 'Phản hồi cho nhóm sản phẩm'), '76', t('Chapter 10', 'Chương 10')],
    [t('Making one fix reusable', 'Biến cách sửa cho một khách thành thứ dùng lại'), '76', t('Chapter 10', 'Chương 10')],
    [t('Discovery or scoping', 'Khảo sát, chốt phạm vi'), '71', t('Chapters 1 and 2', 'Chương 1 và 2')],
    [t('Evals (testing the AI’s answers)', 'Evals (đo độ đúng của AI)'), '65', t('Chapter 7', 'Chương 7')],
  ])}
${cl('warn', `<p>${t(
    '<strong>Read these numbers with care.</strong> The author sells FDE services, and says openly that counting a word misses ads that say the same thing differently. Two limits we add ourselves: the ten companies were chosen because they publish open job feeds, so they do not stand for all employers, and 125 of the 185 ads come from only two of them, Palantir (65) and Databricks (60). The order of the rows is more trustworthy than the exact numbers.',
    '<strong>Đọc các con số này cho tỉnh.</strong> Tác giả bán dịch vụ FDE, và nói rõ rằng đếm từ thì sót những tin nói cùng ý bằng chữ khác. Có hai giới hạn do mình thêm vào: mười công ty được chọn vì họ công khai danh sách tin, nên không đại diện cho mọi nơi tuyển; và 125 trong 185 tin chỉ là của hai công ty, Palantir (65) và Databricks (60). Thứ tự các dòng đáng tin hơn con số chính xác.')}</p>`)}

<h3>${t('Who is hiring', 'Ai đang tuyển')}</h3>
${bang([t('Company', 'Công ty'), t('What the ad says', 'Tin ghi gì'), t('Experience', 'Kinh nghiệm')], [
    [ng(VMAP, 'Vietmap, TP.HCM'), t('15–20 million VND a month. Study the process with business users, build agents with an approve/edit/reject screen, guardrails, weekly accuracy, playbooks. Updated 17 Dec 2026', '15–20 triệu một tháng. Khảo sát quy trình với người dùng nghiệp vụ, dựng agent có màn hình duyệt, sửa, từ chối, đặt rào chắn, đo độ đúng hằng tuần, viết playbook. Cập nhật 17/12/2026'), t('No number of years; a project with real users is asked for', 'Không ghi số năm; đòi một dự án có người dùng thật')],
    [ng(PLT, 'Palantir'), t('Build applications for the customer’s needs, from idea to deployment, in small teams; travel up to 25%', 'Dựng ứng dụng theo nhu cầu của khách, từ ý tưởng tới triển khai, nhóm nhỏ; đi công tác tới 25%'), t('1+ year', 'Từ 1 năm')],
    [ng(OAI, 'OpenAI, San Francisco'), t('185–300 thousand USD a year; Python or JavaScript; has shipped LLM systems; travel up to 50%', '185–300 nghìn USD một năm; Python hoặc JavaScript; đã triển khai hệ thống LLM; đi công tác tới 50%'), t('5+ years', 'Từ 5 năm')],
  ])}
<p>${t(
    `Another small study read 12 ads closely in August 2026: Python in 10, TypeScript or JavaScript in 8, running an LLM in production in 7, SQL in 5 (${ng(DEX, 'Dexity, read 23 Dec 2026')}). For growth, articles quote Indeed: 643 ads in April 2025 and 5,330 in April 2026. ${ng('https://leaddev.com/career-development/the-rise-of-the-forward-deployed-engineer-fde', 'LeadDev, 23 July 2026')} gives the same rise as "more than 729%". I only found the figure second-hand, so treat it as a hint, not a fact.`,
    `Một khảo sát nhỏ khác đọc kỹ 12 tin hồi tháng 8/2026: Python có ở 10 tin, TypeScript hoặc JavaScript ở 8, vận hành LLM thật ở 7, SQL ở 5 (${ng(DEX, 'Dexity, xem 23/12/2026')}). Về tốc độ tăng, nhiều bài dẫn số của Indeed: 643 tin hồi tháng 4/2025 và 5.330 tin hồi tháng 4/2026. ${ng('https://leaddev.com/career-development/the-rise-of-the-forward-deployed-engineer-fde', 'LeadDev, 23/7/2026')} cũng ghi mức tăng đó là "hơn 729%". Mình chỉ thấy số này qua bài dẫn lại, nên coi nó là gợi ý, chưa phải sự thật đã kiểm.`)}</p>

<h3>${t('The less shiny side', 'Mặt không đẹp')}</h3>
<ul>
<li>${t('You travel, and you work at the customer’s speed, not yours.', 'Phải đi lại, và làm theo nhịp của khách chứ không theo nhịp của mình.')}</li>
<li>${t('Much of the day is talking, writing and waiting for somebody to grant you access.', 'Một phần lớn ngày làm là nói chuyện, viết, và chờ ai đó cấp quyền.')}</li>
<li>${t('You repair old systems you did not write.', 'Bạn sửa những hệ thống cũ không phải do mình viết.')}</li>
<li>${t(`At some companies the role is closer to supporting sales than to writing software. Some engineers turn it down or leave for that reason (${ng('https://newsletter.pragmaticengineer.com/p/is-the-fde-role-becoming-less-desirable', 'The Pragmatic Engineer, 26 March 2026')}). Read the ad: does it say "write production code"? In the interview ask: "How much of last week did your FDEs spend coding?"`, `Ở vài công ty, việc này gần với hỗ trợ bán hàng hơn là viết phần mềm. Có kỹ sư từ chối hoặc bỏ việc vì lý do đó (${ng('https://newsletter.pragmaticengineer.com/p/is-the-fde-role-becoming-less-desirable', 'The Pragmatic Engineer, 26/3/2026')}). Đọc kỹ tin: có ghi "write production code" (viết code chạy thật) không? Khi phỏng vấn hãy hỏi: "Tuần rồi các bạn FDE dành bao nhiêu thời gian viết code?"`)}</li>
</ul>
${bay(t('Trap — "FDE means an AI chatbot".', 'Bẫy — "FDE là làm chatbot AI".'), t(
    'AI is one tool. At the practice customer of this course, the first thing worth fixing turns out to be six old phones. You will find that out yourself in Chapter 1.',
    'AI chỉ là một công cụ. Ở khách thực hành của khoá, thứ đáng sửa đầu tiên hoá ra là sáu cái điện thoại cũ. Bạn sẽ tự tìm ra điều đó ở Chương 1.'))}

${tap(en, t('spot the seven steps', 'nhận ra bảy bước'), 10, `<p>${t('Match each sentence to a box in the picture at the top of the lesson.', 'Ghép mỗi câu với một ô trong hình ở đầu bài.')}</p>
<ol>
<li>${t('"Show me how you handled the last ticket."', '"Chị cho em xem chị xử lý phiếu vừa rồi thế nào."')}</li>
<li>${t('"Version 1 answers only questions about late orders."', '"Bản một chỉ trả lời câu hỏi về đơn trễ."')}</li>
<li>${t('"This week 82 of 100 drafts were sent without changes."', '"Tuần này 82 trên 100 câu nháp được gửi đi mà không phải sửa."')}</li>
<li>${t('"Three customers needed the same Excel import. We should build it into the product."', '"Ba khách đều cần nhập Excel kiểu này. Mình nên đưa hẳn vào sản phẩm."')}</li>
</ol>`, t('each sentence has one box, and you can say why.', 'mỗi câu có đúng một ô, và bạn nói được vì sao.'),
    `<p>${t('1 Discover · 2 Break down and scope · 3 Measure · 4 Feedback to the product.', '1 Khảo sát · 2 Phân rã, chốt phạm vi · 3 Đo · 4 Phản hồi về sản phẩm.')}</p>`)}

${thuatNgu([
    ['Forward deployed', t('Placed at the front, next to the customer. The words come from the army.', 'Được đặt ở tuyến trước, cạnh khách hàng. Chữ này mượn của quân đội.')],
    ['Stakeholder', t('Anyone the project affects or who can stop it', 'Người bị dự án ảnh hưởng, hoặc có quyền chặn dự án')],
    ['Playbook', t('Written steps so that the next person can repeat the work', 'Các bước viết ra để người sau làm lại được')],
    ['Evals', t('Tests that measure how often an AI answers correctly', 'Bộ đo xem AI trả lời đúng bao nhiêu phần')],
  ], en)}
${tomTat([
    t('An FDE is an engineer who owns the problem from the first conversation to daily use.', 'FDE là kỹ sư lo trọn vấn đề, từ cuộc nói chuyện đầu tiên tới lúc được dùng hằng ngày.'),
    t('Ads talk about customers, production and integration more often than about AI models.', 'Tin tuyển nhắc khách hàng, chạy thật và tích hợp nhiều hơn nhắc mô hình AI.'),
    t('Every number about the market needs a source and a date.', 'Con số nào về thị trường cũng phải có nguồn và ngày.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-0-9-bat-dau-hoc-the-nao', t('what you will be able to do, and how to study', 'học xong làm được gì, và học thế nào'))}.</p>`,
});
