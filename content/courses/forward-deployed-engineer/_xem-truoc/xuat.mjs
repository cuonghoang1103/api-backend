/** Ghi content/lesson-preview/forward-deployed-engineer.json từ c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12. Con số viết {{ten}} như trong bài. Chạy lại sau mỗi lần dữ liệu đổi:
 *    node content/courses/forward-deployed-engineer/_xem-truoc/xuat.mjs && node scripts/xep-dap-an.mjs forward-deployed-engineer && node scripts/kiem-giao-trinh.mjs forward-deployed-engineer */
import fs from 'node:fs';
import a from './c0.mjs';
import b from './c1.mjs';
import c from './c2.mjs';
import d from './c3.mjs';
import e from './c4.mjs';
import f from './c5.mjs';
import g from './c6.mjs';
import i from './c7.mjs';
import j from './c8.mjs';
import k9 from './c9.mjs';
import k10 from './c10.mjs';
import k11 from './c11.mjs';
import k12 from './c12.mjs';
import { thaySo } from '../_chung.mjs';
import { SO } from '../_so.mjs';

// dichTu: khoá là dòng EN, giá trị là dòng gốc VI trong bài, nên con số viết kiểu VI
const thay = (o, en) => en === 'vi' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [thaySo(k, true), thaySo(v, false)])) : (typeof o === 'string' ? (/^#\w+$/.test(o) ? SO[o.slice(1)] : thaySo(o, en)) : Array.isArray(o) ? o.map((x) => thay(x, en)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [thaySo(k, en), thay(v, k === 'dichTu' ? 'vi' : en)])) : o);
const bai = Object.fromEntries(Object.entries({ ...a, ...b, ...c, ...d, ...e, ...f, ...g, ...i, ...j, ...k9, ...k10, ...k11, ...k12 }).map(([k, v]) => [k, { ...v, vi: thay(v.vi, false), en: thay(v.en, true) }]));
fs.writeFileSync(new URL('../../../lesson-preview/forward-deployed-engineer.json', import.meta.url), JSON.stringify({ khoa: 'forward-deployed-engineer', bai }, null, 1) + '\n');
for (const [k, v] of Object.entries(bai)) for (const n of ['vi', 'en']) v[n].cauHoi3.forEach((q, i) => { const L = q.dapAn.map((x) => x.length); const m = Math.max(...L.filter((_, j) => j !== q.dung)); if (L[q.dung] - m > 4) console.log('đáp án đúng dài quá:', k, n, i + 1, L[q.dung], m); });
console.log(Object.keys(bai).length, 'bài');
