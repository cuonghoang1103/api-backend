import { caseFile, topic, lesson, q, text, hidden, click, key } from './_moi.mjs';

const cache = `function keyFor(zone,page){
  return JSON.stringify(['stands',zone,page]);
}
export default function App(){
  const [zone,setZone]=React.useState('A');
  const [page,setPage]=React.useState(1);
  const [cache,setCache]=React.useState({});
  const key=keyFor(zone,page);
  function load(){
    setCache(old=>({...old,[key]:zone+' '+page}));
  }
  return <main>
    <button onClick={()=>setZone(zone==='A'?'B':'A')}>Đổi khu</button>
    <button onClick={()=>setPage(page===1?2:1)}>Đổi trang</button>
    <button onClick={load}>Nhận</button>
    <p>{cache[key] || 'Chưa có'}</p>
  </main>;
}`;
export default lesson('rx-6-2-tanstack','5 7 16 18 24','EEMMH',
'A transit page stores data by zone and page. The local cache illustrates query keys without loading TanStack Query into the web grader.~Trang giao thông lưu dữ liệu theo khu và trang. Bộ nhớ đệm cục bộ minh họa khóa truy vấn vì máy chấm web không nạp TanStack Query.',
topic('Query identity and freshness~Định danh truy vấn và độ mới',
'The reviewer compares two queries and checks whether a cached response is still fresh. Both examples use fixed inputs.~Người duyệt so hai truy vấn rồi kiểm độ mới của phản hồi đã lưu. Cả hai dùng dữ liệu cố định.',
q("const key=id=>['stands',id];\nconst a=key('1'), b=key(1);\nString(a[1]===b[1])",'In TanStack Query 5.103.2, would a query for numeric id 1 reuse data for the string id "1"?~Trong TanStack Query 5.103.2, truy vấn mã số 1 có dùng lại dữ liệu của mã chuỗi “1” không?','false|true|1|null','The ids have different types. A cache keyed by the full query must distinguish them.~Hai mã khác kiểu. Khi dùng khóa truy vấn đầy đủ, bộ nhớ đệm phải phân biệt hai mã.'),
q("const saved=10, now=45, staleTime=40;\nString(now-saved<staleTime)",'Is the stored response still fresh?~Phản hồi đã lưu còn mới không?','true|false|35|40','The age is 35 units. That is below the limit of 40, so the response is still fresh.~Dữ liệu đã lưu 35 đơn vị thời gian. Giá trị này thấp hơn ngưỡng 40 nên phản hồi vẫn còn mới.'),
'A query key identifies a particular answer. Freshness tells the client whether it should consider requesting newer data for that same key. Those are separate decisions.~Khóa truy vấn xác định một kết quả cụ thể. Độ mới cho biết ứng dụng có nên cân nhắc tải dữ liệu mới cho cùng khóa hay không. Đây là hai quyết định riêng.',
'Even a freshly cached response for the string identifier cannot answer a request for the numeric identifier. Checking the timestamp before the key would make the wrong record appear valid.~Dữ liệu mới của mã dạng chuỗi vẫn không trả lời được yêu cầu dùng mã dạng số. Nếu kiểm thời điểm trước khóa, bạn có thể coi nhầm bản ghi khác là hợp lệ.',
'Use a consistent id type at the API boundary. A stable key is easier to invalidate and makes it possible to reuse a cached response correctly.~Bạn thống nhất kiểu mã ở ranh giới API. Khóa ổn định giúp làm mới đúng mục và dùng lại phản hồi đã lưu.'),
[
caseFile('a','Building a query key for a station~Tạo khóa truy vấn theo bến',`
const keyFor = id => ['stands',id];
export default function App(){
  const [id,set]=React.useState('A');
  return <main>
    <button onClick={()=>set('B')}>Bến B</button>
    <output>{keyFor(id).join('/')}</output>
  </main>;
}`,["['stands',id]","['stands']","['stands','A']"],
'A station preview uses one address for every station. Switching to B still shows the first cache entry.~Bản xem trước dùng chung địa chỉ cho mọi bến. Khi chuyển sang B, màn hình vẫn hiện mục cũ.',
['Build a two-part query key from stands and the current station id. Show both parts separated by a slash.~Bạn tạo khóa gồm stands và mã bến hiện tại. Output hiện hai phần cách nhau bằng dấu gạch chéo.'],
['The clerk selects station B.~Nhân viên bấm “Bến B”.','The output reads stands/B.~Output hiện “stands/B”.'],
['Read the helper contract before looking at the button. The function receives the selected identifier and should return the full array of key parts.~Bạn đọc hợp đồng hàm trước khi xem nút. Hàm nhận mã đang chọn và phải trả đủ các phần của khóa trong một mảng.',
'The key should keep the same prefix on every screen so that related station requests can be grouped under a common category.~Khóa cần giữ cùng tiền tố để chương trình có thể gom các truy vấn bến liên quan vào một nhóm.',
'The first part identifies the resource, while the second part distinguishes the specific station. Both values are available before rendering the output.~Phần đầu xác định loại tài nguyên, phần sau phân biệt từng bến. Chương trình đã có cả hai giá trị trước khi hiện output.',
'When the state changes to B, the helper runs again. Joining the array with a slash simply gives the user a readable preview of its structure.~Khi state đổi thành B, hàm chạy lại. Nối mảng bằng dấu gạch chéo giúp người dùng nhìn rõ cấu trúc khóa.',
'Hardcoding A passes the original view but fails the hidden switch to B. Both stations would then use the same key.~Nếu ghi cố định A, ca đầu vẫn qua. Ca ẩn chuyển sang B phát hiện hai bến dùng chung khóa.',
'Add a page number after the identifier when a station has several independent pages of results. Here each station has only one record.~Nếu mỗi bến có nhiều trang kết quả, bạn có thể thêm số trang sau mã. Ở đây mỗi bến chỉ có một bản ghi.'],
[text('output','stands/A'),text('button','Bến B'),hidden(text('output','stands/B',click('button')))]),
caseFile('c','Page two displays data from page one~Trang hai hiện dữ liệu trang đầu',cache,
["JSON.stringify(['stands',zone,page])","JSON.stringify(['stands',zone])","JSON.stringify(['stands',page])"],
'A traveler loads the first page and selects the second. The previous results remain visible even before the second request finishes.~Khách tải trang đầu rồi chọn trang hai. Kết quả cũ vẫn hiện dù chưa nhận dữ liệu trang hai.',
['Cache each zone and page pair independently. Nhận stores the current sample result and unseen combinations show Chưa có.~Bạn lưu riêng từng cặp khu và trang. Nút “Nhận” lưu kết quả mẫu hiện tại. Cặp chưa nhận phải hiện “Chưa có”.'],
['The traveler loads A1 and changes page.~Khách bấm “Nhận” ở A1 rồi bấm “Đổi trang”.','The second page reads Chưa có.~Trang hai hiện “Chưa có”.'],
['Follow the key through both the lookup and the write. A single missing input changes the identity of the data in both operations.~Bạn theo dõi khóa ở cả nơi đọc lẫn nơi ghi. Chỉ cần thiếu một đầu vào, cả hai thao tác đều có thể chọn nhầm dữ liệu.',
'The original page must remain available when the traveler returns to it. An unseen combination should not look like a previously loaded one.~Trang đầu phải còn dữ liệu khi khách quay lại. Một cặp chưa tải không được hiện kết quả của cặp đã tải.',
'Include both changing inputs in the key. The cache update copies the earlier records and writes just the selected combination into its own entry.~Bạn đưa cả hai đầu vào có thể đổi vào khóa. Khi ghi, chương trình chép bản ghi trước và chỉ cập nhật mục của cặp hiện tại.',
'Test the independent dimensions separately. Changing the page must be enough to miss the cache, and changing only the zone must also change the lookup.~Bạn thử từng chiều riêng. Đổi số trang phải làm thay đổi mục tra cứu. Chỉ đổi khu vực cũng phải cho kết quả khác.',
'Leaving out the zone passes a page switch. The hidden zone switch catches that shortcut by looking for an unseen station on the same page.~Nếu bỏ khu vực, ca đổi trang vẫn qua. Ca ẩn đổi khu ở cùng số trang sẽ phát hiện kết quả cũ xuất hiện sai chỗ.',
'Use the array directly as a TanStack Query key. The local object needs a serialized property name, so this model uses JSON.stringify.~Trong TanStack Query, bạn dùng trực tiếp mảng làm khóa. Object cục bộ cần tên thuộc tính dạng chuỗi nên bài này dùng JSON.stringify.'],
[text('p','A 1',click('button',2)),text('p','Chưa có',click('button',2),click('button',1)),hidden(text('p','Chưa có',click('button',2),click('button'))),hidden(text('p','A 1',click('button',2),click('button',1),click('button',2),click('button',1)))]),
caseFile('d','Checking freshness at the exact expiry boundary~Kiểm độ mới ngay tại ngưỡng hết hạn',`
function fresh(saved,now,limit){
  return now-saved < limit;
}
export default function App(){
  const [now,setNow]=React.useState(10);
  const [saved,save]=React.useState(10);
  return <main>
    <button onClick={()=>setNow(now+5)}>Qua 5</button>
    <button onClick={()=>save(now)}>Làm mới</button>
    <p>{fresh(saved,now,10)?'Mới':'Cũ'}</p>
    <output>{now-saved}</output>
  </main>;
}`,['now-saved < limit','now < limit','now-saved <= limit'],
'A reviewer advances a simulated clock. The result stays fresh at the exact expiry time, so the page skips a necessary refresh.~Người duyệt tăng đồng hồ mô phỏng. Ngay tại ngưỡng hết hạn, ứng dụng vẫn báo dữ liệu mới nên bỏ qua lần làm mới cần thiết.',
['Data is fresh for ages below 10. Advancing by five changes the age and refreshing resets it to zero.~Dữ liệu còn mới khi tuổi nhỏ hơn 10. Nút “Qua 5” tăng tuổi thêm 5, còn “Làm mới” đưa tuổi về 0.'],
['The reviewer advances twice.~Người duyệt bấm “Qua 5” hai lần.','The display reports Cũ at age 10.~Màn hình báo “Cũ” khi tuổi bằng 10.'],
['Distinguish time of storage from elapsed age. The first record was saved at time ten, so the numeric clock itself is not the age.~Bạn phân biệt lúc lưu với khoảng thời gian đã trôi qua. Bản ghi được lưu lúc đồng hồ chỉ 10 nên số trên đồng hồ không phải tuổi dữ liệu.',
'The rule treats the boundary itself as stale. That detail determines the comparison that should be used after subtracting the two timestamps.~Quy tắc coi dữ liệu là cũ ngay tại ngưỡng. Chi tiết đó quyết định phép so sau khi trừ hai mốc thời gian.',
'Subtract the save time from the current time. The first advance produces five elapsed units, and the second reaches the limit of ten.~Bạn lấy thời điểm hiện tại trừ thời điểm lưu. Cú bấm đầu cho tuổi 5. Cú bấm thứ hai đưa tuổi đến ngưỡng 10.',
'Refreshing copies the current clock into saved. The next evaluation starts at zero without resetting the clock or changing the configured freshness limit.~Khi làm mới, chương trình chép thời điểm hiện tại vào saved. Tuổi trở về 0 mà không đặt lại đồng hồ hay sửa giới hạn.',
'A less-than-or-equal comparison passes the first advance but fails at ten. The hidden boundary check expects the older status at that exact point.~Nếu dùng nhỏ hơn hoặc bằng, ca đầu vẫn qua. Ca ẩn kiểm ngay tại 10 mong đợi trạng thái “Cũ”.',
'In TanStack Query configure staleTime for the desired freshness interval. A separate garbage collection policy controls removal of inactive cached entries.~Trong TanStack Query, bạn đặt staleTime theo khoảng dữ liệu còn mới. Quy tắc dọn bộ nhớ riêng quyết định khi nào bỏ mục không hoạt động.'],
[text('p','Mới',click('button')),text('output','0',click('button'),click('button',1)),hidden(text('p','Cũ',click('button'),click('button')))]),
caseFile('e','Keeping cached data visible during refresh~Giữ dữ liệu đã lưu khi làm mới',`
export default function App(){
  const [data,setData]=React.useState('');
  const [pending,setPending]=React.useState(true);
  return <main>
    <button onClick={()=>{setData('Bến A');setPending(false)}}>Nhận</button>
    <button onClick={()=>setPending(true)}>Làm mới</button>
    <button onClick={()=>setPending(false)}>Dừng</button>
    <h2>{data || 'Chưa có'}</h2>
    <p role="status">{pending?(data?'Đang cập nhật':'Đang tải'):'Nghỉ'}</p>
  </main>;
}`,["pending?(data?'Đang cập nhật':'Đang tải'):'Nghỉ'","pending?'Đang tải':'Nghỉ'","data?'Nghỉ':'Đang tải'"],
'A station board already has a name when a refresh begins. Staff mistake a background update for the first load.~Bảng bến đã có tên khi bắt đầu làm mới. Nhân viên tưởng ứng dụng đang tải lần đầu.',
['Show Đang tải before the first result. During refresh retain the name and announce Đang cập nhật. When idle show Nghỉ.~Trước khi nhận dữ liệu, ứng dụng báo “Đang tải”. Khi làm mới, giữ tên bến và báo “Đang cập nhật”. Khi nghỉ, hiện “Nghỉ”.'],
['The clerk receives data and requests a refresh.~Nhân viên bấm “Nhận” rồi “Làm mới”.','The heading stays Bến A and the status says Đang cập nhật.~Tiêu đề vẫn là “Bến A” và trạng thái ghi “Đang cập nhật”.'],
['Identify two independent facts. The name tells the reader whether data exists, while pending states whether a request is currently in progress.~Bạn xác định hai thông tin độc lập. Tên bến cho biết đã có dữ liệu chưa, còn pending cho biết yêu cầu đang chạy hay không.',
'The first load and a refresh both involve activity. The visible name distinguishes a background request from a wait for the initial result.~Cả tải lần đầu và làm mới đều có yêu cầu đang chạy. Tên bến giúp phân biệt lượt cập nhật nền với lúc chờ kết quả đầu tiên.',
'Choose the idle text first when pending is false. When it is true, inspect the current data to select the correct progress announcement.~Khi pending sai, bạn chọn thông báo nghỉ. Khi pending đúng, bạn xem dữ liệu hiện tại để chọn thông báo tiến độ phù hợp.',
'The heading does not depend on pending. Keeping it visible allows the dispatcher to read the cached station while waiting for a fresh response.~Tiêu đề không phụ thuộc pending. Nhân viên vẫn đọc được tên bến đã lưu trong lúc đợi phản hồi mới.',
'Using the presence of data alone reports Nghỉ during an update. The hidden background refresh check expects an active status beside the cached name.~Nếu chỉ xét có dữ liệu, chương trình báo “Nghỉ” khi đang cập nhật. Ca ẩn mong đợi thông báo đang hoạt động cạnh tên bến đã lưu.',
'Use status and fetchStatus from TanStack Query for the real service. These local controls isolate the same two dimensions without network scheduling.~Với dịch vụ thật, bạn dùng status và fetchStatus của TanStack Query. Các nút cục bộ giúp tách hai thông tin mà không cần chờ mạng.'],
[text('p','Đang tải'),text('p','Nghỉ',click('button')),hidden(text('p','Đang cập nhật',click('button'),click('button',1))),hidden(text('h2','Bến A',click('button'),click('button',1)))])
]);
