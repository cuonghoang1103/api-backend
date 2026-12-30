/**
 * Spring Boot — 3.0: bản đồ một request (bổ sung 26/12/2026), đặt TRƯỚC 3.1 để người mới có bức tranh chung trước khi vào chi tiết.
 * Đã chạy thật: Spring Boot 4.1.2 và 4.2.1, OpenJDK 21.0.9, PostgreSQL 18.4 (dấu vết in ra giống nhau).
 */
import { java, sql, props, out } from './_chung.mjs';
import { MAP } from './_bo-sung-ma.mjs';
import { lk, mo, bang, ds, luuY, baiMoi } from './_bo-sung.mjs';

const SO_DO = (t) => out(t(`
 browser / curl / React
        |  GET /books/1                                   ^  200 {"id":1,"title":"Clean Code"}
        v                                                 |
 [ Tomcat ]              receives the connection, picks a thread
        v                                                 ^
 [ 1 Filter ]            runs for every request: CORS, sign-in, logging
        v                                                 ^
 [ DispatcherServlet ]   finds which method owns "GET /books/{id}"; turns JSON into objects and back
        v                                                 ^
 [ 2 Controller ]        reads the request, calls the service, returns data
        v                                                 ^
 [ 3 Service ]           the business rules; opens and closes the transaction
        v                                                 ^
 [ 4 Repository ]        talks to the database
        v                                                 ^
 [ PostgreSQL ]          stores the rows

 [ 5 Error handler ]     when any class above throws: turns the exception into 400, 404, 409…
`, `
 trình duyệt / curl / React
        |  GET /books/1                                   ^  200 {"id":1,"title":"Clean Code"}
        v                                                 |
 [ Tomcat ]              nhận kết nối, chọn một luồng để xử lý
        v                                                 ^
 [ 1 Filter ]            chạy cho mọi request: CORS, đăng nhập, ghi log
        v                                                 ^
 [ DispatcherServlet ]   tìm phương thức phụ trách "GET /books/{id}"; đổi JSON thành đối tượng và ngược lại
        v                                                 ^
 [ 2 Controller ]        đọc request, gọi service, trả dữ liệu
        v                                                 ^
 [ 3 Service ]           luật nghiệp vụ; mở và đóng giao dịch
        v                                                 ^
 [ 4 Repository ]        nói chuyện với cơ sở dữ liệu
        v                                                 ^
 [ PostgreSQL ]          lưu các dòng

 [ 5 Error handler ]     khi lớp nào ở trên ném lỗi: đổi ngoại lệ thành 400, 404, 409…
`));
const OK = out(`
$ curl http://localhost:8080/books/1
{"id":1,"title":"Clean Code"}                                    -> 200

exec-1  1 filter      in   GET /books/1
exec-1  2 controller       id = 1
exec-1  3 service          transaction open? true
exec-1  4 repository       select ... where id = 1
exec-1  1 filter      out  status 200
`);
const K404 = out(`
$ curl http://localhost:8080/books/9
{"detail":"No book with id 9", … "status":404,"title":"Not Found"}   -> 404

exec-3  1 filter      in   GET /books/9
exec-3  2 controller       id = 9
exec-3  3 service          transaction open? true
exec-3  4 repository       select ... where id = 9
exec-3  5 error handler    No book with id 9
exec-3  1 filter      out  status 404
`);
const K400 = out(`
$ curl http://localhost:8080/books/abc                             -> 400

exec-5  1 filter      in   GET /books/abc
exec-5  1 filter      out  status 400
`);
const TAO = sql(`
create table books (id bigint primary key, title text not null);
insert into books values (1, 'Clean Code');
`);

export default baiMoi({
  so: '3.0', slug: 'sb-3-0-ban-do-request',
  ten: ['Map: where one request goes', 'Bản đồ: một request đi qua những đâu'],
  nhan: ['Chapter 3 · Before you start', 'Chương 3 · Trước khi bắt đầu'],
  moTa: 'Sơ đồ chữ và bảng thuật ngữ song ngữ: filter, DispatcherServlet, controller, service, repository, xử lý lỗi. Có dấu vết in ra từ một ứng dụng chạy thật, và mỗi trạm chỉ tới chương sẽ học kỹ.',
  than: (t, en) => `<p class="lead">${t(
    'From here on the course opens one box after another. This short lesson shows all the boxes at once, so you always know where you are. Come back to it whenever a chapter feels lost.',
    'Từ đây khoá học sẽ mở từng chiếc hộp một. Bài ngắn này cho bạn thấy tất cả các hộp cùng lúc, để lúc nào bạn cũng biết mình đang ở đâu. Chương nào thấy lạc thì quay lại đây.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Name the stations a request passes, in order.', 'Kể được các trạm mà một request đi qua, theo thứ tự.'),
    t('Know which station to open when something is wrong.', 'Biết phải mở trạm nào khi có lỗi.'),
  ])}
<p>${t('You do not need to understand the code of each station yet.', 'Bạn chưa cần hiểu mã của từng trạm.')}</p>

<h3>${t('An everyday picture', 'Liên tưởng đời thường')}</h3>
<p>${t(
    'A restaurant. The guard at the door looks at everyone (filter). The host reads the booking and shows you the right table (DispatcherServlet). The waiter takes the order (controller). The kitchen follows the rules of the recipe (service). The store keeper fetches the ingredients (repository) from the store room (database). If something is missing, one person knows how to tell you politely (error handler).',
    'Một nhà hàng. Bảo vệ ở cửa nhìn mọi người vào (filter). Người đón khách đọc phiếu đặt và dẫn tới đúng bàn (DispatcherServlet). Người phục vụ ghi món (controller). Bếp làm theo đúng công thức (service). Thủ kho lấy nguyên liệu (repository) từ kho (cơ sở dữ liệu). Thiếu thứ gì thì có một người biết cách báo cho bạn lịch sự (error handler).')}</p>

<h3>${t('The map', 'Bản đồ')}</h3>
${SO_DO(t)}
<p>${t('The request goes down, the answer comes back up through the same stations.', 'Request đi xuống, câu trả lời đi ngược lên qua đúng các trạm đó.')}</p>

<h3>${t('See it happen', 'Xem nó chạy thật')}</h3>
<p>${t('We put one print line in each station of a tiny app. A book that exists:', 'Chúng tôi đặt một dòng in ở mỗi trạm của một ứng dụng tí hon. Một cuốn sách có thật:')}</p>
${OK}
<p>${t('A book that does not exist. The exception flies past the service and the controller, and the error handler catches it:', 'Một cuốn không tồn tại. Ngoại lệ bay qua service và controller, rồi error handler bắt lấy:')}</p>
${K404}
<p>${t('An id that is not a number. The controller never runs: Spring cannot turn <code>abc</code> into a <code>long</code>, so it answers 400 itself.', 'Một id không phải số. Controller không hề chạy: Spring không đổi được <code>abc</code> thành <code>long</code> nên tự trả 400.')}</p>
${K400}
<p>${t('Notice <code>exec-1</code>: one thread carries one request through the whole trip. This is why a slow query keeps a thread busy (Chapter 16).', 'Để ý <code>exec-1</code>: một luồng (thread) mang một request đi suốt chặng đường. Vì vậy một truy vấn chậm giữ luôn cả luồng đó (Chương 16).')}</p>

<h3>${t('Who does what, and where you will learn it', 'Ai làm gì, và học kỹ ở đâu')}</h3>
${bang([t('Station', 'Trạm'), t('Its job', 'Việc của nó'), t('Not its job', 'Không phải việc của nó'), t('Lesson', 'Bài')], [
    ['Filter', t('checks that apply to every address', 'kiểm tra áp dụng cho mọi địa chỉ'), t('business rules', 'luật nghiệp vụ'), `${lk('sb-4-4-dispatcher-servlet', '4.4')}, ${lk('sb-9-1-security-filter-chain', '9.1')}`],
    ['DispatcherServlet', t('finds the method; JSON in and out', 'tìm phương thức; JSON vào và ra'), t('nothing you write', 'thứ bạn phải viết'), lk('sb-4-4-dispatcher-servlet', '4.4')],
    ['Controller', t('HTTP: address, input, status', 'HTTP: địa chỉ, đầu vào, mã trạng thái'), 'SQL', lk('sb-4-1-restcontroller', '4.1')],
    ['Service', t('rules, transaction', 'luật, giao dịch'), t('reading headers', 'đọc header'), `${lk('sb-3-3-stereotype', '3.3')}, ${lk('sb-6-5-transaction', '6.5')}`],
    ['Repository', t('queries', 'truy vấn'), t('deciding who may see the row', 'quyết định ai được xem dòng đó'), lk('sb-6-1-entity-repository', '6.1')],
    ['Error handler', t('exception → status and message', 'ngoại lệ → mã trạng thái và lời báo'), t('hiding bugs', 'giấu lỗi lập trình'), lk('sb-5-2-exception-handler-spring', '5.2')],
  ])}
<p>${t(
    'And who creates these objects and hands them to each other? You never wrote <code>new BookService(...)</code>. The Spring container did it when the app started. That is the subject of this chapter, starting with',
    'Vậy ai tạo ra các đối tượng này và đưa chúng cho nhau? Bạn chưa hề viết <code>new BookService(...)</code>. Container của Spring đã làm việc đó lúc ứng dụng khởi động. Đó chính là chủ đề của chương này, bắt đầu từ')} ${lk('sb-3-1-ioc-container', t('lesson 3.1', 'bài 3.1'))}.</p>

<h3>${t('Use the map to find a bug', 'Dùng bản đồ để tìm lỗi')}</h3>
${bang([t('What you see', 'Bạn thấy'), t('Look here first', 'Xem chỗ này trước')], [
    [t('"Connection refused"', '"Connection refused"'), t('The app is not running, or the port is wrong. No station was reached.', 'Ứng dụng chưa chạy, hoặc sai cổng. Chưa tới trạm nào.')],
    ['401 / 403', t('Filter (Spring Security)', 'Filter (Spring Security)')],
    [t('404 and nothing printed by the controller', '404 mà controller không in gì'), t('DispatcherServlet found no method for that address: check the path. A right path with the wrong verb gives 405 instead.', 'DispatcherServlet không tìm ra phương thức nào cho địa chỉ đó: kiểm lại đường dẫn. Đúng đường dẫn mà sai phương thức HTTP thì là 405.')],
    ['400', t('The input could not be read or is not valid.', 'Không đọc được đầu vào hoặc đầu vào không hợp lệ.')],
    ['500', t('Your code threw something nobody handled. Read the log, from the last "Caused by".', 'Mã của bạn ném ra lỗi mà không ai xử lý. Đọc log, từ dòng "Caused by" cuối cùng.')],
  ])}
${luuY(t('Trap: everything in the controller.', 'Bẫy: dồn hết vào controller.'), t(
    'The app still runs, and for one screen it even looks simpler. Then a scheduled job needs the same rule, and the rule is locked inside a method that only answers HTTP. Put the rule in the service from the first day.',
    'Ứng dụng vẫn chạy, và với một màn hình thì trông còn gọn hơn. Tới lúc một việc hẹn giờ cần đúng luật đó, luật lại bị nhốt trong một phương thức chỉ biết trả lời HTTP. Hãy đặt luật vào service ngay từ ngày đầu.'))}

<h3>${t('The app of this lesson', 'Ứng dụng của bài')}</h3>
${mo('TripApplication.java', java(MAP.TripApplication))}
${mo(t('Table and settings', 'Bảng và cấu hình'), TAO + props(MAP['application.properties']))}

<h3>${t('Your turn', 'Tự làm')}</h3>
${ds([
    t('Close this page and draw the map from memory. Compare.', 'Đóng trang này lại và vẽ bản đồ theo trí nhớ. Rồi so.'),
    `${t('For each one, name the station that should do it: (a) refuse a price below 0, (b) check the token, (c) turn "book not found" into 404, (d) order the books by title.', 'Với mỗi việc, nói trạm nào nên làm: (a) từ chối giá dưới 0, (b) kiểm token, (c) đổi "không tìm thấy sách" thành 404, (d) sắp xếp sách theo tên.')} ${mo(t('Answer', 'Đáp án'), `<p>${t('(a) validation at the controller\'s input, and the rule again in the service or the table; (b) filter; (c) error handler; (d) repository, in the SQL.', '(a) kiểm ở đầu vào của controller, và luật nằm thêm ở service hoặc trong bảng; (b) filter; (c) error handler; (d) repository, ngay trong SQL.')}</p>`)}`,
    t('Take one address of your own project and write its trip in five lines, like the trace above.', 'Lấy một địa chỉ trong dự án của bạn và viết hành trình của nó trong năm dòng, giống dấu vết ở trên.'),
  ], 'ol')}

<h3>${t('Two-language glossary', 'Bảng thuật ngữ hai thứ tiếng')}</h3>
${bang(['English', 'Tiếng Việt', t('In one line', 'Một dòng')], [
    ['request / response', 'yêu cầu / phản hồi', t('what the client asks / what the server answers', 'điều phía gọi hỏi / điều máy chủ trả lời')],
    ['endpoint', 'điểm cuối', t('one address plus one verb, for example GET /books/{id}', 'một địa chỉ cộng một phương thức HTTP, ví dụ GET /books/{id}')],
    ['layer', 'tầng', t('a group of classes with the same kind of job', 'nhóm lớp làm cùng một loại việc')],
    ['bean', 'bean', t('an object created and kept by Spring', 'đối tượng do Spring tạo và giữ')],
    ['container', 'bộ chứa', t('the part of Spring that creates beans and connects them', 'phần của Spring tạo ra bean và nối chúng với nhau')],
    ['dependency injection', 'tiêm phụ thuộc', t('Spring passes the needed object into the constructor', 'Spring đưa đối tượng cần dùng vào constructor')],
    ['transaction', 'giao dịch', t('several changes that succeed or fail together', 'nhiều thay đổi cùng thành công hoặc cùng huỷ')],
    ['thread', 'luồng', t('one line of work inside the program', 'một dòng công việc bên trong chương trình')],
    ['exception', 'ngoại lệ', t('an error object that jumps out of a method', 'đối tượng báo lỗi, nhảy ra khỏi phương thức')],
  ])}
<p><em>${t(
    'Run for real on 26 December 2026 with Spring Boot 4.1.2 and 4.2.1, OpenJDK 21.0.9, PostgreSQL 18.4. The trace was the same in both.',
    'Đã chạy thật ngày 26/12/2026 với Spring Boot 4.1.2 và 4.2.1, OpenJDK 21.0.9, PostgreSQL 18.4. Dấu vết in ra giống nhau ở cả hai bản.')}</em></p>`,
});
