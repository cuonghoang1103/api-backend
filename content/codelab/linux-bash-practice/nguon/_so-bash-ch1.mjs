/** Từ gốc repo: node content/codelab/linux-bash-practice/nguon/_so-bash-ch1.mjs
 * Dùng Bash, stdout không phải TTY (ls mỗi dòng một tên), LC_ALL=C, không alias.
 * macOS mặc định dùng zsh, dấu nhắc thường kết thúc bằng % thay cho $ của Bash.
 * HOME giả nằm trong sân tập, thay cho /Users/... trên Mac hay /home/... trên Linux.
 * BSD ls và GNU ls đều có các cờ ở đây. Lời mô tả của file có thể khác theo phiên bản.
 * Cây Linux mẫu không phụ thuộc /bin thật. Không dùng stat -c của GNU trên macOS.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ds as mot } from './lnx-1-1-dau-nhac-ba-lenh.mjs';
import { ds as hai } from './lnx-1-2-duong-dan.mjs';
import { ds as ba } from './lnx-1-3-cay-thu-muc.mjs';
import { ds as bon } from './lnx-1-4-nhin-ky-mot-file.mjs';

const goc = mkdtempSync(join(process.cwd(), '.lnx-ch1-'));
const tao = ten => mkdirSync(join(goc, ten), { recursive: true });
function viet(ten, noiDung = '') {
  tao(dirname(ten));
  writeFileSync(join(goc, ten), noiDung);
}

let so = 0;
function soBash(de, thuMuc) {
  const cwd = join(goc, thuMuc);
  const chay = (lenh, mongDoi, loi = false) => {
    const kq = spawnSync('/bin/bash', ['--noprofile', '--norc', '-ec', lenh], {
      cwd, encoding: 'utf8',
      env: { HOME: goc, PATH: '/usr/bin:/bin', LC_ALL: 'C' },
    });
    if (kq.error) throw kq.error;
    if (loi) {
      assert.ok(kq.status > 0, lenh + '\n' + kq.stderr);
      const thongBao = lenh === 'cd start' ? /Not a directory/
        : lenh === 'cd ../../Bao cao' ? /No such file or directory|too many arguments/ // macOS Bash 3.2 | Linux Bash 4.4+
          : /No such file or directory/;
      assert.match(kq.stderr, thongBao, lenh);
    } else {
      assert.equal(kq.status, 0, lenh + '\n' + kq.stderr);
      assert.equal(kq.stderr, '', lenh);
    }
    const ra = kq.stdout.replaceAll(goc, '…');
    assert.equal(ra, mongDoi ? mongDoi + '\n' : '', lenh);
    so++;
  };
  // Các dòng trên màn hình chạy liên tiếp. Mỗi phương án bắt đầu lại từ cùng vị trí.
  const xem = de.xem ?? [];
  if (xem.length) {
    chay(xem.map(([lenh]) => lenh).join('\n'), xem.map(([, ra]) => ra).filter(Boolean).join('\n'));
  }
  for (const cap of de.kiem ?? []) chay(...cap);
  for (const lenh of de.loi ?? []) chay(lenh, '', true);
}

try {
  viet('nhap/README.md');
  viet('nhap/.notes');
  viet('api/src/app.ts');
  tao('api/logs');
  soBash(mot[1], 'nhap');
  soBash(mot[2], 'api');
  soBash(mot[3], '.');

  viet('api/notes.txt');
  viet('api/src/notes.txt');
  viet('api/tests/run.log');
  tao('Bao cao');
  soBash(hai[0], 'api/src');
  soBash(hai[1], '.');
  soBash(hai[2], '.');
  soBash(hai[3], 'api/src');

  viet('etc/atlas/port.txt');
  viet('var/log/atlas/port.txt');
  viet('home/an/atlas/port.txt');
  soBash(ba[0], '.');
  tao('thu-vien/var/log/books');
  tao('thu-vien/var/lib/books');
  soBash(ba[1], 'thu-vien');
  viet('usr/bin/check');
  viet('usr/local/bin/check');
  symlinkSync('usr/bin', join(goc, 'bin'));
  soBash(ba[3], 'usr/bin');

  tao('loai/logs');
  symlinkSync('logs', join(goc, 'loai/latest'));
  writeFileSync(join(goc, 'loai/start'), '', { mode: 0o755 });
  soBash(bon[0], 'loai');
  viet('report.pdf', 'Weekly report\nSales: 14\n');
  soBash(bon[1], '.');
  for (const [ten, noiDung, ngay] of [
    ['api.log', 'ready\n', 1],
    ['job.log', 'ok\n', 3],
    ['web.log', 'request received\n', 2],
  ]) {
    viet('logs/' + ten, noiDung);
    const luc = new Date(Date.UTC(2026, 0, ngay));
    utimesSync(join(goc, 'logs', ten), luc, luc);
  }
  soBash(bon[2], 'logs');
  soBash(bon[3], 'logs');
  console.log('Bash Chương 1: ' + so + '/' + so + ' lượt khớp.');
} finally {
  rmSync(goc, { recursive: true, force: true });
}
