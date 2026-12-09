/**
 * jgc-11-3 — Jenkins & GitLab CI · Chapter 11 · Lesson 11.3 "Telling your pipeline story: a portfolio repo and a two-minute walkthrough"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s11-interviews.mjs › jgc-11-3-cau-chuyen.
 * Lệnh / mẫu README / JSON chép nguyên (bỏ dòng trống/chú thích ở chỗ ghi "excerpt"; cú pháp ${…} thật viết \${…}). Output
 * (gop-ho-so.sh, test/smoke, 02-lich-su + gitleaks, 01-kiem, so-do.mjs, do.mjs, so-sanh.mjs) có TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh
 * đúng từng dòng/số, ghi "Vietnamese output translated"; dòng gitleaks/curl tiếng Anh giữ nguyên. Lệnh lên GitHub/GitLab bài ghi
 * "Not run" ⇒ terminal "reference". Khối mã ≥ 12.5 px, ≤ 18 dòng (luật điều phối 09/12).
 */
import { lamDeck, yml, sql, sh, two, three, box, c, icards, cmp, layers, timeline, glPipe, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-11-3', code: 'JGC 11.3', title: 'Telling your pipeline story: a portfolio repo and a two-minute walkthrough', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* flow() thấp (hộp cao h - 8) — flow() của khuôn cố định 96 px. */
function flowH(items, { w = 1110, h = 80, fs = 17 } = {}) {
  const n = items.length, gap = 36, bw = (w - gap * (n - 1)) / n, bh = h - 8;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="mtH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || '#336791');
    s += `<rect x="${x + 2}" y="4" width="${bw - 4}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="${h / 2 - 2}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${x + bw / 2}" y="${h / 2 + 18}" text-anchor="middle" font-size="${fs - 4}" fill="#555">${it.s}</text>`;
    if (i < n - 1) s += `<line x1="${x + bw + 2}" y1="${h / 2}" x2="${x + bw + gap - 4}" y2="${h / 2}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mtH)"/>`;
  });
  return s + '</svg>';
}

/* Trung vị trước/sau/gian lận dạng thanh. */
const doFig = () => {
  const W = 470, H = 190, rows = [['truoc (before) · 8 tests', 1.13, R], ['sau (after) · 8 tests', 0.32, G], ['gian-lan (cheating) · 2 tests', 0.32, O]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([t, v, m], i) => {
    const y = 8 + i * 58, w = v * 300;
    s += `<text x="0" y="${y + 14}" font-size="15" font-weight="700" fill="#333">${t}</text>`;
    s += `<rect x="0" y="${y + 22}" width="${w}" height="24" rx="4" fill="${m}"/><text x="${w + 8}" y="${y + 40}" font-size="15" font-weight="700" fill="${m}">${v.toFixed(2)} s</text>`;
  });
  s += `<text x="${W}" y="${H - 2}" text-anchor="end" font-size="13" fill="#777">median of 7 runs · illustration of the numbers</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 11 — Interviews', bai: '11.3' }, [
  { cover: true, t: 'Telling your pipeline story', sub: 'A repository that runs, one diagram and one number with evidence<br>speak for you better than “knows CI/CD” on a CV.' },

  { t: 'What you will get from this lesson', body: `
<p style="margin:0;font-size:24px">You ported LabFlow’s pipeline to three platforms. Now turn it into something others can <b>check</b> — you finish with a draft of all four:</p>
${icards([
    ['git', 'A public repository', 'One app, three shells, one set of scripts — safe to publish.', B],
    ['map', 'A one-page diagram', 'Where the stop before deploy is visible at a glance.', P],
    ['chart', 'Honest numbers', 'Before/after, with method and raw data.', G],
    ['chat', 'A two-minute walkthrough', 'One path, timed, claiming only what you did.', O],
  ], 4)}
${box('↪ Already covered', 'Interview prep 1.3: pinned repositories, README and commit history backing your CV · Interview prep 2.2: STAR stories · GitHub Actions 7.3: the same workflow takes a different time on every run. Here: only what is specific to a pipeline portfolio.', 'lam')}` },

  { t: 'A show flat, not a brochure', body: `
${box('The analogy', 'Anyone can print a leaflet saying “bright and airy home”. In a show flat the visitor turns on the tap and the lights. <b>“Proficient in Jenkins and GitLab CI”</b> on a CV is the leaflet; a repository people can open, read and see proof that it ran is the show flat.', 'lam')}
<p style="margin:0;font-weight:700">An interviewer has no time to read all your code — answer four questions, in this order:</p>
${flowH([
    { t: '1 · What does it do?', s: 'first three README lines', mau: B },
    { t: '2 · What does it look like?', s: 'a one-page diagram', mau: P },
    { t: '3 · Did it really run?', s: 'a status table, links or logs', mau: G },
    { t: '4 · What did you improve?', s: 'one number, method, raw data', mau: O },
  ], { h: 84, fs: 17.5 })}
<p class="cap" style="margin:0">Illustration of the lesson’s four questions.</p>
${box('An intern’s first week', 'The same four things, on someone else’s pipeline: read it, draw it, ask whether it is green or red, then report whether a change was worth it.', 'xanh')}` },

  { t: 'One app, three shells, one set of scripts', body: two(
    layers([
      { t: 'GitHub Actions reads', s: '.github/workflows/release.yml', i: 'git', mau: '#24292f' },
      { t: 'GitLab CI reads', s: '.gitlab-ci.yml at the repository root', i: 'file', mau: P },
      { t: 'Jenkins reads', s: 'Jenkinsfile and Jenkinsfile.deploy (path set in the job)', i: 'gear', mau: '#d33833' },
      { t: 'Each shell writes its own', s: 'triggers, image build/push, approval or click, lock, secret injection', i: 'layers', mau: O },
      { t: 'All three call', s: 'ci/*.sh: test, smoke, scan, deploy', i: 'term', mau: G },
      { t: 'Application', s: 'src/, test/, Dockerfile, package.json', i: 'box', mau: B },
    ], { kw: 0, doc: true }),
    box('Not three copied folders', 'In 9.4 the four scripts in ci/ were <b>byte-for-byte identical</b> on all three platforms. Keep it so: each platform has a “shell” (its pipeline file); test, smoke, scan and deploy live in the shared <code>ci/*.sh</code>.', 'lam') +
    box('Still per platform', 'Image build/push (docker login/build/push), triggers, approval, the no-overlap lock and SSH key preparation — changing platform means rewriting those.', 'do2') +
    box('smoke', 'Hit a few core routes to see they are alive.', ''), 'r46') },

  { t: 'Step 1 (1/2): merge the three ports', body: two(
    sh(`set -euo pipefail
lab="\${1:?thieu thu muc jgc-lab}"
ho_so="\${2:?thieu thu muc ho so}"
if [ -e "$ho_so" ]; then
  echo "DUNG: $ho_so da ton tai" >&2
  exit 1
fi
mkdir -p "$ho_so/.github/workflows" "$ho_so/ci" "$ho_so/docs"
cp -R "$lab/labflow/src" "$lab/labflow/test" "$ho_so/"
cp "$lab/labflow/Dockerfile" "$lab/labflow/package.json" \\
  "$lab/labflow/.gitignore" "$lab/labflow/.dockerignore" "$ho_so/"
cp "$lab/b91/release.yml" "$ho_so/.github/workflows/release.yml"
cp "$lab/b92/Jenkinsfile" "$lab/b92/Jenkinsfile.deploy" "$ho_so/"
cp "$lab/b93/.gitlab-ci.yml" "$ho_so/"`, { title: 'excerpt (1/2) — application + three shells', fs: 12.5 }) + `<p class="cap" style="margin:0">gop-ho-so.sh (“assemble portfolio”), excerpt — shebang, usage and comment lines dropped (thieu thu muc = missing folder).</p>`,
    sh(`chmod +x gop-ho-so.sh
./gop-ho-so.sh .. ../labflow-ci`, { title: 'run it inside jgc-lab/b113 (npm init -y; npm install js-yaml@4 first)', fs: 13 }) +
    box('Copies only what it names', 'Never a whole folder — so a <b>.env</b>, a practice SSH key or an old <b>.git</b> folder does not travel with it.', 'lam') +
    box('You need', 'jgc-lab with labflow (0.1) and b91, b92, b93 (9.1–9.3); a new jgc-lab/b113 with js-yaml.', ''), 'r64') },

  { t: 'Step 1 (2/2): one shared set of scripts', body: two(
    sh(`for tep in "$lab"/b91/ci/*.sh "$lab"/b92/ci/*.sh "$lab"/b93/ci/*.sh; do
  dich="$ho_so/ci/$(basename "$tep")"
  if [ -e "$dich" ] && ! cmp -s "$tep" "$dich"; then
    echo "DUNG: $(basename "$tep") khac nhau giua hai ban port" >&2
    exit 1
  fi
  cp "$tep" "$dich"
done
chmod +x "$ho_so"/ci/*.sh
echo "Da gop ho so:"
(cd "$ho_so" && find . -type f | sed 's|^\\./||' | LC_ALL=C sort)`, { title: 'excerpt (2/2) — one shared set of scripts', fs: 12.5 }) +
    box('It stops on a conflict', 'Two ports with same-named scripts and different content ⇒ “DUNG” (stop) and exit 1 — the shared ci/ stays one truth.', 'do2'),
    cmp(['“Portfolio assembled:” — 17 files', ''], [
      ['root', '.dockerignore · .gitignore · .gitlab-ci.yml · Dockerfile · Jenkinsfile · Jenkinsfile.deploy · package.json'],
      ['.github/workflows', 'release.yml'],
      ['ci', 'deploy.sh · gop-thu.sh · kiem-sha.sh · scan.sh · smoke.sh · test.sh'],
      ['src · test', 'dat-phong.mjs · server.mjs · dat-phong.test.mjs'],
    ], { fs: 16.5, kw: 150, km: '#404040', hm: ['#404040', '#404040'] }) +
    `<p class="cap" style="margin:0">gop-ho-so.sh on the authoring machine (macOS arm64, Node 26.8.1; inputs = the course lessons’ files), grouped by folder. ${TR}.</p>`, 'r64') },

  { t: 'Run the new repository like a stranger', body: `
${flowH([
    { t: 'a fresh repository', s: 'labflow-ci, just assembled', mau: '#777' },
    { t: './ci/test.sh', s: 'the tests', mau: B },
    { t: './ci/smoke.sh', s: 'start the app, call core routes', mau: O },
    { t: 'SMOKE OK', s: 'the stranger can run it', mau: G },
  ], { h: 84, fs: 18 })}
<p class="cap" style="margin:0">Illustration: the first thing to do with a new repository is run it like a stranger would.</p>
${cmp(['script', 'output (inside labflow-ci, PORT=20441)'], [
      ['./ci/test.sh', '== test LabFlow @ local == · .. · == done =='],
      ['./ci/smoke.sh', '<code>curl: (7) Failed to connect to 127.0.0.1 port 20441 after 0 ms: Couldn\'t connect to server</code>'],
      ['', '200 /health · 200 /api/phong · 200 /api/trung?phong=A1&amp;tu=8&amp;den=10 · <b>SMOKE OK</b>'],
    ], { fs: 17.5, kw: 160, km: '#404040', hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0">Real run on the authoring machine (xong = done). Port from the range reserved for this course.</p>` +
    box('curl: (7) is not a failure', 'smoke.sh asked before the app had opened its port, and <code>--retry</code> asked again. If an interviewer spots it, being able to explain it is enough.', 'xanh')}` },

  { t: 'Push to two places — one platform holds the key', body: two(
    sh(`cd ../labflow-ci
git init -b main
git add .
git status          # read every line before committing
git commit -m "LabFlow: một pipeline trên ba nền"
git remote add github git@github.com:<ten-ban>/labflow-ci.git
git remote add gitlab git@gitlab.com:<ten-ban>/labflow-ci.git
git push github main
git push gitlab main`, { title: 'reference — not run (the authoring machine pushes to no account)', fs: 12.5 }) +
    box('You should see', 'Same first commit in both; Actions lists the release workflow; GitLab creates a pipeline (jobs wait without a tagged runner). Done when both <code>git ls-remote … main</code> match. Create both <b>private</b> first.', 'xanh') +
    box('First push on GitHub', 'release.yml builds (a real image to ghcr.io), scans, deploys — no key yet ⇒ deploy red is expected: “deploy red, not configured”.', 'lam'),
    box('One push wakes two platforms', 'Both holding an SSH key to one server ⇒ two deploys can race: concurrency and resource_group queue only <b>inside</b> their platform (cuongthai.com, <b>3 July 2026</b>: the feed returned <b>500</b>). Let <b>one</b> platform hold the key (or none).', 'do2') +
    `<p style="margin:0;font-weight:700;font-size:17.5px">GitHub: a missing <code>production</code> environment is auto-created with no reviewer; on Free/Pro/Team required reviewers need a <b>public</b> repo. So:</p>` +
    stp(['pass the four checks, make it public', 'create production, add a reviewer', 'rerun: see deploy stop (Reject)', 'only then add the deploy key'], 16.5), 'r64') },

  { t: 'Before “Public”: deleted is not gone', body: two(
    icards([
      ['history', '1 · Git history', 'A secret deleted from the files is still in old commits.', R],
      ['server', '2 · Infrastructure details', 'Server IPs, emails, internal names — scanners usually do not treat them as secrets.', O],
      ['eye', '3 · Logs and artifacts', 'With a public repository, outsiders may read CI logs.', P],
      ['user', '4 · Other people’s rights', 'Company, client, team code: not yours alone.', B],
    ], 1),
    cmp(['02-lich-su.mjs + REAL gitleaks 8.30.1', 'output'], [
      ['<code>gitleaks dir</code> → exit code 0', 'INF scanned ~7 bytes (7 bytes) in 2.1ms<br>INF no leaks found'],
      ['<code>gitleaks git</code> → exit code 3', 'RuleID: github-pat · File: deploy.env · Line: 1<br>INF 2 commits scanned.<br>INF scanned ~54 bytes (54 bytes) in 32.5ms<br><b>WRN leaks found: 1</b>'],
    ], { fs: 15.5, kw: 200, km: '#404040', hm: ['#404040', B] }).replace(/class="k8-k"/g, 'class="k8-k" style="white-space:normal;background:#404040"') +
    `<p class="cap" style="margin:0">A temporary repo commits a FAKE token (generated at run time), deletes it next commit, then scans two ways. One run; “mã thoát” = exit code, translated.</p>` +
    box('Read it', '<code>dir</code> sees only the files present now: clean. <code>git</code> reads the history: the token is still there. For a portfolio, run the <b>git</b> form. A real secret? <b>Revoke and reissue first</b>, clean history afterwards (interview prep 5.1).', 'do2'), 'r46') },

  { t: 'Step 3: a machine gate for the whole repo', body: two(
    cmp(['run of the gate (kiem-ho-so.mjs)', 'failing lines and verdict'], [
      ['just merged · exit 1', 'FAILED README has section “## Pipeline”, “## Status”, “## Measurements”, “## How to run”, “## Not done” · FAILED raw measurements docs/do.json present<br><b>VERDICT: 6 problems left, do not publish</b>'],
      ['README added, draft note still there · exit 1', 'FAILED no unknown IP or email: docs/ghi-chu.md:1<br><b>VERDICT: 1 problem left, do not publish</b>'],
      ['draft note deleted · exit 0', grn('VERDICT: passed the machine gate, now reread with your own eyes')],
    ], { fs: 15.5, kw: 220, km: '#404040', hm: ['#404040', R] }).replace(/class="k8-k"/g, 'class="k8-k" style="white-space:normal;background:#404040"') +
    `<p class="cap" style="margin:0">01-kiem.mjs ran the gate three times; only failing lines and the verdict printed. ${TR}.</p>`,
    `<p style="margin:0;font-weight:700;font-size:19px">The gate checks (rules made up for this portfolio):</p>
<ul style="font-size:17.5px;gap:3px">
<li>the four pipeline files exist; the two YAML ones load with js-yaml</li>
<li>every <code>ci/*.sh</code> the pipelines call exists in the repo</li>
<li>README has the five sections; raw numbers in <code>docs/do.json</code></li>
<li>no IPv4 other than 127.0.0.1 / 0.0.0.0, no email outside example.com/org</li>
</ul>` +
    box('Only the shapes it has rules for', 'The demo IP is from a range reserved for documentation, playing a server IP pasted by mistake. Internal domain names, client names and screenshots are caught <b>by your eyes only</b>.', 'do2'), 'r64') },

  { t: 'Public logs, and your own machine', body: `
${cmp(['Place', 'What outsiders see once public', 'What to do'], [
    ['GitHub', 'Anyone logged in with read access to the repository can read run logs.', 'Treat logs as public. Redaction is not guaranteed.'],
    ['GitLab.com', 'With <b>Project-based pipeline visibility</b> selected, pipelines, job logs and artifacts are open to everyone; cleared, only members (Reporter+).', 'Settings › CI/CD › General pipelines — decide.'],
    ['Jenkins on your computer', 'Nothing — keep it that way.', 'Do not expose Jenkins to show off. Save logs in docs/, reread before committing.'],
  ], { fs: 17, kw: 190, km: '#404040', hm: ['#404040', B, G] })}
${two(box('A self-hosted runner is your real machine', 'GitHub: self-hosted runners should almost never serve public repos — strangers open pull requests. GitLab: a fork MR pipeline runs in their project by default, but a member can start it in yours. Read before clicking; pause the jgc-lab runner when idle.', 'do2'),
    box('Not yours to show', 'A pipeline fixed for a client at an outsourcing internship does not go into your portfolio, even renamed — ask your mentor (NDA, agile-teamwork 10.1). SWP391 team project: ask the whole team, state which part is yours.', 'lam'))}` },

  { t: 'README: claim exactly what you did', body: two(
    sql(`# LabFlow CI: one pipeline on three platforms
Lab-room booking (Node.js). One flow: test, build image, scan for secrets, wait for a person before deploy.
GitHub: required reviewers (you must configure them). Jenkins: input with submitter. GitLab: manual click, not an approval.
## Pipeline
(paste the Mermaid diagram here)
## Status
| Platform | Files | Written | Run green | Broken on purpose |
|---|---|---|---|---|
| GitHub Actions | .github/workflows/release.yml | yes | no | no |
| Jenkins | Jenkinsfile, Jenkinsfile.deploy | yes | no | no |
| GitLab CI | .gitlab-ci.yml | yes | no | no |`, { lang: 'markdown', fs: 12.5 }).replace('style="font-size:12.5px', 'style="white-space:pre-wrap;font-size:12.5px') + `<p class="cap" style="margin:0">README.md template (1/2), blank lines dropped.</p>`,
    sql(`## Measurements
Raw numbers: docs/do.json. State: what was measured, which machine, how many runs, how many tests.
## How to run
./ci/test.sh then ./ci/smoke.sh (needs Node 22 or newer, and curl).
## Not done
No dependency vulnerability scan. Deploy: never run (update once tried, with evidence); no real users.`, { lang: 'markdown', fs: 12.5 }).replace('style="font-size:12.5px', 'style="white-space:pre-wrap;font-size:12.5px') + `<p class="cap" style="margin:0">… (2/2). The five sections the gate demands; the most important are <b>## Status</b> and <b>## Not done</b>.</p>` +
    box('Trap — the green badge at the top', 'It only says the latest run on one platform was green, not which jobs ran: a job excluded by rules or when does not turn a pipeline red. Record in the Status table which run went through test, build, scan, deploy.', 'do2'), 'r64') },

  { t: 'Three levels of evidence', body: `
${layers([
    { t: 'Written', s: 'The file exists. You may only say “I ported it” — plus “not run yet”.', i: 'file', mau: '#777' },
    { t: 'Run green', s: 'There is a link to the run, or a log in docs/ with the commit hash.', i: 'check', mau: G },
    { t: 'Broken on purpose', s: 'You broke a test or removed a variable and saw the pipeline block in the right place — the strongest evidence.', i: 'shield', mau: R },
  ], { kw: 260, thut: 40 })}
<p class="cap" style="margin:0">The three Status columns. A port with correct syntax is not yet a port that has run.</p>
${icards([
    ['x', 'Never ran Jenkins?', 'Write “written, not run”. Explaining each part beats a false claim followed by “show me the log”.', O],
    ['clock', 'Free CI minutes gone?', 'Use the logs saved in docs/, with date and commit hash.', B],
    ['robot', 'Used AI to write it?', 'Say so, then show how you verified it (interview prep 3.3).', P],
  ], 3)}` },

  { t: 'The one-page diagram', body: `
${flowH([
    { t: 'Trigger', s: 'PR/MR or push to main', mau: '#777' },
    { t: 'Gate 1 · test', s: 'red ⇒ no image', mau: R },
    { t: 'Step 2 · build+push', s: 'registry token', mau: B },
    { t: 'Gate 2 · scan', s: 'a secret stops it', mau: R },
    { t: 'Gate 3 · deploy', s: 'a person · SSH key', mau: R },
  ], { h: 84, fs: 17 })}
<p class="cap" style="margin:0">Illustration of the lesson’s diagram — a bus route map. PR/MR runs tests only, a push to main goes on; tests on Node 22 and 24; image tag = commit hash; a failed smoke test rolls back. Secrets: only the kind (“registry token”, “SSH key”), never a value.</p>
${cmp(['Platform', 'What stops before deploy', 'What you may say'], [
    ['GitHub', 'Required reviewers on the production environment — you configure it; the YAML creates no reviewer.', '“Waits for approval” — once configured and seen stopping.'],
    ['Jenkins', '<code>input</code> with <code>submitter</code> in Jenkinsfile.deploy.', '“Waits for someone in the named group to click”, once tried.'],
    ['GitLab (this file)', '<code>when: manual</code>: a button. Deployment approvals need protected environments (Premium/Ultimate).', red('“Manual click”') + ' — not an approval: it needs no other person.'],
  ], { fs: 16.5, kw: 150, km: '#404040', hm: ['#404040', B, O] })}` },

  { t: 'Step 4: draw the diagram from the CI file', body: two(
    sh(`flowchart LR
  test["test / Node 22, 24"]
  build["build"]
  test --> build
  scan["scan"]
  build --> scan
  deploy["deploy / bấm tay"]
  scan --> deploy`, { title: 'node so-do.mjs ../labflow-ci/.gitlab-ci.yml — output with the file from 9.3', fs: 14 }) +
    `<p class="cap" style="margin:0">so-do.mjs reads <code>needs</code> in .gitlab-ci.yml and prints Mermaid (bấm tay = manual click).</p>` +
    sql(`\`\`\`mermaid
flowchart LR
  test --> build --> scan --> deploy
\`\`\``, { lang: 'markdown', fs: 14 }) + `<p class="cap" style="margin:0">Paste into <b>## Pipeline</b> wrapped like this — GitHub and GitLab both render a mermaid block.</p>`,
    glPipe([
      { t: 'test · Node 22, 24', jobs: [{ t: 'test', st: 'ok' }] },
      { t: 'build', jobs: [{ t: 'build', st: 'ok' }] },
      { t: 'scan', jobs: [{ t: 'scan', st: 'ok' }] },
      { t: 'deploy', jobs: [{ t: 'deploy', st: 'manual' }] },
    ], { w: 545, needs: [['test', 'build'], ['build', 'scan'], ['scan', 'deploy']], fs: 15 }) +
    `<p class="cap" style="margin:0">Illustration of the same graph.</p>` +
    box('Why generate it', 'Hand-drawn diagrams go stale: you add a job and forget to draw it.', 'lam') +
    box('What it does not know', 'Only needs, the matrix and when: manual — not include, extends or triggers. Add triggers and secrets by hand; compare with the graph GitLab draws after a real run.', 'do2')) },

  { t: 'The measurable number', body: `
${box('“I made the pipeline much faster” cannot be checked', 'Like boasting you run faster: it must be the same distance. A checkable sentence has all five:', 'lam')}
${icards([
    ['target', 'What was measured', 'queue, one job, or the whole pipeline?', B],
    ['gear', 'One single change', 'nothing else moved', O],
    ['sync', 'How many runs', 'several, each side', G],
    ['cpu', 'Which machine', 'or which runner', P],
    ['check', 'Same work', 'tests passed, jobs run', R],
  ], 5)}
${box('Three different numbers', 'Time waiting in the queue, running time of each job and time of the whole pipeline. How to fetch them: 10.3 and 7.2.', '')}
${box('The change measured in Step 5', 'Four test files <b>one after another</b> versus <b>at the same time</b> (<code>--test-concurrency</code>); the tests use <b>scrypt</b> (a password hash that costs CPU on purpose), so there is real work. A third configuration, <b>gian-lan</b> (“cheating”), is also fast — but runs only one file.', 'xanh')}` },

  { t: 'Step 5: measure, then let the machine decide', body: two(
    cmp(['do.mjs (one run)', 'tests passed', 'each run (ms)'], [
      ['truoc (before)', '8', '1138 1126 1138 1132 1134 1114 1099'],
      ['sau (after)', '8', '354 322 331 328 320 321 324'],
      ['gian-lan', red('2'), '327 324 325 320 309 309 307'],
    ], { fs: 16, kw: 140, km: '#404040', hm: ['#404040', B, G] }) +
    `<p class="cap" style="margin:0">machine: darwin arm64, Node v26.8.1, 10 cores — yours will differ. ${TR}.</p>` +
    doFig(),
    cmp(['so-sanh.mjs', 'verdict'], [
      ['truoc → sau', 'medians 1.13 s (1.10–1.14) → 0.32 s (0.32–0.35)<br>' + grn('Allowed: “8 tests: median from 1.13 s down to 0.32 s, 7 runs each side, one 10-core machine”')],
      ['truoc → gian-lan', 'medians 1.13 s → 0.32 s (0.31–0.33)<br>' + red('MAY NOT SAY “faster”: test counts differ (8 and 2)')],
    ], { fs: 15.5, kw: 140, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Three self-imposed conditions, not a statistical test: same passing tests, ≥ 5 runs per side, the slowest “after” faster than the fastest “before”. ${TR}.</p>` +
    box('Trap — faster because it checks less', 'Drop a scan, narrow rules, switch off a matrix branch: the clock improves every time. Next to every time figure write a <b>work figure</b> (tests passed, jobs run).', 'do2'), 'r46') },

  { t: 'Apply it to your pipeline’s numbers', body: two(
    `<ul style="font-size:18px;gap:5px">
<li>Step 5 timed <b>tests on one machine</b>, not CI. For the portfolio: ≥ 5 pipeline runs before and 5 after, <b>one change</b> (e.g. a lockfile-keyed cache), durations copied from the platform</li>
<li><code>…</code> = your numbers: each <code>ms</code> an array of ≥ 5 durations in milliseconds (1 min 30 s = 90000); a file still holding … is not JSON</li>
<li>Spell <b>truoc</b> (before) and <b>sau</b> (after) exactly; <code>test</code> = passing tests that side; <code>soNhan</code> = cores of the runner</li>
<li>so-sanh.mjs always reads the do.json next to it — elsewhere, it prints the local timings</li>
</ul>` +
    box('“May not say faster”?', 'Write exactly that. “I measured and found caching does not help a small project” is still a good story. When telling it, add which runner, and job or whole pipeline.', 'xanh'),
    sql(`{
  "may": { "soNhan": 2 },
  "ketQua": {
    "truoc": { "ms": […], "test": 8 },
    "sau":   { "ms": […], "test": 8 }
  }
}`, { lang: 'json', fs: 15 }) + `<p class="cap" style="margin:0">The minimum shape of do.json for CI numbers.</p>` +
    sh(`cp do.json do.may.json        # back up the local measurements
# open do.json, replace ALL of it with the CI numbers in the shape above, save
node so-sanh.mjs
cp do.json ../labflow-ci/docs/do.json   # copy only after reading the result`, { title: 'in b113, in this order — do not rerun do.mjs in between (it overwrites do.json)', fs: 12.5 }), 'r46') },

  { t: 'The two-minute walkthrough', body: `
${timeline([
    ['0:00', 'The problem', ['one app, same release,', 'three platforms']],
    ['0:15', 'One commit’s path', ['through the gates', '→ the diagram']],
    ['0:50', 'One decision', ['and its trade-off', '→ the pipeline file']],
    ['1:20', 'One failure', ['found how, fixed how', '→ a log or commit']],
    ['1:45', 'The number', ['limits, what next', '→ Measurements, Not done']],
  ], { h: 230, hl: [1] })}
<p class="cap" style="margin:0">Illustration of the lesson’s outline (0:00–0:15 · 0:15–0:50 · 0:50–1:20 · 1:20–1:45 · 1:45–2:00) — time yourself with your phone and adjust.</p>
${two(box('A long lift ride', 'Two minutes: you cannot tell everything, so choose <b>one path</b>.', 'lam'),
    box('No live demo', 'The room network, your home runner or laptop Jenkins may refuse at the worst moment. Open the run page in advance; keep screenshots.', 'do2'))}` },

  { t: 'A sample talk — replace every bracket', body: two(
    box('0:00–0:50', '“This is LabFlow, a lab-room booking app in Node.js. I used it to build the same release process on GitHub Actions, Jenkins and GitLab CI. Every commit to main is tested on Node 22 and 24, built into an image tagged with the commit hash, scanned for secrets, and then stops before deploying. The Jenkins version waits at an input step for someone in the named group; the GitHub version waits for required reviewers <b>[only if you configured them]</b>; the GitLab version here is just a manual click, not an approval.”', 'lam'),
    box('0:50–1:20', '“The decision I want to mention: test, smoke, scan and deploy in scripts in the ci folder that all three platforms call. Image build and push, triggers, approval and locking are still written per platform. The trade-off: fewer, bigger log steps — harder to see where time goes.”', '') +
    box('1:20–2:00', '“I learned most when <b>[which step]</b> failed because of <b>[cause]</b>. I looked at <b>[which log]</b>, fixed it in <b>[which commit]</b>, and added <b>[which guard]</b>. I measured <b>[what] [how many]</b> times each side: median <b>[before]</b> → <b>[after]</b>, same tests. The <b>[platform]</b> part I have written but not run. Next I would <b>[one thing]</b>.”', 'lam')) + `
<p class="cap" style="margin:0">Not done it? Drop the sentence. Not run all of it? Say “the pipeline is <b>written so that</b> every commit is…”.</p>` },

  { t: 'A portfolio is also a map', body: two(
    box('The attacker’s view', 'Readable by recruiters, readable by others: secret variable names, server paths, SSH user, tool versions. None is a key — together they make directions. Fake values (<code>vps.example.com</code>) in the repo; real ones in the platform’s secret store.', 'do2') +
    box('Real case — March 2025', '<b>tj-actions/changed-files</b> had code injected that exposed secrets in CI logs (<b>CVE-2025-30066</b>). Pin actions to a full commit SHA, as release.yml from 9.1 does; once printed to a log, a secret is leaked.', 'lam'),
    cmp(['What if…', 'What to do'], [
      ['Interviewer only uses Azure DevOps', 'Talk about what carries over: scripts in the repo, approval gates, secret handling, before/after measurement. Do not claim a tool you have not used.'],
      ['Asked about a line you don’t understand', '“I took this line from the documentation, I understand it does X, I have not checked case Y.”'],
    ], { fs: 16.5, kw: 200, km: '#404040', hm: ['#404040', B] }).replace(/class="k8-k"/g, 'class="k8-k" style="white-space:normal;background:#404040"') +
    box('How companies do it', 'The equivalent is the pipeline <b>handover document</b>: Jenkinsfile and .gitlab-ci.yml reviewed like code, shared logic in a versioned library or template, a README saying who approves deploys, which store holds the secrets (never values), how to roll back. A speed-up proposal comes with numbers.', 'xanh')) },

  { t: 'And cuongthai.com?', body: two(
    box('Not the place for Jenkins', 'One VPS, Docker Compose and scripts: images built on a home machine, the VPS only pulls and swaps; GitHub Actions does not deploy — lint, typecheck and a scheduled disk cleanup. Adding Jenkins just for a CV word adds a machine to patch and back up. The portfolio is a <b>separate</b> repository, not the real one opened up.', 'lam') +
    box('When you tell it', 'Leave out IPs, machine names and configuration values.', 'do2'),
    `<p style="margin:0;font-weight:700;font-size:19px">Its true stories in the shape “constraint, decision, guard”:</p>` +
    layers([
      { t: 'Build on the VPS', s: 'killed by the OS for running out of RAM (exit 137) ⇒ builds moved home', i: 'cpu', mau: O },
      { t: '18 August 2026', s: 'backend image from the wrong Dockerfile: build green, API 502 for about seven minutes ⇒ a pre-push check', i: 'warn', mau: R },
      { t: 'The lesson', s: '“a green build does not mean the image runs” — your own story beats any definition', i: 'chat', mau: G },
    ], { kw: 0, doc: true }) +
    box('Newcomer tasks', 'Fix a red pipeline, add a scan stage, port a freestyle job — each into a private notebook as “before, what I did, after”, without client code.', 'xanh'), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / fresher', 'Walk me through this repo’s pipeline in two minutes', 'Follow one commit: trigger, test, build, scan, the wait (who approves, who only clicks), deploy, rollback; say which platform has run.', 'Why scan after the build? → what is inside the image runs', 'Reciting tools instead of the path'],
    ['Fresher', 'It got faster — how did you measure?', 'What was measured, the one change, number of runs, median and range, same test count, which machine/runner.', 'Why not the fastest run? → one lucky run; report the range', 'A percentage with no raw data; cold vs warm cache'],
    ['1–2 yrs', 'Three pipeline files — how do they not drift?', 'Shared scripts; build/push, triggers, approval, locks checked against all three; same acceptance criteria; rerun all three.', 'Why would a real project not keep all three? → maintenance, more secret holders', 'Selling three platforms as a strength'],
    ['3+ yrs', 'This repo as a template for 20 services?', 'Version-pinned library/template; dedicated production runners; secrets per folder/group; measure first; an upgrade path.', 'Why pin? → one template bug turns all red', 'A new tool before asking constraints'],
  ], { fs: 17, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>A portfolio answers: <b>what it does, what it looks like, whether it ran, what you improved</b></li>
<li>One app, one set of scripts, one shell per platform — <b>one platform holds the deploy key</b></li>
<li>Before publishing: scan the whole <b>Git history</b>, check IPs/emails, see who reads logs, no client code</li>
<li>Status separates <b>written</b>, <b>run green</b> and <b>broken on purpose</b></li>
<li>A number counts only with <b>raw data, several runs, the same work</b></li>
<li>Two minutes = one path: problem, diagram, decision, failure, number, limits</li>
</ul>
${box('Next', '<b>11.4 — Lab 11</b>: fix an interview package from 0/10 to 10/10.', 'lam')}` },
]);
