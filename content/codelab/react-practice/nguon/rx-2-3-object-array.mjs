import { reading } from './_doc.mjs';
import { legacy } from './_old.mjs';
import { task } from './_chung.mjs';
import { warm, read, moduleOf, text, list, prop, source, click, hidden } from './_chung2.mjs';

export default moduleOf('rx-2-3-object-array', '6 5 20 13 12', 'EEHMM', [
warm('Shelf move loses the parcel code~Chuyển kệ làm mất mã kiện',`
import {useState} from 'react';
export default function Shelf() {
  const [box,setBox] = useState({code:'M4',shelf:2});
  return <section>
    <p>{box.code} · Kệ {box.shelf}</p>
    <button onClick={() => setBox(old => ({...old,shelf:old.shelf+1}))}>Chuyển</button>
  </section>;
}`,['{...old,shelf:old.shelf+1}','old','{shelf:old.shelf+1}'],
'A stock clerk moves a box to the next shelf. The display must keep the original parcel code for scanning.~Thủ kho chuyển hộp sang kệ kế. Màn hình phải giữ mã kiện gốc để quét.',
['On Chuyển, increment shelf by one and preserve code.~Khi bấm Chuyển, tăng shelf một đơn vị và giữ code.','Return a new object for every move. Keep the existing paragraph format.~Trả object mới mỗi lần chuyển. Giữ định dạng đoạn văn.'],
['Click Chuyển once.~Thủ kho bấm “Chuyển” một lần.','The result is M4 · Kệ 3.~Nhãn mới ghi “M4 · Kệ 3”.'],
['Read the two fields in box. Both are used in the visible label, although the move affects only the shelf number.~Đọc hai trường trong box. Cả hai đều dùng trong nhãn hiển thị dù lần chuyển chỉ tác động số kệ.',
'Follow the previous record into the updater. The function gets the latest box, which may already have moved since the starting value.~Theo bản ghi trước vào hàm cập nhật. Hàm nhận hộp mới nhất, có thể đã chuyển từ vị trí đầu.',
'Spread copies the existing fields into a new object. The later shelf property replaces the copied number with the next one.~Dấu trải chép các trường hiện có vào object mới. Thuộc tính shelf phía sau thay số đã chép bằng số tiếp theo.',
'On the next render React reads the new object. A second click starts from shelf three and the label keeps its parcel code. The shelf label depends on two fields. A new shelf number alone cannot identify the parcel.~Lần vẽ sau React đọc object mới. Cú bấm thứ hai bắt đầu ở kệ ba và nhãn giữ mã kiện. Nhãn kệ cần cả mã kiện và số kệ. Nếu chỉ đọc số kệ mới, nhân viên không thể biết mình vừa chuyển kiện nào.',
'Returning only shelf loses the code. The hidden two move check expects M4 on shelf four and catches the missing field.~Chỉ trả shelf làm mất mã. Ca kiểm ẩn chuyển hai lần mong đợi M4 ở kệ bốn và phát hiện trường thiếu.',
'Separate shelf into its own state if the box code is fixed by the parent. A single record works well for a movable box.~Tách shelf thành state riêng nếu mã hộp cố định từ cha. Một bản ghi hợp với hộp có thể di chuyển.'],
[text('p','M4 · Kệ 2'),text('p','M4 · Kệ 3',click('button')),hidden(text('p','M4 · Kệ 4',click('button'),click('button')))]),

reading(read('Editing a nested bin after copying a record~Sửa ngăn lồng sau khi chép bản ghi',`
const before = {id: 2, bin: {free: 4}};
const after = {...before};
after.bin.free -= 1;`,
'A colleague keeps the old record for an audit. The report shows the same remaining capacity on both sides.~Đồng nghiệp giữ bản ghi cũ để đối soát. Báo cáo hiện dung lượng còn lại giống nhau ở hai phía.',
'What are before.bin.free and after.bin.free?~before.bin.free và after.bin.free bằng bao nhiêu?',
['3 and 3~3 và 3','4 and 3 because the spread copies everything~4 và 3 vì dấu trải chép mọi thứ','4 and 4 because const prevents changes~4 và 4 vì const chặn thay đổi','3 and 4 because only the original changes~3 và 4 vì chỉ bản gốc đổi'],
['Read the free count before the assignment.~Trước phép gán, người kiểm kho đọc được 4 chỗ trống.','The result is 4.~Kết quả hiển thị là 4.'],
['Draw a separate box for each outer record. The spread expression creates a new object with the same two property values.~Vẽ một hộp cho mỗi bản ghi ngoài. Biểu thức trải tạo object mới có cùng hai giá trị thuộc tính.',
'The id is a number. The bin property holds a reference to another object, so both outer boxes point to one bin.~Id là số. Thuộc tính bin giữ tham chiếu tới object khác nên cả hai hộp ngoài trỏ cùng ngăn.',
'Follow the assignment to the nested object. The subtraction updates its free field from four to three through the second reference.~Theo phép gán tới object lồng. Phép trừ cập nhật trường free từ bốn xuống ba qua tham chiếu thứ hai.',
'Reading the first record now reaches that same object. The audit sees three in both columns and loses the earlier capacity.~Đọc bản ghi đầu giờ vẫn tới object ấy. Báo cáo thấy ba ở hai cột và mất dung lượng cũ.',
'Choosing four and three assumes a deep copy. The hidden check compares both columns and detects the change to the original.~Chọn bốn và ba là giả định chép sâu. Ca kiểm ẩn so hai cột và phát hiện bản gốc đã đổi.',
'Copy bin as well as the outer record when changing its fields. Unrelated objects can continue to be shared safely if left untouched.~Chép cả bin và bản ghi ngoài khi đổi trường của ngăn. Object không liên quan có thể tiếp tục dùng chung nếu không đụng tới.']),
`const old = [{count: 1}, {count: 2}];
const next = old.map(row => ({...row}));
next[0].count++;
[old[0].count, next[0].count].join(', ')`,"Which counts remain in the first records?~Hai bản ghi đầu có số lượng nào?",["1, 2~1, 2","2, 2~2, 2","1, 1~1, 1","2, 1~2, 1"],"The map builds a new object for every row. Incrementing the copy changes only its own numeric field.~Hàm map tạo object mới cho từng dòng. Phép tăng tác động vào trường số của bản sao nên dòng đầu trong mảng cũ vẫn giữ số lượng ban đầu."),

task('b','Stock changes appear only after refresh~Tồn kho chỉ đổi sau khi làm mới',
legacy('Kiểm kê','Đối chiếu thùng','Dãy kệ','Chọn đúng mã trước khi trừ','Hàng thử',`
const initial = [
  {id:'P',units:2},
  {id:'Q',units:1}
];

function Row({ item, onTake }) {
  return (
    <li>
      <span>{item.id} còn {item.units}</span>
      <button disabled={!item.units} onClick={() => onTake(item.id)}>
        Lấy {item.id}
      </button>
    </li>
  );
}

function Workspace() {
  const [items,setItems] = useState(initial);
  function take(id) {
    setItems(old => old.map(item =>
      item.id === id ? {...item, units:item.units-1} : item
    ));
  }

  return (
    <ol>
      {items.map(item => (
        <Row key={item.id} item={item} onTake={take} />
      ))}
    </ol>
  );
}`),
['setItems(old => old.map(item =>\n      item.id === id ? {...item, units:item.units-1} : item\n    ));','items.find(item => item.id === id).units--;\n    console.log("Object.is(previous, next)", Object.is(items, items));\n    setItems(items);','setItems(old => old.map(item => ({...item,units:item.units-1})));'],
'The clerk reports “Lấy P changes nothing until another screen refreshes.” A diagnostic log shows “Object.is(previous, next) true” after the stock edit.~Thủ kho báo “Lấy P không đổi gì tới khi màn hình khác làm mới.” Nhật ký chẩn đoán ghi “Object.is(previous, next) true” sau khi sửa tồn.',
['Change take only. Return a new array and a new record for the chosen id. Keep other rows intact.~Chỉ sửa take. Trả mảng mới và bản ghi mới cho id được chọn. Giữ dòng khác.','Each click removes one unit and the button disables at zero.~Mỗi cú bấm lấy một đơn vị và nút bị khóa ở số không.'],
['Click Lấy P.~Thủ kho bấm “Lấy P”.','The result is P còn 1, Q còn 1.~Hai dòng lần lượt ghi “P còn 1” và “Q còn 1”.'],
'Preserve row keys, order and all controls. Never edit the current record in place.~Giữ khóa dòng, thứ tự và mọi nút. Không sửa trực tiếp bản ghi hiện tại.',
['Start from the diagnostic. Object.is compares object references, so true means React received the same array even after a field changed.~Bắt đầu từ chẩn đoán. Object.is so tham chiếu object nên true nghĩa là React nhận cùng mảng dù trường đã đổi.',
'Find the selected row through its id. The callback passes P or Q, and no other row should lose a unit.~Tìm dòng được chọn qua id. Hàm gọi lại truyền P hoặc Q và không dòng nào khác được giảm.',
'Map makes a new array with the original order. Copy the matching item before replacing its quantity, preserving its code for future clicks.~Map tạo mảng mới giữ thứ tự. Chép mục khớp trước khi thay số lượng, giữ mã cho các lần bấm sau.',
'Read Q after a single click on its button. Its last unit disappears and Row disables only the Q control. The disabled button protects the last unit only after the row has reached zero.~Đọc Q sau khi bấm nút của nó một lần. Đơn vị cuối mất đi và Row chỉ khóa nút Q. Khi số lượng giảm về 0, nút của dòng đó mới bị khóa. Nhân viên vẫn có thể lấy hàng ở dòng còn lại.',
'Subtracting from all rows gives the right first number but also empties Q. The hidden isolated Q check catches the same mistake in reverse.~Trừ mọi dòng cho số đầu đúng nhưng cũng làm Q hết. Ca kiểm ẩn riêng Q bắt lỗi tương tự theo chiều ngược lại.',
'Use a copied array with a replacement at a known position for a fixed grid. Here the stable id survives changes in order.~Dùng bản sao mảng và thay tại vị trí biết trước cho lưới cố định. Ở đây id ổn định qua các lần đổi thứ tự.'],
[list('li span',['P còn 1','Q còn 1'],click('button')),prop('li:first-child button','disabled',true,click('button'),click('button')),hidden(list('li span',['P còn 2','Q còn 0'],click('button',1))),hidden(source('items\\.find\\s*\\(',true))]),

task('c','Draft edits overwrite the saved address~Sửa nháp làm đổi địa chỉ gốc',`
import {useState} from 'react';

export default function App() {
  const [saved] = useState({address:{lane:'B',house:4}});
  const [draft,setDraft] = useState(saved);
  function move() {
    setDraft(old => ({...old,address:{...old.address,house:old.address.house+1}}));
  }
  return <main>
    <p>Gốc {saved.address.lane}{saved.address.house}</p>
    <p>Nháp {draft.address.lane}{draft.address.house}</p>
    <button onClick={move}>Nhà kế</button>
    <button onClick={() => setDraft(saved)}>Bỏ sửa</button>
  </main>;
}`,
['setDraft(old => ({...old,address:{...old.address,house:old.address.house+1}}));','draft.address.house++;\n    setDraft({...draft});','setDraft(old => ({...old,address:{house:old.address.house+1}}));'],
'A courier clicks Nhà kế and then Bỏ sửa. The original address has changed too, so cancellation cannot recover it.~Người giao hàng bấm Nhà kế rồi Bỏ sửa. Địa chỉ gốc cũng đổi nên hủy không khôi phục được.',
['Move only the draft to the next house on the same lane. Keep Gốc B4 visible.~Chỉ chuyển nháp sang nhà kế trong cùng hẻm. Giữ Gốc B4 hiển thị.','Bỏ sửa restores the original address every time.~Bỏ sửa khôi phục địa chỉ ban đầu mọi lần.'],
['Click Nhà kế once.~Người giao hàng bấm “Nhà kế” một lần.','The result is Gốc B4, Nháp B5.~Bản gốc vẫn ghi B4, còn bản nháp ghi B5.'],
'Preserve both nested address objects and the existing reset control. Do not mutate saved data.~Giữ cấu trúc địa chỉ lồng và nút đặt lại có sẵn. Không sửa trực tiếp dữ liệu đã lưu.',
['Compare the initial references. Draft starts from saved, so both names point at the same address object before the first edit.~So tham chiếu đầu. Draft khởi tạo từ saved nên hai tên trỏ cùng object địa chỉ trước lần sửa đầu.',
'The old increment changes that shared object before copying the outer container. React then renders both labels with the modified number.~Phép tăng cũ đổi object chung trước khi chép lớp ngoài. React sau đó vẽ hai nhãn với số đã sửa.',
'Copy the outer record and its address on the way to house. Preserve lane while replacing only the numeric house field.~Chép bản ghi ngoài và địa chỉ trên đường tới house. Giữ lane khi chỉ thay trường số nhà.',
'Cancellation can now reuse saved safely. The next move starts at four again because the original number survived the previous operation. The saved address remains available. The two labels should diverge during editing and agree again as soon as the user cancels.~Hủy giờ có thể dùng lại saved an toàn. Lần chuyển kế lại bắt đầu ở bốn vì số gốc còn nguyên. Khi người giao hàng sửa bản nháp, hai địa chỉ khác nhau. Sau khi họ hủy, hai dòng lại hiện cùng địa chỉ.',
'Copying just house into a fresh address loses the lane. The hidden second move expects Nháp B6, including the letter B.~Chỉ chép house vào địa chỉ mới làm mất hẻm. Ca kiểm ẩn lần chuyển thứ hai mong đợi Nháp B6 gồm cả chữ B.',
'Keep just a draft house number if the lane never changes. The nested copy is useful when other address fields may become editable.~Chỉ giữ số nhà nháp nếu hẻm không bao giờ đổi. Bản sao lồng hữu ích khi các trường địa chỉ khác có thể được sửa.'],
[list('p',['Gốc B4','Nháp B5'],click('button')),list('p',['Gốc B4','Nháp B4'],click('button'),click('button',1)),hidden(list('p',['Gốc B4','Nháp B6'],click('button'),click('button')))]),

task('d','Sorting a dispatch queue without losing arrival order~Sắp xếp hàng xuất mà vẫn giữ thứ tự đến',`
import {useState} from 'react';
const stock = [{id:'X',rank:2},{id:'Z',rank:1},{id:'Y',rank:2}];

function Queue({items,sorted}) {
  const view = sorted ? [...items].sort((a,b) => a.rank-b.rank) : items;
  return <ol>{view.map(item => <li key={item.id}>{item.id}</li>)}</ol>;
}
export default function App() {
  const [sorted,setSorted] = useState(false);
  return <main>
    <button onClick={() => setSorted(!sorted)}>Đổi thứ tự</button>
    <Queue items={stock} sorted={sorted} />
    <p>Nhập đầu {stock[0].id}</p>
  </main>;
}`,
['[...items].sort','items.sort','[...items].reverse().sort'],
'A dispatch team wants a sorted preview without losing arrival order. The old preview changes the arrival summary as well.~Đội xuất hàng muốn xem thứ tự ưu tiên mà giữ thứ tự đến. Bản xem cũ làm đổi cả tóm tắt hàng tới.',
['Keep Queue and let the button alternate between arrival order and ascending rank.~Giữ Queue và cho nút đổi qua lại giữa thứ tự đến và hạng tăng dần.','Keep ties in arrival order and never change the original stock array.~Giữ các mục đồng hạng theo thứ tự đến và không đổi mảng stock gốc.'],
['Click Đổi thứ tự once.~Nhân viên bấm “Đổi thứ tự” lần đầu.','The result is Z, X, Y.~Danh sách chuyển sang thứ tự Z, X, Y.'],
'The arrival summary must always say Nhập đầu X. Use a fresh array when sorting.~Tóm tắt luôn phải ghi Nhập đầu X. Dùng mảng mới khi sắp xếp.',
['Start with the two readers of stock. Queue needs a temporary order, and the summary always needs the first arrival.~Bắt đầu từ hai nơi đọc stock. Queue cần thứ tự tạm thời còn tóm tắt luôn cần mục đến đầu.',
'Find the mutating operation. Sorting items directly changes the shared array, which also changes the data available for the next click.~Tìm thao tác sửa trực tiếp. Sắp xếp items làm đổi mảng chung, đồng thời đổi dữ liệu dùng cho lần bấm sau.',
'Use a fresh array for the ranked view. The comparator puts rank one first and treats the two rank two records as equal.~Dùng mảng mới cho giao diện xếp hạng. Hàm so sánh đặt hạng một trước và coi hai mục hạng hai bằng nhau.',
'Stable sorting keeps X before Y. Returning to arrival order uses the untouched input array with X at the front again. The summary also continues to show X. The summary must remain correct while the sorted preview is visible, not just after returning to arrival order.~Sắp xếp ổn định giữ X trước Y. Quay lại thứ tự đến dùng mảng đầu vào nguyên vẹn với X đứng đầu. Tóm tắt phải đúng ngay cả khi người dùng đang xem danh sách đã sắp xếp.',
'Reversing the copy before sorting flips the ties. The hidden ranked list check expects X before Y and detects the changed order.~Đảo bản sao trước khi sắp xếp làm đảo mục đồng hạng. Ca kiểm ẩn danh sách xếp hạng mong đợi X trước Y và phát hiện thứ tự đổi.',
'Use toSorted when every supported browser implements it. Copying first also works with environments that only provide sort.~Dùng toSorted khi mọi trình duyệt hỗ trợ đều có nó. Chép trước cũng chạy ở môi trường chỉ có sort.'],
[text('p','Nhập đầu X',click('button')),list('li',['X','Z','Y'],click('button'),click('button')),hidden(list('li',['Z','X','Y'],click('button')))])
]);
