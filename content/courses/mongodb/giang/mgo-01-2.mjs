/** Giảng theo slide — bài 1.2 (deck mgo-01-2, 20 slide). EN giải thích rõ từng slide; VI tự nhiên cho người mới. */
import { walkMgo } from '../_slides.mjs';

export default walkMgo(
  'mgo-01-2',
  'BSON types: Date, Decimal128, int vs double and the money trap',
  'Kiểu BSON: Date, Decimal128, int với double và bẫy tiền',
  [
    [
      1,
      'BSON types: Date, Decimal128, int vs double & the money trap',
      `<p>Lesson 1.2 dives into BSON types — the binary format MongoDB uses under the hood. Even without SQL columns, every single value carries a type tag, and picking the wrong one causes silent bugs in prices, filters, and daily reports. Every command and output in this deck was run on a real MongoDB 8.0 server.</p>`,
      `<p>Bài 1.2 đi sâu vào các kiểu dữ liệu <strong>BSON</strong> (định dạng nhị phân mà MongoDB dùng bên dưới). Dù không có cột như SQL, mỗi giá trị vẫn mang một thẻ kiểu riêng, và chọn sai kiểu sẽ gây lỗi âm thầm ở giá tiền, bộ lọc và báo cáo ngày. Mọi lệnh và kết quả trong bộ slide này đều chạy thật trên máy chủ MongoDB 8.0.</p>`,
    ],
    [
      2,
      'What you will get from this lesson',
      `<p>Four big themes carry the whole lesson: client-chosen types and <strong>type bracketing</strong>, why money breaks in <code>double</code> and belongs in <code>Decimal128</code>, how UTC <code>Date</code> values affect daily reports, and how 64-bit <code>Long</code> values behave in JavaScript and JSON.</p><p>If you remember only two sentences from today, make them the green box: <strong>money is Decimal128</strong> and <strong>time is Date in UTC</strong>.</p>`,
      `<p>Bốn trục chính xuyên suốt cả bài: kiểu do phía client quyết định và <strong>type bracketing</strong> (so sánh theo nhóm kiểu), vì sao tiền hỏng trong <code>double</code> và phải dùng <code>Decimal128</code>, cách <code>Date</code> lưu theo UTC ảnh hưởng báo cáo ngày, và cách số nguyên 64-bit <code>Long</code> hành xử trong JavaScript và JSON.</p><p>Nếu chỉ nhớ đúng hai câu sau buổi học, hãy nhớ hộp xanh: <strong>tiền là Decimal128</strong> và <strong>thời gian là Date theo UTC</strong>.</p>`,
    ],
    [
      3,
      'Everyday picture: a shop till vs a calculator',
      `<p>Think of <code>Decimal128</code> as a shop till holding exact notes and coins down to the last đồng, and <code>double</code> as a scientific pocket calculator that trades tiny binary rounding errors for speed. Both are great tools — nobody builds rocket trajectories on a cash register — but you never let a scientific calculator keep the shop’s accounting books.</p>`,
      `<p>Hãy hình dung <code>Decimal128</code> như két tiền ngoài cửa hàng đếm chính xác từng tờ tiền, đồng xu đến tận đồng cuối cùng; còn <code>double</code> (số thực dấu phẩy động nhị phân 64-bit) giống máy tính bỏ túi khoa học, chấp nhận sai số nhỏ để tính nhanh. Cả hai đều có ích — chẳng ai dùng két tiền tính quỹ đạo tên lửa — nhưng tuyệt đối không giao sổ sách cửa hàng cho máy tính bỏ túi.</p>`,
    ],
    [
      4,
      'The BSON types you will actually use',
      `<p>This table lists the everyday BSON types, their <code>$type</code> aliases, and how you write them in <code>mongosh</code> or Node.js. Notice how MongoDB distinguishes <code>int</code> (32-bit), <code>long</code> (64-bit), <code>double</code> (64-bit float), and <code>decimal</code> (<code>Decimal128</code>), alongside <code>string</code>, <code>date</code>, <code>objectId</code>, and binary data.</p><p>Remember the blue note: because there are no rigid columns, two documents in the same collection can hold different types in the same field unless you add a validator.</p>`,
      `<p>Bảng này tóm gọn những kiểu BSON bạn dùng hằng ngày, tên rút gọn trong toán tử <code>$type</code> và cách viết trong <code>mongosh</code> / Node.js. Để ý MongoDB tách rõ <code>int</code> (32-bit), <code>long</code> (64-bit), <code>double</code> (số thực 64-bit) và <code>decimal</code> (<code>Decimal128</code>), bên cạnh <code>string</code>, <code>date</code>, <code>objectId</code> và dữ liệu nhị phân.</p><p>Nhớ hộp xanh: vì không có cột cố định, hai tài liệu cùng collection hoàn toàn có thể lưu khác kiểu ở cùng một trường nếu bạn chưa gắn validator.</p>`,
    ],
    [
      5,
      'Who decides the type? The client',
      `<p>We insert one document with the number 5 written eight different ways and ask MongoDB what <code>$type</code> it stored for each field. The surprise is <code>c: 5.0</code>: even though you typed a decimal point, MongoDB stored it as an <code>int</code>, because JavaScript only has one number type and the driver encodes 32-bit whole numbers as <code>int</code> and everything else as <code>double</code>.</p><p>To force a specific BSON type in JS, wrap it explicitly with <code>Double()</code>, <code>Long()</code>, or <code>Decimal128()</code>. Statically typed drivers like Java and Spring Boot infer types from your Java classes (<code>int</code>, <code>long</code>, <code>double</code>, <code>BigDecimal</code>).</p>`,
      `<p>Ta chèn một tài liệu ghi số 5 theo tám cách khác nhau rồi hỏi MongoDB mỗi trường mang <code>$type</code> gì. Bất ngờ nằm ở <code>c: 5.0</code>: dù bạn gõ dấu chấm thập phân, nó vẫn được lưu thành <code>int</code>, bởi JavaScript chỉ có một kiểu số nên <code>mongosh</code> và driver Node.js tự biến số nguyên vừa 32-bit thành <code>int</code>, còn lại thành <code>double</code>.</p><p>Muốn ép đúng kiểu BSON trong JS, bạn phải bọc tường minh bằng <code>Double()</code>, <code>Long()</code> hay <code>Decimal128()</code>. Còn Java/Spring Boot quyết định theo kiểu khai báo Java (<code>int</code>, <code>long</code>, <code>double</code>, <code>BigDecimal</code> — bài 8.4 sẽ kiểm chứng kỹ).</p>`,
    ],
    [
      6,
      'Type bracketing: numbers compare, strings vanish',
      `<p>All numeric BSON types compare by mathematical value across one another, so querying <code>5</code> matches <code>int</code>, <code>long</code>, <code>double</code>, and <code>decimal</code> at once. A string like <code>'5'</code>, however, never matches <code>5</code> or even <code>{ $gt: 3 }</code>.</p><p>MongoDB calls this <strong>type bracketing</strong>: comparison operators only scan values in the same type family. That is why a web form that accidentally submits <code>"price": "150000"</code> as text makes the product disappear from every price filter.</p>`,
      `<p>Các kiểu số BSON so sánh theo giá trị toán học với nhau, nên truy vấn số <code>5</code> khớp cùng lúc cả <code>int</code>, <code>long</code>, <code>double</code> lẫn <code>decimal</code>. Nhưng chuỗi <code>'5'</code> không bao giờ khớp <code>5</code>, thậm chí không khớp cả <code>{ $gt: 3 }</code>.</p><p>MongoDB gọi cơ chế này là <strong>type bracketing</strong> (so sánh theo nhóm kiểu): toán tử so sánh chỉ quét trong cùng nhóm kiểu chứ không tự ép chuỗi thành số. Đó là lý do khi một biểu mẫu gửi nhầm <code>"price": "150000"</code> dạng chữ, sản phẩm biến mất khỏi mọi bộ lọc giá.</p>`,
    ],
    [
      7,
      'The money trap: 0.1 + 0.2 in MongoDB',
      `<p>Summing <code>0.1</code> and <code>0.2</code> inside MongoDB shows the trap live: the <code>decimal</code> group returns exact <code>Decimal128('0.3')</code>, while the <code>double</code> group returns <code>0.30000000000000004</code>. Adding a <code>$match</code> for <code>Decimal128('0.3')</code> keeps only the decimal row and silently drops the double row.</p><p>This is not a JavaScript or MongoDB quirk — every language using IEEE 754 binary floating point behaves the exact same way.</p>`,
      `<p>Cộng <code>0.1</code> và <code>0.2</code> ngay trên MongoDB cho thấy bẫy tiền rõ mồn một: nhóm <code>decimal</code> ra đúng <code>Decimal128('0.3')</code>, còn nhóm <code>double</code> ra <code>0.30000000000000004</code>. Nếu nối thêm <code>$match</code> tìm đúng <code>0.3</code>, chỉ dòng <code>decimal</code> lọt qua còn dòng <code>double</code> bị rớt.</p><p>Đây không phải lỗi của JavaScript hay MongoDB — mọi ngôn ngữ dùng số thực nhị phân chuẩn IEEE 754 đều ra y hệt, đơn giản vì dùng sai công cụ cho tiền bạc.</p>`,
    ],
    [
      8,
      'Why floats drift — and how CT Shop stays exact',
      `<p>Just as <code>1/3</code> repeats forever in base 10, <code>0.1</code> repeats forever in base 2 (<code>0.000110011…</code>). A <code>double</code> keeps only 53 bits of precision, so summing <code>0.1</code> one million times lands on <code>100000.00000133288</code> — off by 0.0000013.</p><p><code>Decimal128</code> stores 34 base-10 significant digits directly. In CT Shop, every order total is <code>Decimal128</code>, so the full revenue aggregation returns an exact <code>Decimal128('36926959600')</code>.</p>`,
      `<p>Giống như <code>1/3</code> lặp vô tận trong hệ thập phân, <code>0.1</code> lặp mãi không dừng trong hệ nhị phân (<code>0.000110011…</code>). Kiểu <code>double</code> chỉ giữ 53 bit nên phải cắt gần đúng; cộng <code>0.1</code> một triệu lần ra <code>100000.00000133288</code>, lệch 0,0000013 — đủ làm hỏng báo cáo đối soát thuế hay hoa hồng.</p><p><code>Decimal128</code> lưu trực tiếp 34 chữ số cơ số 10 nên luôn chính xác. Trong dự án CT Shop, mọi giá và tổng đơn đều là <code>Decimal128</code>, giúp tổng doanh thu ra đúng <code>Decimal128('36926959600')</code> và giữ nguyên kiểu <code>decimal</code>.</p>`,
    ],
    [
      9,
      'Real incidents: tiny rounding errors at scale',
      `<p>Floating-point and rounding drift is not an academic curiosity. In 1982–1983, the Vancouver Stock Exchange recomputed its index ~3,000 times a day and truncated to three decimal places; losing less than 0.001 per trade dragged the index from 1000 down to 524.811 before a weekend fix restored it to 1098.892.</p><p>Even more tragically, on 25 February 1991 in Dhahran, a Patriot missile battery ran for 100 hours accumulating binary error on a 0.1-second clock tick — drifting by a third of a second and failing to intercept a missile, killing 28 soldiers.</p>`,
      `<p>Sai số làm tròn không phải chuyện lý thuyết sách vở. Năm 1982–1983, Sở giao dịch chứng khoán Vancouver tính lại chỉ số khoảng 3.000 lần mỗi ngày rồi cắt bớt còn 3 chữ số thập phân; mỗi lần mất chưa tới 0,001 nhưng lặp hàng triệu lần đã kéo chỉ số từ 1000 tụt xuống 524,811, đến khi sửa cuối tuần 25–28/11 mới bật lại 1098,892.</p><p>Bi thảm hơn, ngày 25/02/1991 tại Dhahran, khẩu đội tên lửa Patriot chạy liên tục 100 giờ bị trôi đồng hồ khoảng 1/3 giây vì nhịp 0,1 giây không biểu diễn chính xác trong hệ nhị phân, khiến đánh chặn thất bại và 28 binh sĩ thiệt mạng.</p>`,
    ],
    [
      10,
      'Mixed types in one field: the quiet bug',
      `<p>When an admin form writes plain JavaScript numbers for prices, <code>150000</code> becomes <code>int</code>, <code>149999.5</code> becomes <code>double</code>, and <code>3000000000</code> also becomes <code>double</code> because it exceeds the 32-bit integer maximum (~2.1 billion).</p><p>Suddenly one field contains two different BSON types: a <code>$type: 'int'</code> filter misses two of the three products, and a Java class mapping <code>price</code> to <code>Integer</code> crashes. Pick one type per field and enforce it with a <code>bsonType</code> validator in Lesson 1.3.</p>`,
      `<p>Khi một form quản trị lưu giá bằng số JavaScript thường, <code>150000</code> thành <code>int</code>, <code>149999.5</code> thành <code>double</code>, và <code>3000000000</code> cũng thành <code>double</code> vì vượt ngưỡng số nguyên 32-bit (~2,1 tỉ).</p><p>Thế là cùng một trường <code>price</code> bị trộn hai kiểu: lọc <code>$type: 'int'</code> bỏ sót hai sản phẩm, còn lớp Java ánh xạ sang <code>Integer</code> sẽ lỗi ngay. Nguyên tắc: chốt duy nhất một kiểu cho mỗi trường và khóa chặt bằng validator <code>bsonType</code> ở bài 1.3.</p>`,
    ],
    [
      11,
      '64-bit integers and JavaScript’s 2^53 ceiling',
      `<p>Because every JavaScript <code>Number</code> is an IEEE 754 double, it can represent integers accurately only up to <code>2^53</code> (9,007,199,254,740,992). One step higher, <code>9007199254740993</code> silently rounds down to <code>9007199254740992</code>, whereas BSON <code>Long</code> preserves all 64 bits.</p><p>This directly affects external 64-bit IDs like Twitter/Discord Snowflake IDs or bank transaction numbers: store them as <code>Long</code> or <code>string</code>, and never let them pass through a plain JS number.</p>`,
      `<p>Vì mọi số <code>Number</code> trong JavaScript bản chất là <code>double</code>, nó chỉ giữ chính xác số nguyên tới ngưỡng <code>2^53</code> (9.007.199.254.740.992). Vượt thêm đúng 1 đơn vị, <code>9007199254740993</code> âm thầm bị làm tròn thành <code>…992</code>, trong khi BSON <code>Long</code> giữ trọn 64 bit.</p><p>Lỗi này rất hay gặp khi lưu mã định danh 64-bit từ hệ thống ngoài như Snowflake ID (Twitter, Discord) hay mã giao dịch ngân hàng: hãy lưu bằng <code>Long</code> hoặc chuỗi, tuyệt đối không cho đi qua số JS thường.</p>`,
    ],
    [
      12,
      'Trap: “I’ll store money as integer đồng”',
      `<p>Many developers try to dodge floats by storing whole đồng as integers. That stays exact only while every writer sends whole đồng and nobody ever divides — the moment you apply 8% VAT, a 15% discount, USD cents, or a JS calculation producing <code>149999.5</code>, your field splits silently into mixed <code>int</code> and <code>double</code>.</p><p>Integer minor units are a valid pattern used by payment gateways, but they require strict team-wide discipline. <code>Decimal128</code> is the safe default you cannot break by accident.</p>`,
      `<p>Nhiều lập trình viên nghĩ cách né float bằng cách lưu tiền thành số nguyên đồng. Cách này chỉ chính xác miễn là mọi nơi ghi đều dùng đồng chẵn và không ai chia — chỉ cần dính thuế VAT 8%, giảm giá 15%, giá USD có xu hay một chỗ tính ra <code>149999.5</code> là trường lập tức bị tách thành hỗn hợp <code>int</code>/<code>double</code>.</p><p>Lưu đơn vị tiền tệ nhỏ nhất bằng số nguyên vẫn là thiết kế tốt ở các cổng thanh toán, nhưng đòi hỏi kỷ luật nghiêm cả đội. Với đa số dự án, <code>Decimal128</code> là mặc định an toàn khó làm sai nhất.</p>`,
    ],
    [
      13,
      'Dates: one instant, always UTC',
      `<p>A BSON <code>Date</code> stores a single 64-bit count of milliseconds since 1 January 1970 UTC — it carries <strong>no time zone</strong>. Passing <code>2026-11-24T08:00:00+07:00</code> stores <code>01:00:00.000Z</code>: the exact same moment in time on a UTC clock.</p><p>Look at CT Shop order <code>_id: 1</code> on the timeline: created at <code>03:54</code> on 14 October in Vietnam, its UTC timestamp is still <code>20:54</code> on 13 October — two different calendar days for the exact same instant.</p>`,
      `<p>Một giá trị <code>Date</code> trong BSON chỉ lưu con số 64-bit đếm số mili giây từ 00:00 ngày 01/01/1970 theo chuẩn <strong>UTC</strong> (giờ phối hợp quốc tế) và <strong>không lưu kèm múi giờ</strong>. Đưa vào 08:00 giờ Hà Nội (+07:00) thì MongoDB lưu thành 01:00 UTC — cùng một thời điểm, khác mặt đồng hồ.</p><p>Nhìn đơn hàng <code>_id: 1</code> của CT Shop trên trục thời gian: khách đặt lúc 03:54 sáng 14/10 theo giờ Việt Nam, nhưng trên đồng hồ UTC vẫn là 20:54 tối 13/10 — cùng một khoảnh khắc mà khác hẳn ngày lịch.</p>`,
    ],
    [
      14,
      'The 6 vs 9 daily report bug',
      `<p>Counting CT Shop orders on 14 October with UTC midnight boundaries returns <strong>6</strong>; using Vietnam <code>+07:00</code> midnight boundaries returns <strong>9</strong>. Both queries are technically valid, but the UTC query misses early-morning Vietnam orders (00:00–07:00 VN) because they fell on 13 October UTC.</p><p>Follow the golden rule for dates: <strong>store UTC, convert at the edges</strong> — pass explicit <code>+07:00</code> boundaries in queries, or use <code>timezone: 'Asia/Ho_Chi_Minh'</code> in aggregation pipelines (Chapter 5).</p>`,
      `<p>Đếm số đơn CT Shop ngày 14/10 với mốc nửa đêm UTC cho ra <strong>6 đơn</strong>; đổi mốc sang giờ Việt Nam <code>+07:00</code> lại cho ra <strong>9 đơn</strong>. Cả hai câu lệnh đều đúng cú pháp nhưng trả lời hai câu hỏi khác nhau: mốc UTC đã bỏ qua khung 00:00–07:00 sáng giờ Việt Nam vì lúc đó bên UTC vẫn là ngày 13/10.</p><p>Quy tắc vàng cho ngày giờ: <strong>lưu UTC trong database, chuyển đổi múi giờ ở hai đầu</strong> (ranh giới truy vấn và giao diện người dùng), và luôn ghi rõ múi giờ <code>+07:00</code> hoặc <code>Asia/Ho_Chi_Minh</code>.</p>`,
    ],
    [
      15,
      'Dates stored as strings & BSON sort order',
      `<p>If one API saves <code>"2026-11-24"</code> as a plain string while another saves a real BSON <code>Date</code>, range queries like <code>$gte: new Date('2026-11-01')</code> skip the string document completely due to type bracketing.</p><p>Sorting also surprises you: BSON compares type rank before value, and <code>String</code> (rank 3) always sorts before <code>Date</code> (rank 9). You do not need to memorise all 11 ranks — just remember never to mix strings and Dates in the same field.</p>`,
      `<p>Nếu một API lưu thẳng chuỗi <code>"2026-11-24"</code> từ form trong khi nhánh khác lưu <code>Date</code> thật, truy vấn lọc khoảng ngày <code>$gte: new Date(...)</code> sẽ bỏ qua hoàn toàn tài liệu dạng chuỗi do cơ chế <strong>type bracketing</strong>.</p><p>Lệnh <code>sort</code> cũng sẽ nói dối bạn vì BSON sắp xếp theo thứ tự loại kiểu trước khi so giá trị, mà <code>String</code> (hạng 3) luôn đứng trước <code>Date</code> (hạng 9). Bạn không cần học thuộc cả 11 hạng — chỉ cần nhớ đừng bao giờ trộn chuỗi và <code>Date</code> trong cùng một trường.</p>`,
    ],
    [
      16,
      'JSON loses types; Extended JSON keeps them',
      `<p>Plain JSON only knows strings, numbers, booleans, null, arrays, and objects. Passing BSON values straight to <code>JSON.stringify</code> turns <code>Date</code> into a string (causing the string-date bug if sent back) and leaks a <code>Long</code>’s internal <code>{"high":0,"low":5,"unsigned":false}</code> structure.</p><p><strong>Extended JSON (EJSON)</strong> wraps typed values in <code>$</code>-keys (<code>$date</code>, <code>$numberDecimal</code>, <code>$numberLong</code>) so tools like <code>mongoexport</code> and <code>mongoimport</code> survive a round trip. For public REST APIs, convert explicitly to clean strings and parse back on input.</p>`,
      `<p>JSON thuần chỉ biết chuỗi, số, boolean, null, mảng và object. Đưa thẳng dữ liệu BSON qua <code>JSON.stringify</code> sẽ biến <code>Date</code> thành chuỗi (client gửi ngược lại là dính ngay lỗi ngày-dạng-chuỗi) và làm rò rỉ ruột bên trong của <code>Long</code> thành <code>{"high":0,"low":5,"unsigned":false}</code>.</p><p><strong>Extended JSON (EJSON)</strong> bọc mỗi kiểu bằng khóa bắt đầu bằng dấu <code>$</code> (<code>$date</code>, <code>$numberDecimal</code>, <code>$numberLong</code>) để giữ nguyên kiểu khi xuất nhập qua <code>mongoexport</code>/<code>mongoimport</code>. Còn với REST API công khai, hãy chuyển tường minh sang chuỗi sạch rồi phân tích ngược lại khi nhận dữ liệu.</p>`,
    ],
    [
      17,
      'At work: “The monthly report is off by 3 đồng”',
      `<p>When accounting reports that your monthly revenue total is 3 đồng higher than the payment gateway, walk through three concrete checks: audit <code>$type</code> on <code>total</code> to catch legacy <code>double</code> documents, verify UTC vs Vietnam <code>+07:00</code> day cutoffs, and check status filters for typos like Lesson 0.1’s <code>stauts</code>.</p><p>Once you spot bad types, run a one-time <code>$toDecimal</code> pipeline migration (Chapter 2) and lock the field with a <code>bsonType</code> validator so the bug never returns.</p>`,
      `<p>Khi kế toán báo tổng doanh thu tháng trên hệ thống của bạn lệch 3 đồng so với cổng thanh toán, hãy đi đúng 3 bước kiểm tra: thống kê <code>$type</code> của trường <code>total</code> xem có tài liệu <code>double</code> cũ nào lọt vào không, kiểm tra ranh giới ngày UTC hay giờ Việt Nam <code>+07:00</code>, và rà lại bộ lọc trạng thái xem có bị dính tài liệu gõ sai kiểu <code>stauts</code> ở bài 0.1 không.</p><p>Tìm ra thủ phạm rồi thì chạy chuyển đổi một lần bằng <code>$toDecimal</code> (Chương 2) và gắn validator <code>bsonType: 'decimal'</code> để chặn vĩnh viễn.</p>`,
    ],
    [
      18,
      'Practice: 4 hands-on challenges (25 min)',
      `<p>Try all four hands-on exercises in <code>mongosh</code> before checking the green box: multiply <code>19.9</code> by 3 as double vs Decimal128, count October 2026 CT Shop orders in Vietnam time, find and convert non-decimal prices in <code>ch1.gia</code> using a pipeline <code>updateMany</code>, and diagnose a leaked <code>Long</code> object in a Node.js API response.</p><p>You have mastered this lesson once you can explain the 6 vs 9 order count and why CT Shop stores <code>total</code> as <code>Decimal128</code>.</p>`,
      `<p>Hãy tự gõ chạy cả 4 bài tập thực hành trong <code>mongosh</code> trước khi xem đáp án ở hộp xanh: nhân <code>19.9</code> với 3 giữa <code>double</code> và <code>Decimal128</code>, đếm đơn CT Shop tháng 10/2026 theo giờ Việt Nam, lọc và chuyển đổi các giá không phải <code>decimal</code> trong <code>ch1.gia</code> bằng pipeline <code>updateMany</code>, và bắt bệnh API Node.js trả về ruột object <code>Long</code>.</p><p>Bạn coi như nắm vững bài khi tự giải thích trôi chảy kết quả 6 so với 9 và lý do CT Shop dùng <code>Decimal128</code>.</p>`,
    ],
    [
      19,
      'Check yourself — interview edition',
      `<p>These three questions combine the five real interview prompts from this lesson: storing money and explaining <code>0.1 + 0.2</code>, debugging missing rows in a price filter caused by type bracketing, and handling UTC dates, Vietnam daily reports, and Extended JSON.</p><p>Pause, answer each one aloud in two sentences, then compare against the green box.</p>`,
      `<p>Ba câu hỏi này gộp đủ các tình huống phỏng vấn backend hay hỏi nhất về BSON: lưu tiền và giải thích <code>0.1 + 0.2</code>, xử lý truy vấn lọc giá bị thiếu sản phẩm do trộn kiểu và <strong>type bracketing</strong>, cùng cách lưu ngày giờ UTC, làm báo cáo theo ngày Việt Nam và công dụng của <strong>Extended JSON</strong>.</p><p>Hãy dừng lại tự trả lời thành tiếng trước khi đối chiếu với hộp xanh.</p>`,
    ],
    [
      20,
      'Summary',
      `<p>Wrap-up of Lesson 1.2: writers pick BSON types, money belongs in <code>Decimal128</code>, time belongs in UTC <code>Date</code> converted at the edges, mixed types break filters and sorts silently, and public APIs must convert BSON types explicitly instead of relying on raw <code>JSON.stringify</code>.</p><p>Next up is Lesson 1.3: JSON Schema validation with <code>bsonType</code>, so the database itself enforces every rule we learned today.</p>`,
      `<p>Tổng kết bài 1.2: phía ghi quyết định kiểu BSON, tiền luôn dùng <code>Decimal128</code>, thời gian luôn lưu <code>Date</code> theo UTC và quy đổi múi giờ ở hai đầu, trộn kiểu làm hỏng bộ lọc lẫn sắp xếp âm thầm, còn API công khai cần chuyển đổi kiểu tường minh thay vì phó mặc cho <code>JSON.stringify</code>.</p><p>Bài tiếp theo là 1.3: dùng JSON Schema validator với <code>bsonType</code> để tự cơ sở dữ liệu gác cổng cho mọi quy tắc vừa học.</p>`,
    ],
  ],
);
