import { moduleOf, project, text, list, hidden, click } from './_moi.mjs';

export default moduleOf('rx-moc-5','46','H',[
project('Shared repair queue and per-ticket approval~Hàng sửa chữa dùng chung và duyệt từng phiếu',`
import {Desk,initial,reduce} from './lib/desk';
import {Queue} from './components/Queue';
import {Review} from './components/Review';

export default function App(){
  const [s,dispatch]=React.useReducer(reduce,initial);
  const [filter,setFilter]=React.useState('all');
  const query=new URLSearchParams();
  if(filter==='urgent') query.set('urgent','1');
  return (
    <Desk.Provider value={{s,dispatch}}>
      <main>
        <h1>Quầy sửa chữa</h1>
        <button onClick={()=>setFilter(filter==='all'?'urgent':'all')}>Đổi bộ lọc</button>
        <output>{query.toString() || 'Tất cả'}</output>
        <Queue urgent={filter==='urgent'} />
        <Review />
      </main>
    </Desk.Provider>
  );
}`,["query.set('urgent','1')","query.set('all','1')","query.set('urgent','0')"],
'A supervisor filters urgent tickets while a technician reviews a repair. The selection should survive filtering. An approval must never carry over to a different ticket.~Giám sát viên lọc phiếu gấp khi kỹ thuật viên đang duyệt sửa chữa. Lựa chọn phải còn sau khi lọc. Khi đổi phiếu, kết quả duyệt cũ phải biến mất.',
['Build the query preview from the urgent filter. Show urgent=1 and only A1 when it is active, otherwise show Tất cả and both tickets.~Bạn tạo chuỗi truy vấn từ bộ lọc. Khi bật, màn hình ghi “urgent=1” và chỉ hiện A1. Khi tắt, màn hình ghi “Tất cả” và hiện cả hai phiếu.',
'Use the shared context for ticket selection. The review panel must keep a selected ticket even if its row disappears from the filtered list.~Bạn dùng context chung cho lựa chọn phiếu. Bảng duyệt phải giữ phiếu đang chọn kể cả khi bộ lọc ẩn dòng đó.',
'In the reducer require inspection before approval. Selecting any ticket starts a fresh review. Preserve the filter when reviewing.~Trong reducer, bạn yêu cầu kiểm tra trước khi duyệt. Mỗi lần chọn phiếu, quy trình duyệt bắt đầu lại. Bộ lọc giữ nguyên khi nhân viên kiểm và duyệt.'],
['The technician selects B2, checks it and enables the filter.~Kỹ thuật viên chọn B2, bấm “Kiểm” rồi bật bộ lọc.','The queue shows A1 and the review still says B2 · Đã kiểm.~Danh sách chỉ hiện A1, còn bảng duyệt vẫn ghi “B2 · Đã kiểm”.'],
['Separate the visible subset of the queue from the selected identifier. The filter is local page state, while the two component branches use shared review data.~Bạn tách danh sách đang hiện khỏi mã phiếu được chọn. Bộ lọc thuộc trang, còn hai nhánh component dùng chung dữ liệu duyệt.',
'The queue only sends a choice. The reducer starts that ticket in the new stage and can reject a premature approval even when the button is pressed.~Danh sách chỉ gửi lựa chọn. Reducer đưa phiếu về trạng thái mới và có thể từ chối thao tác duyệt quá sớm dù người dùng bấm nút.',
'The review reads the shared object, so removing a row from the list does not remove the selection. The query string follows the filter alone.~Bảng duyệt đọc object chung nên việc ẩn một dòng không làm mất lựa chọn. Chuỗi truy vấn chỉ phụ thuộc vào bộ lọc.',
'Follow a switch from an approved ticket to a second one. The second identifier must appear with its own initial stage and need another inspection.~Bạn theo dõi lần chuyển từ phiếu đã duyệt sang phiếu khác. Phiếu mới phải hiện mã riêng và trạng thái ban đầu, chờ kiểm tra lại.',
'Using zero for the active filter fails the exact hidden query check. Keeping the previous approval would also fail the hidden ticket switch.~Nếu dùng 0 cho bộ lọc đang bật, ca ẩn kiểm chuỗi truy vấn sẽ trượt. Giữ kết quả duyệt trước cũng làm trượt ca đổi phiếu.',
'Move the filter to browser history in a full app that supports shared links. This sandbox only previews the query because its frame cannot change the address freely.~Trong ứng dụng thật có chia sẻ liên kết, bạn có thể đưa bộ lọc vào lịch sử trình duyệt. Bài này chỉ xem trước chuỗi truy vấn trong khung chấm.'],
[list('li',['A1','B2']),list('li',['A1'],click('button')),text('p','B2 · Đã kiểm',click('button',2),click('button',3),click('button')),hidden(text('output','urgent=1',click('button'))),hidden(text('p','B2 · Mới',click('button',1),click('button',3),click('button',4),click('button',2))),hidden(text('p','A1 · Mới',click('button',1),click('button',4)))],
{
'src/lib/desk.js':`import React from 'react';

export const Desk=React.createContext(null);
export const initial={id:'',stage:'Mới'};
export function reduce(s,action){
  if(action.type==='select'){
    return {id:action.id,stage:'Mới'};
  }
  if(!s.id) return s;
  if(action.type==='check'){
    return {...s,stage:'Đã kiểm'};
  }
  if(action.type==='approve' && s.stage==='Đã kiểm'){
    return {...s,stage:'Đã duyệt'};
  }
  return s;
}`,
'src/components/Queue.jsx':`import React from 'react';
import {Desk} from '../lib/desk';

const tickets=[{id:'A1',urgent:true},{id:'B2',urgent:false}];
export function Queue({urgent}){
  const {dispatch}=React.useContext(Desk);
  const visible=tickets.filter(t=>!urgent || t.urgent);
  return (
    <ol>
      {visible.map(t=>(
        <li key={t.id}>
          <button onClick={()=>dispatch({type:'select',id:t.id})}>
            {t.id}
          </button>
        </li>
      ))}
    </ol>
  );
}`,
'src/components/Review.jsx':`import React from 'react';
import {Desk} from '../lib/desk';

export function Review(){
  const {s,dispatch}=React.useContext(Desk);
  return (
    <section aria-label="Duyệt phiếu">
      <p>{s.id || 'Chưa chọn'} · {s.stage}</p>
      <button onClick={()=>dispatch({type:'check'})}>Kiểm</button>
      <button onClick={()=>dispatch({type:'approve'})}>Duyệt</button>
    </section>
  );
}`
},{startChanges:[['src/lib/desk.js',"id:action.id,stage:'Mới'","id:action.id,stage:s.stage"],['src/lib/desk.js'," && s.stage==='Đã kiểm'",''],['src/components/Queue.jsx','!urgent || t.urgent','true']]})
]);
