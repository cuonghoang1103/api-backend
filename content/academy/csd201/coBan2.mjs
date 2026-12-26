/** CSD201 · phần đọc đầy đủ cho các bài cốt lõi, phần 2 (2.1, 2.5, 3.1, 4.1, 4.4) — viết tay, 27/12/2026. Quy ước xem đầu tệp coBan1.mjs. */
import { jv, ma, kq, c, bang, ul, ol, p, cap, bai, goi, giai, mucTieu, chiPhi, ghiChu } from './_chayJava.mjs';

/* ───────────── 2.1 Stack & Queue ───────────── */
const stackQueue = cap((en, t) => ({
  dau: mucTieu(t,
    t('Say which end each operation touches: push, pop, enqueue, dequeue.', 'Nói được mỗi thao tác chạm vào đầu nào: push, pop, enqueue, dequeue.'),
    t('Write a stack and a queue on an array, both with O(1) operations.', 'Viết ngăn xếp và hàng đợi trên mảng, mọi thao tác đều O(1).'),
    t('Use <code>ArrayDeque</code> for both, and know what happens when it is empty.', 'Dùng <code>ArrayDeque</code> cho cả hai, và biết chuyện gì xảy ra khi nó rỗng.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('A <strong>stack</strong> is a pile of plates. You put a plate on top and you take one from the top. The last plate you put down is the first you pick up: <strong>LIFO</strong>, last in, first out.', '<strong>Ngăn xếp</strong> (stack) là một chồng đĩa. Bạn đặt đĩa lên trên cùng và cũng lấy từ trên cùng. Đĩa đặt sau cùng được lấy ra trước: <strong>LIFO</strong>, last in first out, vào sau ra trước.'))}
${p(t('A <strong>queue</strong> is the line at a ticket counter. New people join at the back, the person at the front is served. Who comes first leaves first: <strong>FIFO</strong>, first in, first out.', '<strong>Hàng đợi</strong> (queue) là hàng người trước quầy vé. Người mới đứng vào cuối, người ở đầu được phục vụ. Ai tới trước đi trước: <strong>FIFO</strong>, first in first out, vào trước ra trước.'))}
${bang([t('Action', 'Việc'), t('Stack', 'Ngăn xếp'), t('Queue', 'Hàng đợi'), t('Method of ArrayDeque', 'Hàm của ArrayDeque')], [
    [t('put in', 'cho vào'), 'push', 'enqueue', '<code>push(x)</code> / <code>add(x)</code>'],
    [t('take out', 'lấy ra'), 'pop', 'dequeue', '<code>pop()</code> / <code>remove()</code>'],
    [t('look, do not take', 'nhìn, không lấy'), 'peek, top', 'front', '<code>peek()</code>'],
  ])}
<h3>${t('Write both on an array', 'Tự viết cả hai trên mảng')}</h3>
${p(t('The stack is easy: the top is the last used box. The queue needs a trick. If the front stays at box 0, every dequeue must shift all the others. So we let the front move, and when we reach the end of the array we continue at box 0. This is a <strong>circular array</strong>. The operator <code>%</code> (remainder) does it: with 4 boxes, (3 + 1) % 4 = 0.', 'Ngăn xếp thì dễ: đỉnh là ô cuối đang dùng. Hàng đợi cần một mẹo. Nếu đầu hàng luôn ở ô 0, mỗi lần lấy ra phải dời mọi phần tử còn lại. Vì vậy ta cho đầu hàng di chuyển, và khi tới hết mảng thì quay về ô 0. Đó là <strong>mảng vòng</strong> (circular array). Phép <code>%</code> (chia lấy dư) làm việc này: với 4 ô, (3 + 1) % 4 = 0.'))}
${jv(en, 'sq/xay')}
<h3>${t('Read the output line by line', 'Đọc kết quả từng dòng')}</h3>
${ol(
    t('Stack: 1, 2, 3 go in; 3 comes out first, then 2. Only the right end changes.', 'Ngăn xếp: 1, 2, 3 vào; 3 ra trước, rồi tới 2. Chỉ đầu bên phải thay đổi.'),
    t('Queue: after four enqueues the ring is full, so <code>enqueue 5</code> returns false.', 'Hàng đợi: sau bốn lần thêm, vòng đã đầy, nên <code>enqueue 5</code> trả về false.'),
    t('Two dequeues give 1, then 2. The numbers 3 and 4 do not move; <code>front</code> goes from 0 to 2.', 'Lấy ra hai lần được 1 rồi 2. Số 3 và 4 không dời; <code>front</code> đi từ 0 tới 2.'),
    t('Now <code>enqueue 5</code> works. The free place is (front + size) % 4 = (2 + 2) % 4 = 0, so 5 lands in box 0. The array reads [5, 0, 3, 4], but the order of the queue is 3, 4, 5.', 'Giờ <code>enqueue 5</code> được. Ô trống là (front + size) % 4 = (2 + 2) % 4 = 0, nên 5 vào ô 0. Mảng đọc là [5, 0, 3, 4], nhưng thứ tự của hàng đợi là 3, 4, 5.'))}
<h3>${t('A classic use of a stack: matching brackets', 'Bài kinh điển của ngăn xếp: kiểm dấu ngoặc')}</h3>
${p(t('The bracket that was opened last must be closed first. That is exactly LIFO.', 'Dấu ngoặc mở sau cùng phải được đóng trước. Đó đúng là LIFO.'))}
${jv(en, 'sq/ngoac')}
${p(t('In the second text, <code>)</code> arrives while <code>[</code> is on top. The kinds do not match, so the answer is false. Do not forget the last line of the method: for "((" nothing is ever wrong inside the loop, but the stack is not empty at the end.', 'Ở chuỗi thứ hai, <code>)</code> tới khi trên đỉnh là <code>[</code>. Hai loại không khớp nên kết quả là false. Đừng quên dòng cuối của hàm: với "((" thì trong vòng lặp không có gì sai, nhưng cuối cùng ngăn xếp không rỗng.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    ['push', 'O(1)', t('O(1) amortised', 'O(1) khấu hao'), 'O(n)', t('worst only when the array must grow', 'xấu nhất chỉ khi mảng phải lớn thêm')],
    ['pop, peek', 'O(1)', 'O(1)', 'O(1)', t('one box at the end', 'chỉ đụng một ô ở cuối')],
    [t('enqueue (fixed ring)', 'enqueue (vòng cố định)'), 'O(1)', 'O(1)', 'O(1)', t('one calculation, one store', 'một phép tính, một lần ghi')],
    ['dequeue', 'O(1)', 'O(1)', 'O(1)', t('front moves, the data does not', 'front di chuyển, dữ liệu đứng yên')],
    [t('dequeue with shifting (naive)', 'dequeue kiểu dời cả hàng (chưa tối ưu)'), 'O(1)', 'O(n)', 'O(n)', t('everything moves one place', 'mọi phần tử dời một ô')],
    [t('search', 'tìm một phần tử'), 'O(1)', 'O(n)', 'O(n)', t('not what these structures are for', 'hai cấu trúc này không sinh ra để tìm')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. Taking from an empty structure.</strong> <code>poll()</code> answers null, <code>pop()</code> and <code>remove()</code> throw.', '<strong>1. Lấy ra khi đang rỗng.</strong> <code>poll()</code> trả về null, còn <code>pop()</code> và <code>remove()</code> ném lỗi.'))}
${jv(en, 'sq/loirong')}
${p(t('How to read a long trace: skip the lines that start with <code>java.base</code> and stop at the first line with <em>your</em> file name. Here: EmptyPop.java, line 7. Always check <code>isEmpty()</code> first.', 'Cách đọc một vết lỗi dài: bỏ qua các dòng có <code>java.base</code>, dừng ở dòng đầu tiên có tên tệp <em>của bạn</em>. Ở đây là EmptyPop.java, dòng 7. Hãy luôn kiểm <code>isEmpty()</code> trước.'))}
${p(t(`<strong>2. ${c('new Queue<>()')}.</strong> <code>Queue</code> is an interface: a list of promises, not a real class.`, `<strong>2. ${c('new Queue<>()')}.</strong> <code>Queue</code> là interface: chỉ là danh sách lời hứa, không phải lớp thật.`))}
${ma(en, 'sq/loitruutuong')}
${kq('sq/loitruutuong')}
${p(t(`Write ${c('Queue<Integer> q = new ArrayDeque<>();')}.`, `Hãy viết ${c('Queue<Integer> q = new ArrayDeque<>();')}.`))}
${p(t('<strong>3. Putting null into an ArrayDeque.</strong> It is forbidden, because null is the answer for "empty".', '<strong>3. Cho null vào ArrayDeque.</strong> Việc này bị cấm, vì null là câu trả lời cho "đang rỗng".'))}
${jv(en, 'sq/loinull')}
${p(t('<strong>4. Using <code>push</code> on something you treat as a queue.</strong> <code>push</code> adds at the <em>front</em>. For a queue use <code>add</code> or <code>offer</code>. No error appears, only a wrong order.', '<strong>4. Dùng <code>push</code> cho thứ bạn coi là hàng đợi.</strong> <code>push</code> thêm vào <em>đầu</em>. Với hàng đợi hãy dùng <code>add</code> hoặc <code>offer</code>. Không có lỗi nào hiện ra, chỉ là thứ tự bị sai.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${ul(
    t('<strong>Background jobs.</strong> A user signs up and you must send an email. Sending takes a second or two. Do not make the user wait: put the job in a queue, answer at once, and let another thread do the sending.', '<strong>Việc chạy nền (background job).</strong> Người dùng đăng ký và bạn phải gửi email. Gửi mất một hai giây. Đừng bắt người dùng chờ: bỏ việc đó vào hàng đợi, trả lời ngay, rồi để một luồng khác gửi.'))}
${jv(en, 'sq/viecnen')}
${ul(
    t('The queue here has only 2 places on purpose. The third job is refused, and the program knows it at once. A queue without a limit looks kinder, but when work arrives faster than it is done, it grows until memory is gone.', 'Hàng đợi ở đây cố ý chỉ có 2 chỗ. Việc thứ ba bị từ chối và chương trình biết ngay. Hàng đợi không giới hạn trông dễ chịu hơn, nhưng khi việc tới nhanh hơn việc xong, nó phình ra tới lúc hết bộ nhớ.'),
    t('<strong>Thread pools.</strong> <code>ThreadPoolExecutor</code> keeps waiting tasks in a <code>BlockingQueue</code>. When you use <code>@Async</code> in Spring, look at the queue capacity of the pool.', '<strong>Bể luồng (thread pool).</strong> <code>ThreadPoolExecutor</code> giữ các việc đang chờ trong một <code>BlockingQueue</code>. Khi dùng <code>@Async</code> trong Spring, hãy xem dung lượng hàng đợi của bể luồng.'),
    t('<strong>Between two programs.</strong> A queue in memory disappears when the server restarts. Jobs that must not be lost go to a queue outside the program: a table in the database, or a message broker such as RabbitMQ.', '<strong>Giữa hai chương trình.</strong> Hàng đợi trong bộ nhớ sẽ mất khi máy chủ khởi động lại. Việc không được phép mất thì để ở hàng đợi bên ngoài chương trình: một bảng trong cơ sở dữ liệu, hoặc phần mềm chuyển tin như RabbitMQ.'),
    t('<strong>The call stack.</strong> Every stack trace you read is a stack: the last method called is on top.', '<strong>Ngăn xếp lời gọi (call stack).</strong> Mỗi vết lỗi bạn đọc đều là một ngăn xếp: hàm được gọi sau cùng nằm trên cùng.'))}
${p(t('<strong>Your own class or the JDK?</strong> One thread: <code>ArrayDeque</code>, for both stack and queue. Several threads: <code>ArrayBlockingQueue</code>. The old class <code>java.util.Stack</code> still works, but its own documentation recommends <code>Deque</code>. Write your own only when an exam asks for it.', '<strong>Tự viết hay dùng JDK?</strong> Một luồng: <code>ArrayDeque</code>, dùng cho cả ngăn xếp lẫn hàng đợi. Nhiều luồng: <code>ArrayBlockingQueue</code>. Lớp cũ <code>java.util.Stack</code> vẫn chạy, nhưng chính tài liệu của nó khuyên dùng <code>Deque</code>. Chỉ tự viết khi đề thi yêu cầu.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('Do it on paper: push 4, push 7, pop, push 2, push 9, pop, pop. What is left, and in what order did the numbers come out?', 'Làm trên giấy: push 4, push 7, pop, push 2, push 9, pop, pop. Còn lại gì, và các số ra theo thứ tự nào?')} ${goi(t, t('Draw the pile again after every operation.', 'Vẽ lại chồng số sau mỗi thao tác.'))} ${giai(t, p(t('Out: 7, 9, 2. Left: 4.', 'Ra: 7, 9, 2. Còn lại: 4.')))}`,
    `${t('Reverse a string with a stack.', 'Đảo ngược một chuỗi bằng ngăn xếp.')} ${goi(t, t('Push every letter, then pop until empty and add to a StringBuilder.', 'Push từng chữ, rồi pop tới khi rỗng và nối vào StringBuilder.'))}`,
    `${t('Build a queue with two stacks. Enqueue 1, 2, 3 must come out as 1, 2, 3.', 'Dựng một hàng đợi từ hai ngăn xếp. Thêm 1, 2, 3 thì phải ra 1, 2, 3.')} ${goi(t, t('Pour one stack into the other: the order turns round. Pour only when the second stack is empty.', 'Đổ ngăn này sang ngăn kia thì thứ tự bị đảo lại. Chỉ đổ khi ngăn thứ hai đã rỗng.'))} ${giai(t, `${jv(en, 'sq/bt')}\n${p(t('One dequeue can cost O(n), but each number is poured only once, so on average it is O(1).', 'Một lần lấy ra có thể tốn O(n), nhưng mỗi số chỉ bị đổ một lần, nên tính trung bình là O(1).'))}`)}`,
    `${t('Let the circular queue grow when it is full instead of returning false.', 'Cho hàng đợi vòng tự lớn khi đầy, thay vì trả về false.')} ${goi(t, t('Copying box by box from 0 breaks the order. Copy from <code>front</code>, <code>size</code> times with <code>%</code>, then set front = 0.', 'Chép từng ô từ ô 0 sẽ làm sai thứ tự. Hãy chép từ <code>front</code>, đủ <code>size</code> lần với phép <code>%</code>, rồi đặt front = 0.'))}`,
    `${t('<strong>For your LabFlow project.</strong> When a booking is approved, the student gets an email. Where does the queue go, and what should happen if the mail server is down?', '<strong>Cho dự án LabFlow của bạn.</strong> Khi một lượt đặt thiết bị được duyệt, sinh viên nhận email. Hàng đợi đặt ở đâu, và khi máy chủ thư bị tắt thì nên làm gì?')} ${goi(t, t('Ask yourself two questions. May the approval fail because of the email? May the email be lost if the server restarts?', 'Tự hỏi hai câu. Có được để việc duyệt thất bại chỉ vì email không? Email có được phép mất khi máy chủ khởi động lại không?'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 2.5 Heap ───────────── */
const heap = cap((en, t) => ({
  dau: mucTieu(t,
    t('Say what a priority queue promises, and what it does not promise.', 'Nói được hàng đợi ưu tiên hứa điều gì, và không hứa điều gì.'),
    t('Find parent and children in the array with a small formula.', 'Tìm cha và con trong mảng bằng một công thức nhỏ.'),
    t('Trace add and poll by hand, and use <code>PriorityQueue</code> with your own order.', 'Tự đi từng bước add và poll, và dùng <code>PriorityQueue</code> với thứ tự riêng.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('In an emergency room, the most serious patient is seen first, not the one who came first. That is a <strong>priority queue</strong>. You could keep all patients in a sorted list, but then every new arrival means shifting. You could keep them unsorted, but then you search the whole room each time. A <strong>heap</strong> sits in between: it is only half sorted, and that is enough to always know the first one.', 'Ở phòng cấp cứu, người nặng nhất được khám trước, không phải người tới trước. Đó là <strong>hàng đợi ưu tiên</strong> (priority queue). Có thể giữ mọi bệnh nhân trong danh sách đã sắp, nhưng mỗi người mới tới lại phải dời chỗ. Có thể để lộn xộn, nhưng mỗi lần lại phải tìm khắp phòng. <strong>Heap</strong> đứng ở giữa: nó chỉ sắp một nửa, và như vậy là đủ để luôn biết ai đứng đầu.'))}
${p(t('A <strong>min-heap</strong> has one rule: <strong>no parent is bigger than its children</strong>. So the smallest is at the top (the <strong>root</strong>). Nothing is said about left and right: the left child may be bigger or smaller than the right one.', '<strong>Min-heap</strong> chỉ có một luật: <strong>cha không bao giờ lớn hơn con</strong>. Vì vậy số nhỏ nhất ở trên cùng, tức <strong>gốc</strong> (root). Luật không nói gì về trái và phải: con trái có thể lớn hơn hoặc nhỏ hơn con phải.'))}
<h3>${t('A tree without nodes', 'Một cái cây không cần nút')}</h3>
${p(t('The tree is filled level by level, from left to right, with no holes. So we can write it in an array: root in box 0, the next level in boxes 1 and 2, and so on. For the item in box i:', 'Cây được lấp từng tầng, từ trái sang phải, không có lỗ trống. Nhờ vậy ta ghi được nó vào mảng: gốc ở ô 0, tầng kế ở ô 1 và 2, cứ thế tiếp. Với phần tử ở ô i:'))}
${bang([t('Who', 'Ai'), t('Box', 'Ô'), t('Example: i = 1', 'Ví dụ: i = 1')], [
    [t('parent', 'cha'), '(i − 1) / 2', '0'],
    [t('left child', 'con trái'), '2i + 1', '3'],
    [t('right child', 'con phải'), '2i + 2', '4'],
  ])}
${jv(en, 'heap/xay')}
<h3>${t('Read the output line by line', 'Đọc kết quả từng dòng')}</h3>
${ol(
    t('<code>add 5</code>, <code>add 8</code>: 8 is under 5 and is bigger. Fine.', '<code>add 5</code>, <code>add 8</code>: 8 nằm dưới 5 và lớn hơn. Đúng luật.'),
    t('<code>add 3</code>: 3 lands in box 2, its parent is box 0 with 5. 3 is smaller, so they swap. This is <strong>sift-up</strong>.', '<code>add 3</code>: 3 vào ô 2, cha của nó là ô 0 đang giữ 5. 3 nhỏ hơn nên đổi chỗ. Đây là <strong>sift-up</strong> (đẩy lên).'),
    t('<code>add 9</code>: box 3, parent box 1 with 8. Fine, no swap.', '<code>add 9</code>: ô 3, cha là ô 1 giữ 8. Đúng luật, không đổi.'),
    t('<code>add 1</code>: box 4, parent box 1 (8) → swap; now box 1, parent box 0 (3) → swap. The smallest is at the root after two steps.', '<code>add 1</code>: ô 4, cha là ô 1 (8) → đổi; giờ ở ô 1, cha là ô 0 (3) → đổi. Sau hai bước, số nhỏ nhất đã ở gốc.'),
    t('<code>poll → 1</code>: the root leaves. The last item, 8, takes its place, so there is no hole. 8 is bigger than its children 3 and 5; it swaps with the <em>smaller</em> one, 3. This is <strong>sift-down</strong>.', '<code>poll → 1</code>: gốc rời đi. Phần tử cuối là 8 lên thế chỗ, nhờ vậy không có lỗ trống. 8 lớn hơn hai con 3 và 5; nó đổi chỗ với con <em>nhỏ hơn</em>, là 3. Đây là <strong>sift-down</strong> (đẩy xuống).'))}
${p(t('Why the smaller child? If 8 swapped with 5, then 5 would be the parent of 3, and the rule would be broken.', 'Vì sao phải là con nhỏ hơn? Nếu 8 đổi với 5 thì 5 sẽ là cha của 3, và luật bị vi phạm.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    ['peek', 'O(1)', 'O(1)', 'O(1)', t('the answer is always in box 0', 'đáp án luôn ở ô 0')],
    ['add', 'O(1)', 'O(1)', 'O(log n)', t('it climbs at most the height of the tree; with random data it usually stops early', 'nó leo cao nhất bằng chiều cao cây; dữ liệu ngẫu nhiên thì thường dừng sớm')],
    ['poll', 'O(1)', 'O(log n)', 'O(log n)', t('the item from the bottom usually sinks back to the bottom', 'phần tử lấy từ đáy lên thường lại chìm về đáy')],
    [t('build from n items at once', 'dựng từ n phần tử một lượt'), 'O(n)', 'O(n)', 'O(n)', t('most items are near the bottom and sink only a little', 'phần lớn phần tử nằm gần đáy và chỉ chìm một chút')],
    [t('find or remove any other item', 'tìm hoặc xoá phần tử khác gốc'), 'O(1)', 'O(n)', 'O(n)', t('a heap does not tell you where the others are', 'heap không cho biết các phần tử khác ở đâu')],
  ])}
${p(t('A tree with a million items is only 20 levels high, so one add or poll is about 20 steps at most.', 'Cây có một triệu phần tử chỉ cao 20 tầng, nên một lần add hoặc poll tốn nhiều nhất khoảng 20 bước.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. The queue does not know how to compare your objects.</strong>', '<strong>1. Hàng đợi không biết so sánh đối tượng của bạn.</strong>'))}
${jv(en, 'heap/loisosanh')}
${p(t('The code compiles. It fails only at run time. The message says that a Job "cannot be cast to Comparable": it has no natural order. Give a comparator to the constructor, as in the next section.', 'Code vẫn biên dịch được, tới lúc chạy mới lỗi. Thông báo nói Job "cannot be cast to Comparable": nó không có thứ tự tự nhiên. Hãy truyền một bộ so sánh (comparator) vào hàm dựng, như ở phần kế tiếp.'))}
${p(t('<strong>2. Printing the queue and expecting sorted output.</strong> <strong>3. Comparing by subtraction.</strong> Both in one run:', '<strong>2. In hàng đợi ra và tưởng là đã sắp.</strong> <strong>3. So sánh bằng phép trừ.</strong> Cả hai trong một lần chạy:'))}
${jv(en, 'heap/loiin')}
${p(t('<code>x - y</code> overflows for large numbers of opposite sign, and the biggest number comes out of a min-heap. Always write <code>Integer.compare(x, y)</code>.', '<code>x - y</code> bị tràn số khi hai số lớn trái dấu, và số lớn nhất lại ra trước từ một min-heap. Hãy luôn viết <code>Integer.compare(x, y)</code>.'))}
${p(t('<strong>4. Changing an item while it is inside.</strong> The heap does not notice. Remove it, change it, add it again.', '<strong>4. Sửa một phần tử khi nó đang nằm trong heap.</strong> Heap không hề biết. Hãy lấy ra, sửa, rồi cho vào lại.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('<strong>What is the next job that is due?</strong> A server has reminders, retries and clean-ups, each with its own time. Only the earliest matters:', '<strong>Việc nào tới giờ kế tiếp?</strong> Máy chủ có các việc nhắc hẹn, thử lại, dọn dẹp, mỗi việc một giờ. Chỉ việc sớm nhất là đáng quan tâm:'))}
${jv(en, 'heap/viec')}
${ul(
    t('This is how <code>ScheduledThreadPoolExecutor</code> in the JDK works: its waiting tasks are kept in a heap ordered by time. Spring\'s <code>@Scheduled</code> normally runs on top of it.', '<code>ScheduledThreadPoolExecutor</code> của JDK làm đúng như vậy: các việc đang chờ nằm trong một heap xếp theo giờ. <code>@Scheduled</code> của Spring thường chạy trên lớp này.'),
    t('<strong>The k best out of many.</strong> Keep a heap of only k items. The weakest of the best is on top and is thrown out first. Memory stays O(k), time is O(n log k).', '<strong>Lấy k phần tử tốt nhất trong rất nhiều.</strong> Giữ một heap chỉ k phần tử. Phần tử yếu nhất trong nhóm tốt nhất nằm ở đỉnh và bị bỏ ra trước. Bộ nhớ chỉ O(k), thời gian O(n log k).'))}
${jv(en, 'heap/topk')}
${ul(
    t('PostgreSQL does the same for <code>ORDER BY sold DESC LIMIT 3</code> when no index helps: the plan shows "top-N heapsort". So let the database do it when the rows are there.', 'PostgreSQL cũng làm vậy với <code>ORDER BY sold DESC LIMIT 3</code> khi không có chỉ mục phù hợp: kế hoạch chạy ghi "top-N heapsort". Vì vậy khi dữ liệu nằm trong cơ sở dữ liệu, hãy để nó làm.'))}
${p(t('<strong>Your own class or the JDK?</strong> Use <code>PriorityQueue</code> for one thread, <code>ScheduledExecutorService</code> for timed tasks. Two things to remember: items with equal priority may come out in any order, and everything is lost when the server restarts. Jobs that must survive belong in a table with an index on the due time.', '<strong>Tự viết hay dùng JDK?</strong> Một luồng thì dùng <code>PriorityQueue</code>, việc hẹn giờ thì dùng <code>ScheduledExecutorService</code>. Nhớ hai điều: các phần tử cùng mức ưu tiên có thể ra theo thứ tự bất kỳ, và mọi thứ mất hết khi máy chủ khởi động lại. Việc không được phép mất thì ghi vào một bảng có chỉ mục trên cột giờ hẹn.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: add 6, 4, 7, 2 to an empty min-heap. Write the array after each add.', 'Trên giấy: thêm 6, 4, 7, 2 vào min-heap rỗng. Viết mảng sau mỗi lần thêm.')} ${goi(t, t('2 lands in box 3. Its parent is box 1, then box 0.', '2 vào ô 3. Cha của nó là ô 1, rồi ô 0.'))} ${giai(t, p('[6] → [4, 6] → [4, 6, 7] → [2, 4, 7, 6]'))}`,
    `${t('Write <code>boolean isMinHeap(int[] a)</code>.', 'Viết <code>boolean isMinHeap(int[] a)</code>.')} ${goi(t, t('Every box except 0 has a parent. Compare each with its parent.', 'Mọi ô trừ ô 0 đều có cha. So từng ô với cha của nó.'))}`,
    `${t('You have ropes of length 4, 3, 2, 6. Joining two ropes costs the sum of their lengths. What is the lowest total cost to join them all?', 'Có các sợi dây dài 4, 3, 2, 6. Nối hai sợi tốn chi phí bằng tổng độ dài. Tổng chi phí thấp nhất để nối hết là bao nhiêu?')} ${goi(t, t('Always join the two shortest. Which structure gives you the two smallest quickly, again and again?', 'Luôn nối hai sợi ngắn nhất. Cấu trúc nào cho bạn hai số nhỏ nhất thật nhanh, hết lần này tới lần khác?'))} ${giai(t, jv(en, 'heap/bt'))}`,
    `${t('Change MinHeap into a max-heap by changing as little as possible.', 'Đổi MinHeap thành max-heap, sửa càng ít càng tốt.')} ${goi(t, t('Three comparisons turn round: one in add, two in poll.', 'Có ba phép so sánh cần đảo: một ở add, hai ở poll.'))}`,
    `${t('<strong>For your LabFlow project.</strong> The system must remind students the day before a loan is due back. Would you use a heap in memory or something else?', '<strong>Cho dự án LabFlow của bạn.</strong> Hệ thống phải nhắc sinh viên một ngày trước hạn trả thiết bị. Bạn dùng heap trong bộ nhớ hay cách khác?')} ${goi(t, t('What remains in the heap after the server restarts? And which query would find "due tomorrow" quickly?', 'Sau khi máy chủ khởi động lại, trong heap còn gì? Và câu truy vấn nào tìm nhanh "mai tới hạn"?'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 3.1 Đệ quy ───────────── */
const deQuy = cap((en, t) => ({
  dau: mucTieu(t,
    t('Find the base case and the recursive case of any recursive method.', 'Tìm ra ca cơ sở và ca đệ quy của một hàm đệ quy bất kỳ.'),
    t('Follow the calls down and the results back up.', 'Theo được các lời gọi đi xuống và các kết quả đi lên.'),
    t('Know when recursion is the right tool, and when a loop is better.', 'Biết khi nào nên dùng đệ quy, khi nào vòng lặp tốt hơn.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('You stand in a long queue and want to know your position. You ask the person in front: "What is your number?" They do not know either, so they ask the person in front of them. The first person has nobody in front and says "1". Then the answers travel back: 2, 3, 4… and you add one to what you hear.', 'Bạn đứng trong một hàng dài và muốn biết mình đứng thứ mấy. Bạn hỏi người phía trước: "Anh thứ mấy?" Người đó cũng không biết nên lại hỏi người trước nữa. Người đầu tiên không có ai phía trước và nói "1". Rồi câu trả lời truyền ngược lại: 2, 3, 4… và bạn cộng thêm một vào số nghe được.'))}
${bang([t('In the story', 'Trong câu chuyện'), t('In the code', 'Trong code')], [
    [t('the first person who can answer alone', 'người đầu tiên, tự trả lời được'), t('<strong>base case</strong>: no more calls', '<strong>ca cơ sở</strong> (base case): không gọi tiếp')],
    [t('ask the person in front', 'hỏi người phía trước'), t('<strong>recursive case</strong>: call with a smaller problem', '<strong>ca đệ quy</strong> (recursive case): gọi với bài toán nhỏ hơn')],
    [t('everybody waits', 'mọi người cùng đợi'), t('<strong>call stack</strong>: unfinished calls stay in memory', '<strong>call stack</strong>: các lời gọi chưa xong nằm lại trong bộ nhớ')],
  ])}
${p(t('How to write one: trust that the method already works for the smaller case, and write only what is left to do. fact(4) is 4 times fact(3). You do not need to think about fact(2).', 'Cách viết: hãy tin rằng hàm đã chạy đúng cho trường hợp nhỏ hơn, và chỉ viết phần việc còn lại. fact(4) là 4 nhân fact(3). Bạn không cần nghĩ tới fact(2).'))}
<h3>${t('Step by step: factorial of 4', 'Đi từng bước: giai thừa của 4')}</h3>
${jv(en, 'dq/giaithua')}
${ol(
    t('Going down: fact(4) cannot finish, because it needs fact(3). It waits. The same happens to fact(3) and fact(2). At the deepest point, four calls are in memory.', 'Đi xuống: fact(4) chưa xong được vì cần fact(3). Nó đợi. fact(3) và fact(2) cũng vậy. Ở điểm sâu nhất, có bốn lời gọi nằm trong bộ nhớ.'),
    t('fact(1) is the base case. It returns 1 without asking anybody.', 'fact(1) là ca cơ sở. Nó trả về 1 mà không hỏi ai.'),
    t('Coming up: 2 × 1 = 2, 3 × 2 = 6, 4 × 6 = 24. Each call finishes and leaves the memory.', 'Đi lên: 2 × 1 = 2, 3 × 2 = 6, 4 × 6 = 24. Mỗi lời gọi xong thì rời bộ nhớ.'))}
${p(t('Each call has its own <code>n</code>. The four <code>n</code> are four different boxes, although they have the same name.', 'Mỗi lời gọi có biến <code>n</code> riêng. Bốn biến <code>n</code> là bốn ô khác nhau, dù cùng tên.'))}
<h3>${t('When recursion becomes slow', 'Khi nào đệ quy trở nên chậm')}</h3>
${p(t('Fibonacci: each number is the sum of the two before it. The direct translation asks the same question again and again. For fib(5) it computes fib(3) twice and fib(2) three times. The fix is <strong>memoisation</strong>: write down each answer the first time.', 'Fibonacci: mỗi số bằng tổng hai số trước nó. Viết thẳng theo định nghĩa thì hàm hỏi đi hỏi lại cùng một câu. Với fib(5), nó tính fib(3) hai lần và fib(2) ba lần. Cách chữa là <strong>ghi nhớ</strong> (memoisation): ghi lại mỗi đáp án ngay lần đầu.'))}
${jv(en, 'dq/fib')}
${p(t('For fib(40): 331 million calls against 79. The answer is the same. When you see two recursive calls in one line, ask whether they solve the same small problem twice. If yes, remember the answers. If each part is different, as with the two halves of an array, there is nothing to fix.', 'Với fib(40): 331 triệu lời gọi so với 79. Đáp án như nhau. Khi thấy hai lời gọi đệ quy trên một dòng, hãy hỏi chúng có giải cùng một bài nhỏ hai lần không. Nếu có, hãy ghi nhớ đáp án. Nếu hai phần khác nhau, như hai nửa của một mảng, thì không có gì phải sửa.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    [t('factorial', 'giai thừa'), 'O(1)', 'O(n)', 'O(n)', t('n calls with one multiplication each; memory O(n) for the waiting calls', 'n lời gọi, mỗi lời gọi một phép nhân; bộ nhớ O(n) cho các lời gọi đang đợi')],
    [t('fib, direct', 'fib viết thẳng'), 'O(1)', 'O(2ⁿ)', 'O(2ⁿ)', t('each call makes two more; O(2ⁿ) is an upper limit, the real growth is about 1.6ⁿ', 'mỗi lời gọi sinh thêm hai; O(2ⁿ) là cận trên, thực tế tăng khoảng 1,6ⁿ')],
    [t('fib with memo', 'fib có ghi nhớ'), 'O(1)', 'O(n)', 'O(n)', t('each value is computed once', 'mỗi giá trị chỉ tính một lần')],
    [t('recursive binary search', 'tìm nhị phân đệ quy'), 'O(1)', 'O(log n)', 'O(log n)', t('one call on half of the data', 'một lời gọi trên nửa dữ liệu')],
    [t('walk over a tree', 'duyệt một cây'), 'O(n)', 'O(n)', 'O(n)', t('every node is visited once; memory O(height)', 'mỗi nút thăm một lần; bộ nhớ O(chiều cao)')],
  ])}
${p(t('"Best" for the first four is the case where the very first call is already the answer.', '"Tốt nhất" ở bốn dòng đầu là trường hợp ngay lời gọi đầu tiên đã có đáp án.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. No base case, or one that is never reached.</strong>', '<strong>1. Không có ca cơ sở, hoặc không bao giờ tới được nó.</strong>'))}
${jv(en, 'dq/loitran')}
${p(t('The JVM prints 1,024 lines, all the same; three are shown here. When you see the same line repeated, look at that method for the missing stop. A stop written as <code>if (n == 0)</code> also fails for n = −1. Write <code>n &lt;= 0</code>.', 'JVM in ra 1.024 dòng giống hệt nhau; ở đây chỉ hiện ba. Thấy cùng một dòng lặp lại, hãy tìm trong hàm đó chỗ thiếu điều kiện dừng. Điều kiện dừng viết là <code>if (n == 0)</code> cũng hỏng khi n = −1. Hãy viết <code>n &lt;= 0</code>.'))}
${p(t('<strong>2. Computing the result and not returning it.</strong>', '<strong>2. Tính ra kết quả mà không trả về.</strong>'))}
${ma(en, 'dq/loithieu')}
${kq('dq/loithieu')}
${p(t('<strong>3. Numbers that do not fit.</strong> 13! is already too big for an <code>int</code>, and 21! for a <code>long</code>. Java does not complain:', '<strong>3. Số không còn vừa.</strong> 13! đã quá lớn với <code>int</code>, và 21! quá lớn với <code>long</code>. Java không báo gì:'))}
${jv(en, 'dq/tranint')}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('Recursion fits data that contains itself: a folder has folders, a comment has replies, a category has sub-categories.', 'Đệ quy hợp với dữ liệu chứa chính nó: thư mục có thư mục con, bình luận có trả lời, danh mục có danh mục con.'))}
${jv(en, 'dq/thumuc')}
${ul(
    t('<strong>JSON.</strong> A library such as Jackson writes an object by writing its fields, and each field may be an object again. If User has a list of Orders and each Order points back to its User, it never ends: "Infinite recursion (StackOverflowError)". The usual cure is a separate response class (DTO) without the way back.', '<strong>JSON.</strong> Thư viện như Jackson ghi một đối tượng bằng cách ghi từng trường, mà mỗi trường lại có thể là đối tượng. Nếu User có danh sách Order, và mỗi Order lại trỏ về User, thì việc ghi không bao giờ dừng: "Infinite recursion (StackOverflowError)". Cách chữa thường dùng là một lớp trả về riêng (DTO) không có đường quay lại.'),
    t('<strong>A tree in a table.</strong> With a column <code>parent_id</code>, do not call the database once per level from Java. SQL has <code>WITH RECURSIVE</code>, which fetches the whole branch in one query.', '<strong>Cây nằm trong một bảng.</strong> Với cột <code>parent_id</code>, đừng từ Java gọi cơ sở dữ liệu một lần cho mỗi tầng. SQL có <code>WITH RECURSIVE</code>, lấy cả nhánh trong một câu truy vấn.'),
    t('<strong>Data from outside.</strong> If a user can send nested data, set a limit on the depth. Otherwise a very deep input can end a request with StackOverflowError.', '<strong>Dữ liệu từ bên ngoài.</strong> Nếu người dùng gửi được dữ liệu lồng nhau, hãy đặt giới hạn độ sâu. Nếu không, dữ liệu lồng quá sâu có thể làm lượt gọi chết vì StackOverflowError.'))}
${p(t('<strong>Recursion or a loop?</strong> For a straight line (sum, factorial, walking a list) use a loop: no waiting calls, no risk of overflow. For a tree use recursion: it is shorter and clearer. When a tree can be very deep, use a loop with your own <code>ArrayDeque</code> as the stack.', '<strong>Đệ quy hay vòng lặp?</strong> Với việc đi thẳng một đường (tính tổng, giai thừa, đi qua danh sách), dùng vòng lặp: không có lời gọi nào phải đợi, không lo tràn. Với cây, dùng đệ quy: ngắn hơn và rõ hơn. Khi cây có thể rất sâu, dùng vòng lặp với <code>ArrayDeque</code> của mình làm ngăn xếp.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('Sum of the digits of n: 2026 gives 10.', 'Tổng các chữ số của n: 2026 cho ra 10.')} ${goi(t, t('n % 10 is the last digit, n / 10 is the rest. When is there only one digit?', 'n % 10 là chữ số cuối, n / 10 là phần còn lại. Khi nào chỉ còn một chữ số?'))}`,
    `${t('Is a word the same read backwards? "level" is, "java" is not.', 'Một từ đọc ngược có giống đọc xuôi không? "level" thì có, "java" thì không.')} ${goi(t, t('Compare the first and last letter, then ask the same question about the middle part. What about a word of length 0 or 1?', 'So chữ đầu với chữ cuối, rồi hỏi lại câu đó cho phần ở giữa. Từ dài 0 hoặc 1 thì sao?'))}`,
    `${t('Compute 2 to the power 30 with fewer than 30 multiplications.', 'Tính 2 mũ 30 với ít hơn 30 phép nhân.')} ${goi(t, t('x to the 30 is (x to the 15) squared. Compute the half once and keep it in a variable.', 'x mũ 30 là bình phương của x mũ 15. Tính nửa đó một lần và giữ trong một biến.'))} ${giai(t, `${p(t('The three answers together:', 'Lời giải của cả ba bài:'))}\n${jv(en, 'dq/bt')}`)}`,
    `${t('Change FolderSize so that it also prints each folder with its own total, moved to the right by its level.', 'Sửa FolderSize để in thêm từng thư mục kèm tổng của nó, lùi vào theo cấp.')} ${goi(t, t('Add a parameter <code>String pad</code>. The total is known only after the children are done, so print after the loop.', 'Thêm tham số <code>String pad</code>. Chỉ biết tổng sau khi các con đã xong, nên hãy in sau vòng lặp.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 4.1 Cây ───────────── */
const cay = cap((en, t) => ({
  dau: mucTieu(t,
    t('Use the words root, leaf, parent, child, depth and height correctly.', 'Dùng đúng các từ gốc, lá, cha, con, độ sâu, chiều cao.'),
    t('Write the four traversals and give their output for a tree on paper.', 'Viết bốn phép duyệt và nói được kết quả của chúng trên một cây vẽ tay.'),
    t('Choose the right traversal for a real task.', 'Chọn đúng phép duyệt cho một việc thật.')),
  than: `<h3>${t('The words', 'Các từ cần biết')}</h3>
${p(t('This is the tree used on the whole page:', 'Đây là cái cây dùng cho cả trang:'))}
<pre><code>        8
      /   \\
     3     10
    / \\      \\
   1   6      14</code></pre>
${bang([t('Word', 'Từ'), t('Plain meaning', 'Nghĩa dễ hiểu'), t('In the picture', 'Trong hình')], [
    [t('root', 'gốc (root)'), t('the node at the top, with no parent', 'nút trên cùng, không có cha'), '8'],
    [t('parent, child', 'cha (parent), con (child)'), t('two nodes joined directly', 'hai nút nối trực tiếp với nhau'), t('3 is the parent of 1 and 6', '3 là cha của 1 và 6')],
    [t('leaf', 'lá (leaf)'), t('a node with no children', 'nút không có con'), '1, 6, 14'],
    [t('subtree', 'cây con (subtree)'), t('a node with everything under it', 'một nút cùng mọi thứ bên dưới nó'), '3, 1, 6'],
    [t('depth of a node', 'độ sâu (depth) của nút'), t('steps from the root down to it', 'số bước từ gốc xuống nút đó'), t('6 has depth 2', '6 có độ sâu 2')],
    [t('height of a tree', 'chiều cao (height) của cây'), t('steps from the root to the deepest leaf', 'số bước từ gốc xuống lá sâu nhất'), '2'],
  ])}
${p(t('In this course a single node has height 0. Some books count nodes instead of steps and say 1. In an exam, read which one is meant.', 'Khoá này tính cây một nút có chiều cao 0. Vài sách đếm số nút thay vì số bước và nói là 1. Khi đi thi, hãy đọc xem đề dùng cách nào.'))}
<h3>${t('What a traversal is', 'Phép duyệt là gì')}</h3>
${p(t('A <strong>traversal</strong> visits every node exactly once. An array has one natural order. A tree has several, and they differ only in <em>when</em> you look at the node itself: before its children (<strong>pre</strong>), between them (<strong>in</strong>), or after them (<strong>post</strong>). The fourth way goes level by level.', '<strong>Phép duyệt</strong> (traversal) thăm mỗi nút đúng một lần. Mảng chỉ có một thứ tự tự nhiên. Cây có nhiều thứ tự, và chúng chỉ khác nhau ở chỗ bạn nhìn vào chính nút đó <em>lúc nào</em>: trước các con (<strong>pre</strong>), giữa hai con (<strong>in</strong>), hay sau các con (<strong>post</strong>). Cách thứ tư là đi theo từng tầng.'))}
${jv(en, 'cay/duyet')}
<h3>${t('Step by step', 'Đi từng bước')}</h3>
${p(t('<strong>In-order</strong> (left, node, right) on the tree above:', '<strong>In-order</strong> (trái, nút, phải) trên cây ở trên:'))}
${ol(
    t('Start at 8, but its left side comes first → go to 3 → its left side first → go to 1.', 'Bắt đầu ở 8, nhưng phải làm bên trái trước → tới 3 → lại làm bên trái trước → tới 1.'),
    t('1 has no left child: write <strong>1</strong>. No right child: back to 3.', '1 không có con trái: ghi <strong>1</strong>. Không có con phải: quay lại 3.'),
    t('The left side of 3 is done: write <strong>3</strong>, then its right side: <strong>6</strong>.', 'Bên trái của 3 đã xong: ghi <strong>3</strong>, rồi tới bên phải: <strong>6</strong>.'),
    t('The left side of 8 is done: write <strong>8</strong>.', 'Bên trái của 8 đã xong: ghi <strong>8</strong>.'),
    t('Right side: 10 has no left child: write <strong>10</strong>, then <strong>14</strong>.', 'Sang bên phải: 10 không có con trái: ghi <strong>10</strong>, rồi <strong>14</strong>.'))}
${p(t('Result: 1, 3, 6, 8, 10, 14. It is sorted, because this tree is also a binary search tree (lesson 4.4). In other trees in-order is not sorted.', 'Kết quả: 1, 3, 6, 8, 10, 14. Dãy này có thứ tự vì cây này đồng thời là cây nhị phân tìm kiếm (bài 4.4). Với cây khác, in-order không cho dãy có thứ tự.'))}
${p(t('<strong>Level-order</strong> uses a queue, not recursion. Look at the column "waiting": 8 goes out, its children 3 and 10 come in. 3 goes out, 1 and 6 join <em>behind</em> 10. That is why 10 is visited before 1.', '<strong>Level-order</strong> (theo tầng) dùng hàng đợi, không dùng đệ quy. Nhìn cột "waiting": 8 ra, hai con 3 và 10 vào. 3 ra, 1 và 6 đứng <em>sau</em> 10. Vì vậy 10 được thăm trước 1.'))}
${bang([t('Traversal', 'Phép duyệt'), t('Use it when', 'Dùng khi')], [
    ['pre-order', t('the parent must come first: print a menu, copy a tree', 'cha phải có trước: in một menu, chép một cây')],
    ['in-order', t('you want the keys of a search tree in order', 'cần các khoá của cây tìm kiếm theo thứ tự')],
    ['post-order', t('children must be finished first: size of a folder, delete a tree', 'con phải xong trước: tính cỡ thư mục, xoá một cây')],
    ['level-order', t('you want what is near the root first', 'cần những nút gần gốc trước')],
  ])}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    [t('any traversal, time', 'duyệt kiểu nào cũng vậy, thời gian'), 'O(n)', 'O(n)', 'O(n)', t('every node is visited once', 'mỗi nút được thăm một lần')],
    [t('pre / in / post, memory', 'pre / in / post, bộ nhớ'), 'O(log n)', t('O(height)', 'O(chiều cao)'), 'O(n)', t('one waiting call per level; worst when the tree is a straight line', 'mỗi tầng một lời gọi đang đợi; xấu nhất khi cây là một đường thẳng')],
    [t('level-order, memory', 'level-order, bộ nhớ'), 'O(1)', t('O(width)', 'O(bề rộng)'), 'O(n)', t('the queue holds about one level; the last level can hold half of the nodes', 'hàng đợi giữ khoảng một tầng; tầng cuối có thể chứa nửa số nút')],
    [t('count, height', 'đếm nút, chiều cao'), 'O(n)', 'O(n)', 'O(n)', t('you cannot know without looking at every node', 'không nhìn hết các nút thì không biết được')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. No check for null.</strong> A leaf has two children that are null, so the first leaf already breaks the method.', '<strong>1. Không kiểm null.</strong> Nút lá có hai con đều là null, nên ngay lá đầu tiên đã làm hỏng hàm.'))}
${jv(en, 'cay/loinull')}
${p(t('<code>&lt;parameter1&gt;</code> is the first parameter of the method, here <code>n</code>. An IDE such as Eclipse usually compiles with more information and shows the name itself.', '<code>&lt;parameter1&gt;</code> là tham số thứ nhất của hàm, ở đây là <code>n</code>. IDE như Eclipse thường biên dịch kèm nhiều thông tin hơn nên hiện đúng tên biến.'))}
${p(t('<strong>2. Counting in a parameter.</strong> Java copies an <code>int</code> when it calls a method. The copies grow, the original stays 0:', '<strong>2. Đếm bằng tham số.</strong> Khi gọi hàm, Java chép giá trị <code>int</code> sang biến mới. Các bản sao tăng, bản gốc vẫn là 0:'))}
${jv(en, 'cay/loibien')}
${p(t('Return the count instead, like <code>count</code> in the first program.', 'Hãy trả số đếm về, như hàm <code>count</code> ở chương trình đầu.'))}
${p(t('<strong>3. Mixing up depth and height.</strong> Depth is measured from the root down to a node, height from a node down to its deepest leaf.', '<strong>3. Lẫn độ sâu với chiều cao.</strong> Độ sâu đo từ gốc xuống nút, chiều cao đo từ nút xuống lá sâu nhất của nó.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('<strong>Categories, menus, comments with replies.</strong> The database keeps them as flat rows with <code>parent_id</code>. The web page wants a tree. Fetch all rows with one query, put them in a map, then hang each child under its parent. This takes O(n), and the order of the rows does not matter:', '<strong>Danh mục, menu, bình luận có trả lời.</strong> Cơ sở dữ liệu giữ chúng thành các dòng phẳng có cột <code>parent_id</code>. Trang web lại cần một cái cây. Lấy mọi dòng bằng một câu truy vấn, bỏ vào map, rồi treo từng con vào dưới cha. Cách này tốn O(n), và các dòng tới theo thứ tự nào cũng được:'))}
${jv(en, 'cay/danhmuc')}
${ul(
    t('<strong>Deleting a branch.</strong> With foreign keys, children must be deleted before the parent: post-order. (<code>ON DELETE CASCADE</code> lets the database do it.)', '<strong>Xoá một nhánh.</strong> Khi có khoá ngoại, phải xoá con trước cha: đó là post-order. (<code>ON DELETE CASCADE</code> để cơ sở dữ liệu tự làm.)'),
    t('<strong>JSON, HTML, XML.</strong> All three are trees. A parser gives you nodes with children.', '<strong>JSON, HTML, XML.</strong> Cả ba đều là cây. Bộ phân tích trả về các nút có con.'),
    t('<strong>Folders.</strong> The JDK has a ready traversal: <code>Files.walk(path)</code> gives a folder before what is inside it, which is pre-order.', '<strong>Thư mục.</strong> JDK có sẵn phép duyệt: <code>Files.walk(path)</code> đưa ra thư mục trước, rồi mới tới những gì bên trong, tức là pre-order.'))}
${p(t('<strong>Your own class or the JDK?</strong> The JDK has no general tree class, so for data like categories you do write a small node class, as above. For fast lookup by key use <code>TreeMap</code> or <code>HashMap</code>.', '<strong>Tự viết hay dùng JDK?</strong> JDK không có lớp cây dùng chung, nên với dữ liệu như danh mục bạn sẽ tự viết một lớp nút nhỏ như trên. Còn cần tra nhanh theo khoá thì dùng <code>TreeMap</code> hoặc <code>HashMap</code>.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: remove 6 from the picture and write all four traversals.', 'Trên giấy: bỏ số 6 khỏi hình rồi viết cả bốn phép duyệt.')} ${goi(t, t('Only the place of 6 disappears; the others keep their order.', 'Chỉ mất vị trí của 6; các số khác giữ nguyên thứ tự.'))} ${giai(t, p('pre: 8 3 1 10 14 · in: 1 3 8 10 14 · post: 1 3 14 10 8 · level: 8 3 10 1 14'))}`,
    `${t('Count the leaves of a tree.', 'Đếm số lá của một cây.')} ${goi(t, t('Two base cases: null gives 0, a node without children gives 1.', 'Có hai ca cơ sở: null cho 0, nút không có con cho 1.'))}`,
    `${t('Turn a tree into its mirror image: left and right swapped everywhere. What does in-order give now?', 'Biến một cây thành ảnh qua gương: đổi trái và phải ở mọi nút. In-order giờ cho ra gì?')} ${goi(t, t('The mirror of a node has the mirrored right side on the left.', 'Ảnh của một nút có bên trái là ảnh của nhánh phải.'))} ${giai(t, jv(en, 'cay/bt'))}`,
    `${t('Print a tree level by level, each level on its own line.', 'In cây theo tầng, mỗi tầng một dòng.')} ${goi(t, t('Before you empty a level, read <code>q.size()</code>. Exactly that many nodes belong to this level.', 'Trước khi lấy hết một tầng, đọc <code>q.size()</code>. Đúng bấy nhiêu nút thuộc tầng này.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 4.4 BST ───────────── */
const bst = cap((en, t) => ({
  dau: mucTieu(t,
    t('State the rule of a binary search tree and check it on a picture.', 'Nêu luật của cây nhị phân tìm kiếm và kiểm được trên hình.'),
    t('Insert, search and delete by hand and in Java.', 'Chèn, tìm và xoá, cả trên giấy lẫn bằng Java.'),
    t('Explain why the shape of the tree decides the speed.', 'Giải thích vì sao hình dạng cây quyết định tốc độ.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('A sorted array finds things quickly, but inserting means shifting. A linked list inserts quickly, but finding means walking. A <strong>binary search tree</strong> (BST) gives you both, as long as it stays well shaped.', 'Mảng đã sắp thì tìm nhanh, nhưng chèn thì phải dời. Danh sách liên kết thì chèn nhanh, nhưng tìm thì phải đi từng nút. <strong>Cây nhị phân tìm kiếm</strong> (binary search tree, BST) cho bạn cả hai, miễn là cây còn cân đối.'))}
${p(t('The rule holds at <strong>every</strong> node: everything on its left is smaller, everything on its right is bigger. "Everything" means the whole subtree, not only the child. So at each node you ask one question, smaller or bigger, and forget the other side.', 'Luật đúng tại <strong>mọi</strong> nút: mọi thứ bên trái nhỏ hơn, mọi thứ bên phải lớn hơn. "Mọi thứ" nghĩa là cả cây con, không chỉ nút con. Nhờ vậy ở mỗi nút bạn chỉ hỏi một câu, nhỏ hơn hay lớn hơn, và bỏ qua hẳn phía kia.'))}
<h3>${t('The full program', 'Chương trình đầy đủ')}</h3>
${p(t('The tree is printed as <code>key(left,right)</code>, and <code>-</code> means "no child".', 'Cây được in theo dạng <code>khoá(trái,phải)</code>, dấu <code>-</code> nghĩa là "không có con".'))}
${jv(en, 'bst/xay')}
<h3>${t('Read the output step by step', 'Đọc kết quả từng bước')}</h3>
${ol(
    t('<strong>Insert 60.</strong> 60 &gt; 50, go right to 70. 60 &lt; 70, go left. The place is empty, so 60 is put there. A new key always becomes a leaf.', '<strong>Chèn 60.</strong> 60 &gt; 50, sang phải tới 70. 60 &lt; 70, sang trái. Chỗ đó trống nên đặt 60 vào. Khoá mới luôn trở thành lá.'),
    t('<strong>Search 45.</strong> 50 → left → 30 → right → 40 → right → null. Three nodes looked at, and we know that 45 is not in the tree.', '<strong>Tìm 45.</strong> 50 → trái → 30 → phải → 40 → phải → null. Chỉ nhìn ba nút là biết 45 không có trong cây.'),
    t('<strong>Delete 20</strong>, a leaf: just cut it off.', '<strong>Xoá 20</strong>, một nút lá: chỉ cần cắt đi.'),
    t('<strong>Delete 30</strong>, one child: its only child 40 moves up to its place.', '<strong>Xoá 30</strong>, có một con: đứa con duy nhất là 40 lên thế chỗ.'),
    t('<strong>Delete 50</strong>, two children: find the smallest key on its right side, 60. Copy 60 into the node, then delete the old 60. Everything on the left is still smaller, everything on the right still bigger.', '<strong>Xoá 50</strong>, có hai con: tìm khoá nhỏ nhất bên phải, là 60. Chép 60 vào nút đó, rồi xoá số 60 cũ. Mọi thứ bên trái vẫn nhỏ hơn, mọi thứ bên phải vẫn lớn hơn.'))}
${p(t(`Here we use the next bigger key (successor). You may also use the next smaller key (predecessor): the largest key on the left. Both are correct but give different trees. ${bai('csd201-bst-chen-xoa', 'Lesson 4.5')} explains which one the exam questions in this course expect.`, `Ở đây ta dùng khoá lớn hơn kế tiếp (successor, nút liền sau). Cũng có thể dùng khoá nhỏ hơn kế tiếp (predecessor, nút liền trước): khoá lớn nhất bên trái. Cả hai đều đúng nhưng cho ra hai cây khác nhau. ${bai('csd201-bst-chen-xoa', 'Bài 4.5')} nói rõ câu hỏi thi trong khoá này dùng cách nào.`))}
<h3>${t('The shape decides', 'Hình dạng cây quyết định tất cả')}</h3>
${p(t('The next program inserts the same numbers twice: once in order, once shuffled, and measures the height.', 'Chương trình sau chèn cùng một bộ số hai lần: một lần theo thứ tự, một lần xáo trộn, rồi đo chiều cao.'))}
${jv(en, 'bst/suybien')}
${p(t('With sorted input, 10,000 keys make a "tree" of height 9,999: every node has only a right child, so it is really a linked list. Shuffled, the height is 28. Real data often arrives sorted (ids, dates), so a plain BST is risky. AVL and red-black trees repair the shape after each change; see 4.6.', 'Với dữ liệu đã sắp, 10.000 khoá tạo ra một "cây" cao 9.999: nút nào cũng chỉ có con phải, thực chất là danh sách liên kết. Khi xáo trộn, chiều cao là 28. Dữ liệu thật rất hay tới theo thứ tự (mã số, ngày tháng), nên BST thường là rủi ro. Cây AVL và cây đỏ-đen tự sửa hình dạng sau mỗi thay đổi; xem bài 4.6.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    [t('search', 'tìm'), 'O(1)', 'O(log n)', 'O(n)', t('one node per level; best when the key is at the root', 'mỗi tầng một nút; tốt nhất khi khoá ở gốc')],
    [t('insert', 'chèn'), 'O(1)', 'O(log n)', 'O(n)', t('walk down to an empty place', 'đi xuống tới chỗ trống')],
    [t('delete', 'xoá'), 'O(1)', 'O(log n)', 'O(n)', t('find the node, then its successor; both go down only once', 'tìm nút, rồi tìm nút liền sau; cả hai chỉ đi xuống một lượt')],
    [t('all keys in order', 'mọi khoá theo thứ tự'), 'O(n)', 'O(n)', 'O(n)', t('in-order visits every node', 'in-order thăm mọi nút')],
    [t('balanced tree (AVL, red-black)', 'cây cân bằng (AVL, đỏ-đen)'), 'O(1)', 'O(log n)', 'O(log n)', t('the height can never become large', 'chiều cao không bao giờ lớn được')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. The new node is not attached.</strong> No error, the key is simply missing:', '<strong>1. Nút mới không được gắn vào cây.</strong> Không báo lỗi, chỉ là khoá không có trong cây:'))}
${jv(en, 'bst/loigan')}
${p(t('<code>n = new Node(key)</code> changes only the local variable. Return the node and write <code>n.left = insert(n.left, key)</code>.', '<code>n = new Node(key)</code> chỉ đổi biến cục bộ. Hãy trả nút về và viết <code>n.left = insert(n.left, key)</code>.'))}
${p(t('<strong>2. Comparing text with <code>&lt;</code>.</strong>', '<strong>2. So sánh chuỗi bằng <code>&lt;</code>.</strong>'))}
${ma(en, 'bst/loichuoi')}
${kq('bst/loichuoi')}
${p(t('Use <code>key.compareTo(n.key) &lt; 0</code>. And never compare strings with <code>==</code>; use <code>equals</code>.', 'Hãy dùng <code>key.compareTo(n.key) &lt; 0</code>. Và đừng bao giờ so chuỗi bằng <code>==</code>; hãy dùng <code>equals</code>.'))}
${p(t('<strong>3. Checking only the children.</strong> The tree 50(30(-,60),70) looks right at each node, but 60 is on the left of 50. A correct check carries limits down; see exercise 3.', '<strong>3. Chỉ kiểm hai nút con.</strong> Cây 50(30(-,60),70) nhìn từng nút thì đúng, nhưng 60 lại nằm bên trái 50. Kiểm đúng phải mang theo giới hạn khi đi xuống; xem bài tập 3.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('<strong>TreeMap: "the nearest one below".</strong> A <code>HashMap</code> can only answer "exactly this key". A tree also knows neighbours and ranges. Example: the delivery fee depends on the weight.', '<strong>TreeMap: "mốc gần nhất phía dưới".</strong> <code>HashMap</code> chỉ trả lời được "đúng khoá này". Cây còn biết hàng xóm và khoảng. Ví dụ: phí giao hàng tính theo cân nặng.'))}
${jv(en, 'bst/treemap')}
${p(t('<strong>Database indexes.</strong> Why does PostgreSQL not use a BST? Because it reads from disk in blocks (pages of 8 KB), and each step down is one block. A BST node holds one key, so a million keys need about 20 steps even when balanced. A <strong>B-tree</strong> node fills a whole block with hundreds of keys, so the tree is very flat: with 300 children per node, 3 levels already cover 27 million keys. The idea is the same as here, smaller to the left and bigger to the right, only with many keys per node.', '<strong>Chỉ mục trong cơ sở dữ liệu.</strong> Vì sao PostgreSQL không dùng BST? Vì nó đọc đĩa theo khối (trang 8 KB), mỗi bước đi xuống là một khối. Một nút BST chỉ giữ một khoá, nên một triệu khoá cần khoảng 20 bước dù cây đã cân bằng. Một nút <strong>B-tree</strong> lấp đầy cả khối với hàng trăm khoá, nên cây rất thấp: nếu mỗi nút có 300 con, chỉ 3 tầng đã đủ cho 27 triệu khoá. Ý tưởng vẫn như ở đây, nhỏ bên trái và lớn bên phải, chỉ là mỗi nút có nhiều khoá.'))}
${p(t('This also explains three facts about a B-tree index: it helps with <code>=</code>, with <code>BETWEEN</code> and <code>&lt;</code>, and with <code>ORDER BY</code>, because its keys are in order.', 'Điều này cũng giải thích ba điều về chỉ mục B-tree: nó giúp được phép <code>=</code>, giúp được <code>BETWEEN</code> và <code>&lt;</code>, và giúp được <code>ORDER BY</code>, vì các khoá nằm theo thứ tự.'))}
${p(t('<strong>Your own class or the JDK?</strong> At work use <code>TreeMap</code> or <code>TreeSet</code> (red-black trees, always balanced). If you do not need order or ranges, <code>HashMap</code> is faster. Write your own BST for this course and its exams.', '<strong>Tự viết hay dùng JDK?</strong> Đi làm thì dùng <code>TreeMap</code> hoặc <code>TreeSet</code> (cây đỏ-đen, luôn cân bằng). Nếu không cần thứ tự hay khoảng, <code>HashMap</code> nhanh hơn. Tự viết BST là để học môn này và đi thi.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('On paper: insert 40, 20, 60, 10, 30, 25 into an empty tree, then delete 20 with the successor.', 'Trên giấy: chèn 40, 20, 60, 10, 30, 25 vào cây rỗng, rồi xoá 20 bằng nút liền sau.')} ${goi(t, t('The smallest key on the right side of 20 is not 30.', 'Khoá nhỏ nhất bên phải của 20 không phải là 30.'))} ${giai(t, p(t('The successor is 25. The tree becomes 40(25(10,30),60).', 'Nút liền sau là 25. Cây trở thành 40(25(10,30),60).')))}`,
    `${t('Write <code>int min()</code> and <code>int max()</code> without recursion.', 'Viết <code>int min()</code> và <code>int max()</code> không dùng đệ quy.')} ${goi(t, t('The smallest key is found by always going left. Decide what to do with an empty tree.', 'Khoá nhỏ nhất nằm ở cuối đường luôn rẽ trái. Hãy quyết định làm gì khi cây rỗng.'))}`,
    `${t('Check whether a tree is a BST, and count the keys between lo and hi without visiting every node.', 'Kiểm một cây có phải BST không, và đếm số khoá từ lo tới hi mà không thăm mọi nút.')} ${goi(t, t('Pass two limits down: going left lowers the upper limit, going right raises the lower one. For counting, skip a side when all its keys are outside the range.', 'Mang theo hai giới hạn khi đi xuống: rẽ trái thì hạ cận trên, rẽ phải thì nâng cận dưới. Khi đếm, bỏ hẳn một phía nếu mọi khoá ở đó nằm ngoài khoảng.'))} ${giai(t, jv(en, 'bst/bt'))}`,
    `${t('Store words with their meaning in a BST and look them up. Then replace your tree by <code>TreeMap</code> and compare the code.', 'Lưu các từ kèm nghĩa trong BST và tra cứu. Sau đó thay cây của bạn bằng <code>TreeMap</code> và so hai đoạn code.')} ${goi(t, t('The node gets a second field <code>value</code>. When the key exists, change the value and add no node.', 'Nút có thêm trường <code>value</code>. Khi khoá đã có, chỉ đổi giá trị, không thêm nút.'))}`,
    `${t('<strong>For your LabFlow project.</strong> A device has many bookings that do not overlap, each with a start and an end time. A new request arrives. How can an ordered structure show quickly whether it clashes with an existing one?', '<strong>Cho dự án LabFlow của bạn.</strong> Một thiết bị có nhiều lượt đặt không chồng nhau, mỗi lượt có giờ bắt đầu và giờ kết thúc. Có một yêu cầu mới. Cấu trúc có thứ tự giúp biết nhanh nó có trùng lịch với lượt nào không bằng cách nào?')} ${goi(t, t('Order the bookings by start time. Which neighbours of the new start time can clash at all? Then think about two people sending requests at the same moment: who has the last word, Java or the database?', 'Xếp các lượt đặt theo giờ bắt đầu. Những lượt nào nằm cạnh giờ bắt đầu mới mới có thể trùng? Rồi nghĩ tới hai người gửi yêu cầu cùng lúc: ai quyết định cuối cùng, Java hay cơ sở dữ liệu?'))}`)}
${ghiChu(t)}`,
}));

export default { stackQueue, heap, deQuy, cay, bst };
