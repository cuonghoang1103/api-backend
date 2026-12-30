import { task } from './_more.mjs';
export { app, lesson } from './_more.mjs';

export function kit(kind) {
  return (name, code, cases, changes, opts = {}) =>
    task(name, code, cases, changes, { ...opts, db: kind === 'db' });
}
export const db = kit('db');
export const sql = `from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
# TestClient thật chạy def ở luồng khác. Bài dùng chung một kết nối RAM.
engine = create_engine("sqlite://", poolclass=StaticPool, connect_args={"check_same_thread": False})
`;
export const init = (ddl, seed = '') => {
  const columns = ddl.replace(/, */g, ', ');
  const definition = columns.length > 70
    ? '"""' + columns.replaceAll(', ', ',\n    ') + '"""'
    : '"' + columns + '"';
  const rows = seed.replace(' VALUES ', ' VALUES\n    ')
    .replace(/, */g, ', ').replaceAll('), (', '),\n    (');
  return sql + `with engine.begin() as connection:
    connection.execute(text(${definition}))
` + (seed ? `    connection.execute(text("""${rows}"""))\n` : '');
};
export const get = (url,body,setup='')=>['GET '+url,[200,body],setup];
export const post = (url,body,setup='')=>['POST '+url,[200,body],setup];
export const error = (call,status,detail,setup='')=>[call,[status,{detail}],setup];
export const groups = (a,b,c)=>[['Read / Đọc',30,a],['Write / Ghi',35,b],['Failures / Lỗi',35,c]];
