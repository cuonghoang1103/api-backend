/**
 * DBI202 · ⭐ "Từ DBI202 sang PostgreSQL trong dự án Spring Boot" + quiz (viết tay, 26/12/2026). Đứng sau cauNoi.mjs, trước mục Ôn thi.
 * Không lặp bảng đối chiếu cú pháp (cauNoi.mjs, songSong.mjs, PostgreSQL 0.5): ở đây chỉ là việc dựng CSDL cho dự án.
 * Dự án Spring trong bài đã chạy thật: Spring Boot 4.2.1, Java 21.0.9, Flyway 12.11.0, PostgreSQL 18.4. Kết quả: khoá "tay/sp-…".
 */
import { bi } from './_slides.mjs';
import { java, props, xml } from '../../courses/spring-boot/_chung.mjs';
import { cap, pg, ma, mo, kq, bang, bai, lpg, lsb } from './_chay.mjs';

const POM = xml(`
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-flyway</artifactId>
</dependency>
<dependency>
  <groupId>org.flywaydb</groupId>
  <artifactId>flyway-database-postgresql</artifactId>
</dependency>
<dependency>
  <groupId>org.postgresql</groupId>
  <artifactId>postgresql</artifactId>
  <scope>runtime</scope>
</dependency>
`);
const CAU_HINH = props(`
spring.datasource.url=\${DB_URL:jdbc:postgresql://localhost:5432/studentdb}
spring.datasource.username=\${DB_USER:student_app}
spring.datasource.password=\${DB_PASSWORD}

# Flyway creates the tables, Hibernate only checks them
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
`);
const V1 = `
CREATE TABLE class (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE student (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name  text NOT NULL,
  email      text NOT NULL UNIQUE,
  gpa        numeric(4,2) CHECK (gpa BETWEEN 0 AND 10),
  class_id   bigint NOT NULL REFERENCES class(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_student_class_id ON student(class_id);

INSERT INTO class (name) VALUES ('SE1801'), ('SE1802');
`;
const ENTITY = java(`
@Entity
@Table(name = "student")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    private BigDecimal gpa;

    @Column(name = "class_id", nullable = false)
    private Long classId;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    protected Student() { }

    public Student(String fullName, String email, BigDecimal gpa, Long classId) {
        this.fullName = fullName;
        this.email = email;
        this.gpa = gpa;
        this.classId = classId;
    }

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public BigDecimal getGpa() { return gpa; }
}
`);
const REPO = java(`
public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmail(String email);
    List<Student> findByClassIdOrderByFullName(Long classId);
}
`);
const MAIN = java(`
@SpringBootApplication
public class StudentAppApplication {
    public static void main(String[] args) {
        SpringApplication.run(StudentAppApplication.class, args);
    }

    @Bean
    CommandLineRunner demo(StudentRepository students) {
        return args -> {
            if (!students.existsByEmail("an@example.com")) {
                students.save(new Student("Nguyễn Văn An", "an@example.com", new BigDecimal("8.50"), 1L));
            }
            students.findByClassIdOrderByFullName(1L)
                    .forEach(s -> System.out.println(s.getId() + " | " + s.getFullName() + " | " + s.getGpa()));
        };
    }
}
`);

const THAN = cap((en, t) => `
<span class="eyebrow">⭐ ${t('Bridge to your project · not examined', 'Nối sang dự án · không thi')}</span>
<h2>${t('From DBI202 to PostgreSQL in a Spring Boot project', 'Từ DBI202 sang PostgreSQL trong dự án Spring Boot')}</h2>
<p class="lead">${t('You can design tables and write SQL. This lesson puts that skill into a real project: one database, one user, tables created by files in Git, and a Java program that reads them.', 'Bạn đã biết thiết kế bảng và viết SQL. Bài này đưa kỹ năng đó vào một dự án thật: một CSDL, một người dùng, các bảng được tạo bằng tệp nằm trong Git, và một chương trình Java đọc chúng.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Create a database and a separate user for the project, and connect with psql.', 'Tạo CSDL và một người dùng riêng cho dự án, rồi nối vào bằng psql.')}</li>
<li>${t('Choose column types that match Java types.', 'Chọn kiểu cột khớp với kiểu trong Java.')}</li>
<li>${t('Explain what a migration is, and write the first two.', 'Giải thích migration là gì, và viết hai cái đầu tiên.')}</li>
<li>${t('Read the five errors that stop almost every first start.', 'Đọc được năm lỗi gần như ai cũng gặp ở lần chạy đầu.')}</li>
</ul>
<p>${t('The table that translates T-SQL into PostgreSQL is in', 'Bảng đổi cú pháp T-SQL sang PostgreSQL nằm ở')} ${bai('dbi202-cau-noi-di-lam', t('the previous lesson', 'bài trước'))}. ${t('We do not repeat it here.', 'Ở đây không nhắc lại.')}</p>

<h3>${t('Step 1. A database and its own user', 'Bước 1. CSDL và người dùng riêng của nó')}</h3>
<p>${t('PostgreSQL comes with a user <code>postgres</code> who may do everything. Use it once, to create a weaker user for your project. Open psql with <code>psql -U postgres</code> and type:', 'PostgreSQL có sẵn người dùng <code>postgres</code>, được làm mọi thứ. Chỉ dùng nó một lần, để tạo một người dùng yếu hơn cho dự án. Mở psql bằng <code>psql -U postgres</code> rồi gõ:')}</p>
${ma(en, 'sql', `
CREATE ROLE student_app LOGIN PASSWORD 'change-this-password';
CREATE DATABASE studentdb OWNER student_app;
`)}
${kq('tay/sp-tao')}
<p>${t('If the program is ever broken into, the attacker holds student_app, not the master key. That is the same idea as not using <code>sa</code> in SQL Server.', 'Nếu có ngày chương trình bị xâm nhập, kẻ tấn công chỉ có student_app, không có chìa khoá tổng. Ý này giống việc không dùng <code>sa</code> trong SQL Server.')}</p>
<p>${t('<strong>OWNER matters.</strong> Without it, the user can log in but may not create tables. This is what it looks like in a database that belongs to somebody else:', '<strong>Chữ OWNER rất quan trọng.</strong> Thiếu nó, người dùng đăng nhập được nhưng không tạo được bảng. Đây là cảnh đó trong một CSDL của người khác:')}</p>
${kq('tay/sp-quyen')}

<h3>${t('Step 2. Look around with psql', 'Bước 2. Nhìn quanh bằng psql')}</h3>
${ma(en, 'bash', `
psql -h localhost -U student_app -d studentdb
`)}
${bang([t('Type', 'Gõ'), t('It shows', 'Hiện ra'), t('Like in SSMS', 'Giống gì trong SSMS')], [
  ['<code>\\conninfo</code>', t('who and where I am', 'tôi là ai, đang ở đâu'), t('the bar under the query window', 'thanh dưới cửa sổ truy vấn')],
  ['<code>\\dt</code>', t('the tables', 'các bảng'), t('the Tables folder', 'thư mục Tables')],
  ['<code>\\d student</code>', t('columns, keys, indexes of one table', 'cột, khoá, chỉ mục của một bảng'), 'sp_help'],
  ['<code>\\i lab.sql</code>', t('runs a file', 'chạy một tệp'), 'File → Open, F5'],
  ['<code>\\x</code>', t('one column per line, for wide rows', 'mỗi cột một dòng, cho bảng rộng'), '-'],
  ['<code>\\q</code>', t('leave', 'thoát'), '-'],
])}
<p>${t('If psql shows <code>studentdb-&gt;</code> instead of <code>studentdb=&gt;</code>, it is waiting for the semicolon.', 'Nếu psql hiện <code>studentdb-&gt;</code> thay vì <code>studentdb=&gt;</code>, nó đang đợi dấu chấm phẩy.')}</p>

<h3>${t('Step 3. Types: choose the pair, not only the column', 'Bước 3. Kiểu dữ liệu: chọn cả cặp, không chỉ chọn cột')}</h3>
${bang([t('Data', 'Dữ liệu'), 'PostgreSQL', 'Java', t('Avoid', 'Tránh')], [
  [t('key', 'khoá'), '<code>bigint GENERATED ALWAYS AS IDENTITY</code>', '<code>Long</code>', t('<code>int</code> with <code>Long</code>: start-up check fails', '<code>int</code> với <code>Long</code>: lỗi khi khởi động')],
  [t('name, email, content', 'tên, email, nội dung'), '<code>text</code>', '<code>String</code>', '<code>char(n)</code>'],
  [t('money, marks', 'tiền, điểm'), '<code>numeric(12,2)</code>', '<code>BigDecimal</code>', '<code>real</code>, <code>double</code>'],
  [t('yes / no', 'đúng / sai'), '<code>boolean</code>', '<code>boolean</code>', t('0 and 1 in an int', '0 và 1 trong int')],
  [t('birth date, due date', 'ngày sinh, hạn nộp'), '<code>date</code>', '<code>LocalDate</code>', t('text such as 26/12/2026', 'chữ như 26/12/2026')],
  [t('when something happened', 'lúc một việc xảy ra'), '<code>timestamptz</code>', '<code>Instant</code>', t('<code>timestamp</code> without time zone', '<code>timestamp</code> không có múi giờ')],
  [t('a status', 'trạng thái'), "<code>text</code> + <code>CHECK (status IN ('NEW','PAID'))</code>", '<code>enum</code> + <code>@Enumerated(STRING)</code>', t('saving the enum as a number', 'lưu enum bằng số')],
])}
<p>${t('More:', 'Thêm:')} ${lpg('postgresql-2-1-so', t('numbers', 'số'))} · ${lpg('postgresql-2-2-text', t('text', 'chữ'))} · ${lpg('postgresql-2-3-ngay-gio', t('date and time', 'ngày giờ'))}.</p>

<h3>${t('Step 4. Migrations: changes with a number', 'Bước 4. Migration: mỗi thay đổi có một số')}</h3>
<p>${t('In the lab you typed CREATE TABLE by hand. In a team of five that fails quickly: whose laptop has the new column? A <strong>migration</strong> is an SQL file with a number. It lives in Git next to the code. A tool runs the files in order, once each, and writes down which ones it has run. In Spring Boot that tool is usually <strong>Flyway</strong>.', 'Ở bài lab bạn gõ CREATE TABLE bằng tay. Với nhóm năm người, cách đó hỏng rất nhanh: máy của ai đã có cột mới? <strong>Migration</strong> là một tệp SQL có đánh số. Nó nằm trong Git cạnh mã nguồn. Một công cụ chạy các tệp theo thứ tự, mỗi tệp một lần, và ghi lại tệp nào đã chạy. Trong Spring Boot, công cụ đó thường là <strong>Flyway</strong>.')}</p>
<p>${t('Create a project at start.spring.io (Maven, Java 21) with Spring Data JPA, Flyway Migration and PostgreSQL Driver. The dependencies are:', 'Tạo dự án ở start.spring.io (Maven, Java 21), chọn Spring Data JPA, Flyway Migration và PostgreSQL Driver. Các phụ thuộc là:')}</p>
${POM}
<p>${t('First migration, file', 'Migration đầu tiên, tệp')} <code>src/main/resources/db/migration/V1__create_class_and_student.sql</code>. ${t('Two underscores after the number.', 'Sau số là hai dấu gạch dưới.')}</p>
${pg(en, 'csp/v1', V1)}
<p>${t('You know every line of it from Chapter 5. One line is new in spirit: PostgreSQL does not create an index for a foreign key. "All students of class 1" is a query the app runs all day, so we add the index ourselves. Do not index every column; add one when a real query needs it, and check it with EXPLAIN.', 'Bạn đã biết từng dòng ở đây từ Chương 5. Có một dòng mới về ý nghĩa: PostgreSQL không tự tạo chỉ mục cho khoá ngoại. "Mọi sinh viên của lớp 1" là câu ứng dụng hỏi cả ngày, nên ta tự thêm chỉ mục. Đừng đánh chỉ mục mọi cột; chỉ thêm khi có truy vấn thật cần tới, và kiểm lại bằng EXPLAIN.')} ${lpg('postgresql-9-1-chi-muc-la-gi', t('PostgreSQL 9.1: indexes', 'PostgreSQL 9.1: chỉ mục'))}.</p>

<h3>${t('Step 5. Connect the program', 'Bước 5. Nối chương trình vào')}</h3>
<p><code>src/main/resources/application.properties</code>:</p>
${CAU_HINH}
<p>${t('<code>${DB_PASSWORD}</code> is read from the environment. The password never enters Git. Set it in the terminal before you start:', '<code>${DB_PASSWORD}</code> được đọc từ biến môi trường. Mật khẩu không bao giờ vào Git. Hãy đặt nó trong terminal trước khi chạy:')}</p>
${ma(en, 'bash', `
# macOS, Linux
export DB_PASSWORD='change-this-password'
# Windows PowerShell
$env:DB_PASSWORD = 'change-this-password'
`)}
<p><code>Student.java</code> ${t('(imports from <code>jakarta.persistence</code>):', '(import từ <code>jakarta.persistence</code>):')}</p>
${ENTITY}
<p><code>StudentRepository.java</code>:</p>
${REPO}
${mo(t('StudentAppApplication.java: saves one student and prints the class', 'StudentAppApplication.java: lưu một sinh viên và in cả lớp'), MAIN)}
<p>${t('First start (log lines shortened):', 'Lần chạy đầu (dòng log đã rút gọn):')}</p>
${kq('tay/sp-lan1')}
<p>${t('Second start. Flyway sees that version 1 is already there and does nothing. An is not added twice.', 'Lần chạy thứ hai. Flyway thấy bản 1 đã có nên không làm gì. An không bị thêm hai lần.')}</p>
${kq('tay/sp-lan2')}
<p>${t('What the database remembers, seen from psql:', 'CSDL nhớ những gì, nhìn từ psql:')}</p>
${kq('tay/sp-psql')}

<h3>${t('Step 6. The next change is a new file', 'Bước 6. Thay đổi tiếp theo là một tệp mới')}</h3>
<p>${t('The team wants a phone number. Do not touch V1. Add', 'Nhóm muốn có số điện thoại. Đừng sửa V1. Hãy thêm')} <code>V2__add_phone.sql</code>:</p>
${ma(en, 'sql', `
ALTER TABLE student ADD COLUMN phone text;
`)}
${kq('tay/sp-v2')}
<p>${t('Your teammates pull the code, start the program, and get the same column. What if somebody edits V1 after it has run?', 'Các bạn cùng nhóm kéo mã về, chạy chương trình, và có đúng cột đó. Nếu ai đó sửa V1 sau khi nó đã chạy thì sao?')}</p>
${kq('tay/sp-suav1')}
<p>${t('Flyway keeps a checksum (a fingerprint) of each file and refuses to continue. Good: otherwise your table and your teammate\'s table would differ without anybody knowing. Restore V1 and write a V3.', 'Flyway giữ checksum (dấu vân tay) của từng tệp và từ chối chạy tiếp. Vậy là tốt: nếu không, bảng của bạn và bảng của bạn cùng nhóm sẽ khác nhau mà không ai hay. Hãy trả V1 về như cũ và viết V3.')} ${lsb('sb-8-1-vi-sao-flyway', t('Why not let Hibernate create the tables: Spring Boot 8.1', 'Vì sao không để Hibernate tự tạo bảng: Spring Boot 8.1'))}.</p>

<h3>${t('Five errors you will meet', 'Năm lỗi bạn sẽ gặp')}</h3>
${bang([t('The log says', 'Log ghi'), t('It means', 'Nghĩa là'), t('Fix', 'Cách sửa')], [
  ['<code>password authentication failed for user "student_app"</code>', t('wrong password, <strong>or DB_PASSWORD is not set in this terminal or IDE</strong>', 'sai mật khẩu, <strong>hoặc DB_PASSWORD chưa đặt trong chính terminal hay IDE này</strong>'), t("set the variable first; if it is still refused, <code>ALTER ROLE student_app PASSWORD '…';</code>", "đặt biến trước đã; nếu vẫn bị từ chối thì <code>ALTER ROLE student_app PASSWORD '…';</code>")],
  ['<code>Connection to localhost:5432 refused</code>', t('PostgreSQL is not running, or another port', 'PostgreSQL chưa chạy, hoặc sai cổng'), t('start it; look at the port with <code>\\conninfo</code>', 'bật nó; xem cổng bằng <code>\\conninfo</code>')],
  ['<code>Schema validation: missing column [gpa] in table [student]</code>', t('the entity and the table do not agree', 'entity và bảng không khớp nhau'), t('write the missing migration, or fix <code>@Column(name = …)</code>', 'viết migration còn thiếu, hoặc sửa <code>@Column(name = …)</code>')],
  ['<code>wrong column type encountered in column [class_id] … found [int4], but expecting [bigint]</code>', t('the column is <code>int</code>, the Java field is <code>Long</code>', 'cột là <code>int</code>, trường Java là <code>Long</code>'), t('use <code>bigint</code> for keys (step 3)', 'dùng <code>bigint</code> cho khoá (bước 3)')],
  ['<code>permission denied for schema public</code>', t('the user does not own the database', 'người dùng không phải chủ CSDL'), '<code>ALTER DATABASE studentdb OWNER TO student_app;</code>'],
])}

<p>${t('The first row fools many people. When the variable is missing, Spring Boot does not say so. It sends the text <code>${DB_PASSWORD}</code> itself as the password, and PostgreSQL answers "wrong password". We checked: with the role password set to exactly that text, the program started without the variable.', 'Dòng đầu lừa rất nhiều người. Khi thiếu biến, Spring Boot không báo là thiếu. Nó gửi chính chuỗi <code>${DB_PASSWORD}</code> làm mật khẩu, và PostgreSQL trả lời "sai mật khẩu". Bài này đã thử: đặt mật khẩu của người dùng đúng bằng chuỗi đó thì chương trình chạy được dù không có biến.')}</p>

<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('Repeat steps 1 to 6 on your machine. You are done when you start twice and the second start still prints one An, not two.', 'Làm lại bước 1 tới 6 trên máy bạn. Xong là khi chạy lần thứ hai vẫn chỉ in một An, không phải hai.')}</li>
<li>${t('Write V3: a table <code>course</code> (code, title) and a table <code>enrolment</code> (student, course, grade). One student may not take the same course twice.', 'Viết V3: bảng <code>course</code> (mã, tên) và bảng <code>enrolment</code> (sinh viên, môn, điểm). Một sinh viên không được học trùng một môn.')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('M : N from Chapter 3: the key of enrolment is made of two columns. Which of the two foreign keys still needs an index of its own?', 'Đây là M : N ở Chương 3: khoá của enrolment gồm hai cột. Trong hai khoá ngoại, cái nào vẫn cần chỉ mục riêng?')}</p>`)}
${mo(t('Answer', 'Lời giải'), pg(en, 'csp/v3', `
CREATE TABLE course (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code  text NOT NULL UNIQUE,
  title text NOT NULL
);
CREATE TABLE enrolment (
  student_id bigint NOT NULL REFERENCES student(id),
  course_id  bigint NOT NULL REFERENCES course(id),
  grade      numeric(4,2) CHECK (grade BETWEEN 0 AND 10),
  PRIMARY KEY (student_id, course_id)
);
CREATE INDEX ix_enrolment_course_id ON enrolment(course_id);
`) + `<p>${t('The primary key index starts with student_id, so it already serves "courses of a student". "Students of a course" needs the second index: the left-prefix rule from lesson 8.2.', 'Chỉ mục của khoá chính bắt đầu bằng student_id nên đã phục vụ "các môn của một sinh viên". "Các sinh viên của một môn" cần chỉ mục thứ hai: đó là quy tắc tiền tố trái ở bài 8.2.')}</p>`)}</li>
<li>${t('Take the database of your DBI202 assignment. Rewrite its script as V1 in PostgreSQL. Which lines had to change?', 'Lấy CSDL trong assignment DBI202 của bạn. Viết lại script thành V1 bằng PostgreSQL. Những dòng nào phải đổi?')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('Usually five things: IDENTITY, NVARCHAR and N\'…\', BIT, DATETIME with GETDATE(), and every GO.', 'Thường là năm thứ: IDENTITY, NVARCHAR và N\'…\', BIT, DATETIME cùng GETDATE(), và mọi dòng GO.')}</p>`)}</li>
</ol>

<h3>${t('Where next', 'Học gì tiếp')}</h3>
<ul>
<li>${lpg('postgresql-0-3-cai-dat', t('PostgreSQL 0.3: installation and psql', 'PostgreSQL 0.3: cài đặt và psql'))}, ${t('then', 'rồi')} ${lpg('postgresql-0-5-tu-sql-server-mysql', t('0.5: the short route for people who know SQL Server', '0.5: đường tắt cho người đã biết SQL Server'))}.</li>
<li>${lsb('sb-0-1-cai-dat', t('Spring Boot 0.1: JDK and first project', 'Spring Boot 0.1: JDK và dự án đầu tiên'))} → ${lsb('sb-6-1-entity-repository', t('6.1: entity and repository', '6.1: entity và repository'))} → ${lsb('sb-8-2-viet-migration', t('8.2: writing migrations', '8.2: viết migration'))}.</li>
<li>${lsb('sb-7-4-isolation', t('Spring Boot 7.4: isolation levels in PostgreSQL', 'Spring Boot 7.4: mức cô lập trong PostgreSQL'))}: ${t('the last-seat problem of lesson 8.3, in Java.', 'bài toán chỗ cuối cùng của bài 8.3, viết bằng Java.')}</li>
</ul>
<p>${bai('dbi202-quiz-sang-postgresql', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}.</p>
<p><em>${t('Run for real on 26 December 2026: PostgreSQL 18.4, Spring Boot 4.2.1, Flyway 12.11.0, OpenJDK 21.0.9, on a temporary server with another port.', 'Đã chạy thật ngày 26/12/2026: PostgreSQL 18.4, Spring Boot 4.2.1, Flyway 12.11.0, OpenJDK 21.0.9, trên một máy chủ tạm dùng cổng khác.')}</em></p>
`);

// cuoi: vị trí muốn đặt đáp án đúng, để đáp án không dồn về một chữ
const q = (question, options, correctIndex, explanation, cuoi = correctIndex) => {
  const con = options.filter((_, i) => i !== correctIndex);
  con.splice(cuoi, 0, options[correctIndex]);
  return { question, options: con, correctIndex: cuoi, explanation };
};
export default {
  lessons: [
    {
      title: '⭐ From DBI202 to PostgreSQL in a Spring Boot project: database, user, types, indexes, first migration|||⭐ Từ DBI202 sang PostgreSQL trong dự án Spring Boot: CSDL, người dùng, kiểu dữ liệu, chỉ mục, migration đầu tiên',
      slug: 'dbi202-sang-postgresql-spring-boot',
      type: 'LESSON',
      description: 'Dựng CSDL PostgreSQL cho dự án Spring Boot: tạo người dùng riêng, dùng psql, chọn kiểu cột khớp với kiểu Java, chỉ mục cho khoá ngoại, migration bằng Flyway và năm lỗi khởi động hay gặp. Dự án mẫu chạy thật trên Spring Boot 4.2.1 và PostgreSQL 18.4.',
      content: bi(THAN.en, THAN.vi).replaceAll('${', '&#36;{'), // chỗ giữ chỗ của Spring, không phải mẫu JS bị lọt
    },
    {
      title: '⭐ Quiz — PostgreSQL in a Spring Boot project|||⭐ Quiz — PostgreSQL trong dự án Spring Boot',
      slug: 'dbi202-quiz-sang-postgresql',
      type: 'QUIZ',
      description: 'Tám câu tình huống: quyền của người dùng, kiểu dữ liệu, chỉ mục khoá ngoại, migration và lỗi khởi động.',
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          q('Why does the program connect as student_app and not as postgres?|||Vì sao chương trình đăng nhập bằng student_app chứ không bằng postgres?', ['student_app is faster|||student_app nhanh hơn', 'If the program is broken into, the damage stays inside one database|||Nếu chương trình bị xâm nhập, thiệt hại chỉ nằm trong một CSDL', 'postgres cannot run SELECT|||postgres không chạy được SELECT', 'Spring Boot forbids the name postgres|||Spring Boot cấm tên postgres'], 1, 'postgres may do everything on the whole server. A user with fewer rights limits what an attacker, or a bug, can destroy.|||postgres được làm mọi thứ trên cả máy chủ. Người dùng ít quyền giới hạn những gì kẻ tấn công, hoặc một lỗi, có thể phá.', 3),
          q('student_app logs in, but CREATE TABLE answers "permission denied for schema public". What is the usual cause?|||student_app đăng nhập được nhưng CREATE TABLE báo "permission denied for schema public". Nguyên nhân thường gặp?', ['The password is wrong|||Sai mật khẩu', 'The database belongs to another user|||CSDL thuộc về người dùng khác', 'The table name is too long|||Tên bảng quá dài', 'PostgreSQL is not running|||PostgreSQL chưa chạy'], 1, 'Logging in worked, so the password and the server are fine. Since version 15, only the owner may create objects in schema public by default.|||Đăng nhập được nên mật khẩu và máy chủ đều ổn. Từ bản 15, mặc định chỉ chủ CSDL được tạo đối tượng trong schema public.'),
          q('A price such as 19,990.50 is stored in PostgreSQL and read in Java. Which pair is right?|||Giá như 19.990,50 lưu trong PostgreSQL và đọc bằng Java. Cặp nào đúng?', ['double precision / double', 'numeric(12,2) / BigDecimal', 'text / String', 'real / float'], 1, 'numeric and BigDecimal are both exact decimals. The floating point pairs cannot store 0.1 exactly.|||numeric và BigDecimal đều là số thập phân chính xác. Các cặp dấu phẩy động không lưu đúng được 0,1.', 0),
          q('Which column should store the moment an order was paid?|||Cột nào nên dùng để lưu thời điểm đơn hàng được trả tiền?', ['paid_at text', 'paid_at date', 'paid_at timestamptz', 'paid_at bigint'], 2, 'timestamptz stores one exact moment and shows it in the time zone of the reader. date loses the hour.|||timestamptz lưu đúng một thời điểm và hiện theo múi giờ người xem. date làm mất giờ.'),
          q('student.class_id has a FOREIGN KEY. Which statement is true in PostgreSQL?|||student.class_id có FOREIGN KEY. Câu nào đúng với PostgreSQL?', ['An index on class_id was created automatically|||Chỉ mục trên class_id đã được tạo tự động', 'No index was created; add one if you often search by class_id|||Không có chỉ mục nào được tạo; hãy thêm nếu hay tìm theo class_id', 'A foreign key column cannot have an index|||Cột khoá ngoại không thể có chỉ mục', 'The table is now sorted by class_id|||Bảng giờ được sắp theo class_id'], 1, 'Only PRIMARY KEY and UNIQUE create an index by themselves. SQL Server behaves the same way.|||Chỉ PRIMARY KEY và UNIQUE tự tạo chỉ mục. SQL Server cũng vậy.', 0),
          q('V1 has already run on every laptop. The team needs a new column. What do you do?|||V1 đã chạy trên mọi máy. Nhóm cần thêm một cột. Bạn làm gì?', ['Edit V1 and restart|||Sửa V1 rồi chạy lại', 'Type ALTER TABLE on your own machine only|||Chỉ gõ ALTER TABLE trên máy mình', 'Add V2 with an ALTER TABLE and commit it|||Thêm V2 có ALTER TABLE rồi commit', 'Delete the database|||Xoá CSDL'], 2, 'A migration that has run is never edited. Flyway would report a checksum mismatch. A new file reaches everybody through Git.|||Migration đã chạy thì không bao giờ sửa. Flyway sẽ báo checksum không khớp. Tệp mới tới được mọi người qua Git.', 3),
          q('With spring.jpa.hibernate.ddl-auto=validate, what does Hibernate do at start?|||Với spring.jpa.hibernate.ddl-auto=validate, Hibernate làm gì khi khởi động?', ['Creates missing tables|||Tạo các bảng còn thiếu', 'Deletes and recreates all tables|||Xoá rồi tạo lại mọi bảng', 'Compares entities with tables and stops if they differ|||So entity với bảng và dừng nếu lệch', 'Nothing at all|||Không làm gì cả'], 2, 'Flyway changes the tables; Hibernate only checks. A mistake appears at start, not when a user clicks.|||Flyway thay đổi bảng; Hibernate chỉ kiểm. Lỗi lộ ra lúc khởi động, không phải lúc người dùng bấm.'),
          q('You are sure the password is right, but the log says "password authentication failed for user student_app". What do you check first?|||Bạn chắc chắn mật khẩu đúng, nhưng log ghi "password authentication failed for user student_app". Kiểm gì trước tiên?', ['Whether the PostgreSQL driver is in pom.xml|||Driver PostgreSQL có trong pom.xml chưa', 'Whether DB_PASSWORD is set in the terminal or IDE that starts the program|||DB_PASSWORD đã đặt trong đúng terminal hoặc IDE chạy chương trình chưa', 'Whether the table student exists|||Bảng student có tồn tại không', 'Whether V1 has two underscores|||V1 có hai dấu gạch dưới không'], 1, 'When the variable is missing, Spring Boot sends the placeholder text itself as the password. PostgreSQL only sees a wrong password. The server answered, so the driver works.|||Khi thiếu biến, Spring Boot gửi chính chuỗi giữ chỗ làm mật khẩu. PostgreSQL chỉ thấy một mật khẩu sai. Máy chủ đã trả lời, nên driver vẫn chạy tốt.'),
        ],
      },
    },
  ],
};
