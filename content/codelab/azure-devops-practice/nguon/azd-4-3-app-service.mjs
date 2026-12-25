/** Azure DevOps 4.3 — App Service: theo dõi Health check từng phút và tính app settings sau khi swap slot. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-4-3-app-service', '4.3 App Service: plans, settings, and slots', [
  bai({
    ten: 'Track an App Service instance through health check pings',
    kho: 'EASY',
    phut: 11,
    ham: 'healthCheckTimeline',
    kieu: '(int[] statuses, int instanceCount, int maxPingFailures, int replaceAfter) -> string[]',
    kn: ['state tracking', 'simulation'],
    en: '<p>Azure App Service pings LabFlow\'s <code>/health</code> endpoint on each instance once per minute. Given <code>statuses</code> (the HTTP status code returned by one tracked instance at each minute), <code>instanceCount</code> (total instances in the dedicated App Service plan), <code>maxPingFailures</code> (consecutive failed pings before removal, like <code>WEBSITE_HEALTHCHECK_MAXPINGFAILURES</code>), and <code>replaceAfter</code> (consecutive failed pings before replacing the instance, 60 minutes in Azure), return the instance\'s state after each minute: <code>"in"</code>, <code>"out"</code>, or <code>"replaced"</code>.</p><ul><li>A status code in <code>200..299</code> (inclusive) is <strong>healthy</strong>. Any other code — including redirects such as <code>302</code> — is <strong>unhealthy</strong>.</li><li>Maintain a streak of consecutive unhealthy pings starting at <code>0</code>. A healthy ping resets the streak to <code>0</code> and puts the instance <code>"in"</code> the load balancer.</li><li>An unhealthy ping increments the streak by <code>1</code>: if the streak reaches <code>replaceAfter</code>, the instance is <code>"replaced"</code> with a fresh instance (resetting the streak to <code>0</code>), even when <code>instanceCount &lt; 2</code>. Otherwise, if <code>instanceCount &gt;= 2</code> and the streak is at least <code>maxPingFailures</code>, the instance is <code>"out"</code> of the load balancer. Otherwise (including whenever <code>instanceCount &lt; 2</code> and the streak has not reached <code>replaceAfter</code>), the instance stays <code>"in"</code> because App Service never removes the sole instance from the load balancer.</li></ul><p>This is a simplified single-instance model of Azure App Service Health check on a dedicated plan (omitting Free/Shared plans where instances are not replaced, hourly/daily replacement caps, and <code>WEBSITE_HEALTHCHECK_MAXUNHEALTHYWORKERPERCENT</code>) that preserves Azure\'s status-code range, single-instance load-balancer guard, removal threshold, and replacement cycle.</p>',
    vi: '<p>Azure App Service gọi đường dẫn <code>/health</code> của LabFlow trên từng instance mỗi phút một lần. Cho mảng <code>statuses</code> (mã HTTP mà một instance trả về ở từng phút), <code>instanceCount</code> (tổng số instance trong App Service plan bậc dedicated), <code>maxPingFailures</code> (số lần hỏng liên tiếp trước khi bị loại khỏi load balancer, tương ứng <code>WEBSITE_HEALTHCHECK_MAXPINGFAILURES</code>), và <code>replaceAfter</code> (số lần hỏng liên tiếp trước khi bị thay mới, là 60 phút trên Azure), hãy trả về trạng thái của instance sau mỗi phút: <code>"in"</code>, <code>"out"</code>, hoặc <code>"replaced"</code>.</p><ul><li>Mã trạng thái trong đoạn <code>200..299</code> (tính cả hai đầu) là <strong>khoẻ</strong>. Mọi mã khác — kể cả chuyển hướng như <code>302</code> — đều là <strong>hỏng</strong>.</li><li>Đếm chuỗi lần hỏng liên tiếp bắt đầu từ <code>0</code>. Gặp mã khoẻ thì đặt chuỗi về <code>0</code> và trạng thái là <code>"in"</code> (trong load balancer).</li><li>Gặp mã hỏng thì tăng chuỗi thêm <code>1</code>: nếu chuỗi chạm <code>replaceAfter</code> thì instance bị <code>"replaced"</code> bằng máy mới (đặt lại chuỗi về <code>0</code>), kể cả khi <code>instanceCount &lt; 2</code>. Ngược lại, nếu <code>instanceCount &gt;= 2</code> và chuỗi đạt ít nhất <code>maxPingFailures</code> thì instance ở trạng thái <code>"out"</code> (bị loại khỏi load balancer). Còn lại (kể cả khi <code>instanceCount &lt; 2</code> và chuỗi chưa chạm <code>replaceAfter</code>), instance vẫn là <code>"in"</code> vì App Service không bao giờ loại instance duy nhất khỏi load balancer.</li></ul><p>Đây là mô hình rút gọn cho một instance của Azure App Service Health check trên plan bậc dedicated (bỏ qua gói Free/Shared vốn không thay instance, giới hạn số lần thay theo giờ/ngày và <code>WEBSITE_HEALTHCHECK_MAXUNHEALTHYWORKERPERCENT</code>), nhưng giữ đúng khoảng mã HTTP hợp lệ, quy tắc không loại instance duy nhất khỏi load balancer, ngưỡng loại và chu kỳ thay mới của Azure.</p>',
    yc: [
      ['If <code>statuses</code> is empty, return <code>[]</code>.', 'Nếu <code>statuses</code> rỗng, trả về <code>[]</code>.'],
      ['Valid bounds are guaranteed: <code>instanceCount &gt;= 1</code>, <code>2 &lt;= maxPingFailures &lt; replaceAfter</code>, and every status code is a positive integer.', 'Đầu vào luôn thoả: <code>instanceCount &gt;= 1</code>, <code>2 &lt;= maxPingFailures &lt; replaceAfter</code> và mọi mã trạng thái đều là số nguyên dương.'],
      ['After an instance is <code>"replaced"</code> on minute <em>t</em>, the new instance starts minute <em>t + 1</em> with a failure streak of <code>0</code>.', 'Sau khi instance bị <code>"replaced"</code> ở phút <em>t</em>, instance mới bắt đầu phút <em>t + 1</em> với chuỗi hỏng bằng <code>0</code>.'],
    ],
    goiY: [
      ['Track <code>failStreak</code> the same way regardless of <code>instanceCount</code>; only the <code>"out"</code> branch requires <code>instanceCount &gt;= 2</code>, while <code>"replaced"</code> still triggers at <code>replaceAfter</code> even for a single instance.', 'Đếm <code>failStreak</code> giống nhau bất kể <code>instanceCount</code>; chỉ nhánh <code>"out"</code> mới cần <code>instanceCount &gt;= 2</code>, còn <code>"replaced"</code> vẫn xảy ra khi chạm <code>replaceAfter</code> ngay cả với một instance.'],
      ['Check health with <code>code &gt;= 200 &amp;&amp; code &lt;= 299</code>, not <code>code &lt; 400</code>, because App Service does not follow 3xx redirects.', 'Kiểm sức khoẻ bằng <code>code &gt;= 200 &amp;&amp; code &lt;= 299</code> chứ không phải <code>code &lt; 400</code>, vì App Service không theo chuyển hướng 3xx.'],
      ['Check <code>failStreak &gt;= replaceAfter</code> before <code>instanceCount &gt;= 2 &amp;&amp; failStreak &gt;= maxPingFailures</code>, and reset <code>failStreak = 0</code> when replaced.', 'Kiểm <code>failStreak &gt;= replaceAfter</code> trước <code>instanceCount &gt;= 2 &amp;&amp; failStreak &gt;= maxPingFailures</code>, và đặt lại <code>failStreak = 0</code> ngay khi bị thay.'],
    ],
    loi: [
      ['Treating <code>302</code> or <code>301</code> redirects as healthy: on App Service, a login redirect on <code>/health</code> counts as unhealthy and evicts the worker.', 'Coi mã chuyển hướng <code>302</code> hay <code>301</code> là khoẻ: trên App Service, <code>/health</code> chuyển hướng sang trang đăng nhập sẽ bị tính là hỏng và loại máy.'],
      ['Mishandling <code>instanceCount &lt; 2</code>: either removing the sole instance from the load balancer (<code>"out"</code>) or skipping the <code>"replaced"</code> check altogether when it stays unhealthy for <code>replaceAfter</code> pings.', 'Xử lý sai <code>instanceCount &lt; 2</code>: hoặc loại luôn instance duy nhất khỏi load balancer (<code>"out"</code>), hoặc bỏ luôn bước <code>"replaced"</code> khi nó hỏng liên tục đủ <code>replaceAfter</code> lần.'],
      ['Forgetting to reset the failure streak to <code>0</code> after <code>"replaced"</code>, which causes every later failed ping to replace the instance immediately.', 'Quên đặt lại chuỗi hỏng về <code>0</code> sau khi <code>"replaced"</code>, khiến mọi lần hỏng sau đó đều lập tức báo thay máy.'],
    ],
    gt: [
      'When an App Service worker drops out of rotation or recycles during an outage, reading the health ping log lets you tell whether /health is redirecting to auth, the plan has only one instance, or the worker hit the 60-minute replacement mark.',
      'Khi một worker trên App Service bị loại khỏi load balancer hoặc tự thay mới giữa sự cố, đọc chuỗi ping sức khoẻ giúp bạn biết ngay /health có đang redirect 302, plan mới chỉ có 1 instance hay máy đã chạm mốc thay sau 60 phút.',
    ],
    tns: [
      tn('health check', 'kiểm tra sức khoẻ'),
      tn('App Service plan', 'gói máy chủ App Service'),
    ],
    dau: '/** Returns "in", "out", or "replaced" for each minute in statuses */\nfunction healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  const result = [];\n  let failStreak = 0;\n  for (let i = 0; i < statuses.length; i++) {\n    const code = statuses[i];\n    if (code >= 200 && code <= 299) {\n      failStreak = 0;\n      result.push(\'in\');\n    } else {\n      failStreak++;\n      if (failStreak >= replaceAfter) {\n        failStreak = 0;\n        result.push(\'replaced\');\n      } else if (instanceCount >= 2 && failStreak >= maxPingFailures) {\n        result.push(\'out\');\n      } else {\n        result.push(\'in\');\n      }\n    }\n  }\n  return result;\n}\n',
    cases: [
      { args: [[200, 500, 500, 500, 500, 200], 2, 2, 4] },
      { args: [[200, 302, 302, 204, 503], 2, 2, 5] },
      { args: [[500, 500, 500, 500, 500], 1, 2, 4] },
      { args: [[], 2, 2, 5], an: true },
      { args: [[199, 200, 299, 300, 500, 500, 500, 500, 500], 3, 2, 4], an: true },
      { args: [[500, 500, 200, 500, 500, 500, 500, 500, 500], 2, 2, 4], an: true },
      { args: [[200, 500, 500, 500, 500, 500, 500], 2, 3, 6], an: true },
      { args: [[500, 500, 200, 500, 500, 500, 500, 500], 1, 2, 4], an: true },
    ],
    saiMau: [
      {
        ten: ['Treats 3xx redirects as healthy (code < 400)', 'Coi mã chuyển hướng 3xx là khoẻ (code < 400)'],
        ma: 'function healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  const result = [];\n  let failStreak = 0;\n  for (const code of statuses) {\n    if (code >= 200 && code < 400) { failStreak = 0; result.push(\'in\'); }\n    else {\n      failStreak++;\n      if (failStreak >= replaceAfter) { failStreak = 0; result.push(\'replaced\'); }\n      else if (instanceCount >= 2 && failStreak >= maxPingFailures) result.push(\'out\');\n      else result.push(\'in\');\n    }\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Ignores the single-instance guard (removes when instanceCount is 1)', 'Bỏ qua luật một instance (vẫn loại khi instanceCount là 1)'],
        ma: 'function healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  const result = [];\n  let failStreak = 0;\n  for (const code of statuses) {\n    if (code >= 200 && code <= 299) { failStreak = 0; result.push(\'in\'); }\n    else {\n      failStreak++;\n      if (failStreak >= replaceAfter) { failStreak = 0; result.push(\'replaced\'); }\n      else if (failStreak >= maxPingFailures) result.push(\'out\');\n      else result.push(\'in\');\n    }\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Never replaces the sole instance when instanceCount < 2', 'Không bao giờ thay instance duy nhất khi instanceCount < 2'],
        ma: 'function healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  const result = [];\n  let failStreak = 0;\n  for (const code of statuses) {\n    if (instanceCount < 2) { result.push(\'in\'); continue; }\n    if (code >= 200 && code <= 299) { failStreak = 0; result.push(\'in\'); }\n    else {\n      failStreak++;\n      if (failStreak >= replaceAfter) { failStreak = 0; result.push(\'replaced\'); }\n      else if (failStreak >= maxPingFailures) result.push(\'out\');\n      else result.push(\'in\');\n    }\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Does not reset failStreak to 0 after replacing the instance', 'Không đặt lại chuỗi hỏng về 0 sau khi thay instance mới'],
        ma: 'function healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  const result = [];\n  let failStreak = 0;\n  for (const code of statuses) {\n    if (code >= 200 && code <= 299) { failStreak = 0; result.push(\'in\'); }\n    else {\n      failStreak++;\n      if (failStreak >= replaceAfter) result.push(\'replaced\');\n      else if (instanceCount >= 2 && failStreak >= maxPingFailures) result.push(\'out\');\n      else result.push(\'in\');\n    }\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Uses > instead of >= on maxPingFailures (off by one minute)', 'Dùng > thay vì >= cho maxPingFailures (trễ một phút)'],
        ma: 'function healthCheckTimeline(statuses, instanceCount, maxPingFailures, replaceAfter) {\n  const result = [];\n  let failStreak = 0;\n  for (const code of statuses) {\n    if (code >= 200 && code <= 299) { failStreak = 0; result.push(\'in\'); }\n    else {\n      failStreak++;\n      if (failStreak >= replaceAfter) { failStreak = 0; result.push(\'replaced\'); }\n      else if (instanceCount >= 2 && failStreak > maxPingFailures) result.push(\'out\');\n      else result.push(\'in\');\n    }\n  }\n  return result;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which app settings end up on production after a slot swap?',
    kho: 'MEDIUM',
    phut: 14,
    ham: 'settingsAfterSwap',
    kieu: '(string[][] prodSettings, string[][] stagingSettings, string[] stickyKeys, int warmupStatus, int[] allowedStatuses) -> string[][]',
    kn: ['sets', 'configuration', 'sorting'],
    en: '<p>You are about to swap LabFlow\'s <code>staging</code> deployment slot into <code>production</code> on Azure App Service. Both <code>prodSettings</code> and <code>stagingSettings</code> are lists of <code>[key, value]</code> app settings currently configured on each slot, and <code>stickyKeys</code> lists the keys marked as <strong>Deployment slot settings</strong> (sticky).</p><p>Before switching traffic, App Service warms up the staging instance with production\'s sticky settings and gets HTTP status <code>warmupStatus</code>. The list <code>allowedStatuses</code> models <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code>:</p><ul><li>If <code>allowedStatuses</code> is <strong>empty</strong>, Azure\'s default applies and <em>any</em> HTTP status code passes warm-up.</li><li>If <code>allowedStatuses</code> is non-empty and does <strong>not</strong> contain <code>warmupStatus</code>, warm-up fails: the swap is <strong>aborted</strong> and production keeps all of its original <code>prodSettings</code> unchanged.</li><li>If warm-up passes, the swap completes: every <strong>sticky</strong> setting stays on its own slot (so production keeps only its own sticky settings, and staging-only sticky settings stay on staging), while every <strong>non-sticky</strong> setting moves with the app content (so production receives staging\'s non-sticky settings, and production\'s old non-sticky settings move to staging).</li></ul><p>Return the resulting <code>[key, value]</code> list active on <code>production</code>, sorted by <code>key</code> in ascending ASCII lexicographical order. This is a simplified model of App Service slot swap (omitting multi-instance warm-up retries, local cache, and non-app-setting properties like custom domains or managed identities) that follows Azure\'s real sticky-setting and warm-up rules.</p>',
    vi: '<p>Bạn chuẩn bị hoán đổi (swap) slot <code>staging</code> của LabFlow lên <code>production</code> trên Azure App Service. Hai mảng <code>prodSettings</code> và <code>stagingSettings</code> chứa các cặp cài đặt <code>[key, value]</code> hiện có trên từng slot, còn <code>stickyKeys</code> liệt kê các khoá được đánh dấu <strong>Deployment slot setting</strong> (dính slot).</p><p>Trước khi đổi định tuyến, App Service khởi động ấm (warm-up) slot staging với các cài đặt dính slot của production và nhận mã HTTP <code>warmupStatus</code>. Mảng <code>allowedStatuses</code> mô phỏng biến <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code>:</p><ul><li>Nếu <code>allowedStatuses</code> <strong>rỗng</strong>, quy tắc mặc định của Azure áp dụng: <em>mọi</em> mã HTTP đều qua warm-up.</li><li>Nếu <code>allowedStatuses</code> khác rỗng và <strong>không</strong> chứa <code>warmupStatus</code>, warm-up hỏng: swap bị <strong>dừng</strong> và production giữ nguyên toàn bộ <code>prodSettings</code> ban đầu.</li><li>Nếu warm-up đạt, swap hoàn tất: mọi cài đặt <strong>dính slot</strong> ở lại slot của mình (production chỉ giữ các cài đặt dính slot của chính nó; cài đặt dính slot chỉ có ở staging thì ở lại staging), còn mọi cài đặt <strong>không dính slot</strong> đi theo mã nguồn (production nhận các cài đặt không dính slot của staging, còn cài đặt không dính slot cũ của production chuyển sang staging).</li></ul><p>Trả về danh sách cặp <code>[key, value]</code> đang có hiệu lực trên <code>production</code> sau thao tác, sắp theo <code>key</code> tăng dần theo thứ tự từ điển ASCII. Đây là mô hình rút gọn của App Service slot swap (bỏ qua việc thử lại trên nhiều instance, local cache và các thuộc tính ngoài app settings như custom domain hay managed identity) nhưng tuân đúng luật cài đặt dính slot và warm-up của Azure.</p>',
    yc: [
      ['Keys are non-empty uppercase ASCII strings (letters, digits, underscores). Keys are unique within <code>prodSettings</code> and unique within <code>stagingSettings</code>.', 'Mọi khoá là chuỗi ASCII chữ in hoa khác rỗng (chữ cái, chữ số, gạch dưới). Các khoá không trùng nhau trong <code>prodSettings</code> và không trùng nhau trong <code>stagingSettings</code>.'],
      ['<code>stickyKeys</code> may be empty, may contain duplicates, or may name keys not present on either slot.', '<code>stickyKeys</code> có thể rỗng, có thể chứa khoá lặp lại, hoặc nêu tên khoá không có ở cả hai slot.'],
      ['Do not modify the input arrays. If the resulting production slot has no settings, return <code>[]</code>.', 'Không sửa các mảng đầu vào. Nếu slot production sau cùng không có cài đặt nào, trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Check warm-up first: <code>const warmOk = allowedStatuses.length === 0 || allowedStatuses.includes(warmupStatus)</code>. When <code>!warmOk</code>, return a sorted copy of <code>prodSettings</code>.', 'Kiểm warm-up trước: <code>const warmOk = allowedStatuses.length === 0 || allowedStatuses.includes(warmupStatus)</code>. Khi <code>!warmOk</code>, trả về bản sao đã sắp xếp của <code>prodSettings</code>.'],
      ['Put <code>stickyKeys</code> into a <code>Set</code>. On a successful swap, keep entries from <code>prodSettings</code> whose key is in the set, plus entries from <code>stagingSettings</code> whose key is <em>not</em> in the set.', 'Đưa <code>stickyKeys</code> vào một <code>Set</code>. Khi swap thành công, giữ các mục từ <code>prodSettings</code> có khoá nằm trong tập, cộng thêm các mục từ <code>stagingSettings</code> có khoá <em>không</em> nằm trong tập.'],
      ['Sort the final pairs by key using standard code-point comparison: <code>a[0] &lt; b[0] ? -1 : a[0] &gt; b[0] ? 1 : 0</code>.', 'Sắp các cặp cuối cùng theo khoá bằng so sánh mã ký tự chuẩn: <code>a[0] &lt; b[0] ? -1 : a[0] &gt; b[0] ? 1 : 0</code>.'],
    ],
    loi: [
      ['Merging staging\'s non-sticky settings on top of all of <code>prodSettings</code>: production\'s old non-sticky settings actually move away to staging and must not stay on production.', 'Gộp đè cài đặt không dính slot của staging lên toàn bộ <code>prodSettings</code>: cài đặt không dính slot cũ của production phải chuyển sang staging chứ không ở lại production.'],
      ['Treating an empty <code>allowedStatuses</code> list as "abort every swap": on Azure App Service, leaving <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code> unset means every HTTP status is accepted.', 'Coi danh sách <code>allowedStatuses</code> rỗng là "huỷ mọi swap": trên Azure App Service, bỏ trống <code>WEBSITE_SWAP_WARMUP_PING_STATUSES</code> nghĩa là mọi mã HTTP đều được chấp nhận.'],
      ['Copying a sticky setting that exists only on staging into production.', 'Chép một cài đặt dính slot chỉ tồn tại ở staging sang production.'],
    ],
    gt: [
      'Before running your first slot swap on a client\'s App Service, diffing sticky and non-sticky settings prevents staging database URLs from leaking into production and catches missing warm-up status checks.',
      'Trước lần swap slot đầu tiên trên App Service của khách, đối chiếu nhóm cài đặt dính slot và không dính slot giúp chặn URL cơ sở dữ liệu staging lọt lên production và phát hiện thiếu cấu hình mã warm-up.',
    ],
    tns: [
      tn('deployment slot', 'slot triển khai'),
      tn('sticky setting', 'cài đặt dính slot'),
      tn('warm-up', 'khởi động ấm'),
    ],
    dau: '/** Returns sorted [key, value] pairs active on production after attempting the swap */\nfunction settingsAfterSwap(prodSettings, stagingSettings, stickyKeys, warmupStatus, allowedStatuses) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function settingsAfterSwap(prodSettings, stagingSettings, stickyKeys, warmupStatus, allowedStatuses) {\n  const cmp = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);\n  const warmOk = allowedStatuses.length === 0 || allowedStatuses.includes(warmupStatus);\n  if (!warmOk) {\n    return prodSettings.map((pair) => [pair[0], pair[1]]).sort(cmp);\n  }\n  const sticky = new Set(stickyKeys);\n  const result = [];\n  for (let i = 0; i < prodSettings.length; i++) {\n    if (sticky.has(prodSettings[i][0])) {\n      result.push([prodSettings[i][0], prodSettings[i][1]]);\n    }\n  }\n  for (let i = 0; i < stagingSettings.length; i++) {\n    if (!sticky.has(stagingSettings[i][0])) {\n      result.push([stagingSettings[i][0], stagingSettings[i][1]]);\n    }\n  }\n  result.sort(cmp);\n  return result;\n}\n',
    cases: [
      {
        args: [
          [['APP_ENV', 'production'], ['DB_HOST', 'prod-db.labflow.internal'], ['FLAG_NEW_UI', 'off'], ['APP_VERSION', '1']],
          [['APP_ENV', 'staging'], ['DB_HOST', 'staging-db.labflow.internal'], ['FLAG_NEW_UI', 'on'], ['APP_VERSION', '2']],
          ['APP_ENV', 'DB_HOST'],
          200,
          [200, 202],
        ],
      },
      {
        args: [
          [['APP_ENV', 'production'], ['APP_VERSION', '1']],
          [['APP_ENV', 'staging'], ['APP_VERSION', '3']],
          ['APP_ENV'],
          500,
          [200, 202],
        ],
      },
      {
        args: [
          [['APP_ENV', 'production'], ['OLD_FLAG', 'true']],
          [['APP_ENV', 'staging'], ['STAGING_BANNER', 'on'], ['NEW_CACHE_TTL', '60']],
          ['APP_ENV', 'STAGING_BANNER'],
          202,
          [200, 202],
        ],
      },
      {
        args: [
          [['DB_HOST', 'prod-db'], ['APP_VERSION', '1']],
          [['DB_HOST', 'staging-db'], ['APP_VERSION', '2']],
          ['DB_HOST'],
          500,
          [],
        ],
        an: true,
      },
      {
        args: [
          [['APP_ENV', 'production'], ['DB_HOST', 'prod-db']],
          [['APP_ENV', 'staging'], ['DB_HOST', 'staging-db']],
          [],
          200,
          [200],
        ],
        an: true,
      },
      {
        args: [
          [['OLD_NON_STICKY', '1']],
          [['STAGING_ONLY_STICKY', 'yes']],
          ['STAGING_ONLY_STICKY', 'STAGING_ONLY_STICKY', 'MISSING_KEY'],
          200,
          [200],
        ],
        an: true,
      },
      {
        args: [
          [],
          [],
          ['APP_ENV'],
          503,
          [200],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Merges staging non-sticky settings onto all prodSettings without removing prod non-sticky keys', 'Gộp đè cài đặt không dính của staging lên prodSettings mà không bỏ khoá không dính cũ của prod'],
        ma: 'function settingsAfterSwap(prodSettings, stagingSettings, stickyKeys, warmupStatus, allowedStatuses) {\n  const cmp = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);\n  if (allowedStatuses.length > 0 && !allowedStatuses.includes(warmupStatus)) {\n    return prodSettings.map((p) => [p[0], p[1]]).sort(cmp);\n  }\n  const sticky = new Set(stickyKeys);\n  const map = new Map(prodSettings);\n  for (const [k, v] of stagingSettings) {\n    if (!sticky.has(k)) map.set(k, v);\n  }\n  return [...map.entries()].sort(cmp);\n}\n',
      },
      {
        ten: ['Treats empty allowedStatuses as failing warm-up instead of accepting any status', 'Coi allowedStatuses rỗng là warm-up thất bại thay vì chấp nhận mọi mã'],
        ma: 'function settingsAfterSwap(prodSettings, stagingSettings, stickyKeys, warmupStatus, allowedStatuses) {\n  const cmp = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);\n  if (!allowedStatuses.includes(warmupStatus)) {\n    return prodSettings.map((p) => [p[0], p[1]]).sort(cmp);\n  }\n  const sticky = new Set(stickyKeys);\n  const result = [];\n  for (const [k, v] of prodSettings) if (sticky.has(k)) result.push([k, v]);\n  for (const [k, v] of stagingSettings) if (!sticky.has(k)) result.push([k, v]);\n  return result.sort(cmp);\n}\n',
      },
      {
        ten: ['Includes staging-only sticky settings on production', 'Đưa cả cài đặt dính slot chỉ có ở staging sang production'],
        ma: 'function settingsAfterSwap(prodSettings, stagingSettings, stickyKeys, warmupStatus, allowedStatuses) {\n  const cmp = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);\n  if (allowedStatuses.length > 0 && !allowedStatuses.includes(warmupStatus)) {\n    return prodSettings.map((p) => [p[0], p[1]]).sort(cmp);\n  }\n  const sticky = new Set(stickyKeys);\n  const prodMap = new Map(prodSettings);\n  const out = new Map();\n  for (const [k, v] of stagingSettings) out.set(k, sticky.has(k) && prodMap.has(k) ? prodMap.get(k) : v);\n  for (const [k, v] of prodSettings) if (sticky.has(k)) out.set(k, v);\n  return [...out.entries()].sort(cmp);\n}\n',
      },
    ],
  }),
]);
