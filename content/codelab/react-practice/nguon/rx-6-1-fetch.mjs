import { caseFile, topic, lesson, q, text, hidden, click } from './_moi.mjs';

import {shared,options,checks} from './_fetch.mjs';
export default lesson('rx-6-1-fetch','6 8 15 19 28','EEMMH',
'A dispatcher reads arrivals from a Spring Boot endpoint. Responses can arrive in a different order from the requests.~Điều phối viên đọc dữ liệu từ Spring Boot. Phản hồi có thể đến khác thứ tự gửi.',
topic('HTTP errors and late responses~Lỗi HTTP và phản hồi đến muộn',
'A reviewer checks a successful network connection with an HTTP error. Another report mentions the wrong station after a quick switch.~Người duyệt xem phản hồi lỗi HTTP dù kết nối mạng thành công. Báo cáo khác nói tên bến sai khi đổi nhanh.',
q("const r=new Response('{}',{status:404});\nString(r.ok)+' '+r.status",'What does the response report?~Đối tượng phản hồi báo gì?','false 404|true 404|false 200|true 200','A completed HTTP response can carry a failure status. The ok property is false for a 404 response.~Máy chủ có thể trả phản hồi HTTP lỗi dù kết nối đã hoàn tất. Thuộc tính ok của phản hồi 404 là false.'),
q("const a=new AbortController();\nconst b=new AbortController();\na.abort();\n[a.signal.aborted,b.signal.aborted].join(', ')",'Which signals are cancelled?~Tín hiệu nào đã bị hủy?','true, false|true, true|false, true|false, false','Cancelling one controller changes only its signal. A replacement request needs a new controller.~Hủy một bộ điều khiển chỉ đổi tín hiệu của nó. Yêu cầu tiếp theo cần bộ điều khiển mới.'),
'A request can complete with an HTTP response even when its status indicates failure. A separate cancellation signal belongs to a specific request rather than the whole screen.~Một yêu cầu có thể nhận phản hồi HTTP dù mã trạng thái báo lỗi. Tín hiệu hủy riêng thuộc về một yêu cầu cụ thể, không áp dụng cho cả màn hình.',
'An HTTP failure and a cancelled request have different consequences. A failure might require an error message, whereas a superseded request should leave the new station alone. The result belongs to its own request.~Lỗi HTTP và yêu cầu đã hủy có hậu quả khác nhau. Khi lỗi, ứng dụng có thể cần báo cho người dùng. Yêu cầu cũ không được làm đổi bến mới.',
'Use a distinct controller inside each effect setup. If the request API has no cancellation support, an identity check can still reject stale responses.~Bạn tạo bộ điều khiển riêng trong từng lần chạy effect. Nếu dịch vụ không hỗ trợ hủy, bạn vẫn có thể kiểm định danh để bỏ phản hồi cũ.'),
[
caseFile('a','Recognizing the HTTP success range~Nhận biết mã HTTP thành công',`
export default function App(){
  const [status,setStatus]=React.useState(200);
  const ok = new Response(null,{status}).ok;
  return <main>
    <button onClick={()=>setStatus(404)}>404</button>
    <button onClick={()=>setStatus(204)}>204</button>
    <p>{ok?'Thành công':'Lỗi'}</p>
  </main>;
}`,['new Response(null,{status}).ok','true','status===200'],
'A developer checks status codes before fetching station data. A missing endpoint appears to be successful.~Lập trình viên kiểm mã trạng thái trước khi tải dữ liệu bến. Một địa chỉ không tồn tại lại được báo thành công.',
['Classify each supplied HTTP status using Response.ok. Show Thành công or Lỗi in the paragraph.~Bạn dùng Response.ok để phân loại mã HTTP mẫu. Đoạn văn phải ghi “Thành công” hoặc “Lỗi”.'],
['The reviewer selects 404.~Người duyệt bấm “404”.','The paragraph reports Lỗi.~Đoạn văn báo “Lỗi”.'],
['Look at the assignment to ok first. The buttons update the numeric status correctly, so the likely error is in the classification. Each render constructs a local response without a network request.~Bạn xem phép gán cho ok trước. Hai nút đã cập nhật mã trạng thái đúng nên lỗi nhiều khả năng nằm ở phép phân loại. Mỗi lần render tạo phản hồi cục bộ mà không gửi yêu cầu qua mạng.',
'An HTTP success status can contain an empty body. A status of 204 still belongs to the successful range for this preview.~Phản hồi thành công có thể có phần thân rỗng. Mã 204 vẫn thuộc nhóm thành công trong bản xem trước.',
'Use the browser property that classifies HTTP status codes from 200 through 299. The paragraph can then read the resulting boolean directly.~Bạn dùng thuộc tính trình duyệt để phân loại mã từ 200 đến 299. Đoạn văn có thể đọc trực tiếp giá trị đúng sai nhận được.',
'Read the initial 200 result and compare it with 404. The first is successful and the second reports the requested resource was missing.~Bạn so kết quả lúc mở trang với mã 404. Mã đầu báo thành công còn mã sau báo không tìm thấy tài nguyên.',
'Checking only for 200 fails the hidden 204 case because that response is successful despite having no content.~Nếu chỉ nhận 200, ca ẩn kiểm 204 sẽ trượt vì phản hồi này thành công dù không có nội dung.',
'When a service promises exactly 201 on creation, check that specific status separately. This preview classifies the whole HTTP success range.~Nếu dịch vụ luôn trả 201 khi tạo mới, bạn có thể kiểm riêng mã đó. Bản xem trước này phân loại cả nhóm thành công.'],
[text('p','Thành công'),text('p','Lỗi',click('button')),hidden(text('p','Thành công',click('button',1)))]),
caseFile('b','A 503 response appears as an empty station~Phản hồi 503 bị hiểu nhầm là bến trống',shared,
["if (!response.ok) throw new Error('Không tải được');",'',"if (response.status===404) throw new Error('Không tải được');"],
'The dispatcher reports “I see an empty result and no retry button.” The network panel reports 503 for the middle station. The old client still parses the error body.~Điều phối viên báo “Tôi thấy kết quả trống và không có nút thử lại”. Bảng Network ghi mã 503 ở bến giữa. Mã cũ vẫn đọc phần thân báo lỗi.',
['Reject unsuccessful responses before reading JSON. Keep loading, failure, retry and empty states distinct.~Bạn chặn phản hồi lỗi trước khi đọc JSON. Giao diện phải phân biệt đang tải, lỗi, thử lại và dữ liệu rỗng.','Switching stations must cancel the previous request.~Khi đổi bến, chương trình phải hủy yêu cầu cũ.'],
['The dispatcher selects Giữa and retries.~Điều phối viên chọn “Giữa” rồi bấm “Thử lại”.','The page eventually shows Bến giữa.~Sau lần thử lại, màn hình hiện “Bến giữa”.'],
['Locate the first place where the HTTP response is available. The loader currently reads the JSON body even when the server returns a failure code.~Bạn tìm nơi đầu tiên nhận phản hồi HTTP. Hàm tải hiện đọc JSON ngay cả khi máy chủ trả mã lỗi.',
'The rejection must reach the error branch before an error object can be interpreted as a successful station record with no name.~Lỗi cần đi vào nhánh báo lỗi trước khi chương trình hiểu nhầm object báo lỗi thành bản ghi bến không có tên.',
'Check the response status before parsing. Throwing inside the asynchronous function rejects the returned promise and lets the existing catch handler report failure.~Bạn kiểm trạng thái trước khi đọc dữ liệu. Nếu ném lỗi trong hàm bất đồng bộ, promise bị từ chối và catch hiện có sẽ báo lỗi.',
'Retry increments the attempt counter, causing a fresh request. The next response supplies a station name, while a successful empty response still uses its own message.~Nút thử lại tăng số lượt, khiến chương trình gửi yêu cầu mới. Phản hồi sau có tên bến, còn phản hồi thành công nhưng rỗng vẫn có thông báo riêng.',
'Checking only for 404 misses the 503 fixture. The retry check cannot find a button because the failed response appears as an empty station.~Nếu chỉ kiểm 404, chương trình bỏ sót 503. Ca thử lại không tìm được nút vì lỗi bị hiểu thành bến trống.',
'Map different status codes to distinct messages when staff need a recovery action for each failure. A single retry message fits this endpoint.~Nếu mỗi lỗi cần hướng xử lý riêng, bạn có thể ánh xạ mã sang từng thông báo. Dịch vụ này chỉ cần một nút thử lại.'],
checks,options),
caseFile('d','Retrying the same request after a failure~Thử lại cùng yêu cầu sau lỗi',shared,
['[id,attempt]','[id]','[attempt]'],
'A support engineer clicks Retry after a failed request. The counter changes, but the client sends no new request for the same station.~Nhân viên hỗ trợ bấm thử lại sau lỗi. Bộ đếm tăng nhưng ứng dụng không gửi yêu cầu mới cho cùng bến.',
['Run the effect on station changes and retries. Preserve cancellation and all status messages.~Effect phải chạy khi đổi bến hoặc thử lại. Giữ cơ chế hủy và các thông báo trạng thái.'],
['The engineer opens the middle station and presses Retry.~Nhân viên mở bến giữa rồi bấm “Thử lại”.','The name appears after the second request.~Tên bến hiện sau yêu cầu thứ hai.'],
['Read the retry callback returned by the hook. It increments an attempt number, which changes even when the selected station remains the same.~Bạn đọc hàm thử lại do hook trả về. Hàm tăng số lượt, một giá trị thay đổi kể cả khi bến đang chọn vẫn như trước.',
'Both changes should trigger a fresh setup. Ordinary state changes such as receiving the response should leave the current request alone.~Cả đổi bến và thử lại đều cần khởi động lượt tải mới. Việc nhận kết quả chỉ cập nhật màn hình, không tự gửi thêm yêu cầu.',
'Include both the station identifier and the attempt in the dependency array. React can now detect either reason for a new request.~Bạn đưa cả mã bến và số lượt vào mảng phụ thuộc. React có thể phát hiện cả hai lý do cần gửi yêu cầu mới.',
'On each new setup the previous cleanup cancels its controller. Retry uses a fresh signal and waits for the next simulated response from the same endpoint.~Khi thiết lập lượt mới, React chạy hàm dọn dẹp để hủy bộ điều khiển trước. Lần thử lại dùng tín hiệu mới và chờ phản hồi kế tiếp từ cùng địa chỉ.',
'Watching only attempt ignores changes of station. The hidden west station check catches the stale result even though retries can still run.~Nếu chỉ theo dõi số lượt, chương trình bỏ qua lần đổi bến. Ca ẩn chuyển sang bến Tây phát hiện kết quả cũ dù nút thử lại vẫn hoạt động.',
'Use a query library with a refetch function when many screens share this logic. Here the counter makes the trigger explicit.~Nếu nhiều màn hình có cùng nhu cầu, bạn có thể dùng thư viện truy vấn với hàm refetch. Bộ đếm ở đây giúp thấy rõ điều kiện tải lại.'],
checks,options),
caseFile('e','Discarding a slow response after switching stations~Bỏ phản hồi chậm khi đổi bến',shared,
['if (!signal.aborted) setResult','setResult','if (signal.aborted) setResult'],
'A dispatcher moves quickly from east to west. The slow east request arrives last and overwrites the western name.~Điều phối viên chuyển nhanh từ bến Đông sang bến Tây. Phản hồi bến Đông đến cuối rồi ghi đè tên bến Tây.',
['Keep the most recent station visible. Reject stale successes and failures after cancellation.~Màn hình phải giữ bến mới nhất. Sau khi hủy, chương trình phải bỏ cả kết quả thành công lẫn lỗi của lượt cũ.','Keep AbortController cleanup and the retry button.~Giữ hàm dọn dẹp dùng AbortController và nút thử lại.'],
['The dispatcher switches to Tây while A is loading.~Điều phối viên bấm “Tây” khi A đang tải.','The name remains Bến phía tây after both responses arrive.~Sau cả hai phản hồi, màn hình vẫn ghi “Bến phía tây”.'],
['Trace the two requests separately. The eastern request starts first and its mock response is intentionally delayed, while the western request finishes almost immediately.~Bạn theo dõi riêng hai yêu cầu. Bến Đông nhận yêu cầu trước nhưng phản hồi giả bị trì hoãn. Bến Tây trả dữ liệu gần như ngay lập tức.',
'The controller belongs to a single setup. Changing stations runs the old cleanup, which marks that specific signal as aborted.~Mỗi lần thiết lập có bộ điều khiển riêng. Khi đổi bến, React chạy hàm dọn dẹp cũ để đánh dấu tín hiệu tương ứng đã bị hủy.',
'The mock still resolves the old promise. Inspect the captured signal before writing either success or failure so that an obsolete callback cannot replace the current result.~Phản hồi giả vẫn hoàn tất promise cũ. Bạn kiểm tín hiệu mà hàm đã giữ trước khi ghi kết quả hoặc lỗi để lượt cũ không thể thay dữ liệu mới.',
'The active signal remains valid and allows the current station to appear. A later retry creates its own signal instead of reusing the cancelled controller.~Tín hiệu mới còn hiệu lực nên chương trình hiện đúng bến. Khi thử lại, chương trình tạo tín hiệu riêng thay vì dùng lại bộ điều khiển đã hủy.',
'Checking for an aborted signal in the wrong direction discards the current response. The hidden check waits until the old response has also arrived.~Nếu đảo điều kiện, chương trình bỏ phản hồi hiện tại. Ca ẩn chờ cả phản hồi cũ đến rồi mới kiểm tên bến.',
'Use a request sequence number if a legacy client cannot accept a cancellation signal. AbortController can also stop actual browser work when supported.~Nếu thư viện cũ không nhận tín hiệu hủy, bạn có thể dùng số thứ tự yêu cầu. AbortController còn có thể dừng công việc của trình duyệt khi được hỗ trợ.'],
checks,options)
]);
