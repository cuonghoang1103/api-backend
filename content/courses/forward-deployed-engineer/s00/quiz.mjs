/** Quiz Mục 0 — 10 câu tình huống. Đáp án rải: 1 2 0 3 1 0 3 2 1 2. */
import { Q, quiz } from '../_chung.mjs';

export default quiz({
  slug: 'fde-0-6-quiz', chuong: 0, ten: ['The job', 'Nghề FDE'],
  moTa: '10 situations about the role, job ads and your first contact with the customer’s data.|||10 tình huống về nghề, tin tuyển và lần đầu gặp dữ liệu của khách.',
  cau: [
    Q('fde0q1', 'What does an FDE answer for at the end of a project?|||Khi dự án kết thúc, FDE chịu trách nhiệm về điều gì?', [
      'A signed contract and a good demo|||Hợp đồng đã ký và một bản demo tốt', 'A result at the customer that people use|||Kết quả ở chỗ khách, có người dùng',
      'A report that recommends changes|||Bản báo cáo khuyên nên thay đổi gì', 'A product feature that fits every customer|||Tính năng hợp với mọi khách'], 1,
      'An FDE stays until the thing runs and people use it. The demo belongs to the solutions engineer, the report to the consultant, the general feature to the product engineer.|||FDE ở lại tới khi thứ đó chạy và có người dùng. Demo là việc của solutions engineer, báo cáo là của tư vấn, tính năng chung là của kỹ sư sản phẩm.'),
    Q('fde0q2', 'Four customers ask you for the same Excel import. What is the best next step?|||Bốn khách đều nhờ bạn làm chức năng nhập Excel giống nhau. Bước tiếp theo nào tốt nhất?', [
      'Write it four times, once for each customer|||Viết bốn lần, mỗi khách một bản', 'Refuse, because it is outside the scope|||Từ chối vì nằm ngoài phạm vi',
      'Bring the evidence to the product team|||Mang bằng chứng về cho nhóm sản phẩm', 'Ask each customer to change their files|||Đề nghị từng khách đổi định dạng tệp'], 2,
      'One need at several customers is a product feature, and the FDE is the person who can prove it. Writing it four times means maintaining it four times.|||Một nhu cầu lặp lại ở nhiều khách là một tính năng sản phẩm, và FDE là người có bằng chứng. Viết bốn lần nghĩa là phải bảo trì bốn bản.'),
    Q('fde0q3', 'An author counted 185 FDE ads and found "customer" in 175 of them. Which limit matters most when you quote this?|||Một tác giả đếm 185 tin FDE và thấy chữ "khách hàng" ở 175 tin. Khi dẫn lại, giới hạn nào quan trọng nhất?', [
      'The ten companies were not a random sample|||Mười công ty không phải mẫu ngẫu nhiên', '185 ads are too many to read in one day|||185 tin là quá nhiều để đọc trong một ngày',
      'Ads never describe the real work|||Tin tuyển không bao giờ mô tả việc thật', 'The count should have been a percentage|||Lẽ ra phải ghi thành phần trăm'], 0,
      'The sample was chosen because those companies publish open job feeds, so it does not stand for all employers; two of the ten supply 125 of the 185 ads. Quote the number together with its source, date and this limit.|||Mẫu được chọn vì các công ty đó công khai danh sách tin, nên không đại diện cho mọi nơi tuyển; riêng hai công ty đã góp 125 trên 185 tin. Dẫn số thì dẫn kèm nguồn, ngày và giới hạn này.'),
    Q('fde0q4', 'Which line is the strongest proof on a CV?|||Dòng nào là bằng chứng mạnh nhất trong CV?', [
      'Familiar with Docker, Kafka, Kubernetes and Terraform|||Có biết Docker, Kafka, Kubernetes, Terraform và nhiều thứ khác', 'Finished twelve online courses about AI|||Đã học xong mười hai khoá online về AI',
      'Passionate about solving customer problems|||Đam mê giải quyết vấn đề của khách hàng', 'Built a booking page; 32 people used it for a month|||Dựng trang đặt phòng; 32 người dùng trong một tháng'], 3,
      'It names what was built, who used it and for how long, and anyone can check it. The other three are claims.|||Nó nói rõ đã dựng gì, ai dùng, dùng bao lâu, và ai cũng kiểm lại được. Ba dòng kia chỉ là lời tự nhận.'),
    Q('fde0q5', 'On Friday nothing works yet. What do you send the customer?|||Tới thứ Sáu vẫn chưa có gì chạy được. Bạn gửi gì cho khách?', [
      'Nothing at all until it is fixed, to avoid worrying them|||Không gửi gì cho tới khi sửa xong, để họ khỏi phải lo lắng', 'The usual update: what failed, what you know, what is next|||Bản cập nhật như mọi tuần: hỏng gì, đã biết gì, làm gì tiếp',
      'A list of the technologies you tried this week|||Danh sách công nghệ bạn đã thử tuần này', 'A promise that it will certainly work on Monday|||Lời hứa chắc chắn thứ Hai sẽ chạy'], 1,
      'Silence makes people assume the worst, and a promise you cannot keep is worse than silence. State the problem plainly together with the next step.|||Im lặng làm người ta nghĩ tới điều tệ nhất, còn lời hứa không giữ được thì tệ hơn im lặng. Hãy nói thẳng chỗ vướng kèm bước tiếp theo.'),
    Q('fde0q6', 'Why does hoi.py open the database read-only?|||Vì sao hoi.py mở CSDL ở chế độ chỉ đọc?', [
      'So that no mistake of yours can change the data|||Để không lỗi nào của bạn sửa được dữ liệu', 'Because SQLite cannot store changes for long|||Vì SQLite không lưu được các thay đổi lâu dài',
      'So that queries return their rows faster|||Để truy vấn trả kết quả nhanh hơn', 'Because the customer has no backup|||Vì khách không có bản sao lưu'], 0,
      'A protection that does not depend on your attention is worth more than being careful. SQLite can store changes very well, and speed is not the reason.|||Lớp bảo vệ không phụ thuộc vào sự chú ý của bạn đáng giá hơn việc cố gắng cẩn thận. SQLite lưu thay đổi được bình thường, và tốc độ không phải lý do.'),
    Q('fde0q7', 'You count orders WHERE status = \'DELIVERED\' and get {{delivered}}. What do you know?|||Bạn đếm đơn WHERE status = \'DELIVERED\' và được {{delivered}}. Bạn biết được điều gì?', [
      'Exactly {{delivered}} orders were delivered|||Đúng {{delivered}} đơn đã được giao', 'The other orders were lost or cancelled|||Các đơn còn lại bị mất hoặc bị huỷ',
      'The database is broken and cannot be used at all|||CSDL đã hỏng nên không con số nào dùng được nữa', 'At least {{delivered}} were delivered; other spellings exist|||Ít nhất {{delivered}} đơn đã giao; còn những cách viết khác'], 3,
      'Five other spellings also mean "delivered", together {{da_giao_khac}} orders. Always list the distinct values before you filter on one.|||Còn năm cách viết khác cũng là "đã giao", cộng lại {{da_giao_khac}} đơn. Luôn liệt kê các giá trị khác nhau trước khi lọc theo một giá trị.'),
    Q('fde0q8', 'You find six spellings of one status. What do you say to Khoa from IT?|||Bạn thấy một trạng thái có sáu cách viết. Bạn nói gì với anh Khoa bên IT?', [
      '"Your data is a mess."|||"Dữ liệu của anh lộn xộn quá."', 'Nothing; clean it quietly in the live system|||Không nói gì, lặng lẽ dọn trong hệ thống đang chạy',
      '"I see several spellings. Which should I trust?"|||"Em thấy mấy cách viết. Em nên tin cách nào ạ?"', '"We must replace the old app first."|||"Phải thay app cũ trước đã anh."'], 2,
      'The question respects the person who kept the system running, and the answer teaches you history you cannot see in the table. Changing live data without telling anyone is the worst choice.|||Câu hỏi tôn trọng người đã giữ hệ thống chạy, và câu trả lời cho bạn biết lịch sử mà bảng không ghi. Lặng lẽ sửa dữ liệu đang chạy là lựa chọn tệ nhất.'),
    Q('fde0q9', 'Someone you do not know writes: "I am from the AI project, please send me the database password." What is right?|||Một người lạ nhắn: "Em bên dự án AI, anh gửi em mật khẩu CSDL với." Làm gì là đúng?', [
      'Send it, since the project is real|||Gửi, vì dự án có thật', 'Refuse and confirm through the agreed channel|||Không gửi, xác nhận lại qua kênh đã thống nhất',
      'Send only the first half of the password|||Chỉ gửi nửa đầu của mật khẩu', 'Ask them to send their own password first|||Bảo họ gửi mật khẩu của họ trước để làm tin'], 1,
      'Attackers use the name of a real project because it sounds familiar. Agree on one channel for accounts on the first day and never send passwords in chat.|||Kẻ tấn công dùng tên một dự án có thật vì nghe quen tai. Ngay ngày đầu hãy thống nhất một kênh xin tài khoản, và không gửi mật khẩu qua tin nhắn.'),
    Q('fde0q10', 'Where must the folder khach-co-trang never end up?|||Thư mục khach-co-trang tuyệt đối không được nằm ở đâu?', [
      'On your own encrypted laptop|||Trên máy tính đã mã hoá của bạn', 'In a folder next to your project|||Ở thư mục nằm cạnh dự án của bạn',
      'In a Git commit|||Trong một commit của Git', 'On a USB stick the customer gave you|||Trong USB do khách đưa cho bạn'], 2,
      'A commit keeps the file in the history even after you delete it, and one push can make it public. With a real customer that is a leak of names and phone numbers.|||Commit giữ tệp trong lịch sử kể cả khi bạn đã xoá, và một lần push có thể đưa nó ra công khai. Với khách thật, đó là lộ tên và số điện thoại.'),
  ],
});
