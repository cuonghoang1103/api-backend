export default `
Ghế tên free
Lan quản lý sơ đồ ghế của một rạp phim. Nhóm bán vé vừa thêm trang ghế trống nhưng máy tại quầy báo lỗi. Lan đưa bạn ba lượt tra để tìm chỗ lệch.|Lan manages cinema seats. The new free-seat page fails at the till. She gives you three lookups to trace.
Bạn dò đường từ trên xuống rồi mới kiểm seat và row.|Follow the routes from the top before checking seat and row.
Bạn xem row có giá trị mặc định không.|Check whether row has a default.
Free lọt vào đường ghế nhưng sai kiểu nên nhận 422. Ghế 3 thiếu row cũng nhận 422. Lượt cuối có row hợp lệ, FastAPI bỏ qua roe và trả 200.|Free matches the seat route but fails parsing with 422. Seat 3 lacks row and gets 422. The last call has row, ignores roe and gets 200.
Nếu bạn chỉ sửa kiểu seat, Lan vẫn không thấy danh sách ghế trống. Đường tổng quát đã nhận yêu cầu trước.|Changing the seat type alone still leaves Lan without the list. The broad route takes the request first.
Bạn nên thử đường cố định ngay khi thêm nó cạnh đường có biến.|Test a fixed path whenever you add it next to a route with a variable.
Bạn tưởng free được ưu tiên vì cụ thể hơn. Thứ tự khai báo quyết định.|You expect the more specific path to win. Declaration order matters.
Bạn thấy None nên bỏ row. Tham số vẫn bắt buộc khi thiếu mặc định.|You omit row because it allows None. It still needs a default.

Chìa khóa tủ đồ
Phúc phát chìa khóa cho khách ở sân trượt. Khách thường đi một mình nhưng có nhóm cần sáu chìa. Phúc muốn máy báo ngay khi nhập nhầm khu hay số lượng.|Phuc hands out locker keys at a skating hall. Most guests come alone, but groups may need six keys. He needs immediate feedback on bad numbers.
Bạn tìm hai nơi chứa số trong địa chỉ.|Find the two numbers in the address.
Bạn xem số nào có thể bỏ qua và số nào nằm trong đường dẫn.|Check which number can be omitted and which belongs to the path.
FastAPI lấy zone từ đường dẫn và count từ query sau dấu hỏi. Nó kiểm cả hai khoảng rồi gọi keys. Khách không ghi số lượng nhận một chìa.|FastAPI reads zone from the path and count from the query. It checks both ranges before calling keys. Missing count means one key.
Nếu bỏ giới hạn khu, Phúc sẽ tìm tủ ở khu không tồn tại. Màn hình vẫn báo thành công.|Without a zone limit the screen confirms a locker in a zone that does not exist.
Bạn nên thử cả hai số sai cùng lúc để xem nhân viên có sửa được trong một lượt không.|Try both numbers wrong at once so staff can fix both in one go.
Bạn nghĩ kiểu nguyên đã đủ. Khu 5 vẫn là số nguyên.|You rely on integer parsing. Zone 5 is still an integer.
Bạn chọn mặc định theo nhóm. Khách đi một mình cần một chìa.|You default to a group size. A lone visitor needs one key.

Phiếu trực ca
Huy trực đèn biển và ghi việc vào sổ theo ngày. Một ca có thể vừa quan sát vừa sửa đèn. Máy bộ đàm gửi mỗi nhiệm vụ thành một mục riêng nên Huy cần giữ đủ các mục.|Huy keeps a lighthouse log. One shift may include both watching and repairs. His radio sends each duty separately.
Bạn tách mã trạm khỏi các bộ lọc sau dấu hỏi.|Separate the station code from the query filters.
Bạn tìm kiểu giữ được nhiều giá trị của cùng tên.|Find a type that keeps repeated keys.
FastAPI kiểm mẫu mã rồi đọc ngày, danh sách nhiệm vụ và cờ khẩn. Nó đổi yes thành true và trả ngày dạng chữ cùng các nhiệm vụ theo thứ tự gửi.|FastAPI checks the code, parses the day and duties, and converts yes to true. It returns the date as text and keeps duty order.
Nếu duty chỉ là chuỗi, Huy có thể mất một việc trong ca. Người bàn giao sẽ tưởng ca đó chỉ sửa đèn.|A single string can lose a duty. The next shift may think only repairs took place.
Bạn nên thử ngày không tồn tại và mã thiếu chữ số bên cạnh ca hợp lệ.|Test an impossible date and a short code as well as a valid shift.
Bạn nghĩ danh sách tự lấy từ query. FastAPI cần biết nguồn của danh sách.|You expect a list to come from the query automatically. Declare its source.
Bạn dùng chuỗi tự do cho nhiệm vụ. Màn hình chỉ hiểu hai tên đã thống nhất.|You allow arbitrary duties. The screen knows only two names.

Kệ sách trống
Liên kiểm kê sách theo tầng. Cô gõ flor thay cho floor và nhận danh sách cả thư viện. Màn hình vẫn báo thành công nên cô suýt đếm nhầm số sách ở tầng hai.|Lien counts books by floor. She types flor instead of floor and gets the whole library. The successful reply nearly leads to a wrong count.
Bạn xem bộ lọc xử lý tên lạ ở đâu.|Look for how the filter handles unknown names.
Bạn kiểm cấu hình trường thừa của model truy vấn.|Check the query model's extra-field policy.
FastAPI đưa các tham số sau dấu hỏi vào Filter. Model cho phép thiếu floor nhưng từ chối tên lạ. Shelf chỉ chạy khi dữ liệu hợp lệ.|FastAPI passes query keys to Filter. It allows an omitted floor but rejects unknown names. Shelf runs only on valid input.
Bản cũ bỏ qua flor nên Liên nhận kết quả giống khi không lọc. Lỗi chính tả biến thành lỗi kiểm kê.|The old code ignores flor and gives Lien an unfiltered result. A spelling error becomes a stock error.
Bạn nên hỏi bên dùng API trước khi siết tên trường. Một ứng dụng cũ có thể đang gửi thêm tham số.|Ask clients before tightening accepted keys. Older apps may send extra parameters.
Bạn cho rằng trường lạ luôn bị chặn. Mặc định model bỏ qua chúng.|You expect unknown fields to fail. Models ignore them by default.
Bạn nghĩ kiểu nhận None cho phép bỏ qua. Floor còn cần mặc định.|You think allowing None makes floor optional. It still needs a default.

Máy tính bảng ở tiệm hoa
Thảo nhận đơn hoa từ hai đời máy tính bảng. Màn hình nào cũng hiện năm cành nhưng dữ liệu gửi đi có thể khác nhau. Thảo cần biết vì sao một số đơn không tới quầy.|Thao receives flower orders from two tablets. The screens can show the same count while sending different data. She needs to trace rejected orders.
Bạn đọc Content-Type, dòng báo dạng dữ liệu, rồi xét từng trường của Order.|Read the Content-Type header, then check the fields of Order.
Bạn phân biệt chuỗi ghi số với số có phần lẻ.|Distinguish a numeric string from a fraction.
Lượt đầu đổi chuỗi 5 thành số và bỏ qua color nên nhận 200. Lượt hai mất phần lẻ nếu đổi kiểu nên nhận 422. Lượt ba gửi chữ thuần nên cũng nhận 422.|The first call parses 5 and ignores color, giving 200. The fraction would lose precision, so it gets 422. Plain text in the third call also gets 422.
Nếu Thảo chỉ xem nội dung trên màn hình, cô sẽ bỏ sót header sai. Máy vẫn không gửi được đơn dù chữ trông giống JSON.|Looking at the screen alone hides the wrong header. The order fails even though the text looks like JSON.
Bạn nên lưu mẫu yêu cầu thực tế khi đổi ứng dụng, gồm cả header và phần thân.|Keep a sample request with headers and body when changing clients.
Bạn nghĩ color làm đơn sai. Model mặc định bỏ qua trường thừa.|You expect color to fail. The model ignores extra keys by default.
Bạn tưởng 2.5 được làm tròn. Pydantic từ chối phép đổi mất dữ liệu.|You expect rounding. Pydantic rejects a lossy conversion.

Báo giá vé
Bình bán vé ở nhà hát múa rối. Có khách đặt cả hàng ghế rồi tự sửa tổng tiền trên máy tính bảng. Bình muốn máy chủ tự tính giá và giới hạn mỗi lượt mua.|Binh sells puppet show tickets. A visitor edited the total on the tablet. Binh needs the server to price and limit each order.
Bạn xác định những gì khách được quyền nhập.|Identify what the buyer may supply.
Bạn xem model đầu vào có nhận trường ngoài danh sách không.|Check whether the input model accepts extra keys.
FastAPI đọc JSON vào BaseModel, khuôn kiểm dữ liệu của Pydantic. Sau khi kiểm số ghế, quote nhân số đó với 20 và trả tổng tiền.|FastAPI reads JSON into a Pydantic model that checks the input. Quote multiplies the valid seat count by 20.
Nếu bỏ qua total khách gửi, họ có thể tưởng giá tự đặt đã được chấp nhận. Quầy cần báo lỗi ngay khi nhận trường lạ.|Silently ignoring total can make buyers think their price was accepted. The desk needs a clear refusal.
Bạn nên thử số ghế ở hai đầu khoảng và một đơn có tổng tiền tự đặt.|Test both seat limits and an order with a client-supplied total.
Bạn nghĩ trường thừa vô hại vì không dùng. Hợp đồng yêu cầu từ chối.|You ignore unused fields. The contract requires rejection.
Bạn cho phép sáu ghế vì vẫn còn chỗ. Mỗi lượt chỉ được năm.|You allow six because seats remain. Each order is limited to five.

Phiếu sửa máy
Quân nhận xe đạp vào xưởng và ghi tên khách cùng số phụ tùng cần thay. Một phiếu có thể sai ở cả tên khách lẫn số lượng. Quân muốn trả phiếu một lần để khách sửa hết.|Quan takes bikes in for repair. A form can have both a bad name and a wrong part count. He wants to return all errors together.
Bạn vẽ hình dạng của phiếu từ ngoài vào trong.|Map the form from the outside in.
Bạn xem mỗi đối tượng con có tự kiểm trường thừa không.|Check whether each nested object rejects extras.
FastAPI kiểm contact và từng phần tử trong parts. Khi mọi trường hợp lệ, repair cộng các count và trả tên khách cùng tổng số món.|FastAPI checks contact and each entry in parts. Repair adds the counts and returns the name and total.
Nếu bạn đếm dòng, phiếu hai lốp và ba nan hoa sẽ báo hai món. Quân sẽ lấy thiếu phụ tùng.|Counting rows gives two items for two tyres and three spokes. Quan would collect too few parts.
Bạn nên xem vị trí lỗi trong danh sách. Chỉ số 0 trỏ tới món đầu tiên.|Read the list index in each error. Zero points to the first part.
Bạn cấm trường thừa ở ngoài rồi tin các lớp con cũng cấm. Mỗi model có cấu hình riêng.|You only forbid extras at the top. Each model has its own settings.
Bạn lấy độ dài danh sách làm tổng. Một dòng có thể chứa nhiều món.|You use list length as the total. A row can contain several pieces.

Chuông báo im lặng
Mẫn quản lý chuông từng phòng trong tòa nhà. Anh đổi nhãn trên bảng điều khiển rồi yêu cầu chuông kêu thử. Máy chủ báo thiếu dữ liệu dù bảng đã gửi nhãn trong JSON.|Man manages room bells. He changes a label and asks for a test ring. The server reports missing data even though the panel sent JSON.
Bạn lần theo nguồn của room, ring và label.|Trace the sources of room, ring and label.
Bạn xem FastAPI tìm một tham số chuỗi đơn lẻ ở đâu.|Check where FastAPI looks for a plain string.
FastAPI lấy room từ đường dẫn, ring từ query và nhãn từ model trong phần thân. Rename trả lại cả ba giá trị sau khi kiểm kiểu.|FastAPI reads room from the path, ring from the query and the label from the body model. Rename returns all three after validation.
Bản cũ khai change là chuỗi nên FastAPI tìm nó trong query. Mẫn gửi đúng JSON vẫn bị từ chối.|The old string parameter sends FastAPI looking in the query. Man gets a refusal despite sending the right JSON.
Bạn nên thử cả khi bỏ qua ring. Một lần đổi tên bình thường không được khiến chuông kêu.|Test with ring omitted. A simple rename should keep the bell quiet.
Bạn nghĩ PATCH luôn lấy chuỗi từ phần thân. Kiểu tham số quyết định nguồn.|You expect PATCH to read every string from the body. The parameter type controls its source.
Bạn cố định ring là false để tránh ồn. Lệnh thử chuông sẽ bị bỏ qua.|You always return false to avoid noise. The test ring is lost.

Danh sách tập dượt
Vy hát trong dàn hợp xướng và muốn biết khán giả thấy gì trên trang giới thiệu. Sổ nội bộ có cả thứ hạng và ghi chú đi muộn. Vy nhờ bạn đọc câu trả lời thực sự đi ra ngoài.|Vy sings in a choir. The internal roster has rankings and lateness notes. She wants to know what the audience sees.
Bạn theo từng nhánh của cast rồi đối chiếu với model Singer.|Follow each cast branch, then compare its result with Singer.
Bạn xem trường nào bắt buộc khi xuất dữ liệu.|Find the required output field.
Lượt 1 và 8 đều trả JSON chỉ có name là Vy. Lượt 0 thiếu name nên FastAPI trả 500. Hai lượt đầu cần ghi đối tượng, lượt cuối ghi mã HTTP.|Calls 1 and 8 both return only Vy's name. Call 0 lacks name and gets 500. Record objects for the first two and a status for the last.
Nếu đội giao diện đọc rank từ dữ liệu nội bộ, họ sẽ thấy ô thứ hạng trống. Model đầu ra đã lọc trường này.|A screen built around the internal rank will show a blank. The response model filters that field out.
Khi gặp 500, bạn nên kiểm dữ liệu máy chủ vừa trả cho FastAPI trước khi yêu cầu khách sửa đầu vào.|For a 500, inspect the server output before asking the client to change input.
Bạn chép cả từ điển trong hàm. Singer chỉ cho name đi qua.|You copy the whole dictionary. Singer exposes only name.
Bạn đoán 422 vì thiếu tên. Dữ liệu sai nằm ở đầu ra nên máy chủ trả 500.|You expect 422 for a missing name. Broken output gives 500.

Mục lục công khai
Hạnh phụ trách kho tranh và chuẩn bị mở mục lục cho khách. Mỗi dòng trong kho có giá thẩm định mà chỉ nhân viên được xem. Hạnh muốn sau này thêm ghi chú riêng vẫn không lộ ra ngoài.|Hanh is opening an art catalogue to visitors. Staff records contain private valuations. Future notes must stay private too.
Bạn so các trường trong kho với những gì khách được xem.|Compare the stored fields with the public ones.
Bạn tìm cách khai kiểu cho từng phần tử của danh sách.|Declare the type of each list item.
Catalogue trả danh sách gốc. FastAPI áp dụng model đầu ra cho từng dòng, giữ \`title\` và \`year\` rồi gửi mảng JSON theo thứ tự cũ.|Catalogue returns the original list. FastAPI filters each row through the response model and sends \`title\` and \`year\` in order.
Nếu chỉ xóa value, trường owner thêm tháng sau sẽ lọt ra. Hạnh khó biết khách đã tải bao nhiêu bản sao.|Removing only value lets a later owner field leak. Hanh cannot tell how many copies visitors saved.
Bạn nên kiểm bản mô tả OpenAPI cùng kết quả thực. Máy khách cần biết đây là một danh sách.|Check the OpenAPI description as well as the reply. The client needs to know it is a list.
Bạn khai danh sách từ điển chung vì dữ liệu đã đúng dạng. Kiểu đó giữ cả giá riêng.|You declare a list of dictionaries. That keeps private prices too.
Bạn chỉ trả dòng đầu để thử. Khách cần đủ tác phẩm.|You return one sample row. Visitors need the full catalogue.

Bảng cây giống
Diệp bán cây giống qua một màn hình nhỏ. Khách chỉ xem được vài cây mỗi lần và cần biết còn trang sau hay không. Giá vốn trong sổ của Diệp phải ở lại trong vườn.|Diep sells seedlings on a small screen. Buyers need to know if more pages remain. The nursery keeps its costs private.
Bạn tách việc đếm, cắt trang và chọn trường công khai.|Separate counting, slicing and choosing public fields.
Bạn xem tên price cần đổi ở đầu vào hay đầu ra.|Decide where price needs a new name.
FastAPI kiểm offset và limit trong query. Page đếm cả kho, bỏ qua offset dòng rồi lấy tối đa limit cây. Model đầu ra đổi price thành unitPrice và lọc cost.|FastAPI checks offset and limit. Page counts all plants, skips offset rows and takes up to limit. The output model renames price and filters cost.
Nếu đếm sau khi cắt, khách thấy tổng hai cây rồi bỏ qua cây thứ ba. Trang cuối cũng báo tổng khác trang đầu.|Counting after slicing makes buyers stop after two plants. The last page would show a different total.
Bạn nên thử vị trí vượt cuối danh sách. Tổng vẫn giữ nguyên ngay cả khi trang rỗng.|Try an offset past the end. The total should stay fixed even on an empty page.
Bạn tưởng tổng là số cây hiện trên trang. Nó là số cây trong kho.|You count the visible rows. The total covers the whole nursery.
Bạn đổi tên lúc đọc dữ liệu. Kho vẫn dùng price nên cần đổi lúc xuất.|You rename the input. Stock still uses price, so rename the output.

Điểm bị thiếu
Hòa nhập điểm cho một lớp học. Bảng điểm hoạt động với bài đã chấm nhưng báo lỗi máy chủ khi mở bài đang chờ. Hòa muốn học sinh phân biệt được bài chưa chấm với điểm không.|Hoa enters test scores. The display fails for pending work. Students need to distinguish an unmarked test from a zero.
Bạn xem bản ghi nào thiếu hẳn trường score.|Find the record that lacks score entirely.
Bạn kiểm xem model có tự điền giá trị khi thiếu trường không.|Check whether the model fills a missing field.
Với bài 1, hàm trả điểm 0 và model giữ số đó. Bài khác thiếu score nên model dùng mặc định null. Cả hai đều bỏ ghi chú nội bộ.|Test 1 keeps its score of zero. Other records lack score, so the model supplies null. Both hide internal notes.
Bản cũ cho phép null nhưng vẫn đòi trường score. Học sinh mở bài chưa chấm sẽ gặp 500.|The old model allows null but requires the key. A student opening pending work sees 500.
Bạn nên thử riêng ba trường hợp thiếu, null và 0 khi thống nhất cách hiển thị với nhóm giao diện.|Test missing, null and zero separately with the screen team.
Bạn nghĩ kiểu nhận None tự điền None. Trường thiếu cần mặc định.|You expect a nullable type to fill in None. Missing fields need a default.
Bạn trả nguyên bản ghi để tránh lỗi. Ghi chú nội bộ sẽ lọt ra.|You return the raw record to avoid errors. Private notes would leak.

Cổng xoay bị hỏng
Tín trực cổng sân vận động. Máy quét báo thành công ở một cổng đang khóa. Tín cần đối chiếu mã HTTP với từng nhánh xử lý.|Tin monitors stadium gates. A scanner reports success at a locked gate. He needs the status for each branch.
Bạn lần theo n rồi phân biệt return với raise.|Follow n and distinguish return from raise.
Bạn xem nhánh nào thực sự ngắt hàm bằng lỗi.|Find which branch actually raises an error.
Cổng 1 trả đối tượng lỗi nên mã vẫn là 200. Cổng 2 ném lỗi 409. Cổng 3 trả tuple, cặp giá trị được chuyển thành JSON với mã 200.|Gate 1 returns an error object with 200. Gate 2 raises 409. Gate 3 returns a pair as JSON with 200.
Máy quét chỉ đọc mã nên có thể báo mở cổng khi nhận 200. Chữ blocked trong dữ liệu không sửa được tín hiệu đó.|The scanner reads only the status. A 200 can signal entry even when the data says blocked.
Bạn nên kiểm mã HTTP riêng với nội dung khi chuyển mã từ framework khác.|Check the HTTP status separately when moving code from another framework.
Bạn tưởng trả lỗi là ném lỗi. Return kết thúc bình thường.|You treat a returned error as raised. Return ends normally.
Bạn coi số cuối tuple là mã. FastAPI gửi cả cặp trong thân.|You read the last number as a status. FastAPI sends the pair in the body.

Tủ đồ mới
Vũ thêm tủ đồ cho phòng tập. Máy in cần địa chỉ tủ vừa tạo để làm nhãn. Vũ muốn mỗi nhãn trỏ đúng tủ.|Vu adds lockers to a gym. The printer needs the new address. Each label must point to its own locker.
Bạn tìm phần thông tin nằm ngoài JSON.|Look beyond the JSON body.
Bạn xem header Location lấy số tủ từ đâu.|Trace the locker number into the Location header.
FastAPI đọc n từ đường dẫn. Create đặt Location trong header, phần thông tin kèm câu trả lời, rồi trả mã 201 và id.|FastAPI reads n from the path. Create sets the Location header and sends 201 with the ID.
Nếu Location chỉ có /lockers, khách quét nhãn sẽ đến danh sách chung. Họ không biết mở tủ nào.|A generic Location sends guests to the whole list. They cannot find their locker.
Bạn nên thử in hai nhãn liên tiếp để phát hiện địa chỉ cố định.|Try printing two labels to catch a fixed address.
Bạn dùng 200 vì lệnh chạy được. Máy in chờ 201 khi tạo mới.|You use 200 for success. The printer expects 201 for creation.
Bạn ghi địa chỉ chung vì id đã có trong JSON. Máy in đọc header.|You rely on the ID in JSON. The printer reads the header.

Hủy buổi tập
My xếp lịch phòng tập cho các ban nhạc. Ban A muốn hủy trước giờ diễn, còn ban B đã vào phòng. My cần biết khi nào có thể nhường phòng cho người khác.|My books rehearsal rooms. Band A cancels early, while B has already started. My needs to know which slot can be freed.
Bạn phân biệt lịch đã mất với lịch còn nhưng đang dùng.|Separate missing bookings from active ones.
Bạn xem lượt hủy thứ hai sẽ đọc dữ liệu nào.|Check what the second cancellation reads.
Cancel tìm mã rồi kiểm trạng thái. Lịch đang dùng nhận 409, lịch thiếu nhận 404. Khi xóa được, hàm trả 204 với thân rỗng.|Cancel checks existence and state. Active slots get 409 and missing ones get 404. A successful deletion returns empty 204.
Nếu bạn chỉ báo thành công mà giữ lịch, My vẫn thấy phòng kín. Khách mới không đặt được.|Reporting success without deleting leaves the room booked. New guests cannot reserve it.
Bạn nên thử hủy lại trên cùng ứng dụng. Lượt sau phải thấy thay đổi của lượt trước.|Repeat the cancellation on the same app. The next request must see the change.
Bạn nghĩ gửi 204 là đủ. Dữ liệu vẫn cần được xóa.|You assume 204 deletes the booking. The handler must remove it.
Bạn dùng 404 cho lịch đang tập. Lịch có thật nhưng xung đột trạng thái.|You use 404 for an active slot. It exists but conflicts with the request.

Một dạng báo lỗi
Nhi hỗ trợ người dùng ứng dụng đọc sách. Nhật ký báo lỗi chứa cả chữ khách gõ nhầm vào ô mã sách. Nhi cần câu trả lời ngắn để màn hình xử lý được mọi lỗi.|Nhi supports a reading app. Error reports include text typed into the book ID box. She needs one short format for all failures.
Bạn xem lỗi nào đến từ router và lỗi nào đến từ kiểm dữ liệu.|Separate routing errors from validation errors.
Bạn kiểm phần nào của lỗi cũ cần giữ khi dựng câu trả lời mới.|Check what the new reply must preserve from the old one.
Book trả tên cho mã 1. Lỗi HTTP đi qua bộ xử lý chung, còn lỗi kiểm dữ liệu chuyển thành 422 với chữ invalid. Cả hai dùng cùng kiểu nội dung.|Book returns the \`title\` for 1. The common handler formats HTTP errors. Validation failures become 422 with invalid in the same format.
Bản cũ chuyển cả lỗi thành chuỗi. Người dùng thấy lại dữ liệu riêng trong báo cáo gửi hỗ trợ.|The old handler prints the whole error. Private input appears in support reports.
Bạn nên thử cả đường lạ và sai phương thức. Header Allow giúp máy khách biết cách gọi đúng.|Test an unknown path and a wrong method. Allow tells clients which methods work.
Bạn nghĩ đổi lỗi thành chữ là an toàn. Chữ đó chứa cả đầu vào.|You assume error text is safe. It includes the input.
Bạn chỉ giữ mã và thân. Lỗi 405 còn cần Allow.|You keep only status and body. A 405 also needs Allow.
`;
