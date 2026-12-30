import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, interview, moduleOf, text, prop, label, click, key, type, hidden } from './_chung2.mjs';

export default moduleOf('rx-3-4-tieng-viet', '5 5 14 11 18', 'EEMMH', [
warm('Counting Vietnamese text after normalization~Đếm chữ tiếng Việt sau chuẩn hóa',`
import {useState} from 'react';
export default function Stamp() {
  const [raw,setRaw] = useState('');
  const printed = raw.normalize('NFC');
  return <main>
    <input aria-label="Chữ" value={raw} onChange={e => setRaw(e.target.value)} />
    <output>{printed.length}</output>
  </main>;
}`,["raw.normalize('NFC')",'raw',"raw.normalize('NFD')"],
'A label designer measures Vietnamese letters. A pasted letter with a separate accent uses two slots on the preview.~Người thiết kế nhãn đo chữ tiếng Việt. Một chữ dán vào có dấu tách riêng chiếm hai ô trên bản xem trước.',
['Count UTF-16 units after NFC normalization. Keep the original field text untouched.~Đếm đơn vị UTF-16 sau chuẩn hóa NFC. Giữ nguyên chữ trong ô.','Show the numeric count in output, including zero.~Hiện số đếm trong output, kể cả không.'],
['Paste a followed by a combining acute accent.~Người thiết kế dán chữ a kèm dấu sắc tổ hợp.','The result is 1.~Bộ đếm hiện 1.'],
['Inspect the representation of the pasted character. The base letter and combining mark can occupy two code units while appearing as one letter.~Xem cách biểu diễn chữ được dán. Chữ gốc và dấu tổ hợp có thể chiếm hai đơn vị mã dù trông như một chữ.',
'The preview counts JavaScript string units. It needs a consistent representation for equivalent spellings before it reads length.~Bản xem trước đếm đơn vị chuỗi JavaScript. Nó cần cách biểu diễn thống nhất cho chữ tương đương trước khi đọc length.',
'NFC combines the base and acute accent into á in this example. The normalized copy has one unit, while raw still keeps two. The two strings still look identical on screen.~NFC ghép chữ gốc và dấu sắc thành á trong ví dụ này. Bản chuẩn hóa có một đơn vị còn raw vẫn giữ hai.',
'Leave the setter alone. Changing the live field during composition can disturb a Vietnamese input method before the user commits a word. A visible character can occupy several units in a string before the program normalizes it for counting.~Giữ hàm đặt. Đổi ô đang gõ khi soạn có thể làm bộ gõ tiếng Việt sai trước khi người dùng chốt chữ. Trước khi chuẩn hóa, chương trình có thể đếm nhiều đơn vị mã cho một chữ mà người đọc chỉ nhìn thấy một lần.',
'Using NFD separates the marks again. The hidden pasted accent check expects one unit and catches the decomposed result.~Dùng NFD lại tách dấu. Ca kiểm ẩn dán dấu mong đợi một đơn vị và phát hiện kết quả tách.',
'Count visible graphemes when the design must handle complex emoji. The current rule explicitly counts units after normalization.~Đếm cụm ký tự nhìn thấy khi thiết kế cần xử lý emoji phức tạp. Luật hiện tại yêu cầu đếm đơn vị sau chuẩn hóa.'],
[text('output','0'),text('output','1',type('input','á')),hidden(text('output','1',type('input','a\u0301'))),hidden(prop('input','value','a\u0301',type('input','a\u0301')))]),

reading(read('Enter events during composition~Các lần nhấn Enter khi đang soạn chữ',`
function handle(e) {
  if (e.key !== 'Enter') return;
  if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return;
  save();
}
// Enter events in order
// isComposing true, keyCode 13
// isComposing false, keyCode 229
// isComposing false, keyCode 13`,
'A teammate reviews keyboard logs from a Vietnamese input method. The same key appears three times as a word is committed.~Đồng nghiệp đọc nhật ký phím từ bộ gõ tiếng Việt. Một phím xuất hiện ba lần khi chốt chữ.',
'Which events call save?~Sự kiện nào gọi save?',
['3~3','The second and third because the flag is false~Lần hai và ba vì cờ sai','All three because every key is Enter~Cả ba vì mọi phím đều là Enter','None because the first event blocks future calls~Không lần nào vì sự kiện đầu chặn các lần sau'],
['Read the first event alone.~Khi người dùng nhấn Enter để chốt chữ ở sự kiện đầu tiên, chương trình chưa lưu.','The result is No save.~Kết quả hiển thị là Không lưu.'],
['Treat the three rows as separate calls. Each starts with the same key check, and all three pass because the key is Enter.~Xem ba dòng là ba lần gọi riêng. Mỗi lần bắt đầu bằng kiểm phím và cả ba đều qua vì phím là Enter.',
'The first row reports active composition. Returning immediately leaves Enter available for the input method to finish the current word.~Dòng đầu báo đang soạn. Trả về ngay để bộ gõ dùng Enter chốt chữ hiện tại.',
'The second row clears the flag but supplies the fallback code 229. The logical OR still makes the guard true.~Dòng hai tắt cờ nhưng đưa mã dự phòng 229. Phép hoặc vẫn khiến điều kiện đúng.',
'The last row has neither signal. Execution reaches save once, using the word that has already been committed by the input method. The earlier returns affect only their own events.~Dòng cuối không có tín hiệu nào. Mã tới save một lần, dùng chữ mà bộ gõ đã chốt. Hai lần trả về trước chỉ ảnh hưởng sự kiện tương ứng.',
'Choosing the last two rows ignores the fallback code. The hidden answer check compares exactly which events would send data.~Chọn hai dòng cuối bỏ qua mã dự phòng. Ca kiểm ẩn đối chiếu chính xác sự kiện nào sẽ gửi dữ liệu.',
'Use a dedicated save button when a keyboard shortcut is unnecessary. The guard is useful when Enter also has a composition role.~Dùng nút lưu riêng khi không cần phím tắt. Điều kiện hữu ích khi Enter còn có vai trò soạn chữ.']),
`const raw = 'a\\u0301';
[raw.length, raw.normalize('NFC').length, raw.length].join(', ')`,"Which lengths are read in order?~Ba lần đọc độ dài cho kết quả gì?",["2, 1, 2~2, 1, 2","2, 1, 1~2, 1, 1","1, 1, 1~1, 1, 1","2, 2, 2~2, 2, 2"],"Normalization creates a new string. The original still contains a base letter and a combining accent after the call.~Hàm chuẩn hóa tạo chuỗi mới. Khi đọc lại chuỗi gốc, chương trình vẫn thấy chữ cái cơ sở và dấu sắc tổ hợp ở hai vị trí khác nhau."),

task('e','Station names in multiple writing systems~Tên trạm dùng nhiều hệ chữ',`
import {useState} from 'react';
export default function App() {
  const [name,setName] = useState('');
  const [saved,setSaved] = useState('');
  const clean = name.trim().normalize('NFC');
  const valid = /^[\\p{L}\\p{M} .'-]+$/u.test(clean) && clean.length <= 40;
  return <main>
    <label>Tên trạm<input value={name} onChange={e => setName(e.target.value)} /></label>
    <button disabled={!valid} onClick={() => setSaved(clean)}>Nhận</button>
    <p role="status">{saved || 'Chưa nhận'}</p>
  </main>;
}`,
["/^[\\p{L}\\p{M} .'-]+$/u.test(clean) && clean.length <= 40",'true','/^[a-zA-Z ]+$/.test(clean)'],
'A kiosk accepts a station name for a visitor badge. An ASCII-only rule rejects Vietnamese and other alphabets.~Quầy tự phục vụ nhận tên trạm để in thẻ khách. Quy tắc chỉ nhận ASCII từ chối tiếng Việt và các bảng chữ khác.',
['Keep the labelled field and show Chưa nhận initially. Accept letters, combining marks, spaces, periods, apostrophes and hyphens.~Giữ ô có nhãn và hiện Chưa nhận ban đầu. Nhận chữ cái, dấu tổ hợp, dấu cách, chấm, nháy đơn và gạch nối.','Trim and normalize before checking a length of 1 to 40 units. Disable Nhận on invalid text and announce the accepted text in status.~Cắt và chuẩn hóa trước khi kiểm độ dài từ 1 tới 40 đơn vị. Khóa Nhận khi sai và báo chữ đã nhận trong status.'],
['Type Đồi Gió and press Nhận.~Khách gõ “Đồi Gió” rồi bấm “Nhận”.','The result is Đồi Gió.~Quầy hiển thị đúng tên “Đồi Gió”.'],
'Do not change the live input. The kiosk accepts a limited set of punctuation for this label.~Không đổi ô đang gõ. Quầy cho phép một số dấu câu giới hạn trên nhãn.',
['Inspect the input and the preview separately. The field should reflect the user’s edit, while the accepted result follows a consistent spelling.~Xem ô nhập và bản xem trước riêng. Ô phản ánh lần sửa của người dùng, còn kết quả đã nhận theo chính tả thống nhất.',
'Use the supplied clean string for validation. Trimming removes outer whitespace and NFC combines equivalent sequences before the length check.~Dùng chuỗi clean đã cho để kiểm. Cắt bỏ khoảng trắng ngoài và NFC ghép chuỗi tương đương trước khi kiểm độ dài.',
'Read the Unicode pattern with its u flag. The letter and mark categories include accented text and letters from different alphabets.~Đọc mẫu Unicode có cờ u. Nhóm chữ cái và dấu bao gồm chữ có dấu và chữ từ nhiều bảng chữ.',
'The anchors constrain the whole label. The plus requires a character, and the length condition stops labels longer than the badge allows. A visitor can enter a long accented name without the input changing the text under the cursor.~Hai neo giới hạn toàn bộ nhãn. Dấu cộng mong đợi một ký tự và điều kiện độ dài chặn nhãn dài hơn mức thẻ cho phép. Khách có thể gõ tên trạm dài có dấu mà ô nhập vẫn giữ chữ họ đang sửa ngay tại vị trí con trỏ.',
'An ASCII pattern rejects Đồi Gió. The hidden accented name check expects the button to become available and save the full label.~Mẫu ASCII từ chối Đồi Gió. Ca kiểm ẩn tên có dấu mong đợi nút hoạt động và lưu đủ nhãn.',
'Use a server supplied set of station identifiers when only registered stations are allowed. This kiosk accepts free text under a display rule.~Dùng tập định danh trạm từ máy chủ khi chỉ nhận trạm đăng ký. Quầy này nhận chữ tự do theo quy tắc hiển thị.'],
[label('input'),prop('button','disabled',true,type('input','Khu 3')),hidden(text('p','Đồi Gió',type('input','Đồi Gió'),click('button'))),hidden(prop('button','disabled',true,type('input','A'.repeat(41))))]),

task('c','Equivalent Vietnamese spellings fail a lookup~Cùng chữ tiếng Việt nhưng tra cứu không khớp',`
import {useState} from 'react';
const signed = ['Bến Đỏ'];
export default function App() {
  const [name,setName] = useState('');
  const normalized = name.trim().normalize('NFC');
  const duplicate = signed.includes(normalized);
  return <main>
    <input aria-label="Điểm ký" value={name} onChange={e => setName(e.target.value)} />
    <p>{duplicate ? 'Đã ký' : 'Chưa ký'}</p>
  </main>;
}`,
['signed.includes(normalized)','signed.includes(name)','signed.includes(name.trim())'],
'A dispatcher pastes the same stop from a different keyboard. The system reports that the stop has not signed the log yet.~Điều phối viên dán cùng tên bến từ bàn phím khác. Hệ thống báo bến chưa ký sổ.',
['Compare against the saved NFC name after trimming and normalizing. Match case exactly.~So với tên NFC đã lưu sau khi cắt và chuẩn hóa. Khớp chính xác hoa thường.','Keep the original input while reporting Đã ký or Chưa ký.~Giữ đầu vào gốc khi báo Đã ký hoặc Chưa ký.'],
['Paste Bến Đỏ with surrounding spaces.~Nhân viên dán “Bến Đỏ” với khoảng trắng ở hai đầu.','The result is Đã ký.~Màn hình báo “Đã ký”.'],
'Keep one state value for the input. The supplied list contains names already normalized to NFC.~Giữ một state cho ô nhập. Danh sách sẵn có chứa tên đã chuẩn hóa NFC.',
['Inspect the signed list and the typed name. The saved entry uses composed letters, while the pasted input may contain separate marks.~Xem danh sách đã ký và tên nhập. Mục lưu dùng chữ dựng sẵn, còn đầu vào dán có thể chứa dấu riêng.',
'Find the existing normalized variable. It removes surrounding spaces and converts the spelling before the lookup takes place.~Tìm biến normalized sẵn có. Nó bỏ dấu cách xung quanh và chuyển cách biểu diễn trước khi tra.',
'The old lookup uses name directly. Array includes compares strings exactly, so visually identical text can fail when its units differ.~Tra cứu cũ dùng trực tiếp name. Includes của mảng so chuỗi chính xác nên chữ giống mắt nhìn có thể trượt khi đơn vị mã khác.',
'Use the prepared string only for the comparison. The original remains visible in the input, which avoids modifying text during composition. An equivalent spelling therefore matches without disturbing the current edit. The lookup should match equivalent Unicode representations without changing the case or spelling of the original text.~Chỉ dùng chuỗi đã chuẩn bị để so. Bản gốc vẫn hiện trong ô, tránh sửa chữ khi đang soạn. Khi hai cách biểu diễn Unicode tương đương, kết quả tra cứu phải giống nhau. Chữ hoa và chữ thường vẫn được phân biệt.',
'Trimming alone passes the space example. The hidden decomposed spelling still fails because its combining marks have not been normalized.~Chỉ bỏ khoảng trắng qua ví dụ dấu cách. Cách viết tổ hợp ẩn vẫn trượt vì dấu ghép chưa được chuẩn hóa.',
'Normalize stored names as well if the service accepts mixed representations. Here its contract already guarantees NFC storage.~Chuẩn hóa cả tên đã lưu nếu dịch vụ nhận nhiều dạng. Ở đây hợp đồng đã đảm bảo lưu NFC.'],
[text('p','Đã ký',type('input',' Bến Đỏ ')),text('p','Chưa ký',type('input','bến đỏ')),hidden(text('p','Đã ký',type('input','Bến Đỏ'.normalize('NFD')))),hidden(prop('input','value','Bến Đỏ'.normalize('NFD'),type('input','Bến Đỏ'.normalize('NFD'))))]),

task('h','Saving a label while the IME is composing~Lưu nhãn khi bộ gõ đang soạn chữ',`
import {useState} from 'react';

function canSave(event) {
  return event.key === 'Enter' && !event.isComposing && event.keyCode !== 229;
}
export default function App() {
  const [raw,setRaw] = useState('');
  const [saved,setSaved] = useState('');
  function handle(event) {
    if (canSave(event)) setSaved(raw.trim().normalize('NFC'));
  }
  return <main>
    <input aria-label="Tên" value={raw} onChange={e => setRaw(e.target.value)}
      onKeyDown={e => handle(e.nativeEvent)} />
    <button onClick={() => handle({key:'Enter',isComposing:true,keyCode:13})}>Đang soạn</button>
    <button onClick={() => handle({key:'Enter',isComposing:false,keyCode:229})}>Mã 229</button>
    <output>{saved || 'Chưa lưu'}</output>
  </main>;
}`,
["event.key === 'Enter' && !event.isComposing && event.keyCode !== 229","event.key === 'Enter'","event.key === 'Enter' && !event.isComposing"],
'An interviewer asks for Enter to save a label. A Vietnamese user presses Enter to commit an unfinished word and the label is saved too early.~Người phỏng vấn yêu cầu Enter để lưu nhãn. Người dùng Việt nhấn Enter chốt chữ chưa xong và nhãn bị lưu quá sớm.',
['First save the trimmed NFC text on plain Enter and ignore other keys.~Bước một lưu chữ đã cắt và chuẩn hóa NFC khi nhấn Enter thường, bỏ qua phím khác.','Then ignore Enter while isComposing is true or keyCode is 229. Keep the original text in the field.~Bước hai bỏ qua Enter khi isComposing đúng hoặc keyCode là 229. Giữ chữ gốc trong ô.'],
['Type Gió and press the Đang soạn simulation.~Người thử gõ “Gió” rồi bấm nút mô phỏng “Đang soạn”.','The result is Chưa lưu.~Kết quả vẫn ghi “Chưa lưu”.'],
'The two buttons supply test events, not a real input method. Keep both and the native keyboard path.~Hai nút cấp sự kiện thử, không phải bộ gõ thật. Giữ cả hai và đường phím gốc.',
['Read the two event sources. Keyboard input forwards the native event, while the buttons provide deterministic examples of composition signals.~Đọc hai nguồn sự kiện. Bàn phím chuyển sự kiện gốc, còn nút cung cấp ví dụ xác định về tín hiệu soạn.',
'Start with the Enter condition. Other keys belong to ordinary editing and should never commit the current draft.~Bắt đầu với điều kiện Enter. Phím khác thuộc thao tác sửa bình thường và không được chốt bản nháp.',
'Exclude active composition and the fallback key code independently. Either signal is enough to reserve this Enter for the input method.~Loại trạng thái đang soạn và mã dự phòng độc lập. Chỉ cần một tín hiệu là dành Enter này cho bộ gõ.',
'Only after the guard passes should the handler clean and save the text. That keeps the draft unchanged while the stored version is normalized. The simulation only tests the guard and does not reproduce a real keyboard session.~Chỉ sau khi qua điều kiện mới làm sạch và lưu chữ. Như vậy nháp giữ nguyên còn bản lưu được chuẩn hóa. Nút mô phỏng chỉ kiểm điều kiện chặn. Người thử vẫn cần gõ bằng bàn phím thật.',
'Checking only isComposing misses the fallback case. The hidden Mã 229 simulation expects Chưa lưu and detects the premature save.~Chỉ kiểm isComposing bỏ sót ca dự phòng. Mô phỏng Mã 229 ẩn mong đợi Chưa lưu và phát hiện lưu sớm.',
'Use a separate save button for interfaces where Enter edits multiline text. Here the shortcut is part of the stated contract.~Dùng nút lưu riêng khi Enter sửa chữ nhiều dòng. Ở đây phím tắt thuộc hợp đồng được nêu.'],
[text('output','Gió',type('input','Gió'),key('input','Enter')),text('output','Chưa lưu',type('input','Gió'),click('button')),hidden(text('output','Chưa lưu',type('input','Gió'),click('button',1))),hidden(text('output','Chưa lưu',type('input','Gió'),key('input','Escape')))],
interview('I would first implement the plain Enter shortcut and check that ordinary typing leaves the saved value alone. With Vietnamese input there is another meaning for Enter. It can finish a word that the input method is still composing. I would read the native keyboard event and skip saving when either composition signal is present. I would also keep the original draft untouched and normalize only when saving. The two simulated buttons let me test the guard without relying on a particular keyboard. I would then try the real input method on a device because a simulation cannot confirm the timing of the actual composition events.~Em sẽ làm phím tắt Enter thường trước và kiểm gõ chữ bình thường không tác động giá trị đã lưu. Với tiếng Việt, Enter còn có nghĩa khác. Nó có thể chốt chữ mà bộ gõ đang soạn. Em đọc sự kiện bàn phím gốc và bỏ qua lưu khi có một trong hai tín hiệu soạn. Em cũng giữ nguyên bản nháp và chỉ chuẩn hóa lúc lưu. Hai nút mô phỏng cho phép thử điều kiện mà không phụ thuộc bàn phím cụ thể. Sau đó em sẽ thử bộ gõ thật trên thiết bị vì mô phỏng không xác nhận được thời điểm sự kiện soạn thực tế.',
['Why use nativeEvent? It carries the browser flags.~Vì sao dùng nativeEvent? Nó chứa cờ trình duyệt.','Why keep the raw text? Composition needs it.~Vì sao giữ chữ thô? Bộ gõ cần nó.','How to verify timing? Try the actual input method.~Xác minh thời điểm thế nào? Thử bộ gõ thật.']))
]);
