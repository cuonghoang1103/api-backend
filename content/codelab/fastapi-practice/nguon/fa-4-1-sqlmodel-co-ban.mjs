import { lesson, db, init, get, post, error } from './_kit.mjs';

const base=init("CREATE TABLE items(name TEXT)");
const boxes=init("CREATE TABLE boxes(id INTEGER PRIMARY KEY,name TEXT)","INSERT INTO boxes VALUES (1,'Tea'),(2,'Salt')");
const cases=init("CREATE TABLE cases(id INTEGER PRIMARY KEY,name TEXT,cost INTEGER)","INSERT INTO cases VALUES (1,'Cup',50),(2,'Bell',30)");
const tags=init("CREATE TABLE tags(name TEXT UNIQUE)");
export default lesson('fa-4-1-sqlmodel-co-ban', '4.1 Tables and API models', [

 db("Sổ đàn|Instrument register","Sơn nhận lại đàn sau mỗi buổi diễn. Anh muốn biết vì sao sổ còn dữ liệu khi danh sách Python đã trống.|Son checks returned instruments. He wants to know why the register survives a cleared list.",
 "Theo dấu hai nơi lưu rồi đọc số dòng trong JSON.|Trace both stores and record the row count.",
 base+`memory=[]
@app.post("/add")
def add():
    memory.append("A")
    with engine.begin() as c:
        c.execute(text("INSERT INTO items VALUES ('A')"))
@app.get("/count")
def count():
    with engine.connect() as c:
        return c.scalar(text("SELECT count(*) FROM items"))
`,
 [["client.get('/count').json()",0],["client.get('/count').json()",1,"client.post('/add')"],["client.get('/count').json()",2,"client.post('/add')\nmemory.clear()\nclient.post('/add')"]],
 null,"Số nào đến từ bảng?|Which count comes from the table?~Lệnh clear tác động tới đâu?|What does clear touch?",
 "Lượt đầu bảng trống nên có 0 dòng. Lượt hai thêm một đàn, lượt ba thêm hai nên nhận 1 và 2.|The first call sees zero rows. One and two inserts give 1 and 2.~Xóa danh sách chỉ dọn bộ nhớ Python. Sơn vẫn thấy đủ hai lượt trong sổ.|Clearing the list only affects Python. Son still sees both returns.~Hãy phân biệt bảng trong bộ nhớ với tệp lưu lâu dài.|Distinguish an in-memory table from a durable file.~Bạn đếm danh sách vì thấy append. Count đọc SQL.|You count the list because of append. Count reads SQL.~Bạn tưởng mỗi GET tạo bảng mới. Engine vẫn còn.|You expect a fresh table per GET. The engine survives.",{sample:"GET /count"}),
 db("Mã hộp|Box labels","Nhàn dán nhãn cho hộp mẫu. Chị muốn máy in đọc tên đã lưu thay vì in nhãn mẫu cho mọi hộp.|Nhan labels sample boxes. The printer needs the stored name for each box.",
 "Viết box cho GET /boxes/{n} với n nguyên.|Write box for GET /boxes/{n} with integer n.~Trả 200 với {name} từ bảng hoặc 404 detail missing.|Return 200 with {name} from the table or 404 detail missing.",
 boxes+`
@app.get("/boxes/{n}")
def box(n:int):
    with Session(engine) as s:
        name=s.scalar(text("SELECT name FROM boxes WHERE id=:n"),{"n":n})
    if name is None:
        raise HTTPException(404,"missing")
    return {"name":name}
`,
 [get("/boxes/1",{name:"Tea"}),get("/boxes/2",{name:"Salt"}),error("GET /boxes/3",404,"missing")],
 [["id=:n","id=1"],["name is None","not n"],["return {\"name\":name}","return dict(name=name)"]],
 "Mã hộp nằm ở đâu?|Where is the ID?~Khi không có dòng thì scalar trả gì?|What does scalar return for no row?",
 "Session mở một lượt đọc và lấy một giá trị. Hàm đóng phiên trước khi trả tên.|The session reads one value. It closes before the name goes out.~Nếu cố định mã 1, mọi hộp đều mang nhãn Tea. Nhàn sẽ lấy nhầm mẫu.|A fixed ID prints Tea everywhere. Nhan picks the wrong sample.~Dùng tham số SQL để tách dữ liệu khỏi câu lệnh.|Bind values separately from SQL.~Bạn dùng mã mẫu vì lần đầu đúng. Hộp sau có mã khác.|You copy the sample ID. The next box differs.~Bạn kiểm n thay vì kết quả. Mã hợp lệ vẫn có thể thiếu.|You check n instead of the result. Valid IDs can be missing."),
 db("Tủ trưng bày|Display cases","Thủy công bố danh sách đồ cổ. Hồ sơ còn có giá nhập mà khách không được xem.|Thuy publishes antiques. The purchase cost is private.",
 "Viết GET /cases trả 200 với mảng tên dạng {name} theo id tăng.|Return 200 from GET /cases with {name} rows in ID order.~Dùng response model chỉ có name.|Use a response model with only name.",
 cases+`from pydantic import BaseModel
class Public(BaseModel):
    name:str

@app.get("/cases",response_model=list[Public])
def display():
    with Session(engine) as s:
        return s.execute(text("SELECT * FROM cases ORDER BY id")).mappings().all()
`,
 [get("/cases",[{name:"Cup"},{name:"Bell"}]),get("/cases",[{name:"Cup"},{name:"Bell"},{name:"Vase"}],`with engine.begin() as c: c.execute(text("INSERT INTO cases VALUES (3,'Vase',20)"))`),get("/cases",[],'with engine.begin() as c: c.execute(text("DELETE FROM cases"))')],
 [["list[Public]","list[dict]"],["ORDER BY id","ORDER BY id DESC"],["SELECT *","SELECT name"]],
 "Trường nào được phép ra ngoài?|Which fields may leave?~Model lọc từng dòng hay cả danh sách?|Does the model filter each row?",
 "Session lấy các dòng theo mã. FastAPI dùng Public để lọc từng phần tử trước khi gửi.|The session fetches ordered rows. FastAPI filters each through Public.~Trả từ điển tự do làm lộ giá nhập. Khách có thể thấy cả số liệu nội bộ.|Raw dictionaries expose costs. Visitors see internal data.~Khi thêm cột, thử lại bản công khai.|Retest public output after adding columns.~Bạn nghĩ bảng là hợp đồng API. Bảng còn chứa giá.|You treat the table as the API contract. It contains costs.~Bạn tin thứ tự tự nhiên. SQL cần thứ tự rõ.|You trust natural order. SQL needs explicit ordering."),
 db("Hai nhãn giống nhau|Duplicate tags","Tiến nhập thẻ cho kho đạo cụ. Hai nhân viên cùng nhập một mã và máy báo lỗi chung.|Tien registers props. Two staff enter the same tag and see a generic error.",
 "POST /tags/{name} ghi mã vào bảng và trả 200 {name}.|POST /tags/{name} stores the tag and returns 200 {name}.~Mã trùng trả 409 detail duplicate.|Duplicates get 409 detail duplicate.",
 tags+`from sqlalchemy.exc import IntegrityError
@app.post("/tags/{name}")
def add(name:str):
    try:
        with engine.begin() as c:
            c.execute(text("INSERT INTO tags VALUES (:name)"),{"name":name})
    except IntegrityError:
        raise HTTPException(409,"duplicate")
    return {"name":name}
`,
 [post("/tags/T",{name:"T"}),error("POST /tags/T",409,"duplicate",'client.post("/tags/T")'),post("/tags/U",{name:"U"},'client.post("/tags/T")')],
 [["except IntegrityError:","except ValueError:"],["409","400"],["return {\"name\":name}","return dict(name=name)"]],
 "Lỗi nào đến từ ràng buộc bảng?|Which error comes from the table?~Lúc nào giao dịch bị hủy?|When is the transaction rolled back?",
 "Bảng từ chối mã đã có. Khối giao dịch hủy lần ghi rồi hàm chuyển lỗi thành 409.|The table rejects duplicates. The transaction rolls back and the handler sends 409.~Bản cũ bắt sai loại lỗi nên Tiến thấy 500. Anh không biết thẻ đã có.|The old catch misses the error. Tien sees 500 with no reason.~Trong bảng nhiều luật, cần nhận diện đúng ràng buộc bị vi phạm.|Identify the specific constraint on larger tables.~Bạn bắt ValueError vì dữ liệu sai. SQLAlchemy báo IntegrityError.|You catch ValueError. SQLAlchemy raises IntegrityError.~Bạn trả 400 cho mọi lỗi. Mã trùng là xung đột.|You use 400 for everything. A duplicate is a conflict.",{fix:true}),
]);
