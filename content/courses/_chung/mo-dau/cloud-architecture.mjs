/**
 * Bài mở đầu khoá Cloud Architecture — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ ĐÚNG đề cương khung (video mở đầu đã soạn từ đề cương này): xây nhà vs thuê căn hộ có quản lý · mốc S3/EC2 2006, Azure 2010,
 * GCE 2012, Well-Architected 2015 · S3 us-east-1 sập vì gõ nhầm lệnh 28/02/2017 · us-east-1 07/12/2021 · cháy OVHcloud Strasbourg
 * 10/03/2021 · Code Spaces 2014 · vì sao cần người thiết kế tổng thể | cloud engineer → solutions architect → cloud/enterprise architect ·
 * việc hằng ngày · lộ trình Linux → Docker → Cloud AWS → IaC → Kubernetes → khoá này → Cloud Security · chuỗi LabFlow · học không ngợp.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống (báo cáo sự cố chính thức của AWS); không có số đo nào tự đặt ra.
 */
export default {
  'cloudarch-0-8-bat-dau-tai-day': {
    description: 'Kiến trúc cloud bằng hình ảnh xây nhà và thuê căn hộ có quản lý, các mốc S3/EC2 2006, Azure 2010, Google Compute Engine 2012, Well-Architected 2015, và bốn sự cố đã định hình nghề (S3 2017, us-east-1 2021, cháy OVHcloud 2021, Code Spaces 2014).',
    en: {
      lead: 'Welcome. You can use AWS services one by one and write Terraform. A cloud architect is asked a different question: "Given what this business needs, how should the whole system be laid out — and what happens when part of it fails?" This lesson explains the role, its short history, and the real outages that taught the industry how to answer.',
      picture: { body: '<p><strong>Building your own house</strong> means buying land, pouring foundations, wiring electricity and fixing the roof yourself. <strong>Renting a managed apartment</strong> means the building handles the lift, the water and the security guard; you choose which flat, how many rooms, and pay monthly. It is faster and you can move — but if you choose a flat with one exit and no fire escape, the building cannot save you.</p><p>The cloud is the managed apartment block. AWS, Azure and Google run the data centres. The <strong>cloud architect</strong> decides how to live in it: how many flats (accounts), how the rooms connect (networks), where the spare keys are kept (backups in another account and region), and how much rent is acceptable (cost). The provider guarantees the building; the architecture is your responsibility.</p>' },
      oneLine: 'cloud architecture is turning business requirements — availability, security, cost, compliance, speed of change — into a justified layout of accounts, networks, compute, data and recovery plans on a cloud provider.',
      what: '<p><strong>Milestones.</strong> Amazon Web Services launched <strong>S3</strong> (storage) and <strong>EC2</strong> (virtual machines) in <strong>2006</strong>, and renting computing by the hour became normal. Microsoft’s cloud (then <strong>Windows Azure</strong>) became generally available in <strong>2010</strong>; <strong>Google Compute Engine</strong> was announced in <strong>2012</strong>. As customers made the same mistakes again and again, AWS published the <strong>Well-Architected Framework</strong> in <strong>2015</strong> — today six pillars: operational excellence, security, reliability, performance efficiency, cost optimisation and sustainability. Azure and Google Cloud now publish their own equivalents.</p><p><strong>Outages that shaped the job</strong> (each has an official post-incident summary or wide public record):</p><ul><li><strong>Amazon S3, us-east-1, 28 February 2017.</strong> While debugging, an engineer ran an established command with a mistyped input and removed far more servers than intended; S3 in that region had to restart, and many websites that depended on it went down. Lesson: design for the loss of a region-level dependency.</li><li><strong>us-east-1, 7 December 2021.</strong> An automated scaling activity triggered congestion on AWS’s internal network, impairing many services — and the monitoring used to see the problem. Lesson: your recovery path must not depend on the thing that broke.</li><li><strong>OVHcloud, Strasbourg, 10 March 2021.</strong> A fire destroyed one data centre building on the site. Customers whose backups lived in the same place lost data. Lesson: a backup in the same location is not a backup.</li><li><strong>Code Spaces, 2014.</strong> An attacker gained access to the company’s AWS control panel and deleted its machines, data and backups; the company announced it could not continue. Lesson: protect the account itself, and keep backups where one stolen login cannot reach them.</li></ul><p>None of these were fixed by "using a better service". They were fixed by <strong>architecture</strong>: separate accounts, multiple zones and regions, backups outside the blast radius, and someone who looked at the whole system before something failed.</p>',
      neighbors: [
        { k: 'Cloud / DevOps engineer', v: 'Builds and operates the system: pipelines, IaC, monitoring. The architect decides the layout and the trade-offs, and must still understand how it is built.' },
        { k: 'Software architect', v: 'Designs the inside of the application (modules, services, data models). The cloud architect designs where and how it runs.' },
        { k: 'System design (interviews)', v: 'Case studies on scaling one product. Cloud architecture adds accounts, networks, compliance, DR and cost for a whole organisation.' },
        { k: 'Cloud security engineer', v: 'Goes deep on hardening and detection. The architect sets the security structure (data perimeter, central logging) that security engineers then enforce.' },
      ],
      realWorld: [
        { name: 'AWS post-event summary — S3, 2017', v: 'AWS’s own account of the 28 February 2017 S3 outage in us-east-1.', src: 'https://aws.amazon.com/message/41926/' },
        { name: 'AWS post-event summary — us-east-1, 2021', v: 'AWS’s own account of the 7 December 2021 event.', src: 'https://aws.amazon.com/message/12721/' },
        { name: 'AWS Well-Architected Framework', v: 'The six pillars and review questions this course uses in Chapter 1.', src: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html' },
        { name: 'Amazon Builders’ Library', v: 'Articles by Amazon engineers on how they build for availability: cell-based architecture, static stability, timeouts and retries.', src: 'https://aws.amazon.com/builders-library/' },
        { name: 'Netflix on AWS', v: 'Netflix began moving to AWS after a major database corruption in 2008 and completed the migration in 2016.', src: 'https://about.netflix.com/en/news/completing-the-netflix-cloud-migration' },
      ],
      outcomes: [
        'Run a Well-Architected Review and write a remediation plan.',
        'Design a multi-account landing zone with guardrails (Organizations, SCPs, Control Tower, IAM Identity Center).',
        'Plan CIDR ranges and a hub-and-spoke network; choose compute platforms and databases with arguments.',
        'Set RPO/RTO, pick a DR strategy and rehearse it; build an architecture that survives losing an Availability Zone.',
        'Read a cloud bill, tag for cost allocation and compute cost per user; map an AWS design to Azure/GCP; plan a migration with the 7Rs; study SAA-C03/SAP-C02 with direction.',
      ],
      terms: [
        { k: 'Region / Availability Zone', v: 'A geographic area / one or more separate data centres inside it, built so they rarely fail together.' },
        { k: 'Landing zone', v: 'A prepared multi-account environment with networking, identity, logging and guardrails ready before workloads arrive.' },
        { k: 'Blast radius', v: 'How much breaks when one thing fails or one credential is stolen.' },
        { k: 'RPO / RTO', v: 'How much data you may lose / how long you may be down.' },
        { k: 'Shared responsibility', v: 'The provider secures the cloud itself; you secure what you put in it and how you configure it.' },
      ],
      summary: [
        'The cloud is a managed apartment block; the architect decides how to live in it — accounts, networks, backups, cost.',
        'S3/EC2 2006, Azure 2010, Google Compute Engine 2012, Well-Architected 2015.',
        'S3 2017, us-east-1 2021, OVHcloud 2021 and Code Spaces 2014 were all architecture lessons: limit the blast radius and keep recovery outside it.',
      ],
      next: '"Start here" part 2 — the Cloud Architect career, daily work, and where this course sits in the path.',
    },
    vi: {
      lead: 'Chào bạn. Bạn dùng được từng dịch vụ AWS và viết được Terraform. Kiến trúc sư cloud được hỏi một câu khác: "Với nhu cầu của doanh nghiệp này, cả hệ thống nên được bố trí thế nào — và khi một phần hỏng thì chuyện gì xảy ra?" Bài này giải thích vai trò đó, lịch sử ngắn của nó, và những lần sập thật đã dạy cả ngành cách trả lời.',
      picture: { body: '<p><strong>Tự xây nhà</strong> là tự mua đất, đổ móng, đi dây điện và sửa mái. <strong>Thuê căn hộ có quản lý</strong> là toà nhà lo thang máy, nước và bảo vệ; bạn chọn căn nào, mấy phòng, và trả tiền theo tháng. Nhanh hơn và dễ chuyển đi — nhưng nếu bạn chọn căn chỉ có một lối ra và không có thang thoát hiểm, toà nhà không cứu được bạn.</p><p>Cloud là toà căn hộ có quản lý đó. AWS, Azure và Google vận hành trung tâm dữ liệu. <strong>Kiến trúc sư cloud</strong> quyết định cách sống trong đó: thuê mấy căn (tài khoản), các phòng nối nhau thế nào (mạng), chìa khoá dự phòng cất ở đâu (bản sao lưu ở tài khoản và region khác), và tiền thuê bao nhiêu là chấp nhận được (chi phí). Nhà cung cấp bảo đảm toà nhà; còn kiến trúc là trách nhiệm của bạn.</p>' },
      oneLine: 'kiến trúc cloud là biến yêu cầu của doanh nghiệp — sẵn sàng, bảo mật, chi phí, tuân thủ, tốc độ thay đổi — thành cách bố trí tài khoản, mạng, nền chạy, dữ liệu và phương án khôi phục có lập luận trên một nhà cung cấp cloud.',
      what: '<p><strong>Các mốc.</strong> Amazon Web Services ra mắt <strong>S3</strong> (lưu trữ) và <strong>EC2</strong> (máy ảo) năm <strong>2006</strong>, và thuê máy tính theo giờ trở thành chuyện bình thường. Cloud của Microsoft (khi đó tên <strong>Windows Azure</strong>) chính thức mở năm <strong>2010</strong>; <strong>Google Compute Engine</strong> được công bố năm <strong>2012</strong>. Khi khách hàng cứ lặp lại cùng những sai lầm, AWS công bố <strong>Well-Architected Framework</strong> năm <strong>2015</strong> — nay có sáu trụ cột: vận hành xuất sắc, bảo mật, độ tin cậy, hiệu năng, tối ưu chi phí và bền vững. Azure và Google Cloud giờ cũng có bộ khung tương đương của riêng họ.</p><p><strong>Những lần sập đã định hình nghề</strong> (mỗi vụ đều có báo cáo sự cố chính thức hoặc được ghi nhận công khai rộng rãi):</p><ul><li><strong>Amazon S3, us-east-1, 28/02/2017.</strong> Trong lúc gỡ lỗi, một kỹ sư chạy một lệnh quen thuộc nhưng gõ nhầm tham số và gỡ đi nhiều server hơn dự định; S3 ở region đó phải khởi động lại, và rất nhiều website phụ thuộc vào nó sập theo. Bài học: thiết kế để chịu được việc mất một thành phần ở cấp region.</li><li><strong>us-east-1, 07/12/2021.</strong> Một hoạt động tự động mở rộng công suất gây nghẽn mạng nội bộ của AWS, làm suy giảm nhiều dịch vụ — kể cả công cụ giám sát dùng để nhìn ra sự cố. Bài học: đường khôi phục không được phụ thuộc vào chính thứ đang hỏng.</li><li><strong>OVHcloud, Strasbourg, 10/03/2021.</strong> Một vụ cháy thiêu rụi một toà trung tâm dữ liệu trong khu. Khách hàng để bản sao lưu cùng chỗ đã mất dữ liệu. Bài học: bản sao lưu cùng một nơi không phải là bản sao lưu.</li><li><strong>Code Spaces, 2014.</strong> Kẻ tấn công vào được bảng điều khiển AWS của công ty rồi xoá máy, dữ liệu và cả bản sao lưu; công ty tuyên bố không thể tiếp tục hoạt động. Bài học: bảo vệ chính tài khoản, và cất bản sao lưu ở nơi một lần lộ đăng nhập không với tới được.</li></ul><p>Không vụ nào được giải bằng "dùng dịch vụ xịn hơn". Chúng được giải bằng <strong>kiến trúc</strong>: tách tài khoản, nhiều zone và region, bản sao lưu nằm ngoài vùng ảnh hưởng, và có người nhìn cả hệ thống trước khi có gì hỏng.</p>',
      neighbors: [
        { k: 'Kỹ sư cloud / DevOps', v: 'Dựng và vận hành hệ thống: pipeline, IaC, giám sát. Kiến trúc sư quyết định cách bố trí và các đánh đổi, nhưng vẫn phải hiểu nó được dựng thế nào.' },
        { k: 'Kiến trúc sư phần mềm', v: 'Thiết kế bên trong ứng dụng (module, service, mô hình dữ liệu). Kiến trúc sư cloud thiết kế nó chạy ở đâu và chạy thế nào.' },
        { k: 'System Design (phỏng vấn)', v: 'Các ca mở rộng một sản phẩm. Kiến trúc cloud thêm tài khoản, mạng, tuân thủ, DR và chi phí cho cả một tổ chức.' },
        { k: 'Kỹ sư bảo mật cloud', v: 'Đi sâu vào siết cấu hình và phát hiện tấn công. Kiến trúc sư đặt khung bảo mật (data perimeter, log tập trung) để kỹ sư bảo mật thực thi.' },
      ],
      realWorld: [
        { name: 'Báo cáo sự cố của AWS — S3, 2017', v: 'Bản tường thuật chính thức của AWS về sự cố S3 ở us-east-1 ngày 28/02/2017.', src: 'https://aws.amazon.com/message/41926/' },
        { name: 'Báo cáo sự cố của AWS — us-east-1, 2021', v: 'Bản tường thuật chính thức của AWS về sự cố ngày 07/12/2021.', src: 'https://aws.amazon.com/message/12721/' },
        { name: 'AWS Well-Architected Framework', v: 'Sáu trụ cột và bộ câu hỏi review mà khoá dùng ở Chương 1.', src: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html' },
        { name: 'Amazon Builders’ Library', v: 'Bài viết của kỹ sư Amazon về cách họ dựng hệ thống sẵn sàng cao: kiến trúc cell, ổn định tĩnh, timeout và thử lại.', src: 'https://aws.amazon.com/builders-library/' },
        { name: 'Netflix trên AWS', v: 'Netflix bắt đầu chuyển sang AWS sau một sự cố hỏng database lớn năm 2008 và hoàn tất cuộc di chuyển năm 2016.', src: 'https://about.netflix.com/en/news/completing-the-netflix-cloud-migration' },
      ],
      outcomes: [
        'Chạy một buổi Well-Architected Review và viết kế hoạch khắc phục.',
        'Thiết kế landing zone nhiều tài khoản có guardrail (Organizations, SCP, Control Tower, IAM Identity Center).',
        'Quy hoạch dải CIDR và mạng hub-and-spoke; chọn nền chạy và database có lập luận.',
        'Đặt RPO/RTO, chọn chiến lược DR và diễn tập; dựng kiến trúc chịu được mất một Availability Zone.',
        'Đọc hoá đơn cloud, gắn tag phân bổ chi phí và tính chi phí trên mỗi người dùng; dịch thiết kế AWS sang Azure/GCP; lập kế hoạch di chuyển theo 7R; ôn SAA-C03/SAP-C02 có định hướng.',
      ],
      terms: [
        { k: 'Region / Availability Zone', v: 'Một vùng địa lý / một hoặc nhiều trung tâm dữ liệu tách biệt trong vùng đó, dựng sao cho hiếm khi hỏng cùng lúc.' },
        { k: 'Landing zone', v: 'Môi trường nhiều tài khoản dựng sẵn mạng, danh tính, log và guardrail trước khi ứng dụng chuyển vào.' },
        { k: 'Blast radius (vùng ảnh hưởng)', v: 'Bao nhiêu thứ hỏng theo khi một thành phần hỏng hoặc một thông tin đăng nhập bị lộ.' },
        { k: 'RPO / RTO', v: 'Được phép mất bao nhiêu dữ liệu / được phép ngừng bao lâu.' },
        { k: 'Trách nhiệm chia sẻ', v: 'Nhà cung cấp bảo vệ bản thân cloud; bạn bảo vệ thứ bạn đặt vào đó và cách bạn cấu hình nó.' },
      ],
      summary: [
        'Cloud là toà căn hộ có quản lý; kiến trúc sư quyết định cách sống trong đó — tài khoản, mạng, sao lưu, chi phí.',
        'S3/EC2 2006, Azure 2010, Google Compute Engine 2012, Well-Architected 2015.',
        'S3 2017, us-east-1 2021, OVHcloud 2021 và Code Spaces 2014 đều là bài học kiến trúc: thu nhỏ vùng ảnh hưởng và đặt đường khôi phục ra ngoài nó.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — nghề Cloud Architect, công việc hằng ngày, và vị trí khoá trong lộ trình.',
    },
  },
  'cloudarch-0-9-bat-dau-lo-trinh': {
    description: 'Học xong làm được gì, nghề cloud engineer → solutions architect → cloud/enterprise architect, việc hằng ngày (review, tài liệu, ước chi phí, làm với khách), lộ trình Linux → Docker → Cloud AWS → IaC → Kubernetes → khoá này → Cloud Security, chuỗi LabFlow, và cách học không ngợp vì quá nhiều dịch vụ.',
    en: {
      lead: 'Part 1 showed why the role exists. This part is about the career — how people grow into it and what they actually do all day — and about the path: what to learn before, what comes after, and how to study a field with hundreds of services without drowning.',
      withoutIt: [
        { title: 'Every team builds its own way.', body: 'Without an agreed landing zone, each team opens its own account, invents its own network ranges and logging. A year later networks overlap and cannot be connected, nobody can answer "who has admin access?", and an audit takes weeks. Chapter 2 is about preventing that on day one.' },
        { title: 'The bill nobody designed.', body: 'Traffic through NAT gateways, data moving between zones and regions, logs kept forever, idle machines: costs that no single engineer chose, but the architecture caused. Chapter 9 (FinOps) treats cost as a design input, measured per user or per lab session.' },
      ],
      whenNot: '<p>A small product on one VPS or one simple cloud account does not need a landing zone, a hub-and-spoke network or a multi-region DR plan — that would be cost and complexity with no benefit. Architecture work is proportional to risk: the more teams, data, regulation and money depend on the system, the more of this course you apply. Learning to say "not yet" with reasons is part of the job.</p>',
      prereq: [
        { href: '/courses/cloud-aws', title: 'Cloud Fundamentals (AWS)', why: 'Required: IAM, VPC, EC2/ECS, S3 and RDS — the services this course composes.' },
        { href: '/courses/infrastructure-as-code', title: 'Infrastructure as Code: Terraform & Ansible', why: 'Required: every lab is built as code.' },
        { href: '/courses/docker', title: 'Docker', why: 'Recommended: containers appear in every compute-platform decision.' },
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Recommended: the base of everything that runs in the cloud.' },
        { href: '/courses/networking-for-developers', title: 'Networking for Developers', why: 'Recommended: IP ranges, routing and DNS before Chapter 3.' },
      ],
      jobs: '<p>The usual ladder is <strong>cloud engineer</strong> (builds and operates) → <strong>solutions architect</strong> (designs solutions for a product or client, often in pre-sales or consulting) → <strong>cloud / enterprise architect</strong> (sets direction across many systems and teams). Daily work is less typing than people expect: <strong>architecture reviews</strong>, writing <strong>design documents and decision records</strong>, <strong>estimating cost</strong>, drawing diagrams, and <strong>working with clients</strong> to turn vague needs into numbers (how available? how much data loss is acceptable?). Interviews are whiteboard designs with cost and trade-offs — Chapter 13 rehearses them, together with SAA-C03, SAP-C02, Azure AZ-305 and Google Professional Cloud Architect.</p><p><strong>Your place in the LabFlow chain:</strong> as the Cloud Architect you take LabFlow AI to the cloud — landing zone, network, platform, DR and a cost report — so developers, data engineers and AI engineers have a safe place to run their parts. That is the capstone.</p>',
      roadmap: true,
      studyPlan: [
        'Path: Linux → Docker → Cloud Fundamentals (AWS) → Infrastructure as Code → Kubernetes → this course → Cloud, Container & Kubernetes Security.',
        'Do not try to learn every service — AWS alone offers more than 200. Learn the <em>decisions</em> (which kind of compute? which kind of database? how many accounts?) and the few services that answer each one.',
        'For every chapter, write a one-page decision record: context, options, choice, consequences. These become your portfolio.',
        'Draw before you build, price before you deploy: every lab starts with a diagram and a cost estimate, then the Terraform.',
        'Use the AWS–Azure–GCP map (Chapter 11) as a translation table, not three separate courses.',
      ],
      related: [
        { href: '/courses/cloud-container-security', title: 'Cloud, Container & Kubernetes Security', why: 'After: hardening and detection on top of the security architecture you design here.' },
        { href: '/courses/system-design', title: 'System Design in Practice', why: 'Alongside: scaling case studies for a single product.' },
        { href: '/courses/distributed-systems', title: 'Distributed Systems', why: 'Alongside: CAP, consensus and the theory behind multi-region trade-offs.' },
        { href: '/courses/aws-devops-pro', title: 'AWS DevOps in Depth (DevOps Professional & CloudOps scope)', why: 'Alongside: operating the platform you design — pipelines, Systems Manager, multi-account delivery.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Before or alongside: one of the main compute platforms you will choose between.' },
      ],
      projects: [
        'LabFlow AI on the cloud, well-architected: landing zone, network, compute and data choices, DR plan with a drill, and a monthly cost report (the capstone).',
        'A Well-Architected Review of an existing small system (even a student project), with a prioritised remediation plan.',
        'A multi-account landing zone in Terraform with SCP guardrails, central logging and IAM Identity Center.',
        'A cost-per-user model for a web app: tags, Cost and Usage Report queries and a dashboard.',
        'A migration plan for a fictional on-premises company using the 7Rs, with a phased timeline and risks.',
      ],
      summary: [
        'Ladder: cloud engineer → solutions architect → cloud/enterprise architect; the daily work is reviews, documents, cost and clients.',
        'Apply architecture in proportion to risk — a small app does not need a landing zone.',
        'Learn decisions, not service catalogues; write a decision record for every chapter.',
      ],
      next: 'Lesson 0.1 — if you took Cloud Fundamentals, Infrastructure as Code or Kubernetes: what this course adds.',
    },
    vi: {
      lead: 'Phần 1 cho thấy vì sao có vai trò này. Phần này nói về nghề — người ta lớn lên thành kiến trúc sư thế nào và cả ngày họ thật sự làm gì — và về lộ trình: học gì trước, học gì sau, và học một lĩnh vực có hàng trăm dịch vụ sao cho không bị ngợp.',
      withoutIt: [
        { title: 'Mỗi đội dựng một kiểu.', body: 'Không có landing zone thống nhất, mỗi đội tự mở tài khoản, tự đặt dải mạng và cách ghi log. Một năm sau các mạng trùng dải nên không nối được với nhau, không ai trả lời được "ai đang có quyền admin?", và một đợt kiểm toán mất hàng tuần. Chương 2 là để chặn chuyện đó ngay từ ngày đầu.' },
        { title: 'Hoá đơn không ai thiết kế.', body: 'Lưu lượng qua NAT gateway, dữ liệu chạy giữa các zone và region, log giữ mãi mãi, máy để không: những khoản phí không kỹ sư nào chọn, nhưng kiến trúc gây ra. Chương 9 (FinOps) coi chi phí là đầu vào của thiết kế, đo trên mỗi người dùng hay mỗi phiên lab.' },
      ],
      whenNot: '<p>Một sản phẩm nhỏ trên một VPS hay một tài khoản cloud đơn giản không cần landing zone, mạng hub-and-spoke hay phương án DR đa region — làm vậy chỉ thêm chi phí và phức tạp mà không được gì. Công việc kiến trúc tỉ lệ với rủi ro: càng nhiều đội, dữ liệu, quy định và tiền phụ thuộc vào hệ thống, bạn càng áp dụng nhiều phần của khoá này. Biết nói "chưa cần" kèm lý do cũng là một phần của nghề.</p>',
      prereq: [
        { href: '/courses/cloud-aws', title: 'Cloud Fundamentals (AWS)', why: 'Bắt buộc: IAM, VPC, EC2/ECS, S3 và RDS — những dịch vụ mà khoá này ghép lại.' },
        { href: '/courses/infrastructure-as-code', title: 'Infrastructure as Code: Terraform & Ansible', why: 'Bắt buộc: mọi lab đều dựng bằng code.' },
        { href: '/courses/docker', title: 'Docker', why: 'Nên biết: container có mặt trong mọi quyết định về nền chạy.' },
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Nên biết: nền của mọi thứ chạy trên cloud.' },
        { href: '/courses/networking-for-developers', title: 'Networking for Developers', why: 'Nên biết: dải IP, định tuyến và DNS trước Chương 3.' },
      ],
      jobs: '<p>Bậc thang thường gặp là <strong>cloud engineer</strong> (dựng và vận hành) → <strong>solutions architect</strong> (thiết kế giải pháp cho một sản phẩm hay khách hàng, hay làm ở mảng tiền bán hàng hoặc tư vấn) → <strong>cloud / enterprise architect</strong> (định hướng cho nhiều hệ thống và nhiều đội). Việc hằng ngày ít gõ lệnh hơn người ta nghĩ: <strong>review kiến trúc</strong>, viết <strong>tài liệu thiết kế và hồ sơ quyết định</strong>, <strong>ước tính chi phí</strong>, vẽ sơ đồ, và <strong>làm việc với khách</strong> để biến nhu cầu mơ hồ thành con số (sẵn sàng tới mức nào? mất bao nhiêu dữ liệu là chấp nhận được?). Phỏng vấn là thiết kế trên bảng trắng kèm chi phí và đánh đổi — Chương 13 luyện phần đó, cùng SAA-C03, SAP-C02, Azure AZ-305 và Google Professional Cloud Architect.</p><p><strong>Vị trí của bạn trong chuỗi LabFlow:</strong> trong vai Cloud Architect, bạn đưa LabFlow AI lên cloud — landing zone, mạng, nền chạy, DR và báo cáo chi phí — để lập trình viên, data engineer và AI engineer có chỗ an toàn chạy phần của họ. Đó chính là dự án cuối khoá.</p>',
      roadmap: true,
      studyPlan: [
        'Lộ trình: Linux → Docker → Cloud Fundamentals (AWS) → Infrastructure as Code → Kubernetes → khoá này → Cloud, Container & Kubernetes Security.',
        'Đừng cố học hết dịch vụ — riêng AWS đã có hơn 200. Hãy học các <em>quyết định</em> (nền chạy loại nào? database loại nào? mấy tài khoản?) và vài dịch vụ trả lời cho từng quyết định.',
        'Mỗi chương viết một hồ sơ quyết định một trang: bối cảnh, các lựa chọn, lựa chọn cuối, hệ quả. Chúng sẽ thành portfolio của bạn.',
        'Vẽ trước khi dựng, tính giá trước khi deploy: lab nào cũng mở bằng sơ đồ và bảng ước chi phí, rồi mới tới Terraform.',
        'Dùng bản đồ AWS–Azure–GCP (Chương 11) như bảng tra dịch, không phải ba khoá học riêng.',
      ],
      related: [
        { href: '/courses/cloud-container-security', title: 'Cloud, Container & Kubernetes Security', why: 'Học sau: siết cấu hình và phát hiện tấn công trên khung bảo mật bạn thiết kế ở đây.' },
        { href: '/courses/system-design', title: 'System Design in Practice', why: 'Học kèm: các ca mở rộng cho một sản phẩm.' },
        { href: '/courses/distributed-systems', title: 'Distributed Systems', why: 'Học kèm: CAP, đồng thuận và lý thuyết đằng sau đánh đổi đa region.' },
        { href: '/courses/aws-devops-pro', title: 'AWS DevOps in Depth (DevOps Professional & CloudOps scope)', why: 'Học kèm: vận hành nền tảng bạn thiết kế — pipeline, Systems Manager, phát hành nhiều tài khoản.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Học trước hoặc học kèm: một trong những nền chạy chính bạn sẽ phải cân nhắc.' },
      ],
      projects: [
        'Đưa LabFlow AI lên cloud đúng chuẩn Well-Architected: landing zone, lựa chọn mạng, nền chạy và dữ liệu, phương án DR có diễn tập, và báo cáo chi phí hằng tháng (dự án cuối khoá).',
        'Một buổi Well-Architected Review cho một hệ thống nhỏ có sẵn (kể cả đồ án sinh viên), kèm kế hoạch khắc phục theo thứ tự ưu tiên.',
        'Landing zone nhiều tài khoản bằng Terraform với guardrail SCP, log tập trung và IAM Identity Center.',
        'Mô hình chi phí trên mỗi người dùng cho một web app: tag, truy vấn Cost and Usage Report và dashboard.',
        'Kế hoạch di chuyển cho một công ty giả định đang chạy tại chỗ, theo 7R, có lộ trình từng giai đoạn và rủi ro.',
      ],
      summary: [
        'Bậc thang: cloud engineer → solutions architect → cloud/enterprise architect; việc hằng ngày là review, tài liệu, chi phí và khách hàng.',
        'Áp dụng kiến trúc tương xứng với rủi ro — ứng dụng nhỏ không cần landing zone.',
        'Học quyết định, không học thuộc danh mục dịch vụ; mỗi chương viết một hồ sơ quyết định.',
      ],
      next: 'Bài 0.1 — nếu đã học Cloud AWS, Infrastructure as Code hay Kubernetes: khoá này thêm gì.',
    },
  },
};
