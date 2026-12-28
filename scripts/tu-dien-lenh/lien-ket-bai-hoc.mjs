#!/usr/bin/env node
/**
 * ⌨️ Từ điển lệnh — sinh `content/tu-dien-lenh/_lien-ket.json`: với mỗi lệnh, những BÀI HỌC trên web (content/courses/**
 * và content/academy/**) thật sự GÕ lệnh đó trong khối mã (<pre>/<code>), xếp theo số lần dùng, ưu tiên khoá "nhà" của
 * nhóm (git → khoá git, docker → khoá docker, lệnh Linux → linux-bash…).
 *
 *   node scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs          # ghi tệp
 *   node scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs --thu    # chỉ in thống kê
 *
 * Luật khớp (tránh nhận nhầm chữ thường như "file", "time", "make"): tách khối mã thành dòng, bỏ dấu nhắc ($ # > PS>),
 * tách tiếp theo | && || ; — một đoạn KHỚP khi nó BẮT ĐẦU bằng đúng chuỗi token của lệnh (cho phép `sudo ` đứng trước)
 * và lệnh một từ phải có thêm tham số phía sau (trừ trong khối <pre>).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const GOC = process.cwd();
const TDL = path.join(GOC, 'content', 'tu-dien-lenh');
const thu = process.argv.includes('--thu');

// Khoá "nhà" theo nhóm — được cộng điểm để bài của khoá chuyên đề đứng đầu.
const KHOA_NHA = {
  'file-thu-muc': ['linux-bash'], 'van-ban': ['linux-bash'], 'tien-trinh': ['linux-bash', 'operating-systems-for-developers'],
  'nguoi-dung-quyen': ['linux-bash'], 'he-thong-goi': ['linux-bash'], 'macos': ['linux-bash', 'ide-va-do-nghe-dev'],
  'powershell': ['linux-bash'], 'cmd': ['linux-bash'], 'git': ['git'], 'docker': ['docker'], 'kubernetes': ['kubernetes'],
  'node-npm': ['nodejs'], 'ssh-tu-xa': ['linux-bash', 'deploy-vps'], 'systemd-log': ['linux-bash', 'log-tu-a-den-z', 'deploy-vps'],
  'mang': ['networking-for-developers', 'linux-bash'], 'deploy-ci': ['deploy-vps', 'github-actions', 'nginx'],
  'bao-mat': ['network-security', 'applied-cryptography', 'devsecops'], 'database': ['postgresql', 'mongodb', 'prisma-orm'],
  'cloud': ['cloud-aws', 'object-storage'], 'ai-dev': ['ai-coding', 'llm-apps'], 'doi-song': ['linux-bash', 'media-processing'],
  'cai-thu-vien': ['nodejs', 'ide-va-do-nghe-dev', 'linux-bash'],
};

// Lệnh là KHÁI NIỆM (không có chuỗi token để khớp) hoặc cần mẫu riêng.
const MAU_RIENG = {
  'chuyen-huong': null, 'ong-dan': null, 'heredoc': /<<-?\s*['"]?EOF/, 'chay-nen': null, 'powershell-env': /\$env:[A-Za-z_]+/,
  'psql-meta': /^\\(?:dt|d\+?|l\+?|dn|du|df|x|timing|c)\b/, 'ssh-tunnel': /^ssh\s+(?:.*\s)?-[LRD]\s?\S/,
  'curl-timing': /^curl\s+(?:.*\s)?-w\s/, 'curl-wttr': /^curl\s+(?:.*\s)?wttr\.in/, 'curl-ip': /^curl\s+(?:.*\s)?(?:ifconfig\.me|icanhazip|ipinfo\.io)/,
  'tail-f': /^tail\s+(?:.*\s)?-[fF]\b/, 'journalctl-u-f': /^journalctl\s+(?:.*\s)?-u\s/, 'nmap-sv': /^nmap\s+(?:.*\s)?-sV\b/,
  'ss-tulpn': /^ss\s+-[a-z]*[tu][a-z]*l[a-z]*p/, 'git-commit-amend': /^git\s+commit\s+(?:.*\s)?--amend/, 'git-push-force': /^git\s+push\s+(?:.*\s)?(?:-f\b|--force)/,
  'node-inspect': /^node\s+(?:.*\s)?--inspect/, 'python-venv': /^python3?\s+-m\s+venv\b/, 'python-http-server': /^python3?\s+-m\s+http\.server/,
  'systemctl-start-stop': /^systemctl\s+(?:--\S+\s+)*(?:start|stop|restart|reload)\s/, 'systemctl-failed': /^systemctl\s+(?:.*\s)?--failed/,
  'journalctl-vacuum': /^journalctl\s+(?:.*\s)?--vacuum/, 'nginx-t': /^nginx\s+-t\b/, 'nginx-reload': /^nginx\s+-s\s+reload/,
  'openssl-s-client': /^openssl\s+s_client\b/, 'openssl-x509': /^openssl\s+x509\b/, 'openssl-req': /^openssl\s+req\b/,
  'openssl-genpkey': /^openssl\s+(?:genpkey|genrsa)\b/, 'openssl-rand': /^openssl\s+rand\b/, 'openssl-dgst': /^openssl\s+dgst\b/, 'openssl-enc': /^openssl\s+enc\b/,
  'gpg-gen-key': /^gpg2?\s+(?:.*\s)?--(?:full-)?gen(?:erate)?-key/, 'gpg-encrypt': /^gpg2?\s+(?:.*\s)?(?:--encrypt|--decrypt|-e\b|-d\b|-c\b|--symmetric)/,
  'gpg-sign': /^gpg2?\s+(?:.*\s)?(?:--sign|--verify|--clearsign|--detach-sign)/, 'gpg-list-keys': /^gpg2?\s+(?:.*\s)?--list-(?:secret-)?keys/,
  'redis-cli-scan': /^redis-cli\s+(?:.*\s)?--scan/, 'redis-cli-bigkeys': /^redis-cli\s+(?:.*\s)?--bigkeys/,
  'testssl': /^(?:\.\/)?testssl(?:\.sh)?\s/, 'hf-auth-login': /^(?:hf\s+auth\s+login|huggingface-cli\s+login)\b/, 'hf-download': /^(?:hf|huggingface-cli)\s+download\b/,
  'claude-p': /^claude\s+(?:.*\s)?-p\b/, 'claude-mcp': /^claude\s+mcp\b/, 'code': /^code\s+(?:\.|-[a-z-]+|\S+\.\S+)/,
  'sshd-t': /^sshd\s+-T\b/, 'xdg-open': /^xdg-open\s/, 'httpie': /^https?\s+(?:GET|POST|PUT|PATCH|DELETE|:\d|[a-z0-9.-]+\.[a-z]{2,})/, 'ncu': /^(?:ncu|npm-check-updates)\b/,
  'cmd-cd': null, 'cmd-rmdir': /^rmdir\s+\/[sq]/i, 'cmd-mkdir': null, 'cmd-type': null, 'cmd-shutdown': /^shutdown\s+\/[srt]/i, 'cmd-whoami': /^whoami\s+\/\w/i,
  'netstat-linux': /^netstat\s+-[a-z]*[tu][a-z]*/, 'prisma-migrate-dev': /^(?:npx\s+)?prisma\s+migrate\s+dev\b/, 'prisma-migrate-deploy': /^(?:npx\s+)?prisma\s+migrate\s+deploy\b/,
  'prisma-migrate-reset': /^(?:npx\s+)?prisma\s+migrate\s+reset\b/, 'prisma-db-push': /^(?:npx\s+)?prisma\s+db\s+push\b/, 'prisma-generate': /^(?:npx\s+)?prisma\s+generate\b/,
  'prisma-studio': /^(?:npx\s+)?prisma\s+studio\b/, 'systemctl-status': /^systemctl\s+(?:--\S+\s+)*status\b/,
  // 08/12/2026 — lệnh mới có tên ghép / khái niệm
  'path': null, 'nvm-windows': null, 'ver': null, 'os-release': /^cat\s+\/etc\/os-release\b/, 'ipconfig-getifaddr': /^ipconfig\s+getifaddr\b/,
  'pip-list': /^pip3?\s+(?:list|show)\b/, 'gradle': /^(?:\.\/gradlew|gradlew(?:\.bat)?|gradle)\s/, 'python': /^(?:python3?|py)\s+(?:-[Vcm]\b|\S+\.py\b)/,
  'java': /^javac?\s+(?:-version|-jar|\S+\.java)\b/, 'systemctl-suspend': /^systemctl\s+(?:suspend|hibernate|poweroff|reboot)\b/,
  'restart-computer': /^(?:Restart|Stop)-Computer\b/i, 'start-service': /^(?:Start|Stop|Set)-Service\b/i, 'get-volume': /^Get-(?:Volume|PSDrive)\b/i,
  'wl-copy': /^wl-(?:copy|paste)\b/, 'sestatus': /^(?:sestatus|getenforce|setenforce)\b/, 'brew-cleanup': /^brew\s+(?:cleanup|doctor)\b/,
  'spring-init': /^(?:curl\s+(?:.*\s)?https?:\/\/start\.spring\.io|spring\s+init\b)/, 'powershell-version': /\$PSVersionTable/,
  'set-alias': /^Set-Alias\b/i, 'net': /^net\s+(?:user|start|stop|use|localgroup)\b/i, 'sc': /^sc(?:\.exe)?\s+(?:query|qc|start|stop|config)\b/i,
  'cmd-start': /^start\s+(?:\.|""|https?:)/i, 'clip': /^clip\s*$/i,
};

const ENT = { '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&#96;': '`', '&nbsp;': ' ' };
const giaiMa = (s) => s.replace(/&(?:lt|gt|amp|quot|#39|#96|nbsp);/g, (m) => ENT[m]).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
const boThe = (s) => giaiMa(s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));

/** Các đoạn lệnh trong một bài: [{ doan, pre }] */
function doanLenh(html) {
  const kq = [];
  const them = (khoi, pre) => {
    for (let dong of khoi.split('\n')) {
      dong = dong.trim().replace(/^(?:\$|#|>|PS>|PS [A-Z]:\\[^>]*>|[A-Z]:\\[^>]*>|❯|➜)\s+/, '');
      for (const d of dong.split(/\s*(?:\|\||&&|\||;)\s*/)) {
        const s = d.trim().replace(/^sudo\s+(?:-\S+\s+)*/, '');
        if (s) kq.push({ doan: s, pre });
      }
    }
  };
  for (const m of html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi)) them(boThe(m[1]), true);
  const khongPre = html.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '');
  for (const m of khongPre.matchAll(/<code\b[^>]*>([\s\S]*?)<\/code>/gi)) them(boThe(m[1]), false);
  return kq;
}

function mauCua(l) {
  if (l.slug in MAU_RIENG) return MAU_RIENG[l.slug];
  const ten = l.ten.replace(/\s*\(.*\)\s*$/, '').trim();
  if (!ten || /[|<>&$]/.test(ten)) return null;
  const tok = ten.split(/\s+/).map((t) => t.replace(/[.*+?^${}()[\]\\]/g, '\\$&'));
  const motTu = tok.length === 1;
  const re = new RegExp(`^${tok.join('\\s+')}(?=$|\\s)`, /^[A-Z]/.test(ten) || l.nhom === 'cmd' ? 'i' : '');
  return { re, motTu, tuDau: ten.split(/\s+/)[0].toLowerCase() };
}

const vi = (s) => { const p = String(s ?? '').split('|||'); return (p[1] ?? p[0]).replace(/\s+/g, ' ').trim(); };

// Gom các đoạn giống nhau rồi xếp theo từ đầu tiên: mỗi lệnh chỉ so với đoạn mở đầu bằng đúng từ đó (trước 28/12 so với
// mọi đoạn của mọi bài, chạy vài phút). Gom ngay lúc đọc bài để không giữ hàng triệu đoạn trong bộ nhớ.
const dsBai = []; // { k, b } theo số thứ tự bài
const gom = new Map(); // đoạn → [[số thứ tự bài, lần gõ trong <pre>, lần gõ ngoài <pre>], …]
function gomBai(k, b, html) {
  const i = dsBai.push({ k, b }) - 1;
  for (const { doan, pre } of doanLenh(html)) {
    let o = gom.get(doan);
    if (!o) gom.set(doan, (o = []));
    let x = o[o.length - 1];
    if (x?.[0] !== i) o.push((x = [i, 0, 0]));
    x[pre ? 1 : 2]++;
  }
}

async function napKhoa() {
  const tep = [];
  for (const d of ['courses', 'academy']) {
    const th = path.join(GOC, 'content', d);
    for (const f of fs.readdirSync(th)) if (f.endsWith('.mjs') && !f.startsWith('_')) tep.push(path.join(th, f));
  }
  const khoa = [];
  const hong = [];
  for (const f of tep) {
    try {
      const m = (await import(pathToFileURL(f).href)).default;
      if (!m?.course?.slug || !Array.isArray(m.sections)) continue;
      if (m.course.status && m.course.status !== 'PUBLISHED') continue;
      const k = { slug: m.course.slug, ten: vi(m.course.title), bai: [] };
      for (const s of m.sections) for (const b of s.lessons ?? []) {
        if (!b?.slug || typeof b.content !== 'string' || !b.content) continue;
        const x = { slug: b.slug, ten: vi(b.title) };
        k.bai.push(x);
        gomBai(k, x, b.content);
      }
      khoa.push(k);
    } catch (e) { hong.push(`${path.relative(GOC, f)}: ${e.message}`); }
  }
  // Khoá nạp hỏng mà bỏ qua thì liên kết của cả khoá biến mất không ai hay (28/12/2026) ⇒ dừng, không ghi tệp.
  if (hong.length) { console.error(`DỪNG: ${hong.length} khoá không nạp được\n${hong.join('\n')}`); process.exit(1); }
  return khoa;
}

const nhom = JSON.parse(fs.readFileSync(path.join(TDL, '_nhom.json'), 'utf8')).nhom;
const lenh = nhom.flatMap((g) => {
  const f = path.join(TDL, `${g.id}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).lenh.map((l) => ({ ...l, nhom: g.id })) : [];
});
const khoa = await napKhoa();
console.error(`${khoa.length} khoá, ${khoa.reduce((a, k) => a + k.bai.length, 0)} bài, ${lenh.length} lệnh`);

const moiDoan = [...gom];
const theoTuDau = new Map();
for (const x of moiDoan) {
  const t = x[0].split(/\s+/)[0].toLowerCase();
  if (!theoTuDau.has(t)) theoTuDau.set(t, []);
  theoTuDau.get(t).push(x);
}

// Chiều ngược lại: khoá → bài → MỌI lệnh bài đó gõ (không cắt 5 bài như `baiHoc`) — ô "Lệnh trong bài này" của trang học.
const theoBai = {};
const baiHoc = {};
let coLink = 0;
for (const l of lenh) {
  const mau = mauCua(l);
  if (!mau) continue;
  const re = mau instanceof RegExp ? mau : mau.re;
  const motTu = mau instanceof RegExp ? false : mau.motTu;
  const nha = KHOA_NHA[l.nhom] ?? [];
  const demBai = new Map(); // số thứ tự bài → số lần gõ
  for (const [doan, o] of mau instanceof RegExp ? moiDoan : theoTuDau.get(mau.tuDau) ?? []) {
    const m = doan.match(re);
    if (!m) continue;
    // `file` đứng một mình trong câu ⇒ chỉ tính khi nằm trong khối <pre>.
    const tinhNgoai = !(motTu && doan.length <= m[0].length + 1);
    for (const [i, soPre, soNgoai] of o) {
      const n = soPre + (tinhNgoai ? soNgoai : 0);
      if (n) demBai.set(i, (demBai.get(i) ?? 0) + n);
    }
  }
  const ung = [...demBai].sort((a, b) => a[0] - b[0]).map(([i, n]) => {
    const { k, b } = dsBai[i];
    return { k, b, n, d: n + (nha.includes(k.slug) ? 6 + (nha.length - nha.indexOf(k.slug)) * 2 : 0) };
  });
  for (const u of ung) ((theoBai[u.k.slug] ??= {})[u.b.slug] ??= []).push([l.slug, u.n]);
  ung.sort((a, b) => b.d - a.d);
  const chon = []; const demKhoa = {};
  for (const u of ung) {
    if ((demKhoa[u.k.slug] ?? 0) >= 2) continue;
    demKhoa[u.k.slug] = (demKhoa[u.k.slug] ?? 0) + 1;
    chon.push({ khoa: u.k.slug, tenKhoa: u.k.ten, bai: u.b.slug, tenBai: u.b.ten, url: `/courses/${u.k.slug}/learn?lessonSlug=${encodeURIComponent(u.b.slug)}` });
    if (chon.length >= 5) break;
  }
  if (chon.length) { baiHoc[l.slug] = chon; coLink++; }
}
console.error(`${coLink}/${lenh.length} lệnh có bài học liên kết`);
if (thu) {
  for (const s of ['grep', 'git-rebase', 'docker-compose-up', 'kubectl-apply', 'chmod', 'psql', 'ssh', 'curl']) console.log(s, JSON.stringify(baiHoc[s]?.slice(0, 3)));
} else {
  fs.writeFileSync(path.join(TDL, '_lien-ket.json'), `${JSON.stringify({ sinhBoi: 'scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs', baiHoc }, null, 0)}\n`);
  console.error('đã ghi content/tu-dien-lenh/_lien-ket.json');
  // Lệnh ĐẶC TRƯNG của bài đứng trước: gõ nhiều trong bài này mà ít bài khác dùng (echo, cat có ở khắp nơi ⇒ xuống cuối).
  // Bằng điểm thì theo tên để tệp không đổi giữa hai lần chạy.
  const soBai = {};
  for (const k of Object.values(theoBai)) for (const b of Object.values(k)) for (const [x] of b) soBai[x] = (soBai[x] ?? 0) + 1;
  const diem = ([x, n]) => (1 + Math.log(n)) * Math.log(dsBai.length / soBai[x]);
  const khoaXep = {};
  for (const k of Object.keys(theoBai).sort()) {
    khoaXep[k] = {};
    for (const b of Object.keys(theoBai[k]).sort()) {
      khoaXep[k][b] = theoBai[k][b].sort((x, y) => diem(y) - diem(x) || x[0].localeCompare(y[0])).slice(0, 60).map((x) => x[0]);
    }
  }
  fs.writeFileSync(path.join(TDL, '_bai-hoc.json'), `${JSON.stringify({ sinhBoi: 'scripts/tu-dien-lenh/lien-ket-bai-hoc.mjs', khoa: khoaXep })}\n`);
  console.error('đã ghi content/tu-dien-lenh/_bai-hoc.json');
}
