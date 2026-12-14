/**
 * Curated YouTube track for the "Docker" course.
 * ─────────────────────────────────────────────────────────────────────────────
 * One entry per non-quiz lesson slug → the third-party lecture shown on the YT
 * pill of the learn page, until the Vietnamese/English recordings are made.
 *
 * 24/09/2026: rà lại cả khoá theo yêu cầu "video chuyên sâu đúng bài" — giữ 24, thay 39 (kênh nghi AI,
 * video chung chung, lệch trọng tâm), thêm 15 cho bài mới (2 bài "Bắt đầu tại đây" + 13 bài slide N.0), rồi 20 cho Ch13–16 mới.
 * Credit = đúng `author_name — title` của oEmbed. Ghép bằng scripts/ghep-video-khoa.mjs (TSV), kiểm bằng
 *   node scripts/verify-youtube-videos.mjs --file ./content/course-videos/docker.mjs --cham
 * (24/09: 98/98 sống, nhúng được, xem được — không members-only).
 *
 * QUIZ lessons are deliberately absent — they have no video frame.
 */
export default {
  courseSlug: 'docker',
  defaultVideoTrack: 'YT',
  lessons: {
    /* ── Mục 0 — Docker giải quyết gì, và cài đặt ── */
    'dk-0-5-bat-dau-tai-day': { yt: '3N3n9FzebAA', credit: "dotconferences — dotScale 2013 - Solomon Hykes - Why we built Docker", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/00-intro/00-01-bat-dau-tai-day-98cd8cf0.mp4' }, defaultVideoTrack: 'VI'},
    'dk-0-6-bat-dau-khi-khong-co': { yt: 'zFa9_K8BS8I', credit: "TechWorld with Nana — Learn Docker in 2026 - Complete Roadmap Beginner to Pro", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/00-intro/00-02-bat-dau-khi-khong-co-dbefcf49.mp4' }, defaultVideoTrack: 'VI'},
    'dk-0-0-slides': { yt: 'xfBbLg6-4xY', credit: "Việt Nguyễn AI — Tất tần tật về Docker trong 10 phút", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/00-intro/00-03-slide-muc-0-16c23193.mp4' }, defaultVideoTrack: 'VI'},
    'dk-0-1-van-de': { yt: 'ZZ10b63xnQc', credit: "KodeKloud — Docker Explained for Absolute Beginners [2026]", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/00-intro/00-04-van-de-8bb2ee20.mp4' }, defaultVideoTrack: 'VI'},
    'dk-0-2-cai-dat': { yt: 'Ic48-WLhtHg', credit: "Hỏi Dân IT — #2 GETTING STARTED VỚI DOCKER DESKTOP -  CHUẨN BỊ MÔI TRƯỜNG CHO DOCKER |Docker Siêu Dễ Cho Beginner", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/00-intro/00-05-cai-dat-48b52a3e.mp4' }, defaultVideoTrack: 'VI'},
    'dk-0-3-nam-phut': { yt: 'krHjeCT8g3s', credit: "Hỏi Dân IT — #3 HELLO WORLD VỚI DOCKER - CHẠY ỨNG DỤNG ĐẦU TIÊN BẰNG DOCKER | Docker Siêu Dễ Cho Beginners", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/00-intro/00-06-nam-phut-2d6e8e9b.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 1 — Container & image: mô hình tư duy ── */
    'dk-1-0-slides': { yt: 'sK5i-N34im8', credit: "Docker — Cgroups, namespaces, and beyond: what are containers made from?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/01-mo-hinh/01-01-slide-chuong-1-84b84846.mp4' }, defaultVideoTrack: 'VI'},
    'dk-1-1-container-la-gi': { yt: '8fi7uSYlOdc', credit: "GOTO Conferences — Containers From Scratch • Liz Rice • GOTO 2018", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/01-mo-hinh/01-02-container-la-gi-9a1402e8.mp4' }, defaultVideoTrack: 'VI'},
    'dk-1-2-tang-anh': { yt: 'U_9o_KtffNM', credit: "Krish Dinesh — How Docker REALLY Edits Files 😳 | OverlayFS, COW & Whiteout Explained", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/01-mo-hinh/01-03-tang-anh-396facb2.mp4' }, defaultVideoTrack: 'VI'},
    'dk-1-3-vong-doi': { yt: 'Orrwfu1lvS8', credit: "CNCF [Cloud Native Computing Foundation] — PID 1, SIG Handling, Hooks & Probes: Managing Container Lifecycle Correctly - Anmol Krishan Sachdeva", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/01-mo-hinh/01-04-vong-doi-77d458c2.mp4' }, defaultVideoTrack: 'VI'},
    'dk-1-4-tang-ghi-duoc': { yt: 'hXbXSRLXiS8', credit: "WhatsCoding — Understanding OverlayFS | OverlayFS | Docker", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/01-mo-hinh/01-05-tang-ghi-duoc-b588f219.mp4' }, defaultVideoTrack: 'VI'},
    'dk-1-5-ngan-xep-runtime': { yt: 'RyXL1zOa8Bw', credit: "CNCF [Cloud Native Computing Foundation] — OCI, CRI, ??: Making Sense of the Container Runtime Landscape in Kubernetes - Phil Estes, IBM", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/01-mo-hinh/01-06-ngan-xep-runtime-bc220e84.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 2 — Chạy container ── */
    'dk-2-0-slides': { yt: 'QTnVztPl2Uw', credit: "Elton Stoneman — Learn Docker in a Month of Lunches: DIAMOL 01", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/02-chay-container/02-01-slide-chuong-2-d1c7cc4a.mp4' }, defaultVideoTrack: 'VI'},
    'dk-2-1-docker-run': { yt: 'pry-Vs4Ew6Y', credit: "DheerajTechInsight — Docker CLI Explained | run, exec, logs & inspect (Daily Docker Commands) | Cloud & Devops", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/02-chay-container/02-02-docker-run-95435ddd.mp4' }, defaultVideoTrack: 'VI'},
    'dk-2-2-quan-sat': { yt: 'lZvPcj9kMz4', credit: "DevOps Journey — Using Docker Inspection like a Boss", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/02-chay-container/02-03-quan-sat-bf93f3a1.mp4' }, defaultVideoTrack: 'VI'},
    'dk-2-3-vao-ben-trong': { yt: 'tLK9nNFHWH8', credit: "TechWorld with Nana — Debugging Docker Containers with docker exec and docker logs || Docker Tutorial 5", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/02-chay-container/02-04-vao-ben-trong-065a6d7d.mp4' }, defaultVideoTrack: 'VI'},
    'dk-2-4-moi-truong-nguoi-dung': { yt: 'vOoCFxlQIbE', credit: "Bret Fisher — Docker Environment Configs, Variables, and Entrypoints", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/02-chay-container/02-05-moi-truong-nguoi-dung-6d91f392.mp4' }, defaultVideoTrack: 'VI'},
    'dk-2-5-gioi-han-restart': { yt: 'mgMhQo279Xk', credit: "Leela Web Dev — 45. Docker HEALTHCHECK Instruction Explained with Examples - #docker", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/02-chay-container/02-06-gioi-han-restart-671c2c0f.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 3 — Image & registry ── */
    'dk-3-0-slides': { yt: 'F1aMrAqUjQk', credit: "Elton Stoneman — DIAMOL 04: Sharing images with Docker Hub and other registries", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/03-anh-registry/03-01-slide-chuong-3-1c958ab3.mp4' }, defaultVideoTrack: 'VI'},
    'dk-3-1-ten-anh': { yt: 'CvSFl4jI8Hg', credit: "Docker — Container Images Deep Dive (DockerCon 2023)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/03-anh-registry/03-02-ten-anh-92969ff7.mp4' }, defaultVideoTrack: 'VI'},
    'dk-3-2-tag-digest': { yt: 'AiAU7wnPCrQ', credit: "anthonywritescode — docker pull by sha256 digest (advanced) anthony explains #537", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/03-anh-registry/03-03-tag-digest-05f62fc2.mp4' }, defaultVideoTrack: 'VI'},
    'dk-3-3-registry': { yt: 'TGLfQZ9qRaI', credit: "package main — Self-Hosting a Container Registry", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/03-anh-registry/03-04-registry-89889863.mp4' }, defaultVideoTrack: 'VI'},
    'dk-3-4-da-kien-truc': { yt: 'jtc28pCkN0k', credit: "Nick Janetakis — Build Multi-CPU Architecture Docker Images with Buildx", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/03-anh-registry/03-05-da-kien-truc-0c2b3e77.mp4' }, defaultVideoTrack: 'VI'},
    'dk-3-5-don-dia': { yt: '3Q0cVWR7RU4', credit: "TroubleChute Linux — Docker Quietly Eats Drives | Docker Prune & Cleanup Guide", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/03-anh-registry/03-06-don-dia-3403f6fc.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 4 — Dockerfile, từ cơ bản tới trôi chảy ── */
    'dk-4-0-slides': { yt: 'saSJa9YVroA', credit: "Docker — Dockerfile: From Start to Optimized (DockerCon 2023)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/04-dockerfile/04-01-slide-chuong-4-432a0d09.mp4' }, defaultVideoTrack: 'VI'},
    'dk-4-1-dockerfile-dau-tien': { yt: 'SnSH8Ht3MIc', credit: "Techno Tim — Build YOUR OWN Dockerfile, Image, and Container - Docker Tutorial", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/04-dockerfile/04-02-dockerfile-dau-tien-bcfb4fd4.mp4' }, defaultVideoTrack: 'VI'},
    'dk-4-2-cac-chi-thi': { yt: '1ymi24PeF3M', credit: "Cloud Champ — Dockerfile creation Tutorial - Dockerfile Instructions Explained with example!", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/04-dockerfile/04-03-cac-chi-thi-71cbd031.mp4' }, defaultVideoTrack: 'VI'},
    'dk-4-3-cmd-entrypoint': { yt: 'U1P7bqVM7xM', credit: "Manuel Castellin — Docker ENTRYPOINT vs CMD With Examples - Docker Development Tips & Tricks", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/04-dockerfile/04-04-cmd-entrypoint-2ad758c5.mp4' }, defaultVideoTrack: 'VI'},
    'dk-4-4-arg-env': { yt: 'MaoGm1rO_Qc', credit: "Mohamad Lawand — Understanding Docker Args vs Env [Weekly Tech Tips]", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/04-dockerfile/04-05-arg-env-b42411bb.mp4' }, defaultVideoTrack: 'VI'},
    'dk-4-5-cong-thuc': { yt: 'W8yZUCzy4SI', credit: "KodeKloud — Docker Init Explained: Your Shortcut to Effortless Containerization", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/04-dockerfile/04-06-cong-thuc-f7525471.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 5 — Tầng ảnh, cache & dựng nhanh ── */
    'dk-5-0-slides': { yt: 'kkpQ_UZn2uo', credit: "Docker — Supercharged Docker Build with BuildKit", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/05-cache/05-01-slide-chuong-5-6879e87b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-5-1-cache-quyet-dinh': { yt: 'dSpOBSRJFwg', credit: "Amigoscode — Docker Tutorial - Improve Docker builds with Caching and Layers", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/05-cache/05-02-cache-quyet-dinh-d99b4411.mp4' }, defaultVideoTrack: 'VI'},
    'dk-5-2-thu-tu': { yt: 'oZ9nyCWERYc', credit: "kubucation — Proper DOCKER CACHING: Speed up your build with this optimized Dockerfile", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/05-cache/05-03-thu-tu-67ecc77e.mp4' }, defaultVideoTrack: 'VI'},
    'dk-5-3-cache-mount': { yt: '8fILYOtoesQ', credit: "Nilesh Gule — Supercharge Docker builds using Cache Mount", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/05-cache/05-04-cache-mount-730fe50f.mp4' }, defaultVideoTrack: 'VI'},
    'dk-5-4-cache-ci': { yt: '77j6JFBTmTc', credit: "anthonywritescode — docker: fast CI rebuilds with --cache-from (intermediate) anthony explains #448", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/05-cache/05-05-cache-ci-e9045941.mp4' }, defaultVideoTrack: 'VI'},
    'dk-5-5-chan-doan-dung-cham': { yt: '3B89b_gXAPU', credit: "Ardan Labs — Docker BuildKit Tutorial: Why do we need a new Docker Builder?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/05-cache/05-06-chan-doan-dung-cham-5bb8c05d.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 6 — Ảnh nhỏ và an toàn ── */
    'dk-6-0-slides': { yt: '8vXoMqWgbQQ', credit: "TechWorld with Nana — Top 8 Docker Best Practices for using Docker in Production", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/06-anh-nho-an-toan/06-01-slide-chuong-6-06c9f338.mp4' }, defaultVideoTrack: 'VI'},
    'dk-6-1-multi-stage': { yt: 'V0kTEk7YA70', credit: "Raghav Dua — Docker Multistage builds explained in 8 minutes", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/06-anh-nho-an-toan/06-02-multi-stage-470c3d8f.mp4' }, defaultVideoTrack: 'VI'},
    'dk-6-2-chon-anh-nen': { yt: '82ZCJw9poxM', credit: "DevOps & AI Toolkit — Containers Are Not VMs! Which Base Container (Docker) Images Should We Use?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/06-anh-nho-an-toan/06-03-chon-anh-nen-6a4e589b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-6-3-cat-kich-thuoc': { yt: 't779DVjCKCs', credit: "Better Stack — Docker Image BEST Practices - From 1.2GB to 10MB", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/06-anh-nho-an-toan/06-04-cat-kich-thuoc-901455c4.mp4' }, defaultVideoTrack: 'VI'},
    'dk-6-4-chay-an-toan': { yt: 'CQLtT_qeB40', credit: "HackerSploit — How To Secure & Harden Docker Containers", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/06-anh-nho-an-toan/06-05-chay-an-toan-54c217f9.mp4' }, defaultVideoTrack: 'VI'},
    'dk-6-5-quet-chuoi-cung-ung': { yt: 'Kibk6qq7ZCs', credit: "Aqua Security Open Source — Generate SBOMs with Trivy & Scan SBOMs for vulnerabilities", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/06-anh-nho-an-toan/06-06-quet-chuoi-cung-ung-6b520419.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 7 — Dữ liệu: volume, bind mount, tmpfs ── */
    'dk-7-0-slides': { yt: 'aEqxUnZuh8A', credit: "Elton Stoneman — DIAMOL 05: Using Docker volumes for persistent storage", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/07-du-lieu/07-01-slide-chuong-7-8c2734a0.mp4' }, defaultVideoTrack: 'VI'},
    'dk-7-1-ba-cach-gan': { yt: 'BJ-KwdBvbVE', credit: "Pål-Kristian Hamre — Docker Volumes Explained: Bind Mount vs Named Volume vs tmpfs", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/07-du-lieu/07-02-ba-cach-gan-6d6d527a.mp4' }, defaultVideoTrack: 'VI'},
    'dk-7-2-volume': { yt: 'r1tIdACdJeE', credit: "Network Direction — Learn Docker Storage (Volumes & Bind Mounts) | Docker Tutorial", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/07-du-lieu/07-03-volume-5effb656.mp4' }, defaultVideoTrack: 'VI'},
    'dk-7-3-bind-mount': { yt: 'g76hYK4rTxw', credit: "Hỏi Dân IT — #8 DEV SERVER VỚI DOCKER BIND MOUNTS - LIVE RELOADING CODE | Docker Siêu Dễ Cho Beginners Từ A đến Z", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/07-du-lieu/07-04-bind-mount-8e7b84e0.mp4' }, defaultVideoTrack: 'VI'},
    'dk-7-4-tmpfs-bi-mat': { yt: 'oU2nNBwlOTA', credit: "Infisical — The Best Way to Manage .env Variables in Docker (Compose, Secrets & More)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/07-du-lieu/07-05-tmpfs-bi-mat-bb78d582.mp4' }, defaultVideoTrack: 'VI'},
    'dk-7-5-sao-luu': { yt: 'ZEy8iFbgbPA', credit: "Christian Lempa — Migrate Docker Volumes from one Host to another // backup and restore", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/07-du-lieu/07-06-sao-luu-d90e8315.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 8 — Mạng ── */
    'dk-8-0-slides': { yt: 'k1SwXOxvMdE', credit: "XuanThuLab — D05 - Mạng | Networking trong Docker, tạo và quản lý network trong container Docker", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/08-mang/08-01-slide-chuong-8-563ab11b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-8-1-mang-bridge': { yt: 'bKFMS5C4CG0', credit: "NetworkChuck — Docker networking is CRAZY!! (you NEED to learn it)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/08-mang/08-02-mang-bridge-be19910b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-8-2-cong-bo-cong': { yt: 'bpWytcz4uMw', credit: "Awesome Open Source — Docker and Firewalls - Docker wants to punch holes in the local firewall, let's mitigate that issue", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/08-mang/08-03-cong-bo-cong-d5b08cd3.mp4' }, defaultVideoTrack: 'VI'},
    'dk-8-3-goi-nhau': { yt: 'itZ_x_nDBxU', credit: "Matt Williams — Docker Networking Made Simple: Connecting Containers Like a Pro", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/08-mang/08-04-goi-nhau-3bfede43.mp4' }, defaultVideoTrack: 'VI'},
    'dk-8-4-toi-may-chu': { yt: 'NZGu-9KQVsE', credit: "anthonywritescode — docker: connecting to localhost outside the container (intermediate) anthony explains #555", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/08-mang/08-05-toi-may-chu-57a2c9da.mp4' }, defaultVideoTrack: 'VI'},
    'dk-8-5-chan-doan-mang': { yt: 'wqtEUFDdZXU', credit: "VirtualizationHowto — Netshoot Docker container for Docker compose networking host troubleshooting", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/08-mang/08-06-chan-doan-mang-50c5ec6a.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 9 — Docker Compose ── */
    'dk-9-0-slides': { yt: 'WX0YLs1Jnjs', credit: "Hỏi Dân IT — #10 DOCKER COMPOSE -  Dung Hợp Ứng Dụng Docker Thành Duy Nhất | Docker Siêu Dễ Cho Beginners", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/09-compose/09-01-slide-chuong-9-50afc5a2.mp4' }, defaultVideoTrack: 'VI'},
    'dk-9-1-file-dau-tien': { yt: 'HGKfE-cn9y4', credit: "typecraft — Master Docker Compose the Way I Wish I Did – Docker for Newbs EP 2", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/09-compose/09-02-file-dau-tien-70b8893b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-9-2-tra-cuu-dich-vu': { yt: 'n7fuMqisdR4', credit: "Sarvin Style Coding — Docker Compose Tutorial for Beginners (2026) | Run Multiple Containers with YAML", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/09-compose/09-03-tra-cuu-dich-vu-8856851a.mp4' }, defaultVideoTrack: 'VI'},
    'dk-9-3-thu-tu-khoi-dong': { yt: 'jf6sQsz0M1M', credit: "TECH SCHOOL — [Backend #25] How to write docker-compose file and control service start-up orders with wait-for.sh", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/09-compose/09-04-thu-tu-khoi-dong-76ffe2dd.mp4' }, defaultVideoTrack: 'VI'},
    'dk-9-4-bien-profile': { yt: 'pgf0Tc1ugEY', credit: "Nick Janetakis — Docker Compose v2 and Profiles Are the Best Thing Ever", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/09-compose/09-05-bien-profile-d19cb859.mp4' }, defaultVideoTrack: 'VI'},
    'dk-9-5-nhieu-file': { yt: 'VOyyGX1MOU0', credit: "Docker — Docker Compose to the Rescue for Complex Projects (DockerCon 2023)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/09-compose/09-06-nhieu-file-3f7b86f8.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 10 — Compose trong đời thật ── */
    'dk-10-0-slides': { yt: 'YMBT1NguJJw', credit: "Anton Putra — Docker Compose Tutorial for Beginners (Networks - Volumes - Secrets - Postgres - Letsencrypt)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/10-stack-that/10-01-slide-chuong-10-b4aa9e3a.mp4' }, defaultVideoTrack: 'VI'},
    'dk-10-1-ban-ve': { yt: 'SXwC9fSwct8', credit: "TechWorld with Nana — Ultimate Docker Compose Tutorial", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/10-stack-that/10-02-ban-ve-ab88111e.mp4' }, defaultVideoTrack: 'VI'},
    'dk-10-2-tang-du-lieu': { yt: 'aetqo2nkQcA', credit: "Ben Awad — Docker Compose Node.js, Redis, and PostgreSQL", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/10-stack-that/10-03-tang-du-lieu-1827cb3a.mp4' }, defaultVideoTrack: 'VI'},
    'dk-10-3-api-migration': { yt: 'OzU3rh0ROt8', credit: "OpenJS Foundation — Master Production-grade Best Practices to Build your Node.js Docker Images - Liran Tal, Snyk", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/10-stack-that/10-04-api-migration-b3150f03.mp4' }, defaultVideoTrack: 'VI'},
    'dk-10-4-frontend': { yt: '-XiPUoCIKSw', credit: "ByteGrad — Docker + Next.js Best Practices (Depot)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/10-stack-that/10-05-frontend-3faece02.mp4' }, defaultVideoTrack: 'VI'},
    'dk-10-5-nginx-lap-rap': { yt: 'J9jKKeV1XVE', credit: "Programonaut — How to Secure Your Applications with HTTPS Using Docker, NGINX, and Let's Encrypt", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/10-stack-that/10-06-nginx-lap-rap-ac78f064.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 11 — Chạy trên production ── */
    'dk-11-0-slides': { yt: 'F-9KWQByeU0', credit: "Dreams of Code — Setting up a production ready VPS is a lot easier than I thought.", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/11-production/11-01-slide-chuong-11-dd057a54.mp4' }, defaultVideoTrack: 'VI'},
    'dk-11-1-restart': { yt: 'CsIZy4mBM5A', credit: "DheerajTechInsight — Docker Healthchecks & Restart Policies Explained | Make Containers Production-Ready | Cloud & Devops", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/11-production/11-02-restart-b100ef56.mp4' }, defaultVideoTrack: 'VI'},
    'dk-11-2-han-muc-137': { yt: '1wH0KyQ5kiE', credit: "Mr. Singh — Resource Managment in Docker -12 | how to limit CPU and memory in a container| Resource Utilisation", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/11-production/11-03-han-muc-137-b2b8225c.mp4' }, defaultVideoTrack: 'VI'},
    'dk-11-3-log': { yt: 'Zlj39xXPu2k', credit: "Better Stack — Docker Logging - \"docker logs\" Command | Log Drivers | Logging Strategies", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/11-production/11-04-log-c6b8221d.mp4' }, defaultVideoTrack: 'VI'},
    'dk-11-4-cap-nhat-quay-lui': { yt: '-9LhRHXWjrc', credit: "Petabridge — Continuous Deployment of Docker Compose Applications Using GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/11-production/11-05-cap-nhat-quay-lui-6e4bb48a.mp4' }, defaultVideoTrack: 'VI'},
    'dk-11-5-dia-giam-sat': { yt: 'w77eQ8LMn8g', credit: "kubernetesWay — Docker Maintenance | How to fix the running out of disk space error in Docker?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/11-production/11-06-dia-giam-sat-d759079f.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 12 — Chẩn đoán container ── */
    'dk-12-0-slides': { yt: 'dLlxAzKVZNg', credit: "Docker — Debugging Innovation with Docker (DockerCon 2023)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/12-chan-doan/12-01-slide-chuong-12-3731ed53.mp4' }, defaultVideoTrack: 'VI'},
    'dk-12-1-phuong-phap': { yt: 'DK1ew1HpmeY', credit: "Docker — Troubleshooting Tips from a Docker Support Engineer", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/12-chan-doan/12-02-phuong-phap-8b9b4ad9.mp4' }, defaultVideoTrack: 'VI'},
    'dk-12-2-khong-khoi-dong': { yt: 'kkV6z4bNBGw', credit: "DotComIt — How to Debug a Docker Container that Doesn't Start?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/12-chan-doan/12-03-khong-khoi-dong-606d6c3b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-12-3-khoi-dong-roi-chet': { yt: 'PYssZ081c3I', credit: "NextOps Videos — 11 Troubleshooting Docker Containers - Container Logs, Restart Policies", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/12-chan-doan/12-04-khoi-dong-roi-chet-02afa844.mp4' }, defaultVideoTrack: 'VI'},
    'dk-12-4-dung-hong': { yt: 'hd1AKYGiWNk', credit: "anthonywritescode — debugging a failed docker build (intermediate) anthony explains #339", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/12-chan-doan/12-05-dung-hong-99070534.mp4' }, defaultVideoTrack: 'VI'},
    'dk-12-5-ket-khoa': { yt: 'fqMOX6JJhGo', credit: "freeCodeCamp.org — Docker Tutorial for Beginners - A Full DevOps Course on How to Run Applications in Containers", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/12-chan-doan/12-06-ket-khoa-620fd1ee.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 13 — Docker trong vòng lặp phát triển hằng ngày ── */
    'dk-13-0-slides': { yt: 'zkMRWDQV4Tg', credit: "ArjanCodes — How To Use Docker To Make Local Development A Breeze", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/13-phat-trien/13-01-slide-chuong-13-ea0188bb.mp4' }, defaultVideoTrack: 'VI'},
    'dk-13-1-dev-containers': { yt: 'kPMA9cnpScU', credit: "Syntax — you should be using dev containers", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/13-phat-trien/13-02-dev-containers-4bda14c1.mp4' }, defaultVideoTrack: 'VI'},
    'dk-13-2-hot-reload-debug': { yt: 'u1q8AyNMxd4', credit: "Docker — Deciding Between Volumes, Bind Mounts, and Compose Watch (DockerCon 2023)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/13-phat-trien/13-03-hot-reload-debug-f9ce2eb9.mp4' }, defaultVideoTrack: 'VI'},
    'dk-13-3-db-that-cho-test': { yt: 'sNg0bnMF_qY', credit: "Dreams of Code — Testcontainers have forever changed the way I write tests", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/13-phat-trien/13-04-db-that-cho-test-f1af190e.mp4' }, defaultVideoTrack: 'VI'},
    'dk-13-4-mac-windows': { yt: 'gcacQ29AjOo', credit: "Bret Fisher — Docker Desktop for macOS Setup and Tips", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/13-phat-trien/13-05-mac-windows-fe770778.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 14 — Docker cho mọi việc: công cụ, tự host & AI ── */
    'dk-14-0-slides': { yt: 'RUqGlWr5LBA', credit: "NetworkChuck — 18 Weird and Wonderful ways I use Docker", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/14-moi-viec/14-01-slide-chuong-14-14b0d20f.mp4' }, defaultVideoTrack: 'VI'},
    'dk-14-1-cong-cu-khong-cai': { yt: 'Iz7HkvitqQE', credit: "Pablo's Spot — Productivity with Containers - AWS Command Line Interface using Docker Container", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/14-moi-viec/14-02-cong-cu-khong-cai-32b57466.mp4' }, defaultVideoTrack: 'VI'},
    'dk-14-2-kho-du-lieu-mot-lenh': { yt: 'Hs9Fh1fr5s8', credit: "Caleb Curry — Run Postgres in a Docker Container (Easiest PostgreSQL Setup)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/14-moi-viec/14-03-kho-du-lieu-mot-lenh-9a77b1f5.mp4' }, defaultVideoTrack: 'VI'},
    'dk-14-3-tu-host': { yt: 'AjWonyr8nxI', credit: "Christian Lempa — Caddy: Everyone Says It’s the EASIEST… I Tested It", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/14-moi-viec/14-04-tu-host-c6f6d86d.mp4' }, defaultVideoTrack: 'VI'},
    'dk-14-4-gpu-ai': { yt: '4YA1n2zs6XA', credit: "Techno Tim — Run AI Models with Docker - No Setup, No Headaches", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/14-moi-viec/14-05-gpu-ai-24b24323.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 15 — Nâng cao: build, bảo mật & vượt khỏi một máy ── */
    'dk-15-0-slides': { yt: 'V4f_sHTzvCI', credit: "Bret Fisher — Docker Production Best Practices from Bret Fisher at DockerCon", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/15-nang-cao/15-01-slide-chuong-15-faae2d3f.mp4' }, defaultVideoTrack: 'VI'},
    'dk-15-1-buildx-bake': { yt: '99QLREnqL7A', credit: "Bret Fisher — Docker Build the best way with Docker Bake", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/15-nang-cao/15-02-buildx-bake-059412ba.mp4' }, defaultVideoTrack: 'VI'},
    'dk-15-2-rootless-podman': { yt: 'jeTKgAEyhsA', credit: "The Linux Foundation — Rootless Containers from Scratch - Liz Rice, Aqua Security", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/15-nang-cao/15-03-rootless-podman-23442329.mp4' }, defaultVideoTrack: 'VI'},
    'dk-15-3-swarm': { yt: '_YsPt7dIvqU', credit: "Christian Lempa — Docker Swarm Mode: EASY Tutorial", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/15-nang-cao/15-04-swarm-4c2632ac.mp4' }, defaultVideoTrack: 'VI'},
    'dk-15-4-kubernetes': { yt: 'ZW_ONm4-WdM', credit: "Christian Lempa — From Docker to Kubernetes with ease! // Helm + Kompose Tutorial", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/15-nang-cao/15-05-kubernetes-791676bb.mp4' }, defaultVideoTrack: 'VI'},

    /* ── Chương 16 — Dự án cuối khoá: đóng gói và đưa một ứng dụng thật lên production ── */
    'dk-16-0-slides': { yt: 'lEcULR30-GM', credit: "freeCodeCamp.org — Master Full-Stack Docker & CI/CD – Build a Production-Ready Pipeline", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/16-du-an-cuoi-khoa/16-01-slide-chuong-16-79c34010.mp4' }, defaultVideoTrack: 'VI'},
    'dk-16-1-dong-goi': { yt: 'Zgx0o8QjJk4', credit: "Bret Fisher — Docker and Node.js Best Practices from Bret Fisher at DockerCon", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/16-du-an-cuoi-khoa/16-02-dong-goi-9d365c4d.mp4' }, defaultVideoTrack: 'VI'},
    'dk-16-2-compose-dev-prod': { yt: 'T--X3v2pwtU', credit: "Nick Janetakis — Best Practices Around Production Ready Web Apps with Docker Compose", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/16-du-an-cuoi-khoa/16-03-compose-dev-prod-dc3eba8b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-16-3-ci-ghcr-deploy': { yt: '-NH8Urs4ST0', credit: "Nick Janetakis — Build Git Tagged Multi-Arch Docker Images with GitHub Actions", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/16-du-an-cuoi-khoa/16-04-ci-ghcr-deploy-e674829b.mp4' }, defaultVideoTrack: 'VI'},
    'dk-16-4-van-hanh-su-co': { yt: 'Kr-3WKA1_fI', credit: "Danie van der Merwe — Docker Punching Holes Through Your VPS Firewall? This Is How I Solved It", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/docker/16-du-an-cuoi-khoa/16-05-van-hanh-su-co-b8f09817.mp4' }, defaultVideoTrack: 'VI'},
  },
};
