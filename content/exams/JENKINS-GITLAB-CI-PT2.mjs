/**
 * Jenkins and GitLab CI: đề PT2. Soạn 25/12/2026 từ bài học của khoá (chương 5 tới 8), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/JENKINS-GITLAB-CI-PT2.mjs --apply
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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 8,
 "tenEn": "Jenkins Operations & GitLab CI Pipelines",
 "tenVi": "Vận hành Jenkins và Pipeline GitLab CI",
 "moTaEn": "Assesses Jenkins operations (shared libraries, JCasC, plugins, notifications, matrix security) and GitLab CI pipeline design (runners, rules, DAGs, caching, variables, services, container registry, environments, SSH deployment, and pipeline security). Includes two Bash operational scripting tasks on runner dispatch and container registry cleanup.",
 "moTaVi": "Đánh giá kỹ năng vận hành Jenkins (shared library, JCasC, plugin, thông báo, phân quyền matrix) và thiết kế pipeline GitLab CI (runner, rules, DAG, cache, biến, service, container registry, environment, deploy qua SSH và bảo mật pipeline). Gồm hai bài viết script Bash vận hành về ghép runner và dọn ảnh trong container registry.",
 "cau": [
  {
   "ch": 5,
   "nguon": "jgc-5-1-shared-library",
   "en": "In JCasC, a global shared library is declared under <code>unclassified.globalLibraries</code> with <code>name: \"platform-ci\"</code>, <code>defaultVersion: \"v3\"</code>, and <code>allowVersionOverride: false</code>. A developer writes <code>@Library('platform-ci@v3') _</code> in a Jenkinsfile, matching the default version exactly. What happens when Jenkins loads the pipeline?",
   "vi": "Trong JCasC, một shared library toàn cục được khai dưới <code>unclassified.globalLibraries</code> với <code>name: \"platform-ci\"</code>, <code>defaultVersion: \"v3\"</code> và <code>allowVersionOverride: false</code>. Một lập trình viên viết <code>@Library('platform-ci@v3') _</code> trong Jenkinsfile, ghi đúng phiên bản mặc định. Chuyện gì xảy ra khi Jenkins nạp pipeline?",
   "pa": [
    [
     "Jenkins rejects it for version override; omit <code>@v3</code> and write <code>@Library('platform-ci') _</code>.",
     "Jenkins từ chối vì cấm đè phiên bản; phải bỏ <code>@v3</code> và viết <code>@Library('platform-ci') _</code>."
    ],
    [
     "Jenkins accepts <code>@v3</code> because it matches <code>defaultVersion</code>, blocking only other refs like <code>@main</code>.",
     "Jenkins chấp nhận <code>@v3</code> vì trùng đúng <code>defaultVersion</code>, chỉ chặn các ref khác như <code>@main</code>."
    ],
    [
     "Jenkins logs a warning, ignores the explicit <code>@v3</code> suffix, and silently loads the configured <code>v3</code> tag.",
     "Jenkins ghi cảnh báo rồi lờ phần <code>@v3</code>, sau đó âm thầm nạp đúng tag <code>v3</code> đã khai ở cấu hình."
    ],
    [
     "Jenkins falls back to loading <code>platform-ci</code> inside the Groovy sandbox instead of running it as a trusted library.",
     "Jenkins chuyển sang nạp <code>platform-ci</code> trong Groovy sandbox thay vì chạy nó dưới dạng thư viện tin cậy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>allowVersionOverride</code> is <code>false</code>, specifying any <code>@ref</code> in <code>@Library</code> is rejected with a \"Version override not permitted\" error, even if the requested ref matches <code>defaultVersion</code>. Many learners assume matching the default string is allowed, but Jenkins checks whether an explicit version was passed before comparing values.",
   "gtVi": "Khi <code>allowVersionOverride</code> đặt là <code>false</code>, mọi lời gọi <code>@Library</code> có ghi <code>@ref</code> đều bị từ chối với lỗi không cho phép đè phiên bản, kể cả khi ref trùng đúng <code>defaultVersion</code>. Người học hay tưởng ghi giống mặc định thì được qua, nhưng Jenkins kiểm việc có truyền phiên bản hay không trước khi so giá trị."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-1-shared-library",
   "en": "A shared library helper class in <code>src/org/shop/ImageTag.groovy</code> needs to call Jenkins's <code>error()</code> step when a commit SHA is malformed and keep a reference across pipeline steps. Why does calling <code>error()</code> directly inside the class fail, and what is the standard fix?",
   "vi": "Một lớp tiện ích của shared library tại <code>src/org/shop/ImageTag.groovy</code> cần gọi step <code>error()</code> của Jenkins khi commit SHA sai định dạng và giữ trạng thái qua các bước pipeline. Vì sao gọi thẳng <code>error()</code> trong lớp này bị lỗi, và sửa chuẩn thế nào?",
   "pa": [
    [
     "Pass <code>this</code> from <code>vars/</code> into the constructor, call <code>steps.error()</code>, and implement <code>Serializable</code>.",
     "Truyền <code>this</code> từ <code>vars/</code> vào hàm tạo, gọi <code>steps.error()</code> và khai báo <code>implements Serializable</code>."
    ],
    [
     "Move the Groovy class file out of <code>src/</code> into <code>resources/</code> and load it on demand using <code>libraryResource</code>.",
     "Chuyển tệp lớp Groovy đó ra khỏi <code>src/</code> sang <code>resources/</code> rồi nạp nó khi cần bằng step <code>libraryResource</code>."
    ],
    [
     "Register the shared library under <code>globalLibraries</code> (trusted) so classes in <code>src/</code> can invoke <code>sh</code> and <code>error</code>.",
     "Đăng ký shared library dưới <code>globalLibraries</code> (trusted) để mọi lớp trong <code>src/</code> tự gọi được <code>sh</code> và <code>error</code>."
    ],
    [
     "Add a <code>def call()</code> method to the class so Jenkins automatically binds all pipeline steps inside every method.",
     "Thêm phương thức <code>def call()</code> vào lớp để Jenkins tự động bơm đầy đủ các step pipeline vào mọi phương thức."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Groovy classes in <code>src/</code> are plain classes on the classpath, so they cannot access Jenkins steps directly; callers in <code>vars/</code> pass <code>this</code> as a <code>steps</code> reference, and stateful classes must implement <code>Serializable</code> for CPS persistence. Making the library trusted does not inject step bindings into <code>src/</code> classes and unnecessarily removes sandbox protection.",
   "gtVi": "Lớp Groovy trong <code>src/</code> là lớp thường trên classpath nên không tự thấy các step của Jenkins; bên gọi ở <code>vars/</code> phải truyền <code>this</code> vào làm biến <code>steps</code>, đồng thời lớp giữ trạng thái cần <code>implements Serializable</code> cho cơ chế CPS. Đưa thư viện sang trusted không làm lớp trong <code>src/</code> tự gọi được step mà còn gỡ mất sandbox."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-2-jcasc",
   "en": "Your JCasC directory <code>/var/jenkins_casc</code> has <code>base.yaml</code> with <code>jenkins.numExecutors: 0</code>. Another team drops in <code>team-b.yaml</code> with <code>jenkins.numExecutors: 2</code> and <code>unclassified.location.adminAddress</code>. Startup fails on conflict, so a teammate suggests setting <code>CASC_MERGE_STRATEGY=override</code>. What is the main downside of that suggestion?",
   "vi": "Thư mục JCasC <code>/var/jenkins_casc</code> có tệp <code>base.yaml</code> đặt <code>jenkins.numExecutors: 0</code>. Đội khác thêm tệp <code>team-b.yaml</code> đặt <code>jenkins.numExecutors: 2</code> và <code>unclassified.location.adminAddress</code>. Khi nạp bị lỗi xung đột, đồng nghiệp đề nghị đặt <code>CASC_MERGE_STRATEGY=override</code>. Rủi ro chính của cách đó là gì?",
   "pa": [
    [
     "<code>team-b.yaml</code> silently overrides <code>numExecutors</code> to 2 on the controller; keep <code>errorOnConflict</code> and remove the duplicate key.",
     "<code>team-b.yaml</code> âm thầm đè <code>numExecutors</code> lên 2 trên controller; giữ <code>errorOnConflict</code> và xoá khoá trùng."
    ],
    [
     "<code>override</code> drops every key in <code>base.yaml</code> that <code>team-b.yaml</code> omits, wiping out security realm and agent configs.",
     "<code>override</code> xoá sạch mọi mục trong <code>base.yaml</code> không được nhắc lại ở <code>team-b.yaml</code>, làm mất cả security realm và các agent."
    ],
    [
     "<code>override</code> disables <code>CASC_STRICT_SECRET_RESOLUTION</code>, turning unresolved <code>${...}</code> placeholders into empty strings.",
     "<code>override</code> tắt luôn <code>CASC_STRICT_SECRET_RESOLUTION</code>, làm mọi chỗ giữ <code>${...}</code> chưa phân giải được biến thành chuỗi rỗng."
    ],
    [
     "<code>override</code> skips the entire <code>team-b.yaml</code> file whenever any key overlaps, so <code>adminAddress</code> is never applied.",
     "<code>override</code> bỏ qua toàn bộ tệp <code>team-b.yaml</code> hễ có một khoá trùng nhau, nên mục <code>adminAddress</code> sẽ không được áp dụng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>CASC_MERGE_STRATEGY=override</code>, later files silently replace conflicting scalar keys from earlier files, which here re-enables executors on the controller. It merges non-conflicting keys rather than wiping out <code>base.yaml</code>, so the real danger is silent policy drift; keeping the default <code>errorOnConflict</code> forces teams to resolve duplicates explicitly.",
   "gtVi": "Với <code>CASC_MERGE_STRATEGY=override</code>, tệp nạp sau âm thầm đè các khoá đơn bị trùng của tệp trước, khiến controller lặng lẽ mở lại executor nhận build. Chiến lược này vẫn giữ các khoá không trùng chứ không xoá cả <code>base.yaml</code>, nên nguy hiểm thật là trôi chính sách ngầm; hãy giữ mặc định <code>errorOnConflict</code> và gỡ khoá trùng."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-3-plugin",
   "en": "At 10:00, an administrator installs the patched version of <code>script-security</code> through the Jenkins UI to fix a High-severity sandbox bypass advisory, and schedules a controller restart for 18:00. At 14:00, a project manager asks to close the security ticket because the fix is installed. What should you reply?",
   "vi": "Lúc 10:00, quản trị viên cài bản vá của plugin <code>script-security</code> qua giao diện Jenkins để vá một advisory vượt sandbox mức High, và hẹn 18:00 mới khởi động lại controller. Lúc 14:00, quản lý dự án hỏi đóng phiếu bảo mật vì đã cài xong. Bạn nên trả lời thế nào?",
   "pa": [
    [
     "Keep it open: the old plugin stays loaded in memory until restart, so verify the active version after 18:00.",
     "Chưa đóng phiếu: bản cũ vẫn chạy trong bộ nhớ tới khi khởi động lại, phải kiểm lại bản đang chạy sau 18:00."
    ],
    [
     "Close it now: Jenkins hot-reloads plugin JAR files immediately on install, and restarting only clears old console logs.",
     "Đóng phiếu được rồi: Jenkins tự nạp nóng tệp JAR plugin ngay lúc cài, còn khởi động lại chỉ để dọn các bản ghi console cũ."
    ],
    [
     "Keep it open because UI installs never update files inside <code>JENKINS_HOME</code>; only rebuilding the Docker image applies patches.",
     "Chưa đóng được vì cài qua giao diện không cập nhật tệp trong <code>JENKINS_HOME</code>; chỉ dựng lại ảnh Docker mới áp được bản vá."
    ],
    [
     "Close it for new builds: builds started after 10:00 already use the patched plugin, and only builds running at 10:00 are affected.",
     "Đóng phiếu cho build mới được rồi: các build chạy sau 10:00 đã dùng bản mới, chỉ những build đang dở lúc 10:00 mới còn bị ảnh hưởng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Installing or upgrading a plugin writes the new files to disk, but Jenkins keeps executing the old version in memory until the controller restarts. Assuming new builds immediately use the updated plugin leaves an eight-hour exposure window unaccounted for; always record the restart time and verify the loaded version afterward.",
   "gtVi": "Cài hay nâng plugin mới chỉ ghi tệp xuống đĩa, còn bản cũ vẫn chạy trong bộ nhớ cho tới khi controller khởi động lại. Tưởng rằng build mới sau 10:00 tự dùng bản mới sẽ để hở lỗ hổng suốt tám tiếng mà không ai hay; phải ghi giờ khởi động lại và kiểm lại phiên bản đang nạp sau đó."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-4-thong-bao-giao-dien",
   "en": "A Declarative pipeline has stages <code>Test</code>, <code>Package</code> (calls <code>stash name: 'pkg', includes: 'dist/*.tgz'</code>), and <code>Deploy</code> (calls <code>unstash 'pkg'</code>), with no <code>preserveStashes</code> option. Build #41 failed in <code>Deploy</code> due to a brief network blip, and build #42 has since finished. You run <b>Restart from Stage</b> on build #41 starting at <code>Deploy</code>. What happens?",
   "vi": "Một Declarative pipeline có các stage <code>Test</code>, <code>Package</code> (gọi <code>stash name: 'pkg', includes: 'dist/*.tgz'</code>) và <code>Deploy</code> (gọi <code>unstash 'pkg'</code>), không khai <code>preserveStashes</code>. Build #41 đỏ ở <code>Deploy</code> do rớt mạng thoáng qua, và build #42 đã chạy xong. Bạn bấm <b>Restart from Stage</b> trên build #41 từ stage <code>Deploy</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Jenkins skips <code>Test</code> and <code>Package</code>, checks out #41's commit, and <code>Deploy</code> fails at <code>unstash 'pkg'</code> because stashes are deleted when a build ends.",
     "Jenkins bỏ qua <code>Test</code> và <code>Package</code>, lấy đúng commit của #41, rồi <code>Deploy</code> hỏng ngay ở <code>unstash 'pkg'</code> vì stash bị xoá khi build kết thúc."
    ],
    [
     "Jenkins automatically re-runs <code>Package</code> behind the scenes to rebuild the <code>pkg</code> stash, then executes <code>Deploy</code> on #41's commit.",
     "Jenkins tự chạy lại ngầm stage <code>Package</code> để dựng lại gói stash <code>pkg</code>, rồi mới chạy tiếp stage <code>Deploy</code> trên commit của #41."
    ],
    [
     "Jenkins reuses the <code>pkg</code> stash left over from the newer build #42, so <code>Deploy</code> succeeds but ships #42's code instead of #41's.",
     "Jenkins lấy tạm gói stash <code>pkg</code> còn lại của build #42 mới hơn, nên <code>Deploy</code> xanh nhưng lại đưa mã của #42 lên thay vì #41."
    ],
    [
     "Jenkins rejects the request because <b>Restart from Stage</b> only works on the most recent build and cannot target #41 after #42 finishes.",
     "Jenkins từ chối yêu cầu vì <b>Restart from Stage</b> chỉ dùng được cho lượt build mới nhất, không chọn lại được #41 sau khi #42 đã xong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Restart from Stage skips earlier stages and reuses the original build's commit and parameters, but Jenkins deletes stashes as soon as a build finishes unless <code>options { preserveStashes(buildCount: N) }</code> is configured. Jenkins does not re-run <code>Package</code> automatically, so <code>unstash 'pkg'</code> fails immediately.",
   "gtVi": "Restart from Stage bỏ qua các stage trước và giữ nguyên commit, tham số của build gốc, nhưng Jenkins xoá stash ngay khi build xong nếu không đặt <code>options { preserveStashes(buildCount: N) }</code>. Jenkins không tự chạy lại <code>Package</code>, nên bước <code>unstash 'pkg'</code> sẽ đỏ ngay lập tức."
  },
  {
   "ch": 5,
   "nguon": "jgc-5-5-quyen",
   "en": "On a shared Jenkins using Project-based Matrix security, each team has its own folder (<code>payments/</code>, <code>catalog/</code>) and <code>payments/deploy-prod</code> uses <code>nonInheriting</code>. A security reviewer warns that folders alone do not strictly isolate <code>catalog</code> from <code>payments</code>. Choose TWO facts about Jenkins that justify this warning.",
   "vi": "Trên một Jenkins dùng chung chiến lược Project-based Matrix, mỗi đội có folder riêng (<code>payments/</code>, <code>catalog/</code>) và <code>payments/deploy-prod</code> đặt <code>nonInheriting</code>. Người rà soát bảo mật cảnh báo chỉ chia folder là chưa cô lập chặt được <code>catalog</code> khỏi <code>payments</code>. Chọn HAI đặc điểm của Jenkins chứng minh cảnh báo này.",
   "so_dung": 2,
   "pa": [
    [
     "By default, builds run as the internal <code>SYSTEM</code> user with full privileges, so code in a <code>catalog</code> Jenkinsfile can affect other jobs unless restricted.",
     "Mặc định mọi build chạy dưới người dùng nội bộ <code>SYSTEM</code> có toàn quyền, nên mã trong Jenkinsfile của <code>catalog</code> có thể tác động tới job khác."
    ],
    [
     "All folders still share the same controller process, plugins, and potentially shared agents, so compromising one of those exposes every team.",
     "Mọi folder vẫn dùng chung tiến trình controller, bộ plugin và có thể chung agent, nên chiếm được một trong các lớp đó là ảnh hưởng mọi đội."
    ],
    [
     "Folder-level credentials placed inside <code>payments/</code> are readable by jobs in sibling folder <code>catalog/</code> whenever both share a label.",
     "Credential đặt trong folder <code>payments/</code> vẫn bị job ở folder cùng cấp <code>catalog/</code> đọc được hễ hai bên dùng chung một label agent."
    ],
    [
     "Setting <code>nonInheriting</code> on a subfolder still inherits <code>Job/Build</code> from the global <code>authenticated</code> group.",
     "Đặt <code>nonInheriting</code> trên folder con vẫn kế thừa quyền <code>Job/Build</code> đã cấp cho nhóm <code>authenticated</code> ở cấp toàn cục."
    ],
    [
     "Enabling OIDC single sign-on automatically switches the authorization strategy back to <code>globalMatrix</code>, ignoring folder permissions.",
     "Bật đăng nhập SSO bằng OIDC sẽ tự động chuyển chiến lược phân quyền về <code>globalMatrix</code>, làm mọi quyền riêng của folder bị bỏ qua."
    ]
   ],
   "gtEn": "Matrix permissions govern who can click buttons in the UI, but builds execute as <code>SYSTEM</code> by default (unless constrained with Authorize Project and strict Jenkinsfile review), and all teams share the controller JVM, plugins, and any shared agents. Folder credentials are scoped to that folder and its children, and <code>nonInheriting</code> blocks non-admin global job permissions.",
   "gtVi": "Bảng matrix chỉ chặn người bấm trên giao diện, còn build mặc định chạy dưới danh tính <code>SYSTEM</code> có toàn quyền (trừ khi siết thêm bằng Authorize Project và review Jenkinsfile), và các đội vẫn chung tiến trình controller, plugin cũng như agent dùng chung. Ngược lại, credential cấp folder không lộ sang folder ngang hàng, và <code>nonInheriting</code> cắt quyền toàn cục của người không phải admin."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-1-neu-da-hoc-gha",
   "en": "You port a GitHub Actions step <code>npm test | tee test.log</code> into <code>script:</code> in <code>.gitlab-ci.yml</code>. On GitHub Actions (default <code>bash -e</code>), the step stayed green even when <code>npm test</code> exited with code 1. On GitLab CI (Docker executor), the exact same line now fails the job. Why?",
   "vi": "Bạn chuyển một bước <code>npm test | tee test.log</code> từ GitHub Actions sang mục <code>script:</code> của <code>.gitlab-ci.yml</code>. Bên GitHub Actions (mặc định <code>bash -e</code>), bước đó vẫn xanh dù <code>npm test</code> thoát mã 1. Sang GitLab CI (executor docker), đúng dòng đó lại làm job đỏ. Vì sao?",
   "pa": [
    [
     "GitLab Runner enables <code>pipefail</code> when supported, so a failed command before <code>|</code> fails the whole line.",
     "GitLab Runner bật <code>pipefail</code> khi shell hỗ trợ, nên lệnh trước dấu <code>|</code> hỏng sẽ làm cả dòng hỏng."
    ],
    [
     "GitLab CI runs each line in <code>script:</code> inside a separate subshell and fails whenever any command writes to <code>stderr</code>.",
     "GitLab CI chạy mỗi dòng trong <code>script:</code> ở một subshell riêng và đánh đỏ job bất cứ khi nào có lệnh ghi ra <code>stderr</code>."
    ],
    [
     "The <code>tee</code> binary is absent from standard Docker images, so the pipeline line always exits with code 127 on GitLab.",
     "Lệnh <code>tee</code> không có sẵn trong các ảnh Docker chuẩn, nên đường ống này luôn thoát với mã 127 trên GitLab Runner."
    ],
    [
     "GitLab CI automatically scans <code>test.log</code> after the command exits and fails the job whenever the text contains <code>FAIL</code>.",
     "GitLab CI tự đọc nội dung tệp <code>test.log</code> sau khi lệnh kết thúc và đánh đỏ job mỗi khi thấy xuất hiện chữ <code>FAIL</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "On Linux, GitHub Actions' default <code>bash -e</code> does not enable <code>pipefail</code>, so <code>npm test | tee test.log</code> exits with <code>tee</code>'s status (0). GitLab Runner enables both <code>errexit</code> and <code>pipefail</code> when supported, exposing the hidden test failure; GitLab does not fail jobs simply because text appears on <code>stderr</code>.",
   "gtVi": "Trên Linux, <code>bash -e</code> mặc định của GitHub Actions không bật <code>pipefail</code> nên <code>npm test | tee test.log</code> lấy mã thoát 0 của <code>tee</code>. GitLab Runner bật cả <code>errexit</code> lẫn <code>pipefail</code> khi shell hỗ trợ nên lỗi test bị lộ ra đúng bản chất; GitLab không đánh đỏ job chỉ vì có chữ ghi ra <code>stderr</code>."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-1-neu-da-hoc-gha",
   "en": "In <code>.gitlab-ci.yml</code>, <code>stages: [build, test, notify]</code>. Job <code>build</code> writes <code>APP_VERSION=2.1.$CI_PIPELINE_IID</code> to <code>build.env</code> and publishes it under <code>artifacts: reports: dotenv: build.env</code>. Job <code>notify</code> adds <code>dependencies: []</code> to skip downloading a large <code>dist/</code> folder, then runs <code>echo \"released $APP_VERSION\"</code>. What does <code>notify</code> print?",
   "vi": "Trong <code>.gitlab-ci.yml</code> có <code>stages: [build, test, notify]</code>. Job <code>build</code> ghi <code>APP_VERSION=2.1.$CI_PIPELINE_IID</code> vào <code>build.env</code> rồi khai <code>artifacts: reports: dotenv: build.env</code>. Job <code>notify</code> thêm <code>dependencies: []</code> để khỏi tải thư mục <code>dist/</code> nặng, rồi chạy <code>echo \"released $APP_VERSION\"</code>. Job <code>notify</code> in ra gì?",
   "pa": [
    [
     "<code>released </code> (empty version), because <code>dependencies: []</code> prevents downloading all prior artifacts, including <code>dotenv</code> reports.",
     "<code>released </code> (trống phiên bản), vì <code>dependencies: []</code> chặn tải mọi artifact từ chặng trước, kể cả báo cáo <code>dotenv</code>."
    ],
    [
     "<code>released 2.1.42</code> (populated), because <code>dotenv</code> reports are injected as CI variables and ignore <code>dependencies: []</code>.",
     "<code>released 2.1.42</code> (có đủ giá trị), vì báo cáo <code>dotenv</code> được bơm thành biến CI và không bị ảnh hưởng bởi <code>dependencies: []</code>."
    ],
    [
     "The pipeline fails CI Lint validation because a job using <code>dependencies: []</code> cannot reference variables produced in earlier stages.",
     "Pipeline bị CI Lint từ chối ngay khi tạo vì job khai <code>dependencies: []</code> không được phép đọc biến tạo ra ở chặng trước."
    ],
    [
     "<code>released 2.1.$CI_PIPELINE_IID</code> literally, because <code>dotenv</code> files are never expanded when passed across more than one stage.",
     "<code>released 2.1.$CI_PIPELINE_IID</code> nguyên văn, vì tệp <code>dotenv</code> không được thay biến khi đi qua nhiều hơn một chặng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab delivers <code>dotenv</code> variables through the artifact download mechanism: by default later stages receive them from all earlier stages, but <code>dependencies: []</code> disables downloading artifacts from any prior job, so <code>$APP_VERSION</code> is unset. A common mistake is thinking <code>dotenv</code> behaves like global pipeline variables; if <code>notify</code> needs <code>build</code>'s <code>dotenv</code>, list <code>build</code> in <code>dependencies</code> or <code>needs</code>.",
   "gtVi": "GitLab chuyển biến <code>dotenv</code> qua chính cơ chế tải artifact: mặc định chặng sau tự nhận của các chặng trước, nhưng <code>dependencies: []</code> tắt việc tải artifact của mọi job trước nên <code>$APP_VERSION</code> bị rỗng. Người học hay nhầm <code>dotenv</code> giống biến toàn pipeline; muốn nhận thì phải nêu <code>build</code> trong <code>dependencies</code> hoặc <code>needs</code>."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-2-gitlab-ci-yml",
   "en": "CI Lint rejects this job before any runner can pick it up:<pre><code>check:\n  stage: test\n  script:\n    - echo \"Status: ok\"\n    - ./ci/test.sh</code></pre>Why is the first command invalid in GitLab CI YAML, and how should you fix it?",
   "vi": "CI Lint từ chối job sau trước khi có runner nào nhận việc:<pre><code>check:\n  stage: test\n  script:\n    - echo \"Status: ok\"\n    - ./ci/test.sh</code></pre>Vì sao lệnh đầu tiên không hợp lệ trong YAML của GitLab CI, và sửa thế nào?",
   "pa": [
    [
     "The unquoted <code>: </code> makes YAML parse it as an object, not a string; wrap the line in single quotes: <code>'echo \"Status: ok\"'</code>.",
     "Cụm <code>: </code> ngoài nháy làm YAML đọc thành đối tượng thay vì chuỗi; bọc cả dòng bằng nháy đơn: <code>'echo \"Status: ok\"'</code>."
    ],
    [
     "GitLab forbids double quotes inside <code>script:</code> items; remove the inner quotes and write <code>- echo Status: ok</code> instead.",
     "GitLab cấm dấu nháy kép bên trong mọi phần tử của <code>script:</code>; bỏ dấu nháy kép đi và viết thành <code>- echo Status: ok</code>."
    ],
    [
     "<code>check</code> is a reserved top-level keyword in GitLab CI YAML; rename the job to <code>check-app</code> so CI Lint accepts it.",
     "<code>check</code> là từ khoá dành riêng ở cấp ngoài cùng của GitLab CI; đổi tên job thành <code>check-app</code> để CI Lint chấp nhận."
    ],
    [
     "The job omits <code>image:</code> and <code>stages:</code>; declare both keys at the top level before using quoted shell commands.",
     "Job thiếu cả <code>image:</code> và <code>stages:</code>; phải khai đủ hai khoá đó ở cấp ngoài cùng trước khi dùng lệnh có nháy kép."
    ]
   ],
   "so_dung": 1,
   "gtEn": "YAML only treats an item as a quoted string when the quote starts at the beginning of the scalar. Because <code>echo</code> is unquoted, <code>: </code> turns the line into a mapping object (<code>{\"echo \\\"Status\"\": \"ok\\\"\"}</code>), which fails GitLab's string-only rule for <code>script:</code>; removing the inner quotes still leaves <code>: </code> unquoted and fails the exact same way.",
   "gtVi": "YAML chỉ coi cả dòng là chuỗi được bọc khi dấu nháy đứng ngay đầu giá trị. Vì chữ <code>echo</code> đứng ngoài nháy, cụm <code>: </code> biến dòng đó thành đối tượng (<code>{\"echo \\\"Status\"\": \"ok\\\"\"}</code>), không còn là chuỗi hợp lệ cho <code>script:</code>; bỏ dấu nháy kép đi thành <code>echo Status: ok</code> vẫn giữ nguyên cụm <code>: </code> nên vẫn lỗi y hệt."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-3-runner",
   "en": "A self-hosted Docker executor runner serves multiple internal teams. To cut job startup time, an engineer changes <code>pull_policy</code> in <code>config.toml</code> from <code>[\"always\"]</code> to <code>[\"if-not-present\"]</code>. What security risk does this introduce on a shared runner?",
   "vi": "Một runner tự host dùng executor docker đang phục vụ chung nhiều đội nội bộ. Để giảm thời gian khởi động job, một kỹ sư đổi <code>pull_policy</code> trong <code>config.toml</code> từ <code>[\"always\"]</code> sang <code>[\"if-not-present\"]</code>. Thay đổi này tạo ra rủi ro bảo mật nào trên runner dùng chung?",
   "pa": [
    [
     "A user lacking pull access to a private image can still run it if another team's job already cached it on the host.",
     "Người không có quyền kéo ảnh riêng tư vẫn chạy được nó nếu job đội khác từng kéo và để sẵn ảnh trên máy."
    ],
    [
     "The runner automatically enables <code>privileged = true</code> whenever it reuses a local image without contacting the container registry.",
     "Runner tự động bật <code>privileged = true</code> mỗi khi dùng lại ảnh cục bộ mà không liên hệ tới container registry."
    ],
    [
     "Every job starts sharing the same running container filesystem, so <code>/tmp</code> files leak directly between concurrent jobs.",
     "Mọi job chuyển sang dùng chung một container đang chạy, làm các tệp trong <code>/tmp</code> rò thẳng giữa các job song song."
    ],
    [
     "The runner copies the container registry credentials from the first job into every subsequent job's environment variables.",
     "Runner tự chép thông tin đăng nhập registry của job đầu tiên vào biến môi trường của mọi job chạy sau đó trên máy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>if-not-present</code>, the runner skips registry authentication whenever the requested image tag already exists locally on the Docker host, letting an unauthorized project use a private image pulled earlier by another team. It does not share running containers or enable <code>privileged</code>; keep <code>always</code> on multi-team runners.",
   "gtVi": "Với <code>if-not-present</code>, runner bỏ qua bước xác thực với registry hễ tag ảnh đó đã có sẵn trên máy Docker, khiến project không có quyền vẫn chạy được ảnh riêng tư do đội khác kéo về trước đó. Cài đặt này không làm các job dùng chung container hay bật <code>privileged</code>; trên runner nhiều đội hãy giữ <code>always</code>."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-3-runner",
   "en": "Your organization runs a single group runner with <code>concurrent = 2</code>. Team A triggers a matrix pipeline that queues 20 jobs (<code>A1</code> through <code>A20</code>). Ten seconds later, Team B pushes a 1-job hotfix (<code>B1</code>) targeting the same group runner. How does GitLab schedule <code>B1</code>, and how does this compare to an instance runner?",
   "vi": "Công ty bạn dùng chung một group runner với <code>concurrent = 2</code>. Đội A kích hoạt pipeline ma trận xếp hàng 20 job (<code>A1</code> tới <code>A20</code>). Mười giây sau, đội B đẩy một bản vá gấp chỉ có 1 job (<code>B1</code>) lên cùng group runner đó. GitLab xếp lịch <code>B1</code> thế nào, và khác gì so với instance runner?",
   "pa": [
    [
     "Group runners use FIFO, so <code>B1</code> waits behind all 20 of Team A's jobs; only instance runners use fair-usage queuing.",
     "Group runner dùng FIFO nên <code>B1</code> chờ sau cả 20 job của đội A; chỉ instance runner mới dùng hàng đợi fair usage."
    ],
    [
     "Group runners use fair-usage queuing so <code>B1</code> jumps ahead after two jobs finish; instance runners use strict FIFO across projects.",
     "Group runner dùng hàng đợi fair usage nên <code>B1</code> chen lên ngay sau hai job đầu; còn instance runner mới dùng FIFO chặt cho mọi project."
    ],
    [
     "Both group and instance runners default to fair-usage queuing, so <code>B1</code> starts as soon as either of the 2 runner slots frees up.",
     "Cả group lẫn instance runner đều mặc định dùng hàng đợi fair usage, nên <code>B1</code> sẽ chạy ngay khi một trong 2 suất trống ra."
    ],
    [
     "Group runners sort pending jobs by pipeline size ascending, so 1-job pipelines like Team B's always preempt 20-job pipelines.",
     "Group runner sắp hàng job đang chờ theo số job của pipeline tăng dần, nên pipeline 1 job của đội B luôn chạy trước pipeline 20 job."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab documents that instance runners use a fair-usage queue (favoring projects with the fewest jobs currently running), whereas group and project runners use FIFO (first in, first out). Many developers mistakenly reverse the two; because group runners are FIFO, a large matrix from one team can starve other teams sharing that runner.",
   "gtVi": "Tài liệu GitLab quy định instance runner dùng hàng đợi fair usage (ưu tiên project đang có ít job chạy nhất), còn group và project runner dùng FIFO (vào trước ra trước). Nhiều người hay nhớ ngược hai loại này; vì group runner chạy FIFO nên một pipeline ma trận lớn của một đội có thể làm các đội khác chờ dài."
  },
  {
   "ch": 6,
   "nguon": "jgc-6-4-rules",
   "en": "Consider this job in <code>.gitlab-ci.yml</code>:<pre><code>deploy-staging:\n  script: [\"./ci/deploy.sh\"]\n  rules:\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH\n      when: manual\n      allow_failure: true\n    - if: $CI_PIPELINE_SOURCE == \"schedule\"\n      when: never</code></pre>A nightly scheduled pipeline runs on <code>main</code> (the default branch). What happens to <code>deploy-staging</code>?",
   "vi": "Xem job sau trong <code>.gitlab-ci.yml</code>:<pre><code>deploy-staging:\n  script: [\"./ci/deploy.sh\"]\n  rules:\n    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH\n      when: manual\n      allow_failure: true\n    - if: $CI_PIPELINE_SOURCE == \"schedule\"\n      when: never</code></pre>Một pipeline theo lịch đêm chạy trên <code>main</code> (nhánh mặc định). Điều gì xảy ra với <code>deploy-staging</code>?",
   "pa": [
    [
     "It appears as a manual job because rule 1 matches first and GitLab stops; put the <code>schedule</code> rule on top.",
     "Job vẫn xuất hiện dạng bấm tay vì luật 1 khớp trước và GitLab dừng xét; phải đưa luật <code>schedule</code> lên đầu."
    ],
    [
     "It is excluded from the nightly pipeline because any <code>when: never</code> entry in <code>rules:</code> overrides earlier matching rules.",
     "Job bị loại khỏi pipeline đêm vì bất kỳ dòng <code>when: never</code> nào nằm trong <code>rules:</code> cũng ghi đè các luật khớp phía trên."
    ],
    [
     "It is excluded because scheduled pipelines never populate <code>$CI_COMMIT_BRANCH</code>, making rule 1 evaluate to false.",
     "Job bị loại vì pipeline theo lịch không bao giờ gán biến <code>$CI_COMMIT_BRANCH</code>, khiến điều kiện ở luật 1 thành sai."
    ],
    [
     "It runs automatically without waiting for a click because scheduled pipelines ignore <code>when: manual</code> on default-branch jobs.",
     "Job tự chạy luôn không chờ bấm tay vì pipeline theo lịch bỏ qua <code>when: manual</code> trên mọi job thuộc nhánh mặc định."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab evaluates <code>rules:</code> top-to-bottom and stops at the first matching rule. A scheduled pipeline on <code>main</code> still sets <code>$CI_COMMIT_BRANCH</code> to <code>main</code>, so rule 1 matches and adds the manual job before rule 2 is ever reached; <code>when: never</code> has no special precedence unless placed above broader rules.",
   "gtVi": "GitLab xét danh sách <code>rules:</code> từ trên xuống và dừng ngay ở luật khớp đầu tiên. Pipeline theo lịch trên <code>main</code> vẫn có <code>$CI_COMMIT_BRANCH</code> bằng <code>main</code> nên luật 1 khớp trước khi luật 2 kịp được đọc; <code>when: never</code> không có quyền ưu tiên đặc biệt nếu đặt dưới luật rộng hơn."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-1-needs-dag",
   "en": "A DAG pipeline has ample free runners and these job durations: <code>test-api</code> (2m), <code>test-web</code> (7m), <code>build-api</code> (6m, <code>needs: [test-api]</code>), <code>build-web</code> (3m, <code>needs: [test-web]</code>), <code>e2e</code> (4m, <code>needs: [build-api, build-web]</code>), and <code>deploy</code> (1m, <code>needs: [e2e]</code>). You optimize <code>test-api</code> from 2m down to 30s. What is the new total pipeline duration?",
   "vi": "Một pipeline dạng DAG có dư runner rảnh và thời lượng từng job như sau: <code>test-api</code> (2 phút), <code>test-web</code> (7 phút), <code>build-api</code> (6 phút, <code>needs: [test-api]</code>), <code>build-web</code> (3 phút, <code>needs: [test-web]</code>), <code>e2e</code> (4 phút, <code>needs: [build-api, build-web]</code>) và <code>deploy</code> (1 phút, <code>needs: [e2e]</code>). Bạn tối ưu <code>test-api</code> từ 2 phút xuống 30 giây. Tổng thời gian pipeline mới là bao nhiêu?",
   "pa": [
    [
     "15 minutes unchanged, because the critical path is still <code>test-web -&gt; build-web -&gt; e2e -&gt; deploy</code> (15m).",
     "Vẫn 15 phút, vì đường tới hạn vẫn là <code>test-web -&gt; build-web -&gt; e2e -&gt; deploy</code> (15 phút)."
    ],
    [
     "13.5 minutes, because cutting 1.5 minutes from any job that feeds <code>e2e</code> reduces total wall-clock time by 1.5 minutes.",
     "Còn 13,5 phút, vì rút 1,5 phút ở bất kỳ job nào có mũi tên nối vào <code>e2e</code> đều giảm tổng thời gian đi 1,5 phút."
    ],
    [
     "11.5 minutes, because <code>build-api</code> finishes at minute 6.5 and lets <code>e2e</code> start without waiting for <code>build-web</code>.",
     "Còn 11,5 phút, vì <code>build-api</code> xong ở phút 6,5 và cho <code>e2e</code> chạy ngay mà không phải đợi <code>build-web</code>."
    ],
    [
     "21.5 minutes, because GitLab still runs jobs inside the same stage sequentially even when <code>needs</code> is configured.",
     "Là 21,5 phút, vì GitLab vẫn chạy nối tiếp các job trong cùng một stage kể cả khi bạn đã khai báo <code>needs</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The critical path is <code>test-web (7m) -&gt; build-web (3m) -&gt; e2e (4m) -&gt; deploy (1m)</code> = 15 minutes. Speeding up <code>test-api</code> makes <code>build-api</code> finish at 6.5 minutes instead of 8, but <code>e2e</code> still waits for <code>build-web</code> at minute 10, so total time does not budge.",
   "gtVi": "Đường tới hạn là <code>test-web (7p) -&gt; build-web (3p) -&gt; e2e (4p) -&gt; deploy (1p)</code> = 15 phút. Rút ngắn <code>test-api</code> chỉ giúp <code>build-api</code> xong ở phút 6,5 thay vì phút 8, nhưng <code>e2e</code> vẫn phải đợi <code>build-web</code> tới phút 10 nên tổng thời gian không giảm phút nào."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-1-needs-dag",
   "en": "To speed up a 9-file Node test suite, a developer adds <code>parallel: 3</code> to the <code>test</code> job without changing <code>script: [\"node --test\"]</code>. All three parallel jobs pass. What actually happened during the run?",
   "vi": "Để chạy nhanh bộ test Node gồm 9 tệp, một lập trình viên thêm <code>parallel: 3</code> vào job <code>test</code> mà giữ nguyên <code>script: [\"node --test\"]</code>. Cả ba job song song đều xanh. Chuyện gì thật sự đã xảy ra trong lượt chạy đó?",
   "pa": [
    [
     "All 3 jobs ran all 9 test files; you must shard inside <code>script</code> using <code>$CI_NODE_INDEX/$CI_NODE_TOTAL</code>.",
     "Cả 3 job đều chạy đủ 9 tệp test; phải tự chia phần trong <code>script</code> bằng <code>$CI_NODE_INDEX/$CI_NODE_TOTAL</code>."
    ],
    [
     "GitLab Runner automatically split the 9 test files into 3 groups of 3 files by alphabetical filename before running <code>node --test</code>.",
     "GitLab Runner tự động chia 9 tệp test thành 3 nhóm đều nhau theo thứ tự chữ cái trước khi gọi lệnh <code>node --test</code>."
    ],
    [
     "Only job <code>1/3</code> ran the tests while jobs <code>2/3</code> and <code>3/3</code> exited immediately because they saw no shard flag.",
     "Chỉ job <code>1/3</code> chạy test, còn hai job <code>2/3</code> và <code>3/3</code> tự thoát ngay khi thấy lệnh thiếu cờ chia phần."
    ],
    [
     "The three jobs ran the suite sequentially one after another because <code>parallel:</code> without <code>matrix:</code> acts as a retry counter.",
     "Ba job chạy nối tiếp nhau lần lượt vì <code>parallel:</code> không kèm <code>matrix:</code> hoạt động như một bộ đếm chạy lại."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>parallel: 3</code> creates three identical jobs with <code>CI_NODE_INDEX</code> (1..3) and <code>CI_NODE_TOTAL</code> (3), but GitLab never splits your test files for you. Without passing a sharding flag such as <code>--test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL</code> to <code>node --test</code>, every replica executes the full test suite.",
   "gtVi": "<code>parallel: 3</code> chỉ nhân ra ba job giống hệt nhau kèm hai biến <code>CI_NODE_INDEX</code> (1..3) và <code>CI_NODE_TOTAL</code> (3), chứ GitLab không tự chia tệp test hộ bạn. Nếu không truyền cờ chia phần như <code>--test-shard=$CI_NODE_INDEX/$CI_NODE_TOTAL</code> cho <code>node --test</code>, cả ba job đều chạy lại toàn bộ bộ test."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-2-cache-artifacts",
   "en": "A Node job configures <code>cache: { key: { files: [package-lock.json] }, paths: [node_modules/] }</code> and runs <code>npm ci</code> in <code>before_script</code>. Logs confirm the cache is restored on every run, yet packages still get unpacked from scratch and install time barely improves. What is the root cause and fix?",
   "vi": "Một job Node khai báo <code>cache: { key: { files: [package-lock.json] }, paths: [node_modules/] }</code> và chạy <code>npm ci</code> trong <code>before_script</code>. Log xác nhận lần nào cache cũng được khôi phục, nhưng các gói vẫn bị cài lại từ đầu và thời gian cài hầu như không giảm. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "<code>npm ci</code> deletes any existing <code>node_modules/</code> before installing; cache <code>.npm/</code> instead and run <code>npm ci --cache .npm --prefer-offline</code>.",
     "<code>npm ci</code> luôn xoá sạch <code>node_modules/</code> cũ trước khi cài; hãy cache thư mục <code>.npm/</code> và chạy <code>npm ci --cache .npm --prefer-offline</code>."
    ],
    [
     "<code>cache:paths</code> cannot store directories with more than 1,000 files; move <code>node_modules/</code> into <code>artifacts:paths</code> so GitLab preserves it.",
     "<code>cache:paths</code> không lưu được thư mục có hơn 1.000 tệp; chuyển <code>node_modules/</code> sang <code>artifacts:paths</code> để GitLab giữ lại."
    ],
    [
     "<code>cache:key:files</code> hashes the file timestamp instead of content, so every fresh clone misses; switch the key to <code>$CI_COMMIT_REF_SLUG</code>.",
     "<code>cache:key:files</code> băm dấu thời gian tệp thay vì nội dung nên mỗi lần clone đều trượt; đổi khoá sang <code>$CI_COMMIT_REF_SLUG</code>."
    ],
    [
     "GitLab restores cache after <code>before_script</code> finishes; move <code>npm ci</code> from <code>before_script</code> into <code>script</code> so it sees <code>node_modules/</code>.",
     "GitLab chỉ khôi phục cache sau khi <code>before_script</code> chạy xong; chuyển <code>npm ci</code> từ <code>before_script</code> xuống <code>script</code> để thấy <code>node_modules/</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab restores cache before <code>before_script</code>, but <code>npm ci</code> intentionally removes any pre-existing <code>node_modules/</code> directory first, wiping out what was just unpacked. Caching npm's download cache inside the project directory (<code>.npm/</code>) with <code>--cache .npm --prefer-offline</code> avoids re-downloading tarballs while keeping <code>npm ci</code>'s clean install guarantee.",
   "gtVi": "GitLab khôi phục cache trước khi chạy <code>before_script</code>, nhưng <code>npm ci</code> cố tình xoá sạch <code>node_modules/</code> có sẵn trước khi cài nên công giải nén cache đổ sông đổ biển. Cache kho tải <code>.npm/</code> nằm trong thư mục dự án kèm <code>--cache .npm --prefer-offline</code> giúp bỏ bước tải lại gói mà vẫn giữ được độ sạch của <code>npm ci</code>."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-3-tai-su-dung",
   "en": "A team defines a hidden template with a YAML anchor (<code>.node: &amp;node</code>) in <code>ci/base.yml</code>, includes it from <code>.gitlab-ci.yml</code> via <code>include: [{ local: /ci/base.yml }]</code>, and writes <code>&lt;&lt;: *node</code> inside the <code>test</code> job. GitLab fails to parse the configuration with an alias error. Why, and what should replace <code>&lt;&lt;: *node</code>?",
   "vi": "Một đội đặt khuôn mẫu kèm YAML anchor (<code>.node: &amp;node</code>) trong <code>ci/base.yml</code>, kéo vào <code>.gitlab-ci.yml</code> bằng <code>include: [{ local: /ci/base.yml }]</code>, rồi viết <code>&lt;&lt;: *node</code> trong job <code>test</code>. GitLab báo lỗi alias ngay khi đọc cấu hình. Vì sao, và nên thay <code>&lt;&lt;: *node</code> bằng gì?",
   "pa": [
    [
     "YAML parses each file before merging <code>include</code>, so anchors stay file-local; use <code>extends: .node</code> instead.",
     "YAML đọc từng tệp riêng trước khi gộp <code>include</code> nên anchor không vượt tệp; thay bằng <code>extends: .node</code>."
    ],
    [
     "GitLab disables YAML merge keys (<code>&lt;&lt;:</code>) everywhere, just like GitHub Actions; copy the keys directly into every job.",
     "GitLab cấm hoàn toàn khoá gộp YAML (<code>&lt;&lt;:</code>) giống GitHub Actions; phải chép trực tiếp các khoá vào từng job."
    ],
    [
     "<code>include:local</code> paths must omit the leading slash, otherwise anchors inside the included file are ignored by the parser.",
     "Đường dẫn <code>include:local</code> không được có dấu gạch chéo đầu, nếu không trình đọc sẽ bỏ qua mọi anchor bên trong tệp đó."
    ],
    [
     "Hidden jobs starting with a dot cannot carry YAML anchors; rename <code>.node</code> to <code>node_base</code> so <code>*node</code> resolves.",
     "Job ẩn bắt đầu bằng dấu chấm không gắn được YAML anchor; đổi tên <code>.node</code> thành <code>node_base</code> để <code>*node</code> phân giải được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike GitHub Actions, GitLab does support YAML anchors and <code>&lt;&lt;:</code>, but YAML aliases are resolved per file before GitLab merges included files. To reuse hidden templates across <code>include</code> boundaries (and get deep merging of nested maps like <code>variables</code>), use <code>extends:</code> or <code>!reference</code>.",
   "gtVi": "Khác với GitHub Actions, GitLab vẫn hỗ trợ YAML anchor và <code>&lt;&lt;:</code>, nhưng alias được giải riêng trong từng tệp trước khi GitLab gộp <code>include</code>. Để dùng lại khuôn mẫu xuyên qua tệp <code>include</code> (và còn được gộp sâu các map như <code>variables</code>), hãy dùng <code>extends:</code> hoặc <code>!reference</code>."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-4-bien",
   "en": "GitLab refuses to mark a multi-line <code>KUBECONFIG</code> secret as <b>Masked</b>. A teammate proposes base64-encoding the file into one line so it can be masked, then running <code>base64 -d</code> in the job. Why is storing it as a <b>File</b>-type variable (Protected, scoped to the environment) a better choice?",
   "vi": "GitLab từ chối bật <b>Masked</b> cho tệp bí mật nhiều dòng <code>KUBECONFIG</code>. Đồng nghiệp đề xuất mã hoá base64 thành một dòng để bật được Masked, rồi chạy <code>base64 -d</code> trong job. Vì sao lưu dưới dạng biến kiểu <b>File</b> (bật Protected và đặt environment scope) tốt hơn?",
   "pa": [
    [
     "Decoded text is not masked anyway, while a File variable gives <code>kubectl</code> a temp path without putting secrets in env values.",
     "Bản giải mã vốn không được che, còn biến kiểu File đưa đường dẫn tệp tạm cho <code>kubectl</code> mà không nạp bí mật vào biến môi trường."
    ],
    [
     "GitLab automatically masks every line inside a File-type variable even when a debugging step runs <code>cat \"$KUBECONFIG\"</code>.",
     "GitLab tự động che từng dòng bên trong biến kiểu File ngay cả khi bước gỡ lỗi chạy lệnh <code>cat \"$KUBECONFIG\"</code> ra log."
    ],
    [
     "File-type variables are stored encrypted inside <code>.gitlab-ci.yml</code> so teammates can review Kubernetes credential changes in merge requests.",
     "Biến kiểu File được lưu dạng mã hoá ngay trong <code>.gitlab-ci.yml</code> để cả đội review thay đổi chứng chỉ Kubernetes trong merge request."
    ],
    [
     "<code>kubectl</code> rejects decoded kubeconfig files created by a script and only accepts file paths mounted by GitLab Runner.",
     "<code>kubectl</code> từ chối đọc các tệp kubeconfig do script tự giải mã và chỉ chấp nhận đường dẫn do GitLab Runner gắn vào."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Log masking only redacts exact matches of the stored value, so base64-encoding gives false comfort once the script decodes it back to plaintext. A File-type variable writes the content to a temporary file and puts only the path in <code>$KUBECONFIG</code> (so <code>printenv</code> does not expose the token); note that running <code>cat \"$KUBECONFIG\"</code> would still leak it, so protect it with Protected + scope and never print the file.",
   "gtVi": "Tính năng Masked chỉ thay đúng chuỗi đã lưu, nên mã hoá base64 chỉ tạo cảm giác an toàn giả vì bản giải mã sẽ không được che. Biến kiểu File ghi nội dung ra tệp tạm và đặt đường dẫn vào <code>$KUBECONFIG</code> (nhờ đó <code>printenv</code> không lộ token); lưu ý không bao giờ <code>cat \"$KUBECONFIG\"</code> vì nội dung tệp vẫn không được che."
  },
  {
   "ch": 7,
   "nguon": "jgc-7-5-services-lich",
   "en": "To cope with occasional runner disconnects, an engineer adds <code>retry: 2</code> (with no <code>when:</code> filter) to the <code>test</code> job. A month later, a flaky test that fails 20% of runs stops catching attention (failing only ~0.8% of pipelines), while real syntax bugs take 3x longer to report. How should <code>retry</code> be fixed?",
   "vi": "Để xử lý tình trạng runner thỉnh thoảng mất kết nối, một kỹ sư thêm <code>retry: 2</code> (không lọc <code>when:</code>) vào job <code>test</code>. Một tháng sau, một test chập chờn vốn hỏng 20% số lần hầu như biến mất khỏi tầm mắt (chỉ còn ~0,8% pipeline đỏ), trong khi lỗi cú pháp thật mất thời gian gấp 3 lần mới báo đỏ. Nên sửa <code>retry</code> thế nào?",
   "pa": [
    [
     "Add <code>when: [runner_system_failure, api_failure]</code> under <code>retry:</code> so <code>script_failure</code> fails immediately.",
     "Thêm <code>when: [runner_system_failure, api_failure]</code> dưới <code>retry:</code> để <code>script_failure</code> báo đỏ ngay."
    ],
    [
     "Lower <code>retry:</code> from <code>2</code> to <code>1</code> so flaky tests still get one safety net without tripling build duration.",
     "Hạ <code>retry:</code> từ <code>2</code> xuống <code>1</code> để test chập chờn vẫn có thêm một lượt cứu mà không làm build chậm gấp ba."
    ],
    [
     "Add <code>allow_failure: true</code> alongside <code>retry: 2</code> so flaky failures show up as yellow warnings instead of rerunning.",
     "Thêm <code>allow_failure: true</code> cạnh <code>retry: 2</code> để các lần test hỏng hiện cảnh báo vàng thay vì phải chạy lại."
    ],
    [
     "Move <code>retry: 2</code> into <code>default:</code> and set <code>timeout: 5 minutes</code> so all jobs, including deploy, recover from transient errors.",
     "Đưa <code>retry: 2</code> lên mục <code>default:</code> và đặt <code>timeout: 5 minutes</code> để mọi job kể cả deploy tự phục hồi lỗi tạm thời."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A bare <code>retry: 2</code> retries on every failure reason, including <code>script_failure</code>, which runs a broken test suite up to 3 times total and hides flaky tests behind probability (0.2<sup>3</sup> = 0.8%). Limiting <code>retry:when</code> to infrastructure errors like <code>runner_system_failure</code> and <code>api_failure</code> handles disconnects without masking test failures or retrying non-idempotent deploy scripts.",
   "gtVi": "Viết gọn <code>retry: 2</code> sẽ chạy lại mọi loại lỗi gồm cả <code>script_failure</code>, làm bộ test hỏng chạy tới 3 lần và giấu mất test chập chờn (0,2<sup>3</sup> = 0,8%). Giới hạn <code>retry:when</code> cho lỗi hạ tầng như <code>runner_system_failure</code> và <code>api_failure</code> vừa chống rớt mạng vừa không che lỗi code hay tự chạy lại job deploy."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-1-registry",
   "en": "Your company runs self-hosted Docker runners where the security team forbids <code>privileged = true</code>. A teammate suggests using either a <code>docker:29.10.1-dind</code> service or Google's original Kaniko image (<code>gcr.io/kaniko-project/executor</code>) to build container images. What is accurate about these two options?",
   "vi": "Công ty bạn chạy runner Docker tự host và đội bảo mật cấm bật <code>privileged = true</code>. Đồng nghiệp đề xuất dùng service <code>docker:29.10.1-dind</code> hoặc ảnh Kaniko gốc của Google (<code>gcr.io/kaniko-project/executor</code>) để build ảnh container. Nhận định nào đúng về hai phương án này?",
   "pa": [
    [
     "<code>dind</code> requires <code>privileged = true</code> and original Kaniko was archived in June 2025; evaluate BuildKit rootless or rootless Buildah.",
     "<code>dind</code> đòi <code>privileged = true</code> còn Kaniko gốc đã bị lưu trữ từ 6/2025; nên thử BuildKit rootless hoặc Buildah rootless."
    ],
    [
     "<code>dind</code> works without <code>privileged = true</code> once <code>DOCKER_TLS_CERTDIR: \"/certs\"</code> is set, making <code>dind</code> the cleanest compliant option.",
     "<code>dind</code> chạy được không cần <code>privileged = true</code> miễn là đặt <code>DOCKER_TLS_CERTDIR: \"/certs\"</code>, nên <code>dind</code> là phương án gọn nhất."
    ],
    [
     "Kaniko is GitLab's officially maintained default builder for unprivileged runners, whereas BuildKit always requires a root Docker daemon.",
     "Kaniko là công cụ dựng ảnh mặc định do GitLab chính thức bảo trì cho runner không đặc quyền, còn BuildKit luôn cần Docker daemon chạy root."
    ],
    [
     "Mounting <code>/var/run/docker.sock</code> from the host avoids <code>privileged = true</code> and safely isolates every build from the runner host.",
     "Gắn <code>/var/run/docker.sock</code> từ máy chủ giúp tránh <code>privileged = true</code> và cô lập an toàn từng lượt build khỏi máy runner."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Docker-in-Docker requires a privileged container even with TLS enabled, and <code>GoogleContainerTools/kaniko</code> was archived in June 2025 and is no longer maintained. Mounting the host <code>docker.sock</code> avoids the privileged flag on paper but hands root-equivalent control of the host daemon to any job; BuildKit rootless or rootless Buildah is the recommended path to test on unprivileged runners.",
   "gtVi": "Docker-in-Docker bắt buộc cần container <code>privileged</code> kể cả khi đã bật TLS, còn kho gốc <code>GoogleContainerTools/kaniko</code> đã bị lưu trữ từ tháng 6/2025 và ngừng bảo trì. Gắn <code>docker.sock</code> tuy không ghi <code>privileged</code> nhưng lại giao quyền điều khiển daemon máy chủ cho job; hướng cần đánh giá là BuildKit rootless hoặc Buildah cấu hình rootless."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-1-registry",
   "en": "When code merges to <code>main</code>, <code>build-image</code> builds the image, runs a container smoke test against <code>/health</code>, and pushes <code>$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA</code>. Later, you push Git tag <code>v1.2.0</code> on that exact commit. Why should the tag pipeline run <code>docker pull</code> and re-tag to <code>:v1.2.0</code> instead of running <code>docker build</code> again?",
   "vi": "Khi gộp mã vào <code>main</code>, job <code>build-image</code> dựng ảnh, bật container thử <code>/health</code> rồi đẩy <code>$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA</code>. Sau đó bạn đẩy Git tag <code>v1.2.0</code> lên đúng commit đó. Vì sao pipeline của tag nên chạy <code>docker pull</code> rồi gắn thêm tên <code>:v1.2.0</code> thay vì chạy <code>docker build</code> lại?",
   "pa": [
    [
     "Rebuilding yields a different, untested digest and risks overwriting the SHA tag; pulling and re-tagging preserves the exact verified digest.",
     "Dựng lại sinh digest mới chưa qua thử và dễ đè tag SHA; kéo về gắn tag giữ nguyên đúng digest đã kiểm trên <code>main</code>."
    ],
    [
     "GitLab Container Registry blocks <code>docker build</code> inside tag pipelines because <code>$CI_REGISTRY_PASSWORD</code> is read-only on Git tags.",
     "GitLab Container Registry chặn lệnh <code>docker build</code> trong pipeline của tag vì <code>$CI_REGISTRY_PASSWORD</code> chỉ có quyền đọc trên Git tag."
    ],
    [
     "<code>$CI_COMMIT_SHA</code> is empty in Git tag pipelines, so <code>docker build</code> cannot construct a valid image tag for the registry.",
     "Biến <code>$CI_COMMIT_SHA</code> bị rỗng trong pipeline của Git tag, nên <code>docker build</code> không ghép được tên tag ảnh hợp lệ cho registry."
    ],
    [
     "Re-tagging automatically converts <code>:v1.2.0</code> into an immutable tag on all GitLab tiers so no one can overwrite it later.",
     "Gắn lại tag sẽ tự động biến <code>:v1.2.0</code> thành immutable tag trên mọi gói GitLab để về sau không ai ghi đè hay xoá được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Running <code>docker build</code> again later can pull updated base image layers or packages, yielding a different digest than what passed testing on <code>main</code>. Pulling <code>:$CI_COMMIT_SHA</code> and pushing only <code>:$CI_COMMIT_TAG</code> guarantees the release tag points to the exact tested digest; immutable tags are a separate Ultimate-tier registry policy.",
   "gtVi": "Chạy <code>docker build</code> lại sau đó có thể kéo bản vá ảnh nền hay gói mới hơn, tạo ra một ảnh khác digest với bản vừa qua kiểm thử trên <code>main</code>. Kéo <code>:$CI_COMMIT_SHA</code> về rồi chỉ đẩy <code>:$CI_COMMIT_TAG</code> bảo đảm bản phát hành trỏ đúng digest đã kiểm; còn immutable tag là chính sách riêng của gói Ultimate."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-2-environments",
   "en": "Your branch pipeline (not a merge request pipeline) deploys dynamic review apps (<code>review/$CI_COMMIT_REF_SLUG</code>) with <code>on_stop: stop-review</code>. When an MR is merged with \"Delete source branch\" checked, <code>stop-review</code> fails trying to fetch the deleted branch, leaving containers running. What two settings fix both deleted-branch cleanup and abandoned MRs?",
   "vi": "Branch pipeline (không phải merge request pipeline) của bạn dựng review app động (<code>review/$CI_COMMIT_REF_SLUG</code>) với <code>on_stop: stop-review</code>. Khi gộp MR có tích \"Delete source branch\", job <code>stop-review</code> bị đỏ vì không kéo được nhánh đã xoá, khiến container vẫn chạy. Hai thiết lập nào giải quyết cả lỗi nhánh đã xoá lẫn các MR bị bỏ quên?",
   "pa": [
    [
     "Set <code>GIT_STRATEGY: none</code> on <code>stop-review</code> (same stage and <code>resource_group</code>) and add <code>auto_stop_in</code> on <code>deploy-review</code>.",
     "Đặt <code>GIT_STRATEGY: none</code> trên <code>stop-review</code> (cùng stage, <code>resource_group</code>) và thêm <code>auto_stop_in</code> cho <code>deploy-review</code>."
    ],
    [
     "Set <code>GIT_DEPTH: 0</code> on <code>stop-review</code> so Git fetches full history to find the deleted branch, and set <code>expire_in: 2 days</code> on its artifacts.",
     "Đặt <code>GIT_DEPTH: 0</code> cho <code>stop-review</code> để Git kéo đủ lịch sử tìm nhánh đã xoá, và đặt <code>expire_in: 2 days</code> cho artifact của nó."
    ],
    [
     "Move <code>stop-review</code> into a later <code>cleanup</code> stage with <code>when: always</code> and remove <code>resource_group</code> so it never waits.",
     "Chuyển <code>stop-review</code> sang stage <code>cleanup</code> phía sau với <code>when: always</code> và bỏ <code>resource_group</code> để job không phải chờ."
    ],
    [
     "Set <code>allow_failure: false</code> on <code>stop-review</code> and move the container removal commands into <code>deploy-review</code>'s <code>after_script</code>.",
     "Đặt <code>allow_failure: false</code> cho <code>stop-review</code> và dời các lệnh xoá container sang <code>after_script</code> của <code>deploy-review</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In branch pipelines (unlike merge request pipelines, which fetch persistent pipeline refs), deleting the source branch on merge causes <code>stop-review</code> to fail during Git fetch unless <code>GIT_STRATEGY: none</code> is set—while keeping the stop job in the same stage, matching rules, and <code>resource_group</code>. Adding <code>auto_stop_in</code> ensures review apps for forgotten MRs automatically trigger <code>on_stop</code> after a period of inactivity.",
   "gtVi": "Với branch pipeline (khác với merge request pipeline vốn fetch ref riêng của pipeline), xoá nhánh nguồn khi gộp MR khiến <code>stop-review</code> lỗi bước kéo mã nếu không đặt <code>GIT_STRATEGY: none</code>—cùng với việc giữ chung stage, điều kiện rules và <code>resource_group</code>. Thêm <code>auto_stop_in</code> trên <code>deploy-review</code> giúp các review app của MR bị bỏ quên tự kích hoạt <code>on_stop</code> sau thời hạn cài sẵn."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-3-deploy-vps",
   "en": "A GitLab CI deploy job SSHs into a VPS and runs a remote script that stops the old service, prints progress lines to stdout, waits briefly, and starts the new container. Someone clicks <b>Cancel</b> on the job (or the network drops) right after the old service stops. What can happen if the remote script writes straight to the SSH connection, and how do you prevent it?",
   "vi": "Một job deploy của GitLab CI mở SSH vào VPS để chạy script phía máy chủ: dừng dịch vụ cũ, in tiến độ ra stdout, chờ ngắn rồi bật container mới. Có người bấm <b>Cancel</b> trên job (hoặc rớt mạng) ngay sau bước dừng dịch vụ cũ. Chuyện gì dễ xảy ra nếu script ghi thẳng ra kết nối SSH, và phòng tránh thế nào?",
   "pa": [
    [
     "The next <code>echo</code> hits a closed pipe and kills the swap, leaving the app stopped; redirect the swap block to a server log file (<code>&gt;&gt; deploy.log 2&gt;&amp;1</code>).",
     "Lệnh <code>echo</code> sau gặp ống đóng làm chết đoạn tráo, để app dừng hẳn; chuyển hướng khối tráo vào tệp log máy chủ (<code>&gt;&gt; deploy.log 2&gt;&amp;1</code>)."
    ],
    [
     "GitLab automatically triggers <code>after_script</code> over a fresh SSH session to roll back the stopped service even if the job timed out.",
     "GitLab tự động chạy <code>after_script</code> qua phiên SSH mới để quay lui dịch vụ đang dừng, kể cả khi job bị quá giờ."
    ],
    [
     "<code>sshd</code> buffers all stdout until the remote script exits with code 0, so canceling the job never interrupts a remote swap.",
     "<code>sshd</code> đệm toàn bộ stdout cho tới khi script kết thúc với mã 0, nên huỷ job không bao giờ làm đứt đoạn tráo phía máy chủ."
    ],
    [
     "Adding <code>interruptible: false</code> in <code>.gitlab-ci.yml</code> disables the manual <b>Cancel</b> button so no one can interrupt the SSH session.",
     "Thêm <code>interruptible: false</code> trong <code>.gitlab-ci.yml</code> sẽ khoá nút bấm tay <b>Cancel</b> nên không ai ngắt được phiên SSH."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When the SSH client dies, writing to stdout hits a broken pipe (SIGPIPE) and aborts the remote script right after stopping the old container. Redirecting the swap commands' output to a local server log file lets the swap finish cleanly regardless of client disconnect; note that <code>interruptible: false</code> only prevents auto-cancel on new commits, not manual Cancel clicks.",
   "gtVi": "Khi phía client SSH chết, lệnh ghi ra stdout gặp ống đã đóng (SIGPIPE) làm script phía máy chủ thoát ngay sau lúc dừng container cũ. Chuyển hướng output của khối tráo vào tệp log trên máy chủ giúp quá trình tráo chạy tới cùng dù đứt mạng; cần nhớ <code>interruptible: false</code> chỉ chặn tự huỷ khi có commit mới chứ không chặn nút Cancel bấm tay."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-4-bao-mat-gitlab",
   "en": "Your project has a dedicated <code>runner-production</code> marked <b>Protected</b>, tagged <code>production</code>, with <b>Run untagged jobs</b> disabled, alongside a shared <code>runner-general</code> that accepts untagged jobs. A teammate removes <code>tags: [production]</code> from <code>deploy-production</code> (which runs on protected <code>main</code> with Protected variable <code>PROD_SSH_KEY</code>), assuming the Protected runner will still capture it. Choose TWO true statements.",
   "vi": "Project của bạn có máy riêng <code>runner-production</code> bật <b>Protected</b>, gắn tag <code>production</code>, tắt <b>Run untagged jobs</b>, cùng một <code>runner-general</code> nhận job không tag. Đồng nghiệp xoá <code>tags: [production]</code> khỏi <code>deploy-production</code> (chạy trên <code>main</code> được bảo vệ cùng biến Protected <code>PROD_SSH_KEY</code>), tưởng runner Protected vẫn sẽ nhận job đó. Chọn HAI nhận định đúng.",
   "so_dung": 2,
   "pa": [
    [
     "Protected only rejects unprotected refs, so <code>deploy-production</code> runs on <code>runner-general</code> with <code>PROD_SSH_KEY</code>.",
     "Protected chỉ chặn ref không bảo vệ, nên <code>deploy-production</code> chạy trên <code>runner-general</code> cùng <code>PROD_SSH_KEY</code>."
    ],
    [
     "<code>deploy-production</code> must keep <code>tags: [production]</code>, and no general-purpose runner should carry the <code>production</code> tag.",
     "<code>deploy-production</code> bắt buộc phải giữ <code>tags: [production]</code>, và không runner dùng chung nào được mang tag <code>production</code>."
    ],
    [
     "GitLab automatically routes any job declaring <code>environment: production</code> to a Protected runner even when <code>tags:</code> is omitted.",
     "GitLab tự động đẩy mọi job khai <code>environment: production</code> sang runner Protected ngay cả khi không viết <code>tags:</code>."
    ],
    [
     "Because <code>deploy-production</code> no longer specifies a Protected runner tag, GitLab strips <code>PROD_SSH_KEY</code> before starting the job.",
     "Vì <code>deploy-production</code> không còn ghi tag của runner Protected, GitLab sẽ tự rút bỏ biến <code>PROD_SSH_KEY</code> trước khi chạy job."
    ],
    [
     "The job stays <code>pending</code> forever because jobs on protected branches are never allowed to run on unprotected runners.",
     "Job sẽ đứng ở trạng thái <code>pending</code> mãi vì job trên nhánh được bảo vệ không bao giờ được chạy trên runner không bảo vệ."
    ]
   ],
   "gtEn": "A Protected runner refuses unprotected refs, while an unprotected runner gladly runs jobs from protected branches—including untagged jobs carrying Protected secrets if \"Run untagged jobs\" is enabled. Therefore, <code>tags: [production]</code> is what routes <code>deploy-production</code> onto the isolated machine, and general runners must never share that tag.",
   "gtVi": "Runner Protected chỉ từ chối ref không bảo vệ, còn runner không bảo vệ vẫn nhận bình thường job của nhánh bảo vệ—và nếu nó nhận job không tag thì <code>deploy-production</code> mang luôn <code>PROD_SSH_KEY</code> sang máy chung. Vì vậy <code>tags: [production]</code> mới là thứ định tuyến job đúng máy, và runner chung tuyệt đối không mang tag này."
  },
  {
   "ch": 8,
   "nguon": "jgc-8-5-gitlab-khac",
   "en": "You connect a Kubernetes cluster with the GitLab agent (<code>agentk</code>) defined in project <code>team-a/infra</code> at <code>.gitlab/agents/staging/config.yaml</code>, granting <code>ci_access</code> to <code>team-a/app</code>. In <code>team-a/app</code>'s deploy job, <code>kubectl config use-context staging</code> fails with <code>error: no context exists with the name: \"staging\"</code>. What is the right fix, and what default permission caveat must you address before production?",
   "vi": "Bạn nối cụm Kubernetes qua GitLab agent (<code>agentk</code>) cấu hình tại <code>.gitlab/agents/staging/config.yaml</code> trong project <code>team-a/infra</code> và cấp <code>ci_access</code> cho <code>team-a/app</code>. Ở job deploy của <code>team-a/app</code>, lệnh <code>kubectl config use-context staging</code> lỗi <code>error: no context exists with the name: \"staging\"</code>. Sửa thế nào cho đúng, và cần lưu ý rủi ro quyền mặc định nào trước khi dùng cho production?",
   "pa": [
    [
     "Use context <code>team-a/infra:staging</code>, and narrow the default Helm install's <code>cluster-admin</code> role with RBAC (or use GitOps/Flux).",
     "Dùng context <code>team-a/infra:staging</code>, và thu hẹp quyền <code>cluster-admin</code> mặc định của bản Helm bằng RBAC (hoặc dùng GitOps/Flux)."
    ],
    [
     "Create a Project variable named <code>KUBECONFIG</code> containing a manual kubeconfig file so <code>staging</code> becomes the active context name.",
     "Tạo một biến Project tên <code>KUBECONFIG</code> chứa tệp kubeconfig thủ công để đặt <code>staging</code> làm tên context đang chọn."
    ],
    [
     "Install a GitLab Runner inside the cluster using the same agent token, because <code>agentk</code> cannot forward <code>kubectl</code> commands by itself.",
     "Cài thêm một GitLab Runner trong cụm bằng cùng token đó, vì bản thân <code>agentk</code> không chuyển tiếp được lệnh <code>kubectl</code>."
    ],
    [
     "Rename the config folder to <code>.gitlab/agents/team-a-app/</code>, because <code>agentk</code> only accepts agent names matching the calling project's slug.",
     "Đổi tên thư mục cấu hình thành <code>.gitlab/agents/team-a-app/</code>, vì <code>agentk</code> chỉ chấp nhận tên agent trùng với slug của project gọi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "GitLab injects contexts into <code>KUBECONFIG</code> using the format <code>&lt;config-project-path&gt;:&lt;agent-name&gt;</code>, so the bare agent name <code>staging</code> fails. Also, the default Helm command binds <code>agentk</code> to <code>cluster-admin</code>, which grants every authorized CI job full cluster control unless narrowed via RBAC or moved to a pull-based GitOps model; defining your own <code>KUBECONFIG</code> variable would actually override GitLab's injected config.",
   "gtVi": "GitLab đặt tên context trong <code>KUBECONFIG</code> theo mẫu <code>&lt;đường-dẫn-project-cấu-hình&gt;:&lt;tên-agent&gt;</code> nên gõ mỗi <code>staging</code> sẽ báo không tìm thấy. Ngoài ra, lệnh Helm mặc định gán quyền <code>cluster-admin</code> cho <code>agentk</code> nên mọi job được cấp phép sẽ có toàn quyền cụm nếu không thu hẹp bằng RBAC hoặc chuyển sang GitOps; tự tạo biến <code>KUBECONFIG</code> sẽ còn đè mất tệp GitLab tự cấp."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "points": 4,
   "en": "<p>Write a Bash function <code>match_jobs</code> (compatible with both Bash 3.2 and Bash 5, using only built-ins and POSIX <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code>) that determines which GitLab runners can pick up each CI job.</p><p><b>Arguments:</b></p><ul><li><code>$1</code>: multiline runner table, one runner per line: <code>runner_name|tags_csv|untagged|protected|paused</code> (where <code>untagged</code>, <code>protected</code>, <code>paused</code> are <code>true</code> or <code>false</code>, and <code>tags_csv</code> is a comma-separated list of tags or empty).</li><li><code>$2</code>: multiline job table, one job per line: <code>job_name|tags_csv|ref_protected</code> (where <code>ref_protected</code> is <code>true</code> or <code>false</code>, and empty <code>tags_csv</code> means an untagged job).</li></ul><p><b>Parsing &amp; dirty-data rules:</b></p><ul><li>Ignore blank/whitespace-only lines and comment lines whose first non-whitespace character is <code>#</code>.</li><li>Trim leading and trailing spaces/tabs around every <code>|</code>-separated field and around every comma-separated tag; ignore empty tag tokens (e.g., <code>linux,,docker</code>).</li><li>Assume every non-blank, non-comment line is well-formed: exact number of <code>|</code>-separated fields (5 for runners, 3 for jobs), non-empty unique <code>runner_name</code> / <code>job_name</code>, and lowercase <code>true</code> or <code>false</code> booleans.</li></ul><p><b>GitLab Runner matching rules:</b></p><ol><li>A runner with <code>paused</code> equal to <code>true</code> cannot pick up any job.</li><li>A runner with <code>protected</code> equal to <code>true</code> can only pick up jobs with <code>ref_protected</code> equal to <code>true</code>. (An unprotected runner can pick up jobs regardless of <code>ref_protected</code>.)</li><li>If a job has no tags, a runner can pick it up only if <code>untagged</code> is <code>true</code>.</li><li>If a job has one or more tags, a runner can pick it up only if it has <b>every</b> required tag (exact case-sensitive match; extra tags on the runner are allowed).</li></ol><p><b>Output format (ASCII only):</b></p><ul><li>If there are no valid job lines, print <code>NONE</code>.</li><li>Otherwise, print one line per job sorted ascending by <code>job_name</code> using <code>LC_ALL=C</code>: <code>&lt;job_name&gt; -&gt; &lt;r1,r2,...&gt;</code> with matching runner names sorted ascending (<code>LC_ALL=C</code>) and comma-separated, or <code>&lt;job_name&gt; -&gt; PENDING</code> if no runner matches.</li></ul>",
   "vi": "<p>Viết hàm Bash <code>match_jobs</code> (chạy được trên cả Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code> chuẩn POSIX) để xác định những GitLab runner nào được phép nhận từng job CI.</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: bảng runner nhiều dòng, mỗi dòng dạng <code>runner_name|tags_csv|untagged|protected|paused</code> (trong đó <code>untagged</code>, <code>protected</code>, <code>paused</code> là <code>true</code> hoặc <code>false</code>; <code>tags_csv</code> là các tag ngăn bởi dấu phẩy hoặc để trống).</li><li><code>$2</code>: bảng job nhiều dòng, mỗi dòng dạng <code>job_name|tags_csv|ref_protected</code> (trong đó <code>ref_protected</code> là <code>true</code> hoặc <code>false</code>; <code>tags_csv</code> trống nghĩa là job không tag).</li></ul><p><b>Quy tắc đọc và dữ liệu bẩn:</b></p><ul><li>Bỏ qua dòng trống (hoặc chỉ có khoảng trắng) và dòng chú thích có ký tự đầu tiên khác khoảng trắng là <code>#</code>.</li><li>Cắt khoảng trắng/tab thừa ở đầu và cuối mỗi trường ngăn bởi <code>|</code> và từng tag ngăn bởi dấu phẩy; bỏ qua tag rỗng (ví dụ <code>linux,,docker</code>).</li><li>Giả sử mọi dòng không trống và không phải chú thích đều đúng định dạng: đủ đúng số trường ngăn bởi <code>|</code> (5 trường với runner, 3 trường với job), <code>runner_name</code> / <code>job_name</code> khác rỗng và không trùng lặp, các trường boolean chỉ là <code>true</code> hoặc <code>false</code>.</li></ul><p><b>Quy tắc ghép GitLab Runner:</b></p><ol><li>Runner có <code>paused</code> bằng <code>true</code> không nhận được job nào.</li><li>Runner có <code>protected</code> bằng <code>true</code> chỉ nhận được job có <code>ref_protected</code> bằng <code>true</code>. (Runner không protected vẫn nhận được job dù <code>ref_protected</code> là <code>true</code> hay <code>false</code>.)</li><li>Nếu job không có tag nào, runner chỉ nhận được khi <code>untagged</code> bằng <code>true</code>.</li><li>Nếu job có một hoặc nhiều tag, runner phải có <b>đủ mọi</b> tag mà job đòi (khớp chính xác, phân biệt hoa thường; runner có thừa tag vẫn hợp lệ).</li></ol><p><b>Định dạng output (chỉ ASCII):</b></p><ul><li>Nếu không có dòng job hợp lệ nào, in <code>NONE</code>.</li><li>Ngược lại, in mỗi job một dòng, sắp xếp tăng dần theo <code>job_name</code> bằng <code>LC_ALL=C</code>: <code>&lt;job_name&gt; -&gt; &lt;r1,r2,...&gt;</code> với tên các runner khớp được sắp tăng dần (<code>LC_ALL=C</code>) và nối bằng dấu phẩy, hoặc <code>&lt;job_name&gt; -&gt; PENDING</code> nếu không runner nào nhận.</li></ul>",
   "cho": "set -eu\n\nRUNNERS_MAIN=$(cat <<'EOF'\n# runner_name|tags_csv|untagged|protected|paused\nrunner-b|linux,docker,amd64|true|false|false\nrunner-a|linux,doc|false|false|false\nrunner-prod|deploy,linux|false|true|false\nrunner-paused|linux,docker,gpu|true|false|true\nEOF\n)\n\nJOBS_FEAT=$(cat <<'EOF'\n# job_name|tags_csv|ref_protected\nlint||false\ntest-unit|linux,docker|false\nbuild-docs|doc|false\ntrain-ml|docker,gpu|false\ndeploy-prod|linux,deploy|false\nEOF\n)\n\nJOBS_PROTECTED=$(cat <<'EOF'\ndeploy-prod|deploy,linux|true\nlint||true\nbuild-img|docker|true\nEOF\n)\n\nRUNNERS_DIRTY=$(cat <<'EOF'\n  # indented comment\n\n  r-2 |  linux , , docker  | false | false | false  \n  r-1 | linux,docker | true | true | false\nEOF\n)\n\nJOBS_DIRTY=$(cat <<'EOF'\n  # dirty job list\n  pkg |  docker , linux , docker | true \n  untag |   | false\n  untag-prot | | true\nEOF\n)\n\nJOBS_EMPTY=$(cat <<'EOF'\n# only comments and blank lines\n   \nEOF\n)",
   "viet": "match_jobs() {\n  # write your solution here\n  :\n}",
   "chay": "printf '=== CASE 1: feature branch ===\\n'\nmatch_jobs \"$RUNNERS_MAIN\" \"$JOBS_FEAT\"\nprintf '=== CASE 2: protected main ===\\n'\nmatch_jobs \"$RUNNERS_MAIN\" \"$JOBS_PROTECTED\"\nprintf '=== CASE 3: dirty input ===\\n'\nmatch_jobs \"$RUNNERS_DIRTY\" \"$JOBS_DIRTY\"\nprintf '=== CASE 4: empty jobs ===\\n'\nmatch_jobs \"$RUNNERS_MAIN\" \"$JOBS_EMPTY\"\nprintf '=== CASE 5: no runners ===\\n'\nmatch_jobs \"\" \"$JOBS_PROTECTED\"",
   "giai": "match_jobs() {\n  local runners_raw=\"$1\"\n  local jobs_raw=\"$2\"\n  local runners_clean jobs_clean\n\n  # Normalize runner rows and sort by runner name\n  runners_clean=$(printf '%s\\n' \"$runners_raw\" | awk -F'|' '\n    function trim(s) { gsub(/^[ \\t]+|[ \\t]+$/, \"\", s); return s }\n    function clean_tags(s,   a, n, i, t, out) {\n      n = split(s, a, \",\")\n      out = \",\"\n      for (i = 1; i <= n; i++) {\n        t = trim(a[i])\n        if (t != \"\" && index(out, \",\" t \",\") == 0) out = out t \",\"\n      }\n      return out\n    }\n    /^[ \\t]*($|#)/ { next }\n    {\n      name = trim($1)\n      if (name == \"\") next\n      printf \"%s|%s|%s|%s|%s\\n\", name, clean_tags($2), trim($3), trim($4), trim($5)\n    }\n  ' | LC_ALL=C sort -t'|' -k1,1)\n\n  # Normalize job rows and sort by job name\n  jobs_clean=$(printf '%s\\n' \"$jobs_raw\" | awk -F'|' '\n    function trim(s) { gsub(/^[ \\t]+|[ \\t]+$/, \"\", s); return s }\n    function clean_tags(s,   a, n, i, t, out) {\n      n = split(s, a, \",\")\n      out = \"\"\n      for (i = 1; i <= n; i++) {\n        t = trim(a[i])\n        if (t != \"\") out = (out == \"\" ? t : out \",\" t)\n      }\n      return out\n    }\n    /^[ \\t]*($|#)/ { next }\n    {\n      name = trim($1)\n      if (name == \"\") next\n      printf \"%s|%s|%s\\n\", name, clean_tags($2), trim($3)\n    }\n  ' | LC_ALL=C sort -t'|' -k1,1)\n\n  if [ -z \"$jobs_clean\" ]; then\n    printf 'NONE\\n'\n    return 0\n  fi\n\n  local jname jtags jprot matched\n  while IFS='|' read -r jname jtags jprot; do\n    [ -z \"$jname\" ] && continue\n    matched=$(printf '%s\\n' \"$runners_clean\" | awk -F'|' -v jtags=\"$jtags\" -v jprot=\"$jprot\" '\n      BEGIN {\n        nreq = 0\n        if (jtags != \"\") nreq = split(jtags, req, \",\")\n      }\n      NF < 5 || $1 == \"\" { next }\n      {\n        rname = $1; rtags = $2; runtag = $3; rprot = $4; rpaused = $5\n        if (rpaused == \"true\") next\n        if (rprot == \"true\" && jprot != \"true\") next\n        if (nreq == 0) {\n          if (runtag != \"true\") next\n        } else {\n          ok = 1\n          for (i = 1; i <= nreq; i++) {\n            if (index(rtags, \",\" req[i] \",\") == 0) { ok = 0; break }\n          }\n          if (!ok) next\n        }\n        out = (out == \"\" ? rname : out \",\" rname)\n      }\n      END { print (out == \"\" ? \"PENDING\" : out) }\n    ')\n    printf '%s -> %s\\n' \"$jname\" \"$matched\"\n  done <<EOF\n$jobs_clean\nEOF\n}",
   "rubric": [
    [
     "parse",
     "Cleanly skips blank/comment lines, trims whitespace/empty tags, and handles empty jobs or empty runners",
     "Bỏ qua dòng trống/chú thích, cắt khoảng trắng/tag rỗng và xử lý ca không có job hoặc không có runner",
     1
    ],
    [
     "gates",
     "Enforces paused, protected-runner vs ref_protected, and untagged-job rules accurately",
     "Áp đúng luật paused, runner protected theo ref_protected và luật job không tag",
     1
    ],
    [
     "tags",
     "Requires exact match of ALL job tags (no OR matching, no substring match like doc in docker)",
     "Đòi khớp chính xác ĐỦ MỌI tag của job (không dùng OR, không khớp chuỗi con như doc trong docker)",
     1
    ],
    [
     "format",
     "Sorts both job lines and matching runner lists with LC_ALL=C and outputs PENDING/NONE accurately",
     "Sắp xếp cả danh sách job lẫn danh sách runner khớp theo LC_ALL=C và in đúng PENDING/NONE",
     1
    ]
   ],
   "sai": [
    [
     "ignore-paused",
     "if (rpaused == \"true\") next",
     "# forgot to skip paused runners"
    ],
    [
     "ignore-protected",
     "if (rprot == \"true\" && jprot != \"true\") next",
     "# forgot protected runner check"
    ],
    [
     "or-instead-of-and",
     "ok = 1\n          for (i = 1; i <= nreq; i++) {\n            if (index(rtags, \",\" req[i] \",\") == 0) { ok = 0; break }\n          }",
     "ok = 0\n          for (i = 1; i <= nreq; i++) {\n            if (index(rtags, \",\" req[i] \",\") > 0) { ok = 1; break }\n          }"
    ],
    [
     "substring-tag-match",
     "if (index(rtags, \",\" req[i] \",\") == 0)",
     "if (index(rtags, req[i]) == 0)"
    ],
    [
     "ignore-untagged-flag",
     "if (runtag != \"true\") next",
     "# allow untagged jobs on every runner"
    ]
   ],
   "dung": [
    [
     "awk-array-tag-lookup",
     "ok = 1\n          for (i = 1; i <= nreq; i++) {\n            if (index(rtags, \",\" req[i] \",\") == 0) { ok = 0; break }\n          }",
     "delete have\n          nr = split(rtags, rt, \",\")\n          for (i = 1; i <= nr; i++) if (rt[i] != \"\") have[rt[i]] = 1\n          ok = 1\n          for (i = 1; i <= nreq; i++) {\n            if (!(req[i] in have)) { ok = 0; break }\n          }"
    ]
   ],
   "ket_qua": "=== CASE 1: feature branch ===\nbuild-docs -> runner-a\ndeploy-prod -> PENDING\nlint -> runner-b\ntest-unit -> runner-b\ntrain-ml -> PENDING\n=== CASE 2: protected main ===\nbuild-img -> runner-b\ndeploy-prod -> runner-prod\nlint -> runner-b\n=== CASE 3: dirty input ===\npkg -> r-1,r-2\nuntag -> PENDING\nuntag-prot -> r-1\n=== CASE 4: empty jobs ===\nNONE\n=== CASE 5: no runners ===\nbuild-img -> PENDING\ndeploy-prod -> PENDING\nlint -> PENDING"
  },
  {
   "id": "PT2-B",
   "points": 4,
   "en": "<p>Write a Bash function <code>plan_cleanup</code> (compatible with both Bash 3.2 and Bash 5, using only built-ins and POSIX <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code>/<code>tail</code>) that simulates a GitLab Container Registry cleanup policy and prints which image tags will be deleted.</p><p><b>Arguments:</b></p><ul><li><code>$1</code>: multiline tag table, one tag per line: <code>tag|age_days|protected</code> (<code>age_days</code> is a non-negative integer; <code>protected</code> is <code>true</code> or <code>false</code>).</li><li><code>$2</code>: <code>keep_regex</code> — POSIX extended regular expression for tags to keep (full-string match <code>^(&lt;keep_regex&gt;)$</code>). An empty string means no tag is excluded by regex.</li><li><code>$3</code>: <code>keep_n</code> — non-negative integer count of newest remaining candidates to keep.</li><li><code>$4</code>: <code>older_than</code> — non-negative integer age threshold in days.</li></ul><p><b>Parsing &amp; dirty-data rules:</b></p><ul><li>Ignore blank/whitespace-only lines and comment lines whose first non-whitespace character is <code>#</code>.</li><li>Trim leading and trailing spaces/tabs around each <code>|</code>-separated field.</li><li>Assume every non-blank, non-comment line is well-formed: exactly 3 <code>|</code>-separated fields, a non-empty unique <code>tag</code> name, a non-negative integer <code>age_days</code>, and lowercase <code>true</code> or <code>false</code> for <code>protected</code>.</li></ul><p><b>Cleanup evaluation order (must follow this exact sequence):</b></p><ol><li>Always exclude the tag named <code>latest</code> from deletion.</li><li>If <code>keep_regex</code> is non-empty, exclude from deletion any tag whose full name matches <code>^(&lt;keep_regex&gt;)$</code>.</li><li>Sort the remaining deletion candidates by <code>age_days</code> ascending (newest first), breaking ties by <code>tag</code> ascending (<code>LC_ALL=C</code>).</li><li>Keep (skip) the first <code>keep_n</code> candidates from that sorted list.</li><li>From the remaining candidates after skipping <code>keep_n</code>, select for deletion only those with <code>age_days &gt; older_than</code> (strictly greater).</li><li>Exclude from deletion any remaining candidate with <code>protected</code> equal to <code>true</code>.</li></ol><p><b>Output format (ASCII only):</b></p><ul><li>Print the tags scheduled for deletion, one per line, sorted ascending by <code>tag</code> using <code>LC_ALL=C</code>.</li><li>If no tags will be deleted, print <code>NONE</code>.</li></ul>",
   "vi": "<p>Viết hàm Bash <code>plan_cleanup</code> (chạy được trên cả Bash 3.2 lẫn Bash 5, chỉ dùng lệnh nội tại và <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code>/<code>tail</code> chuẩn POSIX) để mô phỏng cleanup policy của GitLab Container Registry và in ra các tag ảnh sẽ bị xoá.</p><p><b>Tham số:</b></p><ul><li><code>$1</code>: bảng tag nhiều dòng, mỗi dòng dạng <code>tag|age_days|protected</code> (<code>age_days</code> là số nguyên không âm; <code>protected</code> là <code>true</code> hoặc <code>false</code>).</li><li><code>$2</code>: <code>keep_regex</code> — biểu thức chính quy mở rộng POSIX để giữ tag (khớp trọn tên <code>^(&lt;keep_regex&gt;)$</code>). Chuỗi rỗng nghĩa là không giữ tag nào theo regex.</li><li><code>$3</code>: <code>keep_n</code> — số nguyên không âm chỉ số tag mới nhất cần giữ trong tập ứng viên còn lại.</li><li><code>$4</code>: <code>older_than</code> — ngưỡng tuổi tính theo ngày (số nguyên không âm).</li></ul><p><b>Quy tắc đọc và dữ liệu bẩn:</b></p><ul><li>Bỏ qua dòng trống (hoặc chỉ có khoảng trắng) và dòng chú thích có ký tự đầu tiên khác khoảng trắng là <code>#</code>.</li><li>Cắt khoảng trắng/tab thừa ở đầu và cuối mỗi trường ngăn bởi dấu <code>|</code>.</li><li>Giả sử mọi dòng không trống và không phải chú thích đều đúng định dạng: đủ đúng 3 trường ngăn bởi <code>|</code>, tên <code>tag</code> khác rỗng và không trùng lặp, <code>age_days</code> là số nguyên không âm, <code>protected</code> là <code>true</code> hoặc <code>false</code>.</li></ul><p><b>Thứ tự xét của cleanup policy (bắt buộc đúng trình tự này):</b></p><ol><li>Luôn loại tag tên <code>latest</code> khỏi danh sách xoá.</li><li>Nếu <code>keep_regex</code> không rỗng, loại khỏi danh sách xoá mọi tag khớp trọn tên với <code>^(&lt;keep_regex&gt;)$</code>.</li><li>Sắp xếp các ứng viên xoá còn lại theo <code>age_days</code> tăng dần (mới nhất đứng đầu), bằng tuổi thì xếp theo <code>tag</code> tăng dần (<code>LC_ALL=C</code>).</li><li>Giữ lại (bỏ qua) <code>keep_n</code> ứng viên đầu tiên trong danh sách vừa xếp.</li><li>Trong số còn lại sau khi bỏ <code>keep_n</code>, chỉ chọn xét xoá các ứng viên có <code>age_days &gt; older_than</code> (lớn hơn hẳn).</li><li>Loại khỏi danh sách xoá mọi ứng viên còn lại có <code>protected</code> bằng <code>true</code>.</li></ol><p><b>Định dạng output (chỉ ASCII):</b></p><ul><li>In các tag sẽ bị xoá, mỗi tag một dòng, sắp xếp tăng dần theo <code>tag</code> bằng <code>LC_ALL=C</code>.</li><li>Nếu không có tag nào bị xoá, in <code>NONE</code>.</li></ul>",
   "cho": "set -eu\n\nTAGS_PROD=$(cat <<'EOF'\n# tag|age_days|protected\nlatest|200|false\nmain|2|false\nv1.0.0|180|false\nv1.1.0|60|false\nsha-01|5|true\nsha-02|9|false\nsha-03|12|false\nsha-04|30|false\nsha-05|45|false\nsha-06|90|true\ndev-main|50|false\nEOF\n)\n\nTAGS_DIRTY=$(cat <<'EOF'\n  # dirty tags\n\n  latest | 99 | false\n  beta-2 | 10 | false  \n  beta-1 | 10 | false\n  beta-3 | 2  | false\nEOF\n)\n\nTAGS_EMPTY=$(cat <<'EOF'\n# empty registry\n   \nEOF\n)",
   "viet": "plan_cleanup() {\n  # write your solution here\n  :\n}",
   "chay": "printf '=== CASE 1: standard policy ===\\n'\nplan_cleanup \"$TAGS_PROD\" \"main|v.+\" 3 30\nprintf '=== CASE 2: protected inside keep_n window ===\\n'\nplan_cleanup \"$TAGS_PROD\" \"main|v.+\" 3 25\nprintf '=== CASE 3: empty keep_regex ===\\n'\nplan_cleanup \"$TAGS_PROD\" \"\" 3 30\nprintf '=== CASE 4: dirty input and tie-break, keep_n=2, older_than=5 ===\\n'\nplan_cleanup \"$TAGS_DIRTY\" \"\" 2 5\nprintf '=== CASE 5: high keep_n -> NONE ===\\n'\nplan_cleanup \"$TAGS_PROD\" \"main|v.+\" 10 30\nprintf '=== CASE 6: empty input -> NONE ===\\n'\nplan_cleanup \"$TAGS_EMPTY\" \"main|v.+\" 2 10",
   "giai": "plan_cleanup() {\n  local tags_raw=\"$1\"\n  local keep_re=\"$2\"\n  local keep_n=\"$3\"\n  local older_than=\"$4\"\n  local deleted\n\n  # Step 1-2: filter out latest and full-string keep_regex, then sort newest-first\n  # Step 4-6: skip keep_n, require age > older_than, exclude protected\n  deleted=$(printf '%s\\n' \"$tags_raw\" | awk -F'|' -v re=\"$keep_re\" '\n    function trim(s) { gsub(/^[ \\t]+|[ \\t]+$/, \"\", s); return s }\n    /^[ \\t]*($|#)/ { next }\n    {\n      tag = trim($1)\n      age = trim($2) + 0\n      prot = trim($3)\n      if (tag == \"\") next\n      if (tag == \"latest\") next\n      if (re != \"\" && tag ~ (\"^(\" re \")$\")) next\n      printf \"%s|%d|%s\\n\", tag, age, prot\n    }\n  ' | LC_ALL=C sort -t'|' -k2,2n -k1,1 | awk -F'|' -v kn=\"$keep_n\" -v ot=\"$older_than\" '\n    NR <= kn { next }\n    ($2 + 0) <= ot { next }\n    $3 == \"true\" { next }\n    { print $1 }\n  ' | LC_ALL=C sort)\n\n  if [ -z \"$deleted\" ]; then\n    printf 'NONE\\n'\n  else\n    printf '%s\\n' \"$deleted\"\n  fi\n}",
   "rubric": [
    [
     "keep-filters",
     "Always preserves latest and applies full-string anchored keep_regex when non-empty",
     "Luôn giữ tag latest và áp đúng keep_regex khớp trọn tên khi không rỗng",
     1
    ],
    [
     "numeric-keep-n",
     "Sorts candidates numerically by age_days ascending (tie-breaking by tag) and skips keep_n before filtering protected",
     "Sắp xếp ứng viên theo số nguyên age_days tăng dần (hoà thì theo tag) và bỏ keep_n trước khi lọc protected",
     1
    ],
    [
     "age-and-protected",
     "Applies strict age_days > older_than threshold and excludes protected=true tags after keep_n",
     "Áp đúng điều kiện chặt age_days > older_than và loại các tag protected=true sau bước keep_n",
     1
    ],
    [
     "clean-output",
     "Ignores comments/blank lines, trims spaces, sorts output with LC_ALL=C, and prints NONE when empty",
     "Bỏ qua dòng trống/chú thích, cắt khoảng trắng, sắp output theo LC_ALL=C và in NONE khi rỗng",
     1
    ]
   ],
   "sai": [
    [
     "forget-latest",
     "if (tag == \"latest\") next",
     "# forgot to keep latest"
    ],
    [
     "unanchored-regex",
     "if (re != \"\" && tag ~ (\"^(\" re \")$\")) next",
     "if (re != \"\" && tag ~ re) next"
    ],
    [
     "lexicographic-age-sort",
     "LC_ALL=C sort -t'|' -k2,2n -k1,1",
     "LC_ALL=C sort -t'|' -k2,2 -k1,1"
    ],
    [
     "inclusive-older-than",
     "($2 + 0) <= ot { next }",
     "($2 + 0) < ot { next }"
    ],
    [
     "filter-protected-before-keep-n",
     "if (re != \"\" && tag ~ (\"^(\" re \")$\")) next\n      printf \"%s|%d|%s\\n\", tag, age, prot",
     "if (re != \"\" && tag ~ (\"^(\" re \")$\")) next\n      if (prot == \"true\") next\n      printf \"%s|%d|%s\\n\", tag, age, prot"
    ]
   ],
   "dung": [
    [
     "tail-skip-keep-n",
     "awk -F'|' -v kn=\"$keep_n\" -v ot=\"$older_than\" '\n    NR <= kn { next }\n    ($2 + 0) <= ot { next }\n    $3 == \"true\" { next }\n    { print $1 }\n  '",
     "tail -n \"+$((keep_n + 1))\" | awk -F'|' -v ot=\"$older_than\" '\n    ($2 + 0) <= ot { next }\n    $3 == \"true\" { next }\n    { print $1 }\n  '"
    ]
   ],
   "ket_qua": "=== CASE 1: standard policy ===\ndev-main\nsha-05\n=== CASE 2: protected inside keep_n window ===\ndev-main\nsha-04\nsha-05\n=== CASE 3: empty keep_regex ===\ndev-main\nsha-05\nv1.0.0\nv1.1.0\n=== CASE 4: dirty input and tie-break, keep_n=2, older_than=5 ===\nbeta-2\n=== CASE 5: high keep_n -> NONE ===\nNONE\n=== CASE 6: empty input -> NONE ===\nNONE"
  }
 ]
});
