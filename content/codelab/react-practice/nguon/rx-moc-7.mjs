import {stage,router,appFile as app} from './_cuoi.mjs';
export default stage('rx-moc-7',55,{
title:'Admin console with role checks and return links~Bảng quản trị có đăng nhập, phân quyền và quay lại đúng trang',
story:'The warehouse team shares links to the approval queue. Guests need to sign in first, and viewers must never see approval controls. The team also needs a safe way to switch accounts on a shared terminal.~Nhóm kho chia sẻ liên kết đến hàng chờ duyệt. Khách phải đăng nhập trước, người chỉ xem không được thấy nút duyệt. Nhóm còn cần đổi tài khoản an toàn trên máy dùng chung.',
goals:[
'Route guests to login and remember the original path. Return there after either sample account signs in.~Chuyển khách tới trang đăng nhập và nhớ đường dẫn gốc. Sau khi đăng nhập bằng một trong hai tài khoản mẫu, quay lại đúng trang.',
'Allow both roles to view inventory. Restrict approvals to the manager even on direct links.~Cho cả hai vai trò xem tồn kho. Chỉ quản lý được mở trang duyệt, kể cả khi dùng liên kết trực tiếp.',
'Clear the session on logout. Check that a second account cannot inherit the first user’s controls.~Xóa phiên khi đăng xuất. Kiểm tra tài khoản thứ hai không thừa hưởng nút của người trước.',
'Keep the missing page outside the protected area and pass the route tests.~Giữ trang báo thiếu ngoài vùng bảo vệ và chạy đạt bộ kiểm route.'],
example:['A guest opens /approve and chooses Nhân viên.~Khách mở /approve rồi chọn “Nhân viên”.','The screen shows Từ chối and offers Kho. A manager instead sees Duyệt.~Trang hiện “Từ chối” và liên kết “Kho”. Quản lý thấy nút “Duyệt”.'],
steps:[
'Read Gate before the menu. Hiding a link cannot prevent a direct visit, so the route itself must decide whether to render its child.~Bạn xem Gate trước menu. Ẩn liên kết vẫn cho phép mở trực tiếp, nên chính route phải quyết định có render trang con không.',
'On the first render account is null. The gate redirects to /login with the requested pathname. Login can read that state before it changes the session.~Lần render đầu account là null. Cổng chuyển sang /login kèm đường dẫn khách yêu cầu. Login đọc được giá trị đó trước khi đổi phiên.',
'Choosing viewer makes Gate render the shell. The nested guard then rejects /approve. A manager reaches the same guard with a different role and gets the approval button.~Chọn viewer khiến Gate hiện khung chung. Cổng con từ chối /approve. Quản lý đi qua cùng cổng với vai trò khác và nhận nút duyệt.',
'Logout clears the single account in App. Gate runs again and removes the protected subtree. A new login starts with a fresh role.~Đăng xuất xóa tài khoản duy nhất trong App. Gate chạy lại và gỡ cây được bảo vệ. Lượt đăng nhập mới bắt đầu với vai trò mới.',
'Checking only the menu fails the direct URL test. Storing the previous role separately also fails when the operator switches accounts.~Chỉ kiểm menu trượt ca mở URL trực tiếp. Lưu thêm vai trò cũ cũng trượt khi nhân viên đổi tài khoản.',
'For an actual service keep this UI guard and enforce every permission on the backend. The two buttons here represent local test accounts.~Với dịch vụ thật, bạn giữ cổng giao diện này và kiểm từng quyền ở máy chủ. Hai nút ở đây đại diện tài khoản thử cục bộ.'],
lead:'Follow the two outlets in order. The first requires an account and the second requires permission to approve.~Bạn lần theo hai Outlet theo thứ tự. Cổng đầu đòi tài khoản, cổng sau đòi quyền duyệt.',
deps:router,
src:`import React from 'react';
import {MemoryRouter,Routes,Route,Link} from 'react-router';
import {Gate,Manager,Login} from './components/Access.jsx';

export default function App({path='/approve'}){
  const [account,set]=React.useState(null);
  return <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/login" element={<Login signIn={set} />} />
      <Route element={<Gate account={account} exit={()=>set(null)} />}>
        <Route path="/stock" element={<h1>Tồn kho</h1>} />
        <Route element={<Manager account={account} />}>
          <Route path="/approve" element={<button>Duyệt</button>} />
        </Route>
      </Route>
      <Route path="*" element={<Link to="/stock">Không tìm thấy</Link>} />
    </Routes>
  </MemoryRouter>;
}`,
files:{
'src/lib/accounts.js':`export const users=[
  {role:'viewer',name:'Nhân viên'},
  {role:'manager',name:'Quản lý'}
];
export function canApprove(account){
  return account?.role === 'manager';
}`,
'src/components/Access.jsx':`import React from 'react';
import {Navigate,Outlet,Link,useNavigate,useLocation} from 'react-router';
import {users,canApprove} from '../lib/accounts.js';

export function Gate({account,exit}){
  const here=useLocation();
  if(!account) return <Navigate to="/login" state={here.pathname} replace />;
  return <main>
    <nav>
      <Link to="/stock">Kho</Link>
      {canApprove(account) && <Link to="/approve">Hàng chờ</Link>}
      <button onClick={exit}>Đăng xuất</button>
    </nav>
    <Outlet />
  </main>;
}

export function Manager({account}){
  return canApprove(account) ? <Outlet /> : <p role="alert">Từ chối</p>;
}

export function Login({signIn}){
  const navigate=useNavigate();
  const target=useLocation().state ?? '/stock';
  function choose(account){
    signIn(account);
    navigate(target,{replace:true});
  }
  return <section>
    <h1>Đăng nhập</h1>
    {users.map(u=><button key={u.role} onClick={()=>choose(u)}>{u.name}</button>)}
  </section>;
}`},
test:`test('switch roles on the same terminal',async()=>{
  render(<App />);
  const u=user();
  await u.click(await screen.findByRole('button',{name:'Quản lý'}));
  expect(button('Duyệt')).toBeTruthy();
  await u.click(button('Đăng xuất'));
  await u.click(await screen.findByRole('button',{name:'Nhân viên'}));
  expect(screen.getByRole('alert').textContent).toBe('Từ chối');
  expect(screen.queryByRole('button',{name:'Duyệt'})).toBeNull();
  await u.click(screen.getByRole('link',{name:'Kho'}));
  expect(screen.getByText('Tồn kho')).toBeTruthy();
});
test('direct inventory link',async()=>{
  render(<App path="/stock" />);
  await user().click(await screen.findByRole('button',{name:'Quản lý'}));
  expect(screen.getByText('Tồn kho')).toBeTruthy();
});
test('unknown page',()=>{
  render(<App path="/old" />);
  expect(screen.getByText('Không tìm thấy')).toBeTruthy();
});`,
change:['src/components/Access.jsx','canApprove(account) ? <Outlet />','account ? <Outlet />','true ? <Outlet />'],
changes:[['src/components/Access.jsx','state={here.pathname}','state="/stock"','state="/approve"']]
});
