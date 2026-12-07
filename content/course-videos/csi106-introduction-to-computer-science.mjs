/**
 * Curated YouTube track for CSI106 — Introduction to Computer Science.
 * Mọi id đã xác minh sống + nhúng được bằng: node scripts/yt-check.mjs <id>
 *   node scripts/verify-youtube-videos.mjs --file ./content/course-videos/csi106-introduction-to-computer-science.mjs
 */
export default {
  courseSlug: 'csi106-introduction-to-computer-science',
  defaultVideoTrack: 'YT',
  lessons: {
    // Giới thiệu môn học
    "csi106-0-0-tai-lieu": { yt: "d86ws7mQYIg", credit: "Branch Education — How does Computer Hardware Work?  💻🛠🔬  [3D Animated Teardown]" },
    "csi106-0-1-overview": { yt: "O5nskjZ_GoI", credit: "CrashCourse — Early Computing: Crash Course Computer Science #1", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/00-gioi-thieu-mon-hoc/00-01-bat-dau-tai-day-csi106-49e42648.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 1 — Tổ chức máy tính
    "csi106-1-0a-slides-von-neumann-cpu": { yt: "16zrEPOsIcI", credit: "Branch Education — The Engineering that Runs the Digital World 🛠️⚙️💻 How do CPUs Work?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/01-to-chuc-may-tinh/01-01-slide-von-neumann-the-he-cpu-8565325b.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-1-0b-slides-bo-nho-vao-ra": { yt: "7J7X7aZvMXQ", credit: "Branch Education — How does Computer Memory Work? 💻🛠", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/01-to-chuc-may-tinh/01-02-slide-bo-nho-vao-ra-kien-truc-011030f7.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-1-1-computer-organization": { yt: "Ml3-kVYLNr8", credit: "Computerphile — Von Neumann Architecture - Computerphile", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/01-to-chuc-may-tinh/01-03-to-chuc-may-tinh-von-neumann-5bf8b936.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-1-2-cpu-memory-io": { yt: "SAk-6gVkio0", credit: "Computerphile — How CPU Memory & Caches Work - Computerphile", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/01-to-chuc-may-tinh/01-04-cpu-bo-nho-vao-ra-kien-truc-d7abed64.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 2 — Hệ đếm
    "csi106-2-0-slides-he-dem-chuyen-co-so": { yt: "FFDMzbrEXaE", credit: "The Organic Chemistry Tutor — Number Systems Introduction - Decimal, Binary, Octal & Hexadecimal", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/02-he-dem/02-01-slide-he-dem-chuyen-co-so-fc14734f.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-2-1-number-systems": { yt: "M6c6Xw5mt90", credit: "Gate Smashers — Lec-2: Convert Decimal to Any Other Base(Binary, Octal, Hex etc) | Number System", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/02-he-dem/02-02-he-dem-chuyen-co-so-353a8c39.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 3 — Lưu trữ & thao tác dữ liệu
    "csi106-3-0a-slides-luu-tru-du-lieu": { yt: "1GSjbWt0c9M", credit: "CrashCourse — Representing Numbers and Letters with Binary: Crash Course Computer Science #4", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/03-luu-tru-thao-tac-du-lieu/03-01-slide-luu-tru-du-lieu-a7b7bf0e.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-3-0b-slides-phep-logic-dich-bit": { yt: "4JgtUf5ThqY", credit: "Christopher Lum — Bit Shifting, Bit Masking, and Bit Manipulation", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/03-luu-tru-thao-tac-du-lieu/03-02-slide-phep-logic-dich-bit-37078d21.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-3-1-storing-numbers": { yt: "PZRI1IfStY0", credit: "Computerphile — Floating Point Numbers - Computerphile", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/03-luu-tru-thao-tac-du-lieu/03-03-luu-so-nguyen-so-thuc-e7990c66.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-3-2-text-media-operations": { yt: "Kv1Hiv3ox8I", credit: "Branch Education — How are Images Compressed?  [46MB ↘↘ 4.07MB] JPEG In Depth", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/03-luu-tru-thao-tac-du-lieu/03-04-luu-chu-media-phep-tren-du-lieu-6016e2bb.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 4 — Mạng & Internet
    "csi106-4-0-slides-mang-tcp-ip": { yt: "3kfO61Mensg", credit: "NetworkChuck — REAL LIFE example!! (TCP/IP and OSI layers) // FREE CCNA // EP 4", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/04-mang-internet/04-01-slide-mang-tcp-ip-b4860f3a.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-4-1-networks-internet": { yt: "3QhU9jd03a0", credit: "CrashCourse — Computer Networks: Crash Course Computer Science #28", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/04-mang-internet/04-02-mang-may-tinh-internet-e8c57314.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 5 — Hệ điều hành
    "csi106-5-0-slides-he-dieu-hanh": { yt: "26QPDBe-NB8", credit: "CrashCourse — Operating Systems: Crash Course Computer Science #18", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/05-he-dieu-hanh/05-01-slide-he-dieu-hanh-6b486724.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-5-1-operating-system": { yt: "ZmPIxfCggFw", credit: "Core Dumped — The Question Nobody Ever Explains: Where Does the Kernel End?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/05-he-dieu-hanh/05-02-he-dieu-hanh-thanh-phan-fe1acca1.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 6 — Thuật toán
    "csi106-6-0-slides-thuat-toan-tim-kiem": { yt: "HKjx3IPbrYg", credit: "Great Learning — Introduction to Programming and Algorithms | Flowcharts and Pseudocodes | Great Learning", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/06-thuat-toan/06-01-slide-thuat-toan-tim-kiem-57c5af71.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-6-1-algorithms": { yt: "rL8X2mlNHPM", credit: "CrashCourse — Intro to Algorithms: Crash Course Computer Science #13", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/06-thuat-toan/06-02-thuat-toan-cau-truc-tim-kiem-cb74bdf1.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 7 — Lập trình
    "csi106-7-0-slides-dich-chuong-trinh-paradigm": { yt: "4iXDDLwpq7o", credit: "MrBrownCS — How Compilers Work (The 4 Stages of Compilation)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/07-lap-trinh/07-01-slide-dich-chuong-trinh-paradigm-abc92cd3.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-7-1-programming": { yt: "FYFlRFXlDj8", credit: "Daniel Blagy — Programming Paradigms (Imperative vs Declarative, Procedural, OOP, Functional)", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/07-lap-trinh/07-02-lap-trinh-dich-mo-thuc-a933bd44.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 8 — Công nghệ phần mềm
    "csi106-8-0-slides-vong-doi-phan-mem": { yt: "SaCYkPD4_K0", credit: "AltexSoft — Software Development Life Cycle: Explained", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/08-cong-nghe-phan-mem/08-01-slide-vong-doi-phan-mem-ebc0ddc6.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-8-1-software-engineering": { yt: "T0TynxN77oY", credit: "Gate Smashers — Types of Testing in Software Engineering | Levels of Testing", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/08-cong-nghe-phan-mem/08-02-cong-nghe-phan-mem-0b88ca5f.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 9 — Cấu trúc dữ liệu
    "csi106-9-0a-slides-mang-record": { yt: "njTh_OwMljA", credit: "HackerRank — Data Structures: Linked Lists", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/09-cau-truc-du-lieu/09-01-slide-mang-record-68019d2d.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-9-0b-slides-danh-sach-lien-ket-stack-queue": { yt: "wjI1WNcIntg", credit: "HackerRank — Data Structures: Stacks and Queues", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/09-cau-truc-du-lieu/09-02-slide-stack-queue-cay-do-thi-70dfe90f.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-9-1-data-structures": { yt: "DuDz6B4cqVc", credit: "CrashCourse — Data Structures: Crash Course Computer Science #14", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/09-cau-truc-du-lieu/09-03-cau-truc-du-lieu-adt-ada362f1.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 10 — Cấu trúc tệp
    "csi106-10-0-slides-cau-truc-tep": { yt: "KN8YgJnShPM", credit: "CrashCourse — Files & File Systems: Crash Course Computer Science #20", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/10-cau-truc-tep/10-01-slide-cau-truc-tep-56868f74.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-10-1-file-structure": { yt: "YcypY-STZMU", credit: "All About GATE Exam — Ordered File Organization | Hash Based File Organization | DBMS Session 47", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/10-cau-truc-tep/10-02-cau-truc-tep-phuong-phap-truy-cap-5352265b.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 11 — Cơ sở dữ liệu
    "csi106-11-0a-slides-csdl-mo-hinh-quan-he": { yt: "w1E1VXSSKSA", credit: "Coursera — Relational Model Concepts - Databases and SQL for Data Science by IBM #11", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/11-co-so-du-lieu/11-01-slide-csdl-mo-hinh-quan-he-900802ab.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-11-0b-slides-phep-toan-quan-he-thiet-ke": { yt: "GFQaEYEc8_8", credit: "Decomplexify — Learn Database Normalization - 1NF, 2NF, 3NF, 4NF, 5NF", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/11-co-so-du-lieu/11-02-slide-phep-toan-thiet-ke-886c767d.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-11-1-database": { yt: "OqjJjpjDRLc", credit: "IBM Technology — What is a Relational Database?", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/11-co-so-du-lieu/11-03-co-so-du-lieu-mo-hinh-quan-he-7360a915.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 12 — An toàn & đạo đức
    "csi106-12-0-slides-an-toan-dao-duc": { yt: "bPVaOlJ6ln0", credit: "CrashCourse — Cybersecurity: Crash Course Computer Science #31", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/12-an-toan-dao-duc/12-01-slide-an-toan-dao-duc-d6ae41d1.mp4' }, defaultVideoTrack: 'VI'},
    "csi106-12-1-security-ethics": { yt: "jhXCTbFnK8o", credit: "CrashCourse — Cryptography: Crash Course Computer Science #33", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/12-an-toan-dao-duc/12-02-an-toan-mat-ma-dao-duc-nghe-1a5f3ff2.mp4' }, defaultVideoTrack: 'VI'},

    // Chương 13 — Nhập môn AI
    "csi106-13-1-intro-ai": { yt: "z-EtmaFJieY", credit: "CrashCourse — Machine Learning & Artificial Intelligence: Crash Course Computer Science #34", vi: { url: 'https://media.cuongthai.com/videos/bai-giang/csi106-introduction-to-computer-science/13-nhap-mon-ai/13-01-cai-nhin-dau-tien-ve-ai-817443a2.mp4' }, defaultVideoTrack: 'VI'},
  },
};
