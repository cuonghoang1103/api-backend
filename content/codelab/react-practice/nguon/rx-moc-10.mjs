import {stage,appFile as app} from './_cuoi.mjs';

export default stage('rx-moc-10',65,{
title:'Resume a multi-step booking draft after a reload~Tiếp tục đặt lịch nhiều bước từ bản nháp sau khi tải lại',
story:'A patient chooses a day and enters a contact name. Reloading the page loses the form, and moving to a different day can leave an unavailable time selected.~Khách chọn ngày rồi nhập tên liên hệ. Tải lại trang làm mất biểu mẫu. Khi đổi ngày, khách còn có thể giữ nhầm giờ đã hết.',
goals:[
'Validate the name before moving to the time step. Keep the name when stepping back.~Kiểm tên trước khi sang bước chọn giờ. Giữ tên khi quay lại.',
'Clear the time when the day changes. Require a valid slot before review.~Xóa giờ khi đổi ngày. Yêu cầu giờ hợp lệ trước khi xem lại.',
'Restore the draft for the current account after a reload. Ignore invalid storage data.~Khôi phục nháp của tài khoản hiện tại khi tải lại. Bỏ qua dữ liệu lưu sai.',
'Submit once, remove the draft and show confirmation. Keep the draft on a 409 conflict and return to slot selection.~Gửi một lần, xóa nháp rồi báo xác nhận. Khi gặp xung đột 409, giữ nháp và trở lại bước chọn giờ.'],
example:['A patient chooses 09:00 on Monday, then switches to Tuesday.~Khách chọn 09:00 thứ Hai rồi đổi sang thứ Ba.','The selected time clears. After a reload the same patient can choose 14:00 on Tuesday.~Giờ đã chọn bị xóa. Sau khi tải lại, khách đó có thể chọn 14:00 thứ Ba.'],
steps:[
'Start with the draft object in App. The day, time and step must agree when the user moves between screens or reopens the form.~Bạn xem object nháp trong App trước. Ngày, giờ và bước phải khớp khi khách chuyển màn hình hoặc mở lại biểu mẫu.',
'On the first render the storage reader returns the empty draft. Typing a name updates one field, and pressing Next advances the step only after trimming the input.~Lần render đầu hàm đọc kho trả nháp trống. Gõ tên cập nhật một trường. Bấm Tiếp chỉ chuyển bước sau khi bỏ khoảng trắng ngoài.',
'The Monday slot is valid until the day changes. Update the day and clear the time together so no render can save the old slot under the new day.~Giờ thứ Hai hợp lệ đến khi đổi ngày. Bạn đổi ngày và xóa giờ cùng lúc để không có lượt render nào lưu giờ cũ dưới ngày mới.',
'The storage effect writes the committed draft. A successful submission switches the screen to confirmation and removes the stored entry. A conflict keeps the name and asks for another slot.~Effect lưu bản nháp đã cập nhật. Gửi thành công chuyển sang xác nhận và xóa mục đã lưu. Khi xung đột, ứng dụng giữ tên và yêu cầu chọn giờ khác.',
'Using one storage key leaks names between accounts. Clearing storage in the click handler alone can also let the next effect recreate the draft.~Dùng chung khóa làm lộ tên giữa tài khoản. Chỉ xóa kho trong hàm bấm còn khiến effect sau tạo lại nháp.',
'For cross-device drafts, store the draft on the server with a version and an expiry date.~Nếu cần dùng nháp trên nhiều thiết bị, bạn lưu trên máy chủ kèm phiên bản và ngày hết hạn.'],
lead:'The day change and the submit handler both modify the same draft. Read them together to see which fields survive a conflict.~Hàm đổi ngày và hàm gửi cùng sửa một bản nháp. Bạn đọc cả hai để thấy trường nào còn sau xung đột.',
src:`import React from 'react';
import {read,slots} from './lib/draft.js';
import {BookingFields} from './components/BookingFields.jsx';

export default function App({account,save}){
  const key='booking:'+account;
  const [draft,set]=React.useState(()=>read(key));
  const [done,finish]=React.useState(false);
  const [conflict,warn]=React.useState(false);
  React.useEffect(()=>{
    if(done) localStorage.removeItem(key);
    else localStorage.setItem(key,JSON.stringify(draft));
  },[key,draft,done]);

  function update(fields){
    set(old=>({...old,...fields}));
  }
  function changeDay(day){
    update({day,time:''});
  }
  function submit(){
    if(save(draft)===409){
      warn(true);
      update({step:2,time:''});
    }else{
      finish(true);
    }
  }
  if(done) return <h1>Đã đặt</h1>;
  const {step,name,day,time}=draft;
  const valid=step===1 ? name.trim() : slots[day].includes(time);
  return <main>
    <h1>Bước {step}</h1>
    {conflict && <p role="alert">Chọn giờ khác</p>}
    <BookingFields draft={draft} update={update} changeDay={changeDay} />
    {step>1 && <button onClick={()=>update({step:step-1})}>Quay lại</button>}
    {step<3 ? <button disabled={!valid} onClick={()=>update({step:step+1})}>Tiếp</button>
      : <button onClick={submit}>Đặt</button>}
  </main>;
}`,
files:{
'src/lib/draft.js':`export const slots={'Thứ Hai':['09:00','10:00'],'Thứ Ba':['14:00','15:00']};
export function read(key){
  const blank={name:'',day:'Thứ Hai',time:'',step:1};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(!saved || typeof saved.name!=='string' || !Object.hasOwn(slots,saved.day)) return blank;
    if(![1,2,3].includes(saved.step) || (saved.step>1 && !saved.name.trim())) return blank;
    if(saved.time!=='' && !slots[saved.day].includes(saved.time)) return blank;
    if(saved.step===3 && !saved.time) return blank;
    return saved;
  }catch{
    return blank;
  }
}`,
'src/components/BookingFields.jsx':`import React from 'react';
import {slots} from '../lib/draft.js';

export function BookingFields({draft,update,changeDay}){
  const {step,name,day,time}=draft;
  if(step===1) return <label>Tên<input value={name} onChange={e=>update({name:e.target.value})} /></label>;
  if(step===3) return <p>{name} · {day} · {time}</p>;
  return <section>
    <label>Ngày<select value={day} onChange={e=>changeDay(e.target.value)}>
      {Object.keys(slots).map(d=><option key={d}>{d}</option>)}
    </select></label>
    <label>Giờ<select value={time} onChange={e=>update({time:e.target.value})}>
      <option value="">Chọn giờ</option>
      {slots[day].map(t=><option key={t}>{t}</option>)}
    </select></label>
  </section>;
}`},
test:`afterEach(()=>localStorage.clear());
test('resume and change day',async()=>{
  const u=user();
  const view=render(<App account="A" save={()=>200} />);
  expect(button('Tiếp').disabled).toBe(true);
  await u.type(screen.getByLabelText('Tên'),'Mai');
  await u.click(button('Tiếp'));
  await u.selectOptions(screen.getByLabelText('Giờ'),'09:00');
  await u.selectOptions(screen.getByLabelText('Ngày'),'Thứ Ba');
  expect(button('Tiếp').disabled).toBe(true);
  view.unmount();
  render(<App account="A" save={()=>200} />);
  expect(screen.getByLabelText('Ngày').value).toBe('Thứ Ba');
  await u.selectOptions(screen.getByLabelText('Giờ'),'14:00');
  await u.click(button('Tiếp'));
  expect(screen.getByText('Mai · Thứ Ba · 14:00')).toBeTruthy();
  await u.click(button('Đặt'));
  expect(screen.getByText('Đã đặt')).toBeTruthy();
  expect(localStorage.getItem('booking:A')).toBeNull();
});
test('conflict and account isolation',async()=>{
  localStorage.setItem('booking:A',JSON.stringify({name:'Linh',day:'Thứ Hai',time:'09:00',step:3}));
  const view=render(<App account="A" save={()=>409} />);
  await user().click(button('Đặt'));
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByLabelText('Giờ').value).toBe('');
  view.unmount();
  render(<App account="B" />);
  expect(screen.getByLabelText('Tên').value).toBe('');
});
test('broken storage',()=>{
  localStorage.setItem('booking:A','{');
  render(<App account="A" />);
  expect(screen.getByLabelText('Tên').value).toBe('');
});`,
change:[app,'update({day,time:\'\'});','update({day});','update({day,time:draft.time});'],
changes:[[app,'if(done) localStorage.removeItem(key);','if(done) return;','if(done) localStorage.removeItem(\'booking\');'],[app,'update({step:2,time:\'\'});','update({step:2});','update({step:1});']]
});
