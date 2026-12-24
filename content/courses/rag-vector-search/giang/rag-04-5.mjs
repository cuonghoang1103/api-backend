/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-04-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-04-5', 'Lab: load, change, delete, and nothing is lost', 'Lab: nạp, sửa, xoá, và không mất gì', [
  [1, 'Lab: load, change, delete, and nothing is lost', 'Lab: nạp, sửa, xoá, và không mất gì',
    '<p>The program that keeps the database in step runs at night, alone. When it does something wrong, nobody sits beside it. So everything that can happen at night has to happen in a test first, in the middle of the day, while you are watching.</p>',
    '<p>Chương trình đồng bộ chạy ban đêm, một mình. Nó làm sai thì không ai ngồi cạnh. Vì vậy mọi thứ có thể xảy ra ban đêm phải xảy ra trong test trước, giữa ban ngày, khi bạn đang nhìn.</p>'],
  [2, 'Eleven things to try', 'Mười một điều phải thử',
    '<p>sync notices no difference, because it knows only store.get.</p>',
    '<p>sync không nhận ra khác biệt, vì nó chỉ biết store.get.</p>'],
  [3, '⏸ How do you catch the moment in between?', '⏸ Làm sao bắt được khoảnh khắc ở giữa?',
    '<p>This is number ten, and the only one that needs a good idea.</p>',
    '<p>Đây là điều số mười, và là điều duy nhất cần một ý hay.</p>'],
  [4, '⏸ Your 90 minutes, then break it', '⏸ 90 phút của bạn, rồi phá nó',
    '<p>Sixteen changes in sync.py, one at a time, and each must turn at least one test red. In our first version “never unlock” stayed green: when the test ended, the connection ended, and the lock with it. In a program that keeps its connection open the door would have stayed shut.</p>',
    '<p>Mười sáu thay đổi trong sync.py, mỗi lần một cái, và lần nào cũng phải có test đỏ. Ở bản đầu của chúng tôi, “never unlock” vẫn xanh: test kết thúc thì kết nối kết thúc, và cái khoá mất theo. Trong một chương trình giữ kết nối mở thì cửa sẽ đóng luôn.</p>'],
  [5, 'What breaking does not find', 'Điều mà tự phá không tìm ra',
    '<p>Done with eight points or more.</p>',
    '<p>Đạt khi được từ tám điểm.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Chapter 5: the search that understands “toi sap cuoi vo”.</p>',
    '<p>Chương 5: cách tìm hiểu được “toi sap cuoi vo”.</p>'],
]);
