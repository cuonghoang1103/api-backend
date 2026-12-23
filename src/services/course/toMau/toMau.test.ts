/** Tô màu lệnh, log, mã trong bài học ở máy chủ (mục 4b, Nang-cap-khoa-hoc.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loai, toMau, toHtml, type Mau } from './toMauLenh.js';
import { toMauDong } from './toMauDong.js';
import { toMauBai, toMauHtml } from './index.js';
import { choNgat, nhacVo } from './voLenh.js';

/** Gỡ đúng những gì bộ tô thêm vào — phải ra lại nội dung gốc từng ký tự. */
function goMau(s: string): string {
  const t = s.replace(/<p class="mau-chu-giai">[\s\S]*?<\/p>/g, '').replace(/ mau-xong(?: vo-\w+)?"/g, '"').replace(/ class="mau-xong(?: vo-\w+)?"/g, '');
  let ra = ''; let i = 0; const chong: boolean[] = [];
  for (const m of t.matchAll(/<span\b[^<>]*>|<\/span>/g)) {
    ra += t.slice(i, m.index); i = m.index! + m[0].length;
    if (m[0] === '</span>') { if (!chong.pop()) ra += m[0]; } else { const cua = m[0].startsWith('<span class="mau-'); chong.push(cua); if (!cua) ra += m[0]; }
  }
  return ra + t.slice(i);
}
const mauCua = (s: string, chu: string, k?: 'log' | 'lenh' | 'chung'): Mau | undefined => toMau(s, k ?? loai(s)).find((x) => x.t.includes(chu))?.v;

// 35 đoạn của Mau-khoa-hoc/thu-to-mau.mjs
const MAU = String.raw`journalctl -b -1 -n 30
-t sudo
StartLimitIntervalSec=10s
FileNotFoundError … '/etc/shop/worker.json'
python3[427]
_SYSTEMD_UNIT=shop-api.service PRIORITY=3
"2026-11-24 04:10:00"
-b -1 -n 30
journalctl --since "03:00" --until "03:30" -p warning
/etc/systemd/journald.conf.d/*.conf
systemd-analyze cat-config systemd/journald.conf
--vacuum-size=40M
sudo timedatectl set-time 'YYYY-MM-DD 03:11:40'
sudo grep -c 'Failed password' /var/log/auth.log
journalctl -u shop-api -o json | jq -r 'select(.MESSAGE)' | uniq -c
03:12:03.274614 kernel: Memory cgroup out of memory: Killed process 424 (python3) … anon-rss:152960kB
constraint=CONSTRAINT_MEMCG … oom_memcg=/system.slice/shop-api.service
Failed with result 'oom-kill'
2026-11-24T05:15:47.916349+07:00 lab7 sshd[15433]: Accepted password for dev from 192.168.56.88 port 46175 ssh2
Failed password for invalid user postgres from 192.168.56.88 port 36977 ssh2
Invalid user oracle from 192.168.56.88 port 36977
an : TTY=pts/0 ; PWD=/home/an ; USER=root ; COMMAND=/usr/bin/systemctl restart rsyslog
sudo:      dev : user NOT in sudoers ; TTY=pts/0 ; PWD=/home/dev ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow
pam_unix(sshd:session): session opened for user dev(uid=1002) by dev(uid=0)
systemd-logind: New session 334 of user dev
rm -rf /var/log/*
kill -9
find /proc/[0-9]*/fd -lname '*(deleted)'
Buffer I/O error on dev dm-0, logical block 0, lost sync page write
auth.log
rotate 14
grep
secure
su
192.168.56.20`.split('\n');

test('35 đoạn mẫu: ghép lại đủ chữ, và chữ thuần đi qua toHtml được thoát an toàn', () => {
  assert.equal(MAU.length, 35);
  for (const s of MAU) assert.equal(toMau(s).map((x) => x.t).join(''), s);
  assert.equal(toHtml('<img src=x onerror=1>').includes('<img'), false);
});

test('một dòng sshd: mỗi mảnh đúng nghĩa của nó', () => {
  const s = MAU[18]!;
  assert.deepEqual(['2026-11-24', 'sshd', 'Accepted', 'password', 'dev', '192.168.56.88', 'port'].map((x) => mauCua(s, x)), ['nh', 'le', 'ok', 'ca', 'ai', 'tu', 'nh']);
  assert.equal(mauCua(MAU[19]!, 'postgres'), 'ai');
  assert.equal(mauCua(MAU[19]!, 'Failed'), 'xa');
});

test('đoán không chắc thì để chữ thường', () => {
  for (const s of ['find', 'sort', 'export default function App', 'useState', 'x=>x', 'a == b', '</div>', 'v1.2.3', 'secure', 'type User', '(a − b)/c', '10-20'])
    assert.ok(toMau(s).every((x) => !x.v || x.v === 'gv'), `${s}: ${JSON.stringify(toMau(s))}`);
  assert.equal(mauCua('find', 'find'), '');
  // …nhưng chính bài chạy `find` ở dòng lệnh thì `find` trong câu là lệnh.
  assert.equal(toMau('find', loai('find', new Set(['find'])), new Set(['find']))[0]!.v, 'le');
  assert.equal(mauCua('find . -name "*.log"', 'find'), 'le');
});

test('phiên terminal: dòng nhắc là lệnh, dòng log tô kiểu log, sơ đồ và văn xuôi để nguyên', () => {
  const kq = toMauDong("$ sudo grep -c 'Failed password' /var/log/auth.log\n196\n2026-11-24T05:15:45+07:00 lab7 sshd[1]: Failed password for root from 1.2.3.4 port 5 ssh2\nĐây là một câu văn bình thường có số 5\n├── src/index.ts 12");
  const v = (t: string) => kq.manh.find((x) => x.t.includes(t))?.v;
  assert.equal(v('sudo'), 'le'); assert.equal(v('196'), 'gv'); assert.equal(v('root'), 'ai');
  assert.equal(v('bình thường'), ''); assert.equal(v('index.ts'), '');
  assert.equal(kq.soLog, 1);
});

const BAI = `<div class="ml-vi"><h3>Đọc <code>auth.log</code></h3>
<p>x &lt; y và <code>sudo grep -c 'a&amp;b' <em>/var/log</em>/auth.log</code> <a href="/x"><code>curl -s</code></a></p>
<div class="out">$ grep sshd a83.log
2026-11-24T05:15:47+07:00 lab7 sshd[15433]: <strong>Accepted password</strong> for dev from 192.168.56.88 port 46175 ssh2</div>
<pre><code class="language-typescript">const a: string = 'x'; // ghi chú
if (a &lt; b) { goi(a); }</code></pre>
<pre><code class="language-mermaid">graph TD; A--&gt;B</code></pre>
<pre><code class="language-javascript"><span class="tok-keyword">const</span> x = 1;</code></pre>
<div class="os-lab os-lab-sim-process">x</div></div>`;

test('thân bài: gỡ màu ra thì đúng nội dung gốc từng ký tự', async () => {
  const moi = await toMauHtml(BAI);
  assert.notEqual(moi, BAI);
  assert.equal(goMau(moi), BAI);
  assert.match(moi, /<h3>Đọc <code><span class="mau-noi">auth\.log<\/span><\/code>/);
  assert.match(moi, /<strong><span class="mau-duoc">Accepted<\/span>/);
  assert.match(moi, /<span class="mau-co">const<\/span>/);
  assert.match(moi, /<span class="mau-phu">\/\/ ghi chú<\/span>/);
  assert.match(moi, /language-mermaid">graph TD; A--&gt;B</, 'sơ đồ mermaid không bị đụng');
  assert.match(moi, /<a href="\/x"><code>curl -s<\/code>/, 'mã trong liên kết giữ màu của liên kết');
  assert.match(moi, /<p class="mau-chu-giai">.*hỏng|<p class="mau-chu-giai">.*được/s);
  assert.doesNotMatch(moi, /style=/);
});

test('chú giải theo ngôn ngữ của khối bao quanh', async () => {
  const log = '<div class="out">2026-11-24T05:15:47+07:00 lab7 sshd[1]: Failed password for root from 1.2.3.4 port 5 ssh2</div>';
  assert.match(await toMauHtml(`<div class="ml-en">${log}</div>`), /mau-chu-giai"><span class="mau-loi">failed/);
  assert.match(await toMauHtml(log), /<span class="ml-vi">.*<span class="ml-en">/s);
});

test('không có mã thì trả nguyên chuỗi; bài thứ hai lấy từ bộ đệm', async () => {
  assert.equal(await toMauBai('<p>chữ</p>'), '<p>chữ</p>');
  assert.equal(await toMauBai(null), null);
  const a = await toMauBai(BAI);
  // Lấy lần NHANH NHẤT trong 20 lần: máy đang tải nặng thì một lần đo lẻ vượt 5 ms dù bộ đệm vẫn chạy (TAIMAY2312).
  let nhanh = Infinity;
  for (let i = 0; i < 20; i += 1) { const t = performance.now(); assert.equal(await toMauBai(BAI), a); nhanh = Math.min(nhanh, performance.now() - t); }
  assert.ok(nhanh < 5, `bộ đệm nhanh nhất ${nhanh.toFixed(1)} ms`);
});

test('dấu nhắc của từng vỏ lệnh; dòng kết quả trông giống dấu nhắc thì không', () => {
  const co: [string, string, string][] = [
    ['$ ls -l', 'terminal', '$ '], ['root@w1:/# id', 'terminal', 'root@w1:/# '], ['[an@lab ~]$ id', 'terminal', '[an@lab ~]$ '],
    ['test> const h = db.hello();', 'mongosh', 'test> '], ['ctshop> db.orders.find()', 'mongosh', 'ctshop> '], ['rs0 [direct: primary] ctshop> .exit', 'mongosh', 'rs0 [direct: primary] ctshop> '], ['ch1> 0.1 + 0.2', 'mongosh', 'ch1> '],
    ['ctshop=# CREATE TABLE a (id int);', 'psql', 'ctshop=# '], ['gear=*> ROLLBACK;', 'psql', 'gear=*> '], ['labflow_app=> \\d labs', 'psql', 'labflow_app=> '],
    ['sqlite> .schema users', 'sql', 'sqlite> '], ['mysql> SHOW TABLES;', 'sql', 'mysql> '], ['[ +0.01s] A> SELECT 1;', 'sql', '[ +0.01s] A> '], ['1> SELECT @@VERSION', 'sql', '1> '],
    ['127.0.0.1:6379> SET a 1', 'redis', '127.0.0.1:6379> '], ['127.0.0.1:6379(TX)> INCR a', 'redis', '127.0.0.1:6379(TX)> '],
    ['>>> import os', 'python', '>>> '], ['PS C:\\Users\\an> Get-Process', 'powershell', 'PS C:\\Users\\an> '], ['PS> $e.Count', 'powershell', 'PS> '], ["debug> sb('a.js', 13)", 'node', 'debug> '], ['jshell> int x = 1', 'jshell', 'jshell> '],
  ];
  for (const [d, vo, dau] of co) assert.deepEqual(nhacVo(d), { dau, vo }, d);
  for (const d of ['push -> pull', '> api@1.0.0 dev', '>>> exit=0', '=> 5 vấn đề', 'classes -> target/x.jar', '# ghi chú', '% time     seconds', 'const a = 1;', 'x => x + 1', '302 -> http://a', '--> Mail']) assert.equal(nhacVo(d), null, d);
});

const VO_BAI = `<div class="out">test&gt; const h = db.hello(); ({ setName: h.setName })
{
  setName: 'rs0',
  ok: true, // chú thích
  n: 16777216
}</div>
<pre><code class="language-javascript">rs0 [direct: primary] test&gt; show dbs            // liệt kê
rs0 [direct: primary] ctshop&gt; db.orders.find()</code></pre>
<div class="out">ch5&gt; db.don.aggregate([
...   { $match: { a: 'b' } },
... ])
[ { _id: 1 } ]</div>
<div class="out">ctshop=# SELECT id FROM orders;
 id
----
 7
(1 row)</div>
<div class="out">127.0.0.1:6379&gt; SET k "v" EX 60
OK</div>
<div class="out">$ docker compose ps
NAME      STATUS
a   Up 6 seconds (healthy)
b   Exited (1) 2 seconds ago
Tests: 0 failed</div>`;

test('mongosh, psql, redis: dấu nhắc mờ, lệnh theo ngôn ngữ của vỏ, kết quả theo kiểu dữ liệu', async () => {
  const moi = await toMauHtml(VO_BAI);
  assert.equal(goMau(moi), VO_BAI);
  assert.match(moi, /class="out mau-xong vo-mongosh"><span class="mau-dl"><span class="mau-phu mau-nhac">test&gt; <\/span><span class="mau-co">const<\/span>/);
  assert.match(moi, /<span class="mau-co">setName<\/span>: <span class="mau-giatri">'rs0'<\/span>/);
  assert.match(moi, /<span class="mau-giatri">true<\/span>, <span class="mau-phu">\/\/ chú thích/);
  assert.match(moi, /<pre class="mau-xong vo-mongosh">/);
  assert.match(moi, /mau-nhac">rs0 \[direct: primary\] test&gt; <\/span><span class="mau-lenh">show/, 'chữ direct không phải từ khoá');
  assert.match(moi, /<span class="mau-phu mau-nhac">\.\.\. <\/span> {2}\{ <span class="mau-co">\$match/, 'dòng nối vẫn là lệnh');
  assert.match(moi, /vo-psql.*?mau-nhac">ctshop=# <\/span><span class="mau-co">SELECT/s);
  assert.match(moi, /vo-redis.*?mau-nhac">127\.0\.0\.1:6379&gt; <\/span><span class="mau-lenh">SET/s);
  assert.match(moi, /<span class="mau-duoc">Up<\/span>.*<span class="mau-duoc">healthy<\/span>/);
  assert.match(moi, /<span class="mau-loi">Exited \(1\)<\/span>/);
  assert.doesNotMatch(moi, /mau-loi">failed/, '"0 failed" không phải hỏng');
});

test('lệnh dài xuống dòng khi hiển thị, không thêm ký tự nào vào lệnh', async () => {
  const l = `for i in $(seq 1 30); do s=$(docker inspect -f '{{.State.Health.Status}}; x' mgo-lab); [ "$s" = healthy ] && break; sleep 2; done; docker compose -p mgo ps`;
  const manh = [0, ...choNgat(l), l.length]; const dong = manh.slice(1).map((x, i) => l.slice(manh[i], x));
  assert.deepEqual(dong, ['for i in $(seq 1 30); ', `do s=$(docker inspect -f '{{.State.Health.Status}}; x' mgo-lab); `, '[ "$s" = healthy ] && break; ', 'sleep 2; ', 'done; ', 'docker compose -p mgo ps']);
  assert.deepEqual(choNgat('ls; pwd'), []);
  const html = `<div class="out">$ ${l.replace(/&/g, '&amp;')}\nxong</div>`;
  const moi = await toMauHtml(html);
  assert.equal(goMau(moi), html);
  assert.equal((moi.match(/<span class="mau-xuong"><\/span>/g) ?? []).length, 5);
});

test('thẻ của bài vắt ngang lệnh: vẫn tô, chỉ không đóng khung', async () => {
  const html = '<div class="out"><strong>$ ls -l</strong>\n$ pwd\n/home</div>';
  const moi = await toMauHtml(html);
  assert.equal(goMau(moi), html);
  assert.equal((moi.match(/mau-dl/g) ?? []).length, 1);
});

test('HTML hỏng hoặc quá cỡ: xong nhanh, chữ gốc còn nguyên', async () => {
  const n = 40_000;
  const ca: Record<string, string> = {
    'code không đóng': '<code>x '.repeat(n), 'pre không đóng': '<pre>x '.repeat(n), 'out không đóng': '<div class="out">$ ls '.repeat(n), 'code shell không đóng': '<code class="language-bash">$ ls '.repeat(n),
    'span không đóng rồi mã': `${'<span>'.repeat(n)}${'<code>ls</code>'.repeat(5000)}`, 'thẻ đóng lạc loài': `${'<p>'.repeat(n)}${'</li>'.repeat(n)}<code>ls</code>`,
    'thẻ cụt': `<code>ls</code>${'<code class="'.repeat(n)}`, 'một dòng dài': `<div class="out">${'a.b-c/'.repeat(9000)}</div>`, 'khối khổng lồ': `<pre>${'x y '.repeat(200_000)}</pre>`, 'cả bài khổng lồ': `<code>ls</code>${'chữ '.repeat(600_000)}`,
  };
  for (const [ten, s] of Object.entries(ca)) {
    // Đo thời gian CPU, không đo đồng hồ: máy chạy test đang bận thì đồng hồ nói sai.
    const t = process.cpuUsage(); const moi = await toMauHtml(s); const het = process.cpuUsage(t).user / 1000;
    assert.equal(goMau(moi), s, ten); assert.ok(het < 3000, `${ten}: ${Math.round(het)} ms CPU`);
  }
});
