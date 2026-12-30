import {mini,router,appFile as app} from './_cuoi.mjs';

export default mini('7-5-du-an','5 7 25','H',[
"Choose the active navigation item~Chọn mục điều hướng đang mở",
"The receptionist changes screens. Both links still look selected.~Lễ tân đổi màn hình. Cả hai liên kết vẫn như đang được chọn.",
"path",
["/","/staff"],
"path === '/' ? 'Trang chủ' : 'Nhân sự'",
"'Trang chủ'",
"path ? 'Nhân sự' : 'Trang chủ'",
"Show Trang chủ at / and Nhân sự at /staff.~Hiện “Trang chủ” ở / và “Nhân sự” ở /staff.",
"Check the expression assigned to result first. Its input is path, the only value the button changes in this component.~Bạn xem biểu thức gán cho result trước. Đầu vào là path, giá trị duy nhất mà nút bấm thay đổi trong component.",
"Both paths are nonempty. Only one matches the exact root, which is the condition the home label needs.~Cả hai đường dẫn đều có chữ. Chỉ một đường dẫn khớp đúng gốc, điều kiện để hiện nhãn trang chủ.",
"Testing truthiness treats the slash as true. The first check catches this before the clerk navigates.~Kiểm có chữ coi dấu gạch chéo là true. Ca đầu bắt lỗi trước khi lễ tân chuyển trang.",
"For nested pages use the router’s match result to highlight the corresponding section.~Với trang lồng nhau, bạn dùng kết quả khớp của router để tô sáng mục tương ứng."
],[
"Menu matching and fallback pages~Xét mục menu và trang dự phòng",
"Check the exact match first. In React Router 7.9.4 NavLink can use end to require a complete path match. The snippets isolate the comparisons.~Bạn kiểm khớp toàn bộ trước. Trong React Router 7.9.4, NavLink có thể dùng end để yêu cầu khớp toàn bộ. Hai đoạn mẫu tách riêng phép so sánh.",
["const path='/staff/7';\npath==='/staff'","Is the list link active with end?~Liên kết danh sách có end còn sáng không?","false|true|7|staff","A detail path has one additional segment. Exact matching excludes the parent list link.~Đường dẫn chi tiết thêm một đoạn. Khớp chính xác loại liên kết danh sách cha."],
["const pages=['/','/help'];\npages.find(x=>x==='/old') ?? '404'","What does the fallback display?~Trang dự phòng hiện gì?","404|/|/old|undefined","The search misses both routes. The fallback supplies a useful page for a stale bookmark.~Phép tìm trượt cả hai route. Trang dự phòng giúp khách mở dấu trang cũ."]
],[
"f",
"Add a seventh route for staff details~Thêm route thứ bảy cho hồ sơ nhân sự",
"The desk wants staff detail links. Asked whether guests can open them, the lead says only signed-in staff may view details.~Bàn tiếp tân cần liên kết hồ sơ. Khi được hỏi khách có được mở không, trưởng nhóm trả lời chỉ nhân viên đã đăng nhập được xem.",
"Add /staff/:id inside the guarded layout.~Thêm /staff/:id trong layout có kiểm đăng nhập.",
"Keep the public help and missing page accessible.~Giữ trang trợ giúp và trang báo thiếu cho mọi người.",
"A guest opens /staff/8.~Khách mở /staff/8.",
"The guest sees Đăng nhập. A signed-in reader sees Hồ sơ 8.~Khách thấy “Đăng nhập”. Người đã đăng nhập thấy “Hồ sơ 8”.",
"Start at the route tree. Its parent determines whether the detail screen inherits the gate.~Bạn xem cây route trước. Route cha quyết định hồ sơ có thừa hưởng cổng đăng nhập không.",
"The staff list already sends the reader to /staff/8. The router falls through to the wildcard because the detail path is missing.~Danh sách nhân sự đã đưa người đọc đến /staff/8. Router rơi vào route đại diện vì thiếu đường dẫn chi tiết.",
"When the session is false, Gate returns a login prompt before any protected child renders. With a valid session it returns Outlet, which displays the selected child.~Khi phiên là false, Gate trả lời nhắc đăng nhập trước khi render trang con. Khi phiên hợp lệ, Gate trả Outlet để hiện trang đã chọn.",
"Place the new route beside the list. Detail reads the matched id as text and can use it without copying the current selection into state.~Bạn đặt route mới cạnh danh sách. Detail đọc id dạng chuỗi và dùng trực tiếp mà không chép lựa chọn vào state.",
"A public sibling passes the signed-in case but exposes the record to a guest. The guest test explicitly checks that no heading leaks.~Route công khai qua ca đã đăng nhập nhưng lộ hồ sơ cho khách. Ca khách kiểm cụ thể rằng tiêu đề không xuất hiện.",
"If the server holds private data, check authorization on each request there as well.~Nếu máy chủ giữ dữ liệu riêng, bạn kiểm quyền trên máy chủ cho từng yêu cầu.",
"import React from 'react';\nimport {MemoryRouter,Routes,Route,Outlet,Link,useParams} from 'react-router';\n\nfunction Detail() {\n  const {id}=useParams();\n  return <h1>Hồ sơ {id}</h1>;\n}\nfunction Staff(){\n  return <Link to=\"/staff/8\">Mở hồ sơ</Link>;\n}\nfunction Gate({signed}){\n  return signed ? <Outlet /> : <p>Đăng nhập</p>;\n}\nexport default function App({signed=false,path='/'}) {\n  return <MemoryRouter initialEntries={[path]}>\n    <header><Link to=\"/\">Bàn trực</Link></header>\n    <Routes>\n      <Route path=\"/\" element={<p>Trang chủ</p>} />\n      <Route path=\"/help\" element={<p>Trợ giúp</p>} />\n      <Route path=\"/news\" element={<p>Tin</p>} />\n      <Route element={<Gate signed={signed} />}>\n        <Route path=\"/staff\" element={<Staff />} />\n        <Route path=\"/staff/:id\" element={<Detail />} />\n        <Route path=\"/orders\" element={<p>Đơn hàng</p>} />\n        <Route path=\"/reports\" element={<p>Báo cáo</p>} />\n      </Route>\n      <Route path=\"*\" element={<p>Không tìm thấy</p>} />\n    </Routes>\n  </MemoryRouter>;\n}",
"test('follow link',async()=>{\n  render(<App signed path=\"/staff\" />);\n  await user().click(screen.getByRole('link',{name:'Mở hồ sơ'}));\n  expect(screen.getByRole('heading').textContent).toBe('Hồ sơ 8');\n});\ntest.each([['/staff/8','Đăng nhập'],['/help','Trợ giúp'],['/old','Không tìm thấy']])('guest %s',(path,label)=>{\n  render(<App path={path} />);\n  expect(screen.getByText(label)).toBeTruthy();\n  expect(screen.queryByRole('heading')).toBeNull();\n});",
[app,"<Route path=\"/staff/:id\" element={<Detail />} />",
"{null}",
"</Route><Route path=\"/staff/:id\" element={<Detail />} /><Route element={<Gate signed={signed} />}>"],
{deps:router}
]);
