/**
 * Curated YouTube track for the "GitHub Actions" course.
 * ─────────────────────────────────────────────────────────────────────────────
 * One entry per non-quiz lesson slug → the third-party lecture shown on the YT
 * pill of the learn page, until the Vietnamese/English recordings are made.
 *
 * ⚠️ CREDIT ĐỂ TRỐNG LÀ CỐ Ý — CHƯA XÁC MINH ĐƯỢC TỪ MÁY DỰNG.
 * Mọi id lấy từ kết quả tìm kiếm SỐNG (25/08/2026), kèm tiêu đề mong đợi ghi ở
 * chú thích cuối dòng. Máy dựng khoá bị chặn ra youtube.com nên KHÔNG gọi được
 * oEmbed ⇒ không đọc được tên kênh, không biết video có cho nhúng hay không.
 * verify coi credit rỗng là HỢP LỆ; --fix-credits điền đúng "Kênh — Tiêu đề".
 *
 * CHẠY HAI LỆNH NÀY THEO ĐÚNG THỨ TỰ:
 *   node scripts/verify-youtube-videos.mjs --file ./content/course-videos/github-actions.mjs --fix-credits
 *   node scripts/course-video-seed.mjs --file ./content/course-videos/github-actions.mjs --apply
 *
 * Lệnh đầu in ra link nào đã chết (✗) — thay link đó rồi chạy lại. Lệnh sau sẽ
 * TỪ CHỐI --apply khi còn credit rỗng. Credit thật lệch hẳn tiêu đề mong đợi ở
 * chú thích cùng dòng ⇒ id trỏ nhầm video, báo lại để đổi.
 *
 * QUIZ lessons are deliberately absent — they have no video frame.
 */
export default {
  courseSlug: 'github-actions',
  defaultVideoTrack: 'YT',
  lessons: {
    /* ── Mục 0 — CI thật ra giải quyết vấn đề gì ── */
    'ga-0-5-bat-dau-tai-day': { yt: 'AknbizcLq4w', credit: "TechWorld with Nana — CI/CD Explained: The DevOps Skill That Makes You 10x More Valuable", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-01-bat-dau-tai-day-016c1ac8.mp4' }, defaultVideoTrack: 'VI'},
    'ga-0-6-bat-dau-khi-khong-co-ci': { yt: '263CooDJZCY', credit: "Daniel Boctor — Dev Loses $440 Million in 28 minutes, Chaos Ensues", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-02-bat-dau-khi-khong-co-ci-5f9ea02a.mp4' }, defaultVideoTrack: 'VI'},
    'ga-0-0-slides': { yt: '42UP1fxi2SY', credit: "ByteByteGo — CI/CD In 5 Minutes | Is It Worth The Hassle: Crash Course System Design #2", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-03-slide-muc-0-0189e043.mp4' }, defaultVideoTrack: 'VI'},
    'ga-0-1-may-toi-chay-duoc': { yt: 'NcU0oEk6z8Y', credit: "Modern Software Engineering — The 10 COMMANDMENTS Of Continuous Integration (CI)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-04-may-toi-chay-duoc-0007551b.mp4' }, defaultVideoTrack: 'VI'},
    'ga-0-2-bon-tang': { yt: 'R8_veQiYBjI', credit: "TechWorld with Nana — GitHub Actions Tutorial - Basic Concepts and CI/CD Pipeline with Docker", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-05-bon-tang-09dbfb8c.mp4' }, defaultVideoTrack: 'VI'},
    'ga-0-3-doc-mot-workflow': { yt: 'ljINpvCvHnQ', credit: "Mickey Gousset — Introduction to GitHub Actions - Part 1 - Your First GitHub Actions Workflow", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-06-doc-mot-workflow-c73eb1ca.mp4' }, defaultVideoTrack: 'VI'},
    'ga-0-4-ban-do': { yt: 'Xwpi0ITkL3U', credit: "DevOps Directive — Complete GitHub Actions Course - From BEGINNER to PRO", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/00-ci-giai-quyet-gi/00-07-ban-do-199d2bd4.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 1 — Tệp workflow, và những cái bẫy tới từ YAML ── */
    'ga-1-0-slides': { yt: 'PG19_K1300A', credit: "DevTips Daily — Triggers & Events in GitHub Actions (push, pull_request, cron & more)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/01-tep-workflow/01-01-slide-chuong-1-169ba826.mp4' }, defaultVideoTrack: 'VI'},
    'ga-1-1-la-yaml': { yt: '1uFVr15xDGg', credit: "TechWorld with Nana — Yaml Tutorial | Learn YAML in 18 mins", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/01-tep-workflow/01-02-la-yaml-b7c0615f.mp4' }, defaultVideoTrack: 'VI'},
    'ga-1-2-kich-hoat': { yt: '3tC42nIui6A', credit: "Testing Mini Bytes — Part 3 - Workflow Triggers | Different Types of Triggers in Github Actions | Scheduling Workflow |", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/01-tep-workflow/01-03-kich-hoat-52405bb2.mp4' }, defaultVideoTrack: 'VI'},
    'ga-1-3-lich-cron': { yt: 'kh7piyS2XeE', credit: "Talking tech with Techielass — Schedule GitHub Actions Using Cron Expressions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/01-tep-workflow/01-04-lich-cron-560ebb11.mp4' }, defaultVideoTrack: 'VI'},
    'ga-1-4-merge-commit': { yt: 'z68feG_L4yE', credit: "OpenSSF — Securing Your GitHub Actions - Jaroslav Lobacevski, GitHub", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/01-tep-workflow/01-05-merge-commit-6239d3a8.mp4' }, defaultVideoTrack: 'VI'},
    'ga-1-5-bo-loc': { yt: 'KF5GtYZUtys', credit: "Coding with Mat — Controlling When Pipeline Workflows Run with Triggers - Github Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/01-tep-workflow/01-06-bo-loc-b082b1ac.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 2 — Job, runner, và những cỗ máy ngồi chờ ── */
    'ga-2-0-slides': { yt: '4A1g8tyKPi4', credit: "Mickey Gousset — Introduction to GitHub Actions - Part 2 - Chaining Jobs Together In A Workflow", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/02-job-runner/02-01-slide-chuong-2-60a4d550.mp4' }, defaultVideoTrack: 'VI'},
    'ga-2-1-may-moi': { yt: 'zpDH_tfOOqc', credit: "Cloud With VarJosh — GitHub Actions Triggers & Runners Explained | Events, Contexts & Hosted Runners", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/02-job-runner/02-02-may-moi-38c8b274.mp4' }, defaultVideoTrack: 'VI'},
    'ga-2-2-needs': { yt: 'gkIXTCr1Iiw', credit: "Cloud With VarJosh — GitHub Actions Outputs Explained | Step, Job & Reusable Workflow Outputs", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/02-job-runner/02-03-needs-63b13724.mp4' }, defaultVideoTrack: 'VI'},
    'ga-2-3-ba-nen-tang': { yt: 'B5XzHnO_guo', credit: "Cloud With VarJosh — GitHub Actions Matrix Strategy Explained | Multi-OS, Multi-Version Testing at Scale", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/02-job-runner/02-04-ba-nen-tang-cdbed5a2.mp4' }, defaultVideoTrack: 'VI'},
    'ga-2-4-buoc-ma-thoat': { yt: 'LySdfUf9AAw', credit: "Testing Mini Bytes — Part 6 - Steps in Github Actions 🔥 | Step Failure | Timeout for a Step | Github Actions Tutorial |", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/02-job-runner/02-05-buoc-ma-thoat-f68fa440.mp4' }, defaultVideoTrack: 'VI'},
    'ga-2-5-ma-tran': { yt: 'Pj23Yy6J3oA', credit: "Sumanshu Nankana — GitHub # 0011 # GitHub Actions - Strategy Matrix (Run Job on Multiple Versions) and Fail Fast", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/02-job-runner/02-06-ma-tran-971dea3d.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 3 — Biểu thức, context, và lúc nào thứ gì tồn tại ── */
    'ga-3-0-slides': { yt: 'MdjyWei7ZKo', credit: "ExamPro — Expressions Follow Along: Advanced Expression Usage – GitHub Actions Course", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/03-bieu-thuc-context/03-01-slide-chuong-3-1db73e4c.mp4' }, defaultVideoTrack: 'VI'},
    'ga-3-1-ranh-gioi': { yt: 'y8eJTk4lPks', credit: "Execute Automation — Part 5 - Understanding Context and Env variables with ${{ Expression }}", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/03-bieu-thuc-context/03-02-ranh-gioi-14f7e2f2.mp4' }, defaultVideoTrack: 'VI'},
    'ga-3-2-context': { yt: 'zI7WVWe9bHM', credit: "Testing Mini Bytes — Part 4 | Contexts | Different Contexts in Github Actions | How to use Contexts in GIthub Actions |", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/03-bieu-thuc-context/03-03-context-21794aa1.mp4' }, defaultVideoTrack: 'VI'},
    'ga-3-3-ep-kieu': { yt: 'Br6vyKKCwr4', credit: "Infrasity — Github Action If-else Statement", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/03-bieu-thuc-context/03-04-ep-kieu-407ae3ac.mp4' }, defaultVideoTrack: 'VI'},
    'ga-3-4-ham': { yt: 'r4Z_khNOEs4', credit: "DevOps Topics — Github Actions Tutorial | Status check functions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/03-bieu-thuc-context/03-05-ham-375d881e.mp4' }, defaultVideoTrack: 'VI'},
    'ga-3-5-dieu-kien': { yt: 'swS_7tMqHE0', credit: "Daminda Dinesh Imaduwa Gamage — GitHub Actions conditionals : how \"if\" works", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/03-bieu-thuc-context/03-06-dieu-kien-5a27fe8c.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 4 — Action, và chuyện chạy mã của người khác ── */
    'ga-4-0-slides': { yt: 'W-1Zf8lrdxU', credit: "glich.stream — E5 - GitHub Actions: Write custom Javascript & Docker actions || Beginner Friendly", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/04-action/04-01-slide-chuong-4-1c4755fc.mp4' }, defaultVideoTrack: 'VI'},
    'ga-4-1-action-la-gi': { yt: 'JYOGmLzMbpM', credit: "Mickey Gousset — Introduction to GitHub Actions - Part 4 - The GitHub Marketplace", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/04-action/04-02-action-la-gi-4ac807e3.mp4' }, defaultVideoTrack: 'VI'},
    'ga-4-2-ghim': { yt: '8uQLyErG4EE', credit: "bdougie — Ensure your GitHub Actions are pinned to a SHA", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/04-action/04-03-ghim-50a87cdf.mp4' }, defaultVideoTrack: 'VI'},
    'ga-4-3-checkout': { yt: 'nAK3mFRxfFA', credit: "DevOps Hint — How to use actions/checkout in GitHub Actions | GitHub - jobs : what is : use actions/checkout", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/04-action/04-04-checkout-ed6c1630.mp4' }, defaultVideoTrack: 'VI'},
    'ga-4-4-setup': { yt: 'gRPIPiiTH-c', credit: "Swashbuckling with Code — CI #5 - Why use the setup-node action?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/04-action/04-05-setup-b294d514.mp4' }, defaultVideoTrack: 'VI'},
    'ga-4-5-tu-viet': { yt: 'zQdEsIBbVjE', credit: "Mickey Gousset — Create Your First Custom GitHub Action", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/04-action/04-06-tu-viet-9bf71de2.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 5 — Cache và artifact, đo thật ── */
    'ga-5-0-slides': { yt: 'yaN-NyTbx2w', credit: "Testing Mini Bytes — Part 8 | Reduce workflow time | Caching Maven | Caching Docker Image Layers | Github Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/05-cache-artifact/05-01-slide-chuong-5-111d6577.mp4' }, defaultVideoTrack: 'VI'},
    'ga-5-1-cache-mua-gi': { yt: 'BDQivAobxKA', credit: "CoderDave — Caching Dependencies to SPEED UP Workflows in GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/05-cache-artifact/05-02-cache-mua-gi-8726149b.mp4' }, defaultVideoTrack: 'VI'},
    'ga-5-2-khoa-cache': { yt: 'lkn3FPRh5ps', credit: "Cameron McKenzie — Cache GitHub Actions Workflow Dependencies", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/05-cache-artifact/05-03-khoa-cache-fc6b184d.mp4' }, defaultVideoTrack: 'VI'},
    'ga-5-3-cache-chet': { yt: '7PVUjRXUY0o', credit: "Mickey Gousset — Cache Management with GitHub actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/05-cache-artifact/05-04-cache-chet-c0ea051c.mp4' }, defaultVideoTrack: 'VI'},
    'ga-5-4-artifact': { yt: 'vlySg5UPIm4', credit: "Mickey Gousset — GitHub Actions - Upload Artifacts", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/05-cache-artifact/05-05-artifact-afcea72e.mp4' }, defaultVideoTrack: 'VI'},
    'ga-5-5-hoa-von': { yt: 'tw9e61Bct-E', credit: "Cloud With VarJosh — GitHub Actions Artifacts & Caching Explained | Share Files & Optimize Builds", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/05-cache-artifact/05-06-hoa-von-480c49f1.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 6 — Bí mật, quyền, và cái token ── */
    'ga-6-0-slides': { yt: 'MpTqyYyvHk0', credit: "semgrep — Common Vulnerabilities in GitHub Actions - And How to Protect Against Them", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/06-bi-mat-quyen-token/06-01-slide-chuong-6-081436bb.mp4' }, defaultVideoTrack: 'VI'},
    'ga-6-1-che-bi-mat': { yt: 'TLB5MY9BBa4', credit: "CoderDave — GitHub Actions Tutorial | From Zero to Hero in 90 minutes (Environments, Secrets, Runners, etc)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/06-bi-mat-quyen-token/06-02-che-bi-mat-f8e0b157.mp4' }, defaultVideoTrack: 'VI'},
    'ga-6-2-token': { yt: 'jEK07KPEjnY', credit: "CoderDave — GitHub Actions: GITHUB_TOKEN Explained | How it works, Change Permissions, Customizations", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/06-bi-mat-quyen-token/06-03-token-3613aa2e.mp4' }, defaultVideoTrack: 'VI'},
    'ga-6-3-oidc': { yt: 'Sdzd4N6L5Hg', credit: "Integrations Ninjas — Authenticate GitHub Actions with AWS Using OIDC — No Secrets Needed", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/06-bi-mat-quyen-token/06-04-oidc-86a4f40e.mp4' }, defaultVideoTrack: 'VI'},
    'ga-6-4-be-mat': { yt: '4dnniFk5i2Q', credit: "Mickey Gousset — GitHub Actions Policy Update: Blocking & SHA Pinning Explained!", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/06-bi-mat-quyen-token/06-05-be-mat-8e7795c6.mp4' }, defaultVideoTrack: 'VI'},
    'ga-6-5-soat': { yt: 'ntZwaRzhVSA', credit: "HashiCorp, an IBM Company — Building Scalable Enterprise Secrets Management with GitHub OIDC and HashiCorp Vault", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/06-bi-mat-quyen-token/06-06-soat-2de02df2.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 7 — Tốc độ, concurrency, và cái giá của nó ── */
    'ga-7-0-slides': { yt: 'PZ_A0QiLvz8', credit: "Mickey Gousset — GitHub Actions: Concurrency", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/07-toc-do-concurrency/07-01-slide-chuong-7-73539319.mp4' }, defaultVideoTrack: 'VI'},
    'ga-7-1-duong-toi-han': { yt: 'reRT-uZoJpk', credit: "DevTips Daily — Matrix Builds & Parallel Jobs in GitHub Actions | Speed Up Your CI/CD!", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/07-toc-do-concurrency/07-02-duong-toi-han-7135bd99.mp4' }, defaultVideoTrack: 'VI'},
    'ga-7-2-concurrency': { yt: 'yAb8OSYCHTc', credit: "DevStoriesEU — GitHub Actions · 7/14 · Controlling Flow with Concurrency", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/07-toc-do-concurrency/07-03-concurrency-f4355bcb.mp4' }, defaultVideoTrack: 'VI'},
    'ga-7-3-phuong-sai': { yt: 'FSQDtRMtSHo', credit: "Techi Nik — GitHub Actions Matrix Strategy: Run Jobs Faster & Smarter", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/07-toc-do-concurrency/07-04-phuong-sai-c287015a.mp4' }, defaultVideoTrack: 'VI'},
    'ga-7-4-xep-hang': { yt: 'WBJkaREvTss', credit: "Techi Nik — GitHub Actions Tutorial: Save Time with Dependency Caching", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/07-toc-do-concurrency/07-05-xep-hang-3b7a7a5a.mp4' }, defaultVideoTrack: 'VI'},
    'ga-7-5-gia-tri': { yt: 'AHIaVb22U2o', credit: "LearnwithDevOpsEngineer — GitHub Actions Is NOT Free | Pricing Explained + Self-Hosted Runners & Jenkins Comparison", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/07-toc-do-concurrency/07-06-gia-tri-c3931f53.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 8 — Khi CI đỏ ── */
    'ga-8-0-slides': { yt: 'HWGot0-P1Ps', credit: "dotslashrun — Debugging GitHub Actions - GitHub Hosted Runners with tmate", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/08-khi-ci-do/08-01-slide-chuong-8-fe09f958.mp4' }, defaultVideoTrack: 'VI'},
    'ga-8-1-ma-thoat': { yt: 'Y8KdR-AyyyA', credit: "Jonathan Soma — Fix \"Error: Process completed with exit code\" errors on GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/08-khi-ci-do/08-02-ma-thoat-e0f4cdbf.mp4' }, defaultVideoTrack: 'VI'},
    'ga-8-2-flake': { yt: 'Mhe-quHWe60', credit: "Semaphore — 3 Steps to Fix Flaky Tests", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/08-khi-ci-do/08-03-flake-e9415e43.mp4' }, defaultVideoTrack: 'VI'},
    'ga-8-3-tai-lap': { yt: 'OW121yjV1IM', credit: "Society of Research Software Engineering — Pascal Führlich: Debugging GitHub Actions Locally", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/08-khi-ci-do/08-04-tai-lap-ef2f04eb.mp4' }, defaultVideoTrack: 'VI'},
    'ga-8-4-thu-tu-doc': { yt: 'RIeLtfGdB3w', credit: "bdougie — 3 Tips for Debugging GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/08-khi-ci-do/08-05-thu-tu-doc-6a89c082.mp4' }, defaultVideoTrack: 'VI'},
    'ga-8-5-kiem-ban-va': { yt: 'Oqq-_QZWzhg', credit: "Cypress.io — GitHub Actions + Cypress: Debugging Test Failures in CI", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/08-khi-ci-do/08-06-kiem-ban-va-e3edc05d.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 9 — Deploy từ CI, và vì sao kho này ĐÃ THÔI ── */
    'ga-9-0-slides': { yt: 'w_37LDOy4sI', credit: "CoderDave — GitHub Actions: Approvals, Environments and Visualization DEEP DIVE", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/09-deploy-tu-ci/09-01-slide-chuong-9-fb338389.mp4' }, defaultVideoTrack: 'VI'},
    'ga-9-1-push-de-deploy': { yt: 'X3F3El_yvFg', credit: "Traversy Media — Automatic Deployment With Github Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/09-deploy-tu-ci/09-02-push-de-deploy-6ae8c3cf.mp4' }, defaultVideoTrack: 'VI'},
    'ga-9-2-o-dau': { yt: 'NIAEruc-eP8', credit: "Learn Code With Durgesh — 🚀 Complete CI/CD Pipeline Tutorial with GitHub Actions & Docker | DevOps Masterclass", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/09-deploy-tu-ci/09-03-o-dau-c8f2c9ce.mp4' }, defaultVideoTrack: 'VI'},
    'ga-9-3-rollback': { yt: 'sVl6De94evo', credit: "Hello World — Multi-stage deployments with GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/09-deploy-tu-ci/09-04-rollback-df64d9d9.mp4' }, defaultVideoTrack: 'VI'},
    'ga-9-4-moi-truong': { yt: 'EOlm3ft0VPo', credit: "Asp.Net Monsters — Deploying to Environments with GitHub Actions (#212)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/09-deploy-tu-ci/09-05-moi-truong-6bb2aff2.mp4' }, defaultVideoTrack: 'VI'},
    'ga-9-5-thong-bao': { yt: 'cNcorU57m94', credit: "DevTips Daily — Send Slack Notifications from GitHub Actions | Pass/Fail Alerts", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/09-deploy-tu-ci/09-06-thong-bao-932f23c8.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 10 — Chẩn đoán bằng ca thật ── */
    'ga-10-0-slides': { yt: '_u03uI-zCCk', credit: "Google Cloud Tech — What are smoke tests? | Serverless Reliability", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/10-chan-doan-ca-that/10-01-slide-chuong-10-da1dac6c.mp4' }, defaultVideoTrack: 'VI'},
    'ga-10-1-build-cu': { yt: 'lEcULR30-GM', credit: "freeCodeCamp.org — Master Full-Stack Docker & CI/CD – Build a Production-Ready Pipeline", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/10-chan-doan-ca-that/10-02-build-cu-af5fb7d9.mp4' }, defaultVideoTrack: 'VI'},
    'ga-10-2-seed-vo': { yt: 'PX881bVAPxM', credit: "Neon Postgres — Prisma essentials: from development to production (Prisma Migrate workflow)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/10-chan-doan-ca-that/10-03-seed-vo-48f35a72.mp4' }, defaultVideoTrack: 'VI'},
    'ga-10-3-checker-hong': { yt: 'm1oMj29P--Y', credit: "Modern Software Engineering — 3 Reasons Your CI/CD Pipeline Isn't Working As It Should...", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/10-chan-doan-ca-that/10-04-checker-hong-97ea554a.mp4' }, defaultVideoTrack: 'VI'},
    'ga-10-4-diet-cong': { yt: 'ZZxhzr3GGlY', credit: "Mickey Gousset — The actions/checkout action fails with two possible error messages", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/10-chan-doan-ca-that/10-05-diet-cong-6a3f2dcd.mp4' }, defaultVideoTrack: 'VI'},
    'ga-10-5-migration': { yt: '0Ik45qw8KhM', credit: "fromDev2Dev — Let's learn Prisma ORM: migrate in detail (seeding, down migration, production)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/10-chan-doan-ca-that/10-06-migration-80eb6c78.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 11 — Ôn tổng giữa khoá: Chương 1–10 ── */
    'ga-11-1-chot': { yt: 'BQrohJ3PT7I', credit: "GitHub — How to use GitHub Actions | GitHub for Beginners", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/11-on-tong-giua-khoa/11-01-chot-3aa78e14.mp4' }, defaultVideoTrack: 'VI'},
    'ga-11-0-slides': { yt: 'Tz7FsunBbfQ', credit: "freeCodeCamp.org — GitHub Actions Certification – Full Course to PASS the Exam", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/11-on-tong-giua-khoa/11-02-slide-chuong-11-7973d1d8.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 12 — Tái sử dụng ở quy mô đội: workflow dùng lại, composite action & action tự viết ── */
    'ga-12-0-slides': { yt: 'zc19mR3O4a4', credit: "CoderDave — Composite Actions VS Reusable Workflows in GitHub Actions [2023 Update]", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/12-tai-su-dung/12-01-slide-chuong-12-7a730b83.mp4' }, defaultVideoTrack: 'VI'},
    'ga-12-1-reusable-workflow': { yt: 'gDBZGCGSs6E', credit: "Mickey Gousset — Create Your First Reusable Workflow", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/12-tai-su-dung/12-02-reusable-workflow-15f542bd.mp4' }, defaultVideoTrack: 'VI'},
    'ga-12-2-composite-action': { yt: 'w8ZALhqoHgs', credit: "Yankee Maharjan — Ultimate Guide to GitHub Composite Actions (Complete Walkthrough!)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/12-tai-su-dung/12-03-composite-action-5146e1dd.mp4' }, defaultVideoTrack: 'VI'},
    'ga-12-3-action-js-docker': { yt: 'sjSmSzMJL5s', credit: "Cloud With VarJosh — GitHub JavaScript & Docker Actions Explained | Hands-on Demos", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/12-tai-su-dung/12-04-action-js-docker-ccd7afac.mp4' }, defaultVideoTrack: 'VI'},
    'ga-12-4-mau-cho-to-chuc': { yt: 'Imv7zzJmpwU', credit: "TechTrapture — Creating Starter Workflow in GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/12-tai-su-dung/12-05-mau-cho-to-chuc-27f420d3.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 13 — Runner của riêng bạn: self-hosted, container & mở rộng ── */
    'ga-13-0-slides': { yt: '2wJU225zKOw', credit: "TechTrapture — GitHub Actions Runners: Understanding GitHub Hosted and Self hosted runners", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/13-runner-rieng/13-01-slide-chuong-13-ebae53e3.mp4' }, defaultVideoTrack: 'VI'},
    'ga-13-1-runner-hoat-dong': { yt: 'SASoUr9X0QA', credit: "Mickey Gousset — GitHub Actions - Self-hosted runners - Installation & Calling", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/13-runner-rieng/13-02-runner-hoat-dong-262f9232.mp4' }, defaultVideoTrack: 'VI'},
    'ga-13-2-tu-dung-runner': { yt: 'VNWUHX1wzN0', credit: "Coding Adda — Setting Up Self-Hosted Runner using Docker | Github Actions Series - #6", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/13-runner-rieng/13-03-tu-dung-runner-17b115ec.mp4' }, defaultVideoTrack: 'VI'},
    'ga-13-3-bao-mat-self-hosted': { yt: '5P7KatZBr_I', credit: "DEFCONConference — DEF CON 32 - Grand Theft Actions Abusing Self Hosted GitHub Runners - Adnan Khan, John Stawinski", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/13-runner-rieng/13-04-bao-mat-self-hosted-6e65aec2.mp4' }, defaultVideoTrack: 'VI'},
    'ga-13-4-mo-rong': { yt: 'nrnMNre9v3A', credit: "Mathis Van Eetvelde — Self-host your Github Actions runners on Kubernetes NOW!", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/13-runner-rieng/13-05-mo-rong-fd6f6cab.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 14 — Cổng chất lượng, bảo mật chuỗi cung ứng & phát hành ── */
    'ga-14-0-slides': { yt: '19l6sLyR3zo', credit: "NDC Conferences — Beyond the Commit: Weaponizing and Hardening GitHub Actions - Niek Palm - NDC Security 2026", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/14-chat-luong-phat-hanh/14-01-slide-chuong-14-b5809c0b.mp4' }, defaultVideoTrack: 'VI'},
    'ga-14-1-cong-chat-luong': { yt: 'ZTbM-h9RZOo', credit: "Mickey Gousset — Introduction to GitHub Actions - Part 6 - Repository Rulesets", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/14-chat-luong-phat-hanh/14-02-cong-chat-luong-a67095a8.mp4' }, defaultVideoTrack: 'VI'},
    'ga-14-2-bao-mat-chuoi-cung-ung': { yt: 'pTKS99Nfaxw', credit: "fwd:cloudsec — Vulnerabilities and Misconfigurations in GitHub Actions - Rojan Rijal", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/14-chat-luong-phat-hanh/14-03-bao-mat-chuoi-cung-ung-3b846940.mp4' }, defaultVideoTrack: 'VI'},
    'ga-14-3-phat-hanh': { yt: 'mah8PV6ugNY', credit: "Dave's Dev Channel — Automate your GitHub Actions Releases (with Semantic Release)!", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/14-chat-luong-phat-hanh/14-04-phat-hanh-748aaf52.mp4' }, defaultVideoTrack: 'VI'},
    'ga-14-4-monorepo': { yt: 'A1Z3vAJpmsw', credit: "Knowledge Amplifier — Executing GitHub Actions jobs or steps only when specific files change", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/14-chat-luong-phat-hanh/14-05-monorepo-ff7cf403.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 15 — Dự án cuối khoá: một pipeline CI/CD hoàn chỉnh từ số 0 ── */
    'ga-15-0-slides': { yt: 'YLtlz88zrLg', credit: "Tom Shaw — CI/CD Tutorial using GitHub Actions - Automated Testing & Automated Deployments", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/15-du-an-cuoi-khoa/15-01-slide-chuong-15-8d3b9941.mp4' }, defaultVideoTrack: 'VI'},
    'ga-15-1-ci-cho-pr': { yt: '3mzQRJY1GVE', credit: "TECH SCHOOL — [Backend #10] Setup Github Actions for Golang + Postgres to run automated tests", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/15-du-an-cuoi-khoa/15-02-ci-cho-pr-009b6ae8.mp4' }, defaultVideoTrack: 'VI'},
    'ga-15-2-build-anh': { yt: '-NH8Urs4ST0', credit: "Nick Janetakis — Build Git Tagged Multi-Arch Docker Images with GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/15-du-an-cuoi-khoa/15-03-build-anh-45c356b7.mp4' }, defaultVideoTrack: 'VI'},
    'ga-15-3-deploy-an-toan': { yt: '-9LhRHXWjrc', credit: "Petabridge — Continuous Deployment of Docker Compose Applications Using GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/15-du-an-cuoi-khoa/15-04-deploy-an-toan-8d8e5287.mp4' }, defaultVideoTrack: 'VI'},
    'ga-15-4-van-hanh-pipeline': { yt: 'zNXJVeGcUmw', credit: "Initialized Capital — Trunk: Why CI Breaks at Scale — Merge Queues, Flaky Tests, and AI Coding", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/github-actions/15-du-an-cuoi-khoa/15-05-van-hanh-pipeline-6b910d85.mp4' }, defaultVideoTrack: 'VI'},
  },
};
