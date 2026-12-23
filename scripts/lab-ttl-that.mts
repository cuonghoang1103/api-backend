/**
 * Chạy các lệnh Redis của mô phỏng TTL (frontend/src/components/dev-lab/engine/ttl.ts) trên Redis thật, ghi câu trả lời vào engine/ttl-that.json.
 * `ttl.test.ts` so lõi với tệp đó nên test không cần Redis. Chỉ chạy lại khi đổi lệnh trong bài.
 *
 *   npx tsx scripts/lab-ttl-that.mts [thư mục bin của Redis]
 *
 * Tự mở một redis-server riêng trong thư mục tạm, chỉ nghe socket trong thư mục đó (port 0), chạy xong thì tắt đúng tiến trình này và xoá.
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BAI_TTL, cauLenh, chayTtl } from '../frontend/src/components/dev-lab/engine/ttl';

const BIN = process.argv[2] ?? '/opt/homebrew/opt/redis@8.2/bin'; const RA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../frontend/src/components/dev-lab/engine/ttl-that.json');
const goc = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'rd-')); const sock = path.join(goc, 's'); const ngu = (ms: number) => new Promise((r) => setTimeout(r, ms));
const may = spawn(path.join(BIN, 'redis-server'), ['--port', '0', '--unixsocket', sock, '--dir', goc, '--save', '', '--appendonly', 'no', '--enable-debug-command', 'local', '--daemonize', 'no'], { stdio: 'ignore' });
const cli = (...a: string[]) => execFileSync(path.join(BIN, 'redis-cli'), ['-s', sock, '--no-raw', ...a], { encoding: 'utf8' }).trim();
/** Tách câu lệnh như redis-cli: chữ trong ngoặc kép là một tham số. */
const tach = (s: string) => [...s.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]);
try {
  for (let i = 0; !fs.existsSync(sock); i++) { if (i > 200) throw new Error('redis-server không lên'); await ngu(20); }
  const bai: Record<string, { lenh: string; ra: string; dbsize: number }[]> = {};
  for (const b of BAI_TTL) {
    cli('FLUSHALL'); cli('DEBUG', 'SET-ACTIVE-EXPIRE', '0'); // tắt người dọn để thấy khoá hết hạn mà chưa bị xoá; bật lại ở bước "dọn"
    for (const k of b.san ?? []) cli('SET', k.k, k.v, 'EX', String(k.het)); const kq = []; const anh = chayTtl(b); let truoc = 0;
    for (const [i, x] of b.buoc.entries()) {
      if ('cho' in x) { await ngu(x.cho * 1000 + 40); truoc += x.cho; } else if ('don' in x) { cli('DEBUG', 'SET-ACTIVE-EXPIRE', '1'); await ngu(400); cli('DEBUG', 'SET-ACTIVE-EXPIRE', '0'); }
      const ra = 'lenh' in x ? cli(...tach(cauLenh(x.lenh))) : ''; kq.push({ lenh: anh[i + 1].dong.at(-1)!.chu, ra, dbsize: Number(cli('DBSIZE').replace(/\D/g, '')) });
    }
    bai[b.ma] = kq;
  }
  const ban = /redis_version:(\S+)/.exec(cli('--raw', 'INFO', 'server'))![1]; fs.writeFileSync(RA, `${JSON.stringify({ ban, bai }, null, 1)}\n`); console.log('đã ghi', RA, 'Redis', ban);
} finally { may.kill('SIGTERM'); await new Promise((r) => may.once('exit', r)); fs.rmSync(goc, { recursive: true, force: true }); }
