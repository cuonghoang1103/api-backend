/**
 * jgc-10-1 — Jenkins & GitLab CI · Chapter 10 · Lesson 10.1 "Backing up and upgrading Jenkins without losing a weekend"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s10-operating-ci-platforms.mjs
 * › jgc-10-1-sao-luu-nang-cap. Mã/lệnh/YAML chép nguyên (${…} thật viết \${…}, \( của jq viết \\(). Output 01-sao-luu,
 * 02-kiem-phuc-hoi, 03-lts, 07-soi-compose, 04-so-sanh, mô phỏng quay lui, 06-rpo, docker giả in TIẾNG VIỆT ⇒ vẽ lại bảng/hình
 * tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Docker/Jenkins thật: bài ghi "Not run" ⇒ terminal "reference".
 */
import { lamDeck, sql, yml, sh, two, three, box, icards, cmp, layers, steps, vsd, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-10-1', code: 'JGC 10.1', title: 'Backing up and upgrading Jenkins without losing a weekend', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const js = (src, o = {}) => sql(src, { lang: 'javascript', ...o });

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;

function boxRow(items, o = {}) {
  const { w = 1110, bh = 80, gap = 26, fs = 19, dfs = 15, id = 'b101' } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = bh + 14 + nd * (dfs + 5) + 6;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">${MK(id)}`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 - 4}" text-anchor="middle" font-size="${fs - 4}" font-weight="700" fill="#777">${it.n}</text>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 + 20}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${bh + 26 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${bh / 2 + 2}" x2="${x + bw + gap - 3}" y2="${bh / 2 + 2}" stroke="${N}" stroke-width="3" marker-end="url(#${id})"/>`;
  });
  return s + '</svg>';
}

/* Cây JENKINS_HOME giả: giữ / bỏ / cất riêng. */
function homeTree() {
  const rows = [
    ['config.xml', 'k'], ['credentials.xml', 'k'], ['secrets/master.key', 'a'], ['secrets/hudson.util.Secret', 'k'],
    ['jobs/labflow-test/config.xml', 'k'], ['jobs/labflow-test/nextBuildNumber', 'k'], ['jobs/labflow-test/builds/41/log', 'k'],
    ['plugins/git.jpi', 'k'], ['plugins/git/WEB-INF/x.class', 's'], ['workspace/labflow-test/app.js', 's'], ['war/index.html', 's'],
  ];
  const W = 520, rh = 27, H = rows.length * rh + 8;
  const st = { k: [G, '✓', 'in the archive'], s: ['#999', '✗', 'skipped (rebuildable)'], a: [R, '🔑', 'stored APART'] };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([p, k], i) => {
    const [m, g, lab] = st[k], y = 4 + i * rh;
    s += `<rect x="0" y="${y}" width="${W}" height="${rh - 3}" rx="5" fill="${hx(m)}12"/>`;
    s += `<text x="12" y="${y + 17}" font-size="15" font-weight="800" fill="${m}">${g}</text>`;
    s += `<text x="40" y="${y + 17}" font-size="14.5" font-family="Menlo,monospace" fill="${k === 's' ? '#999' : '#333'}"${k === 's' ? ' text-decoration="line-through"' : ''}>${p}</text>`;
    s += `<text x="${W - 10}" y="${y + 17}" text-anchor="end" font-size="13" font-weight="700" fill="${m}">${lab}</text>`;
  });
  return s + '</svg>';
}

/* Mạng cô lập: trình duyệt → cửa vào → jenkins-thu. */
function netFig() {
  const W = 470, H = 360;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('n101')}`;
  s += `<rect x="10" y="150" width="450" height="205" rx="14" fill="#f3ecfa" stroke="${P}" stroke-width="2" stroke-dasharray="7 5"/>`;
  s += `<text x="30" y="345" font-size="15" font-weight="800" fill="${P}">network co-lap · internal: true</text>`;
  s += `<rect x="10" y="64" width="450" height="66" rx="14" fill="#fff7ef" stroke="${O}" stroke-width="2" stroke-dasharray="7 5"/>`;
  s += `<text x="252" y="84" font-size="15" font-weight="800" fill="${O}">network ra-may (way out)</text>`;
  const bx = (x, y, w, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="58" rx="11" fill="#fff" stroke="${m}" stroke-width="2.4"/><text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${t}</text><text x="${x + w / 2}" y="${y + 46}" text-anchor="middle" font-size="13.5" fill="#555">${s2}</text>`;
  s += bx(130, 2, 210, B, '1 · your browser', '127.0.0.1:8082');
  s += bx(110, 96, 250, O, '2 · cua-vao (nginx)', 'on both networks, forwards in');
  s += bx(90, 240, 290, P, '3 · jenkins-thu', 'no SSH, webhook, registry, Internet');
  s += `<line x1="235" y1="60" x2="235" y2="92" stroke="${N}" stroke-width="3" marker-end="url(#n101)"/>`;
  s += `<line x1="235" y1="154" x2="235" y2="236" stroke="${N}" stroke-width="3" marker-end="url(#n101)"/>`;
  s += `<text x="250" y="200" font-size="13.5" fill="#555">proxy_pass http://jenkins-thu:8080</text>`;
  s += `<text x="235" y="320" text-anchor="middle" font-size="15" font-weight="800" fill="${R}">✗ no route out</text>`;
  return s + '</svg>';
}

/* Hai volume khi quay lui. */
function volFig() {
  const W = 1110, H = 130;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('v101')}`;
  const v = (x, m, g, t, s2) => `<rect x="${x}" y="30" width="430" height="92" rx="14" fill="${hx(m)}12" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + 22}" y="66" font-size="22" font-weight="800" fill="${m}">${g} ${t}</text><text x="${x + 22}" y="98" font-size="15.5" fill="#444">${s2}</text>`;
  s += v(0, R, '✗', 'jgc-lab_jenkins_home', 'The upgraded, broken volume — leave it, do not delete.');
  s += v(680, G, '✓', 'jgc-lab_jenkins_home_lui', 'New volume: pre-upgrade archive + master.key.');
  s += `<rect x="470" y="4" width="170" height="40" rx="9" fill="#eef4fa" stroke="${B}" stroke-width="2"/><text x="555" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="${B}">compose.yaml</text>`;
  s += `<path d="M640,24 C680,24 700,40 720,56" fill="none" stroke="${G}" stroke-width="3" marker-end="url(#v101)"/>`;
  s += `<path d="M470,24 C430,24 420,40 404,56" fill="none" stroke="#bbb" stroke-width="2.4" stroke-dasharray="6 5"/>`;
  s += `<text x="555" y="80" text-anchor="middle" font-size="14" fill="#555">points to the new one</text><text x="555" y="100" text-anchor="middle" font-size="14" fill="#555">(“lui” = rollback)</text>`;
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 10 — Operating CI platforms', bai: '10.1' }, [
  { cover: true, t: 'Backing up and upgrading<br>Jenkins without<br>losing a weekend', sub: 'A Jenkins upgrade is safe when you know<br>the way back before you press the button.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Back up so that a <b>restore really works</b>; pick the right release; rehearse on an <b>isolated copy</b>; go back when it fails</li>
<li>Write a <b>one-page upgrade ticket</b> your mentor can approve</li>
</ul>
${two(box('An internship situation', 'Friday afternoon, a security advisory for the project’s Jenkins. “Draft an upgrade plan, we review it tomorrow.” Write only “change the image and restart” and a failure costs the whole team a weekend.', 'do2'),
    box('A good plan answers four questions', 'What do we <b>keep</b>? Which release do we <b>move to</b>? Where do we <b>try</b> it? How do we <b>go back</b>?', 'xanh'))}
${box('↪ Deploy VPS 10.2 · Docker 7.5 · this course 1.3, 5.3', 'A backup is worth something only after a test restore; container data lives in a volume. 1.3 = what is inside JENKINS_HOME, 5.3 = upgrading plugins — joined here into one controller upgrade with a way back.', 'lam')}` },

  { t: 'Repairing the dispatch office while cars drive', body: `
${box('Analogy', 'The controller is a taxi dispatch office; an upgrade replaces the dispatch computer. A professional does not pull the plug: they copy the books, set up the new machine next door, book a quiet hour, and keep the old machine ready.', 'lam')}
${boxRow([
    { n: '1 · Keep', t: 'Backup + manifest', d: ['Archive the data, record', 'the core version, store', 'the key apart.'], m: B },
    { n: '2 · Choose', t: 'Target LTS', d: ['Read the upgrade', 'guide, check Java.'], m: O },
    { n: '3 · Rehearse', t: 'Isolated copy', d: ['Restore from the archive', 'of step 1, run the', 'new image.'], m: P },
    { n: '4 · Upgrade', t: 'Announced slot', d: ['Wait for builds, take a', 'last backup, change', 'the image.'], m: G },
    { n: '5 · Decide', t: 'Keep or go back', d: ['Not passing at the', 'deadline = go back,', 'no “one more fix”.'], m: R },
  ], { fs: 21, dfs: 17, bh: 110 })}
${icards([
    ['box', 'What do we keep?', 'step 1', B],
    ['tag', 'Which release?', 'step 2', O],
    ['search', 'Where do we try it?', 'step 3', P],
    ['history', 'How do we go back?', 'step 5', R],
  ], 4)}` },

  { t: 'Back up the right parts', body: two(
    vsd('<p style="margin:0;font-size:19px">configuration, <b>jobs/</b>, plugin files <b>.jpi/.hpi</b>, <b>secrets/</b></p>', '<p style="margin:0;font-size:19px">war/, cache/, tools/, workspace/ — rebuildable</p>', '✓ Keep', '✗ Skip').replace('class="sai"', 'class="dung_"').replace('class="dung"', 'class="sai"').replace('class="dung_"', 'class="dung"') +
    box('secrets/master.key', 'The root key that opens every secret. The Jenkins backup page: <b>never include it in your backup</b> — keep it somewhere else.', 'do2') +
    box('New here: the manifest', 'When you go back, the first question is “which Jenkins version was this archive taken from?”. Not recorded ⇒ you are guessing.', 'lam'),
    layers([
      { t: 'main archive', s: 'Compressed JENKINS_HOME without rebuildable files and without master.key.', i: 'box', mau: B },
      { t: 'manifest', s: 'Core version, Docker image name, plugin list, checksums (a file’s “fingerprint”).', i: 'list', mau: O },
      { t: 'master.key', s: 'Another place: whoever reads the archive cannot automatically read it.', i: 'key', mau: R },
      { t: 'off the machine', s: 'If the controller’s disk dies, a copy on it dies too (Deploy VPS 10.7).', i: 'cloud', mau: G },
    ], { kw: 0, doc: true })) },

  { t: 'Try it 1: backup with a manifest', body: tw(
    js(`const keKhai = {
  core,
  image: \`jenkins/jenkins:\${core}-jdk21\`,
  plugins: ['git:5.11.0'],
  files: Object.fromEntries(tep.map((p) => [p, sha(\`\${home}/\${p}\`)])),
};`, { fs: 12.5 }) +
    `<p class="cap" style="margin:0">b101/01-sao-luu.mjs (excerpt; keKhai = manifest; on a real Jenkins these values come from the API). Its skip pattern drops war/, cache/, tools/, workspace/, unpacked plugin folders and secrets/master.key. 00-dung-nha.mjs first builds a small FAKE JENKINS_HOME in nha/. Node 22 + tar.</p>` +
    tt(['node 01-sao-luu.mjs', 'Prints'], [
      ['core · image', '2.568.3 · jenkins/jenkins:2.568.3-jdk21'],
      ['files in the archive', '<b>7</b>'],
      ['master.key in the archive?', '<span class="xanh">no</span>'],
    ], { fs: 16 }) + `<p class="cap" style="margin:0">Real run: macOS arm64, Node 26.8.1. ${TR}. Also writes goi/ke-khai.json and a .sha256 of the archive.</p>`,
    homeTree() + `<p class="cap" style="margin:0">The fake home and what 01 kept — the seven files are the ones it lists. The plugin list is typed by hand here; on a real Jenkins it comes from the API.</p>`, '1fr 520px') },

  { t: 'Try it 2: the restore is the real test', body: `
${three(box('Run 1 · unpack, forget the key', '<span class="do">MISSING secrets/master.key</span> (put back from where it is stored)', 'do2'),
    box('Run 2 · unpack + put master.key back', '<span class="xanh">PASS: 7 files match their checksums, master.key present</span>', 'xanh'),
    box('Run 3 · one file truncated, one lost', '<span class="do">DIFFERENT jobs/labflow-test/config.xml<br>MISSING jobs/labflow-test/nextBuildNumber</span>', 'do2'))}
<p class="cap" style="margin:0">node 02-kiem-phuc-hoi.mjs — unpacks the archive elsewhere and compares every checksum with the manifest. ${TR} (THIẾU = MISSING, KHÁC = DIFFERENT, ĐẠT = PASS).</p>
${two(box('Read the three runs', 'Run 1 is the price of storing the key apart: the restore procedure needs a “put the key back” step in the <b>runbook</b>. Run 3 catches a truncated file and a lost one that <code>ls</code> alone would not reveal.', 'lam'),
    box('Trap — “the nightly backup job is green, so we have a backup”', 'Green only says the command ended without an error — not that the archive has all files, has the key, or that Jenkins can start from it. Restore into a test Jenkins <b>on a schedule</b> and log in. GitLab.com, 31 Jan 2017: data deleted by mistake on the primary database, several backup mechanisms did not work as assumed.', 'do2'))}` },

  { t: 'When to copy: sao-luu-docker.sh (1/2)', body: `
${sh(`#!/usr/bin/env bash
set -euo pipefail
umask 077
CHE_DO=\${1:-}
if [[ -n $CHE_DO && $CHE_DO != --giu-dung ]]; then
  echo "tham số lạ: $CHE_DO" >&2
  exit 2
fi
COMPOSE=../lab/compose.yaml
VOL=jgc-lab_jenkins_home
IMAGE=$(docker compose -f "$COMPOSE" config --images | grep '^jenkins/jenkins')
OUT="$PWD/sao-luu/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT/goi" "$OUT/khoa-cat-rieng"
echo "$IMAGE" > "$OUT/goi/anh.txt"
docker compose -f "$COMPOSE" stop jenkins
trap 'docker compose -f "$COMPOSE" start jenkins' EXIT`, { title: 'jgc-lab/b101/sao-luu-docker.sh (1/2) — excerpt, comments dropped: “back up the lab Jenkins volume: stop, copy, start again”; --giu-dung = keep Jenkins stopped after a good copy', fs: 12.5, hl: [15, 16] })}
${three(box('Why stop?', 'Jenkins writes related files together; copying while it writes mixes moments.', 'lam'),
    box('Snapshot', 'An instant disk picture: highest consistency (Jenkins docs); usually the infra team’s.', ''),
    box('Stop briefly, copy', 'Lab or small Jenkins: Prepare for Shutdown first, wait for running builds.', 'xanh'))}` },

  { t: 'sao-luu-docker.sh (2/2), tested with a fake docker', body: `
${sh(`docker run --rm --user root -v "$VOL:/src:ro" -v "$OUT:/out" --entrypoint bash "$IMAGE" -c '
  set -euo pipefail
  cd /src
  tar -czf /out/goi/jenkins-home.tgz \\
    --exclude=./war --exclude=./cache --exclude=./tools --exclude=./workspace \\
    --exclude="./plugins/*/*" --exclude=./secrets/master.key .
  cp secrets/master.key /out/khoa-cat-rieng/master.key
'
(cd "$OUT/goi" && shasum -a 256 jenkins-home.tgz > jenkins-home.tgz.sha256)
if [[ $CHE_DO == --giu-dung ]]; then
  trap - EXIT # reached only when every step above succeeded
  echo "Jenkins vẫn đang DỪNG"
fi
echo "xong: $OUT"`, { fs: 12, hl: [11] })}
${tw(tt(['09-thu-giu-dung.sh (fake docker)', 'fake docker does', 'exit'], [
      ['no argument', 'stop · copy done · <b>start</b>', '0'],
      ['--giu-dung, copy OK', 'stop · copy done · “Jenkins is still STOPPED”', '0'],
      ['--giu-dung, copy FAILS', 'stop · copy ERROR · <b>start</b>', '<span class="do">1</span>'],
      ['mistyped --giu-dun', '“unknown argument: --giu-dun”', '<span class="do">2</span>'],
    ], { fs: 13.5, w: [150, 0, 40] }) +
    `<p class="cap" style="margin:0">Fake docker checks the control flow, not the real copy. shellcheck clean · bash -n OK. ${TR}.</p>`,
    box('Not run here (no Docker)', 'On your machine Jenkins stops and restarts by itself, even if the copy fails (trap). Done when <code>tar -tzf</code> lists neither master.key nor workspace/. The archive is a safe: never commit it or send it in chat.', 'lam'), '1fr 400px')}` },

  { t: 'The LTS line: which release to pick', body: two(
    tt(['The number', 'Meaning', 'Docker image tag'], [
      ['2.580 (two parts)', 'weekly', '<code>latest</code> is the weekly line'],
      ['2.580.3 (three parts)', 'LTS: baseline 2.580, minor 3', '<code>2.580.3-jdk21</code> pins the exact release'],
    ], { fs: 17 }) +
    box('Two lines', '<b>Weekly</b> gets new features first. <b>LTS</b> (Long-Term Support) only receives important bug and security fixes — used for production.', 'lam') +
    box('Java is a second gate', 'From LTS <b>2.555.1</b> the controller runs only on <b>Java 21 or 25</b> — and so must agents and CLI clients. The JDK that builds your app is separate.', 'do2'),
    boxRow([
      { n: '~12 weeks', t: 'baseline', d: ['a recent weekly', 'is picked'], m: B },
      { n: '+4 weeks', t: '.1', d: [], m: G },
      { n: '+4 weeks', t: '.2', d: [], m: G },
      { n: '+4 weeks', t: '.3', d: [], m: G },
    ], { w: 540, fs: 18, dfs: 14, bh: 74, gap: 18, id: 'l101' }) +
    `<p class="cap" style="margin:0">Illustration of the LTS page’s rhythm: three minor releases in four-week cycles per baseline.</p>` +
    box('Skipping lines?', 'The upgrade guide is step by step: read <b>every section in between</b>.', 'xanh'), 'r46') },

  { t: '03-lts.mjs: one upgrade, two starting points', body: `
${tt(['node 03-lts.mjs', '2.541.2 (Java 17) → 2.580.3', '2.568.3 (Java 21) → 2.580.3'], [
    ['LTS lines to pass', '<b>3</b>', '<b>1</b>'],
    ['read upgrade guides', 'jenkins.io/doc/upgrade-guide/2.555 · /2.568 · /2.580', 'jenkins.io/doc/upgrade-guide/2.580'],
    ['days between the two releases', '280', '84'],
    ['Java', '<span class="do">BLOCKED: the target needs Java 21 or 25 for the controller and every agent</span>', '<span class="xanh">OK</span>'],
  ], { fs: 18, w: [250] })}
<p class="cap" style="margin:0">First line printed: “2.580 is channel weekly | 2.580.3 is channel LTS”. Release dates typed by hand from jenkins.io/changelog-stable (a snapshot of 9 December 2026). ${TR} (CHẶN = BLOCKED).</p>
${two(box('Forget the agents', 'Upgrade the controller, forget the agents ⇒ they cannot reconnect and builds <b>queue forever</b>.', 'do2'),
    box('Far behind and an urgent advisory?', 'E.g. CVE-2024-23897 (5.3, arbitrary file read through the CLI): apply the advisory’s temporary mitigation <b>now</b> and schedule the upgrade — do not jump blindly across lines in a panic.', 'lam'))}` },

  { t: 'Rehearse on a copy that cannot reach out', body: tw(
    yml(`name: jgc-thu
services:
  jenkins-thu:
    image: jenkins/jenkins:2.580.3-jdk21
    environment:
      TRY_UPGRADE_IF_NO_MARKER: "true"
      PLUGINS_FORCE_UPGRADE: "true"
    volumes:
      - jgc-thu_home:/var/jenkins_home
    networks: [co-lap]
  cua-vao:
    image: nginx:1.28-alpine
    depends_on: [jenkins-thu]
    ports:
      - "127.0.0.1:8082:80"
    volumes:
      - ./cua-vao.conf:/etc/nginx/conf.d/default.conf:ro`, { fs: 12, hl: [10] }) +
    yml(`    networks: [co-lap, ra-may]
volumes:
  jgc-thu_home:
    external: true
networks:
  co-lap:
    internal: true
  ra-may: {}`, { fs: 12, hl: [5, 6] }) +
    `<p class="cap" style="margin:0">nang-cap-thu.compose.yaml — the two variables (5.3): the real upgrade must use exactly what you rehearsed.</p>`,
    netFig() +
    box('Why isolate', 'Real secrets and jobs: a scheduled job could deploy to production.', 'do2'), '1fr 470px') },

  { t: 'Check the file and the archive first', body: two(
    yml(`server {
  listen 80;
  location / {
    proxy_pass http://jenkins-thu:8080;
    proxy_set_header Host $http_host;
  }
}`, { fs: 15 }) + `<p class="cap" style="margin:0">cua-vao.conf (“front door”)</p>` +
    tt(['07-soi-compose.mjs', 'image pinned', 'way out', 'ports'], [
      ['jenkins-thu', '<span class="xanh">yes</span>', '<span class="xanh">no</span>', 'none'],
      ['cua-vao', '<span class="xanh">yes</span>', 'yes', '127.0.0.1:8082:80'],
    ], { fs: 16 }) + `<p class="cap" style="margin:0">Top-level keys: name, services, volumes, networks. Real run (js-yaml). ${TR}.</p>`,
    sh(`== intact archive
jenkins-home.tgz: OK
-> may unpack
== truncated archive
jenkins-home.tgz: FAILED
shasum: WARNING: 1 computed checksum did NOT match
-> STOP, do not unpack`, { title: 'shasum -a 256 -c on the fake archive of try 1 — real run', fs: 14.5, hl: [2, 5] }) +
    `<p class="cap" style="margin:0">Arrow lines ${TR}; shasum lines verbatim.</p>` +
    box('Load the copy from the archive itself', 'Not from the live volume — one effort, two results: you rehearse the upgrade <b>and</b> the restore. Unpack only after <code>jenkins-home.tgz: OK</code>.', 'xanh')) },

  { t: 'Load the copy and start it', body: tw(
    sh(`cd jgc-lab/b101
B="$PWD/sao-luu/REPLACE-WITH-YOUR-FOLDER"
docker volume create jgc-thu_home
(cd "$B/goi" && shasum -a 256 -c jenkins-home.tgz.sha256) &&
docker run --rm --user root -v jgc-thu_home:/dst -v "$B:/in:ro" \\
  --entrypoint bash jenkins/jenkins:2.580.3-jdk21 -c '
    set -e
    tar -xzf /in/goi/jenkins-home.tgz -C /dst
    cp /in/khoa-cat-rieng/master.key /dst/secrets/master.key
    chown -R jenkins:jenkins /dst' &&
docker compose -f nang-cap-thu.compose.yaml up -d
docker compose -f nang-cap-thu.compose.yaml logs -f jenkins-thu`, { title: 'reference — not run (no Docker for this course on the authoring machine)', fs: 13, hl: [4] }),
    box('The &&', 'If the checksum check fails, the chained commands do not run.', 'lam') +
    steps(['Log reaches “Jenkins is ready”', '127.0.0.1:8082 accepts your account', 'The job list is complete', 'Agents <b>offline</b> — correct']) +
    box('Done when', 'You can log in and a <code>curl</code> to jenkins.io from jenkins-thu <b>fails</b>. Already on 2.580.3? Do it as a restore drill.', 'xanh'), '1fr 420px') },

  { t: '“It starts” is not “it passes”', body: `
${sh(`Q='pluginManager/api/json?tree=plugins[shortName,version,active]'
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" "http://127.0.0.1:8080/$Q" > truoc.json
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" "http://127.0.0.1:8082/$Q" > sau.json`, { title: 'reference — not run (no Jenkins). A token replaces the password; never write it into a file', fs: 14 })}
<p class="cap" style="margin:0">You should see two JSON files with a plugins array. Done when <code>jq '.plugins | length' truoc.json sau.json</code> prints two numbers &gt; 0.</p>
${tw(tt(['Made-up practice data', 'truoc.json (before)', 'sau.json (after)'], [
      ['git', '5.7.0 · active', '5.11.0 · active'],
      ['workflow-aggregator', '600.v1 · active', '608.v2 · active'],
      ['mau-plugin-cu', '1.2 · active', '<span class="do">1.2 · active: false</span>'],
      ['mailer', '500.v1 · active', '<span class="do">— gone</span>'],
      ['script-security', '—', '1400.v3 · active'],
    ], { fs: 16.5, w: [200] }) + `<p class="cap" style="margin:0">The two lesson files drawn as one table (before = trước, after = sau).</p>`,
    box('After the plugin list', 'Run a few representative pipelines on a test agent: a test job, a job that uses a credential, a job that uses a shared library.', 'lam'), '1fr 360px')}` },

  { t: '04-so-sanh.sh: two different failures', body: `
${sh(`#!/usr/bin/env bash
# Compare the plugin list BEFORE and AFTER, from two JSON files shaped like the pluginManager API
set -euo pipefail
cd "$(dirname "$0")"

phang() {
  jq -r '.plugins[] | "\\(.shortName) \\(.version) \\(if .active then "chay" else "KHONG-NAP" end)"' "$1" | sort
}

echo "-- khác nhau (< trước, > sau) --"
diff <(phang truoc.json) <(phang sau.json) || true

echo "-- plugin KHÔNG nạp được sau khi nâng --"
jq -r '[.plugins[] | select(.active | not) | .shortName] | if length == 0 then "không có" else .[] end' sau.json

echo "-- plugin biến mất --"
comm -23 <(jq -r '.plugins[].shortName' truoc.json | sort) <(jq -r '.plugins[].shortName' sau.json | sort)`, { title: 'b101/04-so-sanh.sh — needs jq', fs: 12 })}
${tw(sh(`-- plugins NOT loaded after the upgrade --
mau-plugin-cu
-- plugins that disappeared --
mailer`, { title: 'output, last two sections — headings translated', fs: 14, hl: [2, 4] }) +
    `<p class="cap" style="margin:0">The first section (diff) lists the four before and four after lines of the previous table, marked &lt; and &gt; (chay = running, KHONG-NAP = not loaded).</p>`,
    box('Two different failures', 'Present but <b>not loaded</b> breaks the jobs that use it. <b>Vanished</b> raises the question of who removed it, and why.', 'do2'), '1fr 1fr')}` },

  { t: 'Why “put the old image back” is not enough', body: `
${box('Upgrade yes, downgrade no', 'The LTS page: because of how Jenkins stores data, users can generally <b>upgrade but not downgrade</b>. The Docker image only adds and upgrades plugins in the volume, never lowers them — old image on the same volume = old core with new data and plugins.', 'lam')}
${tt(['Simulated way back (fake state: plugin vi-du@2.0 needs core ≥ 2.580.1; tags labflow:42–44 pushed after the upgrade)', 'plugin', 'next build'], [
    ['<b>A</b> · only switch the image back, keep the volume — core 2.568.3 + vi-du@2.0', '<span class="do">BROKEN: needs core ≥ 2.580.1</span>', '#45 → labflow:45'],
    ['<b>B</b> · old image + volume restored from the backup — core 2.568.3 + vi-du@1.0', '<span class="xanh">loads</span>', '<span class="do">#42 → labflow:42 — DUPLICATE of a pushed tag</span>'],
    ['<b>C</b> · as B, then set nextBuildNumber above the numbers used', '<span class="xanh">loads</span>', '<span class="xanh">#45 → labflow:45</span>'],
  ], { fs: 15.5, w: [520] })}
<p class="cap" style="margin:0">SIMULATION, not Jenkins — jenkinsci/docker README (no plugin downgrade), jenkins.io/download/lts (no data downgrade). ${TR}.</p>
${two(box('Option B’s hidden price', 'A new #42 overwrites labflow:42 — “go back to 42” gets a different image. Tag with the <b>SHA</b>.', 'do2'),
    box('cuongthai.com, 23 Sep 2026', 'The script pushed HEAD at push time, not the deployed commit: 26 undeployed commits reached GitHub.', ''))}` },

  { t: 'RPO and RTO: the approver’s two numbers', body: tw(
    tt(['06-rpo.mjs — every input an ASSUMPTION', ''], [
      ['worst RPO (backup every 24 h, 6 builds/h)', '<span class="do"><b>24 h ≈ 144 builds</b> lost from history</span>'],
      ['backup RIGHT BEFORE the upgrade, roll back after 2 h', '<span class="xanh"><b>≈ 12 builds</b></span>'],
    ], { fs: 17, w: [330] }) +
    `<p class="cap" style="margin:0">${TR}.</p>` +
    box('RPO · RTO', '<b>RPO</b> (Recovery Point Objective): how much data time you accept to lose. <b>RTO</b> (Recovery Time Objective): how long an outage you accept.', 'lam') +
    box('True only after a drill', 'The RTO estimate holds only once you have timed a real restore.', 'do2'),
    layers([
      { t: '30 min', s: 'detect and decide to roll back', mau: R },
      { t: '20 min', s: 'download and unpack the archive', mau: O },
      { t: '10 min', s: 'put master.key back, change image, start', mau: B },
      { t: '15 min', s: 'check with sample jobs', mau: G },
      { t: '= 75 min', s: 'estimated RTO', mau: '#404040' },
    ], { kw: 100 }), '1fr 1fr') },

  { t: 'The one-page upgrade ticket', body: two(
    tt(['Upgrade ticket field', 'Example'], [
      ['From → to', '2.568.3 → 2.580.3, Java 21 unchanged'],
      ['Reason', 'Advisory id, or routine upgrade'],
      ['Rehearsed where', 'Isolated copy, plugin diff, sample jobs'],
      ['Time slot and announcer', 'Tuesday evening, team told one day before'],
      ['Pass criteria', 'Login works, agents online, 3 sample jobs green'],
      ['Decision deadline', '<b>Not passing after 45 minutes means go back</b>'],
      ['Way back', 'Old image + the fresh archive + master.key; fix nextBuildNumber'],
    ], { fs: 18.5, w: [210] }),
    icards([
      ['user', 'Name the decider', 'Without a name, at 1 a.m. everyone “tries one more thing”.', R],
      ['clock', 'Early in the week', 'Not Friday afternoon — unless an advisory forces you.', O],
      ['x', 'Do not mix', 'An upgrade with a machine move: disaster-recovery practitioners advise against upgrading while restoring.', B],
    ], 1)) },

  { t: 'The real upgrade: keep the old one stopped', body: `
${boxRow([
    { n: '1', t: 'Plugin list', d: ['truoc.json while', 'Jenkins is still up'], m: B },
    { n: '2', t: 'Prepare for Shutdown', d: ['wait for running', 'builds to finish'], m: O },
    { n: '3', t: 'Back up, stay stopped', d: ['sao-luu-docker.sh', '--giu-dung'], m: R },
    { n: '4', t: 'Edit compose.yaml', d: ['new image + the two', 'rehearsed variables'], m: P },
    { n: '5', t: 'Start the new image', d: ['up -d jenkins'], m: G },
  ], { fs: 18, dfs: 15.5, id: 'u101' })}
${tw(sh(`cd jgc-lab/b101
bash sao-luu-docker.sh --giu-dung

cd ../lab
docker compose up -d jenkins
docker compose logs -f jenkins`, { title: 'reference — not run (no Docker)', fs: 14.5 }),
    box('Why --giu-dung', 'Prepare for Shutdown is gone after a restart: an old Jenkins started again runs cron, webhooks and queued builds — the archive is no longer “right before the upgrade”. Continue only after <b>“Jenkins vẫn đang DỪNG”</b> (still stopped) and <b>“xong: …”</b>; edit image: only then (else anh.txt records the new image).', 'do2') +
    box('Expected', 'Only the jenkins container is recreated, the volume stays. Done when the agent is online and the sample job green. Give up before up -d? <code>docker compose start jenkins</code>.', 'lam'), '1fr 1.4fr')}` },

  { t: 'Going back (1/2): a new volume', body: `
${volFig()}
${sh(`cd jgc-lab/b101
B="$PWD/sao-luu/REPLACE-WITH-YOUR-FOLDER"
IMG=$(cat "$B/goi/anh.txt"); echo "$IMG"
docker compose -f ../lab/compose.yaml stop jenkins
docker volume create jgc-lab_jenkins_home_lui
(cd "$B/goi" && shasum -a 256 -c jenkins-home.tgz.sha256) &&
docker run --rm --user root -v jgc-lab_jenkins_home_lui:/dst -v "$B:/in:ro" \\
  --entrypoint bash "$IMG" -c '
    set -e
    tar -xzf /in/goi/jenkins-home.tgz -C /dst
    cp /in/khoa-cat-rieng/master.key /dst/secrets/master.key
    chown -R jenkins:jenkins /dst'`, { title: 'step 1 — reference, not run. B = the backup taken right before the upgrade', fs: 13 })}
${box('You must see jenkins-home.tgz: OK', 'If you see FAILED, stop here and find another copy of the archive. The broken volume stays untouched for investigation.', 'do2')}` },

  { t: 'Going back (2/2): point Compose at it', body: `
${tw(yml(`services:
  jenkins:
    image: jenkins/jenkins:2.580.3-jdk21   # copy from your anh.txt

volumes:
  jenkins_home:
    name: jgc-lab_jenkins_home_lui
    external: true
  runner_config:`, { fs: 13, hl: [7, 8] }) +
    `<p class="cap" style="margin:0">Step 2 — lab/compose.yaml, only the relevant lines. Remove the two upgrade variables; keep <code>- jenkins_home:/var/jenkins_home</code>.</p>`,
    box('Three names', '<code>jenkins_home:</code> = name inside Compose; <code>name:</code> = real volume; <code>external: true</code> = exists already, do not create.', 'lam') +
    box('Builds already ran on the new version?', 'Set nextBuildNumber above the numbers used (option C).', ''), '1fr 1fr')}
${sh(`cd ../lab
docker compose up -d jenkins
docker inspect -f '{{range .Mounts}}{{.Name}}{{end}}' "$(docker compose ps -q jenkins)"`, { title: 'step 3 — reference, not run', fs: 13.5 })}
${tw(sh(`VOL=jgc-lab_jenkins_home_lui`, { title: 'step 4 — change this line in sao-luu-docker.sh', fs: 15 }),
    box('Else it backs up the broken volume', '…while still reporting success. Done when inspect prints jgc-lab_jenkins_home_lui and the sample job is green.', 'do2'), '1fr 1.3fr')}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com', 'One VPS + Compose + deploy-nha.sh, GitHub Actions for lint/typecheck: no self-run CI server, so <b>no JENKINS_HOME</b> to back up. What matters there is the database and the secret .env on the VPS — this lesson’s work is the real cost of choosing a self-hosted tool.', 'lam') +
    box('JCasC does not replace backups', 'Configuration in Git (5.2) — but build history, the keys in secrets/ and everything clicked by hand exist only in JENKINS_HOME.', 'do2'),
    icards([
      ['tag', 'Pinned LTS image in Git', 'an upgrade is a merge request with a diff and a ticket', B],
      ['cloud', 'Scheduled, off-machine, encrypted', 'few readers; an alert when no new archive appears', G],
      ['clock', 'Regular restore drills', 'measured time written down; follow the LTS rhythm', O],
      ['user', 'Intern, week one', 'summarise the upgrade guide, before/after plugin table, sample jobs on the copy — not press upgrade on production (thinBackup or snapshots elsewhere)', P],
    ], 1)) },

  { t: 'What interviewers ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'What do you keep when backing up Jenkins?', 'JENKINS_HOME: config, jobs, plugins, secrets; skip workspace, war, cache; master.key apart.', 'Why apart? → with the data key one decrypts the secrets', '“Only the Jenkinsfile, it is in Git”'],
    ['Fresher', 'LTS vs weekly?', 'Weekly ships early; LTS picks a baseline ~every 12 weeks, important fixes only — for production.', 'Upgrade once a year then? → no, the jump is long', '“LTS means no upgrades”'],
    ['1–2 yrs', 'The upgrade broke Jenkins?', 'Follow the ticket: at the deadline stop, old image + volume restored from the archive taken right before.', 'Why not only switch the image? → no downgrade', 'Forgetting build numbers and tags repeat'],
    ['3+ yrs', 'Reduce downtime and risk?', 'Pinned image, few plugins, JCasC, automated drills, measured RPO/RTO, separate controllers if needed.', 'Two controllers on one JENKINS_HOME? → they overwrite each other', 'Zero downtime, unmeasured'],
  ], { fs: 18, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>An archive travels with a <b>manifest</b> (core version, checksums); <b>master.key</b> stored apart</li>
<li>Only a <b>test restore</b> proves the archive is usable</li>
<li>Production uses <b>LTS</b>; read every guide section you skip; check <b>Java</b> for controller and agents</li>
<li>Build the test copy <b>from the archive</b>, on an isolated network</li>
<li>The way back = <b>old image + old data</b>, a deadline; mind build numbers and tags</li>
</ul>
${box('Next', '<b>10.2 — Scaling runners and agents</b>: autoscaling, ephemeral machines and cost.', 'lam')}` },
]);
