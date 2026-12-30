import {stage,router,appFile as app} from './_cuoi.mjs';

export default stage('rx-moc-13',65,{
title:'Filter 5,000 records and restore the URL on Back~Lọc 5.000 hồ sơ và khôi phục bộ lọc khi bấm Quay lại',
story:'The logistics team shares filtered parcel lists. A recipient opens the link and sees the full list, while a browser on the warehouse floor struggles to draw all 5,000 rows.~Nhóm vận chuyển chia sẻ danh sách kiện đã lọc. Người nhận mở liên kết lại thấy toàn bộ danh sách. Trình duyệt ở kho cũng chậm khi vẽ cả 5.000 dòng.',
goals:[
'Read the search term and page from the URL. Keep unrelated query parameters.~Đọc từ khóa và trang từ URL. Giữ những tham số khác.',
'Reset to page one on a new search and support Back. Match names without case sensitivity and keep accents.~Về trang đầu khi tìm mới và hỗ trợ Quay lại. Tìm tên không phân biệt hoa thường và giữ dấu.',
'Render at most 25 rows and clamp invalid pages. Show an empty message when nothing matches.~Hiện tối đa 25 dòng và giới hạn trang sai. Báo rỗng khi không có kết quả.',
'Use stable parcel IDs for keys and check direct links and history in the local suite.~Dùng mã kiện ổn định làm key và kiểm liên kết trực tiếp cùng lịch sử trong bộ kiểm cục bộ.'],
example:['The user opens ?q=Đỏ&page=2 and searches for Xanh.~Người dùng mở ?q=Đỏ&page=2 rồi tìm “Xanh”.','The first blue parcel appears. Back restores the second red page.~Kiện xanh đầu tiên hiện ra. Quay lại khôi phục trang đỏ thứ hai.'],
steps:[
'Read useSearchParams first. The URL already holds the selected term and page, so copying them into state would create two competing sources.~Bạn xem useSearchParams trước. URL đã giữ từ khóa và trang nên chép vào state sẽ tạo hai nguồn dễ lệch nhau.',
'The initial query selects the 2,500 red records. Page two skips 25 matches. The first visible record is 51 because red records have odd IDs.~Truy vấn đầu chọn 2.500 kiện đỏ. Trang hai bỏ qua 25 kết quả. Kiện đầu hiện là 51 vì các kiện đỏ có mã lẻ.',
'Submitting Xanh copies the existing parameters, replaces q and resets page in one navigation. React then renders the blue results from the new address.~Khi gửi “Xanh”, ứng dụng chép các tham số, thay q và đặt lại page trong một lần chuyển trang. React render kết quả xanh theo địa chỉ mới.',
'The Back button reopens the previous history entry. The keyed form restores its uncontrolled field when q changes. Filtering happens before slicing so matches on later rows remain reachable.~Nút Quay lại mở mục lịch sử trước. Key của form giúp ô tự quản nhận lại giá trị khi q đổi. Lọc trước khi cắt trang để khách vẫn tìm được các dòng phía sau.',
'Slicing first misses matching records outside the first block. Updating a separate input state only on submit fails the Back check.~Cắt trang trước sẽ bỏ sót kiện ngoài nhóm đầu. Chỉ cập nhật state ô tìm khi gửi sẽ trượt ca Quay lại.',
'Choose a virtual list for continuous scrolling. Here pagination provides a stable link to a specific block and limits the number of mounted rows.~Bạn chọn danh sách ảo nếu cần cuộn liên tục. Ở đây phân trang tạo liên kết ổn định đến từng nhóm và giới hạn số dòng được gắn.'],
lead:'The search handler builds one new address. Compare it with the page calculation that consumes that address on the next render.~Hàm tìm tạo một địa chỉ mới. Bạn đối chiếu với phép tính trang dùng địa chỉ ấy ở lượt render sau.',
deps:router,
src:`import React from 'react';
import {MemoryRouter,useSearchParams,useNavigate} from 'react-router';
import {filter,pageOf} from './lib/parcels.js';
import {Rows} from './components/Rows.jsx';

function List(){
  const [params,write]=useSearchParams();
  const back=useNavigate();
  const q=params.get('q') ?? '';
  const matches=React.useMemo(()=>filter(q),[q]);
  const {page,items,last}=pageOf(matches,params.get('page'));
  function search(event){
    event.preventDefault();
    const next=new URLSearchParams(params);
    next.set('q',new FormData(event.currentTarget).get('q').trim());
    next.set('page','1');
    write(next);
  }
  function go(value){
    const next=new URLSearchParams(params);
    next.set('page',String(value));
    write(next);
  }
  return <main>
    <form key={q} onSubmit={search}>
      <label>Tìm<input name="q" defaultValue={q} /></label>
      <button>Tìm kiếm</button>
    </form>
    <p>{matches.length} kiện</p>
    <Rows items={items} />
    <button disabled={page===1} onClick={()=>go(page-1)}>Trước</button>
    <button disabled={page===last} onClick={()=>go(page+1)}>Sau</button>
    <button onClick={()=>back(-1)}>Quay lại</button>
  </main>;
}
export default function App({path='/',children}){
  return <MemoryRouter initialEntries={[path]}>
    <List />
    {children}
  </MemoryRouter>;
}`,
files:{
'src/lib/parcels.js':`const records=Array.from({length:5000},(_,i)=>({
  id:i+1,
  name:i%2?'Xanh':'Đỏ'
}));
export function filter(q){
  const term=q.trim().toLowerCase();
  return records.filter(row=>row.name.toLowerCase().includes(term));
}
export function pageOf(rows,raw){
  const last=Math.max(1,Math.ceil(rows.length/25));
  const n=Number(raw);
  const page=Number.isInteger(n) ? Math.max(1,Math.min(n,last)) : 1;
  const start=(page-1)*25;
  return {page,last,items:rows.slice(start,start+25)};
}`,
'src/components/Rows.jsx':`import React from 'react';
export function Rows({items}){
  if(!items.length) return <p role="status">Không có kiện</p>;
  return <ul>
    {items.map(row=><li key={row.id}>{row.name} {row.id}</li>)}
  </ul>;
}`},
test:`import {useLocation} from 'react-router';
function Address(){
  return <output>{useLocation().search}</output>;
}
test('search and history',async()=>{
  const u=user();
  render(<App path="/?q=Đỏ&page=2&sort=id"><Address /></App>);
  expect(screen.getAllByRole('listitem')).toHaveLength(25);
  expect(screen.getByText('Đỏ 51')).toBeTruthy();
  const field=screen.getByLabelText('Tìm');
  await u.clear(field);
  await u.type(field,'xanh');
  await u.click(button('Tìm kiếm'));
  expect(screen.getByText('Xanh 2')).toBeTruthy();
  const query=new URLSearchParams(screen.getByRole('status').textContent);
  expect(query.get('sort')).toBe('id');
  expect(query.get('page')).toBe('1');
  await u.click(button('Quay lại'));
  expect(screen.getByLabelText('Tìm').value).toBe('Đỏ');
  expect(screen.getByText('Đỏ 51')).toBeTruthy();
});
test('empty results',()=>{
  render(<App path="/?q=none" />);
  expect(screen.getByText('Không có kiện')).toBeTruthy();
  expect(button('Sau').disabled).toBe(true);
});
test('invalid page',()=>{
  render(<App path="/?page=-5" />);
  expect(screen.getByText('Đỏ 1')).toBeTruthy();
});`,
change:[app,"next.set('page','1');","// keep the old page","next.set('page','2');"],
changes:[['src/lib/parcels.js','rows.slice(start,start+25)','rows','rows.slice(0,25)'],[app,'<form key={q}','<form','<form key="search"']]
});
