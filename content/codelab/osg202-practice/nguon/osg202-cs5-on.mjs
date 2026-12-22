/** OSG202 ⭐ CS.5 — bộ nhớ trong backend: available, heap trong container, rò hay cache, native · oom_score theo công thức kernel (tính) · RSS cộng dồn và PSS. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const TONG = 10000;
const diem = (mb, adj) => (adj === -1000 ? 0 : Math.trunc((1000 + Math.trunc(((mb + (adj * TONG) / 1000) * 1000) / TONG)) * 2 / 3));
export default modun('osg202-cs5-on', '14.5 Practice: oom_score, shared memory, heap sizes, leaks', [
  tn({
    ten: ['Is the memory really gone?', 'Bộ nhớ có thật sự hết không?'], kho: 'MEDIUM', phut: 12,
    mo: ['Five messages from a team chat. Which answer do you give?', 'Năm tin nhắn trong nhóm chat. Bạn trả lời thế nào?'],
    cau: [
      [`"${c('free -m')} shows free 180 of 8,000 MB, available 5,900. Do we need a larger server?"`, `"${c('free -m')} hiện free 180 trên 8.000 MB, available 5.900. Có phải mua máy lớn hơn không?"`,
        [['No: most of the rest is page cache that can be given back', 'Không: phần lớn còn lại là page cache, trả lại được'], ['Yes: as soon as less than 5% is free, the machine begins to swap', 'Có: hễ phần free xuống dưới 5% là máy bắt đầu swap'], ['Yes: available is only an estimate for tomorrow', 'Có: available chỉ là ước tính cho ngày mai'], ['No: Linux counts the memory of all processes twice', 'Không: Linux đếm bộ nhớ của mọi tiến trình hai lần']],
        ['Linux uses idle memory for files. available says how much new programs can get without swapping, and that is the number to watch.', 'Linux dùng bộ nhớ rảnh để giữ tệp. available cho biết chương trình mới xin được bao nhiêu mà không phải swap, đó mới là số cần xem.']],
      ['"Our JVM in a 1 GiB container throws OutOfMemoryError at a heap of 256 MB, although the container is half empty."', '"JVM trong container 1 GiB ném OutOfMemoryError khi heap mới 256 MB, dù container còn trống một nửa."',
        [['Set -XX:MaxRAMPercentage=75; the default is a quarter', 'Đặt -XX:MaxRAMPercentage=75; mặc định chỉ một phần tư'], ['Give the container 4 GiB; the JVM needs the reserve', 'Cho container 4 GiB; JVM cần phần dự trữ'], ['Set -Xmx1g, so that the heap can fill the whole container', 'Đặt -Xmx1g để heap dùng được trọn cả container'], ['Switch the garbage collector off', 'Tắt bộ dọn rác']],
        ['A quarter of 1 GiB is 256 MB. A heap as large as the container is too much: threads, classes and buffers also need room, and then the kernel kills the process.', 'Một phần tư của 1 GiB là 256 MB. Heap to bằng cả container thì quá tay: luồng, lớp và bộ đệm cũng cần chỗ, và khi đó kernel giết tiến trình.']],
      ['"Heap after each full GC: 40, 70, 95, 99, 100, 100, 100 MB. Do we have a leak?"', '"Heap sau mỗi lần full GC: 40, 70, 95, 99, 100, 100, 100 MB. Có rò bộ nhớ không?"',
        [['No, it levels off: a cache that has filled up', 'Không, nó đi ngang: một cache đã đầy'], ['Yes, it has more than doubled', 'Có, nó đã tăng hơn gấp đôi'], ['Yes, a healthy heap goes back to 0', 'Có, heap khoẻ mạnh phải về 0'], ['It cannot be decided without the source code', 'Không có mã nguồn thì không kết luận được']],
        ['A leak grows with the number of requests and never levels off. Measure after a full GC and long enough to see the bend.', 'Rò thì tăng theo số request và không bao giờ đi ngang. Hãy đo sau full GC và đo đủ lâu để thấy chỗ gập.']],
      ['"The process has VSZ 22 GB on a machine with 8 GB. Is that possible?"', '"Tiến trình có VSZ 22 GB trên máy 8 GB. Có thể như vậy sao?"',
        [['Yes: VSZ counts promised addresses, RSS counts pages in RAM', 'Có: VSZ đếm địa chỉ được hứa, RSS đếm trang nằm trong RAM'], ['No: ps shows the wrong unit', 'Không: ps hiện sai đơn vị'], ['Yes: 8 GB are in the RAM and the other 14 GB are in the swap', 'Có: 8 GB nằm trong RAM còn 14 GB kia nằm ở swap'], ['Only when several processes share the memory', 'Chỉ khi nhiều tiến trình dùng chung bộ nhớ']],
        ['Runtimes reserve large address ranges and touch a small part of them. Without a touch there is no frame.', 'Các runtime giữ trước dải địa chỉ rất lớn rồi chỉ chạm vào một phần nhỏ. Không chạm thì không có khung nào.']],
      ['"The RSS of our Node service grows, but the JavaScript heap stays at 60 MB. Where do we look?"', '"RSS của dịch vụ Node cứ tăng mà heap JavaScript vẫn 60 MB. Tìm ở đâu?"',
        [['Outside the heap: Buffers and native libraries', 'Ngoài heap: Buffer và thư viện native'], ['In the global variables of the modules', 'Ở biến toàn cục của các module'], ['In the closures that the route handlers have created', 'Ở các closure mà hàm xử lý route đã tạo ra'], ['In the size of the source files', 'Ở kích thước các tệp mã nguồn']],
        ['Globals and closures live in the heap and would make it grow. process.memoryUsage() shows external and arrayBuffers separately.', 'Biến toàn cục và closure nằm trong heap nên sẽ làm heap tăng. process.memoryUsage() hiện riêng external và arrayBuffers.']],
    ],
    goi: [['Which number counts promises, which one frames?', 'Số nào đếm lời hứa, số nào đếm khung?'], ['Look at the shape of the curve, not at its height.', 'Nhìn hình dạng đường cong, đừng nhìn độ cao.']],
    loi: [['Watching "free" and buying memory for the page cache.', 'Theo dõi "free" rồi mua thêm RAM cho page cache.'], ['Setting the heap as large as the container.', 'Đặt heap to bằng container.']], kn: ['available', 'MaxRAMPercentage', 'leak vs cache', 'VSZ / RSS', 'native memory'],
  }),
  bang({
    ten: ['Whom does the OOM killer choose?', 'OOM killer chọn ai?'], kho: 'MEDIUM', phut: 15,
    mo: [`The machine has 10,000 MB (RAM + swap). ${c('badness = memory + oom_score_adj × 10,000 ÷ 1,000')} and ${c('oom_score = (1000 + badness × 1000 ÷ 10,000) × 2 ÷ 3')}, cut to a whole number. With ${c('oom_score_adj = −1000')} the score is 0 and the process is never chosen.`, `Máy có 10.000 MB (RAM + swap). ${c('badness = bộ nhớ + oom_score_adj × 10.000 ÷ 1.000')} và ${c('oom_score = (1000 + badness × 1000 ÷ 10.000) × 2 ÷ 3')}, bỏ phần lẻ. Với ${c('oom_score_adj = −1000')} thì điểm là 0 và tiến trình không bao giờ bị chọn.`],
    hoi: ['Compute the score of each process. The highest one is killed first.', 'Tính điểm của từng tiến trình. Điểm cao nhất bị giết trước.'], cot: [['p', 'process'], ['m', 'memory (MB)'], ['a', 'oom_score_adj'], ['s', 'oom_score']],
    hang: [['database', 4000, 0], ['database, protected', 4000, -500], ['batch job', 1000, 0], ['log shipper', 200, 800], ['sshd', 10, -1000]].map(([p, m, a]) => ({ p, m, a, s: diem(m, a) })), dien: ['s'],
    giai: ['Without protection the database (933) goes before the batch job (733), because it is large. With −500 it falls to 600 and the batch job goes first. The log shipper is tiny, but its adjustment of 800 puts it at the top.', 'Không bảo vệ thì cơ sở dữ liệu (933) đi trước việc chạy lô (733) vì nó to. Đặt −500 thì nó còn 600 và việc chạy lô đi trước. Log shipper rất nhỏ nhưng mức chỉnh 800 đưa nó lên đầu.'],
    goi: [['On this machine 1 point of adj is worth 10 MB.', 'Trên máy này, 1 điểm adj đáng giá 10 MB.'], ['Compute the bracket first, then × 2 ÷ 3.', 'Tính trong ngoặc trước, rồi × 2 ÷ 3.']],
    loi: [['Believing that the process that asked for memory last is killed.', 'Tin rằng tiến trình xin bộ nhớ sau cùng sẽ bị giết.'], ['Giving every service −1000: then nobody can be killed and the machine hangs.', 'Đặt −1000 cho mọi dịch vụ: thế thì không giết được ai và máy treo.']], kn: ['oom_score', 'oom_score_adj'],
  }),
  ham({
    ten: ['Four workers, one copy: RSS against PSS', 'Bốn worker, một bản dữ liệu: RSS so với PSS'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>A pre-fork server loads data and forks workers; most pages stay shared. ${c('processes')} is a list of ${c('{ name, own, shared }')}: ${c('own')} is the private memory in MB, ${c('shared')} an object ${c('{ area: MB }')}. Processes that name the same area map the same pages. RSS counts a shared area completely in each process; PSS divides it by the number of processes that map it.</p><p>Write ${c('memory(processes)')} and return ${c('{ rss, pss, sumRss, sumPss }')}: two objects by name and the two sums. The test data divide without remainder.</p>`,
      `<p>Máy chủ kiểu pre-fork nạp dữ liệu rồi fork các worker; phần lớn trang vẫn dùng chung. ${c('processes')} là danh sách ${c('{ name, own, shared }')}: ${c('own')} là bộ nhớ riêng (MB), ${c('shared')} là object ${c('{ vùng: MB }')}. Tiến trình nào ghi cùng tên vùng thì ánh xạ cùng các trang. RSS tính trọn vùng dùng chung cho từng tiến trình; PSS chia vùng đó cho số tiến trình đang ánh xạ.</p><p>Viết ${c('memory(processes)')}, trả ${c('{ rss, pss, sumRss, sumPss }')}: hai object theo tên và hai tổng. Dữ liệu thử chia hết, không có số lẻ.</p>`],
    dau: `function memory(processes) {
  const rss = {};
  for (const p of processes) rss[p.name] = p.own + Object.values(p.shared).reduce((a, b) => a + b, 0);
  const sumRss = Object.values(rss).reduce((a, b) => a + b, 0);
  // TODO: PSS is not the same as RSS
  return { rss, pss: rss, sumRss, sumPss: sumRss };
}
`,
    giai: `function memory(processes) {
  const users = {};                                  // area → how many processes map it
  for (const p of processes) for (const area of Object.keys(p.shared)) users[area] = (users[area] || 0) + 1;
  const rss = {}, pss = {};
  let sumRss = 0, sumPss = 0;
  for (const { name, own, shared } of processes) {
    rss[name] = own;
    pss[name] = own;
    for (const [area, mb] of Object.entries(shared)) {
      rss[name] += mb;
      pss[name] += mb / users[area];
    }
    sumRss += rss[name];
    sumPss += pss[name];
  }
  return { rss, pss, sumRss, sumPss };
}
`,
    ca: [["memory([{ name: 'master', own: 2, shared: { data: 80 } }, { name: 'w1', own: 4, shared: { data: 80 } }, { name: 'w2', own: 4, shared: { data: 80 } }, { name: 'w3', own: 4, shared: { data: 80 } }])", ['One master, three workers', 'Một master, ba worker']], ["memory([{ name: 'a', own: 10, shared: { libc: 2 } }, { name: 'b', own: 5, shared: { libc: 2, icu: 30 } }])", ['Two different areas', 'Hai vùng khác nhau']], ["memory([{ name: 'x', own: 7, shared: {} }])"], ["memory([{ name: 'a', own: 0, shared: { m: 12, n: 6 } }, { name: 'b', own: 1, shared: { m: 12, n: 6 } }, { name: 'c', own: 1, shared: { m: 12 } }])"], ['memory([])']], an: 3,
    sai: [['chia cho tổng số tiến trình', 'mb / users[area]', 'mb / processes.length'], ['chia cả phần riêng', 'pss[name] = own;', 'pss[name] = own / processes.length;'], ['tính vùng chung một lần cho RSS', 'rss[name] += mb;', 'rss[name] += users[area] > 1 ? 0 : mb;']],
    dung: [['đếm lại số người dùng mỗi lần', null, `function memory(processes) {
  const add = (o) => Object.values(o).reduce((s, x) => s + x, 0);
  const share = (area) => processes.filter((p) => area in p.shared).length;
  const rss = Object.fromEntries(processes.map((p) => [p.name, p.own + add(p.shared)]));
  const pss = Object.fromEntries(processes.map((p) => [p.name, Object.keys(p.shared).reduce((s, a) => s + p.shared[a] / share(a), p.own)]));
  return { sumPss: add(pss), sumRss: add(rss), pss, rss };
}`]],
    goi: [['Go through the processes twice: first count the users of each area, then add.', 'Đi qua các tiến trình hai lượt: lượt đầu đếm số người dùng mỗi vùng, lượt sau cộng.'], ['The sum of PSS is what the group really occupies.', 'Tổng PSS là phần nhóm này thật sự chiếm.']],
    loi: [['Adding up RSS in the monitoring and buying memory that is not needed.', 'Cộng RSS trong hệ thống giám sát rồi mua RAM không cần thiết.'], ['Forgetting that a worker that writes into shared pages gets its own copies.', 'Quên rằng worker ghi vào trang dùng chung thì nhận bản riêng.']],
    gt: ['RSS answers "how much does this process touch?", PSS "what is its fair part?". For one process look at RSS, for a family of forked processes add PSS, for a container read memory.current.', 'RSS trả lời "tiến trình này chạm tới bao nhiêu?", PSS trả lời "phần công bằng của nó là bao nhiêu?". Một tiến trình thì xem RSS, cả nhà tiến trình fork ra thì cộng PSS, container thì đọc memory.current.'], kn: ['PSS', 'copy-on-write', 'pre-fork'],
  }),
]);
