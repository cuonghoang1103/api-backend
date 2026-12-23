/**
 * Forward Deployed Engineer — khoá CuongThai (Courses, GENERAL), 23/12/2026. Hợp đồng soạn bài: ./forward-deployed-engineer/_HOP-DONG.md.
 * Đủ 13 chương từ 23/12/2026.
 */
import s00 from './forward-deployed-engineer/s00-nghe-fde.mjs';
import s01 from './forward-deployed-engineer/s01-khao-sat.mjs';
import s02 from './forward-deployed-engineer/s02-pham-vi.mjs';
import s03 from './forward-deployed-engineer/s03-du-lieu.mjs';
import s04 from './forward-deployed-engineer/s04-tich-hop.mjs';
import s05 from './forward-deployed-engineer/s05-mo-hinh.mjs';
import s06 from './forward-deployed-engineer/s06-kiem-soat.mjs';
import s07 from './forward-deployed-engineer/s07-do-chat-luong.mjs';
import s08 from './forward-deployed-engineer/s08-devops-cho-khach.mjs';
import s09 from './forward-deployed-engineer/s09-lam-viec-voi-nguoi.mjs';
import s10 from './forward-deployed-engineer/s10-ban-giao.mjs';
import s11 from './forward-deployed-engineer/s11-bao-mat-luat-gia.mjs';
import s12 from './forward-deployed-engineer/s12-xin-viec.mjs';

/** Bản gốc song ngữ 'EN|||VI'. Trường mô tả lên web chỉ giữ tiếng Việt; bản Anh đi qua content/courses-en (chạy forward-deployed-engineer/_xuat-en.mjs). */
export const GOC = {
  category: { slug: 'ai', name: 'AI & Tự động hoá', icon: 'Sparkles', sortOrder: 6 },
  course: {
    slug: 'forward-deployed-engineer',
    title: 'Forward Deployed Engineer (FDE)',
    level: 'INTERMEDIATE',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/v3-2312/forward-deployed-engineer.png',
    shortDescription: 'Go to a customer, find the real problem, build a small AI system that people use, prove it with numbers and hand it over. One messy delivery company from the first meeting to the last.|||Tới chỗ khách, tìm đúng vấn đề, dựng một hệ thống AI nhỏ mà người ta dùng thật, chứng minh bằng con số rồi bàn giao. Một công ty giao hàng bừa bộn, đi từ buổi gặp đầu tới buổi cuối.',
    description: 'A forward deployed engineer works at the customer: asks, measures, builds, deploys and stays until people use the result. You learn the job by doing it for one invented company, Co Trang Delivery, with a messy database, spreadsheets, 1,296 support tickets and six people who do not agree with each other. Each chapter adds a real piece of work to your project folder: discovery, scope, data, integration, language models, an assistant with human approval, evals, deployment, communication, handover, security, interviews. All 13 parts are complete, from the first question to a mock interview and one real customer.|||Forward deployed engineer làm việc ngay tại chỗ khách: hỏi, đo, dựng, triển khai, và ở lại tới khi có người dùng. Bạn học nghề bằng cách làm thật cho một công ty hư cấu, Chuyển phát Cò Trắng, có CSDL bừa bộn, bảng tính, 1.296 phiếu hỗ trợ và sáu người không đồng ý với nhau. Mỗi chương thêm một phần việc thật vào thư mục dự án: khảo sát, phạm vi, dữ liệu, tích hợp, mô hình ngôn ngữ, trợ lý có người duyệt, evals, triển khai, giao tiếp, bàn giao, bảo mật, phỏng vấn. Đủ cả 13 phần, từ câu hỏi đầu tiên tới buổi phỏng vấn thử và một khách thật.',
    whatYouLearn: [
      ['Find facts instead of opinions: interview people, then watch them work', 'Lấy được sự thật thay vì ý kiến: phỏng vấn, rồi ngồi xem người ta làm'],
      ['Measure today before you change anything, and check whether the data really exists', 'Đo mức hôm nay trước khi đổi bất cứ gì, và kiểm xem dữ liệu có thật không'],
      ['Break a vague wish into steps with an input, an output and a check', 'Phân rã mong muốn mơ hồ thành các bước có đầu vào, đầu ra và cách kiểm'],
      ['Choose between a rule, a query, AI and a person for every step', 'Chọn giữa luật, truy vấn, AI và con người cho từng bước'],
      ['Calculate whether a project is worth the money, and say so when it is not', 'Tính xem dự án có đáng tiền không, và nói ra khi nó không đáng'],
      ['Write a two-page scope that both sides can sign, and say no without losing the customer', 'Viết bản phạm vi hai trang mà hai bên cùng ký được, và từ chối mà không mất khách'],
      ['Read a customer’s database and spreadsheets without changing them, and explain every difference', 'Đọc CSDL và bảng tính của khách mà không đụng vào, và giải thích được mọi chỗ lệch'],
      ['Connect to an old system that is slow, fails and accepts duplicates, and prove that no money is counted twice', 'Nối vào hệ thống cũ vừa chậm, vừa lỗi, vừa nhận trùng, và chứng minh không đồng nào bị tính hai lần'],
      ['Use a language model on a customer’s text safely: what may leave, which facts it gets, what it costs, and what it still gets wrong', 'Dùng mô hình ngôn ngữ trên lời nhắn của khách cho an toàn: gì được gửi đi, đưa sự thật nào, tốn bao nhiêu, và nó còn sai chỗ nào'],
      ['Build a page on which people approve every answer, with limits, an emergency stop and a log that explains each decision', 'Dựng một trang để con người duyệt từng câu trả lời, có giới hạn, nút dừng khẩn cấp và nhật ký giải thích được mọi quyết định'],
      ['Prove that it works: labelled tickets, two kinds of mistakes with two prices, a judge that was judged itself, and a gate that stops a bad change', 'Chứng minh là nó chạy tốt: bộ phiếu có nhãn, hai loại lỗi với hai cái giá, người chấm máy cũng bị chấm, và một cái cửa chặn được lần sửa tệ'],
      ['Run it on the customer’s machine by their rules: an offline package, a change request, steps, four signals, a runbook that somebody else has tried, and a calm first five minutes of an incident', 'Chạy nó trên máy của khách theo luật của khách: gói cài không cần mạng, phiếu thay đổi, từng bậc một, bốn tín hiệu, sổ tay đã có người khác làm thử, và năm phút đầu bình tĩnh khi có sự cố'],
      ['Work with people: a three-minute demo that ends in a decision, one set of numbers for three readers, two departments at one table, a phone call in English, and a colleague who does not want your tool', 'Làm việc với người: buổi demo ba phút kết thúc bằng một quyết định, một bộ số cho ba người đọc, hai phòng ngồi chung một bàn, một cuộc gọi tiếng Anh, và một đồng nghiệp không muốn dùng công cụ của bạn'],
      ['Leave so that it keeps running: two one-page guides, five practice tickets, a checked handover list, a backup in a second place, before and after on one page, and a playbook for the next customer', 'Rời đi mà nó vẫn chạy: hai trang hướng dẫn, năm phiếu tập, hồ sơ bàn giao có máy soát, bản sao lưu ở nơi thứ hai, trước và sau trên một trang, và playbook cho khách kế tiếp'],
      ['Assume that the model belongs to an attacker and limit what gets out; know where personal data lies and which Vietnamese rules apply; make an offer and read a contract', 'Giả sử mô hình đã thuộc về kẻ xấu và giới hạn những gì lọt ra; biết dữ liệu cá nhân nằm ở đâu và quy định Việt Nam nào áp dụng; báo giá và đọc hợp đồng'],
      ['Pass the rounds that are typical of this job: decomposition cases, a task at home with misleading data, an interviewer who plays an angry customer', 'Vượt qua những vòng đặc trưng của nghề: đề phân rã, bài làm ở nhà với dữ liệu đánh lừa, người phỏng vấn đóng vai khách đang giận'],
      ['Do it once for real: one small customer, a signed page about the data, and one number before and after', 'Làm một lần thật: một khách nhỏ, một trang thoả thuận dữ liệu có chữ ký, và một con số trước và sau'],
    ].reduce(([a, b], [en, vi]) => [[...a, en], [...b, vi]], [[], []]).map((x) => x.join('\n')).join('|||'),
    requirements: 'Basic programming in any language\nYou can open a terminal, enter a folder and run a file\nPython 3.9 or newer for the labs; the customer’s files are a 1.2 MB download|||Biết lập trình cơ bản bằng một ngôn ngữ bất kỳ\nBiết mở terminal, vào một thư mục và chạy một tệp\nPython 3.9 trở lên để làm lab; bộ hồ sơ khách là một tệp tải 1,2 MB',
    documentsNote: JSON.stringify([
      { title: 'Bộ hồ sơ khách Cò Trắng (hư cấu)', url: '/tai-lieu/fde-co-trang-v1.zip', loai: 'tai-ve', mo_ta: 'CSDL, bảng tính, phiếu hỗ trợ và sáu bản ghi phỏng vấn dùng trong mọi lab.' },
      { title: 'SQLite: ngôn ngữ SQL', url: 'https://www.sqlite.org/lang.html', loai: 'chinh-thuc', mo_ta: 'Tra cú pháp các câu truy vấn trong lab.' },
      { title: 'Python: mô-đun sqlite3', url: 'https://docs.python.org/3/library/sqlite3.html', loai: 'chinh-thuc', mo_ta: 'Cách Python mở và đọc tệp CSDL.' },
    ]),
  },
  sections: [s00, s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12],
};

const vi = (s) => (typeof s === 'string' && s.includes('|||') ? s.split('|||')[1] : s);
const { course } = GOC;
export default {
  ...GOC,
  course: { ...course, description: vi(course.description), shortDescription: vi(course.shortDescription), whatYouLearn: vi(course.whatYouLearn), requirements: vi(course.requirements) },
  sections: GOC.sections.map((s) => ({ ...s, description: vi(s.description), lessons: s.lessons.map((l) => ({ ...l, description: vi(l.description) })) })),
};
