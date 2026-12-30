import { reading } from './_doc.mjs';
import { legacy } from './_old.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, moduleOf, text, list, prop, source, click, hidden } from './_chung2.mjs';

export default moduleOf('rx-2-1-use-state', '4 6 19 9 16', 'EEMEM', [
warm('Toggling map brightness~Chuyển độ sáng bản đồ',`
import { useState } from 'react';

export default function MapLight() {
  const [dim, setDim] = useState(false);
  return <section>
    <button onClick={() => setDim(!dim)}>Đổi sáng</button>
    <p>{dim ? 'Mờ' : 'Sáng'}</p>
  </section>;
}`,['setDim(!dim)','null','setDim(true)'],
'A night driver needs to dim a map and restore it later. The light switch currently does nothing.~Tài xế ban đêm cần làm mờ bản đồ rồi khôi phục. Nút đổi sáng hiện không hoạt động.',
['MapLight starts with Sáng. Each click on Đổi sáng must switch between Mờ and Sáng.~MapLight bắt đầu với Sáng. Mỗi lần bấm Đổi sáng phải chuyển qua lại giữa Mờ và Sáng.','Use the existing boolean state and keep the label fixed.~Dùng state boolean sẵn có và giữ nhãn nút cố định.'],
['Click once.~Tài xế bấm “Đổi sáng” một lần.','The result is Mờ.~Bản đồ chuyển từ “Sáng” sang “Mờ”.'],
['Locate the state pair. The first value describes the current screen, while the setter requests a new render with a different value.~Tìm cặp state. Giá trị đầu mô tả màn hình hiện tại, còn hàm đặt yêu cầu vẽ lại với giá trị khác.',
'Follow the initial false value through the conditional expression. The second branch shows Sáng before the driver touches the button.~Theo giá trị false ban đầu qua biểu thức điều kiện. Nhánh thứ hai hiện Sáng trước khi tài xế bấm nút.',
'At the first click the handler reads false and requests true. React renders again and the first branch now supplies Mờ.~Lúc bấm đầu tiên, hàm xử lý đọc false và yêu cầu true. React vẽ lại và nhánh đầu cho ra Mờ.',
'The next click uses the handler from the new render. Its current value is true, so negation restores the initial brightness. The button label itself remains constant throughout both changes. The driver can return to the starting state without reloading the map or changing any other controls.~Lần bấm sau dùng hàm từ lượt vẽ mới. Giá trị hiện tại là true nên phép phủ định khôi phục độ sáng ban đầu. Tài xế có thể khôi phục độ sáng ban đầu mà không cần tải lại bản đồ hoặc đổi các nút khác.',
'Setting true every time passes the first click. The hidden second click expects Sáng and catches the switch that only works once.~Luôn đặt true qua được lần bấm đầu. Ca kiểm ẩn bấm lần hai mong đợi Sáng và bắt nút chỉ hoạt động một lần.',
'Use a functional updater for several toggles in one handler. A single change per click can use this render’s value directly.~Dùng hàm cập nhật khi đảo nhiều lần trong một hàm xử lý. Một lần đổi mỗi cú bấm có thể đọc trực tiếp giá trị lần render này.'],
[text('p','Sáng'),text('p','Mờ',click('button')),hidden(text('p','Sáng',click('button'),click('button')))]),

reading(read('Stock updates queued in one click~Các cập nhật tồn kho trong một lần bấm',`
const [stock, setStock] = useState(8);
function adjust() {
  setStock(n => n - 3);
  setStock(stock + 1);
  setStock(n => n * 2);
}`,
'A reviewer checks a batch adjustment for spare parts. The displayed quantity surprises the operator after one click.~Người duyệt kiểm lệnh chỉnh hàng loạt linh kiện. Số lượng sau một lần bấm khiến nhân viên bất ngờ.',
'What is the stock after the three updates commit?~Tồn kho là bao nhiêu sau khi ba cập nhật được áp dụng?',
['18~18','12 because all three operations build on each other~12 vì cả ba phép nối tiếp nhau','16 because the last updater sees eight~16 vì hàm cuối thấy tám','9 because replacement cancels all updates~9 vì lệnh thay thế hủy mọi cập nhật'],
['Read stock before the click.~Trước khi bấm nút, nhân viên thấy số tồn kho là 8.','The result is 8.~Kết quả hiển thị là 8.'],
['Fix the snapshot for this handler at eight. The variable stock keeps that number throughout the synchronous function call.~Cố định ảnh chụp của hàm ở tám. Biến stock giữ số đó trong suốt lần gọi hàm đồng bộ.',
'Write out the queued instructions in order. The first subtracts three from the pending value, so the intermediate result becomes five.~Ghi các lệnh chờ theo thứ tự. Lệnh đầu trừ ba khỏi giá trị đang chờ nên kết quả trung gian thành năm.',
'The second instruction already contains the number nine, computed from the snapshot. It replaces the pending five with that number. The old result is now discarded entirely.~Lệnh thứ hai đã chứa số chín tính từ ảnh chụp. Nó thay số năm đang chờ bằng số đó.',
'The last instruction receives the replacement value. Multiplying nine by two gives eighteen for the next render of the inventory panel.~Lệnh cuối nhận giá trị thay thế. Nhân chín với hai cho mười tám ở lần render bảng kho tiếp theo.',
'Choosing twelve treats stock + 1 as an updater. The hidden preview catches that error because it expects the final quantity after replacement.~Chọn mười hai là coi stock + 1 như hàm cập nhật. Ca kiểm ẩn bắt lỗi vì mong đợi số lượng cuối sau khi thay thế.',
'Use three updater functions when each operation must depend on the previous result. That would give twelve under the alternate business rule.~Dùng ba hàm cập nhật khi mỗi phép phụ thuộc kết quả trước. Quy tắc nghiệp vụ khác đó sẽ cho mười hai.']),
`const start = 4;
const queue = [n => n + 3, () => start - 1, n => n + 2];
String(queue.reduce((n, update) => update(n), start))`,"What does the queue return?~Hàng đợi trả về số nào?",["5~5","8~8","9~9","3~3"],"The first update produces seven. The second uses the original four and replaces seven with three. The last adds two.~Cập nhật đầu cho ra 7. Hàm thứ hai đọc số 4 ban đầu rồi thay 7 bằng 3. Hàm cuối cộng thêm 2 vào kết quả đó."),

task('b','A two-crate transfer changes only one count~Chuyển hai thùng nhưng số tồn chỉ giảm một',
legacy('Đóng ca','Kiểm hàng còn lại','Chuyển thùng','Chuyển hai thùng mỗi lượt','Số liệu trong ca',`
function Quantity({ title, value }) {
  return (
    <p>
      {title} {value}
    </p>
  );
}

function Workspace() {
  const [left, setLeft] = useState(6);
  const [moved, setMoved] = useState(0);

  function transfer() {
    if (left < 2) return;
    console.log('left='+left);
    setLeft(n => n - 1);
    console.log('left='+left);
    setLeft(n => n - 1);
    setMoved(moved + 2);

  }

  return (
    <>
      <Quantity title="Còn" value={left} />
      <Quantity title="Đã chuyển" value={moved} />
      <button disabled={left < 2} onClick={transfer}>
        Chuyển
      </button>
    </>
  );
}`),
['setLeft(n => n - 1);','setLeft(left - 1);','setLeft(n => n - 2);'],
'The warehouse clerk says “One transfer moves two crates but only one leaves the count.” The debug console records “left=6” before each deduction. The first screen reads Còn 5, Đã chuyển 2. The two totals now exceed the starting stock.~Thủ kho báo “Một lượt chuyển hai thùng nhưng số còn chỉ giảm một.” Nhật ký gỡ lỗi ghi “left=6” trước mỗi phép trừ. Màn hình sau cú đầu ghi Còn 5, Đã chuyển 2. Hai số cộng lại vượt tồn đầu ca.',
['Fix only the two stock updates. The log still shows the snapshot. Each click moves exactly two crates and keeps the combined total at six.~Chỉ sửa hai lệnh cập nhật tồn. Nhật ký vẫn hiện ảnh chụp. Mỗi lần bấm chuyển đúng hai thùng và giữ tổng bằng sáu.','Disable Chuyển when fewer than two remain. Keep the handover text and both counters.~Khóa Chuyển khi còn dưới hai thùng. Giữ hướng dẫn và hai số đếm.'],
['Click Chuyển once.~Thủ kho bấm “Chuyển” một lần.','The result is Còn 4, Đã chuyển 2.~Bảng ghi “Còn 4” và “Đã chuyển 2”.'],
'Keep the two separate deductions for audit. Use functional updates and preserve the existing guard.~Giữ hai lần trừ riêng để đối soát. Dùng hàm cập nhật và giữ điều kiện chặn cũ.',
['Check the invariant first. The two displayed quantities represent the same six crates split between two places, so their sum must stay fixed.~Kiểm điều kiện bất biến trước. Hai số biểu diễn cùng sáu thùng ở hai nơi nên tổng phải cố định.',
'The faulty handler reads left as six twice. Both calls enqueue the replacement five, so React finishes with only one deduction.~Hàm lỗi đọc left bằng sáu hai lần. Hai lệnh đều xếp giá trị thay thế năm nên cuối cùng chỉ trừ một.',
'Let each queued function take its own pending number. The first receives six and returns five, then the second receives five and returns four.~Để mỗi hàm chờ nhận số đang chờ riêng. Hàm đầu nhận sáu trả năm, hàm sau nhận năm trả bốn.',
'The moved counter advances once by two. On the third click the stock reaches zero and the button becomes disabled. Both log entries still report six because the handler reads one snapshot throughout the click.~Bộ đếm đã chuyển tăng hai một lần. Cú bấm thứ ba đưa tồn về không và nút bị khóa. Cả hai dòng nhật ký vẫn ghi số 6 vì hàm xử lý đọc cùng một ảnh chụp state trong suốt cú bấm.',
'Subtracting two in each updater removes four crates at once. The first transfer check fails and the hidden third transfer cannot finish correctly.~Trừ hai ở mỗi hàm lấy đi bốn thùng một lượt. Kiểm lượt đầu trượt và lượt thứ ba ẩn không thể kết thúc đúng.',
'With a single business operation, one subtraction of two is simpler. The audit requirement here keeps the deductions separate.~Nếu chỉ có một thao tác nghiệp vụ, trừ hai một lần gọn hơn. Yêu cầu đối soát ở đây giữ hai lần trừ riêng.'],
[list('section p',['Còn 6','Đã chuyển 0']),list('section p',['Còn 4','Đã chuyển 2'],click('button')),hidden(list('section p',['Còn 0','Đã chuyển 6'],click('button'),click('button'),click('button'))),hidden(prop('button','disabled',true,click('button'),click('button'),click('button')))]),

task('c','Boarding zone label stays stale~Nhãn khu lên xe giữ giá trị cũ',`
import { useState } from 'react';

export default function App() {
  const [zone, setZone] = useState('A');
  const message = 'Khu ' + zone;
  function advance() {
    setZone(zone === 'A' ? 'B' : 'A');
  }
  return <main>
    <button onClick={advance}>Đổi khu</button>
    <p>{message}</p>
  </main>;
}`,
["const message = 'Khu ' + zone;","const [message, setMessage] = useState('Khu A');","const message = 'Khu ' + (zone === 'A' ? 'B' : 'A');"],
'A bus inspector clicks Đổi khu twice. The pass still says Khu A after the first click, so passengers wait at the old door.~Soát vé bấm Đổi khu hai lần. Sau cú đầu vé vẫn ghi Khu A nên khách chờ ở cửa cũ.',
['Keep zone as the only state. The pass must show Khu A initially and alternate on every click.~Giữ zone là state duy nhất. Vé phải hiện Khu A ban đầu rồi luân phiên sau mỗi cú bấm.','Keep the existing switch and the single paragraph.~Giữ nút đổi và một đoạn văn.'],
['Click Đổi khu once.~Nhân viên soát vé bấm “Đổi khu” một lần.','The result is Khu B.~Vé chuyển sang “Khu B”.'],
'Do not store a second copy of the zone label. The button must keep working after the first switch.~Không lưu bản sao thứ hai của nhãn khu. Nút phải tiếp tục hoạt động sau lần đổi đầu.',
['Follow the click into advance. It changes zone, but the old message has its own setter that never receives a new value.~Theo cú bấm vào advance. Hàm đổi zone nhưng message cũ có hàm đặt riêng không bao giờ nhận giá trị mới.',
'Compare the two values. The entire message is a fixed prefix followed by the current zone, so it contains no independent information.~So hai giá trị. Cả thông báo là tiền tố cố định nối khu hiện tại nên không chứa thông tin độc lập.',
'Compute the label during each render. When the first update reaches React, zone is B and the new paragraph reads Khu B.~Tính nhãn mỗi lần render. Khi cập nhật đầu tới React, zone là B và đoạn văn mới ghi Khu B.',
'Trace the return trip. The next handler reads B and requests A, so the label comes back without another setter. The visible zone is always the current one, so another click can safely reverse the previous choice.~Xét chuyến về. Hàm kế đọc B và yêu cầu A nên nhãn quay lại mà không cần hàm đặt khác. Nhãn luôn mô tả khu hiện tại. Khi nhân viên bấm lần nữa, hành khách thấy khu cũ trở lại.',
'Displaying the opposite zone anticipates the next click. The initial check reads Khu B instead of Khu A and the hidden return check fails.~Hiện khu đối diện là đoán trước lần bấm kế. Ca kiểm đầu đọc Khu B thay Khu A và kiểm ẩn quay về cũng trượt.',
'Store the label separately if staff can edit it independently. A fixed prefix can always be computed from the current selection.~Lưu riêng nhãn nếu nhân viên có thể sửa nó độc lập. Tiền tố cố định luôn tính được từ lựa chọn hiện tại.'],
[text('p','Khu A'),text('p','Khu B',click('button')),hidden(text('p','Khu A',click('button'),click('button'))),source('useState\\s*\\([\\s\\S]*useState\\s*\\(',true)]),

task('f','Undoing a single stamp~Hoàn tác một lần đóng dấu',`
import { useState } from 'react';

export default function App() {
  const [stamps, setStamps] = useState(0);
  return <main>
    <p>Đã đóng {stamps}</p>
    <button onClick={() => setStamps(n => n + 1)}>Đóng</button>
    <button disabled={stamps === 0} onClick={() => setStamps(n => n - 1)}>Hoàn tác</button>
  </main>;
}`,
['<button disabled={stamps === 0} onClick={() => setStamps(n => n - 1)}>Hoàn tác</button>','<button>Hoàn tác</button>','<button onClick={() => setStamps(0)}>Hoàn tác</button>'],
'An archivist requests an undo button for accidental stamps. A reset would lose the count for the entire batch.~Nhân viên lưu trữ muốn nút hoàn tác khi đóng dấu nhầm. Đặt lại sẽ mất số đếm cả lô.',
['Keep Đóng adding one. Hoàn tác removes one stamp per click and is disabled at zero.~Giữ Đóng cộng một. Hoàn tác bỏ một dấu mỗi lần bấm và bị khóa khi bằng không.','Show Đã đóng followed by the current count.~Hiện Đã đóng rồi số hiện tại.'],
['Click Đóng twice and Hoàn tác once.~Nhân viên bấm “Đóng” hai lần rồi bấm “Hoàn tác” một lần.','The result is Đã đóng 1.~Màn hình hiện “Đã đóng 1”.'],
'Use one count for both controls. Keep the stamp button first.~Dùng một số đếm cho cả hai nút. Giữ nút đóng dấu đầu tiên.',
['Ask what the archivist means by undo. The answer defines one inverse operation, which preserves every earlier stamp in the batch.~Hỏi nhân viên hoàn tác nghĩa là gì. Câu trả lời xác định một phép đảo, giữ mọi dấu trước đó trong lô.',
'Start at zero and read the requested button state. There is no stamp to undo, so the browser should disable the second button.~Bắt đầu từ không và đọc trạng thái nút cần có. Chưa có dấu để hoàn tác nên trình duyệt phải khóa nút thứ hai.',
'Use the same counter for both directions. The updater receives the pending count and removes one, leaving the existing increment untouched.~Dùng cùng bộ đếm cho hai chiều. Hàm cập nhật nhận số đang chờ và trừ một, giữ nguyên phép tăng cũ.',
'After removing the final stamp the condition becomes true again. The disabled button now protects the lower limit on the next click. Both buttons remain available while there are stamps to undo.~Sau khi bỏ dấu cuối, điều kiện lại đúng. Nút bị khóa bảo vệ giới hạn dưới ở cú bấm tiếp theo. Khi còn dấu để hoàn tác, nhân viên có thể dùng cả hai nút.',
'Resetting to zero looks correct after one stamp. The hidden two stamp case expects one remaining and exposes that shortcut.~Đặt về không trông đúng sau một dấu. Ca ẩn hai dấu mong đợi còn một và phát hiện cách làm tắt này.',
'Use a history array when stamps carry different data. A number is enough here because each stamp changes only the total.~Dùng mảng lịch sử khi dấu mang dữ liệu khác nhau. Một số đủ ở đây vì mỗi dấu chỉ đổi tổng.'],
[prop('button:last-child','disabled',true),text('p','Đã đóng 1',click('button')),hidden(text('p','Đã đóng 1',click('button'),click('button'),click('button:last-child')))],
ticket('Undo one stamp or clear the batch?~Bỏ một dấu hay xóa cả lô?','One stamp. Disable undo when empty.~Một dấu. Khóa hoàn tác khi trống.',
['Added Hoàn tác next to Đóng.~Thêm Hoàn tác cạnh Đóng.','Reused the current count.~Dùng lại số đếm hiện tại.','Disabled undo at zero.~Khóa hoàn tác ở số không.','Checked two stamps followed by one undo.~Thử hai dấu rồi hoàn tác một lần.']))
]);
