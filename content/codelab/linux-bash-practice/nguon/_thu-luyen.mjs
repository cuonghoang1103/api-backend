/** node nguon/_thu-luyen.mjs --chuong 0-22
 * --khong-git-khoa bỏ qua bài cần tạo commit hoặc khoá SSH trong thư mục thử.
 * Chỉ cần nguon/luyen, các JSON đã xuất và _track.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';


const bo = path.dirname(import.meta.dirname);
const track = JSON.parse(fs.readFileSync(path.join(bo, '_track.json'), 'utf8'));

function locChuong() {
  const args = process.argv.slice(2).filter((a) => a !== '--khong-git-khoa');
  if (args.length === 1 && args[0] === '--da-doi') {
    const ds = fs.readFileSync(path.join(import.meta.dirname, '_da-doi-3012.txt'), 'utf8').trim().split(/\r?\n/);
    return (_, slug) => ds.includes(slug);
  }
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
      detached: true,
      env: { PATH: '/opt/homebrew/bin:/usr/bin:/bin:/usr/local/bin', TMPDIR: dir, HOME: dir, SHELL: '/bin/bash', LC_ALL: 'C' },
      timeout: 15000,
      killSignal: 'SIGKILL',
    });
    let stdout = '';
    let stderr = '';
    bash.stdout.setEncoding('utf8').on('data', (s) => { stdout += s; });
    bash.stderr.setEncoding('utf8').on('data', (s) => { stderr += s; });
    bash.on('error', reject);
    bash.on('exit', () => {
      // Chỉ thu dọn tiến trình nền thuộc nhóm riêng của lượt thử này.
      try { process.kill(-bash.pid, 'SIGKILL'); }
      catch (err) { if (err.code !== 'ESRCH') reject(err); }
    });
    bash.stdin.on('error', reject);
    bash.on('close', (code, signal) => {
      const last = stdout.trimEnd().split('\n').at(-1);
      if (code !== 0 || signal) reject(new Error('Bash ' + (signal || code) + ' ' + stderr));
      else resolve({ last, stderr });
    });
    bash.stdin.end(script);
  });
}

function don(dir) {
  fs.chmodSync(dir, 0o700);
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) don(path.join(dir, e.name));
  }
  fs.rmSync(dir, { recursive: true, force: true });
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
    don(dir);
  }
}

async function main() {
  const loc = locChuong();
  const hang = [];
  let thieu = 0;
  let canLinux = 0;
  let boQua = 0;
  const goc = path.join(import.meta.dirname, 'luyen');
  for (const f of fs.readdirSync(goc).filter((f) => f.endsWith('.json'))) {
    const { slug, bai } = JSON.parse(fs.readFileSync(path.join(goc, f), 'utf8'));
    if (!loc(Number(slug.split('-')[1]), slug)) continue;
    if (!bai.length) continue;
    const tep = path.join(bo, track.slug + '__' + slug + '.json');
    if (!fs.existsSync(tep)) {
      thieu += bai.length;
      console.error(slug + ': thiếu bản dịch, chưa xuất ' + bai.length + ' bài terminal');
      continue;
    }
    const { exercises } = JSON.parse(fs.readFileSync(tep, 'utf8'));
    for (const d of bai) {
      const ten = d.TEN_EN.replaceAll('\x60', '');
      // KIEM có thể chứa lệnh mẫu trong dữ liệu văn bản, chẳng hạn bài phân loại lệnh AI.
      const lenh = [d.CHUAN_BI, d.LOI_GIAI, d.SAI].join('\n');
      if (process.argv.includes('--khong-git-khoa') &&
          /\bgit\s+(?:-[Cc]\s+\S+\s+)*commit(?:\s|$)|^\s*ssh-keygen\s+(?:-q\s+)?-t\s/m.test(lenh)) {
        console.log('Bỏ qua tạo commit hoặc khoá: ' + slug + ' · ' + ten);
        boQua++;
        continue;
      }
      if (d.MAC === 'khong' && process.platform !== 'linux') {
        console.log('Cần Linux: ' + ten);
        canLinux++;
        continue;
      }
      const ex = exercises.find((e) => e.title.endsWith(" " + ten) && e.testsJson.loai === 'manual');
      if (!ex) throw new Error('Chưa xuất ' + ten);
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
    ' · thiếu bản dịch ' + thieu + ' · cần Linux ' + canLinux + ' · bỏ qua theo cờ ' + boQua);
  if (!tong || thieu || dat.some((n) => n !== tong)) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
