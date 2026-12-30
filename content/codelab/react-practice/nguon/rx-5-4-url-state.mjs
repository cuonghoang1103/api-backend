import { ticket, caseFile, topic, lesson, q, text, list, count, source, hidden, click, type } from './_moi.mjs';

export default lesson('rx-5-4-url-state','5 7 13 16 25','EEMMH',
'A traveler shares a filtered link. The recipient needs the same controls and results on opening it.~Khách chia sẻ liên kết đã lọc. Người nhận cần thấy cùng lựa chọn và kết quả khi mở liên kết.',
topic('Reading missing and repeated URL parameters~Đọc tham số URL bị thiếu và lặp lại',
'A reviewer checks an incoming link. The query contains a repeated key and a missing key.~Người duyệt kiểm liên kết nhận được. Chuỗi truy vấn có một khóa lặp và một khóa bị thiếu.',
q("const p=new URLSearchParams('zone=A&zone=B');\np.get('zone')",'React Router 8.4.0 returns URLSearchParams from useSearchParams. If a link repeats zone, what does get return?~Trong React Router 8.4.0, useSearchParams trả URLSearchParams. Khi liên kết lặp zone, get trả gì?','A|B|A,B|null','The browser parser returns the first matching value. In React Router 8.4.0, use the setter to navigate with changed parameters. Reading every occurrence requires getAll.~Bộ đọc của trình duyệt lấy giá trị khớp đầu tiên. Trong React Router 8.4.0, bạn gọi hàm cập nhật để chuyển sang địa chỉ có tham số mới. Muốn đọc tất cả lần xuất hiện, bạn dùng getAll.'),
q("const p=new URLSearchParams('q=');\n[p.has('q'), p.has('page')].join(', ')",'Can the app tell an explicitly cleared search from a missing page parameter?~Ứng dụng phân biệt được từ tìm đã xóa với tham số trang bị thiếu không?','true, false|false, false|true, true|false, true','A present key with no text has the empty string. A missing key produces null.~Khóa có mặt nhưng thiếu chữ chứa chuỗi rỗng. Khóa vắng mặt trả về null.'),
'URLSearchParams provides an ordered collection of names and values. A shared link may contain duplicates or missing parameters even if the application normally writes one value per key.~URLSearchParams giữ danh sách tên và giá trị theo thứ tự. Liên kết chia sẻ có thể chứa khóa trùng hoặc thiếu dù ứng dụng thường chỉ ghi một giá trị cho mỗi khóa.',
'The first test returns a single value rather than a collection. In the second test, The has method distinguishes a present empty key from a missing key. Treating both values as missing would lose a choice the sender explicitly made.~Phép thử đầu trả một giá trị. Ở phép thử sau, Hàm has nhận ra khóa có mặt dù giá trị rỗng. Nếu coi cả hai đều thiếu, bạn sẽ bỏ mất lựa chọn mà người gửi đã ghi rõ.',
'Validate every parameter against the permitted values before using it in a filter. A missing or unknown zone can fall back to the full list.~Trước khi lọc, bạn kiểm mỗi tham số theo tập giá trị được phép. Nếu thiếu vùng hoặc vùng không hợp lệ, bạn có thể hiện toàn bộ danh sách.'),
[
caseFile('a','Reading a district from a shared link~Đọc khu vực từ liên kết chia sẻ',`
export default function App(){
  const query=new URLSearchParams('?zone=B&sort=asc');
  const zone=query.get('zone');
  return <p>Khu {zone}</p>;
}`,["query.get('zone')","query.get('sort')","query.get('area')"],
'A traveler opens a link with a district and a sort order. The heading shows the sort value instead of the district.~Khách mở liên kết chứa khu vực và thứ tự sắp xếp. Tiêu đề hiện thứ tự thay vì tên khu vực.',
['Read the zone parameter from the supplied query and show it after Khu.~Bạn đọc tham số zone từ chuỗi truy vấn có sẵn rồi hiện sau chữ “Khu”.'],
['The traveler opens the sample link.~Khách mở liên kết mẫu.','The line reads Khu B.~Dòng chữ ghi “Khu B”.'],
['Inspect both parameter names in the query. The key before the equals sign determines which value the URLSearchParams instance will return.~Bạn xem tên hai tham số. Tên đứng trước dấu bằng xác định giá trị mà URLSearchParams trả về.',
'The label should read the district even when the sort direction changes to a different value on another shared link.~Nhãn phải hiện khu vực kể cả khi khách nhận liên kết khác có hướng sắp xếp mới.',
'Read the parameter with get. It returns the string B for this key and ignores the second pair when looking up the district.~Bạn dùng get để đọc tham số. Với khóa này, hàm trả chuỗi B và bỏ qua cặp thứ hai khi tìm khu vực.',
'The paragraph supplies the prefix. Keeping the prefix out of the parameter value also lets another component use the raw district code for filtering.~Đoạn văn thêm tiền tố. Khi giữ mã gốc, component khác cũng có thể dùng mã đó để lọc dữ liệu.',
'Reading area returns null because that key is absent. The hidden check expects the district name after the prefix and catches the blank result.~Đọc area trả null vì khóa đó vắng mặt. Ca ẩn mong đợi tên khu sau tiền tố và phát hiện kết quả trống.',
'Use getAll for a multi-select filter. The current page accepts exactly one district and can use the first value from the link.~Với bộ lọc chọn nhiều khu, bạn dùng getAll. Trang hiện tại chỉ nhận một khu và có thể lấy giá trị đầu tiên.'],
[count('p',1),source('URLSearchParams'),hidden(text('p','Khu B'))]),
caseFile('c','An invalid district hides every result~Khu vực không hợp lệ làm mất mọi kết quả',`
function parse(raw){
  const zone=new URLSearchParams(raw).get('zone');
  return ['A','B'].includes(zone)?zone:'Tất cả';
}
export default function App(){
  const [url,set]=React.useState('?zone=A');
  const zone=parse(url);
  return <main>
    <input aria-label="Liên kết" value={url} onChange={e=>set(e.target.value)} />
    <h2>{zone}</h2>
    <ul>{['A','B'].filter(x=>zone==='Tất cả'||zone===x).map(x=><li key={x}>{x}</li>)}</ul>
  </main>;
}`,["['A','B'].includes(zone)?zone:'Tất cả'","zone","zone || 'Tất cả'"],
'A traveler pastes an old link containing district C. The list disappears even though the current map contains two districts.~Khách dán liên kết cũ chứa khu C. Danh sách biến mất dù bản đồ hiện có hai khu.',
['Accept only A and B. Missing or unknown values must show Tất cả and both districts.~Chỉ nhận A và B. Nếu thiếu giá trị hoặc mã lạ, màn hình phải ghi “Tất cả” và hiện cả hai khu.','Keep the pasted link editable and unchanged.~Ô nhập phải giữ nguyên liên kết đã dán và cho phép sửa.'],
['The traveler pastes ?zone=C.~Khách dán “?zone=C”.','The heading reads Tất cả and both districts appear.~Tiêu đề ghi “Tất cả” và danh sách hiện A, B.'],
['Start with the input string supplied by the visitor. It can contain keys and values outside the choices offered by the current interface.~Bạn bắt đầu từ chuỗi khách nhập. Liên kết có thể chứa tên và giá trị ngoài những lựa chọn hiện có trên giao diện.',
'The list already handles the all-district case. That branch needs one consistent value for missing, empty and unrecognized filters.~Danh sách đã có nhánh hiện mọi khu. Nhánh này cần một giá trị thống nhất khi thiếu khóa, chuỗi trống hoặc mã không được nhận.',
'Read the parameter, then compare it with the two supported codes. A valid code passes through and every other value selects the fallback.~Bạn đọc tham số rồi so với hai mã được hỗ trợ. Mã hợp lệ được giữ nguyên, còn mọi giá trị khác chuyển sang lựa chọn mặc định.',
'The resulting district drives both the heading and the list. Keeping the input unchanged lets the user inspect and repair the old link.~Khu vực đã xử lý điều khiển cả tiêu đề và danh sách. Khi ô giữ nguyên liên kết, người dùng có thể xem lại rồi sửa địa chỉ cũ.',
'Calling the fallback only for empty values allows C. The hidden outdated-link check expects both districts and catches the empty list.~Nếu chỉ dùng mặc định khi giá trị rỗng, C vẫn được nhận. Ca ẩn dùng liên kết cũ mong đợi cả hai khu và phát hiện danh sách trống.',
'Show a dedicated invalid-filter message if the product requires a warning. This map explicitly falls back to all available districts.~Nếu sản phẩm cần cảnh báo, bạn có thể hiện thông báo bộ lọc sai. Bản đồ này chọn hiện toàn bộ khu vực.'],
[list('li',['A']),list('li',['B'],type('input','?zone=B')),hidden(list('li',['A','B'],type('input','?zone=C'))),hidden(text('h2','Tất cả',type('input','?sort=up')))]),
caseFile('f','Preserving unrelated query parameters~Giữ tham số khác khi đổi bộ lọc',`
function changeZone(raw,zone){
  const next = new URLSearchParams(raw);
  next.set('zone',zone);
  return next.toString();
}
export default function App(){
  const [raw,set]=React.useState('zone=A&page=2');
  return <main>
    <button onClick={()=>set(changeZone(raw,'B'))}>Khu B</button>
    <button onClick={()=>set(changeZone(raw,'A'))}>Khu A</button>
    <output>{raw}</output>
  </main>;
}`,["next.set('zone',zone);","next.append('zone',zone);","next.delete('page'); next.set('zone',zone);"],
'A travel planner changes districts while keeping a page number. The shared link accumulates duplicate district parameters.~Người lập tuyến đổi khu nhưng muốn giữ số trang. Liên kết chia sẻ lại chứa nhiều tham số khu vực trùng nhau.',
['Update the existing zone in place within a fresh URLSearchParams instance. Keep page and preserve the parameter order.~Bạn tạo URLSearchParams mới rồi cập nhật zone tại vị trí hiện có. Giữ nguyên page và thứ tự tham số.'],
['The traveler chooses B and then A.~Khách chọn B rồi chọn lại A.','The final query is zone=A&page=2.~Chuỗi cuối cùng là “zone=A&page=2”.'],
['Trace the string from the output to the next click handler. Each click reads the result of the previous operation as its starting query.~Bạn theo dõi chuỗi từ màn hình vào hàm xử lý lần bấm tiếp theo. Mỗi lần bấm dùng kết quả trước đó làm truy vấn đầu vào.',
'The page number belongs to a separate control and should survive district changes in this particular application.~Số trang thuộc một nút điều khiển khác. Ứng dụng này yêu cầu giữ số trang dù khách đổi khu.',
'Construct a fresh collection from the original string. Replacing the named value keeps unrelated keys and removes repeated instances of that key.~Bạn tạo tập tham số mới từ chuỗi ban đầu. Thao tác thay giá trị theo tên giữ khóa khác và loại các lần lặp của chính khóa đó.',
'Serialize the result once. Another click starts with one zone and one page, so the query never grows with repeated choices.~Bạn chuyển kết quả thành chuỗi một lần. Cú bấm kế tiếp bắt đầu với một zone và một page nên chuỗi không dài thêm khi khách đổi qua lại.',
'Deleting page loses the existing pagination. The hidden return to A checks the complete query including the unchanged page value.~Nếu xóa page, chương trình mất số trang. Ca ẩn quay về A kiểm toàn bộ chuỗi, gồm cả số trang cần giữ.',
'Reset page when changing districts if the product wants to start from the first result. This ticket explicitly requests the existing page.~Nếu sản phẩm muốn trở về kết quả đầu tiên khi đổi khu, bạn có thể đặt lại page. Phiếu việc này yêu cầu giữ trang hiện tại.'],
[text('output','zone=A&page=2'),text('output','zone=B&page=2',click('button')),hidden(text('output','zone=A&page=2',click('button'),click('button',1)))],
ticket('Should switching districts reset page?~Khi đổi khu, số trang có trở về 1 không?','Keep the current page and all other parameters.~Giữ số trang hiện tại và mọi tham số khác.',
['Updated the district in the query string.~Cập nhật khu vực trong chuỗi truy vấn.','Preserved unrelated parameters.~Giữ nguyên các tham số khác.','Kept the existing order of keys.~Giữ thứ tự khóa ban đầu.','Checked consecutive changes in both directions.~Thử đổi khu liên tiếp theo cả hai chiều.'])),
caseFile('e','Restoring a filter with browser Back~Khôi phục bộ lọc khi quay lại',`
function read(raw){
  return new URLSearchParams(raw).get('zone') ?? 'A';
}
export default function App(){
  const [history,setHistory]=React.useState(['?zone=A']);
  const [zone,setZone]=React.useState('A');
  function choose(next){
    setHistory(old=>[...old,'?zone='+next]);
    setZone(next);
  }
  function back(){
    if(history.length===1)return;
    const previous=history.slice(0,-1);
    setHistory(previous);
    setZone(read(previous.at(-1)));
  }
  return <main>
    <button onClick={()=>choose('B')}>Khu B</button>
    <button onClick={()=>choose('C')}>Khu C</button>
    <button onClick={back}>Quay lại</button>
    <p role="status">Khu {zone}</p>
    <output>{history.at(-1)}</output>
  </main>;
}`,['setZone(read(previous.at(-1)));','','setZone("A");'],
'A tester uses a local history simulator. The address goes back but the selected district stays on the last page.~Người thử dùng bộ mô phỏng lịch sử cục bộ. Địa chỉ lùi lại nhưng khu đang chọn vẫn thuộc trang vừa rời.',
['Keep the selected district synchronized with the most recent history entry. Back removes one entry and cannot move before the initial page.~Khu đang chọn phải khớp mục lịch sử cuối. Nút “Quay lại” bỏ một mục và không được lùi qua trang đầu.'],
['The tester selects B, then C, then goes back.~Người thử chọn B, chọn C rồi bấm “Quay lại”.','The page reads Khu B and ?zone=B.~Trang hiện “Khu B” và “?zone=B”.'],
['Identify the two values that the interface displays. The output reads the last history entry and the paragraph reads a separate district state.~Bạn xác định hai giá trị hiển thị. Output đọc mục lịch sử cuối còn đoạn văn đọc state riêng của khu vực.',
'The previous list contains the entry the user should see after navigation, even when the last page was not the initial page.~Danh sách sau khi bỏ mục cuối chứa trang người dùng cần thấy sau khi quay lại. Trang đó có thể khác trang ban đầu.',
'The back handler already removes the final entry. Read its new last URL immediately rather than reading the old state from the current render.~Hàm back đã bỏ mục cuối. Bạn đọc địa chỉ cuối mới ngay từ mảng vừa tính thay vì đọc state cũ của lần render hiện tại.',
'Pass that address through the parser used by the page. Both the visible district and the address can now reflect the same navigation operation.~Bạn đưa địa chỉ mới qua hàm đọc tham số. Nhờ vậy khu vực hiển thị và địa chỉ cùng phản ánh một lần điều hướng.',
'Always returning to A works after one switch. The hidden two-page sequence expects B after one Back and exposes the fixed value.~Nếu luôn quay về A, ca đổi một lần sẽ qua. Ca ẩn đi qua hai trang mong đợi B sau một lần quay lại và phát hiện giá trị cố định.',
'In a real browser listen for popstate and read the new location. Here a local array makes the navigation sequence reproducible inside the sandbox.~Trên trình duyệt thật, bạn nghe popstate và đọc địa chỉ mới. Bài này dùng mảng cục bộ để tái hiện điều hướng trong khung chấm.'],
[text('output','?zone=B',click('button')),text('p','Khu A',click('button'),click('button',2)),hidden(text('p','Khu B',click('button'),click('button',1),click('button',2)))])
]);
