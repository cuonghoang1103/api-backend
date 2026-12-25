/** Azure DevOps 5.1 — ACR: kiểm tham chiếu ảnh trước khi deploy và mô phỏng acr purge --dry-run. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-5-1-acr', '5.1 Azure Container Registry', [
  bai({
    ten: 'Approve ACR image references for deploy',
    kho: 'EASY',
    phut: 10,
    ham: 'checkAcrDeployRefs',
    kieu: '(string[] refs, string loginServer) -> bool[]',
    kn: ['string parsing', 'image references', 'release policy'],
    en: '<p>Before LabFlow deploys to AKS, a pipeline gate checks each container image reference in <code>refs</code> against the registry login server <code>loginServer</code> returned by <code>az acr show</code>. This is a simplified model of ACR and OCI image reference rules (real ACR also validates the full OCI grammar, 64-character SHA-256 digests, and manifest existence on the server).</p><p>Each string in <code>refs</code> has one of three forms: <code>&lt;server&gt;/&lt;repo&gt;</code>, <code>&lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;</code>, or <code>&lt;server&gt;/&lt;repo&gt;@&lt;digest&gt;</code>. Return a boolean array of the same length where entry <em>i</em> is <code>true</code> if and only if <code>refs[i]</code> satisfies all three LabFlow deploy rules:</p><ul><li><strong>Exact login server</strong>: <code>&lt;server&gt;</code> equals <code>loginServer</code> (case-sensitive).</li><li><strong>Lowercase repository</strong>: <code>&lt;repo&gt;</code> contains no uppercase ASCII letters (<code>A</code>–<code>Z</code>). Tags may contain uppercase letters such as <code>v2.0.0-RC1</code>.</li><li><strong>Pinned image</strong>: either it uses a digest <code>@sha256:&lt;hex&gt;</code> where <code>&lt;hex&gt;</code> is one or more lowercase hex characters (<code>0</code>–<code>9</code>, <code>a</code>–<code>f</code>), or it uses an explicit tag <code>:&lt;tag&gt;</code> where <code>&lt;tag&gt;</code> is not <code>latest</code>. A reference with no tag and no digest (implicit <code>latest</code>) is rejected.</li></ul>',
    vi: '<p>Trước khi LabFlow triển khai lên AKS, một cổng kiểm trong pipeline rà từng tham chiếu ảnh container trong <code>refs</code> đối chiếu với <code>loginServer</code> lấy từ <code>az acr show</code>. Đây là mô hình rút gọn của quy tắc tên ảnh ACR/OCI (ACR thật còn kiểm đủ cú pháp OCI, mã SHA-256 dài 64 ký tự và ảnh có thật trên kho).</p><p>Mỗi chuỗi trong <code>refs</code> có một trong ba dạng: <code>&lt;server&gt;/&lt;repo&gt;</code>, <code>&lt;server&gt;/&lt;repo&gt;:&lt;tag&gt;</code> hoặc <code>&lt;server&gt;/&lt;repo&gt;@&lt;digest&gt;</code>. Trả về mảng boolean cùng độ dài, trong đó phần tử <em>i</em> là <code>true</code> khi và chỉ khi <code>refs[i]</code> thoả cả ba luật phát hành của LabFlow:</p><ul><li><strong>Đúng login server</strong>: <code>&lt;server&gt;</code> bằng đúng <code>loginServer</code> (phân biệt chữ hoa, chữ thường).</li><li><strong>Tên repository chữ thường</strong>: <code>&lt;repo&gt;</code> không chứa chữ hoa ASCII (<code>A</code>–<code>Z</code>). Riêng tag vẫn được phép có chữ hoa như <code>v2.0.0-RC1</code>.</li><li><strong>Ảnh đã ghim bản</strong>: hoặc dùng digest <code>@sha256:&lt;hex&gt;</code> với <code>&lt;hex&gt;</code> gồm ít nhất một ký tự hex chữ thường (<code>0</code>–<code>9</code>, <code>a</code>–<code>f</code>), hoặc dùng tag rõ ràng <code>:&lt;tag&gt;</code> khác <code>latest</code>. Tham chiếu không có tag lẫn digest (mặc định là <code>latest</code>) bị từ chối.</li></ul>',
    yc: [
      ['If <code>refs</code> is empty, return <code>[]</code>.', 'Nếu <code>refs</code> rỗng, trả về <code>[]</code>.'],
      ['Every input reference follows one of the three stated forms with non-empty parts and no spaces; <code>&lt;server&gt;</code> has no <code>/</code>, <code>:</code>, or <code>@</code>, and <code>&lt;repo&gt;</code> has no <code>:</code> or <code>@</code> (it may contain <code>/</code> such as <code>labflow/api</code>).', 'Mọi tham chiếu đầu vào đều đúng một trong ba dạng trên, các phần đều khác rỗng và không có dấu cách; <code>&lt;server&gt;</code> không chứa <code>/</code>, <code>:</code> hay <code>@</code>, còn <code>&lt;repo&gt;</code> không chứa <code>:</code> hay <code>@</code> (nhưng có thể chứa <code>/</code> như <code>labflow/api</code>).'],
      ['Check for <code>@</code> before <code>:</code>, because a digest like <code>@sha256:ab12</code> also contains a colon.', 'Kiểm tra <code>@</code> trước <code>:</code>, vì digest dạng <code>@sha256:ab12</code> cũng chứa dấu hai chấm.'],
      ['Only the exact tag <code>latest</code> is blocked; tags such as <code>latest-v2</code> or <code>LATEST</code> are distinct tags and are allowed.', 'Chỉ chặn đúng tag <code>latest</code>; các tag như <code>latest-v2</code> hay <code>LATEST</code> là tag khác nên vẫn hợp lệ.'],
    ],
    goiY: [
      ['Split each reference at the first <code>/</code> to separate <code>server</code> from <code>rest</code>, and verify <code>server === loginServer</code>.', 'Tách mỗi tham chiếu tại dấu <code>/</code> đầu tiên để lấy <code>server</code> và <code>rest</code>, rồi kiểm <code>server === loginServer</code>.'],
      ['Next check if <code>rest</code> contains <code>@</code>. If so, split into <code>repo</code> and <code>digest</code> and verify <code>digest</code> starts with <code>sha256:</code> followed by lowercase hex characters only.', 'Tiếp theo kiểm xem <code>rest</code> có chứa <code>@</code> không. Nếu có, tách thành <code>repo</code> và <code>digest</code>, rồi kiểm <code>digest</code> bắt đầu bằng <code>sha256:</code> và phần sau chỉ gồm ký tự hex chữ thường.'],
      ['If <code>rest</code> has no <code>@</code>, look for <code>:</code> to split into <code>repo</code> and <code>tag</code>. Reject when there is no <code>:</code> or when <code>tag === \'latest\'</code>, and always check that <code>repo</code> has no uppercase letters <code>A</code>–<code>Z</code>.', 'Nếu <code>rest</code> không có <code>@</code>, tìm dấu <code>:</code> để tách <code>repo</code> và <code>tag</code>. Từ chối khi không có <code>:</code> hoặc <code>tag === \'latest\'</code>, và luôn kiểm <code>repo</code> không có chữ hoa <code>A</code>–<code>Z</code>.'],
    ],
    loi: [
      ['Checking <code>ref.startsWith(loginServer)</code> without checking the <code>/</code> boundary, which accepts spoofed hosts like <code>acrlabflow4821.azurecr.io.evil.io/labflow/api:v1</code>.', 'Dùng <code>ref.startsWith(loginServer)</code> mà quên dấu <code>/</code> ngăn cách, khiến máy chủ giả dạng <code>acrlabflow4821.azurecr.io.evil.io/labflow/api:v1</code> lọt qua.'],
      ['Lowercasing the whole string or rejecting uppercase letters in the tag too: ACR requires lowercase registry and repository names, while tags like <code>v2.0.0-RC1</code> are valid.', 'Đổi cả chuỗi sang chữ thường hoặc cấm chữ hoa cả trong tag: ACR bắt tên registry và repository viết thường, nhưng tag như <code>v2.0.0-RC1</code> vẫn hợp lệ.'],
      ['Checking <code>:</code> before <code>@</code>, which misreads <code>@md5:ab12</code> or <code>@sha256:AB12</code> as a tag instead of a digest.', 'Kiểm dấu <code>:</code> trước dấu <code>@</code>, làm nhầm <code>@md5:ab12</code> hay <code>@sha256:AB12</code> thành tag thay vì digest.'],
    ],
    gt: [
      'During on-call rollouts, blocking unpinned tags and typos in the ACR login server before applying Kubernetes manifests stops nodes from pulling mismatched versions or failing with ImagePullBackOff.',
      'Khi trực phát hành, chặn sớm các tag trôi nổi và lỗi gõ tên login server ACR trước khi áp manifest Kubernetes giúp tránh việc các nút kéo lệch phiên bản hoặc kẹt ImagePullBackOff.',
    ],
    tns: [tn('login server', 'địa chỉ đăng nhập kho ảnh'), tn('immutable digest', 'mã băm bất biến'), tn('unique tag', 'nhãn phiên bản duy nhất')],
    dau: '/** Returns true for each ACR image ref that matches loginServer, uses a lowercase repo, and is pinned by a non-latest tag or sha256 digest */\nfunction checkAcrDeployRefs(refs, loginServer) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function checkAcrDeployRefs(refs, loginServer) {\n  function hasUpper(s) {\n    for (let i = 0; i < s.length; i++) {\n      const code = s.charCodeAt(i);\n      if (code >= 65 && code <= 90) return true;\n    }\n    return false;\n  }\n  function isLowerHex(s) {\n    if (s.length === 0) return false;\n    for (let i = 0; i < s.length; i++) {\n      const c = s.charCodeAt(i);\n      const digit = c >= 48 && c <= 57;\n      const hex = c >= 97 && c <= 102;\n      if (!digit && !hex) return false;\n    }\n    return true;\n  }\n  const out = [];\n  for (let i = 0; i < refs.length; i++) {\n    const ref = refs[i];\n    const slash = ref.indexOf(\'/\');\n    if (slash <= 0) {\n      out.push(false);\n      continue;\n    }\n    const server = ref.slice(0, slash);\n    if (server !== loginServer) {\n      out.push(false);\n      continue;\n    }\n    const rest = ref.slice(slash + 1);\n    const at = rest.indexOf(\'@\');\n    if (at !== -1) {\n      const repo = rest.slice(0, at);\n      const digest = rest.slice(at + 1);\n      const okDigest = digest.startsWith(\'sha256:\') && isLowerHex(digest.slice(7));\n      out.push(!hasUpper(repo) && okDigest);\n    } else {\n      const colon = rest.indexOf(\':\');\n      if (colon === -1) {\n        out.push(false);\n      } else {\n        const repo = rest.slice(0, colon);\n        const tag = rest.slice(colon + 1);\n        out.push(!hasUpper(repo) && tag !== \'latest\');\n      }\n    }\n  }\n  return out;\n}\n',
    cases: [
      { args: [['acrlabflow4821.azurecr.io/labflow/api:v1.4.2', 'acrlabflow4821.azurecr.io/labflow/api@sha256:ab12cd34', 'acrlabflow4821.azurecr.io/labflow/web:latest', 'ACR-LabFlow.azurecr.io/labflow/web:v1'], 'acrlabflow4821.azurecr.io'] },
      { args: [['acrlabflow4821.azurecr.io/labflow/api', 'acrlabflow4821.azurecr.io/labflow/api:v2.0.0-RC1', 'acrlabflow4821.azurecr.io/LabFlow/api:v2.0.0'], 'acrlabflow4821.azurecr.io'] },
      { args: [['otheracr.azurecr.io/labflow/api:v1', 'acrlabflow4821.azurecr.io/labflow/worker:build-412'], 'acrlabflow4821.azurecr.io'] },
      { args: [[], 'acrlabflow4821.azurecr.io'], an: true },
      { args: [['acrlabflow4821.azurecr.io.evil.io/labflow/api:v1', 'acrlabflow4821.azurecr.io/labflow/api:latest-v2', 'acrlabflow4821.azurecr.io/labflow/api:LATEST'], 'acrlabflow4821.azurecr.io'], an: true },
      { args: [['acrlabflow4821.azurecr.io/labflow/api@md5:ab12cd34', 'acrlabflow4821.azurecr.io/labflow/api@sha256:AB12cd', 'acrlabflow4821.azurecr.io/labflow/api@sha256:09af12', 'acrlabflow4821.azurecr.io/labflow/api@sha256:gh12'], 'acrlabflow4821.azurecr.io'], an: true },
      { args: [['acrlabflow4821.azurecr.io/labflow/Web@sha256:abcd1234', 'acrlabflow4821.azurecr.io/labflow/web@sha256:0'], 'acrlabflow4821.azurecr.io'], an: true },
    ],
    saiMau: [
      {
        ten: ['Rejects uppercase letters anywhere in the reference including tags', 'Cấm chữ hoa ở cả phần tag của tham chiếu'],
        ma: 'function checkAcrDeployRefs(refs, loginServer) {\n  return refs.map((ref) => {\n    if (ref !== ref.toLowerCase()) return false;\n    const slash = ref.indexOf(\'/\');\n    if (ref.slice(0, slash) !== loginServer) return false;\n    const rest = ref.slice(slash + 1);\n    if (rest.includes(\'@\')) {\n      const d = rest.slice(rest.indexOf(\'@\') + 1);\n      return /^sha256:[0-9a-f]+$/.test(d);\n    }\n    const colon = rest.indexOf(\':\');\n    return colon !== -1 && rest.slice(colon + 1) !== \'latest\';\n  });\n}\n',
      },
      {
        ten: ['Checks colon before @ so malformed digests pass as tags', 'Kiểm dấu : trước @ nên digest sai chuẩn lọt qua như tag'],
        ma: 'function checkAcrDeployRefs(refs, loginServer) {\n  return refs.map((ref) => {\n    const slash = ref.indexOf(\'/\');\n    if (ref.slice(0, slash) !== loginServer) return false;\n    const rest = ref.slice(slash + 1);\n    const colon = rest.indexOf(\':\');\n    if (colon !== -1) {\n      const repo = rest.slice(0, colon);\n      const tag = rest.slice(colon + 1);\n      return repo === repo.toLowerCase() && tag !== \'latest\';\n    }\n    return false;\n  });\n}\n',
      },
      {
        ten: ['Uses startsWith(loginServer) without checking the slash boundary', 'Dùng startsWith(loginServer) mà không kiểm dấu gạch chéo ngăn cách'],
        ma: 'function checkAcrDeployRefs(refs, loginServer) {\n  return refs.map((ref) => {\n    if (!ref.startsWith(loginServer)) return false;\n    const slash = ref.indexOf(\'/\');\n    const rest = ref.slice(slash + 1);\n    if (rest.includes(\'@\')) {\n      const [repo, d] = rest.split(\'@\');\n      return repo === repo.toLowerCase() && /^sha256:[0-9a-f]+$/.test(d);\n    }\n    const colon = rest.indexOf(\':\');\n    if (colon === -1) return false;\n    const repo = rest.slice(0, colon);\n    return repo === repo.toLowerCase() && rest.slice(colon + 1) !== \'latest\';\n  });\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Preview an ACR purge dry run',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'planAcrPurge',
    kieu: '(string[][] artifacts, int[] ageDays, bool[] locked, string targetRepo, int minAgeDays, int keep, bool includeUntagged) -> int[]',
    kn: ['filtering', 'sorting', 'retention policy'],
    en: '<p>Before scheduling <code>acr purge</code> on LabFlow’s registry, you run a <code>--dry-run</code> to verify which old images will be deleted and confirm that production releases stay safe. This is a simplified day-level model of <code>acr purge --filter</code>, <code>--ago</code>, <code>--keep</code>, and <code>--untagged</code> (real <code>acr purge</code> uses exact timestamps, regex filters, shared image layers, and skips untagged child manifests referenced by multi-arch manifest lists).</p><p>You are given parallel lists for all artifacts in the registry:</p><ul><li><code>artifacts[i]</code> is <code>[repo, tag]</code>, where <code>tag</code> is <code>""</code> for an untagged manifest.</li><li><code>ageDays[i]</code> is the artifact’s age in whole days (<code>&gt;= 0</code>; smaller means newer).</li><li><code>locked[i]</code> is <code>true</code> if the artifact is locked (<code>write-enabled=false</code> or <code>delete-enabled=false</code>).</li></ul><p>Given <code>targetRepo</code>, <code>minAgeDays</code> (<code>&gt;= 0</code>), <code>keep</code> (<code>&gt;= 0</code>), and <code>includeUntagged</code>, return the 0-based indices of all artifacts that <strong>will be deleted</strong>, sorted in ascending order:</p><ul><li>Keep any artifact where <code>repo !== targetRepo</code> or <code>locked[i]</code> is <code>true</code>. None of these count toward <code>keep</code>.</li><li>Among the remaining <strong>tagged</strong> artifacts (<code>tag !== ""</code>), also keep any artifact with <code>ageDays[i] &lt; minAgeDays</code> (these do not count toward <code>keep</code>). Sort the eligible tagged artifacts (<code>ageDays[i] &gt;= minAgeDays</code>) from newest to oldest (smaller <code>ageDays</code> first; if tied, smaller index <code>i</code> is treated as newer). Keep the first <code>keep</code> of them and mark the rest for deletion.</li><li>Among the remaining <strong>untagged</strong> manifests (<code>tag === ""</code>), mark all of them for deletion if <code>includeUntagged</code> is <code>true</code>, or keep all of them if <code>includeUntagged</code> is <code>false</code>. Matching real <code>acr purge --untagged</code>, <code>minAgeDays</code> (<code>--ago</code>) and <code>keep</code> (<code>--keep</code>) do <strong>not</strong> protect untagged manifests.</li></ul>',
    vi: '<p>Trước khi đặt lịch <code>acr purge</code> trên registry của LabFlow, bạn chạy <code>--dry-run</code> để xem ảnh cũ nào sẽ bị xoá và chắc chắn bản đang chạy production vẫn an toàn. Đây là mô hình rút gọn theo ngày của <code>acr purge --filter</code>, <code>--ago</code>, <code>--keep</code> và <code>--untagged</code> (<code>acr purge</code> thật dùng mốc giờ chi tiết, biểu thức chính quy, lớp ảnh dùng chung và bỏ qua các manifest con không tag đang được manifest list đa kiến trúc tham chiếu).</p><p>Bạn nhận các mảng song song mô tả mọi artifact trong kho:</p><ul><li><code>artifacts[i]</code> là <code>[repo, tag]</code>, trong đó <code>tag</code> là <code>""</code> nếu đó là manifest không tag.</li><li><code>ageDays[i]</code> là số ngày tuổi nguyên của artifact (<code>&gt;= 0</code>; số nhỏ hơn là mới hơn).</li><li><code>locked[i]</code> là <code>true</code> nếu artifact đã bị khoá (<code>write-enabled=false</code> hoặc <code>delete-enabled=false</code>).</li></ul><p>Với <code>targetRepo</code>, <code>minAgeDays</code> (<code>&gt;= 0</code>), <code>keep</code> (<code>&gt;= 0</code>) và <code>includeUntagged</code>, hãy trả về chỉ số (đếm từ 0) của mọi artifact <strong>sẽ bị xoá</strong>, sắp tăng dần:</p><ul><li>Giữ lại mọi artifact có <code>repo !== targetRepo</code> hoặc <code>locked[i]</code> là <code>true</code>. Các mục này không tính vào suất <code>keep</code>.</li><li>Trong các artifact <strong>có tag</strong> còn lại (<code>tag !== ""</code>), giữ thêm mọi mục có <code>ageDays[i] &lt; minAgeDays</code> (các mục này cũng không tính vào suất <code>keep</code>). Sắp các artifact có tag đủ điều kiện (<code>ageDays[i] &gt;= minAgeDays</code>) từ mới nhất tới cũ nhất (<code>ageDays</code> nhỏ hơn đứng trước; nếu bằng nhau, chỉ số <code>i</code> nhỏ hơn coi là mới hơn). Giữ <code>keep</code> mục đầu tiên và đánh dấu xoá phần còn lại.</li><li>Trong các manifest <strong>không tag</strong> còn lại (<code>tag === ""</code>), đánh dấu xoá tất cả nếu <code>includeUntagged</code> là <code>true</code>, hoặc giữ hết nếu <code>includeUntagged</code> là <code>false</code>. Đúng như <code>acr purge --untagged</code> thật, <code>minAgeDays</code> (<code>--ago</code>) và <code>keep</code> (<code>--keep</code>) đều <strong>không</strong> bảo vệ manifest không tag.</li></ul>',
    yc: [
      ['If <code>artifacts</code> is empty or no artifact qualifies for deletion, return <code>[]</code>.', 'Nếu <code>artifacts</code> rỗng hoặc không có artifact nào bị xoá, trả về <code>[]</code>.'],
      ['A <strong>tagged</strong> artifact is old enough to be purged when <code>ageDays[i] &gt;= minAgeDays</code>; unlocked untagged manifests in <code>targetRepo</code> are deleted whenever <code>includeUntagged</code> is <code>true</code>, regardless of <code>ageDays[i]</code>.', 'Artifact <strong>có tag</strong> đủ tuổi bị dọn khi <code>ageDays[i] &gt;= minAgeDays</code>; còn manifest không tag không bị khoá trong <code>targetRepo</code> sẽ bị xoá bất kể <code>ageDays[i]</code> mỗi khi <code>includeUntagged</code> là <code>true</code>.'],
      ['<code>keep</code> applies only to eligible (matching repo, unlocked, old enough) <strong>tagged</strong> artifacts — matching ACR’s rule that <code>--keep</code> retains the newest to-be-deleted tags.', '<code>keep</code> chỉ áp dụng cho các artifact <strong>có tag</strong> đủ điều kiện bị xoá (đúng repo, không khoá, đủ tuổi) — đúng luật của ACR là <code>--keep</code> giữ lại các tag mới nhất trong nhóm sắp bị xoá.'],
      ['Return indices in strictly ascending numeric order.', 'Trả về danh sách chỉ số theo thứ tự số tăng dần.'],
    ],
    goiY: [
      ['First scan all indices and skip anything outside <code>targetRepo</code> or anything with <code>locked[i] === true</code>.', 'Trước hết quét toàn bộ chỉ số và bỏ qua các mục khác <code>targetRepo</code> hoặc có <code>locked[i] === true</code>.'],
      ['Handle untagged manifests (<code>tag === ""</code>) separately from tagged ones: add untagged indices straight to the delete list if <code>includeUntagged</code> is <code>true</code> (without checking <code>minAgeDays</code>), and collect tagged indices only when <code>ageDays[i] &gt;= minAgeDays</code>.', 'Xử lý manifest không tag (<code>tag === ""</code>) riêng với mục có tag: đưa thẳng chỉ số không tag vào danh sách xoá nếu <code>includeUntagged</code> là <code>true</code> (không kiểm <code>minAgeDays</code>), còn mục có tag thì chỉ thu nhận khi <code>ageDays[i] &gt;= minAgeDays</code>.'],
      ['Sort the eligible tagged list by <code>(ageDays[a] - ageDays[b]) || (a - b)</code>, append everything from index <code>keep</code> onward to the delete list, and sort the final index list numerically.', 'Sắp nhóm có tag đủ điều kiện theo <code>(ageDays[a] - ageDays[b]) || (a - b)</code>, thêm các phần tử từ vị trí <code>keep</code> trở đi vào danh sách xoá, rồi sắp danh sách kết quả theo thứ tự số tăng dần.'],
    ],
    loi: [
      ['Counting young tags (<code>ageDays &lt; minAgeDays</code>) or locked tags toward <code>keep</code>, which accidentally deletes older unlocked tags that <code>--keep</code> was supposed to spare.', 'Tính luôn tag còn mới (<code>ageDays &lt; minAgeDays</code>) hoặc tag đã khoá vào suất <code>keep</code>, làm xoá oan những tag cũ đáng lẽ được <code>--keep</code> giữ lại.'],
      ['Applying <code>minAgeDays</code> or <code>keep</code> to untagged manifests, or forgetting to sort the returned indices in ascending order.', 'Áp dụng <code>minAgeDays</code> hay <code>keep</code> cho cả manifest không tag, hoặc quên sắp lại các chỉ số trả về theo thứ tự tăng dần.'],
      ['Using strict <code>&gt;</code> instead of <code>&gt;=</code> for <code>minAgeDays</code>, or sorting tagged candidates oldest-first so <code>keep</code> spares the oldest tags instead of the newest.', 'Dùng dấu <code>&gt;</code> thay vì <code>&gt;=</code> khi so <code>minAgeDays</code>, hoặc sắp cũ nhất trước khiến <code>keep</code> giữ lại bản cũ nhất thay vì mới nhất.'],
    ],
    gt: [
      'Always verify an acr purge dry run before turning on a scheduled cleanup task: forgetting how --ago, --keep, locks, and --untagged interact can delete a stable production image or a freshly pushed untagged digest that a cluster still pulls.',
      'Luôn kiểm kết quả acr purge --dry-run trước khi bật lịch dọn tự động: hiểu nhầm cách --ago, --keep, khoá ảnh và --untagged phối hợp có thể xoá mất bản đang chạy production hoặc manifest không tag vừa đẩy mà cụm vẫn kéo theo digest.',
    ],
    tns: [tn('acr purge', 'lệnh dọn ảnh acr purge'), tn('untagged manifest', 'manifest không tag'), tn('image lock', 'khoá ảnh')],
    dau: '/** Returns sorted 0-based indices of artifacts that will be deleted by the purge run */\nfunction planAcrPurge(artifacts, ageDays, locked, targetRepo, minAgeDays, keep, includeUntagged) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function planAcrPurge(artifacts, ageDays, locked, targetRepo, minAgeDays, keep, includeUntagged) {\n  const tagged = [];\n  const del = [];\n  for (let i = 0; i < artifacts.length; i++) {\n    const repo = artifacts[i][0];\n    const tag = artifacts[i][1];\n    if (repo !== targetRepo || locked[i]) continue;\n    if (tag === \'\') {\n      if (includeUntagged) del.push(i);\n    } else if (ageDays[i] >= minAgeDays) {\n      tagged.push(i);\n    }\n  }\n  tagged.sort((a, b) => (ageDays[a] - ageDays[b]) || (a - b));\n  for (let j = keep; j < tagged.length; j++) del.push(tagged[j]);\n  del.sort((a, b) => a - b);\n  return del;\n}\n',
    cases: [
      {
        args: [
          [['labflow/api', 'v1.0.0'], ['labflow/api', 'v1.1.0'], ['labflow/api', 'v1.2.0'], ['labflow/api', 'v1.3.0'], ['labflow/api', 'v1.3.1'], ['labflow/api', 'v1.0.1'], ['labflow/api', ''], ['labflow/api', ''], ['labflow/web', 'v2.0.0']],
          [120, 90, 60, 45, 20, 100, 75, 5, 200],
          [false, false, false, false, false, true, false, false, false],
          'labflow/api', 30, 2, true,
        ],
      },
      {
        args: [
          [['labflow/api', 'v1.0'], ['labflow/api', 'v1.1'], ['labflow/api', '']],
          [90, 50, 80],
          [false, false, false],
          'labflow/api', 30, 1, false,
        ],
      },
      {
        args: [
          [['labflow/api', 'v1.0'], ['labflow/api', 'v1.1'], ['labflow/api', 'v1.2'], ['labflow/api', 'v1.3']],
          [90, 70, 50, 40],
          [false, false, false, true],
          'labflow/api', 30, 1, false,
        ],
      },
      { args: [[], [], [], 'labflow/api', 30, 2, true], an: true },
      {
        args: [
          [['labflow/api', 'v1'], ['labflow/api', 'v2'], ['labflow/api', 'v3'], ['labflow/api', 'v4']],
          [30, 30, 29, 30],
          [false, false, false, false],
          'labflow/api', 30, 1, false,
        ],
        an: true,
      },
      {
        args: [
          [['labflow/api', 'v1'], ['labflow/api', ''], ['labflow/api', '']],
          [60, 5, 10],
          [false, false, true],
          'labflow/api', 30, 5, true,
        ],
        an: true,
      },
      {
        args: [
          [['labflow/api', 'v1'], ['labflow/api', ''], ['labflow/web', 'v1'], ['labflow/api', 'v2']],
          [0, 0, 10, 0],
          [false, false, false, true],
          'labflow/api', 0, 0, true,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Counts young tags toward keep instead of only to-be-deleted tags', 'Tính luôn tag chưa đủ tuổi vào suất keep thay vì chỉ nhóm sắp xoá'],
        ma: 'function planAcrPurge(artifacts, ageDays, locked, targetRepo, minAgeDays, keep, includeUntagged) {\n  const tagged = [];\n  const del = [];\n  for (let i = 0; i < artifacts.length; i++) {\n    if (artifacts[i][0] !== targetRepo || locked[i]) continue;\n    if (artifacts[i][1] === \'\') {\n      if (includeUntagged) del.push(i);\n    } else {\n      tagged.push(i);\n    }\n  }\n  tagged.sort((a, b) => (ageDays[a] - ageDays[b]) || (a - b));\n  for (let j = keep; j < tagged.length; j++) {\n    if (ageDays[tagged[j]] >= minAgeDays) del.push(tagged[j]);\n  }\n  return del.sort((a, b) => a - b);\n}\n',
      },
      {
        ten: ['Counts locked tags toward keep before skipping them', 'Tính tag bị khoá vào suất keep trước khi bỏ qua chúng'],
        ma: 'function planAcrPurge(artifacts, ageDays, locked, targetRepo, minAgeDays, keep, includeUntagged) {\n  const tagged = [];\n  const del = [];\n  for (let i = 0; i < artifacts.length; i++) {\n    if (artifacts[i][0] !== targetRepo) continue;\n    if (artifacts[i][1] === \'\') {\n      if (includeUntagged && !locked[i]) del.push(i);\n    } else if (ageDays[i] >= minAgeDays) {\n      tagged.push(i);\n    }\n  }\n  tagged.sort((a, b) => (ageDays[a] - ageDays[b]) || (a - b));\n  for (let j = keep; j < tagged.length; j++) {\n    if (!locked[tagged[j]]) del.push(tagged[j]);\n  }\n  return del.sort((a, b) => a - b);\n}\n',
      },
      {
        ten: ['Applies keep to untagged manifests as well', 'Áp dụng keep cho cả manifest không tag'],
        ma: 'function planAcrPurge(artifacts, ageDays, locked, targetRepo, minAgeDays, keep, includeUntagged) {\n  const cand = [];\n  for (let i = 0; i < artifacts.length; i++) {\n    if (artifacts[i][0] !== targetRepo || locked[i]) continue;\n    if (artifacts[i][1] === \'\') {\n      if (includeUntagged) cand.push(i);\n    } else if (ageDays[i] >= minAgeDays) {\n      cand.push(i);\n    }\n  }\n  cand.sort((a, b) => (ageDays[a] - ageDays[b]) || (a - b));\n  return cand.slice(keep).sort((a, b) => a - b);\n}\n',
      },
      {
        ten: ['Applies minAgeDays to untagged manifests even though acr purge --untagged ignores --ago', 'Áp dụng minAgeDays cho manifest không tag dù acr purge --untagged bỏ qua --ago'],
        ma: 'function planAcrPurge(artifacts, ageDays, locked, targetRepo, minAgeDays, keep, includeUntagged) {\n  const tagged = [];\n  const del = [];\n  for (let i = 0; i < artifacts.length; i++) {\n    if (artifacts[i][0] !== targetRepo || locked[i] || ageDays[i] < minAgeDays) continue;\n    if (artifacts[i][1] === \'\') {\n      if (includeUntagged) del.push(i);\n    } else {\n      tagged.push(i);\n    }\n  }\n  tagged.sort((a, b) => (ageDays[a] - ageDays[b]) || (a - b));\n  for (let j = keep; j < tagged.length; j++) del.push(tagged[j]);\n  return del.sort((a, b) => a - b);\n}\n',
      },
    ],
  }),
]);
