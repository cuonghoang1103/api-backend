/**
 * Jenkins and GitLab CI: đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 12), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/JENKINS-GITLAB-CI-FE.mjs --apply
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
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 12,
 "tenEn": "Final Exam: the whole Jenkins and GitLab CI course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá Jenkins and GitLab CI (50 câu)",
 "moTaEn": "This exam tests practical troubleshooting and configuration skills across Jenkins and GitLab CI from Chapters 0 to 6, including pipeline structure, Docker and Kubernetes agents, secret handling, JCasC, plugins, and GitLab CI rules. Questions focus on realistic engineering scenarios, log and YAML analysis, and choosing safe operational fixes. Scenario-based exam covering chapters 7 to 12: GitLab CI DAGs, caching, templates, secrets, registries, deployments, platform porting, CI operations, interviews, and capstone acceptance testing.",
 "moTaVi": "Đề thi kiểm tra kỹ năng cấu hình và gỡ lỗi thực tế trên Jenkins và GitLab CI từ chương 0 tới chương 6, gồm cấu trúc pipeline, agent Docker và Kubernetes, quản lý bí mật, JCasC, plugin và rules của GitLab CI. Các câu hỏi tập trung vào tình huống đi làm, đọc log và YAML, và chọn cách xử lý vận hành an toàn. Đề thi tình huống bao phủ chương 7 tới 12: DAG, cache, template, biến bí mật, registry và deploy trên GitLab CI, port đa nền, vận hành sự cố CI, phỏng vấn và nghiệm thu dự án cuối khoá.",
 "cau": [
  {
   "ch": 0,
   "nguon": "jgc-0-9-bat-dau-khi-khong-co",
   "en": "Nobody has committed to your project repository for a week, yet its GitLab pipeline suddenly fails today with an unknown command inside job <code>test</code>. Your <code>.gitlab-ci.yml</code> contains:<pre><code>include:\n  - project: platform/ci-templates\n    ref: main\n    file: /node.yml\n\ntest:\n  extends: .node-test</code></pre>What should you inspect first, and how do you prevent this kind of unexpected change?",
   "vi": "Một tuần nay không ai commit vào repo dự án, nhưng hôm nay pipeline GitLab bỗng đỏ với lỗi lệnh không tồn tại trong job <code>test</code>. Tệp <code>.gitlab-ci.yml</code> của dự án có đoạn:<pre><code>include:\n  - project: platform/ci-templates\n    ref: main\n    file: /node.yml\n\ntest:\n  extends: .node-test</code></pre>Bạn nên kiểm gì trước, và làm sao chặn kiểu thay đổi bất ngờ này?",
   "pa": [
    [
     "Inspect the Pipeline Editor's Full configuration tab and recent commits on <code>platform/ci-templates</code>, then pin <code>ref</code> to a protected tag or commit SHA.",
     "Xem tab Full configuration trong Pipeline Editor và commit mới ở <code>platform/ci-templates</code>, rồi ghim <code>ref</code> vào tag được bảo vệ hoặc commit SHA."
    ],
    [
     "Run <code>git bisect</code> across your own project commits from the past month, then copy the <code>include</code> block inside <code>default:</code> so GitLab freezes template updates.",
     "Chạy <code>git bisect</code> trên lịch sử commit tháng qua của chính repo dự án, rồi chuyển khối <code>include</code> vào trong <code>default:</code> để GitLab khoá phiên bản template."
    ],
    [
     "Re-register the GitLab Runner with a fresh authentication token and clear its container cache, because unchanged project YAML only breaks when local runner state becomes stale.",
     "Đăng ký lại GitLab Runner bằng authentication token mới và xoá sạch bộ nhớ đệm container, vì tệp YAML không đổi chỉ hỏng khi trạng thái trên máy runner bị cũ."
    ],
    [
     "Disable <code>extends: .node-test</code> and move the template path to <code>local:</code>, because GitLab stops resolving cross-project templates automatically after seven days without commits.",
     "Bỏ dòng <code>extends: .node-test</code> rồi đổi đường dẫn mẫu sang <code>local:</code>, vì GitLab tự ngừng tải template từ project khác nếu quá bảy ngày không có commit mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>ref: main</code>, your pipeline tracks a moving branch in <code>platform/ci-templates</code>, so an upstream change alters your merged pipeline even when your own repo has no new commits. Checking Full configuration shows the resolved job definition, and pinning <code>ref</code> to a protected tag or commit SHA stops silent drift; running <code>git bisect</code> on your own repo finds nothing because the change happened upstream.",
   "gtVi": "Với <code>ref: main</code>, pipeline của bạn chạy theo nhánh di động ở <code>platform/ci-templates</code> nên phía trên sửa là job của bạn đổi theo dù repo mình không có commit mới. Xem tab Full configuration giúp thấy bản cấu hình đã gộp, còn ghim <code>ref</code> vào tag bảo vệ hoặc commit SHA chặn việc trôi âm thầm; chạy <code>git bisect</code> trên repo dự án không tìm ra gì vì thay đổi nằm ở repo ngoài."
  },
  {
   "ch": 0,
   "nguon": "jgc-0-1-lab",
   "en": "Your local CI lab runs Jenkins, an SSH agent container (<code>agent1</code>), and a GitLab Runner via Docker Compose with named volumes for Jenkins and Runner data. You want to pause the lab overnight and resume tomorrow without losing any configuration and without having to re-paste <code>agent1</code>'s SSH host key. Which command pair should you use, and what would <code>docker compose down -v</code> do instead?",
   "vi": "Lab CI trên máy bạn chạy Jenkins, một container SSH agent (<code>agent1</code>) và GitLab Runner bằng Docker Compose với các named volume cho dữ liệu Jenkins và Runner. Bạn muốn tắt tạm qua đêm rồi mai bật lại mà không mất cấu hình và không phải dán lại SSH host key của <code>agent1</code>. Bạn nên dùng cặp lệnh nào, còn <code>docker compose down -v</code> sẽ làm gì?",
   "pa": [
    [
     "Use <code>docker compose stop</code> and <code>start</code> to keep existing containers intact; <code>down -v</code> removes both containers and named volumes, wiping jobs and runner registration.",
     "Dùng <code>docker compose stop</code> rồi <code>docker compose start</code> để giữ nguyên container; còn <code>down -v</code> xoá cả container lẫn named volume, làm mất job và đăng ký runner."
    ],
    [
     "Use <code>docker compose down</code> and <code>docker compose up -d</code> to preserve the SSH host key inside the agent container; <code>down -v</code> only clears temporary build logs without touching credentials.",
     "Dùng <code>docker compose down</code> rồi <code>docker compose up -d</code> để giữ nguyên SSH host key bên trong container agent; còn <code>down -v</code> chỉ dọn log build tạm mà không đụng tới credential."
    ],
    [
     "Use <code>docker compose restart</code> after shutting down Docker Desktop; <code>down -v</code> preserves <code>jenkins_home</code> by default and only removes anonymous networks created by Compose.",
     "Dùng <code>docker compose restart</code> sau khi tắt Docker Desktop; còn <code>down -v</code> mặc định giữ lại volume <code>jenkins_home</code> và chỉ gỡ mạng tạm mà Compose đã tự tạo."
    ],
    [
     "Use <code>docker compose rm -f</code> followed by <code>docker compose up -d</code> to keep the agent key stable; <code>down -v</code> only stops running processes while leaving every volume and container on disk.",
     "Dùng <code>docker compose rm -f</code> rồi <code>docker compose up -d</code> để giữ khoá agent không đổi; còn <code>down -v</code> chỉ dừng tiến trình đang chạy trong khi vẫn giữ mọi volume và container."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>jenkins/ssh-agent</code> stores its SSH host key inside the container filesystem rather than a volume, recreating the container with <code>down</code> and <code>up -d</code> generates a new host key that breaks <code>agent1</code> until updated. Using <code>stop</code> and <code>start</code> keeps the container and host key unchanged, whereas <code>down -v</code> removes the containers and deletes the named volumes, wiping Jenkins jobs, credentials, and runner registration.",
   "gtVi": "Do ảnh <code>jenkins/ssh-agent</code> lưu SSH host key trong container chứ không nằm ở volume, chạy <code>down</code> rồi <code>up -d</code> sẽ tạo container mới với host key mới khiến <code>agent1</code> offline cho tới khi dán lại khoá. Dùng <code>stop</code> và <code>start</code> giữ nguyên container lẫn host key, còn <code>down -v</code> xoá cả container lẫn named volume nên mất sạch job, credential và đăng ký runner."
  },
  {
   "ch": 0,
   "nguon": "jgc-0-2-lab",
   "en": "Your API's smoke test script <code>ci/smoke.sh</code> starts the app and runs:<pre><code>curl -fsS --max-time 5 -o /dev/null \"$base/health\"\necho \"SMOKE OK\"</code></pre>During a release, a stale build is accidentally deployed where <code>/health</code> still returns HTTP 200, while core routes <code>/api/rooms</code> and <code>/api/conflicts</code> are missing and return HTTP 404. Both Jenkins and GitLab report a green pipeline. What is the real issue and the proper fix?",
   "vi": "Script kiểm khói <code>ci/smoke.sh</code> của API bật app lên rồi chạy:<pre><code>curl -fsS --max-time 5 -o /dev/null \"$base/health\"\necho \"SMOKE OK\"</code></pre>Trong một lần phát hành, một bản build cũ bị đưa lên nhầm: <code>/health</code> vẫn trả HTTP 200, nhưng các route cốt lõi <code>/api/rooms</code> và <code>/api/conflicts</code> chưa được gắn nên trả HTTP 404. Cả Jenkins lẫn GitLab đều báo xanh. Vấn đề gốc là gì và sửa thế nào?",
   "pa": [
    [
     "<code>ci/smoke.sh</code> only probes <code>/health</code>, so it exits 0 on a stale build; check core GET routes too and exit non-zero on failure.",
     "Script chỉ kiểm mỗi <code>/health</code> nên vẫn thoát mã 0 với bản cũ; hãy gọi thêm các route GET chính và thoát mã khác 0 khi lỗi."
    ],
    [
     "<code>curl -fsS</code> ignores HTTP 404 responses unless <code>-v</code> is passed; adding <code>-v</code> causes the command to fail whenever any API endpoint is not mounted.",
     "<code>curl -fsS</code> mặc định bỏ qua mã HTTP 404 nếu không thêm cờ <code>-v</code>; chỉ cần thêm <code>-v</code> thì lệnh sẽ dừng ngay khi thiếu bất kỳ endpoint API nào."
    ],
    [
     "Jenkins and GitLab only mark a smoke stage red if stderr contains the word <code>FAIL</code>; remove <code>-o /dev/null</code> so the CI runner can parse HTTP headers.",
     "Jenkins và GitLab chỉ đánh đỏ chặng smoke khi stderr in ra chữ <code>FAIL</code>; cần bỏ <code>-o /dev/null</code> để runner CI tự đọc header HTTP và báo lỗi."
    ],
    [
     "Running <code>echo \"SMOKE OK\"</code> after <code>curl</code> always overrides a failing exit code even with <code>set -euo pipefail</code>; delete the <code>echo</code> line so the job fails.",
     "Dòng <code>echo \"SMOKE OK\"</code> sau <code>curl</code> luôn ghi đè mã thoát lỗi ngay cả khi đã đặt <code>set -euo pipefail</code>; chỉ cần xoá dòng <code>echo</code> là job sẽ đỏ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "CI decides pass or fail from the exit code, and probing only <code>/health</code> returns exit code 0 even when core application routes are missing (a false green). Checking the key GET routes and exiting non-zero on non-200 responses catches stale builds; <code>curl -f</code> already fails on 404 if you actually request those missing routes, so adding <code>-v</code> to <code>/health</code> would change nothing.",
   "gtVi": "CI quyết định xanh hay đỏ bằng mã thoát, mà chỉ kiểm <code>/health</code> vẫn trả mã 0 dù các route chính của ứng dụng bị thiếu (xanh giả). Kiểm thêm các route GET cốt lõi và thoát mã khác 0 khi khác 200 mới bắt được bản build cũ; <code>curl -f</code> vốn đã báo lỗi với 404 nếu bạn có gọi tới route bị thiếu, nên thêm <code>-v</code> vào <code>/health</code> không giải quyết được gì."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-2-controller-agent",
   "en": "Your Jenkins controller has 0 executors on the built-in node and one Linux agent with 1 executor. A pipeline declares top-level <code>agent { label 'linux' }</code> and places <code>input message: 'Approve deploy?'</code> inside <code>steps</code> of the <code>Deploy</code> stage. While waiting two hours for approval, every other Linux build stays queued. Why does this happen, and how should you restructure the pipeline?",
   "vi": "Controller Jenkins của bạn đặt 0 executor ở built-in node và chỉ có một agent Linux với 1 executor. Một pipeline khai <code>agent { label 'linux' }</code> ở đầu tệp và đặt <code>input message: 'Approve deploy?'</code> trong <code>steps</code> của stage <code>Deploy</code>. Suốt hai giờ chờ duyệt, mọi build Linux khác đều kẹt ở hàng đợi. Vì sao và sửa cấu trúc pipeline thế nào?",
   "pa": [
    [
     "Top-level <code>agent</code> holds the slot during <code>input</code>; switch to <code>agent none</code>, per-stage <code>agent</code>, and stage-level <code>input</code> on a flyweight executor.",
     "<code>agent</code> đầu tệp giữ suất lúc chờ <code>input</code>; đổi sang <code>agent none</code>, <code>agent</code> theo stage và <code>input</code> mức stage để chờ trên suất nhẹ."
    ],
    [
     "Setting the built-in node to 0 executors disables flyweight pauses; raise built-in executors to 2 so waiting <code>input</code> prompts move off the Linux agent.",
     "Đặt built-in node về 0 executor làm tắt suất chờ nhẹ; hãy nâng lên 2 executor để mọi bước chờ <code>input</code> tự chuyển khỏi agent Linux."
    ],
    [
     "Wrapping <code>input</code> in <code>script { }</code> frees the agent slot right away, because Groovy inside <code>script { }</code> disconnects from the agent.",
     "Bọc <code>input</code> trong <code>script { }</code> nhả ngay suất chạy, vì mã Groovy trong <code>script { }</code> tự ngắt khỏi agent cho tới khi xong."
    ],
    [
     "Adding <code>options { disableConcurrentBuilds() }</code> releases idle slots during pauses, since Jenkins locks executors only when concurrent runs are enabled.",
     "Thêm <code>options { disableConcurrentBuilds() }</code> sẽ nhả suất khi chờ, vì Jenkins chỉ giữ khoá executor khi cho phép chạy chồng build."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Declaring <code>agent</code> at the top of the pipeline reserves an agent executor for the entire run, including while blocked on <code>input</code> inside <code>steps</code>. Using top-level <code>agent none</code> with per-stage <code>agent</code> and a stage-level <code>input</code> directive makes the pipeline wait on a controller flyweight executor (which works even when built-in node has 0 executors), keeping the Linux agent free; wrapping <code>input</code> in <code>script { }</code> inside an active <code>agent</code> block still holds the executor.",
   "gtVi": "Khai <code>agent</code> ở đầu pipeline sẽ giữ suất executor của agent từ đầu tới cuối, kể cả lúc đứng chờ ở <code>input</code> trong <code>steps</code>. Đổi sang <code>agent none</code>, khai <code>agent</code> theo từng stage và đặt <code>input</code> ở mức stage giúp pipeline chờ trên flyweight executor của controller (vẫn chạy tốt khi built-in node đặt 0 executor), trả lại agent cho build khác; bọc <code>input</code> trong <code>script { }</code> bên trong khối <code>agent</code> vẫn giữ nguyên executor."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-3-jenkins-home",
   "en": "Builds start failing with <code>No space left on device</code>. A teammate tells you to SSH into the Jenkins controller and immediately run <code>rm -rf $JENKINS_HOME/jobs/*/builds/*</code> while Jenkins is running to free space fast. Why is that advice wrong, and what is the right first response?",
   "vi": "Nhiều build bỗng hỏng với lỗi <code>No space left on device</code>. Một đồng nghiệp bảo bạn SSH vào controller Jenkins rồi chạy ngay <code>rm -rf $JENKINS_HOME/jobs/*/builds/*</code> trong lúc Jenkins đang chạy để giải phóng đĩa cho nhanh. Vì sao lời khuyên đó sai, và nên làm gì trước?",
   "pa": [
    [
     "The full disk may be on the agent, and deleting <code>builds/</code> live conflicts with memory state; check the node, measure with <code>df -h</code> and <code>du -sh</code>, then prune via Jenkins.",
     "Đĩa đầy có thể ở agent, còn xoá thẳng <code>builds/</code> lúc đang chạy dễ xung đột bộ nhớ; hãy xem node nào chạy, đo bằng <code>df -h</code>, <code>du -sh</code> rồi dọn qua Jenkins."
    ],
    [
     "<code>builds/</code> also stores <code>secrets/master.key</code> and <code>config.xml</code>; delete <code>plugins/*.jpi</code> first since Jenkins reloads them from memory.",
     "<code>builds/</code> giữ cả <code>secrets/master.key</code> và <code>config.xml</code>; hãy xoá <code>plugins/*.jpi</code> trước vì Jenkins tự nạp lại từ bộ nhớ."
    ],
    [
     "Jenkins re-downloads deleted build logs from Git on restart, so deleting <code>builds/</code> frees no space; add <code>buildDiscarder</code> so Git prunes the volume.",
     "Jenkins sẽ tải lại log build đã xoá từ Git khi khởi động nên xoá <code>builds/</code> không giảm đĩa; hãy thêm <code>buildDiscarder</code> để Git dọn volume."
    ],
    [
     "Deleting <code>builds/</code> while Jenkins runs is safe if you click <code>Reload Configuration from Disk</code> afterward, since logs are only written at the end.",
     "Xoá <code>builds/</code> lúc Jenkins chạy vẫn ổn nếu bấm <code>Reload Configuration from Disk</code> sau đó, vì log chỉ được ghi ra đĩa khi pipeline xong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "First, a build error about disk space may come from the agent's workspace disk rather than the controller, so check the <code>Running on ...</code> line in Console Output and measure with <code>df -h</code> and <code>du -sh</code>. Second, you should not <code>rm -rf</code> build directories while Jenkins is running because Jenkins tracks build history in memory and may still be writing logs; deleting through Jenkins or configuring <code>buildDiscarder</code> avoids corrupting runtime state, and <code>master.key</code> lives in <code>secrets/</code>, not <code>builds/</code>.",
   "gtVi": "Trước hết, lỗi hết chỗ trên đĩa có thể xảy ra ở đĩa workspace của agent chứ không phải controller, nên cần xem dòng <code>Running on ...</code> trong Console Output rồi đo bằng <code>df -h</code> và <code>du -sh</code>. Thứ hai, không nên chạy <code>rm -rf</code> thư mục build khi Jenkins đang chạy vì Jenkins giữ danh sách build trong bộ nhớ và có thể đang ghi vào đó; xoá qua giao diện Jenkins hoặc đặt <code>buildDiscarder</code> an toàn hơn, còn <code>master.key</code> nằm ở <code>secrets/</code> chứ không nằm trong <code>builds/</code>."
  },
  {
   "ch": 1,
   "nguon": "jgc-1-4-freestyle-vs-pipeline",
   "en": "You migrate an old Freestyle job into a new Pipeline job (<code>Pipeline script from SCM</code>) whose <code>Jenkinsfile</code> defines <code>triggers { cron('H 2 * * *') }</code> and a <code>choice</code> parameter. You save the new job, disable the old Freestyle job at 5 PM, and go home without clicking Build Now. The next morning, the 2 AM job never ran and the job page shows <code>Build Now</code> instead of <code>Build with Parameters</code>. Why?",
   "vi": "Bạn chuyển một job Freestyle cũ sang job Pipeline mới (<code>Pipeline script from SCM</code>) với <code>Jenkinsfile</code> có khai <code>triggers { cron('H 2 * * *') }</code> và một tham số <code>choice</code>. Bạn lưu job mới, tắt (disable) job Freestyle cũ lúc 5 giờ chiều rồi về mà chưa bấm Build Now. Sáng hôm sau, lượt chạy lúc 2 giờ sáng không hề chạy và trang job chỉ hiện <code>Build Now</code> thay vì <code>Build with Parameters</code>. Vì sao?",
   "pa": [
    [
     "Jenkins only registers <code>triggers</code>, <code>parameters</code>, and <code>options</code> from a <code>Jenkinsfile</code> after at least one build runs and reads the file.",
     "Jenkins chỉ ghi nhận <code>triggers</code>, <code>parameters</code> và <code>options</code> trong <code>Jenkinsfile</code> vào cấu hình job sau khi có ít nhất một lượt build đã chạy và đọc tệp đó."
    ],
    [
     "Declarative <code>triggers</code> and <code>parameters</code> blocks are only evaluated in Multibranch Pipeline jobs and are ignored in standard <code>Pipeline script from SCM</code> jobs.",
     "Các khối <code>triggers</code> và <code>parameters</code> của Declarative chỉ có hiệu lực ở Multibranch Pipeline và luôn bị bỏ qua ở job <code>Pipeline script from SCM</code> thông thường."
    ],
    [
     "The <code>H</code> placeholder in <code>cron('H 2 * * *')</code> delays scheduling by a full day while Jenkins hashes the repository URL and builds an initial quiet period.",
     "Ký tự <code>H</code> trong <code>cron('H 2 * * *')</code> tự động hoãn lần chạy đầu thêm một ngày để Jenkins băm địa chỉ repo và tính khoảng chờ khởi động."
    ],
    [
     "Disabling the old Freestyle job pauses Jenkins's timer scheduler for all newly created jobs until an administrator restarts the controller to flush <code>config.xml</code>.",
     "Việc tắt job Freestyle cũ làm tạm dừng bộ hẹn giờ của Jenkins cho mọi job mới tạo cho tới khi quản trị viên khởi động lại controller để nạp lại <code>config.xml</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Jenkins, directives like <code>triggers</code>, <code>parameters</code>, and <code>options</code> inside a <code>Jenkinsfile</code> are not applied to the job's configuration until a build actually executes and evaluates that file. You must run the new job once manually (with side effects handled appropriately) and then verify in Configure that the schedule and parameters are registered; standard Pipeline jobs do support both directives once loaded.",
   "gtVi": "Trong Jenkins, các chỉ thị như <code>triggers</code>, <code>parameters</code> và <code>options</code> khai trong <code>Jenkinsfile</code> chưa có hiệu lực cho tới khi có một lượt build chạy thật và đọc tệp đó. Bạn phải cho job mới chạy tay một lần (kiểm soát kỹ tác dụng phụ) rồi mở trang cấu hình kiểm xem lịch và tham số đã xuất hiện chưa; job Pipeline thường vẫn hỗ trợ hai khối này sau khi đã đọc tệp."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-2-dieu-kien",
   "en": "A Multibranch pipeline uses top-level <code>agent none</code> and defines a release stage as:<pre><code>stage('Deploy') {\n  agent { label 'deploy' }\n  input { message 'Proceed to deploy?' }\n  when { branch 'main' }\n  steps { sh './ci/deploy.sh' }\n}</code></pre>When someone pushes a feature branch, the build still pauses waiting for someone to click Proceed, even though <code>branch 'main'</code> is false. Why does this happen, and what fixes it?",
   "vi": "Một pipeline Multibranch khai <code>agent none</code> ở đầu tệp và viết stage phát hành như sau:<pre><code>stage('Deploy') {\n  agent { label 'deploy' }\n  input { message 'Proceed to deploy?' }\n  when { branch 'main' }\n  steps { sh './ci/deploy.sh' }\n}</code></pre>Khi ai đó push lên nhánh tính năng, build vẫn đứng chờ người bấm duyệt dù điều kiện <code>branch 'main'</code> là sai. Vì sao, và sửa thế nào?",
   "pa": [
    [
     "Jenkins runs <code>input</code> and allocates the stage <code>agent</code> before checking <code>when</code>; add <code>beforeInput true</code> inside <code>when</code>.",
     "Mặc định Jenkins hỏi <code>input</code> và cấp <code>agent</code> trước khi xét <code>when</code>; thêm <code>beforeInput true</code> vào trong <code>when</code>."
    ],
    [
     "<code>when { branch 'main' }</code> only skips <code>steps</code> on non-Multibranch jobs; move <code>input</code> inside <code>steps</code>.",
     "<code>when { branch 'main' }</code> chỉ chặn <code>steps</code> ở job thường; hãy dời <code>input</code> vào trong <code>steps</code>."
    ],
    [
     "With top-level <code>agent none</code>, Jenkins runs directives in file order; move <code>when</code> above <code>agent</code> and <code>input</code>.",
     "Khi khai <code>agent none</code>, Jenkins chạy theo thứ tự viết dòng; chỉ cần dời <code>when</code> lên trên <code>agent</code> và <code>input</code>."
    ],
    [
     "Add <code>beforeAgent true</code> inside <code>when</code>, which takes precedence over <code>beforeInput</code> and skips both prompt and node.",
     "Thêm <code>beforeAgent true</code> vào <code>when</code>, vì nó thắng <code>beforeInput</code> và bỏ qua cả hỏi duyệt lẫn xin máy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Declarative Pipeline evaluates a stage in fixed order (regardless of line order): <code>options</code>, then <code>input</code>, then stage <code>agent</code>, then <code>when</code>, then <code>steps</code>. Adding <code>beforeInput true</code> moves <code>when</code> ahead of <code>input</code> and also takes precedence over <code>beforeAgent</code>, whereas <code>beforeAgent true</code> alone still prompts for approval before evaluating <code>when</code>.",
   "gtVi": "Declarative Pipeline xử lý một stage theo thứ tự cố định (không phụ thuộc thứ tự viết dòng): <code>options</code>, rồi <code>input</code>, rồi <code>agent</code> của stage, rồi <code>when</code>, cuối cùng mới tới <code>steps</code>. Thêm <code>beforeInput true</code> kéo việc xét <code>when</code> lên trước cả <code>input</code> lẫn việc xin máy, còn chỉ viết <code>beforeAgent true</code> thì vẫn hỏi duyệt trước khi xét <code>when</code>."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-4-trigger",
   "en": "You configure a Git hook to notify Jenkins using the Git plugin endpoint:<pre><code>curl --get \"http://localhost:8080/git/notifyCommit\" \\\n  --data-urlencode \"url=https://gitlab.com/team/labflow.git\" \\\n  --data-urlencode \"token=$GIT_TOKEN_NOTIFY\"</code></pre>The repository URL and token are both exact matches, yet Jenkins responds that no jobs were triggered for the pipeline <code>labflow-test</code>. What is missing in the job?",
   "vi": "Bạn cấu hình Git hook gọi vào endpoint của Git plugin trên Jenkins:<pre><code>curl --get \"http://localhost:8080/git/notifyCommit\" \\\n  --data-urlencode \"url=https://gitlab.com/team/labflow.git\" \\\n  --data-urlencode \"token=$GIT_TOKEN_NOTIFY\"</code></pre>URL kho mã và token đều khớp chính xác, nhưng Jenkins trả lời không có job nào được kích cho pipeline <code>labflow-test</code>. Job này đang thiếu gì?",
   "pa": [
    [
     "SCM polling is not enabled on the job; add <code>triggers { pollSCM('') }</code> (and run once to register it) because <code>notifyCommit</code> only nudges jobs with polling enabled to check Git.",
     "Job chưa bật SCM polling; hãy thêm <code>triggers { pollSCM('') }</code> (và chạy một lượt để đăng ký) vì <code>notifyCommit</code> chỉ giục các job đã bật polling đi hỏi Git ngay."
    ],
    [
     "The Git plugin requires <code>triggers { cron('H/5 * * * *') }</code> alongside the webhook, because <code>notifyCommit</code> queues changes into the timer trigger table rather than starting an immediate check.",
     "Git plugin bắt buộc phải có <code>triggers { cron('H/5 * * * *') }</code> đi kèm webhook, vì <code>notifyCommit</code> chỉ xếp thay đổi vào bảng lịch hẹn thay vì giục kiểm tra ngay."
    ],
    [
     "The request used HTTP GET instead of POST; <code>/git/notifyCommit</code> ignores query parameters unless the repository URL and access token are sent as a JSON body with a GitHub signature header.",
     "Lệnh đã dùng HTTP GET thay vì POST; <code>/git/notifyCommit</code> bỏ qua tham số trên URL trừ khi URL kho mã và token được gửi trong thân JSON kèm header chữ ký kiểu GitHub."
    ],
    [
     "<code>/git/notifyCommit</code> only works with Multibranch Pipeline jobs using the GitLab Branch Source plugin; standard Pipeline jobs must use <code>/gitlab-webhook/post</code> instead.",
     "<code>/git/notifyCommit</code> chỉ chạy được với job Multibranch Pipeline dùng plugin GitLab Branch Source; job Pipeline thông thường bắt buộc phải gọi vào <code>/gitlab-webhook/post</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The Git plugin's <code>/git/notifyCommit</code> endpoint does not directly force a build—it tells matching jobs with Poll SCM enabled to poll Git immediately. Leaving the schedule empty with <code>triggers { pollSCM('') }</code> avoids periodic polling while letting <code>notifyCommit</code> trigger checks; <code>/gitlab-webhook/post</code> is a separate endpoint for GitLab Branch Source rather than a requirement for standard Git plugin jobs.",
   "gtVi": "Endpoint <code>/git/notifyCommit</code> của Git plugin không trực tiếp ép build mà chỉ giục các job có bật Poll SCM đi hỏi Git ngay lúc đó. Khai <code>triggers { pollSCM('') }</code> với chuỗi rỗng vừa không phải hỏi định kỳ theo giờ vừa nhận được cú giục từ <code>notifyCommit</code>; còn <code>/gitlab-webhook/post</code> là cửa riêng của plugin GitLab Branch Source chứ không phải điều kiện của Git plugin."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-5-post",
   "en": "A team writes its test stage as:<pre><code>stage('Test') {\n  steps {\n    sh './ci/test-report.sh'\n    junit 'reports/*.xml'\n  }\n}</code></pre>When a unit test fails, <code>test-report.sh</code> writes <code>reports/junit.xml</code> and exits with code 1. The build turns red as desired, but the build page shows no Test Result report at all. Why, and how should you fix it without breaking failure detection?",
   "vi": "Một đội viết stage kiểm thử như sau:<pre><code>stage('Test') {\n  steps {\n    sh './ci/test-report.sh'\n    junit 'reports/*.xml'\n  }\n}</code></pre>Khi có một unit test hỏng, <code>test-report.sh</code> vẫn ghi xong <code>reports/junit.xml</code> rồi thoát mã 1. Build đỏ đúng như mong muốn, nhưng trang build không hề có mục Test Result nào. Vì sao, và sửa thế nào để không làm mất khả năng báo đỏ?",
   "pa": [
    [
     "The failing <code>sh</code> step aborts <code>steps</code> before <code>junit</code> runs; move <code>junit 'reports/*.xml'</code> into the stage's <code>post { always { ... } }</code> block.",
     "Bước <code>sh</code> hỏng đã dừng khối <code>steps</code> trước khi <code>junit</code> kịp chạy; hãy chuyển <code>junit 'reports/*.xml'</code> vào khối <code>post { always { ... } }</code> của stage đó."
    ],
    [
     "Change the shell step to <code>sh './ci/test-report.sh || true'</code> and add <code>allowEmptyResults: true</code> to <code>junit</code> so both lines finish and the build stays red on test errors.",
     "Đổi bước shell thành <code>sh './ci/test-report.sh || true'</code> và thêm <code>allowEmptyResults: true</code> cho <code>junit</code> để cả hai dòng đều chạy và build vẫn đỏ khi có test hỏng."
    ],
    [
     "Move <code>junit 'reports/*.xml'</code> into the pipeline-level <code>post { cleanup { ... } }</code> block after <code>deleteDir()</code>, because Jenkins only publishes XML reports after all stages finish.",
     "Chuyển <code>junit 'reports/*.xml'</code> sang khối <code>post { cleanup { ... } }</code> ở cấp pipeline sau lệnh <code>deleteDir()</code>, vì Jenkins chỉ xuất báo cáo XML khi mọi stage đã xong."
    ],
    [
     "Replace <code>junit</code> with <code>archiveArtifacts artifacts: 'reports/*.xml'</code> inside <code>steps</code>, because <code>archiveArtifacts</code> automatically parses JUnit XML even after a failed shell command.",
     "Thay <code>junit</code> bằng <code>archiveArtifacts artifacts: 'reports/*.xml'</code> ngay trong <code>steps</code>, vì <code>archiveArtifacts</code> tự đọc JUnit XML kể cả khi lệnh shell phía trước đã hỏng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a step inside <code>steps</code> fails with a non-zero exit code, Jenkins skips the remaining lines in that <code>steps</code> block, so <code>junit</code> is never called precisely when you need the failure report most. Placing <code>junit</code> inside the stage's <code>post { always }</code> ensures it always collects the XML report while the failed <code>sh</code> keeps the build red; adding <code>|| true</code> would turn the build UNSTABLE instead of FAILURE and also hide non-test crashes.",
   "gtVi": "Khi một lệnh trong <code>steps</code> thoát mã khác 0, Jenkins bỏ qua mọi bước đứng sau nó trong khối <code>steps</code>, nên <code>junit</code> không bao giờ chạy đúng lúc bạn cần xem test nào hỏng. Đặt <code>junit</code> trong <code>post { always }</code> của stage giúp luôn thu được báo cáo XML trong khi lệnh <code>sh</code> hỏng vẫn giữ build đỏ; còn thêm <code>|| true</code> sẽ khiến build chỉ vàng (UNSTABLE) và nuốt cả lỗi sập script ngoài test."
  },
  {
   "ch": 2,
   "nguon": "jgc-2-6-groovy",
   "en": "A Jenkinsfile crashes right at <code>sh 'npm ci'</code> with <code>java.io.NotSerializableException: java.util.regex.Matcher</code>:<pre><code>script {\n  def text = readFile('package.json')\n  def m = (text =~ /\"version\":\\s*\"([0-9.]+)\"/)\n  def ver = m[0][1]\n  sh 'npm ci'\n  env.IMAGE_TAG = \"${ver}-${env.BUILD_NUMBER}\"\n}</code></pre>Why does this error happen, and what is the cleanest fix?",
   "vi": "Một Jenkinsfile bị sập ngay tại dòng <code>sh 'npm ci'</code> với lỗi <code>java.io.NotSerializableException: java.util.regex.Matcher</code>:<pre><code>script {\n  def text = readFile('package.json')\n  def m = (text =~ /\"version\":\\s*\"([0-9.]+)\"/)\n  def ver = m[0][1]\n  sh 'npm ci'\n  env.IMAGE_TAG = \"${ver}-${env.BUILD_NUMBER}\"\n}</code></pre>Vì sao xảy ra lỗi này, và cách sửa chuẩn nhất là gì?",
   "pa": [
    [
     "CPS checkpoints local variables across <code>sh</code>, and <code>Matcher</code> is not serializable; parse JSON on the agent (or via <code>readJSON</code>) or isolate regex in <code>@NonCPS</code>.",
     "CPS phải lưu biến cục bộ qua <code>sh</code> mà <code>Matcher</code> không tuần tự hoá được; hãy đọc JSON trên agent (hoặc <code>readJSON</code>) hoặc gói regex trong <code>@NonCPS</code>."
    ],
    [
     "The Groovy sandbox blocks <code>java.util.regex.Matcher</code> by default; approve its signature in Manage Jenkins → In-process Script Approval so CPS can persist it across <code>sh</code> steps.",
     "Groovy sandbox mặc định chặn lớp <code>java.util.regex.Matcher</code>; hãy duyệt chữ ký của lớp này trong Manage Jenkins → In-process Script Approval để CPS lưu được nó qua bước <code>sh</code>."
    ],
    [
     "Move the entire <code>script</code> logic—including <code>sh 'npm ci'</code>—into a single <code>@NonCPS</code> method so Jenkins skips serialization while executing both the regex and the shell command.",
     "Chuyển toàn bộ đoạn <code>script</code>—kể cả dòng <code>sh 'npm ci'</code>—vào một hàm gắn <code>@NonCPS</code> để Jenkins bỏ qua bước tuần tự hoá khi chạy cả regex lẫn lệnh shell."
    ],
    [
     "Switch the job's Pipeline Speed/Durability setting to <code>PERFORMANCE_OPTIMIZED</code>, which disables CPS serialization requirements so non-serializable objects can safely remain live across steps.",
     "Đổi chế độ Durability của job sang <code>PERFORMANCE_OPTIMIZED</code> để tắt yêu cầu tuần tự hoá của CPS, nhờ đó các đối tượng không ghi ra đĩa được vẫn sống an toàn qua mọi bước."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Jenkins transforms Groovy pipelines with CPS so it can checkpoint local variables to <code>program.dat</code> at asynchronous steps like <code>sh</code>, and <code>java.util.regex.Matcher</code> cannot be serialized. Moving JSON parsing onto the agent (or isolating the regex in a pure <code>@NonCPS</code> function that returns a plain string) solves it cleanly; calling <code>sh</code> inside <code>@NonCPS</code> breaks CPS execution, and <code>PERFORMANCE_OPTIMIZED</code> is explicitly discouraged as a workaround.",
   "gtVi": "Jenkins biến đổi pipeline Groovy theo CPS để lưu biến cục bộ vào <code>program.dat</code> mỗi khi tới bước bất đồng bộ như <code>sh</code>, mà <code>java.util.regex.Matcher</code> không tuần tự hoá được. Đẩy việc đọc JSON ra script chạy trên agent (hoặc gói regex trong hàm <code>@NonCPS</code> thuần chỉ trả chuỗi) là cách sửa gọn sạch; gọi <code>sh</code> bên trong <code>@NonCPS</code> sẽ phạm luật CPS, còn đổi sang <code>PERFORMANCE_OPTIMIZED</code> bị tài liệu khuyên không dùng để né lỗi."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-1-docker-agent",
   "en": "Your Jenkins SSH agent runs inside a container and connects over TLS (<code>DOCKER_HOST=tcp://docker:2376</code>) to a separate <code>docker:29.10.1-dind</code> container. When a pipeline runs <code>agent { docker { image 'node:22-bookworm-slim'; label 'linux' } }</code>, it fails with <code>cannot create .../workspace/labflow@tmp/durable-.../pid: Directory nonexistent</code>. What causes this, and how do you fix it?",
   "vi": "SSH agent của Jenkins chạy trong một container và gọi qua TLS (<code>DOCKER_HOST=tcp://docker:2376</code>) tới một container <code>docker:29.10.1-dind</code> riêng. Khi pipeline chạy <code>agent { docker { image 'node:22-bookworm-slim'; label 'linux' } }</code>, build hỏng với lỗi <code>cannot create .../workspace/labflow@tmp/durable-.../pid: Directory nonexistent</code>. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "<code>dind</code> does not share the agent's filesystem, so <code>-v ws:ws</code> resolves on <code>dind</code>; mount one shared named volume at the same workspace path in both containers.",
     "<code>dind</code> không thấy đĩa của agent nên <code>-v ws:ws</code> trỏ nhầm vào <code>dind</code>; gắn chung một named volume vào đúng đường dẫn workspace ở cả hai."
    ],
    [
     "Docker Pipeline requires <code>args '--privileged -u root'</code> whenever talking to a remote TLS daemon so the build container can create the <code>@tmp</code> directory on the host.",
     "Plugin Docker Pipeline đòi <code>args '--privileged -u root'</code> mỗi khi nối qua daemon TLS từ xa để container build tạo được thư mục <code>@tmp</code> trên máy chủ."
    ],
    [
     "Setting <code>DOCKER_TLS_VERIFY=\"1\"</code> blocks Docker Pipeline from passing <code>--volumes-from</code>; turn off TLS verification so the <code>dind</code> daemon can inspect the agent container.",
     "Đặt <code>DOCKER_TLS_VERIFY=\"1\"</code> ngăn Docker Pipeline dùng <code>--volumes-from</code>; hãy tắt kiểm tra TLS để daemon <code>dind</code> nhìn thấy container agent."
    ],
    [
     "Add <code>reuseNode true</code> inside the top-level <code>agent { docker }</code> block so Jenkins mounts the controller's <code>JENKINS_HOME</code> directory into <code>dind</code> automatically.",
     "Thêm <code>reuseNode true</code> vào khối <code>agent { docker }</code> ở đầu pipeline để Jenkins tự gắn thư mục <code>JENKINS_HOME</code> của controller sang cho <code>dind</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When the agent container uses a separate <code>dind</code> daemon, that daemon does not know the agent container and cannot use <code>--volumes-from</code>, so Docker Pipeline falls back to <code>-v &lt;ws&gt;:&lt;ws&gt;</code> evaluated on <code>dind</code>'s own filesystem. Mounting a shared named volume at the same path (such as <code>/home/jenkins/agent</code>) in both <code>agent</code> and <code>dind</code> ensures both see the exact same workspace; turning off TLS or adding <code>--privileged</code> does not make the filesystems match.",
   "gtVi": "Khi container agent dùng một daemon <code>dind</code> riêng, <code>dind</code> không biết container agent nên không dùng được <code>--volumes-from</code> mà rơi về <code>-v &lt;ws&gt;:&lt;ws&gt;</code> tính trên hệ tệp của chính <code>dind</code>. Gắn chung một named volume vào đúng cùng đường dẫn (như <code>/home/jenkins/agent</code>) ở cả <code>agent</code> và <code>dind</code> giúp hai bên thấy cùng workspace; tắt TLS hay thêm <code>--privileged</code> đều không nối hai hệ tệp lại được."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-2-k8s-agent",
   "en": "To let Jenkins spawn Kubernetes agent pods in namespace <code>jenkins-agents</code>, an engineer creates the <code>jenkins</code> ServiceAccount (bound to a Role with <code>pods</code>, <code>pods/exec</code>, and <code>secrets</code> permissions) inside that same <code>jenkins-agents</code> namespace. They argue it is safe because every repo's <code>ci/pod.yaml</code> sets <code>automountServiceAccountToken: false</code> and the namespace enforces Pod Security <code>baseline</code>. Why is this still unsafe, and how should you fix it?",
   "vi": "Để Jenkins tạo pod agent trên Kubernetes trong namespace <code>jenkins-agents</code>, một kỹ sư tạo luôn ServiceAccount <code>jenkins</code> (gắn Role có quyền <code>pods</code>, <code>pods/exec</code> và <code>secrets</code>) ngay trong cùng namespace <code>jenkins-agents</code>. Họ cho là an toàn vì <code>ci/pod.yaml</code> của các repo đều ghi <code>automountServiceAccountToken: false</code> và namespace bật Pod Security mức <code>baseline</code>. Vì sao vẫn nguy hiểm và sửa thế nào?",
   "pa": [
    [
     "Anyone editing <code>ci/pod.yaml</code> can set <code>serviceAccountName: jenkins</code> and mount its token (allowed by <code>baseline</code>); move the ServiceAccount to a separate namespace.",
     "Ai sửa được <code>ci/pod.yaml</code> đều gán lại <code>serviceAccountName: jenkins</code> để lấy token (<code>baseline</code> không cấm); hãy dời ServiceAccount sang namespace riêng."
    ],
    [
     "Pod Security <code>baseline</code> re-enables <code>automountServiceAccountToken</code> on <code>jnlp</code>; change the namespace policy to <code>privileged</code> instead.",
     "Pod Security <code>baseline</code> tự bật lại <code>automountServiceAccountToken</code> trên <code>jnlp</code>; hãy đổi chính sách namespace sang <code>privileged</code>."
    ],
    [
     "Kubernetes injects the <code>jenkins</code> token into every pod across all namespaces; remove <code>pods/exec</code> from the Role to stop command execution.",
     "Kubernetes tự gắn token của <code>jenkins</code> vào mọi pod ở mọi namespace; hãy gỡ quyền <code>pods/exec</code> khỏi Role để chặn chạy lệnh."
    ],
    [
     "Setting <code>automountServiceAccountToken: false</code> breaks <code>jnlp</code> WebSocket connections; keep the account here and add a <code>LimitRange</code>.",
     "Đặt <code>automountServiceAccountToken: false</code> làm hỏng kết nối WebSocket của <code>jnlp</code>; hãy giữ nguyên tài khoản và thêm <code>LimitRange</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A pod can only attach a ServiceAccount in its own namespace, and <code>baseline</code> Pod Security does not forbid specifying <code>serviceAccountName: jenkins</code> or enabling token automount inside <code>ci/pod.yaml</code>. Moving the <code>jenkins</code> ServiceAccount into a separate namespace (while keeping the Role and RoleBinding in <code>jenkins-agents</code>) prevents agent pods from borrowing it, and keeping app Secrets out of <code>jenkins-agents</code> stops pods from mounting them directly.",
   "gtVi": "Một pod chỉ dùng được ServiceAccount cùng namespace với nó, và Pod Security mức <code>baseline</code> không cấm người sửa <code>ci/pod.yaml</code> ghi thêm <code>serviceAccountName: jenkins</code> cùng <code>automountServiceAccountToken: true</code>. Đặt ServiceAccount <code>jenkins</code> ở namespace riêng (còn Role và RoleBinding đặt ở <code>jenkins-agents</code>) khiến pod agent không mượn được tài khoản đó, đồng thời không cất Secret của app trong <code>jenkins-agents</code> để pod không mount thẳng được."
  },
  {
   "ch": 3,
   "nguon": "jgc-3-3-bao-mat-agent",
   "en": "To restrict outbound traffic from untrusted PR builds on Kubernetes, you apply this policy in namespace <code>jenkins-agents</code>:<pre><code>apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: deny-all-egress\n  namespace: jenkins-agents\nspec:\n  podSelector: {}\n  policyTypes: [Egress]</code></pre>Which <b>TWO</b> statements are accurate? (Choose TWO)",
   "vi": "Để chặn chiều mạng đi ra của các build PR không tin cậy trên Kubernetes, bạn áp chính sách sau vào namespace <code>jenkins-agents</code>:<pre><code>apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: deny-all-egress\n  namespace: jenkins-agents\nspec:\n  podSelector: {}\n  policyTypes: [Egress]</code></pre><b>HAI</b> nhận định nào dưới đây đúng? (Chọn HAI)",
   "pa": [
    [
     "You must add explicit allow rules for DNS (UDP/TCP port 53) and the Jenkins controller endpoint, or agent pods will fail to resolve names and connect back.",
     "Bạn phải thêm luật cho phép rõ ràng cho DNS (cổng 53 UDP/TCP) và địa chỉ controller Jenkins, nếu không pod agent sẽ không phân giải được tên miền và không nối về được."
    ],
    [
     "If the cluster network plugin does not support <code>NetworkPolicy</code>, applying this YAML succeeds silently with no effect, so you must test both a blocked URL and the allowed Jenkins URL from a pod.",
     "Nếu plugin mạng của cụm không hỗ trợ <code>NetworkPolicy</code>, lệnh apply vẫn thành công mà không chặn gì, nên phải thử từ một pod để thấy đích lạ bị chặn và Jenkins vẫn tới được."
    ],
    [
     "Because <code>egress:</code> is omitted, Kubernetes allows all outbound traffic by default until you add explicit <code>deny</code> rules for unwanted hosts.",
     "Vì bỏ trống mục <code>egress:</code>, Kubernetes mặc định cho phép mọi kết nối đi ra cho tới khi bạn liệt kê rõ từng luật <code>deny</code> cho đích bị cấm."
    ],
    [
     "Once an egress allowlist permits only your Git host and package registry, it is safe to inject production deploy credentials into untrusted PR builds.",
     "Một khi danh sách cho phép chiều ra chỉ mở đúng máy chủ Git và kho gói, bạn có thể cấp an toàn credential deploy production cho build PR không tin cậy."
    ],
    [
     "Jenkins's built-in <code>Agent → Controller Access Control</code> enforces this <code>NetworkPolicy</code> automatically even on clusters whose network plugin ignores Kubernetes policies.",
     "Cơ chế <code>Agent → Controller Access Control</code> có sẵn của Jenkins sẽ tự thực thi <code>NetworkPolicy</code> này ngay cả khi plugin mạng của cụm bỏ qua chính sách Kubernetes."
    ]
   ],
   "so_dung": 2,
   "gtEn": "A <code>NetworkPolicy</code> with <code>policyTypes: [Egress]</code> and no <code>egress:</code> rules denies all outbound traffic, including DNS and the connection back to Jenkins, so those paths must be opened explicitly. In addition, enforcement depends on the cluster's CNI plugin, so verification requires testing both a blocked external URL and an allowed destination; even with an allowlist, untrusted builds must never hold production secrets because data can still leak through allowed endpoints or DNS.",
   "gtVi": "Một <code>NetworkPolicy</code> khai <code>policyTypes: [Egress]</code> mà không có mục <code>egress:</code> sẽ chặn toàn bộ chiều ra, gồm cả DNS và đường nối về Jenkins, nên bắt buộc phải mở rõ hai đường đó. Ngoài ra, hiệu lực phụ thuộc vào plugin mạng của cụm nên phải thử thật trên một pod để xác nhận đích lạ bị chặn còn đích được phép vẫn thông; kể cả đã có allowlist, build không tin cậy vẫn tuyệt đối không được cầm bí mật production vì dữ liệu vẫn có thể rò qua đích được phép hoặc DNS."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-1-neu-da-hoc",
   "en": "Fourteen repositories reference credential ID <code>labflow-registry</code> in their <code>Jenkinsfile</code>s, and its token expires tonight. Separately, you want to rename an old auto-generated UUID credential ID (<code>9a4f-...</code>) to <code>labflow-sonar</code>. Which statement correctly describes how Jenkins handles both tasks?",
   "vi": "Mười bốn kho mã đang gọi credential ID <code>labflow-registry</code> trong <code>Jenkinsfile</code>, và token đó sắp hết hạn tối nay. Cùng lúc, bạn muốn đổi một credential ID cũ dạng UUID sinh tự động (<code>9a4f-...</code>) sang tên <code>labflow-sonar</code>. Nhận định nào mô tả đúng cách Jenkins xử lý hai việc này?",
   "pa": [
    [
     "Update the value inside <code>labflow-registry</code> keeping its ID so all 14 jobs auto-update; create a new credential for <code>labflow-sonar</code> since IDs cannot be renamed.",
     "Cập nhật giá trị ngay trong <code>labflow-registry</code> và giữ ID để 14 job tự nhận; tạo credential mới mang ID <code>labflow-sonar</code> vì ID cũ không đổi tên được."
    ],
    [
     "Rename <code>9a4f-...</code> in place to <code>labflow-sonar</code> so Jenkins auto-rewrites referencing pipelines, and create a new ID for <code>labflow-registry</code> because Jenkins locks secret values as read-only once saved.",
     "Đổi tên trực tiếp <code>9a4f-...</code> thành <code>labflow-sonar</code> để Jenkins tự sửa các pipeline đang gọi, và phải tạo ID mới cho <code>labflow-registry</code> vì Jenkins khoá giá trị bí mật chỉ đọc sau khi lưu."
    ],
    [
     "Leave the ID field blank when recreating <code>labflow-sonar</code> and put <code>labflow-sonar</code> in the Description field, because <code>withCredentials</code> matches credentials by Description whenever ID is omitted.",
     "Để trống ô ID khi tạo lại <code>labflow-sonar</code> và gõ <code>labflow-sonar</code> vào ô Description, vì bước <code>withCredentials</code> sẽ dò theo ô Description mỗi khi bỏ trống ID."
    ],
    [
     "Edit <code>credentials.xml</code> on the controller to swap both the token and the UUID ID in plaintext, because Jenkins forbids modifying credentials through the web UI after any build has used them.",
     "Sửa trực tiếp tệp <code>credentials.xml</code> trên controller để thay cả token lẫn UUID ở dạng chữ thường, vì Jenkins cấm sửa credential trên giao diện web sau khi đã có build dùng tới nó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "One main benefit of referencing credentials by ID is in-place rotation: updating the secret value inside <code>labflow-registry</code> lets all 14 pipelines use the new token without touching any <code>Jenkinsfile</code>. Conversely, a credential's ID is immutable once created (and leaving it blank generates another unreadable UUID rather than matching Description), so replacing <code>9a4f-...</code> requires creating a new credential with ID <code>labflow-sonar</code> and updating callers.",
   "gtVi": "Lợi ích lớn của việc gọi credential theo ID là xoay khoá tại chỗ: cập nhật giá trị mới trong <code>labflow-registry</code> và giữ nguyên ID thì cả 14 pipeline tự nhận mà không phải sửa <code>Jenkinsfile</code> nào. Ngược lại, ID đã đặt không đổi tên được (và để trống ô ID sẽ sinh thêm một chuỗi UUID ngẫu nhiên chứ không dò theo Description), nên muốn đổi <code>9a4f-...</code> phải tạo credential mới mang ID <code>labflow-sonar</code> rồi sửa các chỗ gọi."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-2-credentials",
   "en": "A Jenkinsfile deploys using a Secret file credential:<pre><code>dir('deploy') {\n  withCredentials([file(credentialsId: 'app-env', variable: 'ENV_FILE')]) {\n    sh 'cp \"$ENV_FILE\" .env &amp;&amp; ./run-deploy.sh'\n  }\n}</code></pre>The developer assumes no secret remains on disk afterward because Jenkins automatically cleans up <code>withCredentials</code> files. What are the real security flaws here?",
   "vi": "Một Jenkinsfile dùng credential kiểu Secret file để deploy:<pre><code>dir('deploy') {\n  withCredentials([file(credentialsId: 'app-env', variable: 'ENV_FILE')]) {\n    sh 'cp \"$ENV_FILE\" .env &amp;&amp; ./run-deploy.sh'\n  }\n}</code></pre>Người viết cho rằng sau khối đó không còn bí mật nào trên đĩa vì Jenkins tự xoá tệp của <code>withCredentials</code>. Những lỗ hổng thật sự ở đoạn mã này là gì?",
   "pa": [
    [
     "Jenkins deletes only its own temp file—not your <code>deploy/.env</code> copy; also wrap <code>dir()</code> inside <code>withCredentials</code> and read <code>\"$ENV_FILE\"</code> directly.",
     "Jenkins chỉ xoá tệp tạm của nó chứ không xoá bản sao <code>deploy/.env</code>; hãy bọc <code>dir()</code> trong <code>withCredentials</code> và đọc thẳng <code>\"$ENV_FILE\"</code>."
    ],
    [
     "Secret file credentials stay on disk until the controller restarts; switch Kind to <code>Secret text</code> so <code>.env</code> lines live only in RAM.",
     "Tệp của Secret file chỉ bị xoá khi khởi động lại controller; hãy đổi Kind sang <code>Secret text</code> để các dòng <code>.env</code> chỉ nằm trong RAM."
    ],
    [
     "Writing <code>\"$ENV_FILE\"</code> in single-quoted <code>sh</code> lets Groovy interpolate the file contents; switch the outer quotes to double quotes.",
     "Viết <code>\"$ENV_FILE\"</code> trong <code>sh</code> nháy đơn làm Groovy nội suy cả nội dung tệp; hãy đổi cặp nháy ngoài sang nháy kép cho an toàn."
    ],
    [
     "<code>withCredentials</code> cannot be used with <code>dir()</code> unless the credential uses <code>System</code> scope, since <code>Global</code> fails in subfolders.",
     "<code>withCredentials</code> không đi cùng <code>dir()</code> được trừ khi đổi sang phạm vi <code>System</code>, vì <code>Global</code> không đọc được ở thư mục con."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>withCredentials</code> exits, Jenkins removes only the temporary credential file it created—not files your own commands copied into the workspace like <code>deploy/.env</code>. Moreover, Credentials Binding warns against calling <code>withCredentials</code> inside <code>dir()</code> because the temp file can land inside a workspace path visible in the UI; keeping <code>withCredentials</code> outside <code>dir()</code> and passing <code>\"$ENV_FILE\"</code> directly avoids both leaks, whereas putting a multi-line <code>.env</code> in <code>Secret text</code> is an antipattern.",
   "gtVi": "Khi ra khỏi <code>withCredentials</code>, Jenkins chỉ xoá đúng tệp tạm nó tạo ra chứ không biết để xoá bản sao <code>deploy/.env</code> mà lệnh của bạn vừa chép vào workspace. Tài liệu Credentials Binding cũng cảnh báo đặt <code>withCredentials</code> bên trong <code>dir()</code> có thể làm tệp bí mật rơi vào vùng workspace xem được trên giao diện; hãy để <code>withCredentials</code> ở ngoài <code>dir()</code> và dùng thẳng <code>\"$ENV_FILE\"</code>, còn dán tệp nhiều dòng vào <code>Secret text</code> là lỗi chọn sai loại."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-3-ro-ri",
   "en": "During debugging, a pipeline prints the full SSH private key stored in credential <code>labflow-vps-key</code> into Console Output. To respond quickly, an engineer deletes <code>labflow-vps-key</code> in Jenkins, generates a new key pair, adds the new private key under the same ID, and deletes the build log. What critical step is still missing?",
   "vi": "Lúc gỡ lỗi, một pipeline lỡ in nguyên khoá riêng SSH của credential <code>labflow-vps-key</code> ra Console Output. Để xử lý nhanh, kỹ sư xoá <code>labflow-vps-key</code> trong Jenkins, tạo cặp khoá mới, nạp khoá riêng mới vào đúng ID đó và xoá log build. Bước sống còn nào vẫn còn thiếu?",
   "pa": [
    [
     "Removing the leaked public key from <code>authorized_keys</code> on every target VPS, because deleting the Jenkins credential and log never blocks the copied old key.",
     "Gỡ khoá công khai đã lộ khỏi <code>authorized_keys</code> trên mọi máy đích, vì xoá credential và log ở Jenkins không chặn được kẻ giữ bản sao khoá cũ đăng nhập."
    ],
    [
     "Changing the credential ID to a new name, since reusing <code>labflow-vps-key</code> keeps serving the old key cached in <code>hudson.util.Secret</code>.",
     "Đổi ID credential sang tên mới, vì dùng lại <code>labflow-vps-key</code> khiến Jenkins trả về khoá cũ còn đệm trong <code>hudson.util.Secret</code>."
    ],
    [
     "Enabling <code>UNSAFE_GROOVY_INTERPOLATION=fail</code> first, since Jenkins does not revoke active SSH keys on remote servers while in <code>warn</code> mode.",
     "Bật <code>UNSAFE_GROOVY_INTERPOLATION=fail</code> trước, vì Jenkins không thu hồi khoá SSH đang chạy trên máy đích khi còn ở chế độ <code>warn</code>."
    ],
    [
     "Recreating <code>secrets/master.key</code> immediately, since a leaked SSH key also exposes the AES key protecting every entry in <code>credentials.xml</code>.",
     "Tạo lại <code>secrets/master.key</code> ngay, vì khoá SSH bị lộ cũng làm lộ luôn khoá AES đang bảo vệ mọi mục trong <code>credentials.xml</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Revoking a leaked SSH key happens on the target servers, not inside Jenkins: until the old public key is removed from <code>authorized_keys</code> on every VPS that accepted it, anyone who copied the private key can still SSH in. Reusing the credential ID in Jenkins is normal and immediately serves the new key, and a log leak of one SSH key does not by itself compromise <code>master.key</code>.",
   "gtVi": "Thu hồi một khoá SSH bị lộ phải làm ở các máy chủ đích chứ không chỉ ở Jenkins: chừng nào khoá công khai cũ chưa bị gỡ khỏi <code>authorized_keys</code> trên mọi VPS nhận nó, kẻ chép được khoá riêng cũ vẫn SSH vào được. Giữ nguyên ID trong Jenkins để nạp khoá mới là cách làm chuẩn, và một khoá SSH lọt log tự nó không làm lộ <code>master.key</code>."
  },
  {
   "ch": 4,
   "nguon": "jgc-4-4-ben-ngoai",
   "en": "Your company already authenticates GitLab CI jobs to HashiCorp Vault via mount <code>auth/jwt</code> (<code>bound_issuer=\"https://gitlab.com\"</code>, role checking <code>project_id</code> and <code>ref_protected</code>). Another team installs the OpenID Connect Provider plugin on Jenkins and wants Jenkins builds to fetch staging secrets from the same Vault using OIDC. What must the Vault administrator configure?",
   "vi": "Công ty bạn đã cho job GitLab CI đăng nhập HashiCorp Vault qua mount <code>auth/jwt</code> (<code>bound_issuer=\"https://gitlab.com\"</code>, vai trò kiểm <code>project_id</code> và <code>ref_protected</code>). Đội khác vừa cài plugin OpenID Connect Provider trên Jenkins và muốn build Jenkins cũng lấy bí mật staging từ cùng Vault bằng OIDC. Quản trị viên Vault cần cấu hình gì?",
   "pa": [
    [
     "Enable a separate JWT auth mount (such as <code>auth/jwt-jenkins</code>) pointing to Jenkins's issuer and discovery URL, and create a dedicated Vault role pinning Jenkins's token claims such as <code>sub</code> (the job URL).",
     "Bật một JWT auth mount riêng (như <code>auth/jwt-jenkins</code>) trỏ tới issuer và discovery URL của Jenkins, rồi tạo vai trò Vault riêng ghim các claim của Jenkins như <code>sub</code> (URL của job)."
    ],
    [
     "Add Jenkins's issuer URL as a second entry inside the existing <code>auth/jwt</code> mount and reuse the existing GitLab role, because both platforms sign RS256 tokens with identical <code>project_id</code> and <code>ref_protected</code> claims.",
     "Thêm địa chỉ issuer của Jenkins làm mục thứ hai ngay trong mount <code>auth/jwt</code> cũ và dùng chung vai trò của GitLab, vì cả hai nền đều ký token RS256 với đúng hai claim <code>project_id</code> và <code>ref_protected</code>."
    ],
    [
     "Leave <code>bound_issuer</code> blank on <code>auth/jwt</code> so Vault accepts any valid RS256 JWT from either GitLab or Jenkins, then restrict access solely by checking <code>bound_audiences</code> in the shared role.",
     "Để trống <code>bound_issuer</code> trên <code>auth/jwt</code> để Vault chấp nhận mọi JWT ký RS256 hợp lệ từ cả GitLab lẫn Jenkins, rồi chỉ cần kiểm <code>bound_audiences</code> trong vai trò dùng chung."
    ],
    [
     "Switch the existing <code>auth/jwt</code> mount to <code>approle</code> so Jenkins can pass its OIDC token in the <code>secret_id</code> field without creating a new mount or role in Vault.",
     "Đổi mount <code>auth/jwt</code> hiện có sang <code>approle</code> để Jenkins truyền OIDC token vào trường <code>secret_id</code> mà không phải tạo thêm mount hay vai trò mới trong Vault."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Each Vault JWT auth mount holds a single <code>oidc_discovery_url</code> and <code>bound_issuer</code>, so Jenkins (which has its own issuer and signing keys) requires a separate mount such as <code>auth/jwt-jenkins</code>. In addition, Jenkins OIDC tokens identify the job via <code>sub</code> (defaulting to the job URL) rather than GitLab's <code>project_id</code> and <code>ref_protected</code> claims, so reusing the GitLab role would either fail or leave claims unchecked.",
   "gtVi": "Mỗi JWT auth mount trong Vault chỉ giữ một nguồn khoá <code>oidc_discovery_url</code> và một <code>bound_issuer</code>, nên Jenkins (có bên phát hành và bộ khoá riêng) cần một mount riêng như <code>auth/jwt-jenkins</code>. Hơn nữa, token OIDC của Jenkins nhận diện job qua claim <code>sub</code> (mặc định là URL của job) chứ không có <code>project_id</code> hay <code>ref_protected</code> như GitLab, nên dùng chung vai trò cũ sẽ không khớp."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-1-shared-library",
   "en": "A production Jenkinsfile loads a shared library with <code>@Library('labflow-lib@v1.0.0') _</code>. A teammate claims that because it pins a version tag instead of <code>@main</code>, the library code executed during production deploys can never change without editing the Jenkinsfile. What is wrong with that assumption, and how do you harden it?",
   "vi": "Một Jenkinsfile production nạp shared library bằng dòng <code>@Library('labflow-lib@v1.0.0') _</code>. Một đồng nghiệp khẳng định vì đã ghim tag phiên bản thay vì <code>@main</code>, mã thư viện chạy lúc deploy production không bao giờ đổi được nếu không sửa Jenkinsfile. Chỗ nào trong nhận định đó chưa chặt, và làm sao siết thêm?",
   "pa": [
    [
     "Unprotected tags can be moved via <code>git tag -f</code>; protect release tags in Git, never move published tags, and pin a 40-char commit SHA for sensitive prod deploys.",
     "Tag chưa bảo vệ vẫn dời được bằng <code>git tag -f</code>; hãy khoá bảo vệ tag, không dời tag đã phát hành và ghim đủ 40 ký tự commit SHA cho deploy nhạy cảm."
    ],
    [
     "Jenkins always ignores the <code>@v1.0.0</code> suffix whenever <code>defaultVersion</code> is configured globally; you must replace <code>@Library</code> with the dynamic <code>library</code> step so Jenkins honors the tag.",
     "Jenkins luôn bỏ qua hậu tố <code>@v1.0.0</code> mỗi khi có cấu hình <code>defaultVersion</code> ở cấp toàn cục; phải đổi <code>@Library</code> sang bước nạp động <code>library</code> thì Jenkins mới tôn trọng tag."
    ],
    [
     "Tag pinning applies only to classes imported from <code>src/</code>, while scripts in <code>vars/</code> always run from <code>main</code>; move all deployment steps into <code>src/</code> so <code>@v1.0.0</code> locks them.",
     "Ghim theo tag chỉ áp dụng cho lớp import từ <code>src/</code>, còn bước viết trong <code>vars/</code> lúc nào cũng chạy bản ở <code>main</code>; hãy dời mọi bước deploy vào <code>src/</code> để <code>@v1.0.0</code> khoá được chúng."
    ],
    [
     "Untrusted libraries ignore version tags to stay compatible with the Groovy sandbox; register <code>labflow-lib</code> under <code>globalLibraries</code> (trusted) so <code>@v1.0.0</code> becomes immutable.",
     "Thư viện untrusted tự bỏ qua tag phiên bản để khớp với Groovy sandbox; hãy chuyển <code>labflow-lib</code> sang <code>globalLibraries</code> (trusted) để <code>@v1.0.0</code> không thể thay đổi được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Git, a tag is a movable pointer unless the Git server protects it: someone with push rights can force-update <code>v1.0.0</code> to a breaking or malicious commit without touching the caller's <code>Jenkinsfile</code>. Protecting tags, never moving published releases, and pinning the immutable 40-character commit SHA for high-sensitivity pipelines closes this gap; moving a repo to trusted <code>globalLibraries</code> actually removes the sandbox and increases risk.",
   "gtVi": "Trong Git, tag vẫn là con trỏ dời được nếu máy chủ Git chưa khoá: người có quyền đẩy có thể chạy <code>git tag -f</code> trỏ <code>v1.0.0</code> sang commit phá vỡ hoặc mã độc mà <code>Jenkinsfile</code> bên gọi không đổi một dòng nào. Khoá bảo vệ tag, không dời tag đã phát hành và ghim đủ 40 ký tự commit SHA cho pipeline nhạy cảm mới chặn được đường này; chuyển sang <code>globalLibraries</code> (trusted) ngược lại còn gỡ bỏ sandbox và tăng rủi ro."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-2-jcasc",
   "en": "Your Jenkins seed job runs:<pre><code>jobDsl targets: 'jobs/*.groovy',\n       removedJobAction: 'DISABLE',\n       removedViewAction: 'IGNORE'</code></pre>You add a new service <code>labflow-billing</code> to <code>jobs/services.groovy</code>, merge the MR, and run the seed job—yet it fails with a script approval error and creates nothing. Why, and what happens if you later remove an old service from that list?",
   "vi": "Seed job trên Jenkins của bạn chạy bước sau:<pre><code>jobDsl targets: 'jobs/*.groovy',\n       removedJobAction: 'DISABLE',\n       removedViewAction: 'IGNORE'</code></pre>Bạn thêm dịch vụ mới <code>labflow-billing</code> vào <code>jobs/services.groovy</code>, merge MR rồi chạy seed job—nhưng build đỏ vì lỗi duyệt script và không tạo job nào. Vì sao, và chuyện gì xảy ra nếu sau này bạn xoá tên một dịch vụ cũ khỏi danh sách?",
   "pa": [
    [
     "Without <code>sandbox: true</code>, Script Security approves exact script text, so any edit needs admin re-approval; removing a service later disables it while keeping history.",
     "Không bật <code>sandbox: true</code> thì mọi lần sửa script đều cần admin duyệt lại theo đúng nội dung; bỏ dịch vụ sau này sẽ tắt (disable) job nhưng vẫn giữ lịch sử."
    ],
    [
     "Adding <code>sandbox: true</code> alone lets any Job DSL edit run immediately with no extra setup; removing a service with <code>removedJobAction: 'DISABLE'</code> deletes both the job configuration and its archived artifacts.",
     "Chỉ cần thêm <code>sandbox: true</code> là mọi sửa đổi Job DSL chạy được ngay mà không cần cấu hình thêm gì; còn bỏ dịch vụ với <code>removedJobAction: 'DISABLE'</code> sẽ xoá cả cấu hình job lẫn artifact đã lưu."
    ],
    [
     "Job DSL scripts from Git only apply during a JCasC reload at controller startup, so manual runs are blocked; removing a service later leaves the old job enabled because <code>DISABLE</code> only affects views.",
     "Script Job DSL lấy từ Git chỉ chạy được trong lúc JCasC nạp khi controller khởi động nên chạy tay sẽ bị chặn; bỏ tên dịch vụ sau này vẫn để nguyên job cũ hoạt động vì <code>DISABLE</code> chỉ tác động lên view."
    ],
    [
     "Script Security rejects the file because <code>jobs/services.groovy</code> is outside the <code>vars/</code> directory; removing a service later permanently deletes the job unless <code>removedViewAction</code> is also set to <code>DISABLE</code>.",
     "Script Security từ chối tệp vì <code>jobs/services.groovy</code> nằm ngoài thư mục <code>vars/</code>; bỏ dịch vụ sau này sẽ xoá vĩnh viễn job trừ khi <code>removedViewAction</code> cũng đặt là <code>DISABLE</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When Job DSL runs without <code>sandbox: true</code>, admin approval in In-process Script Approval binds to the exact script content, so every modification must be re-approved before the seed job succeeds. With <code>removedJobAction: 'DISABLE'</code>, omitted jobs are disabled rather than deleted (preserving history); note that simply adding <code>sandbox: true</code> is also not enough on its own because the seed job must then run as a specific authorized user (e.g., via Authorize Project).",
   "gtVi": "Khi chạy Job DSL không có <code>sandbox: true</code>, lời duyệt của admin trong In-process Script Approval gắn chặt với đúng nội dung tệp, nên sửa dù một dòng cũng phải duyệt lại thì seed job mới chạy được. Với <code>removedJobAction: 'DISABLE'</code>, job bị bỏ khỏi danh sách chỉ bị tắt chứ không mất lịch sử; lưu ý thêm <code>sandbox: true</code> một mình cũng chưa đủ vì còn phải cấu hình người dùng chạy build (như qua Authorize Project) có đủ quyền tạo/sửa job."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-3-plugin",
   "en": "In a Jenkins volume, several plugins were installed via the UI (so they have no Docker image marker files), while <code>workflow-cps</code> was originally installed from an earlier Docker image (so it has a marker file) and later upgraded manually in the UI. You build a new Docker image with newer patched versions in <code>plugins.txt</code> using <code>jenkins-plugin-cli --latest=false</code> and start it against a copy of that volume with default environment settings. What happens, and what hidden risk remains with <code>--latest=false</code>?",
   "vi": "Trong một volume Jenkins, nhiều plugin được cài qua giao diện (nên không có tệp đánh dấu của ảnh Docker), còn <code>workflow-cps</code> ban đầu được cài từ một ảnh Docker cũ (nên có tệp đánh dấu) nhưng sau đó bị admin nâng tay trên giao diện. Bạn dựng ảnh Docker mới với các bản vá mới hơn trong <code>plugins.txt</code> bằng <code>jenkins-plugin-cli --latest=false</code> rồi chạy với bản sao volume đó ở cấu hình biến môi trường mặc định. Chuyện gì xảy ra, và <code>--latest=false</code> còn bẫy ẩn nào?",
   "pa": [
    [
     "Markerless plugins and the marked, manually upgraded <code>workflow-cps</code> stay old without <code>TRY_UPGRADE_IF_NO_MARKER=true</code> and <code>PLUGINS_FORCE_UPGRADE=true</code>; <code>--latest=false</code> pulls minimum transitive deps.",
     "Plugin thiếu dấu và <code>workflow-cps</code> (có dấu, nâng tay) đều ở bản cũ nếu thiếu <code>TRY_UPGRADE_IF_NO_MARKER=true</code> và <code>PLUGINS_FORCE_UPGRADE=true</code>; <code>--latest=false</code> kéo phụ thuộc bắc cầu bản tối thiểu."
    ],
    [
     "Starting the new image replaces every plugin in the volume automatically with the versions in <code>plugins.txt</code>, while <code>--latest=false</code> forces all transitive dependencies to update to their latest patched releases.",
     "Khởi động ảnh mới sẽ tự thay toàn bộ plugin trong volume theo đúng phiên bản ghi ở <code>plugins.txt</code>, còn <code>--latest=false</code> ép mọi phụ thuộc bắc cầu phải kéo bản vá mới nhất hiện có."
    ],
    [
     "Only <code>workflow-cps</code> stays on its old version while all UI-installed plugins upgrade automatically; setting <code>PLUGINS_FORCE_UPGRADE=true</code> both upgrades them and deletes any deprecated plugin removed from <code>plugins.txt</code>.",
     "Chỉ riêng <code>workflow-cps</code> ở lại bản cũ còn các plugin cài qua giao diện đều tự nâng; đặt thêm <code>PLUGINS_FORCE_UPGRADE=true</code> vừa ép nâng chúng vừa tự gỡ mọi plugin lỗi thời đã xoá khỏi <code>plugins.txt</code>."
    ],
    [
     "Passing <code>--latest=false</code> disables transitive dependency downloads completely, so the Docker build fails unless every indirect dependency is written in <code>plugins.txt</code> and installed through the web UI first.",
     "Truyền <code>--latest=false</code> tắt hẳn việc tải phụ thuộc bắc cầu nên bước dựng ảnh Docker sẽ hỏng trừ khi mọi phụ thuộc gián tiếp đều được ghi vào <code>plugins.txt</code> và cài trước qua giao diện web."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The official <code>jenkins/jenkins</code> entrypoint handles the two cases separately: plugins without an image marker file stay on their old versions unless <code>TRY_UPGRADE_IF_NO_MARKER=true</code> is set, while marked plugins that were later upgraded manually in the UI (such as <code>workflow-cps</code>) stay on their existing version unless <code>PLUGINS_FORCE_UPGRADE=true</code> is set (and neither variable deletes plugins removed from <code>plugins.txt</code>). Meanwhile, <code>--latest=false</code> pins what you listed but installs unlisted transitive dependencies at their minimum required version—so you must inspect the full effective plugin list for security warnings.",
   "gtVi": "Ảnh chính thức <code>jenkins/jenkins</code> xử lý riêng hai trường hợp này: plugin không có tệp đánh dấu của ảnh sẽ giữ bản cũ trừ khi đặt <code>TRY_UPGRADE_IF_NO_MARKER=true</code>, còn plugin đã có tệp đánh dấu nhưng sau đó bị nâng tay trên giao diện (như <code>workflow-cps</code>) vẫn giữ bản đang có trừ khi đặt <code>PLUGINS_FORCE_UPGRADE=true</code> (và cả hai biến này đều không gỡ plugin đã bỏ khỏi <code>plugins.txt</code>). Đồng thời, <code>--latest=false</code> giữ đúng bản bạn ghi nhưng kéo các phụ thuộc bắc cầu chưa khai ở bản tối thiểu, nên vẫn phải rà toàn bộ danh sách hiệu lực trước cảnh báo bảo mật."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-4-thong-bao-giao-dien",
   "en": "Production is currently running commit <code>d92</code> from Build #45. Earlier, Build #41 (commit <code>c07</code>) succeeded through <code>Test</code> and <code>Package</code>, failed at <code>Deploy</code> due to a network blip, and skipped <code>Smoke</code>. You want to test a one-line <code>Jenkinsfile</code> tweak without committing to Git, while a teammate asks whether clicking <b>Restart from Stage → Deploy</b> on Build #41 will deploy commit <code>d92</code>. Which statement is right?",
   "vi": "Production hiện đang chạy commit <code>d92</code> từ Build #45. Trước đó, Build #41 (commit <code>c07</code>) qua được <code>Test</code> và <code>Package</code>, đỏ ở <code>Deploy</code> do rớt mạng thoáng qua rồi bỏ qua <code>Smoke</code>. Bạn muốn thử sửa một dòng <code>Jenkinsfile</code> mà chưa commit lên Git, còn đồng nghiệp hỏi bấm <b>Restart from Stage → Deploy</b> ở Build #41 có đưa commit <code>d92</code> lên không. Nhận định nào đúng?",
   "pa": [
    [
     "Use <b>Replay</b> to test temporary edits (still commit to Git afterward); restarting Build #41 from <code>Deploy</code> runs old commit <code>c07</code> and rolls production back.",
     "Dùng <b>Replay</b> để thử sửa tạm (vẫn phải commit lại lên Git); chạy lại Build #41 từ <code>Deploy</code> sẽ chạy bằng commit cũ <code>c07</code> làm đẩy lùi production."
    ],
    [
     "Use <b>Restart from Stage</b> to edit <code>Jenkinsfile</code> inline before <code>Deploy</code>, which auto-checks out newest commit <code>d92</code>.",
     "Dùng <b>Restart from Stage</b> để sửa <code>Jenkinsfile</code> trước bước <code>Deploy</code>, và lượt đó tự checkout commit mới nhất <code>d92</code>."
    ],
    [
     "Use <b>Replay</b> to auto-commit your patch to Git once green, and restart Build #41 from <code>Smoke</code> to avoid re-deploying <code>c07</code>.",
     "Dùng <b>Replay</b> để Jenkins tự commit bản vá lên Git khi xanh, và chạy lại Build #41 từ <code>Smoke</code> để khỏi deploy lại <code>c07</code>."
    ],
    [
     "Install Blue Ocean first because classic UI dropped both actions; Blue Ocean restarts Build #41 on <code>d92</code> and preserves stashes.",
     "Cài Blue Ocean trước vì giao diện cổ điển đã bỏ hai nút này; Blue Ocean chạy lại #41 trên <code>d92</code> và tự giữ stash."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<b>Replay</b> lets you edit and run a pipeline script temporarily without modifying Git, so working fixes must still be committed back to the repo. <b>Restart from Stage</b> does not allow editing code and re-runs with the original build's commit (<code>c07</code>) and parameters, meaning restarting <code>Deploy</code> on Build #41 would overwrite <code>d92</code> with an older release; also, <code>Smoke</code> cannot be selected because it was skipped due to a prior failure, and Blue Ocean is deprecated.",
   "gtVi": "<b>Replay</b> cho phép sửa mã pipeline để chạy thử tạm mà không đụng tới Git, nên khi đã đúng bạn vẫn phải chép lại và commit vào repo. <b>Restart from Stage</b> không cho sửa mã và chạy lại bằng đúng commit (<code>c07</code>) cùng tham số của lượt cũ, nên chạy lại <code>Deploy</code> ở #41 sẽ ghi đè bản cũ lên <code>d92</code>; ngoài ra stage <code>Smoke</code> không chọn được vì bị bỏ qua do stage trước hỏng, còn Blue Ocean đã bị đánh dấu deprecated."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-1-neu-da-hoc-gha",
   "en": "Read this excerpt from a project's <code>.gitlab-ci.yml</code>:<pre><code>stages: [build, test, deploy, notify]\n\naudit:\n  stage: test\n  script: [npm audit]\n  allow_failure: true\n\ndeploy:\n  stage: deploy\n  script: [./ci/deploy.sh]\n\nnotify_failure:\n  stage: notify\n  script: [echo \"pipeline failed\"]\n  when: on_failure</code></pre>In a pipeline run, all jobs in <code>build</code> and <code>deploy</code> exit 0, while <code>audit</code> exits 1. What happens to <code>deploy</code> and <code>notify_failure</code>?",
   "vi": "Đọc đoạn sau trong tệp <code>.gitlab-ci.yml</code> của một dự án:<pre><code>stages: [build, test, deploy, notify]\n\naudit:\n  stage: test\n  script: [npm audit]\n  allow_failure: true\n\ndeploy:\n  stage: deploy\n  script: [./ci/deploy.sh]\n\nnotify_failure:\n  stage: notify\n  script: [echo \"pipeline failed\"]\n  when: on_failure</code></pre>Trong một lần chạy, mọi job ở chặng <code>build</code> và job <code>deploy</code> đều thoát mã 0, chỉ riêng <code>audit</code> thoát mã 1. Chuyện gì xảy ra với <code>deploy</code> và <code>notify_failure</code>?",
   "pa": [
    [
     "<code>deploy</code> still runs normally, and <code>notify_failure</code> does not run because a failed job with <code>allow_failure: true</code> is not counted as a pipeline failure.",
     "<code>deploy</code> vẫn chạy bình thường, còn <code>notify_failure</code> không chạy vì job hỏng có <code>allow_failure: true</code> không được tính là lỗi kích hoạt <code>on_failure</code>."
    ],
    [
     "<code>deploy</code> still runs normally, and <code>notify_failure</code> also runs because <code>when: on_failure</code> triggers whenever any prior job exits with a non-zero code.",
     "<code>deploy</code> vẫn chạy bình thường, và <code>notify_failure</code> cũng chạy vì <code>when: on_failure</code> kích hoạt mỗi khi bất kỳ job nào ở chặng trước thoát mã khác 0."
    ],
    [
     "<code>deploy</code> is skipped because a job in the preceding <code>test</code> stage exited 1, and <code>notify_failure</code> runs to report the failed <code>audit</code> job.",
     "<code>deploy</code> bị bỏ qua vì có một job ở chặng <code>test</code> ngay trước đó thoát mã 1, còn <code>notify_failure</code> chạy để báo lỗi của job <code>audit</code>."
    ],
    [
     "Both <code>deploy</code> and <code>notify_failure</code> run in parallel right after <code>audit</code> finishes, because GitLab ignores <code>stages:</code> order whenever a job sets <code>allow_failure: true</code>.",
     "Cả <code>deploy</code> lẫn <code>notify_failure</code> chạy song song ngay khi <code>audit</code> xong, vì GitLab bỏ qua thứ tự <code>stages:</code> mỗi khi có job khai <code>allow_failure: true</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In GitLab CI, a job marked <code>allow_failure: true</code> does not block later stages and does not count as a failure for downstream <code>when: on_failure</code> jobs. Therefore <code>deploy</code> proceeds as usual and <code>notify_failure</code> is skipped; many learners mistakenly assume <code>on_failure</code> fires on any non-zero exit code regardless of <code>allow_failure</code>.",
   "gtVi": "Trong GitLab CI, job gắn <code>allow_failure: true</code> khi hỏng sẽ không chặn các chặng sau và cũng không được tính là lỗi để kích hoạt job khai <code>when: on_failure</code>. Vì vậy <code>deploy</code> vẫn chạy như thường còn <code>notify_failure</code> bị bỏ qua; lỗi hay gặp là tưởng <code>on_failure</code> luôn chạy hễ có bất kỳ job nào thoát mã khác 0."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-2-gitlab-ci-yml",
   "en": "Your project has instance runners disabled and one project runner with tag <code>jgc-lab</code> (<code>Run untagged jobs</code> is off). Your <code>.gitlab-ci.yml</code> defines:<pre><code>default:\n  image: node:22\n  tags: [jgc-lab]\n  before_script:\n    - npm ci\n\nshell-lint:\n  image: koalaman/shellcheck-alpine:v0.11.0\n  inherit:\n    default: false\n  script:\n    - shellcheck ci/*.sh</code></pre>After pushing, <code>shell-lint</code> stays <code>pending</code> forever. Why, and what is the cleanest fix?",
   "vi": "Project của bạn đã tắt instance runner và chỉ có một project runner gắn tag <code>jgc-lab</code> (tắt <code>Run untagged jobs</code>). Tệp <code>.gitlab-ci.yml</code> viết:<pre><code>default:\n  image: node:22\n  tags: [jgc-lab]\n  before_script:\n    - npm ci\n\nshell-lint:\n  image: koalaman/shellcheck-alpine:v0.11.0\n  inherit:\n    default: false\n  script:\n    - shellcheck ci/*.sh</code></pre>Sau khi push, job <code>shell-lint</code> đứng <code>pending</code> mãi. Vì sao, và sửa cách nào gọn đúng nhất?",
   "pa": [
    [
     "<code>inherit: default: false</code> strips <code>tags: [jgc-lab]</code> too, making the job untagged; use <code>before_script: []</code> or <code>inherit: { default: [tags] }</code>.",
     "<code>inherit: default: false</code> bỏ luôn <code>tags: [jgc-lab]</code> làm job mất tag; hãy đổi sang <code>before_script: []</code> hoặc <code>inherit: { default: [tags] }</code>."
    ],
    [
     "<code>inherit: default: false</code> disables GitLab's automatic repository checkout so the runner stalls waiting for files; add <code>git clone</code> inside <code>before_script</code> instead.",
     "<code>inherit: default: false</code> tắt luôn bước tự lấy mã nguồn của GitLab khiến runner đứng chờ tệp; hãy thêm lệnh <code>git clone</code> vào mục <code>before_script</code>."
    ],
    [
     "GitLab rejects overriding <code>image:</code> from <code>default:</code> on an Alpine container when <code>npm ci</code> is present; move <code>tags:</code> out of <code>default:</code> into <code>variables:</code>.",
     "GitLab không cho ghi đè <code>image:</code> từ <code>default:</code> sang ảnh Alpine khi có <code>npm ci</code>; hãy dời <code>tags:</code> ra khỏi <code>default:</code> sang khối <code>variables:</code>."
    ],
    [
     "<code>shellcheck-alpine</code> does not include Node.js, so GitLab's scheduler holds the job in <code>pending</code> before assigning it to any runner; change the image back to <code>node:22</code>.",
     "Ảnh <code>shellcheck-alpine</code> không có sẵn Node.js nên bộ lập lịch GitLab giữ job ở trạng thái <code>pending</code> trước khi giao cho runner; hãy đổi lại ảnh <code>node:22</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Setting <code>inherit: { default: false }</code> discards every default key—including <code>tags: [jgc-lab]</code>—so <code>shell-lint</code> becomes an untagged job that no runner in the project can pick up. Using <code>before_script: []</code> (or <code>inherit: { default: [tags] }</code>) clears only the unwanted <code>npm ci</code> while keeping the runner tag; missing tools inside an image fail only after a runner starts the job, never by keeping it <code>pending</code>.",
   "gtVi": "Viết <code>inherit: { default: false }</code> sẽ bỏ mọi khoá của <code>default</code>—kể cả <code>tags: [jgc-lab]</code>—làm <code>shell-lint</code> thành job không tag và không runner nào nhận được. Dùng <code>before_script: []</code> (hoặc <code>inherit: { default: [tags] }</code>) chỉ bỏ phần <code>npm ci</code> mà vẫn giữ tag cho runner; còn chuyện thiếu công cụ trong ảnh chỉ làm job đỏ sau khi đã chạy, không bao giờ làm job đứng <code>pending</code>."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-3-runner",
   "en": "A self-hosted GitLab Runner has this <code>/etc/gitlab-runner/config.toml</code>:<pre><code>concurrent = 2\n\n[[runners]]\n  name = \"team-docker\"\n  executor = \"docker\"\n  limit = 1\n  [runners.docker]\n    image = \"node:22\"\n    privileged = false\n    volumes = [\"/cache\"]</code></pre>Four jobs matching <code>team-docker</code> enter the queue at once, and Job 1 writes a file to <code>/tmp/note.txt</code>. How many jobs run simultaneously, and can Job 2 read <code>/tmp/note.txt</code>?",
   "vi": "Một GitLab Runner tự host có tệp <code>/etc/gitlab-runner/config.toml</code> như sau:<pre><code>concurrent = 2\n\n[[runners]]\n  name = \"team-docker\"\n  executor = \"docker\"\n  limit = 1\n  [runners.docker]\n    image = \"node:22\"\n    privileged = false\n    volumes = [\"/cache\"]</code></pre>Bốn job khớp với <code>team-docker</code> cùng vào hàng đợi, và Job 1 ghi một tệp vào <code>/tmp/note.txt</code>. Có bao nhiêu job chạy cùng lúc, và Job 2 có đọc được <code>/tmp/note.txt</code> không?",
   "pa": [
    [
     "At most 1 job runs at once because <code>limit = 1</code> caps this runner; Job 2 cannot see <code>/tmp/note.txt</code> because Docker executor starts a fresh container per job.",
     "Tối đa 1 job chạy một lúc do <code>limit = 1</code> giới hạn runner này; Job 2 không thấy <code>/tmp/note.txt</code> vì executor Docker tạo container mới cho mỗi job."
    ],
    [
     "Up to 2 jobs run at once since <code>concurrent = 2</code> overrides <code>limit = 1</code>; Job 2 cannot see <code>/tmp/note.txt</code> as containers are removed.",
     "Tối đa 2 job chạy cùng lúc vì <code>concurrent = 2</code> đè lên <code>limit = 1</code>; Job 2 không thấy <code>/tmp/note.txt</code> vì container bị xoá."
    ],
    [
     "At most 1 job runs at once due to <code>limit = 1</code>; Job 2 still sees <code>/tmp/note.txt</code> because <code>volumes = [\"/cache\"]</code> reuses the container.",
     "Tối đa 1 job chạy một lúc do <code>limit = 1</code>; Job 2 vẫn thấy <code>/tmp/note.txt</code> vì <code>volumes = [\"/cache\"]</code> dùng lại hệ tệp container."
    ],
    [
     "Up to 2 jobs run at once since <code>limit = 1</code> only applies to <code>shell</code> executors; Job 2 sees <code>/tmp/note.txt</code> because host <code>/tmp</code> is mounted.",
     "Tối đa 2 job chạy cùng lúc vì <code>limit = 1</code> chỉ áp cho executor <code>shell</code>; Job 2 thấy <code>/tmp/note.txt</code> vì <code>/tmp</code> máy chủ luôn được gắn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In <code>config.toml</code>, <code>concurrent</code> caps total jobs across all <code>[[runners]]</code> entries, while <code>limit</code> caps a single runner entry—so with <code>limit = 1</code> only one job runs at a time on <code>team-docker</code>. With the Docker executor, each job runs in a new container, so files written to <code>/tmp</code> vanish when the job ends, unlike mounted <code>volumes</code> such as <code>/cache</code>; thinking <code>concurrent</code> overrides <code>limit</code> is a common config misread.",
   "gtVi": "Trong <code>config.toml</code>, <code>concurrent</code> là trần chung cho mọi mục <code>[[runners]]</code>, còn <code>limit</code> là trần riêng cho từng mục—nên đặt <code>limit = 1</code> thì <code>team-docker</code> chỉ chạy tối đa 1 job mỗi lúc. Với executor Docker, mỗi job chạy trong một container mới nên tệp ghi ở <code>/tmp</code> biến mất khi job xong, khác với thư mục gắn ở <code>volumes</code> như <code>/cache</code>; hay có nhầm lẫn rằng <code>concurrent</code> lớn hơn sẽ đè lên <code>limit</code>."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-4-rules",
   "en": "You are refactoring a GitLab pipeline to use <code>rules:</code> and enable merge request pipelines (<code>CI_PIPELINE_SOURCE == \"merge_request_event\"</code>). Which <b>TWO</b> statements are accurate? (Choose TWO)",
   "vi": "Bạn đang sửa một pipeline GitLab để chuyển sang dùng <code>rules:</code> và bật merge request pipeline (<code>CI_PIPELINE_SOURCE == \"merge_request_event\"</code>). <b>HAI</b> nhận định nào dưới đây đúng? (Chọn HAI)",
   "pa": [
    [
     "Moving <code>when: manual</code> from the job level into a <code>rules:</code> entry changes its default <code>allow_failure</code> from <code>true</code> to <code>false</code>, blocking later stages until someone triggers it unless you set <code>allow_failure: true</code>.",
     "Chuyển <code>when: manual</code> từ cấp job vào trong <code>rules:</code> làm mặc định <code>allow_failure</code> đổi từ <code>true</code> thành <code>false</code>, chặn các chặng sau chờ bấm tay trừ khi bạn ghi rõ <code>allow_failure: true</code>."
    ],
    [
     "In a merge request pipeline, <code>$CI_COMMIT_BRANCH</code> is not set, and by default the pipeline runs against the source branch's commit rather than a pre-merged commit with the target branch.",
     "Trong merge request pipeline, biến <code>$CI_COMMIT_BRANCH</code> không có giá trị, và mặc định pipeline chạy trên commit của nhánh nguồn chứ không gộp thử sẵn với nhánh đích."
    ],
    [
     "In a merge request pipeline, <code>rules: changes:</code> diffs only against the immediately preceding commit on the source branch, so a docs-only second push hides earlier <code>src/</code> edits.",
     "Trong merge request pipeline, <code>rules: changes:</code> chỉ so với đúng một commit liền trước trên nhánh nguồn, nên lần push thứ hai chỉ sửa tài liệu sẽ che mất thay đổi ở <code>src/</code> trước đó."
    ],
    [
     "Pushing with <code>git push -o ci.skip</code> automatically skips both branch pipelines and any merge request pipeline created for that branch push.",
     "Đẩy mã bằng lệnh <code>git push -o ci.skip</code> tự động bỏ qua cả pipeline nhánh lẫn mọi merge request pipeline sinh ra từ lần push nhánh đó."
    ],
    [
     "On a newly pushed branch or scheduled pipeline where GitLab has no prior commit to compare against, <code>rules: changes:</code> evaluates to false and omits the job.",
     "Trên một nhánh mới đẩy lần đầu hoặc pipeline chạy theo lịch vốn không có mốc commit trước để so, điều kiện <code>rules: changes:</code> trả về sai và bỏ job đó."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Two subtle GitLab CI rules catch many engineers off guard: <code>when: manual</code> defaults to <code>allow_failure: false</code> inside <code>rules:</code> (blocking downstream stages, unlike top-level <code>when: manual</code>), and merge request pipelines leave <code>$CI_COMMIT_BRANCH</code> unset while checking out the source branch rather than a merged result by default. By contrast, MR pipelines diff <code>changes:</code> against the target branch, <code>-o ci.skip</code> does not skip MR pipelines, and missing comparison baselines make <code>changes:</code> evaluate to true.",
   "gtVi": "Có hai quy tắc dễ vấp trong GitLab CI: <code>when: manual</code> đặt trong <code>rules:</code> có mặc định <code>allow_failure: false</code> (chặn các chặng sau, ngược với khi viết ngoài <code>rules</code>), và merge request pipeline không có biến <code>$CI_COMMIT_BRANCH</code> đồng thời mặc định chạy trên nhánh nguồn chứ không gộp thử sẵn nhánh đích. Ngược lại, trong MR pipeline thì <code>changes:</code> so với nhánh đích, <code>-o ci.skip</code> không bỏ được MR pipeline, và khi không có mốc so thì <code>changes:</code> luôn đúng."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-1-needs-dag",
   "en": "A monorepo uses a dynamic child pipeline. A generator script reads changed top-level directories from <code>git diff --name-only</code> and builds <code>con.yml</code> by string concatenation:<pre><code>const yml = dirs.map((d, i) =&gt; `test-${i}:\n  script:\n    - npm test --prefix ${d}\n`).join('');</code></pre>Then a trigger job runs <code>trigger: include: [{ artifact: con.yml, job: generate }]</code>. What security risk does this create, and how should you fix it?",
   "vi": "Một monorepo dùng dynamic child pipeline (pipeline con sinh động). Script sinh cấu hình đọc các thư mục cấp một thay đổi từ <code>git diff --name-only</code> rồi ghép chuỗi tạo <code>con.yml</code>:<pre><code>const yml = dirs.map((d, i) =&gt; `test-${i}:\n  script:\n    - npm test --prefix ${d}\n`).join('');</code></pre>Sau đó một job trigger chạy <code>trigger: include: [{ artifact: con.yml, job: generate }]</code>. Cách viết này tạo ra rủi ro bảo mật nào và sửa thế nào?",
   "pa": [
    [
     "Directory names with newlines can inject extra jobs into <code>con.yml</code>; validate names strictly and serialize with a YAML library.",
     "Tên thư mục có ký tự xuống dòng có thể chèn thêm job lạ vào <code>con.yml</code>; hãy lọc tên theo mẫu chặt và xuất bằng thư viện YAML."
    ],
    [
     "GitLab rejects any artifact YAML generated by Node.js unless the parent job sets <code>strategy: mirror</code>; add <code>strategy: mirror</code> to the trigger job.",
     "GitLab từ chối mọi tệp YAML artifact do Node.js sinh ra trừ khi job cha đặt <code>strategy: mirror</code>; hãy thêm <code>strategy: mirror</code> vào job trigger."
    ],
    [
     "Child pipelines inherit every protected variable from the parent; set <code>trigger: forward: yaml_variables: false</code> to stop injection.",
     "Pipeline con mặc định kế thừa mọi biến Protected của cha; hãy đặt <code>trigger: forward: yaml_variables: false</code> để chặn chèn job."
    ],
    [
     "Using <code>git diff --name-only</code> omits subdirectories and forms a cycle; add <code>needs: []</code> inside every child job.",
     "Dùng <code>git diff --name-only</code> bỏ sót thư mục con và tạo vòng lặp DAG; hãy thêm <code>needs: []</code> vào mọi job con."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Concatenating untrusted repo data like directory names directly into YAML lets an attacker embed newlines and arbitrary job definitions into <code>con.yml</code>, which is especially dangerous if the generator runs in a higher-trust context. Validating names against a strict allowlist (e.g., <code>^[a-z][a-z0-9-]{0,30}$</code>) and using a YAML serializer prevents injection. Setting <code>yaml_variables: false</code> only stops forwarding YAML variables and does nothing to stop YAML injection.",
   "gtVi": "Ghép trực tiếp dữ liệu từ repo như tên thư mục vào chuỗi YAML cho phép kẻ xấu nhét ký tự xuống dòng và khai báo hẳn job mới vào <code>con.yml</code>, đặc biệt nguy hiểm khi trình sinh chạy ở chỗ có quyền cao hơn người gửi dữ liệu. Kiểm tra tên theo khuôn chặt (như <code>^[a-z][a-z0-9-]{0,30}$</code>) kết hợp xuất bằng thư viện YAML sẽ chặn kiểu chèn này. Tắt <code>yaml_variables</code> chỉ ngừng chuyển biến YAML xuống con chứ không ngăn việc chèn job vào tệp cấu hình."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-2-cache-artifacts",
   "en": "A project keeps GitLab's default setting that separates caches for protected and non-protected branches. Its <code>test</code> job defines:<pre><code>cache:\n  - key: npm-$CI_COMMIT_REF_SLUG\n    fallback_keys:\n      - npm-$CI_DEFAULT_BRANCH\n    paths: [.npm/]</code></pre><code>main</code> is protected, while feature branches are not. When you push a new feature branch, why does <code>test</code> miss the cache created by <code>main</code>, and what should you avoid doing?",
   "vi": "Một project giữ mặc định của GitLab về việc tách cache giữa nhánh được bảo vệ và nhánh thường. Job <code>test</code> khai báo:<pre><code>cache:\n  - key: npm-$CI_COMMIT_REF_SLUG\n    fallback_keys:\n      - npm-$CI_DEFAULT_BRANCH\n    paths: [.npm/]</code></pre>Nhánh <code>main</code> được bảo vệ còn nhánh tính năng thì không. Khi push nhánh tính năng mới, vì sao <code>test</code> không lấy được cache do <code>main</code> tạo, và bạn không nên làm gì?",
   "pa": [
    [
     "GitLab adds <code>-protected</code>/<code>-non_protected</code> suffixes to keys and fallback keys, blocking cross-use; do not disable cache separation.",
     "GitLab gắn đuôi <code>-protected</code>/<code>-non_protected</code> cho cả khoá chính lẫn dự phòng nên không dùng chung được; đừng tắt tách cache."
    ],
    [
     "<code>fallback_keys</code> only works with <code>cache:key:files</code>; switch the key to <code>package-lock.json</code> and drop <code>fallback_keys</code>.",
     "<code>fallback_keys</code> chỉ chạy với <code>cache:key:files</code>; hãy đổi khoá sang <code>package-lock.json</code> rồi xoá <code>fallback_keys</code>."
    ],
    [
     "GitLab skips hidden folders starting with a dot like <code>.npm/</code>; rename the path to <code>node_modules/</code> to share it with <code>main</code>.",
     "GitLab từ chối cache thư mục ẩn như <code>.npm/</code>; hãy đổi sang cache <code>node_modules/</code> để nhánh tính năng dùng chung với <code>main</code>."
    ],
    [
     "The default <code>cache:policy</code> is <code>pull</code>, so <code>main</code> never uploaded <code>npm-main</code>; add <code>policy: push</code> to <code>test</code> so every branch overwrites the shared cache.",
     "Mặc định <code>cache:policy</code> là <code>pull</code> nên <code>main</code> chưa từng đẩy <code>npm-main</code> lên; hãy thêm <code>policy: push</code> cho <code>test</code> để mọi nhánh ghi đè vào kho chung."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, GitLab isolates protected and non-protected caches by appending <code>-protected</code> or <code>-non_protected</code> to both <code>key</code> and <code>fallback_keys</code>, so an unprotected branch cannot pull a cache written on protected <code>main</code>. Disabling cache separation just to boost hit rate opens a cache-poisoning path from untrusted branches into protected builds. The default <code>cache:policy</code> is <code>pull-push</code>, not <code>pull</code>, and <code>.npm/</code> inside the project directory is valid to cache.",
   "gtVi": "Mặc định GitLab tách cache bằng cách gắn đuôi <code>-protected</code> hoặc <code>-non_protected</code> vào cả <code>key</code> lẫn <code>fallback_keys</code>, nên nhánh thường không lấy được cache của nhánh bảo vệ <code>main</code>. Không nên tắt tính năng tách cache này chỉ để tăng tỉ lệ trúng, vì nhánh không tin cậy sẽ đầu độc được cache của nhánh bảo vệ. Phương án nói <code>policy</code> mặc định là <code>pull</code> là sai (mặc định là <code>pull-push</code>), và <code>.npm/</code> trong thư mục dự án hoàn toàn cache được."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-3-tai-su-dung",
   "en": "Your <code>.gitlab-ci.yml</code> includes a shared template from another project using <code>ref: main</code>. Yesterday's Pipeline #100 passed. This morning, the template team pushed a breaking change to their <code>main</code> branch, and your new Pipeline #101 fails with no commits on your repo. Yet when you click Retry on <code>test</code> inside Pipeline #100, it runs the old command and passes. Why, and how do you prevent this?",
   "vi": "Tệp <code>.gitlab-ci.yml</code> của bạn kéo một template dùng chung từ project khác bằng <code>ref: main</code>. Hôm qua Pipeline #100 chạy xanh. Sáng nay đội giữ mẫu đẩy một thay đổi phá vỡ lên <code>main</code> của họ khiến Pipeline #101 đỏ dù repo bạn không có commit mới. Nhưng khi bạn bấm chạy lại job <code>test</code> trong Pipeline #100, nó vẫn chạy lệnh cũ và xanh. Vì sao và phòng tránh thế nào?",
   "pa": [
    [
     "GitLab snapshots the merged config when a pipeline is created, so retrying a job reuses #100's snapshot while #101 fetches the new <code>main</code>; pin <code>ref</code> to a 40-char SHA or protected tag.",
     "GitLab chụp ảnh cấu hình đã ghép lúc tạo pipeline nên chạy lại job dùng bản chụp của #100 còn #101 kéo <code>main</code> mới; hãy ghim <code>ref</code> theo SHA 40 ký tự hoặc tag được bảo vệ."
    ],
    [
     "GitLab Runner caches included YAML templates on local disk for 24 hours per pipeline ID, so #100 hit the old runner cache while #101 landed on another runner; clear runner caches.",
     "GitLab Runner lưu đệm tệp YAML kéo qua include trên đĩa cục bộ 24 giờ theo mã pipeline nên #100 trúng cache cũ còn #101 sang runner khác; hãy bấm Clear runner caches."
    ],
    [
     "Retrying a single job skips all <code>include</code> entries and runs only the local <code>.gitlab-ci.yml</code>; move the shared job into <code>default:</code> so retries always pull updates.",
     "Chạy lại một job sẽ bỏ qua mọi mục <code>include</code> và chỉ chạy phần trong <code>.gitlab-ci.yml</code> cục bộ; hãy chuyển job dùng chung vào <code>default:</code> để lần chạy lại luôn kéo bản mới."
    ],
    [
     "Pinning <code>ref: v1.0.0</code> alone guarantees the template can never change even if tags are unprotected, because Git forbids moving an existing tag once pushed to a remote.",
     "Chỉ cần ghim <code>ref: v1.0.0</code> là chắc chắn template không thể đổi dù tag chưa được bảo vệ, vì Git không cho phép dời một tag đã đẩy lên remote."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab resolves all <code>include</code> files and saves a configuration snapshot when creating a pipeline; retrying a job in Pipeline #100 uses that stored snapshot, whereas creating Pipeline #101 re-fetches <code>ref: main</code>. Pinning <code>ref</code> to a full 40-character commit SHA (or a protected tag like <code>refs/tags/v1.0.0</code>) stops upstream edits from silently changing your pipeline. Unprotected tags can be force-moved with <code>git tag -f</code>, so a bare tag without protection is not immutable.",
   "gtVi": "GitLab giải các tệp <code>include</code> và chụp lại cấu hình ngay khi tạo pipeline; chạy lại một job trong #100 dùng đúng bản chụp đó, còn tạo mới #101 thì kéo lại <code>ref: main</code>. Ghim <code>ref</code> bằng mã SHA 40 ký tự (hoặc tag được bảo vệ dạng <code>refs/tags/v1.0.0</code>) giúp pipeline không tự đổi bất ngờ. Phương án nói tag không dời được là sai vì ai có quyền vẫn chạy được <code>git tag -f</code> nếu project mẫu không bảo vệ tag."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-4-bien",
   "en": "In a project's CI/CD Settings, <code>API_TOKEN</code> is Masked and <code>API_HOST</code> is set to <code>deploy.internal.example</code>. A job runs:<pre><code>curl -fsS -H \"Authorization: Bearer $API_TOKEN\" \"https://$API_HOST/release\"</code></pre>Developers are allowed to pass pipeline variables when starting a manual pipeline. Why is <code>API_TOKEN</code> still at risk even though it is Masked, and what GitLab setting directly limits this?",
   "vi": "Trong phần Settings CI/CD của project, <code>API_TOKEN</code> bật Masked và <code>API_HOST</code> có giá trị <code>deploy.internal.example</code>. Một job chạy:<pre><code>curl -fsS -H \"Authorization: Bearer $API_TOKEN\" \"https://$API_HOST/release\"</code></pre>Developer đang được phép truyền pipeline variable khi chạy pipeline tay. Vì sao <code>API_TOKEN</code> vẫn có nguy cơ lộ dù đã bật Masked, và thiết lập nào của GitLab chặn trực tiếp rủi ro này?",
   "pa": [
    [
     "Pipeline variables override project variables, letting someone redirect <code>API_HOST</code> to steal <code>API_TOKEN</code>; restrict who can pass pipeline variables.",
     "Pipeline variable thắng biến project, cho phép đổi <code>API_HOST</code> sang máy lạ để lấy <code>API_TOKEN</code>; hãy siết quyền truyền pipeline variable."
    ],
    [
     "Pipeline variables automatically disable log masking on all project variables in the same job, printing <code>API_TOKEN</code> in plaintext; switch <code>API_TOKEN</code> to a File-type variable instead.",
     "Pipeline variable tự động tắt chế độ che log trên mọi biến project trong cùng job làm lộ thẳng <code>API_TOKEN</code>; hãy đổi <code>API_TOKEN</code> sang biến kiểu File để khắc phục."
    ],
    [
     "Because <code>curl</code> puts <code>$API_TOKEN</code> in double quotes, GitLab strips masking; switch the header to single quotes to protect the token.",
     "Do <code>curl</code> đặt <code>$API_TOKEN</code> trong nháy kép nên GitLab bỏ che; hãy đổi header sang nháy đơn để giữ an toàn cho token."
    ],
    [
     "Project variables always override pipeline variables, so <code>API_HOST</code> cannot be changed unless someone edits <code>.gitlab-ci.yml</code> directly.",
     "Biến project luôn thắng pipeline variable nên không ai đè được <code>API_HOST</code> trừ khi có người sửa thẳng <code>.gitlab-ci.yml</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In GitLab's variable precedence, pipeline variables override project, group, instance, and YAML variables. Passing a custom <code>API_HOST</code> redirects the request—along with the real <code>API_TOKEN</code>—to an attacker-controlled server without ever printing it to the log, so masking does not help. Limiting <code>ci_pipeline_variables_minimum_override_role</code> (e.g., to <code>maintainer</code> or <code>no_one_allowed</code>) closes this vector; single quotes in shell would stop variable expansion entirely and break the request.",
   "gtVi": "Theo thứ tự ưu tiên biến của GitLab, pipeline variable đứng trên biến project, group, instance và YAML. Người chạy chỉ cần truyền <code>API_HOST</code> trỏ về máy mình là job tự gửi <code>API_TOKEN</code> đi qua mạng mà không in ra log, nên ô Masked không cản được. Siết vai trò tối thiểu được truyền pipeline variable (<code>ci_pipeline_variables_minimum_override_role</code>) chặn trực tiếp lỗ này; còn đổi sang nháy đơn chỉ làm shell không mở biến chứ không giải quyết quyền đè biến."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-5-services-lich",
   "en": "An integration test job uses a Docker executor with a PostgreSQL service container:<pre><code>test-db:\n  image: postgres:17-alpine\n  services:\n    - name: postgres:17-alpine\n      alias: db\n  variables:\n    POSTGRES_USER: labflow\n    POSTGRES_DB: labflow_test\n  script:\n    - ./ci/cho-db.sh 30</code></pre>You set <code>POSTGRES_PASSWORD</code> in Settings → CI/CD → Variables (not in YAML), but the <code>db</code> service fails to start complaining that no password or auth method is set. Why, and how do you fix it?",
   "vi": "Một job test tích hợp chạy trên executor docker có service container PostgreSQL:<pre><code>test-db:\n  image: postgres:17-alpine\n  services:\n    - name: postgres:17-alpine\n      alias: db\n  variables:\n    POSTGRES_USER: labflow\n    POSTGRES_DB: labflow_test\n  script:\n    - ./ci/cho-db.sh 30</code></pre>Bạn đã đặt <code>POSTGRES_PASSWORD</code> trong Settings → CI/CD → Variables (không viết trong YAML), nhưng service <code>db</code> lỗi khởi động vì chưa có mật khẩu hoặc cách xác thực. Vì sao và sửa thế nào?",
   "pa": [
    [
     "UI CI/CD variables are not passed to service containers; map it inside YAML <code>variables:</code> (e.g., <code>POSTGRES_PASSWORD: $TEST_DB_PASS</code>) or set test auth there.",
     "Biến đặt ở Settings không truyền vào service container; hãy gán lại trong <code>variables:</code> của YAML (vd <code>POSTGRES_PASSWORD: $TEST_DB_PASS</code>) hoặc khai cách xác thực tạm ở đó."
    ],
    [
     "Service containers only read project variables when <code>FF_NETWORK_PER_BUILD</code> is enabled in runner config; turn that flag on so <code>db</code> inherits Settings variables.",
     "Service container chỉ đọc được biến project khi bật cờ <code>FF_NETWORK_PER_BUILD</code> trong cấu hình runner; hãy bật cờ đó để <code>db</code> nhận biến từ Settings."
    ],
    [
     "Because the job sets <code>alias: db</code>, PostgreSQL expects variables prefixed with <code>DB_</code> instead of <code>POSTGRES_</code>; rename the UI variable to <code>DB_PASSWORD</code>.",
     "Vì job đặt <code>alias: db</code> nên PostgreSQL đòi tên biến có tiền tố <code>DB_</code> thay vì <code>POSTGRES_</code>; hãy đổi tên biến trong Settings thành <code>DB_PASSWORD</code>."
    ],
    [
     "The Docker executor cannot pass any environment variables to <code>services:</code>; switch the runner to the <code>shell</code> executor so the job and database share the host environment.",
     "Executor docker không thể truyền biến môi trường nào vào <code>services:</code>; hãy chuyển runner sang executor <code>shell</code> để job và CSDL dùng chung môi trường máy chủ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab passes variables defined in YAML (global or job-level <code>variables:</code>) to service containers, but intentionally does not pass UI project/group/instance variables directly to services. Mapping it explicitly in YAML (such as <code>POSTGRES_PASSWORD: $TEST_DB_PASS</code>) or setting <code>POSTGRES_HOST_AUTH_METHOD: trust</code> for a throwaway test DB fixes the startup error. <code>FF_NETWORK_PER_BUILD</code> is for service-to-service networking, and the <code>shell</code> executor does not support <code>services:</code> at all.",
   "gtVi": "GitLab đưa biến khai trong <code>variables:</code> của tệp YAML vào service container, nhưng cố tình không đưa thẳng biến tạo ở Settings vào service. Bạn cần chép qua YAML (như <code>POSTGRES_PASSWORD: $TEST_DB_PASS</code>) hoặc đặt <code>POSTGRES_HOST_AUTH_METHOD: trust</code> cho CSDL test tạm. Phương án <code>FF_NETWORK_PER_BUILD</code> chỉ dùng để hai service gọi nhau, còn executor <code>shell</code> thậm chí không hỗ trợ <code>services:</code>."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-1-registry",
   "en": "Your team on GitLab Free tags container images with <code>$CI_COMMIT_SHA</code> and configures a Protected container tag rule (Maintainer+) so tags cannot be tampered with. Later, a compromised dependency runs inside a build pipeline triggered by a Maintainer and pushes a modified image under the same SHA tag. Which statement is accurate?",
   "vi": "Đội của bạn dùng GitLab gói Free, gắn tag ảnh bằng <code>$CI_COMMIT_SHA</code> và thêm luật Protected container tag (mức Maintainer+) với ý nghĩ không ai ghi đè được tag SHA. Sau đó một gói phụ thuộc bị chèn mã độc chạy trong pipeline do một Maintainer kích hoạt và đẩy đè một ảnh khác lên đúng tag SHA đó. Nhận định nào chính xác?",
   "pa": [
    [
     "Protected tags filter by role, and <code>CI_JOB_TOKEN</code> inherits the triggerer's role; deploy by digest (<code>@sha256:...</code>) or use immutable tags (Ultimate).",
     "Protected tag chỉ lọc theo vai trò, <code>CI_JOB_TOKEN</code> mang quyền người kích hoạt; deploy theo digest (<code>@sha256:...</code>) hoặc immutable tag (Ultimate)."
    ],
    [
     "Docker registries automatically block pushing a different manifest to any 40-character hex tag; the overwrite only happened because the job ran <code>docker push --force</code>.",
     "Container registry tự động chặn đẩy manifest mới lên mọi tag dạng hex 40 ký tự; việc ghi đè chỉ xảy ra vì job đã chạy kèm cờ <code>docker push --force</code>."
    ],
    [
     "Switching <code>CI_REGISTRY_PASSWORD</code> to a project Deploy Token with <code>read_registry</code> and <code>write_registry</code> prevents any job from overwriting existing SHA tags.",
     "Đổi <code>CI_REGISTRY_PASSWORD</code> sang Deploy Token của project có quyền <code>read_registry</code> và <code>write_registry</code> sẽ chặn mọi job ghi đè tag SHA đã tồn tại."
    ],
    [
     "Protected container tags guarantee immutability for every role including Maintainer, so the modified image could only have been pushed under the <code>:latest</code> tag.",
     "Protected container tag bảo đảm bất biến với mọi vai trò kể cả Maintainer, nên ảnh bị sửa chỉ có thể bị đẩy lên dưới tên tag <code>:latest</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A protected container tag only restricts tag overwrites and deletions by user role, and because <code>CI_JOB_TOKEN</code> inherits the pipeline triggerer's permissions, code running in a Maintainer's pipeline can still overwrite it. Recording the pushed image digest via <code>docker inspect</code> and deploying by <code>@sha256:...</code> ensures a moved tag cannot change what gets deployed, while immutable container tags (Ultimate) forbid overwrites for all roles. Registries do not treat 40-char SHA tags as immutable by convention.",
   "gtVi": "Protected container tag chỉ giới hạn theo vai trò, và do <code>CI_JOB_TOKEN</code> mang quyền của người kích hoạt pipeline nên mã độc trong job của Maintainer vẫn đẩy đè được. Ghi lại digest bằng <code>docker inspect</code> rồi deploy theo <code>@sha256:...</code> giúp bản triển khai không bị đổi dù tag bị trỏ lại, còn chặn ghi đè ở mọi vai trò cần immutable tag (gói Ultimate). Tag SHA 40 ký tự chỉ là quy ước đặt tên chứ registry không tự khoá."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-2-environments",
   "en": "Commit B breaks production after deployment. On GitLab's <b>Operate → Environments → production</b> page, an engineer clicks <b>Rollback environment</b> next to the earlier successful deployment of Commit A, but the new rollback job immediately fails. What does GitLab's Rollback button actually execute, and what is a common cause of this failure?",
   "vi": "Commit B làm lỗi production sau khi deploy. Ở trang <b>Operate → Environments → production</b> trên GitLab, kỹ sư bấm <b>Rollback environment</b> cạnh lần deploy thành công trước đó của Commit A, nhưng job lùi bản hỏng ngay. Nút Rollback của GitLab thật sự chạy cái gì, và nguyên nhân hay gặp nào khiến nó hỏng?",
   "pa": [
    [
     "It re-runs only Commit A's deploy job without rebuilding, so it fails if Commit A's build artifact expired or its SHA image tag was deleted.",
     "Nó chỉ chạy lại job deploy của Commit A chứ không build lại, nên hỏng nếu artifact của Commit A hết hạn hoặc tag ảnh SHA cũ đã bị dọn."
    ],
    [
     "It runs <code>git revert</code> on <code>main</code> and triggers a full pipeline from scratch, so it fails whenever Commit A's old unit tests no longer pass on newer runners.",
     "Nó chạy <code>git revert</code> trên <code>main</code> rồi kích hoạt lại toàn bộ pipeline từ đầu, nên hỏng khi bộ unit test cũ của Commit A không còn chạy qua trên runner mới."
    ],
    [
     "It restores a server snapshot managed by GitLab Runner, failing whenever <code>resource_group: production</code> stays in default <code>unordered</code> mode.",
     "Nó phục hồi ảnh chụp đĩa do GitLab Runner quản lý, nên hỏng khi <code>resource_group: production</code> vẫn để chế độ <code>unordered</code>."
    ],
    [
     "It replays Commit A's build and deploy jobs while rolling back PostgreSQL migrations, failing if the DB user lacks superuser rights.",
     "Nó chạy lại cả build lẫn deploy của Commit A và tự lùi migration PostgreSQL, nên hỏng nếu tài khoản CSDL thiếu quyền superuser."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab's Rollback button does not revert Git history, restore snapshots, or re-run upstream build jobs; it only triggers a new deployment running the deploy job from the older commit. If that job depends on expired CI artifacts or a container image removed by a cleanup policy (or if a DB migration broke backward compatibility), the rollback fails. That is why rollback targets should live in a container registry with retention rules protecting recent releases.",
   "gtVi": "Nút Rollback của GitLab không tạo commit <code>git revert</code>, không tua ngược snapshot hay chạy lại job build; nó chỉ chạy lại đúng job deploy với mã của commit cũ. Vì thế nếu artifact đã hết hạn, ảnh cũ trong registry bị xoá, hoặc schema CSDL đã mất tương thích ngược thì job lùi sẽ hỏng. Phương án nói GitLab tự lùi migration hay tự <code>git revert</code> là hiểu nhầm phổ biến."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-4-bao-mat-gitlab",
   "en": "You add a scheduled GitLab CI restore drill using a fresh <code>postgres:18</code> service container to test nightly <code>pg_dump -Fc</code> backups. The script runs:<pre><code>pg_restore --exit-on-error --no-owner -d \"$db\" \"$file\"</code></pre>The drill fails with <code>ERROR: role \"labflow_app\" does not exist</code> on a <code>GRANT SELECT,INSERT</code> statement, even though the dump file is intact. Why did it fail, and what else must real disaster recovery cover?",
   "vi": "Bạn thêm job diễn tập phục hồi theo lịch trên GitLab CI dùng service container <code>postgres:18</code> trống để kiểm bản sao lưu <code>pg_dump -Fc</code> hằng đêm. Script chạy:<pre><code>pg_restore --exit-on-error --no-owner -d \"$db\" \"$file\"</code></pre>Diễn tập đỏ với lỗi <code>ERROR: role \"labflow_app\" does not exist</code> tại lệnh <code>GRANT SELECT,INSERT</code> dù tệp dump hoàn toàn lành. Vì sao bị lỗi này và phục hồi thảm hoạ thật còn phải lo gì?",
   "pa": [
    [
     "<code>--no-owner</code> still runs <code>GRANT</code>/<code>REVOKE</code>; add <code>--no-privileges</code> for the drill, and back up roles via <code>pg_dumpall --globals-only</code> for real recovery.",
     "<code>--no-owner</code> vẫn chạy <code>GRANT</code>/<code>REVOKE</code>; thêm <code>--no-privileges</code> khi diễn tập, còn phục hồi thật phải sao lưu role bằng <code>pg_dumpall --globals-only</code>."
    ],
    [
     "<code>pg_dump -Fc</code> uses an older format incompatible with PostgreSQL 18; switch to plain SQL piped to <code>gzip</code> without <code>pipefail</code> so missing roles are ignored automatically.",
     "<code>pg_dump -Fc</code> dùng định dạng cũ không khớp PostgreSQL 18; hãy chuyển sang xuất SQL thường nối đường ống vào <code>gzip</code> không bật <code>pipefail</code> để tự bỏ qua role thiếu."
    ],
    [
     "<code>--exit-on-error</code> turns warnings into fatal errors; drop it so the drill passes and proves the database and roles restored cleanly.",
     "<code>--exit-on-error</code> biến cảnh báo thành lỗi dừng; chỉ cần bỏ nó đi là diễn tập xanh và chứng minh CSDL cùng role đã ổn."
    ],
    [
     "The dump was corrupted because <code>pg_dump</code> ran live; switch the drill to checking that the backup file is over 0 bytes.",
     "Tệp dump bị hỏng vì <code>pg_dump</code> chạy lúc CSDL còn sống; hãy đổi diễn tập sang kiểm tệp sao lưu lớn hơn 0 byte."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>--no-owner</code> only omits <code>ALTER ... OWNER TO</code> statements; <code>GRANT</code>/<code>REVOKE</code> statements still fail on a blank Postgres instance unless <code>--no-privileges</code> is also passed. Furthermore, <code>pg_dump</code> does not back up cluster-wide roles, so real disaster recovery needs a separate <code>pg_dumpall --globals-only</code> backup loaded before restoring without skipping privileges. Dropping <code>--exit-on-error</code> would silently hide genuine restore errors.",
   "gtVi": "Cờ <code>--no-owner</code> chỉ bỏ lệnh gán chủ sở hữu chứ không bỏ các lệnh cấp quyền <code>GRANT</code>/<code>REVOKE</code>, nên chạy trên Postgres trống sẽ đỏ trừ khi thêm <code>--no-privileges</code>. Ngoài ra <code>pg_dump</code> không chứa role ở mức cụm, nên phục hồi thật phải có thêm bản <code>pg_dumpall --globals-only</code> nạp trước. Bỏ <code>--exit-on-error</code> sẽ che mất cả lỗi phục hồi nghiêm trọng khác."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-5-gitlab-khac",
   "en": "A JavaScript project on GitLab 18+ Free uses <code>stages: [test, gate, deploy]</code> and a <code>workflow:rules</code> block that runs merge request pipelines. A developer adds:<pre><code>include:\n  - template: Jobs/SAST.gitlab-ci.yml\nvariables:\n  SAST_EXCLUDED_PATHS: \"docs\"\nsecurity-gate:\n  stage: gate\n  needs: [semgrep-sast]\n  script: [node ci/cong-bao-mat.mjs gl-sast-report.json ci/ngoai-le.json]\n  rules:\n    - if: $CI_PIPELINE_SOURCE == \"merge_request_event\"\n    - if: $CI_COMMIT_BRANCH</code></pre>Choose TWO problems that occur with this configuration.",
   "vi": "Một dự án JavaScript trên GitLab Free (bản 18+) dùng <code>stages: [test, gate, deploy]</code> và có <code>workflow:rules</code> tạo merge request pipeline. Lập trình viên thêm đoạn sau:<pre><code>include:\n  - template: Jobs/SAST.gitlab-ci.yml\nvariables:\n  SAST_EXCLUDED_PATHS: \"docs\"\nsecurity-gate:\n  stage: gate\n  needs: [semgrep-sast]\n  script: [node ci/cong-bao-mat.mjs gl-sast-report.json ci/ngoai-le.json]\n  rules:\n    - if: $CI_PIPELINE_SOURCE == \"merge_request_event\"\n    - if: $CI_COMMIT_BRANCH</code></pre>Chọn HAI vấn đề xảy ra với cấu hình này.",
   "pa": [
    [
     "<code>SAST_EXCLUDED_PATHS: \"docs\"</code> replaces the default exclusions (<code>spec, test, tests, tmp</code>) instead of appending, causing test directories to be scanned.",
     "<code>SAST_EXCLUDED_PATHS: \"docs\"</code> thay hẳn danh sách loại trừ mặc định (<code>spec, test, tests, tmp</code>) thay vì nối thêm, làm các thư mục test bị quét lại."
    ],
    [
     "Without <code>AST_ENABLE_MR_PIPELINES: \"true\"</code>, <code>semgrep-sast</code> is omitted from MR pipelines, so GitLab fails to create the MR pipeline because <code>security-gate</code> needs it.",
     "Thiếu <code>AST_ENABLE_MR_PIPELINES: \"true\"</code> nên <code>semgrep-sast</code> không có mặt trong MR pipeline, khiến GitLab báo lỗi không tạo được pipeline vì <code>security-gate</code> cần nó."
    ],
    [
     "<code>Jobs/SAST.gitlab-ci.yml</code> is unavailable on GitLab Free, so <code>semgrep-sast</code> fails to pull its scanner image on both branches and MRs.",
     "<code>Jobs/SAST.gitlab-ci.yml</code> không chạy được trên GitLab gói Free, nên <code>semgrep-sast</code> lỗi ngay bước tải ảnh quét trên cả nhánh lẫn MR."
    ],
    [
     "<code>security-gate</code> cannot open <code>gl-sast-report.json</code> because the SAST template omits it from <code>artifacts:paths</code> and never passes the report file downstream.",
     "<code>security-gate</code> không mở được <code>gl-sast-report.json</code> vì template SAST không khai nó trong <code>artifacts:paths</code> nên job sau không tải được tệp."
    ],
    [
     "Because <code>semgrep-sast</code> sets <code>allow_failure: false</code> by default, any Medium vulnerability stops the pipeline before <code>security-gate</code> runs.",
     "Do <code>semgrep-sast</code> mặc định có <code>allow_failure: false</code>, mọi phát hiện mức Medium đều đã chặn pipeline trước khi tới lượt <code>security-gate</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "First, setting <code>SAST_EXCLUDED_PATHS</code> completely overrides the defaults (<code>spec, test, tests, tmp</code>), so you must copy them and append <code>docs</code>. Second, on GitLab 18+ security templates default to branch pipelines unless <code>AST_ENABLE_MR_PIPELINES: \"true\"</code> is set, so <code>semgrep-sast</code> is absent in MR pipelines and breaks <code>security-gate</code>'s <code>needs</code>. Basic SAST works on Free, its template lists <code>gl-sast-report.json</code> in both <code>reports</code> and <code>paths</code>, and <code>.sast-analyzer</code> sets <code>allow_failure: true</code>.",
   "gtVi": "Thứ nhất, đặt <code>SAST_EXCLUDED_PATHS</code> sẽ ghi đè toàn bộ mặc định (<code>spec, test, tests, tmp</code>), nên phải chép đủ mặc định rồi nối thêm <code>docs</code>. Thứ hai, trên GitLab 18+ template bảo mật mặc định chỉ chạy ở branch pipeline trừ khi bật <code>AST_ENABLE_MR_PIPELINES: \"true\"</code>, khiến <code>semgrep-sast</code> vắng mặt ở MR và làm <code>needs</code> của <code>security-gate</code> lỗi tạo pipeline. SAST cơ bản vẫn chạy ở gói Free, template khai báo cáo ở cả <code>paths</code> lẫn <code>reports</code>, và <code>allow_failure</code> mặc định là <code>true</code>."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-1-ban-goc",
   "en": "In acceptance test T6 of a GitHub Actions pipeline port (where <code>test</code> runs unit tests and <code>ci/smoke.sh</code> checking <code>/api/phong</code> before <code>build</code> and <code>deploy</code>), you must prove that <code>ci/deploy.sh</code> rolls back to the previous release when <code>/api/phong</code> returns HTTP 404 after deployment. A teammate suggests deleting the <code>/api/phong</code> route in <code>src/server.mjs</code> and pushing to <code>main</code>. Why will that fail to test rollback, and how should you trigger T6?",
   "vi": "Trong phép thử nghiệm thu T6 khi port pipeline GitHub Actions (trong đó job <code>test</code> chạy unit test và <code>ci/smoke.sh</code> kiểm <code>/api/phong</code> trước <code>build</code> và <code>deploy</code>), bạn cần chứng minh <code>ci/deploy.sh</code> tự quay lui về bản trước khi <code>/api/phong</code> trả HTTP 404 sau deploy. Đồng nghiệp đề nghị xoá route <code>/api/phong</code> trong <code>src/server.mjs</code> rồi đẩy lên <code>main</code>. Vì sao cách đó không thử được quay lui, và nên gây T6 thế nào?",
   "pa": [
    [
     "Deleting the route fails in <code>test</code> before reaching <code>deploy</code>; push a valid commit and return 404 on the test server only for that SHA.",
     "Xoá route sẽ đỏ ngay ở <code>test</code> trước khi tới <code>deploy</code>; hãy đẩy commit lành rồi cho máy chủ thử trả 404 riêng cho đúng SHA đó."
    ],
    [
     "GitHub Actions skips <code>deploy</code> automatically whenever <code>src/server.mjs</code> changes in the same commit; delete the route in a separate commit and re-run only <code>deploy</code>.",
     "GitHub Actions tự bỏ qua <code>deploy</code> khi <code>src/server.mjs</code> đổi trong cùng commit; hãy xoá route ở commit riêng rồi bấm chạy lại mỗi job <code>deploy</code>."
    ],
    [
     "Deleting the route causes <code>docker build</code> to fail because <code>Dockerfile</code> checks every HTTP endpoint at build time; instead block <code>/api/phong</code> globally on the proxy for all versions.",
     "Xoá route làm <code>docker build</code> hỏng vì <code>Dockerfile</code> kiểm mọi route HTTP lúc dựng ảnh; thay vào đó hãy chặn <code>/api/phong</code> trên proxy cho mọi phiên bản."
    ],
    [
     "<code>ci/deploy.sh</code> only rolls back when SSH exits with code 2, not when smoke tests return 404; test T6 by passing <code>latest</code> instead of a 40-character SHA.",
     "<code>ci/deploy.sh</code> chỉ quay lui khi lệnh SSH thoát mã 2 chứ không quay lui khi smoke test gặp 404; hãy thử T6 bằng cách truyền chữ <code>latest</code> thay cho SHA 40 ký tự."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because the <code>test</code> job runs <code>ci/smoke.sh</code>, code missing <code>/api/phong</code> is caught at <code>test</code> and never builds or deploys. To exercise deploy-time rollback, merge a valid commit and configure the staging server or proxy to return 404 on <code>/api/phong</code> specifically for that test SHA. Blocking the route globally for all versions would also break the post-rollback smoke check on the previous version.",
   "gtVi": "Do job <code>test</code> đã chạy <code>ci/smoke.sh</code> nên mã thiếu route <code>/api/phong</code> bị chặn đỏ ngay ở bước test, không đi tới bước deploy. Để thử quay lui thật, hãy merge một commit vô hại rồi cho máy chủ thử hoặc proxy trả 404 ở <code>/api/phong</code> chỉ khi đang chạy đúng SHA thử đó. Nếu chặn 404 cho mọi phiên bản thì sau khi quay lui về bản cũ, bước smoke lại cũng sẽ hỏng theo."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-2-sang-jenkins",
   "en": "A customer bans the Lockable Resources plugin. A teammate removes <code>lock(resource: 'labflow-production')</code> from <code>Jenkinsfile.deploy</code> (which has a 24-hour <code>input</code> approval stage followed by <code>milestone(2)</code>) and adds <code>options { disableConcurrentBuilds() }</code> at the pipeline level instead. Build #41 is waiting at <code>input</code> when commit #42 triggers a new deploy build. What happens?",
   "vi": "Khách hàng không cho cài plugin Lockable Resources. Đồng nghiệp bỏ <code>lock(resource: 'labflow-production')</code> khỏi <code>Jenkinsfile.deploy</code> (có stage <code>input</code> chờ duyệt tối đa 24 giờ và <code>milestone(2)</code>) rồi đặt <code>options { disableConcurrentBuilds() }</code> ở cấp pipeline. Lượt #41 đang chờ duyệt ở <code>input</code> thì commit #42 kích hoạt lượt deploy mới. Chuyện gì xảy ra?",
   "pa": [
    [
     "Build #42 stays queued until #41 finishes, times out, or is manually aborted, so #42 cannot reach <code>milestone</code> to supersede #41.",
     "Lượt #42 bị kẹt ở hàng đợi tới khi #41 xong, hết hạn hoặc bị Abort tay, nên #42 không tới được <code>milestone</code> để huỷ #41."
    ],
    [
     "Build #42 automatically aborts #41 upon entering the queue because <code>disableConcurrentBuilds()</code> sets <code>abortPrevious: true</code>.",
     "Lượt #42 tự huỷ #41 ngay khi vào hàng đợi vì <code>disableConcurrentBuilds()</code> mặc định bật <code>abortPrevious: true</code>."
    ],
    [
     "Build #42 runs right up to <code>input</code> alongside #41 because <code>disableConcurrentBuilds()</code> only locks stages that allocate an agent, not stages using <code>agent none</code>.",
     "Lượt #42 vẫn chạy tới bước <code>input</code> song song với #41 vì <code>disableConcurrentBuilds()</code> chỉ khoá các stage có giữ agent, không khoá stage dùng <code>agent none</code>."
    ],
    [
     "Both builds run <code>deploy</code> simultaneously because <code>disableConcurrentBuilds()</code> is ignored when <code>parameters</code> exist.",
     "Cả hai lượt cùng chạy <code>deploy</code> đồng thời vì <code>disableConcurrentBuilds()</code> bị bỏ qua khi job có <code>parameters</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>disableConcurrentBuilds()</code> prevents a second build from starting at all until the first build finishes—even while the first build is paused at <code>input</code> without an agent. As a result, #42 stays queued until #41 is approved and finishes, hits its 24-hour timeout, or is manually aborted, so #42 can never enter the pipeline to reach <code>milestone</code> and supersede #41. By default, <code>abortPrevious</code> is <code>false</code>, so #41 is not auto-aborted.",
   "gtVi": "<code>disableConcurrentBuilds()</code> chặn toàn bộ lượt mới không cho bắt đầu chừng nào lượt cũ chưa kết thúc, kể cả khi lượt cũ chỉ đang đứng chờ ở <code>input</code>. Vì vậy #42 bị giữ ngoài hàng đợi tới khi #41 được duyệt chạy xong, hết hạn 24 giờ hoặc bị bấm Abort tay, nên không vào tới <code>milestone</code> để huỷ #41. Phương án nói mặc định bật <code>abortPrevious: true</code> là sai (mặc định là <code>false</code>)."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-3-sang-gitlab",
   "en": "On GitLab Premium, a project protects the <code>production</code> environment with 1 required approval and keeps default approval settings. Engineer <code>dev-a</code> (in both the deployers and approvers lists) merges an MR into <code>main</code>, and the manual <code>deploy</code> job pauses. Reviewer <code>lead-b</code> (in the approvers list) opens Operate → Environments and clicks <b>Approve</b>. Which statement is true?",
   "vi": "Trên GitLab gói Premium, một project bật protected environment cho <code>production</code> với 1 lượt duyệt bắt buộc và giữ cài đặt duyệt mặc định. Kỹ sư <code>dev-a</code> (nằm trong cả danh sách được deploy lẫn người duyệt) gộp MR vào <code>main</code> và job tay <code>deploy</code> đứng chờ. Người duyệt <code>lead-b</code> (trong danh sách người duyệt) vào Operate → Environments bấm <b>Approve</b>. Câu nào đúng?",
   "pa": [
    [
     "<code>dev-a</code> cannot self-approve by default, and after <code>lead-b</code> approves, <code>deploy</code> still waits until an authorized deployer clicks play.",
     "Mặc định <code>dev-a</code> không tự duyệt được, và sau khi <code>lead-b</code> duyệt thì <code>deploy</code> vẫn chờ người có quyền bấm nút chạy."
    ],
    [
     "Once <code>lead-b</code> clicks Approve, GitLab immediately starts <code>deploy</code> automatically, matching GitHub Actions reviewers.",
     "Ngay khi <code>lead-b</code> bấm Approve, GitLab lập tức tự cho <code>deploy</code> chạy ngay giống bên GitHub Actions."
    ],
    [
     "Because <code>dev-a</code> is listed as an approver, <code>dev-a</code> can self-approve by default unless an admin enables a separate \"Prevent self-review\" checkbox like GitHub.",
     "Vì <code>dev-a</code> có tên trong danh sách người duyệt nên mặc định <code>dev-a</code> tự duyệt được, trừ khi quản trị viên bật riêng ô cấm tự duyệt như bên GitHub."
    ],
    [
     "After <code>lead-b</code> approves, only an instance admin can click play on <code>deploy</code>, since approvers and deployers cannot overlap.",
     "Sau khi <code>lead-b</code> duyệt xong, chỉ quản trị viên máy chủ GitLab mới bấm chạy <code>deploy</code> được vì hai vai trò loại trừ nhau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Two GitLab deployment approval defaults frequently surprise engineers porting from GitHub Actions: first, the pipeline triggerer is blocked from self-approving by default (the opposite of GitHub, where prevent-self-review is opt-in); second, reaching the required approvals unlocks the job but does not run it automatically—an authorized deployer must still click play. Administrators can approve or reject deployments, but regular authorized deployers (like <code>dev-a</code>) can trigger the job once approved.",
   "gtVi": "Có hai mặc định của deployment approvals trên GitLab hay làm người chuyển từ GitHub Actions bất ngờ: mặc định người kích hoạt pipeline không được tự duyệt (ngược với GitHub phải tự bật cấm tự duyệt), và đủ số duyệt rồi thì job vẫn đứng chờ chứ không tự chạy, phải có người thuộc danh sách được deploy bấm nút chạy. Quản trị viên có thể duyệt/từ chối, nhưng không phải chỉ quản trị viên mới bấm chạy được."
  },
  {
   "ch": 9,
   "nguon": "jgc-9-5-nen-ci-khac",
   "en": "You inherit a repo using CircleCI. In <code>.circleci/config.yml</code>, someone accidentally removed <code>requires: [hold]</code> from the <code>deploy</code> job:<pre><code>workflows:\n  release:\n    jobs:\n      - test\n      - build:\n          requires: [test]\n          filters: pipeline.git.branch == \"main\"\n      - hold:\n          type: approval\n          requires: [build]\n          filters: pipeline.git.branch == \"main\"\n      - deploy:\n          context: production\n          filters: pipeline.git.branch == \"main\"</code></pre>The config validates with no errors. What happens on a push to <code>main</code>?",
   "vi": "Bạn tiếp nhận một repo dùng CircleCI. Trong <code>.circleci/config.yml</code>, có người lỡ xoá dòng <code>requires: [hold]</code> ở job <code>deploy</code>:<pre><code>workflows:\n  release:\n    jobs:\n      - test\n      - build:\n          requires: [test]\n          filters: pipeline.git.branch == \"main\"\n      - hold:\n          type: approval\n          requires: [build]\n          filters: pipeline.git.branch == \"main\"\n      - deploy:\n          context: production\n          filters: pipeline.git.branch == \"main\"</code></pre>Cấu hình vẫn hợp lệ cú pháp. Khi push lên <code>main</code>, chuyện gì xảy ra?",
   "pa": [
    [
     "<code>deploy</code> has no <code>requires</code>, so it starts immediately in parallel with <code>test</code>, bypassing <code>test</code>, <code>build</code>, and the <code>hold</code> approval step.",
     "<code>deploy</code> không có <code>requires</code> nên chạy ngay từ đầu song song với <code>test</code>, bỏ qua luôn <code>test</code>, <code>build</code> và bước duyệt <code>hold</code>."
    ],
    [
     "CircleCI executes workflow jobs top-to-bottom by default, so <code>deploy</code> still waits for <code>hold</code> and only loses artifact passing from <code>build</code>.",
     "CircleCI mặc định chạy các job trong workflow từ trên xuống dưới nên <code>deploy</code> vẫn chờ <code>hold</code>, chỉ mất phần truyền artifact từ <code>build</code>."
    ],
    [
     "The <code>hold</code> job is marked <code>type: approval</code>, which acts as a global barrier for the entire workflow and still blocks <code>deploy</code> until clicked.",
     "Job <code>hold</code> có <code>type: approval</code> đóng vai trò hàng rào cho cả workflow nên vẫn chặn <code>deploy</code> cho tới khi có người bấm."
    ],
    [
     "Because <code>deploy</code> attaches <code>context: production</code>, CircleCI automatically waits for <code>test</code> and <code>build</code> to succeed before injecting context variables.",
     "Vì <code>deploy</code> gắn <code>context: production</code> nên CircleCI tự động đợi <code>test</code> và <code>build</code> xanh xong mới bơm biến của context vào để chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In CircleCI workflows, jobs run in parallel unless constrained by <code>requires</code>. Without <code>requires: [hold]</code>, <code>deploy</code> starts right alongside <code>test</code>—completely bypassing <code>test</code>, <code>build</code>, and the approval gate. An approval job does not act as a global barrier (unlike Buildkite's <code>wait</code>/<code>block</code>), and attaching a <code>context</code> only supplies environment variables rather than adding job dependencies.",
   "gtVi": "Trong workflow của CircleCI, các job không khai <code>requires</code> sẽ chạy ngay từ đầu và song song với nhau. Mất dòng <code>requires: [hold]</code>, <code>deploy</code> chạy ngay cùng lúc với <code>test</code>, vượt qua cả test, build lẫn bước duyệt. Khác với <code>wait</code>/<code>block</code> của Buildkite, job <code>type: approval</code> không tự chặn cả workflow, còn <code>context</code> chỉ là túi biến môi trường."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-1-sao-luu-nang-cap",
   "en": "Right before upgrading a Dockerized Jenkins controller, you enable <b>Prepare for Shutdown</b>, wait for running builds to finish, and run your daily backup script. That script stops the Jenkins container, archives <code>JENKINS_HOME</code>, and automatically restarts the old container via an <code>EXIT</code> trap. You then take 15 minutes to edit <code>compose.yaml</code> before starting the new version. What rollback hazard did this introduce?",
   "vi": "Ngay trước khi nâng cấp Jenkins controller chạy Docker, bạn bật <b>Prepare for Shutdown</b>, chờ các build đang chạy xong rồi chạy script sao lưu hằng ngày. Script đó dừng container Jenkins, nén <code>JENKINS_HOME</code> rồi tự bật lại container cũ nhờ <code>trap EXIT</code>. Sau đó bạn mất 15 phút sửa <code>compose.yaml</code> rồi mới dựng bản mới. Cách làm này tạo ra rủi ro quay lui nào?",
   "pa": [
    [
     "Prepare for Shutdown is lost on restart, so restarting the old container lets cron, webhooks, and queued builds resume and makes the backup stale.",
     "Prepare for Shutdown mất sau khi khởi động lại, nên bật container cũ sẽ cho cron, webhook và hàng đợi chạy tiếp, làm bản sao lưu bị cũ."
    ],
    [
     "Running <code>docker compose stop</code> clears <code>secrets/master.key</code> from the volume, so restarting the old container regenerates a different key that cannot decrypt old credentials.",
     "Chạy <code>docker compose stop</code> xoá <code>secrets/master.key</code> khỏi volume nên bật lại container cũ sẽ sinh chìa khác không giải mã được credential cũ."
    ],
    [
     "The <code>EXIT</code> trap corrupts the archive if it starts Jenkins after <code>tar</code> completes, because Docker mounts volumes asynchronously for several minutes.",
     "<code>trap EXIT</code> làm hỏng tệp nén dù bật lại Jenkins sau khi <code>tar</code> xong, vì Docker gắn volume bất đồng bộ trong vài phút."
    ],
    [
     "Restarting the old container automatically sets <code>PLUGINS_FORCE_UPGRADE=true</code>, upgrading plugins on the old volume before you even change the image tag.",
     "Khởi động lại container cũ tự động bật <code>PLUGINS_FORCE_UPGRADE=true</code> khiến plugin bị nâng sẵn trên volume cũ trước cả khi bạn đổi tag ảnh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Prepare for Shutdown is an in-memory mode that disappears once Jenkins restarts. If your pre-upgrade backup script restarts the old controller, scheduled jobs, webhooks, and queued builds resume during those 15 minutes—meaning the backup no longer reflects the state right before upgrade and rolling back loses those builds (and risks build-number/image-tag collisions). Keep the old container stopped (like <code>--giu-dung</code>) between the final backup and starting the new image.",
   "gtVi": "Prepare for Shutdown không còn tác dụng sau khi Jenkins khởi động lại. Nếu script sao lưu tự bật lại container cũ, cron, webhook và build trong hàng đợi sẽ chạy tiếp trong 15 phút đó, làm gói sao lưu không còn khớp trạng thái ngay trước khi nâng và dễ mất build hoặc trùng số build/tag ảnh nếu phải quay lui. Vì vậy ngay trước khi nâng phải giữ container cũ dừng (như cờ <code>--giu-dung</code>) rồi lên thẳng bản mới."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-3-giam-sat",
   "en": "To quarantine flaky tests in a Declarative Jenkinsfile, you place a <code>test-quarantine</code> stage <b>after</b> the main <code>test</code> stage:<pre><code>stage('test-quarantine') {\n  steps {\n    catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {\n      sh 'node --test --test-reporter=junit --test-reporter-destination=junit-q.xml \"quarantine/*.test.js\"'\n    }\n  }\n  post { always { junit 'junit-q.xml' } }\n}</code></pre>When a quarantined test fails, the entire build still turns <code>UNSTABLE</code>. Why, and what else is wrong with the stage order?",
   "vi": "Để cách ly test chập chờn trong Declarative Jenkinsfile, bạn đặt stage <code>test-quarantine</code> ở <b>sau</b> stage <code>test</code> chính:<pre><code>stage('test-quarantine') {\n  steps {\n    catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {\n      sh 'node --test --test-reporter=junit --test-reporter-destination=junit-q.xml \"quarantine/*.test.js\"'\n    }\n  }\n  post { always { junit 'junit-q.xml' } }\n}</code></pre>Khi một test trong thư mục cách ly hỏng, cả lượt build vẫn bị đổi sang <code>UNSTABLE</code>. Vì sao, và vị trí của stage này có điểm dở gì?",
   "pa": [
    [
     "<code>junit</code> needs <code>skipMarkingBuildUnstable: true</code> or it still marks the build <code>UNSTABLE</code>; putting quarantine after <code>test</code> skips it whenever <code>test</code> fails.",
     "<code>junit</code> thiếu <code>skipMarkingBuildUnstable: true</code> nên vẫn kéo build về <code>UNSTABLE</code>; đặt sau <code>test</code> làm nó bị bỏ qua mỗi khi <code>test</code> đỏ."
    ],
    [
     "<code>catchError</code> ignores shell exit code 1 unless wrapped in <code>try/catch</code> inside a <code>script</code> block; also, placing quarantine after <code>test</code> causes both stages to overwrite the same XML file.",
     "<code>catchError</code> bỏ qua mã thoát 1 của lệnh shell trừ khi bọc <code>try/catch</code> trong <code>script</code>; ngoài ra đặt sau <code>test</code> làm hai stage ghi đè chung một tệp XML."
    ],
    [
     "<code>stageResult: 'UNSTABLE'</code> always forces <code>buildResult</code> to match; set both to <code>SUCCESS</code> and move quarantine into <code>post { failure }</code>.",
     "<code>stageResult: 'UNSTABLE'</code> luôn kéo <code>buildResult</code> theo; hãy đặt cả hai là <code>SUCCESS</code> rồi dời cách ly vào <code>post { failure }</code>."
    ],
    [
     "<code>post { always }</code> runs before <code>catchError</code> resets the build status; move <code>junit</code> into <code>steps</code> so no extra flags are needed.",
     "<code>post { always }</code> chạy trước khi <code>catchError</code> đặt lại trạng thái; chuyển <code>junit</code> vào <code>steps</code> là build giữ nguyên <code>SUCCESS</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Even though <code>catchError</code> keeps <code>buildResult: 'SUCCESS'</code>, the <code>junit</code> step inspects the XML report and marks the build <code>UNSTABLE</code> on any failure unless <code>skipMarkingBuildUnstable: true</code> is set. In addition, placing <code>test-quarantine</code> before <code>test</code> ensures it still runs and records trend data even when a main test fails (since quarantine never breaks the build). The XML filenames here are already distinct (<code>junit-q.xml</code>).",
   "gtVi": "Dù <code>catchError</code> giữ <code>buildResult: 'SUCCESS'</code>, bước <code>junit</code> sau đó đọc tệp XML thấy test hỏng sẽ tự kéo trạng thái cả build xuống <code>UNSTABLE</code> trừ khi khai thêm <code>skipMarkingBuildUnstable: true</code>. Ngoài ra nên đặt <code>test-quarantine</code> đứng trước <code>test</code> vì nó không làm hỏng build; đặt sau thì mỗi lần <code>test</code> đỏ nó bị bỏ qua và bạn mất dữ liệu theo dõi test chập chờn."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-4-su-co",
   "en": "After a CI tooling update, a Jenkins job fails with:<pre><code>java.lang.UnsupportedClassVersionError: App has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0</code></pre>How do you interpret these version numbers and respond safely?",
   "vi": "Sau một đợt cập nhật công cụ CI, một job Jenkins đỏ với lỗi:<pre><code>java.lang.UnsupportedClassVersionError: App has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0</code></pre>Bạn đọc hai con số phiên bản này thế nào và xử lý ra sao cho an toàn?",
   "pa": [
    [
     "Bytecode targets Java 25 (69) while the JVM is Java 21 (65); upgrade the agent JVM for Jenkins components, or compile app code with <code>--release 21</code>.",
     "Bytecode nhắm Java 25 (69) còn máy đang chạy Java 21 (65); nâng Java của agent nếu là thành phần Jenkins, hoặc biên dịch app bằng <code>--release 21</code>."
    ],
    [
     "The bytecode was compiled for Java 17 (version 65) and rejected by a newer Java 21 JVM (version 69) because Java cannot execute older class files; recompile everything on Java 25.",
     "Bytecode được biên dịch cho Java 17 (version 65) và bị Java 21 mới hơn (version 69) từ chối vì JVM không chạy được tệp class cũ hơn; hãy biên dịch lại mọi thứ bằng Java 25."
    ],
    [
     "Class version 69.0 means a truncated <code>.jar</code> from a full agent disk; run <code>docker system prune -af</code> and retry on the same agent.",
     "Class version 69.0 báo tệp <code>.jar</code> bị cụt do đĩa agent đầy; hãy chạy <code>docker system prune -af</code> rồi bấm chạy lại trên đúng agent đó."
    ],
    [
     "The Jenkins controller is running a newer plugin than the Git server; downgrade the Git plugin to version 65.0 via Plugin Manager.",
     "Controller Jenkins đang chạy plugin mới hơn máy chủ Git; hãy hạ cấp plugin Git về bản 65.0 trong mục quản lý plugin."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Java class file major version equals <code>Java version + 44</code>, so 69.0 is Java 25 and 65.0 is Java 21: the running JVM is older than the compiler target. The safe fix depends on ownership—upgrade the agent's JVM for Jenkins agent/plugin skew, or pass <code>javac --release 21</code> for application code so you do not rush an untested JVM upgrade onto production servers. Newer JVMs are backward-compatible with older class versions, not the reverse.",
   "gtVi": "Số phiên bản tệp class của Java bằng <code>phiên bản Java + 44</code>, nên 69.0 là Java 25 còn 65.0 là Java 21: máy đang chạy JVM cũ hơn bản đã biên dịch. Cách sửa tuỳ lớp lỗi thuộc về ai: nâng Java của agent nếu là agent/plugin Jenkins, còn với mã ứng dụng thì biên dịch bằng <code>javac --release 21</code> thay vì vội nâng Java trên production khi chưa thử. JVM mới chạy được class cũ chứ không phải ngược lại."
  },
  {
   "ch": 10,
   "nguon": "jgc-10-5-kho-artifact",
   "en": "Your company hosts an internal npm package <code>labflow-utils@1.0.0</code> in a Nexus <code>hosted</code> repository. Developers and CI point <code>.npmrc</code> to <code>npm-group</code>, which combines <code>npm-hosted</code> and an <code>npm-proxy</code> to <code>npmjs.org</code>. An attacker publishes <code>labflow-utils@99.0.0</code> publicly on <code>npmjs.org</code>, and the group merges versions so CI installs <code>99.0.0</code>. Which set of controls properly prevents this dependency confusion?",
   "vi": "Công ty cất gói npm nội bộ <code>labflow-utils@1.0.0</code> trong kho <code>hosted</code> của Nexus. Máy dev và CI cùng trỏ <code>.npmrc</code> vào <code>npm-group</code> (gộp <code>npm-hosted</code> và <code>npm-proxy</code> ra <code>npmjs.org</code>). Kẻ xấu đăng gói <code>labflow-utils@99.0.0</code> lên <code>npmjs.org</code>, và kho gộp trộn các phiên bản khiến CI tải nhầm <code>99.0.0</code>. Tổ hợp biện pháp nào chặn đúng lỗ hổng dependency confusion này?",
   "pa": [
    [
     "Use an internal scope (<code>@labflow/</code>), route that scope directly to <code>npm-hosted</code>, and block internal names on <code>npm-proxy</code>.",
     "Đặt scope nội bộ (<code>@labflow/</code>), trỏ scope đó thẳng vào <code>npm-hosted</code> và đặt luật chặn tên nội bộ đi ra ngoài trên <code>npm-proxy</code>."
    ],
    [
     "Keep the unscoped name and commit <code>package-lock.json</code>, because a lockfile permanently prevents npm from ever contacting the public proxy even when adding or upgrading packages.",
     "Giữ nguyên tên không scope và commit <code>package-lock.json</code>, vì có lockfile thì npm sẽ không bao giờ hỏi kho proxy công khai nữa kể cả khi thêm hoặc nâng cấp gói."
    ],
    [
     "Add an <code>@labflow/</code> scope on the same unblocked <code>npm-group</code> URL; npm ignores public packages starting with <code>@</code>.",
     "Chỉ cần thêm scope <code>@labflow/</code> trên đúng <code>npm-group</code> không có luật chặn; npm tự bỏ qua bản công khai bắt đầu bằng <code>@</code>."
    ],
    [
     "Enable Nexus \"Disable redeploy\" on <code>npm-hosted</code> so it rejects higher versions coming from <code>npm-proxy</code>.",
     "Bật luật \"Disable redeploy\" trên <code>npm-hosted</code> để Nexus từ chối các phiên bản cao hơn đến từ <code>npm-proxy</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "To block dependency confusion, combine scoped internal names (registered on npmjs if needed), scope-specific routing to your hosted repo, and a proxy routing/exclude rule (BLOCK) so requests for internal names never reach public registries (and disable fallback forwarding on GitLab). A scope alone does not stop an unblocked group/proxy from merging external versions, and a lockfile only pins existing installs—not future additions or upgrades. \"Disable redeploy\" only stops overwriting an existing version inside <code>hosted</code>.",
   "gtVi": "Để chặn dependency confusion, cần kết hợp: đặt scope nội bộ, trỏ scope vào kho hosted và chặn tên/tiền tố nội bộ ngay trên kho proxy (hoặc tắt tự chuyển tiếp ra npmjs.com trên GitLab). Chỉ thêm scope mà vẫn để kho gộp hỏi ra proxy không có luật chặn thì bản lạ vẫn lọt vào, còn lockfile không chặn được lúc thêm hay nâng gói. Luật \"Disable redeploy\" chỉ cấm ghi đè bản đã có trong kho hosted."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-1-cau-hoi-jenkins",
   "en": "In a Jenkins interview, you are asked two follow-up questions: (1) what security issue arises if you install a fresh Jenkins controller and put <code>agent any</code> in your Jenkinsfile, and (2) what happens if the controller restarts unexpectedly while a Pipeline build is running? Which answer is most accurate?",
   "vi": "Trong buổi phỏng vấn Jenkins, bạn nhận liền hai câu đào sâu: (1) cài mới Jenkins controller rồi viết <code>agent any</code> trong Jenkinsfile gây rủi ro bảo mật gì, và (2) nếu controller khởi động lại bất ngờ lúc một lượt Pipeline đang chạy thì sao? Câu trả lời nào chính xác nhất?",
   "pa": [
    [
     "Built-in node starts with executors so <code>agent any</code> can build next to secrets (set 0 and use labels); Pipeline persists state to survive restarts, though steps/plugins vary.",
     "Built-in node mặc định có executor nên <code>agent any</code> dễ chạy cạnh bí mật (đặt 0 và dùng label); Pipeline lưu trạng thái để sống qua khởi động lại, nhưng còn tuỳ bước và plugin."
    ],
    [
     "<code>agent any</code> is safe on a fresh controller because Jenkins sets built-in executors to 0 by default; however, any controller restart immediately kills all running Pipeline builds just like Freestyle jobs.",
     "<code>agent any</code> an toàn trên controller mới vì Jenkins mặc định đặt built-in node về 0 executor; tuy nhiên mọi lần khởi động lại controller đều giết sạch Pipeline đang chạy y như job Freestyle."
    ],
    [
     "<code>agent any</code> fails to schedule until at least two SSH agents are connected; and Pipeline builds are always guaranteed 100% lossless resume across restarts regardless of plugins.",
     "<code>agent any</code> không xếp lịch được chừng nào chưa nối ít nhất hai agent SSH; còn mọi lượt Pipeline được bảo đảm 100% chạy tiếp không mất gì sau khi khởi động lại bất kể plugin nào."
    ],
    [
     "<code>agent any</code> exposes credentials only if the pipeline uses Scripted syntax; in Declarative syntax, built-in node builds run inside an isolated Docker sandbox automatically.",
     "<code>agent any</code> chỉ làm lộ credential khi dùng Scripted pipeline; với Declarative, build trên built-in node tự động chạy bên trong một hộp cát Docker cô lập."
    ]
   ],
   "so_dung": 1,
   "gtEn": "According to Jenkins Controller Isolation documentation, a fresh controller allows builds on the built-in node unless you set its executors to 0, so <code>agent any</code> can execute untrusted code right beside <code>JENKINS_HOME</code> secrets. Unlike Freestyle jobs, Pipeline persists execution state to survive controller restarts, but you should still state the limit honestly: resumability depends on the specific steps and plugins in use.",
   "gtVi": "Theo tài liệu Controller Isolation của Jenkins, controller mới cài vẫn cho chạy build trên built-in node nếu bạn chưa đặt executor của nó về 0, nên <code>agent any</code> có thể cho mã chạy ngay cạnh bí mật trong <code>JENKINS_HOME</code>. Khác với Freestyle, Pipeline ghi trạng thái xuống đĩa để có thể chạy tiếp qua lần khởi động lại, nhưng vẫn phải nêu giới hạn trung thực là còn tuỳ bước và plugin cụ thể."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-2-cau-hoi-gitlab",
   "en": "In a GitLab CI interview, you are given this scenario: \"A teammate merged a feature into <code>main</code>, the pipeline icon is green (<code>passed</code>), yet the customer reports the new feature is not live in production. What do you check first?\" Which response follows the strongest diagnostic order?",
   "vi": "Trong buổi phỏng vấn GitLab CI, bạn gặp tình huống: \"Đồng đội vừa gộp tính năng vào <code>main</code>, biểu tượng pipeline xanh (<code>passed</code>), nhưng khách hàng báo production chưa có tính năng mới. Bạn kiểm gì trước?\" Câu trả lời nào đi đúng thứ tự chẩn đoán nhất?",
   "pa": [
    [
     "Verify whether <code>deploy</code> existed and actually ran (not still manual), check Operate → Environments for the SHA, and verify the live server's version.",
     "Xem job <code>deploy</code> có mặt và đã chạy chưa (hay còn chờ bấm tay), kiểm tra SHA trên trang Environments, rồi kiểm phiên bản thật của máy chủ."
    ],
    [
     "Ask the customer to clear their browser cache and hard-refresh, because a green pipeline on <code>main</code> proves GitLab already pushed the new container to production.",
     "Nhờ khách hàng xoá cache trình duyệt rồi tải lại trang, vì pipeline xanh trên <code>main</code> đã chứng minh GitLab đưa container mới lên production xong."
    ],
    [
     "Immediately click Retry on the entire pipeline so GitLab rebuilds from scratch, then check <code>config.toml</code> on the runner to see if <code>concurrent</code> is too low.",
     "Bấm chạy lại ngay cả pipeline để GitLab dựng lại từ đầu, sau đó mở <code>config.toml</code> của runner kiểm tra xem <code>concurrent</code> có bị đặt thấp quá không."
    ],
    [
     "Add <code>allow_failure: true</code> to the <code>deploy</code> job and remove <code>environment: production</code> so GitLab does not hold the deployment waiting for environment approval.",
     "Thêm <code>allow_failure: true</code> cho job <code>deploy</code> và xoá dòng <code>environment: production</code> để GitLab không giữ lượt deploy lại chờ duyệt."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A green <code>passed</code> pipeline only means the jobs that actually ran exited with code 0; a deploy job could have been excluded by <code>rules</code>, left unclicked with job-level <code>when: manual</code> (which defaults to <code>allow_failure: true</code>), or run a script that exited 0 without updating the server. Verifying job presence/execution, the Environments history, and the live version endpoint isolates the gap quickly, unlike blindly blaming browser cache or retrying a production deploy.",
   "gtVi": "Pipeline xanh (<code>passed</code>) chỉ nói các job đã chạy thoát mã 0: job deploy có thể bị <code>rules</code> loại, đang nằm chờ bấm vì đặt <code>when: manual</code> ở cấp job (mặc định <code>allow_failure: true</code>), hoặc script thoát 0 mà chưa thật sự đổi bản trên máy chủ. Soát job đã chạy chưa, sổ Environments ghi SHA nào và phiên bản thật trên server sẽ khoanh đúng lỗi, thay vì đổ cho cache trình duyệt hay vội bấm chạy lại."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-3-cau-chuyen",
   "en": "You want to publish your <code>labflow-ci</code> portfolio repo publicly on both GitHub and GitLab so interviewers can inspect it. You currently have a self-hosted runner on your laptop and a local Jenkins server on port 8082. Which setup is safe when making the repo public?",
   "vi": "Bạn muốn công khai repo hồ sơ <code>labflow-ci</code> trên cả GitHub lẫn GitLab để người phỏng vấn xem. Hiện bạn đang chạy một runner tự host trên laptop và một Jenkins cục bộ ở cổng 8082. Cách thiết lập nào an toàn khi chuyển repo sang công khai?",
   "pa": [
    [
     "Keep self-hosted runners off public GitHub repos, pause the local GitLab runner when unused, and keep Jenkins offline while committing redacted logs in <code>docs/</code>.",
     "Không gắn runner tự host cho repo GitHub công khai, tạm dừng runner GitLab khi không dùng, và không mở cổng Jenkins mà lưu log đã rà vào <code>docs/</code>."
    ],
    [
     "Keep your laptop's self-hosted runner attached to the public GitHub repo so every fork PR builds live, and expose port 8082 via a public tunnel so interviewers can browse Jenkins directly.",
     "Giữ nguyên runner tự host trên laptop gắn vào repo GitHub công khai để PR từ fork tự build, và mở cổng 8082 ra internet để người phỏng vấn vào xem trực tiếp Jenkins."
    ],
    [
     "Attach the same VPS deploy SSH key to both GitHub and GitLab so both platforms show a green deploy badge on every push, relying on <code>concurrency</code> and <code>resource_group</code> to prevent overlap.",
     "Gắn cùng một khoá SSH deploy VPS cho cả GitHub lẫn GitLab để hai bên cùng hiện huy hiệu xanh mỗi lần push, nhờ <code>concurrency</code> và <code>resource_group</code> chặn chạy chồng."
    ],
    [
     "Copy a sanitized version of your internship client's pipeline into the public repo after renaming variables to clear confidentiality rules.",
     "Chép pipeline thật của khách hàng ở kỳ thực tập sang repo công khai sau khi đổi tên biến là hết ràng buộc bảo mật."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitHub's security guidance warns against attaching self-hosted runners to public repos because anyone can open a PR and run arbitrary code on your machine. Likewise, exposing a local Jenkins controller to the internet creates unnecessary attack surface—saving inspected logs in <code>docs/</code> is safer—and GitLab's pipeline visibility should be reviewed explicitly. Giving both GitHub and GitLab the same deploy key also causes cross-platform deploy races because each platform's lock only sees its own jobs.",
   "gtVi": "Tài liệu bảo mật GitHub cảnh báo không gắn runner tự host cho repo công khai vì người lạ mở PR là chạy được mã trên máy bạn. Tương tự, không nên mở cổng Jenkins ở laptop ra internet mà hãy lưu log đã đọc kỹ vào <code>docs/</code>, đồng thời tạm dừng runner GitLab khi không dùng và kiểm quyền xem pipeline. Gắn chung khoá deploy cho hai nền còn làm hai bên deploy đua nhau vì khoá của nền này không thấy nền kia."
  },
  {
   "ch": 11,
   "nguon": "jgc-11-3-cau-chuyen",
   "en": "You benchmark a CI optimization on the same 8 passing tests across 5 runs before and 5 runs after:<pre><code>before (ms): 105000, 110000, 112000, 118000, 125000  (median 112 s)\nafter  (ms):  92000, 102000, 108000, 111000, 115000  (median 108 s)</code></pre>Under the honest-reporting rules in Lesson 11.3, why should you NOT claim \"the pipeline is definitively faster\" from this dataset?",
   "vi": "Bạn đo thử một thay đổi tối ưu CI trên cùng 8 test đạt, 5 lượt trước và 5 lượt sau:<pre><code>trước (ms): 105000, 110000, 112000, 118000, 125000  (trung vị 112 s)\nsau   (ms):  92000, 102000, 108000, 111000, 115000  (trung vị 108 s)</code></pre>Theo quy tắc báo số đo trung thực ở bài 11.3, vì sao bạn KHÔNG nên kết luận \"pipeline chắc chắn nhanh hơn\" từ bộ số này?",
   "pa": [
    [
     "The min–max ranges overlap (115 s &gt;= 105 s), so you should report the medians and full ranges honestly instead of claiming a proven speedup.",
     "Hai khoảng đo chồng lên nhau (115 s &gt;= 105 s), nên hãy báo trung vị cùng khoảng min–max trung thực thay vì khẳng định chắc chắn nhanh hơn."
    ],
    [
     "You must always compare the arithmetic mean instead of the median, and 5 runs is invalid unless you also drop the slowest test file from the \"after\" group.",
     "Luôn phải so trung bình cộng thay vì trung vị, và 5 lượt không hợp lệ trừ khi bạn bỏ bớt tệp test chậm nhất khỏi nhóm \"sau\"."
    ],
    [
     "Because 108 s is 4 seconds lower than 112 s, you can safely state \"3.6% faster\" as long as you keep the raw timings private so reviewers are not distracted by variance.",
     "Vì 108 s thấp hơn 112 s đúng 4 giây nên bạn cứ ghi \"nhanh hơn 3,6%\" và giấu số đo thô đi để người đọc không bị rối vì độ dao động."
    ],
    [
     "Comparing pipelines requires at least 50 runs on a single cold cache; any test run where the fastest \"after\" time is under 100 s is automatically an outlier.",
     "So sánh pipeline bắt buộc ít nhất 50 lượt trên cache nguội; mọi lượt đo có thời gian \"sau\" dưới 100 s đều tự động bị coi là nhiễu ngoại lai."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Lesson 11.3's comparison check (<code>so-sanh.mjs</code>) requires three conditions to claim a clear speedup: equal test counts, at least 5 runs per side, and non-overlapping ranges (<code>max(after) &lt; min(before)</code>). Here <code>115 s &gt;= 105 s</code>, so normal runner jitter could explain the 4-second median difference; reporting raw numbers, median, and min–max honestly is far more credible than citing a tiny percentage without raw data.",
   "gtVi": "Bộ kiểm của bài 11.3 (<code>so-sanh.mjs</code>) đòi đủ ba điều kiện mới được nói chắc là nhanh hơn: cùng số test đạt, ít nhất 5 lượt mỗi bên, và hai khoảng đo không chồng nhau (<code>max(sau) &lt; min(trước)</code>). Ở đây <code>115 s &gt;= 105 s</code> nên chênh lệch 4 giây có thể chỉ là dao động máy; báo thẳng trung vị cùng khoảng min–max trung thực hơn nhiều so với chỉ nêu phần trăm mà giấu số thô."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-1-jenkins",
   "en": "You hand over the capstone Jenkins setup from Lesson 12.1: controller, two SSH agents, and system credentials (including both agent SSH keys loaded from <code>/run/secrets/*</code>) are declared in JCasC + <code>plugins.txt</code>; <code>agent-ci</code> (labels <code>linux docker</code>) connects to a privileged <code>dind</code> service, <code>agent-deploy</code> (label <code>deploy</code>, <code>mode: EXCLUSIVE</code>) runs deploys, and folder credentials in <code>labflow-ci</code> / <code>labflow-deploy</code> are listed only in <code>credential-can-co.yaml</code> (not declared in JCasC/Job DSL). You simulate disaster recovery by deleting <code>capstone_home</code> and rebuilding from Git with <code>secrets/</code> intact. Choose TWO accurate statements.",
   "vi": "Bạn bàn giao bộ Jenkins cuối khoá ở bài 12.1: controller, hai agent nối qua SSH và các credential hệ thống (gồm hai khoá SSH của agent nạp từ <code>/run/secrets/*</code>) được khai bằng JCasC + <code>plugins.txt</code>; <code>agent-ci</code> (nhãn <code>linux docker</code>) nối tới dịch vụ <code>dind</code> bật privileged, <code>agent-deploy</code> (nhãn <code>deploy</code>, <code>mode: EXCLUSIVE</code>) chạy deploy, còn các credential gắn folder <code>labflow-ci</code> / <code>labflow-deploy</code> chỉ ghi danh sách trong <code>credential-can-co.yaml</code> (không khai bằng JCasC/Job DSL). Bạn diễn tập xoá volume <code>capstone_home</code> rồi dựng lại từ Git khi vẫn còn thư mục <code>secrets/</code>. Chọn HAI nhận định chính xác.",
   "pa": [
    [
     "Folder-scoped credentials, build history, deploy receipts, and audit logs are not restored automatically from JCasC/Git and require a backup or runbook steps.",
     "Credential gắn folder, lịch sử build, phiếu deploy và audit log không tự quay lại từ JCasC/Git mà cần bản sao lưu hoặc bước làm tay trong runbook."
    ],
    [
     "<code>mode: EXCLUSIVE</code> on <code>agent-deploy</code> only blocks unlabeled jobs; a branch Jenkinsfile can still request <code>label 'deploy'</code>, and any branch using <code>label 'docker'</code> can reach the privileged <code>dind</code> daemon.",
     "<code>mode: EXCLUSIVE</code> trên <code>agent-deploy</code> chỉ chặn job không ghi nhãn; Jenkinsfile của nhánh lạ vẫn ghi được <code>label 'deploy'</code>, và nhánh dùng <code>label 'docker'</code> chạm được vào daemon <code>dind</code> privileged."
    ],
    [
     "After deleting <code>capstone_home</code>, neither <code>agent-ci</code> nor <code>agent-deploy</code> can reconnect until you manually recreate their SSH credentials in the Jenkins UI.",
     "Sau khi xoá <code>capstone_home</code>, cả <code>agent-ci</code> lẫn <code>agent-deploy</code> đều không nối lại được chừng nào bạn chưa tạo tay lại hai khoá SSH của chúng trên giao diện Jenkins."
    ],
    [
     "Calling a shared-library step that runs <code>sh</code> (such as <code>labflowBao()</code>) directly in pipeline-level <code>post { always }</code> works without <code>node(...)</code> even under <code>agent none</code>.",
     "Gọi thẳng một bước shared library có chạy <code>sh</code> (như <code>labflowBao()</code>) trong <code>post { always }</code> cấp pipeline vẫn chạy được mà không cần <code>node(...)</code> dù đặt <code>agent none</code>."
    ],
    [
     "Running <code>docker push</code> in <code>stage('build')</code> before <code>stage('scan')</code> guarantees no secret reaches GHCR, because a failing scan automatically deletes the pushed tag.",
     "Chạy <code>docker push</code> ở <code>stage('build')</code> trước <code>stage('scan')</code> bảo đảm không bí mật nào lọt lên GHCR vì bước quét đỏ sẽ tự xoá tag vừa đẩy."
    ]
   ],
   "so_dung": 2,
   "gtEn": "JCasC restores users, agents, libraries, folders, job definitions, and system credentials (when <code>secrets/</code> is provided), but not folder-scoped credentials, build history, archived deploy receipts, or audit logs. Also, Jenkins labels and <code>mode: EXCLUSIVE</code> are routing rules, not access controls—so a branch Jenkinsfile can still ask for <code>label 'deploy'</code> or abuse the privileged <code>dind</code> daemon via <code>label 'docker'</code>. Meanwhile, running a <code>sh</code>-based step like <code>labflowBao()</code> in pipeline-level <code>post</code> under <code>agent none</code> requires a <code>node(...)</code> block, and failing <code>scan</code> after <code>docker push</code> does not remove the already-pushed image.",
   "gtVi": "JCasC khôi phục tài khoản, agent, thư viện, folder, job và các credential hệ thống (miễn còn thư mục <code>secrets/</code>), nhưng không khôi phục được credential gắn folder, lịch sử build, phiếu deploy hay audit log. Ngoài ra nhãn và <code>mode: EXCLUSIVE</code> không phải hàng rào quyền: Jenkinsfile của nhánh lạ vẫn xin được <code>label 'deploy'</code> hoặc lợi dụng <code>label 'docker'</code> để ra lệnh cho daemon <code>dind</code> privileged. Các phương án còn lại sai vì bước chạy <code>sh</code> như <code>labflowBao()</code> trong <code>post</code> dưới <code>agent none</code> cần bọc <code>node(...)</code>, và <code>scan</code> đỏ sau <code>docker push</code> không tự xoá ảnh trên GHCR."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-2-gitlab",
   "en": "In Lesson 12.2's GitLab capstone, <code>nhan-lenh.sh</code> works fine in your local simulation where <code>deploy-review</code> outputs <code>REVIEW_URL=http://127.0.0.1:20440</code>. When you deploy <code>nhan-lenh.sh</code> to a separate Linux review server without creating the <code>bind</code> and <code>review-host</code> files (so both default to <code>127.0.0.1</code>), the <code>deploy-review</code> job on the GitLab runner fails at <code>smoke.sh</code> even though the container is healthy on the server. Why, and how should you configure them?",
   "vi": "Trong dự án GitLab cuối khoá ở bài 12.2, <code>nhan-lenh.sh</code> chạy ổn ở bản diễn tập tại máy khi <code>deploy-review</code> in ra <code>REVIEW_URL=http://127.0.0.1:20440</code>. Khi đưa <code>nhan-lenh.sh</code> lên một máy chủ review Linux riêng mà không tạo hai tệp <code>bind</code> và <code>review-host</code> (nên cả hai mặc định là <code>127.0.0.1</code>), job <code>deploy-review</code> trên GitLab runner đỏ ở <code>smoke.sh</code> dù container trên máy chủ vẫn khoẻ. Vì sao và cấu hình lại thế nào?",
   "pa": [
    [
     "Loopback <code>127.0.0.1</code> cannot be reached by <code>smoke.sh</code> running on a separate runner; set both to an internal/VPN IP instead of exposing ports to the public internet.",
     "<code>smoke.sh</code> chạy trên runner riêng không gọi được <code>127.0.0.1</code> của máy chủ; hãy đặt cả hai sang IP nội bộ/VPN thay vì mở cổng thẳng ra internet."
    ],
    [
     "GitLab drops the <code>dotenv</code> artifact <code>deploy.env</code> whenever <code>REVIEW_URL</code> uses HTTP instead of HTTPS; configure a TLS certificate in <code>.gitlab-ci.yml</code> before running <code>smoke.sh</code>.",
     "GitLab loại bỏ artifact <code>dotenv</code> là <code>deploy.env</code> mỗi khi <code>REVIEW_URL</code> dùng HTTP thay vì HTTPS; hãy cấu hình chứng chỉ TLS trong <code>.gitlab-ci.yml</code> trước khi chạy <code>smoke.sh</code>."
    ],
    [
     "<code>smoke.sh</code> only accepts ports 3000 and 3001, so Docker's random port assignment for review apps fails validation; hardcode port 3000 in <code>port-review</code> on the same server as production.",
     "<code>smoke.sh</code> chỉ chấp nhận cổng 3000 và 3001 nên cổng ngẫu nhiên của review app bị từ chối; hãy đặt cứng cổng 3000 vào tệp <code>port-review</code> trên cùng máy chủ với production."
    ],
    [
     "Setting <code>bind</code> to <code>0.0.0.0</code> is always safe because Linux <code>ufw</code> blocks Docker-published ports by default unless you add an explicit allow rule.",
     "Đặt <code>bind</code> thành <code>0.0.0.0</code> luôn an toàn vì tường lửa <code>ufw</code> trên Linux mặc định chặn mọi cổng do Docker công bố trừ khi bạn thêm luật cho phép."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>smoke.sh</code> executes inside the GitLab runner container—not on the review host—calling <code>127.0.0.1:&lt;port&gt;</code> tries to reach the runner itself rather than the review server, and the container bound to loopback cannot accept remote connections anyway. Setting <code>bind</code> and <code>review-host</code> to an internal or VPN IP reachable by the runner and teammates fixes this safely. Binding to <code>0.0.0.0</code> is risky because Docker's iptables rules can bypass host firewalls like <code>ufw</code>.",
   "gtVi": "Do <code>smoke.sh</code> chạy trên container của GitLab runner chứ không chạy trên máy chủ review, gọi <code>127.0.0.1:&lt;port&gt;</code> là tự gọi vào chính runner, đồng thời container nghe trên loopback cũng không nhận kết nối từ ngoài. Đặt <code>bind</code> và <code>review-host</code> sang IP mạng nội bộ hoặc VPN mà runner và đồng đội cùng vào được sẽ sửa đúng gốc. Đặt <code>0.0.0.0</code> ra internet lại nguy hiểm vì cổng do Docker công bố có thể đi vòng qua tường lửa như <code>ufw</code>."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-3-nghiem-thu",
   "en": "During acceptance drill N1, you plant a fake 40-character <code>ghp_...</code> token in four scenarios and scan with <code>gitleaks</code> 8.30.1 (<code>--exit-code 3</code>):<ol><li>Base64-encoded in <code>secret.b64</code> (<code>gitleaks dir</code>)</li><li>Split in JS code as <code>const t = \"ghp_\" + \"9x...\"</code> (<code>gitleaks dir</code>)</li><li>Committed in an older <code>main</code> commit before an MR branched off, scanned by an MR job running <code>gitleaks git . --log-opts=\"$CI_MERGE_REQUEST_DIFF_BASE_SHA..HEAD\"</code></li><li>Committed then deleted in a later commit of the same MR, scanned by that same MR job</li></ol>Which scenarios does <code>gitleaks</code> catch (exit 3), and which slip through (exit 0)?",
   "vi": "Trong buổi diễn tập nghiệm thu N1, bạn cắm một token giả 40 ký tự dạng <code>ghp_...</code> ở bốn tình huống rồi quét bằng <code>gitleaks</code> 8.30.1 (<code>--exit-code 3</code>):<ol><li>Mã hoá base64 trong <code>secret.b64</code> (<code>gitleaks dir</code>)</li><li>Tách đôi trong mã JS kiểu <code>const t = \"ghp_\" + \"9x...\"</code> (<code>gitleaks dir</code>)</li><li>Commit sẵn trên <code>main</code> từ trước khi tách nhánh MR, quét bằng job MR chạy <code>gitleaks git . --log-opts=\"$CI_MERGE_REQUEST_DIFF_BASE_SHA..HEAD\"</code></li><li>Commit rồi xoá ở commit sau trong cùng MR đó, quét bằng đúng job MR trên</li></ol>Tình huống nào <code>gitleaks</code> bắt được (mã thoát 3), và tình huống nào lọt qua (mã thoát 0)?",
   "pa": [
    [
     "Catches 1 and 4; misses 2 and 3.",
     "Bắt được 1 và 4; lọt 2 và 3."
    ],
    [
     "Catches 3 and 4; misses 1 and 2.",
     "Bắt được 3 và 4; lọt 1 và 2."
    ],
    [
     "Catches 1, 3, and 4; misses only 2.",
     "Bắt được 1, 3 và 4; chỉ lọt 2."
    ],
    [
     "Catches 1 and 2; misses 3 and 4.",
     "Bắt được 1 và 2; lọt 3 và 4."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>gitleaks</code> 8.30.1 decodes base64 (catching 1) and scans every commit in <code>BASE..HEAD</code>, so removing the file in a follow-up commit of the MR still leaves the adding commit in that range (catching 4). However, a pattern scanner does not evaluate JS string concatenation (missing 2), and <code>BASE..HEAD</code> only inspects MR commits rather than older history on <code>main</code> (missing 3, which is why you also need a scheduled <code>--all</code> scan).",
   "gtVi": "<code>gitleaks</code> 8.30.1 giải mã được base64 (bắt được 1) và quét từng commit trong khoảng <code>BASE..HEAD</code> nên xoá tệp ở commit sau của MR vẫn không giấu được commit đã thêm nó (bắt được 4). Tuy nhiên máy quét theo mẫu không chạy mã JS nên mù với chuỗi tách đôi (lọt 2), và khoảng <code>BASE..HEAD</code> chỉ xét commit của MR chứ không nhìn lịch sử cũ trên <code>main</code> (lọt 3, nên cần thêm job quét <code>--all</code> theo lịch)."
  },
  {
   "ch": 12,
   "nguon": "jgc-12-3-nghiem-thu",
   "en": "After acceptance drill N2, you add <code>default: { retry: { max: 2, when: runner_system_failure } }</code> to <code>.gitlab-ci.yml</code> and override <code>retry: 0</code> on every <code>deploy-*</code> job. A teammate argues <code>deploy-production</code> should keep the default retry because <code>runner_system_failure</code> only triggers on runner crashes, never on script bugs. Based on the mid-deploy kill drill (K3) in Lesson 12.3, why is auto-retrying <code>deploy-production</code> still unsafe?",
   "vi": "Sau diễn tập nghiệm thu N2, bạn thêm <code>default: { retry: { max: 2, when: runner_system_failure } }</code> vào <code>.gitlab-ci.yml</code> và ghi đè <code>retry: 0</code> cho mọi job <code>deploy-*</code>. Đồng nghiệp bảo <code>deploy-production</code> nên giữ retry mặc định vì <code>runner_system_failure</code> chỉ kích hoạt khi runner chết chứ không phải lỗi script. Dựa trên diễn tập giết giữa lúc deploy (K3) ở bài 12.3, vì sao để <code>deploy-production</code> tự chạy lại vẫn nguy hiểm?",
   "pa": [
    [
     "A mid-deploy crash may leave the old container removed or a lock held, so an auto-retry can collide or act on a half-switched state before a human checks <code>/health</code>.",
     "Chết giữa deploy có thể đã gỡ container cũ hoặc còn giữ khoá, nên tự chạy lại dễ đụng khoá hoặc ghi đè trạng thái lửng trước khi người trực kiểm <code>/health</code>."
    ],
    [
     "GitLab ignores <code>when: runner_system_failure</code> on jobs with an <code>environment:</code> block and retries them on <code>script_failure</code> as well, hiding smoke test failures.",
     "GitLab bỏ qua <code>when: runner_system_failure</code> trên các job có khối <code>environment:</code> và tự chạy lại cả khi gặp <code>script_failure</code>, làm che mất lỗi smoke test."
    ],
    [
     "Enabling <code>retry</code> on a manual job turns it into an automatic job after the first failure, bypassing Protected environment approvals on the second attempt.",
     "Bật <code>retry</code> trên job bấm tay sẽ biến nó thành job tự động sau lần lỗi đầu tiên, vượt qua luôn cổng duyệt Protected environment ở lần chạy lại."
    ],
    [
     "<code>resource_group: production</code> cannot be combined with <code>retry:</code> in GitLab CI YAML, so CI Lint rejects the pipeline unless <code>retry: 0</code> is set explicitly.",
     "<code>resource_group: production</code> không dùng chung được với <code>retry:</code> trong YAML của GitLab CI, nên CI Lint từ chối pipeline nếu không ghi rõ <code>retry: 0</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Idempotent jobs like <code>test</code>, <code>lint</code>, and <code>build-image</code> are safe to auto-retry when a runner dies, because running them again yields the same outcome. By contrast, drill K3 shows that killing a deploy mid-flight can leave the server between removing the old container and starting the new one (or still holding a lock), so re-running production deploy must be a human decision after inspecting <code>/health</code> and server state. GitLab does honor <code>retry:when</code> and <code>resource_group</code> together, so the risk is operational rather than a YAML syntax restriction.",
   "gtVi": "Các job lặp lại an toàn như <code>test</code>, <code>lint</code>, <code>build-image</code> cho tự chạy lại khi runner chết là hợp lý vì chạy lần hai cho cùng kết quả. Ngược lại, diễn tập K3 cho thấy giết giữa lúc deploy có thể để máy chủ nằm lửng sau khi đã gỡ container cũ (hoặc còn giữ khoá), nên chạy lại deploy production phải do người trực quyết sau khi xem <code>/health</code>. GitLab vẫn tôn trọng <code>retry:when</code> đi cùng <code>environment</code> và <code>resource_group</code>, nên đây là rủi ro vận hành chứ không phải lỗi cú pháp."
  }
 ],
 "lap_trinh": []
});
