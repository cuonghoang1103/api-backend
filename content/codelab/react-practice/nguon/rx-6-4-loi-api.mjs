import { caseFile, topic, lesson, q, text, prop, count, hidden, click } from './_moi.mjs';

import {shared,options,checks} from './_fetch.mjs';
export default lesson('rx-6-4-loi-api','5 7 17 19 25','EEMMH',
'A public station board must explain failure, waiting and missing data clearly. Staff need a recovery path after a temporary outage.~Bảng thông tin bến phải phân biệt lỗi, đang chờ và thiếu dữ liệu. Nhân viên cần cách thử lại sau sự cố tạm thời.',
topic('Choosing whether to retry and what to display~Chọn lúc thử lại và thông báo cần hiện',
'A reviewer checks the retry policy before a public release. An empty response must remain distinguishable from a failed request.~Người duyệt kiểm chính sách thử lại trước khi phát hành. Phản hồi rỗng phải phân biệt được với yêu cầu thất bại.',
q("const retry=(status,n)=>status>=500 && n<2;\n[retry(404,0),retry(503,1),retry(503,2)].join(', ')",'In TanStack Query 5.103.2 a custom retry function receives the failure count and the error. Which calls pass this simplified policy?~Trong TanStack Query 5.103.2, hàm retry tự viết nhận số lần thất bại và lỗi. Lời gọi nào qua quy tắc rút gọn này?','false, true, false|true, true, false|false, false, true|false, true, true','The 404 fails the status rule. The first 503 qualifies, and the final 503 reaches the limit.~Mã 404 không đạt điều kiện trạng thái. Mã 503 đầu được thử lại, còn lần cuối đã tới giới hạn.'),
q("const rows=[];\nconst error=true;\nerror?'Lỗi':rows.length?'Có dữ liệu':'Rỗng'",'What message appears?~Màn hình hiện thông báo nào?','Lỗi|Rỗng|Có dữ liệu|undefined','The error branch takes priority over checking the length of the result array.~Chương trình xét lỗi trước khi kiểm số phần tử trong mảng kết quả.'),
'The policy combines a status check with an attempt limit. A temporary service failure can be retried, but a missing resource or an exhausted allowance needs a different recovery path.~Chính sách kết hợp mã trạng thái và giới hạn số lượt. Lỗi dịch vụ tạm thời có thể thử lại. Tài nguyên bị thiếu hoặc lượt thử đã hết cần hướng xử lý khác.',
'Checking only the attempt number would permit the missing resource to retry. Checking only the response code would allow the third request even though the allocated retries have already been used.~Nếu chỉ kiểm số lượt, tài nguyên bị thiếu vẫn được thử lại. Nếu chỉ kiểm mã, ứng dụng vẫn cho thử lần ba dù đã dùng hết lượt.',
'Offer a manual retry when staff can verify that the service has recovered. Automatic retries need a deliberate limit and a policy for permanent errors.~Bạn có thể cho phép nhân viên thử lại khi dịch vụ đã khôi phục. Nếu thử tự động, cần đặt giới hạn và quy tắc riêng cho lỗi lâu dài.'),
[
caseFile('a','Distinguishing an empty response from an error~Phân biệt phản hồi rỗng và lỗi',`
export default function App(){
  const [error,setError]=React.useState(false);
  return <main>
    <button onClick={()=>setError(!error)}>Đổi</button>
    <p>{error?'Lỗi':'Chưa có dữ liệu'}</p>
  </main>;
}`,["error?'Lỗi':'Chưa có dữ liệu'","'Chưa có dữ liệu'","error?'Chưa có dữ liệu':'Lỗi'"],
'A visitor sees the empty message during an outage. They leave before the service returns.~Khách thấy thông báo rỗng khi dịch vụ gặp sự cố. Họ rời đi trước khi dịch vụ hoạt động trở lại.',
['Show Lỗi when the failure flag is true and Chưa có dữ liệu otherwise. Keep the existing switch.~Khi cờ lỗi đúng, màn hình phải ghi “Lỗi”. Các trường hợp khác hiện “Chưa có dữ liệu”. Giữ nút đổi trạng thái.'],
['The visitor clicks Đổi once.~Khách bấm “Đổi” một lần.','The message changes to Lỗi.~Thông báo đổi thành “Lỗi”.'],
['Read the starting flag in the component. Before the first click the request succeeded with an empty result, so the initial message describes missing data.~Bạn đọc cờ ban đầu trong component. Trước lần bấm đầu, yêu cầu đã thành công nhưng kết quả rỗng nên thông báo mô tả tình trạng chưa có dữ liệu.',
'Each subsequent click reverses the same boolean. The text should follow its new value rather than the number of earlier clicks.~Mỗi cú bấm đảo cùng một giá trị đúng sai. Chữ trên màn hình phải theo giá trị mới thay vì dựa vào số lần bấm trước đó.',
'Use the error flag as the condition for the two visible messages. The first branch must describe failure and the second must describe a successful empty result.~Bạn dùng cờ lỗi làm điều kiện chọn thông báo. Nhánh đầu mô tả lỗi, nhánh còn lại mô tả yêu cầu thành công nhưng không có dữ liệu.',
'When the user presses the button again, the flag becomes false. The paragraph now returns to its initial message without a separate text setter.~Khi người dùng bấm lần nữa, cờ trở về false. Đoạn văn hiện lại nội dung ban đầu mà không cần hàm đặt chữ riêng.',
'Reversing the branches displays the wrong message after the first switch. The hidden second switch also expects the original empty state.~Nếu đảo hai nhánh, thông báo sai ngay lần đổi đầu. Ca ẩn đổi lần thứ hai còn mong đợi trạng thái rỗng ban đầu.',
'Represent several distinct outcomes with a named status when a screen also supports loading and successful data. Two cases need only one boolean.~Nếu màn hình có thêm lúc tải và lúc có dữ liệu, bạn có thể dùng trạng thái có tên. Hai trường hợp ở đây chỉ cần một cờ.'],
[text('p','Chưa có dữ liệu'),text('p','Lỗi',click('button')),hidden(text('p','Chưa có dữ liệu',click('button'),click('button')))]),
caseFile('e','Retry control missing on an unavailable station~Bến gặp lỗi nhưng thiếu nút thử lại',shared,
['<button onClick={retry}>Thử lại</button>','<button>Thử lại</button>','<button onClick={()=>retry}>Thử lại</button>'],
'A visitor sees a failure message on the station board. Clicking the retry control leaves the same alert onscreen.~Khách thấy lỗi trên bảng bến. Khi họ bấm thử lại, cảnh báo vẫn nằm trên màn hình.',
['Keep the failure alert and wire its retry button to the supplied handler. A successful retry replaces the error and removes the control.~Giữ cảnh báo lỗi và gắn hàm xử lý cho nút thử lại. Khi thành công, chương trình thay lỗi bằng dữ liệu mới và bỏ nút.','Preserve the loading state, empty state and cancellation of obsolete requests.~Giữ trạng thái chờ, trạng thái rỗng và cơ chế hủy yêu cầu cũ.'],
['The visitor chooses Giữa and presses Thử lại.~Khách chọn “Giữa” rồi bấm “Thử lại”.','The board eventually displays Bến giữa.~Sau khi nhận phản hồi, bảng ghi “Bến giữa”.'],
['Start in Panel and follow the callback prop back to the hook. The button must invoke the action that increases the attempt number, not merely display its label.~Bạn bắt đầu từ Panel rồi lần ngược prop hàm về hook. Nút phải gọi được thao tác tăng lượt thử để chương trình gửi lại yêu cầu.',
'The error section should disappear after a successful retry because the same result object controls the alert and the retry button together.~Khi thử lại thành công, vùng lỗi phải biến mất. Cùng một object kết quả điều khiển cả cảnh báo lẫn nút thử lại.',
'The hook already handles the new request using the attempt dependency. Passing its callback directly lets React invoke the function on a real click.~Hook đã dùng số lượt làm giá trị phụ thuộc để gửi yêu cầu mới. Khi truyền trực tiếp hàm, React gọi hàm đó lúc khách bấm.',
'During loading the user sees a status message. A successful response then displays the station name, and an empty response uses the separate fallback text.~Trong lúc chờ, khách thấy thông báo tiến độ. Khi thành công, ứng dụng hiện tên bến. Nếu bến chưa có tên, ứng dụng dùng thông báo riêng.',
'Returning the callback from an arrow leaves the request untouched. The retry check waits for Bến giữa and catches the inactive button.~Nếu hàm mũi tên chỉ trả về retry, yêu cầu không chạy. Ca thử lại chờ “Bến giữa” và phát hiện nút không hoạt động.',
'Use a wrapper when the retry function needs an argument such as a station id. The current hook already knows the active station.~Khi hàm cần đối số như mã bến, bạn có thể dùng hàm bọc. Hook hiện tại đã biết bến đang chọn.'],
[...checks,hidden(count('section button',0,click('button',1),click('section button'),{hanhDong:'cho',ms:60}))],options),
caseFile('c','Showing a refresh warning without clearing the list~Báo lỗi làm mới mà vẫn giữ danh sách',`
export default function App(){
  const [name,setName]=React.useState('');
  const [failed,setFailed]=React.useState(false);
  function report(){
    setFailed(true);
  }
  return <main>
    <button onClick={()=>{setName('Bến A');setFailed(false)}}>Nhận</button>
    <button onClick={report}>Lỗi</button>
    <h2>{name || 'Chưa có'}</h2>
    {failed && <p role="alert">{name?'Dữ liệu cũ':'Không tải được'}</p>}
  </main>;
}`,['setFailed(true);',"setName('');setFailed(true);",'setFailed(Boolean(name));'],
'The operator loses a useful station name when a background refresh fails. On the first load, a failure needs a different warning.~Nhân viên mất tên bến đang dùng khi lượt làm mới thất bại. Nếu lỗi xảy ra lúc tải lần đầu, ứng dụng cần báo khác.',
['Keep the previous station name when a refresh fails. Announce Dữ liệu cũ if a name exists and Không tải được otherwise.~Khi làm mới thất bại, bạn giữ tên bến trước đó. Nếu có tên, ứng dụng báo “Dữ liệu cũ”. Nếu chưa có, ứng dụng báo “Không tải được”.','Clear the error after a successful response.~Sau phản hồi thành công, ứng dụng phải xóa lỗi.'],
['The operator receives station A and triggers an error.~Nhân viên bấm “Nhận” rồi “Lỗi”.','The heading stays Bến A and the alert reads Dữ liệu cũ.~Tiêu đề vẫn là “Bến A” và cảnh báo ghi “Dữ liệu cũ”.'],
['Find the two state values in the page. One holds the last successful data, and the other tells the user that the most recent request failed.~Bạn tìm hai state trên trang. Một biến giữ dữ liệu thành công gần nhất, biến kia cho biết yêu cầu vừa rồi đã thất bại.',
'The failure handler only needs to report a failed request. The previous name remains useful until a later response supplies a replacement.~Hàm báo lỗi chỉ cần ghi nhận yêu cầu thất bại. Tên bến trước vẫn hữu ích cho tới khi phản hồi mới cung cấp tên thay thế.',
'Keep the existing name untouched. The conditional alert can then distinguish between a failed first load and a failed refresh of data already on the screen.~Bạn giữ nguyên tên đã có. Điều kiện trong alert có thể phân biệt lỗi tải đầu với lỗi làm mới dữ liệu đang hiển thị.',
'The success handler writes a new name and clears the error flag. The next render removes the warning without affecting the heading.~Hàm nhận thành công ghi tên mới rồi xóa cờ lỗi. Lần render sau bỏ cảnh báo nhưng vẫn hiện tiêu đề.',
'Setting failure only when a name exists hides the first failure. The hidden cold-start check expects a visible error before any successful response.~Nếu chỉ báo lỗi khi đã có tên, lần tải đầu thất bại sẽ không có cảnh báo. Ca ẩn kiểm ngay khi chưa có phản hồi thành công.',
'Clear cached data when retaining it would expose outdated permissions. For a public station name the stale warning gives readers the necessary context.~Nếu dữ liệu cũ liên quan quyền truy cập, bạn có thể xóa nó. Với tên bến công khai, thông báo dữ liệu cũ giúp người đọc hiểu tình trạng.'],
[text('h2','Bến A',click('button'),click('button',1)),text('[role="alert"]','Dữ liệu cũ',click('button'),click('button',1)),hidden(text('[role="alert"]','Không tải được',click('button',1))),hidden(count('[role="alert"]',0,click('button',1),click('button')))]),
caseFile('d','Limiting automatic retries after service errors~Giới hạn lượt thử tự động khi dịch vụ lỗi',`
function canRetry(status,attempt){
  return status>=500 && attempt<2;
}
export default function App(){
  const [attempt,setAttempt]=React.useState(0);
  const [status,setStatus]=React.useState(503);
  const allowed=canRetry(status,attempt);
  return <main>
    <button onClick={()=>setStatus(404)}>404</button>
    <button onClick={()=>setStatus(503)}>503</button>
    <button disabled={!allowed} onClick={()=>setAttempt(attempt+1)}>Thử lại</button>
    <p role="status">{allowed?'Có thể thử':'Dừng'} · {attempt}</p>
  </main>;
}`,['status>=500 && attempt<2','attempt<2','status>=500'],
'A reviewer tests a retry policy with fixed server responses. The client keeps offering another attempt even for a missing resource.~Người duyệt thử chính sách với phản hồi máy chủ cố định. Ứng dụng vẫn cho thử lại khi tài nguyên không tồn tại.',
['Allow up to two retries for 503 and none for 404. Show the count and disable the button when the policy stops.~Với 503, bạn cho thử lại tối đa hai lần. Với 404, khóa nút ngay. Dòng trạng thái phải hiện số lượt đã thử.'],
['The reviewer retries twice with 503.~Người duyệt bấm “Thử lại” hai lần khi mã là 503.','The result reads Dừng · 2.~Kết quả ghi “Dừng · 2”.'],
['Identify which inputs belong to the retry decision. The response code describes the failure and the attempt count describes how much of the allowance remains.~Bạn xác định hai đầu vào của quyết định thử lại. Mã phản hồi mô tả lỗi, còn số lượt đã thử cho biết chương trình còn bao nhiêu lượt.',
'The same policy controls the explanatory text and the disabled property. A blocked request should never leave the retry button enabled.~Cùng một quy tắc điều khiển thông báo và thuộc tính disabled. Khi không được thử, giao diện phải khóa nút tương ứng.',
'Check the error category and the remaining allowance together. The local simulation uses only the two supplied status codes, with no real waiting period.~Bạn kiểm loại lỗi cùng với giới hạn số lượt. Bộ mô phỏng chỉ dùng hai mã đã cho và không cần đợi đồng hồ thật.',
'The first retry increases the count to one. A second retry reaches the limit, so the button stops accepting new clicks even if the status remains unchanged.~Lần thử đầu tăng số đếm lên 1. Lần hai chạm giới hạn nên nút ngừng nhận cú bấm dù mã lỗi vẫn như trước.',
'Checking the status alone allows unlimited retries. The hidden check inspects the disabled property after the second attempt.~Nếu chỉ kiểm mã trạng thái, chương trình cho thử vô hạn. Ca ẩn đọc thuộc tính disabled sau lần thử thứ hai.',
'Use an explicit list of transient status codes for a larger service. The two fixed examples here make the policy easy to inspect.~Với dịch vụ lớn hơn, bạn có thể liệt kê mã lỗi tạm thời. Hai mã cố định ở đây giúp kiểm quy tắc trực tiếp.'],
[text('p','Dừng · 0',click('button')),text('p','Có thể thử · 1',click('button',2)),hidden(prop('button:nth-child(3)','disabled',true,click('button',2),click('button',2)))])
]);
