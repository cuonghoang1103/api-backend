/** SWP391 · R.2 — dựng khung dự án React + Spring Boot + PostgreSQL (26/12/2026). Mã lấy từ nhanhSpring-ma.mjs (tệp đã chạy thật). */
import { java, sql, bash, yml, props, out, js } from '../../courses/spring-boot/_chung.mjs';
import { L, bang, ds, mo, chu } from './nhanhSpring-1.mjs';
import { MA, RA } from './nhanhSpring-ma.mjs';

const CAY = `
library/
├── README.md               how to run it on a new laptop
├── .gitignore
├── .env.example            names of the variables, no real values
├── docs/                   SRS, SDS, decisions.md, ai-usage.md
├── .github/workflows/ci.yml
├── backend/                Spring Boot, port 8080
│   ├── pom.xml
│   ├── mvnw  mvnw.cmd      Maven without installing Maven
│   └── src
│       ├── main/java/com/example/library
│       │   ├── LibraryApplication.java
│       │   ├── common/     error format, page format
│       │   ├── member/     one package per function
│       │   ├── book/
│       │   └── loan/
│       ├── main/resources
│       │   ├── application.properties
│       │   └── db/migration/   V1__..., V2__...
│       └── test/java/com/example/library/loan/
└── frontend/               React + Vite, port 5173
    ├── package.json
    ├── vite.config.js
    └── src
        ├── main.jsx
        ├── api/            the only place that calls fetch
        ├── pages/          one file per screen
        └── components/`;

const GITIGNORE = `
# secrets and personal settings
.env
.env.local
# backend
backend/target/
# frontend
node_modules/
frontend/dist/
# editors
.idea/
.vscode/*
!.vscode/launch.json
.DS_Store`;

const README = `
# Library lending (team <code>)

## You need
JDK 21, Node 22, PostgreSQL 18, Git

## First time
1. Create the databases: see docs/database.md
2. Set DB_PASSWORD (see .env.example)

## Every day
Terminal 1:  cd backend   and   ./mvnw spring-boot:run      (Windows: mvnw.cmd spring-boot:run)
Terminal 2:  cd frontend  and   npm ci  (first time)  then  npm run dev
Open         http://localhost:5173

## Test
cd backend  and  ./mvnw test

## Known problems
none yet`;

const CI = `
name: ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  backend:
    runs-on: ubuntu-24.04
    services:
      postgres:
        image: postgres:18
        env:
          POSTGRES_USER: library
          POSTGRES_PASSWORD: ci-only
          POSTGRES_DB: library_test
        ports: ['5432:5432']
        options: >-
          --health-cmd "pg_isready -U library -d library_test"
          --health-interval 5s
          --health-retries 10
    env:
      DB_USER: library
      DB_PASSWORD: ci-only
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '21'
          cache: maven
      - run: ./mvnw -B test
  frontend:
    runs-on: ubuntu-24.04
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: npm ci
      - run: npm run build`;

const phuThuoc = MA['backend/pom.xml'].match(/ {4}<dependencies>[\s\S]*?<\/dependencies>/)[0];

const than = (en) => {
  const t = (x, y) => (en ? x : y);
  return `<span class="eyebrow">${t('React + Spring Boot track · R.2', 'Nhánh React + Spring Boot · R.2')}</span>
<h2>${t('Build the skeleton: two folders, three programs, one repository', 'Dựng khung dự án: hai thư mục, ba chương trình, một repository')}</h2>
<p class="lead">${t(
    'At the end of this lesson an empty but complete project runs on your laptop: React shows data that Spring Boot reads from PostgreSQL. Do it as a team in the first two days, before anyone starts a function.',
    'Cuối bài này, một dự án còn trống nhưng đủ mọi tầng chạy được trên máy bạn: React hiện dữ liệu mà Spring Boot đọc từ PostgreSQL. Hãy làm cùng cả nhóm trong hai ngày đầu, trước khi ai đó bắt đầu chức năng riêng.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Know where every kind of file belongs.', 'Biết mỗi loại tệp nằm ở đâu.'),
    t('Run the database, the back end and the front end together.', 'Chạy được cơ sở dữ liệu, máy chủ và giao diện cùng lúc.'),
    t('Keep passwords out of Git.', 'Giữ mật khẩu ngoài Git.'),
    t('Agree on branches, pull requests and reviews.', 'Thống nhất cách đặt nhánh, mở pull request và review.'),
  ])}
<div class="callout"><strong>${t('Versions used for this lesson', 'Phiên bản dùng trong bài')}</strong><p>Java 21.0.9 · Spring Boot 4.2.1 · PostgreSQL 18.4 · Flyway 12.11 · Node 22 · React 18.3.1 · Vite 8.3.4. ${t('The code and the outputs come from a sample project that was run with these versions.', 'Mã và output lấy từ một dự án mẫu đã chạy với các phiên bản này.')}</p></div>

<h2>${t('How the three programs talk', 'Ba chương trình nói chuyện với nhau thế nào')}</h2>
<pre><code class="language-mermaid">flowchart LR
  B[Browser] --&gt;|localhost 5173| V[Vite dev server]
  V --&gt;|/api only| S[Spring Boot 8080]
  S --&gt;|JDBC| P[(PostgreSQL 5432)]</code></pre>
<p>${t('The browser talks to Vite only. Vite sends every address that starts with <code>/api</code> to Spring Boot. So the browser sees one origin and you do not need CORS settings while developing. Why this works is in', 'Trình duyệt chỉ nói chuyện với Vite. Vite chuyển mọi địa chỉ bắt đầu bằng <code>/api</code> sang Spring Boot. Vì vậy trình duyệt chỉ thấy một origin và bạn không cần cấu hình CORS khi phát triển. Lý do nằm ở')} ${L.sb('sb-21-1-kien-truc-spa', 'Spring Boot 21.1')}.</p>

<h2>${t('Folders', 'Thư mục')}</h2>
${chu(CAY)}
<p>${t('One repository for both parts. A pull request can then change the API and the page together, and nobody has to guess which versions match.', 'Một repository cho cả hai phần. Khi đó một pull request sửa được cả API lẫn trang web, không ai phải đoán phiên bản nào đi với phiên bản nào.')}</p>
<p>${t('The back end is grouped <strong>by function</strong> (<code>loan</code>, <code>book</code>), not by kind (<code>controllers</code>, <code>services</code>). Each member works in their own package, so there are fewer merge conflicts, and the owner of a function is easy to see.', 'Máy chủ được chia <strong>theo chức năng</strong> (<code>loan</code>, <code>book</code>), không chia theo loại (<code>controllers</code>, <code>services</code>). Mỗi người làm trong package của mình nên ít xung đột khi merge, và nhìn là biết ai giữ chức năng nào.')}</p>

<h2>${t('Step 1. The databases', 'Bước 1. Cơ sở dữ liệu')}</h2>
<p>${t('Install PostgreSQL with', 'Cài PostgreSQL theo')} ${L.pg('postgresql-0-3-cai-dat', 'PostgreSQL 0.3')}. ${t('Then open <code>psql</code> as the administrator and run:', 'Sau đó mở <code>psql</code> bằng tài khoản quản trị rồi chạy:')}</p>
${sql(`
create user library with password 'choose-your-own';
create database library owner library;
create database library_test owner library;`)}
<p>${t('Two databases: one for you, one that automatic tests may change. Never let tests use the database you will show in the demo.', 'Hai cơ sở dữ liệu: một cho bạn dùng, một để test tự động được phép sửa. Đừng bao giờ để test dùng chung cơ sở dữ liệu sẽ đem đi demo.')}</p>

<h2>${t('Step 2. The back end', 'Bước 2. Máy chủ')}</h2>
<p>${t('Create the project at <code>start.spring.io</code>, or with <em>Spring Initializr</em> in VS Code: Maven, Java 21, group <code>com.example</code>, artifact <code>library</code>. Choose Spring Web, Validation, Spring Data JPA, Flyway Migration, PostgreSQL Driver. Unzip it as the folder <code>backend</code>.', 'Tạo dự án ở <code>start.spring.io</code>, hoặc bằng <em>Spring Initializr</em> trong VS Code: Maven, Java 21, group <code>com.example</code>, artifact <code>library</code>. Chọn Spring Web, Validation, Spring Data JPA, Flyway Migration, PostgreSQL Driver. Giải nén thành thư mục <code>backend</code>.')}
${t('Installing Java and VS Code is in', 'Cài Java và VS Code nằm ở')} ${L.ide('ide-1-7-java-spring-vscode', t('IDE lesson 1.7', 'bài IDE 1.7'))} ${t('and', 'và')} ${L.sb('sb-0-1-cai-dat', 'Spring Boot 0.1')}.</p>
${mo(t('The dependencies you should see in pom.xml', 'Các thư viện bạn sẽ thấy trong pom.xml'), chu(phuThuoc))}
<p><code>backend/src/main/resources/application.properties</code>:</p>
${props(MA['backend/src/main/resources/application.properties'])}
${ds([
    t('<code>${DB_USER:library}</code> means: use the environment variable <code>DB_USER</code>; if there is none, use <code>library</code>.', '<code>${DB_USER:library}</code> nghĩa là: dùng biến môi trường <code>DB_USER</code>; nếu không có thì dùng <code>library</code>.'),
    t('<code>ddl-auto=validate</code>: Flyway creates the tables, Hibernate only compares. With <code>update</code> each laptop slowly gets a different database.', '<code>ddl-auto=validate</code>: Flyway tạo bảng, Hibernate chỉ đối chiếu. Nếu đặt <code>update</code>, cơ sở dữ liệu trên mỗi máy sẽ dần khác nhau.'),
    t('<code>open-in-view=false</code>: all queries must finish inside the service. Forgotten queries then show up early as an error.', '<code>open-in-view=false</code>: mọi câu truy vấn phải xong trong service. Truy vấn bị quên sẽ lộ ra sớm dưới dạng lỗi.'),
  ])}
<p>${t('The first tables go into <code>db/migration/V1__create_library.sql</code>. The full file is in', 'Các bảng đầu tiên nằm trong <code>db/migration/V1__create_library.sql</code>. Tệp đầy đủ ở')} ${L.swp('swp391-r-3-mot-chuc-nang', 'R.3')}. ${t('A migration that is already on <code>main</code> is never edited: add <code>V3__...</code> instead. Before you pick a number, tell the team, because two files with the same number stop the app.', 'Migration đã vào <code>main</code> thì không sửa nữa: hãy thêm <code>V3__...</code>. Trước khi chọn số, báo cho cả nhóm, vì hai tệp trùng số sẽ làm ứng dụng không khởi động được.')} (${L.sb('sb-8-2-viet-migration', 'Spring Boot 8.2')})</p>

<h2>${t('Step 3. The front end', 'Bước 3. Giao diện')}</h2>
${bash(`
npm create vite@latest frontend -- --template react
cd frontend
npm install`)}
<p class="ghi-chu">${t('This create command was not run for this lesson, so your file list may differ a little. The front end below was run with Vite 8.3.4 from files we wrote by hand.', 'Bài này chưa chạy lệnh tạo dự án ở trên, nên danh sách tệp của bạn có thể khác đôi chút. Phần giao diện bên dưới đã chạy bằng Vite 8.3.4 từ các tệp tự viết tay.')}</p>
<p>${t('The template installs the newest React. The sample of this lesson ran on React 18.3.1, the version used in FER202. If your team wants the same: <code>npm install react@18.3.1 react-dom@18.3.1</code>.', 'Mẫu này cài React mới nhất. Dự án mẫu của bài chạy trên React 18.3.1, phiên bản dùng ở FER202. Nếu nhóm muốn giống: <code>npm install react@18.3.1 react-dom@18.3.1</code>.')}</p>
<p><code>frontend/vite.config.js</code>:</p>
${js(MA['frontend/vite.config.js'])}
<p>${t('One file calls <code>fetch</code>. Every page uses it, so all pages treat errors the same way:', 'Chỉ một tệp gọi <code>fetch</code>. Mọi trang dùng chung nó nên trang nào cũng xử lý lỗi giống nhau:')} <code>frontend/src/api/client.js</code></p>
${js(MA['frontend/src/api/client.js'])}

<h2>${t('Step 4. Run all three', 'Bước 4. Chạy cả ba')}</h2>
<p>${t('PostgreSQL is already running as a service. Open two terminals.', 'PostgreSQL đã chạy sẵn như một dịch vụ. Mở hai cửa sổ dòng lệnh.')}</p>
${bash(`
# terminal 1, macOS or Linux
cd backend
export DB_PASSWORD='choose-your-own'
./mvnw spring-boot:run

# terminal 1, Windows PowerShell
cd backend
$env:DB_PASSWORD='choose-your-own'
.\\mvnw.cmd spring-boot:run

# terminal 2
cd frontend
npm run dev`)}
<p>${t('What the sample printed. Long lines are shortened:', 'Dự án mẫu in ra như sau. Các dòng dài đã được rút gọn:')}</p>
${out(RA.khoiDong)}
<p>${t('Check from the outside to the inside, in this order:', 'Kiểm từ trong ra ngoài, theo thứ tự này:')}</p>
${out(RA.kiemKhung)}
<p>${t('If the first command works and the second fails, the problem is in Vite. If the first one fails, look at the terminal of Spring Boot. This order saves an hour of guessing.', 'Lệnh đầu chạy mà lệnh sau hỏng thì lỗi nằm ở Vite. Lệnh đầu đã hỏng thì xem cửa sổ của Spring Boot. Làm theo thứ tự này đỡ mất một giờ đoán mò.')}</p>
<p class="ghi-chu">${t('How this was run: on our machine the Maven plugin behind <code>spring-boot:run</code> was not available offline, so the back end was started with <code>java -cp</code>. The command above is the standard one for your laptop. Our PostgreSQL listened on another port; the output shows 5432, the port you will have.', 'Cách chúng tôi chạy: máy soạn bài không có sẵn plugin của lệnh <code>spring-boot:run</code> khi không có mạng, nên máy chủ được khởi động bằng <code>java -cp</code>. Lệnh ở trên là lệnh chuẩn cho máy bạn. PostgreSQL của chúng tôi chạy ở cổng khác; output được ghi lại thành 5432 là cổng bạn sẽ có.')}</p>

<h2>${t('Step 5. Settings and secrets', 'Bước 5. Cài đặt và bí mật')}</h2>
<p><code>.env.example</code>:</p>
${props(`
# Copy the names, not the values. Real values never go into Git.
DB_URL=jdbc:postgresql://localhost:5432/library
DB_USER=library
DB_PASSWORD=`)}
<div class="pitfall co-tieu-de"><strong>${t('Spring Boot does not read a <code>.env</code> file by itself.', 'Spring Boot không tự đọc tệp <code>.env</code>.')}</strong>
<p>${t('Set the variables in the terminal, or in <code>env</code> of <code>.vscode/launch.json</code>. If you put a real password in <code>launch.json</code>, do not commit that file.', 'Hãy đặt biến trong cửa sổ dòng lệnh, hoặc trong mục <code>env</code> của <code>.vscode/launch.json</code>. Nếu ghi mật khẩu thật vào <code>launch.json</code> thì đừng commit tệp đó.')}</p></div>
<p>${t('Everything in the front end is public. A variable that starts with <code>VITE_</code> is copied into the JavaScript that users download, so never put a key there.', 'Mọi thứ ở giao diện đều công khai. Biến bắt đầu bằng <code>VITE_</code> được chép vào JavaScript mà người dùng tải về, nên đừng đặt khóa bí mật ở đó.')}</p>
<p><code>.gitignore</code>:</p>
${chu(GITIGNORE)}
<p>${t('If a password was committed by mistake, change the password. Deleting the line in a new commit does not remove it from the history.', 'Lỡ commit mật khẩu thì phải đổi mật khẩu. Xóa dòng đó ở commit sau không xóa được nó khỏi lịch sử.')} (${L.git('git-1-5-gitignore', 'Git 1.5')})</p>

<h2>${t('Step 6. How the team uses Git', 'Bước 6. Cả nhóm dùng Git thế nào')}</h2>
${bang([t('Rule', 'Quy ước'), t('Example', 'Ví dụ')], [
    [t('<code>main</code> always runs. Nobody pushes to it directly.', '<code>main</code> lúc nào cũng chạy được. Không ai push thẳng vào.'), L.git('git-6-4-bao-ve-nhanh', t('protect the branch: Git 6.4', 'bảo vệ nhánh: Git 6.4'))],
    [t('One branch for one task, at most 2 to 3 days old.', 'Mỗi nhánh một việc, sống nhiều nhất 2 tới 3 ngày.'), '<code>feat/loan-lend</code>, <code>fix/loan-overdue-today</code>, <code>docs/sds-loan</code>'],
    [t('The first word of a commit says what kind of change it is.', 'Chữ đầu của commit cho biết loại thay đổi.'), '<code>feat(loan): refuse a fourth open loan (BR-01)</code>'],
    [t('One other member reviews before the merge.', 'Có một bạn khác review trước khi merge.'), L.git('git-6-2-review', 'Git 6.2')],
    [t('Update your branch from <code>main</code> every morning.', 'Mỗi sáng cập nhật nhánh từ <code>main</code>.'), L.git('git-3-3-xung-dot', t('solving conflicts: Git 3.3', 'gỡ xung đột: Git 3.3'))],
  ])}
<p>${t('Save this as the pull request template (<code>.github/pull_request_template.md</code>; on GitLab: <code>.gitlab/merge_request_templates/default.md</code>):', 'Lưu đoạn này làm mẫu pull request (<code>.github/pull_request_template.md</code>; trên GitLab: <code>.gitlab/merge_request_templates/default.md</code>):')}</p>
${chu(t(`
What changed and why (UC / BR / issue number):

How I tested it (commands and result, screenshot of the page):

[ ] ./mvnw test is green on my laptop
[ ] the page works with an empty list and with an error
[ ] no password, no console.log, no commented-out code
[ ] SDS and API table updated, or not needed
[ ] parts written with AI are listed in docs/ai-usage.md`, `
Đổi gì, vì sao (số hiệu UC / BR / issue):

Đã kiểm thế nào (lệnh và kết quả, ảnh chụp trang):

[ ] ./mvnw test xanh trên máy mình
[ ] trang chạy đúng khi danh sách trống và khi có lỗi
[ ] không có mật khẩu, console.log, mã bị comment
[ ] đã sửa SDS và bảng API, hoặc không cần sửa
[ ] phần viết bằng AI đã ghi vào docs/ai-usage.md`))}
<p>${t('What a reviewer checks in 15 minutes:', 'Người review kiểm gì trong 15 phút:')}</p>
${ds([
    t('Run it. Try one correct input and one wrong input.', 'Chạy thử. Nhập một lần đúng và một lần sai.'),
    t('Find the business rule in the service, not in the page or the controller.', 'Tìm luật nghiệp vụ: phải nằm ở service, không nằm ở trang web hay controller.'),
    t('Find a test for each rule. Would it turn red if the rule were removed?', 'Tìm test cho từng luật. Bỏ luật đi thì test có đỏ không?'),
    t('Look at queries inside loops and at missing transactions.', 'Để ý câu truy vấn nằm trong vòng lặp và chỗ thiếu transaction.'),
    t('Ask "why?" at least once. The author must be able to explain every line, including lines from AI.', 'Hỏi "vì sao?" ít nhất một lần. Người viết phải giải thích được mọi dòng, kể cả dòng do AI viết.'),
  ], 'ol')}

<h2>${t('Step 7. Let a machine check every pull request', 'Bước 7. Để máy kiểm mọi pull request')}</h2>
<p><code>.github/workflows/ci.yml</code>:</p>
${yml(CI)}
<p class="ghi-chu">${t('Not run on GitHub for this lesson. The same two checks (<code>mvn test</code> against a real PostgreSQL, and <code>vite build</code>) were run on our machine. The safer form with pinned action versions is explained in', 'Bài này chưa chạy tệp trên ở GitHub. Hai việc kiểm giống hệt (<code>mvn test</code> với PostgreSQL thật, và <code>vite build</code>) đã chạy trên máy soạn. Bản an toàn hơn, có ghim phiên bản action, được giải thích ở')} ${L.sb('sb-17-3-github-actions-spring', 'Spring Boot 17.3')}. ${t('If your class uses GitLab, write the same steps in <code>.gitlab-ci.yml</code>.', 'Nếu lớp dùng GitLab, viết các bước tương tự trong <code>.gitlab-ci.yml</code>.')}</p>

<h2>${t('Step 8. A README that a stranger can follow', 'Bước 8. README mà người lạ làm theo được')}</h2>
${chu(README)}
<p>${t('Test it: a member who did not write it follows it on a clean laptop, and nobody helps. Fix every place where they stop.', 'Kiểm README: một bạn không viết nó làm theo trên máy sạch, không ai giúp. Chỗ nào bạn ấy phải dừng thì sửa chỗ đó.')}</p>

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
${bang([t('What you see', 'Bạn thấy'), t('Cause', 'Nguyên nhân'), t('Fix', 'Cách sửa')], [
    ['<code>password authentication failed for user "library"</code>', t('<code>DB_PASSWORD</code> is not set in this terminal', 'cửa sổ này chưa đặt <code>DB_PASSWORD</code>'), t('set it in the same window that starts Spring Boot', 'đặt trong đúng cửa sổ chạy Spring Boot')],
    ['<code>Port 8080 was already in use</code>', t('an old copy is still running, or Tomcat from PRJ301', 'bản cũ còn chạy, hoặc Tomcat của môn PRJ301'), t('stop it with <kbd>Ctrl+C</kbd> in its own terminal', 'dừng nó bằng <kbd>Ctrl+C</kbd> ở cửa sổ của nó')],
    [t('the page shows "Request failed (502)" and Vite prints <code>ECONNREFUSED</code>', 'trang hiện "Request failed (502)" và Vite in <code>ECONNREFUSED</code>'), t('Spring Boot is not running, or uses another port', 'Spring Boot chưa chạy, hoặc chạy cổng khác'), t('open <code>localhost:8080/api/books</code> first', 'mở thử <code>localhost:8080/api/books</code> trước')],
    ['<code>Migration checksum mismatch</code>', t('someone edited an old migration', 'có người sửa migration cũ'), t('put the file back, add a new one', 'trả tệp về như cũ, thêm tệp mới')],
    ['<code>Schema validation: missing column</code>', t('entity and migration do not match', 'entity và migration không khớp'), t('the migration is the truth: fix the entity, or add a migration', 'migration là chuẩn: sửa entity, hoặc thêm migration')],
    [t('blocked by CORS policy', 'bị chặn bởi CORS policy'), t('the page calls <code>http://localhost:8080</code> directly', 'trang gọi thẳng <code>http://localhost:8080</code>'), t('call <code>/api/...</code> and let the proxy work', 'gọi <code>/api/...</code> để proxy lo')],
  ])}

<h2>${t('Your turn', 'Tự làm')}</h2>
${ds([
    t('Build the skeleton for your own topic with one table and one list API. Show it in the browser.', 'Dựng khung cho đề tài của nhóm với một bảng và một API danh sách. Hiện nó lên trình duyệt.'),
    t('Each member clones it, runs it, and merges one small pull request: their own name in <code>docs/team.md</code>.', 'Mỗi người clone về, chạy được, và merge một pull request nhỏ: thêm tên mình vào <code>docs/team.md</code>.'),
    t('Stop Spring Boot and reload the page. What does the user see? Write a better message.', 'Tắt Spring Boot rồi tải lại trang. Người dùng thấy gì? Hãy viết thông báo tốt hơn.')
      + mo(t('Hint', 'Gợi ý'), `<p>${t('Look at the <code>catch</code> in the page and at the status that <code>ApiError</code> carries. With Vite 8 a failed proxy gives 502 without a body.', 'Nhìn chỗ <code>catch</code> trong trang và mã trạng thái mà <code>ApiError</code> mang theo. Với Vite 8, proxy hỏng trả 502 không có nội dung.')}</p>`),
  ], 'ol')}
<h3>${t('Check yourself', 'Tự kiểm')}</h3>
${ds([
    [t('Why is there no CORS setting in this project?', 'Vì sao dự án này không có cấu hình CORS?'), t('Because the browser only calls the Vite address. The call to Spring Boot is made by Vite, not by the browser.', 'Vì trình duyệt chỉ gọi địa chỉ của Vite. Lời gọi tới Spring Boot do Vite thực hiện, không phải trình duyệt.')],
    [t('A teammate needs a new column. What do they add?', 'Một bạn cần thêm cột. Bạn ấy thêm gì?'), t('A new migration file with the next number, and the field in the entity, in the same pull request.', 'Một tệp migration mới với số kế tiếp, và trường tương ứng trong entity, trong cùng pull request.')],
    [t('Where is the database password written?', 'Mật khẩu cơ sở dữ liệu được ghi ở đâu?'), t('Only in the environment of each laptop. The repository holds the variable name.', 'Chỉ nằm trong biến môi trường của từng máy. Repository chỉ có tên biến.')],
  ].map(([h, d]) => mo(h, `<p>${d}</p>`)), 'ol')}
<p>${t('Next', 'Bài sau')}: ${L.swp('swp391-r-3-mot-chuc-nang', t('R.3, one function from requirement to test', 'R.3, một chức năng từ yêu cầu tới test'))}.</p>`;
};
export const R2 = {
  title: 'R.2 — Build the skeleton: folders, databases, environment variables, running both sides, Git rules and CI|||R.2 — Dựng khung dự án: thư mục, cơ sở dữ liệu, biến môi trường, chạy cả hai phía, quy ước Git và CI',
  slug: 'swp391-r-2-dung-khung',
  type: 'LESSON',
  description: 'Một repository với backend và frontend, hai cơ sở dữ liệu PostgreSQL, proxy của Vite, biến môi trường, .gitignore, README, quy ước nhánh và review, CI, bảng lỗi hay gặp. Mã lấy từ dự án mẫu đã chạy.',
  than,
};
