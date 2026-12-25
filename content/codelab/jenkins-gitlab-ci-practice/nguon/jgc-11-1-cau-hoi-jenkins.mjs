/** JGC 11.1 — phỏng vấn Jenkins: lỗi bị nuốt trong scripted pipeline và bán kính lộ token dùng chung. */
import { bai, mod } from './_chung.mjs';

const tn = (en, vi) => ({ en, vi });

export default mod('jgc-11-1-cau-hoi-jenkins', '11.1 Jenkins interview questions', [
  bai({
    ten: 'Did a swallowed error turn the build falsely green?',
    kho: 'EASY',
    phut: 10,
    ham: 'scriptedBuildVerdict',
    kieu: '(string[] wrappers, int[] exitCodes) -> string',
    kn: ['control flow', 'error handling', 'simulation'],
    en: '<p>During an incident review on LabFlow, a broken test still produced a green Jenkins build. You are checking a simplified model of Jenkins scripted pipeline flow control (it models step exit codes, <code>|| true</code>, and <code>try</code>/<code>catch</code>/<code>finally</code>, while omitting agents, plugins, <code>catchError</code>, and manual <code>currentBuild.result</code> overrides).</p><p>Given parallel lists <code>wrappers</code> and <code>exitCodes</code> in execution order (each exit code is an integer from <code>0</code> to <code>255</code>, where <code>0</code> means success and any non-zero code such as <code>1</code> or <code>127</code> means failure), each step has one of five wrappers:</p><ul><li><code>plain</code>: normal <code>sh</code> step in the main body. Runs only if the build has not already aborted; a non-zero exit aborts the main body and fails the build.</li><li><code>or_true</code>: shell command ending with <code>|| true</code> in the main body. Runs only if the build has not already aborted; a non-zero exit is swallowed and execution continues.</li><li><code>catch_swallow</code>: step inside <code>try / catch</code> without rethrowing, in the main body. Runs only if the build has not already aborted; a non-zero exit is swallowed and execution continues.</li><li><code>catch_rethrow</code>: step inside <code>try / catch</code> that rethrows the error, in the main body. Runs only if the build has not already aborted; a non-zero exit aborts the main body and fails the build.</li><li><code>finally</code>: cleanup step in <code>finally</code> (or Declarative <code>post { always }</code>). Always runs even if the main body aborted; a non-zero exit fails the build. (This model treats each <code>finally</code> step as individually wrapped so a failing cleanup step does not block later cleanup steps—unlike a single <code>finally</code> or <code>post { always { ... } }</code> block in real Jenkins, where a failing <code>sh</code> throws and skips subsequent commands in that block.)</li></ul><p>Return <code>"FAILURE"</code> if the build fails, <code>"FALSE_GREEN"</code> if the build stays green even though at least one executed step swallowed a non-zero exit code, or <code>"SUCCESS"</code> otherwise.</p>',
    vi: '<p>Khi xem lại sự cố ở LabFlow, một bước test bị lỗi nhưng build Jenkins vẫn báo xanh. Bạn đang kiểm một mô hình rút gọn của điều khiển luồng trong scripted pipeline của Jenkins (mô hình chỉ xét mã thoát của bước, <code>|| true</code> và <code>try</code>/<code>catch</code>/<code>finally</code>, bỏ qua agent, plugin, <code>catchError</code> và việc gán tay <code>currentBuild.result</code>).</p><p>Cho hai mảng song song <code>wrappers</code> và <code>exitCodes</code> theo thứ tự chạy (mỗi mã thoát là số nguyên từ <code>0</code> tới <code>255</code>, trong đó <code>0</code> là thành công còn mọi mã khác <code>0</code> như <code>1</code> hay <code>127</code> là hỏng), mỗi bước thuộc một trong năm kiểu bọc:</p><ul><li><code>plain</code>: bước <code>sh</code> thường trong thân chính. Chỉ chạy khi build chưa dừng vì lỗi; mã thoát khác <code>0</code> làm dừng thân chính và build thất bại.</li><li><code>or_true</code>: lệnh shell có đuôi <code>|| true</code> trong thân chính. Chỉ chạy khi build chưa dừng; mã thoát khác <code>0</code> bị nuốt và pipeline chạy tiếp.</li><li><code>catch_swallow</code>: bước trong <code>try / catch</code> không ném lại lỗi, ở thân chính. Chỉ chạy khi build chưa dừng; mã thoát khác <code>0</code> bị nuốt và pipeline chạy tiếp.</li><li><code>catch_rethrow</code>: bước trong <code>try / catch</code> có ném lại lỗi, ở thân chính. Chỉ chạy khi build chưa dừng; mã thoát khác <code>0</code> làm dừng thân chính và build thất bại.</li><li><code>finally</code>: bước dọn dẹp trong <code>finally</code> (hoặc <code>post { always }</code> ở Declarative). Luôn chạy kể cả khi thân chính đã dừng; mã thoát khác <code>0</code> làm build thất bại. (Mô hình coi mỗi bước <code>finally</code> được bọc riêng nên bước dọn dẹp trước hỏng không chặn bước sau—khác với cùng một khối <code>finally</code> hay <code>post { always { ... } }</code> trong Jenkins thật, nơi một lệnh <code>sh</code> hỏng sẽ ném lỗi và các lệnh sau nó không chạy.)</li></ul><p>Trả về <code>"FAILURE"</code> nếu build thất bại, <code>"FALSE_GREEN"</code> nếu build vẫn xanh dù có ít nhất một bước đã chạy nuốt mã thoát khác <code>0</code>, hoặc <code>"SUCCESS"</code> trong trường hợp còn lại.</p>',
    yc: [
      ['<code>wrappers</code> and <code>exitCodes</code> have the same length. If both are empty, return <code>"SUCCESS"</code>.', '<code>wrappers</code> và <code>exitCodes</code> có cùng độ dài. Nếu cả hai rỗng, trả về <code>"SUCCESS"</code>.'],
      ['All <code>finally</code> steps appear at the end of <code>wrappers</code>, after all main-body steps.', 'Mọi bước <code>finally</code> nằm ở cuối <code>wrappers</code>, sau toàn bộ các bước thân chính.'],
      ['Any non-zero exit code (for example <code>1</code>, <code>2</code>, or <code>127</code>) is a failure. A step wrapped in <code>or_true</code> or <code>catch_swallow</code> with exit code <code>0</code> did <strong>not</strong> swallow an error.', 'Mọi mã thoát khác <code>0</code> (như <code>1</code>, <code>2</code> hoặc <code>127</code>) đều là lỗi. Bước <code>or_true</code> hay <code>catch_swallow</code> có mã thoát <code>0</code> thì <strong>không</strong> phải lỗi bị nuốt.'],
      ['If a swallowed error occurs before a later unswallowed failure (in the main body or in <code>finally</code>), return <code>"FAILURE"</code>.', 'Nếu có lỗi bị nuốt trước một lỗi thật ở sau (trong thân chính hoặc trong <code>finally</code>), trả về <code>"FAILURE"</code>.'],
    ],
    goiY: [
      ['Track two booleans as you walk through the steps: <code>failed</code> (whether the build has failed) and <code>swallowed</code> (whether an executed step hid a non-zero exit).', 'Dùng hai biến boolean khi duyệt từng bước: <code>failed</code> (build đã hỏng chưa) và <code>swallowed</code> (đã có bước nào chạy và nuốt mã thoát khác 0 chưa).'],
      ['Skip non-<code>finally</code> steps once <code>failed</code> is <code>true</code>. Only set <code>swallowed = true</code> when <code>exitCodes[i] !== 0</code> on <code>or_true</code> or <code>catch_swallow</code>.', 'Bỏ qua các bước không phải <code>finally</code> khi <code>failed</code> đã là <code>true</code>. Chỉ đặt <code>swallowed = true</code> khi <code>exitCodes[i] !== 0</code> ở bước <code>or_true</code> hoặc <code>catch_swallow</code>.'],
      ['At the end, check <code>failed</code> first, then <code>swallowed</code>, then default to <code>"SUCCESS"</code>.', 'Ở cuối, kiểm <code>failed</code> trước, rồi tới <code>swallowed</code>, còn lại trả <code>"SUCCESS"</code>.'],
    ],
    loi: [
      ['Treating <code>catch_swallow</code> with a non-zero exit code as <code>"FAILURE"</code>: in Jenkins scripted pipelines, catching an exception without rethrowing leaves the build green.', 'Coi <code>catch_swallow</code> có mã thoát khác 0 là <code>"FAILURE"</code>: trong scripted pipeline của Jenkins, bắt lỗi mà không ném lại sẽ giữ build xanh.'],
      ['Returning <code>"FALSE_GREEN"</code> immediately when a swallowed error appears, missing a later <code>plain</code> or <code>finally</code> failure that actually turns the build red.', 'Trả về <code>"FALSE_GREEN"</code> ngay khi gặp lỗi bị nuốt, bỏ sót bước <code>plain</code> hoặc <code>finally</code> hỏng phía sau vốn làm build đỏ thật.'],
      ['Marking <code>or_true</code> or <code>catch_swallow</code> as <code>"FALSE_GREEN"</code> even when <code>exitCodes[i] === 0</code>, or only checking <code>exitCodes[i] === 1</code> and missing codes like <code>127</code>.', 'Đánh dấu <code>or_true</code> hay <code>catch_swallow</code> là <code>"FALSE_GREEN"</code> ngay cả khi <code>exitCodes[i] === 0</code>, hoặc chỉ kiểm <code>exitCodes[i] === 1</code> nên sót mã như <code>127</code>.'],
    ],
    gt: [
      'Use this check when customers report a bug that a green Test stage should have caught: inspect the Jenkinsfile, shared library, and shell scripts for || true or an unrethrown catch block before assuming test coverage was missing.',
      'Dùng cách kiểm này khi người dùng báo lỗi mà stage Test xanh đáng lẽ phải bắt được: soi Jenkinsfile, shared library và script shell tìm || true hoặc khối catch không ném lại trước khi vội kết luận thiếu test.',
    ],
    tns: [tn('swallowed error', 'lỗi bị nuốt'), tn('exit code', 'mã thoát')],
    dau: '/** Returns "FAILURE", "FALSE_GREEN", or "SUCCESS" for a scripted pipeline run */\nfunction scriptedBuildVerdict(wrappers, exitCodes) {\n  // Write your solution here\n  return \'\';\n}\n',
    giai: 'function scriptedBuildVerdict(wrappers, exitCodes) {\n  let failed = false;\n  let swallowed = false;\n  for (let i = 0; i < wrappers.length; i++) {\n    const w = wrappers[i];\n    const code = exitCodes[i];\n    if (w === \'finally\') {\n      if (code !== 0) failed = true;\n      continue;\n    }\n    if (failed) continue;\n    if (code === 0) continue;\n    if (w === \'or_true\' || w === \'catch_swallow\') {\n      swallowed = true;\n    } else {\n      failed = true;\n    }\n  }\n  if (failed) return \'FAILURE\';\n  if (swallowed) return \'FALSE_GREEN\';\n  return \'SUCCESS\';\n}\n',
    cases: [
      { args: [['catch_swallow', 'finally'], [1, 0]] },
      { args: [['catch_rethrow', 'finally'], [1, 0]] },
      { args: [['plain', 'or_true', 'finally'], [0, 0, 0]] },
      { args: [[], []], an: true },
      { args: [['plain', 'finally'], [127, 0]], an: true },
      { args: [['or_true', 'finally'], [1, 2]], an: true },
      { args: [['plain', 'catch_swallow', 'or_true', 'finally'], [0, 1, 0, 0]], an: true },
      { args: [['catch_swallow', 'plain', 'finally'], [1, 127, 0]], an: true },
    ],
    saiMau: [
      {
        ten: ['Treats catch_swallow non-zero exit as FAILURE', 'Coi catch_swallow có mã thoát khác 0 là FAILURE'],
        ma: 'function scriptedBuildVerdict(wrappers, exitCodes) {\n  let failed = false;\n  let swallowed = false;\n  for (let i = 0; i < wrappers.length; i++) {\n    const w = wrappers[i];\n    const code = exitCodes[i];\n    if (w === \'finally\') {\n      if (code !== 0) failed = true;\n      continue;\n    }\n    if (failed || code === 0) continue;\n    if (w === \'or_true\') swallowed = true;\n    else failed = true;\n  }\n  if (failed) return \'FAILURE\';\n  if (swallowed) return \'FALSE_GREEN\';\n  return \'SUCCESS\';\n}\n',
      },
      {
        ten: ['Returns FALSE_GREEN immediately before checking later failures', 'Trả FALSE_GREEN ngay mà không kiểm các bước hỏng phía sau'],
        ma: 'function scriptedBuildVerdict(wrappers, exitCodes) {\n  for (let i = 0; i < wrappers.length; i++) {\n    const w = wrappers[i];\n    const code = exitCodes[i];\n    if (code === 0) continue;\n    if (w === \'or_true\' || w === \'catch_swallow\') return \'FALSE_GREEN\';\n    return \'FAILURE\';\n  }\n  return \'SUCCESS\';\n}\n',
      },
      {
        ten: ['Flags or_true and catch_swallow as FALSE_GREEN even on exit code 0', 'Báo FALSE_GREEN cho or_true và catch_swallow ngay cả khi mã thoát là 0'],
        ma: 'function scriptedBuildVerdict(wrappers, exitCodes) {\n  let failed = false;\n  let swallowed = false;\n  for (let i = 0; i < wrappers.length; i++) {\n    const w = wrappers[i];\n    const code = exitCodes[i];\n    if (w === \'finally\') {\n      if (code !== 0) failed = true;\n      continue;\n    }\n    if (failed) continue;\n    if (w === \'or_true\' || w === \'catch_swallow\') swallowed = true;\n    else if (code !== 0) failed = true;\n  }\n  if (failed) return \'FAILURE\';\n  if (swallowed) return \'FALSE_GREEN\';\n  return \'SUCCESS\';\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which LabFlow repos share a leaked deploy token?',
    kho: 'MEDIUM',
    phut: 15,
    ham: 'sharedTokenBlastRadius',
    kieu: '(string[] repos, string[][] policies) -> string[]',
    kn: ['security auditing', 'grouping', 'set'],
    en: '<p>LabFlow deploys multiple repositories through Jenkins using shared libraries and folder or global credentials. You are auditing the blast radius of a token leak under a simplified model of Jenkins credential scoping and review controls (it models secret access via unreviewed <code>Jenkinsfile</code> edits or workspace deploy scripts, assumes an edited <code>Jenkinsfile</code> only retrieves the credential that repo already uses—whereas real Jenkins lets an open <code>Jenkinsfile</code> call <code>withCredentials</code> for any credential in its folder or global scope, even if the repo currently uses none—and omits log masking, plugin bugs, and live controller compromise).</p><p>You receive parallel lists <code>repos</code> (distinct repository names) and <code>policies</code>. For repository <em>i</em>, <code>policies[i]</code> has five strings: <code>[credScope, credId, scriptSource, jenkinsfileGuard, ciDirGuard]</code>:</p><ul><li><code>credScope</code>: <code>"global"</code> or a Jenkins folder name such as <code>"folder-booking"</code>.</li><li><code>credId</code>: credential ID used to deploy (such as <code>"deploy-token"</code>), or <code>""</code> if the repo uses no deploy credential.</li><li><code>scriptSource</code>: <code>"library"</code> (deploy script comes from the locked shared library via <code>libraryResource</code>) or <code>"workspace"</code> (the library runs <code>./ci/deploy.sh</code> from the calling repo).</li><li><code>jenkinsfileGuard</code>: <code>"reviewed"</code> (mandatory review on <code>Jenkinsfile</code>) or <code>"open"</code> (can be edited without review).</li><li><code>ciDirGuard</code>: <code>"reviewed"</code> (mandatory review on <code>ci/</code>) or <code>"open"</code> (can be edited without review).</li></ul><p>A credential is uniquely identified by the pair <code>(credScope, credId)</code>. Under this simplified model (assuming an edited <code>Jenkinsfile</code> only retrieves the credential that repo already uses), a repo with non-empty <code>credId</code> <strong>directly leaks</strong> its credential if <code>jenkinsfileGuard === "open"</code> (anyone can edit <code>Jenkinsfile</code> to call <code>withCredentials</code> directly, even when <code>scriptSource === "library"</code>) <strong>or</strong> if <code>scriptSource === "workspace"</code> and <code>ciDirGuard === "open"</code>. Every repo using a leaked <code>(credScope, credId)</code> is compromised. Return all compromised repo names: <strong>direct leakers first</strong> (in input order), followed by <strong>indirectly compromised repos</strong> (in input order).</p>',
    vi: '<p>LabFlow deploy nhiều kho mã qua Jenkins bằng shared library và credential cấp folder hoặc toàn hệ thống. Bạn đang rà bán kính ảnh hưởng khi lộ token theo một mô hình rút gọn của phạm vi credential và luật review trên Jenkins (mô hình xét đường lộ bí mật qua sửa <code>Jenkinsfile</code> không cần duyệt hoặc qua script deploy nằm ở workspace, giả định <code>Jenkinsfile</code> đã sửa chỉ lấy credential mà kho đó đang dùng—trong khi Jenkins thật cho phép <code>Jenkinsfile</code> mở gọi <code>withCredentials</code> với mọi credential thuộc phạm vi folder chứa job hoặc cấp <code>"global"</code> kể cả khi kho chưa từng dùng credential nào—và bỏ qua che log, lỗi plugin hay xâm nhập thẳng controller).</p><p>Bạn nhận hai mảng song song <code>repos</code> (tên kho mã khác nhau từng đôi một) và <code>policies</code>. Với kho thứ <em>i</em>, <code>policies[i]</code> gồm năm chuỗi: <code>[credScope, credId, scriptSource, jenkinsfileGuard, ciDirGuard]</code>:</p><ul><li><code>credScope</code>: <code>"global"</code> hoặc tên một folder Jenkins như <code>"folder-booking"</code>.</li><li><code>credId</code>: mã định danh credential dùng để deploy (như <code>"deploy-token"</code>), hoặc <code>""</code> nếu kho không dùng credential deploy.</li><li><code>scriptSource</code>: <code>"library"</code> (script deploy nằm trong shared library đã khoá qua <code>libraryResource</code>) hoặc <code>"workspace"</code> (thư viện chạy <code>./ci/deploy.sh</code> từ chính kho gọi nó).</li><li><code>jenkinsfileGuard</code>: <code>"reviewed"</code> (bắt buộc duyệt khi sửa <code>Jenkinsfile</code>) hoặc <code>"open"</code> (sửa không cần duyệt).</li><li><code>ciDirGuard</code>: <code>"reviewed"</code> (bắt buộc duyệt khi sửa <code>ci/</code>) hoặc <code>"open"</code> (sửa không cần duyệt).</li></ul><p>Một credential được xác định duy nhất bởi cặp <code>(credScope, credId)</code>. Theo mô hình rút gọn này (giả định <code>Jenkinsfile</code> đã sửa chỉ lấy credential mà kho đó đang dùng), một kho có <code>credId</code> khác rỗng bị coi là <strong>lộ trực tiếp</strong> credential nếu <code>jenkinsfileGuard === "open"</code> (ai sửa được <code>Jenkinsfile</code> đều tự gọi <code>withCredentials</code> được, kể cả khi <code>scriptSource === "library"</code>) <strong>hoặc</strong> khi <code>scriptSource === "workspace"</code> và <code>ciDirGuard === "open"</code>. Mọi kho dùng chung cặp <code>(credScope, credId)</code> đã lộ đều bị ảnh hưởng. Trả về tên mọi kho bị ảnh hưởng: <strong>các kho lộ trực tiếp đứng trước</strong> (theo thứ tự đầu vào), rồi tới <strong>các kho bị ảnh hưởng gián tiếp</strong> (theo thứ tự đầu vào).</p>',
    yc: [
      ['If <code>repos</code> is empty or no repo is compromised, return <code>[]</code>.', 'Nếu <code>repos</code> rỗng hoặc không có kho nào bị ảnh hưởng, trả về <code>[]</code>.'],
      ['Under this simplified model (where an edited <code>Jenkinsfile</code> only retrieves that repo\'s own credential), repos with <code>credId === ""</code> never leak a credential and are never compromised.', 'Theo mô hình rút gọn này (giả định <code>Jenkinsfile</code> đã sửa chỉ lấy credential mà kho đó đang dùng), các kho có <code>credId === ""</code> không làm lộ hay bị ảnh hưởng qua credential.'],
      ['Two folders using the same <code>credId</code> hold separate secrets, and a folder credential is separate from a <code>"global"</code> credential with the same <code>credId</code>.', 'Hai folder khác nhau cùng đặt một <code>credId</code> là hai bí mật riêng biệt, và credential của folder cũng tách biệt với credential <code>"global"</code> cùng <code>credId</code>.'],
      ['<code>credScope</code> and <code>credId</code> contain only letters, digits, hyphens, and underscores (never <code>":"</code>).', '<code>credScope</code> và <code>credId</code> chỉ gồm chữ cái, chữ số, dấu gạch ngang và gạch dưới (không chứa <code>":"</code>).'],
    ],
    goiY: [
      ['In a first pass, find every repo that directly leaks its non-empty credential and record its key <code>credScope + ":" + credId</code> in a Set.', 'Ở lượt đầu, tìm mọi kho lộ trực tiếp credential khác rỗng và lưu khoá <code>credScope + ":" + credId</code> vào một tập hợp (Set).'],
      ['Keep direct leakers in one list (preserving input order) and mark their indices so you do not add them twice.', 'Lưu các kho lộ trực tiếp vào một danh sách (giữ thứ tự đầu vào) và đánh dấu chỉ số của chúng để không thêm lặp.'],
      ['In a second pass, append every non-direct repo whose non-empty credential key is in the leaked Set, then concatenate the two lists.', 'Ở lượt thứ hai, thêm mọi kho không phải lộ trực tiếp có khoá credential khác rỗng nằm trong tập đã lộ, rồi nối hai danh sách.'],
    ],
    loi: [
      ['Grouping only by <code>credId</code> and ignoring <code>credScope</code>, which falsely links separate folder credentials that happen to share the name <code>"deploy-token"</code>.', 'Chỉ gom theo <code>credId</code> mà bỏ qua <code>credScope</code>, làm nối nhầm các credential tách biệt ở hai folder chỉ vì trùng tên <code>"deploy-token"</code>.'],
      ['Assuming <code>scriptSource === "library"</code> makes a repo safe even when <code>jenkinsfileGuard === "open"</code>: an unreviewed <code>Jenkinsfile</code> can still invoke <code>withCredentials</code> directly.', 'Nghĩ <code>scriptSource === "library"</code> là đủ an toàn kể cả khi <code>jenkinsfileGuard === "open"</code>: một <code>Jenkinsfile</code> sửa không cần duyệt vẫn tự gọi <code>withCredentials</code> được.'],
      ['Returning all compromised repos in original input order instead of putting direct leakers before indirectly affected repos.', 'Trả mọi kho bị ảnh hưởng theo đúng thứ tự đầu vào thay vì xếp các kho lộ trực tiếp lên trước các kho bị vạ lây.'],
    ],
    gt: [
      'When auditing a shared Jenkins folder during incident response or access reviews, mapping direct leakers and shared-token blast radius tells you which credentials must be rotated first and which repos need branch protection.',
      'Khi rà soát một folder Jenkins dùng chung lúc ứng cứu sự cố hoặc kiểm tra quyền, tách rõ kho lộ trực tiếp và bán kính ảnh hưởng giúp bạn biết phải đổi token nào trước và kho nào cần siết luật bảo vệ nhánh.',
    ],
    tns: [tn('folder credential', 'credential theo folder'), tn('blast radius', 'bán kính ảnh hưởng')],
    dau: '/** policies[i] = [credScope, credId, scriptSource, jenkinsfileGuard, ciDirGuard] */\nfunction sharedTokenBlastRadius(repos, policies) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function sharedTokenBlastRadius(repos, policies) {\n  const leakedKeys = new Set();\n  const isDirect = new Array(repos.length).fill(false);\n  const direct = [];\n  for (let i = 0; i < repos.length; i++) {\n    const [scope, credId, source, jfGuard, ciGuard] = policies[i];\n    if (credId === \'\') continue;\n    if (jfGuard === \'open\' || (source === \'workspace\' && ciGuard === \'open\')) {\n      isDirect[i] = true;\n      direct.push(repos[i]);\n      leakedKeys.add(scope + \':\' + credId);\n    }\n  }\n  const indirect = [];\n  for (let i = 0; i < repos.length; i++) {\n    if (isDirect[i]) continue;\n    const [scope, credId] = policies[i];\n    if (credId !== \'\' && leakedKeys.has(scope + \':\' + credId)) {\n      indirect.push(repos[i]);\n    }\n  }\n  return direct.concat(indirect);\n}\n',
    cases: [
      {
        args: [
          ['labflow-api', 'labflow-web', 'labflow-sync'],
          [
            ['folder-labflow', 'deploy-token', 'library', 'reviewed', 'reviewed'],
            ['folder-labflow', 'deploy-token', 'workspace', 'reviewed', 'open'],
            ['folder-labflow', 'deploy-token', 'library', 'reviewed', 'reviewed'],
          ],
        ],
      },
      {
        args: [
          ['labflow-booking', 'labflow-docs'],
          [
            ['folder-booking', 'deploy-token', 'library', 'open', 'reviewed'],
            ['folder-docs', 'deploy-token', 'library', 'reviewed', 'reviewed'],
          ],
        ],
      },
      {
        args: [
          ['labflow-api', 'labflow-web'],
          [
            ['folder-labflow', 'deploy-token', 'library', 'reviewed', 'open'],
            ['folder-labflow', 'deploy-token', 'workspace', 'reviewed', 'reviewed'],
          ],
        ],
      },
      { args: [[], []], an: true },
      {
        args: [
          ['labflow-admin', 'labflow-portal'],
          [
            ['global', 'prod-deploy', 'library', 'reviewed', 'reviewed'],
            ['global', 'prod-deploy', 'library', 'open', 'reviewed'],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['labflow-lint', 'labflow-api', 'labflow-billing', 'labflow-worker'],
          [
            ['global', '', 'workspace', 'open', 'open'],
            ['folder-labflow', 'deploy-token', 'workspace', 'reviewed', 'open'],
            ['global', 'deploy-token', 'library', 'reviewed', 'reviewed'],
            ['folder-labflow', 'deploy-token', 'library', 'reviewed', 'reviewed'],
          ],
        ],
        an: true,
      },
      {
        args: [
          ['labflow-safe', 'labflow-leak-1', 'labflow-other', 'labflow-leak-2'],
          [
            ['folder-core', 'release-key', 'library', 'reviewed', 'reviewed'],
            ['folder-core', 'release-key', 'workspace', 'reviewed', 'open'],
            ['folder-core', 'release-key', 'library', 'reviewed', 'reviewed'],
            ['folder-core', 'release-key', 'library', 'open', 'reviewed'],
          ],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores credScope and matches only by credId', 'Bỏ qua credScope và chỉ so theo credId'],
        ma: 'function sharedTokenBlastRadius(repos, policies) {\n  const leaked = new Set();\n  const direct = [];\n  const isDirect = new Array(repos.length).fill(false);\n  for (let i = 0; i < repos.length; i++) {\n    const [, credId, source, jfGuard, ciGuard] = policies[i];\n    if (credId !== \'\' && (jfGuard === \'open\' || (source === \'workspace\' && ciGuard === \'open\'))) {\n      isDirect[i] = true;\n      direct.push(repos[i]);\n      leaked.add(credId);\n    }\n  }\n  const indirect = [];\n  for (let i = 0; i < repos.length; i++) {\n    const [, credId] = policies[i];\n    if (!isDirect[i] && credId !== \'\' && leaked.has(credId)) indirect.push(repos[i]);\n  }\n  return direct.concat(indirect);\n}\n',
      },
      {
        ten: ['Assumes library scriptSource is safe even with open Jenkinsfile', 'Tưởng scriptSource là library thì an toàn kể cả khi Jenkinsfile mở'],
        ma: 'function sharedTokenBlastRadius(repos, policies) {\n  const leaked = new Set();\n  const direct = [];\n  const isDirect = new Array(repos.length).fill(false);\n  for (let i = 0; i < repos.length; i++) {\n    const [scope, credId, source, jfGuard, ciGuard] = policies[i];\n    if (credId !== \'\' && source === \'workspace\' && (jfGuard === \'open\' || ciGuard === \'open\')) {\n      isDirect[i] = true;\n      direct.push(repos[i]);\n      leaked.add(scope + \':\' + credId);\n    }\n  }\n  const indirect = [];\n  for (let i = 0; i < repos.length; i++) {\n    const [scope, credId] = policies[i];\n    if (!isDirect[i] && credId !== \'\' && leaked.has(scope + \':\' + credId)) indirect.push(repos[i]);\n  }\n  return direct.concat(indirect);\n}\n',
      },
      {
        ten: ['Returns compromised repos in input order instead of direct leakers first', 'Trả mọi kho bị ảnh hưởng theo thứ tự đầu vào thay vì xếp kho lộ trực tiếp lên trước'],
        ma: 'function sharedTokenBlastRadius(repos, policies) {\n  const leaked = new Set();\n  for (let i = 0; i < repos.length; i++) {\n    const [scope, credId, source, jfGuard, ciGuard] = policies[i];\n    if (credId !== \'\' && (jfGuard === \'open\' || (source === \'workspace\' && ciGuard === \'open\'))) {\n      leaked.add(scope + \':\' + credId);\n    }\n  }\n  const out = [];\n  for (let i = 0; i < repos.length; i++) {\n    const [scope, credId] = policies[i];\n    if (credId !== \'\' && leaked.has(scope + \':\' + credId)) out.push(repos[i]);\n  }\n  return out;\n}\n',
      },
    ],
  }),
]);
