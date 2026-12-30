import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE badges(id INTEGER PRIMARY KEY, old TEXT)","INSERT INTO badges VALUES (1,'Mai'),(2,'Lan')");
const route=`@app.post("/upgrade")
def upgrade():
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE badges RENAME COLUMN old TO name"))
@app.get("/names")
def names():
    with engine.connect() as connection:
        return [list(row)[1] for row in connection.execute(text("SELECT * FROM badges ORDER BY id"))]
`;
const test=[get("/names",["Mai","Lan"]),get("/names",["Mai","Lan"],"client.post('/upgrade')"),get("/names",["Mai","Lan","An"],"with engine.begin() as connection: connection.execute(text(\"INSERT INTO badges VALUES (3,'An')\"))\nclient.post('/upgrade')")];
export default lesson('fa-4-4-alembic', '4.4 Migrations', [
  q("Cột tên bị mất|Lost names",
    base+route.replace("RENAME COLUMN old TO name",'DROP COLUMN old"))\n        connection.execute(text("ALTER TABLE badges ADD COLUMN name TEXT'),
    [["client.get('/names').json()",["Mai","Lan"]],["client.get('/names').json()",[null,null],"client.post('/upgrade')"],["client.get('/names').json()",[null,null,null],test[2][2]]],
    null,
    {sample:"GET /names"}),
  q("Thẻ hội viên|Member cards",
    base+route,
    [...test,["client.post('/upgrade').status_code",200]],
    [["RENAME COLUMN old TO name","DROP COLUMN old"],["ORDER BY id","ORDER BY id DESC"],["RENAME COLUMN old","RENAME old"]]),
  q("Thẻ chưa xếp nhóm|New badge group",
    base+`@app.get("/teams")
def teams():
    with engine.connect() as connection:
        return list(connection.scalars(text("SELECT team FROM badges ORDER BY id")))
@app.post("/group")
def group():
    with engine.begin() as connection:
        connection.execute(text("ALTER TABLE badges ADD COLUMN team TEXT NOT NULL DEFAULT 'guest'"))
    return teams()
`,
    [post("/group",["guest","guest"]),get("/teams",["guest","guest","guest"],"client.post('/group')\nwith engine.begin() as connection: connection.execute(text(\"INSERT INTO badges(id,old) VALUES (3,'Ly')\"))"),["client.post('/group').status_code",200]],
    [[" DEFAULT 'guest'",""],["'guest'","'staff'"],["TEXT NOT NULL DEFAULT 'guest'","TEXT DEFAULT 'guest' NOT NULL"]]),
  q("Hai lần nâng cấp|Repeat upgrade",
    base+`@app.post("/update")
def update():
    with engine.begin() as connection:
        columns=list(connection.execute(text("PRAGMA table_info(badges)")))
        if "tag" not in [column[1] for column in columns]:
            connection.execute(text("ALTER TABLE badges ADD COLUMN tag TEXT DEFAULT 'A'"))
        return len(list(connection.execute(text("PRAGMA table_info(badges)"))))
`,
    [post("/update",3),post("/update",3,'client.post("/update")'),post("/update",3,'client.post("/update")\nclient.post("/update")')],
    [["if \"tag\" not in [column[1] for column in columns]:","if True:"],["return len(list","return 1+len(list"],["[column[1] for column in columns]","{column[1] for column in columns}"]],
    {fix:true})
]);
