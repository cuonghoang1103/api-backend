import { reading } from './_doc.mjs';
import { legacy } from './_old.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, moduleOf, text, attr, prop, count, click, type, submit, hidden } from './_chung2.mjs';

export default moduleOf('rx-3-3-loi', '6 4 21 17 18', 'EEHHM', [
warm('Associating a server error with its field~Gắn lỗi máy chủ với ô nhập',`
import {useState} from 'react';
export default function Form() {
  const [bad,setBad] = useState(false);
  return <form onSubmit={e => {e.preventDefault();setBad(true)}}>
    <label>Mã<input aria-invalid={bad} aria-describedby={bad ? 'problem' : undefined} /></label>
    {bad && <p id="problem" role="alert">Mã hết hạn</p>}
    <button>Kiểm</button>
  </form>;
}`,['aria-describedby={bad ? \'problem\' : undefined}','aria-describedby="hint"','aria-describedby="problem"'],
'A clerk gets a server error after checking a code. A screen reader cannot tell which field the message describes.~Nhân viên nhận lỗi máy chủ sau khi kiểm mã. Trình đọc màn hình không biết thông báo mô tả ô nào.',
['Keep the error hidden until Kiểm. Then associate Mã with the alert using its id.~Ẩn lỗi tới khi bấm Kiểm. Sau đó liên kết Mã với alert bằng id của nó.','Before the error, omit aria-describedby. Keep aria-invalid in sync with bad.~Trước khi có lỗi, bỏ aria-describedby. Giữ aria-invalid đồng bộ với bad.'],
['Click Kiểm.~Nhân viên bấm “Kiểm” và thấy lỗi “Mã hết hạn” dưới ô nhập.','The result is Mã hết hạn.~Kết quả hiển thị là Mã hết hạn.'],
['Find the message in the form. The paragraph contains the server response and already has an identifier that can be referenced.~Tìm thông báo trong form. Đoạn văn chứa phản hồi máy chủ và đã có định danh để tham chiếu.',
'Compare the two renders. Initially bad is false, so the paragraph is missing and a reference to its id would point nowhere.~So hai lần render. Ban đầu bad sai nên đoạn văn vắng mặt và tham chiếu tới id của nó không trỏ đâu.',
'After the submit handler sets bad, React inserts the alert. Use the same condition to supply its id as the field description.~Sau khi hàm gửi đặt bad, React chèn alert. Dùng cùng điều kiện để đưa id của nó làm mô tả ô.',
'Check the accessible name separately. The label still names the input, while the new reference supplies extra detail about the failed check. These two relationships serve different purposes. The error is a description of this field, so the association only exists while the message is present.~Kiểm tên trợ năng riêng. Label vẫn đặt tên ô, còn tham chiếu mới cung cấp chi tiết bổ sung về lần kiểm thất bại. Thông báo giải thích lỗi của ô mã. Vì vậy, ô chỉ cần tham chiếu tới đoạn báo lỗi khi đoạn đó đang hiện.',
'Always linking to problem passes the failed submission case. The hidden initial check catches the reference to an absent element.~Luôn nối tới problem qua ca gửi lỗi. Ca kiểm ẩn ban đầu bắt tham chiếu tới phần tử vắng mặt.',
'Keep a permanent description for ordinary instructions. If help text always exists, add the error id only while the alert is present.~Giữ mô tả cố định cho hướng dẫn thường. Nếu luôn có trợ giúp, chỉ thêm id lỗi khi alert hiện diện.'],
[text('[role="alert"]','Mã hết hạn',submit),attr('input','aria-describedby','problem',submit),hidden(count('input[aria-describedby]',0))]),

reading(read('Two submit calls in one event~Hai lần gọi gửi trong một sự kiện',`
const [busy,setBusy] = useState(false);
function send() {
  if (busy) return;
  setBusy(true);
  request();
}
function retryTwice() {
  send();
  send();
}`,
'A reviewer tests a retry control that calls the same handler twice in one event. The service receives repeated work.~Người duyệt thử nút gửi lại gọi cùng hàm hai lần trong một sự kiện. Dịch vụ nhận việc lặp.',
'How many calls to request occur when retryTwice runs once from idle?~Có bao nhiêu lần gọi request khi retryTwice chạy một lần từ trạng thái nghỉ?',
['Two~Hai','One because setBusy immediately changes the variable~Một vì setBusy đổi biến ngay','Zero because batching cancels requests~Không vì gom cập nhật hủy yêu cầu','Four because Strict Mode repeats handlers~Bốn vì Strict Mode lặp hàm xử lý'],
['Call send once from idle.~Khi người thử gọi send một lần lúc hệ thống đang nghỉ, dịch vụ nhận một yêu cầu.','The result is One request.~Kết quả hiển thị là Một yêu cầu.'],
['Follow the two calls inside the same event. Both invoke the function created during the render where busy was false.~Theo hai lần gọi trong cùng sự kiện. Cả hai dùng hàm tạo ở lần render mà busy là false.',
'The first guard permits the call. setBusy queues a change, then request runs as an ordinary JavaScript function immediately.~Điều kiện đầu cho phép gọi. setBusy xếp một thay đổi rồi request chạy ngay như hàm JavaScript thông thường.',
'The second guard still reads false from that render. No new handler has replaced the original function inside retryTwice.~Điều kiện thứ hai vẫn đọc false từ lần render đó. Chưa có hàm xử lý mới thay hàm gốc trong retryTwice.',
'The second call therefore sends again. React may combine the state updates, but the two service calls have already happened. Batching affects the rendering work that follows the event, leaving the requests untouched.~Lần gọi thứ hai vì vậy gửi tiếp. React có thể gộp cập nhật state nhưng hai lần gọi dịch vụ đã xảy ra.',
'Choosing one assumes the setter changes a local variable immediately. The hidden answer check counts the actual calls inside the event.~Chọn một là giả định hàm đặt đổi biến cục bộ ngay. Ca kiểm ẩn đếm lần gọi thật trong sự kiện.',
'Use a ref lock for immediate exclusion and disable the button for feedback. A server can also reject duplicate operation identifiers.~Dùng chốt ref để chặn ngay và khóa nút để phản hồi. Máy chủ cũng có thể từ chối định danh thao tác trùng.']),
`const lock = {current:false};
let calls = 0;
function send() {
  if (lock.current) return;
  lock.current = true;
  calls++;
}
send(); send(); lock.current = false; send();
String(calls)`,"How many calls reach the counter?~Có bao nhiêu lần gọi đi tới bộ đếm?",["2~2","3~3","1~1","0~0"],"The second call sees the first write immediately. Releasing the lock permits the third caller to reach the counter.~Lần gọi thứ hai thấy ngay giá trị mà lần đầu vừa ghi. Khi chốt được mở, lần gọi thứ ba có thể tăng bộ đếm thêm một lần."),

task('b','Duplicate handover requests on one click~Một lần bấm gửi trùng phiếu bàn giao',
legacy('Bàn giao','Phiếu thử','Gửi phiếu','Bấm Xong khi nhận phản hồi','Không gửi ra ngoài',`
function Workspace() {
  const lock = useRef(false);
  const [busy,setBusy] = useState(false);
  const [calls,setCalls] = useState(0);

  function send() {
    console.log('send busy='+busy);
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setCalls(n => n + 1);
  }

  function finish() {
    lock.current = false;
    setBusy(false);
  }

  return (
    <>
      <button onClick={() => {send();send()}} disabled={busy}>
        Gửi đôi
      </button>
      <button onClick={finish} disabled={!busy}>
        Xong
      </button>
      <p>{busy ? 'Đang gửi' : 'Sẵn sàng'}</p>
      <output>Số lượt {calls}</output>
    </>
  );
}`),
['if (lock.current) return;\n    lock.current = true;','if (busy) return;','if (busy) return;\n    lock.current = true;'],
'A tester says “Gửi đôi creates two requests before the button locks.” The console trace shows “send busy=false” twice in the same event. Each repeat would create another handover.~Người thử báo “Gửi đôi tạo hai yêu cầu trước khi khóa nút.” Nhật ký ghi “send busy=false” hai lần trong cùng sự kiện. Mỗi lần lặp sẽ tạo thêm một phiếu bàn giao.',
['Change only the guard in send. Gửi đôi simulates two synchronous attempts and must count one request.~Chỉ sửa chốt trong send. Gửi đôi mô phỏng hai lần thử đồng bộ và phải đếm một yêu cầu.','Show Đang gửi and disable Gửi đôi until Xong. Then allow a new request and keep the cumulative count.~Hiện Đang gửi và khóa Gửi đôi tới khi bấm Xong. Sau đó cho gửi mới và giữ tổng số lượt.'],
['Click Gửi đôi once.~Người thử bấm “Gửi đôi” một lần.','The result is Đang gửi, Số lượt 1.~Màn hình báo “Đang gửi” và “Số lượt 1”.'],
'Use the existing ref for immediate exclusion. No clock or network is involved.~Dùng ref sẵn có để chặn ngay. Không dùng đồng hồ hay mạng.',
['Read the trace alongside the button handler. Both attempts run before React can display the disabled button or create a new state snapshot.~Đọc nhật ký cạnh hàm nút. Hai lần thử chạy trước khi React hiện nút khóa hoặc tạo ảnh chụp state mới.',
'Inspect the existing ref. Its current property survives rendering and changes immediately, so the second call can observe the first write.~Xem ref sẵn có. Thuộc tính current tồn tại qua các lần render và đổi ngay nên lần gọi hai thấy lần ghi đầu.',
'Check and set the lock before counting a request. The second call stops at the guard and never reaches the counter.~Kiểm rồi đặt chốt trước khi đếm yêu cầu. Lần gọi thứ hai dừng ở điều kiện và không tới bộ đếm.',
'Keep busy for rendering. The finish button stands in for the response and releases both the immediate lock and visible disabled state. The second click after completion should start a new request rather than being blocked by the previous one.~Giữ busy để vẽ. Nút Xong thay cho phản hồi và mở cả chốt tức thời lẫn trạng thái khóa hiển thị. Sau khi phản hồi tới, người dùng phải gửi được phiếu mới. Chốt của lần gửi trước cần được mở đúng lúc.',
'Writing the ref while still checking busy leaves both calls active. The hidden second cycle expects two requests in total rather than four.~Ghi ref nhưng vẫn kiểm busy khiến hai lệnh đều chạy. Ca kiểm ẩn chu kỳ hai mong đợi tổng hai yêu cầu thay vì bốn.',
'Use a server operation id for retries across tabs. A local ref can only protect the current component instance from immediate duplicates.~Dùng id thao tác máy chủ cho lần thử lại qua nhiều tab. Ref cục bộ chỉ bảo vệ bản component hiện tại khỏi lặp tức thì.'],
[text('output','Số lượt 1',click('button')),prop('section button:nth-child(2)','disabled',true,click('button')),hidden(text('output','Số lượt 2',click('button'),click('button',1),click('button'))),hidden(text('section p','Sẵn sàng',click('button'),click('button',1)))]),

task('e','Shipment form during submission and rejection~Form gửi lô hàng khi chờ và bị từ chối',`
import {useState} from 'react';

export default function App() {
  const [stage,setStage] = useState('idle');
  const [code,setCode] = useState('');
  const busy = stage === 'sending';
  return <main>
    <form onSubmit={e => {e.preventDefault(); setStage('sending')}}>
      <label>Mã lô<input value={code} disabled={busy} onChange={e => setCode(e.target.value)} /></label>
      <button disabled={busy}>Gửi</button>
    </form>
    <button disabled={!busy} onClick={() => setStage('error')}>Từ chối</button>
    <button disabled={!busy} onClick={() => setStage('done')}>Chấp nhận</button>
    {stage === 'error' ? <p role="alert">Thử lại</p>
      : <p role="status">{busy ? 'Đang gửi' : stage === 'done' ? 'Đã nhận '+code : 'Chưa gửi'}</p>}
  </main>;
}`,
['stage === \'error\' ? <p role="alert">Thử lại</p>\n      : <p role="status">{busy ? \'Đang gửi\' : stage === \'done\' ? \'Đã nhận \'+code : \'Chưa gửi\'}</p>',"<p role=\"status\">Chưa gửi</p>","<p role=\"status\">{busy ? 'Đang gửi' : 'Đã nhận '+code}</p>"],
'A warehouse desk previews a shipment form. A failed attempt looks successful, making staff discard the code before retrying.~Quầy kho xem trước form gửi lô hàng. Lần thất bại trông như thành công khiến nhân viên bỏ mã trước khi thử lại.',
['Announce Chưa gửi initially and Đang gửi while waiting. Disable the input and Gửi while waiting.~Báo Chưa gửi ban đầu và Đang gửi lúc chờ. Khóa ô nhập và Gửi lúc chờ.','Từ chối displays Thử lại as an alert and keeps the code. Chấp nhận displays Đã nhận followed by the full code in status.~Từ chối hiện Thử lại dạng alert và giữ mã. Chấp nhận hiện Đã nhận kèm đầy đủ mã trong status.'],
['Type Lô phía đông, submit and click Từ chối.~Thủ kho gõ “Lô phía đông”, gửi form rồi bấm “Từ chối”.','The result is Thử lại.~Màn hình hiện “Thử lại”.'],
'Keep the labelled field, native controls and simulated responses. Use a status region for ordinary messages.~Giữ ô có nhãn, nút gốc và phản hồi mô phỏng. Dùng vùng status cho thông báo thường.',
['List the four possible stages before writing the message. Only sending locks the controls, but the three other stages mean different things.~Liệt kê bốn trạng thái trước khi viết thông báo. Chỉ đang gửi khóa nút nhưng ba trạng thái còn lại có nghĩa khác nhau.',
'Start with idle. The empty form has no response yet, so the text should tell the operator that nothing has been sent.~Bắt đầu với idle. Form rỗng chưa có phản hồi nên chữ cần báo nhân viên chưa gửi gì.',
'Submitting moves to sending and the reply controls become available. Keep the entered code intact while the operator chooses a simulated response.~Gửi chuyển sang sending và nút phản hồi hoạt động. Giữ mã nguyên vẹn khi nhân viên chọn phản hồi mô phỏng.',
'Separate the failure branch because it needs an alert. A successful response instead includes the exact code inside the ordinary status region. The operator must be able to retry with the same code after the service rejects a submission.~Tách nhánh lỗi vì cần alert. Phản hồi thành công đưa đúng mã vào vùng status thường. Sau khi dịch vụ từ chối yêu cầu, nhân viên vẫn phải thấy mã lô để có thể gửi lại mà không cần nhập từ đầu.',
'Using success for every nonbusy stage misreports rejection. The hidden failure check expects an alert and catches the false confirmation.~Dùng thành công cho mọi trạng thái không bận báo sai lần từ chối. Ca kiểm ẩn thất bại mong đợi alert và bắt xác nhận sai.',
'Use a lookup table for a larger set of fixed messages. Here success needs dynamic text and failure has a different role.~Dùng bảng tra khi có nhiều thông báo cố định. Ở đây thành công cần chữ động còn lỗi có vai trò khác.'],
[text('[role="status"]','Chưa gửi'),prop('form button','disabled',true,submit),text('[role="status"]','Đã nhận Lô phía đông',type('input','Lô phía đông'),submit,click('button',2)),hidden(text('[role="alert"]','Thử lại',submit,click('button',1))),hidden(prop('input','value','Lô phía đông',type('input','Lô phía đông'),submit,click('button',1)))]),

task('f','Stale error after a successful retry~Lỗi cũ còn hiện sau khi gửi lại thành công',`
import {useState} from 'react';
export default function App() {
  const [note,setNote] = useState('');
  const [error,setError] = useState(false);
  const [saved,setSaved] = useState('');
  function save(e) {
    e.preventDefault();
    if (note === 'X') {
      setError(true);
      return;
    }
    setError(false);
    setSaved(note);
  }
  return <form onSubmit={save}>
    <label>Ghi chú<input value={note} onChange={e => setNote(e.target.value)} /></label>
    {error && <p role="alert">Mã X đã dùng</p>}
    <button>Lưu</button>
    <output>{saved || 'Chưa lưu'}</output>
  </form>;
}`,
['setError(false);\n    setSaved(note);','setSaved(note);','setError(false);\n    setSaved("Đã lưu");'],
'A support agent retries a rejected note. The old error remains above the successful result and leads to another unnecessary submission.~Nhân viên hỗ trợ thử lại ghi chú bị từ chối. Lỗi cũ vẫn nằm trên kết quả thành công khiến họ gửi thêm lần nữa.',
['The simulated service rejects X. Show Mã X đã dùng in an alert and preserve the previous saved value.~Dịch vụ mô phỏng từ chối X. Hiện Mã X đã dùng trong alert và giữ giá trị đã lưu trước.','On a successful retry remove the alert and display the actual submitted note.~Khi thử lại thành công, bỏ alert và hiện đúng ghi chú đã gửi.'],
['Submit X then submit Y.~Nhân viên gửi X rồi thử lại với Y.','The result is Y, no alert.~Kết quả hiện Y và thông báo lỗi biến mất.'],
'Keep the existing form and the typed note. The service rejects only the exact string X.~Giữ form và ghi chú đã gõ. Dịch vụ chỉ từ chối đúng chuỗi X.',
['Read the early return in save. It protects the last accepted note when the simulated service reports that X is already in use.~Đọc return sớm trong save. Nó bảo vệ ghi chú đã nhận khi dịch vụ mô phỏng báo X đã dùng.',
'Look at the successful path. Saving the new text alone leaves error true after a failed attempt because the previous state is preserved.~Xem nhánh thành công. Chỉ lưu chữ mới khiến error vẫn đúng sau lần thất bại vì state cũ được giữ.',
'Clear the error on that path. React then removes the alert and shows the submitted note together in the next render.~Xóa lỗi ở nhánh đó. React sau đó bỏ alert và hiện ghi chú đã gửi cùng lúc trong lần render sau.',
'Test the reverse order as well. A later rejection must keep the previous accepted value, even while the field displays X. A successful retry replaces the old error while retaining the newly accepted note.~Thử thêm thứ tự ngược. Lần từ chối sau phải giữ giá trị đã nhận trước dù ô đang hiện X. Sau khi thử lại thành công, màn hình cần bỏ lỗi cũ và giữ nội dung mới.',
'Replacing the result with a generic success message loses the note. The hidden retry check expects the accepted text Y.~Thay kết quả bằng báo thành công chung làm mất ghi chú. Ca kiểm ẩn thử lại mong đợi chữ đã nhận Y.',
'Use a single response object for mutually exclusive messages if the product does not retain earlier accepted values after failures.~Dùng một object phản hồi cho các thông báo loại trừ nhau nếu sản phẩm không giữ giá trị đã nhận trước khi lỗi.'],
[text('[role="alert"]','Mã X đã dùng',type('input','X'),submit),count('[role="alert"]',0,type('input','X'),submit,type('input','Y'),submit),hidden(text('output','Y',type('input','X'),submit,type('input','Y'),submit)),hidden(text('output','Y',type('input','Y'),submit,type('input','X'),submit))],
ticket('When should the error disappear?~Khi nào lỗi biến mất?','After a successful retry. Keep the last accepted note on a failure.~Sau lần thử lại thành công. Khi lỗi vẫn giữ ghi chú đã nhận gần nhất.',
['Cleared the old error on success.~Xóa lỗi cũ khi thành công.','Preserved the submitted note.~Giữ ghi chú đã gửi.','Kept the previous result on rejection.~Giữ kết quả trước khi bị từ chối.','Checked both retry orders.~Kiểm hai thứ tự thử lại.']))
]);
