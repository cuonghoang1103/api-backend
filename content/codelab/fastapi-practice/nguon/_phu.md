# FastAPI, Mục 0 đến Chương 3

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

## Giới hạn môi trường

Các bài dùng Python 3.14, FastAPI 0.136.1, Starlette 1.0.0, Pydantic 2.12.5 và httpx 0.28.1. Bài 2.3 dùng BaseModel với os.environ và từ điển cục bộ. Bài 2.4 dùng exclude_unset thay cho MISSING. Bài 3.4 tập trung vào bộ đếm trong một tiến trình. Bài 1.6 dùng đồng hồ giả, không đo thông lượng thật. Các bài về cấu hình máy chủ, lỗi cổng, cài gói, sinh mã TypeScript và nhiều tiến trình cần thực hành bên ngoài máy chấm.

Tải ZIP từ trình soạn thảo để lấy main.py, tệp hỗ trợ và try_api.py. Trong môi trường có fastapi[standard] và httpx, chạy `python try_api.py` để thử một yêu cầu bằng TestClient thường. Mỗi đề viết hoặc sửa đều có ví dụ chạy bằng `fastapi dev` ở cuối.
