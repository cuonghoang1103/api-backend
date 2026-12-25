/** JGC 0.1 — dựng lab CI: sàng job GitLab chờ runner theo tag và soi tệp Compose trước khi bật. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-0-1-lab', '0.1 Lab setup: Jenkins, agent, and GitLab Runner', [
  bai({
    ten: 'Which LabFlow jobs stay pending?',
    kho: 'EASY',
    phut: 10,
    ham: 'pendingLabJobs',
    kieu: '(string[] jobNames, string[][] jobTags, string[] runnerTags, bool runUntagged) -> string[]',
    kn: ['subset matching', 'filtering', 'set'],
    en: '<p>In the LabFlow lab project, you register one local GitLab Runner to pick up jobs from <code>.gitlab-ci.yml</code>. This problem uses a <strong>simplified model</strong> of GitLab Runner tag matching (it assumes the runner is online and ignores protected runners, concurrency limits, and runner scopes).</p><p>You are given parallel lists <code>jobNames</code> and <code>jobTags</code>, where <code>jobTags[i]</code> is the list of tags required by job <em>i</em>, along with the runner\'s <code>runnerTags</code> and boolean <code>runUntagged</code> ("Run untagged jobs"). A runner picks up job <em>i</em> if and only if:</p><ul><li><code>jobTags[i]</code> is empty and <code>runUntagged</code> is <code>true</code>, <strong>or</strong></li><li><code>jobTags[i]</code> is non-empty and <strong>every</strong> tag in <code>jobTags[i]</code> appears in <code>runnerTags</code>.</li></ul><p>Return the names of all jobs that the runner <strong>cannot</strong> pick up (so they stay pending), in their original order.</p>',
    vi: '<p>Trong dự án lab LabFlow, bạn đăng ký một GitLab Runner tại máy để nhận job từ <code>.gitlab-ci.yml</code>. Đề này dùng một <strong>mô hình rút gọn</strong> của luật ghép tag của GitLab Runner (giả sử runner đang online và bỏ qua runner protected, giới hạn suất chạy đồng thời và phạm vi runner).</p><p>Cho hai mảng song song <code>jobNames</code> và <code>jobTags</code>, trong đó <code>jobTags[i]</code> là danh sách tag mà job <em>i</em> yêu cầu, cùng danh sách <code>runnerTags</code> và biến boolean <code>runUntagged</code> ("Run untagged jobs") của runner. Runner nhận job <em>i</em> khi và chỉ khi:</p><ul><li><code>jobTags[i]</code> rỗng và <code>runUntagged</code> là <code>true</code>, <strong>hoặc</strong></li><li><code>jobTags[i]</code> không rỗng và <strong>mọi</strong> tag trong <code>jobTags[i]</code> đều có mặt trong <code>runnerTags</code>.</li></ul><p>Trả về tên các job mà runner <strong>không</strong> nhận được (nên bị kẹt pending), giữ nguyên thứ tự ban đầu.</p>',
    yc: [
      ['<code>jobNames</code> and <code>jobTags</code> have the same length. If both are empty, return <code>[]</code>.', '<code>jobNames</code> và <code>jobTags</code> có cùng độ dài. Nếu cả hai rỗng, trả về <code>[]</code>.'],
      ['Tag comparison is exact and case-sensitive: <code>jgc-lab</code> does not match <code>jgc_lab</code> or <code>JGC-lab</code>.', 'So sánh tag đúng nguyên văn và phân biệt chữ hoa chữ thường: <code>jgc-lab</code> không khớp <code>jgc_lab</code> hay <code>JGC-lab</code>.'],
      ['Extra tags on the runner are allowed, and duplicate tags inside <code>jobTags[i]</code> or <code>runnerTags</code> do not change the result.', 'Runner được phép có thêm tag thừa, và tag lặp trong <code>jobTags[i]</code> hay <code>runnerTags</code> không làm đổi kết quả.'],
      ['As in GitLab, the runner always has at least one tag in <code>runnerTags</code> or has <code>runUntagged</code> set to <code>true</code>. When <code>runnerTags</code> is empty and <code>runUntagged</code> is <code>true</code>, untagged jobs are picked up while tagged jobs stay pending.', 'Giống GitLab thật, runner luôn có ít nhất một tag trong <code>runnerTags</code> hoặc bật <code>runUntagged</code> là <code>true</code>. Khi <code>runnerTags</code> rỗng và <code>runUntagged</code> là <code>true</code>, job không tag vẫn được nhận còn job có tag sẽ chờ.'],
    ],
    goiY: [
      ['Put <code>runnerTags</code> into a <code>Set</code> so you can check whether the runner has a tag in O(1).', 'Đưa <code>runnerTags</code> vào một <code>Set</code> để kiểm xem runner có một tag hay không trong O(1).'],
      ['Handle empty <code>jobTags[i]</code> first: if <code>jobTags[i].length === 0</code>, the job runs only when <code>runUntagged</code> is <code>true</code>.', 'Xử lý <code>jobTags[i]</code> rỗng trước: nếu <code>jobTags[i].length === 0</code>, job chỉ chạy khi <code>runUntagged</code> là <code>true</code>.'],
      ['For non-empty <code>jobTags[i]</code>, verify that every tag is in the set; if any tag is missing, push <code>jobNames[i]</code> to the pending list.', 'Với <code>jobTags[i]</code> không rỗng, kiểm xem mọi tag đều nằm trong tập; thiếu bất kỳ tag nào thì đưa <code>jobNames[i]</code> vào danh sách pending.'],
    ],
    loi: [
      ['Calling <code>jobTags[i].every(...)</code> without checking for an empty array first: in JavaScript, <code>[].every(...)</code> returns <code>true</code> even when <code>runUntagged</code> is <code>false</code>.', 'Gọi <code>jobTags[i].every(...)</code> mà không kiểm mảng rỗng trước: trong JavaScript, <code>[].every(...)</code> trả về <code>true</code> ngay cả khi <code>runUntagged</code> là <code>false</code>.'],
      ['Checking whether <em>at least one</em> job tag matches (<code>.some</code>) instead of requiring <em>all</em> job tags to be present.', 'Kiểm xem có <em>ít nhất một</em> tag khớp (<code>.some</code>) thay vì đòi runner phải có <em>đủ mọi</em> tag của job.'],
      ['Requiring the job and runner to have the exact same set of tags, which wrongly rejects runners carrying extra tags.', 'Đòi job và runner phải có tập tag giống hệt nhau, làm loại oan các runner có thêm tag khác.'],
    ],
    gt: [
      'When a GitLab pipeline stays stuck in pending on call, checking whether any online runner covers every tag of a tagged job, or accepts untagged jobs if the job has no tags, is the first triage step before restarting runners.',
      'Khi trực vận hành mà pipeline GitLab cứ kẹt ở trạng thái pending, bước rà đầu tiên trước khi khởi động lại runner là kiểm xem có runner đang online nào phủ đủ mọi tag của job có tag, hoặc với job không tag thì có bật nhận job không tag hay không.',
    ],
    tns: [
      tn('runner tag', 'tag của runner'),
      tn('untagged job', 'job không gắn tag'),
    ],
    dau: "/** Returns job names that the runner cannot pick up, in original order */\nfunction pendingLabJobs(jobNames, jobTags, runnerTags, runUntagged) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function pendingLabJobs(jobNames, jobTags, runnerTags, runUntagged) {\n  const available = new Set(runnerTags);\n  const pending = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const tags = jobTags[i];\n    const canRun = tags.length === 0\n      ? runUntagged\n      : tags.every((t) => available.has(t));\n    if (!canRun) pending.push(jobNames[i]);\n  }\n  return pending;\n}\n",
    cases: [
      { args: [['test', 'smoke', 'lint', 'typo-tag', 'gpu-bench'], [['jgc-lab'], ['jgc-lab'], [], ['jgc_lab'], ['jgc-lab', 'gpu']], ['jgc-lab'], false] },
      { args: [['test', 'smoke', 'lint'], [['jgc-lab'], ['jgc-lab', 'docker'], []], ['jgc-lab', 'docker', 'arm64'], true] },
      { args: [['unit', 'e2e', 'upper'], [['jgc-lab', 'node22'], ['jgc-lab'], ['JGC-lab']], ['jgc-lab'], false] },
      { args: [[], [], ['jgc-lab'], false], an: true },
      { args: [['docs', 'test', 'smoke'], [[], ['jgc-lab'], []], [], true], an: true },
      { args: [['dup-ok', 'dup-miss', 'untagged'], [['jgc-lab', 'jgc-lab'], ['jgc-lab', 'gpu', 'gpu'], []], ['docker', 'jgc-lab', 'jgc-lab'], false], an: true },
      { args: [['test', 'smoke'], [[], ['jgc-lab']], ['docker'], false], an: true },
    ],
    saiMau: [
      {
        ten: ['Forgets runUntagged and lets [].every() return true', 'Quên kiểm runUntagged khiến [].every() trả về true'],
        ma: "function pendingLabJobs(jobNames, jobTags, runnerTags, runUntagged) {\n  const available = new Set(runnerTags);\n  const pending = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    if (!jobTags[i].every((t) => available.has(t))) pending.push(jobNames[i]);\n  }\n  return pending;\n}\n",
      },
      {
        ten: ['Uses .some() instead of .every() for job tags', 'Dùng .some() thay vì .every() khi so tag của job'],
        ma: "function pendingLabJobs(jobNames, jobTags, runnerTags, runUntagged) {\n  const available = new Set(runnerTags);\n  const pending = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const tags = jobTags[i];\n    const canRun = tags.length === 0 ? runUntagged : tags.some((t) => available.has(t));\n    if (!canRun) pending.push(jobNames[i]);\n  }\n  return pending;\n}\n",
      },
      {
        ten: ['Requires exact tag-set equality instead of subset match', 'Đòi tập tag giống hệt nhau thay vì runner chứa đủ tag của job'],
        ma: "function pendingLabJobs(jobNames, jobTags, runnerTags, runUntagged) {\n  const available = new Set(runnerTags);\n  const pending = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const tags = jobTags[i];\n    const uniq = new Set(tags);\n    const canRun = tags.length === 0\n      ? runUntagged\n      : (uniq.size === available.size && [...uniq].every((t) => available.has(t)));\n    if (!canRun) pending.push(jobNames[i]);\n  }\n  return pending;\n}\n",
      },
    ],
  }),
  bai({
    ten: 'Audit LabFlow Compose services before startup',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'countComposeIssues',
    kieu: '(string[] images, bool[] privileged, string[][] ports, string[][] volumes) -> int[]',
    kn: ['string parsing', 'validation', 'security checks'],
    en: '<p>Before running <code>docker compose up</code> for the LabFlow CI lab, you audit each service definition for safety and persistence mistakes. This is a <strong>simplified model</strong> of the lesson\'s Compose audit script (not a full security scanner: it ignores image digests, custom registry ports, IPv6 loopback, and volume options).</p><p>You are given four parallel lists for <em>n</em> services:</p><ul><li><code>images[i]</code>: image name for service <em>i</em>, or <code>""</code> if built locally with <code>build:</code>.</li><li><code>privileged[i]</code>: <code>true</code> if <code>privileged: true</code> is enabled.</li><li><code>ports[i]</code>: published port strings (such as <code>"127.0.0.1:8080:8080"</code> or <code>"8080:8080"</code>).</li><li><code>volumes[i]</code>: volume strings in <code>source:target</code> format (such as <code>"jenkins_home:/var/jenkins_home"</code>).</li></ul><p>Return an integer list of length <em>n</em> where entry <em>i</em> is the number of issues on service <em>i</em>, counting each rule below:</p><ul><li><strong>Unpinned image (+1)</strong>: <code>images[i]</code> is non-empty and either contains no <code>:</code> or ends with <code>:latest</code>.</li><li><strong>Privileged mode (+1)</strong>: <code>privileged[i]</code> is <code>true</code>.</li><li><strong>Open port (+1 per bad port)</strong>: each entry in <code>ports[i]</code> that does not start with <code>"127.0.0.1:"</code> adds 1.</li><li><strong>Missing Jenkins volume (+1)</strong>: if <code>images[i]</code> starts with <code>"jenkins/jenkins"</code>, add 1 unless at least one entry in <code>volumes[i]</code> mounts a named volume at <code>/var/jenkins_home</code> (<code>target</code> is <code>"/var/jenkins_home"</code>, and <code>source</code> is non-empty, does not start with <code>.</code>, and contains no <code>/</code>).</li><li><strong>Unneeded Docker socket (+1 at most once per service)</strong>: if at least one entry in <code>volumes[i]</code> starts with <code>"/var/run/docker.sock:"</code> and <code>images[i]</code> does not start with <code>"gitlab/gitlab-runner"</code>, add 1.</li></ul>',
    vi: '<p>Trước khi chạy <code>docker compose up</code> cho lab CI của LabFlow, bạn soi từng dịch vụ để bắt lỗi an toàn và mất dữ liệu. Đây là một <strong>mô hình rút gọn</strong> của script soi Compose trong bài học (không phải công cụ quét bảo mật đầy đủ: bỏ qua mã digest ảnh, cổng registry riêng, loopback IPv6 và các tuỳ chọn gắn volume).</p><p>Cho bốn mảng song song mô tả <em>n</em> dịch vụ:</p><ul><li><code>images[i]</code>: tên ảnh của dịch vụ <em>i</em>, hoặc <code>""</code> nếu tự build tại chỗ bằng <code>build:</code>.</li><li><code>privileged[i]</code>: <code>true</code> nếu bật <code>privileged: true</code>.</li><li><code>ports[i]</code>: danh sách chuỗi công bố cổng (ví dụ <code>"127.0.0.1:8080:8080"</code> hoặc <code>"8080:8080"</code>).</li><li><code>volumes[i]</code>: danh sách chuỗi gắn ổ lưu dạng <code>source:target</code> (ví dụ <code>"jenkins_home:/var/jenkins_home"</code>).</li></ul><p>Trả về mảng <em>n</em> số nguyên, trong đó phần tử <em>i</em> là tổng số lỗi của dịch vụ <em>i</em> theo năm luật sau:</p><ul><li><strong>Ảnh chưa ghim phiên bản (+1)</strong>: <code>images[i]</code> khác rỗng và không có dấu <code>:</code> hoặc kết thúc bằng <code>:latest</code>.</li><li><strong>Chế độ đặc quyền (+1)</strong>: <code>privileged[i]</code> là <code>true</code>.</li><li><strong>Cổng mở ra mạng (+1 cho mỗi cổng sai)</strong>: mỗi chuỗi trong <code>ports[i]</code> không bắt đầu bằng <code>"127.0.0.1:"</code> cộng thêm 1.</li><li><strong>Thiếu named volume cho Jenkins (+1)</strong>: nếu <code>images[i]</code> bắt đầu bằng <code>"jenkins/jenkins"</code>, cộng 1 trừ khi có ít nhất một mục trong <code>volumes[i]</code> gắn named volume vào <code>/var/jenkins_home</code> (<code>target</code> đúng bằng <code>"/var/jenkins_home"</code>, còn <code>source</code> khác rỗng, không bắt đầu bằng <code>.</code> và không chứa <code>/</code>).</li><li><strong>Gắn thừa Docker socket (+1 tối đa một lần mỗi dịch vụ)</strong>: nếu có ít nhất một mục trong <code>volumes[i]</code> bắt đầu bằng <code>"/var/run/docker.sock:"</code> mà <code>images[i]</code> không bắt đầu bằng <code>"gitlab/gitlab-runner"</code>, cộng 1.</li></ul>',
    yc: [
      ['All four input arrays have the same length. If they are empty, return <code>[]</code>.', 'Bốn mảng đầu vào có cùng độ dài. Nếu chúng rỗng, trả về <code>[]</code>.'],
      ['A locally built service (<code>images[i] === ""</code>) is not flagged as unpinned, but still checks privileged mode, ports, and <code>docker.sock</code>.', 'Dịch vụ tự build (<code>images[i] === ""</code>) không bị tính lỗi chưa ghim ảnh, nhưng vẫn kiểm chế độ đặc quyền, cổng và <code>docker.sock</code>.'],
      ['Every non-empty image is either <code>name</code> or <code>name:tag</code> with a non-empty tag, and every volume string has the form <code>source:target</code> with one <code>:</code> and non-empty <code>source</code> and <code>target</code>.', 'Mọi chuỗi ảnh khác rỗng có dạng <code>name</code> hoặc <code>name:tag</code> với tag khác rỗng, và mọi chuỗi volume có dạng <code>source:target</code> với đúng một dấu <code>:</code> cùng <code>source</code> và <code>target</code> khác rỗng.'],
      ['Bind mounts such as <code>./jdata:/var/jenkins_home</code> or <code>/opt/jenkins:/var/jenkins_home</code> do not count as a named volume for Jenkins.', 'Bind mount như <code>./jdata:/var/jenkins_home</code> hay <code>/opt/jenkins:/var/jenkins_home</code> không được tính là named volume cho Jenkins.'],
      ['Multiple <code>docker.sock</code> entries on the same non-runner service add only 1 issue, while each non-loopback port adds 1.', 'Nhiều dòng <code>docker.sock</code> trên cùng một dịch vụ không phải runner chỉ tính 1 lỗi, còn mỗi cổng không gắn <code>127.0.0.1:</code> đều tính 1 lỗi.'],
    ],
    goiY: [
      ['Compute the issue count independently for each index <code>i</code> and push it into the result array.', 'Tính số lỗi độc lập cho từng chỉ số <code>i</code> rồi đẩy vào mảng kết quả.'],
      ['To check a Jenkins named volume, split <code>v</code> at <code>:</code> into <code>source</code> and <code>target</code>, then verify <code>target === "/var/jenkins_home"</code>, <code>source.length &gt; 0</code>, <code>!source.startsWith(".")</code>, and <code>!source.includes("/")</code>.', 'Để kiểm named volume của Jenkins, tách <code>v</code> tại dấu <code>:</code> thành <code>source</code> và <code>target</code>, rồi kiểm <code>target === "/var/jenkins_home"</code>, <code>source.length &gt; 0</code>, <code>!source.startsWith(".")</code> và <code>!source.includes("/")</code>.'],
      ['Remember the difference between per-item counting (ports) and once-per-service checks (<code>docker.sock</code>, Jenkins volume).', 'Nhớ phân biệt luật đếm theo từng mục (cổng) với luật tính tối đa một lần mỗi dịch vụ (<code>docker.sock</code>, volume của Jenkins).'],
    ],
    loi: [
      ['Adding at most 1 issue for exposed ports instead of counting every port that omits <code>127.0.0.1:</code>.', 'Chỉ cộng tối đa 1 lỗi cho cổng mở thay vì đếm từng cổng thiếu tiền tố <code>127.0.0.1:</code>.'],
      ['Accepting any volume ending with <code>:/var/jenkins_home</code>, which lets host bind mounts like <code>./data:/var/jenkins_home</code> pass.', 'Chấp nhận mọi volume kết thúc bằng <code>:/var/jenkins_home</code>, để lọt bind mount kiểu <code>./data:/var/jenkins_home</code>.'],
      ['Flagging <code>docker.sock</code> on <code>gitlab/gitlab-runner</code> or flagging locally built services (<code>""</code>) as unpinned images.', 'Báo lỗi <code>docker.sock</code> trên <code>gitlab/gitlab-runner</code> hoặc báo lỗi ảnh chưa ghim cho dịch vụ tự build (<code>""</code>).'],
    ],
    gt: [
      'Running an automated Compose pre-flight check catches accidental 0.0.0.0 port exposure, floating latest tags, and missing data volumes before a container rebuild wipes CI state.',
      'Chạy kiểm tra Compose tự động trước khi bật giúp bắt sớm lỗi mở cổng ra cả mạng, dùng tag latest trôi nổi hay thiếu volume dữ liệu trước khi một lần dựng lại container làm mất sạch cấu hình CI.',
    ],
    tns: [
      tn('named volume', 'ổ lưu có tên'),
      tn('loopback binding', 'gắn cổng chỉ nghe nội bộ'),
    ],
    dau: "/** Returns the number of Compose audit issues for each service */\nfunction countComposeIssues(images, privileged, ports, volumes) {\n  // Write your solution here\n  return [];\n}\n",
    giai: "function countComposeIssues(images, privileged, ports, volumes) {\n  const counts = [];\n  for (let i = 0; i < images.length; i++) {\n    const img = images[i];\n    let issues = 0;\n    if (img !== '' && (!img.includes(':') || img.endsWith(':latest'))) issues++;\n    if (privileged[i]) issues++;\n    for (let j = 0; j < ports[i].length; j++) {\n      if (!ports[i][j].startsWith('127.0.0.1:')) issues++;\n    }\n    if (img.startsWith('jenkins/jenkins')) {\n      let hasNamedHome = false;\n      for (let j = 0; j < volumes[i].length; j++) {\n        const v = volumes[i][j];\n        const sep = v.indexOf(':');\n        const src = v.slice(0, sep);\n        const target = v.slice(sep + 1);\n        if (target === '/var/jenkins_home' && src.length > 0 && src[0] !== '.' && !src.includes('/')) {\n          hasNamedHome = true;\n          break;\n        }\n      }\n      if (!hasNamedHome) issues++;\n    }\n    if (!img.startsWith('gitlab/gitlab-runner')) {\n      for (let j = 0; j < volumes[i].length; j++) {\n        if (volumes[i][j].startsWith('/var/run/docker.sock:')) {\n          issues++;\n          break;\n        }\n      }\n    }\n    counts.push(issues);\n  }\n  return counts;\n}\n",
    cases: [
      {
        args: [
          ['jenkins/jenkins:2.580.3-jdk21', '', 'gitlab/gitlab-runner:alpine-v19.6.2'],
          [false, false, false],
          [['127.0.0.1:8080:8080'], [], []],
          [['jenkins_home:/var/jenkins_home'], [], ['runner_config:/etc/gitlab-runner', '/var/run/docker.sock:/var/run/docker.sock']],
        ],
      },
      {
        args: [
          ['jenkins/jenkins:latest'],
          [true],
          [['8080:8080', '50000:50000']],
          [['/var/run/docker.sock:/var/run/docker.sock']],
        ],
      },
      {
        args: [
          ['jenkins/jenkins', 'jenkins/ssh-agent:9.9.0-jdk21', 'gitlab/gitlab-runner:latest'],
          [false, false, true],
          [['0.0.0.0:8080:8080'], ['127.0.0.1:2222:22'], []],
          [['./jdata:/var/jenkins_home'], [], ['/var/run/docker.sock:/var/run/docker.sock']],
        ],
      },
      { args: [[], [], [], []], an: true },
      {
        args: [
          ['', 'jenkins/jenkins:2.580.3-jdk21'],
          [false, false],
          [[], ['127.0.0.1:8081:8080']],
          [['/var/run/docker.sock:/var/run/docker.sock', '/var/run/docker.sock:/tmp/sock'], ['/opt/jenkins:/var/jenkins_home', 'jenkins_home:/var/jenkins_home/data']],
        ],
        an: true,
      },
      {
        args: [
          ['gitlab/gitlab-runner', 'jenkins/jenkins:2.580.3-jdk21'],
          [false, false],
          [['8093:8093'], ['127.0.0.1:8080:8080', '50000:50000', '9090:9090']],
          [['/var/run/docker.sock:/var/run/docker.sock'], ['logs:/tmp/logs', 'jgc-lab.home:/var/jenkins_home']],
        ],
        an: true,
      },
      {
        args: [
          ['node:22-bookworm-slim', 'jenkins/jenkins:2.580.3-jdk21', 'gitlab/gitlab-runner:alpine-v19.6.2'],
          [false, false, true],
          [[], [], ['127.0.0.1:9252:9252']],
          [['/var/run/docker.sock:/var/run/docker.sock'], ['./home:/var/jenkins_home'], []],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Counts exposed ports at most once per service', 'Chỉ tính tối đa 1 lỗi cổng mở cho mỗi dịch vụ'],
        ma: "function countComposeIssues(images, privileged, ports, volumes) {\n  return images.map((img, i) => {\n    let n = 0;\n    if (img && (!img.includes(':') || img.endsWith(':latest'))) n++;\n    if (privileged[i]) n++;\n    if (ports[i].some((p) => !p.startsWith('127.0.0.1:'))) n++;\n    if (img.startsWith('jenkins/jenkins') && !volumes[i].some((v) => { const [s, t] = v.split(':'); return t === '/var/jenkins_home' && s.length > 0 && s[0] !== '.' && !s.includes('/'); })) n++;\n    if (!img.startsWith('gitlab/gitlab-runner') && volumes[i].some((v) => v.startsWith('/var/run/docker.sock:'))) n++;\n    return n;\n  });\n}\n",
      },
      {
        ten: ['Flags docker.sock even on gitlab/gitlab-runner', 'Báo lỗi docker.sock ngay cả trên gitlab/gitlab-runner'],
        ma: "function countComposeIssues(images, privileged, ports, volumes) {\n  return images.map((img, i) => {\n    let n = 0;\n    if (img && (!img.includes(':') || img.endsWith(':latest'))) n++;\n    if (privileged[i]) n++;\n    for (const p of ports[i]) if (!p.startsWith('127.0.0.1:')) n++;\n    if (img.startsWith('jenkins/jenkins') && !volumes[i].some((v) => { const [s, t] = v.split(':'); return t === '/var/jenkins_home' && s.length > 0 && s[0] !== '.' && !s.includes('/'); })) n++;\n    if (volumes[i].some((v) => v.startsWith('/var/run/docker.sock:'))) n++;\n    return n;\n  });\n}\n",
      },
      {
        ten: ['Accepts bind mounts as Jenkins named volumes', 'Chấp nhận bind mount như named volume của Jenkins'],
        ma: "function countComposeIssues(images, privileged, ports, volumes) {\n  return images.map((img, i) => {\n    let n = 0;\n    if (img && (!img.includes(':') || img.endsWith(':latest'))) n++;\n    if (privileged[i]) n++;\n    for (const p of ports[i]) if (!p.startsWith('127.0.0.1:')) n++;\n    if (img.startsWith('jenkins/jenkins') && !volumes[i].some((v) => v.endsWith(':/var/jenkins_home'))) n++;\n    if (!img.startsWith('gitlab/gitlab-runner') && volumes[i].some((v) => v.startsWith('/var/run/docker.sock:'))) n++;\n    return n;\n  });\n}\n",
      },
    ],
  }),
]);
