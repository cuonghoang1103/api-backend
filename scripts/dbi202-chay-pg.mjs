// Chạy lại mọi khối PostgreSQL viết tay của DBI202 rồi ghi kết quả vào content/academy/dbi202/_ketQuaPg.mjs.
//   node scripts/dbi202-chay-pg.mjs --port 5522 [--bin /opt/homebrew/opt/postgresql@18/bin] [--kiem]
// --kiem: chỉ so với kết quả đang lưu, không ghi. Dùng cụm Postgres TẠM (initdb riêng), từ chối cổng 5432.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const lay = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const port = lay('--port'); const bin = lay('--bin', '/opt/homebrew/opt/postgresql@18/bin');
if (!port || port === '5432') throw new Error('cần --port của một cụm Postgres tạm (không phải 5432)');
const tep = new URL('../content/academy/dbi202/_ketQuaPg.mjs', import.meta.url);
globalThis.__PG_GHI = [];
const cu = (await import(tep)).default;
for (const f of ['coBan', 'songSong', 'sangPostgres']) await import(new URL(`../content/academy/dbi202/${f}.mjs`, import.meta.url));
const psql = (db, src) => {
  const r = spawnSync('/bin/sh', ['-c', `"${bin}/psql" -X -h 127.0.0.1 -p ${port} -U postgres -d ${db} -f - 2>&1`], { input: src, encoding: 'utf8', env: { ...process.env, LC_ALL: 'en_US.UTF-8', PGTZ: 'Asia/Ho_Chi_Minh', PAGER: '' } });
  return r.stdout.replace(/^psql:<stdin>:\d+: /gm, '').replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '');
};
const moi = Object.fromEntries(Object.entries(cu).filter(([k]) => k.startsWith('tay/')));
const da = new Set();
for (const [id, src] of globalThis.__PG_GHI) {
  if (moi[id] !== undefined) throw new Error(`trùng id ${id}`);
  const db = `dbi_${id.split('/')[0].replace(/\W/g, '_')}`;
  if (!da.has(db)) { da.add(db); psql('postgres', `DROP DATABASE IF EXISTS ${db};`); psql('postgres', `CREATE DATABASE ${db};`); }
  moi[id] = psql(db, src);
}
// giờ và thời gian chạy đổi mỗi lần: không tính là khác
const chuan = (x) => String(x).replace(/\d{4}-\d\d-\d\d \d\d:\d\d:\d\d(\.\d+)?(\+\d\d)?/g, 'GIỜ').replace(/\d+\.\d+ ms/g, 'MS');
const khac = Object.keys(moi).filter((k) => chuan(moi[k]) !== chuan(cu[k]));
console.log(`${Object.keys(moi).length} khối, ${khac.length} khác bản đang lưu`, khac.join(' '));
if (!process.argv.includes('--kiem')) fs.writeFileSync(tep, `// SINH TỰ ĐỘNG bởi scripts/dbi202-chay-pg.mjs: kết quả thật của psql (PostgreSQL 18.4). Khoá "tay/…" chép tay từ phiên thật.\nexport default ${JSON.stringify(moi, null, 1)};\n`);
