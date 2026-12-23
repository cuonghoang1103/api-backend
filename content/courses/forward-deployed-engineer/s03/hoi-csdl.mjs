/** 3.2 — CSDL không tài liệu: soi từng cột, hồ sơ trùng, đếm nhân đôi khi nối, hai kiểu ngày. */
import { bai, bang, bash, bay, cauAnh, cl, cs, fd, py, ra, sql, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-2-sql-tren-du-lieu-la', chuong: 3, so: '3.2',
  en: 'Questions to a database nobody has explained', vi: 'Hỏi một CSDL không ai giải thích',
  moTa: 'Profile every column in one minute, find the shops that exist twice, and avoid three ways of counting wrong.|||Soi mọi cột trong một phút, tìm ra những shop có hai hồ sơ, và tránh ba kiểu đếm sai.',
  L: (t, en) => `
<p class="lead">${t(
    'There is no documentation. There never is. The person who designed the tables left two years ago. You can still learn most of it in an hour, if you let the data describe itself before you ask people.',
    'Không có tài liệu. Chỗ nào cũng vậy. Người thiết kế bảng đã nghỉ hai năm trước. Bạn vẫn hiểu được phần lớn trong một giờ, nếu để dữ liệu tự mô tả nó trước, rồi mới hỏi người.')}</p>

<h3>${t('A flat you have just rented', 'Căn nhà vừa thuê')}</h3>
<p>${t('Nobody explains the light switches. You press each one and look what happens. After ten minutes you know nine of twelve, and you ask the owner about the other three. Asking about all twelve would have annoyed him, and he does not remember anyway.', 'Không ai giải thích các công tắc đèn. Bạn bấm từng cái xem gì sáng. Mười phút sau bạn biết chín trên mười hai cái, và chỉ hỏi chủ nhà ba cái còn lại. Hỏi cả mười hai thì chủ nhà bực, mà họ cũng chẳng nhớ.')}</p>

<h3>${t('Press every switch: profile the columns', 'Bấm từng công tắc: soi từng cột')}</h3>
<p>${t('For each column: how much is empty, how many different values, which value is most common. Save as <code>soi_bang.py</code>.', 'Với mỗi cột: trống bao nhiêu, có mấy giá trị khác nhau, giá trị nào hay gặp nhất. Lưu thành <code>soi_bang.py</code>.')}</p>
${py(CODE['soi_bang.py'])}
${bash('python3 soi_bang.py orders')}
${ra(OUT['soi_bang.py'])}
${en ? '<p class="ghi-chu">Columns of the output: column name, share of empty cells, number of different values, most frequent value.</p>' : ''}
<p>${t('Now read it like a detective. Each line tells you something nobody mentioned:', 'Giờ đọc nó như thám tử. Dòng nào cũng nói một điều chưa ai kể:')}</p>
${bang([t('Line', 'Dòng'), t('What it suggests', 'Gợi ra điều gì'), t('Next step', 'Làm gì tiếp')], [
    ['<code>code</code>', t('As many values as rows: this is the key', 'Số giá trị bằng số dòng: đây là khoá'), t('Safe to join on', 'Nối bằng cột này được')],
    ['<code>status</code>', t('{{so_trang_thai}} values: too many for a status', '{{so_trang_thai}} giá trị: quá nhiều cho một trạng thái'), t('Mapping table, lesson 3.4', 'Bảng quy đổi, bài 3.4')],
    ['<code>customer_id</code>', t('One customer has {{shop_lon_don}} orders', 'Một khách có tới {{shop_lon_don}} đơn'), t('You met this shop in lesson 2.3', 'Bạn đã gặp shop này ở bài 2.3')],
    ['<code>delivered_at</code>', t('The most frequent value is written day first', 'Giá trị hay gặp nhất lại viết ngày trước, tháng sau'), t('Two date formats in one column', 'Một cột có hai kiểu ngày')],
    ['<code>note</code>', t('Only 7 different values, and one is "customer changed the address, see Zalo"', 'Chỉ có 7 giá trị khác nhau, có cái ghi "KH đổi địa chỉ, xem zalo"'), t('The real address is not in this table. Ask Linh', 'Địa chỉ đúng không nằm trong bảng này. Hỏi Linh')],
  ])}
<p>${t('The last line is the most dangerous. For those orders the column <code>district</code> is wrong, and nothing in the table says so except a free-text note.', 'Dòng cuối nguy hiểm nhất. Với những đơn đó, cột <code>district</code> là sai, mà trong bảng không có gì báo cho bạn ngoài một dòng ghi chú gõ tay.')}</p>

<h3>${t('Three ways to count wrong', 'Ba kiểu đếm sai')}</h3>
<h4>${t('1. The same shop, twice', '1. Một shop, hai hồ sơ')}</h4>
<p>${t('Names are typed by people. Phone numbers are typed by people too, but digits can be compared once the dots and the +84 are gone. Save as <code>shop_that.py</code>:', 'Tên do người gõ. Số điện thoại cũng do người gõ, nhưng bỏ dấu chấm và +84 đi thì so được. Lưu thành <code>shop_that.py</code>:')}</p>
${py(CODE['shop_that.py'])}
${ra(OUT['shop_that.py'])}
<p>${t('{{ho_so}} records are really {{sdt}} shops. Whoever counts records reports {{shop_trung}} customers too many, and a shop with two records looks half as important as it is. Before you merge anything, ask Hanh: two shops of one family may share a phone.', '{{ho_so}} hồ sơ thật ra là {{sdt}} shop. Ai đếm hồ sơ thì báo thừa {{shop_trung}} khách, và shop có hai hồ sơ trông chỉ quan trọng bằng một nửa. Trước khi gộp, hãy hỏi chị Hạnh: hai shop của một nhà có thể dùng chung số điện thoại.')}</p>
<h4>${t('2. The join that multiplies', '2. Phép nối làm số nhân lên')}</h4>
<p>${t('How many orders were created on 23 November? Join the tickets, because you want to see complaints as well, and the number grows:', 'Ngày 23/11 có bao nhiêu đơn được tạo? Nối thêm bảng phiếu, vì muốn xem luôn ai than phiền, là con số phình ra:')}</p>
${sql(CODE['c32-nhan-doi.sql'])}
${ra(OUT['c32-nhan-doi.sql'])}
<p>${t(`An order with two tickets appears twice. Sum the money after such a join and the customer becomes richer on paper. The full story is in ${cs('postgresql', 'postgresql-6-4-tong-hop-tren-join', 'aggregating over joins')}. Your habit here: count before and after every join, and explain the difference.`, `Đơn có hai phiếu thì hiện hai lần. Cộng tiền sau phép nối như vậy là khách giàu lên trên giấy. Đọc kỹ ở bài ${cs('postgresql', 'postgresql-6-4-tong-hop-tren-join', 'tổng hợp trên JOIN')}. Thói quen cần có: đếm trước và sau mỗi phép nối, và giải thích được phần chênh.`)}</p>
<h4>${t('3. The rows your filter never saw', '3. Những dòng bộ lọc không hề thấy')}</h4>
<p>${t(
    'Look at the first line again: {{dem_thang}}. The filter was <code>LIKE \'2026-11-23%\'</code>. Orders from the old app say <code>23/11/2026</code>, so they were skipped without a word. The true number is <strong>{{don_23}}</strong>. No error, no warning, a quarter of the day missing. This is why lesson 3.4 cleans first and counts later.',
    'Nhìn lại dòng đầu: {{dem_thang}}. Bộ lọc là <code>LIKE \'2026-11-23%\'</code>. Đơn từ app cũ ghi <code>23/11/2026</code>, nên bị bỏ qua mà không ai báo. Con số thật là <strong>{{don_23}}</strong>. Không lỗi, không cảnh báo, mất đứt một phần tư số đơn của ngày. Vì vậy bài 3.4 làm sạch trước, đếm sau.')}</p>

<h3>${t('Now ask people, with three good questions', 'Giờ mới hỏi người, bằng ba câu cho đáng')}</h3>
<ol>
<li>${t('"Who writes into this column: a person, the app, or a nightly job?" It tells you which mistakes to expect.', '"Cột này ai ghi vào: người, app, hay tác vụ chạy đêm?" Câu này cho biết phải chờ loại sai nào.')}</li>
<li>${t('"When did it change?" The old app stopped at some depots and not at others. Data before and after may follow different rules.', '"Nó đổi từ khi nào?" App cũ dừng ở kho này mà chưa dừng ở kho kia. Dữ liệu trước và sau có thể theo hai luật khác nhau.')}</li>
<li>${t('"Which number do you compare with when you want to know if it is right?" That number becomes your test.', '"Khi muốn biết đúng hay sai, anh so với con số nào?" Con số đó thành phép kiểm của bạn.')}</li>
</ol>
${bay(t('Trap — the column that sounds right.', 'Bẫy — cột có tên nghe rất đúng.'), t(
    '<code>promised_date</code> sounds like the date promised to the customer. Perhaps the app only fills it with "created + 1 day" and nobody ever told the customer that day. If you measure punctuality with it, you measure a default value. Ask question 1 before you build a chart.',
    '<code>promised_date</code> nghe như ngày đã hẹn với khách. Có thể app chỉ tự điền "ngày tạo + 1" và chưa ai từng nói với khách ngày đó. Đo đúng hẹn bằng cột này là đo một giá trị mặc định. Hãy hỏi câu số 1 trước khi vẽ biểu đồ.'))}
${cauAnh([
    ['Who fills in this column, a person or the app?', 'Cột này ai điền, người hay app?', 'The first question about any column', 'Câu đầu tiên về mọi cột'],
    ['My count is {{dem_thang}} and yours is {{don_23}}. Can we find out why together?', 'Em đếm ra {{dem_thang}}, anh ra {{don_23}}. Mình cùng tìm vì sao nhé?', 'Your number differs from theirs', 'Khi số của bạn khác số của họ'],
  ], en)}
${tap(en, t('profile the tickets', 'soi bảng phiếu'), 25, `<p>${t('Run <code>python3 soi_bang.py tickets</code>. Write three findings and one question for each of Hanh, Linh and Khoa.', 'Chạy <code>python3 soi_bang.py tickets</code>. Viết ba phát hiện, và một câu hỏi cho mỗi người: chị Hạnh, Linh, anh Khoa.')}</p>`,
    t('every question names a column and a number.', 'câu hỏi nào cũng nêu tên một cột và một con số.'),
    `<p>${t('Findings: {{pct_ma_trong}}% of <code>order_code</code> is empty; <code>type</code> has {{so_loai}} spellings for a handful of kinds; <code>closed_at</code> is empty for a few tickets only, all from the last day. Questions. Hanh: "Who decides what goes into <code>type</code>?" Linh: "When do you leave <code>order_code</code> empty?" Khoa: "Does <code>sender_phone</code> come from Zalo or is it typed?"',
      'Phát hiện: {{pct_ma_trong}}% ô <code>order_code</code> trống; <code>type</code> có {{so_loai}} cách viết cho vài loại; <code>closed_at</code> chỉ trống ở vài phiếu, đều của ngày cuối. Câu hỏi. Chị Hạnh: "Ai quyết cột <code>type</code> ghi gì ạ?" Linh: "Khi nào bạn để trống <code>order_code</code>?" Anh Khoa: "<code>sender_phone</code> lấy từ Zalo hay do người gõ ạ?"')}</p>`)}
${thuatNgu([
    [t('Data profiling', 'Data profiling (soi dữ liệu)'), t('Counting empties, distinct and frequent values for every column', 'Đếm ô trống, số giá trị khác nhau và giá trị hay gặp của từng cột')],
    [t('Fan-out', 'Fan-out (nhân dòng)'), t('One row becomes several after a join', 'Một dòng thành nhiều dòng sau khi nối')],
  ], en)}
${tomTat([
    t('Let the data describe itself, then ask people about what is left.', 'Để dữ liệu tự mô tả, rồi mới hỏi người phần còn lại.'),
    t('Count before and after every join and every filter.', 'Đếm trước và sau mỗi phép nối, mỗi bộ lọc.'),
    t('A missing quarter produces no error message.', 'Mất một phần tư dữ liệu mà không có lỗi nào hiện ra.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-3-excel-lon-xon', t('3.3 when the truth lives in a spreadsheet', '3.3 khi sự thật nằm trong Excel'))}.</p>`,
});
