/** JGC 8.1 — quyền token ở container registry và mô phỏng luật dọn ảnh cũ của GitLab. */
import { bai, mod } from './_chung.mjs';

export default mod('jgc-8-1-registry', '8.1 Container registry and image builds', [
  bai({
    ten: 'Check registry token access and tag pointers',
    kho: 'EASY',
    phut: 12,
    ham: 'simulateRegistryRequests',
    kieu: '(string[] tokenIds, bool[] tokenActive, bool[] canPush, string[][] requests) -> string[]',
    kn: ['access control', 'hash map', 'state simulation'],
    en: '<p>In LabFlow’s CI pipeline, build jobs push images using a short-lived job token while the VPS pulls images with a read-only deploy token. This is a simplified model of the GitLab Container Registry: real registries issue short-lived bearer tokens and store multi-layer blobs, whereas here each pushed image manifest is represented by its digest string. This model also uses <code>"403"</code> as a simplified convention for missing push permission (the real GitLab Container Registry typically reports <code>401</code>/<code>denied</code> when a token lacks push scope) and omits garbage collection (on real GitLab, a manifest with no tag pointing to it and not referenced by another manifest can be removed by GC, after which pulling by digest returns <code>404</code>; keep a tag pointing to it if you want to retain it).</p><p>You are given parallel arrays <code>tokenIds</code> (distinct token identifiers), <code>tokenActive</code> (<code>true</code> while the token is valid, <code>false</code> after a job finishes or a token is revoked), and <code>canPush</code> (<code>true</code> if the token may push and pull, <code>false</code> if it is pull-only). The registry starts empty.</p><p>Process each entry in <code>requests</code> in order, where <code>requests[i]</code> is <code>[tokenId, action, ref, digest]</code>:</p><ul><li><strong>Authentication first:</strong> if <code>tokenId</code> is not in <code>tokenIds</code> or <code>tokenActive</code> is <code>false</code>, leave the registry unchanged and record <code>"401"</code>.</li><li><strong>Authorization second:</strong> if <code>action</code> is <code>"push"</code> and <code>canPush</code> is <code>false</code>, leave the registry unchanged and record <code>"403"</code>.</li><li><strong>Push:</strong> when <code>action</code> is <code>"push"</code>, store <code>digest</code> in the set of known manifests, point tag <code>ref</code> to <code>digest</code> (overwriting any previous target of that tag while keeping older manifests stored), and record <code>"201"</code>.</li><li><strong>Pull:</strong> when <code>action</code> is <code>"pull"</code>, if <code>ref</code> starts with <code>"sha256:"</code>, record <code>ref</code> if that digest is in the known manifests or <code>"404"</code> otherwise. If <code>ref</code> is a tag name, record the digest that tag currently points to, or <code>"404"</code> if the tag does not exist.</li></ul><p>Return the list of recorded responses in request order.</p>',
    vi: '<p>Trong pipeline CI của LabFlow, job build đẩy ảnh bằng job token sống ngắn còn VPS kéo ảnh bằng deploy token chỉ đọc. Đây là mô hình rút gọn của GitLab Container Registry: registry thật cấp bearer token ngắn hạn và lưu nhiều lớp blob, còn ở đây mỗi manifest ảnh được đại diện bằng chuỗi digest. Mô hình cũng dùng <code>"403"</code> như quy ước rút gọn cho trường hợp thiếu quyền đẩy (registry thật của GitLab thường báo <code>401</code>/<code>denied</code> khi token thiếu quyền đẩy) và bỏ qua garbage collection (trên GitLab thật, manifest không còn tag nào trỏ tới và không được manifest khác tham chiếu có thể bị GC xoá, khi đó kéo theo digest trả <code>404</code>; muốn giữ thì để một tag trỏ vào nó).</p><p>Bạn được cho các mảng song song <code>tokenIds</code> (mã token đôi một khác nhau), <code>tokenActive</code> (<code>true</code> khi token còn hiệu lực, <code>false</code> khi job đã xong hoặc token bị thu hồi), và <code>canPush</code> (<code>true</code> nếu token được đẩy và kéo, <code>false</code> nếu chỉ được kéo). Kho bắt đầu ở trạng thái rỗng.</p><p>Xử lý lần lượt từng phần tử trong <code>requests</code>, với <code>requests[i]</code> có dạng <code>[tokenId, action, ref, digest]</code>:</p><ul><li><strong>Xác thực trước:</strong> nếu <code>tokenId</code> không có trong <code>tokenIds</code> hoặc <code>tokenActive</code> là <code>false</code>, không đổi trạng thái kho và ghi <code>"401"</code>.</li><li><strong>Phân quyền tiếp theo:</strong> nếu <code>action</code> là <code>"push"</code> và <code>canPush</code> là <code>false</code>, không đổi trạng thái kho và ghi <code>"403"</code>.</li><li><strong>Đẩy ảnh:</strong> khi <code>action</code> là <code>"push"</code>, lưu <code>digest</code> vào tập manifest đã biết, trỏ tag <code>ref</code> tới <code>digest</code> (ghi đè đích cũ của tag đó nhưng vẫn giữ manifest cũ trong kho), rồi ghi <code>"201"</code>.</li><li><strong>Kéo ảnh:</strong> khi <code>action</code> là <code>"pull"</code>, nếu <code>ref</code> bắt đầu bằng <code>"sha256:"</code> thì ghi lại <code>ref</code> nếu digest đó có trong tập manifest đã biết, ngược lại ghi <code>"404"</code>. Nếu <code>ref</code> là tên tag, ghi digest mà tag đang trỏ tới, hoặc <code>"404"</code> nếu tag chưa tồn tại.</li></ul><p>Trả về danh sách kết quả theo đúng thứ tự yêu cầu.</p>',
    yc: [
      ['<code>tokenIds</code>, <code>tokenActive</code>, and <code>canPush</code> have the same length (possibly <code>0</code>). If <code>requests</code> is empty, return <code>[]</code>.', '<code>tokenIds</code>, <code>tokenActive</code> và <code>canPush</code> có cùng độ dài (có thể bằng <code>0</code>). Nếu <code>requests</code> rỗng, trả về <code>[]</code>.'],
      ['For every <code>"push"</code> request, <code>ref</code> is a non-empty tag name not starting with <code>"sha256:"</code> and <code>digest</code> starts with <code>"sha256:"</code>. For every <code>"pull"</code> request, <code>digest</code> is <code>""</code>.', 'Mọi yêu cầu <code>"push"</code> đều có <code>ref</code> là tên tag khác rỗng không bắt đầu bằng <code>"sha256:"</code> và <code>digest</code> bắt đầu bằng <code>"sha256:"</code>. Mọi yêu cầu <code>"pull"</code> có <code>digest</code> là <code>""</code>.'],
      ['Authentication (<code>"401"</code>) is always checked before push permission (<code>"403"</code>). Because this model omits garbage collection, overwriting a tag never deletes previously pushed digests in your simulation (on real GitLab, keep a tag pointing to a manifest so GC cannot delete it).', 'Luôn kiểm xác thực (<code>"401"</code>) trước quyền đẩy (<code>"403"</code>). Vì mô hình bỏ qua garbage collection, việc đẩy đè một tag không bao giờ xoá các digest đã lưu trong hàm mô phỏng (trên GitLab thật, cần giữ một tag trỏ vào manifest để tránh bị GC xoá).'],
    ],
    goiY: [
      ['Build a lookup map from each <code>tokenId</code> to its <code>active</code> and <code>canPush</code> flags, plus a map from tag name to digest and a set of known digests.', 'Dựng một bảng tra từ mỗi <code>tokenId</code> sang cặp cờ <code>active</code> và <code>canPush</code>, kèm một bảng ánh xạ tag sang digest và một tập các digest đã biết.'],
      ['For each request, check missing or inactive token first (<code>"401"</code>), then check <code>action === "push" && !canPush</code> (<code>"403"</code>). Only after both checks pass should you read or update the tag map and manifest set.', 'Với mỗi yêu cầu, kiểm token vắng hoặc hết hạn trước (<code>"401"</code>), rồi mới kiểm <code>action === "push" && !canPush</code> (<code>"403"</code>). Qua cả hai bước mới đọc hoặc cập nhật bảng tag và tập manifest.'],
    ],
    loi: [
      ['Checking <code>canPush</code> before <code>tokenActive</code>: an expired read-only token trying to push must get <code>"401"</code>, not <code>"403"</code>.', 'Kiểm <code>canPush</code> trước <code>tokenActive</code>: token chỉ đọc đã hết hạn mà thử đẩy phải nhận <code>"401"</code>, không phải <code>"403"</code>.'],
      ['Deleting the old digest from the manifest set when a tag is overwritten, which breaks pulls that pin the exact <code>sha256:</code> digest.', 'Xoá digest cũ khỏi tập manifest khi tag bị đẩy đè, làm hỏng các lượt kéo ghim đúng digest <code>sha256:</code>.'],
      ['Looking up a <code>sha256:</code> pull reference in the tag map instead of checking the known manifest set.', 'Tra chuỗi <code>sha256:</code> trong bảng tag thay vì kiểm trong tập manifest đã biết.'],
    ],
    gt: [
      'Use this mental model when debugging registry 401/denied authentication and permission errors during an incident, verifying why a VPS needs a read-only deploy token instead of an expired CI job token, and seeing why pinning by digest survives tag overwrites as long as the manifest has not been garbage-collected (for example, while a tag still points to it).',
      'Dùng mô hình này khi gỡ lỗi 401/denied (xác thực và thiếu quyền) ở registry lúc trực sự cố, giải thích vì sao VPS phải dùng deploy token chỉ đọc thay vì job token đã hết hạn, và hiểu vì sao ghim theo digest vẫn kéo đúng ảnh khi tag bị đẩy đè miễn manifest chưa bị GC xoá (ví dụ vẫn còn tag trỏ vào).',
    ],
    tns: [
      { en: 'digest', vi: 'mã băm nội dung' },
      { en: 'deploy token', vi: 'token triển khai' },
    ],
    dau: '/** Simulates registry auth, permissions, tag pointers, and digest lookups */\nfunction simulateRegistryRequests(tokenIds, tokenActive, canPush, requests) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function simulateRegistryRequests(tokenIds, tokenActive, canPush, requests) {\n  const tokens = new Map();\n  for (let i = 0; i < tokenIds.length; i++) {\n    tokens.set(tokenIds[i], { active: tokenActive[i], canPush: canPush[i] });\n  }\n  const tagToDigest = new Map();\n  const manifests = new Set();\n  const out = [];\n  for (let i = 0; i < requests.length; i++) {\n    const [tokenId, action, ref, digest] = requests[i];\n    const info = tokens.get(tokenId);\n    if (!info || !info.active) {\n      out.push(\'401\');\n      continue;\n    }\n    if (action === \'push\') {\n      if (!info.canPush) {\n        out.push(\'403\');\n        continue;\n      }\n      manifests.add(digest);\n      tagToDigest.set(ref, digest);\n      out.push(\'201\');\n    } else if (ref.startsWith(\'sha256:\')) {\n      out.push(manifests.has(ref) ? ref : \'404\');\n    } else {\n      out.push(tagToDigest.has(ref) ? tagToDigest.get(ref) : \'404\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['job-41', 'deploy-vps'],
          [true, true],
          [true, false],
          [
            ['job-41', 'push', '9f2c1ab0', 'sha256:fa08983b1c77'],
            ['job-41', 'push', 'main', 'sha256:fa08983b1c77'],
            ['deploy-vps', 'pull', '9f2c1ab0', ''],
            ['deploy-vps', 'push', 'main', 'sha256:112233445566'],
          ],
        ],
      },
      {
        args: [
          ['job-42', 'deploy-vps'],
          [true, true],
          [true, false],
          [
            ['job-42', 'push', '9f2c1ab0', 'sha256:fa08983b1c77'],
            ['job-42', 'push', '9f2c1ab0', 'sha256:97c30fd5d34c'],
            ['deploy-vps', 'pull', '9f2c1ab0', ''],
            ['deploy-vps', 'pull', 'sha256:fa08983b1c77', ''],
          ],
        ],
      },
      {
        args: [
          ['job-41', 'deploy-vps'],
          [false, true],
          [true, false],
          [
            ['job-41', 'pull', 'main', ''],
            ['deploy-vps', 'pull', 'main', ''],
            ['deploy-vps', 'pull', 'sha256:000000000000', ''],
          ],
        ],
      },
      {
        args: [['job-41'], [true], [true], []],
        an: true,
      },
      {
        args: [
          ['old-vps', 'deploy-vps'],
          [false, true],
          [false, false],
          [
            ['old-vps', 'push', 'main', 'sha256:aaaa1111bbbb'],
            ['unknown-token', 'pull', 'main', ''],
            ['deploy-vps', 'push', 'main', 'sha256:cccc2222dddd'],
            ['deploy-vps', 'pull', 'sha256:cccc2222dddd', ''],
          ],
        ],
        an: true,
      },
      {
        args: [
          [],
          [],
          [],
          [
            ['job-99', 'push', 'main', 'sha256:1234567890ab'],
            ['deploy-vps', 'pull', 'main', ''],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['job-50', 'deploy-vps'],
          [true, true],
          [true, false],
          [
            ['job-50', 'push', '4be07d15', 'sha256:4396ccaf1e87'],
            ['job-50', 'push', 'v1.0.0', 'sha256:4396ccaf1e87'],
            ['job-50', 'push', 'main', 'sha256:4396ccaf1e87'],
            ['job-50', 'push', 'main', 'sha256:8899aabbccdd'],
            ['deploy-vps', 'pull', 'v1.0.0', ''],
            ['deploy-vps', 'pull', 'main', ''],
            ['deploy-vps', 'pull', 'sha256:4396ccaf1e87', ''],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks push permission before active status', 'Kiểm quyền đẩy trước trạng thái còn hiệu lực'],
        ma: 'function simulateRegistryRequests(tokenIds, tokenActive, canPush, requests) {\n  const tokens = new Map();\n  for (let i = 0; i < tokenIds.length; i++) tokens.set(tokenIds[i], { active: tokenActive[i], canPush: canPush[i] });\n  const tagToDigest = new Map();\n  const manifests = new Set();\n  const out = [];\n  for (const [tokenId, action, ref, digest] of requests) {\n    const info = tokens.get(tokenId);\n    if (!info) { out.push(\'401\'); continue; }\n    if (action === \'push\' && !info.canPush) { out.push(\'403\'); continue; }\n    if (!info.active) { out.push(\'401\'); continue; }\n    if (action === \'push\') { manifests.add(digest); tagToDigest.set(ref, digest); out.push(\'201\'); }\n    else if (ref.startsWith(\'sha256:\')) out.push(manifests.has(ref) ? ref : \'404\');\n    else out.push(tagToDigest.has(ref) ? tagToDigest.get(ref) : \'404\');\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Removes old digest when a tag is overwritten', 'Xoá digest cũ khi tag bị ghi đè'],
        ma: 'function simulateRegistryRequests(tokenIds, tokenActive, canPush, requests) {\n  const tokens = new Map();\n  for (let i = 0; i < tokenIds.length; i++) tokens.set(tokenIds[i], { active: tokenActive[i], canPush: canPush[i] });\n  const tagToDigest = new Map();\n  const manifests = new Set();\n  const out = [];\n  for (const [tokenId, action, ref, digest] of requests) {\n    const info = tokens.get(tokenId);\n    if (!info || !info.active) { out.push(\'401\'); continue; }\n    if (action === \'push\') {\n      if (!info.canPush) { out.push(\'403\'); continue; }\n      if (tagToDigest.has(ref)) manifests.delete(tagToDigest.get(ref));\n      manifests.add(digest);\n      tagToDigest.set(ref, digest);\n      out.push(\'201\');\n    } else if (ref.startsWith(\'sha256:\')) out.push(manifests.has(ref) ? ref : \'404\');\n    else out.push(tagToDigest.has(ref) ? tagToDigest.get(ref) : \'404\');\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Looks up sha256 digests in the tag map', 'Tra digest sha256 trong bảng tag'],
        ma: 'function simulateRegistryRequests(tokenIds, tokenActive, canPush, requests) {\n  const tokens = new Map();\n  for (let i = 0; i < tokenIds.length; i++) tokens.set(tokenIds[i], { active: tokenActive[i], canPush: canPush[i] });\n  const tagToDigest = new Map();\n  const out = [];\n  for (const [tokenId, action, ref, digest] of requests) {\n    const info = tokens.get(tokenId);\n    if (!info || !info.active) { out.push(\'401\'); continue; }\n    if (action === \'push\') {\n      if (!info.canPush) { out.push(\'403\'); continue; }\n      tagToDigest.set(ref, digest);\n      out.push(\'201\');\n    } else out.push(tagToDigest.has(ref) ? tagToDigest.get(ref) : \'404\');\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Preview tags deleted by a cleanup policy',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'planCleanupDeletions',
    kieu: '(string[] tags, int[] ageDays, bool[] isProtected, string[] deletePatterns, string[] keepPatterns, int keepN, int olderThanDays) -> string[]',
    kn: ['filtering', 'sorting', 'policy simulation'],
    en: '<p>Before turning on a GitLab Container Registry cleanup policy for LabFlow, you preview exactly which tags would be removed so you do not wipe out an image production still needs. This is a simplified model of GitLab’s real cleanup policy evaluation order (it assumes every tag has a valid manifest, skips job runtime limits, and uses exact or prefix wildcard patterns instead of full RE2 regular expressions).</p><p>Each pattern in <code>deletePatterns</code> or <code>keepPatterns</code> is a non-empty string: if it ends with <code>*</code> (such as <code>"*"</code> or <code>"v*"</code>), it matches any tag that <strong>starts with</strong> the text before <code>*</code>; otherwise it matches only the exact tag name. A tag matches a pattern list if it matches at least one pattern in that list (an empty list matches nothing).</p><p>Given parallel arrays <code>tags</code> (distinct tag names), <code>ageDays</code> (each tag’s age in whole days, <code>&gt;= 0</code>), and <code>isProtected</code> (whether the tag is protected or immutable), plus <code>deletePatterns</code>, <code>keepPatterns</code>, <code>keepN</code> (<code>&gt;= 0</code>), and <code>olderThanDays</code> (<code>&gt;= 0</code>), apply GitLab’s steps in order:</p><ul><li>Exclude the tag named <code>"latest"</code> (it is always kept).</li><li>Keep only tags that match <code>deletePatterns</code>.</li><li>Exclude any tag that matches <code>keepPatterns</code>.</li><li>Sort the remaining candidates from <strong>newest to oldest</strong> (<code>ageDays</code> ascending; if two tags have the same <code>ageDays</code>, preserve their original input order).</li><li>Skip the first <code>keepN</code> tags in that sorted list so they are kept.</li><li>Keep only tags strictly older than <code>olderThanDays</code> (<code>ageDays[i] &gt; olderThanDays</code>).</li><li>Exclude any tag where <code>isProtected[i]</code> is <code>true</code>.</li></ul><p>Return the names of the tags that will be deleted, in the sorted order from newest to oldest (ties by original input order).</p>',
    vi: '<p>Trước khi bật chính sách dọn ảnh (cleanup policy) trên GitLab Container Registry cho LabFlow, bạn chạy thử để xem đúng những tag nào sẽ bị xoá, tránh xoá nhầm ảnh mà production vẫn cần. Đây là mô hình rút gọn theo đúng thứ tự xét của GitLab thật (giả định mọi tag đều có manifest hợp lệ, bỏ qua giới hạn thời gian chạy, và dùng mẫu khớp đúng hoặc tiền tố kết thúc bằng <code>*</code> thay cho biểu thức chính quy RE2 đầy đủ).</p><p>Mỗi mẫu trong <code>deletePatterns</code> hoặc <code>keepPatterns</code> là một chuỗi khác rỗng: nếu kết thúc bằng <code>*</code> (như <code>"*"</code> hay <code>"v*"</code>), nó khớp mọi tag <strong>bắt đầu bằng</strong> phần chữ đứng trước dấu <code>*</code>; ngược lại chỉ khớp đúng nguyên tên tag. Một tag khớp danh sách mẫu khi nó khớp ít nhất một mẫu trong danh sách (danh sách rỗng không khớp tag nào).</p><p>Cho các mảng song song <code>tags</code> (tên tag đôi một khác nhau), <code>ageDays</code> (tuổi từng tag tính theo ngày nguyên, <code>&gt;= 0</code>) và <code>isProtected</code> (tag có được bảo vệ hay bất biến không), cùng <code>deletePatterns</code>, <code>keepPatterns</code>, <code>keepN</code> (<code>&gt;= 0</code>) và <code>olderThanDays</code> (<code>&gt;= 0</code>), áp dụng đúng thứ tự các bước của GitLab:</p><ul><li>Loại tag tên <code>"latest"</code> (tag này luôn được giữ).</li><li>Chỉ giữ các tag khớp <code>deletePatterns</code>.</li><li>Loại mọi tag khớp <code>keepPatterns</code>.</li><li>Sắp các ứng viên còn lại từ <strong>mới nhất tới cũ nhất</strong> (<code>ageDays</code> tăng dần; nếu cùng <code>ageDays</code> thì giữ nguyên thứ tự ban đầu).</li><li>Bỏ qua <code>keepN</code> tag đầu tiên trong danh sách vừa sắp để giữ chúng lại.</li><li>Chỉ giữ các tag cũ hơn hẳn <code>olderThanDays</code> (<code>ageDays[i] &gt; olderThanDays</code>).</li><li>Loại mọi tag có <code>isProtected[i]</code> là <code>true</code>.</li></ul><p>Trả về tên các tag sẽ bị xoá, theo thứ tự đã sắp từ mới nhất tới cũ nhất (bằng tuổi thì theo thứ tự ban đầu).</p>',
    yc: [
      ['If <code>tags</code> is empty or <code>deletePatterns</code> is empty, return <code>[]</code>.', 'Nếu <code>tags</code> rỗng hoặc <code>deletePatterns</code> rỗng, trả về <code>[]</code>.'],
      ['<code>keepN</code> counts only among candidates that survive the <code>"latest"</code>, <code>deletePatterns</code>, and <code>keepPatterns</code> filters — and <strong>before</strong> protected tags are excluded.', '<code>keepN</code> chỉ đếm trong số ứng viên lọt qua ba bước lọc <code>"latest"</code>, <code>deletePatterns</code> và <code>keepPatterns</code> — và chạy <strong>trước</strong> khi loại các tag được bảo vệ.'],
      ['A tag with <code>ageDays[i] === olderThanDays</code> is kept; only tags with <code>ageDays[i] &gt; olderThanDays</code> are deleted.', 'Tag có <code>ageDays[i] === olderThanDays</code> vẫn được giữ; chỉ tag có <code>ageDays[i] &gt; olderThanDays</code> mới bị xoá.'],
    ],
    goiY: [
      ['Write a small helper <code>matchesAny(tag, patterns)</code>: for each pattern <code>p</code>, check <code>p.endsWith("*") ? tag.startsWith(p.slice(0, -1)) : tag === p</code>.', 'Viết một hàm phụ <code>matchesAny(tag, patterns)</code>: với từng mẫu <code>p</code>, kiểm <code>p.endsWith("*") ? tag.startsWith(p.slice(0, -1)) : tag === p</code>.'],
      ['Keep the original index on each candidate object so your sort comparator <code>(a, b) =&gt; (a.age - b.age) || (a.idx - b.idx)</code> breaks ties deterministically, then apply <code>slice(keepN)</code>, then filter by <code>age &gt; olderThanDays</code> and <code>!isProtected</code>.', 'Giữ lại chỉ số ban đầu trên từng ứng viên để hàm so sánh <code>(a, b) =&gt; (a.age - b.age) || (a.idx - b.idx)</code> xử lý bằng tuổi rõ ràng, rồi mới <code>slice(keepN)</code>, sau đó lọc <code>age &gt; olderThanDays</code> và <code>!isProtected</code>.'],
    ],
    loi: [
      ['Excluding protected tags before applying <code>keepN</code>: in GitLab, protected and immutable tags are filtered out after <code>keep_n</code> and <code>older_than</code>, so a recent protected tag still uses a <code>keepN</code> slot.', 'Loại tag được bảo vệ trước khi đếm <code>keepN</code>: trên GitLab, bước bỏ tag bảo vệ chạy sau <code>keep_n</code> và <code>older_than</code>, nên một tag mới được bảo vệ vẫn chiếm một suất <code>keepN</code>.'],
      ['Counting <code>keepN</code> across all tags before removing <code>"latest"</code> and <code>keepPatterns</code>, which protects fewer SHA tags than expected.', 'Đếm <code>keepN</code> trên toàn bộ tag trước khi bỏ <code>"latest"</code> và <code>keepPatterns</code>, làm số tag SHA được giữ ít hơn thực tế.'],
      ['Using <code>&gt;=</code> instead of <code>&gt;</code> when comparing <code>ageDays</code> against <code>olderThanDays</code>.', 'Dùng <code>&gt;=</code> thay vì <code>&gt;</code> khi so <code>ageDays</code> với <code>olderThanDays</code>.'],
    ],
    gt: [
      'Run this dry-run check before changing registry retention rules on a production project so you can review the exact deletion list with your team and avoid wiping a running release tag.',
      'Hãy chạy thử phép lọc này trước khi bật hoặc sửa luật dọn ảnh trên project production để gửi danh sách tag sắp xoá cho nhóm duyệt, tránh xoá nhầm bản đang chạy.',
    ],
    tns: [
      { en: 'cleanup policy', vi: 'luật dọn tự động' },
      { en: 'protected tag', vi: 'tag được bảo vệ' },
    ],
    dau: '/** Returns tag names deleted by the cleanup policy, newest to oldest */\nfunction planCleanupDeletions(tags, ageDays, isProtected, deletePatterns, keepPatterns, keepN, olderThanDays) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function planCleanupDeletions(tags, ageDays, isProtected, deletePatterns, keepPatterns, keepN, olderThanDays) {\n  function matchesAny(tag, patterns) {\n    for (let i = 0; i < patterns.length; i++) {\n      const p = patterns[i];\n      if (p.endsWith(\'*\')) {\n        if (tag.startsWith(p.slice(0, -1))) return true;\n      } else if (tag === p) {\n        return true;\n      }\n    }\n    return false;\n  }\n  const candidates = [];\n  for (let i = 0; i < tags.length; i++) {\n    const name = tags[i];\n    if (name === \'latest\') continue;\n    if (!matchesAny(name, deletePatterns)) continue;\n    if (matchesAny(name, keepPatterns)) continue;\n    candidates.push({ name, age: ageDays[i], prot: isProtected[i], idx: i });\n  }\n  candidates.sort((a, b) => (a.age - b.age) || (a.idx - b.idx));\n  const out = [];\n  for (let i = keepN; i < candidates.length; i++) {\n    const c = candidates[i];\n    if (c.age > olderThanDays && !c.prot) out.push(c.name);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['latest', 'v1.0.0', '3c9d1e70', 'a41b77c2', '7d2b0c8e', '9f2c1ab0', '4be07d15', 'main'],
          [280, 190, 86, 80, 55, 35, 1, 1],
          [false, false, false, false, false, false, false, false],
          ['*'],
          ['main', 'v*'],
          2,
          30,
        ],
      },
      {
        args: [
          ['latest', 'v1.0.0', '3c9d1e70', '4be07d15', 'main'],
          [200, 190, 86, 2, 1],
          [false, false, false, false, false],
          ['*'],
          [],
          2,
          30,
        ],
      },
      {
        args: [
          ['sha-new', 'sha-mid', 'sha-old', 'sha-oldest'],
          [5, 40, 60, 90],
          [true, false, true, false],
          ['sha-*'],
          [],
          1,
          30,
        ],
      },
      {
        args: [[], [], [], ['*'], ['main'], 5, 30],
        an: true,
      },
      {
        args: [
          ['3c9d1e70', 'a41b77c2'],
          [90, 60],
          [false, false],
          [],
          [],
          0,
          10,
        ],
        an: true,
      },
      {
        args: [
          ['sha-exact', 'sha-over', 'tmp-old', 'main', 'v2.0.0'],
          [30, 31, 45, 100, 100],
          [false, false, false, false, false],
          ['sha-*', 'tmp-*'],
          ['v*'],
          0,
          30,
        ],
        an: true,
      },
      {
        args: [
          ['sha-a', 'sha-b', 'sha-c', 'sha-d'],
          [40, 40, 40, 50],
          [false, false, false, false],
          ['sha-*'],
          [],
          2,
          30,
        ],
        an: true,
      },
      {
        args: [
          ['latest', 'main', 'v1.0.0', 'sha-1', 'sha-2'],
          [0, 1, 2, 50, 60],
          [false, false, false, false, false],
          ['sha-*'],
          ['main', 'v*'],
          2,
          30,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Filters out protected tags before applying keepN', 'Loại tag được bảo vệ trước khi đếm keepN'],
        ma: 'function planCleanupDeletions(tags, ageDays, isProtected, deletePatterns, keepPatterns, keepN, olderThanDays) {\n  const m = (t, ps) => ps.some((p) => (p.endsWith(\'*\') ? t.startsWith(p.slice(0, -1)) : t === p));\n  const c = [];\n  for (let i = 0; i < tags.length; i++) {\n    if (tags[i] === \'latest\' || isProtected[i] || !m(tags[i], deletePatterns) || m(tags[i], keepPatterns)) continue;\n    c.push({ name: tags[i], age: ageDays[i], idx: i });\n  }\n  c.sort((a, b) => (a.age - b.age) || (a.idx - b.idx));\n  return c.slice(keepN).filter((x) => x.age > olderThanDays).map((x) => x.name);\n}\n',
      },
      {
        ten: ['Applies keepN before excluding latest and keepPatterns', 'Đếm keepN trước khi bỏ latest và keepPatterns'],
        ma: 'function planCleanupDeletions(tags, ageDays, isProtected, deletePatterns, keepPatterns, keepN, olderThanDays) {\n  const m = (t, ps) => ps.some((p) => (p.endsWith(\'*\') ? t.startsWith(p.slice(0, -1)) : t === p));\n  const all = tags.map((name, idx) => ({ name, age: ageDays[idx], prot: isProtected[idx], idx }));\n  all.sort((a, b) => (a.age - b.age) || (a.idx - b.idx));\n  return all.slice(keepN).filter((x) => x.name !== \'latest\' && m(x.name, deletePatterns) && !m(x.name, keepPatterns) && x.age > olderThanDays && !x.prot).map((x) => x.name);\n}\n',
      },
      {
        ten: ['Uses >= instead of > for olderThanDays', 'Dùng >= thay vì > khi so với olderThanDays'],
        ma: 'function planCleanupDeletions(tags, ageDays, isProtected, deletePatterns, keepPatterns, keepN, olderThanDays) {\n  const m = (t, ps) => ps.some((p) => (p.endsWith(\'*\') ? t.startsWith(p.slice(0, -1)) : t === p));\n  const c = [];\n  for (let i = 0; i < tags.length; i++) {\n    if (tags[i] === \'latest\' || !m(tags[i], deletePatterns) || m(tags[i], keepPatterns)) continue;\n    c.push({ name: tags[i], age: ageDays[i], prot: isProtected[i], idx: i });\n  }\n  c.sort((a, b) => (a.age - b.age) || (a.idx - b.idx));\n  return c.slice(keepN).filter((x) => x.age >= olderThanDays && !x.prot).map((x) => x.name);\n}\n',
      },
      {
        ten: ['Forgets to always keep latest', 'Quên luôn giữ tag latest'],
        ma: 'function planCleanupDeletions(tags, ageDays, isProtected, deletePatterns, keepPatterns, keepN, olderThanDays) {\n  const m = (t, ps) => ps.some((p) => (p.endsWith(\'*\') ? t.startsWith(p.slice(0, -1)) : t === p));\n  const c = [];\n  for (let i = 0; i < tags.length; i++) {\n    if (!m(tags[i], deletePatterns) || m(tags[i], keepPatterns)) continue;\n    c.push({ name: tags[i], age: ageDays[i], prot: isProtected[i], idx: i });\n  }\n  c.sort((a, b) => (a.age - b.age) || (a.idx - b.idx));\n  return c.slice(keepN).filter((x) => x.age > olderThanDays && !x.prot).map((x) => x.name);\n}\n',
      },
    ],
  }),
]);
