import { lesson, read, exercise, fix, get, post, error, groups, number, status } from './_next.mjs';
const base = `import sqlite3
connection = sqlite3.connect(":memory:", check_same_thread=False)
connection.execute("CREATE TABLE tags(id INTEGER, label TEXT)")
connection.executemany("INSERT INTO tags VALUES (?, ?)", [(1, "red"), (2, "blue")])
`;
const query = base + `@app.get("/tag")
def tag(label: str):
    result = connection.execute("SELECT id FROM tags WHERE label = ?", (label,))
    return [row[0] for row in result]
`;
const sort = base + `@app.get("/list")
def listing(order: str):
    columns = {"name": "label", "id": "id"}
    if order not in columns:
        raise HTTPException(400, "choice")
    result = connection.execute("SELECT label FROM tags ORDER BY " + columns[order])
    return [row[0] for row in result]
`;
const expr = `@app.get("/filter")
def filter_by(field: str):
    return {"column": {"kind": "category", "date": "created"}[field]}
`;
export default lesson("fa-12-2-tiem-sql", "12.2 — SQL injection through text() and sorting", [
  read("Nhãn trùng|Matching labels", query, [number("/tag?label=red",[1]),number("/tag?label=blue",[2]),number("/tag?label=gold",[])], `
Minh tra nhãn màu cho xưởng đúc. Máy đang dùng một câu SQL cố định. Anh muốn xem mã nào khớp từng màu.|Minh looks up casting labels. One SQL statement handles all colors. He wants to trace matching IDs.
tags có red mã 1 và blue mã 2. Dấu hỏi giữ chỗ cho giá trị.|tags holds red as 1 and blue as 2. The question mark marks a bound value.
Theo tham số label rồi ghi ba danh sách từ \`GET /tag\`.|Trace label and record three \`GET /tag\` lists.
Dấu hỏi nhận giá trị nào?|What fills the placeholder?
Không tìm thấy thì vòng lặp chạy mấy lần?|How many rows match a missing color?
red cho [1]. blue cho [2]. gold không có dòng nào nên cho [].|red gives [1]. blue gives [2]. gold matches nothing and gives [].
Ghép nhãn vào câu SQL trông tiện. Tên có dấu nháy có thể làm máy tra lỗi.|Joining the label into SQL looks convenient. A quote in a name can break the lookup.
\`SQLite\` dùng dấu hỏi ở đây. \`SQLAlchemy\` text dùng tham số có tên để truyền giá trị riêng.|\`SQLite\` uses question marks here. \`SQLAlchemy\` text binds values by name.
Bạn trả tên vì lọc theo label. Câu chọn lấy id.|You return names because the filter uses label. The query selects id.
Bạn trả \`null\` khi thiếu màu. Vòng lặp tạo danh sách rỗng.|You return \`null\` for a missing color. The loop produces an empty list.`),
  exercise("Thứ tự công khai|Public sorting", sort, [get("/list?order=name",["blue","red"]),get("/list?order=id",["red","blue"]),error("GET /list?order=cost",400,"choice")], [["columns[order]","'id'"],["400","404"],["columns[order]","columns.get(order)"]], `
Trang quản lý bảng mẫu men. Khách cần chọn thứ tự theo màu hoặc mã. Cô muốn tránh để bảng sắp theo thông tin nội bộ.|Trang runs a glaze catalog. Customers want color or ID ordering. She needs to keep internal fields out of sorting.
tags có red mã 1 và blue mã 2. connection là kết nối \`SQLite\`.|tags holds red as 1 and blue as 2. connection is a \`SQLite\` connection.
Viết \`GET /list\` nhận order dạng chuỗi.~Chỉ cho name ánh xạ sang label và id sang id. Trả 200 với danh sách màu tăng theo cột đã chọn.~Lựa chọn khác nhận 400 với \`{"detail": "choice"}\`.|Write \`GET /list\` for string order.~Map only name to label and id to id. Return 200 \`with\` colors sorted by that column.~Other choices get 400 \`with\` \`{"detail": "choice"}\`.
Tên cột khác giá trị thế nào?|How does a column differ from a value?
Chọn tên từ bảng cố định.|Select from a fixed mapping.
Với name, hàm chọn label từ bảng cho phép. \`SQLite\` sắp blue trước red và trả hai màu.|For name the handler selects label from the mapping. \`SQLite\` sorts blue before red and returns both.
Gắn tên cột như giá trị có vẻ an toàn. Cơ sở dữ liệu sẽ sắp theo một hằng số nên khách thấy thứ tự sai.|Binding a column as a value seems safe. The database sorts by a constant and customers see the wrong order.
Ở \`PostgreSQL\` cũng cần chọn cột từ danh sách cho phép. Chỉ riêng thứ tự theo giá nội bộ đã có thể tiết lộ thông tin.|\`PostgreSQL\` also needs an allowed column list. Sorting by internal prices alone may disclose information.
Bạn sắp theo id cho mọi lượt vì mã duy nhất. Khách chọn name sẽ thấy sai.|You always sort by ID because it is unique. Name ordering then fails.
Bạn trả dòng đầy đủ vì đã có dữ liệu. Khách cần danh sách màu.|You return full rows because they are available. Customers need colors.`),
  fix("Tên cột của quầy|Column mapping", expr, [get("/filter?field=kind",{column:"category"}),get("/filter?field=date",{column:"created"}),get("/filter?field=kind",{column:"category"},"app.title='new'")], [["[field]","['date']"],["category","kind"],["[field]",".get(field)"]], `
Thảo đổi tên hai cột trong bảng mẫu vải. Màn hình vẫn dùng tên thân thiện. Bộ lọc luôn chọn ngày nên khách không tìm được loại vải.|Thao renames fabric columns. The screen keeps friendly labels. Filtering always uses dates and misses fabric types.
filter_by có bảng chuyển tên nhưng luôn chọn date.|filter_by has a name mapping but always picks date.
Sửa \`GET /filter\` với field là kind hoặc date.~Trả 200 với \`{"column": "category"}\` cho kind và \`{"column": "created"}\` cho date.|Fix \`GET /filter\` for field kind or date.~Return 200 \`with\` \`{"column": "category"}\` for kind and \`{"column": "created"}\` for date.
Tên nào khách gửi?|Which name does the visitor send?
Hãy dùng field để tra bảng tên cột.|Use field to look up the mapping.
Hàm đọc kind rồi tra được category. Máy lọc nhận đúng tên cột.|The handler reads kind and resolves category. The filter gets the correct column name.
Dùng tên màn hình trực tiếp có vẻ nhanh. Tên cột khác khiến máy tra không được.|Using the screen label seems faster. A different column name makes the lookup fail.
Bài chỉ ánh xạ tên. Truy vấn thật cần xác nhận lựa chọn hợp lệ trước khi dùng.|This maps names only. A real query must validate the choice first.
Bạn đổi tên cả hai thành kind vì quen giao diện. date cần cột riêng.|You use kind for both. date has its own column.
Bạn trả giá trị field vì nó có sẵn. Quầy cần tên nội bộ.|You return field directly. The desk needs the internal name.`)
]);
