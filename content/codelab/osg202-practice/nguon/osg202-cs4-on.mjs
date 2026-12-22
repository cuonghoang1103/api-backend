/** OSG202 ⭐ CS.4 — I/O nhiều kết nối: epoll LT/ET, backlog, C10K · số lần epoll báo và byte bị bỏ lại (mô phỏng) · backpressure: đỉnh bộ đệm. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const KICH = [['LT', 10, 'once'], ['LT', 64, 'once'], ['ET', 10, 'once'], ['ET', 10, 'until EAGAIN'], ['ET', 64, 'once']];
const epoll = (kieu, buf, cach) => { let con = 30, bao = 0; do { bao++; do { con -= Math.min(buf, con); } while (cach !== 'once' && con > 0); } while (kieu === 'LT' && con > 0); return [bao, con]; };
export default modun('osg202-cs4-on', '14.4 Practice: epoll modes, backpressure, many connections', [
  tn({
    ten: ['Ten thousand connections, few threads', 'Mười nghìn kết nối, vài luồng'], kho: 'MEDIUM', phut: 12,
    mo: ['Choose the explanation that matches what the kernel does.', 'Chọn lời giải thích khớp với việc kernel làm.'],
    cau: [
      ['Why can one thread with epoll watch 10,000 connections that are mostly silent?', 'Vì sao một luồng dùng epoll canh được 10.000 kết nối phần lớn im lặng?',
        [['epoll_wait returns only the sockets that are ready', 'epoll_wait chỉ trả về những socket đã sẵn sàng'], ['epoll starts a hidden thread for each socket', 'epoll mở ngầm mỗi socket một luồng'], ['epoll reads all sockets in turn, but very quickly, in the kernel', 'epoll đọc lần lượt mọi socket, nhưng rất nhanh, ngay trong kernel'], ['epoll closes silent connections after a second', 'epoll đóng các kết nối im lặng sau một giây']],
        ['The kernel keeps the list of ready sockets up to date when packets arrive. Silent connections cost a little memory but no time.', 'Kernel cập nhật danh sách socket sẵn sàng khi gói tin tới. Kết nối im lặng chỉ tốn ít bộ nhớ, không tốn thời gian.']],
      ['A server uses edge-triggered epoll and reads "until EAGAIN", but the socket is blocking. What happens?', 'Máy chủ dùng epoll kiểu edge-triggered và đọc "tới khi gặp EAGAIN", nhưng socket ở chế độ blocking. Chuyện gì xảy ra?',
        [['The last read sleeps, and all other clients wait', 'Lần đọc cuối ngủ luôn, mọi client khác phải chờ'], ['The last read returns 0, the loop ends and the socket is closed', 'Lần đọc cuối trả 0, vòng lặp kết thúc và socket bị đóng'], ['epoll_wait returns an error at once', 'epoll_wait báo lỗi ngay'], ['The data is read twice', 'Dữ liệu bị đọc hai lần']],
        ['EAGAIN exists only for non-blocking sockets. On a blocking one an empty buffer means "sleep until something comes", and there is only this one thread.', 'EAGAIN chỉ có ở socket non-blocking. Với socket blocking, bộ đệm rỗng nghĩa là "ngủ tới khi có gì tới", mà cả máy chủ chỉ có luồng này.']],
      [`A Node service streams a 2 GB file to a slow phone with ${c('res.write(chunk)')} in a loop. The memory grows to 2 GB. What is ignored?`, `Dịch vụ Node gửi tệp 2 GB tới một điện thoại chậm bằng ${c('res.write(chunk)')} trong vòng lặp. Bộ nhớ tăng tới 2 GB. Điều gì bị bỏ qua?`,
        [['write() returned false: wait for "drain"', 'write() đã trả false: phải chờ "drain"'], ['The file must be compressed first', 'Phải nén tệp trước'], ['The chunks must be sent in parallel', 'Phải gửi các khối song song'], ['The garbage collector must be called by hand', 'Phải gọi bộ dọn rác bằng tay']],
        ['false means "my buffer is full enough". pipeline() from node:stream does the waiting for you and also closes both sides after an error.', 'false nghĩa là "bộ đệm của tôi đủ đầy rồi". pipeline() trong node:stream chờ giúp bạn, và còn đóng cả hai phía khi có lỗi.']],
      [`${c('ss -ltn')} shows for your port ${c('Recv-Q 129  Send-Q 128')}. Clients report timeouts. What is full?`, `${c('ss -ltn')} hiện ở cổng của bạn ${c('Recv-Q 129  Send-Q 128')}. Client báo quá thời gian chờ. Cái gì đang đầy?`,
        [['The queue of connections waiting for accept()', 'Hàng đợi các kết nối đang chờ accept()'], ['The send buffer of the network card', 'Bộ đệm gửi của card mạng'], ['The table of open files on the side of the client', 'Bảng tệp đang mở ở phía client'], ['The disk that stores the log', 'Đĩa chứa tệp log']],
        ['On a listening socket Recv-Q is the number of finished connections that nobody has accepted and Send-Q the maximum. The application is too slow or its loop is blocked.', 'Với socket đang nghe, Recv-Q là số kết nối đã xong bắt tay mà chưa ai accept, Send-Q là mức tối đa. Ứng dụng quá chậm hoặc vòng lặp của nó bị chặn.']],
    ],
    goi: [['Who does the waiting: a thread, or the kernel for you?', 'Ai đang chờ: một luồng, hay kernel chờ thay bạn?'], ['A return value that nobody reads is often the bug.', 'Giá trị trả về mà không ai đọc thường chính là lỗi.']],
    loi: [['Raising the backlog when the loop is blocked: the queue only gets longer.', 'Nâng backlog trong khi vòng lặp bị chặn: hàng đợi chỉ dài thêm.'], ['Mixing edge-triggered mode and blocking sockets.', 'Trộn chế độ edge-triggered với socket blocking.']], kn: ['epoll', 'EAGAIN', 'backpressure', 'accept queue'],
  }),
  bang({
    ten: ['Level or edge: how often does epoll wake you?', 'Mức hay sườn: epoll đánh thức bạn mấy lần?'], kho: 'MEDIUM', phut: 12,
    mo: ['30 bytes arrive at once on a non-blocking socket, and nothing more comes. LT (level-triggered) reports as long as there is something to read, ET (edge-triggered) only when something new arrives. "once" = one read per wake-up.', '30 byte tới cùng lúc trên một socket non-blocking, sau đó không có gì thêm. LT (level-triggered) báo chừng nào còn thứ để đọc, ET (edge-triggered) chỉ báo khi có thứ mới tới. "once" = mỗi lần thức dậy đọc một lần.'],
    hoi: ['How many times does epoll_wait report the socket, and how many bytes stay unread?', 'epoll_wait báo socket này mấy lần, và còn bao nhiêu byte không được đọc?'], cot: [['k', 'mode'], ['b', 'buffer (bytes)'], ['r', 'read'], ['n', 'reports'], ['l', 'bytes left']],
    hang: KICH.map(([k, b, r]) => ({ k, b, r, n: epoll(k, b, r)[0], l: epoll(k, b, r)[1] })), dien: ['n', 'l'],
    giai: ['Line three is the classic bug: 20 bytes lie in the socket and nobody will ever be told. The last line works by luck, until a message is longer than the buffer. With ET always read until EAGAIN.', 'Dòng ba là lỗi kinh điển: 20 byte nằm trong socket mà không ai được báo nữa. Dòng cuối chạy được nhờ may, tới khi có tin dài hơn bộ đệm. Dùng ET thì luôn đọc tới khi gặp EAGAIN.'],
    goi: [['Play it through: report, read, look what is left, report again?', 'Diễn lại từng bước: báo, đọc, xem còn gì, có báo lại không?'], ['For ET only the arrival counts.', 'Với ET chỉ có lúc dữ liệu tới mới tính.']],
    loi: [['Expecting ET to remind you.', 'Mong ET nhắc lại.'], ['Counting the reads instead of the reports.', 'Đếm số lần đọc thay vì số lần báo.']], kn: ['level-triggered', 'edge-triggered'],
  }),
  ham({
    ten: ['Backpressure: how high does the buffer climb?', 'Backpressure: bộ đệm dâng cao tới đâu?'], kho: 'HARD', phut: 30,
    mo: [`<p>A stream works in ticks. In each tick, first the producer writes the next chunk into the buffer, unless it is paused or finished; then the slow client takes up to ${c('drain')} KB out of the buffer. After a write that leaves the buffer at ${c('highWater')} or more, a producer that <b>listens</b> to the return value pauses; it goes on in the tick after the buffer has become empty. A producer that does not listen never pauses.</p><p>Write ${c('stream(chunks, drain, highWater, listens)')} and return ${c('{ peak, ticks }')}: the highest level of the buffer (directly after a write) and the number of ticks until everything has been sent. ${c('drain')} is greater than 0.</p>`,
      `<p>Luồng dữ liệu chạy theo từng nhịp. Mỗi nhịp, trước hết bên phát ghi khối kế tiếp vào bộ đệm, trừ khi đang tạm dừng hoặc đã hết; sau đó client chậm lấy tối đa ${c('drain')} KB ra khỏi bộ đệm. Sau một lần ghi làm bộ đệm đạt ${c('highWater')} trở lên, bên phát nào <b>nghe</b> giá trị trả về thì tạm dừng; nó chạy tiếp ở nhịp sau khi bộ đệm đã rỗng. Bên phát không nghe thì không bao giờ dừng.</p><p>Viết ${c('stream(chunks, drain, highWater, listens)')}, trả ${c('{ peak, ticks }')}: mức cao nhất của bộ đệm (ngay sau một lần ghi) và số nhịp tới khi gửi hết. ${c('drain')} lớn hơn 0.</p>`],
    dau: `function stream(chunks, drain, highWater, listens) {
  // TODO: writes everything at once, like a loop around res.write()
  const all = chunks.reduce((a, b) => a + b, 0);
  return { peak: all, ticks: Math.ceil(all / drain) };
}
`,
    giai: `function stream(chunks, drain, highWater, listens) {
  let buffer = 0, peak = 0, ticks = 0, next = 0;
  let paused = false;
  while (next < chunks.length || buffer > 0) {
    ticks += 1;
    if (next < chunks.length && !paused) {
      buffer += chunks[next++];
      peak = Math.max(peak, buffer);
      if (listens && buffer >= highWater) paused = true;    // write() returned false
    }
    buffer = Math.max(0, buffer - drain);
    if (buffer === 0) paused = false;                       // the 'drain' event
  }
  return { peak, ticks };
}
`,
    ca: [['stream([64, 64, 64, 64], 16, 64, true)', ['The producer listens', 'Bên phát có nghe']], ['stream([64, 64, 64, 64], 16, 64, false)', ['The producer does not listen', 'Bên phát không nghe']], ['stream([10, 10, 10], 20, 64, true)', ['A fast client', 'Client nhanh']], ['stream([30, 30, 30, 30], 20, 40, true)'], ['stream([], 5, 10, true)'], ['stream([40, 5], 7, 40, true)'], ['stream([39, 5], 7, 40, true)']], an: 4,
    sai: [['chạy tiếp khi mới xuống dưới mức', 'if (buffer === 0) paused = false;', 'if (buffer < highWater) paused = false;'], ['dừng khi vượt chứ không phải khi đạt', 'buffer >= highWater', 'buffer > highWater'], ['không bao giờ dừng', 'listens && buffer >= highWater', 'false'], ['đo đỉnh sau khi đã rút', '      peak = Math.max(peak, buffer);\n', '']],
    dung: [['đệ quy theo nhịp', null, `function stream(chunks, drain, highWater, listens) {
  const queue = chunks.slice();
  let level = 0, wait = false, peak = 0, ticks = 0;
  const tick = () => {
    if (queue.length === 0 && level === 0) return { ticks, peak };
    ticks++;
    if (!wait && queue.length) {
      level += queue.shift();
      if (level > peak) peak = level;
      wait = listens && !(level < highWater);
    }
    level = level > drain ? level - drain : 0;
    if (!level) wait = false;
    return tick();
  };
  return tick();
}`]],
    goi: [['Three variables describe the state: the level, the next chunk, paused or not.', 'Ba biến mô tả trạng thái: mức bộ đệm, khối kế tiếp, có đang dừng không.'], ['Keep the order inside a tick: write, compare, drain, look for 0.', 'Giữ thứ tự trong một nhịp: ghi, so sánh, rút, xem đã về 0 chưa.']],
    loi: [['Thinking that highWater is a hard limit: the chunk that crosses it is still accepted.', 'Tưởng highWater là giới hạn cứng: khối làm vượt mức vẫn được nhận.'], ['Forgetting that a thousand slow clients each have such a buffer.', 'Quên rằng một nghìn client chậm thì mỗi người có một bộ đệm như vậy.']],
    gt: ['Compare the first two cases: the transfer takes 16 ticks both times, because the client sets the speed. Without backpressure the buffer climbs much higher and the user gains nothing.', 'So hai ca đầu: cả hai lần đều mất 16 nhịp, vì tốc độ do client quyết định. Không có backpressure thì bộ đệm dâng cao hơn nhiều mà người dùng không được lợi gì.'], kn: ['backpressure', 'highWaterMark', 'drain'],
  }),
]);
