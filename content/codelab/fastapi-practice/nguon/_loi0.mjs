export default `
Bảng giờ phà
Mi trực bến phà và phụ trách bảng điện tử. Có người nhập màu phà thay cho số hiệu, có máy lại gửi lệnh cập nhật khi chỉ cần xem. Mi muốn biết lần nào hàm \`boat\` thực sự được gọi.|Mi runs the ferry display. One visitor enters a colour instead of a number. Another device sends an update, so Mi wants to know which calls reach boat.
Bạn dò phương thức và đường dẫn trước, rồi mới xét kiểu của \`number\`.|Check the method and path first, then the type of \`number\`.
Bạn thử tách lỗi chọn đường khỏi lỗi đọc số.|Separate a routing error from a bad number.
GET với số 7 gọi boat và nhận 200. Chữ blue vẫn khớp đường nhưng không đổi được thành số nguyên nên nhận 422. POST gặp đường có thật nhưng sai phương thức nên nhận 405.|GET with 7 reaches boat and gets 200. Blue matches the path but fails integer parsing with 422. POST finds the path but gets 405 for the wrong method.
Nếu Mi ghi nhận lượt tra bên trong boat, hai lần lỗi sẽ vắng mặt trong sổ. Đếm ở đó sẽ khiến bến tưởng chỉ có một máy gửi yêu cầu.|If Mi counts visits inside boat, both failures disappear from her log. The desk would think only one request arrived.
Khi nhận báo cáo lỗi, bạn nên xin cả phương thức lẫn địa chỉ. Chỉ nhìn chữ /boats/7 thì chưa biết máy đã gửi gì.|Ask for both the method and the address when a bug comes in. The path alone cannot tell you what the device sent.
Bạn thấy blue nằm đúng chỗ nên đoán 200. FastAPI còn kiểm kiểu trước khi gọi hàm.|You expect 200 because blue fits the path. FastAPI still checks the type.
Bạn nghĩ POST cũng đọc được số 7. Đường này chỉ nhận GET.|You expect POST to read boat 7 too. This route only accepts GET.

Biển báo ở sân băng
Linh phụ trách sân băng và muốn khách biết cửa đang mở trước khi đi tới. Bảng điện tử cần một câu trả lời mà máy đọc được. Nhân viên trực ca cũng cần tự thử đường này trên trang tài liệu.|Linh runs an ice rink. Visitors need to know if it is open before they set out. The display needs a machine-readable answer and staff need a way to try it.
Bạn nhìn vào cách FastAPI nối một địa chỉ với hàm Python.|Look at how FastAPI connects an address to a Python function.
Bạn kiểm lại phương thức đọc và kiểu của giá trị \`open\`.|Check the read method and the type of \`open\`.
Khi nạp main.py, FastAPI đăng ký rink cho GET /rink. Mỗi lượt gọi trả từ điển Python, rồi FastAPI đổi nó thành JSON, dạng dữ liệu mà bảng điện tử đọc được.|FastAPI registers rink for GET /rink when main.py loads. Each call returns a Python dictionary that FastAPI turns into JSON for the display.
Nếu bạn gửi chữ \`"true"\` trong dấu nháy, bảng nhận chuỗi. Phần mềm kiểm kiểu nghiêm sẽ bỏ qua trạng thái và khách vẫn thấy thông tin cũ.|Quoted true is a string. A strict display may ignore it and keep showing the old state.
Linh có thể mở /docs để thử đường vừa thêm. Bản mô tả OpenAPI ở /openapi.json cũng phải có thao tác GET đó.|Linh can try the new route in /docs. The OpenAPI description at /openapi.json should list the same GET operation.
Bạn chọn POST vì bảng đang gửi yêu cầu. Bảng chỉ đọc trạng thái nên nó dùng GET.|You pick POST because the sign sends a request. It reads the state with GET.
Bạn nghĩ chữ true và giá trị đúng giống nhau. Máy đọc phân biệt chuỗi với boolean.|You treat the word \`"true"\` as a boolean. The client distinguishes strings from booleans.

Hóa đơn ở tiệm may
Mai tính tiền nút áo theo chiếc. Máy tính tiền cũ gửi số lượng trên địa chỉ, máy mới gửi một tờ khai trong phần thân. Mai cần biết máy nào in được hóa đơn trước khi thay cả dàn máy.|Mai charges per button. The old till puts the count in the address and the new one sends a form in the body. Mai needs to know which till can print a bill.
Bạn lần từ chữ ký hàm tới nơi FastAPI tìm \`buttons\` rồi mới tính tiền.|Trace the function signature to the source of \`buttons\` before doing the maths.
Bạn xem phần sau dấu hỏi và phần thân JSON có được đọc chung không.|Check whether FastAPI reads the query and JSON body together.
Lượt đầu đổi chữ 4 thành số rồi nhân với 3, nên \`cost\` là 12. Lượt hai có chữ four nên nhận 422. Lượt cuối cũng nhận 422 vì thiếu \`buttons\` trong query, phần sau dấu hỏi.|The first call parses 4 and multiplies by 3, so \`cost\` is 12. The word four gives 422. The last call also gets 422 because \`buttons\` is missing from the query after the question mark.
Nếu người viết máy mới chỉ đối chiếu tên trường, họ sẽ thấy \`buttons\` ở cả hai nơi. Khách vẫn phải chờ vì hàm tính tiền chưa được gọi.|The new till uses the right field name in the wrong place. The customer waits because the price function never runs.
Khi đổi cách gửi dữ liệu, bạn nên thử một hóa đơn thật từ mỗi đời máy. Trang /docs cho biết trường nào nằm ở đâu.|When changing the request format, try a bill from each till. The docs show where each field belongs.
Bạn nhân chuỗi 4 với 3 nên đoán 444. FastAPI đã đổi kiểu trước phép nhân.|You expect 444 from repeating a string. FastAPI parses the number first.
Bạn thấy POST nên tìm \`buttons\` trong JSON. Kiểu int đơn lẻ ở đây lấy từ query.|You look in JSON because this is POST. Here the plain integer comes from the query.

Sơn cho sân khấu
Hậu phụ trách mua sơn cho đội dựng cảnh. Có hôm người đặt gõ chữ vào ô số lon, làm màn hình báo giá đứng lại. Hậu muốn biết ngay khi số lượng vượt sức chở của xe.|Hau buys paint for stage sets. A word in the quantity box once froze the price screen. He also needs to catch orders too large for the van.
Bạn xem dữ liệu nào cần được kiểm trước khi tính giá.|Look at what must be checked before pricing.
Bạn xác định hai đầu khoảng có được phép đặt hàng không.|Decide whether both ends of the range are allowed.
FastAPI đọc cans từ query, phần sau dấu hỏi. Nó kiểm kiểu số nguyên và giới hạn trước khi gọi price. Với hai lon, hàm nhân 2 với 15 rồi trả tổng 30.|FastAPI reads cans from the query after the question mark. It checks the integer and its bounds before calling price. Two cans at 15 each cost 30.
Nếu chỉ kiểm kiểu, số âm vẫn qua. Hậu sẽ thấy một báo giá âm dù chưa ai mua được sơn.|Checking only the type lets negative numbers through. Hau would see a negative bill for an impossible order.
Bạn nên thử cả tám lon và chín lon. Hai lượt sát nhau cho thấy ngay xe vừa đầy có bị từ chối oan không.|Try eight cans and then nine. These calls show whether a full van is wrongly rejected.
Bạn nghĩ số nguyên đã đủ để đếm lon. Số nguyên vẫn có thể âm.|You assume any integer is a valid count. It can still be negative.
Bạn đặt giới hạn nhỏ hơn tám vì xe chở tối đa tám. Xe vẫn nhận được đúng tám lon.|You use less than eight for a maximum of eight. A full load is valid.

Gõ nhầm cửa
Vân trực quầy hồ bơi và vừa nhận một máy tính bảng mới. Máy đọc được số làn bơi nhưng báo lỗi khi gửi thay đổi. Vân muốn xem liệu trang tài liệu có mở được để kiểm tra cách gọi hay không.|Van works at the pool desk. A new tablet reads the lane count but fails to update it. She wants to know if the docs are available to check the request.
Bạn dò từng cặp phương thức và đường dẫn, rồi kiểm các đường FastAPI tự thêm.|Match each method and path, then check what FastAPI adds.
Bạn phân biệt địa chỉ chưa có với địa chỉ có nhưng từ chối thao tác.|Distinguish a missing path from a rejected method.
GET /pool gọi pool và nhận 200. PUT /pool gặp đúng địa chỉ nhưng thiếu hàm xử lý nên nhận 405. GET /docs nhận 200 vì FastAPI tự tạo trang ấy.|GET /pool reaches pool and gets 200. PUT finds the path but has no handler, so it gets 405. GET /docs gets 200 because FastAPI adds that page.
Nếu Vân chỉ kiểm tra địa chỉ, cô sẽ tưởng máy mới gọi đúng. Người trực vẫn không sửa được số làn vì thao tác ghi chưa có.|Checking the address alone makes the tablet look correct. Staff still cannot change the lane count because no write operation exists.
Khi gặp 405, bạn có thể đọc header Allow, dòng thông tin liệt kê phương thức được phép. Nó giúp bạn kiểm tra xem máy khách đã gửi nhầm lệnh chưa.|For a 405, check the Allow header. It lists the methods the server accepts.
Bạn nghĩ đường đã có thì PUT cũng chạy. Mỗi phương thức cần được đăng ký.|You expect PUT to work on a known path. Each method needs registration.
Bạn không thấy hàm docs nên đoán 404. FastAPI tạo trang này mặc định.|You guess 404 because there is no docs function. FastAPI creates it by default.

Màn hình lò gốm
Tú trông lò gốm và muốn xem nhiệt độ từ bàn đóng hàng. Xưởng chưa nối cảm biến nên Tú cần một số đo mẫu để kiểm tra màn hình. Bạn dựng đường đầu tiên cho ứng dụng của xưởng.|Tu tends a kiln and wants the temperature at the packing desk. The sensor is not connected yet. A sample reading will let him test the display.
Bạn tìm đối tượng nhận yêu cầu trong main.py.|Find the object that receives requests in main.py.
Bạn kiểm xem màn hình đang đọc số hay chữ.|Check whether the display expects a number or text.
Máy chủ nạp app từ main.py. Khi màn hình gửi GET /kiln, FastAPI gọi temperature và chuyển từ điển thành JSON có trường degrees.|The server loads app from main.py. GET /kiln calls temperature, and FastAPI turns the dictionary into JSON with a degrees field.
Nếu bạn viết 850 trong dấu nháy, màn hình có thể hiện đúng chữ nhưng phép so ngưỡng nhiệt sẽ hỏng. Tú cần số nguyên để thử cả cảnh báo.|Quoted 850 may look right on screen but break a temperature comparison. Tu needs an integer to test the alarm.
Bạn nên ghi rõ đây là số mẫu khi bàn giao. Người trực lò cần biết lúc nào màn hình bắt đầu đọc cảm biến thật.|Label the reading as a sample at handover. The operator needs to know when the display starts using the real sensor.
Bạn nghĩ mọi dữ liệu trên màn hình đều là chữ. Trường degrees phải là số.|You assume everything on screen is text. Degrees must be a number.
Bạn đặt tên đường theo thiết bị của mình. Màn hình đã được cấu hình gọi /kiln.|You name the route after your device. The display already calls /kiln.

Thử liên lạc với đài
Ngọc trực đài và cần biết máy chủ còn trả lời trước khi chuyển kênh. Màn hình còn phải đọc lại số kênh mà người điều khiển vừa nhập. Hai thao tác này dùng hai địa chỉ riêng.|Ngoc runs a radio desk. She checks that the server responds before changing channels. The display then needs to read back the selected number.
Bạn xem phần nào của địa chỉ thay đổi theo kênh.|Find the part of the address that changes with the channel.
Bạn đối chiếu tên trong ngoặc nhọn với tên tham số và kiểu của nó.|Match the name in braces with the parameter and its type.
FastAPI gọi ping khi nhận GET /ping. Với đường kênh, nó lấy đoạn cuối làm number, đổi sang số nguyên rồi chuyển cho channel. Chữ không đổi được sẽ nhận 422.|GET /ping calls ping. For a channel, FastAPI parses the final path segment as an integer and passes it to channel. Bad text gets 422.
Nếu bạn luôn trả số 4 như lần thử đầu tiên, Ngọc sẽ tưởng đài chưa chuyển kênh. Một lần thử với kênh 19 sẽ lộ lỗi.|A fixed answer of 4 makes Ngoc think the channel never changed. Trying channel 19 exposes the fault.
Khi kiểm tra liên lạc, bạn nên thử riêng đường báo sống và đường nghiệp vụ. Máy chủ trả lời ping chưa đảm bảo đọc được kênh.|Test the health check and the channel lookup separately. A working ping does not prove the lookup works.
Bạn nghĩ số trên địa chỉ tự thành số nguyên. FastAPI cần chú thích kiểu để đổi nó.|You assume digits in a path are already integers. FastAPI needs a type hint.
Bạn chép số từ ví dụ vì lần thử đầu đạt. Màn hình cần số của từng lượt gọi.|You copy the sample number after one good test. Each request needs its own value.

Nhầm công tắc
Tâm lắp bảng điều khiển quạt cho một nhà kính. Bấm nút khởi động thì bảng báo 405, dù trang tài liệu vẫn hiện đường /fan. Phần cứng chỉ gửi được POST nên Tâm nhờ bạn sửa máy chủ.|Tam installs a greenhouse fan switch. Pressing it gives 405 even though /fan appears in the docs. The panel can only send POST, so the server needs a fix.
Bạn xem phương thức được đăng ký ngay trên hàm start.|Check the method registered above start.
Bạn kiểm cả hai thao tác đọc và bật trên cùng địa chỉ.|Try both reading and starting at the same address.
FastAPI đối chiếu POST /fan với đường đã đăng ký rồi gọi start. Câu trả lời 200 chứa trạng thái running. Khi có người dùng GET, FastAPI từ chối bằng 405.|FastAPI matches POST /fan and calls start. The 200 reply contains running. A GET on the same path receives 405.
Bản cũ chỉ nhận GET nên nút bấm chưa vào tới hàm. Đổi nội dung trả về sẽ không giúp Tâm bật được quạt.|The old route only accepts GET, so pressing the switch never reaches the function. Changing the reply cannot fix it.
Bạn nên kiểm lại thao tác trong /openapi.json sau khi sửa. Máy khách sinh từ tài liệu cũ có thể vẫn gọi GET.|Check the operation in /openapi.json after the fix. A client built from older docs may still send GET.
Bạn thấy /fan có trong tài liệu nên sửa thân hàm. Lỗi xảy ra trước khi hàm chạy.|You edit the body because /fan exists. The failure happens before the function runs.
Bạn dùng số 1 để biểu diễn bật. Bảng cần giá trị boolean true.|You use 1 for on. The panel expects a boolean.

Hai lần thêm tiền tố
Hà dẫn khách đi xem tranh ở bảo tàng. Sau khi nhóm kỹ thuật tách bản đồ thành router riêng, mã trên vé dẫn tới trang 404. Hà cần tìm địa chỉ đang hoạt động để báo người in vé.|Ha guides visitors through a museum. After the map moved to its own router, the link on tickets gave 404. She needs the working address for the printer.
Bạn lần từ \`include_router\` vào router rồi tới đường của layout.|Start at \`include_router\`, then follow the router to layout.
Bạn đếm số lần tiền tố /art được ghép vào địa chỉ.|Count how many times the prefix /art is added.
GET /map thiếu cả hai tiền tố nên nhận 404. GET /art/map vẫn thiếu một lần /art nên cũng nhận 404. GET /art/art/map khớp đủ và trả 200.|GET /map misses both prefixes and gets 404. GET /art/map still misses one and gets 404. GET /art/art/map matches and returns 200.
Người tách mã tưởng hai chỗ khai tiền tố sẽ thay nhau. FastAPI ghép cả hai nên khách cầm vé cũ không mở được bản đồ.|The developer expected one prefix to replace the other. FastAPI joins both, so old tickets lead nowhere.
Trước khi in lại vé, bạn nên bàn với nhóm xem có thể giữ địa chỉ cũ không. Kiểm tra danh sách paths trong OpenAPI sẽ thấy đường cuối cùng.|Before printing new tickets, ask if the old link can stay. OpenAPI paths show the final address.
Bạn chỉ đọc dòng trên layout nên chọn /map. Router còn thêm tiền tố.|You read only the decorator on layout. The router adds a prefix.
Bạn nghĩ hai tiền tố giống nhau sẽ gộp lại. FastAPI giữ cả hai.|You expect duplicate prefixes to collapse. FastAPI keeps both.

Quầy bánh mì
Sáng nào Dung cũng đếm số ổ bánh trước khi mở cửa. Cô muốn nhân viên tra được số bánh trên máy tính bảng. Tiệm còn bán đồ uống nên mục bánh mì cần có tiêu đề riêng trong tài liệu.|Dung counts loaves each morning. Staff need the count on a tablet. The shop also sells drinks, so bread needs its own group in the docs.
Bạn tìm chỗ gom các đường cùng chủ đề.|Look for a place to group related routes.
Bạn kiểm cả tiền tố của nhóm và thao tác đưa nhóm vào app.|Check the group prefix and the step that attaches it to the app.
APIRouter gom các đường và thêm tiền tố /bread. Khi app nhận router, GET /bread/daily gọi daily và trả 12 ổ. Thẻ menu giúp nhân viên tìm đường trong /docs.|APIRouter groups routes under /bread. Once attached, GET /bread/daily calls daily and returns 12 loaves. The menu tag groups it in the docs.
Nếu bạn chỉ tạo router, mã vẫn nạp được nhưng máy tính bảng nhận 404. Dung sẽ không thấy số bánh dù hàm daily đã viết xong.|A router on its own loads fine but the tablet gets 404. Dung sees no count even though daily exists.
Bạn nên nhìn cả địa chỉ và thẻ trong OpenAPI. Đổi thẻ chỉ đổi cách nhóm tài liệu, còn đổi tiền tố sẽ làm hỏng liên kết cũ.|Check both the path and tag in OpenAPI. A new tag changes the docs grouping, while a new prefix breaks old links.
Bạn tưởng khai router là đủ. App cần nhận nhóm đường đó.|You think declaring a router is enough. The app needs to include it.
Bạn đặt thẻ bread theo tên đường. Nhân viên đang tìm nhóm menu.|You use bread as the tag because it matches the path. Staff look for menu.

Thuê xuồng
An nhận đặt xuồng ở bến hồ. Khách muốn biết còn bao nhiêu chiếc và thuê vài giờ thì hết bao nhiêu tiền. Nhóm kho đã viết stock.py, còn phí 25 mỗi giờ nằm trong fees.py.|An takes canoe bookings. Visitors ask how many boats remain and what a few hours cost. Stock is in stock.py and the hourly fee of 25 is in fees.py.
Bạn tìm dữ liệu có sẵn trong hai tệp trước khi viết đường HTTP.|Find the existing data and price rule in the two files.
Bạn kiểm xem số giờ đi vào hàm tính tiền từ đâu.|Trace the hours into the price function.
FastAPI lấy hours từ query và kiểm kiểu số nguyên. Quote đọc available từ kho, gọi cost với số giờ vừa nhận rồi trả cả hai giá trị. Hai giờ có giá 50.|FastAPI reads the integer hours from the query. Quote reads available, calls cost with those hours and returns both values. Two hours cost 50.
Nếu bạn gọi cost với số 2 cố định, khách thuê năm giờ vẫn được báo giá 50. An sẽ phải giải thích khoản chênh lệch tại bến.|A fixed call with 2 quotes 50 even for five hours. An would have to explain the difference at the dock.
Bạn nên để luật tính phí ở một nơi. Khi bến đổi giá, người sửa fees.py không cần tìm từng đường HTTP.|Keep the price rule in one place. A rate change in fees.py should reach every route.
Bạn dùng số giờ mẫu vì kết quả đúng. Mỗi khách có thể chọn thời gian khác.|You reuse the sample hours because the price looks right. Each visitor can choose a different duration.
Bạn đặt mặc định một giờ cho tiện. Khách quên gửi giờ cần nhận lỗi 422.|You default to one hour for convenience. A missing duration must give 422.

Công tắc ở xưởng mộc
Sơn phụ trách máy cưa ở xưởng mộc. Anh đặt WOOD_DOCS thành 0 để tắt tài liệu trên máy dùng chung, nhưng nhân viên vẫn mở được /docs. Màn hình báo máy sẵn sàng phải hoạt động ở cả hai chế độ.|Son runs a saw at a wood shop. He sets WOOD_DOCS to 0 on a shared machine, yet staff can still open /docs. The status display must work in both modes.
Bạn xem biến môi trường có kiểu gì khi Python đọc nó.|Check the type of the environment value in Python.
Bạn thử so sánh giá trị khi thiếu biến, khi có chữ 0 và khi có chữ 1.|Compare a missing value with the strings 0 and 1.
Khi nạp main.py, ứng dụng đọc WOOD_DOCS rồi quyết định có tạo /docs hay không. Chỉ chuỗi 1 bật trang này. Đường /saw vẫn trả trạng thái máy.|At import, the app reads WOOD_DOCS and decides whether to create /docs. Only the string 1 enables it. The saw status stays available.
Bản cũ đổi thẳng chuỗi sang boolean. Chuỗi 0 có một ký tự nên Python coi là đúng, khiến Sơn tưởng đã tắt trang mà thực ra vẫn mở.|The old code converts the string to a boolean. The string 0 is nonempty, so Python treats it as true and leaves the page open.
Khi đổi cấu hình lúc khởi động, bạn cần nạp lại ứng dụng rồi thử cả hai đường. Việc tắt tài liệu chỉ ảnh hưởng trang hướng dẫn.|After changing a startup setting, reload the app and check both paths. Disabling docs affects the guide itself.
Bạn hiểu 0 là sai như số nguyên. Biến môi trường chứa chữ 0.|You treat 0 as a false integer. The environment holds a string.
Bạn bật mặc định để tiện thử máy. Thiếu biến thì xưởng yêu cầu tắt.|You enable docs by default for testing. The shop wants them off when the setting is absent.
`;
