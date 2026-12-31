/**
 * Chương 8 — 90 ngày đầu ở công ty (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s08/; ./s08/_ma.mjs là tệp SINH (mã + output thật: Node 22.22.2, git 2.55.0, node:22-alpine)
 * bởi scratchpad/agt/lab/ch8/tao-ma.mjs (chạy lại tất cả: lab/ch8/chay-het.sh). Slug + title 4 bài cũ GIỮ NGUYÊN theo khung
 * (agl-8-1 … agl-8-4); thêm agl-8-5-lab, agl-8-6-quiz (đã thêm vào khung).
 */
import { Q } from './_chung.mjs';
import B1 from './s08/b1-onboarding.mjs';
import B2 from './s08/b2-hoi.mjs';
import B3 from './s08/b3-viec-dau.mjs';
import B4 from './s08/b4-phat-trien.mjs';
import B5 from './s08/b5-lab.mjs';

const QUIZ8 = [
  Q('agl8-1', 'Which order of work in the first week did the chapter recommend?|||Chương này khuyên thứ tự công việc tuần đầu nào?', [
    'Read everything → map → rewrite → run|||Đọc hết → vẽ sơ đồ → viết lại → chạy',
    'Run → map → identify contacts → small change|||Chạy → vẽ sơ đồ → tìm người hỏi → sửa nhỏ',
    'Take a feature → implement → test → release|||Nhận tính năng → làm → test → phát hành',
    'Refactor → test → document → find contacts|||Refactor → test → ghi chép → tìm người hỏi',
  ], 1, 'Leave something behind each day; the onboarding log becomes your first PR. Lesson 8.1.|||Mỗi ngày để lại một sản phẩm; nhật ký onboarding thành PR đầu tiên. Bài 8.1.'),
  Q('agl8-2', 'One contributor has the most commits overall, another has the most in the last two years. Who is the best first contact about a recent change in that package?|||Một người có nhiều commit nhất từ trước đến nay, người kia có nhiều commit nhất hai năm qua. Nên hỏi ai trước về thay đổi gần đây trong package đó?', [
    'The most active contributor of all time|||Người đóng góp nhiều nhất từ trước đến nay',
    'The most active recent contributor|||Người đóng góp nhiều nhất gần đây',
    'The author of the project README|||Tác giả README của dự án',
    'The developer who created the repository|||Người tạo kho mã ban đầu',
  ], 1, 'Check recent edits in the exact file and account for aliases before choosing whom to ask.|||Kiểm tra thay đổi gần đây trong đúng tệp và đối chiếu các bí danh trước khi chọn người hỏi.'),
  Q('agl8-3', 'What did the first grep-made map of petclinic get wrong?|||Bản đồ petclinic đầu tiên làm bằng grep sai ở đâu?', [
    'It counted every test as a production route|||Nó tính mọi test như route production',
    'It missed class prefixes and array mappings|||Nó bỏ sót tiền tố lớp và mapping dạng mảng',
    'It confused service names with HTTP methods|||Nó nhầm tên service với phương thức HTTP',
    'It listed paths from the running application|||Nó liệt kê đường dẫn từ ứng dụng đang chạy',
  ], 1, 'A map is a set of hypotheses; and the first fix dropped 7 routes — compare whole outputs. Lesson 8.1.|||Bản đồ là tập giả thuyết; và lần sửa đầu còn làm mất 7 đường dẫn — so toàn bộ output. Bài 8.1.'),
  Q('agl8-4', 'Your setup document contains database credentials and you are not sure which environment they belong to. What do you do?|||Tài liệu cài đặt có thông tin đăng nhập CSDL và bạn không chắc nó thuộc môi trường nào. Bạn làm gì?', [
    'Try the credentials against the dev server|||Thử thông tin đăng nhập trên server dev',
    'Confirm the environment before using them|||Xác nhận môi trường trước khi dùng',
    'Copy them into personal notes for later|||Chép vào ghi chú cá nhân để dùng sau',
    'Post them in the group chat for confirmation|||Đăng lên nhóm chat để xác nhận',
  ], 1, 'The 2017 first-day production wipe started from exactly this. Lesson 8.1.|||Vụ xoá CSDL production ngày đầu năm 2017 bắt đầu đúng từ chuyện này. Bài 8.1.'),
  Q('agl8-5', 'A question includes the exact error and environment but asks how to disable npm ci’s lock check. The real goal is to install dependencies. What is wrong?|||Câu hỏi có đủ lỗi và môi trường nhưng hỏi cách tắt kiểm tra lockfile của npm ci. Mục tiêu là cài thư viện. Vấn đề là gì?', [
    'It contains too much detail about the environment|||Nó nêu quá nhiều chi tiết môi trường',
    'It asks for a workaround instead of stating the goal|||Nó hỏi cách lách lỗi thay vì nêu mục tiêu',
    'It repeats the same error message several times|||Nó lặp lại cùng một thông báo lỗi nhiều lần',
    'It uses an informal title for a technical question|||Nó dùng tiêu đề suồng sã cho câu hỏi kỹ thuật',
  ], 1, 'The XY problem — a script cannot detect it; state the goal first. Lesson 8.2.|||Vấn đề XY — script không phát hiện được; nêu mục tiêu trước. Bài 8.2.'),
  Q('agl8-6', 'What did the two-week question log show?|||Nhật ký hỏi hai tuần cho thấy gì?', [
    'Early questions consumed 330 minutes of help|||Hỏi sớm tốn 330 phút hỗ trợ',
    'Waiting cost 330 minutes to save 11 minutes of help|||Chờ mất 330 phút để tiết kiệm 11 phút hỗ trợ',
    'Most questions went unanswered for two weeks|||Đa số câu hỏi không được trả lời trong hai tuần',
    'All the answers were already in the documentation|||Mọi câu trả lời đều đã có trong tài liệu',
  ], 1, 'Hence the 15–30 minute rule. Lesson 8.2.|||Vì vậy có quy tắc 15–30 phút. Bài 8.2.'),
  Q('agl8-7', 'You pasted an npm token in the team chat. In which order do you act?|||Bạn lỡ dán token npm vào nhóm chat. Bạn làm theo thứ tự nào?', [
    'Delete the message, then wait for the next rotation|||Xoá tin nhắn rồi chờ đợt đổi token tới',
    'Revoke the token, remove the message, notify the lead|||Thu hồi token, xoá tin nhắn, báo trưởng nhóm',
    'Keep the token because the chat is private|||Giữ token vì chat riêng tư',
    'Move the discussion to a restricted channel|||Chuyển trao đổi sang kênh hạn chế',
  ], 1, 'Deleting alone is not enough. Lesson 8.2.|||Chỉ xoá thôi là không đủ. Bài 8.2.'),
  Q('agl8-8', 'Why did kiem-pr-dau.mjs run CI on the FIRST test commit of the branch?|||Vì sao kiem-pr-dau.mjs chạy CI ở commit test ĐẦU TIÊN của nhánh?', [
    'To avoid running the full suite later|||Để khỏi chạy cả bộ test sau đó',
    'To prove the tests fail before the fix|||Để chứng minh test lỗi trước khi sửa',
    'To check the branch’s final test results|||Để kiểm kết quả test cuối của nhánh',
    'To validate the format of the first commit|||Để kiểm định dạng commit đầu tiên',
  ], 1, 'A test that is green before the fix proves nothing. Lesson 8.3.|||Test xanh trước khi sửa chẳng chứng minh gì. Bài 8.3.'),
  Q('agl8-9', 'The hurried LH-212 fix sorted correctly. Why was CI still red?|||Bản sửa vội LH-212 đã xếp đúng. Vì sao CI vẫn đỏ?', [
    'The sorting tests expected the wrong order|||Test sắp xếp mong đợi thứ tự sai',
    'The route imported the old function name|||Route import tên hàm cũ',
    'The branch name failed a length check|||Tên nhánh không đạt giới hạn độ dài',
    'Node rejected the module syntax|||Node từ chối cú pháp module',
  ], 1, '"While I’m here" changes break callers — refactors get their own ticket. Lesson 8.3.|||Thay đổi "tiện tay" làm hỏng nơi gọi — refactor có ticket riêng. Bài 8.3.'),
  Q('agl8-10', 'Which 30-60-90 goal passes the "checkable" rule?|||Mục tiêu 30-60-90 nào đạt luật "kiểm được"?', [
    'Understand the team’s process before the next sprint|||Hiểu quy trình của nhóm trước sprint tới',
    'Write cleaner code with fewer review comments|||Viết mã sạch hơn, ít bị góp ý khi review',
    'Close three small tickets with passing PR checks|||Đóng ba ticket nhỏ có PR qua kiểm tra',
    'Become a reliable member of the development team|||Trở thành thành viên đáng tin cậy của nhóm dev',
  ], 2, 'A visible product plus a number or a date. Lesson 8.4.|||Sản phẩm nhìn thấy được cộng một con số hoặc một ngày. Bài 8.4.'),
];

export default {
  title: 'Chapter 8 — Your first 90 days|||Chương 8 — 90 ngày đầu ở công ty',
  description: 'Người mới ở công ty — chạy thật: tuần đầu theo thứ tự chạy → bản đồ → con người → một thay đổi nhỏ, bản đồ một trang CHỈ ĐỌC repo công khai spring-petclinic (hỏi người sửa gần đây, tên trùng người, grep sai hai chỗ), chuyện thật 2017 (thông tin production trong tài liệu onboarding) và dependency confusion 2021; hỏi câu hỏi tốt với lỗi npm ci thật (EAI_AGAIN, EUSAGE), soát 8 luật, vấn đề XY, thu nhỏ lỗi sort(), nhật ký hỏi (330 phút kẹt vs 11 phút giúp), lộ bí mật (NDSS 2019); ticket đầu LH-212 làm hai cách, test đỏ trước, kiem-pr-dau.mjs, mốc kiểm nửa ước lượng (Knight Capital 2012); phản hồi, 1:1, 30-60-90 kiểm được, sổ thành tích; lab mốc dự án: hồ sơ hai tuần + bộ đón thành viên SWP391.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8',
      slug: 'agl-8-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: thứ tự tuần đầu, hỏi ai, bản đồ grep sai, thông tin production trong tài liệu, vấn đề XY, nhật ký hỏi, lỡ dán token, test đỏ trước khi sửa, đổi tên làm hỏng nơi gọi, mục tiêu kiểm được.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the real runs of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các lần chạy thật trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ8 },
    },
  ],
};
