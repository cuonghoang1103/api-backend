/** Azure DevOps 9.6 — mô phỏng chính sách giữ gói (retention) và phân giải upstream chống dependency confusion. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-9-6-artifacts', '9.6 Azure Artifacts', [
  bai({
    ten: 'Which package versions move to the Recycle Bin?',
    kho: 'EASY',
    phut: 12,
    ham: 'versionsToRecycle',
    kieu: '(string[] versions, int[] daysSinceDownload, bool[] inView, int maxVersions, int daysKeepDownloaded) -> string[]',
    kn: ['filtering', 'retention policy', 'greedy scan'],
    en: '<p>Every CI run publishes a new immutable version of <code>labflow-ui-kit</code> to the <code>labflow-libs</code> feed, so the feed grows quickly unless retention is enabled. Azure Artifacts retention uses two settings — <code>maxVersions</code> per package and <code>daysKeepDownloaded</code> — and exempts versions promoted into a view such as <code>@release</code>. Because Microsoft’s docs do not specify the exact deletion order among eligible versions or strict vs. inclusive thresholds, this exercise uses a simplified deterministic model that stays consistent with the documented rules.</p><p>You are given parallel lists for one package, ordered from <strong>oldest to newest</strong>: <code>versions</code>, <code>daysSinceDownload</code> (whole days since the version was last downloaded, <code>&gt;= 0</code>), and <code>inView</code> (<code>true</code> if promoted into a view), plus <code>maxVersions</code> (<code>&gt;= 1</code>) and <code>daysKeepDownloaded</code> (<code>&gt;= 0</code>). Return the version strings that move to the Recycle Bin, from oldest to newest:</p><ul><li>A version is <em>eligible</em> for deletion if <code>inView[i]</code> is <code>false</code> and <code>daysSinceDownload[i] &gt; daysKeepDownloaded</code>.</li><li>All versions (including those in a view) count toward the package’s current version count.</li><li>Scan from oldest to newest: while the remaining version count is strictly greater than <code>maxVersions</code>, delete each eligible version (reducing the remaining count by 1). Stop as soon as the remaining count reaches <code>maxVersions</code>.</li></ul>',
    vi: '<p>Mỗi lần chạy CI đều đẩy thêm một phiên bản bất biến mới của <code>labflow-ui-kit</code> lên feed <code>labflow-libs</code>, nên kho gói sẽ phình nhanh nếu không bật retention. Chính sách giữ gói của Azure Artifacts dùng hai mức — <code>maxVersions</code> mỗi gói và <code>daysKeepDownloaded</code> — và miễn trừ các bản đã promote vào một view như <code>@release</code>. Do tài liệu Microsoft không nêu thứ tự xoá chính xác giữa các bản đủ điều kiện hay ngưỡng lớn hơn hẳn với lớn hơn bằng, bài này dùng một mô hình rút gọn tất định, không trái với quy tắc trong tài liệu.</p><p>Cho các mảng song song của một gói, sắp từ <strong>cũ nhất tới mới nhất</strong>: <code>versions</code>, <code>daysSinceDownload</code> (số ngày nguyên kể từ lần tải gần nhất, <code>&gt;= 0</code>), và <code>inView</code> (<code>true</code> nếu đã nằm trong view), cùng <code>maxVersions</code> (<code>&gt;= 1</code>) và <code>daysKeepDownloaded</code> (<code>&gt;= 0</code>). Trả về danh sách phiên bản bị chuyển vào Recycle Bin, từ cũ tới mới:</p><ul><li>Một phiên bản <em>đủ điều kiện</em> xoá khi <code>inView[i]</code> là <code>false</code> và <code>daysSinceDownload[i] &gt; daysKeepDownloaded</code>.</li><li>Mọi phiên bản (kể cả bản trong view) đều tính vào tổng số phiên bản hiện còn của gói.</li><li>Duyệt từ cũ tới mới: khi số phiên bản còn lại vẫn lớn hơn hẳn <code>maxVersions</code>, xoá từng bản đủ điều kiện (và giảm số bản còn lại đi 1). Dừng ngay khi số bản còn lại bằng <code>maxVersions</code>.</li></ul>',
    yc: [
      ['If <code>versions</code> is empty or <code>versions.length &lt;= maxVersions</code>, return <code>[]</code>.', 'Nếu <code>versions</code> rỗng hoặc <code>versions.length &lt;= maxVersions</code>, trả về <code>[]</code>.'],
      ['A version downloaded exactly <code>daysKeepDownloaded</code> days ago is still kept (only <code>&gt; daysKeepDownloaded</code> is stale).', 'Phiên bản vừa tải đúng <code>daysKeepDownloaded</code> ngày trước vẫn được giữ (chỉ <code>&gt; daysKeepDownloaded</code> mới quá hạn).'],
      ['If protected or recently downloaded versions leave fewer eligible items than needed, delete only the eligible ones; more than <code>maxVersions</code> may remain.', 'Nếu các bản trong view hoặc mới tải làm số bản đủ điều kiện ít hơn số cần bớt, chỉ xoá các bản đủ điều kiện; khi đó số bản còn lại vẫn có thể lớn hơn <code>maxVersions</code>.'],
    ],
    goiY: [
      ['Start with <code>remaining = versions.length</code> and an empty <code>deleted</code> array.', 'Bắt đầu với <code>remaining = versions.length</code> và mảng rỗng <code>deleted</code>.'],
      ['Loop <code>i</code> from <code>0</code> to <code>versions.length - 1</code> while <code>remaining &gt; maxVersions</code>. Whenever <code>!inView[i] &amp;&amp; daysSinceDownload[i] &gt; daysKeepDownloaded</code>, push <code>versions[i]</code> and decrement <code>remaining</code>.', 'Duyệt <code>i</code> từ <code>0</code> tới <code>versions.length - 1</code> khi <code>remaining &gt; maxVersions</code>. Hễ <code>!inView[i] &amp;&amp; daysSinceDownload[i] &gt; daysKeepDownloaded</code> thì thêm <code>versions[i]</code> vào kết quả và giảm <code>remaining</code>.'],
    ],
    loi: [
      ['Deleting every stale non-view version without stopping once <code>remaining</code> drops to <code>maxVersions</code>.', 'Xoá hết mọi bản cũ ngoài view mà không dừng khi số bản còn lại đã giảm về <code>maxVersions</code>.'],
      ['Forgetting to exempt versions with <code>inView[i] === true</code>, which would recycle promoted <code>@release</code> builds.', 'Quên miễn trừ các bản có <code>inView[i] === true</code>, khiến bản đã promote sang <code>@release</code> bị xoá nhầm.'],
      ['Using <code>&gt;=</code> instead of <code>&gt;</code> on <code>daysKeepDownloaded</code>, deleting versions downloaded right on the cutoff day.', 'Dùng <code>&gt;=</code> thay vì <code>&gt;</code> với <code>daysKeepDownloaded</code>, xoá nhầm bản tải đúng ngày giới hạn.'],
    ],
    gt: [
      'Before turning on or tightening package retention on a shared feed, simulating which versions will be recycled confirms that promoted release builds stay safe while old CI snapshots clear out storage.',
      'Trước khi bật hoặc siết retention trên một feed dùng chung, mô phỏng xem phiên bản nào sẽ vào thùng rác giúp bạn chắc chắn bản phát hành đã promote vẫn an toàn trong khi các bản CI cũ được dọn gọn dung lượng.',
    ],
    tns: [
      tn('retention policy', 'chính sách giữ gói'),
      tn('view', 'góc nhìn (@release)'),
      tn('Recycle Bin', 'thùng rác'),
    ],
    dau: '/** Returns versions moved to the Recycle Bin (oldest to newest) */\nfunction versionsToRecycle(versions, daysSinceDownload, inView, maxVersions, daysKeepDownloaded) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function versionsToRecycle(versions, daysSinceDownload, inView, maxVersions, daysKeepDownloaded) {\n  let remaining = versions.length;\n  const recycled = [];\n  for (let i = 0; i < versions.length && remaining > maxVersions; i++) {\n    if (!inView[i] && daysSinceDownload[i] > daysKeepDownloaded) {\n      recycled.push(versions[i]);\n      remaining--;\n    }\n  }\n  return recycled;\n}\n',
    cases: [
      {
        args: [
          ['1.0.0', '1.1.0-ci.101', '1.1.0-ci.102', '1.1.0', '1.2.0-ci.150', '1.2.0-ci.151', '1.2.0-ci.152'],
          [200, 90, 45, 12, 40, 3, 1],
          [true, false, false, true, false, false, false],
          4,
          30,
        ],
      },
      {
        args: [
          ['1.0.0-ci.1', '1.0.0-ci.2', '1.0.0-ci.3', '1.0.0-ci.4', '1.0.0-ci.5'],
          [90, 80, 70, 60, 50],
          [false, false, false, false, false],
          3,
          30,
        ],
      },
      {
        args: [
          ['2.0.0-ci.1', '2.0.0-ci.2', '2.0.0-ci.3'],
          [30, 31, 5],
          [false, false, false],
          1,
          30,
        ],
      },
      {
        args: [[], [], [], 2, 30],
        an: true,
      },
      {
        args: [
          ['1.0.0', '1.1.0', '1.2.0'],
          [365, 200, 100],
          [true, true, true],
          1,
          30,
        ],
        an: true,
      },
      {
        args: [
          ['1.0.0-ci.1', '1.0.0-ci.2'],
          [120, 95],
          [false, false],
          2,
          30,
        ],
        an: true,
      },
      {
        args: [
          ['1.0.0', '1.1.0-ci.1', '1.1.0-ci.2', '1.1.0-ci.3'],
          [50, 0, 1, 2],
          [true, false, false, false],
          2,
          0,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Deletes all stale non-view versions without stopping at maxVersions', 'Xoá hết bản quá hạn ngoài view mà không dừng ở maxVersions'],
        ma: 'function versionsToRecycle(versions, daysSinceDownload, inView, maxVersions, daysKeepDownloaded) {\n  if (versions.length <= maxVersions) return [];\n  const out = [];\n  for (let i = 0; i < versions.length; i++) {\n    if (!inView[i] && daysSinceDownload[i] > daysKeepDownloaded) out.push(versions[i]);\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Does not exempt versions in a view', 'Không miễn trừ phiên bản nằm trong view'],
        ma: 'function versionsToRecycle(versions, daysSinceDownload, inView, maxVersions, daysKeepDownloaded) {\n  let remaining = versions.length;\n  const out = [];\n  for (let i = 0; i < versions.length && remaining > maxVersions; i++) {\n    if (daysSinceDownload[i] > daysKeepDownloaded) { out.push(versions[i]); remaining--; }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses >= instead of > on daysKeepDownloaded', 'Dùng >= thay vì > với daysKeepDownloaded'],
        ma: 'function versionsToRecycle(versions, daysSinceDownload, inView, maxVersions, daysKeepDownloaded) {\n  let remaining = versions.length;\n  const out = [];\n  for (let i = 0; i < versions.length && remaining > maxVersions; i++) {\n    if (!inView[i] && daysSinceDownload[i] >= daysKeepDownloaded) { out.push(versions[i]); remaining--; }\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Where does the feed resolve each package request?',
    kho: 'MEDIUM',
    phut: 18,
    ham: 'resolveFeedRequests',
    kieu: '(string[] published, string[] allowExternal, string[] upstreamPackages, string[] reqRoles, string[] reqPackages, bool[] upstreamOnline) -> string[]',
    kn: ['state simulation', 'version comparison', 'access control'],
    en: '<p>LabFlow’s <code>labflow-libs</code> feed holds private packages like <code>labflow-ui-kit</code> and connects to a public upstream source for packages like <code>leaf-utils</code>. When a pipeline or developer requests the latest version of a package, Azure Artifacts checks local published packages, previously saved upstream copies, and the live upstream — while enforcing role permissions and the <code>Allow External Versions</code> dependency-confusion safeguard. This is a simplified model (using exact <code>major.minor.patch</code> versions and ignoring metadata sync delay, while preserving lookup priority, upstream caching by role, and external-version blocking).</p><p>Entries in <code>published</code> (local feed packages) and <code>upstreamPackages</code> (public upstream packages) have the format <code>"name@major.minor.patch"</code> where <code>major</code>, <code>minor</code>, and <code>patch</code> are non-negative integers. <code>allowExternal</code> lists package names whose <code>Allow External Versions</code> switch has been turned on by a Feed Owner (off by default for all other packages).</p><p>The feed starts with no saved upstream copies and processes requests <code>0</code> to <code>m - 1</code> in order using parallel lists <code>reqRoles</code> (each one of <code>"reader"</code>, <code>"collaborator"</code>, <code>"contributor"</code>, or <code>"owner"</code>), <code>reqPackages</code> (package name), and <code>upstreamOnline</code> (<code>true</code> if the upstream is reachable during that request). For each request <em>i</em>:</p><ul><li><strong>Accessible sources</strong> for <code>pkg = reqPackages[i]</code>: (1) all versions of <code>pkg</code> in <code>published</code> (<code>local</code>); (2) all versions of <code>pkg</code> already saved into the feed from earlier requests (<code>saved</code>, available even when <code>upstreamOnline[i]</code> is <code>false</code>); and (3) all versions of <code>pkg</code> in <code>upstreamPackages</code> (<code>upstream</code>), <strong>only if</strong> <code>upstreamOnline[i]</code> is <code>true</code>, <code>reqRoles[i]</code> is not <code>"reader"</code>, and either <code>pkg</code> has no versions in <code>published</code> or <code>pkg</code> is in <code>allowExternal</code>.</li><li>Pick the <strong>highest</strong> version across all accessible sources by comparing <code>major</code>, then <code>minor</code>, then <code>patch</code> numerically (so <code>2.10.0 &gt; 2.9.0</code>).</li><li>If no accessible version exists, return <code>"not_found"</code> for that request.</li><li>Otherwise break source ties by Azure Artifacts lookup order (<code>local</code> before <code>saved</code> before <code>upstream</code>): return <code>"local:" + ver</code>, <code>"saved:" + ver</code>, or — if the winning version comes only from <code>upstream</code> — save that version into the feed’s <code>saved</code> cache for future requests and return <code>"upstream:" + ver</code>.</li></ul>',
    vi: '<p>Feed <code>labflow-libs</code> của LabFlow chứa gói nội bộ như <code>labflow-ui-kit</code> và nối với nguồn upstream công khai cho các gói như <code>leaf-utils</code>. Khi pipeline hay lập trình viên xin bản mới nhất của một gói, Azure Artifacts tra gói tự publish trong feed, bản sao đã lưu từ upstream, và nguồn upstream trực tiếp — đồng thời kiểm tra vai trò và cổng chặn dependency confusion <code>Allow External Versions</code>. Đây là mô hình rút gọn (chỉ dùng số phiên bản <code>major.minor.patch</code> và bỏ qua độ trễ đồng bộ metadata, giữ nguyên thứ tự tra cứu, điều kiện lưu bản sao theo vai trò và cơ chế chặn phiên bản công khai).</p><p>Mỗi phần tử trong <code>published</code> (gói publish thẳng vào feed) và <code>upstreamPackages</code> (gói trên upstream công khai) có dạng <code>"name@major.minor.patch"</code> với <code>major</code>, <code>minor</code>, <code>patch</code> là số nguyên không âm. <code>allowExternal</code> liệt kê tên các gói đã được Feed Owner bật <code>Allow External Versions</code> (mặc định tắt với mọi gói khác).</p><p>Feed bắt đầu khi chưa có bản sao upstream nào và xử lý lần lượt các yêu cầu từ <code>0</code> tới <code>m - 1</code> theo các mảng song song <code>reqRoles</code> (mỗi giá trị là <code>"reader"</code>, <code>"collaborator"</code>, <code>"contributor"</code> hoặc <code>"owner"</code>), <code>reqPackages</code> (tên gói) và <code>upstreamOnline</code> (<code>true</code> nếu upstream đang truy cập được ở yêu cầu đó). Với mỗi yêu cầu <em>i</em>:</p><ul><li><strong>Các nguồn truy cập được</strong> cho <code>pkg = reqPackages[i]</code>: (1) mọi phiên bản của <code>pkg</code> trong <code>published</code> (<code>local</code>); (2) mọi phiên bản của <code>pkg</code> đã được lưu từ upstream ở các yêu cầu trước (<code>saved</code>, vẫn dùng được ngay cả khi <code>upstreamOnline[i]</code> là <code>false</code>); và (3) mọi phiên bản của <code>pkg</code> trong <code>upstreamPackages</code> (<code>upstream</code>), <strong>chỉ khi</strong> <code>upstreamOnline[i]</code> là <code>true</code>, <code>reqRoles[i]</code> khác <code>"reader"</code>, và <code>pkg</code> không có bản nào trong <code>published</code> hoặc <code>pkg</code> nằm trong <code>allowExternal</code>.</li><li>Chọn phiên bản <strong>cao nhất</strong> trong các nguồn truy cập được bằng cách so số <code>major</code>, rồi <code>minor</code>, rồi <code>patch</code> (nên <code>2.10.0 &gt; 2.9.0</code>).</li><li>Nếu không có phiên bản nào truy cập được, ghi <code>"not_found"</code> cho yêu cầu đó.</li><li>Ngược lại, nếu cùng một số phiên bản cao nhất có ở nhiều nguồn thì ưu tiên theo thứ tự tra cứu của Azure Artifacts (<code>local</code> trước <code>saved</code> trước <code>upstream</code>): trả về <code>"local:" + ver</code>, <code>"saved:" + ver</code>, hoặc — nếu bản cao nhất chỉ có ở <code>upstream</code> — lưu bản đó vào bộ nhớ <code>saved</code> của feed cho các yêu cầu sau và trả về <code>"upstream:" + ver</code>.</li></ul>',
    yc: [
      ['If <code>reqRoles</code> is empty, return <code>[]</code>.', 'Nếu <code>reqRoles</code> rỗng, trả về <code>[]</code>.'],
      ['Compare version numbers numerically, not alphabetically: <code>2.10.0</code> is newer than <code>2.9.0</code>.', 'So phiên bản theo giá trị số, không so theo bảng chữ cái: <code>2.10.0</code> mới hơn <code>2.9.0</code>.'],
      ['A <code>"reader"</code> can install versions already in <code>local</code> or <code>saved</code>, but cannot pull or save new versions from <code>upstream</code>.', 'Vai trò <code>"reader"</code> cài được bản đã có trong <code>local</code> hoặc <code>saved</code>, nhưng không kéo hay lưu bản mới từ <code>upstream</code> được.'],
    ],
    goiY: [
      ['Write a helper <code>compareVersions(a, b)</code> that splits on <code>\'.\'</code> and compares <code>Number(pa[k]) - Number(pb[k])</code> for <code>k = 0, 1, 2</code>.', 'Viết hàm phụ <code>compareVersions(a, b)</code> tách theo dấu <code>\'.\'</code> rồi so <code>Number(pa[k]) - Number(pb[k])</code> với <code>k = 0, 1, 2</code>.'],
      ['Group <code>published</code> and <code>upstreamPackages</code> into maps from package name to a set of versions, keep a <code>saved</code> map of sets, and put <code>allowExternal</code> in a set.', 'Gom <code>published</code> và <code>upstreamPackages</code> thành các map từ tên gói tới tập phiên bản, giữ thêm map <code>saved</code>, và đưa <code>allowExternal</code> vào một tập hợp.'],
      ['For each request, evaluate candidates from <code>local</code>, <code>saved</code>, and (when all three upstream conditions hold) <code>upstream</code>. Only update the winning version when strictly greater, checking sources in order <code>local</code>, <code>saved</code>, <code>upstream</code> so ties automatically go to the higher-priority source.', 'Với mỗi yêu cầu, xét ứng viên từ <code>local</code>, <code>saved</code> và (khi đủ ba điều kiện) <code>upstream</code>. Chỉ cập nhật phiên bản cao nhất khi lớn hơn hẳn và duyệt nguồn theo đúng thứ tự <code>local</code>, <code>saved</code>, <code>upstream</code> để khi trùng số bản thì nguồn ưu tiên hơn tự thắng.'],
    ],
    loi: [
      ['Forgetting the <code>Allow External Versions</code> check, allowing a high-numbered public package like <code>99.0.0</code> to hijack a private package.', 'Quên kiểm tra <code>Allow External Versions</code>, để một gói công khai mang số cao như <code>99.0.0</code> cướp quyền gói nội bộ.'],
      ['Letting a <code>"reader"</code> pull directly from <code>upstream</code> instead of requiring <code>"collaborator"</code>, <code>"contributor"</code>, or <code>"owner"</code>.', 'Cho <code>"reader"</code> kéo trực tiếp từ <code>upstream</code> thay vì yêu cầu <code>"collaborator"</code>, <code>"contributor"</code> hoặc <code>"owner"</code>.'],
      ['Comparing version strings with <code>&gt;</code> (where <code>"2.9.0" &gt; "2.10.0"</code>), or forgetting to save upstream pulls so later offline requests fail.', 'So chuỗi phiên bản bằng dấu <code>&gt;</code> (làm <code>"2.9.0" &gt; "2.10.0"</code>), hoặc quên lưu bản đã kéo từ upstream khiến yêu cầu lúc nguồn sập bị lỗi.'],
    ],
    gt: [
      'When builds fail during a public registry outage or a security team audits dependency confusion risks, tracing local, saved, and upstream resolution by role tells you immediately whether a package is safely cached or exposed.',
      'Khi build lỗi lúc registry công khai gặp sự cố hoặc đội bảo mật rà nguy cơ dependency confusion, lần theo thứ tự tra cứu local, bản đã lưu và upstream theo vai trò giúp bạn biết ngay gói đã có bản sao an toàn hay đang bị hở.',
    ],
    tns: [
      tn('upstream source', 'nguồn thượng nguồn'),
      tn('Allow External Versions', 'cho phép phiên bản bên ngoài'),
      tn('dependency confusion', 'nhầm nguồn phụ thuộc'),
    ],
    dau: '/** Resolves each sequential package request to "local:v", "saved:v", "upstream:v", or "not_found" */\nfunction resolveFeedRequests(published, allowExternal, upstreamPackages, reqRoles, reqPackages, upstreamOnline) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function resolveFeedRequests(published, allowExternal, upstreamPackages, reqRoles, reqPackages, upstreamOnline) {\n  const toMap = (list) => {\n    const map = new Map();\n    for (const item of list) {\n      const at = item.lastIndexOf(\'@\');\n      const pkg = item.slice(0, at);\n      const ver = item.slice(at + 1);\n      if (!map.has(pkg)) map.set(pkg, new Set());\n      map.get(pkg).add(ver);\n    }\n    return map;\n  };\n  const cmpVer = (a, b) => {\n    const pa = a.split(\'.\');\n    const pb = b.split(\'.\');\n    for (let k = 0; k < 3; k++) {\n      const diff = Number(pa[k]) - Number(pb[k]);\n      if (diff !== 0) return diff;\n    }\n    return 0;\n  };\n  const localMap = toMap(published);\n  const upMap = toMap(upstreamPackages);\n  const extSet = new Set(allowExternal);\n  const savedMap = new Map();\n  const out = [];\n  for (let i = 0; i < reqRoles.length; i++) {\n    const role = reqRoles[i];\n    const pkg = reqPackages[i];\n    const online = upstreamOnline[i];\n    const localVers = localMap.get(pkg);\n    const savedVers = savedMap.get(pkg);\n    const canUseUp = online && role !== \'reader\' && (!localVers || extSet.has(pkg));\n    const upVers = canUseUp ? upMap.get(pkg) : null;\n    let bestVer = null;\n    let bestSrc = null;\n    const consider = (vers, src) => {\n      if (!vers) return;\n      for (const v of vers) {\n        if (bestVer === null || cmpVer(v, bestVer) > 0) {\n          bestVer = v;\n          bestSrc = src;\n        }\n      }\n    };\n    consider(localVers, \'local\');\n    consider(savedVers, \'saved\');\n    consider(upVers, \'upstream\');\n    if (bestVer === null) {\n      out.push(\'not_found\');\n    } else {\n      if (bestSrc === \'upstream\') {\n        if (!savedMap.has(pkg)) savedMap.set(pkg, new Set());\n        savedMap.get(pkg).add(bestVer);\n      }\n      out.push(bestSrc + \':\' + bestVer);\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['labflow-ui-kit@1.0.0', 'labflow-ui-kit@1.2.0'],
          [],
          ['leaf-utils@2.0.0', 'leaf-utils@2.1.0', 'labflow-ui-kit@99.0.0'],
          ['collaborator', 'reader', 'collaborator', 'collaborator'],
          ['leaf-utils', 'leaf-utils', 'unknown-pkg', 'labflow-ui-kit'],
          [true, false, false, true],
        ],
      },
      {
        args: [
          ['labflow-ui-kit@1.2.0'],
          ['labflow-ui-kit'],
          ['labflow-ui-kit@99.0.0'],
          ['collaborator', 'reader'],
          ['labflow-ui-kit', 'labflow-ui-kit'],
          [true, false],
        ],
      },
      {
        args: [
          [],
          [],
          ['leaf-utils@1.4.0'],
          ['reader', 'contributor', 'reader'],
          ['leaf-utils', 'leaf-utils', 'leaf-utils'],
          [true, true, true],
        ],
      },
      {
        args: [['labflow-ui-kit@1.0.0'], [], ['leaf-utils@1.0.0'], [], [], []],
        an: true,
      },
      {
        args: [
          [],
          [],
          ['core-date@2.9.0', 'core-date@2.10.0', 'core-date@1.12.5', 'core-date@2.10.10', 'core-date@2.10.2'],
          ['owner', 'reader'],
          ['core-date', 'core-date'],
          [true, false],
        ],
        an: true,
      },
      {
        args: [
          ['labflow-auth@2.0.0'],
          ['labflow-auth'],
          ['labflow-auth@2.0.0', 'leaf-utils@3.1.0'],
          ['collaborator', 'collaborator', 'collaborator'],
          ['labflow-auth', 'leaf-utils', 'leaf-utils'],
          [true, true, true],
        ],
        an: true,
      },
      {
        args: [
          ['labflow-ui-kit@1.2.0'],
          ['labflow-ui-kit'],
          ['labflow-ui-kit@99.0.0'],
          ['reader', 'owner', 'reader'],
          ['labflow-ui-kit', 'labflow-ui-kit', 'labflow-ui-kit'],
          [true, true, false],
        ],
        an: true,
      },
      {
        args: [
          ['labflow-ui-kit@3.0.0'],
          ['labflow-ui-kit'],
          ['labflow-ui-kit@2.5.0'],
          ['collaborator', 'reader'],
          ['labflow-ui-kit', 'labflow-ui-kit'],
          [true, false],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores Allow External Versions safeguard for private packages', 'Bỏ qua cổng chặn Allow External Versions cho gói nội bộ'],
        ma: 'function resolveFeedRequests(published, allowExternal, upstreamPackages, reqRoles, reqPackages, upstreamOnline) {\n  const toMap = (list) => { const m = new Map(); for (const s of list) { const i = s.lastIndexOf(\'@\'); const p = s.slice(0, i), v = s.slice(i + 1); if (!m.has(p)) m.set(p, new Set()); m.get(p).add(v); } return m; };\n  const cmp = (a, b) => { const x = a.split(\'.\'), y = b.split(\'.\'); for (let k = 0; k < 3; k++) if (Number(x[k]) !== Number(y[k])) return Number(x[k]) - Number(y[k]); return 0; };\n  const loc = toMap(published), up = toMap(upstreamPackages), sav = new Map(), out = [];\n  for (let i = 0; i < reqRoles.length; i++) {\n    const p = reqPackages[i]; let bv = null, bs = null;\n    const c = (vs, s) => { if (!vs) return; for (const v of vs) if (bv === null || cmp(v, bv) > 0) { bv = v; bs = s; } };\n    c(loc.get(p), \'local\'); c(sav.get(p), \'saved\');\n    if (upstreamOnline[i] && reqRoles[i] !== \'reader\') c(up.get(p), \'upstream\');\n    if (bv === null) out.push(\'not_found\'); else { if (bs === \'upstream\') { if (!sav.has(p)) sav.set(p, new Set()); sav.get(p).add(bv); } out.push(bs + \':\' + bv); }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Allows reader role to pull directly from upstream', 'Cho phép vai trò reader kéo trực tiếp từ upstream'],
        ma: 'function resolveFeedRequests(published, allowExternal, upstreamPackages, reqRoles, reqPackages, upstreamOnline) {\n  const toMap = (list) => { const m = new Map(); for (const s of list) { const i = s.lastIndexOf(\'@\'); const p = s.slice(0, i), v = s.slice(i + 1); if (!m.has(p)) m.set(p, new Set()); m.get(p).add(v); } return m; };\n  const cmp = (a, b) => { const x = a.split(\'.\'), y = b.split(\'.\'); for (let k = 0; k < 3; k++) if (Number(x[k]) !== Number(y[k])) return Number(x[k]) - Number(y[k]); return 0; };\n  const loc = toMap(published), up = toMap(upstreamPackages), ext = new Set(allowExternal), sav = new Map(), out = [];\n  for (let i = 0; i < reqRoles.length; i++) {\n    const p = reqPackages[i]; let bv = null, bs = null;\n    const c = (vs, s) => { if (!vs) return; for (const v of vs) if (bv === null || cmp(v, bv) > 0) { bv = v; bs = s; } };\n    c(loc.get(p), \'local\'); c(sav.get(p), \'saved\');\n    if (upstreamOnline[i] && (!loc.has(p) || ext.has(p))) c(up.get(p), \'upstream\');\n    if (bv === null) out.push(\'not_found\'); else { if (bs === \'upstream\') { if (!sav.has(p)) sav.set(p, new Set()); sav.get(p).add(bv); } out.push(bs + \':\' + bv); }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Compares version strings alphabetically instead of numerically', 'So chuỗi phiên bản theo bảng chữ cái thay vì theo số'],
        ma: 'function resolveFeedRequests(published, allowExternal, upstreamPackages, reqRoles, reqPackages, upstreamOnline) {\n  const toMap = (list) => { const m = new Map(); for (const s of list) { const i = s.lastIndexOf(\'@\'); const p = s.slice(0, i), v = s.slice(i + 1); if (!m.has(p)) m.set(p, new Set()); m.get(p).add(v); } return m; };\n  const loc = toMap(published), up = toMap(upstreamPackages), ext = new Set(allowExternal), sav = new Map(), out = [];\n  for (let i = 0; i < reqRoles.length; i++) {\n    const p = reqPackages[i]; let bv = null, bs = null;\n    const c = (vs, s) => { if (!vs) return; for (const v of vs) if (bv === null || v > bv) { bv = v; bs = s; } };\n    c(loc.get(p), \'local\'); c(sav.get(p), \'saved\');\n    if (upstreamOnline[i] && reqRoles[i] !== \'reader\' && (!loc.has(p) || ext.has(p))) c(up.get(p), \'upstream\');\n    if (bv === null) out.push(\'not_found\'); else { if (bs === \'upstream\') { if (!sav.has(p)) sav.set(p, new Set()); sav.get(p).add(bv); } out.push(bs + \':\' + bv); }\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Does not cache upstream downloads into saved copies', 'Không lưu bản sao gói kéo từ upstream vào bộ nhớ feed'],
        ma: 'function resolveFeedRequests(published, allowExternal, upstreamPackages, reqRoles, reqPackages, upstreamOnline) {\n  const toMap = (list) => { const m = new Map(); for (const s of list) { const i = s.lastIndexOf(\'@\'); const p = s.slice(0, i), v = s.slice(i + 1); if (!m.has(p)) m.set(p, new Set()); m.get(p).add(v); } return m; };\n  const cmp = (a, b) => { const x = a.split(\'.\'), y = b.split(\'.\'); for (let k = 0; k < 3; k++) if (Number(x[k]) !== Number(y[k])) return Number(x[k]) - Number(y[k]); return 0; };\n  const loc = toMap(published), up = toMap(upstreamPackages), ext = new Set(allowExternal), out = [];\n  for (let i = 0; i < reqRoles.length; i++) {\n    const p = reqPackages[i]; let bv = null, bs = null;\n    const c = (vs, s) => { if (!vs) return; for (const v of vs) if (bv === null || cmp(v, bv) > 0) { bv = v; bs = s; } };\n    c(loc.get(p), \'local\');\n    if (upstreamOnline[i] && reqRoles[i] !== \'reader\' && (!loc.has(p) || ext.has(p))) c(up.get(p), \'upstream\');\n    out.push(bv === null ? \'not_found\' : bs + \':\' + bv);\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
