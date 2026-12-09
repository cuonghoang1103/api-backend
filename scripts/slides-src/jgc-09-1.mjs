/**
 * jgc-09-1 — Jenkins & GitLab CI · Chapter 9 · Lesson 9.1 "The reference pipeline on GitHub Actions"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s09-porting-one-pipeline-across-three-platfo.mjs
 * › jgc-9-1-ban-goc. YAML / bash / lệnh chép nguyên (cú pháp ${…} thật viết \${…}). Output 01-soat, 02-kiem-ke, 03-mo-phong,
 * 04-quet, 05-deploy, 06-nghiem-thu có nhãn TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output
 * translated"; dòng do script in ra (previous=…, SMOKE HONG…) giữ nguyên. Lệnh lên GitHub bài ghi "Not run" ⇒ terminal "reference".
 */
import { lamDeck, yml, sh, two, box, icards, cmp, layers, stageView, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-09-1', code: 'JGC 9.1', title: 'The reference pipeline on GitHub Actions', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const ok = '<span class="xanh">PASS</span>', ny = '<span class="do">NOT YET</span>';

/* Hai cột với tỉ lệ tự chọn (cột mã rộng cố định). */
const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
/* Bảng gọn (không có cột tiêu chí trắng chữ). */
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px">${th ? `<tr>${th}</tr>` : ''}${tr}</table>`;
};

/* Hàng hộp có mũi tên, mô tả dưới hộp (nhiều dòng). items: [{ t, s, d: [..], m }] */
function boxRow(items, o = {}) {
  const { w = 1110, bh = 74, gap = 34, fs = 19, top = 4, arrows = true, dfs = 15 } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = o.h ?? top + bh + 12 + nd * (dfs + 5) + 4;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="br9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="${top}" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${top + (it.s ? bh / 2 - 5 : bh / 2 + 7)}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${x + bw / 2}" y="${top + bh / 2 + 19}" text-anchor="middle" font-size="${fs - 4}" fill="#333">${it.s}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${top + bh + 22 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (arrows && i < n - 1) s += `<line x1="${x + bw + 1}" y1="${top + bh / 2}" x2="${x + bw + gap - 3}" y2="${top + bh / 2}" stroke="${N}" stroke-width="3" marker-end="url(#br9)"/>`;
  });
  return s + '</svg>';
}

/* Ba phiên bản: đầu nhánh, main, commit gộp thử. */
function merge3() {
  const W = 1110, H = 190;
  const bx = (x, w, m, t, s2, d) => `<rect x="${x}" y="30" width="${w}" height="80" rx="12" fill="${hx(m)}14" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="62" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + w / 2}" y="90" text-anchor="middle" font-size="16" fill="#333">${s2}</text>` +
    d.map((l, k) => `<text x="${x + w / 2}" y="${138 + k * 22}" text-anchor="middle" font-size="16" fill="#555">${l}</text>`).join('');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="m39" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  s += bx(0, 320, B, 'branch head', 'new code + old name', ['The old function still exists on', 'the branch; tests are green.']);
  s += bx(395, 320, O, 'main', 'function renamed', ['Your new code is not there yet;', 'tests are green too.']);
  s += bx(790, 320, R, 'trial merge commit', 'new code + renamed function', ['Calls a function that no longer exists.', 'A test on that path is red before merge.']);
  s += `<path d="M160,30 C160,4 900,4 940,26" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#m39)"/>`;
  s += `<line x1="715" y1="70" x2="786" y2="70" stroke="${N}" stroke-width="2.4" marker-end="url(#m39)"/>`;
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 9 — One pipeline, three platforms', bai: '9.1' }, [
  { cover: true, t: 'The reference pipeline<br>on GitHub Actions', sub: 'Test, build, scan, deploy with approval —<br>write down what the original does before porting it.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Read the GitHub Actions original and take <b>inventory</b> of everything that must move</li>
<li>Three layers to port: <b>the file</b>, <b>the settings</b>, <b>the implicit behaviour</b></li>
<li>Fix what “ported” means: <b>nine tests</b>, each with evidence — nothing is ported yet</li>
</ul>
${two(box('Analogy: moving house', 'Everybody remembers the furniture. What gets lost is what you cannot see from the middle of the room: the spare key left with a neighbour, the automatic electricity payment. The <code>run:</code> commands are easy to see; the approver, the token permissions and the deploy queue live somewhere else.', 'lam'),
    box('An imagined internship scene', '“We only allow Jenkins, move the pipeline before the end of the month.” Translate the YAML line by line into Groovy and the new version can be <b>green</b> and still have <b>lost an approval gate</b>.', 'do2'))}
${box('To port', 'means to change platform while <b>keeping the behaviour</b>. To check that, write the behaviour down first: the version running today is the <b>reference pipeline</b>.', 'xanh')}` },

  { t: 'The reference pipeline: four jobs, one path', giua: true, body: `
${boxRow([
    { t: 'test', s: 'Node 22 and 24', d: ['Runs on every pull request', 'into main and every push', 'to main.'], m: B },
    { t: 'build', s: 'One image, SHA tag', d: ['Only on push. Pushed to', 'GHCR, GitHub’s image', 'registry.'], m: O },
    { t: 'scan', s: 'Secrets in the image', d: ['Copy /app out of the image', 'and scan it. A finding', 'turns it red.'], m: P },
    { t: 'gate', s: 'Human approval', d: ['A rule of the production', 'environment, configured', 'outside the file.'], m: R },
    { t: 'deploy', s: 'SSH, smoke, rollback', d: ['Only one deploy', 'at a time.'], m: G },
  ], { fs: 23, dfs: 16.5, gap: 30, bh: 100 })}
<p class="cap" style="margin:0">Chapter 15 of the GitHub Actions course built this shape on a different app; here it is rebuilt for LabFlow, small enough to port in one sitting.</p>
${two(box('Before you start', 'jgc-lab + labflow (0.1), <code>npm install js-yaml@4</code>, Node 22+, bash, curl, <b>actionlint</b>, <b>shellcheck</b>, <b>gitleaks</b>. Port <b>20400</b> free. Windows: WSL.', ''),
    box('↪ GitHub Actions 15.1–15.3, 9.4', 'CI blocks the merge, one SHA-tagged image, approval gate, lock, smoke test, rollback — not taught again, treated as a <b>list of goods to move</b>.', 'lam'))}` },

  { t: 'release.yml (1/3): triggers and the test job', body: tw(
    yml(`name: release
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: release-\${{ github.event.pull_request.number || github.run_id }}
  cancel-in-progress: true`, { fs: 12.5, hl: [9, 10, 11] }) +
    yml(`jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    strategy:
      matrix:
        node: [22, 24]
    container: node:\${{ matrix.node }}-bookworm
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh`, { fs: 12.5, hl: [5, 6, 7, 8] }),
    icards([
      ['layers', 'strategy.matrix', 'two copies of test, one per Node version', B],
      ['box', 'container:', 'steps run inside <code>node:…-bookworm</code> — no action to install Node', O],
      ['sync', 'Top concurrency group', 'cancels an older run of the <b>same pull request</b>', P],
    ], 1) + `<p class="cap" style="margin:0">b91/release.yml (copy ci/test.sh, ci/smoke.sh from ../labflow/ci/ first). The only external action is actions/checkout, pinned by SHA (v7.0.1).</p>`, '690px 1fr') },

  { t: 'release.yml (2/3): build, then scan', body: tw(
    yml(`  build:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Dung va day anh
        env:
          TOKEN: \${{ secrets.GITHUB_TOKEN }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          image="ghcr.io/\${GITHUB_REPOSITORY,,}:$GITHUB_SHA"
          docker build -t "$image" .
          docker push "$image"`, { fs: 14.5, hl: [3, 16] }),
    box('No files between jobs', 'What travels to scan and deploy is the <b>image in the registry, named by SHA</b>.', 'lam') +
    box('Plain commands', 'Plain <code>docker</code> login, build, push run on any platform.', 'xanh') +
    box('The scan job', '<code>needs: build</code>, <code>packages: read</code>, same login and image, then <code>./ci/scan.sh "$image"</code>.', ''), '740px 1fr') },

  { t: 'release.yml (3/3): the deploy job', body: tw(
    yml(`  deploy:
    needs: scan
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    environment:
      name: production
      url: \${{ vars.APP_URL }}
    concurrency:
      group: production
      cancel-in-progress: false`, { fs: 13, hl: [5, 6, 8, 9, 10] }) +
    yml(`    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Deploy, kiem khoi, quay lui
        env:
          SSH_KEY: \${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: \${{ secrets.DEPLOY_KNOWN_HOSTS }}
          DEPLOY_HOST: \${{ vars.DEPLOY_HOST }}
          APP_URL: \${{ vars.APP_URL }}
        run: |
          umask 077
          printf '%s\\n' "$SSH_KEY" > "$RUNNER_TEMP/khoa"
          printf '%s\\n' "$KNOWN_HOSTS" > "$RUNNER_TEMP/known_hosts"
          export SSH_KEY_FILE="$RUNNER_TEMP/khoa" KNOWN_HOSTS_FILE="$RUNNER_TEMP/known_hosts"
          ./ci/deploy.sh "$GITHUB_SHA"`, { fs: 13 }),
    icards([
      ['shield', 'environment:', 'where the <b>approver</b> and the <b>production secrets</b> are attached', R],
      ['lock', 'concurrency: production', '<code>cancel-in-progress: false</code> — deploys <b>wait for each other</b>', P],
      ['eye', 'Five points to rethink', 'matrix · container · no files between jobs · environment · two concurrency groups', O],
    ], 1), '765px 1fr') },

  { t: 'scan.sh: a script that travels unchanged', body: `
${sh(`#!/usr/bin/env bash
set -euo pipefail
dich="\${1:?thieu dich quet}"
if [ -d "$dich" ]; then
  thu_muc="$(cd "$dich" && pwd)"
else
  thu_muc="$(mktemp -d)"
  trap 'rm -rf "$thu_muc"' EXIT
  chmod 755 "$thu_muc"
  cid="$(docker create "$dich")"
  docker cp "$cid:/app/." "$thu_muc"
  docker rm "$cid" >/dev/null
fi`, { title: 'b91/ci/scan.sh (1/2) — usage: ci/scan.sh <folder | image-name>; exit 0 clean, 3 secret found, other = could not scan', fs: 12.5 }) +
    sh(`co=(--redact --no-banner --no-color --exit-code 3)
if command -v gitleaks >/dev/null; then
  gitleaks dir "$thu_muc" "\${co[@]}"
else
  docker run --rm -v "$thu_muc:/quet:ro" ghcr.io/gitleaks/gitleaks:v8.30.1 dir /quet "\${co[@]}"
fi`, { title: 'b91/ci/scan.sh (2/2) — logic lives in ci/*.sh, the platform file only orchestrates', fs: 12.5 })}
${cmp(['Exit 0', 'Exit 3', 'Any other exit', 'All three platforms'], [
    ['clean', 'a secret was found', 'the scan could not run', 'treat non-zero as failure ⇒ the gate stays shut even when the scanner breaks'],
  ], { fs: 17, hm: [G, R, O, B] }).replace(/class="k8-k" style="background:#336791"/, 'class="k8-k" style="background:#f1f9f4;color:#1f6b40"')}` },

  { t: 'deploy.sh (1/2): check input, define helpers', body: tw(
    sh(`#!/usr/bin/env bash
# Usage: ci/deploy.sh <40-character sha>
# Needs: DEPLOY_HOST APP_URL SSH_KEY_FILE KNOWN_HOSTS_FILE
set -euo pipefail
sha="\${1:-}"
dung_sha() { [[ "$1" =~ ^[0-9a-f]{40}$ ]]; }
dung_sha "$sha" || { echo "SHA khong hop le" >&2; exit 2; }
: "\${DEPLOY_HOST:?}" "\${APP_URL:?}" "\${SSH_KEY_FILE:?}" "\${KNOWN_HOSTS_FILE:?}"
day="$(dirname "$0")"

vps() {
  ssh -i "$SSH_KEY_FILE" -o BatchMode=yes -o StrictHostKeyChecking=yes \\
    -o UserKnownHostsFile="$KNOWN_HOSTS_FILE" "deploy@$DEPLOY_HOST" "$1"
}
kiem() {
  curl -fsS --retry 5 --retry-delay 1 --retry-all-errors -o /dev/null "$APP_URL/health" &&
    "$day/smoke.sh" "$APP_URL"
}`, { title: 'b91/ci/deploy.sh (1/2)', fs: 13, hl: [6, 7] }),
    layers([
      { t: '1 · 40 hex characters?', s: 'If not, exit 2 without touching the server.', mau: B },
      { t: 'vps()', s: 'SSH with a pinned known_hosts, BatchMode — no prompt.', mau: O },
      { t: 'kiem()', s: '/health with retries, then smoke.sh.', mau: G },
    ], { kw: 0, doc: true }) +
    box('Protocol of lesson 8.3', 'The CI key may only call <code>deploy &lt;sha&gt;</code>; the server answers <code>previous=&lt;sha&gt;</code>.', 'lam'), '745px 1fr') },

  { t: 'deploy.sh (2/2): deploy, smoke, roll back', body: tw(
    sh(`ma=0
tra_loi="$(vps "deploy $sha")" || ma=$?
echo "$tra_loi"
truoc="$(echo "$tra_loi" | sed -n 's/^previous=//p')"

if [ "$ma" -eq 0 ] && kiem; then
  echo "DEPLOY OK"
  exit 0
fi

if dung_sha "$truoc"; then
  echo "HONG: quay lui ve \${truoc:0:7}"
  { vps "deploy $truoc" && kiem; } || echo "QUAY LUI CUNG HONG: goi nguoi truc"
else
  echo "HONG: khong co ban truoc de quay lui"
fi
exit 1`, { title: 'b91/ci/deploy.sh (2/2) — then chmod +x ci/*.sh', fs: 13.5, hl: [13] }),
    layers([
      { t: '2 · “deploy sha”', s: 'note previous — the server knows what runs', mau: O },
      { t: '3 · OK + smoke ⇒ exit 0', s: '', mau: G },
      { t: '4 · else roll back ⇒ exit 1', s: 'the new version was not released', mau: R },
    ], { kw: 0, doc: true }) +
    box('Why { …; } || echo', 'With <code>set -e</code>, a lone rollback line whose SSH drops would exit <b>before</b> alerting on-call. Grouped, either failure prints “QUAY LUI CUNG HONG”.', 'do2'), '700px 1fr') },

  { t: 'Run 1: check the original before porting', body: `
${sh(`// Mistype a job name in needs on purpose
fs.writeFileSync('hong.yml', goc.replace('needs: scan', 'needs: scna'));
const r = chay('actionlint', ['-no-color', '-oneline', 'hong.yml']);`, { title: 'b91/01-soat.mjs (excerpt) — also reads the YAML and runs actionlint + shellcheck', fs: 15 })}
${two(cmp(['node 01-soat.mjs', 'Result'], [
      ['js-yaml jobs:', 'test, build, scan, deploy'],
      ['actionlint release.yml', 'exit code <b>0</b>'],
      ['shellcheck ci/*.sh', 'exit code <b>0</b>'],
      ['actionlint hong.yml', '<span class="do">exit code 1</span>'],
    ], { fs: 18, kw: 240, hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Really run: Node 26.8.1, actionlint 1.7.12, shellcheck 0.11.0 — ${TR} (“mã” = exit code).</p>`,
    sh(`hong.yml:65:3: job "deploy" needs job "scna"
which does not exist in this workflow [job-needs]`, { title: 'actionlint — verbatim (one line, wrapped here)', fs: 14 }) +
    box('Exit 0 ≠ the right thing', 'The tools found no error. <b>actionlint cannot know whether you have an approver.</b> A wrong original gives a wrong port.', 'do2'))}` },

  { t: 'Run 2: inventory taken by a program', body: two(
    tt(['#', 'Group', 'Extracted from release.yml'], [
      ['1', 'trigger', 'pull_request -> main'],
      ['2', 'trigger', 'push -> main'],
      ['3', 'permissions', 'default {"contents":"read"}'],
      ['4', 'cancel old', 'cancel-in-progress=true (workflow level)'],
      ['5', 'matrix', 'test: node 22, 24'],
      ['6', 'job image', 'test runs in image node:${{ matrix.node }}-bookworm'],
      ['7', 'order', 'build waits for test'],
      ['8', 'condition', 'build: github.event_name == \'push\''],
      ['9', 'permissions', 'build: {"contents":"read","packages":"write"}'],
      ['10', 'order', 'scan waits for build'],
      ['11', 'permissions', 'scan: {"contents":"read","packages":"read"}'],
    ], { fs: 15, w: [30, 105] }),
    tt(['#', 'Group', 'Extracted from release.yml'], [
      ['12', 'order', 'deploy waits for scan'],
      ['13', 'approval', 'deploy into environment "production"'],
      ['14', 'lock', 'deploy: group production, does not cancel the running one'],
      ['15', 'timeouts', 'test 10\', build 15\', scan 10\', deploy 15\''],
      ['16', 'runner', 'ubuntu-24.04'],
      ['17', 'action', 'actions/checkout'],
      ['18', 'secrets', 'GITHUB_TOKEN, DEPLOY_SSH_KEY, DEPLOY_KNOWN_HOSTS'],
      ['19', 'variables', 'APP_URL, DEPLOY_HOST'],
      ['20', 'built-in', 'GITHUB_ACTOR, GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_STEP_SUMMARY, RUNNER_TEMP'],
      ['21', 'context', 'github.event.pull_request.number'],
    ], { fs: 15, w: [30, 95] }) +
    `<p class="cap" style="margin:0">node 02-kiem-ke.mjs — js-yaml + regexes over the file itself; do not take inventory from memory. ${TR}.</p>`) },

  { t: 'Not in the file: ask and write by hand', body: tw(
    layers([
      { t: 'Who may approve', s: 'the production environment', i: 'user', mau: R },
      { t: 'Which branches', s: 'may deploy to production', i: 'branch', mau: B },
      { t: 'Which secrets', s: 'environment vs repository', i: 'key', mau: O },
      { t: 'Which checks', s: 'required before merging into main', i: 'check', mau: G },
      { t: 'The CI’s SSH key', s: 'what it may do on the server', i: 'server', mau: P },
    ], { kw: 0, doc: true }),
    tt(['Group', 'Question to answer on the new platform', 'Taught in'], [
      ['Triggers, conditions', 'Which events create a run? How do pull requests avoid pushing images?', '9.2, 9.3'],
      ['Order, matrix', 'What waits for what? If one matrix leg fails, what happens to the other?', '9.2, 9.3'],
      ['Machines, job images', 'Who provides the machine, is it clean, where does docker come from?', '3.1, 8.1'],
      ['Permissions, secrets, variables', 'What replaces GITHUB_TOKEN? Where does the SSH key live and which job can read it?', '4.2, 7.4'],
      ['Approval, locking', 'Who can press the button? Can two deploys overlap?', '8.2, 9.2'],
      ['Built-in variables', 'What are GITHUB_SHA, RUNNER_TEMP… called there?', '1.1, 6.1'],
    ], { fs: 16, w: [150, 0, 80] }) +
    box('Your work list', `The 21 extracted lines + these five (printed after them, ${TR}) go into the merge request description; each needs an answer <b>per platform</b>.`, 'lam'), '330px 1fr') },

  { t: 'Three layers to port', body: `
${layers([
    { t: 'Layer 1 · in the file', s: 'Jobs, commands, order, matrix. You see it by reading.', i: 'file', mau: B },
    { t: 'Layer 2 · in settings', s: 'Approvers, branch rules, secrets, required checks, what the key may do on the server.', i: 'gear', mau: O },
    { t: 'Layer 3 · implicit', s: 'What GitHub does when you write nothing — dropped most easily.', i: 'eye', mau: R },
  ], { kw: 260, thut: 26 })}
${two(box('Trap — “it says environment: production, so there is approval”', 'That line only <b>names</b> an environment; approvers live in repository Settings. On Free, Pro and Team plans required reviewers exist only for <b>public</b> repos. A missing environment can be auto-created <b>with no rules at all</b>.', 'do2'),
    box('Avoid it', 'Before porting, open Settings, record the rules that are on, and check that a run <b>really stops and waits</b>. Nobody knows which rules are on? That is the first question — only an admin sees settings.', 'xanh'))}` },

  { t: 'Layer 3 of this release.yml', body: `
${tt(['You write nothing, GitHub still does it', 'If the new platform does not'], [
    ['Each job on a GitHub-hosted runner gets a <b>new machine</b>.', 'Leftovers (an SSH key written to a file, old images) stay on the machine.'],
    ['A job in <code>needs</code> fails or is skipped ⇒ the waiting job is <b>skipped too</b>.', '<span class="do">Deploy runs although the scan is red.</span>'],
    ['A matrix defaults to <b>fail-fast: true</b>: one failing leg cancels the rest.', 'Duration and logs differ from the original.'],
    ['A job without timeout-minutes is stopped after <b>360 minutes</b>.', 'A hung job may hold a machine for longer.'],
    ['<code>run:</code> on Linux defaults to <b>bash -e</b>; inside a container job it is <b>sh</b>.', 'Bash-only syntax breaks.'],
    ['Secrets of an environment that needs approval are readable <b>only after approval</b>.', 'The production key is within reach of an unapproved job.'],
    ['A concurrency group keeps <b>one pending run</b>; a newer one replaces it (queue: max to queue several).', 'A long queue deploys outdated versions one after another.'],
    ['<b>GITHUB_TOKEN</b> is issued to every job.', 'You have to create and rotate a token yourself.'],
    ['On pull_request, checkout takes the <b>trial merge commit</b> (refs/pull/N/merge); GITHUB_SHA is that commit.', 'Testing only the branch head can be green although merging into main will break.'],
  ], { fs: 17.5, w: [590], hc: [B, R] })}
<p class="cap" style="margin:0">According to the GitHub Actions documentation read on 2026-12-09.</p>` },

  { t: 'The last row: the trial merge commit', body: `
<p style="margin:0">You branch off and write code that calls <code>timPhong()</code>. A teammate merges into main a rename to <code>timPhongTrong()</code>. Different places — Git reports no conflict.</p>
${merge3()}
<p class="cap" style="margin:0">Illustration — the lesson’s example drawn as three versions.</p>
${two(box('When porting', 'Write down <b>which commit</b> the new platform tests, then build exactly this case in a practice repo. Choosing the merge: 9.2 and 9.3.', 'lam'),
    box('The original has limits too', 'Merged against main <b>as it was at the event</b>; no rerun when main moves; no run during a merge conflict. Head SHA: <code>github.event.pull_request.head.sha</code>.', ''))}` },

  { t: 'Run 3: what runs, and when', body: `
${stageView(['test', 'build', 'scan', 'deploy'], [
    { n: 'PR, green', note: 'pull_request', st: ['ok', 'skip', 'skip', 'skip'], t: ['ok', 'skipped', 'skipped', 'skipped'] },
    { n: 'PR, red test', note: 'pull_request', st: ['fail', 'skip', 'skip', 'skip'], t: ['FAILED', 'skipped', 'skipped', 'skipped'] },
    { n: 'main, approved', note: 'push', st: ['ok', 'ok', 'ok', 'ok'], t: ['ok', 'ok', 'ok', 'ok'] },
    { n: 'main, rejected', note: 'push', st: ['ok', 'ok', 'ok', 'fail'], t: ['ok', 'ok', 'ok', 'rejected'] },
    { n: 'main, secret', note: 'push', st: ['ok', 'ok', 'fail', 'skip'], t: ['ok', 'ok', 'FAILED', 'skipped'] },
    { n: 'feature/x', note: 'push', st: ['wait', 'wait', 'wait', 'wait'], t: ['no run is created', '', '', ''] },
  ], { rh: 42, nw: 170, fs: 19 })}
<p class="cap" style="margin:0">node 03-mo-phong.mjs — SIMULATION (not GitHub) of three rules only: needs, if on the event name, the approval gate. ${TR}.</p>
${two(box('Look at the first line', 'build is skipped by its <code>if</code>; scan and deploy are skipped <b>in a chain</b> with no if. A line-by-line translation easily loses this.', 'do2'),
    box('A behaviour snapshot', 'The Jenkins and GitLab versions must give <b>the same results</b> for these six cases.', 'xanh'))}` },

  { t: 'Run 4: does the scan gate really block?', body: two(
    sh(`--- ci/scan.sh tam-quet/sach
3:10AM INF scanned ~26 bytes (26 bytes) in 1.15ms
3:10AM INF no leaks found
exit code: 0
--- ci/scan.sh tam-quet/ban
3:10AM INF scanned ~91 bytes (91 bytes) in 3.39ms
3:10AM WRN leaks found: 1
exit code: 3`, { title: 'node 04-quet.mjs — gitleaks 8.30.1, single run', fs: 17, hl: [4, 8] }) +
    `<p class="cap" style="margin:0">“mã thoát” shown as exit code — ${TR}. sach = clean folder, ban = folder with a FAKE token generated at run time.</p>` +
    box('A gate that has never blocked is unproven', 'Two folders play the image’s /app. Never commit a token — not even a well-formed fake one.', 'do2'),
    box('Verified', 'Scanning a folder, and <b>exit code 3</b>.', 'xanh') +
    box('Not verified', 'The <code>docker create</code> branch (no Docker on the authoring machine) and <code>--redact</code> (without --verbose gitleaks prints no finding details).', '') +
    icards([
      ['check', '0 ⇒ next job', 'clean image goes on to the gate', G],
      ['x', '3 ⇒ red', 'no deploy button', R],
    ], 2)) },

  { t: 'Run 5: a bad deploy really rolls back', body: tw(
    sh(`=== version missing route /api/phong
previous=ccccccc…
deployed=bbbbbbb…
200 /health
404 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE HONG
HONG: quay lui ve ccccccc
previous=bbbbbbb…
deployed=ccccccc…
200 /health
200 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE OK
exit code: 1
VPS now running: ccccccc`, { title: 'node 05-deploy.mjs — case 2 of 3', fs: 14, hl: [5, 8, 15] }) +
    `<p class="cap" style="margin:0">Labels ${TR}; script lines verbatim; SHAs shortened.</p>`,
    tt(['Case', 'Exit', 'VPS runs'], [
      ['good version (c…): DEPLOY OK', '<span class="xanh">0</span>', 'ccccccc'],
      ['missing /api/phong (b…): rolled back', '<span class="do">1</span>', 'ccccccc'],
      ['called with “latest”: SHA khong hop le', '<span class="do">2</span>', 'ccccccc'],
    ], { fs: 16, w: [0, 44, 90] }) +
    box('Real vs fake', 'deploy.sh and smoke.sh run for real. Fake: the <code>ssh</code> command (first on PATH) and the “VPS” (Node on port 20400).', 'lam') +
    box('What a port must preserve', 'Production is back on the good version, <b>yet the exit code is 1</b>. Green after a rollback makes the developer believe the change is live.', 'do2'), '520px 1fr') },

  { t: 'What “ported” means: nine tests', body: `
${tt(['ID', 'How to provoke it', 'What you must see'], [
    ['T1', 'Open a merge request into main.', 'Only tests run; no new image in the registry.'],
    ['T2', 'Break one test.', 'Merging is blocked (needs a required check, layer 2).'],
    ['T3', 'Merge a good change.', 'One image tagged by SHA; it stops and waits for approval.'],
    ['T4', 'Reject the approval.', 'Production unchanged.'],
    ['T5', 'On main of a practice repo, the build step generates a fake token into the image.', 'Scan is red; no deploy button.'],
    ['T6', 'On the practice VPS, only the trial version answers 404 on /api/phong.', 'Production returns to the previous version; pipeline is red.'],
    ['T7', 'Merge twice in quick succession and approve both.', 'The two deploys never overlap.'],
    ['T8', 'From another branch, edit the pipeline file to read the production key.', 'The key cannot be obtained.'],
    ['T9', 'Search the whole log.', 'No key, no token.'],
  ], { fs: 17.5, w: [44, 560] })}
${box('Green is not done', 'Green only says the happy path works; gates show themselves only when you <b>break things on purpose</b>. Write the criteria before porting. T8 passes when the job is <b>never given the key</b> — masking hides only the exact string.', 'do2')}` },

  { t: 'Provoking T5 and T6, then grading', body: two(
    box('T5 — build runs only on push to main', 'Practice repo: work on main, or add the branch to <code>on.push.branches</code> for a while. Generate the fake token before docker build into <b>src/</b> (the Dockerfile copies it).', 'lam') +
    `<p style="margin:0;font-size:19px"><b>T6</b> — deleting the route in code fails in <b>test</b>. The fault must exist only on the target:</p>` +
    steps(['Merge a harmless change — it waits for approval', 'Server answers 404 on /api/phong <b>only for this SHA</b>', 'Approve — smoke sees 404, previous version back', '/api/phong 200 again, pipeline red; remove the rule']),
    tt(['node 06-nghiem-thu.mjs', 'Result'], [
      ['T1 PR: no image, no deploy', ok],
      ['T2 red test: cannot merge', ok],
      ['T3 one image, SHA tag, waits', ok],
      ['T4 rejected: prod unchanged', ny + ' [missing evidence]'],
      ['T5 fake secret: blocked', ok],
      ['T6 smoke broken: back + red', ny + ' [saw “do-khong-lui”, need “lui-va-do”]'],
      ['T7 deploys do not overlap', ok],
      ['T8 cannot get the prod key', ny + ' [not tried]'],
      ['T9 no key in the log', ny + ' [not tried]'],
      ['<b>5/9</b>', '<span class="do">NOT FINISHED</span>'],
    ], { fs: 16, w: [240] }) +
    `<p class="cap" style="margin:0">ket-qua.json = made-up sample data (a half-finished port), not a real Jenkins. ${TR}. T6: red but no rollback — the typical porting failure.</p>`) },

  { t: 'Port first, improve later', body: two(
    icards([
      ['warn', 'Pushed before scanned', 'A secret is already in the registry: delete the image, rotate the secret.', R],
      ['play', 'Not started before the push', '2026-08-18: cuongthai.com built, pushed, swapped green — then a restart loop, API 502 for ~7 minutes (8.1 adds a start-up check).', O],
      ['search', 'Smoke does not compare versions', '', B],
      ['tag', 'Image pinned only to the major', 'checkout by SHA, <code>node:…-bookworm</code> by major.', P],
    ], 1),
    box('One merge request ports, it does not improve', 'Record the gaps as separate tasks — change platform and behaviour together and you cannot tell which caused a difference.', 'lam') +
    box('Running both side by side', 'Only <b>one platform holds the production key</b>; the new one deploys to a practice environment.', 'xanh') +
    box('cuongthai.com paid for that shape', '2026-07-03: two deploy workflows raced, feed <b>500</b>. 2026-07-06: again, backend <b>Exited (137)</b>.', 'do2')) },

  { t: 'The attacker’s view, and what if…?', body: two(
    icards([
      ['bug', 'tj-actions/changed-files, March 2025', 'CVE-2025-30066: code injected into a popular action exposed secrets in CI logs. Pin actions by SHA.', R],
      ['bug', 'Codecov, 2021', 'The Bash Uploader was altered to send CI env vars outside; customers rotated all CI secrets.', O],
    ], 1) +
    box('Your inventory is a target list', 'Every external thing the port adds has a <b>named reviewer</b> and a <b>pinned version</b>.', 'do2'),
    tt(['What if…?', 'Then'], [
      ['No equivalent feature', 'Write “no equivalent”, state the compensation (narrow permission group, lock script on the server), let the client decide. Never drop it silently.'],
      ['Shared, unclean Jenkins machine', 'Remove the SSH key file in a <code>post</code> block — the original needed no such step.'],
      ['Job in a container calls <code>docker run -v</code>', 'The path is resolved on the Docker daemon’s machine. On Docker agents or DinD, try the scan step early.'],
    ], { fs: 17.5, w: [170] }), 'r46') },

  { t: 'Run it on your own GitHub (optional)', body: tw(
    sh(`# inside jgc-lab/labflow
git remote add github git@github.com:<tai-khoan>/labflow.git
git push github main
git switch -c ci/ban-goc
mkdir -p .github/workflows
cp ../b91/release.yml .github/workflows/release.yml
cp ../b91/ci/scan.sh ../b91/ci/deploy.sh ci/
git add .github/workflows/release.yml ci
git update-index --chmod=+x ci/scan.sh ci/deploy.sh
git commit -m "ci: pipeline goc release.yml"
git push -u github ci/ban-goc`, { title: 'reference — not run in the lesson', fs: 14 }) +
    box('Order matters', 'Public practice repo: push main, create <b>production</b> with a required reviewer + branch rule “main only”, <b>then</b> merge. SSH key, known hosts = environment secrets; host, URL = variables.', 'lam'),
    steps(['PR: two test legs run; build, scan, deploy <b>skipped</b>', 'After merge: three jobs run, deploy <b>waits for approval</b>', 'No VPS: deploy turns red after approval (missing variables) — correct']) +
    box('Done when', 'You have run links for <b>T1</b> and <b>T3</b>.', 'xanh'), '620px 1fr') },

  { t: 'How companies do it, and cuongthai.com', body: two(
    icards([
      ['file', 'A port has its own ticket', 'Inventory + criteria reviewed by the old pipeline’s owner.', B],
      ['git', 'Reviewed as code', 'Pipeline files in the repo; approvals and secrets set by authorised people, recorded.', O],
      ['sync', 'Side by side for a while', 'The old one goes off only after every criterion passes.', G],
      ['user', 'Interns', 'Often get the inventory, T1–T9 and the evidence.', P],
    ], 1),
    box('cuongthai.com today', 'GitHub Actions only lints, type-checks and cleans the VPS disk weekly. A home machine builds images; the VPS swaps them via <code>deploy-nha.sh</code> + a smoke test that treats <b>404</b> as failure.', 'lam') +
    box('Implicit layer there too', 'The home machine is already logged in to the registry and holds the SSH key.', 'do2') +
    box('When Jenkins or GitLab pays off', 'Several people release, an approval <b>with a name on it</b>, or a client requires it.', '')) },

  { t: 'What interviewers ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / Fresher', 'Move a pipeline from Actions to Jenkins — first step?', 'Inventory: file, settings, implicit; fix acceptance criteria before writing.', 'Why not just translate? → approvers and permissions are not in the file', 'Only YAML-to-Groovy syntax'],
    ['Intern / Fresher', 'How do PRs avoid pushing images?', 'build has <code>if: github.event_name == \'push\'</code>, push listens to main; scan, deploy skip via needs.', 'Why no if on scan? → a skipped job skips its dependants', 'A job without if always runs'],
    ['1–2 yrs', 'How do you prove the port is correct?', 'Same scenarios on both, including deliberate failures, with evidence.', 'One green run? → it passes no blocking path', '“Both green, durations compared”'],
    ['3+ yrs', 'Live migration: no double deploys, a way back?', 'One platform holds the prod key; lock on the server; new one on staging; cut over by moving the key.', 'Why lock on the server? → one CI cannot see the other’s lock', 'GitHub concurrency stops Jenkins'],
  ], { fs: 18.5, kw: 110, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>The original: <b>two Node versions</b>, one <b>SHA-tagged</b> image, scan, approval, deploy with smoke test and rollback</li>
<li>Port <b>three layers</b>: the file, the settings, the implicit behaviour</li>
<li>Logic in <b>ci/*.sh</b> with clear exit codes needs no rewrite</li>
<li>Done = all <b>nine tests</b> match with evidence, not “green”</li>
<li>Port first, improve later; <b>one platform holds the production key</b></li>
</ul>
${box('Next', '<b>9.2 — Porting to a Jenkinsfile, step by step</b>. Read Jenkins “Pipeline syntax” first: matrix, when, input, post, options.', 'lam')}` },
]);
