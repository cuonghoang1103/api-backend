/** JGC 5.3 — Plugin Jenkins: đối chiếu cảnh báo bảo mật và dò dây chuyền phụ thuộc bị hỏng. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-5-3-plugin', '5.3 Plugins and security advisories', [
  bai({
    ten: 'Which security advisories hit your plugins?', kho: 'EASY', phut: 12, ham: 'matchPluginAdvisories',
    kieu: '(string[][] installed, string[][] advisories) -> string[]',
    kn: ['version comparison', 'filtering', 'deduplication'],
    en: '<p>Before updating LabFlow’s Jenkins controller, you compare its installed plugin list against the latest security advisories. Each entry in <code>installed</code> is <code>[pluginName, version]</code>, where every plugin appears at most once. Each entry in <code>advisories</code> is <code>[advisoryId, pluginName, firstAffected, lastAffected, exceptVersion]</code>:</p><ul><li><code>firstAffected</code>: lowest affected version (inclusive), or <code>""</code> if there is no lower bound.</li><li><code>lastAffected</code>: highest affected version (inclusive), or <code>""</code> if there is no upper bound. When both bounds are <code>""</code>, every version of that plugin is affected.</li><li><code>exceptVersion</code>: one exact version string exempted from the advisory, or <code>""</code> if none.</li></ul><p>This is a simplified model of Jenkins’s version matching (real advisories can list multiple exemptions or qualifiers). To compare two versions, split on <code>"."</code> and take only the leading segments made solely of ASCII digits (<code>0</code>–<code>9</code>), stopping at the first non-digit segment such as <code>v1082ab</code>. Compare those integer lists left to right, treating missing trailing segments as <code>0</code> — so <code>"1436.v1082ab"</code> (<code>[1436]</code>) is older than <code>"1436.1438.v3dc5ef"</code> (<code>[1436, 1438]</code>), and <code>"5.11.0"</code> is newer than <code>"5.9.0"</code>.</p><p>Return the list of matching <code>advisoryId</code> values, each included at most once, in the order they first matched in <code>advisories</code>.</p>',
    vi: '<p>Trước khi cập nhật controller Jenkins của LabFlow, bạn đối chiếu danh sách plugin đã cài với các thông báo bảo mật mới nhất. Mỗi phần tử trong <code>installed</code> là <code>[pluginName, version]</code>, mỗi plugin xuất hiện nhiều nhất một lần. Mỗi phần tử trong <code>advisories</code> là <code>[advisoryId, pluginName, firstAffected, lastAffected, exceptVersion]</code>:</p><ul><li><code>firstAffected</code>: phiên bản dính thấp nhất (bao gồm cả bản đó), hoặc <code>""</code> nếu không có cận dưới.</li><li><code>lastAffected</code>: phiên bản dính cao nhất (bao gồm cả bản đó), hoặc <code>""</code> nếu không có cận trên. Khi cả hai cận đều là <code>""</code>, mọi phiên bản của plugin đó đều dính.</li><li><code>exceptVersion</code>: một chuỗi phiên bản chính xác được miễn trừ, hoặc <code>""</code> nếu không có.</li></ul><p>Đây là mô hình rút gọn của cách Jenkins so phiên bản (advisory thật có thể liệt kê nhiều bản miễn trừ hoặc hậu tố đặc biệt). Để so hai phiên bản, tách theo dấu <code>"."</code> và chỉ lấy các đoạn đứng đầu gồm toàn chữ số ASCII (<code>0</code>–<code>9</code>), dừng ngay khi gặp đoạn không phải số như <code>v1082ab</code>. So từng số từ trái sang phải, coi các đoạn thiếu phía sau là <code>0</code> — nên <code>"1436.v1082ab"</code> (<code>[1436]</code>) cũ hơn <code>"1436.1438.v3dc5ef"</code> (<code>[1436, 1438]</code>), và <code>"5.11.0"</code> mới hơn <code>"5.9.0"</code>.</p><p>Trả về danh sách các mã <code>advisoryId</code> khớp, mỗi mã xuất hiện nhiều nhất một lần, theo thứ tự khớp đầu tiên trong <code>advisories</code>.</p>',
    yc: [
      ['If <code>installed</code> or <code>advisories</code> is empty, or no advisory matches, return <code>[]</code>.', 'Nếu <code>installed</code> hoặc <code>advisories</code> rỗng, hoặc không có cảnh báo nào khớp, trả về <code>[]</code>.'],
      ['Both <code>firstAffected</code> and <code>lastAffected</code> are inclusive when non-empty. Versions with equal numeric prefixes (such as <code>"2.0"</code> and <code>"2"</code>) compare equal.', 'Cả <code>firstAffected</code> và <code>lastAffected</code> đều bao gồm dấu bằng khi khác rỗng. Hai phiên bản có phần số đứng đầu tương đương (như <code>"2.0"</code> và <code>"2"</code>) được coi là bằng nhau.'],
      ['<code>exceptVersion</code> is checked by exact string equality against the installed version string before counting a match.', '<code>exceptVersion</code> được kiểm bằng so chuỗi chính xác với chuỗi phiên bản đang cài trước khi tính là khớp.'],
      ['Every version string starts with at least one non-negative integer segment fitting in a standard 32-bit integer.', 'Mọi chuỗi phiên bản đều bắt đầu bằng ít nhất một đoạn số nguyên không âm vừa trong kiểu số nguyên 32-bit.'],
    ],
    goiY: [
      ['Write a helper <code>compareVersions(a, b)</code> that splits each string by <code>"."</code>, stops at the first non-all-digit segment, and compares integer values with missing entries treated as <code>0</code>.', 'Viết hàm phụ <code>compareVersions(a, b)</code> tách từng chuỗi theo <code>"."</code>, dừng ở đoạn đầu tiên không toàn chữ số, rồi so từng số nguyên với phần thiếu là <code>0</code>.'],
      ['Put <code>installed</code> into a map from plugin name to version, then scan <code>advisories</code> in order and track already-emitted IDs with a set.', 'Đưa <code>installed</code> vào bảng ánh xạ từ tên plugin sang phiên bản, rồi duyệt <code>advisories</code> theo thứ tự và dùng tập hợp để tránh trùng mã.'],
    ],
    loi: [
      ['Comparing version strings alphabetically: <code>"5.11.0" &lt;= "5.9.0"</code> is true as text even though 11 is greater than 9.', 'So phiên bản theo thứ tự chữ cái: <code>"5.11.0" &lt;= "5.9.0"</code> đúng khi so chuỗi dù 11 lớn hơn 9.'],
      ['Using strict <code>&lt;</code> instead of <code>&lt;=</code> on <code>lastAffected</code>, which misses the exact "up to and including" version.', 'Dùng <code>&lt;</code> thay vì <code>&lt;=</code> với <code>lastAffected</code>, bỏ sót đúng phiên bản nằm ở mốc "tới và gồm cả".'],
      ['Forgetting to skip a version that equals <code>exceptVersion</code>, such as a patched backport inside the affected range.', 'Quên bỏ qua phiên bản trùng <code>exceptVersion</code>, chẳng hạn một bản vá nhánh nằm giữa khoảng dính.'],
    ],
    gt: [
      'When a new Jenkins security advisory lands, on-call engineers triage installed plugins (including transitive ones) against version bounds and exemptions before opening patch tickets.',
      'Mỗi khi có thông báo bảo mật Jenkins mới, người trực vận hành cần đối chiếu danh sách plugin đang cài (kể cả phụ thuộc bắc cầu) với khoảng phiên bản dính và bản miễn trừ trước khi mở phiếu vá.',
    ],
    tns: [tn('security advisory', 'thông báo bảo mật'), tn('affected range', 'khoảng phiên bản bị ảnh hưởng')],
    dau: '/** installed: [[plugin, version]], advisories: [[id, plugin, first, last, except]] */\nfunction matchPluginAdvisories(installed, advisories) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function matchPluginAdvisories(installed, advisories) {\n  function parseNums(v) {\n    const parts = v.split(\'.\');\n    const nums = [];\n    for (let i = 0; i < parts.length; i++) {\n      if (!/^[0-9]+$/.test(parts[i])) break;\n      nums.push(Number(parts[i]));\n    }\n    return nums;\n  }\n  function compareVersions(a, b) {\n    const x = parseNums(a);\n    const y = parseNums(b);\n    const len = Math.max(x.length, y.length);\n    for (let i = 0; i < len; i++) {\n      const dx = i < x.length ? x[i] : 0;\n      const dy = i < y.length ? y[i] : 0;\n      if (dx !== dy) return dx < dy ? -1 : 1;\n    }\n    return 0;\n  }\n  const installedMap = new Map();\n  for (let i = 0; i < installed.length; i++) {\n    installedMap.set(installed[i][0], installed[i][1]);\n  }\n  const seen = new Set();\n  const hits = [];\n  for (let i = 0; i < advisories.length; i++) {\n    const [id, plugin, firstVer, lastVer, exceptVer] = advisories[i];\n    if (!installedMap.has(plugin)) continue;\n    const ver = installedMap.get(plugin);\n    if (exceptVer !== \'\' && ver === exceptVer) continue;\n    if (firstVer !== \'\' && compareVersions(ver, firstVer) < 0) continue;\n    if (lastVer !== \'\' && compareVersions(ver, lastVer) > 0) continue;\n    if (!seen.has(id)) {\n      seen.add(id);\n      hits.push(id);\n    }\n  }\n  return hits;\n}\n',
    cases: [
      {
        args: [
          [['configuration-as-code', '2147.v8a8d38'], ['script-security', '1436.v1082ab'], ['git', '5.11.0'], ['assembla', '1.4']],
          [
            ['SECURITY-4429', 'configuration-as-code', '2134.ve13a2f', '2147.v8a8d38', '2140.2142.v3836cd'],
            ['SECURITY-4278', 'script-security', '', '1436.v1082ab', ''],
            ['SECURITY-3692', 'assembla', '', '', ''],
            ['SECURITY-4152', 'workflow-cps', '', '4403.v471713', ''],
          ],
        ],
      },
      {
        args: [
          [['configuration-as-code', '2140.2142.v3836cd'], ['workflow-cps', '4403.v471713']],
          [
            ['SECURITY-4429', 'configuration-as-code', '2134.ve13a2f', '2147.v8a8d38', '2140.2142.v3836cd'],
            ['SECURITY-4152', 'workflow-cps', '4403.v471713', '4403.v471713', ''],
          ],
        ],
      },
      {
        args: [
          [['git', '5.11.0'], ['script-security', '1436.v1082ab']],
          [
            ['SECURITY-5001', 'git', '', '5.9.0', ''],
            ['SECURITY-4278', 'script-security', '', '1436.1438.v3dc5ef', ''],
          ],
        ],
      },
      {
        args: [
          [],
          [['SECURITY-3692', 'assembla', '', '', '']],
        ],
        an: true,
      },
      {
        args: [
          [['git', '5.11.0'], ['junit', '1.8']],
          [],
        ],
        an: true,
      },
      {
        args: [
          [['junit', '2.0'], ['slack', '3.1']],
          [
            ['SECURITY-6010', 'junit', '2', '2.0.0', ''],
            ['SECURITY-6010', 'slack', '3.0', '', ''],
            ['SECURITY-6011', 'junit', '', '2', ''],
          ],
        ],
        an: true,
      },
      {
        args: [
          [['configuration-as-code', '2133.v9999aa'], ['assembla', '1.5'], ['workflow-cps', '4403.4405.vab12cd']],
          [
            ['SECURITY-4429', 'configuration-as-code', '2134.ve13a2f', '2147.v8a8d38', ''],
            ['SECURITY-3692', 'assembla', '', '', '1.5'],
            ['SECURITY-4152', 'workflow-cps', '', '4403.v471713', ''],
            ['SECURITY-7000', 'uninstalled-plugin', '', '', ''],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Compares version strings lexicographically instead of numerically', 'So chuỗi phiên bản theo thứ tự chữ cái thay vì so số'],
        ma: 'function matchPluginAdvisories(installed, advisories) {\n  const map = new Map(installed);\n  const seen = new Set();\n  const hits = [];\n  for (const [id, plugin, firstVer, lastVer, exceptVer] of advisories) {\n    if (!map.has(plugin)) continue;\n    const ver = map.get(plugin);\n    if (exceptVer && ver === exceptVer) continue;\n    if (firstVer && ver < firstVer) continue;\n    if (lastVer && ver > lastVer) continue;\n    if (!seen.has(id)) { seen.add(id); hits.push(id); }\n  }\n  return hits;\n}\n',
      },
      {
        ten: ['Uses strict < and > instead of inclusive bounds', 'Dùng < và > chặt thay vì cận bao gồm dấu bằng'],
        ma: 'function matchPluginAdvisories(installed, advisories) {\n  const nums = (v) => { const r = []; for (const p of v.split(\'.\')) { if (!/^[0-9]+$/.test(p)) break; r.push(Number(p)); } return r; };\n  const cmp = (a, b) => { const x = nums(a), y = nums(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };\n  const map = new Map(installed);\n  const seen = new Set();\n  const hits = [];\n  for (const [id, plugin, firstVer, lastVer, exceptVer] of advisories) {\n    if (!map.has(plugin)) continue;\n    const ver = map.get(plugin);\n    if (exceptVer && ver === exceptVer) continue;\n    if (firstVer && cmp(ver, firstVer) <= 0) continue;\n    if (lastVer && cmp(ver, lastVer) >= 0) continue;\n    if (!seen.has(id)) { seen.add(id); hits.push(id); }\n  }\n  return hits;\n}\n',
      },
      {
        ten: ['Ignores the exceptVersion field', 'Bỏ qua trường phiên bản miễn trừ exceptVersion'],
        ma: 'function matchPluginAdvisories(installed, advisories) {\n  const nums = (v) => { const r = []; for (const p of v.split(\'.\')) { if (!/^[0-9]+$/.test(p)) break; r.push(Number(p)); } return r; };\n  const cmp = (a, b) => { const x = nums(a), y = nums(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };\n  const map = new Map(installed);\n  const seen = new Set();\n  const hits = [];\n  for (const [id, plugin, firstVer, lastVer] of advisories) {\n    if (!map.has(plugin)) continue;\n    const ver = map.get(plugin);\n    if (firstVer && cmp(ver, firstVer) < 0) continue;\n    if (lastVer && cmp(ver, lastVer) > 0) continue;\n    if (!seen.has(id)) { seen.add(id); hits.push(id); }\n  }\n  return hits;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which plugins break in a dependency cascade?', kho: 'MEDIUM', phut: 16, ham: 'findBrokenPlugins',
    kieu: '(string[][] installed, string[][] deps) -> string[]',
    kn: ['graph traversal', 'dependency propagation', 'version comparison'],
    en: '<p>A Jenkins controller keeps only one version of each plugin. If a shared library plugin is downgraded or removed on LabFlow’s controller, plugins that depend on it fail to load — and anything depending on those plugins fails too.</p><p>You are given <code>installed</code> (entries <code>[pluginName, version]</code>, unique plugin names) and <code>deps</code> (entries <code>[pluginName, requiredDep, minVersion]</code>, meaning <code>pluginName</code> requires <code>requiredDep</code> at version <code>&gt;= minVersion</code>). Every version is a non-empty string of dot-separated non-negative integers such as <code>"2.4"</code> or <code>"1.10.0"</code>; compare versions numerically segment by segment, treating missing trailing segments as <code>0</code>.</p><p>This is a simplified model of Jenkins plugin loading (real Jenkins also checks core version, optional dependencies, and disabled flags). An installed plugin <strong>fails to load</strong> if any dependency row for it in <code>deps</code> fails one of these conditions:</p><ul><li><code>requiredDep</code> is not in <code>installed</code>, or</li><li><code>requiredDep</code>’s installed version is strictly less than <code>minVersion</code>, or</li><li><code>requiredDep</code> itself fails to load.</li></ul><p>Return the names of all installed plugins that fail to load, sorted in standard alphabetical (ASCII) order.</p>',
    vi: '<p>Một controller Jenkins chỉ giữ duy nhất một phiên bản của mỗi plugin. Nếu một thư viện plugin dùng chung trên controller của LabFlow bị hạ bản hoặc xoá mất, các plugin phụ thuộc vào nó sẽ nạp hỏng — và mọi plugin phụ thuộc vào chúng cũng hỏng theo dây chuyền.</p><p>Cho <code>installed</code> (các phần tử <code>[pluginName, version]</code>, tên plugin không trùng) và <code>deps</code> (các phần tử <code>[pluginName, requiredDep, minVersion]</code>, nghĩa là <code>pluginName</code> đòi <code>requiredDep</code> có phiên bản <code>&gt;= minVersion</code>). Mọi phiên bản là chuỗi khác rỗng gồm các số nguyên không âm ngăn cách bởi dấu chấm như <code>"2.4"</code> hay <code>"1.10.0"</code>; so sánh số từng đoạn từ trái sang phải, coi các đoạn thiếu phía sau là <code>0</code>.</p><p>Đây là mô hình rút gọn của cách Jenkins nạp plugin (Jenkins thật còn kiểm phiên bản lõi, phụ thuộc tuỳ chọn và trạng thái tắt plugin). Một plugin đang cài bị <strong>nạp hỏng</strong> nếu bất kỳ dòng phụ thuộc nào của nó trong <code>deps</code> vi phạm một trong các điều kiện sau:</p><ul><li><code>requiredDep</code> không có trong <code>installed</code>, hoặc</li><li>phiên bản đã cài của <code>requiredDep</code> nhỏ hơn hẳn <code>minVersion</code>, hoặc</li><li>chính <code>requiredDep</code> bị nạp hỏng.</li></ul><p>Trả về tên mọi plugin đang cài bị nạp hỏng, sắp xếp theo thứ tự chữ cái chuẩn (ASCII).</p>',
    yc: [
      ['If <code>installed</code> is empty or every installed plugin loads cleanly, return <code>[]</code>.', 'Nếu <code>installed</code> rỗng hoặc mọi plugin đang cài đều nạp được, trả về <code>[]</code>.'],
      ['Ignore any row in <code>deps</code> whose <code>pluginName</code> is not in <code>installed</code>.', 'Bỏ qua mọi dòng trong <code>deps</code> có <code>pluginName</code> không nằm trong <code>installed</code>.'],
      ['A plugin may have multiple rows in <code>deps</code> (including multiple rows for the same <code>requiredDep</code>); every requirement must pass.', 'Một plugin có thể có nhiều dòng trong <code>deps</code> (kể cả nhiều dòng cùng trỏ tới một <code>requiredDep</code>); mọi yêu cầu đều phải đạt.'],
      ['Plugin names use lowercase ASCII letters, digits, and hyphens, and there are no circular dependencies among installed plugins.', 'Tên plugin chỉ gồm chữ thường ASCII, chữ số và dấu gạch ngang, và không có vòng phụ thuộc giữa các plugin đang cài.'],
    ],
    goiY: [
      ['First mark every installed plugin that has a direct problem (missing <code>requiredDep</code> or version below <code>minVersion</code>).', 'Trước hết đánh dấu mọi plugin đang cài gặp lỗi trực tiếp (thiếu <code>requiredDep</code> hoặc phiên bản thấp hơn <code>minVersion</code>).'],
      ['Build a reverse adjacency list (<code>requiredDep -&gt; plugins that need it</code>) and run BFS/DFS from the directly broken plugins — or repeat scanning until no new plugin breaks.', 'Dựng danh sách kề ngược (<code>requiredDep -&gt; các plugin cần nó</code>) rồi chạy BFS/DFS từ nhóm lỗi trực tiếp — hoặc lặp lại việc quét tới khi không còn plugin mới nào hỏng.'],
      ['Sort the broken plugin names in ASCII order before returning.', 'Sắp xếp tên các plugin hỏng theo thứ tự ASCII trước khi trả về.'],
    ],
    loi: [
      ['Doing only one pass over <code>deps</code>: if A needs B and B needs missing C, a single pass misses A when A is checked before B.', 'Chỉ quét <code>deps</code> một lượt: nếu A cần B và B cần C bị thiếu, quét một lượt sẽ sót A khi A đứng trước B.'],
      ['Comparing versions as text: <code>"2.10" &lt; "2.4"</code> marks a newer version as broken.', 'So phiên bản như chuỗi chữ: <code>"2.10" &lt; "2.4"</code> báo nhầm bản mới hơn là hỏng.'],
      ['Including <code>pluginName</code> values from <code>deps</code> that are not even in <code>installed</code>.', 'Đưa luôn cả những <code>pluginName</code> trong <code>deps</code> không hề có trong <code>installed</code> vào kết quả.'],
    ],
    gt: [
      'Before removing an old plugin or pinning a downgrade in plugins.txt, tracing the reverse dependency graph tells you which jobs and features will break on restart.',
      'Trước khi gỡ một plugin cũ hoặc hạ bản trong plugins.txt, dò đồ thị phụ thuộc ngược giúp bạn biết trước những tính năng và job nào sẽ hỏng khi khởi động lại.',
    ],
    tns: [tn('transitive dependency', 'phụ thuộc bắc cầu'), tn('dependency graph', 'đồ thị phụ thuộc')],
    dau: '/** installed: [[plugin, version]], deps: [[plugin, requiredDep, minVersion]] */\nfunction findBrokenPlugins(installed, deps) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function findBrokenPlugins(installed, deps) {\n  function isOlder(a, b) {\n    const x = a.split(\'.\').map(Number);\n    const y = b.split(\'.\').map(Number);\n    const len = Math.max(x.length, y.length);\n    for (let i = 0; i < len; i++) {\n      const dx = i < x.length ? x[i] : 0;\n      const dy = i < y.length ? y[i] : 0;\n      if (dx !== dy) return dx < dy;\n    }\n    return false;\n  }\n  const versions = new Map();\n  for (let i = 0; i < installed.length; i++) {\n    versions.set(installed[i][0], installed[i][1]);\n  }\n  const dependents = new Map();\n  const broken = new Set();\n  const queue = [];\n  for (let i = 0; i < deps.length; i++) {\n    const [plugin, req, minVer] = deps[i];\n    if (!versions.has(plugin)) continue;\n    if (!versions.has(req) || isOlder(versions.get(req), minVer)) {\n      if (!broken.has(plugin)) {\n        broken.add(plugin);\n        queue.push(plugin);\n      }\n    } else {\n      if (!dependents.has(req)) dependents.set(req, []);\n      dependents.get(req).push(plugin);\n    }\n  }\n  let head = 0;\n  while (head < queue.length) {\n    const cur = queue[head++];\n    const parents = dependents.get(cur);\n    if (!parents) continue;\n    for (let i = 0; i < parents.length; i++) {\n      if (!broken.has(parents[i])) {\n        broken.add(parents[i]);\n        queue.push(parents[i]);\n      }\n    }\n  }\n  return [...broken].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
    cases: [
      {
        args: [
          [['slack', '5.0'], ['git', '7.1'], ['http-common', '3.2'], ['credentials', '2.1'], ['json-common', '1.4']],
          [
            ['slack', 'http-common', '3.0'],
            ['slack', 'credentials', '2.0'],
            ['git', 'http-common', '2.0'],
            ['git', 'credentials', '2.4'],
            ['http-common', 'json-common', '1.0'],
          ],
        ],
      },
      {
        args: [
          [['slack', '5.0'], ['junit', '1.8'], ['git', '7.1'], ['http-common', '3.2'], ['credentials', '2.5'], ['chart-api', '4.3'], ['ui-common', '2.2']],
          [
            ['slack', 'http-common', '3.0'],
            ['slack', 'credentials', '2.0'],
            ['junit', 'chart-api', '4.0'],
            ['git', 'http-common', '2.0'],
            ['git', 'credentials', '2.4'],
            ['http-common', 'json-common', '1.0'],
            ['chart-api', 'json-common', '1.1'],
            ['chart-api', 'ui-common', '2.0'],
          ],
        ],
      },
      {
        args: [
          [['junit', '1.8'], ['chart-api', '4.3'], ['json-common', '1.4']],
          [['junit', 'chart-api', '4.0'], ['chart-api', 'json-common', '1.1']],
        ],
      },
      {
        args: [
          [],
          [['git', 'credentials', '2.0']],
        ],
        an: true,
      },
      {
        args: [
          [['plugin-a', '1.0'], ['plugin-b', '1.0'], ['plugin-c', '1.0'], ['lib-ok', '2.10'], ['lib-eq', '2.0'], ['lib-old', '2.3']],
          [
            ['plugin-a', 'lib-ok', '2.4'],
            ['plugin-b', 'lib-eq', '2'],
            ['plugin-c', 'lib-old', '2.10'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [['top-app', '1.0'], ['mid-a', '1.0'], ['mid-b', '1.0'], ['base-lib', '1.0']],
          [
            ['top-app', 'mid-a', '1.0'],
            ['mid-a', 'mid-b', '1.0'],
            ['mid-b', 'base-lib', '1.0'],
            ['base-lib', 'missing-core', '1.0'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [['app', '1.0'], ['left', '1.0'], ['right', '1.0'], ['shared', '2.0']],
          [
            ['app', 'left', '1.0'],
            ['app', 'right', '1.0'],
            ['left', 'shared', '1.5'],
            ['right', 'shared', '2.0'],
            ['right', 'shared', '2.1'],
            ['ghost-plugin', 'missing-lib', '1.0'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks only direct dependencies without propagating failures', 'Chỉ kiểm phụ thuộc trực tiếp mà không lan truyền lỗi lên trên'],
        ma: 'function findBrokenPlugins(installed, deps) {\n  const older = (a, b) => { const x = a.split(\'.\').map(Number), y = b.split(\'.\').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0; } return false; };\n  const map = new Map(installed);\n  const broken = new Set();\n  for (const [p, req, min] of deps) {\n    if (!map.has(p)) continue;\n    if (!map.has(req) || older(map.get(req), min)) broken.add(p);\n  }\n  return [...broken].sort();\n}\n',
      },
      {
        ten: ['Compares version strings lexicographically', 'So chuỗi phiên bản theo thứ tự chữ cái'],
        ma: 'function findBrokenPlugins(installed, deps) {\n  const map = new Map(installed);\n  const broken = new Set();\n  let changed = true;\n  while (changed) {\n    changed = false;\n    for (const [p, req, min] of deps) {\n      if (!map.has(p) || broken.has(p)) continue;\n      if (!map.has(req) || map.get(req) < min || broken.has(req)) { broken.add(p); changed = true; }\n    }\n  }\n  return [...broken].sort();\n}\n',
      },
      {
        ten: ['Does not ignore dependency rows for uninstalled plugins', 'Không bỏ qua dòng phụ thuộc của plugin chưa cài'],
        ma: 'function findBrokenPlugins(installed, deps) {\n  const older = (a, b) => { const x = a.split(\'.\').map(Number), y = b.split(\'.\').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d < 0; } return false; };\n  const map = new Map(installed);\n  const broken = new Set();\n  let changed = true;\n  while (changed) {\n    changed = false;\n    for (const [p, req, min] of deps) {\n      if (broken.has(p)) continue;\n      if (!map.has(req) || older(map.get(req), min) || broken.has(req)) { broken.add(p); changed = true; }\n    }\n  }\n  return [...broken].sort();\n}\n',
      },
    ],
  }),
]);
