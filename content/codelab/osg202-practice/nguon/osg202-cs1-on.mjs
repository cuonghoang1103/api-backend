/** OSG202 ⭐ CS.1 — tiến trình trong backend: mã thoát, zombie, PID 1 · đếm tiến trình của mẫu fork (duyệt cây) · worker dừng êm trong hạn. */
import { tn, bang, ham, modun, c } from './_bai.mjs';
/** Mỗi lời gọi fork rẽ hai nhánh (cha: true, con: false) ⇒ số tiến trình = số lá của cây. */
const dem = (f) => { let la = 0; const di = (duong) => { let i = 0; const them = Symbol('them'); try { f(() => { if (i < duong.length) return duong[i++]; throw them; }); la++; } catch (e) { if (e !== them) throw e; di([...duong, true]); di([...duong, false]); } }; di([]); return la; };
const MAU = [['fork(); fork();', (k) => { k(); k(); }], ['fork() && fork();', (k) => k() && k()], ['if (fork() == 0) fork();', (k) => { if (!k()) k(); }], ['if (fork()) fork();  fork();', (k) => { if (k()) k(); k(); }], ['for (i = 0; i < 4; i++) fork();', (k) => { for (let i = 0; i < 4; i++) k(); }]];
export default modun('osg202-cs1-on', '14.1 Practice: exit codes, fork trees, graceful shutdown', [
  tn({
    ten: ['Night shift: what do the processes tell you?', 'Ca trực đêm: các tiến trình nói gì với bạn?'], kho: 'EASY', phut: 12,
    mo: ['You are on call. For each message choose the first conclusion.', 'Bạn đang trực. Với mỗi tin báo, hãy chọn kết luận đầu tiên.'],
    cau: [
      ['A container ended with exit code 143. What does that say?', 'Một container kết thúc với mã thoát 143. Điều đó nói gì?',
        [['SIGTERM ended it, probably a normal stop or deploy', 'SIGTERM kết thúc nó, có lẽ do dừng hoặc deploy bình thường'], ['The kernel killed it because the memory of the container was full', 'Kernel giết nó vì bộ nhớ của container đã đầy hết chỗ'], ['The program called exit(143) after an error', 'Chương trình gặp lỗi rồi gọi exit(143)'], ['The image has no command to start', 'Image không có lệnh để khởi động']],
        ['143 = 128 + 15. Out of memory would be 137 (128 + 9), and a missing command 127.', '143 = 128 + 15. Hết bộ nhớ thì là 137 (128 + 9), còn thiếu lệnh thì 127.']],
      [`${c('ps')} shows 300 lines with ${c('Z')} and ${c('<defunct>')} under your service. What is missing in the code of the service?`, `${c('ps')} hiện 300 dòng có ${c('Z')} và ${c('<defunct>')} dưới dịch vụ của bạn. Code của dịch vụ thiếu gì?`,
        [['It never collects the exit status of its children', 'Nó không bao giờ nhận mã thoát của các tiến trình con'], ['It never sends SIGKILL to its children', 'Nó không bao giờ gửi SIGKILL cho các tiến trình con'], ['It does not free the memory that its children have allocated', 'Nó không giải phóng bộ nhớ mà các tiến trình con đã xin'], ['It starts its children without a terminal', 'Nó khởi động tiến trình con mà không có terminal']],
        ['A zombie has already ended and holds no memory, only an entry in the process table. The parent has to call wait or waitpid. Kill has no effect on something that is dead.', 'Zombie đã kết thúc rồi và không giữ bộ nhớ, chỉ còn một dòng trong bảng tiến trình. Cha phải gọi wait hoặc waitpid. Kill không có tác dụng với thứ đã chết.']],
      [`An image uses ${c('ENTRYPOINT ["/entry.sh"]')}; the last line of the script is ${c('node server.js')}. Each stop takes 10 seconds and ends with 137. Which change helps?`, `Image dùng ${c('ENTRYPOINT ["/entry.sh"]')}; dòng cuối của script là ${c('node server.js')}. Lần dừng nào cũng mất 10 giây và ra mã 137. Sửa thế nào?`,
        [[`Write ${c('exec node server.js')}`, `Viết ${c('exec node server.js')}`], [`Write ${c('node server.js &')}`, `Viết ${c('node server.js &')}`], ['Set the stop timeout to 60 seconds', 'Đặt thời gian chờ dừng là 60 giây'], [`Add ${c('sleep 10')} before the last line`, `Thêm ${c('sleep 10')} trước dòng cuối`]],
        ['The shell is PID 1 and does not pass SIGTERM on, so Docker waits and then kills. With exec, node takes the place of the shell and gets the signal itself (it still needs a handler).', 'Shell là PID 1 và không chuyển SIGTERM cho ai, nên Docker chờ hết giờ rồi giết. Có exec thì node thế chỗ shell và tự nhận tín hiệu (nó vẫn cần một handler).']],
      [`A backup script removes its temporary folder with ${c('trap cleanup EXIT')}. In which case does the folder stay behind?`, `Script sao lưu xoá thư mục tạm bằng ${c('trap cleanup EXIT')}. Trường hợp nào thư mục vẫn còn lại?`,
        [['After kill -9', 'Sau kill -9'], ['After a command failed and set -e stopped the script', 'Sau khi một lệnh lỗi và set -e dừng script'], ['After Ctrl+C', 'Sau Ctrl+C'], ['After a normal end', 'Sau khi kết thúc bình thường']],
        ['SIGKILL cannot be caught; the process gets no chance to run anything. That is why it is the last resort.', 'SIGKILL không bắt được; tiến trình không có cơ hội chạy gì. Vì vậy nó là cách cuối cùng.']],
    ],
    goi: [['Subtract 128, then look up the number of the signal.', 'Trừ 128 rồi tra số tín hiệu.'], ['Ask who is PID 1 in the container.', 'Hỏi ai là PID 1 trong container.']],
    loi: [['Killing zombies. Fix or restart their parent.', 'Đi giết zombie. Hãy sửa hoặc khởi động lại tiến trình cha.'], ['Using kill -9 as the first step: no cleanup, half-written files.', 'Dùng kill -9 ngay bước đầu: không dọn dẹp, tệp ghi dở.']], kn: ['exit code', 'zombie', 'PID 1', 'trap'],
  }),
  bang({
    ten: ['How many processes reach the next line?', 'Bao nhiêu tiến trình tới được dòng tiếp theo?'], kho: 'MEDIUM', phut: 15,
    mo: ['Every fork succeeds. fork() returns a number other than 0 in the parent and 0 in the child. Count the original process as well.', 'Mọi fork đều thành công. fork() trả số khác 0 ở cha và 0 ở con. Đếm cả tiến trình ban đầu.'],
    hoi: ['Fill in the number of processes that run the line after the fragment.', 'Điền số tiến trình chạy dòng nằm sau đoạn code.'], cot: [['m', 'fragment'], ['n', 'processes']],
    hang: MAU.map(([m, f]) => ({ m, n: dem(f) })), dien: ['n'],
    giai: ['Draw one branch for the parent and one for the child at each fork, and count the leaves. With && only the parent goes on to the second fork; with == 0 only the child does.', 'Ở mỗi fork vẽ một nhánh cho cha, một nhánh cho con, rồi đếm số lá. Với && chỉ cha đi tiếp tới fork thứ hai; với == 0 thì chỉ con.'],
    goi: [['Four forks without any condition give 2⁴ processes.', 'Bốn fork không điều kiện cho 2⁴ tiến trình.'], ['In line four, first count who reaches the last fork.', 'Ở dòng bốn, hãy đếm xem bao nhiêu tiến trình tới được fork cuối.']],
    loi: [['Counting the new processes only and forgetting the original.', 'Chỉ đếm tiến trình mới mà quên tiến trình gốc.'], ['Treating 0 as true.', 'Coi 0 là đúng.']], kn: ['fork', 'process tree'],
  }),
  ham({
    ten: ['A worker that stops in time, or is stopped', 'Worker dừng kịp hạn, hoặc bị dừng'], kho: 'MEDIUM', phut: 25,
    mo: [`<p>A queue worker takes the jobs one after the other, beginning at time 0. ${c('jobs')} holds how long each one takes (ms). At time ${c('termAt')} SIGTERM arrives: the worker finishes the job in hand and takes no new one. If it is still busy at ${c('termAt + grace')}, SIGKILL ends it; a job that ends exactly at this moment still counts. When a job would start exactly at ${c('termAt')}, the signal comes first. A worker without jobs waits for the signal.</p><p>Write ${c('stopWorker(jobs, termAt, grace)')} and return ${c('{ done, left, exitCode }')}: finished jobs, jobs that somebody else has to run (an interrupted one included), and 0 or 137.</p>`,
      `<p>Worker lấy từng việc trong hàng đợi, bắt đầu từ thời điểm 0. ${c('jobs')} giữ thời gian chạy của mỗi việc (ms). Tại thời điểm ${c('termAt')}, SIGTERM tới: worker làm nốt việc đang làm và không lấy việc mới. Nếu tới ${c('termAt + grace')} vẫn còn bận thì SIGKILL kết thúc nó; việc xong đúng lúc đó vẫn được tính. Việc nào định bắt đầu đúng lúc ${c('termAt')} thì tín hiệu tới trước. Worker hết việc thì ngồi chờ tín hiệu.</p><p>Viết ${c('stopWorker(jobs, termAt, grace)')}, trả ${c('{ done, left, exitCode }')}: số việc đã xong, số việc người khác phải làm (kể cả việc bị cắt ngang), và 0 hoặc 137.</p>`],
    dau: `function stopWorker(jobs, termAt, grace) {
  // TODO: this worker ignores SIGTERM and finishes everything
  return { done: jobs.length, left: 0, exitCode: 0 };
}
`,
    giai: `function stopWorker(jobs, termAt, grace) {
  let time = 0;
  let done = 0;
  for (const ms of jobs) {
    if (time >= termAt) break;                      // the flag is checked before a job is taken
    if (time + ms > termAt + grace) {               // still busy when the time is up
      return { done, left: jobs.length - done, exitCode: 137 };
    }
    time += ms;
    done += 1;
  }
  return { done, left: jobs.length - done, exitCode: 0 };
}
`,
    ca: [['stopWorker([300, 300, 300, 300], 700, 10000)', ['SIGTERM during job 3', 'SIGTERM tới giữa việc 3']], ['stopWorker([300, 20000, 300], 500, 10000)', ['A job that is too long for the grace period', 'Việc dài quá thời gian ân hạn']], ['stopWorker([100, 100], 5000, 1000)', ['The queue was empty already', 'Hàng đợi đã hết từ trước']], ['stopWorker([300, 300, 300], 600, 100)'], ['stopWorker([300, 400], 400, 300)'], ['stopWorker([], 0, 10)'], ['stopWorker([50], 0, 10)']], an: 4,
    sai: [['vẫn lấy việc đúng lúc có tín hiệu', 'if (time >= termAt) break;', 'if (time > termAt) break;'], ['xong đúng hạn mà bị giết', 'time + ms > termAt + grace', 'time + ms >= termAt + grace'], ['ân hạn tính từ đầu việc', 'time + ms > termAt + grace', 'ms > grace'], ['quên việc bị cắt ngang', 'return { done, left: jobs.length - done, exitCode: 137 };', 'return { done, left: jobs.length - done - 1, exitCode: 137 };']],
    dung: [['tính mốc xong của từng việc', null, `function stopWorker(jobs, termAt, grace) {
  const ends = [];
  jobs.reduce((t, ms) => { ends.push([t, t + ms]); return t + ms; }, 0);
  const taken = ends.filter(([start]) => start < termAt);
  const done = taken.filter(([, end]) => end <= termAt + grace).length;
  return { exitCode: done < taken.length ? 137 : 0, done, left: jobs.length - done };
}`]],
    goi: [['Two questions per job: may it start? will it be ready in time?', 'Hai câu hỏi cho mỗi việc: có được bắt đầu không? có xong kịp không?'], ['Keep one variable with the current time.', 'Giữ một biến ghi thời điểm hiện tại.']],
    loi: [['Making the grace period longer and longer. Cut long jobs into steps instead.', 'Cứ kéo dài thời gian ân hạn. Hãy cắt việc dài thành nhiều bước.'], ['Acknowledging a job to the queue before it is finished: after a kill nobody runs it again.', 'Báo đã nhận việc với hàng đợi trước khi làm xong: bị giết là không ai chạy lại nữa.']],
    gt: ['The interrupted job has to run again, perhaps after half of its effects. That is why jobs should be safe to repeat, as in the exercise about the server that never charges twice.', 'Việc bị cắt ngang sẽ phải chạy lại, có khi sau khi đã làm được một nửa. Vì vậy công việc nên lặp lại được mà không hại gì, như bài về máy chủ không bao giờ thu tiền hai lần.'], kn: ['graceful shutdown', 'SIGTERM', 'SIGKILL'],
  }),
]);
