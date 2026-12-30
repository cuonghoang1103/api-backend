import { worked, lesson, q, text, prop, hidden, click, type } from './_moi.mjs';

export default lesson('rx-4-2-khong-can','5 6 12 15 20','EEMMH',
'A print shop reports inconsistent previews. Staff see the previous document for a moment after choosing another one.~Nhà in báo bản xem trước thiếu nhất quán. Khi nhân viên chọn tài liệu khác, màn hình vẫn hiện bản cũ trong chốc lát.',
['State changes during a new render~Giá trị thay đổi khi React render lại',
['The clerk opens a new document.~Nhân viên mở tài liệu mới.','The current document determines the preview.~Nội dung xem trước phụ thuộc tài liệu đang mở.'],
q("let price=4, copies=2;\nconst previous=price*copies;\ncopies=3;\n[previous,price*copies].join(', ')",'Which totals are available?~Hai phép đọc cho ra tổng nào?','8, 12|12, 12|8, 8|4, 3','The old calculation remains eight. Multiplication with the latest count gives twelve.~Kết quả tính trước vẫn là 8. Khi nhân với số bản mới, chương trình nhận được 12.'),
q("const sent=[];\nfunction print(id){sent.push(id)}\nconst preview=['A','B','C'];\nprint(preview[1]);\nsent.join(', ')",'Which documents are printed?~Nhà in nhận lệnh in tài liệu nào?','B|A, B, C|A|C','Only the explicit print call writes to sent. Building the preview list has no printing effect.~Chỉ lời gọi print mới ghi vào sent. Việc tạo danh sách xem trước không phát lệnh in.'),
['Start with the values available before the clerk changes the number of copies. Price is fixed and the first calculation uses two copies.~Bạn đọc hai giá trị có trước khi nhân viên sửa số bản in. Giá mỗi bản giữ nguyên và phép tính đầu dùng hai bản.',
'Changing copies does not change the number already assigned to previous. A new multiplication reads the updated value instead.~Việc đổi copies không tác động đến số đã gán cho previous. Phép nhân mới đọc số bản đã thay đổi và cho kết quả khác.',
'In a component the same distinction matters when a render reads state. The preview can calculate the total immediately from the current inputs.~Trong component, bạn cũng cần phân biệt kết quả cũ với dữ liệu đang có. Bản xem trước có thể tính tổng ngay trong lúc render từ giá và số bản hiện tại.',
'For printing, follow the explicit call site. Selecting a document for preview should only display its content until the clerk deliberately requests a print.~Với lệnh in, hãy tìm nơi chương trình gọi hàm. Khi nhân viên chọn tài liệu, họ chỉ muốn xem nội dung cho đến lúc chủ động bấm nút in.',
'Choosing twelve twice assumes a constant tracks an expression. That misses the difference between a stored result and a fresh calculation.~Nếu chọn hai số 12, bạn đã giả định biến tự theo dõi biểu thức đã tạo ra nó. Giá trị cũ vẫn còn trong previous.',
'An effect can synchronize a separate printer status display when the selection changes. The print operation itself belongs in the click handler.~Bạn có thể dùng effect để đồng bộ màn hình trạng thái máy in khi đổi lựa chọn. Lệnh in thực sự nên xuất phát từ cú bấm.']],
[
worked('a','Previewing the cost of extra copies~Tính tiền khi in thêm bản',`
export default function App() {
  const [copies,setCopies] = React.useState(2);
  const cost = copies * 4;
  return <main>
    <button onClick={()=>setCopies(copies+1)}>Thêm bản</button>
    <p>Tổng {cost}</p>
  </main>;
}`,['copies * 4','8','copies + 4'],
'A clerk adds copies to a print order. The total remains at the original price.~Nhân viên thêm bản in vào đơn hàng. Tổng tiền vẫn giữ nguyên như lúc đầu.',
['Show the current total at four units per copy. Each click adds one copy.~Mỗi lần nhân viên bấm “Thêm bản”, số bản tăng một. Tổng tiền phải tính theo giá 4 đơn vị mỗi bản.'],
['The clerk adds a third copy.~Nhân viên bấm “Thêm bản” khi đang có hai bản.','The total changes to 12.~Dòng tổng tiền đổi thành “Tổng 12”.'],
['Locate the two inputs to the price calculation. The component knows the number of copies and the price per copy is fixed throughout this order.~Bạn tìm hai đầu vào của phép tính. Component đã có số bản hiện tại và nhà in giữ nguyên đơn giá trong suốt đơn hàng.',
'Read the existing click handler. It requests the next number of copies, which will be available when React calls the component again.~Hàm xử lý nút bấm yêu cầu tăng số bản. Khi React gọi lại component, biến copies sẽ chứa số mới để tính chi phí.',
'Multiply those inputs during rendering. The paragraph can show the correct price without waiting for a second update from an effect.~Bạn nhân hai giá trị ngay lúc render. Đoạn văn có thể hiển thị giá đúng mà không phải chờ một effect gửi thêm yêu cầu cập nhật state.',
'At four copies the clerk should see sixteen. The new number is calculated from the latest count, independently of how many clicks preceded it.~Khi nhân viên thêm đến bản thứ tư, tổng phải là 16. Phép tính chỉ cần số bản hiện tại, dù trước đó người dùng đã bấm bao nhiêu lần.',
'Adding the price to the count gives seven after the first click. The hidden fourth copy check catches the same arithmetic mistake.~Nếu cộng số bản với đơn giá, lần bấm đầu cho ra 7. Ca ẩn kiểm giá của bốn bản cũng phát hiện phép tính sai này.',
'Store a separate agreed price when the customer locks a quote. The live preview here can always use the current count and the fixed price per copy.~Nếu khách đã chốt báo giá, bạn có thể lưu riêng giá đã thỏa thuận. Bản xem trước này luôn dùng số bản hiện tại.'],
[text('p','Tổng 8'),text('p','Tổng 12',click('button')),hidden(text('p','Tổng 16',click('button'),click('button')))]),
worked('c','Notes follow the wrong print job~Ghi chú đi theo nhầm đơn in',`
function Editor({job}) {
  const [note,setNote] = React.useState('');
  return <section>
    <h2>{job}</h2>
    <input aria-label="Ghi chú" value={note} onChange={e=>setNote(e.target.value)} />
    <p>{note || 'Trống'}</p>
  </section>;
}
export default function App() {
  const [job,setJob] = React.useState('A');
  return <main>
    <button onClick={()=>setJob(job==='A'?'B':'A')}>Đổi đơn</button>
    <Editor key={job} job={job} />
  </main>;
}`,['key={job}','key="order"','key={job.length}'],
'A printer types a paper instruction on order A. Switching to B carries the note into a different order.~Nhân viên ghi loại giấy cho đơn A. Khi họ chuyển sang B, ghi chú cũ xuất hiện trên đơn khác.',
['Keep typing local to Editor. Each change of order must start with an empty field and the text Trống.~Giữ state của ô nhập trong Editor. Mỗi lần đổi đơn, ô phải trống và dòng xem trước phải ghi “Trống”.','Keep the selected order visible in the heading.~Tiêu đề phải ghi mã đơn đang chọn.'],
['The clerk writes “Mờ” on A and switches to B.~Nhân viên gõ “Mờ” trên đơn A rồi bấm “Đổi đơn”.','The heading shows B and the note is empty.~Tiêu đề hiện B và ô ghi chú rỗng.'],
['Trace the note from the input into Editor. React preserves that state as long as the component occupies the same position with the same identity.~Bạn theo dõi chữ trong ô nhập tới state của Editor. React giữ state khi component ở cùng vị trí và vẫn có cùng định danh.',
'The parent already knows the active order. Its identifier changes every time the clerk moves from one job to another.~Component cha đã biết mã đơn đang mở. Mỗi lần nhân viên chuyển sang đơn khác, mã này thay đổi theo lựa chọn trên màn hình.',
'Use that identifier to give each order a separate editor identity. React discards the old instance and initializes the new note from the empty string.~Bạn dùng mã đơn để phân biệt các phiên bản Editor. React gỡ phiên bản cũ rồi khởi tạo ghi chú cho phiên bản mới bằng chuỗi rỗng.',
'Returning to A creates another fresh editor. The business rule explicitly discards the original draft instead of restoring it when the clerk returns.~Khi nhân viên quay về A, React tạo một Editor mới. Quy tắc của nhà in yêu cầu bỏ bản nháp cũ ngay khi người dùng chuyển đơn.',
'The length of either identifier is one. The hidden return trip catches that shortcut because both jobs would share a single instance.~Hai mã đều dài một ký tự. Ca ẩn chuyển qua B rồi trở về A bắt lỗi dùng độ dài làm key vì cả hai đơn sẽ dùng chung một Editor.',
'Keep a draft by job id in the parent when users need to resume unfinished notes. This shop explicitly starts fresh on every switch.~Nếu nhân viên cần sửa tiếp ghi chú cũ, bạn có thể giữ từng bản nháp theo mã đơn trong component cha. Nhà in này yêu cầu bắt đầu lại.'],
[text('p','Mờ',type('input','Mờ')),text('h2','B',click('button')),hidden(prop('input','value','',type('input','Mờ'),click('button'))),hidden(text('p','Trống',click('button'),type('input','Mờ'),click('button')))]),
worked('d','Printing only after an explicit request~Chỉ in khi nhân viên yêu cầu',`
export default function App() {
  const [page,setPage] = React.useState('A');
  const [printed,setPrinted] = React.useState([]);
  function print() {
    setPrinted(old => [...old,page]);
  }
  return <main>
    <button onClick={()=>setPage(page==='A'?'B':'A')}>Xem trang</button>
    <button onClick={print}>In</button>
    <p>{printed.join(', ') || 'Chưa in'}</p>
  </main>;
}`,['onClick={print}','onClick={undefined}','onClick={()=>setPrinted([page])}'],
'A print assistant previews several pages before choosing which to print. The print history should record only deliberate requests.~Nhân viên xem qua nhiều trang trước khi chọn trang cần in. Nhật ký chỉ được ghi những lần họ chủ động yêu cầu in.',
['Each press of In records the current page. Keep duplicate requests and preserve the order.~Mỗi lần bấm “In”, nhật ký phải thêm trang hiện tại. Nếu nhân viên in cùng trang nhiều lần, nhật ký phải ghi đủ từng lần.','Previewing a different page must leave the history intact.~Khi nhân viên xem trang khác, nhật ký in phải giữ nguyên.'],
['The clerk previews B and clicks In twice.~Nhân viên chuyển sang B rồi bấm “In” hai lần.','The history reads B, B.~Nhật ký ghi “B, B”.'],
['Separate the selection event from the request to print. The first changes the preview, while the second commits a deliberate action to the history.~Bạn tách hai thao tác. Khi chọn trang, người dùng chỉ đổi bản xem trước. Khi bấm in, họ mới yêu cầu ghi một mục vào nhật ký.',
'Inspect the print function. It takes the page visible during this render and adds it to a new array based on the previous history.~Hàm print đọc trang hiện tại rồi thêm mã trang vào một mảng mới chứa tất cả mục trước đó. Mỗi lần bấm có thể thêm cùng một mã.',
'Attach the existing function to the print control. React calls it only on a click, so a preview change cannot silently trigger printing.~Bạn gắn hàm có sẵn vào nút in. React gọi hàm khi người dùng bấm nút, nên việc đổi trang xem trước không phát sinh lệnh in.',
'Two clicks on the same page represent two physical copies. The history should preserve both entries even though the selection did not change.~Hai lần bấm trên cùng một trang tương ứng hai bản in. Nhật ký phải giữ đủ hai mục dù người dùng không đổi trang giữa hai lần bấm.',
'Replacing the array loses the first request. The hidden repeated print check expects two entries and catches the missing copy.~Nếu thay cả mảng bằng trang mới, yêu cầu đầu tiên sẽ mất. Ca ẩn bấm in hai lần phát hiện nhật ký thiếu một bản.',
'An effect could synchronize a live thumbnail with a preview device. The irreversible print action should remain tied to a user request for a specific page.~Bạn có thể dùng effect để đồng bộ hình thu nhỏ với thiết bị xem trước. Lệnh in cần gắn với thao tác chủ động của người dùng.'],
[text('p','Chưa in',click('button')),text('p','A',click('button',1)),hidden(text('p','B, B',click('button'),click('button',1),click('button',1)))]),
worked('e','Resetting a quote when the paper changes~Đặt lại báo giá khi đổi loại giấy',`
function Quote({paper}) {
  const [quantity,setQuantity] = React.useState(1);
  const total = quantity * paper.price;
  return <section>
    <h2>{paper.name}</h2>
    <button onClick={()=>setQuantity(quantity+1)}>Thêm</button>
    <p>{quantity} bản · {total}</p>
  </section>;
}
export default function App() {
  const [premium,setPremium] = React.useState(false);
  const paper = premium ? {name:'Bóng',price:6} : {name:'Mờ',price:4};
  return <main>
    <button onClick={()=>setPremium(!premium)}>Đổi giấy</button>
    <Quote key={paper.name} paper={paper} />
  </main>;
}`,['key={paper.name}','key="paper"','key={paper.name.length>0}'],
'A clerk quotes a new paper type after adding several copies. The customer wants each new quote to start with one copy.~Nhân viên đổi loại giấy sau khi thêm nhiều bản in. Khách muốn mỗi báo giá mới bắt đầu từ một bản.',
['Start with one matte copy at 4. Each click on Thêm adds a copy and recalculates the total.~Ban đầu khách thấy một bản giấy mờ giá 4. Mỗi lần bấm “Thêm”, số bản tăng và tổng tiền đổi theo.','Switch between Mờ and Bóng, priced at 6. Reset the quantity at each switch.~Nút “Đổi giấy” chuyển giữa Mờ và Bóng. Giấy bóng có giá 6. Mỗi lần đổi, số bản trở về 1.'],
['The clerk adds a copy and changes paper.~Nhân viên thêm một bản rồi đổi giấy.','The new quote reads 1 bản · 6.~Báo giá mới ghi “1 bản · 6”.'],
['Find which information must survive a paper change. App owns the selected type, whereas the number of copies belongs to a single quote.~Bạn xác định thông tin nào phải giữ khi đổi giấy. App quản lý loại giấy đang chọn, còn số bản chỉ có ý nghĩa trong một báo giá.',
'The paper object is created during rendering. Its name is stable for the same type and changes when the clerk switches to the other one.~Mỗi lần render, App tạo object giấy mới. Tên giấy giữ nguyên khi người dùng chọn cùng loại và đổi khi họ chuyển sang loại khác.',
'Use the type name to identify Quote. A changed key starts the new quote from the initial quantity before the first heading and total appear.~Bạn dùng tên loại giấy để phân biệt Quote. Khi key đổi, báo giá mới bắt đầu từ một bản ngay trong lần render đầu tiên của loại giấy đó.',
'The total follows the current quantity and price. A second glossy copy should cost twelve, and the next switch should restore one matte copy.~Tổng tiền phụ thuộc số bản và đơn giá. Hai bản giấy bóng có giá 12. Khi nhân viên đổi giấy lần nữa, màn hình trở về một bản giấy mờ.',
'Using a boolean that only checks whether a name exists gives both types the same identity. The hidden quote after switching back keeps the wrong quantity.~Nếu chỉ kiểm tên có tồn tại, cả hai loại giấy đều có cùng key. Ca ẩn đổi về giấy mờ sẽ phát hiện số bản chưa được đặt lại.',
'Keep quantities per type if the shop later wants a comparison basket. Starting a fresh quote is appropriate for the current single choice.~Nếu nhà in muốn so sánh báo giá, bạn có thể lưu số bản theo từng loại. Quy trình hiện tại yêu cầu bắt đầu báo giá mới.'],
[text('p','2 bản · 8',click('button',1)),text('p','1 bản · 6',click('button',1),click('button')),hidden(text('p','1 bản · 4',click('button'),click('button',1),click('button')))])
]);
