import {mini,router,appFile as app} from './_cuoi.mjs';


export default mini('7-4-sang-nextjs','5 6 21','M',[
'Build a product link from its slug~Tạo liên kết sản phẩm theo slug',
'A catalog uses a short name in each URL. Both product cards currently open the catalog root.~Danh mục dùng tên ngắn trong URL. Cả hai thẻ hiện mở trang gốc.',
'slug',['muc','giay'],"'/items/'+slug","'/items'","'/items/muc'",
'Show the path /items/ followed by the slug.~Hiện đường dẫn /items/ nối với slug.',
'Inspect the suffix of the path because that is what distinguishes products.~Bạn xem phần cuối đường dẫn vì nó phân biệt sản phẩm.',
'The slug is a URL segment chosen by the catalog. Both provided strings are already safe to insert in that segment.~Slug là đoạn URL do danh mục chọn. Hai chuỗi đã cho đều dùng được trong đoạn đó.',
'The fixed suffix passes the first visit but sends the second shopper to the wrong item.~Hậu tố cố định qua lượt đầu nhưng đưa khách thứ hai đến sai sản phẩm.',
'Encode user supplied segments before joining them if they can include spaces or slashes.~Bạn mã hóa đoạn do người dùng nhập trước khi ghép nếu nó có khoảng trắng hoặc dấu gạch chéo.'
],[
'Next.js page segments and client boundaries~Đọc đoạn đường dẫn và ranh giới phía khách trong Next.js',
'Inspect the directory names in App Router first. Next.js 15 uses brackets for dynamic segments. The examples model the resulting paths and module placement.~Bạn xem tên thư mục App Router trước. Next.js 15 dùng ngoặc vuông cho đoạn động. Hai ví dụ mô phỏng đường dẫn và vị trí module.',
["const segments=['app','items','[slug]','page.jsx'];\nsegments.slice(1,-1).join('/').replace('[slug]','muc')",'Which path below the root matches slug muc?~Đường dẫn nào dưới gốc khớp slug muc?','items/muc|app/items/muc|items/[slug]|items/muc/page','The app directory and page filename are conventions. Only the middle folders contribute URL segments.~Thư mục app và tên tệp page là quy ước. Chỉ thư mục ở giữa góp đoạn URL.'],
["const files={Page:'server',Filter:'client'};\nfiles.Filter",'Which side owns the interactive filter?~Bộ lọc tương tác thuộc phía nào?','client|server|both|static','The filter uses state and click handlers. A server page can render a client child with serializable props.~Bộ lọc dùng state và sự kiện bấm. Trang phía máy chủ có thể render con phía khách với props tuần tự hóa được.']
],[
'd','Move a filter into a Next.js client component~Tách bộ lọc thành component phía khách trong Next.js',
'The migration team moved a catalog to App Router. The build rejects a hook in the server page.~Nhóm chuyển danh mục sang App Router. Bước build báo lỗi hook trong trang phía máy chủ.',
'Keep the page on the server and put the client directive in Filter.~Giữ trang phía máy chủ và đặt chỉ thị phía khách trong Filter.',
'Toggle the stock label twice without losing the product title.~Đổi nhãn tồn kho hai lần mà vẫn giữ tên sản phẩm.',
'The buyer clicks Lọc twice.~Khách bấm “Lọc” hai lần.',
'The label returns to Tất cả.~Nhãn trở về “Tất cả”.',
'Look at the first statement of Filter. Next.js determines the module boundary before React runs the component.~Bạn xem câu lệnh đầu của Filter. Next.js xác định ranh giới module trước khi React chạy component.',
'Page awaits the route parameters and sends the slug as text. The title can be generated on the server because it needs no browser interaction.~Page đợi tham số đường dẫn rồi gửi slug dạng chữ. Máy chủ tạo được tiêu đề vì phần đó không cần tương tác trình duyệt.',
'Filter initializes only to false. A click changes it to true and React renders Còn hàng. The next click flips the same state back to false.~Filter đặt only ban đầu là false. Cú bấm đổi sang true và React hiện “Còn hàng”. Cú bấm tiếp theo đổi lại false.',
'Mark the interactive module with use client before imports. Run the build to exercise the actual Next.js boundary. The unit test checks the behavior and the directive line, not the boundary itself.~Bạn đặt use client trước import ở module tương tác. Chạy build để kiểm ranh giới thật của Next.js. Test đơn vị kiểm hành vi và dòng chỉ thị, không kiểm chính ranh giới.',
'Moving the directive to Page would make the async page a client component. The build catches that even if the button works in isolation.~Chuyển chỉ thị sang Page biến trang bất đồng bộ thành component phía khách. Build phát hiện lỗi dù nút hoạt động khi thử riêng.',
'Use a form with query parameters if the entire filter should work without browser JavaScript.~Bạn dùng form với tham số truy vấn nếu bộ lọc cần hoạt động khi trình duyệt tắt JavaScript.',
`import React from 'react';
import Filter from '../app/items/[slug]/Filter.jsx';

export default function App() {
  return <Filter slug="muc" />;
}`,
`import {readFileSync} from 'node:fs';
test('switch twice',async()=>{
  render(<App />);
  const u=user();
  await u.click(button('Lọc'));
  expect(screen.getByText('Còn hàng')).toBeTruthy();
  await u.click(button('Lọc'));
  expect(screen.getByText('Tất cả')).toBeTruthy();
  expect(screen.getByRole('heading').textContent).toBe('muc');
});
test('Filter is a client module',()=>{
  const source=readFileSync('app/items/[slug]/Filter.jsx','utf8').trimStart();
  expect(/^(['"])use client\\1/.test(source)).toBe(true);
});`,
['app/items/[slug]/Filter.jsx',"'use client';","// client directive","'use server';"],
{deps:{next:'15.5.9'},scripts:{test:'vitest run --environment jsdom && next build'},files:{
'app/layout.jsx':`import React from 'react';
export default function Layout({children}) {
  return <html lang="vi"><body>{children}</body></html>;
}`,
'app/items/[slug]/page.jsx':`import React from 'react';
import Filter from './Filter.jsx';

export default async function Page({params}) {
  const {slug}=await params;
  return <Filter slug={slug} />;
}`,
'app/items/[slug]/Filter.jsx':`'use client';
import React, {useState} from 'react';

export default function Filter({slug}) {
  const [only,setOnly]=useState(false);
  return <main>
    <h1>{slug}</h1>
    <button onClick={()=>setOnly(x=>!x)}>Lọc</button>
    <p>{only?'Còn hàng':'Tất cả'}</p>
  </main>;
}`}}
]);
