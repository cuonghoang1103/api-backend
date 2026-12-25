/** Azure DevOps 10.2 — Terraform azurerm & state trên Blob: kiểm cấu hình backend trước khi commit và mô phỏng khoá state theo -lock-timeout. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-10-2-terraform-azurerm', '10.2 Terraform azurerm and remote state', [
  bai({
    ten: 'Catch unsafe azurerm backend settings',
    kho: 'EASY',
    phut: 10,
    ham: 'auditBackendConfig',
    kieu: '(string[][] entries) -> string[]',
    kn: ['validation', 'string matching', 'security checks'],
    en: '<p>LabFlow stores Terraform remote state in Azure Blob Storage (<code>rg-tfstate</code>, container <code>tfstate</code>). Before committing a merged backend configuration (<code>versions.tf</code> plus an environment <code>backend.hcl</code>), your pre-commit checker inspects <code>entries</code>, where each item is <code>[settingName, settingValue]</code> with whitespace already trimmed.</p><p>This is a simplified model of a pre-commit backend linter: real Terraform also reads <code>ARM_*</code> environment variables and validates Azure resource names during <code>terraform init</code>. Return all issue codes triggered by <code>entries</code>, each at most once, in this exact order:</p><ul><li><code>INLINE_SECRET</code>: any entry has <code>settingName</code> equal to <code>access_key</code>, <code>sas_token</code>, or <code>client_secret</code> with a non-empty <code>settingValue</code>.</li><li><code>NO_AZUREAD_AUTH</code>: <code>use_azuread_auth</code> is missing, or its value is not <code>true</code>.</li><li><code>PLACEHOLDER_VALUE</code>: any entry has a <code>settingValue</code> containing <code>&lt;</code> or <code>&gt;</code> (for example, <code>sttfstate&lt;your-suffix&gt;</code>).</li><li><code>GENERIC_KEY</code>: <code>key</code> is missing, or its value has no <code>/</code>, starts with <code>/</code>, or ends with <code>/</code> (for example, <code>terraform.tfstate</code> risks two environments overwriting each other’s state, while <code>labflow/dev/terraform.tfstate</code> is scoped).</li></ul>',
    vi: '<p>LabFlow cất remote state của Terraform trên Azure Blob Storage (<code>rg-tfstate</code>, container <code>tfstate</code>). Trước khi commit cấu hình backend đã gộp (<code>versions.tf</code> cùng tệp <code>backend.hcl</code> của một môi trường), công cụ kiểm tra trước commit quét mảng <code>entries</code>, trong đó mỗi phần tử là <code>[settingName, settingValue]</code> đã cắt khoảng trắng thừa.</p><p>Đây là mô hình rút gọn của bộ kiểm backend trước commit: Terraform thật còn đọc biến môi trường <code>ARM_*</code> và kiểm tra tên tài nguyên Azure lúc chạy <code>terraform init</code>. Trả về mọi mã lỗi mà <code>entries</code> vi phạm, mỗi mã nhiều nhất một lần, theo đúng thứ tự sau:</p><ul><li><code>INLINE_SECRET</code>: có mục mang <code>settingName</code> là <code>access_key</code>, <code>sas_token</code>, hoặc <code>client_secret</code> với <code>settingValue</code> khác rỗng.</li><li><code>NO_AZUREAD_AUTH</code>: thiếu mục <code>use_azuread_auth</code>, hoặc giá trị của nó không phải <code>true</code>.</li><li><code>PLACEHOLDER_VALUE</code>: có mục mang <code>settingValue</code> chứa ký tự <code>&lt;</code> hoặc <code>&gt;</code> (ví dụ <code>sttfstate&lt;your-suffix&gt;</code>).</li><li><code>GENERIC_KEY</code>: thiếu mục <code>key</code>, hoặc giá trị của nó không chứa <code>/</code>, bắt đầu bằng <code>/</code>, hoặc kết thúc bằng <code>/</code> (ví dụ <code>terraform.tfstate</code> dễ làm hai môi trường ghi đè state của nhau, còn <code>labflow/dev/terraform.tfstate</code> đã tách rõ).</li></ul>',
    yc: [
      ['Each <code>settingName</code> appears at most once in <code>entries</code>. All setting names and values are case-sensitive.', 'Mỗi <code>settingName</code> xuất hiện nhiều nhất một lần trong <code>entries</code>. Mọi tên tham số và giá trị đều phân biệt chữ hoa chữ thường.'],
      ['If <code>entries</code> is empty, both <code>use_azuread_auth</code> and <code>key</code> are missing, so return <code>["NO_AZUREAD_AUTH", "GENERIC_KEY"]</code>.', 'Nếu <code>entries</code> rỗng, cả <code>use_azuread_auth</code> lẫn <code>key</code> đều thiếu nên trả về <code>["NO_AZUREAD_AUTH", "GENERIC_KEY"]</code>.'],
      ['A single entry can trigger more than one rule (for example, <code>["access_key", "&lt;demo&gt;"]</code> triggers both <code>INLINE_SECRET</code> and <code>PLACEHOLDER_VALUE</code>), and an empty value on a secret key does not trigger <code>INLINE_SECRET</code>.', 'Một mục có thể vi phạm nhiều luật cùng lúc (ví dụ <code>["access_key", "&lt;demo&gt;"]</code> kích cả <code>INLINE_SECRET</code> lẫn <code>PLACEHOLDER_VALUE</code>), và giá trị rỗng trên khoá bí mật không tính là <code>INLINE_SECRET</code>.'],
    ],
    goiY: [
      ['Track four booleans (or flags) as you scan <code>entries</code> once: whether a non-empty inline secret was seen, whether <code>use_azuread_auth</code> is <code>"true"</code>, whether any placeholder character was seen, and whether <code>key</code> is valid.', 'Theo dõi bốn cờ đúng/sai khi duyệt <code>entries</code> một lượt: có thấy bí mật khác rỗng không, <code>use_azuread_auth</code> có bằng <code>"true"</code> không, có thấy ký tự placeholder không, và <code>key</code> có hợp lệ không.'],
      ['A <code>key</code> value is valid only when it contains <code>/</code>, does not start with <code>/</code>, and does not end with <code>/</code>.', 'Giá trị <code>key</code> chỉ hợp lệ khi có chứa <code>/</code>, không bắt đầu bằng <code>/</code>, và không kết thúc bằng <code>/</code>.'],
      ['Build the result array at the end by checking the four flags in the exact required order so duplicates are impossible.', 'Cuối hàm mới dựng mảng kết quả bằng cách kiểm bốn cờ theo đúng thứ tự yêu cầu để không bao giờ bị trùng mã lỗi.'],
    ],
    loi: [
      ['Checking only <code>access_key</code> and forgetting <code>sas_token</code> or <code>client_secret</code>.', 'Chỉ kiểm <code>access_key</code> mà quên <code>sas_token</code> hoặc <code>client_secret</code>.'],
      ['Flagging <code>NO_AZUREAD_AUTH</code> only when <code>use_azuread_auth</code> is <code>"false"</code>, missing the case where it is omitted completely or written in uppercase.', 'Chỉ báo <code>NO_AZUREAD_AUTH</code> khi <code>use_azuread_auth</code> là <code>"false"</code>, bỏ sót trường hợp thiếu hẳn tham số hoặc viết hoa.'],
      ['Checking only <code>key.includes("/")</code> without rejecting leading or trailing slashes such as <code>"/terraform.tfstate"</code> or <code>"labflow/dev/"</code>.', 'Chỉ kiểm <code>key.includes("/")</code> mà không loại dấu gạch chéo ở đầu hoặc cuối như <code>"/terraform.tfstate"</code> hay <code>"labflow/dev/"</code>.'],
    ],
    gt: [
      'Running a quick backend check before commit catches leaked storage keys, unreplaced placeholders, and shared state keys before they enter Git history or overwrite another environment.',
      'Chạy bước kiểm nhanh cấu hình backend trước khi commit giúp chặn khoá tài khoản bị dán nhầm, placeholder chưa thay, và key state dùng chung trước khi chúng lọt vào Git hay đè state môi trường khác.',
    ],
    tns: [
      tn('remote backend', 'backend lưu state từ xa'),
      tn('Entra ID authentication', 'xác thực Microsoft Entra ID'),
      tn('partial configuration', 'cấu hình từng phần'),
    ],
    dau: '/** entries[i] = [settingName, settingValue]. Returns issue codes in canonical order */\nfunction auditBackendConfig(entries) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function auditBackendConfig(entries) {\n  const secretKeys = new Set([\'access_key\', \'sas_token\', \'client_secret\']);\n  let inlineSecret = false;\n  let azureAdOk = false;\n  let placeholder = false;\n  let keyOk = false;\n  for (let i = 0; i < entries.length; i++) {\n    const name = entries[i][0];\n    const value = entries[i][1];\n    if (secretKeys.has(name) && value !== \'\') inlineSecret = true;\n    if (name === \'use_azuread_auth\' && value === \'true\') azureAdOk = true;\n    if (value.includes(\'<\') || value.includes(\'>\')) placeholder = true;\n    if (name === \'key\' && value.includes(\'/\') && !value.startsWith(\'/\') && !value.endsWith(\'/\')) {\n      keyOk = true;\n    }\n  }\n  const issues = [];\n  if (inlineSecret) issues.push(\'INLINE_SECRET\');\n  if (!azureAdOk) issues.push(\'NO_AZUREAD_AUTH\');\n  if (placeholder) issues.push(\'PLACEHOLDER_VALUE\');\n  if (!keyOk) issues.push(\'GENERIC_KEY\');\n  return issues;\n}\n',
    cases: [
      {
        args: [[
          ['resource_group_name', 'rg-tfstate'],
          ['storage_account_name', 'sttfstate4821'],
          ['container_name', 'tfstate'],
          ['key', 'labflow/dev/terraform.tfstate'],
          ['use_azuread_auth', 'true'],
        ]],
      },
      {
        args: [[
          ['resource_group_name', 'rg-tfstate'],
          ['storage_account_name', 'sttfstate4821'],
          ['container_name', 'tfstate'],
          ['key', 'terraform.tfstate'],
          ['access_key', 'DEMO-KEY-ONLY'],
        ]],
      },
      {
        args: [[
          ['storage_account_name', 'sttfstate<your-suffix>'],
          ['tenant_id', '<your-tenant-id>'],
          ['key', 'labflow/prod/terraform.tfstate'],
          ['use_azuread_auth', 'true'],
        ]],
      },
      { args: [[]], an: true },
      {
        args: [[
          ['use_azuread_auth', 'TRUE'],
          ['sas_token', 'DEMO-SAS-ONLY'],
          ['key', '/terraform.tfstate'],
        ]],
        an: true,
      },
      {
        args: [[
          ['use_azuread_auth', 'true'],
          ['access_key', ''],
          ['client_secret', ''],
          ['key', 'labflow/dev/'],
        ]],
        an: true,
      },
      {
        args: [[
          ['use_azuread_auth', 'false'],
          ['client_secret', '<demo-placeholder>'],
          ['key', 'labflow/staging/terraform.tfstate'],
        ]],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Checks only access_key and misses sas_token and client_secret', 'Chỉ kiểm access_key mà bỏ sót sas_token và client_secret'],
        ma: 'function auditBackendConfig(entries) {\n  let inlineSecret = false, azureAdOk = false, placeholder = false, keyOk = false;\n  for (const [name, value] of entries) {\n    if (name === \'access_key\' && value !== \'\') inlineSecret = true;\n    if (name === \'use_azuread_auth\' && value === \'true\') azureAdOk = true;\n    if (value.includes(\'<\') || value.includes(\'>\')) placeholder = true;\n    if (name === \'key\' && value.includes(\'/\') && !value.startsWith(\'/\') && !value.endsWith(\'/\')) keyOk = true;\n  }\n  const out = [];\n  if (inlineSecret) out.push(\'INLINE_SECRET\');\n  if (!azureAdOk) out.push(\'NO_AZUREAD_AUTH\');\n  if (placeholder) out.push(\'PLACEHOLDER_VALUE\');\n  if (!keyOk) out.push(\'GENERIC_KEY\');\n  return out;\n}\n',
      },
      {
        ten: ['Flags NO_AZUREAD_AUTH only when use_azuread_auth is explicitly false', 'Chỉ báo NO_AZUREAD_AUTH khi use_azuread_auth ghi rõ là false'],
        ma: 'function auditBackendConfig(entries) {\n  const secretKeys = new Set([\'access_key\', \'sas_token\', \'client_secret\']);\n  let inlineSecret = false, badAuth = false, placeholder = false, keyOk = false;\n  for (const [name, value] of entries) {\n    if (secretKeys.has(name) && value !== \'\') inlineSecret = true;\n    if (name === \'use_azuread_auth\' && value === \'false\') badAuth = true;\n    if (value.includes(\'<\') || value.includes(\'>\')) placeholder = true;\n    if (name === \'key\' && value.includes(\'/\') && !value.startsWith(\'/\') && !value.endsWith(\'/\')) keyOk = true;\n  }\n  const out = [];\n  if (inlineSecret) out.push(\'INLINE_SECRET\');\n  if (badAuth) out.push(\'NO_AZUREAD_AUTH\');\n  if (placeholder) out.push(\'PLACEHOLDER_VALUE\');\n  if (!keyOk) out.push(\'GENERIC_KEY\');\n  return out;\n}\n',
      },
      {
        ten: ['Accepts leading or trailing slashes in key', 'Chấp nhận dấu gạch chéo ở đầu hoặc cuối trong key'],
        ma: 'function auditBackendConfig(entries) {\n  const secretKeys = new Set([\'access_key\', \'sas_token\', \'client_secret\']);\n  let inlineSecret = false, azureAdOk = false, placeholder = false, keyOk = false;\n  for (const [name, value] of entries) {\n    if (secretKeys.has(name) && value !== \'\') inlineSecret = true;\n    if (name === \'use_azuread_auth\' && value === \'true\') azureAdOk = true;\n    if (value.includes(\'<\') || value.includes(\'>\')) placeholder = true;\n    if (name === \'key\' && value.includes(\'/\')) keyOk = true;\n  }\n  const out = [];\n  if (inlineSecret) out.push(\'INLINE_SECRET\');\n  if (!azureAdOk) out.push(\'NO_AZUREAD_AUTH\');\n  if (placeholder) out.push(\'PLACEHOLDER_VALUE\');\n  if (!keyOk) out.push(\'GENERIC_KEY\');\n  return out;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which Terraform runs acquire the state lock?',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'simulateStateLocks',
    kieu: '(string[] keys, int[] arrivals, int[] durations, int[] timeouts) -> int[]',
    kn: ['sorting', 'simulation', 'hash map'],
    en: '<p>In LabFlow, each environment keeps its Terraform state in its own Blob key (such as <code>labflow/dev/terraform.tfstate</code> and <code>labflow/prod/terraform.tfstate</code>). Before writing state, Terraform acquires a blob lease (lock) on that key; another run on the same key must wait up to its <code>-lock-timeout</code> or fail.</p><p>This is a simplified model of Terraform state locking on Azure Blob Storage: real Terraform acquires an infinite blob lease (a crashed run stays locked until <code>terraform force-unlock</code> or breaking the lease) and polls for the lease at intervals until <code>-lock-timeout</code> expires, so waiting runs can race. In this model, each state key has its own independent lock, and runs targeting the same key are served in first-come, first-served order.</p><p>Given parallel arrays of length <em>n</em> — <code>keys</code> (state blob key), <code>arrivals</code> (non-negative arrival second, <strong>not</strong> guaranteed sorted), <code>durations</code> (seconds held once acquired, at least 1), and <code>timeouts</code> (non-negative <code>-lock-timeout</code> in seconds) — process runs in ascending order of <code>arrivals[i]</code> (breaking ties by smaller original index <em>i</em>):</p><ul><li>A lock acquired at second <code>start</code> is held during <code>[start, start + durations[i])</code> and becomes free again at second <code>start + durations[i]</code>.</li><li>Let <code>freeAt</code> be when <code>keys[i]</code> is next free (<code>0</code> if never locked yet), and let <code>start = max(arrivals[i], freeAt)</code>.</li><li>If <code>start &lt;= arrivals[i] + timeouts[i]</code>, run <em>i</em> acquires the lock at <code>start</code> and updates <code>freeAt</code> for <code>keys[i]</code> to <code>start + durations[i]</code>.</li><li>Otherwise, run <em>i</em> times out with result <code>-1</code> and does <strong>not</strong> change <code>freeAt</code>.</li></ul><p>Return an integer array of length <em>n</em> aligned with the <strong>original input order</strong>, giving each run’s lock acquisition second or <code>-1</code>.</p>',
    vi: '<p>Trong LabFlow, mỗi môi trường giữ state Terraform ở một key Blob riêng (như <code>labflow/dev/terraform.tfstate</code> và <code>labflow/prod/terraform.tfstate</code>). Trước khi ghi state, Terraform lấy lease (khoá) trên đúng blob đó; lượt chạy khác chạm cùng key phải chờ tối đa bằng <code>-lock-timeout</code> rồi mới được lấy hoặc bị từ chối.</p><p>Đây là mô hình rút gọn của khoá state Terraform trên Azure Blob Storage: Terraform thật lấy lease vô thời hạn trên blob (lượt sập giữa chừng sẽ kẹt khoá tới khi chạy <code>terraform force-unlock</code> hoặc phá lease) và thăm dò lease theo chu kỳ cho tới hết <code>-lock-timeout</code> nên nhiều lượt chờ có thể tranh nhau. Trong mô hình này, mỗi state key có khoá riêng độc lập, và các lượt dùng cùng key được phục vụ theo thứ tự đến trước lấy trước.</p><p>Cho bốn mảng song song dài <em>n</em> — <code>keys</code> (key blob state), <code>arrivals</code> (giây đến không âm, <strong>không</strong> chắc đã sắp thứ tự), <code>durations</code> (số giây giữ khoá khi lấy được, ít nhất 1), và <code>timeouts</code> (<code>-lock-timeout</code> không âm tính bằng giây) — hãy xử lý các lượt theo <code>arrivals[i]</code> tăng dần (bằng nhau thì chỉ số gốc <em>i</em> nhỏ hơn đi trước):</p><ul><li>Khoá lấy ở giây <code>start</code> được giữ trong khoảng <code>[start, start + durations[i])</code> và trống trở lại đúng ở giây <code>start + durations[i]</code>.</li><li>Gọi <code>freeAt</code> là giây tiếp theo <code>keys[i]</code> trống (<code>0</code> nếu chưa từng bị khoá), và <code>start = max(arrivals[i], freeAt)</code>.</li><li>Nếu <code>start &lt;= arrivals[i] + timeouts[i]</code>, lượt <em>i</em> lấy được khoá ở giây <code>start</code> và cập nhật <code>freeAt</code> của <code>keys[i]</code> thành <code>start + durations[i]</code>.</li><li>Ngược lại, lượt <em>i</em> hết giờ chờ, nhận kết quả <code>-1</code> và <strong>không</strong> làm đổi <code>freeAt</code>.</li></ul><p>Trả về mảng số nguyên dài <em>n</em> theo đúng <strong>thứ tự đầu vào ban đầu</strong>, ghi giây lấy được khoá của từng lượt hoặc <code>-1</code>.</p>',
    yc: [
      ['If <code>keys</code> is empty, return <code>[]</code>.', 'Nếu <code>keys</code> rỗng, trả về <code>[]</code>.'],
      ['Locks are isolated per <code>keys[i]</code>: a lock on <code>labflow/dev/terraform.tfstate</code> never blocks <code>labflow/prod/terraform.tfstate</code>.', 'Khoá tách biệt theo từng <code>keys[i]</code>: khoá trên <code>labflow/dev/terraform.tfstate</code> không bao giờ chặn <code>labflow/prod/terraform.tfstate</code>.'],
      ['Acquiring at the exact release second (<code>arrivals[i] === freeAt</code> with <code>timeouts[i] === 0</code>) or at the exact deadline (<code>start === arrivals[i] + timeouts[i]</code>) succeeds.', 'Lấy khoá đúng giây vừa trả (<code>arrivals[i] === freeAt</code> với <code>timeouts[i] === 0</code>) hoặc đúng giây hết hạn chờ (<code>start === arrivals[i] + timeouts[i]</code>) đều thành công.'],
    ],
    goiY: [
      ['Create an array of indices <code>0..n - 1</code> and sort it by <code>arrivals[a] - arrivals[b] || a - b</code> so you do not lose the original positions.', 'Tạo mảng chỉ số <code>0..n - 1</code> rồi sắp theo <code>arrivals[a] - arrivals[b] || a - b</code> để không mất vị trí gốc.'],
      ['Keep a map <code>freeAtByKey</code> storing when each state key will next be free (defaulting to <code>0</code>).', 'Giữ một map <code>freeAtByKey</code> lưu thời điểm rảnh tiếp theo của từng state key (mặc định <code>0</code>).'],
      ['For each index <code>i</code> in sorted order, compute <code>start = Math.max(arrivals[i], freeAt)</code>; only update <code>freeAtByKey</code> when <code>start &lt;= arrivals[i] + timeouts[i]</code>.', 'Với mỗi chỉ số <code>i</code> theo thứ tự đã sắp, tính <code>start = Math.max(arrivals[i], freeAt)</code>; chỉ cập nhật <code>freeAtByKey</code> khi <code>start &lt;= arrivals[i] + timeouts[i]</code>.'],
    ],
    loi: [
      ['Using one global <code>freeAt</code> for all state keys, which makes a lock in dev block an unrelated apply in prod.', 'Dùng chung một biến <code>freeAt</code> cho mọi state key, làm khoá ở dev chặn luôn lệnh apply ở prod.'],
      ['Using <code>&lt;</code> instead of <code>&lt;=</code> on <code>start &lt;= arrivals[i] + timeouts[i]</code>, rejecting runs that acquire right at their timeout deadline or right as a lock releases.', 'Dùng <code>&lt;</code> thay vì <code>&lt;=</code> ở điều kiện <code>start &lt;= arrivals[i] + timeouts[i]</code>, từ chối nhầm lượt lấy khoá đúng hạn chờ hoặc đúng giây khoá vừa trả.'],
      ['Assuming <code>arrivals</code> is already sorted, or returning the results in sorted order instead of the original index order.', 'Tưởng <code>arrivals</code> đã sắp sẵn, hoặc trả kết quả theo thứ tự sau khi sắp thay vì thứ tự chỉ số ban đầu.'],
    ],
    gt: [
      'When two CI runs or engineers hit the same Terraform state blob, tuning -lock-timeout and separating state keys by environment decides whether jobs queue cleanly or fail with state lock errors.',
      'Khi hai lượt CI hoặc hai kỹ sư chạm cùng một blob state Terraform, chỉnh -lock-timeout và tách state key theo môi trường quyết định việc chạy có xếp hàng êm hay văng lỗi khoá state.',
    ],
    tns: [
      tn('state locking', 'khoá state'),
      tn('blob lease', 'khoá thuê (lease) trên blob'),
      tn('lock timeout', 'thời gian chờ khoá'),
    ],
    dau: '/** Returns lock acquisition second per run (in original index order), or -1 if timed out */\nfunction simulateStateLocks(keys, arrivals, durations, timeouts) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function simulateStateLocks(keys, arrivals, durations, timeouts) {\n  const n = keys.length;\n  const order = [];\n  for (let i = 0; i < n; i++) order.push(i);\n  order.sort((a, b) => (arrivals[a] - arrivals[b]) || (a - b));\n  const freeAtByKey = new Map();\n  const result = new Array(n).fill(-1);\n  for (let k = 0; k < n; k++) {\n    const i = order[k];\n    const key = keys[i];\n    const freeAt = freeAtByKey.get(key) || 0;\n    const start = arrivals[i] > freeAt ? arrivals[i] : freeAt;\n    if (start <= arrivals[i] + timeouts[i]) {\n      result[i] = start;\n      freeAtByKey.set(key, start + durations[i]);\n    }\n  }\n  return result;\n}\n',
    cases: [
      {
        args: [
          ['labflow/dev/terraform.tfstate', 'labflow/dev/terraform.tfstate', 'labflow/dev/terraform.tfstate'],
          [0, 1, 2],
          [4, 3, 3],
          [0, 0, 5],
        ],
      },
      {
        args: [
          ['labflow/dev/terraform.tfstate', 'labflow/prod/terraform.tfstate'],
          [0, 0],
          [10, 10],
          [0, 0],
        ],
      },
      {
        args: [
          ['labflow/dev/terraform.tfstate', 'labflow/dev/terraform.tfstate'],
          [5, 2],
          [4, 5],
          [2, 0],
        ],
      },
      { args: [[], [], [], []], an: true },
      {
        args: [
          ['labflow/dev/terraform.tfstate', 'labflow/dev/terraform.tfstate', 'labflow/dev/terraform.tfstate', 'labflow/dev/terraform.tfstate'],
          [0, 5, 6, 9],
          [5, 4, 3, 2],
          [0, 0, 2, 0],
        ],
        an: true,
      },
      {
        args: [
          ['labflow/prod/terraform.tfstate', 'labflow/prod/terraform.tfstate', 'labflow/prod/terraform.tfstate'],
          [10, 10, 10],
          [4, 3, 2],
          [0, 4, 6],
        ],
        an: true,
      },
      {
        args: [
          [
            'labflow/prod/terraform.tfstate',
            'labflow/dev/terraform.tfstate',
            'labflow/prod/terraform.tfstate',
            'labflow/dev/terraform.tfstate',
            'labflow/prod/terraform.tfstate',
          ],
          [8, 3, 2, 5, 6],
          [3, 4, 5, 2, 4],
          [1, 0, 0, 3, 2],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Uses a single global lock across all state keys', 'Dùng chung một khoá toàn cục cho mọi state key'],
        ma: 'function simulateStateLocks(keys, arrivals, durations, timeouts) {\n  const n = keys.length;\n  const order = Array.from({ length: n }, (_, i) => i);\n  order.sort((a, b) => (arrivals[a] - arrivals[b]) || (a - b));\n  let freeAt = 0;\n  const result = new Array(n).fill(-1);\n  for (const i of order) {\n    const start = Math.max(arrivals[i], freeAt);\n    if (start <= arrivals[i] + timeouts[i]) {\n      result[i] = start;\n      freeAt = start + durations[i];\n    }\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Uses strict < instead of <= for the lock timeout deadline', 'Dùng < thay vì <= ở hạn chờ lock timeout'],
        ma: 'function simulateStateLocks(keys, arrivals, durations, timeouts) {\n  const n = keys.length;\n  const order = Array.from({ length: n }, (_, i) => i);\n  order.sort((a, b) => (arrivals[a] - arrivals[b]) || (a - b));\n  const freeAtByKey = new Map();\n  const result = new Array(n).fill(-1);\n  for (const i of order) {\n    const freeAt = freeAtByKey.get(keys[i]) || 0;\n    const start = Math.max(arrivals[i], freeAt);\n    if (start < arrivals[i] + timeouts[i]) {\n      result[i] = start;\n      freeAtByKey.set(keys[i], start + durations[i]);\n    }\n  }\n  return result;\n}\n',
      },
      {
        ten: ['Processes runs in input order without sorting by arrival time', 'Xử lý theo thứ tự đầu vào mà không sắp theo thời gian đến'],
        ma: 'function simulateStateLocks(keys, arrivals, durations, timeouts) {\n  const freeAtByKey = new Map();\n  const result = new Array(keys.length).fill(-1);\n  for (let i = 0; i < keys.length; i++) {\n    const freeAt = freeAtByKey.get(keys[i]) || 0;\n    const start = Math.max(arrivals[i], freeAt);\n    if (start <= arrivals[i] + timeouts[i]) {\n      result[i] = start;\n      freeAtByKey.set(keys[i], start + durations[i]);\n    }\n  }\n  return result;\n}\n',
      },
    ],
  }),
]);
