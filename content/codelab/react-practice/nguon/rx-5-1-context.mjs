import { exerciseCard, topic, lesson, q, text, list, prop, count, source, label, hidden, click, type } from './_moi.mjs';

const desk = `const Desk = React.createContext('Chưa chọn');
function Badge() {
  const name = React.useContext(Desk);
  return <p>{name}</p>;
}`;
export default lesson('rx-5-1-context','5 6 12 16 22','EEMMH',
'The dispatch desk provides a location to several panels. A new nested panel displays the wrong address.~Quầy điều phối cung cấp địa điểm cho nhiều bảng. Một bảng mới lồng bên trong lại hiện sai địa chỉ.',
topic('Nearest provider and default values~Provider gần nhất và giá trị mặc định',
'A reviewer checks how two nested panels receive a location. A missing provider and a blank value have different meanings.~Người duyệt kiểm hai bảng lồng nhau. Thiếu provider và truyền giá trị trống có ý nghĩa khác nhau.',
q("const stack=['Kho','Sân'];\nstack.at(-1)",'Which name is closest to the reader?~Tên nào gần component đọc nhất?','Sân|Kho|Kho, Sân|Trống','The inner provider supplies Sân to its descendants. The outer value remains available outside that subtree.~Provider bên trong cấp “Sân” cho các component con. Bên ngoài nhánh đó, người đọc vẫn nhận “Kho”.'),
q("function read(provided,value){return provided ? value : 'Mặc định'}\nJSON.stringify([read(false,''),read(true,'')])",'Which values reach the two readers?~Hai nơi đọc nhận giá trị nào?','["Mặc định",""]|["Mặc định","Mặc định"]|["",""]|["","Mặc định"]','A provider with a blank value still supplies that value. The default is used only when no provider exists.~Provider truyền chuỗi rỗng vẫn cấp giá trị đó. React chỉ dùng mặc định khi không có provider phía trên.'),
'The stack represents the order from outermost to innermost. In React a reader walks up its own branch rather than looking for the last provider rendered anywhere on the page.~Mảng mô phỏng thứ tự từ ngoài vào trong. Trong React, component tìm provider trên nhánh tổ tiên của nó, kể cả khi một nhánh khác có provider được render sau.',
'The outer provider still supplies Kho to the header. The nested panel can receive Sân independently. A missing provider is a separate case because the default belongs to the context itself.~Provider ngoài vẫn cấp “Kho” cho phần đầu trang. Khi thiếu provider, React mới dùng giá trị mặc định thuộc về context.',
'Pass the value explicitly through props when only one direct child needs it. Context becomes useful when readers are spread across several nested branches.~Nếu chỉ một component con trực tiếp cần dữ liệu, bạn có thể truyền props. Context hữu ích khi nhiều nơi đọc nằm sâu trong các nhánh khác nhau.'),
[
exerciseCard('a','Reading a desk name from Context~Đọc tên quầy từ Context',desk+`
export default function App() {
  return <Desk.Provider value="Kho"><Badge /></Desk.Provider>;
}`,['React.useContext(Desk)',"'Chưa chọn'","Desk.displayName"],
'A clerk opens a desk view. The badge displays its fallback instead of the selected desk.~Nhân viên mở trang quầy. Nhãn hiệu hiện chữ mặc định dù hệ thống đã chọn quầy.',
['Read the nearest Desk provider inside Badge. The badge must show Kho in a paragraph.~Trong Badge, bạn đọc giá trị từ Desk gần nhất. Đoạn văn phải hiện “Kho”.'],
['The clerk opens the warehouse desk.~Nhân viên mở trang quầy kho.','The badge reads Kho.~Nhãn ghi “Kho”.'],
['Start with the provider above Badge. Its value is the string Kho, which is the exact name the clerk expects to see in the paragraph.~Bạn bắt đầu từ provider phía trên Badge. Prop value chứa chuỗi “Kho”, tức tên mà nhân viên cần thấy trong đoạn văn.',
'The context object describes a channel for passing data. Its display name is intended for debugging and does not contain the particular desk selected by a provider.~Object context mô tả đường truyền dữ liệu. Tên dùng để gỡ lỗi trên object đó không chứa quầy mà provider đang chọn.',
'Read that context inside Badge. React looks for the closest matching provider on the current branch and returns the value from that provider.~Bạn đọc context trong Badge. React tìm provider tương ứng gần nhất trên nhánh hiện tại và trả giá trị của provider đó.',
'The text is a direct rendering of the result. If the provider changes its name later, the consumer can update without holding a second copy in state.~Đoạn văn hiển thị trực tiếp kết quả đọc được. Khi provider đổi tên quầy, nơi đọc có thể cập nhật mà không cần giữ thêm một bản trong state.',
'Reading displayName produces no desk name. The hidden check looks for the visible Kho text after the provider has supplied that value.~Đọc displayName không lấy được tên quầy. Ca ẩn kiểm chữ “Kho” sau khi provider đã truyền giá trị.',
'A direct name prop would also work for a single child. Context is useful if a deeper reader needs the same desk information.~Nếu chỉ có một con trực tiếp, bạn có thể truyền prop name. Context hữu ích khi các con ở sâu hơn cũng cần tên quầy.'],
[count('p',1),source('useContext\\s*\\('),hidden(text('p','Kho'))]),
exerciseCard('c','A nested panel shows the outer location~Bảng con hiển thị địa điểm của bảng ngoài',desk+`
export default function App() {
  const [yard,setYard]=React.useState('Sân');
  return <Desk.Provider value="Kho">
    <header><Badge /></header>
    <button onClick={()=>setYard('Cổng')}>Đổi</button>
    <Desk.Provider value={yard}><section><Badge /></section></Desk.Provider>
  </Desk.Provider>;
}`,['value={yard}','value="Kho"','value="Sân"'],
'The guard changes the destination of a nested panel. The panel keeps showing the location of the warehouse.~Bảo vệ đổi điểm đến của bảng con. Bảng vẫn hiện địa điểm của kho.',
['Keep the header at Kho. The section starts at Sân and changes to Cổng when the guard clicks Đổi.~Tiêu đề trên cùng luôn ghi “Kho”. Bảng con bắt đầu ở “Sân” rồi đổi thành “Cổng” khi bảo vệ bấm “Đổi”.','Use the same Badge in both places.~Hai vị trí phải dùng chung Badge.'],
['The guard changes the destination once.~Bảo vệ bấm “Đổi” một lần.','The header reads Kho and the panel reads Cổng.~Phần đầu hiện “Kho” và bảng con hiện “Cổng”.'],
['Trace the two instances of Badge separately. The first is a descendant of the outer provider alone, so its name must remain the warehouse.~Bạn theo dõi riêng hai lần dùng Badge. Nhãn đầu chỉ nằm dưới provider ngoài nên luôn phải hiện tên kho.',
'The second reader belongs to the inner provider. Its data should come from yard, the state that the button changes when the guard chooses another destination.~Nhãn thứ hai thuộc provider bên trong. Dữ liệu của nó phải lấy từ yard, biến state mà nút thay đổi khi bảo vệ chọn điểm mới.',
'Pass the current state as the inner value. When the button changes yard, only consumers under that provider receive the new location from it.~Bạn truyền state hiện tại cho provider trong. Khi nút đổi yard, chỉ các component bên dưới provider đó nhận địa điểm mới từ nó.',
'Compare the two paragraphs after the change. A correct solution keeps the outer warehouse name while updating the panel without any special logic inside Badge.~Sau khi đổi, bạn so hai đoạn văn. Cách làm đúng giữ tên kho bên ngoài và cập nhật bảng con mà không phải thêm điều kiện vào Badge.',
'A fixed Sân passes the initial check. The hidden click expects Cổng and reveals that the provider is disconnected from the button.~Nếu ghi cố định “Sân”, ca đầu vẫn qua. Ca ẩn bấm nút mong đợi “Cổng” và phát hiện provider không dùng giá trị mới.',
'Use different contexts for two unrelated settings. These two providers represent different locations for the same kind of reader.~Nếu hai tùy chọn không liên quan, bạn có thể dùng context riêng. Hai provider này cùng cấp địa điểm cho một loại nhãn.'],
[list('p',['Kho','Sân']),text('header p','Kho',click('button')),hidden(text('section p','Cổng',click('button')))]),
exerciseCard('d','Handling a missing location provider~Xử lý trường hợp thiếu provider địa điểm',`
const Desk=React.createContext(null);
function useDesk(){
  const location=React.useContext(Desk);
  return location ?? 'Chưa cấp';
}
function Row(){
  return <p>{useDesk()}</p>;
}
export default function App(){
  return <main>
    <Row />
    <Desk.Provider value="Sân"><Row /></Desk.Provider>
    <Desk.Provider value=""><Row /></Desk.Provider>
  </main>;
}`,["location ?? 'Chưa cấp'","location","location || 'Chưa cấp'"],
'The team extracts a hook for a location badge. A missing provider gives a blank screen and a deliberately empty location must remain empty.~Nhóm tách hook cho nhãn địa điểm. Khi thiếu provider, màn hình trống. Nếu người dùng cố ý để địa điểm rỗng thì ô đó phải giữ nguyên.',
['In useDesk return Chưa cấp when the context is missing. Keep an explicitly supplied empty string.~Trong useDesk, bạn trả về “Chưa cấp” khi thiếu context. Nếu provider truyền chuỗi rỗng, hook phải giữ nguyên.','Use Row for all three locations.~Cả ba vị trí đều dùng Row.'],
['The reviewer opens the three rows.~Người duyệt mở trang có ba dòng.','The rows show Chưa cấp, Sân and an empty string.~Ba dòng lần lượt hiện “Chưa cấp”, “Sân” và chuỗi trống.'],
['Find the value returned by the context when no provider exists. The default is null, which marks a missing location in this design.~Bạn tìm giá trị context trả về khi không có provider. Giá trị mặc định là null, biểu thị trường hợp chưa cấp địa điểm.',
'The second and third rows have providers. The second has a name and the third deliberately supplies a blank string to hide the location.~Hai dòng sau đều có provider. Dòng thứ hai có tên địa điểm, còn dòng cuối truyền chuỗi rỗng để chủ động ẩn tên.',
'Choose the fallback only for missing data. Keeping this decision in the hook lets each Row render the returned string without its own conditional logic.~Bạn chỉ dùng chữ dự phòng khi thiếu dữ liệu. Nếu đặt quy tắc trong hook, mỗi Row có thể hiện chuỗi nhận được mà không cần thêm điều kiện.',
'The third paragraph remains in the document even though its text is empty. Checking all three rows distinguishes that case from a missing component.~Đoạn văn thứ ba vẫn nằm trong tài liệu dù không có chữ. Ca kiểm đủ ba dòng giúp phân biệt ô trống với component bị thiếu.',
'Using logical OR replaces the supplied empty string. The hidden list check sees an extra Chưa cấp in the third position.~Nếu dùng phép hoặc, chuỗi rỗng sẽ bị thay thế. Ca ẩn kiểm danh sách sẽ thấy thêm chữ “Chưa cấp” ở vị trí thứ ba.',
'Throw an explicit error from the hook when a missing provider indicates a programming mistake. This optional badge needs a visible fallback.~Nếu thiếu provider là lỗi lập trình, bạn có thể ném lỗi từ hook. Nhãn tùy chọn này cần một thông báo dễ nhận biết.'],
[text('p:first-child','Chưa cấp'),text('p:nth-child(2)','Sân'),hidden(list('p',['Chưa cấp','Sân','']))]),
exerciseCard('e','Separating shared desk settings from local edits~Tách thiết lập quầy khỏi chữ đang sửa',`
const Desk=React.createContext('');
function Status(){
  const desk=React.useContext(Desk);
  return <p role="status">Quầy {desk}</p>;
}
function Editor(){
  const [note,setNote]=React.useState('');
  return <label>Ghi chú<input value={note} onChange={e=>setNote(e.target.value)} /></label>;
}
export default function App(){
  const [desk,setDesk]=React.useState('A');
  return <Desk.Provider value={desk}>
    <Status />
    <Editor />
    <button onClick={()=>setDesk(desk==='A'?'B':'A')}>Đổi quầy</button>
  </Desk.Provider>;
}`,['<Editor />','<Editor key={desk} />','<Editor key={desk==="A"} />'],
'The operator writes a note for the entire shift. Switching desks clears the note even though the same operator is still working.~Nhân viên viết ghi chú chung cho cả ca. Khi đổi quầy, chữ biến mất dù vẫn là nhân viên đó làm việc.',
['The shared status must follow the selected desk. Keep the local note across switches.~Vùng trạng thái phải theo quầy đang chọn. Ghi chú trong ô phải còn nguyên khi đổi quầy.','Keep the existing labelled input and one Editor instance.~Giữ ô có nhãn và một phiên bản Editor trong suốt ca.'],
['The operator types “Đã kiểm” then switches desks.~Nhân viên gõ “Đã kiểm” rồi đổi quầy.','The status says Quầy B and the note remains intact.~Vùng trạng thái hiện “Quầy B” và ô vẫn ghi “Đã kiểm”.'],
['Identify the two pieces of information. The desk belongs to the shared view, while the note belongs to the editor for the current shift.~Bạn xác định hai loại thông tin. Tên quầy thuộc giao diện chung, còn ghi chú thuộc trình sửa trong cả ca trực.',
'Inspect the key supplied to Editor. A different key tells React to discard the previous editor and create a new instance with empty state.~Bạn xem key của Editor. Khi key đổi, React bỏ trình sửa trước và tạo phiên bản mới với state ban đầu là chuỗi trống.',
'Keep the editor in the same position with a stable identity. Changing the provider value can still update the status without destroying local input state.~Bạn giữ Editor tại cùng vị trí với định danh ổn định. Khi provider đổi giá trị, dòng trạng thái vẫn cập nhật và ô nhập vẫn giữ chữ.',
'Return to desk A and check the note again. It should contain both the original text and any edits made while desk B was selected.~Bạn quay lại quầy A rồi kiểm ghi chú. Ô nhập phải giữ cả chữ ban đầu và những sửa đổi mà nhân viên đã thực hiện ở quầy B.',
'Using a boolean derived from the desk still changes the key. The hidden input check after switching to B catches the lost draft.~Nếu dùng giá trị boolean phụ thuộc vào quầy, key vẫn đổi. Ca ẩn kiểm ô nhập sau khi chuyển sang B phát hiện bản nháp đã mất.',
'Use a key per desk when each switch must start a new record. The shift-wide note here intentionally survives that change.~Nếu mỗi quầy cần bản ghi mới, bạn có thể dùng key theo quầy. Ghi chú chung cho cả ca cần được giữ qua lần chuyển này.'],
[label('input'),text('[role="status"]','Quầy B',click('button')),hidden(prop('input','value','Đã kiểm',type('input','Đã kiểm'),click('button')))])
]);
