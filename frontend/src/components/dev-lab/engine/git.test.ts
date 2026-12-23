/** npx tsx --test frontend/src/components/dev-lab/engine/git.test.ts — chạy đúng những lệnh trên màn hình bằng Git thật, trong một kho tạm. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { BAI_GIT, chayGit, type BaiGit } from './git';

const coGit = spawnSync('git', ['--version']).status === 0;
/** Nội dung mỗi commit đụng vào file nào: không trùng nhau nên không có xung đột. */
const TEP: Record<string, [string, string]> = { 'start the shop': ['shop.js', 'shop\n'], 'product page': ['product.js', 'product\n'], 'login form': ['login.js', 'form\n'], 'check password': ['password.js', 'check\n'], 'fix footer': ['footer.js', 'footer\n'] };
function kho() {
  const goc = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'git-sim-'))); const cho = path.join(goc, 'shop'); fs.mkdirSync(cho);
  const env = { PATH: process.env.PATH, HOME: goc, LC_ALL: 'C', GIT_CONFIG_GLOBAL: path.join(goc, 'khong-co'), GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'An', GIT_AUTHOR_EMAIL: 'an@example.com', GIT_COMMITTER_NAME: 'An', GIT_COMMITTER_EMAIL: 'an@example.com', GIT_AUTHOR_DATE: '2026-12-23T09:00:00+0700', GIT_COMMITTER_DATE: '2026-12-23T09:00:00+0700', GIT_MERGE_AUTOEDIT: 'no' } as unknown as NodeJS.ProcessEnv;
  const sh = (l: string) => { const r = spawnSync('bash', ['-c', l], { cwd: cho, env, encoding: 'utf8' }); return { ma: r.status, chu: `${r.stdout}${r.stderr}` }; };
  const git = (l: string) => { const r = sh(`git ${l}`); assert.equal(r.ma, 0, `${l}: ${r.chu}`); return r.chu.trim(); };
  const ghi = (chu: string) => { fs.writeFileSync(path.join(cho, TEP[chu][0]), TEP[chu][1]); git('add .'); };
  const commit = (chu: string) => { ghi(chu); git(`commit -qm "${chu}"`); };
  return { goc, sh, git, ghi, commit };
}
function dung(b: BaiGit, k: ReturnType<typeof kho>) {
  k.git('init -q -b main'); k.commit('start the shop'); k.commit('product page');
  const co = b.dau.commit.map((c) => c.id);
  if (co.includes('C')) { k.git('switch -q -c feature'); k.commit('login form'); k.commit('check password'); k.git('switch -q main'); }
  if (co.includes('E')) k.commit('fix footer');
  if ('origin/feature' in b.dau.ten) { k.git('init -q --bare -b main ../hub'); k.git('remote add origin ../hub'); k.git('push -q -u origin feature'); }
  k.git(`switch -q ${b.dau.head}`);
}
for (const b of BAI_GIT) test(`${b.ma}: nhánh, commit cha, mã băm, dòng in ra giống Git thật sau từng lệnh`, { skip: coGit ? false : 'máy không có git' }, () => {
  const k = kho(); try {
    dung(b, k); const anh = chayGit(b); const chay = b.lenh.length;
    for (let i = -1; i < chay; i++) {
      let ra = ''; if (i >= 0) { const m = /commit -m "(.+)"/.exec(b.lenh[i]); if (m) k.ghi(m[1]); ra = k.sh(b.lenh[i]).chu; }
      const a = anh.filter((x) => x.lenh === i && x.xong).at(-1)!; assert.ok(a, `lệnh ${i} phải có bước xong`); const bam = (id: string) => a.commit.find((c) => c.id === id)!.bam;
      const that = Object.fromEntries(k.git("for-each-ref --format='%(refname:short) %(objectname:short=7)' refs/heads refs/remotes").split('\n').map((x) => x.split(' ')));
      assert.deepEqual(Object.fromEntries(Object.entries(a.ten).map(([t, id]) => [t, bam(id)])), that); assert.equal(k.git('symbolic-ref --short HEAD'), a.head);
      const log = k.git("log --all --format='%h|%p|%s' --abbrev=7").split('\n').sort(); const mo = new Set(a.mo);
      assert.deepEqual(a.commit.filter((c) => !mo.has(c.id)).map((c) => `${c.bam}|${c.cha.map(bam).join(' ')}|${c.chu}`).sort(), log);
      for (const x of anh.filter((y) => y.lenh === i).flatMap((y) => y.ra)) assert.ok(ra.includes(x), `Git thật không in "${x}":\n${ra}`);
    }
  } finally { fs.rmSync(k.goc, { recursive: true, force: true }); }
});
test('đáp án đoán đúng với kết quả, tính từ các bước', () => {
  const moi = (ma: string, l: number) => { const b = BAI_GIT.find((x) => x.ma === ma)!; const a = chayGit(b); return a.filter((x) => x.lenh <= l).at(-1)!.commit.length - b.dau.commit.length; };
  for (const ma of ['ff', 'merge', 'rebase']) assert.equal(BAI_GIT.find((x) => x.ma === ma)!.dung, moi(ma, 0));
  const nh = BAI_GIT.find((x) => x.ma === 'branch')!; assert.equal(nh.dap[nh.dung][0], chayGit(nh).at(-1)!.ten.main);
  const sh = BAI_GIT.find((x) => x.ma === 'shared')!; const cuoi = chayGit(sh).at(-1)!; assert.equal(cuoi.commit.filter((c) => c.chu === 'login form' && !cuoi.mo.includes(c.id)).length, sh.dung + 1);
});
test('không hai commit nào chồng một hàng; mọi bước có lời hai thứ tiếng', () => { for (const b of BAI_GIT) for (const a of chayGit(b)) { assert.equal(new Set(a.commit.map((c) => c.hang)).size, a.commit.length); assert.ok(a.commit.every((c) => c.hang < b.hang)); assert.ok(a.ev[0] && a.ev[1]); assert.ok(a.bat.every((x) => a.commit.some((c) => c.id === x))); } });
