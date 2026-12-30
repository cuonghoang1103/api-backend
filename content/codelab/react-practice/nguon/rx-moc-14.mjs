import {stage} from './_cuoi.mjs';

export default stage('rx-moc-14',48,{
  "title": "Release a session-aware order client~Hoàn thiện client đặt hàng theo phiên đăng nhập",
  "story": "The release team has seen an expired session, an offline order and a late response after logout. It needs a reproducible local check before shipping.~Nhóm phát hành từng gặp phiên hết hạn, đơn khi mất mạng và phản hồi muộn sau đăng xuất. Nhóm cần phép kiểm cục bộ có thể chạy lại trước khi phát hành.",
  "goals": [
    "Block offline requests before sending any data.~Chặn yêu cầu khi mất mạng trước khi gửi dữ liệu.",
    "Refresh once on 401 and replay with the same order key.~Làm mới một lần khi gặp 401 rồi gửi lại với cùng khóa đơn.",
    "Abort the pending request on logout and ignore late results.~Hủy yêu cầu đang chờ khi đăng xuất và bỏ qua kết quả muộn.",
    "Run the local suite and the production build. Check that the bundle contains no mock endpoint.~Chạy bộ kiểm cục bộ và build production. Kiểm gói không chứa điểm cuối giả."
  ],
  "example": [
    "A clerk submits an order and logs out before the response arrives.~Nhân viên gửi đơn rồi đăng xuất trước khi có phản hồi.",
    "The screen stays signed out when the response arrives.~Màn hình vẫn ở trạng thái đăng xuất khi phản hồi về."
  ],
  "steps": [
    "Look at the signal shared by submit and logout first. Both handlers must refer to the same request even after React renders another status.~Bạn xem signal chung của submit và logout trước. Hai hàm cần cùng tham chiếu tới một yêu cầu dù React đã render trạng thái khác.",
    "The first click creates a controller and displays Đang gửi. If the device is offline, the helper returns before it calls the supplied service.~Cú bấm đầu tạo controller và hiện “Đang gửi”. Nếu thiết bị mất mạng, hàm trả về trước khi gọi dịch vụ được cấp.",
    "A 401 triggers one refresh. The replay uses the original key so a server that recognizes retries can avoid duplicate orders.~Mã 401 kích hoạt một lượt làm mới. Lượt gửi lại dùng khóa gốc để máy chủ nhận ra lần thử lại và tránh đơn trùng.",
    "Logout aborts the signal and changes the session. Even if the service ignores cancellation, the completion handler checks the signal before changing the message.~Đăng xuất hủy signal và đổi phiên. Dù dịch vụ bỏ qua yêu cầu hủy, hàm nhận kết quả vẫn kiểm signal trước khi đổi thông báo.",
    "Aborting without guarding the completion fails the late response test. Replacing the key fails the replay check even if both requests succeed.~Chỉ hủy mà không kiểm lúc nhận kết quả sẽ trượt ca phản hồi muộn. Đổi khóa trượt kiểm gửi lại dù hai yêu cầu đều thành công.",
    "For an application with many simultaneous requests, track all active controllers in a session-scoped client and cancel them together.~Với ứng dụng có nhiều yêu cầu đồng thời, bạn theo dõi mọi controller trong client theo phiên rồi hủy cùng lúc."
  ],
  "lead": "The request helper owns refresh and replay. The component owns the lifetime of the current screen.~Hàm yêu cầu quản lý làm mới và gửi lại. Component quản lý vòng đời màn hình hiện tại.",
  "src": "import React from 'react';\nimport {submitOrder} from './lib/service.js';\nimport {Actions} from './components/Actions.jsx';\n\nexport default function App({service,online=true}){\n  const [status,set]=React.useState('Chờ');\n  const active=React.useRef(null);\n  function logout(){\n    active.current?.abort();\n    set('Đã đăng xuất');\n  }\n  async function send(){\n    const request=new AbortController();\n    active.current=request;\n    set('Đang gửi');\n    try{\n      const result=await submitOrder(service,online,request.signal);\n      if(!request.signal.aborted) set(result);\n    }catch{\n      if(!request.signal.aborted) set('Lỗi');\n    }\n  }\n  return <main>\n    <p role=\"status\">{status}</p>\n    {status!=='Đã đăng xuất' && <Actions busy={status==='Đang gửi'} send={send} logout={logout} />}\n  </main>;\n}",
  "files": {
    "src/lib/service.js": "export async function submitOrder(service,online,signal){\n  if(!online) return 'Mất mạng';\n  const key='A7';\n  let code=await service.send(key,signal);\n  if(code===401 && !signal.aborted){\n    await service.refresh(signal);\n    if(signal.aborted) return 'Đã hủy';\n    code=await service.send(key,signal);\n  }\n  return code===200?'Đã đặt':'Lỗi';\n}",
    "src/components/Actions.jsx": "import React from 'react';\nexport function Actions({busy,send,logout}){\n  return <section>\n    <button disabled={busy} onClick={send}>Đặt</button>\n    <button onClick={logout}>Đăng xuất</button>\n  </section>;\n}",
    "index.html": "<!doctype html><html lang=\"vi\"><title>Đơn</title><div id=\"root\"></div><script type=\"module\" src=\"/src/main.jsx\"></script></html>",
    "src/main.jsx": "import React from 'react';\nimport {createRoot} from 'react-dom/client';\nimport App from './App.jsx';\nconst service={\n  send:async()=>{throw Error('Connect an order service first');},\n  refresh:async()=>{}\n};\ncreateRoot(document.getElementById('root')).render(<App service={service} />);"
  },
  "test": "import {readFileSync,readdirSync} from 'node:fs';\ntest('offline',async()=>{\n  let calls=0;\n  render(<App online={false} service={{send:()=>calls++}} />);\n  await user().click(button('Đặt'));\n  expect(screen.getByText('Mất mạng')).toBeTruthy();\n  expect(calls).toBe(0);\n});\ntest('one refresh',async()=>{\n  const keys=[];\n  let count=0;\n  const service={send:async key=>{keys.push(key);return keys.length===1?401:200;},\n    refresh:async()=>count++};\n  render(<App service={service} />);\n  await user().click(button('Đặt'));\n  expect(await screen.findByText('Đã đặt')).toBeTruthy();\n  expect(keys).toEqual(['A7','A7']);\n  expect(count).toBe(1);\n});\ntest('logout',async()=>{\n  let signal,resolve;\n  const service={send:(_,s)=>new Promise(done=>{signal=s;resolve=done;})};\n  render(<App service={service} />);\n  const u=user();\n  await u.click(button('Đặt'));\n  await u.click(button('Đăng xuất'));\n  expect(signal.aborted).toBe(true);\n  await act(async()=>resolve(200));\n  expect(screen.getByText('Đã đăng xuất')).toBeTruthy();\n});\ntest('bundle',()=>{\n  const files=readdirSync('dist/assets').filter(x=>x.endsWith('.js'));\n  expect(files.length).toBeGreaterThan(0);\n  for(const file of files) expect(readFileSync('dist/assets/'+file,'utf8')).not.toContain('/mock/');\n});",
  "change": [
    "src/App.jsx",
    "active.current?.abort();",
    "// cancel pending work",
    "active.current=null;"
  ],
  "changes": [
    [
      "src/App.jsx",
      "if(!request.signal.aborted) set(result);",
      "set(result);",
      "if(request.signal.aborted) set(result);"
    ],
    [
      "src/lib/service.js",
      "if(!online) return",
      "if(false) return",
      "if(online) return"
    ]
  ],
  "deps": {
    "vite": "6.3.5"
  },
  "scripts": {
    "test": "vite build && vitest run --environment jsdom"
  }
});
