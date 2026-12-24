/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-08-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-08-1', 'Building a golden question set', 'Xây bộ câu hỏi mẫu chuẩn (golden set)', [
  [1, 'Building a golden question set', 'Xây bộ câu hỏi mẫu chuẩn (golden set)',
    '<p>The model changes every few months, the database every few years. The questions with their answers stay, and they are the only thing that tells you whether a change is good or bad. We have been using them since lesson 0.4. Now let us see how they are made.</p>',
    '<p>Mô hình vài tháng đổi một lần, cơ sở dữ liệu vài năm. Bộ câu hỏi kèm đáp án thì ở lại, và nó là thứ duy nhất cho bạn biết một thay đổi là tốt hay xấu. Ta đã dùng nó từ Bài 0.4. Giờ hãy xem nó được làm ra thế nào.</p>'],
  [2, 'What stands beside each question', 'Cạnh mỗi câu hỏi có gì',
    '<p>The last column was the lesson of chapter 2: two ways of asking the same question must not stand in both halves.</p>',
    '<p>Cột cuối là bài học của Chương 2: hai cách hỏi cùng một chuyện không được nằm ở cả hai phần.</p>'],
  [3, '⏸ Which questions does everybody forget?', '⏸ Những câu nào ai cũng quên?',
    '<p>From the log: the questions where the assistant said “not in the documents”, and those after which people still called the personnel office.</p>',
    '<p>Từ nhật ký: những câu mà trợ lý nói “không có trong tài liệu”, và những câu mà hỏi xong người ta vẫn gọi phòng nhân sự.</p>'],
  [4, '⏸ First you: mark 20 answers', '⏸ Bạn chấm trước: 20 câu trả lời',
    '<p>Stop the slides here and do it. Each answer comes with its question, the day and the rule.</p>',
    '<p>Dừng slide ở đây và làm. Mỗi câu trả lời đi kèm câu hỏi, ngày hỏi và quy định.</p>'],
  [5, 'Marking without a model', 'Chấm mà không cần mô hình',
    '<p>Forty-eight of fifty-five contain the fact. No program found the mother-in-law. It takes somebody who reads all answers once, an hour at most.</p>',
    '<p>48 trên 55 có chứa điều cần có. Không chương trình nào tìm ra vụ mẹ vợ. Phải có người đọc hết câu trả lời một lần, chừng một tiếng.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Fifty minutes.</p>',
    '<p>⏸ Năm mươi phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: first ask the search, then the model.</p>',
    '<p>Bài tiếp: hỏi khâu tìm trước, rồi mới hỏi mô hình.</p>'],
]);
