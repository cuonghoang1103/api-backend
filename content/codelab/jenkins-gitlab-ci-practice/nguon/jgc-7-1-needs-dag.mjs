/** Code Lab bài 7.1 — kiểm needs bị thiếu job và tính thời lượng pipeline dạng DAG. */
import { bai, mod } from './_chung.mjs';

export default mod('jgc-7-1-needs-dag', '7.1 needs and DAG pipelines, parallel and matrix', [
  bai({
    ten: 'Which jobs have a missing needs target?',
    kho: 'EASY',
    phut: 10,
    ham: 'brokenNeedsJobs',
    kieu: '(string[] presentJobs, string[] owners, string[] targets, bool[] optional) -> string[]',
    kn: ['needs validation', 'set membership', 'deduplication'],
    en: '<p>In LabFlow\'s GitLab CI pipeline, <code>rules</code> can exclude jobs such as <code>build-web</code> when only API files change. When another included job still declares <code>needs: [build-web]</code> without <code>optional: true</code>, GitLab refuses to create the pipeline.</p><p>This is a simplified model of GitLab\'s pipeline-creation check (ignoring cycles, matrix expressions, and cross-pipeline <code>needs</code>). Given <code>presentJobs</code> (the distinct names of jobs kept in this pipeline) and parallel lists <code>owners</code>, <code>targets</code>, and <code>optional</code> of equal length — where entry <em>i</em> means job <code>owners[i]</code> needs job <code>targets[i]</code>, with <code>optional[i] === true</code> meaning <code>optional: true</code> — an entry breaks pipeline creation when:</p><ul><li><code>owners[i]</code> is in <code>presentJobs</code>,</li><li><code>optional[i]</code> is <code>false</code>, and</li><li><code>targets[i]</code> is <strong>not</strong> in <code>presentJobs</code>.</li></ul><p>Return the distinct names of jobs in <code>presentJobs</code> that have at least one broken <code>needs</code> entry, sorted in ascending alphabetical (ASCII) order.</p>',
    vi: '<p>Trong pipeline GitLab CI của LabFlow, <code>rules</code> có thể loại bớt job như <code>build-web</code> khi lần push chỉ sửa phần API. Nếu một job khác có mặt trong pipeline vẫn khai <code>needs: [build-web]</code> mà không có <code>optional: true</code>, GitLab sẽ không tạo được pipeline.</p><p>Đây là mô hình rút gọn của bước kiểm tra lúc tạo pipeline của GitLab (bỏ qua vòng lặp phụ thuộc, biểu thức ma trận và <code>needs</code> liên pipeline). Cho <code>presentJobs</code> (danh sách tên khác nhau của các job có mặt trong pipeline) và ba mảng song song cùng độ dài <code>owners</code>, <code>targets</code>, <code>optional</code> — trong đó mục <em>i</em> nghĩa là job <code>owners[i]</code> cần job <code>targets[i]</code>, và <code>optional[i] === true</code> tương ứng <code>optional: true</code>. Một mục làm hỏng việc tạo pipeline khi:</p><ul><li><code>owners[i]</code> có trong <code>presentJobs</code>,</li><li><code>optional[i]</code> là <code>false</code>, và</li><li><code>targets[i]</code> <strong>không</strong> có trong <code>presentJobs</code>.</li></ul><p>Trả về danh sách tên không trùng của các job trong <code>presentJobs</code> có ít nhất một mục <code>needs</code> bị hỏng, sắp theo thứ tự chữ cái (ASCII) tăng dần.</p>',
    yc: [
      ['If <code>presentJobs</code> or <code>owners</code> is empty, or no entry breaks pipeline creation, return <code>[]</code>.', 'Nếu <code>presentJobs</code> hoặc <code>owners</code> rỗng, hoặc không có mục nào hỏng, trả về <code>[]</code>.'],
      ['If <code>owners[i]</code> is not in <code>presentJobs</code>, ignore that entry — an excluded job is not part of the pipeline.', 'Nếu <code>owners[i]</code> không có trong <code>presentJobs</code>, bỏ qua mục đó — job đã bị loại không nằm trong pipeline.'],
      ['If a job has multiple broken <code>needs</code> entries, include its name only once. All job names are non-empty lowercase ASCII strings.', 'Nếu một job có nhiều mục <code>needs</code> hỏng, chỉ ghi tên job đó một lần. Mọi tên job đều là chuỗi ASCII thường, không rỗng.'],
    ],
    goiY: [
      ['Put all names from <code>presentJobs</code> into a <code>Set</code> so membership checks are fast and clean.', 'Đưa mọi tên trong <code>presentJobs</code> vào một <code>Set</code> để kiểm tra tồn tại nhanh và gọn.'],
      ['Loop over every index <em>i</em>: if <code>present.has(owners[i])</code>, <code>!optional[i]</code>, and <code>!present.has(targets[i])</code>, add <code>owners[i]</code> to a result <code>Set</code>.', 'Duyệt mọi chỉ số <em>i</em>: nếu <code>present.has(owners[i])</code>, <code>!optional[i]</code> và <code>!present.has(targets[i])</code> thì thêm <code>owners[i]</code> vào <code>Set</code> kết quả.'],
      ['Convert the result <code>Set</code> to an array and sort it in ascending alphabetical order.', 'Chuyển <code>Set</code> kết quả sang mảng và sắp theo thứ tự chữ cái tăng dần.'],
    ],
    loi: [
      ['Forgetting to check that <code>owners[i]</code> is in <code>presentJobs</code>, which flags jobs that <code>rules</code> already excluded from the pipeline.', 'Quên kiểm tra <code>owners[i]</code> có trong <code>presentJobs</code> không, làm báo nhầm cả job đã bị <code>rules</code> loại khỏi pipeline.'],
      ['Ignoring <code>optional[i]</code> and flagging a <code>needs</code> entry that explicitly allows the target job to be absent.', 'Bỏ qua <code>optional[i]</code> và báo lỗi cả mục <code>needs</code> đã cho phép job được cần vắng mặt.'],
      ['Returning duplicate owner names when a job misses two or more targets, or forgetting to sort the output.', 'Trả về trùng tên job khi nó thiếu từ hai mục trở lên, hoặc quên sắp xếp kết quả.'],
    ],
    gt: [
      'When a GitLab merge request fails to create a pipeline after someone adds path-based rules, this check immediately pins down every job whose needs list still points to an excluded job. It helps you decide whether to align rules or mark a truly non-critical dependency optional.',
      'Khi một merge request trên GitLab không tạo được pipeline sau khi ai đó thêm rules theo đường dẫn, phép kiểm này chỉ ngay mọi job có needs đang trỏ tới job bị loại. Nhờ đó bạn quyết định nhanh nên đồng bộ rules hay đặt optional cho phụ thuộc không bắt buộc.',
    ],
    tns: [
      { en: 'optional needs', vi: 'phụ thuộc tuỳ chọn (optional: true)' },
      { en: 'pipeline creation', vi: 'tạo pipeline' },
    ],
    dau: '/** Returns distinct present job names with a non-optional missing needs target, sorted A-Z */\nfunction brokenNeedsJobs(presentJobs, owners, targets, optional) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function brokenNeedsJobs(presentJobs, owners, targets, optional) {\n  const present = new Set(presentJobs);\n  const broken = new Set();\n  for (let i = 0; i < owners.length; i++) {\n    if (!present.has(owners[i])) continue;\n    if (optional[i]) continue;\n    if (!present.has(targets[i])) broken.add(owners[i]);\n  }\n  return [...broken].sort();\n}\n',
    cases: [
      {
        args: [
          ['lint', 'test-api', 'build-api', 'smoke-api', 'e2e-web', 'deploy-thu'],
          ['build-api', 'build-api', 'smoke-api', 'e2e-web', 'e2e-web', 'deploy-thu'],
          ['lint', 'test-api', 'build-api', 'build-api', 'build-web', 'smoke-api'],
          [false, false, false, false, false, false],
        ],
      },
      {
        args: [
          ['lint', 'quet-nhanh', 'smoke'],
          ['smoke', 'smoke', 'build-web'],
          ['lint', 'build-web', 'test-web'],
          [false, true, false],
        ],
      },
      {
        args: [
          ['lint', 'smoke-web', 'deploy-thu'],
          ['smoke-web', 'deploy-thu', 'deploy-thu'],
          ['build-web', 'e2e-web', 'smoke-api'],
          [false, false, false],
        ],
      },
      {
        args: [
          [],
          ['smoke', 'deploy-thu'],
          ['build-api', 'smoke'],
          [false, false],
        ],
        an: true,
      },
      {
        args: [
          ['lint', 'test-api', 'build-api'],
          [],
          [],
          [],
        ],
        an: true,
      },
      {
        args: [
          ['lint', 'deploy-thu', 'api-smoke'],
          ['deploy-thu', 'deploy-thu', 'api-smoke', 'ghost-job', 'api-smoke'],
          ['build-web', 'e2e-web', 'build-api', 'missing-job', 'build-api'],
          [true, false, false, false, false],
        ],
        an: true,
      },
      {
        args: [
          ['lint', 'test-api', 'build-api'],
          ['build-api', 'build-api', 'build-api', 'e2e-web'],
          ['lint', 'test-api', 'build-web', 'build-web'],
          [false, true, true, false],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Does not check whether owners[i] is in presentJobs', 'Không kiểm tra owners[i] có trong presentJobs không'],
        ma: 'function brokenNeedsJobs(presentJobs, owners, targets, optional) {\n  const present = new Set(presentJobs);\n  const broken = new Set();\n  for (let i = 0; i < owners.length; i++) {\n    if (!optional[i] && !present.has(targets[i])) broken.add(owners[i]);\n  }\n  return [...broken].sort();\n}\n',
      },
      {
        ten: ['Ignores optional[i] when flagging missing targets', 'Bỏ qua optional[i] khi đánh dấu job thiếu'],
        ma: 'function brokenNeedsJobs(presentJobs, owners, targets, optional) {\n  const present = new Set(presentJobs);\n  const broken = new Set();\n  for (let i = 0; i < owners.length; i++) {\n    if (present.has(owners[i]) && !present.has(targets[i])) broken.add(owners[i]);\n  }\n  return [...broken].sort();\n}\n',
      },
      {
        ten: ['Does not deduplicate owners with multiple missing targets', 'Không lọc trùng tên job khi thiếu nhiều mục'],
        ma: 'function brokenNeedsJobs(presentJobs, owners, targets, optional) {\n  const present = new Set(presentJobs);\n  const broken = [];\n  for (let i = 0; i < owners.length; i++) {\n    if (present.has(owners[i]) && !optional[i] && !present.has(targets[i])) broken.push(owners[i]);\n  }\n  return broken.sort();\n}\n',
      },
    ],
  }),
  bai({
    ten: 'How long does a mixed stages-and-needs pipeline take?',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'dagPipelineMinutes',
    kieu: '(string[] jobs, int[] stages, int[] durations, bool[] usesNeeds, string[][] needs) -> int',
    kn: ['DAG', 'critical path', 'dynamic programming', 'stage fallback'],
    en: '<p>In LabFlow\'s GitLab CI pipeline, some jobs declare <code>needs</code> (forming a DAG) while others omit <code>needs</code> and fall back to stage order. You want to calculate the pipeline\'s total runtime with unlimited runners to measure the critical path.</p><p>This is a simplified model of GitLab CI scheduling (assuming unlimited runners, zero queue or image-pull overhead, every job succeeding, and a valid acyclic graph where every job in <code>needs[i]</code> exists in <code>jobs</code> in the same or an earlier stage). Parallel arrays describe the jobs:</p><ul><li><code>jobs[i]</code>: unique job name.</li><li><code>stages[i]</code>: non-negative integer stage index (smaller means earlier; stage numbers may have gaps).</li><li><code>durations[i]</code>: non-negative integer runtime in minutes.</li><li><code>usesNeeds[i]</code>: <code>true</code> if job <em>i</em> declares <code>needs</code>; <code>false</code> if it omits <code>needs</code>.</li><li><code>needs[i]</code>: when <code>usesNeeds[i]</code> is <code>true</code>, the exact list of jobs that job <em>i</em> waits for — an empty list <code>[]</code> means <code>needs: []</code>, so the job waits for <strong>no one</strong> and starts at minute <code>0</code> even in a later stage. When <code>usesNeeds[i]</code> is <code>false</code>, ignore <code>needs[i]</code>: job <em>i</em> waits for <strong>every</strong> job <em>j</em> with <code>stages[j] &lt; stages[i]</code>.</li></ul><p>Each job starts as soon as all jobs it waits for have finished (at minute <code>0</code> if none) and finishes at <code>start + durations[i]</code>. Return the latest finish time across all jobs, or <code>0</code> if <code>jobs</code> is empty.</p>',
    vi: '<p>Trong pipeline GitLab CI của LabFlow, một số job khai <code>needs</code> (tạo thành đồ thị DAG) trong khi các job khác bỏ trống <code>needs</code> để chạy theo thứ tự <code>stages</code>. Bạn muốn tính tổng thời lượng pipeline khi có đủ runner để đo đường tới hạn.</p><p>Đây là mô hình rút gọn của bộ xếp lịch GitLab CI (giả sử runner không giới hạn, bỏ qua thời gian chờ hàng đợi và kéo ảnh, mọi job đều thành công, và đồ thị hợp lệ không vòng trong đó mọi job thuộc <code>needs[i]</code> đều có mặt trong <code>jobs</code> ở cùng stage hoặc stage trước). Các mảng song song mô tả từng job:</p><ul><li><code>jobs[i]</code>: tên job không trùng nhau.</li><li><code>stages[i]</code>: chỉ số stage nguyên không âm (số nhỏ hơn là stage sớm hơn; chỉ số stage có thể cách quãng).</li><li><code>durations[i]</code>: thời lượng chạy nguyên không âm, tính bằng phút.</li><li><code>usesNeeds[i]</code>: <code>true</code> nếu job <em>i</em> có khai <code>needs</code>; <code>false</code> nếu không khai <code>needs</code>.</li><li><code>needs[i]</code>: khi <code>usesNeeds[i]</code> là <code>true</code>, đây là danh sách đúng các job mà job <em>i</em> phải chờ — danh sách rỗng <code>[]</code> nghĩa là <code>needs: []</code>, nên job <strong>không chờ ai</strong> và chạy từ phút <code>0</code> dù ở stage sau. Khi <code>usesNeeds[i]</code> là <code>false</code>, bỏ qua <code>needs[i]</code>: job <em>i</em> phải chờ <strong>mọi</strong> job <em>j</em> có <code>stages[j] &lt; stages[i]</code>.</li></ul><p>Mỗi job bắt đầu ngay khi tất cả job nó chờ đã xong (tại phút <code>0</code> nếu không chờ ai) và kết thúc ở <code>start + durations[i]</code>. Trả về thời điểm kết thúc muộn nhất trong mọi job, hoặc <code>0</code> nếu <code>jobs</code> rỗng.</p>',
    yc: [
      ['Jobs in <code>jobs</code> are <strong>not</strong> guaranteed to be sorted by stage or topological order.', 'Các job trong <code>jobs</code> <strong>không</strong> chắc đã sắp theo stage hay theo thứ tự phụ thuộc.'],
      ['A job with <code>usesNeeds[i] === true</code> may depend on another job in the <strong>same</strong> stage; both run sequentially.', 'Job có <code>usesNeeds[i] === true</code> có thể cần một job ở <strong>cùng</strong> stage; hai job đó chạy nối tiếp nhau.'],
      ['Distinguish: <code>usesNeeds[i] === true</code> with <code>needs[i] = []</code> starts at minute <code>0</code>; <code>usesNeeds[i] === false</code> waits for all earlier stages, even though <code>needs[i]</code> is also <code>[]</code>.', 'Phân biệt: <code>usesNeeds[i] === true</code> với <code>needs[i] = []</code> thì chạy từ phút <code>0</code>; <code>usesNeeds[i] === false</code> thì chờ mọi stage trước, dù <code>needs[i]</code> cũng là <code>[]</code>.'],
    ],
    goiY: [
      ['Map each job name to its index so you can look up dependencies in O(1) time.', 'Ánh xạ mỗi tên job sang chỉ số của nó để tra cứu phụ thuộc nhanh.'],
      ['Write a recursive function <code>finish(i)</code> with memoization: if <code>usesNeeds[i]</code> is <code>true</code>, its dependencies are the indices of <code>needs[i]</code>; otherwise they are every index <em>j</em> with <code>stages[j] &lt; stages[i]</code>.', 'Viết hàm đệ quy có nhớ <code>finish(i)</code>: nếu <code>usesNeeds[i]</code> là <code>true</code>, các job cần chờ là chỉ số của <code>needs[i]</code>; ngược lại là mọi <em>j</em> có <code>stages[j] &lt; stages[i]</code>.'],
      ['<code>finish(i) = durations[i] + max(0, ...deps.map(finish))</code>, and the answer is the maximum <code>finish(i)</code> across all jobs.', '<code>finish(i) = durations[i] + max(0, ...deps.map(finish))</code>, và đáp án là giá trị <code>finish(i)</code> lớn nhất trên mọi job.'],
    ],
    loi: [
      ['Checking <code>needs[i].length &gt; 0</code> instead of <code>usesNeeds[i]</code>, which makes a <code>needs: []</code> job wait for earlier stages instead of starting at minute <code>0</code>.', 'Kiểm tra <code>needs[i].length &gt; 0</code> thay vì <code>usesNeeds[i]</code>, khiến job khai <code>needs: []</code> lại đi chờ stage trước thay vì chạy từ phút <code>0</code>.'],
      ['For a stage-based job, waiting only for <code>stages[i] - 1</code> (or only the immediately preceding stage) instead of all jobs with <code>stages[j] &lt; stages[i]</code>.', 'Với job chạy theo stage, chỉ chờ <code>stages[i] - 1</code> (hoặc chỉ stage gần nhất trước đó) thay vì mọi job có <code>stages[j] &lt; stages[i]</code>.'],
      ['Computing finish times in a single left-to-right loop over <code>jobs</code>, which breaks when a dependency appears later in the array.', 'Tính thời điểm xong bằng một vòng lặp từ trái sang phải trên <code>jobs</code>, bị sai khi job được cần nằm ở phía sau trong mảng.'],
    ],
    gt: [
      'Before rewriting a slow pipeline to use needs, calculating the critical path tells you the best possible speedup with enough runners. If the slowest chain stays the same, you know to shard that job instead of rearranging dependencies.',
      'Trước khi sửa pipeline chậm sang dùng needs, tính đường tới hạn cho bạn biết mức rút ngắn tốt nhất khi đủ runner. Nếu chuỗi dài nhất không đổi, bạn biết cần chia nhỏ job đó thay vì đảo lại phụ thuộc.',
    ],
    tns: [
      { en: 'critical path', vi: 'đường tới hạn' },
      { en: 'DAG (directed acyclic graph)', vi: 'đồ thị có hướng không vòng' },
    ],
    dau: '/** Returns total pipeline duration in minutes with unlimited runners */\nfunction dagPipelineMinutes(jobs, stages, durations, usesNeeds, needs) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function dagPipelineMinutes(jobs, stages, durations, usesNeeds, needs) {\n  const n = jobs.length;\n  if (n === 0) return 0;\n  const idxByName = new Map();\n  for (let i = 0; i < n; i++) idxByName.set(jobs[i], i);\n  const memo = new Array(n).fill(-1);\n  function finish(i) {\n    if (memo[i] !== -1) return memo[i];\n    let waitUntil = 0;\n    if (usesNeeds[i]) {\n      for (let k = 0; k < needs[i].length; k++) {\n        const dep = idxByName.get(needs[i][k]);\n        const t = finish(dep);\n        if (t > waitUntil) waitUntil = t;\n      }\n    } else {\n      for (let j = 0; j < n; j++) {\n        if (stages[j] < stages[i]) {\n          const t = finish(j);\n          if (t > waitUntil) waitUntil = t;\n        }\n      }\n    }\n    memo[i] = waitUntil + durations[i];\n    return memo[i];\n  }\n  let total = 0;\n  for (let i = 0; i < n; i++) {\n    const t = finish(i);\n    if (t > total) total = t;\n  }\n  return total;\n}\n',
    cases: [
      {
        args: [
          ['lint', 'test-api', 'test-web', 'build-api', 'build-web', 'smoke-api', 'e2e-web', 'deploy-thu'],
          [0, 0, 0, 1, 1, 2, 2, 3],
          [1, 2, 7, 6, 3, 2, 4, 1],
          [false, false, false, true, true, true, true, true],
          [[], [], [], ['lint', 'test-api'], ['lint', 'test-web'], ['build-api'], ['build-api', 'build-web'], ['smoke-api', 'e2e-web']],
        ],
      },
      {
        args: [
          ['lint', 'test-api', 'test-web', 'build-api', 'build-web', 'smoke-api', 'e2e-web', 'deploy-thu'],
          [0, 0, 0, 1, 1, 2, 2, 3],
          [1, 2, 7, 6, 3, 2, 4, 1],
          [false, false, false, false, false, false, false, false],
          [[], [], [], [], [], [], [], []],
        ],
      },
      {
        args: [
          ['lint', 'build-api', 'quet-nhanh', 'deploy-thu'],
          [0, 1, 2, 3],
          [4, 5, 12, 2],
          [false, true, true, false],
          [[], ['lint'], [], []],
        ],
      },
      {
        args: [[], [], [], [], []],
        an: true,
      },
      {
        args: [
          ['deploy-thu', 'smoke-api', 'build-api', 'lint'],
          [1, 1, 0, 0],
          [2, 3, 5, 4],
          [true, true, true, false],
          [['smoke-api'], ['build-api'], ['lint'], []],
        ],
        an: true,
      },
      {
        args: [
          ['slow-scan', 'lint', 'build-api', 'deploy-thu'],
          [0, 0, 1, 3],
          [20, 1, 3, 2],
          [false, false, true, false],
          [[], [], ['lint'], []],
        ],
        an: true,
      },
      {
        args: [
          ['notify', 'lint', 'e2e-full', 'build-api'],
          [3, 0, 2, 1],
          [0, 3, 15, 2],
          [false, false, true, false],
          [[], [], [], []],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats needs: [] as stage-based instead of starting at minute 0', 'Coi needs: [] như chạy theo stage thay vì chạy từ phút 0'],
        ma: 'function dagPipelineMinutes(jobs, stages, durations, usesNeeds, needs) {\n  const n = jobs.length;\n  if (n === 0) return 0;\n  const idx = new Map(jobs.map((name, i) => [name, i]));\n  const memo = new Array(n).fill(-1);\n  function finish(i) {\n    if (memo[i] !== -1) return memo[i];\n    let w = 0;\n    if (needs[i].length > 0) {\n      for (const dep of needs[i]) w = Math.max(w, finish(idx.get(dep)));\n    } else {\n      for (let j = 0; j < n; j++) if (stages[j] < stages[i]) w = Math.max(w, finish(j));\n    }\n    return (memo[i] = w + durations[i]);\n  }\n  let total = 0;\n  for (let i = 0; i < n; i++) total = Math.max(total, finish(i));\n  return total;\n}\n',
      },
      {
        ten: ['Stage-based jobs only wait for stages[i] - 1 instead of all earlier stages', 'Job theo stage chỉ chờ stages[i] - 1 thay vì mọi stage trước'],
        ma: 'function dagPipelineMinutes(jobs, stages, durations, usesNeeds, needs) {\n  const n = jobs.length;\n  if (n === 0) return 0;\n  const idx = new Map(jobs.map((name, i) => [name, i]));\n  const memo = new Array(n).fill(-1);\n  function finish(i) {\n    if (memo[i] !== -1) return memo[i];\n    let w = 0;\n    if (usesNeeds[i]) {\n      for (const dep of needs[i]) w = Math.max(w, finish(idx.get(dep)));\n    } else {\n      for (let j = 0; j < n; j++) if (stages[j] === stages[i] - 1) w = Math.max(w, finish(j));\n    }\n    return (memo[i] = w + durations[i]);\n  }\n  let total = 0;\n  for (let i = 0; i < n; i++) total = Math.max(total, finish(i));\n  return total;\n}\n',
      },
      {
        ten: ['Scans jobs in input order assuming topological order', 'Duyệt một lượt theo thứ tự đầu vào mà không xét thứ tự phụ thuộc'],
        ma: 'function dagPipelineMinutes(jobs, stages, durations, usesNeeds, needs) {\n  const n = jobs.length;\n  const idx = new Map(jobs.map((name, i) => [name, i]));\n  const done = new Array(n).fill(0);\n  let total = 0;\n  for (let i = 0; i < n; i++) {\n    let w = 0;\n    if (usesNeeds[i]) {\n      for (const dep of needs[i]) w = Math.max(w, done[idx.get(dep)]);\n    } else {\n      for (let j = 0; j < i; j++) if (stages[j] < stages[i]) w = Math.max(w, done[j]);\n    }\n    done[i] = w + durations[i];\n    if (done[i] > total) total = done[i];\n  }\n  return total;\n}\n',
      },
    ],
  }),
]);
