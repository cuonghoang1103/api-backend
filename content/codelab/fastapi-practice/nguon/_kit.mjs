import { task, read, app } from './_more.mjs';
export { app, lesson } from './_more.mjs';

// Tách các ý bằng dấu ~. Viết mỗi cặp câu Việt | Anh.
const split = s => s.split('~');
const two = s => s.split('|');
const both = (a,b) => two(a).map((x,i)=>x+' '+two(b)[i]).join('|');
const setting = {
  db: 'Bài này dùng SQLite và SQLAlchemy đồng bộ. PostgreSQL có khóa dòng và nhiều phiên ghi đồng thời, còn SQLite tuần tự hóa việc ghi.|This lab uses SQLite and sync SQLAlchemy. PostgreSQL supports row locks and concurrent writers, while SQLite serializes writes.',
  auth: 'Bài dùng thẻ giả trong bộ nhớ. Khi triển khai, dùng pwdlib với Argon2id cho mật khẩu và PyJWT cho JWT có chữ ký.|The lab uses in-memory fixtures. In production use pwdlib with Argon2id for passwords and PyJWT for signed JWTs.',
  job: 'Đồng hồ giả chỉ tiến khi có việc chờ. Khi triển khai, hãy kiểm cả việc khởi động lại tiến trình.|The simulated clock advances on waits. In production, test process restarts too.',
  stream: 'Máy chấm nhận từng mẩu trên đồng hồ giả. Khi triển khai, hãy đo lại qua proxy vì nó có thể gom dữ liệu.|The grader reads chunks on a simulated clock. Check the real proxy for buffering in deployment.',
};
export function kit(kind) {
  return function exercise(name, story, req, source, cases, changes, hints, explanation, options={}) {
    const [flow, risk, tip, err1, err2] = split(explanation);
    const [first,second] = split(hints);
    const rules=split(req);
    const code=app+source;
    const opts={...options,db:kind==='db'};
    const why=[flow,risk,both(tip,setting[kind]),err1,err2];
    if (!changes) return read(name,story,rules,code,cases,[first,second],why,opts);
    return task(name,story,rules,code,cases,changes,[first,second],why,opts);
  };
}
export const db = kit('db');
export const auth = kit('auth');
export const job = kit('job');
export const stream = kit('stream');
export const sql = `from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
# TestClient thật chạy def ở luồng khác. Bài dùng chung một kết nối RAM.
engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
`;
export const init = (ddl,seed='') => sql + `with engine.begin() as conn:
    conn.execute(text("${ddl}"))
` + (seed ? `    conn.execute(text("${seed}"))\n` : '');
export const get = (url,body,setup='')=>['GET '+url,[200,body],setup];
export const post = (url,body,setup='')=>['POST '+url,[200,body],setup];
export const error = (call,status,detail,setup='')=>[call,[status,{detail}],setup];
export const groups = (a,b,c)=>[['Read / Đọc',30,a],['Write / Ghi',35,b],['Failures / Lỗi',35,c]];
