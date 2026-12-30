import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE badges(id INTEGER PRIMARY KEY, old TEXT)","INSERT INTO badges VALUES (1,'Mai'),(2,'Lan')");
const route=`@app.post("/upgrade")
def upgrade():
    with engine.begin() as c:
        c.execute(text("ALTER TABLE badges RENAME COLUMN old TO name"))
@app.get("/names")
def names():
    with engine.connect() as c:
        return [list(row)[1] for row in c.execute(text("SELECT * FROM badges ORDER BY id"))]
`;
const test=[get("/names",["Mai","Lan"]),get("/names",["Mai","Lan"],"client.post('/upgrade')"),get("/names",["Mai","Lan","An"],"with engine.begin() as c: c.execute(text(\"INSERT INTO badges VALUES (3,'An')\"))\nclient.post('/upgrade')")];
export default lesson('fa-4-4-alembic', '4.4 Migrations', [

 q("Cột tên bị mất|Lost names","Mai xem tệp đổi cấu trúc bảng thẻ. Sau lần nâng cấp, tên trên thẻ biến mất.|Mai reviews a schema change. Names vanished from the badges after it ran.",
 "Đọc từng lệnh rồi ghi danh sách tên trước và sau khi đổi bảng.|Trace each statement and record names before and after migration.",
 base+route.replace("RENAME COLUMN old TO name",'DROP COLUMN old"))\n        c.execute(text("ALTER TABLE badges ADD COLUMN name TEXT'),
 [["client.get('/names').json()",["Mai","Lan"]],["client.get('/names').json()",[null,null],"client.post('/upgrade')"],["client.get('/names').json()",[null,null,null],test[2][2]]],null,
 "Câu nào loại bỏ dữ liệu?|Which statement removes data?~Cột mới lấy tên cũ từ đâu?|Where would old names come from?",
 "Ban đầu có Mai và Lan. DROP xóa cả hai tên, ADD để lại hai ô null. Thêm An trước khi chạy cũng chỉ còn ba ô null.|Initially Mai and Lan are present. DROP erases both and ADD leaves nulls. Adding An first leaves three nulls.",
 "Bạn tưởng đổi tên là bỏ rồi thêm. Mai nhận thẻ trắng.|You treat drop and add as a rename. Mai gets blank cards.~Bạn nghĩ tên tự chuyển. Không có bước chép nào.|You expect names to move. Nothing copies them.",
 "Đối chiếu dữ liệu trước và sau mỗi migration.|Compare data before and after migration.",{sample:"GET /names"}),
 q("Thẻ hội viên|Member cards","Thảo đổi tên cột cho dễ đọc. Những thẻ đã phát phải giữ nguyên tên.|Thao wants clearer column names. Issued cards must retain their names.",
 "POST /upgrade đổi old thành name, trả 200 null.|POST /upgrade renames old to name, returning 200 null.~GET /names trả 200 với tên theo id.|GET /names returns 200 with names in ID order.",
 base+route,[...test,["client.post('/upgrade').status_code",200]],
 [["RENAME COLUMN old TO name","DROP COLUMN old"],["ORDER BY id","ORDER BY id DESC"],["RENAME COLUMN old","RENAME old"]],
 "Hãy giữ dữ liệu tại chỗ.|Keep the data in place.~SQLite có lệnh đổi tên riêng.|SQLite supports renaming.",
 "Migration đổi tên cột. Lượt đọc sau thấy cùng dữ liệu dưới tên mới.|The migration renames the column. The next read sees the same data.",
 "Bạn xóa cột vì thấy tên cũ thừa. Thảo mất tên khách.|You drop the old field. Thao loses customer names.~Bạn đảo thứ tự vì chỉ thử một dòng. Danh sách cần theo id.|You reverse the order. The list needs ID order.",
 "Khi hai bản ứng dụng chạy cùng lúc, cần có bước chuyển tiếp.|Plan a transition for overlapping versions."),
 q("Thẻ chưa xếp nhóm|New badge group","Vân bổ sung nhóm cho thẻ cũ. Mỗi thẻ cần có nhóm kể cả khi chưa chọn.|Van adds groups to old cards. Each needs a group before staff choose one.",
 "POST /group thêm team không nhận null, mặc định guest. Trả 200 với các nhóm theo id.|POST /group adds non-null team defaulting to guest. Return 200 with teams in ID order.~GET /teams đọc nhóm đã lưu.|GET /teams reads saved groups.",
 base+`@app.get("/teams")
def teams():
    with engine.connect() as c:
        return list(c.scalars(text("SELECT team FROM badges ORDER BY id")))
@app.post("/group")
def group():
    with engine.begin() as c:
        c.execute(text("ALTER TABLE badges ADD COLUMN team TEXT NOT NULL DEFAULT 'guest'"))
    return teams()
`,
 [post("/group",["guest","guest"]),get("/teams",["guest","guest","guest"],"client.post('/group')\nwith engine.begin() as c: c.execute(text(\"INSERT INTO badges(id,old) VALUES (3,'Ly')\"))"),["client.post('/group').status_code",200]],
 [[" DEFAULT 'guest'",""],["'guest'","'staff'"],["TEXT NOT NULL DEFAULT 'guest'","TEXT DEFAULT 'guest' NOT NULL"]],
 "Dòng cũ cần giá trị gì?|What do old rows need?~Thử thêm dòng mới không ghi nhóm.|Insert a row without a team.",
 "SQLite thêm cột có mặc định. Dòng cũ và mới đều nhận guest.|SQLite adds a default. Old and new rows get guest.",
 "Bạn quên mặc định vì bảng mẫu trống. Bảng của Vân đã có dữ liệu nên lệnh hỏng.|You omit the default. Van's populated table fails.~Bạn chọn staff vì nhân viên nhập thẻ. Khách cần guest.|You assume staff. Visitors need guest.",
 "PostgreSQL có thể tách bước điền dữ liệu và đặt NOT NULL.|PostgreSQL can backfill before adding NOT NULL."),
 q("Hai lần nâng cấp|Repeat upgrade","Lưu chạy lại bản cập nhật sau khi máy khởi động lại. Lệnh thêm cột lần hai làm màn hình lỗi.|Luu reruns an upgrade after restart. Adding a column twice breaks the screen.",
 "POST /update thêm tag mặc định A nếu chưa có. Trả 200 với số cột.|POST /update adds tag default A if absent. Return 200 with the column count.~Chạy lại vẫn giữ dữ liệu.|Repeats must preserve data.",
 base+`@app.post("/update")
def update():
    with engine.begin() as c:
        cols=list(c.execute(text("PRAGMA table_info(badges)")))
        if "tag" not in [col[1] for col in cols]:
            c.execute(text("ALTER TABLE badges ADD COLUMN tag TEXT DEFAULT 'A'"))
        return len(list(c.execute(text("PRAGMA table_info(badges)"))))
`,
 [post("/update",3),post("/update",3,'client.post("/update")'),post("/update",3,'client.post("/update")\nclient.post("/update")')],
 [["if \"tag\" not in [col[1] for col in cols]:","if True:"],["return len(list","return 1+len(list"],["[col[1] for col in cols]","{col[1] for col in cols}"]],
 "Bảng hiện có cột nào?|Which columns exist?~PRAGMA trả tên ở vị trí nào?|Where does PRAGMA give the name?",
 "Hàm đọc cấu trúc rồi thêm cột còn thiếu. Lần sau vẫn đếm ba cột.|The handler checks the schema and adds only a missing column. Repeats still count three.",
 "Bạn luôn chạy ADD vì lần đầu được. Lưu gặp lỗi cột trùng khi chạy lại.|You always run ADD. Luu sees a duplicate-column error.~Bạn cộng một vào số đã đọc lại. Kết quả thành bốn.|You add one to the fresh count. It becomes four.",
 "PRAGMA là riêng của SQLite. Alembic quản lý phiên bản trên PostgreSQL.|PRAGMA is SQLite-specific. Alembic tracks PostgreSQL migrations.",{fix:true}),
]);
