/** OSG202 · 12.B — ôn Chương 12: kênh liên lạc, bảng màu, đo trước, gắn muộn · lượt trúng cache của FIFO/LRU/OPT (mô phỏng) · hàng đợi: tách chính sách khỏi cơ chế. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
const trung = (loai, khung, chuoi) => {
  let q = [], hit = 0;
  chuoi.forEach((x, i) => {
    if (q.includes(x)) { hit++; if (loai === 'LRU') q = [...q.filter((y) => y !== x), x]; return; }
    if (q.length === khung) {
      const xa = (y) => { const k = chuoi.indexOf(y, i + 1); return k < 0 ? Infinity : k; };
      const bo = loai === 'OPT' ? q.reduce((a, b) => (xa(b) > xa(a) ? b : a)) : q[0];
      q = q.filter((y) => y !== bo);
    }
    q.push(x);
  });
  return hit;
};
const CHUOI = [[1, 2, 3, 1, 4, 1, 2, 5, 1, 2], [7, 7, 8, 9, 7, 8, 6, 7, 8, 9], [1, 2, 3, 4, 1, 2, 3, 4]];
export default modun('osg202-on-ch12', '12.2 Practice: replacement, policy and mechanism, trade-offs', [
  tn({
    ten: ['Numbers that decide a design', 'Những con số quyết định thiết kế'], kho: 'MEDIUM', phut: 12,
    mo: ['Calculate before you choose.', 'Hãy tính trước khi chọn.'],
    cau: [
      ['How many communication channels does a team of 10 people have, and how many has it with 15?', 'Nhóm 10 người có bao nhiêu kênh liên lạc, và nhóm 15 người có bao nhiêu?',
        [['45 and 105', '45 và 105'], ['10 and 15', '10 và 15'], ['90 and 210', '90 và 210'], ['20 and 30', '20 và 30']],
        ['n(n − 1) ÷ 2. The team grows by half, the channels more than double.', 'n(n − 1) ÷ 2. Nhóm đông thêm một nửa, số kênh tăng hơn gấp đôi.']],
      ['A cache answers in 1 ms, the database in 101 ms. The hit ratio rises from 90% to 95%. How does the average time change?', 'Cache trả lời trong 1 ms, cơ sở dữ liệu trong 101 ms. Tỉ lệ trúng tăng từ 90% lên 95%. Thời gian trung bình đổi thế nào?',
        [['From 11 ms to 6 ms', 'Từ 11 ms xuống 6 ms'], ['From 11 ms to 10.5 ms', 'Từ 11 ms xuống 10,5 ms'], ['From 51 ms to 48 ms', 'Từ 51 ms xuống 48 ms'], ['From 90 ms to 95 ms', 'Từ 90 ms lên 95 ms']],
        ['0.9 × 1 + 0.1 × 101 = 11 and 0.95 × 1 + 0.05 × 101 = 6. Nearly all the time comes from the misses, so halving them almost halves the average.', '0,9 × 1 + 0,1 × 101 = 11 và 0,95 × 1 + 0,05 × 101 = 6. Gần như toàn bộ thời gian đến từ các lần trượt, nên giảm nửa số lần trượt là gần giảm nửa thời gian trung bình.']],
      ['A picture has 1,000 pixels. Raw it needs 3 bytes per pixel; with a palette 1 byte per pixel plus 256 colours of 3 bytes. How large is it with the palette?', 'Ảnh có 1.000 điểm. Dạng thô tốn 3 byte mỗi điểm; dùng bảng màu thì 1 byte mỗi điểm cộng 256 màu, mỗi màu 3 byte. Với bảng màu, ảnh lớn bao nhiêu?',
        [['1,768 bytes', '1.768 byte'], ['1,000 bytes', '1.000 byte'], ['1,256 bytes', '1.256 byte'], ['3,768 bytes', '3.768 byte']],
        ['1,000 + 768. Raw it is 3,000, so the palette pays off here; for a picture of 300 pixels it would not (1,068 against 900).', '1.000 + 768. Dạng thô là 3.000 nên ở đây bảng màu có lợi; với ảnh 300 điểm thì không (1.068 so với 900).']],
      ['The same program copies 100,000 bytes one at a time or in one block. Why is the second way so much faster?', 'Cùng một chương trình chép 100.000 byte từng byte một hoặc trong một khối. Vì sao cách sau nhanh hơn nhiều?',
        [['It enters the kernel a few times instead of 200,000 times', 'Nó vào kernel vài lần thay vì 200.000 lần'], ['The disk turns faster for large blocks', 'Đĩa quay nhanh hơn với khối lớn'], ['Large blocks are compressed on the way from one file to the other', 'Khối lớn được nén trên đường đi từ tệp này sang tệp kia'], ['The compiler removes the loop', 'Trình biên dịch bỏ vòng lặp']],
        ['Each byte costs a read and a write. The data are the same; the crossings are what you pay for.', 'Mỗi byte tốn một read và một write. Dữ liệu như nhau; thứ phải trả tiền là số lần băng qua ranh giới.']],
      ['Which observation shows that a library function is bound when the program starts, and not when it is compiled?', 'Quan sát nào cho thấy hàm thư viện được gắn lúc chương trình khởi động chứ không phải lúc biên dịch?',
        [['LD_PRELOAD changes the behaviour of an unchanged binary', 'LD_PRELOAD làm đổi hành vi của tệp chạy không hề sửa'], ['The program runs faster the second time', 'Chương trình chạy lần hai nhanh hơn'], ['The compiler prints a warning that the function is missing', 'Trình biên dịch in cảnh báo rằng thiếu hàm đó'], ['The binary is smaller than its source code', 'Tệp chạy nhỏ hơn mã nguồn']],
        ['The binary only holds a name; the loader decides which code belongs to it. Late binding buys flexibility and costs a little time at the start.', 'Tệp chạy chỉ giữ một cái tên; trình nạp quyết định tên đó ứng với đoạn mã nào. Gắn muộn cho sự linh hoạt và tốn chút thời gian lúc khởi động.']],
    ],
    goi: [['Average = hits × fast + misses × slow, with the shares as decimals.', 'Trung bình = tỉ lệ trúng × nhanh + tỉ lệ trượt × chậm.'], ['Each pair of people is one channel.', 'Mỗi cặp hai người là một kênh.']],
    loi: [['Counting each channel twice.', 'Đếm mỗi kênh hai lần.'], ['Forgetting the size of the palette itself.', 'Quên kích thước của chính bảng màu.']], kn: ['channels', 'average access time', 'space/time trade-off', 'late binding'],
  }),
  bang({
    ten: ['FIFO, LRU, OPT: count the hits', 'FIFO, LRU, OPT: đếm số lần trúng'], kho: 'MEDIUM', phut: 20,
    mo: ['A cache with 3 places starts empty. FIFO removes the oldest arrival, LRU the entry that has not been used for the longest time, OPT the one whose next use is farthest away.', 'Cache 3 chỗ, lúc đầu rỗng. FIFO bỏ mục vào sớm nhất, LRU bỏ mục lâu không dùng nhất, OPT bỏ mục có lần dùng kế tiếp xa nhất.'],
    hoi: ['How many of the requests are hits?', 'Bao nhiêu yêu cầu là lượt trúng?'], cot: [['s', 'requests'], ['f', 'FIFO'], ['l', 'LRU'], ['o', 'OPT']],
    hang: CHUOI.map((s) => ({ s: s.join(' '), f: trung('FIFO', 3, s), l: trung('LRU', 3, s), o: trung('OPT', 3, s) })), dien: ['f', 'l', 'o'],
    giai: ['The last line is a loop that is one longer than the cache: FIFO and LRU remove exactly the entry that is needed next and never hit. OPT shows that hits were possible, but it needs to know the future.', 'Dòng cuối là vòng lặp dài hơn cache đúng một: FIFO và LRU bỏ đúng mục sắp cần nên không trúng lần nào. OPT cho thấy vẫn có thể trúng, nhưng nó phải biết trước tương lai.'],
    goi: [['Write the three places under each request.', 'Viết ba chỗ của cache dưới mỗi yêu cầu.'], ['A hit changes the order for LRU but not for FIFO.', 'Lượt trúng làm đổi thứ tự của LRU nhưng không đổi thứ tự của FIFO.']],
    loi: [['Moving an entry to the back at a FIFO hit.', 'Dời mục về cuối khi FIFO trúng.'], ['Counting the first loads as hits.', 'Tính các lần nạp đầu là trúng.']], kn: ['FIFO', 'LRU', 'OPT'],
  }),
  ham({
    ten: ['One mechanism, any policy', 'Một cơ chế, chính sách nào cũng được'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>A queue runs jobs one after the other; all are present at time 0. The mechanism must not know how the next job is chosen. Write ${c('runQueue(jobs, pickNext)')}: a job is ${c('{ name, cost, prio }')}, and ${c('pickNext(waiting)')} returns the <b>index</b> of the job to run next. Return ${c('{ order, averageWait }')}: the names in running order, and the average time a job had to wait. Do not change the list ${c('jobs')}.</p><p>Also write the two policies ${c('shortestFirst')} and ${c('byPriority')} (a small ${c('prio')} is more important). At a tie the job that stands first in the list wins. ${c('oldestFirst')} is given; keep it.</p>`,
      `<p>Hàng đợi chạy các việc lần lượt; mọi việc đều có mặt từ thời điểm 0. Cơ chế không được biết việc kế tiếp được chọn ra sao. Viết ${c('runQueue(jobs, pickNext)')}: việc có dạng ${c('{ name, cost, prio }')}, còn ${c('pickNext(waiting)')} trả <b>chỉ số</b> của việc chạy kế tiếp. Trả ${c('{ order, averageWait }')}: tên theo thứ tự chạy, và thời gian chờ trung bình của một việc. Không sửa danh sách ${c('jobs')}.</p><p>Viết thêm hai chính sách ${c('shortestFirst')} và ${c('byPriority')} (${c('prio')} nhỏ là quan trọng hơn). Bằng nhau thì việc đứng trước trong danh sách thắng. ${c('oldestFirst')} đã có sẵn, hãy giữ lại.</p>`],
    dau: `const oldestFirst = (waiting) => 0;
const shortestFirst = (waiting) => 0;   // TODO
const byPriority = (waiting) => 0;      // TODO

function runQueue(jobs, pickNext) {
  // TODO: ignores the policy
  let t = 0, total = 0;
  for (const j of jobs) { total += t; t += j.cost; }
  return { order: jobs.map((j) => j.name), averageWait: total / jobs.length };
}
`,
    giai: `const oldestFirst = (waiting) => 0;
const smallest = (key) => (waiting) => waiting.reduce((best, job, i) => (job[key] < waiting[best][key] ? i : best), 0);
const shortestFirst = smallest('cost');
const byPriority = smallest('prio');

function runQueue(jobs, pickNext) {
  const waiting = [...jobs];                              // our own list, the caller keeps his
  const order = [];
  let time = 0, total = 0;
  while (waiting.length > 0) {
    const [job] = waiting.splice(pickNext(waiting), 1);   // the only place where the policy is asked
    order.push(job.name);
    total += time;
    time += job.cost;
  }
  return { order, averageWait: jobs.length === 0 ? 0 : total / jobs.length };
}
`,
    ca: [["runQueue([{ name: 'A', cost: 10, prio: 3 }, { name: 'B', cost: 2, prio: 1 }, { name: 'C', cost: 6, prio: 2 }, { name: 'D', cost: 2, prio: 4 }], oldestFirst)", ['The jobs of the lesson', 'Các việc trong bài']], ["runQueue([{ name: 'A', cost: 10, prio: 3 }, { name: 'B', cost: 2, prio: 1 }, { name: 'C', cost: 6, prio: 2 }, { name: 'D', cost: 2, prio: 4 }], shortestFirst)"], ["runQueue([{ name: 'A', cost: 10, prio: 3 }, { name: 'B', cost: 2, prio: 1 }, { name: 'C', cost: 6, prio: 2 }, { name: 'D', cost: 2, prio: 4 }], byPriority)"], ["runQueue([{ name: 'A', cost: 1, prio: 1 }, { name: 'B', cost: 2, prio: 1 }, { name: 'C', cost: 2, prio: 1 }], (waiting) => waiting.length - 1)", ['A policy you have never seen: newest first', 'Chính sách bạn chưa từng thấy: mới nhất trước']], ["runQueue([{ name: 'A', cost: 4, prio: 2 }, { name: 'B', cost: 4, prio: 2 }], byPriority)"], ["(() => { const jobs = [{ name: 'A', cost: 5, prio: 2 }, { name: 'B', cost: 1, prio: 1 }]; runQueue(jobs, shortestFirst); return jobs.map((j) => j.name); })()"], ['runQueue([], oldestFirst)', ['No jobs: average 0', 'Không có việc nào: trung bình 0']]], an: 3,
    sai: [['sửa danh sách của nơi gọi', 'const waiting = [...jobs];', 'const waiting = jobs;'], ['cộng cả thời gian chạy vào chờ', 'total += time;\n    time += job.cost;', 'time += job.cost;\n    total += time;'], ['hoà thì lấy việc sau', 'job[key] < waiting[best][key]', 'job[key] <= waiting[best][key]'], ['chia cho 0', 'jobs.length === 0 ? 0 : total / jobs.length', 'total / jobs.length']],
    dung: [['chính sách bằng findIndex', null, `const oldestFirst = () => 0;
const shortestFirst = (w) => { const m = Math.min(...w.map((j) => j.cost)); return w.findIndex((j) => j.cost === m); };
const byPriority = (w) => { const m = Math.min(...w.map((j) => j.prio)); return w.findIndex((j) => j.prio === m); };
function runQueue(jobs, pickNext) {
  let left = jobs.slice();
  const done = [];
  while (left.length) { const i = pickNext(left); done.push(left[i]); left = left.filter((_, k) => k !== i); }
  let sum = 0;
  done.forEach((j, i) => { for (let k = 0; k < i; k++) sum += done[k].cost; });
  return { averageWait: sum / (jobs.length || 1), order: done.map((j) => j.name) };
}`]],
    goi: [['Copy the list, then take jobs out until it is empty.', 'Chép danh sách, rồi lấy từng việc ra tới khi rỗng.'], ['A job waits until all jobs before it are finished.', 'Một việc chờ tới khi mọi việc trước nó xong.']],
    loi: [['Sorting inside runQueue: then the mechanism knows a policy.', 'Sắp xếp ngay trong runQueue: thế là cơ chế biết chính sách.'], ['Taking the finishing time for the waiting time.', 'Lấy thời điểm xong làm thời gian chờ.']],
    gt: ['A new policy is one new function, and the mechanism was not opened for it. The same separation is found in schedulers, caches and web frameworks with middleware.', 'Thêm chính sách mới là thêm một hàm, không phải mở cơ chế ra sửa. Cách tách này cũng có trong bộ lập lịch, trong cache và trong framework web có middleware.'], kn: ['policy vs mechanism', 'average waiting time'],
  }),
]);
