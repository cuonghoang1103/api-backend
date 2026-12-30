import {stage} from './_cuoi.mjs';

export default stage('rx-moc-12',42,{
  "title": "Preview a rename and recover from a rejected action~Xem trước tên mới và khôi phục khi action bị từ chối",
  "story": "A clerk renames a shelf. The team wants immediate feedback while the service checks the new name, with a clear recovery if the service refuses it.~Nhân viên đổi tên kệ. Nhóm muốn thấy tên ngay khi dịch vụ đang kiểm, đồng thời cần cách khôi phục rõ ràng khi bị từ chối.",
  "goals": [
    "Keep the last confirmed name in action state.~Giữ tên được xác nhận gần nhất trong state action.",
    "Preview the submitted name with useOptimistic while the request is pending.~Xem trước tên gửi bằng useOptimistic trong lúc chờ.",
    "Disable the button until completion and report rejection without changing the confirmed name.~Khóa nút đến lúc hoàn tất và báo từ chối mà không đổi tên đã xác nhận.",
    "Verify a successful rename and a separate rejected one with controlled promises.~Kiểm một lần đổi thành công và một lần bị từ chối riêng bằng promise điều khiển được."
  ],
  "example": [
    "The clerk submits B and the service rejects it.~Nhân viên gửi B và dịch vụ từ chối.",
    "The preview shows B while waiting. After failure it restores A and shows an alert.~Lúc chờ bản xem trước hiện B. Sau lỗi ứng dụng khôi phục A và báo lỗi."
  ],
  "steps": [
    "Inspect the action return value first. Once the action finishes, React uses that value as the new source for the optimistic preview.~Bạn xem giá trị action trả về trước. Khi action hoàn tất, React dùng giá trị đó làm nguồn mới cho bản xem trước lạc quan.",
    "The first render shows A. Submitting B invokes the action with the previous state containing A and the form data containing B.~Lần render đầu hiện A. Gửi B gọi action với state trước chứa A và dữ liệu form chứa B.",
    "The optimistic setter runs inside the action. React shows B while the promise is pending and the submit child reads pending from its enclosing form.~Hàm cập nhật lạc quan chạy trong action. React hiện B khi promise chờ và nút con đọc pending của form bao ngoài.",
    "Success returns B as confirmed. Rejection returns the previous name and an error flag, so the temporary preview disappears when the action completes.~Thành công trả B làm tên xác nhận. Từ chối trả tên trước và cờ lỗi nên bản xem trước tạm biến mất khi action xong.",
    "Updating the confirmed name before the service settles prevents rollback. The rejection test checks the final heading as well as the alert.~Đổi tên xác nhận trước khi dịch vụ trả lời làm mất khả năng hoàn tác. Test từ chối kiểm cả tiêu đề cuối và cảnh báo.",
    "For a destructive operation, wait for confirmation before removing the item from view. The user may need the original item to recover from an error.~Với thao tác xóa, bạn có thể đợi xác nhận trước khi bỏ mục khỏi màn hình."
  ],
  "lead": "Read the optimistic setter and the returned action state together. They serve different moments of the same submission.~Bạn đọc hàm cập nhật lạc quan cùng state action trả về. Hai giá trị phục vụ hai thời điểm của cùng lượt gửi.",
  "src": "import React,{useActionState,useOptimistic} from 'react';\nimport {SaveButton} from './components/SaveButton.jsx';\nimport {commit} from './lib/rename.js';\n\nexport default function App({save}){\n  const [state,action]=useActionState(async(previous,data)=>{\n    const name=data.get('name').trim();\n    preview(name);\n    return commit(previous,name,save);\n  },{name:'A',error:false});\n  const [shown,preview]=useOptimistic(state.name,(_,name)=>name);\n  return <main>\n    <h1>{shown}</h1>\n    {state.error && <p role=\"alert\">Không lưu được</p>}\n    <form action={action}>\n      <label>Tên<input name=\"name\" required /></label>\n      <SaveButton />\n    </form>\n  </main>;\n}",
  "files": {
    "src/components/SaveButton.jsx": "import React from 'react';\nimport {useFormStatus} from 'react-dom';\nexport function SaveButton(){\n  const {pending}=useFormStatus();\n  return <button disabled={pending}>{pending?'Đang lưu':'Lưu'}</button>;\n}",
    "src/lib/rename.js": "export async function commit(previous,name,save){\n  try{\n    await save(name);\n    return {name,error:false};\n  }catch{\n    return {name:previous.name,error:true};\n  }\n}"
  },
  "test": "test.each([true,false])('rename %s',async ok=>{\n  let settle;\n  const save=()=>new Promise((resolve,reject)=>{settle=ok?resolve:reject;});\n  render(<App save={save} />);\n  const u=user();\n  await u.type(screen.getByLabelText('Tên'),'B');\n  await u.click(button('Lưu'));\n  expect(screen.getByRole('heading').textContent).toBe('B');\n  expect(button('Đang lưu').disabled).toBe(true);\n  await act(async()=>settle());\n  expect(screen.getByRole('heading').textContent).toBe(ok?'B':'A');\n  expect(Boolean(screen.queryByRole('alert'))).toBe(!ok);\n  expect(button('Lưu').disabled).toBe(false);\n});",
  "change": [
    "src/App.jsx",
    "preview(name);",
    "// preview the change",
    "preview(state.name);"
  ],
  "changes": [
    [
      "src/lib/rename.js",
      "return {name:previous.name,error:true};",
      "return {name,error:true};",
      "return {name:previous.name,error:false};"
    ]
  ]
});
