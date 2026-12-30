/** node nguon/_thu-luyen.mjs --chuong 0-3 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { docNguon } from './_tu-luyen.mjs';

const bo = path.dirname(import.meta.dirname);
const track = JSON.parse(fs.readFileSync(path.join(bo, '_track.json'), 'utf8'));

function locChuong() {
  const args = process.argv.slice(2);
  if (!args.length) return () => true;
  const khoang = args[1]?.match(/^(\d+)(?:-(\d+))?$/);
  if (args.length !== 2 || args[0] !== '--chuong' || !khoang) throw new Error('Dùng --chuong 0-3 hoặc --chuong 1');
  const dau = Number(khoang[1]);
  const cuoi = Number(khoang[2] ?? dau);
  return (n) => n >= dau && n <= cuoi;
}

function chay(script, dir) {
  return new Promise((resolve, reject) => {
    const bash = spawn('bash', ['--noprofile', '--norc', '-s'], {
      cwd: dir,
      env: { PATH: '/usr/bin:/bin:/usr/local/bin', TMPDIR: dir, HOME: dir, SHELL: '/bin/bash', LC_ALL: 'C' },
      timeout: 15000,
      killSignal: 'SIGKILL',
    });
    let stdout = '';
    let stderr = '';
    bash.stdout.setEncoding('utf8').on('data', (s) => { stdout += s; });
    bash.stderr.setEncoding('utf8').on('data', (s) => { stderr += s; });
    bash.on('error', reject);
    bash.stdin.on('error', reject);
    bash.on('close', (code, signal) => {
      const last = stdout.trimEnd().split('\n').at(-1);
      if (code !== 0 || signal) reject(new Error('Bash ' + (signal || code) + ' ' + stderr));
      else resolve({ last, stderr });
    });
    bash.stdin.end(script);
  });
}

async function thu({ ex, d }, dung) {
  const tep = (name) => ex.starterCodeJson.find((t) => t.name === name).code;
  const dir = fs.mkdtempSync(path.join(bo, '.thu-luyen-'));
  try {
    const script = [
      tep('setup.sh'),
      'case "$(pwd -P)" in "$TMPDIR"/*) ;; *) exit 90 ;; esac',
      dung ? d.LOI_GIAI : d.SAI,
      tep('check.sh'),
    ].join('\n');
    const { last, stderr } = await chay(script, dir);
    const dat = dung ? last === 'ĐẠT' : /^CHƯA ĐẠT[. ]/.test(last);
    if (!dat) throw new Error('Dòng cuối: ' + last + '\n' + stderr);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

async function main() {
  const loc = locChuong();
  const hang = [];
  let thieu = 0;
  let canLinux = 0;
  for (const { lesson, du, danhSach } of docNguon().values()) {
    if (!loc(lesson.chuong)) continue;
    const bai = danhSach.filter((e) => e.loai === 'bai');
    if (!bai.length) continue;
    if (!du) {
      thieu += bai.length;
      console.error(lesson.slug + ': thiếu bản dịch, chưa xuất ' + bai.length + ' bài terminal');
      continue;
    }
    const tep = path.join(bo, track.slug + '__' + lesson.slug + '.json');
    const { exercises } = JSON.parse(fs.readFileSync(tep, 'utf8'));
    for (const { chung, d } of bai) {
      if (d.MAC === 'khong' && process.platform !== 'linux') {
        console.log('Cần Linux: ' + chung.tieuDe);
        canLinux++;
        continue;
      }
      const ex = exercises.find((e) => e.title === chung.tieuDe && e.testsJson.loai === 'manual');
      if (!ex) throw new Error('Chưa xuất ' + chung.tieuDe);
      hang.push({ ex, d });
    }
  }
  const tong = hang.length;
  const dat = [0, 0];
  async function lam() {
    while (hang.length) {
      const item = hang.shift();
      for (const dung of [true, false]) {
        try {
          await thu(item, dung);
          dat[Number(!dung)]++;
        } catch (err) {
          console.error(item.ex.title + ' ' + (dung ? 'LOI_GIAI' : 'SAI') + ': ' + err.message);
        }
      }
    }
  }
  await Promise.all([lam(), lam(), lam()]);
  console.log('LOI_GIAI ĐẠT ' + dat[0] + '/' + tong + ' · SAI CHƯA ĐẠT ' + dat[1] + '/' + tong +
    ' · thiếu bản dịch ' + thieu + ' · cần Linux ' + canLinux);
  if (!tong || thieu || dat.some((n) => n !== tong)) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
