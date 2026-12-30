import { reading } from './_doc.mjs';
import { legacy } from './_old.mjs';
import { task } from './_chung.mjs';
import { warm, read, ticket, moduleOf, text, prop, source, label, focus, click, type, hidden } from './_chung2.mjs';

export default moduleOf('rx-3-1-controlled', '5 4 16 12 19', 'EEMMH', [
warm('Live preview of a controlled input~Xem trước nội dung ô nhập có kiểm soát',`
import {useState} from 'react';
export default function LabelEditor() {
  const [title,setTitle] = useState('Kho');
  return <section>
    <label>Tên kệ<input value={title} onChange={e => setTitle(e.target.value)} /></label>
    <h2>{title || 'Chưa đặt'}</h2>
  </section>;
}`,['onChange={e => setTitle(e.target.value)}','readOnly','onChange={e => setTitle(e.target.value || "Kho")}'],
'A clerk previews a shelf label before printing. The field currently refuses edits and the heading stays fixed.~Thủ kho xem nhãn kệ trước khi in. Ô nhập hiện từ chối sửa và tiêu đề đứng yên.',
['Keep the controlled input named Tên kệ. Show the typed text in h2 on each edit.~Giữ ô kiểm soát tên Tên kệ. Hiện chữ đã gõ trong h2 mỗi lần sửa.','Clearing the input must leave it empty and show Chưa đặt in the heading.~Xóa ô phải để ô rỗng và hiện Chưa đặt trong tiêu đề.'],
['Type Kệ gỗ.~Thủ kho gõ “Kệ gỗ” vào ô tên kệ.','The result is Kệ gỗ.~Tiêu đề đổi ngay thành “Kệ gỗ”.'],
['Look at the existing value prop. It tells React to display the current state in the input, so the browser cannot keep a separate edit.~Xem prop value có sẵn. Nó yêu cầu React hiện state hiện tại trong ô nên trình duyệt không thể giữ bản sửa riêng.',
'Connect the change handler to the actual input value. Each edit supplies the full string, including the empty string after deletion.~Nối hàm xử lý thay đổi với giá trị ô thật. Mỗi lần sửa truyền cả chuỗi, gồm chuỗi rỗng sau khi xóa.',
'Pass that raw string to the setter. The next render updates both the field and its preview using the same piece of state.~Đưa chuỗi thô vào hàm đặt. Lần vẽ sau cập nhật cả ô và bản xem trước từ cùng state.',
'Keep the fallback in the heading alone. This lets the clerk see a helpful placeholder while the field remains empty for new text. A controlled input receives its displayed text from the component after each change event.~Giữ chữ thay thế chỉ trong tiêu đề. Nhân viên thấy gợi ý hữu ích trong khi ô vẫn rỗng để gõ mới. Sau mỗi lần người dùng gõ, React lấy chữ trong state để cập nhật cả ô nhập lẫn tiêu đề xem trước.',
'Replacing empty text with Kho inside the handler blocks deletion. The hidden empty field check catches the old label returning.~Thay chữ rỗng bằng Kho trong hàm xử lý chặn xóa. Ca kiểm ẩn ô trống phát hiện nhãn cũ quay lại.',
'Use an uncontrolled field with defaultValue when the preview only needs to update on submit. This screen needs feedback on each edit.~Dùng ô không kiểm soát với defaultValue khi chỉ cần xem trước lúc gửi. Màn hình này cần phản hồi mỗi lần sửa.'],
[label('input'),text('h2','Kệ gỗ',type('input','Kệ gỗ')),hidden(prop('input','value','',type('input',''))),hidden(text('h2','Chưa đặt',type('input','')))]),

reading(read('Editing an input before its default changes~Sửa ô nhập trước khi giá trị mặc định đổi',`
function Note({ initial }) {
  return <input defaultValue={initial} />;
}
// Mount with initial="A", type B, then rerender
// the same component with initial="C" and the same key.`,
'A reviewer sees an old note after loading a different default. The clerk wants to keep the unsaved edit.~Người duyệt thấy ghi chú cũ sau khi nạp mặc định khác. Nhân viên muốn giữ bản sửa chưa lưu.',
'What is the input value immediately after the rerender?~Giá trị ô nhập ngay sau lần render lại là gì?',
['B~B','C because every prop change replaces the current text~C vì mỗi lần đổi prop thay chữ hiện tại','A because the original default always wins~A vì mặc định gốc luôn thắng','Empty because React unmounts the field~Rỗng vì React gỡ ô'],
['Read the input immediately after mounting.~Khi ô vừa xuất hiện, nhân viên thấy chữ A.','The result is A.~Kết quả hiển thị là A.'],
['Distinguish the initial value from the current value. The defaultValue prop provides the starting text for an uncontrolled input.~Phân biệt giá trị đầu với giá trị hiện tại. Prop defaultValue cung cấp chữ ban đầu cho ô không kiểm soát.',
'Typing B changes the live browser value. There is no controlled value prop to replace that text on the next render. The browser holds the live edit.~Gõ B đổi giá trị hiện tại của trình duyệt. Không có prop value kiểm soát để thay chữ đó ở lần render sau.',
'Check the identity of the element. Its type and key remain stable, so React keeps the existing input rather than mounting another one.~Kiểm danh tính phần tử. Loại và key ổn định nên React giữ ô sẵn có thay vì gắn ô khác.',
'The new default can affect a later form reset. The current edited value remains B immediately after the parent updates its props.~Mặc định mới có thể tác động lần đặt lại form sau. Giá trị đang sửa vẫn là B ngay sau khi cha cập nhật props.',
'Choosing C treats defaultValue as value. The hidden answer check expects the live edit, so relying on the new prop alone fails.~Chọn C là coi defaultValue như value. Ca kiểm ẩn đáp án mong đợi bản sửa hiện tại nên chỉ dựa vào prop mới sẽ trượt.',
'Use a controlled input if the parent must replace text immediately. Decide explicitly how to handle a dirty draft before overwriting it.~Dùng ô kiểm soát nếu cha phải thay chữ ngay. Quyết định rõ cách xử lý bản nháp đã sửa trước khi ghi đè.']),
`const input = {value:'on', checked:false};
[String(Boolean(input.value)), String(input.checked)].join(', ')`,"Which values describe the text and the checked state?~Hai giá trị nào mô tả chữ trong ô và trạng thái đánh dấu?",["true, false~true, false","false, false~false, false","true, true~true, true","false, true~false, true"],"A nonempty string converts to true. The checkbox can still be unchecked because checked is an independent boolean property.~Chuỗi có chữ chuyển thành true. Ô đánh dấu vẫn có thể đang bỏ chọn vì thuộc tính checked giữ một giá trị đúng sai riêng."),

task('b','Controlled input warning on first edit~Cảnh báo ô kiểm soát khi gõ chữ đầu',
legacy('Sổ mượn','Phiếu bàn giao','Ghi chú','Ghi rõ tình trạng đồ','Bản nháp tại quầy',`
function Note({value,onChange}) {
  return (
    <label>
      Mô tả
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </label>
  );
}

function Workspace() {
  const [note,setNote] = useState('');
  return (
    <>
      <Note value={note} onChange={setNote} />
      <p>{note || 'Chưa ghi'}</p>
      <button onClick={() => setNote('')}>
        Xóa
      </button>
    </>
  );
}`),
["useState('')",'useState()',"useState('Chưa ghi')"],
'A clerk reports a warning on the first letter. React 18 development mode says “A component is changing an uncontrolled input to be controlled.” The preview and the field must start empty.~Nhân viên báo cảnh báo khi gõ chữ đầu. React 18 bản phát triển báo “A component is changing an uncontrolled input to be controlled.” Bản xem trước và ô cần bắt đầu ở trạng thái chưa ghi.',
['Keep the input controlled from its first render. The field begins empty and the preview says Chưa ghi.~Giữ ô được kiểm soát từ lần render đầu. Ô bắt đầu rỗng và bản xem trước ghi Chưa ghi.','Typing mirrors the text. Xóa clears both the input and preview.~Gõ sẽ hiện chữ tương ứng. Xóa làm rỗng ô và đưa bản xem trước về trạng thái đầu.'],
['Type Trầy nhẹ then click Xóa.~Nhân viên gõ “Trầy nhẹ” rồi bấm “Xóa”.','The result is Empty input, Chưa ghi.~Ô nhập trở về trạng thái rỗng và bản xem trước ghi “Chưa ghi”.'],
'Change the initial note state only. Keep the fallback outside the input.~Chỉ đổi state note ban đầu. Giữ chữ thay thế bên ngoài ô.',
['Follow the first render into Note. Without an argument useState returns undefined, which leaves the browser in charge of the field.~Theo lần render đầu vào Note. Không có đối số, useState trả undefined khiến trình duyệt quản lý ô.',
'The first typed letter reaches the setter through onChange. React then supplies a string to value, switching the input into controlled mode.~Chữ đầu tới hàm đặt qua onChange. React sau đó đưa chuỗi vào value khiến ô chuyển sang chế độ kiểm soát.',
'Choose a string for the initial state. An empty string is still a value, so control stays with React from the beginning.~Chọn chuỗi cho state ban đầu. Chuỗi rỗng vẫn là giá trị nên React quản lý từ đầu.',
'Compare the initial value with the reset value. Both now give the same blank field, and the paragraph handles the missing note separately. The first keystroke and the reset must both preserve the same controlled input contract throughout the session.~So giá trị đầu với giá trị đặt lại. Cả hai giờ cho ô trống và đoạn văn xử lý ghi chú thiếu riêng. Trong cả hai lần gõ và xóa, React phải luôn nhận chuỗi ở prop value. Nhờ đó ô nhập giữ cùng chế độ kiểm soát.',
'Initializing with Chưa ghi puts placeholder text into the actual field. The hidden initial value check expects an empty string.~Khởi tạo bằng Chưa ghi đưa chữ gợi ý vào ô thật. Ca kiểm ẩn giá trị đầu mong đợi chuỗi rỗng.',
'Use value={note ?? ""} at the component boundary if the service may supply null. Here the local state can start with a string.~Dùng value={note ?? ""} ở ranh giới component nếu dịch vụ có thể gửi null. Ở đây state cục bộ có thể bắt đầu bằng chuỗi.'],
[text('section p','Trầy nhẹ',type('input','Trầy nhẹ')),prop('input','value','',type('input','Trầy nhẹ'),click('button')),hidden(prop('input','value','')),hidden(source("useState\\(\\s*['\"]{2}\\s*\\)"))]),

task('d','One handler for text and checkbox values~Một hàm xử lý ô chữ và ô đánh dấu',`
import {useState} from 'react';
export default function App() {
  const [draft,setDraft] = useState({code:'',sealed:false});
  function change(e) {
    const {name,value,checked,type} = e.target;
    setDraft(old => ({...old,[name]:type === 'checkbox' ? checked : value}));
  }
  return <main>
    <label>Mã<input name="code" value={draft.code} onChange={change} /></label>
    <label>Niêm phong<input type="checkbox" name="sealed" checked={draft.sealed} onChange={change} /></label>
    <p>{draft.code || 'Chưa mã'} · {draft.sealed ? 'Kín' : 'Mở'}</p>
  </main>;
}`,
["type === 'checkbox' ? checked : value",'checked','value'],
'A packing assistant needs one handler for two inputs. Changing the seal currently wipes the code or leaves the seal permanently on.~Nhân viên đóng gói cần một hàm cho hai ô. Đổi niêm phong hiện làm mất mã hoặc khiến dấu niêm phong luôn bật.',
['Keep one draft object and the shared change handler. Use a string for code and a boolean for sealed.~Giữ một object draft và hàm change chung. Dùng chuỗi cho code và boolean cho sealed.','Show the code or Chưa mã, then Kín when checked and Mở otherwise.~Hiện mã hoặc Chưa mã, rồi Kín khi đánh dấu và Mở khi bỏ dấu.'],
['Type G8 and check Niêm phong.~Nhân viên gõ G8 rồi đánh dấu “Niêm phong”.','The result is G8 · Kín.~Màn hình hiện “G8 · Kín”.'],
'Use the name of the edited input as the property key. Preserve the other value.~Dùng name của ô được sửa làm khóa thuộc tính. Giữ giá trị còn lại.',
['Read the two bindings in JSX. The text input uses value and the checkbox uses checked, which already indicate two different data types.~Đọc hai liên kết trong JSX. Ô chữ dùng value và ô đánh dấu dùng checked, cho thấy hai kiểu dữ liệu khác nhau.',
'Inspect the DOM event target. Its name selects the draft field and its type tells the handler how to read the new value.~Xem đích sự kiện DOM. Name chọn trường draft và type cho hàm biết cách đọc giá trị mới.',
'For a checkbox, checked is a boolean that changes with each click. The ordinary value property can stay equal to the string on.~Với ô đánh dấu, checked là boolean đổi mỗi lần bấm. Thuộc tính value thông thường có thể vẫn bằng chuỗi on.',
'Copy the old draft before replacing the selected key. The preview can then combine the latest code and the seal without losing either. The shared handler needs to preserve the box code even when the seal changes twice in succession.~Chép draft cũ trước khi thay khóa được chọn. Bản xem trước có thể ghép mã mới nhất và dấu niêm phong mà không mất bên nào. Khi nhân viên đánh dấu rồi bỏ dấu, mã kiện trong bản nháp phải giữ nguyên qua cả hai lần sửa.',
'Always reading value leaves the checkbox truthy after a second click. The hidden unseal check expects Mở and catches that error.~Luôn đọc value khiến ô vẫn đúng sau cú bấm hai. Ca kiểm ẩn bỏ dấu mong đợi Mở và bắt lỗi đó.',
'Use two explicit handlers when the inputs have unrelated validation. Shared handling works for these simple fields with matching names.~Dùng hai hàm riêng khi các ô có kiểm tra khác biệt. Hàm chung hợp với trường đơn giản có tên trùng khóa.'],
[label('input'),text('p','G8 · Kín',type('input','G8'),click('input',1)),hidden(text('p','G8 · Mở',type('input','G8'),click('input',1),click('input',1))),hidden(text('p','G8 · Kín',click('input',1),type('input','G8')))]),

task('f','Restoring input focus after a scan~Đưa tiêu điểm về ô nhập sau khi quét',`
import {useRef,useState} from 'react';
export default function App() {
  const input = useRef(null);
  const [code,setCode] = useState('');
  const [last,setLast] = useState('Chưa quét');
  function accept() {
    if (code) setLast(code);
    setCode('');
    input.current?.focus();
  }
  return <main>
    <input ref={input} aria-label="Mã kiện" value={code} onChange={e => setCode(e.target.value)} />
    <button onClick={accept}>Nhận</button>
    <p>{last}</p>
  </main>;
}`,
["setCode('');\n    input.current?.focus();","setCode('');","input.current?.focus();"],
'An operator scans a string of parcels. After accepting one code the next scan can land on the button instead of the field.~Nhân viên quét liên tiếp nhiều kiện. Sau khi nhận mã, lần quét kế có thể rơi vào nút thay vì ô nhập.',
['Nhận saves the latest nonempty code in the paragraph, clears the field and focuses it again.~Nhận lưu mã không rỗng mới nhất trong đoạn văn, xóa ô và đưa tiêu điểm về ô.','An empty click keeps the previous accepted code. Start with Chưa quét.~Bấm khi trống giữ mã đã nhận trước. Bắt đầu bằng Chưa quét.'],
['Type B7 and click Nhận.~Nhân viên gõ B7 và bấm “Nhận”.','The result is B7, empty field with focus.~Dòng kết quả hiện B7 và con trỏ trở về ô trống.'],
'Keep the ref attached to the input. Use state for displayed text.~Giữ ref gắn ô nhập. Dùng state cho chữ hiển thị.',
['Separate the scan in progress from the accepted code. Clearing code should leave last untouched so the operator can verify the previous parcel.~Tách lượt quét đang làm khỏi mã đã nhận. Xóa code phải giữ last để nhân viên kiểm lại kiện trước.',
'Use the current value before requesting a reset. The state update for last captures the code available during this click.~Dùng giá trị hiện tại trước khi yêu cầu đặt lại. Cập nhật last giữ mã có sẵn trong cú bấm này.',
'The ref points at the mounted input. Calling focus on that element sends the next keyboard input to the right place without changing text.~Ref trỏ ô nhập đã gắn. Gọi focus trên phần tử đưa lần gõ kế tới đúng nơi mà không đổi chữ.',
'Check a second click with no new scan. The guard keeps the accepted code, while the field still receives focus for the next parcel. The scanner can start the next parcel without requiring a separate click in the field.~Kiểm lần bấm hai khi chưa quét mới. Điều kiện giữ mã đã nhận, còn ô vẫn nhận tiêu điểm cho kiện kế. Nhân viên có thể quét kiện tiếp theo mà không cần bấm lại vào ô.',
'Focusing without clearing leaves B7 in the input. The hidden value check catches it even if the next scan would reach the correct field.~Đưa tiêu điểm mà không xóa để B7 trong ô. Ca kiểm ẩn giá trị bắt lỗi dù lượt quét sau sẽ tới đúng ô.',
'Use a form submit handler if scanners send Enter automatically. The desk here confirms each scan with an explicit button.~Dùng hàm gửi form nếu máy quét tự gửi Enter. Quầy này xác nhận mỗi lượt bằng nút riêng.'],
[text('p','B7',type('input','B7'),click('button'),click('button')),focus('input',click('button')),hidden(prop('input','value','',type('input','B7'),click('button')))],
ticket('What happens on an empty scan?~Quét rỗng thì sao?','Keep the last code and return focus.~Giữ mã cuối và đưa tiêu điểm về ô.',
['Kept the last accepted code visible.~Giữ mã đã nhận gần nhất.','Cleared the field after acceptance.~Xóa ô sau khi nhận.','Returned focus to the scanner input.~Đưa tiêu điểm về ô quét.','Checked an empty second click.~Kiểm lần bấm hai khi ô trống.']))
]);
