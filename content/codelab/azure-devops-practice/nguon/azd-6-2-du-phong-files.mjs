/** Azure DevOps 6.2 — chọn tầng lưu trữ rẻ nhất theo dự phòng/phí xoá sớm và đánh giá luật vòng đời nâng cao. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('azd-6-2-du-phong-files', '6.2 Redundancy, access tiers, and lifecycle', [
  bai({
    ten: 'Pick the cheapest valid Blob access tier',
    kho: 'EASY',
    phut: 12,
    ham: 'pickBlobTier',
    kieu: '(int[] workload, int[][] tierRates, bool needInstantRead, string redundancy) -> string',
    kn: ['cost optimization', 'constraints', 'integer math'],
    en: '<p>Before moving a batch of LabFlow room photos or legal reports to a colder Blob access tier, you calculate which eligible tier has the lowest total cost. This is a <strong>simplified model</strong> of Azure Blob tier pricing (ignoring transaction fees, write fees, and rehydration fees; unit rates are passed as sample integer cost units).</p><p>You compare four tiers in fixed order: <code>["Hot", "Cool", "Cold", "Archive"]</code> (indices 0 to 3), with Azure’s minimum retention periods of <code>[0, 30, 90, 180]</code> days:</p><ul><li><code>workload</code>: <code>[sizeGb, stayDays, readGb]</code> — data size in GB (<code>&gt;= 0</code>), how many days you keep it (<code>&gt;= 1</code>), and total GB read over the entire stay (<code>&gt;= 0</code>).</li><li><code>tierRates</code>: 4 pairs <code>[storageRatePerGbDay, readRatePerGb]</code> for Hot, Cool, Cold, and Archive (non-negative integers).</li><li><strong>Early deletion rule</strong>: if <code>stayDays</code> is below a tier’s minimum retention days, you still pay storage for the minimum days. So <code>billedDays = max(stayDays, minDays[t])</code>, and total cost for tier <em>t</em> is: <code>sizeGb * billedDays * storageRate + readGb * readRate</code>.</li><li><strong>Archive eligibility</strong>: <code>"Archive"</code> is offline and unsupported on zone-redundant accounts. Skip <code>"Archive"</code> if <code>needInstantRead</code> is <code>true</code> OR if <code>redundancy</code> is <code>"ZRS"</code>, <code>"GZRS"</code>, or <code>"RA-GZRS"</code>. (<code>"LRS"</code>, <code>"GRS"</code>, and <code>"RA-GRS"</code> allow Archive.)</li></ul><p>Return the name of the eligible tier with the lowest total cost. If two or more eligible tiers tie, choose the <strong>warmer</strong> tier (earlier in <code>["Hot", "Cool", "Cold", "Archive"]</code>).</p>',
    vi: '<p>Trước khi chuyển một lô ảnh phòng hay báo cáo pháp lý của LabFlow sang tầng Blob lạnh hơn, bạn tính xem tầng hợp lệ nào có tổng chi phí thấp nhất. Đây là <strong>mô hình rút gọn</strong> của cách tính giá tầng Azure Blob (bỏ qua phí giao dịch, phí ghi và phí rehydrate; đơn giá được truyền vào dưới dạng đơn vị chi phí nguyên mẫu).</p><p>Bạn so sánh bốn tầng theo đúng thứ tự: <code>["Hot", "Cool", "Cold", "Archive"]</code> (chỉ số 0 tới 3), với số ngày lưu tối thiểu của Azure là <code>[0, 30, 90, 180]</code> ngày:</p><ul><li><code>workload</code>: <code>[sizeGb, stayDays, readGb]</code> — dung lượng tính bằng GB (<code>&gt;= 0</code>), số ngày lưu (<code>&gt;= 1</code>), và tổng số GB đọc trong cả thời gian lưu (<code>&gt;= 0</code>).</li><li><code>tierRates</code>: 4 cặp <code>[storageRatePerGbDay, readRatePerGb]</code> tương ứng cho Hot, Cool, Cold và Archive (số nguyên không âm).</li><li><strong>Luật phí xoá sớm</strong>: nếu <code>stayDays</code> nhỏ hơn số ngày tối thiểu của tầng đó, bạn vẫn phải trả phí lưu đủ số ngày tối thiểu. Do đó <code>billedDays = max(stayDays, minDays[t])</code>, và tổng chi phí của tầng <em>t</em> là: <code>sizeGb * billedDays * storageRate + readGb * readRate</code>.</li><li><strong>Điều kiện dùng Archive</strong>: <code>"Archive"</code> là tầng offline và không hỗ trợ trên tài khoản dự phòng theo zone. Bỏ qua <code>"Archive"</code> nếu <code>needInstantRead</code> là <code>true</code> HOẶC <code>redundancy</code> là <code>"ZRS"</code>, <code>"GZRS"</code> hay <code>"RA-GZRS"</code>. (<code>"LRS"</code>, <code>"GRS"</code> và <code>"RA-GRS"</code> cho phép dùng Archive.)</li></ul><p>Trả về tên tầng hợp lệ có tổng chi phí thấp nhất. Nếu nhiều tầng hợp lệ bằng tiền nhau, chọn tầng <strong>nóng hơn</strong> (đứng trước trong <code>["Hot", "Cool", "Cold", "Archive"]</code>).</p>',
    yc: [
      ['<code>0 &lt;= sizeGb &lt;= 10000</code>, <code>1 &lt;= stayDays &lt;= 1000</code>, <code>0 &lt;= readGb &lt;= 50000</code>, <code>0 &lt;= storageRate &lt;= 100</code>, and <code>0 &lt;= readRate &lt;= 10000</code> (all totals fit in a 32-bit signed integer).', '<code>0 &lt;= sizeGb &lt;= 10000</code>, <code>1 &lt;= stayDays &lt;= 1000</code>, <code>0 &lt;= readGb &lt;= 50000</code>, <code>0 &lt;= storageRate &lt;= 100</code> và <code>0 &lt;= readRate &lt;= 10000</code> (mọi tổng đều nằm gọn trong số nguyên 32-bit có dấu).'],
      ['<code>"Hot"</code>, <code>"Cool"</code>, and <code>"Cold"</code> are always eligible, so there is always a valid answer.', '<code>"Hot"</code>, <code>"Cool"</code> và <code>"Cold"</code> luôn hợp lệ nên luôn có đáp án.'],
      ['Do not mutate <code>workload</code> or <code>tierRates</code>.', 'Không sửa <code>workload</code> hay <code>tierRates</code>.'],
    ],
    goiY: [
      ['Check whether Archive is allowed first: <code>!needInstantRead</code> and <code>redundancy</code> is not <code>"ZRS"</code>, <code>"GZRS"</code>, or <code>"RA-GZRS"</code>.', 'Kiểm tra trước xem Archive có hợp lệ không: <code>!needInstantRead</code> và <code>redundancy</code> không thuộc <code>"ZRS"</code>, <code>"GZRS"</code> hay <code>"RA-GZRS"</code>.'],
      ['Loop over the tiers from <code>0</code> (Hot) to <code>3</code> (Archive) and update your best choice only when <code>cost &lt; bestCost</code> so ties stay with the warmer tier.', 'Duyệt các tầng từ <code>0</code> (Hot) tới <code>3</code> (Archive) và chỉ cập nhật khi <code>cost &lt; bestCost</code> để khi bằng nhau thì giữ tầng nóng hơn.'],
    ],
    loi: [
      ['Using <code>stayDays</code> directly instead of <code>Math.max(stayDays, minDays[t])</code>, which misses the 30/90/180-day early deletion penalty.', 'Dùng thẳng <code>stayDays</code> thay vì <code>Math.max(stayDays, minDays[t])</code>, bỏ sót phí xoá sớm 30/90/180 ngày.'],
      ['Forgetting that Archive is unsupported on <code>"ZRS"</code>, <code>"GZRS"</code>, and <code>"RA-GZRS"</code> (or accidentally blocking <code>"RA-GRS"</code> too).', 'Quên rằng Archive không hỗ trợ trên <code>"ZRS"</code>, <code>"GZRS"</code> và <code>"RA-GZRS"</code> (hoặc chặn nhầm luôn cả <code>"RA-GRS"</code>).'],
      ['Using <code>&lt;=</code> when comparing costs, which picks a colder tier with longer lock-in on an exact tie.', 'Dùng <code>&lt;=</code> khi so chi phí, khiến khi bằng giá lại chọn tầng lạnh hơn có thời gian giữ tối thiểu dài hơn.'],
    ],
    gt: [
      'When designing storage tiers for a client workload, checking read volume, minimum retention, and ZRS/GZRS compatibility together prevents surprise early-deletion bills and failed Archive deployments.',
      'Khi chốt tầng lưu trữ cho dữ liệu của khách, kiểm tra cùng lúc lượng đọc, thời gian giữ tối thiểu và ràng buộc ZRS/GZRS giúp tránh hoá đơn phí xoá sớm và lỗi khi đẩy sang Archive.',
    ],
    tns: [tn('access tier', 'tầng truy cập'), tn('early deletion fee', 'phí xoá sớm'), tn('zone-redundant storage', 'dự phòng theo zone')],
    dau: '/** workload = [sizeGb, stayDays, readGb]; tierRates = [[store, read] x 4] for Hot, Cool, Cold, Archive */\nfunction pickBlobTier(workload, tierRates, needInstantRead, redundancy) {\n  // Write your solution here\n  return "";\n}\n',
    giai: 'function pickBlobTier(workload, tierRates, needInstantRead, redundancy) {\n  const names = [\'Hot\', \'Cool\', \'Cold\', \'Archive\'];\n  const minDays = [0, 30, 90, 180];\n  const [sizeGb, stayDays, readGb] = workload;\n  const archiveAllowed = !needInstantRead && redundancy !== \'ZRS\' && redundancy !== \'GZRS\' && redundancy !== \'RA-GZRS\';\n  const limit = archiveAllowed ? 4 : 3;\n  let bestIdx = 0;\n  let bestCost = sizeGb * stayDays * tierRates[0][0] + readGb * tierRates[0][1];\n  for (let t = 1; t < limit; t++) {\n    const billedDays = stayDays > minDays[t] ? stayDays : minDays[t];\n    const cost = sizeGb * billedDays * tierRates[t][0] + readGb * tierRates[t][1];\n    if (cost < bestCost) {\n      bestCost = cost;\n      bestIdx = t;\n    }\n  }\n  return names[bestIdx];\n}\n',
    cases: [
      { args: [[1000, 200, 0], [[20, 0], [10, 8], [4, 25], [1, 100]], false, 'LRS'] },
      { args: [[1000, 200, 0], [[20, 0], [10, 8], [4, 25], [1, 100]], false, 'GZRS'] },
      { args: [[100, 180, 40000], [[20, 0], [10, 8], [4, 25], [1, 100]], true, 'LRS'] },
      { args: [[100, 10, 0], [[10, 0], [5, 10], [2, 30], [1, 100]], false, 'LRS'], an: true },
      { args: [[100, 90, 0], [[20, 0], [4, 10], [4, 20], [2, 50]], true, 'LRS'], an: true },
      { args: [[500, 365, 10], [[20, 0], [10, 10], [4, 30], [1, 120]], true, 'LRS'], an: true },
      { args: [[500, 365, 10], [[20, 0], [10, 10], [4, 30], [1, 120]], false, 'RA-GRS'], an: true },
      { args: [[500, 365, 10], [[20, 0], [10, 10], [4, 30], [1, 120]], false, 'RA-GZRS'], an: true },
    ],
    saiMau: [
      {
        ten: ['Ignores early deletion minimum retention days', 'Bỏ qua số ngày lưu tối thiểu (phí xoá sớm)'],
        ma: 'function pickBlobTier(workload, tierRates, needInstantRead, redundancy) {\n  const names = [\'Hot\', \'Cool\', \'Cold\', \'Archive\'];\n  const [sizeGb, stayDays, readGb] = workload;\n  const archiveOk = !needInstantRead && redundancy !== \'ZRS\' && redundancy !== \'GZRS\' && redundancy !== \'RA-GZRS\';\n  let best = 0, bestCost = Infinity;\n  for (let t = 0; t < (archiveOk ? 4 : 3); t++) {\n    const c = sizeGb * stayDays * tierRates[t][0] + readGb * tierRates[t][1];\n    if (c < bestCost) { bestCost = c; best = t; }\n  }\n  return names[best];\n}\n',
      },
      {
        ten: ['Ignores ZRS/GZRS/RA-GZRS restriction on Archive', 'Bỏ qua ràng buộc ZRS/GZRS/RA-GZRS của tầng Archive'],
        ma: 'function pickBlobTier(workload, tierRates, needInstantRead, redundancy) {\n  const names = [\'Hot\', \'Cool\', \'Cold\', \'Archive\'];\n  const minDays = [0, 30, 90, 180];\n  const [sizeGb, stayDays, readGb] = workload;\n  let best = 0, bestCost = Infinity;\n  for (let t = 0; t < (needInstantRead ? 3 : 4); t++) {\n    const d = Math.max(stayDays, minDays[t]);\n    const c = sizeGb * d * tierRates[t][0] + readGb * tierRates[t][1];\n    if (c < bestCost) { bestCost = c; best = t; }\n  }\n  return names[best];\n}\n',
      },
      {
        ten: ['Breaks cost ties in favor of the colder tier', 'Khi bằng giá lại chọn tầng lạnh hơn'],
        ma: 'function pickBlobTier(workload, tierRates, needInstantRead, redundancy) {\n  const names = [\'Hot\', \'Cool\', \'Cold\', \'Archive\'];\n  const minDays = [0, 30, 90, 180];\n  const [sizeGb, stayDays, readGb] = workload;\n  const archiveOk = !needInstantRead && redundancy !== \'ZRS\' && redundancy !== \'GZRS\' && redundancy !== \'RA-GZRS\';\n  let best = 0, bestCost = Infinity;\n  for (let t = 0; t < (archiveOk ? 4 : 3); t++) {\n    const d = Math.max(stayDays, minDays[t]);\n    const c = sizeGb * d * tierRates[t][0] + readGb * tierRates[t][1];\n    if (c <= bestCost) { bestCost = c; best = t; }\n  }\n  return names[best];\n}\n',
      },
      {
        ten: ['Blocks Archive on RA-GRS as well as RA-GZRS', 'Chặn nhầm Archive trên cả RA-GRS thay vì chỉ RA-GZRS'],
        ma: 'function pickBlobTier(workload, tierRates, needInstantRead, redundancy) {\n  const names = [\'Hot\', \'Cool\', \'Cold\', \'Archive\'];\n  const minDays = [0, 30, 90, 180];\n  const [sizeGb, stayDays, readGb] = workload;\n  const archiveOk = !needInstantRead && (redundancy === \'LRS\' || redundancy === \'GRS\');\n  let best = 0, bestCost = Infinity;\n  for (let t = 0; t < (archiveOk ? 4 : 3); t++) {\n    const d = Math.max(stayDays, minDays[t]);\n    const c = sizeGb * d * tierRates[t][0] + readGb * tierRates[t][1];\n    if (c < bestCost) { bestCost = c; best = t; }\n  }\n  return names[best];\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Simulate LabFlow lifecycle policy actions',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'evaluateLifecycleActions',
    kieu: '(string[][] rules, int[] ruleDays, string[][] blobs, int[][] blobAges, int trackingDays) -> string[]',
    kn: ['policy evaluation', 'precedence', 'filtering'],
    en: '<p>Before attaching a new lifecycle management policy to LabFlow’s storage account, you dry-run it against a list of current blobs to see which action Azure will pick next. This is a <strong>simplified model</strong> of Azure Blob lifecycle evaluation (single tag per blob, no 24-hour scheduling delay, no snapshots/versions, and no auto-tier-to-hot).</p><p>You are given:</p><ul><li><code>rules</code> (parallel to <code>ruleDays</code>): each rule is <code>[status, prefix, tagFilter, basis, action]</code> with threshold <code>ruleDays[r]</code> (integer <code>&gt;= 0</code>):<ul><li><code>status</code>: <code>"on"</code> or <code>"off"</code> (ignore rules that are <code>"off"</code>).</li><li><code>prefix</code>: blob path prefix (empty string <code>""</code> matches every blob; otherwise <code>path</code> must start with <code>prefix</code>).</li><li><code>tagFilter</code>: <code>""</code> (no tag required) or <code>"key=value"</code> (must exactly equal the blob’s tag; ANDed with <code>prefix</code>).</li><li><code>basis</code>: <code>"modified"</code> or <code>"lastAccess"</code>.</li><li><code>action</code>: <code>"tierToCool"</code>, <code>"tierToArchive"</code>, or <code>"delete"</code>.</li></ul></li><li><code>blobs</code> (parallel to <code>blobAges</code>): each blob is <code>[path, tag, immutable]</code> with ages <code>[daysSinceModified, daysSinceLastAccess]</code> (integers <code>&gt;= 0</code>), where <code>immutable</code> is <code>"yes"</code> or <code>"no"</code>.</li><li><code>trackingDays</code>: how many days ago last-access tracking was enabled (<code>&gt;= 0</code>), or <code>-1</code> if tracking is disabled.</li></ul><p>A rule matches a blob if its <code>status</code> is <code>"on"</code>, its <code>prefix</code> and <code>tagFilter</code> both match, and the relevant age is <strong>strictly greater</strong> than <code>ruleDays[r]</code>:</p><ul><li>For <code>"modified"</code>: <code>daysSinceModified &gt; ruleDays[r]</code>.</li><li>For <code>"lastAccess"</code>: if <code>trackingDays &lt; 0</code>, the rule never matches. Otherwise, Azure cannot count unaccessed days before tracking was enabled, so effective age is <code>min(daysSinceLastAccess, trackingDays)</code> and the rule matches when <code>min(daysSinceLastAccess, trackingDays) &gt; ruleDays[r]</code>.</li><li><strong>Immutability</strong>: if a blob has <code>immutable === "yes"</code>, any <code>"delete"</code> action is blocked (ignored), while tiering actions can still apply.</li></ul><p>When multiple allowed actions match the same blob, the <strong>cheapest action wins</strong>: <code>"delete"</code> beats <code>"tierToArchive"</code>, which beats <code>"tierToCool"</code>. If no action applies, return <code>"none"</code> for that blob. Return the winning action for each blob in input order.</p>',
    vi: '<p>Trước khi gắn một lifecycle management policy mới vào storage account của LabFlow, bạn chạy thử trên danh sách blob hiện có để xem Azure sẽ áp hành động nào ở lần chạy kế tiếp. Đây là <strong>mô hình rút gọn</strong> của luật vòng đời Azure Blob (mỗi blob tối đa một tag, bỏ qua độ trễ chạy 24 giờ, snapshot/version và tự nâng lại Hot).</p><p>Bạn được cho:</p><ul><li><code>rules</code> (song song với <code>ruleDays</code>): mỗi rule là <code>[status, prefix, tagFilter, basis, action]</code> với ngưỡng <code>ruleDays[r]</code> (số nguyên <code>&gt;= 0</code>):<ul><li><code>status</code>: <code>"on"</code> hoặc <code>"off"</code> (bỏ qua rule <code>"off"</code>).</li><li><code>prefix</code>: tiền tố đường dẫn blob (chuỗi rỗng <code>""</code> khớp mọi blob; ngược lại <code>path</code> phải bắt đầu bằng <code>prefix</code>).</li><li><code>tagFilter</code>: <code>""</code> (không lọc tag) hoặc <code>"key=value"</code> (phải bằng chính xác tag của blob; kết hợp AND với <code>prefix</code>).</li><li><code>basis</code>: <code>"modified"</code> hoặc <code>"lastAccess"</code>.</li><li><code>action</code>: <code>"tierToCool"</code>, <code>"tierToArchive"</code> hoặc <code>"delete"</code>.</li></ul></li><li><code>blobs</code> (song song với <code>blobAges</code>): mỗi blob là <code>[path, tag, immutable]</code> với tuổi <code>[daysSinceModified, daysSinceLastAccess]</code> (số nguyên <code>&gt;= 0</code>), trong đó <code>immutable</code> là <code>"yes"</code> hoặc <code>"no"</code>.</li><li><code>trackingDays</code>: số ngày từ khi bật theo dõi last access time (<code>&gt;= 0</code>), hoặc <code>-1</code> nếu đang tắt theo dõi.</li></ul><p>Một rule khớp blob nếu <code>status</code> là <code>"on"</code>, cả <code>prefix</code> lẫn <code>tagFilter</code> đều khớp, và tuổi tương ứng <strong>lớn hơn hẳn</strong> <code>ruleDays[r]</code>:</p><ul><li>Với <code>"modified"</code>: <code>daysSinceModified &gt; ruleDays[r]</code>.</li><li>Với <code>"lastAccess"</code>: nếu <code>trackingDays &lt; 0</code> thì rule không bao giờ khớp. Ngược lại, Azure không tính những ngày trước khi bật theo dõi nên tuổi hiệu dụng là <code>min(daysSinceLastAccess, trackingDays)</code>, và rule khớp khi <code>min(daysSinceLastAccess, trackingDays) &gt; ruleDays[r]</code>.</li><li><strong>Lưu trữ bất biến</strong>: nếu blob có <code>immutable === "yes"</code>, mọi hành động <code>"delete"</code> đều bị chặn (bỏ qua), trong khi các hành động chuyển tầng vẫn áp dụng được.</li></ul><p>Khi nhiều hành động hợp lệ cùng khớp một blob, <strong>hành động rẻ nhất thắng</strong>: <code>"delete"</code> thắng <code>"tierToArchive"</code>, và <code>"tierToArchive"</code> thắng <code>"tierToCool"</code>. Nếu không hành động nào áp dụng, trả về <code>"none"</code> cho blob đó. Trả về mảng hành động thắng của từng blob theo đúng thứ tự đầu vào.</p>',
    yc: [
      ['If <code>blobs</code> is empty, return <code>[]</code>.', 'Nếu <code>blobs</code> rỗng, trả về <code>[]</code>.'],
      ['If <code>rules</code> is empty, return <code>"none"</code> for every blob.', 'Nếu <code>rules</code> rỗng, trả về <code>"none"</code> cho mọi blob.'],
      ['Day thresholds are strictly greater (<code>&gt;</code>), matching Azure’s <code>daysAfter...GreaterThan</code> condition.', 'Ngưỡng ngày là lớn hơn hẳn (<code>&gt;</code>), khớp điều kiện <code>daysAfter...GreaterThan</code> của Azure.'],
      ['Do not mutate any input arrays.', 'Không sửa bất kỳ mảng đầu vào nào.'],
    ],
    goiY: [
      ['Assign each action a numeric rank: <code>"none" = 0</code>, <code>"tierToCool" = 1</code>, <code>"tierToArchive" = 2</code>, <code>"delete" = 3</code>, and keep the highest rank among all matching allowed actions.', 'Gán cho mỗi hành động một hạng số: <code>"none" = 0</code>, <code>"tierToCool" = 1</code>, <code>"tierToArchive" = 2</code>, <code>"delete" = 3</code>, rồi giữ hạng cao nhất trong các hành động hợp lệ khớp blob.'],
      ['For <code>"lastAccess"</code> rules, check <code>trackingDays &gt;= 0</code> first, then compare <code>Math.min(daysSinceLastAccess, trackingDays) &gt; ruleDays[r]</code>.', 'Với rule <code>"lastAccess"</code>, kiểm <code>trackingDays &gt;= 0</code> trước, rồi so <code>Math.min(daysSinceLastAccess, trackingDays) &gt; ruleDays[r]</code>.'],
      ['Skip any rule whose action is <code>"delete"</code> when <code>immutable === "yes"</code> before updating the winning rank.', 'Bỏ qua mọi rule có hành động <code>"delete"</code> khi <code>immutable === "yes"</code> trước khi cập nhật hạng thắng.'],
    ],
    loi: [
      ['Using <code>&gt;=</code> instead of <code>&gt;</code>: a blob aged 7 days does not yet match <code>daysAfterModificationGreaterThan: 7</code>.', 'Dùng <code>&gt;=</code> thay vì <code>&gt;</code>: blob tuổi 7 ngày chưa khớp điều kiện <code>daysAfterModificationGreaterThan: 7</code>.'],
      ['Using raw <code>daysSinceLastAccess</code> when tracking was just turned on or is disabled, instead of capping by <code>trackingDays</code>.', 'Dùng thẳng <code>daysSinceLastAccess</code> khi mới bật hoặc đang tắt theo dõi, thay vì chặn trần theo <code>trackingDays</code>.'],
      ['Taking the first or last matching rule instead of picking the cheapest action (<code>delete</code> &gt; <code>tierToArchive</code> &gt; <code>tierToCool</code>).', 'Lấy rule khớp đầu tiên hoặc cuối cùng thay vì chọn hành động rẻ nhất (<code>delete</code> &gt; <code>tierToArchive</code> &gt; <code>tierToCool</code>).'],
      ['Letting a <code>"delete"</code> rule win on an immutable blob instead of blocking deletion and letting tiering rules still apply.', 'Để rule <code>"delete"</code> thắng trên blob bất biến thay vì chặn xoá và vẫn cho các rule chuyển tầng áp dụng.'],
    ],
    gt: [
      'Before deploying a lifecycle JSON change to production, dry-running rule precedence, last-access tracking age, and immutability prevents accidentally deleting active data or wondering why old photos never moved to Cool.',
      'Trước khi đẩy bản sửa policy vòng đời lên production, chạy thử thứ tự ưu tiên hành động, tuổi theo dõi last-access và cờ bất biến giúp tránh xoá nhầm dữ liệu hoặc thắc mắc vì sao ảnh cũ mãi không xuống Cool.',
    ],
    tns: [tn('lifecycle management policy', 'chính sách quản lý vòng đời'), tn('last access time tracking', 'theo dõi lần đọc cuối'), tn('immutable storage', 'lưu trữ bất biến')],
    dau: '/** Returns "delete", "tierToArchive", "tierToCool", or "none" for each blob */\nfunction evaluateLifecycleActions(rules, ruleDays, blobs, blobAges, trackingDays) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function evaluateLifecycleActions(rules, ruleDays, blobs, blobAges, trackingDays) {\n  const rank = { none: 0, tierToCool: 1, tierToArchive: 2, delete: 3 };\n  const byRank = [\'none\', \'tierToCool\', \'tierToArchive\', \'delete\'];\n  const out = [];\n  for (let i = 0; i < blobs.length; i++) {\n    const [path, tag, immutable] = blobs[i];\n    const [modDays, accDays] = blobAges[i];\n    let best = 0;\n    for (let r = 0; r < rules.length; r++) {\n      const [status, prefix, tagFilter, basis, action] = rules[r];\n      if (status !== \'on\') continue;\n      if (immutable === \'yes\' && action === \'delete\') continue;\n      if (!path.startsWith(prefix)) continue;\n      if (tagFilter !== \'\' && tag !== tagFilter) continue;\n      let age = -1;\n      if (basis === \'modified\') {\n        age = modDays;\n      } else if (basis === \'lastAccess\') {\n        if (trackingDays < 0) continue;\n        age = accDays < trackingDays ? accDays : trackingDays;\n      }\n      if (age > ruleDays[r]) {\n        const rk = rank[action];\n        if (rk > best) best = rk;\n      }\n    }\n    out.push(byRank[best]);\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [
            ['on', 'anh/', '', 'lastAccess', 'tierToCool'],
            ['on', 'bao-cao/', 'type=legal', 'modified', 'tierToCool'],
            ['on', 'bao-cao/', 'type=legal', 'modified', 'tierToArchive'],
            ['on', 'tam/', '', 'modified', 'tierToCool'],
            ['on', 'tam/', '', 'modified', 'delete'],
          ],
          [30, 30, 90, 2, 7],
          [
            ['anh/room-a1.jpg', '', 'no'],
            ['anh/old-lab.jpg', '', 'no'],
            ['bao-cao/q1.pdf', 'type=legal', 'no'],
            ['bao-cao/draft.pdf', '', 'no'],
            ['tam/export.csv', '', 'no'],
          ],
          [
            [100, 3],
            [100, 45],
            [120, 100],
            [120, 100],
            [8, 8],
          ],
          60,
        ],
      },
      {
        args: [
          [['on', 'anh/', '', 'lastAccess', 'tierToCool']],
          [30],
          [
            ['anh/room-a1.jpg', '', 'no'],
            ['anh/old-lab.jpg', '', 'no'],
          ],
          [
            [100, 3],
            [100, 45],
          ],
          1,
        ],
      },
      {
        args: [
          [
            ['on', 'tam/', '', 'modified', 'delete'],
            ['off', 'anh/', '', 'modified', 'delete'],
          ],
          [7, 1],
          [
            ['tam/day7.csv', '', 'no'],
            ['tam/day8.csv', '', 'no'],
            ['anh/room-a1.jpg', '', 'no'],
          ],
          [
            [7, 7],
            [8, 8],
            [50, 50],
          ],
          30,
        ],
      },
      {
        args: [[['on', 'anh/', '', 'modified', 'tierToCool']], [30], [], [], 30],
        an: true,
      },
      {
        args: [
          [
            ['on', 'anh/', '', 'lastAccess', 'tierToCool'],
            ['on', 'tam/', '', 'modified', 'delete'],
          ],
          [0, 5],
          [
            ['anh/old-lab.jpg', '', 'no'],
            ['tam/old.csv', '', 'no'],
          ],
          [
            [200, 150],
            [6, 6],
          ],
          -1,
        ],
        an: true,
      },
      {
        args: [
          [
            ['on', 'hop-dong/', 'type=legal', 'modified', 'delete'],
            ['on', 'hop-dong/', 'type=legal', 'modified', 'tierToArchive'],
            ['on', 'hop-dong/', '', 'modified', 'tierToCool'],
            ['on', 'tam/', '', 'modified', 'delete'],
          ],
          [30, 30, 10, 5],
          [
            ['hop-dong/2025.pdf', 'type=legal', 'yes'],
            ['hop-dong/2025-copy.pdf', 'type=legal', 'no'],
            ['tam/locked.csv', '', 'yes'],
          ],
          [
            [100, 100],
            [100, 100],
            [20, 20],
          ],
          -1,
        ],
        an: true,
      },
      {
        args: [
          [
            ['on', '', '', 'modified', 'delete'],
            ['on', 'anh/', '', 'modified', 'tierToCool'],
            ['on', 'bao-cao/', '', 'modified', 'tierToArchive'],
            ['on', 'bao-cao/', '', 'modified', 'tierToCool'],
          ],
          [100, 0, 50, 10],
          [
            ['anh/fresh.jpg', '', 'no'],
            ['anh/day1.jpg', '', 'no'],
            ['anh/ancient.jpg', '', 'no'],
            ['bao-cao/q2.pdf', '', 'no'],
          ],
          [
            [0, 0],
            [1, 1],
            [101, 101],
            [60, 60],
          ],
          200,
        ],
        an: true,
      },
      {
        args: [
          [],
          [],
          [
            ['anh/room-a1.jpg', '', 'no'],
            ['tam/export.csv', '', 'no'],
          ],
          [
            [500, 500],
            [500, 500],
          ],
          100,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses >= instead of > for the day threshold', 'Dùng >= thay vì > cho ngưỡng ngày'],
        ma: 'function evaluateLifecycleActions(rules, ruleDays, blobs, blobAges, trackingDays) {\n  const rank = { none: 0, tierToCool: 1, tierToArchive: 2, delete: 3 };\n  const byRank = [\'none\', \'tierToCool\', \'tierToArchive\', \'delete\'];\n  return blobs.map(([path, tag, imm], i) => {\n    let best = 0;\n    for (let r = 0; r < rules.length; r++) {\n      const [st, pre, tf, basis, act] = rules[r];\n      if (st !== \'on\' || (imm === \'yes\' && act === \'delete\') || !path.startsWith(pre)) continue;\n      if (tf !== \'\' && tag !== tf) continue;\n      const age = basis === \'modified\' ? blobAges[i][0] : (trackingDays < 0 ? -1 : Math.min(blobAges[i][1], trackingDays));\n      if (age >= ruleDays[r]) best = Math.max(best, rank[act]);\n    }\n    return byRank[best];\n  });\n}\n',
      },
      {
        ten: ['Uses raw daysSinceLastAccess without capping by trackingDays', 'Dùng thẳng daysSinceLastAccess mà không giới hạn bởi trackingDays'],
        ma: 'function evaluateLifecycleActions(rules, ruleDays, blobs, blobAges, trackingDays) {\n  const rank = { none: 0, tierToCool: 1, tierToArchive: 2, delete: 3 };\n  const byRank = [\'none\', \'tierToCool\', \'tierToArchive\', \'delete\'];\n  return blobs.map(([path, tag, imm], i) => {\n    let best = 0;\n    for (let r = 0; r < rules.length; r++) {\n      const [st, pre, tf, basis, act] = rules[r];\n      if (st !== \'on\' || (imm === \'yes\' && act === \'delete\') || !path.startsWith(pre)) continue;\n      if (tf !== \'\' && tag !== tf) continue;\n      const age = basis === \'modified\' ? blobAges[i][0] : blobAges[i][1];\n      if (age > ruleDays[r]) best = Math.max(best, rank[act]);\n    }\n    return byRank[best];\n  });\n}\n',
      },
      {
        ten: ['Takes the last matching rule instead of the cheapest action', 'Lấy rule khớp sau cùng thay vì hành động rẻ nhất'],
        ma: 'function evaluateLifecycleActions(rules, ruleDays, blobs, blobAges, trackingDays) {\n  return blobs.map(([path, tag, imm], i) => {\n    let picked = \'none\';\n    for (let r = 0; r < rules.length; r++) {\n      const [st, pre, tf, basis, act] = rules[r];\n      if (st !== \'on\' || (imm === \'yes\' && act === \'delete\') || !path.startsWith(pre)) continue;\n      if (tf !== \'\' && tag !== tf) continue;\n      if (basis === \'lastAccess\' && trackingDays < 0) continue;\n      const age = basis === \'modified\' ? blobAges[i][0] : Math.min(blobAges[i][1], trackingDays);\n      if (age > ruleDays[r]) picked = act;\n    }\n    return picked;\n  });\n}\n',
      },
      {
        ten: ['Allows delete on immutable blobs', 'Cho phép hành động delete trên blob bất biến'],
        ma: 'function evaluateLifecycleActions(rules, ruleDays, blobs, blobAges, trackingDays) {\n  const rank = { none: 0, tierToCool: 1, tierToArchive: 2, delete: 3 };\n  const byRank = [\'none\', \'tierToCool\', \'tierToArchive\', \'delete\'];\n  return blobs.map(([path, tag], i) => {\n    let best = 0;\n    for (let r = 0; r < rules.length; r++) {\n      const [st, pre, tf, basis, act] = rules[r];\n      if (st !== \'on\' || !path.startsWith(pre)) continue;\n      if (tf !== \'\' && tag !== tf) continue;\n      if (basis === \'lastAccess\' && trackingDays < 0) continue;\n      const age = basis === \'modified\' ? blobAges[i][0] : Math.min(blobAges[i][1], trackingDays);\n      if (age > ruleDays[r]) best = Math.max(best, rank[act]);\n    }\n    return byRank[best];\n  });\n}\n',
      },
    ],
  }),
]);
