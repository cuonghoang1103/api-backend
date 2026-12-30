import { moduleOf, exercise, quiz, text, hidden, click } from './_moi.mjs';

export default moduleOf('rx-4-1-use-effect','6 7 13 19 24','EEMMH',[
exercise('a','Updating the tab title for a desk~Đổi tiêu đề tab theo quầy đang chọn',`
export default function App() {
  const [desk,setDesk] = React.useState('A');
  React.useEffect(() => { document.title = 'Quầy '+desk; }, [desk]);
  const [title,read] = React.useState('');
  return <main>
    <button onClick={() => setDesk(desk==='A'?'B':'A')}>Quầy {desk}</button>
    <button onClick={()=>read(document.title)}>Đọc tab</button><output>{title}</output>
  </main>;
}`,['[desk]','[]','[setDesk]'],
'A clerk switches between two desks. The browser tab still names the first desk, so the clerk returns to the wrong page.~Nhân viên chuyển qua lại giữa hai quầy. Tiêu đề tab vẫn ghi tên quầy đầu khiến nhân viên mở nhầm trang.',
['Keep the first button and tab title in sync. Use Đọc tab to inspect the current browser title.~Khi mở trang và mỗi lần đổi quầy, tiêu đề tab phải khớp với tên trên nút đầu. Bạn bấm “Đọc tab” để xem tiêu đề hiện tại.'],
['The clerk clicks Quầy A.~Nhân viên bấm “Quầy A”.','The tab now reads Quầy B.~Tiêu đề tab đổi thành “Quầy B”.'],
['Find the two places that display the desk. React updates the button through JSX, but the browser title lives outside the component.~Bạn tìm hai nơi hiện tên quầy. React cập nhật chữ trên nút bằng JSX, còn tiêu đề tab nằm bên ngoài cây component.',
'Read the effect body and identify its changing input. It reads desk and combines it with a fixed label after the component commits.~Hàm trong useEffect đọc desk rồi ghép với một nhãn cố định sau khi React cập nhật giao diện. Chỉ tên quầy có thể thay đổi.',
'On the initial render the effect sets Quầy A. Clicking the button changes desk to B and commits the new text before the next effect runs.~Khi trang mở, effect đặt tiêu đề “Quầy A”. Người dùng bấm nút, desk chuyển sang B. React cập nhật chữ trên nút rồi mới chạy effect tiếp theo.',
'The next click returns to A. The dependency list tells React to repeat the work whenever the selected desk changes, including a return to the original value.~Khi nhân viên bấm lần nữa, desk trở về A. Danh sách phụ thuộc cho React biết cần chạy lại khi giá trị khác lần trước, kể cả khi quay về giá trị ban đầu.',
'Depending on the setter fails the hidden tab check after one click. React keeps the setter stable across renders.~Nếu theo dõi hàm đặt state, ca ẩn kiểm tiêu đề sau một lần bấm sẽ trượt vì React giữ nguyên hàm đó.',
'Use a reusable title hook if several pages share this convention. A single effect is enough for one desk switcher with two fixed choices.~Nếu nhiều trang dùng cùng quy ước đặt tên, bạn có thể tách hook để dùng lại. Trang này chỉ cần một effect.'],
[text('button:first-child','Quầy A'),text('output','Quầy A',click('button',1)),hidden(text('output','Quầy B',click('button'),click('button',1)))]),
quiz('Effect dependencies and cleanup order~Thứ tự chạy effect và hàm dọn dẹp','A reviewer reads a trace of a subscription. The team needs to know when a changed channel replaces the old listener.~Người duyệt xem nhật ký đăng ký nhận tin. Nhóm cần biết lúc nào chương trình thay bộ nghe cũ khi đổi kênh.',
['The reviewer compares two consecutive channel ids.~Người duyệt so hai mã kênh liên tiếp.','The trace distinguishes setup from cleanup.~Nhật ký ghi riêng lúc đăng ký và lúc dọn dẹp.'],[
[`const log = [];
let previous;
for (const id of ['A','A','B']) {
  if (id === previous) continue;
  if (previous) log.push('off '+previous);
  log.push('on '+id);
  previous = id;
}
log.join(', ')`,'Which operations run?~Chương trình thực hiện những thao tác nào?',['on A, off A, on B~on A, off A, on B','on A, on A, on B~on A, on A, on B','on A, on B, off A~on A, on B, off A','off A, on B~off A, on B'],'The repeated A skips setup. On a change, cleanup runs before the new setup.~Lần thứ hai nhận A, chương trình bỏ qua việc đăng ký. Khi chuyển sang B, chương trình dọn bộ nghe cũ trước khi đăng ký bộ nghe mới.'],
[`const a = {room: 2};
const b = {room: 2};
[Object.is(a,b), Object.is(a.room,b.room)].join(', ')`,'Which comparisons pass?~Phép so sánh nào cho kết quả đúng?',['false, true~false, true','true, true~true, true','false, false~false, false','true, false~true, false'],'Two independently created objects have different identities. The numeric room values are equal.~Hai object được tạo riêng nên có hai tham chiếu khác nhau. Giá trị số của trường room ở cả hai bên đều bằng 2.']],
['Read the trace as a model of an effect with one dependency. Each iteration represents one committed screen with a selected channel.~Hãy đọc nhật ký như mô hình của một effect có một giá trị phụ thuộc. Mỗi lượt lặp ứng với giao diện đã cập nhật cho một kênh.',
'The first channel has no predecessor, so the first operation opens A. The repeated id matches the previous value and skips the rest of that iteration.~Kênh đầu tiên chưa có bộ nghe cũ, nên chương trình mở A. Lần tiếp theo vẫn là A, điều kiện trùng khớp khiến vòng lặp bỏ qua phần còn lại.',
'When B arrives the previous channel is still A. The old subscription must close before a listener can start on the new channel.~Khi B xuất hiện, kênh trước vẫn là A. Chương trình phải đóng đăng ký cũ trước khi mở bộ nghe cho kênh mới.',
'Compare the two ways to represent the same room. A fresh object can force another setup even when its numeric field remains unchanged.~Bạn so hai cách biểu diễn cùng một phòng. Nếu phụ thuộc vào object mới tạo, effect có thể chạy lại dù số phòng vẫn như cũ.',
'Counting the second A as another setup would duplicate a listener. The first question checks the full sequence including the missing operation.~Nếu tính lần A thứ hai là đăng ký mới, bạn sẽ đếm thừa một bộ nghe. Câu đầu yêu cầu ghi đủ thứ tự các thao tác thực sự diễn ra.',
'For an effect without a dependency array, expect setup after every commit. That rule would change the trace when A repeats.~Nếu effect thiếu mảng phụ thuộc, React chạy hàm thiết lập sau mỗi lần cập nhật giao diện. Khi đó nhật ký sẽ khác ở lần A thứ hai.']),
exercise('c','A room listener receives stale messages~Bộ nghe phòng cũ vẫn nhận tin',`
export default function App() {
  const [room,setRoom] = React.useState('A');
  const [log,setLog] = React.useState([]);
  const [bus] = React.useState(() => new EventTarget());
  React.useEffect(() => {
    const record = () => setLog(old => [...old,room]);
    bus.addEventListener('ping',record);
    return () => bus.removeEventListener('ping',record);
  }, [room,bus]);
  return <main>
    <button onClick={() => setRoom(room==='A'?'B':'A')}>Đổi phòng</button>
    <button onClick={() => bus.dispatchEvent(new Event('ping'))}>Báo</button>
    <output>{log.join(', ') || 'Chưa có tin'}</output>
  </main>;
}`,
["return () => bus.removeEventListener('ping',record);",'',"return () => bus.removeEventListener('ping',()=>record());"],
'A dispatcher tests a room switch. After moving to B, one ping records both rooms and staff respond twice.~Điều phối viên thử đổi phòng. Sau khi chuyển sang B, một tín hiệu lại ghi cả hai phòng khiến nhân viên phản hồi hai lần.',
['Each ping must append exactly the current room to the log.~Mỗi lần bấm “Báo”, nhật ký chỉ được thêm tên phòng hiện tại.','Keep earlier entries when switching rooms or returning to A.~Khi đổi phòng hoặc quay về A, người dùng vẫn phải thấy các mục đã ghi.'],
['The dispatcher switches rooms and sends a ping.~Điều phối viên bấm “Đổi phòng” rồi bấm “Báo”.','Only B appears.~Nhật ký chỉ ghi B.'],
['Locate the event source. The EventTarget object survives every render because the component stores it in state once.~Bạn tìm nguồn sự kiện trước. Component tạo đối tượng EventTarget một lần rồi giữ trong state, nên mỗi lần render đều dùng chung đối tượng này.',
'Each effect creates a different record function. Its closure remembers the room from the render that registered it.~Mỗi lần chạy, effect tạo hàm record mới. Hàm này giữ giá trị room của lần render đã đăng ký nó, kể cả sau khi phòng hiện tại đổi.',
'When the room changes, React can call the old cleanup. Pass the same function object to removeEventListener so the old listener stops receiving pings.~Khi đổi phòng, React gọi hàm dọn dẹp cũ. Bạn phải truyền đúng hàm record đã đăng ký vào removeEventListener để bộ nghe trước ngừng nhận tín hiệu.',
'The functional state update appends the current room name to the previous log in chronological order. That keeps history across separate events without making the log a dependency of the effect.~Hàm cập nhật state thêm tên phòng vào nhật ký trước đó. Nhờ vậy, các lần báo liên tiếp giữ được lịch sử mà effect không phải phụ thuộc vào log.',
'Wrapping record in a fresh arrow during cleanup leaves the original registered. The hidden round trip then records extra messages from A and B.~Nếu tạo hàm mũi tên mới khi dọn dẹp, bộ nghe gốc vẫn còn. Ca ẩn đổi sang B rồi quay về A sẽ ghi thừa tin từ cả hai phòng.',
'Use one stable listener that reads the latest room through a ref if registration is costly. Here each switch can replace an inexpensive listener.~Nếu đăng ký lại tốn kém, bạn có thể dùng một bộ nghe cố định và đọc phòng hiện tại qua ref. Ở đây việc thay bộ nghe rất nhẹ.'],
[text('output','A',click('button',1)),text('output','B',click('button'),click('button',1)),hidden(text('output','A, B, A',click('button',1),click('button'),click('button',1),click('button'),click('button',1)))]),
exercise('d','Separating a display timer from the room label~Tách bộ đếm hiển thị khỏi tên phòng',`
function Counter({active}) {
  const [ticks,setTicks] = React.useState(0);
  React.useEffect(() => {
    if (!active) return;
    function tick() { setTicks(n => n+1); }
    window.addEventListener('pulse',tick);
    return () => window.removeEventListener('pulse',tick);
  }, [active]);
  return <output>{ticks}</output>;
}
export default function App() {
  const [active,setActive] = React.useState(true);
  return <main>
    <button onClick={()=>setActive(!active)}>Đổi chế độ</button>
    <button onClick={()=>window.dispatchEvent(new Event('pulse'))}>Nhịp</button>
    <Counter active={active} />
  </main>;
}`,
['if (!active) return;','','if (active) return;'],
'A technician pauses a display counter during maintenance. Test pulses still advance it, which makes the recorded interval unreliable.~Kỹ thuật viên tạm dừng bộ đếm để bảo trì. Mỗi lần phát tín hiệu thử, bộ đếm vẫn tăng khiến kết quả đo sai.',
['Keep the Counter component. It starts active and counts one per pulse.~Giữ component Counter. Khi mở trang, mỗi lần bấm “Nhịp” phải tăng số đếm một đơn vị.','Pause and resume without resetting the count.~Khi người dùng đổi chế độ, bộ đếm phải dừng hoặc chạy tiếp từ số cũ.'],
['The technician pauses and sends one pulse.~Kỹ thuật viên bấm “Đổi chế độ” rồi bấm “Nhịp”.','The display stays at 0.~Màn hình vẫn hiện 0.'],
['Find the value that belongs to each component. App controls the mode while Counter owns the count, so a pause need not destroy the counter.~App quản lý chế độ hoạt động, còn Counter giữ số đếm. Khi tạm dừng, bạn vẫn cần giữ Counter trên trang để React giữ lại giá trị cũ.',
'Follow the mode change into the effect. React first removes the active listener, then calls the setup again with the new boolean.~Khi chế độ thay đổi, React chạy hàm dọn dẹp để gỡ bộ nghe đang hoạt động. Sau đó React gọi lại hàm thiết lập với giá trị boolean mới.',
'In the paused branch there is no work to register. Returning before the listener is added leaves the existing count available for display.~Ở chế độ tạm dừng, chương trình không cần đăng ký bộ nghe nào. Nếu thoát sớm, Counter vẫn có thể hiển thị số đã đếm trước đó.',
'When the mode changes back, the effect installs a new listener. Each pulse now advances the number from its latest value.~Khi kỹ thuật viên bật lại, effect đăng ký bộ nghe mới. Mỗi tín hiệu tiếp theo cộng một vào số hiện tại, kể cả khi trước đó đã có nhiều tín hiệu.',
'Inverting the condition counts only during a pause. The hidden resume check catches this by sending pulses on both sides of the switch.~Nếu đảo điều kiện, bộ đếm chỉ tăng trong lúc tạm dừng. Ca ẩn gửi tín hiệu trước và sau khi đổi chế độ để phát hiện sai lệch đó.',
'Mount a fresh counter for each session if restarting should reset the count. The maintenance requirement preserves the same session across all pauses and subsequent restarts.~Nếu mỗi phiên cần bắt đầu từ 0, bạn có thể gắn Counter mới. Ca bảo trì này vẫn thuộc cùng một phiên đo.'],
[text('output','1',click('button',1)),text('output','0',click('button'),click('button',1)),hidden(text('output','2',click('button',1),click('button'),click('button',1),click('button'),click('button',1)))]),
exercise('e','Showing connection status after switching channels~Hiện trạng thái kết nối khi đổi kênh',`
export default function App() {
  const [channel,setChannel] = React.useState('Bến phía đông');
  const [status,setStatus] = React.useState('Đang chờ');
  React.useEffect(() => {
    setStatus('Đang chờ');
  },[channel]);
  return <main>
    <h2>{channel}</h2>
    <button onClick={()=>setChannel('Bến phía tây')}>Đổi kênh</button>
    <button onClick={()=>setStatus('Đã nối')}>Kết nối</button>
    <button onClick={()=>setStatus('Mất kết nối')}>Ngắt</button>
    <p role={status==='Mất kết nối'?'alert':'status'}>{status}</p>
  </main>;
}`,["setStatus('Đang chờ');",'',"setStatus('Đã nối');"],
'A dispatcher changes channels while the previous connection is still active. The old success message makes the new channel look ready.~Điều phối viên đổi kênh khi kết nối cũ còn hoạt động. Thông báo thành công của kênh cũ khiến họ tưởng kênh mới đã sẵn sàng.',
['Start with Đang chờ. Kết nối shows Đã nối and Ngắt announces Mất kết nối as an alert.~Ban đầu màn hình hiện “Đang chờ”. Nút “Kết nối” báo “Đã nối”, còn nút “Ngắt” báo “Mất kết nối” trong vùng alert.','When the channel changes, return to the waiting message. Keep the full channel name visible.~Khi đổi kênh, màn hình phải trở lại trạng thái chờ và giữ nguyên tên đầy đủ của kênh mới.'],
['The dispatcher connects and changes channels.~Điều phối viên bấm “Kết nối” rồi “Đổi kênh”.','The west channel shows Đang chờ.~Kênh “Bến phía tây” hiện “Đang chờ”.'],
['Separate channel identity from the connection report. Changing the channel should invalidate the previous report regardless of whether it announced success or failure.~Bạn tách tên kênh khỏi thông báo kết nối. Mỗi lần đổi kênh, thông báo cũ hết giá trị dù trước đó kết nối thành công hay thất bại.',
'Read the dependency array. It watches channel, so a connection update on the same channel does not immediately reset the user’s action.~Mảng phụ thuộc theo dõi channel. Khi người dùng bấm nút kết nối ở cùng một kênh, effect không chạy lại ngay để xóa kết quả vừa nhận.',
'The waiting text belongs in the effect that reacts to a changed channel. Both the initial screen and a new selection should begin with that message.~Thông báo chờ thuộc về effect theo dõi việc đổi kênh. Lúc mở trang và lúc người dùng chọn kênh mới, chương trình đều phải báo đang chờ.',
'The paragraph changes its role with the message. The alert belongs only to a dropped connection, while waiting and success use ordinary status announcements.~Đoạn văn đổi vai trò theo nội dung. Chỉ báo mất kết nối mới dùng alert. Trạng thái chờ và thành công dùng status để trình đọc màn hình thông báo nhẹ nhàng hơn.',
'Setting success on every channel change fails the hidden switch after a disconnect. The new channel has yet to receive a reply.~Nếu luôn báo thành công sau khi đổi kênh, ca ẩn đổi kênh sau khi ngắt sẽ trượt vì kênh mới chưa nhận phản hồi.',
'Reset at the click site when the only way to change channels is that button. The next lesson explores how to avoid a stale intermediate render.~Nếu chỉ nút này đổi được kênh, bạn có thể đặt lại trạng thái ngay trong hàm bấm. Bài sau sẽ xét cách tránh một lần render trung gian.'],
[text('[role="status"]','Đang chờ'),text('[role="alert"]','Mất kết nối',click('button',2)),hidden(text('[role="status"]','Đang chờ',click('button',2),click('button'))),hidden(text('h2','Bến phía tây',click('button')))])
]);
