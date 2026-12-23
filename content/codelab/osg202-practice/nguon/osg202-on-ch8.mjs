/** OSG202 · 8.C — ôn Chương 8: gửi lại và idempotency, false sharing, mua thêm nhân · đếm liên kết/đường kính topology (BFS) · máy chủ tính tiền không thu hai lần. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
function topo(kind) {
  const E = new Set(); const them = (a, b) => { if (a !== b) E.add([Math.min(a, b), Math.max(a, b)].join('-')); };
  for (let i = 0; i < 16; i++) {
    const x = i % 4, y = Math.floor(i / 4);
    if (kind === 'ring') them(i, (i + 1) % 16);
    if (kind === 'grid') { if (x < 3) them(i, i + 1); if (y < 3) them(i, i + 4); }
    if (kind === 'torus') { them(i, y * 4 + ((x + 1) % 4)); them(i, ((y + 1) % 4) * 4 + x); }
    if (kind === 'hypercube') for (let b = 1; b < 16; b *= 2) them(i, i ^ b);
  }
  const ke = Array.from({ length: 16 }, () => []); for (const e of E) { const [a, b] = e.split('-').map(Number); ke[a].push(b); ke[b].push(a); }
  let dk = 0; for (let s = 0; s < 16; s++) { const d = Array(16).fill(-1); d[s] = 0; const h = [s]; while (h.length) { const u = h.shift(); for (const v of ke[u]) if (d[v] < 0) { d[v] = d[u] + 1; h.push(v); } } dk = Math.max(dk, ...d); }
  return { links: E.size, dia: dk };
}
export default modun('osg202-on-ch8', '8.4 Practice: cores, topologies and lost replies', [
  tn({
    ten: ['Buy more cores? Four measurements to interpret', 'Mua thêm nhân? Bốn phép đo cần đọc'], kho: 'MEDIUM', phut: 10,
    mo: ['You are responsible for a payment service on a 16-core machine.', 'Bạn phụ trách dịch vụ thanh toán trên máy 16 nhân.'],
    cau: [
      ['20% of each job is strictly serial. The manager wants to buy a 1,000-core machine. What is the best possible speed-up?', '20% mỗi việc là tuần tự hoàn toàn. Sếp muốn mua máy 1.000 nhân. Tăng tốc tối đa là bao nhiêu?',
        [['5 times', '5 lần'], ['20 times', '20 lần'], ['800 times', '800 lần'], ['1,000 times', '1.000 lần']], ['Amdahl: 1 ÷ 0.2 = 5, however many cores there are. Making the serial part shorter is worth more than hardware.', 'Amdahl: 1 ÷ 0,2 = 5, bao nhiêu nhân cũng vậy. Rút ngắn phần tuần tự đáng giá hơn mua phần cứng.']],
      ['Two threads increment two different counters. Side by side in memory they are 8 times slower than 128 bytes apart. What is the cause?', 'Hai luồng tăng hai bộ đếm khác nhau. Đặt cạnh nhau trong bộ nhớ thì chậm gấp 8 lần so với cách 128 byte. Nguyên nhân là gì?',
        [['Both counters share one cache line, which moves between the cores', 'Hai bộ đếm nằm chung một dòng cache, dòng đó chạy qua lại giữa hai nhân'], ['The compiler puts a hidden lock around variables that are neighbours in memory', 'Trình biên dịch đặt khoá ngầm quanh các biến nằm cạnh nhau trong bộ nhớ'], ['The page of the counters is written to disk', 'Trang chứa bộ đếm bị ghi ra đĩa'], ['Two threads may not write to one page', 'Hai luồng không được ghi vào cùng một trang']], ['False sharing gives correct results and bad speed, so no test fails. Padding or per-thread counters repair it.', 'False sharing cho kết quả đúng nhưng chậm, nên không test nào đỏ. Đệm thêm khoảng trống hoặc dùng bộ đếm riêng từng luồng là xong.']],
      ['The payment server charges the card and crashes before it can answer. The client retries. What prevents a second charge?', 'Máy chủ thu tiền rồi sập trước khi kịp trả lời. Client gửi lại. Thứ gì ngăn thu tiền lần hai?',
        [['A key sent with both attempts, stored together with the charge', 'Một khoá gửi kèm cả hai lần, được lưu cùng khoản thu'], ['A longer timeout in the client, so that it never has to send twice', 'Thời gian chờ dài hơn ở client, để không bao giờ phải gửi hai lần'], ['A faster network between the two', 'Mạng nhanh hơn giữa hai bên'], ['A second server that answers instead', 'Một máy chủ thứ hai trả lời thay']], ['The client cannot know whether the work was done. The key lets the server recognise the repeated wish and answer with the first result.', 'Client không thể biết việc đã làm chưa. Khoá giúp máy chủ nhận ra mong muốn lặp lại và trả đúng kết quả lần đầu.']],
      [`A container has ${c('--cpus=0.5')}. A job that needs 200 ms of CPU runs alone in it. What do you observe?`, `Container có ${c('--cpus=0.5')}. Một việc cần 200 ms CPU chạy một mình trong đó. Bạn thấy gì?`,
        [['It runs at full speed in bursts and pauses, for about 350 to 400 ms', 'Nó chạy hết tốc lực từng đợt rồi dừng, khoảng 350 tới 400 ms'], ['It runs evenly at half the clock speed for 200 ms', 'Nó chạy đều ở nửa xung nhịp trong 200 ms'], ['It runs on half of the cores for 200 ms', 'Nó chạy trên một nửa số nhân trong 200 ms'], ['It is killed after 100 ms', 'Nó bị giết sau 100 ms']], ['The quota is 50 ms of CPU in each period of 100 ms. When it is used up, the task waits for the next period.', 'Hạn mức là 50 ms CPU trong mỗi chu kỳ 100 ms. Dùng hết thì phải chờ chu kỳ sau.']],
    ],
    goi: [['In the limit the parallel part takes no time at all; what is left?', 'Tới giới hạn thì phần song song mất 0 giây; còn lại gì?'], ['Ask in which unit the hardware moves memory.', 'Hỏi phần cứng chuyển bộ nhớ theo đơn vị nào.']],
    loi: [['Dividing the whole job by the number of cores.', 'Chia cả công việc cho số nhân.'], ['Retrying a payment without a key.', 'Gửi lại lệnh thanh toán mà không có khoá.']], kn: ["Amdahl's law", 'false sharing', 'idempotency', 'CPU quota'],
  }),
  bang({
    ten: ['Four networks for 16 nodes: links and diameter', 'Bốn mạng cho 16 nút: số liên kết và đường kính'], kho: 'MEDIUM', phut: 15,
    mo: ['Sixteen nodes are joined as a ring, a 4 × 4 grid, a 4 × 4 torus (grid with wrap-around in both directions) and a 4-dimensional hypercube. The diameter is the largest number of hops between two nodes.', 'Mười sáu nút nối thành vòng, lưới 4 × 4, torus 4 × 4 (lưới có nối vòng cả hai chiều) và hypercube 4 chiều. Đường kính là số chặng lớn nhất giữa hai nút.'],
    hoi: ['Count the links and find the diameter.', 'Đếm số liên kết và tìm đường kính.'], cot: [['k', 'topology'], ['links', 'links'], ['dia', 'diameter']],
    hang: ['ring', 'grid', 'torus', 'hypercube'].map((k) => ({ k, ...topo(k) })), dien: ['links', 'dia'],
    giai: ['Ring: 16 links, half way round is 8. Grid: 2 × 4 × 3 = 24 links, corner to corner 3 + 3 = 6. Torus: every node has 4 links, 16 × 4 ÷ 2 = 32, at most 2 + 2 = 4 hops. The 4-cube has exactly the same numbers; for larger machines the hypercube wins on diameter and pays with more links per node.', 'Vòng: 16 liên kết, xa nhất là nửa vòng 8. Lưới: 2 × 4 × 3 = 24 liên kết, góc tới góc 3 + 3 = 6. Torus: mỗi nút 4 liên kết, 16 × 4 ÷ 2 = 32, xa nhất 2 + 2 = 4 chặng. Hypercube 4 chiều cho đúng các số đó; máy lớn hơn thì hypercube thắng về đường kính và trả giá bằng nhiều liên kết hơn mỗi nút.'],
    goi: [['Links = sum of the links of all nodes ÷ 2.', 'Số liên kết = tổng liên kết của mọi nút ÷ 2.'], ['In a hypercube two nodes are neighbours when their binary numbers differ in one bit.', 'Trong hypercube, hai nút kề nhau khi số nhị phân khác nhau đúng một bit.']],
    loi: [['Giving the border nodes of the grid four links.', 'Cho nút ở rìa lưới bốn liên kết.'], ['Counting each link twice.', 'Đếm mỗi liên kết hai lần.']], kn: ['topology', 'diameter', 'hypercube'],
  }),
  ham({
    ten: ['A server that never charges twice', 'Máy chủ không bao giờ thu tiền hai lần'], kho: 'MEDIUM', phut: 20,
    mo: [`<p>Write ${c('serve(calls)')}. Each call is ${c('{ key, name, amount }')}; retries repeat the same ${c('key')}. Return ${c('{ replies, balance }')}. A new key charges the amount and answers ${c('"charged <amount>"')}. A repeated key charges nothing and answers exactly what was answered the first time. The same key with another name or amount is a mistake of the client: ${c('"error: key reused"')}. ${c('balance')} holds the total per name.</p>`,
      `<p>Viết ${c('serve(calls)')}. Mỗi lời gọi là ${c('{ key, name, amount }')}; gửi lại thì lặp đúng ${c('key')}. Trả ${c('{ replies, balance }')}. Khoá mới thì thu tiền và trả lời ${c('"charged <amount>"')}. Khoá lặp lại thì không thu gì và trả đúng câu đã trả lần đầu. Cùng khoá mà khác tên hoặc số tiền là lỗi của client: ${c('"error: key reused"')}. ${c('balance')} giữ tổng theo từng tên.</p>`],
    dau: `function serve(calls) {
  const balance = {};
  const replies = calls.map(({ name, amount }) => {
    balance[name] = (balance[name] || 0) + amount;   // TODO: a retry charges again
    return 'charged ' + amount;
  });
  return { replies, balance };
}
`,
    giai: `function serve(calls) {
  const balance = {};
  const seen = new Map();
  const replies = calls.map(({ key, name, amount }) => {
    const old = seen.get(key);
    if (old) return old.name === name && old.amount === amount ? old.reply : 'error: key reused';
    balance[name] = (balance[name] || 0) + amount;
    const reply = 'charged ' + amount;
    seen.set(key, { name, amount, reply });   // stored together with the effect
    return reply;
  });
  return { replies, balance };
}
`,
    ca: [["serve([{ key: 'k1', name: 'ann', amount: 100 }, { key: 'k1', name: 'ann', amount: 100 }, { key: 'k2', name: 'ann', amount: 100 }])", ['A retry, then a second purchase', 'Một lần gửi lại, rồi một lần mua thứ hai']], ["serve([{ key: 'k1', name: 'ann', amount: 100 }, { key: 'k1', name: 'ann', amount: 50 }, { key: 'k1', name: 'ann', amount: 100 }])", ['Same key, other amount', 'Cùng khoá, khác số tiền']], ["serve([{ key: 'a', name: 'bo', amount: 5 }, { key: 'a', name: 'cy', amount: 5 }])"], ['serve([])']], an: 2,
    sai: [['nhận diện theo số tiền', 'seen.get(key)', 'seen.get(name + amount)'], ['không kiểm nội dung', "old.name === name && old.amount === amount ? old.reply : 'error: key reused'", 'old.reply'], ['chỉ so số tiền', 'old.name === name && ', '']],
    dung: [['hai object thường', null, `function serve(calls) {
  const balance = {}, asked = {}, answered = {}, replies = [];
  for (const c of calls) {
    const what = JSON.stringify([c.name, c.amount]);
    if (asked[c.key] === undefined) {
      asked[c.key] = what;
      balance[c.name] = (balance[c.name] ?? 0) + c.amount;
      answered[c.key] = \`charged \${c.amount}\`;
      replies.push(answered[c.key]);
    } else replies.push(asked[c.key] === what ? answered[c.key] : 'error: key reused');
  }
  return { replies, balance };
}`]],
    goi: [['Remember for each key what was asked and what was answered.', 'Với mỗi khoá, nhớ đã hỏi gì và đã trả lời gì.'], ['Two purchases of the same amount have different keys; that is how they are told apart.', 'Hai lần mua cùng số tiền có hai khoá khác nhau; nhờ vậy mới phân biệt được.']],
    loi: [['Recognising a repeat by name and amount: Ann may buy the same thing twice.', 'Nhận ra lần lặp bằng tên và số tiền: Ann có thể mua cùng món hai lần.'], ['Storing the key after the answer was sent: a crash in between loses it.', 'Lưu khoá sau khi đã gửi trả lời: sập ở giữa là mất.']],
    gt: ['With at-least-once delivery the network may repeat a request; the key turns the operation into an idempotent one. In a real system charge and key are written in one database transaction.', 'Mạng kiểu gửi ít nhất một lần có thể lặp request; khoá biến thao tác thành idempotent. Ở hệ thống thật, khoản thu và khoá được ghi trong cùng một transaction.'], kn: ['RPC retry', 'idempotency key'],
  }),
]);
