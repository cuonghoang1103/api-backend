/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-05-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-05-5', 'Lab: a search that understands “toi sap cuoi vo”', 'Lab: cách tìm hiểu được “toi sap cuoi vo”', [
  [1, 'Lab: a search that understands “toi sap cuoi vo”', 'Lab: cách tìm hiểu được “toi sap cuoi vo”',
    '<p>Since lesson 0.4 one column of our tables has stood at zero or one of sixteen. It belongs to the people who type on a phone, with one thumb, standing in the warehouse. Now it is their turn. “Toi sap cuoi vo” means “I am about to get married”, typed without the accents of Vietnamese.</p>',
    '<p>Từ Bài 0.4 tới giờ, trong các bảng của ta luôn có một cột đứng ở 0 hoặc 1 trên 16. Cột đó là của những người gõ trên điện thoại, bằng một ngón cái, đứng trong kho. Giờ tới lượt họ.</p>'],
  [2, 'The idea: repair the question', 'Ý tưởng: sửa câu hỏi',
    '<p>In lesson 5.2 we took the accents away from everything, and the people who type properly had to pay. This is the other way round.</p>',
    '<p>Ở Bài 5.2 ta bỏ dấu của mọi thứ, và người gõ tử tế phải trả giá. Lần này làm ngược lại.</p>'],
  [3, '⏸ Ten syllables: ten million sentences?', '⏸ 10 tiếng, mỗi tiếng 5 cách đọc: mười triệu câu?',
    '<p>Short forms like dc and ko are looked up in a small table.</p>',
    '<p>Chữ viết tắt như dc, ko thì tra một bảng nhỏ.</p>'],
  [4, 'Only when it is needed', 'Chỉ khi cần',
    '<p>The restorer learns only from what everybody may read. Otherwise a name from the disciplinary register could suddenly appear, with all its accents, in the question of a driver.</p>',
    '<p>Bộ thêm dấu chỉ học từ những gì ai cũng được đọc. Không thì một cái tên trong sổ kỷ luật có thể bỗng hiện ra, đủ dấu, trong câu đã sửa của một tài xế.</p>'],
  [5, 'From 1 to 14 of 16', 'Từ 1 lên 14 trên 16',
    '<p>Compared with vectors alone one ordinary question is lost, thirteen badly typed and six with numbers are won. We accept the bargain, and we write it down.</p>',
    '<p>So với chỉ dùng vector thì mất một câu thường, được mười ba câu gõ ẩu và sáu câu có số. Ta nhận cuộc đổi đó, và ghi nó ra.</p>'],
  [6, 'Read the repaired sentences once more', 'Đọc lại các câu đã sửa',
    '<p>The large model reads Vietnamese without accents better than our tiny counter.</p>',
    '<p>Mô hình lớn đọc tiếng Việt không dấu giỏi hơn bộ đếm tí hon của ta.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Chapter 6: a second look at the first ten.</p>',
    '<p>Chương 6: nhìn lần hai vào mười kết quả đầu.</p>'],
]);
