/** Azure DevOps 8.2 — Azure Repos: kiểm người review bắt buộc theo đường dẫn và mô phỏng chính sách số phiếu duyệt PR. */
import { bai, mod } from './_chung.mjs';
import { tn } from '../../dsa-interview-practice/nguon/_dsa.mjs';

export default mod('azd-8-2-repos', '8.2 Azure Repos: branch policies and pull requests', [
  bai({
    ten: 'Find missing required reviewers by path filter',
    kho: 'EASY',
    phut: 10,
    ham: 'missingRequiredReviewers',
    kieu: '(string[] changedFiles, string[][] rules, string[] approvers) -> string[]',
    kn: ['path matching', 'set', 'sorting'],
    en: '<p>On LabFlow’s <code>main</code> branch in Azure Repos, blocking <strong>Automatically included reviewers</strong> policies require specific reviewer groups whenever a pull request edits sensitive paths (such as <code>/infra/*</code> or <code>/azure-pipelines.yml</code>). This function is a simplified model of path-filter matching (it supports directory wildcard and exact file rules, omitting exclusion patterns and optional reviewers).</p><p>Given <code>changedFiles</code> (file paths modified by the PR, each starting with <code>/</code>), <code>rules</code> where <code>rules[i]</code> is <code>[pathFilter, reviewerGroup]</code>, and <code>approvers</code> (groups that have already approved the PR), return the sorted list of <strong>missing</strong> required reviewer groups with no duplicates:</p><ul><li>If <code>pathFilter</code> ends with <code>/*</code>, it matches any changed file whose path starts with the prefix before <code>*</code> (including the trailing <code>/</code>). For example, <code>/infra/*</code> matches <code>/infra/main.bicep</code> and <code>/infra/net/vnet.bicep</code>, but <strong>not</strong> <code>/infra-docs/guide.md</code> or <code>/infra</code>. The root filter <code>/*</code> matches every path starting with <code>/</code>.</li><li>Otherwise, <code>pathFilter</code> matches only a changed file with the <strong>exact</strong> same path (so <code>/azure-pipelines.yml</code> does not match <code>/azure-pipelines.yml.bak</code>).</li><li>A group is required if at least one matching rule names it; return every required group that is not in <code>approvers</code>, sorted in ascending lexicographic (ASCII) order.</li></ul>',
    vi: '<p>Trên nhánh <code>main</code> của LabFlow trong Azure Repos, các chính sách bắt buộc <strong>Automatically included reviewers</strong> yêu cầu nhóm duyệt tương ứng mỗi khi pull request sửa vào đường dẫn nhạy cảm (như <code>/infra/*</code> hay <code>/azure-pipelines.yml</code>). Hàm này là mô hình rút gọn của quy tắc lọc đường dẫn (chỉ xét lọc thư mục dạng <code>/*</code> và khớp đúng tệp, bỏ qua mẫu loại trừ và chính sách tuỳ chọn).</p><p>Cho <code>changedFiles</code> (danh sách đường dẫn tệp PR đã sửa, mỗi đường dẫn bắt đầu bằng <code>/</code>), <code>rules</code> với <code>rules[i]</code> là <code>[pathFilter, reviewerGroup]</code>, và <code>approvers</code> (các nhóm đã duyệt PR), hãy trả về danh sách <strong>nhóm duyệt bắt buộc còn thiếu</strong>, không trùng lặp và sắp tăng dần:</p><ul><li>Nếu <code>pathFilter</code> kết thúc bằng <code>/*</code>, nó khớp mọi tệp có đường dẫn bắt đầu bằng phần đứng trước dấu <code>*</code> (giữ cả dấu <code>/</code> cuối). Ví dụ, <code>/infra/*</code> khớp <code>/infra/main.bicep</code> và <code>/infra/net/vnet.bicep</code>, nhưng <strong>không</strong> khớp <code>/infra-docs/guide.md</code> hay <code>/infra</code>. Mẫu gốc <code>/*</code> khớp mọi đường dẫn bắt đầu bằng <code>/</code>.</li><li>Ngược lại, <code>pathFilter</code> chỉ khớp tệp có đường dẫn <strong>giống hệt</strong> (nên <code>/azure-pipelines.yml</code> không khớp <code>/azure-pipelines.yml.bak</code>).</li><li>Một nhóm là bắt buộc nếu có ít nhất một luật khớp gọi tên nó; trả về mọi nhóm bắt buộc chưa nằm trong <code>approvers</code>, sắp tăng dần theo thứ tự từ điển (ASCII).</li></ul>',
    yc: [
      ['All path and group comparisons are <strong>case-sensitive</strong>.', 'Mọi phép so sánh đường dẫn và tên nhóm đều <strong>phân biệt chữ hoa thường</strong>.'],
      ['If multiple rules require the same group, include that group at most once in the result.', 'Nếu nhiều luật cùng yêu cầu một nhóm, chỉ đưa nhóm đó vào kết quả đúng một lần.'],
      ['If <code>changedFiles</code> or <code>rules</code> is empty, or every required group is already in <code>approvers</code>, return <code>[]</code>.', 'Nếu <code>changedFiles</code> hoặc <code>rules</code> rỗng, hoặc mọi nhóm bắt buộc đều đã có trong <code>approvers</code>, trả về <code>[]</code>.'],
    ],
    goiY: [
      ['Put <code>approvers</code> into a <code>Set</code> so checking whether a group already approved is O(1).', 'Đưa <code>approvers</code> vào một <code>Set</code> để kiểm nhóm đã duyệt chưa trong O(1).'],
      ['For a wildcard filter ending in <code>/*</code>, keep the trailing slash: <code>const prefix = pathFilter.slice(0, -1);</code> and test <code>file.startsWith(prefix)</code>.', 'Với luật kết thúc bằng <code>/*</code>, giữ lại dấu gạch chéo cuối: <code>const prefix = pathFilter.slice(0, -1);</code> rồi kiểm <code>file.startsWith(prefix)</code>.'],
      ['Collect missing groups in a <code>Set</code> to remove duplicates, then convert to an array and sort in ASCII order.', 'Gom các nhóm còn thiếu vào <code>Set</code> để bỏ trùng, rồi đổi sang mảng và sắp theo thứ tự ASCII.'],
    ],
    loi: [
      ['Stripping both <code>/</code> and <code>*</code> (turning <code>/infra/*</code> into <code>/infra</code>), which falsely triggers on sibling folders like <code>/infra-docs/guide.md</code>.', 'Cắt cả dấu <code>/</code> lẫn <code>*</code> (biến <code>/infra/*</code> thành <code>/infra</code>), làm kích hoạt nhầm trên thư mục khác như <code>/infra-docs/guide.md</code>.'],
      ['Using <code>startsWith</code> for exact-file filters too, causing <code>/azure-pipelines.yml</code> to match <code>/azure-pipelines.yml.bak</code>.', 'Dùng <code>startsWith</code> luôn cho luật tệp cụ thể, làm <code>/azure-pipelines.yml</code> khớp nhầm <code>/azure-pipelines.yml.bak</code>.'],
      ['Pushing a group every time a matching file or rule is seen without deduplicating or sorting the result.', 'Đẩy tên nhóm vào mảng mỗi lần gặp tệp hoặc luật khớp mà không khử trùng lặp hoặc quên sắp xếp kết quả.'],
    ],
    gt: [
      'When a PR is blocked on a required-reviewer policy, checking path filters tells you immediately which team owns the edited file and whether a typo in a filter is pulling in the wrong reviewers.',
      'Khi một PR bị chặn bởi chính sách người review bắt buộc, kiểm bộ lọc đường dẫn giúp bạn biết ngay đội nào phụ trách tệp vừa sửa và liệu bộ lọc có đang gọi nhầm nhóm hay không.',
    ],
    tns: [
      tn('required reviewer', 'người review bắt buộc'),
      tn('path filter', 'bộ lọc đường dẫn'),
    ],
    dau: '/** rules[i] = [pathFilter, reviewerGroup]. Returns sorted unique missing required reviewer groups */\nfunction missingRequiredReviewers(changedFiles, rules, approvers) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function missingRequiredReviewers(changedFiles, rules, approvers) {\n  const approved = new Set(approvers);\n  const missing = new Set();\n  for (let i = 0; i < rules.length; i++) {\n    const [pattern, group] = rules[i];\n    if (approved.has(group) || missing.has(group)) continue;\n    const isDir = pattern.endsWith(\'/*\');\n    const prefix = isDir ? pattern.slice(0, -1) : pattern;\n    for (let j = 0; j < changedFiles.length; j++) {\n      const file = changedFiles[j];\n      const matched = isDir ? file.startsWith(prefix) : file === pattern;\n      if (matched) {\n        missing.add(group);\n        break;\n      }\n    }\n  }\n  return [...missing].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
    cases: [
      {
        args: [
          ['/infra/main.bicep', '/src/bookings.js'],
          [['/infra/*', 'infra-lead'], ['/azure-pipelines.yml', 'ci-lead']],
          [],
        ],
      },
      {
        args: [
          ['/infra-docs/guide.md', '/azure-pipelines.yml.bak', '/security/rbac.json', '/db/migrations/001.sql'],
          [['/infra/*', 'infra-lead'], ['/azure-pipelines.yml', 'ci-lead'], ['/security/*', 'sec-lead'], ['/db/migrations/*', 'db-lead']],
          ['sec-lead'],
        ],
      },
      {
        args: [
          ['/infra/vnet.bicep', '/azure-pipelines.yml', '/security/policy.json'],
          [['/infra/*', 'ops-team'], ['/azure-pipelines.yml', 'ops-team'], ['/security/*', 'app-sec'], ['/infra/vnet.bicep', 'net-team']],
          [],
        ],
      },
      {
        args: [
          [],
          [['/infra/*', 'infra-lead'], ['/*', 'core-team']],
          [],
        ],
        an: true,
      },
      {
        args: [
          ['/infra/main.bicep', '/src/app.js'],
          [['/infra/*', 'infra-lead']],
          ['infra-lead', 'qa-team'],
        ],
        an: true,
      },
      {
        args: [
          ['/README.md', '/src/auth'],
          [['/*', 'all-maintainers'], ['/src/auth/*', 'auth-team']],
          [],
        ],
        an: true,
      },
      {
        args: [
          ['/Infra/main.bicep', '/infra/app/container.bicep', '/azure-pipelines.yml'],
          [['/infra/*', 'infra-lead'], ['/azure-pipelines.yml', 'ci-lead'], ['/infra/app/*', 'app-ops']],
          ['Infra-Lead'],
        ],
        an: true,
      },
      {
        args: [
          ['/infra/main.bicep', '/azure-pipelines.yml'],
          [],
          [],
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Strips the trailing slash from /* directory filters', 'Cắt mất dấu gạch chéo cuối của luật thư mục /*'],
        ma: 'function missingRequiredReviewers(changedFiles, rules, approvers) {\n  const approved = new Set(approvers);\n  const missing = new Set();\n  for (const [pattern, group] of rules) {\n    if (approved.has(group)) continue;\n    const isDir = pattern.endsWith(\'/*\');\n    const prefix = isDir ? pattern.slice(0, -2) : pattern;\n    for (const file of changedFiles) {\n      if (isDir ? file.startsWith(prefix) : file === pattern) { missing.add(group); break; }\n    }\n  }\n  return [...missing].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
      },
      {
        ten: ['Uses startsWith on exact-file rules too', 'Dùng startsWith cho cả luật khớp đúng tệp'],
        ma: 'function missingRequiredReviewers(changedFiles, rules, approvers) {\n  const approved = new Set(approvers);\n  const missing = new Set();\n  for (const [pattern, group] of rules) {\n    if (approved.has(group)) continue;\n    const prefix = pattern.endsWith(\'/*\') ? pattern.slice(0, -1) : pattern;\n    for (const file of changedFiles) {\n      if (file.startsWith(prefix)) { missing.add(group); break; }\n    }\n  }\n  return [...missing].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n}\n',
      },
      {
        ten: ['Forgets to deduplicate or sort missing reviewer groups', 'Quên khử trùng lặp hoặc sắp xếp các nhóm duyệt còn thiếu'],
        ma: 'function missingRequiredReviewers(changedFiles, rules, approvers) {\n  const approved = new Set(approvers);\n  const missing = [];\n  for (const [pattern, group] of rules) {\n    if (approved.has(group)) continue;\n    const isDir = pattern.endsWith(\'/*\');\n    const prefix = isDir ? pattern.slice(0, -1) : pattern;\n    for (const file of changedFiles) {\n      if (isDir ? file.startsWith(prefix) : file === pattern) { missing.push(group); break; }\n    }\n  }\n  return missing;\n}\n',
      },
    ],
  }),
  bai({
    ten: 'Evaluate PR approver-count branch policy',
    kho: 'MEDIUM',
    phut: 16,
    ham: 'prApproverBlockers',
    kieu: '(string creator, string[][] events, int minApprovers, bool creatorVoteCounts, bool allowDownvotes, bool resetOnSourcePush) -> string[]',
    kn: ['state simulation', 'hash map', 'policy evaluation'],
    en: '<p>When LabFlow’s Complete button on a pull request turns gray, the first thing you inspect is the <strong>Require a minimum number of reviewers</strong> branch policy (<code>az repos policy approver-count create</code>). This function is a simplified model of that policy: it simulates reviewer votes and source-branch pushes locally (modeling the four flags of <code>az repos policy approver-count create</code>, while omitting the separate UI/API option to also reset rejection/wait votes, bypass permissions, build checks, and comment threads).</p><p>You are given the PR author <code>creator</code>, a chronological list <code>events</code>, an integer <code>minApprovers</code> (<code>&gt;= 0</code>), and three policy flags: <code>creatorVoteCounts</code>, <code>allowDownvotes</code>, and <code>resetOnSourcePush</code>. Each item in <code>events</code> is either:</p><ul><li><code>["vote", reviewer, voteType]</code> where <code>voteType</code> is <code>approve</code>, <code>approve-with-suggestions</code>, <code>wait-for-author</code>, <code>reject</code>, or <code>reset</code>.</li><li><code>["push", commitId]</code> representing a new commit pushed to the PR source branch.</li></ul><p>Start with no active votes and apply <code>events</code> in order:</p><ul><li>On <code>push</code>: if <code>resetOnSourcePush</code> is <code>true</code>, clear every active <strong>approval</strong> vote (<code>approve</code> and <code>approve-with-suggestions</code>), while <strong>keeping</strong> <code>wait-for-author</code> and <code>reject</code> votes (matching <code>--reset-on-source-push</code> / "Reset all approval votes" in Azure Repos); if <code>false</code>, keep all existing votes.</li><li>On <code>vote</code>: if <code>voteType</code> is <code>reset</code>, remove <code>reviewer</code>’s active vote; otherwise, set <code>reviewer</code>’s active vote to <code>voteType</code> (overwriting any previous vote from that reviewer).</li></ul><p>After all events, count <code>validApprovals</code>: distinct reviewers whose active vote is <code>approve</code> or <code>approve-with-suggestions</code>, <strong>excluding</strong> <code>creator</code> when <code>creatorVoteCounts</code> is <code>false</code>. Return the list of blocking reason codes (or <code>[]</code> if the policy passes):</p><ul><li>If <code>validApprovals &lt; minApprovers</code>, include <code>"min-approvers"</code> first.</li><li>If <code>allowDownvotes</code> is <code>false</code>, append <code>"downvote:" + reviewer</code> for every reviewer whose active vote is <code>wait-for-author</code> or <code>reject</code>, sorted in ascending lexicographic (ASCII) order by <code>reviewer</code>.</li></ul>',
    vi: '<p>Khi nút Complete của một pull request trên LabFlow bị xám, thứ đầu tiên bạn kiểm là chính sách <strong>Require a minimum number of reviewers</strong> (<code>az repos policy approver-count create</code>). Hàm này là mô hình rút gọn của chính sách đó: mô phỏng dòng sự kiện bỏ phiếu và đẩy commit trên nhánh nguồn (theo bốn cờ của <code>az repos policy approver-count create</code>, bỏ qua tuỳ chọn riêng trên giao diện/API để xoá cả phiếu chặn, quyền bypass, build validation và bình luận).</p><p>Cho tác giả PR <code>creator</code>, danh sách sự kiện theo thứ tự thời gian <code>events</code>, số nguyên <code>minApprovers</code> (<code>&gt;= 0</code>) và ba cờ chính sách: <code>creatorVoteCounts</code>, <code>allowDownvotes</code>, <code>resetOnSourcePush</code>. Mỗi phần tử của <code>events</code> thuộc một trong hai dạng:</p><ul><li><code>["vote", reviewer, voteType]</code> với <code>voteType</code> là <code>approve</code>, <code>approve-with-suggestions</code>, <code>wait-for-author</code>, <code>reject</code>, hoặc <code>reset</code>.</li><li><code>["push", commitId]</code> biểu diễn một commit mới đẩy lên nhánh nguồn của PR.</li></ul><p>Bắt đầu từ trạng thái chưa có phiếu nào và áp dụng <code>events</code> lần lượt:</p><ul><li>Gặp <code>push</code>: nếu <code>resetOnSourcePush</code> là <code>true</code>, xoá mọi phiếu <strong>duyệt</strong> đang hiệu lực (<code>approve</code> và <code>approve-with-suggestions</code>), nhưng <strong>giữ nguyên</strong> phiếu <code>wait-for-author</code> và <code>reject</code> (đúng hành vi của <code>--reset-on-source-push</code> / tuỳ chọn "Reset all approval votes" trên Azure Repos); nếu <code>false</code>, giữ nguyên toàn bộ phiếu hiện tại.</li><li>Gặp <code>vote</code>: nếu <code>voteType</code> là <code>reset</code>, gỡ phiếu đang có của <code>reviewer</code>; ngược lại, đặt phiếu hiện tại của <code>reviewer</code> thành <code>voteType</code> (ghi đè phiếu cũ của chính người đó).</li></ul><p>Sau khi duyệt hết sự kiện, đếm <code>validApprovals</code>: số người khác nhau đang giữ phiếu <code>approve</code> hoặc <code>approve-with-suggestions</code>, <strong>không tính</strong> <code>creator</code> khi <code>creatorVoteCounts</code> là <code>false</code>. Trả về danh sách mã lý do chặn (hoặc <code>[]</code> nếu đạt):</p><ul><li>Nếu <code>validApprovals &lt; minApprovers</code>, đưa <code>"min-approvers"</code> vào đầu danh sách.</li><li>Nếu <code>allowDownvotes</code> là <code>false</code>, thêm <code>"downvote:" + reviewer</code> cho mọi người đang giữ phiếu <code>wait-for-author</code> hoặc <code>reject</code>, sắp tăng dần theo thứ tự từ điển (ASCII) của <code>reviewer</code>.</li></ul>',
    yc: [
      ['<code>creatorVoteCounts</code> only controls whether the author’s approving vote counts toward <code>minApprovers</code>; when <code>allowDownvotes</code> is <code>false</code>, any active <code>wait-for-author</code> or <code>reject</code> vote blocks merge (and survives source pushes until the reviewer changes or resets it).', '<code>creatorVoteCounts</code> chỉ quyết định phiếu duyệt của tác giả có được tính vào <code>minApprovers</code> hay không; khi <code>allowDownvotes</code> là <code>false</code>, bất kỳ phiếu <code>wait-for-author</code> hay <code>reject</code> nào đang hiệu lực đều chặn gộp (và vẫn giữ nguyên sau khi đẩy commit mới cho tới khi người duyệt đổi hoặc rút phiếu).'],
      ['When <code>allowDownvotes</code> is <code>true</code>, <code>wait-for-author</code> and <code>reject</code> do not block merge, and they do not count as approvals.', 'Khi <code>allowDownvotes</code> là <code>true</code>, <code>wait-for-author</code> và <code>reject</code> không chặn gộp, và cũng không được tính là phiếu duyệt.'],
      ['All identifiers are case-sensitive ASCII strings. If <code>events</code> is empty, there are 0 approvals and 0 downvotes.', 'Mọi tên định danh đều là chuỗi ASCII phân biệt chữ hoa thường. Nếu <code>events</code> rỗng, có 0 phiếu duyệt và 0 phiếu chặn.'],
    ],
    goiY: [
      ['Track each reviewer’s current vote in a <code>Map</code> from <code>reviewer</code> to <code>voteType</code> so later votes overwrite earlier ones.', 'Theo dõi phiếu hiện tại của từng người bằng một <code>Map</code> từ <code>reviewer</code> sang <code>voteType</code> để phiếu sau ghi đè phiếu trước.'],
      ['On a <code>push</code> event with <code>resetOnSourcePush === true</code>, remove only entries in <code>votes</code> whose value is <code>approve</code> or <code>approve-with-suggestions</code> (leaving <code>wait-for-author</code> and <code>reject</code> intact); on a <code>reset</code> vote, call <code>votes.delete(reviewer)</code>.', 'Khi gặp <code>push</code> mà <code>resetOnSourcePush === true</code>, chỉ xoá các mục trong <code>votes</code> có giá trị <code>approve</code> hoặc <code>approve-with-suggestions</code> (giữ nguyên <code>wait-for-author</code> và <code>reject</code>); khi gặp phiếu <code>reset</code>, gọi <code>votes.delete(reviewer)</code>.'],
      ['After the loop, count approvals (<code>approve</code> or <code>approve-with-suggestions</code>, skipping <code>creator</code> if <code>!creatorVoteCounts</code>) and collect/sort all active <code>wait-for-author</code> / <code>reject</code> voters if <code>!allowDownvotes</code>.', 'Sau vòng lặp, đếm phiếu duyệt (<code>approve</code> hoặc <code>approve-with-suggestions</code>, bỏ qua <code>creator</code> nếu <code>!creatorVoteCounts</code>) rồi gom và sắp tên những người đang giữ <code>wait-for-author</code> / <code>reject</code> nếu <code>!allowDownvotes</code>.'],
    ],
    loi: [
      ['Counting <code>creator</code>’s self-approval when <code>creatorVoteCounts</code> is <code>false</code>.', 'Tính luôn phiếu tự duyệt của <code>creator</code> khi <code>creatorVoteCounts</code> là <code>false</code>.'],
      ['Ignoring <code>approve-with-suggestions</code> instead of counting it as an approval.', 'Bỏ qua <code>approve-with-suggestions</code> thay vì tính nó là một phiếu duyệt hợp lệ.'],
      ['Clearing all votes (including <code>wait-for-author</code> and <code>reject</code>) on <code>push</code> instead of resetting only approval votes.', 'Xoá sạch toàn bộ phiếu (kể cả <code>wait-for-author</code> và <code>reject</code>) khi gặp <code>push</code> thay vì chỉ xoá các phiếu duyệt.'],
      ['Counting every <code>approve</code> event in the log instead of keeping only each reviewer’s latest active vote (double-counting repeat votes or forgetting <code>reset</code> and <code>push</code>).', 'Đếm từng sự kiện <code>approve</code> trong nhật ký thay vì chỉ giữ phiếu hiệu lực mới nhất của mỗi người (đếm đúp phiếu lặp hoặc quên <code>reset</code> và <code>push</code>).'],
    ],
    gt: [
      'When a PR shows two green checkmarks earlier in the timeline yet still refuses to merge, replaying approval resets on source push, persistent Wait-for-author/Reject votes, and self-approval rules explains the block in seconds.',
      'Khi một PR từng có hai lượt duyệt nhưng vẫn bị khoá nút gộp, lần lại luật xoá phiếu duyệt lúc đẩy commit mới, phiếu Wait-for-author/Reject vẫn tồn tại sau push và luật không tính phiếu tự duyệt sẽ giải thích lý do bị chặn trong vài giây.',
    ],
    tns: [
      tn('branch policy', 'chính sách nhánh'),
      tn('reset on source push', 'xoá phiếu duyệt khi đẩy commit mới'),
      tn('downvote', 'phiếu chặn / yêu cầu sửa'),
    ],
    dau: '/** Returns blocking reasons ("min-approvers" and/or sorted "downvote:<reviewer>"), or [] if policy passes */\nfunction prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  // Write your solution here\n  return [];\n}\n',
    giai: 'function prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  const votes = new Map();\n  for (let i = 0; i < events.length; i++) {\n    const ev = events[i];\n    if (ev[0] === \'push\') {\n      if (resetOnSourcePush) {\n        for (const [reviewer, voteType] of votes.entries()) {\n          if (voteType === \'approve\' || voteType === \'approve-with-suggestions\') {\n            votes.delete(reviewer);\n          }\n        }\n      }\n    } else if (ev[0] === \'vote\') {\n      const reviewer = ev[1];\n      const voteType = ev[2];\n      if (voteType === \'reset\') votes.delete(reviewer);\n      else votes.set(reviewer, voteType);\n    }\n  }\n  let validApprovals = 0;\n  const downvoters = [];\n  for (const [reviewer, voteType] of votes.entries()) {\n    if (voteType === \'approve\' || voteType === \'approve-with-suggestions\') {\n      if (creatorVoteCounts || reviewer !== creator) validApprovals++;\n    } else if (voteType === \'wait-for-author\' || voteType === \'reject\') {\n      if (!allowDownvotes) downvoters.push(reviewer);\n    }\n  }\n  downvoters.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  const blockers = [];\n  if (validApprovals < minApprovers) blockers.push(\'min-approvers\');\n  for (let i = 0; i < downvoters.length; i++) blockers.push(\'downvote:\' + downvoters[i]);\n  return blockers;\n}\n',
    cases: [
      {
        args: [
          'dev-a',
          [['vote', 'dev-a', 'approve'], ['vote', 'dev-b', 'approve']],
          2, false, false, true,
        ],
      },
      {
        args: [
          'dev-a',
          [
            ['vote', 'dev-b', 'approve'],
            ['vote', 'dev-c', 'approve-with-suggestions'],
            ['push', 'c2'],
            ['vote', 'dev-b', 'approve'],
          ],
          2, false, false, true,
        ],
      },
      {
        args: [
          'dev-a',
          [['vote', 'dev-b', 'approve'], ['vote', 'lead-1', 'wait-for-author']],
          2, false, false, true,
        ],
      },
      {
        args: ['dev-a', [], 1, false, false, true],
        an: true,
      },
      {
        args: [
          'dev-a',
          [
            ['vote', 'dev-b', 'approve'],
            ['push', 'c2'],
            ['vote', 'dev-c', 'approve-with-suggestions'],
          ],
          2, false, false, false,
        ],
        an: true,
      },
      {
        args: [
          'dev-a',
          [
            ['vote', 'dev-b', 'reject'],
            ['vote', 'dev-b', 'approve'],
            ['vote', 'dev-b', 'approve'],
            ['vote', 'dev-c', 'approve'],
            ['vote', 'dev-c', 'reset'],
          ],
          2, false, false, true,
        ],
        an: true,
      },
      {
        args: [
          'dev-a',
          [
            ['vote', 'dev-a', 'approve-with-suggestions'],
            ['vote', 'dev-b', 'approve'],
            ['vote', 'sec-1', 'reject'],
          ],
          2, true, true, true,
        ],
        an: true,
      },
      {
        args: [
          'dev-a',
          [
            ['vote', 'dev-z', 'reject'],
            ['vote', 'qa-1', 'wait-for-author'],
            ['vote', 'dev-w', 'wait-for-author'],
            ['push', 'c2'],
            ['vote', 'dev-b', 'approve'],
            ['vote', 'dev-c', 'approve-with-suggestions'],
            ['vote', 'dev-w', 'reset'],
            ['vote', 'ops-1', 'reject'],
            ['vote', 'arch-1', 'wait-for-author'],
          ],
          2, false, false, true,
        ],
        an: true,
      },
    ],
    saiMau: [
      {
        ten: ['Counts creator self-approval even when creatorVoteCounts is false', 'Tính phiếu tự duyệt của tác giả dù creatorVoteCounts là false'],
        ma: 'function prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  const votes = new Map();\n  for (const ev of events) {\n    if (ev[0] === \'push\') { if (resetOnSourcePush) { for (const [r, v] of votes) { if (v === \'approve\' || v === \'approve-with-suggestions\') votes.delete(r); } } }\n    else if (ev[2] === \'reset\') votes.delete(ev[1]);\n    else votes.set(ev[1], ev[2]);\n  }\n  let ok = 0; const dn = [];\n  for (const [r, v] of votes) {\n    if (v === \'approve\' || v === \'approve-with-suggestions\') ok++;\n    else if (!allowDownvotes) dn.push(r);\n  }\n  dn.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  const out = ok < minApprovers ? [\'min-approvers\'] : [];\n  for (const r of dn) out.push(\'downvote:\' + r);\n  return out;\n}\n',
      },
      {
        ten: ['Does not count approve-with-suggestions as an approval', 'Không tính approve-with-suggestions là phiếu duyệt'],
        ma: 'function prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  const votes = new Map();\n  for (const ev of events) {\n    if (ev[0] === \'push\') { if (resetOnSourcePush) { for (const [r, v] of votes) { if (v === \'approve\' || v === \'approve-with-suggestions\') votes.delete(r); } } }\n    else if (ev[2] === \'reset\') votes.delete(ev[1]);\n    else votes.set(ev[1], ev[2]);\n  }\n  let ok = 0; const dn = [];\n  for (const [r, v] of votes) {\n    if (v === \'approve\') { if (creatorVoteCounts || r !== creator) ok++; }\n    else if ((v === \'wait-for-author\' || v === \'reject\') && !allowDownvotes) dn.push(r);\n  }\n  dn.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  const out = ok < minApprovers ? [\'min-approvers\'] : [];\n  for (const r of dn) out.push(\'downvote:\' + r);\n  return out;\n}\n',
      },
      {
        ten: ['Ignores resetOnSourcePush on push events', 'Bỏ qua resetOnSourcePush khi có sự kiện push'],
        ma: 'function prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  const votes = new Map();\n  for (const ev of events) {\n    if (ev[0] === \'vote\') {\n      if (ev[2] === \'reset\') votes.delete(ev[1]);\n      else votes.set(ev[1], ev[2]);\n    }\n  }\n  let ok = 0; const dn = [];\n  for (const [r, v] of votes) {\n    if (v === \'approve\' || v === \'approve-with-suggestions\') { if (creatorVoteCounts || r !== creator) ok++; }\n    else if (!allowDownvotes) dn.push(r);\n  }\n  dn.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  const out = ok < minApprovers ? [\'min-approvers\'] : [];\n  for (const r of dn) out.push(\'downvote:\' + r);\n  return out;\n}\n',
      },
      {
        ten: ['Clears wait-for-author and reject votes on push too', 'Xoá luôn phiếu wait-for-author và reject khi có push'],
        ma: 'function prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  const votes = new Map();\n  for (const ev of events) {\n    if (ev[0] === \'push\') { if (resetOnSourcePush) votes.clear(); }\n    else if (ev[2] === \'reset\') votes.delete(ev[1]);\n    else votes.set(ev[1], ev[2]);\n  }\n  let ok = 0; const dn = [];\n  for (const [r, v] of votes) {\n    if (v === \'approve\' || v === \'approve-with-suggestions\') { if (creatorVoteCounts || r !== creator) ok++; }\n    else if (!allowDownvotes) dn.push(r);\n  }\n  dn.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));\n  const out = ok < minApprovers ? [\'min-approvers\'] : [];\n  for (const r of dn) out.push(\'downvote:\' + r);\n  return out;\n}\n',
      },
      {
        ten: ['Counts approval events directly instead of latest vote per reviewer', 'Đếm trực tiếp từng sự kiện approve thay vì phiếu mới nhất của mỗi người'],
        ma: 'function prApproverBlockers(creator, events, minApprovers, creatorVoteCounts, allowDownvotes, resetOnSourcePush) {\n  let ok = 0; const dn = new Set();\n  for (const ev of events) {\n    if (ev[0] === \'push\' && resetOnSourcePush) { ok = 0; }\n    else if (ev[0] === \'vote\') {\n      const [, r, v] = ev;\n      if (v === \'approve\' || v === \'approve-with-suggestions\') { if (creatorVoteCounts || r !== creator) ok++; dn.delete(r); }\n      else if (v === \'reset\') { dn.delete(r); }\n      else if (!allowDownvotes) dn.add(r);\n    }\n  }\n  const out = ok < minApprovers ? [\'min-approvers\'] : [];\n  for (const r of [...dn].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) out.push(\'downvote:\' + r);\n  return out;\n}\n',
      },
    ],
  }),
]);
