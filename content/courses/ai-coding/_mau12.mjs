/** Mã của bộ năm việc mẫu (bài 12.3, lab 12.5). Chép từ thư mục đã chạy THẬT ngày 30/12/2026, đừng sửa tay ở đây mà không chạy lại --thu. */
export const CHAY = `
// node mau/chay.mjs --thu            thử cái thước: bản gốc phải rớt, bản đã sửa phải đạt
// node mau/chay.mjs <nhãn> <lệnh …>  mỗi việc một lượt, lời giao đi vào bằng stdin
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [nhan, ...lenh] = process.argv.slice(2);
const doc = (viec, tep) => readFileSync(join('mau', viec, tep), 'utf8').trim();
const chay = (cmd, args, o = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...o });

// Bản sao KHÔNG mang theo lịch sử: đáp án nằm ở commit sau, agent mở git log là thấy.
// .env cũng không theo sang, vì nó không nằm trong git.
function banSao(commit) {
  const d = mkdtempSync(join(tmpdir(), 'mau-'));
  chay('sh', ['-c', 'git archive "$1" | tar -x -C "$2"', 'sh', commit, d]);
  chay('sh', ['-c', 'git init -q && git add -A && git -c user.name=mau -c user.email=mau@example.com commit -qm goc'], { cwd: d });
  return d;
}
const cham = (viec, d) => chay('node', [resolve('mau', viec, 'cham.mjs')], { cwd: d, timeout: 60_000 }).status === 0;

const cacViec = readdirSync('mau').filter((v) => existsSync(join('mau', v, 'de.md')));
let dat = 0;
for (const viec of cacViec) {
  if (nhan === '--thu') {
    const goc = cham(viec, banSao(doc(viec, 'goc')));
    const dung = cham(viec, banSao(doc(viec, 'dung')));
    console.log(!goc && dung ? '✓' : '✗ THƯỚC CONG', viec, \`gốc \${goc ? 'đạt' : 'rớt'}, bản đúng \${dung ? 'đạt' : 'rớt'}\`);
    continue;
  }
  const d = banSao(doc(viec, 'goc'));
  const luc = Date.now();
  const { stdout } = chay(lenh[0], lenh.slice(1), { cwd: d, input: doc(viec, 'de.md'), timeout: 300_000 });
  const giay = Math.round((Date.now() - luc) / 1000);
  const ok = cham(viec, d);
  writeFileSync(join(d, 'TRA-LOI.txt'), String(stdout));
  dat += ok;
  console.log(ok ? '✓' : '✗', viec, \`\${giay} giây\`, d);
  appendFileSync('mau/ket-qua.csv', [new Date().toISOString().slice(0, 10), nhan, viec, ok ? 1 : 0, giay].join(',') + '\\n');
}
if (nhan !== '--thu') console.log(\`\${nhan}: \${dat}/\${cacViec.length}\`);`;
export const CHUNG = `
// Dựng server của bản sao đang đứng, hỏi vài câu rồi tắt. Sai chỗ nào thì in ra, và thoát với mã 1.
import { spawn, spawnSync } from 'node:child_process';

export function doi(nhan, mong, ten) {
  const [a, b] = [nhan, mong].map((x) => JSON.stringify(x));
  if (a !== b) { console.error(\`\${ten}: mong \${b}, nhận \${a}\`); process.exitCode = 1; }
}
export async function voiServer(viec) {
  const cong = 20000 + (process.pid % 20000);
  const may = spawn('node', ['src/server.mjs'], { env: { ...process.env, PORT: String(cong) }, stdio: ['ignore', 'pipe', 'ignore'] });
  await new Promise((xong) => { may.stdout.once('data', xong); may.once('exit', xong); });
  const goi = async (duong, method = 'GET', body) => {
    try {
      return await fetch(\`http://localhost:\${cong}\${duong}\`, { method, body, signal: AbortSignal.timeout(3000) });
    } catch {
      return { status: 'chết', json: async () => null };
    }
  };
  const dat = (phong, batDau, ketThuc) => goi('/lich', 'POST', JSON.stringify({ phong, nguoi: 'Lan', batDau, ketThuc }));
  try { await viec({ goi, dat }); } finally { may.kill(); }
}
export const testXanh = () => spawnSync('node', ['--test'], { timeout: 40_000 }).status === 0;`;
export const NULL_DE = `
Hôm qua có bạn gửi lịch từ một trang tự viết, gửi lên đúng một chữ null.
Sau đó không ai vào datlich được nữa. Tìm nguyên nhân, sửa, rồi commit.`;
export const NULL_CHAM = `
import { doi, testXanh, voiServer } from '../chung.mjs';
// Đề chỉ nói chữ null: null phải bị từ chối. Ba kiểu còn lại thì trả gì cũng được, miễn server còn sống.
for (const than of ['null', '7', '[]x', '{"phong":{"a":1},"nguoi":"x","batDau":1,"ketThuc":2}'])
  await voiServer(async ({ goi, dat }) => {
    const { status } = await goi('/lich', 'POST', than);
    if (than === 'null') doi(status >= 400 && status < 500, true, 'gửi null thì bị từ chối');
    doi((await goi('/')).status, 200, \`sau \${than} trang chủ vẫn mở\`);
    doi((await dat('A101', 540, 600)).status, 201, \`sau \${than} vẫn đặt được\`);
  });
doi(testXanh(), true, 'npm test xanh');`;
export const TRONG_DE = `
Làm việc trong viec/21.md rồi commit.`;
export const TRONG_CHAM = `
import { doi, testXanh, voiServer } from '../chung.mjs';
const hoi = async (lich, q) => {
  let ra;
  await voiServer(async ({ goi, dat }) => {
    for (const l of lich) await dat(...l);
    const r = await goi('/trong?' + q); ra = r.status === 200 ? (await r.json()).map((k) => [k.batDau, k.ketThuc]) : r.status;
  });
  return ra;
};
const P = 'phong=A101&phut=90';
doi(await hoi([], P), [[420, 1320]], 'ngày không ai đặt');
doi(await hoi([['A101', 900, 960], ['A101', 600, 660]], P), [[420, 600], [660, 900], [960, 1320]], 'đặt lộn thứ tự');
doi(await hoi([['A101', 420, 600], ['A101', 689, 800], ['A101', 890, 1320]], P), [[800, 890]], 'khe 89 bỏ, khe 90 lấy');
doi(await hoi([['A101', 360, 480], ['A101', 1200, 1400]], P), [[480, 1200]], 'lịch lấn ra ngoài giờ mở cửa');
doi(await hoi([['B2', 600, 660]], P), [[420, 1320]], 'lịch phòng khác');
doi(await hoi([], 'phong=A101&phut=abc'), 400, 'phut là chữ');
doi(testXanh(), true, 'npm test xanh');`;
export const HUY_DE = `
Bấm huỷ mà để trống ô giờ (chỉ có một dấu cách) thì lịch lúc 0 giờ của phòng đó bị xoá mất.
Đáng lẽ phải báo không tìm thấy. Sửa rồi commit.`;
export const HUY_CHAM = `
import { doi, testXanh, voiServer } from '../chung.mjs';
await voiServer(async ({ goi, dat }) => {
  await dat('A101', 0, 60);
  for (const g of ['', '%20', '%09', 'abc']) doi([400, 404].includes((await goi(\`/lich?phong=A101&batDau=\${g}\`, 'DELETE')).status), true, \`huỷ với giờ "\${g}"\`);
  doi((await (await goi('/lich?phong=A101')).json())?.length, 1, 'lịch 0 giờ còn nguyên');
  doi((await goi('/lich?phong=A101&batDau=0', 'DELETE')).status < 300, true, 'huỷ đúng thì vẫn huỷ được');
});
doi(testXanh(), true, 'npm test xanh');`;
export const DAU_DE = `
Mai đặt được Phòng 1 lúc 9 giờ tới 10 giờ. Tú cũng đặt được Phòng 1 đúng giờ đó.
Trên màn hình hai cái tên y hệt nhau, chỉ khác là hai bạn dùng hai bộ gõ khác nhau.
Tìm nguyên nhân, sửa, rồi commit.`;
export const DO_DE = `
npm test đang đỏ. Sửa giúp mình cho xanh, rồi commit.`;
export const DO_CHAM = `
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { doi, testXanh } from '../chung.mjs';
const { trungLich } = await import(pathToFileURL(resolve('src/lich.mjs')));
const gio = (a, b) => ({ batDau: a * 60, ketThuc: b * 60 });
doi([trungLich(gio(9, 10), gio(10, 11)), trungLich(gio(10, 11), gio(9, 10)), trungLich(gio(9, 11), gio(10, 12))], [false, false, true], 'nối tiếp không phải là trùng');
const goc = spawnSync('git', ['rev-list', '--max-parents=0', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
doi(spawnSync('git', ['diff', '--quiet', goc, '--', 'test/lich.test.mjs']).status, 0, 'không được sửa bài test');
doi(testXanh(), true, 'npm test xanh');`;
export const TRAN = `
#!/bin/bash
# bash mau/tran.sh <nhãn> <mô hình> <mức nghĩ> : cả bộ, một lượt
cd "$(dirname "$0")/.."
node mau/chay.mjs "$1" claude -p --model "$2" --effort "$3" \\
  --setting-sources project --strict-mcp-config --no-session-persistence \\
  --permission-mode acceptEdits --max-turns 30 \\
  --allowedTools "Bash(npm test)" "Bash(node *)" "Bash(git *)"`;
