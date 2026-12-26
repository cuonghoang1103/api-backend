// Biên dịch + chạy mọi khối C viết tay của PRF192 (content/academy/prf192/docThem-*.mjs), ghi kết quả thật vào _ketQuaC.mjs.
//   node scripts/prf192-chay-c.mjs --out <thư mục tạm> [--kiem]     (--kiem: chỉ so với bản đang lưu, không ghi)
// Bài về con trỏ, mảng, chuỗi, tệp, bộ nhớ (6, 8, 9, 10, n…, ws3–5): khối "run" biên dịch thêm -fsanitize=address,undefined (o.tran = bỏ).
// Khối "run" phải biên dịch KHÔNG cảnh báo và thoát mã 0; khối "err" phải có lời của trình biên dịch.
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[process.argv.indexOf('--out') + 1];
if (!process.argv.includes('--out') || !out) throw new Error('cần --out <thư mục tạm>');
const kiem = process.argv.includes('--kiem');
const goc = path.resolve(import.meta.dirname, '..'); const nd = path.join(goc, 'content/academy/prf192');
const tep = path.join(nd, '_ketQuaC.mjs');
globalThis.__C_GHI = [];
const cu = (await import(tep)).default;
for (const f of fs.readdirSync(nd).filter((x) => /^docThem-.*\.mjs$/.test(x)).sort()) await import(path.join(nd, f));
const goi = (cmd, a, cwd) => new Promise((ok) => {
  const p = spawn('nice', ['-n', '10', cmd, ...a], { cwd, env: { ...process.env, LC_ALL: 'en_US.UTF-8' } }); let s = '';
  p.stdout.on('data', (d) => { s += d; }); p.stderr.on('data', (d) => { s += d; }); p.on('close', (ma) => ok({ s, ma }));
});
const chay = async (cmd, cwd, o) => JSON.parse((await goi('python3', ['-I', path.join(goc, 'scripts/prf192-tty.py'), JSON.stringify({ cmd, cwd, nhap: o.nhap, dong: o.dong })], cwd)).s);
const sach = (s) => s.replace(/[ \t]+$/gm, '').replace(/^\n+|\n+$/g, '');
const loiSan = /ERROR: AddressSanitizer|^(READ|WRITE) of size|runtime error|^SUMMARY|is located|allocated by|freed by|#\d+ 0x\w+ in \w+ main\.c:\d+/;
const loi = []; const moi = {}; const dem = path.join(out, '_dem'); fs.mkdirSync(dem, { recursive: true });
async function mot({ id, kieu, src, files, cmds, o }) {
  if (moi[id] !== undefined) throw new Error(`trùng id ${id}`); moi[id] = '';
  const dau = crypto.createHash('sha1').update(JSON.stringify([kieu, src, files, cmds, o, 4])).digest('hex'); const kho = path.join(dem, `${dau}.json`);
  if (fs.existsSync(kho) && !kiem) { Object.assign(moi, JSON.parse(fs.readFileSync(kho, 'utf8'))); return; }
  const d = path.join(out, id.replace(/\W/g, '_')); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
  const kq = {}; const bao = (m) => loi.push(`${id}: ${m}`);
  const them = (r) => sach(r.ra) + (r.ma < 0 ? `\n⟪sig ${-r.ma} ${r.ten}⟫` : r.ma ? `\n⟪exit ${r.ma}⟫` : '');
  if (kieu === 'sh') {
    for (const [k, v] of Object.entries(files)) fs.writeFileSync(path.join(d, k), `${v}\n`);
    let s = '';
    for (const c of cmds) { const r = await goi('sh', ['-c', c], d); s += `$ ${c}\n${r.s ? `${sach(r.s).replace(/\/(private\/)?var\/folders\/\S*?\/T\//g, '…/T/')}\n` : ''}`; if (r.ma && !o.hong) bao(`lệnh "${c}" thoát ${r.ma}: ${r.s}`); }
    kq[id] = s.trimEnd();
  } else {
    fs.writeFileSync(path.join(d, 'main.c'), `${src}\n`); for (const [k, v] of Object.entries(o.tep ?? {})) fs.writeFileSync(path.join(d, k), v);
    const b = await goi('clang', ['-std=c11', '-Wall', '-Wextra', ...(kieu === 'san' || (kieu === 'run' && /^(6|8|9|10|n|ws[345])/.test(id) && !o.tran) ? ['-g', '-fsanitize=address,undefined'] : []), ...(o.co ?? []), 'main.c', '-o', 'app'], d);
    if (kieu === 'err') { if (!b.s) bao('trình biên dịch không báo gì'); kq[id] = sach(b.s); } else if (b.s) { if (o.canh) kq[id] = ''; else bao(`có lời báo:\n${b.s}`); }
    if (kieu !== 'err' || o.chay) {
      if (b.ma) bao(`không biên dịch được:\n${b.s}`);
      else {
        const r = await chay(['./app'], d, o); if (r.con) bao(`còn ${r.con} dòng nhập chưa đọc`); if (r.ma && !o.hong && kieu !== 'san') bao(`thoát ${r.ma}: ${r.ra}`);
        let s = them(r);
        if (kieu === 'san' && r.ma) { // giữ chữ chương trình in ra + các dòng chính của báo cáo
          const [truoc, ...sau] = r.ra.split(/^=+$/m); const thay = new Set();
          s = sach(truoc) + (sau.length ? '\n' : '') + sau.join('\n').split('\n').filter((l) => loiSan.test(l)).filter((l) => { const k = l.replace(/0x\w+/g, '').replace(/#\d+/, '#'); if (thay.has(k)) return false; thay.add(k); return true; }).join('\n'); s = sach(s);
        }
        kq[kieu === 'err' ? `${id}#chay` : id] = s;
      }
    }
  }
  Object.assign(moi, kq); if (!loi.some((l) => l.startsWith(`${id}:`))) fs.writeFileSync(kho, JSON.stringify(kq));
}
const hang = [...globalThis.__C_GHI]; const thu = hang.map((h) => h.id);
await Promise.all([1, 2, 3, 4].map(async () => { while (hang.length) await mot(hang.shift()); }));
const xep = Object.fromEntries(thu.flatMap((i) => [i, `${i}#chay`]).filter((i) => moi[i] !== undefined).map((i) => [i, moi[i]]));
const chuan = (s) => String(s).replace(/0x[0-9a-f]+/g, '0x').replace(/==\d+==/g, '==').replace(/-[0-9a-f]{6}\.o/g, '.o').replace(/\d+ leaks for \d+/g, 'leaks').replace(/\d+\.\d+ (ms|s)\b/g, 'T');
const doi = Object.keys(xep).filter((k) => chuan(xep[k]) !== chuan(cu[k]));
console.log(`${thu.length} khối · ${doi.length} khác bản đang lưu${kiem ? `: ${doi.join(' ')}` : ''}`);
if (loi.length) { console.error(`LỖI ${loi.length}:\n${loi.join('\n---\n')}`); process.exitCode = 1; }
if (!kiem) fs.writeFileSync(tep, `// SINH TỰ ĐỘNG bởi scripts/prf192-chay-c.mjs: kết quả thật (Apple clang 21.0.0, macOS arm64). Không sửa tay.\nexport default ${JSON.stringify(xep, null, 1)};\n`);
