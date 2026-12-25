/** JGC 6.4 — luật khớp đầu tiên trong rules và lọc job theo changes kèm mốc so sánh. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('jgc-6-4-rules', '6.4 Rules, workflow:rules, and MR pipelines', [
  bai({
    ten: 'Which GitLab rule wins for a job?',
    kho: 'EASY',
    phut: 10,
    ham: 'evaluateJobRules',
    kieu: '(string[][] rules, string pipelineSource, string commitBranch, string commitTag, string defaultWhen) -> string',
    kn: ['rule evaluation', 'short-circuit'],
    en: '<p>When GitLab builds a pipeline for LabFlow, it scans a job\'s <code>rules</code> list from top to bottom and stops at the <strong>first</strong> rule that matches (the same top-down engine also drives <code>workflow:rules</code>). This is a simplified model of GitLab\'s <code>rules</code> evaluation: it matches the three core predefined variables (<code>CI_PIPELINE_SOURCE</code>, <code>CI_COMMIT_BRANCH</code>, <code>CI_COMMIT_TAG</code>), omitting regexes, <code>changes</code>, <code>exists</code>, and rule variables.</p><p>Each element of <code>rules</code> is a 4-string array <code>[matchSource, matchBranch, matchTag, whenValue]</code>:</p><ul><li><code>matchSource</code>: if <code>""</code>, matches any <code>pipelineSource</code>; otherwise <code>pipelineSource</code> must equal <code>matchSource</code>.</li><li><code>matchBranch</code>: if <code>""</code>, matches any <code>commitBranch</code>; if <code>"*"</code>, matches any <strong>non-empty</strong> <code>commitBranch</code> (modeling <code>if: $CI_COMMIT_BRANCH</code>); otherwise <code>commitBranch</code> must equal <code>matchBranch</code>.</li><li><code>matchTag</code>: if <code>""</code>, matches any <code>commitTag</code>; if <code>"*"</code>, matches any <strong>non-empty</strong> <code>commitTag</code> (modeling <code>if: $CI_COMMIT_TAG</code>); otherwise <code>commitTag</code> must equal <code>matchTag</code>.</li><li>All three conditions inside the same rule must hold together (<strong>AND</strong>). A rule with <code>["", "", "", ...]</code> matches every event.</li></ul><p>Stop at the first matching rule. Its effective <code>when</code> is <code>whenValue</code> if non-empty, otherwise <code>defaultWhen</code> if non-empty, otherwise <code>"on_success"</code>. If that effective <code>when</code> is <code>"never"</code>, return <code>"skip"</code>; otherwise return the effective <code>when</code>. If <code>rules</code> is empty or no rule matches, return <code>"skip"</code>.</p>',
    vi: '<p>Khi GitLab tạo pipeline cho LabFlow, nó đọc danh sách <code>rules</code> của từng job từ trên xuống và dừng ở luật khớp <strong>đầu tiên</strong> (<code>workflow:rules</code> cũng chạy theo đúng cơ chế này). Đây là mô hình rút gọn của luật <code>rules</code> trong GitLab: chỉ xét ba biến dựng sẵn cốt lõi (<code>CI_PIPELINE_SOURCE</code>, <code>CI_COMMIT_BRANCH</code>, <code>CI_COMMIT_TAG</code>), bỏ qua biểu thức chính quy, <code>changes</code>, <code>exists</code> và biến riêng của luật.</p><p>Mỗi phần tử trong <code>rules</code> là mảng 4 chuỗi <code>[matchSource, matchBranch, matchTag, whenValue]</code>:</p><ul><li><code>matchSource</code>: nếu <code>""</code> thì khớp mọi <code>pipelineSource</code>; ngược lại <code>pipelineSource</code> phải bằng đúng <code>matchSource</code>.</li><li><code>matchBranch</code>: nếu <code>""</code> thì khớp mọi <code>commitBranch</code>; nếu <code>"*"</code> thì khớp mọi <code>commitBranch</code> <strong>khác rỗng</strong> (mô phỏng <code>if: $CI_COMMIT_BRANCH</code>); ngược lại <code>commitBranch</code> phải bằng đúng <code>matchBranch</code>.</li><li><code>matchTag</code>: nếu <code>""</code> thì khớp mọi <code>commitTag</code>; nếu <code>"*"</code> thì khớp mọi <code>commitTag</code> <strong>khác rỗng</strong> (mô phỏng <code>if: $CI_COMMIT_TAG</code>); ngược lại <code>commitTag</code> phải bằng đúng <code>matchTag</code>.</li><li>Cả ba điều kiện trong cùng một luật phải đồng thời đúng (<strong>VÀ</strong>). Luật có <code>["", "", "", ...]</code> khớp mọi sự kiện.</li></ul><p>Dừng ngay ở luật khớp đầu tiên. Giá trị <code>when</code> hiệu lực là <code>whenValue</code> nếu khác rỗng, không thì lấy <code>defaultWhen</code> nếu khác rỗng, không nữa thì lấy <code>"on_success"</code>. Nếu giá trị hiệu lực là <code>"never"</code>, trả về <code>"skip"</code>; ngược lại trả về giá trị đó. Nếu <code>rules</code> rỗng hoặc không luật nào khớp, trả về <code>"skip"</code>.</p>',
    yc: [
      ['All string comparisons are exact and case-sensitive.', 'Mọi phép so chuỗi đều chính xác và phân biệt hoa thường.'],
      ['In a merge request pipeline (<code>pipelineSource === "merge_request_event"</code>), both <code>commitBranch</code> and <code>commitTag</code> are always <code>""</code>, so <code>"*"</code> does not match them.', 'Trong pipeline merge request (<code>pipelineSource === "merge_request_event"</code>), cả <code>commitBranch</code> lẫn <code>commitTag</code> luôn là <code>""</code>, nên <code>"*"</code> không khớp.'],
      ['Do not modify the input array.', 'Không sửa mảng đầu vào.'],
    ],
    goiY: [
      ['Write a small helper to test one field against its condition: <code>""</code> always passes, <code>"*"</code> passes when the value is non-empty, and any other string checks exact equality.', 'Viết một hàm phụ kiểm từng trường: <code>""</code> luôn đúng, <code>"*"</code> đúng khi giá trị khác rỗng, còn lại so bằng chính xác.'],
      ['Loop over <code>rules</code> from index <code>0</code> and <code>return</code> as soon as all three fields match, falling back from <code>whenValue</code> to <code>defaultWhen</code> to <code>"on_success"</code>.', 'Duyệt <code>rules</code> từ chỉ số <code>0</code> và <code>return</code> ngay khi cả ba trường cùng đúng, lấy giá trị dự phòng từ <code>whenValue</code> sang <code>defaultWhen</code> rồi <code>"on_success"</code>.'],
    ],
    loi: [
      ['Continuing the loop after a match so a later rule overwrites an earlier <code>when: never</code> rule.', 'Chạy tiếp vòng lặp sau khi đã khớp khiến luật đứng sau ghi đè lên luật <code>when: never</code> đứng trước.'],
      ['Letting <code>"*"</code> match an empty <code>commitBranch</code> or <code>commitTag</code>, which mistakenly adds branch-only jobs to merge request pipelines.', 'Cho <code>"*"</code> khớp cả khi <code>commitBranch</code> hay <code>commitTag</code> rỗng, làm job chỉ dành cho nhánh lọt vào pipeline MR.'],
      ['Always defaulting an empty <code>whenValue</code> to <code>"on_success"</code> instead of checking <code>defaultWhen</code> first.', 'Luôn gán <code>"on_success"</code> khi <code>whenValue</code> rỗng mà bỏ qua <code>defaultWhen</code>.'],
    ],
    gt: [
      'When a deploy job disappears on a release tag or pops up unexpectedly in a nightly schedule, tracing the three predefined variables down the rules list finds the winning clause right away.',
      'Khi job deploy đột nhiên biến mất lúc đẩy tag phát hành hoặc hiện nhầm trong pipeline chạy đêm, dò ba biến dựng sẵn từ trên xuống danh sách rules sẽ chỉ ra ngay luật nào đang thắng.',
    ],
    tns: [
      tn('first-match-wins', 'luật khớp đầu tiên thắng'),
      tn('merge request pipeline', 'pipeline của yêu cầu gộp'),
    ],
    dau: '/** Returns effective when value ("on_success", "manual", ...) or "skip" */\nfunction evaluateJobRules(rules, pipelineSource, commitBranch, commitTag, defaultWhen) {\n  // Write your solution here\n  return \'\';\n}\n',
    giai: 'function evaluateJobRules(rules, pipelineSource, commitBranch, commitTag, defaultWhen) {\n  for (let i = 0; i < rules.length; i++) {\n    const [matchSource, matchBranch, matchTag, whenValue] = rules[i];\n    if (matchSource !== \'\' && pipelineSource !== matchSource) continue;\n    if (matchBranch === \'*\') {\n      if (commitBranch === \'\') continue;\n    } else if (matchBranch !== \'\' && commitBranch !== matchBranch) {\n      continue;\n    }\n    if (matchTag === \'*\') {\n      if (commitTag === \'\') continue;\n    } else if (matchTag !== \'\' && commitTag !== matchTag) {\n      continue;\n    }\n    const eff = whenValue !== \'\' ? whenValue : (defaultWhen !== \'\' ? defaultWhen : \'on_success\');\n    return eff === \'never\' ? \'skip\' : eff;\n  }\n  return \'skip\';\n}\n',
    cases: [
      {
        args: [
          [['schedule', '', '', 'never'], ['', 'main', '', 'manual'], ['', '', '*', '']],
          'push',
          'main',
          '',
          '',
        ],
      },
      {
        args: [
          [['schedule', '', '', 'never'], ['', 'main', '', 'manual'], ['', '', '*', '']],
          'schedule',
          'main',
          '',
          '',
        ],
      },
      {
        args: [
          [['schedule', '', '', 'never'], ['', 'main', '', 'manual'], ['', '', '*', '']],
          'push',
          '',
          'v1.2.0',
          '',
        ],
      },
      {
        args: [
          [['', '*', '', 'on_success'], ['', '', '*', 'on_success']],
          'merge_request_event',
          '',
          '',
          '',
        ],
        an: true,
      },
      {
        args: [
          [['schedule', '', '', 'never'], ['', '', '', '']],
          'merge_request_event',
          '',
          '',
          'always',
        ],
        an: true,
      },
      {
        args: [
          [['push', 'main', '', 'manual'], ['', 'main', '', 'on_success']],
          'web',
          'main',
          '',
          '',
        ],
        an: true,
      },
      {
        args: [[], 'push', 'main', '', 'on_success'],
        an: true,
      },
      {
        args: [
          [['push', '*', '', '']],
          'push',
          'feat/booking',
          '',
          'never',
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Keeps scanning so the last matching rule wins', 'Duyệt hết danh sách nên luật khớp cuối cùng thắng'],
        ma: 'function evaluateJobRules(rules, pipelineSource, commitBranch, commitTag, defaultWhen) {\n  let ans = \'skip\';\n  for (const [ms, mb, mt, w] of rules) {\n    if (ms !== \'\' && pipelineSource !== ms) continue;\n    if (mb === \'*\' ? commitBranch === \'\' : mb !== \'\' && commitBranch !== mb) continue;\n    if (mt === \'*\' ? commitTag === \'\' : mt !== \'\' && commitTag !== mt) continue;\n    const eff = w || defaultWhen || \'on_success\';\n    ans = eff === \'never\' ? \'skip\' : eff;\n  }\n  return ans;\n}\n',
      },
      {
        ten: ['Treats "*" as matching empty branch or tag', 'Cho "*" khớp cả khi nhánh hoặc tag đang rỗng'],
        ma: 'function evaluateJobRules(rules, pipelineSource, commitBranch, commitTag, defaultWhen) {\n  for (const [ms, mb, mt, w] of rules) {\n    if (ms !== \'\' && pipelineSource !== ms) continue;\n    if (mb !== \'\' && mb !== \'*\' && commitBranch !== mb) continue;\n    if (mt !== \'\' && mt !== \'*\' && commitTag !== mt) continue;\n    const eff = w || defaultWhen || \'on_success\';\n    return eff === \'never\' ? \'skip\' : eff;\n  }\n  return \'skip\';\n}\n',
      },
      {
        ten: ['Ignores defaultWhen when rule omits whenValue', 'Bỏ qua defaultWhen khi luật không ghi whenValue'],
        ma: 'function evaluateJobRules(rules, pipelineSource, commitBranch, commitTag, defaultWhen) {\n  for (const [ms, mb, mt, w] of rules) {\n    if (ms !== \'\' && pipelineSource !== ms) continue;\n    if (mb === \'*\' ? commitBranch === \'\' : mb !== \'\' && commitBranch !== mb) continue;\n    if (mt === \'*\' ? commitTag === \'\' : mt !== \'\' && commitTag !== mt) continue;\n    const eff = w || \'on_success\';\n    return eff === \'never\' ? \'skip\' : eff;\n  }\n  return \'skip\';\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Which jobs trigger from changed files?',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'jobsMatchingChanges',
    kieu: '(string[] jobNames, string[][] jobPatterns, string[] changedFiles, bool hasBaseline) -> string[]',
    kn: ['glob matching', 'dynamic programming'],
    en: '<p>In LabFlow\'s <code>.gitlab-ci.yml</code>, jobs like <code>smoke</code> or <code>docs-check</code> use <code>rules:changes</code> to run only when matching files change. However, when a pipeline has <strong>no</strong> Git comparison baseline (the first push of a new branch, a Git tag push, a scheduled pipeline, or a manual web run), GitLab always treats <code>changes:</code> as <code>true</code>. This is a simplified model of GitLab\'s <code>rules:changes</code>: it supports exact paths, <code>*</code>, and non-final <code>**</code> (<code>**/</code>), while omitting <code>compare_to</code>, trailing <code>**</code>, <code>?</code>, <code>[...]</code> character classes, brace expansion (<code>{...}</code>), backslash escapes, and other rule keywords.</p><p>You are given parallel arrays <code>jobNames</code> and <code>jobPatterns</code> (where <code>jobPatterns[i]</code> is the list of glob patterns for job <em>i</em>), the list of changed relative file paths <code>changedFiles</code>, and <code>hasBaseline</code>. Job <em>i</em> runs if any of the following holds:</p><ul><li><code>jobPatterns[i]</code> is empty (the job has no <code>changes:</code> filter).</li><li><code>hasBaseline</code> is <code>false</code> (with no comparison baseline, <code>changes:</code> always evaluates to <code>true</code>, even if <code>changedFiles</code> is empty).</li><li><code>hasBaseline</code> is <code>true</code> and at least one pattern in <code>jobPatterns[i]</code> matches at least one file in <code>changedFiles</code> (OR across patterns and files).</li></ul><p><strong>Glob matching rules</strong> (case-sensitive; paths use <code>/</code> with no leading, trailing, or double slashes):</p><ul><li>Split both the pattern and the file path on <code>/</code> into segments.</li><li>A pattern segment equal to <code>**</code> matches <strong>zero or more</strong> whole path segments (so <code>src/**/*</code> matches both <code>src/server.mjs</code> and <code>src/api/v1/booking.mjs</code>, and <code>**/*.md</code> matches both <code>README.md</code> and <code>docs/setup.md</code>).</li><li>Any other pattern segment matches <strong>exactly one</strong> path segment, where each <code>*</code> matches zero or more characters within that segment (never crossing <code>/</code>) and all other characters present in the pattern — including <code>.</code> — match literally.</li><li>Simplified pattern constraints: <code>**</code> only appears as a whole path segment and never as the last segment of a pattern (in GitLab, a trailing <code>**</code> acts like <code>*</code> and matches only one segment, so recursive patterns use <code>**/*</code>). Patterns do not contain <code>?</code>, <code>[</code>, <code>]</code>, <code>{</code>, <code>}</code>, or <code>\\</code> (not supported in this simplified model; in GitLab they are special wildcard, character-class, brace-expansion, or escape syntax, not literals).</li></ul><p>Return the names of all jobs that run, in their original order from <code>jobNames</code>, each at most once.</p>',
    vi: '<p>Trong <code>.gitlab-ci.yml</code> của LabFlow, các job như <code>smoke</code> hay <code>docs-check</code> dùng <code>rules:changes</code> để chỉ chạy khi tệp khớp mẫu bị sửa. Tuy nhiên, khi pipeline <strong>không</strong> có mốc Git để so (nhánh mới đẩy lần đầu, đẩy Git tag, chạy theo lịch hoặc bấm chạy trên web), GitLab luôn coi <code>changes:</code> là <code>true</code>. Đây là mô hình rút gọn của <code>rules:changes</code> trong GitLab: hỗ trợ đường dẫn chính xác, <code>*</code> và <code>**</code> không nằm ở đoạn cuối (<code>**/</code>), bỏ qua <code>compare_to</code>, <code>**</code> ở cuối mẫu, <code>?</code>, tập ký tự <code>[...]</code>, mở rộng ngoặc nhọn (<code>{...}</code>), ký tự thoát <code>\\</code> và các từ khoá khác.</p><p>Cho hai mảng song song <code>jobNames</code> và <code>jobPatterns</code> (với <code>jobPatterns[i]</code> là danh sách mẫu đường dẫn của job <em>i</em>), danh sách đường dẫn tương đối bị sửa <code>changedFiles</code>, và <code>hasBaseline</code>. Job <em>i</em> sẽ chạy khi có ít nhất một điều kiện sau:</p><ul><li><code>jobPatterns[i]</code> rỗng (job không lọc theo <code>changes:</code>).</li><li><code>hasBaseline</code> là <code>false</code> (không có mốc so nên <code>changes:</code> luôn đúng, kể cả khi <code>changedFiles</code> rỗng).</li><li><code>hasBaseline</code> là <code>true</code> và ít nhất một mẫu trong <code>jobPatterns[i]</code> khớp ít nhất một tệp trong <code>changedFiles</code> (HOẶC giữa các mẫu và các tệp).</li></ul><p><strong>Luật khớp mẫu đường dẫn</strong> (phân biệt hoa thường; đường dẫn dùng dấu <code>/</code>, không có <code>/</code> ở đầu, cuối hay hai dấu liền nhau):</p><ul><li>Tách cả mẫu lẫn đường dẫn tệp theo dấu <code>/</code> thành các đoạn.</li><li>Đoạn mẫu bằng đúng <code>**</code> khớp <strong>0 hoặc nhiều</strong> đoạn đường dẫn nguyên vẹn (nên <code>src/**/*</code> khớp cả <code>src/server.mjs</code> lẫn <code>src/api/v1/booking.mjs</code>, còn <code>**/*.md</code> khớp cả <code>README.md</code> lẫn <code>docs/setup.md</code>).</li><li>Mọi đoạn mẫu khác khớp <strong>đúng một</strong> đoạn đường dẫn, trong đó mỗi dấu <code>*</code> khớp 0 hoặc nhiều ký tự trong phạm vi đoạn đó (không vượt qua dấu <code>/</code>) và mọi ký tự khác có trong mẫu — kể cả dấu <code>.</code> — phải khớp đúng nguyên văn.</li><li>Ràng buộc rút gọn của mẫu: <code>**</code> chỉ đứng nguyên một đoạn và không bao giờ là đoạn cuối của mẫu (trong GitLab thật, <code>**</code> ở cuối chỉ khớp đúng một đoạn như <code>*</code>, nên mẫu đệ quy dùng <code>**/*</code>). Mẫu trong đề không chứa <code>?</code>, <code>[</code>, <code>]</code>, <code>{</code>, <code>}</code> hay <code>\\</code> (đã rút gọn: không hỗ trợ các ký tự này, vì trong GitLab thật chúng là ký tự đại diện, tập ký tự, mở rộng ngoặc nhọn hoặc ký tự thoát chứ không phải ký tự nguyên văn).</li></ul><p>Trả về tên mọi job được chạy theo đúng thứ tự ban đầu trong <code>jobNames</code>, mỗi job tối đa một lần.</p>',
    yc: [
      ['If <code>jobNames</code> is empty, return <code>[]</code>.', 'Nếu <code>jobNames</code> rỗng, trả về <code>[]</code>.'],
      ['If <code>hasBaseline</code> is <code>true</code> and <code>changedFiles</code> is empty, only jobs with empty <code>jobPatterns[i]</code> run.', 'Nếu <code>hasBaseline</code> là <code>true</code> và <code>changedFiles</code> rỗng, chỉ các job có <code>jobPatterns[i]</code> rỗng được chạy.'],
      ['Include each matching job name once even if several patterns or changed files match it.', 'Chỉ ghi tên mỗi job khớp một lần dù nhiều mẫu hay nhiều tệp cùng khớp.'],
      ['Do not modify the input arrays.', 'Không sửa các mảng đầu vào.'],
    ],
    goiY: [
      ['First handle the two fast paths for each job: if <code>jobPatterns[i].length === 0</code> or <code>!hasBaseline</code>, include the job immediately.', 'Xử lý hai nhánh nhanh trước cho từng job: nếu <code>jobPatterns[i].length === 0</code> hoặc <code>!hasBaseline</code> thì nhận job luôn.'],
      ['Split a pattern and a file path on <code>/</code>, then use dynamic programming (or memoized recursion) on segment indices: when the pattern segment is <code>"**"</code>, it can either consume 0 file segments or consume 1 file segment and stay on <code>"**"</code>.', 'Tách mẫu và đường dẫn theo dấu <code>/</code>, rồi dùng quy hoạch động (hoặc đệ quy có nhớ) theo chỉ số đoạn: khi đoạn mẫu là <code>"**"</code>, nó có thể ăn 0 đoạn tệp hoặc ăn 1 đoạn tệp rồi giữ nguyên ở <code>"**"</code>.'],
      ['Match a single non-<code>**</code> segment against a single file segment the same way, where <code>"*"</code> consumes 0 or more characters and every other character compares literally (do not let <code>"."</code> act as a regex wildcard).', 'Khớp một đoạn không phải <code>**</code> với một đoạn tệp theo cùng cách, trong đó <code>"*"</code> ăn 0 hoặc nhiều ký tự và mọi ký tự khác so nguyên văn (đừng để dấu <code>"."</code> thành ký tự đại diện của regex).'],
    ],
    loi: [
      ['Ignoring <code>hasBaseline === false</code> and skipping jobs when <code>changedFiles</code> is empty on a tag or scheduled pipeline.', 'Bỏ qua <code>hasBaseline === false</code> khiến job bị bỏ sót khi <code>changedFiles</code> rỗng trong pipeline tag hoặc chạy theo lịch.'],
      ['Letting <code>*</code> match across <code>/</code> so <code>*.md</code> wrongly matches <code>docs/guide.md</code>.', 'Để <code>*</code> khớp xuyên qua dấu <code>/</code> làm <code>*.md</code> khớp nhầm <code>docs/guide.md</code>.'],
      ['Requiring <code>**</code> to match at least one directory level, which makes <code>src/**/*</code> miss <code>src/server.mjs</code> and <code>**/*.md</code> miss <code>README.md</code>.', 'Bắt <code>**</code> phải khớp ít nhất một thư mục trung gian, làm <code>src/**/*</code> bỏ sót <code>src/server.mjs</code> và <code>**/*.md</code> bỏ sót <code>README.md</code>.'],
      ['Compiling globs to regular expressions without escaping <code>.</code>, so <code>package.json</code> matches <code>packageXjson</code>.', 'Đổi mẫu sang biểu thức chính quy mà quên thoát dấu <code>.</code>, làm <code>package.json</code> khớp cả <code>packageXjson</code>.'],
    ],
    gt: [
      'When a merge request passes green because a test job was silently skipped — or when a nightly pipeline unexpectedly runs a heavy build — checking both the glob scope and whether a Git baseline existed explains the behavior immediately.',
      'Khi một MR xanh bất thường vì job kiểm thử bị bỏ qua, hoặc pipeline chạy đêm tự nhiên bật build nặng, kiểm tra cả mẫu đường dẫn lẫn việc có mốc so Git hay không sẽ giải thích ngay nguyên nhân.',
    ],
    tns: [
      tn('comparison baseline', 'mốc so sánh'),
      tn('glob pattern', 'mẫu đường dẫn'),
    ],
    dau: '/** Returns names of jobs that should run, in original order */\nfunction jobsMatchingChanges(jobNames, jobPatterns, changedFiles, hasBaseline) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function jobsMatchingChanges(jobNames, jobPatterns, changedFiles, hasBaseline) {\n  function matchSegment(pat, text) {\n    const m = pat.length;\n    const n = text.length;\n    let dp = new Array(n + 1).fill(false);\n    dp[0] = true;\n    for (let i = 1; i <= m; i++) {\n      const next = new Array(n + 1).fill(false);\n      if (pat[i - 1] === \'*\') {\n        next[0] = dp[0];\n        for (let j = 1; j <= n; j++) next[j] = dp[j] || next[j - 1];\n      } else {\n        for (let j = 1; j <= n; j++) {\n          if (pat[i - 1] === text[j - 1] && dp[j - 1]) next[j] = true;\n        }\n      }\n      dp = next;\n    }\n    return dp[n];\n  }\n  function matchPath(pattern, filePath) {\n    const pSegs = pattern.split(\'/\');\n    const fSegs = filePath.split(\'/\');\n    const m = pSegs.length;\n    const n = fSegs.length;\n    let dp = new Array(n + 1).fill(false);\n    dp[0] = true;\n    for (let i = 1; i <= m; i++) {\n      const next = new Array(n + 1).fill(false);\n      if (pSegs[i - 1] === \'**\') {\n        next[0] = dp[0];\n        for (let j = 1; j <= n; j++) next[j] = dp[j] || next[j - 1];\n      } else {\n        for (let j = 1; j <= n; j++) {\n          if (dp[j - 1] && matchSegment(pSegs[i - 1], fSegs[j - 1])) next[j] = true;\n        }\n      }\n      dp = next;\n    }\n    return dp[n];\n  }\n  const result = [];\n  for (let i = 0; i < jobNames.length; i++) {\n    const patterns = jobPatterns[i];\n    if (patterns.length === 0 || !hasBaseline) {\n      result.push(jobNames[i]);\n      continue;\n    }\n    let matched = false;\n    for (let p = 0; p < patterns.length && !matched; p++) {\n      for (let f = 0; f < changedFiles.length; f++) {\n        if (matchPath(patterns[p], changedFiles[f])) {\n          matched = true;\n          break;\n        }\n      }\n    }\n    if (matched) result.push(jobNames[i]);\n  }\n  return result;\n}\n',
    cases: [
      {
        args: [
          ['test', 'smoke', 'docs-check'],
          [[], ['src/**/*', 'ci/**/*', 'package.json', '.gitlab-ci.yml'], ['**/*.md']],
          ['docs/notes.md'],
          true,
        ],
      },
      {
        args: [
          ['test', 'smoke', 'docs-check'],
          [[], ['src/**/*', 'ci/**/*', 'package.json', '.gitlab-ci.yml'], ['**/*.md']],
          [],
          false,
        ],
      },
      {
        args: [
          ['smoke', 'root-md', 'nested-only'],
          [['src/**/*'], ['*.md'], ['src/*/*.mjs']],
          ['src/server.mjs'],
          true,
        ],
      },
      {
        args: [
          ['root-md', 'any-md', 'top-src', 'deep-src'],
          [['*.md'], ['**/*.md'], ['src/*.mjs'], ['src/**/*.mjs']],
          ['docs/guide.md', 'src/api/booking.mjs'],
          true,
        ],
        an: true,
      },
      {
        args: [
          ['pkg', 'lower-app', 'ci-scripts'],
          [['package.json'], ['src/app.mjs'], ['ci/test-*.sh', 'ci/**/*']],
          ['packageXjson', 'src/App.mjs', 'ci/test-unit.sh', 'ci/test-e2e.sh'],
          true,
        ],
        an: true,
      },
      {
        args: [
          ['test', 'smoke'],
          [[], ['src/**/*']],
          [],
          true,
        ],
        an: true,
      },
      {
        args: [[], [], ['src/server.mjs'], true],
        an: true,
      },
      {
        args: [
          ['md', 'tests', 'exact-ci', 'multi-star'],
          [['**/*.md'], ['**/*.test.mjs'], ['.gitlab-ci.yml'], ['a/**/spec.*.mjs']],
          ['README.md', 'a/b/c/spec.booking.mjs'],
          true,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Ignores hasBaseline=false when changedFiles is empty', 'Bỏ qua hasBaseline=false khi changedFiles rỗng'],
        ma: 'function jobsMatchingChanges(jobNames, jobPatterns, changedFiles, hasBaseline) {\n  const toRe = (g) => {\n    const segs = g.split(\'/\');\n    const esc = (s) => s.replace(/[.+^${}()|[\\]\\\\]/g, \'\\\\$&\').replace(/\\*/g, \'[^/]*\');\n    let out = \'^\';\n    for (let i = 0; i < segs.length; i++) {\n      if (segs[i] === \'**\') {\n        if (i === 0 || segs[i - 1] !== \'**\') out += \'(?:.*/)?\';\n      } else {\n        out += esc(segs[i]);\n        if (i + 1 < segs.length) out += \'/\';\n      }\n    }\n    return new RegExp(out + \'$\');\n  };\n  return jobNames.filter((_, i) => jobPatterns[i].length === 0 || jobPatterns[i].some((g) => { const re = toRe(g); return changedFiles.some((f) => re.test(f)); }));\n}\n',
      },
      {
        ten: ['Lets * match across / directory separators', 'Cho * khớp xuyên qua dấu / phân cách thư mục'],
        ma: 'function jobsMatchingChanges(jobNames, jobPatterns, changedFiles, hasBaseline) {\n  const toRe = (g) => new RegExp(\'^\' + g.replace(/[.+^${}()|[\\]\\\\]/g, \'\\\\$&\').replace(/\\*\\*\\//g, \'(?:.*/)?\').replace(/\\*/g, \'.*\') + \'$\');\n  return jobNames.filter((_, i) => !hasBaseline || jobPatterns[i].length === 0 || jobPatterns[i].some((g) => { const re = toRe(g); return changedFiles.some((f) => re.test(f)); }));\n}\n',
      },
      {
        ten: ['Requires ** to match at least one intermediate directory', 'Bắt ** phải khớp ít nhất một thư mục trung gian'],
        ma: 'function jobsMatchingChanges(jobNames, jobPatterns, changedFiles, hasBaseline) {\n  const toRe = (g) => new RegExp(\'^\' + g.replace(/[.+^${}()|[\\]\\\\]/g, \'\\\\$&\').replace(/\\*\\*/g, \'.+\').replace(/\\*/g, \'[^/]*\') + \'$\');\n  return jobNames.filter((_, i) => !hasBaseline || jobPatterns[i].length === 0 || jobPatterns[i].some((g) => { const re = toRe(g); return changedFiles.some((f) => re.test(f)); }));\n}\n',
      },
      {
        ten: ['Does not escape literal dots when building regex', 'Quên thoát dấu chấm khi dựng biểu thức chính quy'],
        ma: 'function jobsMatchingChanges(jobNames, jobPatterns, changedFiles, hasBaseline) {\n  const toRe = (g) => new RegExp(\'^\' + g.replace(/\\*\\*\\//g, \'(?:.*/)?\').replace(/\\*\\*/g, \'.*\').replace(/\\*/g, \'[^/]*\') + \'$\');\n  return jobNames.filter((_, i) => !hasBaseline || jobPatterns[i].length === 0 || jobPatterns[i].some((g) => { const re = toRe(g); return changedFiles.some((f) => re.test(f)); }));\n}\n',
      },
    ],
  }),
]);
