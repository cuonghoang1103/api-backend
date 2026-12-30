import {stage} from './_cuoi.mjs';

export default stage('rx-bao-ve-du-an',35,{
  "title": "Defend the final project with reproducible evidence~Bảo vệ dự án cuối khóa bằng bằng chứng có thể chạy lại",
  "story": "A review panel asks how the project handles a failed booking and an unauthorized visit. The student needs evidence that another developer can reproduce.~Hội đồng hỏi dự án xử lý đặt lịch lỗi và truy cập thiếu quyền ra sao. Học viên cần bằng chứng mà lập trình viên khác có thể chạy lại.",
  "goals": [
    "Use the sample screen as a defense checklist. Replace its evidence with commands and observations from your own project.~Dùng màn hình mẫu làm danh sách bảo vệ. Thay bằng chứng bằng lệnh và kết quả từ dự án của bạn.",
    "Reproduce an access restriction, a booking conflict and keyboard navigation. Explain one trade-off for each.~Tái hiện kiểm quyền, xung đột lịch và điều hướng bàn phím. Giải thích một đánh đổi cho từng mục.",
    "Make each evidence item accessible from the keyboard. Run npm test to check the presentation component.~Cho mở từng mục bằng bàn phím. Chạy npm test để kiểm component trình bày.",
    "Present your project in three minutes and demonstrate one failure followed by recovery. Assess the evidence yourself.~Trình bày dự án trong ba phút và minh họa một lỗi rồi khôi phục. Bạn tự đánh giá bằng chứng."
  ],
  "example": [
    "The reviewer asks to reproduce a conflict without a live server.~Người duyệt yêu cầu tái hiện xung đột mà không cần máy chủ thật.",
    "The student runs a local check and explains the observed recovery.~Học viên chạy phép kiểm cục bộ và giải thích cách khôi phục quan sát được."
  ],
  "steps": [
    "Inspect the evidence records first. Each needs an action another developer can replay and an observation that can be independently checked.~Bạn xem các mục bằng chứng trước. Mỗi mục cần thao tác người khác lặp lại được và kết quả có thể kiểm độc lập.",
    "The initial screen lists three topics. When a reviewer opens one, the corresponding explanation should appear without hiding the others.~Màn hình đầu liệt kê ba chủ đề. Khi người duyệt mở một mục, lời giải thích tương ứng hiện mà không che các mục khác.",
    "For a conflict, point to the exact test command and show the first rejected slot. Explain why the UI keeps the name while clearing the time.~Với xung đột, bạn chỉ lệnh test cụ thể rồi cho xem giờ đầu bị từ chối. Giải thích vì sao giao diện giữ tên nhưng xóa giờ.",
    "For access control, distinguish the screen guard from server enforcement. For keyboard navigation, demonstrate a focus sequence and identify an alternative design.~Với kiểm quyền, bạn phân biệt cổng giao diện và kiểm máy chủ. Với bàn phím, bạn minh họa chuỗi tiêu điểm rồi nêu một thiết kế khác.",
    "A screenshot alone cannot establish the sequence of actions. The supplied suite checks the presentation and leaves the project evidence for human review.~Chỉ ảnh chụp không chứng minh được chuỗi thao tác. Bộ kiểm có sẵn kiểm phần trình bày và dành bằng chứng dự án cho người duyệt.",
    "Use a short recording with a written reproduction script if the reviewer cannot run the project during the meeting.~Bạn dùng video ngắn kèm hướng dẫn tái hiện nếu người duyệt không chạy được dự án trong buổi gặp."
  ],
  "lead": "Each item links a decision to a concrete check. Replace the sample evidence with your own project details.~Mỗi mục nối một quyết định với phép kiểm cụ thể. Bạn thay bằng chứng mẫu bằng chi tiết của dự án mình.",
  "src": "import React from 'react';\nimport {items} from './lib/evidence.js';\nexport default function App(){\n  return <main>\n    <h1>Bảo vệ dự án</h1>\n    {items.map(item=><details key={item.title}>\n      <summary>{item.title}</summary>\n      <p>{item.action}</p>\n      <p>{item.result}</p>\n      <p>{item.tradeoff}</p>\n    </details>)}\n  </main>;\n}",
  "files": {
    "src/lib/evidence.js": "export const items=[\n  {title:'Quyền',action:'npm test -- -t guest',result:'Khách gặp trang đăng nhập',tradeoff:'Máy chủ kiểm quyền cho từng yêu cầu'},\n  {title:'Xung đột',action:'npm test -- -t conflict',result:'Giữ tên, xóa giờ cũ',tradeoff:'Khách phải chọn lại giờ'},\n  {title:'Bàn phím',action:'Nhấn Tab rồi Enter',result:'Mở bảng trợ giúp',tradeoff:'Dùng nút HTML thay biểu tượng trần'}\n];"
  },
  "test": "import {items} from './lib/evidence.js';\ntest('walk through the evidence',async()=>{\n  render(<App />);\n  const u=user();\n  expect(items).toHaveLength(3);\n  for(const item of items){\n    const summary=screen.getByText(item.title);\n    expect(summary.tagName).toBe('SUMMARY');\n    expect(summary.getAttribute('tabindex')).not.toBe('-1');\n    await u.click(summary);\n    expect(summary.parentElement.open).toBe(true);\n    for(const field of ['action','result','tradeoff']){\n      expect(item[field].trim().length).toBeGreaterThan(5);\n      expect(screen.getByText(item[field])).toBeTruthy();\n    }\n  }\n});",
  "change": [
    "src/App.jsx",
    "<summary>{item.title}</summary>",
    "<span>{item.title}</span>",
    "<summary tabIndex={-1}>{item.title}</summary>"
  ],
  "changes": []
});
