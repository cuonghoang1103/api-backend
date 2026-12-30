import { reading } from './_doc.mjs';
import { task } from './_chung.mjs';
import { warm, read, interview, moduleOf, text, prop, click, type, submit, hidden } from './_chung2.mjs';

import { lab } from "./_lab.mjs";

export default moduleOf('rx-3-2-react-hook-form', '4 5 15 10 16 32', 'EEMMMH', [
warm('Validating a crate code with spaces~Kiểm mã thùng có khoảng trắng ở hai đầu',`
import {useState} from 'react';
import {parseCode} from './code';
export default function App() {
  const [result,setResult] = useState('Chờ');
  return <main>
    <input aria-label="Mã" onChange={e => setResult(parseCode(e.target.value))} />
    <p>{result}</p>
  </main>;
}`,['raw.trim()','raw','raw.replaceAll(" ","")'],
'A technician pastes codes with spaces around them. The validation rule counts those spaces and accepts a one letter code.~Kỹ thuật viên dán mã có dấu cách hai đầu. Quy tắc kiểm đếm cả dấu cách và nhận mã một chữ.',
['In parseCode remove outer whitespace before checking the length. Preserve internal spaces.~Trong parseCode bỏ khoảng trắng hai đầu trước khi kiểm độ dài. Giữ khoảng trắng bên trong.','Show the cleaned code if it has at least two characters, otherwise Mã quá ngắn.~Hiện mã sạch nếu có ít nhất hai ký tự, ngược lại hiện Mã quá ngắn.'],
['Type “ A ” with a space on each side.~Kỹ thuật viên gõ chữ A với một dấu cách ở mỗi đầu.','The result is Mã quá ngắn.~Màn hình báo “Mã quá ngắn”.'],
['Trace the string from the input to parseCode. The function already owns the validation rule and can keep the cleanup beside it.~Theo dõi chuỗi từ ô đến parseCode. Hàm đã giữ quy tắc kiểm và có thể đặt bước làm sạch bên cạnh.',
'Read the raw length of the example. It includes two spaces, so checking length first would accept a code with one useful character.~Đọc độ dài thô của ví dụ. Nó gồm hai dấu cách nên kiểm độ dài trước sẽ nhận mã chỉ có một ký tự hữu ích.',
'Trim the outside of the string. The new string becomes the input for both the length condition and the successful result.~Bỏ khoảng trắng ngoài chuỗi. Chuỗi mới trở thành đầu vào cho cả điều kiện độ dài và kết quả thành công.',
'Leave the original input untouched. The operator can still see and edit the text, while the preview uses the cleaned value. A single space between two letters remains part of the valid code when the clerk saves it.~Giữ ô gốc. Nhân viên vẫn thấy và sửa chữ, còn bản xem trước dùng giá trị sạch. Nếu người dùng gõ hai chữ cách nhau bằng một dấu cách, quy tắc kiểm vẫn giữ nguyên dấu cách giữa hai chữ.',
'Removing every space also joins separate code parts. The hidden check expects A B with its internal separator and rejects AB.~Bỏ mọi dấu cách cũng nối hai phần mã. Ca kiểm ẩn mong đợi A B có dấu phân cách bên trong và từ chối AB.',
'Use a Zod string rule with trim before min in a project with Zod installed. The local function runs in this editor without packages.~Dùng luật chuỗi Zod với trim trước min ở dự án có Zod. Hàm cục bộ chạy trong trình soạn thảo này mà không cần gói.'],
[text('p','Mã quá ngắn',type('input',' A ')),text('p','AB',type('input',' AB ')),hidden(text('p','A B',type('input',' A B ')))],
{prompt:{
en:'<p>In a project with Zod, the equivalent chain is <code>z.string().trim().min(2)</code>. A schema is a set of input rules. This editor supplies the plain function instead.</p>',
vi:'<p>Trong dự án có Zod, chuỗi tương đương là <code>z.string().trim().min(2)</code>. Schema là tập quy tắc đầu vào. Trình soạn thảo này cung cấp hàm thường thay thế.</p>'
},file:'src/code.js',files:{'src/code.js':`export function parseCode(raw) {
  const code = raw.trim();
  return code.length >= 2 ? code : 'Mã quá ngắn';
}`},roles:{'src/code.js':'The string rule to edit.~Quy tắc chuỗi cần sửa.'}}),

reading(read('Validation after the first blur~Kiểm dữ liệu sau lần rời ô đầu',`
function run(){
  let touched = false;
  const check = value => touched && value.length < 3;
  const log = [check('AB')];
  touched = true; // blur
  log.push(check('AB'), check('ABC'));
  return log;
}
run().join(', ')`,
'A colleague models a React Hook Form field in plain JavaScript. The team wants to know when the first error appears and when it clears.~Đồng nghiệp mô phỏng một ô React Hook Form bằng JavaScript. Nhóm muốn biết lúc lỗi đầu hiện và lúc nó hết.',
'What does the log contain before blur, after blur and after the correction?~Nhật ký ghi gì trước khi rời ô, sau khi rời ô và sau khi sửa?',
['false, true, false~false, true, false','true, true, false~true, true, false','false, false, false~false, false, false','false, true, true~false, true, true'],
['Type AB without leaving the field.~Khi người dùng gõ AB nhưng chưa rời ô, form chưa báo lỗi.','The result is No error yet.~Kết quả hiển thị là Chưa có lỗi.'],
['Read mode before reading the rule. React Hook Form 7.53.0 uses onTouched to wait for the first blur, meaning the first time focus leaves.~Đọc mode trước luật. React Hook Form 7.53.0 dùng onTouched để đợi blur đầu, tức lần đầu tiêu điểm rời ô.',
'In this model the touched flag becomes true at the first blur. The check function reads it each time the user edits the value.~Trong mô hình này, biến touched chuyển thành true khi người dùng rời ô lần đầu. Hàm check đọc biến này mỗi lần người dùng sửa giá trị.',
'AB has two characters. The first blur triggers validation and the minimum length of three fails at that point.~AB có hai ký tự. Lần rời ô đầu kích hoạt kiểm và giới hạn tối thiểu ba ký tự trượt lúc đó.',
'After that first blur the field validates on changes. ABC has three characters and the length error clears as the user edits. The user can stay in the field.~Sau lần rời ô đầu, ô kiểm khi thay đổi. ABC có ba ký tự và lỗi độ dài hết lúc người dùng sửa.',
'Expecting an error on the first keystroke confuses onTouched with onChange. The hidden answer check distinguishes the two sequences.~Đợi lỗi ngay phím đầu là nhầm onTouched với onChange. Ca kiểm ẩn đáp án phân biệt hai chuỗi thao tác.',
'Use onSubmit if the user should see errors only after trying to save. The example uses onTouched for earlier feedback.~Dùng onSubmit nếu người dùng chỉ nên thấy lỗi sau khi thử lưu. Ví dụ dùng onTouched để phản hồi sớm hơn.']),
`const values = [' A ', ' B C ', '  '];
values.map(s => s.trim()).filter(s => s.length >= 2).join(', ')`,"Zod 3.23.8 applies trim before min in z.string().trim().min(2). Which input passes in this JavaScript model?~Zod 3.23.8 chạy trim trước min trong z.string().trim().min(2). Trong đoạn JavaScript mô phỏng, chuỗi nào đạt?",["B C~B C","A, B C~A, B C","BC~BC","A~A"],"With Zod 3.23.8 the order of the checks matters. The first and last values shrink below the minimum. The middle space survives, so the middle entry has three characters.~Trong Zod 3.23.8, thứ tự kiểm rất quan trọng. Giá trị thứ nhất và cuối đều ngắn hơn mức tối thiểu sau khi cắt. Dấu cách giữa hai chữ vẫn còn nên mục ở giữa có ba ký tự."),

task('g','Preview and save disagree on code length~Xem trước và lưu dùng hai giới hạn độ dài',`
import {useState} from 'react';

function validate(raw) {
  const value = raw.trim();
  return {value,error:value.length < 3 ? 'Tối thiểu 3' : ''};
}
export default function App() {
  const [raw,setRaw] = useState('');
  const [saved,setSaved] = useState('Chưa lưu');
  const result = validate(raw);
  function save() {
    if (!result.error) setSaved(result.value);
  }
  return <main>
    <input aria-label="Mã lô" value={raw} onChange={e => setRaw(e.target.value)} />
    <p role="status">{result.error || 'Hợp lệ'}</p>
    <button onClick={save}>Lưu</button>
    <output>{saved}</output>
  </main>;
}`,
['if (!result.error) setSaved(result.value);','if (raw.length >= 2) setSaved(raw);','if (!result.error) setSaved(raw);'],
'A colleague added a shorter check to save. The preview rejects a batch code but the button accepts it. The operator receives conflicting instructions.~Đồng nghiệp thêm luật ngắn hơn vào save. Bản xem trước từ chối mã lô nhưng nút lưu lại nhận. Nhân viên nhận hướng dẫn mâu thuẫn.',
['Keep validate as the only rule. Show its error or Hợp lệ while typing.~Giữ validate là luật duy nhất. Hiện lỗi của nó hoặc Hợp lệ khi gõ.','Lưu accepts only valid codes and displays the cleaned result. An invalid attempt preserves the previous saved code.~Lưu chỉ nhận mã hợp lệ và hiện kết quả đã làm sạch. Lần thử sai giữ mã đã lưu trước.'],
['Type AB and click Lưu.~Nhân viên gõ AB rồi bấm “Lưu”.','The result is Tối thiểu 3, Chưa lưu.~Form báo “Tối thiểu 3” và kết quả vẫn ghi “Chưa lưu”.'],
'Use the supplied local validator in place of an external schema library. Keep raw input unchanged.~Dùng hàm kiểm cục bộ có sẵn thay thư viện lược đồ ngoài. Giữ đầu vào thô.',
['Compare the two boundaries. The status message uses validate, but the old save handler uses a shorter raw length requirement.~So hai nơi. Thông báo trạng thái dùng validate nhưng hàm lưu cũ dùng mức độ dài thô ngắn hơn.',
'Read the shape of the validation result. Its error field describes the rule failure and value holds the trimmed output.~Đọc cấu trúc kết quả kiểm. Trường error mô tả lỗi quy tắc còn value giữ đầu ra đã bỏ khoảng trắng.',
'Use that same result in the save handler. If an error exists, skipping the setter leaves the last accepted code in place.~Dùng cùng kết quả đó trong hàm lưu. Nếu có lỗi, bỏ qua hàm đặt sẽ giữ mã đã nhận lần trước.',
'On success save the cleaned value. The input can still display spaces while the stored code is ready for a later request. The saved code should match the preview rule even when a user pastes text with spaces.~Khi thành công lưu giá trị sạch. Ô vẫn có thể hiện dấu cách trong khi mã lưu đã sẵn sàng cho yêu cầu sau. Khi nhân viên dán mã có dấu cách ở hai đầu, bản xem trước và thao tác lưu phải dùng cùng quy tắc kiểm.',
'Saving raw text after checking the error leaks outer spaces. The hidden check compares the saved label with the exact trimmed code.~Lưu chữ thô sau khi kiểm lỗi làm lọt dấu cách ngoài. Ca kiểm ẩn so nhãn đã lưu với đúng mã được cắt.',
'Use a shared Zod schema and a resolver in a project with React Hook Form. Both can derive the submitted value from one rule.~Dùng schema Zod chung và bộ nối trong dự án có React Hook Form. Cả hai có thể suy giá trị gửi từ một quy tắc.'],
[text('[role="status"]','Tối thiểu 3',type('input','AB')),text('output','Chưa lưu',type('input','AB'),click('button')),hidden(prop('output','value','ABC',type('input',' ABC '),click('button'),type('input','A'),click('button'))),hidden(prop('input','value',' ABC ',type('input',' ABC '),click('button')))],
{review:['Save the validated result, including its cleaned value.~Lưu kết quả đã kiểm cùng giá trị sạch.','Keep the validation but save the original string.~Giữ kiểm nhưng lưu chuỗi gốc.','Rename the button to make it easier to find.~Đổi tên nút để dễ tìm hơn.','Show every validation error only after submission.~Chỉ hiện mọi lỗi sau khi gửi.']}),

task('c','Validation errors before submission~Lỗi kiểm dữ liệu hiện trước khi gửi',`
import {useState} from 'react';
const errorFor = value => value.trim() ? '' : 'Thiếu mã';
export default function App() {
  const [value,setValue] = useState('');
  const [attempted,setAttempted] = useState(false);
  const error = attempted ? errorFor(value) : '';
  return <form onSubmit={e => {e.preventDefault(); setAttempted(true)}}>
    <label>Mã<input value={value} onChange={e => setValue(e.target.value)} /></label>
    <button>Kiểm</button>
    <p>{error || 'Sẵn sàng'}</p>
  </form>;
}`,
["attempted ? errorFor(value) : ''",'errorFor(value)',"attempted ? 'Thiếu mã' : ''"],
'A user sees a red error on a fresh form. After pressing Kiểm and correcting the field, the error should disappear immediately.~Người dùng thấy lỗi đỏ trên form mới. Sau khi bấm Kiểm rồi sửa ô, lỗi phải hết ngay.',
['Show Sẵn sàng before the first submission. After submission show Thiếu mã for empty or whitespace-only text.~Hiện Sẵn sàng trước lần gửi đầu. Sau gửi hiện Thiếu mã cho chữ rỗng hoặc chỉ có khoảng trắng.','After the first attempt, update the message on each edit. Keep the form on the page.~Sau lần thử đầu, cập nhật thông báo mỗi lần sửa. Giữ form trên trang.'],
['Submit an empty field, then type K.~Nhân viên gửi form trống và thấy “Thiếu mã”.','The result is Thiếu mã, then Sẵn sàng.~Khi họ gõ K, thông báo đổi thành “Sẵn sàng”.'],
'Use the existing attempted flag and errorFor. This is a local model of submit followed by change validation.~Dùng cờ attempted và errorFor sẵn có. Đây là mô hình cục bộ của kiểm khi gửi rồi khi đổi.',
['Distinguish whether a rule fails from whether the user should see it. An empty initial field fails the rule before any interaction.~Phân biệt luật có trượt với lúc người dùng cần thấy lỗi. Ô đầu rỗng trượt luật trước mọi tương tác.',
'Find the event that changes attempted. Submitting the form sets it to true and prevents the browser from reloading the page.~Tìm sự kiện đổi attempted. Gửi form đặt nó thành true và chặn trình duyệt tải lại trang.',
'Use that flag to gate the computed error. Before submission the expression returns an empty message even when the field has no text.~Dùng cờ để quyết định hiện lỗi tính được. Trước khi gửi, biểu thức trả thông báo rỗng dù ô chưa có chữ.',
'After submission, keep checking the latest value on every render. A correction clears the error, and deleting the code brings it back. The initial message describes the form before an attempt. After submission the current input determines what the user sees.~Sau gửi, tiếp tục kiểm giá trị mới nhất mỗi lần render. Sửa đúng làm hết lỗi, xóa mã khiến lỗi trở lại. Trước khi gửi, form chỉ báo đã sẵn sàng. Sau đó mỗi lần sửa ô đều có thể làm thông báo thay đổi.',
'A fixed error after submission ignores the correction. The hidden typing check expects Sẵn sàng when the user enters K.~Lỗi cố định sau gửi bỏ qua lần sửa. Ca kiểm ẩn gõ chữ mong đợi Sẵn sàng khi người dùng nhập K.',
'Use onTouched in React Hook Form when leaving the field should start validation. Here the first submit is the requested trigger.~Dùng onTouched trong React Hook Form khi rời ô phải bắt đầu kiểm. Ở đây lần gửi đầu là điểm kích hoạt được yêu cầu.'],
[text('p','Sẵn sàng'),text('p','Thiếu mã',submit),hidden(text('p','Sẵn sàng',submit,type('input','K'))),hidden(text('p','Thiếu mã',submit,type('input','K'),type('input',' ')))]),

task('h','Parsing quantities with strict input rules~Đọc số lượng theo quy tắc nhập chặt',`
import {useState} from 'react';

function parseUnits(raw) {
  const value = raw.trim();
  if (!/^[0-9]+$/.test(value)) return 'Sai số';
  const units = Number(value);
  return units >= 1 && units <= 8 ? 'Số hộp '+units : 'Sai số';
}
export default function App() {
  const [raw,setRaw] = useState('');
  return <main>
    <input aria-label="Số hộp" value={raw} onChange={e => setRaw(e.target.value)} />
    <p>{parseUnits(raw)}</p>
  </main>;
}`,
["if (!/^[0-9]+$/.test(value)) return 'Sai số';","if (!value) return 'Sai số';","if (Number.isNaN(Number(value))) return 'Sai số';"],
'An interviewer asks you to convert typed quantities for a packing slip. A customer then enters scientific notation that the service rejects.~Người phỏng vấn yêu cầu đổi số lượng gõ vào phiếu đóng hàng. Sau đó khách nhập dạng khoa học mà dịch vụ từ chối.',
['First convert input to a number and show Số hộp followed by the quantity from 1 to 8. Otherwise show Sai số.~Bước một đổi đầu vào thành số và hiện Số hộp kèm số lượng từ 1 đến 8. Ngoài khoảng hiện Sai số.','Then permit only ASCII digits after trimming. Accept leading zeros and reject fractions and exponential notation.~Bước hai chỉ cho chữ số ASCII sau khi bỏ khoảng trắng hai đầu. Nhận số không đầu, từ chối phân số và ký pháp số mũ.'],
['Type 03.~Nhân viên gõ 03.','The result is Số hộp 3.~Bản xem trước hiện “Số hộp 3”.'],
'Keep the raw input editable. Validate the string before converting it.~Giữ đầu vào thô để sửa. Kiểm chuỗi trước khi đổi số.',
['Separate the input format from the output range. The first requirement covers quantity while the second restricts how users may write it.~Tách định dạng đầu vào khỏi khoảng đầu ra. Yêu cầu đầu xét số lượng còn yêu cầu sau giới hạn cách viết.',
'Trim the text before checking its shape. The pattern requires at least one ASCII digit and covers the entire remaining string.~Bỏ khoảng trắng trước khi kiểm hình dạng. Mẫu mong đợi ít nhất một chữ số ASCII và bao cả chuỗi còn lại.',
'Convert only a matching string. Leading zeros disappear in the numeric output and the existing bounds reject zero and nine.~Chỉ đổi chuỗi khớp. Số không đầu biến mất ở đầu ra số và giới hạn sẵn có từ chối không và chín.',
'Compare 03 with 3e0. Both convert to three, but only the first represents the accepted decimal format for the packing service. A clerk can correct a partially typed number without losing the original string in the field.~So 03 với 3e0. Cả hai đổi thành ba nhưng chỉ dạng đầu đúng định dạng thập phân dịch vụ nhận. Nhân viên có thể sửa số nhập dở vì ô vẫn giữ nguyên chuỗi ban đầu.',
'Testing only for NaN accepts 3e0. The hidden scientific notation check expects Sai số and catches this gap.~Chỉ kiểm NaN nhận 3e0. Ca kiểm ẩn ký pháp khoa học mong đợi Sai số và phát hiện lỗ hổng.',
'Use a Zod string pattern followed by transform and numeric bounds when the project already shares schemas between client and server.~Dùng mẫu chuỗi Zod rồi transform và giới hạn số khi dự án đã dùng chung schema giữa máy khách và máy chủ.'],
[text('p','Số hộp 3',type('input','03')),text('p','Sai số',type('input','9')),hidden(text('p','Sai số',type('input','3e0'))),hidden(text('p','Sai số',type('input','2.5')))],
interview('I would ask the service team what a valid quantity looks like before converting the input. The first rule is a range, and I can check that after converting the string. The second rule changes the problem because different strings can represent the same number. I would trim the outer spaces and test the entire text for digits before conversion. That lets a clerk type leading zeros while keeping exponent notation out. I would keep the original text in the field and preview the numeric result separately. I would test zero, both limits and a fraction, then compare two spellings of three to show why the extra validation matters.~Em sẽ hỏi nhóm dịch vụ số lượng hợp lệ được viết thế nào trước khi đổi đầu vào. Quy tắc đầu là giới hạn khoảng, có thể kiểm sau khi đổi chuỗi. Quy tắc sau thay đổi bài toán vì nhiều chuỗi biểu diễn cùng một số. Em bỏ khoảng trắng ngoài và kiểm toàn bộ chữ chỉ gồm chữ số trước khi chuyển đổi. Như vậy nhân viên vẫn gõ được số không đầu, còn dạng số mũ bị loại. ',
['Why reject an empty string? Number would turn it into zero.~Vì sao từ chối chuỗi rỗng? Number sẽ đổi thành không.','Why keep raw text? Editing needs intermediate values.~Vì sao giữ chữ thô? Khi sửa cần giá trị trung gian.','Where else to validate? Repeat the contract on the server.~Kiểm ở đâu nữa? Kiểm lại hợp đồng trên máy chủ.'])),
lab()
]);
