import {lesson,stage,router,appFile as app} from './_cuoi.mjs';


export default lesson('7-1-router','5 6 18','M',[
'Keep leading zeros in a route ID~Giữ số 0 đầu mã trên đường dẫn',
'The archive assigns separate files to 07 and 7. The clerk sees the same file label for both.~Kho lưu trữ có hai hồ sơ 07 và 7. Nhân viên thấy cùng một nhãn cho cả hai.',
'id',['07','12'],'"Hồ sơ "+id','"Hồ sơ "+Number(id)','"Hồ sơ 07"',
'Display the exact ID after Hồ sơ and a space.~Hiện nguyên mã sau chữ “Hồ sơ” và một dấu cách.',
'Inspect Number(id) first. It changes the value before React sees the label.~Bạn xem Number(id) trước vì phép đổi kiểu làm mất chữ số trước khi React nhận nhãn.',
'An identifier answers which record to open. Arithmetic has no role here, even if every character happens to be a digit.~Mã cho biết cần mở hồ sơ nào. Bạn không cần tính toán với mã dù toàn bộ ký tự đều là chữ số.',
'A fixed label passes the first check but the second record must show 12. A numeric conversion fails on 07.~Nhãn cố định qua ca đầu nhưng hồ sơ thứ hai cần hiện 12. Ép sang số làm hỏng mã 07.',
'Convert to a number only if the service defines a numeric key and treats the two spellings as equivalent.~Bạn chỉ đổi sang số khi dịch vụ quy định khóa số và coi hai cách viết là một.'
],[
'Route parameters and relative links~Đọc tham số và liên kết tương đối',
'Inspect the shape of params first. React Router 8.4.0 supplies string values for matched parameters. The two examples illustrate URL rules in JavaScript.~Bạn xem dạng của params trước. React Router 8.4.0 trả chuỗi cho tham số khớp. Hai đoạn JavaScript minh họa quy tắc của URL.',
["const params={id:'07'};\nparams.id+1",'What will a label using id + 1 show?~Nhãn dùng id + 1 hiện gì?','071|8|08|71','The plus operator joins text here. The string survives even when the parameter only contains digits.~Dấu cộng nối chữ vì id là chuỗi. Chuỗi vẫn giữ nguyên khi tham số chỉ gồm chữ số.'],
["const parent='/files/07';\nparent+'/edit'",'A child link points to edit under the current route. Which path should it open?~Liên kết con trỏ tới edit dưới route hiện tại. Khách sẽ tới đâu?','/files/07/edit|/edit|/files/edit|/files/07','A relative child link keeps the matched parent. A leading slash would instead start at the root.~Liên kết tương đối giữ đường dẫn cha đã khớp. Nếu thêm dấu gạch chéo đầu, đường dẫn bắt đầu từ gốc.']
],[
'b','Every archive link opens the first file~Mọi liên kết đều mở hồ sơ đầu tiên',
'The clerk follows the link to 12. The address changes but the title still shows 07.~Nhân viên mở liên kết đến 12. Địa chỉ đổi nhưng tiêu đề vẫn ghi 07.',
'Use the current route parameter to select a file.~Dùng tham số route hiện tại để chọn hồ sơ.',
'Show Không tìm thấy for unknown IDs and keep the link back.~Hiện “Không tìm thấy” cho mã lạ và giữ liên kết quay lại.',
'The clerk opens /files/12 and selects Danh sách.~Nhân viên mở /files/12 rồi chọn “Danh sách”.',
'The title reads Biên bản before the list returns.~Tiêu đề ghi “Biên bản” trước khi danh sách hiện lại.',
'Look in Detail at the argument to find. That is the first place where the address can stop influencing the view.~Bạn xem đối số của find trong Detail trước. Đây là chỗ đầu tiên mà địa chỉ có thể mất tác dụng lên màn hình.',
'The home page creates two distinct links. When the second one matches /files/:id, the router supplies the string 12. The current lookup always picks index zero, which belongs to 07.~Trang đầu tạo hai liên kết khác nhau. Khi liên kết thứ hai khớp /files/:id, router cấp chuỗi 12. Mã cũ luôn lấy phần tử đầu, tức hồ sơ 07.',
'Try a direct visit to /files/99. No record has that ID, so reading title directly would throw before the user could go back.~Bạn thử mở thẳng /files/99. Không hồ sơ nào có mã ấy nên nếu đọc title trực tiếp, chương trình sẽ lỗi trước khi khách quay lại được.',
'Read useParams inside Detail and compare IDs as strings. After navigation React runs the same component with the new match, so the lookup runs again.~Bạn gọi useParams trong Detail rồi so mã dạng chuỗi. Sau khi chuyển trang, React gọi lại component với kết quả khớp mới nên phép tìm chạy lại.',
'The first record happens to work with a fixed index. The direct visit to 12 and the missing ID case expose that shortcut.~Chọn chỉ số cố định vẫn đúng với hồ sơ đầu. Ca mở thẳng 12 và ca mã lạ phát hiện cách làm này.',
'Use a route loader if the record must come from an API before the page can render.~Bạn dùng loader của route khi cần lấy hồ sơ từ API trước lúc hiển thị.',
'The fallback belongs beside the lookup because find can return undefined.~Bạn xử lý giá trị dự phòng ngay cạnh phép tìm vì find có thể trả undefined.',
`import React from 'react';
import {MemoryRouter, Routes, Route, Link, useParams} from 'react-router';
import {files} from './lib/files.js';

function Home() {
  return <nav aria-label="Hồ sơ">
    {files.map(file => <Link key={file.id} to={'/files/'+file.id}>{file.id}</Link>)}
  </nav>;
}

function Detail() {
  const {id} = useParams();
  const record = files.find(file => file.id === id);
  return <main>
    <h1>{record?.title ?? 'Không tìm thấy'}</h1>
    <Link to="/">Danh sách</Link>
  </main>;
}

export default function App({path='/'}) {
  return <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/files/:id" element={<Detail />} />
    </Routes>
  </MemoryRouter>;
}`,
`test('open another file and return',async()=>{
  render(<App />);
  const u=user();
  await u.click(screen.getByRole('link',{name:'12'}));
  expect(screen.getByRole('heading').textContent).toBe('Biên bản');
  await u.click(screen.getByRole('link',{name:'Danh sách'}));
  expect(screen.getAllByRole('link')).toHaveLength(2);
});
test('unknown direct link',()=>{
  render(<App path="/files/99" />);
  expect(screen.getByRole('heading').textContent).toBe('Không tìm thấy');
});`,
[app,'files.find(file => file.id === id)','files[0]','files[1]'],
{deps:router,files:{'src/lib/files.js':`export const files = [
  {id:'07',title:'Phiếu nhập'},
  {id:'12',title:'Biên bản'}
];`}}
]);
