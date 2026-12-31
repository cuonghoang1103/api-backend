/**
 * Bài mở đầu khoá AWS DevOps chuyên sâu (DevOps Professional & CloudOps) — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ ĐÚNG đề cương khung (video mở đầu đã soạn từ đề cương này): bộ công cụ phát hành/vận hành AWS ra đời thế nào, mốc có nguồn ·
 * DevOps Engineer Professional vs CloudOps Engineer (tên cũ SysOps) vs các bậc Associate · đối chiếu GitHub Actions + Terraform ·
 * vị trí DevOps/SRE ở dự án AWS và câu hỏi phỏng vấn | deploy tay không ai biết bản nào đang chạy · SSH vá từng máy · cấu hình sai
 * chỉ lộ khi kiểm toán · lộ trình phát hành → IaC → vận hành → tuân thủ → nhiều tài khoản → bền bỉ · dự án LabFlow trên AWS.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'adp-0-8-bat-dau-tai-day': {
    description: 'DevOps trên AWS bằng hình ảnh ban quản lý toà nhà, bộ công cụ phát hành và vận hành của AWS ra đời thế nào (Apollo, CloudFormation, CodeDeploy, CodeBuild, Organizations, Control Tower), kỳ thi DevOps Professional khác CloudOps (tên cũ SysOps) và các bậc Associate ra sao, đối chiếu GitHub Actions + Terraform, và ai làm việc này.',
    en: {
      lead: 'Welcome. You already know AWS services from the Cloud Fundamentals course: you can launch EC2, set up a VPC, put files in S3. This course is about the next job — <em>operating</em> a whole system on AWS every day: shipping releases safely, patching hundreds of machines, catching misconfigurations, and splitting accounts across teams. This lesson maps the toolset, the exams, and the people who do this work.',
      picture: { body: '<p>Building an apartment block is one job; <strong>running it for ten years</strong> is another. The building manager does not lay bricks. They schedule repairs without cutting everyone’s water, keep a log of every key handed out, check fire-safety rules before the inspector does, and have a plan for when the power fails at 2 a.m.</p><p>AWS DevOps is the building-manager job for a cloud system. The services (EC2, S3, RDS…) are the bricks you learned before. This course is about the tools that run them: pipelines that release new versions without downtime, Systems Manager to manage machines without opening SSH, CloudTrail and AWS Config as the key log and the inspector, Organizations to give each team its own floor, and disaster-recovery plans you have actually rehearsed.</p>' },
      oneLine: 'AWS DevOps is the practice of releasing, operating, auditing and recovering systems on AWS with automation — CodePipeline/CodeDeploy, CloudFormation, Systems Manager, CloudWatch, Config, Organizations — instead of clicking in the console.',
      what: '<p><strong>Where the toolset came from.</strong> Amazon ran into these problems at its own scale first. Werner Vogels, Amazon’s CTO, has described <strong>Apollo</strong>, the internal deployment engine Amazon built to roll out code across its fleet; <strong>AWS CodeDeploy</strong>, announced at re:Invent in <strong>November 2014</strong>, was presented as the external version of those ideas. Around it, AWS released its operations toolset step by step: <strong>CloudFormation</strong> (2011) to describe infrastructure as templates; <strong>CloudTrail</strong> (2013) to record API calls; <strong>AWS Config</strong> (2014) to track configuration changes; <strong>CodePipeline</strong> (announced 2014) and <strong>CodeBuild</strong> (2016) for CI/CD; <strong>AWS Organizations</strong> (2017) and <strong>Control Tower</strong> (2019) for many accounts; the <strong>CDK</strong> (2019) to write CloudFormation in programming languages. Service status can change: AWS closed <strong>CodeCommit</strong> to new customers in July 2024, then reopened it in November 2025. Most teams already keep their code on GitHub or GitLab, so Chapter 1 connects pipelines to them through source connections.</p><p><strong>The exams.</strong> AWS certifications come in levels. <strong>Associate</strong> exams test one role: Solutions Architect (design), Developer (build), and <strong>CloudOps Engineer – Associate</strong>, the new name of the former <em>SysOps Administrator</em> (operate). <strong>DevOps Engineer – Professional</strong> (DOP-C02) sits above them and assumes real operating experience: long scenario questions where several answers would work and you must pick the one that is most automated, most secure or least operational effort. This course covers the scope of both CloudOps and DevOps Professional — always check the current exam guide on aws.amazon.com, because AWS updates them.</p>',
      neighbors: [
        { k: 'GitHub Actions', v: 'A general CI/CD runner, cloud-agnostic, great for build and test. CodePipeline/CodeDeploy are AWS-native: IAM roles instead of stored keys, built-in blue/green and canary for EC2, ECS and Lambda, automatic rollback on CloudWatch alarms. Many teams build in GitHub Actions and deploy with CodeDeploy.' },
        { k: 'Terraform', v: 'Multi-cloud infrastructure as code with its own state file. CloudFormation is AWS-managed (state kept by AWS), with change sets, drift detection and StackSets across accounts. The exam assumes CloudFormation; real projects often use Terraform — Chapter 3 compares them.' },
        { k: 'Cloud Fundamentals (AWS)', v: 'Teaches each service. This course assumes them ("↪ learned in cloud-aws") and teaches running them together, automatically, at scale.' },
        { k: 'Kubernetes / CKA', v: 'Cluster operations in general. Chapter 10 focuses on what is specific to AWS: EKS upgrades, add-ons, IRSA/Pod Identity, ECS circuit breakers.' },
      ],
      realWorld: [
        { name: 'Amazon — Apollo', v: 'Werner Vogels’ account of Amazon’s internal deployment engine and the lessons that later shaped CodeDeploy.', src: 'https://www.allthingsdistributed.com/2014/11/apollo-amazon-deployment-engine.html' },
        { name: 'AWS CodeDeploy', v: 'Automated deployments to EC2, on-premises servers, ECS and Lambda, with in-place or blue/green strategies.', src: 'https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html' },
        { name: 'Session Manager', v: 'Part of Systems Manager: shell access to instances with no open SSH port and every session logged — Chapter 4.', src: 'https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html' },
        { name: 'AWS Control Tower', v: 'Sets up and governs a multi-account environment (landing zone) with guardrails — Chapter 8.', src: 'https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html' },
        { name: 'DevOps Engineer – Professional', v: 'The official exam page and exam guide that define the scope this course follows.', src: 'https://aws.amazon.com/certification/certified-devops-engineer-professional/' },
      ],
      outcomes: [
        'Write buildspecs and CodePipeline pipelines with manual approval and variables; deploy with CodeDeploy to EC2, ECS and Lambda using blue/green or canary, with automatic rollback.',
        'Run CloudFormation in depth: change sets, drift detection, stack policies, nested stacks and StackSets.',
        'Manage fleets with Systems Manager without SSH: patch on schedule and run Automation runbooks; self-heal incidents with EventBridge.',
        'Build operations-level monitoring (metric filters, composite alarms, anomaly detection, canaries) and turn on CloudTrail, Config and GuardDuty across an organization.',
        'Organize accounts with Organizations, SCPs, Control Tower and IAM Identity Center; choose and rehearse a DR strategy; operate EKS — and answer Professional-style scenario questions.',
      ],
      terms: [
        { k: 'Blue/green · canary', v: 'Run the new version beside the old and switch traffic / send a small share of traffic to the new version first.' },
        { k: 'Drift', v: 'When real resources no longer match the template that created them (someone clicked in the console).' },
        { k: 'Runbook', v: 'A documented — here, automated — procedure for a routine or incident task.' },
        { k: 'SCP', v: 'Service Control Policy: an Organizations rule that limits what accounts can do, even for their admins.' },
        { k: 'RTO / RPO', v: 'How long you may be down / how much recent data you may lose in a disaster.' },
      ],
      summary: [
        'The services are the bricks; this course is about operating them: release, IaC, fleet management, monitoring, compliance, many accounts, DR.',
        'AWS built these tools from its own experience (Apollo → CodeDeploy 2014), plus CloudFormation 2011, CloudTrail 2013, Config 2014, Organizations 2017, Control Tower 2019.',
        'CloudOps (formerly SysOps) Associate tests operating; DevOps Professional tests automating it all under realistic scenarios.',
        'Interview staples: blue/green vs canary vs rolling, automatic rollback, patching without SSH, detecting drift, multi-account design, RTO/RPO.',
      ],
      next: '"Start here" part 2 — what clicking in the console at 2 a.m. costs, and how to study this course.',
    },
    vi: {
      lead: 'Chào bạn. Bạn đã biết các dịch vụ AWS từ khoá Cloud Fundamentals: tạo được EC2, dựng VPC, cất file lên S3. Khoá này nói về công việc tiếp theo — <em>vận hành</em> cả một hệ thống trên AWS mỗi ngày: phát hành bản mới an toàn, vá hàng trăm máy, bắt cấu hình sai, và chia tài khoản cho nhiều đội. Bài này vẽ bản đồ bộ công cụ, các kỳ thi, và những người làm công việc này.',
      picture: { body: '<p>Xây một toà chung cư là một việc; <strong>vận hành nó mười năm</strong> là việc khác. Ban quản lý toà nhà không xây gạch. Họ lên lịch sửa chữa mà không cắt nước của cả toà, giữ sổ ghi từng chìa khoá đã giao, tự kiểm quy định phòng cháy trước khi đoàn kiểm tra tới, và có sẵn phương án khi mất điện lúc 2 giờ sáng.</p><p>DevOps trên AWS chính là công việc ban quản lý toà nhà cho một hệ thống cloud. Các dịch vụ (EC2, S3, RDS…) là những viên gạch bạn đã học. Khoá này nói về công cụ để vận hành chúng: pipeline phát hành bản mới không gián đoạn, Systems Manager để quản lý máy mà không mở SSH, CloudTrail và AWS Config làm sổ chìa khoá và đoàn kiểm tra, Organizations để mỗi đội có một tầng riêng, và phương án khôi phục thảm hoạ đã thật sự diễn tập.</p>' },
      oneLine: 'DevOps trên AWS là cách phát hành, vận hành, kiểm toán và khôi phục hệ thống trên AWS bằng tự động hoá — CodePipeline/CodeDeploy, CloudFormation, Systems Manager, CloudWatch, Config, Organizations — thay vì bấm tay trên console.',
      what: '<p><strong>Bộ công cụ từ đâu ra.</strong> Amazon gặp những vấn đề này ở quy mô của chính mình trước tiên. Werner Vogels, CTO của Amazon, từng kể về <strong>Apollo</strong>, engine triển khai nội bộ Amazon dựng để đưa code ra cả đàn máy; <strong>AWS CodeDeploy</strong>, công bố tại re:Invent <strong>tháng 11/2014</strong>, được giới thiệu như phiên bản bên ngoài của các ý tưởng đó. Quanh nó, AWS ra dần bộ công cụ vận hành: <strong>CloudFormation</strong> (2011) mô tả hạ tầng thành template; <strong>CloudTrail</strong> (2013) ghi lại lời gọi API; <strong>AWS Config</strong> (2014) theo dõi thay đổi cấu hình; <strong>CodePipeline</strong> (công bố 2014) và <strong>CodeBuild</strong> (2016) cho CI/CD; <strong>AWS Organizations</strong> (2017) và <strong>Control Tower</strong> (2019) cho nhiều tài khoản; <strong>CDK</strong> (2019) để viết CloudFormation bằng ngôn ngữ lập trình. Tình trạng một dịch vụ có thể đổi: tháng 7/2024 AWS ngừng nhận khách mới cho <strong>CodeCommit</strong>, rồi mở lại vào tháng 11/2025. Phần lớn đội đã để mã trên GitHub hoặc GitLab, nên Chương 1 nối pipeline với hai nơi đó qua source connection.</p><p><strong>Các kỳ thi.</strong> Chứng chỉ AWS chia bậc. Bậc <strong>Associate</strong> kiểm một vai: Solutions Architect (thiết kế), Developer (xây dựng), và <strong>CloudOps Engineer – Associate</strong>, tên mới của <em>SysOps Administrator</em> cũ (vận hành). <strong>DevOps Engineer – Professional</strong> (DOP-C02) đứng trên các bậc đó và giả định bạn đã có kinh nghiệm vận hành thật: câu hỏi tình huống dài, nhiều đáp án đều chạy được và bạn phải chọn đáp án tự động nhất, an toàn nhất hoặc ít công vận hành nhất. Khoá này phủ phạm vi của cả CloudOps lẫn DevOps Professional — luôn kiểm exam guide mới nhất trên aws.amazon.com, vì AWS cập nhật chúng.</p>',
      neighbors: [
        { k: 'GitHub Actions', v: 'Công cụ CI/CD đa dụng, không gắn với cloud nào, rất tốt cho build và test. CodePipeline/CodeDeploy là đồ "nhà làm" của AWS: dùng IAM role thay vì cất khoá, có sẵn blue/green và canary cho EC2, ECS, Lambda, tự rollback khi cảnh báo CloudWatch kêu. Nhiều đội build bằng GitHub Actions rồi deploy bằng CodeDeploy.' },
        { k: 'Terraform', v: 'Hạ tầng như mã đa cloud, có file state riêng. CloudFormation do AWS quản lý (AWS giữ state), có change set, phát hiện drift và StackSets cho nhiều tài khoản. Đề thi giả định CloudFormation; dự án thật hay dùng Terraform — Chương 3 so sánh hai bên.' },
        { k: 'Cloud Fundamentals (AWS)', v: 'Dạy từng dịch vụ. Khoá này coi như đã biết ("↪ đã học ở cloud-aws") và dạy cách chạy chúng cùng nhau, tự động, ở quy mô lớn.' },
        { k: 'Kubernetes / CKA', v: 'Vận hành cụm nói chung. Chương 10 tập trung vào phần riêng của AWS: nâng cấp EKS, add-on, IRSA/Pod Identity, circuit breaker của ECS.' },
      ],
      realWorld: [
        { name: 'Amazon — Apollo', v: 'Werner Vogels kể về engine triển khai nội bộ của Amazon và những bài học sau này định hình CodeDeploy.', src: 'https://www.allthingsdistributed.com/2014/11/apollo-amazon-deployment-engine.html' },
        { name: 'AWS CodeDeploy', v: 'Triển khai tự động lên EC2, máy chủ tại chỗ, ECS và Lambda, theo kiểu tại chỗ hoặc blue/green.', src: 'https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html' },
        { name: 'Session Manager', v: 'Một phần của Systems Manager: vào shell của máy mà không mở cổng SSH, mọi phiên đều được ghi lại — Chương 4.', src: 'https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html' },
        { name: 'AWS Control Tower', v: 'Dựng và quản trị môi trường nhiều tài khoản (landing zone) có guardrail — Chương 8.', src: 'https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html' },
        { name: 'DevOps Engineer – Professional', v: 'Trang kỳ thi chính thức và exam guide định nghĩa phạm vi mà khoá này bám theo.', src: 'https://aws.amazon.com/certification/certified-devops-engineer-professional/' },
      ],
      outcomes: [
        'Viết buildspec và pipeline CodePipeline có duyệt tay và biến; deploy bằng CodeDeploy lên EC2, ECS, Lambda theo blue/green hoặc canary, tự rollback.',
        'Dùng CloudFormation chuyên sâu: change set, phát hiện drift, stack policy, nested stack và StackSets.',
        'Quản lý cả đàn máy bằng Systems Manager không cần SSH: vá theo lịch, chạy Automation runbook; tự khắc phục sự cố bằng EventBridge.',
        'Dựng giám sát mức vận hành (metric filter, composite alarm, anomaly detection, canary) và bật CloudTrail, Config, GuardDuty cho cả tổ chức.',
        'Tổ chức tài khoản bằng Organizations, SCP, Control Tower và IAM Identity Center; chọn và diễn tập chiến lược DR; vận hành EKS — và làm được câu hỏi tình huống kiểu Professional.',
      ],
      terms: [
        { k: 'Blue/green · canary', v: 'Chạy bản mới song song bản cũ rồi chuyển lưu lượng / gửi một phần nhỏ lưu lượng sang bản mới trước.' },
        { k: 'Drift', v: 'Khi tài nguyên thật không còn khớp template đã tạo ra nó (ai đó bấm tay trên console).' },
        { k: 'Runbook', v: 'Quy trình được ghi lại — ở đây là tự động hoá — cho một việc định kỳ hoặc một sự cố.' },
        { k: 'SCP', v: 'Service Control Policy: luật của Organizations giới hạn tài khoản được làm gì, kể cả với admin của tài khoản đó.' },
        { k: 'RTO / RPO', v: 'Được phép ngừng bao lâu / được phép mất bao nhiêu dữ liệu gần nhất khi có thảm hoạ.' },
      ],
      summary: [
        'Dịch vụ là gạch; khoá này dạy vận hành chúng: phát hành, IaC, quản lý đàn máy, giám sát, tuân thủ, nhiều tài khoản, DR.',
        'AWS dựng các công cụ này từ kinh nghiệm của chính mình (Apollo → CodeDeploy 2014), cùng CloudFormation 2011, CloudTrail 2013, Config 2014, Organizations 2017, Control Tower 2019.',
        'CloudOps (tên cũ SysOps) Associate kiểm việc vận hành; DevOps Professional kiểm việc tự động hoá tất cả trong tình huống thực tế.',
        'Câu phỏng vấn quen thuộc: blue/green, canary và rolling khác nhau thế nào, tự rollback, vá máy không cần SSH, phát hiện drift, thiết kế nhiều tài khoản, RTO/RPO.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — cái giá của việc bấm console lúc 2 giờ sáng, và cách học khoá này.',
    },
  },
  'adp-0-9-bat-dau-khi-khong-co': {
    description: 'Bấm console lúc 2 giờ sáng: deploy tay rồi không ai biết bản nào đang chạy, SSH vá từng máy, cấu hình sai chỉ lộ khi kiểm toán; khi nào chưa cần các công cụ này; cần nền gì; lộ trình phát hành → hạ tầng như mã → vận hành → tuân thủ → nhiều tài khoản → bền bỉ; dự án xuyên suốt LabFlow trên AWS.',
    en: {
      lead: 'Part 1 mapped the tools. This part shows the world without them — the 2 a.m. console session — then the prerequisites, the jobs, the course map and the LabFlow project that runs through every chapter.',
      withoutIt: [
        { title: 'Deployed by hand, and nobody knows which version is running.', body: 'Someone copies a build to the servers over SSH, one by one. One server is missed. Now two versions run side by side and bugs appear "randomly". The most famous example is not even a cloud company: on 1 August 2012 <strong>Knight Capital</strong> rolled out new trading code by hand, one of its eight servers kept old code, and the firm lost more than 460 million US dollars in about 45 minutes (SEC, 2013). A pipeline that deploys the same artifact everywhere, records the version, and rolls back on alarm (Chapters 1–2) exists to make that impossible.' },
        { title: 'SSH into every machine to patch.', body: 'A critical vulnerability is announced. The team opens SSH to 120 instances and patches them by hand through the night; some are forgotten, and the open SSH port is itself an attack surface. Systems Manager Patch Manager and Session Manager (Chapter 4) patch the whole fleet on a schedule, with no inbound port and a log of every action.' },
        { title: 'A misconfiguration found only by the auditor — or an attacker.', body: 'A public S3 bucket, a security group open to the world, logging switched off. Nobody notices until the audit. In the <strong>Capital One</strong> breach of 2019, a misconfigured web application firewall let an attacker obtain cloud credentials and copy data of around 100 million customers. AWS Config rules, CloudTrail, GuardDuty and Security Hub (Chapter 7) are how you find such problems continuously, before someone else does.' },
      ],
      whenNot: '<p>You do not need this whole toolset for a personal project on one VPS, or for a startup with one small AWS account and two developers — a GitHub Actions workflow and Terraform may be all you need, and that is a fine choice. These AWS-native tools pay off when the client runs <strong>everything on AWS</strong>, when there are <strong>many accounts and teams</strong>, when auditors ask for evidence (who changed what, when), or when downtime costs real money. Part of the course is learning to choose: the exam asks for the most AWS-native answer; a real project asks for the simplest one that meets the requirements.</p>',
      prereq: [
        { href: '/courses/cloud-aws', title: 'Cloud Fundamentals (AWS)', why: 'Required: IAM, VPC, EC2, S3, RDS, ECS, Lambda and CloudWatch basics — about Solutions Architect Associate level.' },
        { href: '/courses/github-actions', title: 'GitHub Actions', why: 'Required: CI/CD concepts, so this course can focus on the AWS-native versions.' },
        { href: '/courses/docker', title: 'Docker', why: 'Required: images and containers for the ECS and EKS chapters.' },
        { href: '/courses/infrastructure-as-code', title: 'Infrastructure as Code: Terraform & Ansible', why: 'Recommended before Chapter 3 (CloudFormation).' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Recommended before Chapter 10 (EKS).' },
      ],
      jobs: '<p>This is the daily work of <strong>DevOps engineers</strong>, <strong>cloud engineers</strong> and <strong>SREs</strong> — in Vietnam very often at outsourcing companies whose foreign clients run on AWS. Typical tasks: build and maintain release pipelines, keep environments consistent with IaC, patch and monitor fleets, respond to alarms, prepare evidence for audits, and set up new accounts for new teams. Interviews ask scenario questions just like the Professional exam: "a deployment increased error rates — how do you roll back automatically?", "how do you patch 200 instances with no SSH?", "how do you stop developers from turning off CloudTrail?". Chapter 11 trains both the exam technique and how to tell your project story.</p>',
      roadmap: true,
      studyPlan: [
        'Follow the order: release (Chapters 1–2) → infrastructure as code (3) → operations (4–6) → compliance (7) → many accounts (8) → resilience (9) → containers (10).',
        'Use your own AWS account with MFA, a budget alert and the cleanup step at the end of every lesson — lesson 0.1 sets this up. Never skip the cleanup.',
        'Build everything with code or the CLI, not by clicking; use the console only to look. That habit is the whole point of the course.',
        'Run one project the whole way: LabFlow on AWS. By the capstone it has a multi-account pipeline with blue/green, self-healing and a rehearsed DR test.',
        'After each chapter, answer two or three scenario questions in the Professional style and explain why the wrong options are wrong.',
      ],
      related: [
        { href: '/courses/cloud-architecture', title: 'Cloud Architecture', why: 'Alongside or after: the design decisions behind landing zones, DR and cost.' },
        { href: '/courses/kubernetes-admin-cka', title: 'Kubernetes Cluster Administration (CKA scope)', why: 'Alongside: cluster operations beyond the EKS specifics.' },
        { href: '/courses/incident-response', title: 'Incident Response & SRE On-call', why: 'Alongside: the human side of the alarms you will configure.' },
        { href: '/courses/devsecops', title: 'DevSecOps: Security in CI/CD', why: 'After: security checks built into the pipelines from Chapters 1–2.' },
        { href: '/courses/observability-monitoring', title: 'Observability & Monitoring (Node.js trên VPS)', why: 'Alongside: logs, metrics and traces from the application side.' },
      ],
      projects: [
        'A multi-account delivery platform for LabFlow: dev/staging/prod accounts, a cross-account pipeline, blue/green on ECS, self-healing runbooks and a DR drill — then a full cleanup (the capstone).',
        'A canary deployment for a Lambda API that rolls back automatically when a CloudWatch alarm fires.',
        'Fleet patching with Systems Manager: patch baselines, maintenance windows and a compliance report, with no SSH port open.',
        'A compliance pack: AWS Config rules plus automatic remediation for public S3 buckets and open security groups.',
        'A pilot-light DR setup for a web app across two regions, with a measured recovery drill against the target RTO/RPO.',
      ],
      summary: [
        'Without automation: unknown versions in production, all-night manual patching, and misconfigurations found by auditors or attackers.',
        'Small projects can live happily on GitHub Actions + Terraform; AWS-native tools pay off with many accounts, audits and real downtime costs.',
        'Path: release → IaC → operations → compliance → many accounts → resilience → containers, all applied to LabFlow on AWS.',
      ],
      next: 'Lesson 0.1 — the lab: a safe practice account, a budget, CLI profiles and the cleanup habit.',
    },
    vi: {
      lead: 'Phần 1 vẽ bản đồ công cụ. Phần này cho thấy thế giới khi không có chúng — buổi bấm console lúc 2 giờ sáng — rồi tới kiến thức cần trước, nghề nghiệp, bản đồ khoá và dự án LabFlow chạy xuyên mọi chương.',
      withoutIt: [
        { title: 'Deploy bằng tay, rồi không ai biết bản nào đang chạy.', body: 'Ai đó chép bản build lên từng server qua SSH. Sót một máy. Thế là hai phiên bản chạy song song và lỗi xuất hiện "ngẫu nhiên". Ví dụ nổi tiếng nhất thậm chí không phải công ty cloud: ngày 1/8/2012 <strong>Knight Capital</strong> đưa code giao dịch mới lên server bằng tay, một trong tám server vẫn giữ code cũ, và công ty mất hơn 460 triệu USD trong khoảng 45 phút (SEC, 2013). Một pipeline deploy cùng một artifact ra mọi nơi, ghi lại phiên bản và tự rollback khi cảnh báo kêu (Chương 1–2) tồn tại để chuyện đó không thể xảy ra.' },
        { title: 'SSH vào từng máy để vá.', body: 'Một lỗ hổng nghiêm trọng được công bố. Cả đội mở SSH tới 120 máy và vá tay suốt đêm; vài máy bị quên, và chính cổng SSH mở là một bề mặt tấn công. Patch Manager và Session Manager của Systems Manager (Chương 4) vá cả đàn máy theo lịch, không cần cổng vào nào, và ghi lại mọi thao tác.' },
        { title: 'Cấu hình sai chỉ lộ khi kiểm toán — hoặc khi kẻ tấn công tìm ra.', body: 'Một bucket S3 công khai, một security group mở cho cả thế giới, ghi log bị tắt. Không ai để ý cho tới đợt kiểm toán. Trong vụ <strong>Capital One</strong> năm 2019, một tường lửa ứng dụng web cấu hình sai đã để kẻ tấn công lấy được thông tin xác thực trên cloud và chép dữ liệu của khoảng 100 triệu khách hàng. Luật AWS Config, CloudTrail, GuardDuty và Security Hub (Chương 7) là cách tìm những vấn đề đó liên tục, trước khi người khác tìm ra.' },
      ],
      whenNot: '<p>Bạn không cần cả bộ công cụ này cho dự án cá nhân trên một VPS, hay cho một startup có một tài khoản AWS nhỏ và hai lập trình viên — một workflow GitHub Actions và Terraform có thể là tất cả những gì bạn cần, và đó là lựa chọn tốt. Các công cụ "nhà làm" của AWS đáng tiền khi khách hàng chạy <strong>mọi thứ trên AWS</strong>, khi có <strong>nhiều tài khoản và nhiều đội</strong>, khi kiểm toán viên đòi bằng chứng (ai đổi gì, lúc nào), hoặc khi mỗi phút ngừng chạy là mất tiền thật. Một phần của khoá là học cách chọn: đề thi hỏi đáp án AWS nhất; dự án thật hỏi đáp án đơn giản nhất mà vẫn đáp ứng yêu cầu.</p>',
      prereq: [
        { href: '/courses/cloud-aws', title: 'Cloud Fundamentals (AWS)', why: 'Bắt buộc: IAM, VPC, EC2, S3, RDS, ECS, Lambda và CloudWatch cơ bản — khoảng mức Solutions Architect Associate.' },
        { href: '/courses/github-actions', title: 'GitHub Actions', why: 'Bắt buộc: khái niệm CI/CD, để khoá này tập trung vào phiên bản của AWS.' },
        { href: '/courses/docker', title: 'Docker', why: 'Bắt buộc: image và container cho các chương ECS và EKS.' },
        { href: '/courses/infrastructure-as-code', title: 'Infrastructure as Code: Terraform & Ansible', why: 'Nên học trước Chương 3 (CloudFormation).' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Nên học trước Chương 10 (EKS).' },
      ],
      jobs: '<p>Đây là việc hằng ngày của <strong>kỹ sư DevOps</strong>, <strong>kỹ sư cloud</strong> và <strong>SRE</strong> — ở Việt Nam rất thường gặp tại các công ty outsourcing có khách hàng nước ngoài chạy trên AWS. Việc điển hình: dựng và bảo trì pipeline phát hành, giữ các môi trường đồng nhất bằng IaC, vá và giám sát đàn máy, xử lý cảnh báo, chuẩn bị bằng chứng cho kiểm toán, và mở tài khoản mới cho đội mới. Phỏng vấn hỏi câu tình huống giống hệt đề Professional: "một lần deploy làm tỉ lệ lỗi tăng — làm sao rollback tự động?", "vá 200 máy mà không có SSH thế nào?", "làm sao chặn lập trình viên tắt CloudTrail?". Chương 11 luyện cả kỹ thuật làm đề lẫn cách kể dự án của bạn.</p>',
      roadmap: true,
      studyPlan: [
        'Đi theo thứ tự: phát hành (Chương 1–2) → hạ tầng như mã (3) → vận hành (4–6) → tuân thủ (7) → nhiều tài khoản (8) → bền bỉ (9) → container (10).',
        'Dùng tài khoản AWS riêng có MFA, cảnh báo ngân sách và bước dọn dẹp cuối mỗi bài — bài 0.1 dựng sẵn phần này. Không bao giờ bỏ bước dọn dẹp.',
        'Dựng mọi thứ bằng code hoặc CLI, không bấm tay; console chỉ để nhìn. Thói quen đó chính là mục đích của cả khoá.',
        'Chạy một dự án suốt khoá: LabFlow trên AWS. Tới dự án cuối, nó có pipeline nhiều tài khoản với blue/green, tự khắc phục sự cố và một lần diễn tập DR.',
        'Học xong mỗi chương, làm hai ba câu tình huống kiểu Professional và giải thích vì sao các đáp án sai là sai.',
      ],
      related: [
        { href: '/courses/cloud-architecture', title: 'Cloud Architecture', why: 'Học kèm hoặc học sau: các quyết định thiết kế đằng sau landing zone, DR và chi phí.' },
        { href: '/courses/kubernetes-admin-cka', title: 'Kubernetes Cluster Administration (CKA scope)', why: 'Học kèm: vận hành cụm ngoài phần riêng của EKS.' },
        { href: '/courses/incident-response', title: 'Incident Response & SRE On-call', why: 'Học kèm: phía con người của những cảnh báo bạn sẽ cấu hình.' },
        { href: '/courses/devsecops', title: 'DevSecOps: Security in CI/CD', why: 'Học sau: kiểm tra bảo mật gắn vào pipeline của Chương 1–2.' },
        { href: '/courses/observability-monitoring', title: 'Observability & Monitoring (Node.js trên VPS)', why: 'Học kèm: log, metric và trace từ phía ứng dụng.' },
      ],
      projects: [
        'Nền tảng phát hành nhiều tài khoản cho LabFlow: tài khoản dev/staging/prod, pipeline chéo tài khoản, blue/green trên ECS, runbook tự khắc phục và diễn tập DR — rồi dọn sạch hoàn toàn (dự án cuối khoá).',
        'Triển khai canary cho một API Lambda, tự rollback khi cảnh báo CloudWatch kêu.',
        'Vá đàn máy bằng Systems Manager: patch baseline, maintenance window và báo cáo tuân thủ, không mở cổng SSH nào.',
        'Gói tuân thủ: luật AWS Config cộng tự khắc phục cho bucket S3 công khai và security group mở toang.',
        'Thiết lập DR kiểu pilot light cho một web app trên hai region, kèm buổi diễn tập khôi phục đo theo RTO/RPO mục tiêu.',
      ],
      summary: [
        'Thiếu tự động hoá: không biết bản nào đang chạy trên production, vá tay thâu đêm, và cấu hình sai bị kiểm toán viên hoặc kẻ tấn công phát hiện.',
        'Dự án nhỏ sống tốt với GitHub Actions + Terraform; công cụ của AWS đáng tiền khi có nhiều tài khoản, có kiểm toán và mỗi phút ngừng chạy là tiền thật.',
        'Lộ trình: phát hành → IaC → vận hành → tuân thủ → nhiều tài khoản → bền bỉ → container, tất cả áp vào LabFlow trên AWS.',
      ],
      next: 'Bài 0.1 — dựng lab: tài khoản luyện tập an toàn, ngân sách, CLI với profile, và thói quen dọn dẹp.',
    },
  },
};
