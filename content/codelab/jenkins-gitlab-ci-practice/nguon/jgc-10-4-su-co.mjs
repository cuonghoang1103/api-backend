/** JGC 10.4 — sổ tay sự cố CI: kiểm sổ hạn bí mật và phân loại lỗi build chập chờn do đụng cổng. */
import { bai, mod } from './_chung.mjs';

export default mod('jgc-10-4-su-co', '10.4 Runbook: five CI incidents', [
  bai({
    ten: 'Triage the CI secret expiry ledger',
    kho: 'EASY',
    phut: 10,
    ham: 'classifySecretLedger',
    kieu: '(int[] expiryMins, string[] owners, int nowMin) -> string[]',
    kn: ['threshold classification', 'boundary checks'],
    en: '<p>To prevent surprise <code>401 Unauthorized</code> outages on LabFlow pipelines, your team keeps a secret expiry ledger (names, owners, and expiry timestamps — never secret values). This is a simplified model of Runbook Card 3 and GitLab token expiration (which takes effect at 00:00 UTC on the expiry date).</p><p>Given parallel arrays <code>expiryMins</code> and <code>owners</code> plus the current time <code>nowMin</code> (a non-negative integer minute since a reference point), classify each secret in order. Using <code>1 day = 1440 minutes</code>:</p><ul><li>If <code>expiryMins[i] === -1</code>, the secret has no expiry set (like a default GitLab deploy token): base status is <code>NO_EXPIRY</code>.</li><li>Otherwise, let <code>remaining = expiryMins[i] - nowMin</code>:<ul><li><code>remaining &lt;= 0</code>: <code>EXPIRED</code></li><li><code>0 &lt; remaining &lt;= 14 * 1440</code> (20160): <code>ROTATE_NOW</code></li><li><code>14 * 1440 &lt; remaining &lt;= 90 * 1440</code> (129600): <code>SCHEDULE</code></li><li><code>remaining &gt; 90 * 1440</code>: <code>OK</code></li></ul></li><li>If <code>owners[i]</code> is the empty string <code>""</code>, append <code>:NO_OWNER</code> to the status (for example, <code>ROTATE_NOW:NO_OWNER</code> or <code>NO_EXPIRY:NO_OWNER</code>).</li></ul><p>Return the list of status strings in the same order as the input.</p>',
    vi: '<p>Để tránh cảnh pipeline LabFlow bất ngờ báo <code>401 Unauthorized</code>, đội giữ một sổ hạn bí mật (chỉ ghi tên, người giữ và mốc hết hạn — không bao giờ ghi giá trị). Đây là mô hình rút gọn của Thẻ 3 trong runbook và luật hết hạn token GitLab (hết hạn đúng 00:00 UTC của ngày ghi).</p><p>Cho hai mảng song song <code>expiryMins</code> và <code>owners</code> cùng thời điểm hiện tại <code>nowMin</code> (số phút nguyên không âm tính từ một mốc chung), hãy phân loại từng bí mật theo đúng thứ tự đầu vào. Quy ước <code>1 ngày = 1440 phút</code>:</p><ul><li>Nếu <code>expiryMins[i] === -1</code>, bí mật không đặt ngày hết hạn (như deploy token mặc định của GitLab): trạng thái gốc là <code>NO_EXPIRY</code>.</li><li>Ngược lại, đặt <code>remaining = expiryMins[i] - nowMin</code>:<ul><li><code>remaining &lt;= 0</code>: <code>EXPIRED</code></li><li><code>0 &lt; remaining &lt;= 14 * 1440</code> (20160): <code>ROTATE_NOW</code></li><li><code>14 * 1440 &lt; remaining &lt;= 90 * 1440</code> (129600): <code>SCHEDULE</code></li><li><code>remaining &gt; 90 * 1440</code>: <code>OK</code></li></ul></li><li>Nếu <code>owners[i]</code> là chuỗi rỗng <code>""</code>, nối thêm <code>:NO_OWNER</code> vào cuối trạng thái (ví dụ <code>ROTATE_NOW:NO_OWNER</code> hay <code>NO_EXPIRY:NO_OWNER</code>).</li></ul><p>Trả về mảng chuỗi trạng thái giữ nguyên thứ tự đầu vào.</p>',
    yc: [
      ['If <code>expiryMins</code> is empty, return <code>[]</code>.', 'Nếu <code>expiryMins</code> rỗng, trả về <code>[]</code>.'],
      ['Every non-negative <code>expiryMins[i]</code> is a valid timestamp; <code>-1</code> is the only sentinel meaning "no expiry set".', 'Mọi giá trị <code>expiryMins[i]</code> không âm đều là mốc thời gian hợp lệ; <code>-1</code> là giá trị duy nhất mang nghĩa "không đặt hạn".'],
      ['Boundaries are inclusive on the urgent side: <code>remaining === 0</code> is <code>EXPIRED</code>, <code>remaining === 20160</code> is <code>ROTATE_NOW</code>, and <code>remaining === 129600</code> is <code>SCHEDULE</code>.', 'Các mốc biên tính về phía khẩn hơn: <code>remaining === 0</code> là <code>EXPIRED</code>, <code>remaining === 20160</code> là <code>ROTATE_NOW</code>, và <code>remaining === 129600</code> là <code>SCHEDULE</code>.'],
      ['Always append <code>:NO_OWNER</code> when <code>owners[i] === ""</code>, regardless of the base status.', 'Luôn nối <code>:NO_OWNER</code> khi <code>owners[i] === ""</code>, bất kể trạng thái gốc là gì.'],
    ],
    goiY: [
      ['Check <code>expiryMins[i] === -1</code> first, before subtracting <code>nowMin</code>.', 'Kiểm <code>expiryMins[i] === -1</code> trước khi lấy hiệu với <code>nowMin</code>.'],
      ['Use exact integer constants <code>14 * 1440</code> (20160) and <code>90 * 1440</code> (129600) with <code>&lt;=</code> comparisons.', 'Dùng đúng hằng số nguyên <code>14 * 1440</code> (20160) và <code>90 * 1440</code> (129600) với phép so <code>&lt;=</code>.'],
      ['After picking the base status string, check <code>if (owners[i] === \'\') status += \':NO_OWNER\'</code>.', 'Sau khi chọn được trạng thái gốc, kiểm <code>if (owners[i] === \'\') status += \':NO_OWNER\'</code>.'],
    ],
    loi: [
      ['Forgetting to handle <code>-1</code> before computing <code>expiryMins[i] - nowMin</code>, which misclassifies non-expiring deploy tokens as <code>EXPIRED</code>.', 'Quên tách trường hợp <code>-1</code> trước khi tính <code>expiryMins[i] - nowMin</code>, làm deploy token không hạn bị báo nhầm là <code>EXPIRED</code>.'],
      ['Using <code>&lt;</code> instead of <code>&lt;=</code> at <code>0</code>, <code>20160</code>, or <code>129600</code>, which lets a token expiring right at 00:00 UTC slip past <code>EXPIRED</code>.', 'Dùng <code>&lt;</code> thay vì <code>&lt;=</code> ở các mốc <code>0</code>, <code>20160</code> hoặc <code>129600</code>, khiến token vừa chết lúc 00:00 UTC lọt khỏi nhóm <code>EXPIRED</code>.'],
      ['Skipping <code>:NO_OWNER</code> for <code>OK</code> or <code>NO_EXPIRY</code> entries, even though unowned secrets become future outages.', 'Bỏ qua <code>:NO_OWNER</code> cho mục <code>OK</code> hoặc <code>NO_EXPIRY</code>, dù bí mật vô chủ là mầm mống sự cố về sau.'],
    ],
    gt: [
      'Schedule this check in CI so expired, soon-to-expire, and unowned tokens surface in team alerts days before a morning deployment breaks.',
      'Đặt phép kiểm này chạy theo lịch trong CI để token đã hết hạn, sắp hết hạn hoặc không có người giữ hiện cảnh báo trước nhiều ngày, thay vì đợi sáng hôm sau deploy mới gãy.',
    ],
    tns: [
      { en: 'secret rotation', vi: 'xoay bí mật' },
      { en: 'deploy token', vi: 'token triển khai' },
    ],
    dau: '/** Classifies each secret in the expiry ledger using 1 day = 1440 minutes */\nfunction classifySecretLedger(expiryMins, owners, nowMin) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function classifySecretLedger(expiryMins, owners, nowMin) {\n  const DAY = 1440;\n  const out = [];\n  for (let i = 0; i < expiryMins.length; i++) {\n    let status;\n    if (expiryMins[i] === -1) {\n      status = \'NO_EXPIRY\';\n    } else {\n      const rem = expiryMins[i] - nowMin;\n      if (rem <= 0) status = \'EXPIRED\';\n      else if (rem <= 14 * DAY) status = \'ROTATE_NOW\';\n      else if (rem <= 90 * DAY) status = \'SCHEDULE\';\n      else status = \'OK\';\n    }\n    if (owners[i] === \'\') status += \':NO_OWNER\';\n    out.push(status);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [-1, 10000, 26000, 114000],
          ['ci-ops', 'release-team', '', 'infra-team'],
          10030,
        ],
      },
      {
        args: [
          [5000, 5001, 25160, 150000],
          ['platform', 'platform', 'platform', 'platform'],
          5000,
        ],
      },
      {
        args: [
          [-1, 200000],
          ['', ''],
          1000,
        ],
      },
      {
        args: [[], [], 1000],
        an: true,
      },
      {
        args: [
          [1000, 21160, 21161, 130600, 130601],
          ['ops', 'ops', 'ops', 'ops', 'ops'],
          1000,
        ],
        an: true,
      },
      {
        args: [
          [0, -1, 1440],
          ['', 'sec-ops', ''],
          0,
        ],
        an: true,
      },
      {
        args: [
          [999, 1000, 1001, 130600, 130601],
          ['', '', 'ops', '', ''],
          1000,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Does not handle -1 before subtracting nowMin', 'Không tách giá trị -1 trước khi trừ nowMin'],
        ma: 'function classifySecretLedger(expiryMins, owners, nowMin) {\n  const out = [];\n  for (let i = 0; i < expiryMins.length; i++) {\n    const rem = expiryMins[i] - nowMin;\n    let s = rem <= 0 ? \'EXPIRED\' : rem <= 20160 ? \'ROTATE_NOW\' : rem <= 129600 ? \'SCHEDULE\' : \'OK\';\n    if (owners[i] === \'\') s += \':NO_OWNER\';\n    out.push(s);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses < instead of <= on expiry boundaries', 'Dùng < thay vì <= ở các mốc biên hết hạn'],
        ma: 'function classifySecretLedger(expiryMins, owners, nowMin) {\n  const out = [];\n  for (let i = 0; i < expiryMins.length; i++) {\n    let s;\n    if (expiryMins[i] === -1) s = \'NO_EXPIRY\';\n    else {\n      const rem = expiryMins[i] - nowMin;\n      if (rem < 0) s = \'EXPIRED\';\n      else if (rem < 20160) s = \'ROTATE_NOW\';\n      else if (rem < 129600) s = \'SCHEDULE\';\n      else s = \'OK\';\n    }\n    if (owners[i] === \'\') s += \':NO_OWNER\';\n    out.push(s);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Omits :NO_OWNER on OK and NO_EXPIRY entries', 'Bỏ qua :NO_OWNER ở các mục OK và NO_EXPIRY'],
        ma: 'function classifySecretLedger(expiryMins, owners, nowMin) {\n  const out = [];\n  for (let i = 0; i < expiryMins.length; i++) {\n    let s;\n    if (expiryMins[i] === -1) s = \'NO_EXPIRY\';\n    else {\n      const rem = expiryMins[i] - nowMin;\n      if (rem <= 0) s = \'EXPIRED\';\n      else if (rem <= 20160) s = \'ROTATE_NOW\';\n      else if (rem <= 129600) s = \'SCHEDULE\';\n      else s = \'OK\';\n    }\n    if (owners[i] === \'\' && s !== \'OK\' && s !== \'NO_EXPIRY\') s += \':NO_OWNER\';\n    out.push(s);\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Separate port collisions from flaky and code failures',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'diagnoseBuildFailures',
    kieu: '(string[] commits, bool[] passed, int[][] intervals) -> string[]',
    kn: ['interval overlap', 'grouping', 'sorting'],
    en: '<p>Several LabFlow test builds failed on a shared runner host, and teammates are tempted to add blind retries. This is a simplified model of Runbook Card 5 (flaky builds): when two concurrent builds bind the same hardcoded port, the second fails with <code>EADDRINUSE</code> even though it passes alone, whereas port <code>0</code> lets the OS pick a free port safely.</p><p>You are given parallel arrays <code>commits</code>, <code>passed</code>, and <code>intervals</code> for recent test runs on one host. Run <em>i</em> tested commit <code>commits[i]</code>, succeeded when <code>passed[i]</code> is <code>true</code> (failed when <code>false</code>), and held port <code>port</code> during <code>[startSec, endSec]</code> where <code>intervals[i] = [startSec, endSec, port]</code> (<code>0 &lt;= startSec &lt; endSec</code>, <code>port &gt;= 0</code>).</p><p>Two different runs <em>i</em> and <em>j</em> (<code>i !== j</code>) <strong>collide on a port</strong> if both use the same positive port (<code>port_i &gt; 0</code> and <code>port_i === port_j</code>) and their intervals strictly overlap (<code>start_i &lt; end_j</code> and <code>start_j &lt; end_i</code>). Ignore commits whose runs all passed. For every commit <code>c</code> that has at least one failed run, assign the first matching diagnosis:</p><ul><li><code>PORT_COLLISION:&lt;c&gt;</code> — at least one <strong>failed</strong> run of <code>c</code> collided on a fixed port with any other run (passing or failing, same commit or another commit).</li><li><code>FLAKY:&lt;c&gt;</code> — no failed run of <code>c</code> had a port collision, and <code>c</code> also has at least one <strong>passing</strong> run.</li><li><code>CODE_FAIL:&lt;c&gt;</code> — every run of <code>c</code> failed and none had a fixed-port collision.</li></ul><p>Return all diagnoses ordered by category priority (<code>PORT_COLLISION</code> first, then <code>FLAKY</code>, then <code>CODE_FAIL</code>), and within the same category by commit ID in ascending ASCII order.</p>',
    vi: '<p>Nhiều lượt chạy test của LabFlow trên cùng một máy runner bị đỏ, và cả nhóm đang muốn bật retry cho mọi lỗi. Đây là mô hình rút gọn của Thẻ 5 trong runbook (build chập chờn): khi hai build chạy song song cùng mở một cổng cố định, build sau sẽ chết với <code>EADDRINUSE</code> dù chạy một mình thì xanh; còn cổng <code>0</code> để hệ điều hành tự chọn cổng trống nên không đụng nhau.</p><p>Cho các mảng song song <code>commits</code>, <code>passed</code> và <code>intervals</code> mô tả các lượt chạy gần đây trên cùng một máy. Lượt <em>i</em> kiểm commit <code>commits[i]</code>, xanh khi <code>passed[i]</code> là <code>true</code> (đỏ khi <code>false</code>), và giữ cổng <code>port</code> trong khoảng <code>[startSec, endSec]</code> với <code>intervals[i] = [startSec, endSec, port]</code> (<code>0 &lt;= startSec &lt; endSec</code>, <code>port &gt;= 0</code>).</p><p>Hai lượt khác nhau <em>i</em> và <em>j</em> (<code>i !== j</code>) <strong>đụng cổng</strong> nếu dùng chung một cổng dương (<code>port_i &gt; 0</code> và <code>port_i === port_j</code>) và hai khoảng thời gian chồng lên nhau hẳn (<code>start_i &lt; end_j</code> và <code>start_j &lt; end_i</code>). Bỏ qua những commit có mọi lượt đều xanh. Với mỗi commit <code>c</code> có ít nhất một lượt đỏ, gán chẩn đoán đầu tiên phù hợp:</p><ul><li><code>PORT_COLLISION:&lt;c&gt;</code> — có ít nhất một lượt <strong>đỏ</strong> của <code>c</code> bị đụng cổng cố định với một lượt khác (lượt kia có thể xanh hoặc đỏ, cùng commit hoặc khác commit).</li><li><code>FLAKY:&lt;c&gt;</code> — không lượt đỏ nào của <code>c</code> bị đụng cổng, và <code>c</code> có ít nhất một lượt <strong>xanh</strong>.</li><li><code>CODE_FAIL:&lt;c&gt;</code> — mọi lượt của <code>c</code> đều đỏ và không lượt nào đụng cổng cố định.</li></ul><p>Trả về danh sách kết quả xếp theo thứ tự ưu tiên nhóm (<code>PORT_COLLISION</code> trước, rồi <code>FLAKY</code>, cuối cùng <code>CODE_FAIL</code>), và trong cùng nhóm thì xếp mã commit tăng dần theo thứ tự mã ASCII.</p>',
    yc: [
      ['If <code>commits</code> is empty or no run failed, return <code>[]</code>.', 'Nếu <code>commits</code> rỗng hoặc không có lượt nào đỏ, trả về <code>[]</code>.'],
      ['Port <code>0</code> means the OS chose an ephemeral port, so runs with <code>port === 0</code> never collide.', 'Cổng <code>0</code> nghĩa là máy tự chọn cổng trống, nên các lượt có <code>port === 0</code> không bao giờ đụng cổng.'],
      ['Touching endpoints (<code>end_i === start_j</code>) do not overlap because the first build has already released the port.', 'Hai khoảng chỉ chạm đầu mút (<code>end_i === start_j</code>) không tính là chồng nhau vì build trước đã đóng cổng.'],
      ['A collision on a <strong>passing</strong> run of commit <code>c</code> does not make <code>c</code> a <code>PORT_COLLISION</code> unless a <strong>failed</strong> run of <code>c</code> also collided.', 'Một lượt <strong>xanh</strong> của commit <code>c</code> bị trùng cổng với lượt khác không biến <code>c</code> thành <code>PORT_COLLISION</code> trừ khi có lượt <strong>đỏ</strong> của <code>c</code> bị đụng cổng.'],
    ],
    goiY: [
      ['Group run indices by positive port (<code>port &gt; 0</code>). Within each port, sort runs by <code>startSec</code> ascending and track the largest <code>endSec</code> seen so far to find every colliding run.', 'Gom chỉ số các lượt chạy theo từng cổng dương (<code>port &gt; 0</code>). Trong mỗi cổng, sắp theo <code>startSec</code> tăng dần và giữ <code>endSec</code> lớn nhất đã gặp để đánh dấu mọi lượt bị đụng cổng.'],
      ['When <code>cur.start &lt; maxEnd</code>, mark <strong>both</strong> the current run and the run that achieved <code>maxEnd</code> as collided.', 'Khi <code>cur.start &lt; maxEnd</code>, đánh dấu đụng cổng cho <strong>cả</strong> lượt hiện tại lẫn lượt đang giữ <code>maxEnd</code>.'],
      ['Next, aggregate three booleans per commit: <code>hasFail</code>, <code>hasPass</code>, and <code>hasCollidingFail</code>. Split failing commits into three arrays, sort each by ASCII commit ID, and concatenate.', 'Sau đó gom ba cờ cho từng commit: <code>hasFail</code>, <code>hasPass</code> và <code>hasCollidingFail</code>. Chia các commit có lượt đỏ vào ba mảng, sắp mỗi mảng theo mã ASCII rồi nối lại.'],
    ],
    loi: [
      ['Treating <code>port === 0</code> as a shared fixed port, which falsely flags OS-assigned ephemeral ports as collisions.', 'Coi cổng <code>0</code> là cổng cố định dùng chung, làm các build dùng cổng máy tự chọn bị gắn oan là đụng cổng.'],
      ['Checking only collisions between two failed runs, which misses the typical case where Build A holds the port and passes while Build B fails with <code>EADDRINUSE</code>.', 'Chỉ xét va chạm giữa hai lượt cùng đỏ, bỏ sót trường hợp phổ biến nhất: Build A giữ cổng và xanh còn Build B chết vì <code>EADDRINUSE</code>.'],
      ['Using <code>&lt;=</code> instead of <code>&lt;</code> on interval endpoints, flagging sequential back-to-back runs as colliding.', 'Dùng <code>&lt;=</code> thay vì <code>&lt;</code> cho đầu mút khoảng thời gian, báo nhầm hai lượt chạy nối tiếp nhau là đụng cổng.'],
    ],
    gt: [
      'Use this triage before enabling CI retries: fix port isolation for shared-host collisions, investigate intermittent flakiness separately, and let genuine code failures stay red.',
      'Hãy phân loại kiểu này trước khi bật retry trên CI: sửa cách ly cổng cho lỗi đụng tài nguyên, điều tra riêng build chập chờn, còn lỗi code thật thì phải để đỏ.',
    ],
    tns: [
      { en: 'flaky build', vi: 'build chập chờn' },
      { en: 'ephemeral port', vi: 'cổng tạm do máy chọn' },
    ],
    dau: '/** Diagnoses failing commits into PORT_COLLISION, FLAKY, or CODE_FAIL */\nfunction diagnoseBuildFailures(commits, passed, intervals) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function diagnoseBuildFailures(commits, passed, intervals) {\n  const n = commits.length;\n  const collided = new Array(n).fill(false);\n  const byPort = new Map();\n  for (let i = 0; i < n; i++) {\n    const port = intervals[i][2];\n    if (port <= 0) continue;\n    if (!byPort.has(port)) byPort.set(port, []);\n    byPort.get(port).push({ idx: i, start: intervals[i][0], end: intervals[i][1] });\n  }\n  for (const list of byPort.values()) {\n    list.sort((a, b) => (a.start - b.start) || (a.end - b.end));\n    let maxEnd = -1;\n    let maxIdx = -1;\n    for (let i = 0; i < list.length; i++) {\n      const cur = list[i];\n      if (maxIdx !== -1 && cur.start < maxEnd) {\n        collided[cur.idx] = true;\n        collided[maxIdx] = true;\n      }\n      if (cur.end > maxEnd) {\n        maxEnd = cur.end;\n        maxIdx = cur.idx;\n      }\n    }\n  }\n  const stats = new Map();\n  for (let i = 0; i < n; i++) {\n    const c = commits[i];\n    if (!stats.has(c)) stats.set(c, { hasPass: false, hasFail: false, hasColFail: false });\n    const s = stats.get(c);\n    if (passed[i]) {\n      s.hasPass = true;\n    } else {\n      s.hasFail = true;\n      if (collided[i]) s.hasColFail = true;\n    }\n  }\n  const portCol = [];\n  const flaky = [];\n  const codeFail = [];\n  for (const [c, s] of stats.entries()) {\n    if (!s.hasFail) continue;\n    if (s.hasColFail) portCol.push(c);\n    else if (s.hasPass) flaky.push(c);\n    else codeFail.push(c);\n  }\n  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);\n  portCol.sort(cmp);\n  flaky.sort(cmp);\n  codeFail.sort(cmp);\n  return [\n    ...portCol.map((c) => \'PORT_COLLISION:\' + c),\n    ...flaky.map((c) => \'FLAKY:\' + c),\n    ...codeFail.map((c) => \'CODE_FAIL:\' + c),\n  ];\n}\n',
    cases: [
      {
        args: [
          ['c101', 'c102', 'c103'],
          [true, false, false],
          [[0, 20, 20410], [10, 25, 20410], [30, 50, 20410]],
        ],
      },
      {
        args: [
          ['c201', 'c201', 'c202', 'c203'],
          [false, true, false, true],
          [[0, 15, 0], [5, 20, 0], [5, 20, 0], [40, 50, 3000]],
        ],
      },
      {
        args: [
          ['c301', 'c302'],
          [true, false],
          [[0, 10, 3000], [10, 20, 3000]],
        ],
      },
      {
        args: [[], [], []],
        an: true,
      },
      {
        args: [
          ['c401', 'c402'],
          [true, true],
          [[0, 30, 3000], [5, 25, 3000]],
        ],
        an: true,
      },
      {
        args: [
          ['c501', 'c502', 'c501'],
          [true, false, false],
          [[0, 20, 3000], [10, 30, 3000], [50, 60, 3000]],
        ],
        an: true,
      },
      {
        args: [
          ['c602', 'c601', 'c601', 'c603', 'c603', 'c604'],
          [false, true, false, false, false, false],
          [[0, 20, 8080], [0, 20, 0], [10, 25, 8080], [100, 120, 9000], [110, 130, 9000], [10, 25, 0]],
        ],
        an: true,
      },
      {
        args: [
          ['c702', 'c701', 'c701', 'c703', 'c702'],
          [false, false, true, false, true],
          [[0, 20, 4000], [20, 30, 4000], [30, 50, 4000], [60, 70, 4000], [80, 90, 4000]],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats port 0 as a fixed shared port', 'Coi cổng 0 là cổng cố định dùng chung'],
        ma: 'function diagnoseBuildFailures(commits, passed, intervals) {\n  const n = commits.length;\n  const col = new Array(n).fill(false);\n  for (let i = 0; i < n; i++) {\n    for (let j = i + 1; j < n; j++) {\n      if (intervals[i][2] === intervals[j][2] && intervals[i][0] < intervals[j][1] && intervals[j][0] < intervals[i][1]) {\n        col[i] = true; col[j] = true;\n      }\n    }\n  }\n  const m = new Map();\n  for (let i = 0; i < n; i++) {\n    const c = commits[i];\n    if (!m.has(c)) m.set(c, { p: false, f: false, cf: false });\n    const s = m.get(c);\n    if (passed[i]) s.p = true; else { s.f = true; if (col[i]) s.cf = true; }\n  }\n  const a = [], b = [], d = [], cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);\n  for (const [c, s] of m) if (s.f) (s.cf ? a : s.p ? b : d).push(c);\n  return [...a.sort(cmp).map((c) => \'PORT_COLLISION:\' + c), ...b.sort(cmp).map((c) => \'FLAKY:\' + c), ...d.sort(cmp).map((c) => \'CODE_FAIL:\' + c)];\n}\n',
      },
      {
        ten: ['Uses <= on interval endpoints so back-to-back runs collide', 'Dùng <= ở đầu mút nên hai lượt nối tiếp bị tính là đụng cổng'],
        ma: 'function diagnoseBuildFailures(commits, passed, intervals) {\n  const n = commits.length;\n  const col = new Array(n).fill(false);\n  for (let i = 0; i < n; i++) {\n    if (intervals[i][2] <= 0) continue;\n    for (let j = i + 1; j < n; j++) {\n      if (intervals[i][2] === intervals[j][2] && intervals[i][0] <= intervals[j][1] && intervals[j][0] <= intervals[i][1]) {\n        col[i] = true; col[j] = true;\n      }\n    }\n  }\n  const m = new Map();\n  for (let i = 0; i < n; i++) {\n    const c = commits[i];\n    if (!m.has(c)) m.set(c, { p: false, f: false, cf: false });\n    const s = m.get(c);\n    if (passed[i]) s.p = true; else { s.f = true; if (col[i]) s.cf = true; }\n  }\n  const a = [], b = [], d = [], cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);\n  for (const [c, s] of m) if (s.f) (s.cf ? a : s.p ? b : d).push(c);\n  return [...a.sort(cmp).map((c) => \'PORT_COLLISION:\' + c), ...b.sort(cmp).map((c) => \'FLAKY:\' + c), ...d.sort(cmp).map((c) => \'CODE_FAIL:\' + c)];\n}\n',
      },
      {
        ten: ['Only checks collisions between two failed runs', 'Chỉ kiểm va chạm giữa hai lượt cùng đỏ'],
        ma: 'function diagnoseBuildFailures(commits, passed, intervals) {\n  const n = commits.length;\n  const col = new Array(n).fill(false);\n  for (let i = 0; i < n; i++) {\n    if (passed[i] || intervals[i][2] <= 0) continue;\n    for (let j = i + 1; j < n; j++) {\n      if (!passed[j] && intervals[i][2] === intervals[j][2] && intervals[i][0] < intervals[j][1] && intervals[j][0] < intervals[i][1]) {\n        col[i] = true; col[j] = true;\n      }\n    }\n  }\n  const m = new Map();\n  for (let i = 0; i < n; i++) {\n    const c = commits[i];\n    if (!m.has(c)) m.set(c, { p: false, f: false, cf: false });\n    const s = m.get(c);\n    if (passed[i]) s.p = true; else { s.f = true; if (col[i]) s.cf = true; }\n  }\n  const a = [], b = [], d = [], cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);\n  for (const [c, s] of m) if (s.f) (s.cf ? a : s.p ? b : d).push(c);\n  return [...a.sort(cmp).map((c) => \'PORT_COLLISION:\' + c), ...b.sort(cmp).map((c) => \'FLAKY:\' + c), ...d.sort(cmp).map((c) => \'CODE_FAIL:\' + c)];\n}\n',
      },
    ],
  }),
]);
