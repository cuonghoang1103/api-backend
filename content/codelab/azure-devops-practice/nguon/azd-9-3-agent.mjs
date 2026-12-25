/** Azure DevOps 9.3 — chọn agent tự host đủ demands và mô phỏng lịch chạy parallel jobs theo hai hạn mức riêng. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-9-3-agent', '9.3 Agents and agent pools', [
  bai({
    ten: 'Which self-hosted agents can take the job?',
    kho: 'EASY',
    phut: 12,
    ham: 'eligiblePoolAgents',
    kieu: '(string[] agentNames, bool[] agentOnline, string[][] agentCaps, string[] demands) -> string[]',
    kn: ['string parsing', 'filtering', 'case-insensitive lookup'],
    en: '<p>In LabFlow, the <code>MigrateDb</code> job targets the self-hosted pool <code>labflow-vnet</code> with demands such as <code>Agent.OS -equals Linux</code> and <code>psql</code>. When a job stays queued, you check which agents in the pool are online and satisfy every demand. This is a simplified model of Azure Pipelines agent matching (ignoring job locks and built-in agent version checks, while keeping the real <code>exists</code> and <code>-equals</code> demand rules).</p><p>You are given parallel lists for the agents in a pool: <code>agentNames</code>, <code>agentOnline</code> (<code>true</code> if the agent is online and available, <code>false</code> if offline), and <code>agentCaps</code> (where <code>agentCaps[i]</code> lists agent <em>i</em>’s capabilities as <code>"Key=Value"</code> strings), plus a list of job <code>demands</code>. Return the names of all eligible agents in their original order.</p><ul><li>A demand containing <code>" -equals "</code> (split on the first occurrence into <code>Name</code> and <code>Value</code>) requires the agent to have a capability whose key matches <code>Name</code> and whose value matches <code>Value</code>, both case-insensitively.</li><li>Any other demand is an <code>exists</code> check: the agent only needs a capability whose key matches the demand string case-insensitively, with any value.</li><li>An agent is eligible if <code>agentOnline[i]</code> is <code>true</code> and it satisfies <strong>every</strong> demand in <code>demands</code>.</li></ul>',
    vi: '<p>Ở LabFlow, job <code>MigrateDb</code> chạy trên pool tự host <code>labflow-vnet</code> với các demand như <code>Agent.OS -equals Linux</code> và <code>psql</code>. Khi job cứ xếp hàng, bạn cần kiểm xem những agent nào trong pool đang online và đáp ứng đủ mọi demand. Đây là mô hình rút gọn của cơ chế khớp agent trong Azure Pipelines (bỏ qua trạng thái bận và kiểm tra phiên bản agent, giữ nguyên hai phép <code>exists</code> và <code>-equals</code> thật).</p><p>Bạn được cho các mảng song song mô tả agent trong pool: <code>agentNames</code>, <code>agentOnline</code> (<code>true</code> nếu agent đang online và sẵn sàng, <code>false</code> nếu offline), và <code>agentCaps</code> (<code>agentCaps[i]</code> là danh sách capability của agent <em>i</em> ở dạng <code>"Key=Value"</code>), cùng mảng <code>demands</code> của job. Trả về tên tất cả agent đủ điều kiện theo đúng thứ tự ban đầu.</p><ul><li>Một demand chứa <code>" -equals "</code> (tách ở lần xuất hiện đầu tiên thành <code>Name</code> và <code>Value</code>) đòi agent có capability trùng tên <code>Name</code> và trùng giá trị <code>Value</code>, cả hai đều không phân biệt hoa thường.</li><li>Mọi demand khác là phép <code>exists</code>: agent chỉ cần có capability trùng tên với chuỗi demand (không phân biệt hoa thường), giá trị gì cũng được.</li><li>Agent đủ điều kiện khi <code>agentOnline[i]</code> là <code>true</code> và thoả <strong>tất cả</strong> phần tử trong <code>demands</code>.</li></ul>',
    yc: [
      ['<code>agentNames</code>, <code>agentOnline</code>, and <code>agentCaps</code> have the same length. If they are empty, return <code>[]</code>.', '<code>agentNames</code>, <code>agentOnline</code> và <code>agentCaps</code> có cùng độ dài. Nếu rỗng, trả về <code>[]</code>.'],
      ['If <code>demands</code> is empty, every online agent is eligible.', 'Nếu <code>demands</code> rỗng, mọi agent đang online đều đủ điều kiện.'],
      ['Each capability has a non-empty key and value separated by the first <code>=</code> (the value itself may contain <code>=</code>). Within one agent, capability keys are unique ignoring case.', 'Mỗi capability có tên và giá trị khác rỗng, tách nhau ở dấu <code>=</code> đầu tiên (giá trị có thể chứa thêm <code>=</code>). Trong cùng một agent, tên capability không lặp lại nếu bỏ qua hoa thường.'],
    ],
    goiY: [
      ['Parse each agent’s <code>"Key=Value"</code> list into a map from <code>key.toLowerCase()</code> to <code>value.toLowerCase()</code> using <code>indexOf(\'=\')</code> so extra <code>=</code> signs stay inside the value.', 'Đổi danh sách <code>"Key=Value"</code> của từng agent thành một map từ <code>key.toLowerCase()</code> tới <code>value.toLowerCase()</code> bằng <code>indexOf(\'=\')</code> để các dấu <code>=</code> phía sau vẫn nằm trong giá trị.'],
      ['For each demand, check <code>indexOf(\' -equals \')</code>: if found, verify the key exists and its lowercased value matches; otherwise just check that the lowercased key exists.', 'Với mỗi demand, kiểm tra <code>indexOf(\' -equals \')</code>: nếu có thì kiểm tên tồn tại và giá trị (viết thường) khớp; nếu không thì chỉ cần kiểm tên (viết thường) tồn tại.'],
    ],
    loi: [
      ['Checking demands without skipping offline agents (<code>agentOnline[i] === false</code>).', 'Kiểm tra demand nhưng quên bỏ qua các agent đang offline (<code>agentOnline[i] === false</code>).'],
      ['Using <code>cap.split(\'=\')</code> without rejoining: a value like <code>PG_OPTS=sslmode=require</code> gets truncated to <code>sslmode</code>.', 'Dùng <code>cap.split(\'=\')</code> mà không nối lại: giá trị như <code>PG_OPTS=sslmode=require</code> sẽ bị cắt mất phần sau thành <code>sslmode</code>.'],
      ['Using case-sensitive comparisons or returning an agent when only <em>some</em> demands match instead of <em>all</em>.', 'So sánh phân biệt chữ hoa chữ thường, hoặc nhận agent khi chỉ khớp <em>một vài</em> demand thay vì <em>tất cả</em>.'],
    ],
    gt: [
      'When a self-hosted job sits queued in Azure Pipelines, inspecting agent online status and capabilities against job demands is the fastest way to tell whether a machine is down or simply needs a missing tool or user capability.',
      'Khi một job tự host bị kẹt ở hàng đợi trong Azure Pipelines, đối chiếu trạng thái online và bảng capabilities của agent với demands của job là cách nhanh nhất để biết máy đang tắt hay chỉ thiếu công cụ hoặc user capability.',
    ],
    tns: [
      tn('agent pool', 'nhóm agent'),
      tn('demands', 'yêu cầu của job'),
      tn('capabilities', 'năng lực của agent'),
    ],
    dau: '/** Returns names of online agents matching all job demands, in original order */\nfunction eligiblePoolAgents(agentNames, agentOnline, agentCaps, demands) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function eligiblePoolAgents(agentNames, agentOnline, agentCaps, demands) {\n  const parsedDemands = demands.map((d) => {\n    const idx = d.indexOf(\' -equals \');\n    if (idx === -1) return { key: d.toLowerCase(), val: null };\n    return { key: d.slice(0, idx).toLowerCase(), val: d.slice(idx + 9).toLowerCase() };\n  });\n  const result = [];\n  for (let i = 0; i < agentNames.length; i++) {\n    if (!agentOnline[i]) continue;\n    const caps = new Map();\n    for (const entry of agentCaps[i]) {\n      const eq = entry.indexOf(\'=\');\n      caps.set(entry.slice(0, eq).toLowerCase(), entry.slice(eq + 1).toLowerCase());\n    }\n    let ok = true;\n    for (const dem of parsedDemands) {\n      if (!caps.has(dem.key)) { ok = false; break; }\n      if (dem.val !== null && caps.get(dem.key) !== dem.val) { ok = false; break; }\n    }\n    if (ok) result.push(agentNames[i]);\n  }\n  return result;\n}\n',
    cases: [
      {
        args: [
          ['vm-agent-01', 'vm-agent-02', 'vm-agent-03'],
          [true, true, false],
          [
            ['Agent.OS=Linux', 'psql=/usr/bin/psql', 'Node=22'],
            ['Agent.OS=Linux', 'Node=22'],
            ['Agent.OS=Linux', 'psql=/usr/bin/psql'],
          ],
          ['Agent.OS -equals Linux', 'psql'],
        ],
      },
      {
        args: [
          ['vm-agent-01', 'vm-agent-02', 'vm-agent-03'],
          [false, true, true],
          [['Agent.OS=Linux'], ['Agent.OS=Linux'], ['Agent.OS=Windows']],
          [],
        ],
      },
      {
        args: [
          ['vm-agent-01', 'vm-agent-02'],
          [true, true],
          [['Agent.OS=Linux', 'PSQL=/usr/bin/psql'], ['Agent.OS=Windows', 'psql=C:\\psql.exe']],
          ['agent.os -equals linux', 'psql'],
        ],
      },
      {
        args: [[], [], [], ['psql']],
        an: true,
      },
      {
        args: [
          ['vm-vnet-a', 'vm-vnet-b', 'vm-vnet-c'],
          [true, true, true],
          [
            ['Agent.OS=Linux', 'PG_OPTS=sslmode=require'],
            ['Agent.OS=Linux', 'PG_OPTS=sslmode=disable'],
            ['Agent.OS=Linux', 'PG_OPTS=sslmode'],
          ],
          ['PG_OPTS -equals sslmode=require'],
        ],
        an: true,
      },
      {
        args: [
          ['vm-a', 'vm-b', 'vm-c'],
          [true, true, false],
          [
            ['Agent.OS=Linux'],
            ['psql=/usr/bin/psql'],
            ['Agent.OS=Linux', 'psql=/usr/bin/psql'],
          ],
          ['Agent.OS -equals Linux', 'psql'],
        ],
        an: true,
      },
      {
        args: [
          ['vm-03', 'vm-01', 'vm-02'],
          [true, true, true],
          [
            ['Agent.OS=Linux', 'Zone=private-a', 'psql=16'],
            ['Agent.OS=Linux', 'Zone=private-b', 'psql=16'],
            ['Agent.OS=Linux', 'Zone=private-a', 'psql=15'],
          ],
          ['Zone -equals PRIVATE-A', 'PSQL'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores agentOnline and returns offline agents', 'Bỏ qua agentOnline và trả về cả agent đang offline'],
        ma: 'function eligiblePoolAgents(agentNames, agentOnline, agentCaps, demands) {\n  const parsed = demands.map((d) => {\n    const idx = d.indexOf(\' -equals \');\n    return idx === -1 ? { k: d.toLowerCase(), v: null } : { k: d.slice(0, idx).toLowerCase(), v: d.slice(idx + 9).toLowerCase() };\n  });\n  const out = [];\n  for (let i = 0; i < agentNames.length; i++) {\n    const m = new Map();\n    for (const c of agentCaps[i]) { const e = c.indexOf(\'=\'); m.set(c.slice(0, e).toLowerCase(), c.slice(e + 1).toLowerCase()); }\n    if (parsed.every((d) => m.has(d.k) && (d.v === null || m.get(d.k) === d.v))) out.push(agentNames[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses case-sensitive capability comparison', 'So sánh capability có phân biệt hoa thường'],
        ma: 'function eligiblePoolAgents(agentNames, agentOnline, agentCaps, demands) {\n  const out = [];\n  for (let i = 0; i < agentNames.length; i++) {\n    if (!agentOnline[i]) continue;\n    const m = new Map();\n    for (const c of agentCaps[i]) { const e = c.indexOf(\'=\'); m.set(c.slice(0, e), c.slice(e + 1)); }\n    const ok = demands.every((d) => {\n      const idx = d.indexOf(\' -equals \');\n      if (idx === -1) return m.has(d);\n      return m.get(d.slice(0, idx)) === d.slice(idx + 9);\n    });\n    if (ok) out.push(agentNames[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Splits capability on = and drops extra = in values', 'Tách capability bằng split("=") làm mất dấu = trong giá trị'],
        ma: 'function eligiblePoolAgents(agentNames, agentOnline, agentCaps, demands) {\n  const out = [];\n  for (let i = 0; i < agentNames.length; i++) {\n    if (!agentOnline[i]) continue;\n    const m = new Map();\n    for (const c of agentCaps[i]) { const [k, v] = c.split(\'=\'); m.set(k.toLowerCase(), v.toLowerCase()); }\n    const ok = demands.every((d) => {\n      const idx = d.indexOf(\' -equals \');\n      if (idx === -1) return m.has(d.toLowerCase());\n      return m.get(d.slice(0, idx).toLowerCase()) === d.slice(idx + 9).toLowerCase();\n    });\n    if (ok) out.push(agentNames[i]);\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'How long does the pipeline run with limited parallel jobs?',
    kho: 'MEDIUM',
    phut: 18,
    ham: 'schedulePipelineRun',
    kieu: '(int[] durations, bool[] isSelfHosted, int[][] deps, int hostedSlots, int selfHostedSlots) -> int[]',
    kn: ['simulation', 'dependency graph', 'scheduling'],
    en: '<p>Azure Pipelines enforces parallel job limits separately for Microsoft-hosted and self-hosted agents. In LabFlow, <code>Lint</code>, <code>Test</code>, and <code>Package</code> run on Microsoft-hosted agents (which count toward the 1,800-minute monthly quota on the free tier for private projects; paid Microsoft-hosted jobs have no monthly minute limit), while <code>MigrateDb</code> and <code>Smoke</code> run on self-hosted agents in <code>labflow-vnet</code> (which do not consume hosted minutes). This is a simplified deterministic scheduler: it ignores agent pickup delay, retries, and per-job timeouts (such as the 60-minute cap on the free tier for private projects, or 360 minutes on paid hosted jobs), while keeping separate hosted/self-hosted slot pools and job dependencies. Real Azure Pipelines dispatches jobs in the order they enter the queue; this exercise picks the smallest ready index so the result is deterministic.</p><p>You are given <code>n</code> jobs indexed <code>0</code> to <code>n - 1</code>: <code>durations[i]</code> is job <em>i</em>’s duration in whole minutes (<code>&gt;= 1</code>), <code>isSelfHosted[i]</code> is <code>false</code> for Microsoft-hosted or <code>true</code> for self-hosted, and <code>deps[i]</code> lists the indices of jobs that must finish before job <em>i</em> can start. Given <code>hostedSlots</code> and <code>selfHostedSlots</code> (both <code>&gt;= 0</code>), simulate the run and return <code>[totalMinutes, hostedMinutes]</code>:</p><ul><li><code>totalMinutes</code>: wall-clock minutes from time <code>0</code> until all jobs finish.</li><li><code>hostedMinutes</code>: sum of <code>durations[i]</code> for all Microsoft-hosted jobs (<code>isSelfHosted[i] === false</code>).</li></ul><p>Simulation rules:</p><ul><li>At time <code>t</code> (starting at <code>t = 0</code>), a job is <em>ready</em> if it has not started and every job in <code>deps[i]</code> has finished at or before <code>t</code>.</li><li>While a Microsoft-hosted slot is free and at least one Microsoft-hosted job is ready, start the ready Microsoft-hosted job with the <strong>smallest index</strong>. Do the same independently for self-hosted slots and ready self-hosted jobs.</li><li>When no more ready jobs can start at <code>t</code>: if all jobs are finished, stop; if at least one job is running, advance <code>t</code> to the earliest finish time among running jobs, free all slots of jobs finishing at <code>t</code>, and repeat.</li><li>If no jobs are running while unfinished jobs remain (for example, a hosted job needs a slot when <code>hostedSlots === 0</code>), the run is stuck in the queue forever — return <code>[-1, -1]</code>.</li></ul>',
    vi: '<p>Azure Pipelines tính hạn mức parallel job riêng cho hai nhóm: agent Microsoft-hosted và agent tự host. Ở LabFlow, <code>Lint</code>, <code>Test</code> và <code>Package</code> chạy trên máy Microsoft (tính vào hạn mức 1.800 phút/tháng ở gói miễn phí cho project private; job Microsoft-hosted trả phí không giới hạn phút hằng tháng), còn <code>MigrateDb</code> và <code>Smoke</code> chạy trên máy tự host trong <code>labflow-vnet</code> (không tính vào phút Microsoft-hosted). Đây là mô hình lập lịch rút gọn: bỏ qua độ trễ nhận job, chạy lại và giới hạn thời lượng mỗi job (trần 60 phút/job chỉ áp dụng cho gói miễn phí của project private; job hosted trả phí tối đa 360 phút/job), giữ nguyên hai nhóm slot riêng và quan hệ phụ thuộc giữa các job. Azure Pipelines thật xếp hàng theo thứ tự job vào hàng đợi; bài này dùng chỉ số nhỏ nhất để kết quả tất định.</p><p>Cho <code>n</code> job đánh số từ <code>0</code> tới <code>n - 1</code>: <code>durations[i]</code> là thời lượng nguyên theo phút của job <em>i</em> (<code>&gt;= 1</code>), <code>isSelfHosted[i]</code> là <code>false</code> nếu chạy trên Microsoft-hosted hoặc <code>true</code> nếu chạy tự host, và <code>deps[i]</code> là danh sách chỉ số các job phải xong trước khi job <em>i</em> được bắt đầu. Cho <code>hostedSlots</code> và <code>selfHostedSlots</code> (đều <code>&gt;= 0</code>), hãy mô phỏng và trả về <code>[totalMinutes, hostedMinutes]</code>:</p><ul><li><code>totalMinutes</code>: tổng thời gian đồng hồ từ phút <code>0</code> tới khi mọi job xong.</li><li><code>hostedMinutes</code>: tổng <code>durations[i]</code> của các job chạy Microsoft-hosted (<code>isSelfHosted[i] === false</code>).</li></ul><p>Quy tắc mô phỏng:</p><ul><li>Ở mốc thời gian <code>t</code> (bắt đầu từ <code>t = 0</code>), một job là <em>sẵn sàng</em> nếu chưa chạy và mọi job trong <code>deps[i]</code> đã xong tại hoặc trước <code>t</code>.</li><li>Khi còn slot Microsoft-hosted trống và có ít nhất một job Microsoft-hosted sẵn sàng, cho chạy job sẵn sàng có <strong>chỉ số nhỏ nhất</strong>. Làm tương tự và độc lập cho nhóm slot tự host với các job tự host sẵn sàng.</li><li>Khi không thể khởi chạy thêm job nào ở mốc <code>t</code>: nếu mọi job đã xong thì dừng; nếu còn job đang chạy thì nhảy <code>t</code> tới thời điểm hoàn thành sớm nhất trong các job đang chạy, giải phóng slot của mọi job xong đúng mốc <code>t</code>, rồi lặp lại.</li><li>Nếu không có job nào đang chạy mà vẫn còn job chưa xong (chẳng hạn có job Microsoft-hosted nhưng <code>hostedSlots === 0</code>), run bị kẹt vĩnh viễn trong hàng đợi — trả về <code>[-1, -1]</code>.</li></ul>',
    yc: [
      ['If <code>durations</code> is empty, return <code>[0, 0]</code> (even if both slot counts are <code>0</code>).', 'Nếu <code>durations</code> rỗng, trả về <code>[0, 0]</code> (kể cả khi cả hai số slot đều là <code>0</code>).'],
      ['A run with <code>hostedSlots === 0</code> still succeeds if every job is self-hosted (and <code>selfHostedSlots &gt;= 1</code>), returning <code>hostedMinutes = 0</code>.', 'Một run có <code>hostedSlots === 0</code> vẫn chạy xong nếu mọi job đều là tự host (và <code>selfHostedSlots &gt;= 1</code>), khi đó <code>hostedMinutes = 0</code>.'],
      ['Dependencies have no cycles, may refer to jobs in any index order, and may contain duplicate indices.', 'Danh sách phụ thuộc không có vòng tròn, có thể trỏ tới job ở bất kỳ chỉ số nào và có thể chứa chỉ số lặp.'],
    ],
    goiY: [
      ['Track each job’s state (<code>waiting</code>, <code>running</code>, or <code>done</code>), its finish time once started, and how many hosted and self-hosted slots are currently busy.', 'Theo dõi trạng thái từng job (<code>waiting</code>, <code>running</code> hoặc <code>done</code>), mốc xong sau khi chạy, và số slot Microsoft-hosted cùng tự host đang bận.'],
      ['At each time <code>t</code>, scan job indices from <code>0</code> to <code>n - 1</code> in order. If a waiting job has all dependencies in <code>done</code> and its pool has a free slot, mark it <code>running</code> with finish time <code>t + durations[i]</code>.', 'Ở mỗi mốc <code>t</code>, duyệt chỉ số từ <code>0</code> tới <code>n - 1</code>. Nếu một job đang chờ đã có đủ phụ thuộc ở trạng thái <code>done</code> và nhóm slot của nó còn chỗ, đánh dấu <code>running</code> với mốc xong <code>t + durations[i]</code>.'],
      ['When no more jobs can start at <code>t</code>, find the minimum finish time among running jobs. If none are running while unfinished jobs exist, return <code>[-1, -1]</code>.', 'Khi không mở thêm được job nào ở mốc <code>t</code>, tìm mốc xong nhỏ nhất trong các job đang chạy. Nếu không có job nào đang chạy mà vẫn còn job chưa xong, trả về <code>[-1, -1]</code>.'],
    ],
    loi: [
      ['Combining <code>hostedSlots + selfHostedSlots</code> into one pool: Azure Pipelines never lets a hosted slot run a self-hosted job or vice versa.', 'Gộp <code>hostedSlots + selfHostedSlots</code> thành một tổng chung: Azure Pipelines không bao giờ cho slot Microsoft chạy job tự host hay ngược lại.'],
      ['Counting self-hosted minutes into <code>hostedMinutes</code>, which overstates hosted usage (for example, against the 1,800-minute monthly quota on the free tier for private projects).', 'Cộng cả phút tự host vào <code>hostedMinutes</code>, làm sai lượng phút Microsoft-hosted đã dùng (ví dụ khi đối chiếu với hạn mức 1.800 phút/tháng của gói miễn phí cho project private).'],
      ['Returning <code>[-1, -1]</code> immediately whenever <code>hostedSlots === 0</code>, even when the pipeline uses only self-hosted jobs.', 'Trả về <code>[-1, -1]</code> ngay khi thấy <code>hostedSlots === 0</code>, kể cả lúc pipeline chỉ dùng toàn job tự host.'],
    ],
    gt: [
      'When a new Azure DevOps organization stalls on queued builds or your team weighs paying for Microsoft-hosted parallel jobs (the first paid job replaces the free one, so running two hosted jobs in parallel requires buying two), simulating the two separate slot pools shows how slot counts affect total run time. On the free tier for private projects, it also shows how many hosted minutes each run uses toward the 1,800-minute monthly quota (paid hosted jobs have no monthly minute cap).',
      'Khi tổ chức Azure DevOps mới bị kẹt build ở hàng đợi hoặc nhóm cân nhắc mua parallel job Microsoft-hosted (job trả phí đầu tiên thay thế job miễn phí, nên muốn chạy song song 2 job hosted phải mua 2), mô phỏng hai nhóm slot riêng cho thấy số slot ảnh hưởng tới thời gian chạy ra sao. Riêng với gói miễn phí cho project private, mô phỏng còn cho biết mỗi run tốn bao nhiêu phút hosted trong hạn mức 1.800 phút/tháng (job hosted trả phí không giới hạn phút theo tháng).',
    ],
    tns: [
      tn('parallel job', 'job chạy song song'),
      tn('Microsoft-hosted agent', 'agent Microsoft dựng'),
      tn('self-hosted agent', 'agent tự host'),
    ],
    dau: '/** Returns [totalMinutes, hostedMinutes], or [-1, -1] if a job can never start */\nfunction schedulePipelineRun(durations, isSelfHosted, deps, hostedSlots, selfHostedSlots) {\n  // Write your solution here\n  return [0, 0];\n}\n',
    giai: 'function schedulePipelineRun(durations, isSelfHosted, deps, hostedSlots, selfHostedSlots) {\n  const n = durations.length;\n  if (n === 0) return [0, 0];\n  const state = new Array(n).fill(0); // 0 = waiting, 1 = running, 2 = done\n  const finish = new Array(n).fill(-1);\n  let busyHosted = 0;\n  let busySelf = 0;\n  let doneCount = 0;\n  let t = 0;\n  while (doneCount < n) {\n    for (let i = 0; i < n; i++) {\n      if (state[i] !== 0) continue;\n      if (!deps[i].every((d) => state[d] === 2)) continue;\n      if (isSelfHosted[i]) {\n        if (busySelf < selfHostedSlots) {\n          state[i] = 1;\n          finish[i] = t + durations[i];\n          busySelf++;\n        }\n      } else if (busyHosted < hostedSlots) {\n        state[i] = 1;\n        finish[i] = t + durations[i];\n        busyHosted++;\n      }\n    }\n    let nextT = Infinity;\n    for (let i = 0; i < n; i++) {\n      if (state[i] === 1 && finish[i] < nextT) nextT = finish[i];\n    }\n    if (nextT === Infinity) return [-1, -1];\n    t = nextT;\n    for (let i = 0; i < n; i++) {\n      if (state[i] === 1 && finish[i] === t) {\n        state[i] = 2;\n        doneCount++;\n        if (isSelfHosted[i]) busySelf--;\n        else busyHosted--;\n      }\n    }\n  }\n  let hostedMinutes = 0;\n  for (let i = 0; i < n; i++) {\n    if (!isSelfHosted[i]) hostedMinutes += durations[i];\n  }\n  return [t, hostedMinutes];\n}\n',
    cases: [
      { args: [[3, 6, 4, 2, 2], [false, false, false, true, true], [[], [], [0, 1], [2], [3]], 1, 1] },
      { args: [[3, 6, 4, 2, 2], [false, false, false, true, true], [[], [], [0, 1], [2], [3]], 2, 1] },
      { args: [[3, 2], [false, true], [[], [0]], 0, 1] },
      { args: [[], [], [], 0, 0], an: true },
      { args: [[4, 5, 3], [true, true, true], [[], [], [0, 1]], 0, 1], an: true },
      { args: [[3, 4], [false, true], [[], []], 2, 0], an: true },
      { args: [[2, 5, 4, 1], [false, false, true, true], [[], [], [0], [1]], 1, 1], an: true },
      { args: [[3, 4, 2, 5], [true, false, false, true], [[2, 2], [2], [], [0, 1]], 2, 2], an: true },
    ],
    saiMau: [
      {
        ten: ['Pools hostedSlots and selfHostedSlots together', 'Gộp chung hostedSlots và selfHostedSlots vào một nhóm'],
        ma: 'function schedulePipelineRun(durations, isSelfHosted, deps, hostedSlots, selfHostedSlots) {\n  const n = durations.length;\n  if (n === 0) return [0, 0];\n  const totalSlots = hostedSlots + selfHostedSlots;\n  const state = new Array(n).fill(0);\n  const finish = new Array(n).fill(-1);\n  let busy = 0, done = 0, t = 0;\n  while (done < n) {\n    for (let i = 0; i < n; i++) {\n      if (state[i] === 0 && deps[i].every((d) => state[d] === 2) && busy < totalSlots) {\n        state[i] = 1; finish[i] = t + durations[i]; busy++;\n      }\n    }\n    let nextT = Infinity;\n    for (let i = 0; i < n; i++) if (state[i] === 1 && finish[i] < nextT) nextT = finish[i];\n    if (nextT === Infinity) return [-1, -1];\n    t = nextT;\n    for (let i = 0; i < n; i++) if (state[i] === 1 && finish[i] === t) { state[i] = 2; done++; busy--; }\n  }\n  let hostedMinutes = 0;\n  for (let i = 0; i < n; i++) if (!isSelfHosted[i]) hostedMinutes += durations[i];\n  return [t, hostedMinutes];\n}\n',
      },
      {
        ten: ['Counts self-hosted job durations in hostedMinutes', 'Cộng cả phút job tự host vào hostedMinutes'],
        ma: 'function schedulePipelineRun(durations, isSelfHosted, deps, hostedSlots, selfHostedSlots) {\n  const n = durations.length;\n  if (n === 0) return [0, 0];\n  const state = new Array(n).fill(0);\n  const finish = new Array(n).fill(-1);\n  let bh = 0, bs = 0, done = 0, t = 0;\n  while (done < n) {\n    for (let i = 0; i < n; i++) {\n      if (state[i] !== 0 || !deps[i].every((d) => state[d] === 2)) continue;\n      if (isSelfHosted[i] && bs < selfHostedSlots) { state[i] = 1; finish[i] = t + durations[i]; bs++; }\n      else if (!isSelfHosted[i] && bh < hostedSlots) { state[i] = 1; finish[i] = t + durations[i]; bh++; }\n    }\n    let nextT = Infinity;\n    for (let i = 0; i < n; i++) if (state[i] === 1 && finish[i] < nextT) nextT = finish[i];\n    if (nextT === Infinity) return [-1, -1];\n    t = nextT;\n    for (let i = 0; i < n; i++) if (state[i] === 1 && finish[i] === t) { state[i] = 2; done++; if (isSelfHosted[i]) bs--; else bh--; }\n  }\n  return [t, durations.reduce((a, b) => a + b, 0)];\n}\n',
      },
      {
        ten: ['Returns [-1, -1] whenever hostedSlots is 0 even for all-self-hosted pipelines', 'Trả về [-1, -1] mỗi khi hostedSlots bằng 0 dù toàn bộ job đều tự host'],
        ma: 'function schedulePipelineRun(durations, isSelfHosted, deps, hostedSlots, selfHostedSlots) {\n  const n = durations.length;\n  if (n === 0) return [0, 0];\n  if (hostedSlots === 0) return [-1, -1];\n  const state = new Array(n).fill(0);\n  const finish = new Array(n).fill(-1);\n  let bh = 0, bs = 0, done = 0, t = 0;\n  while (done < n) {\n    for (let i = 0; i < n; i++) {\n      if (state[i] !== 0 || !deps[i].every((d) => state[d] === 2)) continue;\n      if (isSelfHosted[i] && bs < selfHostedSlots) { state[i] = 1; finish[i] = t + durations[i]; bs++; }\n      else if (!isSelfHosted[i] && bh < hostedSlots) { state[i] = 1; finish[i] = t + durations[i]; bh++; }\n    }\n    let nextT = Infinity;\n    for (let i = 0; i < n; i++) if (state[i] === 1 && finish[i] < nextT) nextT = finish[i];\n    if (nextT === Infinity) return [-1, -1];\n    t = nextT;\n    for (let i = 0; i < n; i++) if (state[i] === 1 && finish[i] === t) { state[i] = 2; done++; if (isSelfHosted[i]) bs--; else bh--; }\n  }\n  let hostedMinutes = 0;\n  for (let i = 0; i < n; i++) if (!isSelfHosted[i]) hostedMinutes += durations[i];\n  return [t, hostedMinutes];\n}\n',
      },
    ],
  }),
]);
