/** FDE 3.2 — đếm đúng trên dữ liệu bừa bộn. */
import { CO_TRANG, kq, kqAn, ma, mod, pg, tn } from './_chung.mjs';

const T = { thuTu: true };
export default mod('fde-3-2-sql-tren-du-lieu-la', '3.2 Counting on messy data', [
  pg({
    ...CO_TRANG, t: 'How many shops are there really?', k: 'EASY', p: 8, kn: ['normalising a key', 'HAVING'], tag: ['cleaning', 'group-by'],
    en: '<p>The same shop was entered twice under different names. Phone numbers are written with dots, spaces or <code>+84</code>. Return <code>phone, records</code> for every phone that has more than one record, phone in the form <code>0900000010</code>, ordered by phone.</p><p>New to <code>HAVING</code>? Read <a href="/courses/postgresql/learn/postgresql-6-3-having-filter">this PostgreSQL lesson</a> first.</p>',
    vi: '<p>Một shop bị nhập hai hồ sơ với hai tên khác nhau. Số điện thoại có chỗ viết dấu chấm, dấu cách, hoặc <code>+84</code>. Trả về <code>phone, records</code> cho mỗi số có từ hai hồ sơ, số viết dạng <code>0900000010</code>, sắp theo phone.</p><p>Chưa gặp <code>HAVING</code> bao giờ? Đọc <a href="/courses/postgresql/learn/postgresql-6-3-having-filter">bài này của khoá PostgreSQL</a> trước.</p>',
    yc: [['Remove everything that is not a digit.', 'Bỏ mọi ký tự không phải chữ số.'], ['A leading <code>84</code> becomes <code>0</code>.', '<code>84</code> ở đầu đổi thành <code>0</code>.']],
    giai: `SELECT regexp_replace(regexp_replace(phone, '\\D', '', 'g'), '^84', '0') AS phone,   -- digits only, then +84 -> 0
       count(*) AS records
FROM customers
GROUP BY 1
HAVING count(*) > 1
ORDER BY 1;`,
    kiem: [kq(['Two shops with two records each', 'Hai shop, mỗi shop hai hồ sơ'], T), kqAn(['A third spelling arrives', 'Thêm một cách viết thứ ba'], "INSERT INTO customers VALUES (7, 'Tiệm bánh minh', '+84 900 000 033')", T), kqAn(['Only one duplicate left', 'Chỉ còn một shop trùng'], 'DELETE FROM customers WHERE id = 5', T)],
    sai: ['SELECT phone, count(*) AS records FROM customers GROUP BY phone HAVING count(*) > 1 ORDER BY phone', "SELECT regexp_replace(phone, '\\D', '', 'g') AS phone, count(*) AS records FROM customers GROUP BY 1 HAVING count(*) > 1 ORDER BY 1"],
    gy: [['HAVING keeps only some groups, after GROUP BY has counted them.', 'HAVING chỉ giữ lại một số nhóm, sau khi GROUP BY đã đếm xong.'], ["regexp_replace(x, '\\D', '', 'g') keeps only digits.", "regexp_replace(x, '\\D', '', 'g') chỉ giữ chữ số."], ["Wrap it in a second regexp_replace with '^84'.", "Bọc thêm một regexp_replace nữa với '^84'."]],
    lhg: [['Forgetting the flag g: only the first dot disappears.', 'Quên cờ g: chỉ dấu chấm đầu tiên biến mất.'], ['Grouping by name: "Tiem Sach Nam" and "Tiệm Sách Nam" stay apart.', 'Gom theo tên: "Tiem Sach Nam" và "Tiệm Sách Nam" vẫn là hai.']],
    gt: ['<p>Names are typed by people and cannot be compared. Once a phone number is reduced to its digits it can. Ask the customer before you merge: two shops may share one phone.</p>', '<p>Tên do người gõ nên không so được. Số điện thoại rút về chữ số thì so được. Hãy hỏi khách trước khi gộp: hai shop có thể dùng chung một số.</p>'],
    tn: [tn('normalise', 'đưa về một dạng chuẩn')],
  }),
  pg({
    ...CO_TRANG, t: 'Orders per day with two date formats', k: 'MEDIUM', p: 12, kn: ['CASE', 'to_date'], tag: ['cleaning', 'dates'],
    en: '<p><code>created_at</code> holds two formats: <code>2026-11-23 08:10:00</code> and <code>23/11/2026 09:05</code>. Return <code>day, orders</code> (day as a date), ordered by day. Every order must be counted.</p>',
    vi: '<p><code>created_at</code> có hai kiểu: <code>2026-11-23 08:10:00</code> và <code>23/11/2026 09:05</code>. Trả về <code>day, orders</code> (day kiểu date), sắp theo ngày. Đơn nào cũng phải được đếm.</p>',
    yc: [['Two rows, eight orders in total.', 'Hai dòng, tổng cộng tám đơn.'], ['Decide by the shape of the text, for example with <code>LIKE</code>.', 'Phân biệt theo hình dạng của chữ, ví dụ bằng <code>LIKE</code>.']],
    giai: `SELECT CASE WHEN created_at LIKE '__/__/%'
            THEN to_date(left(created_at, 10), 'DD/MM/YYYY')      -- the old app
            ELSE left(created_at, 10)::date END AS day,           -- the new app
       count(*) AS orders
FROM orders
GROUP BY 1
ORDER BY 1;`,
    kiem: [kq(['4 and 4', '4 và 4'], T), kqAn(['Orders from December, both formats', 'Đơn tháng 12, cả hai kiểu'], "INSERT INTO orders VALUES ('CT118101', '01/12/2026 08:00', 1, '0', 'DELIVERED'), ('CT118102', '2026-12-01 09:00:00', 1, '0', 'DELIVERED')", T), kqAn(['Only old-app orders', 'Chỉ còn đơn của app cũ'], "DELETE FROM orders WHERE created_at LIKE '2026-%'", T)],
    sai: ["SELECT left(created_at, 10)::date AS day, count(*) AS orders FROM orders WHERE created_at LIKE '2026-%' GROUP BY 1 ORDER BY 1", 'SELECT left(created_at, 10) AS day, count(*) AS orders FROM orders GROUP BY 1 ORDER BY 1'],
    gy: [["'01/12/2026' is the first of December: day comes first.", "'01/12/2026' là ngày 1 tháng 12: ngày đứng trước."], ["to_date(text, 'DD/MM/YYYY') for one shape, ::date for the other.", "to_date(chữ, 'DD/MM/YYYY') cho kiểu này, ::date cho kiểu kia."]],
    lhg: [['Filtering with LIKE 2026-%: half of the orders vanish without an error.', 'Lọc bằng LIKE 2026-%: nửa số đơn biến mất mà không có lỗi.'], ['Casting 01/12/2026 directly: PostgreSQL may read it as 12 January.', 'Ép thẳng 01/12/2026: PostgreSQL có thể hiểu là ngày 12 tháng 1.']],
    gt: ['<p>First decide which format you have, then convert it with that format. A filter that misses rows never complains, so compare the sum with <code>count(*)</code> of the table.</p>', '<p>Xác định kiểu trước, rồi đổi đúng theo kiểu đó. Bộ lọc bỏ sót dòng thì không bao giờ báo, nên hãy so tổng với <code>count(*)</code> của cả bảng.</p>'],
    tn: [tn('format', 'kiểu viết')],
  }),
  pg({
    ...CO_TRANG, t: 'Clean status, and nothing silently lost', k: 'MEDIUM', p: 12, kn: ['LEFT JOIN', 'COALESCE'], tag: ['cleaning', 'join'],
    en: '<p>Count orders per clean status with <code>status_map</code>. A status that is missing from the map must show up as <code>UNKNOWN</code>, not disappear. Return <code>clean, orders</code>, most orders first, then by name.</p>',
    vi: '<p>Đếm đơn theo trạng thái sạch, dùng <code>status_map</code>. Trạng thái chưa có trong bảng quy đổi phải hiện ra là <code>UNKNOWN</code>, không được biến mất. Trả về <code>clean, orders</code>, nhiều nhất lên trước, rồi theo tên.</p>',
    yc: [['Every order appears in exactly one group.', 'Đơn nào cũng nằm trong đúng một nhóm.'], ['Use the mapping table, not a long CASE.', 'Dùng bảng quy đổi, đừng viết CASE dài.']],
    giai: `SELECT coalesce(m.clean, 'UNKNOWN') AS clean, count(*) AS orders
FROM orders o
LEFT JOIN status_map m ON m.raw = o.status      -- LEFT: keeps orders whose status is not in the map
GROUP BY 1
ORDER BY orders DESC, clean;`,
    kiem: [kq(['Four groups', 'Bốn nhóm'], T), kqAn(['A nineteenth spelling', 'Cách viết thứ mười chín'], "INSERT INTO orders VALUES ('CT118103', '2026-11-25 08:00:00', 1, '0', 'Giao rồi')", T), ma(['Uses status_map', 'Có dùng status_map'], 'status_map')],
    sai: ['SELECT m.clean, count(*) AS orders FROM orders o JOIN status_map m ON m.raw = o.status GROUP BY 1 ORDER BY orders DESC, clean', "SELECT CASE WHEN status ILIKE '%giao%' OR status = 'DELIVERED' THEN 'DA_GIAO' ELSE 'UNKNOWN' END AS clean, count(*) AS orders FROM orders GROUP BY 1 ORDER BY orders DESC, clean"],
    gy: [['Which join keeps rows without a partner?', 'Phép nối nào giữ lại dòng không có cặp?'], ["coalesce(m.clean, 'UNKNOWN') names the lost ones.", "coalesce(m.clean, 'UNKNOWN') đặt tên cho phần bị lạc."]],
    lhg: [['An inner JOIN: new spellings vanish and the total shrinks.', 'JOIN thường: cách viết mới biến mất và tổng bị hụt.'], ["Guessing with ILIKE '%giao%': \"Đang giao\" becomes delivered.", "Đoán bằng ILIKE '%giao%': \"Đang giao\" bị tính là đã giao."]],
    gt: ['<p>The map says what people decided, the LEFT JOIN shows what nobody has decided yet. An UNKNOWN group in the morning report is a question for the customer.</p>', '<p>Bảng quy đổi ghi điều người ta đã quyết, LEFT JOIN cho thấy điều chưa ai quyết. Sáng ra thấy nhóm UNKNOWN là có một câu cần hỏi khách.</p>'],
    tn: [tn('mapping table', 'bảng quy đổi')],
  }),
  pg({
    ...CO_TRANG, t: 'Money that does not multiply', k: 'HARD', p: 15, kn: ['fan-out', 'EXISTS'], tag: ['join', 'cleaning'],
    en: '<p>What is the total cash on delivery of all orders that have <b>at least one ticket</b>? <code>cod_amount</code> is text: <code>190000</code> or <code>350.000đ</code>. Return one row <code>orders, cod_total</code>.</p>',
    vi: '<p>Tổng tiền thu hộ của mọi đơn có <b>ít nhất một phiếu</b> là bao nhiêu? <code>cod_amount</code> là chữ: <code>190000</code> hoặc <code>350.000đ</code>. Trả về một dòng <code>orders, cod_total</code>.</p>',
    yc: [['An order with two tickets counts once.', 'Đơn có hai phiếu chỉ tính một lần.'], ['Turn the text into a number by keeping the digits.', 'Đổi chữ thành số bằng cách giữ lại các chữ số.']],
    giai: `SELECT count(*) AS orders,
       sum(regexp_replace(o.cod_amount, '\\D', '', 'g')::bigint) AS cod_total
FROM orders o
WHERE EXISTS (SELECT 1 FROM tickets t WHERE t.order_code = o.code);   -- asks "is there one?", never multiplies rows`,
    kiem: [kq(['Three orders', 'Ba đơn']), kqAn(['A third ticket for the same order changes nothing', 'Thêm phiếu thứ ba cho cùng đơn thì không đổi gì'], "INSERT INTO tickets VALUES (6006, 'CT118002', 'alo'), (6007, 'CT118008', 'cảm ơn')"), kqAn(['Ticket with a code that does not exist', 'Phiếu mang mã không có thật'], "INSERT INTO tickets VALUES (6008, 'CT999999', 'nhầm mã')")],
    sai: ["SELECT count(*) AS orders, sum(regexp_replace(o.cod_amount, '\\D', '', 'g')::bigint) AS cod_total FROM orders o JOIN tickets t ON t.order_code = o.code", "SELECT count(DISTINCT o.code) AS orders, sum(regexp_replace(o.cod_amount, '\\D', '', 'g')::bigint) AS cod_total FROM orders o JOIN tickets t ON t.order_code = o.code"],
    gy: [['Join and look at the rows before you sum: which order appears twice?', 'Nối rồi nhìn các dòng trước khi cộng: đơn nào hiện hai lần?'], ['EXISTS filters orders without adding rows.', 'EXISTS lọc đơn mà không thêm dòng.']],
    lhg: [['count(DISTINCT code) repairs the count, but the money is still doubled.', 'count(DISTINCT code) sửa được số đếm, còn tiền vẫn bị nhân đôi.'], ['Casting 350.000đ directly to a number fails.', 'Ép thẳng 350.000đ sang số thì lỗi.']],
    gt: ['<p>If you only need to know whether a partner exists, do not join. EXISTS answers yes or no and every order stays one row.</p>', '<p>Chỉ cần biết có cặp hay không thì đừng nối. EXISTS trả lời có hoặc không, và mỗi đơn vẫn là một dòng.</p>'],
    tn: [tn('fan-out', 'nhân dòng sau khi nối')],
  }),
]);
