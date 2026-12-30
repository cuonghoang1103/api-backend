import { interview, caseFile, topic, lesson, q, text, list, prop, count, hidden, click } from './_moi.mjs';

const edit = `export default function App(){
  const [units,setUnits]=React.useState(3);
  const [previous,setPrevious]=React.useState(null);
  const [error,setError]=React.useState(false);
  function reserve(){
    setPrevious(units);
    setUnits(units-1);
    setError(false);
  }
  function reject(){
    setUnits(previous);
    setPrevious(null);
    setError(true);
  }
  return <main>
    <p>Còn {units}</p>
    <button disabled={previous!==null || !units} onClick={reserve}>Giữ</button>
    <button disabled={previous===null} onClick={reject}>Từ chối</button>
    <button disabled={previous===null} onClick={()=>setPrevious(null)}>Nhận</button>
    {error && <p role="alert">Thử lại</p>}
    {previous!==null && <output>Đang gửi</output>}
  </main>;
}`;
export default lesson('rx-6-3-mutation','5 7 15 18 24','EEMMH',
'A repair desk reserves spare parts. The local controls simulate a write and a response, without importing TanStack Query.~Quầy sửa chữa giữ linh kiện. Các nút mô phỏng thao tác ghi và phản hồi cục bộ, vì máy chấm không có TanStack Query.',
topic('Optimistic changes and rollback~Cập nhật lạc quan và hoàn tác',
'A reviewer checks how a failed write changes inventory. The second test inspects which cached entries a prefix matches.~Người duyệt kiểm tác động của lần ghi thất bại lên tồn kho. Phép thử sau xem tiền tố khớp những mục nào.',
q("const before=5;\nlet shown=before-1;\nconst log=[shown];\nshown=before;\nlog.push(shown);\nlog.join(', ')",'In TanStack Query 5.103.2, onMutate can return a snapshot for onError. What counts does this model display?~Trong TanStack Query 5.103.2, onMutate có thể trả bản lưu cho onError. Mô hình này hiện hai số nào?','4, 5|5, 4|4, 4|5, 5','The optimistic update shows four immediately. Rolling back restores the snapshot of five.~Cập nhật lạc quan hiện ngay 4. Khi hoàn tác, chương trình khôi phục giá trị 5 đã giữ trước đó.'),
q("const keys=[['stock','A'],['stock','B'],['order','A']];\nkeys.filter(k=>k[0]==='stock').length",'With TanStack Query 5.103.2, how many entries would invalidateQueries match for queryKey ["stock"] without exact?~Trong TanStack Query 5.103.2, invalidateQueries với queryKey ["stock"] và không có exact khớp mấy mục?','2|1|3|0','Both stock keys match the prefix. The order key has a different first element.~Cả hai khóa stock đều khớp tiền tố. Khóa order có phần tử đầu khác.'),
'A mutation writes data to a service. An optimistic update shows the expected result before confirmation and needs a way to undo the change after rejection.~Mutation là thao tác ghi dữ liệu tới dịch vụ. Cập nhật lạc quan hiện kết quả dự kiến trước xác nhận và cần cách hoàn tác khi máy chủ từ chối.',
'The rollback concerns the single changed count. Invalidation can affect a wider group because a stock change may influence reports in several locations, while order entries need their own rule. An order key can share an identifier without sharing the resource category.~Việc hoàn tác chỉ liên quan số đếm vừa sửa. Một thay đổi tồn kho có thể làm nhiều báo cáo cần tải lại, còn mục đơn hàng cần quy tắc riêng.',
'Wait for a successful response before updating when the cost of an incorrect preview is high. A quick inventory preview can instead use a saved snapshot.~Nếu việc hiển thị sai có hậu quả lớn, bạn có thể đợi phản hồi thành công rồi mới cập nhật. Bản xem trước tồn kho có thể dùng bản lưu trước thao tác.'),
[
caseFile('a','Previewing a reserved unit~Xem trước số lượng sau khi giữ hàng',`
export default function App(){
  const [units,set]=React.useState(2);
  return <main>
    <button disabled={!units} onClick={()=>set(units-1)}>Giữ</button>
    <p>Còn {units}</p>
  </main>;
}`,['set(units-1)','set(units)','set(0)'],
'A clerk reserves a part. The stock label does not reflect the immediate change while the clerk is waiting for confirmation.~Nhân viên giữ một linh kiện. Nhãn tồn kho không đổi trong lúc chờ xác nhận.',
['Remove one available unit on each click. Keep the control disabled at zero.~Mỗi lần bấm, số lượng còn phải giảm một. Khi hết hàng, nút phải bị khóa.'],
['The clerk reserves the first unit.~Nhân viên bấm “Giữ” lần đầu.','The label reads Còn 1.~Nhãn ghi “Còn 1”.'],
['Read the starting inventory and identify the single action that changes it. The preview begins with two units waiting for a reservation.~Bạn đọc tồn kho ban đầu và tìm thao tác duy nhất làm thay đổi nó. Bản xem trước bắt đầu với hai linh kiện có thể giữ.',
'Each click represents exactly one item. The same rule applies to the last available item when the quantity is already one.~Mỗi cú bấm tương ứng một món hàng. Khi chỉ còn một món, chương trình vẫn dùng cùng quy tắc.',
'Use the current quantity in the click handler and request a reduction by one. React renders the resulting number in the existing paragraph.~Bạn dùng số lượng hiện tại trong hàm xử lý rồi yêu cầu giảm một. React đưa số mới vào đoạn văn có sẵn.',
'At zero the disabled attribute prevents a further click. The visible quantity can therefore stay at zero instead of becoming a negative count.~Khi hết hàng, thuộc tính disabled chặn lần bấm tiếp. Số hiển thị vẫn ở 0 thay vì giảm thành số âm.',
'Setting zero directly removes both units on the first click. The hidden check verifies that one part is still available after the first action.~Nếu đặt thẳng về 0, lần đầu sẽ lấy cả hai món. Ca ẩn xác nhận còn một linh kiện sau thao tác đầu.',
'Use an updater when a batch can reserve several units in one handler. This warm-up has one action per click and no server response.~Nếu một hàm có thể giữ nhiều món cùng lúc, bạn dùng hàm cập nhật. Bài làm quen này chỉ có một thao tác mỗi lần bấm.'],
[text('p','Còn 2'),prop('button','disabled',true,click('button'),click('button')),hidden(text('p','Còn 1',click('button')))]),
caseFile('c','Restoring stock after a rejected reservation~Khôi phục tồn kho khi lượt giữ bị từ chối',edit,
['setUnits(previous);','setUnits(3);','setUnits(units);'],
'A technician confirms one reservation and then receives a rejection for another. The remaining count returns to the original stock instead of the last accepted count.~Kỹ thuật viên xác nhận lượt giữ đầu rồi bị từ chối ở lượt sau. Số lượng trở về tồn đầu ngày thay vì số đã xác nhận gần nhất.',
['Restore the quantity before the rejected attempt. Keep previous confirmations and enable another attempt.~Khi bị từ chối, bạn khôi phục số lượng trước lần thử đó. Giữ các lượt đã xác nhận và cho phép thử lại.','Keep the waiting text and error alert.~Giữ thông báo đang gửi và cảnh báo lỗi.'],
['The clerk confirms one unit and the next attempt fails.~Nhân viên giữ một món rồi bấm “Nhận”. Lần giữ tiếp theo bị từ chối.','Two units remain available.~Màn hình ghi “Còn 2”.'],
['Trace the first successful reservation. It changes the stock to two and releases the pending marker, so the next reservation begins with that smaller count.~Bạn theo dõi lượt giữ đầu thành công. Tồn kho giảm còn 2 và chương trình xóa dấu chờ. Lượt kế tiếp bắt đầu từ số lượng nhỏ hơn này.',
'The second attempt temporarily shows one. Rejection should undo that single change while keeping the earlier confirmed reservation in the inventory.~Lần thử thứ hai tạm hiện 1. Khi bị từ chối, chương trình chỉ cần đảo lần thay đổi này và giữ lượt đã xác nhận trước.',
'Read the previous value written by reserve. This snapshot records the actual stock immediately before each attempt, rather than the original starting stock.~Bạn đọc giá trị previous mà reserve ghi lại. Đây là số lượng thật ngay trước từng lượt, khác với số tồn lúc mở trang.',
'After restoring the count, release the marker and show the error. Another click can now start with the restored number and clear the previous alert.~Sau khi phục hồi số đếm, bạn bỏ dấu chờ và hiện lỗi. Khi bấm lại, chương trình dùng số đã phục hồi và xóa cảnh báo cũ.',
'Writing the current units leaves the optimistic decrease in place. The hidden two-attempt sequence catches the missing restoration.~Nếu ghi lại units hiện tại, số đã giảm vẫn giữ nguyên. Ca ẩn thử hai lần sẽ phát hiện chương trình chưa khôi phục tồn kho.',
'Use a scoped inverse operation when several updates overlap. This interface allows only one pending reservation, so a snapshot is sufficient.~Nếu nhiều lần ghi có thể chồng nhau, bạn dùng phép đảo cho từng lần. Giao diện này chỉ cho một lượt chờ nên bản lưu trước là đủ.'],
[text('output','Đang gửi',click('button')),text('[role="alert"]','Thử lại',click('button'),click('button',1)),hidden(text('p:first-child','Còn 2',click('button'),click('button',2),click('button'),click('button',1))),hidden(count('[role="alert"]',0,click('button'),click('button',1),click('button')))]),
caseFile('d','Invalidating related stock entries~Đánh dấu các mục tồn kho cần làm mới',`
function invalidate(keys){
  return keys.filter(k=>k[0]==='stock');
}
export default function App(){
  const [keys,setKeys]=React.useState([['stock','A'],['order','A'],['stock','B']]);
  const [stale,setStale]=React.useState([]);
  return <main>
    <button onClick={()=>setKeys([...keys,['stock','C']])}>Thêm C</button>
    <button onClick={()=>setStale(invalidate(keys))}>Làm mới</button>
    <ul>{stale.map(k=><li key={k.join('/')}>{k.join('/')}</li>)}</ul>
  </main>;
}`,["keys.filter(k=>k[0]==='stock')",'keys',"keys.filter(k=>k[1]==='A')"],
'A warehouse mutation makes stock reports stale. Refreshing orders at the same time wastes requests and distracts staff.~Một lần ghi làm báo cáo tồn kho hết hạn. Việc tải lại cả đơn hàng gây thêm yêu cầu không cần thiết.',
['Return only keys with stock as the first segment. Preserve the input order and include newly added stock entries.~Bạn chỉ trả các khóa có phần đầu là stock. Giữ thứ tự đầu vào và tính cả mục tồn kho mới thêm.'],
['The clerk adds C and requests a refresh.~Nhân viên bấm “Thêm C” rồi “Làm mới”.','The list includes stock/A, stock/B and stock/C.~Danh sách hiện stock/A, stock/B và stock/C.'],
['Inspect the key structure. Each entry has a resource category followed by an identifier, and A appears in two different categories.~Bạn xem cấu trúc khóa. Mỗi mục có loại tài nguyên rồi đến mã. Mã A xuất hiện trong hai loại khác nhau.',
'The refresh operation should select every current stock entry, including records that were added after the first render of the page.~Thao tác làm mới phải chọn mọi mục tồn kho hiện có, kể cả mục được thêm sau khi trang render lần đầu.',
'Filter the supplied keys by the category segment. The original list remains available, and the new array retains the order of matching entries.~Bạn lọc khóa theo phần loại tài nguyên. Danh sách gốc vẫn còn và mảng mới giữ thứ tự các mục khớp.',
'Adding C changes the source array. The refresh handler reads that new array when the user clicks, so no extra branch is needed for the new identifier.~Khi thêm C, mảng nguồn đổi. Hàm làm mới đọc mảng mới lúc người dùng bấm nên không cần thêm nhánh riêng cho mã mới.',
'Filtering by the second segment includes order A and misses stock B. The hidden addition check also expects stock C at the end.~Nếu lọc theo phần thứ hai, chương trình chọn cả order A và bỏ stock B. Ca ẩn thêm mục còn mong đợi stock C ở cuối.',
'Use a narrower full key for a mutation affecting just one warehouse. In this case a shared stock rule affects multiple entries.~Nếu thao tác chỉ ảnh hưởng một kho, bạn có thể dùng khóa đầy đủ. Quy tắc trong bài ảnh hưởng nhiều mục tồn kho.'],
[count('li',0),list('li',['stock/A','stock/B'],click('button',1)),hidden(list('li',['stock/A','stock/B','stock/C'],click('button'),click('button',1)))]),
caseFile('h','Preventing duplicate writes during a pending update~Chặn thao tác ghi trùng khi đang chờ',edit,
['disabled={previous!==null || !units}','disabled={!units}','disabled={previous!==null}'],
'A technician reserves a spare part twice while waiting. The second click overwrites the snapshot needed if the first request fails.~Kỹ thuật viên bấm giữ hai lần trong lúc chờ. Cú bấm thứ hai ghi đè bản lưu cần dùng nếu lượt đầu thất bại.',
['First block a second click during a pending write. Then add a stock limit and allow a new attempt after rejection.~Bước đầu, bạn chặn lần bấm thứ hai khi đang chờ ghi. Bước sau, bạn khóa nút khi hết hàng và cho phép thử lại sau khi bị từ chối.'],
['The technician clicks Giữ twice before a response.~Kỹ thuật viên bấm “Giữ” hai lần trước khi có phản hồi.','The count drops only once to Còn 2.~Tồn kho chỉ giảm một lần và ghi “Còn 2”.'],
['The previous count is null when idle.~Biến previous là null khi nghỉ.',
'Check both restrictions independently.~Bạn kiểm riêng hai giới hạn.',
'Combine the conditions on the button.~Bạn ghép hai điều kiện ở nút.',
'Rejection releases the lock. Success can leave zero stock.~Khi bị từ chối, nút mở lại. Nếu giữ món cuối thành công, nút vẫn khóa.',
'Checking only pending fails the hidden zero stock test.~Nếu chỉ xét trạng thái chờ, ca ẩn kiểm tồn kho bằng 0 sẽ trượt.',
'Use a ref for duplicate calls within one handler.~Bạn có thể dùng ref để chặn hai lần gọi trong cùng hàm.'],
[text('p:first-child','Còn 2',click('button'),click('button')),prop('button:nth-child(2)','disabled',false,click('button'),click('button',1)),hidden(prop('button:nth-child(2)','disabled',true,click('button'),click('button',2),click('button'),click('button',2),click('button'),click('button',2)))],
interview('I would first identify what the interface uses to mark a pending write. In this example the previous quantity doubles as that marker. A number means that the client is waiting for a reply. I would disable the reservation button during that interval so a second click cannot replace the snapshot. When the interviewer adds the stock limit, I would check the quantity separately. A successful reservation can leave zero units even after the request finishes. A rejection restores the previous count and lets the clerk try again. I would test both outcomes, then try two clicks before the response and verify that the quantity decreases only once.~Em sẽ tìm dấu hiệu cho biết yêu cầu đang chờ. Trong ví dụ này, số lượng trước khi giữ hàng cũng đóng vai trò đó. Nếu biến chứa một số, ứng dụng vẫn đang chờ phản hồi. Em sẽ khóa nút giữ để lần bấm tiếp theo không ghi đè bản lưu. Khi người phỏng vấn thêm giới hạn tồn kho, em kiểm tra số lượng riêng. Nếu giữ món cuối thành công thì kho hết hàng dù yêu cầu đã kết thúc. Khi bị từ chối, ứng dụng khôi phục số trước đó và cho phép thử lại. Em sẽ thử cả hai kết quả rồi bấm hai lần trước phản hồi để kiểm số lượng chỉ giảm một lần.',
['Why keep the earlier count? It supports rollback.~Vì sao giữ số cũ? Để hoàn tác.','What if the same handler runs twice? Use a ref guard.~Nếu hàm chạy hai lần? Dùng ref để chặn ngay.','What if two clients reserve the last unit? The service must enforce the limit.~Nếu hai máy cùng giữ món cuối? Máy chủ phải kiểm giới hạn.']))
]);
