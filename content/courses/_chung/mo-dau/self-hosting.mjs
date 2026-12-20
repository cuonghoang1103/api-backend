/**
 * Bài mở đầu khoá Self-Hosting & Home Lab — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ ĐÚNG đề cương khung (video mở đầu đã soạn từ đề cương này): self-hosting = chạy dịch vụ trên phần cứng mình kiểm soát thay vì
 * thuê AWS/Vercel/Heroku · trước khi cloud phổ biến (giữa thập niên 2000 trở về trước) mọi thứ đều tự host; cloud chỉ thuê ngoài phần
 * vận hành · công ty vẫn cần người đọc log, biết vì sao container chết, tự dựng lại hạ tầng · home lab là sân tập rẻ nhất | RAID không
 * phải backup (ổ thứ hai hỏng lúc tái tạo) · SSH mở ra Internet bị bot dò trong vài giờ · ổ chết không ai đọc SMART · học bằng dựng THẬT.
 * Bối cảnh (chú thích đầu self-hosting.mjs): máy bàn từng chạy Windows ⇒ cài Fedora/Ubuntu làm máy chính, máy ảo, Docker, GPU NVIDIA
 * chạy AI cục bộ; KHÔNG dạy lại Linux & Bash, Docker, Nginx, Deploy lên VPS… (bài 0.1 là bản đồ ranh giới).
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'sh-0-8-bat-dau-tai-day': {
    description: 'Self-hosting là gì bằng hình ảnh tự nấu ăn và gọi đồ ăn, lịch sử ngắn từ thời mọi thứ đều tự host tới cloud, vì sao cloud không thay được kỹ năng vận hành, công ty vẫn cần người đọc log và dựng lại hạ tầng, và vì sao home lab là sân tập rẻ nhất.',
    en: {
      lead: 'Welcome. Maybe you have a desktop at home that has run Windows for years, with an NVIDIA graphics card you mostly use for games. This course turns that machine into a real server: Linux as your main system, virtual machines, Docker, your own services behind HTTPS, and local AI on your own GPU. This first lesson explains what self-hosting is, where it came from, and why the skill matters for your career.',
      picture: { body: '<p>Ordering food delivery is easy: tap, wait, eat. You do not need to know how to cook. But someone who <strong>can cook at home</strong> understands what is in the food, can still eat when the app is down or prices double, and for everyday meals spends far less. And a home kitchen is the cheapest place to practise — burning one omelette costs one egg, not a restaurant’s reputation.</p><p>Cloud platforms (AWS, Vercel, Heroku) are the delivery app of infrastructure. <strong>Self-hosting</strong> is cooking at home: running services on hardware you control. A <strong>home lab</strong> is your home kitchen — a machine (or a few) where you can install, break and rebuild real infrastructure without a surprise cloud bill.</p>' },
      oneLine: 'self-hosting means running services — websites, databases, Git, storage, AI models — on hardware you control instead of renting them from a cloud provider; a home lab is where you practise doing it.',
      what: '<p><strong>Before the cloud, everything was self-hosted.</strong> Until cloud services became common in the mid-to-late 2000s, a company that wanted a website bought or rented servers, put them in a server room or a data centre, installed Linux (first released by Linus Torvalds in 1991) and software like the Apache web server (1995), and kept them running. When Amazon launched S3 and EC2 in 2006 and Heroku appeared in 2007, renting by the hour became the default for new projects.</p><p><strong>The cloud did not remove that work — it outsourced it.</strong> Someone at AWS still replaces failed disks, patches kernels and fights network outages. And the parts closest to your application are still yours: reading logs, understanding why a container was killed, sizing memory, backing up data, rebuilding when something breaks. Some organisations also bring workloads back in-house when the cloud bill grows too large — 37signals, the company behind Basecamp, publicly explained in 2022 why it was leaving the cloud.</p><p><strong>The modern home lab</strong> is built from tools that are free and used professionally: KVM and <strong>Proxmox VE</strong> for virtual machines, <strong>Docker</strong> for services, <strong>WireGuard</strong> and Tailscale for safe remote access, <strong>Caddy</strong> or Traefik with free certificates from Let’s Encrypt for automatic HTTPS, ZFS and restic for storage and backups, Ansible to rebuild everything from code — and with an NVIDIA GPU, Ollama or llama.cpp to run language models locally.</p>',
      neighbors: [
        { k: 'Cloud (AWS, GCP, Azure)', v: 'Rent capacity by the hour; the provider runs the hardware. Self-hosting means you run it — cheaper for steady 24/7 workloads, and you learn what the cloud hides.' },
        { k: 'Renting a VPS', v: 'A virtual machine in someone’s data centre. You manage the OS, but not the hardware or network. The Deploy to VPS course covers that; this course goes below it — physical hardware, virtualisation, your own network.' },
        { k: 'PaaS (Vercel, Heroku)', v: 'Push code, get a URL; almost nothing to manage. Great for shipping fast, but you learn little about servers and are bound to their pricing.' },
        { k: 'Linux & Bash, Docker courses', v: 'Teach commands and containers. This course uses them as tools and does not re-teach them — lesson 0.1 maps exactly what is learned where.' },
      ],
      realWorld: [
        { name: '37signals (Basecamp, HEY)', v: 'Its co-founder explained in 2022 why the company decided to move its applications off the cloud onto its own hardware.', src: 'https://world.hey.com/dhh/why-we-re-leaving-the-cloud-654b47e0' },
        { name: 'Wikimedia (Wikipedia)', v: 'Wikipedia runs on servers the Wikimedia Foundation operates in its own data-centre locations.', src: 'https://meta.wikimedia.org/wiki/Wikimedia_servers' },
        { name: 'Proxmox VE', v: 'An open-source virtualisation platform used in home labs and companies alike — Chapter 5.', src: 'https://pve.proxmox.com/pve-docs/' },
        { name: 'Ollama', v: 'Runs open language models locally on your own CPU/GPU — Chapter 4.', src: 'https://ollama.com/' },
        { name: 'This website', v: 'cuongthai.com’s Docker images are built on a Fedora machine at home (12 cores, 31 GB RAM) and only swapped in on the VPS — a home lab doing real production work every day.' },
      ],
      outcomes: [
        'Choose hardware for a machine that is both a server and an AI box, and estimate the real electricity cost of running it 24/7.',
        'Install Fedora or Ubuntu on real hardware, remove Windows for good, and roll back with btrfs snapshots when something breaks.',
        'Install NVIDIA drivers correctly even with Secure Boot on, and run LLMs locally on your own GPU.',
        'Run virtual machines with KVM/QEMU and Proxmox VE; design a safe home network and use VPN instead of opening ports.',
        'Put many services behind one domain with automatic HTTPS and single sign-on; build real, tested backups; rebuild the whole lab with one Ansible command.',
      ],
      terms: [
        { k: 'Self-hosting', v: 'Running a service on hardware you control instead of renting it as a cloud service.' },
        { k: 'Home lab', v: 'Your own small infrastructure at home for learning and personal services.' },
        { k: 'Hypervisor', v: 'Software that runs virtual machines (KVM, Proxmox VE).' },
        { k: 'Reverse proxy', v: 'One front door (Caddy, Traefik, Nginx) that receives HTTPS traffic and forwards it to the right service.' },
        { k: 'VPN', v: 'An encrypted tunnel (WireGuard, Tailscale) that lets you reach your lab from outside without exposing it to the Internet.' },
      ],
      summary: [
        'Self-hosting = running services on hardware you control; a home lab is the practice kitchen.',
        'Before the cloud, everything was self-hosted; the cloud outsources operations but does not remove the need to understand them.',
        'Companies still need people who read logs, know why containers die and can rebuild infrastructure — the home lab trains exactly that, with no surprise bill.',
      ],
      next: '"Start here" part 2 — real incidents from running your own server, and how to study this course.',
    },
    vi: {
      lead: 'Chào bạn. Có thể ở nhà bạn có một máy bàn chạy Windows nhiều năm, gắn card đồ hoạ NVIDIA chủ yếu để chơi game. Khoá này biến chiếc máy đó thành một server thật: Linux làm hệ điều hành chính, máy ảo, Docker, dịch vụ của riêng bạn chạy sau HTTPS, và AI cục bộ trên chính GPU của bạn. Bài đầu tiên giải thích self-hosting là gì, từ đâu ra, và vì sao kỹ năng này quan trọng cho nghề nghiệp của bạn.',
      picture: { body: '<p>Gọi đồ ăn qua app rất tiện: bấm, chờ, ăn. Không cần biết nấu. Nhưng người <strong>biết tự nấu ở nhà</strong> hiểu món ăn có gì bên trong, vẫn có cơm ăn khi app sập hay giá tăng gấp đôi, và với bữa ăn hằng ngày thì tốn ít hơn nhiều. Bếp nhà còn là nơi tập rẻ nhất — làm cháy một quả trứng chỉ mất một quả trứng, không mất danh tiếng của cả nhà hàng.</p><p>Các nền tảng cloud (AWS, Vercel, Heroku) là app gọi đồ ăn của hạ tầng. <strong>Self-hosting</strong> là tự nấu ở nhà: chạy dịch vụ trên phần cứng bạn kiểm soát. <strong>Home lab</strong> là căn bếp nhà bạn — một máy (hoặc vài máy) nơi bạn được cài, làm hỏng và dựng lại hạ tầng thật mà không lo hoá đơn cloud bất ngờ.</p>' },
      oneLine: 'self-hosting là chạy dịch vụ — website, database, Git, lưu trữ, mô hình AI — trên phần cứng mình kiểm soát thay vì thuê của nhà cung cấp cloud; home lab là nơi bạn tập làm việc đó.',
      what: '<p><strong>Trước khi có cloud, mọi thứ đều tự host.</strong> Cho tới khi dịch vụ cloud phổ biến vào khoảng giữa đến cuối thập niên 2000, công ty nào muốn có website đều phải mua hoặc thuê server, đặt trong phòng máy hay trung tâm dữ liệu, cài Linux (Linus Torvalds công bố lần đầu năm 1991) cùng phần mềm như web server Apache (1995), rồi tự giữ cho chúng chạy. Khi Amazon ra mắt S3 và EC2 năm 2006 và Heroku xuất hiện năm 2007, thuê theo giờ trở thành mặc định cho dự án mới.</p><p><strong>Cloud không xoá bỏ phần việc đó — nó chỉ thuê ngoài.</strong> Ở AWS vẫn có người thay ổ hỏng, vá kernel và chống chọi sự cố mạng. Và những phần gần ứng dụng nhất vẫn là việc của bạn: đọc log, hiểu vì sao một container bị giết, chọn dung lượng bộ nhớ, sao lưu dữ liệu, dựng lại khi có gì hỏng. Có tổ chức còn đưa hệ thống về tự vận hành khi hoá đơn cloud quá lớn — 37signals, công ty làm ra Basecamp, đã công khai giải thích năm 2022 vì sao họ rời cloud.</p><p><strong>Home lab hiện đại</strong> dựng từ những công cụ miễn phí và được dùng chuyên nghiệp: KVM và <strong>Proxmox VE</strong> cho máy ảo, <strong>Docker</strong> cho dịch vụ, <strong>WireGuard</strong> và Tailscale để truy cập từ xa an toàn, <strong>Caddy</strong> hay Traefik cùng chứng chỉ miễn phí của Let’s Encrypt cho HTTPS tự động, ZFS và restic cho lưu trữ và sao lưu, Ansible để dựng lại mọi thứ từ code — và với GPU NVIDIA, Ollama hay llama.cpp để chạy mô hình ngôn ngữ ngay trên máy.</p>',
      neighbors: [
        { k: 'Cloud (AWS, GCP, Azure)', v: 'Thuê công suất theo giờ; nhà cung cấp lo phần cứng. Self-hosting là bạn tự lo — rẻ hơn với việc chạy đều 24/7, và bạn học được những gì cloud che đi.' },
        { k: 'Thuê VPS', v: 'Một máy ảo trong trung tâm dữ liệu của người khác. Bạn quản lý hệ điều hành, không quản lý phần cứng hay mạng. Khoá Deploy lên VPS dạy phần đó; khoá này đi xuống dưới nữa — phần cứng thật, ảo hoá, mạng nhà bạn.' },
        { k: 'PaaS (Vercel, Heroku)', v: 'Đẩy code lên, nhận một URL; gần như không phải quản lý gì. Rất hợp để ra sản phẩm nhanh, nhưng học được ít về server và bị ràng buộc vào bảng giá của họ.' },
        { k: 'Khoá Linux & Bash, Docker', v: 'Dạy lệnh và container. Khoá này dùng chúng làm công cụ, không dạy lại — bài 0.1 vẽ rõ phần nào học ở khoá nào.' },
      ],
      realWorld: [
        { name: '37signals (Basecamp, HEY)', v: 'Đồng sáng lập công ty giải thích năm 2022 vì sao họ quyết định chuyển ứng dụng khỏi cloud về phần cứng của chính mình.', src: 'https://world.hey.com/dhh/why-we-re-leaving-the-cloud-654b47e0' },
        { name: 'Wikimedia (Wikipedia)', v: 'Wikipedia chạy trên server do Wikimedia Foundation tự vận hành tại các trung tâm dữ liệu của mình.', src: 'https://meta.wikimedia.org/wiki/Wikimedia_servers' },
        { name: 'Proxmox VE', v: 'Nền tảng ảo hoá mã nguồn mở, dùng cả ở home lab lẫn doanh nghiệp — Chương 5.', src: 'https://pve.proxmox.com/pve-docs/' },
        { name: 'Ollama', v: 'Chạy mô hình ngôn ngữ mở ngay trên CPU/GPU của bạn — Chương 4.', src: 'https://ollama.com/' },
        { name: 'Chính trang web này', v: 'Image Docker của cuongthai.com được build trên một máy Fedora ở nhà (12 nhân, 31 GB RAM) rồi VPS chỉ việc tráo vào — một home lab làm việc production thật mỗi ngày.' },
      ],
      outcomes: [
        'Chọn phần cứng cho một máy vừa làm server vừa chạy AI, và ước tính tiền điện thật khi chạy 24/7.',
        'Cài Fedora hoặc Ubuntu lên máy thật, xoá Windows dứt điểm, và quay lui bằng snapshot btrfs khi có gì hỏng.',
        'Cài driver NVIDIA đúng cách kể cả khi Secure Boot bật, và chạy LLM cục bộ bằng chính GPU của mình.',
        'Chạy máy ảo bằng KVM/QEMU và Proxmox VE; thiết kế mạng nhà an toàn và dùng VPN thay vì mở cổng.',
        'Đặt nhiều dịch vụ sau một tên miền với HTTPS tự động và đăng nhập một lần; dựng bản sao lưu thật, có thử khôi phục; dựng lại cả home lab bằng một lệnh Ansible.',
      ],
      terms: [
        { k: 'Self-hosting', v: 'Chạy một dịch vụ trên phần cứng mình kiểm soát thay vì thuê dịch vụ cloud.' },
        { k: 'Home lab', v: 'Hạ tầng nhỏ của riêng bạn ở nhà, để học và chạy dịch vụ cá nhân.' },
        { k: 'Hypervisor', v: 'Phần mềm chạy máy ảo (KVM, Proxmox VE).' },
        { k: 'Reverse proxy', v: 'Một cửa trước (Caddy, Traefik, Nginx) nhận lưu lượng HTTPS rồi chuyển tới đúng dịch vụ.' },
        { k: 'VPN', v: 'Đường hầm mã hoá (WireGuard, Tailscale) cho phép bạn vào lab từ bên ngoài mà không phơi nó ra Internet.' },
      ],
      summary: [
        'Self-hosting = chạy dịch vụ trên phần cứng mình kiểm soát; home lab là căn bếp để tập.',
        'Trước khi có cloud mọi thứ đều tự host; cloud thuê ngoài phần vận hành nhưng không xoá nhu cầu hiểu nó.',
        'Công ty vẫn cần người đọc được log, biết vì sao container chết và dựng lại được hạ tầng — home lab luyện đúng những thứ đó, không có hoá đơn bất ngờ.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — những sự cố thật khi tự chạy server, và cách học khoá này.',
    },
  },
  'sh-0-9-bat-dau-khi-khong-co': {
    description: 'Sự cố thật khi tự chạy server: tưởng RAID là backup rồi mất trắng khi ổ thứ hai hỏng lúc tái tạo, mở SSH ra Internet bị bot dò mật khẩu trong vài giờ, ổ chết không cảnh báo vì không ai đọc SMART; khi nào không nên tự host; cần nền gì; và học bằng cách dựng THẬT từng lớp của home lab.',
    en: {
      lead: 'Part 1 explained why self-hosting is worth learning. This part is honest about what goes wrong — three incidents that happen to almost everyone who runs their own server — and then shows how the course is built so you learn to prevent them by building a real lab, layer by layer.',
      withoutIt: [
        { title: '"RAID is my backup" — until it is not.', body: 'Two or more disks in RAID protect you from <em>one</em> disk failing. When it fails, the array rebuilds onto a new disk, and that rebuild reads every other disk hard for hours. A second disk can die mid-rebuild, and the whole array is gone. RAID also happily mirrors your mistakes: delete a folder, and it is deleted on every disk at once. Chapter 9 starts with "RAID is not a backup" and ends with 3-2-1 backups (three copies, two media, one off-site) using restic or borg — and a backup only counts after you have restored from it, so the course schedules restore tests.' },
        { title: 'SSH on port 22, open to the Internet.', body: 'Automated bots scan the whole IPv4 Internet continuously. Open SSH with password login on a public address, and login attempts usually start within hours, not weeks. Chapters 6–7 and 11 fix this properly: no exposed ports at all, a VPN (WireGuard or Tailscale) or Cloudflare Tunnel for access, key-only SSH, and fail2ban/CrowdSec as a last layer.' },
        { title: 'A disk that dies "without warning".', body: 'Disks report their health through SMART — reallocated sectors, errors, temperature — but only to someone who reads it. Chapter 9 sets up SMART monitoring with alerts so you replace a failing drive early. It is not a guarantee: a well-known study of a large disk population at Google (2007) found many drives failed without any SMART warning beforehand. That is why monitoring and backups go together.' },
      ],
      whenNot: '<p>Self-hosting is a skill, not a religion. Do <strong>not</strong> self-host at home when an outage would hurt other people and you cannot fix it at 3 a.m.: a client’s production system with an SLA, payments, or company email (deliverability from a home connection is hard). A home connection has no uptime guarantee, and a power cut takes everything down. Use the cloud or a VPS for that — the Deploy to VPS course covers it. Self-host for learning, personal services, development and test environments, and AI experiments on your own GPU, where you control the risk.</p>',
      prereq: [
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Commands, permissions, systemd and cron are used everywhere and not re-taught.' },
        { href: '/courses/docker', title: 'Docker', why: 'Containers and Compose run almost every service in the lab.' },
        { href: '/courses/networking-for-developers', title: 'Networking for Developers', why: 'Optional: IP addresses, ports and DNS make Chapter 6 easier, but the course explains what it needs.' },
      ],
      jobs: '<p>The skills here are the core of <strong>system administrator</strong>, <strong>DevOps engineer</strong>, <strong>SRE</strong> and <strong>infrastructure / platform engineer</strong> work. Many organisations keep systems on their own hardware for regulatory or cost reasons, and even cloud-first teams value engineers who understand what is underneath. Interviews love practical questions: "a container keeps restarting — what do you check?", "RAID vs backup?", "how do you prove a backup works?", "how do you reach an internal service without opening a port?". A documented home lab on your CV answers all of them with real stories.</p>',
      roadmap: true,
      studyPlan: [
        'Learn by building for real: each chapter adds one layer to the same lab — hardware, Linux, GPU, virtualisation, network, remote access, gateway, storage, services, security — and Chapter 13 assembles them into one complete system.',
        'No spare machine yet? Most lessons work inside a virtual machine on your current computer; the GPU chapter needs the real card.',
        'Before wiping Windows, back up your personal files to two places — and check that you can open them. That is your first restore test.',
        'Keep a lab notebook (a Git repository): every command, every config file, every mistake. By the end it becomes your Ansible playbook and your CV story.',
        'Break things on purpose: pull a disk from a test array, stop a service, restore from backup. Practising failure at home is the point.',
      ],
      related: [
        { href: '/courses/deploy-vps', title: 'Deploy lên VPS', why: 'Alongside: the four steps to put an app on a rented server — for anything that must stay online.' },
        { href: '/courses/nginx', title: 'Nginx', why: 'Alongside: the reverse proxy details behind Chapter 8.' },
        { href: '/courses/infrastructure-as-code', title: 'Infrastructure as Code: Terraform & Ansible', why: 'After: Ansible and Terraform in depth, beyond Chapter 11.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'After: when one machine becomes many (Chapter 12 introduces k3s).' },
        { href: '/courses/deep-learning', title: 'Deep Learning with PyTorch', why: 'After: train models on the GPU you set up in Chapter 4.' },
      ],
      projects: [
        'A complete home lab with a "can maintain itself" checklist: Proxmox, a gateway with HTTPS and SSO, tested backups, alerts and an Ansible rebuild (the capstone).',
        'A private AI box: local LLM on your GPU behind an authenticated gateway, reachable from your phone over WireGuard.',
        'A self-hosted developer stack: Gitea, a container registry and S3-compatible storage behind one domain.',
        'A backup system with 3-2-1 copies, encrypted off-site storage and a monthly automated restore test that reports by notification.',
        'A family service hub: password manager, photo backup and file sharing, with uptime monitoring and alerts to your phone.',
      ],
      summary: [
        'RAID is not a backup; a backup counts only after a tested restore; never expose SSH to the Internet; read SMART but keep backups anyway.',
        'Self-host for learning, personal services, dev/test and AI experiments — not for production that others depend on without an SLA.',
        'Know Linux & Bash and Docker first; the course builds one real lab layer by layer and assembles it in Chapter 13.',
      ],
      next: 'Lesson 0.1 — the course map: where this course sits, and which topic is learned in which course.',
    },
    vi: {
      lead: 'Phần 1 giải thích vì sao self-hosting đáng học. Phần này nói thật về những gì hay hỏng — ba sự cố gần như ai tự chạy server cũng từng gặp — rồi cho thấy khoá được dựng thế nào để bạn học cách phòng chúng bằng cách dựng một lab thật, từng lớp một.',
      withoutIt: [
        { title: '"Có RAID là có backup rồi" — cho tới khi không phải.', body: 'Hai ổ trở lên chạy RAID bảo vệ bạn khi <em>một</em> ổ hỏng. Khi nó hỏng, mảng RAID tái tạo sang ổ mới, và quá trình đó đọc dồn dập mọi ổ còn lại trong nhiều giờ. Ổ thứ hai có thể chết ngay giữa lúc tái tạo, và cả mảng mất trắng. RAID còn sao chép luôn cả sai lầm của bạn: xoá nhầm một thư mục là nó bị xoá trên mọi ổ cùng lúc. Chương 9 mở đầu bằng "RAID không phải backup" và kết thúc bằng sao lưu 3-2-1 (ba bản, hai loại phương tiện, một bản ở nơi khác) với restic hoặc borg — và bản sao lưu chỉ được tính khi đã khôi phục được từ nó, nên khoá lên lịch thử khôi phục định kỳ.' },
        { title: 'SSH cổng 22 mở thẳng ra Internet.', body: 'Bot tự động quét toàn bộ dải IPv4 của Internet liên tục. Mở SSH cho đăng nhập bằng mật khẩu trên địa chỉ công khai, và các lượt dò đăng nhập thường bắt đầu trong vài giờ, không phải vài tuần. Chương 6–7 và 11 xử lý cho đúng: không phơi cổng nào ra ngoài, truy cập qua VPN (WireGuard hoặc Tailscale) hay Cloudflare Tunnel, SSH chỉ dùng khoá, và fail2ban/CrowdSec làm lớp cuối cùng.' },
        { title: 'Ổ cứng chết "không báo trước".', body: 'Ổ cứng tự báo sức khoẻ qua SMART — sector bị thay thế, lỗi, nhiệt độ — nhưng chỉ có ích với người chịu đọc. Chương 9 dựng giám sát SMART có cảnh báo để bạn thay ổ sắp hỏng từ sớm. Đó không phải bảo đảm tuyệt đối: một nghiên cứu nổi tiếng trên số lượng lớn ổ cứng ở Google (2007) cho thấy nhiều ổ hỏng mà không có cảnh báo SMART nào trước đó. Vì vậy giám sát và sao lưu luôn phải đi cùng nhau.' },
      ],
      whenNot: '<p>Self-hosting là một kỹ năng, không phải tôn giáo. <strong>Đừng</strong> tự host ở nhà khi sự cố sẽ ảnh hưởng tới người khác mà bạn không thể sửa lúc 3 giờ sáng: hệ thống production của khách hàng có cam kết SLA, thanh toán, hay email công ty (gửi thư từ mạng gia đình rất khó vào hộp thư chính). Mạng gia đình không có cam kết thời gian hoạt động, và mất điện là tắt hết. Những thứ đó hãy dùng cloud hoặc VPS — khoá Deploy lên VPS dạy phần này. Tự host để học, cho dịch vụ cá nhân, môi trường phát triển và thử nghiệm, và thí nghiệm AI trên GPU của bạn, nơi bạn kiểm soát được rủi ro.</p>',
      prereq: [
        { href: '/courses/linux-bash', title: 'Linux & Bash', why: 'Lệnh, quyền, systemd và cron dùng khắp nơi và không được dạy lại.' },
        { href: '/courses/docker', title: 'Docker', why: 'Container và Compose chạy gần như mọi dịch vụ trong lab.' },
        { href: '/courses/networking-for-developers', title: 'Networking for Developers', why: 'Không bắt buộc: địa chỉ IP, cổng và DNS giúp Chương 6 dễ hơn, nhưng khoá sẽ giải thích phần cần dùng.' },
      ],
      jobs: '<p>Các kỹ năng ở đây là lõi của công việc <strong>quản trị hệ thống</strong>, <strong>kỹ sư DevOps</strong>, <strong>SRE</strong> và <strong>kỹ sư hạ tầng / platform</strong>. Nhiều tổ chức giữ hệ thống trên phần cứng riêng vì quy định hoặc chi phí, và ngay cả đội làm thuần cloud cũng quý kỹ sư hiểu thứ nằm bên dưới. Phỏng vấn rất thích câu hỏi thực tế: "một container cứ khởi động lại liên tục — bạn kiểm tra gì?", "RAID khác backup thế nào?", "làm sao chứng minh bản sao lưu dùng được?", "làm sao vào một dịch vụ nội bộ mà không mở cổng?". Một home lab có tài liệu đàng hoàng trong CV trả lời được tất cả bằng câu chuyện thật.</p>',
      roadmap: true,
      studyPlan: [
        'Học bằng cách dựng THẬT: mỗi chương thêm một lớp vào cùng một lab — phần cứng, Linux, GPU, ảo hoá, mạng, truy cập từ xa, cổng vào, lưu trữ, dịch vụ, bảo mật — và Chương 13 ráp tất cả thành một hệ thống hoàn chỉnh.',
        'Chưa có máy riêng? Phần lớn bài làm được trong máy ảo trên máy tính hiện tại; riêng chương GPU cần card thật.',
        'Trước khi xoá Windows, sao lưu file cá nhân ra hai nơi — và kiểm tra là mở được. Đó là lần thử khôi phục đầu tiên của bạn.',
        'Giữ một sổ tay lab (một repository Git): mọi lệnh, mọi file cấu hình, mọi lỗi. Cuối khoá nó thành playbook Ansible và thành câu chuyện trong CV của bạn.',
        'Cố ý làm hỏng: rút một ổ khỏi mảng thử nghiệm, tắt một dịch vụ, khôi phục từ bản sao lưu. Tập xử lý sự cố ở nhà chính là mục đích.',
      ],
      related: [
        { href: '/courses/deploy-vps', title: 'Deploy lên VPS', why: 'Học kèm: bốn bước đưa ứng dụng lên server thuê — cho những gì phải luôn chạy.' },
        { href: '/courses/nginx', title: 'Nginx', why: 'Học kèm: chi tiết reverse proxy phía sau Chương 8.' },
        { href: '/courses/infrastructure-as-code', title: 'Infrastructure as Code: Terraform & Ansible', why: 'Học sau: Ansible và Terraform chuyên sâu, vượt ra ngoài Chương 11.' },
        { href: '/courses/kubernetes', title: 'Kubernetes', why: 'Học sau: khi một máy thành nhiều máy (Chương 12 giới thiệu k3s).' },
        { href: '/courses/deep-learning', title: 'Deep Learning with PyTorch', why: 'Học sau: huấn luyện mô hình trên GPU bạn đã dựng ở Chương 4.' },
      ],
      projects: [
        'Một home lab hoàn chỉnh kèm checklist "tự bảo trì được": Proxmox, cổng vào có HTTPS và SSO, sao lưu đã thử khôi phục, cảnh báo và dựng lại bằng Ansible (dự án cuối khoá).',
        'Hộp AI riêng: LLM cục bộ trên GPU của bạn, đứng sau một cổng có xác thực, truy cập từ điện thoại qua WireGuard.',
        'Bộ công cụ lập trình tự host: Gitea, container registry và lưu trữ tương thích S3 dưới một tên miền.',
        'Hệ thống sao lưu 3-2-1 có bản mã hoá ở nơi khác và một lần thử khôi phục tự động mỗi tháng, báo kết quả qua thông báo.',
        'Trung tâm dịch vụ cho gia đình: quản lý mật khẩu, sao lưu ảnh và chia sẻ file, có giám sát hoạt động và cảnh báo về điện thoại.',
      ],
      summary: [
        'RAID không phải backup; bản sao lưu chỉ được tính sau khi thử khôi phục; không bao giờ phơi SSH ra Internet; đọc SMART nhưng vẫn phải sao lưu.',
        'Tự host để học, cho dịch vụ cá nhân, môi trường dev/test và thí nghiệm AI — không cho production mà người khác phụ thuộc khi không có SLA.',
        'Biết Linux & Bash và Docker trước; khoá dựng một lab thật từng lớp và ráp lại ở Chương 13.',
      ],
      next: 'Bài 0.1 — bản đồ khoá: khoá này nằm ở đâu, và việc nào học ở khoá nào.',
    },
  },
};
