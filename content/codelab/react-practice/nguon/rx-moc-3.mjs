import { task } from './_chung.mjs';
import { moduleOf, text, attr, prop, count, label, click, type, submit, hidden } from './_chung2.mjs';

export default moduleOf('rx-moc-3', '48', 'H', [
task('project','Creating and editing a repair ticket~Tạo và sửa phiếu sửa chữa',`
import {useState} from 'react';

const blank = {device:'',code:''};
function validate(draft) {
  const device = draft.device.trim().normalize('NFC');
  const code = draft.code.trim();
  return {
    device,code,
    deviceError:device.length < 2 || device.length > 40 ? 'Tên từ 2 đến 40' : '',
    codeError:/^[A-Z][0-9]{2}$/.test(code) ? '' : 'Mã gồm một chữ hoa và hai số'
  };
}

function Field({name,label,value,error,onChange}) {
  return <div>
    <label>{label}<input name={name} value={value} onChange={onChange}
      aria-invalid={!!error} aria-describedby={error ? name+'-error' : undefined} /></label>
    {error && <p id={name+'-error'} role="alert">{error}</p>}
  </div>;
}

export default function App() {
  const [draft,setDraft] = useState(blank);
  const [tried,setTried] = useState(false);
  const [saved,setSaved] = useState(null);
  const result = validate(draft);
  function change(e) {
    const {name,value} = e.target;
    setDraft(old => ({...old,[name]:value}));
  }
  function save(e) {
    e.preventDefault();
    setTried(true);
    if (result.codeError || result.deviceError) return;
    setSaved({code:result.code,device:result.device});
  }
  return <main>
    <h1>Tiếp nhận</h1>
    <form onSubmit={save}>
      <Field name="device" label="Thiết bị" value={draft.device}
        onChange={change} error={tried && result.deviceError} />
      <Field name="code" label="Mã phiếu" value={draft.code}
        onChange={change} error={tried && result.codeError} />
      <button>Lưu</button>
    </form>
    <button disabled={!saved} onClick={() => {
      setDraft(saved);
      setTried(false);
    }}>Nạp lại</button>
    <output>{saved ? saved.code+' · '+saved.device : 'Chưa lưu'}</output>
  </main>;
}`,
['if (result.codeError || result.deviceError) return;\n    setSaved({code:result.code,device:result.device});','setSaved(draft);','if (result.codeError || result.deviceError) return;\n    setSaved(draft);'],
'The repair desk needs a form to create a ticket and edit the last saved copy. A clerk must be able to recover the accepted data after a rejected edit. The service contract requires clean Vietnamese text and a short ticket code.~Quầy sửa chữa cần form tạo phiếu và sửa bản lưu gần nhất. Nhân viên phải khôi phục được dữ liệu đã nhận sau một lần sửa sai. Hợp đồng dịch vụ yêu cầu chữ Việt chuẩn hóa và mã phiếu ngắn.',
['Keep the two labelled fields. Validate after the first submit and on each subsequent edit using the supplied rules.~Giữ hai ô có nhãn. Kiểm sau lần gửi đầu và mỗi lần sửa sau bằng luật có sẵn.','Show each error beside its field and link it through aria-describedby. Reject invalid saves without losing the last successful result.~Hiện mỗi lỗi cạnh ô và nối qua aria-describedby. Từ chối lưu sai mà giữ kết quả thành công gần nhất.','On success show trimmed code, spaced dot and trimmed NFC device name. Nạp lại restores this saved copy and hides errors.~Khi thành công hiện mã đã cắt, dấu chấm giữa có cách và tên thiết bị đã cắt, chuẩn hóa NFC. Nạp lại khôi phục bản lưu và ẩn lỗi.'],
['Enter Quạt and F02, then submit.~Nhân viên nhập “Quạt” và mã F02 rồi bấm “Lưu”.','The result is F02 · Quạt.~Màn hình hiện “F02 · Quạt”.'],
'The local validator represents the service contract. Names need 2 to 40 units and codes need one uppercase ASCII letter followed by two digits.~Hàm kiểm cục bộ biểu diễn hợp đồng dịch vụ. Tên cần 2 đến 40 đơn vị và mã cần một chữ hoa ASCII theo sau bởi hai số.',
['Draw the two records on paper. Draft represents current typing, and saved is the last accepted copy that must survive later errors.~Vẽ hai bản ghi lên giấy. Draft biểu diễn chữ đang gõ, còn saved là bản nhận gần nhất phải tồn tại qua lỗi sau.',
'Trace each input through change. The input name selects a property and the spread preserves the other field when a clerk edits one.~Theo dõi từng ô qua change. Name chọn thuộc tính và dấu trải giữ trường còn lại khi nhân viên sửa một ô.',
'Read the validator output. It contains cleaned data and two independent errors. The attempted flag controls when the messages become visible.~Đọc đầu ra hàm kiểm. Nó chứa dữ liệu sạch và hai lỗi độc lập. Cờ đã thử điều khiển lúc thông báo hiện.',
'Guard the save before replacing the accepted copy. On success store the normalized fields, so restoring the saved copy also restores canonical text. Reloading a ticket should restore its saved values even when the user has made several invalid edits.~Chặn lưu trước khi thay bản đã nhận. Khi thành công lưu trường đã chuẩn hóa để nạp lại cũng khôi phục chữ chuẩn. Sau nhiều lần sửa sai, nút “Nạp lại” vẫn phải khôi phục đúng bản đã lưu.',
'Saving the raw draft after validation leaves spaces in the stored fields. The hidden restore check reads the exact input value and catches them.~Lưu nháp thô sau kiểm để lại khoảng trắng trong trường đã lưu. Ca kiểm ẩn nạp lại đọc đúng giá trị ô và bắt lỗi này.',
'Use a shared schema and a form library for a much larger editor with nested fields. The two local fields here have a small explicit contract.~Dùng schema chung và thư viện form khi trình sửa lớn hơn nhiều với trường lồng. Hai trường cục bộ ở đây có hợp đồng nhỏ và rõ.'],
[label('input'),count('[role="alert"]',0),count('[role="alert"]',2,submit),attr('input[name="device"]','aria-describedby','device-error',submit),text('output','F02 · Quạt',type('input','Quạt'),type('input','F02',1),submit),hidden(text('output','F02 · Quạt',type('input','Quạt'),type('input','F02',1),submit,type('input','x',1),submit)),hidden(prop('input[name="device"]','value','Quạt',type('input',' Qua\u0323t '),type('input',' F02 ',1),submit,type('input','x'),click('button',1))),hidden(count('[role="alert"]',0,type('input','Quạt'),type('input','F02',1),submit,type('input','x'),submit,click('button',1)))])
]);
