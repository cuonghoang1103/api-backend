import {mini,router,appFile as app} from './_cuoi.mjs';


export default mini('7-3-cau-truc','4 5 16','M',[
'Show the display name from a profile~Hiện tên từ hồ sơ',
'The support desk receives account codes and names. Its greeting exposes the internal code.~Bàn hỗ trợ nhận mã tài khoản và tên. Lời chào lại hiện mã nội bộ.',
'profile',[{id:4,name:'An'},{id:8,name:'Mây'}],'profile.name','profile.id','"An"',
'Render the profile name in the greeting.~Hiện tên hồ sơ trong lời chào.',
'Look at the fields on profile first. The code and the name have different jobs.~Bạn xem các trường của profile trước. Mã và tên phục vụ hai việc khác nhau.',
'The screen receives an object from the account feature. Its public contract provides name for display and id for lookup.~Màn hình nhận object từ tính năng tài khoản. Hợp đồng công khai cấp name để hiển thị và id để tra cứu.',
'A fixed name fails when the next account arrives. The initial check also catches the internal ID.~Tên cố định trượt khi đổi tài khoản. Ca đầu cũng phát hiện mã nội bộ.',
'Use a separate label formatter when several screens need the same title and punctuation.~Bạn tách hàm định dạng khi nhiều màn hình cần cùng kiểu tiêu đề và dấu câu.'
],[
'Feature imports and circular dependencies~Đọc phụ thuộc giữa các tính năng',
'Inspect the arrows from each importer to its dependency. A cycle exists when following those arrows brings you back to the start.~Bạn nhìn mũi tên từ nơi import đến nơi được dùng. Nếu đi theo các mũi tên mà quay lại điểm đầu thì có vòng phụ thuộc.',
["const imports={page:'orders',orders:'shared',shared:'page'};\nimports[imports[imports.page]]",'Where does the third import lead?~Lần import thứ ba dẫn đến đâu?','page|orders|shared|undefined','The page imports orders, which imports shared. The third edge completes a cycle that makes initialization order matter.~Trang gọi orders, orders gọi shared. Cạnh thứ ba tạo vòng khiến thứ tự khởi tạo trở nên quan trọng.'],
["const api={Card:1};\nObject.hasOwn(api,'format')",'Can a named import see the private formatter through this public surface?~Qua API công khai này, import theo tên có thấy hàm format riêng không?','false|true|1|format','Only Card is listed. In an ES module a named import requires a corresponding export, even if the file defines other helpers.~Danh sách chỉ có Card. Với ES module, import theo tên cần export tương ứng dù tệp còn khai báo hàm khác.']
],[
'd','Move order formatting out of the page~Tách định dạng đơn hàng khỏi trang',
'The orders team wants to reuse a card on a second page. Its formatter currently imports the first page and creates a cycle.~Nhóm đơn hàng muốn dùng lại thẻ ở trang thứ hai. Hàm định dạng đang import trang đầu và tạo vòng phụ thuộc.',
'Keep the prefix in a shared module and remove the feature import of App.~Đặt tiền tố trong module chung và bỏ import App từ tính năng.',
'Preserve the public Order export and both labels.~Giữ export công khai Order và cả hai nhãn.',
'The clerk opens order 12.~Nhân viên mở đơn 12.',
'The heading reads Đơn 12.~Tiêu đề ghi “Đơn 12”.',
'Trace the imports from App through the feature index. The return edge is easy to miss because the label looks like a plain string.~Bạn lần theo import từ App qua index của tính năng. Cạnh quay ngược dễ bị bỏ sót vì nhãn trông như chuỗi thường.',
'App asks for Order. Order imports the formatter, which needs a prefix. Reading that prefix from the page makes every consumer depend on the same page.~App cần Order. Order gọi hàm định dạng cần tiền tố. Đọc tiền tố từ trang khiến mọi nơi dùng thẻ phải phụ thuộc trang ấy.',
'The shared module already owns this text. Let the feature import it directly so a second page can use the same public entry.~Module chung đã giữ chữ này. Bạn cho tính năng import trực tiếp để trang thứ hai dùng cùng điểm vào công khai.',
'Keep the formatting call in Order. On a render with id 12 the function joins the shared prefix and that number. A different id needs no new configuration.~Bạn giữ lời gọi định dạng trong Order. Khi render với id 12, hàm ghép tiền tố chung với số ấy. Đổi id không cần cấu hình lại.',
'Copying the prefix passes the text test but misses the dependency check. The test also changes the ID to catch a hardcoded heading.~Chép tiền tố qua ca chữ nhưng trượt kiểm phụ thuộc. Bộ kiểm còn đổi mã để phát hiện tiêu đề cố định.',
'Pass a formatter as a prop when each page needs its own naming policy.~Bạn truyền hàm định dạng qua prop khi từng trang có quy tắc đặt tên riêng.',
`import React from 'react';
import {Order} from './orders/index.js';
import {prefix} from './shared.js';

export {prefix};
export default function App({id=12}) {
  return <main aria-label={prefix}>
    <Order id={id} />
  </main>;
}`,
`import {readFileSync} from 'node:fs';
test('public card',()=>{
  const view=render(<App />);
  expect(screen.getByRole('heading').textContent).toBe('Đơn 12');
  view.rerender(<App id={7} />);
  expect(screen.getByRole('heading').textContent).toBe('Đơn 7');
});
test('feature reads the shared module',()=>{
  const src=readFileSync('src/orders/format.js','utf8');
  expect(src).toContain('../shared.js');
  expect(src).not.toContain('App');
});`,
['src/orders/format.js',"import {prefix} from '../shared.js';","import {prefix} from '../App.jsx';","const prefix='Đơn';"],
{files:{'src/orders/index.js':"export {Order} from './Order.jsx';",
'src/shared.js':"export const prefix='Đơn';",
'src/orders/Order.jsx':`import React from 'react';
import {label} from './format.js';

export function Order({id}) {
  return <h1>{label(id)}</h1>;
}`,
'src/orders/format.js':`import {prefix} from '../shared.js';

export function label(id) {
  return prefix+' '+id;
}`} }
]);
