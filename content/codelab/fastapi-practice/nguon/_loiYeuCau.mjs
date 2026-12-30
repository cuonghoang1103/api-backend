export default `
Bảng giờ phà
Ghi mã HTTP của từng lượt. Mã 200 báo thành công, các mã khác giúp Mi phân biệt lỗi.|Record the HTTP status of each call. A 200 means success. Other codes help Mi identify the failure.
Biển báo ở sân băng
Viết rink() cho GET /rink. ~Trả 200 với {"open":true}. Giá trị open là boolean, kiểu đúng sai. ~Giữ /docs và để OpenAPI liệt kê GET /rink.|Write rink() for GET /rink. ~Return 200 with {"open":true}. The open field is a boolean. ~Keep /docs and list GET /rink in OpenAPI.
Hóa đơn ở tiệm may
Ghi giá trị cost của lượt đầu và mã HTTP của hai lượt sau.|Record cost for the first call and HTTP status for the next two.
Sơn cho sân khấu
Viết price(cans) cho GET /paint. ~Đọc số nguyên cans từ query, bắt buộc có và nằm trong khoảng 1 đến 8. ~Trả 200 với {"total":…}, tính 15 mỗi lon. ~Thiếu số lượng, sai kiểu hoặc ngoài khoảng thì trả 422.|Write price(cans) for GET /paint. ~Require an integer query cans from 1 to 8. ~Return 200 with {"total":…} at 15 per can. ~Return 422 for missing, invalid or out-of-range counts.
Gõ nhầm cửa
Ghi mã HTTP của hai lượt gọi /pool và một lượt mở tài liệu.|Record the status of both /pool requests and the docs visit.
Màn hình lò gốm
Viết temperature() cho GET /kiln. ~Trả 200 với {"degrees":850}, dùng số nguyên. ~Giữ /docs hoạt động. POST /kiln phải nhận 405.|Write temperature() for GET /kiln. ~Return 200 with {"degrees":850} as an integer. ~Keep /docs available. POST /kiln should get 405.
Thử liên lạc với đài
Viết ping() cho GET /ping. ~Trả 200 với {"ok":true}. ~Viết channel(number) cho GET /channels/{number}, nhận số nguyên trên đường dẫn. ~Trả 200 với {"number":number}. Nếu số kênh sai kiểu thì trả 422.|Write ping() for GET /ping. ~Return 200 with {"ok":true}. ~Write channel(number) for GET /channels/{number} with an integer path value. ~Return 200 with {"number":number}, or 422 for invalid input.
Nhầm công tắc
Sửa start() để nhận POST /fan. ~Trả 200 với {"running":true}. ~Từ chối GET /fan bằng 405. ~Kiểm tra OpenAPI có ghi thao tác POST.|Fix start() to accept POST /fan. ~Return 200 with {"running":true}. ~Reject GET /fan with 405. ~Check that OpenAPI lists POST.
Hai lần thêm tiền tố
Ghi mã HTTP khi mở lần lượt ba địa chỉ bản đồ.|Record the HTTP status for each map address.
Quầy bánh mì
Tạo APIRouter, nhóm đường có tiền tố /bread và thẻ menu. ~Gắn router vào app. ~Viết daily() cho GET /bread/daily. ~Trả 200 với {"loaves":12}. Đường /daily riêng lẻ phải nhận 404.|Create an APIRouter with prefix /bread and tag menu. ~Include it in app. ~Write daily() for GET /bread/daily. ~Return 200 with {"loaves":12}. The bare /daily path should get 404.
Thuê xuồng
Nhập available từ stock.py và cost(hours) từ fees.py. ~Viết quote(hours) cho GET /canoes. ~Đọc hours từ query, bắt buộc là số nguyên. ~Trả 200 với {"available":3,"price":…} theo số giờ. ~Thiếu hoặc sai kiểu thì trả 422.|Import available from stock.py and cost(hours) from fees.py. ~Write quote(hours) for GET /canoes. ~Require an integer query hours. ~Return 200 with {"available":3,"price":…} for the requested hours. ~Missing or invalid hours get 422.
Công tắc ở xưởng mộc
Đọc WOOD_DOCS khi nạp main.py. ~Chỉ bật /docs khi giá trị là chuỗi 1. Thiếu biến hoặc giá trị khác thì /docs trả 404. ~Giữ state() ở GET /saw, luôn trả 200 với {"ready":true}.|Read WOOD_DOCS at import. ~Enable /docs only for the string 1. Otherwise /docs returns 404. ~Keep state() at GET /saw returning 200 with {"ready":true}.
Ghế tên free
Ghi mã HTTP cho từng lượt tra. Chú ý tên row và roe ở lượt cuối.|Record each HTTP status. Notice row and roe in the last call.
Chìa khóa tủ đồ
Viết keys(zone, count) cho GET /lockers/{zone}. ~Nhận zone nguyên từ 1 đến 4 trên đường dẫn. ~Đọc count nguyên từ query, từ 1 đến 6, mặc định 1. ~Trả 200 với {"zone":zone,"count":count}. ~Sai giá trị thì trả 422.|Write keys(zone, count) for GET /lockers/{zone}. ~Accept integer zone from 1 to 4 in the path. ~Read integer count from the query, 1 to 6, default 1. ~Return 200 with {"zone":zone,"count":count}. ~Invalid values get 422.
Phiếu trực ca
Viết report cho GET /posts/{code}. Mã gồm L và hai chữ số. ~Trong query, bắt buộc có day dạng YYYY-MM-DD. ~Nhận duty lặp lại với giá trị watch hoặc repair. Nếu thiếu thì dùng danh sách rỗng. ~Nhận urgent kiểu boolean, mặc định false. ~Trả 200 với {"code":…,"day":…,"duty":[…],"urgent":…}. ~Sai dữ liệu thì trả 422.|Write report for GET /posts/{code}. Use L and two digits. ~Require a query day in YYYY-MM-DD format. ~Accept repeated duty values watch or repair, defaulting to an empty list. ~Read boolean urgent, default false. ~Return 200 with {"code":…,"day":…,"duty":[…],"urgent":…}. ~Invalid input gets 422.
Kệ sách trống
Giữ shelf ở GET /shelf. ~Truy vấn chỉ nhận floor, số nguyên từ 1 đến 3, được bỏ qua. ~Trả 200 với {"floor":null} nếu thiếu hoặc {"floor":2} khi chọn tầng 2. ~Từ chối tên lạ và giá trị sai bằng 422.|Keep shelf at GET /shelf. ~Accept only an optional integer query floor from 1 to 3. ~Return 200 with {"floor":null} when omitted or {"floor":2} for floor 2. ~Reject unknown keys and invalid values with 422.
Máy tính bảng ở tiệm hoa
Ghi mã HTTP cho mỗi lần gửi đơn. Hai lần đầu gửi JSON, lần cuối gửi chữ thuần.|Record each HTTP status. The first two send JSON and the last sends plain text.
Báo giá vé
Viết quote(form) cho POST /quote. ~Dùng BaseModel để nhận JSON chỉ có số nguyên seats từ 1 đến 5. ~Trả 200 với {"total":…}, mỗi ghế giá 20. ~Thiếu, sai hoặc thừa trường thì trả 422.|Write quote(form) for POST /quote. ~Use a BaseModel with only integer seats from 1 to 5. ~Return 200 with {"total":…} at 20 per seat. ~Missing, invalid or extra fields get 422.
Phiếu sửa máy
Viết repair(form) cho POST /repairs. ~Nhận contact chứa chuỗi name khác rỗng. ~Nhận parts gồm 1 đến 4 đối tượng, mỗi cái có count nguyên dương. ~Cấm trường thừa ở mọi cấp. ~Trả 200 với {"name":…,"units":…}, cộng tất cả count. ~Phiếu sai nhận 422.|Write repair(form) for POST /repairs. ~Require contact with a nonempty name string. ~Require parts with 1 to 4 objects, each with a positive integer count. ~Forbid extra keys at every level. ~Return 200 with {"name":…,"units":…}, summing all counts. ~Invalid forms get 422.
Chuông báo im lặng
Sửa rename ở PATCH /bells/{room}. ~Đọc room nguyên từ đường dẫn. ~Đọc ring kiểu boolean từ query, mặc định false. ~Đọc chuỗi label bắt buộc từ thân JSON. ~Trả 200 với {"room":room,"ring":ring,"label":label}. ~Thiếu nhãn hoặc sai kiểu nhận 422.|Fix rename at PATCH /bells/{room}. ~Read integer room from the path. ~Read boolean ring from the query, default false. ~Require string label in the JSON body. ~Return 200 with {"room":room,"ring":ring,"label":label}. ~Missing labels and bad types get 422.
Danh sách tập dượt
Ghi hai từ điển JSON đầu tiên và mã HTTP của lượt cuối.|Record the first two JSON objects and the final HTTP status.
Mục lục công khai
Viết catalogue() cho GET /art. ~Dùng model đầu ra để trả 200 với danh sách rows theo thứ tự. ~Mỗi dòng chỉ có title dạng chữ và year nguyên. ~OpenAPI phải mô tả câu trả lời là mảng.|Write catalogue() for GET /art. ~Use a response model and return 200 with rows in order. ~Expose only string title and integer year. ~OpenAPI should describe an array.
Bảng cây giống
Viết page cho GET /plants. ~Đọc offset nguyên từ 0, mặc định 0, và limit nguyên từ 1 đến 3, mặc định 2. ~Sai truy vấn nhận 422. ~Trả 200 với {"total":3,"items":[…]}, bỏ qua offset cây rồi lấy tối đa limit cây. ~Dùng model đầu ra, chỉ giữ name và unitPrice lấy từ price.|Write page for GET /plants. ~Use integer offset from 0, default 0, and limit from 1 to 3, default 2. ~Bad queries get 422. ~Return 200 with {"total":3,"items":[…]}, skipping offset plants and taking up to limit. ~Use a response model exposing name and unitPrice from price.
Điểm bị thiếu
Sửa score ở GET /scores/{n}. ~Với n nguyên, trả 200 chỉ gồm {"score":…}. ~Giữ điểm đã lưu, kể cả 0. Thiếu điểm thì trả null. ~Sai kiểu n nhận 422.|Fix score at GET /scores/{n}. ~Return 200 with only {"score":…} for integer n. ~Keep saved scores including zero. Use null when absent. ~Invalid n gets 422.
Cổng xoay bị hỏng
Ghi mã HTTP của từng cổng, kể cả khi thân chứa thông tin lỗi.|Record each gate's status even when the body contains an error.
Tủ đồ mới
Viết create(n) cho POST /lockers/{n} với n nguyên. ~Trả 201 với {"id":n}. ~Đặt header Location là /lockers/{n} với số tủ vừa tạo. ~Sai kiểu nhận 422.|Write create(n) for POST /lockers/{n} with integer n. ~Return 201 with {"id":n}. ~Set Location to the new path /lockers/{n}. ~Invalid n gets 422.
Hủy buổi tập
Viết cancel cho DELETE /slots/{code}. ~Xóa lịch A và trả 204 không có thân. ~Lịch B đã bắt đầu nên trả 409 với {"detail":"started"}. ~Mã lạ hoặc lịch đã xóa nhận 404 với {"detail":"missing"}.|Write cancel for DELETE /slots/{code}. ~Remove A and return empty 204. ~B has started, so return 409 with {"detail":"started"}. ~Unknown or deleted codes get 404 with {"detail":"missing"}.
Một dạng báo lỗi
Giữ book ở GET /books/{n}. ~Số nguyên 1 trả 200 với {"title":"Rain"}. ~Với 404, 405 và 422, trả application/problem+json chỉ gồm status và detail. ~Dùng mã HTTP thật trong status. Giữ chi tiết lỗi HTTP, riêng 422 dùng invalid. ~Giữ header Allow khi sai phương thức.|Keep book at GET /books/{n}. ~Integer 1 returns 200 with {"title":"Rain"}. ~For 404, 405 and 422 use application/problem+json with only status and detail. ~Use the HTTP code for status and the original detail, except invalid for 422. ~Preserve Allow for a wrong method.
Lỗi vắng trong tài liệu
Ghi tên thao tác dạng chuỗi rồi hai giá trị đúng sai cho sự có mặt của 404 và 422.|Record the operation ID as text, followed by two booleans for 404 and 422.
Ứng dụng xem gió
Viết wind() cho GET /wind. ~Trả 200 với {"speed":8}. ~Đặt operation ID là readWind. ~Gắn thẻ weather và tóm tắt Wind speed.|Write wind() for GET /wind. ~Return 200 with {"speed":8}. ~Set the operation ID to readWind. ~Use the weather tag and Wind speed summary.
Hai đời máy đọc điện
Viết old cho GET /v1/meters/{n} và new cho GET /v2/meters/{n}. ~Dùng reading(n) với n nguyên. Sai kiểu nhận 422. ~V1 trả 200 với {"kwh":…}. ~V2 trả 200 với {"reading":{"kwh":…}}.|Write old for GET /v1/meters/{n} and new for GET /v2/meters/{n}. ~Use reading(n) for integer n. Invalid input gets 422. ~V1 returns 200 with {"kwh":…}. ~V2 returns 200 with {"reading":{"kwh":…}}.
Hải đồ thất lạc
Giữ chart ở GET /charts/{code}. ~Mã A trả 200 với {"name":"Bay"}. ~Mã khác nhận 404 với {"detail":"missing"}. ~Khai 404 với mô tả No chart trong OpenAPI. ~Giữ schema, tức mô tả cấu trúc, của câu 200.|Keep chart at GET /charts/{code}. ~A returns 200 with {"name":"Bay"}. ~Other codes get 404 with {"detail":"missing"}. ~Document 404 with No chart in OpenAPI. ~Keep the 200 response schema.
Trạm nghe
Ghi số giây giả lập cho từng nhóm. Together gửi các yêu cầu cùng lúc, seconds đo thời gian trôi qua.|Record simulated seconds per group. Together sends calls at once and seconds measures elapsed time.
Tín hiệu đến chậm
Viết hàm bất đồng bộ sample cho GET /buoy/{n}. ~Nhận n nguyên, sai kiểu trả 422. ~Chờ asyncio.sleep(1) đúng một lần. ~Trả 200 với {"buoy":n}. ~Hai lượt hợp lệ cùng lúc mất một giây giả lập.|Write async sample for GET /buoy/{n}. ~Accept integer n or return 422. ~Await asyncio.sleep(1) once. ~Return 200 with {"buoy":n}. ~Two simultaneous calls take one simulated second.
Hai cảm biến
Viết hàm bất đồng bộ report cho GET /climate. ~Gọi read(2) và read(3) mỗi hàm một lần, cùng lúc. ~Hàm read(n) chờ n giây rồi trả gấp đôi n. ~Trả 200 với {"air":4,"soil":6} sau ba giây giả lập.|Write async report for GET /climate. ~Run read(2) and read(3) once each, together. ~Read waits n seconds and returns twice n. ~Return 200 with {"air":4,"soil":6} after three simulated seconds.
Máy quét làm chậm cả quầy
Sửa scan ở GET /scan/{n}. ~Nhận n nguyên, sai kiểu trả 422. ~Gọi device.scan(n) một lần trong luồng làm việc. ~Trả 200 với {"page":n}. ~Hai lượt cùng lúc phải xong trong hai giây giả lập.|Fix scan at GET /scan/{n}. ~Accept integer n or return 422. ~Call device.scan(n) once in a worker. ~Return 200 with {"page":n}. ~Two calls together must finish in two simulated seconds.
Kho nhạc cụ
Viết list_stock cho GET /v1/tools. ~Lọc theo kind chính xác nếu có. Nhận limit nguyên từ 1 đến 5, mặc định 2. ~Trả 200 với {"total":…,"items":[…]}, đếm trước khi lấy limit dòng đầu. ~Mỗi dòng công khai chỉ gồm id nguyên và kind dạng chữ. ~Viết add cho POST /v1/tools, chỉ nhận kind dài 1 đến 12 ký tự. ~Trả 201 với dòng mới và Location /v1/tools/{id}. Cấp mã từ 3, không dùng lại. ~Viết retire cho DELETE /v1/tools/{id}. Xóa thành công trả 204 rỗng. ~Mã thiếu nhận 404, đồ đang cho mượn nhận 409. Khai cả hai lỗi trong tài liệu. ~Mọi lỗi trả {"status":số} trùng mã HTTP, kể cả dữ liệu sai (422).|Write list_stock for GET /v1/tools. ~Filter by exact kind if supplied. Use integer limit from 1 to 5, default 2. ~Return 200 with {"total":…,"items":[…]}, counting before slicing. ~Expose only integer id and string kind. ~Write add for POST /v1/tools, accepting only kind of 1 to 12 characters. ~Return 201 with the new row and Location /v1/tools/{id}. Start at 3 and never reuse IDs. ~Write retire for DELETE /v1/tools/{id}. Successful removal returns empty 204. ~Missing IDs get 404 and loans get 409. Document both. ~All errors return {"status":number} matching the HTTP code, including invalid input (422).
Thẻ lên tàu
Viết info cho GET /v1/passes/{code}. ~Viết hàm bất đồng bộ print_pass cho POST /v1/passes/{code}/print. ~Cả hai nhận mã P và hai chữ số. Sai dạng nhận 422, mã lạ nhận 404 với {"detail":"missing"}. ~Tra cứu trả 200 chỉ có code và seat. ~In vé đã hủy nhận 409 với {"detail":"cancelled"}. ~Vé còn hiệu lực gọi printer.issue(code) một lần trong luồng làm việc. Trả 200 với {"label":…}. ~Hai lượt in mất hai giây giả lập. ~Khai 404 và 409 cho đường in.|Write info for GET /v1/passes/{code}. ~Write async print_pass for POST /v1/passes/{code}/print. ~Both accept P and two digits. Invalid codes get 422 and missing ones get 404 with {"detail":"missing"}. ~Lookup returns 200 with only code and seat. ~Printing cancelled passes gets 409 with {"detail":"cancelled"}. ~Call printer.issue(code) once in a worker for a valid pass. Return 200 with {"label":…}. ~Two prints take two simulated seconds. ~Document 404 and 409 for printing.
Tấm biển đồng
Ghi mã HTTP của từng đơn. Tên đầu tiên gồm đúng hai dấu cách.|Record each HTTP status. The first name is exactly two spaces.
Mã tủ hồ sơ
Viết label cho POST /labels. ~Nhận chuỗi code trong JSON. Cắt khoảng trắng hai đầu rồi viết hoa. ~Kiểm mã đã dọn gồm đúng ba chữ cái ASCII. ~Trả 200 với {"code":…} hoặc 422 nếu sai.|Write label for POST /labels. ~Read string code from JSON. Trim and uppercase it. ~Require exactly three ASCII letters after cleanup. ~Return 200 with {"code":…} or 422 for invalid input.
Khung giờ tập
Viết reserve cho POST /rooms. ~Nhận start và end là số nguyên từ 0 đến 24. ~Dùng model validator sau khi đổi kiểu để kiểm end lớn hơn start. ~Trả 200 với {"hours":…} bằng hiệu hai giờ. ~Sai dữ liệu nhận 422.|Write reserve for POST /rooms. ~Require integers start and end from 0 to 24. ~Use an after model validator to require end greater than start. ~Return 200 with {"hours":…} as the difference. ~Invalid input gets 422.
Dòng chú thích rỗng
Sửa caption ở POST /caption. ~Cắt khoảng trắng hai đầu chuỗi text. ~Kiểm còn 1 đến 6 ký tự sau khi cắt. ~Trả 200 với {"text":…} hoặc 422 nếu sai.|Fix caption at POST /caption. ~Trim the string text. ~Require 1 to 6 characters after trimming. ~Return 200 with {"text":…} or 422.
Cân ở chợ
Ghi mã HTTP cho từng lượt cân. Phân biệt note bị thiếu, null và chuỗi rỗng.|Record each HTTP status. Distinguish missing note, null and empty text.
Liên kết phòng tranh
Viết invite cho POST /invite. ~Nhận url dạng HTTP hoặc HTTPS. ~Nhận copies nguyên từ 1 đến 4, từ chối chuỗi số và boolean. ~Trả 200 với {"copies":…} hoặc 422 nếu sai.|Write invite for POST /invite. ~Accept an HTTP or HTTPS url. ~Require integer copies from 1 to 4, rejecting strings and booleans. ~Return 200 with {"copies":…} or 422.
Sổ kính thiên văn
Viết record cho POST /observations. ~Nhận id kiểu UUID và seen có múi giờ. ~Trả 200 với {"id":…,"offsetMinutes":…}, dùng UUID chuẩn và số phút lệch UTC có dấu. ~Sai dữ liệu nhận 422.|Write record for POST /observations. ~Accept UUID id and zoned time seen. ~Return 200 with {"id":…,"offsetMinutes":…}, using a canonical UUID and signed UTC offset in minutes. ~Bad input gets 422.
Nhầm quầy nhận hàng
Sửa pickup ở POST /pickup. ~Dùng union có nhãn by để chọn mẫu. ~Nhận {"by":"ticket","number":…} với số nguyên dương. ~Hoặc nhận {"by":"name","name":…} với tên khác rỗng. ~Trả 200 với {"by":…}. ~Sai nhận 422 chỉ cho nhánh được chọn. Nhãn lạ cũng nhận 422.|Fix pickup at POST /pickup. ~Use a union tagged by by. ~Accept {"by":"ticket","number":…} with a positive integer. ~Alternatively accept {"by":"name","name":…} with a nonempty name. ~Return 200 with {"by":…}. ~Invalid input gets 422 for the selected branch. Unknown tags also get 422.
Đổi cỡ trang
Ghi số dòng size ở lần đọc cuối mỗi nhóm. Mỗi nhóm bắt đầu khi FILM_SIZE chưa đặt.|Record size from the final read in each group. FILM_SIZE starts unset.
Giới hạn lò nung
Khi nạp main.py, dùng BaseModel kiểm CLAY_MAX là số nguyên từ 1 đến 10, mặc định 4. ~Cấu hình sai phải ném ValidationError. ~Viết limit() cho GET /limit trả 200 với {"max":…}.|At import use BaseModel to validate CLAY_MAX as an integer from 1 to 10, default 4. ~Invalid settings must raise ValidationError. ~Write limit() for GET /limit returning 200 with {"max":…}.
Ba nguồn cấu hình
Viết load(override=None) trả model có rows nguyên từ 1 đến 20. ~Ưu tiên lần lượt đối số, SHOW_ROWS, rows trong local và mặc định 5. ~Từ chối giá trị sai. ~Viết page() cho GET /rows dùng load() và trả 200 với {"rows":…}.|Write load(override=None) returning a model with integer rows from 1 to 20. ~Prefer the explicit argument, SHOW_ROWS, local rows and finally 5. ~Reject invalid values. ~Write page() for GET /rows using load() and returning 200 with {"rows":…}.
Khóa lọt vào nhật ký
Giữ settings và dùng SecretStr cho key để che khóa trong repr. ~Sửa desk() ở GET /desk. ~Trả 200 chỉ có {"ready":true} nếu khóa khác rỗng, ngược lại trả {"ready":false}.|Keep settings and use SecretStr for key to mask it in repr. ~Fix desk() at GET /desk. ~Return 200 with only {"ready":true} for a nonempty key or {"ready":false} otherwise.
Ghi chú trống
Ghi ba từ điển JSON mà edit trả về.|Record the three JSON objects returned by edit.
Biên lai có phần lẻ
Viết receipt cho POST /receipt. ~Nhận unitPrice là Decimal dương và count là số nguyên dương. ~Dùng trường tính toán total bằng giá nhân số lượng. ~Trả 200 với count nguyên và hai chuỗi unitPrice, total giữ số chữ số thập phân. ~Sai nhận 422.|Write receipt for POST /receipt. ~Require positive Decimal unitPrice and positive integer count. ~Compute total as price times count. ~Return 200 with integer count and strings unitPrice and total preserving decimal places. ~Invalid input gets 422.
Mã cuộn phim dài
Viết reel cho GET /reels/{n}. ~Nhận n nguyên dương, sai trả 422. ~Trả 200 với {"reelId":"…","archived":true}, giữ đúng từng chữ số.|Write reel for GET /reels/{n}. ~Require positive integer n or return 422. ~Return 200 with {"reelId":"…","archived":true}, preserving every digit.
Số phòng biến mất
Sửa change ở PATCH /visit. ~Nhận note và room dạng chuỗi. Cả hai được bỏ qua hoặc nhận null. ~Giữ trường thiếu, xóa bằng null và lưu cả chuỗi rỗng. ~Trả 200 đủ hai trường. Sai kiểu nhận 422.|Fix change at PATCH /visit. ~Accept optional string note and room, both nullable. ~Keep omitted fields, clear nulls and store empty strings. ~Return 200 with both fields. Invalid types get 422.
Phiếu may đo
Viết card() cho GET /card và change cho PATCH /card. ~Cả hai trả 200 với minSize, maxSize, hiệu span và note có thể null. ~PATCH nhận bất kỳ phần nào trừ span. Giữ trường thiếu, chỉ note được xóa bằng null. ~Cắt khoảng trắng hai đầu và từ chối ghi chú rỗng. ~Hai cỡ phải là số nguyên nghiêm ngặt từ 1 đến 10, minSize nhỏ hơn maxSize sau khi gộp. ~Từ chối trường thừa và thay đổi sai bằng 422 trước khi ghi.|Write card() for GET /card and change for PATCH /card. ~Both return 200 with minSize, maxSize, their difference span and nullable note. ~PATCH accepts any subset except span. Keep omitted fields and allow null only for note. ~Trim notes and reject blanks. ~Require strict integers from 1 to 10 and minSize below maxSize after merging. ~Reject extras and invalid changes with 422 before writing.
Hóa đơn thuê máy
Viết quote cho POST /rental. ~Bắt buộc có dailyRate là Decimal dương. ~Nhận days là số nguyên nghiêm ngặt từ 1 đến RENT_DAYS, mặc định trần 5. ~Dùng payment là union có nhãn kind. Tiền mặt chỉ có kind cash. ~Phiếu có kind voucher và code gồm đúng ba chữ cái in hoa sau khi cắt khoảng trắng và đổi sang chữ hoa. ~Cấm trường thừa mọi cấp, sai nhận 422. ~Trả 200 gồm days, payment và chuỗi total giữ số chữ số thập phân.|Write quote for POST /rental. ~Require positive Decimal dailyRate. ~Require strict integer days from 1 to RENT_DAYS, default cap 5. ~Use a payment union tagged by kind. Cash has only kind cash. ~Voucher has kind voucher and code of three uppercase letters after cleanup. ~Reject extras at all levels and invalid data with 422. ~Return 200 with days, payment and string total preserving decimal places.
Hai con dấu
Ghi từng cặp số dưới dạng danh sách. Nhóm cuối chỉ ghi kết quả lần gọi thứ hai.|Record each pair as a list. In the last group record only the second reply.
Tìm khung tranh
Dùng find(code) qua Depends để tra stock. ~Viết size ở GET /frames/{code}, trả 200 với {"size":…}. ~Viết cost ở GET /frames/{code}/cost, trả 200 với {"cost":…}. ~Mã lạ nhận 404 với {"detail":"missing"} ở cả hai.|Use find(code) through Depends to look up stock. ~Write size for GET /frames/{code}, returning 200 with {"size":…}. ~Write cost for GET /frames/{code}/cost, returning 200 with {"cost":…}. ~Missing codes get 404 with {"detail":"missing"} on both.
Mẻ bánh mới
Dùng batch() làm dependency của oven và box. ~Nhận cả hai qua Depends trong ticket cho GET /ticket. ~Dùng bộ đếm có sẵn đúng một lần mỗi yêu cầu, bắt đầu từ 1. ~Trả 200 với {"oven":n,"box":n}.|Use batch() as a dependency of oven and box. ~Inject both into ticket at GET /ticket. ~Use the counter once per request, starting at 1. ~Return 200 with {"oven":n,"box":n}.
Cửa phụ bỏ ngỏ
Giữ tools ở GET /staff/tools và parts ở GET /staff/parts. ~Dùng dependency của router để yêu cầu header X-Badge: blue trên cả hai đường. ~Thiếu hoặc sai nhận 401 với {"detail":"badge"}. ~Thành công trả 200 với {"count":4} cho tools và {"count":9} cho parts. ~Giữ /docs mở.|Keep tools at GET /staff/tools and parts at GET /staff/parts. ~Require X-Badge: blue via a router dependency on both. ~Missing or wrong badges get 401 with {"detail":"badge"}. ~Return 200 with {"count":4} for tools and {"count":9} for parts. ~Keep /docs open.
Chìa khóa chưa trả
Ghi toàn bộ danh sách log sau mỗi nhóm. Nhóm cuối gồm hai lượt gọi.|Record the full log after each group. The last group contains two calls.
Kính hiển vi dùng chung
Viết dependency borrow() dùng yield cho sample ở GET /samples/{n}. ~Ghi open vào log khi vào và close khi ra, kể cả lúc lỗi. ~Số nguyên dương n trả 200 với {"sample":n}. ~Số nguyên khác nhận 404 với {"detail":"missing"}. Sai kiểu nhận 422.|Write a yield dependency borrow() for sample at GET /samples/{n}. ~Log open and close even on failure. ~Positive integer n returns 200 with {"sample":n}. ~Other integers get 404 with {"detail":"missing"}. Invalid types get 422.
Chuông đóng cửa
Dùng register() với yield và phạm vi function trong entry ở GET /entry. ~Trả 200 với {"ok":true}. ~Ghi open, visit, close, sent vào log theo thứ tự. ~Dùng hàm sent có sẵn làm tác vụ nền.|Use register() with yield and function scope in entry at GET /entry. ~Return 200 with {"ok":true}. ~Log open, visit, close, sent in order. ~Use the supplied sent function as a background task.
Biên nhận sai
Giữ session làm dependency dùng yield để cấp hàm lưu cho mỗi yêu cầu. Hàm save ở POST /sales/{n} nhận hàm lưu từ session. ~Gọi commit(n) trước khi báo thành công. ~Lưu xong trả 200 với {"saved":n}. ~Lưu hỏng trả 503 với {"detail":"offline"} và sales không có thêm dòng nào. ~Mỗi lượt có n nguyên đều ghi open, commit, close vào log đúng một lần.|Keep session as a yield dependency. Save at POST /sales/{n} receives its writer from session. ~Call commit(n) before reporting success. ~Return 200 with {"saved":n} after saving. ~On failure return 503 with {"detail":"offline"} and leave sales unchanged. ~Log open, commit and close once per integer request.
Thẻ vào phòng thu
Ghi mã HTTP khi thiếu thẻ, dùng thẻ A và dùng thẻ B.|Record the HTTP status for no pass, pass A and pass B.
Thẻ nhân viên
Dùng person qua Depends trong me ở GET /me. ~Đọc header X-Card. A là Hoa, B là Kim. ~Trả 200 với {"name":…}. ~Thẻ thiếu hoặc lạ nhận 401 với {"detail":"unknown"}.|Use person through Depends in me at GET /me. ~Read X-Card. A means Hoa and B means Kim. ~Return 200 with {"name":…}. ~Missing and unknown cards get 401 with {"detail":"unknown"}.
Lịch trực bếp
Viết allow(*roles) trả về dependency dùng role để đọc X-Badge. ~Cho chef và helper gọi view ở GET /roster. ~Chỉ cho chef gọi publish ở POST /roster. ~Trả 200 với {"role":…}. ~Thẻ thiếu hoặc lạ nhận 401 với {"detail":"unknown"}. Sai vai nhận 403 với {"detail":"denied"}.|Write allow(*roles) returning a dependency that reads X-Badge through role. ~Allow chef and helper to call view at GET /roster. ~Only chef may call publish at POST /roster. ~Return 200 with {"role":…}. ~Missing or unknown badges get 401 with {"detail":"unknown"}. Wrong roles get 403 with {"detail":"denied"}.
Bản thu riêng
Giữ track ở GET /tracks/{n}. ~Đọc X-User. Chỉ biết A và B, người lạ nhận 401 với {"detail":"unknown"}. ~Bản thu thiếu hoặc của người khác nhận 404 với {"detail":"missing"}. ~Chủ bản thu nhận 200 với {"title":…}. ~Sai kiểu n nhận 422 với người đã biết.|Keep track at GET /tracks/{n}. ~Read X-User. Only A and B are known. Others get 401 with {"detail":"unknown"}. ~Missing and foreign tracks get 404 with {"detail":"missing"}. ~Owners get 200 with {"title":…}. ~Bad n gets 422 for known users.
Cân ở quầy tái chế
Ghi số kg trong JSON sau mỗi lần đọc.|Record the kg value in each JSON reply.
Cổng có giới hạn
Viết lớp gọi được Limit(maximum). ~Dùng một đối tượng gate = Limit(2) qua Depends trong enter ở POST /enter. ~Bắt buộc có X-Card, thiếu nhận 422. ~Trả 200 với {"left":…} là số lượt còn lại của thẻ. ~Hết lượt nhận 429 với {"detail":"full"}.|Write callable class Limit(maximum). ~Use a single gate = Limit(2) through Depends in enter at POST /enter. ~Require X-Card or return 422. ~Return 200 with {"left":…} for the card's remaining entries. ~Exhausted cards get 429 with {"detail":"full"}.
Mở cửa đài quan sát
Dùng lifespan để ghi open lúc khởi động và close khi dừng. ~Viết view() ở GET /sky để ghi view. ~Trả 200 với {"ready":true}. ~Giữ danh sách log để kiểm qua nhiều lượt.|Use lifespan to log open at startup and close at shutdown. ~Write view() at GET /sky to log view. ~Return 200 with {"ready":true}. ~Keep log across visits.
Đồng hồ không nghe bài kiểm
Giữ clock mặc định và nhận nó qua Depends trong pool ở GET /pool. ~Trước 18 giờ trả 200 với {"open":true}. ~Từ 18 giờ trở đi trả 200 với {"open":false}. ~Cho phép bài kiểm thay clock.|Keep the default clock and inject it with Depends in pool at GET /pool. ~Before 18 return 200 with {"open":true}. ~From 18 return 200 with {"open":false}. ~Allow tests to override clock.
Quầy phục trang
Dùng store() qua Depends để cấp kho có sẵn. ~Đọc X-Card trong person. Chỉ biết A và B, người khác nhận 401 với {"detail":"unknown"}. ~Sau khi nhận diện, dùng session có yield, ghi open và close đúng một lần cho mỗi người đã biết, kể cả khi lỗi. ~Viết view cho GET /costumes/{code} trả 200 với {"name":…}. ~Viết give_back cho POST /costumes/{code}/return để đánh dấu đã trả và gửi 200 với {"returned":true}. ~Lần trả sau nhận 409 với {"detail":"returned"}. ~Cả hai đường trả 404 với {"detail":"missing"} nếu thiếu hoặc thuộc người khác.|Use store() through Depends to supply the stock. ~Read X-Card in person. Only A and B are known. Others get 401 with {"detail":"unknown"}. ~After identification use a yield session. Log open and close once even on errors. ~Write view for GET /costumes/{code} returning 200 with {"name":…}. ~Write give_back for POST /costumes/{code}/return to mark a return and send 200 with {"returned":true}. ~Repeat returns get 409 with {"detail":"returned"}. ~Both paths return 404 with {"detail":"missing"} for missing or foreign items.
Chuyển sách giữa kệ
Viết move cho POST /move. ~Đọc X-Role. Người lạ nhận 401 với {"detail":"unknown"}, reader nhận 403 với {"detail":"denied"}. ~Chỉ clerk được chuyển. Dùng session có yield, ghi open và close kể cả khi lỗi. ~JSON chỉ nhận codes là danh sách chuỗi không rỗng. Sai nhận 422. ~Thiếu mã trong kho thì trả 404 với {"detail":"missing"}. ~Tạo từ điển mới, đặt các kệ được chọn thành B và truyền cho hàm lưu do save cấp qua Depends. ~Lưu lỗi trả 503 với {"detail":"offline"} và giữ nguyên kho. ~Trả 200 với moved là số mã khác nhau và hour từ dependency clock. ~Viết shelves() cho GET /shelves, công khai, trả 200 cùng kho hiện tại.|Write move for POST /move. ~Read X-Role. Unknown callers get 401 with {"detail":"unknown"} and readers get 403 with {"detail":"denied"}. ~Only clerk can move books. Use a yield session and log open and close even on errors. ~Accept only codes as a nonempty list of strings. Invalid input gets 422. ~Missing codes get 404 with {"detail":"missing"}. ~Build a new dictionary with selected shelves set to B and pass it to the writer from save via Depends. ~Save errors get 503 with {"detail":"offline"} and leave stock intact. ~Return 200 with moved as the distinct count and hour from clock. ~Write public shelves() for GET /shelves returning 200 with current stock.
`;
