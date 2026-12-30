import { lesson, make, sql, get } from './_short.mjs';
const q=make('db');
const models=sql+`from sqlalchemy import ForeignKey, event, select, func, not_
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, selectinload
class Base(DeclarativeBase):pass
class Shelf(Base):
    __tablename__="shelf"
    id:Mapped[int]=mapped_column(primary_key=True)
    books:Mapped[list["Book"]]=relationship()
class Book(Base):
    __tablename__="book"
    id:Mapped[int]=mapped_column(primary_key=True)
    shelf_id:Mapped[int]=mapped_column(ForeignKey("shelf.id"))
Base.metadata.create_all(engine)
with engine.begin() as connection:
    connection.execute(text("INSERT INTO shelf VALUES (1), (2), (3)"))
    connection.execute(text("INSERT INTO book VALUES (1, 1), (2, 1), (3, 2)"))
log=[]
@event.listens_for(engine,"before_cursor_execute")
def count(connection,cursor,statement,parameters,context,executemany):
    if statement.startswith("SELECT"):log.append(statement)
`;
export default lesson('fa-4-3-quan-he', '4.3 Relationships', [
  q("Chuyến đi lấy sách|Shelf visits",
    models+`@app.get("/count")
def visits(n:int):
    log.clear()
    with Session(engine) as session:
        rows=session.scalars(select(Shelf).limit(n)).all()
        for shelf in rows:
            _ = len(shelf.books)
    return len(log)
`,
    [1,2,3].map(n=>["client.get('/count?n="+n+"').json()",n+1]),
    null,
    {sample:"GET /count?n=1"}),
  q("Số bản in|Print counts",
    models+`@app.get("/copies/{shelf_id}")
def copies(shelf_id:int):
    with Session(engine) as session:
        total=session.scalar(select(func.count()).select_from(Book).where(Book.shelf_id==shelf_id))
    return {"count":total}
`,
    [get("/copies/1",{count:2}),get("/copies/3",{count:0}),["[reply(client.get('/copies/2')),len(log)]",[[200,{count:1}],1]]],
    [["Book.shelf_id==shelf_id","Book.id==shelf_id"],[".where(Book.shelf_id==shelf_id)",""],["func.count()","func.count(Book.id)"]]),
  q("Sổ kiểm kê|Inventory sheet",
    models+`@app.get("/sheet")
def sheet():
    with Session(engine) as session:
        rows=session.scalars(select(Shelf).options(selectinload(Shelf.books)).order_by(Shelf.id))
        return [len(shelf.books) for shelf in rows]
`,
    [get("/sheet",[2,1,0]),["[reply(client.get('/sheet')),len(log)]",[[200,[2,1,0]],2]],get("/sheet",[2,1,0,1],'with engine.begin() as connection:\n    connection.execute(text("INSERT INTO shelf VALUES (4)"))\n    connection.execute(text("INSERT INTO book VALUES (4,4)"))')],
    [[".options(selectinload(Shelf.books))",""],[".order_by(Shelf.id)",".order_by(Shelf.id.desc())"],["len(shelf.books)","sum(1 for book in shelf.books)"]]),
  q("Kệ bỏ trống|Empty shelf",
    models+`@app.get("/free")
def free():
    with Session(engine) as session:
        return list(session.scalars(select(Shelf.id).where(~Shelf.books.any()).order_by(Shelf.id)))
`,
    [get("/free",[3]),get("/free",[],'with engine.begin() as connection: connection.execute(text("INSERT INTO book VALUES (4,3)"))'),get("/free",[1,2,3],'with engine.begin() as connection: connection.execute(text("DELETE FROM book"))')],
    [["~Shelf.books.any()","Shelf.books.any()"],["order_by(Shelf.id)","order_by(Shelf.id.desc())"],["~Shelf.books.any()","not_(Shelf.books.any())"]],
    {fix:true})
]);
