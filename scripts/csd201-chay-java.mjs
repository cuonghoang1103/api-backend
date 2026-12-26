// Biên dịch và chạy thật mọi khối Java của phần đọc bài cốt lõi CSD201 (content/academy/csd201/_java*.mjs),
// rồi ghi kết quả vào content/academy/csd201/_ketQuaJava.mjs.
//   node scripts/csd201-chay-java.mjs [--dir <thư mục làm việc>] [--kiem] [--chi <tiền tố khoá>]
// --kiem: chỉ so với kết quả đang lưu, không ghi (các khối đo thời gian không tính là khác). Cần javac/java trong PATH.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const lay = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const goc = new URL('../content/academy/csd201/', import.meta.url);
const dir = lay('--dir', path.join(os.tmpdir(), 'csd201-java')); const chi = lay('--chi', '');
const JAVA = Object.assign({}, ...await Promise.all(['_java1', '_java2'].filter((f) => fs.existsSync(new URL(`${f}.mjs`, goc))).map(async (f) => (await import(new URL(`${f}.mjs`, goc))).default)));
const tepKq = new URL('_ketQuaJava.mjs', goc);
const cu = fs.existsSync(tepKq) ? (await import(tepKq)).default : {};
const DO_GIO = /^(bigo\/do|hq\/do)$/; // khối đo thời gian: mỗi lần chạy một khác
const TEN_TEP = { 'caidat/saiten': 'Main' }; // bài cố ý đặt sai tên tệp

const chay = (lenh, args, cwd) => new Promise((xong) => {
  const p = spawn('nice', [lenh, ...args], { cwd }); let o = '';
  p.stdout.on('data', (d) => { o += d; }); p.stderr.on('data', (d) => { o += d; });
  const h = setTimeout(() => p.kill('SIGKILL'), 60000);
  p.on('close', (ma) => { clearTimeout(h); xong([ma, o.replace(/[ \t]+$/gm, '').replace(/\n+$/, '')]); });
});
// StackOverflowError in 1024 dòng giống hệt nhau: giữ 3 dòng, ghi rõ đã lược bao nhiêu.
const luoc = (o) => o.split('\n').reduce((a, l) => { const c = a[a.length - 1]; if (c && c[0] === l && l) c[1]++; else a.push([l, 1]); return a; }, [])
  .flatMap(([l, n]) => (n > 6 ? [l, l, l, `\t... (${n - 3} more identical lines)`] : Array(n).fill(l))).join('\n');
const mot = async (id) => {
  const src = JAVA[id].replace(/^\n/, '').replace(/\/\/ (.*?) \|\|\| (.*)$/gm, '// $1');
  const d = path.join(dir, id.replace('/', '-')); fs.mkdirSync(d, { recursive: true });
  const ten = TEN_TEP[id] || src.match(/public class (\w+)/)[1]; const vet = path.join(d, '.vet');
  const ma = createHash('sha1').update(src).digest('hex');
  if (fs.existsSync(vet) && fs.readFileSync(vet, 'utf8') === ma) return luoc(fs.readFileSync(path.join(d, 'out.txt'), 'utf8'));
  fs.writeFileSync(path.join(d, `${ten}.java`), src);
  let [m, o] = await chay('javac', ['--release', '8', '-Xlint:-options', '-encoding', 'UTF-8', `${ten}.java`], d);
  if (m === 0) [, o] = await chay('java', ['-Dstdout.encoding=UTF-8', ten], d);
  fs.writeFileSync(path.join(d, 'out.txt'), o); fs.writeFileSync(vet, ma);
  return luoc(o);
};
const ids = Object.keys(JAVA).filter((k) => k.startsWith(chi)); const moi = chi ? { ...cu } : {}; const hang = [...ids];
await Promise.all([0, 1, 2].map(async () => { for (let k; (k = hang.shift());) moi[k] = await mot(k); }));
const khac = ids.filter((k) => !DO_GIO.test(k) && moi[k] !== cu[k]);
console.log(`${ids.length} khối, ${khac.length} khác bản đang lưu`, khac.join(' '));
if (process.argv.includes('--kiem')) process.exitCode = khac.length ? 1 : 0;
else {
  const xep = Object.fromEntries(Object.keys(JAVA).filter((k) => moi[k] !== undefined).map((k) => [k, moi[k]]));
  fs.writeFileSync(tepKq, `// SINH TỰ ĐỘNG bởi scripts/csd201-chay-java.mjs: kết quả thật của javac --release 8 và java (OpenJDK 21.0.9). Đừng sửa tay.\nexport default ${JSON.stringify(xep, null, 1)};\n`);
}
