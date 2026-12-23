/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-08-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-08-4', 'Ten calls in the time of one', 'Mười lời gọi trong thời gian của một', [
  [1, 'Ten calls in the time of one', 'Mười lời gọi trong thời gian của một',
    '<p>You know the cure from <code>Promise.all</code>. This lesson gives you just enough to call APIs; Chapter 9 explains what really happens.</p>',
    '<p>Bạn đã biết cách chữa từ <code>Promise.all</code>. Bài này cho vừa đủ để gọi API; Chương 9 giải thích chuyện gì thật sự xảy ra.</p>'],
  [2, 'Measure first', 'Đo trước đã',
    '<p>The partner sleeps 0.2 seconds for each call. ⏸ Guess the two times before you look at the picture.</p>',
    '<p>Mỗi lời gọi đối tác ngủ 0,2 giây. ⏸ Đoán hai con số trước khi nhìn hình.</p>'],
  [3, 'Four words', 'Bốn từ khoá',
    '<p>In JavaScript an async function starts at once. In Python it waits for you.</p>',
    '<p>Trong JavaScript, hàm async chạy ngay. Trong Python, nó đợi bạn.</p>'],
  [4, 'One of them fails', 'Một cái bị hỏng',
    '<p>The partner’s mistakes, 404 or HTML instead of JSON, are noted. A <code>KeyError</code> is our own mistake, and it must fly.</p>',
    '<p>Lỗi của đối tác, 404 hay HTML thay vì JSON, thì ghi lại. Còn <code>KeyError</code> là lỗi của chính mình, phải để nó bay ra.</p>'],
  [5, 'Good manners', 'Phép lịch sự',
    '<p>With <code>max_connections=10</code> the other 4,990 stand in a queue while their clock is already running: <code>PoolTimeout</code>. The right tool is a semaphore.</p>',
    '<p>Đặt <code>max_connections=10</code> thì 4.990 lời gọi kia đứng xếp hàng mà đồng hồ đã chạy: <code>PoolTimeout</code>. Công cụ đúng là semaphore.</p>'],
  [6, 'Trap: a new client for every call', 'Bẫy: mỗi lời gọi một client mới',
    '<p>And everything that costs money gets a key against doubles.</p>',
    '<p>Và mọi thứ tốn tiền đều phải có khoá chống trùng.</p>'],
  [7, 'Practice: load_all', 'Thực hành: load_all',
    '<p>Twenty-five minutes. <code>../html</code> answers with 200 and no JSON: that is a failure, too.</p>',
    '<p>Hai mươi lăm phút. <code>../html</code> trả mã 200 mà không phải JSON: cũng tính là hỏng.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: page after page, in time, and able to continue after a crash.</p>',
    '<p>Bài sau: hết trang này tới trang khác, đúng nhịp, và sập thì chạy tiếp được.</p>'],
]);
