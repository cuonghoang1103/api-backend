import { task } from './_chung.mjs';
import { moduleOf, text, list, count, source, hidden } from './_chung2.mjs';

export default moduleOf('rx-moc-1', '35', 'H', [
task('project','Repair board with grouped tickets~Bảng phiếu sửa chữa theo ca',`
const shifts = [
  { name:'Sáng', jobs:[
    { id:'A1', device:'Quạt', minutes:0 },
    { id:'A3', device:'Quạt', minutes:15, urgent:true }
  ] },
  { name:'Chiều', jobs:[] },
  { name:'Tối', jobs:[{ id:'B2', device:'Đèn bàn', minutes:5 }] }
];

function Summary({ shifts }) {
  const all = shifts.reduce((n, shift) => n + shift.jobs.length, 0);
  const urgent = shifts.reduce((n, shift) =>
    n + shift.jobs.filter(job => job.urgent).length, 0);
  return (
    <aside aria-label="Tổng hợp">
      <p>Tổng phiếu {all}</p>
      <p>Cần gấp {urgent}</p>
    </aside>
  );
}

function Job({ job }) {
  return <li>
    <h3>{job.id} · {job.device}</h3>
    <p>{job.minutes} phút</p>
    {job.urgent && <strong>Gấp</strong>}
  </li>;
}

function Shift({ name, jobs }) {
  return <section aria-label={name}>
    <h2>{name} ({jobs.length})</h2>
    {jobs.length === 0
      ? <p>Chưa có phiếu</p>
      : <ol>{jobs.map(job => <Job key={job.id} job={job} />)}</ol>}
  </section>;
}

export default function App() {
  return <main>
    <h1>Quầy sửa chữa</h1>
    <Summary shifts={shifts} />
    {shifts.map(shift => <Shift key={shift.name} {...shift} />)}
  </main>;
}`,
['{jobs.length === 0\n      ? <p>Chưa có phiếu</p>\n      : <ol>{jobs.map(job => <Job key={job.id} job={job} />)}</ol>}','<p>Chưa có phiếu</p>','<ol>{jobs.map(job => <Job key={job.device} job={job} />)}</ol>'],
'A repair desk needs a board for three shifts. Two fans arrive in the morning and the technician must distinguish the urgent one. An empty afternoon still needs a heading for the handover.~Quầy sửa chữa cần bảng cho ba ca. Buổi sáng nhận hai quạt và kỹ thuật viên phải phân biệt chiếc cần sửa gấp. Buổi chiều trống vẫn cần tiêu đề để bàn giao.',
['Build App → Shift → Job. Give each shift a named section and an h2 with its name and count in parentheses.~Dựng App → Shift → Job. Mỗi ca có section tên ca và h2 gồm tên cùng số lượng trong ngoặc.','Show Chưa có phiếu instead of a list for an empty shift. Otherwise render an ordered list in input order.~Ca trống hiện Chưa có phiếu thay danh sách. Ca có phiếu hiện danh sách đánh số theo thứ tự đầu vào.','Calculate the overall and urgent ticket counts in Summary. Show Tổng phiếu 3 and Cần gấp 1.~Trong Summary, tính số phiếu toàn quầy và số phiếu gấp. Hiện Tổng phiếu 3 và Cần gấp 1.','Use an h3 with id, spaced dot and device, then a paragraph with minutes and phút. Only urgent jobs get strong Gấp.~Dùng h3 gồm id, dấu chấm giữa có cách và device, rồi đoạn văn gồm minutes và phút. Chỉ phiếu gấp có strong Gấp.'],
['Read the morning board.~Kỹ thuật viên mở bảng sáng.','The result is Sáng (2), A1 · Quạt, A3 · Quạt.~Dưới tiêu đề “Sáng (2)”, họ thấy hai phiếu “A1 · Quạt” và “A3 · Quạt”.'],
'Keep shift names and job ids as stable keys. Treat the data as read-only. The board is a static preview.~Giữ tên ca và id phiếu làm khóa ổn định. Chỉ đọc dữ liệu. Bảng là bản xem trước tĩnh.',
['Draw the three levels on paper. App owns the shift order, Shift owns each section and Job presents a single repair ticket.~Vẽ ba tầng lên giấy. App quản lý thứ tự ca, Shift quản lý từng phần và Job trình bày một phiếu sửa chữa.',
'Trace the morning data twice, once for the count and once for the rows. The two fans have distinct identifiers and different urgency.~Theo dõi dữ liệu sáng hai lượt, một lượt cho số lượng và một lượt cho các dòng. Hai quạt khác định danh và mức khẩn.',
'Check the afternoon before building its list. An explicit empty message makes a missing workload distinguishable from a broken page.~Kiểm ca chiều trước khi dựng danh sách. Thông báo trống rõ ràng giúp phân biệt chưa có việc với trang hỏng.',
'Keep zero minutes visible because the first fan has already been inspected. Only the second job supplies the optional urgency flag. The summary counts every ticket once. The empty shift contributes zero, and only A3 contributes to the urgent total.~Giữ số phút bằng không vì quạt đầu đã kiểm tra xong. Chỉ phiếu thứ hai truyền cờ khẩn tùy chọn. Bảng tổng hợp đếm mỗi phiếu một lần. Ca chiều có 0 phiếu, còn A3 là phiếu gấp duy nhất trong ngày.',
'Keying by device collides for the fans. The hidden source check catches that shortcut and the empty shift check rejects an empty list.~Dùng thiết bị làm khóa gây trùng hai quạt. Ca kiểm mã ẩn bắt cách này và kiểm ca trống từ chối danh sách rỗng.',
'Extract the shift header as a separate component when another screen also needs it. The current header is short and belongs to Shift.~Tách đầu ca thành component riêng khi màn hình khác cũng cần. Đầu ca hiện ngắn và thuộc Shift.'],
[list('aside p',['Tổng phiếu 3','Cần gấp 1']),list('h2',['Sáng (2)','Chiều (0)','Tối (1)']),list('h3',['A1 · Quạt','A3 · Quạt','B2 · Đèn bàn']),text('li:nth-child(2) strong','Gấp'),count('strong',1),text('section[aria-label="Chiều"] p','Chưa có phiếu'),hidden(count('section[aria-label="Chiều"] ol',0)),hidden(list('li p',['0 phút','15 phút','5 phút'])),hidden(source('<Job\\s+key=\\{job\\.id\\}'))])
]);
