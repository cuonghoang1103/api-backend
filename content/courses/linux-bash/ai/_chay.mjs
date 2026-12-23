#!/usr/bin/env node
/** Chạy mọi việc của Chương 18 bằng bash thật, mỗi việc một thư mục tạm riêng, rồi ghi _ket-qua.json. node content/courses/linux-bash/ai/_chay.mjs [id…] */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.AI_CHAY = '1';
const { VIEC } = await import('./_viec.mjs'); const { bam } = await import('./_chung.mjs');
const TEP = new URL('./_ket-qua.json', import.meta.url); const cu = fs.existsSync(TEP) ? JSON.parse(fs.readFileSync(TEP, 'utf8')) : {}; const chi = process.argv.slice(2); const kq = {};
for (const [id, v] of Object.entries(VIEC)) {
  if (!chi.includes(id) && cu[id]?.bam === bam(v) && !chi.includes('--het')) { kq[id] = cu[id]; continue; }
  const goc = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'c18-'))); const nha = path.join(goc, 'an'); fs.mkdirSync(nha);
  const env = { HOME: nha, USER: 'an', PATH: `${nha}/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin`, LANG: 'en_US.UTF-8', TMPDIR: goc, GIT_CONFIG_GLOBAL: path.join(goc, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_DATE: '2026-12-23T09:00:00+0700', GIT_COMMITTER_DATE: '2026-12-23T09:00:00+0700' };
  fs.writeFileSync(env.GIT_CONFIG_GLOBAL, '[user]\n\tname = An\n\temail = an@example.com\n[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n');
  const r = spawnSync('/bin/bash', ['-c', `${v.chuanBi ?? ''}\nexec 2>&1\n${v.lenh}\n`], { cwd: nha, env, input: v.go ?? '', encoding: 'utf8', argv0: 'bash', timeout: 60000 });
  // Gõ tay thì bash không ghi "line N:" ⇒ bỏ cho giống thứ người học thấy.
  let ra = `${r.stdout}${r.stderr}`.replaceAll(nha, '/home/an').replaceAll(goc, '/tmp').replace(/(?:\/private)?\/var\/folders\/\S+?\/T\/tmp\.\w+/g, '/tmp/tmp.k3xQ').replace(/^(\S*bash): line \d+: /gm, 'bash: ').replace(/[ \t]+$/gm, '').trimEnd();
  ra = ra.replaceAll(os.hostname(), 'may-cua-an').replace(new RegExp(`\\b${os.userInfo().username}\\b`, 'g'), 'an');
  if (r.error) throw new Error(`${id}: ${r.error.message}`);
  spawnSync('chmod', ['-R', 'u+rwX', goc]); fs.rmSync(goc, { recursive: true, force: true });
  kq[id] = { bam: bam(v), ra, ma: r.status }; console.log(`── ${id} (mã ${r.status})\n${v.lenh}\n>>>\n${ra}\n`);
}
fs.writeFileSync(TEP, `${JSON.stringify(kq, null, 1)}\n`);
