/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-03-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-03-5', 'Lab: reconcile two exports that disagree', 'Lab: đối chiếu hai bản xuất không khớp nhau', [
  [1, 'Lab: two exports that disagree', 'Lab: hai bản xuất không khớp nhau',
    '<p>Every company compares lists, and most of them still do it by eye in Excel. You need a dict, a set, a comprehension and one grouping. Sixty minutes.</p>',
    '<p>Đối chiếu là việc cơm bữa ở mọi công ty, và phần lớn vẫn đang được dò bằng mắt trong Excel. Bạn sẽ cần dict, set, comprehension và một phép gom nhóm. Sáu mươi phút.</p>'],
  [2, 'The two lists', 'Hai danh sách',
    '<p>Both sides are honest people who typed quickly. Take two minutes and look for the differences with your own eyes. After that you know what the program has to forgive, and what it must not.</p>',
    '<p>Hai bên đều là người thật thà gõ vội. Hãy dành hai phút tìm chỗ khác nhau bằng mắt. Sau đó bạn sẽ biết chương trình phải bỏ qua điều gì, và không được bỏ qua điều gì.</p>'],
  [3, 'The task', 'Đề bài',
    '<p>Start with the last question. The report is for a person with a telephone in the hand, not for another program.</p>',
    '<p>Hãy bắt đầu từ câu hỏi cuối. Báo cáo này dành cho một người đang cầm điện thoại, không phải cho một chương trình khác.</p>'],
  [4, 'Ten points', 'Mười điểm',
    '<p>If you are stuck: make two dicts, code to amount, and print the difference of their keys. That alone is already worth four points.</p>',
    '<p>Nếu kẹt: tạo hai dict, mã trỏ tới số tiền, rồi in hiệu của hai tập khoá. Chỉ chừng đó đã đáng kha khá điểm rồi.</p>'],
  [5, 'What must come out', 'Kết quả phải ra',
    '<p>Read it as the person in accounting. Four customers to think about, five orders that agree. For Hoa the program even has a suspicion: one zero too many.</p>',
    '<p>Hãy đọc như người bên kế toán. Bốn chỗ cần gọi, năm đơn đã khớp. Riêng đơn của Hoa, chương trình còn nghi ngờ giúp: gõ thừa một số 0.</p>'],
  [6, 'Solution: one form for all codes', 'Lời giải: mọi mã về một dạng',
    '<p>First bring the keys into one form, then compare. Whoever compares first will find problems that are none.</p>',
    '<p>Chuẩn hoá khoá trước, so sánh sau. Ai so sánh trước sẽ tìm ra một đống vấn đề mà thật ra không phải vấn đề.</p>'],
  [7, 'Solution: three questions, three set operations', 'Lời giải: ba câu hỏi, ba phép tập hợp',
    '<p>Only here, only there, in both. Every problem goes into the group of its customer. That is <code>defaultdict(list)</code> from Lesson 3.2, and the report writes itself.</p>',
    '<p>Chỉ bên này, chỉ bên kia, có ở cả hai. Mỗi vấn đề đi vào nhóm của đúng khách đó. Đó là <code>defaultdict(list)</code> ở Bài 3.2, và báo cáo gần như tự viết ra.</p>'],
  [8, 'Two questions to think about', 'Hai câu để suy nghĩ thêm',
    '<p>These two questions come back in every real project, and they have more to do with people than with Python. Talk about them with somebody. Then the quiz, and Chapter 4: your own types.</p>',
    '<p>Hai câu này quay lại trong mọi dự án thật, và chúng liên quan tới con người nhiều hơn tới Python. Hãy bàn với ai đó. Rồi tới quiz, và Chương 4: kiểu dữ liệu của riêng bạn.</p>'],
]);
