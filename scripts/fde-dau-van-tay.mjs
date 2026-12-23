/** Dấu vân tay của mọi thứ sinh ra _ma.mjs, _so.mjs và tệp zip của khoá FDE. lam-lai.sh ghi nó vào _dau.json sau khi chạy thật mọi chương trình;
 *  bộ kiểm nhanh trong `npm test` chỉ so dấu: ai sửa mã hay dữ liệu mà quên chạy lại thì đỏ ngay, không phải chạy 80 chương trình. */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const K = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/courses/forward-deployed-engineer');
const ZIP = path.resolve(K, '../../../frontend/public/tai-lieu/fde-co-trang-v1.zip');
const duyet = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.name === '__pycache__' || x.name === '.DS_Store' ? [] : x.isDirectory() ? duyet(`${d}/${x.name}`) : [`${d}/${x.name}`]));
const bam = (ds) => { const h = crypto.createHash('sha256'); for (const f of ds) h.update(path.relative(K, f)).update('\0').update(fs.readFileSync(f)).update('\0'); return h.digest('hex').slice(0, 32); };
export const DAU = `${K}/_dau.json`;
export const dau = () => ({ vao: bam(duyet(`${K}/_khach`).filter((f) => !/ghi_cau\.py$/.test(f)).sort()), ra: bam([`${K}/_ma.mjs`, `${K}/_so.mjs`, ZIP]) });

if (process.argv[1] === fileURLToPath(import.meta.url)) { fs.writeFileSync(DAU, `${JSON.stringify(dau(), null, 1)}\n`); console.log('đã ghi _dau.json'); }
