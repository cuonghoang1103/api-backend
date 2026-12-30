import { caseFile, topic, lesson, q, text, prop, hidden, click, type } from './_moi.mjs';

const flow = `function reducer(state, action) {
  switch(action.type) {
    case 'next': return Math.min(3,state+1);
    case 'back': return Math.max(1,state-1);
    case 'reset': return 1;
    default: return state;
  }
}
export default function App(){
  const [step,dispatch]=React.useReducer(reducer,1);
  return <main>
    <h2>Bước {step}</h2>
    <button onClick={()=>dispatch({type:'next'})}>Tiếp</button>
    <button onClick={()=>dispatch({type:'back'})}>Lùi</button>
    <button onClick={()=>dispatch({type:'reset'})}>Làm lại</button>
  </main>;
}`;
export default lesson('rx-5-2-reducer','5 7 14 17 23','EEMMH',
'The intake form has three steps. A coordinator needs a reliable way to restart or undo a step.~Form tiếp nhận có ba bước. Điều phối viên cần quay lại hoặc bắt đầu lại đúng lúc.',
topic('Reducer actions and object identity~Hành động của reducer và tham chiếu object',
'A teammate tests a reducer with an unexpected action. A second test compares the state before and after a change.~Đồng nghiệp thử reducer với một hành động lạ. Phép thử sau so sánh state trước và sau một lần đổi.',
q("const reduce=(n,t)=>t==='add'?n+1:n;\nString(['add','skip','add'].reduce(reduce,3))",'What is the final count?~Số đếm cuối cùng là bao nhiêu?','5|3|4|6','Two actions increase the count, while skip returns the previous state.~Hai hành động tăng số đếm. Hành động skip trả về state trước đó.'),
q("const old={n:2};\nconst next={...old,n:3};\n[old.n,next.n,Object.is(old,next)].join(', ')",'Which values and identity result are visible?~Hai giá trị và kết quả so tham chiếu là gì?','2, 3, false|3, 3, true|2, 3, true|2, 2, false','The spread creates a new object. Replacing its field leaves the earlier object intact.~Dấu trải tạo object mới. Khi thay trường n trong bản mới, object cũ vẫn giữ giá trị ban đầu.'),
'A reducer is a function that converts a previous state and an action into a next state. It can be tested independently from the component that dispatches each action.~Reducer là hàm nhận state trước và hành động để tính state tiếp theo. Bạn có thể kiểm hàm này riêng với component phát hành động.',
'Check the skip action between the two additions. It leaves the intermediate result at four, so the next increment starts there. Mutating the first record would instead change both numbers and make the identity comparison true.~Bạn kiểm hành động skip nằm giữa hai lần cộng. Nó giữ số 4 để lần cộng sau bắt đầu từ đó. Nếu sửa trực tiếp bản ghi đầu, cả hai số sẽ đổi và phép so tham chiếu sẽ cho true.',
'Returning the old object is useful for a rejected action. A real change should produce a fresh object rather than modifying the previous one.~Với hành động bị từ chối, bạn có thể trả object cũ. Khi dữ liệu đổi, hãy tạo object mới để giữ bản trước nguyên vẹn.'),
[
caseFile('a','Dispatching a named action~Gửi lệnh tăng số đếm cho reducer',`
function reducer(n,action) {
  return action.type==='accept' ? n+1 : n;
}
export default function App(){
  const [n,send]=React.useReducer(reducer,0);
  return <button onClick={()=>send({type:'accept'})}>Nhận {n}</button>;
}`,["type:'accept'","type:'save'","type:'accepted'"],
'A clerk clicks the acceptance button on a parcel list. The number stays unchanged after the click.~Nhân viên bấm nút nhận kiện trên danh sách. Sau cú bấm, số đếm vẫn đứng yên.',
['Send the action expected by the reducer on each click. Start at Nhận 0.~Mỗi lần bấm, nút phải gửi hành động mà reducer nhận biết. Ban đầu nút ghi “Nhận 0”.'],
['The clerk clicks once.~Nhân viên bấm nút một lần.','The label changes to Nhận 1.~Nhãn nút đổi thành “Nhận 1”.'],
['The button calls send with a small object. Read its type alongside the comparison in reducer.~Bạn đọc trường type trong object mà nút gửi cho hàm send rồi đối chiếu với điều kiện trong reducer.',
'Each accepted action contributes exactly one parcel, including consecutive clicks on the same control.~Mỗi hành động hợp lệ thêm đúng một kiện, kể cả khi nhân viên bấm cùng nút liên tiếp.',
'React passes the previous count and the action object to reducer. The function returns the next count without changing the old number.~React đưa số đếm trước và object hành động vào reducer. Hàm trả số tiếp theo mà không sửa số cũ.',
'The matching branch runs only for the exact string accept. Any unknown action leaves the current value unchanged.~Nhánh tăng chỉ chạy khi tên hành động đúng là accept. Mọi tên lạ đều giữ nguyên số hiện tại.',
'The spelling accepted looks plausible but misses the branch. The hidden second click still displays zero instead of two.~Tên accepted trông hợp lý nhưng không khớp điều kiện. Ca ẩn bấm lần hai vẫn thấy 0 thay vì 2.',
'A state setter works for one simple counter. A reducer becomes useful when several actions need to update the count under shared rules.~Với một bộ đếm, bạn có thể dùng hàm đặt state. Reducer hữu ích khi nhiều hành động cần cập nhật số đếm theo quy tắc chung.'],
[text('button','Nhận 0'),text('button','Nhận 1',click('button')),hidden(text('button','Nhận 2',click('button'),click('button')))]),
caseFile('c','A form advances beyond its last step~Form chuyển quá bước cuối',flow,['Math.min(3,state+1)','state+1','Math.min(2,state+1)'],
'An intake worker clicks Next several times and lands on a missing page. The form has exactly three steps.~Nhân viên bấm “Tiếp” nhiều lần rồi gặp trang không tồn tại. Form chỉ có ba bước.',
['Stop at step three. Keep Back and Restart working at both limits.~Bạn giới hạn bước cuối ở 3. Hai nút “Lùi” và “Làm lại” vẫn phải hoạt động ở cả hai đầu.'],
['The worker presses Next three times.~Nhân viên bấm “Tiếp” ba lần.','The form stays on Bước 3.~Form dừng ở “Bước 3”.'],
['Read the reducer and identify the only action that increases the step. The handler sends next without knowing the upper limit.~Bạn tìm hành động duy nhất làm tăng số bước. Nút gửi next mà không cần biết giới hạn trên.',
'The third press proposes four, which the reducer should reject before React renders another heading.~Lần bấm thứ ba đề xuất bước 4. Reducer cần chặn giá trị này trước khi React hiện tiêu đề mới.',
'Apply the limit in the reducer so every caller follows the same rule. There is no need to add a second step variable to the form.~Bạn đặt giới hạn trong reducer để mọi nơi gọi đều theo cùng quy tắc. Form không cần thêm biến bước thứ hai.',
'Once the step reaches three, the next action preserves that number. Back can still move the user to the preceding screen.~Khi tới bước 3, hành động next giữ nguyên số đó. Nút “Lùi” vẫn đưa người dùng về màn hình trước.',
'Stopping at two prevents completion. The hidden sequence checks a return to step two after reaching the third screen.~Nếu dừng ở 2, nhân viên không thể hoàn thành form. Ca ẩn kiểm việc quay về bước 2 sau khi tới màn hình thứ ba.',
'Disable the Next button too when a design calls for visible feedback. Keep the reducer guard to protect other callers.~Nếu giao diện cần báo rõ đã tới cuối, bạn có thể khóa nút “Tiếp” và vẫn giữ điều kiện chặn trong reducer.'],
[text('h2','Bước 2',click('button')),text('h2','Bước 1',click('button',1)),hidden(text('h2','Bước 3',click('button'),click('button'),click('button'))),hidden(text('h2','Bước 2',click('button'),click('button'),click('button',1)))]),
caseFile('d','Restarting an intake without losing its reference~Làm lại phiếu mà vẫn giữ mã hồ sơ',`
function reducer(state,action){
  if(action.type==='next') return {...state,step:state.step+1};
  if(action.type==='reset') return {...state,step:1};
  if(action.type==='edit') return {...state,id:action.id};
  return state;
}
export default function App(){
  const [s,send]=React.useReducer(reducer,{id:'K1',step:1});
  return <main>
    <input aria-label="Mã" value={s.id} onChange={e=>send({type:'edit',id:e.target.value})} />
    <p>{s.id} · {s.step}</p>
    <button onClick={()=>send({type:'next'})}>Tiếp</button>
    <button onClick={()=>send({type:'reset'})}>Làm lại</button>
  </main>;
}`,['return {...state,step:1};',"return {id:'K1',step:1};",'return {step:1};'],
'An intake worker restarts the steps of a case. The old default code replaces the identifier that the worker just entered.~Nhân viên bắt đầu lại các bước tiếp nhận. Mã mặc định cũ ghi đè mã hồ sơ vừa nhập.',
['Restart at step one without changing the entered code. Keep the edit and advance actions.~Nút “Làm lại” phải đưa form về bước 1 nhưng giữ mã đã nhập. Người dùng vẫn sửa được mã và chuyển bước.'],
['The worker types E9, advances and restarts.~Nhân viên gõ E9, bấm “Tiếp” rồi bấm “Làm lại”.','The display reads E9 · 1.~Dòng kết quả ghi “E9 · 1”.'],
['Separate the persistent case identifier from the step number. Only the step belongs to the part of the workflow that restarts.~Bạn phân biệt mã hồ sơ với số bước. Chỉ số bước thuộc phần quy trình mà nhân viên muốn bắt đầu lại.',
'The current identifier may differ from the initial K1, even after the user reaches a later step.~Mã hiện tại có thể khác K1, kể cả khi nhân viên đã chuyển sang bước tiếp theo.',
'The reset branch should preserve the fields on the previous record. Copying them before assigning the new step keeps the current code available.~Bạn chép các trường từ bản ghi trước rồi mới đặt số bước. Nhờ đó, mã nhân viên nhập vẫn còn trong object mới.',
'The input and paragraph both read the returned record. A change to the reset branch affects both views on the next render.~Ô nhập và đoạn văn cùng đọc bản ghi mà reducer trả về. Sửa nhánh reset sẽ tác động tới cả hai nơi trong lần render tiếp theo.',
'Returning step alone drops the id. The hidden check reads the actual input after a reset to catch that missing property.~Nếu chỉ trả step thì id bị mất. Ca ẩn đọc giá trị ô nhập sau khi đặt lại để phát hiện trường thiếu.',
'Use an initial state object when restarting an entirely new case. This action restarts the same case with the same identifier.~Nếu nhân viên tạo hồ sơ khác, bạn có thể dùng lại object ban đầu. Lần này họ vẫn xử lý hồ sơ cũ.'],
[text('p','K1 · 2',click('button')),text('p','E9 · 1',type('input','E9'),click('button'),click('button',1)),hidden(prop('input','value','B5',type('input','B5'),click('button',1)))]),
caseFile('e','Preventing approval before a review~Chặn duyệt trước khi kiểm tra',`
function reducer(stage,action){
  if(action.type==='check') return 'Đã kiểm';
  if(action.type==='approve' && stage==='Đã kiểm') return 'Đã duyệt';
  if(action.type==='reopen') return 'Mới';
  return stage;
}
export default function App(){
  const [stage,send]=React.useReducer(reducer,'Mới');
  return <main>
    <button onClick={()=>send({type:'check'})}>Kiểm</button>
    <button onClick={()=>send({type:'approve'})}>Duyệt</button>
    <button onClick={()=>send({type:'reopen'})}>Mở lại</button>
    <p role="status">{stage}</p>
  </main>;
}`,["action.type==='approve' && stage==='Đã kiểm'","action.type==='approve'","action.type==='approve' && stage!=='Đã duyệt'"],
'A warehouse lead receives an approval for an unchecked batch. A reopened batch must go through review again.~Trưởng kho nhận phiếu duyệt cho lô chưa kiểm. Khi mở lại lô, nhân viên phải kiểm tra lại.',
['Only approve a checked batch. Reopening returns it to Mới and clears the prior approval.~Chỉ cho duyệt lô đã kiểm. Khi mở lại, trạng thái phải trở về “Mới” và bỏ kết quả duyệt trước.','Keep the three actions and announce the current stage.~Giữ ba nút thao tác và thông báo trạng thái hiện tại.'],
['The lead checks and approves a batch.~Trưởng kho bấm “Kiểm” rồi “Duyệt”.','The status reads Đã duyệt.~Màn hình hiện “Đã duyệt”.'],
['List the permitted transitions before choosing a condition. A new batch must pass through the checked stage before it can be approved.~Bạn liệt kê các bước được phép. Một lô mới phải qua bước kiểm tra trước khi được duyệt.',
'A fresh batch and a reopened batch share the same starting state, so the same guard should protect both cases.~Lô mới và lô vừa mở lại cùng có trạng thái ban đầu. Một điều kiện chặn có thể bảo vệ cả hai trường hợp.',
'Read the current stage when the reducer receives approve. The action alone does not tell the reducer whether the earlier inspection took place.~Khi reducer nhận approve, bạn đọc cả trạng thái hiện tại. Chỉ tên hành động không cho biết lô đã được kiểm hay chưa.',
'Return the previous stage for invalid transitions. The existing status region then keeps telling the operator which action is still needed.~Nếu hành động chưa hợp lệ, bạn trả trạng thái trước đó. Vùng thông báo tiếp tục cho nhân viên biết họ đang ở bước nào.',
'Checking only that the batch is unapproved accepts Mới. The hidden reopen and approve sequence exposes this invalid transition.~Nếu chỉ kiểm lô chưa duyệt, chương trình sẽ nhận cả “Mới”. Ca ẩn mở lại rồi duyệt ngay sẽ phát hiện lỗi.',
'Disable approval in the interface for clearer feedback. The reducer must still guard the transition when an action arrives from another source.~Bạn có thể khóa nút duyệt để người dùng hiểu rõ hơn. Reducer vẫn cần chặn hành động từ nguồn khác.'],
[text('p','Mới',click('button',1)),text('p','Đã duyệt',click('button'),click('button',1)),hidden(text('p','Mới',click('button'),click('button',1),click('button',2),click('button',1)))])
]);
