import {stage} from './_cuoi.mjs';

export default stage('rx-moc-9',36,{
  "title": "Write a booking test that rejects a faulty confirmation~Viết test đặt lịch bắt lỗi xác nhận sai",
  "story": "The team has a passing test for the booking screen. A release still confirmed a slot that the server had rejected.~Nhóm có test đạt cho màn hình đặt lịch. Một bản phát hành vẫn xác nhận giờ mà máy chủ đã từ chối.",
  "goals": [
    "Exercise a rejected appointment with the supplied service.~Thử lịch bị từ chối bằng dịch vụ có sẵn.",
    "Check the alert and the absence of confirmation.~Kiểm cảnh báo và việc chưa có xác nhận.",
    "Choose another slot and verify the final confirmation.~Chọn giờ khác rồi kiểm xác nhận cuối.",
    "Run npm run check and verify that the deliberately faulty version fails.~Chạy npm run check và xác nhận bản cài lỗi bị phát hiện."
  ],
  "example": [
    "A patient selects a taken slot and then an available one.~Khách chọn giờ đã hết rồi chọn giờ còn trống.",
    "The first attempt shows an alert and only the second shows confirmation.~Lượt đầu hiện cảnh báo và chỉ lượt hai có xác nhận."
  ],
  "steps": [
    "Inspect the branch that maps 409 to the visible status. The faulty version skips this branch and announces success for every response.~Bạn xem nhánh chuyển 409 thành trạng thái hiển thị. Bản lỗi bỏ qua nhánh này và báo thành công với mọi phản hồi.",
    "Initially neither time is selected and the submit button is disabled. Selecting 09:00 makes it possible to send the first request.~Ban đầu chưa chọn giờ và nút gửi bị khóa. Chọn 09:00 cho phép gửi lần đầu.",
    "The service returns 409. React renders an alert, so the test should look for that alert before trying another time.~Dịch vụ trả 409. React hiện cảnh báo nên test cần tìm cảnh báo trước khi thử giờ khác.",
    "The next selection clears the previous message. On 11:00 the service accepts the booking and the heading confirms that slot.~Lựa chọn tiếp theo xóa thông báo cũ. Với 11:00 dịch vụ nhận lịch và tiêu đề xác nhận giờ ấy.",
    "A test that tries only 11:00 passes both versions. Running against the mutant shows whether the test distinguishes a true confirmation from a false one.~Test chỉ thử 11:00 qua cả hai bản. Chạy với bản cài lỗi cho biết test có phân biệt xác nhận đúng và sai không.",
    "If the service becomes asynchronous, wait for the alert and heading with findByRole before checking their text. Keep the first assertion before the retry.~Nếu dịch vụ chuyển sang bất đồng bộ, bạn đợi cảnh báo và tiêu đề bằng findByRole trước khi kiểm chữ."
  ],
  "lead": "Read the test in the same order as the patient’s actions. The two assertions after the first click distinguish the versions.~Bạn đọc test theo thứ tự thao tác của khách. Hai dòng kiểm sau cú bấm đầu phân biệt hai phiên bản.",
  "src": "import React from 'react';\nimport {book} from './lib/service.js';\nimport {Result} from './components/Result.jsx';\nexport default function App(){\n  const [slot,select]=React.useState('');\n  const [status,set]=React.useState(0);\n  function choose(time){\n    select(time);\n    set(0);\n  }\n  return <main>\n    {['09:00','11:00'].map(t=><button key={t} onClick={()=>choose(t)}>{t}</button>)}\n    <button disabled={!slot} onClick={()=>set(book(slot))}>Đặt</button>\n    <Result status={status} slot={slot} />\n  </main>;\n}",
  "files": {
    "src/lib/service.js": "export function book(slot){\n  if(process.env.MUTANT) return 200;\n  return slot==='09:00' ? 409 : 200;\n}",
    "src/components/Result.jsx": "import React from 'react';\nexport function Result({slot,status}){\n  if(status===409) return <p role=\"alert\">Hết giờ</p>;\n  if(status===200) return <h1>Đã đặt {slot}</h1>;\n  return null;\n}"
  },
  "test": "test('recover from a conflict',async()=>{\n  render(<App />);\n  const u=user();\n  expect(button('Đặt').disabled).toBe(true);\n  await u.click(button('09:00'));\n  await u.click(button('Đặt'));\n  expect(screen.getByRole('alert').textContent).toBe('Hết giờ');\n  expect(screen.queryByRole('heading')).toBeNull();\n  await u.click(button('11:00'));\n  await u.click(button('Đặt'));\n  expect(screen.getByRole('heading').textContent).toBe('Đã đặt 11:00');\n  expect(screen.queryByRole('alert')).toBeNull();\n});",
  "change": [
    "src/App.test.jsx",
    "await u.click(button('09:00'));\n  await u.click(button('Đặt'));\n  expect(screen.getByRole('alert').textContent).toBe('Hết giờ');\n  expect(screen.queryByRole('heading')).toBeNull();",
    "// add a conflict case",
    "await u.click(button(\"09:00\"));\n  await u.click(button(\"Đặt\"));"
  ],
  "changes": []
});
