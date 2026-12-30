import { lesson, make, init, get, post, error } from './_short.mjs';
const q=make('db');
const base=init("CREATE TABLE seats(id INTEGER PRIMARY KEY, free INTEGER CHECK(free >= 0), version INTEGER)","INSERT INTO seats VALUES (1,1,1),(2,2,1)");
const code=`@app.post("/book/{seat_id}")
def book(seat_id:int,version:int):
    with engine.begin() as connection:
        result=connection.execute(text("UPDATE seats SET free = free - 1, version = version + 1 "
             "WHERE id = :seat_id AND version = :version AND free > 0"),{"seat_id":seat_id,"version":version})
        if result.rowcount!=1:raise HTTPException(409,"conflict")
    return {"version":version+1}
`;
const tests=[post("/book/1?version=1",{version:2}),error("POST /book/1?version=1",409,"conflict",'client.post("/book/1?version=1")'),error("POST /book/2?version=1",409,"conflict",'client.post("/book/2?version=1")'),post("/book/2?version=2",{version:3},'client.post("/book/2?version=1")')];
const first=`@app.post("/take/{seat_id}")
def take(seat_id:int):
    with engine.begin() as connection:
        result=connection.execute(text("UPDATE seats SET free = free - 1 WHERE id = :seat_id AND free > 0"),{"seat_id":seat_id})
        if result.rowcount!=1:raise HTTPException(409,"full")
    return {"taken":True}
`;
export default lesson('fa-4-5-hai-nguoi-cung-bam', '4.5 Conditional writes', [
  q("Chỗ cuối|Last seat",
    base+first,
    [["client.post('/take/1').status_code",200],["client.post('/take/1').status_code",409,"client.post('/take/1')"],["client.post('/take/3').status_code",409]],
    null,
    {sample:"POST /take/1"}),
  q("Vé lên đài|Tower admission",
    base+first,
    [post("/take/1",{taken:true}),error("POST /take/1",409,"full",'client.post("/take/1")'),post("/take/2",{taken:true},'client.post("/take/2")'),error("POST /take/3",409,"full")],
    [["AND free > 0","AND free >= 0"],["result.rowcount!=1","False"],["result.rowcount!=1","not result.rowcount"]]),
  q("Phiếu đặt trước|Reservation version",
    base+code,
    tests,
    [["AND version = :version",""],["version = version + 1","version = version"],["result.rowcount!=1","result.rowcount==0"]]),
  q("Hai nút bấm|Two buttons",
    base+code,
    [...tests,["[r.status_code for r in client.together(('POST','/book/2?version=1'),('POST','/book/2?version=1'))]",[200,409]]],
    [["result.rowcount!=1","False"],["AND version = :version",""],["result.rowcount!=1","not result.rowcount"]],
    {fix:true})
]);
