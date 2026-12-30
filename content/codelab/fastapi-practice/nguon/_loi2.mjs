export default `
Tấm biển đồng
Thợ khắc tên Linh nhận một đơn biển đồng trống. Người đặt chỉ nhập dấu cách mà hệ thống vẫn nhận đơn. Linh nhờ bạn lần theo các quy tắc kiểm tên.|Linh engraves brass signs. A blank order got through with only spaces in the name. She wants you to trace the checks.
Bạn xét kiểu trước rồi đọc các quy tắc từ trái sang phải.|Check the type first, then follow the rules left to right.
Bạn xem độ dài được đo trước hay sau khi cắt khoảng trắng.|Check when the length is measured.
Hai dấu cách đủ dài nên nhận 200 rồi thành tên rỗng. Chữ A quá ngắn nên nhận 422. Số 3 sai kiểu chuỗi nên cũng nhận 422.|Two spaces pass with 200 and become an empty name. A is too short and gets 422. The number 3 also gets 422 because it is not a string.
Nếu Linh chỉ thử tên thật, cô sẽ bỏ sót đơn trống. Thợ có thể cắt biển rồi mới phát hiện thiếu tên.|Real names alone miss the blank order. The plate may already be cut before the fault is found.
Bạn nên kiểm cả giá trị sau khi dọn, nhất là khi tên sẽ được in ra.|Inspect the cleaned value before printing it.
Bạn nghĩ cắt chữ luôn diễn ra trước. Thứ tự khai báo ở đây quyết định.|You assume trimming comes first. Declaration order decides here.
Bạn nghĩ số 3 sẽ thành chữ. Kiểu str từ chối số này.|You expect 3 to become text. The string field rejects it.

Mã tủ hồ sơ
Hồng dán nhãn cho tủ lưu trữ. Cùng một tủ có người ghi abc, người khác ghi thêm dấu cách. Hồng cần một mã thống nhất để tra lại hồ sơ.|Hong labels archive cabinets. Staff type the same code in different cases and with spaces. She needs one spelling for lookup.
Bạn xem mã lúc vừa nhận khác gì mã sẽ in.|Compare incoming and printed codes.
Bạn tìm bước dọn chạy trước phép kiểm mẫu.|Find a cleanup step before pattern validation.
Model nhận code thô, cắt khoảng trắng rồi đổi sang chữ hoa. Pydantic kiểm ba chữ cái và label trả mã chuẩn cho máy in.|The model trims the raw code and uppercases it. Pydantic checks three letters and label returns the clean code.
Nếu kiểm mẫu trước, máy từ chối cả mã abc hợp lệ sau khi dọn. Hồng phải nhập lại từng nhãn.|Checking the pattern first rejects usable codes like abc. Hong has to retype labels.
Bạn nên thử cả số và chuỗi. Hàm dọn dữ liệu thô có thể nhận nhiều kiểu.|Test numbers as well as strings. Raw cleanup may receive different types.
Bạn dọn sau khi kiểm vì nghĩ kiểu đã đúng. Mẫu chữ hoa đã chặn mã thường.|You clean after validation. The uppercase pattern already rejected lowercase input.
Bạn gọi strip với mọi giá trị. Số nguyên không có phương thức này.|You call strip on everything. Integers lack that method.

Khung giờ tập
Duyên xếp lịch cho phòng tập múa. Một nhóm chọn giờ kết thúc sớm hơn giờ bắt đầu mà từng ô đều hợp lệ. Duyên cần chặn lịch đó trước khi tính tiền.|Duyen schedules dance rooms. One group entered an end before the start, though both fields were valid. She needs to reject that booking.
Bạn phân biệt luật của từng ô với luật của cả phiếu.|Separate field rules from whole-form rules.
Bạn xem lúc nào cả hai giờ đã được đổi thành số.|Find when both hours have been parsed.
Pydantic kiểm từng giờ rồi chạy model validator, hàm kiểm cả phiếu. Khi giờ cuối lớn hơn giờ đầu, reserve trả hiệu hai giờ.|Pydantic checks each hour and then runs the model validator. Reserve returns the difference when the end is later.
Nếu chỉ kiểm từng ô, nhóm có thể nhận thời lượng âm. Duyên sẽ phải sửa cả lịch và hóa đơn.|Checking fields alone allows negative durations. Duyen would have to correct the bill and booking.
Bạn nên thử hai mốc bằng nhau và một ca kết thúc lúc 24 giờ.|Test equal hours and a shift ending at midnight.
Bạn cho phép hai giờ bằng nhau vì không âm. Ca tập phải có thời lượng dương.|You allow equal times because zero is not negative. A session must last longer.
Bạn quên trả lại đối tượng sau khi kiểm. Hàm xử lý cần phiếu đã kiểm.|You forget to return the checked model. The handler needs it.

Dòng chú thích rỗng
Huy in chú thích dưới ảnh triển lãm. Một tấm ảnh có dòng toàn dấu cách, còn tên hồ ngắn lại bị từ chối vì có khoảng trắng thừa. Huy muốn đo đúng phần chữ sẽ in.|Huy prints exhibition captions. A blank caption passed, while a short lake name with padding failed. He needs to measure the printed text.
Bạn xem hai quy tắc trong Annotated chạy theo thứ tự nào.|Trace the rules in Annotated.
Bạn thử cắt chữ trước khi đếm ký tự.|Consider trimming before counting.
Pydantic đọc chuỗi, chạy hàm cắt rồi kiểm độ dài còn lại. Caption trả bản đã dọn hoặc FastAPI báo 422.|Pydantic parses the string, trims it and checks its length. Caption returns the cleaned text or FastAPI sends 422.
Bản cũ đếm cả phần thừa. Một dấu cách qua được phép kiểm rồi biến thành dòng trống trên ảnh.|The old check counts padding. A single space passes and leaves a blank caption.
Bạn nên thử tên vừa đủ sáu ký tự có khoảng trắng hai đầu.|Try six characters with spaces around them.
Bạn nghĩ đổi thứ tự không ảnh hưởng. Hai phép kiểm nhìn thấy hai chuỗi khác nhau.|You assume order is irrelevant. The checks see different strings.
Bạn nới giới hạn để nhận chữ có dấu cách. Tên thật quá dài cũng sẽ qua.|You raise the limit for padded names. Long names will pass too.

Cân ở chợ
Bà Năm cân hàng rồi ghi chú mỗi lượt bán. Máy cân mới gửi cả giá trị đúng sai vào ô khối lượng. Bà muốn biết máy chủ nhận những lượt nào.|Nam weighs goods and adds notes. A new scale sometimes sends a boolean as the weight. She wants to know which calls pass.
Bạn xét grams trước rồi kiểm sự có mặt của note.|Check grams first, then whether note is present.
Bạn xem kiểu int thường đổi True thế nào.|Check how plain int handles True.
Lượt đầu đổi True thành 1, nhận note null và trả 200. Lượt hai thiếu note nên nhận 422. Lượt cuối đổi chữ 2 thành số và nhận chuỗi rỗng, trả 200.|The first call turns True into 1 and accepts null, giving 200. Missing note gives 422. The last parses 2 and accepts empty text, giving 200.
Nếu bà Năm tin kiểu nguyên chặn cờ đúng sai, sổ sẽ ghi một gam cho lần cân lỗi.|A boolean can quietly become one gram in Nam's records.
Bạn nên hỏi thiết bị gửi những kiểu nào trước khi chọn phép đổi tự động.|Ask which types the scale sends before allowing conversion.
Bạn đoán True bị từ chối. Int thường nhận giá trị này.|You expect True to fail. Plain int accepts it.
Bạn bỏ note vì nó nhận null. Trường này vẫn bắt buộc.|You omit note because it accepts null. It is still required.

Liên kết phòng tranh
Oanh gửi lời mời khai mạc cho khách. Một biểu mẫu cũ nhận cả đường dẫn tải tệp và số bản in dưới dạng chữ. Oanh cần liên kết mở được bằng trình duyệt và số lượng rõ ràng.|Oanh sends gallery invitations. An old form accepts file links and counts as text. She needs web links and reliable quantities.
Bạn tìm kiểu dữ liệu có sẵn cho địa chỉ và số lượng.|Look for built-in types for links and counts.
Bạn thử một cờ đúng sai thay cho số bản.|Try a boolean instead of a count.
FastAPI kiểm URL và số bản qua model. Khi giao thức và số lượng hợp lệ, invite trả số bản đã nhận.|FastAPI checks the URL and count in the model. Invite returns the count when both pass.
Nếu dùng int thường, giá trị true thành một bản. Oanh có thể in nhầm từ một ô đánh dấu.|Plain int can turn true into one copy. A checkbox could trigger an unwanted print.
Bạn nên phân biệt địa chỉ hợp lệ với trang đang hoạt động. Phép kiểm này chỉ xét dạng địa chỉ.|A valid link may still be offline. This check only covers its form.
Bạn nhận chuỗi bất kỳ vì trình duyệt sẽ xử lý. Giao thức lạ phải bị chặn sớm.|You accept arbitrary text. Unknown schemes must fail early.
Bạn coi chữ 2 như số 2. Kiểu nghiêm ngặt từ chối chuỗi.|You treat text 2 as a number. Strict integers reject strings.

Sổ kính thiên văn
Hạ nhận dữ liệu từ các đài quan sát ở nhiều múi giờ. Cùng một giờ trên đồng hồ có thể chỉ hai thời điểm khác nhau. Hạ cần mã chuẩn và độ lệch có dấu để ghép sổ.|Ha combines logs from observatories in different zones. The same local hour can mean different instants. She needs a standard ID and a signed offset.
Bạn xem kiểu nào giữ thông tin múi giờ.|Find a type that keeps the zone.
Bạn thử tính độ lệch của một nơi ở phía tây giờ UTC.|Try an offset west of UTC.
Model đọc UUID và thời điểm có múi giờ. Record đổi độ lệch thành phút, giữ dấu âm, rồi trả mã chuẩn có dấu gạch nối.|The model parses a UUID and a zoned time. Record converts the signed offset to minutes and returns a hyphenated ID.
Nếu lấy phần giây trong ngày, độ lệch âm sẽ thành số dương. Hạ sẽ ghép số đo sai giờ.|Using seconds within a day turns negative offsets positive. Ha would align readings at the wrong hour.
Bạn nên thử múi lệch nửa giờ để phát hiện phép tính chỉ giữ giờ nguyên.|Test a half-hour offset to catch whole-hour rounding.
Bạn dùng chuỗi cho seen vì đã có ngày giờ. Chuỗi không bắt buộc múi giờ.|You use text for seen. Text does not require a zone.
Bạn lấy phần giây vì tưởng đó là tổng. Phần này bỏ qua số ngày có dấu.|You use the seconds part as a total. It omits signed days.

Nhầm quầy nhận hàng
Lệ nhận khách đến lấy vé ở nhà hát. Khách chọn nhận theo số vé nhưng khi nhập sai lại bị hỏi cả tên. Lệ muốn màn hình chỉ dẫn đúng cách khách đã chọn.|Le hands out theatre tickets. A visitor chooses a ticket number but gets a name error too. The screen should follow the chosen method.
Bạn tìm trường cho biết khách chọn cách nào.|Find the field that identifies the choice.
Bạn xem Pydantic chọn một model hay thử cả hai.|Check whether Pydantic selects one model or tries both.
FastAPI đọc nhãn by để chọn một trong hai model của union, kiểu cho phép nhiều dạng. Pickup trả nhãn nếu nhánh đó hợp lệ.|FastAPI reads by to select one model from the union of possible forms. Pickup returns the tag after validation.
Bản cũ thử cả hai mẫu. Khách nhập số 0 thấy thêm lỗi tên dù quầy không cần tên.|The old union tries both forms. A zero ticket number also produces an irrelevant name error.
Bạn nên thử nhãn lạ và trường thiếu trong từng nhánh.|Test unknown tags and missing fields within each branch.
Bạn nghĩ Literal tự chọn nhánh. Union thường vẫn thử từng kiểu.|You expect Literal to select the branch. A plain union still tries each type.
Bạn nhận số 0 vì là số nguyên. Vé phải có số dương.|You accept zero as an integer. Ticket numbers must be positive.

Đổi cỡ trang
Phương quản lý danh mục phim và muốn tăng số dòng mỗi trang. Cô đổi biến môi trường khi dịch vụ đang chạy nhưng màn hình vẫn hiện năm dòng. Phương cần biết lần đọc nào quyết định cỡ trang.|Phuong manages a film catalogue. She changes the page size while the service runs, yet still sees five rows. She needs to trace the first read.
Bạn tìm lần gọi size đầu tiên trong từng nhóm rồi xét các lần sau.|Find the first size call in each group, then trace later calls.
Bạn xem cache có phân biệt các lượt gọi không đối số không.|Check how the cache treats calls without arguments.
Nhóm đầu dùng mặc định 5. Nhóm hai đổi biến trước lần đọc đầu nên nhận 8. Nhóm cuối đã lưu 5 trong cache, vùng nhớ kết quả, nên vẫn nhận 5.|The first group uses 5. The second sets 8 before the first read. The last group already cached 5 and returns it again.
Nếu Phương đổi cấu hình sau khi đã có khách, trang vẫn dùng giá trị cũ. Màn hình không báo lỗi nào.|Changing the setting after the first visitor leaves the old size in place without an error.
Bạn nên ghi rõ lúc nào cần khởi động lại dịch vụ để nhận cấu hình mới.|Document when a restart is needed for a setting change.
Bạn nghĩ cache đọc biến mỗi lần. Nó trả kết quả đã lưu.|You expect a fresh read each time. The cache returns its saved value.
Bạn tưởng nhóm sau thừa hưởng cache. Mỗi nhóm dùng app mới.|You expect the next group to inherit the cache. Each starts fresh.

Giới hạn lò nung
Minh chịu trách nhiệm đặt giới hạn cho lò nung. Một lần cấu hình sai chỉ lộ ra khi thợ bắt đầu ca. Minh muốn máy dừng ngay lúc nạp tệp nếu giới hạn không dùng được.|Minh sets limits for a kiln. A bad setting once surfaced only after the shift began. He wants startup to fail early.
Bạn xem phép kiểm cần chạy trước hay trong yêu cầu đầu tiên.|Decide when validation should run.
Bạn tìm nơi chuyển chuỗi môi trường thành số có giới hạn.|Find where to parse the environment string into a bounded integer.
Khi nạp tệp, model đọc CLAY_MAX hoặc mặc định 4. Giá trị sai làm nạp tệp thất bại. Nếu hợp lệ, limit trả giá trị đã kiểm.|At import the model reads CLAY_MAX or uses 4. Invalid input stops loading. Limit returns the verified value.
Nếu để phép kiểm trong đường HTTP, thợ có thể bắt đầu ca với cấu hình hỏng. Lượt hỏi giới hạn đầu tiên mới báo lỗi.|Validating inside the route lets staff start a shift with bad settings. The first lookup then fails.
Máy chấm dùng BaseModel và os thay cho gói cấu hình riêng. Bạn nên thử tải lại với cả giá trị thiếu và giá trị sai.|The lab uses BaseModel and os. Try loading with both missing and invalid settings.
Bạn nhận số 0 vì vẫn là số nguyên. Giới hạn phải từ 1.|You accept zero as an integer. The limit starts at one.
Bạn đọc tên MAX cho ngắn. Xưởng đặt biến CLAY_MAX.|You shorten the key to MAX. The shop sets CLAY_MAX.

Ba nguồn cấu hình
Cúc vận hành nhà hát và muốn thử một sơ đồ ghế mới. Cỡ trang ở máy cô khác máy tại quầy, còn bài kiểm cần giá trị riêng. Cúc cần biết nguồn nào được ưu tiên.|Cuc runs a theatre. Her local page size differs from the till and tests need their own value. She needs clear priorities.
Bạn xếp các nguồn từ yếu đến mạnh.|Rank the sources from weakest to strongest.
Bạn phân biệt đối số thiếu với số 0 được gửi rõ ràng.|Distinguish a missing override from an explicit zero.
Load lấy mặc định, rồi xét local, biến môi trường và đối số. Model kiểm giá trị thắng cuộc. Page trả số dòng đã chọn.|Load checks the default, local settings, environment and override. The model validates the winning value. Page returns the row count.
Nếu cấu hình cục bộ thắng biến môi trường, quầy vẫn hiện bảy dòng dù Cúc đã đặt chín.|If local settings win, the till shows seven rows even after Cuc sets nine.
Bạn nên dùng từ điển local cho bài này và tránh đọc tệp cấu hình thật.|Use the supplied local dictionary for this exercise. Keep real config files out of the test.
Bạn ưu tiên local vì nó có sẵn. Biến môi trường phải thắng.|You favour local because it exists. The environment takes priority.
Bạn bỏ qua đối số 0 vì nó có giá trị sai. Model phải từ chối 0.|You skip a falsey zero. The model must reject it.

Khóa lọt vào nhật ký
Thủy trông quầy vé và ghi cấu hình lúc mở máy. Khi gửi nhật ký cho đội hỗ trợ, cô thấy cả khóa truy cập. Màn hình chỉ cần biết quầy đã sẵn sàng hay chưa.|Thuy logs startup settings at a ticket desk. A support report exposes the access key. The screen needs only a readiness flag.
Bạn xem dữ liệu nào đi vào nhật ký và dữ liệu nào ra màn hình.|Trace what goes to the log and what reaches the screen.
Bạn tìm kiểu che nội dung khi hiển thị đối tượng.|Find a type that masks displayed values.
Settings giữ khóa trong SecretStr, kiểu che chuỗi khi in. Desk đọc giá trị gốc để kiểm rỗng rồi chỉ trả ready.|Settings keeps the key in SecretStr, which masks its display. Desk checks the original value for emptiness and returns only ready.
Chuỗi thường trong bản cũ hiện nguyên văn khi gọi repr. Người đọc nhật ký có thể thấy khóa dù màn hình đã kín.|The old string appears in repr. Log readers can see the key even when the screen hides it.
Bạn nên xem cả nhật ký lúc kiểm cấu hình thất bại. Lỗi có thể chứa dữ liệu thô.|Inspect validation failures too. They may contain raw input.
Bạn nghĩ khóa chỉ cần giấu trên màn hình. Nhật ký cũng cần che.|You hide the key only on screen. Logs need masking too.
Bạn trả cả model để tiện xem. Quầy chỉ cần cờ ready.|You return the model for convenience. The desk needs only ready.

Ghi chú trống
Cô Vân dạy nhạc và muốn xóa lời nhắc nghỉ giữa bài. Học trò gửi null nhưng lời nhắc vẫn hiện. Vân thử ba cách gửi để tìm nguyên nhân.|Van teaches music and wants to clear a rest reminder. Sending null leaves it visible. She tries three inputs.
Bạn đọc giá trị mặc định rồi xét dữ liệu còn lại sau khi xuất model.|Read the default, then inspect the exported fields.
Bạn phân biệt None với chuỗi rỗng.|Distinguish None from empty text.
Lượt đầu thiếu note nên giữ rest. Lượt hai gửi null nhưng \`exclude_none\` bỏ trường đó nên vẫn giữ rest. Lượt ba gửi chuỗi rỗng và ghi đè thành công.|Omission keeps rest. Explicit null also keeps rest because \`exclude_none\` drops it. Empty text survives and replaces the note.
Nếu ứng dụng dùng null để xóa, học trò vẫn thấy lời nhắc cũ sau khi lưu.|If the app uses null to clear a note, students still see the old reminder.
Bạn nên thống nhất với người viết giao diện ý nghĩa của từng cách gửi.|Agree with the screen team on the meaning of each input.
Bạn nghĩ null luôn xóa. Bộ xuất bỏ qua None.|You expect null to clear the note. The export drops None.
Bạn nghĩ chuỗi rỗng cũng bị bỏ. Nó vẫn là chuỗi.|You expect empty text to disappear. It remains a string.

Biên lai có phần lẻ
Hải in biên lai tại quầy vé. Máy in cần giữ cả số 0 cuối giá tiền, còn trang web dùng tên unitPrice. Hải muốn tổng luôn khớp với số vé.|Hai prints ticket receipts. The printer needs trailing zeros and the web app uses unitPrice. The total must match the ticket count.
Bạn xem kiểu tiền nào giữ được phần lẻ.|Find a money type that preserves decimal places.
Bạn kiểm cách xuất tên công khai và trường tính từ dữ liệu khác.|Check how to export public names and calculated fields.
Model đọc giá bằng Decimal, kiểu số thập phân chính xác. Trường tính toán nhân giá với số vé. Chế độ JSON xuất tiền dạng chuỗi và giữ tên unitPrice.|The model parses exact Decimal values. A computed field multiplies price by count. JSON mode keeps money as text and uses unitPrice.
Nếu xuất theo kiểu Python, giá có thể thành số khi FastAPI mã hóa lại. Máy in sẽ mất chữ số cuối.|Python-mode output can become a number during encoding. The printer loses trailing zeros.
Bạn nên thử giá 1.20 để thấy khác biệt giữa giá trị và cách trình bày.|Try 1.20 to see the difference between value and formatting.
Bạn xuất tên nội bộ vì hàm đã đọc đúng. Trang web cần bí danh.|You export the internal name. The web app needs the alias.
Bạn dùng số thực vì phép nhân đơn giản. Biên lai cần định dạng chính xác.|You use floats for simple multiplication. Receipts need precise formatting.

Mã cuộn phim dài
Nhung đánh mã cho từng cuộn phim trong kho. Hai mã liền nhau hiện giống nhau trên trình duyệt. Nhung cần giữ nguyên từng chữ số để tránh lấy nhầm phim.|Nhung labels film reels. Two adjacent IDs look identical in the browser. Every digit matters when retrieving a reel.
Bạn xem mã được dùng để tính toán hay nhận diện.|Decide whether the ID is for arithmetic or identification.
Bạn tìm cách đổi số nguyên sang chữ mà không qua số thực.|Convert the integer directly to text.
FastAPI kiểm n dương rồi reel đổi nó thành chuỗi. Câu trả lời giữ mã dưới tên reelId và cờ archived.|FastAPI checks that n is positive. Reel converts it to text and returns reelId with archived.
Nếu đổi qua float, các mã lớn có thể trùng nhau. Nhung sẽ lấy sai cuộn dù địa chỉ đúng.|Passing through float can merge large IDs. Nhung may retrieve the wrong reel.
Bạn nên thử mã vượt giới hạn số nguyên chính xác của JavaScript.|Try an ID beyond JavaScript's safe integer range.
Bạn nghĩ số thực giữ mọi chữ số. Nó có thể làm tròn mã.|You assume floats keep every digit. They can round IDs.
Bạn đặt bí danh lúc đọc. Tên cần đổi khi gửi ra.|You rename on input. The public name matters on output.

Số phòng biến mất
Bác sĩ Lan sửa ghi chú cho một lượt khám. Bệnh nhân mở lại lịch thì số phòng đã biến mất. Lan cần giữ phòng khi chỉ sửa ghi chú và vẫn xóa được phòng khi cần.|Lan edits a visit note. The patient's room vanishes from the schedule. She needs to keep omitted fields and allow deliberate clearing.
Bạn so bản cập nhật với dữ liệu đang lưu.|Compare the patch with the stored visit.
Bạn xem model ghi nhớ những trường nào khách đã gửi.|Find which fields the model remembers as supplied.
FastAPI kiểm hai trường rồi change chỉ gộp các trường đã gửi. Null xóa giá trị, chuỗi rỗng được lưu và trường thiếu giữ nguyên.|FastAPI validates both fields. Change merges only supplied keys. Null clears, empty text stays and omitted fields survive.
Bản cũ xuất cả mặc định None nên ghi đè số phòng. Bệnh nhân không biết phải đến đâu.|The old dump includes default None and overwrites the room. The patient loses directions.
Bạn nên đọc lại lịch sau hai lượt sửa liên tiếp để kiểm dữ liệu thực sự được giữ.|Read the visit after consecutive edits to check persistence.
Bạn xuất mọi trường vì muốn đủ dữ liệu. Mặc định sẽ xóa giá trị cũ.|You dump every field for completeness. Defaults overwrite old values.
Bạn bỏ mọi None để giữ phòng. Làm vậy thì không thể xóa phòng.|You drop all None values. That prevents clearing the room.

Phiếu may đo
Thợ may Trinh ghi khoảng cỡ áo và chất liệu trên phiếu. Khách thường sửa một số đo, có lúc gửi cả ghi chú mới kèm số đo sai. Trinh muốn giữ nguyên phiếu nếu bất kỳ phần nào không hợp lệ.|Trinh records a size range and a fabric note. Customers often change one size or send a new note with a bad measurement. The old card must survive any failure.
Bạn phân biệt phiếu sửa với phiếu đang lưu.|Separate the patch from the stored card.
Bạn kiểm khoảng cỡ sau khi gộp nhưng trước khi ghi.|Check the merged range before writing.
Change kiểm từng trường và tạo bản dự kiến. Nó so hai cỡ trên bản đó rồi mới cập nhật. Card tính span từ số đo đã lưu.|Change validates each field and builds a candidate. It checks both sizes before saving. Card computes span from saved values.
Nếu ghi chú được lưu trước khi kiểm cỡ, khách nhận lỗi nhưng phiếu đã đổi một phần. Trinh khó biết thay đổi nào có hiệu lực.|Saving the note first causes a partial update despite an error. Trinh cannot tell which changes took effect.
Bạn nên đọc lại phiếu sau một lượt sửa hỏng có nhiều trường.|Read the card after a failed multi-field edit.
Bạn dùng luôn cả giá trị mặc định. Số đo bị bỏ qua phải giữ nguyên.|You merge defaults too. Omitted measurements must survive.
Bạn cho hai cỡ bằng nhau vì hiệu không âm. Khoảng phải có độ rộng dương.|You allow equal bounds. The range must be positive.

Hóa đơn thuê máy
Lâm cho thuê máy ảnh theo ngày. Khách trả tiền mặt hoặc đưa phiếu có mã, còn quản lý có thể giảm số ngày thuê tối đa. Lâm cần báo giá rõ ràng trước khi giao máy.|Lam rents cameras by the day. Customers pay cash or use vouchers. The manager can lower the day limit, so Lam needs an accurate quote before handover.
Bạn chia phiếu thành phần chung và phần riêng cho từng cách trả.|Separate shared fields from payment-specific ones.
Bạn xem nhãn kind chọn mẫu nào trước khi kiểm mã.|Check which form kind selects before validating the code.
Model kiểm giá, số ngày và nhãn thanh toán. Nhánh phiếu dọn mã trước khi kiểm. Quote nhân giá với số ngày rồi xuất tổng dạng chữ.|The model checks price, days and the payment tag. The voucher branch cleans the code first. Quote multiplies price by days and sends text.
Nếu cố định trần năm ngày, khách vẫn thuê quá mức khi quản lý đã giảm giới hạn. Quầy phải gọi lại để đổi lịch.|A fixed five-day cap ignores a lower limit. Staff must call customers to reschedule.
Bạn nên thử cùng một đơn với hai cấu hình và kiểm số chữ số thập phân trên biên lai.|Try the same order with two settings and check decimal places.
Bạn dùng float vì giá có phần lẻ. Phép tính có thể mất độ chính xác.|You use float for fractional prices. The calculation can lose precision.
Bạn chỉ kiểm trường thừa ở ngoài. Nhánh tiền mặt cũng phải từ chối mã phiếu.|You check extras only at the top. Cash must reject voucher codes too.
`;
