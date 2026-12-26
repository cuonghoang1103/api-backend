/**
 * PRO192 — Object-Oriented Programming (Lập trình hướng đối tượng, Java). Kỳ 2.
 * Bám syllabus FPTU (9 CLO, Java + NetBeans) + giáo trình Core Java (Horstmann)
 * + chương nâng cao. Tiên quyết: PRF192.
 * Song ngữ EN/VN realtime (khối .ml-en / .ml-vi, tiêu đề EN|||VI).
 * Code Java dùng <pre> + .tok-* + .out; sơ đồ .lz-map/.lz-flow/.lz-stack.
 * Luyện code → CodeLab track java-core; cài đặt JDK/NetBeans → Exp Hub.
 * Seed: node scripts/academy-seed-course.mjs --file ./content/academy/PRO192.mjs --apply
 */
// 📑 Bài học theo từng slide, 🧪 bài thực hành chương và quiz viết lại/mới nằm trong ./pro192/*.mjs
// (SINH bởi flm-nguon/PRO192/gen/gen.mjs — sửa nguồn ở đó rồi chạy lại, đừng sửa tay các module).
import sec0 from './pro192/sec0.mjs';
import khoiDong, { themChiDuong } from './pro192/khoi-dong.mjs';
import ch1 from './pro192/ch1.mjs';
import ch2 from './pro192/ch2.mjs';
import ch3 from './pro192/ch3.mjs';
import ch4 from './pro192/ch4.mjs';
import ch5 from './pro192/ch5.mjs';
import ch6 from './pro192/ch6.mjs';
import ch7 from './pro192/ch7.mjs';
import ch8 from './pro192/ch8.mjs';
import ch9 from './pro192/ch9.mjs';
import l211 from './pro192/lab211.mjs';
import pt1 from './pro192/pt1.mjs';
import pt2 from './pro192/pt2.mjs';
import adv2 from './pro192/adv2.mjs';
import { QL_n1, QL_n2 } from './pro192/quiz-nang-cao.mjs';
import fe from './pro192/fe.mjs';
import cs from './pro192/chuyen-sau.mjs';
import da from './pro192/du-an.mjs';

export default {
  semester: { code: 'KY2', name: 'Kỳ 2', ordinal: 2 },
  course: {
    courseCode: 'PRO192',
    thumbnailUrl: 'https://media.cuongthai.com/images/academy-covers/v3-2012/PRO192.webp',
    slug: 'object-oriented-programming',
    title: 'Object-Oriented Programming',
    level: 'BEGINNER',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    syncOrder: true,
    pruneSections: true,
    shortDescription: 'Think in objects, not just steps: Java classes, the four OOP pillars (encapsulation, inheritance, polymorphism, abstraction), interfaces, exceptions, collections and file I/O — the leap from PRF192 to real software.|||Tư duy bằng đối tượng, không chỉ các bước: lớp Java, bốn trụ cột OOP (đóng gói, kế thừa, đa hình, trừu tượng), interface, ngoại lệ, collections và tệp — bước nhảy từ PRF192 tới phần mềm thật.',
    description: 'Môn lập trình thứ hai của ngành, chuyển từ tư duy thủ tục (C, PRF192) sang hướng đối tượng với Java. Học cách mô hình bài toán thành các lớp và đối tượng, áp dụng bốn trụ cột OOP, xử lý ngoại lệ, dùng collections và đọc/ghi tệp. Tiên quyết: PRF192.',
    whatYouLearn: 'Tư duy hướng đối tượng; cú pháp Java; định nghĩa lớp/đối tượng/constructor; đóng gói, kế thừa, đa hình, trừu tượng; abstract class & interface; xử lý ngoại lệ (try/catch); mảng đối tượng & chương trình hoàn chỉnh; Java Collections (List/Set/Map); luồng & đọc/ghi tệp.',
    requirements: 'Tiên quyết: đạt PRF192 (vững hàm, mảng, con trỏ trong C). Cần cài JDK (Java 8+) và NetBeans.',
    documentsNote: 'Giáo trình: Core Java Vol 1 & 2 (Cay Horstmann) · Java 8 Specification (Oracle) · học liệu OOP using Java do FU biên soạn. Công cụ: JDK 8+, NetBeans. Kèm file syllabus gốc PRO192.pdf.',
  },
  sections: [
    /* ══════════════════ 📚 TÀI LIỆU THAM KHẢO ══════════════════ */
    {
      title: '📚 Course materials & references|||📚 Tài liệu tham khảo',
      description: 'Sách chính Core Java, Java 8 Spec, học liệu FU trên FLM; công cụ JDK/NetBeans; lộ trình tự học.',
      lessons: [
        {
          title: '📚 Course materials & references|||📚 Tài liệu tham khảo môn học',
          slug: 'pro192-tai-lieu-tham-khao',
          type: 'DOCUMENT',
          isFreePreview: true,
          description: 'Sách chính Core Java (Horstmann) + Java 8 Spec + học liệu FU trên FLM, công cụ JDK/NetBeans, luyện code & lộ trình tự học.',
          content: `
<div class="ml-en">
<span class="eyebrow">PRO192 · 📚 Reference hub</span>
<h2>Course materials &amp; references</h2>
<p class="lead">Everything for Object-Oriented Programming in Java — one place. The official FPTU textbook and lecture slides live on <strong>FLM</strong>; below are the main book, the language spec, and free, legal resources.</p>
<h3>📘 Main textbook (syllabus)</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Core Java Volume 1 &amp; 2 — Cay Horstmann (Pearson, 11th ed.)</div><div class="lz-ld">The definitive practical Java reference and the syllabus's main book. Volume 1 covers everything in this course; Volume 2 goes further (I/O, streams).</div></div>
  <div class="lz-layer"><div class="lz-lt">The Java Language Specification, Java SE 8 (Oracle)</div><div class="lz-ld">The authoritative rule book. This subject targets <strong>Java 8</strong> — check syntax here when in doubt.</div></div>
  <div class="lz-layer"><div class="lz-lt">FU "OOP using Java" materials</div><div class="lz-ld">The course-aligned learning resource, on FLM.</div></div>
</div>
<h3>🌐 Free official / legal resources</h3>
<ul>
<li><a href="https://flm.fpt.edu.vn" target="_blank" rel="noopener">FLM (flm.fpt.edu.vn)</a> — official PRO192 syllabus, slides &amp; textbook (log in with your FPTU account).</li>
<li><a href="https://dev.java/learn/" target="_blank" rel="noopener">dev.java — Learn Java</a> — Oracle's official tutorials.</li>
<li><a href="https://docs.oracle.com/javase/8/docs/api/" target="_blank" rel="noopener">Java 8 API documentation</a> — every class and method (String, ArrayList, HashMap…).</li>
</ul>
<h3>🛠️ Tools you need</h3>
<ul>
<li><a href="https://www.oracle.com/java/technologies/downloads/" target="_blank" rel="noopener">JDK (Java Development Kit) 8+</a> — the compiler (<code>javac</code>) and runtime (<code>java</code>).</li>
<li><a href="https://netbeans.apache.org/" target="_blank" rel="noopener">Apache NetBeans</a> — the IDE this course uses (build/run/debug built in).</li>
</ul>
<h3>▶️ YouTube</h3>
<ul>
<li><a href="https://www.youtube.com/@coding.with.john" target="_blank" rel="noopener">Coding with John</a> — short, clear Java/OOP explanations.</li>
<li><a href="https://www.youtube.com/@BroCodez" target="_blank" rel="noopener">Bro Code — Java</a> — full beginner Java course.</li>
</ul>
<div class="callout"><span class="badge">Self-study path</span>
<ol>
<li><strong>Foundation (exam core)</strong> — install JDK + NetBeans, then Java syntax, classes &amp; the four OOP pillars.</li>
<li><strong>Practice at the keyboard</strong> — retype every example and run it; 40% of the grade is you writing working Java.</li>
<li><strong>Go deeper</strong> — abstract classes &amp; interfaces, exceptions, object arrays, collections, file I/O.</li>
<li><strong>Job-ready</strong> — build one complete menu-driven program (entity + manager + file save) end to end.</li>
</ol></div>
</div>
<div class="ml-vi">
<span class="eyebrow">PRO192 · 📚 Trung tâm tài liệu</span>
<h2>Tài liệu tham khảo môn học</h2>
<p class="lead">Mọi thứ để học Lập trình hướng đối tượng bằng Java — gom về một chỗ. Giáo trình &amp; slide chính thức của FPTU nằm trên <strong>FLM</strong>; bên dưới là sách chính, bản đặc tả ngôn ngữ, và nguồn miễn phí hợp pháp.</p>
<h3>📘 Sách chính (theo syllabus)</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Core Java Volume 1 &amp; 2 — Cay Horstmann (Pearson, bản 11)</div><div class="lz-ld">Tài liệu Java thực hành chuẩn mực và là sách chính của syllabus. Volume 1 phủ toàn bộ môn này; Volume 2 đi xa hơn (I/O, stream).</div></div>
  <div class="lz-layer"><div class="lz-lt">The Java Language Specification, Java SE 8 (Oracle)</div><div class="lz-ld">Cuốn luật gốc. Môn này nhắm <strong>Java 8</strong> — nghi ngờ cú pháp thì tra ở đây.</div></div>
  <div class="lz-layer"><div class="lz-lt">Học liệu "OOP using Java" của FU</div><div class="lz-ld">Tài nguyên học bám sát môn, trên FLM.</div></div>
</div>
<h3>🌐 Tài liệu chính thức / miễn phí</h3>
<ul>
<li><a href="https://flm.fpt.edu.vn" target="_blank" rel="noopener">FLM (flm.fpt.edu.vn)</a> — syllabus, slide &amp; giáo trình PRO192 chính thức (đăng nhập tài khoản FPTU).</li>
<li><a href="https://dev.java/learn/" target="_blank" rel="noopener">dev.java — Learn Java</a> — hướng dẫn chính thức của Oracle.</li>
<li><a href="https://docs.oracle.com/javase/8/docs/api/" target="_blank" rel="noopener">Tài liệu API Java 8</a> — mọi lớp &amp; phương thức (String, ArrayList, HashMap…).</li>
</ul>
<h3>🛠️ Công cụ bạn cần</h3>
<ul>
<li><a href="https://www.oracle.com/java/technologies/downloads/" target="_blank" rel="noopener">JDK (Java Development Kit) 8+</a> — trình biên dịch (<code>javac</code>) và runtime (<code>java</code>).</li>
<li><a href="https://netbeans.apache.org/" target="_blank" rel="noopener">Apache NetBeans</a> — IDE mà môn này dùng (build/run/debug tích hợp).</li>
</ul>
<h3>▶️ YouTube</h3>
<ul>
<li><a href="https://www.youtube.com/@coding.with.john" target="_blank" rel="noopener">Coding with John</a> — giải thích Java/OOP ngắn gọn, rõ.</li>
<li><a href="https://www.youtube.com/@BroCodez" target="_blank" rel="noopener">Bro Code — Java</a> — khoá Java cho người mới đầy đủ.</li>
</ul>
<div class="callout"><span class="badge">Lộ trình tự học</span>
<ol>
<li><strong>Nền (lõi thi)</strong> — cài JDK + NetBeans, rồi cú pháp Java, lớp &amp; bốn trụ cột OOP.</li>
<li><strong>Luyện ở bàn phím</strong> — gõ lại mọi ví dụ và chạy; 40% điểm là bạn viết Java chạy được.</li>
<li><strong>Đào sâu</strong> — abstract class &amp; interface, ngoại lệ, mảng đối tượng, collections, đọc/ghi tệp.</li>
<li><strong>Sẵn sàng đi làm</strong> — làm trọn một chương trình theo menu (entity + lớp quản lý + lưu tệp) đầu-cuối.</li>
</ol></div>
</div>`,
        },
      ],
    },
    /* ══════════════════ MỤC 0 — GIỚI THIỆU & HƯỚNG DẪN HỌC ══════════════════ */
    {
      title: 'Section 0 — Introduction & Study Guide|||Mục 0 — Giới thiệu môn học & Hướng dẫn học',
      description: 'Đọc trước tiên: môn học là gì, học ra sao, điều kiện qua môn, lộ trình và công cụ.',
      lessons: [
        /* 🧭 Bài nền tảng bổ sung — ./pro192/sec0.mjs */
        /* + nhánh JDK 21 + VS Code (ngay sau bài cài) và "Java từ số 0" (cuối nhóm) — ./pro192/khoi-dong.mjs */
        ...sec0.extrasStart.flatMap((b) => (b.slug === 'pro192-cai-moi-truong' ? [themChiDuong(b), khoiDong.nhanhSpring] : [b])),
        khoiDong.tuSo0,
        khoiDong.tuSo0Quiz,
        /* 📑 Học theo từng slide (pro2 1–1) — ./pro192/sec0.mjs */
        ...sec0.slides,
        {
          title: '0.1 — About PRO192 & the course map|||0.1 — Giới thiệu PRO192 & bản đồ môn học',
          slug: 'pro192-gioi-thieu',
          type: 'VIDEO',
          isFreePreview: true,
          description: 'Từ lập trình thủ tục sang hướng đối tượng, và bản đồ toàn bộ môn học.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1</span>
<h2>About PRO192 — Object-Oriented Programming</h2>
<p class="lead">In PRF192 you learned to give a computer step-by-step instructions in C. PRO192 teaches a new way to <strong>think</strong>: instead of a long list of steps, you model your problem as a set of <strong>objects</strong> that hold their own data and know how to behave. This is <strong>object-oriented programming (OOP)</strong>, and the language is <strong>Java</strong>.</p>
<p>Why the shift? Real programs get huge. Procedural code becomes a tangle when data and the functions that touch it drift apart. OOP keeps related data and behavior <em>together</em> in objects, making big programs easier to build, reuse and maintain. Almost every large system — Android apps, banking backends, enterprise software — is object-oriented.</p>
<h3>Course map — from Java basics to real OOP</h3>
<div class="lz-map">
  <div class="lz-stage">Getting into Java</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">OO thinking &amp; Java basics</div><div class="lz-nsub">Why objects · Java syntax vs C</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Classes &amp; Objects</div><div class="lz-nsub">Fields · methods · constructors</div></div></div>
  <div class="lz-stage">The four pillars of OOP</div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Encapsulation &amp; Abstraction</div><div class="lz-nsub">Hide data · expose a clean interface</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">Inheritance &amp; Polymorphism</div><div class="lz-nsub">Reuse &amp; one interface, many forms</div></div></div>
  <div class="lz-node"><div class="lz-badge">5</div><div class="lz-nbody"><div class="lz-ntitle">Abstract classes &amp; Interfaces</div><div class="lz-nsub">Contracts for behavior</div></div></div>
  <div class="lz-stage">Robust, complete programs</div>
  <div class="lz-node"><div class="lz-badge">6</div><div class="lz-nbody"><div class="lz-ntitle">Exception handling</div><div class="lz-nsub">try / catch · fail gracefully</div></div></div>
  <div class="lz-node"><div class="lz-badge">7</div><div class="lz-nbody"><div class="lz-ntitle">Arrays of objects</div><div class="lz-nsub">A complete management program</div></div></div>
  <div class="lz-node"><div class="lz-badge">8</div><div class="lz-nbody"><div class="lz-ntitle">Java Collections</div><div class="lz-nsub">List · Set · Map</div></div></div>
  <div class="lz-node"><div class="lz-badge">9</div><div class="lz-nbody"><div class="lz-ntitle">Streams &amp; File I/O</div><div class="lz-nsub">Read/write data to files</div></div></div>
  <div class="lz-stage">Advanced · beyond the syllabus</div>
  <div class="lz-node"><div class="lz-badge">★</div><div class="lz-nbody"><div class="lz-ntitle">Generics &amp; lambdas · design principles (SOLID)</div><div class="lz-nsub">Toward professional Java</div></div></div>
</div>
<p>PRO192 is the prerequisite mindset for <span class="badge">LAB211</span>, <span class="badge">PRJ301</span> (Java web) and every later software course. Where PRF192 made you a programmer, PRO192 makes you a <em>software designer</em>.</p>
<div class="callout ok">OOP clicks through practice, not reading. For every concept, write a small class and run it. The examples here are short on purpose — retype them in NetBeans and experiment.</div>
<a class="link-card exphub" href="/exp-hub/pro192-cai-dat-java-netbeans?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Set up Java (JDK) &amp; NetBeans</span><span class="lc-sub">Install guide with official download links — on Exp Hub.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1</span>
<h2>Giới thiệu PRO192 — Lập trình hướng đối tượng</h2>
<p class="lead">Ở PRF192 bạn học ra lệnh cho máy tính từng bước bằng C. PRO192 dạy một cách <strong>tư duy</strong> mới: thay vì một danh sách bước dài, bạn mô hình bài toán thành một tập <strong>đối tượng (object)</strong> tự giữ dữ liệu của mình và biết cách hành xử. Đây là <strong>lập trình hướng đối tượng (OOP)</strong>, và ngôn ngữ là <strong>Java</strong>.</p>
<p>Vì sao chuyển? Chương trình thật rất lớn. Code thủ tục thành mớ bòng bong khi dữ liệu và các hàm động tới nó tách rời nhau. OOP giữ dữ liệu và hành vi liên quan <em>ở cùng nhau</em> trong đối tượng, làm chương trình lớn dễ xây, tái dùng và bảo trì hơn. Gần như mọi hệ thống lớn — app Android, backend ngân hàng, phần mềm doanh nghiệp — đều hướng đối tượng.</p>
<h3>Bản đồ môn học — từ Java cơ bản tới OOP thật</h3>
<div class="lz-map">
  <div class="lz-stage">Bước vào Java</div>
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Tư duy OO &amp; Java cơ bản</div><div class="lz-nsub">Vì sao đối tượng · cú pháp Java vs C</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Lớp &amp; Đối tượng</div><div class="lz-nsub">Trường · phương thức · constructor</div></div></div>
  <div class="lz-stage">Bốn trụ cột của OOP</div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Đóng gói &amp; Trừu tượng</div><div class="lz-nsub">Giấu dữ liệu · lộ giao diện sạch</div></div></div>
  <div class="lz-node"><div class="lz-badge">4</div><div class="lz-nbody"><div class="lz-ntitle">Kế thừa &amp; Đa hình</div><div class="lz-nsub">Tái dùng &amp; một giao diện, nhiều hình</div></div></div>
  <div class="lz-node"><div class="lz-badge">5</div><div class="lz-nbody"><div class="lz-ntitle">Abstract class &amp; Interface</div><div class="lz-nsub">Hợp đồng cho hành vi</div></div></div>
  <div class="lz-stage">Chương trình bền, hoàn chỉnh</div>
  <div class="lz-node"><div class="lz-badge">6</div><div class="lz-nbody"><div class="lz-ntitle">Xử lý ngoại lệ</div><div class="lz-nsub">try / catch · lỗi mà không sập</div></div></div>
  <div class="lz-node"><div class="lz-badge">7</div><div class="lz-nbody"><div class="lz-ntitle">Mảng đối tượng</div><div class="lz-nsub">Một chương trình quản lý hoàn chỉnh</div></div></div>
  <div class="lz-node"><div class="lz-badge">8</div><div class="lz-nbody"><div class="lz-ntitle">Java Collections</div><div class="lz-nsub">List · Set · Map</div></div></div>
  <div class="lz-node"><div class="lz-badge">9</div><div class="lz-nbody"><div class="lz-ntitle">Luồng &amp; Đọc/ghi tệp</div><div class="lz-nsub">Đọc/ghi dữ liệu ra tệp</div></div></div>
  <div class="lz-stage">Nâng cao · ngoài giáo trình</div>
  <div class="lz-node"><div class="lz-badge">★</div><div class="lz-nbody"><div class="lz-ntitle">Generics &amp; lambda · nguyên tắc thiết kế (SOLID)</div><div class="lz-nsub">Hướng tới Java chuyên nghiệp</div></div></div>
</div>
<p>PRO192 là tư duy tiên quyết cho <span class="badge">LAB211</span>, <span class="badge">PRJ301</span> (Java web) và mọi môn phần mềm sau này. PRF192 biến bạn thành lập trình viên, PRO192 biến bạn thành <em>người thiết kế phần mềm</em>.</p>
<div class="callout ok">OOP "thấm" qua luyện tập, không phải đọc. Với mỗi khái niệm, viết một lớp nhỏ và chạy thử. Ví dụ ở đây cố tình ngắn — gõ lại trong NetBeans và thử nghiệm.</div>
<a class="link-card exphub" href="/exp-hub/pro192-cai-dat-java-netbeans?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Cài đặt Java (JDK) &amp; NetBeans</span><span class="lc-sub">Hướng dẫn cài kèm link tải chính chủ — trên Exp Hub.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
</div>
`,
        },
        {
          title: '0.2 — Passing requirements & grading|||0.2 — Điều kiện qua môn & cấu trúc điểm',
          slug: 'pro192-dieu-kien-qua-mon',
          type: 'VIDEO',
          isFreePreview: true,
          description: 'Tổng giờ, tiên quyết, điểm sàn qua môn và trọng số từng cột điểm.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2</span>
<h2>Passing requirements &amp; grading</h2>
<p class="lead">From the official PRO192 syllabus. This is a hands-on coding course — most of the grade is practical work done through the term.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Credits</span><span class="v">3</span></div>
  <div class="kv"><span class="k">Total hours</span><span class="v">150h <small>45h class + practical &amp; final exams + 104h self-study</small></span></div>
  <div class="kv"><span class="k">Prerequisite</span><span class="v">Pass PRF192</span></div>
  <div class="kv"><span class="k">Grading scale</span><span class="v">10 <small>pass when average ≥ 5.0</small></span></div>
  <div class="kv"><span class="k">Exam eligibility</span><span class="v">Attend ≥ 80% of slots</span></div>
</div>
<h3>Grade structure — the five components, exactly as the syllabus lists them</h3>
<table>
  <thead><tr><th>Component</th><th>Type</th><th>Parts</th><th>Weight</th><th>Completion</th><th>Duration</th></tr></thead>
  <tbody>
    <tr><td>Assignment</td><td>on-going</td><td>1</td><td>20%</td><td>&gt; 0</td><td>Option 1: 28 slots</td></tr>
    <tr><td>Lab</td><td>on-going</td><td>6</td><td>10%</td><td>&gt; 0</td><td>Option 1: 90&#39;/each</td></tr>
    <tr><td>Practical Exam</td><td>on-going</td><td>1</td><td>30%</td><td>&gt; 0</td><td>85&#39;</td></tr>
    <tr><td>Progress Test</td><td>on-going</td><td>2</td><td>10%</td><td>&gt; 0</td><td>Option 1: 30&#39;/each</td></tr>
    <tr><td>Final Exam</td><td>final exam</td><td>1</td><td>30%</td><td>&ge; 4</td><td>60&#39;</td></tr>
  </tbody>
</table>
<p>The Assignment, Lab and Progress-Test rows carry a second &ldquo;Option 2 (for the Constructivism approach)&rdquo; duration that the syllabus export truncates; your class runs one of the two options &mdash; confirm which in the first slot. <strong>The syllabus publishes no question count and no question type for the Progress Tests or the Final Exam</strong>, only the durations above.</p>
<div class="callout warn">Three gates, not two. (1) Attend ≥ 80% of slots to be allowed to sit the final. (2) <strong>Every on-going component has completion criterion &gt; 0</strong> — a zero on the Assignment, on any Lab, on the Practical Exam or on a Progress Test fails the subject by itself, however good the rest is. (3) Final exam ≥ <strong>4.0</strong> and weighted average ≥ <strong>5.0</strong>. Note the <strong>Practical Exam alone is 30%</strong> — you must code fluently under time pressure, and the only preparation that works is writing lots of code yourself, not reading solutions.</div>
<div class="note-ct">40% of your grade (Practical + Labs) is you writing working Java. Treat every lab seriously and build the assignment early. OOP is a skill learned at the keyboard.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2</span>
<h2>Điều kiện qua môn &amp; cấu trúc điểm</h2>
<p class="lead">Từ syllabus chính thức PRO192. Đây là môn code thực hành — phần lớn điểm là bài thực hành làm suốt kỳ.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Số tín chỉ</span><span class="v">3</span></div>
  <div class="kv"><span class="k">Tổng giờ</span><span class="v">150h <small>45h học + thi thực hành &amp; cuối kỳ + 104h tự học</small></span></div>
  <div class="kv"><span class="k">Tiên quyết</span><span class="v">Đạt PRF192</span></div>
  <div class="kv"><span class="k">Thang điểm</span><span class="v">10 <small>qua môn khi trung bình ≥ 5.0</small></span></div>
  <div class="kv"><span class="k">Điều kiện dự thi</span><span class="v">Dự ≥ 80% số buổi</span></div>
</div>
<h3>Cấu trúc điểm — năm thành phần, đúng như syllabus liệt kê</h3>
<table>
  <thead><tr><th>Thành phần</th><th>Loại</th><th>Số phần</th><th>Trọng số</th><th>Điều kiện hoàn thành</th><th>Thời lượng</th></tr></thead>
  <tbody>
    <tr><td>Assignment</td><td>on-going</td><td>1</td><td>20%</td><td>&gt; 0</td><td>Option 1: 28 slot</td></tr>
    <tr><td>Lab</td><td>on-going</td><td>6</td><td>10%</td><td>&gt; 0</td><td>Option 1: 90&#39;/bài</td></tr>
    <tr><td>Practical Exam (thi thực hành)</td><td>on-going</td><td>1</td><td>30%</td><td>&gt; 0</td><td>85&#39;</td></tr>
    <tr><td>Progress Test</td><td>on-going</td><td>2</td><td>10%</td><td>&gt; 0</td><td>Option 1: 30&#39;/bài</td></tr>
    <tr><td>Thi cuối kỳ</td><td>final exam</td><td>1</td><td>30%</td><td>&ge; 4</td><td>60&#39;</td></tr>
  </tbody>
</table>
<p>Các dòng Assignment, Lab và Progress Test còn có thời lượng &ldquo;Option 2 (cho hướng Constructivism)&rdquo; bị bản xuất syllabus cắt mất; lớp bạn chạy một trong hai phương án — hỏi rõ ngay buổi đầu. <strong>Syllabus KHÔNG công bố số câu và dạng câu hỏi</strong> cho Progress Test hay bài thi cuối, chỉ có thời lượng ở trên.</p>
<div class="callout warn">Ba cửa, không phải hai. (1) Dự ≥ 80% số slot mới được thi cuối kỳ. (2) <strong>Mọi thành phần on-going có điều kiện hoàn thành &gt; 0</strong> — một điểm 0 ở Assignment, ở một bài Lab, ở Practical Exam hay một Progress Test là tự nó đánh trượt môn, dù phần còn lại tốt tới đâu. (3) Thi cuối ≥ <strong>4,0</strong> và trung bình có trọng số ≥ <strong>5,0</strong>. Lưu ý <strong>riêng Practical Exam đã 30%</strong> — bạn phải code trôi chảy dưới áp lực thời gian, và cách luyện duy nhất hiệu quả là tự viết thật nhiều code, không phải đọc lời giải.</div>
<div class="note-ct">40% điểm (Practical + Lab) là bạn viết Java chạy được. Hãy làm mọi lab nghiêm túc và bắt đầu assignment sớm. OOP là kỹ năng học ở bàn phím.</div>
</div>
`,
        },
        {
          title: '0.3 — Learning outcomes (9 CLOs)|||0.3 — Chuẩn đầu ra (9 CLO)',
          slug: 'pro192-chuan-dau-ra',
          type: 'VIDEO',
          description: '9 kỹ năng nhà trường cam kết bạn làm được — checklist ôn thi.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3</span>
<h2>The 9 Course Learning Outcomes (CLOs)</h2>
<p class="lead">Each CLO is a concrete Java skill. They map onto the chapters and are your exam checklist.</p>
<table>
  <thead><tr><th>#</th><th>You will be able to…</th><th>Covered in</th></tr></thead>
  <tbody>
    <tr><td>CLO1</td><td>Understand OO concepts to solve problems</td><td>Ch 1</td></tr>
    <tr><td>CLO2</td><td>Write Java programs (syntax &amp; semantics)</td><td>Ch 1</td></tr>
    <tr><td>CLO5</td><td>Identify classes, objects, members &amp; relationships</td><td>Ch 2</td></tr>
    <tr><td>CLO6</td><td>Use encapsulation, inheritance, polymorphism, abstraction</td><td>Ch 3–4</td></tr>
    <tr><td>CLO7</td><td>Use abstract classes and interfaces</td><td>Ch 5</td></tr>
    <tr><td>CLO4</td><td>Use Java&#39;s exception-handling mechanism</td><td>Ch 6</td></tr>
    <tr><td>CLO8</td><td>Implement a complete program using object arrays</td><td>Ch 7</td></tr>
    <tr><td>CLO9</td><td>Use collection ADTs (list, set, map)</td><td>Ch 8</td></tr>
    <tr><td>CLO3</td><td>Use streams to read/write data</td><td>Ch 9</td></tr>
  </tbody>
</table>
<div class="note-ct">Every CLO is demonstrated by writing code. The best revision is building small programs for each — not memorizing definitions.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3</span>
<h2>9 Chuẩn đầu ra môn học (CLO)</h2>
<p class="lead">Mỗi CLO là một kỹ năng Java cụ thể. Chúng khớp với các chương và là checklist ôn thi của bạn.</p>
<table>
  <thead><tr><th>#</th><th>Bạn sẽ làm được…</th><th>Học ở</th></tr></thead>
  <tbody>
    <tr><td>CLO1</td><td>Hiểu các khái niệm OO để giải quyết vấn đề</td><td>Ch 1</td></tr>
    <tr><td>CLO2</td><td>Viết chương trình Java (cú pháp &amp; ngữ nghĩa)</td><td>Ch 1</td></tr>
    <tr><td>CLO5</td><td>Nhận diện lớp, đối tượng, thành viên &amp; quan hệ</td><td>Ch 2</td></tr>
    <tr><td>CLO6</td><td>Dùng đóng gói, kế thừa, đa hình, trừu tượng</td><td>Ch 3–4</td></tr>
    <tr><td>CLO7</td><td>Dùng abstract class và interface</td><td>Ch 5</td></tr>
    <tr><td>CLO4</td><td>Dùng cơ chế xử lý ngoại lệ của Java</td><td>Ch 6</td></tr>
    <tr><td>CLO8</td><td>Cài đặt một chương trình hoàn chỉnh dùng mảng đối tượng</td><td>Ch 7</td></tr>
    <tr><td>CLO9</td><td>Dùng các ADT collection (list, set, map)</td><td>Ch 8</td></tr>
    <tr><td>CLO3</td><td>Dùng luồng (stream) để đọc/ghi dữ liệu</td><td>Ch 9</td></tr>
  </tbody>
</table>
<div class="note-ct">Mỗi CLO được thể hiện bằng viết code. Ôn tập tốt nhất là xây chương trình nhỏ cho từng cái — không phải học thuộc định nghĩa.</div>
</div>
`,
        },
        {
          title: '0.4 — Materials, tools & how to study|||0.4 — Tài liệu, công cụ & cách học',
          slug: 'pro192-tai-lieu',
          type: 'VIDEO',
          description: 'Giáo trình Core Java, cài JDK/NetBeans và cách học OOP hiệu quả.',
          content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.4</span>
<h2>Materials, tools &amp; how to study</h2>
<h3>Textbooks</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Core Java Volume 1 &amp; 2 — Cay Horstmann</div><div class="lz-ld">The definitive practical Java reference. Volume 1 covers the fundamentals you need here.</div></div>
  <div class="lz-layer"><div class="lz-lt">Java 8 Specification (Oracle)</div><div class="lz-ld">The authoritative source when you need the exact rule.</div></div>
  <div class="lz-layer"><div class="lz-lt">FU "OOP using Java" materials</div><div class="lz-ld">The course-aligned learning resource.</div></div>
</div>
<h3>Tools you need</h3>
<ul>
  <li><strong>JDK (Java Development Kit) 8+</strong> — the compiler and runtime for Java.</li>
  <li><strong>NetBeans</strong> — the IDE the course uses; a modern editor with build/run/debug built in.</li>
</ul>
<h3>How to study OOP effectively</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Model</div><div class="lz-t">what objects?</div><div class="lz-d">nouns → classes</div></div>
  <div class="lz-step"><div class="lz-k">Code</div><div class="lz-t">write the class</div><div class="lz-d">and a main to test it</div></div>
  <div class="lz-step"><div class="lz-k">Run</div><div class="lz-t">see it work</div><div class="lz-d">debug &amp; fix</div></div>
  <div class="lz-step"><div class="lz-k">Refine</div><div class="lz-t">improve the design</div><div class="lz-d">apply the pillars</div></div>
</div>
<div class="callout ok">A useful habit: to model a problem, list the <em>nouns</em> (they become classes) and the <em>verbs</em> (they become methods). "A Student has a name and can calculate GPA" → class Student, field name, method calculateGPA().</div>
<a class="link-card exphub" href="/exp-hub/pro192-cai-dat-java-netbeans?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Install JDK &amp; NetBeans (step-by-step)</span><span class="lc-sub">Official links and first-project guide for PRO192.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-246" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice Java on CodeLab</span><span class="lc-sub">The "Java Fundamentals" track mirrors this course — code as you learn.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.4</span>
<h2>Tài liệu, công cụ &amp; cách học</h2>
<h3>Giáo trình</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Core Java Volume 1 &amp; 2 — Cay Horstmann</div><div class="lz-ld">Tài liệu Java thực hành chuẩn mực. Volume 1 phủ các phần cơ bản bạn cần ở đây.</div></div>
  <div class="lz-layer"><div class="lz-lt">Java 8 Specification (Oracle)</div><div class="lz-ld">Nguồn thẩm quyền khi bạn cần quy tắc chính xác.</div></div>
  <div class="lz-layer"><div class="lz-lt">Học liệu "OOP using Java" của FU</div><div class="lz-ld">Tài nguyên học bám sát môn.</div></div>
</div>
<h3>Công cụ bạn cần</h3>
<ul>
  <li><strong>JDK (Java Development Kit) 8+</strong> — trình biên dịch và runtime cho Java.</li>
  <li><strong>NetBeans</strong> — IDE mà môn dùng; trình soạn thảo hiện đại có build/run/debug tích hợp.</li>
</ul>
<h3>Cách học OOP hiệu quả</h3>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Mô hình</div><div class="lz-t">có đối tượng nào?</div><div class="lz-d">danh từ → lớp</div></div>
  <div class="lz-step"><div class="lz-k">Code</div><div class="lz-t">viết lớp</div><div class="lz-d">và một main để thử</div></div>
  <div class="lz-step"><div class="lz-k">Chạy</div><div class="lz-t">thấy nó hoạt động</div><div class="lz-d">debug &amp; sửa</div></div>
  <div class="lz-step"><div class="lz-k">Tinh chỉnh</div><div class="lz-t">cải thiện thiết kế</div><div class="lz-d">áp các trụ cột</div></div>
</div>
<div class="callout ok">Một thói quen hữu ích: để mô hình một bài toán, liệt kê các <em>danh từ</em> (chúng thành lớp) và các <em>động từ</em> (chúng thành phương thức). "Một Student có một tên và có thể tính GPA" → lớp Student, trường name, phương thức calculateGPA().</div>
<a class="link-card exphub" href="/exp-hub/pro192-cai-dat-java-netbeans?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Cài JDK &amp; NetBeans (từng bước)</span><span class="lc-sub">Link chính chủ và hướng dẫn project đầu tiên cho PRO192.</span></span>
  <span class="lc-cta">EXP HUB →</span>
</a>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-246" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện Java trên CodeLab</span><span class="lc-sub">Track "Java Fundamentals" phản chiếu môn này — code khi học.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 1 — TƯ DUY OO & JAVA CƠ BẢN ══════════════════ */
    {
      title: 'Chapter 1 — OO Thinking & Java Basics|||Chương 1 — Tư duy OO & Java cơ bản',
      description: 'Vì sao lập trình hướng đối tượng, và cú pháp Java khác C ra sao.',
      lessons: [
        /* 📑 Học theo từng slide (pro1 1–16, pro3 1–26, pro4 1–27, pro5 1–30, pro6 1–18) — ./pro192/ch1.mjs */
        ...ch1.slides,
        {
          title: '1.1 — Why objects? Procedural vs OO|||1.1 — Vì sao đối tượng? Thủ tục vs OO',
          slug: 'pro192-1-1-tu-duy-oo',
          type: 'VIDEO',
          description: 'Chuyển từ tư duy các bước sang tư duy đối tượng giữ dữ liệu + hành vi.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1</span>
<h2>Two ways to organize a program</h2>
<p class="lead">In C (PRF192) you thought <strong>procedurally</strong>: data in variables, and functions that act on that data — kept separate. OOP (CLO1) bundles related <em>data</em> and <em>behavior</em> together into <strong>objects</strong>, built from blueprints called <strong>classes</strong>.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Procedural (C): data and functions are separate</div><div class="lz-ld">A struct Student holds data; free functions like calcGPA(Student) act on it. As the program grows, it is easy to lose track of which function may touch which data.</div></div>
  <div class="lz-layer"><div class="lz-lt">Object-oriented (Java): data + behavior together</div><div class="lz-ld">A class Student holds both the data (name, grades) AND the methods (calculateGPA). The object owns and protects its own data.</div></div>
</div>
<h3>Class vs object</h3>
<p>A <strong>class</strong> is a blueprint; an <strong>object</strong> is a concrete thing made from it. "Student" is a class; "the student named An with GPA 3.6" is an object (an <em>instance</em>). One class, many objects.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Class</div><div class="lz-t">blueprint</div><div class="lz-d">defines fields &amp; methods</div></div>
  <div class="lz-step"><div class="lz-k">new</div><div class="lz-t">create an object</div><div class="lz-d">an instance in memory</div></div>
  <div class="lz-step"><div class="lz-k">Object</div><div class="lz-t">concrete thing</div><div class="lz-d">its own data values</div></div>
</div>
<h3>Worked example (a first object)</h3>
<pre><span class="tok-keyword">class</span> <span class="tok-type">Student</span> {
    <span class="tok-type">String</span> name;  <span class="tok-type">double</span> gpa;
    <span class="tok-function">Student</span>(<span class="tok-type">String</span> n, <span class="tok-type">double</span> g) { name = n; gpa = g; }
    <span class="tok-keyword">boolean</span> <span class="tok-function">isPassing</span>() { <span class="tok-keyword">return</span> gpa &gt;= 2.0; }   <span class="tok-comment">// behavior lives WITH the data</span>
}
<span class="tok-comment">// in main:</span>
<span class="tok-type">Student</span> an = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(an.name + <span class="tok-string">" passing? "</span> + an.<span class="tok-function">isPassing</span>());</pre>
<div class="out"><b>Output:</b> An passing? true</div>
<p>The data (name, gpa) and the behavior (isPassing) travel together as one object — the essence of OO thinking.</p>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>The four pillars are your roadmap.</b> Everything in PRO192 rests on four ideas you meet in order: <b>Encapsulation</b> (Ch3 — hide data), <b>Inheritance</b> (Ch4 — reuse), <b>Polymorphism</b> (Ch4 — one interface, many forms), and <b>Abstraction</b> (Ch3/5 — hide complexity). Every framework you will ever use (Spring, Android) is built from exactly these four — memorise the names now and each chapter clicks into place.</div>
<div class="callout ok">The mental shift: stop asking "what steps do I run?" and start asking "what things exist, what does each know, and what can each do?" Model the world as cooperating objects. This is the whole point of PRO192.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1</span>
<h2>Hai cách tổ chức một chương trình</h2>
<p class="lead">Trong C (PRF192) bạn tư duy <strong>thủ tục</strong>: dữ liệu ở biến, và hàm tác động lên dữ liệu đó — tách rời nhau. OOP (CLO1) gom <em>dữ liệu</em> và <em>hành vi</em> liên quan lại với nhau thành các <strong>đối tượng</strong>, xây từ khuôn mẫu gọi là <strong>lớp (class)</strong>.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Thủ tục (C): dữ liệu và hàm tách rời</div><div class="lz-ld">Một struct Student giữ dữ liệu; các hàm rời như calcGPA(Student) tác động lên nó. Khi chương trình lớn lên, dễ mất dấu hàm nào có thể động tới dữ liệu nào.</div></div>
  <div class="lz-layer"><div class="lz-lt">Hướng đối tượng (Java): dữ liệu + hành vi ở cùng nhau</div><div class="lz-ld">Một lớp Student giữ cả dữ liệu (name, grades) LẪN các phương thức (calculateGPA). Đối tượng sở hữu và bảo vệ dữ liệu của chính nó.</div></div>
</div>
<h3>Lớp vs đối tượng</h3>
<p>Một <strong>lớp (class)</strong> là khuôn mẫu; một <strong>đối tượng (object)</strong> là một thứ cụ thể tạo từ nó. "Student" là một lớp; "sinh viên tên An với GPA 3.6" là một đối tượng (một <em>thể hiện — instance</em>). Một lớp, nhiều đối tượng.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Lớp</div><div class="lz-t">khuôn mẫu</div><div class="lz-d">định nghĩa trường &amp; phương thức</div></div>
  <div class="lz-step"><div class="lz-k">new</div><div class="lz-t">tạo một đối tượng</div><div class="lz-d">một thể hiện trong bộ nhớ</div></div>
  <div class="lz-step"><div class="lz-k">Đối tượng</div><div class="lz-t">thứ cụ thể</div><div class="lz-d">giá trị dữ liệu riêng của nó</div></div>
</div>
<h3>Ví dụ có lời giải · Đối tượng đầu tiên</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">Student</span> {
    <span class="tok-type">String</span> name;  <span class="tok-type">double</span> gpa;
    <span class="tok-function">Student</span>(<span class="tok-type">String</span> n, <span class="tok-type">double</span> g) { name = n; gpa = g; }
    <span class="tok-keyword">boolean</span> <span class="tok-function">isPassing</span>() { <span class="tok-keyword">return</span> gpa &gt;= 2.0; }   <span class="tok-comment">// hành vi sống CÙNG dữ liệu</span>
}
<span class="tok-comment">// trong main:</span>
<span class="tok-type">Student</span> an = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(an.name + <span class="tok-string">" passing? "</span> + an.<span class="tok-function">isPassing</span>());</code></pre>
<div class="out"><b>Kết quả:</b> An passing? true</div>
<p>Dữ liệu (name, gpa) và hành vi (isPassing) đi cùng nhau như một đối tượng — cốt lõi của tư duy OO.</p>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Bốn trụ cột là bản đồ của bạn.</b> Mọi thứ trong PRO192 dựa trên bốn ý tưởng bạn gặp lần lượt: <b>Đóng gói</b> (Ch3 — giấu dữ liệu), <b>Kế thừa</b> (Ch4 — tái dùng), <b>Đa hình</b> (Ch4 — một giao diện, nhiều hình dạng), và <b>Trừu tượng</b> (Ch3/5 — giấu độ phức tạp). Mọi framework bạn từng dùng (Spring, Android) đều xây từ đúng bốn cái này — thuộc tên ngay bây giờ và mỗi chương sẽ vào đúng chỗ.</div>
<div class="callout ok">Chuyển dịch tư duy: thôi hỏi "tôi chạy các bước nào?" và bắt đầu hỏi "có những thứ gì tồn tại, mỗi thứ biết gì, và mỗi thứ làm được gì?" Mô hình thế giới thành các đối tượng hợp tác. Đây là toàn bộ mục đích của PRO192.</div>
</div>
`,
        },
        themChiDuong({
          title: '1.2 — Java syntax essentials (from C to Java)|||1.2 — Cú pháp Java cốt lõi (từ C sang Java)',
          slug: 'pro192-1-2-cu-phap-java',
          type: 'VIDEO',
          description: 'Cấu trúc một file Java, kiểu dữ liệu, in ra màn hình và khác biệt với C.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2</span>
<h2>Your first Java program</h2>
<p class="lead">Java syntax (CLO2) looks familiar after C — same operators, same if/for/while — but everything lives <strong>inside a class</strong>, and there are no pointers to manage.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Hello</span> {
    <span class="tok-keyword">public static void</span> <span class="tok-function">main</span>(<span class="tok-type">String</span>[] args) {
        <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Xin chao PRO192!"</span>);
    }
}</code></pre>
<div class="out"><b>Output:</b> Xin chao PRO192!</div>
<h3>Key differences from C</h3>
<table>
  <thead><tr><th>C</th><th>Java</th></tr></thead>
  <tbody>
    <tr><td>Functions can be free-standing</td><td>Everything is inside a class</td></tr>
    <tr><td>printf(...)</td><td>System.out.println(...)</td></tr>
    <tr><td>Pointers &amp; manual malloc/free</td><td>References; automatic garbage collection</td></tr>
    <tr><td>char arrays for text</td><td>The String class</td></tr>
    <tr><td>#include headers</td><td>import packages</td></tr>
  </tbody>
</table>
<h3>Primitive types &amp; variables</h3>
<div class="out"><span class="tok-type">int</span> age = 20;
<span class="tok-type">double</span> gpa = 3.6;
<span class="tok-type">boolean</span> passed = <span class="tok-keyword">true</span>;
<span class="tok-type">String</span> name = <span class="tok-string">"An"</span>;  <span class="tok-comment">// String is an object, not a primitive</span></pre></div>
<p>Control flow (if, switch, for, while) is nearly identical to C — your PRF192 knowledge carries straight over. The new idea is that all this code lives in methods inside classes.</p>
<div class="pitfall">Java is strongly typed and case-sensitive, and every statement ends with <code>;</code>. Unlike C, you cannot forget the class wrapper — a "loose" function will not compile. And <code>==</code> compares object references, not contents: to compare Strings, use <code>.equals()</code>.</div>
<h3>Formulas · Anatomy of a Java program &amp; how to run it</h3>
<div class="formula"><span class="lbl">Structure</span>public class Name { public static void main(String[] args) { … } }    <span class="lbl">Compile &amp; run</span>javac Name.java → Name.class ; then: java Name</div>
<h3>Worked example (loop + average)</h3>
<pre><code class="language-java"><span class="tok-keyword">int</span>[] diem = {8, 6, 9, 7};
<span class="tok-keyword">int</span> tong = 0;
<span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> d : diem) tong += d;          <span class="tok-comment">// enhanced for-loop</span>
<span class="tok-keyword">double</span> tb = (<span class="tok-keyword">double</span>) tong / diem.length;  <span class="tok-comment">// cast to avoid integer division</span>
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Tong = "</span> + tong);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Trung binh = "</span> + tb);</code></pre>
<div class="out"><b>Output:</b><br>Tong = 30<br>Trung binh = 7.5</div>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Write once, run anywhere — the JVM.</b> Unlike C (which compiles straight to machine code for one CPU), <code>javac</code> compiles Java to <em>bytecode</em> (.class), which the <b>Java Virtual Machine</b> then runs on any OS. That extra layer is why the same .class file runs on Windows, macOS and Linux unchanged — the historical reason Java conquered enterprise and Android.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-247" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice Java syntax</span><span class="lc-sub">The "Variables, Types &amp; Operators" module — run Java in your browser.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2</span>
<h2>Chương trình Java đầu tiên</h2>
<p class="lead">Cú pháp Java (CLO2) trông quen sau C — cùng toán tử, cùng if/for/while — nhưng mọi thứ nằm <strong>bên trong một lớp</strong>, và không có con trỏ để quản lý.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Hello</span> {
    <span class="tok-keyword">public static void</span> <span class="tok-function">main</span>(<span class="tok-type">String</span>[] args) {
        <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Xin chao PRO192!"</span>);
    }
}</code></pre>
<div class="out"><b>Kết quả:</b> Xin chao PRO192!</div>
<h3>Khác biệt chính so với C</h3>
<table>
  <thead><tr><th>C</th><th>Java</th></tr></thead>
  <tbody>
    <tr><td>Hàm có thể đứng độc lập</td><td>Mọi thứ nằm trong một lớp</td></tr>
    <tr><td>printf(...)</td><td>System.out.println(...)</td></tr>
    <tr><td>Con trỏ &amp; malloc/free thủ công</td><td>Tham chiếu; tự động dọn rác (garbage collection)</td></tr>
    <tr><td>Mảng char cho văn bản</td><td>Lớp String</td></tr>
    <tr><td>#include header</td><td>import package</td></tr>
  </tbody>
</table>
<h3>Kiểu nguyên thuỷ &amp; biến</h3>
<div class="out"><span class="tok-type">int</span> age = 20;
<span class="tok-type">double</span> gpa = 3.6;
<span class="tok-type">boolean</span> passed = <span class="tok-keyword">true</span>;
<span class="tok-type">String</span> name = <span class="tok-string">"An"</span>;  <span class="tok-comment">// String là đối tượng, không phải kiểu nguyên thuỷ</span></pre></div>
<p>Điều khiển luồng (if, switch, for, while) gần như y hệt C — kiến thức PRF192 của bạn dùng ngay được. Ý tưởng mới là tất cả code này nằm trong các phương thức bên trong các lớp.</p>
<div class="pitfall">Java định kiểu mạnh và phân biệt hoa/thường, và mọi câu lệnh kết thúc bằng <code>;</code>. Khác C, bạn không thể quên lớp bao — một hàm "lỏng lẻo" sẽ không biên dịch được. Và <code>==</code> so sánh tham chiếu đối tượng, không phải nội dung: để so sánh String, dùng <code>.equals()</code>.</div>
<h3>Công thức · Cấu trúc một chương trình Java &amp; cách chạy</h3>
<div class="formula"><span class="lbl">Cấu trúc</span>public class Name { public static void main(String[] args) { … } }    <span class="lbl">Biên dịch &amp; chạy</span>javac Name.java → Name.class ; rồi: java Name</div>
<h3>Ví dụ có lời giải · Vòng lặp + trung bình</h3>
<pre><code class="language-java"><span class="tok-keyword">int</span>[] diem = {8, 6, 9, 7};
<span class="tok-keyword">int</span> tong = 0;
<span class="tok-keyword">for</span> (<span class="tok-keyword">int</span> d : diem) tong += d;          <span class="tok-comment">// vòng for tăng cường</span>
<span class="tok-keyword">double</span> tb = (<span class="tok-keyword">double</span>) tong / diem.length;  <span class="tok-comment">// ép kiểu tránh chia nguyên</span>
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Tong = "</span> + tong);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Trung binh = "</span> + tb);</code></pre>
<div class="out"><b>Kết quả:</b><br>Tong = 30<br>Trung binh = 7.5</div>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Viết một lần, chạy mọi nơi — JVM.</b> Khác C (biên dịch thẳng ra mã máy cho một CPU), <code>javac</code> biên dịch Java thành <em>bytecode</em> (.class), rồi <b>Máy ảo Java (JVM)</b> chạy nó trên mọi hệ điều hành. Lớp trung gian đó là lý do cùng một file .class chạy trên Windows, macOS và Linux không đổi — lý do lịch sử khiến Java chinh phục doanh nghiệp và Android.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-247" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện cú pháp Java</span><span class="lc-sub">Module "Variables, Types &amp; Operators" — chạy Java ngay trên trình duyệt.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        }),
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch1.mjs */
        ch1.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch1.mjs */
        ...ch1.labs,
        {
          title: 'Chapter 1 Quiz|||Quiz chương 1',
          slug: 'pro192-quiz-ch1',
          type: 'QUIZ',
          description: ch1.quizDescription,
          quiz: ch1.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 2 — LỚP & ĐỐI TƯỢNG ══════════════════ */
    {
      title: 'Chapter 2 — Classes & Objects|||Chương 2 — Lớp & Đối tượng',
      description: 'Định nghĩa lớp với trường, phương thức, constructor và tạo đối tượng.',
      lessons: [
        /* 📑 Học theo từng slide (pro7 1–9, pro8 1–25) — ./pro192/ch2.mjs */
        ...ch2.slides,
        {
          title: '2.1 — Fields, methods & constructors|||2.1 — Trường, phương thức & constructor',
          slug: 'pro192-2-1-lop-doi-tuong',
          simulation: {
            url: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-2-1-lop-doi-tuong.mp4',
            poster: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-2-1-lop-doi-tuong.jpg',
            scenario: 'stack-heap',
            durationSeconds: 25,
            caption: { en: "Stack holds the reference, heap holds the object", vi: "Ngăn xếp giữ tham chiếu, vùng heap giữ đối tượng" },
          },
          type: 'VIDEO',
          description: 'Viết một lớp hoàn chỉnh và tạo đối tượng từ nó.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1</span>
<h2>Building a class</h2>
<p class="lead">A class (CLO5) has three main parts: <strong>fields</strong> (its data), <strong>methods</strong> (its behavior), and <strong>constructors</strong> (special methods that create and initialize objects).</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Student</span> {
    <span class="tok-comment">// fields — the object's data</span>
    <span class="tok-type">String</span> name;
    <span class="tok-type">double</span> gpa;

    <span class="tok-comment">// constructor — runs when you create a Student</span>
    <span class="tok-keyword">public</span> <span class="tok-function">Student</span>(<span class="tok-type">String</span> name, <span class="tok-type">double</span> gpa) {
        <span class="tok-keyword">this</span>.name = name;   <span class="tok-comment">// 'this' = the object being built</span>
        <span class="tok-keyword">this</span>.gpa = gpa;
    }

    <span class="tok-comment">// method — the object's behavior</span>
    <span class="tok-keyword">public boolean</span> <span class="tok-function">isPassing</span>() {
        <span class="tok-keyword">return</span> gpa &gt;= 2.0;
    }
}</code></pre>
<h3>Creating and using an object</h3>
<pre><code class="language-java"><span class="tok-type">Student</span> an = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(an.name);        <span class="tok-comment">// An</span>
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(an.<span class="tok-function">isPassing</span>());  <span class="tok-comment">// true</span></code></pre>
<div class="out"><b>Output:</b><br>An<br>true</div>
<p>The keyword <code>new</code> calls the constructor and creates an object in memory. <code>this</code> refers to "the current object," letting you distinguish the field <code>this.name</code> from the parameter <code>name</code>.</p>
<h3>Formulas · The class pattern</h3>
<div class="formula"><span class="lbl">Class = fields + constructor + methods</span>class C { Type field;  C(params){ this.field = …; }  ret method(){ … } }    <span class="lbl">Create an object</span>C obj = new C(args);</div>
<h3>Worked example (one class, two objects)</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">Rectangle</span> {
    <span class="tok-keyword">double</span> w, h;
    <span class="tok-function">Rectangle</span>(<span class="tok-keyword">double</span> w, <span class="tok-keyword">double</span> h) { <span class="tok-keyword">this</span>.w = w; <span class="tok-keyword">this</span>.h = h; }
    <span class="tok-keyword">double</span> <span class="tok-function">area</span>() { <span class="tok-keyword">return</span> w * h; }
}
<span class="tok-type">Rectangle</span> r1 = <span class="tok-keyword">new</span> <span class="tok-function">Rectangle</span>(3, 4);
<span class="tok-type">Rectangle</span> r2 = <span class="tok-keyword">new</span> <span class="tok-function">Rectangle</span>(5, 2);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"r1 area = "</span> + r1.<span class="tok-function">area</span>());
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"r2 area = "</span> + r2.<span class="tok-function">area</span>());</code></pre>
<div class="out"><b>Output:</b><br>r1 area = 12.0<br>r2 area = 10.0</div>
<p>One class (the blueprint), two independent objects — each keeps its own w and h.</p>
<div class="callout"><span class="badge">Syllabus CQ7.1 &amp; CQ15.1</span> <b>Constructor overloading &amp; this() — examinable.</b> Two of the syllabus's constructive questions are exactly this: CQ7.1 &ldquo;What does the <code>this</code> keyword mean?&rdquo; and CQ15.1 &ldquo;What is Overloading?&rdquo;. A class may have several constructors with different parameter lists — Java picks the one matching your arguments. A constructor can even call another with <code>this(...)</code> to avoid repetition (e.g. a no-arg constructor delegating to the full one with defaults). If you write no constructor at all, Java supplies a hidden empty "default constructor" — which quietly disappears the moment you add one of your own. Note the two meanings of <code>this</code> you must be able to separate in the exam: <code>this.field</code> (this object) and <code>this(...)</code> (another constructor of the same class, and it must be the first statement).</div>
<div class="note-ct">Objects also have relationships. A Classroom might <em>have</em> an array of Student objects (composition), or a GraduateStudent might <em>be</em> a Student (inheritance, Chapter 4). Spotting these "has-a" and "is-a" links is how you design an object model.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-249" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Build classes on CodeLab</span><span class="lc-sub">The "OOP Fundamentals" module — write your own classes &amp; objects.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1</span>
<h2>Xây một lớp</h2>
<p class="lead">Một lớp (CLO5) có ba phần chính: <strong>trường (field)</strong> (dữ liệu của nó), <strong>phương thức (method)</strong> (hành vi của nó), và <strong>constructor</strong> (phương thức đặc biệt tạo và khởi tạo đối tượng).</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Student</span> {
    <span class="tok-comment">// trường — dữ liệu của đối tượng</span>
    <span class="tok-type">String</span> name;
    <span class="tok-type">double</span> gpa;

    <span class="tok-comment">// constructor — chạy khi bạn tạo một Student</span>
    <span class="tok-keyword">public</span> <span class="tok-function">Student</span>(<span class="tok-type">String</span> name, <span class="tok-type">double</span> gpa) {
        <span class="tok-keyword">this</span>.name = name;   <span class="tok-comment">// 'this' = đối tượng đang được tạo</span>
        <span class="tok-keyword">this</span>.gpa = gpa;
    }

    <span class="tok-comment">// phương thức — hành vi của đối tượng</span>
    <span class="tok-keyword">public boolean</span> <span class="tok-function">isPassing</span>() {
        <span class="tok-keyword">return</span> gpa &gt;= 2.0;
    }
}</code></pre>
<h3>Tạo và dùng một đối tượng</h3>
<pre><code class="language-java"><span class="tok-type">Student</span> an = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(an.name);        <span class="tok-comment">// An</span>
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(an.<span class="tok-function">isPassing</span>());  <span class="tok-comment">// true</span></code></pre>
<div class="out"><b>Kết quả:</b><br>An<br>true</div>
<p>Từ khoá <code>new</code> gọi constructor và tạo một đối tượng trong bộ nhớ. <code>this</code> chỉ "đối tượng hiện tại", cho bạn phân biệt trường <code>this.name</code> với tham số <code>name</code>.</p>
<h3>Công thức · Khuôn của một lớp</h3>
<div class="formula"><span class="lbl">Lớp = trường + constructor + phương thức</span>class C { Type field;  C(params){ this.field = …; }  ret method(){ … } }    <span class="lbl">Tạo một đối tượng</span>C obj = new C(args);</div>
<h3>Ví dụ có lời giải · Một lớp, hai đối tượng</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">Rectangle</span> {
    <span class="tok-keyword">double</span> w, h;
    <span class="tok-function">Rectangle</span>(<span class="tok-keyword">double</span> w, <span class="tok-keyword">double</span> h) { <span class="tok-keyword">this</span>.w = w; <span class="tok-keyword">this</span>.h = h; }
    <span class="tok-keyword">double</span> <span class="tok-function">area</span>() { <span class="tok-keyword">return</span> w * h; }
}
<span class="tok-type">Rectangle</span> r1 = <span class="tok-keyword">new</span> <span class="tok-function">Rectangle</span>(3, 4);
<span class="tok-type">Rectangle</span> r2 = <span class="tok-keyword">new</span> <span class="tok-function">Rectangle</span>(5, 2);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"r1 area = "</span> + r1.<span class="tok-function">area</span>());
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"r2 area = "</span> + r2.<span class="tok-function">area</span>());</code></pre>
<div class="out"><b>Kết quả:</b><br>r1 area = 12.0<br>r2 area = 10.0</div>
<p>Một lớp (khuôn mẫu), hai đối tượng độc lập — mỗi cái giữ w và h riêng.</p>
<div class="callout"><span class="badge">Syllabus CQ7.1 &amp; CQ15.1</span> <b>Nạp chồng constructor &amp; this() — nằm trong phạm vi thi.</b> Hai câu hỏi kiến tạo của syllabus chính là cái này: CQ7.1 &ldquo;Từ khoá <code>this</code> nghĩa là gì?&rdquo; và CQ15.1 &ldquo;Overloading là gì?&rdquo;. Một lớp có thể có nhiều constructor với danh sách tham số khác nhau — Java chọn cái khớp đối số của bạn. Một constructor còn gọi được cái khác bằng <code>this(...)</code> để tránh lặp (vd constructor không tham số uỷ thác cho cái đầy đủ với giá trị mặc định). Nếu bạn không viết constructor nào, Java cấp một "constructor mặc định" rỗng ẩn — nó lặng lẽ biến mất ngay khi bạn thêm constructor của riêng mình. Nhớ hai nghĩa của <code>this</code> phải phân biệt được khi thi: <code>this.field</code> (đối tượng này) và <code>this(...)</code> (một constructor khác của cùng lớp, và nó phải là câu lệnh đầu tiên).</div>
<div class="note-ct">Đối tượng cũng có quan hệ. Một Classroom có thể <em>chứa (has-a)</em> một mảng đối tượng Student (kết hợp), hoặc một GraduateStudent có thể <em>là (is-a)</em> một Student (kế thừa, Chương 4). Nhận ra các liên kết "has-a" và "is-a" này là cách bạn thiết kế một mô hình đối tượng.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-249" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Xây lớp trên CodeLab</span><span class="lc-sub">Module "OOP Fundamentals" — tự viết lớp &amp; đối tượng của bạn.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch2.mjs */
        ch2.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch2.mjs */
        ...ch2.labs,
        {
          title: 'Chapter 2 Quiz|||Quiz chương 2',
          slug: 'pro192-quiz-ch2',
          type: 'QUIZ',
          description: ch2.quizDescription,
          quiz: ch2.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 3 — ĐÓNG GÓI & TRỪU TƯỢNG ══════════════════ */
    {
      title: 'Chapter 3 — Encapsulation & Abstraction|||Chương 3 — Đóng gói & Trừu tượng',
      description: 'Giấu dữ liệu bằng private + getter/setter, và lộ giao diện sạch.',
      lessons: [
        /* 📑 Học theo từng slide (pro8 26–40) — ./pro192/ch3.mjs */
        ...ch3.slides,
        {
          title: '3.1 — Encapsulation & abstraction|||3.1 — Đóng gói & trừu tượng',
          slug: 'pro192-3-1-dong-goi',
          simulation: {
            url: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-3-1-dong-goi.mp4',
            poster: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-3-1-dong-goi.jpg',
            scenario: 'oop-pillars',
            durationSeconds: 21,
            caption: { en: "Encapsulation: the field nobody outside can reach", vi: "Đóng gói: trường mà bên ngoài không với tới được" },
          },
          type: 'VIDEO',
          description: 'private, getter/setter và ý tưởng giấu chi tiết bên trong.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1</span>
<h2>Pillar 1 &amp; 2 — Encapsulation and Abstraction</h2>
<p class="lead"><strong>Encapsulation</strong> (CLO6) means hiding an object&#39;s internal data and exposing it only through controlled methods. You make fields <code>private</code>, then provide <strong>getters</strong> and <strong>setters</strong> to read and change them safely.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">BankAccount</span> {
    <span class="tok-keyword">private double</span> balance;  <span class="tok-comment">// hidden — cannot be touched directly</span>

    <span class="tok-keyword">public double</span> <span class="tok-function">getBalance</span>() { <span class="tok-keyword">return</span> balance; }

    <span class="tok-keyword">public void</span> <span class="tok-function">deposit</span>(<span class="tok-type">double</span> amount) {
        <span class="tok-keyword">if</span> (amount &gt; 0) balance += amount;  <span class="tok-comment">// validation protects the data</span>
    }
}</code></pre>
<p>Because <code>balance</code> is <code>private</code>, no outside code can set it to a negative value directly — it must go through <code>deposit()</code>, which validates. The object <strong>protects its own invariants</strong>.</p>
<h3>Access modifiers</h3>
<table>
  <thead><tr><th>Modifier</th><th>Visible to</th></tr></thead>
  <tbody>
    <tr><td>private</td><td>only this class</td></tr>
    <tr><td>(default)</td><td>the same package</td></tr>
    <tr><td>protected</td><td>package + subclasses</td></tr>
    <tr><td>public</td><td>everyone</td></tr>
  </tbody>
</table>
<h3>Abstraction</h3>
<p><strong>Abstraction</strong> is the flip side: expose <em>what</em> an object does, hide <em>how</em>. You call <code>account.deposit(100)</code> without knowing the internal logic — just like driving a car without understanding the engine.</p>
<h3>Worked example (validation in action)</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">BankAccount</span> {
    <span class="tok-keyword">private double</span> balance = 0;
    <span class="tok-keyword">public double</span> <span class="tok-function">getBalance</span>() { <span class="tok-keyword">return</span> balance; }
    <span class="tok-keyword">public void</span> <span class="tok-function">deposit</span>(<span class="tok-keyword">double</span> amt) { <span class="tok-keyword">if</span> (amt &gt; 0) balance += amt; }
}
<span class="tok-type">BankAccount</span> acc = <span class="tok-keyword">new</span> <span class="tok-function">BankAccount</span>();
acc.<span class="tok-function">deposit</span>(100);
acc.<span class="tok-function">deposit</span>(-50);   <span class="tok-comment">// rejected by the if-guard</span>
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Balance = "</span> + acc.<span class="tok-function">getBalance</span>());</code></pre>
<div class="out"><b>Output:</b> Balance = 100.0</div>
<p>The invalid −50 deposit is silently rejected — because the only way in is through <code>deposit()</code>, the balance can never go negative. That guarantee is what encapsulation buys you.</p>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Immutability — encapsulation taken further.</b> Make a field <code>private final</code> and give it no setter, and the object becomes <em>immutable</em>: its value can never change after construction (Java's <code>String</code> works exactly this way). Immutable objects are automatically thread-safe and impossible to corrupt — which is why modern design favours them for values you share widely.</div>
<div class="callout ok">Encapsulation = hide the data; abstraction = hide the complexity. Together they let you change an object&#39;s internals freely without breaking the code that uses it, as long as the public methods stay the same. This is the foundation of maintainable software.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1</span>
<h2>Trụ cột 1 &amp; 2 — Đóng gói và Trừu tượng</h2>
<p class="lead"><strong>Đóng gói (encapsulation)</strong> (CLO6) nghĩa là giấu dữ liệu bên trong của đối tượng và chỉ lộ nó qua các phương thức có kiểm soát. Bạn để trường là <code>private</code>, rồi cung cấp <strong>getter</strong> và <strong>setter</strong> để đọc và đổi chúng an toàn.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">BankAccount</span> {
    <span class="tok-keyword">private double</span> balance;  <span class="tok-comment">// giấu — không thể chạm trực tiếp</span>

    <span class="tok-keyword">public double</span> <span class="tok-function">getBalance</span>() { <span class="tok-keyword">return</span> balance; }

    <span class="tok-keyword">public void</span> <span class="tok-function">deposit</span>(<span class="tok-type">double</span> amount) {
        <span class="tok-keyword">if</span> (amount &gt; 0) balance += amount;  <span class="tok-comment">// kiểm tra bảo vệ dữ liệu</span>
    }
}</code></pre>
<p>Vì <code>balance</code> là <code>private</code>, không code ngoài nào đặt được nó thành giá trị âm trực tiếp — phải đi qua <code>deposit()</code>, nơi kiểm tra. Đối tượng <strong>bảo vệ bất biến của chính nó</strong>.</p>
<h3>Bộ điều chỉnh truy cập (access modifier)</h3>
<table>
  <thead><tr><th>Modifier</th><th>Thấy được bởi</th></tr></thead>
  <tbody>
    <tr><td>private</td><td>chỉ lớp này</td></tr>
    <tr><td>(mặc định)</td><td>cùng package</td></tr>
    <tr><td>protected</td><td>package + lớp con</td></tr>
    <tr><td>public</td><td>mọi nơi</td></tr>
  </tbody>
</table>
<h3>Trừu tượng (abstraction)</h3>
<p><strong>Trừu tượng</strong> là mặt kia: lộ <em>cái gì</em> một đối tượng làm, giấu <em>làm sao</em>. Bạn gọi <code>account.deposit(100)</code> mà không cần biết logic bên trong — như lái xe mà không cần hiểu động cơ.</p>
<h3>Ví dụ có lời giải · Kiểm tra dữ liệu tại chỗ</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">BankAccount</span> {
    <span class="tok-keyword">private double</span> balance = 0;
    <span class="tok-keyword">public double</span> <span class="tok-function">getBalance</span>() { <span class="tok-keyword">return</span> balance; }
    <span class="tok-keyword">public void</span> <span class="tok-function">deposit</span>(<span class="tok-keyword">double</span> amt) { <span class="tok-keyword">if</span> (amt &gt; 0) balance += amt; }
}
<span class="tok-type">BankAccount</span> acc = <span class="tok-keyword">new</span> <span class="tok-function">BankAccount</span>();
acc.<span class="tok-function">deposit</span>(100);
acc.<span class="tok-function">deposit</span>(-50);   <span class="tok-comment">// bị chốt if từ chối</span>
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Balance = "</span> + acc.<span class="tok-function">getBalance</span>());</code></pre>
<div class="out"><b>Kết quả:</b> Balance = 100.0</div>
<p>Lần gửi −50 không hợp lệ bị lặng lẽ từ chối — vì lối vào duy nhất là qua <code>deposit()</code>, số dư không bao giờ âm được. Đảm bảo đó chính là thứ đóng gói mang lại.</p>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Bất biến (immutability) — đóng gói đẩy xa hơn.</b> Để một trường <code>private final</code> và không cho setter, đối tượng trở nên <em>bất biến</em>: giá trị không bao giờ đổi sau khi tạo (lớp <code>String</code> của Java hoạt động đúng như vậy). Đối tượng bất biến tự động an toàn với đa luồng và không thể bị hỏng — đó là lý do thiết kế hiện đại ưa dùng chúng cho các giá trị chia sẻ rộng.</div>
<div class="callout ok">Đóng gói = giấu dữ liệu; trừu tượng = giấu độ phức tạp. Cùng nhau chúng cho bạn đổi phần bên trong của đối tượng tự do mà không phá code dùng nó, miễn là các phương thức public giữ nguyên. Đây là nền của phần mềm dễ bảo trì.</div>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch3.mjs */
        ch3.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch3.mjs */
        ...ch3.labs,
        {
          title: 'Chapter 3 Quiz|||Quiz chương 3',
          slug: 'pro192-quiz-ch3',
          type: 'QUIZ',
          description: ch3.quizDescription,
          quiz: ch3.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 4 — KẾ THỪA & ĐA HÌNH ══════════════════ */
    {
      title: 'Chapter 4 — Inheritance & Polymorphism|||Chương 4 — Kế thừa & Đa hình',
      description: 'Tái dùng code bằng kế thừa, và một giao diện nhiều hình dạng.',
      lessons: [
        /* 📑 Học theo từng slide (pro9 1–17, pro10 1–11) — ./pro192/ch4.mjs */
        ...ch4.slides,
        {
          title: '4.1 — Inheritance|||4.1 — Kế thừa',
          slug: 'pro192-4-1-ke-thua',
          type: 'VIDEO',
          description: 'extends, super, ghi đè (override) và quan hệ "is-a".',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1</span>
<h2>Pillar 3 — Inheritance</h2>
<p class="lead"><strong>Inheritance</strong> (CLO6) lets a new class reuse and extend an existing one. The child class (subclass) gets all the parent&#39;s fields and methods, then adds or changes what it needs. It models the "<strong>is-a</strong>" relationship.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Animal</span> {
    <span class="tok-type">String</span> name;
    <span class="tok-keyword">public void</span> <span class="tok-function">eat</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" is eating"</span>); }
}

<span class="tok-keyword">public class</span> <span class="tok-type">Dog</span> <span class="tok-keyword">extends</span> <span class="tok-type">Animal</span> {   <span class="tok-comment">// Dog IS-A Animal</span>
    <span class="tok-keyword">public void</span> <span class="tok-function">bark</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Woof!"</span>); }
}</code></pre>
<p>A <code>Dog</code> automatically has <code>name</code> and <code>eat()</code> from <code>Animal</code>, plus its own <code>bark()</code>. No copy-paste — reuse by extension.</p>
<h3>super and overriding</h3>
<p>A subclass can <strong>override</strong> a parent method to change its behavior, and use <code>super</code> to call the parent&#39;s version or constructor.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Cat</span> <span class="tok-keyword">extends</span> <span class="tok-type">Animal</span> {
    <span class="tok-keyword">@Override</span>
    <span class="tok-keyword">public void</span> <span class="tok-function">eat</span>() {
        <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" eats fish quietly"</span>);
    }
}</code></pre>
<div class="pitfall">Java allows only <strong>single inheritance</strong> (one parent class) — unlike C++. To combine multiple behaviors, you use interfaces (Chapter 5). Also prefer inheritance only for true "is-a" relationships; for "has-a," use composition (a field) instead.</div>
<h3>Worked example (super &amp; override)</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">Animal</span> {
    <span class="tok-type">String</span> name;
    <span class="tok-function">Animal</span>(<span class="tok-type">String</span> n) { name = n; }
    <span class="tok-keyword">void</span> <span class="tok-function">eat</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" is eating"</span>); }
}
<span class="tok-keyword">class</span> <span class="tok-type">Cat</span> <span class="tok-keyword">extends</span> <span class="tok-type">Animal</span> {
    <span class="tok-function">Cat</span>(<span class="tok-type">String</span> n) { <span class="tok-keyword">super</span>(n); }   <span class="tok-comment">// call the parent constructor</span>
    <span class="tok-keyword">@Override void</span> <span class="tok-function">eat</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" eats fish quietly"</span>); }
}
<span class="tok-comment">// in main:</span>
<span class="tok-keyword">new</span> <span class="tok-function">Animal</span>(<span class="tok-string">"Rex"</span>).<span class="tok-function">eat</span>();
<span class="tok-keyword">new</span> <span class="tok-function">Cat</span>(<span class="tok-string">"Miu"</span>).<span class="tok-function">eat</span>();</code></pre>
<div class="out"><b>Output:</b><br>Rex is eating<br>Miu eats fish quietly</div>
<div class="callout"><span class="badge">Syllabus CQ14.2</span> <b>Every class secretly extends Object.</b> If you write no <code>extends</code>, Java still makes your class inherit from <code>java.lang.Object</code> — the root of all classes. That is where <code>toString()</code>, <code>equals()</code> and <code>hashCode()</code> come from, and why you can override them on any class. The opposite of extensible is <code>final</code>: a <code>final</code> class (like String) cannot be subclassed at all. CQ14.2 asks you to define exactly these terms &mdash; <em>static, abstract, finally, public, private, protected</em> &mdash; so learn <code>final</code> in its three positions: a final class (cannot be extended), a final method (cannot be overridden), a final field (assigned once).</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-250" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice inheritance</span><span class="lc-sub">The "Inheritance, Polymorphism &amp; Interfaces" module on CodeLab.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1</span>
<h2>Trụ cột 3 — Kế thừa</h2>
<p class="lead"><strong>Kế thừa (inheritance)</strong> (CLO6) cho một lớp mới tái dùng và mở rộng một lớp có sẵn. Lớp con (subclass) nhận toàn bộ trường và phương thức của lớp cha, rồi thêm hoặc đổi thứ nó cần. Nó mô hình quan hệ "<strong>is-a</strong>".</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Animal</span> {
    <span class="tok-type">String</span> name;
    <span class="tok-keyword">public void</span> <span class="tok-function">eat</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" is eating"</span>); }
}

<span class="tok-keyword">public class</span> <span class="tok-type">Dog</span> <span class="tok-keyword">extends</span> <span class="tok-type">Animal</span> {   <span class="tok-comment">// Dog IS-A Animal</span>
    <span class="tok-keyword">public void</span> <span class="tok-function">bark</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Woof!"</span>); }
}</code></pre>
<p>Một <code>Dog</code> tự động có <code>name</code> và <code>eat()</code> từ <code>Animal</code>, cộng <code>bark()</code> riêng. Không copy-paste — tái dùng bằng mở rộng.</p>
<h3>super và ghi đè (override)</h3>
<p>Một lớp con có thể <strong>ghi đè (override)</strong> một phương thức cha để đổi hành vi, và dùng <code>super</code> để gọi phiên bản của cha hoặc constructor cha.</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Cat</span> <span class="tok-keyword">extends</span> <span class="tok-type">Animal</span> {
    <span class="tok-keyword">@Override</span>
    <span class="tok-keyword">public void</span> <span class="tok-function">eat</span>() {
        <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" eats fish quietly"</span>);
    }
}</code></pre>
<div class="pitfall">Java chỉ cho <strong>kế thừa đơn</strong> (một lớp cha) — khác C++. Để kết hợp nhiều hành vi, bạn dùng interface (Chương 5). Ngoài ra chỉ nên kế thừa cho quan hệ "is-a" thật; với "has-a", dùng kết hợp (một trường) thay vì kế thừa.</div>
<h3>Ví dụ có lời giải · super &amp; ghi đè</h3>
<pre><code class="language-java"><span class="tok-keyword">class</span> <span class="tok-type">Animal</span> {
    <span class="tok-type">String</span> name;
    <span class="tok-function">Animal</span>(<span class="tok-type">String</span> n) { name = n; }
    <span class="tok-keyword">void</span> <span class="tok-function">eat</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" is eating"</span>); }
}
<span class="tok-keyword">class</span> <span class="tok-type">Cat</span> <span class="tok-keyword">extends</span> <span class="tok-type">Animal</span> {
    <span class="tok-function">Cat</span>(<span class="tok-type">String</span> n) { <span class="tok-keyword">super</span>(n); }   <span class="tok-comment">// gọi constructor cha</span>
    <span class="tok-keyword">@Override void</span> <span class="tok-function">eat</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(name + <span class="tok-string">" eats fish quietly"</span>); }
}
<span class="tok-comment">// trong main:</span>
<span class="tok-keyword">new</span> <span class="tok-function">Animal</span>(<span class="tok-string">"Rex"</span>).<span class="tok-function">eat</span>();
<span class="tok-keyword">new</span> <span class="tok-function">Cat</span>(<span class="tok-string">"Miu"</span>).<span class="tok-function">eat</span>();</code></pre>
<div class="out"><b>Kết quả:</b><br>Rex is eating<br>Miu eats fish quietly</div>
<div class="callout"><span class="badge">Syllabus CQ14.2</span> <b>Mọi lớp âm thầm kế thừa Object.</b> Nếu bạn không viết <code>extends</code>, Java vẫn cho lớp của bạn kế thừa <code>java.lang.Object</code> — gốc của mọi lớp. Đó là nơi <code>toString()</code>, <code>equals()</code> và <code>hashCode()</code> đến từ, và là lý do bạn ghi đè được chúng trên bất kỳ lớp nào. Ngược với "mở rộng được" là <code>final</code>: một lớp <code>final</code> (như String) không thể bị kế thừa. CQ14.2 yêu cầu định nghĩa đúng những từ này — <em>static, abstract, finally, public, private, protected</em> — nên hãy học <code>final</code> ở cả ba vị trí: lớp final (không kế thừa được), phương thức final (không ghi đè được), trường final (gán đúng một lần).</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-250" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện kế thừa</span><span class="lc-sub">Module "Inheritance, Polymorphism &amp; Interfaces" trên CodeLab.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        },
        {
          title: '4.2 — Polymorphism|||4.2 — Đa hình',
          slug: 'pro192-4-2-da-hinh',
          simulation: {
            url: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-4-2-da-hinh.mp4',
            poster: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-4-2-da-hinh.jpg',
            scenario: 'oop-pillars',
            durationSeconds: 29,
            caption: { en: "One line, three method bodies — the method table", vi: "Một dòng, ba thân phương thức — bảng phương thức" },
          },
          type: 'VIDEO',
          description: 'Một giao diện, nhiều hành vi — dynamic dispatch và upcasting.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2</span>
<h2>Pillar 4 — Polymorphism</h2>
<p class="lead"><strong>Polymorphism</strong> (CLO6) means "many forms": you can treat different subclasses through a common parent type, and Java automatically runs the correct overridden method at runtime. This is the most powerful OOP idea.</p>
<pre><code class="language-java"><span class="tok-comment">// Animal (lesson 4.1) declares Animal(String n), so every subclass needs a name</span>
<span class="tok-type">Animal</span>[] zoo = { <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Rex"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Cat</span>(<span class="tok-string">"Miu"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Bin"</span>) };

<span class="tok-keyword">for</span> (<span class="tok-type">Animal</span> a : zoo) {
    a.<span class="tok-function">eat</span>();   <span class="tok-comment">// each object runs ITS OWN version of eat()</span>
}</code></pre>
<div class="out"><b>Output (with overrides):</b><br>Rex is eating<br>Miu eats fish quietly<br>Bin is eating</div>
<p>Even though the array is typed as <code>Animal</code>, each object "remembers" its real class and runs the right <code>eat()</code>. This is <strong>dynamic dispatch</strong>: the method chosen depends on the object&#39;s actual type at runtime, not the reference type.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Reference</div><div class="lz-t">typed as Animal</div><div class="lz-d">the common parent</div></div>
  <div class="lz-step"><div class="lz-k">Object</div><div class="lz-t">really a Dog/Cat</div><div class="lz-d">its true class</div></div>
  <div class="lz-step"><div class="lz-k">Call eat()</div><div class="lz-t">runs the real one</div><div class="lz-d">dynamic dispatch</div></div>
</div>
<h3>Worked example (one loop, three behaviors)</h3>
<pre><code class="language-java"><span class="tok-type">Animal</span>[] zoo = { <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Rex"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Cat</span>(<span class="tok-string">"Miu"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Bin"</span>) };
<span class="tok-keyword">for</span> (<span class="tok-type">Animal</span> x : zoo) x.<span class="tok-function">eat</span>();   <span class="tok-comment">// Cat overrides eat(); Dog inherits it</span></code></pre>
<div class="out"><b>Output:</b><br>Rex is eating<br>Miu eats fish quietly<br>Bin is eating</div>
<p>One line of calling code, three different behaviors — chosen by each object's real class, not by the <code>Animal</code> reference. That is polymorphism doing the work for you.</p>
<div class="callout"><span class="badge">Syllabus CQ9.2 &amp; CQ10.1</span> <b>instanceof &amp; safe downcasting — examinable.</b> CQ9.2 asks about casting and CQ10.1 asks &ldquo;What is the <code>instanceof</code> operator?&rdquo;, so this is core material, not an extra. Sometimes you must recover the specific type from an <code>Animal</code> reference — e.g. to call a <code>Dog</code>-only method. On the Java 8 this subject specifies, write the check and the cast separately:<pre class="code">if (x <span class="tok-kw">instanceof</span> Dog) {\n    Dog d = (Dog) x;   <span class="tok-cm">// safe: the check already passed</span>\n    d.bark();\n}</pre>Downcasting without the check risks a <code>ClassCastException</code> at runtime — the price of stepping outside the safety polymorphism normally gives you. (Java 16 later added <code>if (x instanceof Dog d)</code>, which folds the cast into the check; it does <strong>not</strong> compile on JDK 8, so do not use it in the exam.)</div>
<div class="callout ok">Why it matters: you can write code that works with "any Animal" (or any Shape, any Payment method) without knowing the exact subtype. Add a new subclass later and the existing loop works unchanged. Polymorphism is what makes OOP code extensible.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2</span>
<h2>Trụ cột 4 — Đa hình</h2>
<p class="lead"><strong>Đa hình (polymorphism)</strong> (CLO6) nghĩa là "nhiều hình dạng": bạn có thể xử lý các lớp con khác nhau qua một kiểu cha chung, và Java tự động chạy đúng phương thức đã ghi đè lúc chạy. Đây là ý tưởng OOP mạnh mẽ nhất.</p>
<pre><code class="language-java"><span class="tok-comment">// Animal (bài 4.1) khai báo Animal(String n), nên mọi lớp con đều cần một cái tên</span>
<span class="tok-type">Animal</span>[] zoo = { <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Rex"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Cat</span>(<span class="tok-string">"Miu"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Bin"</span>) };

<span class="tok-keyword">for</span> (<span class="tok-type">Animal</span> a : zoo) {
    a.<span class="tok-function">eat</span>();   <span class="tok-comment">// mỗi đối tượng chạy phiên bản eat() CỦA CHÍNH NÓ</span>
}</code></pre>
<div class="out"><b>Kết quả (có override):</b><br>Rex is eating<br>Miu eats fish quietly<br>Bin is eating</div>
<p>Dù mảng có kiểu <code>Animal</code>, mỗi đối tượng "nhớ" lớp thật của nó và chạy đúng <code>eat()</code>. Đây là <strong>dynamic dispatch</strong>: phương thức được chọn phụ thuộc kiểu thật của đối tượng lúc chạy, không phải kiểu của tham chiếu.</p>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">Tham chiếu</div><div class="lz-t">kiểu Animal</div><div class="lz-d">lớp cha chung</div></div>
  <div class="lz-step"><div class="lz-k">Đối tượng</div><div class="lz-t">thật ra là Dog/Cat</div><div class="lz-d">lớp thật của nó</div></div>
  <div class="lz-step"><div class="lz-k">Gọi eat()</div><div class="lz-t">chạy đúng cái thật</div><div class="lz-d">dynamic dispatch</div></div>
</div>
<h3>Ví dụ có lời giải · Một vòng lặp, ba hành vi</h3>
<pre><code class="language-java"><span class="tok-type">Animal</span>[] zoo = { <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Rex"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Cat</span>(<span class="tok-string">"Miu"</span>), <span class="tok-keyword">new</span> <span class="tok-function">Dog</span>(<span class="tok-string">"Bin"</span>) };
<span class="tok-keyword">for</span> (<span class="tok-type">Animal</span> x : zoo) x.<span class="tok-function">eat</span>();   <span class="tok-comment">// Cat ghi đè eat(); Dog kế thừa nó</span></code></pre>
<div class="out"><b>Kết quả:</b><br>Rex is eating<br>Miu eats fish quietly<br>Bin is eating</div>
<p>Một dòng code gọi, ba hành vi khác nhau — chọn theo lớp thật của mỗi đối tượng, không theo tham chiếu <code>Animal</code>. Đó là đa hình làm việc thay bạn.</p>
<div class="callout"><span class="badge">Syllabus CQ9.2 &amp; CQ10.1</span> <b>instanceof &amp; ép kiểu xuống an toàn — nằm trong phạm vi thi.</b> CQ9.2 hỏi về ép kiểu và CQ10.1 hỏi &ldquo;Toán tử <code>instanceof</code> là gì?&rdquo;, nên đây là nội dung cốt lõi, không phải phần thêm. Đôi khi bạn phải lấy lại kiểu cụ thể từ một tham chiếu <code>Animal</code> — vd để gọi một phương thức chỉ có ở <code>Dog</code>. Trên Java 8 mà môn này quy định, hãy viết phép kiểm và phép ép tách rời:<pre class="code">if (x <span class="tok-kw">instanceof</span> Dog) {\n    Dog d = (Dog) x;   <span class="tok-cm">// an toàn: đã kiểm ở trên</span>\n    d.bark();\n}</pre>Ép kiểu xuống mà không kiểm dễ gây <code>ClassCastException</code> lúc chạy — cái giá của việc bước ra ngoài sự an toàn mà đa hình thường cho bạn. (Java 16 về sau mới thêm <code>if (x instanceof Dog d)</code>, gộp phép ép vào phép kiểm; nó <strong>không</strong> biên dịch được trên JDK 8, nên đừng dùng khi thi.)</div>
<div class="callout ok">Vì sao quan trọng: bạn viết được code làm việc với "bất kỳ Animal nào" (hay bất kỳ Shape, bất kỳ phương thức Payment nào) mà không cần biết lớp con chính xác. Thêm một lớp con mới sau này thì vòng lặp cũ vẫn chạy không đổi. Đa hình là thứ làm code OOP mở rộng được.</div>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch4.mjs */
        ch4.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch4.mjs */
        ...ch4.labs,
        {
          title: 'Chapter 4 Quiz|||Quiz chương 4',
          slug: 'pro192-quiz-ch4',
          type: 'QUIZ',
          description: ch4.quizDescription,
          quiz: ch4.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 5 — ABSTRACT CLASS & INTERFACE ══════════════════ */
    {
      title: 'Chapter 5 — Abstract Classes & Interfaces|||Chương 5 — Abstract Class & Interface',
      description: 'Định nghĩa hợp đồng hành vi mà lớp con phải hiện thực.',
      lessons: [
        /* 📑 Học theo từng slide (pro10 12–27) — ./pro192/ch5.mjs */
        ...ch5.slides,
        {
          title: '5.1 — Abstract classes & interfaces|||5.1 — Abstract class & interface',
          slug: 'pro192-5-1-abstract-interface',
          type: 'VIDEO',
          description: 'Hợp đồng chưa cài đặt và cách chọn giữa abstract class và interface.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1</span>
<h2>Contracts for behavior</h2>
<p class="lead">Sometimes you want to define <em>what</em> a group of classes must do, without saying <em>how</em> (CLO7). Two tools do this: <strong>abstract classes</strong> and <strong>interfaces</strong>.</p>
<h3>Abstract class</h3>
<p>An <strong>abstract class</strong> cannot be instantiated (no <code>new</code>). It can hold both finished methods and <strong>abstract methods</strong> (declared, not implemented) that subclasses must fill in.</p>
<pre><code class="language-java"><span class="tok-keyword">public abstract class</span> <span class="tok-type">Shape</span> {
    <span class="tok-keyword">public abstract double</span> <span class="tok-function">area</span>();   <span class="tok-comment">// no body — subclasses must implement</span>
    <span class="tok-keyword">public void</span> <span class="tok-function">describe</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Area = "</span> + <span class="tok-function">area</span>()); }
}
<span class="tok-keyword">public class</span> <span class="tok-type">Circle</span> <span class="tok-keyword">extends</span> <span class="tok-type">Shape</span> {
    <span class="tok-keyword">private double</span> r;
    <span class="tok-keyword">public</span> <span class="tok-function">Circle</span>(<span class="tok-keyword">double</span> r) { <span class="tok-keyword">this</span>.r = r; }   <span class="tok-comment">// without this, new Circle(2) does not compile</span>
    <span class="tok-keyword">public double</span> <span class="tok-function">area</span>() { <span class="tok-keyword">return</span> 3.14159 * r * r; }
}
<span class="tok-keyword">public class</span> <span class="tok-type">Rectangle</span> <span class="tok-keyword">extends</span> <span class="tok-type">Shape</span> {
    <span class="tok-keyword">private double</span> w, h;
    <span class="tok-keyword">public</span> <span class="tok-function">Rectangle</span>(<span class="tok-keyword">double</span> w, <span class="tok-keyword">double</span> h) { <span class="tok-keyword">this</span>.w = w; <span class="tok-keyword">this</span>.h = h; }
    <span class="tok-keyword">public double</span> <span class="tok-function">area</span>() { <span class="tok-keyword">return</span> w * h; }
}</code></pre>
<p>Note the two details that make the worked example below compile and actually print those numbers: every subclass needs a <strong>constructor</strong> to receive its dimensions, and <code>Rectangle</code> must itself <code>extends Shape</code> — a <code>Rectangle</code> from an earlier chapter that extends nothing cannot go into a <code>Shape[]</code>.</p>
<h3>Interface</h3>
<p>An <strong>interface</strong> is a pure contract — a list of method signatures a class promises to implement. A class can <code>implements</code> many interfaces (working around single inheritance).</p>
<pre><code class="language-java"><span class="tok-keyword">public interface</span> <span class="tok-type">Payable</span> {          <span class="tok-comment">// a contract we write ourselves</span>
    <span class="tok-keyword">double</span> <span class="tok-function">monthlyPay</span>();
}
<span class="tok-keyword">public class</span> <span class="tok-type">Student</span> <span class="tok-keyword">implements</span> <span class="tok-type">Payable</span> {
    <span class="tok-keyword">private double</span> scholarship;
    <span class="tok-keyword">public double</span> <span class="tok-function">monthlyPay</span>() { <span class="tok-keyword">return</span> scholarship; }   <span class="tok-comment">// must be defined</span>
}</code></pre>
<p>Java also ships interfaces you <em>implement</em> rather than write. The first one you meet is <code>java.lang.Comparable&lt;T&gt;</code>, which declares exactly one method, <code>int compareTo(T other)</code> — so a sortable student is <code>class Student implements Comparable&lt;Student&gt;</code>. Never declare your own interface named <code>Comparable</code>: it shadows the JDK type, and <code>Collections.sort</code> will then refuse your class.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Abstract class — "is-a" with shared code</div><div class="lz-ld">Use when subclasses share fields/implementation. One parent only.</div></div>
  <div class="lz-layer"><div class="lz-lt">Interface — "can-do" capability</div><div class="lz-ld">Use to give unrelated classes a shared ability. A class can implement many.</div></div>
</div>
<h3>Worked example (abstract type, real areas)</h3>
<pre><code class="language-java"><span class="tok-type">Shape</span>[] shapes = { <span class="tok-keyword">new</span> <span class="tok-function">Circle</span>(2), <span class="tok-keyword">new</span> <span class="tok-function">Rectangle</span>(3, 4) };
<span class="tok-keyword">for</span> (<span class="tok-type">Shape</span> s : shapes) s.<span class="tok-function">describe</span>();   <span class="tok-comment">// describe() calls each shape's own area()</span></code></pre>
<div class="out"><b>Output:</b><br>Area = 12.56636<br>Area = 12.0</div>
<p>The abstract <code>Shape</code> defines the contract (<code>area()</code>) plus a shared <code>describe()</code>; each subclass supplies its own formula. Add a <code>Triangle</code> later and the loop needs no change.</p>
<div class="callout"><span class="badge">Syllabus CQ13.3</span> <b>Interface members — including default methods.</b> CQ13.3 asks &ldquo;What are Interface members?&rdquo; and its own hint lists the <em>default method</em>, so this is examinable. Since Java 8 an interface can carry a <code>default</code> method with a real body, so you can add new behavior to an interface without breaking the thousands of classes that already implement it. That single change is how <code>java.util.List</code> gained <code>sort()</code> — and it blurred the old "abstract class vs interface" line you just learned. Rule now: interface for capability, abstract class for shared state.</div>
<div class="note-ct">Rule of thumb: an abstract class says "a Circle IS-A Shape"; an interface says "a Student CAN-DO being paid — and, once it implements Comparable, being sorted." Both enable polymorphism — you can treat objects by their abstract type or interface, and the right implementation runs.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1</span>
<h2>Hợp đồng cho hành vi</h2>
<p class="lead">Đôi khi bạn muốn định nghĩa <em>cái gì</em> một nhóm lớp phải làm, mà không nói <em>làm sao</em> (CLO7). Hai công cụ làm điều này: <strong>abstract class</strong> và <strong>interface</strong>.</p>
<h3>Abstract class (lớp trừu tượng)</h3>
<p>Một <strong>abstract class</strong> không thể tạo thể hiện (không <code>new</code>). Nó có thể chứa cả phương thức đã hoàn thiện lẫn <strong>phương thức trừu tượng</strong> (khai báo, chưa cài đặt) mà lớp con phải điền vào.</p>
<pre><code class="language-java"><span class="tok-keyword">public abstract class</span> <span class="tok-type">Shape</span> {
    <span class="tok-keyword">public abstract double</span> <span class="tok-function">area</span>();   <span class="tok-comment">// không thân — lớp con phải cài đặt</span>
    <span class="tok-keyword">public void</span> <span class="tok-function">describe</span>() { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Area = "</span> + <span class="tok-function">area</span>()); }
}
<span class="tok-keyword">public class</span> <span class="tok-type">Circle</span> <span class="tok-keyword">extends</span> <span class="tok-type">Shape</span> {
    <span class="tok-keyword">private double</span> r;
    <span class="tok-keyword">public</span> <span class="tok-function">Circle</span>(<span class="tok-keyword">double</span> r) { <span class="tok-keyword">this</span>.r = r; }   <span class="tok-comment">// thiếu dòng này thì new Circle(2) không biên dịch được</span>
    <span class="tok-keyword">public double</span> <span class="tok-function">area</span>() { <span class="tok-keyword">return</span> 3.14159 * r * r; }
}
<span class="tok-keyword">public class</span> <span class="tok-type">Rectangle</span> <span class="tok-keyword">extends</span> <span class="tok-type">Shape</span> {
    <span class="tok-keyword">private double</span> w, h;
    <span class="tok-keyword">public</span> <span class="tok-function">Rectangle</span>(<span class="tok-keyword">double</span> w, <span class="tok-keyword">double</span> h) { <span class="tok-keyword">this</span>.w = w; <span class="tok-keyword">this</span>.h = h; }
    <span class="tok-keyword">public double</span> <span class="tok-function">area</span>() { <span class="tok-keyword">return</span> w * h; }
}</code></pre>
<p>Để ý hai chi tiết làm ví dụ bên dưới biên dịch được và in ra đúng những con số đó: mỗi lớp con cần một <strong>constructor</strong> để nhận kích thước, và <code>Rectangle</code> bắt buộc phải <code>extends Shape</code> — một <code>Rectangle</code> ở chương trước không kế thừa gì thì không bỏ vào <code>Shape[]</code> được.</p>
<h3>Interface</h3>
<p>Một <strong>interface</strong> là một hợp đồng thuần — một danh sách chữ ký phương thức mà một lớp hứa hiện thực. Một lớp có thể <code>implements</code> nhiều interface (vòng qua giới hạn kế thừa đơn).</p>
<pre><code class="language-java"><span class="tok-keyword">public interface</span> <span class="tok-type">Payable</span> {          <span class="tok-comment">// hợp đồng do ta tự viết</span>
    <span class="tok-keyword">double</span> <span class="tok-function">monthlyPay</span>();
}
<span class="tok-keyword">public class</span> <span class="tok-type">Student</span> <span class="tok-keyword">implements</span> <span class="tok-type">Payable</span> {
    <span class="tok-keyword">private double</span> scholarship;
    <span class="tok-keyword">public double</span> <span class="tok-function">monthlyPay</span>() { <span class="tok-keyword">return</span> scholarship; }   <span class="tok-comment">// bắt buộc phải định nghĩa</span>
}</code></pre>
<p>Java cũng có sẵn những interface bạn <em>implements</em> chứ không tự viết. Cái đầu tiên bạn gặp là <code>java.lang.Comparable&lt;T&gt;</code>, khai báo đúng một phương thức <code>int compareTo(T other)</code> — nên một Student sắp xếp được là <code>class Student implements Comparable&lt;Student&gt;</code>. Đừng bao giờ tự khai một interface tên <code>Comparable</code>: nó che mất kiểu của JDK, và <code>Collections.sort</code> sẽ từ chối lớp của bạn.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Abstract class — "is-a" có code dùng chung</div><div class="lz-ld">Dùng khi các lớp con chia sẻ trường/cài đặt. Chỉ một lớp cha.</div></div>
  <div class="lz-layer"><div class="lz-lt">Interface — khả năng "can-do"</div><div class="lz-ld">Dùng để cho các lớp không liên quan một khả năng chung. Một lớp implements được nhiều.</div></div>
</div>
<h3>Ví dụ có lời giải · Kiểu trừu tượng, diện tích thật</h3>
<pre><code class="language-java"><span class="tok-type">Shape</span>[] shapes = { <span class="tok-keyword">new</span> <span class="tok-function">Circle</span>(2), <span class="tok-keyword">new</span> <span class="tok-function">Rectangle</span>(3, 4) };
<span class="tok-keyword">for</span> (<span class="tok-type">Shape</span> s : shapes) s.<span class="tok-function">describe</span>();   <span class="tok-comment">// describe() gọi area() riêng của mỗi hình</span></code></pre>
<div class="out"><b>Kết quả:</b><br>Area = 12.56636<br>Area = 12.0</div>
<p>Lớp trừu tượng <code>Shape</code> định nghĩa hợp đồng (<code>area()</code>) cùng một <code>describe()</code> dùng chung; mỗi lớp con cấp công thức riêng. Thêm một <code>Triangle</code> sau này thì vòng lặp không cần đổi.</p>
<div class="callout"><span class="badge">Syllabus CQ13.3</span> <b>Thành viên của interface — gồm cả phương thức default.</b> CQ13.3 hỏi &ldquo;Interface có những thành viên nào?&rdquo; và chính phần gợi ý của nó liệt kê <em>default method</em>, nên đây là nội dung thi. Từ Java 8, một interface có thể mang phương thức <code>default</code> có thân thật, nên bạn thêm được hành vi mới vào interface mà không phá hàng nghìn lớp đã implements nó. Chính thay đổi đó giúp <code>java.util.List</code> có <code>sort()</code> — và làm mờ ranh giới cũ "abstract class vs interface" bạn vừa học. Quy tắc nay: interface cho khả năng, abstract class cho trạng thái dùng chung.</div>
<div class="note-ct">Quy tắc ngón tay cái: abstract class nói "một Circle LÀ MỘT Shape"; interface nói "một Student CÓ THỂ được trả tiền — và khi implements Comparable thì CÓ THỂ được sắp xếp." Cả hai bật đa hình — bạn xử lý đối tượng qua kiểu trừu tượng hoặc interface của nó, và đúng cài đặt sẽ chạy.</div>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch5.mjs */
        ch5.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch5.mjs */
        ...ch5.labs,
        {
          title: 'Chapter 5 Quiz|||Quiz chương 5',
          slug: 'pro192-quiz-ch5',
          type: 'QUIZ',
          description: ch5.quizDescription,
          quiz: ch5.quiz,
        },
      ],
    },
    /* ══════════════════ PROGRESS TEST 1 ══════════════════ */
    {
      title: 'Progress Test 1 (OOP core — CLO1–7)|||Progress Test 1 (Cốt lõi OOP — CLO1–7)',
      description: 'Ôn: Java cơ bản, lớp/đối tượng, 4 trụ cột, abstract & interface. LƯU Ý VỊ TRÍ: syllabus xếp Progress Test 1 ở session 33–34, tức SAU phần xử lý ngoại lệ (session 31–32) — nên phạm vi bài PT1 thật của lớp bạn có thể bao gồm cả chương ngoại lệ (bài 6.1). Khóa học đặt bài ôn này sớm hơn để bạn chốt phần OOP trước; hãy ôn thêm bài 6.1 trước khi làm PT1 trên lớp. Cách đánh số chương ở đây cũng lệch syllabus: syllabus Ch5 = ngoại lệ, Ch6 = mảng đối tượng, Ch7 = collections, Ch8 = File I/O.',
      lessons: [
        {
          title: 'Progress Test 1 — OOP review|||Progress Test 1 — Ôn OOP',
          slug: 'pro192-progress-test-1',
          type: 'QUIZ',
          description: pt1.quizDescription,
          quiz: pt1.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 6 — XỬ LÝ NGOẠI LỆ ══════════════════ */
    {
      title: 'Chapter 6 — Exception Handling|||Chương 6 — Xử lý ngoại lệ',
      description: 'try/catch/finally, ngoại lệ checked vs unchecked và ném ngoại lệ.',
      lessons: [
        /* 📑 Học theo từng slide (pro11 1–17) — ./pro192/ch6.mjs */
        ...ch6.slides,
        {
          title: '6.1 — try, catch, finally & throw|||6.1 — try, catch, finally & throw',
          slug: 'pro192-6-1-ngoai-le',
          type: 'VIDEO',
          description: 'Xử lý lỗi lúc chạy một cách gọn gàng thay vì để chương trình sập.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1</span>
<h2>Handling errors gracefully</h2>
<p class="lead">Programs fail: a file is missing, input is invalid, a network drops. Java&#39;s <strong>exception handling</strong> (CLO4) lets you catch these problems and respond, instead of letting the program crash.</p>
<pre><code class="language-java"><span class="tok-keyword">try</span> {
    <span class="tok-keyword">int</span> result = 10 / 0;        <span class="tok-comment">// throws ArithmeticException</span>
} <span class="tok-keyword">catch</span> (<span class="tok-type">ArithmeticException</span> e) {
    <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Cannot divide by zero!"</span>);
} <span class="tok-keyword">finally</span> {
    <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"This always runs (cleanup)"</span>);
}</code></pre>
<div class="out"><b>Output:</b><br>Cannot divide by zero!<br>This always runs (cleanup)</div>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">try</div><div class="lz-t">risky code</div><div class="lz-d">might throw an exception</div></div>
  <div class="lz-step"><div class="lz-k">catch</div><div class="lz-t">handle it</div><div class="lz-d">respond to the error</div></div>
  <div class="lz-step"><div class="lz-k">finally</div><div class="lz-t">always runs</div><div class="lz-d">cleanup (close files etc.)</div></div>
</div>
<h3>Checked vs unchecked; throwing your own</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Checked exceptions (e.g. IOException)</div><div class="lz-ld">The compiler forces you to handle or declare them (with <code>throws</code>). Used for recoverable, expected problems like file access.</div></div>
  <div class="lz-layer"><div class="lz-lt">Unchecked exceptions (e.g. NullPointerException)</div><div class="lz-ld">Runtime bugs the compiler does not force you to catch — usually you fix the code instead.</div></div>
</div>
<p>You can raise your own with <code>throw new Exception("message")</code> to signal an error condition to the caller.</p>
<h3>Worked example (skip bad input)</h3>
<pre><code class="language-java"><span class="tok-type">String</span>[] inputs = {<span class="tok-string">"12"</span>, <span class="tok-string">"9x"</span>, <span class="tok-string">"7"</span>};
<span class="tok-keyword">int</span> tong = 0;
<span class="tok-keyword">for</span> (<span class="tok-type">String</span> s : inputs) {
    <span class="tok-keyword">try</span> { tong += <span class="tok-type">Integer</span>.<span class="tok-function">parseInt</span>(s); }
    <span class="tok-keyword">catch</span> (<span class="tok-type">NumberFormatException</span> e) { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Bo qua gia tri sai: "</span> + s); }
}
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Tong hop le = "</span> + tong);</code></pre>
<div class="out"><b>Output:</b><br>Bo qua gia tri sai: 9x<br>Tong hop le = 19</div>
<p>The bad value "9x" throws, is caught, and the loop keeps going — the program processes the valid rows instead of crashing on the first bad one. That is robustness in one pattern.</p>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>try-with-resources — automatic cleanup.</b> Writing <code>try (BufferedReader r = new BufferedReader(...)) { … }</code> auto-closes the resource when the block ends, even on an exception — no <code>finally</code> needed. Any object implementing <code>AutoCloseable</code> works this way. It is the modern replacement for close-in-finally and prevents the file/connection leaks that plague beginner code (you will use it in Chapter 9).</div>
<div class="callout ok">Good exception handling makes programs robust: instead of a cryptic crash, the user gets a clear message and the program keeps running. Always close resources in <code>finally</code> (or use try-with-resources) so files and connections are not leaked.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-252" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice exceptions &amp; I/O</span><span class="lc-sub">The "Exception Handling, I/O &amp; Generics" module on CodeLab.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1</span>
<h2>Xử lý lỗi gọn gàng</h2>
<p class="lead">Chương trình sẽ gặp lỗi: thiếu tệp, nhập không hợp lệ, mạng rớt. <strong>Xử lý ngoại lệ</strong> của Java (CLO4) cho bạn bắt các vấn đề này và phản hồi, thay vì để chương trình sập.</p>
<pre><code class="language-java"><span class="tok-keyword">try</span> {
    <span class="tok-keyword">int</span> result = 10 / 0;        <span class="tok-comment">// ném ArithmeticException</span>
} <span class="tok-keyword">catch</span> (<span class="tok-type">ArithmeticException</span> e) {
    <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Cannot divide by zero!"</span>);
} <span class="tok-keyword">finally</span> {
    <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"This always runs (cleanup)"</span>);
}</code></pre>
<div class="out"><b>Kết quả:</b><br>Cannot divide by zero!<br>This always runs (cleanup)</div>
<div class="lz-flow">
  <div class="lz-step"><div class="lz-k">try</div><div class="lz-t">code rủi ro</div><div class="lz-d">có thể ném ngoại lệ</div></div>
  <div class="lz-step"><div class="lz-k">catch</div><div class="lz-t">bắt &amp; xử lý</div><div class="lz-d">phản hồi lỗi</div></div>
  <div class="lz-step"><div class="lz-k">finally</div><div class="lz-t">luôn chạy</div><div class="lz-d">dọn dẹp (đóng tệp…)</div></div>
</div>
<h3>Checked vs unchecked; tự ném ngoại lệ</h3>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Ngoại lệ checked (vd IOException)</div><div class="lz-ld">Trình biên dịch buộc bạn xử lý hoặc khai báo (bằng <code>throws</code>). Dùng cho vấn đề dự kiến, khắc phục được như truy cập tệp.</div></div>
  <div class="lz-layer"><div class="lz-lt">Ngoại lệ unchecked (vd NullPointerException)</div><div class="lz-ld">Lỗi lúc chạy mà trình biên dịch không bắt bạn catch — thường bạn sửa code thay vì bắt.</div></div>
</div>
<p>Bạn có thể tự phát ngoại lệ bằng <code>throw new Exception("message")</code> để báo một điều kiện lỗi cho hàm gọi.</p>
<h3>Ví dụ có lời giải · Bỏ qua dữ liệu sai</h3>
<pre><code class="language-java"><span class="tok-type">String</span>[] inputs = {<span class="tok-string">"12"</span>, <span class="tok-string">"9x"</span>, <span class="tok-string">"7"</span>};
<span class="tok-keyword">int</span> tong = 0;
<span class="tok-keyword">for</span> (<span class="tok-type">String</span> s : inputs) {
    <span class="tok-keyword">try</span> { tong += <span class="tok-type">Integer</span>.<span class="tok-function">parseInt</span>(s); }
    <span class="tok-keyword">catch</span> (<span class="tok-type">NumberFormatException</span> e) { <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Bo qua gia tri sai: "</span> + s); }
}
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Tong hop le = "</span> + tong);</code></pre>
<div class="out"><b>Kết quả:</b><br>Bo qua gia tri sai: 9x<br>Tong hop le = 19</div>
<p>Giá trị sai "9x" ném lỗi, bị bắt, và vòng lặp chạy tiếp — chương trình xử lý các dòng hợp lệ thay vì sập ở dòng sai đầu tiên. Đó là tính bền trong một mẫu.</p>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>try-with-resources — dọn dẹp tự động.</b> Viết <code>try (BufferedReader r = new BufferedReader(...)) { … }</code> tự đóng tài nguyên khi hết khối, kể cả khi có ngoại lệ — không cần <code>finally</code>. Mọi đối tượng implements <code>AutoCloseable</code> đều chạy kiểu này. Đây là bản thay thế hiện đại cho close-trong-finally và ngăn rò rỉ tệp/kết nối hay gặp ở code người mới (bạn sẽ dùng nó ở Chương 9).</div>
<div class="callout ok">Xử lý ngoại lệ tốt làm chương trình bền: thay vì sập khó hiểu, người dùng nhận thông báo rõ và chương trình chạy tiếp. Luôn đóng tài nguyên trong <code>finally</code> (hoặc dùng try-with-resources) để không rò rỉ tệp và kết nối.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-252" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện ngoại lệ &amp; I/O</span><span class="lc-sub">Module "Exception Handling, I/O &amp; Generics" trên CodeLab.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch6.mjs */
        ch6.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch6.mjs */
        ...ch6.labs,
        {
          title: 'Chapter 6 Quiz|||Quiz chương 6',
          slug: 'pro192-quiz-ch6',
          type: 'QUIZ',
          description: ch6.quizDescription,
          quiz: ch6.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 7 — MẢNG ĐỐI TƯỢNG ══════════════════ */
    {
      title: 'Chapter 7 — Arrays of Objects|||Chương 7 — Mảng đối tượng',
      description: 'Quản lý một tập đối tượng và xây một chương trình hoàn chỉnh.',
      lessons: [
        /* 📑 Học theo từng slide (pro12 1–16) — ./pro192/ch7.mjs */
        ...ch7.slides,
        {
          title: '7.1 — Managing many objects|||7.1 — Quản lý nhiều đối tượng',
          slug: 'pro192-7-1-mang-doi-tuong',
          type: 'VIDEO',
          description: 'Lưu và duyệt một mảng đối tượng để làm một chương trình quản lý.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1</span>
<h2>From one object to a program</h2>
<p class="lead">Real programs manage <em>many</em> objects — a list of students, products, accounts. An <strong>array (or list) of objects</strong> (CLO8) is the backbone of a typical console management program: add, display, search, update.</p>
<pre><code class="language-java"><span class="tok-type">Student</span>[] students = <span class="tok-keyword">new</span> <span class="tok-type">Student</span>[3];
students[0] = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6);
students[1] = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Binh"</span>, 3.1);
students[2] = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Chi"</span>, 2.8);

<span class="tok-comment">// find the top student (polymorphism-free, just a loop)</span>
<span class="tok-type">Student</span> top = students[0];
<span class="tok-keyword">for</span> (<span class="tok-type">Student</span> s : students) {
    <span class="tok-keyword">if</span> (s.gpa &gt; top.gpa) top = s;
}
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Top: "</span> + top.name);  <span class="tok-comment">// Top: An</span></code></pre>
<div class="out"><b>Output:</b> Top: An</div>
<h3>The shape of a management program</h3>
<div class="lz-map">
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Store</div><div class="lz-nsub">an array/list of objects</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Menu loop</div><div class="lz-nsub">Add · Display · Search · Update · Exit</div></div></div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Methods per action</div><div class="lz-nsub">one method does one job</div></div></div>
</div>
<h3>Worked example (average &amp; count)</h3>
<pre><code class="language-c"><span class="tok-type">Student</span>[] st = { <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6), <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Binh"</span>, 3.1), <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Chi"</span>, 2.8) };
<span class="tok-keyword">double</span> sum = 0; <span class="tok-keyword">int</span> pass = 0;
<span class="tok-keyword">for</span> (<span class="tok-type">Student</span> s : st) { sum += s.gpa; <span class="tok-keyword">if</span> (s.gpa &gt;= 2.0) pass++; }
<span class="tok-type">System</span>.out.<span class="tok-function">printf</span>(<span class="tok-string">"GPA trung binh = %.2f%n"</span>, sum / st.length);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"So dat = "</span> + pass + <span class="tok-string">"/"</span> + st.length);</code></pre>
<div class="out"><b>Output:</b><br>GPA trung binh = 3.17<br>So dat = 3/3</div>
<p>Same loop-over-objects skeleton, a different question — aggregate (sum, average) and filter (count passing). Every "report" feature of your assignment is a variation of this.</p>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>Sorting objects — Comparator.</b> To sort an array of objects you must say <em>by what</em>: <code>Arrays.sort(st, Comparator.comparingDouble(s -&gt; s.gpa).reversed());</code> ranks students by GPA, highest first. A <code>Comparator</code> is a tiny object that just compares two items — the same idea as <code>compareTo</code> from the interface lesson, and exactly what CSD201's sorting builds on.</div>
<div class="note-ct">This is exactly what your PRO192 assignment and practical exam look like: a menu-driven program managing a collection of objects. Master the loop-over-objects pattern and you can build any of them. Arrays have a fixed size though — the next chapter&#39;s collections grow dynamically.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1</span>
<h2>Từ một đối tượng tới một chương trình</h2>
<p class="lead">Chương trình thật quản lý <em>nhiều</em> đối tượng — một danh sách sinh viên, sản phẩm, tài khoản. Một <strong>mảng (hoặc list) đối tượng</strong> (CLO8) là xương sống của một chương trình quản lý console điển hình: thêm, hiển thị, tìm, cập nhật.</p>
<pre><code class="language-java"><span class="tok-type">Student</span>[] students = <span class="tok-keyword">new</span> <span class="tok-type">Student</span>[3];
students[0] = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6);
students[1] = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Binh"</span>, 3.1);
students[2] = <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Chi"</span>, 2.8);

<span class="tok-comment">// tìm sinh viên đứng đầu (chỉ một vòng lặp)</span>
<span class="tok-type">Student</span> top = students[0];
<span class="tok-keyword">for</span> (<span class="tok-type">Student</span> s : students) {
    <span class="tok-keyword">if</span> (s.gpa &gt; top.gpa) top = s;
}
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Top: "</span> + top.name);  <span class="tok-comment">// Top: An</span></code></pre>
<div class="out"><b>Kết quả:</b> Top: An</div>
<h3>Hình dạng một chương trình quản lý</h3>
<div class="lz-map">
  <div class="lz-node"><div class="lz-badge">1</div><div class="lz-nbody"><div class="lz-ntitle">Lưu</div><div class="lz-nsub">một mảng/list đối tượng</div></div></div>
  <div class="lz-node"><div class="lz-badge">2</div><div class="lz-nbody"><div class="lz-ntitle">Vòng lặp menu</div><div class="lz-nsub">Thêm · Hiển thị · Tìm · Cập nhật · Thoát</div></div></div>
  <div class="lz-node"><div class="lz-badge">3</div><div class="lz-nbody"><div class="lz-ntitle">Mỗi hành động một phương thức</div><div class="lz-nsub">một phương thức làm một việc</div></div></div>
</div>
<h3>Ví dụ có lời giải · Trung bình &amp; đếm</h3>
<pre><code class="language-c"><span class="tok-type">Student</span>[] st = { <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"An"</span>, 3.6), <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Binh"</span>, 3.1), <span class="tok-keyword">new</span> <span class="tok-function">Student</span>(<span class="tok-string">"Chi"</span>, 2.8) };
<span class="tok-keyword">double</span> sum = 0; <span class="tok-keyword">int</span> pass = 0;
<span class="tok-keyword">for</span> (<span class="tok-type">Student</span> s : st) { sum += s.gpa; <span class="tok-keyword">if</span> (s.gpa &gt;= 2.0) pass++; }
<span class="tok-type">System</span>.out.<span class="tok-function">printf</span>(<span class="tok-string">"GPA trung binh = %.2f%n"</span>, sum / st.length);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"So dat = "</span> + pass + <span class="tok-string">"/"</span> + st.length);</code></pre>
<div class="out"><b>Kết quả:</b><br>GPA trung binh = 3.17<br>So dat = 3/3</div>
<p>Cùng bộ khung duyệt-qua-đối-tượng, một câu hỏi khác — tổng hợp (tổng, trung bình) và lọc (đếm đạt). Mọi tính năng "báo cáo" của assignment đều là biến thể của cái này.</p>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>Sắp xếp đối tượng — Comparator.</b> Để sắp một mảng đối tượng bạn phải nói <em>theo cái gì</em>: <code>Arrays.sort(st, Comparator.comparingDouble(s -&gt; s.gpa).reversed());</code> xếp sinh viên theo GPA, cao nhất trước. Một <code>Comparator</code> là một đối tượng nhỏ chỉ để so hai phần tử — cùng ý tưởng với <code>compareTo</code> ở bài interface, và đúng là thứ mà sắp xếp ở CSD201 xây trên.</div>
<div class="note-ct">Đây đúng là hình dạng assignment và thi thực hành PRO192 của bạn: một chương trình theo menu quản lý một tập đối tượng. Nắm vững mẫu duyệt-qua-đối-tượng là bạn xây được bất kỳ cái nào. Nhưng mảng có kích thước cố định — collections ở chương kế lớn lên động.</div>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch7.mjs */
        ch7.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch7.mjs */
        ...ch7.labs,
        {
          title: 'Chapter 7 Quiz|||Quiz chương 7',
          slug: 'pro192-quiz-ch7',
          type: 'QUIZ',
          description: ch7.quizDescription,
          quiz: ch7.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 8 — JAVA COLLECTIONS ══════════════════ */
    {
      title: 'Chapter 8 — Java Collections|||Chương 8 — Java Collections',
      description: 'List, Set, Map — các cấu trúc dữ liệu linh hoạt của Java.',
      lessons: [
        /* 📑 Học theo từng slide (pro13 1–27) — ./pro192/ch8.mjs */
        ...ch8.slides,
        {
          title: '8.1 — List, Set & Map|||8.1 — List, Set & Map',
          slug: 'pro192-8-1-collections',
          simulations: [
            {
              url: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-8-1-collections--list-vs-linked.mp4',
              poster: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-8-1-collections--list-vs-linked.jpg',
              durationSeconds: 25,
              scenario: 'list-vs-linked',
              caption: { en: 'ArrayList or LinkedList: the same O(n) with a 15× gap', vi: 'ArrayList hay LinkedList: cùng O(n) mà chênh 15 lần' },
            },
            {
              url: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-8-1-collections--hash-map.mp4',
              poster: 'https://media.cuongthai.com/videos/academy/PRO192/pro192-8-1-collections--hash-map.jpg',
              durationSeconds: 25,
              scenario: 'hash-map',
              caption: { en: 'HashMap: computing the slot instead of searching for it', vi: 'HashMap: TÍNH ra ô cần đến thay vì đi tìm' },
            },
          ],
          type: 'VIDEO',
          description: 'Ba ADT collection và khi nào dùng cái nào.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1</span>
<h2>Dynamic, powerful data structures</h2>
<p class="lead">Arrays are fixed-size and low-level. The <strong>Java Collections Framework</strong> (CLO9) provides flexible, growable data structures — the three you must know are <strong>List</strong>, <strong>Set</strong> and <strong>Map</strong>.</p>
<table>
  <thead><tr><th>Collection</th><th>Holds</th><th>Use when…</th></tr></thead>
  <tbody>
    <tr><td>List (ArrayList)</td><td>An ordered sequence; duplicates allowed</td><td>you need an indexed, growable list</td></tr>
    <tr><td>Set (HashSet)</td><td>Unique elements; no duplicates</td><td>you need to avoid repeats</td></tr>
    <tr><td>Map (HashMap)</td><td>Key → value pairs</td><td>you look things up by a key</td></tr>
  </tbody>
</table>
<pre><code class="language-java"><span class="tok-type">List</span>&lt;<span class="tok-type">String</span>&gt; names = <span class="tok-keyword">new</span> <span class="tok-function">ArrayList</span>&lt;&gt;();
names.<span class="tok-function">add</span>(<span class="tok-string">"An"</span>);  names.<span class="tok-function">add</span>(<span class="tok-string">"Binh"</span>);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(names.<span class="tok-function">get</span>(0));   <span class="tok-comment">// An</span>

<span class="tok-type">Map</span>&lt;<span class="tok-type">String</span>, <span class="tok-type">Integer</span>&gt; ages = <span class="tok-keyword">new</span> <span class="tok-function">HashMap</span>&lt;&gt;();
ages.<span class="tok-function">put</span>(<span class="tok-string">"An"</span>, 20);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(ages.<span class="tok-function">get</span>(<span class="tok-string">"An"</span>));  <span class="tok-comment">// 20</span></code></pre>
<div class="out"><b>Output:</b><br>An<br>20</div>
<p>The <code>&lt;String&gt;</code> part is <strong>generics</strong> — it tells the collection what type it holds, so the compiler catches type errors and you avoid casting. A <code>List&lt;Student&gt;</code> can only hold Students.</p>
<h3>Worked example (all three at once)</h3>
<pre><code class="language-java"><span class="tok-type">List</span>&lt;<span class="tok-type">String</span>&gt; list = <span class="tok-keyword">new</span> <span class="tok-function">ArrayList</span>&lt;&gt;(<span class="tok-type">Arrays</span>.<span class="tok-function">asList</span>(<span class="tok-string">"An"</span>, <span class="tok-string">"Binh"</span>, <span class="tok-string">"An"</span>));
<span class="tok-type">Set</span>&lt;<span class="tok-type">String</span>&gt; set = <span class="tok-keyword">new</span> <span class="tok-function">HashSet</span>&lt;&gt;(list);   <span class="tok-comment">// duplicates dropped</span>
<span class="tok-type">Map</span>&lt;<span class="tok-type">String</span>, <span class="tok-type">Integer</span>&gt; diem = <span class="tok-keyword">new</span> <span class="tok-function">HashMap</span>&lt;&gt;();
diem.<span class="tok-function">put</span>(<span class="tok-string">"An"</span>, 8); diem.<span class="tok-function">put</span>(<span class="tok-string">"Binh"</span>, 7);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"List size = "</span> + list.<span class="tok-function">size</span>());
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Set size = "</span> + set.<span class="tok-function">size</span>());
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Diem An = "</span> + diem.<span class="tok-function">get</span>(<span class="tok-string">"An"</span>));</code></pre>
<div class="out"><b>Output:</b><br>List size = 3<br>Set size = 2<br>Diem An = 8</div>
<p>The List kept the duplicate "An" (size 3); the Set silently dropped it (size 2); the Map looked up a value by key instantly. One example, three different jobs.</p>
<div class="callout"><span class="badge">★ Beyond the syllabus</span> <b>equals() &amp; hashCode() — the contract that makes Set/Map work.</b> A HashSet/HashMap decides "same key?" by calling <code>hashCode()</code> then <code>equals()</code>. If you store your own objects (say Student) without overriding both, two "equal" students count as different — duplicates sneak into a Set and <code>map.get()</code> returns null. The rule: whenever you override <code>equals()</code>, override <code>hashCode()</code> to match. This is the single most common real-world collections bug.</div>
<div class="callout ok">Prefer collections over raw arrays in real Java: an ArrayList grows automatically, a HashSet removes duplicates for free, and a HashMap gives near-instant lookup by key. Choosing the right one is a real design decision — the same "which data structure?" question from CSI104 and MAE101.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-251" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice collections</span><span class="lc-sub">The "Collections Framework &amp; Data Structures" module on CodeLab.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1</span>
<h2>Cấu trúc dữ liệu động, mạnh mẽ</h2>
<p class="lead">Mảng cố định kích thước và thấp cấp. <strong>Java Collections Framework</strong> (CLO9) cung cấp cấu trúc dữ liệu linh hoạt, lớn lên được — ba cái bạn phải biết là <strong>List</strong>, <strong>Set</strong> và <strong>Map</strong>.</p>
<table>
  <thead><tr><th>Collection</th><th>Chứa</th><th>Dùng khi…</th></tr></thead>
  <tbody>
    <tr><td>List (ArrayList)</td><td>Một dãy có thứ tự; cho phép trùng</td><td>bạn cần một danh sách có chỉ số, lớn lên được</td></tr>
    <tr><td>Set (HashSet)</td><td>Phần tử duy nhất; không trùng</td><td>bạn cần tránh lặp</td></tr>
    <tr><td>Map (HashMap)</td><td>Cặp khoá → giá trị</td><td>bạn tra cứu theo một khoá</td></tr>
  </tbody>
</table>
<pre><code class="language-java"><span class="tok-type">List</span>&lt;<span class="tok-type">String</span>&gt; names = <span class="tok-keyword">new</span> <span class="tok-function">ArrayList</span>&lt;&gt;();
names.<span class="tok-function">add</span>(<span class="tok-string">"An"</span>);  names.<span class="tok-function">add</span>(<span class="tok-string">"Binh"</span>);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(names.<span class="tok-function">get</span>(0));   <span class="tok-comment">// An</span>

<span class="tok-type">Map</span>&lt;<span class="tok-type">String</span>, <span class="tok-type">Integer</span>&gt; ages = <span class="tok-keyword">new</span> <span class="tok-function">HashMap</span>&lt;&gt;();
ages.<span class="tok-function">put</span>(<span class="tok-string">"An"</span>, 20);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(ages.<span class="tok-function">get</span>(<span class="tok-string">"An"</span>));  <span class="tok-comment">// 20</span></code></pre>
<div class="out"><b>Kết quả:</b><br>An<br>20</div>
<p>Phần <code>&lt;String&gt;</code> là <strong>generics</strong> — nó cho collection biết chứa kiểu gì, để trình biên dịch bắt lỗi kiểu và bạn khỏi ép kiểu. Một <code>List&lt;Student&gt;</code> chỉ chứa được Student.</p>
<h3>Ví dụ có lời giải · Cả ba cùng lúc</h3>
<pre><code class="language-java"><span class="tok-type">List</span>&lt;<span class="tok-type">String</span>&gt; list = <span class="tok-keyword">new</span> <span class="tok-function">ArrayList</span>&lt;&gt;(<span class="tok-type">Arrays</span>.<span class="tok-function">asList</span>(<span class="tok-string">"An"</span>, <span class="tok-string">"Binh"</span>, <span class="tok-string">"An"</span>));
<span class="tok-type">Set</span>&lt;<span class="tok-type">String</span>&gt; set = <span class="tok-keyword">new</span> <span class="tok-function">HashSet</span>&lt;&gt;(list);   <span class="tok-comment">// loại trùng</span>
<span class="tok-type">Map</span>&lt;<span class="tok-type">String</span>, <span class="tok-type">Integer</span>&gt; diem = <span class="tok-keyword">new</span> <span class="tok-function">HashMap</span>&lt;&gt;();
diem.<span class="tok-function">put</span>(<span class="tok-string">"An"</span>, 8); diem.<span class="tok-function">put</span>(<span class="tok-string">"Binh"</span>, 7);
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"List size = "</span> + list.<span class="tok-function">size</span>());
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Set size = "</span> + set.<span class="tok-function">size</span>());
<span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Diem An = "</span> + diem.<span class="tok-function">get</span>(<span class="tok-string">"An"</span>));</code></pre>
<div class="out"><b>Kết quả:</b><br>List size = 3<br>Set size = 2<br>Diem An = 8</div>
<p>List giữ bản trùng "An" (size 3); Set lặng lẽ loại nó (size 2); Map tra một giá trị theo khoá tức thì. Một ví dụ, ba việc khác nhau.</p>
<div class="callout"><span class="badge">★ Ngoài giáo trình</span> <b>equals() &amp; hashCode() — hợp đồng làm Set/Map chạy đúng.</b> HashSet/HashMap quyết định "cùng khoá?" bằng cách gọi <code>hashCode()</code> rồi <code>equals()</code>. Nếu bạn lưu đối tượng của mình (vd Student) mà không ghi đè cả hai, hai student "bằng nhau" bị tính là khác — bản trùng lọt vào Set và <code>map.get()</code> trả null. Quy tắc: hễ ghi đè <code>equals()</code> thì ghi đè <code>hashCode()</code> cho khớp. Đây là lỗi collections hay gặp nhất trong thực tế.</div>
<div class="callout ok">Ưu tiên collections hơn mảng thô trong Java thật: một ArrayList tự lớn lên, một HashSet loại trùng miễn phí, và một HashMap cho tra cứu theo khoá gần tức thì. Chọn đúng cái là một quyết định thiết kế thật — cùng câu hỏi "cấu trúc dữ liệu nào?" từ CSI104 và MAE101.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-251" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện collections</span><span class="lc-sub">Module "Collections Framework &amp; Data Structures" trên CodeLab.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch8.mjs */
        ch8.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch8.mjs */
        ...ch8.labs,
        {
          title: 'Chapter 8 Quiz|||Quiz chương 8',
          slug: 'pro192-quiz-ch8',
          type: 'QUIZ',
          description: ch8.quizDescription,
          quiz: ch8.quiz,
        },
      ],
    },
    /* ══════════════════ CHƯƠNG 9 — LUỒNG & ĐỌC/GHI TỆP ══════════════════ */
    {
      title: 'Chapter 9 — Streams & File I/O|||Chương 9 — Luồng & Đọc/ghi tệp',
      description: 'Đọc và ghi dữ liệu ra tệp bằng luồng (stream).',
      lessons: [
        /* 📑 Học theo từng slide (pro14 1–59) — ./pro192/ch9.mjs */
        ...ch9.slides,
        {
          title: '9.1 — Reading & writing files|||9.1 — Đọc & ghi tệp',
          slug: 'pro192-9-1-file-io',
          type: 'VIDEO',
          description: 'Luồng byte vs ký tự và cách đọc/ghi tệp an toàn với ngoại lệ.',
          content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1</span>
<h2>Persisting data with streams</h2>
<p class="lead">A program&#39;s data vanishes when it stops — unless you save it to a file. Java reads and writes files through <strong>streams</strong> (CLO3): an ordered flow of data between your program and a source/target.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Byte streams (InputStream / OutputStream)</div><div class="lz-ld">Move raw bytes — for images, audio, any binary file.</div></div>
  <div class="lz-layer"><div class="lz-lt">Character streams (Reader / Writer)</div><div class="lz-ld">Move text with proper character encoding — for .txt, .csv, source files.</div></div>
</div>
<h3>Writing and reading text</h3>
<pre><code class="language-java"><span class="tok-comment">// write — try-with-resources auto-closes the file</span>
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedWriter</span> w = <span class="tok-keyword">new</span> <span class="tok-function">BufferedWriter</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileWriter</span>(<span class="tok-string">"data.txt"</span>))) {
    w.<span class="tok-function">write</span>(<span class="tok-string">"An,3.6"</span>);
    w.<span class="tok-function">newLine</span>();
} <span class="tok-keyword">catch</span> (<span class="tok-type">IOException</span> e) {
    <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Write failed: "</span> + e.<span class="tok-function">getMessage</span>());
}</code></pre>
<pre><code class="language-java"><span class="tok-comment">// read line by line</span>
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedReader</span> r = <span class="tok-keyword">new</span> <span class="tok-function">BufferedReader</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileReader</span>(<span class="tok-string">"data.txt"</span>))) {
    <span class="tok-type">String</span> line;
    <span class="tok-keyword">while</span> ((line = r.<span class="tok-function">readLine</span>()) != <span class="tok-keyword">null</span>) {
        <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(line);
    }
} <span class="tok-keyword">catch</span> (<span class="tok-type">IOException</span> e) { <span class="tok-comment">/* handle */</span> }</code></pre>
<p>Notice file I/O throws <strong>checked exceptions</strong> (IOException) — the compiler forces you to handle them (Chapter 6). And <strong>try-with-resources</strong> automatically closes the file even if an error occurs, preventing resource leaks.</p>
<h3>Worked example (write then read back)</h3>
<pre><code class="language-java"><span class="tok-comment">// 1) write two records, then 2) read them back</span>
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedWriter</span> w = <span class="tok-keyword">new</span> <span class="tok-function">BufferedWriter</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileWriter</span>(<span class="tok-string">"data.txt"</span>))) {
    w.<span class="tok-function">write</span>(<span class="tok-string">"An,3.6"</span>); w.<span class="tok-function">newLine</span>();
    w.<span class="tok-function">write</span>(<span class="tok-string">"Binh,3.1"</span>); w.<span class="tok-function">newLine</span>();
}
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedReader</span> r = <span class="tok-keyword">new</span> <span class="tok-function">BufferedReader</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileReader</span>(<span class="tok-string">"data.txt"</span>))) {
    <span class="tok-type">String</span> line;
    <span class="tok-keyword">while</span> ((line = r.<span class="tok-function">readLine</span>()) != <span class="tok-keyword">null</span>) <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Doc: "</span> + line);
}</code></pre>
<div class="out"><b>Output:</b><br>Doc: An,3.6<br>Doc: Binh,3.1</div>
<p>Data written in one run is read back the next — it survived because it lives on disk, not in memory. Each line is a record you split by comma to rebuild an object.</p>
<div class="callout"><span class="badge">Syllabus CQ17.2 &amp; CQ18.1</span> <b>Serialization — writing an object to a file and reading it back.</b> These are two of the syllabus's own constructive questions: CQ17.2 &ldquo;How to input an object into a file?&rdquo; and CQ18.1 &ldquo;How to get an object from a file?&rdquo; — core material for sessions 47&ndash;50. Writing CSV by hand works for simple data, but Java can save an <em>entire object</em> automatically: make the class <code>implements Serializable</code>, then <code>ObjectOutputStream.writeObject(student)</code> stores every field and <code>readObject()</code> reconstructs it. Modern apps go further with JSON (Jackson/Gson) so the file is human-readable and cross-language — the format behind almost every web API you will build in PRJ301.</div>
<div class="note-ct">With file I/O you can now build a complete Java program that models a domain with classes (the pillars), stores objects in collections, handles errors, and saves/loads data to files — a real, self-contained application. That is the leap PRO192 delivers. It is <strong>not</strong> the whole syllabus, though: sessions 7&ndash;9 also require <code>String</code>/<code>StringBuffer</code> and standard input with <code>Scanner</code>, CQ3.3 binary files, CQ4.1 text/UTF/Unicode encodings, CQ5.3 assertions and CQ7.2 UML class diagrams. Check those against the syllabus before the exams &mdash; they are not covered in this course yet.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1</span>
<h2>Lưu dữ liệu lâu dài bằng luồng</h2>
<p class="lead">Dữ liệu của một chương trình biến mất khi nó dừng — trừ khi bạn lưu ra tệp. Java đọc và ghi tệp qua <strong>luồng (stream)</strong> (CLO3): một dòng dữ liệu có thứ tự giữa chương trình và một nguồn/đích.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">Luồng byte (InputStream / OutputStream)</div><div class="lz-ld">Chuyển byte thô — cho ảnh, âm thanh, mọi tệp nhị phân.</div></div>
  <div class="lz-layer"><div class="lz-lt">Luồng ký tự (Reader / Writer)</div><div class="lz-ld">Chuyển văn bản với mã hoá ký tự đúng — cho .txt, .csv, tệp nguồn.</div></div>
</div>
<h3>Ghi và đọc văn bản</h3>
<pre><code class="language-java"><span class="tok-comment">// ghi — try-with-resources tự đóng tệp</span>
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedWriter</span> w = <span class="tok-keyword">new</span> <span class="tok-function">BufferedWriter</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileWriter</span>(<span class="tok-string">"data.txt"</span>))) {
    w.<span class="tok-function">write</span>(<span class="tok-string">"An,3.6"</span>);
    w.<span class="tok-function">newLine</span>();
} <span class="tok-keyword">catch</span> (<span class="tok-type">IOException</span> e) {
    <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Write failed: "</span> + e.<span class="tok-function">getMessage</span>());
}</code></pre>
<pre><code class="language-java"><span class="tok-comment">// đọc từng dòng</span>
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedReader</span> r = <span class="tok-keyword">new</span> <span class="tok-function">BufferedReader</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileReader</span>(<span class="tok-string">"data.txt"</span>))) {
    <span class="tok-type">String</span> line;
    <span class="tok-keyword">while</span> ((line = r.<span class="tok-function">readLine</span>()) != <span class="tok-keyword">null</span>) {
        <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(line);
    }
} <span class="tok-keyword">catch</span> (<span class="tok-type">IOException</span> e) { <span class="tok-comment">/* xử lý */</span> }</code></pre>
<p>Để ý đọc/ghi tệp ném <strong>ngoại lệ checked</strong> (IOException) — trình biên dịch buộc bạn xử lý (Chương 6). Và <strong>try-with-resources</strong> tự động đóng tệp kể cả khi có lỗi, ngăn rò rỉ tài nguyên.</p>
<h3>Ví dụ có lời giải · Ghi rồi đọc lại</h3>
<pre><code class="language-java"><span class="tok-comment">// 1) ghi hai bản ghi, rồi 2) đọc lại</span>
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedWriter</span> w = <span class="tok-keyword">new</span> <span class="tok-function">BufferedWriter</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileWriter</span>(<span class="tok-string">"data.txt"</span>))) {
    w.<span class="tok-function">write</span>(<span class="tok-string">"An,3.6"</span>); w.<span class="tok-function">newLine</span>();
    w.<span class="tok-function">write</span>(<span class="tok-string">"Binh,3.1"</span>); w.<span class="tok-function">newLine</span>();
}
<span class="tok-keyword">try</span> (<span class="tok-type">BufferedReader</span> r = <span class="tok-keyword">new</span> <span class="tok-function">BufferedReader</span>(<span class="tok-keyword">new</span> <span class="tok-function">FileReader</span>(<span class="tok-string">"data.txt"</span>))) {
    <span class="tok-type">String</span> line;
    <span class="tok-keyword">while</span> ((line = r.<span class="tok-function">readLine</span>()) != <span class="tok-keyword">null</span>) <span class="tok-type">System</span>.out.<span class="tok-function">println</span>(<span class="tok-string">"Doc: "</span> + line);
}</code></pre>
<div class="out"><b>Kết quả:</b><br>Doc: An,3.6<br>Doc: Binh,3.1</div>
<p>Dữ liệu ghi ở lần chạy này được đọc lại ở lần sau — nó sống sót vì nằm trên đĩa, không phải trong bộ nhớ. Mỗi dòng là một bản ghi, bạn tách theo dấu phẩy để dựng lại một đối tượng.</p>
<div class="callout"><span class="badge">Syllabus CQ17.2 &amp; CQ18.1</span> <b>Serialization — ghi một đối tượng ra tệp và đọc lại.</b> Đây là hai câu hỏi kiến tạo của chính syllabus: CQ17.2 &ldquo;Làm sao ghi một đối tượng vào tệp?&rdquo; và CQ18.1 &ldquo;Làm sao lấy một đối tượng từ tệp?&rdquo; — nội dung cốt lõi của session 47&ndash;50. Viết CSV bằng tay ổn cho dữ liệu đơn giản, nhưng Java lưu được cả <em>một đối tượng</em> tự động: cho lớp <code>implements Serializable</code>, rồi <code>ObjectOutputStream.writeObject(student)</code> lưu mọi trường và <code>readObject()</code> dựng lại nó. App hiện đại đi xa hơn với JSON (Jackson/Gson) để tệp đọc được bằng mắt và đa ngôn ngữ — định dạng đằng sau gần như mọi web API bạn sẽ xây ở PRJ301.</div>
<div class="note-ct">Có đọc/ghi tệp rồi, giờ bạn xây được một chương trình Java hoàn chỉnh mô hình một lĩnh vực bằng các lớp (các trụ cột), lưu đối tượng trong collections, xử lý lỗi, và lưu/nạp dữ liệu ra tệp — một ứng dụng thật, tự chứa. Đó là bước nhảy PRO192 mang lại. Nhưng đây <strong>chưa</strong> phải toàn bộ syllabus: session 7&ndash;9 còn yêu cầu <code>String</code>/<code>StringBuffer</code> và nhập chuẩn với <code>Scanner</code>, CQ3.3 tệp nhị phân, CQ4.1 mã hoá text/UTF/Unicode, CQ5.3 assertion và CQ7.2 sơ đồ lớp UML. Hãy đối chiếu những phần đó với syllabus trước khi thi &mdash; khóa học này chưa dạy chúng.</div>
</div>
`,
        },
        /* 🧪 Thực hành + 🗂 Thuật ngữ + 📌 Tóm tắt — ./pro192/ch9.mjs */
        ch9.practice,
        /* 🏗️ LAB CT Library (chuẩn LAB211) — ./pro192/ch9.mjs */
        ...ch9.labs,
        {
          title: 'Chapter 9 Quiz|||Quiz chương 9',
          slug: 'pro192-quiz-ch9',
          type: 'QUIZ',
          description: ch9.quizDescription,
          quiz: ch9.quiz,
        },
      ],
    },
    /* ══════════════════ PROGRESS TEST 2 ══════════════════ */
    /* Section MỚI — 🎓 LAB211 thực chiến — khung chung + cách qua review, P0011, P0021, P0056 (đợt 1), P0070, P0071, P0073 (đợt 2) — ./pro192/lab211.mjs */
    {
      title: "🎓 LAB211 in practice — pass the lecturer’s review: the shared skeleton, P0011, P0021, P0056, P0070, P0071, P0073|||🎓 LAB211 thực chiến — qua review của thầy: khung chung, P0011, P0021, P0056, P0070, P0071, P0073",
      description: "Phần TỰ THÊM: LAB211 là PRO192 làm thật. Bài đầu là cách qua review (năm cửa, tờ checklist 25 mục, lint.py, javac --release 8, câu thầy hay hỏi) trên khung chung dùng cho mọi bài; sau đó từng bài LAB211 của kỳ: đọc đề → thiết kế lớp → code đúng checklist (controller giữ repository, service không giữ) → chạy thật → lint sạch → câu thầy hỏi khi review. Code là bản ĐÃ SỬA theo review thật, đã bỏ mã sinh viên.",
      lessons: l211.lessons,
    },
    {
      title: 'Progress Test 2 (Robust programs — CLO4, 8, 9, 3)|||Progress Test 2 (Chương trình bền — CLO4, 8, 9, 3)',
      description: 'Ôn: ngoại lệ, mảng đối tượng, collections, đọc/ghi tệp.',
      lessons: [
        {
          title: 'Progress Test 2 — review|||Progress Test 2 — ôn tổng hợp',
          slug: 'pro192-progress-test-2',
          type: 'QUIZ',
          description: pt2.quizDescription,
          quiz: pt2.quiz,
        },
      ],
    },
    /* ══════════════════ NÂNG CAO 1 — GENERICS & LAMBDA ══════════════════ */
    {
      title: 'Advanced 1 — Generics, lambdas & the Stream API|||Nâng cao 1 — Generics, lambda & Stream API',
      description: 'Ngoài giáo trình: viết code Java hiện đại, ngắn gọn và an toàn kiểu.',
      lessons: [
        {
          title: 'N1.1 — Modern Java in a nutshell|||N1.1 — Java hiện đại tóm gọn',
          slug: 'pro192-n1-1-modern-java',
          type: 'VIDEO',
          description: 'Generics của riêng bạn, biểu thức lambda và xử lý dữ liệu kiểu functional.',
          content: `
<div class="ml-en">
<span class="eyebrow">Advanced 1 · Lesson N1.1</span>
<h2>Writing Java the modern way</h2>
<p class="lead">Beyond the syllabus, professional Java leans on three features that make code shorter, safer and more expressive: your own generics, lambdas, and the Stream API.</p>
<h3>Your own generic class</h3>
<p>Generics let a class work with any type safely. Instead of writing a Box for Strings and another for Integers, write one <code>Box&lt;T&gt;</code>:</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Box</span>&lt;<span class="tok-type">T</span>&gt; {
    <span class="tok-keyword">private</span> <span class="tok-type">T</span> item;
    <span class="tok-keyword">public void</span> <span class="tok-function">set</span>(<span class="tok-type">T</span> item) { <span class="tok-keyword">this</span>.item = item; }
    <span class="tok-keyword">public</span> <span class="tok-type">T</span> <span class="tok-function">get</span>() { <span class="tok-keyword">return</span> item; }
}</code></pre>
<h3>Lambdas &amp; the Stream API</h3>
<p>A <strong>lambda</strong> is a short anonymous function. Combined with the <strong>Stream API</strong>, it turns loops into readable data pipelines:</p>
<pre><code class="language-java"><span class="tok-type">List</span>&lt;<span class="tok-type">Student</span>&gt; students = ...;
students.<span class="tok-function">stream</span>()
        .<span class="tok-function">filter</span>(s -&gt; s.gpa &gt;= 3.0)      <span class="tok-comment">// keep passing students</span>
        .<span class="tok-function">map</span>(s -&gt; s.name)               <span class="tok-comment">// take their names</span>
        .<span class="tok-function">forEach</span>(<span class="tok-type">System</span>.out::println); <span class="tok-comment">// print each</span></code></pre>
<p>The same logic with a plain <code>for</code> loop is longer and easier to get wrong. Streams describe <em>what</em> you want, not the step-by-step how — the functional style from CSI104&#39;s programming paradigms, now in your hands.</p>
<div class="callout ok">You will not be examined heavily on these in PRO192, but every real Java codebase uses them. Learning generics, lambdas and streams now makes LAB211, PRJ301 and any Java job far smoother.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-253" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice modern Java</span><span class="lc-sub">The "Multithreading, Lambda &amp; Design Patterns" module on CodeLab.</span></span>
  <span class="lc-cta">PRACTICE →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Nâng cao 1 · Bài N1.1</span>
<h2>Viết Java theo cách hiện đại</h2>
<p class="lead">Ngoài giáo trình, Java chuyên nghiệp dựa vào ba tính năng làm code ngắn hơn, an toàn hơn và biểu cảm hơn: generics của riêng bạn, lambda, và Stream API.</p>
<h3>Lớp generic của riêng bạn</h3>
<p>Generics cho một lớp làm việc với bất kỳ kiểu nào một cách an toàn. Thay vì viết một Box cho String và một cái khác cho Integer, viết một <code>Box&lt;T&gt;</code>:</p>
<pre><code class="language-java"><span class="tok-keyword">public class</span> <span class="tok-type">Box</span>&lt;<span class="tok-type">T</span>&gt; {
    <span class="tok-keyword">private</span> <span class="tok-type">T</span> item;
    <span class="tok-keyword">public void</span> <span class="tok-function">set</span>(<span class="tok-type">T</span> item) { <span class="tok-keyword">this</span>.item = item; }
    <span class="tok-keyword">public</span> <span class="tok-type">T</span> <span class="tok-function">get</span>() { <span class="tok-keyword">return</span> item; }
}</code></pre>
<h3>Lambda &amp; Stream API</h3>
<p>Một <strong>lambda</strong> là một hàm ẩn danh ngắn. Kết hợp với <strong>Stream API</strong>, nó biến vòng lặp thành các đường ống dữ liệu dễ đọc:</p>
<pre><code class="language-java"><span class="tok-type">List</span>&lt;<span class="tok-type">Student</span>&gt; students = ...;
students.<span class="tok-function">stream</span>()
        .<span class="tok-function">filter</span>(s -&gt; s.gpa &gt;= 3.0)      <span class="tok-comment">// giữ sinh viên đạt</span>
        .<span class="tok-function">map</span>(s -&gt; s.name)               <span class="tok-comment">// lấy tên họ</span>
        .<span class="tok-function">forEach</span>(<span class="tok-type">System</span>.out::println); <span class="tok-comment">// in từng cái</span></code></pre>
<p>Cùng logic đó bằng vòng <code>for</code> thường thì dài hơn và dễ sai hơn. Stream mô tả <em>cái gì</em> bạn muốn, không phải từng-bước làm sao — phong cách functional từ các paradigm lập trình ở CSI104, giờ trong tay bạn.</p>
<div class="callout ok">Bạn sẽ không bị thi nặng về những cái này ở PRO192, nhưng mọi codebase Java thật đều dùng chúng. Học generics, lambda và stream bây giờ làm LAB211, PRJ301 và mọi công việc Java mượt hơn nhiều.</div>
<a class="link-card codelab" href="/code-lab/java-core?ref=%2Fcourses%2Fobject-oriented-programming%2Flearn&reflabel=PRO192%20%E2%80%94%20Object-Oriented%20Programming#module-253" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Luyện Java hiện đại</span><span class="lc-sub">Module "Multithreading, Lambda &amp; Design Patterns" trên CodeLab.</span></span>
  <span class="lc-cta">LUYỆN TẬP →</span>
</a>
</div>
`,
        },
        /* Quiz chương — ./pro192/quiz-nang-cao.mjs */
        QL_n1,
      ],
    },
    /* ══════════════════ NÂNG CAO 2 — NGUYÊN TẮC THIẾT KẾ (CAPSTONE) ══════════════════ */
    {
      title: 'Advanced 2 — Design principles: from PRO192 to real projects|||Nâng cao 2 — Nguyên tắc thiết kế: từ PRO192 tới dự án thật',
      description: 'Ngoài giáo trình — bài tổng kết: SOLID và tư duy thiết kế tốt.',
      lessons: [
        {
          title: 'N2.1 — Good OO design & SOLID basics|||N2.1 — Thiết kế OO tốt & SOLID cơ bản',
          slug: 'pro192-n2-1-solid',
          type: 'VIDEO',
          description: 'Không chỉ code chạy — code dễ đọc, dễ sửa, dễ mở rộng.',
          content: `
<div class="ml-en">
<span class="eyebrow">Advanced 2 · Lesson N2.1</span>
<h2>Beyond "it works" — designing well</h2>
<p class="lead">PRO192 teaches you the OOP mechanics. This capstone is about using them <em>well</em> — the difference between code that merely runs and code a team can live with for years. The industry summarizes good OO design as <strong>SOLID</strong>.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">S — Single Responsibility</div><div class="lz-ld">A class should do one thing. A Student class holds student data; it should not also print reports or save files.</div></div>
  <div class="lz-layer"><div class="lz-lt">O — Open/Closed</div><div class="lz-ld">Open to extension, closed to modification. Add new behavior with new subclasses/implementations, not by rewriting existing code.</div></div>
  <div class="lz-layer"><div class="lz-lt">L — Liskov Substitution</div><div class="lz-ld">A subclass should work anywhere its parent is expected, without surprises.</div></div>
  <div class="lz-layer"><div class="lz-lt">I — Interface Segregation</div><div class="lz-ld">Prefer small, focused interfaces over one giant one.</div></div>
  <div class="lz-layer"><div class="lz-lt">D — Dependency Inversion</div><div class="lz-ld">Depend on interfaces (abstractions), not concrete classes — so parts can be swapped.</div></div>
</div>
<p>You have already met the tools these principles rely on: encapsulation (hide details), inheritance and interfaces (extend without modifying), polymorphism (swap implementations). SOLID is just the wisdom of <em>when</em> to use each.</p>
<div class="callout ok">A practical habit from day one: give each class one clear job, keep fields private, program to interfaces where things might change, and prefer composition (has-a) over deep inheritance trees. These small choices are the difference between a maintainable assignment and a tangled mess.</div>
<div class="note-ct">Congratulations on completing PRO192. You have made the leap from writing procedures to designing systems of cooperating objects — with encapsulation, inheritance, polymorphism, abstraction, exceptions, collections and file I/O. This mindset carries directly into LAB211, PRJ301 and every software project ahead.</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Nâng cao 2 · Bài N2.1</span>
<h2>Vượt ra ngoài "nó chạy" — thiết kế cho tốt</h2>
<p class="lead">PRO192 dạy bạn cơ chế OOP. Bài tổng kết này là về dùng chúng <em>cho tốt</em> — khác biệt giữa code chỉ chạy và code mà một đội có thể sống chung nhiều năm. Ngành tóm tắt thiết kế OO tốt bằng <strong>SOLID</strong>.</p>
<div class="lz-stack">
  <div class="lz-layer"><div class="lz-lt">S — Trách nhiệm đơn (Single Responsibility)</div><div class="lz-ld">Một lớp nên làm một việc. Lớp Student giữ dữ liệu sinh viên; nó không nên vừa in báo cáo vừa lưu tệp.</div></div>
  <div class="lz-layer"><div class="lz-lt">O — Mở/Đóng (Open/Closed)</div><div class="lz-ld">Mở để mở rộng, đóng để sửa đổi. Thêm hành vi mới bằng lớp con/cài đặt mới, không phải viết lại code cũ.</div></div>
  <div class="lz-layer"><div class="lz-lt">L — Thay thế Liskov</div><div class="lz-ld">Một lớp con nên hoạt động ở bất cứ đâu lớp cha được mong đợi, không gây bất ngờ.</div></div>
  <div class="lz-layer"><div class="lz-lt">I — Tách interface</div><div class="lz-ld">Ưu tiên nhiều interface nhỏ, tập trung hơn một cái khổng lồ.</div></div>
  <div class="lz-layer"><div class="lz-lt">D — Đảo ngược phụ thuộc</div><div class="lz-ld">Phụ thuộc vào interface (trừu tượng), không phải lớp cụ thể — để các phần thay được.</div></div>
</div>
<p>Bạn đã gặp các công cụ mà những nguyên tắc này dựa vào: đóng gói (giấu chi tiết), kế thừa và interface (mở rộng không sửa đổi), đa hình (thay cài đặt). SOLID chỉ là trí khôn về <em>khi nào</em> dùng mỗi cái.</p>
<div class="callout ok">Một thói quen thực tế từ ngày đầu: cho mỗi lớp một việc rõ, giữ trường private, lập trình theo interface ở nơi có thể thay đổi, và ưu tiên kết hợp (has-a) hơn cây kế thừa sâu. Những lựa chọn nhỏ này là khác biệt giữa một bài dễ bảo trì và một mớ bòng bong.</div>
<div class="note-ct">Chúc mừng bạn hoàn thành PRO192. Bạn đã thực hiện bước nhảy từ viết thủ tục sang thiết kế hệ thống các đối tượng hợp tác — với đóng gói, kế thừa, đa hình, trừu tượng, ngoại lệ, collections và đọc/ghi tệp. Tư duy này đi thẳng vào LAB211, PRJ301 và mọi dự án phần mềm phía trước.</div>
</div>
`,
        },
        /* 🧩 Bài bổ sung — ./pro192/adv2.mjs */
        ...adv2.extrasEnd,
        /* Quiz chương — ./pro192/quiz-nang-cao.mjs */
        QL_n2,
      ],
    },
    /* ⭐ Chuyên sâu — ngoài giáo trình, slide TỰ DỰNG — ./pro192/chuyen-sau.mjs */
    {
      title: "⭐ Advanced — Modern Java and Spring readiness: generics, lambdas, streams, Java 17–21, JVM, OO design, SOLID, patterns, threads|||⭐ Chuyên sâu — Java hiện đại & sẵn sàng Spring: generics, lambda, stream, Java 17–21, JVM, thiết kế OO, SOLID, mẫu, đa luồng",
      description: "Phần TỰ THÊM ngoài giáo trình trường (đánh dấu ⭐, slide tự dựng): đưa người học từ Java 8 của phòng thi tới Java 17/21 mà Spring Boot 4 dùng — generics & lambda, Stream API & Optional, record/sealed/pattern matching, equals/hashCode/bất biến, bên trong JVM & GC, thiết kế OO sẵn cho Spring (DI), Maven + JUnit đầu tiên và 40 câu phỏng vấn Java core, SOLID + sáu mẫu thiết kế GoF (Strategy, Factory, Singleton, Builder, Observer, Template Method) và đa luồng cơ bản (race condition đo thật, synchronized/Atomic, deadlock, ExecutorService, CompletableFuture). Mọi code chạy thật.",
      lessons: cs.lessons,
    },
    /* Section MỚI — 🏁 Dự án cuối khoá — CT Library 1.0 (đặc tả + làm mẫu + rubric; thi DA1 + DA-FE1) — ./pro192/du-an.mjs */
    {
      title: "🏁 Final project — CT Library 1.0|||🏁 Dự án cuối khoá — CT Library 1.0",
      description: "Phần TỰ THÊM: dự án cuối khoá ghép 9 lab CT Library thành một ứng dụng thật — đặc tả như việc thật (user story, quy tắc nghiệp vụ: mượn tối đa 3/5, hạn 14/7/3 ngày, phạt theo ngày, khoá thẻ khi nợ > 50.000đ), dữ liệu mẫu tất định 200 tài liệu · 300 thành viên · 2.000 lượt mượn, ba báo cáo, kiến trúc theo chuẩn review LAB211 và sơ đồ lớp, làm mẫu phần khó, bộ chấm hai lần chạy, rubric 100 điểm; rồi bản thi có giờ 90 phút kiểu PE (PRO192-DA1) và trắc nghiệm tổng 50 câu (PRO192-DA-FE1) trong Phòng thi; chặng tiếp: PostgreSQL, CTDL tự viết, Spring Boot — cùng interface.",
      lessons: da.lessons,
    },
    {
      "title": "Final Exam|||Thi cuối kỳ",
      "description": "Hai cột điểm nặng nhất: PE (thi thực hành, 85 phút, 30%) và FE (thi cuối kỳ, 60 phút, 30%, phải đạt ≥4/10). Syllabus không nêu dạng câu hỏi của FE — hai bài dưới nói rõ cái gì là số liệu chính thức, cái gì là suy ra.",
      "lessons": [
        {
          "title": "PE — Practical Exam (85 min, 30%)|||PE — Thi thực hành (85 phút, 30%)",
          "slug": "pro192-final-exam-pe",
          "type": "article",
          "description": "Số liệu thật: syllabus 85 phút, 30%, điều kiện >0; 14 đề PE thật — 11 đề là 4 câu viết lớp theo UML (2+3+3+2 hoặc 2+3+2+3), 3 đề là 1 câu đọc–ghi tệp; chấm tự động bằng test case so output. Luyện thế nào trên Java 8/NetBeans.",
          "content": "\n<div class=\"ml-en\">\n<span class=\"eyebrow\">Assessment · PE</span>\n<h2>PE — Practical Exam (85 minutes, 30% of the subject)</h2>\n<p class=\"lead\">These are the syllabus's own numbers, not a guess: the PRO192 Practical Exam is an <strong>on-going</strong> assessment, <strong>1 part</strong>, <strong>85 minutes</strong>, worth <strong>30%</strong>, with completion criterion <strong>&gt; 0</strong> &mdash; score zero on it and you fail the subject however good everything else is. It is the single heaviest component, equal to the final exam.</p>\n<div class=\"callout warn\"><span class=\"badge\">Corrected 12/12/2026</span> An earlier version of this lesson guessed that the PE is &ldquo;one CRUD program with a menu&rdquo;. The real papers say otherwise. Everything below is counted from the <strong>14 real PE papers</strong> now in the <a href=\"/exam?course=PRO192&amp;kind=PE\">exam room</a> (PE1&ndash;PE14, terms SP25 &rarr; SU26), not inferred from the CLOs. (The exam room times practice papers at 90 minutes; the syllabus says <strong>85</strong> &mdash; plan for 85.)</div>\n<h3>What the real papers look like (counted from 14 papers)</h3>\n<table>\n<thead><tr><th>Format</th><th>Papers</th><th>Shape</th><th>Marks</th></tr></thead>\n<tbody>\n<tr><td><strong>Classic: 4 questions, write classes from a UML-style spec</strong></td><td><strong>11 / 14</strong></td><td>NetBeans given project per question; a compiled <code>Main.class</code> harness asks for input, calls your class and prints <code>OUTPUT:</code> + the result</td><td><strong>2 + 3 + 3 + 2</strong> (7 papers) or <strong>2 + 3 + 2 + 3</strong> (4 papers) = 10</td></tr>\n<tr><td>Newer: 1 question, file I/O</td><td>3 / 14 (PE3, PE5, PE9)</td><td>interface + abstract base class + subclasses (+ an <code>ArrayList</code> store); the program reads commands from <code>input.txt</code> and writes <code>output.txt</code></td><td>10 in one question</td></tr>\n</tbody>\n</table>\n<p>There is <strong>no menu loop and no &ldquo;add / display / update / delete&rdquo; program</strong> in any of the 14 papers. In the classic format the four questions are almost always the same four kinds:</p>\n<table>\n<thead><tr><th>Question</th><th>What you write</th><th>Lesson</th></tr></thead>\n<tbody>\n<tr><td>Q1 (2 marks)</td><td>One encapsulated class exactly as the spec lists it: <code>-name: String</code>, <code>-price: int</code>, two constructors, getters/setters, sometimes a <code>toString()</code> or a small string rule</td><td>2.1, 3.1</td></tr>\n<tr><td>Q2 (3 marks)</td><td>A superclass + subclass (<code>Ladder</code> / <code>SpecLadder</code>, <code>Car</code> / <code>SpecCar</code>&hellip;): <code>super(...)</code> in the constructor, an overridden <code>toString()</code> in a given format, plus <code>setData()</code> / <code>getValue()</code> doing string or digit manipulation</td><td>4.1, 4.2</td></tr>\n<tr><td>Q3 (2&ndash;3 marks)</td><td>A class + <code>MyX implements IX</code> where the interface (given as bytecode) has <code>f1 / f2 / f3(List&lt;X&gt; t)</code>: find or sum, modify or sort, remove items matching a rule</td><td>5.1, 8.1</td></tr>\n<tr><td>Q4 (2&ndash;3 marks)</td><td>Implement a given interface of string / number utilities (<code>f1(String)</code> counts something, <code>f2(String)</code> transforms the string)</td><td>5.1, 1.F (String)</td></tr>\n</tbody>\n</table>\n<h3>How it is marked</h3>\n<ul>\n<li><b>Automated marking software runs your <code>.jar</code> against test cases</b> (TC1, TC2&hellip; per question) and compares what is printed after <code>OUTPUT:</code>. A program that is &ldquo;almost right&rdquo; but prints one extra space fails that test case.</li>\n<li><b>Names must match the spec exactly</b> &mdash; class, method, field, parameter types. <code>getprice()</code> instead of <code>getPrice()</code> means the harness cannot even call it.</li>\n<li><b>Submission layout matters:</b> for each question a <code>run</code> folder (the built <code>.jar</code>) and a <code>src</code> folder (the whole project). Wrong folder or file names &rArr; the marker cannot find the jar &rArr; 0 for that question.</li>\n</ul>\n<h3>How to prepare, specifically</h3>\n<ul>\n<li><b>Do the real papers on a timer.</b> Open PE1&ndash;PE14 in the exam room; each one is 4 short, independent questions, so practise the rhythm: Q1 in ~10 minutes, Q2 and Q3 in ~20 each, Q4 in ~15, the rest for checking.</li>\n<li><b>Translate UML to Java without thinking.</b> <code>-</code> = <code>private</code>, <code>+</code> = <code>public</code>, <code>name: Type</code> = field, <code>+X()</code> = default constructor. This is Q1's 2 marks and the base of every other question.</li>\n<li><b>Drill the small String / digit routines:</b> count uppercase vs lowercase, replace the k-th character, find the shortest / longest, sum digits, test even digits, primes. Q2&ndash;Q4 are mostly these.</li>\n<li><b>Drill <code>List</code> processing:</b> min/max by a field, sum with a condition, sort with a <code>Comparator</code>, remove while iterating (use an <code>Iterator</code> or <code>removeIf</code>, never <code>list.remove(i)</code> inside a forward for-each).</li>\n<li><b>Run the given <code>Main</code> after every question</b> and check each test case's output by hand against the spec. A question that compiles and passes 2 of 3 test cases beats a &ldquo;complete&rdquo; one that does not compile.</li>\n<li><b>Match the required output format exactly</b> &mdash; separators (<code>, </code>), parentheses, decimal places.</li>\n<li><b>Write Java 8.</b> The syllabus names the Java 8 Specification. Arrow <code>switch</code>, <code>var</code>, <code>if (x instanceof Dog d)</code> and text blocks all fail to compile on JDK 8 &mdash; use the classic forms.</li>\n<li><b>Also practise one file-I/O paper</b> (PE3, PE5 or PE9): read <code>input.txt</code> line by line, dispatch on the command, write <code>output.txt</code>. 3 of the 14 papers use that shape.</li>\n</ul>\n</div>\n<div class=\"ml-vi\">\n<span class=\"eyebrow\">Đánh giá · PE</span>\n<h2>PE — Thi thực hành (85 phút, 30% điểm môn)</h2>\n<p class=\"lead\">Đây là số liệu của chính syllabus, không phải phỏng đoán: Practical Exam của PRO192 là đánh giá <strong>on-going</strong>, <strong>1 phần</strong>, <strong>85 phút</strong>, trọng số <strong>30%</strong>, điều kiện hoàn thành <strong>&gt; 0</strong> &mdash; bị 0 điểm ở đây là trượt môn dù mọi thứ khác tốt tới đâu. Đây là thành phần nặng nhất, ngang với bài thi cuối kỳ.</p>\n<div class=\"callout warn\"><span class=\"badge\">Đính chính 12/12/2026</span> Bản trước của bài này đoán PE là &ldquo;một chương trình CRUD có menu&rdquo;. Đề thật nói khác. Mọi thứ dưới đây được <strong>đếm từ 14 đề PE thật</strong> đã có trong <a href=\"/exam?course=PRO192&amp;kind=PE\">phòng thi</a> (PE1&ndash;PE14, các kỳ SP25 &rarr; SU26), không suy ra từ CLO. (Phòng thi luyện đặt 90 phút cho mỗi đề; syllabus ghi <strong>85 phút</strong> &mdash; hãy tính theo 85.)</div>\n<h3>Đề thật trông thế nào (đếm trên 14 đề)</h3>\n<table>\n<thead><tr><th>Dạng</th><th>Số đề</th><th>Hình dạng</th><th>Điểm</th></tr></thead>\n<tbody>\n<tr><td><strong>Cổ điển: 4 câu, viết lớp theo đặc tả kiểu UML</strong></td><td><strong>11 / 14</strong></td><td>Mỗi câu một project NetBeans given; một <code>Main.class</code> đã biên dịch hỏi input, gọi lớp bạn viết rồi in <code>OUTPUT:</code> + kết quả</td><td><strong>2 + 3 + 3 + 2</strong> (7 đề) hoặc <strong>2 + 3 + 2 + 3</strong> (4 đề) = 10</td></tr>\n<tr><td>Dạng mới: 1 câu, đọc–ghi tệp</td><td>3 / 14 (PE3, PE5, PE9)</td><td>interface + lớp cha abstract + các lớp con (+ kho <code>ArrayList</code>); chương trình đọc lệnh từ <code>input.txt</code>, ghi <code>output.txt</code></td><td>10 điểm trong một câu</td></tr>\n</tbody>\n</table>\n<p>Trong cả 14 đề <strong>không có vòng menu nào, cũng không có chương trình &ldquo;thêm / hiện / sửa / xoá&rdquo;</strong>. Ở dạng cổ điển, bốn câu gần như luôn là bốn kiểu sau:</p>\n<table>\n<thead><tr><th>Câu</th><th>Bạn viết gì</th><th>Bài</th></tr></thead>\n<tbody>\n<tr><td>Câu 1 (2 điểm)</td><td>Một lớp đóng gói đúng như đặc tả liệt kê: <code>-name: String</code>, <code>-price: int</code>, hai constructor, getter/setter, đôi khi thêm <code>toString()</code> hoặc một quy tắc chuỗi nhỏ</td><td>2.1, 3.1</td></tr>\n<tr><td>Câu 2 (3 điểm)</td><td>Lớp cha + lớp con (<code>Ladder</code> / <code>SpecLadder</code>, <code>Car</code> / <code>SpecCar</code>&hellip;): <code>super(...)</code> trong constructor, ghi đè <code>toString()</code> theo định dạng cho sẵn, thêm <code>setData()</code> / <code>getValue()</code> xử lý chuỗi hoặc chữ số</td><td>4.1, 4.2</td></tr>\n<tr><td>Câu 3 (2&ndash;3 điểm)</td><td>Một lớp + <code>MyX implements IX</code>, trong đó interface (cho sẵn dạng bytecode) có <code>f1 / f2 / f3(List&lt;X&gt; t)</code>: tìm hoặc tính tổng, sửa hoặc sắp xếp, xoá phần tử thoả một quy tắc</td><td>5.1, 8.1</td></tr>\n<tr><td>Câu 4 (2&ndash;3 điểm)</td><td>Cài đặt một interface cho sẵn gồm hàm xử lý chuỗi / số (<code>f1(String)</code> đếm gì đó, <code>f2(String)</code> biến đổi chuỗi)</td><td>5.1, 1.F (String)</td></tr>\n</tbody>\n</table>\n<h3>Chấm thế nào</h3>\n<ul>\n<li><b>Phần mềm chấm tự động chạy tệp <code>.jar</code> của bạn với các test case</b> (TC1, TC2&hellip; cho từng câu) và so phần được in sau <code>OUTPUT:</code>. Bài &ldquo;gần đúng&rdquo; nhưng in thừa một dấu cách là trượt test case đó.</li>\n<li><b>Tên phải khớp đúng đặc tả</b> &mdash; tên lớp, tên phương thức, trường, kiểu tham số. Viết <code>getprice()</code> thay vì <code>getPrice()</code> thì harness không gọi được luôn.</li>\n<li><b>Cách nộp quan trọng:</b> mỗi câu một thư mục <code>run</code> (tệp <code>.jar</code> đã build) và một thư mục <code>src</code> (toàn bộ project). Sai tên thư mục/tệp &rArr; phần mềm chấm không tìm thấy jar &rArr; câu đó 0 điểm.</li>\n</ul>\n<h3>Luyện cụ thể thế nào</h3>\n<ul>\n<li><b>Làm đề thật có bấm giờ.</b> Mở PE1&ndash;PE14 trong phòng thi; mỗi đề là 4 câu ngắn, độc lập, nên luyện nhịp: câu 1 khoảng 10 phút, câu 2 và câu 3 mỗi câu khoảng 20, câu 4 khoảng 15, phần còn lại để soát.</li>\n<li><b>Dịch UML sang Java thành phản xạ.</b> <code>-</code> = <code>private</code>, <code>+</code> = <code>public</code>, <code>name: Type</code> = trường, <code>+X()</code> = constructor mặc định. Đó là 2 điểm câu 1 và là nền của mọi câu khác.</li>\n<li><b>Luyện các thủ tục chuỗi / chữ số nhỏ:</b> đếm chữ hoa với chữ thường, thay ký tự thứ k, tìm chuỗi ngắn nhất / dài nhất, tổng chữ số, kiểm chữ số chẵn, số nguyên tố. Câu 2&ndash;4 chủ yếu là những thứ này.</li>\n<li><b>Luyện xử lý <code>List</code>:</b> min/max theo một trường, tổng có điều kiện, sắp xếp bằng <code>Comparator</code>, xoá trong lúc duyệt (dùng <code>Iterator</code> hoặc <code>removeIf</code>, đừng bao giờ <code>list.remove(i)</code> trong vòng for-each chạy xuôi).</li>\n<li><b>Chạy <code>Main</code> given sau mỗi câu</b> và tự đối chiếu output từng test case với đặc tả. Một câu biên dịch được và qua 2/3 test case ăn điểm hơn bản &ldquo;hoàn chỉnh&rdquo; không biên dịch nổi.</li>\n<li><b>Khớp đúng định dạng output yêu cầu</b> &mdash; dấu phân cách (<code>, </code>), ngoặc, số chữ số thập phân.</li>\n<li><b>Viết Java 8.</b> Syllabus nêu Java 8 Specification. <code>switch</code> mũi tên, <code>var</code>, <code>if (x instanceof Dog d)</code> và text block đều không biên dịch được trên JDK 8 &mdash; hãy dùng dạng cổ điển.</li>\n<li><b>Làm thêm ít nhất một đề dạng đọc–ghi tệp</b> (PE3, PE5 hoặc PE9): đọc <code>input.txt</code> từng dòng, rẽ nhánh theo lệnh, ghi <code>output.txt</code>. 3/14 đề dùng dạng này.</li>\n</ul>\n</div>"
        },
        {
          "title": "FE — Final Exam (60 min, 30%, gate 4/10)|||FE — Thi cuối kỳ (60 phút, 30%, cổng 4/10)",
          "slug": "pro192-final-exam-fe",
          "type": "article",
          "description": "Syllabus cho gì (60 phút, 30%, ≥4) và KHÔNG cho gì (format, số câu). Lộ trình ôn theo 9 CLO + câu mẫu.",
          "content": "\n<div class=\"ml-en\">\n<span class=\"eyebrow\">Assessment · FE</span>\n<h2>FE — Final Exam (60 minutes, 30%, must reach 4/10)</h2>\n<p class=\"lead\">What the syllabus actually states about the PRO192 final &mdash; and, just as important, what it does not:</p>\n<table>\n<thead><tr><th>Field</th><th>Value (syllabus ID 12038)</th></tr></thead>\n<tbody>\n<tr><td>Category / type</td><td>Final Exam</td></tr>\n<tr><td>Parts</td><td>1</td></tr>\n<tr><td>Weight</td><td><strong>30%</strong></td></tr>\n<tr><td>Duration</td><td><strong>60 minutes</strong></td></tr>\n<tr><td>Completion criterion</td><td><strong>&ge; 4</strong>/10 &mdash; below that you fail the subject whatever your average</td></tr>\n<tr><td>Question type</td><td><strong>Not stated in the syllabus</strong></td></tr>\n<tr><td>Number of questions</td><td><strong>Not stated in the syllabus</strong></td></tr>\n</tbody>\n</table>\n<div class=\"callout warn\"><span class=\"badge\">Correction</span> This page used to assert that the FE is &ldquo;a computer-graded multiple-choice test&rdquo; and to send you to Lesson 0.2 for a question count. Neither is in the syllabus: the assessment table gives category, parts, weight, completion criterion and duration &mdash; nothing about format. Ask your lecturer or check the FLM for your term, and treat the sample below as practice on the subject content, not as proof of a format.</div>\n<h3>Revise by what is examinable, not by format</h3>\n<p>Whatever the paper looks like, it has 60 minutes to cover nine CLOs. Work through them in this order &mdash; each links to the lesson that answers the syllabus's own constructive questions:</p>\n<ul>\n<li><b>CLO1, CLO5, CLO6 &mdash; the four pillars and class relationships.</b> Encapsulation, inheritance, polymorphism, abstraction; <code>this</code> vs <code>super</code> (CQ7.1, CQ11.2); overloading vs overriding (CQ15.1); <code>static</code>/<code>abstract</code>/<code>final</code>/access modifiers (CQ14.2). Lessons 1.1, 2.1, 3.1, 4.1, 4.2.</li>\n<li><b>CLO7 &mdash; abstract classes &amp; interfaces.</b> Interface members including default methods (CQ13.3), when to choose which. Lesson 5.1.</li>\n<li><b>CLO4 &mdash; exceptions.</b> Checked vs unchecked, <code>try/catch/finally</code>, <code>throw</code> vs <code>throws</code> (CQ5.2). Lesson 6.1.</li>\n<li><b>CLO2 &mdash; Java syntax.</b> Primitives, casting (CQ9.2), <code>instanceof</code> (CQ10.1), parameter vs argument (CQ8.2), array arguments (CQ17.1). Lessons 1.2, 4.2.</li>\n<li><b>CLO8, CLO9 &mdash; object arrays and collections.</b> List / Set / Map and what each guarantees. Lessons 7.1, 8.1.</li>\n<li><b>CLO3 &mdash; streams.</b> Reading and writing text files, and writing/reading an object (CQ17.2, CQ18.1). Lesson 9.1.</li>\n</ul>\n<h3>In the room</h3>\n<ul>\n<li>Pace yourself: divide 60 minutes by the number of items you are given, flag hard ones and return at the end.</li>\n<li>For code items, trace the program on paper line by line &mdash; predicted output beats intuition, especially on overriding and on <code>finally</code>.</li>\n<li>Eliminate clearly wrong options first, then choose among the rest. Never leave a gated paper blank: 4/10 is the gate.</li>\n</ul>\n<div class=\"callout\"><span class=\"badge\">Sample</span> The questions below are <strong>sample questions</strong> drawn from this course, to practise the content. Real past papers are added in the exam room.</div>\n</div>\n<div class=\"ml-vi\">\n<span class=\"eyebrow\">Đánh giá · FE</span>\n<h2>FE — Thi cuối kỳ (60 phút, 30%, phải đạt 4/10)</h2>\n<p class=\"lead\">Syllabus thực sự nói gì về bài thi cuối PRO192 &mdash; và quan trọng không kém, nó KHÔNG nói gì:</p>\n<table>\n<thead><tr><th>Mục</th><th>Giá trị (syllabus ID 12038)</th></tr></thead>\n<tbody>\n<tr><td>Loại</td><td>Final Exam</td></tr>\n<tr><td>Số phần</td><td>1</td></tr>\n<tr><td>Trọng số</td><td><strong>30%</strong></td></tr>\n<tr><td>Thời lượng</td><td><strong>60 phút</strong></td></tr>\n<tr><td>Điều kiện hoàn thành</td><td><strong>&ge; 4</strong>/10 &mdash; dưới mức đó là trượt môn dù trung bình bao nhiêu</td></tr>\n<tr><td>Dạng câu hỏi</td><td><strong>Syllabus không nêu</strong></td></tr>\n<tr><td>Số câu</td><td><strong>Syllabus không nêu</strong></td></tr>\n</tbody>\n</table>\n<div class=\"callout warn\"><span class=\"badge\">Đính chính</span> Trang này trước đây khẳng định FE là &ldquo;bài trắc nghiệm máy chấm&rdquo; và bảo bạn xem Bài 0.2 để biết số câu. Cả hai đều không có trong syllabus: bảng đánh giá chỉ cho loại, số phần, trọng số, điều kiện hoàn thành và thời lượng &mdash; không nói gì về format. Hãy hỏi giảng viên hoặc xem FLM của kỳ bạn học, và coi phần câu mẫu bên dưới là luyện nội dung môn, không phải bằng chứng về format.</div>\n<h3>Ôn theo phạm vi thi, đừng ôn theo format</h3>\n<p>Đề trông thế nào đi nữa thì nó cũng chỉ có 60 phút để phủ chín CLO. Hãy đi theo thứ tự này &mdash; mỗi mục dẫn tới bài trả lời đúng các câu hỏi kiến tạo của syllabus:</p>\n<ul>\n<li><b>CLO1, CLO5, CLO6 &mdash; bốn trụ cột và quan hệ giữa các lớp.</b> Đóng gói, kế thừa, đa hình, trừu tượng; <code>this</code> vs <code>super</code> (CQ7.1, CQ11.2); overloading vs overriding (CQ15.1); <code>static</code>/<code>abstract</code>/<code>final</code>/access modifier (CQ14.2). Bài 1.1, 2.1, 3.1, 4.1, 4.2.</li>\n<li><b>CLO7 &mdash; abstract class &amp; interface.</b> Thành viên của interface kể cả default method (CQ13.3), khi nào chọn cái nào. Bài 5.1.</li>\n<li><b>CLO4 &mdash; ngoại lệ.</b> Checked vs unchecked, <code>try/catch/finally</code>, <code>throw</code> vs <code>throws</code> (CQ5.2). Bài 6.1.</li>\n<li><b>CLO2 &mdash; cú pháp Java.</b> Kiểu nguyên thuỷ, ép kiểu (CQ9.2), <code>instanceof</code> (CQ10.1), tham số vs đối số (CQ8.2), truyền mảng (CQ17.1). Bài 1.2, 4.2.</li>\n<li><b>CLO8, CLO9 &mdash; mảng đối tượng và collections.</b> List / Set / Map và cái nào bảo đảm gì. Bài 7.1, 8.1.</li>\n<li><b>CLO3 &mdash; luồng.</b> Đọc/ghi tệp văn bản, và ghi/đọc một đối tượng (CQ17.2, CQ18.1). Bài 9.1.</li>\n</ul>\n<h3>Trong phòng thi</h3>\n<ul>\n<li>Chia thời gian: lấy 60 phút chia cho số câu được giao, đánh dấu câu khó và quay lại ở cuối.</li>\n<li>Với câu về code, hãy trace chương trình trên giấy từng dòng &mdash; output dự đoán thắng trực giác, nhất là ở ghi đè và ở <code>finally</code>.</li>\n<li>Loại phương án sai rõ ràng trước rồi mới chọn. Đừng bao giờ bỏ trống bài có cổng điểm: 4/10 là cửa.</li>\n</ul>\n<div class=\"callout\"><span class=\"badge\">Câu mẫu</span> Các câu dưới đây là <strong>câu mẫu</strong> lấy từ chính khóa học để luyện nội dung. Đề thi thật được thêm ở trang phòng thi.</div>\n</div>",
          "quiz": {
            "timeLimitSeconds": 360,
            "questions": [
              {
                "id": "q1",
                "points": 1,
                "question": "The main idea of OOP is to…|||Ý tưởng chính của OOP là…",
                "options": [
                  "keep data and functions separate|||giữ dữ liệu và hàm tách rời",
                  "bundle related data and behavior into objects|||gom dữ liệu và hành vi liên quan vào các đối tượng",
                  "avoid using functions|||tránh dùng hàm",
                  "only use global variables|||chỉ dùng biến toàn cục"
                ],
                "correctIndex": 1
              },
              {
                "id": "q2",
                "points": 1,
                "question": "A class is a…, and an object is a…|||Một lớp là…, và một đối tượng là…",
                "options": [
                  "concrete instance … blueprint|||thể hiện cụ thể … khuôn mẫu",
                  "blueprint … concrete instance of it|||khuôn mẫu … thể hiện cụ thể của nó",
                  "function … variable|||hàm … biến",
                  "they are the same|||chúng như nhau"
                ],
                "correctIndex": 1
              },
              {
                "id": "q3",
                "points": 1,
                "question": "In Java, code must be written…|||Trong Java, code phải được viết…",
                "options": [
                  "as free-standing functions|||thành các hàm độc lập",
                  "inside a class|||bên trong một lớp",
                  "only in the main file|||chỉ trong file main",
                  "without any structure|||không cấu trúc nào"
                ],
                "correctIndex": 1
              },
              {
                "id": "q4",
                "points": 1,
                "question": "To print a line in Java you use…|||Để in một dòng trong Java bạn dùng…",
                "options": [
                  "printf(...)",
                  "System.out.println(...)",
                  "cout <<",
                  "print()"
                ],
                "correctIndex": 1
              },
              {
                "id": "q5",
                "points": 1,
                "question": "To compare the contents of two Strings in Java, use…|||Để so sánh nội dung hai String trong Java, dùng…",
                "options": [
                  "==",
                  ".equals()",
                  ">",
                  ".compare"
                ],
                "correctIndex": 1
              },
              {
                "id": "q6",
                "points": 1,
                "question": "The three main parts of a class are…|||Ba phần chính của một lớp là…",
                "options": [
                  "fields, methods, constructors|||trường, phương thức, constructor",
                  "loops, arrays, pointers|||vòng lặp, mảng, con trỏ",
                  "imports, packages, comments|||import, package, chú thích",
                  "input, process, output|||nhập, xử lý, xuất"
                ],
                "correctIndex": 0
              }
            ]
          }
        },
        /* 🧩 Bài bổ sung — ./pro192/fe.mjs */
        ...fe.extrasEnd,
      ]
    },
  ],
};
