/** JGC 5.5 — Xác thực và phân quyền Jenkins: soát chính sách JCasC và tính quyền theo thư mục. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-5-5-quyen', '5.5 Authentication and authorization', [
  bai({
    ten: 'Spot unsafe Jenkins auth settings before applying', kho: 'EASY', phut: 10, ham: 'auditMatrixPolicy',
    kieu: '(bool allowsSignup, string strategy, string[][] entries) -> string[]',
    kn: ['security audit', 'policy checks', 'deduplication'],
    en: '<p>Before merging a change to LabFlow’s Jenkins JCasC file, your CI check audits the global authentication and authorization block. You are given:</p><ul><li><code>allowsSignup</code>: whether the local user database allows self-registration.</li><li><code>strategy</code>: the authorization strategy name (for example <code>"projectMatrix"</code>, <code>"globalMatrix"</code>, <code>"loggedInUsersCanDoAnything"</code>, <code>"unsecured"</code>, or <code>"legacy"</code>).</li><li><code>entries</code>: global matrix rows <code>[subjectType, subjectName, permission]</code>, where <code>subjectType</code> is <code>"user"</code>, <code>"group"</code>, or <code>"userOrGroup"</code>.</li></ul><p>This is a simplified model of a JCasC security linter (real reviews also check SSO/LDAP settings, folder matrices, and build authorization). Check these five independent rules and return all triggered finding codes, each at most once, in this exact order:</p><ul><li><code>"OPEN_SIGNUP"</code>: <code>allowsSignup</code> is <code>true</code>.</li><li><code>"WEAK_STRATEGY"</code>: <code>strategy</code> is neither <code>"projectMatrix"</code> nor <code>"globalMatrix"</code>.</li><li><code>"ANONYMOUS_ACCESS"</code>: at least one row in <code>entries</code> has <code>subjectName === "anonymous"</code>.</li><li><code>"BROAD_AUTHENTICATED"</code>: at least one row in <code>entries</code> has <code>subjectName === "authenticated"</code> and <code>permission !== "Overall/Read"</code>.</li><li><code>"AMBIGUOUS_SUBJECT"</code>: at least one row in <code>entries</code> has <code>subjectType === "userOrGroup"</code>.</li></ul>',
    vi: '<p>Trước khi gộp thay đổi vào tệp JCasC Jenkins của LabFlow, bước kiểm tra tự động trong CI sẽ soát khối xác thực và phân quyền toàn cục. Bạn được cho:</p><ul><li><code>allowsSignup</code>: kho tài khoản cục bộ có đang mở tự đăng ký hay không.</li><li><code>strategy</code>: tên chiến lược phân quyền (ví dụ <code>"projectMatrix"</code>, <code>"globalMatrix"</code>, <code>"loggedInUsersCanDoAnything"</code>, <code>"unsecured"</code> hoặc <code>"legacy"</code>).</li><li><code>entries</code>: các dòng bảng quyền toàn cục <code>[subjectType, subjectName, permission]</code>, trong đó <code>subjectType</code> là <code>"user"</code>, <code>"group"</code> hoặc <code>"userOrGroup"</code>.</li></ul><p>Đây là mô hình rút gọn của công cụ soát bảo mật JCasC (soát thật còn kiểm cấu hình SSO/LDAP, bảng quyền theo thư mục và quyền chạy build). Kiểm đủ năm luật độc lập sau và trả về mọi mã lỗi bị dính, mỗi mã nhiều nhất một lần, theo đúng thứ tự này:</p><ul><li><code>"OPEN_SIGNUP"</code>: <code>allowsSignup</code> là <code>true</code>.</li><li><code>"WEAK_STRATEGY"</code>: <code>strategy</code> không phải <code>"projectMatrix"</code> và cũng không phải <code>"globalMatrix"</code>.</li><li><code>"ANONYMOUS_ACCESS"</code>: có ít nhất một dòng trong <code>entries</code> có <code>subjectName === "anonymous"</code>.</li><li><code>"BROAD_AUTHENTICATED"</code>: có ít nhất một dòng trong <code>entries</code> có <code>subjectName === "authenticated"</code> và <code>permission !== "Overall/Read"</code>.</li><li><code>"AMBIGUOUS_SUBJECT"</code>: có ít nhất một dòng trong <code>entries</code> có <code>subjectType === "userOrGroup"</code>.</li></ul>',
    yc: [
      ['If no rule is violated, return <code>[]</code>.', 'Nếu không vi phạm luật nào, trả về <code>[]</code>.'],
      ['A single row in <code>entries</code> can trigger more than one code — for example, <code>["userOrGroup", "anonymous", "Overall/Read"]</code> triggers both <code>"ANONYMOUS_ACCESS"</code> and <code>"AMBIGUOUS_SUBJECT"</code>.', 'Một dòng trong <code>entries</code> có thể dính nhiều mã cùng lúc — ví dụ <code>["userOrGroup", "anonymous", "Overall/Read"]</code> dính cả <code>"ANONYMOUS_ACCESS"</code> lẫn <code>"AMBIGUOUS_SUBJECT"</code>.'],
      ['Evaluate all five rules even when <code>strategy</code> is weak or <code>entries</code> is empty.', 'Kiểm đủ cả năm luật ngay cả khi <code>strategy</code> yếu hoặc <code>entries</code> rỗng.'],
    ],
    goiY: [
      ['Track five boolean flags — one per rule — and update the three entry-based flags with independent <code>if</code> statements inside a single loop over <code>entries</code>.', 'Dùng năm cờ boolean — mỗi luật một cờ — và cập nhật ba cờ theo dòng bằng ba câu lệnh <code>if</code> độc lập trong một vòng lặp duyệt <code>entries</code>.'],
      ['After the loop, push each code whose flag is <code>true</code> in the exact required order.', 'Sau vòng lặp, thêm từng mã có cờ <code>true</code> vào mảng kết quả theo đúng thứ tự đề yêu cầu.'],
    ],
    loi: [
      ['Flagging <code>authenticated</code> even when its only permission is <code>"Overall/Read"</code>, which is the standard entry permission for logged-in users.', 'Báo lỗi <code>authenticated</code> ngay cả khi nó chỉ có <code>"Overall/Read"</code>, vốn là quyền vào cửa chuẩn cho người đã đăng nhập.'],
      ['Using <code>else if</code> between the row checks, which drops a second violation on the same row.', 'Dùng <code>else if</code> giữa các điều kiện kiểm dòng, làm sót lỗi thứ hai trên cùng một dòng.'],
      ['Pushing codes directly inside the loop without deduplicating or keeping the required order.', 'Đẩy mã lỗi thẳng vào mảng trong vòng lặp mà không khử trùng lặp hoặc làm sai thứ tự.'],
    ],
    gt: [
      'Running an automated policy check on JCasC pull requests catches accidental anonymous access, open sign-up, and ambiguous userOrGroup rules before they ever reach production Jenkins.',
      'Chạy bước soát chính sách tự động trên pull request JCasC giúp chặn sớm lỗi mở đăng ký tự do, cấp quyền cho anonymous hay khai userOrGroup mơ hồ trước khi nạp lên Jenkins thật.',
    ],
    tns: [tn('security realm', 'nguồn danh tính'), tn('authorization strategy', 'chiến lược phân quyền')],
    dau: '/** entries: [[subjectType, subjectName, permission]] */\nfunction auditMatrixPolicy(allowsSignup, strategy, entries) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function auditMatrixPolicy(allowsSignup, strategy, entries) {\n  const openSignup = allowsSignup;\n  const weakStrategy = strategy !== \'projectMatrix\' && strategy !== \'globalMatrix\';\n  let anonAccess = false;\n  let broadAuth = false;\n  let ambiguous = false;\n  for (let i = 0; i < entries.length; i++) {\n    const [subjectType, subjectName, perm] = entries[i];\n    if (subjectName === \'anonymous\') anonAccess = true;\n    if (subjectName === \'authenticated\' && perm !== \'Overall/Read\') broadAuth = true;\n    if (subjectType === \'userOrGroup\') ambiguous = true;\n  }\n  const findings = [];\n  if (openSignup) findings.push(\'OPEN_SIGNUP\');\n  if (weakStrategy) findings.push(\'WEAK_STRATEGY\');\n  if (anonAccess) findings.push(\'ANONYMOUS_ACCESS\');\n  if (broadAuth) findings.push(\'BROAD_AUTHENTICATED\');\n  if (ambiguous) findings.push(\'AMBIGUOUS_SUBJECT\');\n  return findings;\n}\n',
    cases: [
      {
        args: [
          false,
          'projectMatrix',
          [['group', 'devops', 'Overall/Administer'], ['group', 'authenticated', 'Overall/Read']],
        ],
      },
      {
        args: [
          true,
          'globalMatrix',
          [
            ['user', 'anonymous', 'Overall/Read'],
            ['user', 'anonymous', 'Job/Read'],
            ['group', 'authenticated', 'Overall/Administer'],
            ['userOrGroup', 'team-web', 'Job/Configure'],
          ],
        ],
      },
      {
        args: [false, 'loggedInUsersCanDoAnything', []],
      },
      {
        args: [false, 'globalMatrix', []],
        an: true,
      },
      {
        args: [
          false,
          'projectMatrix',
          [
            ['userOrGroup', 'anonymous', 'Overall/Read'],
            ['userOrGroup', 'authenticated', 'Job/Build'],
            ['user', 'anonymous', 'Job/Read'],
          ],
        ],
        an: true,
      },
      {
        args: [
          true,
          'unsecured',
          [
            ['userOrGroup', 'team-mobile', 'Job/Read'],
            ['group', 'authenticated', 'Job/Build'],
            ['user', 'anonymous', 'Overall/Read'],
          ],
        ],
        an: true,
      },
      {
        args: [
          false,
          'projectMatrix',
          [
            ['group', 'authenticated', 'Overall/Read'],
            ['group', 'authenticated', 'Overall/Read'],
            ['user', 'web-lead', 'Job/Configure'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Flags authenticated even when permission is only Overall/Read', 'Báo lỗi authenticated ngay cả khi chỉ có quyền Overall/Read'],
        ma: 'function auditMatrixPolicy(allowsSignup, strategy, entries) {\n  const out = [];\n  if (allowsSignup) out.push(\'OPEN_SIGNUP\');\n  if (strategy !== \'projectMatrix\' && strategy !== \'globalMatrix\') out.push(\'WEAK_STRATEGY\');\n  if (entries.some((e) => e[1] === \'anonymous\')) out.push(\'ANONYMOUS_ACCESS\');\n  if (entries.some((e) => e[1] === \'authenticated\')) out.push(\'BROAD_AUTHENTICATED\');\n  if (entries.some((e) => e[0] === \'userOrGroup\')) out.push(\'AMBIGUOUS_SUBJECT\');\n  return out;\n}\n',
      },
      {
        ten: ['Uses else-if on entry checks so a single row triggers only one finding', 'Dùng else-if khi kiểm từng dòng nên một dòng chỉ báo một lỗi'],
        ma: 'function auditMatrixPolicy(allowsSignup, strategy, entries) {\n  let anon = false, broad = false, amb = false;\n  for (const [t, n, p] of entries) {\n    if (t === \'userOrGroup\') amb = true;\n    else if (n === \'anonymous\') anon = true;\n    else if (n === \'authenticated\' && p !== \'Overall/Read\') broad = true;\n  }\n  const out = [];\n  if (allowsSignup) out.push(\'OPEN_SIGNUP\');\n  if (strategy !== \'projectMatrix\' && strategy !== \'globalMatrix\') out.push(\'WEAK_STRATEGY\');\n  if (anon) out.push(\'ANONYMOUS_ACCESS\');\n  if (broad) out.push(\'BROAD_AUTHENTICATED\');\n  if (amb) out.push(\'AMBIGUOUS_SUBJECT\');\n  return out;\n}\n',
      },
      {
        ten: ['Does not deduplicate findings when multiple rows fail the same rule', 'Không khử trùng lặp khi nhiều dòng vi phạm cùng một luật'],
        ma: 'function auditMatrixPolicy(allowsSignup, strategy, entries) {\n  const out = [];\n  if (allowsSignup) out.push(\'OPEN_SIGNUP\');\n  if (strategy !== \'projectMatrix\' && strategy !== \'globalMatrix\') out.push(\'WEAK_STRATEGY\');\n  for (const [t, n, p] of entries) {\n    if (n === \'anonymous\') out.push(\'ANONYMOUS_ACCESS\');\n    if (n === \'authenticated\' && p !== \'Overall/Read\') out.push(\'BROAD_AUTHENTICATED\');\n    if (t === \'userOrGroup\') out.push(\'AMBIGUOUS_SUBJECT\');\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Who can touch which LabFlow Jenkins folder?', kho: 'MEDIUM', phut: 16, ham: 'evaluateFolderPermissions',
    kieu: '(string strategy, string user, string[] userGroups, string[][] folderModes, string[][] entries, string[][] checks) -> bool[]',
    kn: ['access control', 'hierarchy traversal', 'set operations'],
    en: '<p>To verify LabFlow’s folder permissions before rolling them out, you run a list of expected access checks against the matrix policy. This is a simplified model of Jenkins’s <code>matrix-auth</code> plugin (it models <code>Overall/Administer</code>, the <code>Overall/Read</code> gate, the three folder inheritance modes, and <code>Job/Configure</code> implying <code>Run/Replay</code>; it omits other implied permissions, agent/view scopes, and case-insensitive matching).</p><p>You are given:</p><ul><li><code>strategy</code>: either <code>"projectMatrix"</code> or <code>"globalMatrix"</code>.</li><li><code>user</code>: logged-in username, or <code>""</code> for an unauthenticated visitor.</li><li><code>userGroups</code>: groups the user belongs to (ignored when <code>user === ""</code>).</li><li><code>folderModes</code>: rows <code>[folderPath, mode]</code> where <code>mode</code> is <code>"inheriting"</code>, <code>"inheritingGlobal"</code>, or <code>"nonInheriting"</code>. Any folder not listed defaults to <code>"inheriting"</code>.</li><li><code>entries</code>: additive grant rows <code>[scope, subjectType, subjectName, permission]</code>, where <code>scope</code> is <code>""</code> for global or a folder path like <code>"web/deploy-prod"</code>, and <code>subjectType</code> is <code>"user"</code> or <code>"group"</code>.</li><li><code>checks</code>: queries <code>[folderPath, permission]</code> to evaluate.</li></ul><p>Rules (permissions are additive only):</p><ul><li>Every caller matches <code>("user", "anonymous")</code> (in Jenkins’s <code>matrix-auth</code>, built-in <code>anonymous</code> is a user principal whose grants apply to everyone, including logged-in users). If <code>user !== ""</code>, the caller also matches <code>("group", "authenticated")</code>, <code>("user", user)</code>, and <code>("group", g)</code> for each <code>g</code> in <code>userGroups</code>.</li><li>If global grants include <code>"Overall/Administer"</code>, every check returns <code>true</code> (even in <code>"nonInheriting"</code> folders).</li><li>Otherwise, if global grants do <strong>not</strong> include <code>"Overall/Read"</code>, every check returns <code>false</code>.</li><li>Under <code>"globalMatrix"</code>, folder entries are ignored and effective permissions equal global grants. Under <code>"projectMatrix"</code>, effective permissions at <code>folderPath</code> are: <code>parent + own</code> for <code>"inheriting"</code> (the parent of a top-level folder like <code>"web"</code> is global <code>""</code>); <code>global + own</code> for <code>"inheritingGlobal"</code>; and <code>own</code> only for <code>"nonInheriting"</code>.</li><li>If a folder’s effective permissions include <code>"Job/Configure"</code>, they also grant <code>"Run/Replay"</code>.</li></ul><p>Return a boolean array of the same length as <code>checks</code>.</p>',
    vi: '<p>Để kiểm tra bảng quyền thư mục của LabFlow trước khi áp dụng, bạn chạy một danh sách kiểm chứng kỳ vọng trên chính sách matrix. Đây là mô hình rút gọn của plugin <code>matrix-auth</code> trên Jenkins (mô phỏng <code>Overall/Administer</code>, cửa vào <code>Overall/Read</code>, ba chế độ kế thừa của thư mục và <code>Job/Configure</code> kéo theo <code>Run/Replay</code>; bỏ qua các quyền kéo theo khác, phạm vi agent/view và so sánh không phân biệt hoa thường).</p><p>Bạn được cho:</p><ul><li><code>strategy</code>: <code>"projectMatrix"</code> hoặc <code>"globalMatrix"</code>.</li><li><code>user</code>: tên người dùng đã đăng nhập, hoặc <code>""</code> nếu là khách chưa đăng nhập.</li><li><code>userGroups</code>: danh sách nhóm của người dùng (bị bỏ qua khi <code>user === ""</code>).</li><li><code>folderModes</code>: các dòng <code>[folderPath, mode]</code> với <code>mode</code> là <code>"inheriting"</code>, <code>"inheritingGlobal"</code> hoặc <code>"nonInheriting"</code>. Thư mục không liệt kê sẽ mặc định là <code>"inheriting"</code>.</li><li><code>entries</code>: các dòng cấp quyền dạng cộng <code>[scope, subjectType, subjectName, permission]</code>, với <code>scope</code> là <code>""</code> cho toàn cục hoặc đường dẫn thư mục như <code>"web/deploy-prod"</code>, còn <code>subjectType</code> là <code>"user"</code> hoặc <code>"group"</code>.</li><li><code>checks</code>: các câu hỏi <code>[folderPath, permission]</code> cần đánh giá.</li></ul><p>Quy tắc (quyền chỉ cộng, không trừ):</p><ul><li>Mọi người gọi đều mang danh tính <code>("user", "anonymous")</code> (trong <code>matrix-auth</code> của Jenkins, <code>anonymous</code> dựng sẵn là định danh <code>user</code> và quyền của nó áp cho tất cả mọi người, kể cả người đã đăng nhập). Nếu <code>user !== ""</code>, họ mang thêm <code>("group", "authenticated")</code>, <code>("user", user)</code> và <code>("group", g)</code> với mỗi <code>g</code> trong <code>userGroups</code>.</li><li>Nếu quyền toàn cục có <code>"Overall/Administer"</code>, mọi câu hỏi trả về <code>true</code> (kể cả trong thư mục <code>"nonInheriting"</code>).</li><li>Ngược lại, nếu quyền toàn cục <strong>không</strong> có <code>"Overall/Read"</code>, mọi câu hỏi trả về <code>false</code>.</li><li>Với <code>"globalMatrix"</code>, quyền riêng của thư mục bị bỏ qua nên quyền hiệu lực luôn là quyền toàn cục. Với <code>"projectMatrix"</code>, quyền hiệu lực tại <code>folderPath</code> là: <code>cha + riêng</code> với <code>"inheriting"</code> (cha của thư mục cấp một như <code>"web"</code> là toàn cục <code>""</code>); <code>toàn cục + riêng</code> với <code>"inheritingGlobal"</code>; và chỉ <code>riêng</code> với <code>"nonInheriting"</code>.</li><li>Nếu quyền hiệu lực tại một thư mục có <code>"Job/Configure"</code> thì tự động có thêm <code>"Run/Replay"</code>.</li></ul><p>Trả về mảng boolean có cùng độ dài với <code>checks</code>.</p>',
    yc: [
      ['If <code>checks</code> is empty, return <code>[]</code>.', 'Nếu <code>checks</code> rỗng, trả về <code>[]</code>.'],
      ['Each <code>folderPath</code> in <code>folderModes</code> appears at most once. Folder paths are non-empty slash-separated names without leading or trailing slashes.', 'Mỗi <code>folderPath</code> trong <code>folderModes</code> xuất hiện nhiều nhất một lần. Đường dẫn thư mục là chuỗi khác rỗng ngăn cách bằng dấu gạch chéo, không có dấu gạch chéo ở đầu hay cuối.'],
      ['Every queried permission in <code>checks</code> is a job/folder permission (not an <code>Overall/*</code> permission).', 'Mọi quyền được hỏi trong <code>checks</code> đều là quyền cấp job/thư mục (không hỏi quyền <code>Overall/*</code>).'],
    ],
    goiY: [
      ['Build a set of caller identity keys like <code>"user:anonymous"</code>, and group matching permissions by <code>scope</code> first.', 'Dựng tập khoá danh tính như <code>"user:anonymous"</code>, rồi gom sẵn các quyền khớp với người gọi theo từng <code>scope</code>.'],
      ['Check global <code>Overall/Administer</code> and <code>Overall/Read</code> up front before walking any folder.', 'Kiểm <code>Overall/Administer</code> và <code>Overall/Read</code> ở toàn cục trước khi duyệt bất kỳ thư mục nào.'],
      ['For a folder under <code>projectMatrix</code>, recursively compute <code>effective(parent)</code> for <code>inheriting</code>, jump straight to global for <code>inheritingGlobal</code>, or take only own grants for <code>nonInheriting</code>.', 'Với một thư mục dưới <code>projectMatrix</code>, tính đệ quy <code>effective(cha)</code> cho <code>inheriting</code>, lấy thẳng toàn cục cho <code>inheritingGlobal</code>, hoặc chỉ lấy quyền riêng cho <code>nonInheriting</code>.'],
    ],
    loi: [
      ['Allowing folder-level permissions when the user lacks global <code>Overall/Read</code>.', 'Cho qua quyền trên thư mục dù người dùng không có <code>Overall/Read</code> ở toàn cục.'],
      ['Still applying folder entries when <code>strategy</code> is <code>"globalMatrix"</code>.', 'Vẫn cộng quyền của thư mục khi <code>strategy</code> là <code>"globalMatrix"</code>.'],
      ['Forgetting that <code>Job/Configure</code> implies <code>Run/Replay</code>, or mixing up <code>inheritingGlobal</code> with <code>inheriting</code>.', 'Quên rằng <code>Job/Configure</code> kéo theo <code>Run/Replay</code>, hoặc nhầm <code>inheritingGlobal</code> với <code>inheriting</code>.'],
    ],
    gt: [
      'When a teammate says they cannot see a job or can accidentally trigger production deploys, evaluating effective folder permissions against expectations pinpoints whether the bug is the strategy, inheritance mode, or group mapping.',
      'Khi đồng đội báo không thấy job hoặc lại bấm được deploy production, tính quyền hiệu lực theo từng thư mục và đối chiếu kỳ vọng giúp chỉ ra ngay lỗi nằm ở chiến lược, chế độ kế thừa hay nhóm.',
    ],
    tns: [tn('matrix security', 'bảng quyền matrix'), tn('inheritance strategy', 'chiến lược kế thừa')],
    dau: '/** Returns boolean[] indicating whether each [folderPath, permission] check is allowed */\nfunction evaluateFolderPermissions(strategy, user, userGroups, folderModes, entries, checks) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function evaluateFolderPermissions(strategy, user, userGroups, folderModes, entries, checks) {\n  if (checks.length === 0) return [];\n  const ids = new Set([\'user:anonymous\']);\n  if (user !== \'\') {\n    ids.add(\'group:authenticated\');\n    ids.add(\'user:\' + user);\n    for (let i = 0; i < userGroups.length; i++) {\n      ids.add(\'group:\' + userGroups[i]);\n    }\n  }\n  const byScope = new Map();\n  for (let i = 0; i < entries.length; i++) {\n    const [scope, type, name, perm] = entries[i];\n    if (!ids.has(type + \':\' + name)) continue;\n    if (!byScope.has(scope)) byScope.set(scope, new Set());\n    byScope.get(scope).add(perm);\n  }\n  const globalPerms = byScope.get(\'\') || new Set();\n  if (globalPerms.has(\'Overall/Administer\')) {\n    return checks.map(() => true);\n  }\n  if (!globalPerms.has(\'Overall/Read\')) {\n    return checks.map(() => false);\n  }\n  const modes = new Map();\n  for (let i = 0; i < folderModes.length; i++) {\n    modes.set(folderModes[i][0], folderModes[i][1]);\n  }\n  const cache = new Map();\n  function effective(path) {\n    if (strategy === \'globalMatrix\' || path === \'\') return globalPerms;\n    if (cache.has(path)) return cache.get(path);\n    const mode = modes.get(path) || \'inheriting\';\n    const own = byScope.get(path) || new Set();\n    const result = new Set(own);\n    if (mode === \'inheriting\') {\n      const slash = path.lastIndexOf(\'/\');\n      const parent = slash === -1 ? \'\' : path.slice(0, slash);\n      for (const p of effective(parent)) result.add(p);\n    } else if (mode === \'inheritingGlobal\') {\n      for (const p of globalPerms) result.add(p);\n    }\n    cache.set(path, result);\n    return result;\n  }\n  return checks.map(([folderPath, perm]) => {\n    const eff = effective(folderPath);\n    if (eff.has(perm)) return true;\n    if (perm === \'Run/Replay\' && eff.has(\'Job/Configure\')) return true;\n    return false;\n  });\n}\n',
    cases: [
      {
        args: [
          'projectMatrix',
          'web-dev',
          ['team-web'],
          [['web', 'inheriting'], ['web/deploy-prod', 'nonInheriting'], ['mobile', 'inheriting']],
          [
            ['', 'group', 'devops', 'Overall/Administer'],
            ['', 'group', 'authenticated', 'Overall/Read'],
            ['web', 'group', 'team-web', 'Job/Read'],
            ['web', 'group', 'team-web', 'Job/Build'],
            ['web', 'user', 'web-lead', 'Job/Configure'],
            ['web/deploy-prod', 'user', 'web-lead', 'Job/Build'],
            ['mobile', 'group', 'team-mobile', 'Job/Build'],
          ],
          [['web', 'Job/Build'], ['web', 'Job/Configure'], ['web/deploy-prod', 'Job/Build'], ['mobile', 'Job/Build']],
        ],
      },
      {
        args: [
          'projectMatrix',
          'web-lead',
          ['team-web'],
          [['web', 'inheriting'], ['web/deploy-prod', 'nonInheriting']],
          [
            ['', 'group', 'authenticated', 'Overall/Read'],
            ['web', 'group', 'team-web', 'Job/Build'],
            ['web', 'user', 'web-lead', 'Job/Configure'],
            ['web/deploy-prod', 'user', 'web-lead', 'Job/Read'],
            ['web/deploy-prod', 'user', 'web-lead', 'Job/Build'],
          ],
          [['web', 'Run/Replay'], ['web/deploy-prod', 'Job/Build'], ['web/deploy-prod', 'Job/Configure'], ['web/deploy-prod', 'Run/Replay']],
        ],
      },
      {
        args: [
          'projectMatrix',
          'ops-admin',
          ['devops'],
          [['web/deploy-prod', 'nonInheriting']],
          [
            ['', 'group', 'devops', 'Overall/Administer'],
            ['web/deploy-prod', 'user', 'web-lead', 'Job/Build'],
          ],
          [['web/deploy-prod', 'Job/Configure'], ['web/deploy-prod', 'Run/Replay']],
        ],
      },
      {
        args: [
          'projectMatrix',
          'web-dev',
          ['team-web'],
          [],
          [['', 'group', 'authenticated', 'Overall/Read']],
          [],
        ],
        an: true,
      },
      {
        args: [
          'projectMatrix',
          'intern-1',
          ['team-web'],
          [['web', 'inheriting']],
          [
            ['web', 'group', 'team-web', 'Job/Read'],
            ['web', 'group', 'team-web', 'Job/Build'],
          ],
          [['web', 'Job/Read'], ['web', 'Job/Build']],
        ],
        an: true,
      },
      {
        args: [
          'globalMatrix',
          'web-dev',
          ['team-web'],
          [['web', 'inheriting']],
          [
            ['', 'group', 'authenticated', 'Overall/Read'],
            ['', 'group', 'team-web', 'Job/Configure'],
            ['web', 'group', 'team-web', 'Job/Build'],
          ],
          [['web', 'Job/Build'], ['web', 'Run/Replay']],
        ],
        an: true,
      },
      {
        args: [
          'projectMatrix',
          'web-dev',
          ['team-web'],
          [['labflow', 'inheriting'], ['labflow/web', 'inheritingGlobal']],
          [
            ['', 'group', 'authenticated', 'Overall/Read'],
            ['', 'user', 'anonymous', 'Job/Read'],
            ['labflow', 'group', 'team-web', 'Job/Configure'],
            ['labflow/web', 'group', 'team-web', 'Job/Build'],
            ['labflow/web/deploy-prod', 'group', 'team-web', 'Job/Cancel'],
          ],
          [
            ['labflow/web/deploy-prod', 'Job/Read'],
            ['labflow/web/deploy-prod', 'Job/Build'],
            ['labflow/web/deploy-prod', 'Job/Cancel'],
            ['labflow/web/deploy-prod', 'Job/Configure'],
            ['labflow/web/deploy-prod', 'Run/Replay'],
          ],
        ],
        an: true,
      },
      {
        args: [
          'projectMatrix',
          '',
          ['devops', 'team-web'],
          [['public', 'inheriting'], ['public/status', 'inheritingGlobal'], ['public/secret', 'nonInheriting']],
          [
            ['', 'group', 'devops', 'Overall/Administer'],
            ['', 'user', 'anonymous', 'Overall/Read'],
            ['', 'user', 'anonymous', 'Job/Read'],
            ['', 'group', 'authenticated', 'Job/Build'],
            ['public', 'user', 'anonymous', 'Job/Workspace'],
          ],
          [
            ['public', 'Job/Read'],
            ['public', 'Job/Build'],
            ['public/status', 'Job/Read'],
            ['public/status', 'Job/Workspace'],
            ['public/secret', 'Job/Read'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Forgets the global Overall/Read requirement', 'Quên kiểm điều kiện Overall/Read ở toàn cục'],
        ma: 'function evaluateFolderPermissions(strategy, user, userGroups, folderModes, entries, checks) {\n  const ids = new Set([\'user:anonymous\']);\n  if (user) { ids.add(\'group:authenticated\'); ids.add(\'user:\' + user); for (const g of userGroups) ids.add(\'group:\' + g); }\n  const byScope = new Map();\n  for (const [s, t, n, p] of entries) { if (!ids.has(t + \':\' + n)) continue; if (!byScope.has(s)) byScope.set(s, new Set()); byScope.get(s).add(p); }\n  const g = byScope.get(\'\') || new Set();\n  if (g.has(\'Overall/Administer\')) return checks.map(() => true);\n  const modes = new Map(folderModes);\n  const eff = (path) => {\n    if (strategy === \'globalMatrix\' || !path) return g;\n    const m = modes.get(path) || \'inheriting\';\n    const res = new Set(byScope.get(path) || []);\n    if (m === \'inheriting\') { const k = path.lastIndexOf(\'/\'); for (const p of eff(k < 0 ? \'\' : path.slice(0, k))) res.add(p); }\n    else if (m === \'inheritingGlobal\') { for (const p of g) res.add(p); }\n    return res;\n  };\n  return checks.map(([fp, perm]) => { const e = eff(fp); return e.has(perm) || (perm === \'Run/Replay\' && e.has(\'Job/Configure\')); });\n}\n',
      },
      {
        ten: ['Still uses folder entries under globalMatrix', 'Vẫn dùng quyền của thư mục khi chiến lược là globalMatrix'],
        ma: 'function evaluateFolderPermissions(strategy, user, userGroups, folderModes, entries, checks) {\n  const ids = new Set([\'user:anonymous\']);\n  if (user) { ids.add(\'group:authenticated\'); ids.add(\'user:\' + user); for (const g of userGroups) ids.add(\'group:\' + g); }\n  const byScope = new Map();\n  for (const [s, t, n, p] of entries) { if (!ids.has(t + \':\' + n)) continue; if (!byScope.has(s)) byScope.set(s, new Set()); byScope.get(s).add(p); }\n  const g = byScope.get(\'\') || new Set();\n  if (g.has(\'Overall/Administer\')) return checks.map(() => true);\n  if (!g.has(\'Overall/Read\')) return checks.map(() => false);\n  const modes = new Map(folderModes);\n  const eff = (path) => {\n    if (!path) return g;\n    const m = modes.get(path) || \'inheriting\';\n    const res = new Set(byScope.get(path) || []);\n    if (m === \'inheriting\') { const k = path.lastIndexOf(\'/\'); for (const p of eff(k < 0 ? \'\' : path.slice(0, k))) res.add(p); }\n    else if (m === \'inheritingGlobal\') { for (const p of g) res.add(p); }\n    return res;\n  };\n  return checks.map(([fp, perm]) => { const e = eff(fp); return e.has(perm) || (perm === \'Run/Replay\' && e.has(\'Job/Configure\')); });\n}\n',
      },
      {
        ten: ['Forgets that Job/Configure implies Run/Replay', 'Quên rằng Job/Configure kéo theo Run/Replay'],
        ma: 'function evaluateFolderPermissions(strategy, user, userGroups, folderModes, entries, checks) {\n  const ids = new Set([\'user:anonymous\']);\n  if (user) { ids.add(\'group:authenticated\'); ids.add(\'user:\' + user); for (const g of userGroups) ids.add(\'group:\' + g); }\n  const byScope = new Map();\n  for (const [s, t, n, p] of entries) { if (!ids.has(t + \':\' + n)) continue; if (!byScope.has(s)) byScope.set(s, new Set()); byScope.get(s).add(p); }\n  const g = byScope.get(\'\') || new Set();\n  if (g.has(\'Overall/Administer\')) return checks.map(() => true);\n  if (!g.has(\'Overall/Read\')) return checks.map(() => false);\n  const modes = new Map(folderModes);\n  const eff = (path) => {\n    if (strategy === \'globalMatrix\' || !path) return g;\n    const m = modes.get(path) || \'inheriting\';\n    const res = new Set(byScope.get(path) || []);\n    if (m === \'inheriting\') { const k = path.lastIndexOf(\'/\'); for (const p of eff(k < 0 ? \'\' : path.slice(0, k))) res.add(p); }\n    else if (m === \'inheritingGlobal\') { for (const p of g) res.add(p); }\n    return res;\n  };\n  return checks.map(([fp, perm]) => eff(fp).has(perm));\n}\n',
      },
      {
        ten: ['Treats inheritingGlobal the same as inheriting', 'Xử lý inheritingGlobal giống như inheriting'],
        ma: 'function evaluateFolderPermissions(strategy, user, userGroups, folderModes, entries, checks) {\n  const ids = new Set([\'user:anonymous\']);\n  if (user) { ids.add(\'group:authenticated\'); ids.add(\'user:\' + user); for (const g of userGroups) ids.add(\'group:\' + g); }\n  const byScope = new Map();\n  for (const [s, t, n, p] of entries) { if (!ids.has(t + \':\' + n)) continue; if (!byScope.has(s)) byScope.set(s, new Set()); byScope.get(s).add(p); }\n  const g = byScope.get(\'\') || new Set();\n  if (g.has(\'Overall/Administer\')) return checks.map(() => true);\n  if (!g.has(\'Overall/Read\')) return checks.map(() => false);\n  const modes = new Map(folderModes);\n  const eff = (path) => {\n    if (strategy === \'globalMatrix\' || !path) return g;\n    const m = modes.get(path) || \'inheriting\';\n    const res = new Set(byScope.get(path) || []);\n    if (m !== \'nonInheriting\') { const k = path.lastIndexOf(\'/\'); for (const p of eff(k < 0 ? \'\' : path.slice(0, k))) res.add(p); }\n    return res;\n  };\n  return checks.map(([fp, perm]) => { const e = eff(fp); return e.has(perm) || (perm === \'Run/Replay\' && e.has(\'Job/Configure\')); });\n}\n',
      },
    ],
  }),
]);
