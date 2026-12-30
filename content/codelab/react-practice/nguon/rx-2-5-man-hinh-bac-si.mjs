import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, moduleOf, text, list, attr, prop, label, click, type, hidden } from './_chung2.mjs';

export default moduleOf('rx-2-5-man-hinh-bac-si', '6 5 14 17 20', 'EEMMH', [
warm('Filtering available rooms~Lọc phòng còn trống',`
import { rooms } from './rooms';
export default function Rooms() {
  const [only,setOnly] = React.useState(false);
  const shown = only ? rooms.filter(r => r.free) : rooms;
  return <>
    <button aria-pressed={only} onClick={() => setOnly(!only)}>Còn trống</button>
    <ul>{shown.map(r => <li key={r.id}>{r.id}</li>)}</ul>
  </>;
}`,['only ? rooms.filter(r => r.free) : rooms','rooms','rooms.filter(r => r.free)'],
'A visitor wants to hide occupied practice rooms. The button changes appearance but the list stays the same.~Khách muốn ẩn phòng tập đang bận. Nút đổi trạng thái nhưng danh sách giữ nguyên.',
['Start with A and B. When Còn trống is pressed, show only free rooms.~Bắt đầu với A và B. Khi Còn trống bật, chỉ hiện phòng trống.','Press again to restore both rooms and the original order.~Bấm lại để khôi phục hai phòng theo thứ tự cũ.'],
['Click Còn trống once.~Khách bấm “Còn trống” một lần.','The result is B.~Danh sách chỉ còn phòng B.'],
['Inspect the source data before touching the list. A is occupied and B is free, so only B should survive the active filter.~Xem dữ liệu nguồn trước khi sửa danh sách. A bận và B trống nên chỉ B qua bộ lọc bật.',
'Read the button state. The existing handler already changes only, and the pressed attribute tells the user which mode is selected.~Đọc trạng thái nút. Hàm sẵn có đã đổi only và thuộc tính pressed báo chế độ được chọn.',
'Base the visible rows on that flag. When it is true, filter keeps records whose free property is true in the original order.~Dựa vào cờ đó để chọn dòng. Khi nó đúng, filter giữ bản ghi có free đúng theo thứ tự ban đầu.',
'When the flag becomes false again, use the full array. Neither the button nor the list has to recover deleted records. Both original objects remain available for later searches. The first click changes the filter without deleting any room from the original data.~Khi cờ trở lại sai, dùng cả mảng. Nút và danh sách đều không phải phục hồi bản ghi đã xóa. Hai phòng vẫn có sẵn để tìm lại. Khi khách bật bộ lọc, phòng A chỉ tạm biến mất. Phòng này vẫn nằm trong dữ liệu gốc để hiện lại khi khách tắt lọc.',
'Filtering unconditionally makes the first click look correct. The hidden second click expects both room names and reveals the missing branch.~Luôn lọc làm cú bấm đầu trông đúng. Ca kiểm ẩn lần bấm hai cần đủ tên phòng và phát hiện nhánh thiếu.',
'Use a separate room predicate if several screens share the rule. One short condition is enough for this local view.~Dùng hàm xét phòng riêng nếu nhiều màn hình dùng chung luật. Một điều kiện ngắn đủ cho màn hình này.'],
[list('li',['A','B']),list('li',['B'],click('button')),hidden(list('li',['A','B'],click('button'),click('button')))],
{files:{'src/rooms.js':"export const rooms = [{id:'A',free:false},{id:'B',free:true}];"},roles:{'src/rooms.js':'Room data.~Dữ liệu phòng.'}}),

reading(read('Selected details after a search~Chi tiết đã chọn sau khi tìm kiếm',`
const [chosen, setChosen] = useState('B');
const [term, setTerm] = useState('');
const visible = ['A', 'B'].filter(id => id.includes(term));
const detail = visible.find(id => id === chosen);`,
'A reviewer notices that details disappear during a search. The team wants to know whether the selection itself was cleared.~Người duyệt thấy chi tiết biến mất khi tìm. Nhóm muốn biết lựa chọn đã bị xóa chưa.',
'After setTerm("A") and a render, what are chosen and detail?~Sau setTerm("A") và một lần render, chosen và detail là gì?',
['B and undefined~B và undefined','A and A because the first match becomes selected~A và A vì kết quả đầu được chọn','B and B because selection ignores search~B và B vì lựa chọn bỏ qua tìm kiếm','Both undefined because filtering clears state~Cả hai undefined vì lọc xóa state'],
['Read the detail with an empty term.~Khi ô tìm kiếm còn trống, khách thấy chi tiết của phòng B.','The result is B.~Kết quả hiển thị là B.'],
['Locate the two independent state values. The search handler writes term alone, leaving the selected identifier in chosen untouched.~Tìm hai giá trị state độc lập. Hàm tìm chỉ ghi term, giữ nguyên định danh đã chọn trong chosen.',
'Build the filtered array for the new term. The string A includes itself and B does not, so only A remains visible.~Dựng mảng đã lọc với từ mới. Chuỗi A chứa chính nó còn B không chứa A nên chỉ A còn hiện.',
'Follow the find call through its receiver. It searches the visible array for B rather than the original set of identifiers.~Theo lệnh find qua mảng nhận lời gọi. Nó tìm B trong mảng đang hiện thay vì tập định danh gốc.',
'No item meets the condition, so find returns undefined. Clearing the term would make the same selected identifier visible again. No additional selection action is needed.~Không mục nào thỏa điều kiện nên find trả undefined. Xóa từ tìm sẽ làm định danh đã chọn hiện lại.',
'Choosing B twice ignores where find runs. The hidden preview checks the selection and visible detail together and catches the wrong second value.~Chọn B hai lần bỏ qua nơi find chạy. Ca kiểm ẩn so lựa chọn cùng chi tiết đang hiện và bắt giá trị thứ hai sai.',
'Search the full data for details if the product requires a persistent side panel. Here detail follows the current results.~Tìm chi tiết trong toàn bộ dữ liệu nếu sản phẩm cần bảng bên luôn hiện. Ở đây chi tiết theo kết quả hiện tại.']),
`const names = ['Bến Đá','Đầm Sen'];
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
names.filter(name => fold(name).includes('dam')).length.toString()`,"How many names match dam?~Có bao nhiêu tên khớp với dam?",["0~0","1~1","2~2","3~3"],"Removing combining marks leaves đ intact. The search uses d, so it misses the name that starts with đ.~Bỏ dấu tổ hợp vẫn giữ chữ đ. Từ tìm dùng d nên bỏ sót tên bắt đầu bằng đ. Đây là lý do cần kiểm riêng hai chữ này."),

task('g','Search clears a pinned room~Tìm kiếm làm mất phòng đã ghim',`
import {useState} from 'react';
const rooms = [{id:'A',name:'Mộc'},{id:'B',name:'Đá'}];

export default function App() {
  const [term,setTerm] = useState('');
  const [pin,setPin] = useState(null);
  const visible = rooms.filter(r => r.name.includes(term));
  return <main>
    <input aria-label="Tìm" value={term} onChange={e => setTerm(e.target.value)} />
    <p>Đã ghim {pin || 'trống'}</p>
    {visible.map(r => <button key={r.id} aria-label={'Ghim '+r.name}
      aria-pressed={pin === r.id} onClick={() => setPin(pin === r.id ? null : r.id)}>
      {r.name}
    </button>)}
  </main>;
}`,
['onChange={e => setTerm(e.target.value)}','onChange={e => {setTerm(e.target.value); setPin(null)}}','onChange={e => {setTerm(e.target.value); setPin(visible[0]?.id)}}'],
'A colleague added a pin reset to the search handler. A visitor pins Đá, searches for Mộc and clears the search. The pin disappears and the visitor must start over.~Đồng nghiệp thêm lệnh xóa ghim vào hàm tìm. Khách ghim Đá, tìm Mộc rồi xóa từ tìm. Ghim biến mất và khách phải làm lại.',
['Keep one pinned id across searches. Clicking the same room again removes the pin.~Giữ một id ghim qua các lần tìm. Bấm lại cùng phòng để bỏ ghim.','Show the pinned id or trống in the summary. Filter names by exact substring and keep pressed states accurate.~Hiện id ghim hoặc trống trong tóm tắt. Lọc tên theo chuỗi con chính xác và giữ trạng thái nhấn đúng.'],
['Pin Đá, then type Mộc.~Khách ghim Đá rồi gõ Mộc.','The result is Đã ghim B, Mộc.~Danh sách chỉ hiện Mộc nhưng dòng tóm tắt vẫn ghi “Đã ghim B”.'],
'Keep the search input and the named room buttons. A hidden room can still be pinned.~Giữ ô tìm và các nút theo tên phòng. Phòng bị ẩn vẫn có thể được ghim.',
['Trace the two writes made by typing. Changing the search term is expected, but clearing the pinned identifier deletes a separate user choice.~Theo dõi hai lần ghi khi gõ. Đổi từ tìm là đúng, còn xóa định danh ghim làm mất lựa chọn riêng của người dùng.',
'The list is derived from the term and can temporarily omit Đá. That omission says nothing about the visitor’s preference for B.~Danh sách suy từ từ tìm và có thể tạm thiếu Đá. Việc vắng mặt không nói gì về sở thích B của khách.',
'Let the input own only the search change. The pin remains in App, above the buttons that may disappear during filtering.~Để ô nhập chỉ đổi từ tìm. Ghim còn trong App, ở trên các nút có thể biến mất khi lọc.',
'When the term becomes empty, the B button returns. Its pressed state follows the stored identifier and another click clears it. The summary then reports an empty pin. A hidden pin remains meaningful because a search changes visibility rather than the underlying room selection.~Khi từ tìm rỗng, nút B trở lại. Trạng thái nhấn theo định danh đã lưu và cú bấm nữa xóa ghim. Nếu khách tìm phòng khác, họ vẫn cần nhận ra phòng đã ghim khi xóa từ tìm kiếm.',
'Selecting the first visible result on input overwrites B with A. The hidden clear search check then finds Đá unpressed.~Chọn kết quả đầu khi gõ ghi đè B thành A. Ca kiểm ẩn xóa từ tìm sẽ thấy Đá chưa được nhấn.',
'Store a collection of ids for multiple pins. A single nullable id expresses the current one room limit directly.~Lưu tập id khi cho ghim nhiều phòng. Một id có thể null biểu diễn trực tiếp giới hạn một phòng hiện tại.'],
[text('p','Đã ghim B',click('button',1)),list('button',['Mộc'],type('input','Mộc')),hidden(attr('button[aria-label="Ghim Đá"]','aria-pressed','true',click('button',1),type('input','Mộc'),type('input',''))),hidden(text('p','Đã ghim trống',click('button'),click('button')))],
{review:['Typing must preserve the pinned id.~Gõ phải giữ id đã ghim.','Select the first visible room after each edit.~Chọn phòng đầu đang hiện sau mỗi lần sửa.','Change button labels to room ids.~Đổi nhãn nút thành id phòng.','Move pin state into each filtered row.~Chuyển state ghim vào từng dòng đã lọc.']}),

task('e','Route search during loading and failure~Tìm tuyến khi đang tải và khi lỗi',`
import {useState} from 'react';
const routes = ['Bến Đá','Vòng qua cầu gỗ phía đông và nhà ga cũ'];
export default function App() {
  const [status,setStatus] = useState('loading');
  const [term,setTerm] = useState('');
  const shown = routes.filter(name => name.includes(term));
  return <main>
    <button onClick={() => setStatus('ready')}>Nhận</button>
    <button onClick={() => setStatus('error')}>Lỗi</button>
    <input aria-label="Tìm tuyến" value={term} onChange={e => setTerm(e.target.value)} />
    {status === 'loading' ? <p role="status">Đang tải</p>
      : status === 'error' ? <p role="alert">Mất dữ liệu</p>
      : shown.length ? <ul>{shown.map(name => <li key={name}>{name}</li>)}</ul>
      : <p role="status">Không có tuyến</p>}
  </main>;
}`,
['status === \'loading\' ? <p role="status">Đang tải</p>\n      : status === \'error\' ? <p role="alert">Mất dữ liệu</p>\n      : shown.length','shown.length','status === \'loading\' ? <p role="status">Đang tải</p> : shown.length'],
'A route planner wants to preview a search screen before the service is ready. Riders must tell a failed load apart from an empty search.~Người lập tuyến muốn xem trước màn hình tìm khi dịch vụ chưa xong. Khách phải phân biệt lỗi tải với tìm không có kết quả.',
['Start with Đang tải in a status region. Lỗi replaces results with Mất dữ liệu in an alert region.~Bắt đầu với Đang tải trong vùng status. Lỗi thay kết quả bằng Mất dữ liệu trong vùng alert.','Nhận shows the matching routes in full. Filter by a case-sensitive substring and show Không có tuyến in status when empty.~Nhận hiện đầy đủ tuyến khớp. Lọc chuỗi con phân biệt hoa thường và hiện Không có tuyến trong status khi rỗng.'],
['Click Nhận and type Đá.~Khách bấm “Nhận” rồi gõ “Đá”.','The result is Bến Đá.~Danh sách chỉ hiện “Bến Đá”.'],
'Keep the Tìm tuyến label and keyboard-accessible buttons. Use the two controls to simulate a response.~Giữ nhãn Tìm tuyến và các nút dùng được bằng bàn phím. Dùng hai nút mô phỏng phản hồi.',
['Identify the two independent inputs. A response state describes the service and a search term describes what the rider wants to see.~Xác định hai đầu vào độc lập. Trạng thái phản hồi mô tả dịch vụ, từ tìm mô tả điều khách muốn xem.',
'Start with the loading state even though sample routes already exist. The visible message should represent what the service has delivered.~Bắt đầu với đang tải dù đã có tuyến mẫu. Chữ hiển thị phải phản ánh dữ liệu dịch vụ đã chuyển.',
'An error takes priority over the search result. The alert replaces the list and makes the problem visible to assistive technology.~Lỗi ưu tiên hơn kết quả tìm. Alert thay danh sách và báo vấn đề cho công nghệ hỗ trợ.',
'Only a ready response can show the filtered list or the empty message. Keep the original route string intact for long names. The input still accepts edits. The two simulated replies let a tester inspect each state without waiting for a server.~Chỉ phản hồi sẵn sàng mới hiện danh sách lọc hoặc báo trống. Giữ chuỗi tuyến nguyên vẹn cho tên dài. Ô tìm vẫn nhận chữ mới. Người thử có thể dùng hai nút phản hồi để xem từng trạng thái mà không phải chờ máy chủ.',
'Checking loading alone still shows stale routes on failure. The hidden error after a search expects an alert and catches the missing branch.~Chỉ kiểm đang tải vẫn hiện tuyến cũ khi lỗi. Ca kiểm ẩn lỗi sau tìm mong đợi alert và phát hiện nhánh thiếu.',
'Use separate screen components when each state has its own controls. Here the input and buttons remain available throughout.~Dùng component riêng khi mỗi trạng thái có nút riêng. Ở đây ô nhập và nút luôn có sẵn.'],
[label('input'),text('[role="status"]','Đang tải'),list('li',['Bến Đá','Vòng qua cầu gỗ phía đông và nhà ga cũ'],click('button')),text('[role="status"]','Không có tuyến',click('button'),type('input','x')),hidden(text('[role="alert"]','Mất dữ liệu',click('button'),type('input','Đá'),click('button',1)))]),

task('f','Accent-insensitive stop search~Tìm điểm dừng không phân biệt dấu',`
import {useState} from 'react';
const stops = ['Đầm Sen','Đầm Lớn','Bờ Đá'];
function fold(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replaceAll('đ','d');
}
export default function App() {
  const [term,setTerm] = useState('');
  const shown = stops.filter(name => fold(name).includes(fold(term)));
  return <main>
    <input aria-label="Điểm dừng" value={term} onChange={e => setTerm(e.target.value)} />
    <p>Khớp {shown.length}</p>
    <ul>{shown.map(name => <li key={name}>{name}</li>)}</ul>
  </main>;
}`,
['fold(name).includes(fold(term))','name.includes(term)','fold(name).includes(term)'],
'A bus rider cannot find Đầm Sen on a keyboard without Vietnamese accents. The team wants more forgiving search while preserving official names.~Khách xe buýt không tìm được Đầm Sen trên bàn phím thiếu dấu tiếng Việt. Nhóm muốn tìm linh hoạt hơn và giữ tên chính thức.',
['Use fold on both sides of the substring comparison. Keep the visible input and names unchanged.~Dùng fold ở hai phía phép so chuỗi con. Giữ chữ trong ô và tên hiển thị nguyên vẹn.','Show Khớp and the number of matching stops in original order. An empty query shows all.~Hiện Khớp và số điểm phù hợp theo thứ tự gốc. Từ tìm rỗng hiện tất cả.'],
['Type dam.~Khách gõ dam.','The result is Khớp 2, Đầm Sen, Đầm Lớn.~Màn hình báo “Khớp 2” và liệt kê “Đầm Sen”, “Đầm Lớn”.'],
'The supplied fold function removes accent marks and maps đ to d. Use it only for comparisons.~Hàm fold có sẵn bỏ dấu và đổi đ thành d. Chỉ dùng nó để so sánh.',
['Look at the original failure. The unaccented query contains d, while the official stop begins with Đ and contains a marked vowel.~Xem lỗi ban đầu. Từ tìm không dấu chứa d, còn điểm dừng chính thức bắt đầu bằng Đ và có nguyên âm mang dấu.',
'Read the helper contract. It converts case, separates marks and removes them, then handles the special Vietnamese letter đ.~Đọc hợp đồng hàm hỗ trợ. Nó đổi kiểu chữ, tách và bỏ dấu rồi xử lý riêng chữ đ tiếng Việt.',
'Apply the same transformation to the name and the query. A rider typing uppercase accented text now gets the same matches as dam.~Áp dụng cùng phép biến đổi cho tên và từ tìm. Khách gõ chữ hoa có dấu giờ nhận kết quả như dam.',
'Keep the original strings in the resulting array. The count and list therefore agree while the official spellings stay visible. The original names stay available for the list and the search field keeps the typed query.~Giữ chuỗi gốc trong mảng kết quả. Số lượng và danh sách vì vậy khớp nhau, chính tả chính thức vẫn hiện. Danh sách dùng tên gốc và ô tìm giữ chữ người dùng đã gõ.',
'Folding names alone passes the lowercase sample. The hidden uppercase query finds nothing unless the search term is folded too.~Chỉ xử lý tên qua mẫu chữ thường. Từ tìm hoa ẩn không tìm được gì nếu thiếu xử lý từ tìm.',
'Build a precomputed index for a large fixed timetable. With three stops, folding during filtering keeps the code short.~Dựng chỉ mục tính trước cho lịch lớn cố định. Với ba điểm, xử lý lúc lọc giữ mã gọn.'],
[text('p','Khớp 2',type('input','dam')),list('li',['Đầm Sen','Đầm Lớn'],type('input','dam')),hidden(list('li',['Bờ Đá'],type('input','BỜ'))),hidden(prop('input','value','BỜ',type('input','BỜ')))],
ticket('Should the results also lose their accents?~Kết quả có bỏ dấu luôn không?','No. Keep the spelling and the typed query.~Không. Giữ chính tả và chữ đã gõ.',
['Changed the comparison on both sides.~Đổi phép so ở cả hai phía.','Preserved the original stop labels.~Giữ nhãn điểm dừng gốc.','Kept the count tied to the results.~Giữ số đếm theo kết quả.','Checked lowercase and uppercase searches.~Kiểm tìm chữ thường và hoa.']))
]);
