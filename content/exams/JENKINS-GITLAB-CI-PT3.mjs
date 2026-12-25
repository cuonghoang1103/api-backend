/**
 * Jenkins and GitLab CI: đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 9 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/JENKINS-GITLAB-CI-PT3.mjs --apply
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
 "thuTu": 3,
 "ma": "PT3",
 "tu": 9,
 "den": 12,
 "tenEn": "Porting Pipelines, CI/CD Operations, Interviews & Capstone Acceptance",
 "tenVi": "Port pipeline, vận hành CI/CD, phỏng vấn và nghiệm thu dự án cuối khoá",
 "moTaEn": "Covers porting pipelines across GitHub Actions, Jenkins, GitLab CI, and other platforms, plus backup/upgrade, autoscaling, monitoring, runbooks, and artifact repositories. Includes interview troubleshooting, portfolio hygiene, and capstone acceptance drills with two Bash operational scripting tasks.",
 "moTaVi": "Đề kiểm tra việc chuyển đổi pipeline giữa GitHub Actions, Jenkins, GitLab CI và các nền CI/CD khác, cùng vận hành sao lưu, nâng cấp, co giãn, giám sát, runbook và kho artifact. Kèm tình huống phỏng vấn, hồ sơ dự án, nghiệm thu bàn giao và hai bài viết script Bash xử lý tình huống trực vận hành.",
 "cau": [
  {
   "ch": 9,
   "nguon": "jgc-9-1-ban-goc",
   "en": "In a GitHub Actions workflow triggered by <code>pull_request</code> on <code>main</code>, a developer branches off <code>main</code> and adds new code calling <code>findRoom()</code>. Meanwhile, a teammate merges a commit to <code>main</code> renaming <code>findRoom()</code> to <code>findFreeRoom()</code> in another file, so Git reports no merge conflict. With default <code>actions/checkout</code> settings, why does the PR check fail even though the feature branch head and <code>main</code> each pass tests alone?",
   "vi": "Trong workflow GitHub Actions kích hoạt bởi <code>pull_request</code> vào <code>main</code>, một bạn tách nhánh từ <code>main</code> và viết mã mới gọi <code>findRoom()</code>. Cùng lúc đó, đồng đội merge vào <code>main</code> việc đổi tên <code>findRoom()</code> thành <code>findFreeRoom()</code> ở tệp khác nên Git không báo xung đột. Với cấu hình <code>actions/checkout</code> mặc định, vì sao lượt kiểm PR vẫn đỏ dù đầu nhánh tính năng và <code>main</code> chạy riêng đều xanh?",
   "pa": [
    [
     "It checks out the temporary merge commit of the PR with <code>main</code> (<code>refs/pull/N/merge</code>), where the renamed export breaks the new call.",
     "<code>actions/checkout</code> lấy commit gộp thử giữa PR và <code>main</code> (<code>refs/pull/N/merge</code>), nên mã mới gặp hàm đã đổi tên và báo lỗi."
    ],
    [
     "It runs the test suite twice—once on the PR head and once on <code>main</code>—and fails whenever the exported symbols differ between branches.",
     "<code>actions/checkout</code> chạy bộ test hai lần trên đầu nhánh PR và trên <code>main</code> rồi báo lỗi khi thấy danh sách hàm xuất ra khác nhau."
    ],
    [
     "GitHub automatically rebases the feature branch onto <code>main</code> and pushes the rewritten commit before the runner starts the job.",
     "GitHub tự động rebase nhánh tính năng lên đầu <code>main</code> và đẩy commit mới đó lên repo trước khi runner bắt đầu chạy job."
    ],
    [
     "<code>strategy.matrix</code> runs Node 22 on the PR head and Node 24 on <code>main</code>, causing the two matrix legs to report incompatible modules.",
     "<code>strategy.matrix</code> chạy Node 22 trên đầu nhánh PR và Node 24 trên <code>main</code> khiến hai nhánh ma trận báo lỗi mô-đun không khớp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "On a <code>pull_request</code> event, <code>actions/checkout</code> defaults to checking out GitHub's synthetic merge ref (<code>refs/pull/N/merge</code>), combining the PR with the target branch so integration breaks surface before merge. GitHub never rewrites or force-pushes your feature branch automatically, and <code>strategy.matrix</code> tests the same checked-out commit across all matrix entries.",
   "gtVi": "Ở sự kiện <code>pull_request</code>, <code>actions/checkout</code> mặc định lấy commit gộp thử (<code>refs/pull/N/merge</code>) giữa PR và <code>main</code> nên lỗi gọi hàm đã đổi tên lộ ra trước khi merge. Phương án nói GitHub tự rebase và đẩy lại nhánh tính năng là sai vì CI không bao giờ tự viết lại lịch sử nhánh của bạn."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-2-sang-jenkins",
   "en": "While porting a GitHub Actions build job to a Declarative <code>Jenkinsfile</code> on an Ubuntu/Debian agent, you paste this line into a single-quoted <code>sh '''...'''</code> step without a shebang:<pre><code>image=\"ghcr.io/${REPO_NAME,,}:$SHA\"\ndocker build -t \"$image\" .</code></pre>What happens when Jenkins runs this step?",
   "vi": "Khi port job build từ GitHub Actions sang Declarative <code>Jenkinsfile</code> trên agent Ubuntu/Debian, bạn dán đoạn sau vào bước <code>sh '''...'''</code> nháy đơn không có dòng <code>#!</code>:<pre><code>image=\"ghcr.io/${REPO_NAME,,}:$SHA\"\ndocker build -t \"$image\" .</code></pre>Chuyện gì xảy ra khi Jenkins chạy bước này?",
   "pa": [
    [
     "The step fails with a bad substitution error because Jenkins <code>sh</code> defaults to <code>/bin/sh</code> (<code>dash</code>), which does not support Bash's <code>${VAR,,}</code> syntax.",
     "Bước này hỏng với lỗi <code>Bad substitution</code> vì bước <code>sh</code> mặc định chạy bằng <code>/bin/sh</code> (<code>dash</code>), không hiểu cú pháp <code>${VAR,,}</code> của Bash."
    ],
    [
     "The step succeeds and lowercases <code>REPO_NAME</code> because multiline <code>sh '''...'''</code> blocks in Declarative Pipeline always run under <code>/bin/bash -e</code>.",
     "Bước này chạy xanh và đổi <code>REPO_NAME</code> sang chữ thường vì khối <code>sh '''...'''</code> nhiều dòng trong Declarative Pipeline luôn chạy bằng <code>/bin/bash -e</code>."
    ],
    [
     "Groovy rejects the pipeline at parse time because double commas inside <code>${...}</code> are invalid syntax inside triple single-quoted strings.",
     "Groovy báo lỗi cú pháp ngay lúc nạp pipeline vì hai dấu phẩy trong <code>${...}</code> không hợp lệ bên trong chuỗi ba nháy đơn."
    ],
    [
     "The shell ignores the <code>,,</code> modifier and builds an image tagged with the original uppercase <code>REPO_NAME</code>, failing only at <code>docker push</code>.",
     "Shell bỏ qua hậu tố <code>,,</code> và vẫn dựng ảnh với tên <code>REPO_NAME</code> còn chữ hoa, chỉ hỏng khi sang lệnh <code>docker push</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitHub Actions runs Linux <code>run:</code> steps in Bash, whereas Jenkins <code>sh</code> defaults to the host's <code>/bin/sh</code> (typically <code>dash</code> on Debian/Ubuntu), where Bash case modification <code>${VAR,,}</code> triggers <code>Bad substitution</code>. Triple single-quoted Groovy strings do not interpolate <code>${...}</code> at all, so Groovy passes the literal text straight to <code>/bin/sh</code>.",
   "gtVi": "GitHub Actions chạy bước <code>run:</code> trên Linux bằng Bash, còn bước <code>sh</code> của Jenkins mặc định gọi <code>/bin/sh</code> (thường là <code>dash</code> trên Debian/Ubuntu) nên gặp cú pháp <code>${VAR,,}</code> là báo <code>Bad substitution</code>. Chuỗi ba nháy đơn của Groovy không nội suy <code>${...}</code> nên không có lỗi lúc nạp Groovy mà vỡ khi shell thực thi."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-2-sang-jenkins",
   "en": "In <code>Jenkinsfile.deploy</code>, two production deploy runs for commits on <code>main</code>—<code>#41</code> (older) and <code>#42</code> (newer)—have already passed the pre-approval <code>ci/kiem-sha.sh</code> check (<code>git merge-base --is-ancestor</code>) and are paused at the <code>input</code> stage. The <code>deploy</code> stage wraps only <code>ci/deploy.sh</code> in <code>lock(resource: 'labflow-production')</code>, with NO <code>milestone</code> steps. An operator approves <code>#42</code> first (it succeeds), then accidentally approves <code>#41</code> two minutes later. What is the outcome?",
   "vi": "Trong <code>Jenkinsfile.deploy</code>, hai lượt deploy production cho các commit trên <code>main</code> là <code>#41</code> (commit cũ) và <code>#42</code> (commit mới) đã qua bước <code>ci/kiem-sha.sh</code> trước khi duyệt (kiểm <code>git merge-base --is-ancestor</code>) và cùng đang dừng ở stage <code>input</code>. Stage <code>deploy</code> chỉ bọc <code>ci/deploy.sh</code> trong <code>lock(resource: 'labflow-production')</code> và KHÔNG có bước <code>milestone</code> nào. Người trực bấm duyệt <code>#42</code> trước (chạy xong), hai phút sau lại bấm nhầm duyệt <code>#41</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>#41</code> acquires the lock after <code>#42</code> finishes and deploys the older commit, rolling production back to build 41.",
     "<code>#41</code> lấy được khoá sau khi <code>#42</code> xong rồi chạy deploy bản cũ, khiến production bị đè ngược về bản 41."
    ],
    [
     "<code>lock</code> automatically aborts any paused build with a lower build number once a newer build releases the same resource.",
     "<code>lock</code> tự động huỷ mọi build có số nhỏ hơn đang chờ ngay khi một build mới hơn trả lại tài nguyên cùng tên."
    ],
    [
     "Jenkins hides the approval button on <code>#41</code> as soon as <code>#42</code> passes the <code>input</code> stage, preventing any out-of-order click.",
     "Jenkins tự khoá nút duyệt của <code>#41</code> ngay khi <code>#42</code> đi qua stage <code>input</code> nên người trực không bấm nhầm được."
    ],
    [
     "<code>#41</code> is blocked after approval because build 41's commit is no longer the latest tip of <code>main</code> once build 42 finishes.",
     "<code>#41</code> bị chặn sau khi duyệt vì commit của bản 41 không còn là commit mới nhất ở đầu nhánh <code>main</code> sau khi bản 42 xong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>lock</code> only guarantees mutual exclusion (no two deploys run concurrently); it does not enforce ordering or cancel older paused builds. Without <code>milestone(1)</code> before approval and <code>milestone(2)</code> after approval, approving <code>#41</code> later runs it normally and overwrites build 42—and <code>ci/kiem-sha.sh</code> already ran before <code>input</code> (besides, build 41's commit is still an ancestor of <code>main</code>).",
   "gtVi": "<code>lock</code> chỉ bảo đảm hai lượt không chạy cùng lúc chứ không giữ thứ tự và không huỷ lượt cũ đang chờ duyệt. Thiếu cặp <code>milestone</code> trước và sau <code>input</code> thì bấm duyệt <code>#41</code> sau sẽ chạy deploy bản cũ đè lên bản 42; <code>ci/kiem-sha.sh</code> cũng đã chạy xong từ trước <code>input</code> và vốn chỉ kiểm <code>--is-ancestor</code> nên không chặn commit cũ hơn trên <code>main</code>."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-3-sang-gitlab",
   "en": "On GitLab Free (no merged results pipelines), your MR test job fetches the target branch and runs <code>git merge --no-edit FETCH_HEAD</code> via <code>ci/gop-thu.sh</code> before running tests. Every MR fails with a merge error about missing common history even when there are no code conflicts. What is the cleanest fix in <code>.gitlab-ci.yml</code>?",
   "vi": "Trên GitLab gói Free (không có merged results pipeline), job test của merge request tự kéo nhánh đích và chạy <code>git merge --no-edit FETCH_HEAD</code> qua <code>ci/gop-thu.sh</code> trước khi chạy test. Mọi MR đều đỏ với lỗi không tìm được tổ tiên chung để gộp dù mã không hề xung đột. Sửa thế nào cho đúng trong <code>.gitlab-ci.yml</code>?",
   "pa": [
    [
     "Set <code>GIT_DEPTH: \"0\"</code> in the test job's <code>variables</code> so GitLab performs a full clone instead of its default shallow clone.",
     "Đặt <code>GIT_DEPTH: \"0\"</code> trong mục <code>variables</code> của job test để GitLab clone đủ lịch sử thay vì clone nông mặc định."
    ],
    [
     "Add <code>GIT_STRATEGY: none</code> to the test job so <code>ci/gop-thu.sh</code> initializes a fresh repository from the target branch.",
     "Thêm <code>GIT_STRATEGY: none</code> vào job test để <code>ci/gop-thu.sh</code> tự khởi tạo lại kho Git sạch từ nhánh đích."
    ],
    [
     "Move the test job onto a Protected runner tag so GitLab grants it permission to read commit history from the target branch.",
     "Đổi job test sang tag của runner Protected để GitLab cấp quyền đọc lịch sử commit của nhánh đích trước khi gộp."
    ],
    [
     "Replace <code>CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code> with <code>CI_COMMIT_BRANCH</code> because target branch variables are empty on Free tier.",
     "Đổi <code>CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code> thành <code>CI_COMMIT_BRANCH</code> vì biến nhánh đích bị rỗng ở gói Free."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab defaults to a shallow clone (depth 20 on new projects), which frequently omits the merge base between the source and target branches and causes <code>git merge</code> to fail. Setting <code>GIT_DEPTH: \"0\"</code> fetches the full history so Git can find the common ancestor; <code>GIT_STRATEGY: none</code> skips cloning entirely, and <code>CI_COMMIT_BRANCH</code> is unset in merge request pipelines.",
   "gtVi": "GitLab mặc định clone nông (độ sâu 20 ở project mới) nên thiếu tổ tiên chung của hai nhánh, làm <code>git merge</code> báo lỗi. Đặt <code>GIT_DEPTH: \"0\"</code> lấy đủ lịch sử để gộp thử được; còn <code>CI_COMMIT_BRANCH</code> vốn không tồn tại trong pipeline merge request, và <code>GIT_STRATEGY: none</code> thì bỏ luôn bước lấy mã."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-4-bang-doi-chieu",
   "en": "A team hosts a private project on GitLab.com Free (400 compute minutes/month). Their pipeline runs <code>test</code> (2 matrix jobs x 2.4 min) on every MR and push, plus <code>build</code> (4.5 min), <code>scan</code> (1.3 min), and <code>deploy</code> (1.2 min) on <code>main</code>. All jobs currently use GitLab-hosted small Linux runners and burn through 400 minutes mid-month. Which change cuts GitLab.com compute minutes the most without dropping any check?",
   "vi": "Một đội đặt project riêng trên GitLab.com Free (400 compute minute/tháng). Pipeline chạy <code>test</code> (2 job ma trận x 2,4 phút) ở mọi MR và push, thêm <code>build</code> (4,5 phút), <code>scan</code> (1,3 phút) và <code>deploy</code> (1,2 phút) trên <code>main</code>. Hiện mọi job đều dùng runner nhỏ của GitLab nên giữa tháng đã hết 400 phút. Cách nào giảm số phút tính tiền của GitLab.com nhiều nhất mà không bỏ bước kiểm nào?",
   "pa": [
    [
     "Assign high-frequency <code>test</code> and <code>deploy</code> jobs via <code>tags</code> to a team-hosted project runner, keeping only Docker build/scan on hosted runners.",
     "Gắn <code>tags</code> đưa các job chạy nhiều như <code>test</code> và <code>deploy</code> về runner tự host của đội, chỉ để build/scan trên runner thuê."
    ],
    [
     "Move <code>build</code> and <code>scan</code> from small to medium GitLab-hosted Linux runners because shorter run times always reduce billed compute minutes.",
     "Chuyển <code>build</code> và <code>scan</code> từ runner small sang medium của GitLab vì chạy xong nhanh hơn sẽ luôn giảm số compute minute."
    ],
    [
     "Convert all stage barriers into <code>needs</code> DAG edges, because GitLab.com applies a 0.5x cost factor to jobs configured with <code>needs</code>.",
     "Đổi toàn bộ thứ tự theo stage sang <code>needs</code> vì GitLab.com áp hệ số tính phút 0,5 cho các job chạy theo đồ thị DAG."
    ],
    [
     "Add <code>when: manual</code> to <code>test</code> on every MR so the job waits without billing while still satisfying required merge checks.",
     "Thêm <code>when: manual</code> cho job <code>test</code> trên mọi MR để job đứng chờ không tốn phút mà vẫn qua được điều kiện merge."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jobs executed on your own self-hosted project or group runners do not consume GitLab.com compute minutes, so offloading frequent <code>test</code> matrix jobs dramatically reduces hosted usage (while you pay for your own host and maintenance). Upgrading to medium hosted runners multiplies duration by a 2x cost factor, and <code>needs</code> does not change billing cost factors.",
   "gtVi": "Job chạy trên runner tự host của project hoặc group không bị trừ vào hạn mức compute minute của GitLab.com, nên đưa job <code>test</code> (chạy nhiều nhất) về runner của đội giảm mạnh phút thuê. Ngược lại, nâng sang runner medium của GitLab tăng hệ số tính phút lên 2 lần, còn <code>needs</code> không làm đổi hệ số tính tiền."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-5-nen-ci-khac",
   "en": "You inherit an Argo Workflows YAML file with this DAG entrypoint:<pre><code>dag:\n  tasks:\n    - name: test\n      template: run-test\n    - name: build\n      dependencies: [test]\n      template: run-build\n    - name: approve\n      dependencies: [build]\n      template: suspend-gate\n    - name: deploy\n      dependencies: [build]\n      template: run-deploy</code></pre><code>suspend-gate</code> defines <code>suspend: {}</code>. What happens after <code>build</code> succeeds?",
   "vi": "Bạn tiếp nhận một tệp Argo Workflows có khối DAG như sau:<pre><code>dag:\n  tasks:\n    - name: test\n      template: run-test\n    - name: build\n      dependencies: [test]\n      template: run-build\n    - name: approve\n      dependencies: [build]\n      template: suspend-gate\n    - name: deploy\n      dependencies: [build]\n      template: run-deploy</code></pre>Template <code>suspend-gate</code> khai <code>suspend: {}</code>. Chuyện gì xảy ra ngay sau khi <code>build</code> chạy xong?",
   "pa": [
    [
     "<code>approve</code> pauses for manual resume, while <code>deploy</code> runs right away in parallel because it depends on <code>build</code>.",
     "<code>approve</code> đứng chờ bấm mở, còn <code>deploy</code> chạy song song ngay lập tức vì <code>deploy</code> chỉ phụ thuộc vào <code>build</code>."
    ],
    [
     "<code>deploy</code> waits for <code>approve</code> automatically because <code>approve</code> is written above it in <code>tasks</code>.",
     "<code>deploy</code> tự chờ mở <code>approve</code> vì <code>approve</code> được viết phía trên trong danh sách <code>tasks</code>."
    ],
    [
     "Argo Workflows rejects the YAML at submission because a <code>suspend</code> template must have a downstream task.",
     "Argo Workflows từ chối tệp YAML lúc gửi lên vì một template <code>suspend</code> bắt buộc có task phụ thuộc."
    ],
    [
     "Both <code>approve</code> and <code>deploy</code> fail to start because two DAG tasks cannot share the parent <code>build</code>.",
     "Cả <code>approve</code> và <code>deploy</code> đều lỗi vì hai task trong DAG không được cùng khai phụ thuộc vào <code>build</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In an Argo Workflows DAG, execution order is governed strictly by <code>dependencies</code>, not YAML list order. Because <code>deploy</code> lists <code>[build]</code> instead of <code>[approve]</code>, the manifest is valid YAML and displays an approval node on screen, yet production deploys without waiting; fix it by changing <code>deploy</code>'s dependency to <code>[approve]</code>.",
   "gtVi": "Trong DAG của Argo Workflows, thứ tự chạy chỉ theo trường <code>dependencies</code> chứ không theo thứ tự viết trên dưới trong tệp. Do <code>deploy</code> ghi <code>[build]</code> thay vì <code>[approve]</code>, tệp vẫn hợp lệ và giao diện vẫn hiện bước duyệt, nhưng <code>deploy</code> chạy ngay không chờ; phương án nói YAML bị từ chối hoặc tự chờ theo thứ tự dòng đều sai."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-1-sao-luu-nang-cap",
   "en": "You are planning an upgrade of a self-hosted Jenkins controller from LTS <code>2.541.2</code> (running on Java 17) to LTS <code>2.580.3</code>. Which TWO steps are required for a safe upgrade with a working rollback path? (Choose TWO)",
   "vi": "Bạn đang lập kế hoạch nâng cấp Jenkins controller tự host từ bản LTS <code>2.541.2</code> (đang chạy Java 17) lên bản LTS <code>2.580.3</code>. Chọn HAI bước bắt buộc để nâng cấp an toàn và giữ được đường quay lui chắc chắn.",
   "pa": [
    [
     "Upgrade Java to 21 or 25 on both the controller and all build agents, as required from LTS <code>2.555.1</code> onward.",
     "Nâng Java lên bản 21 hoặc 25 cho cả controller lẫn mọi build agent theo yêu cầu từ dòng LTS <code>2.555.1</code> trở đi."
    ],
    [
     "Read every intermediate LTS upgrade guide (<code>2.555</code>, <code>2.568</code>, <code>2.580</code>) and rehearse on an isolated copy restored from the backup archive.",
     "Đọc đủ mọi hướng dẫn nâng cấp ở giữa (<code>2.555</code>, <code>2.568</code>, <code>2.580</code>) và thử trên bản sao cô lập phục hồi từ chính gói sao lưu."
    ],
    [
     "Pack <code>secrets/master.key</code> inside <code>jenkins-home.tgz</code> so one archive restores credentials without manual steps.",
     "Đóng gói <code>secrets/master.key</code> chung vào <code>jenkins-home.tgz</code> để lúc quay lui chỉ cần giải một tệp nén duy nhất."
    ],
    [
     "Restart the old Jenkins container immediately after the final backup so pending webhooks finish before you change the image tag.",
     "Bật lại container Jenkins cũ ngay sau khi chụp gói sao lưu cuối để các webhook chờ chạy nốt rồi mới đổi tag ảnh mới."
    ],
    [
     "Switch the Docker tag to <code>jenkins/jenkins:latest</code> so future security updates stay on the newest LTS release line.",
     "Đổi tag ảnh Docker sang <code>jenkins/jenkins:latest</code> để các bản vá bảo mật sau này luôn bám đúng dòng LTS mới nhất."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Jenkins LTS <code>2.555.1+</code> requires Java 21 or 25 on controller, agents, and CLI, and jumping across three LTS baselines requires reviewing every upgrade guide and testing on a restored, network-isolated clone. Never pack <code>master.key</code> inside the backup archive, never restart the old controller after taking the final pre-upgrade backup (new builds would diverge from the snapshot), and note that <code>latest</code> tracks weekly builds, not LTS.",
   "gtVi": "Từ LTS <code>2.555.1</code> trở đi, cả controller lẫn agent phải chạy Java 21 hoặc 25; nhảy qua nhiều dòng LTS cần đọc đủ mọi mục upgrade guide và diễn tập trên bản sao cô lập phục hồi từ chính gói sao lưu. Không đóng gói <code>master.key</code> chung trong bản sao lưu, không bật lại Jenkins cũ sau mốc chụp cuối để tránh lệch trạng thái, và tag <code>latest</code> là kênh weekly chứ không phải LTS."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-2-co-gian",
   "en": "A GitLab Runner using <code>docker-autoscaler</code> has <code>max_instances = 6</code> and these two policy blocks in <code>config.toml</code>:<pre><code>[[runners.autoscaler.policy]]\n  idle_count = 0\n  idle_time = \"2m0s\"\n\n[[runners.autoscaler.policy]]\n  periods = [\"* 8-17 * * mon-fri\"]\n  timezone = \"Asia/Ho_Chi_Minh\"\n  idle_count = 2\n  idle_time = \"10m0s\"</code></pre>An urgent hotfix job arrives at 21:30 on Tuesday (Vietnam time). What happens?",
   "vi": "Một GitLab Runner dùng <code>docker-autoscaler</code> đặt <code>max_instances = 6</code> và hai khối policy trong <code>config.toml</code>:<pre><code>[[runners.autoscaler.policy]]\n  idle_count = 0\n  idle_time = \"2m0s\"\n\n[[runners.autoscaler.policy]]\n  periods = [\"* 8-17 * * mon-fri\"]\n  timezone = \"Asia/Ho_Chi_Minh\"\n  idle_count = 2\n  idle_time = \"10m0s\"</code></pre>Một job sửa lỗi khẩn cấp tới vào 21:30 tối thứ Ba (giờ Việt Nam). Chuyện gì xảy ra?",
   "pa": [
    [
     "No warm machine is waiting (<code>idle_count = 0</code>), yet the runner still creates an instance up to <code>max_instances = 6</code>.",
     "Không có máy ấm chờ sẵn (<code>idle_count = 0</code>), nhưng runner vẫn tạo máy mới chạy job trong giới hạn trần 6 máy."
    ],
    [
     "The job waits until 08:00 Wednesday because <code>idle_count = 0</code> blocks creating instances outside working hours.",
     "Job đứng chờ tới 08:00 thứ Tư vì <code>idle_count = 0</code> cấm tạo thêm máy mới ở ngoài giờ làm việc."
    ],
    [
     "Two warm instances are waiting because the later policy block in <code>config.toml</code> always overrides earlier blocks.",
     "Đã có sẵn hai máy ấm chờ vì khối policy đặt sau trong <code>config.toml</code> luôn đè khối đặt trước bất kể giờ."
    ],
    [
     "The runner rejects <code>config.toml</code> on startup because the first policy block omits a <code>periods</code> schedule.",
     "Runner báo lỗi cấu hình lúc khởi động vì khối policy đầu tiên thiếu trường <code>periods</code> khai khung giờ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Omitting <code>periods</code> makes the first policy block a fallback that matches at all times, and a later block only overrides it during its matching schedule. At 21:30, <code>idle_count = 0</code> simply means zero pre-warmed idle machines—incoming jobs still trigger on-demand instance creation up to <code>max_instances</code>, paying only startup latency.",
   "gtVi": "Khối không có <code>periods</code> là khối nền khớp mọi lúc; khối đặt sau chỉ thắng khi thời điểm hiện tại rơi đúng khung <code>periods</code> của nó. Lúc 21:30, <code>idle_count = 0</code> chỉ nghĩa là không giữ máy rảnh chờ sẵn; job mới đến vẫn được tạo máy để chạy trong giới hạn <code>max_instances</code>, chứ không bị treo tới sáng hôm sau."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-3-giam-sat",
   "en": "Your weekly pipeline metrics show two surprising numbers: <code>build-image</code> has a mean duration of 443s across all runs, higher than its green <code>p95</code> of 321s; meanwhile <code>test</code> has a mean duration of 168s across all runs, lower than its green <code>p50</code> of 191s. What best explains both patterns?",
   "vi": "Bảng số đo tuần cho thấy hai con số lạ: job <code>build-image</code> có thời lượng trung bình mọi lượt là 443 giây, cao hơn cả <code>p95</code> lượt xanh (321 giây); còn job <code>test</code> có trung bình mọi lượt là 168 giây, thấp hơn <code>p50</code> lượt xanh (191 giây). Cách giải thích nào đúng nhất?",
   "pa": [
    [
     "A stuck run dragged <code>build-image</code>'s mean above <code>p95</code>, while early failures pulled <code>test</code>'s mean below <code>p50</code>.",
     "Lượt treo kéo trung bình <code>build-image</code> lên trên <code>p95</code>, còn các lượt hỏng sớm kéo trung bình <code>test</code> xuống dưới <code>p50</code>."
    ],
    [
     "<code>p50</code> and <code>p95</code> include <code>queued_duration</code> while the mean excludes queue wait, making percentiles diverge.",
     "<code>p50</code> và <code>p95</code> cộng gộp cả <code>queued_duration</code> còn trung bình chỉ tính giờ chạy thật nên hai nhóm số lệch hẳn nhau."
    ],
    [
     "Passing <code>include_retried=true</code> double-counts green jobs in percentiles but not in the mean calculation.",
     "Truyền <code>include_retried=true</code> vào API làm lượt xanh bị đếm hai lần khi tính phân vị nhưng lại không bị đếm đúp ở trung bình."
    ],
    [
     "GitLab's jobs API returns <code>duration</code> in milliseconds for failed jobs and in seconds for green jobs, distorting averages.",
     "API jobs của GitLab trả trường <code>duration</code> theo mili giây cho job hỏng và theo giây cho job xanh nên trung bình bị sai lệch."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Mixing failed and stuck runs into a single mean skews it in both directions: one 3600s timeout drags the mean far past <code>p95</code>, while tests that fail quickly drag the mean below normal green runtime. That is why duration should be tracked via <code>p50</code>/<code>p95</code> on successful runs, with timeouts and <code>queued_duration</code> tracked separately.",
   "gtVi": "Trộn cả lượt hỏng lẫn lượt treo vào một số trung bình sẽ làm lệch về cả hai phía: một lượt treo lâu kéo trung bình vọt qua <code>p95</code>, còn vài lượt test chết sớm kéo trung bình tụt dưới mức chạy thật. Vì vậy cần đo <code>p50</code>/<code>p95</code> trên lượt xanh, tách riêng lượt treo và thời gian chờ hàng đợi."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-3-giam-sat",
   "en": "You enable <code>listen_address = \":9252\"</code> on a self-hosted GitLab Runner and also scrape Jenkins <code>/prometheus/</code>. Over a 5-minute window, Jenkins counters move from <code>total=140, failed=12</code> to <code>total=152, failed=17</code>. Which conclusion and security control are both correct?",
   "vi": "Bạn bật <code>listen_address = \":9252\"</code> trên GitLab Runner tự host và thu số đo từ <code>/prometheus/</code> của Jenkins. Sau 5 phút, hai counter của Jenkins tăng từ <code>total=140, failed=12</code> lên <code>total=152, failed=17</code>. Nhận định và biện pháp bảo mật nào đều đúng?",
   "pa": [
    [
     "The 5-minute failure rate spiked to 42% (5/12), and port 9252 must stay internal because runner metrics have no auth.",
     "Tỉ lệ hỏng 5 phút qua vọt lên 42% (5/12), và cổng 9252 phải giữ nội bộ vì trang số đo runner không có xác thực."
    ],
    [
     "The failure rate stayed healthy at 11% (17/152) because counters reset per window, and port 9252 checks the runner token.",
     "Tỉ lệ hỏng vẫn ổn ở mức 11% (17/152) vì counter chỉ tính cửa sổ gần nhất, và cổng 9252 đã kiểm bằng token của runner."
    ],
    [
     "Jenkins currently has 17 failed builds queued, and setting <code>listen_address = \":9252\"</code> binds strictly to <code>127.0.0.1</code>.",
     "Jenkins hiện đang có 17 build hỏng nằm trong hàng đợi, và cấu hình <code>listen_address = \":9252\"</code> mặc định chỉ nghe duy nhất trên <code>127.0.0.1</code>."
    ],
    [
     "Twelve executors ran in parallel for 5 minutes, and installing the Prometheus plugin blocks anonymous reads on <code>/prometheus/</code>.",
     "Có 12 executor đã chạy song song suốt 5 phút đó, và cài plugin Prometheus cho Jenkins tự động chặn mọi truy cập ẩn danh vào <code>/prometheus/</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prometheus counters accumulate monotonically, so you must subtract snapshots (or use <code>increase()</code>/<code>rate()</code>) to see that 5 of the last 12 builds (42%) failed rather than being lulled by the 11% all-time ratio. Meanwhile, <code>listen_address = \":9252\"</code> binds all interfaces with no authentication, so exposing it publicly leaks project and infrastructure metadata.",
   "gtVi": "Counter của Prometheus cộng dồn liên tục nên phải lấy hiệu giữa hai mốc mới thấy 5/12 build gần nhất hỏng (42%), không bị tỉ lệ cộng dồn 11% che mất. Đồng thời <code>:9252</code> nghe trên mọi giao diện mạng và máy chủ số đo của GitLab Runner không có xác thực, nên tuyệt đối không mở ra internet."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-4-su-co",
   "en": "Builds on a Jenkins agent start failing with <code>No space left on device</code>, yet <code>df -h</code> on that agent shows 14 GB (28%) free. What should you check next on the agent, and when separately freeing space inside the controller's <code>JENKINS_HOME</code>, which path is safe to clear first?",
   "vi": "Các build trên một agent Jenkins bắt đầu đỏ với lỗi <code>No space left on device</code>, nhưng <code>df -h</code> trên agent vẫn báo còn trống 14 GB (28%). Bạn kiểm gì tiếp theo trên agent, và khi dọn riêng dung lượng trong <code>JENKINS_HOME</code> của controller thì nhóm nào được xoá trước?",
   "pa": [
    [
     "Check <code>df -i</code> for inode exhaustion; clear regenerable <code>caches/</code> or <code>workspace/</code> when idle, never <code>secrets/</code>.",
     "Kiểm <code>df -i</code> xem có cạn inode; xoá trước nhóm tạo lại được như <code>caches/</code>, <code>workspace/</code> khi rảnh, giữ <code>secrets/</code>."
    ],
    [
     "Run <code>docker system prune -af --volumes</code> right away for hidden Docker space, and remove <code>jobs/</code> if it is largest.",
     "Chạy ngay <code>docker system prune -af --volumes</code> lấy lại dung lượng Docker ẩn, rồi xoá cả <code>jobs/</code> nếu nó lớn nhất."
    ],
    [
     "Restart the agent service to refresh <code>df -h</code> counters, then delete <code>credentials.xml</code> and old <code>jobs/*/config.xml</code>.",
     "Khởi động lại agent để làm mới bộ đếm <code>df -h</code>, sau đó xoá bản sao <code>credentials.xml</code> và các <code>jobs/*/config.xml</code> cũ."
    ],
    [
     "Increase the agent's executor count so queued builds flush temp files, then delete unfamiliar directories by size.",
     "Tăng số executor của agent để build chờ xả bớt tệp tạm, rồi xoá mọi thư mục lạ trong <code>JENKINS_HOME</code> theo kích thước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A filesystem with free gigabytes can still throw <code>ENOSPC</code> when it runs out of inodes (e.g., millions of tiny files in <code>node_modules</code> or caches), which <code>df -i</code> reveals on the agent. Note that agent workspaces live in the agent's remote root directory while <code>JENKINS_HOME</code> belongs to the controller; when cleaning <code>JENKINS_HOME</code>, classify by recoverability rather than size—clear regenerable <code>caches/</code> or unused <code>workspace/</code> first, never delete <code>jobs/</code> as a whole because it mixes build history (<code>builds/</code>) with irreplaceable job definitions (<code>config.xml</code>), and avoid blind <code>docker system prune -af --volumes</code>.",
   "gtVi": "Ổ đĩa còn nhiều GB vẫn báo <code>No space left on device</code> nếu cạn inode (do quá nhiều tệp nhỏ), nên phải kiểm thêm <code>df -i</code> trên agent. Lưu ý workspace của agent nằm ở thư mục gốc của agent còn <code>JENKINS_HOME</code> là của controller; khi dọn <code>JENKINS_HOME</code>, chỉ xoá trước nhóm tạo lại được như <code>caches/</code> hay <code>workspace/</code> lúc rảnh, tuyệt đối không xoá theo kích thước hay xoá cả <code>jobs/</code> vì trong đó trộn cả <code>config.xml</code> không được đụng, và không chạy bừa <code>docker system prune -af --volumes</code>."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-5-kho-artifact",
   "en": "Your company migrates from <code>http://old-nexus:8081/repository/npm-group/</code> to <code>http://new-nexus:8081/repository/npm-group/</code>. You update <code>.npmrc</code> to point to <code>new-nexus</code>, commit it, and run <code>npm ci</code> in CI—yet network logs show <code>npm ci</code> is still fetching tarballs from <code>old-nexus</code>. Why, and what is the proper fix?",
   "vi": "Công ty chuyển kho từ <code>http://old-nexus:8081/repository/npm-group/</code> sang <code>http://new-nexus:8081/repository/npm-group/</code>. Bạn sửa <code>.npmrc</code> trỏ sang <code>new-nexus</code>, commit lên repo rồi chạy <code>npm ci</code> trong CI, nhưng log mạng cho thấy <code>npm ci</code> vẫn tải gói từ <code>old-nexus</code>. Vì sao và sửa thế nào cho đúng?",
   "pa": [
    [
     "The lockfile pins old URLs in <code>resolved</code> and default <code>replace-registry-host=npmjs</code> ignores private hosts; regenerate <code>package-lock.json</code> against <code>new-nexus</code>.",
     "Lockfile lưu URL cũ trong <code>resolved</code> còn mặc định <code>replace-registry-host=npmjs</code> bỏ qua kho nội bộ; hãy tạo lại <code>package-lock.json</code> từ <code>new-nexus</code>."
    ],
    [
     "<code>npm ci</code> ignores project-level <code>.npmrc</code> files whenever <code>package-lock.json</code> exists; delete <code>package-lock.json</code> from Git so CI follows <code>.npmrc</code>.",
     "<code>npm ci</code> luôn bỏ qua tệp <code>.npmrc</code> của dự án khi có <code>package-lock.json</code>; xoá <code>package-lock.json</code> khỏi Git để CI chỉ đọc địa chỉ trong <code>.npmrc</code>."
    ],
    [
     "<code>old-nexus</code> keeps redirecting clients until its cleanup finishes; run <code>Admin - Compact blob store</code> on <code>old-nexus</code> to move traffic to <code>new-nexus</code>.",
     "<code>old-nexus</code> còn giữ chuyển hướng cho tới khi nén kho xong; chạy tác vụ <code>Admin - Compact blob store</code> trên <code>old-nexus</code> để ép máy build sang <code>new-nexus</code>."
    ],
    [
     "Only scoped packages read <code>registry=</code> from <code>.npmrc</code> during <code>npm ci</code>; add a separate scope line for every unscoped dependency in <code>.npmrc</code>.",
     "Chỉ gói có scope mới đọc dòng <code>registry=</code> của <code>.npmrc</code> khi chạy <code>npm ci</code>; cần khai riêng từng dòng scope cho mọi thư viện không có scope trong <code>.npmrc</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>package-lock.json</code> pins exact download URLs in each package's <code>resolved</code> field, and npm's default <code>replace-registry-host=npmjs</code> only rewrites URLs pointing to the public npm registry. Regenerating <code>package-lock.json</code> against <code>new-nexus</code> updates every <code>resolved</code> URL cleanly across all npm versions without sacrificing deterministic installs by deleting the lockfile (note: on npm 10.x bundled with Node 22, <code>--replace-registry-host=always</code> concatenates the old pathname onto a subpath registry like <code>/repository/npm-group/</code> and causes 404s, whereas newer npm 11+ handles subpath registries without duplicating the path).",
   "gtVi": "<code>package-lock.json</code> lưu cả địa chỉ kho cũ trong trường <code>resolved</code>, mà cấu hình mặc định <code>replace-registry-host=npmjs</code> của npm chỉ tự thay các URL trỏ về kho npm công khai. Tạo lại <code>package-lock.json</code> từ <code>new-nexus</code> cập nhật gọn trường <code>resolved</code> trên mọi bản npm mà không bỏ lockfile khỏi Git (lưu ý: ở npm 10.x đi kèm Node 22, <code>--replace-registry-host=always</code> ghép thêm đường dẫn cũ vào kho có đường dẫn con như <code>/repository/npm-group/</code> gây lặp đường dẫn và lỗi 404; bản npm 11+ mới xử lý hết lỗi này)."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-1-cau-hoi-jenkins",
   "en": "During an interview code review, you see this step inside a Declarative <code>Jenkinsfile</code>:<pre><code>withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {\n  sh \"./ci/deploy.sh ${TOKEN}\"\n}</code></pre>Why is this line unsafe even though Jenkins masks <code>TOKEN</code> with asterisks in the build console?",
   "vi": "Trong bài review mã lúc phỏng vấn, bạn thấy đoạn sau trong Declarative <code>Jenkinsfile</code>:<pre><code>withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {\n  sh \"./ci/deploy.sh ${TOKEN}\"\n}</code></pre>Vì sao dòng này vẫn không an toàn dù Jenkins đã che <code>TOKEN</code> bằng dấu sao trong log console?",
   "pa": [
    [
     "Groovy interpolates the secret into the command text and passes it as a CLI argument; use single quotes and read <code>$TOKEN</code> from env.",
     "Groovy dán thẳng giá trị vào chuỗi lệnh và truyền qua đối số tiến trình; cần dùng nháy đơn để script đọc <code>$TOKEN</code> từ biến môi trường."
    ],
    [
     "<code>withCredentials</code> only masks <code>usernamePassword</code> bindings and never masks <code>string</code> credentials, so switching types makes it safe.",
     "<code>withCredentials</code> chỉ che loại <code>usernamePassword</code> chứ không che loại <code>string</code>, nên chỉ cần đổi kiểu credential là giữ nguyên lệnh nháy kép được."
    ],
    [
     "Double quotes stop <code>withCredentials</code> from exporting <code>TOKEN</code> to the agent, causing <code>deploy.sh</code> to run with an empty token and skip auth.",
     "Nháy kép chặn <code>withCredentials</code> đẩy biến <code>TOKEN</code> sang agent, khiến <code>deploy.sh</code> chạy với token rỗng và bỏ qua bước xác thực."
    ],
    [
     "Using <code>${TOKEN}</code> inside <code>sh</code> bypasses the Jenkins Groovy sandbox on the controller, letting any pipeline commit run arbitrary Java methods.",
     "Viết <code>${TOKEN}</code> bên trong bước <code>sh</code> vượt qua hộp cát Groovy của controller, cho phép mọi commit pipeline gọi hàm Java tuỳ ý."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jenkins documentation explicitly warns against Groovy string interpolation with credentials: double quotes bake the raw secret into the shell script text before execution, and passing it as an argument exposes it to <code>ps</code>/process tables on the agent. Use single-quoted <code>sh './ci/deploy.sh'</code> so the script reads <code>$TOKEN</code> from its environment.",
   "gtVi": "Tài liệu Jenkins cấm dùng nội suy chuỗi Groovy với bí mật: nháy kép ghép giá trị thật vào thân lệnh trước khi gửi sang agent, còn truyền qua đối số lệnh thì lộ trong danh sách tiến trình. Dùng nháy đơn <code>sh './ci/deploy.sh'</code> để script tự đọc <code>$TOKEN</code> từ biến môi trường; đổi sang <code>usernamePassword</code> không chữa được lỗi nháy kép và đối số."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-1-cau-hoi-jenkins",
   "en": "Ten service repositories all reference <code>@Library('company-ci@main') _</code>. After a commit merges into <code>company-ci</code>'s <code>main</code> branch, all ten repos start failing with the same pipeline error. What is the right action plan in the first 15 minutes?",
   "vi": "Mười repo dịch vụ đều khai <code>@Library('company-ci@main') _</code>. Sau một commit vừa gộp vào nhánh <code>main</code> của <code>company-ci</code>, cả mười repo cùng đỏ với cùng một lỗi pipeline. Trong 15 phút đầu, thứ tự xử lý nào đúng nhất?",
   "pa": [
    [
     "Confirm the shared error, notify teams, revert the bad commit on <code>company-ci</code>, verify recovery, then fix and pin tags.",
     "Xác nhận cùng lỗi, báo các đội, revert commit lỗi trên <code>company-ci</code>, kiểm một repo xanh lại rồi sửa gốc và ghim tag."
    ],
    [
     "Patch all ten <code>Jenkinsfile</code>s one by one to inline the old helper while <code>company-ci</code> stays broken.",
     "Sửa tay lần lượt cả mười <code>Jenkinsfile</code> để chép đoạn mã cũ vào từng repo trong lúc giữ nguyên nhánh <code>main</code> của thư viện."
    ],
    [
     "Force-push <code>company-ci</code>'s <code>main</code> branch back one commit so the broken change vanishes from Git history.",
     "Chạy <code>git push --force</code> đẩy ngược nhánh <code>main</code> của <code>company-ci</code> về commit cũ để xoá dấu commit lỗi khỏi lịch sử."
    ],
    [
     "Move <code>company-ci</code> to a global trusted library so Jenkins skips the sandbox checks failing the ten repos.",
     "Chuyển <code>company-ci</code> sang global trusted library để Jenkins bỏ qua lớp kiểm tra đang làm cả mười repo đỏ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "All ten repos broke together because they track a moving branch ref (<code>@main</code>). A clean <code>git revert</code> restores service quickly without rewriting shared Git history, after which you verify recovery on one repo and plan a proper fix plus tag pinning (e.g., <code>@v1.2.0</code>) so future library changes roll out per team.",
   "gtVi": "Cả mười repo cùng đỏ vì cùng trỏ vào nhánh di động <code>@main</code>. Cách nhanh và an toàn nhất là xác nhận nguyên nhân, báo các đội, <code>git revert</code> (không viết đè lịch sử bằng force-push), kiểm một repo xanh lại rồi mới sửa gốc và chuyển sang ghim tag cố định để lần sau không kéo sập hàng loạt."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-2-cau-hoi-gitlab",
   "en": "A <code>.gitlab-ci.yml</code> defines <code>stages: [build, test, deploy]</code>. Job <code>compile</code> (in <code>build</code>) publishes <code>artifacts: { paths: [dist/] }</code>. Job <code>lint</code> (in <code>test</code>) has <code>needs: [compile]</code> and publishes no artifacts. Job <code>package</code> (in <code>deploy</code>) has <code>needs: [lint]</code>. When <code>package</code> runs, <code>dist/</code> is missing even though <code>compile</code> succeeded. Why?",
   "vi": "Một tệp <code>.gitlab-ci.yml</code> khai <code>stages: [build, test, deploy]</code>. Job <code>compile</code> (ở <code>build</code>) xuất <code>artifacts: { paths: [dist/] }</code>. Job <code>lint</code> (ở <code>test</code>) khai <code>needs: [compile]</code> và không xuất artifact. Job <code>package</code> (ở <code>deploy</code>) khai <code>needs: [lint]</code>. Khi <code>package</code> chạy, thư mục <code>dist/</code> không có dù <code>compile</code> đã xanh. Vì sao?",
   "pa": [
    [
     "Jobs with <code>needs</code> download artifacts only from directly listed jobs, not transitively; add <code>compile</code> to <code>package</code>'s <code>needs</code>.",
     "Job khai <code>needs</code> chỉ tải artifact từ job ghi trực tiếp trong <code>needs</code>, không đi bắc cầu; cần thêm <code>compile</code> vào <code>package</code>."
    ],
    [
     "GitLab deletes artifacts from <code>build</code> once <code>test</code> finishes, so <code>deploy</code> jobs cannot fetch them.",
     "GitLab tự xoá artifact của <code>build</code> ngay khi stage <code>test</code> xong nên các job ở <code>deploy</code> không tải lại được."
    ],
    [
     "Declaring <code>needs</code> disables artifact downloads unless <code>artifacts: true</code> is set under <code>default:</code>.",
     "Mọi job khai <code>needs</code> đều bị tắt tải artifact trừ khi khai thêm <code>artifacts: true</code> trong mục <code>default:</code>."
    ],
    [
     "Running <code>lint</code> without an <code>artifacts:</code> block overwrote the shared artifact archive with an empty folder.",
     "Vì <code>lint</code> chạy sau <code>compile</code> mà không có <code>artifacts:</code> nên đã ghi đè kho artifact chung thành thư mục rỗng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without <code>needs</code>, a job downloads artifacts from all earlier stages; once <code>needs</code> is set, GitLab downloads artifacts strictly from the directly named jobs (no transitive download). Because <code>package</code> only lists <code>[lint]</code>, it never downloads <code>compile</code>'s <code>dist/</code> artifact—adding <code>compile</code> to <code>package</code>'s <code>needs</code> fixes it.",
   "gtVi": "Khi không dùng <code>needs</code>, job tải artifact của các stage trước; nhưng hễ khai <code>needs</code> thì GitLab chỉ tải artifact từ đúng job liệt kê trực tiếp, không đi bắc cầu. Do <code>package</code> chỉ ghi <code>[lint]</code> nên không nhận <code>dist/</code> từ <code>compile</code>; thêm <code>compile</code> vào <code>needs</code> là khắc phục đúng nguyên nhân."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-2-cau-hoi-gitlab",
   "en": "In a GitLab CI interview, you are asked two quick questions: (1) why doesn't a self-hosted runner behind a corporate firewall need an open inbound port from the GitLab server, and (2) what does it mean when a job shows <code>failed</code> before its first <code>script:</code> command ever runs?",
   "vi": "Trong buổi phỏng vấn GitLab CI, bạn được hỏi liền hai câu: (1) vì sao runner tự host đặt sau tường lửa công ty không cần mở cổng đi vào từ máy chủ GitLab, và (2) một job báo <code>failed</code> trước khi tới dòng <code>script:</code> đầu tiên nghĩa là hỏng ở đâu?",
   "pa": [
    [
     "The runner polls GitLab outbound (pull model), and failing before <code>script:</code> means environment setup failed (e.g., image pull or clone).",
     "Runner gọi ra GitLab để xin việc (mô hình kéo), còn <code>failed</code> trước <code>script:</code> là lỗi dựng môi trường như kéo ảnh hay clone mã."
    ],
    [
     "GitLab connects to the runner over an SSH tunnel on port 22, and failing before <code>script:</code> always means no online runner matched <code>tags</code>.",
     "GitLab tự nối vào runner qua đường hầm SSH cổng 22, còn <code>failed</code> trước <code>script:</code> luôn có nghĩa là không có runner online nào khớp đủ <code>tags</code> của job."
    ],
    [
     "The runner opens a one-time outbound socket only during registration, and failing before <code>script:</code> means a manual job hit <code>allow_failure: false</code>.",
     "Runner chỉ mở kết nối đi ra một lần lúc đăng ký, còn <code>failed</code> trước <code>script:</code> nghĩa là job bấm tay bị chặn bởi <code>allow_failure: false</code>."
    ],
    [
     "GitLab pushes jobs to the runner's port 9252 metrics endpoint, and failing before <code>script:</code> means the runner is <code>paused</code> in settings.",
     "GitLab đẩy job sang cổng số đo 9252 của runner, còn <code>failed</code> trước <code>script:</code> nghĩa là runner đang bị đặt trạng thái <code>paused</code> trong Settings."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab Runner uses a pull model—polling GitLab over outbound HTTPS—so firewalls only need outbound access to GitLab. A job with no matching runner stays <code>pending</code> with no log; once a runner picks it up and fails before <code>script:</code>, the failure happened during executor setup (pulling the container image, cloning code, or restoring cache/artifacts).",
   "gtVi": "GitLab Runner chạy theo mô hình kéo (tự gọi HTTPS ra GitLab xin việc) nên không cần mở cổng vào trên máy runner. Nếu không có runner khớp tag hay runner bị paused thì job đứng ở trạng thái <code>pending</code> chưa có log; còn đã <code>failed</code> trước <code>script:</code> là lỗi dựng môi trường như kéo ảnh hay lấy mã."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-3-cau-chuyen",
   "en": "You put both <code>.github/workflows/release.yml</code> and <code>.gitlab-ci.yml</code> into one portfolio repository—both configured to trigger on pushes to <code>main</code> and automatically deploy to the same staging VPS (using GitHub <code>concurrency</code> and GitLab <code>resource_group</code> respectively). You push <code>main</code> to both GitHub and GitLab remotes and plan to give both platforms that VPS SSH key. You have NOT created the <code>production</code> environment in GitHub Settings yet, though <code>release.yml</code> specifies <code>environment: production</code>. What are TWO real risks? (Choose TWO)",
   "vi": "Bạn gộp cả <code>.github/workflows/release.yml</code> và <code>.gitlab-ci.yml</code> vào một repo hồ sơ—cả hai đều kích hoạt khi push vào <code>main</code> và có job tự deploy lên cùng một VPS tập (lần lượt dùng <code>concurrency</code> của GitHub và <code>resource_group</code> của GitLab). Bạn đẩy <code>main</code> lên cả hai remote GitHub và GitLab rồi định đưa cùng khoá SSH của VPS đó vào cả hai nền. Bạn CHƯA tạo environment <code>production</code> trong GitHub Settings dù <code>release.yml</code> có dòng <code>environment: production</code>. Chọn HAI rủi ro có thật.",
   "pa": [
    [
     "Both platforms trigger on the push and can race to deploy to the same VPS, because GitHub <code>concurrency</code> and GitLab <code>resource_group</code> do not coordinate with each other.",
     "Cả hai nền cùng chạy khi push và có thể đua nhau deploy lên cùng một VPS vì <code>concurrency</code> của GitHub và <code>resource_group</code> của GitLab không nhìn thấy nhau."
    ],
    [
     "GitHub can auto-create the referenced <code>production</code> environment with no required reviewers, allowing the deploy job to run unapproved once secrets are added.",
     "GitHub có thể tự tạo environment <code>production</code> mà không có người duyệt nào, khiến job deploy chạy thẳng không cần duyệt ngay khi bạn thêm bí mật."
    ],
    [
     "Pushing to two remotes merges GitHub Actions logs into GitLab CI job traces, exposing runner IP addresses across platforms.",
     "Đẩy cùng commit lên hai remote sẽ gộp log GitHub Actions vào log job GitLab CI làm lộ địa chỉ IP runner giữa hai nền."
    ],
    [
     "Having both <code>.github/workflows/release.yml</code> and <code>.gitlab-ci.yml</code> in the same repository causes GitHub Actions to reject <code>release.yml</code> as a schema conflict.",
     "Đặt cùng lúc <code>.github/workflows/release.yml</code> và <code>.gitlab-ci.yml</code> trong cùng repo làm GitHub Actions từ chối chạy <code>release.yml</code> do xung đột cấu trúc."
    ],
    [
     "GitHub automatically disables <code>environment:</code> jobs on all public repositories unless a self-hosted runner is registered.",
     "GitHub tự động tắt mọi job khai <code>environment:</code> trên kho công khai trừ khi bạn đã đăng ký thêm một self-hosted runner."
    ]
   ],
   "so_dung": 2,
   "gtEn": "When two CI platforms watch the same repository and hold deploy keys to the same server, each platform's lock only serializes its own jobs—so simultaneous deploys can race. Also, referencing a nonexistent environment in GitHub Actions auto-creates it without reviewer rules; always create the environment, verify it pauses for approval, and give deploy keys to only one platform at a time.",
   "gtVi": "Hai nền CI cùng giữ khoá deploy tới một máy chủ sẽ tạo cuộc đua vì khoá xếp hàng của nền này không chặn được nền kia. Ngoài ra, nhắc tới tên environment chưa tạo trong workflow GitHub sẽ làm GitHub tự tạo nó mà không có người duyệt; phải tạo trước, thử thấy dừng chờ rồi mới bỏ khoá và chỉ giao khoá cho một nền."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-3-cau-chuyen",
   "en": "Before making a portfolio repository public, you run <code>gitleaks git .</code> and it exits with code 0 (<code>no leaks found</code>). Why is passing <code>gitleaks git .</code> alone NOT sufficient before flipping the repo to public?",
   "vi": "Trước khi đổi một repo hồ sơ từ riêng tư sang công khai, bạn chạy <code>gitleaks git .</code> và nhận mã thoát 0 (<code>no leaks found</code>). Vì sao chỉ riêng việc qua được <code>gitleaks git .</code> vẫn CHƯA đủ để bấm công khai repo?",
   "pa": [
    [
     "It misses internal IPs, emails, and hostnames, and public repos also expose CI logs and risk untrusted fork PRs on self-hosted runners.",
     "Nó không bắt IP, email hay tên miền nội bộ, còn repo công khai lại lộ log CI và dễ bị PR từ fork lạ chạy trên runner tự host."
    ],
    [
     "<code>gitleaks git .</code> only inspects files currently in the working tree, so you must run <code>gitleaks dir .</code> to check deleted secrets in old commits.",
     "<code>gitleaks git .</code> chỉ quét các tệp đang có trong thư mục làm việc nên bạn phải chạy <code>gitleaks dir .</code> mới kiểm được bí mật đã xoá ở commit cũ."
    ],
    [
     "<code>gitleaks</code> skips <code>.yml</code> workflow files and <code>Jenkinsfile</code> by default unless you pass an extra flag to scan CI configs.",
     "<code>gitleaks</code> mặc định bỏ qua tệp <code>.yml</code> và <code>Jenkinsfile</code> trừ khi bạn truyền thêm cờ cho phép quét các tệp cấu hình CI."
    ],
    [
     "Switching a repo to public copies all stored GitHub Secrets and GitLab CI Variables into the public README status badge endpoint.",
     "Đổi repo sang công khai sẽ tự động sao chép toàn bộ GitHub Secrets và biến CI/CD GitLab sang trang huy hiệu trạng thái công khai."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>gitleaks git .</code> scans Git history for known secret patterns, not for server IPs, personal emails, company names, or screenshots containing private URLs. Before going public, you must also audit infrastructure details, check CI log visibility settings, and pause or detach self-hosted runners so strangers' fork PRs cannot execute code on your machine.",
   "gtVi": "<code>gitleaks git .</code> quét lịch sử Git theo mẫu bí mật chứ không coi IP máy chủ, email cá nhân, tên khách hàng hay ảnh chụp màn hình là bí mật. Ngoài ra, công khai repo còn ảnh hưởng quyền đọc log CI và rủi ro người lạ mở PR từ fork chạy mã lên runner tự host; còn <code>gitleaks dir</code> mới là lệnh chỉ nhìn thư mục hiện tại."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-1-jenkins",
   "en": "In <code>Jenkinsfile.deploy</code>, you want to archive a deploy receipt containing the approver's username:<pre><code>stage('duyet') {\n  input {\n    message 'Deploy production?'\n    submitter 'ops-lead'\n    submitterParameter 'NGUOI_DUYET'\n  }\n  steps { echo \"Approved by ${NGUOI_DUYET}\" }\n}\nstage('deploy') {\n  agent { label 'deploy' }\n  steps { sh './ci/deploy.sh \"$SHA\"' }\n  post {\n    always { sh 'echo \"sha=$SHA duyet=$NGUOI_DUYET\" &gt; phieu-deploy.txt' }\n  }\n}</code></pre>After <code>ops-lead</code> approves, <code>phieu-deploy.txt</code> writes <code>duyet=</code> (empty). Why?",
   "vi": "Trong <code>Jenkinsfile.deploy</code>, bạn muốn lưu phiếu deploy có tên người duyệt:<pre><code>stage('duyet') {\n  input {\n    message 'Deploy production?'\n    submitter 'ops-lead'\n    submitterParameter 'NGUOI_DUYET'\n  }\n  steps { echo \"Approved by ${NGUOI_DUYET}\" }\n}\nstage('deploy') {\n  agent { label 'deploy' }\n  steps { sh './ci/deploy.sh \"$SHA\"' }\n  post {\n    always { sh 'echo \"sha=$SHA duyet=$NGUOI_DUYET\" &gt; phieu-deploy.txt' }\n  }\n}</code></pre>Sau khi <code>ops-lead</code> bấm duyệt, tệp <code>phieu-deploy.txt</code> ghi <code>duyet=</code> (rỗng). Vì sao?",
   "pa": [
    [
     "<code>submitterParameter</code> only lasts inside <code>duyet</code>; copy it to <code>env.DUYET_BOI</code> in <code>duyet</code>'s <code>steps</code> for later stages.",
     "<code>submitterParameter</code> chỉ còn hiệu lực trong stage <code>duyet</code>; phải chép sang <code>env.DUYET_BOI</code> trong <code>steps</code> để stage sau đọc."
    ],
    [
     "Single quotes in <code>sh 'echo ...'</code> stop the shell from expanding <code>$NGUOI_DUYET</code>; double quotes let the shell expand it.",
     "Dấu nháy đơn trong <code>sh 'echo ...'</code> chặn shell mở biến <code>$NGUOI_DUYET</code>; đổi sang nháy kép thì shell sẽ tự thay."
    ],
    [
     "<code>post { always }</code> inside a stage runs on the controller instead of <code>agent { label 'deploy' }</code> and clears env vars.",
     "Khối <code>post { always }</code> trong stage chạy trên controller thay vì <code>agent { label 'deploy' }</code> nên xoá sạch biến môi trường."
    ],
    [
     "<code>submitterParameter</code> is populated only when an admin overrides approval, never when a listed <code>submitter</code> clicks approve.",
     "<code>submitterParameter</code> chỉ nhận giá trị khi admin bấm vượt quyền, không ghi tên khi người thuộc <code>submitter</code> bấm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Per Jenkins Declarative Pipeline syntax, parameters produced by a stage's <code>input</code> directive (including <code>submitterParameter</code>) exist only for the remainder of that stage. Copying <code>env.DUYET_BOI = env.NGUOI_DUYET</code> inside <code>duyet</code>'s <code>steps</code> persists it across later stages; single quotes in <code>sh</code> are completely fine for normal shell expansion of exported <code>env.*</code> variables.",
   "gtVi": "Theo tài liệu Declarative Pipeline của Jenkins, tham số do khối <code>input</code> sinh ra (gồm cả <code>submitterParameter</code>) chỉ tồn tại trong phạm vi phần còn lại của đúng stage đó. Phải chép sang biến <code>env</code> trong <code>steps</code> của <code>duyet</code> thì stage <code>deploy</code> mới đọc được; dấu nháy đơn trong <code>sh</code> vẫn cho shell mở rộng biến môi trường bình thường (bằng chứng là <code>$SHA</code> vẫn in ra được)."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-1-jenkins",
   "en": "A Jenkins shared library helper logs into GHCR using single-quoted <code>sh '''printf %s \"$GHCR_TOKEN\" | docker login ghcr.io -u \"$GHCR_USER\" --password-stdin'''</code> (without <code>set +x</code>), runs <code>body()</code> INSIDE <code>withCredentials</code>, and has no <code>finally</code> cleanup for <code>$DOCKER_CONFIG</code>. Ignoring log masking, where does the token still leak if <code>body()</code> fails?",
   "vi": "Một bước trong Jenkins shared library đăng nhập GHCR bằng nháy đơn <code>sh '''printf %s \"$GHCR_TOKEN\" | docker login ghcr.io -u \"$GHCR_USER\" --password-stdin'''</code> (không có <code>set +x</code>), gọi <code>body()</code> BÊN TRONG <code>withCredentials</code> và không có khối <code>finally</code> dọn <code>$DOCKER_CONFIG</code>. Chưa tính bộ che log, khi <code>body()</code> hỏng thì token còn rò ở những đâu?",
   "pa": [
    [
     "In the <code>-xe</code> trace log, in <code>body()</code>'s environment variables, and on disk in <code>$DOCKER_CONFIG/config.json</code>.",
     "Trong log chạy lệnh <code>-xe</code>, trong biến môi trường của <code>body()</code> và trong <code>$DOCKER_CONFIG/config.json</code> trên đĩa."
    ],
    [
     "Nowhere, because combining single quotes with <code>--password-stdin</code> prevents log tracing, env inheritance, and files on disk.",
     "Không rò ở đâu cả vì kết hợp nháy đơn với <code>--password-stdin</code> đã chặn cả in vết lệnh, kế thừa biến môi trường lẫn lưu tệp trên đĩa."
    ],
    [
     "Only in <code>docker login</code>'s process arguments (<code>argv</code>), because <code>--password-stdin</code> rewrites stdin into a <code>-p</code> flag.",
     "Chỉ rò ở đối số dòng lệnh (<code>argv</code>) của <code>docker login</code> vì cờ <code>--password-stdin</code> tự chuyển đầu vào chuẩn thành tham số <code>-p</code>."
    ],
    [
     "Only in <code>$DOCKER_CONFIG/config.json</code>, because single-quoted <code>sh</code> disables <code>-x</code> tracing and isolates <code>body()</code>.",
     "Chỉ sót trong tệp <code>$DOCKER_CONFIG/config.json</code> vì <code>sh</code> nháy đơn tự tắt cờ <code>-x</code> và tự tách biến bí mật khỏi khối <code>body()</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jenkins runs <code>sh</code> with <code>-xe</code> by default, so without <code>set +x</code> the expanded <code>printf</code> command is printed to the log. Keeping <code>body()</code> inside <code>withCredentials</code> also exposes <code>GHCR_TOKEN</code> to every build command's environment, and omitting <code>finally</code> leaves base64-encoded credentials in <code>config.json</code> on disk when a build fails.",
   "gtVi": "Bước <code>sh</code> của Jenkins mặc định chạy với <code>-xe</code> nên thiếu <code>set +x</code> thì lệnh <code>printf</code> sau khi thay biến vẫn in ra log. Để <code>body()</code> trong <code>withCredentials</code> làm mọi lệnh build đều thấy biến <code>GHCR_TOKEN</code>, còn thiếu <code>finally</code> làm tệp <code>config.json</code> (mã hoá base64) nằm lại trên agent khi build hỏng."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-2-gitlab",
   "en": "In your GitLab CI capstone setup, <code>SSH_PRIVATE_KEY</code> is configured per environment scope: <code>review/*</code> (not Protected), <code>staging</code> (Protected), and <code>production</code> (Protected). On the server, <code>authorized_keys</code> binds each public key to <code>command=\"/opt/labflow/nhan-lenh.sh &lt;role&gt;\",restrict</code>. A contributor opens an MR, edits <code>.gitlab-ci.yml</code> to grab the <code>review/*</code> key, and runs <code>ssh ... \"deploy production &lt;sha&gt;\"</code>. What actually stops them from touching production?",
   "vi": "Trong dự án GitLab CI cuối khoá, biến <code>SSH_PRIVATE_KEY</code> khai theo ba scope: <code>review/*</code> (không Protected), <code>staging</code> (Protected) và <code>production</code> (Protected). Trên máy chủ, <code>authorized_keys</code> gắn từng khoá công khai với <code>command=\"/opt/labflow/nhan-lenh.sh &lt;vai&gt;\",restrict</code>. Một người mở MR sửa <code>.gitlab-ci.yml</code> lấy khoá <code>review/*</code> rồi gọi <code>ssh ... \"deploy production &lt;sha&gt;\"</code>. Lớp nào chặn được họ đụng tới production?",
   "pa": [
    [
     "The forced command runs <code>nhan-lenh.sh review</code>, which rejects any target not matching <code>review-*</code> before Docker runs.",
     "Lệnh bị ép gọi <code>nhan-lenh.sh review</code> nên script từ chối mọi đích không khớp <code>review-*</code> trước khi chạm Docker."
    ],
    [
     "GitLab's <code>review/*</code> environment scope inspects the <code>ssh</code> command string inside <code>script:</code> and aborts if it sees <code>production</code>.",
     "Phạm vi môi trường <code>review/*</code> của GitLab tự soi chuỗi lệnh <code>ssh</code> trong <code>script:</code> và ngắt job nếu thấy chữ <code>production</code>."
    ],
    [
     "<code>resource_group: production</code> declared on <code>deploy-production</code> blocks any MR job from opening an SSH connection to the server.",
     "Khoá <code>resource_group: production</code> khai trên job <code>deploy-production</code> chặn mọi job của MR mở kết nối SSH tới máy chủ triển khai."
    ],
    [
     "GitLab automatically converts the <code>review/*</code> SSH key into read-only mode whenever a merge request modifies <code>.gitlab-ci.yml</code>.",
     "GitLab tự chuyển khoá SSH của phạm vi <code>review/*</code> sang chế độ chỉ đọc mỗi khi một merge request có sửa tệp <code>.gitlab-ci.yml</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Environment scope and Protected variables only control which key GitLab injects into a job; once the MR job holds the non-protected <code>review/*</code> key, GitLab cannot police what SSH command it sends. Defense in depth relies on the server's <code>authorized_keys</code> forced command pinning that key to the <code>review</code> role so <code>nhan-lenh.sh</code> rejects <code>production</code>.",
   "gtVi": "Environment scope và cờ Protected chỉ quyết định GitLab cấp khoá nào cho job; khi job MR đã cầm khoá <code>review/*</code> thì GitLab không chặn được nội dung lệnh <code>ssh</code> mà script gửi đi. Chính lớp <code>command=</code> trong <code>authorized_keys</code> ép khoá đó vào vai <code>review</code> nên <code>nhan-lenh.sh</code> từ chối ngay lệnh đụng <code>production</code>."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-2-gitlab",
   "en": "In the GitLab CI capstone pipeline, <code>ci/smoke.sh</code> first polls <code>/health</code> until the JSON response contains <code>\"version\":\"&lt;new_sha&gt;\"</code> and only then checks <code>/api/phong</code> and <code>/api/trung</code>. Why is verifying the commit SHA in <code>/health</code> essential beyond checking HTTP 200?",
   "vi": "Trong pipeline GitLab CI cuối khoá, <code>ci/smoke.sh</code> chờ <code>/health</code> trả JSON chứa đúng <code>\"version\":\"&lt;new_sha&gt;\"</code> rồi mới gọi tiếp <code>/api/phong</code> và <code>/api/trung</code>. Vì sao bước so đúng mã commit SHA ở <code>/health</code> lại quan trọng hơn việc chỉ kiểm mã HTTP 200?",
   "pa": [
    [
     "An old or wrong container still returns HTTP 200 on <code>/health</code>, so checking the SHA catches stale deploys.",
     "Container cũ hoặc bản nhầm vẫn trả HTTP 200 ở <code>/health</code>, nên so đúng SHA mới bắt được lỗi chưa lên bản mới."
    ],
    [
     "GitLab CI requires a <code>version</code> field on <code>/health</code> before parsing <code>deploy.env</code> for review URLs.",
     "GitLab CI đòi <code>/health</code> phải trả trường <code>version</code> rồi mới đọc tệp <code>deploy.env</code> lấy đường dẫn review app."
    ],
    [
     "Without baking <code>APP_VERSION</code> into <code>/health</code>, Docker refuses to remove the old container on <code>docker rm -f</code>.",
     "Nếu không nướng <code>APP_VERSION</code> vào <code>/health</code> thì Docker sẽ từ chối gỡ container cũ khi chạy <code>docker rm -f</code>."
    ],
    [
     "Checking the SHA inside <code>smoke.sh</code> automatically stops schema migrations from breaking rollback.",
     "Kiểm tra SHA trong <code>smoke.sh</code> tự động chặn lệnh đổi cấu trúc CSDL làm hỏng tương thích ngược khi quay lui."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A healthy previous release responds HTTP 200 on all core routes, so a status-only smoke test can report green even when the new version never took over traffic. Baking <code>APP_VERSION</code> into the image and asserting the expected SHA in <code>/health</code> proves the intended revision is actually serving requests.",
   "gtVi": "Bản cũ đang chạy khoẻ cũng trả mã 200 ở mọi route nên smoke test chỉ kiểm mã 200 sẽ xanh giả dù bản mới chưa lên hoặc bị dựng nhầm ảnh. Nướng <code>APP_VERSION</code> vào ảnh và đòi <code>/health</code> trả đúng SHA vừa deploy chứng minh đúng phiên bản mới đang phục vụ; nó không liên quan tới dotenv hay <code>docker rm -f</code>."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-3-nghiem-thu",
   "en": "During an acceptance drill on a host without <code>flock</code>, <code>nhan-lenh.sh</code> uses a <code>mkdir</code> lock directory cleaned up via <code>trap 'rmdir ...' EXIT</code>. You send <code>SIGKILL</code> (<code>kill -9</code>) while the script is pulling the new image. The old container stays up, yet the next deploy fails with exit 75 (<code>another deploy is in progress</code>). Why did this happen, and why should deploy jobs keep <code>retry: 0</code>?",
   "vi": "Trong buổi diễn tập nghiệm thu trên máy không có <code>flock</code>, <code>nhan-lenh.sh</code> dùng thư mục khoá bằng <code>mkdir</code> và dọn bằng <code>trap 'rmdir ...' EXIT</code>. Bạn gửi <code>SIGKILL</code> (<code>kill -9</code>) lúc script đang kéo ảnh mới. Container cũ vẫn sống, nhưng lượt deploy kế tiếp bị từ chối với mã thoát 75 (<code>đang có lần deploy khác</code>). Vì sao, và vì sao job deploy vẫn nên giữ <code>retry: 0</code>?",
   "pa": [
    [
     "<code>SIGKILL</code> skips <code>trap ... EXIT</code>, leaving an orphan lock; deploy stays <code>retry: 0</code> so an operator inspects half-switched state first.",
     "<code>SIGKILL</code> bỏ qua <code>trap ... EXIT</code> để lại khoá mồ côi; deploy giữ <code>retry: 0</code> vì cần người kiểm trạng thái lửng trước."
    ],
    [
     "<code>trap ... EXIT</code> runs only on exit 0; enabling <code>retry: 2</code> on <code>runner_system_failure</code> clears stale <code>mkdir</code> locks.",
     "<code>trap ... EXIT</code> chỉ chạy khi thoát mã 0; bật <code>retry: 2</code> cho <code>runner_system_failure</code> sẽ tự dọn khoá <code>mkdir</code> cũ."
    ],
    [
     "<code>SIGKILL</code> lets <code>docker pull</code> finish in the background while locked; auto-retry is off only to save compute minutes.",
     "<code>SIGKILL</code> vẫn để <code>docker pull</code> chạy nền tới hết và giữ khoá; tắt retry trên job deploy chỉ nhằm tiết kiệm phút chạy."
    ],
    [
     "<code>mkdir</code> locks are held by the kernel for 10 minutes like <code>flock</code>; waiting out the timer is safer than checking a PID.",
     "Khoá <code>mkdir</code> do nhân hệ điều hành giữ thêm 10 phút giống <code>flock</code>; chờ hết giờ an toàn hơn việc kiểm tệp PID."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike <code>SIGTERM</code> (which allows <code>trap ... EXIT</code> to run) or kernel-managed <code>flock</code> (released automatically on process death), <code>SIGKILL</code> leaves a plain <code>mkdir</code> lock behind unless the script records a PID and reclaims dead locks. Auto-retrying deploy jobs is dangerous because a runner crash after removing the old container can leave the server mid-transition; an operator should check <code>/health</code> first.",
   "gtVi": "Khác với <code>SIGTERM</code> (kịp chạy <code>trap EXIT</code>) hay <code>flock</code> (nhân hệ điều hành tự nhả khi tiến trình chết), <code>SIGKILL</code> không cho chạy <code>trap</code> nên để lại thư mục khoá mồ côi nếu script không ghi PID để nhặt lại. Job deploy phải giữ <code>retry: 0</code> vì runner chết giữa chừng có thể đã gỡ bản cũ; người trực cần xem trạng thái máy chủ trước khi quyết chạy lại."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-3-nghiem-thu",
   "en": "A main-branch pipeline has these jobs and durations (ignoring image pull and queue wait): <code>test[1]</code> 2s and <code>test[2]</code> 2s (<code>needs: []</code>), <code>lint</code> 90s (<code>needs: []</code>), <code>build-image</code> 120s (<code>needs: [test]</code>), and <code>deploy-staging</code> 30s (<code>needs: [build-image, lint]</code>). What is the total pipeline time with 3 runners versus 1 runner, and what happens to the 3-runner total if you cut <code>lint</code> from 90s to 10s?",
   "vi": "Một pipeline nhánh chính có các job và thời lượng (bỏ qua kéo ảnh và chờ hàng đợi): <code>test[1]</code> 2 giây và <code>test[2]</code> 2 giây (<code>needs: []</code>), <code>lint</code> 90 giây (<code>needs: []</code>), <code>build-image</code> 120 giây (<code>needs: [test]</code>), và <code>deploy-staging</code> 30 giây (<code>needs: [build-image, lint]</code>). Tổng thời gian với 3 runner so với 1 runner là bao nhiêu, và nếu rút <code>lint</code> từ 90 giây xuống 10 giây thì tổng ở 3 runner đổi thế nào?",
   "pa": [
    [
     "152s with 3 runners vs 244s with 1 runner; cutting <code>lint</code> to 10s keeps 152s because <code>lint</code> is off the critical path.",
     "3 runner mất 152 giây, 1 runner mất 244 giây; rút <code>lint</code> xuống 10 giây vẫn là 152 giây vì nó ngoài đường tới hạn."
    ],
    [
     "240s with 3 runners vs 244s with 1 runner; cutting <code>lint</code> to 10s drops 3 runners to 160s because <code>build-image</code> waits for <code>lint</code>.",
     "3 runner mất 240 giây còn 1 runner mất 244 giây; rút <code>lint</code> xuống 10 giây giúp 3 runner giảm xuống 160 giây vì <code>build-image</code> phải chờ <code>lint</code>."
    ],
    [
     "152s with both 3 runners and 1 runner; <code>needs</code> always keeps runtime at the critical path regardless of runner count.",
     "Cả 3 runner lẫn 1 runner đều mất 152 giây vì <code>needs</code> luôn giữ tổng thời gian bằng đúng đường tới hạn bất kể số lượng runner."
    ],
    [
     "122s with 3 runners vs 244s with 1 runner; cutting <code>lint</code> to 10s drops 3 runners to 112s because <code>deploy-staging</code> starts early.",
     "3 runner mất 122 giây còn 1 runner mất 244 giây; rút <code>lint</code> xuống 10 giây làm tổng ở 3 runner giảm còn 112 giây vì <code>deploy-staging</code> chạy sớm hơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With 1 runner, all five jobs run sequentially: 2 + 2 + 90 + 120 + 30 = 244s (<code>needs</code> unlocks parallelism but cannot invent extra runners). With 3 runners, <code>test[1]</code>, <code>test[2]</code>, and <code>lint</code> start at t=0; <code>build-image</code> runs from t=2s to t=122s (after <code>lint</code> already finished at t=90s), and <code>deploy-staging</code> finishes at 152s—so optimizing <code>lint</code> off the critical path saves 0s.",
   "gtVi": "Với 1 runner, năm job chạy nối tiếp mất 2 + 2 + 90 + 120 + 30 = 244 giây (<code>needs</code> chỉ mở khả năng song song chứ không tự tạo thêm runner). Với 3 runner, <code>build-image</code> chạy ngay sau <code>test</code> (từ giây 2 tới giây 122), còn <code>lint</code> xong từ giây 90 nên không nằm trên đường tới hạn <code>test -> build-image -> deploy-staging</code> (152 giây); rút <code>lint</code> không giảm được tổng thời gian."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>You are on call investigating a noisy CI week. Standard input provides a pipe-delimited export of CI job runs (including retried runs), one per line:</p><pre><code>job_id|sha|job_name|status|failure_reason|log_tail</code></pre><p>Ignore blank lines and lines whose first non-whitespace character is <code>#</code>. Trim leading and trailing spaces/tabs around every field. Rows may arrive out of <code>job_id</code> order. Every remaining line is well-formed with all 6 fields: <code>job_id</code> is a unique positive integer, and no field (including <code>log_tail</code>) contains <code>|</code>.</p><p>Implement two Bash functions (POSIX <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code> only; must run on Bash 3.2 and Bash 5):</p><ol><li><code>classify_failures</code>: inspect only rows with <code>status == \"failed\"</code> and assign each row to one bucket in strict priority order:<ul><li><code>INFRA</code>: <code>failure_reason</code> is one of <code>runner_system_failure</code>, <code>api_failure</code>, <code>scheduler_failure</code>, <code>stuck_pending_no_matching_runners</code>; OR <code>failure_reason == \"script_failure\"</code> and case-insensitive <code>log_tail</code> contains any of: <code>no space left on device</code>, <code>enospc</code>, <code>etimedout</code>, <code>econnreset</code>, <code>toomanyrequests</code>, <code>connection refused</code>.</li><li><code>CHECK</code>: <code>failure_reason != \"script_failure\"</code> (e.g. <code>stuck_or_timeout_failure</code>); OR <code>failure_reason == \"script_failure\"</code> and case-insensitive <code>log_tail</code> contains any of: <code>exit code 137</code>, <code>timeout</code>, <code>eaddrinuse</code>.</li><li><code>CODE</code>: all remaining <code>script_failure</code> rows.</li></ul>Print one line per failed job sorted by numeric <code>job_id</code> ascending: <code>FAIL &lt;job_id&gt; &lt;sha&gt; &lt;job_name&gt; &lt;BUCKET&gt;</code>, followed by <code>SUMMARY total=&lt;N&gt; infra=&lt;I&gt; check=&lt;K&gt; code=&lt;C&gt;</code>. If there are 0 failed rows, print only the <code>SUMMARY</code> line with zeros.</li><li><code>find_flaky_jobs</code>: inspect only rows whose <code>status</code> is <code>success</code> or <code>failed</code> (ignore <code>canceled</code> and any other status). Group runs by <code>(job_name, sha)</code>. For each <code>job_name</code>, compute: <code>commits</code> (distinct <code>sha</code> count), <code>first_red</code> (commits whose run with the smallest numeric <code>job_id</code> is <code>failed</code>), <code>last_red</code> (commits whose run with the largest numeric <code>job_id</code> is <code>failed</code>), and <code>flipped</code> (commits that have both at least one <code>failed</code> and at least one <code>success</code> run). Print one line per <code>job_name</code> sorted with <code>LC_ALL=C sort</code>: <code>FLAKY &lt;job_name&gt; commits=&lt;C&gt; first_red=&lt;F&gt; last_red=&lt;L&gt; flipped=&lt;X&gt;</code>. If there are no valid rows, print <code>FLAKY NONE</code>.</li></ol>",
   "vi": "<p>Bạn đang trực vận hành và kiểm tra vì sao CI đỏ nhiều trong tuần qua. Đầu vào chuẩn (stdin) là bảng xuất các lượt chạy job CI (gồm cả lượt chạy lại), mỗi dòng có dạng phân tách bởi dấu <code>|</code>:</p><pre><code>job_id|sha|job_name|status|failure_reason|log_tail</code></pre><p>Bỏ qua dòng trống và dòng chú thích bắt đầu bằng <code>#</code> (sau khoảng trắng nếu có). Cắt khoảng trắng/tab ở hai đầu mỗi trường. Các dòng có thể không theo thứ tự tăng dần của <code>job_id</code>. Mọi dòng còn lại đều hợp lệ đủ 6 trường: <code>job_id</code> là số nguyên dương duy nhất, và không trường nào (kể cả <code>log_tail</code>) chứa ký tự <code>|</code>.</p><p>Viết hai hàm Bash (chỉ dùng Bash 3.2/5 cùng các công cụ chuẩn POSIX <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>):</p><ol><li><code>classify_failures</code>: chỉ xét các dòng có <code>status == \"failed\"</code> và xếp vào một ngăn theo đúng thứ tự ưu tiên:<ul><li><code>INFRA</code>: <code>failure_reason</code> thuộc tập <code>runner_system_failure</code>, <code>api_failure</code>, <code>scheduler_failure</code>, <code>stuck_pending_no_matching_runners</code>; HOẶC <code>failure_reason == \"script_failure\"</code> và <code>log_tail</code> (không phân biệt hoa thường) chứa một trong các chuỗi: <code>no space left on device</code>, <code>enospc</code>, <code>etimedout</code>, <code>econnreset</code>, <code>toomanyrequests</code>, <code>connection refused</code>.</li><li><code>CHECK</code>: <code>failure_reason != \"script_failure\"</code> (ví dụ <code>stuck_or_timeout_failure</code>); HOẶC <code>failure_reason == \"script_failure\"</code> và <code>log_tail</code> (không phân biệt hoa thường) chứa một trong các chuỗi: <code>exit code 137</code>, <code>timeout</code>, <code>eaddrinuse</code>.</li><li><code>CODE</code>: các dòng <code>script_failure</code> còn lại.</li></ul>In mỗi job hỏng một dòng, sắp xếp tăng dần theo giá trị số của <code>job_id</code>: <code>FAIL &lt;job_id&gt; &lt;sha&gt; &lt;job_name&gt; &lt;BUCKET&gt;</code>, sau đó in dòng tổng kết <code>SUMMARY total=&lt;N&gt; infra=&lt;I&gt; check=&lt;K&gt; code=&lt;C&gt;</code>. Nếu không có dòng hỏng nào thì chỉ in dòng <code>SUMMARY</code> toàn số 0.</li><li><code>find_flaky_jobs</code>: chỉ xét các dòng có <code>status</code> là <code>success</code> hoặc <code>failed</code> (bỏ qua <code>canceled</code> và các trạng thái khác). Gom nhóm theo cặp <code>(job_name, sha)</code>. Với mỗi <code>job_name</code>, tính: <code>commits</code> (số <code>sha</code> khác nhau), <code>first_red</code> (số commit mà lượt có <code>job_id</code> số nhỏ nhất là <code>failed</code>), <code>last_red</code> (số commit mà lượt có <code>job_id</code> số lớn nhất là <code>failed</code>) và <code>flipped</code> (số commit có đồng thời ít nhất một lượt <code>failed</code> và một lượt <code>success</code>). In mỗi <code>job_name</code> một dòng, sắp xếp bằng <code>LC_ALL=C sort</code>: <code>FLAKY &lt;job_name&gt; commits=&lt;C&gt; first_red=&lt;F&gt; last_red=&lt;L&gt; flipped=&lt;X&gt;</code>. Nếu không có dòng hợp lệ nào thì in <code>FLAKY NONE</code>.</li></ol>",
   "cho": "# Sample CI job exports: job_id|sha|job_name|status|failure_reason|log_tail\nread -r -d '' CASE_WEEK <<'EOF' || true\n# Weekly export (out of job_id order to verify numeric sorting)\n105 | c01 | test        | success | -                        | ok\n98  | c01 | test        | failed  | script_failure           | Error: Timeout waiting for sensor\n102 | c01 | lint        | failed  | script_failure           | error no-unused-vars src/app.mjs\n109 | c02 | build-img   | failed  | runner_system_failure    | dial tcp failed\n112 | c02 | build-img   | success | -                        | pushed\n115 | c03 | build-img   | failed  | script_failure           | Write /app: No Space Left On Device\n118 | c03 | build-img   | success | -                        | pushed\n120 | c04 | test        | failed  | script_failure           | Command terminated with exit code 137\n121 | c04 | test        | canceled| -                        | canceled by user\n125 | c05 | test        | failed  | script_failure           | AssertionError: expected 409 got 201\n130 | c06 | deploy      | failed  | stuck_or_timeout_failure | log stopped\n1005| c07 | test        | failed  | script_failure           | Error: listen EADDRINUSE :::3000\n1008| c07 | test        | success | -                        | ok\n1010| c08 | lint        | success | -                        | clean\nEOF\n\nread -r -d '' CASE_CLEAN <<'EOF' || true\n# Only green and canceled runs\n201|a1|lint|success|-|ok\n202|a1|test|canceled|-|stopped\nEOF\n\nread -r -d '' CASE_EMPTY <<'EOF' || true\n# Comments and blank lines only\n\n   # nothing here\nEOF",
   "viet": "classify_failures() {\n  # write your solution here\n  :\n}\n\nfind_flaky_jobs() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== WEEK ===\"\nprintf '%s\\n' \"$CASE_WEEK\" | classify_failures\nprintf '%s\\n' \"$CASE_WEEK\" | find_flaky_jobs\necho \"=== CLEAN ===\"\nprintf '%s\\n' \"$CASE_CLEAN\" | classify_failures\nprintf '%s\\n' \"$CASE_CLEAN\" | find_flaky_jobs\necho \"=== EMPTY ===\"\nprintf '%s\\n' \"$CASE_EMPTY\" | classify_failures\nprintf '%s\\n' \"$CASE_EMPTY\" | find_flaky_jobs",
   "giai": "classify_failures() {\n  LC_ALL=C awk -F'|' '\n    function trim(s) {\n      gsub(/^[ \\t\\r\\n]+|[ \\t\\r\\n]+$/, \"\", s)\n      return s\n    }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    {\n      id = trim($1) + 0\n      sha = trim($2)\n      name = trim($3)\n      st = trim($4)\n      reason = trim($5)\n      logt = trim($6)\n      if (st != \"failed\") next\n      low = tolower(logt)\n      if (reason == \"runner_system_failure\" || reason == \"api_failure\" || reason == \"scheduler_failure\" || reason == \"stuck_pending_no_matching_runners\") {\n        bucket = \"INFRA\"\n      } else if (reason == \"script_failure\" && (low ~ /no space left on device|enospc|etimedout|econnreset|toomanyrequests|connection refused/)) {\n        bucket = \"INFRA\"\n      } else if (reason != \"script_failure\") {\n        bucket = \"CHECK\"\n      } else if (low ~ /exit code 137|timeout|eaddrinuse/) {\n        bucket = \"CHECK\"\n      } else {\n        bucket = \"CODE\"\n      }\n      total++\n      cnt[bucket]++\n      printf \"FAIL %d %s %s %s\\n\", id, sha, name, bucket\n    }\n    END {\n      printf \"SUMMARY total=%d infra=%d check=%d code=%d\\n\", total+0, cnt[\"INFRA\"]+0, cnt[\"CHECK\"]+0, cnt[\"CODE\"]+0\n    }\n  ' | LC_ALL=C awk '\n    BEGIN { cmd = \"LC_ALL=C sort -k2,2n\" }\n    /^FAIL / { print | cmd; next }\n    { sum = $0 }\n    END { close(cmd); if (sum != \"\") print sum }\n  '\n}\n\nfind_flaky_jobs() {\n  LC_ALL=C awk -F'|' '\n    function trim(s) {\n      gsub(/^[ \\t\\r\\n]+|[ \\t\\r\\n]+$/, \"\", s)\n      return s\n    }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    {\n      id = trim($1) + 0\n      sha = trim($2)\n      name = trim($3)\n      st = trim($4)\n      if (st != \"success\" && st != \"failed\") next\n      valid++\n      jobs[name] = 1\n      key = name SUBSEP sha\n      if (!(key in seen)) {\n        seen[key] = 1\n        commits[name]++\n        min_id[key] = id\n        min_st[key] = st\n        max_id[key] = id\n        max_st[key] = st\n      } else {\n        if (id < min_id[key]) { min_id[key] = id; min_st[key] = st }\n        if (id > max_id[key]) { max_id[key] = id; max_st[key] = st }\n      }\n      if (st == \"failed\") has_fail[key] = 1\n      if (st == \"success\") has_pass[key] = 1\n    }\n    END {\n      if (valid == 0) {\n        print \"FLAKY NONE\"\n        exit\n      }\n      for (key in seen) {\n        split(key, parts, SUBSEP)\n        name = parts[1]\n        if (min_st[key] == \"failed\") first_red[name]++\n        if (max_st[key] == \"failed\") last_red[name]++\n        if (has_fail[key] && has_pass[key]) flipped[name]++\n      }\n      for (name in jobs) {\n        printf \"FLAKY %s commits=%d first_red=%d last_red=%d flipped=%d\\n\", name, commits[name]+0, first_red[name]+0, last_red[name]+0, flipped[name]+0\n      }\n    }\n  ' | LC_ALL=C sort\n}",
   "rubric": [
    [
     "parse",
     "Ignores comments/blank lines, trims whitespace around fields, and handles empty or all-green inputs.",
     "Bỏ qua dòng trống/chú thích, cắt khoảng trắng quanh trường, xử lý đúng dữ liệu rỗng hoặc không có lỗi.",
     1
    ],
    [
     "classify",
     "Classifies INFRA, CHECK, and CODE in priority order with case-insensitive log matching and numeric job_id sort.",
     "Phân loại INFRA, CHECK, CODE đúng ưu tiên, khớp log không phân biệt hoa thường và sắp theo job_id dạng số.",
     1
    ],
    [
     "flaky_order",
     "Tracks first_red and last_red by smallest/largest numeric job_id rather than input arrival order.",
     "Tính first_red và last_red theo job_id nhỏ nhất/lớn nhất dạng số thay vì thứ tự dòng trong dữ liệu.",
     1
    ],
    [
     "flaky_stats",
     "Ignores canceled rows, counts distinct commits and status flips per job, and outputs sorted ASCII lines.",
     "Bỏ qua trạng thái canceled, đếm đúng commits và flipped cho từng job, in kết quả sắp xếp theo LC_ALL=C.",
     1
    ]
   ],
   "sai": [
    [
     "case_sensitive_log_match",
     "low = tolower(logt)",
     "low = logt"
    ],
    [
     "treat_all_script_failure_as_code",
     "else if (reason == \"script_failure\" && (low ~ /no space left on device|enospc|etimedout|econnreset|toomanyrequests|connection refused/)) {\n        bucket = \"INFRA\"\n      }",
     "else if (reason == \"script_failure\") {\n        bucket = \"CODE\"\n      }"
    ],
    [
     "lexicographic_job_id_sort",
     "cmd = \"LC_ALL=C sort -k2,2n\"",
     "cmd = \"LC_ALL=C sort -k2,2\""
    ],
    [
     "assume_input_already_sorted",
     "if (id < min_id[key]) { min_id[key] = id; min_st[key] = st }",
     "if (0) { min_id[key] = id; min_st[key] = st }"
    ],
    [
     "include_canceled_in_flaky",
     "if (st != \"success\" && st != \"failed\") next",
     "if (st == \"\") next"
    ]
   ],
   "dung": [
    [
     "use_index_instead_of_regex",
     "low ~ /exit code 137|timeout|eaddrinuse/",
     "(index(low, \"exit code 137\") > 0 || index(low, \"timeout\") > 0 || index(low, \"eaddrinuse\") > 0)"
    ]
   ],
   "ket_qua": "=== WEEK ===\nFAIL 98 c01 test CHECK\nFAIL 102 c01 lint CODE\nFAIL 109 c02 build-img INFRA\nFAIL 115 c03 build-img INFRA\nFAIL 120 c04 test CHECK\nFAIL 125 c05 test CODE\nFAIL 130 c06 deploy CHECK\nFAIL 1005 c07 test CHECK\nSUMMARY total=8 infra=2 check=4 code=2\nFLAKY build-img commits=2 first_red=2 last_red=0 flipped=2\nFLAKY deploy commits=1 first_red=1 last_red=1 flipped=0\nFLAKY lint commits=2 first_red=1 last_red=1 flipped=0\nFLAKY test commits=4 first_red=4 last_red=2 flipped=2\n=== CLEAN ===\nSUMMARY total=0 infra=0 check=0 code=0\nFLAKY lint commits=1 first_red=0 last_red=0 flipped=0\n=== EMPTY ===\nSUMMARY total=0 infra=0 check=0 code=0\nFLAKY NONE"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Before handing over a GitLab CI pipeline, you write a Bash acceptance auditor that reads a pipe-delimited job specification from stdin (ignore blank lines and <code>#</code> comments; trim spaces/tabs around every field):</p><pre><code>job_name|stage|scope|needs|timeout_min|retry_max|is_manual|allow_failure|resource_group</code></pre><ul><li><code>scope</code> is <code>all</code>, <code>mr</code>, or <code>main</code>.</li><li><code>needs</code> is a comma-separated list of job names, or <code>NONE</code> (meaning <code>needs: []</code>).</li><li><code>timeout_min</code> and <code>retry_max</code> are integers (<code>0</code> means unset/disabled).</li><li><code>is_manual</code> and <code>allow_failure</code> are <code>yes</code> or <code>no</code>; <code>resource_group</code> is a name or <code>-</code> (none).</li><li>Every non-blank, non-comment line is well-formed with all 9 fields, unique <code>job_name</code> values (so each <code>ISSUE</code> line in <code>audit_acceptance</code> is naturally unique), valid values matching the types above, and an acyclic <code>needs</code> graph (DAG).</li></ul><p>Implement two Bash functions (Bash 3.2/5 + POSIX <code>awk</code>/<code>sort</code>/<code>sed</code>/<code>grep</code>/<code>cut</code>/<code>tr</code> only):</p><ol><li><code>check_pipeline_event &lt;event&gt;</code> (where <code>&lt;event&gt;</code> is <code>mr</code> or <code>main</code>):<ul><li>Include all jobs with <code>scope == \"all\"</code> or <code>scope == &lt;event&gt;</code>. If none, print <code>EVENT &lt;event&gt; EMPTY</code> and return.</li><li>Validate <code>needs</code>: for every included job <code>J</code> and dependency <code>D</code> (ignoring <code>NONE</code>), if <code>D</code> is NOT included in this event, record <code>BROKEN_NEEDS &lt;J&gt; -&gt; &lt;D&gt;</code>. If any broken dependency exists, print all unique lines sorted via <code>LC_ALL=C sort</code> and stop (pipeline cannot be created).</li><li>Otherwise, compute each included job's <strong>transitive</strong> <code>needs</code> ancestors. Let the required gates be all included jobs whose <code>stage</code> is <code>test</code> or <code>scan</code>. For every included job <code>J</code> with <code>stage == \"deploy\"</code> (sorted by <code>J</code> via <code>LC_ALL=C sort</code>): if every gate is in <code>J</code>'s transitive ancestors, print <code>GATE_OK &lt;J&gt; covered=&lt;gate_count&gt;</code>; otherwise print <code>GATE_MISSING &lt;J&gt; missing=&lt;comma-separated missing gates in LC_ALL=C order&gt;</code>. If no included job has <code>stage == \"deploy\"</code>, print <code>EVENT &lt;event&gt; NO_DEPLOY</code>.</li></ul></li><li><code>audit_acceptance</code>: inspect every job in stdin against five acceptance rules:<ul><li><code>missing_timeout</code>: <code>timeout_min &lt;= 0</code></li><li><code>deploy_has_retry</code>: <code>stage == \"deploy\"</code> and <code>retry_max &gt; 0</code></li><li><code>missing_resource_group</code>: <code>stage == \"deploy\"</code> and <code>resource_group == \"-\"</code></li><li><code>prod_not_main_only</code>: <code>job_name == \"deploy-prod\"</code> and <code>scope != \"main\"</code></li><li><code>prod_gate_not_blocking</code>: <code>job_name == \"deploy-prod\"</code> and (<code>is_manual != \"yes\"</code> or <code>allow_failure != \"no\"</code>)</li></ul>Print every violation as <code>ISSUE &lt;job_name&gt; &lt;rule_name&gt;</code> sorted via <code>LC_ALL=C sort</code>, then print <code>AUDIT PASS</code> if 0 violations or <code>AUDIT FAIL issues=&lt;N&gt;</code> otherwise.</li></ol>",
   "vi": "<p>Trước khi bàn giao một pipeline GitLab CI, bạn viết công cụ Bash kiểm tra nghiệm thu đọc bảng đặc tả job từ stdin (bỏ qua dòng trống và dòng chú thích bắt đầu bằng <code>#</code>; cắt khoảng trắng/tab quanh mỗi trường):</p><pre><code>job_name|stage|scope|needs|timeout_min|retry_max|is_manual|allow_failure|resource_group</code></pre><ul><li><code>scope</code> là <code>all</code>, <code>mr</code> hoặc <code>main</code>.</li><li><code>needs</code> là danh sách tên job cách nhau bởi dấu phẩy, hoặc <code>NONE</code> (tức <code>needs: []</code>).</li><li><code>timeout_min</code> và <code>retry_max</code> là số nguyên (<code>0</code> là chưa đặt/tắt).</li><li><code>is_manual</code> và <code>allow_failure</code> là <code>yes</code> hoặc <code>no</code>; <code>resource_group</code> là tên nhóm hoặc <code>-</code> (không có).</li><li>Mọi dòng không trống và không phải chú thích đều hợp lệ đủ 9 trường, có <code>job_name</code> duy nhất (nên mỗi dòng <code>ISSUE</code> của <code>audit_acceptance</code> tự nhiên không trùng), giá trị đúng kiểu quy định ở trên và đồ thị <code>needs</code> không có chu trình (DAG).</li></ul><p>Viết hai hàm Bash (chỉ dùng Bash 3.2/5 cùng công cụ chuẩn POSIX <code>awk</code>/<code>sort</code>/<code>sed</code>/<code>grep</code>/<code>cut</code>/<code>tr</code>):</p><ol><li><code>check_pipeline_event &lt;event&gt;</code> (với <code>&lt;event&gt;</code> là <code>mr</code> hoặc <code>main</code>):<ul><li>Chọn các job có <code>scope == \"all\"</code> hoặc <code>scope == &lt;event&gt;</code>. Nếu không có job nào, in <code>EVENT &lt;event&gt; EMPTY</code> rồi dừng.</li><li>Kiểm <code>needs</code>: với mọi job được chọn <code>J</code> và mỗi phụ thuộc <code>D</code> (bỏ qua <code>NONE</code>), nếu <code>D</code> không có mặt trong sự kiện này thì ghi nhận <code>BROKEN_NEEDS &lt;J&gt; -&gt; &lt;D&gt;</code>. Nếu có ít nhất một lỗi như vậy, in mọi dòng duy nhất đã sắp bằng <code>LC_ALL=C sort</code> rồi dừng (pipeline không tạo được).</li><li>Ngược lại, tính tập tổ tiên <strong>bắc cầu</strong> theo <code>needs</code> của từng job. Tập cửa kiểm bắt buộc gồm mọi job được chọn có <code>stage</code> là <code>test</code> hoặc <code>scan</code>. Với từng job <code>J</code> có <code>stage == \"deploy\"</code> (sắp theo <code>J</code> bằng <code>LC_ALL=C sort</code>): nếu mọi cửa kiểm đều nằm trong tổ tiên bắc cầu của <code>J</code> thì in <code>GATE_OK &lt;J&gt; covered=&lt;số_cửa&gt;</code>; ngược lại in <code>GATE_MISSING &lt;J&gt; missing=&lt;danh sách cửa thiếu cách nhau bởi dấu phẩy theo thứ tự LC_ALL=C&gt;</code>. Nếu không có job nào ở stage <code>deploy</code>, in <code>EVENT &lt;event&gt; NO_DEPLOY</code>.</li></ul></li><li><code>audit_acceptance</code>: soát toàn bộ job trong stdin theo năm luật nghiệm thu:<ul><li><code>missing_timeout</code>: <code>timeout_min &lt;= 0</code></li><li><code>deploy_has_retry</code>: <code>stage == \"deploy\"</code> và <code>retry_max &gt; 0</code></li><li><code>missing_resource_group</code>: <code>stage == \"deploy\"</code> và <code>resource_group == \"-\"</code></li><li><code>prod_not_main_only</code>: <code>job_name == \"deploy-prod\"</code> và <code>scope != \"main\"</code></li><li><code>prod_gate_not_blocking</code>: <code>job_name == \"deploy-prod\"</code> và (<code>is_manual != \"yes\"</code> hoặc <code>allow_failure != \"no\"</code>)</li></ul>In từng vi phạm dạng <code>ISSUE &lt;job_name&gt; &lt;rule_name&gt;</code> sắp bằng <code>LC_ALL=C sort</code>, rồi in <code>AUDIT PASS</code> nếu 0 lỗi hoặc <code>AUDIT FAIL issues=&lt;N&gt;</code> nếu có lỗi.</li></ol>",
   "cho": "# Pipeline spec: job_name|stage|scope|needs|timeout_min|retry_max|is_manual|allow_failure|resource_group\nread -r -d '' PIPE_GOOD <<'EOF' || true\n# Hardened capstone pipeline\nlint          | test   | all  | NONE                | 5  | 2 | no  | no | -\ntest-api      | test   | all  | NONE                | 10 | 2 | no  | no | -\nbuild-img     | build  | all  | test-api            | 15 | 2 | no  | no | -\nscan-img      | scan   | main | build-img           | 10 | 2 | no  | no | -\ndeploy-review | deploy | mr   | build-img,lint      | 10 | 0 | no  | no | review-env\ndeploy-stg    | deploy | main | scan-img,lint       | 10 | 0 | no  | no | staging\ndeploy-prod   | deploy | main | deploy-stg          | 10 | 0 | yes | no | production\nEOF\n\nread -r -d '' PIPE_BROKEN <<'EOF' || true\n# Carelessly ported pipeline with broken MR needs and acceptance violations\nlint          | test   | all  | NONE        | 5  | 1 | no  | no  | -\ntest-api      | test   | all  | NONE        | 0  | 1 | no  | no  | -\nbuild-img     | build  | main | test-api    | 15 | 1 | no  | no  | -\nscan-img      | scan   | all  | build-img   | 10 | 1 | no  | no  | -\ndeploy-stg    | deploy | main | build-img   | 10 | 2 | no  | no  | staging\ndeploy-prod   | deploy | all  | build-img   | 10 | 0 | yes | yes | -\nEOF\n\nread -r -d '' PIPE_CI_ONLY <<'EOF' || true\n# CI-only jobs\nlint     | test | all | NONE | 5  | 1 | no | no | -\ntest-api | test | mr  | lint | 10 | 1 | no | no | -\nEOF\n\nread -r -d '' PIPE_EMPTY <<'EOF' || true\n# Empty spec\nEOF",
   "viet": "check_pipeline_event() {\n  # write your solution here\n  :\n}\n\naudit_acceptance() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== GOOD ===\"\nprintf '%s\\n' \"$PIPE_GOOD\" | check_pipeline_event mr\nprintf '%s\\n' \"$PIPE_GOOD\" | check_pipeline_event main\nprintf '%s\\n' \"$PIPE_GOOD\" | audit_acceptance\necho \"=== BROKEN ===\"\nprintf '%s\\n' \"$PIPE_BROKEN\" | check_pipeline_event mr\nprintf '%s\\n' \"$PIPE_BROKEN\" | check_pipeline_event main\nprintf '%s\\n' \"$PIPE_BROKEN\" | audit_acceptance\necho \"=== CI_ONLY ===\"\nprintf '%s\\n' \"$PIPE_CI_ONLY\" | check_pipeline_event mr\nprintf '%s\\n' \"$PIPE_CI_ONLY\" | check_pipeline_event main\necho \"=== EMPTY ===\"\nprintf '%s\\n' \"$PIPE_EMPTY\" | check_pipeline_event main\nprintf '%s\\n' \"$PIPE_EMPTY\" | audit_acceptance",
   "giai": "check_pipeline_event() {\n  local ev=\"$1\"\n  LC_ALL=C awk -F'|' -v ev=\"$ev\" '\n    function trim(s) {\n      gsub(/^[ \\t\\r\\n]+|[ \\t\\r\\n]+$/, \"\", s)\n      return s\n    }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    {\n      name = trim($1)\n      stg = trim($2)\n      scp = trim($3)\n      nds = trim($4)\n      if (scp == \"all\" || scp == ev) {\n        inc[name] = 1\n        stage[name] = stg\n        needs[name] = nds\n        inc_count++\n      }\n    }\n    END {\n      if (inc_count == 0) {\n        printf \"EVENT %s EMPTY\\n\", ev\n        exit\n      }\n      broken_count = 0\n      for (j in inc) {\n        if (needs[j] == \"\" || needs[j] == \"NONE\") continue\n        n = split(needs[j], arr, \",\")\n        for (k = 1; k <= n; k++) {\n          d = trim(arr[k])\n          if (d == \"\" || d == \"NONE\") continue\n          if (!(d in inc)) {\n            key = j \" -> \" d\n            if (!(key in broken_seen)) {\n              broken_seen[key] = 1\n              broken_count++\n            }\n          }\n        }\n      }\n      if (broken_count > 0) {\n        cmd = \"LC_ALL=C sort\"\n        for (key in broken_seen) {\n          printf \"BROKEN_NEEDS %s\\n\", key | cmd\n        }\n        close(cmd)\n        exit\n      }\n      # Fixed-point transitive closure over needs edges\n      changed = 1\n      while (changed) {\n        changed = 0\n        for (j in inc) {\n          if (needs[j] == \"\" || needs[j] == \"NONE\") continue\n          n = split(needs[j], arr, \",\")\n          for (k = 1; k <= n; k++) {\n            d = trim(arr[k])\n            if (d == \"\" || d == \"NONE\" || !(d in inc)) continue\n            if (!((j SUBSEP d) in reach)) {\n              reach[j, d] = 1\n              changed = 1\n            }\n            for (x in inc) {\n              if (((d SUBSEP x) in reach) && !((j SUBSEP x) in reach)) {\n                reach[j, x] = 1\n                changed = 1\n              }\n            }\n          }\n        }\n      }\n      # Collect required test and scan gates\n      gate_count = 0\n      for (j in inc) {\n        if (stage[j] == \"test\" || stage[j] == \"scan\") {\n          gates[++gate_count] = j\n        }\n      }\n      for (a = 1; a <= gate_count; a++) {\n        for (b = a + 1; b <= gate_count; b++) {\n          if (gates[a] > gates[b]) {\n            tmp = gates[a]; gates[a] = gates[b]; gates[b] = tmp\n          }\n        }\n      }\n      deploy_count = 0\n      cmd = \"LC_ALL=C sort\"\n      for (j in inc) {\n        if (stage[j] != \"deploy\") continue\n        deploy_count++\n        miss = \"\"\n        for (g = 1; g <= gate_count; g++) {\n          gn = gates[g]\n          if (!((j SUBSEP gn) in reach)) {\n            miss = (miss == \"\" ? gn : miss \",\" gn)\n          }\n        }\n        if (miss == \"\") {\n          printf \"GATE_OK %s covered=%d\\n\", j, gate_count | cmd\n        } else {\n          printf \"GATE_MISSING %s missing=%s\\n\", j, miss | cmd\n        }\n      }\n      close(cmd)\n      if (deploy_count == 0) {\n        printf \"EVENT %s NO_DEPLOY\\n\", ev\n      }\n    }\n  '\n}\n\naudit_acceptance() {\n  LC_ALL=C awk -F'|' '\n    function trim(s) {\n      gsub(/^[ \\t\\r\\n]+|[ \\t\\r\\n]+$/, \"\", s)\n      return s\n    }\n    /^[ \\t]*$/ || /^[ \\t]*#/ { next }\n    {\n      name = trim($1)\n      stg = trim($2)\n      scp = trim($3)\n      tmo = trim($5) + 0\n      ret = trim($6) + 0\n      man = trim($7)\n      af  = trim($8)\n      rg  = trim($9)\n      if (tmo <= 0) { issues[++n] = \"ISSUE \" name \" missing_timeout\" }\n      if (stg == \"deploy\" && ret > 0) { issues[++n] = \"ISSUE \" name \" deploy_has_retry\" }\n      if (stg == \"deploy\" && rg == \"-\") { issues[++n] = \"ISSUE \" name \" missing_resource_group\" }\n      if (name == \"deploy-prod\" && scp != \"main\") { issues[++n] = \"ISSUE \" name \" prod_not_main_only\" }\n      if (name == \"deploy-prod\" && (man != \"yes\" || af != \"no\")) { issues[++n] = \"ISSUE \" name \" prod_gate_not_blocking\" }\n    }\n    END {\n      if (n == 0) {\n        print \"AUDIT PASS\"\n        exit\n      }\n      cmd = \"LC_ALL=C sort\"\n      for (i = 1; i <= n; i++) print issues[i] | cmd\n      close(cmd)\n      printf \"AUDIT FAIL issues=%d\\n\", n\n    }\n  '\n}",
   "rubric": [
    [
     "broken_needs",
     "Filters jobs by event scope and detects broken needs dependencies pointing to excluded jobs.",
     "Lọc đúng job theo sự kiện và phát hiện lỗi needs trỏ tới job không có mặt trong pipeline.",
     1
    ],
    [
     "transitive_gates",
     "Computes transitive needs ancestors and checks all included test and scan gates per deploy job.",
     "Tính tổ tiên bắc cầu theo needs và kiểm đủ các cửa stage test/scan cho từng job deploy.",
     1
    ],
    [
     "acceptance_rules",
     "Evaluates all five acceptance rules (timeout, deploy retry, resource_group, main-only prod, blocking manual gate).",
     "Kiểm đủ năm luật nghiệm thu (timeout, retry ở deploy, resource_group, prod chỉ ở main, cổng bấm tay chặn pipeline).",
     1
    ],
    [
     "edge_and_sort",
     "Handles empty/no-deploy pipelines, trims input cleanly, and prints deterministic LC_ALL=C sorted output.",
     "Xử lý đúng pipeline rỗng/không có deploy, cắt khoảng trắng chuẩn và in kết quả sắp xếp tất định theo LC_ALL=C.",
     1
    ]
   ],
   "sai": [
    [
     "direct_needs_only",
     "            for (x in inc) {\n              if (((d SUBSEP x) in reach) && !((j SUBSEP x) in reach)) {\n                reach[j, x] = 1\n                changed = 1\n              }\n            }",
     "            # skip transitive closure"
    ],
    [
     "ignore_broken_needs",
     "if (broken_count > 0) {",
     "if (0 && broken_count > 0) {"
    ],
    [
     "forget_allow_failure_check",
     "(man != \"yes\" || af != \"no\")",
     "(man != \"yes\")"
    ],
    [
     "allow_retry_on_deploy",
     "if (stg == \"deploy\" && ret > 0)",
     "if (0 && stg == \"deploy\" && ret > 0)"
    ],
    [
     "ignore_scan_stage_gates",
     "if (stage[j] == \"test\" || stage[j] == \"scan\")",
     "if (stage[j] == \"test\")"
    ]
   ],
   "dung": [
    [
     "dfs_stack_closure",
     "      # Fixed-point transitive closure over needs edges\n      changed = 1\n      while (changed) {\n        changed = 0\n        for (j in inc) {\n          if (needs[j] == \"\" || needs[j] == \"NONE\") continue\n          n = split(needs[j], arr, \",\")\n          for (k = 1; k <= n; k++) {\n            d = trim(arr[k])\n            if (d == \"\" || d == \"NONE\" || !(d in inc)) continue\n            if (!((j SUBSEP d) in reach)) {\n              reach[j, d] = 1\n              changed = 1\n            }\n            for (x in inc) {\n              if (((d SUBSEP x) in reach) && !((j SUBSEP x) in reach)) {\n                reach[j, x] = 1\n                changed = 1\n              }\n            }\n          }\n        }\n      }",
     "      # Alternative: stack-based DFS per job\n      for (j in inc) {\n        if (needs[j] == \"\" || needs[j] == \"NONE\") continue\n        n = split(needs[j], arr, \",\")\n        top = 0\n        for (k = 1; k <= n; k++) {\n          d = trim(arr[k])\n          if (d != \"\" && d != \"NONE\" && (d in inc)) stack[++top] = d\n        }\n        while (top > 0) {\n          cur = stack[top--]\n          if ((j SUBSEP cur) in reach) continue\n          reach[j, cur] = 1\n          if (needs[cur] == \"\" || needs[cur] == \"NONE\") continue\n          m = split(needs[cur], sub_arr, \",\")\n          for (q = 1; q <= m; q++) {\n            nxt = trim(sub_arr[q])\n            if (nxt != \"\" && nxt != \"NONE\" && (nxt in inc) && !((j SUBSEP nxt) in reach)) {\n              stack[++top] = nxt\n            }\n          }\n        }\n      }"
    ]
   ],
   "ket_qua": "=== GOOD ===\nGATE_OK deploy-review covered=2\nGATE_OK deploy-prod covered=3\nGATE_OK deploy-stg covered=3\nAUDIT PASS\n=== BROKEN ===\nBROKEN_NEEDS deploy-prod -> build-img\nBROKEN_NEEDS scan-img -> build-img\nGATE_MISSING deploy-prod missing=lint,scan-img\nGATE_MISSING deploy-stg missing=lint,scan-img\nISSUE deploy-prod missing_resource_group\nISSUE deploy-prod prod_gate_not_blocking\nISSUE deploy-prod prod_not_main_only\nISSUE deploy-stg deploy_has_retry\nISSUE test-api missing_timeout\nAUDIT FAIL issues=5\n=== CI_ONLY ===\nEVENT mr NO_DEPLOY\nEVENT main NO_DEPLOY\n=== EMPTY ===\nEVENT main EMPTY\nAUDIT PASS"
  }
 ]
});
