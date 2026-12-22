/** OSG202 · 8.B — đa máy tính & hệ phân tán: RPC, DSM, cân bằng tải, middleware · so khớp tuple Linda · tính lưu lượng qua mạng. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const khop = (tpl, t) => tpl.length === t.length && tpl.every((x, i) => (typeof x === 'string' && x.startsWith('?') ? typeof t[i] === (x === '?int' ? 'number' : 'string') : x === t[i]));
const TUP = [['order', 7, 'lab_1'], ['order', 7], ['order', 'seven', 'lab_1'], ['paid', 7, 'lab_1']];
const TPL = ['order', '?int', '?string'];
const chu = (t) => '(' + t.map((x) => (typeof x === 'string' && !x.startsWith('?') ? `"${x}"` : x)).join(', ') + ')';
export default modun('osg202-slide-osg8-2', '8.3 Multicomputers and distributed systems: RPC, DSM, middleware', [
  tn({
    ten: ['No shared memory any more: what goes wrong, and why?', 'Không còn bộ nhớ chung: điều gì hỏng, và vì sao?'], kho: 'EASY', phut: 10,
    mo: ['The parts of a shop system run on several machines and talk over the network.', 'Các phần của một hệ thống bán hàng chạy trên nhiều máy và nói chuyện qua mạng.'],
    cau: [
      ['A colleague passes a pointer as a parameter of a remote procedure call. What does the server receive?', 'Đồng nghiệp truyền con trỏ làm tham số của một lời gọi thủ tục từ xa. Máy chủ nhận được gì?',
        [['An address that means nothing in its own memory', 'Một địa chỉ vô nghĩa trong bộ nhớ của chính nó'], ['The data, because the stub follows every pointer', 'Dữ liệu, vì stub lần theo mọi con trỏ'], ['Nothing, because the compiler removes pointers', 'Không gì cả, vì trình biên dịch bỏ con trỏ'], ['The data, but only when both machines run the same version of Linux', 'Dữ liệu, nhưng chỉ khi cả hai máy chạy cùng phiên bản Linux']],
        ['RPC hides the syntax of the network, not the separate address spaces. Send the data itself.', 'RPC che đi cú pháp của mạng, không che được việc hai không gian địa chỉ tách rời. Hãy gửi chính dữ liệu.']],
      ['With distributed shared memory two machines use variables A and B that never belong together. The program is still slow, and the network is busy. Why?', 'Với bộ nhớ chia sẻ phân tán, hai máy dùng hai biến A và B chẳng liên quan gì nhau. Chương trình vẫn chậm và mạng vẫn bận. Vì sao?',
        [['A and B lie on the same page, which travels back and forth', 'A và B nằm trên cùng một trang, trang đó chạy qua chạy lại'], ['Each write of a variable is sent to all machines of the company at once', 'Mỗi lần ghi biến được gửi ngay tới mọi máy trong công ty'], ['The two machines have different clocks', 'Hai máy có đồng hồ khác nhau'], ['Variables are always stored on the server', 'Biến luôn được lưu trên máy chủ']],
        ['False sharing: the unit of transfer is the page, not the variable. Put the two on different pages.', 'False sharing: đơn vị chuyển là trang, không phải biến. Hãy đặt hai biến ở hai trang khác nhau.']],
      ['All nodes are heavily loaded. Which balancing scheme adds the least extra traffic?', 'Mọi nút đều quá tải. Cách cân bằng nào thêm ít lưu lượng thừa nhất?',
        [['Receiver-initiated: a node asks for work only when it is idle', 'Bên nhận khởi xướng: nút chỉ xin việc khi rảnh'], ['Sender-initiated: each busy node asks others to take work', 'Bên gửi khởi xướng: nút bận đi hỏi nút khác nhận việc'], ['Both together, twice per second', 'Cả hai cùng lúc, mỗi giây hai lần'], ['Moving every process once per minute', 'Mỗi phút dời mọi tiến trình một lần']],
        ['When everybody is busy, senders ask in vain and make it worse. Idle nodes ask rarely, because there are hardly any.', 'Khi ai cũng bận, bên gửi hỏi vô ích và làm tình hình tệ thêm. Nút rảnh thì ít hỏi, vì hầu như không có nút nào rảnh.']],
      ['You edit a file on a network drive with the upload/download model. A colleague opens it before you close. What does she see?', 'Bạn sửa tệp trên ổ mạng theo mô hình tải xuống/tải lên. Đồng nghiệp mở nó trước khi bạn đóng. Cô ấy thấy gì?',
        [['The old version', 'Bản cũ'], ['Your changes up to the last key', 'Thay đổi của bạn tới phím gõ cuối cùng'], ['An empty file', 'Tệp rỗng'], ['Both versions mixed', 'Hai bản trộn lẫn']],
        ['Your copy goes back only when you close it. In the remote access model each read and write would reach the server.', 'Bản của bạn chỉ được gửi lại khi đóng. Ở mô hình truy cập từ xa thì mỗi lần đọc, ghi đều tới máy chủ.']],
      ['The warehouse, the mail service and the statistics all need "order paid", and more services will come. Which style of middleware fits?', 'Kho, dịch vụ mail và thống kê đều cần "đơn đã trả tiền", và sẽ còn thêm dịch vụ. Kiểu middleware nào hợp?',
        [['Publish/subscribe: the shop does not need to know the readers', 'Publish/subscribe: cửa hàng không cần biết ai đọc'], ['RPC from the shop to each service in turn, waiting for every answer', 'RPC từ cửa hàng tới từng dịch vụ, chờ từng câu trả lời'], ['A shared file that all services lock', 'Một tệp chung mà mọi dịch vụ cùng khoá'], ['Distributed shared memory for the order table', 'Bộ nhớ chia sẻ phân tán cho bảng đơn hàng']],
        ['The producer publishes once under a subject. New consumers subscribe; the shop is not changed.', 'Bên phát chỉ phát một lần theo chủ đề. Bên nhận mới tự đăng ký; cửa hàng không phải sửa.']],
    ],
    goi: [['Ask which unit is moved: a variable, a page, a file, a message.', 'Hỏi đơn vị được chuyển là gì: biến, trang, tệp hay tin nhắn.'], ['Look at who starts the conversation.', 'Nhìn xem ai bắt đầu cuộc trò chuyện.']],
    loi: [['Treating a remote call like a local one: it can fail halfway and takes thousands of times longer.', 'Coi lời gọi từ xa như lời gọi tại chỗ: nó có thể hỏng giữa chừng và lâu hơn hàng nghìn lần.'], ['Thinking that DSM removes the network. It hides it.', 'Tưởng DSM bỏ được mạng. Nó chỉ giấu mạng đi.']], kn: ['RPC', 'DSM', 'load balancing', 'publish/subscribe'],
  }),
  bang({
    ten: ['Which tuple does the template take?', 'Mẫu này lấy được tuple nào?'], kho: 'EASY', phut: 6,
    mo: [`In Linda a process asks the tuple space with a template. It matches when the number of fields is equal, the types agree, and every constant equals its field. The template is ${c(chu(TPL))}: a constant, any integer, any string.`, `Trong Linda, tiến trình hỏi không gian tuple bằng một mẫu. Khớp khi số trường bằng nhau, kiểu trùng nhau, và mọi hằng bằng đúng trường của nó. Mẫu là ${c(chu(TPL))}: một hằng, một số nguyên bất kỳ, một chuỗi bất kỳ.`],
    hoi: ['Does the template match?', 'Mẫu có khớp không?'], cot: [['t', 'tuple'], ['k', 'match?', ['yes', 'no']]],
    hang: TUP.map((t) => ({ t: chu(t), k: khop(TPL, t) ? 'yes' : 'no' })), dien: ['k'],
    giai: ['Only the first tuple passes all three tests. The second has two fields, the third a string where an integer is wanted, the fourth another constant.', 'Chỉ tuple đầu qua cả ba phép thử. Tuple hai có hai trường, tuple ba có chuỗi ở chỗ cần số nguyên, tuple bốn khác hằng.'],
    goi: [['Count the fields first.', 'Đếm số trường trước.'], ['"seven" is a string, 7 is an integer.', '"seven" là chuỗi, 7 là số nguyên.']],
    loi: [['Ignoring the type because the meaning is the same.', 'Bỏ qua kiểu vì ý nghĩa giống nhau.'], ['Treating the constant as a name of the tuple instead of as its first field.', 'Coi hằng là tên của tuple thay vì là trường đầu tiên.']], kn: ['Linda', 'tuple space'],
  }),
  ham({
    ten: ['How much traffic crosses the network? Compare two placements', 'Bao nhiêu lưu lượng đi qua mạng? So hai cách đặt tiến trình'], kho: 'MEDIUM', phut: 20,
    mo: [`<p>The processes are the vertices of a graph, an edge ${c('[p, q, w]')} says that they exchange ${c('w')} units per second. Only traffic between different nodes uses the network. Write ${c('better(edges, first, second)')}; a placement is an object ${c('{ process: node }')}. Return ${c('{ first, second, choose }')}: the network traffic of both placements and ${c('"first"')}, ${c('"second"')} or ${c('"equal"')}, the one with less traffic.</p>`,
      `<p>Tiến trình là đỉnh của đồ thị, cạnh ${c('[p, q, w]')} nói rằng chúng trao đổi ${c('w')} đơn vị mỗi giây. Chỉ lưu lượng giữa hai nút khác nhau mới dùng mạng. Viết ${c('better(edges, first, second)')}; mỗi cách đặt là object ${c('{ tiến trình: nút }')}. Trả ${c('{ first, second, choose }')}: lưu lượng mạng của hai cách và ${c('"first"')}, ${c('"second"')} hoặc ${c('"equal"')}, cách nào ít hơn.</p>`],
    dau: `function better(edges, first, second) {
  // TODO: this counts all traffic, also inside one node
  const all = edges.reduce((sum, [p, q, w]) => sum + w, 0);
  return { first: all, second: all, choose: 'equal' };
}
`,
    giai: `function better(edges, first, second) {
  const cut = (place) => edges.reduce((sum, [p, q, w]) => sum + (place[p] === place[q] ? 0 : w), 0);
  const a = cut(first);
  const b = cut(second);
  return { first: a, second: b, choose: a < b ? 'first' : b < a ? 'second' : 'equal' };
}
`,
    ca: [["better([['A', 'B', 3], ['B', 'C', 5], ['A', 'C', 2]], { A: 1, B: 1, C: 2 }, { A: 1, B: 2, C: 2 })"], ["better([['A', 'B', 4]], { A: 1, B: 1 }, { A: 7, B: 7 })", ['Both on one node: no network traffic', 'Cùng một nút: không có lưu lượng mạng']], ["better([['A', 'B', 1], ['C', 'D', 9], ['B', 'C', 2]], { A: 0, B: 1, C: 1, D: 2 }, { A: 0, B: 0, C: 1, D: 1 })", ['A node with number 0, three nodes against two', 'Nút số 0, ba nút so với hai nút']], ['better([], {}, {})']], an: 2,
    sai: [['đếm cạnh bên trong nút', 'place[p] === place[q] ? 0 : w', 'place[p] === place[q] ? w : 0'], ['đếm số cạnh thay vì trọng số', '? 0 : w)', '? 0 : 1)'], ['bằng nhau thì chọn đầu', "b < a ? 'second' : 'equal'", "b < a ? 'second' : 'first'"]],
    dung: [['lọc rồi cộng', null, `function better(edges, first, second) {
  const f = edges.filter(([p, q]) => first[p] !== first[q]).reduce((s, e) => s + e[2], 0);
  const g = edges.filter(([p, q]) => second[p] !== second[q]).reduce((s, e) => s + e[2], 0);
  let choose = 'equal';
  if (f < g) choose = 'first';
  if (g < f) choose = 'second';
  return { first: f, second: g, choose };
}`]],
    goi: [['Write one helper that computes the cut of a placement and call it twice.', 'Viết một hàm phụ tính phần cắt của một cách đặt rồi gọi hai lần.'], ['An edge counts only when its two ends live on different nodes.', 'Cạnh chỉ được tính khi hai đầu nằm ở hai nút khác nhau.']],
    loi: [['Counting edges instead of adding their weights.', 'Đếm số cạnh thay vì cộng trọng số.'], ['Putting everything on one node: no traffic, but one machine does all the work. Real placement also limits the load per node.', 'Dồn hết vào một nút: không có lưu lượng, nhưng một máy làm mọi việc. Cách đặt thật còn giới hạn tải mỗi nút.']],
    gt: ['The sum over the cut edges is what the graph-theoretic algorithm of the chapter minimises. It needs to know the traffic in advance, which is its weak point.', 'Tổng trên các cạnh bị cắt chính là thứ thuật toán đồ thị trong chương muốn làm nhỏ nhất. Nó cần biết trước lưu lượng, và đó là điểm yếu.'], kn: ['process placement', 'graph cut'],
  }),
]);
