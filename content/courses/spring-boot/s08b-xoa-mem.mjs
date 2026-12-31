/**
 * Spring Boot — 8.7: xoá mềm với JPA/Hibernate (+ quiz 8.8). Bổ sung 26/12/2026, đặt cuối Chương 8 (đã biết JPA và Flyway).
 * Đã chạy thật: Spring Boot 4.1.2 / Hibernate 7.4.13 và lặp lại trên 4.2.1 / Hibernate 7.4.18 (kết quả giống nhau), PostgreSQL 18.4.
 */
import { java, sql, props, out, xml } from './_chung.mjs';
import { XOA } from './_bo-sung-ma.mjs';
import { Q, lk, mo, bang, ds, luuY, baiMoi, quizMoi } from './_bo-sung.mjs';

const POM = xml(`
<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-webmvc</artifactId></dependency>
<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-data-jpa</artifactId></dependency>
<dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-flyway</artifactId></dependency>
<dependency><groupId>org.flywaydb</groupId><artifactId>flyway-database-postgresql</artifactId></dependency>
<dependency><groupId>org.postgresql</groupId><artifactId>postgresql</artifactId><scope>runtime</scope></dependency>
`);
const TRUNG_CU = out(`
ALTER TABLE books ADD COLUMN deleted_at timestamptz;
UPDATE books SET deleted_at = now() WHERE isbn = '978-1';                 -- "deleted"
INSERT INTO books (isbn, title, price) VALUES ('978-1', 'Clean Code (2nd copy)', 210000);
ERROR:  duplicate key value violates unique constraint "uq_books_isbn"
DETAIL:  Key (isbn)=(978-1) already exists.
`);
const CHAY = out(`
$ curl -X DELETE localhost:8080/api/books/1                                -> 204
$ curl localhost:8080/api/books                                            -> 200  []
$ curl localhost:8080/api/books/1                                          -> 404
$ curl localhost:8080/api/books/deleted                                    -> 200
[{"deletedAt":"2026-12-26T14:10:46.443730Z","id":1,"isbn":"978-1","title":"Clean Code"}]

# add the same ISBN again: allowed, because the old row is no longer "live"
$ curl localhost:8080/api/books -H "Content-Type: application/json" -d '{"isbn":"978-1","title":"Clean Code, 2nd edition","price":250000}'
{"id":3,"isbn":"978-1","title":"Clean Code, 2nd edition","price":250000}    -> 201

# bring the old one back: refused, two live books would share one ISBN
$ curl -X POST localhost:8080/api/books/1/restore                          -> 409
{"detail":"Another book on the shelf already uses this ISBN", … "status":409,"title":"Conflict"}

$ curl -X DELETE localhost:8080/api/books/3                                -> 204
$ curl -X POST localhost:8080/api/books/1/restore                          -> 204
`);
const LOG = out(`
insert into books (isbn,price,title,deleted_at) values (?,?,?,null)
select b1_0.id,b1_0.isbn,b1_0.price,b1_0.title from books b1_0 where b1_0.deleted_at is null and b1_0.id=?
update books set deleted_at=localtimestamp where id=? and deleted_at is null
select b1_0.id,b1_0.isbn,b1_0.price,b1_0.title from books b1_0 where b1_0.deleted_at is null
`);
const BANG_CSDL = out(`
 id | isbn  |          title          | price  |          deleted_at
----+-------+-------------------------+--------+-------------------------------
  1 | 978-1 | Clean Code              | 200000 |
  3 | 978-1 | Clean Code, 2nd edition | 250000 | 2026-12-26 21:10:46.703089+07
`);
const DEM = out(`
repository.count()  = 2      select count(*) from books b1_0 where b1_0.deleted_at is null
native SQL count(*) = 3      select count(*) from books
`);
const QH1 = java(`
@ManyToOne(optional = false)
@JoinColumn(name = "book_id")
private Book book;
`);
const LOI_QH = out(`
reviews.findById(1)   -> empty: the review of the deleted book seems to be gone
reviews.findAll()     -> ObjectRetrievalFailureException:
                         No row with the given identifier exists for entity [com.example.books.Book with id '1']
`);
const DUNG_QH = out(`
reviews.findById(1)   -> review 1, book = null
reviews.findAll()     -> review 1 book=null
                         review 2 book=Refactoring
`);
const RESTRICT = java(`
@Entity
@Table(name = "books")
@SQLDelete(sql = "update books set deleted_at = now() where id = ?")
@SQLRestriction("deleted_at is null")
public class Book {
    // …
    private Instant deletedAt;       // here the field is visible in Java
}
`);

const BAI = baiMoi({
  so: '8.7', slug: 'sb-8-7-xoa-mem',
  ten: ['Soft delete: hide a row, keep its history, restore it', 'Xoá mềm: ẩn một dòng, giữ lại lịch sử, khôi phục được'],
  nhan: ['Chapter 8 · Lesson 8.7', 'Chương 8 · Bài 8.7'],
  moTa: '@SoftDelete của Hibernate 7.4 với cột deleted_at, partial unique index của PostgreSQL, khôi phục, và năm bẫy đo thật: quan hệ trỏ tới dòng đã xoá, truy vấn native, xoá hàng loạt với @SQLRestriction.',
  than: (t, en) => `<p class="lead">${t(
    'A staff member deletes a book by mistake. Or a book leaves the shop, but last year\'s orders still point to it. If the row is really gone, you cannot repair either case. Soft delete keeps the row and only marks it as deleted.',
    'Một nhân viên xoá nhầm cuốn sách. Hoặc cuốn sách ngừng bán, nhưng đơn hàng năm ngoái vẫn trỏ tới nó. Nếu dòng đó mất thật thì cả hai trường hợp đều không cứu được. Xoá mềm (soft delete) giữ dòng lại và chỉ đánh dấu là đã xoá.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Say when soft delete is right and when it is wrong.', 'Nói được khi nào nên xoá mềm và khi nào không.'),
    t('Add it to an entity with one annotation and one migration.', 'Thêm nó vào entity bằng một annotation và một migration.'),
    t('Keep "one ISBN, one live book" true with a partial unique index.', 'Giữ luật "một ISBN, một cuốn đang bán" bằng partial unique index.'),
    t('Restore a row, and know the places where deleted rows come back or break things.', 'Khôi phục một dòng, và biết những chỗ dòng đã xoá hiện lại hoặc làm hỏng việc khác.'),
  ])}
<p>${t('You need', 'Bạn cần học trước')} ${lk('sb-6-3-quan-he-jpa', t('6.3 (relationships)', '6.3 (quan hệ)'))} ${t('and', 'và')} ${lk('sb-8-2-viet-migration', t('8.2 (migrations)', '8.2 (migration)'))}.</p>

<h3>${t('An everyday picture', 'Liên tưởng đời thường')}</h3>
<p>${t(
    'It is the Trash folder of your phone. A deleted photo leaves the gallery, but you can bring it back. Emptying the trash is a different, final action.',
    'Nó giống thùng rác ảnh trên điện thoại. Ảnh đã xoá biến khỏi thư viện, nhưng bạn vẫn lấy lại được. Dọn sạch thùng rác là một việc khác, và là việc không quay lại được.')}</p>

<h3>${t('Should this table use it?', 'Bảng này có nên xoá mềm không?')}</h3>
${bang([t('Good fit', 'Hợp'), t('Bad fit', 'Không hợp')], [
    [t('products, rooms, courses: other rows point to them', 'sản phẩm, phòng, khoá học: có dòng khác trỏ tới'), t('a person asks you to erase their personal data: then really erase it', 'người dùng yêu cầu xoá dữ liệu cá nhân: khi đó phải xoá thật')],
    [t('things people delete by mistake', 'thứ người ta hay xoá nhầm'), t('sessions, one-time codes, logs that grow quickly', 'phiên đăng nhập, mã dùng một lần, nhật ký lớn nhanh')],
  ])}
<p>${t('Also ask whether "deleted" is the right word. A product that is no longer sold may simply have the status <code>DISCONTINUED</code>, which everyone understands.', 'Cũng hãy hỏi "đã xoá" có đúng nghĩa không. Một sản phẩm ngừng bán có khi chỉ cần trạng thái <code>DISCONTINUED</code>, ai đọc cũng hiểu.')}</p>

<h3>${t('Step 1: the migration', 'Bước 1: migration')}</h3>
<p>${t('The shop starts like this, with a normal unique rule on the ISBN:', 'Cửa hàng bắt đầu như sau, với ràng buộc unique bình thường trên ISBN:')}</p>
${mo('V1__books.sql', sql(XOA['V1__books.sql']), true)}
<p>${t('If you only add a column <code>deleted_at</code> and stop there, this happens:', 'Nếu chỉ thêm cột <code>deleted_at</code> rồi dừng ở đó thì sẽ gặp:')}</p>
${TRUNG_CU}
<p>${t('The deleted book still occupies its ISBN. PostgreSQL solves this with a <strong>partial unique index</strong>: uniqueness is checked only for the rows that match a condition.', 'Cuốn sách đã xoá vẫn chiếm ISBN của nó. PostgreSQL giải quyết bằng <strong>partial unique index</strong>: chỉ kiểm tính duy nhất trên những dòng thoả một điều kiện.')}</p>
${mo('V2__soft_delete_books.sql', sql(XOA['V2__soft_delete_books.sql']), true)}
<p>${t('Why a time and not <code>deleted boolean</code>? It answers "since when?" for free, and you can clean up rows older than a year. This index is a PostgreSQL feature; MySQL does not have it.', 'Vì sao dùng thời điểm mà không dùng <code>deleted boolean</code>? Vì có luôn câu trả lời "xoá từ bao giờ", và dọn được những dòng quá một năm. Loại chỉ mục này là của PostgreSQL; MySQL không có.')}</p>

<h3>${t('Step 2: one annotation on the entity', 'Bước 2: một annotation trên entity')}</h3>
${mo('Book.java', java(XOA.Book), true)}
<p>${t(
    '<code>@SoftDelete</code> belongs to Hibernate. <code>TIMESTAMP</code> means: null = live, a time = deleted. The class has no field for the column; Hibernate manages it alone. From now on:',
    '<code>@SoftDelete</code> là của Hibernate. <code>TIMESTAMP</code> nghĩa là: null = còn, có thời điểm = đã xoá. Lớp không có trường nào cho cột này; Hibernate tự quản lý. Từ đây:')}</p>
${LOG}
${ds([
    t('Every query for <code>Book</code> gets <code>deleted_at is null</code> added.', 'Mọi truy vấn <code>Book</code> đều được thêm <code>deleted_at is null</code>.'),
    t('<code>repository.delete(book)</code> becomes an <code>UPDATE</code>.', '<code>repository.delete(book)</code> biến thành lệnh <code>UPDATE</code>.'),
    t('If you forget the migration, the app refuses to start: <code>Schema validation: missing column [deleted_at] in table [books]</code>. That is <code>ddl-auto=validate</code> doing its job.', 'Nếu quên migration, ứng dụng không chịu khởi động: <code>Schema validation: missing column [deleted_at] in table [books]</code>. Đó là <code>ddl-auto=validate</code> đang làm đúng việc.'),
  ])}

<h3>${t('Step 3: see the trash and restore', 'Bước 3: xem thùng rác và khôi phục')}</h3>
<p>${t('JPQL can no longer see deleted books, so these two queries must be native SQL:', 'JPQL không còn thấy sách đã xoá, nên hai truy vấn này phải viết bằng SQL gốc (native):')}</p>
${mo('BookRepository.java', java(XOA.BookRepository), true)}
${mo('BookController.java', java(XOA.BookController))}
${mo(t('The other files', 'Các tệp còn lại'), `${java(XOA.SoftDeleteApplication)}${props(XOA['application.properties'])}<p>${t('Create an empty database named <code>shop</code> first, and use your own user and password. Dependencies in <code>pom.xml</code>:', 'Tạo trước một cơ sở dữ liệu rỗng tên <code>shop</code>, và dùng tài khoản của bạn. Thư viện trong <code>pom.xml</code>:')}</p>${POM}`)}
<p>${t('The whole life of a book:', 'Trọn vòng đời của một cuốn sách:')}</p>
${CHAY}
<p>${t('And the table after that. Two rows, one ISBN, only one of them live:', 'Và bảng sau khi chạy. Hai dòng, một ISBN, chỉ một dòng còn sống:')}</p>
${BANG_CSDL}
<p>${t(
    'Notice the 409. The restore did not check anything in Java. The database refused, and we translated the error. Two people pressing the button at the same moment are safe too, for the reason explained in',
    'Hãy để ý mã 409. Lệnh khôi phục không kiểm gì trong Java. Cơ sở dữ liệu từ chối, rồi ta đổi lỗi đó thành câu trả lời. Hai người bấm cùng lúc cũng an toàn, lý do nằm ở')} ${lk('sb-5-3-custom-validator', t('lesson 5.3', 'bài 5.3'))}.</p>

<h3>${t('The traps, measured', 'Các bẫy, đo thật')}</h3>
<h4>${t('Trap 1: a row that points to a deleted row', 'Bẫy 1: dòng khác trỏ tới dòng đã xoá')}</h4>
<p>${t('Each review belongs to a book. Written the usual way:', 'Mỗi nhận xét thuộc về một cuốn sách. Viết theo cách thường:')}</p>
${QH1}
<p>${t('Delete book 1, then read the reviews:', 'Xoá cuốn 1 rồi đọc các nhận xét:')}</p>
${LOI_QH}
<p>${t(
    'One deleted book breaks the whole list of reviews. Adding <code>fetch = LAZY</code> did not help: Hibernate still loaded the book at once, because it has to know whether the book is live. Two ways out:',
    'Một cuốn sách bị xoá làm hỏng cả danh sách nhận xét. Thêm <code>fetch = LAZY</code> cũng không cứu được: Hibernate vẫn đọc cuốn sách ngay, vì nó phải biết sách còn hay không. Có hai lối ra:')}</p>
${ds([
    t('Accept null: add <code>@NotFound(action = NotFoundAction.IGNORE)</code> as below, and write "book no longer available" on the screen.', 'Chấp nhận null: thêm <code>@NotFound(action = NotFoundAction.IGNORE)</code> như bên dưới, rồi trên màn hình ghi "sách không còn bán".'),
    t('For orders and invoices, copy the title and the price into the order line when the customer buys. An old invoice must not change when the product changes.', 'Với đơn hàng và hoá đơn, hãy chép tên và giá vào dòng đơn lúc khách mua. Hoá đơn cũ không được đổi theo sản phẩm.'),
  ])}
${mo('Review.java', java(XOA.Review), true)}
${DUNG_QH}
<h4>${t('Trap 2: native SQL sees everything', 'Bẫy 2: SQL gốc thấy hết')}</h4>
${DEM}
<p>${t('Reports, views and other programs reading the same table do not know your annotation. Every native query needs its own <code>where deleted_at is null</code>.', 'Báo cáo, view và chương trình khác đọc cùng bảng đều không biết annotation của bạn. Mỗi truy vấn gốc phải tự có <code>where deleted_at is null</code>.')}</p>
<h4>${t('Trap 3: an older recipe that deletes for real', 'Bẫy 3: công thức cũ có lúc xoá thật')}</h4>
<p>${t('Many tutorials use two other annotations:', 'Nhiều bài hướng dẫn dùng hai annotation khác:')}</p>
${RESTRICT}
<p>${t('It works for <code>repository.delete</code>. We then ran one JPQL statement, <code>delete from Book b where b.price &lt; 10</code>, with both versions:', 'Với <code>repository.delete</code> thì chạy đúng. Sau đó chúng tôi chạy một câu JPQL là <code>delete from Book b where b.price &lt; 10</code> với cả hai cách:')}</p>
${bang(['', '@SoftDelete', '@SQLDelete + @SQLRestriction'], [
    [t('SQL sent', 'SQL gửi đi'), '<code>update books … set deleted_at=localtimestamp …</code>', '<code>delete from books …</code>'],
    [t('Row afterwards', 'Dòng sau đó'), t('kept, marked as deleted', 'còn, được đánh dấu đã xoá'), `<strong>${t('gone', 'mất thật')}</strong>`],
    [t('Field in Java', 'Trường trong Java'), t('none', 'không có'), t('yes: you can read the time', 'có: đọc được thời điểm')],
  ])}
<p>${t('For a new project choose <code>@SoftDelete</code>. If you meet the older recipe at work, search the code for bulk deletes.', 'Dự án mới thì chọn <code>@SoftDelete</code>. Nếu gặp công thức cũ ở chỗ làm, hãy tìm trong mã các lệnh xoá hàng loạt.')}</p>
${luuY(t('Trap 4: the foreign key no longer protects you.', 'Bẫy 4: khoá ngoại không còn che chở.'), t(
    'A real <code>DELETE</code> of a book with reviews is refused by the database. A soft delete is only an <code>UPDATE</code>, so nothing stops it. We could even add a new review to a deleted book through <code>getReference</code>. If your rule is "a book with open orders cannot be removed", you must check it in the service.',
    'Lệnh <code>DELETE</code> thật với cuốn sách đang có nhận xét sẽ bị cơ sở dữ liệu từ chối. Xoá mềm chỉ là <code>UPDATE</code> nên không có gì cản. Chúng tôi còn thêm được nhận xét mới cho cuốn đã xoá qua <code>getReference</code>. Nếu luật của bạn là "sách còn đơn chưa xong thì không được gỡ", bạn phải tự kiểm trong service.'))}
${luuY(t('Trap 5: soft delete is not privacy.', 'Bẫy 5: xoá mềm không phải là bảo vệ riêng tư.'), t(
    'The data is still there, in the table and in the backups. The page "deleted books" and the restore button are for staff only, so protect them in Chapter 9.',
    'Dữ liệu vẫn còn đó, trong bảng và trong bản sao lưu. Trang "sách đã xoá" và nút khôi phục chỉ dành cho nhân viên, nên hãy khoá lại ở Chương 9.'))}

<h3>${t('Your turn', 'Tự làm')}</h3>
${ds([
    t('Build the project, then repeat the life of a book with your own data. Watch the SQL in the log at each step.', 'Dựng dự án rồi lặp lại vòng đời cuốn sách với dữ liệu của bạn. Xem SQL trong log ở từng bước.'),
    t('Remove <code>@NotFound</code> from <code>Review</code>, delete a book that has a review, and reproduce the exception. Then put it back.', 'Bỏ <code>@NotFound</code> khỏi <code>Review</code>, xoá một cuốn có nhận xét và tạo lại lỗi. Rồi trả lại như cũ.'),
    `${t('Write a job that really deletes books that have been in the trash for more than 365 days and have no reviews.', 'Viết một việc định kỳ xoá thật những cuốn nằm trong thùng rác quá 365 ngày và không có nhận xét nào.')} ${mo(t('Hint', 'Gợi ý'), `<p>${t('Native <code>delete from books b where b.deleted_at &lt; now() - interval \'365 days\' and not exists (…)</code>. Run it as a <code>select</code> first and look at the rows. Scheduling is in lesson 14.2.', 'Dùng SQL gốc <code>delete from books b where b.deleted_at &lt; now() - interval \'365 days\' and not exists (…)</code>. Chạy dạng <code>select</code> trước để xem các dòng. Cách hẹn giờ ở bài 14.2.')}</p>`)}`,
    `<strong>${t('In your own project', 'Trong dự án của bạn')}</strong> ${t('(requirements only): choose one table that needs soft delete and one that does not, and write two sentences of reason for each. For the first: deleted rows leave every list, the unique rule still holds for live rows, staff can restore, a conflict gives 409.', '(chỉ nêu yêu cầu): chọn một bảng cần xoá mềm và một bảng không cần, viết hai câu lý do cho mỗi bảng. Với bảng đầu: dòng đã xoá biến khỏi mọi danh sách, luật duy nhất vẫn đúng với dòng còn sống, nhân viên khôi phục được, đụng nhau thì trả 409.')}`,
  ], 'ol')}
<p><strong>${t('How to know you are done:', 'Tự kiểm đã đúng chưa:')}</strong> ${t('you can delete, add the same ISBN again, and see two rows in <code>psql</code> but one book in the API.', 'bạn xoá được, thêm lại cùng ISBN được, và thấy hai dòng trong <code>psql</code> nhưng chỉ một cuốn qua API.')}</p>

<h3>${t('Words to keep', 'Thuật ngữ')}</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">soft delete</span><span class="v">${t('mark a row as deleted instead of removing it', 'đánh dấu dòng là đã xoá thay vì gỡ hẳn')}</span></div>
  <div class="kv"><span class="k">hard delete</span><span class="v">${t('a real <code>DELETE</code>; the row is gone', '<code>DELETE</code> thật; dòng mất hẳn')}</span></div>
  <div class="kv"><span class="k">partial unique index</span><span class="v">${t('uniqueness checked only on rows that match a condition', 'chỉ kiểm duy nhất trên dòng thoả điều kiện')}</span></div>
  <div class="kv"><span class="k">bulk delete</span><span class="v">${t('one statement that deletes many rows, without loading them', 'một câu lệnh xoá nhiều dòng, không đọc chúng lên')}</span></div>
</div>
<p>${lk('sb-8-8-quiz-xoa-mem', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}. ${t('To know <em>who</em> deleted a book, read', 'Muốn biết <em>ai</em> đã xoá, đọc tiếp')} ${lk('sb-9-9-nhat-ky-thay-doi', t('lesson 9.9, the change history', 'bài 9.9, nhật ký thay đổi'))}.</p>
<p><em>${t(
    'Run for real on 26 December 2026: Spring Boot 4.1.2 with Hibernate 7.4.13, then again with Spring Boot 4.2.1 and Hibernate 7.4.18 (same SQL, same results); PostgreSQL 18.4. The rest of the course uses PostgreSQL 16, which also has partial indexes. <code>SoftDeleteType.TIMESTAMP</code> needs Hibernate 7; the version in Spring Boot 3 does not have it.',
    'Đã chạy thật ngày 26/12/2026: Spring Boot 4.1.2 với Hibernate 7.4.13, rồi chạy lại với Spring Boot 4.2.1 và Hibernate 7.4.18 (SQL giống, kết quả giống); PostgreSQL 18.4. Các bài khác của khoá dùng PostgreSQL 16, bản này cũng có partial index. <code>SoftDeleteType.TIMESTAMP</code> cần Hibernate 7; bản đi với Spring Boot 3 không có.')}</em></p>`,
});

const QUIZ = quizMoi({
  so: '8.8', slug: 'sb-8-8-quiz-xoa-mem', ten: ['Quiz: soft delete', 'Kiểm tra: xoá mềm'], nhan: ['Chapter 8 · Quiz', 'Chương 8 · Kiểm tra'],
  moTa: 'Tám câu về @SoftDelete, partial unique index, khôi phục, quan hệ trỏ tới dòng đã xoá và xoá hàng loạt.',
  cau: [
    Q('8b-1', 'A book with @SoftDelete is removed with repository.delete(book). What does the database receive?|||Một cuốn sách có @SoftDelete bị gỡ bằng repository.delete(book). Cơ sở dữ liệu nhận lệnh gì?', ['DELETE', 'UPDATE', 'TRUNCATE', 'INSERT|||INSERT'], 1, 'Hibernate sends update books set deleted_at=… and keeps the row.|||Hibernate gửi update books set deleted_at=… và giữ dòng lại.'),
    Q('8b-2', 'You only add the column deleted_at and keep the old unique(isbn). What breaks?|||Bạn chỉ thêm cột deleted_at và giữ unique(isbn) cũ. Cái gì hỏng?', ['Deleting any book|||Xoá bất kỳ cuốn nào', 'Reusing a deleted book\'s ISBN|||Dùng lại ISBN của sách đã xoá', 'Listing books that have not been deleted|||Liệt kê các sách chưa bị xoá', 'Changing a price|||Đổi giá'], 1, 'The deleted row still occupies the ISBN.|||Dòng đã xoá vẫn chiếm ISBN.'),
    Q('8b-3', 'Which index keeps "one live book per ISBN"?|||Chỉ mục nào giữ được luật "mỗi ISBN chỉ một cuốn còn sống"?', ['create index … on books (isbn)', 'create unique index … on books (isbn, deleted_at) where deleted_at is null|||create unique index … on books (isbn, deleted_at) where deleted_at is null', 'create unique index … on books (isbn) where deleted_at is null', 'create unique index … on books (deleted_at)'], 2, 'The WHERE clause limits the unique ISBN check to live books. With PostgreSQL\'s default null handling, a unique index on (isbn, deleted_at) allows multiple live rows with the same ISBN because their deleted_at values are null.|||Mệnh đề WHERE giới hạn kiểm tra ISBN duy nhất ở sách còn hiệu lực. Với cách xử lý null mặc định của PostgreSQL, index unique trên (isbn, deleted_at) vẫn cho phép nhiều sách còn hiệu lực cùng ISBN vì deleted_at của chúng đều là null.'),
    Q('8b-4', 'A deleted book has reviews. With a plain @ManyToOne, what happens to reviews.findAll()?|||Cuốn đã xoá có nhận xét. Với @ManyToOne thường, reviews.findAll() ra sao?', ['It skips that review|||Bỏ qua nhận xét đó', 'It throws an exception|||Nó ném ngoại lệ', 'It shows the deleted book|||Hiện cuốn đã xoá', 'It restores the book|||Khôi phục cuốn sách'], 1, 'ObjectRetrievalFailureException: one deleted book breaks the whole list. @NotFound(IGNORE) gives null instead.|||ObjectRetrievalFailureException: một cuốn đã xoá làm hỏng cả danh sách. @NotFound(IGNORE) thì trả null.'),
    Q('8b-5', 'repository.count() gives 2 but a native count(*) gives 3. Why?|||repository.count() ra 2 nhưng count(*) bằng SQL gốc ra 3. Vì sao?', ['The repository reads a stale count from the cache|||Repository đọc số đếm cũ trong cache', 'Native SQL counts the deleted row|||SQL thuần đếm cả dòng đã xoá', 'PostgreSQL is wrong|||PostgreSQL sai', 'One insert failed|||Một lệnh insert bị lỗi'], 1, 'Hibernate adds its condition only to queries it writes itself.|||Hibernate chỉ thêm điều kiện vào truy vấn do chính nó viết.'),
    Q('8b-6', 'With @SQLDelete + @SQLRestriction you run the JPQL "delete from Book b where b.price < 10". Result?|||Với @SQLDelete + @SQLRestriction, bạn chạy JPQL "delete from Book b where b.price < 10". Kết quả?', ['The rows are marked|||Các dòng được đánh dấu', 'The rows are really deleted|||Các dòng bị xoá thật', 'The query raises an exception|||Truy vấn ném ngoại lệ', 'The rows stay unchanged|||Các dòng giữ nguyên'], 1, '@SQLDelete is used only when one entity is deleted. @SoftDelete also handles the bulk case.|||@SQLDelete chỉ được dùng khi xoá từng entity. @SoftDelete xử lý cả trường hợp hàng loạt.'),
    Q('8b-7', 'Restoring a deleted book fails with 409 in the lesson\'s API. What is the most likely reason?|||API trong bài trả 409 khi khôi phục sách đã xoá. Nguyên nhân nào có khả năng cao nhất?', ['The book was never deleted|||Sách chưa từng bị xoá', 'Another live book uses the ISBN|||Một sách còn hiệu lực dùng cùng ISBN', 'Another transaction holds a lock on the books table|||Transaction khác đang khoá bảng books', 'Flyway has not run|||Flyway chưa chạy'], 1, 'The partial unique index refuses a second live row.|||Partial unique index từ chối dòng còn sống thứ hai.'),
    Q('8b-8', 'A user asks you to erase their personal data. Is soft delete enough?|||Người dùng yêu cầu xoá dữ liệu cá nhân. Xoá mềm có đủ không?', ['Yes, normal queries hide the deleted row|||Có, truy vấn thông thường ẩn dòng đã xoá', 'Yes, if the table is small|||Đủ, nếu bảng nhỏ', 'No, the data is still stored|||Không, dữ liệu vẫn còn được lưu', 'Only with a boolean column|||Chỉ khi dùng cột boolean'], 2, 'Hidden is not erased. Remove or overwrite the personal fields.|||Ẩn đi không phải là xoá. Hãy gỡ hoặc ghi đè các trường cá nhân.'),
  ],
});
export default [BAI, QUIZ];
