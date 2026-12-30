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
def filter_by(field: str, value: str):
    columns = {"kind": "category", "date": "created"}
    if field not in columns:
        raise HTTPException(400, "choice")
    return {"clause": columns[field] + " = ?", "params": [value]}
`;
export default lesson("fa-12-2-tiem-sql", "12.2 — SQL injection through text() and sorting", [
  read("Nhãn trùng|Matching labels", query, [number("/tag?label=red",[1]),number("/tag?label=blue",[2]),number("/tag?label=gold",[])], `
Minh tra nhãn màu cho xưởng đúc. Người thợ chỉ nhớ tên màu và cần lấy mã để ghi vào phiếu. Minh muốn xem cùng một câu SQL xử lý cả màu có sẵn lẫn màu chưa đăng ký ra sao.|A casting worker remembers only the color of a batch. Minh needs its ID for the job slip. He traces how a single SQL statement handles known and missing labels.
Bảng \`tags\` trong SQLite có \`red\` mã 1 và \`blue\` mã 2. Dấu hỏi trong câu SQL là chỗ giữ cho giá trị \`label\`.|The SQLite table holds red as ID 1 and blue as ID 2. The question mark in the query stands for a bound label value.
Lần theo giá trị được truyền cho \`execute\` rồi ghi danh sách mã của từng lượt \`GET /tag\`.|Follow the argument passed to \`execute\`. Record each list of IDs returned by \`GET /tag\`.
Câu lệnh chọn cột nào?|Which column does the query select?
Vòng lặp tạo được bao nhiêu phần tử khi không có dòng khớp?|How many values does the loop produce without a match?
Với \`red\`, SQLite tìm dòng 1 nên hàm trả \`[1]\`. Với \`blue\`, nó trả \`[2]\`. Không có dòng \`gold\` nên danh sách cuối rỗng.|The bound value \`red\` matches ID 1, giving \`[1]\`. Blue gives \`[2]\`. With no gold row the list comprehension yields \`[]\`.
Ghép tên màu vào câu lệnh trông dễ đọc hơn. Khi tên có dấu nháy, câu SQL có thể hỏng và thợ không tra được mã.|Inserting text directly into the statement looks readable. A quote in a label can break the query and leave the worker without an ID.
SQLite dùng dấu hỏi ở đây. SQLAlchemy cho phép dùng tham số có tên để vẫn giữ câu lệnh và dữ liệu tách biệt.|SQLite uses a question mark here. SQLAlchemy offers named parameters for the same separation between statement and data.
Bạn trả tên vì điều kiện lọc theo \`label\`. Cột được chọn là \`id\`.|You return the label because it appears in the filter. The selected column is the ID.
Bạn trả \`null\` khi thiếu màu. Vòng lặp tạo danh sách rỗng.|You use null for missing data. The loop builds an empty list.`),
  exercise("Thứ tự công khai|Public sorting", sort, [get("/list?order=name",["blue","red"]),get("/list?order=id",["red","blue"]),error("GET /list?order=cost",400,"choice")], [["columns[order]","'id'"],["400","404"],["columns[order]","columns.get(order)"]], `
Trang quản lý danh mục mẫu men. Khách muốn xếp theo tên màu hoặc theo mã, nhưng họ không được biết giá nhập. Trang cần giới hạn lựa chọn vì chỉ riêng thứ tự cũng có thể tiết lộ giá tương đối.|Visitors want to sort a glaze catalogue by color or ID. Trang must keep wholesale prices private. Even sorting by a hidden field could reveal which samples cost more.
Bảng \`tags\` có \`red\` mã 1 và \`blue\` mã 2. \`connection\` là kết nối SQLite đã nạp dữ liệu.|The SQLite connection already holds two labels. Red has ID 1 and blue has ID 2.
Viết \`GET /list\` nhận query \`order\` dạng chuỗi.~Chỉ cho \`name\` chọn cột \`label\` và \`id\` chọn cột \`id\`. Trả 200 với danh sách màu theo thứ tự tăng của cột đã chọn.~Lựa chọn khác nhận 400 với \`{"detail": "choice"}\`.|Implement \`GET /list\` with a string \`order\`.~Map \`name\` to the label column and \`id\` to the ID column. Return 200 with colors in ascending order by that column.~Reject other choices with 400 and \`{"detail": "choice"}\`.
Tên cột có phải là giá trị của một dòng không?|Is a column name a row value?
Hãy chọn tên cột từ bảng do bạn kiểm soát trước khi tạo câu lệnh.|Choose a column from your own mapping before building the statement.
Khi khách chọn \`name\`, hàm lấy \`label\` từ bảng cho phép rồi dùng tên đó trong \`ORDER BY\`. SQLite trả \`blue\` trước \`red\`. Với lựa chọn lạ, hàm dừng trước khi hỏi cơ sở dữ liệu.|The choice \`name\` resolves to the trusted column \`label\`. SQLite sorts blue before red. An unknown choice is rejected before any query runs.
Gắn tên cột như một tham số có vẻ an toàn vì cách đó đúng với giá trị tìm kiếm. Cơ sở dữ liệu lại xem nó như hằng số nên khách không nhận được thứ tự đã chọn.|Binding the column looks safe because it works for search values. The database treats the bound value as a constant, so the requested order is lost.
Trong PostgreSQL cũng cần chọn cột từ danh sách cho phép. Nếu thêm giá nội bộ vào bảng, Trang nên kiểm cả các cách sắp xếp công khai chứ không chỉ kiểm JSON.|PostgreSQL also needs a trusted set of sort keys. When private prices are added, review public orderings as well as the response fields.
Bạn luôn sắp theo mã vì mã duy nhất. Khách chọn tên sẽ thấy thứ tự sai.|You always sort by unique ID. Name sorting then fails.
Bạn trả cả dòng để tiện kiểm. Quầy chỉ cần danh sách màu.|You return complete rows for debugging. The desk needs just the colors.`),
  fix("Tên cột của quầy|Column mapping", expr, [
    get("/filter?field=kind&value=silk",{clause:"category = ?",params:["silk"]}),
    get("/filter?field=date&value=2026",{clause:"created = ?",params:["2026"]}),
    ['client.get("/filter?field=kind&value=O%27Neil").json()["params"] == ["O\'Neil"]', true],
    error("GET /filter?field=cost&value=1",400,"choice"),
  ], [["columns[field]","columns['date']"],["[value]","[]"],["columns[field]","columns.get(field)"]], `
Thảo đổi tên hai cột trong sổ mẫu vải, nhưng quầy vẫn dùng tên cũ để nhân viên khỏi học lại. Bộ lọc hiện cứ tìm theo ngày, nên khách chọn loại vải mà chẳng thấy mẫu nào. Thảo muốn sửa cách chọn cột và giữ nguyên cả những tên có dấu nháy trong dữ liệu tìm kiếm.|A fabric shop has renamed two database columns. Thao kept the old labels at the counter, but the filter now searches dates even when the clerk selects a fabric type. She needs a safe way to build the condition and pass the search term to SQLite.
Hàm \`filter_by\` có bảng \`columns\` ghép tên ở quầy với cột trong cơ sở dữ liệu. Mã hiện luôn lấy khóa \`date\`. Dấu \`?\` trong điều kiện SQL dành cho giá trị mà SQLite sẽ nhận riêng.|The \`columns\` mapping in \`filter_by\` translates the counter labels into database columns. The broken lookup always selects \`date\`. SQLite uses \`?\` as a placeholder for a separately supplied value.
Sửa \`GET /filter\` để nhận hai chuỗi \`field\` và \`value\` trên URL.~Chỉ nhận \`kind\` và \`date\` làm tên trường. Nếu tên khác, trả 400 với \`{"detail": "choice"}\`.~Trả 200 với \`clause\` là \`"category = ?"\` cho \`kind\` hoặc \`"created = ?"\` cho \`date\`. Trường \`params\` là danh sách chứa đúng một phần tử, nguyên văn \`value\`.|Fix \`GET /filter\` for two string query parameters, \`field\` and \`value\`.~Accept only \`kind\` and \`date\` as field names. Return 400 with \`{"detail": "choice"}\` for anything else.~Return 200 with \`clause\` set to \`"category = ?"\` for \`kind\` or \`"created = ?"\` for \`date\`. Put the unmodified \`value\` in a one-item list under \`params\`.
Phần nào của điều kiện cần lấy từ bảng tên cột đã duyệt?|Which part of the condition must come from the approved column names?
Nếu khách nhập \`O'Neil\`, dấu nháy nên nằm trong câu SQL hay trong danh sách tham số?|Where should the apostrophe in \`O'Neil\` go?
Khi quầy gửi \`kind\` và \`silk\`, hàm kiểm tên rồi tra \`columns\` để lấy \`category\`. Nó ghép tên cột với \` = ?\` và để riêng \`silk\` trong \`params\`. Với tên lạ, hàm dừng ngay ở câu 400 trước khi ghép điều kiện.|For \`kind\` and \`silk\`, the handler first checks the field and looks up \`category\`. It appends \` = ?\` and keeps \`silk\` in \`params\`. An unknown label gets a 400 before the condition is built.
Bản cũ chọn cố định \`date\` nên lượt tìm theo ngày vẫn chạy tốt. Khi khách tìm lụa, quầy lại so chữ đó với cột ngày tạo và báo hết mẫu dù hàng còn trong kho.|The fixed date lookup works for date searches, so an ordinary test can miss the error. A search for silk then compares the word against creation dates and hides available stock.
Bài chỉ tạo điều kiện và tham số. Khi gọi SQLite, Thảo sẽ truyền danh sách đó riêng cho \`execute\` để dấu nháy nằm trong dữ liệu. Tên cột phải lấy từ danh sách đã duyệt vì dấu \`?\` chỉ thay được giá trị.|This exercise builds the condition without running it. Thao would pass the parameters separately to SQLite's \`execute\` so an apostrophe stays part of the data. Placeholders stand for values, so column names still need an approved mapping.
Bạn dùng thẳng \`field\` vì quầy đã chọn đúng nhãn. Cơ sở dữ liệu dùng tên khác.|You use \`field\` directly because the label is valid. The database uses a different name.
Bạn ghép \`value\` vào câu SQL vì muốn đọc cả điều kiện một lần. Dấu nháy trong tên có thể làm câu lệnh hỏng.|You insert \`value\` into the condition to make it readable. An apostrophe in the name can break the statement.`)
]);
