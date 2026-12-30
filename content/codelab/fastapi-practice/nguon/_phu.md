# FastAPI, Mục 0 đến Chương 14

Số sau dấu chấm cuối chỉ vị trí đề trong bài, theo thứ tự ở `_track.json`. Bài thường lần lượt là đọc, viết, viết mở rộng và sửa. Hai bài mở đầu có một đề đọc và một đề viết. Mỗi lab có hai đề, mỗi đề chia ba nhóm kiểm. Các bài quiz nằm trong khóa học.

| Bài | Đề và ý được luyện |
| --- | --- |
| 0.8 | 0.8.1 Bảng giờ phà đi từ phương thức và đường dẫn đến kiểm kiểu. 0.8.2 Biển báo sân băng đối chiếu đường thật, OpenAPI và tài liệu. |
| 0.9 | 0.9.1 Hóa đơn tiệm may phân biệt dữ liệu trong truy vấn và thân, thấy lỗi trước khi tính. 0.9.2 Sơn sân khấu giữ số lượng trong giới hạn. |
| 0.1 | 0.1.1 Gõ nhầm cửa phân biệt 405 và đường tài liệu. 0.1.2 Lò gốm dựng app và trả JSON. 0.1.3 Đài phát thanh đọc tham số đường dẫn. 0.1.4 Công tắc sửa sai phương thức. Cả ba đề viết, sửa đều thử lại bằng fastapi dev. |
| 0.2 | 0.2.1 Bảo tàng lần theo hai tiền tố. 0.2.2 Tiệm bánh gắn router và thẻ. 0.2.3 Bến xuồng tách kho và luật tính giá khỏi HTTP. 0.2.4 Xưởng mộc đọc chuỗi từ môi trường và bật tắt tài liệu. |
| 1.1 | 1.1.1 Rạp phim xét thứ tự đường, kiểu nhận None và tên truy vấn lạ. 1.1.2 Tủ đồ kiểm đồng thời path và query, hai đầu khoảng và mặc định. 1.1.3 Trạm gác dùng mẫu mã, ngày, StrEnum, danh sách lặp và bool. 1.1.4 Kệ sách cấm lỗi gõ bằng model truy vấn. |
| 1.2 | 1.2.1 Tiệm hoa xét đổi kiểu, phần lẻ, trường thừa và Content-Type. 1.2.2 Vé rối dùng BaseModel, tính tiền phía máy chủ. 1.2.3 Phiếu sửa xe kiểm lồng nhau, danh sách và nhiều lỗi cùng lúc. 1.2.4 Chuông báo kết hợp path, query, body. |
| 1.3 | 1.3.1 Dàn hợp xướng thấy lọc trường và lỗi đầu ra 500. 1.3.2 Kho tranh giữ kín giá thẩm định cả khi thêm trường. 1.3.3 Vườn ươm phân trang, đếm trước khi cắt và đổi tên đầu ra. 1.3.4 Bảng điểm phân biệt thiếu, null và số 0. |
| 1.4 | 1.4.1 Cổng xoay phân biệt return, raise và tuple. 1.4.2 Tủ mới trả 201 và Location. 1.4.3 Phòng tập trả 204 rỗng, 409 hoặc 404. 1.4.4 Ứng dụng đọc sách thống nhất lỗi, giữ Allow và tránh trích dữ liệu. |
| 1.5 | 1.5.1 Xe đạp đọc operationId và các lỗi tự sinh. 1.5.2 Trạm gió đặt tên ổn định, thẻ và tóm tắt cho máy khách. 1.5.3 Công tơ giữ hợp đồng v1 khi thêm v2. 1.5.4 Hải đồ khai 404 và kiểm lại schema 200. |
| 1.6 | 1.6.1 Trạm nghe đo chờ nối tiếp và chờ trùng nhau. 1.6.2 Phao dùng await. 1.6.3 Nhà kính gom hai phép đo. 1.6.4 Quầy ảnh đưa lời gọi chặn sang luồng làm việc. |
| 1.7 | 1.7.1 Kho nhạc cụ ghép lọc, phân trang, tạo, xóa, mã không dùng lại, đầu ra công khai và lỗi chung. 1.7.2 Tàu đêm ghép tra cứu, lỗi 404/409, tài liệu và in đồng thời. |
| 2.1 | 2.1.1 Biển đồng đọc thứ tự Annotated. 2.1.2 Tủ hồ sơ dọn dữ liệu thô bằng before. 2.1.3 Phòng tập kiểm hai trường sau khi đổi kiểu. 2.1.4 Chú thích ảnh sửa thứ tự cắt và kiểm độ dài. |
| 2.2 | 2.2.1 Cân chợ phân biệt thiếu với null và True với số. 2.2.2 Phòng tranh dùng HttpUrl và số nguyên nghiêm ngặt. 2.2.3 Đài quan sát kiểm UUID, giờ có múi và độ lệch âm. 2.2.4 Quầy vé chọn nhánh bằng nhãn và kiểm vị trí lỗi. |
| 2.3 | 2.3.1 Kho phim thấy cache qua các yêu cầu. 2.3.2 Lò nung kiểm cấu hình lúc nạp tệp. 2.3.3 Nhà hát mô phỏng ưu tiên mặc định, cấu hình cục bộ, môi trường và đối số. 2.3.4 Quầy vé che khóa trong nhật ký. |
| 2.4 | 2.4.1 Giáo viên nhạc đọc exclude_none. 2.4.2 Biên lai dùng Decimal, bí danh, computed_field và chế độ JSON. 2.4.3 Mã phim dài giữ nguyên chữ số. 2.4.4 Phòng khám sửa PATCH bằng exclude_unset. |
| 2.5 | 2.5.1 Phiếu may kiểm bản gộp trước khi ghi, giữ dữ liệu khi lỗi. 2.5.2 Thuê máy ảnh ghép giới hạn từ môi trường, tiền, union có nhãn và chuẩn hóa mã. |
| 3.1 | 3.1.1 Con dấu so cache mặc định với use_cache=False. 3.1.2 Khung tranh dùng chung tra cứu và 404. 3.1.3 Mẻ bánh dùng cây dependency. 3.1.4 Xưởng khóa router bằng header và giữ docs mở. |
| 3.2 | 3.2.1 Phòng ảnh đọc nhật ký khi thiếu finally. 3.2.2 Kính hiển vi đóng phiên dù lỗi. 3.2.3 Phòng tranh kiểm thứ tự đóng với scope=function và tác vụ nền. 3.2.4 Quầy tiền lưu trước khi báo thành công. |
| 3.3 | 3.3.1 Phòng thu phân biệt 401 và 403. 3.3.2 Thư viện nhận diện qua thẻ. 3.3.3 Bếp dùng hàm tạo dependency theo vai. 3.3.4 Bản thu riêng kiểm chủ sở hữu và trả cùng 404 cho mã lạ. |
| 3.4 | 3.4.1 Trạm tái chế đọc ghi đè và dọn ghi đè. 3.4.2 Cổng vườn dùng đối tượng gọi được, đếm riêng từng thẻ, trả 429. 3.4.3 Đài quan sát thử lifespan qua hai lượt. 3.4.4 Hồ bơi sửa đồng hồ để test thay được. |
| 3.5 | 3.5.1 Quầy phục trang ghép xác thực, sở hữu, phiên, thay kho và từ chối trả hai lần. 3.5.2 Thư viện ghép quyền, ghi cả nhóm, thay đồng hồ, lỗi lưu và trả phiên. |
| 4.1 | 4.1.1 Sổ đàn phân biệt bảng với danh sách Python. 4.1.2 Mã hộp đọc theo khóa. 4.1.3 Tủ trưng bày tách model công khai. 4.1.4 Hai nhãn giống nhau đổi lỗi UNIQUE thành 409. |
| 4.2 | 4.2.1 Lượt ghi thử so commit với đóng phiên. 4.2.2 Thẻ đọc dùng Session cho mỗi lượt. 4.2.3 Trang tiếp theo dùng mã cuối làm con trỏ. 4.2.4 Sổ mượn kiểm commit, rollback và đọc lại. |
| 4.3 | 4.3.1 Chuyến đi lấy sách đếm N+1 bằng sự kiện engine. 4.3.2 Số bản in đếm tại nguồn. 4.3.3 Sổ kiểm kê lấy quan hệ bằng selectinload. 4.3.4 Kệ bỏ trống kiểm sự tồn tại của dòng con. |
| 4.4 | 4.4.1 Cột tên bị mất đọc migration DROP rồi ADD. 4.4.2 Thẻ hội viên đổi tên cột. 4.4.3 Thẻ chưa xếp nhóm thêm cột bắt buộc có mặc định. 4.4.4 Hai lần nâng cấp kiểm cấu trúc trước khi sửa. |
| 4.5 | 4.5.1 Chỗ cuối đọc số dòng sửa. 4.5.2 Vé lên đài dùng UPDATE có điều kiện. 4.5.3 Phiếu đặt trước kiểm version. 4.5.4 Hai nút bấm thử hai lượt cùng phiên bản. |
| 4.6 | 4.6.1 Kho dụng cụ ghép UNIQUE, CHECK, xuất hàng. 4.6.2 Đổi người giữ vé ghi lịch sử cùng giao dịch và từ chối bản cũ. |
| 5.1 | 5.1.1 Ba lượt ở quầy so lỗi đăng nhập. 5.1.2 Dấu vân tay vé so dấu băm. 5.1.3 Cửa kho trà dùng Argon2id, verify, mẫu giả và nhật ký. 5.1.4 Quầy vé đêm giới hạn lần sai. |
| 5.2 | 5.2.1 Vé vào bể xét ranh giới hết hạn. 5.2.2 Hạn thẻ xe dùng đồng hồ thay được. 5.2.3 Vé một buổi cấp mã ngẫu nhiên. 5.2.4 Thẻ thu hồi xét trạng thái hiện tại. |
| 5.3 | 5.3.1 Bảng lịch phân biệt 401 và 403. 5.3.2 Thẻ sửa lịch lấy giao của vai và scope. 5.3.3 Quyền xin thêm giới hạn quyền cấp. 5.3.4 Vai trò vừa đổi kiểm quyền mới. |
| 5.4 | 5.4.1 Lúc rời quầy đọc trạng thái sau logout. 5.4.2 Đóng phiên thu hồi một thẻ. 5.4.3 Đổi phiếu xoay mã. 5.4.4 Phiếu đã dùng thu hồi các vé cùng chủ khi thấy mã cũ. |
| 5.5 | 5.5.1 Sổ riêng phân biệt 401 và 404. 5.5.2 Ghi chú họp kiểm chủ. 5.5.3 Sửa tiêu đề cấm trường thừa. 5.5.4 Nội dung nội bộ lọc trường công khai. |
| 5.6 | 5.6.1 Quầy cho thuê ghép đăng nhập, hạn, nhật ký, logout. 5.6.2 Kho tranh riêng ghép danh tính, quyền sửa, chủ và trường. |
| 6.1 | 6.1.1 Thư hẹn đọc nhật ký sau khi TestClient trả về. 6.1.2 Lời nhắc lấy đồ đo lúc gửi thân. 6.1.3 Hai việc sau quầy kiểm thứ tự. 6.1.4 Việc thứ hai xử lý lỗi nền. |
| 6.2 | 6.2.1 Rút phích mô phỏng mất hàng đợi RAM. 6.2.2 Việc chờ in ghi bảng. 6.2.3 Nhận việc dùng UPDATE RETURNING. 6.2.4 Máy in bận bỏ qua mã đã nhận. |
| 6.3 | 6.3.1 Ba đồng hồ đếm thư theo tiến trình. 6.3.2 Lời nhắc mỗi ngày chống lặp. 6.3.3 Đèn bật đúng giờ dùng giờ giả. 6.3.4 Chạy bù giữ dấu đã làm. |
| 6.4 | 6.4.1 Ba lượt gọi tính thời gian chờ. 6.4.2 Lỗi địa chỉ phân loại lỗi. 6.4.3 Máy nhận bận thử lại có giãn cách. 6.4.4 Lần nghỉ thừa dừng đúng trần. |
| 6.5 | 6.5.1 Sổ bán và hộp thư dùng giao dịch chung cho outbox. 6.5.2 Bản tin thất lạc kiểm gửi lại khi mất xác nhận và chống ghi trùng. |
| 7.1 | 7.1.1 Tệp điểm danh đọc mẩu theo giờ. 7.1.2 Bảng số vé gửi CSV. 7.1.3 Dừng đọc kiểm đóng nguồn. 7.1.4 Bản xuất bị gom sửa việc đợi đủ tệp. |
| 7.2 | 7.2.1 Bảng màu đọc khung SSE. 7.2.2 Bảng chuyển màu dùng id và data. 7.2.3 Nhịp trực giữ kết nối. 7.2.4 Mất dấu kết sửa dòng trống. |
| 7.3 | 7.3.1 Ba chữ đầu đọc số mẩu. 7.3.2 Truyền từng chữ đóng nguồn. 7.3.3 Nguồn bị lỗi gửi sự kiện error. 7.3.4 Phòng nghe trống kiểm số chữ sinh sau ngắt. |
| 7.4 | 7.4.1 Bảng tin trở lại đọc mốc nối lại. 7.4.2 Quầy khám dùng Last-Event-ID. 7.4.3 Tách gói tin ghép khung bị chia. 7.4.4 Tin phát lại loại tin trùng. |
| 7.5 | 7.5.1 Bộ đàm đọc lời đáp. 7.5.2 Quầy đối đáp nhận nhiều tin. 7.5.3 Bộ đếm vé kiểm JSON. 7.5.4 Khách rời phòng xử lý WebSocketDisconnect. |
| 7.6 | 7.6.1 Bản tin nhà ga ghép lưu tin, mã và nối lại. 7.6.2 Buổi đọc thơ ghép nhịp phát, lỗi giữa dòng và dọn khi khách ngắt. |

## Giới hạn môi trường

Chương 4 dùng SQLAlchemy 2.0.48 đồng bộ và SQLite trong RAM. PostgreSQL có khóa dòng, SKIP LOCKED và giao dịch trên nhiều kết nối. Hai lượt together ở đây cùng vòng lặp, chỉ kiểm điều kiện ghi và kết quả quan sát được. Migration dùng SQL viết tay, không chạy Alembic.

Chương 5 dùng dữ liệu giả, argon2-cffi với chi phí thấp để chạy bài, hmac.compare_digest và secrets. Thẻ trong bài là mã tra bảng, không phải JWT. Ứng dụng thật dùng pwdlib với Argon2id và PyJWT, kiểm chữ ký, hạn và đối tượng nhận. Chương 6 mô phỏng việc mất tiến trình và mất xác nhận, không bảo đảm độ bền của RAM. Chương 7 dùng StreamingResponse, SSE viết tay và WebSocket trong bộ nhớ. Các bài đọc khung từ phía máy khách dùng Python, không chạy React.

Các bài dùng Python 3.14, FastAPI 0.136.1, Starlette 1.0.0, Pydantic 2.12.5 và httpx 0.28.1. Bài 2.3 dùng BaseModel với os.environ và từ điển cục bộ. Bài 2.4 dùng exclude_unset thay cho MISSING. Bài 3.4 tập trung vào bộ đếm trong một tiến trình. Bài 1.6 dùng đồng hồ giả, không đo thông lượng thật. Các bài về cấu hình máy chủ, lỗi cổng, cài gói, sinh mã TypeScript và nhiều tiến trình cần thực hành bên ngoài máy chấm.

Tải ZIP từ trình soạn thảo để lấy main.py, tệp hỗ trợ và try_api.py. Trong môi trường có fastapi[standard], httpx và các gói mà đề yêu cầu như argon2-cffi hoặc SQLAlchemy, chạy `python try_api.py` để thử một yêu cầu bằng TestClient thường. Mỗi đề viết hoặc sửa đều có ví dụ chạy bằng `fastapi dev` ở cuối.

## Chương 8–14

Mỗi dòng ghi các ý theo thứ tự đề của bài. Các bài lab có một đề với ba nhóm điểm. Bài có hạ tầng ngoài trình duyệt dùng dữ liệu mẫu, cờ trạng thái hoặc bộ giả. Các bài thử không mở cổng mạng.

| Bài | Nội dung luyện |
| --- | --- |
| 8.1 | Ngoại lệ nghiệp vụ, trình xử lý riêng, số tra cứu lỗi và log. |
| 8.2 | Vòng vào và ra của middleware, từ chối bằng phản hồi, thêm header cho cả lượt lỗi. |
| 8.3 | Origin và phản hồi bị trình duyệt giấu, danh sách cho phép, preflight có cookie. |
| 8.4 | Cửa sổ cố định và số giây đến lượt mới, giới hạn theo người và Retry-After, địa chỉ từ proxy tin cậy. |
| 8.5 | Dấu đầu tệp, trần theo byte và ghi đủ mới lưu, tên do hệ thống cấp. |
| 8.6 | Đếm lượt đọc nguồn, xóa cache theo khóa, cách ly dữ liệu theo người. |
| 8.7 | Kiểm ảnh giả, xử lý lỗi lưu và báo mã sự cố. |
| 9.1 | Trạng thái giữa các lượt, test hậu quả sau từ chối, kiểm sổ trống và đếm đơn chờ. |
| 9.2 | Lifespan, nhận chỗ cuối và điểm nhường trong test đồng thời. |
| 9.3 | Thay dependency, bộ giả có nhật ký, rollback giao dịch thử. |
| 9.4 | Đếm mẩu, ngắt luồng và kiểm dọn dẹp. |
| 9.5 | Test kiểm đơn hợp lệ, đơn bị từ chối, trường thừa và trạng thái kho. |
| 10.1 | Ngân sách kết nối cho từng worker và quầy điều hành, lệnh Uvicorn, số chỗ còn dư khi worker dừng. |
| 10.2 | Thứ tự lớp ảnh, đoạn Dockerfile khóa gói, lệnh chạy dạng danh sách. |
| 10.3 | Mặc định nghiêm, kiểm cấu hình giả, live và ready. |
| 10.4 | Cổng công khai và đích trực tiếp, đệm trên proxy, danh sách dịch vụ chưa sẵn sàng. |
| 10.5 | Mã yêu cầu, phân vị và lỗi theo log, tuổi việc cũ nhất. |
| 10.6 | Chọn bản cho yêu cầu mới và giữ lượt đang chạy trên bản cũ, hạn chờ dừng, thời điểm bỏ cột cũ. |
| 11.1 | Lịch sử theo con trỏ, vai trò trong tin gửi mô hình, một lượt trả lời mỗi phòng. |
| 11.2 | Nhịp lưu, lưu trước báo xong, dừng từng phiên, truyền lời dẫn và lưu phần đã nhận khi khách rời. |
| 11.3 | Mô hình giả, khôi phục dependency, cách ly phiên. |
| 11.4 | Tiền tố qua cổng, kiểm trước khi phát hành, số worker theo nơi lưu trạng thái. |
| 12.1 | Lọc phản hồi, cấm trường thừa, chọn trường khi tự dựng JSONResponse. |
| 12.2 | Gắn giá trị SQL, danh sách cột sắp xếp, ánh xạ tên cột và tách giá trị lọc khỏi điều kiện SQL. |
| 12.3 | Tách khóa lưu trữ khỏi tên hiển thị, nguồn theo danh sách cho phép, kiểm tên POSIX. |
| 12.4 | Đường ẩn trong tài liệu, lỗi công khai và nhật ký, giới hạn số liệu nội bộ. |
| 12.5 | Vá lỗi quyền sở hữu và kiểm hồi quy cả đọc lẫn sửa. |
| 13.1 | Bỏ lượt khởi động, phân vị theo hạng, đếm lượt thất bại. |
| 13.2 | Thời gian chờ pool và SQL, bốn giai đoạn, giới hạn nguồn lực. |
| 13.3 | Trần nhận việc, 503 và Retry-After, giãn thời điểm thử lại. |
| 13.4 | So trước và sau, kiểm tính đúng của kết quả trước khi công nhận tốc độ. |
| 14.1 | Diễn giải tỷ lệ và thời gian tiết kiệm, báo số lượt đo, kiểm tải tương đương và số lỗi trước khi kết luận. |

Tất cả 32 bài có bài giảng đều có đề. Các bài quiz 8.8, 9.6, 10.7 và 14.2 đã có câu hỏi riêng trong khoá.
