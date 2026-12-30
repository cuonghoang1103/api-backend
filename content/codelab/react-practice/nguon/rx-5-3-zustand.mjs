import { caseFile, topic, lesson, q, text, list, prop, count, source, hidden, click, type, reload } from './_moi.mjs';

const store = `const Store = React.createContext(null);
function useSlice(select) {
  return select(React.useContext(Store));
}`;
export default lesson('rx-5-3-zustand','6 6 12 18 21','EEMMH',
'A team maintains a shared set of display preferences. The web exercises use local React state and selector functions to study the same contracts as Zustand.~Nhóm dùng chung thiết lập hiển thị. Bài trên web dùng state React và hàm chọn dữ liệu để luyện hợp đồng tương tự Zustand.',
topic('Selector results and persisted values~Kết quả selector và giá trị đã lưu',
'A reviewer inspects a selector after an unrelated update. A second test examines which preferences are persisted.~Người duyệt kiểm selector sau một thay đổi không liên quan. Phép thử thứ hai xem thiết lập nào được lưu.',
q("const select=s=>({mode:s.mode});\nconst s={mode:'A'};\nString(Object.is(select(s),select(s)))",'Do two calls return the same object?~Hai lần gọi có trả cùng một object không?','false|true|null|A','A fresh wrapper has a distinct identity even when the selected property matches.~Object bọc mới có tham chiếu riêng dù thuộc tính được chọn giống nhau.'),
q("const s={size:14,draft:'A'};\nconst saved={size:s.size};\nObject.keys(saved).join(', ')",'Which setting can the store restore after a reload?~Sau khi tải lại, store có thể khôi phục trường nào?','size|draft|size, draft|none','Only the explicitly selected field is serialized. The temporary draft remains outside the stored record.~Chương trình chỉ chuyển trường được chọn thành chuỗi. Nháp tạm thời nằm ngoài bản ghi đã lưu.'),
'A selector reads a subset of the store. Returning an object introduces a new identity that a subscriber may treat as a change, even when the selected mode is unchanged.~Selector là hàm chọn một phần dữ liệu trong store. Nếu hàm trả object mới, bên theo dõi có thể nhận thấy thay đổi dù chế độ vẫn như trước.',
'In the first test the wrapper itself changes even though its field is stable. In the second test the stored object is built explicitly, so the draft is not included in the saved record. The draft is deliberately excluded.~Trong phép thử đầu, object bọc đổi dù trường bên trong giữ nguyên. Ở phép thử sau, chương trình tạo object lưu bằng cách chọn trường cụ thể nên bản lưu không chứa trường nháp.',
'Use separate primitive selectors when consumers only need single values. For a group of fields, Zustand can compare the top-level values through useShallow.~Bạn có thể dùng selector riêng cho từng giá trị đơn. Khi cần nhiều trường, Zustand có thể so các giá trị cấp đầu bằng useShallow.'),
[
caseFile('a','Selecting a single display setting~Chọn một thiết lập hiển thị',`
const settings={size:18,mode:'Sáng'};
function select(state){
  return state.size;
}
export default function App(){
  return <p>Cỡ chữ {select(settings)}</p>;
}`,['state.size','state.mode','state.size+1'],
'A designer wants a font size in a preview. The component currently displays the theme name instead.~Người thiết kế cần thấy cỡ chữ trong bản xem trước. Component lại hiện tên giao diện.',
['Return the numeric size from the selector and display it beside Cỡ chữ.~Hàm chọn phải trả về số trong trường size. Đoạn văn hiển thị số đó sau chữ “Cỡ chữ”.'],
['The designer opens the preview.~Người thiết kế mở bản xem trước.','The line reads Cỡ chữ 18.~Dòng chữ hiện “Cỡ chữ 18”.'],
['The settings object contains both a numeric size and a separate mode. Read the contract for the caller before picking a field.~Object settings có cỡ chữ dạng số và chế độ riêng. Bạn đọc yêu cầu của nơi gọi trước khi chọn trường.',
'The selected number should remain unchanged when an unrelated setting changes elsewhere in the store.~Số được chọn phải giữ nguyên khi người dùng thay đổi một tùy chọn khác trong store.',
'Return the field directly. There is no need to allocate an object or convert the value into formatted text inside the selector.~Bạn trả thẳng giá trị trường. Hàm chọn không cần tạo object hoặc chuyển số thành chữ đã định dạng.',
'The paragraph supplies the presentation label. The selector can therefore also serve a component that uses the same number as a style value.~Đoạn văn cung cấp nhãn hiển thị. Component khác vẫn có thể dùng số do hàm chọn trả về để đặt kiểu chữ.',
'Adding one gives a plausible but incorrect size. The hidden exact text check expects the original numeric value from the supplied object.~Nếu cộng thêm một, cỡ chữ nhìn có vẻ hợp lý nhưng sai. Ca ẩn mong đợi đúng số trong object đầu vào.',
'Select multiple fields when the same view must display the entire theme. A single numeric value is enough for the size badge.~Nếu cần hiện toàn bộ giao diện, bạn có thể chọn nhiều trường. Nhãn cỡ chữ chỉ cần một số.'],
[count('p',1),source('function select'),hidden(text('p','Cỡ chữ 18'))]),
caseFile('d','Shared font settings across two panels~Chia sẻ cỡ chữ giữa hai bảng',store+`
function Size(){
  const size=useSlice(s=>s.size);
  return <p>Cỡ {size}</p>;
}
export default function App(){
  const [size,setSize]=React.useState(12);
  return <Store.Provider value={{size}}>
    <Size />
    <button onClick={()=>setSize(n=>n+2)}>Tăng</button>
    <Size />
  </Store.Provider>;
}`,['useSlice(s=>s.size)','12','useSlice(s=>s.size+2)'],
'Two panels preview one shared setting. Both labels stay at the initial size after a user enlarges the text.~Hai bảng xem trước dùng chung một thiết lập. Cả hai nhãn vẫn ghi cỡ ban đầu khi người dùng tăng chữ.',
['Read the shared size in Size using useSlice. Each click increases both labels by two.~Trong Size, bạn dùng useSlice để đọc cỡ chữ chung. Mỗi lần bấm, cả hai nhãn phải tăng hai đơn vị.'],
['The user clicks Tăng twice.~Người dùng bấm “Tăng” hai lần.','Both paragraphs read Cỡ 16.~Cả hai dòng đều ghi “Cỡ 16”.'],
['The parent owns the size. Both Size components are descendants of the same provider, so they can read the same current number.~Cha quản lý cỡ chữ. Hai component Size cùng nằm dưới một provider nên có thể đọc cùng một số.',
'The second panel should agree with the first after every update, including consecutive changes to the same setting.~Bảng thứ hai phải khớp với bảng đầu sau mọi lần cập nhật, kể cả khi người dùng tăng liên tiếp.',
'Read the context through the supplied hook. The hook calls the selector with the provider value, which now contains the newest size.~Bạn đọc context qua hook đã cho. Hook gọi hàm chọn với giá trị provider chứa cỡ chữ mới nhất.',
'The button increments the shared number once. Each reader renders that number separately, so the number of readers cannot multiply the adjustment.~Nút tăng số chung một lần. Mỗi nơi đọc hiển thị riêng số đó nên số lượng bảng không làm phép tăng bị nhân lên.',
'Adding two in the selector applies the adjustment twice on the first click. The hidden check expects both labels to equal sixteen after two clicks.~Nếu cộng hai trong selector, lần bấm đầu sẽ làm số tăng hai lượt. Ca ẩn mong đợi cả hai nhãn bằng 16 sau hai lần bấm.',
'In Zustand use a selector on the store hook to subscribe to size. The local context here demonstrates the data contract without measuring render counts.~Trong Zustand, bạn dùng selector trên hook của store để theo dõi size. Bài này dùng context cục bộ để luyện hợp đồng dữ liệu.'],
[list('p',['Cỡ 12','Cỡ 12']),list('p',['Cỡ 14','Cỡ 14'],click('button')),hidden(list('p',['Cỡ 16','Cỡ 16'],click('button'),click('button')))]),
caseFile('c','A temporary search survives reload~Từ tìm tạm thời còn sau khi tải lại',`
export default function App(){
  const [size,setSize]=React.useState(()=>Number(localStorage.getItem('size')??12));
  const [query,setQuery]=React.useState('');
  React.useEffect(()=>{
    localStorage.setItem('size',String(size));
  },[size]);
  return <main>
    <p>Cỡ {size}</p>
    <button onClick={()=>setSize(size+2)}>Tăng</button>
    <input aria-label="Tìm" value={query} onChange={e=>setQuery(e.target.value)} />
  </main>;
}`,["localStorage.setItem('size',String(size));","localStorage.setItem('size','12');","localStorage.setItem('size',String(size+2));"],
'A reader wants larger text on the next visit. The search term is temporary and must start empty after a reload.~Người đọc muốn giữ cỡ chữ lớn hơn ở lần truy cập sau. Từ tìm chỉ dùng tạm và phải rỗng khi tải lại.',
['Write the current size to storage and restore it after a reload. Leave the query in local state.~Bạn lưu cỡ chữ hiện tại và khôi phục sau khi tải lại. Từ tìm chỉ nằm trong state cục bộ.'],
['The reader increases the size once and reloads.~Người đọc bấm “Tăng” một lần rồi tải lại trang.','The page displays Cỡ 14 and a blank search field.~Trang ghi “Cỡ 14” và ô tìm trống.'],
['Identify the setting the reader wants to keep. The size initializer already looks up a browser storage key when the component mounts.~Bạn xác định thiết lập cần giữ. Khi component xuất hiện, hàm khởi tạo cỡ chữ đã đọc một khóa trong kho trình duyệt.',
'The initial value is twelve only when no stored size is present. A later session must recover the last actual user choice.~Số 12 chỉ là giá trị mặc định khi chưa có dữ liệu. Phiên sau cần nhận lựa chọn cuối cùng của người dùng.',
'Write the committed size as a string under that exact key. The browser stores text and the initializer converts it back into a number.~Bạn ghi cỡ chữ hiện tại dưới đúng khóa dưới dạng chuỗi. Trình duyệt lưu chữ và hàm khởi tạo chuyển chuỗi về số.',
'The search input reads a separate state value. Remounting the page resets that field without affecting the saved preference.~Ô tìm đọc một state riêng. Khi trang được gắn lại, ô này trở về rỗng mà không tác động tới thiết lập đã lưu.',
'Writing the next size instead of the current one produces an extra increase on reload. The hidden check reloads after two changes.~Nếu lưu cỡ chữ kế tiếp, số sẽ tăng thêm khi tải lại. Ca ẩn tải lại sau hai lần thay đổi.',
'Use Zustand persist with a field selection when the real store has many preferences. The local effect makes this storage boundary visible.~Với store chứa nhiều thiết lập, bạn có thể dùng persist của Zustand và chọn trường cần lưu. Effect cục bộ giúp bạn thấy rõ nơi ghi dữ liệu.'],
[text('p','Cỡ 14',click('button')),prop('input','value','',type('input','A'),reload),hidden(text('p','Cỡ 16',click('button'),click('button'),reload))]),
caseFile('e','Comparing selected fields after a store update~So các trường đã chọn sau khi cập nhật store',`
function select(state){
  return {size:state.size,mode:state.mode};
}
function same(a,b){
  return a.size===b.size && a.mode===b.mode;
}
export default function App(){
  const [s,set]=React.useState({size:12,mode:'Sáng',query:''});
  const old=select({size:12,mode:'Sáng'});
  return <main>
    <button onClick={()=>set({...s,size:14})}>Tăng</button>
    <button onClick={()=>set({...s,mode:'Tối'})}>Đổi nền</button>
    <input aria-label="Tìm" value={s.query} onChange={e=>set({...s,query:e.target.value})}/>
    <p role="status">{same(old,select(s))?'Giữ':'Đổi'}</p>
  </main>;
}`,['a.size===b.size && a.mode===b.mode','a===b','a.size===b.size'],
'A preview changes after every search edit. The design team needs to distinguish actual theme changes from unrelated typing.~Bản xem trước thay đổi sau mỗi lần sửa từ tìm. Nhóm thiết kế muốn phân biệt đổi giao diện thật với thao tác gõ chữ.',
['Compare both selected fields with the baseline. Show Giữ when both match and Đổi when either differs.~Bạn so cả hai trường với thiết lập gốc. Nếu cả hai khớp, màn hình hiện “Giữ”. Nếu một trường khác, màn hình hiện “Đổi”.'],
['The user types a search term.~Người dùng gõ từ tìm kiếm.','The preview still reports Giữ.~Bản xem trước vẫn báo “Giữ”.'],
['Read the selected shape. The preview only needs the numeric size and the current mode, although the store also contains a query.~Bạn xem dữ liệu đã chọn. Bản xem trước chỉ cần cỡ chữ và chế độ hiện tại, dù store còn chứa từ tìm.',
'The reported decision compares the latest selection against the original pair, rather than comparing two consecutive edits.~Kết quả so lựa chọn mới nhất với cặp ban đầu. Chương trình không so hai lần sửa liên tiếp.',
'The selector constructs a fresh object each time. Compare the individual fields instead of comparing object references that are always distinct.~Hàm chọn tạo object mới mỗi lần gọi. Bạn so từng trường thay vì so hai tham chiếu luôn khác nhau.',
'Typing changes query alone, so both selected fields remain equal. Either button changes a field that the preview actually needs to display.~Khi gõ, chỉ query thay đổi nên cả hai trường vẫn bằng nhau. Mỗi nút thay một trường mà bản xem trước cần.',
'Checking only the size misses a mode change. The hidden background switch expects Đổi while the size is still twelve.~Nếu chỉ so cỡ chữ, chương trình bỏ sót lần đổi nền. Ca ẩn mong đợi “Đổi” khi cỡ chữ vẫn là 12.',
'Use useShallow in a Zustand selector with similar flat fields. Here a direct comparison exposes the decisions without a store library.~Trong Zustand, bạn có thể dùng useShallow cho nhóm trường phẳng tương tự. Bài này dùng phép so trực tiếp để thấy rõ quy tắc.'],
[text('p','Giữ',type('input','A')),text('p','Đổi',click('button')),hidden(text('p','Đổi',click('button',1)))])
]);
