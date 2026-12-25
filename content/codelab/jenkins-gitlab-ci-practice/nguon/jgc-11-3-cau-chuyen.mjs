/** JGC 11.3 — kể câu chuyện pipeline: kiểm điều kiện được phép nói "nhanh hơn" và dựng cạnh sơ đồ Mermaid từ .gitlab-ci.yml. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-11-3-cau-chuyen', '11.3 Telling your pipeline story', [
  bai({
    ten: 'Can you honestly claim the LabFlow pipeline is faster?',
    kho: 'EASY',
    phut: 10,
    ham: 'verifySpeedupClaim',
    kieu: '(int[] beforeMs, int beforeTests, int[] afterMs, int afterTests, int minRuns) -> string[]',
    kn: ['benchmarking', 'min/max', 'validation'],
    en: '<p>Before writing "our LabFlow test stage is faster" in a portfolio README or engineering update, you run an honesty gate on the raw measurements. This is a simplified team decision rule (not a formal statistical test): it rejects claims that cut test coverage, use too few runs, or have overlapping timing ranges.</p><p>Given <code>beforeMs</code> (run durations in milliseconds before the change), <code>beforeTests</code> (passing tests before), <code>afterMs</code> (run durations in milliseconds after the change), <code>afterTests</code> (passing tests after), and <code>minRuns</code> (minimum runs required on <strong>each</strong> side), return all blocking reason codes that fail, in this exact order:</p><ul><li><code>"test_count_mismatch"</code>: if <code>beforeTests !== afterTests</code>.</li><li><code>"too_few_runs"</code>: if <code>beforeMs.length &lt; minRuns</code> or <code>afterMs.length &lt; minRuns</code>.</li><li><code>"ranges_overlap"</code>: only checked when <strong>both</strong> <code>beforeMs</code> and <code>afterMs</code> are non-empty; fail if the slowest "after" run is greater than or equal to the fastest "before" run (<code>max(afterMs) &gt;= min(beforeMs)</code>).</li></ul><p>If all checks pass, return <code>[]</code>.</p>',
    vi: '<p>Trước khi viết "stage test của LabFlow đã chạy nhanh hơn" vào README hồ sơ hoặc báo cáo công việc, bạn cho số đo thô qua một cửa kiểm trung thực. Đây là luật rút gọn do đội tự đặt (không phải phép kiểm thống kê chính thức): nó chặn các tuyên bố bỏ bớt test, đo quá ít lần, hoặc có khoảng thời lượng chồng lên nhau.</p><p>Cho <code>beforeMs</code> (thời lượng từng lượt tính bằng mili giây trước khi đổi), <code>beforeTests</code> (số test đạt trước), <code>afterMs</code> (thời lượng từng lượt sau khi đổi), <code>afterTests</code> (số test đạt sau) và <code>minRuns</code> (số lần đo tối thiểu ở <strong>mỗi</strong> bên), trả về mọi mã lý do bị chặn theo đúng thứ tự sau:</p><ul><li><code>"test_count_mismatch"</code>: nếu <code>beforeTests !== afterTests</code>.</li><li><code>"too_few_runs"</code>: nếu <code>beforeMs.length &lt; minRuns</code> hoặc <code>afterMs.length &lt; minRuns</code>.</li><li><code>"ranges_overlap"</code>: chỉ kiểm khi <strong>cả</strong> <code>beforeMs</code> và <code>afterMs</code> đều không rỗng; báo lỗi nếu lượt chậm nhất của "sau" lớn hơn hoặc bằng lượt nhanh nhất của "trước" (<code>max(afterMs) &gt;= min(beforeMs)</code>).</li></ul><p>Nếu mọi điều kiện đều đạt, trả về <code>[]</code>.</p>',
    yc: [
      ['<code>beforeTests &gt;= 1</code>, <code>afterTests &gt;= 1</code>, <code>minRuns &gt;= 1</code>, and every duration is a positive integer.', '<code>beforeTests &gt;= 1</code>, <code>afterTests &gt;= 1</code>, <code>minRuns &gt;= 1</code>, và mọi thời lượng đều là số nguyên dương.'],
      ['<code>beforeMs</code> and <code>afterMs</code> are not guaranteed to be sorted, and either one may be empty.', '<code>beforeMs</code> và <code>afterMs</code> không chắc đã sắp thứ tự, và một trong hai (hoặc cả hai) có thể rỗng.'],
      ['If either array is empty, do <strong>not</strong> include <code>"ranges_overlap"</code> (there is no range to compare).', 'Nếu một trong hai mảng rỗng, <strong>không</strong> thêm <code>"ranges_overlap"</code> (chưa có đủ hai khoảng để so).'],
      ['An exact boundary touch (<code>max(afterMs) === min(beforeMs)</code>) counts as <code>"ranges_overlap"</code>.', 'Chạm đúng biên (<code>max(afterMs) === min(beforeMs)</code>) vẫn tính là <code>"ranges_overlap"</code>.'],
    ],
    goiY: [
      ['Build a <code>reasons</code> list and check the three conditions independently in the required order.', 'Tạo mảng <code>reasons</code> và kiểm độc lập ba điều kiện theo đúng thứ tự đề yêu cầu.'],
      ['For the range check, first verify <code>beforeMs.length &gt; 0 &amp;&amp; afterMs.length &gt; 0</code>, then find the minimum of <code>beforeMs</code> and the maximum of <code>afterMs</code> with a loop.', 'Với điều kiện khoảng đo, trước hết kiểm <code>beforeMs.length &gt; 0 &amp;&amp; afterMs.length &gt; 0</code>, rồi dùng vòng lặp tìm giá trị nhỏ nhất của <code>beforeMs</code> và lớn nhất của <code>afterMs</code>.'],
    ],
    loi: [
      ['Comparing medians instead of full ranges: a faster median can still hide overlapping runs caused by noisy runners.', 'Chỉ so trung vị thay vì so toàn khoảng đo: trung vị thấp hơn vẫn có thể che giấu hai khoảng chồng nhau do runner lúc nhanh lúc chậm.'],
      ['Checking total runs (<code>beforeMs.length + afterMs.length &lt; 2 * minRuns</code>) instead of requiring each side to have at least <code>minRuns</code> runs.', 'Kiểm tổng số lượt (<code>beforeMs.length + afterMs.length &lt; 2 * minRuns</code>) thay vì buộc từng bên đều có ít nhất <code>minRuns</code> lượt.'],
      ['Using <code>&gt;</code> instead of <code>&gt;=</code> for <code>max(afterMs) &gt;= min(beforeMs)</code>, or forgetting to verify <code>beforeTests === afterTests</code>.', 'Dùng <code>&gt;</code> thay vì <code>&gt;=</code> khi so <code>max(afterMs) &gt;= min(beforeMs)</code>, hoặc quên kiểm <code>beforeTests === afterTests</code>.'],
    ],
    gt: [
      'Before pitching a CI caching or runner change to your team, run this gate on your before/after timings so you do not mistake dropped tests or runner jitter for a real speedup.',
      'Trước khi báo đội rằng một thay đổi cache hay runner giúp CI nhanh hơn, hãy đưa số đo trước/sau qua cửa kiểm này để khỏi nhầm việc bỏ sót test hay nhiễu máy chạy thành tối ưu thật.',
    ],
    tns: [tn('baseline', 'mốc trước khi đổi'), tn('median', 'trung vị')],
    dau: '/** Returns blocking reason codes in order, or [] if the speedup claim is valid */\nfunction verifySpeedupClaim(beforeMs, beforeTests, afterMs, afterTests, minRuns) {\n  // Write your solution here\n  return [\'not_checked\'];\n}\n',
    giai: 'function verifySpeedupClaim(beforeMs, beforeTests, afterMs, afterTests, minRuns) {\n  const reasons = [];\n  if (beforeTests !== afterTests) reasons.push(\'test_count_mismatch\');\n  if (beforeMs.length < minRuns || afterMs.length < minRuns) reasons.push(\'too_few_runs\');\n  if (beforeMs.length > 0 && afterMs.length > 0) {\n    let minBefore = beforeMs[0];\n    for (let i = 1; i < beforeMs.length; i++) {\n      if (beforeMs[i] < minBefore) minBefore = beforeMs[i];\n    }\n    let maxAfter = afterMs[0];\n    for (let i = 1; i < afterMs.length; i++) {\n      if (afterMs[i] > maxAfter) maxAfter = afterMs[i];\n    }\n    if (maxAfter >= minBefore) reasons.push(\'ranges_overlap\');\n  }\n  return reasons;\n}\n',
    cases: [
      { args: [[1138, 1126, 1138, 1132, 1134, 1114, 1099], 8, [354, 322, 331, 328, 320, 321, 324], 8, 5] },
      { args: [[1138, 1126, 1138, 1132, 1134, 1114, 1099], 8, [327, 324, 325, 320, 309, 309, 307], 2, 5] },
      { args: [[1000, 1010, 1020, 1030, 500], 8, [400, 410, 420, 430, 600], 8, 5] },
      { args: [[500, 520, 540, 560, 580], 10, [410, 420, 430, 440, 500], 10, 5], an: true },
      { args: [[900, 910, 920, 930, 940, 950, 960, 970], 6, [300, 310], 6, 5], an: true },
      { args: [[], 8, [300, 310, 320, 330, 340], 4, 5], an: true },
      { args: [[800, 700], 8, [750, 600], 5, 5], an: true },
    ],
    saiMau: [
      {
        ten: ['Compares medians instead of full non-overlapping ranges', 'So trung vị thay vì kiểm hai khoảng đo không chồng nhau'],
        ma: 'function verifySpeedupClaim(beforeMs, beforeTests, afterMs, afterTests, minRuns) {\n  const reasons = [];\n  if (beforeTests !== afterTests) reasons.push(\'test_count_mismatch\');\n  if (beforeMs.length < minRuns || afterMs.length < minRuns) reasons.push(\'too_few_runs\');\n  if (beforeMs.length > 0 && afterMs.length > 0) {\n    const med = (a) => {\n      const s = a.slice().sort((x, y) => x - y);\n      return s[Math.floor(s.length / 2)];\n    };\n    if (med(afterMs) >= med(beforeMs)) reasons.push(\'ranges_overlap\');\n  }\n  return reasons;\n}\n',
      },
      {
        ten: ['Uses > instead of >= on max(afterMs) vs min(beforeMs)', 'Dùng > thay vì >= khi so max(afterMs) với min(beforeMs)'],
        ma: 'function verifySpeedupClaim(beforeMs, beforeTests, afterMs, afterTests, minRuns) {\n  const reasons = [];\n  if (beforeTests !== afterTests) reasons.push(\'test_count_mismatch\');\n  if (beforeMs.length < minRuns || afterMs.length < minRuns) reasons.push(\'too_few_runs\');\n  if (beforeMs.length > 0 && afterMs.length > 0) {\n    if (Math.max(...afterMs) > Math.min(...beforeMs)) reasons.push(\'ranges_overlap\');\n  }\n  return reasons;\n}\n',
      },
      {
        ten: ['Checks combined run count instead of each side separately', 'Kiểm tổng số lượt của cả hai bên thay vì từng bên riêng'],
        ma: 'function verifySpeedupClaim(beforeMs, beforeTests, afterMs, afterTests, minRuns) {\n  const reasons = [];\n  if (beforeTests !== afterTests) reasons.push(\'test_count_mismatch\');\n  if (beforeMs.length + afterMs.length < 2 * minRuns) reasons.push(\'too_few_runs\');\n  if (beforeMs.length > 0 && afterMs.length > 0) {\n    if (Math.max(...afterMs) >= Math.min(...beforeMs)) reasons.push(\'ranges_overlap\');\n  }\n  return reasons;\n}\n',
      },
      {
        ten: ['Forgets to check test_count_mismatch', 'Quên kiểm số test không khớp'],
        ma: 'function verifySpeedupClaim(beforeMs, beforeTests, afterMs, afterTests, minRuns) {\n  const reasons = [];\n  if (beforeMs.length < minRuns || afterMs.length < minRuns) reasons.push(\'too_few_runs\');\n  if (beforeMs.length > 0 && afterMs.length > 0) {\n    if (Math.max(...afterMs) >= Math.min(...beforeMs)) reasons.push(\'ranges_overlap\');\n  }\n  return reasons;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Generate Mermaid dependency edges from a GitLab CI file',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'buildPipelineDiagramEdges',
    kieu: '(string[] stages, string[] jobNames, string[] jobStages, bool[] explicitNeeds, string[][] jobNeeds) -> string[]',
    kn: ['DAG', 'pipeline graph', 'lookup'],
    en: '<p>To keep the one-page Mermaid diagram in LabFlow\'s portfolio README aligned with <code>.gitlab-ci.yml</code>, you generate directed edges <code>"source -&gt; target"</code> directly from the parsed job list. This is a simplified diagram model of GitLab CI: it handles hidden template jobs and explicit <code>needs</code> (including empty <code>needs: []</code>), omits <code>include</code>, <code>extends</code>, and <code>rules</code>, and draws edges only from the nearest earlier runnable stage for jobs without <code>needs</code> (real GitLab makes a job without <code>needs</code> wait for every job in all earlier stages, including waits that no path in this diagram represents).</p><p>You receive <code>stages</code> (ordered list of distinct stage names) and four parallel arrays of equal length in file order:</p><ul><li><code>jobNames[i]</code>: distinct job name. In GitLab CI, any name starting with <code>"."</code> (such as <code>".node-template"</code>) is a <strong>hidden template job</strong> that does not run and must never appear in any edge.</li><li><code>jobStages[i]</code>: stage name of job <em>i</em> (always present in <code>stages</code>).</li><li><code>explicitNeeds[i]</code>: <code>true</code> if the job explicitly specifies <code>needs:</code>; <code>false</code> if <code>needs</code> is omitted.</li><li><code>jobNeeds[i]</code>: list of job names under <code>needs:</code> when <code>explicitNeeds[i]</code> is <code>true</code> (each listed name is a runnable non-hidden job in <code>jobNames</code>, and each name appears at most once), or <code>[]</code> when <code>explicitNeeds[i]</code> is <code>false</code>.</li></ul><p>For each runnable (non-hidden) job <em>i</em>:</p><ul><li>If <code>explicitNeeds[i]</code> is <code>true</code> and <code>jobNeeds[i]</code> is empty (<code>needs: []</code>), it starts immediately with <strong>no</strong> incoming edges.</li><li>If <code>explicitNeeds[i]</code> is <code>true</code> and <code>jobNeeds[i]</code> is non-empty, add <code>"dep -&gt; target"</code> for each job <code>dep</code> in <code>jobNeeds[i]</code>.</li><li>If <code>explicitNeeds[i]</code> is <code>false</code>, search backward through <code>stages</code> before <code>jobStages[i]</code> to find the <strong>nearest earlier stage with at least one runnable job</strong>, and add <code>"prev -&gt; target"</code> from every runnable job in that stage (if no earlier stage has a runnable job, add no edges).</li></ul><p>Return all edges ordered by target job\'s original index in <code>jobNames</code>, and within the same target by source job\'s original index in <code>jobNames</code>.</p>',
    vi: '<p>Để sơ đồ Mermaid một trang trong README hồ sơ LabFlow luôn khớp với <code>.gitlab-ci.yml</code>, bạn sinh danh sách cạnh có hướng <code>"source -&gt; target"</code> thẳng từ danh sách job đã đọc. Đây là mô hình vẽ sơ đồ rút gọn của GitLab CI: có xử lý job mẫu ẩn và <code>needs</code> khai tường minh (kể cả <code>needs: []</code> rỗng), bỏ qua <code>include</code>, <code>extends</code>, <code>rules</code>, và chỉ vẽ cạnh từ stage gần nhất cho job không khai <code>needs</code> (GitLab thật bắt job không khai <code>needs</code> chờ mọi job ở tất cả stage trước, kể cả những quan hệ chờ mà đường đi trên sơ đồ không thể hiện).</p><p>Bạn nhận <code>stages</code> (danh sách tên stage khác nhau theo đúng thứ tự) và bốn mảng song song cùng độ dài theo thứ tự trong tệp:</p><ul><li><code>jobNames[i]</code>: tên job khác nhau từng đôi một. Trong GitLab CI, tên bắt đầu bằng <code>"."</code> (như <code>".node-template"</code>) là <strong>job mẫu ẩn</strong>, không chạy và không bao giờ xuất hiện trong bất kỳ cạnh nào.</li><li><code>jobStages[i]</code>: tên stage của job <em>i</em> (luôn nằm trong <code>stages</code>).</li><li><code>explicitNeeds[i]</code>: <code>true</code> nếu job có khai khoá <code>needs:</code>; <code>false</code> nếu bỏ trống không khai <code>needs</code>.</li><li><code>jobNeeds[i]</code>: danh sách tên job trong <code>needs:</code> khi <code>explicitNeeds[i]</code> là <code>true</code> (mọi tên đều là job chạy được không ẩn có trong <code>jobNames</code>, mỗi tên chỉ xuất hiện một lần), hoặc <code>[]</code> khi <code>explicitNeeds[i]</code> là <code>false</code>.</li></ul><p>Với mỗi job chạy được (không ẩn) thứ <em>i</em>:</p><ul><li>Nếu <code>explicitNeeds[i]</code> là <code>true</code> và <code>jobNeeds[i]</code> rỗng (<code>needs: []</code>), job chạy ngay và <strong>không</strong> có cạnh đi vào.</li><li>Nếu <code>explicitNeeds[i]</code> là <code>true</code> và <code>jobNeeds[i]</code> không rỗng, thêm cạnh <code>"dep -&gt; target"</code> cho mỗi job <code>dep</code> trong <code>jobNeeds[i]</code>.</li><li>Nếu <code>explicitNeeds[i]</code> là <code>false</code>, dò ngược về trước trong <code>stages</code> kể từ trước <code>jobStages[i]</code> để tìm <strong>stage gần nhất có ít nhất một job chạy được</strong>, và thêm cạnh <code>"prev -&gt; target"</code> từ mọi job chạy được của stage đó (nếu không có stage nào trước đó có job chạy được thì không thêm cạnh).</li></ul><p>Trả về mọi cạnh sắp theo chỉ số gốc của job đích trong <code>jobNames</code>, và với cùng một job đích thì sắp theo chỉ số gốc của job nguồn trong <code>jobNames</code>.</p>',
    yc: [
      ['If <code>jobNames</code> is empty or no edges exist, return <code>[]</code>.', 'Nếu <code>jobNames</code> rỗng hoặc không có cạnh nào, trả về <code>[]</code>.'],
      ['Jobs in <code>jobNames</code> may appear in any order, not necessarily grouped by <code>stages</code>.', 'Các job trong <code>jobNames</code> có thể viết theo bất kỳ thứ tự nào, không nhất thiết xếp theo thứ tự <code>stages</code>.'],
      ['A stage that contains only hidden jobs (names starting with <code>"."</code>) counts as having <strong>zero</strong> runnable jobs.', 'Một stage chỉ chứa job ẩn (tên bắt đầu bằng <code>"."</code>) được tính là có <strong>0</strong> job chạy được.'],
      ['Format every edge with a single space on each side of <code>-&gt;</code>: <code>"source -&gt; target"</code>.', 'Định dạng mỗi cạnh với đúng một dấu cách hai bên <code>-&gt;</code>: <code>"source -&gt; target"</code>.'],
    ],
    goiY: [
      ['Map each stage name to its index in <code>stages</code>, and map each runnable job name to its index in <code>jobNames</code>.', 'Ánh xạ mỗi tên stage sang vị trí của nó trong <code>stages</code>, và mỗi tên job chạy được sang vị trí của nó trong <code>jobNames</code>.'],
      ['Group runnable job indices into buckets by stage index, preserving their original <code>jobNames</code> order.', 'Gom chỉ số các job chạy được vào từng nhóm theo chỉ số stage, giữ nguyên thứ tự gốc trong <code>jobNames</code>.'],
      ['For each runnable job <em>i</em>: if <code>explicitNeeds[i]</code> is <code>true</code>, map each name in <code>jobNeeds[i]</code> to its index and sort source indices ascending; otherwise scan backward from <code>stageIdx - 1</code> to find the first non-empty bucket.', 'Với mỗi job chạy được <em>i</em>: nếu <code>explicitNeeds[i]</code> là <code>true</code>, đổi từng tên trong <code>jobNeeds[i]</code> sang chỉ số nguồn rồi sắp tăng dần; ngược lại dò ngược từ <code>stageIdx - 1</code> để lấy nhóm không rỗng đầu tiên.'],
    ],
    loi: [
      ['Treating explicit <code>needs: []</code> (<code>explicitNeeds[i] === true</code> with empty <code>jobNeeds[i]</code>) as if <code>needs</code> were omitted: in GitLab CI, <code>needs: []</code> makes a job start immediately without waiting for prior stages.', 'Coi <code>needs: []</code> tường minh (<code>explicitNeeds[i] === true</code> với <code>jobNeeds[i]</code> rỗng) giống như bỏ qua <code>needs</code>: trong GitLab CI, <code>needs: []</code> cho job chạy ngay không chờ stage trước.'],
      ['Forgetting to filter out hidden template jobs starting with <code>"."</code>, which pollutes the diagram with non-running templates.', 'Quên lọc các job mẫu ẩn bắt đầu bằng <code>"."</code>, làm sơ đồ dính thêm các mẫu không hề chạy.'],
      ['Looking only at <code>stageIndex - 1</code> instead of skipping empty or template-only stages, or keeping explicit <code>needs</code> in their listed order instead of sorting by source index.', 'Chỉ nhìn vào <code>stageIndex - 1</code> mà không nhảy qua stage rỗng hay chỉ có job ẩn, hoặc giữ nguyên thứ tự liệt kê của <code>needs</code> thay vì sắp theo chỉ số nguồn.'],
    ],
    gt: [
      'Auto-generating pipeline edges directly from .gitlab-ci.yml keeps onboarding diagrams and handover docs accurate whenever someone adds a stage, introduces needs: [], or refactors jobs into hidden templates.',
      'Sinh cạnh sơ đồ trực tiếp từ .gitlab-ci.yml giúp tài liệu bàn giao luôn khớp thực tế mỗi khi đội thêm stage, bật needs: [] hay tách cấu hình ra job mẫu ẩn.',
    ],
    tns: [tn('hidden job', 'job mẫu ẩn'), tn('DAG needs', 'phụ thuộc needs dạng đồ thị')],
    dau: '/** Returns Mermaid edges "source -> target" ordered by target index then source index */\nfunction buildPipelineDiagramEdges(stages, jobNames, jobStages, explicitNeeds, jobNeeds) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function buildPipelineDiagramEdges(stages, jobNames, jobStages, explicitNeeds, jobNeeds) {\n  const stageIndex = new Map();\n  for (let s = 0; s < stages.length; s++) stageIndex.set(stages[s], s);\n  const jobIndex = new Map();\n  const byStage = Array.from({ length: stages.length }, () => []);\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    jobIndex.set(jobNames[i], i);\n    byStage[stageIndex.get(jobStages[i])].push(i);\n  }\n  const edges = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    const target = jobNames[i];\n    if (explicitNeeds[i]) {\n      const srcs = [];\n      for (const dep of jobNeeds[i]) {\n        if (jobIndex.has(dep)) srcs.push(jobIndex.get(dep));\n      }\n      srcs.sort((a, b) => a - b);\n      for (const sIdx of srcs) edges.push(jobNames[sIdx] + \' -> \' + target);\n    } else {\n      let s = stageIndex.get(jobStages[i]) - 1;\n      while (s >= 0 && byStage[s].length === 0) s--;\n      if (s >= 0) {\n        for (const sIdx of byStage[s]) edges.push(jobNames[sIdx] + \' -> \' + target);\n      }\n    }\n  }\n  return edges;\n}\n',
    cases: [
      {
        args: [
          ['test', 'build', 'scan', 'deploy'],
          ['test', 'build', 'scan', 'deploy'],
          ['test', 'build', 'scan', 'deploy'],
          [false, true, true, true],
          [[], ['test'], ['build'], ['scan']],
        ],
      },
      {
        args: [
          ['test', 'build', 'deploy'],
          ['test-22', 'test-24', 'build', 'docs-check'],
          ['test', 'test', 'build', 'build'],
          [false, false, false, true],
          [[], [], [], []],
        ],
      },
      {
        args: [
          ['test', 'prepare', 'build'],
          ['.node-base', 'unit', '.prep-only', 'docker'],
          ['test', 'test', 'prepare', 'build'],
          [false, false, false, false],
          [[], [], [], []],
        ],
      },
      { args: [['test', 'build'], [], [], [], []], an: true },
      {
        args: [
          ['prep', 'test', 'deploy'],
          ['.prep-tpl', 'deploy', 'test'],
          ['prep', 'deploy', 'test'],
          [false, false, false],
          [[], [], []],
        ],
        an: true,
      },
      {
        args: [
          ['test', 'build', 'deploy'],
          ['unit', 'smoke', 'release'],
          ['test', 'test', 'deploy'],
          [false, false, true],
          [[], [], ['smoke', 'unit']],
        ],
        an: true,
      },
      {
        args: [
          ['prep', 'test', 'verify', 'deploy'],
          ['.tpl', 'unit-22', 'unit-24', 'build-api', 'build-web'],
          ['prep', 'test', 'test', 'deploy', 'deploy'],
          [false, false, false, false, false],
          [[], [], [], [], []],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats explicit needs: [] as omitted needs and connects to previous stage', 'Coi needs: [] tường minh như bỏ qua needs nên nối với stage trước'],
        ma: 'function buildPipelineDiagramEdges(stages, jobNames, jobStages, explicitNeeds, jobNeeds) {\n  const stageIndex = new Map();\n  for (let s = 0; s < stages.length; s++) stageIndex.set(stages[s], s);\n  const jobIndex = new Map();\n  const byStage = Array.from({ length: stages.length }, () => []);\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    jobIndex.set(jobNames[i], i);\n    byStage[stageIndex.get(jobStages[i])].push(i);\n  }\n  const edges = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    if (jobNeeds[i].length > 0) {\n      const srcs = jobNeeds[i].map((d) => jobIndex.get(d)).sort((a, b) => a - b);\n      for (const sIdx of srcs) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    } else {\n      let s = stageIndex.get(jobStages[i]) - 1;\n      while (s >= 0 && byStage[s].length === 0) s--;\n      if (s >= 0) for (const sIdx of byStage[s]) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    }\n  }\n  return edges;\n}\n',
      },
      {
        ten: ['Does not skip hidden template jobs starting with a dot', 'Không bỏ qua các job mẫu ẩn bắt đầu bằng dấu chấm'],
        ma: 'function buildPipelineDiagramEdges(stages, jobNames, jobStages, explicitNeeds, jobNeeds) {\n  const stageIndex = new Map();\n  for (let s = 0; s < stages.length; s++) stageIndex.set(stages[s], s);\n  const jobIndex = new Map();\n  const byStage = Array.from({ length: stages.length }, () => []);\n  for (let i = 0; i < jobNames.length; i++) {\n    jobIndex.set(jobNames[i], i);\n    byStage[stageIndex.get(jobStages[i])].push(i);\n  }\n  const edges = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    if (explicitNeeds[i]) {\n      const srcs = jobNeeds[i].map((d) => jobIndex.get(d)).sort((a, b) => a - b);\n      for (const sIdx of srcs) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    } else {\n      let s = stageIndex.get(jobStages[i]) - 1;\n      while (s >= 0 && byStage[s].length === 0) s--;\n      if (s >= 0) for (const sIdx of byStage[s]) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    }\n  }\n  return edges;\n}\n',
      },
      {
        ten: ['Checks only stageIndex - 1 instead of nearest earlier non-empty stage', 'Chỉ kiểm stageIndex - 1 thay vì dò ngược tới stage không rỗng gần nhất'],
        ma: 'function buildPipelineDiagramEdges(stages, jobNames, jobStages, explicitNeeds, jobNeeds) {\n  const stageIndex = new Map();\n  for (let s = 0; s < stages.length; s++) stageIndex.set(stages[s], s);\n  const jobIndex = new Map();\n  const byStage = Array.from({ length: stages.length }, () => []);\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    jobIndex.set(jobNames[i], i);\n    byStage[stageIndex.get(jobStages[i])].push(i);\n  }\n  const edges = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    if (explicitNeeds[i]) {\n      const srcs = jobNeeds[i].map((d) => jobIndex.get(d)).sort((a, b) => a - b);\n      for (const sIdx of srcs) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    } else {\n      const s = stageIndex.get(jobStages[i]) - 1;\n      if (s >= 0) for (const sIdx of byStage[s]) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    }\n  }\n  return edges;\n}\n',
      },
      {
        ten: ['Keeps explicit needs in raw listed order instead of sorting by source index', 'Giữ nguyên thứ tự liệt kê của needs thay vì sắp theo chỉ số nguồn'],
        ma: 'function buildPipelineDiagramEdges(stages, jobNames, jobStages, explicitNeeds, jobNeeds) {\n  const stageIndex = new Map();\n  for (let s = 0; s < stages.length; s++) stageIndex.set(stages[s], s);\n  const byStage = Array.from({ length: stages.length }, () => []);\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    byStage[stageIndex.get(jobStages[i])].push(i);\n  }\n  const edges = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    if (jobNames[i].startsWith(\'.\')) continue;\n    if (explicitNeeds[i]) {\n      for (const dep of jobNeeds[i]) edges.push(dep + \' -> \' + jobNames[i]);\n    } else {\n      let s = stageIndex.get(jobStages[i]) - 1;\n      while (s >= 0 && byStage[s].length === 0) s--;\n      if (s >= 0) for (const sIdx of byStage[s]) edges.push(jobNames[sIdx] + \' -> \' + jobNames[i]);\n    }\n  }\n  return edges;\n}\n',
      },
    ],
  }),
]);
