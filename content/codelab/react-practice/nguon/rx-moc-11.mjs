import {stage} from './_cuoi.mjs';

export default stage('rx-moc-11',40,{
  "title": "Recover one failing appointment panel~Khôi phục riêng bảng lịch hẹn bị lỗi",
  "story": "A broken appointment record makes the whole console blank. The clerk still needs navigation and a way to open the next record.~Một lịch hẹn lỗi làm cả màn hình trắng. Nhân viên vẫn cần điều hướng và cách mở hồ sơ tiếp theo.",
  "goals": [
    "Isolate render errors inside the record panel.~Cô lập lỗi render trong bảng hồ sơ.",
    "Keep navigation and the switcher available.~Giữ điều hướng và bộ chuyển dùng được.",
    "Reset the boundary on an ID change and focus the recovered editor.~Đặt lại ranh giới khi đổi mã rồi đưa tiêu điểm tới trình sửa đã khôi phục."
  ],
  "example": [
    "The clerk opens record B, then switches to A.~Nhân viên mở hồ sơ B rồi chuyển sang A.",
    "Only the appointment panel shows an error and the next record loads normally.~Chỉ bảng lịch hẹn báo lỗi, hồ sơ tiếp theo mở bình thường."
  ],
  "steps": [
    "Inspect the boundary placement first. React can replace a failing subtree with a fallback only when an ancestor catches the render error.~Bạn xem vị trí ranh giới trước. React chỉ thay cây lỗi bằng nội dung dự phòng khi có tổ tiên bắt lỗi render.",
    "Record A initially renders an editor. Selecting B causes the record component to throw. The boundary stores a failure flag and renders an alert instead.~Hồ sơ A ban đầu hiện trình sửa. Chọn B khiến component hồ sơ ném lỗi. Ranh giới lưu cờ lỗi rồi hiện cảnh báo.",
    "The switcher remains mounted because it is outside the boundary. Returning to A changes the key so React creates a fresh boundary with its initial state.~Bộ chuyển vẫn được gắn vì nằm ngoài ranh giới. Về A đổi key nên React tạo ranh giới mới với state ban đầu.",
    "After the recovered input mounts, the effect reads its ref and focuses it. A class is required here for the built-in error boundary API.~Sau khi ô khôi phục được gắn, effect đọc ref và đưa tiêu điểm vào ô. API ranh giới lỗi tích hợp ở đây cần class.",
    "Keying only the editor cannot reset a boundary that has already stopped rendering its children. The recovery test catches this.~Chỉ đặt key cho trình sửa không đặt lại được ranh giới đã ngừng render con. Test khôi phục phát hiện lỗi này.",
    "Use a boundary package with a reset callback when several failure states need explicit retry actions. The callback can also request a clean copy of the record.~Bạn dùng thư viện ranh giới có callback đặt lại khi nhiều lỗi cần thao tác thử lại riêng."
  ],
  "lead": "The boundary surrounds only the record. The switcher and navigation remain outside it.~Ranh giới chỉ bao hồ sơ. Bộ chuyển và điều hướng vẫn ở ngoài.",
  "src": "import React from 'react';\nimport {Boundary} from './components/Boundary.jsx';\nimport {Editor} from './components/Editor.jsx';\nexport default function App(){\n  const [id,set]=React.useState('A');\n  return <main>\n    <nav aria-label=\"Hồ sơ\">\n      <button onClick={()=>set('A')}>A</button>\n      <button onClick={()=>set('B')}>B</button>\n    </nav>\n    <Boundary key={id}>\n      <Editor id={id} />\n    </Boundary>\n  </main>;\n}",
  "files": {
    "src/components/Boundary.jsx": "import React from 'react';\n\nexport class Boundary extends React.Component {\n  state={failed:false};\n  static getDerivedStateFromError(){\n    return {failed:true};\n  }\n  render(){\n    if(this.state.failed) return <p role=\"alert\">Không đọc được hồ sơ</p>;\n    return this.props.children;\n  }\n}",
    "src/components/Editor.jsx": "import React from 'react';\nexport function Editor({id}){\n  const field=React.useRef(null);\n  React.useEffect(()=>{field.current?.focus();},[]);\n  if(id==='B') throw Error('Invalid fixture');\n  return <label>Ghi chú<input ref={field} /></label>;\n}"
  },
  "test": "test('isolate and recover',async()=>{\n  const u=user();\n  render(<App />, {onCaughtError:()=>{}});\n  await u.click(button('B'));\n  expect(screen.getByRole('alert').textContent).toBe('Không đọc được hồ sơ');\n  expect(screen.getByRole('navigation')).toBeTruthy();\n  await u.click(button('A'));\n  expect(screen.queryByRole('alert')).toBeNull();\n  expect(document.activeElement).toBe(screen.getByLabelText('Ghi chú'));\n});",
  "change": [
    "src/App.jsx",
    "<Boundary key={id}>",
    "<Boundary>",
    "<Boundary key=\"fixed\">"
  ],
  "changes": [
    [
      "src/components/Editor.jsx",
      "field.current?.focus();",
      "void 0;",
      "field.current?.blur();"
    ]
  ]
});
