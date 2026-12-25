/** Azure DevOps 10.3 — pipeline IaC có duyệt & Azure Policy: phân loại kết quả lượt chạy pipeline IaC và đánh giá gán chính sách theo phạm vi. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-10-3-pipeline-iac', '10.3 IaC pipelines with approval and policy', [
  bai({
    ten: 'Decide the outcome of IaC pipeline runs',
    kho: 'EASY',
    phut: 10,
    ham: 'evaluateIacPipeline',
    kieu: '(string[] branches, string[] reasons, bool[] validateOk, int[] planCodes, bool[] approved) -> string[]',
    kn: ['conditionals', 'pipeline gating'],
    en: '<p>LabFlow’s Terraform pipeline has three stages: <code>Validate</code>, <code>Plan</code>, and <code>Apply</code>. The <code>Plan</code> stage runs <code>terraform plan -detailed-exitcode</code>, where exit code <code>0</code> means no changes, <code>2</code> means changes detected (<code>hasChanges = true</code>), and any other code (such as <code>1</code>) means an error. The <code>Apply</code> stage only runs after <code>Validate</code> and <code>Plan</code> succeed, on branch <code>refs/heads/main</code>, when <code>Build.Reason</code> is not <code>PullRequest</code>, and when <code>Plan</code> found changes; then it pauses for approval at environment <code>labflow-iac-prod</code>.</p><p>This is a simplified model of Azure Pipelines stage conditions and environment approvals: real pipelines also handle manual stage reruns, exclusive lock queues, approval timeouts, and case-insensitive string comparisons in <code>eq</code>/<code>ne</code> expressions. Given parallel arrays of length <em>n</em> for <em>n</em> runs — <code>branches</code> (<code>Build.SourceBranch</code>), <code>reasons</code> (<code>Build.Reason</code>), <code>validateOk</code>, <code>planCodes</code> (ignored when <code>validateOk[i]</code> is <code>false</code>), and <code>approved</code> — return a string array where entry <em>i</em> is the overall outcome of pipeline run <em>i</em> in this exact priority order:</p><ul><li><code>FAILED</code>: <code>validateOk[i]</code> is <code>false</code>, or <code>planCodes[i]</code> is neither <code>0</code> nor <code>2</code> (the pipeline run fails in <code>Validate</code> or <code>Plan</code>; on real Azure Pipelines, stage <code>Apply</code> itself is marked <code>Skipped</code> under <code>succeeded()</code>).</li><li><code>SKIPPED</code>: <code>Validate</code> and <code>Plan</code> succeeded, and stage <code>Apply</code> is skipped because <code>branches[i]</code> is not exactly <code>refs/heads/main</code>, or <code>reasons[i]</code> is <code>PullRequest</code>, or <code>planCodes[i]</code> is <code>0</code>.</li><li><code>APPLIED</code>: all conditions pass and <code>approved[i]</code> is <code>true</code>.</li><li><code>WAITING_APPROVAL</code>: all conditions pass and <code>approved[i]</code> is <code>false</code>.</li></ul>',
    vi: '<p>Pipeline Terraform của LabFlow gồm ba stage: <code>Validate</code>, <code>Plan</code> và <code>Apply</code>. Stage <code>Plan</code> chạy <code>terraform plan -detailed-exitcode</code>, trong đó mã thoát <code>0</code> là không có thay đổi, <code>2</code> là có thay đổi (<code>hasChanges = true</code>), còn mọi mã khác (như <code>1</code>) là lỗi. Stage <code>Apply</code> chỉ chạy khi <code>Validate</code> và <code>Plan</code> thành công, nhánh là <code>refs/heads/main</code>, <code>Build.Reason</code> khác <code>PullRequest</code>, và <code>Plan</code> có thay đổi; khi đó nó dừng chờ duyệt ở environment <code>labflow-iac-prod</code>.</p><p>Đây là mô hình rút gọn của điều kiện stage và cổng duyệt trong Azure Pipelines: pipeline thật còn có chạy lại từng stage, hàng đợi exclusive lock, hết hạn duyệt, và biểu thức điều kiện (<code>eq</code>/<code>ne</code>) so chuỗi không phân biệt hoa thường. Cho năm mảng song song dài <em>n</em> ứng với <em>n</em> lượt chạy — <code>branches</code> (<code>Build.SourceBranch</code>), <code>reasons</code> (<code>Build.Reason</code>), <code>validateOk</code>, <code>planCodes</code> (bỏ qua khi <code>validateOk[i]</code> là <code>false</code>), và <code>approved</code> — trả về mảng chuỗi kết quả chung của từng lượt chạy pipeline theo đúng thứ tự ưu tiên sau:</p><ul><li><code>FAILED</code>: <code>validateOk[i]</code> là <code>false</code>, hoặc <code>planCodes[i]</code> không phải <code>0</code> cũng không phải <code>2</code> (lượt chạy pipeline hỏng ở <code>Validate</code> hoặc <code>Plan</code>; trên Azure Pipelines thật, bản thân stage <code>Apply</code> khi đó hiện <code>Skipped</code> do điều kiện <code>succeeded()</code>).</li><li><code>SKIPPED</code>: <code>Validate</code> và <code>Plan</code> thành công, nhưng stage <code>Apply</code> bị bỏ qua vì <code>branches[i]</code> không đúng bằng <code>refs/heads/main</code>, hoặc <code>reasons[i]</code> là <code>PullRequest</code>, hoặc <code>planCodes[i]</code> là <code>0</code>.</li><li><code>APPLIED</code>: đủ mọi điều kiện và <code>approved[i]</code> là <code>true</code>.</li><li><code>WAITING_APPROVAL</code>: đủ mọi điều kiện và <code>approved[i]</code> là <code>false</code>.</li></ul>',
    yc: [
      ['If the input arrays are empty, return <code>[]</code>.', 'Nếu các mảng đầu vào rỗng, trả về <code>[]</code>.'],
      ['All string comparisons in this exercise are exact and case-sensitive (a simplification of the problem: real Azure Pipelines condition expressions such as <code>eq</code> compare strings case-insensitively): <code>main</code> or <code>refs/heads/main-backup</code> does not match <code>refs/heads/main</code>.', 'Mọi phép so chuỗi trong bài đều khớp chính xác và phân biệt hoa thường (đây là rút gọn của đề: biểu thức điều kiện thật của Azure Pipelines như <code>eq</code> so chuỗi không phân biệt hoa thường): <code>main</code> hay <code>refs/heads/main-backup</code> không khớp <code>refs/heads/main</code>.'],
      ['Check upstream failures (<code>validateOk</code> and <code>planCodes</code>) before branch/PR skipping: a PR whose <code>Plan</code> fails with exit code <code>1</code> fails the pipeline run and returns <code>FAILED</code> (even though stage <code>Apply</code> itself is <code>Skipped</code> on Azure Pipelines), not <code>SKIPPED</code>.', 'Kiểm lỗi ở stage trước (<code>validateOk</code> và <code>planCodes</code>) trước khi xét bỏ qua theo nhánh/PR: một PR có <code>Plan</code> lỗi mã <code>1</code> làm lượt chạy pipeline thất bại nên trả về <code>FAILED</code> (dù trên Azure Pipelines bản thân stage <code>Apply</code> hiện <code>Skipped</code>), chứ không phải <code>SKIPPED</code>.'],
    ],
    goiY: [
      ['First check <code>!validateOk[i] || (planCodes[i] !== 0 &amp;&amp; planCodes[i] !== 2)</code> and return <code>"FAILED"</code> for that run.', 'Trước hết kiểm <code>!validateOk[i] || (planCodes[i] !== 0 &amp;&amp; planCodes[i] !== 2)</code> để gán <code>"FAILED"</code> cho lượt đó.'],
      ['Next check the three skip conditions: <code>branches[i] !== "refs/heads/main"</code>, <code>reasons[i] === "PullRequest"</code>, or <code>planCodes[i] === 0</code>.', 'Tiếp theo kiểm ba điều kiện bỏ qua: <code>branches[i] !== "refs/heads/main"</code>, <code>reasons[i] === "PullRequest"</code>, hoặc <code>planCodes[i] === 0</code>.'],
      ['Whatever reaches the end has changes on <code>main</code> outside a PR, so return <code>approved[i] ? "APPLIED" : "WAITING_APPROVAL"</code>.', 'Những lượt đi tới cuối chắc chắn là có thay đổi trên <code>main</code> và không phải PR, nên trả <code>approved[i] ? "APPLIED" : "WAITING_APPROVAL"</code>.'],
    ],
    loi: [
      ['Treating <code>planCodes[i] === 2</code> as an error because non-zero usually means failure in shell commands; with <code>-detailed-exitcode</code>, <code>2</code> means changes exist.', 'Coi <code>planCodes[i] === 2</code> là lỗi vì thông thường mã khác 0 là lỗi; với <code>-detailed-exitcode</code>, <code>2</code> nghĩa là có thay đổi.'],
      ['Using <code>branches[i].includes("main")</code> instead of exact equality with <code>"refs/heads/main"</code>, letting branches like <code>refs/heads/main-hotfix</code> pass.', 'Dùng <code>branches[i].includes("main")</code> thay vì so bằng chính xác với <code>"refs/heads/main"</code>, làm lọt nhánh như <code>refs/heads/main-hotfix</code>.'],
      ['Forgetting to skip <code>Apply</code> when <code>planCodes[i] === 0</code>, which pings production approvers even when nothing changed.', 'Quên bỏ qua <code>Apply</code> khi <code>planCodes[i] === 0</code>, làm gửi yêu cầu duyệt production dù không có thay đổi nào.'],
    ],
    gt: [
      'When auditing why a Terraform pipeline skipped Apply or unexpectedly asked for production approval, tracing Validate/Plan exit codes and branch/reason conditions isolates the exact gate that fired.',
      'Khi kiểm vì sao pipeline Terraform bỏ qua Apply hay bất ngờ gọi duyệt production, lần theo mã thoát của Validate/Plan và điều kiện nhánh/lý do chạy giúp chỉ ra đúng cổng đã chặn hoặc mở.',
    ],
    tns: [
      tn('detailed exit code', 'mã thoát chi tiết của plan'),
      tn('environment approval', 'phê duyệt ở environment'),
      tn('stage condition', 'điều kiện chạy stage'),
    ],
    dau: '/** Returns pipeline run outcome: FAILED, SKIPPED, WAITING_APPROVAL, or APPLIED */\nfunction evaluateIacPipeline(branches, reasons, validateOk, planCodes, approved) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function evaluateIacPipeline(branches, reasons, validateOk, planCodes, approved) {\n  const out = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (!validateOk[i] || (planCodes[i] !== 0 && planCodes[i] !== 2)) {\n      out.push(\'FAILED\');\n    } else if (branches[i] !== \'refs/heads/main\' || reasons[i] === \'PullRequest\' || planCodes[i] === 0) {\n      out.push(\'SKIPPED\');\n    } else if (approved[i]) {\n      out.push(\'APPLIED\');\n    } else {\n      out.push(\'WAITING_APPROVAL\');\n    }\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          ['refs/pull/18/merge', 'refs/heads/main', 'refs/heads/main', 'refs/heads/feature/sku'],
          ['PullRequest', 'IndividualCI', 'IndividualCI', 'Manual'],
          [true, true, true, true],
          [2, 2, 0, 2],
          [true, false, true, true],
        ],
      },
      {
        args: [
          ['refs/heads/main', 'refs/heads/main', 'refs/heads/main'],
          ['IndividualCI', 'IndividualCI', 'IndividualCI'],
          [true, true, false],
          [2, 1, 2],
          [true, true, true],
        ],
      },
      {
        args: [
          ['refs/heads/main'],
          ['Manual'],
          [true],
          [2],
          [true],
        ],
      },
      { args: [[], [], [], [], []], an: true },
      {
        args: [
          ['main', 'refs/heads/main-backup', 'refs/heads/main', 'refs/heads/main'],
          ['IndividualCI', 'IndividualCI', 'PullRequest', 'Schedule'],
          [true, true, true, true],
          [2, 2, 2, 2],
          [true, true, true, false],
        ],
        an: true,
      },
      {
        args: [
          ['refs/pull/21/merge', 'refs/heads/feature/db', 'refs/heads/main', 'refs/heads/main'],
          ['PullRequest', 'IndividualCI', 'IndividualCI', 'IndividualCI'],
          [true, false, true, true],
          [1, 0, 127, 0],
          [false, true, true, true],
        ],
        an: true,
      },
      {
        args: [
          ['refs/pull/9/merge', 'refs/heads/main', 'refs/heads/main', 'refs/heads/main'],
          ['PullRequest', 'IndividualCI', 'IndividualCI', 'Manual'],
          [true, true, true, true],
          [0, 2, 2, -1],
          [false, true, false, true],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Treats plan exit code 2 as a failure instead of changes detected', 'Coi mã thoát 2 của plan là lỗi thay vì có thay đổi'],
        ma: 'function evaluateIacPipeline(branches, reasons, validateOk, planCodes, approved) {\n  const out = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (!validateOk[i] || planCodes[i] !== 0) out.push(\'FAILED\');\n    else if (branches[i] !== \'refs/heads/main\' || reasons[i] === \'PullRequest\') out.push(\'SKIPPED\');\n    else out.push(approved[i] ? \'APPLIED\' : \'WAITING_APPROVAL\');\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Uses substring match for main branch instead of exact refs/heads/main', 'Kiểm chuỗi con main thay vì so khớp đúng refs/heads/main'],
        ma: 'function evaluateIacPipeline(branches, reasons, validateOk, planCodes, approved) {\n  const out = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (!validateOk[i] || (planCodes[i] !== 0 && planCodes[i] !== 2)) out.push(\'FAILED\');\n    else if (!branches[i].includes(\'main\') || reasons[i] === \'PullRequest\' || planCodes[i] === 0) out.push(\'SKIPPED\');\n    else out.push(approved[i] ? \'APPLIED\' : \'WAITING_APPROVAL\');\n  }\n  return out;\n}\n',
      },
      {
        ten: ['Does not skip Apply when plan exit code is 0 (no changes)', 'Không bỏ qua Apply khi mã thoát plan là 0 (không có thay đổi)'],
        ma: 'function evaluateIacPipeline(branches, reasons, validateOk, planCodes, approved) {\n  const out = [];\n  for (let i = 0; i < branches.length; i++) {\n    if (!validateOk[i] || (planCodes[i] !== 0 && planCodes[i] !== 2)) out.push(\'FAILED\');\n    else if (branches[i] !== \'refs/heads/main\' || reasons[i] === \'PullRequest\') out.push(\'SKIPPED\');\n    else out.push(approved[i] ? \'APPLIED\' : \'WAITING_APPROVAL\');\n  }\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Evaluate Azure Policy assignments on LabFlow resources',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'evaluateAzurePolicies',
    kieu: '(string[][] resources, string[][] assignments) -> string[]',
    kn: ['hierarchy matching', 'policy evaluation', 'precedence'],
    en: '<p>Azure Policy checks every LabFlow resource request at ARM whether it comes from Terraform, Bicep, CLI, or the portal. Policy assignments inherit down the scope hierarchy (subscription to resource group to resource), may exclude a subtree with <code>notScope</code>, and combine an <code>effect</code> (<code>deny</code> or <code>audit</code>) with an <code>enforcementMode</code> (<code>Default</code> or <code>DoNotEnforce</code>).</p><p>This is a simplified model of Azure Policy evaluation: real Azure Policy also supports initiatives, parameters, multiple <code>notScopes</code>, property aliases, case-insensitive matching for scopes/resource IDs and <code>equals</code> conditions, and other effects such as <code>modify</code> and <code>append</code>; and <code>DoNotEnforce</code> does not trigger the effect or log an Activity Log audit event like <code>effect: "audit"</code>.</p><p>You are given:</p><ul><li><code>resources</code>: each item is <code>[resourcePath, resourceType, ownerTag, allowBlobPublicAccess]</code>, where <code>resourcePath</code> is a <code>/</code>-separated path without a trailing <code>/</code> (for example, <code>/subscriptions/sub1/resourceGroups/rg-dev/st01</code>), <code>ownerTag</code> is <code>""</code> if missing, and <code>allowBlobPublicAccess</code> is <code>"true"</code> or <code>"false"</code>.</li><li><code>assignments</code>: each item is <code>[ruleName, scope, notScope, effect, enforcementMode]</code>, where <code>ruleName</code> is <code>REQUIRE_OWNER_TAG</code> or <code>NO_PUBLIC_BLOB</code>, <code>scope</code> is non-empty without a trailing <code>/</code>, <code>notScope</code> is a path without a trailing <code>/</code> or <code>""</code>, <code>effect</code> is <code>deny</code> or <code>audit</code>, and <code>enforcementMode</code> is <code>Default</code> or <code>DoNotEnforce</code>.</li></ul><p>Evaluate each resource using these rules:</p><ul><li><strong>Scope coverage</strong>: path <code>base</code> covers <code>resourcePath</code> if and only if <code>resourcePath === base</code> or <code>resourcePath</code> starts with <code>base + "/"</code>. An assignment applies to a resource if <code>scope</code> covers <code>resourcePath</code> and (<code>notScope === ""</code> or <code>notScope</code> does <strong>not</strong> cover <code>resourcePath</code>).</li><li><strong>Rule trigger</strong>: <code>REQUIRE_OWNER_TAG</code> triggers when <code>ownerTag === ""</code>; <code>NO_PUBLIC_BLOB</code> triggers when <code>resourceType === "Microsoft.Storage/storageAccounts"</code> and <code>allowBlobPublicAccess === "true"</code>.</li><li><strong>Verdict</strong>: a triggered applicable assignment yields <code>DENY</code> when <code>effect === "deny"</code> and <code>enforcementMode === "Default"</code>, and <code>AUDIT</code> otherwise (when <code>effect === "audit"</code>, or when <code>enforcementMode === "DoNotEnforce"</code>). Here, <code>AUDIT</code> only means the request is allowed through while the resource is flagged as non-compliant; in real Azure Policy, <code>DoNotEnforce</code> does not trigger the policy effect and does not write an audit event to the Activity Log the way <code>effect: "audit"</code> does.</li><li><strong>Precedence</strong>: across all assignments for a resource, <code>DENY</code> overrides <code>AUDIT</code>, which overrides <code>ALLOW</code>.</li></ul><p>Return an array of verdicts (<code>DENY</code>, <code>AUDIT</code>, or <code>ALLOW</code>) aligned with <code>resources</code>.</p>',
    vi: '<p>Azure Policy kiểm mọi yêu cầu tạo hoặc sửa tài nguyên LabFlow ngay ở ARM bất kể đi từ Terraform, Bicep, CLI hay portal. Bản gán chính sách (assignment) kế thừa xuống dưới theo cây phạm vi (subscription tới resource group tới tài nguyên), có thể loại trừ một nhánh bằng <code>notScope</code>, và kết hợp <code>effect</code> (<code>deny</code> hoặc <code>audit</code>) với <code>enforcementMode</code> (<code>Default</code> hoặc <code>DoNotEnforce</code>).</p><p>Đây là mô hình rút gọn của cách Azure Policy đánh giá: Azure Policy thật còn có initiative, tham số, nhiều <code>notScopes</code>, alias thuộc tính, so khớp không phân biệt hoa thường cho resource ID/scope và điều kiện <code>equals</code>, cùng các hiệu ứng khác như <code>modify</code> hay <code>append</code>; đồng thời <code>DoNotEnforce</code> không kích hoạt effect và không ghi sự kiện audit vào Activity Log như hiệu ứng <code>audit</code>.</p><p>Bạn nhận hai danh sách:</p><ul><li><code>resources</code>: mỗi phần tử là <code>[resourcePath, resourceType, ownerTag, allowBlobPublicAccess]</code>, trong đó <code>resourcePath</code> là đường dẫn phân tách bởi <code>/</code> không có <code>/</code> ở cuối (ví dụ <code>/subscriptions/sub1/resourceGroups/rg-dev/st01</code>), <code>ownerTag</code> là <code>""</code> nếu thiếu, và <code>allowBlobPublicAccess</code> là <code>"true"</code> hoặc <code>"false"</code>.</li><li><code>assignments</code>: mỗi phần tử là <code>[ruleName, scope, notScope, effect, enforcementMode]</code>, trong đó <code>ruleName</code> là <code>REQUIRE_OWNER_TAG</code> hoặc <code>NO_PUBLIC_BLOB</code>, <code>scope</code> khác rỗng và không có <code>/</code> ở cuối, <code>notScope</code> là đường dẫn không có <code>/</code> ở cuối hoặc <code>""</code>, <code>effect</code> là <code>deny</code> hoặc <code>audit</code>, và <code>enforcementMode</code> là <code>Default</code> hoặc <code>DoNotEnforce</code>.</li></ul><p>Đánh giá từng tài nguyên theo các luật sau:</p><ul><li><strong>Phạm vi phủ</strong>: đường dẫn <code>base</code> phủ <code>resourcePath</code> khi và chỉ khi <code>resourcePath === base</code> hoặc <code>resourcePath</code> bắt đầu bằng <code>base + "/"</code>. Một bản gán áp lên tài nguyên khi <code>scope</code> phủ <code>resourcePath</code> và (<code>notScope === ""</code> hoặc <code>notScope</code> <strong>không</strong> phủ <code>resourcePath</code>).</li><li><strong>Điều kiện khớp luật</strong>: <code>REQUIRE_OWNER_TAG</code> khớp khi <code>ownerTag === ""</code>; <code>NO_PUBLIC_BLOB</code> khớp khi <code>resourceType === "Microsoft.Storage/storageAccounts"</code> và <code>allowBlobPublicAccess === "true"</code>.</li><li><strong>Kết luận từng bản gán</strong>: bản gán áp dụng được và khớp luật cho ra <code>DENY</code> khi <code>effect === "deny"</code> và <code>enforcementMode === "Default"</code>, còn lại cho ra <code>AUDIT</code> (khi <code>effect === "audit"</code>, hoặc khi <code>enforcementMode === "DoNotEnforce"</code>). Lưu ý <code>AUDIT</code> ở đây chỉ nghĩa là yêu cầu được cho qua nhưng tài nguyên bị đánh dấu không tuân thủ (non-compliant); trên Azure Policy thật, <code>DoNotEnforce</code> không kích hoạt effect và không ghi sự kiện audit vào Activity Log như effect <code>audit</code>.</li><li><strong>Độ ưu tiên</strong>: xét mọi bản gán cho một tài nguyên, <code>DENY</code> thắng <code>AUDIT</code>, và <code>AUDIT</code> thắng <code>ALLOW</code>.</li></ul><p>Trả về mảng kết luận (<code>DENY</code>, <code>AUDIT</code>, hoặc <code>ALLOW</code>) theo đúng thứ tự của <code>resources</code>.</p>',
    yc: [
      ['If <code>resources</code> is empty, return <code>[]</code>. If <code>assignments</code> is empty, return <code>"ALLOW"</code> for every resource.', 'Nếu <code>resources</code> rỗng, trả về <code>[]</code>. Nếu <code>assignments</code> rỗng, trả về <code>"ALLOW"</code> cho mọi tài nguyên.'],
      ['Match scopes on full path segments: <code>/subscriptions/sub1/resourceGroups/rg-dev</code> does <strong>not</strong> cover <code>/subscriptions/sub1/resourceGroups/rg-dev2/st01</code>.', 'So phạm vi theo trọn đoạn đường dẫn: <code>/subscriptions/sub1/resourceGroups/rg-dev</code> <strong>không</strong> phủ <code>/subscriptions/sub1/resourceGroups/rg-dev2/st01</code>.'],
      ['All string comparisons in this exercise are exact and case-sensitive (a simplification of the problem: real Azure ARM resource IDs/scopes and Azure Policy conditions such as <code>equals</code> are case-insensitive), and assignment order must not change the final verdict.', 'Mọi phép so chuỗi trong bài đều chính xác và phân biệt hoa thường (đây là rút gọn của đề: Azure thật không phân biệt hoa thường với resource ID/scope, và điều kiện policy như <code>equals</code> cũng vậy), và thứ tự liệt kê bản gán không được làm đổi kết luận cuối.'],
    ],
    goiY: [
      ['Write a small helper <code>covers(base, path)</code> that returns <code>path === base || path.startsWith(base + "/")</code>, and reuse it for both <code>scope</code> and <code>notScope</code>.', 'Viết hàm phụ <code>covers(base, path)</code> trả về <code>path === base || path.startsWith(base + "/")</code>, dùng chung cho cả <code>scope</code> lẫn <code>notScope</code>.'],
      ['For each resource, track two booleans <code>denied</code> and <code>audited</code> across all assignments instead of overwriting a single verdict string.', 'Với mỗi tài nguyên, giữ hai cờ <code>denied</code> và <code>audited</code> qua mọi bản gán thay vì ghi đè một biến chuỗi kết quả.'],
      ['Remember that <code>NO_PUBLIC_BLOB</code> only triggers on <code>Microsoft.Storage/storageAccounts</code>, and a <code>deny</code> policy with <code>DoNotEnforce</code> returns <code>AUDIT</code> (meaning allowed but flagged non-compliant — unlike real effect <code>audit</code>, <code>DoNotEnforce</code> does not trigger the effect or log an Activity Log audit event), not <code>DENY</code>.', 'Nhớ rằng <code>NO_PUBLIC_BLOB</code> chỉ khớp với <code>Microsoft.Storage/storageAccounts</code>, còn policy <code>deny</code> ở chế độ <code>DoNotEnforce</code> trả về <code>AUDIT</code> (chỉ nghĩa là cho qua và đánh dấu không tuân thủ — khác effect <code>audit</code> thật, <code>DoNotEnforce</code> không kích hoạt effect và không ghi sự kiện audit vào Activity Log) chứ không ra <code>DENY</code>.'],
    ],
    loi: [
      ['Using <code>resourcePath.startsWith(scope)</code> without checking for <code>"/"</code>, which falsely applies an <code>rg-dev</code> assignment to <code>rg-dev2</code>.', 'Dùng <code>resourcePath.startsWith(scope)</code> mà không kiểm dấu <code>"/"</code>, làm gán ở <code>rg-dev</code> áp nhầm sang <code>rg-dev2</code>.'],
      ['Ignoring <code>enforcementMode === "DoNotEnforce"</code> and returning <code>DENY</code> even when the assignment is being rolled out in test mode.', 'Bỏ qua <code>enforcementMode === "DoNotEnforce"</code> và trả <code>DENY</code> ngay cả khi chính sách đang bật chế độ thử nghiệm.'],
      ['Overwriting <code>DENY</code> with a later <code>AUDIT</code> assignment instead of keeping <code>DENY</code> as the highest priority.', 'Ghi đè <code>DENY</code> bằng một bản gán <code>AUDIT</code> đứng sau thay vì giữ <code>DENY</code> ở mức ưu tiên cao nhất.'],
    ],
    gt: [
      'When a Terraform apply fails with a 403 policy error or when rolling out a new guardrail with DoNotEnforce, tracing scope inheritance, notScopes, and effect precedence tells you which assignment actually blocked or flagged the resource.',
      'Khi lệnh terraform apply báo lỗi 403 do policy hoặc lúc thử nghiệm luật mới bằng DoNotEnforce, lần theo kế thừa phạm vi, notScopes và độ ưu tiên hiệu ứng giúp bạn biết đúng bản gán nào đã chặn hay chỉ ghi nhận tài nguyên không tuân thủ.',
    ],
    tns: [
      tn('Azure Policy assignment', 'bản gán chính sách Azure'),
      tn('enforcement mode', 'chế độ thực thi'),
      tn('scope exclusion (notScope)', 'phạm vi loại trừ'),
    ],
    dau: '/** Returns DENY, AUDIT, or ALLOW for each resource based on matching policy assignments */\nfunction evaluateAzurePolicies(resources, assignments) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function evaluateAzurePolicies(resources, assignments) {\n  function covers(base, path) {\n    return path === base || path.startsWith(base + \'/\');\n  }\n  const out = [];\n  for (let i = 0; i < resources.length; i++) {\n    const [path, type, ownerTag, publicBlob] = resources[i];\n    let denied = false;\n    let audited = false;\n    for (let j = 0; j < assignments.length; j++) {\n      const [rule, scope, notScope, effect, mode] = assignments[j];\n      if (!covers(scope, path)) continue;\n      if (notScope !== \'\' && covers(notScope, path)) continue;\n      const violated = (rule === \'REQUIRE_OWNER_TAG\' && ownerTag === \'\')\n        || (rule === \'NO_PUBLIC_BLOB\' && type === \'Microsoft.Storage/storageAccounts\' && publicBlob === \'true\');\n      if (!violated) continue;\n      if (effect === \'deny\' && mode === \'Default\') denied = true;\n      else audited = true;\n    }\n    out.push(denied ? \'DENY\' : (audited ? \'AUDIT\' : \'ALLOW\'));\n  }\n  return out;\n}\n',
    cases: [
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-labflow-dev/st01', 'Microsoft.Storage/storageAccounts', 'platform-team', 'false'],
            ['/subscriptions/sub1/resourceGroups/rg-labflow-dev/st02', 'Microsoft.Storage/storageAccounts', 'platform-team', 'true'],
            ['/subscriptions/sub1/resourceGroups/rg-labflow-dev/plan01', 'Microsoft.Web/serverfarms', '', 'false'],
          ],
          [
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1', '', 'deny', 'Default'],
            ['NO_PUBLIC_BLOB', '/subscriptions/sub1', '', 'deny', 'Default'],
          ],
        ],
      },
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-labflow-dev/plan01', 'Microsoft.Web/serverfarms', '', 'false'],
            ['/subscriptions/sub1/resourceGroups/rg-labflow-dev/st02', 'Microsoft.Storage/storageAccounts', 'platform-team', 'true'],
          ],
          [
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1', '', 'deny', 'DoNotEnforce'],
            ['NO_PUBLIC_BLOB', '/subscriptions/sub1', '', 'audit', 'Default'],
          ],
        ],
      },
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-labflow-sandbox/st01', 'Microsoft.Storage/storageAccounts', '', 'false'],
            ['/subscriptions/sub1/resourceGroups/rg-labflow-dev/st02', 'Microsoft.Storage/storageAccounts', '', 'false'],
          ],
          [
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1', '/subscriptions/sub1/resourceGroups/rg-labflow-sandbox', 'deny', 'Default'],
          ],
        ],
      },
      {
        args: [
          [],
          [['REQUIRE_OWNER_TAG', '/subscriptions/sub1', '', 'deny', 'Default']],
        ],
        an: true,
      },
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-dev/st01', 'Microsoft.Storage/storageAccounts', '', 'true'],
            ['/subscriptions/sub1/resourceGroups/rg-dev/plan01', 'Microsoft.Web/serverfarms', '', 'false'],
          ],
          [],
        ],
        an: true,
      },
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-dev2/st01', 'Microsoft.Storage/storageAccounts', '', 'false'],
            ['/subscriptions/sub1/resourceGroups/rg-dev/st01', 'Microsoft.Storage/storageAccounts', '', 'false'],
            ['/subscriptions/sub1/resourceGroups/rg-dev-temp/st02', 'Microsoft.Storage/storageAccounts', 'ops-team', 'true'],
          ],
          [
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1/resourceGroups/rg-dev', '', 'deny', 'Default'],
            ['NO_PUBLIC_BLOB', '/subscriptions/sub1', '/subscriptions/sub1/resourceGroups/rg-dev', 'deny', 'Default'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-prod/st01', 'Microsoft.Storage/storageAccounts', '', 'true'],
            ['/subscriptions/sub1/resourceGroups/rg-prod/plan01', 'Microsoft.Web/serverfarms', 'ops-team', 'true'],
            ['/subscriptions/sub1/resourceGroups/rg-prod/st-exempt', 'Microsoft.Storage/storageAccounts', '', 'false'],
          ],
          [
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1/resourceGroups/rg-prod', '/subscriptions/sub1/resourceGroups/rg-prod/st-exempt', 'deny', 'Default'],
            ['NO_PUBLIC_BLOB', '/subscriptions/sub1/resourceGroups/rg-prod', '', 'audit', 'Default'],
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1/resourceGroups/rg-prod/st-exempt', '/subscriptions/sub1/resourceGroups/rg-prod/st-exempt', 'deny', 'Default'],
          ],
        ],
        an: true,
      },
      {
        args: [
          [
            ['/subscriptions/sub1/resourceGroups/rg-staging/st01', 'Microsoft.Storage/storageAccounts', '', 'true'],
            ['/subscriptions/sub1/resourceGroups/rg-staging/kv01', 'Microsoft.KeyVault/vaults', '', 'false'],
          ],
          [
            ['REQUIRE_OWNER_TAG', '/subscriptions/sub1', '', 'audit', 'DoNotEnforce'],
            ['NO_PUBLIC_BLOB', '/subscriptions/sub1/resourceGroups/rg-staging/st01', '', 'deny', 'Default'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses startsWith without checking path segment boundaries', 'Dùng startsWith mà không kiểm ranh giới dấu gạch chéo'],
        ma: 'function evaluateAzurePolicies(resources, assignments) {\n  return resources.map(([path, type, ownerTag, publicBlob]) => {\n    let denied = false, audited = false;\n    for (const [rule, scope, notScope, effect, mode] of assignments) {\n      if (!path.startsWith(scope)) continue;\n      if (notScope && path.startsWith(notScope)) continue;\n      const violated = (rule === \'REQUIRE_OWNER_TAG\' && ownerTag === \'\') || (rule === \'NO_PUBLIC_BLOB\' && type === \'Microsoft.Storage/storageAccounts\' && publicBlob === \'true\');\n      if (!violated) continue;\n      if (effect === \'deny\' && mode === \'Default\') denied = true;\n      else audited = true;\n    }\n    return denied ? \'DENY\' : (audited ? \'AUDIT\' : \'ALLOW\');\n  });\n}\n',
      },
      {
        ten: ['Ignores DoNotEnforce and blocks whenever effect is deny', 'Bỏ qua DoNotEnforce và chặn luôn hễ effect là deny'],
        ma: 'function evaluateAzurePolicies(resources, assignments) {\n  const covers = (b, p) => p === b || p.startsWith(b + \'/\');\n  return resources.map(([path, type, ownerTag, publicBlob]) => {\n    let denied = false, audited = false;\n    for (const [rule, scope, notScope, effect] of assignments) {\n      if (!covers(scope, path)) continue;\n      if (notScope && covers(notScope, path)) continue;\n      const violated = (rule === \'REQUIRE_OWNER_TAG\' && ownerTag === \'\') || (rule === \'NO_PUBLIC_BLOB\' && type === \'Microsoft.Storage/storageAccounts\' && publicBlob === \'true\');\n      if (!violated) continue;\n      if (effect === \'deny\') denied = true;\n      else audited = true;\n    }\n    return denied ? \'DENY\' : (audited ? \'AUDIT\' : \'ALLOW\');\n  });\n}\n',
      },
      {
        ten: ['Lets a later AUDIT assignment overwrite an earlier DENY verdict', 'Để bản gán AUDIT đứng sau ghi đè kết luận DENY trước đó'],
        ma: 'function evaluateAzurePolicies(resources, assignments) {\n  const covers = (b, p) => p === b || p.startsWith(b + \'/\');\n  return resources.map(([path, type, ownerTag, publicBlob]) => {\n    let verdict = \'ALLOW\';\n    for (const [rule, scope, notScope, effect, mode] of assignments) {\n      if (!covers(scope, path)) continue;\n      if (notScope && covers(notScope, path)) continue;\n      const violated = (rule === \'REQUIRE_OWNER_TAG\' && ownerTag === \'\') || (rule === \'NO_PUBLIC_BLOB\' && type === \'Microsoft.Storage/storageAccounts\' && publicBlob === \'true\');\n      if (!violated) continue;\n      verdict = (effect === \'deny\' && mode === \'Default\') ? \'DENY\' : \'AUDIT\';\n    }\n    return verdict;\n  });\n}\n',
      },
    ],
  }),
]);
