import { caseFile, topic, lesson, q, text, hidden, click } from './_moi.mjs';

const flow = `function reducer(state,action) {
  if(action.type==='choose') return {station:action.value,slot:'',step:2};
  if(action.type==='slot') return {...state,slot:action.value,step:3};
  if(action.type==='confirm' && state.step===3) return {...state,step:4};
  if(action.type==='back') return {...state,step:Math.max(1,state.step-1)};
  return state;
}
export default function App() {
  const [s,send]=React.useReducer(reducer,{station:'',slot:'',step:1});
  return <main>
    <p>Bước {s.step} · {s.station || 'Chưa chọn'} · {s.slot || 'Chưa đặt'}</p>
    <button onClick={()=>send({type:'choose',value:'Bắc'})}>Bắc</button>
    <button onClick={()=>send({type:'choose',value:'Nam'})}>Nam</button>
    <button disabled={s.step!==2} onClick={()=>send({type:'slot',value:'9h'})}>9h</button>
    <button onClick={()=>send({type:'confirm'})}>Xác nhận</button>
    <button onClick={()=>send({type:'back'})}>Lùi</button>
  </main>;
}`;
export default lesson('rx-5-5-du-an','5 8 14 18 26','EEMMH',
'A pickup desk is designing a four-step reservation. Staff must preserve a valid selection when moving back and discard it when changing locations.~Quầy nhận hàng thiết kế quy trình đặt chỗ bốn bước. Nhân viên cần giữ lựa chọn khi quay lại và bỏ lựa chọn cũ khi đổi địa điểm.',
topic('Changing a station during a reservation~Đổi trạm trong lúc đặt chỗ',
'A reviewer checks a station change and a confirmation attempt. The old time slot may belong to a different station.~Người duyệt kiểm lần đổi trạm và một lần xác nhận. Khung giờ cũ có thể thuộc trạm khác.',
q("const old={station:'A',slot:'8h'};\nconst next={...old,station:'B'};\nnext.station+' '+next.slot",'Which pair reaches the review screen?~Màn hình duyệt nhận cặp giá trị nào?','B 8h|B undefined|A 8h|A undefined','The spread carries the old time into the new object. Only the station is explicitly replaced.~Dấu trải đưa giờ cũ sang object mới. Phép gán chỉ thay trạm.'),
q("const state={step:2,slot:''};\nString(state.step===3 && Boolean(state.slot))",'Can the user confirm now?~Lúc này người dùng đã xác nhận được chưa?','false|true|2|undefined','The first condition fails because the current step is two. The confirmation must wait for a valid time selection.~Điều kiện đầu sai vì người dùng đang ở bước 2. Họ phải chọn giờ hợp lệ rồi mới xác nhận.'),
'Consider which fields depend on the station. A time selected for A cannot be assumed to remain available after a switch to B, even if the two stations display similar schedules.~Bạn xác định trường nào phụ thuộc trạm. Khung giờ của A chưa chắc còn trống ở B dù hai trạm có lịch giống nhau.',
'The confirmation rule cannot repair an invalid station and time pair on its own. Resetting the old slot when changing stations keeps the next review accurate.~Quy tắc xác nhận không tự sửa được cặp trạm và giờ sai. Nếu bỏ giờ cũ ngay khi đổi trạm, màn hình duyệt sau sẽ chính xác.',
'Use a separate confirmation step to display both values before saving. A shorter flow can still validate the same pair in one action.~Bạn có thể dành riêng một bước để người dùng kiểm lại hai giá trị trước khi lưu. Với quy trình ngắn hơn, một hành động vẫn có thể kiểm cả hai.'),
[
caseFile('a','Displaying the current reservation step~Hiển thị bước đặt chỗ hiện tại',`
export default function App(){
  const [step,set]=React.useState(1);
  return <main>
    <h2>Bước {step} / 4</h2>
    <button onClick={()=>set(Math.min(4,step+1))}>Tiếp</button>
  </main>;
}`,['{step}','1','{step+1}'],
'A coordinator advances a reservation. The progress header always shows the first step.~Điều phối viên chuyển bước đặt chỗ. Tiêu đề tiến độ luôn ghi bước đầu.',
['Show the current step followed by / 4. The existing button advances to a maximum of four.~Tiêu đề phải ghi bước hiện tại rồi đến “/ 4”. Nút có sẵn chỉ cho phép chuyển tới bước 4.'],
['The coordinator presses Tiếp once.~Điều phối viên bấm “Tiếp” một lần.','The heading reads Bước 2 / 4.~Tiêu đề hiện “Bước 2 / 4”.'],
['Locate the number controlled by the button. The initial state is one and the click calculates the next number without changing the total number of steps.~Bạn tìm số do nút điều khiển. State bắt đầu từ 1. Cú bấm tính số mới mà không đổi tổng số bước.',
'The first number must always match the screen the clerk is currently viewing, including the final confirmation page.~Số đầu phải luôn khớp màn hình đang mở, kể cả trang xác nhận cuối.',
'Read step directly in the heading. React will evaluate the expression again after the click requests an update to this state value.~Bạn đọc step ngay trong tiêu đề. React sẽ tính biểu thức lại sau khi cú bấm yêu cầu cập nhật state.',
'The upper bound belongs in the existing handler. At the final step another click requests the same value and leaves the label unchanged.~Điều kiện giới hạn đã có trong hàm xử lý. Khi tới bước cuối, lần bấm tiếp theo yêu cầu cùng giá trị nên nhãn giữ nguyên.',
'Adding one in the heading anticipates the next screen. The hidden final click would show five steps out of four.~Nếu cộng một trong tiêu đề, màn hình sẽ báo trước bước kế tiếp. Ca ẩn ở bước cuối sẽ hiện bước 5 trên 4.',
'Render a list of named stages if users need to know what comes next. The current header communicates only progress.~Nếu người dùng cần biết bước tiếp theo, bạn có thể hiện danh sách tên các bước. Tiêu đề này chỉ hiển thị tiến độ.'],
[text('h2','Bước 1 / 4'),text('h2','Bước 2 / 4',click('button')),hidden(text('h2','Bước 4 / 4',click('button'),click('button'),click('button'),click('button')))]),
caseFile('c','A time slot belongs to the previous station~Khung giờ vẫn thuộc trạm cũ',flow,["return {station:action.value,slot:'',step:2};","return {...state,station:action.value,step:2};","return {station:state.station,slot:'',step:2};"],
'A clerk selects a time at Bắc and switches to Nam. The review still displays the time from the first station.~Nhân viên chọn giờ ở Bắc rồi chuyển sang Nam. Bản xem trước vẫn hiện giờ của trạm đầu.',
['On a station choice clear any old slot and return to step two. Keep the new station name and other actions.~Khi chọn trạm, chương trình phải bỏ giờ cũ và trở về bước 2. Giữ tên trạm mới và các thao tác khác.'],
['The clerk selects Bắc, 9h and Nam.~Nhân viên chọn Bắc, 9h rồi Nam.','The heading reads Bước 2 · Nam · Chưa đặt.~Dòng tóm tắt ghi “Bước 2 · Nam · Chưa đặt”.'],
['Follow the choose action. It contains the destination station, while the old record also contains a slot that belongs to the earlier selection.~Bạn theo dõi hành động choose. Nó chứa trạm đích, còn bản ghi cũ chứa giờ của lựa chọn trước.',
'The slot must be empty whenever a station is chosen, even if a time was previously selected on the review screen.~Mỗi lần chọn trạm, giờ phải rỗng dù nhân viên đã chọn giờ trên màn hình duyệt.',
'Return a record containing the new station and a blank slot. The step field sends the clerk back to the time selection screen.~Bạn trả bản ghi có trạm mới và giờ rỗng. Trường step đưa nhân viên về màn hình chọn giờ.',
'The slot button now becomes active. A fresh choice moves to review with the new station and the new time visible together.~Nút chọn giờ hoạt động trở lại. Khi nhân viên chọn giờ mới, màn hình duyệt hiện trạm mới cùng giờ vừa chọn.',
'Copying the previous station instead of the action value loses the new choice. The hidden switch test checks both the cleared time and the new station.~Nếu lấy trạm cũ thay cho giá trị hành động, chương trình mất lựa chọn mới. Ca ẩn kiểm cả giờ đã xóa và tên trạm mới.',
'Preserve a separate draft for each station if a clerk needs to revisit old selections. That would require verifying availability before reuse.~Nếu nhân viên cần xem lại lựa chọn cũ, bạn có thể lưu nháp riêng mỗi trạm. Khi dùng lại, cần kiểm tra giờ còn trống.'],
[text('p','Bước 2 · Bắc · Chưa đặt',click('button')),text('p','Bước 3 · Bắc · 9h',click('button'),click('button',2)),hidden(text('p','Bước 2 · Nam · Chưa đặt',click('button'),click('button',2),click('button',1)))]),
caseFile('d','Guarding the confirmation step~Chặn xác nhận sai bước',flow,["action.type==='confirm' && state.step===3","action.type==='confirm'","action.type==='confirm' && state.station"],
'A staff member presses confirmation before selecting a time. The interface moves straight to completion without a valid reservation.~Nhân viên bấm xác nhận trước khi chọn giờ. Giao diện chuyển thẳng tới hoàn tất dù chưa đặt được chỗ.',
['Only step three may advance to step four on confirmation. Keep the existing station and slot in the summary.~Chỉ bước 3 được chuyển sang bước 4 khi xác nhận. Dòng tóm tắt phải giữ trạm và giờ hiện tại.'],
['The clerk selects Bắc and immediately confirms.~Nhân viên chọn Bắc rồi xác nhận ngay.','The form stays at step two.~Form vẫn ở bước 2.'],
['Locate the confirmation dispatch in the page. The button always sends the action, so the reducer must decide whether it can change the flow.~Bạn tìm nơi phát hành động xác nhận. Nút luôn gửi hành động nên reducer phải quyết định có cho chuyển bước hay không.',
'Only the review stage provides the combination of a chosen station and a time slot ready for confirmation in this workflow.~Trong quy trình này, chỉ bước duyệt mới có đủ trạm và giờ để nhân viên xác nhận.',
'The current step is part of the previous state. Checking it in the reducer prevents an early confirmation from overwriting a valid in-progress selection.~Bạn kiểm số bước trong state trước. Điều kiện trong reducer giúp tránh xác nhận sớm và giữ nguyên lựa chọn đang thực hiện.',
'The final branch returns the existing state for an invalid action. After selecting the time, the same confirm action can now complete the reservation.~Nhánh cuối trả về state hiện tại khi hành động sai. Sau khi chọn giờ, cùng hành động xác nhận có thể hoàn thành việc đặt chỗ.',
'Checking only the station allows a premature jump from step two. The hidden station-only case exposes that incomplete guard.~Nếu chỉ kiểm trạm, người dùng có thể nhảy từ bước 2 tới cuối. Ca ẩn chỉ chọn trạm phát hiện điều kiện thiếu.',
'Disable the button until review to make the restriction visible. Keeping the reducer check also protects callers outside the interface.~Bạn có thể khóa nút tới bước duyệt để người dùng thấy giới hạn. Điều kiện trong reducer vẫn bảo vệ các nơi gọi khác.'],
[text('p','Bước 1 · Chưa chọn · Chưa đặt',click('button',3)),text('p','Bước 4 · Bắc · 9h',click('button'),click('button',2),click('button',3)),hidden(text('p','Bước 2 · Bắc · Chưa đặt',click('button'),click('button',3)))]),
caseFile('e','Sharing a filter without saving a reservation~Chia sẻ bộ lọc mà không lưu lượt đặt',`
function filterLink(zone){
  const query=new URLSearchParams();
  query.set('zone',zone);
  return '?'+query.toString();
}
export default function App(){
  const [zone,setZone]=React.useState('Bắc');
  const [slot,setSlot]=React.useState('');
  const [link,setLink]=React.useState('');
  return <main>
    <button onClick={()=>setZone('Nam')}>Nam</button>
    <button onClick={()=>setSlot('9h')}>9h</button>
    <button onClick={()=>setLink(filterLink(zone))}>Chia sẻ</button>
    <p>{zone} · {slot || 'Chưa đặt'}</p>
    <output>{link}</output>
  </main>;
}`,['setLink(filterLink(zone))','setLink(filterLink(slot))',"setLink(filterLink(zone)+'&slot='+slot)"],
'A traveler sends a route filter to a colleague. The link also includes a tentative reservation that should stay private.~Khách gửi bộ lọc tuyến cho đồng nghiệp. Liên kết lại chứa giờ đặt tạm mà khách muốn giữ riêng.',
['Share only the selected zone as a URL query. Keep the tentative time visible in the local summary.~Liên kết chỉ được chứa khu vực đã chọn. Dòng tóm tắt cục bộ vẫn phải hiện giờ đặt tạm.','Generate a fresh link on each share click.~Mỗi lần bấm “Chia sẻ”, ứng dụng phải tạo lại liên kết.'],
['The traveler chooses Nam, 9h and shares.~Khách chọn Nam, 9h rồi bấm “Chia sẻ”.','The link reads ?zone=Nam.~Liên kết ghi “?zone=Nam”.'],
['Separate the shared filter from the booking draft. The user wants another person to see the same district but make an independent choice of time.~Bạn tách bộ lọc chia sẻ khỏi bản nháp đặt chỗ. Người nhận cần thấy cùng khu vực nhưng có thể tự chọn giờ.',
'The link is a snapshot taken when the visitor presses the share button. It should contain only the current filter at that moment.~Liên kết ghi lại lựa chọn tại thời điểm khách bấm nút. Nó chỉ chứa giá trị bộ lọc ở thời điểm đó.',
'The helper receives a single zone and encodes it using URLSearchParams. Passing the time as the argument would assign a time to the district key.~Hàm hỗ trợ nhận một khu rồi mã hóa bằng URLSearchParams. Nếu truyền giờ, chương trình sẽ ghi giờ vào khóa khu vực.',
'The page still reads slot directly for the local summary. Sharing does not reset or move that value into the address shown to the recipient.~Trang vẫn đọc slot để hiện tóm tắt cục bộ. Thao tác chia sẻ không xóa giờ và cũng không đưa nó vào địa chỉ gửi cho người nhận.',
'Appending a slot parameter leaks the draft. The hidden exact link check expects only the encoded district after a time selection.~Nếu nối thêm tham số giờ, liên kết sẽ lộ bản nháp. Ca ẩn kiểm nguyên chuỗi sau khi chọn giờ và chỉ chấp nhận khu vực.',
'Use a separate saved reservation identifier for a deliberate booking share. This control shares a search preference only.~Nếu khách muốn chia sẻ lượt đặt đã lưu, bạn có thể dùng mã đặt chỗ riêng. Nút này chỉ chia sẻ điều kiện tìm kiếm.'],
[text('output','?zone=Nam',click('button'),click('button',2)),text('p','Nam · 9h',click('button'),click('button',1)),hidden(text('output','?zone=Nam',click('button'),click('button',1),click('button',2)))])
]);
