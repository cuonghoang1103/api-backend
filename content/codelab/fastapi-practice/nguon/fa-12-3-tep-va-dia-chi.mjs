import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const src = `from pathlib import PurePosixPath

@app.get("/key")
def key(number: int, name: str):
    return {"key": f"file-{number}.dat", "label": PurePosixPath(name).name}
`;
const origin = `sources = {"catalog": "feed-a", "events": "feed-b"}

@app.get("/source/{name}")
def source(name: str):
    if name not in sources:
        raise HTTPException(404, "missing")
    return {"source": sources[name]}
`;
const path = `from pathlib import PurePosixPath

@app.get("/allowed")
def allowed(name: str):
    return {"allowed": PurePosixPath(name).name == name and name not in ("", ".", "..")}
`;
export default lesson("fa-12-3-tep-va-dia-chi", "12.3 — Uploaded files and addresses from users", [
  read("Tên do kho cấp|Assigned filename", src, [
    number("/key?number=1&name=pic",{key:"file-1.dat",label:"pic"}),
    number("/key?number=2&name=pic",{key:"file-2.dat",label:"pic"}),
    number("/key?number=2&name=folder/other",{key:"file-2.dat",label:"other"}),
  ], `
Hai cộng tác viên cùng gửi bản ghi âm tên \`pic\` cho Như. Cô muốn giữ tên ấy để họ nhận ra bản của mình, nhưng nếu kho dùng nó làm khóa thì bản sau sẽ ghi đè bản trước. Như kiểm cách ứng dụng tách tên hiển thị khỏi tên lưu trữ.|Two contributors upload recordings with the same name. Nhu wants each person to recognize their file without letting one upload replace the other. She checks how the archive chooses a storage key and a display label.
Hàm \`key\` nhận mã \`number\` do kho cấp và tên gốc \`name\`. Lớp \`PurePosixPath\` đọc đường dẫn dùng dấu gạch chéo mà không mở tệp. Thuộc tính \`name\` của đường dẫn cho phần cuối.|The handler \`key\` receives the archive number in \`number\` and the original filename in \`name\`. A \`PurePosixPath\` reads slash-separated paths without opening files. Its \`name\` property gives the final component.
Với từng lượt \`GET /key\`, ghi cả \`key\` dùng để lưu và \`label\` dùng để hiển thị. Xem phần nào thay đổi khi khách gửi kèm tên thư mục.|For each \`GET /key\` call, record both the storage key and the display label. Check what changes when the input includes a folder.
Hai người gửi cùng tên thì giá trị nào phân biệt hai bản ghi?|Which input distinguishes two recordings with the same name?
Phần cuối của \`folder/other\` còn chứa dấu gạch chéo không?|Does the last component of \`folder/other\` include the slash?
Lượt đầu có mã 1 nên kho đặt \`file-1.dat\`, còn nhãn là \`pic\`. Lượt thứ hai vẫn có nhãn ấy nhưng mã 2 tạo \`file-2.dat\`. Lượt cuối giữ mã 2 nên khóa vẫn như cũ, trong khi \`PurePosixPath\` bỏ phần thư mục để lấy nhãn \`other\`.|The first call produces \`file-1.dat\` and the label \`pic\`. The second keeps that label but uses \`file-2.dat\`. The last call keeps number two, so only the label changes when \`PurePosixPath\` extracts \`other\`.
Giữ tên gốc làm khóa có vẻ tiện vì người gửi dễ tìm lại tệp. Nhưng hai bản cùng tên sẽ trỏ tới một chỗ và người đến sau có thể làm mất bản ghi đầu tiên.|An original filename is easy to recognize, so it looks like a good key. With two uploads named \`pic\`, the second could replace the first.
Ở đây số do kho cấp được truyền qua URL để bạn đọc mã. Trong dịch vụ thật, máy chủ cần tự cấp số duy nhất và kiểm quyền ghi. Tên khách gửi chỉ dùng để hiển thị.|The exercise passes the archive number in the URL. In production the server should allocate unique IDs and check write permission. The original name can remain a display label.
Bạn giữ cả thư mục trong \`label\` vì đó là chuỗi khách gửi. Hàm chỉ lấy phần cuối đường dẫn.|You keep the folder in \`label\` because it came from the client. The handler keeps only the last component.
Bạn tăng mã theo lượt gọi vì muốn tránh trùng. Hàm lấy mã từ \`number\` nên hai lượt cuối dùng cùng khóa.|You count requests to generate new keys. The handler uses \`number\`, so the last two calls share a key.`),
  exercise("Danh sách nguồn|Approved feeds", origin, [get("/source/catalog",{source:"feed-a"}),get("/source/events",{source:"feed-b"}),error("GET /source/other",404,"missing")], [["sources[name]","name"],["404","400"],["sources[name]","sources.get(name)"]], `
Kim nhập bản tin của các hội nghề vào trang nội bộ. Máy chủ chỉ được phép lấy tin từ hai nguồn đã duyệt. Nếu khách tự chọn địa chỉ, Kim không còn kiểm soát được nơi máy chủ kết nối.|Kim imports guild news into an internal page. Only two sources have been approved. She wants visitors to choose a short label while the server retains control of the destination.
\`sources\` ghép \`catalog\` và \`events\` với các mã nội bộ. Bài chỉ tra bảng và không kết nối mạng.|The mapping \`sources\` holds two approved feed IDs. This exercise performs a lookup without contacting a remote service.
Viết \`GET /source/{name}\` nhận tên dạng chuỗi.~Trả 200 với \`{"source": "feed-a"}\` cho \`catalog\` và \`{"source": "feed-b"}\` cho \`events\`.~Nếu tên lạ, trả 404 với \`{"detail": "missing"}\`.|Implement \`GET /source/{name}\` for a string label.~Return 200 with \`{"source": "feed-a"}\` for \`catalog\` and \`{"source": "feed-b"}\` for \`events\`.~Reject unknown names with 404 and \`{"detail": "missing"}\`.
Giá trị nào do khách chọn và giá trị nào do Kim quyết định?|Which part comes from the user and which from Kim?
Hãy kiểm sự có mặt của tên trước khi lấy mã.|Check membership before reading the feed ID.
Khi khách gọi \`/source/catalog\`, FastAPI lấy \`catalog\` làm tên cần tra. Hàm tìm thấy khóa này trong \`sources\` nên trả 200 với mã \`feed-a\`. Khi tên không có, hàm báo 404 ngay mà không chọn nguồn thay thế.|FastAPI reads the label from \`/source/catalog\`. The handler finds it in \`sources\` and returns 200 with the feed ID \`feed-a\`. An unknown label gets 404 without selecting a fallback destination.
Cho khách gửi địa chỉ trực tiếp giúp thêm nguồn nhanh. Nhưng dịch vụ có thể đi tới nơi chưa được duyệt và đưa dữ liệu nội bộ lên trang tin.|Letting visitors supply URLs makes new feeds easy to add. It also allows the server to contact unapproved destinations and expose private data.
Với dịch vụ thật, nhóm cần gắn từng mã với đích do mình kiểm soát. Nếu cho phép chuyển hướng, phải kiểm cả đích tiếp theo trước khi kết nối.|A real service maps each ID to a controlled destination. If redirects are allowed, validate the next destination before connecting.
Bạn trả \`name\` vì đã kiểm nó. Máy nhập tin cần mã nội bộ.|You return the verified label. The importer expects the internal ID.
Bạn chọn mặc định cho tên lạ để khỏi báo lỗi. Người đọc có thể nhận nhầm nguồn.|You default an unknown name. The reader could receive the wrong feed.`),
  fix("Tên một tầng|Single filename", path, [get("/allowed?name=abc.dat",{allowed:true}),get("/allowed?name=folder%2Fabc",{allowed:false}),get("/allowed?name=.",{allowed:false}),get("/allowed?name=",{allowed:false})], [["PurePosixPath(name).name == name","True"],["and name not in","or name not in"],["PurePosixPath(name).name == name","name == PurePosixPath(name).name"]], `
Giang nhận bản đồ từ máy quét. Một máy gửi cả tên thư mục nên thợ không tìm thấy ảnh ở nơi đã hẹn. Cô muốn từ chối những tên đó trước khi chuyển sang bước lưu.|A map scanner sends filenames that include folders. Staff cannot locate the resulting files in the agreed directory. Giang wants the intake check to reject such names.
\`allowed\` đang loại chuỗi rỗng và hai tên đặc biệt. \`PurePosixPath\` phân tích đường dẫn theo quy tắc POSIX mà không đọc ổ đĩa.|The existing check rejects empty and dot names. \`PurePosixPath\` parses POSIX paths without reading the filesystem.
Sửa \`GET /allowed\` nhận query \`name\` dạng chuỗi.~Trả 200 với \`{"allowed": true}\` chỉ khi tên bằng phần cuối của đường dẫn và khác \`""\`, \`.\`, \`..\`. Trong các trường hợp còn lại, trả 200 với \`{"allowed": false}\`.|Fix \`GET /allowed\` for a string \`name\`.~Return 200 with \`{"allowed": true}\` only when the input equals its final path component and is neither empty nor a dot name. Otherwise return 200 with \`{"allowed": false}\`.
Phần tên cuối của \`folder/abc\` là gì?|What is the last component of \`folder/abc\`?
Hãy so thuộc tính \`name\` của đường dẫn với chuỗi ban đầu.|Compare the path's name property to the original input.
Khi khách gửi \`folder/abc\`, FastAPI chuyển nguyên chuỗi đó cho hàm. \`PurePosixPath\` lấy phần cuối là \`abc\`, khác \`folder/abc\` nên hàm trả sai. Tên đơn \`abc.dat\` qua cả hai phép kiểm.|FastAPI passes the full string \`folder/abc\` to the handler. The final component \`abc\` differs from \`folder/abc\`, so the handler returns false. A plain \`abc.dat\` passes both checks.
Chỉ loại tên rỗng và dấu chấm trông đủ cho các mẫu thông thường. Khi máy quét gửi thêm thư mục, Giang vẫn nhận một tên nằm ngoài quy ước.|Rejecting empty and dot names covers ordinary samples. It still lets a scanner send a directory along with a filename.
Bài chỉ xét cách viết đường dẫn trên hệ thống dùng dấu gạch chéo như Linux. Kho thật nên cấp tên riêng và kiểm đích ghi thực tế, kể cả khi có liên kết trong thư mục.|This checks POSIX syntax alone. Real storage should assign its own names and verify the actual destination, including symbolic links.
Bạn lấy phần cuối để sửa tên cho tiện. Quầy yêu cầu từ chối tên sai.|You silently keep the last component. The desk requires rejection.
Bạn chỉ kiểm đuôi tệp vì ảnh có đuôi. Đường dẫn nhiều tầng cũng có thể có đuôi.|You check the extension alone. A nested path can have the same suffix.`)
]);
