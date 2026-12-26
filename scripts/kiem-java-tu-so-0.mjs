#!/usr/bin/env node
/**
 * Biên dịch + chạy mọi chương trình mẫu của bài PRO192 "Java từ số 0" rồi so với kết quả ghi trong bài.
 *   node scripts/kiem-java-tu-so-0.mjs        (JAVA_HOME = JDK 21; chưa có Java ⇒ báo rồi thoát 2)
 * Mỗi chương trình còn được biên dịch với --release 8 (JDK phòng thi PRO192).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { VD } from '../content/academy/pro192/khoi-dong-vidu.mjs';

const bin = (t) => (process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', t) : t);
const chay = (t, a, cwd) => spawnSync(bin(t), a, { cwd, encoding: 'utf8', env: { ...process.env, LC_ALL: 'C', JAVA_TOOL_OPTIONS: '' } });
if (chay('javac', ['-version']).status !== 0) { console.error('Chưa có JDK: đặt JAVA_HOME tới JDK 21.'); process.exit(2); }
console.log(execFileSync(bin('javac'), ['-version'], { encoding: 'utf8' }).trim());

const gon = (s) => s.split('\n').map((d) => d.trimEnd()).join('\n').trim();
const hong = [];
const goc = mkdtempSync(path.join(tmpdir(), 'java0-'));
try {
  for (const [ma, { ten, code, ra, loi }] of Object.entries(VD)) {
    const tep = path.join(goc, `${ten}.java`);
    writeFileSync(tep, `${code}\n`);
    const dich = chay('javac', ['-d', goc, tep]);
    if (loi) {
      const nhan = dich.status !== 0 ? dich.stderr : chay('java', ['-cp', goc, ten]).stderr;
      if (!nhan.includes(ra)) hong.push(`${ma}: không thấy lỗi "${ra}"\n${nhan}`);
      continue;
    }
    if (dich.status !== 0) { hong.push(`${ma}: không biên dịch được\n${dich.stderr}`); continue; }
    const kq = chay('java', ['-cp', goc, ten]).stdout;
    if (gon(kq) !== gon(ra)) hong.push(`${ma}: ra khác\n--- trong bài\n${gon(ra)}\n--- thật\n${gon(kq)}`);
    if (chay('javac', ['--release', '8', '-d', path.join(goc, 'j8'), tep]).status !== 0) hong.push(`${ma}: không biên dịch được với --release 8`);
  }
} finally { rmSync(goc, { recursive: true, force: true }); }
console.log(`${Object.keys(VD).length} chương trình · hỏng ${hong.length}`);
if (hong.length) { console.error(hong.join('\n\n')); process.exit(1); }
