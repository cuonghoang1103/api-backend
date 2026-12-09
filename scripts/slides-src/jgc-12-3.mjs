/**
 * jgc-12-3 — Jenkins & GitLab CI · Chapter 12 · Lesson 12.3 "Acceptance: break it on purpose, measure, document" — bài cuối khoá
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s12-capstone-labflow-delivery-on-jenkins-and.mjs › jgc-12-3-nghiem-thu.
 * Bài capstone rất dài ⇒ gộp ý, chọn đoạn trích (≤ ~14 dòng, ghi "excerpt"). Mã/diff chép nguyên. Output 01–07 in TIẾNG VIỆT ⇒ vẽ lại
 * bảng tiếng Anh đúng từng dòng/số, ghi "Vietnamese output translated"; output lệnh timeout (tiếng Anh) giữ nguyên. Ô "Next" = việc sau
 * khoá học, lấy từ phần cuối của chính bài (đọc thêm + các khoá được nhắc tới).
 */
import { lamDeck, yml, jf, sh, two, three, box, icards, cmp, layers, flow, steps, glPipe, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-12-3', code: 'JGC 12.3', title: 'Acceptance: break it on purpose, measure, document', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const Y = '<span class="xanh">✓</span>', X = '<span class="do">✗</span>', W = '<span style="color:#b07d00;font-weight:700">⚠</span>';

/* Đường găng: test → build-image → deploy-staging, lint chạy song song. */
const critFig = () => {
  const W0 = 1110, H = 160, k = 5.6, x0 = 20;
  const X0 = (s) => x0 + s * k;
  const bar = (y, a, b, m, t, s2) => `<rect x="${X0(a)}" y="${y}" width="${Math.max(X0(b) - X0(a), 70)}" height="40" rx="8" fill="${hx(m)}22" stroke="${m}" stroke-width="2"/>` +
    `<text x="${X0(a) + 8}" y="${y + 26}" font-size="15" font-weight="800" fill="${m}">${t}</text>` + (s2 ? `<text x="${X0(a) + Math.max(X0(b) - X0(a), 70) + 8}" y="${y + 26}" font-size="14" fill="#555">${s2}</text>` : '');
  let s = `<svg viewBox="0 0 ${W0} ${H}" width="${W0}" height="${H}" font-family="Arial">`;
  for (let t = 0; t <= 180; t += 30) s += `<line x1="${X0(t)}" y1="6" x2="${X0(t)}" y2="${H - 26}" stroke="#e6e6e6"/><text x="${X0(t)}" y="${H - 8}" text-anchor="middle" font-size="13" fill="#777">${t} s</text>`;
  s += bar(6, 0, 2.2, G, 'test ×2', '≈ 2.2 s measured, in parallel');
  s += bar(52, 2.2, 122.2, B, 'build-image — 120 s (assumed)', '');
  s += bar(98, 122.2, 152.2, R, 'deploy-staging', '30 s (assumed) ⇒ 152.2 s');
  s += bar(98, 0, 90, '#999', 'lint — 90 s (assumed), off the path', '');
  return s.replace(`y="132"`, `y="132"`) + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone: LabFlow delivery', bai: '12.3' }, [
  { cover: true, t: 'Acceptance:<br>break it on purpose,<br>measure, document', sub: 'A pipeline is only worth handing over once you have broken it on purpose,<br>measured it, and written down what you saw.' },

  { t: 'This afternoon: the handover', body: `
${box('Friday, week six of your internship — the lead', '“This afternoon we hand the pipeline to the operations team. I am not asking whether it runs. I am asking: <b>if you break it on purpose, who notices, how soon, and how do you fix it?</b>” — “I think it is fine” is not an answer. A sheet of paper is.', 'do2')}
${flow([
    { t: '1 · expectation', s: '“if X breaks I see Y”', mau: B },
    { t: '2 · switch on', s: 'lab / test env only', mau: R },
    { t: '3 · observe', s: 'exit code, log, version', mau: O },
    { t: '4 · patch', s: 'exactly the gap', mau: P },
    { t: '5 · again', s: 'same fault, must pass', mau: G },
    { t: '6 · report', s: 'run 1 / run 2', mau: '#555' },
  ], { h: 110, fs: 15 })}
${two(box('A fire drill', 'An alarm on the wall proves nothing. Only when the building walks down the stairs do you learn whether an exit is locked. Each fault below is one test ring of the bell.', 'lam'),
    box('↪ GHA 15.3, 15.4 · this course 4.3, 10.3, 10.4, 11.3', 'Smoke + automatic rollback; readable red; flaky tests and cost in numbers; revoke → rotate → clean up; the offline-agent card; one run is not a measurement. Here they go into a drill.', ''))}` },

  { t: 'Six acceptance criteria, six programs', body: `
${cmp(['#', 'Criterion', 'Deliberate fault', 'Program'], [
    ['N1', 'A leaked secret is seen where it should be; two blind spots recorded in advance', 'fake token in git history, a log, an artifact, base64 (seen); working tree after delete, split in two (blind)', '01-ro-ri, 01b-khoang-commit'],
    ['N2', 'A hung/dead runner never makes anyone wait forever; repeatable jobs retry, deploys do not', 'static check of every job’s timeout and retry', '02-soat-treo'],
    ['N3', 'Deploy killed midway: old version runs, no orphaned lock, a way to heal', 'SIGTERM and SIGKILL at three points of the server script', '03-chet-giua-deploy'],
    ['N4', 'A bad release turns the job red; site back to the good version or a human paged', 'dies at once · wrong version · no image · previous image cleaned up', '04-deploy-hong'],
    ['N5', 'Build time stays inside the agreed budget', 'none: measure many runs, compute the critical path (⚠ until real numbers)', '05-do-thoi-gian'],
    ['N6', 'The handover README matches the real configuration', 'a README written in a hurry from memory', '06-soat-ban-giao'],
  ], { fs: 14.5, kw: 40, hm: ['#404040', B, R, G] })}
<p class="cap" style="margin:0">All measurements and outputs come from real runs on the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, shellcheck 0.11.0) — no Jenkins, GitLab Runner or Docker there: where needed the lesson prints commands and says it did not run them.</p>` },

  { t: 'Setting up the working folder', body: `
${sh(`cd jgc-lab
mkdir -p nghiem-thu/du-an nghiem-thu/ban-giao
cd nghiem-thu
# copy from the lesson 12.2 and 12.1 projects (adjust the paths to your machine)
cp -R <thu-muc-12.2>/app <thu-muc-12.2>/may-chu <thu-muc-12.2>/tap <thu-muc-12.2>/ci-templates du-an/
cp <thu-muc-12.1>/Jenkinsfile <thu-muc-12.1>/Jenkinsfile.deploy du-an/
# keep the original server script to compare before/after
cp du-an/may-chu/nhan-lenh.sh du-an/may-chu/nhan-lenh.goc.sh
node -e "require('js-yaml')" && echo "js-yaml OK"`, { title: 'nghiem-thu = acceptance, du-an = project, ban-giao = handover', fs: 12 })}
${jf(`export function ghiKq(id, dat, ghiChu, gia = false) { // gia = true: assumed numbers, not yet measured
  fs.mkdirSync(thuMuc, { recursive: true });
  fs.writeFileSync(\`\${thuMuc}/\${id}.json\`, JSON.stringify({ id, dat, ghiChu, gia }, null, 1));
}`, { fs: 12.5 })}
<p class="cap" style="margin:0">ghi-kq.mjs — excerpt: every program writes one pass/fail line into ket-qua/ for the final report (07-bien-ban.mjs). dat = passed, ghiChu = note.</p>
${two(box('Tools', 'Node 22+, bash, git, shellcheck, gitleaks, js-yaml from lesson 0.1 (WSL on Windows).', 'lam'),
    box('“goc” vs “va”', 'goc = original files (run 1), va = patched files (run 2): the same drills both times.', 'xanh'))}` },

  { t: 'Drill 1: where does the scanner see a leak?', body: `
${cmp(['Fake token planted in…', 'gitleaks mode', 'Exit', 'Seen?', 'Expected', 'Match', 'Detail (rule@file:line)'], [
    ['working tree (after the file is deleted)', 'dir', '0', 'NO', 'NO', Y, ''],
    ['git history', 'git', '<span class="do">3</span>', 'YES', 'YES', Y, 'generic-api-key@config/deploy.env:2'],
    ['build log', 'dir', '<span class="do">3</span>', 'YES', 'YES', Y, 'curl-auth-header@khac/build.log:1'],
    ['artifact folder', 'dir', '<span class="do">3</span>', 'YES', 'YES', Y, 'generic-api-key@artifact/.env:1'],
    ['base64-encoded file', 'dir', '<span class="do">3</span>', 'YES', 'YES', Y, 'generic-api-key@b64/secret.b64:1'],
    ['token split in code', 'dir', '0', 'NO', 'NO', Y, ''],
  ], { fs: 14.5, kw: 280, hm: ['#404040', B, R, O, P, G, '#555'] })}
<p class="cap" style="margin:0">node 01-ro-ri.mjs — REAL gitleaks on a temp repo; fake <code>gh</code>+<code>p_…</code> token built at run time, <code>--redact</code> so the scanner’s log is not a second leak; exit 3 = “secret found” (our --exit-code). Commits touching the token (git log -S): 6268b4b “remove secret from repo (removed!)”, ef68f86 “add deploy config”. ${TR}.</p>
${two(box('“Match” ≠ “saw everything”', 'The expectation was written <b>first</b>: four seen, two known blind spots. A pattern scanner reads strings, it does not run the program — green means “no pattern seen”, not “no secret”. base64 does not hide anything.', 'lam'),
    box('Trap — “I ran git rm and committed”', 'History is a ledger: every old commit, and every copy (teammates, mirrors, CI caches), keeps it. Treat the token as leaked from its first commit.', 'do2'))}` },

  { t: 'A leak: close the window, block the next', to: true, body: `
${flow([
    { t: '1 · Revoke', s: 'at the provider: window closes', mau: R },
    { t: '2 · Rotate', s: 'new token, one staging deploy', mau: O },
    { t: '3 · Bound', s: 'git log -S: first + last commit', mau: B },
    { t: '4 · Access logs', s: 'unusual use in the window?', mau: P },
    { t: '5 · Block next', s: 'MR scanner + pre-commit hook', mau: G },
  ], { h: 140, fs: 17 })}
<p class="cap" style="margin:0">The order from lesson 4.3: revoke first, rotate second, clean up last. The pipeline from 12.2 scans the image contents (ci/scan.sh), not the commits — drill 1 exposes that gap.</p>
${two(sh(`quét base..HEAD   (only the MR's commits)  -> exit 0
quét --all        (the whole history)      -> exit 3`, { title: 'node 01b-khoang-commit.mjs — real gitleaks on an old commit holding a fake token; translated', fs: 15 }) +
    `<p class="cap" style="margin:0">Scanning base..HEAD is exactly what the MR job on the next slide does.</p>`,
    box('A range guards only the new commits', 'A token already sitting in old history is not caught ⇒ also a <b>scheduled scan of the whole history</b> (<code>--all</code>).', 'do2'))}` },

  { t: 'Guard at the merge request: scan a commit range', body: `
${yml(`secret-history:
  stage: test
  image:
    name: ghcr.io/gitleaks/gitleaks:v8.30.1
    entrypoint: [""]
  needs: []
  variables:
    GIT_DEPTH: "0"
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
  script:
    - gitleaks git . --log-opts="$CI_MERGE_REQUEST_DIFF_BASE_SHA..HEAD" --redact --no-banner --exit-code 3`, { fs: 12.5, hl: [8, 12] })}
<p class="cap" style="margin:0">Job to add to .gitlab-ci.yml. CI_MERGE_REQUEST_DIFF_BASE_SHA exists only in merge request pipelines; GIT_DEPTH "0" fetches the full history so gitleaks can walk the range.</p>
${two(box('Main is not scanned by this job', 'Direct pushes to main or to a branch with no MR skip it (and the base SHA is empty there). Main is safe only if every change goes through an MR <b>and</b> a scheduled whole-history scan exists.', 'do2'),
    box('You should see (not run)', 'Push a test branch with the fake token, open an MR: secret-history turns red, log prints REDACTED, exit 3 — and stays red after you delete the file in a later commit.', 'xanh'))}` },

  { t: 'The Jenkins side, and a hung job cut off', body: `
${jf(`stage('quet-bi-mat') {
  agent { docker { image 'ghcr.io/gitleaks/gitleaks:v8.30.1'; args '--entrypoint=' } }
  options { timeout(time: 5, unit: 'MINUTES') }
  steps {
    // the checkout must fetch the full history (no shallow clone) so gitleaks can walk the commits
    sh 'gitleaks git . --redact --no-banner --exit-code 3'
  }
}`, { fs: 12.5 })}
<p class="cap" style="margin:0">Jenkinsfile — a secret-scan stage (quet-bi-mat) before building the image. Not run (no Jenkins/Docker); you should see it red, exit 3, REDACTED. withCredentials masks (****) only a value printed <b>verbatim</b>: base64 or split in two can reach the log.</p>
${two(sh(`$ date +%T; timeout 5 sleep 30; echo "ma thoat: $?"; date +%T
11:14:11
ma thoat: 124
11:14:16`, { title: 'a real run: a 5-second deadline cuts a “hung” job (macOS: gtimeout)', fs: 13 }),
    box('5 seconds apart, not 30', 'Exit <b>124</b> = timeout’s “deadline expired”. Without a deadline a hung job holds its place forever — like a taxi driver who switches off and no rule says “no news after X minutes ⇒ trip lost”. Tools: <b>timeout</b> and <b>retry</b>.', 'xanh'))}` },

  { t: 'Drill 2a: every job’s deadline and retry', body: two(
    cmp(['GitLab job', 'Run 1 (12.2 file)', 'Run 2 (patched)'], [
      ['default retry', 'none', 'max 2, when runner_system_failure'],
      ['test · lint · build-image', `timeout –, retry 0 ${X} no timeout; no retry when runner dies`, `10 / 5 / 15 min, retry 2 ${Y}`],
      ['deploy-review · stop-review', `timeout –, retry 0 ${X} no timeout`, `10 / 5 min, retry 0 ${Y}`],
      ['deploy-staging · deploy-production', `timeout –, retry 0 ${X} no timeout`, `10 / 10 min, retry 0 ${Y}`],
      ['Jenkins: stage test, build, scan', `${Y} has timeout`, `${Y}`],
      ['Jenkins: node(\'docker\') in post', `${X} holds an agent, no timeout`, `${Y}`],
      ['Jenkins: stage kiem-sha', `${X} holds an agent, no timeout`, `${Y}`],
      ['Result', '<span class="do">GitLab 10 errors, Jenkins 2</span>', '<span class="xanh">0 and 0</span>'],
    ], { fs: 13.5, kw: 210, hm: ['#404040', R, G] }) +
    `<p class="cap" style="margin:0">node 02-soat-treo.mjs goc | va — STATIC check (merges extends; Jenkins by text matching, no Groovy); rows grouped; ${TR}.</p>`,
    box('The rule — a design choice', 'Jobs safe to repeat (test, lint, image build) retry by themselves when a runner dies. <b>Deploys do not</b>: the on-call person checks the running version, then decides.', 'lam') +
    box('No job declared a timeout', 'The “deadline” was a project or runner default the docs don’t state — open your settings, don’t guess. timeout inside default sits behind a flag that is off: write it on each job.', 'do2'), 'r64') },

  { t: 'The patches for drill 2a', body: two(
    sh(` default:
   tags: [jgc-lab]
+  retry:
+    max: 2
+    when: runner_system_failure
 test:
+  timeout: 10 minutes
   extends: .node-test
 …
 deploy-production:
+  timeout: 10 minutes
+  retry: 0
   extends: .ssh`, { title: '.gitlab-ci.yml diff — excerpt (every job gets a timeout; deploy/stop jobs retry: 0)', fs: 12.5 }),
    sh(`       node('docker') {
-        labflowBao()
+        timeout(time: 5, unit: 'MINUTES') {
+          labflowBao()
+        }
       }
 …
     stage('kiem-sha') {
       agent { label 'deploy' }
+      options { timeout(time: 5, unit: 'MINUTES') }`, { title: 'Jenkinsfile + Jenkinsfile.deploy diff — excerpt', fs: 12 }) +
    jf(`retry(count: 2, conditions: [agent()]) {
  node('docker') {
    timeout(time: 10, unit: 'MINUTES') {
      sh './ci/test.sh'`, { fs: 11.5 }) +
    `<p class="cap" style="margin:0">Scripted / script {} only — not run. Declarative stage-level agent: a retry inside steps reruns on the same dead agent.</p>`) + `
${box('You should see (not run)', 'Stop the agent mid-build (<code>docker compose stop agent-ci</code>, or <code>… stop runner</code>) and record “agent stopped at …, job ended at …, state …” with your own numbers — and the deploy job did not retry by itself.', 'xanh')}` },

  { t: 'Drill 2b: the deploy process killed midway', body: `
${flow([
    { t: '1 · take the lock', s: 'flock, else mkdir', mau: B },
    { t: '2 · pull new image', s: 'old still runs · K1, K2', mau: G },
    { t: '3 · remove old one', s: 'site has no container', mau: R },
    { t: '4 · run new one', s: 'K3 kills just before', mau: O },
    { t: '5 · record version', s: 'state = SHA', mau: P },
  ], { h: 110, fs: 15 })}
${cmp(['03-chet-giua-deploy.mjs', 'Right after the kill', 'Deploy again', 'Run 1 (goc)', 'Run 2 (va)'], [
    ['K1 · SIGTERM during pull', 'prod 1ccba934 · lock left: none', 'B → exit 0, runs 7e9d5c7c', `${Y} PASS`, `${Y} PASS`],
    ['K2 · SIGKILL during pull', 'prod 1ccba934 · lock left: <b>production.lockd</b>', 'run 1: exit 1, still 1ccba934 · run 2: exit 0, 7e9d5c7c', `${X} FAIL (orphaned lock)`, `${Y} PASS`],
    ['K3 · SIGKILL after removing old, before new', 'prod: <span class="do">nobody listening</span> · state 1ccba934', 'A (from state) → exit 0, runs 1ccba934', `${Y} PASS*`, `${Y} PASS*`],
  ], { fs: 13.5, kw: 220, hm: ['#404040', B, O, R, G] })}
<p class="cap" style="margin:0">REAL deploy.sh + nhan-lenh.sh, fake ssh/docker (GIA_CHAM makes pull/run 3 s slow; the whole process group is killed). *self-heal path exists, but the site was dead in the gap. ${TR}.</p>
${three(box('flock', 'OS file lock: released by itself when the holder dies.', 'lam'), box('trap … EXIT', 'runs on success, error, SIGTERM — <b>not SIGKILL</b>.', 'do2'), box('kill -0 PID', 'asks “is it alive?”, kills nothing.', ''))}` },

  { t: 'The K2 fix, and why deploys never auto-retry', body: `
${sh(`  khoa="$goc/state/$ten.lockd"
  if ! mkdir "$khoa" 2>/dev/null; then
    # a lock left by a dead process (killed with kill -9) is taken over; if the owner is alive, refuse
    chu="$(cat "$khoa/pid" 2>/dev/null || echo 0)"
    if [[ "$chu" =~ ^[0-9]+$ ]] && [[ "$chu" -gt 0 ]] && kill -0 "$chu" 2>/dev/null; then
      echo "dang co lan deploy khac" >&2; exit 75
    fi
    rm -rf "$khoa"
    mkdir "$khoa" 2>/dev/null || { echo "dang co lan deploy khac" >&2; exit 75; }
  fi
  echo "$$" > "$khoa/pid"
  trap 'rm -rf "$khoa"' EXIT`, { title: 'nhan-lenh.va.sh — the new mkdir branch (diff excerpt): write the owner’s PID, take over a dead owner’s lock', fs: 11.5 })}
${three(box('A real finding', 'The mkdir fallback could not tell its owner was dead — never tested (macOS has no flock; Linux flock frees it). Limit: a reused PID can fool kill -0; at scale use flock.', 'lam'),
    box('K3 is not a script bug', 'One container swapped on one machine has a dead gap. Avoiding it: two versions at once (rolling, blue/green — Kubernetes course). Know it, keep it short, heal.', ''),
    box('Trap — retry on every job', 'A half-killed deploy may have removed the old version; an instant retry can hit the lock or half-done state. “Run again” = a human, after /health.', 'do2'))}` },

  { t: 'Drill 3: four kinds of bad deploy', body: `
${cmp(['#', 'Fault switched on', 'Expectation written first', 'Job', 'Last two log lines', 'Production after'], [
    ['H1', 'a version that starts and dies at once', 'smoke fails, roll back, job red', '<span class="do">exit 1</span>', 'SMOKE OK | DA QUAY LUI (job van DO)', 'ac571013'],
    ['H2', 'runs, but /health reports the wrong version', 'smoke asks for the exact SHA, rolls back, red', '<span class="do">exit 1</span>', 'SMOKE OK | DA QUAY LUI (job van DO)', 'ac571013'],
    ['H3', 'a commit that never had an image built', 'pull fails, good version keeps running, rollback branch, red', '<span class="do">exit 1</span>', 'DA QUAY LUI (job van DO) | khong co anh trong kho', 'ac571013'],
    ['H4', 'bad version + previous image already cleaned up', 'rollback fails too, “call on-call”, red', '<span class="do">exit 1</span>', '<b>QUAY LUI CUNG HONG: goi nguoi truc</b> | khong co anh trong kho', '<span class="do">phien-ban-cu</span>'],
  ], { fs: 12, kw: 40, hm: ['#404040', R, B, O, '#555', G] })}
<p class="cap" style="margin:0">node 04-deploy-hong.mjs — REAL scripts, fake server/registry; good = ac571013; all four PASS. DA QUAY LUI (job van DO) = rolled back (job still RED) · khong co anh trong kho = no image · QUAY LUI CUNG HONG: goi nguoi truc = rollback failed: call on-call · phien-ban-cu = the bad build. ${TR}.</p>
${three(box('H4 is not good news', 'Prod runs the bad version; only a human can rescue it. Cleanup deleted the previous image ⇒ keep the <b>last two deployed versions</b> (10.5).', 'do2'),
    box('Read in time order', 'H1/H2: SMOKE OK is the smoke after rollback. H3: “no image” is stderr, printed last; the good container is recreated.', 'lam'),
    box('Red after rollback', 'On purpose: green would hide that the version is bad.', 'xanh'))}` },

  { t: 'Measure: why one run is not a measurement', body: `
${critFig()}
<p class="cap" style="margin:0">Illustration — critical path (needs): 2.2 + 120 + 30 = <b>152.2 s</b>; one at a time: 244.4 s. Two cooks: the longest dish plus what follows it; lint runs alongside, so cutting it changes nothing.</p>
${two(cmp(['Step (1 warm-up dropped, 5 runs)', 'min ms', 'median', 'max'], [
      ['test.sh', '111', '112', '116'],
      ['smoke.sh', '2072', '<span class="do">2077</span>', '2083'],
      ['smoke.sh (SMOKE_WAIT=0.2)', '273', '<span class="xanh">274</span>', '284'],
      ['shellcheck', '62', '66', '69'],
      ['scan.sh (folder)', '31', '32', '33'],
    ], { fs: 13, kw: 230, hm: ['#404040', B, G, R] }) + `<p class="cap" style="margin:0">node 05-do-thoi-gian.mjs — REAL measurement on the authoring machine; ${TR}.</p>`,
    box('One wasteful spot', 'smoke.sh sleeps a fixed 2 s: SMOKE_WAIT=0.2 ⇒ median ≈ 0.27 s. Change one thing, measure the same way (11.3).', 'xanh') +
    box('Three numbers', 'Queue time, each job’s run time, the longest chain (10.3).', 'lam'))}` },

  { t: 'Tables A and B, and the budget', body: two(
    cmp(['A · measured only', '1 runner', '2 runners', 'unlimited'], [
      ['fully sequential', '4.4s', '4.4s', '4.4s'],
      ['by stages (no needs)', '4.4s', '2.3s', '2.2s'],
      ['by needs (as the file)', '4.4s', '2.3s', '2.2s'],
    ], { fs: 15, kw: 210, hm: ['#404040', B, B, B] }) +
    `<p class="cap" style="margin:0">Unmeasured jobs count 0 s — too small to tell the ways apart; it only proves the program runs.</p>` +
    cmp(['B · measured + ASSUMED (build-image 120 s, deploy-staging 30 s, lint 90 s)', '1 runner', '2 runners', 'unlimited'], [
      ['fully sequential', '244.4s', '244.4s', '244.4s'],
      ['by stages (no needs)', '244.4s', '242.2s', '240.0s'],
      ['by needs (as the file)', '244.4s', '<span class="xanh">152.2s</span>', '<span class="xanh">152.2s</span>'],
    ], { fs: 15, kw: 210, hm: ['#404040', O, O, O] }) +
    `<p class="cap" style="margin:0">SIMULATION of needs/stages (skips image pulls, cache, queue); assumptions are self-set practice values, NOT measurements. ${TR}.</p>`,
    box('Budget gate', '“Main-branch pipeline ≤ 600 s with 2 runners” — a practice number, not a standard ⇒ PASS (152.2 s) but shown as <b>⚠</b> until real numbers (<code>--that=&lt;seconds&gt;</code>).', 'lam') +
    box('needs only helps with runners', '1 runner: both 244 s. Unlimited = 2: the chain must go in order.', '') +
    box('Trap — measure once, put it on your CV', 'Report median + min–max of ≥ 5 runs (duration, queued_duration from GitLab/Jenkins).', 'do2'), 'r64') },

  { t: 'Write: a handover README checked by machine', body: two(
    sh(`# LabFlow CI/CD
Pipeline cho LabFlow trên Jenkins và GitLab CI.
## Chạy thử ở máy
Chạy \`ci/test.sh\` rồi \`ci/smoke.sh\`.
## Bí mật và biến
| Tên | Dùng ở đâu |
|---|---|
| \`SSH_PRIVATE_KEY\` | deploy |
| \`DEPLOY_HOST\` | deploy |
## Quay lui
Chạy \`ci/rollback.sh\` để về bản trước.`, { title: 'ban-giao/README.v1.md — written in a hurry, from memory', fs: 12 }) +
    `<p class="cap" style="margin:0">Vietnamese as in the lesson. Sections: run locally · secrets and variables · roll back (“run ci/rollback.sh to go back”).</p>`,
    cmp(['06-soat-ban-giao.mjs', 'README.v1.md'], [
      ['names', '8 variable/credential names really used, only 2 written'],
      ['sections', `${X} missing “Diagram”, “When it breaks”, “Contacts”`],
      ['drill date', `${X} no date of the last drill`],
      ['paths', `${X} <b>ci/rollback.sh</b> does not exist`],
      ['both ways', `${X} config uses SSH_KNOWN_HOSTS, APP_URL, ghcr-push, ghcr-read, labflow-vps-key, labflow-known-hosts — not listed`],
      ['RESULT', '<span class="do">11 places wrong or missing</span>'],
    ], { fs: 14, kw: 90, hm: ['#404040', R] }) +
    `<p class="cap" style="margin:0">Checks: sections + drill date; backticked paths exist; names both ways (\${NAME:?} in ci/*.sh, credentialsId); real gitleaks on the folder. ${TR}.</p>` +
    box('The most dangerous line', '<code>ci/rollback.sh</code> does not exist — and the README sends the on-call person to it exactly when things are broken.', 'do2'), 'r46') },

  { t: 'The rewrite: names, not values', body: `
${sh(`Diễn tập gần nhất: 2026-12-09 (bí mật lộ, runner chết giữa deploy, bản deploy hỏng).
## Bí mật và biến
Chỉ ghi TÊN. Giá trị nằm ở kho biến của GitLab hoặc credentials của Jenkins, không nằm trong repo.
| \`SSH_PRIVATE_KEY\` | GitLab: biến kiểu File theo scope | \`ci/deploy.sh\` |
| \`labflow-vps-key\` | Jenkins credentials (folder labflow-deploy) | \`Jenkinsfile.deploy\` |
## Khi hỏng
- \`QUAY LUI CUNG HONG: goi nguoi truc\` nghĩa là bản trước cũng không chạy được: gọi người trực ngay.
## Quay lui
Ảnh của bản tốt phải còn trong registry: quy tắc giữ ảnh không được dọn hai bản đã deploy gần nhất.`, { title: 'ban-giao/README.md — excerpt of the rewrite (also a Mermaid flowchart, the full 8-row table, Contacts)', fs: 12 })}
<p class="cap" style="margin:0">Last drill date · only NAMES (values in GitLab variables / Jenkins credentials) · the exact log strings deploy.sh prints · keep the last two deployed images.</p>
${two(sh(`soát README.md: 8 tên biến/credentials dùng thật, 8 tên được ghi
KẾT QUẢ: README khớp với cấu hình`, { title: 'the checker: 8 names used, 8 written — “README matches the configuration”', fs: 12 }) +
    box('Trap — written once, never run again', 'The pipeline changes, the README does not. “Last drill” is a dated commitment: rerun after every upgrade. Contacts empty on purpose — fill before handover.', 'do2'),
    layers([
      { t: 'Git', s: 'pipeline files + README, reviewed', mau: '#555' },
      { t: 'CI platform', s: 'GitLab + Jenkins, same ci/ scripts', mau: O },
      { t: 'Runner', s: 'builds retry, deploys do not', mau: B },
      { t: 'Server', s: 'one key + one lock per env', mau: R },
      { t: 'After deploy', s: 'exact-SHA smoke, rollback, a human', mau: G },
    ], { kw: 110 }), 'r64')}` },

  { t: 'The acceptance report: run 1 and run 2', body: `
${cmp(['LabFlow acceptance report', 'Run 1', 'Run 2'], [
    ['N1 leaked secret', Y, Y],
    ['N2 hung/dead runner: timeout on every job, deploy does not auto-retry', X, Y],
    ['N3 killed mid-deploy: old version alive, no orphaned lock, a way to heal', X, Y],
    ['N4 bad deploy: job red, roll back or page a human', Y, Y],
    ['N5 time inside the budget (⚠ = on assumed numbers)', W, W],
    ['N6 handover README matches the configuration', X, Y],
  ], { fs: 15.5, hm: ['#404040', R, G] })}
<p class="cap" style="margin:0">node 07-bien-ban.mjs (biên bản = report) — CONCLUSION: <b>ready, except N5 pending real measurements</b>. ✓ = matches the expectation written first · ✗ = deviates · ⚠ = on assumed numbers only. ${TR}.</p>
${two(sh(`rm -rf ket-qua
node 01-ro-ri.mjs
node 02-soat-treo.mjs goc; node 02-soat-treo.mjs va
node 03-chet-giua-deploy.mjs goc; node 03-chet-giua-deploy.mjs va
node 04-deploy-hong.mjs
node 05-do-thoi-gian.mjs build-image=120 deploy-staging=30 lint=90
node 06-soat-ban-giao.mjs README.v1.md; node 06-soat-ban-giao.mjs README.md
node 07-bien-ban.mjs`, { title: 'the whole session, in order', fs: 12.5 }),
    box('Where the drill pays off', '“Run 1 ✗, run 2 ✓”: N2, N3, N6 exposed real defects that were patched. N1 ✓ at once still keeps the split-token limit. N5: enter your real median with --that.', 'lam'), 'r64')}` },

  { t: 'What if…? and the attacker’s view', body: two(
    icards([
      ['warn', 'Drill breaks the env?', 'Lab or separate staging, separate keys (12.2). Ask: if it leaks into prod, what stops it?', R],
      ['search', 'False positive?', 'Keep the scanner: gitleaks ignore file, reason + reviewer.', O],
      ['chart', 'Numbers vary a lot?', 'That is information (shared runner, cold cache, flaky test): record min–max, don’t average it away.', B],
      ['book', 'README not read?', 'Repo root, project description, the red deploy job’s message.', G],
    ], 2),
    box('A backup never restored', 'GitLab.com, 31 Jan 2017: data deleted by mistake on the primary; changes ~17:20–00:00 UTC lost; the usable copy was a manual snapshot ~6 h old (8.4).', 'do2') +
    box('curl … | bash in CI', 'Codecov (notice updated from 15 Apr 2021): the uploader sent env vars out; customers rotated all CI secrets — then “a leaked secret” is not just an exercise.', 'do2') +
    box('An unpatched controller', 'CVE-2024-23897 (24 Jan 2024, Critical): arbitrary file read via the CLI. Report “advisory → my upgrade” time (10.1).', 'lam'), '') },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com — drills that were real incidents', '02/07/2026: prod missing /api/v1/gifs ⇒ a 404 smoke gate. 18/08/2026: wrong Dockerfile, all green, API 502 ≈ 7 min ⇒ thu-anh.sh. 23/09/2026: HEAD pushed, 26 undeployed commits ⇒ pin the SHA.', 'lam') +
    box('What one VPS needs', 'A bad version tried outside prod, a real rollback, the previous image kept, one README page. Full machinery: when a second person operates it or a client wants a signed sheet.', 'xanh'),
    icards([
      ['check', 'Signed checklist', 'Acceptance / UAT / sign-off: conditions first, evidence attached.', G],
      ['bell', 'Who sees red at 2 a.m.?', 'Chat alert with the job link + QUAY LUI CUNG HONG; on-call rotation (5.4).', R],
      ['key', 'Scheduled rotation', 'Tokens, keys, passwords on a policy interval; README says how.', O],
      ['flag', 'Game days', 'Periodic fault drills (incident-response, cloud-architecture courses).', P],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up'], [
    ['Intern', 'How do you know the deploy pipeline is safe with a bad version?', 'Push bad versions to staging (dies at once, wrong version); expect red + back to the good version; verify with curl /health.', 'Why red after rollback? The team must learn it is bad.'],
    ['Fresher', 'Runner dies mid-job: let deploy retry?', 'Timeout everywhere; test/build retry on runner_system_failure; deploy does not.', 'Why can a build retry? Same result; a half-killed deploy may have removed the old version.'],
    ['1–2 yrs', 'Token committed, removed later — enough?', 'No: history intact. Revoke, rotate, bound the window (git log -S), check access logs, add MR scanning.', 'Rewrite history? Cannot recall copies.'],
    ['3+ yrs', 'Pipeline slow: measure and decide?', 'Many runs, same conditions, median + range, queue vs run time, critical path; optimise only on the path.', 'When does needs not help? One runner, or the slowest job at the end of the chain.'],
  ], { fs: 18.5, kw: 80, hm: ['#404040', B, G, O] }) },

  { t: 'Summary — and after the course', to: true, body: `
<ul style="font-size:22px">
<li>Acceptance is a <b>drill</b>: expectation first, fault somewhere safe, patch, again, a run 1 / run 2 report</li>
<li>Deleting a token from a commit does not delete it from <b>history</b>; green only means “no pattern seen”</li>
<li>Every job gets a <b>timeout</b>; retry only repeatable work; <b>never auto-retry a deploy</b></li>
<li>Killing a deploy midway shows the <b>orphaned lock</b> and the dead gap a static check cannot see</li>
<li>A bad release turns the job <b>red even after rollback</b>; keep the last two deployed images</li>
<li>Measure many runs (median + range), compute the <b>critical path</b>; let a machine check the README</li>
</ul>
${box('Next — after the course', 'Rerun this acceptance session after every Jenkins upgrade or runner change and update the README’s “last drill” date. Read on: the GitLab CI/CD YAML reference (retry, timeout, needs, resource_group), Jenkins Pipeline Syntax, gitleaks, GitLab’s 31 January postmortem, the Codecov notice. Going deeper: rolling update / blue-green in the Kubernetes course; drills and runbooks in incident-response; fault injection in cloud-architecture (in preparation).', 'lam')}` },
]);
