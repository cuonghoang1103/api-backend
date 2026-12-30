import { reading } from './_doc.mjs';
import { legacy } from './_old.mjs';
import { task } from './_chung.mjs';
import { warm, read, interview, moduleOf, text, attr, label, click, key, hidden } from './_chung2.mjs';

export default moduleOf('rx-2-2-su-kien', '5 4 14 10 17', 'EEMMH', [
warm('A bell button that fails to notify its parent~Nút chuông không báo cho component cha',`
import {useState} from 'react';
function Bell({ onRing }) {
  return <button onClick={onRing}>Gọi</button>;
}
export default function App() {
  const [ring, setRing] = useState(false);
  return <main><Bell onRing={() => setRing(true)} /><p>{ring ? 'Đã gọi' : 'Yên'}</p></main>;
}`,['onClick={onRing}','onClick={undefined}','onClick={() => onRing}'],
'A receptionist needs a silent page until a visitor calls. The button appears but the desk receives no signal.~Lễ tân cần trang im lặng tới khi khách gọi. Nút hiện ra nhưng quầy không nhận tín hiệu.',
['Pass the supplied onRing callback to the native button. Keep the initial Yên message.~Gắn hàm onRing được truyền vào nút gốc. Giữ thông báo Yên ban đầu.','One click on Gọi changes the paragraph to Đã gọi.~Một lần bấm Gọi đổi đoạn văn thành Đã gọi.'],
['Click Gọi.~Khách bấm “Gọi” và thấy lời xác nhận “Đã gọi”.','The result is Đã gọi.~Kết quả hiển thị là Đã gọi.'],
['Start at the parent. Its state begins at false, so the paragraph reads Yên before any visitor takes an action.~Bắt đầu từ cha. State ban đầu là false nên đoạn văn ghi Yên trước khi khách thực hiện thao tác.',
'Inspect the onRing prop. It contains a function that will ask React to update the parent when the visitor calls.~Xem prop onRing. Nó chứa hàm yêu cầu React cập nhật cha khi khách gọi.',
'Give the browser button that function as its event handler. React can then call it at the time of the click.~Đưa hàm đó cho nút trình duyệt làm hàm xử lý sự kiện. React có thể gọi nó đúng lúc bấm.',
'Follow the update back to App. The value becomes true and the conditional expression now displays the acknowledgement for the desk. No further change is needed on repeated calls. The parent owns the acknowledgement, so the button needs no extra state to report the call.~Theo cập nhật trở về App. Giá trị thành true và biểu thức điều kiện hiện lời xác nhận cho quầy. Những lần bấm sau vẫn giữ thông báo này vì quầy đã nhận tín hiệu. Component cha giữ lời xác nhận. Nút chuông chỉ cần báo cho cha biết khi khách bấm, không cần lưu thêm trạng thái.',
'A wrapper returning onRing only hands back a function. The hidden click check reads Yên because the state setter never ran.~Hàm bọc chỉ trả về onRing sẽ đưa lại một hàm. Ca kiểm ẩn bấm nút đọc Yên vì hàm đặt state chưa chạy.',
'Use a wrapper that calls onRing with an argument when the desk needs a room number. Here the existing callback needs no arguments.~Dùng hàm bọc gọi onRing với đối số khi quầy cần số phòng. Hàm hiện tại không cần đối số.'],
[text('p','Yên'),text('button','Gọi'),hidden(text('p','Đã gọi',click('button')))]),

reading(read('Click order inside a nested button~Thứ tự xử lý khi bấm nút lồng nhau',`
<section onClick={() => log.push('room')}>
  <button onClick={e => {
    e.preventDefault();
    log.push('desk');
  }}>Open</button>
</section>`,
'A teammate tries to stop a room action when a visitor presses the desk button. The log still records two entries.~Đồng nghiệp muốn chặn thao tác phòng khi khách bấm nút quầy. Nhật ký vẫn ghi hai mục.',
'What does a single click on Open record in order?~Một cú bấm Open ghi gì theo thứ tự?',
['desk, room~desk, room','desk only because preventDefault stops bubbling~Chỉ desk vì preventDefault chặn nổi bọt','room, desk because the parent always runs first~room, desk vì cha luôn chạy trước','Nothing because the event is cancelled~Không gì vì sự kiện bị hủy'],
['Click the section outside the button.~Nếu khách bấm vào phần trống trong phòng, nhật ký chỉ ghi room.','The result is room.~Kết quả hiển thị là room.'],
['Identify the target and its ancestor. The button receives the click directly, while the section listens for clicks inside the room.~Xác định đích và phần tử tổ tiên. Nút nhận cú bấm trực tiếp, còn section nghe cú bấm trong phòng.',
'Both handlers use the ordinary bubbling phase. The event reaches the button handler before it reaches the ancestor’s handler.~Cả hai hàm dùng pha nổi bọt thông thường. Sự kiện tới hàm của nút trước khi tới hàm tổ tiên.',
'The call to preventDefault cancels a browser action such as submitting a form. It leaves the event propagation path intact.~Lệnh preventDefault hủy hành động trình duyệt như gửi form. Nó giữ nguyên đường truyền sự kiện.',
'The first push records desk. The event continues upward and the section pushes room into the same array after it. Neither handler consumes the click, and the log therefore records the path from child to parent.~Lệnh push đầu ghi desk. Sự kiện tiếp tục đi lên và section thêm room vào cùng mảng sau đó. Nhật ký ghi đường đi từ thành phần con lên phần tử cha.',
'Choosing desk alone confuses default behaviour with propagation. The hidden review compares the order of both log entries.~Chọn riêng desk là nhầm hành vi mặc định với lan truyền. Ca kiểm ẩn so thứ tự cả hai mục nhật ký.',
'Use stopPropagation when the button should own the click. Independent sibling buttons can also avoid nested handlers altogether.~Dùng stopPropagation khi nút cần giữ cú bấm. Hai nút ngang hàng độc lập cũng tránh được hàm xử lý lồng nhau.']),
`const log = [];
function run(id) { log.push(id); }
const buttons = [2, 4].map(id => () => run(id));
buttons[1]();
log.join(', ')`,"Which id is logged after calling the second handler?~Khi gọi hàm xử lý thứ hai, nhật ký ghi mã nào?",["4~4","2~2","2, 4~2, 4","4, 4~4, 4"],"Each arrow closes over its own id. Building the list calls neither handler, and index one picks the second arrow.~Mỗi hàm mũi tên giữ mã riêng. Khi tạo danh sách, chưa hàm xử lý nào chạy. Chỉ số 1 chọn hàm thứ hai."),

task('b','Print button triggers a render loop~Nút in gây vòng lặp render',
legacy('In phiếu','Chọn số bản','Máy in','Bấm một lần cho mỗi bản','Bản xem thử',`
function PrintButton({ onPrint }) {
  return (
    <button type="button" onClick={onPrint}>
      In
    </button>
  );
}

function Workspace() {
  const [copies, setCopies] = useState(0);

  function print() {
    setCopies(n => n + 1);
  }

  return (
    <>
      <p>Số bản {copies}</p>
      <PrintButton onPrint={print} />
      <button type="button" onClick={() => setCopies(0)}>
        Xóa số
      </button>
    </>
  );
}`),
['onPrint={print}','onPrint={print()}','onPrint={() => print}'],
'The print operator reports a blank page before touching any button. React development mode reports “Too many re-renders. React limits the number of renders to prevent an infinite loop.”~Nhân viên in báo trang trắng trước khi bấm nút. React bản phát triển báo “Too many re-renders. React limits the number of renders to prevent an infinite loop.”',
['Stop the render loop by changing only the PrintButton call. Start at Số bản 0.~Dừng vòng lặp bằng cách chỉ sửa lời gọi PrintButton. Bắt đầu ở Số bản 0.','In adds one for each click. Xóa số resets the count and printing still works afterward.~In cộng một mỗi lần bấm. Xóa số đặt lại và vẫn in được sau đó.'],
['Click In twice.~Nhân viên bấm “In” hai lần.','The result is Số bản 2.~Màn hình hiện “Số bản 2”.'],
'Keep the supplied state updater and the existing button component. The print count is a simulation.~Giữ hàm cập nhật state và component nút sẵn có. Số bản in là mô phỏng.',
['Start with the timing in the report. The failure happens before any click, so inspect expressions evaluated while React builds the page.~Bắt đầu từ thời điểm lỗi. Sự cố xảy ra trước cú bấm nên xem các biểu thức được tính khi React dựng trang.',
'The parentheses next to print invoke it immediately. Its setter requests another render of Workspace, which reaches the same expression again.~Ngoặc sau print gọi hàm ngay. Hàm đặt yêu cầu vẽ Workspace lần nữa, rồi gặp lại cùng biểu thức.',
'Read the child interface. PrintButton expects a function that it can attach to onClick, so the parent should provide the function itself.~Đọc hợp đồng của con. PrintButton cần hàm để gắn vào onClick nên cha phải đưa chính hàm đó.',
'After the first click the updater adds one. A reset calls its separate handler and the next print can start again from zero. The operator should be able to open the page without triggering the print function even once.~Sau cú bấm đầu hàm cập nhật cộng một. Đặt lại gọi hàm riêng và lần in sau có thể bắt đầu từ không. Nhân viên phải mở được trang mà máy in chưa nhận lệnh nào. Lần bấm đầu tiên mới được tính là một bản.',
'A wrapper returning print without invoking it avoids the loop but leaves the count at zero. The hidden reset and print sequence catches it.~Hàm bọc trả print mà không gọi tránh vòng lặp nhưng giữ số không. Chuỗi đặt lại rồi in trong kiểm ẩn bắt lỗi.',
'Use an arrow that calls print with a selected printer id when several devices share the same button component.~Dùng hàm mũi tên gọi print với id máy đã chọn khi nhiều thiết bị dùng chung component nút.'],
[text('section p','Số bản 0'),text('section p','Số bản 2',click('button'),click('button')),hidden(text('section p','Số bản 1',click('button'),click('button:last-child'),click('button')))]),

task('e','Keyboard commands for a control panel~Lệnh bàn phím trên bảng điều khiển',`
import { useState } from 'react';

export default function App() {
  const [action, setAction] = useState('Chờ');
  return <main>
    <input aria-label="Lệnh" onKeyDown={e => {
      if (e.key === 'Escape') setAction('Đã hủy');
      if (e.key === 'Enter') setAction('Đã chạy');
    }} />
    <button onClick={() => setAction('Đã chạy')}>Chạy</button>
    <p role="status">{action}</p>
  </main>;
}`,
["if (e.key === 'Escape') setAction('Đã hủy');\n      if (e.key === 'Enter') setAction('Đã chạy');",'return;',"setAction('Đã chạy');"],
'A technician runs commands with a keyboard. The current tray only responds to the mouse, so a user cannot cancel a command.~Kỹ thuật viên chạy lệnh bằng bàn phím. Khay hiện chỉ phản hồi chuột nên người dùng không hủy được lệnh.',
['Keep the labelled Lệnh input and Chạy button. Announce Chờ initially in the status paragraph.~Giữ ô có nhãn Lệnh và nút Chạy. Ban đầu báo Chờ trong đoạn trạng thái.','Inside the input, Enter means Đã chạy and Escape means Đã hủy. Other keys leave the status unchanged.~Trong ô, Enter nghĩa là Đã chạy và Escape nghĩa là Đã hủy. Phím khác giữ trạng thái.'],
['Press Escape in Lệnh.~Kỹ thuật viên nhấn Escape trong ô “Lệnh” và thấy “Đã hủy”.','The result is Đã hủy.~Kết quả hiển thị là Đã hủy.'],
'Use keydown on the input. Keep the separate run button available.~Dùng keydown trên ô nhập. Giữ nút chạy riêng hoạt động.',
['Identify the two entry points. The existing button already reports a run, and the keyboard path needs to reach that same state.~Xác định hai lối thao tác. Nút có sẵn đã báo chạy, còn đường bàn phím cần đưa tới cùng trạng thái.',
'Inspect the key property of the event. It distinguishes the named Enter and Escape keys from letters typed into the command field.~Xem thuộc tính key của sự kiện. Nó phân biệt hai phím Enter và Escape với chữ gõ vào ô lệnh.',
'Decide which transitions are allowed. Each named key replaces the message with its own action, while ordinary typing leaves it intact.~Quyết định chuyển đổi nào được phép. Mỗi phím đã nêu thay thông báo bằng hành động riêng, còn gõ thường giữ nguyên.',
'Read the result in the status region. A screen reader can announce the updated message while the technician keeps typing in the field. The field keeps its focus. A letter should leave the most recent status intact, even when the technician has already cancelled a command.~Đọc kết quả trong vùng trạng thái. Trình đọc màn hình có thể báo chữ mới khi kỹ thuật viên vẫn gõ trong ô. Khi kỹ thuật viên gõ chữ sau khi hủy lệnh, trạng thái vẫn phải là “Đã hủy” cho tới khi họ chạy lệnh khác.',
'Running every key triggers commands during typing. The hidden letter check expects Chờ and the Escape check expects cancellation.~Chạy với mọi phím kích hoạt lệnh ngay khi gõ. Ca kiểm ẩn phím chữ mong đợi Chờ và kiểm Escape mong đợi hủy.',
'Use a form submit handler for ordinary Enter submission. This command tray also needs a separate Escape action on the input.~Dùng hàm gửi form cho Enter thông thường. Khay lệnh này còn cần thao tác Escape riêng trên ô nhập.'],
[label('input'),text('[role="status"]','Đã chạy',click('button')),text('p','Đã hủy',key('input','Escape')),text('p','Đã chạy',key('input','Enter')),hidden(text('p','Chờ',key('input','a')))]),

task('h','Pinning a clickable notice opens it~Ghim thông báo làm mở thẻ',`
import {useState} from 'react';

export default function App() {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  return <article onClick={() => setOpen(!open)}>
    <button type="button">Đọc</button>
    <button aria-pressed={pinned} onClick={e => {
      e.stopPropagation();
      setPinned(!pinned);
    }}>Ghim</button>
    <p>{open ? 'Đang mở' : 'Đã đóng'}</p>
  </article>;
}`,
['e.stopPropagation();\n      setPinned(!pinned);','setPinned(true);','e.preventDefault();\n      setPinned(!pinned);'],
'An interviewer asks for a pin action on a notice. The second requirement adds a clickable card and users now open notices by accident.~Người phỏng vấn yêu cầu thao tác ghim thông báo. Yêu cầu thứ hai thêm thẻ bấm được khiến người dùng mở nhầm thông báo.',
['First toggle Ghim and its aria-pressed value on each click.~Bước một đảo Ghim và giá trị aria-pressed mỗi lần bấm.','Then allow clicking the article or Đọc to toggle the open state once. Pinning must preserve that state.~Bước hai cho bấm article hoặc Đọc để đảo trạng thái mở đúng một lần. Ghim phải giữ trạng thái đó.'],
['Click Ghim from the closed card.~Người đọc bấm “Ghim” khi thẻ đang đóng.','The result is Đã đóng, aria-pressed true.~Thẻ vẫn ghi “Đã đóng” và nút báo trạng thái đã nhấn.'],
'Keep the article handler. Use a native button for each action and let Đọc bubble to the article.~Giữ hàm xử lý của article. Dùng nút gốc cho từng thao tác và để Đọc nổi lên article.',
['Separate the open and pinned values. A user can pin a closed notice or unpin an open notice without changing its visibility.~Tách giá trị mở và ghim. Người dùng có thể ghim thông báo đóng hoặc bỏ ghim thông báo mở mà vẫn giữ trạng thái hiển thị.',
'Trace a click from Ghim to article. Without a boundary the parent sees it as a request to open the notice.~Theo dõi cú bấm từ Ghim tới article. Thiếu điểm chặn, cha hiểu đó là yêu cầu mở thông báo.',
'Stop this event at the pin button. Its own handler still flips pinned and React exposes the result through aria-pressed.~Chặn sự kiện tại nút ghim. Hàm riêng vẫn đảo pinned và React công bố kết quả qua aria-pressed.',
'The reading action should reach the article only once. Let the button use the parent handler through bubbling, avoiding a second update. The pressed state belongs to the pin, and the article continues to own visibility.~Thao tác đọc chỉ nên tới article một lần. Để nút dùng hàm của cha qua nổi bọt, tránh cập nhật lần hai. Nút ghim báo trạng thái nhấn, còn thẻ quản lý việc đóng mở.',
'Preventing default leaves the parent handler active. The hidden check opens the card then pins it and expects the card to remain open.~Chặn mặc định vẫn để hàm cha chạy. Ca kiểm ẩn mở thẻ rồi ghim và mong đợi thẻ vẫn mở.',
'Use sibling buttons without a clickable article when the design permits it. That removes the need for a propagation boundary.~Dùng hai nút ngang hàng không có article bấm được khi thiết kế cho phép. Khi ấy không cần điểm chặn lan truyền.'],
[attr('button:nth-child(2)','aria-pressed','true',click('button',1)),text('p','Đang mở',click('button')),hidden(text('p','Đang mở',click('article'))),hidden(text('p','Đang mở',click('button'),click('button',1))),hidden(attr('button:nth-child(2)','aria-pressed','false',click('button',1),click('button',1)))],
interview('I would model pinning and opening as two independent decisions. The first version only needs a button with a pressed state. Once the card itself responds to clicks, I would trace the event from the pin button to the card. I want the pin handler to run, then stop that particular click before the parent sees it. The read button can let the event bubble to the card. I would test pinning both a closed and an open notice, then check that a second pin click restores the original pressed state. I would also use the keyboard to confirm that both actions have accessible controls.~Em xem ghim và mở là hai quyết định độc lập. Bản đầu chỉ cần nút có trạng thái đã nhấn. Khi cả thẻ phản hồi cú bấm, em sẽ lần đường đi của sự kiện từ nút ghim lên thẻ. Em muốn hàm ghim chạy rồi chặn chính cú bấm đó trước khi cha nhận được. Nút đọc có thể để sự kiện nổi lên thẻ. Em sẽ thử ghim cả thông báo đang đóng và đang mở, rồi kiểm lần bấm ghim thứ hai có khôi phục trạng thái ban đầu không. ',
['Why stop bubbling? The parent would toggle visibility.~Vì sao chặn nổi bọt? Cha sẽ đảo trạng thái mở.','Why aria-pressed? It exposes the toggle state.~Vì sao aria-pressed? Nó báo trạng thái bật tắt.','What if the card disappears? Keep both native buttons working independently.~Nếu bỏ thẻ? Cho hai nút gốc hoạt động độc lập.']))
]);
