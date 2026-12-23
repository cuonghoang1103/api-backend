/** Mục 0 · Bắt đầu 2/2 — cần biết gì trước, học xong làm được gì, học kèm khoá nào, học thế nào. */
import { bai, bang, bay, cl, kh, tap, tomTat, fd } from '../_chung.mjs';

export default bai({
  slug: 'fde-0-9-bat-dau-hoc-the-nao', chuong: 0, so: null,
  en: 'Start here (2/2) — What you will be able to do, and how to study', vi: 'Bắt đầu tại đây (2/2) — Học xong làm được gì, và học thế nào',
  moTa: 'What you need first, what you can do afterwards, the project that runs through the course, and which courses to study alongside.|||Cần biết gì trước, học xong làm được gì, dự án chạy suốt khoá, và nên học kèm khoá nào.',
  L: (t, en) => `
<p class="lead">${t(
    'You learn this job by doing it on one customer from beginning to end. The customer in this course is invented, but its data is as messy as a real one. At the end you repeat the whole thing with a small real customer of your own.',
    'Nghề này học bằng cách làm trọn vẹn cho một khách, từ đầu tới cuối. Khách trong khoá là bịa ra, nhưng dữ liệu bừa bộn y như thật. Cuối khoá, bạn làm lại toàn bộ với một khách thật, nhỏ, của chính bạn.')}</p>

<h3>${t('What you can do after the course', 'Học xong bạn làm được gì')}</h3>
<ol>
<li>${t('Walk into a company you do not know and find out, within a week, what is worth fixing.', 'Bước vào một công ty lạ và trong một tuần tìm ra thứ gì đáng sửa.')}</li>
<li>${t('Turn "we want AI" into a two-page scope with numbers that both sides can sign.', 'Biến câu "bên anh muốn có AI" thành bản phạm vi hai trang có con số, đủ để hai bên cùng ký.')}</li>
<li>${t('Connect to old databases, Excel files and outdated APIs without breaking them.', 'Nối vào CSDL cũ, tệp Excel, API cũ mà không làm hỏng chúng.')}</li>
<li>${t('Build an AI assistant that suggests, while a person approves, with limits and an emergency stop.', 'Dựng một trợ lý AI chỉ đề xuất, còn người duyệt, có giới hạn và nút dừng khẩn cấp.')}</li>
<li>${t('Prove with a weekly number whether it is getting better or worse.', 'Chứng minh bằng con số hằng tuần là nó đang tốt lên hay tệ đi.')}</li>
<li>${t('Deploy it at the customer, handle an incident, and hand it over.', 'Triển khai ở chỗ khách, xử lý sự cố, rồi bàn giao.')}</li>
<li>${t('Answer an FDE interview: break down a problem, build something small, tell your project story.', 'Trả lời một buổi phỏng vấn FDE: phân rã bài toán, dựng một thứ nhỏ, kể lại dự án của mình.')}</li>
</ol>
<p>${t(
    'Jobs this leads to: forward deployed engineer, solutions engineer, implementation engineer, AI engineer in a product team. The same skills help if you want to build your own product, because you learn to find a problem people pay for.',
    'Vị trí phù hợp: forward deployed engineer, solutions engineer, implementation engineer, kỹ sư AI trong nhóm sản phẩm. Bộ kỹ năng này cũng giúp nếu bạn muốn tự làm sản phẩm, vì bạn học được cách tìm ra vấn đề mà người ta chịu trả tiền.')}</p>
${cl('info', `<p>${t(
    '<strong>If you are still a student:</strong> many FDE ads ask for one to five years of work. Treat FDE as the goal after your internship, and collect the evidence now: a class project with real users counts more than a certificate.',
    '<strong>Nếu bạn còn là sinh viên:</strong> nhiều tin FDE đòi từ một tới năm năm đi làm. Hãy coi FDE là đích sau kỳ thực tập, và gom bằng chứng ngay từ bây giờ: một đồ án có người dùng thật đáng giá hơn một tờ chứng chỉ.')}</p>`)}

<h3>${t('What you need before you start', 'Cần biết gì trước')}</h3>
${bang([t('You need', 'Cần'), t('Test yourself', 'Tự thử'), t('If not yet', 'Nếu chưa')], [
    [t('Basic programming', 'Lập trình cơ bản'), t('Write a function that counts words in a list', 'Viết một hàm đếm số lần mỗi từ xuất hiện trong danh sách'), kh('python', 'Python')],
    [t('A terminal', 'Dùng terminal'), t('Move into a folder and run a file', 'Vào một thư mục và chạy một tệp'), kh('linux-bash', 'Linux &amp; Bash')],
    [t('A little JavaScript', 'Một ít JavaScript'), t('Read a page that calls an API', 'Đọc hiểu một trang có gọi API'), kh('web-foundations', 'Web Foundations')],
  ])}
<p>${t(
    'SQL, APIs, language models, Docker and customer conversations are taught here from zero, as far as this job needs them. The links below go deeper.',
    'SQL, API, mô hình ngôn ngữ, Docker và cách nói chuyện với khách đều được dạy ở đây từ số 0, đủ dùng cho nghề này. Các liên kết bên dưới là để đi sâu hơn.')}</p>

<h3>${t('Your customer: Co Trang Delivery', 'Khách của bạn: Chuyển phát Cò Trắng')}</h3>
<p>${t(
    'An invented parcel company in Ho Chi Minh City with {{tx}} drivers, 3 depots and 4 support agents. Its head of operations writes: "I want an AI chatbot that answers automatically." Every chapter adds one real piece of work to your project folder.',
    'Một công ty giao hàng bịa ra ở TP.HCM, có {{tx}} tài xế, 3 kho và 4 nhân viên chăm sóc khách. Giám đốc vận hành viết: "Anh muốn làm chatbot AI trả lời tự động." Mỗi chương thêm một phần việc thật vào thư mục dự án của bạn.')}</p>
${bang([t('Chapters', 'Chương'), t('What goes into your folder', 'Thứ được thêm vào thư mục')], [
    ['1–2', t('Interview notes, process map, baseline numbers, a signed scope', 'Ghi chép phỏng vấn, sơ đồ quy trình, con số hiện tại, bản phạm vi')],
    ['3–4', t('Clean read-only data, a connection to the old accounting system', 'Dữ liệu sạch, chỉ đọc; kết nối tới phần mềm kế toán cũ')],
    ['5–7', t('An assistant that drafts replies, an approval screen, weekly accuracy', 'Trợ lý soạn câu trả lời nháp, màn hình duyệt, độ đúng hằng tuần')],
    ['8–11', t('Deployment, runbook, updates for the customer, handover, security review', 'Bản triển khai, sổ tay vận hành, báo cáo cho khách, bàn giao, rà bảo mật')],
    ['12', t('Your interview stories, then the same work with a real small customer', 'Chuyện để kể khi phỏng vấn, rồi làm lại với một khách thật nhỏ')],
  ])}

<h3>${t('Where to go deeper', 'Đi sâu ở đâu')}</h3>
${bang([t('Alongside chapter', 'Học kèm chương'), t('Course', 'Khoá')], [
    ['1–2', `${kh('du-an-mot-minh-5-vai', t('Solo project, five roles', 'Đồ án một mình đóng 5 vai'))}, ${kh('agile-teamwork', t('Teamwork', 'Làm việc nhóm'))}`],
    ['3', kh('postgresql', 'PostgreSQL')],
    ['4', `${kh('api-design', 'API Design')}, ${kh('background-jobs', 'Background Jobs')}`],
    ['5–7', `${kh('llm-apps', 'LLM Apps')}, ${kh('rag-vector-search', 'RAG')}, ${kh('ai-agents', 'AI Agents')}`],
    ['8', `${kh('docker', 'Docker')}, ${kh('deploy-vps', 'Deploy VPS')}, ${kh('observability-monitoring', 'Observability')}`],
    ['9', kh('tieng-anh-ky-thuat-di-lam', t('Technical English at work', 'Tiếng Anh kỹ thuật đi làm'))],
    ['11', kh('web-security', 'Web Security')],
  ])}

<h3>${t('How to study', 'Học thế nào')}</h3>
<ol>
<li>${t('<strong>Read the customer’s files before the lesson explains them.</strong> Write down what you think first. Being wrong here costs nothing.', '<strong>Đọc hồ sơ của khách trước khi bài giảng giải.</strong> Tự viết ra điều mình nghĩ. Sai ở đây không mất gì.')}</li>
<li>${t('<strong>Type every command yourself.</strong> Your numbers must match the ones in the lesson.', '<strong>Tự gõ mọi lệnh.</strong> Con số của bạn phải khớp với con số trong bài.')}</li>
<li>${t('<strong>Practise the conversations aloud.</strong> Ask CuongMini, the chat on this page, to play the customer: "Play Hanh, the support lead. Answer only what I ask."', '<strong>Tập nói thành tiếng.</strong> Nhờ CuongMini, khung chat ngay trên trang này, đóng vai khách: "Đóng vai chị Hạnh, trưởng nhóm chăm sóc khách. Chỉ trả lời đúng điều mình hỏi."')}</li>
<li>${t('<strong>Finish the chapter lab before moving on.</strong> The next chapter uses its result.', '<strong>Làm xong lab của chương rồi mới đi tiếp.</strong> Chương sau dùng kết quả của lab trước.')}</li>
</ol>
<p>${t('At about 6 hours a week, plan two weeks for each of the first three parts of the course.', 'Với khoảng 6 giờ một tuần, hãy dành hai tuần cho mỗi phần trong ba phần đầu của khoá.')}</p>
${bay(t('Trap — collecting tools.', 'Bẫy — đi sưu tầm công cụ.'), t(
    'It is tempting to learn five AI frameworks first. The interviews in Chapter 12 ask what you did when the customer’s data turned out to be wrong. No framework answers that.',
    'Rất dễ bị cuốn vào việc học năm bộ công cụ AI trước. Còn buổi phỏng vấn ở Chương 12 sẽ hỏi bạn làm gì khi dữ liệu của khách hoá ra sai. Không công cụ nào trả lời thay bạn được.'))}

${tap(en, t('choose your real customer early', 'chọn khách thật từ sớm'), 15, `<p>${t('Write down three people you can visit in person who run something small: a relative’s shop, a class office, a badminton club, a clinic. For each, note one task they repeat every day.', 'Ghi ra ba người bạn gặp trực tiếp được, đang chạy một việc nhỏ: tiệm của người nhà, văn phòng khoa, câu lạc bộ cầu lông, phòng khám. Với mỗi người, ghi một việc họ lặp lại hằng ngày.')}</p>`,
    t('you have three names and three daily tasks, and you have not yet proposed any software.', 'bạn có ba cái tên, ba việc hằng ngày, và chưa đề xuất phần mềm nào cả.'), null)}
${tomTat([
    t('One customer, thirteen chapters, one growing project folder.', 'Một khách, mười ba chương, một thư mục dự án lớn dần.'),
    t('You need basic programming and a terminal. The rest is taught here.', 'Chỉ cần lập trình cơ bản và biết dùng terminal. Phần còn lại học ở đây.'),
    t('Pick your real customer now, and only observe for the moment.', 'Chọn khách thật ngay bây giờ, và lúc này chỉ quan sát.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-0-1-vai-tro', t('0.1 FDE and the neighbouring jobs', '0.1 FDE và các nghề bên cạnh'))}.</p>`,
});
