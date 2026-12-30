import {mini,router,appFile as app} from './_cuoi.mjs';

export default mini('8-1-do','5 6 20','M',[
"Count the rows in a render sample~Đếm số dòng trong mẫu render",
"A developer compares two recordings. The summary includes the header in the row count.~Lập trình viên so hai bản ghi. Báo cáo đếm cả tiêu đề vào số dòng.",
"lines",
[201,6],
"lines - 1",
"lines",
"200",
"Subtract one header from the recorded line count.~Trừ một dòng tiêu đề khỏi số dòng đã ghi.",
"Inspect the calculation just below useState. React will run it again when lines changes, so it is the right place to look for a stale label.~Bạn xem phép tính ngay dưới useState. React chạy lại phép tính khi lines đổi, nên đây là chỗ cần xem nếu nhãn vẫn giữ giá trị cũ.",
"The summary counts visible rows. A header still takes work but belongs in a different measurement.~Báo cáo đếm dòng dữ liệu. Tiêu đề cũng tốn công render nhưng thuộc phép đo khác.",
"The fixed 200 passes the first sample and misses the shorter list.~Số 200 qua mẫu đầu nhưng trượt danh sách ngắn.",
"Count row events directly when the recorder distinguishes each component.~Bạn đếm trực tiếp sự kiện của dòng nếu bộ ghi phân biệt từng component."
],[
"Read Profiler measurements~Đọc số liệu Profiler",
"Locate the actualDuration field first. React 19.1.1 reports render time for the profiled subtree in a commit. These samples use fixed numbers.~Bạn xem actualDuration trước. React 19.1.1 báo thời gian render của cây con trong một lần commit. Hai mẫu dùng số cố định.",
["const event={actualDuration:4,baseDuration:18};\nevent.actualDuration","Which value describes this render?~Số nào mô tả lượt render này?","4|18|22|14","The base estimate describes rendering without optimizations. The actual time reflects work performed this time.~Ước tính cơ sở mô tả lượt render khi chưa tối ưu. Thời gian thực phản ánh công việc lần này."],
["const phases=['mount','update','update'];\nphases.filter(x=>x==='update').length","How many update commits were recorded?~Có bao nhiêu lần commit cập nhật?","2|3|1|0","Mount is the first appearance. The following two callbacks correspond to separate updates.~Mount là lần xuất hiện đầu. Hai lần gọi sau ứng với hai lần cập nhật riêng."]
],[
"c",
"Count list commits separately from the toolbar~Đếm lượt commit danh sách riêng với thanh công cụ",
"A developer clicks the toolbar and sees an extra list commit. The recorder surrounds the entire page.~Lập trình viên bấm thanh công cụ và thấy thêm lượt commit danh sách. Bộ ghi đang bao cả trang.",
"Profile only the list subtree.~Chỉ đo cây con danh sách.",
"Record its mount and one update when the filter changes.~Ghi lượt gắn đầu và một lượt cập nhật khi đổi bộ lọc.",
"The user opens Help and filters the list.~Người dùng mở trợ giúp rồi lọc danh sách.",
"The log contains mount and update.~Nhật ký có mount và update.",
"Inspect the children of Profiler. Its boundary determines which commits call the recorder.~Bạn xem con của Profiler. Ranh giới này quyết định lượt commit nào gọi bộ ghi.",
"On mount the list contains two names. The toolbar has its own state, so opening help changes only that child. The surrounding profiler still sees the commit.~Lúc gắn có hai tên. Thanh công cụ có state riêng nên mở trợ giúp chỉ đổi component đó. Profiler bao ngoài vẫn thấy lượt commit.",
"Now the filter changes the rows from two to one. This update belongs to the list and the recorder should retain it.~Khi lọc, số dòng giảm từ hai còn một. Cập nhật này thuộc danh sách nên bộ ghi cần giữ lại.",
"Place the toolbar beside the boundary. Keep the filter inside the measured subtree so the change remains observable.~Bạn đặt thanh công cụ ngoài ranh giới. Giữ bộ lọc trong cây được đo để thấy thay đổi.",
"Skipping every update hides the filter action. The second assertion checks its phase separately.~Bỏ mọi cập nhật làm mất thao tác lọc. Dòng kiểm thứ hai xét riêng pha này.",
"Use separate profilers for independent subtrees when both contribute to a slow interaction.~Bạn đặt Profiler riêng cho từng cây nếu cả hai cùng làm thao tác chậm.",
"import React from 'react';\nfunction Toolbar(){\n  const [show,set]=React.useState(false);\n  return <button onClick={()=>set(!show)}>{show?'Đóng':'Trợ giúp'}</button>;\n}\nfunction Rows(){\n  const [only,set]=React.useState(false);\n  return <section>\n    <button onClick={()=>set(!only)}>Lọc</button>\n    <p>An</p>\n    {!only && <p>Hà</p>}\n  </section>;\n}\nexport default function App({record}){\n  return <main>\n    <Toolbar />\n    <React.Profiler id=\"rows\" onRender={record}>\n      <Rows />\n    </React.Profiler>\n  </main>;\n}",
"test('record list work',async()=>{\n  const phases=[];\n  render(<App record={(_,phase)=>phases.push(phase)} />);\n  const u=user();\n  await u.click(button('Trợ giúp'));\n  expect(phases).toEqual(['mount']);\n  await u.click(button('Lọc'));\n  expect(phases).toEqual(['mount','update']);\n});",
[app,"<Toolbar />\n    <React.Profiler id=\"rows\" onRender={record}>",
"<React.Profiler id=\"rows\" onRender={record}>\n      <Toolbar />",
"<Toolbar />\n    <React.Profiler id=\"rows\" onRender={()=>record('rows','mount')}>"],
{}
]);
