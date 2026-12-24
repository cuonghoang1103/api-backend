/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-00-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-00-4', 'The ruler first: questions with known sources, hit@5 and honest intervals', 'Thước đo trước tiên: câu hỏi có nguồn đúng, hit@5 và khoảng tin cậy trung thực', [
  [1, 'The ruler first', 'Thước đo trước tiên',
    '<p>You change the size of the passages, ask your three favourite questions, and it “feels better”. Next week somebody changes it back, and it feels better again. Most RAG projects live like this. In this course every change has to win on a list of questions, and some famous tricks will lose.</p>',
    '<p>Bạn đổi cỡ đoạn, hỏi ba câu ruột, và “cảm giác tốt hơn”. Tuần sau có người đổi lại, và cũng cảm giác tốt hơn. Phần lớn dự án RAG sống như vậy. Trong khoá này, thay đổi nào cũng phải thắng trên một danh sách câu hỏi, và vài mẹo nổi tiếng sẽ thua.</p>'],
  [2, 'Questions with their right source', 'Câu hỏi kèm nguồn đúng',
    '<p>Write questions the way people talk, before you look at which words the rules use. Only then read the rules and find the right passage. In your project this costs a whole evening and makes the most valuable file you have.</p>',
    '<p>Viết câu hỏi theo kiểu người ta nói, trước khi xem quy định dùng chữ gì. Rồi mới đọc quy định để tìm đoạn đúng. Trong dự án của bạn, việc này mất trọn một buổi tối, và ra tệp quý nhất.</p>'],
  [3, 'hit@5, and two opponents', 'hit@5, và hai đối thủ',
    '<p>For BM25 “nghi” and “nghỉ” are two different words, and the model has hardly ever seen Vietnamese without accents. If you only test with nicely written questions, the first employee with a phone will tell you.</p>',
    '<p>Với BM25, “nghi” và “nghỉ” là hai từ khác nhau, còn mô hình thì hầu như chưa thấy tiếng Việt không dấu. Nếu chỉ thử bằng câu viết đẹp, thì nhân viên đầu tiên cầm điện thoại lên sẽ cho bạn biết.</p>'],
  [4, '⏸ How sure is 24 of 28?', '⏸ 24 trên 28 thì chắc tới đâu?',
    '<p>Three of three is “100%”, and yet perhaps every second question goes wrong. Four times as many questions make the bar about half as long. Every wrong answer you meet in real use is a new question for free.</p>',
    '<p>Ba trên ba là “100%”, vậy mà có khi cứ hai câu lại sai một. Gấp bốn số câu thì khoảng hẹp lại còn chừng một nửa. Mỗi câu trả lời sai bạn gặp khi chạy thật là một câu hỏi mới cho không.</p>'],
  [5, 'The locked drawer', 'Ngăn kéo có khoá',
    '<p>The program that splits the files compares each question of one side with each of the other and stops when two are too similar. The lesson also says openly where our own lock is not perfect.</p>',
    '<p>Chương trình chia tệp so từng câu bên này với từng câu bên kia, và dừng lại nếu có hai câu giống nhau quá. Bài đọc cũng nói thật chỗ nào ổ khoá của chính khoá này chưa kín.</p>'],
  [6, 'Read the failures', 'Đọc các câu hỏng',
    '<p>Now we know more than any percentage can tell. Copy this list; in the coming chapters we see whether it gets shorter.</p>',
    '<p>Giờ ta biết nhiều hơn mọi con số phần trăm. Hãy chép danh sách này lại; các chương sau ta xem nó có ngắn đi không.</p>'],
  [7, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>This is the sign test, more than three hundred years old and still the most honest tool for a small set of questions. Under five percent we say “better”, above it “not proven”.</p>',
    '<p>Đây là phép thử dấu, hơn ba trăm năm tuổi mà vẫn là công cụ trung thực nhất cho bộ câu hỏi nhỏ. Dưới năm phần trăm ta nói “tốt hơn”, trên đó thì nói “chưa chứng minh được”.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Chapter 1: which model, which distance, and what does it cost?</p>',
    '<p>Chương 1: mô hình nào, đo khoảng cách ra sao, và tốn bao nhiêu?</p>'],
]);
