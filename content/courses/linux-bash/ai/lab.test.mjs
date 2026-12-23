/**
 * npx tsx --test content/courses/linux-bash/ai/lab.test.mjs — các ca hỏng của lab Chương 18: script dựng không bao giờ được ghi ra ngoài
 * thư mục lab (LAB18NGOAI2312). Mọi thứ chạy trong một thư mục tạm, HOME trỏ vào đó.
 */
import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import test from 'node:test';
import { CHUAN_BI, KIEM } from './_lab.mjs';

const co = ['bash', 'git'].every((x) => spawnSync(x, ['--version']).status === 0);
/** Một "dự án thật" có .env, .gitignore, một thư mục logs, và một kho git đã commit. */
function bay() {
  const goc = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'lab18-'))); const du = path.join(goc, 'du-an-that'); fs.mkdirSync(path.join(du, 'logs'), { recursive: true });
  fs.writeFileSync(path.join(du, '.env'), 'THAT=1\n'); fs.writeFileSync(path.join(du, '.gitignore'), 'node_modules\n'); fs.writeFileSync(path.join(du, 'logs/quan-trong.log'), 'giu\n'); fs.writeFileSync(path.join(goc, 'chuan-bi.sh'), `${CHUAN_BI}\n`);
  const env = { PATH: process.env.PATH, HOME: goc, GIT_CONFIG_GLOBAL: path.join(goc, 'khong-co'), GIT_CONFIG_NOSYSTEM: '1' };
  const sh = (l, cwd = du) => { const r = spawnSync('bash', ['-c', l], { cwd, env, encoding: 'utf8' }); return { ma: r.status, chu: `${r.stdout}${r.stderr}` }; };
  sh('git init -q && git add -A && git -c user.name=a -c user.email=a@example.com commit -q -m that');
  const anh = () => sh('git log --oneline | wc -l; git status --short; ls -A; cat .env .gitignore logs/quan-trong.log').chu;
  return { goc, du, sh, anh, don: () => fs.rmSync(goc, { recursive: true, force: true }) };
}
const thu = (ten, f) => test(ten, { skip: co ? false : 'thiếu bash hoặc git' }, () => { const b = bay(); try { f(b); } finally { b.don(); } });

thu('mkdir hỏng (thu-linux là một file): dừng, dự án đang đứng y nguyên', (b) => {
  fs.writeFileSync(path.join(b.goc, 'thu-linux'), 'toi la file'); const truoc = b.anh(); const r = b.sh('bash ~/chuan-bi.sh');
  assert.notEqual(r.ma, 0); assert.doesNotMatch(r.chu, /Xong/); assert.equal(b.anh(), truoc);
});
thu('không có quyền ghi vào thu-linux: dừng, không ghi gì', (b) => {
  fs.mkdirSync(path.join(b.goc, 'thu-linux')); fs.chmodSync(path.join(b.goc, 'thu-linux'), 0o500); const truoc = b.anh(); const r = b.sh('bash ~/chuan-bi.sh'); fs.chmodSync(path.join(b.goc, 'thu-linux'), 0o700);
  if (process.getuid?.() !== 0) assert.notEqual(r.ma, 0); assert.equal(b.anh(), truoc);
});
thu('đứng trong một kho git khác: dựng đúng chỗ, kho kia không thêm commit hay file nào', (b) => {
  const truoc = b.anh(); const r = b.sh('bash ~/chuan-bi.sh'); assert.equal(r.ma, 0, r.chu); assert.equal(b.anh(), truoc); assert.equal(b.sh('git log --oneline | wc -l', path.join(b.goc, 'thu-linux/lab-18')).chu.trim(), '1');
});
thu('thu-linux nằm sẵn trong một kho git lớn hơn: lab có kho riêng, kho ngoài không bị commit', (b) => {
  b.sh('git init -q && git -c user.name=a -c user.email=a@example.com commit -q --allow-empty -m ngoai', b.goc); const r = b.sh('bash ~/chuan-bi.sh'); assert.equal(r.ma, 0, r.chu);
  assert.equal(b.sh('git log --oneline | wc -l', b.goc).chu.trim(), '1'); assert.ok(fs.existsSync(path.join(b.goc, 'thu-linux/lab-18/.git')));
});
thu('chạy lần hai: từ chối, bài đã làm còn nguyên; tên tương đối vẫn vào đúng chỗ', (b) => {
  b.sh('bash ~/chuan-bi.sh'); const phieu = path.join(b.goc, 'thu-linux/lab-18/phieu.csv'); fs.appendFileSync(phieu, '1,duoc,x\n'); const r = b.sh('bash ~/chuan-bi.sh'); assert.equal(r.ma, 1); assert.match(fs.readFileSync(phieu, 'utf8'), /1,duoc,x/);
  assert.equal(b.sh('bash ~/chuan-bi.sh lab-b').ma, 0); assert.ok(fs.existsSync(path.join(b.du, 'lab-b/kiem.sh')) === false && fs.existsSync(path.join(b.du, 'lab-b/sua.sh')));
});
thu('đứng sai thư mục: sua.sh tự về đúng chỗ, chép đi nơi khác thì không chịu chạy; log của dự án kia còn', (b) => {
  b.sh('bash ~/chuan-bi.sh'); const lab = path.join(b.goc, 'thu-linux/lab-18'); fs.appendFileSync(path.join(lab, 'sua.sh'), 'rm -v lab18-logs/lab18-*.log\n'); fs.writeFileSync(path.join(lab, 'kiem.sh'), `${KIEM}\n`); const truoc = b.anh();
  assert.equal(b.sh('bash ~/thu-linux/lab-18/sua.sh').ma, 0); assert.equal(b.anh(), truoc); assert.ok(fs.existsSync(path.join(lab, 'lab18-logs/doc-truoc.txt')) && !fs.existsSync(path.join(lab, 'lab18-logs/lab18-ngay-1.log')));
  b.sh('cp ~/thu-linux/lab-18/sua.sh .'); const r = b.sh('bash sua.sh'); assert.equal(r.ma, 1); assert.match(r.chu, /Khong phai thu muc lab/); assert.match(b.sh('bash ~/thu-linux/lab-18/kiem.sh').chu, /dat {4}log cu/);
});
