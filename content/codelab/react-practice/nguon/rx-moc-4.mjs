import { moduleOf, project, text, prop, hidden, click, type, reload } from './_moi.mjs';

export default moduleOf('rx-moc-4','39','H',[
project('Persistent repair notes and tab titles~Lưu ghi chú sửa chữa và đồng bộ tiêu đề tab',`
import {useDraft} from './lib/useDraft';
import {Summary} from './components/Summary';
import {Editor} from './components/Editor';

export default function App(){
  const [code,setCode]=React.useState('A1');
  const [draft,setDraft]=useDraft(code);
  function change(value){
    setDraft(old=>({...old,[code]:value}));
  }
  const note=draft[code] ?? '';
  return (
    <main>
      <h1>Quầy sửa chữa</h1>
      <button onClick={()=>setCode('A1')}>Quạt</button>
      <button onClick={()=>setCode('B2')}>Đèn</button>
      <Editor code={code} value={note} onEdit={change} />
      <Summary code={code} note={note} />
    </main>
  );
}`,['[code]:value','A1:value','B2:value'],
'The technician moves between two repair tickets. Notes disappear on reload and the tab title still names the previous device. Staff need separate drafts for each ticket.~Kỹ thuật viên chuyển qua lại giữa hai phiếu sửa chữa. Ghi chú biến mất khi tải lại, còn tiêu đề tab vẫn ghi thiết bị trước. Nhân viên cần bản nháp riêng cho từng phiếu.',
['Store the latest note under its ticket code in a single drafts object. Switching tickets must preserve the previous draft.~Bạn lưu ghi chú mới nhất theo mã phiếu trong một object chung. Khi đổi phiếu, ứng dụng phải giữ bản nháp trước đó.',
'Restore drafts from localStorage after reload. Use the key repairs and preserve blank text after deletion.~Bạn khôi phục bản nháp từ khóa repairs trong localStorage sau khi tải lại. Nếu người dùng xóa hết chữ, bản nháp phải tiếp tục rỗng.',
'Update the title on each ticket change. Show the current code, character count and tab title in the summary after pressing Đọc tab.~Khi đổi phiếu, ứng dụng cập nhật tiêu đề tab. Dòng tóm tắt phải hiện mã, số ký tự và tiêu đề tab sau khi bấm “Đọc tab”.'],
['The technician types “Vỡ” on A1, switches to B2 and returns.~Kỹ thuật viên gõ “Vỡ” ở A1, chuyển sang B2 rồi quay lại.','A1 still contains “Vỡ” and the summary reports two characters.~Ô A1 vẫn chứa “Vỡ” và dòng tóm tắt báo hai ký tự.'],
['Start with the two ticket codes. Only the selection changes when the technician switches devices, while the object of drafts must survive that switch.~Bạn bắt đầu từ hai mã phiếu. Khi kỹ thuật viên đổi thiết bị, chỉ lựa chọn thay đổi. Object chứa các bản nháp phải còn nguyên.',
'Read the selected field from the object during rendering. Updating the current field on a copied object retains all other ticket notes for later use.~Bạn đọc trường đang chọn trong lúc render. Khi sửa, chương trình chép object rồi cập nhật trường hiện tại để giữ ghi chú của các phiếu khác.',
'The storage effect writes the new object after each edit. On reload the hook initializes from the stored JSON and the initial ticket displays its own saved text.~Effect lưu object mới sau mỗi lần sửa. Khi tải lại, hook khởi tạo từ JSON đã lưu và phiếu đầu hiện chữ của riêng nó.',
'The second effect follows the code alone. Changing the note should update the character count immediately without requiring another change of the browser title.~Effect thứ hai chỉ theo dõi mã phiếu. Khi nhân viên sửa ghi chú, số ký tự đổi ngay mà không cần cập nhật lại tiêu đề tab.',
'Writing every note under B2 loses A1. The hidden round trip checks the restored input after editing both tickets, including a fresh mount after reload.~Nếu luôn ghi vào B2, chương trình làm mất A1. Ca ẩn sửa cả hai phiếu rồi quay lại kiểm ô nhập, kể cả sau khi tải lại trang.',
'Use separate storage keys for independent drafts when each ticket has its own lifetime. This small desk stores both together for a single shift.~Nếu từng phiếu có thời gian lưu khác nhau, bạn có thể dùng khóa riêng. Quầy này lưu chung cả hai phiếu trong một ca.'],
[text('p','A1 · 2 ký tự',type('input','Vỡ')),prop('input','value','',type('input','Mờ'),click('button',1)),hidden(prop('input','value','Vỡ',type('input','Vỡ'),click('button',1),type('input','Mờ'),click('button'))),hidden(prop('input','value','Vỡ',type('input','Vỡ'),reload)),hidden(text('output','Phiếu B2',click('button',1),click('button',2)))],
{
'src/lib/useDraft.js':`import React from 'react';

export function useDraft(code){
  const [draft,setDraft]=React.useState(()=>{
    const raw=localStorage.getItem('repairs');
    return raw ? JSON.parse(raw) : {};
  });
  React.useEffect(()=>{
    localStorage.setItem('repairs',JSON.stringify(draft));
  },[draft]);
  React.useEffect(()=>{
    const previous=document.title;
    document.title='Phiếu '+code;
    return ()=>{document.title=previous;};
  },[code]);
  return [draft,setDraft];
}`,
'src/components/Editor.jsx':`import React from 'react';

export function Editor({code,value,onEdit}){
  return (
    <section aria-label="Bản nháp">
      <h2>Phiếu {code}</h2>
      <label>
        Ghi chú
        <input value={value} onChange={e=>onEdit(e.target.value)} />
      </label>
    </section>
  );
}`,
'src/components/Summary.jsx':`import React from 'react';

export function Summary({code,note}){
  const [title,setTitle]=React.useState('');
  return (
    <aside aria-label="Tóm tắt">
      <p>{code} · {note.length} ký tự</p>
      <button onClick={()=>setTitle(document.title)}>Đọc tab</button>
      <output>{title}</output>
    </aside>
  );
}`
},{lead:'The editable field must follow the selected ticket code.~Trường cần cập nhật phụ thuộc mã phiếu đang chọn.',
startChanges:[['src/lib/useDraft.js',"localStorage.setItem('repairs',JSON.stringify(draft));",''],['src/lib/useDraft.js','[code]','[]'],['src/components/Summary.jsx','{note.length}','0']]})
]);
