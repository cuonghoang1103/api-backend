/**
 * Jenkins and GitLab CI: đề PE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/JENKINS-GITLAB-CI-PE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "jenkins-gitlab-ci",
 "ten": [
  "Jenkins and GitLab CI",
  "Jenkins and GitLab CI"
 ],
 "ngon": "bash",
 "may": [
  "Bash with awk, sed, grep, sort, cut and tr; no cluster and no cloud account needed",
  "Bash cùng awk, sed, grep, sort, cut, tr; không cần cụm máy hay tài khoản đám mây"
 ],
 "duoi": ".sh",
 "lenh": "bash Q1.sh",
 "loai": "PE",
 "thuTu": 10,
 "ma": "PE",
 "tu": 0,
 "den": 12,
 "tenEn": "Practical Exam: Jenkins and GitLab CI Operations (Ch. 0-12)",
 "tenVi": "Thi thực hành: Vận hành Jenkins và GitLab CI (Chương 0-12)",
 "moTaEn": "This practical exam tests hands-on CI/CD engineering tasks across Jenkins and GitLab CI using POSIX-portable Bash scripts. You will evaluate Jenkins post conditions and folder matrix ACLs, schedule GitLab CI DAG pipelines, resolve CI/CD variables with masking checks, and analyze pipeline failure and retry telemetry.",
 "moTaVi": "Đề thi thực hành kiểm tra kỹ năng viết script Bash tương thích POSIX cho các bài toán vận hành thực tế trên Jenkins và GitLab CI. Người thi sẽ mô phỏng khối post và phân quyền folder matrix của Jenkins, lập lịch pipeline DAG của GitLab CI, tính biến CI/CD kèm kiểm điều kiện Masked, và phân tích nhật ký lỗi cùng test chập chờn.",
 "cau": [],
 "lap_trinh": [
  {
   "id": "PE-A",
   "points": 2,
   "en": "<p>Write a Bash function <code>eval_jenkins_post</code> (compatible with both Bash 3.2 and Bash 5, using only builtins and POSIX <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code>) to simulate a Jenkins Declarative Pipeline run, its <code>post</code> blocks, and <code>skipStagesAfterUnstable()</code>.</p><p><b>Parameters:</b></p><ul><li><code>$1</code>: build metadata <code>prev_result|skip_after_unstable</code>, where <code>prev_result</code> is one of <code>SUCCESS</code>, <code>UNSTABLE</code>, <code>FAILURE</code>, <code>ABORTED</code>, or <code>NONE</code> (first build), and <code>skip_after_unstable</code> is <code>1</code> or <code>0</code>.</li><li><code>$2</code>: newline-separated stage rows <code>stage_name|step_result|post_conds_csv|post_effect</code>. Ignore blank lines and lines starting with <code>#</code>. <code>step_result</code> is <code>SUCCESS</code>, <code>UNSTABLE</code>, <code>FAILURE</code>, or <code>ABORTED</code>. <code>post_conds_csv</code> is a comma-separated list of defined stage <code>post</code> conditions in arbitrary order (or <code>-</code>). <code>post_effect</code> is <code>-</code> or <code>cond=RESULT</code> (for example <code>always=UNSTABLE</code> when <code>junit</code> marks a failing test).</li><li><code>$3</code>: comma-separated pipeline-level <code>post</code> conditions in arbitrary order (or <code>-</code>).</li></ul><p><b>Rules:</b></p><ol><li>Result severity order is <code>SUCCESS &lt; UNSTABLE &lt; FAILURE &lt; ABORTED</code>. Results only worsen: <code>worse(a, b)</code> returns the more severe one. Start with <code>build_res = SUCCESS</code>.</li><li>Every <code>post</code> block evaluates defined conditions at most once in Jenkins's fixed order: <code>always</code>, <code>changed</code>, <code>fixed</code>, <code>regression</code>, <code>aborted</code>, <code>failure</code>, <code>success</code>, <code>unstable</code>, <code>unsuccessful</code>, <code>cleanup</code>.</li><li>Condition triggers for current result <code>curr</code> and previous result <code>prev</code>: <code>always</code> and <code>cleanup</code> always run; <code>changed</code> runs when <code>prev != NONE</code> and <code>curr != prev</code>; <code>fixed</code> runs when <code>curr == SUCCESS</code> and <code>prev</code> is <code>FAILURE</code> or <code>UNSTABLE</code> (not <code>ABORTED</code>); <code>regression</code> runs when <code>curr != SUCCESS</code> and <code>prev == SUCCESS</code>; <code>aborted</code>/<code>failure</code>/<code>success</code>/<code>unstable</code> match their exact result; <code>unsuccessful</code> runs when <code>curr != SUCCESS</code>.</li><li>For each stage in order: if <code>build_res</code> is <code>FAILURE</code>, <code>ABORTED</code>, or (<code>UNSTABLE</code> with <code>skip_after_unstable == 1</code>), print <code>STAGE &lt;name&gt; SKIPPED post=none</code> and move on. Otherwise start with <code>stage_res = step_result</code>, and iterate over each defined stage <code>post</code> condition in Jenkins's fixed order: before checking each condition, recompute <code>curr = worse(build_res, stage_res)</code> (not <code>stage_res</code> alone!) and evaluate against <code>curr</code> and <code>prev_result</code>. If a triggered condition matches <code>cond</code> in <code>post_effect</code>, immediately update <code>stage_res = worse(stage_res, RESULT)</code> so later conditions in the same block recompute <code>curr</code> with the updated <code>stage_res</code> (if <code>cond</code> is not in <code>post_conds_csv</code> or does not trigger, <code>post_effect</code> has no effect). Then update <code>build_res = worse(build_res, stage_res)</code> and print <code>STAGE &lt;name&gt; &lt;stage_res&gt; post=&lt;csv_or_none&gt;</code>.</li><li>After all stages, evaluate pipeline <code>post</code> against final <code>build_res</code> and <code>prev_result</code>, and print <code>PIPELINE &lt;build_res&gt; post=&lt;csv_or_none&gt;</code>.</li></ol>",
   "vi": "<p>Viết hàm Bash <code>eval_jenkins_post</code> (chạy được trên cả Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code> chuẩn POSIX) để mô phỏng một lượt chạy Jenkins Declarative Pipeline cùng các khối <code>post</code> và tuỳ chọn <code>skipStagesAfterUnstable()</code>.</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: thông tin lượt chạy dạng <code>prev_result|skip_after_unstable</code>, trong đó <code>prev_result</code> là <code>SUCCESS</code>, <code>UNSTABLE</code>, <code>FAILURE</code>, <code>ABORTED</code> hoặc <code>NONE</code> (build đầu tiên), còn <code>skip_after_unstable</code> là <code>1</code> hoặc <code>0</code>.</li><li><code>$2</code>: bảng stage nhiều dòng dạng <code>stage_name|step_result|post_conds_csv|post_effect</code>. Bỏ qua dòng trống và dòng bắt đầu bằng <code>#</code>. <code>step_result</code> là <code>SUCCESS</code>, <code>UNSTABLE</code>, <code>FAILURE</code> hoặc <code>ABORTED</code>. <code>post_conds_csv</code> là danh sách điều kiện <code>post</code> của stage cách nhau bởi dấu phẩy theo thứ tự bất kỳ (hoặc <code>-</code>). <code>post_effect</code> là <code>-</code> hoặc <code>cond=RESULT</code> (ví dụ <code>always=UNSTABLE</code> khi bước <code>junit</code> thấy test hỏng).</li><li><code>$3</code>: danh sách điều kiện <code>post</code> ở cấp pipeline cách nhau bởi dấu phẩy theo thứ tự bất kỳ (hoặc <code>-</code>).</li></ul><p><b>Quy tắc:</b></p><ol><li>Thứ tự mức độ xấu dần là <code>SUCCESS &lt; UNSTABLE &lt; FAILURE &lt; ABORTED</code>. Kết quả chỉ xấu đi: <code>worse(a, b)</code> lấy mức nặng hơn. Bắt đầu với <code>build_res = SUCCESS</code>.</li><li>Mọi khối <code>post</code> xét từng điều kiện đã khai tối đa một lần theo đúng thứ tự cố định của Jenkins: <code>always</code>, <code>changed</code>, <code>fixed</code>, <code>regression</code>, <code>aborted</code>, <code>failure</code>, <code>success</code>, <code>unstable</code>, <code>unsuccessful</code>, <code>cleanup</code>.</li><li>Điều kiện khớp với kết quả hiện tại <code>curr</code> và lượt trước <code>prev</code>: <code>always</code> và <code>cleanup</code> luôn chạy; <code>changed</code> chạy khi <code>prev != NONE</code> và <code>curr != prev</code>; <code>fixed</code> chạy khi <code>curr == SUCCESS</code> và <code>prev</code> là <code>FAILURE</code> hoặc <code>UNSTABLE</code> (không gồm <code>ABORTED</code>); <code>regression</code> chạy khi <code>curr != SUCCESS</code> và <code>prev == SUCCESS</code>; <code>aborted</code>/<code>failure</code>/<code>success</code>/<code>unstable</code> khớp đúng tên trạng thái; <code>unsuccessful</code> chạy khi <code>curr != SUCCESS</code>.</li><li>Duyệt từng stage theo thứ tự: nếu <code>build_res</code> là <code>FAILURE</code>, <code>ABORTED</code>, hoặc (<code>UNSTABLE</code> kèm <code>skip_after_unstable == 1</code>), in <code>STAGE &lt;name&gt; SKIPPED post=none</code> rồi qua stage kế. Ngược lại, đặt <code>stage_res = step_result</code>, rồi duyệt lần lượt từng điều kiện <code>post</code> đã khai của stage theo đúng thứ tự cố định của Jenkins: trước khi xét mỗi điều kiện, tính lại <code>curr = worse(build_res, stage_res)</code> (không chỉ riêng <code>stage_res</code>) rồi đối chiếu với <code>curr</code> và <code>prev_result</code>. Nếu điều kiện chạy khớp <code>cond</code> trong <code>post_effect</code> thì cập nhật ngay <code>stage_res = worse(stage_res, RESULT)</code> để các điều kiện đứng sau trong cùng khối tính lại <code>curr</code> theo <code>stage_res</code> mới (nếu <code>cond</code> không có trong <code>post_conds_csv</code> hoặc không chạy thì <code>post_effect</code> không có tác dụng). Xong stage thì cập nhật <code>build_res = worse(build_res, stage_res)</code> và in <code>STAGE &lt;name&gt; &lt;stage_res&gt; post=&lt;csv_or_none&gt;</code>.</li><li>Sau mọi stage, xét <code>post</code> cấp pipeline theo <code>build_res</code> cuối và <code>prev_result</code>, rồi in <code>PIPELINE &lt;build_res&gt; post=&lt;csv_or_none&gt;</code>.</li></ol>",
   "cho": "# Sample Jenkins Declarative Pipeline scenarios\nread -r -d '' CASE1_STAGES <<'EOF' || true\nInstall|SUCCESS|-|-\nTest|SUCCESS|cleanup,always|-\nPackage|SUCCESS|success,always|-\nEOF\n\nread -r -d '' CASE2_STAGES <<'EOF' || true\nInstall|SUCCESS|-|-\n# junit inside always turns SUCCESS into UNSTABLE\nTest|SUCCESS|unstable,cleanup,always,success,regression|always=UNSTABLE\nPackage|SUCCESS|cleanup,success,always|-\nEOF\n\nread -r -d '' CASE3_STAGES <<'EOF' || true\nInstall|SUCCESS|-|-\nTest|SUCCESS|always,unstable|always=UNSTABLE\nPackage|SUCCESS|always,success|-\nDeploy|SUCCESS|always|-\nEOF\n\nread -r -d '' CASE4_STAGES <<'EOF' || true\nBuild|SUCCESS|always|-\nEOF\n\nread -r -d '' CASE5_STAGES <<'EOF' || true\n# First build ever with a failure in Test\n\nInstall|SUCCESS|-|-\nTest|FAILURE|cleanup,failure,always|-\nDeploy|SUCCESS|always|-\nEOF\n\nread -r -d '' CASE6_STAGES <<'EOF' || true\nBuild|ABORTED|always,aborted|-\nDeploy|SUCCESS|always|-\nEOF",
   "viet": "eval_jenkins_post() {\n  # write your solution here\n  :\n}",
   "giai": "eval_jenkins_post() {\n  local meta=\"$1\"\n  local stages=\"$2\"\n  local pipe_post=\"$3\"\n  {\n    printf '===META===\\n%s\\n' \"$meta\"\n    printf '===STAGES===\\n%s\\n' \"$stages\"\n    printf '===PIPE===\\n%s\\n' \"$pipe_post\"\n  } | LC_ALL=C awk '\n    function rank(r) {\n      if (r == \"SUCCESS\") return 0\n      if (r == \"UNSTABLE\") return 1\n      if (r == \"FAILURE\") return 2\n      if (r == \"ABORTED\") return 3\n      return 0\n    }\n    function worse(a, b) {\n      return rank(b) > rank(a) ? b : a\n    }\n    function matches(cond, curr, prev) {\n      if (cond == \"always\" || cond == \"cleanup\") return 1\n      if (cond == \"changed\") return (prev != \"NONE\" && curr != prev)\n      if (cond == \"fixed\") return (curr == \"SUCCESS\" && (prev == \"FAILURE\" || prev == \"UNSTABLE\"))\n      if (cond == \"regression\") return (curr != \"SUCCESS\" && prev == \"SUCCESS\")\n      if (cond == \"aborted\") return (curr == \"ABORTED\")\n      if (cond == \"failure\") return (curr == \"FAILURE\")\n      if (cond == \"success\") return (curr == \"SUCCESS\")\n      if (cond == \"unstable\") return (curr == \"UNSTABLE\")\n      if (cond == \"unsuccessful\") return (curr != \"SUCCESS\")\n      return 0\n    }\n    BEGIN {\n      norder = split(\"always,changed,fixed,regression,aborted,failure,success,unstable,unsuccessful,cleanup\", order, \",\")\n      build_res = \"SUCCESS\"\n      prev_res = \"NONE\"\n      skip_unstable = 0\n      sec = \"\"\n      pipe_csv = \"-\"\n    }\n    $0 == \"===META===\" { sec = \"META\"; next }\n    $0 == \"===STAGES===\" { sec = \"STAGES\"; next }\n    $0 == \"===PIPE===\" { sec = \"PIPE\"; next }\n    /^[[:space:]]*$/ || /^[[:space:]]*#/ { next }\n    sec == \"META\" {\n      split($0, m, \"|\")\n      prev_res = m[1]\n      skip_unstable = m[2] + 0\n      next\n    }\n    sec == \"PIPE\" {\n      pipe_csv = $0\n      next\n    }\n    sec == \"STAGES\" {\n      split($0, f, \"|\")\n      sname = f[1]\n      sstep = f[2]\n      spost = f[3]\n      seff = f[4]\n      gsub(/^[[:space:]]+|[[:space:]]+$/, \"\", seff)\n      if (build_res == \"FAILURE\" || build_res == \"ABORTED\" || (build_res == \"UNSTABLE\" && skip_unstable == 1)) {\n        printf \"STAGE %s SKIPPED post=none\\n\", sname\n        next\n      }\n      stage_res = sstep\n      split(\"\", has)\n      if (spost != \"-\" && spost != \"\") {\n        nc = split(spost, clist, \",\")\n        for (i = 1; i <= nc; i++) has[clist[i]] = 1\n      }\n      eff_cond = \"\"; eff_val = \"\"\n      if (seff != \"-\" && seff != \"\") {\n        split(seff, ep, \"=\")\n        eff_cond = ep[1]; eff_val = ep[2]\n      }\n      trig = \"\"\n      for (i = 1; i <= norder; i++) {\n        c = order[i]\n        if (!has[c]) continue\n        cur_eval = worse(build_res, stage_res)\n        if (matches(c, cur_eval, prev_res)) {\n          trig = (trig == \"\" ? c : trig \",\" c)\n          if (c == eff_cond && eff_val != \"\") {\n            stage_res = worse(stage_res, eff_val)\n          }\n        }\n      }\n      build_res = worse(build_res, stage_res)\n      printf \"STAGE %s %s post=%s\\n\", sname, stage_res, (trig == \"\" ? \"none\" : trig)\n    }\n    END {\n      split(\"\", has)\n      if (pipe_csv != \"-\" && pipe_csv != \"\") {\n        nc = split(pipe_csv, clist, \",\")\n        for (i = 1; i <= nc; i++) has[clist[i]] = 1\n      }\n      trig = \"\"\n      for (i = 1; i <= norder; i++) {\n        c = order[i]\n        if (!has[c]) continue\n        if (matches(c, build_res, prev_res)) {\n          trig = (trig == \"\" ? c : trig \",\" c)\n        }\n      }\n      printf \"PIPELINE %s post=%s\\n\", build_res, (trig == \"\" ? \"none\" : trig)\n    }\n  '\n}",
   "chay": "echo \"== Case 1: fixed after FAILURE ==\"\neval_jenkins_post \"FAILURE|0\" \"$CASE1_STAGES\" \"cleanup,failure,fixed,changed,always,success\"\necho \"== Case 2: UNSTABLE without skipStagesAfterUnstable ==\"\neval_jenkins_post \"SUCCESS|0\" \"$CASE2_STAGES\" \"cleanup,unstable,regression,unsuccessful,always\"\necho \"== Case 3: UNSTABLE with skipStagesAfterUnstable ==\"\neval_jenkins_post \"SUCCESS|1\" \"$CASE3_STAGES\" \"cleanup,unstable,always\"\necho \"== Case 4: SUCCESS after ABORTED ==\"\neval_jenkins_post \"ABORTED|0\" \"$CASE4_STAGES\" \"changed,fixed,success,cleanup\"\necho \"== Case 5: first build FAILURE ==\"\neval_jenkins_post \"NONE|0\" \"$CASE5_STAGES\" \"changed,regression,failure,unsuccessful,cleanup\"\necho \"== Case 6: ABORTED regression ==\"\neval_jenkins_post \"SUCCESS|0\" \"$CASE6_STAGES\" \"changed,regression,aborted,unsuccessful,cleanup\"",
   "rubric": [
    [
     "order",
     "Evaluates all 10 Jenkins post conditions in fixed canonical order",
     "Xét đủ 10 điều kiện post theo đúng thứ tự cố định của Jenkins",
     3
    ],
    [
     "stage_merge",
     "Evaluates stage post against worse(build_res, stage_res) and applies post_effect immediately",
     "Xét post của stage trên worse(build_res, stage_res) và áp dụng post_effect ngay",
     3
    ],
    [
     "skip_rules",
     "Handles FAILURE/ABORTED skipping and skipStagesAfterUnstable option correctly",
     "Xử lý bỏ qua stage khi FAILURE/ABORTED và tuỳ chọn skipStagesAfterUnstable",
     2
    ],
    [
     "transitions",
     "Handles prev=NONE, fixed (excluding ABORTED), changed, and dirty lines",
     "Xử lý đúng prev=NONE, fixed (trừ ABORTED), changed và bỏ qua dòng chú thích/trống",
     2
    ]
   ],
   "sai": [
    [
     "stage_post_ignores_build_result",
     "cur_eval = worse(build_res, stage_res)",
     "cur_eval = stage_res"
    ],
    [
     "fixed_triggers_after_aborted",
     "(prev == \"FAILURE\" || prev == \"UNSTABLE\")",
     "(prev != \"SUCCESS\" && prev != \"NONE\")"
    ],
    [
     "cleanup_runs_too_early",
     "always,changed,fixed,regression,aborted,failure,success,unstable,unsuccessful,cleanup",
     "always,cleanup,changed,fixed,regression,aborted,failure,success,unstable,unsuccessful"
    ],
    [
     "unstable_always_skips",
     "(build_res == \"UNSTABLE\" && skip_unstable == 1)",
     "(build_res == \"UNSTABLE\")"
    ],
    [
     "changed_triggers_on_first_build",
     "(prev != \"NONE\" && curr != prev)",
     "(curr != prev)"
    ]
   ],
   "dung": [
    [
     "if_else_worse",
     "return rank(b) > rank(a) ? b : a",
     "if (rank(a) >= rank(b)) return a; return b"
    ],
    [
     "demorgan_changed",
     "(prev != \"NONE\" && curr != prev)",
     "!(prev == \"NONE\" || curr == prev)"
    ]
   ],
   "ket_qua": "== Case 1: fixed after FAILURE ==\nSTAGE Install SUCCESS post=none\nSTAGE Test SUCCESS post=always,cleanup\nSTAGE Package SUCCESS post=always,success\nPIPELINE SUCCESS post=always,changed,fixed,success,cleanup\n== Case 2: UNSTABLE without skipStagesAfterUnstable ==\nSTAGE Install SUCCESS post=none\nSTAGE Test UNSTABLE post=always,regression,unstable,cleanup\nSTAGE Package SUCCESS post=always,cleanup\nPIPELINE UNSTABLE post=always,regression,unstable,unsuccessful,cleanup\n== Case 3: UNSTABLE with skipStagesAfterUnstable ==\nSTAGE Install SUCCESS post=none\nSTAGE Test UNSTABLE post=always,unstable\nSTAGE Package SKIPPED post=none\nSTAGE Deploy SKIPPED post=none\nPIPELINE UNSTABLE post=always,unstable,cleanup\n== Case 4: SUCCESS after ABORTED ==\nSTAGE Build SUCCESS post=always\nPIPELINE SUCCESS post=changed,success,cleanup\n== Case 5: first build FAILURE ==\nSTAGE Install SUCCESS post=none\nSTAGE Test FAILURE post=always,failure,cleanup\nSTAGE Deploy SKIPPED post=none\nPIPELINE FAILURE post=failure,unsuccessful,cleanup\n== Case 6: ABORTED regression ==\nSTAGE Build ABORTED post=always,aborted\nSTAGE Deploy SKIPPED post=none\nPIPELINE ABORTED post=changed,regression,aborted,unsuccessful,cleanup"
  },
  {
   "id": "PE-B",
   "points": 2,
   "en": "<p>Write a Bash function <code>audit_jenkins_acl</code> (compatible with Bash 3.2 and Bash 5, builtins and POSIX text tools only) to evaluate effective permissions under Jenkins Matrix Authorization (global and project-based with nested folders).</p><p><b>Parameters:</b></p><ul><li><code>$1</code>: strategy, either <code>projectMatrix</code> or <code>globalMatrix</code>.</li><li><code>$2</code>: user table (<code>user|groups_csv</code>, where <code>-</code> means no groups). Each <code>user</code> appears at most once. Ignore blank lines and <code>#</code> comments in all tables (<code>$2</code>–<code>$5</code>).</li><li><code>$3</code>: global ACL table (<code>kind|name|perms_csv</code>, where <code>kind</code> is <code>user</code> or <code>group</code>; group names include <code>authenticated</code> and <code>anonymous</code>).</li><li><code>$4</code>: folder ACL table (<code>folder_path|inheritance|kind|name|perms_csv</code>), where <code>inheritance</code> is <code>inheriting</code>, <code>inheritingGlobal</code>, or <code>nonInheriting</code>. All rows for the same <code>folder_path</code> declare the same <code>inheritance</code> mode. A row with <code>kind=-</code> declares a folder's inheritance mode with no extra entries. Unlisted folders default to <code>inheriting</code>.</li><li><code>$5</code>: access queries (<code>user|folder_path|permission</code>, where <code>folder_path</code> is <code>-</code> for root).</li></ul><p><b>Rules:</b></p><ol><li>Every queried user has principal <code>group:anonymous</code>. If the user appears in <code>$2</code>, they also have <code>user:&lt;user&gt;</code>, <code>group:authenticated</code>, and <code>group:&lt;g&gt;</code> for each of their groups. Unknown users only have <code>group:anonymous</code>.</li><li>Permissions are strictly additive (union of matching entries). Compute <code>Global</code> permissions from <code>$3</code> first.</li><li>If <code>Global</code> contains <code>Overall/Administer</code>, immediately return <code>ALLOW</code> (even inside <code>nonInheriting</code> folders).</li><li>Otherwise, if <code>Global</code> does not contain <code>Overall/Read</code>, immediately return <code>DENY</code>.</li><li>If strategy is <code>globalMatrix</code> or <code>folder_path</code> is <code>-</code>, effective permissions equal <code>Global</code>. Under <code>projectMatrix</code>, walk each prefix of <code>folder_path</code> top-down (e.g., <code>web</code> then <code>web/deploy-prod</code>): starting from <code>eff = Global</code>, apply each prefix's mode with its own matching folder grants <code>own</code>: <code>inheriting</code> sets <code>eff = eff U own</code>; <code>inheritingGlobal</code> sets <code>eff = Global U own</code>; <code>nonInheriting</code> sets <code>eff = own</code> (clearing inherited parent and global permissions—including <code>Overall/Read</code>—unless explicitly granted in <code>own</code>).</li><li>Apply implied permissions on <code>eff</code>: <code>Job/Configure</code> implies <code>Run/Replay</code>, and <code>Job/Read</code> implies <code>Job/Discover</code>.</li><li>For each query in input order, check whether <code>permission</code> is in <code>eff</code> and print <code>&lt;user&gt;|&lt;folder_path&gt;|&lt;permission&gt;|ALLOW</code> or <code>DENY</code>.</li></ol>",
   "vi": "<p>Viết hàm Bash <code>audit_jenkins_acl</code> (chạy được trên Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và công cụ văn bản POSIX) để tính quyền hiệu lực trong Jenkins Matrix Authorization (toàn cục và theo folder lồng nhau).</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: chiến lược phân quyền, <code>projectMatrix</code> hoặc <code>globalMatrix</code>.</li><li><code>$2</code>: bảng người dùng dạng <code>user|groups_csv</code> (<code>-</code> nếu không thuộc nhóm nào). Mỗi <code>user</code> xuất hiện tối đa một lần. Bỏ qua dòng trống và dòng bắt đầu bằng <code>#</code> ở tất cả các bảng (<code>$2</code>–<code>$5</code>).</li><li><code>$3</code>: bảng quyền toàn cục dạng <code>kind|name|perms_csv</code>, với <code>kind</code> là <code>user</code> hoặc <code>group</code> (gồm cả nhóm đặc biệt <code>authenticated</code> và <code>anonymous</code>).</li><li><code>$4</code>: bảng quyền folder dạng <code>folder_path|inheritance|kind|name|perms_csv</code>, với <code>inheritance</code> là <code>inheriting</code>, <code>inheritingGlobal</code> hoặc <code>nonInheriting</code>. Mọi dòng cùng <code>folder_path</code> đều khai cùng một chế độ <code>inheritance</code>. Dòng có <code>kind=-</code> chỉ khai kiểu kế thừa mà không cấp thêm quyền. Folder không liệt kê mặc định là <code>inheriting</code>.</li><li><code>$5</code>: danh sách truy vấn dạng <code>user|folder_path|permission</code> (<code>folder_path</code> là <code>-</code> nếu xét cấp gốc).</li></ul><p><b>Quy tắc:</b></p><ol><li>Mọi người được hỏi đều có danh tính <code>group:anonymous</code>. Nếu có tên trong <code>$2</code> thì có thêm <code>user:&lt;user&gt;</code>, <code>group:authenticated</code> và <code>group:&lt;g&gt;</code> cho từng nhóm của họ. Người không có trong <code>$2</code> chỉ có <code>group:anonymous</code>.</li><li>Quyền chỉ cộng dồn (hợp các mục khớp). Tính tập quyền <code>Global</code> từ <code>$3</code> trước.</li><li>Nếu <code>Global</code> có <code>Overall/Administer</code> thì trả ngay <code>ALLOW</code> (kể cả trong folder <code>nonInheriting</code>).</li><li>Ngược lại, nếu <code>Global</code> không có <code>Overall/Read</code> thì trả ngay <code>DENY</code>.</li><li>Nếu chiến lược là <code>globalMatrix</code> hoặc <code>folder_path</code> là <code>-</code>, quyền hiệu lực là <code>Global</code>. Với <code>projectMatrix</code>, duyệt từng tiền tố của <code>folder_path</code> từ trên xuống (vd <code>web</code> rồi <code>web/deploy-prod</code>): bắt đầu với <code>eff = Global</code>, lấy phần quyền riêng khớp người đó tại tiền tố là <code>own</code>: <code>inheriting</code> gán <code>eff = eff U own</code>; <code>inheritingGlobal</code> gán <code>eff = Global U own</code>; <code>nonInheriting</code> gán <code>eff = own</code> (xoá sạch quyền kế thừa từ cha và toàn cục—kể cả <code>Overall/Read</code>—trừ khi được cấp riêng trong <code>own</code>).</li><li>Cộng quyền kéo theo trên <code>eff</code>: <code>Job/Configure</code> kéo theo <code>Run/Replay</code>; <code>Job/Read</code> kéo theo <code>Job/Discover</code>.</li><li>Với mỗi truy vấn theo đúng thứ tự vào, kiểm xem <code>permission</code> có nằm trong <code>eff</code> hay không rồi in <code>&lt;user&gt;|&lt;folder_path&gt;|&lt;permission&gt;|ALLOW</code> hoặc <code>DENY</code>.</li></ol>",
   "cho": "# Sample Jenkins users, global ACL, folder ACL, and queries\nread -r -d '' USERS_A <<'EOF' || true\n# user|groups_csv\nhoa|devops\nlan|doi-web\ncuong|doi-web\nminh|doi-mobile\nintern|-\nEOF\n\nread -r -d '' GLOBAL_A <<'EOF' || true\ngroup|devops|Overall/Administer\ngroup|authenticated|Overall/Read\nEOF\n\nread -r -d '' FOLDERS_A <<'EOF' || true\nweb|inheriting|group|doi-web|Job/Read,Job/Build,Job/Cancel\nweb|inheriting|user|lan|Job/Configure\nweb/deploy-prod|nonInheriting|user|lan|Job/Read,Job/Build\nweb/staging|inheritingGlobal|group|doi-web|Job/Read\nmobile|inheriting|group|doi-mobile|Job/Read,Job/Build\nEOF\n\nread -r -d '' QUERIES_A <<'EOF' || true\n# Standard matrix + nested folder checks\ncuong|web|Job/Build\ncuong|web|Job/Discover\ncuong|web|Job/Configure\ncuong|web/deploy-prod|Job/Build\ncuong|web/sub/deep|Job/Build\nlan|web|Run/Replay\nlan|web/deploy-prod|Job/Build\nlan|web/deploy-prod|Run/Replay\nlan|web/staging|Job/Build\nlan|web/staging|Overall/Read\nminh|web|Job/Read\nminh|mobile|Job/Build\nguest|web|Job/Read\nhoa|web/deploy-prod|Job/Configure\nEOF\n\nread -r -d '' GLOBAL_STRICT <<'EOF' || true\ngroup|devops|Overall/Administer\ngroup|doi-web|Overall/Read\nEOF\n\nread -r -d '' FOLDERS_STRICT <<'EOF' || true\nweb|inheriting|user|intern|Job/Read,Job/Build\nEOF\n\nread -r -d '' QUERIES_STRICT <<'EOF' || true\nintern|web|Job/Build\ncuong|-|Overall/Read\nEOF",
   "viet": "audit_jenkins_acl() {\n  # write your solution here\n  :\n}",
   "giai": "audit_jenkins_acl() {\n  local strategy=\"$1\"\n  local users_tbl=\"$2\"\n  local global_tbl=\"$3\"\n  local folder_tbl=\"$4\"\n  local queries_tbl=\"$5\"\n  {\n    printf '===USERS===\\n%s\\n' \"$users_tbl\"\n    printf '===GLOBAL===\\n%s\\n' \"$global_tbl\"\n    printf '===FOLDERS===\\n%s\\n' \"$folder_tbl\"\n    printf '===QUERIES===\\n%s\\n' \"$queries_tbl\"\n  } | LC_ALL=C awk -v strat=\"$strategy\" '\n    function add_csv(arr, csv,    n, i, p) {\n      if (csv == \"-\" || csv == \"\") return\n      n = split(csv, p, \",\")\n      for (i = 1; i <= n; i++) {\n        if (p[i] != \"\") arr[p[i]] = 1\n      }\n    }\n    function collect_global(out,    i, k) {\n      split(\"\", out)\n      for (i = 1; i <= ng; i++) {\n        k = g_kind[i] \":\" g_name[i]\n        if (k in princ) add_csv(out, g_perms[i])\n      }\n    }\n    function collect_folder(fp, out,    i, k) {\n      split(\"\", out)\n      for (i = 1; i <= nf; i++) {\n        if (f_path[i] != fp || f_kind[i] == \"-\") continue\n        k = f_kind[i] \":\" f_name[i]\n        if (k in princ) add_csv(out, f_perms[i])\n      }\n    }\n    function copy_set(dst, src,    x) {\n      split(\"\", dst)\n      for (x in src) dst[x] = 1\n    }\n    function merge_set(dst, src,    x) {\n      for (x in src) dst[x] = 1\n    }\n    BEGIN { sec = \"\"; ng = 0; nf = 0 }\n    $0 == \"===USERS===\" { sec = \"U\"; next }\n    $0 == \"===GLOBAL===\" { sec = \"G\"; next }\n    $0 == \"===FOLDERS===\" { sec = \"F\"; next }\n    $0 == \"===QUERIES===\" { sec = \"Q\"; next }\n    /^[[:space:]]*$/ || /^[[:space:]]*#/ { next }\n    sec == \"U\" {\n      split($0, a, \"|\")\n      known[a[1]] = 1\n      ugroups[a[1]] = a[2]\n      next\n    }\n    sec == \"G\" {\n      split($0, a, \"|\")\n      ng++\n      g_kind[ng] = a[1]; g_name[ng] = a[2]; g_perms[ng] = a[3]\n      next\n    }\n    sec == \"F\" {\n      split($0, a, \"|\")\n      nf++\n      f_path[nf] = a[1]; f_inh[a[1]] = a[2]\n      f_kind[nf] = a[3]; f_name[nf] = a[4]; f_perms[nf] = a[5]\n      next\n    }\n    sec == \"Q\" {\n      split($0, a, \"|\")\n      u = a[1]; fp = a[2]; req = a[3]\n      split(\"\", princ)\n      princ[\"group:anonymous\"] = 1\n      if (u in known) {\n        princ[\"user:\" u] = 1\n        princ[\"group:authenticated\"] = 1\n        if (ugroups[u] != \"-\" && ugroups[u] != \"\") {\n          nu = split(ugroups[u], gl, \",\")\n          for (i = 1; i <= nu; i++) {\n            if (gl[i] != \"\") princ[\"group:\" gl[i]] = 1\n          }\n        }\n      }\n      collect_global(gset)\n      if (\"Overall/Administer\" in gset) {\n        printf \"%s|%s|%s|ALLOW\\n\", u, fp, req\n        next\n      }\n      if (!(\"Overall/Read\" in gset)) {\n        printf \"%s|%s|%s|DENY\\n\", u, fp, req\n        next\n      }\n      copy_set(eff, gset)\n      if (strat == \"projectMatrix\" && fp != \"-\") {\n        ns = split(fp, segs, \"/\")\n        curp = \"\"\n        for (s = 1; s <= ns; s++) {\n          curp = (s == 1 ? segs[s] : curp \"/\" segs[s])\n          mode = (curp in f_inh) ? f_inh[curp] : \"inheriting\"\n          collect_folder(curp, own)\n          if (mode == \"inheriting\") {\n            merge_set(eff, own)\n          } else if (mode == \"inheritingGlobal\") {\n            copy_set(eff, gset)\n            merge_set(eff, own)\n          } else if (mode == \"nonInheriting\") {\n            copy_set(eff, own)\n          }\n        }\n      }\n      if (\"Job/Configure\" in eff) eff[\"Run/Replay\"] = 1\n      if (\"Job/Read\" in eff) eff[\"Job/Discover\"] = 1\n      printf \"%s|%s|%s|%s\\n\", u, fp, req, ((req in eff) ? \"ALLOW\" : \"DENY\")\n    }\n  '\n}",
   "chay": "echo \"== Case 1: projectMatrix ==\"\naudit_jenkins_acl \"projectMatrix\" \"$USERS_A\" \"$GLOBAL_A\" \"$FOLDERS_A\" \"$QUERIES_A\"\necho \"== Case 2: globalMatrix ignores folders ==\"\naudit_jenkins_acl \"globalMatrix\" \"$USERS_A\" \"$GLOBAL_A\" \"$FOLDERS_A\" \"cuong|web|Job/Build\nhoa|web/deploy-prod|Job/Configure\"\necho \"== Case 3: Overall/Read gate ==\"\naudit_jenkins_acl \"projectMatrix\" \"$USERS_A\" \"$GLOBAL_STRICT\" \"$FOLDERS_STRICT\" \"$QUERIES_STRICT\"",
   "rubric": [
    [
     "principals",
     "Resolves user, groups, authenticated, and anonymous principals accurately",
     "Xác định đúng danh tính user, group, authenticated và anonymous",
     2
    ],
    [
     "global_gates",
     "Enforces global Overall/Administer override and Overall/Read gate",
     "Áp dụng đúng quyền vượt Overall/Administer và cổng Overall/Read toàn cục",
     3
    ],
    [
     "inheritance",
     "Computes nested folder inheritance (inheriting, inheritingGlobal, nonInheriting) and globalMatrix",
     "Tính đúng kế thừa folder lồng nhau (inheriting, inheritingGlobal, nonInheriting) và globalMatrix",
     3
    ],
    [
     "implied",
     "Applies implied permissions (Job/Configure -> Run/Replay, Job/Read -> Job/Discover)",
     "Áp dụng đúng quyền kéo theo (Job/Configure -> Run/Replay, Job/Read -> Job/Discover)",
     2
    ]
   ],
   "sai": [
    [
     "skip_overall_read_gate",
     "if (!(\"Overall/Read\" in gset)) {\n        printf \"%s|%s|%s|DENY\\n\", u, fp, req\n        next\n      }",
     ""
    ],
    [
     "forget_implied_replay",
     "if (\"Job/Configure\" in eff) eff[\"Run/Replay\"] = 1",
     ""
    ],
    [
     "inheriting_global_keeps_parent",
     "copy_set(eff, gset)\n            merge_set(eff, own)",
     "merge_set(eff, own)"
    ],
    [
     "global_matrix_uses_folders",
     "if (strat == \"projectMatrix\" && fp != \"-\")",
     "if (fp != \"-\")"
    ],
    [
     "non_inheriting_blocks_admin",
     "if (\"Overall/Administer\" in gset) {\n        printf \"%s|%s|%s|ALLOW\\n\", u, fp, req\n        next\n      }",
     "if (\"Overall/Administer\" in gset && fp == \"-\") {\n        printf \"%s|%s|%s|ALLOW\\n\", u, fp, req\n        next\n      }"
    ]
   ],
   "dung": [
    [
     "inline_non_inheriting_clear",
     "else if (mode == \"nonInheriting\") {\n            copy_set(eff, own)\n          }",
     "else if (mode == \"nonInheriting\") {\n            split(\"\", eff)\n            merge_set(eff, own)\n          }"
    ]
   ],
   "ket_qua": "== Case 1: projectMatrix ==\ncuong|web|Job/Build|ALLOW\ncuong|web|Job/Discover|ALLOW\ncuong|web|Job/Configure|DENY\ncuong|web/deploy-prod|Job/Build|DENY\ncuong|web/sub/deep|Job/Build|ALLOW\nlan|web|Run/Replay|ALLOW\nlan|web/deploy-prod|Job/Build|ALLOW\nlan|web/deploy-prod|Run/Replay|DENY\nlan|web/staging|Job/Build|DENY\nlan|web/staging|Overall/Read|ALLOW\nminh|web|Job/Read|DENY\nminh|mobile|Job/Build|ALLOW\nguest|web|Job/Read|DENY\nhoa|web/deploy-prod|Job/Configure|ALLOW\n== Case 2: globalMatrix ignores folders ==\ncuong|web|Job/Build|DENY\nhoa|web/deploy-prod|Job/Configure|ALLOW\n== Case 3: Overall/Read gate ==\nintern|web|Job/Build|DENY\ncuong|-|Overall/Read|ALLOW"
  },
  {
   "id": "PE-C",
   "points": 2,
   "en": "<p>Write a Bash function <code>simulate_gitlab_dag</code> (Bash 3.2 and Bash 5 compatible, builtins and POSIX tools only) to validate and schedule a GitLab CI pipeline with stages, <code>needs</code>, <code>optional: true</code>, and <code>allow_failure</code> assuming unlimited runners.</p><p><b>Parameters:</b></p><ul><li><code>$1</code>: comma-separated ordered stage list (e.g., <code>check,build,verify,deploy</code>).</li><li><code>$2</code>: newline-separated job table <code>job|stage|duration|needs_csv|outcome|allow_failure</code>. Ignore blank lines and <code>#</code> comments. Job names are unique, every job's <code>stage</code> exists in <code>$1</code>, <code>duration</code> is a non-negative integer, <code>outcome</code> is <code>pass</code> or <code>fail</code>, and <code>allow_failure</code> is <code>1</code> or <code>0</code>.</li></ul><p><b>Rules:</b></p><ol><li><code>needs_csv</code> controls dependencies: <code>-</code> means stage-based (depends on all jobs in strictly earlier stages); <code>NONE</code> means <code>needs: []</code> (depends on nothing, starts at 0); otherwise a comma-separated list of job names. A target ending in <code>?</code> means <code>optional: true</code> (depend on it if present in the pipeline; ignore if absent).</li><li>Before running, check every non-optional <code>needs</code> target. If any referenced job is absent from <code>$2</code>, print unique lines <code>ERROR MISSING_NEED &lt;job&gt; &lt;missing&gt;</code> sorted in ASCII order (<code>LC_ALL=C</code>) and stop.</li><li>If dependencies contain a cycle so not all jobs can be scheduled, print only <code>ERROR CYCLE</code> and stop.</li><li>When all dependencies of a job are resolved: if any dependency ended as <code>FAIL</code> or <code>SKIP</code>, this job becomes <code>SKIP</code>. Otherwise it starts at <code>max(end of dependencies)</code> (or <code>0</code> if none), finishes at <code>start + duration</code>, and gets status <code>PASS</code> (if <code>outcome=pass</code>), <code>WARN</code> (if <code>outcome=fail</code> and <code>allow_failure=1</code>), or <code>FAIL</code> (if <code>outcome=fail</code> and <code>allow_failure=0</code>). Notice <code>WARN</code> does not block downstream jobs and does not fail the pipeline.</li><li>Print one line per job sorted by job name (<code>LC_ALL=C</code>): <code>&lt;job&gt; SKIP -</code> or <code>&lt;job&gt; &lt;STATUS&gt; &lt;start&gt;-&lt;end&gt;</code>, followed by <code>PIPELINE &lt;PASS|FAIL&gt; TOTAL &lt;max_end&gt;</code> (<code>FAIL</code> if any job is <code>FAIL</code>, else <code>PASS</code>; <code>max_end</code> is the latest finish time of executed jobs, or <code>0</code>).</li></ol>",
   "vi": "<p>Viết hàm Bash <code>simulate_gitlab_dag</code> (chạy được trên Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và công cụ POSIX) để kiểm tra và mô phỏng lịch chạy một pipeline GitLab CI có <code>stages</code>, <code>needs</code>, <code>optional: true</code> và <code>allow_failure</code> khi đủ runner rảnh.</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: danh sách stage theo thứ tự cách nhau bởi dấu phẩy (vd <code>check,build,verify,deploy</code>).</li><li><code>$2</code>: bảng job nhiều dòng dạng <code>job|stage|duration|needs_csv|outcome|allow_failure</code>. Bỏ qua dòng trống và dòng bắt đầu bằng <code>#</code>. Tên job là duy nhất, mọi <code>stage</code> của job đều có mặt trong <code>$1</code>, <code>duration</code> là số nguyên không âm, <code>outcome</code> là <code>pass</code> hoặc <code>fail</code>, và <code>allow_failure</code> là <code>1</code> hoặc <code>0</code>.</li></ul><p><b>Quy tắc:</b></p><ol><li><code>needs_csv</code> quy định phụ thuộc: <code>-</code> là chờ theo stage (chờ mọi job ở các stage đứng trước); <code>NONE</code> là <code>needs: []</code> (không chờ ai, chạy từ 0); còn lại là danh sách tên job cách nhau bởi dấu phẩy. Tên có hậu tố <code>?</code> nghĩa là <code>optional: true</code> (có mặt trong pipeline thì chờ, vắng thì bỏ qua).</li><li>Trước khi chạy, kiểm mọi mục <code>needs</code> không có dấu <code>?</code>. Nếu job được gọi tên không có trong <code>$2</code>, chỉ in các dòng duy nhất <code>ERROR MISSING_NEED &lt;job&gt; &lt;missing&gt;</code> đã sắp theo ASCII (<code>LC_ALL=C</code>) rồi dừng.</li><li>Nếu đồ thị phụ thuộc có vòng khiến không xếp lịch hết được các job, chỉ in <code>ERROR CYCLE</code> rồi dừng.</li><li>Khi mọi job phụ thuộc đã xong: nếu có bất kỳ phụ thuộc nào là <code>FAIL</code> hoặc <code>SKIP</code> thì job này thành <code>SKIP</code>. Ngược lại, nó bắt đầu ở <code>max(thời điểm xong của phụ thuộc)</code> (hoặc <code>0</code> nếu không có phụ thuộc), kết thúc ở <code>start + duration</code>, với trạng thái <code>PASS</code> (nếu <code>outcome=pass</code>), <code>WARN</code> (nếu <code>outcome=fail</code> và <code>allow_failure=1</code>), hoặc <code>FAIL</code> (nếu <code>outcome=fail</code> và <code>allow_failure=0</code>). Lưu ý <code>WARN</code> không chặn job sau và không làm pipeline hỏng.</li><li>In từng job theo tên đã sắp xếp (<code>LC_ALL=C</code>): <code>&lt;job&gt; SKIP -</code> hoặc <code>&lt;job&gt; &lt;STATUS&gt; &lt;start&gt;-&lt;end&gt;</code>, cuối cùng in <code>PIPELINE &lt;PASS|FAIL&gt; TOTAL &lt;max_end&gt;</code> (<code>FAIL</code> nếu có ít nhất một job <code>FAIL</code>, ngược lại <code>PASS</code>; <code>max_end</code> là thời điểm xong muộn nhất của các job đã chạy, hoặc <code>0</code>).</li></ol>",
   "cho": "# Sample GitLab CI DAG definitions\nread -r -d '' DAG_FULL <<'EOF' || true\n# LabFlow DAG with an independent quick-scan (needs: [])\nlint|check|1|-|pass|0\ntest-api|check|2|-|pass|0\ntest-web|check|7|-|pass|0\nbuild-api|build|6|lint,test-api|pass|0\nbuild-web|build|3|lint,test-web|pass|0\nquick-scan|verify|2|NONE|pass|0\nsmoke-api|verify|2|build-api|pass|0\ne2e-web|verify|4|build-api,build-web|pass|0\ndeploy-stg|deploy|1|smoke-api,e2e-web|pass|0\nEOF\n\nread -r -d '' DAG_BYPASS <<'EOF' || true\n# e2e-web fails, but deploy-stg omitted e2e-web from needs\nbuild|build|5|-|pass|0\nsmoke-api|verify|5|build|pass|0\ne2e-web|verify|9|build|fail|0\ndeploy-stg|deploy|1|smoke-api|pass|0\nnotify|deploy|1|-|pass|0\nEOF\n\nread -r -d '' DAG_OPT_WARN <<'EOF' || true\nlint|check|1|-|pass|0\nsec-scan|check|3|-|fail|1\ndeploy|deploy|2|lint,sec-scan,build-web?|pass|0\nEOF\n\nread -r -d '' DAG_MISSING <<'EOF' || true\nlint|check|1|-|pass|0\nsmoke|verify|2|lint,build-web|pass|0\nEOF\n\nread -r -d '' DAG_CYCLE <<'EOF' || true\njob-a|build|2|job-b|pass|0\njob-b|build|3|job-a|pass|0\nEOF",
   "viet": "simulate_gitlab_dag() {\n  # write your solution here\n  :\n}",
   "giai": "simulate_gitlab_dag() {\n  local stages_csv=\"$1\"\n  local jobs_tbl=\"$2\"\n  printf '%s\\n' \"$jobs_tbl\" | LC_ALL=C awk -v stages=\"$stages_csv\" '\n    BEGIN {\n      ns = split(stages, sl, \",\")\n      for (i = 1; i <= ns; i++) sidx[sl[i]] = i\n      nj = 0\n    }\n    /^[[:space:]]*$/ || /^[[:space:]]*#/ { next }\n    {\n      split($0, f, \"|\")\n      j = f[1]\n      nj++\n      jlist[nj] = j\n      exists[j] = 1\n      jstage[j] = sidx[f[2]]\n      jdur[j] = f[3] + 0\n      jneeds[j] = f[4]\n      jout[j] = f[5]\n      jallow[j] = f[6] + 0\n    }\n    END {\n      for (i = 1; i <= nj; i++) {\n        for (k = i + 1; k <= nj; k++) {\n          if (jlist[k] < jlist[i]) {\n            tmp = jlist[i]; jlist[i] = jlist[k]; jlist[k] = tmp\n          }\n        }\n      }\n      miss_cnt = 0\n      for (i = 1; i <= nj; i++) {\n        j = jlist[i]\n        nd = jneeds[j]\n        if (nd == \"-\" || nd == \"NONE\") continue\n        m = split(nd, nl, \",\")\n        for (k = 1; k <= m; k++) {\n          tok = nl[k]\n          opt = 0\n          if (substr(tok, length(tok), 1) == \"?\") {\n            opt = 1\n            tok = substr(tok, 1, length(tok) - 1)\n          }\n          if (!opt && !(tok in exists)) {\n            key = j \" \" tok\n            if (!(key in miss_seen)) {\n              miss_seen[key] = 1\n              miss_cnt++\n              miss_arr[miss_cnt] = key\n            }\n          }\n        }\n      }\n      if (miss_cnt > 0) {\n        for (i = 1; i <= miss_cnt; i++) {\n          for (k = i + 1; k <= miss_cnt; k++) {\n            if (miss_arr[k] < miss_arr[i]) {\n              tmp = miss_arr[i]; miss_arr[i] = miss_arr[k]; miss_arr[k] = tmp\n            }\n          }\n        }\n        for (i = 1; i <= miss_cnt; i++) {\n          printf \"ERROR MISSING_NEED %s\\n\", miss_arr[i]\n        }\n        exit 0\n      }\n      for (i = 1; i <= nj; i++) {\n        j = jlist[i]\n        nd = jneeds[j]\n        dc = 0\n        if (nd == \"-\") {\n          for (k = 1; k <= nj; k++) {\n            o = jlist[k]\n            if (jstage[o] < jstage[j]) {\n              dc++; dep[j, dc] = o\n            }\n          }\n        } else if (nd != \"NONE\") {\n          m = split(nd, nl, \",\")\n          for (k = 1; k <= m; k++) {\n            tok = nl[k]\n            if (substr(tok, length(tok), 1) == \"?\") {\n              tok = substr(tok, 1, length(tok) - 1)\n              if (!(tok in exists)) continue\n            }\n            dc++; dep[j, dc] = tok\n          }\n        }\n        dep_cnt[j] = dc\n      }\n      resolved = 0\n      while (resolved < nj) {\n        prog = 0\n        for (i = 1; i <= nj; i++) {\n          j = jlist[i]\n          if (j in jstat) continue\n          ready = 1\n          blocked = 0\n          max_end = 0\n          for (k = 1; k <= dep_cnt[j]; k++) {\n            d = dep[j, k]\n            if (!(d in jstat)) { ready = 0; break }\n            if (jstat[d] == \"FAIL\" || jstat[d] == \"SKIP\") blocked = 1\n            else if (jend[d] > max_end) max_end = jend[d]\n          }\n          if (!ready) continue\n          if (blocked) {\n            jstat[j] = \"SKIP\"\n            jstart[j] = -1; jend[j] = -1\n          } else {\n            jstart[j] = max_end\n            jend[j] = max_end + jdur[j]\n            if (jout[j] == \"pass\") jstat[j] = \"PASS\"\n            else if (jallow[j] == 1) jstat[j] = \"WARN\"\n            else jstat[j] = \"FAIL\"\n          }\n          resolved++\n          prog = 1\n        }\n        if (!prog) {\n          printf \"ERROR CYCLE\\n\"\n          exit 0\n        }\n      }\n      pipe_fail = 0\n      total_t = 0\n      for (i = 1; i <= nj; i++) {\n        j = jlist[i]\n        if (jstat[j] == \"SKIP\") {\n          printf \"%s SKIP -\\n\", j\n        } else {\n          printf \"%s %s %d-%d\\n\", j, jstat[j], jstart[j], jend[j]\n          if (jend[j] > total_t) total_t = jend[j]\n          if (jstat[j] == \"FAIL\") pipe_fail = 1\n        }\n      }\n      printf \"PIPELINE %s TOTAL %d\\n\", (pipe_fail ? \"FAIL\" : \"PASS\"), total_t\n    }\n  '\n}",
   "chay": "echo \"== Case 1: full DAG ==\"\nsimulate_gitlab_dag \"check,build,verify,deploy\" \"$DAG_FULL\"\necho \"== Case 2: missing gate in needs ==\"\nsimulate_gitlab_dag \"build,verify,deploy\" \"$DAG_BYPASS\"\necho \"== Case 3: optional missing + allow_failure ==\"\nsimulate_gitlab_dag \"check,build,deploy\" \"$DAG_OPT_WARN\"\necho \"== Case 4: missing required need ==\"\nsimulate_gitlab_dag \"check,build,verify\" \"$DAG_MISSING\"\necho \"== Case 5: cycle ==\"\nsimulate_gitlab_dag \"build\" \"$DAG_CYCLE\"",
   "rubric": [
    [
     "validation",
     "Detects missing non-optional needs and dependency cycles",
     "Phát hiện thiếu job trong needs bắt buộc và phát hiện vòng lặp phụ thuộc",
     3
    ],
    [
     "scheduling",
     "Distinguishes stage-based (-), needs: [] (NONE), and explicit DAG start/end times",
     "Phân biệt đúng chờ theo stage (-), needs: [] (NONE) và tính đúng giờ bắt đầu/xong theo DAG",
     3
    ],
    [
     "propagation",
     "Propagates FAIL/SKIP strictly along effective dependencies without blocking on WARN",
     "Lan truyền FAIL/SKIP đúng theo phụ thuộc hiệu lực và không chặn khi gặp WARN",
     2
    ],
    [
     "summary",
     "Computes pipeline PASS/FAIL and total duration in sorted ASCII format",
     "Tính đúng PASS/FAIL và tổng thời lượng pipeline theo đúng thứ tự ASCII",
     2
    ]
   ],
   "sai": [
    [
     "warn_blocks_downstream",
     "if (jstat[d] == \"FAIL\" || jstat[d] == \"SKIP\") blocked = 1",
     "if (jstat[d] != \"PASS\") blocked = 1"
    ],
    [
     "needs_none_waits_for_stages",
     "if (nd == \"-\") {",
     "if (nd == \"-\" || nd == \"NONE\") {"
    ],
    [
     "optional_missing_triggers_error",
     "if (!opt && !(tok in exists)) {",
     "if (!(tok in exists)) {"
    ],
    [
     "warn_fails_pipeline",
     "if (jstat[j] == \"FAIL\") pipe_fail = 1",
     "if (jstat[j] == \"FAIL\" || jstat[j] == \"WARN\") pipe_fail = 1"
    ],
    [
     "total_ignores_failed_duration",
     "if (jend[j] > total_t) total_t = jend[j]",
     "if (jstat[j] != \"FAIL\" && jend[j] > total_t) total_t = jend[j]"
    ]
   ],
   "dung": [
    [
     "check_skip_via_negative_start",
     "if (jstat[j] == \"SKIP\") {",
     "if (jstart[j] < 0) {"
    ]
   ],
   "ket_qua": "== Case 1: full DAG ==\nbuild-api PASS 2-8\nbuild-web PASS 7-10\ndeploy-stg PASS 14-15\ne2e-web PASS 10-14\nlint PASS 0-1\nquick-scan PASS 0-2\nsmoke-api PASS 8-10\ntest-api PASS 0-2\ntest-web PASS 0-7\nPIPELINE PASS TOTAL 15\n== Case 2: missing gate in needs ==\nbuild PASS 0-5\ndeploy-stg PASS 10-11\ne2e-web FAIL 5-14\nnotify SKIP -\nsmoke-api PASS 5-10\nPIPELINE FAIL TOTAL 14\n== Case 3: optional missing + allow_failure ==\ndeploy PASS 3-5\nlint PASS 0-1\nsec-scan WARN 0-3\nPIPELINE PASS TOTAL 5\n== Case 4: missing required need ==\nERROR MISSING_NEED smoke build-web\n== Case 5: cycle ==\nERROR CYCLE"
  },
  {
   "id": "PE-D",
   "points": 2,
   "en": "<p>Write a Bash function <code>resolve_ci_vars</code> (Bash 3.2 and Bash 5 compatible, builtins and POSIX tools only) to resolve GitLab CI/CD variables for a job (precedence, <code>protected</code> refs, <code>environment_scope</code>) and audit <code>masked</code> eligibility.</p><p><b>Parameters:</b></p><ul><li><code>$1</code>: job context <code>env_name|ref_protected</code>, where <code>env_name</code> is the job's environment name (or <code>-</code> if none) and <code>ref_protected</code> is <code>1</code> or <code>0</code>.</li><li><code>$2</code>: newline-separated variable definitions <code>source|key|value|protected|scope|masked|expand</code>. Ignore blank lines and <code>#</code> comments. Values are single-line ASCII strings containing no <code>|</code> or newlines.</li></ul><p><b>Rules:</b></p><ol><li><code>source</code> precedence from lowest (1) to highest (7): <code>yaml_global</code>, <code>yaml_job</code>, <code>dotenv</code>, <code>instance</code>, <code>group</code>, <code>project</code>, <code>pipeline</code>.</li><li><b>Protected filter:</b> For Settings sources (<code>instance</code>, <code>group</code>, <code>project</code>), skip rows with <code>protected=1</code> when <code>ref_protected=0</code>.</li><li><b>Environment scope matching:</b> Every <code>scope</code> is one of three forms: <code>*</code>, an exact name (containing no <code>*</code>), or a trailing wildcard <code>prefix*</code> (a single <code>*</code> at the end with non-empty <code>prefix</code> containing no <code>*</code>). <code>*</code> matches any job (including <code>env_name=-</code>) with specificity <code>0</code>. If <code>env_name=-</code>, no other scope matches. Exact match has highest specificity; <code>prefix*</code> matches if <code>env_name</code> starts with <code>prefix</code>, with specificity equal to <code>length(prefix)</code>.</li><li><b>Winner per key:</b> Higher <code>source</code> precedence always wins. Within the same <code>source</code>, higher scope specificity wins; if tied, the later row wins.</li><li><b>Masking audit (on each winning variable):</b> If <code>masked=0</code>, status is <code>VISIBLE</code>. If <code>masked=1</code>, check in exact order: <code>SHORT</code> (ASCII byte/character length &lt; 8), <code>SPACE</code> (contains space or tab), <code>KEY_MATCH</code> (value equals any variable <code>key</code> defined anywhere in <code>$2</code>), and <code>BAD_CHAR</code> (<code>expand=1</code> and value contains any character outside <code>[A-Za-z0-9_:@+.~=/-]</code> other than space or tab). Output <code>MASK_OK</code> if none fail, else <code>MASK_REJECT(&lt;comma-separated reasons&gt;)</code>.</li><li>If no variable resolves, print <code>NONE</code>. Otherwise print winning variables sorted by <code>key</code> (<code>LC_ALL=C</code>) as <code>&lt;key&gt;|&lt;source&gt;|&lt;value&gt;|&lt;mask_status&gt;</code>.</li></ol>",
   "vi": "<p>Viết hàm Bash <code>resolve_ci_vars</code> (chạy được trên Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và công cụ POSIX) để xác định giá trị biến CI/CD mà một job GitLab nhận được (thứ tự ưu tiên, <code>protected</code>, <code>environment_scope</code>) và kiểm điều kiện bật <code>masked</code>.</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: ngữ cảnh job dạng <code>env_name|ref_protected</code>, với <code>env_name</code> là tên environment của job (hoặc <code>-</code> nếu không có) và <code>ref_protected</code> là <code>1</code> hoặc <code>0</code>.</li><li><code>$2</code>: bảng định nghĩa biến nhiều dòng dạng <code>source|key|value|protected|scope|masked|expand</code>. Bỏ qua dòng trống và dòng bắt đầu bằng <code>#</code>. Giá trị là chuỗi ASCII một dòng, không chứa <code>|</code> hay ký tự xuống dòng.</li></ul><p><b>Quy tắc:</b></p><ol><li>Thứ tự ưu tiên <code>source</code> từ thấp (1) tới cao (7): <code>yaml_global</code>, <code>yaml_job</code>, <code>dotenv</code>, <code>instance</code>, <code>group</code>, <code>project</code>, <code>pipeline</code>.</li><li><b>Lọc Protected:</b> Với các tầng Settings (<code>instance</code>, <code>group</code>, <code>project</code>), bỏ qua dòng có <code>protected=1</code> khi <code>ref_protected=0</code>.</li><li><b>Khớp environment scope:</b> Mọi <code>scope</code> chỉ thuộc một trong ba dạng: <code>*</code>, tên chính xác (không chứa <code>*</code>), hoặc mẫu đuôi <code>prefix*</code> (một dấu <code>*</code> ở cuối với <code>prefix</code> khác rỗng và không chứa <code>*</code>). <code>*</code> khớp mọi job (kể cả <code>env_name=-</code>) với độ cụ thể <code>0</code>. Nếu <code>env_name=-</code>, không scope nào khác khớp. Khớp chính xác có độ cụ thể cao nhất; <code>prefix*</code> khớp khi <code>env_name</code> bắt đầu bằng <code>prefix</code>, với độ cụ thể bằng <code>length(prefix)</code>.</li><li><b>Biến thắng cuộc cho mỗi key:</b> Tầng <code>source</code> cao hơn luôn thắng. Cùng tầng <code>source</code> thì scope cụ thể hơn thắng; nếu vẫn bằng nhau thì dòng đứng sau thắng.</li><li><b>Kiểm Masked (trên biến thắng cuộc):</b> Nếu <code>masked=0</code> thì in <code>VISIBLE</code>. Nếu <code>masked=1</code>, kiểm đúng thứ tự: <code>SHORT</code> (độ dài ký tự/byte ASCII &lt; 8), <code>SPACE</code> (có dấu cách hoặc tab), <code>KEY_MATCH</code> (giá trị trùng tên một <code>key</code> bất kỳ có mặt trong <code>$2</code>), và <code>BAD_CHAR</code> (<code>expand=1</code> và giá trị chứa ký tự khác dấu cách và tab nằm ngoài <code>[A-Za-z0-9_:@+.~=/-]</code>). Không vi phạm thì <code>MASK_OK</code>, ngược lại <code>MASK_REJECT(&lt;danh sách lý do ngăn bằng dấu phẩy&gt;)</code>.</li><li>Nếu không biến nào khớp, in <code>NONE</code>. Ngược lại in theo thứ tự <code>key</code> tăng dần (<code>LC_ALL=C</code>) dạng <code>&lt;key&gt;|&lt;source&gt;|&lt;value&gt;|&lt;mask_status&gt;</code>.</li></ol>",
   "cho": "# Sample GitLab CI/CD variable tables\nread -r -d '' VARS_MAIN <<'EOF' || true\n# source|key|value|protected|scope|masked|expand\nyaml_global|NODE_ENV|test|0|*|0|0\nyaml_job|NODE_ENV|ci-test|0|*|0|0\ninstance|LOG_LEVEL|warn|0|*|0|0\ngroup|LOG_LEVEL|info|0|*|0|0\nproject|LOG_LEVEL|debug|0|*|0|0\npipeline|LOG_LEVEL|trace|0|*|0|0\nproject|NODE_ENV|production|0|*|0|0\nproject|DB_PASS|dev-pass-111|0|*|1|0\nproject|DB_PASS|Xk9!prod#2026|1|production|1|0\n# Wildcard prod* appears AFTER exact production; exact must still win\nproject|DB_PASS|p-wild-222|1|prod*|1|0\nproject|BAD_EXPAND|Xk9!bad?2026|1|production|1|1\nproject|EXACT8|tok12345|0|*|1|1\nproject|SHORT_PIN|483920|0|*|1|0\nproject|PHRASE|blue horse|0|*|1|0\nproject|ALIAS_KEY|NODE_ENV|0|*|1|0\nproject|TINY_SPC|A B|0|*|1|0\nproject|REVIEW_HOST|rev.example.test|0|review/*|0|0\ndotenv|BUILD_TAG|v1.4.2|0|*|0|0\nEOF\n\nread -r -d '' VARS_SCOPED_ONLY <<'EOF' || true\nproject|KUBE_CFG|prod-cfg-val|1|production|0|0\nproject|STG_CFG|stg-cfg-val|0|staging|0|0\nEOF",
   "viet": "resolve_ci_vars() {\n  # write your solution here\n  :\n}",
   "giai": "resolve_ci_vars() {\n  local job_ctx=\"$1\"\n  local vars_tbl=\"$2\"\n  printf '%s\\n' \"$vars_tbl\" | LC_ALL=C awk -v ctx=\"$job_ctx\" '\n    function scope_spec(sc, env_n,    pref) {\n      if (sc == \"*\") return 0\n      if (env_n == \"-\" || env_n == \"\") return -1\n      if (substr(sc, length(sc), 1) == \"*\") {\n        pref = substr(sc, 1, length(sc) - 1)\n        if (substr(env_n, 1, length(pref)) == pref) return length(pref)\n        return -1\n      }\n      if (sc == env_n) return 10000\n      return -1\n    }\n    function mask_audit(val, msk, expd,    reasons, tmp) {\n      if (msk == 0) return \"VISIBLE\"\n      reasons = \"\"\n      if (length(val) < 8) reasons = (reasons == \"\" ? \"SHORT\" : reasons \",SHORT\")\n      if (val ~ /[ \\t]/) reasons = (reasons == \"\" ? \"SPACE\" : reasons \",SPACE\")\n      if (val in all_keys) reasons = (reasons == \"\" ? \"KEY_MATCH\" : reasons \",KEY_MATCH\")\n      if (expd == 1) {\n        tmp = val\n        gsub(/[A-Za-z0-9_:@+.~=\\/ \\t-]/, \"\", tmp)\n        if (length(tmp) > 0) reasons = (reasons == \"\" ? \"BAD_CHAR\" : reasons \",BAD_CHAR\")\n      }\n      return (reasons == \"\" ? \"MASK_OK\" : \"MASK_REJECT(\" reasons \")\")\n    }\n    BEGIN {\n      split(ctx, c, \"|\")\n      env_name = c[1]\n      ref_prot = c[2] + 0\n      srank[\"yaml_global\"] = 1\n      srank[\"yaml_job\"] = 2\n      srank[\"dotenv\"] = 3\n      srank[\"instance\"] = 4\n      srank[\"group\"] = 5\n      srank[\"project\"] = 6\n      srank[\"pipeline\"] = 7\n      nr = 0\n    }\n    /^[[:space:]]*$/ || /^[[:space:]]*#/ { next }\n    {\n      split($0, f, \"|\")\n      nr++\n      r_src[nr] = f[1]\n      r_key[nr] = f[2]\n      r_val[nr] = f[3]\n      r_prot[nr] = f[4] + 0\n      r_scope[nr] = f[5]\n      r_mask[nr] = f[6] + 0\n      r_exp[nr] = f[7] + 0\n      all_keys[f[2]] = 1\n    }\n    END {\n      for (i = 1; i <= nr; i++) {\n        src = r_src[i]\n        k = r_key[i]\n        is_settings = (src == \"instance\" || src == \"group\" || src == \"project\")\n        if (is_settings && r_prot[i] == 1 && ref_prot == 0) continue\n        sp = scope_spec(r_scope[i], env_name)\n        if (sp < 0) continue\n        rk = srank[src]\n        if (!(k in win_rk) || rk > win_rk[k] || (rk == win_rk[k] && sp >= win_sp[k])) {\n          win_rk[k] = rk\n          win_sp[k] = sp\n          win_src[k] = src\n          win_val[k] = r_val[i]\n          win_mask[k] = r_mask[i]\n          win_exp[k] = r_exp[i]\n        }\n      }\n      nk = 0\n      for (k in win_rk) { nk++; keys[nk] = k }\n      if (nk == 0) {\n        print \"NONE\"\n        exit 0\n      }\n      for (i = 1; i <= nk; i++) {\n        for (j = i + 1; j <= nk; j++) {\n          if (keys[j] < keys[i]) {\n            t = keys[i]; keys[i] = keys[j]; keys[j] = t\n          }\n        }\n      }\n      for (i = 1; i <= nk; i++) {\n        k = keys[i]\n        ms = mask_audit(win_val[k], win_mask[k], win_exp[k])\n        printf \"%s|%s|%s|%s\\n\", k, win_src[k], win_val[k], ms\n      }\n    }\n  '\n}",
   "chay": "echo \"== Case 1: production on protected main ==\"\nresolve_ci_vars \"production|1\" \"$VARS_MAIN\"\necho \"== Case 2: spoofed production on unprotected branch ==\"\nresolve_ci_vars \"production|0\" \"$VARS_MAIN\"\necho \"== Case 3: review app on unprotected MR ==\"\nresolve_ci_vars \"review/feat-9|0\" \"$VARS_MAIN\"\necho \"== Case 4: job without environment ==\"\nresolve_ci_vars \"-|0\" \"$VARS_SCOPED_ONLY\"",
   "rubric": [
    [
     "precedence",
     "Applies exact 7-level GitLab CI variable precedence",
     "Áp dụng đúng thứ tự ưu tiên 7 tầng của biến CI/CD GitLab",
     3
    ],
    [
     "protected_scope",
     "Filters protected Settings variables on unprotected refs and resolves scope specificity",
     "Lọc biến Protected ở nhánh không bảo vệ và chọn đúng độ cụ thể của environment scope",
     3
    ],
    [
     "mask_rules",
     "Checks all 4 GitLab masked eligibility rules in order (SHORT, SPACE, KEY_MATCH, BAD_CHAR)",
     "Kiểm đủ 4 điều kiện Masked đúng thứ tự (SHORT, SPACE, KEY_MATCH, BAD_CHAR)",
     2
    ],
    [
     "edge_cases",
     "Handles jobs without environment (-), NONE output, and ASCII key sorting",
     "Xử lý job không có environment (-), in NONE khi rỗng và sắp xếp key theo ASCII",
     2
    ]
   ],
   "sai": [
    [
     "yaml_beats_project",
     "srank[\"yaml_job\"] = 2",
     "srank[\"yaml_job\"] = 8"
    ],
    [
     "ignore_protected_filter",
     "if (is_settings && r_prot[i] == 1 && ref_prot == 0) continue",
     ""
    ],
    [
     "ignore_scope_specificity",
     "if (sc == env_n) return 10000",
     "if (sc == env_n) return 1"
    ],
    [
     "skip_expand_bad_char",
     "if (expd == 1) {",
     "if (0) {"
    ],
    [
     "off_by_one_min_length",
     "if (length(val) < 8)",
     "if (length(val) <= 8)"
    ]
   ],
   "dung": [
    [
     "explicit_rank_helper",
     "rk = srank[src]",
     "rk = (src == \"pipeline\" ? 7 : src == \"project\" ? 6 : src == \"group\" ? 5 : src == \"instance\" ? 4 : src == \"dotenv\" ? 3 : src == \"yaml_job\" ? 2 : 1)"
    ]
   ],
   "ket_qua": "== Case 1: production on protected main ==\nALIAS_KEY|project|NODE_ENV|MASK_REJECT(KEY_MATCH)\nBAD_EXPAND|project|Xk9!bad?2026|MASK_REJECT(BAD_CHAR)\nBUILD_TAG|dotenv|v1.4.2|VISIBLE\nDB_PASS|project|Xk9!prod#2026|MASK_OK\nEXACT8|project|tok12345|MASK_OK\nLOG_LEVEL|pipeline|trace|VISIBLE\nNODE_ENV|project|production|VISIBLE\nPHRASE|project|blue horse|MASK_REJECT(SPACE)\nSHORT_PIN|project|483920|MASK_REJECT(SHORT)\nTINY_SPC|project|A B|MASK_REJECT(SHORT,SPACE)\n== Case 2: spoofed production on unprotected branch ==\nALIAS_KEY|project|NODE_ENV|MASK_REJECT(KEY_MATCH)\nBUILD_TAG|dotenv|v1.4.2|VISIBLE\nDB_PASS|project|dev-pass-111|MASK_OK\nEXACT8|project|tok12345|MASK_OK\nLOG_LEVEL|pipeline|trace|VISIBLE\nNODE_ENV|project|production|VISIBLE\nPHRASE|project|blue horse|MASK_REJECT(SPACE)\nSHORT_PIN|project|483920|MASK_REJECT(SHORT)\nTINY_SPC|project|A B|MASK_REJECT(SHORT,SPACE)\n== Case 3: review app on unprotected MR ==\nALIAS_KEY|project|NODE_ENV|MASK_REJECT(KEY_MATCH)\nBUILD_TAG|dotenv|v1.4.2|VISIBLE\nDB_PASS|project|dev-pass-111|MASK_OK\nEXACT8|project|tok12345|MASK_OK\nLOG_LEVEL|pipeline|trace|VISIBLE\nNODE_ENV|project|production|VISIBLE\nPHRASE|project|blue horse|MASK_REJECT(SPACE)\nREVIEW_HOST|project|rev.example.test|VISIBLE\nSHORT_PIN|project|483920|MASK_REJECT(SHORT)\nTINY_SPC|project|A B|MASK_REJECT(SHORT,SPACE)\n== Case 4: job without environment ==\nNONE"
  },
  {
   "id": "PE-E",
   "points": 2,
   "en": "<p>Write a Bash function <code>analyze_ci_telemetry</code> (Bash 3.2 and Bash 5 compatible, builtins and POSIX tools only) to classify CI job failures, detect flaky/retried commits, and compute green-run duration and queue-wait percentiles.</p><p><b>Parameter:</b></p><ul><li><code>$1</code>: newline-separated job execution log <code>run_id|commit_sha|job_name|status|duration_s|queued_s|failure_reason|log_line</code>. Ignore blank lines, <code>#</code> comments, and any row whose <code>status</code> is neither <code>success</code> nor <code>failed</code> (such as <code>canceled</code> or <code>skipped</code>). Each <code>run_id</code> is a unique positive integer, <code>log_line</code> does not contain <code>|</code> or newlines, and rows may arrive out of <code>run_id</code> order.</li></ul><p><b>Rules:</b></p><ol><li><b>Failure classification</b> (for every <code>failed</code> row, top-to-bottom): <code>INFRA</code> if <code>failure_reason</code> is one of <code>runner_system_failure</code>, <code>api_failure</code>, <code>scheduler_failure</code>, <code>runner_external_dependency_failure</code>, or <code>stuck_pending_no_matching_runners</code>; else <code>REVIEW</code> if <code>failure_reason != script_failure</code>; else (<code>script_failure</code>) match <code>log_line</code> case-insensitively: <code>INFRA</code> if it matches <code>no space left on device</code>, <code>etimedout</code>, <code>econnreset</code>, <code>daemon socket unavailable</code>, or <code>toomanyrequests</code>; else <code>REVIEW</code> if it matches <code>exit code 137</code> or <code>timeout</code>; else <code>CODE</code>.</li><li><b>Per-job retry &amp; flaky stats:</b> Group valid runs by <code>(job_name, commit_sha)</code>. Use the numeric <code>run_id</code> (lowest = first attempt, highest = last attempt) to count: <code>commits</code> (distinct commits for this job), <code>first_red</code> (commits whose first attempt failed), <code>last_red</code> (commits whose last attempt failed), and <code>flipped</code> (commits having both at least one <code>failed</code> run and at least one <code>success</code> run).</li><li><b>Nearest-rank percentiles:</b> For a sorted ascending list of <code>n</code> integers and percentile <code>p</code>, pick the 1-based index <code>ceil(p * n / 100)</code>. Compute <code>green_p50</code> and <code>green_p95</code> from <code>duration_s</code> of <code>success</code> runs ONLY (print <code>-</code> for both if a job has 0 green runs). Compute <code>queue_p95</code> from <code>queued_s</code> of all valid runs (<code>success</code> + <code>failed</code>) of that job.</li><li>Print one line per job sorted by <code>job_name</code> (<code>LC_ALL=C</code>): <code>JOB &lt;job&gt; commits=&lt;c&gt; first_red=&lt;fr&gt; last_red=&lt;lr&gt; flipped=&lt;fl&gt; green_p50=&lt;p50&gt; green_p95=&lt;p95&gt; queue_p95=&lt;qp95&gt;</code>, then a final summary line <code>FAILURES total=&lt;failed&gt;/&lt;total&gt; code=&lt;c&gt; infra=&lt;i&gt; review=&lt;r&gt;</code>.</li></ol>",
   "vi": "<p>Viết hàm Bash <code>analyze_ci_telemetry</code> (chạy được trên Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và công cụ POSIX) để phân loại nguyên nhân hỏng job CI, phát hiện commit chập chờn/chạy lại, và tính phân vị thời lượng chạy xanh cùng thời gian chờ hàng đợi.</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: bảng nhật ký chạy job nhiều dòng dạng <code>run_id|commit_sha|job_name|status|duration_s|queued_s|failure_reason|log_line</code>. Bỏ qua dòng trống, dòng bắt đầu bằng <code>#</code>, và mọi dòng có <code>status</code> khác <code>success</code> và <code>failed</code> (như <code>canceled</code>, <code>skipped</code>). Mỗi <code>run_id</code> là số nguyên dương duy nhất, <code>log_line</code> không chứa <code>|</code> hay ký tự xuống dòng, và các dòng có thể không xếp theo thứ tự <code>run_id</code>.</li></ul><p><b>Quy tắc:</b></p><ol><li><b>Phân loại lượt hỏng</b> (xét từ trên xuống cho mỗi dòng <code>failed</code>): <code>INFRA</code> nếu <code>failure_reason</code> thuộc <code>runner_system_failure</code>, <code>api_failure</code>, <code>scheduler_failure</code>, <code>runner_external_dependency_failure</code>, hoặc <code>stuck_pending_no_matching_runners</code>; ngược lại là <code>REVIEW</code> nếu <code>failure_reason != script_failure</code>; ngược lại (<code>script_failure</code>) so <code>log_line</code> không phân biệt hoa thường: <code>INFRA</code> nếu khớp <code>no space left on device</code>, <code>etimedout</code>, <code>econnreset</code>, <code>daemon socket unavailable</code> hoặc <code>toomanyrequests</code>; nếu không thì <code>REVIEW</code> nếu khớp <code>exit code 137</code> hoặc <code>timeout</code>; còn lại là <code>CODE</code>.</li><li><b>Thống kê chạy lại và chập chờn theo job:</b> Gom các lượt hợp lệ theo cặp <code>(job_name, commit_sha)</code>. Dùng số nguyên <code>run_id</code> (nhỏ nhất là lượt đầu, lớn nhất là lượt cuối) để đếm: <code>commits</code> (số commit khác nhau của job), <code>first_red</code> (số commit đỏ ở lượt đầu), <code>last_red</code> (số commit đỏ ở lượt cuối), và <code>flipped</code> (số commit có ít nhất một lượt <code>failed</code> lẫn một lượt <code>success</code>).</li><li><b>Phân vị hạng gần nhất:</b> Với dãy <code>n</code> số nguyên sắp tăng dần và mức <code>p</code>, lấy phần tử ở chỉ số (tính từ 1) là <code>ceil(p * n / 100)</code>. Tính <code>green_p50</code> và <code>green_p95</code> trên <code>duration_s</code> CHỈ của các lượt <code>success</code> (in <code>-</code> cho cả hai nếu job không có lượt xanh nào). Tính <code>queue_p95</code> trên <code>queued_s</code> của mọi lượt hợp lệ (<code>success</code> + <code>failed</code>) của job đó.</li><li>In mỗi job một dòng theo <code>job_name</code> tăng dần (<code>LC_ALL=C</code>): <code>JOB &lt;job&gt; commits=&lt;c&gt; first_red=&lt;fr&gt; last_red=&lt;lr&gt; flipped=&lt;fl&gt; green_p50=&lt;p50&gt; green_p95=&lt;p95&gt; queue_p95=&lt;qp95&gt;</code>, sau cùng in <code>FAILURES total=&lt;failed&gt;/&lt;total&gt; code=&lt;c&gt; infra=&lt;i&gt; review=&lt;r&gt;</code>.</li></ol>",
   "cho": "# Sample CI job execution logs\nread -r -d '' RUNS_WEEK <<'EOF' || true\n# run_id|commit_sha|job_name|status|duration_s|queued_s|failure_reason|log_line\n101|c01|test|success|180|5|-|-\n# Out-of-order retry: run 103 (success) arrives before run 102 (failed)\n103|c02|test|success|205|6|-|-\n102|c02|test|failed|110|4|script_failure|Error: Timeout waiting for sensor reading\n104|c03|test|failed|95|7|script_failure|AssertionError: expected 409 got 201\n105|c04|test|failed|40|245|script_failure|npm error code ETIMEDOUT registry.example\n106|c04|test|success|192|250|-|-\n107|c05|test|failed|85|8|script_failure|Command terminated with exit code 137\n108|c05|test|success|195|9|-|-\n109|c01|build-img|success|300|4|-|-\n110|c02|build-img|failed|15|5|runner_system_failure|daemon socket unavailable\n111|c02|build-img|success|318|6|-|-\n112|c03|build-img|failed|3600|260|stuck_or_timeout_failure|job timed out\n113|c03|build-img|success|310|7|-|-\n114|c04|build-img|failed|210|8|script_failure|write /app/layer: NO SPACE LEFT ON DEVICE\n115|c04|build-img|success|305|5|-|-\n# Dirty rows that must be ignored\n116|c06|test|canceled|12|900|-|-\n117|c06|build-img|skipped|0|0|-|-\n# Job with zero green runs\n118|c03|deploy|failed|35|12|script_failure|smoke test failed: HTTP 502\nEOF\n\nread -r -d '' RUNS_REVERT_FLIP <<'EOF' || true\n201|a1|lint|success|40|3|-|-\n202|a1|lint|failed|38|4|script_failure|ECONNRESET while fetching plugin\n203|a2|lint|success|45|10|-|-\nEOF\n\nread -r -d '' RUNS_EMPTY <<'EOF' || true\n# Only canceled rows\n301|z1|test|canceled|10|5|-|-\nEOF",
   "viet": "analyze_ci_telemetry() {\n  # write your solution here\n  :\n}",
   "giai": "analyze_ci_telemetry() {\n  local runs_tbl=\"$1\"\n  printf '%s\\n' \"$runs_tbl\" | LC_ALL=C awk '\n    function classify(reason, msg,    low) {\n      if (reason == \"runner_system_failure\" || reason == \"api_failure\" ||           reason == \"scheduler_failure\" || reason == \"runner_external_dependency_failure\" ||           reason == \"stuck_pending_no_matching_runners\") {\n        return \"INFRA\"\n      }\n      if (reason != \"script_failure\") return \"REVIEW\"\n      low = tolower(msg)\n      if (low ~ /no space left on device|etimedout|econnreset|daemon socket unavailable|toomanyrequests/) {\n        return \"INFRA\"\n      }\n      if (low ~ /exit code 137|timeout/) return \"REVIEW\"\n      return \"CODE\"\n    }\n    function pct_from_list(str, p,    n, a, i, j, t, idx) {\n      if (str == \"\") return \"-\"\n      n = split(str, a, \",\")\n      for (i = 1; i <= n; i++) a[i] = a[i] + 0\n      for (i = 1; i <= n; i++) {\n        for (j = i + 1; j <= n; j++) {\n          if (a[j] < a[i]) { t = a[i]; a[i] = a[j]; a[j] = t }\n        }\n      }\n      idx = int((p * n + 99) / 100)\n      if (idx < 1) idx = 1\n      if (idx > n) idx = n\n      return a[idx]\n    }\n    BEGIN {\n      total_runs = 0; total_fail = 0\n      c_code = 0; c_infra = 0; c_rev = 0\n    }\n    /^[[:space:]]*$/ || /^[[:space:]]*#/ { next }\n    {\n      split($0, f, \"|\")\n      rid = f[1] + 0\n      sha = f[2]\n      jname = f[3]\n      st = f[4]\n      dur = f[5] + 0\n      qd = f[6] + 0\n      reason = f[7]\n      msg = f[8]\n      if (st != \"success\" && st != \"failed\") next\n      total_runs++\n      jobs[jname] = 1\n      qlist[jname] = (jname in qlist) ? qlist[jname] \",\" qd : \"\" qd\n      if (st == \"success\") {\n        glist[jname] = (jname in glist) ? glist[jname] \",\" dur : \"\" dur\n      } else {\n        total_fail++\n        cls = classify(reason, msg)\n        if (cls == \"CODE\") c_code++\n        else if (cls == \"INFRA\") c_infra++\n        else c_rev++\n      }\n      ck = jname SUBSEP sha\n      if (!(ck in seen_ck)) {\n        seen_ck[ck] = 1\n        jcommits[jname]++\n        min_rid[ck] = rid; first_st[ck] = st\n        max_rid[ck] = rid; last_st[ck] = st\n      } else {\n        if (rid < min_rid[ck]) { min_rid[ck] = rid; first_st[ck] = st }\n        if (rid > max_rid[ck]) { max_rid[ck] = rid; last_st[ck] = st }\n      }\n      if (st == \"success\") has_pass[ck] = 1\n      if (st == \"failed\") has_fail[ck] = 1\n    }\n    END {\n      nj = 0\n      for (j in jobs) { nj++; jarr[nj] = j }\n      for (i = 1; i <= nj; i++) {\n        for (k = i + 1; k <= nj; k++) {\n          if (jarr[k] < jarr[i]) { t = jarr[i]; jarr[i] = jarr[k]; jarr[k] = t }\n        }\n      }\n      for (ck in seen_ck) {\n        split(ck, p, SUBSEP)\n        jn = p[1]\n        if (first_st[ck] == \"failed\") jfirst_red[jn]++\n        if (last_st[ck] == \"failed\") jlast_red[jn]++\n        if (has_pass[ck] && has_fail[ck]) jflip[jn]++\n      }\n      for (i = 1; i <= nj; i++) {\n        jn = jarr[i]\n        gp50 = pct_from_list((jn in glist ? glist[jn] : \"\"), 50)\n        gp95 = pct_from_list((jn in glist ? glist[jn] : \"\"), 95)\n        qp95 = pct_from_list(qlist[jn], 95)\n        printf \"JOB %s commits=%d first_red=%d last_red=%d flipped=%d green_p50=%s green_p95=%s queue_p95=%s\\n\",           jn, jcommits[jn]+0, jfirst_red[jn]+0, jlast_red[jn]+0, jflip[jn]+0, gp50, gp95, qp95\n      }\n      printf \"FAILURES total=%d/%d code=%d infra=%d review=%d\\n\", total_fail, total_runs, c_code, c_infra, c_rev\n    }\n  '\n}",
   "chay": "echo \"== Case 1: weekly mixed runs ==\"\nanalyze_ci_telemetry \"$RUNS_WEEK\"\necho \"== Case 2: pass then fail flip ==\"\nanalyze_ci_telemetry \"$RUNS_REVERT_FLIP\"\necho \"== Case 3: no valid runs ==\"\nanalyze_ci_telemetry \"$RUNS_EMPTY\"",
   "rubric": [
    [
     "classify",
     "Classifies failed runs into INFRA, REVIEW, and CODE using failure_reason and case-insensitive log signs",
     "Phân loại lượt hỏng thành INFRA, REVIEW, CODE theo failure_reason và dấu log không phân biệt hoa thường",
     3
    ],
    [
     "retries",
     "Computes commits, first_red, last_red, and flipped using numeric run_id order",
     "Tính đúng commits, first_red, last_red và flipped theo thứ tự số run_id",
     3
    ],
    [
     "percentiles",
     "Computes nearest-rank green_p50/green_p95 on success runs only and queue_p95 on all valid runs",
     "Tính đúng phân vị green_p50/green_p95 chỉ trên lượt xanh và queue_p95 trên mọi lượt hợp lệ",
     2
    ],
    [
     "filtering",
     "Ignores canceled/skipped/comment lines and handles 0-green or empty inputs cleanly",
     "Bỏ qua dòng canceled/skipped/chú thích và xử lý sạch ca 0 lượt xanh hoặc rỗng",
     2
    ]
   ],
   "sai": [
    [
     "duration_includes_failed",
     "if (st == \"success\") {\n        glist[jname] = (jname in glist) ? glist[jname] \",\" dur : \"\" dur\n      } else {",
     "glist[jname] = (jname in glist) ? glist[jname] \",\" dur : \"\" dur\n      if (st == \"failed\") {"
    ],
    [
     "script_failure_always_code",
     "low = tolower(msg)\n      if (low ~ /no space left on device|etimedout|econnreset|daemon socket unavailable|toomanyrequests/) {\n        return \"INFRA\"\n      }\n      if (low ~ /exit code 137|timeout/) return \"REVIEW\"\n      return \"CODE\"",
     "return \"CODE\""
    ],
    [
     "ignore_run_id_order",
     "if (rid < min_rid[ck]) { min_rid[ck] = rid; first_st[ck] = st }\n        if (rid > max_rid[ck]) { max_rid[ck] = rid; last_st[ck] = st }",
     "last_st[ck] = st"
    ],
    [
     "keep_canceled_rows",
     "if (st != \"success\" && st != \"failed\") next",
     ""
    ],
    [
     "case_sensitive_log_match",
     "low = tolower(msg)",
     "low = msg"
    ]
   ],
   "dung": [
    [
     "float_ceil_percentile",
     "idx = int((p * n + 99) / 100)",
     "x = (p * n) / 100; idx = (x == int(x)) ? int(x) : int(x) + 1"
    ]
   ],
   "ket_qua": "== Case 1: weekly mixed runs ==\nJOB build-img commits=4 first_red=3 last_red=0 flipped=3 green_p50=305 green_p95=318 queue_p95=260\nJOB deploy commits=1 first_red=1 last_red=1 flipped=0 green_p50=- green_p95=- queue_p95=12\nJOB test commits=5 first_red=4 last_red=1 flipped=3 green_p50=192 green_p95=205 queue_p95=250\nFAILURES total=8/16 code=2 infra=3 review=3\n== Case 2: pass then fail flip ==\nJOB lint commits=2 first_red=0 last_red=1 flipped=1 green_p50=40 green_p95=45 queue_p95=10\nFAILURES total=1/3 code=0 infra=1 review=0\n== Case 3: no valid runs ==\nFAILURES total=0/0 code=0 infra=0 review=0"
  }
 ]
});
