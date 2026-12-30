import { lesson, db, init, get, post, error } from './_kit.mjs';

const base=init("CREATE TABLE items(name TEXT)");
const boxes=init("CREATE TABLE boxes(id INTEGER PRIMARY KEY,name TEXT)","INSERT INTO boxes VALUES (1,'Tea'),(2,'Salt')");
const cases=init("CREATE TABLE cases(id INTEGER PRIMARY KEY,name TEXT,cost INTEGER)","INSERT INTO cases VALUES (1,'Cup',50),(2,'Bell',30)");
const tags=init("CREATE TABLE tags(name TEXT UNIQUE)");
export default lesson('fa-4-1-sqlmodel-co-ban', '4.1 Tables and API models', [
  db("Sổ đàn|Instrument register",
    base+`memory=[]
@app.post("/add")
def add():
    memory.append("A")
    with engine.begin() as connection:
        connection.execute(text("INSERT INTO items VALUES ('A')"))
@app.get("/count")
def count():
    with engine.connect() as connection:
        return connection.scalar(text("SELECT count(*) FROM items"))
`,
    [["client.get('/count').json()",0],["client.get('/count').json()",1,"client.post('/add')"],["client.get('/count').json()",2,"client.post('/add')\nmemory.clear()\nclient.post('/add')"]],
    null),
  db("Mã hộp|Box labels",
    boxes+`
@app.get("/boxes/{box_id}")
def box(box_id:int):
    with Session(engine) as session:
        name=session.scalar(text("SELECT name FROM boxes WHERE id=:box_id"),{"box_id":box_id})
    if name is None:
        raise HTTPException(404,"missing")
    return {"name":name}
`,
    [get("/boxes/1",{name:"Tea"}),get("/boxes/2",{name:"Salt"}),error("GET /boxes/3",404,"missing")],
    [["id=:box_id","id=1"],["name is None","not box_id"],["return {\"name\":name}","return dict(name=name)"]]),
  db("Tủ trưng bày|Display cases",
    cases+`from pydantic import BaseModel
class Public(BaseModel):
    name:str

@app.get("/cases",response_model=list[Public])
def display():
    with Session(engine) as session:
        return session.execute(text("SELECT * FROM cases ORDER BY id")).mappings().all()
`,
    [get("/cases",[{name:"Cup"},{name:"Bell"}]),get("/cases",[{name:"Cup"},{name:"Bell"},{name:"Vase"}],`with engine.begin() as connection: connection.execute(text("INSERT INTO cases VALUES (3,'Vase',20)"))`),get("/cases",[],'with engine.begin() as connection: connection.execute(text("DELETE FROM cases"))')],
    [["list[Public]","list[dict]"],["ORDER BY id","ORDER BY id DESC"],["SELECT *","SELECT name"]]),
  db("Hai nhãn giống nhau|Duplicate tags",
    tags+`from sqlalchemy.exc import IntegrityError
@app.post("/tags/{name}")
def add(name:str):
    try:
        with engine.begin() as connection:
            connection.execute(text("INSERT INTO tags VALUES (:name)"),{"name":name})
    except IntegrityError as exc:
        raise HTTPException(409,"duplicate") from exc
    return {"name":name}
`,
    [post("/tags/T",{name:"T"}),error("POST /tags/T",409,"duplicate",'client.post("/tags/T")'),post("/tags/U",{name:"U"},'client.post("/tags/T")')],
    [["except IntegrityError as exc:","except ValueError as exc:"],["409","400"],["return {\"name\":name}","return dict(name=name)"]])
]);
