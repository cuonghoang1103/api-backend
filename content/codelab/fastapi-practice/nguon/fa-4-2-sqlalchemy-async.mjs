import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE books(id INTEGER PRIMARY KEY,title TEXT)","INSERT INTO books VALUES (1,'Sun'),(2,'Rain'),(3,'Sea')");
export default lesson('fa-4-2-sqlalchemy-async', '4.2 Sessions and queries', [

 q("Lượt ghi thử|Trial insert","Lan thử nhập sách trước khi mở quầy. Chị muốn biết dòng nào còn lại khi đóng phiên.|Lan tests a book entry. She needs to know what survives a closed session.",
 "Theo dấu commit rồi ghi số sách sau mỗi nhóm.|Trace commit and record the count.",
 base+`@app.post("/trial")
def trial(save:bool=False):
    with Session(engine) as s:
        s.execute(text("INSERT INTO books VALUES (4,'Sky')"))
        if save:s.commit()
@app.get("/count")
def count():
    with Session(engine) as s:return s.scalar(text("SELECT count(*) FROM books"))
`,
 [["client.get('/count').json()",3],["client.get('/count').json()",3,"client.post('/trial')"],["client.get('/count').json()",4,"client.post('/trial?save=true')"]],null,
 "Lúc nào phiên đóng?|When does the session close?~Lần nào có commit?|Which call commits?",
 "Lượt đầu đếm 3. Lượt thử không lưu vẫn còn 3, còn lần có commit tăng lên 4.|The first count is 3. The trial rolls back to 3 and the committed insert gives 4.",
 "Bạn tưởng execute đã lưu. Lan mở lại sẽ mất sách thử.|You expect execute to save. Lan loses the trial entry.~Bạn tính cả dòng chưa lưu. Phiên mới chỉ thấy dữ liệu đã ghi.|You count uncommitted rows. A new session sees saved data.",
 "Thử đọc bằng phiên mới sau khi ghi.|Read from a fresh session after writing.",{sample:"GET /count"}),
 q("Thẻ đọc|Reading cards","Hân cấp thẻ đọc theo số. Cô cần tên sách cho mỗi lượt tra.|Han issues reading cards. Each lookup needs the correct title.",
 "GET /read/{n} nhận n nguyên. Trả 200 {title} hoặc 404 detail missing.|GET /read/{n} takes integer n. Return 200 {title} or 404 detail missing.~Dùng Session cho từng lượt.|Use a session per request.",
 base+`@app.get("/read/{n}")
def read(n:int):
    with Session(engine) as s:
        item=s.scalar(text("SELECT title FROM books WHERE id=:n"),{"n":n})
    if item is None:raise HTTPException(404,"missing")
    return {"title":item}
`,
 [get("/read/2",{title:"Rain"}),get("/read/3",{title:"Sea"}),error("GET /read/5",404,"missing")],
 [["id=:n","id=2"],["item is None","not n"],["return {\"title\":item}","return dict(title=item)"]],
 "Phiên sống bao lâu?|How long does the session live?~Hãy đọc một giá trị thay vì cả dòng.|Read a scalar value.",
 "Session lấy tên theo mã rồi đóng. Nếu không tìm thấy, hàm ném lỗi 404.|The session finds a title and closes. A missing row gives 404.",
 "Bạn cố định mã vì thử một cuốn. Hân sẽ cấp nhầm thẻ.|You hard-code a sample ID. Han issues the wrong card.~Bạn chỉ kiểm số đầu vào. Mã đúng kiểu vẫn có thể thiếu.|You check only the input. A valid ID may be absent.",
 "Đừng giữ Session chung giữa các yêu cầu.|Avoid sharing a Session across requests."),
 q("Trang tiếp theo|Next page","Lý xem kho sách trên điện thoại. Khi một cuốn bị xóa, cô vẫn cần đọc tiếp đúng chỗ.|Ly browses books on a phone. Deleting a row should not shift her next page.",
 "GET /books nhận after nguyên mặc định 0. Trả 200 với tối đa hai mã lớn hơn after theo thứ tự tăng.|GET /books takes integer after defaulting to 0. Return 200 with up to two IDs greater than after in ascending order.~Dùng mã cuối làm con trỏ, không đếm dòng đã bỏ qua.|Use the last ID as cursor rather than skipping rows.",
 base+`@app.get("/books")
def books(after:int=0):
    with Session(engine) as s:
        return list(s.scalars(text("SELECT id FROM books WHERE id>:a ORDER BY id LIMIT 2"),{"a":after}))
`,
 [get("/books",[1,2]),get("/books?after=2",[3],'with engine.begin() as c: c.execute(text("DELETE FROM books WHERE id=1"))'),get("/books?after=3",[])],
 [["id>:a","id>=:a"],["LIMIT 2","LIMIT 3"],["ORDER BY id","ORDER BY id ASC"]],
 "Con trỏ trỏ vào dòng nào?|Which row does the cursor name?~Dòng đó đã được gửi chưa?|Has that row already been sent?",
 "Câu SELECT lọc trước rồi sắp xếp và lấy hai dòng. Mã cuối giữ vị trí dù dòng trước bị xóa.|The query filters, orders and limits rows. The last ID stays meaningful after a deletion.",
 "Bạn lấy cả mã cuối vì dùng dấu bằng. Lý thấy sách lặp lại.|You include the cursor itself. Ly sees duplicates.~Bạn bỏ giới hạn để lấy đủ kho. Màn hình chỉ cần hai dòng.|You fetch all rows. The screen needs two.",
 "Chọn khóa sắp xếp duy nhất và ổn định.|Choose a unique stable sort key."),
 q("Sổ mượn|Loan ledger","Vinh nhập sách mới qua quầy. Màn hình báo đã thêm nhưng lượt tra tiếp theo không thấy sách.|Vinh enters books. The screen confirms a save but the next lookup misses it.",
 "POST /books/{n} thêm mã nguyên với tên New. Trả 200 {id} hoặc 409 detail duplicate.|POST /books/{n} inserts integer n with title New. Return 200 {id} or 409 detail duplicate.~GET /total trả 200 với số dòng.|GET /total returns 200 and the row count.",
 base+`from sqlalchemy.exc import IntegrityError
@app.post("/books/{n}")
def add(n:int):
    with Session(engine) as s:
        try:
            s.execute(text("INSERT INTO books VALUES (:n,'New')"),{"n":n})
            s.commit()
        except IntegrityError:
            s.rollback()
            raise HTTPException(409,"duplicate")
    return {"id":n}
@app.get("/total")
def total():
    with Session(engine) as s:return s.scalar(text("SELECT count(*) FROM books"))
`,
 [post("/books/4",{id:4}),get("/total",4,'client.post("/books/4")'),error("POST /books/1",409,"duplicate"),get("/total",3,'client.post("/books/1")')],
 [["s.commit()","pass"],["409","500"],["return {\"id\":n}","return dict(id=n)"]],
 "Lần tra sau dùng phiên nào?|Which session reads next?~Điều gì xảy ra khi đóng giao dịch chưa commit?|What happens to an uncommitted transaction?",
 "Hàm ghi và commit trước khi báo thành công. Lỗi trùng mã dẫn tới rollback rồi trả 409.|The handler commits before success. A duplicate triggers rollback and a 409.",
 "Bạn nghĩ đóng phiên sẽ lưu. Vinh nhận biên nhận sai.|You expect close to save. Vinh gets a false receipt.~Bạn trả 500 khi trùng. Quầy cần nhận diện xung đột.|You return 500 on duplicates. The desk needs a conflict.",
 "Với driver đồng bộ, dùng def để tránh giữ vòng lặp.|Use def with a synchronous driver to keep the loop free.",{fix:true}),
]);
