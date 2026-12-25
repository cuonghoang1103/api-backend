/** JGC 9.4 — bảng đối chiếu và chọn nền tảng: tính phút chạy trên runner thuê và sàng lọc nền theo ràng buộc cứng. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-9-4-bang-doi-chieu', '9.4 Side-by-side table and choosing a platform', [
  bai({
    ten: 'Estimate monthly hosted runner minutes', kho: 'EASY', phut: 10, ham: 'monthlyHostedMinutes',
    kieu: '(int[] seconds, int[] branches, bool[] mainOnly, bool[] selfHosted, int prRuns, int mainRuns) -> int',
    kn: ['integer ceiling', 'filtering', 'cost modeling'],
    en: '<p>To estimate LabFlow’s monthly CI bill on a private repository, you measure how many seconds each job takes and decide which jobs run on provider-hosted runners versus your own self-hosted runner. Under a simplified per-job round-up billing model (matching GitHub Actions’ rule of rounding each hosted job up to the next whole minute and excluding self-hosted runners, while omitting runner size multipliers, storage fees, and retries), compute the total hosted compute minutes consumed in a month.</p><p>Each job <em>i</em> is described by four parallel arrays:</p><ul><li><code>seconds[i]</code>: duration in whole seconds of one run of one matrix branch (<code>0</code> to <code>3600</code>).</li><li><code>branches[i]</code>: number of matrix branches for job <em>i</em> (e.g., <code>2</code> for Node 22 and 24; at least <code>1</code>).</li><li><code>mainOnly[i]</code>: <code>true</code> if job <em>i</em> runs only on pushes to <code>main</code> (<code>mainRuns</code> times); <code>false</code> if it runs on both pull/merge requests and pushes to <code>main</code> (<code>prRuns + mainRuns</code> times).</li><li><code>selfHosted[i]</code>: <code>true</code> if job <em>i</em> runs on your own runner (consumes <code>0</code> hosted minutes); <code>false</code> if it runs on a provider-hosted runner.</li></ul><p>For each hosted matrix branch execution, a duration of <code>0</code> seconds bills <code>0</code> minutes, and any positive duration <code>s</code> seconds bills <code>ceil(s / 60)</code> whole minutes.</p>',
    vi: '<p>Để ước lượng hoá đơn CI mỗi tháng cho repo riêng của LabFlow, bạn đo số giây mỗi job chạy và chọn job nào chạy trên runner thuê của nhà cung cấp, job nào đưa về runner tự nuôi. Theo mô hình rút gọn làm tròn lên theo từng job (đúng luật GitHub Actions làm tròn lên phút nguyên cho từng job trên runner thuê và không tính phút cho self-hosted runner, đồng thời bỏ qua hệ số máy lớn, phí lưu trữ và lượt chạy lại), hãy tính tổng số phút chạy trên runner thuê trong một tháng.</p><p>Mỗi job <em>i</em> được mô tả bởi bốn mảng song song:</p><ul><li><code>seconds[i]</code>: thời lượng tính bằng giây nguyên của một nhánh ma trận trong một lượt chạy (từ <code>0</code> tới <code>3600</code>).</li><li><code>branches[i]</code>: số nhánh ma trận của job <em>i</em> (ví dụ <code>2</code> cho Node 22 và 24; ít nhất là <code>1</code>).</li><li><code>mainOnly[i]</code>: <code>true</code> nếu job <em>i</em> chỉ chạy khi push lên <code>main</code> (<code>mainRuns</code> lượt); <code>false</code> nếu chạy trên cả pull/merge request lẫn push lên <code>main</code> (<code>prRuns + mainRuns</code> lượt).</li><li><code>selfHosted[i]</code>: <code>true</code> nếu job <em>i</em> chạy trên runner của bạn (tốn <code>0</code> phút thuê); <code>false</code> nếu chạy trên runner nhà cung cấp cấp.</li></ul><p>Với mỗi lượt chạy của một nhánh trên runner thuê, thời lượng <code>0</code> giây tính <code>0</code> phút, còn mọi thời lượng dương <code>s</code> giây được làm tròn lên thành <code>ceil(s / 60)</code> phút nguyên.</p>',
    yc: [
      ['All four job arrays have the same length (up to 50). If they are empty, return <code>0</code>.', 'Cả bốn mảng job có cùng độ dài (tối đa 50). Nếu mảng rỗng, trả về <code>0</code>.'],
      ['<code>prRuns</code> and <code>mainRuns</code> are non-negative integers (at most <code>5000</code>), and <code>1 &lt;= branches[i] &lt;= 10</code>, so the total fits safely in a 32-bit integer.', '<code>prRuns</code> và <code>mainRuns</code> là số nguyên không âm (tối đa <code>5000</code>), và <code>1 &lt;= branches[i] &lt;= 10</code>, nên tổng luôn nằm gọn trong số nguyên 32-bit.'],
      ['Round up <strong>per individual branch execution</strong> before multiplying by <code>branches[i]</code> and run count: use exact integer ceiling <code>Math.floor((s + 59) / 60)</code> (or <code>0</code> when <code>s === 0</code>).', 'Làm tròn lên trên <strong>từng nhánh chạy riêng lẻ</strong> trước khi nhân với <code>branches[i]</code> và số lượt: dùng phép làm tròn lên nguyên chính xác <code>Math.floor((s + 59) / 60)</code> (bằng <code>0</code> khi <code>s === 0</code>).'],
    ],
    goiY: [
      ['Skip any job where <code>selfHosted[i]</code> is <code>true</code> because self-hosted runners do not consume hosted compute minutes.', 'Bỏ qua mọi job có <code>selfHosted[i]</code> là <code>true</code> vì self-hosted runner không trừ phút tính toán thuê.'],
      ['For each hosted job, compute <code>billedMins = Math.floor((seconds[i] + 59) / 60)</code> and <code>runs = mainOnly[i] ? mainRuns : prRuns + mainRuns</code>, then add <code>billedMins * branches[i] * runs</code>.', 'Với mỗi job thuê máy, tính <code>billedMins = Math.floor((seconds[i] + 59) / 60)</code> và <code>runs = mainOnly[i] ? mainRuns : prRuns + mainRuns</code>, rồi cộng <code>billedMins * branches[i] * runs</code>.'],
    ],
    loi: [
      ['Summing all seconds across jobs or matrix branches first and rounding up once at the end, which undercounts short jobs like <code>scan</code> (78s) and <code>deploy</code> (72s).', 'Cộng hết số giây của mọi job hoặc nhánh ma trận trước rồi mới làm tròn lên một lần ở cuối, làm thiếu phút ở các job ngắn như <code>scan</code> (78 giây) và <code>deploy</code> (72 giây).'],
      ['Forgetting that jobs with <code>mainOnly[i] === false</code> run on <code>main</code> pushes as well as pull requests (using <code>prRuns</code> instead of <code>prRuns + mainRuns</code>).', 'Quên rằng job có <code>mainOnly[i] === false</code> chạy cả khi push lên <code>main</code> chứ không chỉ trên PR (dùng <code>prRuns</code> thay vì <code>prRuns + mainRuns</code>).'],
      ['Charging hosted minutes for jobs with <code>selfHosted[i] === true</code>, or rounding down with <code>Math.floor(s / 60)</code>.', 'Tính luôn phút thuê cho job có <code>selfHosted[i] === true</code>, hoặc làm tròn xuống bằng <code>Math.floor(s / 60)</code>.'],
    ],
    gt: [
      'Run this estimate before committing to a CI plan or moving heavy jobs like matrix tests onto a self-hosted runner so the monthly bill never surprises the team.',
      'Chạy ước lượng này trước khi chốt gói CI hoặc chuyển các job nặng như test ma trận sang self-hosted runner để hoá đơn cuối tháng không làm cả đội bất ngờ.',
    ],
    tns: [tn('compute minutes', 'phút tính toán'), tn('self-hosted runner', 'runner tự host')],
    dau: '/** Returns total monthly provider-hosted minutes rounded up per hosted job branch execution */\nfunction monthlyHostedMinutes(seconds, branches, mainOnly, selfHosted, prRuns, mainRuns) {\n  // Write your solution here\n  return -1;\n}\n',
    giai: 'function monthlyHostedMinutes(seconds, branches, mainOnly, selfHosted, prRuns, mainRuns) {\n  let total = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    if (selfHosted[i]) continue;\n    const billedMins = seconds[i] === 0 ? 0 : Math.floor((seconds[i] + 59) / 60);\n    const runs = mainOnly[i] ? mainRuns : prRuns + mainRuns;\n    total += billedMins * branches[i] * runs;\n  }\n  return total;\n}\n',
    cases: [
      { args: [[144, 270, 78, 72], [2, 1, 1, 1], [false, true, true, true], [false, false, false, false], 200, 60] },
      { args: [[144, 270, 78, 72], [2, 1, 1, 1], [false, true, true, true], [true, false, false, true], 200, 60] },
      { args: [[60, 61, 1], [1, 2, 1], [false, true, false], [false, false, false], 10, 5] },
      { args: [[], [], [], [], 100, 50], an: true },
      { args: [[0, 120, 121], [3, 1, 2], [false, false, true], [false, false, false], 10, 0], an: true },
      { args: [[180, 300], [2, 1], [false, true], [true, true], 50, 20], an: true },
      { args: [[20, 20, 20, 65], [3, 2, 1, 1], [false, false, true, true], [false, false, false, false], 0, 10], an: true },
    ],
    saiMau: [
      {
        ten: ['Sums all hosted seconds first and rounds up once at the end', 'Cộng hết số giây trên runner thuê trước rồi mới làm tròn lên một lần'],
        ma: 'function monthlyHostedMinutes(seconds, branches, mainOnly, selfHosted, prRuns, mainRuns) {\n  let totalSec = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    if (selfHosted[i]) continue;\n    const runs = mainOnly[i] ? mainRuns : prRuns + mainRuns;\n    totalSec += seconds[i] * branches[i] * runs;\n  }\n  return totalSec === 0 ? 0 : Math.floor((totalSec + 59) / 60);\n}\n',
      },
      {
        ten: ['Counts self-hosted jobs as hosted minutes', 'Tính luôn phút cho job chạy trên self-hosted runner'],
        ma: 'function monthlyHostedMinutes(seconds, branches, mainOnly, selfHosted, prRuns, mainRuns) {\n  let total = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    const billedMins = seconds[i] === 0 ? 0 : Math.floor((seconds[i] + 59) / 60);\n    const runs = mainOnly[i] ? mainRuns : prRuns + mainRuns;\n    total += billedMins * branches[i] * runs;\n  }\n  return total;\n}\n',
      },
      {
        ten: ['Counts non-mainOnly jobs on prRuns only and misses mainRuns', 'Chỉ nhân job không mainOnly với prRuns mà quên lượt chạy trên main'],
        ma: 'function monthlyHostedMinutes(seconds, branches, mainOnly, selfHosted, prRuns, mainRuns) {\n  let total = 0;\n  for (let i = 0; i < seconds.length; i++) {\n    if (selfHosted[i]) continue;\n    const billedMins = seconds[i] === 0 ? 0 : Math.floor((seconds[i] + 59) / 60);\n    const runs = mainOnly[i] ? mainRuns : prRuns;\n    total += billedMins * branches[i] * runs;\n  }\n  return total;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Shortlist CI platforms by hard constraints first', kho: 'MEDIUM', phut: 16, ham: 'shortlistCiPlatforms',
    kieu: '(string[] platforms, string[][] caps, int[] maxSeats, int[][] scores, bool[] required, int teamSize, int[] weights) -> string[]',
    kn: ['constraint filtering', 'weighted scoring', 'multi-key sorting'],
    en: '<p>When writing an ADR to choose a CI platform for LabFlow, you filter by <strong>hard constraints</strong> first and compare weighted trade-offs only among the platforms that survive. Capabilities you have not checked yet (<code>"unknown"</code>) must never be treated as confirmed <code>"yes"</code> — they stay in the shortlist flagged with <code>" (?)"</code> so the team verifies them before signing a contract.</p><p>This is a simplified model of ADR platform screening: real choices also inspect pricing tiers, compliance contracts, and a pilot run. Given <code>platforms</code> (length <em>P</em>) with parallel arrays:</p><ul><li><code>caps[i]</code> (length <em>C</em>): capability status for constraint <em>c</em> — <code>"yes"</code>, <code>"no"</code>, or <code>"unknown"</code>.</li><li><code>maxSeats[i]</code>: seat cap for platform <em>i</em> (<code>0</code> means <strong>unlimited</strong>; a positive number means <code>teamSize &lt;= maxSeats[i]</code> is required).</li><li><code>scores[i]</code> (length <em>K</em>): non-negative integer scores on trade-off criteria.</li><li><code>required</code> (length <em>C</em>): <code>true</code> if constraint <em>c</em> is a hard constraint for this project; <code>false</code> constraints are ignored.</li><li><code>teamSize</code> (<code>&gt;= 1</code>) and <code>weights</code> (length <em>K</em>, non-negative integers): platform <em>i</em>’s weighted score is the sum of <code>scores[i][k] * weights[k]</code> (or <code>0</code> if <code>weights</code> is empty).</li></ul><p>Eliminate platform <em>i</em> if <code>maxSeats[i] &gt; 0 &amp;&amp; teamSize &gt; maxSeats[i]</code>, or if any constraint <em>c</em> with <code>required[c] === true</code> has <code>caps[i][c] === "no"</code>. Return the surviving platforms ordered by:</p><ul><li><strong>Confirmed</strong> platforms (every required constraint is <code>"yes"</code>, formatted as <code>platforms[i]</code>) come before <strong>needs-verification</strong> platforms (no required constraint is <code>"no"</code>, at least one required constraint is <code>"unknown"</code>, formatted as <code>platforms[i] + " (?)"</code>).</li><li>Within each group, higher weighted score comes first.</li><li>Ties in weighted score keep their original order in <code>platforms</code>.</li></ul>',
    vi: '<p>Khi viết ADR chọn nền CI cho LabFlow, bạn lọc theo <strong>ràng buộc cứng</strong> trước rồi mới so điểm đánh đổi trên những phương án còn lại. Các tính năng chưa kiểm chứng (<code>"unknown"</code>) không được coi là đã chắc chắn <code>"yes"</code> — chúng vẫn ở trong danh sách rút gọn nhưng gắn nhãn <code>" (?)"</code> để đội hỏi lại trước khi chốt hợp đồng.</p><p>Đây là mô hình rút gọn của bước sàng lọc nền tảng cho ADR; quyết định thật còn xem bảng giá, hợp đồng bảo mật và chạy thử trên một repo nhỏ. Cho <code>platforms</code> (độ dài <em>P</em>) cùng các mảng song song:</p><ul><li><code>caps[i]</code> (độ dài <em>C</em>): trạng thái đáp ứng ở ràng buộc <em>c</em> — <code>"yes"</code>, <code>"no"</code> hoặc <code>"unknown"</code>.</li><li><code>maxSeats[i]</code>: giới hạn số người của nền <em>i</em> (<code>0</code> nghĩa là <strong>không giới hạn</strong>; số dương nghĩa là cần <code>teamSize &lt;= maxSeats[i]</code>).</li><li><code>scores[i]</code> (độ dài <em>K</em>): các điểm nguyên không âm trên từng tiêu chí đánh đổi.</li><li><code>required</code> (độ dài <em>C</em>): <code>true</code> nếu ràng buộc <em>c</em> là ràng buộc cứng của dự án; các ràng buộc <code>false</code> được bỏ qua.</li><li><code>teamSize</code> (<code>&gt;= 1</code>) và <code>weights</code> (độ dài <em>K</em>, số nguyên không âm): tổng điểm có trọng số của nền <em>i</em> là tổng <code>scores[i][k] * weights[k]</code> (bằng <code>0</code> nếu <code>weights</code> rỗng).</li></ul><p>Loại nền <em>i</em> nếu <code>maxSeats[i] &gt; 0 &amp;&amp; teamSize &gt; maxSeats[i]</code>, hoặc tồn tại ràng buộc <em>c</em> có <code>required[c] === true</code> mà <code>caps[i][c] === "no"</code>. Trả về các nền còn lại theo thứ tự:</p><ul><li>Các nền <strong>đã xác nhận</strong> (mọi ràng buộc cứng đều là <code>"yes"</code>, ghi nguyên <code>platforms[i]</code>) đứng trước các nền <strong>cần hỏi lại</strong> (không có ràng buộc cứng nào là <code>"no"</code>, có ít nhất một ràng buộc cứng là <code>"unknown"</code>, ghi <code>platforms[i] + " (?)"</code>).</li><li>Trong cùng nhóm, nền có tổng điểm có trọng số cao hơn đứng trước.</li><li>Nếu bằng điểm nhau, giữ nguyên thứ tự ban đầu trong <code>platforms</code>.</li></ul>',
    yc: [
      ['If <code>platforms</code> is empty or every platform is eliminated, return <code>[]</code>.', 'Nếu <code>platforms</code> rỗng hoặc mọi nền đều bị loại, trả về <code>[]</code>.'],
      ['A platform with one required <code>"unknown"</code> and another required <code>"no"</code> must be <strong>eliminated</strong>, not flagged with <code>" (?)"</code>.', 'Một nền vừa có ràng buộc cứng <code>"unknown"</code> vừa có ràng buộc cứng <code>"no"</code> phải bị <strong>loại</strong>, không được giữ lại với nhãn <code>" (?)"</code>.'],
      ['<code>maxSeats[i] === 0</code> means unlimited seats; when <code>maxSeats[i] &gt; 0</code>, a team with <code>teamSize === maxSeats[i]</code> is allowed.', '<code>maxSeats[i] === 0</code> nghĩa là không giới hạn người; khi <code>maxSeats[i] &gt; 0</code>, đội có <code>teamSize === maxSeats[i]</code> vẫn hợp lệ.'],
      ['All scores are at most <code>100</code>, weights at most <code>100</code>, and <em>K</em> at most <code>50</code>, so weighted scores fit in a 32-bit integer.', 'Mọi điểm không quá <code>100</code>, trọng số không quá <code>100</code> và <em>K</em> không quá <code>50</code>, nên điểm có trọng số luôn gọn trong số nguyên 32-bit.'],
    ],
    goiY: [
      ['For each platform <em>i</em>, first check the seat cap (<code>maxSeats[i] &gt; 0 &amp;&amp; teamSize &gt; maxSeats[i]</code>), then scan all constraints <em>c</em> where <code>required[c]</code> is <code>true</code> to detect any <code>"no"</code> (eliminate) and any <code>"unknown"</code> (needs verification).', 'Với từng nền <em>i</em>, kiểm tra giới hạn số người trước (<code>maxSeats[i] &gt; 0 &amp;&amp; teamSize &gt; maxSeats[i]</code>), rồi quét mọi ràng buộc <em>c</em> có <code>required[c]</code> là <code>true</code> để xem có <code>"no"</code> (loại) hay <code>"unknown"</code> (cần hỏi lại) không.'],
      ['Keep confirmed and needs-verification candidates in separate lists (or attach a <code>tier</code> of 0 vs 1) and compute each survivor’s weighted score with a loop over <code>weights</code>.', 'Tách các nền đã xác nhận và cần hỏi lại thành hai nhóm (hoặc gắn <code>tier</code> 0 và 1) rồi tính điểm có trọng số bằng một vòng lặp qua <code>weights</code>.'],
      ['Sort by <code>tier</code> ascending, then <code>totalScore</code> descending, then original index ascending.', 'Sắp theo <code>tier</code> tăng dần, rồi <code>totalScore</code> giảm dần, rồi chỉ số ban đầu tăng dần.'],
    ],
    loi: [
      ['Treating <code>maxSeats[i] === 0</code> as zero seats instead of unlimited, which eliminates every unlimited platform.', 'Hiểu <code>maxSeats[i] === 0</code> là 0 chỗ thay vì không giới hạn, làm loại sạch mọi nền không giới hạn người.'],
      ['Sorting purely by weighted score and letting an unverified <code>" (?)"</code> platform rank above a confirmed one.', 'Chỉ sắp theo tổng điểm, để một nền chưa xác nhận <code>" (?)"</code> nhảy lên trước nền đã chắc chắn đáp ứng.'],
      ['Checking constraints where <code>required[c]</code> is <code>false</code>, or rejecting a team when <code>teamSize === maxSeats[i]</code>.', 'Kiểm luôn các ràng buộc có <code>required[c]</code> là <code>false</code>, hoặc loại nhầm đội có <code>teamSize === maxSeats[i]</code>.'],
    ],
    gt: [
      'Use this filter before drafting an architecture decision record so every rejected option cites the exact constraint it failed and every open vendor question is called out explicitly.',
      'Dùng bộ lọc này trước khi viết bản ghi quyết định kiến trúc (ADR) để mọi phương án bị loại đều chỉ rõ ràng buộc nào không đạt và mọi điểm chưa kiểm với nhà cung cấp đều được đánh dấu rõ ràng.',
    ],
    tns: [tn('hard constraint', 'ràng buộc cứng'), tn('trade-off', 'đánh đổi'), tn('ADR', 'bản ghi quyết định kiến trúc')],
    dau: '/** Returns surviving platforms: confirmed first, then " (?)" needs-verification, sorted by weighted score desc then input order */\nfunction shortlistCiPlatforms(platforms, caps, maxSeats, scores, required, teamSize, weights) {\n  // Write your solution here\n  return [];\n}\n',
    giai: "function shortlistCiPlatforms(platforms, caps, maxSeats, scores, required, teamSize, weights) {\n  const kept = [];\n  for (let i = 0; i < platforms.length; i++) {\n    if (maxSeats[i] > 0 && teamSize > maxSeats[i]) continue;\n    let rejected = false;\n    let unknown = false;\n    for (let c = 0; c < required.length; c++) {\n      if (!required[c]) continue;\n      if (caps[i][c] === 'no') {\n        rejected = true;\n        break;\n      }\n      if (caps[i][c] === 'unknown') unknown = true;\n    }\n    if (rejected) continue;\n    let total = 0;\n    for (let k = 0; k < weights.length; k++) total += scores[i][k] * weights[k];\n    kept.push({ i, tier: unknown ? 1 : 0, total, label: unknown ? platforms[i] + ' (?)' : platforms[i] });\n  }\n  kept.sort((a, b) => (a.tier - b.tier) || (b.total - a.total) || (a.i - b.i));\n  return kept.map((x) => x.label);\n}\n",
    cases: [
      {
        args: [
          ['GitHub.com Team', 'GitHub Enterprise Server', 'GitLab Self-Managed Premium', 'Jenkins (self-hosted)'],
          [['no', 'no', 'yes'], ['yes', 'unknown', 'no'], ['yes', 'yes', 'no'], ['yes', 'yes', 'no']],
          [0, 0, 0, 0],
          [[3, 5, 4], [4, 2, 5], [3, 4, 5], [5, 1, 2]],
          [true, true, false], 40, [6, 1, 1],
        ],
      },
      {
        args: [
          ['GitLab.com Free', 'GitHub.com Free', 'GitLab.com Premium'],
          [['yes'], ['yes'], ['yes']],
          [5, 0, 0],
          [[4, 5], [5, 4], [4, 5]],
          [true], 6, [1, 2],
        ],
      },
      {
        args: [
          ['GitLab CI', 'GitHub Actions', 'Jenkins'],
          [['yes'], ['yes'], ['yes']],
          [0, 0, 0],
          [[3, 4, 5], [3, 5, 4], [5, 1, 2]],
          [true], 5, [6, 1, 1],
        ],
      },
      { args: [[], [], [], [], [true], 5, [1]], an: true },
      {
        args: [
          ['Free-5', 'Free-4'],
          [['yes'], ['yes']],
          [5, 4],
          [[2], [5]],
          [true], 5, [1],
        ],
        an: true,
      },
      {
        args: [
          ['MixedFail', 'NonReqIgnore', 'UnkLow', 'UnkHigh'],
          [['unknown', 'no', 'yes'], ['yes', 'yes', 'unknown'], ['unknown', 'yes', 'no'], ['yes', 'unknown', 'no']],
          [0, 0, 0, 0],
          [[5], [1], [2], [4]],
          [true, true, false], 10, [1],
        ],
        an: true,
      },
      {
        args: [
          ['Alpha', 'Beta', 'Gamma'],
          [[], [], []],
          [3, 0, 5],
          [[], [], []],
          [], 5, [],
        ],
        an: true,
      },
      {
        args: [
          ['GitHub.com Free', 'GitLab.com Free'],
          [['no', 'yes'], ['yes', 'yes']],
          [0, 5],
          [[5], [5]],
          [true, false], 8, [1],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats maxSeats 0 as zero seats instead of unlimited', 'Coi maxSeats bằng 0 là 0 chỗ thay vì không giới hạn'],
        ma: "function shortlistCiPlatforms(platforms, caps, maxSeats, scores, required, teamSize, weights) {\n  const kept = [];\n  for (let i = 0; i < platforms.length; i++) {\n    if (teamSize > maxSeats[i]) continue;\n    let rejected = false, unknown = false;\n    for (let c = 0; c < required.length; c++) {\n      if (!required[c]) continue;\n      if (caps[i][c] === 'no') { rejected = true; break; }\n      if (caps[i][c] === 'unknown') unknown = true;\n    }\n    if (rejected) continue;\n    let total = 0;\n    for (let k = 0; k < weights.length; k++) total += scores[i][k] * weights[k];\n    kept.push({ i, tier: unknown ? 1 : 0, total, label: unknown ? platforms[i] + ' (?)' : platforms[i] });\n  }\n  kept.sort((a, b) => (a.tier - b.tier) || (b.total - a.total) || (a.i - b.i));\n  return kept.map((x) => x.label);\n}\n",
      },
      {
        ten: ['Sorts by weighted score alone without placing confirmed platforms first', 'Chỉ sắp theo điểm mà không xếp nền đã xác nhận lên trước nền cần hỏi lại'],
        ma: "function shortlistCiPlatforms(platforms, caps, maxSeats, scores, required, teamSize, weights) {\n  const kept = [];\n  for (let i = 0; i < platforms.length; i++) {\n    if (maxSeats[i] > 0 && teamSize > maxSeats[i]) continue;\n    let rejected = false, unknown = false;\n    for (let c = 0; c < required.length; c++) {\n      if (!required[c]) continue;\n      if (caps[i][c] === 'no') { rejected = true; break; }\n      if (caps[i][c] === 'unknown') unknown = true;\n    }\n    if (rejected) continue;\n    let total = 0;\n    for (let k = 0; k < weights.length; k++) total += scores[i][k] * weights[k];\n    kept.push({ i, total, label: unknown ? platforms[i] + ' (?)' : platforms[i] });\n  }\n  kept.sort((a, b) => (b.total - a.total) || (a.i - b.i));\n  return kept.map((x) => x.label);\n}\n",
      },
      {
        ten: ['Checks non-required constraints too instead of ignoring required[c] === false', 'Kiểm cả các ràng buộc không bắt buộc thay vì bỏ qua khi required[c] là false'],
        ma: "function shortlistCiPlatforms(platforms, caps, maxSeats, scores, required, teamSize, weights) {\n  const kept = [];\n  for (let i = 0; i < platforms.length; i++) {\n    if (maxSeats[i] > 0 && teamSize > maxSeats[i]) continue;\n    let rejected = false, unknown = false;\n    for (let c = 0; c < required.length; c++) {\n      if (caps[i][c] === 'no') { rejected = true; break; }\n      if (caps[i][c] === 'unknown') unknown = true;\n    }\n    if (rejected) continue;\n    let total = 0;\n    for (let k = 0; k < weights.length; k++) total += scores[i][k] * weights[k];\n    kept.push({ i, tier: unknown ? 1 : 0, total, label: unknown ? platforms[i] + ' (?)' : platforms[i] });\n  }\n  kept.sort((a, b) => (a.tier - b.tier) || (b.total - a.total) || (a.i - b.i));\n  return kept.map((x) => x.label);\n}\n",
      },
      {
        ten: ['Uses teamSize >= maxSeats[i] and rejects teams right at the seat limit', 'Dùng teamSize >= maxSeats[i] nên loại nhầm đội vừa đúng giới hạn chỗ'],
        ma: "function shortlistCiPlatforms(platforms, caps, maxSeats, scores, required, teamSize, weights) {\n  const kept = [];\n  for (let i = 0; i < platforms.length; i++) {\n    if (maxSeats[i] > 0 && teamSize >= maxSeats[i]) continue;\n    let rejected = false, unknown = false;\n    for (let c = 0; c < required.length; c++) {\n      if (!required[c]) continue;\n      if (caps[i][c] === 'no') { rejected = true; break; }\n      if (caps[i][c] === 'unknown') unknown = true;\n    }\n    if (rejected) continue;\n    let total = 0;\n    for (let k = 0; k < weights.length; k++) total += scores[i][k] * weights[k];\n    kept.push({ i, tier: unknown ? 1 : 0, total, label: unknown ? platforms[i] + ' (?)' : platforms[i] });\n  }\n  kept.sort((a, b) => (a.tier - b.tier) || (b.total - a.total) || (a.i - b.i));\n  return kept.map((x) => x.label);\n}\n",
      },
    ],
  }),
]);
