/**
 * DBI202 — 🧪 Lab 6 — LabFlow SQL Queries, Bug Hunting, and Safe Updates (Mini-PE) / 🧪 Lab 6 — Truy vấn SQL, bắt lỗi báo cáo và cập nhật an toàn trên LabFlow (Đề PE thu nhỏ)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-dbi202/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/dbi202-lab-6.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T15:55.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-dbi202/chay/dbi202-lab-6/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — LabFlow SQL Queries, Bug Hunting, and Safe Updates (Mini-PE)|||🧪 Lab 6 — Truy vấn SQL, bắt lỗi báo cáo và cập nhật an toàn trên LabFlow (Đề PE thu nhỏ)",
  slug: "dbi202-lab-6",
  type: 'EXERCISE',
  description: "Đề PE thu nhỏ trên CSDL LabFlow luyện toàn bộ Chương 6: JOIN nhiều bảng, SELF JOIN, bắt lỗi LEFT JOIN và NOT IN gặp NULL, GROUP BY/HAVING + TOP WITH TIES, phép chia quan hệ NOT EXISTS và UPDATE theo phép nối.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lab 6 · SQL Queries (Mini-PE)</span>
<h2>Lab 6 — LabFlow SQL Queries, Bug Hunting, and Safe Updates</h2>
<p class="lead">Run a real 7-question mini-PE on the LabFlow database (SWP391 lab-booking and equipment-loan system): write multi-table joins, self-joins, GROUP BY/HAVING with TOP WITH TIES, relational division, hunt down two silent SQL bugs that return wrong or empty reports, and execute a join-based UPDATE safely under PE submission rules.</p>

<h3>🎬 Scenario</h3>
<p>It is Friday evening before Sprint 2 review for your SWP391 capstone project <strong>LabFlow</strong> (FPTU lab room booking and IoT/network equipment lending) — and also one week before your 85-minute DBI202 Practical Exam (PE). Your mentor sends an urgent ticket: the lab management office needs five operational SQL reports on Monday morning, plus two broken reports a teammate rushed last night must be diagnosed and fixed because they run without syntax errors yet return missing rooms or zero rows, and overdue Alpha-building equipment must be flagged for maintenance.</p>
<p>Finish the guided practice in <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-ch6">Lesson 6.6 — PE-style SQL queries on FUHCompany</a> before entering this lab. Unlike Lesson 6.6 (where solutions are visible on FUHCompany), this lab uses a brand-new <strong>LabFlow</strong> database, lets you scaffold your own starter folder (<code>khoi-dau/</code>) with <code>TODO</code> placeholders and intentionally broken queries in the Setup section below, hides reference solutions behind collapsible blocks, and grades your work under real DBI202 PE submission rules from <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-pe">Lesson 9.1 — 85-minute PE handbook</a>.</p>
<p><strong>Estimated time:</strong> 60–90 minutes (set a 65-minute timer if you want real PE pacing). This lab practises every core skill from Chapter 6: <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-3">6.A</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-5">6.C</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-6">6.D</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-select-join">6.1</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-join-day-du">6.2</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-group-by-subquery">6.3</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>, and <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-cap-nhat-du-lieu">6.5</a>.</p>

<div class="callout ok"><p><strong>Everyday mental models for the hardest ideas in this lab:</strong> think of a <code>JOIN</code> as matching two attendance notebooks side by side by student ID; <code>GROUP BY</code> as sorting slips into baskets and counting each basket while <code>HAVING</code> discards whole baskets; <code>LEFT JOIN</code> + <code>COUNT(right_col)</code> as keeping every room on the roster even when its booking column is blank so it counts as <code>0</code>; and double <code>NOT EXISTS</code> ("borrowed ALL IoT items") as checking an attendance checklist to see if any IoT item is still missing — whoever misses <code>0</code> items passes.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · FROM / JOIN</span><span class="lz-t">Combine tables</span><span class="lz-d">Connect <code>LabRoom</code>, <code>Student</code>, <code>Booking</code>, <code>LoanItem</code>, and <code>Equipment</code> via foreign keys (Tasks 1–7).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · WHERE</span><span class="lz-t">Filter single rows</span><span class="lz-d">Apply date ranges, building filters, and <code>EXISTS</code>/<code>NOT EXISTS</code> before grouping (Tasks 1, 4, 6, 7).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · GROUP BY</span><span class="lz-t">Bucket rows</span><span class="lz-d">Roll rows up per room so each room becomes one summary row (Tasks 3, 5).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · HAVING</span><span class="lz-t">Filter whole groups</span><span class="lz-d">Keep only rooms whose aggregated hours reach <code>&gt;= 8.0</code> (Task 5).</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · SELECT</span><span class="lz-t">Compute columns &amp; aliases</span><span class="lz-d">Evaluate <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>COALESCE</code>, and scalar subqueries (Tasks 1–6).</span></div>
<div class="lz-step"><span class="lz-k">Step 6 · ORDER BY / TOP</span><span class="lz-t">Sort &amp; handle ties</span><span class="lz-d">Fix deterministic order and preserve tied leaders via <code>TOP (1) WITH TIES</code> (Tasks 1–6).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<ul>
<li>I can write multi-table <code>INNER JOIN</code> queries with sargable date ranges (<code>&gt;=</code> and <code>&lt;</code>) and deterministic multi-column <code>ORDER BY</code> clauses.</li>
<li>I can self-join a table with two tuple variables (<code>Student s</code> and <code>Student m</code>) while keeping top-level rows whose foreign key is <code>NULL</code>.</li>
<li>I can diagnose and fix silent SQL bugs: moving right-table filters from <code>WHERE</code> into <code>ON</code> with <code>COUNT(right_col)</code>, and replacing <code>NOT IN</code> over nullable columns with <code>NOT EXISTS</code>.</li>
<li>I can combine <code>GROUP BY</code>, <code>HAVING</code>, and <code>TOP (1) WITH TIES</code> without losing tied winners or breaking deterministic output ordering.</li>
<li>I can express relational division ("all items in a category") with double <code>NOT EXISTS</code> and execute a join-based <code>UPDATE</code> safely using the 4-step preview-and-transaction ritual.</li>
</ul>
<div class="callout ok"><p><strong>Lab-wide done-when checklist:</strong></p><ul><li>Every file <code>Q1.sql</code> through <code>Q7.sql</code> lives in one flat folder with no <code>USE</code>, no <code>GO</code>, no <code>CREATE/ALTER DATABASE</code>, and no stray test statements.</li><li><code>Q1.sql</code>–<code>Q6.sql</code> match the expected column names, column order, row count, and row order exactly on a clean run of <code>DBscript.sql</code>.</li><li><code>Q7.sql</code> updates exactly 3 Alpha-building equipment rows (<code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code>) and leaves the other 4 rows untouched.</li></ul></div>

<h3>🧰 Setup</h3>
<p><strong>Required tools:</strong> Microsoft SQL Server 2019/2022 + SSMS on Windows, or SQL Server in Docker + a SQL client on macOS (follow <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-cai-dat-ket-noi">Lesson 0.2 — Installing and connecting SQL Server</a> if you have not set this up yet). Create a fresh scratch database in SSMS (for example <code>LabFlow_Ch6</code>), select it in the SSMS database dropdown, scaffold <code>khoi-dau/</code> using the command below, and execute <code>khoi-dau/DBscript.sql</code> once (on Windows without Bash/Git Bash, you can also copy the <code>DBscript.sql</code> section directly into a new SSMS query window and run it).</p>
<p><strong>Starter folder layout</strong> (created as <code>khoi-dau/</code> by the command below):</p>
<pre><code class="language-text">khoi-dau/
├── DBscript.sql      # T-SQL: creates 5 LabFlow tables and inserts sample data (no USE/GO)
├── de-bai.md         # Mini-PE exam sheet with expected result tables for Q1-Q7
├── Q1.sql            # Starter stub (-- TODO)
├── Q2.sql            # Starter stub (-- TODO)
├── Q3_buggy.sql      # Broken report #1 (missing 0-booking rooms) — run to inspect the bug
├── Q3.sql            # Put your fixed Q3 here
├── Q4_buggy.sql      # Broken report #2 (NOT IN + NULL returns 0 rows) — run to inspect
├── Q4.sql            # Put your fixed Q4 here
├── Q5.sql            # Starter stub (-- TODO)
├── Q6.sql            # Starter stub (-- TODO)
└── Q7.sql            # Starter stub (-- TODO)</code></pre>

<p><strong>LabFlow schema overview (5 tables):</strong> notice the two intentional edge cases baked into the data — <code>LabRoom</code> has <code>DE-104</code> (no bookings at all) and <code>AL-305</code> (only a <code>CANCELLED</code> booking); <code>Student.MentorId</code> contains <code>NULL</code> for the two team leads (<code>SE1801</code>, <code>SE1805</code>); and <code>SE1802</code> has 3 IoT loan rows covering only 2 distinct IoT devices (<code>EQ-01</code> twice, <code>EQ-02</code> once).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">LabRoom (6 rows)</span><span class="lz-v"><code>RoomId (PK)</code>, <code>RoomCode</code>, <code>RoomName</code>, <code>Building</code> (Alpha/Beta/Delta), <code>Capacity</code>, <code>Category</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Student (8 rows)</span><span class="lz-v"><code>StudentId (PK)</code>, <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, <code>MentorId (FK -&gt; Student, nullable)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Equipment (7 rows)</span><span class="lz-v"><code>EquipId (PK)</code>, <code>EquipCode</code>, <code>EquipName</code>, <code>Category</code> (3 IoT items: EQ-01, EQ-02, EQ-03), <code>DailyFee</code>, <code>RoomId (FK)</code>, <code>ConditionStatus</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Booking (14 rows)</span><span class="lz-v"><code>BookingId (PK)</code>, <code>StudentId (FK)</code>, <code>RoomId (FK)</code>, <code>BookingDate</code>, <code>DurationHours</code>, <code>Status</code> (APPROVED/COMPLETED/CANCELLED/PENDING; no sample rows are currently PENDING).</span></div>
<div class="lz-layer"><span class="lz-k">LoanItem (18 rows)</span><span class="lz-v"><code>(BookingId, EquipId) (PK)</code>, <code>Quantity</code>, <code>ReturnStatus</code> (RETURNED/BORROWING/LATE).</span></div>
</div>

<p><strong>Scaffold the complete <code>khoi-dau/</code> folder (all 11 starter files):</strong> run the block below once in your terminal (macOS/Linux Terminal, or Git Bash / WSL on Windows) to generate <code>DBscript.sql</code>, <code>de-bai.md</code>, <code>Q1.sql</code>–<code>Q7.sql</code>, <code>Q3_buggy.sql</code>, and <code>Q4_buggy.sql</code> locally. On Windows without Bash, you can copy the <code>DBscript.sql</code> section directly into a new SSMS query window to build the database immediately and save your answers in a local <code>khoi-dau/</code> folder.</p>
<pre><code class="language-bash"># Scaffold the complete khoi-dau/ folder (11 starter files)
mkdir -p khoi-dau

cat &gt; khoi-dau/DBscript.sql &lt;&lt;'EOF'
-- LabFlow (DBI202 - Chuong 6: Truy van SQL)
-- Chay trong mot database nhap cua ban tren SQL Server (SSMS).
-- Khong chua CREATE DATABASE / USE / GO theo quy uoc de PE.

CREATE TABLE LabRoom (
    RoomId   INT          NOT NULL,
    RoomCode VARCHAR(10)  NOT NULL,
    RoomName NVARCHAR(80) NOT NULL,
    Building VARCHAR(10)  NOT NULL,
    Capacity INT          NOT NULL,
    Category VARCHAR(20)  NOT NULL,
    CONSTRAINT PK_LabRoom PRIMARY KEY (RoomId),
    CONSTRAINT UQ_LabRoom_Code UNIQUE (RoomCode),
    CONSTRAINT CK_LabRoom_Capacity CHECK (Capacity &gt; 0)
);

CREATE TABLE Student (
    StudentId   INT          NOT NULL,
    StudentCode VARCHAR(10)  NOT NULL,
    FullName    NVARCHAR(80) NOT NULL,
    Major       VARCHAR(10)  NOT NULL,
    MentorId    INT          NULL,
    CONSTRAINT PK_Student PRIMARY KEY (StudentId),
    CONSTRAINT UQ_Student_Code UNIQUE (StudentCode),
    CONSTRAINT FK_Student_Mentor FOREIGN KEY (MentorId) REFERENCES Student(StudentId)
);

CREATE TABLE Equipment (
    EquipId         INT           NOT NULL,
    EquipCode       VARCHAR(10)   NOT NULL,
    EquipName       NVARCHAR(80)  NOT NULL,
    Category        VARCHAR(20)   NOT NULL,
    DailyFee        DECIMAL(10,0) NOT NULL,
    RoomId          INT           NOT NULL,
    ConditionStatus VARCHAR(20)   NOT NULL,
    CONSTRAINT PK_Equipment PRIMARY KEY (EquipId),
    CONSTRAINT UQ_Equipment_Code UNIQUE (EquipCode),
    CONSTRAINT FK_Equipment_Room FOREIGN KEY (RoomId) REFERENCES LabRoom(RoomId),
    CONSTRAINT CK_Equipment_Fee CHECK (DailyFee &gt;= 0),
    CONSTRAINT CK_Equipment_Cond CHECK (ConditionStatus IN ('GOOD', 'WORN', 'MAINTENANCE'))
);

CREATE TABLE Booking (
    BookingId     INT          NOT NULL,
    StudentId     INT          NOT NULL,
    RoomId        INT          NOT NULL,
    BookingDate   DATE         NOT NULL,
    DurationHours DECIMAL(4,1) NOT NULL,
    Status        VARCHAR(20)  NOT NULL,
    CONSTRAINT PK_Booking PRIMARY KEY (BookingId),
    CONSTRAINT FK_Booking_Student FOREIGN KEY (StudentId) REFERENCES Student(StudentId),
    CONSTRAINT FK_Booking_Room FOREIGN KEY (RoomId) REFERENCES LabRoom(RoomId),
    CONSTRAINT CK_Booking_Hours CHECK (DurationHours &gt; 0),
    CONSTRAINT CK_Booking_Status CHECK (Status IN ('APPROVED', 'COMPLETED', 'CANCELLED', 'PENDING'))
);

CREATE TABLE LoanItem (
    BookingId    INT         NOT NULL,
    EquipId      INT         NOT NULL,
    Quantity     INT         NOT NULL,
    ReturnStatus VARCHAR(15) NOT NULL,
    CONSTRAINT PK_LoanItem PRIMARY KEY (BookingId, EquipId),
    CONSTRAINT FK_LoanItem_Booking FOREIGN KEY (BookingId) REFERENCES Booking(BookingId),
    CONSTRAINT FK_LoanItem_Equip FOREIGN KEY (EquipId) REFERENCES Equipment(EquipId),
    CONSTRAINT CK_LoanItem_Qty CHECK (Quantity &gt; 0),
    CONSTRAINT CK_LoanItem_Status CHECK (ReturnStatus IN ('RETURNED', 'BORROWING', 'LATE'))
);

INSERT INTO LabRoom (RoomId, RoomCode, RoomName, Building, Capacity, Category) VALUES
(1, 'AL-301', N'IoT Sensor Lab',        'Alpha', 24, 'IoT'),
(2, 'AL-302', N'Embedded Systems Lab',  'Alpha', 30, 'IoT'),
(3, 'AL-305', N'AI Compute Lab',        'Alpha', 20, 'AI'),
(4, 'BE-201', N'Network Security Lab',  'Beta',  32, 'Network'),
(5, 'BE-202', N'Database Practice Lab', 'Beta',  40, 'Software'),
(6, 'DE-104', N'Robotics Arena',        'Delta', 16, 'IoT');

INSERT INTO Student (StudentId, StudentCode, FullName, Major, MentorId) VALUES
(101, 'SE1801', N'Nguyễn Minh An',   'SE', NULL),
(102, 'SE1802', N'Trần Thảo Vy',     'SE', 101),
(103, 'SE1803', N'Lê Hoàng Nam',     'AI', 101),
(104, 'SE1804', N'Phạm Quỳnh Như',   'SE', 102),
(105, 'SE1805', N'Võ Đức Huy',       'IA', NULL),
(106, 'SE1806', N'Đặng Gia Bảo',     'IA', 105),
(107, 'SE1807', N'Bùi Thanh Trúc',   'AI', 105),
(108, 'SE1808', N'Hồ Quang Khải',    'SE', 105);

INSERT INTO Equipment (EquipId, EquipCode, EquipName, Category, DailyFee, RoomId, ConditionStatus) VALUES
(201, 'EQ-01', N'ESP32 DevKit',       'IoT',     20000, 1, 'GOOD'),
(202, 'EQ-02', N'Raspberry Pi 5',     'IoT',     50000, 1, 'GOOD'),
(203, 'EQ-03', N'DHT22 Sensor Kit',   'IoT',     15000, 2, 'WORN'),
(204, 'EQ-04', N'Cisco Switch 2960',  'Network', 40000, 4, 'GOOD'),
(205, 'EQ-05', N'Logic Analyzer 8ch', 'Measure', 30000, 2, 'GOOD'),
(206, 'EQ-06', N'NVIDIA Jetson Nano', 'AI',      60000, 3, 'GOOD'),
(207, 'EQ-07', N'USB Oscilloscope',   'Measure', 35000, 5, 'GOOD');

INSERT INTO Booking (BookingId, StudentId, RoomId, BookingDate, DurationHours, Status) VALUES
(1001, 101, 1, '2026-10-12', 2.5, 'COMPLETED'),
(1002, 103, 1, '2026-10-18', 3.0, 'COMPLETED'),
(1003, 101, 1, '2026-11-03', 2.0, 'APPROVED'),
(1004, 102, 1, '2026-11-12', 1.5, 'APPROVED'),
(1005, 104, 1, '2026-11-15', 3.0, 'CANCELLED'),
(1006, 101, 2, '2026-10-22', 2.0, 'COMPLETED'),
(1007, 103, 2, '2026-11-05', 3.5, 'APPROVED'),
(1008, 104, 2, '2026-11-20', 2.5, 'COMPLETED'),
(1009, 107, 3, '2026-11-08', 4.0, 'CANCELLED'),
(1010, 105, 4, '2026-10-25', 2.0, 'COMPLETED'),
(1011, 106, 4, '2026-11-04', 3.0, 'COMPLETED'),
(1012, 105, 4, '2026-11-14', 2.5, 'APPROVED'),
(1013, 106, 4, '2026-11-24', 2.5, 'APPROVED'),
(1014, 102, 5, '2026-11-18', 2.0, 'APPROVED');

INSERT INTO LoanItem (BookingId, EquipId, Quantity, ReturnStatus) VALUES
(1001, 201, 2, 'RETURNED'),
(1001, 202, 1, 'LATE'),
(1002, 201, 1, 'RETURNED'),
(1002, 202, 1, 'RETURNED'),
(1003, 201, 1, 'BORROWING'),
(1004, 201, 2, 'RETURNED'),
(1005, 201, 1, 'RETURNED'),
(1005, 202, 1, 'RETURNED'),
(1006, 203, 2, 'RETURNED'),
(1007, 203, 1, 'LATE'),
(1007, 205, 1, 'RETURNED'),
(1008, 203, 1, 'RETURNED'),
(1008, 205, 1, 'LATE'),
(1010, 204, 2, 'RETURNED'),
(1011, 204, 1, 'LATE'),
(1012, 204, 1, 'BORROWING'),
(1014, 201, 1, 'BORROWING'),
(1014, 202, 1, 'BORROWING');
EOF

cat &gt; khoi-dau/de-bai.md &lt;&lt;'EOF'
# Lab chương 6 — Đề PE thu nhỏ: Báo cáo &amp; sửa lỗi truy vấn LabFlow

- **Thời lượng dự kiến:** 60–90 phút (tự bấm giờ 65 phút nếu muốn tập nhịp thi PE).
- **Môi trường:** Microsoft SQL Server 2019/2022 + SSMS (Windows) hoặc SQL Server trong Docker (macOS).
- **Cơ sở dữ liệu:** Tạo một database nháp mới (ví dụ &#96;LabFlow_Ch6&#96;) rồi chạy &#96;DBscript.sql&#96; trong thư mục &#96;khoi-dau/&#96; này.

## Luật nộp bài (giống đề PE DBI202)
1. Đặt các tệp &#96;Q1.sql&#96;, &#96;Q2.sql&#96;, &#96;Q3.sql&#96;, &#96;Q4.sql&#96;, &#96;Q5.sql&#96;, &#96;Q6.sql&#96;, &#96;Q7.sql&#96; cùng một thư mục (không có thư mục con).
2. **Không** chứa &#96;CREATE DATABASE&#96;, &#96;ALTER DATABASE&#96;, &#96;USE &lt;db&gt;&#96;, hay &#96;GO&#96; trong bất kỳ tệp &#96;Q*.sql&#96; nào.
3. Mỗi tệp &#96;Q*.sql&#96; chỉ chứa **đúng một câu lệnh SQL** trả lời câu hỏi đó (không để lại câu &#96;SELECT&#96; kiểm thử, &#96;BEGIN TRAN&#96;, hay &#96;ROLLBACK&#96; trong &#96;Q7.sql&#96;).
4. Kết quả truy vấn (Q1–Q6) phải khớp **đúng tên cột, đúng thứ tự cột, đúng số dòng và đúng thứ tự dòng** như bảng kết quả mong đợi.

## Lược đồ CSDL LabFlow (5 bảng)
- &#96;LabRoom(RoomId, RoomCode, RoomName, Building, Capacity, Category)&#96; — 6 phòng lab.
- &#96;Student(StudentId, StudentCode, FullName, Major, MentorId)&#96; — 8 sinh viên (&#96;MentorId&#96; tự tham chiếu &#96;Student(StudentId)&#96;, có giá trị &#96;NULL&#96;).
- &#96;Equipment(EquipId, EquipCode, EquipName, Category, DailyFee, RoomId, ConditionStatus)&#96; — 7 thiết bị.
- &#96;Booking(BookingId, StudentId, RoomId, BookingDate, DurationHours, Status)&#96; — 14 lượt đặt phòng (&#96;Status&#96; nhận 4 giá trị &#96;APPROVED&#96;, &#96;COMPLETED&#96;, &#96;CANCELLED&#96;, &#96;PENDING&#96;; dữ liệu mẫu hiện không có dòng nào &#96;PENDING&#96;).
- &#96;LoanItem(BookingId, EquipId, Quantity, ReturnStatus)&#96; — 18 dòng mượn thiết bị.

---

## Q1 (1.0 điểm) — Lọc khoảng ngày, nối 3 bảng và sắp xếp nhiều cột
Liệt kê các lượt đặt phòng trong **tháng 11/2026** có trạng thái &#96;'APPROVED'&#96; hoặc &#96;'COMPLETED'&#96;, tại tòa nhà &#96;'Alpha'&#96; hoặc &#96;'Beta'&#96;, với &#96;DurationHours &gt;= 2.0&#96;.
- **Cột kết quả:** &#96;BookingId&#96;, &#96;BookingDate&#96;, &#96;RoomCode&#96;, &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;DurationHours&#96;
- **Sắp xếp:** &#96;DurationHours DESC&#96;, &#96;BookingDate ASC&#96;, &#96;BookingId ASC&#96;

| BookingId | BookingDate | RoomCode | StudentCode | FullName | DurationHours |
|---|---|---|---|---|---|
| 1007 | 2026-11-05 | AL-302 | SE1803 | Lê Hoàng Nam | 3.5 |
| 1011 | 2026-11-04 | BE-201 | SE1806 | Đặng Gia Bảo | 3.0 |
| 1012 | 2026-11-14 | BE-201 | SE1805 | Võ Đức Huy | 2.5 |
| 1008 | 2026-11-20 | AL-302 | SE1804 | Phạm Quỳnh Như | 2.5 |
| 1013 | 2026-11-24 | BE-201 | SE1806 | Đặng Gia Bảo | 2.5 |
| 1003 | 2026-11-03 | AL-301 | SE1801 | Nguyễn Minh An | 2.0 |
| 1014 | 2026-11-18 | BE-202 | SE1802 | Trần Thảo Vy | 2.0 |

## Q2 (1.0 điểm) — Tự nối (SELF JOIN) giữ cả người không có mentor
Liệt kê **mọi** sinh viên kèm mã và tên mentor của họ. Nếu sinh viên không có mentor (&#96;MentorId IS NULL&#96;), hiển thị &#96;'(none)'&#96; ở cả hai cột &#96;MentorCode&#96; và &#96;MentorName&#96;.
- **Cột kết quả:** &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;Major&#96;, &#96;MentorCode&#96;, &#96;MentorName&#96;
- **Sắp xếp:** &#96;StudentCode ASC&#96;

| StudentCode | FullName | Major | MentorCode | MentorName |
|---|---|---|---|---|
| SE1801 | Nguyễn Minh An | SE | (none) | (none) |
| SE1802 | Trần Thảo Vy | SE | SE1801 | Nguyễn Minh An |
| SE1803 | Lê Hoàng Nam | AI | SE1801 | Nguyễn Minh An |
| SE1804 | Phạm Quỳnh Như | SE | SE1802 | Trần Thảo Vy |
| SE1805 | Võ Đức Huy | IA | (none) | (none) |
| SE1806 | Đặng Gia Bảo | IA | SE1805 | Võ Đức Huy |
| SE1807 | Bùi Thanh Trúc | AI | SE1805 | Võ Đức Huy |
| SE1808 | Hồ Quang Khải | SE | SE1805 | Võ Đức Huy |

## Q3 (1.5 điểm) — Bắt lỗi #1: Nối ngoài đếm cả số 0
Mở và chạy &#96;Q3_buggy.sql&#96;. Câu truy vấn này ẩn **hai lỗi nối tiếp nhau** (lỗi thứ hai chỉ lộ ra sau khi bạn sửa xong lỗi thứ nhất):
1. Chẩn đoán vì sao báo cáo làm mất 2 phòng (&#96;AL-305&#96;, &#96;DE-104&#96;), sửa lỗi đầu tiên và chạy lại — bạn sẽ thấy cả 6 phòng xuất hiện, nhưng &#96;AL-305&#96; và &#96;DE-104&#96; lại báo &#96;ValidBookings = 1&#96; dù &#96;TotalHours = 0.0&#96;.
2. Chẩn đoán lỗi thứ hai khiến phòng không có lượt hợp lệ vẫn đếm thành &#96;1&#96;, rồi sửa hoàn chỉnh vào &#96;Q3.sql&#96; sao cho hiển thị **đủ 6 phòng lab** cùng số lượt đặt hợp lệ (&#96;'APPROVED'&#96; hoặc &#96;'COMPLETED'&#96;) và tổng số giờ đặt (phòng chưa có lượt hợp lệ thì hiện &#96;0&#96; và &#96;0.0&#96;).
- **Cột kết quả:** &#96;RoomCode&#96;, &#96;RoomName&#96;, &#96;ValidBookings&#96;, &#96;TotalHours&#96;
- **Sắp xếp:** &#96;RoomCode ASC&#96;

| RoomCode | RoomName | ValidBookings | TotalHours |
|---|---|---|---|
| AL-301 | IoT Sensor Lab | 4 | 9.0 |
| AL-302 | Embedded Systems Lab | 3 | 8.0 |
| AL-305 | AI Compute Lab | 0 | 0.0 |
| BE-201 | Network Security Lab | 4 | 10.0 |
| BE-202 | Database Practice Lab | 1 | 2.0 |
| DE-104 | Robotics Arena | 0 | 0.0 |

## Q4 (1.5 điểm) — Bắt lỗi #2: Bẫy NOT IN gặp NULL
Mở và chạy &#96;Q4_buggy.sql&#96;. Chẩn đoán vì sao câu truy vấn trả về 0 dòng và sửa thành &#96;Q4.sql&#96; để tìm các sinh viên **đã từng đặt phòng lab** (bất kể trạng thái) nhưng **không làm mentor của bất kỳ ai**.
- **Cột kết quả:** &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;Major&#96;
- **Sắp xếp:** &#96;StudentCode ASC&#96;

| StudentCode | FullName | Major |
|---|---|---|
| SE1803 | Lê Hoàng Nam | AI |
| SE1804 | Phạm Quỳnh Như | SE |
| SE1806 | Đặng Gia Bảo | IA |
| SE1807 | Bùi Thanh Trúc | AI |

## Q5 (1.5 điểm) — GROUP BY, HAVING và TOP WITH TIES
Tìm **(các) phòng lab** có số lượt đặt hợp lệ (&#96;'APPROVED'&#96; hoặc &#96;'COMPLETED'&#96;) **nhiều nhất** trong nhóm các phòng có tổng số giờ đặt hợp lệ &#96;&gt;= 8.0&#96;. Giữ lại **tất cả** các phòng đồng hạng.
- **Cột kết quả:** &#96;RoomCode&#96;, &#96;RoomName&#96;, &#96;ValidBookings&#96;, &#96;TotalHours&#96;, &#96;AvgHours&#96; (2 chữ số thập phân)
- **Sắp xếp cuối cùng:** &#96;RoomCode ASC&#96;

| RoomCode | RoomName | ValidBookings | TotalHours | AvgHours |
|---|---|---|---|---|
| AL-301 | IoT Sensor Lab | 4 | 9.0 | 2.25 |
| BE-201 | Network Security Lab | 4 | 10.0 | 2.50 |

## Q6 (2.0 điểm) — Phép chia quan hệ ("tất cả thiết bị IoT") &amp; truy vấn con tương quan
Tìm tất cả sinh viên đã từng mượn **TẤT CẢ** các thiết bị có &#96;Category = 'IoT'&#96; (chỉ tính các phiếu &#96;Booking.Status IN ('APPROVED', 'COMPLETED')&#96;), kèm tổng số lượng thiết bị IoT mà sinh viên đó đã mượn trong các phiếu hợp lệ (&#96;TotalIoTUnits&#96;). Không viết cứng mã thiết bị.
- **Cột kết quả:** &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;Major&#96;, &#96;TotalIoTUnits&#96;
- **Sắp xếp:** &#96;StudentCode ASC&#96;

| StudentCode | FullName | Major | TotalIoTUnits |
|---|---|---|---|
| SE1801 | Nguyễn Minh An | SE | 6 |
| SE1803 | Lê Hoàng Nam | AI | 3 |

## Q7 (1.5 điểm) — UPDATE theo phép nối kèm nghi thức an toàn
Cập nhật tất cả thiết bị thuộc phòng ở tòa &#96;'Alpha'&#96; mà đã có ít nhất một lần bị trả muộn (&#96;LoanItem.ReturnStatus = 'LATE'&#96;): đặt &#96;ConditionStatus = 'MAINTENANCE'&#96; và tăng &#96;DailyFee&#96; thêm &#96;5000&#96;.
- Trước khi chạy trên CSDL nháp, dùng cửa sổ riêng thực hiện nghi thức 4 bước (&#96;SELECT&#96; kiểm → phải trả đúng **3 dòng** &#96;EQ-02&#96;, &#96;EQ-03&#96;, &#96;EQ-05&#96; → &#96;BEGIN TRAN&#96; → chạy &#96;UPDATE&#96; và kiểm tab Messages hiện &#96;(3 rows affected)&#96; / &#96;@@ROWCOUNT = 3&#96; → kiểm lại → &#96;ROLLBACK&#96;/&#96;COMMIT&#96;).
- Tệp &#96;Q7.sql&#96; nộp chỉ chứa **đúng lệnh &#96;UPDATE&#96;**.
- Sau khi chạy &#96;Q7.sql&#96; trên dữ liệu gốc, đúng **3 thiết bị** thay đổi (&#96;(3 rows affected)&#96;: &#96;EQ-02&#96;: MAINTENANCE / 55000, &#96;EQ-03&#96;: MAINTENANCE / 20000, &#96;EQ-05&#96;: MAINTENANCE / 35000); 4 thiết bị còn lại (&#96;EQ-01&#96;, &#96;EQ-04&#96;, &#96;EQ-06&#96;, &#96;EQ-07&#96;) không đổi.
EOF

cat &gt; khoi-dau/Q1.sql &lt;&lt;'EOF'
-- TODO: Q1 — Liet ke cac luot dat phong thang 11/2026 hop le tai toa Alpha hoac Beta (&gt;= 2.0 gio).
-- Cot ket qua: BookingId, BookingDate, RoomCode, StudentCode, FullName, DurationHours
-- Sap xep: DurationHours DESC, BookingDate ASC, BookingId ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q2.sql &lt;&lt;'EOF'
-- TODO: Q2 — Tu noi bang Student: liet ke MOI sinh vien kem ma va ten mentor (khong co mentor thi hien '(none)').
-- Cot ket qua: StudentCode, FullName, Major, MentorCode, MentorName
-- Sap xep: StudentCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q3_buggy.sql &lt;&lt;'EOF'
-- BUGGY Q3: Truy van cua thanh vien trong nhom (chay khong bao loi nhung sai ket qua!)
-- Yeu cau: Voi MOI phong lab, dem so luot dat hop le (APPROVED/COMPLETED) va tong so gio, ke ca 0.
SELECT r.RoomCode,
       r.RoomName,
       COUNT(*) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b ON r.RoomId = b.RoomId
WHERE b.Status IN ('APPROVED', 'COMPLETED')
GROUP BY r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;
EOF

cat &gt; khoi-dau/Q3.sql &lt;&lt;'EOF'
-- TODO: Q3 — Sua truy van trong Q3_buggy.sql de hien DU 6 phong lab (ke ca phong 0 luot hop le).
-- Cot ket qua: RoomCode, RoomName, ValidBookings, TotalHours
-- Sap xep: RoomCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q4_buggy.sql &lt;&lt;'EOF'
-- BUGGY Q4: Truy van cua thanh vien trong nhom (tra ve 0 dong du du lieu co 4 sinh vien thoa!)
-- Yeu cau: Tim sinh vien da tung dat phong (bat ke trang thai) nhung KHONG la mentor cua ai.
SELECT s.StudentCode, s.FullName, s.Major
FROM Student s
WHERE s.StudentId IN (SELECT StudentId FROM Booking)
  AND s.StudentId NOT IN (SELECT MentorId FROM Student)
ORDER BY s.StudentCode ASC;
EOF

cat &gt; khoi-dau/Q4.sql &lt;&lt;'EOF'
-- TODO: Q4 — Sua truy van trong Q4_buggy.sql bang EXISTS / NOT EXISTS de khong dinh bay NULL.
-- Cot ket qua: StudentCode, FullName, Major
-- Sap xep: StudentCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q5.sql &lt;&lt;'EOF'
-- TODO: Q5 — Tim (cac) phong lab co so luot dat hop le (APPROVED/COMPLETED) NHIEU NHAT,
-- dong thoi co tong so gio &gt;= 8.0 (giu tat ca phong dong hang bang TOP (1) WITH TIES).
-- Cot ket qua: RoomCode, RoomName, ValidBookings, TotalHours, AvgHours (2 chu so thap phan)
-- Sap xep cuoi cung: RoomCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q6.sql &lt;&lt;'EOF'
-- TODO: Q6 — Tim sinh vien da muon TAT CA thiet bi loai 'IoT' (trong cac phieu APPROVED/COMPLETED),
-- kem tong so luong thiet bi IoT da muon (TotalIoTUnits).
-- Cot ket qua: StudentCode, FullName, Major, TotalIoTUnits
-- Sap xep: StudentCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q7.sql &lt;&lt;'EOF'
-- TODO: Q7 — Cap nhat tat ca thiet bi thuoc toa 'Alpha' co it nhat mot lan bi tra muon (ReturnStatus = 'LATE'):
-- dat ConditionStatus = 'MAINTENANCE' va tang DailyFee them 5000.
-- Luat nop PE: chi ghi DUNG lenh UPDATE (khong ghi BEGIN TRAN, SELECT, ROLLBACK, USE, GO).
EOF</code></pre>

<div class="callout warn"><p><strong>T-SQL vs PostgreSQL note:</strong> You write and submit <strong>T-SQL</strong> in SSMS. All expected outputs below were executed for real on a PostgreSQL 18.4 twin database (same schema, same rows, same logic) on the drafting machine (macOS arm64). Every query uses deterministic ordering on ASCII codes/numbers and explicit rounding so SSMS returns the exact same rows in the exact same order (SSMS keeps column header casing like <code>RoomCode</code> whereas <code>psql</code> prints lowercase <code>roomcode</code>).</p></div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Three-table join, date range, and multi-column sort (<code>Q1.sql</code>)</h4>
<p><strong>Why this step:</strong> Warm up like Q2–Q3 of a real PE (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-3">6.A</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-select-join">6.1</a>). Filtering dates with <code>&gt;= '2026-11-01' AND &lt; '2026-12-01'</code> instead of wrapping the column in <code>MONTH()</code> keeps indexes usable later in Chapter 8.</p>
<p><strong>Requirement:</strong> List all lab bookings in <strong>November 2026</strong> whose <code>Status</code> is <code>'APPROVED'</code> or <code>'COMPLETED'</code>, in building <code>'Alpha'</code> or <code>'Beta'</code>, with <code>DurationHours &gt;= 2.0</code>. Return exactly 6 columns: <code>BookingId</code>, <code>BookingDate</code>, <code>RoomCode</code>, <code>StudentCode</code>, <code>FullName</code>, <code>DurationHours</code>. Sort by <code>DurationHours DESC</code>, then <code>BookingDate ASC</code>, then <code>BookingId ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — starter file khoi-dau/Q1.sql
-- TODO: Join Booking, LabRoom, and Student; apply November 2026, Status, Building, and DurationHours filters.
-- Columns: BookingId, BookingDate, RoomCode, StudentCode, FullName, DurationHours
-- Order: DurationHours DESC, BookingDate ASC, BookingId ASC</code></pre>
<p><em>Real output (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same rows in the same order, as a grid (column headers keep their casing such as <code>BookingId</code>).</em></p>
<div class="out"> bookingid | bookingdate | roomcode | studentcode |    fullname    | durationhours 
-----------+-------------+----------+-------------+----------------+---------------
      1007 | 2026-11-05  | AL-302   | SE1803      | Lê Hoàng Nam   |           3.5
      1011 | 2026-11-04  | BE-201   | SE1806      | Đặng Gia Bảo   |           3.0
      1012 | 2026-11-14  | BE-201   | SE1805      | Võ Đức Huy     |           2.5
      1008 | 2026-11-20  | AL-302   | SE1804      | Phạm Quỳnh Như |           2.5
      1013 | 2026-11-24  | BE-201   | SE1806      | Đặng Gia Bảo   |           2.5
      1003 | 2026-11-03  | AL-301   | SE1801      | Nguyễn Minh An |           2.0
      1014 | 2026-11-18  | BE-202   | SE1802      | Trần Thảo Vy   |           2.0
(7 rows)</div>
<p><strong>Done when:</strong> <code>Q1.sql</code> returns exactly 7 rows; booking <code>1004</code> (1.5 hours) and bookings <code>1005</code>, <code>1009</code> (<code>CANCELLED</code>) do not appear; rows tied at <code>2.5</code> hours appear in chronological order <code>1012 -&gt; 1008 -&gt; 1013</code>.</p>

<h4>Task 2 — Self-join keeping students without a mentor (<code>Q2.sql</code>)</h4>
<p><strong>Why this step:</strong> Self-referential relationships (employee -&gt; supervisor, student -&gt; mentor) appear regularly in Q4 of PE exams (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-join-day-du">6.2</a>). You must give the same table two distinct aliases and use <code>LEFT JOIN</code> so team leads are not dropped.</p>
<p><strong>Requirement:</strong> List <strong>every</strong> student together with their mentor's code and full name. If a student has no mentor (<code>MentorId IS NULL</code>), display <code>'(none)'</code> in both <code>MentorCode</code> and <code>MentorName</code>. Return <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, <code>MentorCode</code>, <code>MentorName</code>, ordered by <code>StudentCode ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — starter file khoi-dau/Q2.sql
-- TODO: Self-join Student (s) with Student (m) using LEFT JOIN and replace NULL with '(none)'.
-- Columns: StudentCode, FullName, Major, MentorCode, MentorName
-- Order: StudentCode ASC</code></pre>
<p><em>Real output (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same rows in the same order, as a grid (column headers keep their casing such as <code>MentorCode</code>).</em></p>
<div class="out"> studentcode |    fullname    | major | mentorcode |   mentorname   
-------------+----------------+-------+------------+----------------
 SE1801      | Nguyễn Minh An | SE    | (none)     | (none)
 SE1802      | Trần Thảo Vy   | SE    | SE1801     | Nguyễn Minh An
 SE1803      | Lê Hoàng Nam   | AI    | SE1801     | Nguyễn Minh An
 SE1804      | Phạm Quỳnh Như | SE    | SE1802     | Trần Thảo Vy
 SE1805      | Võ Đức Huy     | IA    | (none)     | (none)
 SE1806      | Đặng Gia Bảo   | IA    | SE1805     | Võ Đức Huy
 SE1807      | Bùi Thanh Trúc | AI    | SE1805     | Võ Đức Huy
 SE1808      | Hồ Quang Khải  | SE    | SE1805     | Võ Đức Huy
(8 rows)</div>
<p><strong>Done when:</strong> <code>Q2.sql</code> returns all 8 students (not 6); <code>SE1801</code> and <code>SE1805</code> show <code>(none)</code> in both mentor columns; <code>SE1804</code> points to <code>SE1802</code> (proving you did not flip the join direction <code>s.MentorId = m.StudentId</code>).</p>

<h4>Task 3 — Bug hunt #1: Outer join losing zero-count rooms (<code>Q3_buggy.sql</code> -&gt; <code>Q3.sql</code>)</h4>
<p><strong>Why this step:</strong> In real work and PE exams, the nastiest SQL bugs do <em>not</em> throw syntax errors — they silently return plausible-looking wrong numbers (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-join-day-du">6.2</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-5">6.C</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-6">6.D</a>). Your teammate wrote <code>khoi-dau/Q3_buggy.sql</code> to report valid bookings and total hours for <strong>every</strong> lab room:</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — starter file khoi-dau/Q3_buggy.sql (BUGGY!)
SELECT r.RoomCode,
       r.RoomName,
       COUNT(*) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b ON r.RoomId = b.RoomId
WHERE b.Status IN ('APPROVED', 'COMPLETED')
GROUP BY r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;</code></pre>
<p>First, run <code>Q3_buggy.sql</code> as-is and observe the defect.</p>
<p><em>Real output of buggy query (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same 4 rows, missing <code>AL-305</code> and <code>DE-104</code>.</em></p>
<div class="out"> roomcode |       roomname        | validbookings | totalhours 
----------+-----------------------+---------------+------------
 AL-301   | IoT Sensor Lab        |             4 |        9.0
 AL-302   | Embedded Systems Lab  |             3 |        8.0
 BE-201   | Network Security Lab  |             4 |       10.0
 BE-202   | Database Practice Lab |             1 |        2.0
(4 rows)</div>
<p><strong>Requirement (2-step bug hunt):</strong> <code>Q3_buggy.sql</code> hides <strong>two</strong> sequential bugs — the second one only reveals itself <em>after</em> you fix the first! Work in two steps:</p>
<ol>
<li><strong>Step 1 — Fix the missing rooms:</strong> Diagnose why <code>AL-305</code> and <code>DE-104</code> disappear, fix that first bug, and <strong>re-run the query</strong>. You will now get all 6 rows back, <em>but</em> notice that both <code>AL-305</code> and <code>DE-104</code> unexpectedly report <code>ValidBookings = 1</code> even though <code>TotalHours = 0.0</code>!</li>
<li><strong>Step 2 — Fix the inflated zero count:</strong> Diagnose why those zero-booking rooms count as <code>1</code> instead of <code>0</code>, fix the second bug, and save the final query to <code>Q3.sql</code> so all 6 rooms appear with valid booking count (<code>'APPROVED'</code> or <code>'COMPLETED'</code>) and total hours (<code>0</code> and <code>0.0</code> when none), sorted by <code>RoomCode ASC</code>.</li>
</ol>
<p><em>Real intermediate output after fixing only Bug #1 (PostgreSQL 18 twin on the drafting machine — after moving the status filter into <code>ON</code> while still using <code>COUNT(*)</code>) — notice <code>AL-305</code> and <code>DE-104</code> now appear, yet wrongly show <code>ValidBookings = 1</code>!</em></p>
<div class="out"> roomcode |       roomname        | validbookings | totalhours 
----------+-----------------------+---------------+------------
 AL-301   | IoT Sensor Lab        |             4 |        9.0
 AL-302   | Embedded Systems Lab  |             3 |        8.0
 AL-305   | AI Compute Lab        |             1 |        0.0
 BE-201   | Network Security Lab  |             4 |       10.0
 BE-202   | Database Practice Lab |             1 |        2.0
 DE-104   | Robotics Arena        |             1 |        0.0
(6 rows)</div>
<p><em>Real final expected output after fixing both bugs (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same 6 rows in the same order, as a grid.</em></p>
<div class="out"> roomcode |       roomname        | validbookings | totalhours 
----------+-----------------------+---------------+------------
 AL-301   | IoT Sensor Lab        |             4 |        9.0
 AL-302   | Embedded Systems Lab  |             3 |        8.0
 AL-305   | AI Compute Lab        |             0 |        0.0
 BE-201   | Network Security Lab  |             4 |       10.0
 BE-202   | Database Practice Lab |             1 |        2.0
 DE-104   | Robotics Arena        |             0 |        0.0
(6 rows)</div>
<p><strong>Done when:</strong> <code>Q3.sql</code> returns all 6 rooms; both <code>AL-305</code> (which only has a <code>CANCELLED</code> booking) and <code>DE-104</code> (which has no booking rows) report <code>ValidBookings = 0</code> and <code>TotalHours = 0.0</code>.</p>

<h4>Task 4 — Bug hunt #2: Why <code>NOT IN</code> returned zero rows (<code>Q4_buggy.sql</code> -&gt; <code>Q4.sql</code>)</h4>
<p><strong>Why this step:</strong> Three-valued logic with <code>NULL</code> is a classic PE trap and a favourite backend interview question (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>). Your teammate wrote <code>khoi-dau/Q4_buggy.sql</code> to find students who have booked a lab room at least once (any status) and are <em>not</em> a mentor to anyone:</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — starter file khoi-dau/Q4_buggy.sql (BUGGY!)
SELECT s.StudentCode, s.FullName, s.Major
FROM Student s
WHERE s.StudentId IN (SELECT StudentId FROM Booking)
  AND s.StudentId NOT IN (SELECT MentorId FROM Student)
ORDER BY s.StudentCode ASC;</code></pre>
<p>Run <code>Q4_buggy.sql</code> first to see the silent failure:</p>
<p><em>Real output of buggy query (PostgreSQL 18 twin on the drafting machine) — SSMS also returns 0 rows.</em></p>
<div class="out"> studentcode | fullname | major 
-------------+----------+-------
(0 rows)</div>
<p><strong>Requirement:</strong> Explain why <code>Q4_buggy.sql</code> returns 0 rows even though 4 students satisfy the condition, then write a safe fix in <code>Q4.sql</code> using <code>EXISTS</code> and <code>NOT EXISTS</code> (no <code>NOT IN</code>). Return <code>StudentCode</code>, <code>FullName</code>, <code>Major</code> ordered by <code>StudentCode ASC</code>.</p>
<p><em>Real expected output (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same 4 rows in the same order, as a grid.</em></p>
<div class="out"> studentcode |    fullname    | major 
-------------+----------------+-------
 SE1803      | Lê Hoàng Nam   | AI
 SE1804      | Phạm Quỳnh Như | SE
 SE1806      | Đặng Gia Bảo   | IA
 SE1807      | Bùi Thanh Trúc | AI
(4 rows)</div>
<p><strong>Done when:</strong> <code>Q4.sql</code> returns exactly 4 rows (<code>SE1803</code>, <code>SE1804</code>, <code>SE1806</code>, <code>SE1807</code>); <code>SE1808</code> is excluded (never booked a room), mentors <code>SE1801</code>/<code>SE1802</code>/<code>SE1805</code> are excluded, and your query does not use <code>NOT IN</code>.</p>

<h4>Task 5 — <code>GROUP BY</code>, <code>HAVING</code>, and tied leaders with <code>TOP (1) WITH TIES</code> (<code>Q5.sql</code>)</h4>
<p><strong>Why this step:</strong> PE questions love asking for "the room(s) with the most bookings" when two rooms are tied (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-group-by-subquery">6.3</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-6">6.D</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-ch6">6.6</a>). Plain <code>TOP (1)</code> silently drops one of the winners.</p>
<p><strong>Requirement:</strong> Among rooms whose valid bookings (<code>'APPROVED'</code> or <code>'COMPLETED'</code>) add up to at least <code>8.0</code> total hours, find the room(s) with the <strong>highest number of valid bookings</strong>, keeping <strong>all tied rooms</strong>. Return <code>RoomCode</code>, <code>RoomName</code>, <code>ValidBookings</code>, <code>TotalHours</code>, and <code>AvgHours</code> (rounded to 2 decimal places). Order the final output by <code>RoomCode ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — starter file khoi-dau/Q5.sql
-- TODO: Group valid bookings by room, filter HAVING SUM(DurationHours) &gt;= 8.0,
-- keep tied leaders via TOP (1) WITH TIES inside a derived table, then ORDER BY RoomCode ASC outside.</code></pre>
<p><em>Real output (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same 2 rows in the same order, as a grid.</em></p>
<div class="out"> roomcode |       roomname       | validbookings | totalhours | avghours 
----------+----------------------+---------------+------------+----------
 AL-301   | IoT Sensor Lab       |             4 |        9.0 |     2.25
 BE-201   | Network Security Lab |             4 |       10.0 |     2.50
(2 rows)</div>
<p><strong>Done when:</strong> <code>Q5.sql</code> returns both tied winners (<code>AL-301</code> first, then <code>BE-201</code>), with <code>ValidBookings = 4</code> and <code>AvgHours</code> equal to <code>2.25</code> and <code>2.50</code>.</p>

<h4>Task 6 — Relational division ("borrowed ALL IoT items") + correlated subquery (<code>Q6.sql</code>)</h4>
<p><strong>Why this step:</strong> "Find X linked to ALL Y" is the classic high-value PE question (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-5">6.C</a>). SQL has no <code>FOR ALL</code> keyword, so you express it as double negation ("there is no IoT device that this student has not borrowed") or distinct counting. Notice the traps baked into LabFlow: <code>SE1802</code> has 3 IoT loan lines (<code>EQ-01</code> twice, <code>EQ-02</code> once — missing <code>EQ-03</code>), while for <code>SE1804</code> only <code>EQ-01</code>/<code>EQ-02</code> belong to <code>CANCELLED</code> booking <code>1005</code> (so they do not count) and their valid booking <code>1008</code> (<code>COMPLETED</code>) only includes <code>EQ-03</code> — forgetting to filter <code>Status</code> would falsely include <code>SE1804</code>!</p>
<p><strong>Requirement:</strong> Find every student who has borrowed <strong>ALL</strong> equipment items with <code>Category = 'IoT'</code> across valid bookings (<code>Status IN ('APPROVED', 'COMPLETED')</code>). Also display <code>TotalIoTUnits</code> — the sum of <code>LoanItem.Quantity</code> of IoT items that student borrowed in valid bookings. Do <em>not</em> hard-code equipment IDs or counts. Return <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, <code>TotalIoTUnits</code> ordered by <code>StudentCode ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — starter file khoi-dau/Q6.sql
-- TODO: Double NOT EXISTS (or COUNT(DISTINCT)) for all Category = 'IoT' equipment
-- across APPROVED/COMPLETED bookings, plus TotalIoTUnits.</code></pre>
<p><em>Real output (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same 2 rows in the same order, as a grid.</em></p>
<div class="out"> studentcode |    fullname    | major | totaliotunits 
-------------+----------------+-------+---------------
 SE1801      | Nguyễn Minh An | SE    |             6
 SE1803      | Lê Hoàng Nam   | AI    |             3
(2 rows)</div>
<p><strong>Done when:</strong> <code>Q6.sql</code> returns only <code>SE1801</code> (6 units) and <code>SE1803</code> (3 units); <code>SE1802</code> and <code>SE1804</code> do not appear; and adding a new IoT device later would automatically change the result without editing the query.</p>

<h4>Task 7 — Safe join-based <code>UPDATE</code> following the 4-step ritual (<code>Q7.sql</code>)</h4>
<p><strong>Why this step:</strong> Q10 on DBI202 PE exams tests join-based <code>UPDATE</code> or <code>DELETE</code> (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-cap-nhat-du-lieu">6.5</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-pe">9.1</a>). In production, a missing <code>WHERE</code> clause or wrong join can corrupt an entire table in milliseconds.</p>
<div class="note-ct"><strong>Real incident lesson (cuongthai.com, 10/10/2026):</strong> Running a dev/test script against live credentials once left 98 test files on the production R2 bucket and sent real automated emails to fake addresses. The database equivalent is firing an unchecked <code>UPDATE</code> or <code>DELETE</code> without previewing the target rows and without a transaction safety net (you will study transactions and ACID deeply in <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-transaction-acid">Lesson 8.3</a>).</div>
<p><strong>Requirement:</strong> Update every piece of equipment located in building <code>'Alpha'</code> that has at least one overdue loan record (<code>LoanItem.ReturnStatus = 'LATE'</code>): set <code>ConditionStatus = 'MAINTENANCE'</code> and increase <code>DailyFee</code> by <code>5000</code>.</p>
<p><strong>First, practise the 4-step safety ritual in a scratch SSMS tab</strong> (do <em>not</em> paste this wrapper into <code>Q7.sql</code>):</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — run in a SCRATCH tab first (NOT in Q7.sql!)
-- Step 1 &amp; 2: Preview and count target rows with SELECT
SELECT e.EquipCode, r.Building, e.ConditionStatus, e.DailyFee
FROM Equipment e
JOIN LabRoom r ON e.RoomId = r.RoomId
WHERE r.Building = 'Alpha'
  AND EXISTS (
      SELECT 1 FROM LoanItem li
      WHERE li.EquipId = e.EquipId AND li.ReturnStatus = 'LATE'
  )
ORDER BY e.EquipCode ASC;

-- Step 3 &amp; 4: Wrap your UPDATE in BEGIN TRAN ... ROLLBACK to verify @@ROWCOUNT and before/after safely
BEGIN TRAN;
-- (paste your UPDATE here — SSMS Messages should report "(3 rows affected)")
SELECT @@ROWCOUNT AS AffectedRows; -- Expect 3
-- (run SELECT on Equipment to verify changes, then ROLLBACK while testing)
ROLLBACK;</code></pre>
<p><em>Real Step 1 &amp; 2 <code>SELECT</code> preview output (PostgreSQL 18 twin on the drafting machine) — SSMS returns the exact same 3 target rows (<code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code>) before you touch a single row.</em></p>
<div class="out"> equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-02     | Alpha    | GOOD            |    50000
 EQ-03     | Alpha    | WORN            |    15000
 EQ-05     | Alpha    | GOOD            |    30000
(3 rows)</div>
<p><strong>Submission rule:</strong> Put <em>only</em> the single <code>UPDATE</code> statement into <code>Q7.sql</code> (no <code>BEGIN TRAN</code>, no <code>SELECT</code>, no <code>ROLLBACK</code>, no <code>GO</code>).</p>
<p><em>Real before-and-after verification output (PostgreSQL 18 twin on the drafting machine) — first table is before <code>Q7.sql</code>, <code>UPDATE 3</code> confirms 3 affected rows in PostgreSQL (in SSMS Messages you will see <code>(3 rows affected)</code> and <code>@@ROWCOUNT = 3</code>), and the second table is after; SSMS shows the exact same row values.</em></p>
<div class="out"> equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-01     | Alpha    | GOOD            |    20000
 EQ-02     | Alpha    | GOOD            |    50000
 EQ-03     | Alpha    | WORN            |    15000
 EQ-04     | Beta     | GOOD            |    40000
 EQ-05     | Alpha    | GOOD            |    30000
 EQ-06     | Alpha    | GOOD            |    60000
 EQ-07     | Beta     | GOOD            |    35000
(7 rows)

UPDATE 3
 equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-01     | Alpha    | GOOD            |    20000
 EQ-02     | Alpha    | MAINTENANCE     |    55000
 EQ-03     | Alpha    | MAINTENANCE     |    20000
 EQ-04     | Beta     | GOOD            |    40000
 EQ-05     | Alpha    | MAINTENANCE     |    35000
 EQ-06     | Alpha    | GOOD            |    60000
 EQ-07     | Beta     | GOOD            |    35000
(7 rows)</div>
<p><strong>Done when:</strong> Your Step 1 <code>SELECT</code> preview returns exactly 3 rows (<code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code>); running <code>Q7.sql</code> on a fresh <code>DBscript.sql</code> reports <code>(3 rows affected)</code> (<code>@@ROWCOUNT = 3</code>) and updates only those 3 rows (<code>EQ-02</code> -&gt; <code>MAINTENANCE / 55000</code>, <code>EQ-03</code> -&gt; <code>MAINTENANCE / 20000</code>, <code>EQ-05</code> -&gt; <code>MAINTENANCE / 35000</code>), while <code>EQ-04</code> (Beta, even though it has a <code>LATE</code> loan) and <code>EQ-01</code>/<code>EQ-06</code>/<code>EQ-07</code> remain unchanged.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall"><p><strong>Trap — Putting a second tie-breaker column inside <code>ORDER BY</code> of <code>TOP (1) WITH TIES</code> breaks ties!</strong> If you write <code>SELECT TOP (1) WITH TIES ... ORDER BY COUNT(b.BookingId) DESC, r.RoomCode ASC</code>, SQL Server compares the <em>pair</em> <code>(ValidBookings, RoomCode)</code>: <code>(4, 'AL-301')</code> is strictly smaller than <code>(4, 'BE-201')</code>, so they are no longer considered tied and <code>BE-201</code> silently vanishes! Put only the ranking metric in the inner <code>ORDER BY</code> with <code>TOP (1) WITH TIES</code>, and put <code>ORDER BY RoomCode ASC</code> in the outer query.</p></div>
<div class="pitfall"><p><strong>Trap — Joining two child tables at once (fan-out) inflates <code>SUM</code> and <code>COUNT</code>.</strong> If you join <code>LabRoom -&gt; Booking -&gt; LoanItem</code> in one flat query and compute <code>SUM(b.DurationHours)</code>, booking <code>1001</code> (2.5 hours) has 2 loan items so its hours are added twice (5.0 instead of 2.5)! Always aggregate each child grain separately, use a correlated subquery, or count with <code>COUNT(DISTINCT ...)</code> where appropriate.</p></div>
<ul>
<li><strong>Symptom:</strong> Room <code>DE-104</code> shows <code>ValidBookings = 1</code> instead of <code>0</code> after moving the filter from <code>WHERE</code> to <code>ON</code>.<br><strong>Cause:</strong> <code>COUNT(*)</code> counts the NULL-padded row produced by <code>LEFT JOIN</code>.<br><strong>Fix:</strong> Count a non-null key column from the right table: <code>COUNT(b.BookingId)</code>.</li>
<li><strong>Symptom:</strong> <code>Q6.sql</code> mistakenly includes <code>SE1802</code> (who only borrowed 2 distinct IoT items, 3 times total).<br><strong>Cause:</strong> Using <code>HAVING COUNT(*) = (SELECT COUNT(*) ...)</code> counts duplicate loans of <code>EQ-01</code>.<br><strong>Fix:</strong> Use double <code>NOT EXISTS</code> or <code>HAVING COUNT(DISTINCT e.EquipId) = ...</code>.</li>
<li><strong>Symptom:</strong> SQL works in SSMS, yet you score 0 in PE.<br><strong>Cause:</strong> Leftover <code>USE LabFlow_Ch6;</code>, <code>GO</code>, or test <code>SELECT</code> statements inside <code>Q*.sql</code>, or writing MySQL/PostgreSQL <code>LIMIT 1</code> (syntax error in SQL Server), or confusing <code>DELETE</code> (row-by-row, supports <code>WHERE</code>, fires triggers) with <code>TRUNCATE</code> (wipes all rows, blocked by foreign keys) and <code>DROP</code> (deletes the table itself).<br><strong>Fix:</strong> Inspect every <code>Q*.sql</code> file before submission: one SQL statement only, zero <code>USE</code>/<code>GO</code>, exact column names.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open Hint 1 only when stuck, then Hint 2, then Hint 3.</p>
<details><summary>Hint 1 — Guiding questions for each task</summary>
<ul>
<li><strong>Q1:</strong> Which table holds both foreign keys so you can reach <code>LabRoom</code> and <code>Student</code> in two joins? How do you write November 2026 as a half-open range (<code>&gt;=</code> and <code>&lt;</code>) without wrapping the date column in a function?</li>
<li><strong>Q2:</strong> If you give <code>Student</code> two aliases (student <code>s</code> and mentor <code>m</code>), which side must stay preserved so students with <code>MentorId IS NULL</code> do not disappear, and which function replaces <code>NULL</code> with <code>'(none)'</code>?</li>
<li><strong>Q3:</strong> Look at the two rooms that vanished (<code>AL-305</code>, <code>DE-104</code>): which step in the logical execution order (<code>FROM -&gt; WHERE -&gt; GROUP BY</code>) discarded their <code>NULL</code>-padded rows? After you make those two rooms reappear and re-run, why does the row-counting function return <code>1</code> instead of <code>0</code> for a room whose booking columns are all <code>NULL</code>?</li>
<li><strong>Q4:</strong> Run <code>SELECT DISTINCT MentorId FROM Student</code> and inspect every value in the list — what special value is hiding in there, and how does SQL three-valued logic evaluate <code>x &lt;&gt; NULL</code>? Which predicate tests whether a matching row exists instead of comparing values against every element?</li>
<li><strong>Q5:</strong> Which filter belongs in <code>WHERE</code> (individual bookings) versus <code>HAVING</code> (room totals)? And why does putting <code>RoomCode ASC</code> inside the same <code>ORDER BY</code> as <code>TOP (1) WITH TIES</code> break a tie?</li>
<li><strong>Q6:</strong> Rephrase "borrowed ALL IoT items" as a double negation: what must <em>not</em> exist for a qualifying student? Also check which bookings should be ignored when counting both coverage and <code>TotalIoTUnits</code>.</li>
<li><strong>Q7:</strong> Which two tables tell you whether an equipment item is in building <code>'Alpha'</code> and has a <code>'LATE'</code> loan? If one equipment item has multiple <code>'LATE'</code> rows in <code>LoanItem</code>, how do you test existence without multiplying the target rows in the <code>UPDATE</code>?</li>
</ul>
</details>
<details><summary>Hint 2 — Structural skeletons for Q3, Q4, Q5, Q6, and Q7</summary>
<pre><code class="language-sql">-- T-SQL (SQL Server) — skeletons to fill in
-- Q3 skeleton (move status filter into ON, count right-table key instead of COUNT(*)):
SELECT r.RoomCode, r.RoomName, COUNT(b.BookingId) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b ON /* join key AND status filter here */
GROUP BY r.RoomId, r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;

-- Q4 skeleton (replace NOT IN with EXISTS + NOT EXISTS):
SELECT s.StudentCode, s.FullName, s.Major
FROM Student s
WHERE EXISTS (SELECT 1 FROM Booking b WHERE /* link b to s */)
  AND NOT EXISTS (SELECT 1 FROM Student m WHERE /* link m.MentorId to s */)
ORDER BY s.StudentCode ASC;

-- Q5 skeleton:
SELECT RoomCode, RoomName, ValidBookings, TotalHours, AvgHours
FROM (
    SELECT TOP (1) WITH TIES r.RoomCode, r.RoomName,
           COUNT(b.BookingId) AS ValidBookings,
           SUM(b.DurationHours) AS TotalHours,
           CAST(AVG(b.DurationHours) AS DECIMAL(5,2)) AS AvgHours
    FROM LabRoom r JOIN Booking b ON ...
    WHERE ...
    GROUP BY ...
    HAVING ...
    ORDER BY COUNT(b.BookingId) DESC
) AS TopRooms
ORDER BY RoomCode ASC;

-- Q6 skeleton:
SELECT s.StudentCode, s.FullName, s.Major,
       (SELECT SUM(li.Quantity) FROM ... WHERE ...) AS TotalIoTUnits
FROM Student s
WHERE NOT EXISTS (
    SELECT 1 FROM Equipment e WHERE e.Category = 'IoT'
      AND NOT EXISTS (SELECT 1 FROM Booking b JOIN LoanItem li ON ... WHERE ...)
)
ORDER BY s.StudentCode ASC;

-- Q7 skeleton (T-SQL UPDATE ... FROM ... JOIN + EXISTS):
UPDATE e
SET e.ConditionStatus = 'MAINTENANCE',
    e.DailyFee = e.DailyFee + 5000
FROM Equipment e
JOIN LabRoom r ON /* join key */
WHERE r.Building = 'Alpha'
  AND EXISTS (SELECT 1 FROM LoanItem li WHERE /* equip match AND ReturnStatus = 'LATE' */);</code></pre>
</details>
<details><summary>Hint 3 — Exact edge cases to double-check before opening the solution</summary>
<ul>
<li>In <strong>Q5</strong>, SQL Server's <code>AVG()</code> on a <code>DECIMAL(p, s)</code> column returns <code>DECIMAL(38, max(s, 6))</code> — so for <code>DurationHours DECIMAL(4,1)</code> it returns <code>DECIMAL(38,6)</code> (<code>2.250000</code> and <code>2.500000</code>), and <code>CAST(AVG(b.DurationHours) AS DECIMAL(5,2))</code> produces <code>2.25</code> and <code>2.50</code> cleanly. (Contrast: <code>SUM()</code> keeps the original scale <code>s</code>, while <code>AVG()</code> on an <code>INT</code> column returns <code>INT</code> and truncates decimals — so always cast an <code>INT</code> column to <code>DECIMAL</code> <em>before</em> calling <code>AVG</code>!)</li>
<li>In <strong>Q6</strong>, check both places where <code>b.Status IN ('APPROVED', 'COMPLETED')</code> is required: inside the inner <code>NOT EXISTS</code> (so <code>SE1804</code>'s <code>EQ-01</code>/<code>EQ-02</code> on <code>CANCELLED</code> booking <code>1005</code> are ignored, leaving only valid <code>EQ-03</code> on booking <code>1008</code>) AND inside the scalar subquery computing <code>TotalIoTUnits</code>.</li>
<li>In <strong>Q7</strong>, use <code>EXISTS (SELECT 1 FROM LoanItem li WHERE li.EquipId = e.EquipId AND li.ReturnStatus = 'LATE')</code> instead of directly joining <code>LoanItem</code> so each equipment row is guaranteed to be updated cleanly once.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p><strong>PE zero-score rule:</strong> Any file containing <code>USE</code>, <code>GO</code>, <code>CREATE/ALTER DATABASE</code>, or leftover test statements receives <code>0</code> for that question, even if the query logic is right.</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Q1 — Three-table join &amp; date range</td><td>1</td><td>Exact 6 columns, 7 rows, chronological tie-break on <code>2.5</code> and <code>2.0</code> hours; uses <code>&gt;=</code> and <code>&lt;</code> for date range.</td></tr>
<tr><td>Q2 — Self-join keeping NULL mentors</td><td>1</td><td>All 8 students returned; <code>SE1801</code> and <code>SE1805</code> show <code>(none)</code>; mentor direction is not flipped.</td></tr>
<tr><td>Q3 — Fixed outer join &amp; zero counts</td><td>1.5</td><td>All 6 rooms returned; <code>AL-305</code> and <code>DE-104</code> show <code>0</code> and <code>0.0</code>; status filter in <code>ON</code> and <code>COUNT(b.BookingId)</code> used.</td></tr>
<tr><td>Q4 — Fixed NULL trap with EXISTS/NOT EXISTS</td><td>1.5</td><td>Exact 4 rows (<code>SE1803</code>, <code>SE1804</code>, <code>SE1806</code>, <code>SE1807</code>); no <code>NOT IN</code> over nullable column.</td></tr>
<tr><td>Q5 — GROUP BY, HAVING &amp; TOP WITH TIES</td><td>1.5</td><td>Both tied rooms (<code>AL-301</code>, <code>BE-201</code>) kept; <code>AvgHours</code> rounded to <code>2.25</code> and <code>2.50</code>; outer <code>ORDER BY RoomCode ASC</code>.</td></tr>
<tr><td>Q6 — Relational division &amp; scalar subquery</td><td>2</td><td>Only <code>SE1801</code> (6) and <code>SE1803</code> (3) returned; no hard-coded IDs/counts; <code>SE1802</code> and <code>SE1804</code> excluded.</td></tr>
<tr><td>Q7 — Safe join-based UPDATE</td><td>1.5</td><td>Only <code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code> updated (+5000, <code>MAINTENANCE</code>); <code>EQ-04</code> (Beta) untouched; file contains only <code>UPDATE</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 7 files pass clean execution against a fresh <code>DBscript.sql</code> and follow PE rules.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the complete T-SQL submission queries for <code>khoi-dau/Q1.sql</code>–<code>khoi-dau/Q7.sql</code> (ready to paste and verify on a fresh <code>khoi-dau/DBscript.sql</code> database), together with PostgreSQL 18 equivalents where the dialect differs.</p>

<p><strong>Q1.sql — Three-table join, date range, and sort:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q1.sql
SELECT b.BookingId,
       b.BookingDate,
       r.RoomCode,
       s.StudentCode,
       s.FullName,
       b.DurationHours
FROM Booking b
JOIN LabRoom r ON b.RoomId = r.RoomId
JOIN Student s ON b.StudentId = s.StudentId
WHERE b.BookingDate &gt;= '2026-11-01'
  AND b.BookingDate &lt; '2026-12-01'
  AND b.Status IN ('APPROVED', 'COMPLETED')
  AND r.Building IN ('Alpha', 'Beta')
  AND b.DurationHours &gt;= 2.0
ORDER BY b.DurationHours DESC, b.BookingDate ASC, b.BookingId ASC;</code></pre>
<p><em>Why:</em> Starting from <code>Booking</code> follows the foreign keys directly to <code>LabRoom</code> and <code>Student</code> (3 tables, 2 join conditions). The half-open interval <code>&gt;= '2026-11-01' AND &lt; '2026-12-01'</code> avoids wrapping <code>BookingDate</code> in <code>YEAR()</code>/<code>MONTH()</code> and works identically even if the column later changes to <code>DATETIME2</code>.</p>

<p><strong>Q2.sql — Self-join with <code>LEFT JOIN</code>:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q2.sql
SELECT s.StudentCode,
       s.FullName,
       s.Major,
       COALESCE(m.StudentCode, '(none)') AS MentorCode,
       COALESCE(m.FullName, N'(none)')   AS MentorName
FROM Student s
LEFT JOIN Student m ON s.MentorId = m.StudentId
ORDER BY s.StudentCode ASC;</code></pre>
<p><em>Why:</em> <code>s</code> represents the student and <code>m</code> represents their mentor. <code>LEFT JOIN</code> preserves <code>SE1801</code> and <code>SE1805</code> (whose <code>MentorId</code> is <code>NULL</code>), and standard SQL <code>COALESCE</code> works identically in both SQL Server and PostgreSQL (T-SQL also offers <code>ISNULL(x, y)</code>).</p>

<p><strong>Q3.sql — Fixed outer join counting zero-booking rooms:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q3.sql
SELECT r.RoomCode,
       r.RoomName,
       COUNT(b.BookingId) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b
       ON r.RoomId = b.RoomId
      AND b.Status IN ('APPROVED', 'COMPLETED')
GROUP BY r.RoomId, r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;</code></pre>
<p><em>Why:</em> Placing <code>b.Status IN ('APPROVED', 'COMPLETED')</code> in <code>ON</code> filters the right table <em>during</em> the join, so <code>AL-305</code> and <code>DE-104</code> remain as NULL-padded rows. Then <code>COUNT(b.BookingId)</code> ignores <code>NULL</code> and produces <code>0</code>, while <code>COALESCE(SUM(...), 0.0)</code> turns empty-group <code>NULL</code> into <code>0.0</code>.</p>

<p><strong>Q4.sql — Fixed <code>NOT IN</code> + <code>NULL</code> bug using <code>EXISTS</code> / <code>NOT EXISTS</code>:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q4.sql
SELECT s.StudentCode,
       s.FullName,
       s.Major
FROM Student s
WHERE EXISTS (
    SELECT 1
    FROM Booking b
    WHERE b.StudentId = s.StudentId
)
  AND NOT EXISTS (
    SELECT 1
    FROM Student m
    WHERE m.MentorId = s.StudentId
)
ORDER BY s.StudentCode ASC;</code></pre>
<p><em>Why:</em> <code>NOT EXISTS</code> tests row existence rather than value inequality, so <code>NULL</code> values in <code>m.MentorId</code> never poison the predicate. (Alternative using set operators from <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>: compute the qualifying IDs with <code>SELECT StudentId FROM Booking EXCEPT SELECT MentorId FROM Student WHERE MentorId IS NOT NULL</code> and join back to <code>Student</code>.)</p>

<p><strong>Q5.sql — <code>GROUP BY</code>, <code>HAVING</code>, and <code>TOP (1) WITH TIES</code> (T-SQL and PostgreSQL twin):</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q5.sql
SELECT RoomCode,
       RoomName,
       ValidBookings,
       TotalHours,
       AvgHours
FROM (
    SELECT TOP (1) WITH TIES
           r.RoomCode,
           r.RoomName,
           COUNT(b.BookingId) AS ValidBookings,
           SUM(b.DurationHours) AS TotalHours,
           CAST(AVG(b.DurationHours) AS DECIMAL(5,2)) AS AvgHours
    FROM LabRoom r
    JOIN Booking b ON r.RoomId = b.RoomId
    WHERE b.Status IN ('APPROVED', 'COMPLETED')
    GROUP BY r.RoomId, r.RoomCode, r.RoomName
    HAVING SUM(b.DurationHours) &gt;= 8.0
    ORDER BY COUNT(b.BookingId) DESC
) AS TopRooms
ORDER BY RoomCode ASC;

-- PostgreSQL 18 equivalent replaces TOP (1) WITH TIES with:
--   ORDER BY COUNT(b.BookingId) DESC FETCH FIRST 1 ROWS WITH TIES
-- and CAST(AVG(b.DurationHours) AS DECIMAL(5,2)) with ROUND(AVG(b.DurationHours), 2).</code></pre>
<p><em>Why:</em> The inner query groups valid bookings, keeps rooms with <code>SUM(b.DurationHours) &gt;= 8.0</code>, and pulls all rooms tied for the highest booking count (<code>AL-301</code> and <code>BE-201</code>, both 4). Wrapping it as a derived table lets the outer query sort deterministically by <code>RoomCode ASC</code> without breaking ties. (You can also express "highest count" using <code>HAVING COUNT(b.BookingId) &gt;= ALL (...)</code> from <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>.)</p>

<p><strong>Q6.sql — Relational division with double <code>NOT EXISTS</code> (plus distinct-count alternative):</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q6.sql (Method 1: double NOT EXISTS + correlated scalar subquery)
SELECT s.StudentCode,
       s.FullName,
       s.Major,
       (SELECT SUM(li.Quantity)
        FROM Booking b
        JOIN LoanItem li ON b.BookingId = li.BookingId
        JOIN Equipment e ON li.EquipId = e.EquipId
        WHERE b.StudentId = s.StudentId
          AND b.Status IN ('APPROVED', 'COMPLETED')
          AND e.Category = 'IoT') AS TotalIoTUnits
FROM Student s
WHERE NOT EXISTS (
    SELECT 1
    FROM Equipment e
    WHERE e.Category = 'IoT'
      AND NOT EXISTS (
          SELECT 1
          FROM Booking b
          JOIN LoanItem li ON b.BookingId = li.BookingId
          WHERE b.StudentId = s.StudentId
            AND b.Status IN ('APPROVED', 'COMPLETED')
            AND li.EquipId = e.EquipId
      )
)
ORDER BY s.StudentCode ASC;

-- Method 2 (also valid in PE — distinct counting):
-- SELECT s.StudentCode, s.FullName, s.Major, SUM(li.Quantity) AS TotalIoTUnits
-- FROM Student s
-- JOIN Booking b  ON s.StudentId = b.StudentId
-- JOIN LoanItem li ON b.BookingId = li.BookingId
-- JOIN Equipment e ON li.EquipId = e.EquipId
-- WHERE b.Status IN ('APPROVED', 'COMPLETED') AND e.Category = 'IoT'
-- GROUP BY s.StudentId, s.StudentCode, s.FullName, s.Major
-- HAVING COUNT(DISTINCT e.EquipId) = (SELECT COUNT(*) FROM Equipment WHERE Category = 'IoT')
-- ORDER BY s.StudentCode ASC;</code></pre>
<p><em>Real output of Q6 (PostgreSQL 18 twin on the drafting machine) — SSMS shows the same 2 rows.</em></p>
<div class="out"> studentcode |    fullname    | major | totaliotunits 
-------------+----------------+-------+---------------
 SE1801      | Nguyễn Minh An | SE    |             6
 SE1803      | Lê Hoàng Nam   | AI    |             3
(2 rows)</div>
<p><em>Why:</em> Both methods dynamically read all IoT equipment from <code>Equipment</code> and reject <code>SE1802</code> (only 2 distinct IoT items despite 3 rows) and <code>SE1804</code> (only <code>EQ-03</code> on valid booking <code>1008</code>; <code>EQ-01</code>/<code>EQ-02</code> were on <code>CANCELLED</code> booking <code>1005</code>). In Method 1, the scalar subquery in <code>SELECT</code> computes <code>TotalIoTUnits</code> safely because <code>SUM()</code> always returns exactly one value per student.</p>

<p><strong>Q7.sql — Join-based <code>UPDATE</code> (T-SQL and PostgreSQL twin):</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q7.sql (submit ONLY this statement)
UPDATE e
SET e.ConditionStatus = 'MAINTENANCE',
    e.DailyFee = e.DailyFee + 5000
FROM Equipment e
JOIN LabRoom r ON e.RoomId = r.RoomId
WHERE r.Building = 'Alpha'
  AND EXISTS (
      SELECT 1
      FROM LoanItem li
      WHERE li.EquipId = e.EquipId
        AND li.ReturnStatus = 'LATE'
  );

-- PostgreSQL 18 equivalent uses UPDATE target FROM other_table:
-- UPDATE Equipment e
-- SET ConditionStatus = 'MAINTENANCE', DailyFee = e.DailyFee + 5000
-- FROM LabRoom r
-- WHERE e.RoomId = r.RoomId AND r.Building = 'Alpha'
--   AND EXISTS (SELECT 1 FROM LoanItem li WHERE li.EquipId = e.EquipId AND li.ReturnStatus = 'LATE');</code></pre>
<p><em>Real verification output after Q7 (PostgreSQL 18 twin on the drafting machine) — 3 Alpha items changed, 4 untouched.</em></p>
<div class="out"> equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-01     | Alpha    | GOOD            |    20000
 EQ-02     | Alpha    | MAINTENANCE     |    55000
 EQ-03     | Alpha    | MAINTENANCE     |    20000
 EQ-04     | Beta     | GOOD            |    40000
 EQ-05     | Alpha    | MAINTENANCE     |    35000
 EQ-06     | Alpha    | GOOD            |    60000
 EQ-07     | Beta     | GOOD            |    35000
(7 rows)</div>

<table>
<thead><tr><th>Task / Feature</th><th>T-SQL (SQL Server — PE)</th><th>PostgreSQL (production / twin)</th></tr></thead>
<tbody>
<tr><td>Keep tied top rows (Q5)</td><td><code>SELECT TOP (1) WITH TIES ... ORDER BY ...</code></td><td><code>... ORDER BY ... FETCH FIRST 1 ROWS WITH TIES</code></td></tr>
<tr><td>Round decimal average (Q5)</td><td><code>CAST(AVG(x) AS DECIMAL(5,2))</code> (<code>AVG</code> on <code>DECIMAL</code> returns <code>DECIMAL(38,6)</code>; cast <code>INT</code> first!)</td><td><code>ROUND(AVG(x), 2)</code></td></tr>
<tr><td>Unicode literals (DBscript, Q2)</td><td><code>NVARCHAR</code> + <code>N'...'</code></td><td><code>VARCHAR</code>/<code>TEXT</code> + <code>'...'</code> (UTF-8)</td></tr>
<tr><td>Replace NULL (Q2, Q3)</td><td><code>COALESCE(x, y)</code> or <code>ISNULL(x, y)</code></td><td><code>COALESCE(x, y)</code></td></tr>
<tr><td>Join-based UPDATE (Q7)</td><td><code>UPDATE e SET ... FROM Equipment e JOIN LabRoom r ON ...</code></td><td><code>UPDATE Equipment e SET ... FROM LabRoom r WHERE ...</code></td></tr>
</tbody>
</table>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Top-2 longest valid bookings per building (with ties):</strong> Without editing <code>DBscript.sql</code>, write a query returning each building's top-2 longest valid bookings (<code>Building</code>, <code>BookingId</code>, <code>RoomCode</code>, <code>DurationHours</code>) using a correlated count subquery (like <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-ch6">Lesson 6.6</a>) AND rewrite it with <code>DENSE_RANK() OVER (PARTITION BY r.Building ORDER BY b.DurationHours DESC)</code>. <em>Done when:</em> both versions return the same rows for <code>Alpha</code> and <code>Beta</code> and explain why <code>ROW_NUMBER()</code> differs when two bookings tie at <code>2.5</code> hours.</li>
<li><strong>Unborrowed equipment audit via three methods:</strong> Find every equipment item that has <em>never</em> appeared in <code>LoanItem</code> (should return <code>EQ-06</code> and <code>EQ-07</code>) written three ways: <code>LEFT JOIN ... IS NULL</code>, <code>NOT EXISTS</code>, and <code>EXCEPT</code>. <em>Done when:</em> all three return the exact same 2 rows.</li>
<li><strong>Fan-out demonstration and fix:</strong> Write one report showing, for every <code>LabRoom</code>, both its total valid booking hours AND its total borrowed equipment units without inflating booking hours when a booking has multiple loan items. <em>Done when:</em> <code>AL-301</code> shows <code>TotalHours = 9.0</code> (not <code>14.5</code>) and <code>TotalUnits = 8</code> (excluding cancelled booking <code>1005</code>).</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every task in this lab maps directly to daily backend work in Node.js/Prisma/PostgreSQL (such as LabFlow and cuongthai.com) or Spring Boot/SQL Server: writing admin analytics endpoints, debugging reporting tickets where dashboards drop zero-activity items, guarding against nullable foreign keys in exclusion queries, and running safe data-fix migrations. Note also that when these queries are called from an Express or Spring API, user parameters must always be passed as parameterized bindings rather than concatenated strings to prevent SQL Injection (covered in <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-cs7-1">Lesson CS.7 — Security and SQL Injection</a>).</p>
<ul>
<li><strong>Interview Q1: "What is the difference between putting a filter in <code>ON</code> vs <code>WHERE</code> on a <code>LEFT JOIN</code>?"</strong><br><em>Sample answer:</em> A filter in <code>ON</code> is evaluated while matching right-table rows, so unmatched left-table rows are still preserved with <code>NULL</code>s. A filter on a right-table column in <code>WHERE</code> runs <em>after</em> the join, rejects those <code>NULL</code> rows, and silently turns the <code>LEFT JOIN</code> into an <code>INNER JOIN</code>.</li>
<li><strong>Interview Q2: "Why did <code>WHERE id NOT IN (SELECT mentor_id FROM student)</code> return 0 rows?"</strong><br><em>Sample answer:</em> Because <code>mentor_id</code> contains at least one <code>NULL</code>. <code>id NOT IN (a, NULL)</code> expands to <code>id &lt;&gt; a AND id &lt;&gt; NULL</code>; since anything compared to <code>NULL</code> is <code>UNKNOWN</code>, the whole <code>AND</code> is never <code>TRUE</code>. Use <code>NOT EXISTS</code> instead — it checks row existence and is immune to <code>NULL</code>.</li>
<li><strong>Interview Q3: "What is the difference between <code>WHERE</code> and <code>HAVING</code>, and why can't you use a <code>SELECT</code> alias in <code>WHERE</code>?"</strong><br><em>Sample answer:</em> Because logical execution order is <code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; SELECT -&gt; ORDER BY</code>. <code>WHERE</code> filters individual rows before groups exist; <code>HAVING</code> filters aggregated groups after <code>GROUP BY</code>; and <code>SELECT</code> aliases are only created at step 5, so <code>WHERE</code> cannot see them (while <code>ORDER BY</code> at step 6 can).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Execution order</span><span class="v">The logical sequence <code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; SELECT -&gt; ORDER BY</code> that explains alias visibility and aggregate rules.</span></div>
<div class="kv"><span class="k">Self-join</span><span class="v">Joining a table to itself via two aliases (tuple variables) to follow hierarchies such as student-to-mentor.</span></div>
<div class="kv"><span class="k">Outer join (LEFT JOIN)</span><span class="v">A join that preserves unmatched rows from the left table, padding right-table columns with <code>NULL</code>.</span></div>
<div class="kv"><span class="k">Three-valued logic (TRUE / FALSE / UNKNOWN)</span><span class="v">SQL's evaluation model with <code>NULL</code> that causes <code>NOT IN</code> to return empty sets whenever the subquery yields a <code>NULL</code>.</span></div>
<div class="kv"><span class="k">Relational division</span><span class="v">Finding entities related to ALL items in a target set, expressed in SQL via double <code>NOT EXISTS</code> or <code>HAVING COUNT(DISTINCT ...)</code>.</span></div>
<div class="kv"><span class="k">TOP WITH TIES</span><span class="v">T-SQL clause (PostgreSQL: <code>FETCH FIRST ... WITH TIES</code>) that keeps all rows tied with the last row in the cut.</span></div>
<div class="kv"><span class="k">Fan-out</span><span class="v">Row multiplication caused by joining across one-to-many relationships, which silently inflates <code>SUM</code> and <code>COUNT</code> if aggregated naively.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always trace queries in logical execution order (<code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; SELECT -&gt; ORDER BY</code>) — it prevents 90% of Chapter 6 bugs.</li>
<li>To count zero-activity groups with <code>LEFT JOIN</code>, put right-table conditions in <code>ON</code> and count a right-table key column (<code>COUNT(b.BookingId)</code>), never <code>COUNT(*)</code>.</li>
<li>Default to <code>NOT EXISTS</code> over <code>NOT IN</code> whenever the subquery column can be <code>NULL</code>, and master double <code>NOT EXISTS</code> for "all items" PE questions.</li>
<li>Wrap <code>TOP (1) WITH TIES</code> inside a derived table if you need a deterministic secondary sort order without breaking ties.</li>
<li>Before running any <code>UPDATE</code> or <code>DELETE</code>, run the <code>SELECT</code> preview and wrap your test in <code>BEGIN TRAN ... ROLLBACK</code>; strip all test wrappers and <code>USE</code>/<code>GO</code> before submitting PE files.</li>
<li>Deepen these patterns on PostgreSQL in <a href="/courses/postgresql/learn?lessonSlug=postgresql-5-2-outer-join">PostgreSQL 5.2 (OUTER JOIN)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-7-2-correlated-exists">PostgreSQL 7.2 (Correlated Subquery &amp; NOT IN trap)</a>, and <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-4-update-delete">PostgreSQL 4.4 (Safe UPDATE &amp; DELETE)</a>.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — SELECT (Transact-SQL)</span><span class="lc-sub">Official SQL Server reference for SELECT syntax, logical processing order, JOINs, GROUP BY, and HAVING.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/sql/t-sql/queries/top-transact-sql" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — TOP (Transact-SQL)</span><span class="lc-sub">Official documentation for TOP (n), WITH TIES, and why ORDER BY controls tie preservation.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/sql-select.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — SELECT</span><span class="lc-sub">Official PostgreSQL reference for SELECT, OUTER JOIN, FETCH FIRST ... WITH TIES, and subqueries you will use in production.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab 6 · Truy vấn SQL (Đề PE thu nhỏ)</span>
<h2>Lab 6 — Truy vấn SQL, bắt lỗi báo cáo và cập nhật an toàn trên LabFlow</h2>
<p class="lead">Tự tay làm một đề PE thu nhỏ gồm 7 câu trên CSDL LabFlow (hệ thống đặt phòng lab và mượn thiết bị đồ án SWP391): viết phép nối nhiều bảng, tự nối, GROUP BY/HAVING kèm TOP WITH TIES, phép chia quan hệ, chẩn đoán 2 lỗi truy vấn ngầm trả sai/rỗng số liệu, và chạy UPDATE theo phép nối an toàn đúng luật nộp bài PE.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tối thứ Sáu trước buổi review Sprint 2 của đồ án SWP391 <strong>LabFlow</strong> (đặt phòng lab và mượn thiết bị IoT/mạng tại FPTU) — cũng đúng một tuần trước kỳ thi thực hành PE 85 phút môn DBI202. Thầy hướng dẫn gửi một ticket gấp: sáng thứ Hai ban quản lý phòng lab cần 5 báo cáo SQL vận hành, đồng thời phải <strong>chẩn đoán và sửa 2 câu báo cáo bị lỗi</strong> mà một bạn trong nhóm viết vội đêm qua (chạy không báo lỗi cú pháp nhưng mất phòng hoặc trả về 0 dòng!), và cập nhật trạng thái bảo trì cho các thiết bị trả muộn ở tòa Alpha.</p>
<p>Hãy làm xong bài thực hành nền ở <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-ch6">Bài 6.6 — Truy vấn SQL kiểu đề PE trên FUHCompany</a> rồi hãy vào lab này. Khác với Bài 6.6 (lời giải mở sẵn trên FUHCompany), lab này dựng trên CSDL <strong>LabFlow</strong> hoàn toàn mới, hướng dẫn bạn tự dựng thư mục khởi đầu (<code>khoi-dau/</code>) gồm các khung <code>TODO</code> và 2 câu truy vấn cố ý hỏng ngay ở mục Chuẩn bị bên dưới, giấu lời giải trong thẻ gập, và chấm điểm theo đúng luật nộp bài PE ở <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-pe">Bài 9.1 — Cẩm nang thi thực hành 85 phút</a>.</p>
<p><strong>Thời lượng dự kiến:</strong> 60–90 phút (tự bấm đồng hồ 65 phút nếu muốn tập nhịp phòng thi PE). Lab này luyện trọn bộ kỹ năng Chương 6: <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-3">6.A</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-5">6.C</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-6">6.D</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-select-join">6.1</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-join-day-du">6.2</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-group-by-subquery">6.3</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a> và <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-cap-nhat-du-lieu">6.5</a>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho các ý khó nhất trong lab:</strong> hãy coi <code>JOIN</code> (phép nối) như ghép hai cuốn sổ điểm danh theo cột mã sinh viên chung; <code>GROUP BY</code> (gom nhóm) như chia phiếu vào từng rổ rồi đếm từng rổ, còn <code>HAVING</code> là loại thẳng cả cái rổ không đạt chuẩn; <code>LEFT JOIN</code> + <code>COUNT(cột bên phải)</code> giống giữ đủ tên mọi phòng trên bảng điểm danh dù ô lượt đặt để trống để đếm ra đúng <code>0</code>; và <code>NOT EXISTS</code> hai tầng ("đã mượn TẤT CẢ thiết bị IoT") giống đi điểm danh xem bạn đó còn thiếu món IoT nào không — ai thiếu <code>0</code> món thì đạt.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · FROM / JOIN</span><span class="lz-t">Ghép các bảng</span><span class="lz-d">Nối <code>LabRoom</code>, <code>Student</code>, <code>Booking</code>, <code>LoanItem</code>, <code>Equipment</code> qua khoá ngoại (Nhiệm vụ 1–7).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · WHERE</span><span class="lz-t">Lọc từng dòng</span><span class="lz-d">Lọc khoảng ngày, tòa nhà, <code>EXISTS</code>/<code>NOT EXISTS</code> trước khi gom nhóm (Nhiệm vụ 1, 4, 6, 7).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · GROUP BY</span><span class="lz-t">Chia rổ theo nhóm</span><span class="lz-d">Gom các lượt đặt theo từng phòng lab để mỗi phòng thành 1 dòng tóm tắt (Nhiệm vụ 3, 5).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · HAVING</span><span class="lz-t">Lọc cả rổ</span><span class="lz-d">Chỉ giữ các phòng có tổng số giờ gộp đạt <code>&gt;= 8.0</code> (Nhiệm vụ 5).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · SELECT</span><span class="lz-t">Tính cột &amp; đặt bí danh</span><span class="lz-d">Tính <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>, <code>COALESCE</code> và truy vấn con vô hướng (Nhiệm vụ 1–6).</span></div>
<div class="lz-step"><span class="lz-k">Bước 6 · ORDER BY / TOP</span><span class="lz-t">Sắp xếp &amp; giữ đồng hạng</span><span class="lz-d">Chốt thứ tự xác định và giữ đủ phòng bằng điểm bằng <code>TOP (1) WITH TIES</code> (Nhiệm vụ 1–6).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<ul>
<li>Tôi tự viết được truy vấn nối nhiều bảng (<code>INNER JOIN</code>) có lọc khoảng ngày chuẩn (<code>&gt;=</code> và <code>&lt;</code>) và <code>ORDER BY</code> nhiều cột xác định.</li>
<li>Tôi tự nối (<code>SELF JOIN</code>) một bảng bằng hai biến bộ (<code>Student s</code> và <code>Student m</code>) mà vẫn giữ nguyên các trưởng nhóm có <code>MentorId IS NULL</code>.</li>
<li>Tôi tự chẩn đoán và sửa được hai lỗi SQL ngầm nguy hiểm nhất: chuyển điều kiện bảng phải từ <code>WHERE</code> vào <code>ON</code> kèm <code>COUNT(cột phải)</code>, và thay <code>NOT IN</code> gặp <code>NULL</code> bằng <code>NOT EXISTS</code>.</li>
<li>Tôi kết hợp được <code>GROUP BY</code>, <code>HAVING</code> và <code>TOP (1) WITH TIES</code> mà không làm rơi phòng đồng hạng hay phá vỡ thứ tự sắp xếp cuối.</li>
<li>Tôi viết được phép chia quan hệ ("mượn TẤT CẢ thiết bị IoT") bằng <code>NOT EXISTS</code> hai tầng và chạy <code>UPDATE</code> theo phép nối an toàn theo nghi thức 4 bước.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p><ul><li>Đủ 7 tệp <code>Q1.sql</code> đến <code>Q7.sql</code> nằm phẳng trong một thư mục, không chứa <code>USE</code>, <code>GO</code>, <code>CREATE/ALTER DATABASE</code> hay câu chạy thử thừa.</li><li><code>Q1.sql</code>–<code>Q6.sql</code> khớp chính xác tên cột, thứ tự cột, số dòng và thứ tự dòng mong đợi khi chạy trên CSDL vừa dựng mới từ <code>DBscript.sql</code>.</li><li><code>Q7.sql</code> cập nhật đúng 3 thiết bị tòa Alpha (<code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code>) và giữ nguyên 4 thiết bị còn lại.</li></ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Môi trường cần có:</strong> Microsoft SQL Server 2019/2022 + SSMS trên Windows, hoặc SQL Server chạy trong Docker + công cụ kết nối trên macOS (nếu chưa cài, xem lại <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-cai-dat-ket-noi">Bài 0.2 — Cài đặt và kết nối SQL Server</a>). Tạo một CSDL nháp mới trong SSMS (ví dụ <code>LabFlow_Ch6</code>), chọn nó trên thanh danh sách database của SSMS, dựng thư mục <code>khoi-dau/</code> bằng lệnh bên dưới, rồi chạy <code>khoi-dau/DBscript.sql</code> một lần (trên Windows nếu không dùng Git Bash/WSL, bạn có thể chép trực tiếp phần <code>DBscript.sql</code> vào cửa sổ truy vấn mới trong SSMS để chạy ngay).</p>
<p><strong>Cây thư mục khởi đầu</strong> (thư mục <code>khoi-dau/</code> sau khi chạy lệnh dựng bên dưới):</p>
<pre><code class="language-text">khoi-dau/
├── DBscript.sql      # T-SQL: tao 5 bang LabFlow va chen du lieu mau (khong USE/GO)
├── de-bai.md         # To de PE thu nho kem bang ket qua mong doi cho Q1-Q7
├── Q1.sql            # Khung khoi dau (-- TODO)
├── Q2.sql            # Khung khoi dau (-- TODO)
├── Q3_buggy.sql      # Bao cao hong #1 (mat phong co 0 luot) — chay de bat loi
├── Q3.sql            # Viet ban da sua cho Q3 tai day
├── Q4_buggy.sql      # Bao cao hong #2 (NOT IN gap NULL tra 0 dong) — chay de bat loi
├── Q4.sql            # Viet ban da sua cho Q4 tai day
├── Q5.sql            # Khung khoi dau (-- TODO)
├── Q6.sql            # Khung khoi dau (-- TODO)
└── Q7.sql            # Khung khoi dau (-- TODO)</code></pre>

<p><strong>Tổng quan lược đồ LabFlow (5 bảng):</strong> hãy chú ý các tình huống biên được cài sẵn trong dữ liệu — <code>LabRoom</code> có phòng <code>DE-104</code> (chưa có lượt đặt nào) và <code>AL-305</code> (chỉ có 1 lượt <code>CANCELLED</code>); cột <code>Student.MentorId</code> chứa <code>NULL</code> ở 2 trưởng nhóm (<code>SE1801</code>, <code>SE1805</code>); và sinh viên <code>SE1802</code> có 3 dòng mượn đồ IoT nhưng thực chất chỉ mượn 2 thiết bị khác nhau (<code>EQ-01</code> hai lần, <code>EQ-02</code> một lần).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">LabRoom (6 dòng)</span><span class="lz-v"><code>RoomId (PK)</code>, <code>RoomCode</code>, <code>RoomName</code>, <code>Building</code> (Alpha/Beta/Delta), <code>Capacity</code>, <code>Category</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Student (8 dòng)</span><span class="lz-v"><code>StudentId (PK)</code>, <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, <code>MentorId (FK -&gt; Student, có NULL)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Equipment (7 dòng)</span><span class="lz-v"><code>EquipId (PK)</code>, <code>EquipCode</code>, <code>EquipName</code>, <code>Category</code> (3 món IoT: EQ-01, EQ-02, EQ-03), <code>DailyFee</code>, <code>RoomId (FK)</code>, <code>ConditionStatus</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Booking (14 dòng)</span><span class="lz-v"><code>BookingId (PK)</code>, <code>StudentId (FK)</code>, <code>RoomId (FK)</code>, <code>BookingDate</code>, <code>DurationHours</code>, <code>Status</code> (APPROVED/COMPLETED/CANCELLED/PENDING; dữ liệu mẫu hiện không có dòng nào đang PENDING).</span></div>
<div class="lz-layer"><span class="lz-k">LoanItem (18 dòng)</span><span class="lz-v"><code>(BookingId, EquipId) (PK)</code>, <code>Quantity</code>, <code>ReturnStatus</code> (RETURNED/BORROWING/LATE).</span></div>
</div>

<p><strong>Dựng trọn bộ thư mục <code>khoi-dau/</code> (đủ 11 tệp khởi đầu):</strong> chạy khối lệnh dưới đây một lần trong terminal (Terminal trên macOS/Linux, hoặc Git Bash / WSL trên Windows) để tạo đầy đủ <code>DBscript.sql</code>, <code>de-bai.md</code>, <code>Q1.sql</code>–<code>Q7.sql</code>, <code>Q3_buggy.sql</code> và <code>Q4_buggy.sql</code> ngay trên máy bạn. Trên Windows nếu không dùng Bash, bạn có thể chép trực tiếp phần nội dung của <code>DBscript.sql</code> vào cửa sổ truy vấn mới trên SSMS để dựng CSDL ngay rồi tạo thư mục <code>khoi-dau/</code> lưu các tệp bài làm.</p>
<pre><code class="language-bash"># Dung tron bo thu muc khoi-dau/ (du 11 tep khoi dau)
mkdir -p khoi-dau

cat &gt; khoi-dau/DBscript.sql &lt;&lt;'EOF'
-- LabFlow (DBI202 - Chuong 6: Truy van SQL)
-- Chay trong mot database nhap cua ban tren SQL Server (SSMS).
-- Khong chua CREATE DATABASE / USE / GO theo quy uoc de PE.

CREATE TABLE LabRoom (
    RoomId   INT          NOT NULL,
    RoomCode VARCHAR(10)  NOT NULL,
    RoomName NVARCHAR(80) NOT NULL,
    Building VARCHAR(10)  NOT NULL,
    Capacity INT          NOT NULL,
    Category VARCHAR(20)  NOT NULL,
    CONSTRAINT PK_LabRoom PRIMARY KEY (RoomId),
    CONSTRAINT UQ_LabRoom_Code UNIQUE (RoomCode),
    CONSTRAINT CK_LabRoom_Capacity CHECK (Capacity &gt; 0)
);

CREATE TABLE Student (
    StudentId   INT          NOT NULL,
    StudentCode VARCHAR(10)  NOT NULL,
    FullName    NVARCHAR(80) NOT NULL,
    Major       VARCHAR(10)  NOT NULL,
    MentorId    INT          NULL,
    CONSTRAINT PK_Student PRIMARY KEY (StudentId),
    CONSTRAINT UQ_Student_Code UNIQUE (StudentCode),
    CONSTRAINT FK_Student_Mentor FOREIGN KEY (MentorId) REFERENCES Student(StudentId)
);

CREATE TABLE Equipment (
    EquipId         INT           NOT NULL,
    EquipCode       VARCHAR(10)   NOT NULL,
    EquipName       NVARCHAR(80)  NOT NULL,
    Category        VARCHAR(20)   NOT NULL,
    DailyFee        DECIMAL(10,0) NOT NULL,
    RoomId          INT           NOT NULL,
    ConditionStatus VARCHAR(20)   NOT NULL,
    CONSTRAINT PK_Equipment PRIMARY KEY (EquipId),
    CONSTRAINT UQ_Equipment_Code UNIQUE (EquipCode),
    CONSTRAINT FK_Equipment_Room FOREIGN KEY (RoomId) REFERENCES LabRoom(RoomId),
    CONSTRAINT CK_Equipment_Fee CHECK (DailyFee &gt;= 0),
    CONSTRAINT CK_Equipment_Cond CHECK (ConditionStatus IN ('GOOD', 'WORN', 'MAINTENANCE'))
);

CREATE TABLE Booking (
    BookingId     INT          NOT NULL,
    StudentId     INT          NOT NULL,
    RoomId        INT          NOT NULL,
    BookingDate   DATE         NOT NULL,
    DurationHours DECIMAL(4,1) NOT NULL,
    Status        VARCHAR(20)  NOT NULL,
    CONSTRAINT PK_Booking PRIMARY KEY (BookingId),
    CONSTRAINT FK_Booking_Student FOREIGN KEY (StudentId) REFERENCES Student(StudentId),
    CONSTRAINT FK_Booking_Room FOREIGN KEY (RoomId) REFERENCES LabRoom(RoomId),
    CONSTRAINT CK_Booking_Hours CHECK (DurationHours &gt; 0),
    CONSTRAINT CK_Booking_Status CHECK (Status IN ('APPROVED', 'COMPLETED', 'CANCELLED', 'PENDING'))
);

CREATE TABLE LoanItem (
    BookingId    INT         NOT NULL,
    EquipId      INT         NOT NULL,
    Quantity     INT         NOT NULL,
    ReturnStatus VARCHAR(15) NOT NULL,
    CONSTRAINT PK_LoanItem PRIMARY KEY (BookingId, EquipId),
    CONSTRAINT FK_LoanItem_Booking FOREIGN KEY (BookingId) REFERENCES Booking(BookingId),
    CONSTRAINT FK_LoanItem_Equip FOREIGN KEY (EquipId) REFERENCES Equipment(EquipId),
    CONSTRAINT CK_LoanItem_Qty CHECK (Quantity &gt; 0),
    CONSTRAINT CK_LoanItem_Status CHECK (ReturnStatus IN ('RETURNED', 'BORROWING', 'LATE'))
);

INSERT INTO LabRoom (RoomId, RoomCode, RoomName, Building, Capacity, Category) VALUES
(1, 'AL-301', N'IoT Sensor Lab',        'Alpha', 24, 'IoT'),
(2, 'AL-302', N'Embedded Systems Lab',  'Alpha', 30, 'IoT'),
(3, 'AL-305', N'AI Compute Lab',        'Alpha', 20, 'AI'),
(4, 'BE-201', N'Network Security Lab',  'Beta',  32, 'Network'),
(5, 'BE-202', N'Database Practice Lab', 'Beta',  40, 'Software'),
(6, 'DE-104', N'Robotics Arena',        'Delta', 16, 'IoT');

INSERT INTO Student (StudentId, StudentCode, FullName, Major, MentorId) VALUES
(101, 'SE1801', N'Nguyễn Minh An',   'SE', NULL),
(102, 'SE1802', N'Trần Thảo Vy',     'SE', 101),
(103, 'SE1803', N'Lê Hoàng Nam',     'AI', 101),
(104, 'SE1804', N'Phạm Quỳnh Như',   'SE', 102),
(105, 'SE1805', N'Võ Đức Huy',       'IA', NULL),
(106, 'SE1806', N'Đặng Gia Bảo',     'IA', 105),
(107, 'SE1807', N'Bùi Thanh Trúc',   'AI', 105),
(108, 'SE1808', N'Hồ Quang Khải',    'SE', 105);

INSERT INTO Equipment (EquipId, EquipCode, EquipName, Category, DailyFee, RoomId, ConditionStatus) VALUES
(201, 'EQ-01', N'ESP32 DevKit',       'IoT',     20000, 1, 'GOOD'),
(202, 'EQ-02', N'Raspberry Pi 5',     'IoT',     50000, 1, 'GOOD'),
(203, 'EQ-03', N'DHT22 Sensor Kit',   'IoT',     15000, 2, 'WORN'),
(204, 'EQ-04', N'Cisco Switch 2960',  'Network', 40000, 4, 'GOOD'),
(205, 'EQ-05', N'Logic Analyzer 8ch', 'Measure', 30000, 2, 'GOOD'),
(206, 'EQ-06', N'NVIDIA Jetson Nano', 'AI',      60000, 3, 'GOOD'),
(207, 'EQ-07', N'USB Oscilloscope',   'Measure', 35000, 5, 'GOOD');

INSERT INTO Booking (BookingId, StudentId, RoomId, BookingDate, DurationHours, Status) VALUES
(1001, 101, 1, '2026-10-12', 2.5, 'COMPLETED'),
(1002, 103, 1, '2026-10-18', 3.0, 'COMPLETED'),
(1003, 101, 1, '2026-11-03', 2.0, 'APPROVED'),
(1004, 102, 1, '2026-11-12', 1.5, 'APPROVED'),
(1005, 104, 1, '2026-11-15', 3.0, 'CANCELLED'),
(1006, 101, 2, '2026-10-22', 2.0, 'COMPLETED'),
(1007, 103, 2, '2026-11-05', 3.5, 'APPROVED'),
(1008, 104, 2, '2026-11-20', 2.5, 'COMPLETED'),
(1009, 107, 3, '2026-11-08', 4.0, 'CANCELLED'),
(1010, 105, 4, '2026-10-25', 2.0, 'COMPLETED'),
(1011, 106, 4, '2026-11-04', 3.0, 'COMPLETED'),
(1012, 105, 4, '2026-11-14', 2.5, 'APPROVED'),
(1013, 106, 4, '2026-11-24', 2.5, 'APPROVED'),
(1014, 102, 5, '2026-11-18', 2.0, 'APPROVED');

INSERT INTO LoanItem (BookingId, EquipId, Quantity, ReturnStatus) VALUES
(1001, 201, 2, 'RETURNED'),
(1001, 202, 1, 'LATE'),
(1002, 201, 1, 'RETURNED'),
(1002, 202, 1, 'RETURNED'),
(1003, 201, 1, 'BORROWING'),
(1004, 201, 2, 'RETURNED'),
(1005, 201, 1, 'RETURNED'),
(1005, 202, 1, 'RETURNED'),
(1006, 203, 2, 'RETURNED'),
(1007, 203, 1, 'LATE'),
(1007, 205, 1, 'RETURNED'),
(1008, 203, 1, 'RETURNED'),
(1008, 205, 1, 'LATE'),
(1010, 204, 2, 'RETURNED'),
(1011, 204, 1, 'LATE'),
(1012, 204, 1, 'BORROWING'),
(1014, 201, 1, 'BORROWING'),
(1014, 202, 1, 'BORROWING');
EOF

cat &gt; khoi-dau/de-bai.md &lt;&lt;'EOF'
# Lab chương 6 — Đề PE thu nhỏ: Báo cáo &amp; sửa lỗi truy vấn LabFlow

- **Thời lượng dự kiến:** 60–90 phút (tự bấm giờ 65 phút nếu muốn tập nhịp thi PE).
- **Môi trường:** Microsoft SQL Server 2019/2022 + SSMS (Windows) hoặc SQL Server trong Docker (macOS).
- **Cơ sở dữ liệu:** Tạo một database nháp mới (ví dụ &#96;LabFlow_Ch6&#96;) rồi chạy &#96;DBscript.sql&#96; trong thư mục &#96;khoi-dau/&#96; này.

## Luật nộp bài (giống đề PE DBI202)
1. Đặt các tệp &#96;Q1.sql&#96;, &#96;Q2.sql&#96;, &#96;Q3.sql&#96;, &#96;Q4.sql&#96;, &#96;Q5.sql&#96;, &#96;Q6.sql&#96;, &#96;Q7.sql&#96; cùng một thư mục (không có thư mục con).
2. **Không** chứa &#96;CREATE DATABASE&#96;, &#96;ALTER DATABASE&#96;, &#96;USE &lt;db&gt;&#96;, hay &#96;GO&#96; trong bất kỳ tệp &#96;Q*.sql&#96; nào.
3. Mỗi tệp &#96;Q*.sql&#96; chỉ chứa **đúng một câu lệnh SQL** trả lời câu hỏi đó (không để lại câu &#96;SELECT&#96; kiểm thử, &#96;BEGIN TRAN&#96;, hay &#96;ROLLBACK&#96; trong &#96;Q7.sql&#96;).
4. Kết quả truy vấn (Q1–Q6) phải khớp **đúng tên cột, đúng thứ tự cột, đúng số dòng và đúng thứ tự dòng** như bảng kết quả mong đợi.

## Lược đồ CSDL LabFlow (5 bảng)
- &#96;LabRoom(RoomId, RoomCode, RoomName, Building, Capacity, Category)&#96; — 6 phòng lab.
- &#96;Student(StudentId, StudentCode, FullName, Major, MentorId)&#96; — 8 sinh viên (&#96;MentorId&#96; tự tham chiếu &#96;Student(StudentId)&#96;, có giá trị &#96;NULL&#96;).
- &#96;Equipment(EquipId, EquipCode, EquipName, Category, DailyFee, RoomId, ConditionStatus)&#96; — 7 thiết bị.
- &#96;Booking(BookingId, StudentId, RoomId, BookingDate, DurationHours, Status)&#96; — 14 lượt đặt phòng (&#96;Status&#96; nhận 4 giá trị &#96;APPROVED&#96;, &#96;COMPLETED&#96;, &#96;CANCELLED&#96;, &#96;PENDING&#96;; dữ liệu mẫu hiện không có dòng nào &#96;PENDING&#96;).
- &#96;LoanItem(BookingId, EquipId, Quantity, ReturnStatus)&#96; — 18 dòng mượn thiết bị.

---

## Q1 (1.0 điểm) — Lọc khoảng ngày, nối 3 bảng và sắp xếp nhiều cột
Liệt kê các lượt đặt phòng trong **tháng 11/2026** có trạng thái &#96;'APPROVED'&#96; hoặc &#96;'COMPLETED'&#96;, tại tòa nhà &#96;'Alpha'&#96; hoặc &#96;'Beta'&#96;, với &#96;DurationHours &gt;= 2.0&#96;.
- **Cột kết quả:** &#96;BookingId&#96;, &#96;BookingDate&#96;, &#96;RoomCode&#96;, &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;DurationHours&#96;
- **Sắp xếp:** &#96;DurationHours DESC&#96;, &#96;BookingDate ASC&#96;, &#96;BookingId ASC&#96;

| BookingId | BookingDate | RoomCode | StudentCode | FullName | DurationHours |
|---|---|---|---|---|---|
| 1007 | 2026-11-05 | AL-302 | SE1803 | Lê Hoàng Nam | 3.5 |
| 1011 | 2026-11-04 | BE-201 | SE1806 | Đặng Gia Bảo | 3.0 |
| 1012 | 2026-11-14 | BE-201 | SE1805 | Võ Đức Huy | 2.5 |
| 1008 | 2026-11-20 | AL-302 | SE1804 | Phạm Quỳnh Như | 2.5 |
| 1013 | 2026-11-24 | BE-201 | SE1806 | Đặng Gia Bảo | 2.5 |
| 1003 | 2026-11-03 | AL-301 | SE1801 | Nguyễn Minh An | 2.0 |
| 1014 | 2026-11-18 | BE-202 | SE1802 | Trần Thảo Vy | 2.0 |

## Q2 (1.0 điểm) — Tự nối (SELF JOIN) giữ cả người không có mentor
Liệt kê **mọi** sinh viên kèm mã và tên mentor của họ. Nếu sinh viên không có mentor (&#96;MentorId IS NULL&#96;), hiển thị &#96;'(none)'&#96; ở cả hai cột &#96;MentorCode&#96; và &#96;MentorName&#96;.
- **Cột kết quả:** &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;Major&#96;, &#96;MentorCode&#96;, &#96;MentorName&#96;
- **Sắp xếp:** &#96;StudentCode ASC&#96;

| StudentCode | FullName | Major | MentorCode | MentorName |
|---|---|---|---|---|
| SE1801 | Nguyễn Minh An | SE | (none) | (none) |
| SE1802 | Trần Thảo Vy | SE | SE1801 | Nguyễn Minh An |
| SE1803 | Lê Hoàng Nam | AI | SE1801 | Nguyễn Minh An |
| SE1804 | Phạm Quỳnh Như | SE | SE1802 | Trần Thảo Vy |
| SE1805 | Võ Đức Huy | IA | (none) | (none) |
| SE1806 | Đặng Gia Bảo | IA | SE1805 | Võ Đức Huy |
| SE1807 | Bùi Thanh Trúc | AI | SE1805 | Võ Đức Huy |
| SE1808 | Hồ Quang Khải | SE | SE1805 | Võ Đức Huy |

## Q3 (1.5 điểm) — Bắt lỗi #1: Nối ngoài đếm cả số 0
Mở và chạy &#96;Q3_buggy.sql&#96;. Câu truy vấn này ẩn **hai lỗi nối tiếp nhau** (lỗi thứ hai chỉ lộ ra sau khi bạn sửa xong lỗi thứ nhất):
1. Chẩn đoán vì sao báo cáo làm mất 2 phòng (&#96;AL-305&#96;, &#96;DE-104&#96;), sửa lỗi đầu tiên và chạy lại — bạn sẽ thấy cả 6 phòng xuất hiện, nhưng &#96;AL-305&#96; và &#96;DE-104&#96; lại báo &#96;ValidBookings = 1&#96; dù &#96;TotalHours = 0.0&#96;.
2. Chẩn đoán lỗi thứ hai khiến phòng không có lượt hợp lệ vẫn đếm thành &#96;1&#96;, rồi sửa hoàn chỉnh vào &#96;Q3.sql&#96; sao cho hiển thị **đủ 6 phòng lab** cùng số lượt đặt hợp lệ (&#96;'APPROVED'&#96; hoặc &#96;'COMPLETED'&#96;) và tổng số giờ đặt (phòng chưa có lượt hợp lệ thì hiện &#96;0&#96; và &#96;0.0&#96;).
- **Cột kết quả:** &#96;RoomCode&#96;, &#96;RoomName&#96;, &#96;ValidBookings&#96;, &#96;TotalHours&#96;
- **Sắp xếp:** &#96;RoomCode ASC&#96;

| RoomCode | RoomName | ValidBookings | TotalHours |
|---|---|---|---|
| AL-301 | IoT Sensor Lab | 4 | 9.0 |
| AL-302 | Embedded Systems Lab | 3 | 8.0 |
| AL-305 | AI Compute Lab | 0 | 0.0 |
| BE-201 | Network Security Lab | 4 | 10.0 |
| BE-202 | Database Practice Lab | 1 | 2.0 |
| DE-104 | Robotics Arena | 0 | 0.0 |

## Q4 (1.5 điểm) — Bắt lỗi #2: Bẫy NOT IN gặp NULL
Mở và chạy &#96;Q4_buggy.sql&#96;. Chẩn đoán vì sao câu truy vấn trả về 0 dòng và sửa thành &#96;Q4.sql&#96; để tìm các sinh viên **đã từng đặt phòng lab** (bất kể trạng thái) nhưng **không làm mentor của bất kỳ ai**.
- **Cột kết quả:** &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;Major&#96;
- **Sắp xếp:** &#96;StudentCode ASC&#96;

| StudentCode | FullName | Major |
|---|---|---|
| SE1803 | Lê Hoàng Nam | AI |
| SE1804 | Phạm Quỳnh Như | SE |
| SE1806 | Đặng Gia Bảo | IA |
| SE1807 | Bùi Thanh Trúc | AI |

## Q5 (1.5 điểm) — GROUP BY, HAVING và TOP WITH TIES
Tìm **(các) phòng lab** có số lượt đặt hợp lệ (&#96;'APPROVED'&#96; hoặc &#96;'COMPLETED'&#96;) **nhiều nhất** trong nhóm các phòng có tổng số giờ đặt hợp lệ &#96;&gt;= 8.0&#96;. Giữ lại **tất cả** các phòng đồng hạng.
- **Cột kết quả:** &#96;RoomCode&#96;, &#96;RoomName&#96;, &#96;ValidBookings&#96;, &#96;TotalHours&#96;, &#96;AvgHours&#96; (2 chữ số thập phân)
- **Sắp xếp cuối cùng:** &#96;RoomCode ASC&#96;

| RoomCode | RoomName | ValidBookings | TotalHours | AvgHours |
|---|---|---|---|---|
| AL-301 | IoT Sensor Lab | 4 | 9.0 | 2.25 |
| BE-201 | Network Security Lab | 4 | 10.0 | 2.50 |

## Q6 (2.0 điểm) — Phép chia quan hệ ("tất cả thiết bị IoT") &amp; truy vấn con tương quan
Tìm tất cả sinh viên đã từng mượn **TẤT CẢ** các thiết bị có &#96;Category = 'IoT'&#96; (chỉ tính các phiếu &#96;Booking.Status IN ('APPROVED', 'COMPLETED')&#96;), kèm tổng số lượng thiết bị IoT mà sinh viên đó đã mượn trong các phiếu hợp lệ (&#96;TotalIoTUnits&#96;). Không viết cứng mã thiết bị.
- **Cột kết quả:** &#96;StudentCode&#96;, &#96;FullName&#96;, &#96;Major&#96;, &#96;TotalIoTUnits&#96;
- **Sắp xếp:** &#96;StudentCode ASC&#96;

| StudentCode | FullName | Major | TotalIoTUnits |
|---|---|---|---|
| SE1801 | Nguyễn Minh An | SE | 6 |
| SE1803 | Lê Hoàng Nam | AI | 3 |

## Q7 (1.5 điểm) — UPDATE theo phép nối kèm nghi thức an toàn
Cập nhật tất cả thiết bị thuộc phòng ở tòa &#96;'Alpha'&#96; mà đã có ít nhất một lần bị trả muộn (&#96;LoanItem.ReturnStatus = 'LATE'&#96;): đặt &#96;ConditionStatus = 'MAINTENANCE'&#96; và tăng &#96;DailyFee&#96; thêm &#96;5000&#96;.
- Trước khi chạy trên CSDL nháp, dùng cửa sổ riêng thực hiện nghi thức 4 bước (&#96;SELECT&#96; kiểm → phải trả đúng **3 dòng** &#96;EQ-02&#96;, &#96;EQ-03&#96;, &#96;EQ-05&#96; → &#96;BEGIN TRAN&#96; → chạy &#96;UPDATE&#96; và kiểm tab Messages hiện &#96;(3 rows affected)&#96; / &#96;@@ROWCOUNT = 3&#96; → kiểm lại → &#96;ROLLBACK&#96;/&#96;COMMIT&#96;).
- Tệp &#96;Q7.sql&#96; nộp chỉ chứa **đúng lệnh &#96;UPDATE&#96;**.
- Sau khi chạy &#96;Q7.sql&#96; trên dữ liệu gốc, đúng **3 thiết bị** thay đổi (&#96;(3 rows affected)&#96;: &#96;EQ-02&#96;: MAINTENANCE / 55000, &#96;EQ-03&#96;: MAINTENANCE / 20000, &#96;EQ-05&#96;: MAINTENANCE / 35000); 4 thiết bị còn lại (&#96;EQ-01&#96;, &#96;EQ-04&#96;, &#96;EQ-06&#96;, &#96;EQ-07&#96;) không đổi.
EOF

cat &gt; khoi-dau/Q1.sql &lt;&lt;'EOF'
-- TODO: Q1 — Liet ke cac luot dat phong thang 11/2026 hop le tai toa Alpha hoac Beta (&gt;= 2.0 gio).
-- Cot ket qua: BookingId, BookingDate, RoomCode, StudentCode, FullName, DurationHours
-- Sap xep: DurationHours DESC, BookingDate ASC, BookingId ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q2.sql &lt;&lt;'EOF'
-- TODO: Q2 — Tu noi bang Student: liet ke MOI sinh vien kem ma va ten mentor (khong co mentor thi hien '(none)').
-- Cot ket qua: StudentCode, FullName, Major, MentorCode, MentorName
-- Sap xep: StudentCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q3_buggy.sql &lt;&lt;'EOF'
-- BUGGY Q3: Truy van cua thanh vien trong nhom (chay khong bao loi nhung sai ket qua!)
-- Yeu cau: Voi MOI phong lab, dem so luot dat hop le (APPROVED/COMPLETED) va tong so gio, ke ca 0.
SELECT r.RoomCode,
       r.RoomName,
       COUNT(*) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b ON r.RoomId = b.RoomId
WHERE b.Status IN ('APPROVED', 'COMPLETED')
GROUP BY r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;
EOF

cat &gt; khoi-dau/Q3.sql &lt;&lt;'EOF'
-- TODO: Q3 — Sua truy van trong Q3_buggy.sql de hien DU 6 phong lab (ke ca phong 0 luot hop le).
-- Cot ket qua: RoomCode, RoomName, ValidBookings, TotalHours
-- Sap xep: RoomCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q4_buggy.sql &lt;&lt;'EOF'
-- BUGGY Q4: Truy van cua thanh vien trong nhom (tra ve 0 dong du du lieu co 4 sinh vien thoa!)
-- Yeu cau: Tim sinh vien da tung dat phong (bat ke trang thai) nhung KHONG la mentor cua ai.
SELECT s.StudentCode, s.FullName, s.Major
FROM Student s
WHERE s.StudentId IN (SELECT StudentId FROM Booking)
  AND s.StudentId NOT IN (SELECT MentorId FROM Student)
ORDER BY s.StudentCode ASC;
EOF

cat &gt; khoi-dau/Q4.sql &lt;&lt;'EOF'
-- TODO: Q4 — Sua truy van trong Q4_buggy.sql bang EXISTS / NOT EXISTS de khong dinh bay NULL.
-- Cot ket qua: StudentCode, FullName, Major
-- Sap xep: StudentCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q5.sql &lt;&lt;'EOF'
-- TODO: Q5 — Tim (cac) phong lab co so luot dat hop le (APPROVED/COMPLETED) NHIEU NHAT,
-- dong thoi co tong so gio &gt;= 8.0 (giu tat ca phong dong hang bang TOP (1) WITH TIES).
-- Cot ket qua: RoomCode, RoomName, ValidBookings, TotalHours, AvgHours (2 chu so thap phan)
-- Sap xep cuoi cung: RoomCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q6.sql &lt;&lt;'EOF'
-- TODO: Q6 — Tim sinh vien da muon TAT CA thiet bi loai 'IoT' (trong cac phieu APPROVED/COMPLETED),
-- kem tong so luong thiet bi IoT da muon (TotalIoTUnits).
-- Cot ket qua: StudentCode, FullName, Major, TotalIoTUnits
-- Sap xep: StudentCode ASC
-- Khong ghi USE, khong ghi GO.
EOF

cat &gt; khoi-dau/Q7.sql &lt;&lt;'EOF'
-- TODO: Q7 — Cap nhat tat ca thiet bi thuoc toa 'Alpha' co it nhat mot lan bi tra muon (ReturnStatus = 'LATE'):
-- dat ConditionStatus = 'MAINTENANCE' va tang DailyFee them 5000.
-- Luat nop PE: chi ghi DUNG lenh UPDATE (khong ghi BEGIN TRAN, SELECT, ROLLBACK, USE, GO).
EOF</code></pre>

<div class="callout warn"><p><strong>Lưu ý T-SQL ↔ PostgreSQL:</strong> Bạn gõ và nộp <strong>T-SQL</strong> trên SSMS. Mọi output mong đợi dưới đây được chạy thật trên bản song sinh PostgreSQL 18.4 (cùng lược đồ, cùng dữ liệu, cùng logic) trên máy soạn (macOS arm64). Mọi truy vấn đều sắp theo mã ASCII/số xác định và làm tròn tường minh nên trên SSMS bạn sẽ thấy cùng các dòng, cùng thứ tự (SSMS giữ nguyên chữ hoa/thường ở tiêu đề cột như <code>RoomCode</code>, còn <code>psql</code> in thường <code>roomcode</code>).</p></div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Nối ba bảng, lọc khoảng ngày và sắp xếp nhiều cột (<code>Q1.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Khởi động đúng nhịp câu Q2–Q3 của đề PE (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-3">6.A</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-select-join">6.1</a>). Viết khoảng ngày dạng <code>&gt;= '2026-11-01' AND &lt; '2026-12-01'</code> thay vì bọc cột trong hàm <code>MONTH()</code> giúp truy vấn tận dụng được chỉ mục (index) khi bạn học Chương 8.</p>
<p><strong>Việc phải làm:</strong> Liệt kê các lượt đặt phòng trong <strong>tháng 11/2026</strong> có <code>Status</code> là <code>'APPROVED'</code> hoặc <code>'COMPLETED'</code>, tại tòa nhà <code>'Alpha'</code> hoặc <code>'Beta'</code>, với <code>DurationHours &gt;= 2.0</code>. Hiển thị đúng 6 cột: <code>BookingId</code>, <code>BookingDate</code>, <code>RoomCode</code>, <code>StudentCode</code>, <code>FullName</code>, <code>DurationHours</code>. Sắp xếp theo <code>DurationHours DESC</code>, rồi <code>BookingDate ASC</code>, rồi <code>BookingId ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — tep khoi dau khoi-dau/Q1.sql
-- TODO: Noi Booking, LabRoom, Student; loc thang 11/2026, Status, Building va DurationHours.
-- Cot ket qua: BookingId, BookingDate, RoomCode, StudentCode, FullName, DurationHours
-- Sap xep: DurationHours DESC, BookingDate ASC, BookingId ASC</code></pre>
<p><em>Kết quả chạy thật (bản PostgreSQL 18 trên máy soạn) — trong SSMS bạn thấy cùng các dòng, cùng thứ tự, dạng lưới (tiêu đề cột giữ nguyên hoa thường như <code>BookingId</code>).</em></p>
<div class="out"> bookingid | bookingdate | roomcode | studentcode |    fullname    | durationhours 
-----------+-------------+----------+-------------+----------------+---------------
      1007 | 2026-11-05  | AL-302   | SE1803      | Lê Hoàng Nam   |           3.5
      1011 | 2026-11-04  | BE-201   | SE1806      | Đặng Gia Bảo   |           3.0
      1012 | 2026-11-14  | BE-201   | SE1805      | Võ Đức Huy     |           2.5
      1008 | 2026-11-20  | AL-302   | SE1804      | Phạm Quỳnh Như |           2.5
      1013 | 2026-11-24  | BE-201   | SE1806      | Đặng Gia Bảo   |           2.5
      1003 | 2026-11-03  | AL-301   | SE1801      | Nguyễn Minh An |           2.0
      1014 | 2026-11-18  | BE-202   | SE1802      | Trần Thảo Vy   |           2.0
(7 rows)</div>
<p><strong>Đạt khi:</strong> <code>Q1.sql</code> trả đúng 7 dòng; lượt <code>1004</code> (1.5 giờ) và hai lượt <code>1005</code>, <code>1009</code> (<code>CANCELLED</code>) bị loại; ba lượt cùng <code>2.5</code> giờ xếp đúng thứ tự ngày <code>1012 -&gt; 1008 -&gt; 1013</code>.</p>

<h4>Nhiệm vụ 2 — Tự nối (<code>SELF JOIN</code>) giữ cả sinh viên không có mentor (<code>Q2.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Quan hệ tự tham chiếu (nhân viên -&gt; giám sát, sinh viên -&gt; mentor) là dạng quen thuộc ở câu Q4 đề PE (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-join-day-du">6.2</a>). Bạn phải đặt hai bí danh (biến bộ — tuple variable) cho cùng bảng <code>Student</code> và dùng <code>LEFT JOIN</code> để không làm mất các trưởng nhóm.</p>
<p><strong>Việc phải làm:</strong> Liệt kê <strong>mọi</strong> sinh viên kèm mã và họ tên mentor của họ. Nếu sinh viên chưa có mentor (<code>MentorId IS NULL</code>), hiển thị <code>'(none)'</code> ở cả hai cột <code>MentorCode</code> và <code>MentorName</code>. Trả về <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, <code>MentorCode</code>, <code>MentorName</code>, sắp theo <code>StudentCode ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — tep khoi dau khoi-dau/Q2.sql
-- TODO: Tu noi Student (s) voi Student (m) bang LEFT JOIN va doi NULL thanh '(none)'.
-- Cot ket qua: StudentCode, FullName, Major, MentorCode, MentorName
-- Sap xep: StudentCode ASC</code></pre>
<p><em>Kết quả chạy thật (bản PostgreSQL 18 trên máy soạn) — trong SSMS bạn thấy cùng các dòng, cùng thứ tự, dạng lưới (tiêu đề cột giữ nguyên hoa thường như <code>MentorCode</code>).</em></p>
<div class="out"> studentcode |    fullname    | major | mentorcode |   mentorname   
-------------+----------------+-------+------------+----------------
 SE1801      | Nguyễn Minh An | SE    | (none)     | (none)
 SE1802      | Trần Thảo Vy   | SE    | SE1801     | Nguyễn Minh An
 SE1803      | Lê Hoàng Nam   | AI    | SE1801     | Nguyễn Minh An
 SE1804      | Phạm Quỳnh Như | SE    | SE1802     | Trần Thảo Vy
 SE1805      | Võ Đức Huy     | IA    | (none)     | (none)
 SE1806      | Đặng Gia Bảo   | IA    | SE1805     | Võ Đức Huy
 SE1807      | Bùi Thanh Trúc | AI    | SE1805     | Võ Đức Huy
 SE1808      | Hồ Quang Khải  | SE    | SE1805     | Võ Đức Huy
(8 rows)</div>
<p><strong>Đạt khi:</strong> <code>Q2.sql</code> trả đủ 8 sinh viên (không phải 6); <code>SE1801</code> và <code>SE1805</code> hiện <code>(none)</code> ở cả hai cột mentor; <code>SE1804</code> có mentor là <code>SE1802</code> (chứng tỏ không viết ngược chiều nối <code>s.MentorId = m.StudentId</code>).</p>

<h4>Nhiệm vụ 3 — Bắt lỗi #1: Phép nối ngoài làm mất phòng có 0 lượt đặt (<code>Q3_buggy.sql</code> -&gt; <code>Q3.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm lẫn khi thi PE, lỗi SQL nguy hiểm nhất là loại <em>không hề báo lỗi cú pháp</em> — nó vẫn trả về một bảng trông rất "hợp lý" nhưng sai số liệu (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-join-day-du">6.2</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-5">6.C</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-6">6.D</a>). Một bạn trong nhóm viết sẵn <code>khoi-dau/Q3_buggy.sql</code> để thống kê lượt đặt hợp lệ và tổng số giờ cho <strong>mọi</strong> phòng lab:</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — tep khoi dau khoi-dau/Q3_buggy.sql (DANG LOI!)
SELECT r.RoomCode,
       r.RoomName,
       COUNT(*) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b ON r.RoomId = b.RoomId
WHERE b.Status IN ('APPROVED', 'COMPLETED')
GROUP BY r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;</code></pre>
<p>Trước hết, hãy chạy nguyên văn <code>Q3_buggy.sql</code> để tận mắt thấy lỗi.</p>
<p><em>Kết quả chạy thật của câu đang lỗi (bản PostgreSQL 18 trên máy soạn) — trên SSMS cũng chỉ ra 4 dòng, mất trắng <code>AL-305</code> và <code>DE-104</code>.</em></p>
<div class="out"> roomcode |       roomname        | validbookings | totalhours 
----------+-----------------------+---------------+------------
 AL-301   | IoT Sensor Lab        |             4 |        9.0
 AL-302   | Embedded Systems Lab  |             3 |        8.0
 BE-201   | Network Security Lab  |             4 |       10.0
 BE-202   | Database Practice Lab |             1 |        2.0
(4 rows)</div>
<p><strong>Việc phải làm (bắt lỗi 2 bước):</strong> <code>Q3_buggy.sql</code> ẩn <strong>hai</strong> lỗi nối tiếp nhau — lỗi thứ hai chỉ lộ ra <em>sau khi</em> bạn sửa xong lỗi thứ nhất! Hãy làm theo đúng hai bước:</p>
<ol>
<li><strong>Bước 1 — Sửa lỗi mất phòng:</strong> Chẩn đoán vì sao <code>AL-305</code> và <code>DE-104</code> biến mất, sửa lỗi đầu tiên rồi <strong>chạy lại câu truy vấn</strong>. Lúc này đủ 6 phòng đã hiện ra, <em>nhưng</em> hãy quan sát: cả <code>AL-305</code> lẫn <code>DE-104</code> lại báo <code>ValidBookings = 1</code> dù <code>TotalHours = 0.0</code>!</li>
<li><strong>Bước 2 — Sửa lỗi đếm nhầm số 0 thành 1:</strong> Chẩn đoán vì sao phòng chưa có lượt hợp lệ vẫn đếm thành <code>1</code>, sửa lỗi thứ hai rồi lưu câu truy vấn hoàn chỉnh vào <code>Q3.sql</code> sao cho hiển thị đủ 6 phòng lab kèm số lượt đặt hợp lệ (<code>'APPROVED'</code> hoặc <code>'COMPLETED'</code>) và tổng số giờ (phòng chưa có lượt hợp lệ hiện <code>0</code> và <code>0.0</code>), sắp theo <code>RoomCode ASC</code>.</li>
</ol>
<p><em>Kết quả trung gian chạy thật sau khi mới sửa Lỗi #1 (bản PostgreSQL 18 trên máy soạn — sau khi chuyển điều kiện trạng thái lên <code>ON</code> nhưng vẫn giữ <code>COUNT(*)</code>) — để ý <code>AL-305</code> và <code>DE-104</code> đã quay lại, nhưng đều hiện sai <code>ValidBookings = 1</code>!</em></p>
<div class="out"> roomcode |       roomname        | validbookings | totalhours 
----------+-----------------------+---------------+------------
 AL-301   | IoT Sensor Lab        |             4 |        9.0
 AL-302   | Embedded Systems Lab  |             3 |        8.0
 AL-305   | AI Compute Lab        |             1 |        0.0
 BE-201   | Network Security Lab  |             4 |       10.0
 BE-202   | Database Practice Lab |             1 |        2.0
 DE-104   | Robotics Arena        |             1 |        0.0
(6 rows)</div>
<p><em>Kết quả mong đợi cuối cùng sau khi sửa đủ cả hai lỗi (bản PostgreSQL 18 trên máy soạn) — trong SSMS bạn thấy cùng 6 dòng, cùng thứ tự, dạng lưới.</em></p>
<div class="out"> roomcode |       roomname        | validbookings | totalhours 
----------+-----------------------+---------------+------------
 AL-301   | IoT Sensor Lab        |             4 |        9.0
 AL-302   | Embedded Systems Lab  |             3 |        8.0
 AL-305   | AI Compute Lab        |             0 |        0.0
 BE-201   | Network Security Lab  |             4 |       10.0
 BE-202   | Database Practice Lab |             1 |        2.0
 DE-104   | Robotics Arena        |             0 |        0.0
(6 rows)</div>
<p><strong>Đạt khi:</strong> <code>Q3.sql</code> trả đủ 6 phòng; cả <code>AL-305</code> (chỉ có 1 lượt <code>CANCELLED</code>) lẫn <code>DE-104</code> (chưa có lượt đặt nào) đều hiện <code>ValidBookings = 0</code> và <code>TotalHours = 0.0</code>.</p>

<h4>Nhiệm vụ 4 — Bắt lỗi #2: Vì sao <code>NOT IN</code> trả về 0 dòng (<code>Q4_buggy.sql</code> -&gt; <code>Q4.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Lô-gic ba giá trị với <code>NULL</code> là cái bẫy kinh điển trong cả đề PE lẫn phỏng vấn backend (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>). Bạn trong nhóm viết <code>khoi-dau/Q4_buggy.sql</code> để tìm các sinh viên đã từng đặt phòng lab (bất kể trạng thái) nhưng <em>không</em> phải mentor của bất kỳ ai:</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — tep khoi dau khoi-dau/Q4_buggy.sql (DANG LOI!)
SELECT s.StudentCode, s.FullName, s.Major
FROM Student s
WHERE s.StudentId IN (SELECT StudentId FROM Booking)
  AND s.StudentId NOT IN (SELECT MentorId FROM Student)
ORDER BY s.StudentCode ASC;</code></pre>
<p>Chạy <code>Q4_buggy.sql</code> trước để xem lỗi ngầm:</p>
<p><em>Kết quả chạy thật của câu đang lỗi (bản PostgreSQL 18 trên máy soạn) — trên SSMS cũng trả về 0 dòng.</em></p>
<div class="out"> studentcode | fullname | major 
-------------+----------+-------
(0 rows)</div>
<p><strong>Việc phải làm:</strong> Giải thích vì sao <code>Q4_buggy.sql</code> trả về 0 dòng dù rõ ràng có 4 sinh viên thỏa mãn, rồi viết câu sửa an toàn vào <code>Q4.sql</code> bằng <code>EXISTS</code> và <code>NOT EXISTS</code> (không dùng <code>NOT IN</code>). Trả về <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, sắp theo <code>StudentCode ASC</code>.</p>
<p><em>Kết quả mong đợi chạy thật (bản PostgreSQL 18 trên máy soạn) — trong SSMS bạn thấy cùng 4 dòng, cùng thứ tự, dạng lưới.</em></p>
<div class="out"> studentcode |    fullname    | major 
-------------+----------------+-------
 SE1803      | Lê Hoàng Nam   | AI
 SE1804      | Phạm Quỳnh Như | SE
 SE1806      | Đặng Gia Bảo   | IA
 SE1807      | Bùi Thanh Trúc | AI
(4 rows)</div>
<p><strong>Đạt khi:</strong> <code>Q4.sql</code> trả đúng 4 dòng (<code>SE1803</code>, <code>SE1804</code>, <code>SE1806</code>, <code>SE1807</code>); loại <code>SE1808</code> (chưa đặt phòng), loại các mentor <code>SE1801</code>/<code>SE1802</code>/<code>SE1805</code>, và không dùng <code>NOT IN</code>.</p>

<h4>Nhiệm vụ 5 — <code>GROUP BY</code>, <code>HAVING</code> và giữ đồng hạng với <code>TOP (1) WITH TIES</code> (<code>Q5.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đề PE rất hay hỏi "(các) phòng có nhiều lượt nhất" đúng lúc có hai phòng bằng điểm nhau (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-group-by-subquery">6.3</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-6">6.D</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-ch6">6.6</a>). Viết <code>TOP (1)</code> suông sẽ lặng lẽ làm rớt mất một phòng dẫn đầu.</p>
<p><strong>Việc phải làm:</strong> Trong các phòng lab có tổng số giờ đặt hợp lệ (<code>'APPROVED'</code> hoặc <code>'COMPLETED'</code>) đạt từ <code>8.0</code> giờ trở lên, tìm <strong>(các) phòng có số lượt đặt hợp lệ nhiều nhất</strong>, giữ lại <strong>tất cả</strong> phòng đồng hạng. Hiển thị <code>RoomCode</code>, <code>RoomName</code>, <code>ValidBookings</code>, <code>TotalHours</code> và <code>AvgHours</code> (làm tròn 2 chữ số thập phân). Sắp xếp kết quả cuối theo <code>RoomCode ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — tep khoi dau khoi-dau/Q5.sql
-- TODO: Gom nhom luot dat hop le theo phong, loc HAVING SUM(DurationHours) &gt;= 8.0,
-- giu dong hang bang TOP (1) WITH TIES trong bang dan xuat, roi ORDER BY RoomCode ASC o ngoai.</code></pre>
<p><em>Kết quả chạy thật (bản PostgreSQL 18 trên máy soạn) — trong SSMS bạn thấy cùng 2 dòng, cùng thứ tự, dạng lưới.</em></p>
<div class="out"> roomcode |       roomname       | validbookings | totalhours | avghours 
----------+----------------------+---------------+------------+----------
 AL-301   | IoT Sensor Lab       |             4 |        9.0 |     2.25
 BE-201   | Network Security Lab |             4 |       10.0 |     2.50
(2 rows)</div>
<p><strong>Đạt khi:</strong> <code>Q5.sql</code> trả đủ cả hai phòng đồng hạng (<code>AL-301</code> trước, <code>BE-201</code> sau), với <code>ValidBookings = 4</code> và <code>AvgHours</code> lần lượt là <code>2.25</code> và <code>2.50</code>.</p>

<h4>Nhiệm vụ 6 — Phép chia quan hệ ("đã mượn TẤT CẢ thiết bị IoT") + truy vấn con tương quan (<code>Q6.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Dạng "tìm X liên quan tới TẤT CẢ Y" là câu phân loại điểm cao trong đề PE (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-5">6.C</a>). SQL không có từ khoá <code>FOR ALL</code>, nên ta diễn đạt bằng phủ định kép ("không tồn tại thiết bị IoT nào mà sinh viên này chưa từng mượn") hoặc đếm phân biệt. Hãy chú ý hai cái bẫy được gài sẵn trong LabFlow: <code>SE1802</code> có tới 3 dòng mượn đồ IoT (mượn <code>EQ-01</code> hai lần, <code>EQ-02</code> một lần — vẫn thiếu <code>EQ-03</code>), còn với <code>SE1804</code> thì chỉ <code>EQ-01</code>/<code>EQ-02</code> nằm trong phiếu <code>1005</code> đã bị <code>CANCELLED</code> nên không tính, phiếu hợp lệ <code>1008</code> (<code>COMPLETED</code>) chỉ có <code>EQ-03</code> — nếu quên lọc <code>Status</code>, <code>SE1804</code> sẽ bị kéo nhầm vào đáp án!</p>
<p><strong>Việc phải làm:</strong> Tìm mọi sinh viên đã mượn <strong>TẤT CẢ</strong> các thiết bị có <code>Category = 'IoT'</code> trong các phiếu đặt hợp lệ (<code>Status IN ('APPROVED', 'COMPLETED')</code>), kèm cột <code>TotalIoTUnits</code> là tổng <code>LoanItem.Quantity</code> các món IoT mà sinh viên đó mượn trong các phiếu hợp lệ. <em>Không</em> viết cứng mã thiết bị hay số lượng <code>3</code>. Trả về <code>StudentCode</code>, <code>FullName</code>, <code>Major</code>, <code>TotalIoTUnits</code>, sắp theo <code>StudentCode ASC</code>.</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — tep khoi dau khoi-dau/Q6.sql
-- TODO: NOT EXISTS hai tang (hoac COUNT(DISTINCT)) cho tat ca thiet bi Category = 'IoT'
-- trong cac phieu APPROVED/COMPLETED, kem tong so luong TotalIoTUnits.</code></pre>
<p><em>Kết quả chạy thật (bản PostgreSQL 18 trên máy soạn) — trong SSMS bạn thấy cùng 2 dòng, cùng thứ tự, dạng lưới.</em></p>
<div class="out"> studentcode |    fullname    | major | totaliotunits 
-------------+----------------+-------+---------------
 SE1801      | Nguyễn Minh An | SE    |             6
 SE1803      | Lê Hoàng Nam   | AI    |             3
(2 rows)</div>
<p><strong>Đạt khi:</strong> <code>Q6.sql</code> chỉ trả về <code>SE1801</code> (6 đơn vị) và <code>SE1803</code> (3 đơn vị); <code>SE1802</code> và <code>SE1804</code> bị loại; nếu sau này thêm thiết bị IoT thứ 4 thì câu truy vấn tự động cập nhật kết quả mà không cần sửa mã.</p>

<h4>Nhiệm vụ 7 — <code>UPDATE</code> theo phép nối kèm nghi thức an toàn 4 bước (<code>Q7.sql</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Câu Q10 của đề PE thường yêu cầu <code>UPDATE</code> hoặc <code>DELETE</code> dựa trên điều kiện từ bảng khác (<a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-cap-nhat-du-lieu">6.5</a>, <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-pe">9.1</a>). Ngoài đời, chỉ một lần quên <code>WHERE</code> hay nối sai là đủ làm hỏng cả bảng dữ liệu thật chỉ trong tích tắc.</p>
<div class="note-ct"><strong>Bài học từ sự cố thật (cuongthai.com, 10/10/2026):</strong> Một lần chạy script test/dev nhầm với khoá môi trường thật đã để lại 98 tệp rác trên bucket production và gửi hàng chục email báo cáo thật tới địa chỉ giả. Ở tầng CSDL, tương đương với việc bấm chạy <code>UPDATE</code>/<code>DELETE</code> mà không xem trước các dòng sẽ bị sửa bằng <code>SELECT</code> và không bọc trong giao dịch (bạn sẽ học sâu về giao dịch ACID ở <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-transaction-acid">Bài 8.3</a>).</div>
<p><strong>Việc phải làm:</strong> Cập nhật mọi thiết bị đang đặt ở tòa nhà <code>'Alpha'</code> mà đã có ít nhất một lần bị trả muộn (<code>LoanItem.ReturnStatus = 'LATE'</code>): đổi <code>ConditionStatus = 'MAINTENANCE'</code> và tăng <code>DailyFee</code> thêm <code>5000</code>.</p>
<p><strong>Bước bắt buộc trước khi ghi vào <code>Q7.sql</code> — thực hành nghi thức 4 bước ở một tab SSMS nháp</strong> (<em>không</em> chép phần bọc này vào tệp nộp <code>Q7.sql</code>):</p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — chay o tab NHAP truoc (KHONG de trong Q7.sql!)
-- Buoc 1 &amp; 2: Xem truoc va dem cac dong muc tieu bang SELECT
SELECT e.EquipCode, r.Building, e.ConditionStatus, e.DailyFee
FROM Equipment e
JOIN LabRoom r ON e.RoomId = r.RoomId
WHERE r.Building = 'Alpha'
  AND EXISTS (
      SELECT 1 FROM LoanItem li
      WHERE li.EquipId = e.EquipId AND li.ReturnStatus = 'LATE'
  )
ORDER BY e.EquipCode ASC;

-- Buoc 3 &amp; 4: Boc UPDATE trong BEGIN TRAN ... ROLLBACK de kiem @@ROWCOUNT va truoc/sau an toan
BEGIN TRAN;
-- (dan lenh UPDATE cua ban vao day — tab Messages cua SSMS phai bao "(3 rows affected)")
SELECT @@ROWCOUNT AS AffectedRows; -- Mong doi: 3
-- (chay SELECT tren bang Equipment de doi chieu, roi ROLLBACK khi thu)
ROLLBACK;</code></pre>
<p><em>Kết quả chạy thật của bước <code>SELECT</code> xem trước (bản PostgreSQL 18 trên máy soạn) — trên SSMS trả đúng 3 dòng mục tiêu (<code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code>) trước khi bạn sửa bất kỳ dòng nào.</em></p>
<div class="out"> equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-02     | Alpha    | GOOD            |    50000
 EQ-03     | Alpha    | WORN            |    15000
 EQ-05     | Alpha    | GOOD            |    30000
(3 rows)</div>
<p><strong>Luật nộp bài:</strong> Tệp <code>Q7.sql</code> chỉ chứa <em>duy nhất</em> lệnh <code>UPDATE</code> (không <code>BEGIN TRAN</code>, không <code>SELECT</code>, không <code>ROLLBACK</code>, không <code>GO</code>).</p>
<p><em>Kết quả kiểm chứng trước và sau khi chạy thật (bản PostgreSQL 18 trên máy soạn) — bảng đầu là trước khi chạy <code>Q7.sql</code>, dòng <code>UPDATE 3</code> xác nhận 3 dòng bị cập nhật trên PostgreSQL (trên tab Messages của SSMS bạn sẽ thấy <code>(3 rows affected)</code> và <code>@@ROWCOUNT = 3</code>), bảng sau là sau khi chạy <code>Q7.sql</code>; giá trị từng dòng trên SSMS hoàn toàn giống nhau.</em></p>
<div class="out"> equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-01     | Alpha    | GOOD            |    20000
 EQ-02     | Alpha    | GOOD            |    50000
 EQ-03     | Alpha    | WORN            |    15000
 EQ-04     | Beta     | GOOD            |    40000
 EQ-05     | Alpha    | GOOD            |    30000
 EQ-06     | Alpha    | GOOD            |    60000
 EQ-07     | Beta     | GOOD            |    35000
(7 rows)

UPDATE 3
 equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-01     | Alpha    | GOOD            |    20000
 EQ-02     | Alpha    | MAINTENANCE     |    55000
 EQ-03     | Alpha    | MAINTENANCE     |    20000
 EQ-04     | Beta     | GOOD            |    40000
 EQ-05     | Alpha    | MAINTENANCE     |    35000
 EQ-06     | Alpha    | GOOD            |    60000
 EQ-07     | Beta     | GOOD            |    35000
(7 rows)</div>
<p><strong>Đạt khi:</strong> Bước <code>SELECT</code> xem trước trả đúng 3 dòng (<code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code>); chạy <code>Q7.sql</code> trên dữ liệu gốc báo <code>(3 rows affected)</code> (<code>@@ROWCOUNT = 3</code>) và chỉ đổi đúng 3 dòng đó (<code>EQ-02</code> -&gt; <code>MAINTENANCE / 55000</code>, <code>EQ-03</code> -&gt; <code>MAINTENANCE / 20000</code>, <code>EQ-05</code> -&gt; <code>MAINTENANCE / 35000</code>); thiết bị <code>EQ-04</code> (tòa Beta dù có <code>LATE</code>) và <code>EQ-01</code>/<code>EQ-06</code>/<code>EQ-07</code> giữ nguyên.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall"><p><strong>Bẫy — Cho thêm cột phụ vào <code>ORDER BY</code> của <code>TOP (1) WITH TIES</code> sẽ phá vỡ đồng hạng!</strong> Nếu bạn viết <code>SELECT TOP (1) WITH TIES ... ORDER BY COUNT(b.BookingId) DESC, r.RoomCode ASC</code>, SQL Server so sánh cả <em>cặp</em> <code>(ValidBookings, RoomCode)</code>: <code>(4, 'AL-301')</code> nhỏ hơn hẳn <code>(4, 'BE-201')</code> nên không còn bằng nhau nữa, khiến <code>BE-201</code> âm thầm biến mất! Hãy chỉ đặt đúng tiêu chí xếp hạng ở <code>ORDER BY</code> bên trong cùng <code>TOP (1) WITH TIES</code>, rồi mới <code>ORDER BY RoomCode ASC</code> ở lớp ngoài.</p></div>
<div class="pitfall"><p><strong>Bẫy — Nối cùng lúc hai bảng con (fan-out / nhân bản dòng) làm phồng <code>SUM</code> và <code>COUNT</code>.</strong> Nếu bạn nối phẳng <code>LabRoom -&gt; Booking -&gt; LoanItem</code> rồi tính <code>SUM(b.DurationHours)</code>, lượt đặt <code>1001</code> (2.5 giờ) có 2 dòng mượn thiết bị nên số giờ bị cộng đúp thành 5.0 thay vì 2.5! Luôn gom nhóm riêng từng cấp, dùng truy vấn con tương quan, hoặc dùng <code>COUNT(DISTINCT ...)</code> khi cần đếm phân biệt.</p></div>
<ul>
<li><strong>Triệu chứng:</strong> Sau khi chuyển điều kiện từ <code>WHERE</code> lên <code>ON</code> ở Q3, phòng <code>DE-104</code> lại hiện <code>ValidBookings = 1</code> thay vì <code>0</code>.<br><strong>Nguyên nhân:</strong> <code>COUNT(*)</code> đếm luôn dòng bị đệm <code>NULL</code> do <code>LEFT JOIN</code> sinh ra.<br><strong>Cách sửa:</strong> Đếm một cột khoá không NULL của bảng bên phải: <code>COUNT(b.BookingId)</code>.</li>
<li><strong>Triệu chứng:</strong> <code>Q6.sql</code> kéo nhầm cả <code>SE1802</code> vào kết quả (dù bạn này mới mượn 2 loại thiết bị IoT khác nhau qua 3 dòng).<br><strong>Nguyên nhân:</strong> Viết <code>HAVING COUNT(*) = (SELECT COUNT(*) ...)</code> đã đếm trùng 2 lần mượn <code>EQ-01</code>.<br><strong>Cách sửa:</strong> Dùng <code>NOT EXISTS</code> hai tầng hoặc <code>HAVING COUNT(DISTINCT e.EquipId) = ...</code>.</li>
<li><strong>Triệu chứng:</strong> Truy vấn chạy đúng trên SSMS nhưng máy chấm PE cho 0 điểm.<br><strong>Nguyên nhân:</strong> Quên xoá <code>USE LabFlow_Ch6;</code>, <code>GO</code>, câu <code>SELECT</code> chạy thử trong <code>Q*.sql</code>; gõ nhầm <code>LIMIT 1</code> (cú pháp PostgreSQL/MySQL, lỗi ngay trên SQL Server); hoặc nhầm <code>DELETE</code> (xoá từng dòng, có <code>WHERE</code>, kích hoạt trigger) với <code>TRUNCATE</code> (xoá sạch bảng, bị khoá ngoại chặn) và <code>DROP</code> (xoá luôn bảng).<br><strong>Cách sửa:</strong> Mở soát từng tệp <code>Q*.sql</code> trước khi nộp: đúng 1 câu SQL, không <code>USE</code>/<code>GO</code>, đúng tên cột.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Kẹt ở đâu mới mở Gợi ý 1, rồi 2, rồi 3.</p>
<details><summary>Gợi ý 1 — Câu hỏi dẫn dắt cho từng câu</summary>
<ul>
<li><strong>Q1:</strong> Bảng nào giữ cả hai khoá ngoại để bạn nối ra <code>LabRoom</code> và <code>Student</code> chỉ trong hai phép nối? Làm sao viết khoảng tháng 11/2026 dạng nửa khoảng (<code>&gt;=</code> và <code>&lt;</code>) mà không bọc cột ngày trong hàm?</li>
<li><strong>Q2:</strong> Khi đặt hai bí danh cho cùng bảng <code>Student</code> (sinh viên <code>s</code> và mentor <code>m</code>), bảng phía nào phải được giữ lại để người có <code>MentorId IS NULL</code> không bị rớt, và hàm nào đổi <code>NULL</code> thành <code>'(none)'</code>?</li>
<li><strong>Q3:</strong> Hãy nhìn hai phòng vừa biến mất (<code>AL-305</code>, <code>DE-104</code>): bước nào trong thứ tự thực thi (<code>FROM -&gt; WHERE -&gt; GROUP BY</code>) đã loại các dòng bị đệm <code>NULL</code> của chúng? Sau khi kéo được hai phòng đó quay lại và chạy thử, vì sao hàm đếm lại trả về <code>1</code> thay vì <code>0</code> trên dòng mà mọi cột của <code>Booking</code> đều là <code>NULL</code>?</li>
<li><strong>Q4:</strong> Hãy chạy <code>SELECT DISTINCT MentorId FROM Student</code> và nhìn kỹ mọi giá trị trả về — giá trị đặc biệt nào đang ẩn trong danh sách đó, và lô-gic ba giá trị đánh giá <code>x &lt;&gt; NULL</code> thành gì? Phép kiểm nào chỉ hỏi "có tồn tại dòng khớp hay không" thay vì so sánh giá trị với từng phần tử?</li>
<li><strong>Q5:</strong> Điều kiện nào lọc từng dòng đặt phòng (<code>WHERE</code>), điều kiện nào lọc cả nhóm phòng (<code>HAVING</code>)? Và vì sao đặt <code>RoomCode ASC</code> vào chung <code>ORDER BY</code> với <code>TOP (1) WITH TIES</code> lại làm vỡ đồng hạng?</li>
<li><strong>Q6:</strong> Hãy diễn đạt lại câu "đã mượn TẤT CẢ thiết bị IoT" bằng phủ định kép: điều gì <em>không</em> được phép tồn tại với một sinh viên đạt yêu cầu? Đừng quên kiểm tra loại phiếu nào phải bị bỏ qua ở cả phần xét đủ món lẫn phần tính <code>TotalIoTUnits</code>.</li>
<li><strong>Q7:</strong> Cần kiểm tra hai bảng nào để biết thiết bị thuộc tòa <code>'Alpha'</code> và từng có lượt trả <code>'LATE'</code>? Nếu một thiết bị có nhiều dòng <code>'LATE'</code> trong <code>LoanItem</code>, làm sao chỉ kiểm sự tồn tại để tránh nhân dòng bảng đích khi chạy <code>UPDATE</code>?</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Khung mã gần lời giải cho Q3, Q4, Q5, Q6 và Q7</summary>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khung ma dien them
-- Khung Q3 (dua loc trang thai vao ON, dem cot khoa bang phai thay vi COUNT(*)):
SELECT r.RoomCode, r.RoomName, COUNT(b.BookingId) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b ON /* khoa noi AND dieu kien trang thai dat o day */
GROUP BY r.RoomId, r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;

-- Khung Q4 (thay NOT IN bang EXISTS + NOT EXISTS):
SELECT s.StudentCode, s.FullName, s.Major
FROM Student s
WHERE EXISTS (SELECT 1 FROM Booking b WHERE /* noi b voi s */)
  AND NOT EXISTS (SELECT 1 FROM Student m WHERE /* noi m.MentorId voi s */)
ORDER BY s.StudentCode ASC;

-- Khung Q5:
SELECT RoomCode, RoomName, ValidBookings, TotalHours, AvgHours
FROM (
    SELECT TOP (1) WITH TIES r.RoomCode, r.RoomName,
           COUNT(b.BookingId) AS ValidBookings,
           SUM(b.DurationHours) AS TotalHours,
           CAST(AVG(b.DurationHours) AS DECIMAL(5,2)) AS AvgHours
    FROM LabRoom r JOIN Booking b ON ...
    WHERE ...
    GROUP BY ...
    HAVING ...
    ORDER BY COUNT(b.BookingId) DESC
) AS TopRooms
ORDER BY RoomCode ASC;

-- Khung Q6:
SELECT s.StudentCode, s.FullName, s.Major,
       (SELECT SUM(li.Quantity) FROM ... WHERE ...) AS TotalIoTUnits
FROM Student s
WHERE NOT EXISTS (
    SELECT 1 FROM Equipment e WHERE e.Category = 'IoT'
      AND NOT EXISTS (SELECT 1 FROM Booking b JOIN LoanItem li ON ... WHERE ...)
)
ORDER BY s.StudentCode ASC;

-- Khung Q7 (T-SQL UPDATE ... FROM ... JOIN + EXISTS):
UPDATE e
SET e.ConditionStatus = 'MAINTENANCE',
    e.DailyFee = e.DailyFee + 5000
FROM Equipment e
JOIN LabRoom r ON /* khoa noi */
WHERE r.Building = 'Alpha'
  AND EXISTS (SELECT 1 FROM LoanItem li WHERE /* khop thiet bi AND ReturnStatus = 'LATE' */);</code></pre>
</details>
<details><summary>Gợi ý 3 — Kiểm tra các góc khuất trước khi mở lời giải</summary>
<ul>
<li>Ở <strong>Q5</strong>, trên SQL Server hàm <code>AVG()</code> trên cột <code>DECIMAL(p, s)</code> trả về <code>DECIMAL(38, max(s, 6))</code> — nên với <code>DurationHours DECIMAL(4,1)</code> nó trả <code>DECIMAL(38,6)</code> (<code>2.250000</code> và <code>2.500000</code>), rồi <code>CAST(AVG(b.DurationHours) AS DECIMAL(5,2))</code> ra đúng <code>2.25</code> và <code>2.50</code>. (Phân biệt: <code>SUM()</code> giữ nguyên scale <code>s</code> của cột, còn <code>AVG()</code> trên cột <code>INT</code> trả về <code>INT</code> và cắt cụt phần lẻ — nên với cột <code>INT</code> phải ép sang <code>DECIMAL</code> <em>trước</em> khi gọi <code>AVG</code>!)</li>
<li>Ở <strong>Q6</strong>, điều kiện <code>b.Status IN ('APPROVED', 'COMPLETED')</code> phải có mặt ở <em>cả hai chỗ</em>: bên trong <code>NOT EXISTS</code> (để bỏ qua <code>EQ-01</code>/<code>EQ-02</code> ở phiếu <code>1005</code> bị <code>CANCELLED</code> của <code>SE1804</code>, chỉ còn <code>EQ-03</code> hợp lệ ở phiếu <code>1008</code>) VÀ bên trong truy vấn con tính <code>TotalIoTUnits</code>.</li>
<li>Ở <strong>Q7</strong>, dùng <code>EXISTS (SELECT 1 FROM LoanItem li WHERE li.EquipId = e.EquipId AND li.ReturnStatus = 'LATE')</code> thay vì <code>JOIN</code> trực tiếp vào <code>LoanItem</code> để tránh nhân dòng trên bảng đích cần sửa.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p><strong>Luật liệt kiểu PE:</strong> Bất kỳ tệp nào còn sót <code>USE</code>, <code>GO</code>, <code>CREATE/ALTER DATABASE</code> hoặc câu lệnh chạy thử thừa đều bị <code>0</code> điểm câu đó, dù logic SQL đúng.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Q1 — Nối 3 bảng &amp; khoảng ngày</td><td>1</td><td>Đúng 6 cột, 7 dòng, xếp đúng ngày cho các dòng cùng <code>2.5</code> và <code>2.0</code> giờ; lọc ngày bằng <code>&gt;=</code> và <code>&lt;</code>.</td></tr>
<tr><td>Q2 — Tự nối giữ mentor NULL</td><td>1</td><td>Đủ 8 sinh viên; <code>SE1801</code> và <code>SE1805</code> hiện <code>(none)</code>; không nối ngược chiều mentor.</td></tr>
<tr><td>Q3 — Sửa lỗi nối ngoài đếm cả số 0</td><td>1.5</td><td>Đủ 6 phòng; <code>AL-305</code> và <code>DE-104</code> hiện <code>0</code> và <code>0.0</code>; điều kiện đặt ở <code>ON</code> và dùng <code>COUNT(b.BookingId)</code>.</td></tr>
<tr><td>Q4 — Sửa bẫy NULL bằng EXISTS/NOT EXISTS</td><td>1.5</td><td>Đúng 4 dòng (<code>SE1803</code>, <code>SE1804</code>, <code>SE1806</code>, <code>SE1807</code>); không dùng <code>NOT IN</code> trên cột có NULL.</td></tr>
<tr><td>Q5 — GROUP BY, HAVING &amp; TOP WITH TIES</td><td>1.5</td><td>Giữ đủ 2 phòng đồng hạng (<code>AL-301</code>, <code>BE-201</code>); <code>AvgHours</code> đúng <code>2.25</code> và <code>2.50</code>; lớp ngoài sắp <code>RoomCode ASC</code>.</td></tr>
<tr><td>Q6 — Phép chia &amp; truy vấn con vô hướng</td><td>2</td><td>Chỉ trả <code>SE1801</code> (6) và <code>SE1803</code> (3); không viết cứng mã/số đếm; loại được <code>SE1802</code> và <code>SE1804</code>.</td></tr>
<tr><td>Q7 — UPDATE theo phép nối an toàn</td><td>1.5</td><td>Đúng 3 món <code>EQ-02</code>, <code>EQ-03</code>, <code>EQ-05</code> đổi (+5000, <code>MAINTENANCE</code>); <code>EQ-04</code> (Beta) nguyên vẹn; tệp chỉ có lệnh <code>UPDATE</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Cả 7 tệp chạy sạch trên CSDL dựng mới từ <code>DBscript.sql</code> và tuân thủ luật nộp PE.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là toàn bộ lời giải T-SQL hoàn chỉnh cho <code>khoi-dau/Q1.sql</code>–<code>khoi-dau/Q7.sql</code> (sẵn sàng chép và chạy đối chiếu trên CSDL vừa dựng mới từ <code>khoi-dau/DBscript.sql</code>), kèm cú pháp tương đương trên PostgreSQL 18 ở các câu có khác biệt phương ngữ.</p>

<p><strong>Q1.sql — Nối ba bảng, lọc khoảng ngày và sắp xếp:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q1.sql
SELECT b.BookingId,
       b.BookingDate,
       r.RoomCode,
       s.StudentCode,
       s.FullName,
       b.DurationHours
FROM Booking b
JOIN LabRoom r ON b.RoomId = r.RoomId
JOIN Student s ON b.StudentId = s.StudentId
WHERE b.BookingDate &gt;= '2026-11-01'
  AND b.BookingDate &lt; '2026-12-01'
  AND b.Status IN ('APPROVED', 'COMPLETED')
  AND r.Building IN ('Alpha', 'Beta')
  AND b.DurationHours &gt;= 2.0
ORDER BY b.DurationHours DESC, b.BookingDate ASC, b.BookingId ASC;</code></pre>
<p><em>Vì sao:</em> Bắt đầu từ <code>Booking</code> đi thẳng theo khoá ngoại ra <code>LabRoom</code> và <code>Student</code> (3 bảng, 2 điều kiện nối). Nửa khoảng <code>&gt;= '2026-11-01' AND &lt; '2026-12-01'</code> không bọc <code>BookingDate</code> trong hàm <code>YEAR()</code>/<code>MONTH()</code> nên vẫn tận dụng được chỉ mục và đúng cả khi cột ngày sau này đổi thành <code>DATETIME2</code>.</p>

<p><strong>Q2.sql — Tự nối bằng <code>LEFT JOIN</code>:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q2.sql
SELECT s.StudentCode,
       s.FullName,
       s.Major,
       COALESCE(m.StudentCode, '(none)') AS MentorCode,
       COALESCE(m.FullName, N'(none)')   AS MentorName
FROM Student s
LEFT JOIN Student m ON s.MentorId = m.StudentId
ORDER BY s.StudentCode ASC;</code></pre>
<p><em>Vì sao:</em> <code>s</code> là sinh viên còn <code>m</code> là mentor của họ. <code>LEFT JOIN</code> giữ lại <code>SE1801</code> và <code>SE1805</code> (vốn có <code>MentorId</code> là <code>NULL</code>), còn <code>COALESCE</code> là hàm chuẩn SQL chạy được ở cả SQL Server lẫn PostgreSQL (T-SQL cũng có <code>ISNULL(x, y)</code>).</p>

<p><strong>Q3.sql — Sửa lỗi nối ngoài để đếm đủ cả số 0:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q3.sql
SELECT r.RoomCode,
       r.RoomName,
       COUNT(b.BookingId) AS ValidBookings,
       COALESCE(SUM(b.DurationHours), 0.0) AS TotalHours
FROM LabRoom r
LEFT JOIN Booking b
       ON r.RoomId = b.RoomId
      AND b.Status IN ('APPROVED', 'COMPLETED')
GROUP BY r.RoomId, r.RoomCode, r.RoomName
ORDER BY r.RoomCode ASC;</code></pre>
<p><em>Vì sao:</em> Đưa <code>b.Status IN ('APPROVED', 'COMPLETED')</code> lên <code>ON</code> giúp lọc bảng phải <em>ngay trong lúc nối</em>, nhờ đó <code>AL-305</code> và <code>DE-104</code> vẫn sống sót với phần đệm <code>NULL</code>. Khi gộp, <code>COUNT(b.BookingId)</code> bỏ qua <code>NULL</code> để ra đúng <code>0</code>, còn <code>COALESCE(SUM(...), 0.0)</code> đổi kết quả <code>NULL</code> của nhóm rỗng thành <code>0.0</code>.</p>

<p><strong>Q4.sql — Sửa bẫy <code>NOT IN</code> gặp <code>NULL</code> bằng <code>EXISTS</code> / <code>NOT EXISTS</code>:</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q4.sql
SELECT s.StudentCode,
       s.FullName,
       s.Major
FROM Student s
WHERE EXISTS (
    SELECT 1
    FROM Booking b
    WHERE b.StudentId = s.StudentId
)
  AND NOT EXISTS (
    SELECT 1
    FROM Student m
    WHERE m.MentorId = s.StudentId
)
ORDER BY s.StudentCode ASC;</code></pre>
<p><em>Vì sao:</em> <code>NOT EXISTS</code> chỉ kiểm sự tồn tại của dòng khớp chứ không so sánh bằng/khác với giá trị <code>NULL</code>, nên không bao giờ bị bẫy ba giá trị. (Cách khác dùng phép tập hợp ở <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-dbi7-4">6.B</a>: lấy tập mã sinh viên bằng <code>SELECT StudentId FROM Booking EXCEPT SELECT MentorId FROM Student WHERE MentorId IS NOT NULL</code> rồi nối lại vào <code>Student</code>.)</p>

<p><strong>Q5.sql — <code>GROUP BY</code>, <code>HAVING</code> và <code>TOP (1) WITH TIES</code> (T-SQL và bản song sinh PostgreSQL):</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q5.sql
SELECT RoomCode,
       RoomName,
       ValidBookings,
       TotalHours,
       AvgHours
FROM (
    SELECT TOP (1) WITH TIES
           r.RoomCode,
           r.RoomName,
           COUNT(b.BookingId) AS ValidBookings,
           SUM(b.DurationHours) AS TotalHours,
           CAST(AVG(b.DurationHours) AS DECIMAL(5,2)) AS AvgHours
    FROM LabRoom r
    JOIN Booking b ON r.RoomId = b.RoomId
    WHERE b.Status IN ('APPROVED', 'COMPLETED')
    GROUP BY r.RoomId, r.RoomCode, r.RoomName
    HAVING SUM(b.DurationHours) &gt;= 8.0
    ORDER BY COUNT(b.BookingId) DESC
) AS TopRooms
ORDER BY RoomCode ASC;

-- Cu phap tuong duong tren PostgreSQL 18 doi TOP (1) WITH TIES thanh:
--   ORDER BY COUNT(b.BookingId) DESC FETCH FIRST 1 ROWS WITH TIES
-- va doi CAST(AVG(b.DurationHours) AS DECIMAL(5,2)) thanh ROUND(AVG(b.DurationHours), 2).</code></pre>
<p><em>Vì sao:</em> Lớp trong gom các lượt đặt hợp lệ, giữ phòng đạt <code>SUM(b.DurationHours) &gt;= 8.0</code>, và kéo ra mọi phòng đồng hạng số lượt cao nhất (<code>AL-301</code> và <code>BE-201</code>, đều là 4). Bọc trong bảng dẫn xuất giúp lớp ngoài sắp theo <code>RoomCode ASC</code> mà không làm hỏng <code>WITH TIES</code>. (Bạn cũng có thể viết bằng <code>HAVING COUNT(b.BookingId) &gt;= ALL (...)</code> đã học ở <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-truy-van-long">6.4</a>.)</p>

<p><strong>Q6.sql — Phép chia quan hệ bằng <code>NOT EXISTS</code> hai tầng (kèm cách đếm <code>COUNT(DISTINCT)</code>):</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q6.sql (Cach 1: NOT EXISTS hai tang + truy van con vo huong)
SELECT s.StudentCode,
       s.FullName,
       s.Major,
       (SELECT SUM(li.Quantity)
        FROM Booking b
        JOIN LoanItem li ON b.BookingId = li.BookingId
        JOIN Equipment e ON li.EquipId = e.EquipId
        WHERE b.StudentId = s.StudentId
          AND b.Status IN ('APPROVED', 'COMPLETED')
          AND e.Category = 'IoT') AS TotalIoTUnits
FROM Student s
WHERE NOT EXISTS (
    SELECT 1
    FROM Equipment e
    WHERE e.Category = 'IoT'
      AND NOT EXISTS (
          SELECT 1
          FROM Booking b
          JOIN LoanItem li ON b.BookingId = li.BookingId
          WHERE b.StudentId = s.StudentId
            AND b.Status IN ('APPROVED', 'COMPLETED')
            AND li.EquipId = e.EquipId
      )
)
ORDER BY s.StudentCode ASC;

-- Cach 2 (cung hop le trong PE — dem phan biet):
-- SELECT s.StudentCode, s.FullName, s.Major, SUM(li.Quantity) AS TotalIoTUnits
-- FROM Student s
-- JOIN Booking b  ON s.StudentId = b.StudentId
-- JOIN LoanItem li ON b.BookingId = li.BookingId
-- JOIN Equipment e ON li.EquipId = e.EquipId
-- WHERE b.Status IN ('APPROVED', 'COMPLETED') AND e.Category = 'IoT'
-- GROUP BY s.StudentId, s.StudentCode, s.FullName, s.Major
-- HAVING COUNT(DISTINCT e.EquipId) = (SELECT COUNT(*) FROM Equipment WHERE Category = 'IoT')
-- ORDER BY s.StudentCode ASC;</code></pre>
<p><em>Kết quả chạy thật của Q6 (bản PostgreSQL 18 trên máy soạn) — trên SSMS hiện đúng 2 dòng này.</em></p>
<div class="out"> studentcode |    fullname    | major | totaliotunits 
-------------+----------------+-------+---------------
 SE1801      | Nguyễn Minh An | SE    |             6
 SE1803      | Lê Hoàng Nam   | AI    |             3
(2 rows)</div>
<p><em>Vì sao:</em> Cả hai cách đều đọc danh sách thiết bị IoT động từ bảng <code>Equipment</code>, loại được <code>SE1802</code> (3 dòng nhưng chỉ 2 thiết bị IoT khác nhau) và <code>SE1804</code> (phiếu hợp lệ <code>1008</code> chỉ có <code>EQ-03</code>; còn <code>EQ-01</code>/<code>EQ-02</code> nằm trong phiếu <code>1005</code> bị <code>CANCELLED</code>). Ở Cách 1, truy vấn con vô hướng trong <code>SELECT</code> luôn trả về đúng 1 giá trị cho mỗi sinh viên nhờ hàm <code>SUM()</code>.</p>

<p><strong>Q7.sql — <code>UPDATE</code> theo phép nối (T-SQL và bản song sinh PostgreSQL):</strong></p>
<pre><code class="language-sql">-- T-SQL (SQL Server) — khoi-dau/Q7.sql (chi nop DUNG lenh nay)
UPDATE e
SET e.ConditionStatus = 'MAINTENANCE',
    e.DailyFee = e.DailyFee + 5000
FROM Equipment e
JOIN LabRoom r ON e.RoomId = r.RoomId
WHERE r.Building = 'Alpha'
  AND EXISTS (
      SELECT 1
      FROM LoanItem li
      WHERE li.EquipId = e.EquipId
        AND li.ReturnStatus = 'LATE'
  );

-- Cu phap tuong duong tren PostgreSQL 18 viet UPDATE bang_dich FROM bang_khac:
-- UPDATE Equipment e
-- SET ConditionStatus = 'MAINTENANCE', DailyFee = e.DailyFee + 5000
-- FROM LabRoom r
-- WHERE e.RoomId = r.RoomId AND r.Building = 'Alpha'
--   AND EXISTS (SELECT 1 FROM LoanItem li WHERE li.EquipId = e.EquipId AND li.ReturnStatus = 'LATE');</code></pre>
<p><em>Kết quả kiểm chứng thật sau khi chạy Q7 (bản PostgreSQL 18 trên máy soạn) — đúng 3 thiết bị Alpha thay đổi, 4 thiết bị còn lại giữ nguyên.</em></p>
<div class="out"> equipcode | building | conditionstatus | dailyfee 
-----------+----------+-----------------+----------
 EQ-01     | Alpha    | GOOD            |    20000
 EQ-02     | Alpha    | MAINTENANCE     |    55000
 EQ-03     | Alpha    | MAINTENANCE     |    20000
 EQ-04     | Beta     | GOOD            |    40000
 EQ-05     | Alpha    | MAINTENANCE     |    35000
 EQ-06     | Alpha    | GOOD            |    60000
 EQ-07     | Beta     | GOOD            |    35000
(7 rows)</div>

<table>
<thead><tr><th>Tác vụ / Cấu trúc</th><th>T-SQL (SQL Server — thi PE)</th><th>PostgreSQL (đi làm / bản song sinh)</th></tr></thead>
<tbody>
<tr><td>Giữ các dòng đồng hạng (Q5)</td><td><code>SELECT TOP (1) WITH TIES ... ORDER BY ...</code></td><td><code>... ORDER BY ... FETCH FIRST 1 ROWS WITH TIES</code></td></tr>
<tr><td>Làm tròn trung bình (Q5)</td><td><code>CAST(AVG(x) AS DECIMAL(5,2))</code> (<code>AVG</code> trên <code>DECIMAL</code> trả <code>DECIMAL(38,6)</code>; cột <code>INT</code> phải ép trước!)</td><td><code>ROUND(AVG(x), 2)</code></td></tr>
<tr><td>Chuỗi tiếng Việt (DBscript, Q2)</td><td><code>NVARCHAR</code> + <code>N'...'</code></td><td><code>VARCHAR</code>/<code>TEXT</code> + <code>'...'</code> (UTF-8)</td></tr>
<tr><td>Thay thế NULL (Q2, Q3)</td><td><code>COALESCE(x, y)</code> hoặc <code>ISNULL(x, y)</code></td><td><code>COALESCE(x, y)</code></td></tr>
<tr><td>UPDATE theo phép nối (Q7)</td><td><code>UPDATE e SET ... FROM Equipment e JOIN LabRoom r ON ...</code></td><td><code>UPDATE Equipment e SET ... FROM LabRoom r WHERE ...</code></td></tr>
</tbody>
</table>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Top-2 lượt đặt hợp lệ dài nhất mỗi tòa nhà (giữ đồng hạng):</strong> Không sửa <code>DBscript.sql</code>, viết truy vấn trả về 2 lượt đặt hợp lệ dài nhất của mỗi tòa nhà (<code>Building</code>, <code>BookingId</code>, <code>RoomCode</code>, <code>DurationHours</code>) theo hai cách: truy vấn con đếm tương quan (giống <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-on-ch6">Bài 6.6</a>) VÀ hàm cửa sổ <code>DENSE_RANK() OVER (PARTITION BY r.Building ORDER BY b.DurationHours DESC)</code>. <em>Đạt khi:</em> hai cách cho cùng kết quả trên tòa <code>Alpha</code> và <code>Beta</code>, đồng thời bạn giải thích được vì sao <code>ROW_NUMBER()</code> cho kết quả khác khi có các lượt đồng hạng <code>2.5</code> giờ.</li>
<li><strong>Kiểm toán thiết bị chưa từng được mượn bằng 3 cách:</strong> Tìm mọi thiết bị chưa từng xuất hiện trong <code>LoanItem</code> (đáp án đúng là <code>EQ-06</code> và <code>EQ-07</code>) bằng ba kỹ thuật khác nhau: <code>LEFT JOIN ... IS NULL</code>, <code>NOT EXISTS</code> và <code>EXCEPT</code>. <em>Đạt khi:</em> cả ba cách trả về cùng 2 dòng.</li>
<li><strong>Tái hiện và xử lý bẫy fan-out (nhân bản dòng):</strong> Viết một báo cáo hiển thị đồng thời cho từng <code>LabRoom</code>: tổng số giờ đặt hợp lệ VÀ tổng số lượng thiết bị đã mượn trong các lượt hợp lệ mà không làm phồng số giờ đặt khi một lượt đặt có nhiều dòng <code>LoanItem</code>. <em>Đạt khi:</em> phòng <code>AL-301</code> hiện đúng <code>TotalHours = 9.0</code> (không phải <code>14.5</code>) và <code>TotalUnits = 8</code> (đã loại phiếu <code>1005</code> bị <code>CANCELLED</code>).</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Mỗi nhiệm vụ trong lab này khớp trực tiếp với công việc hằng ngày của lập trình viên backend Node.js/Prisma/PostgreSQL (như LabFlow và cuongthai.com) hoặc Spring Boot/SQL Server: viết API báo cáo cho trang quản trị, gỡ lỗi ticket khi biểu đồ bị thiếu các mục có số liệu bằng 0, tránh bẫy khoá ngoại chứa <code>NULL</code> khi lọc loại trừ, và chạy script sửa dữ liệu an toàn. Ngoài ra, khi đưa các câu truy vấn này vào API Express hoặc Spring, luôn truyền tham số người dùng qua câu lệnh tham số hoá (parameterized query) thay vì nối chuỗi để phòng chống tấn công SQL Injection (học kỹ ở <a href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-slide-cs7-1">Bài CS.7 — Bảo mật và SQL Injection</a>).</p>
<ul>
<li><strong>Câu hỏi phỏng vấn 1: "Đặt điều kiện lọc bảng bên phải trong <code>ON</code> khác gì đặt trong <code>WHERE</code> khi dùng <code>LEFT JOIN</code>?"</strong><br><em>Trả lời mẫu:</em> Điều kiện trong <code>ON</code> được kiểm ngay lúc ghép cặp nên các dòng bảng trái không khớp vẫn được giữ lại (đệm <code>NULL</code>). Điều kiện trên cột bảng phải đặt ở <code>WHERE</code> chạy <em>sau</em> phép nối, loại sạch các dòng <code>NULL</code> đó và âm thầm biến <code>LEFT JOIN</code> thành <code>INNER JOIN</code>.</li>
<li><strong>Câu hỏi phỏng vấn 2: "Vì sao <code>WHERE id NOT IN (SELECT mentor_id FROM student)</code> trả về 0 dòng?"</strong><br><em>Trả lời mẫu:</em> Vì cột <code>mentor_id</code> có ít nhất một giá trị <code>NULL</code>. Phép <code>id NOT IN (a, NULL)</code> tương đương <code>id &lt;&gt; a AND id &lt;&gt; NULL</code>; mọi phép so sánh với <code>NULL</code> đều ra <code>UNKNOWN</code> nên cả mệnh đề <code>AND</code> không bao giờ <code>TRUE</code>. Cách an toàn là dùng <code>NOT EXISTS</code> vì nó kiểm sự tồn tại của dòng.</li>
<li><strong>Câu hỏi phỏng vấn 3: "<code>WHERE</code> khác <code>HAVING</code> chỗ nào, và vì sao không dùng được bí danh ở <code>SELECT</code> trong <code>WHERE</code>?"</strong><br><em>Trả lời mẫu:</em> Do thứ tự thực thi logic là <code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; SELECT -&gt; ORDER BY</code>. <code>WHERE</code> lọc từng dòng trước khi gom nhóm; <code>HAVING</code> lọc từng nhóm sau <code>GROUP BY</code>; bí danh ở <code>SELECT</code> tới bước 5 mới sinh ra nên <code>WHERE</code> (bước 2) không thấy được (còn <code>ORDER BY</code> ở bước 6 thì dùng được).</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Execution order (thứ tự thực thi)</span><span class="v">Trình tự logic <code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; SELECT -&gt; ORDER BY</code> giải thích phạm vi bí danh và luật hàm gộp.</span></div>
<div class="kv"><span class="k">Self-join (tự nối)</span><span class="v">Nối một bảng với chính nó qua hai bí danh (biến bộ) để lần theo quan hệ phân cấp như sinh viên–mentor.</span></div>
<div class="kv"><span class="k">Outer join / LEFT JOIN (phép nối ngoài)</span><span class="v">Phép nối giữ toàn bộ dòng bảng bên trái, đệm <code>NULL</code> ở phía bảng phải khi không có bạn ghép.</span></div>
<div class="kv"><span class="k">Three-valued logic (lô-gic ba giá trị)</span><span class="v">Hệ chân lý <code>TRUE / FALSE / UNKNOWN</code> khi có <code>NULL</code>, nguyên nhân khiến <code>NOT IN</code> trả rỗng nếu câu con chứa <code>NULL</code>.</span></div>
<div class="kv"><span class="k">Relational division (phép chia quan hệ)</span><span class="v">Tìm đối tượng liên kết với TẤT CẢ phần tử của một tập, viết bằng <code>NOT EXISTS</code> hai tầng hoặc <code>HAVING COUNT(DISTINCT ...)</code>.</span></div>
<div class="kv"><span class="k">TOP WITH TIES (giữ dòng đồng hạng)</span><span class="v">Mệnh đề T-SQL (PostgreSQL: <code>FETCH FIRST ... WITH TIES</code>) giữ lại mọi dòng có giá trị sắp xếp bằng dòng cuối cùng trong nhóm cắt.</span></div>
<div class="kv"><span class="k">Fan-out (nhân bản dòng)</span><span class="v">Hiện tượng số dòng bị nhân lên khi nối qua quan hệ 1-nhiều, làm sai lệch <code>SUM</code> và <code>COUNT</code> nếu gộp trực tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn đọc và kiểm truy vấn theo thứ tự thực thi logic (<code>FROM -&gt; WHERE -&gt; GROUP BY -&gt; HAVING -&gt; SELECT -&gt; ORDER BY</code>) — tránh được phần lớn lỗi Chương 6.</li>
<li>Muốn đếm cả nhóm có giá trị <code>0</code> bằng <code>LEFT JOIN</code>, phải đặt điều kiện bảng phải ở <code>ON</code> và đếm cột khoá bảng phải (<code>COUNT(b.BookingId)</code>), không dùng <code>COUNT(*)</code>.</li>
<li>Ưu tiên <code>NOT EXISTS</code> thay cho <code>NOT IN</code> bất cứ khi nào cột trong câu con có thể chứa <code>NULL</code>, và nắm chắc khuôn <code>NOT EXISTS</code> hai tầng cho câu hỏi "tất cả".</li>
<li>Bọc <code>TOP (1) WITH TIES</code> trong bảng dẫn xuất khi cần sắp xếp phụ xác định ở ngoài mà không phá vỡ đồng hạng.</li>
<li>Trước mọi lệnh <code>UPDATE</code>/<code>DELETE</code>, luôn xem trước bằng <code>SELECT</code> và thử trong <code>BEGIN TRAN ... ROLLBACK</code>; khi nộp bài PE thì gỡ sạch lệnh thử, <code>USE</code> và <code>GO</code>.</li>
<li>Xem thêm bản đào sâu trên PostgreSQL ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-5-2-outer-join">PostgreSQL 5.2 (OUTER JOIN)</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-7-2-correlated-exists">PostgreSQL 7.2 (Subquery tương quan &amp; bẫy NOT IN)</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-4-4-update-delete">PostgreSQL 4.4 (UPDATE &amp; DELETE an toàn)</a>.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/sql/t-sql/queries/select-transact-sql" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — SELECT (Transact-SQL)</span><span class="lc-sub">Tài liệu chính thức của SQL Server về cú pháp SELECT, thứ tự xử lý logic, JOIN, GROUP BY và HAVING.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/sql/t-sql/queries/top-transact-sql" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — TOP (Transact-SQL)</span><span class="lc-sub">Tài liệu chính thức về TOP (n), WITH TIES và vai trò của ORDER BY khi giữ các dòng đồng hạng.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/sql-select.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Docs — SELECT</span><span class="lc-sub">Tài liệu chính thức của PostgreSQL về SELECT, OUTER JOIN, FETCH FIRST ... WITH TIES và truy vấn con bạn sẽ dùng khi đi làm.</span></span>
</a>
</div>
`,
};
