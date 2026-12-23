/**
 * Chạy các bài của mô phỏng MVCC (frontend/src/components/dev-lab/engine/mvcc.ts) trên PostgreSQL thật rồi ghi lại từng bước vào engine/mvcc-that.json.
 * `mvcc.test.ts` so lõi với tệp đó, nên test không cần PostgreSQL. Chỉ chạy lại khi đổi lệnh trong bài.
 *
 *   npx tsx scripts/lab-mvcc-that.mts [thư mục bin của PostgreSQL]
 *
 * Tự dựng một cụm riêng trong thư mục tạm, chỉ nghe socket trong thư mục đó (listen_addresses rỗng), chạy xong thì tắt đúng cụm này và xoá.
 */
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BAI_MVCC } from '../frontend/src/components/dev-lab/engine/mvcc';

const BIN = process.argv[2] ?? '/opt/homebrew/opt/postgresql@18/bin';
const RA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../frontend/src/components/dev-lab/engine/mvcc-that.json');
const goc = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'mv-')); const dl = path.join(goc, 'd');
const chay = (b: string, a: string[]) => execFileSync(path.join(BIN, b), a, { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: goc, LC_ALL: 'C' }, stdio: ['ignore', 'pipe', 'pipe'] });
const ngu = (ms: number) => new Promise((r) => setTimeout(r, ms));

class PhienPsql {
  chu = ''; n = 0; con: ChildProcess;
  constructor() { this.con = spawn(path.join(BIN, 'psql'), ['-X', '-A', '-t', '-U', 'postgres', '-h', goc, '-d', 'postgres'], { env: { PATH: process.env.PATH, HOME: goc, LC_ALL: 'C', PGOPTIONS: '-c client_min_messages=info' } }); for (const s of [this.con.stdout!, this.con.stderr!]) s.on('data', (d) => { this.chu += d; }); }
  gui(sql: string) { this.n += 1; this.chu = ''; this.con.stdin!.write(`${sql}\n\\echo XONG${this.n}\n`); }
  xong() { return this.chu.includes(`XONG${this.n}\n`); }
  async doi(han = 4000) { const t = Date.now(); while (!this.xong()) { if (Date.now() - t > han) throw new Error(`quá giờ: ${this.chu}`); await ngu(10); } await ngu(30); return this.chu.replace(`XONG${this.n}\n`, '').trim(); }
}
/** Trang 0 của bảng, từng phiên bản: ô, xmin, xmax, cờ "chỉ khoá", giá trị. */
const TRANG = "SELECT lp, t_xmin, t_xmax, (t_infomask & 128) > 0, encode(t_attrs[1],'hex'), encode(t_attrs[2],'hex') FROM heap_page_item_attrs(get_raw_page('accounts', 0), 'accounts') WHERE t_xmin IS NOT NULL ORDER BY lp;";
try {
  chay('initdb', ['-D', dl, '-U', 'postgres', '-A', 'trust', '--no-sync', '-E', 'UTF8', '--no-locale']);
  chay('pg_ctl', ['-D', dl, '-w', '-l', path.join(goc, 'log'), '-o', `-c listen_addresses='' -c unix_socket_directories='${goc}' -c autovacuum=off -c fsync=off`, 'start']);
  const soi = new PhienPsql(); const hoi = async (q: string) => { soi.gui(q); return soi.doi(); };
  await hoi('CREATE EXTENSION pageinspect;');
  const kq: Record<string, unknown> = {};
  for (const b of BAI_MVCC) {
    await hoi('DROP TABLE IF EXISTS accounts;'); await hoi('CREATE TABLE accounts (id text PRIMARY KEY, balance int);');
    await hoi(`INSERT INTO accounts VALUES ${b.dau.map(([i, s]) => `('${i}', ${s})`).join(', ')};`);
    const x0 = Number(await hoi('SELECT xmin FROM accounts LIMIT 1;')); const ph = { A: new PhienPsql(), B: new PhienPsql() }; const treo = new Set<'A' | 'B'>(); const buoc = [];
    const trang = async () => (await hoi(TRANG)).split('\n').map((d) => { const [o, mi, ma, k, id, so] = d.split('|'); return { o: Number(o), id: Buffer.from(id.slice(2), 'hex').toString(), so: Buffer.from(so, 'hex').readInt32LE(), xmin: Number(mi) - x0, xmax: ma === '0' ? 0 : Number(ma) - x0, khoa: k === 't' }; });
    for (const x of b.buoc) {
      ph[x.p].gui(x.sql);
      for (;;) { // xong, hoặc đang chờ khoá
        if (ph[x.p].xong()) break; const c = await hoi("SELECT count(*) FROM pg_stat_activity WHERE wait_event_type = 'Lock';"); if (Number(c) > treo.size) break; await ngu(10);
      }
      const ra: Record<string, string> = {}; if (ph[x.p].xong()) ra[x.p] = await ph[x.p].doi(); else treo.add(x.p);
      // Commit thả khoá, hoặc hai bên chờ vòng (PostgreSQL gỡ sau deadlock_timeout = 1 giây): đợi bên đang chờ trả lời.
      const han = Date.now() + (treo.size === 2 ? 4000 : x.sql === 'COMMIT;' ? 500 : 50);
      while (treo.size && Date.now() < han) { for (const q of [...treo]) if (ph[q].xong()) { ra[q] = await ph[q].doi(); treo.delete(q); } await ngu(10); }
      // Giữ dòng chính: VACUUM in hai đợt (bảng, rồi bảng TOAST) nên lấy dòng tuples đầu tiên.
      const gon = (s: string) => { const l = s.split('\n'); return /VACUUM/.test(x.sql) ? l.find((y) => y.startsWith('tuples:'))! : l[0]; };
      buoc.push({ p: x.p, sql: x.sql, ra: Object.fromEntries(Object.entries(ra).map(([q, s]) => [q, gon(s)])), treo: [...treo], ban: await trang() });
    }
    for (const q of ['A', 'B'] as const) { ph[q].con.stdin!.end(); await ngu(50); }
    kq[b.ma] = buoc;
  }
  const ban = await hoi("SHOW server_version;"); soi.con.stdin!.end();
  fs.writeFileSync(RA, `${JSON.stringify({ ban, bai: kq }, null, 1)}\n`); console.log('đã ghi', RA, 'PostgreSQL', ban);
} finally {
  try { chay('pg_ctl', ['-D', dl, '-m', 'immediate', '-w', 'stop']); } catch (e) { console.error('không tắt được cụm:', dl, (e as Error).message); process.exitCode = 1; }
  if (!process.exitCode) fs.rmSync(goc, { recursive: true, force: true });
}
