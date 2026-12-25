/** Jenkins & GitLab CI 4.2 — loại credential, phạm vi và độ phủ của folder. */
import { bai, mod } from './_chung.mjs';
const tn = (en, vi) => ({ en, vi });

export default mod('jgc-4-2-credentials', '4.2 Credential types, scopes and withCredentials', [
  bai({
    ten: 'Check withCredentials bindings', kho: 'EASY', phut: 10, ham: 'checkCredentialBindings',
    kieu: '(string[][] store, string[][] requests) -> string[]',
    kn: ['hash map', 'validation'],
    en: '<p>A LabFlow Jenkinsfile fails in its <code>withCredentials</code> block, and you need to diagnose each binding request before re-running the build. This is a simplified single-store model of Jenkins Credentials Binding and SSH Agent rules (it ignores folder hierarchy, domains, and user permissions).</p><p>Each entry in <code>store</code> is <code>[id, kind, scope]</code>, where <code>id</code> is unique, <code>scope</code> is <code>"global"</code> or <code>"system"</code>, and <code>kind</code> is one of five Jenkins credential kinds:</p><ul><li><code>"secret-text"</code>: accepts binding <code>"string"</code>.</li><li><code>"username-password"</code>: accepts <code>"usernamePassword"</code> or <code>"usernameColonPassword"</code>.</li><li><code>"secret-file"</code>: accepts <code>"file"</code>.</li><li><code>"ssh"</code>: accepts <code>"sshUserPrivateKey"</code> or <code>"sshagent"</code> (simplification: in real Jenkins, <code>sshagent</code> is not a <code>withCredentials</code> binding — it is a separate <code>sshagent(...)</code> step from the SSH Agent plugin, grouped together here for brevity).</li><li><code>"certificate"</code>: accepts <code>"certificate"</code>.</li></ul><p>Each entry in <code>requests</code> is <code>[id, binding]</code>. For each request in order, return one status string:</p><ul><li><code>"missing"</code> if no credential in <code>store</code> has that <code>id</code>.</li><li><code>"system-only"</code> if the credential exists with <code>scope === "system"</code> (only Jenkins itself can use it; pipeline jobs cannot).</li><li><code>"wrong-kind"</code> if it has <code>scope === "global"</code> but <code>binding</code> is not valid for its <code>kind</code>.</li><li><code>"ok"</code> if it has <code>scope === "global"</code> and <code>binding</code> matches its <code>kind</code>.</li></ul>',
    vi: '<p>Một Jenkinsfile của LabFlow bị đỏ trong khối <code>withCredentials</code>, và bạn cần chẩn đoán từng dòng gắn bí mật trước khi chạy lại build. Đây là mô hình rút gọn một kho của luật plugin Credentials Binding và SSH Agent trên Jenkins (bỏ qua phân tầng folder, domain và quyền người dùng).</p><p>Mỗi phần tử trong <code>store</code> có dạng <code>[id, kind, scope]</code>, trong đó <code>id</code> không trùng nhau, <code>scope</code> là <code>"global"</code> hoặc <code>"system"</code>, còn <code>kind</code> là một trong năm loại credential của Jenkins:</p><ul><li><code>"secret-text"</code>: khớp binding <code>"string"</code>.</li><li><code>"username-password"</code>: khớp <code>"usernamePassword"</code> hoặc <code>"usernameColonPassword"</code>.</li><li><code>"secret-file"</code>: khớp <code>"file"</code>.</li><li><code>"ssh"</code>: khớp <code>"sshUserPrivateKey"</code> hoặc <code>"sshagent"</code> (rút gọn: trên Jenkins thật, <code>sshagent</code> không phải binding của <code>withCredentials</code> mà là step riêng <code>sshagent(...)</code> của plugin SSH Agent; bài này gộp chung cho gọn).</li><li><code>"certificate"</code>: khớp <code>"certificate"</code>.</li></ul><p>Mỗi phần tử trong <code>requests</code> có dạng <code>[id, binding]</code>. Với từng yêu cầu theo đúng thứ tự, trả về một chuỗi trạng thái:</p><ul><li><code>"missing"</code> nếu không có credential nào trong <code>store</code> mang <code>id</code> đó.</li><li><code>"system-only"</code> nếu tìm thấy nhưng <code>scope === "system"</code> (chỉ chính Jenkins dùng được, job pipeline không được gọi).</li><li><code>"wrong-kind"</code> nếu <code>scope === "global"</code> nhưng <code>binding</code> không hợp với <code>kind</code> của nó.</li><li><code>"ok"</code> nếu <code>scope === "global"</code> và <code>binding</code> khớp <code>kind</code>.</li></ul>',
    yc: [
      ['Check rules in strict priority order: <code>"missing"</code>, then <code>"system-only"</code>, then <code>"wrong-kind"</code>, then <code>"ok"</code>.', 'Kiểm tra đúng thứ tự ưu tiên: <code>"missing"</code>, rồi <code>"system-only"</code>, rồi <code>"wrong-kind"</code>, cuối cùng mới tới <code>"ok"</code>.'],
      ['Any unknown or misspelled binding name (such as <code>"secretText"</code>) does not match any kind, so it returns <code>"wrong-kind"</code> for an accessible global credential.', 'Tên binding lạ hoặc gõ sai (như <code>"secretText"</code>) không khớp loại nào, nên trả về <code>"wrong-kind"</code> với credential phạm vi global.'],
      ['If <code>requests</code> is empty, return <code>[]</code>. If <code>store</code> is empty, every request returns <code>"missing"</code>.', 'Nếu <code>requests</code> rỗng, trả về <code>[]</code>. Nếu <code>store</code> rỗng, mọi yêu cầu trả về <code>"missing"</code>.'],
    ],
    goiY: [
      ['Index <code>store</code> in a map from <code>id</code> to <code>[kind, scope]</code> so each request is a fast lookup.', 'Lập bảng tra từ <code>id</code> sang <code>[kind, scope]</code> để mỗi yêu cầu tra cứu nhanh.'],
      ['Store the allowed names per <code>kind</code> in a small map, and remember that <code>"username-password"</code> and <code>"ssh"</code> each accept two names (<code>"sshagent"</code> is a separate step grouped here with bindings).', 'Lưu danh sách tên hợp lệ cho từng <code>kind</code> trong một bảng nhỏ, nhớ rằng <code>"username-password"</code> và <code>"ssh"</code> mỗi loại nhận hai tên (<code>"sshagent"</code> là step riêng nhưng được gộp chung ở bài này).'],
      ['Check <code>scope === "system"</code> before checking whether <code>binding</code> matches <code>kind</code>.', 'Kiểm <code>scope === "system"</code> trước khi so <code>binding</code> với <code>kind</code>.'],
    ],
    loi: [
      ['Ignoring <code>scope</code> and returning <code>"ok"</code> for a <code>"system"</code> credential such as an agent SSH key.', 'Bỏ qua <code>scope</code> và trả về <code>"ok"</code> cho credential phạm vi <code>"system"</code> như khoá SSH nối agent.'],
      ['Allowing only one name per kind and forgetting <code>"usernameColonPassword"</code> or <code>"sshagent"</code>.', 'Chỉ cho một tên mỗi loại, quên mất <code>"usernameColonPassword"</code> hoặc <code>"sshagent"</code>.'],
      ['Checking <code>kind</code> before <code>scope</code>, which reports <code>"wrong-kind"</code> instead of <code>"system-only"</code> when a job cannot access the credential at all.', 'So <code>kind</code> trước khi kiểm <code>scope</code>, khiến hệ thống báo <code>"wrong-kind"</code> thay vì <code>"system-only"</code> dù job vốn không dùng được credential đó.'],
    ],
    gt: [
      'When a pipeline fails to bind a credential during an on-call deploy, checking existence, scope, and kind in that order immediately separates a missing ID from a System-scoped key or a Secret file mistakenly bound as string.',
      'Khi pipeline gãy bước gắn credential lúc trực deploy, soát lần lượt tồn tại, phạm vi rồi loại giúp bạn tách ngay lỗi thiếu ID khỏi khoá phạm vi System hay lỗi gắn nhầm Secret file bằng string.',
    ],
    tns: [tn('credential kind', 'loại credential'), tn('binding', 'phép gắn bí mật'), tn('scope', 'phạm vi')],
    dau: '/** store[i] = [id, kind, scope], requests[j] = [id, binding]. Returns status for each request. */\nfunction checkCredentialBindings(store, requests) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function checkCredentialBindings(store, requests) {\n  const validBindings = {\n    \'secret-text\': new Set([\'string\']),\n    \'username-password\': new Set([\'usernamePassword\', \'usernameColonPassword\']),\n    \'secret-file\': new Set([\'file\']),\n    \'ssh\': new Set([\'sshUserPrivateKey\', \'sshagent\']),\n    \'certificate\': new Set([\'certificate\']),\n  };\n  const byId = new Map();\n  for (let i = 0; i < store.length; i++) {\n    byId.set(store[i][0], { kind: store[i][1], scope: store[i][2] });\n  }\n  const out = [];\n  for (let i = 0; i < requests.length; i++) {\n    const [id, binding] = requests[i];\n    const cred = byId.get(id);\n    if (!cred) {\n      out.push(\'missing\');\n    } else if (cred.scope === \'system\') {\n      out.push(\'system-only\');\n    } else if (!validBindings[cred.kind] || !validBindings[cred.kind].has(binding)) {\n      out.push(\'wrong-kind\');\n    } else {\n      out.push(\'ok\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [
            ['labflow-registry', 'username-password', 'global'],
            ['labflow-api-token', 'secret-text', 'global'],
            ['labflow-env', 'secret-file', 'global'],
            ['labflow-vps-key', 'ssh', 'global'],
            ['agent-ssh-key', 'ssh', 'system'],
          ],
          [
            ['labflow-registry', 'usernamePassword'],
            ['labflow-api-token', 'string'],
            ['labflow-env', 'string'],
            ['agent-ssh-key', 'sshUserPrivateKey'],
            ['labflow-old-token', 'string'],
          ],
        ],
      },
      {
        args: [
          [
            ['labflow-registry', 'username-password', 'global'],
            ['labflow-vps-key', 'ssh', 'global'],
            ['labflow-client-cert', 'certificate', 'global'],
          ],
          [
            ['labflow-registry', 'usernameColonPassword'],
            ['labflow-vps-key', 'sshagent'],
            ['labflow-client-cert', 'certificate'],
          ],
        ],
      },
      {
        args: [
          [['labflow-env', 'secret-file', 'global']],
          [['labflow-env', 'file'], ['labflow-env', 'string']],
        ],
      },
      {
        args: [[['labflow-api-token', 'secret-text', 'global']], []],
        an: true,
      },
      {
        args: [[], [['labflow-registry', 'usernamePassword'], ['labflow-env', 'file']]],
        an: true,
      },
      {
        args: [
          [
            ['agent-ssh-key', 'ssh', 'system'],
            ['labflow-api-token', 'secret-text', 'global'],
            ['labflow-mail-pass', 'username-password', 'system'],
          ],
          [
            ['agent-ssh-key', 'string'],
            ['labflow-api-token', 'secretText'],
            ['labflow-mail-pass', 'usernameColonPassword'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [
            ['labflow-vps-key', 'ssh', 'global'],
            ['labflow-api-token', 'secret-text', 'global'],
            ['labflow-registry', 'username-password', 'global'],
            ['labflow-env', 'secret-file', 'global'],
          ],
          [
            ['labflow-vps-key', 'usernamePassword'],
            ['labflow-api-token', 'file'],
            ['labflow-registry', 'sshagent'],
            ['labflow-env', 'certificate'],
            ['labflow-vps-key', 'sshUserPrivateKey'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores system scope and returns ok when kind matches', 'Bỏ qua phạm vi system và trả về ok khi khớp loại'],
        ma: 'function checkCredentialBindings(store, requests) {\n  const ok = { \'secret-text\': [\'string\'], \'username-password\': [\'usernamePassword\', \'usernameColonPassword\'], \'secret-file\': [\'file\'], ssh: [\'sshUserPrivateKey\', \'sshagent\'], certificate: [\'certificate\'] };\n  const byId = new Map(store.map(([id, kind, scope]) => [id, { kind, scope }]));\n  return requests.map(([id, b]) => !byId.has(id) ? \'missing\' : (ok[byId.get(id).kind].includes(b) ? \'ok\' : \'wrong-kind\'));\n}\n',
      },
      {
        ten: ['Forgets usernameColonPassword and sshagent', 'Quên usernameColonPassword và sshagent'],
        ma: 'function checkCredentialBindings(store, requests) {\n  const ok = { \'secret-text\': \'string\', \'username-password\': \'usernamePassword\', \'secret-file\': \'file\', ssh: \'sshUserPrivateKey\', certificate: \'certificate\' };\n  const byId = new Map(store.map(([id, kind, scope]) => [id, { kind, scope }]));\n  return requests.map(([id, b]) => {\n    const c = byId.get(id);\n    if (!c) return \'missing\';\n    if (c.scope === \'system\') return \'system-only\';\n    return ok[c.kind] === b ? \'ok\' : \'wrong-kind\';\n  });\n}\n',
      },
      {
        ten: ['Checks binding kind before checking system scope', 'Kiểm loại binding trước khi kiểm phạm vi system'],
        ma: 'function checkCredentialBindings(store, requests) {\n  const ok = { \'secret-text\': [\'string\'], \'username-password\': [\'usernamePassword\', \'usernameColonPassword\'], \'secret-file\': [\'file\'], ssh: [\'sshUserPrivateKey\', \'sshagent\'], certificate: [\'certificate\'] };\n  const byId = new Map(store.map(([id, kind, scope]) => [id, { kind, scope }]));\n  return requests.map(([id, b]) => {\n    const c = byId.get(id);\n    if (!c) return \'missing\';\n    if (!ok[c.kind].includes(b)) return \'wrong-kind\';\n    if (c.scope === \'system\') return \'system-only\';\n    return \'ok\';\n  });\n}\n',
      },
      {
        ten: ['Allows string binding on secret-file credentials', 'Cho phép gắn string lên credential loại secret-file'],
        ma: 'function checkCredentialBindings(store, requests) {\n  const ok = { \'secret-text\': [\'string\'], \'username-password\': [\'usernamePassword\', \'usernameColonPassword\'], \'secret-file\': [\'file\', \'string\'], ssh: [\'sshUserPrivateKey\', \'sshagent\'], certificate: [\'certificate\'] };\n  const byId = new Map(store.map(([id, kind, scope]) => [id, { kind, scope }]));\n  return requests.map(([id, b]) => {\n    const c = byId.get(id);\n    if (!c) return \'missing\';\n    if (c.scope === \'system\') return \'system-only\';\n    return ok[c.kind].includes(b) ? \'ok\' : \'wrong-kind\';\n  });\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Extra jobs exposed at the lowest folder', kho: 'MEDIUM', phut: 15, ham: 'extraExposedJobs',
    kieu: '(string[] allJobs, string[] neededBy) -> string[]',
    kn: ['path prefix', 'tree hierarchy', 'filtering'],
    en: '<p>Jenkins security guidance recommends placing each credential in the <strong>lowest possible folder</strong> that covers the jobs needing it, rather than duplicating secrets across folders. Yet every other job inside that folder — or inside any subfolder below it — can also read a <code>Global</code> credential stored there. This is a simplified model of Jenkins folder visibility (assuming <code>Global</code> scope and ignoring user permissions, domains, and duplicate IDs).</p><p>You are given <code>allJobs</code> (unique job paths on the LabFlow controller) and <code>neededBy</code> (the job paths that legitimately need a specific credential). Every job path starts with <code>"/"</code>, has no trailing <code>"/"</code>, and has at least one segment: the last segment is the job name, and all earlier segments form its folder. For example, <code>"/labflow-smoke"</code> sits in root folder <code>"/"</code>, and <code>"/team-web/prod/labflow-deploy"</code> sits in folder <code>"/team-web/prod"</code>.</p><p>Find the <strong>lowest (deepest) common ancestor folder</strong> of all jobs in <code>neededBy</code>, and return every job in <code>allJobs</code> that can see a credential placed in that folder and is <strong>not</strong> in <code>neededBy</code>.</p>',
    vi: '<p>Hướng dẫn bảo mật của Jenkins khuyên đặt mỗi credential ở <strong>folder tầng thấp nhất có thể</strong> đủ bao trùm các job cần nó, thay vì chép nhiều bản sang nhiều folder. Tuy vậy, mọi job khác nằm trong folder đó — hoặc trong bất kỳ folder con nào bên dưới — cũng đều nhìn thấy credential phạm vi <code>Global</code> đặt tại đó. Đây là mô hình rút gọn của quy tắc nhìn thấy theo folder trong Jenkins (giả sử phạm vi <code>Global</code>, bỏ qua quyền người dùng, domain và trùng ID).</p><p>Cho <code>allJobs</code> (danh sách đường dẫn job không trùng trên controller LabFlow) và <code>neededBy</code> (các đường dẫn job thật sự cần một credential nào đó). Mỗi đường dẫn bắt đầu bằng <code>"/"</code>, không có dấu <code>"/"</code> ở cuối và có ít nhất một đoạn: đoạn cuối là tên job, các đoạn đứng trước ghép thành folder chứa nó. Ví dụ <code>"/labflow-smoke"</code> nằm ở folder gốc <code>"/"</code>, còn <code>"/team-web/prod/labflow-deploy"</code> nằm ở folder <code>"/team-web/prod"</code>.</p><p>Tìm <strong>folder cha chung thấp nhất (sâu nhất)</strong> của mọi job trong <code>neededBy</code>, rồi trả về mọi job trong <code>allJobs</code> có thể nhìn thấy credential đặt tại folder đó nhưng <strong>không</strong> nằm trong <code>neededBy</code>.</p>',
    yc: [
      ['Preserve the original order of <code>allJobs</code> in the returned list.', 'Giữ nguyên thứ tự xuất hiện ban đầu trong <code>allJobs</code> ở danh sách trả về.'],
      ['Compare folders segment by segment, not as raw string prefixes: folder <code>"/team-web"</code> contains <code>"/team-web/prod/deploy"</code>, but does <strong>not</strong> contain <code>"/team-web-ops/sync"</code>.', 'So sánh folder theo từng đoạn đường dẫn, không so chuỗi tiền tố thô: folder <code>"/team-web"</code> chứa <code>"/team-web/prod/deploy"</code> nhưng <strong>không</strong> chứa <code>"/team-web-ops/sync"</code>.'],
      ['Root folder <code>"/"</code> (zero folder segments) contains every job.', 'Folder gốc <code>"/"</code> (không có đoạn folder nào) chứa mọi job.'],
      ['If <code>neededBy</code> is empty or <code>allJobs</code> is empty, return <code>[]</code>. <code>neededBy</code> may contain duplicates.', 'Nếu <code>neededBy</code> rỗng hoặc <code>allJobs</code> rỗng, trả về <code>[]</code>. <code>neededBy</code> có thể có phần tử lặp.'],
    ],
    goiY: [
      ['Write a helper that turns a job path into its array of folder segments by splitting on <code>"/"</code>, dropping the empty leading string, and dropping the last segment (the job name).', 'Viết hàm phụ đổi đường dẫn job thành mảng các đoạn folder bằng cách tách theo <code>"/"</code>, bỏ chuỗi rỗng đầu tiên và bỏ đoạn cuối (tên job).'],
      ['Compute the longest common prefix of the folder-segment arrays across all jobs in <code>neededBy</code>.', 'Tìm tiền tố chung dài nhất giữa các mảng đoạn folder của mọi job trong <code>neededBy</code>.'],
      ['A job in <code>allJobs</code> is exposed if it is not in a <code>Set(neededBy)</code> and its folder-segment array starts with every segment of that common prefix.', 'Một job trong <code>allJobs</code> bị lộ tầm nhìn nếu nó không nằm trong <code>Set(neededBy)</code> và mảng đoạn folder của nó bắt đầu bằng toàn bộ tiền tố chung đó.'],
    ],
    loi: [
      ['Using raw string <code>startsWith</code> on folder names, so <code>"/team-web-ops/sync"</code> falsely matches folder <code>"/team-web"</code>.', 'Dùng <code>startsWith</code> trên chuỗi tên folder thô, làm <code>"/team-web-ops/sync"</code> bị nhận nhầm vào folder <code>"/team-web"</code>.'],
      ['Checking only exact folder equality and forgetting that subfolders inherit <code>Global</code> credentials from ancestor folders.', 'Chỉ so bằng đúng tên folder mà quên rằng folder con kế thừa credential <code>Global</code> từ mọi folder cha.'],
      ['Computing the common prefix on full job paths without stripping the job name, which misses sibling jobs in the same folder when <code>neededBy</code> has only one job.', 'Tìm tiền tố chung trên nguyên đường dẫn job mà không bỏ tên job, làm sót các job anh em cùng folder khi <code>neededBy</code> chỉ có một job.'],
    ],
    gt: [
      'Before moving a shared LabFlow token up to a parent folder, check which pull-request or test jobs suddenly land under its blast radius. If untrusted PR jobs show up here, split the folders or separate the credentials.',
      'Trước khi nhấc một token dùng chung của LabFlow lên folder cha, hãy kiểm xem có job chạy PR hay job test nào bất ngờ lọt vào vùng nhìn thấy không. Nếu có job PR không đáng tin hiện ra, cần tách folder hoặc tách credential.',
    ],
    tns: [tn('lowest common folder', 'folder cha chung thấp nhất'), tn('blast radius', 'phạm vi ảnh hưởng'), tn('folder inheritance', 'kế thừa theo folder')],
    dau: '/** Returns jobs in allJobs (not in neededBy) that can see a Global credential at the lowest common folder of neededBy. */\nfunction extraExposedJobs(allJobs, neededBy) {\n  // Write your solution here\n  return [\'\'];\n}\n',
    giai: 'function extraExposedJobs(allJobs, neededBy) {\n  if (allJobs.length === 0 || neededBy.length === 0) return [];\n  const toFolderSegs = (jobPath) => jobPath.split(\'/\').slice(1, -1);\n  let common = toFolderSegs(neededBy[0]);\n  for (let i = 1; i < neededBy.length; i++) {\n    const segs = toFolderSegs(neededBy[i]);\n    let k = 0;\n    while (k < common.length && k < segs.length && common[k] === segs[k]) k++;\n    common = common.slice(0, k);\n  }\n  const neededSet = new Set(neededBy);\n  const exposed = [];\n  for (let i = 0; i < allJobs.length; i++) {\n    const job = allJobs[i];\n    if (neededSet.has(job)) continue;\n    const segs = toFolderSegs(job);\n    if (segs.length < common.length) continue;\n    let match = true;\n    for (let k = 0; k < common.length; k++) {\n      if (segs[k] !== common[k]) {\n        match = false;\n        break;\n      }\n    }\n    if (match) exposed.push(job);\n  }\n  return exposed;\n}\n',
    cases: [
      {
        args: [
          [
            '/team-web/labflow-pr',
            '/team-web/prod/labflow-deploy',
            '/team-web/prod/labflow-pr-check',
            '/team-web/prod/canary/labflow-canary',
            '/team-mobile/app-build',
          ],
          ['/team-web/prod/labflow-deploy'],
        ],
      },
      {
        args: [
          [
            '/nightly-audit',
            '/team-web/labflow-pr',
            '/team-web/prod/labflow-deploy',
            '/team-mobile/app-build',
          ],
          ['/team-web/labflow-pr', '/team-mobile/app-build'],
        ],
      },
      {
        args: [
          [
            '/team-web/labflow-pr',
            '/team-web/staging/labflow-deploy',
            '/team-web/staging/labflow-smoke',
            '/team-web/prod/labflow-deploy',
            '/team-web-ops/infra-sync',
          ],
          ['/team-web/staging/labflow-deploy', '/team-web/prod/labflow-deploy'],
        ],
      },
      {
        args: [
          ['/team-web/labflow-pr', '/team-web/prod/labflow-deploy'],
          [],
        ],
        an: true,
      },
      {
        args: [
          [],
          ['/team-web/prod/labflow-deploy'],
        ],
        an: true,
      },
      {
        args: [
          [
            '/lab/lint',
            '/lab/api/build',
            '/lab/api/deploy',
            '/lab/api/pr',
            '/lab/api/canary/smoke',
            '/lab/api-v2/build',
            '/lab-2/api/build',
          ],
          ['/lab/api/build', '/lab/api/deploy'],
        ],
        an: true,
      },
      {
        args: [
          ['/labflow-root', '/team-web/labflow-pr', '/team-mobile/app-build'],
          ['/labflow-root', '/labflow-root'],
        ],
        an: true,
      },
      {
        args: [
          ['/team-web/labflow-pr', '/team-web/prod/labflow-deploy', '/team-web/prod/labflow-migrate'],
          ['/team-web/prod/labflow-deploy', '/team-web/prod/labflow-migrate'],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses raw string startsWith on folder paths', 'Dùng startsWith trên chuỗi đường dẫn folder thô'],
        ma: 'function extraExposedJobs(allJobs, neededBy) {\n  if (!allJobs.length || !neededBy.length) return [];\n  const folder = (p) => p.slice(0, p.lastIndexOf(\'/\')) || \'/\';\n  let segs = folder(neededBy[0]).split(\'/\').filter(Boolean);\n  for (const j of neededBy.slice(1)) {\n    const s = folder(j).split(\'/\').filter(Boolean);\n    let k = 0;\n    while (k < segs.length && k < s.length && segs[k] === s[k]) k++;\n    segs = segs.slice(0, k);\n  }\n  const base = segs.length ? \'/\' + segs.join(\'/\') : \'/\';\n  const need = new Set(neededBy);\n  return allJobs.filter((j) => !need.has(j) && folder(j).startsWith(base));\n}\n',
      },
      {
        ten: ['Matches only exact folder instead of subfolders', 'Chỉ so đúng một tầng folder mà bỏ sót folder con'],
        ma: 'function extraExposedJobs(allJobs, neededBy) {\n  if (!allJobs.length || !neededBy.length) return [];\n  const segsOf = (p) => p.split(\'/\').slice(1, -1);\n  let common = segsOf(neededBy[0]);\n  for (const j of neededBy.slice(1)) {\n    const s = segsOf(j);\n    let k = 0;\n    while (k < common.length && k < s.length && common[k] === s[k]) k++;\n    common = common.slice(0, k);\n  }\n  const target = \'/\' + common.join(\'/\');\n  const need = new Set(neededBy);\n  return allJobs.filter((j) => !need.has(j) && (\'/\' + segsOf(j).join(\'/\')) === target);\n}\n',
      },
      {
        ten: ['Computes common prefix without stripping the job name', 'Tìm tiền tố chung mà quên bỏ tên job ở cuối đường dẫn'],
        ma: 'function extraExposedJobs(allJobs, neededBy) {\n  if (!allJobs.length || !neededBy.length) return [];\n  const segsOf = (p) => p.split(\'/\').slice(1);\n  let common = segsOf(neededBy[0]);\n  for (const j of neededBy.slice(1)) {\n    const s = segsOf(j);\n    let k = 0;\n    while (k < common.length && k < s.length && common[k] === s[k]) k++;\n    common = common.slice(0, k);\n  }\n  const need = new Set(neededBy);\n  return allJobs.filter((j) => {\n    if (need.has(j)) return false;\n    const s = segsOf(j);\n    return s.length >= common.length && common.every((x, idx) => s[idx] === x);\n  });\n}\n',
      },
    ],
  }),
]);
