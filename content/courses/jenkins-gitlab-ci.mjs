/**
 * Jenkins & GitLab CI — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 08/12/2026 (đợt DevOps cho Intern DevOps FPT Software).
 * Soạn chi tiết SAU bằng làn ~/Documents/claude-scratch-ae6/agy-a-jenkins-gitlab-ci (khuôn agy-a-courses-chung). Xem _chung/khung.mjs.
 * Không trùng: github-actions (khái niệm CI/CD, runner, bí mật, OIDC, chuỗi cung ứng — dạy kỹ ở đó) ⇒ ở đây chỉ "↪ đã học ở" rồi đi
 * thẳng vào Jenkins và GitLab CI; Chương 9 port CÙNG một pipeline từ GitHub Actions sang hai nền. devsecops dạy máy quét bảo mật —
 * ở đây chỉ cắm chúng vào Jenkinsfile/.gitlab-ci.yml. kubernetes dạy cụm — ở đây chỉ agent/runner chạy trên cụm.
 * Ảnh bìa: người điều phối dựng (logo simple-icons jenkins + gitlab).
 */
import { khung } from './_chung/khung.mjs';
import { daSoan } from './jenkins-gitlab-ci/_da-soan.mjs';

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Server', sortOrder: 4 },
  course: {
    slug: 'jenkins-gitlab-ci',
    title: 'Jenkins & GitLab CI',
    level: 'INTERMEDIATE',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/jenkins-gitlab-ci.png?v=1',
    shortDescription: 'The two CI/CD platforms enterprise and outsourcing projects still run: Jenkins (Jenkinsfile, agents, shared libraries, credentials) and GitLab CI (runners, needs, environments) — porting one real pipeline from GitHub Actions to both.|||Hai nền CI/CD dự án doanh nghiệp và outsourcing vẫn chạy: Jenkins (Jenkinsfile, agent, shared library, credentials) và GitLab CI (runner, needs, environment) — port một pipeline thật từ GitHub Actions sang cả hai.',
    description: 'Khoá dành cho người đã học GitHub Actions và sắp vào một dự án mà pipeline nằm trên Jenkins hoặc GitLab — chuyện rất thường gặp ở công ty outsourcing, ngân hàng và khách hàng doanh nghiệp. Không dạy lại CI/CD là gì: mỗi chương mở bằng "↪ đã học ở github-actions" rồi đi thẳng vào chỗ hai nền này KHÁC. Phần Jenkins: kiến trúc controller–agent, cài bằng Docker, Jenkinsfile declarative từ stage đầu tiên tới parallel, matrix, when, post; agent Docker và Kubernetes; credentials và cách bí mật rò ra log; shared library để mười repo dùng chung một pipeline; Configuration as Code (JCasC) thay cho bấm giao diện; plugin — sức mạnh và mối nguy lớn nhất (CVE-2024-23897 đọc tệp tuỳ ý qua CLI, công bố 24/01/2024). Phần GitLab CI: .gitlab-ci.yml, runner (shared, group, project; executor shell/docker/kubernetes), stages và needs (DAG), rules, cache và artifacts, include/extends/template, biến có bảo vệ và che, environments + deployment, container registry, merge request pipeline; và bài học từ sự cố xoá nhầm CSDL GitLab.com ngày 31/01/2017. Chương 9 port cùng một pipeline (test → build ảnh → quét → deploy có duyệt) từ GitHub Actions sang Jenkins và GitLab CI, đối chiếu từng khái niệm. Kết thúc bằng vận hành (sao lưu Jenkins, nâng cấp, runner tự co giãn), câu hỏi phỏng vấn DevOps và dự án cuối khoá: pipeline đầy đủ cho LabFlow trên cả hai nền.',
    whatYouLearn: 'Đọc và sửa được Jenkinsfile và .gitlab-ci.yml của một dự án có sẵn ngay tuần đầu thực tập; dựng Jenkins controller + agent bằng Docker và GitLab Runner tại máy; viết pipeline declarative có stage song song, điều kiện, xử lý sau build; dùng credentials/biến che đúng cách để bí mật không lọt log; tách logic dùng chung thành shared library hoặc include/template; quản lý Jenkins bằng code (JCasC) và giữ plugin an toàn; dựng DAG bằng needs, cache/artifacts đúng chỗ; deploy có environment và duyệt tay; port một pipeline GitHub Actions sang Jenkins và GitLab CI và giải thích khác biệt khi phỏng vấn.',
    requirements: 'Đã học (hoặc nắm chắc) khoá GitHub Actions trên trang này — khái niệm CI/CD, runner, bí mật, deploy có duyệt; Git; Docker cơ bản (khoá Docker); Linux dòng lệnh. Máy có Docker Desktop để chạy Jenkins và GitLab Runner tại máy; tài khoản GitLab.com miễn phí cho phần GitLab CI.',
    documentsNote: 'Tài liệu chính: jenkins.io/doc (Pipeline syntax, Shared Libraries, Using credentials, Securing Jenkins) • jenkins.io/security/advisories • plugins.jenkins.io/configuration-as-code • docs.gitlab.com/ci (CI/CD YAML syntax, Runner, Environments, Variables, Migrate from GitHub Actions / from Jenkins) • about.gitlab.com/blog — postmortem sự cố 31/01/2017 • Khoá GitHub Actions trên trang này cho phần khái niệm.',
  },
  sections: daSoan(khung('jgc', [
    ['Section 0 — Why Jenkins and GitLab CI still matter', 'Mục 0 — Vì sao Jenkins và GitLab CI vẫn quan trọng', 'Bạn sẽ gặp hai nền này ở dự án thật, dù đã quen GitHub Actions.', [
      ['bat-dau-tai-day', 'Start here (1/2) — Jenkins and GitLab CI: what they are, where they came from, and who still runs them', 'Bắt đầu tại đây (1/2) — Jenkins và GitLab CI là gì, ra đời thế nào, và ai vẫn dùng', 'Từ Hudson tới Jenkins, từ GitLab tới GitLab CI — mốc có nguồn · Tự host vs SaaS: vì sao ngân hàng và khách hàng outsourcing giữ Jenkins · Đối chiếu nhanh với GitHub Actions · Vị trí Intern DevOps và câu hỏi phỏng vấn hay gặp'],
      ['bat-dau-khi-khong-co', 'Start here (2/2) — Inheriting a pipeline you did not write, and how to study this course', 'Bắt đầu tại đây (2/2) — Nhận một pipeline người khác viết, và cách học khoá này', 'Tình huống tuần đầu thực tập: Jenkins job đỏ, không ai nhớ ai cấu hình · Freestyle job bấm tay vs pipeline trong Git · Lộ trình: Jenkins → GitLab CI → port pipeline → vận hành · Dự án xuyên suốt: pipeline LabFlow'],
      ['lab', 'Lab setup: Jenkins in Docker, a GitLab.com project and a local GitLab Runner', 'Dựng lab: Jenkins trong Docker, một project GitLab.com và GitLab Runner tại máy', 'Jenkins LTS bằng Docker + volume giữ dữ liệu · Mật khẩu admin đầu tiên và tắt đăng ký ẩn danh · Đăng ký runner cho project · Repo mẫu LabFlow dùng cho cả khoá'],
    ]],
    ['Chapter 1 — Jenkins architecture', 'Chương 1 — Kiến trúc Jenkins', 'Controller, agent, executor và nơi job thật sự chạy.', [
      ['neu-da-hoc-gha', 'If you took GitHub Actions: what maps, what does not', 'Nếu đã học GitHub Actions: cái gì tương ứng, cái gì không', 'workflow ↔ pipeline, job ↔ stage, runner ↔ agent · Jenkins không có marketplace action mà có plugin · Trạng thái nằm trên controller (JENKINS_HOME) · Link /courses/github-actions'],
      ['controller-agent', 'Controller, agents, executors and labels', 'Controller, agent, executor và label', 'Vì sao không build trên controller · Agent nối qua SSH hoặc inbound (JNLP/WebSocket) · Label chọn máy · Số executor và hàng đợi'],
      ['jenkins-home', 'JENKINS_HOME: where jobs, builds and secrets live', 'JENKINS_HOME: job, build và bí mật nằm ở đâu', 'config.xml của job · Lịch sử build chiếm đĩa · secrets/ và credentials.xml · Sao lưu cái gì'],
      ['freestyle-vs-pipeline', 'Freestyle jobs vs Pipeline as code', 'Freestyle job vs Pipeline dưới dạng code', 'Freestyle bấm giao diện không review được · Jenkinsfile trong repo · Multibranch pipeline tự tạo job theo nhánh · Khi gặp hệ thống cũ toàn freestyle'],
    ]],
    ['Chapter 2 — Declarative Jenkinsfile', 'Chương 2 — Jenkinsfile declarative', 'Viết pipeline đọc được, review được.', [
      ['cau-truc', 'pipeline, agent, stages, steps: the skeleton', 'pipeline, agent, stages, steps: bộ khung', 'Declarative vs scripted · Stage đầu tiên chạy npm ci và test · Đọc Console Output và Stage View · Linter Jenkinsfile'],
      ['dieu-kien', 'when, environment, parameters and options', 'when, environment, parameters và options', 'Chạy stage theo nhánh/tag · Biến môi trường và tham số build · timeout, retry, disableConcurrentBuilds · buildDiscarder giữ đĩa'],
      ['song-song', 'parallel and matrix', 'parallel và matrix', 'Chạy lint/test/quét song song · Matrix theo phiên bản Node/Java · failFast · Giới hạn executor'],
      ['trigger', 'Triggers: webhooks, SCM polling, cron, upstream jobs, multibranch and pull-request builds', 'Trigger: webhook, SCM polling, cron, job thượng nguồn, multibranch và build cho pull request', 'Webhook từ GitHub/GitLab thay cho polling · triggers { cron } và H · Multibranch + phát hiện PR · Build có tham số và job cha–con'],
      ['post', 'post conditions, test reports and artifacts','Khối post, báo cáo test và artifact', 'always/success/failure/unstable/cleanup · junit báo cáo test · archiveArtifacts · Dọn workspace'],
      ['groovy', 'The Groovy underneath: script blocks, the sandbox and script approval', 'Groovy bên dưới: khối script, sandbox và duyệt script', 'Khi nào cần script {} · Groovy sandbox và vì sao không "approve" bừa · CPS và lỗi NotSerializableException · Giữ logic ra ngoài Jenkinsfile'],
    ]],
    ['Chapter 3 — Agents: Docker and Kubernetes', 'Chương 3 — Agent: Docker và Kubernetes', 'Mỗi build một môi trường sạch.', [
      ['docker-agent', 'agent { docker } and dockerfile agents', 'agent { docker } và agent từ Dockerfile', 'Build trong ảnh node:22 hoặc maven · Mount cache npm/Maven · Quyền docker.sock và rủi ro của nó'],
      ['k8s-agent', 'Kubernetes agents: pod templates', 'Agent trên Kubernetes: pod template', 'Plugin Kubernetes tạo pod cho mỗi build · Nhiều container trong một pod · Tài nguyên và namespace · Chỉ nhắc khái niệm cụm, chi tiết ở khoá kubernetes'],
      ['bao-mat-agent', 'Agent security: never build on the controller, isolating untrusted builds', 'Bảo mật agent: không build trên controller, cô lập build không tin cậy', 'Controller có quyền với mọi bí mật · Build từ fork/PR lạ · Agent dùng một lần · Chiều mạng ra'],
    ]],
    ['Chapter 4 — Credentials and secrets in Jenkins', 'Chương 4 — Credentials và bí mật trong Jenkins', 'Bí mật rò ra log nhiều hơn bị hack.', [
      ['neu-da-hoc', 'If you took GitHub Actions and Web Security: secrets recap', 'Nếu đã học GitHub Actions và Bảo mật web: nhắc lại về bí mật', 'Bí mật không vào Git · Che trong log không phải lá chắn · Link bài OIDC của github-actions · Khoá này đi sâu: kho credentials của Jenkins'],
      ['credentials', 'Credential types, scopes and withCredentials', 'Loại credential, phạm vi và withCredentials', 'Username/password, secret text, secret file, SSH key · Phạm vi global/folder · withCredentials và biến môi trường · Folder để tách đội'],
      ['ro-ri', 'How secrets leak in Jenkins: echo, Groovy string interpolation, build logs, the script console', 'Bí mật rò thế nào trong Jenkins: echo, nội suy chuỗi Groovy, log build, script console', 'Dấu nháy kép vs nháy đơn trong sh · set -x · Ai mở được Script Console là đọc được mọi bí mật · Cách thu hồi khi đã lộ'],
      ['ben-ngoai', 'External secret stores: Vault and cloud secret managers', 'Kho bí mật bên ngoài: Vault và trình quản lý bí mật của cloud', 'Lấy bí mật lúc chạy thay vì lưu trong Jenkins · OIDC từ Jenkins/GitLab tới cloud · Khi nào đáng làm'],
    ]],
    ['Chapter 5 — Jenkins at team scale', 'Chương 5 — Jenkins ở quy mô đội', 'Mười repo, một cách build.', [
      ['shared-library', 'Shared libraries: vars, src and versioning', 'Shared library: vars, src và phiên bản', 'Cấu trúc repo thư viện · @Library ghim phiên bản · Bước tuỳ chỉnh dùng chung · Test thư viện'],
      ['jcasc', 'Configuration as Code (JCasC): Jenkins from a YAML file', 'Configuration as Code (JCasC): Jenkins dựng từ một tệp YAML', 'Không bấm giao diện cấu hình · Bí mật trong JCasC · Dựng lại controller từ số 0 · Job DSL / seed job'],
      ['plugin', 'Plugins: power, dependency hell and security advisories', 'Plugin: sức mạnh, địa ngục phụ thuộc và cảnh báo bảo mật', 'Ít plugin hơn là an toàn hơn · Đọc trang security advisories · CVE-2024-23897 (24/01/2024): đọc tệp tuỳ ý qua CLI · Nâng cấp plugin có kế hoạch'],
      ['thong-bao-giao-dien', 'Notifications, the UI and its successors: email/chat notifications, build history, Blue Ocean status, replay and restart from stage', 'Thông báo và giao diện: báo email/chat, lịch sử build, tình trạng Blue Ocean, replay và chạy lại từ một stage', 'Gửi thông báo chỉ khi trạng thái đổi · Đọc lịch sử và xu hướng test · Blue Ocean không còn phát triển tính năng mới — dùng gì thay · Replay để thử sửa Jenkinsfile'],
      ['quyen', 'Authentication and authorization: matrix security, folders, SSO', 'Xác thực và phân quyền: matrix security, folder, SSO', 'Tắt đăng ký tự do · Quyền theo folder/đội · Đăng nhập qua SSO/LDAP · Audit trail'],
    ]],
    ['Chapter 6 — GitLab CI fundamentals', 'Chương 6 — GitLab CI căn bản', 'Một tệp YAML, một runner, một pipeline.', [
      ['neu-da-hoc-gha', 'If you took GitHub Actions: GitLab CI in ten minutes', 'Nếu đã học GitHub Actions: GitLab CI trong mười phút', 'workflow ↔ .gitlab-ci.yml, job ↔ job, runner ↔ runner · stages thay cho needs ngầm · Không có marketplace — có include/template/component · Link /courses/github-actions'],
      ['gitlab-ci-yml', '.gitlab-ci.yml: jobs, stages, script, image', '.gitlab-ci.yml: job, stage, script, image', 'Job đầu tiên chạy npm ci và test · default và image · before_script/after_script · CI Lint và pipeline editor'],
      ['runner', 'Runners: shared, group, project; executors shell, docker, kubernetes', 'Runner: shared, group, project; executor shell, docker, kubernetes', 'Runner kéo việc về · Tag chọn runner · Executor docker mỗi job một container · Runner tự host vs runner của GitLab.com'],
      ['rules', 'rules, workflow:rules and merge request pipelines', 'rules, workflow:rules và merge request pipeline', 'Chạy job theo nhánh, tag, thay đổi tệp · Pipeline cho merge request · Tránh pipeline đôi · only/except cũ'],
    ]],
    ['Chapter 7 — GitLab CI in depth', 'Chương 7 — GitLab CI đi sâu', 'DAG, cache, tái sử dụng và biến.', [
      ['needs-dag', 'needs and DAG pipelines, parallel and matrix', 'needs và pipeline dạng DAG, parallel và matrix', 'Bỏ chờ cả stage · parallel:matrix · Pipeline cha–con và đa dự án · Đọc đồ thị pipeline'],
      ['cache-artifacts', 'cache vs artifacts, and why builds are slow', 'cache vs artifacts, và vì sao build chậm', 'Cache theo khoá lockfile · Artifact chuyển giữa job, có hạn · Báo cáo test (artifacts:reports) · Đo thời gian từng job'],
      ['tai-su-dung', 'include, extends, anchors, templates and CI/CD components', 'include, extends, anchor, template và CI/CD component', 'Một tệp CI dùng chung cho nhiều project · extends vs anchor YAML · Ghim phiên bản template · Tránh "ma thuật" khó đọc'],
      ['bien', 'CI/CD variables: protected, masked, file type, and where they leak', 'Biến CI/CD: protected, masked, kiểu file, và chỗ chúng rò', 'Biến project/group/instance · Protected chỉ cho nhánh bảo vệ · Masked có giới hạn · Biến kiểu file cho kubeconfig'],
      ['services-lich', 'Service containers, scheduled pipelines, pipeline triggers and the API, retry/timeout/interruptible', 'Service container, pipeline theo lịch, trigger pipeline qua API, retry/timeout/interruptible', 'services: postgres cho test tích hợp · Pipeline schedule thay cron · Trigger token và API · Huỷ pipeline cũ khi có commit mới'],
    ]],
    ['Chapter 8 — Delivering with GitLab', 'Chương 8 — Phát hành với GitLab', 'Từ ảnh Docker tới môi trường có duyệt.', [
      ['registry', 'Building images and pushing to the GitLab container registry', 'Build ảnh và đẩy lên container registry của GitLab', 'Docker-in-Docker vs Kaniko/Buildah · CI_REGISTRY và token của job · Tag theo commit SHA · Dọn ảnh cũ'],
      ['environments', 'Environments, deployments and manual approval', 'Environment, deployment và duyệt tay', 'environment:name/url · when: manual và protected environment · Rollback bằng deploy lại bản trước · Review app cho mỗi merge request'],
      ['deploy-vps', 'Deploying to a VPS over SSH from GitLab CI', 'Deploy lên VPS qua SSH từ GitLab CI', 'Khoá SSH dạng biến file · Một deploy mỗi lần (resource_group) · Smoke test sau deploy · Link khoá deploy-vps'],
      ['bao-mat-gitlab', 'Pipeline security on GitLab: protected branches, runner isolation, the 31/01/2017 outage lessons', 'Bảo mật pipeline trên GitLab: nhánh bảo vệ, cô lập runner, bài học sự cố 31/01/2017', 'Ai được chạy job trên runner có bí mật · Runner riêng cho production · Sự cố xoá nhầm CSDL GitLab.com và sao lưu không chạy được · Diễn tập phục hồi'],
      ['gitlab-khac', 'The rest of the platform: security scanning templates, Auto DevOps, the agent for Kubernetes, package registry, Pages', 'Phần còn lại của nền tảng: template quét bảo mật, Auto DevOps, agent cho Kubernetes, package registry, Pages', 'Bật SAST/Dependency Scanning bằng include (chi tiết ở khoá devsecops) · Auto DevOps làm gì và khi nào không nên · Agent kết nối cụm · Xuất bản tài liệu bằng Pages'],
    ]],
    ['Chapter 9 — Porting one pipeline across three platforms', 'Chương 9 — Port một pipeline qua ba nền', 'Cùng một pipeline LabFlow trên GitHub Actions, Jenkins và GitLab CI.', [
      ['ban-goc', 'The reference pipeline on GitHub Actions: test, build, scan, deploy with approval', 'Pipeline gốc trên GitHub Actions: test, build, quét, deploy có duyệt', 'Đọc lại pipeline của khoá github-actions · Liệt kê từng khái niệm cần port · Tiêu chí "port xong"'],
      ['sang-jenkins', 'Porting to a Jenkinsfile, step by step', 'Port sang Jenkinsfile, từng bước', 'Trigger, matrix, bí mật, environment, duyệt tay bằng input · Thứ GitHub có mà Jenkins phải tự làm · So kết quả hai bên'],
      ['sang-gitlab', 'Porting to .gitlab-ci.yml, step by step', 'Port sang .gitlab-ci.yml, từng bước', 'Theo hướng dẫn migrate chính thức của GitLab · needs thay cho job phụ thuộc · Protected environment thay cho environment reviewers'],
      ['bang-doi-chieu', 'The side-by-side table and how to choose a platform', 'Bảng đối chiếu và cách chọn nền tảng', 'Chi phí, tự host, bảo mật, hệ sinh thái · Khi khách hàng bắt buộc Jenkins · Câu trả lời phỏng vấn "bạn chọn công cụ CI nào"'],
      ['nen-ci-khac', 'Other CI/CD platforms you may meet: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows and Octopus Deploy', 'Các nền CI/CD khác có thể gặp: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows và Octopus Deploy', 'Bảng đối chiếu khái niệm với ba nền đã học · SaaS vs tự host vs chạy trên Kubernetes · CI khác CD: công cụ chỉ lo phát hành · Đọc nhanh một pipeline lạ'],
    ]],
    ['Chapter 10 — Operating CI platforms', 'Chương 10 — Vận hành nền CI', 'Giữ cho Jenkins và runner sống, nhanh, an toàn.', [
      ['sao-luu-nang-cap', 'Backing up and upgrading Jenkins without losing a weekend', 'Sao lưu và nâng cấp Jenkins mà không mất cuối tuần', 'Sao lưu JENKINS_HOME đúng phần · Kênh LTS · Thử nâng cấp trên bản sao · Kế hoạch quay lui'],
      ['co-gian', 'Scaling runners and agents: autoscaling, ephemeral, cost', 'Mở rộng runner và agent: tự co giãn, dùng một lần, chi phí', 'Hàng đợi build dài · Agent/runner tạo theo nhu cầu · Đĩa đầy vì cache và ảnh · Chi phí phút build'],
      ['giam-sat', 'Monitoring pipelines: duration, failure rate, flaky tests, DORA metrics', 'Giám sát pipeline: thời lượng, tỉ lệ hỏng, test chập chờn, chỉ số DORA', 'Pipeline đỏ vì hạ tầng hay vì code · Prometheus metrics của Jenkins/GitLab ở mức khái niệm · Bốn chỉ số DORA'],
      ['su-co', 'Runbook: the five CI incidents you will meet first', 'Runbook: năm sự cố CI bạn sẽ gặp đầu tiên', 'Agent offline · Đĩa đầy · Bí mật hết hạn · Plugin/phiên bản runner lệch · Build chập chờn'],
      ['kho-artifact', 'Artifact repositories: Nexus, Artifactory and the GitLab package registry', 'Kho artifact: Nexus, Artifactory và package registry của GitLab', 'Kho riêng cho npm, Maven, PyPI, ảnh Docker · Proxy kho công khai và cache · Chính sách giữ và dọn bản cũ · Quyền đẩy chỉ dành cho pipeline'],
    ]],
    ['Chapter 11 — Interviews', 'Chương 11 — Phỏng vấn', 'Chuẩn bị cho vị trí Intern/Junior DevOps.', [
      ['cau-hoi-jenkins', 'Jenkins interview questions', 'Câu hỏi phỏng vấn Jenkins', 'Declarative vs scripted · Controller vs agent · Credentials và shared library · Kể một lần pipeline đỏ và bạn sửa thế nào'],
      ['cau-hoi-gitlab', 'GitLab CI interview questions', 'Câu hỏi phỏng vấn GitLab CI', 'stages vs needs · cache vs artifacts · Runner và executor · Bảo vệ biến và environment'],
      ['cau-chuyen', 'Telling your pipeline story: a portfolio repo and a two-minute walkthrough', 'Kể câu chuyện pipeline của bạn: repo hồ sơ và phần trình bày hai phút', 'Repo công khai có cả ba pipeline · Sơ đồ một trang · Con số đo được: thời gian build trước/sau'],
    ]],
    ['Chapter 12 — Capstone: LabFlow delivery on Jenkins and GitLab CI', 'Chương 12 — Dự án cuối khoá: phát hành LabFlow trên Jenkins và GitLab CI', 'Một ứng dụng, hai nền CI, cùng tiêu chuẩn.', [
      ['jenkins', 'Jenkins: JCasC controller, Docker agents, shared library, full Jenkinsfile', 'Jenkins: controller dựng bằng JCasC, agent Docker, shared library, Jenkinsfile đầy đủ', 'Dựng lại controller từ tệp YAML · Pipeline test → build → quét → deploy có duyệt · Bí mật không lọt log'],
      ['gitlab', 'GitLab CI: DAG pipeline, registry, protected environments, review apps', 'GitLab CI: pipeline DAG, registry, environment có bảo vệ, review app', 'include template dùng chung · Deploy staging tự động, production duyệt tay · Smoke test và quay lui'],
      ['nghiem-thu', 'Acceptance: break it on purpose, measure, document', 'Nghiệm thu: cố tình làm hỏng, đo, viết tài liệu', 'Diễn tập bí mật lộ, agent chết, deploy hỏng · Bảng thời gian build · README và sơ đồ cho người nhận bàn giao'],
    ]],
  ])),
};
