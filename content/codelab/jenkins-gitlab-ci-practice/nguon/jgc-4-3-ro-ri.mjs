/** Jenkins & GitLab CI 4.3 — kiểm nhật ký Script Console và dòng shell làm lộ bí mật. */
import { bai, mod } from './_chung.mjs';
const tn = (en, vi) => ({ en, vi });

export default mod('jgc-4-3-ro-ri', '4.3 How secrets leak in Jenkins', [
  bai({
    ten: 'Audit Script Console POST logs', kho: 'EASY', phut: 10, ham: 'countScriptConsoleRuns',
    kieu: '(string[] admins, string[][] logs) -> int[]',
    kn: ['log parsing', 'set', 'counting'],
    en: '<p>Anyone who can execute Groovy code on Jenkins Script Console can read every credential on the LabFlow controller. During an incident review, you inspect reverse-proxy access logs alongside the list of users who currently hold <code>Overall/Administer</code>. This is a simplified model of reverse-proxy logs for Jenkins Script Console (it ignores HTTP status codes, query strings, internal repeated slashes like <code>//script</code>, group-inherited admin roles, and Audit Trail script bodies).</p><p>You are given <code>admins</code> (usernames with <code>Overall/Administer</code>) and <code>logs</code>, where each entry is <code>[method, path, user]</code>. A log entry counts as a <strong>Script Console execution</strong> if and only if:</p><ul><li><code>method</code> is exactly <code>"POST"</code> (a <code>"GET"</code> only loads the page and runs no code).</li><li>After removing any trailing <code>"/"</code> characters, <code>path</code> ends with <code>"/script"</code> or <code>"/scriptText"</code> (for example, <code>"/script"</code>, <code>"/script/"</code>, <code>"/script//"</code>, <code>"/jenkins/script"</code>, and <code>"/ci/scriptText/"</code> match; <code>"/scripts"</code>, <code>"/myscript"</code>, <code>"/script/help"</code>, and <code>"/job/script/build"</code> do not).</li></ul><p>Return an array of three counts <code>[adminRuns, nonAdminRuns, unknownRuns]</code> across all Script Console executions:</p><ul><li><code>unknownRuns</code>: <code>user</code> is <code>"-"</code> or <code>""</code> (proxy recorded no username, such as a browser session cookie or SSO login; check Audit Trail).</li><li><code>adminRuns</code>: a named <code>user</code> who is in <code>admins</code>.</li><li><code>nonAdminRuns</code>: any other named <code>user</code> not in <code>admins</code>.</li></ul>',
    vi: '<p>Bất kỳ ai chạy được mã Groovy trên Script Console của Jenkins đều đọc được mọi credential trên controller LabFlow. Khi rà sự cố, bạn đối chiếu nhật ký truy cập của reverse proxy với danh sách tài khoản đang giữ quyền <code>Overall/Administer</code>. Đây là mô hình rút gọn của access log cho Script Console (bỏ qua mã trạng thái HTTP, chuỗi truy vấn, dấu gạch chéo lặp ở giữa như <code>//script</code>, quyền thừa hưởng qua nhóm và nội dung mã trong Audit Trail).</p><p>Cho <code>admins</code> (tên các tài khoản có quyền <code>Overall/Administer</code>) và <code>logs</code>, trong đó mỗi dòng có dạng <code>[method, path, user]</code>. Một dòng được tính là <strong>lượt chạy Script Console</strong> khi và chỉ khi:</p><ul><li><code>method</code> đúng bằng <code>"POST"</code> (<code>"GET"</code> chỉ mở trang, không chạy mã).</li><li>Sau khi bỏ mọi dấu <code>"/"</code> ở cuối, <code>path</code> kết thúc bằng <code>"/script"</code> hoặc <code>"/scriptText"</code> (ví dụ <code>"/script"</code>, <code>"/script/"</code>, <code>"/script//"</code>, <code>"/jenkins/script"</code> và <code>"/ci/scriptText/"</code> khớp; còn <code>"/scripts"</code>, <code>"/myscript"</code>, <code>"/script/help"</code> và <code>"/job/script/build"</code> không khớp).</li></ul><p>Trả về mảng ba số đếm <code>[adminRuns, nonAdminRuns, unknownRuns]</code> trên mọi lượt chạy Script Console:</p><ul><li><code>unknownRuns</code>: <code>user</code> là <code>"-"</code> hoặc <code>""</code> (proxy không ghi được tên người dùng, chẳng hạn phiên trình duyệt dùng cookie hoặc SSO; phải tra Audit Trail).</li><li><code>adminRuns</code>: <code>user</code> có tên và nằm trong <code>admins</code>.</li><li><code>nonAdminRuns</code>: mọi <code>user</code> có tên khác không nằm trong <code>admins</code>.</li></ul>',
    yc: [
      ['Check <code>user === "-" || user === ""</code> first so anonymous proxy entries always count toward <code>unknownRuns</code>.', 'Kiểm <code>user === "-" || user === ""</code> trước để dòng proxy không có tên luôn rơi vào <code>unknownRuns</code>.'],
      ['Endpoint and method matching is case-sensitive: only exact <code>"POST"</code>, <code>"/script"</code>, and <code>"/scriptText"</code> match.', 'So khớp phương thức và đường dẫn có phân biệt hoa thường: chỉ khớp đúng <code>"POST"</code>, <code>"/script"</code> và <code>"/scriptText"</code>.'],
      ['If <code>logs</code> is empty, return <code>[0, 0, 0]</code>. <code>admins</code> may be empty or contain duplicates.', 'Nếu <code>logs</code> rỗng, trả về <code>[0, 0, 0]</code>. <code>admins</code> có thể rỗng hoặc chứa tên lặp.'],
    ],
    goiY: [
      ['Put <code>admins</code> into a <code>Set</code> for quick lookup.', 'Đưa <code>admins</code> vào một <code>Set</code> để tra cứu nhanh.'],
      ['Normalize <code>path</code> by stripping all trailing <code>"/"</code> characters (for example with a <code>while</code> loop), then check <code>clean.endsWith("/script") || clean.endsWith("/scriptText")</code>.', 'Chuẩn hoá <code>path</code> bằng cách bỏ hết mọi dấu <code>"/"</code> ở cuối (chẳng hạn bằng vòng <code>while</code>), rồi kiểm <code>clean.endsWith("/script") || clean.endsWith("/scriptText")</code>.'],
      ['Only count rows with <code>method === "POST"</code>, and test for <code>"-"</code> or <code>""</code> before checking <code>adminSet.has(user)</code>.', 'Chỉ đếm dòng có <code>method === "POST"</code>, và kiểm <code>"-"</code> hoặc <code>""</code> trước khi kiểm <code>adminSet.has(user)</code>.'],
    ],
    loi: [
      ['Counting <code>GET /script</code> as a code run when it only opens the web form.', 'Đếm luôn <code>GET /script</code> thành lượt chạy mã trong khi nó chỉ mở giao diện.'],
      ['Checking <code>path.includes("script")</code>, which falsely flags normal job paths like <code>"/job/labflow-script/build"</code>.', 'Dùng <code>path.includes("script")</code>, báo nhầm các đường dẫn job bình thường như <code>"/job/labflow-script/build"</code>.'],
      ['Forgetting <code>"/scriptText"</code> (the remote API endpoint) or counting <code>"-"</code> as a non-admin username instead of unknown.', 'Quên <code>"/scriptText"</code> (đường gọi từ xa) hoặc tính <code>"-"</code> vào nhóm không phải admin thay vì không rõ người dùng.'],
    ],
    gt: [
      'When you suspect unauthorized Script Console usage on Jenkins, separating admin runs, non-admin runs, and blank-user browser sessions tells you right away where to cross-check Audit Trail and whether to treat every controller secret as compromised.',
      'Khi nghi có người chạy lén Script Console trên Jenkins, tách riêng lượt của admin, tài khoản ngoài danh sách và phiên trình duyệt khuyết tên giúp bạn biết ngay phải đối chiếu Audit Trail chỗ nào và có cần coi toàn bộ bí mật trên controller đã lộ hay không.',
    ],
    tns: [tn('Script Console', 'ô chạy mã quản trị'), tn('reverse proxy log', 'nhật ký reverse proxy'), tn('Audit Trail', 'nhật ký kiểm toán')],
    dau: '/** logs[i] = [method, path, user]. Returns [adminRuns, nonAdminRuns, unknownRuns]. */\nfunction countScriptConsoleRuns(admins, logs) {\n  // Write your solution here\n  return [-1, -1, -1];\n}\n',
    giai: 'function countScriptConsoleRuns(admins, logs) {\n  const adminSet = new Set(admins);\n  let adminRuns = 0;\n  let nonAdminRuns = 0;\n  let unknownRuns = 0;\n  for (let i = 0; i < logs.length; i++) {\n    const [method, rawPath, user] = logs[i];\n    if (method !== \'POST\') continue;\n    let clean = rawPath;\n    while (clean.endsWith(\'/\')) clean = clean.slice(0, -1);\n    if (!clean.endsWith(\'/script\') && !clean.endsWith(\'/scriptText\')) continue;\n    if (user === \'-\' || user === \'\') {\n      unknownRuns++;\n    } else if (adminSet.has(user)) {\n      adminRuns++;\n    } else {\n      nonAdminRuns++;\n    }\n  }\n  return [adminRuns, nonAdminRuns, unknownRuns];\n}\n',
    cases: [
      {
        args: [
          ['ops-lead', 'intern-01'],
          [
            ['GET', '/job/labflow-deploy/41/console', 'ops-lead'],
            ['GET', '/script', 'intern-01'],
            ['POST', '/script', 'intern-01'],
            ['POST', '/scriptText', 'bot-old'],
            ['POST', '/job/labflow-deploy/build', 'ops-lead'],
            ['POST', '/script', '-'],
          ],
        ],
      },
      {
        args: [
          ['ops-lead'],
          [
            ['POST', '/jenkins/script/', 'ops-lead'],
            ['POST', '/ci/scriptText/', 'dev-02'],
            ['GET', '/jenkins/scriptText', 'dev-02'],
          ],
        ],
      },
      {
        args: [
          ['ops-lead'],
          [
            ['POST', '/scripts', 'ops-lead'],
            ['POST', '/myscript', 'dev-02'],
            ['POST', '/script/help', 'ops-lead'],
            ['POST', '/job/script/build', '-'],
          ],
        ],
      },
      {
        args: [['ops-lead'], []],
        an: true,
      },
      {
        args: [
          [],
          [
            ['POST', '/script', 'ops-lead'],
            ['POST', '/scriptText', 'bot-old'],
            ['POST', '/script/', '-'],
            ['POST', '/jenkins/scriptText', ''],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['ops-lead'],
          [
            ['POST', '/scripttext', 'ops-lead'],
            ['POST', '/Script', 'ops-lead'],
            ['post', '/script', 'ops-lead'],
            ['POST', '/script//', 'ops-lead'],
            ['POST', '/scriptText', 'ops-lead'],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['ops-lead', 'ops-lead', '-'],
          [
            ['POST', '/script', 'ops-lead'],
            ['POST', '/labflow/script/', 'ops-lead'],
            ['POST', '/scriptText/', 'bot-old'],
            ['POST', '/script', '-'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Counts GET requests to Script Console as runs', 'Đếm cả request GET tới Script Console thành lượt chạy'],
        ma: 'function countScriptConsoleRuns(admins, logs) {\n  const set = new Set(admins);\n  let a = 0, n = 0, u = 0;\n  for (const [, p, user] of logs) {\n    const clean = p.replace(/\\/+$/, \'\');\n    if (!clean.endsWith(\'/script\') && !clean.endsWith(\'/scriptText\')) continue;\n    if (user === \'-\' || user === \'\') u++;\n    else if (set.has(user)) a++;\n    else n++;\n  }\n  return [a, n, u];\n}\n',
      },
      {
        ten: ['Uses path.includes("script") instead of exact endpoint matching', 'Dùng path.includes("script") thay vì khớp đúng đường dẫn'],
        ma: 'function countScriptConsoleRuns(admins, logs) {\n  const set = new Set(admins);\n  let a = 0, n = 0, u = 0;\n  for (const [m, p, user] of logs) {\n    if (m !== \'POST\' || !p.includes(\'script\')) continue;\n    if (user === \'-\' || user === \'\') u++;\n    else if (set.has(user)) a++;\n    else n++;\n  }\n  return [a, n, u];\n}\n',
      },
      {
        ten: ['Forgets /scriptText endpoint', 'Quên đường dẫn /scriptText'],
        ma: 'function countScriptConsoleRuns(admins, logs) {\n  const set = new Set(admins);\n  let a = 0, n = 0, u = 0;\n  for (const [m, p, user] of logs) {\n    if (m !== \'POST\') continue;\n    const clean = p.replace(/\\/+$/, \'\');\n    if (!clean.endsWith(\'/script\')) continue;\n    if (user === \'-\' || user === \'\') u++;\n    else if (set.has(user)) a++;\n    else n++;\n  }\n  return [a, n, u];\n}\n',
      },
      {
        ten: ['Counts "-" as a non-admin user instead of unknown', 'Tính "-" vào nhóm không phải admin thay vì không rõ người dùng'],
        ma: 'function countScriptConsoleRuns(admins, logs) {\n  const set = new Set(admins);\n  let a = 0, n = 0, u = 0;\n  for (const [m, p, user] of logs) {\n    if (m !== \'POST\') continue;\n    const clean = p.replace(/\\/+$/, \'\');\n    if (!clean.endsWith(\'/script\') && !clean.endsWith(\'/scriptText\')) continue;\n    if (user === \'\') u++;\n    else if (set.has(user)) a++;\n    else n++;\n  }\n  return [a, n, u];\n}\n',
      },
      {
        ten: ['Strips at most one trailing slash and misses /script//', 'Chỉ bỏ tối đa một dấu / ở cuối nên sót /script//'],
        ma: 'function countScriptConsoleRuns(admins, logs) {\n  const set = new Set(admins);\n  let a = 0, n = 0, u = 0;\n  for (const [m, p, user] of logs) {\n    if (m !== \'POST\') continue;\n    const clean = p.endsWith(\'/\') ? p.slice(0, -1) : p;\n    if (!clean.endsWith(\'/script\') && !clean.endsWith(\'/scriptText\')) continue;\n    if (user === \'-\' || user === \'\') u++;\n    else if (set.has(user)) a++;\n    else n++;\n  }\n  return [a, n, u];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Find lines that leak secrets in a sh step', kho: 'MEDIUM', phut: 16, ham: 'findLeakyShellLines',
    kieu: '(string[] lines, string[] secretVars, string[] secretFileVars) -> int[]',
    kn: ['state machine', 'string scanning'],
    en: '<p>In Jenkins, a <code>sh</code> step without a <code>#!</code> shebang runs with <code>sh -xe</code> by default, so shell command tracing (<code>xtrace</code>) is <strong>on</strong> from line 1. Even after <code>set +x</code> turns tracing off, commands that print unmasked secret values or secret file contents still leak to Console Output. This is a simplified static-check model of Jenkins <code>sh</code> steps (one simple command per line, no redirections like <code>&gt;</code>, <code>&gt;&gt;</code>, or <code>&lt;</code>, no single-quoted literal <code>$</code>, no parameter modifiers like <code>${VAR:-default}</code>, no combined flags like <code>-sSv</code>, and no <code>-x</code> inside a shebang).</p><p>You are given <code>lines</code> (a LabFlow <code>sh</code> step script), <code>secretVars</code> (unmasked secret variable names, such as <code>DB_PASSWORD</code> loaded from a <code>.env</code> file; assume every variable in <code>secretVars</code> has already been exported to the environment, e.g., via <code>set -a</code> before sourcing), and <code>secretFileVars</code> (Jenkins <code>file</code> or SSH key path variable names, such as <code>ENV_FILE</code>, whose path is masked but whose file contents are not). Return the <strong>1-based line numbers</strong> of all lines that leak secrets to build logs, in ascending order.</p><p>Follow these exact rules top to bottom:</p><ul><li><strong>Initial <code>xtrace</code></strong>: <code>false</code> if <code>lines[0]</code> starts with <code>"#!"</code> (at character 0, with no leading whitespace); otherwise <code>true</code>.</li><li><strong>Blank and comment lines</strong>: if a trimmed line is empty or starts with <code>"#"</code>, skip it (never leaks and never changes <code>xtrace</code>).</li><li><strong>Trace toggles</strong>: split the trimmed line on whitespace into <code>tokens</code>. Exact <code>set +x</code> sets <code>xtrace = false</code>; exact <code>set -x</code> sets <code>xtrace = true</code> (neither line leaks).</li><li><strong>Variable references</strong>: a line references variable <code>V</code> if <code>$V</code> (not immediately followed by a letter, digit, or underscore) or <code>${V}</code> appears anywhere in the line.</li><li><strong>Always leaks</strong> (even when <code>xtrace</code> is <code>false</code>): <code>cat</code> referencing a variable in <code>secretFileVars</code>; <code>echo</code> referencing a variable in <code>secretVars</code>; <code>curl</code> containing token <code>"-v"</code> (simplification: every <code>curl -v</code> is flagged as a leak risk even if that line does not reference a secret); bare <code>env</code> (no arguments); or <code>printenv</code> with no arguments or with an argument token matching a name in <code>secretVars</code>.</li><li><strong>Leaks when <code>xtrace</code> is <code>true</code></strong>: <code>.</code> or <code>source</code> referencing a variable in <code>secretFileVars</code>; or any command referencing a variable in <code>secretVars</code>.</li></ul>',
    vi: '<p>Trong Jenkins, một bước <code>sh</code> không có dòng <code>#!</code> ở đầu sẽ mặc định chạy với <code>sh -xe</code>, nên chế độ in vết lệnh (<code>xtrace</code>) <strong>bật sẵn</strong> từ dòng 1. Ngay cả sau khi <code>set +x</code> tắt in vết, những lệnh tự in bí mật chưa che hoặc in nội dung tệp bí mật vẫn làm lộ ra Console Output. Đây là mô hình kiểm tĩnh rút gọn cho bước <code>sh</code> của Jenkins (mỗi dòng một lệnh đơn, không có chuyển hướng như <code>&gt;</code>, <code>&gt;&gt;</code> hay <code>&lt;</code>, không có <code>$</code> trong nháy đơn, không có dạng mở rộng <code>${VAR:-default}</code>, không gộp cờ như <code>-sSv</code>, và dòng <code>#!</code> không chứa <code>-x</code>).</p><p>Cho <code>lines</code> (nội dung bước <code>sh</code> của LabFlow), <code>secretVars</code> (tên biến bí mật không được Jenkins che, như <code>DB_PASSWORD</code> nạp từ tệp <code>.env</code>; giả sử mọi biến trong <code>secretVars</code> đã được <code>export</code> ra môi trường, ví dụ bằng <code>set -a</code> trước khi nạp tệp), và <code>secretFileVars</code> (tên biến giữ đường dẫn tệp bí mật hoặc khoá SSH, như <code>ENV_FILE</code> — đường dẫn được che nhưng nội dung tệp thì không). Trả về <strong>số thứ tự dòng tính từ 1</strong> của mọi dòng làm lộ bí mật ra log, theo thứ tự tăng dần.</p><p>Áp dụng đúng các luật sau từ trên xuống dưới:</p><ul><li><strong>Trạng thái <code>xtrace</code> ban đầu</strong>: <code>false</code> nếu <code>lines[0]</code> bắt đầu ngay bằng <code>"#!"</code> (ở ký tự đầu tiên, không có khoảng trắng phía trước); ngược lại là <code>true</code>.</li><li><strong>Dòng trống và chú thích</strong>: nếu dòng sau khi bỏ khoảng trắng đầu cuối rỗng hoặc bắt đầu bằng <code>"#"</code>, bỏ qua (không lộ và không đổi <code>xtrace</code>).</li><li><strong>Bật/tắt in vết</strong>: tách dòng đã cắt gọn theo khoảng trắng thành <code>tokens</code>. Đúng hai từ <code>set +x</code> thì <code>xtrace = false</code>; đúng <code>set -x</code> thì <code>xtrace = true</code> (cả hai dòng không tính là lộ).</li><li><strong>Tham chiếu biến</strong>: một dòng tham chiếu biến <code>V</code> nếu xuất hiện <code>$V</code> (ngay sau <code>V</code> không phải chữ cái, chữ số hay gạch dưới) hoặc <code>${V}</code>.</li><li><strong>Luôn lộ</strong> (kể cả khi <code>xtrace</code> là <code>false</code>): <code>cat</code> có tham chiếu biến trong <code>secretFileVars</code>; <code>echo</code> có tham chiếu biến trong <code>secretVars</code>; <code>curl</code> có token <code>"-v"</code> (rút gọn: mọi <code>curl -v</code> đều bị đánh dấu là rủi ro, kể cả khi dòng đó không tham chiếu bí mật); <code>env</code> không đối số; hoặc <code>printenv</code> không đối số hay có đối số trùng tên trong <code>secretVars</code>.</li><li><strong>Lộ khi <code>xtrace</code> là <code>true</code></strong>: <code>.</code> hoặc <code>source</code> có tham chiếu biến trong <code>secretFileVars</code>; hoặc bất kỳ lệnh nào có tham chiếu biến trong <code>secretVars</code>.</li></ul>',
    yc: [
      ['Record each leaky line number at most once, even if it triggers more than one rule.', 'Mỗi dòng làm lộ chỉ ghi số dòng một lần, kể cả khi vi phạm nhiều luật cùng lúc.'],
      ['Variable name matching respects word boundaries: <code>$DB_PASSWORD_SET</code> references <code>DB_PASSWORD_SET</code>, not <code>DB_PASSWORD</code>.', 'So tên biến phải đúng ranh giới từ: <code>$DB_PASSWORD_SET</code> là biến <code>DB_PASSWORD_SET</code>, không phải <code>DB_PASSWORD</code>.'],
      ['If <code>lines</code> is empty or no line leaks, return <code>[]</code>. <code>secretVars</code> and <code>secretFileVars</code> are disjoint lists of valid shell names.', 'Nếu <code>lines</code> rỗng hoặc không dòng nào lộ, trả về <code>[]</code>. <code>secretVars</code> và <code>secretFileVars</code> là hai danh sách tên biến hợp lệ không giao nhau.'],
    ],
    goiY: [
      ['Track a boolean <code>xtrace</code> starting at <code>!lines[0].startsWith("#!")</code> (do not trim <code>lines[0]</code> first, because Jenkins only recognizes a shebang at character 0) and update it only on non-comment <code>set +x</code> / <code>set -x</code> lines.', 'Giữ biến boolean <code>xtrace</code> khởi đầu bằng <code>!lines[0].startsWith("#!")</code> (không cắt khoảng trắng đầu của <code>lines[0]</code> trước, vì Jenkins chỉ nhận shebang khi <code>#!</code> nằm ngay ký tự đầu) và chỉ đổi nó ở các dòng lệnh thật <code>set +x</code> / <code>set -x</code>.'],
      ['Write a helper that extracts all referenced variable names (both <code>$NAME</code> and <code>${NAME}</code>) from a line by scanning after each <code>$</code>.', 'Viết hàm phụ quét từng dấu <code>$</code> trên dòng để rút ra mọi tên biến được tham chiếu (cả <code>$NAME</code> lẫn <code>${NAME}</code>).'],
      ['Check the always-leaky commands first (or combine with <code>||</code>), so <code>set +x</code> never silences <code>cat</code>, <code>echo</code>, <code>curl -v</code>, <code>env</code>, or <code>printenv</code>.', 'Kiểm nhóm lệnh luôn lộ độc lập với <code>xtrace</code>, để <code>set +x</code> không che khuất <code>cat</code>, <code>echo</code>, <code>curl -v</code>, <code>env</code> hay <code>printenv</code>.'],
    ],
    loi: [
      ['Starting <code>xtrace</code> as <code>false</code> when there is no shebang — forgetting that Jenkins <code>sh</code> enables <code>-xe</code> by default.', 'Cho <code>xtrace</code> bắt đầu là <code>false</code> khi không có shebang — quên rằng bước <code>sh</code> của Jenkins tự bật <code>-xe</code>.'],
      ['Skipping all checks after <code>set +x</code>, which misses <code>cat "$ENV_FILE"</code>, <code>curl -v</code>, <code>echo "$DB_PASSWORD"</code>, and bare <code>env</code>.', 'Bỏ qua mọi kiểm tra sau <code>set +x</code>, để lọt <code>cat "$ENV_FILE"</code>, <code>curl -v</code>, <code>echo "$DB_PASSWORD"</code> và <code>env</code>.'],
      ['Checking <code>line.includes("$" + v)</code> as a plain substring, which falsely flags <code>$DB_PASSWORD_SET</code> and misses <code>${DB_PASSWORD}</code>.', 'Dùng chuỗi con <code>line.includes("$" + v)</code>, báo nhầm <code>$DB_PASSWORD_SET</code> và bỏ sót <code>${DB_PASSWORD}</code>.'],
    ],
    gt: [
      'Reviewing shell blocks in a LabFlow Jenkinsfile catches the exact lines where xtrace dumps a sourced .env file or where a debug cat or curl -v bypasses masking before those secrets ever hit Console Output.',
      'Soát các khối shell trong Jenkinsfile của LabFlow giúp bắt đúng những dòng mà in vết đổ sạch tệp .env hoặc lệnh gỡ lỗi cat, curl -v đi lọt bộ che trước khi bí mật kịp rơi vào Console Output.',
    ],
    tns: [tn('xtrace', 'chế độ in vết lệnh'), tn('shebang', 'dòng chỉ định trình thông dịch #!'), tn('secret file', 'tệp bí mật')],
    dau: '/** Returns 1-based line numbers of lines that leak secrets to build logs. */\nfunction findLeakyShellLines(lines, secretVars, secretFileVars) {\n  // Write your solution here\n  return [-1];\n}\n',
    giai: 'function findLeakyShellLines(lines, secretVars, secretFileVars) {\n  if (lines.length === 0) return [];\n  const secretSet = new Set(secretVars);\n  const fileSet = new Set(secretFileVars);\n  const isIdentStart = (ch) => (ch >= \'A\' && ch <= \'Z\') || (ch >= \'a\' && ch <= \'z\') || ch === \'_\';\n  const isIdentPart = (ch) => isIdentStart(ch) || (ch >= \'0\' && ch <= \'9\');\n  const extractVars = (text) => {\n    const vars = [];\n    for (let i = 0; i < text.length; i++) {\n      if (text[i] !== \'$\') continue;\n      if (text[i + 1] === \'{\') {\n        let j = i + 2;\n        if (j < text.length && isIdentStart(text[j])) {\n          while (j < text.length && isIdentPart(text[j])) j++;\n          if (text[j] === \'}\') vars.push(text.slice(i + 2, j));\n        }\n      } else if (i + 1 < text.length && isIdentStart(text[i + 1])) {\n        let j = i + 2;\n        while (j < text.length && isIdentPart(text[j])) j++;\n        vars.push(text.slice(i + 1, j));\n      }\n    }\n    return vars;\n  };\n  let xtrace = !lines[0].startsWith(\'#!\');\n  const leaky = [];\n  for (let i = 0; i < lines.length; i++) {\n    const trimmed = lines[i].trim();\n    if (trimmed === \'\' || trimmed.startsWith(\'#\')) continue;\n    const tokens = trimmed.split(/\\s+/);\n    const cmd = tokens[0];\n    if (tokens.length === 2 && cmd === \'set\' && tokens[1] === \'+x\') {\n      xtrace = false;\n      continue;\n    }\n    if (tokens.length === 2 && cmd === \'set\' && tokens[1] === \'-x\') {\n      xtrace = true;\n      continue;\n    }\n    const vars = extractVars(trimmed);\n    const hasSecret = vars.some((v) => secretSet.has(v));\n    const hasSecretFile = vars.some((v) => fileSet.has(v));\n    const alwaysLeak =\n      (cmd === \'cat\' && hasSecretFile) ||\n      (cmd === \'echo\' && hasSecret) ||\n      (cmd === \'curl\' && tokens.includes(\'-v\')) ||\n      (cmd === \'env\' && tokens.length === 1) ||\n      (cmd === \'printenv\' && (tokens.length === 1 || tokens.slice(1).some((t) => secretSet.has(t))));\n    const traceLeak =\n      xtrace && (((cmd === \'.\' || cmd === \'source\') && hasSecretFile) || hasSecret);\n    if (alwaysLeak || traceLeak) leaky.push(i + 1);\n  }\n  return leaky;\n}\n',
    cases: [
      {
        args: [
          ['# Load LabFlow env', '. "$ENV_FILE"', 'test -n "$DB_PASSWORD"', 'echo "config loaded"'],
          ['DB_PASSWORD'],
          ['ENV_FILE'],
        ],
      },
      {
        args: [
          ['set +x', '. "$ENV_FILE"', 'test -n "$DB_PASSWORD"', 'grep -c . "$ENV_FILE"', 'echo "config loaded"'],
          ['DB_PASSWORD'],
          ['ENV_FILE'],
        ],
      },
      {
        args: [
          ['set +x', 'cat "$ENV_FILE"', 'echo "pw=${DB_PASSWORD}"', 'curl -sS -v https://api.labflow.invalid/rooms', 'env'],
          ['DB_PASSWORD'],
          ['ENV_FILE'],
        ],
      },
      {
        args: [[], ['DB_PASSWORD'], ['ENV_FILE']],
        an: true,
      },
      {
        args: [
          ['#!/bin/bash', 'source "$ENV_FILE"', 'set -x', 'test -n "${DB_PASSWORD}"', 'source "$ENV_FILE"', 'set +x', 'test -n "$DB_PASSWORD"'],
          ['DB_PASSWORD'],
          ['ENV_FILE'],
        ],
        an: true,
      },
      {
        args: [
          ['set +x', 'test -n "$DB_PASSWORD_SET"', 'echo "$ENV_FILE"', 'printenv PATH', 'printenv DB_PASSWORD', 'printenv', 'set -x', 'test -n "$DB_PASSWORD_SET"', 'test -n "${DB_PASSWORD}"'],
          ['DB_PASSWORD'],
          ['ENV_FILE'],
        ],
        an: true,
      },
      {
        args: [
          ['  #!/bin/bash', '  ', '  # set +x', '  # echo "$DB_PASSWORD"', '  . "$ENV_FILE"', '  set   +x  ', '  . "$ENV_FILE"'],
          ['DB_PASSWORD'],
          ['ENV_FILE'],
        ],
        an: true,
      },
      {
        args: [
          ['set -euo pipefail', 'curl -sS https://api.labflow.invalid/rooms', 'cat /etc/hostname', 'cat "$SSH_KEY"', '. "${ENV_FILE}"'],
          ['DB_PASSWORD'],
          ['ENV_FILE', 'SSH_KEY'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Assumes xtrace starts false when there is no shebang', 'Cho rằng xtrace bắt đầu là false dù không có shebang'],
        ma: 'function findLeakyShellLines(lines, secretVars, secretFileVars) {\n  const sSet = new Set(secretVars), fSet = new Set(secretFileVars);\n  let xtrace = false;\n  const out = [];\n  for (let i = 0; i < lines.length; i++) {\n    const t = lines[i].trim();\n    if (!t || t.startsWith(\'#\')) continue;\n    const tok = t.split(/\\s+/);\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'+x\') { xtrace = false; continue; }\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'-x\') { xtrace = true; continue; }\n    const vars = [...t.matchAll(/\\$(?:\\{([A-Za-z_][A-Za-z0-9_]*)\\}|([A-Za-z_][A-Za-z0-9_]*))/g)].map((m) => m[1] || m[2]);\n    const hs = vars.some((v) => sSet.has(v)), hf = vars.some((v) => fSet.has(v));\n    const always = (tok[0] === \'cat\' && hf) || (tok[0] === \'echo\' && hs) || (tok[0] === \'curl\' && tok.includes(\'-v\')) || (tok[0] === \'env\' && tok.length === 1) || (tok[0] === \'printenv\' && (tok.length === 1 || tok.slice(1).some((x) => sSet.has(x))));\n    const traced = xtrace && (((tok[0] === \'.\' || tok[0] === \'source\') && hf) || hs);\n    if (always || traced) out.push(i + 1);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Ignores shebang and always starts xtrace as true', 'Bỏ qua shebang và luôn khởi đầu xtrace là true'],
        ma: 'function findLeakyShellLines(lines, secretVars, secretFileVars) {\n  const sSet = new Set(secretVars), fSet = new Set(secretFileVars);\n  let xtrace = true;\n  const out = [];\n  for (let i = 0; i < lines.length; i++) {\n    const t = lines[i].trim();\n    if (!t || t.startsWith(\'#\')) continue;\n    const tok = t.split(/\\s+/);\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'+x\') { xtrace = false; continue; }\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'-x\') { xtrace = true; continue; }\n    const vars = [...t.matchAll(/\\$(?:\\{([A-Za-z_][A-Za-z0-9_]*)\\}|([A-Za-z_][A-Za-z0-9_]*))/g)].map((m) => m[1] || m[2]);\n    const hs = vars.some((v) => sSet.has(v)), hf = vars.some((v) => fSet.has(v));\n    const always = (tok[0] === \'cat\' && hf) || (tok[0] === \'echo\' && hs) || (tok[0] === \'curl\' && tok.includes(\'-v\')) || (tok[0] === \'env\' && tok.length === 1) || (tok[0] === \'printenv\' && (tok.length === 1 || tok.slice(1).some((x) => sSet.has(x))));\n    const traced = xtrace && (((tok[0] === \'.\' || tok[0] === \'source\') && hf) || hs);\n    if (always || traced) out.push(i + 1);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Skips all leak checks when xtrace is off', 'Bỏ qua mọi kiểm tra rò rỉ khi xtrace đang tắt'],
        ma: 'function findLeakyShellLines(lines, secretVars, secretFileVars) {\n  if (!lines.length) return [];\n  const sSet = new Set(secretVars), fSet = new Set(secretFileVars);\n  let xtrace = !lines[0].startsWith(\'#!\');\n  const out = [];\n  for (let i = 0; i < lines.length; i++) {\n    const t = lines[i].trim();\n    if (!t || t.startsWith(\'#\')) continue;\n    const tok = t.split(/\\s+/);\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'+x\') { xtrace = false; continue; }\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'-x\') { xtrace = true; continue; }\n    if (!xtrace) continue;\n    const vars = [...t.matchAll(/\\$(?:\\{([A-Za-z_][A-Za-z0-9_]*)\\}|([A-Za-z_][A-Za-z0-9_]*))/g)].map((m) => m[1] || m[2]);\n    if (vars.some((v) => sSet.has(v)) || ((tok[0] === \'.\' || tok[0] === \'source\' || tok[0] === \'cat\') && vars.some((v) => fSet.has(v)))) out.push(i + 1);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses plain substring check for $VAR without word boundary', 'Tìm chuỗi con $VAR mà không kiểm ranh giới tên biến'],
        ma: 'function findLeakyShellLines(lines, secretVars, secretFileVars) {\n  if (!lines.length) return [];\n  let xtrace = !lines[0].startsWith(\'#!\');\n  const out = [];\n  for (let i = 0; i < lines.length; i++) {\n    const t = lines[i].trim();\n    if (!t || t.startsWith(\'#\')) continue;\n    const tok = t.split(/\\s+/);\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'+x\') { xtrace = false; continue; }\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'-x\') { xtrace = true; continue; }\n    const hs = secretVars.some((v) => t.includes(\'$\' + v) || t.includes(\'${\' + v + \'}\'));\n    const hf = secretFileVars.some((v) => t.includes(\'$\' + v) || t.includes(\'${\' + v + \'}\'));\n    const always = (tok[0] === \'cat\' && hf) || (tok[0] === \'echo\' && hs) || (tok[0] === \'curl\' && tok.includes(\'-v\')) || (tok[0] === \'env\' && tok.length === 1) || (tok[0] === \'printenv\' && (tok.length === 1 || tok.slice(1).some((x) => secretVars.includes(x))));\n    const traced = xtrace && (((tok[0] === \'.\' || tok[0] === \'source\') && hf) || hs);\n    if (always || traced) out.push(i + 1);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Trims line 0 before checking #! shebang', 'Cắt khoảng trắng đầu dòng 0 trước khi kiểm shebang #!'],
        ma: 'function findLeakyShellLines(lines, secretVars, secretFileVars) {\n  if (!lines.length) return [];\n  const sSet = new Set(secretVars), fSet = new Set(secretFileVars);\n  let xtrace = !lines[0].trim().startsWith(\'#!\');\n  const out = [];\n  for (let i = 0; i < lines.length; i++) {\n    const t = lines[i].trim();\n    if (!t || t.startsWith(\'#\')) continue;\n    const tok = t.split(/\\s+/);\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'+x\') { xtrace = false; continue; }\n    if (tok.length === 2 && tok[0] === \'set\' && tok[1] === \'-x\') { xtrace = true; continue; }\n    const vars = [...t.matchAll(/\\$(?:\\{([A-Za-z_][A-Za-z0-9_]*)\\}|([A-Za-z_][A-Za-z0-9_]*))/g)].map((m) => m[1] || m[2]);\n    const hs = vars.some((v) => sSet.has(v)), hf = vars.some((v) => fSet.has(v));\n    const always = (tok[0] === \'cat\' && hf) || (tok[0] === \'echo\' && hs) || (tok[0] === \'curl\' && tok.includes(\'-v\')) || (tok[0] === \'env\' && tok.length === 1) || (tok[0] === \'printenv\' && (tok.length === 1 || tok.slice(1).some((x) => sSet.has(x))));\n    const traced = xtrace && (((tok[0] === \'.\' || tok[0] === \'source\') && hf) || hs);\n    if (always || traced) out.push(i + 1);\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
