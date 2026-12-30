import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const src = `@app.get("/key")
def key(number: int, name: str):
    return f"file-{number}.dat"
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
  read("Tên do kho cấp|Assigned filename", src, [number("/key?number=1&name=pic","file-1.dat"),number("/key?number=2&name=pic","file-2.dat"),number("/key?number=2&name=other","file-2.dat")], `
Như nhận tệp ghi âm từ cộng tác viên. Hai tệp cùng tên cần được lưu riêng. Cô muốn biết máy chọn tên nào.|Nhu receives recordings from contributors. Equal filenames need separate storage. She wants to predict the selected key.
number do kho cấp. name là tên do khách gửi.|The store assigns number. The client supplies name.
Theo phép ghép chuỗi của \`GET /key\` rồi ghi ba tên.|Trace \`GET /key\` and record three names.
Tên gốc có được dùng không?|Is the original name used?
Mã nào xuất hiện trong hai lượt gọi?|Which ID repeats?
Mã 1 cho file-1.dat. Hai lượt có mã 2 đều cho file-2.dat. Tên gốc không ảnh hưởng.|ID 1 gives file-1.dat. Both calls \`with\` 2 give file-2.dat. The original name has no effect.
Tin tên gốc dễ giúp tìm tệp. Như có thể ghi đè bản cũ khi trùng tên.|Original names help search. Nhu could overwrite an earlier file.
Bài chỉ sinh tên. Kho thật cần cấp mã duy nhất và cấm ghi đè ngoài ý muốn.|This generates names only. A real store needs unique IDs and overwrite protection.
Bạn giữ pic vì khách gửi. Hàm bỏ qua name.|You keep pic because the client sent it. name is ignored.
Bạn dùng số lượt gọi vì tên tăng dần. Mã lấy từ number.|You use call order. The key comes from number.`),
  exercise("Danh sách nguồn|Approved feeds", origin, [get("/source/catalog",{source:"feed-a"}),get("/source/events",{source:"feed-b"}),error("GET /source/other",404,"missing")], [["sources[name]","name"],["404","400"],["sources[name]","sources.get(name)"]], `
Kim nhập tin từ các hội nghề. Quầy chỉ được đọc hai nguồn đã duyệt. Cô muốn khách chọn tên ngắn thay vì gửi địa chỉ tùy ý.|Kim imports guild news. Only two feeds are approved. Clients should choose a short name instead of an arbitrary address.
sources ghép catalog và events với hai mã nội bộ. Máy không kết nối mạng.|sources maps catalog and events to two internal IDs. No network call is made.
Viết \`GET /source/{name}\` với tên chuỗi.~Trả 200 với \`{"source": "feed-a"}\` cho catalog và feed-b cho events.~Tên khác nhận 404 với \`{"detail": "missing"}\`.|Write \`GET /source/{name}\` \`with\` a string name.~Return 200 \`with\` \`{"source": "feed-a"}\` for catalog and feed-b for events.~Other names get 404 \`with\` \`{"detail": "missing"}\`.
Ai chọn nguồn thật?|Who chooses the actual feed?
Hãy tra tên trong sources.|Look up the name in sources.
Hàm thấy catalog trong bảng và trả feed-a. Tên khác bị từ chối trước khi dùng.|The handler finds catalog and returns feed-a. Unknown names are rejected before use.
Cho khách tự nhập địa chỉ có vẻ linh hoạt. Kim mất quyền kiểm soát nơi máy chủ truy cập.|User addresses look flexible. Kim loses control of where the server connects.
Đây chỉ là ánh xạ giả. Dịch vụ thật cần cố định đích kết nối và kiểm cả chuyển hướng.|This is a mock lookup. Real services need fixed destinations and redirect checks.
Bạn trả name vì đã xác nhận nó. Quầy cần mã nội bộ.|You return the checked name. The desk needs the internal ID.
Bạn thêm nguồn mặc định cho tên lạ. Quầy phải từ chối lựa chọn lạ.|You provide a default for unknown names. The desk must reject them.`),
  fix("Tên một tầng|Single filename", path, [get("/allowed?name=abc.dat",{allowed:true}),get("/allowed?name=folder%2Fabc",{allowed:false}),get("/allowed?name=.",{allowed:false}),get("/allowed?name=",{allowed:false})], [["PurePosixPath(name).name == name","True"],["and name not in","or name not in"],["PurePosixPath(name).name == name","name == PurePosixPath(name).name"]], `
Giang nhập ảnh bản đồ từ máy quét. Máy nhận cả tên kèm thư mục. Thợ không tìm thấy tệp ở nơi đã hẹn.|Giang imports map images. The scanner sends names \`with\` directories. Staff cannot find the file where expected.
allowed đang chỉ kiểm tên rỗng và dấu chấm. \`PurePosixPath\` đọc đường dẫn theo quy tắc POSIX.|allowed checks only empty and dot names. \`PurePosixPath\` parses POSIX paths.
Sửa \`GET /allowed\` nhận name kiểu chuỗi.~Trả 200 với \`{"allowed": true}\` chỉ khi name đúng bằng phần tên cuối và khác chuỗi rỗng, dấu chấm, hai dấu chấm.|Fix \`GET /allowed\` for string name.~Return 200 \`with\` \`{"allowed": true}\` only if name equals its final component and is neither empty nor a dot name.
Phần tên cuối nằm ở đâu?|Where is the last component?
So .name với cả chuỗi.|Compare .name with the full string.
Với folder/abc, phần cuối chỉ là abc. Hai chuỗi khác nhau nên hàm trả \`false\`.|For folder/abc the last part is abc. The strings differ so the function returns \`false\`.
Chỉ kiểm tên rỗng giúp loại dữ liệu thiếu. Giang vẫn nhận cả đường dẫn có thư mục.|Checking for empty names removes missing input. Giang still gets directories.
Bài chỉ xét cú pháp POSIX. Kho thật nên cấp tên riêng và kiểm nơi tệp được ghi, kể cả liên kết.|This checks POSIX syntax only. Real storage should assign names and verify the actual destination, including links.
Bạn lấy phần cuối để sửa tên vì tiện. Hợp đồng yêu cầu từ chối.|You keep the final component for convenience. The contract requires rejection.
Bạn chỉ kiểm có đuôi vì ảnh có đuôi. Đường dẫn cũng có thể có đuôi.|You check extensions for images. Paths may have extensions too.`)
]);
