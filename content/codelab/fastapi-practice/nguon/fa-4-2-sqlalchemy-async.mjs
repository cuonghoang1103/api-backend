import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE books(id INTEGER PRIMARY KEY,title TEXT)","INSERT INTO books VALUES (1,'Sun'),(2,'Rain'),(3,'Sea')");
export default lesson('fa-4-2-sqlalchemy-async', '4.2 Sessions and queries', [
  q("Lượt ghi thử|Trial insert",
    base+`@app.post("/trial")
def trial(save:bool=False):
    with Session(engine) as session:
        session.execute(text("INSERT INTO books VALUES (4,'Sky')"))
        if save:session.commit()
@app.get("/count")
def count():
    with Session(engine) as session:return session.scalar(text("SELECT count(*) FROM books"))
`,
    [["client.get('/count').json()",3],["client.get('/count').json()",3,"client.post('/trial')"],["client.get('/count').json()",4,"client.post('/trial?save=true')"]],
    null,
    {sample:"GET /count"}),
  q("Thẻ đọc|Reading cards",
    base+`@app.get("/read/{book_id}")
def read(book_id:int):
    with Session(engine) as session:
        title=session.scalar(text("SELECT title FROM books WHERE id=:book_id"),{"book_id":book_id})
    if title is None:raise HTTPException(404,"missing")
    return {"title":title}
`,
    [get("/read/2",{title:"Rain"}),get("/read/3",{title:"Sea"}),error("GET /read/5",404,"missing")],
    [["id=:book_id","id=2"],["title is None","not book_id"],["return {\"title\":title}","return dict(title=title)"]]),
  q("Trang tiếp theo|Next page",
    base+`@app.get("/books")
def books(after:int=0):
    with Session(engine) as session:
        return list(session.scalars(text("SELECT id FROM books WHERE id>:after ORDER BY id LIMIT 2"),{"after":after}))
`,
    [get("/books",[1,2]),get("/books?after=2",[3],'with engine.begin() as connection: connection.execute(text("DELETE FROM books WHERE id=1"))'),get("/books?after=3",[])],
    [["id>:after","id>=:after"],["LIMIT 2","LIMIT 3"],["ORDER BY id","ORDER BY id ASC"]]),
  q("Sổ mượn|Loan ledger",
    base+`from sqlalchemy.exc import IntegrityError
@app.post("/books/{book_id}")
def add(book_id:int):
    with Session(engine) as session:
        try:
            session.execute(text("INSERT INTO books VALUES (:book_id,'New')"),{"book_id":book_id})
            session.commit()
        except IntegrityError as exc:
            session.rollback()
            raise HTTPException(409,"duplicate") from exc
    return {"id":book_id}
@app.get("/total")
def total():
    with Session(engine) as session:return session.scalar(text("SELECT count(*) FROM books"))
`,
    [post("/books/4",{id:4}),get("/total",4,'client.post("/books/4")'),error("POST /books/1",409,"duplicate"),get("/total",3,'client.post("/books/1")')],
    [["session.commit()","pass"],["409","500"],["return {\"id\":book_id}","return dict(id=book_id)"]],
    {fix:true})
]);
