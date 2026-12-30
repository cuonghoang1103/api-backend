import { moduleOf, project, text, hidden, click } from './_moi.mjs';

import {options,checks,request,loader,panel,app} from './_fetch.mjs';

const api = request.replace('return response.json();',`const data=await response.json();
  if(!data || typeof data.name!=='string'){
    throw new Error('Thiếu tên bến');
  }
  return {name:data.name};`);
const hook = loader.replace('    readStand(id,signal).then(data=>{',`    async function load(){
      const data=await readStand(id,signal);
      if(signal.aborted) return;
      setResult({stage:'ready',name:data.name});
    }
    load().catch(()=>{`).replace("      if (!signal.aborted) setResult({stage:'ready',name:data.name});\n    }).catch(()=>{\n",'');
const board=app;
export default moduleOf('rx-moc-6','52','H',[
project('Station directory with cancellation and recovery~Danh bạ bến có hủy yêu cầu và khôi phục sau lỗi',
board.replace('export default',`import { useStand } from './lib/useStand';
import { Panel } from './components/Panel';

export default`),
["<Panel result={result} retry={retry} />","<Panel result={result} />","<Panel result={result} retry={()=>retry} />"],
'A railway operator tests a station directory against a simulated Spring Boot service. A request can fail or finish after a later choice. Staff need a visible retry action and a reliable final name.~Nhân viên vận hành thử danh bạ bến với dịch vụ Spring Boot mô phỏng. Một yêu cầu có thể lỗi hoặc hoàn tất sau lần chọn mới. Nhân viên cần nút thử lại và tên bến chính xác.',
['In readStand reject unsuccessful HTTP responses and invalid records. Accept an empty name as a valid response.~Trong readStand, bạn từ chối phản hồi HTTP lỗi và bản ghi sai cấu trúc. Tên rỗng vẫn là dữ liệu hợp lệ.',
'In useStand cancel obsolete requests and guard both success and failure. Retry the same station with a fresh controller.~Trong useStand, bạn hủy yêu cầu cũ và chặn cả kết quả lẫn lỗi đến muộn. Khi thử lại cùng bến, hãy tạo bộ điều khiển mới.',
'In Panel show Đang tải, Không tải được with Thử lại, the current station name or Chưa có tên. Wire the retry callback through App.~Trong Panel, bạn hiện “Đang tải”, “Không tải được” kèm nút “Thử lại”, tên bến hoặc “Chưa có tên”. App phải truyền hàm thử lại xuống Panel.'],
['The operator selects Giữa, sees a failure and clicks Thử lại.~Nhân viên chọn “Giữa”, thấy lỗi rồi bấm “Thử lại”.','The next reply displays Bến giữa.~Phản hồi tiếp theo hiển thị “Bến giữa”.'],
['Draw the data path from App through the hook and request function. Keep the selected station in App so the heading can change before the reply arrives.~Bạn vẽ đường đi của dữ liệu từ App qua hook và hàm gửi yêu cầu. App giữ mã bến để tiêu đề đổi ngay khi nhân viên chọn, trước lúc phản hồi tới.',
'Check the HTTP status first. Then inspect the shape of the parsed data. A missing name indicates an invalid response, whereas an empty string is allowed.~Bạn kiểm mã HTTP trước rồi xem cấu trúc dữ liệu đã đọc. Nếu thiếu trường tên thì phản hồi sai, còn tên là chuỗi rỗng vẫn hợp lệ.',
'Give every setup a fresh cancellation signal. The old request can still finish in the simulator, so check its captured signal before updating the visible result.~Mỗi lần thiết lập cần tín hiệu hủy riêng. Trong bộ mô phỏng, lượt cũ vẫn có thể hoàn tất nên bạn phải kiểm tín hiệu đã giữ trước khi cập nhật.',
'The retry callback increments the attempt counter. Passing it through App lets the error control start a new request without changing the current station.~Hàm thử lại tăng số lượt. Khi App truyền hàm xuống, nút trong vùng lỗi có thể gửi lại yêu cầu mà không đổi bến hiện tại.',
'Returning the retry function from another arrow does not invoke it. The retry check stays on the error screen and never reaches Bến giữa.~Nếu hàm mũi tên chỉ trả về retry thì nó chưa gọi hàm đó. Ca thử lại sẽ dừng ở màn hình lỗi và không hiện “Bến giữa”.',
'Use a TanStack Query client for a larger directory that needs shared caching. The sandbox exposes every stage explicitly using local React state.~Với danh bạ lớn cần bộ nhớ đệm chung, bạn có thể dùng TanStack Query. Bài trong khung chấm mô tả rõ từng bước bằng state React cục bộ.'],
[...checks.map(k=>k.kiem==='ma-nguon'?{...k,tep:'src/lib/useStand.js'}:k),hidden(text('h1','Bến B',click('button'))),hidden({...text('[role="alert"]','Không tải được',click('button')),fetchGia:{'/api/stands/B':{json:{id:'B'}}}})],
{
'src/lib/readStand.js':api,
'src/lib/useStand.js':"import React from 'react';\nimport {readStand} from './readStand';\n\n"+hook,
'src/components/Panel.jsx':"import React from 'react';\n\n"+panel
},{...options,startChanges:[
['src/lib/readStand.js',"if (!response.ok) throw new Error('Không tải được');",''],
['src/lib/useStand.js','if(signal.aborted) return;',''],
['src/lib/useStand.js','return ()=>controller.abort();',''],
['src/components/Panel.jsx',"'Chưa có tên'","'Đang tải'"]
]})
]);
