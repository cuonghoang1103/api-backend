import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, moduleOf, text, list, prop, count, source, type, hidden } from './_chung2.mjs';

export default moduleOf('rx-1-3-danh-sach', '5 5 18 14 10', 'EEMMM', [
warm('Parcel labels with weights and IDs~Nhãn kiện hàng có mã và trọng lượng',`
const parcels = [{id:'K',kg:0}, {id:'L',kg:2}, {id:'M',kg:2}];
export default function Labels({ items = parcels }) {
  return <ol>
    {items.map(item =>
      <li key={item.id}>{item.id} · {item.kg} kg</li>
    )}
  </ol>;
}`,['{item.id} · {item.kg} kg','{item.id}','{item.id} · {item.kg || 1} kg'],
'A weighing station prints only parcel codes. A worker cannot tell which label goes on the empty crate.~Trạm cân chỉ in mã kiện. Nhân viên không biết nhãn nào dán lên thùng rỗng.',
['Print one list item per parcel in input order.~In một mục cho mỗi kiện theo thứ tự đầu vào.','Show id, a spaced middle dot and kg followed by the unit kg. Keep the id as key.~Hiện id, dấu chấm giữa có cách hai bên, kg rồi đơn vị kg. Giữ id làm key.'],
['Read parcel L.~Người cân hàng đọc nhãn kiện L và thấy “L · 2 kg”.','The result is L · 2 kg.~Kết quả hiển thị là L · 2 kg.'],
['Read the array as three separate records. Each record has a unique code and a weight that can match another weight.~Đọc mảng như ba bản ghi riêng. Mỗi bản ghi có mã duy nhất và trọng lượng có thể trùng với kiện khác.',
'Follow the callback passed to map. It receives one parcel at a time, so the two displayed fields must come from that same object.~Theo hàm đưa vào map. Nó nhận từng kiện nên hai trường hiển thị phải lấy từ cùng một object.',
'React uses the key to match rows. This identifier stays separate from the visible code and never supplies label text by itself.~React dùng key để ghép dòng. Định danh này tách biệt với mã hiển thị và tự nó không tạo chữ trên nhãn.',
'Read the first record carefully. Its weight is zero, a meaningful value that needs the same unit as the heavier parcels. A weight alone cannot distinguish the two heavier parcels. Their separate identifiers make the printed labels useful.~Đọc kỹ kiện đầu. Trọng lượng bằng không vẫn có nghĩa và cần cùng đơn vị như các kiện nặng hơn. Hai kiện nặng hơn có cùng trọng lượng. Nhân viên phải nhìn mã riêng để biết mỗi nhãn thuộc kiện nào.',
'A fallback using || replaces zero with one. The hidden check reads the first label, where that extra kilogram changes the shipping record.~Dùng || thay số không bằng một. Ca kiểm ẩn đọc nhãn đầu, nơi một ký thừa làm sai bản ghi vận chuyển.',
'Use a separate label component when the warehouse adds barcodes. A short list item is enough for the current two fields.~Dùng component nhãn riêng khi kho thêm mã vạch. Một mục danh sách ngắn đủ cho hai trường hiện tại.'],
[count('ol li',3),text('li:nth-child(2)','L · 2 kg'),hidden(list('li',['K · 0 kg','L · 2 kg','M · 2 kg']))]),

reading(read('Link keys after filtering tabs~Khóa liên kết sau khi lọc thẻ',`
const tabs = [{id: 7, name: 'A'}, {id: 9, name: 'B'}];
const shown = tabs.filter(tab => tab.id > 7);
const links = shown.map((tab, index) =>
  <a key={index} href={'#' + tab.id}>{tab.name}</a>
);`,
'A reviewer checks a menu after filtering. A report claims that the remaining link keeps its original position number.~Người duyệt kiểm menu sau khi lọc. Báo cáo nói liên kết còn lại giữ số vị trí ban đầu.',
'Which key and destination does the remaining link get?~Liên kết còn lại nhận key và đích nào?',
['0 and #9~0 và #9','1 and #9 because B was second~1 và #9 vì B đứng thứ hai','9 and #9 because React reads the id~9 và #9 vì React đọc id','0 and #7 because the first row stays~0 và #7 vì dòng đầu còn lại'],
['Read the original second record.~Trước khi lọc, người duyệt thấy dòng thứ hai có tên B và id 9.','The result is B, id 9.~Kết quả hiển thị là B, id 9.'],
['Evaluate filter first. Seven fails the strict comparison, so shown contains a single record with the name B and id nine.~Tính filter trước. Bảy không qua phép so sánh lớn hơn nên shown chứa một bản ghi tên B và id chín.',
'Inspect the receiver of map. Its callback receives positions from shown, which now starts at zero even though B started in second place.~Xem mảng gọi map. Hàm nhận vị trí từ shown, giờ bắt đầu từ không dù B ban đầu đứng thứ hai.',
'The key expression reads this fresh position. React converts the number to a key string when it creates the element.~Biểu thức key đọc vị trí mới. React đổi số thành chuỗi khóa khi tạo phần tử.',
'The href expression still reads tab.id. Filtering kept the original record, so the destination keeps the number nine after the hash.~Biểu thức href vẫn đọc tab.id. Lọc giữ bản ghi gốc nên đích vẫn có số chín sau dấu thăng.',
'Choosing position one uses the old array. The hidden review checks the whole pair and catches the wrong key even with the correct destination.~Chọn vị trí một là dùng mảng cũ. Ca kiểm ẩn đối chiếu cả cặp và bắt khóa sai dù đích đúng.',
'Use tab.id for the key in a real menu that can change. That keeps B associated with the same element across filters.~Dùng tab.id làm key trong menu thật có thể thay đổi. Cách đó giữ B gắn với cùng phần tử qua các lần lọc.']),
`const rows = [{id: 4}, {id: 8}];
const added = [{id: 7}, ...rows];
added.map((row,i) => row.id + ':' + i).join(' ')`,"What are the id and position pairs after insertion?~Sau khi chèn, mỗi dòng có cặp id và vị trí nào?",["7:0 4:1 8:2~7:0 4:1 8:2","7:0 4:0 8:1~7:0 4:0 8:1","4:0 8:1 7:2~4:0 8:1 7:2","7:1 4:2 8:3~7:1 4:2 8:3"],"The new row comes first. The old ids stay fixed while both old positions shift by one.~Dòng mới đứng đầu. Mã hai dòng cũ giữ nguyên, còn vị trí của chúng đều tăng thêm một."),

task('b','Duplicate key warning on the dock board~Cảnh báo khóa trùng trên bảng phân bến',`
const calls = [
  { id:'A1', dock:'Bến Tây', cargo:'Đá', bay:1, urgent:false },
  { id:'A2', dock:'Bến Tây', cargo:'Gỗ', bay:4, urgent:true },
  { id:'C7', dock:'Bến Đông', cargo:'Gỗ', bay:3, urgent:false }
];

function Banner() {
  return (
    <header>
      <h1>Chuyến sáng</h1>
      <p>Kiểm tra ô trước khi dỡ</p>
    </header>
  );
}

function Bay({ number }) {
  return <span>Ô {number}</span>;
}

function Cargo({ name, urgent }) {
  return (
    <p>
      {name}
      {urgent && <strong> Gấp</strong>}
    </p>
  );
}

function Call({ trip }) {
  return (
    <li>
      <h3>{trip.dock} · {trip.id}</h3>
      <Bay number={trip.bay} />
      <Cargo name={trip.cargo} urgent={trip.urgent} />
    </li>
  );
}

function Board({ trips }) {
  return (
    <section aria-label="Phân bến">
      <h2>Đang chờ ({trips.length})</h2>
      <ol>
        {trips.map(trip => (
          <Call key={trip.id} trip={trip} />
        ))}
      </ol>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <p>Chỉ dỡ khi có tín hiệu</p>
    </footer>
  );
}

export default function App() {
  return (
    <main>
      <Banner />
      <Board trips={calls} />
      <Footer />
    </main>
  );
}`,
['key={trip.id}','key={trip.dock}','key={trip.cargo}'],
'The dock lead reports “Two arrivals share a dock and the board warns on refresh.” The team cannot trust row identity when the list changes. The development console says “Encountered two children with the same key, Bến Tây.”~Trưởng bến báo “Hai chuyến cùng bến và bảng cảnh báo khi làm mới.” Nhóm không thể tin danh tính dòng khi danh sách đổi. Console bản phát triển báo “Encountered two children with the same key, Bến Tây.”',
['Fix the warning with the smallest edit. Each trip has its own id, even when cargo or dock repeats.~Sửa cảnh báo với thay đổi nhỏ nhất. Mỗi chuyến có id riêng dù hàng hoặc bến trùng.','Keep all headings, bay numbers and the single Gấp marker in their current order.~Giữ mọi tiêu đề, số ô và một dấu Gấp theo thứ tự cũ.'],
['Read the two west dock entries.~Nhân viên nhìn hai dòng bến Tây và thấy lần lượt “Bến Tây · A1” và “Bến Tây · A2”.','The result is Bến Tây · A1, Bến Tây · A2.~Kết quả hiển thị là Bến Tây · A1, Bến Tây · A2.'],
'Use the trip identifier directly as the key on Call. The production grader checks the source because it omits development warnings.~Dùng định danh chuyến trực tiếp làm key trên Call. Máy chấm bản production soi mã vì bỏ cảnh báo lúc phát triển.',
['Match the warning value to the data. Both west dock entries share their dock name but have different ids and assigned bays.~Đối chiếu giá trị cảnh báo với dữ liệu. Hai mục bến Tây chung tên bến nhưng khác id và ô được phân.',
'Find the element returned directly from map. Board creates sibling Call elements, so this is where React needs to distinguish trips.~Tìm phần tử trả về trực tiếp từ map. Board tạo các Call ngang hàng nên React cần phân biệt chuyến ở đây.',
'Compare candidate identifiers across all three records. Cargo repeats for the last two, and a bay may be reassigned later.~So định danh dự kiến trên cả ba bản ghi. Hàng trùng ở hai mục cuối, còn ô có thể được phân lại về sau.',
'Leave Call and its children alone. Their job is presentation, and changing the sibling keys does not change any displayed trip fields. A duplicate warning concerns identity, even when all three headings happen to appear correctly on the board.~Giữ nguyên Call và các con. Chúng lo trình bày, còn đổi khóa của các phần tử ngang hàng không đổi trường nào trên màn hình. Dù bảng tình cờ hiện đủ ba tiêu đề, React vẫn cảnh báo vì hai dòng dùng chung định danh.',
'Switching to cargo only moves the collision to Gỗ. The hidden source check expects the stable id at the Call site and catches that patch.~Đổi sang hàng chỉ chuyển lỗi trùng sang Gỗ. Ca kiểm mã ẩn mong đợi id ổn định tại chỗ gọi Call và bắt bản vá này.',
'If the server supplied only local trip numbers, use a stable composite identifier from the route and trip number. Here id already identifies each trip.~Nếu máy chủ chỉ cấp số chuyến nội bộ, dùng định danh ghép ổn định từ tuyến và số chuyến. Ở đây id đã xác định từng chuyến.'],
[list('h3',['Bến Tây · A1','Bến Tây · A2','Bến Đông · C7']),list('li span',['Ô 1','Ô 4','Ô 3']),text('strong','Gấp'),hidden(source('<Call\\s+key=\\{trip\\.id\\}'))]),

task('e','Four queue states across shifts~Bốn trạng thái hàng đợi theo ca',`
const batches = [
  {name:'Sáng', status:'loading', calls:[]},
  {name:'Trưa', status:'error', calls:[]},
  {name:'Chiều', status:'ready', calls:[]},
  {name:'Tối', status:'ready', calls:['Cửa tiếp nhận hồ sơ bổ sung phía tây']}
];

function Hall({ batch }) {
  const { status, calls } = batch;
  return <section aria-label={batch.name}>
    <h2>{batch.name}</h2>
    {status === 'loading' ? <p role="status">Đang tải</p>
      : status === 'error' ? <p role="alert">Lỗi đọc</p>
      : calls.length === 0 ? <p>Chưa gọi</p>
      : <ul>{calls.map(name => <li key={name}><a href="#desk">{name}</a></li>)}</ul>}
  </section>;
}

export default function App() {
  return <main>{batches.map(batch => <Hall key={batch.name} batch={batch} />)}
    <h2 id="desk">Quầy</h2>
  </main>;
}`,
['status === \'loading\' ? <p role="status">Đang tải</p>\n      : status === \'error\' ? <p role="alert">Lỗi đọc</p>\n      : calls.length === 0','calls.length === 0','status !== "ready" || calls.length === 0'],
'A visitor reads four shifts on one screen. An error currently looks like an empty queue, so the visitor may leave too early.~Khách đọc bốn ca trên một màn hình. Lỗi hiện giống hàng đợi rỗng nên khách có thể về sớm.',
['Give each shift its heading and named section. Show Đang tải as status or Lỗi đọc as alert when appropriate.~Mỗi ca có tiêu đề và section có tên. Hiện Đang tải với status hoặc Lỗi đọc với alert khi tương ứng.','For ready shifts show Chưa gọi if empty. Otherwise show one link to #desk per unique name and preserve all text.~Ca ready rỗng hiện Chưa gọi. Nếu có dữ liệu, hiện một liên kết tới #desk cho mỗi tên duy nhất và giữ nguyên chữ.'],
['Read the noon panel.~Khi khách đọc mục “Trưa”, họ thấy thông báo “Lỗi đọc”.','The result is Trưa, Lỗi đọc.~Kết quả hiển thị là Trưa, Lỗi đọc.'],
'The four inputs are fixed examples, not live requests. Use native links so visitors can tab to the desk.~Bốn đầu vào là ví dụ cố định, không gọi thật. Dùng liên kết gốc để khách nhấn Tab tới quầy.',
['Compare the first three records. Their arrays are equally empty, yet only the afternoon response confirms that nobody has been called.~So ba bản ghi đầu. Mảng đều rỗng nhưng chỉ phản hồi buổi chiều xác nhận chưa gọi ai.',
'Read the status before inspecting the list. A pending request needs a progress message and a failed request needs a visible warning.~Đọc trạng thái trước khi xét danh sách. Yêu cầu đang chờ cần báo tiến độ, yêu cầu thất bại cần cảnh báo rõ.',
'Use the remaining branch for ready data. The empty list gets a short message and a populated list gets navigable desk names.~Dùng nhánh còn lại cho dữ liệu sẵn sàng. Mảng rỗng nhận thông báo ngắn, mảng có mục nhận tên quầy điều hướng được.',
'Retain the full west desk name. Cutting it to the first few words could hide the distinction between two entrances. The final direction matters most. Visitors can follow the complete evening link with a keyboard even if it wraps across several lines.~Giữ trọn tên quầy phía tây. Cắt còn vài chữ đầu có thể làm mất điểm khác nhau giữa hai cửa. Khách vẫn dùng bàn phím để mở liên kết buổi tối dù tên quầy dài đến mức xuống nhiều dòng.',
'Checking length alone shows Chưa gọi at noon. The hidden alert check catches that error even when the evening link is correct.~Chỉ kiểm độ dài khiến buổi trưa hiện Chưa gọi. Ca kiểm ẩn alert bắt lỗi dù liên kết buổi tối đúng.',
'Use early returns if each status needs a different layout. The existing shared heading makes a single conditional body suitable here.~Dùng return sớm nếu từng trạng thái cần bố cục khác. Tiêu đề chung hiện tại hợp với phần thân có điều kiện.'],
[text('[role="status"]','Đang tải'),text('section[aria-label="Chiều"] p','Chưa gọi'),text('li a[href="#desk"]','Cửa tiếp nhận hồ sơ bổ sung phía tây'),hidden(text('section[aria-label="Trưa"] [role="alert"]','Lỗi đọc'))]),

task('c','Typed notes disappear after a refresh~Ghi chú đã gõ biến mất khi làm mới',`
const records = [{id:'T1', title:'Gỗ'}, {id:'T2', title:'Đá'}];
const revision = 1; // The parent supplies a new revision on refresh.

function Line({ item }) {
  return <li><label>{item.title}<input aria-label={item.id} /></label></li>;
}

export default function App() {
  return <main>
    <ul>{records.map(item => <Line key={item.id} item={item} />)}</ul>
    <ol>{records.map(item => <li key={item.id}>{item.title}</li>)}</ol>
  </main>;
}`,
['<Line key={item.id}','<Line key={item.title + revision}','<Line key={item.title}'],
'A tester types a note beside T2. A parent refresh changes revision from 1 to 2 and the note vanishes. The record ids stay the same.~Người thử gõ ghi chú cạnh T2. Cha làm mới làm revision đổi từ 1 sang 2 và ghi chú biến mất. Id bản ghi giữ nguyên.',
['Keep one input per record with its id as accessible name. Keep the matching summary list.~Giữ một ô mỗi bản ghi, dùng id làm tên trợ năng. Giữ danh sách tóm tắt tương ứng.','Use the permanent id directly on Line so a future refresh can preserve the browser value.~Dùng trực tiếp id cố định trên Line để lần làm mới sau có thể giữ giá trị trình duyệt.'],
['Type “Vỡ” in T2.~Nhân viên gõ “Vỡ” vào ô T2.','The result is Vỡ.~Trình duyệt giữ chữ “Vỡ” trong ô đó.'],
'This page has no refresh button. Check the key in source and test typing in the existing inputs. Titles may change.~Trang này không có nút làm mới. Kiểm key trong mã và thử gõ ở ô có sẵn. Tiêu đề có thể đổi.',
['Locate the note before considering React state. The input has no value prop, so the browser stores the typed text on that element.~Tìm nơi giữ ghi chú trước khi xét state React. Ô không có prop value nên trình duyệt giữ chữ đã gõ trên phần tử đó.',
'Follow the reported refresh. Adding the revision to the key gives React no stable match for the previous row, even when the logical record is unchanged.~Theo lần làm mới đã báo. Thêm phiên bản vào khóa khiến React không ghép được dòng cũ dù bản ghi về mặt nghiệp vụ vẫn như trước.',
'Compare the two lists. The summary already uses the identifier that persists across new objects, so the editable rows can follow it.~So hai danh sách. Tóm tắt đã dùng định danh tồn tại qua các object mới nên dòng có thể gõ có thể làm tương tự.',
'Leave the input alone. Its label can change with the title while the same record keeps its identity through the id. A refresh can change labels without changing the underlying record or the identity of its input.~Giữ nguyên ô nhập. Nhãn có thể đổi theo tiêu đề trong khi cùng bản ghi giữ danh tính qua id. Khi làm mới, tên có thể đổi nhưng bản ghi và ô nhập tương ứng vẫn giữ danh tính.',
'Using the title works on the first screen. The hidden source check rejects it because a rename would still replace the input.~Dùng tiêu đề chạy được ở màn hình đầu. Ca kiểm mã ẩn từ chối cách này vì đổi tên vẫn thay ô nhập.',
'Store drafts separately by record id when notes must survive leaving the page. Stable keys cover a refresh of the same mounted list.~Lưu nháp riêng theo id khi ghi chú phải tồn tại sau khi rời trang. Khóa ổn định đủ cho lần render lại cùng danh sách đang gắn.'],
[list('ol li',['Gỗ','Đá']),prop('input[aria-label="T2"]','value','Vỡ',type('input[aria-label="T2"]','Vỡ')),hidden(source('<Line\\s+key=\\{item\\.id\\}'))])
]);
