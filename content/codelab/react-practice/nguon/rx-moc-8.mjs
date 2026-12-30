import {stage} from './_cuoi.mjs';

export default stage('rx-moc-8',38,{
  "title": "Measure keyboard filtering in a directory~Đo thao tác lọc danh bạ bằng bàn phím",
  "story": "The help desk has 200 contacts. Opening an explanation redraws every row, and keyboard users cannot tell how many results remain.~Bàn hỗ trợ có 200 liên hệ. Mở hướng dẫn làm vẽ lại mọi dòng. Người dùng bàn phím không biết còn bao nhiêu kết quả.",
  "goals": [
    "Record the initial number of row renders and the count after help opens.~Ghi số lượt render dòng ban đầu và sau khi mở trợ giúp.",
    "Keep the list stable during a help toggle.~Giữ danh sách ổn định khi bật tắt trợ giúp.",
    "Expose a named search field and a status with the number of matches.~Cấp tên cho ô tìm và hiện số kết quả qua status.",
    "Use keyboard interactions to verify the count for a matching and a missing term.~Dùng bàn phím kiểm số lượng với từ khóa có và không có kết quả."
  ],
  "example": [
    "The clerk opens help and filters for B1.~Nhân viên mở trợ giúp rồi lọc B1.",
    "Opening help adds no row renders and the count updates after filtering.~Mở trợ giúp không thêm lượt render dòng. Số lượng đổi sau khi lọc."
  ],
  "steps": [
    "Start with the props passed to Directory. The count is a measure of calls, so it identifies repeated rendering without relying on the speed of the machine.~Bạn xem props truyền cho Directory trước. Bộ đếm đo số lời gọi nên phát hiện lượt render lặp mà không phụ thuộc tốc độ máy.",
    "The first render shows 200 contacts. A help toggle changes only the parent flag. The current list inputs still describe the same directory.~Lần đầu hiện 200 liên hệ. Bật trợ giúp chỉ đổi cờ ở cha. Đầu vào danh sách vẫn mô tả cùng danh bạ.",
    "React can skip Directory with memo when query and record keep the same values. A new callback created inside App would break that comparison.~React có thể bỏ qua Directory nhờ memo khi query và record giữ nguyên. Callback mới trong App sẽ làm phép so này thất bại.",
    "Typing B changes the query and the list must render again. The named field and status let the keyboard user follow this change without inspecting the rows.~Gõ B đổi từ khóa nên danh sách cần render lại. Ô có tên và status giúp khách dùng bàn phím theo dõi thay đổi mà không đọc hết các dòng.",
    "A comparison that always returns true fixes the help measurement but freezes the list. The missing search test exposes the stale count.~Phép so luôn trả true sửa số đo lúc mở trợ giúp nhưng làm danh sách đứng yên. Ca tìm không có kết quả phát hiện số cũ.",
    "Use the Profiler to measure actual render duration when you need to decide whether the saved calls justify memoization.~Bạn dùng Profiler đo thời gian render thực khi cần quyết định số lời gọi tiết kiệm được có đáng dùng memo không."
  ],
  "lead": "Compare the two child components and their inputs before deciding which subtree to measure.~Bạn so hai component con và đầu vào trước khi chọn cây cần đo.",
  "src": "import React from 'react';\nimport {Directory} from './components/Directory.jsx';\n\nexport default function App({record}){\n  const [query,set]=React.useState('');\n  const [help,toggle]=React.useState(false);\n  return <main>\n    <button onClick={()=>toggle(!help)} aria-expanded={help}>Giúp</button>\n    {help && <p>Nhập mã liên hệ</p>}\n    <label>Tìm<input value={query} onChange={e=>set(e.target.value)} /></label>\n    <Directory query={query} record={record} />\n  </main>;\n}",
  "files": {
    "src/components/Directory.jsx": "import React from 'react';\nimport {contacts} from '../lib/contacts.js';\n\nfunction Row({id,record}){\n  record(id);\n  return <li>{id}</li>;\n}\n\nexport const Directory=React.memo(function Directory({query,record}){\n  const visible=contacts.filter(id=>id.includes(query));\n  return <section>\n    <p role=\"status\">{visible.length} kết quả</p>\n    <ul>{visible.map(id=><Row key={id} id={id} record={record} />)}</ul>\n  </section>;\n});",
    "src/lib/contacts.js": "export const contacts=Array.from({length:200},(_,i)=>'B'+(i+1));"
  },
  "test": "test('keyboard and render counts',async()=>{\n  const log=[];\n  render(<App record={id=>log.push(id)} />);\n  expect(log).toHaveLength(200);\n  const u=user();\n  await u.tab();\n  await u.keyboard('{Enter}');\n  expect(log).toHaveLength(200);\n  await u.tab();\n  expect(document.activeElement).toBe(screen.getByLabelText('Tìm'));\n  await u.keyboard('B1');\n  expect(screen.getByRole('status').textContent).toBe('111 kết quả');\n  await u.keyboard('X');\n  expect(screen.getByRole('status').textContent).toBe('0 kết quả');\n});",
  "change": [
    "src/components/Directory.jsx",
    "React.memo(function Directory({query,record}){\n  const visible=contacts.filter(id=>id.includes(query));\n  return <section>\n    <p role=\"status\">{visible.length} kết quả</p>\n    <ul>{visible.map(id=><Row key={id} id={id} record={record} />)}</ul>\n  </section>;\n});",
    "(function Directory({query,record}){\n  const visible=contacts.filter(id=>id.includes(query));\n  return <section>\n    <p role=\"status\">{visible.length} kết quả</p>\n    <ul>{visible.map(id=><Row key={id} id={id} record={record} />)}</ul>\n  </section>;\n});",
    "React.memo(function Directory({query,record}){\n  const visible=contacts.filter(id=>id.includes(query));\n  return <section>\n    <p role=\"status\">{visible.length} kết quả</p>\n    <ul>{visible.map(id=><Row key={id} id={id} record={record} />)}</ul>\n  </section>;\n},()=>true);"
  ],
  "changes": [
    [
      "src/App.jsx",
      "<label>Tìm<input",
      "<label><input",
      "<label>Tra<input"
    ]
  ]
});
