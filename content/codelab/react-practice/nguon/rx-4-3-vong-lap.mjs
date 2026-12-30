import { worked, lesson, q, text, label, hidden, click, type } from './_moi.mjs';

export default lesson('rx-4-3-vong-lap','6 5 16 12 21','EEMMH',
'A monitoring page keeps refreshing the same channel. A technician wants to know which value changed between renders.~Trang giám sát liên tục làm mới cùng một kênh. Kỹ thuật viên cần biết giá trị nào đổi giữa hai lần render.',
['Closure values and dependency identity~Giá trị trong closure và tham chiếu phụ thuộc',
['A technician calls a stored handler after a change.~Kỹ thuật viên gọi hàm đã lưu sau khi đổi kênh.','The answer depends on what the function captured.~Kết quả phụ thuộc vào giá trị hàm đã giữ.'],
q("function make(id){return ()=>id}\nconst old=make('A');\nconst current=make('B');\nold()+current()",'Which ids do the functions return?~Hai hàm trả về mã nào?','AB|BB|AA|BA','Each invocation of make gives its callback a separate binding.~Mỗi lần gọi make tạo một biến id riêng cho hàm bên trong.'),
q("const make=()=>({channel:2});\nconst a=make(), b=make();\nString(Object.is(a,b))",'Does the object dependency stay equal?~Hai giá trị phụ thuộc dạng object có bằng nhau không?','false|true|undefined|null','Each call allocates a new object, so Object.is compares different references.~Mỗi lời gọi tạo object mới, nên Object.is so sánh hai tham chiếu khác nhau.'),
['Identify the function that makes the callbacks. Each call to make receives a fresh parameter binding that remains available to the returned function.~Bạn tìm hàm tạo các callback. Mỗi lần gọi make tạo một biến tham số mới. Hàm trả về vẫn đọc được biến đó sau khi make kết thúc.',
'When the program calls old, its closure still sees A. Creating another function for B does not change the first function’s captured value.~Khi chương trình gọi old, hàm vẫn đọc A từ phạm vi ban đầu. Việc tạo thêm hàm cho B không thay đổi giá trị mà hàm đầu giữ.',
'Follow the object factory in the second snippet. It returns matching properties but allocates a distinct object every time the caller invokes it.~Bạn theo dõi hàm tạo object trong đoạn thứ hai. Mỗi lần gọi, hàm trả về một object riêng dù các thuộc tính đều giống nhau.',
'React uses Object.is on each dependency. Rebuilding the same options on every render can trigger a new setup even when the channel is unchanged.~React dùng Object.is cho từng giá trị phụ thuộc. Nếu mỗi lần render đều tạo lại tùy chọn, effect có thể chạy lại dù kênh không đổi.',
'Choosing BB assumes that assigning current changes old. The first function and the second function keep separate bindings throughout the test.~Nếu chọn BB, bạn đã giả định việc tạo current làm đổi old. Trong suốt phép thử, hai hàm giữ hai biến riêng.',
'When an effect only needs a channel number, depend on that primitive and create its options inside the setup function.~Nếu effect chỉ cần số kênh, bạn có thể theo dõi số đó và tạo object tùy chọn ngay trong hàm thiết lập.']],
[
worked('a','A channel effect runs after unrelated edits~Effect chạy lại khi sửa thông tin ngoài kênh',`
export default function App() {
  const [name,setName] = React.useState('');
  const [runs,setRuns] = React.useState(0);
  const channel = 'A';
  React.useEffect(()=>setRuns(n=>n+1),[channel]);
  return <main><input aria-label="Tên" onChange={e=>setName(e.target.value)} />
    <p>{name} · {runs}</p></main>;
}`,['[channel]','[name]','[name,channel]'],
'A technician types a name while monitoring channel A. The connection counter increases on every edit.~Kỹ thuật viên gõ tên khi theo dõi kênh A. Bộ đếm kết nối tăng mỗi lần sửa.',
['Count the initial setup once and leave the count unchanged as the technician edits the name.~Khi mở trang, bộ đếm phải ghi một lần thiết lập. Việc sửa tên không được làm tăng số này.'],
['The technician types An.~Kỹ thuật viên gõ “An”.','The status reads An · 1.~Dòng trạng thái ghi “An · 1”.'],
['Identify the state change caused by the input. React calls the component again because the visible name now has a different value.~Bạn tìm thay đổi do ô nhập tạo ra. React gọi lại component vì tên đang hiển thị vừa nhận một giá trị mới.',
'The channel remains the same literal string on every call. Only its identity should determine whether the connection setup needs another run.~Kênh luôn là chuỗi A. Chỉ khi giá trị kênh thay đổi thì chương trình mới cần chạy lại bước thiết lập kết nối.',
'The first effect increments runs. That update also causes a render, but a stable dependency prevents a second increment from the same setup.~Lần đầu effect tăng runs. React render lại sau cập nhật này, nhưng kênh vẫn giữ nguyên nên chương trình không đếm thêm một lần kết nối nữa.',
'The next two edits should change the name independently of the count. The existing input already supplies the complete string on every change.~Sau hai lần sửa tiếp theo, màn hình phải hiện tên mới nhất và giữ nguyên số đếm. Ô nhập đã truyền toàn bộ chuỗi trong mỗi sự kiện thay đổi.',
'Keeping name in the dependency array causes the hidden two-edit check to see three setups instead of one in the production preview.~Nếu vẫn theo dõi name, ca ẩn sửa tên hai lần sẽ thấy ba lần thiết lập thay vì một trong bản chạy production.',
'For a permanent connection with no changing data, an empty dependency array can express that contract. Here the channel is the intended dependency even when other fields change.~Nếu kết nối cố định và không đọc dữ liệu thay đổi, bạn có thể dùng mảng rỗng. Trong bài này, giá trị cần theo dõi là kênh.'],
[text('p','An · 1',type('input','An')),label('input'),hidden(text('p','B · 1',type('input','A'),type('input','B')))]),
worked('c','A saved callback reports the previous code~Hàm đã đăng ký báo mã cũ',`
export default function App() {
  const [code,setCode] = React.useState('A');
  const [saved,setSaved] = React.useState('');
  const [bus] = React.useState(()=>new EventTarget());
  React.useEffect(()=>{
    const save = () => setSaved(code);
    bus.addEventListener('save',save);
    return ()=>bus.removeEventListener('save',save);
  },[bus,code]);
  return <main>
    <input aria-label="Mã" value={code} onChange={e=>setCode(e.target.value)} />
    <button onClick={()=>bus.dispatchEvent(new Event('save'))}>Lưu</button>
    <p>{saved || 'Chưa lưu'}</p>
  </main>;
}`,['[bus,code]','[bus]','[bus,saved]'],
'The operator edits a code and presses Save. The log still records the original code A.~Nhân viên sửa mã rồi bấm lưu. Nhật ký vẫn ghi mã A lúc mở trang.',
['Keep the last saved value until the next click. Save the current code through the event listener.~Giữ mã đã lưu tới lần bấm tiếp theo. Bộ nghe sự kiện phải nhận mã hiện tại khi người dùng bấm “Lưu”.','Release the old listener whenever its captured code changes.~Khi mã thay đổi, chương trình phải gỡ bộ nghe cũ.'],
['The operator types B then saves.~Nhân viên gõ B rồi bấm “Lưu”.','The paragraph reads B.~Dòng kết quả hiện B.'],
['Locate where the click dispatches its event. The button does not pass any text, so only the registered listener can decide what gets saved.~Bạn tìm nơi nút phát sự kiện. Nút không truyền nội dung nên bộ nghe đã đăng ký quyết định chương trình sẽ lưu chuỗi nào.',
'The listener closes over the code from its setup render. Without a new setup, later input changes leave that function reading the original A.~Bộ nghe giữ mã của lần render đã tạo ra nó. Nếu không thiết lập lại, dù người dùng sửa ô nhập, hàm cũ vẫn đọc giá trị A.',
'Track the changing code along with the stable bus. React removes the previous listener before installing the one that knows the latest value.~Bạn theo dõi code cùng với bus cố định. React gỡ bộ nghe trước rồi mới đăng ký hàm có thể đọc mã mới nhất.',
'The saved value is separate from the draft. Editing after a successful save should leave the paragraph unchanged until another save event arrives.~Mã đã lưu và bản nháp có hai vai trò riêng. Nếu nhân viên gõ tiếp sau lần lưu thành công, dòng kết quả phải giữ mã trước tới lần lưu sau.',
'Depending on saved misses the first edit. The hidden check changes the code twice before dispatching and expects only the final text.~Nếu theo dõi saved, chương trình bỏ sót lần sửa đầu. Ca ẩn đổi mã hai lần rồi mới phát sự kiện và mong đợi chữ cuối cùng.',
'For an expensive subscription, use a ref that holds the latest value and a stable listener. Here replacing one listener is straightforward.~Nếu việc đăng ký lại tốn kém, bạn có thể dùng ref giữ giá trị mới nhất và một bộ nghe cố định. Bài này chỉ cần thay một bộ nghe.'],
[text('p','Chưa lưu',type('input','B')),text('p','B',type('input','B'),click('button')),hidden(text('p','C',type('input','B'),type('input','C'),click('button')))]),
worked('d','Avoiding a new dependency object on every render~Tránh tạo giá trị phụ thuộc mới mỗi lần render',`
export default function App() {
  const [room,setRoom]=React.useState('A');
  const [note,setNote]=React.useState('');
  const [history,setHistory]=React.useState([]);
  React.useEffect(()=>{
    const options={room};
    setHistory(old=>old.length<6?[...old,options.room]:old);
  },[room]);
  return <main>
    <button onClick={()=>setRoom(room==='A'?'B':'A')}>Chuyển</button>
    <input aria-label="Ghi chú" value={note} onChange={e=>setNote(e.target.value)} />
    <p>{history.join(', ')}</p>
  </main>;
}`,['[room]','[{room}]','[]'],
'A monitoring dashboard records six joins without a single room change. The sample stops recording after six to keep the editor responsive.~Bảng giám sát ghi sáu lần vào phòng dù người dùng chưa đổi phòng. Mã mẫu dừng ghi sau sáu lần để trình soạn thảo vẫn hoạt động.',
['Record A on mount and record only real changes of room. Preserve previous entries.~Khi mở trang, nhật ký phải ghi A. Sau đó chương trình chỉ ghi thêm khi đổi phòng và giữ các mục cũ.','Keep the safety limit of six entries and allow unrelated note edits.~Giữ giới hạn sáu mục. Người dùng vẫn phải sửa được ghi chú.'],
['The user switches rooms and types a note.~Người dùng bấm “Chuyển” rồi sửa ghi chú.','The log reads A, B.~Nhật ký ghi “A, B”.'],
['Find the update inside the effect. Adding a history entry causes another render, which immediately evaluates the dependency list again.~Bạn tìm cập nhật bên trong effect. Khi chương trình thêm mục vào nhật ký, React render lại và tính lại danh sách phụ thuộc ngay sau đó.',
'The old array contains an object literal. Every render creates a distinct reference even though the room field remains equal to its previous value.~Mảng cũ chứa một object viết trực tiếp. Mỗi lần render tạo một tham chiếu mới dù trường room vẫn có cùng giá trị như trước.',
'Keep object construction inside the setup and track the primitive room value. Adding a log entry no longer creates a reason to run setup again.~Bạn tạo object trong hàm thiết lập và theo dõi chuỗi room. Khi nhật ký tăng thêm một mục, React không tìm thấy lý do để chạy lại effect.',
'Changing the room from A to B still triggers the effect. A subsequent note edit changes the component without changing its active room.~Khi người dùng đổi A sang B, effect vẫn chạy. Lần sửa ghi chú tiếp theo làm component render lại nhưng không làm phòng đang chọn thay đổi.',
'An empty array stops the loop but skips all later changes. The hidden return to A would show only the first entry.~Mảng rỗng dừng vòng lặp nhưng cũng bỏ qua mọi lần đổi phòng sau đó. Ca ẩn quay về A sẽ chỉ thấy mục đầu tiên.',
'Use a stable options object shared by several consumers when they all need it. A locally constructed object is sufficient for this effect because only the listener uses it.~Nếu nhiều nơi cần dùng chung tùy chọn, bạn có thể tạo object ổn định để chia sẻ. Effect này chỉ cần object cục bộ.'],
[text('p','A'),text('p','A, B',click('button'),type('input','Gõ')),hidden(text('p','A, B, A',click('button'),click('button')))]),
worked('e','Live message count after switching feeds~Đếm tin mới sau khi đổi nguồn',`
export default function App() {
  const [feed,setFeed] = React.useState('A');
  const [total,setTotal] = React.useState(0);
  React.useEffect(()=>{
    const receive = () => setTotal(n=>n+1);
    window.addEventListener(feed,receive);
    return ()=>window.removeEventListener(feed,receive);
  },[feed]);
  return <main>
    <button onClick={()=>setFeed(feed==='A'?'B':'A')}>Đổi nguồn</button>
    <button onClick={()=>window.dispatchEvent(new Event('A'))}>Tin A</button>
    <button onClick={()=>window.dispatchEvent(new Event('B'))}>Tin B</button>
    <p role="status">{feed} · {total}</p>
  </main>;
}`,['setTotal(n=>n+1)','setTotal(total+1)','setTotal(1)'],
'A dispatcher listens to one feed at a time. Two successive messages from the active feed still show a count of one.~Điều phối viên nghe từng nguồn tin. Khi nguồn đang chọn gửi hai tin liên tiếp, màn hình vẫn chỉ đếm một tin.',
['Count incoming messages from the active source only. Keep a running total across switches.~Chỉ đếm tin từ nguồn đang chọn. Khi đổi nguồn, tổng số tin phải giữ nguyên.','Announce the active feed and total in the status region.~Vùng status phải báo tên nguồn đang chọn và tổng số tin đã nhận.'],
['The dispatcher clicks Tin A twice.~Điều phối viên bấm “Tin A” hai lần.','The status reads A · 2.~Dòng trạng thái hiện “A · 2”.'],
['Follow the subscription from the active feed to the message handler. It stays registered between pulses until the selected feed changes.~Bạn theo dõi việc đăng ký bộ nghe của nguồn đang chọn. Bộ nghe này tiếp tục hoạt động giữa các lần nhận tin cho tới khi người dùng đổi nguồn.',
'The old closure reads the count from the setup render. A second message therefore requests the same result as the first message.~Hàm cũ giữ số đếm của lần render đã đăng ký nó. Vì vậy, khi có tin thứ hai, hàm vẫn yêu cầu React đặt lại cùng kết quả như lần đầu.',
'Give React an updater that receives the pending count. Each incoming event contributes one even if two events reach the same callback before another render.~Bạn truyền hàm cập nhật để React đưa vào số đếm mới nhất trong hàng đợi. Mỗi sự kiện cộng một, kể cả khi hai tin tới cùng hàm trước lần render tiếp theo.',
'After a switch, the cleanup removes the listener for the previous feed. Inactive messages cannot affect the count accumulated earlier.~Khi người dùng đổi nguồn, hàm dọn dẹp gỡ bộ nghe của nguồn trước. Tin từ nguồn không hoạt động sẽ không làm đổi số đếm đã tích lũy.',
'Setting one directly passes a single pulse but fails the hidden mixed sequence. That sequence accepts two A messages and one B message.~Nếu luôn đặt số đếm thành một, ca gửi một tin vẫn qua. Ca ẩn gửi hai tin A và một tin B sẽ phát hiện số đếm sai.',
'Keep separate counters when the dashboard needs totals for each feed. Here the user wants one overall count of accepted messages across every source they have selected during the shift.~Nếu bảng cần thống kê từng nguồn, bạn có thể giữ bộ đếm riêng. Người dùng ở đây chỉ cần tổng số tin đã nhận.'],
[text('p','A · 1',click('button',1)),text('p','A · 0',click('button',2)),hidden(text('p','B · 3',click('button',1),click('button',1),click('button'),click('button',1),click('button',2)))])
]);
