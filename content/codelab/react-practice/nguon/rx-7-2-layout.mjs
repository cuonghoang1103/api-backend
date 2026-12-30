import {mini,router,appFile as app} from './_cuoi.mjs';


export default mini('7-2-layout','4 6 24','H',[
'Choose the next page after sign-in~Chọn trang sau khi đăng nhập',
'A clerk opens a saved report link. Signing in always takes her to the home page.~Nhân viên mở liên kết báo cáo đã lưu. Đăng nhập xong cô luôn về trang chủ.',
'next',['','/report'],"next || '/'","'/'","next ?? '/'",
'Display the requested path or / for a blank path.~Hiện đường dẫn cần đến hoặc / khi đường dẫn trống.',
'Check next before choosing a fallback. The sign-in page receives an empty string on a direct visit.~Bạn xem next trước khi chọn giá trị dự phòng. Trang đăng nhập nhận chuỗi rỗng khi khách mở trực tiếp.',
'Here the application provides the path itself. A blank string means there is no previous destination to restore.~Ở đây ứng dụng tự cấp đường dẫn. Chuỗi rỗng nghĩa là khách chưa có đích trước đó.',
'The nullish operator keeps an empty string, so the initial paragraph stays blank. A fixed home path fails after the click.~Toán tử ?? giữ chuỗi rỗng nên đoạn đầu trống. Đường dẫn cố định trượt sau khi bấm.',
'For an address supplied by a visitor, validate it against known internal routes before navigating.~Khi khách tự nhập địa chỉ, bạn kiểm với danh sách route nội bộ trước khi chuyển trang.'
],[
'Nested routes and history replacement~Đọc route con và lịch sử chuyển trang',
'Check the parent layout for Outlet. React Router 7.9.4 renders the matched child there. These JavaScript examples model the visible regions and history.~Bạn xem layout cha có Outlet không. React Router 7.9.4 hiện route con khớp tại đó. Hai đoạn JavaScript mô phỏng vùng hiển thị và lịch sử.',
["const shell=['Menu'];\nconst child='Kho';\nshell.concat(child).join(' / ')",'What remains visible when the child changes?~Khi đổi trang con, người dùng thấy gì?','Menu / Kho|Kho|Menu|Trang chủ','The menu is outside the outlet and survives the change. Only the child region switches to Kho.~Menu nằm ngoài Outlet nên vẫn còn. Chỉ vùng con đổi sang Kho.'],
["const stack=['/', '/login'];\nstack[1]='/orders';\nstack.at(-2)",'After replace, where does Back lead?~Sau replace, nút Quay lại dẫn tới đâu?','/|/login|/orders|undefined','Replacing the current entry removes the login screen from this history. Pushing would leave it one step back.~Thay mục hiện tại loại màn hình đăng nhập khỏi lịch sử này. Nếu thêm mục mới thì Quay lại sẽ gặp trang đăng nhập.']
],[
'b','Nested report disappears after login~Báo cáo con biến mất sau đăng nhập',
'The team sees a navigation bar after signing in. The report itself is blank even with a valid session.~Nhóm thấy thanh điều hướng sau khi đăng nhập. Nội dung báo cáo vẫn trống dù phiên hợp lệ.',
'Show the nested report inside the shared layout.~Hiện báo cáo con trong layout chung.',
'Keep the login gate and the original destination on direct visits.~Giữ cổng đăng nhập và đích ban đầu khi mở trực tiếp.',
'The clerk opens /report and signs in.~Nhân viên mở /report rồi đăng nhập.',
'The header and Báo cáo are both visible.~Thanh đầu trang và chữ “Báo cáo” cùng xuất hiện.',
'Start at Layout because the header proves that the parent matched. Check the place where the child is supposed to appear.~Bạn xem Layout trước vì thanh đầu trang chứng tỏ route cha đã khớp. Hãy tìm chỗ cần hiện trang con.',
'Initially the session is false. Gate sends the clerk to /login and stores /report in location.state. The login handler sets the session and returns to that path.~Ban đầu phiên là false. Gate chuyển khách tới /login rồi lưu /report trong location.state. Hàm đăng nhập bật phiên và quay lại đường dẫn đó.',
'Now Gate accepts the session. React renders Layout, but a header alone gives the router no place to insert the child. That explains why a direct visit with a session also fails.~Lúc này Gate chấp nhận phiên. React render Layout nhưng chỉ có thanh đầu trang thì router thiếu chỗ chèn trang con. Vì vậy mở thẳng với phiên hợp lệ cũng lỗi.',
'Use Outlet under the header. The matched child now renders inside the parent without duplicating the navigation bar.~Bạn đặt Outlet dưới thanh đầu trang. Route con khớp sẽ hiện trong cha mà không cần chép lại thanh điều hướng.',
'Hardcoding Report in Layout passes a single visit but the home page would also display the report. The home check catches this.~Gắn Report cố định qua được một lượt mở nhưng trang chủ cũng hiện báo cáo. Ca kiểm trang chủ bắt được lỗi này.',
'Use an index route when the layout should show a default child at its own address.~Bạn dùng route index nếu layout cần hiện trang con mặc định ở địa chỉ của chính nó.',
`import React from 'react';
import {MemoryRouter, Route, Routes, Navigate, Outlet, useLocation, useNavigate} from 'react-router';
import {Layout} from './components/Layout.jsx';

function Gate({signed}) {
  const here=useLocation();
  return signed ? <Layout /> : <Navigate to="/login" state={here.pathname} replace />;
}

function Login({signIn}) {
  const target=useLocation().state ?? '/';
  const navigate=useNavigate();
  function submit() {
    signIn();
    navigate(target,{replace:true});
  }
  return <button onClick={submit}>Đăng nhập</button>;
}

export default function App({path='/report',session=false}) {
  const [signed,setSigned]=React.useState(session);
  return <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/login" element={<Login signIn={()=>setSigned(true)} />} />
      <Route element={<Gate signed={signed} />}>
        <Route index element={<h1>Trang chủ</h1>} />
        <Route path="/report" element={<h1>Báo cáo</h1>} />
      </Route>
    </Routes>
  </MemoryRouter>;
}`,
`test('direct request',async()=>{
  render(<App />);
  expect(screen.queryByText('Báo cáo')).toBeNull();
  await user().click(await screen.findByRole('button',{name:'Đăng nhập'}));
  expect(await screen.findByText('Báo cáo')).toBeTruthy();
  expect(screen.getByRole('banner')).toBeTruthy();
});
test('index',()=>{
  render(<App path="/" session />);
  expect(screen.getByText('Trang chủ')).toBeTruthy();
});`,
['src/components/Layout.jsx','<Outlet />','null','<h1>Báo cáo</h1>'],
{deps:router,files:{'src/components/Layout.jsx':`import React from 'react';
import {Outlet,Link} from 'react-router';

export function Layout() {
  return <>
    <header><Link to="/">Bàn trực</Link></header>
    <main>{<Outlet />}</main>
  </>;
}`}}
]);
