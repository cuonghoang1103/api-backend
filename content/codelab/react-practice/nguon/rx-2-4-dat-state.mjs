import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, moduleOf, text, list, prop, source, click, hidden } from './_chung2.mjs';

export default moduleOf('rx-2-4-dat-state', '5 4 12 6 18', 'EEMEM', [
warm('A dial and a speaker display disagree~Núm chỉnh và bảng loa hiện số khác nhau',`
import {useState} from 'react';
function Dial({level,onRaise}) {
  return <button onClick={onRaise}>Mức {level}</button>;
}
export default function App() {
  const [level,setLevel] = useState(2);
  return <main><Dial level={level} onRaise={() => setLevel(n => n+1)} /><p>Loa {level}</p></main>;
}`,['<p>Loa {level}</p>','<p>Loa 2</p>','<p>Loa {level-1}</p>'],
'A sound operator raises a dial. The speaker display stays at its starting level, so the operator keeps turning it.~Người chỉnh âm tăng núm. Bảng loa giữ mức đầu nên họ tiếp tục vặn.',
['Keep one level in App. Dial and the speaker paragraph must show the same number.~Giữ một level trong App. Dial và đoạn văn loa phải hiện cùng số.','Each click on the dial raises both displays by one.~Mỗi cú bấm núm tăng cả hai màn hình một đơn vị.'],
['Click Mức 2.~Người chỉnh âm bấm “Mức 2”.','The result is Mức 3, Loa 3.~Nút đổi thành “Mức 3” và bảng loa hiện “Loa 3”.'],
['Look for the common parent of the two displays. App already owns the level and passes it down to the dial through a prop.~Tìm cha chung của hai màn hình. App đã giữ mức âm và truyền nó xuống núm qua prop.',
'Read the button callback. It asks App to add one to the previous value, so the dial does not need its own independent counter.~Đọc hàm nút. Nó yêu cầu App cộng một vào giá trị trước nên núm không cần bộ đếm độc lập.',
'Inspect the second reader. The literal two happens to match the starting level but cannot follow later requests from the dial.~Xem nơi đọc thứ hai. Số hai viết cố định tình cờ khớp mức đầu nhưng không theo được yêu cầu sau của núm.',
'Render both labels from the same level. Each change produces a fresh pair of labels from the same snapshot of the parent. Only the numbers change. The two numbers agree because both displays receive their value from the same render of App.~Vẽ hai nhãn từ cùng level. Mỗi lần đổi cho một cặp nhãn mới từ cùng ảnh chụp của cha. Chỉ các con số thay đổi. Hai số khớp nhau vì cả núm chỉnh và bảng loa đều lấy giá trị từ cùng lần render của App.',
'Subtracting one gives the previous reading. The hidden check after two clicks expects Loa 4 and catches the lagging speaker label.~Trừ một cho số đọc trước. Ca kiểm ẩn sau hai cú bấm mong đợi Loa 4 và bắt nhãn loa bị chậm.',
'Keep state in Dial if the speaker display disappears. The nearest common parent is the right place while both readers remain.~Giữ state trong Dial nếu bỏ màn hình loa. Cha chung gần nhất là nơi thích hợp khi cả hai bên còn đọc.'],
[text('button','Mức 3',click('button')),text('p','Loa 2'),hidden(text('p','Loa 4',click('button'),click('button')))]),

reading(read('Weight and total after one click~Trọng lượng và tổng sau một lần bấm',`
const [weight, setWeight] = useState(5);
const [total, setTotal] = useState(10);
function add() {
  setWeight(weight + 2);
  setTotal(weight * 2);
}`,
'A shipping reviewer sees a quote for two equal boxes. The total printed after a weight change is smaller than expected.~Người duyệt vận chuyển xem báo giá cho hai hộp bằng nhau. Tổng in sau lần đổi trọng lượng thấp hơn dự kiến.',
'What are weight and total after clicking once?~weight và total bằng bao nhiêu sau một cú bấm?',
['7 and 10~7 và 10','7 and 14 because the first setter runs immediately~7 và 14 vì hàm đặt đầu chạy ngay','5 and 10 because React batches both updates~5 và 10 vì React gom hai cập nhật','7 and 12 because both values gain two~7 và 12 vì cả hai cùng tăng hai'],
['Read the starting pair.~Trước khi thêm hàng, nhân viên thấy trọng lượng 5 và tổng 10.','The result is 5, 10.~Kết quả hiển thị là 5, 10.'],
['Find the two independent state variables. The second one repeats a quantity that can be calculated directly from the first one.~Tìm hai biến state độc lập. Biến thứ hai lặp lại một đại lượng tính trực tiếp từ biến đầu.',
'Follow the first expression using the starting weight of five. It requests a new weight of seven for the next render.~Theo biểu thức đầu với trọng lượng ban đầu là năm. Nó yêu cầu trọng lượng mới bằng bảy cho lần render tiếp theo.',
'The next expression reads the same snapshot. It doubles five, so the requested total stays ten even though the first request is pending.~Biểu thức sau đọc cùng ảnh chụp. Nó nhân đôi năm nên tổng yêu cầu vẫn là mười dù lệnh đầu đang chờ.',
'React applies the two requests together. The quote now combines the new weight with a total that describes the old weight. The displayed numbers now disagree with the rule.~React áp dụng hai yêu cầu cùng nhau. Báo giá giờ ghép trọng lượng mới với tổng mô tả trọng lượng cũ.',
'Choosing fourteen describes the intended quote. The hidden preview checks what the code actually displays and exposes the stale total.~Chọn mười bốn là mô tả báo giá mong muốn. Ca kiểm ẩn đối chiếu điều mã thực sự hiện và phát hiện tổng cũ.',
'Calculate total during rendering if both boxes always weigh the same. Separate state makes sense for a manually adjusted quote.~Tính tổng trong lúc vẽ nếu hai hộp luôn nặng như nhau. State riêng hợp với báo giá có thể chỉnh tay.']),
`const north = 2;
const south = 5 - north;
const moved = north - 1;
[moved, 5 - moved, south].join(', ')`,"What are the new counts and the earlier south value?~Hai số lượng mới và giá trị south cũ là gì?",["1, 4, 3~1, 4, 3","1, 3, 3~1, 3, 3","1, 4, 4~1, 4, 4","2, 3, 3~2, 3, 3"],"South was calculated before the transfer. The new south count uses the new north value, while the earlier constant remains three.~Hàm tính số xe phía Nam trước khi chuyển. Sau lượt chuyển, phép trừ mới dùng số xe phía Bắc mới. Biến south ban đầu vẫn bằng 3."),

task('c','Vehicle counts drift after a transfer~Số xe hai trạm lệch sau khi chuyển',`
import {useState} from 'react';

function Station({name,units,onMove}) {
  return <section aria-label={name}>
    <p>{name} {units}</p>
    <button disabled={!units} onClick={onMove}>Chuyển {name}</button>
  </section>;
}
export default function App() {
  const [north,setNorth] = useState(2);
  const south = 3 - north;
  return <main>
    <Station name="Bắc" units={north} onMove={() => setNorth(north-1)} />
    <Station name="Nam" units={south} onMove={() => setNorth(north+1)} />
  </main>;
}`,
['const south = 3 - north;','const [south] = useState(1);','const south = north;'],
'A dispatcher moves a vehicle from Bắc to Nam. Bắc loses a vehicle but Nam still shows one, and the dispatcher cannot account for all three.~Điều phối viên chuyển xe từ Bắc sang Nam. Bắc mất một xe nhưng Nam vẫn hiện một nên không đối soát được cả ba.',
['Each button moves one vehicle out of its named station to the other. Start at Bắc 2 and Nam 1.~Mỗi nút chuyển một xe từ trạm được nêu sang trạm kia. Bắt đầu Bắc 2 và Nam 1.','Keep a total of three and disable departures from an empty station. Store only north.~Giữ tổng ba và khóa chiều đi từ trạm rỗng. Chỉ lưu north.'],
['Click Chuyển Bắc once.~Điều phối viên bấm “Chuyển Bắc” một lần.','The result is Bắc 1, Nam 2.~Bảng ghi “Bắc 1” và “Nam 2”.'],
'Keep the Station component and both buttons. There are no vehicles outside these stations.~Giữ component Station và hai nút. Không có xe ngoài hai trạm.',
['Write the conservation rule. A vehicle that leaves one station always arrives at the other, so the combined fleet stays at three.~Viết quy tắc bảo toàn. Xe rời một trạm luôn đến trạm kia nên tổng đội xe giữ ở ba.',
'Inspect the handlers in App. Both write north, whereas the old south state never changes after its initial value of one.~Xem hàm xử lý trong App. Cả hai ghi north còn state south cũ không đổi sau giá trị đầu bằng một.',
'Derive south from the fixed total. When north drops to one the other station gets two automatically on the next render.~Tính số xe phía Nam từ tổng số xe của hai trạm. Khi north giảm còn một, trạm kia tự nhận hai ở lần render sau.',
'Check an empty station. A second departure from Bắc leaves zero, so Station disables its button and Nam can still send vehicles back. The vehicle count at one station determines how many vehicles must be waiting at the other station.~Kiểm trạm rỗng. Lần đi thứ hai từ Bắc còn không nên Station khóa nút và Nam vẫn có thể chuyển xe về. Khi biết số xe trạm Bắc và tổng số xe, điều phối viên có thể tính chính xác số xe đang chờ ở trạm Nam.',
'Mirroring north makes the total vary with each click. The hidden departure from Nam expects three in Bắc and zero in Nam.~Nếu lấy north làm số xe phía Nam thì tổng đổi theo cú bấm. Ca kiểm ẩn đi từ Nam mong đợi Bắc ba và Nam không.',
'Store two separate counts when vehicles can leave the system. With fixed capacity the second number is fully determined by the first.~Lưu hai số riêng khi xe có thể ra khỏi hệ thống. Với tổng cố định, số thứ hai hoàn toàn do số đầu quyết định.'],
[list('section p',['Bắc 1','Nam 2'],click('button')),prop('section:first-child button','disabled',true,click('button'),click('button')),hidden(list('section p',['Bắc 3','Nam 0'],click('button',1))),source('useState\\s*\\([\\s\\S]*useState\\s*\\(',true)]),

task('d','Extracting the rehearsal scene display~Tách màn hình hiển thị cảnh tập',`
import {useState} from 'react';

function Cue({onNext}) {
  return <button onClick={onNext}>Tiếp</button>;
}
function Screen({scene}) {
  return <h2>Cảnh {scene}</h2>;
}
export default function App() {
  const [scene,setScene] = useState(1);
  return <main>
    <Cue onNext={() => setScene(n => n+1)} />
    <Screen scene={scene} />
    <button onClick={() => setScene(1)}>Từ đầu</button>
  </main>;
}`,
['<Screen scene={scene} />','<h2>Cảnh {scene}</h2>','<Screen scene={1} />'],
'A stage manager wants to move the scene display to a separate screen. The controls must still advance and restart the rehearsal.~Quản lý sân khấu muốn chuyển hiển thị cảnh sang màn hình riêng. Nút điều khiển vẫn phải chuyển cảnh và bắt đầu lại.',
['Render Screen using its scene prop. Keep Cue and the restart button as siblings of Screen.~Vẽ Screen bằng prop scene. Giữ Cue và nút bắt đầu lại ngang hàng với Screen.','Start at Cảnh 1. Tiếp adds one and Từ đầu restores one.~Bắt đầu Cảnh 1. Tiếp cộng một và Từ đầu khôi phục một.'],
['Click Tiếp twice.~Người điều khiển bấm “Tiếp” hai lần.','The heading reads Cảnh 3.~Tiêu đề chuyển từ “Cảnh 1” sang “Cảnh 3”.'],
'Keep state in App. Screen must only read props, and Cue must call the supplied handler.~Giữ state ở App. Screen chỉ đọc props và Cue phải gọi hàm được truyền.',
['Identify the two commands that write the scene number. They both need to affect the same display, which makes App the common owner.~Xác định hai lệnh ghi số cảnh. Cả hai cần tác động cùng màn hình nên App là chủ chung.',
'Check the existing Screen contract. Its heading already has the desired format and reads the numeric scene prop directly.~Kiểm hợp đồng Screen sẵn có. Tiêu đề đã có đúng định dạng và đọc trực tiếp prop scene dạng số.',
'Replace the inline heading with the component and pass the current value. This keeps presentation separate from the rehearsal controls.~Thay tiêu đề tại chỗ bằng component và truyền giá trị hiện tại. Như vậy phần trình bày tách khỏi nút điều khiển tập.',
'Trace two increments, a reset and one more increment. Screen should receive two, three, one and two on the successive renders. The controls never need to read the heading back. The heading should still respond when a stage manager starts again halfway through the rehearsal.~Khi người điều khiển bấm Tiếp hai lần, bấm Từ đầu rồi bấm Tiếp, Screen lần lượt nhận các số 2, 3, 1 và 2. Khi quản lý bắt đầu lại giữa buổi tập, tiêu đề phải trở về cảnh đầu tiên.',
'Passing the initial number always displays Cảnh 1. The hidden check after a reset and another advance catches the fixed prop.~Truyền số ban đầu luôn hiện Cảnh 1. Ca kiểm ẩn sau đặt lại rồi chuyển tiếp bắt prop cố định.',
'Keep an inline heading if it has no independent role. The separate screen in this request gives the child a clear job.~Giữ tiêu đề tại chỗ nếu nó không có vai trò riêng. Màn hình tách biệt trong yêu cầu này cho thành phần con nhiệm vụ rõ.'],
[source('<Screen\\s+scene=\\{scene\\}'),text('h2','Cảnh 3',click('button'),click('button')),hidden(text('h2','Cảnh 2',click('button'),click('button'),click('button',1),click('button')))]),

task('f','A shared seat limit for two passenger groups~Giới hạn ghế chung cho hai nhóm khách',`
import {useState} from 'react';
function Group({name,count,onJoin,full}) {
  return <section aria-label={name}>
    <p>{name} {count}</p>
    <button disabled={full} onClick={onJoin}>Thêm {name}</button>
  </section>;
}
export default function App() {
  const [adults,setAdults] = useState(1);
  const [children,setChildren] = useState(0);
  const full = adults + children >= 3;
  return <main>
    <Group name="Lớn" count={adults} onJoin={() => setAdults(adults+1)} full={full} />
    <Group name="Nhỏ" count={children} onJoin={() => setChildren(children+1)} full={full} />
    <p>Còn {3-adults-children}</p>
  </main>;
}`,
['const full = adults + children >= 3;','const full = false;','const full = adults >= 3 || children >= 3;'],
'A guide asks for a capacity limit on a shuttle. The current controls can reserve more seats than the shuttle contains.~Hướng dẫn viên muốn giới hạn sức chứa xe. Nút hiện tại có thể đặt quá số ghế.',
['Keep both group counts. Show remaining seats in Còn and disable both add buttons when full.~Giữ số của hai nhóm. Hiện ghế còn trong Còn và khóa hai nút thêm khi đầy.','Start with one adult and no children. Each click adds one passenger to its own group.~Bắt đầu một người lớn và không trẻ. Mỗi cú bấm thêm một khách vào đúng nhóm.'],
['Click Thêm Nhỏ twice.~Hướng dẫn viên bấm “Thêm Nhỏ” hai lần.','The result is Lớn 1, Nhỏ 2, Còn 0.~Bảng báo một người lớn, hai trẻ em và không còn chỗ.'],
'Keep the existing groups and use the shared capacity of three seats.~Giữ các nhóm có sẵn và dùng sức chứa chung ba ghế.',
['Ask whether the limit belongs to a group or the entire vehicle. The answer makes both counters relevant to each add button.~Hỏi giới hạn thuộc nhóm hay cả xe. Câu trả lời khiến cả hai số đếm đều liên quan tới từng nút thêm.',
'Find the common owner. App already knows both counts and can compute the total before sending a flag down to each group.~Tìm chủ chung. App đã biết hai số đếm và tính được tổng trước khi truyền cờ xuống từng nhóm.',
'Compare the sum with the seat limit. One adult and two children fill all three seats even though neither group reaches three alone.~So tổng với giới hạn ghế. Một người lớn và hai trẻ lấp đủ ba ghế dù riêng từng nhóm chưa tới ba.',
'Check both buttons after filling the last seat. The shared flag disables them together, and the remaining count is still calculated from the groups. One spare seat belongs to the entire vehicle, so either group may use it.~Kiểm hai nút sau khi lấp ghế cuối. Cờ chung khóa cả hai, còn số ghế trống vẫn tính từ hai nhóm. Ghế cuối cùng thuộc về cả xe nên hành khách ở nhóm nào cũng có thể sử dụng.',
'Checking each group separately leaves both buttons enabled for a mixed group. The hidden mixed booking check catches that limit error.~Kiểm từng nhóm riêng để cả hai nút hoạt động khi nhóm hỗn hợp đầy. Ca kiểm ẩn đặt hỗn hợp bắt lỗi giới hạn này.',
'Use per-group limits if each type has dedicated seats. This shuttle uses a single shared pool for every passenger.~Dùng giới hạn từng nhóm nếu mỗi loại có ghế riêng. Xe này dùng chung một số ghế cho mọi khách.'],
[text('main > p','Còn 2'),text('main > p','Còn 0',click('button',1),click('button',1)),hidden(prop('button','disabled',true,click('button'),click('button',1)))],
ticket('Three seats per group or per vehicle?~Ba ghế mỗi nhóm hay mỗi xe?','Three across both groups together.~Ba ghế tính chung cả hai nhóm.',
['Added a shared capacity check.~Thêm kiểm sức chứa chung.','Kept the adult and child counts separate.~Giữ số người lớn và trẻ riêng.','Disabled both controls when full.~Khóa cả hai nút khi đầy.','Verified one adult and two children fill the vehicle.~Xác nhận một người lớn và hai trẻ lấp đầy xe.']))
]);
