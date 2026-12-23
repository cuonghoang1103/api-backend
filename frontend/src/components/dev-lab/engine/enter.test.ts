/** npx tsx --test frontend/src/components/dev-lab/engine/enter.test.ts — chạy đúng năm lệnh bằng bash thật trong một thư mục tạm. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { BAI_ENTER, chayEnter, NHA, NOI, TEP } from './enter';

const coBash = spawnSync('bash', ['--version']).status === 0; const laRoot = process.getuid?.() === 0;
const chuan = (s: string) => s.replace(/line \d+: /g, '').split('\n').map((x) => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
test('năm lệnh: chữ in ra, chữ sau khai triển, chỗ tìm trong PATH, mã thoát giống bash thật', { skip: coBash ? false : 'máy không có bash' }, () => {
  const goc = mkdtempSync(path.join(os.tmpdir(), 'enter-')); const nha = path.join(goc, 'day'); mkdirSync(nha);
  try {
    for (const t of TEP) { writeFileSync(path.join(nha, t.ten), t.chu); if (!t.doc) chmodSync(path.join(nha, t.ten), 0); }
    for (const n of NOI) mkdirSync(path.join(goc, n), { recursive: true });
    for (const c of ['ls', 'cat', 'wc']) symlinkSync(['/usr/bin', '/bin'].map((x) => path.join(x, c)).find(existsSync)!, path.join(goc, '/usr/bin', c));
    const env = { HOME: NHA, PATH: NOI.map((n) => path.join(goc, n)).join(':'), LC_ALL: 'C', NODE_ENV: 'test' } as NodeJS.ProcessEnv;
    const bash = spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8' }).stdout.trim() || '/bin/bash'; const chay = (l: string) => spawnSync(bash, ['-c', l], { cwd: nha, env, encoding: 'utf8', argv0: 'bash' });
    for (const b of BAI_ENTER) {
      if (b.ma === 'denied' && laRoot) continue; // root đọc được mọi tệp
      const a = chayEnter(b).at(-1)!; const t = chay(b.lenh);
      assert.deepEqual(chuan(a.ra.filter((x) => !x.loi).map((x) => x.chu).join('\n')), chuan(b.ma === 'glob' ? t.stdout.replace(/\n(?=.)/g, ' ') : t.stdout), `${b.ma} stdout`);
      assert.deepEqual(chuan(a.ra.filter((x) => x.loi).map((x) => x.chu).join('\n')), chuan(t.stderr), `${b.ma} stderr`); assert.equal(a.ma, t.status, `${b.ma} mã thoát`);
      const vet = chuan(chay(`set -x\n${b.lenh}`).stderr).filter((x) => x.startsWith('+ ')).map((x) => x.slice(2).replace(/'/g, '')).sort(); assert.deepEqual(a.tu.map((x) => x.map((y) => y.chu).join(' ')).sort(), vet, `${b.ma} khai triển`);
      const noi = chay(`type -t ${b.sau[0][0]}; type -P ${b.sau[0][0]}`).stdout.split('\n'); assert.equal(noi[0] === 'builtin', !!b.coSan);
      if (a.path) assert.deepEqual(a.path.filter((x) => x.co).map((x) => x.noi), noi[1] ? [noi[1].slice(goc.length)] : [], `${b.ma} PATH`);
    }
  } finally { chmodSync(path.join(nha, 'secret.conf'), 0o600); rmSync(goc, { recursive: true, force: true }); }
});
test('mỗi lệnh dừng ở đúng tầng: gõ sai thì kernel không khởi động gì, echo không sinh tiến trình, ống dẫn sinh hai', () => {
  const cuoi = (m: string) => chayEnter(BAI_ENTER.find((b) => b.ma === m)!).at(-1)!;
  assert.deepEqual([cuoi('typo').xin.length, cuoi('typo').ct.length, cuoi('quotes').ct.length, cuoi('pipe').ct.length, cuoi('glob').ct.length], [0, 0, 0, 2, 1]);
  assert.equal(cuoi('denied').xin.at(-1)!.kq, 'no'); assert.ok(BAI_ENTER.every((b) => chayEnter(b).every((x) => x.ev[0] && x.ev[1])));
  assert.equal(BAI_ENTER.find((b) => b.ma === 'pipe')!.dap[1][0], String(cuoi('pipe').ct.length));
});
