/** OSG202 ⭐ CS.8 — bài tổng hợp sự cố: từ dấu hiệu tới nguyên nhân · thứ tự xử lý một sự cố · cache LRU có trần (vá ticket 3). */
import { tn, thuTu, ham, modun, c } from './_bai.mjs';
export default modun('osg202-cs8-on', '14.8 Practice: three tickets, evidence, a bounded cache', [
  tn({
    ten: ['Three tickets, and what the evidence says', 'Ba phiếu sự cố, và bằng chứng nói gì'], kho: 'MEDIUM', phut: 12,
    mo: ['The order service of the lesson, seen from the outside.', 'Dịch vụ đặt hàng trong bài, nhìn từ bên ngoài.'],
    cau: [
      [`After 100 orders ${c('ls /proc/PID/fd | wc -l')} went from 22 to 122. Nearly all links lead to ${c('/tmp/audit.log')}. What is the cause?`, `Sau 100 đơn hàng, ${c('ls /proc/PID/fd | wc -l')} từ 22 lên 122. Gần như mọi liên kết đều dẫn tới ${c('/tmp/audit.log')}. Nguyên nhân là gì?`,
        [['Each order opens the log and never closes it', 'Mỗi đơn hàng mở tệp log mà không đóng'], ['The log file has become too large', 'Tệp log đã quá lớn'], ['One hundred clients are still connected to the service', 'Một trăm client vẫn đang giữ kết nối tới dịch vụ'], ['The disk is slow, so files stay open longer', 'Đĩa chậm nên tệp mở lâu hơn']],
        ['Exactly one descriptor per order, always the same target: that is an open without a close. Clients would show up as sockets.', 'Đúng một descriptor cho mỗi đơn, luôn cùng một đích: đó là open thiếu close. Nếu là client thì phải thấy socket.']],
      ['Which repair of this leak would only move the problem?', 'Cách chữa nào cho lỗi rò này chỉ là dời vấn đề đi?',
        [['Raising the limit from 128 to 65,536', 'Nâng giới hạn từ 128 lên 65.536'], ['Closing the file in a finally block', 'Đóng tệp trong khối finally'], ['Opening the file once when the service starts', 'Mở tệp một lần khi dịch vụ khởi động'], ['Using a logging library that keeps one descriptor', 'Dùng thư viện log chỉ giữ một descriptor']],
        ['The service would fail later, at a worse moment. The other three all make the number of descriptors independent of the number of orders.', 'Dịch vụ sẽ hỏng muộn hơn, vào lúc tệ hơn. Ba cách còn lại đều làm số descriptor không phụ thuộc số đơn hàng.']],
      ['During a report all requests freeze for 3 s. The user CPU time of the main thread grows by 3 s, and strace shows almost no system calls of it. What is going on?', 'Khi tạo báo cáo, mọi request đứng 3 giây. Thời gian CPU của luồng chính tăng đúng 3 giây, và strace hầu như không thấy nó gọi hệ thống. Chuyện gì đang diễn ra?',
        [['The main thread computes and blocks the event loop', 'Luồng chính đang tính toán và chặn vòng lặp sự kiện'], ['The main thread waits for an answer of the slow database', 'Luồng chính đang chờ câu trả lời của cơ sở dữ liệu chậm'], ['The machine is swapping', 'Máy đang swap'], ['The network drops the requests', 'Mạng làm rơi request']],
        ['A waiting thread uses no CPU time and sits in a system call. This one does the opposite, so the synchronous calculation has to leave the main thread.', 'Luồng đang chờ thì không tốn CPU và nằm trong một lời gọi hệ thống. Luồng này ngược lại, nên phép tính đồng bộ phải rời luồng chính.']],
      ['The container ends with 137 every few hours. RSS grows by 1 MB per search, the JavaScript heap stays small. Why did the message "JavaScript heap out of memory" never appear?', 'Cứ vài giờ container kết thúc với mã 137. RSS tăng 1 MB mỗi lần tìm kiếm, heap JavaScript vẫn nhỏ. Vì sao không thấy dòng "JavaScript heap out of memory"?',
        [['The Buffers lie outside the heap, so the kernel stopped it first', 'Các Buffer nằm ngoài heap nên kernel dừng nó trước'], ['Node prints this message only in development mode', 'Node chỉ in dòng đó ở chế độ phát triển'], ['The message was lost with the terminal', 'Dòng đó mất cùng với terminal'], ['137 is the exit code that V8 uses when its heap is full', '137 là mã thoát mà V8 dùng khi heap của nó bị đầy']],
        ['V8 watches only its own heap and would end with 134. The cgroup counts all pages; at memory.max the kernel sends SIGKILL, which leaves no message.', 'V8 chỉ canh heap của nó và sẽ kết thúc với 134. Cgroup đếm mọi trang; chạm memory.max thì kernel gửi SIGKILL, không để lại dòng nào.']],
    ],
    goi: [['Which number grows together with the requests?', 'Số nào tăng cùng với số request?'], ['Computing or waiting: CPU time decides.', 'Đang tính hay đang chờ: thời gian CPU trả lời.']],
    loi: [['Restarting first and losing all evidence.', 'Khởi động lại ngay và mất hết bằng chứng.'], ['Calling a higher limit a repair.', 'Gọi việc nâng giới hạn là sửa lỗi.']], kn: ['fd leak', 'blocked event loop', 'exit 137'],
  }),
  thuTu({
    ten: ['The night of the incident: put your steps in order', 'Đêm có sự cố: xếp các bước của bạn'], kho: 'EASY', phut: 8,
    mo: ['The service fails again and again. You are alone on duty.', 'Dịch vụ hỏng liên tục. Bạn trực một mình.'], hoi: ['Order the steps.', 'Xếp thứ tự các bước.'],
    buoc: [['Write down the symptom with numbers: what, how often, since when', 'Ghi triệu chứng kèm số liệu: cái gì, bao lâu một lần, từ khi nào'], ['Save the evidence: descriptor list, memory, logs', 'Giữ bằng chứng: danh sách descriptor, bộ nhớ, log'], ['Restart the service so that the users can work again', 'Khởi động lại dịch vụ để người dùng làm việc được'], ['Reproduce the failure on a test machine with the same limits', 'Tái hiện lỗi trên máy thử với cùng giới hạn'], ['Change one thing in the code', 'Sửa một chỗ trong code'], ['Repeat the load that broke it, three times as long', 'Chạy lại mức tải từng làm hỏng, lâu gấp ba'], ['Write the report: cause, evidence, repair, alarm for next time', 'Viết báo cáo: nguyên nhân, bằng chứng, cách sửa, cảnh báo cho lần sau']],
    giai: ['A minute for the evidence before the restart saves hours, because a restart wipes the process. The test under the old load is what turns "I changed something" into "it is repaired".', 'Bỏ một phút lấy bằng chứng trước khi khởi động lại sẽ đỡ được nhiều giờ, vì khởi động lại là xoá sạch tiến trình. Thử lại dưới mức tải cũ mới biến "tôi đã sửa gì đó" thành "đã sửa xong".'],
    goi: [['What does a restart destroy?', 'Khởi động lại làm mất gì?'], ['When do you know that the repair works?', 'Khi nào bạn biết là đã sửa được?']],
    loi: [['Changing the code before the failure can be reproduced.', 'Sửa code khi chưa tái hiện được lỗi.'], ['Writing the report from memory a week later.', 'Một tuần sau mới viết báo cáo theo trí nhớ.']], kn: ['incident response', 'evidence', 'verification'],
  }),
  ham({
    ten: ['Ticket 3: a cache with a ceiling', 'Phiếu 3: cache có trần'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>The search cache grew without a limit. Write ${c('search(queries, capacity)')}: it answers the queries one after the other with a cache for at most ${c('capacity')} results. A query that is in the cache is a hit and counts as used just now. Otherwise the result is computed and stored; if there are then too many, the entry that has not been used for the longest time is removed. Return ${c('{ hits, computed, cached }')}, with ${c('cached')} ordered from the entry used longest ago to the newest. With capacity 0 nothing is kept.</p>`,
      `<p>Cache tìm kiếm đã phình không giới hạn. Viết ${c('search(queries, capacity)')}: trả lời lần lượt các truy vấn với một cache giữ tối đa ${c('capacity')} kết quả. Truy vấn có trong cache là lượt trúng và được tính là vừa dùng. Không có thì tính kết quả rồi cất vào; nếu khi đó quá nhiều thì bỏ mục lâu không dùng nhất. Trả ${c('{ hits, computed, cached }')}, trong đó ${c('cached')} xếp từ mục lâu không dùng nhất tới mục mới nhất. Sức chứa 0 thì không giữ gì.</p>`],
    dau: `const cache = new Map();   // the bug of ticket 3: it lives forever and never forgets
function search(queries, capacity) {
  let hits = 0;
  for (const q of queries) {
    if (cache.has(q)) hits++;
    else cache.set(q, 'result of ' + q);
  }
  return { hits, computed: queries.length - hits, cached: [...cache.keys()] };
}
`,
    giai: `function search(queries, capacity) {
  const cache = new Map();                                   // a Map remembers the order of insertion
  let hits = 0;
  for (const q of queries) {
    if (cache.has(q)) {
      hits += 1;
      const value = cache.get(q);
      cache.delete(q);                                       // take it out and put it back: now it is the newest
      cache.set(q, value);
    } else {
      cache.set(q, 'result of ' + q);
      if (cache.size > capacity) cache.delete(cache.keys().next().value);
    }
  }
  return { hits, computed: queries.length - hits, cached: [...cache.keys()] };
}
`,
    ca: [["search(['tea', 'tea', 'milk', 'tea'], 2)"], ["search(['a', 'b', 'a', 'c', 'a', 'b'], 2)", ['A hit protects the entry', 'Lượt trúng bảo vệ mục đó']], ["search(['a', 'b', 'c', 'a', 'b', 'c'], 2)", ['A loop larger than the cache', 'Vòng lặp lớn hơn cache']], ["search(['a', 'a'], 0)"], ["search(['x', 'y', 'z', 'x', 'w', 'y'], 3)"], ['search([], 5)']], an: 3,
    sai: [['FIFO: lượt trúng không làm mới', "      cache.delete(q);                                       // take it out and put it back: now it is the newest\n      cache.set(q, value);\n", ''], ['không có trần', 'if (cache.size > capacity) cache.delete(cache.keys().next().value);', ''], ['bỏ mục mới nhất', 'cache.keys().next().value', '[...cache.keys()].slice(-2)[0]'], ['trần dư một', 'cache.size > capacity', 'cache.size > capacity + 1']],
    dung: [['dùng mảng', null, `function search(queries, capacity) {
  let cached = [], hits = 0, computed = 0;
  queries.forEach((q) => {
    if (cached.includes(q)) { hits++; cached = cached.filter((x) => x !== q); } else computed++;
    cached.push(q);
    while (cached.length > capacity) cached.shift();
  });
  return { cached, computed, hits };
}`]],
    goi: [['A Map gives its keys in the order in which they were inserted.', 'Map trả các khoá theo thứ tự được thêm vào.'], ['What do you have to do with an entry at a hit, so that it moves to the end?', 'Khi trúng, phải làm gì với mục đó để nó chuyển xuống cuối?']],
    loi: [['Limiting the number of entries when their sizes differ widely: then count bytes.', 'Giới hạn theo số mục trong khi kích thước chênh nhau nhiều: lúc đó phải đếm byte.'], ['Keeping the cache in a global variable without a ceiling: that is a leak with a friendly name.', 'Để cache trong biến toàn cục mà không có trần: đó là rò bộ nhớ mang cái tên dễ nghe.']],
    gt: ['With a ceiling the memory of the service no longer depends on the number of different searches. RSS may still look high after the repair, because freed memory does not go back to the kernel at once; what counts is that it stops growing.', 'Có trần thì bộ nhớ của dịch vụ không còn phụ thuộc số truy vấn khác nhau. Sau khi sửa, RSS có thể vẫn trông cao vì bộ nhớ đã giải phóng chưa trả ngay cho kernel; điều quan trọng là nó thôi tăng.'], kn: ['LRU cache', 'bounded memory'],
  }),
]);
