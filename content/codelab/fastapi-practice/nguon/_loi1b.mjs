export default `
Lỗi vắng trong tài liệu
Lộc viết ứng dụng thuê xe từ bản mô tả OpenAPI. Khi xe đã được thuê, mã sinh ra thiếu nhánh xử lý xe không tìm thấy. Lộc nhờ bạn xem tài liệu máy chủ thực sự công bố gì.|Loc generates a bike rental client from OpenAPI. It lacks a missing-bike branch. He needs to check what the server publishes.
Bạn đọc tên thao tác rồi xét từng mã trong responses của GET.|Read the operation name, then inspect the GET responses.
Bạn phân biệt điều FastAPI suy ra từ kiểu với nhánh trong hàm.|Separate type hints from branches inside the function.
Lượt đầu đọc được findBike. Lượt hai tìm 404 và nhận False vì lỗi chưa khai. Lượt ba tìm 422 và nhận True vì n cần kiểm kiểu.|The first lookup gives findBike. The 404 check is False because it is undeclared. The 422 check is True because n needs validation.
Nếu Lộc chỉ thử xe có thật, anh sẽ bỏ sót lỗi khi khách chọn xe đã biến mất.|Testing only existing bikes misses the case where a customer selects a missing one.
Bạn nên đọc bản mô tả sau mỗi lần thêm một nhánh từ chối.|Review the schema whenever you add a refusal.
Bạn nghĩ raise tự ghi vào tài liệu. FastAPI không đọc thân hàm để suy ra lỗi.|You expect raise to document itself. FastAPI does not infer errors from function bodies.
Bạn tưởng mọi lỗi đều cần khai tay. Kiểm kiểu đã sinh 422.|You expect to declare every error. Validation already adds 422.

Ứng dụng xem gió
An lái thuyền và dùng ứng dụng đọc gió trước khi rời bến. Nhóm trạm gió thường đổi tên hàm Python. An cần tên thao tác ổn định để cập nhật ứng dụng dễ dàng.|An checks wind before sailing. The station team often renames Python functions. His app needs a stable operation name.
Bạn tìm các thông tin mô tả thao tác ngoài giá trị trả về.|Look for operation metadata outside the return value.
Bạn xem tên máy khách dùng và tiêu đề người đọc thấy có giống nhau không.|Distinguish the client method name from the visible summary.
Wind trả tốc độ 8. FastAPI ghi tên thao tác, thẻ nhóm và tóm tắt vào OpenAPI để máy khách đọc cùng một hợp đồng.|Wind returns speed 8. FastAPI puts the ID, tag and summary in OpenAPI for the client.
Nếu để tên tự sinh, lần đổi hàm có thể làm mã gọi cũ hỏng. An sẽ không cập nhật được ứng dụng.|An automatic ID may change after a rename. An's app can then fail to build.
Bạn nên so bản mô tả trước và sau khi đổi tên nội bộ.|Compare schemas before and after internal renames.
Bạn nghĩ tên hàm đủ ổn định. Máy khách cần readWind.|You rely on the function name. The client needs readWind.
Bạn dùng wind làm thẻ vì trùng đường. Nhóm tài liệu cần weather.|You use the path as the tag. The docs group is weather.

Hai đời máy đọc điện
Tùng bảo trì công tơ ở một chung cư. Màn hình mới muốn nhóm số đo vào reading, còn màn hình cũ vẫn đọc kwh trực tiếp. Tùng chưa thể thay hết thiết bị trong một ngày.|Tung maintains apartment meters. New displays want a nested reading. Old displays still read kwh directly and cannot all be replaced at once.
Bạn tìm phần tính toán chung giữa hai đời máy.|Find the calculation both versions share.
Bạn so vị trí kwh trong từng câu trả lời.|Compare where kwh appears in each reply.
FastAPI chọn phiên bản theo đường dẫn và kiểm n. Cả hai hàm dùng reading để tính số đo. V1 trả kwh trực tiếp, v2 bọc nó trong reading.|FastAPI selects the path and validates n. Both handlers use reading. V1 returns kwh directly, while v2 nests it.
Nếu đổi luôn v1, màn hình cũ sẽ hiện ô trống dù số đo vẫn đúng.|Changing v1 leaves old displays blank even when the measurement is correct.
Bạn nên chạy lại cả hai phiên bản với cùng mã sau khi sửa phép tính.|Retest both versions with the same ID after changing the calculation.
Bạn nghĩ thêm một lớp JSON không ảnh hưởng khách. Đường đọc trường đã đổi.|You assume a wrapper is harmless. It changes the field path.
Bạn chép số mẫu cho v2. Mỗi công tơ có số đo riêng.|You copy a sample value into v2. Each meter has its own reading.

Hải đồ thất lạc
Duy phụ trách hải đồ ở cảng. Tàu hỏi mã lạ thì máy chủ trả 404, nhưng ứng dụng trên tàu chưa biết xử lý. Duy tìm trong tài liệu mà không thấy lỗi này.|Duy manages harbour charts. Ships get 404 for unknown codes, but the onboard app cannot handle it. The error is missing from the docs.
Bạn so nhánh báo lỗi với phần khai báo của đường.|Compare the error branch with the route declaration.
Bạn tìm nơi mô tả những mã ngoài 200.|Find where to describe responses beyond 200.
Chart trả tên vịnh cho A và ném lỗi cho mã khác. FastAPI lấy kiểu trả về để mô tả 200 và dùng khai báo bổ sung cho 404.|Chart returns the bay name for A and raises for other codes. FastAPI describes 200 from the return type and 404 from the extra declaration.
Bản cũ đã ném lỗi nhưng máy khách sinh từ tài liệu không biết nhánh này. Người trên tàu chỉ thấy lỗi chung.|The old code raises correctly but the generated client lacks that branch. The crew sees a generic error.
Bạn nên giữ một lượt thử lỗi thật bên cạnh lượt đọc OpenAPI.|Keep a real failure test beside the schema check.
Bạn nghĩ khai báo lỗi trong hàm là đủ. Tài liệu cần mô tả riêng.|You assume raising is enough. The docs need a declaration.
Bạn chỉ khai 404 rồi bỏ raise. Khách vẫn cần nhận đúng mã khi gọi.|You document 404 and remove the raise. The caller still needs the actual error.

Trạm nghe
Quỳnh đo thời gian đọc cảm biến âm thanh. Một lượt đo luôn mất hai giây nhưng khi hai người cùng hỏi, kết quả thay đổi. Quỳnh dùng đồng hồ giả để tách thời gian chờ khỏi tốc độ máy.|Quynh times a sound sensor. One reading takes two seconds, but pairs behave differently. A simulated clock isolates the wait.
Bạn lần theo từng nhóm, xem lúc nào vòng lặp được chuyển sang yêu cầu khác.|Trace each group and find when the event loop can switch requests.
Bạn xem lời gọi nào nhường quyền khi chờ.|Find which call yields control while waiting.
Một lượt wait mất 2 giây. Hai lượt wait cùng lúc vẫn mất 2 giây vì chúng chờ trùng nhau. Hai lượt block nối tiếp nên mất 4 giây.|One wait takes 2 seconds. Two waits overlap and still take 2. Two blocking calls run in sequence and take 4.
Nếu chỉ đo một lượt, Quỳnh sẽ tưởng hai cách viết tương đương. Khi đông người, cả trạm phải chờ lời gọi chặn.|One request makes both versions look alike. Under load the blocking call holds up the station.
Bạn nên đo thêm một đường nhanh trong lúc cảm biến bận để thấy ảnh hưởng tới người khác.|Time a quick route while the sensor is busy to see the effect on others.
Bạn cộng cả hai lần await. Chúng có thể chờ cùng lúc.|You add both awaited delays. They can overlap.
Bạn nghĩ async tự làm mọi lời gọi chạy song song. Lời gọi chặn vẫn giữ vòng lặp.|You expect async to make everything parallel. Blocking calls still hold the loop.

Tín hiệu đến chậm
Hải theo dõi phao thời tiết từ tàu cá. Phao cần một giây để gửi số đo. Hải muốn hai tàu cùng hỏi mà không phải xếp hàng.|Hai tracks a weather buoy. It needs a second to respond. Two boats should be able to ask together.
Bạn xem hàm chờ trả về gì khi vừa được gọi.|Check what the sleep function returns when called.
Bạn tìm cách nhường vòng lặp trong khoảng chờ.|Find how to yield control while waiting.
FastAPI kiểm số phao rồi gọi sample. Trong lúc hàm chờ, vòng lặp nhận lượt khác. Hết một giây, mỗi tàu nhận số phao của mình.|FastAPI checks the buoy number and calls sample. The loop handles other requests during the wait. Each boat gets its own number after one second.
Nếu bạn chỉ gọi sleep, hàm trả lời ngay. Hải sẽ tưởng dữ liệu đã sẵn sàng dù chưa chờ cảm biến.|Calling sleep alone returns too early. Hai would think the reading is ready.
Bạn nên kiểm cả thời gian và nội dung. Một câu trả lời đúng số vẫn có thể đến sai lúc.|Check timing and content. A correct number can arrive too early.
Bạn tưởng gọi hàm chờ là đủ. Hàm bất đồng bộ cần được chờ thực sự.|You assume calling sleep is enough. The coroutine must be awaited.
Bạn tăng thời gian cho hai tàu. Mỗi lượt vẫn chỉ chờ một giây.|You double the delay for two boats. Each waits just one second.

Hai cảm biến
Lâm trông nhà kính và theo dõi cả không khí lẫn đất. Hai cảm biến hoạt động độc lập nhưng bảng hiện số đo chậm. Lâm muốn xem báo cáo ngay khi cả hai đã trả lời.|Lam monitors air and soil in a greenhouse. The sensors work independently, but the report is slow. He wants it as soon as both finish.
Bạn vẽ hai khoảng chờ trên cùng trục thời gian.|Draw both waits on the same timeline.
Bạn xem cách bắt đầu cả hai việc trước khi lấy kết quả.|Find how to start both jobs before collecting results.
Report bắt đầu hai lần đọc cùng lúc. Không khí trả 4 sau hai giây, đất trả 6 sau ba giây. Hàm ghép đúng tên rồi gửi báo cáo.|Report starts both readings together. Air gives 4 after two seconds and soil gives 6 after three. The handler labels both results.
Nếu chờ lần đầu xong mới gọi lần sau, Lâm phải đợi năm giây. Cảm biến đất đã có thể chạy sớm hơn.|Waiting for the first before starting the second costs five seconds. The soil sensor could have started earlier.
Bạn nên thử trường hợp cảm biến trả lời theo thứ tự khác. Tên trường phải vẫn đúng.|Try different completion orders. Each reading must keep its label.
Bạn cộng thời gian vì có hai lệnh. Hai việc độc lập có thể chờ trùng nhau.|You add the delays. Independent waits can overlap.
Bạn lấy kết quả đầu tiên làm số đo đất. Thứ tự đối số quyết định vị trí.|You assign the first result to soil. Argument order determines the positions.

Máy quét làm chậm cả quầy
Hằng vận hành quầy ảnh và dùng máy quét cũ. Mỗi lần quét mất hai giây, bảng số thứ tự cũng đứng hình. Hằng cần giữ thư viện máy quét hiện tại.|Hang runs a photo booth with an old scanner. Each two-second scan freezes the queue display. She needs to keep the existing scanner library.
Bạn tìm lời gọi đang giữ vòng lặp.|Identify the call holding the event loop.
Bạn xem phần nào có thể giao cho luồng làm việc.|Find the work that can run in a worker thread.
FastAPI đọc số trang rồi gọi scan. Luồng làm việc chờ thiết bị và trả số trang. Vòng lặp vẫn nhận được yêu cầu khác trong lúc đó.|FastAPI parses the page and calls scan. A worker waits for the device and returns the page. The loop remains available.
Bản cũ gọi máy quét trực tiếp trong hàm async. Khách đang chờ số thứ tự cũng phải đợi quét xong.|The old async handler calls the scanner directly. Even guests checking the queue have to wait.
Bạn nên thử hai lượt cùng lúc. Đồng hồ giả kiểm thứ tự chờ, còn tốc độ thiết bị cần đo tại quầy.|Try two calls together. The simulated clock checks waiting behaviour. Measure real hardware at the booth.
Bạn nghĩ async tự chuyển lời gọi sang luồng khác. Hàm chặn vẫn chạy ngay tại chỗ.|You assume async moves work to a thread. Blocking calls still run inline.
Bạn gọi thiết bị trước khi giao việc. Lúc đó vòng lặp đã bị giữ.|You call the scanner before handing off the work. The loop is already blocked.

Kho nhạc cụ
Nhân quản lý kho nhạc cụ cho nhà hát. Khách cần xem danh sách và nhân viên cần thêm hoặc loại nhạc cụ đã cũ. Hôm qua có người định xóa chiếc trống đang cho mượn, nên Nhân muốn máy chủ kiểm tra trước khi ghi.|Nhan runs a music hall lending desk. Visitors browse stock and staff add or retire instruments. An attempt to remove a borrowed drum exposed the need for checks.
Bạn tách phần khách được xem khỏi dữ liệu giữ trong kho.|Separate public records from stored data.
Bạn theo dõi bộ đếm mã qua một lượt thêm, xóa rồi thêm lại.|Follow the ID counter through add, delete and add again.
Danh sách lọc theo loại rồi đếm trước khi cắt trang. Lượt thêm kiểm tên, cấp mã và gửi Location. Lượt xóa kiểm tình trạng mượn trước khi bỏ dòng.|The list filters and counts before slicing. Creation validates the name, assigns an ID and sends Location. Deletion checks loans first.
Nếu đếm dòng trên trang, khách sẽ tưởng kho chỉ có một món. Nếu xóa cả đồ đang mượn, Nhân mất dấu người cần trả.|Counting a page hides other instruments. Deleting loans leaves Nhan unable to track returns.
Bạn nên thử cả lỗi do router sinh ra. Máy khách cần cùng dạng JSON kể cả khi gọi sai đường.|Try router errors too. Clients need one JSON shape even for a bad path.
Bạn dùng độ dài kho làm mã mới. Xóa một món có thể làm trùng mã.|You derive IDs from stock length. Deletion can reuse an ID.
Bạn gửi cả dòng để tiện tra. Giá nhập và trạng thái mượn phải ở lại kho.|You send the whole row for convenience. Cost and loan status stay private.

Thẻ lên tàu
Tuyết kiểm vé chuyến tàu đêm. Nhân viên cần tra ghế và in thẻ, nhưng máy in chậm có thể làm cả quầy đứng lại. Tuyết còn phải chặn vé đã hủy trước khi in.|Tuyet checks night train tickets. Staff need seat lookups and printed passes. The slow printer must not hold up the desk or print cancelled passes.
Bạn xác định phép kiểm nào cần dùng chung cho cả hai đường.|Find which checks both routes share.
Bạn xem lúc nào đủ điều kiện giao việc cho máy in.|Find when it is safe to start printing.
FastAPI kiểm dạng mã rồi tra vé. Info chỉ trả mã và ghế. Print_pass kiểm hủy trước khi giao máy in cho luồng làm việc và trả nhãn.|FastAPI validates the code and looks up the pass. Info returns code and seat. Print_pass checks cancellation before sending work to a thread.
Nếu in trước khi kiểm hủy, khách có thể cầm thẻ không còn hiệu lực. Gọi trực tiếp máy in còn khiến người khác chờ.|Printing before checking cancellation gives a passenger an invalid pass. A direct blocking call delays everyone else.
Bạn nên kiểm cả tài liệu lỗi lẫn việc máy in có được gọi khi từ chối hay không.|Check the documented errors and whether rejected requests reach the printer.
Bạn nghĩ vé đã hủy phải biến mất. Nhân viên vẫn cần tra ghế.|You hide cancelled passes. Staff still need to look up the seat through \`lookup\`.
Bạn gọi máy in trong async vì hàm đã bất đồng bộ. Thiết bị vẫn chặn vòng lặp.|You call the printer inside async. The device still blocks the loop.
`;
