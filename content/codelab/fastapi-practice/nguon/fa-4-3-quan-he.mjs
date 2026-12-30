import { lesson, make, sql, get } from './_short.mjs';
const q=make('db');
const models=sql+`from sqlalchemy import ForeignKey, event, select, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, selectinload
class Base(DeclarativeBase):pass
class Shelf(Base):
    __tablename__="shelf"
    id:Mapped[int]=mapped_column(primary_key=True)
    books:Mapped[list["Book"]]=relationship()
class Book(Base):
    __tablename__="book"
    id:Mapped[int]=mapped_column(primary_key=True)
    shelf:Mapped[int]=mapped_column(ForeignKey("shelf.id"))
Base.metadata.create_all(engine)
with engine.begin() as c:
    c.execute(text("INSERT INTO shelf VALUES (1),(2),(3)"))
    c.execute(text("INSERT INTO book VALUES (1,1),(2,1),(3,2)"))
log=[]
@event.listens_for(engine,"before_cursor_execute")
def count(conn,cursor,sql,params,context,many):
    if sql.startswith("SELECT"):log.append(sql)
`;
export default lesson('fa-4-3-quan-he', '4.3 Relationships', [

 q("Chuyến đi lấy sách|Shelf visits","Thắng kiểm kê ba kệ sách. Anh thấy chương trình hỏi kho nhiều hơn số kệ.|Thang checks three shelves. The app sends more queries than there are shelves.",
 "Theo câu SELECT đầu rồi từng lần đọc books. Ghi số truy vấn.|Trace the first SELECT and each books access. Record query counts.",
 models+`@app.get("/count")
def visits(n:int):
    log.clear()
    with Session(engine) as s:
        rows=s.scalars(select(Shelf).limit(n)).all()
        for shelf in rows:len(shelf.books)
    return len(log)
`,
 [1,2,3].map(n=>["client.get('/count?n="+n+"').json()",n+1]),null,
 "Hỏi kệ xong đã có sách chưa?|Does fetching shelves load books?~Đếm cả câu đầu tiên.|Count the first query too.",
 "Một câu lấy kệ rồi mỗi kệ thêm một câu. Với một, hai và ba kệ, kết quả là 2, 3 và 4.|One query loads shelves and each shelf adds one. The results are 2, 3 and 4.",
 "Bạn đếm riêng sách. Thắng còn phải lấy danh sách kệ.|You count book queries only. Thang also fetches shelves.~Bạn bỏ qua kệ trống. Máy vẫn hỏi kho cho kệ ấy.|You skip empty shelves. The app still queries them.",
 "Sự kiện engine giúp thấy lỗi N+1 dù kho nằm ngay trên máy.|Engine events reveal N+1 even on a local database.",{sample:"GET /count?n=1"}),
 q("Số bản in|Print counts","Bình đặt in sách theo từng kệ. Anh chỉ cần số bản, không cần tải từng cuốn.|Binh orders prints by shelf. He needs counts without loading books.",
 "GET /copies/{n} trả 200 {count} với số sách trên kệ n nguyên, kể cả 0.|GET /copies/{n} returns 200 {count} for integer n, including zero.~Dùng một SELECT.|Use one SELECT.",
 models+`@app.get("/copies/{n}")
def copies(n:int):
    with Session(engine) as s:
        total=s.scalar(select(func.count()).select_from(Book).where(Book.shelf==n))
    return {"count":total}
`,
 [get("/copies/1",{count:2}),get("/copies/3",{count:0}),["[reply(client.get('/copies/2')),len(log)]",[[200,{count:1}],1]]],
 [["Book.shelf==n","Book.id==n"],[".where(Book.shelf==n)",""],["func.count()","func.count(Book.id)"]],
 "Cần dữ liệu nào từ mỗi cuốn?|Which book fields are needed?~Để bảng tự cộng được không?|Can the database count?",
 "Câu SELECT đếm các dòng cùng mã kệ. Hàm trả số nguyên kể cả khi không có sách.|SELECT counts matching rows. The handler returns an integer even for an empty shelf.",
 "Bạn lọc theo mã sách. Bình sẽ đặt sai số bản.|You filter by book ID. Binh orders the wrong count.~Bạn đếm cả bảng vì chỉ thấy một kệ mẫu. Mỗi kệ cần số riêng.|You count all books. Each shelf needs its own count.",
 "Đếm tại nguồn giúp giảm lượng dữ liệu truyền.|Counting at the source reduces data transfer."),
 q("Sổ kiểm kê|Inventory sheet","Huệ tổng hợp số sách từng kệ. Báo cáo chậm dần khi thư viện thêm kệ.|Hue reports books per shelf. More shelves slow the report.",
 "GET /sheet trả 200 với mảng số sách theo thứ tự mã kệ.|GET /sheet returns 200 with book counts in shelf ID order.~Dùng quan hệ books và tối đa hai SELECT.|Use books and at most two SELECTs.",
 models+`@app.get("/sheet")
def sheet():
    with Session(engine) as s:
        rows=s.scalars(select(Shelf).options(selectinload(Shelf.books)).order_by(Shelf.id))
        return [len(r.books) for r in rows]
`,
 [get("/sheet",[2,1,0]),["[reply(client.get('/sheet')),len(log)]",[[200,[2,1,0]],2]],get("/sheet",[2,1,0,1],'with engine.begin() as c:\n    c.execute(text("INSERT INTO shelf VALUES (4)"))\n    c.execute(text("INSERT INTO book VALUES (4,4)"))')],
 [[".options(selectinload(Shelf.books))",""],[".order_by(Shelf.id)",".order_by(Shelf.id.desc())"],["len(r.books)","sum(1 for b in r.books)"]],
 "Hãy đếm truy vấn khi thêm kệ.|Count queries after adding a shelf.~Có cách nào lấy sách của nhiều kệ cùng lúc?|Can you load books for all shelves together?",
 "Câu đầu lấy kệ. Selectinload gom mã kệ để hỏi sách trong câu thứ hai.|The first query loads shelves. Selectinload groups their IDs for a second query.",
 "Bạn đọc từng quan hệ theo mặc định. Huệ phải đợi thêm một lượt cho mỗi kệ.|You rely on lazy loading. Hue waits for one more query per shelf.~Bạn đảo thứ tự vì nghĩ chỉ cần tổng. Báo cáo phải khớp mã kệ.|You reverse the order. Counts must match shelf IDs.",
 "Số truy vấn là phép kiểm tốt hơn thời gian trên máy cá nhân.|Query counts are more reliable than local timing."),
 q("Kệ bỏ trống|Empty shelf","Trí phát hiện kệ trống mất khỏi báo cáo. Nhân viên cần thấy số 0 để biết kệ còn chỗ.|Tri notices empty shelves missing from the report. Staff need zeros to see free space.",
 "GET /free trả 200 với danh sách mã kệ trống tăng dần.|GET /free returns 200 with ascending empty shelf IDs.~Dùng một truy vấn.|Use a single query.",
 models+`@app.get("/free")
def free():
    with Session(engine) as s:
        return list(s.scalars(select(Shelf.id).where(~Shelf.books.any()).order_by(Shelf.id)))
`,
 [get("/free",[3]),get("/free",[],'with engine.begin() as c: c.execute(text("INSERT INTO book VALUES (4,3)"))'),get("/free",[1,2,3],'with engine.begin() as c: c.execute(text("DELETE FROM book"))')],
 [["~Shelf.books.any()","Shelf.books.any()"],["order_by(Shelf.id)","order_by(Shelf.id.desc())"],["~Shelf.books.any()","Shelf.books.any()==False"]],
 "Kệ nào không có dòng con?|Which shelves lack children?~Kiểm sự tồn tại của sách.|Check for existence.",
 "Câu hỏi tìm kệ không có sách liên quan. Hàm trả mã theo thứ tự.|The query finds shelves with no related books. The handler returns ordered IDs.",
 "Bạn giữ điều kiện có sách. Trí sẽ đưa khách tới kệ đã đầy.|You check for books instead. Tri directs staff to occupied shelves.~Bạn sắp xếp ngược vì chỉ thử một dòng. Nhiều kệ cần thứ tự tăng.|You test one row only. Multiple shelves need ascending order.",
 "Hãy thử cả kho trống và kho đầy.|Try full and empty inventories.",{fix:true}),
]);
