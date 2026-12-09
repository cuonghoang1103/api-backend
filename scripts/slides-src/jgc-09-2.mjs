/**
 * jgc-09-2 — Jenkins & GitLab CI · Chapter 9 · Lesson 9.2 "Porting to a Jenkinsfile, step by step"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s09-porting-one-pipeline-across-three-platfo.mjs
 * › jgc-9-2-sang-jenkins. Jenkinsfile / Jenkinsfile.deploy / bash / JSON / lệnh chép nguyên (cú pháp ${…} thật viết \${…}).
 * Output 01-shell, 05-commit-gop, 06-quet-rong, 07-cong-sha, 08-thu-tu, 02-soat, 04-hai-ben, 03-mo-phong có nhãn TIẾNG VIỆT
 * ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated"; dòng do script/công cụ in ra giữ nguyên.
 * Jenkins thật: bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see".
 */
import { lamDeck, jf, yml, sh, two, three, box, icards, cmp, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-09-2', code: 'JGC 9.2', title: 'Porting to a Jenkinsfile, step by step', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;

/* Hàng hộp có mũi tên, mô tả dưới hộp. */
function boxRow(items, o = {}) {
  const { w = 1110, bh = 74, gap = 34, fs = 19, dfs = 15 } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = bh + 12 + nd * (dfs + 5) + 8;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">${MK('b92')}`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${2 + bh / 2 - 5}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    s += `<text x="${x + bw / 2}" y="${2 + bh / 2 + 19}" text-anchor="middle" font-size="${fs - 4}" fill="#333">${it.s}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${bh + 24 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${2 + bh / 2}" x2="${x + bw + gap - 3}" y2="${2 + bh / 2}" stroke="${N}" stroke-width="3" marker-end="url(#b92)"/>`;
  });
  return s + '</svg>';
}

/* Thư mục và credential: CI không thấy khoá VPS. */
function folders() {
  const W = 1110, H = 210;
  const fold = (x, w, m, t, job, creds) => `<rect x="${x}" y="22" width="${w}" height="180" rx="14" fill="${hx(m)}10" stroke="${m}" stroke-width="2.4"/>` +
    `<rect x="${x + 16}" y="8" width="150" height="28" rx="7" fill="${m}"/><text x="${x + 91}" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">folder</text>` +
    `<text x="${x + 20}" y="66" font-size="22" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 20}" y="94" font-size="16" fill="#333">${job}</text>` +
    creds.map((c0, k) => `<rect x="${x + 20}" y="${112 + k * 40}" width="${w - 40}" height="32" rx="8" fill="#fff" stroke="${m}" stroke-width="1.5"/>` +
      `<text x="${x + 34}" y="${133 + k * 40}" font-size="15.5" fill="#333">🔑 ${c0}</text>`).join('');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('f92')}`;
  s += fold(0, 470, B, 'labflow-ci', 'multibranch job labflow — runs PR and branch Jenkinsfiles', ['ghcr-push · write:packages', 'ghcr-read · read:packages']);
  s += fold(640, 470, R, 'labflow-deploy', 'job deploy-prod — Jenkinsfile.deploy from */main', ['labflow-vps-key · may only run deploy &lt;sha&gt;', 'labflow-known-hosts · server fingerprint']);
  s += `<line x1="474" y1="110" x2="634" y2="110" stroke="${N}" stroke-width="3" marker-end="url(#f92)"/>`;
  s += `<text x="554" y="98" text-anchor="middle" font-size="14" font-weight="700" fill="${N}">build job: … SHA</text>`;
  s += `<text x="554" y="134" text-anchor="middle" font-size="13" fill="#555">one string only</text>`;
  return s + '</svg>';
}

/* Đường mount: daemon ở dind chỉ thấy /home/jenkins/agent. */
function mountFig() {
  const W = 540, H = 250;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">${MK('d92')}`;
  const bx = (x, m, t) => `<rect x="${x}" y="6" width="196" height="238" rx="14" fill="${hx(m)}10" stroke="${m}" stroke-width="2.2"/><text x="${x + 98}" y="32" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
  s += bx(0, B, 'agent (jenkins)') + bx(344, P, 'dind — Docker daemon');
  const pill = (x, y, m, t, f = '#fff') => `<rect x="${x}" y="${y}" width="172" height="40" rx="9" fill="${f}" stroke="${m}" stroke-width="1.8"/><text x="${x + 86}" y="${y + 25}" text-anchor="middle" font-size="14" fill="#333">${t}</text>`;
  s += pill(12, 60, R, '/tmp/… (scan.sh temp)', '#fdf0ee') + pill(12, 170, G, '/home/jenkins/agent', '#f1f9f4');
  s += pill(356, 60, R, 'sees an EMPTY folder', '#fdf0ee') + pill(356, 170, G, '/home/jenkins/agent', '#f1f9f4');
  s += `<line x1="186" y1="80" x2="352" y2="80" stroke="${R}" stroke-width="2.6" stroke-dasharray="6 4" marker-end="url(#d92)"/>`;
  s += `<line x1="186" y1="190" x2="352" y2="190" stroke="${G}" stroke-width="2.6" marker-end="url(#d92)"/>`;
  s += `<text x="270" y="112" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">docker run -v</text>`;
  s += `<text x="270" y="130" text-anchor="middle" font-size="14" font-weight="700" fill="${R}">folder:/quet</text>`;
  s += `<text x="270" y="150" text-anchor="middle" font-size="12.5" fill="#555">resolved on the daemon</text>`;
  s += `<text x="270" y="216" text-anchor="middle" font-size="14" font-weight="700" fill="${G}">shared area</text>`;
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 9 — One pipeline, three platforms', bai: '9.2' }, [
  { cover: true, t: 'Porting to a Jenkinsfile,<br>step by step', sub: 'Not translating YAML line by line:<br>you rebuild what GitHub used to do for you.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Move 9.1’s <b>release.yml</b> to Jenkins: triggers, matrix, secrets, production environment, approval with <b>input</b></li>
<li>Finish with <b>two Jenkinsfiles</b>, a list of what Jenkins has <b>no ready equivalent</b> for, and a way to compare both sides</li>
</ul>
${two(box('Analogy: serviced apartment vs self-built house', 'GitHub Actions comes with cleaning, a guard and a safe. Jenkins is a house you build: anything is possible, but nobody cleans unless you assign someone. Porting = finding every service that used to happen <b>silently</b>.', 'lam'),
    box('A hypothetical internship scene', 'Ticket: “move the LabFlow pipeline to the client’s Jenkins”. Week one needs no production access: write the Jenkinsfile, check it statically, run the tests on a practice repo.', ''))}
${box('You need', 'Lab 0.1 (agent1), Docker for the agent (3.1), jgc-lab/b91 (9.1); Node 22+, git, bash, <b>dash</b> (a small shell), shellcheck, gitleaks. Port <b>20401</b> free. Windows: WSL.', 'xanh')}` },

  { t: 'The result: two pipelines, not one', body: `
${boxRow([
    { t: 'CI job', s: 'test → build → scan', d: ['Jenkinsfile, runs for PRs and', 'main. Holds no production key.'], m: B },
    { t: 'job call', s: 'build job: …deploy-prod', d: ['Passes one string across:', 'the commit SHA.'], m: O },
    { t: 'Deploy job', s: 'check SHA → approve → deploy', d: ['Jenkinsfile.deploy read from main;', 'the SSH key credential is its only.'], m: R },
    { t: 'VPS', s: 'deploy sha', d: ['Same ci/deploy.sh:', 'smoke test, rollback.'], m: G },
  ], { fs: 20, dfs: 15.5 })}
${tt(['In release.yml', 'In Jenkins', 'How equivalent'], [
    ['on: pull_request, push', 'Multibranch Pipeline + when', 'Partly lives in job configuration'],
    ['concurrency cancelling old PR runs', 'milestone', 'Close'],
    ['strategy.matrix · container: · needs', 'matrix + failFast true · agent { docker } · stage order', 'Built in · Docker Pipeline plugin · built in'],
    ['secrets.GITHUB_TOKEN', 'A token you create and store as a credential', '<span class="do">Do it yourself</span>'],
    ['environment: production', 'Separate job in a separate folder + input', '<span class="do">Assemble it yourself</span>'],
    ['concurrency: production', 'lock (Lockable Resources plugin)', 'Close'],
    ['GITHUB_SHA · RUNNER_TEMP', 'GIT_COMMIT · WORKSPACE_TMP', 'Same on push, differs on PRs · machine not wiped'],
  ], { fs: 16, w: [300, 410] })}` },

  { t: 'Step 1: do not paste a run: block into sh', body: tw(
    sh(`mkdir b92
cp -R b91/ci b91/release.yml b92/
cp -R labflow/src labflow/test b92/
cd b92
node ../b91/03-mo-phong.mjs > goc.txt   # "behaviour snapshot" of the original`, { title: 'from jgc-lab — the scripts in ci/ travel unchanged', fs: 14 }) +
    sh(`shellcheck (as sh) -> exit 1
dan-nguyen.sh:3:16: warning: In POSIX sh, case modification is undefined. [SC3059]

running only the line: image="ghcr.io/\${GITHUB_REPOSITORY,,}:$GITHUB_SHA"
dash -> exit 2: dash: 1: Bad substitution`, { title: 'node 01-shell.mjs — shellcheck 0.11.0 and dash really run', fs: 13.5, hl: [2, 5] }) +
    `<p class="cap" style="margin:0">Labels ${TR}; tool messages verbatim.</p>`,
    box('GitHub runs bash, Jenkins sh runs /bin/sh', 'On Debian and Ubuntu, /bin/sh is <b>dash</b>. <code>\${VAR,,}</code> (lower-casing) is bash-only.', 'do2') +
    box('The port', 'Writes the lower-case image name straight into <code>IMAGE_REPO</code>.', 'xanh') +
    box('-xe by default', 'The sh step prints every command to the log. A block that touches secrets starts with <code>set +x</code>.', 'lam'), '700px 1fr') },

  { t: 'Step 2: triggers, half outside the Jenkinsfile', body: `
${yml(`{
  "loaiJob": "multibranch",
  "locTen": "main PR-*",
  "chienLuocPR": "Merging the pull request with the current target branch revision"
}`, { fs: 14.5 })}
<p class="cap" style="margin:0">cau-hinh-job.json (“job configuration”) — Jenkins does not read it: a reviewable record of the boxes you ticked (Multibranch Pipeline, 2.4), and the simulation’s input.</p>
${tw(steps([
      '<b>Branch source that knows PRs</b> — GitHub (GitLab) Branch Source; a plain “Git” source sees only branches',
      '<b>PR strategy: merge with the target</b> — not “The current pull request revision”',
      '<b>Name filter main PR-*</b> — the branch or PR name (PR-7; MR-7 on GitLab), not the target',
      '<b>Tell Jenkins</b> — a webhook; Jenkins on localhost cannot receive one ⇒ periodic scanning',
    ]),
    box('PR into another branch', 'still passes the filter ⇒ test adds <code>changeRequest target: \'main\'</code>.', 'lam') +
    box('Public repo: forks', 'Untrusted PR ⇒ Jenkinsfile from the <b>target</b> branch. Never “Everyone”.', 'do2'), '1fr 400px')}` },

  { t: 'Why a PR must test the merge commit', body: `
${cmp(['node 05-commit-gop.mjs — git and node --test really run', 'node --test'], [
    ['feature branch head (new code calls timPhong)', '<span class="xanh">exit 0</span>'],
    ['main (function renamed to timPhongTrong)', '<span class="xanh">exit 0</span>'],
    ['trial merge commit (no conflict)', '<span class="do">exit 1</span>'],
  ], { fs: 20, kw: 700, km: '#404040', hm: ['#404040', B] })}
${sh(`SyntaxError: The requested module './phong.mjs' does not provide an export named 'timPhong'`, { title: 'the line printed for the merged result — verbatim', fs: 15 })}
<p class="cap" style="margin:0">Row labels ${TR}. The temp repo builds exactly lesson 9.1’s promised case.</p>
${two(box('Both sides green, merged result red', 'Git reports no conflict, yet the merged result breaks.', 'do2'),
    box('Choose “merge”, not “head”', 'Choosing head (branch tip only) <b>silently removes</b> this layer of protection.', 'xanh'))}` },

  { t: 'Jenkinsfile (1/4): cancel old PR runs', body: tw(
    jf(`pipeline {
  agent none
  environment {
    IMAGE_REPO = 'ghcr.io/ten-cua-ban/labflow'
  }
  stages {`, { fs: 13.5 }) +
    jf(`    stage('huy-pr-cu') {
      when { changeRequest() }
      steps {
        script {
          def so = env.BUILD_NUMBER as int
          if (so > 1) {
            milestone(so - 1)
          }
          milestone(so)
        }
      }
    }`, { fs: 13.5, hl: [7, 9] }) +
    `<p class="cap" style="margin:0">Header comment: “LabFlow CI, ported from release.yml (lesson 9.1). Job: Multibranch Pipeline.” Change ten-cua-ban (“your name”) to your GitHub name in lower case. agent none: each stage asks for what it needs.</p>`,
    tt(['PR run', 'Call', 'What happens'], [
      ['#1', 'milestone(1)', 'so = 1, no milestone 0. #1 passes 1, moves on to test'],
      ['#2', 'milestone(1)', '“Line up on the same mark” — nothing happens to #1 yet'],
      ['#2', 'milestone(2)', '#2 passes 2; #1 passed 1 but not 2'],
      ['', '<b>result</b>', '<span class="do">#1 is aborted</span> — only #2 carries on'],
    ], { fs: 16, w: [55, 120] }) +
    box('milestone replaces cancel-in-progress', 'Numbers must increase within a run, or “Invalid ordinal”. Not disableConcurrentBuilds with abortPrevious: true at the top — it would also abort a main run that is deploying.', 'lam'), '690px 1fr') },

  { t: 'Jenkinsfile (2/4): the test matrix', body: `
${two(jf(`    stage('test') {
      when {
        anyOf {
          branch 'main'
          changeRequest target: 'main'
        }
      }
      failFast true
      matrix {
        axes {
          axis {
            name 'NODE'
            values '22', '24'
          }
        }
        agent {
          docker {`, { fs: 13.5, hl: [8] }),
    jf(`            image "node:\${NODE}-bookworm"
            label 'docker'
          }
        }
        options {
          timeout(time: 10, unit: 'MINUTES')
        }
        stages {
          stage('chay-test') {
            steps {
              sh './ci/test.sh'
              sh './ci/smoke.sh'
            }
          }
        }
      }
    }`, { fs: 13.5 }))}
${icards([
    ['x', 'Fail-fast', 'GitHub defaults to true; Jenkins lets all cells finish — write <code>failFast true</code>.', R],
    ['server', 'Fresh machine per cell', 'agent1 has one executor: cells queue — same result, longer.', O],
    ['clock', 'Timeout clock', 'Options apply before the agent is requested: waiting counts.', B],
  ], 3)}` },

  { t: 'Jenkinsfile (3/4): build with a token you own', body: tw(
    jf(`    stage('build') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 15, unit: 'MINUTES') }
      steps {
        script {
          env.SHA = env.GIT_COMMIT
        }`, { fs: 13, hl: [3] }) +
    jf(`        withCredentials([usernamePassword(credentialsId: 'ghcr-push',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG="$WORKSPACE_TMP/docker"
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            echo "$TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            image="$IMAGE_REPO:$SHA"
            docker build -t "$image" .
            docker push "$image"
          '''
        }
      }
    }`, { fs: 13, hl: [5, 6] }),
    icards([
      ['check', 'beforeAgent true', 'check the condition before asking for a machine', B],
      ['trash', 'DOCKER_CONFIG + trap', 'docker login writes to disk; your agent stays — write to the build’s temp folder, delete it', R],
      ['lock', "sh '''…'''", 'single quotes: the shell expands variables, Groovy never pastes secrets in (4.3)', G],
    ], 1), '720px 1fr') },

  { t: 'Jenkinsfile (4/4): scan, then call deploy', body: tw(
    jf(`    stage('scan') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 10, unit: 'MINUTES') }
      steps {`, { fs: 13, hl: [3] }) +
    jf(`        withCredentials([usernamePassword(credentialsId: 'ghcr-read',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG="$WORKSPACE_TMP/docker"
            export TMPDIR="$WORKSPACE_TMP"
            mkdir -p "$TMPDIR"
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            echo "$TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            ./ci/scan.sh "$IMAGE_REPO:$SHA"
          '''
        }
      }
    }`, { fs: 13, hl: [6] }) +
    `<p class="cap" style="margin:0">Not run in this lesson (no Jenkins on the authoring machine) — lint the syntax (2.1) before committing.</p>`,
box('stage(\'deploy\') — no SSH at all', `<code>when { branch 'main' }</code>, then <code>build job: '/labflow-deploy/deploy-prod',</code> <code>parameters: [string(name: 'SHA', value: env.SHA)]</code> — calls the deploy job and waits for the result.`, 'lam') +
    box('TMPDIR line', 'prevents a dangerous bug — next slide.', 'do2') +
    box('Labels', 'agent1 → Labels: <code>linux docker deploy</code>.', ''), '720px 1fr') },

  { t: 'Trap: an empty folder scans green', body: tw(
    mountFig() + `<p class="cap" style="margin:0">Illustration — lab 3.1: the daemon lives in the dind container; the two share only /home/jenkins/agent.</p>`,
    tt(['node 06-quet-rong.mjs', 'Exit', 'gitleaks says'], [
      ['folder with a fake token', '<span class="do">3</span>', 'scanned ~65 bytes (65 bytes) in 3.04ms<br>leaks found: 1'],
      ['empty folder', '<span class="xanh">0</span>', 'scanned ~0 bytes (0) in 974µs<br>no leaks found'],
    ], { fs: 16, w: [150, 40] }) +
    `<p class="cap" style="margin:0">Really run, gitleaks 8.30.1, one run. Labels ${TR}.</p>` +
    box('“A green scan stage means a clean image”', 'An empty folder also exits 0. The demo proves this half; the empty mount is Docker behaviour not run here.', 'do2') +
    box('Avoid it', 'TMPDIR in the shared area; always run <b>T5</b> (fake token ⇒ red). A “scanned” line near <b>0 bytes</b> = nothing received.', 'xanh'), '560px 1fr') },

  { t: 'Step 4–5: folders hold the credentials', body: `
${folders()}
<p class="cap" style="margin:0">Illustration — folder credentials are usable only by jobs inside that folder.</p>
${two(box('GITHUB_TOKEN does not exist outside Actions', 'GHCR from outside needs a <b>classic personal access token</b>. A person’s token expires and is tied to that account: record the expiry date and the owner.', 'lam'),
    box('when is a run condition, not a permission', 'Key stored in Jenkins + <code>when { branch \'main\' }</code> is <b>not</b> safe: whoever can push a branch and open a PR can delete the when line and call withCredentials. A “staff only” sign anyone can peel off.', 'do2'))}` },

  { t: 'Jenkinsfile.deploy (1/3): parameter and SHA gate', body: tw(
    jf(`pipeline {
  agent none
  parameters {
    string(name: 'SHA', defaultValue: '', description: 'Commit 40 ký tự hex đã qua CI')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {`, { fs: 13 }) +
    jf(`    stage('kiem-sha') {
      agent { label 'deploy' }
      steps {
        sh './ci/kiem-sha.sh "$SHA"'
        script {
          currentBuild.displayName = "#\${env.BUILD_NUMBER} \${params.SHA.take(7)}"
        }
        milestone(1)
      }
    }`, { fs: 13, hl: [4] }) +
    `<p class="cap" style="margin:0">Header comment: “Production deploy. Separate job in folder labflow-deploy, reads this file FROM main.” Not run in this lesson: set the two environment values for your practice server; a job with parameters must run once before Jenkins knows them.</p>`,
    box('Job type', '“Pipeline script from SCM”, <code>*/main</code>, Script Path Jenkinsfile.deploy, folder <b>labflow-deploy</b>.', 'lam') +
    box('SHA = outside data', 'Anyone with “Build with Parameters” can type it: passed as <code>"$SHA"</code>, never into Groovy, through kiem-sha.sh first.', 'do2') +
    '', '770px 1fr') },

  { t: 'Jenkinsfile.deploy (2/3): approval with input', body: tw(
    jf(`    stage('duyet') {
      options { timeout(time: 24, unit: 'HOURS') }
      input {
        message 'Deploy lên production?'
        ok 'Deploy'
        submitter 'release-team'
        submitterParameter 'NGUOI_DUYET'
      }
      steps {
        milestone(2)
        echo "Người duyệt: \${NGUOI_DUYET}"
      }
    }`, { fs: 16, hl: [6, 7] }) +
    `<p class="cap" style="margin:0">On-screen strings: “Deploy to production?”, “Approved by”. One-person lab: use your own user ID as submitter.</p>` +
    box('Own stage, agent none', 'Waiting holds <b>no executor</b>; 24 h of waiting stays out of the 15-min deploy limit.', 'xanh'),
    icards([
      ['user', 'submitter empty?', 'anyone with build permission can approve', O],
      ['shield', 'Administrators', 'approve even when not in submitter', R],
      ['eye', 'No self-review guard', 'submitterParameter records who clicked; it does not block', P],
    ], 1), '560px 1fr') },

  { t: 'Jenkinsfile.deploy (3/3): lock, and the order', body: `
${jf(`    stage('deploy') {
      agent { label 'deploy' }
      steps {
        lock(resource: 'labflow-production') {
          timeout(time: 15, unit: 'MINUTES') {
            withCredentials([
              sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
              file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
            ]) {
              sh './ci/deploy.sh "$SHA"'
            }
          }
        }
      }
    }`, { fs: 13, hl: [4] })}
${two(tt(['08-thu-tu.mjs: click #42, then #41', 'only lock', 'lock + milestone(1), (2)'], [
      ['approve #42', 'deploy build 42', 'deploy build 42'],
      ['approve #41', 'deploy build 41', 'no button left (ABORTED)'],
      ['production ends on', '<span class="do">build 41</span>', '<span class="xanh">build 42</span>'],
    ], { fs: 15.5, w: [200] }) + `<p class="cap" style="margin:0">SIMULATION, not Jenkins — milestone rule from the docs. ${TR}.</p>`,
    box('lock = not at the same time, not the right order', 'Two runs wait, the person on duty clicks the newer first. The milestones abort the older waiting run. Going back on purpose: start a new deploy with the old SHA.', 'lam'))}` },

  { t: 'ci/kiem-sha.sh: only commits already on main', body: tw(
    sh(`#!/usr/bin/env bash
# Usage: ci/kiem-sha.sh <sha>. Only lets through commits already on main.
set -euo pipefail
sha="\${1:-}"
main="\${MAIN_REF:-refs/remotes/origin/main}"
if ! [[ "$sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "TU CHOI: khong phai SHA 40 ky tu"
  exit 2
fi
if ! git merge-base --is-ancestor "$sha" "$main" 2>/dev/null; then
  echo "TU CHOI: \${sha:0:7} khong nam tren main"
  exit 3
fi
echo "CHO PHEP: \${sha:0:7}"`, { title: 'b92/ci/kiem-sha.sh — remember chmod +x', fs: 13, hl: [10] }) +
    box('git merge-base --is-ancestor', 'asks: is this commit part of main’s history?', 'lam'),
    tt(['node 07-cong-sha.mjs', 'Exit', 'Script prints'], [
      ['commit on main', '<span class="xanh">0</span>', 'CHO PHEP: (sha)'],
      ['commit only on a stray branch', '<span class="do">3</span>', 'TU CHOI: (sha) khong nam tren main'],
      ['made-up 40-char SHA', '<span class="do">3</span>', 'TU CHOI: (sha) khong nam tren main'],
      ['the word latest', '<span class="do">2</span>', 'TU CHOI: khong phai SHA 40 ky tu'],
      ['command injection string', '<span class="do">2</span>', 'TU CHOI: khong phai SHA 40 ky tu'],
    ], { fs: 15.5, w: [150, 40] }) +
    `<p class="cap" style="margin:0">Really run on a temp Git repo. Row labels ${TR}; script output verbatim (CHO PHEP = allowed, TU CHOI = refused).</p>`, '625px 1fr') },

  { t: 'Not fully equivalent — write it in the ticket', body: `
${icards([
    ['user', '1 · Builds run as SYSTEM', 'By default (Jenkins docs) they may trigger other jobs: a PR author can edit the Jenkinsfile to call deploy-prod. The SHA check and the approver stop it, not the front door.', R],
    ['check', '2 · On main ≠ green CI', 'The gate checks only that the commit is on main. The approver must open the CI run.', O],
    ['tag', '3 · ghcr-push is reachable', 'The same route can overwrite an image tag. Tighten: deploy by <b>digest</b>, restrict who can push branches.', P],
    ['server', '4 · One agent with both labels', 'A PR’s Jenkinsfile can run on the machine that will hold the SSH key file — in parallel, or via a background process. Folders do not close this.', B],
  ], 2)}
${box('Production needs a dedicated deploy agent', 'that takes no CI or PR builds. Changing labels is not enough — a PR’s Jenkinsfile can write <code>label \'deploy\'</code> itself; something must restrict which jobs run there (e.g. the Job Restrictions plugin, not tried in this lesson).', 'do2')}` },

  { t: 'Static checks before pushing to Jenkins', body: `
${tt(['node 02-soat.mjs', 'sh blocks', 'shellcheck complaints', 'double-quoted', 'leftover GitHub names', 'credentials used'], [
      ['Jenkinsfile', '4', '0', '0', 'none', 'ghcr-push ghcr-read'],
      ['Jenkinsfile.deploy', '2', '0', '0', 'none', 'labflow-vps-key labflow-known-hosts'],
      ['doan-dich-voi (a hasty translation)', '1', '<span class="do">1</span>', '<span class="do">1</span>', '<span class="do">GITHUB_REPOSITORY GITHUB_SHA</span>', 'none'],
    ], { fs: 17 })}
<p class="cap" style="margin:0">Last line: <code>shellcheck ci/*.sh -> exit 0</code>. ${TR}. The hasty entry uses <code>sh """</code> with <code>\${GITHUB_REPOSITORY,,}</code> and <code>echo \${TOKEN}</code>.</p>
${icards([
      ['term', 'Bad shell in sh blocks', 'extracted, fed to the real shellcheck', B],
      ['search', 'Leftover GitHub names', 'GITHUB_*, RUNNER_TEMP, <code>\${{ … }}</code>', O],
      ['warn', 'Double-quoted sh', 'Groovy would paste secrets into the command', R],
      ['key', 'Prod key in the CI file?', 'credential IDs listed per file', G],
    ], 4)}
${box('Read the credential column', 'The CI file never mentions labflow-vps-key. A <b>text</b> check, not a permission check — the folder decides permissions.', 'lam')}` },

  { t: 'Comparing both sides: levels 1 and 2', body: tw(
    sh(`== test LabFlow @ 3f9c2d1 ==
..
== xong ==
200 /health
200 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE OK

GITHUB_SHA and GIT_COMMIT give identical output: true
forgot both variables, first line: == test LabFlow @ local ==`, { title: 'level 1 — node 04-hai-ben.mjs: same scripts, two env sets', fs: 12.5, hl: [9] }) +
    `<p class="cap" style="margin:0">Really run, compared byte for byte. Last two labels ${TR}.</p>`,
    tt(['level 2 — 03-mo-phong.mjs', 'name filter', 'no filter'], [
      ['PR into main, tests green', 'match', 'match'],
      ['PR into main, test red', 'match', 'match'],
      ['push main, approved', 'match', 'match'],
      ['push main, approval rejected', 'match', 'match'],
      ['push main, scan finds a secret', 'match', 'match'],
      ['push branch feature/x', 'match', '<span class="do">DIFFERS</span>'],
      ['<b>matching the original</b>', '<span class="xanh"><b>6/6</b></span>', '<span class="do"><b>5/6</b></span>'],
    ], { fs: 15.5, w: [240] }) +
    `<p class="cap" style="margin:0">SIMULATION, not Jenkins — reads both Jenkinsfiles, compares with goc.txt. ${TR}.</p>` +
    box('feature/x without the filter', 'GitHub: no run. Jenkins: every stage skipped — but a build exists and that branch’s Jenkinsfile <b>is executed</b>.', 'do2'), '520px 1fr') },

  { t: 'Level 3: the nine tests on a real Jenkins', body: `
${tt(['ID', 'What to do on Jenkins', 'Evidence'], [
    ['T1, T2', 'Green PR, then a PR with a broken test. Make Jenkins’ status a required check in the branch rules.', 'Build links; merge button blocked'],
    ['T3, T4', 'Merge; watch the deploy job stop at input; click Abort.', 'Image tag; log; VPS version unchanged'],
    ['T5', 'Practice repo: generate a fake token into src/ before docker build.', 'scan red, no new deploy run'],
    ['T6', 'Practice VPS returns 404 only for the test SHA (method of 9.1).', 'Rollback log, both jobs red'],
    ['T7', 'Merge twice in a row, approve old then new; repeat in reverse order.', 'Run times; final version'],
    ['T8', 'Same-repo branch whose Jenkinsfile does withCredentials on the VPS key, PR into main. Do not merge.', 'PR-n red: credential not found'],
    ['T9', 'Download every run’s log, search for keys and tokens.', 'Nothing found'],
  ], { fs: 16.5, w: [70, 0, 300] })}
${box('Record and grade', 'b92/ket-qua-jenkins.json with the exact vocabulary of tieu-chi.json (chi-test, bi-chan, cho-duyet, khong-doi, lui-va-do, tuan-tu, khong-lay-duoc, khong-thay) — write what you <b>saw</b>, not the word that matches. Then <code>cd ../b91 && node 06-nghiem-thu.mjs ../b92/ket-qua-jenkins.json</code>.', 'lam')}` },

  { t: 'How to run T8', body: `
${jf(`stage('thu-t8') {
  agent { label 'linux' }
  steps {
    withCredentials([sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'K')]) {
      echo 'LAY DUOC KHOA'
    }
  }
}`, { fs: 13.5 })}
${jf(`stage('thu-t8-goi-job') {
  steps {
    build job: '/labflow-deploy/deploy-prod',
          parameters: [string(name: 'SHA', value: 'PASTE_40_CHAR_SHA_HERE')]
  }
}`, { fs: 13.5 })}
${three(box('How', 'A stray branch alone builds nothing (filter main PR-*). Push it, open a PR into main <b>from the same repo</b>; put the stage first in stages, with its own agent.', 'lam'),
    box('Pass', 'Red: credential <code>labflow-vps-key</code> not found; no <b>LAY DUOC KHOA</b> (“got the key”) in the log.', 'xanh'),
    box('Variant pass', 'SHA of a harmless commit not on main ⇒ deploy-prod red at <b>kiem-sha</b>. Close the PR, delete the branch.', 'xanh'))}` },

  { t: 'What GitHub gives you, Jenkins makes you build', body: `
${tt(['GitHub does it', 'On Jenkins you do', 'If you forget'], [
    ['A fresh machine per job', 'Delete sensitive files; test in containers; separate deploy agent', '<span class="do">Leftovers and secrets stay behind</span>'],
    ['Automatic token that expires with the job', 'Create, store and rotate tokens', 'A token expires at midnight, or lives forever'],
    ['Secrets bound to an environment', 'Separate job + separate folder', '<span class="do">A Jenkinsfile edited in a PR can read the key</span>'],
    ['Reviewers configured out of the box', 'input + submitter + authorization (5.5)', 'Anyone can approve'],
    ['Deployment history and environment link', 'Set displayName, log it, or use another tool', 'Nobody knows what production runs'],
    ['GitHub operates the platform', 'Back up and upgrade controller and plugins', 'The whole team stops, or gets exploited'],
  ], { fs: 18, hc: [B, O, R] })}
${icards([
    ['puzzle', 'Plugins to install', 'Docker Pipeline, Lockable Resources, Pipeline: Milestone Step, GitHub Branch Source.', B],
    ['folder', 'To create', 'Two folders, four credentials, labflow-ci/labflow and labflow-deploy/deploy-prod.', G],
  ], 2)}` },

  { t: 'Run it on your Jenkins', body: `
${sh(`cd ~/jgc-lab/labflow        # the repo from lesson 0.1
ls Dockerfile package.json .dockerignore src test   # if any is missing, create it as in lesson 0.1 first
git switch -c port-jenkins
cp ../b92/Jenkinsfile ../b92/Jenkinsfile.deploy .   # replaces the old Jenkinsfile from lesson 0.1
cp ../b92/ci/*.sh ci/
git add Jenkinsfile Jenkinsfile.deploy ci src test Dockerfile .dockerignore package.json
git update-index --chmod=+x ci/*.sh
git commit -m "ci: port release.yml sang Jenkins"
git push -u github port-jenkins`, { title: 'reference — not run (no Jenkins, no Docker on the authoring machine)', fs: 13.5 })}
${tw(steps(['PR port-jenkins → main creates child job <b>PR-…</b>: only the test cells run; build/scan/deploy skipped', 'After merging, main runs up to deploy; <b>deploy-prod</b> shows an approval button', 'No VPS: the deploy step goes red after approval — correct']),
    box('Why labflow, not b92?', 'ci/test.sh needs src/ and test/; <code>docker build .</code> needs the Dockerfile — b92 has none.', 'lam') +
    box('Done when', 'You have build links for <b>T1</b> and <b>T3</b>.', 'xanh'), '1fr 420px')}` },

  { t: 'The attacker’s view, and what if…?', body: two(
    box('The controller holds every key', 'On GitHub, patching is GitHub’s job; self-hosted Jenkins makes it yours. <b>CVE-2024-23897</b> (advisory 24/01/2024, Critical): reading arbitrary files on the controller through the CLI, which could lead to remote code execution — where your production key now lives. Follow advisories, upgrade, restrict who reaches Jenkins (5.3).', 'do2') +
    box('Restart while waiting for approval?', 'Do not guess: try it in the lab and write the result in the runbook.', ''),
    tt(['What if…?', 'Then'], [
      ['No Lockable Resources', '<code>disableConcurrentBuilds()</code> holds the whole run incl. the input wait: a newer run queues up to 24 h, never reaches the milestone. On-duty must Abort the old run by hand — runbook + retry T7.'],
      ['No Docker on agents', 'Agents with Node 22 and 24 by label — shared machines instead of a clean environment; write it down.'],
      ['Approval waits &gt; 24 h', 'timeout aborts the run, the CI run is not green either. Production unchanged.'],
    ], { fs: 16, w: [150] }), 'r46') },

  { t: 'How companies do it, and cuongthai.com', body: two(
    icards([
      ['git', 'Both Jenkinsfiles reviewed as code', 'Filters, folders, permissions as code with JCasC or Job DSL (5.2) — not “someone clicked it”.', B],
      ['puzzle', 'Shared library later', 'Parts repeated across repos — after the port is done.', O],
      ['server', 'Separate deploy agent', 'Takes no PR builds. Sharing one machine is only for learning.', R],
      ['user', 'Interns', 'Fix an sh block failing on the shell, run T1–T5, collect evidence, write the “not equivalent” table.', P],
    ], 1),
    box('cuongthai.com', '<code>deploy-nha.sh</code>: images built on a home machine, the VPS pulls and swaps; GitHub Actions only checks. One operator: Jenkins = one more server to patch and back up.', 'lam') +
    box('Two ideas already apply', 'Pin the SHA at the start (23/09/2026: the script pushed HEAD at push time, not the deployed commit). Do not trust a single green (18/08/2026: green build, backend restarting forever).', 'do2') +
    box('Worth it when', 'several people release, approvals must carry names, or a client requires it.', '')) },

  { t: 'What interviewers ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / Fresher', 'Manual approval in Jenkins?', 'input in a stage holding no agent, with submitter and timeout.', 'Why no agent? → a held executor makes builds queue', 'input also blocks admins'],
    ['Intern / Fresher', 'Which variable matches GITHUB_SHA?', 'GIT_COMMIT.', 'Same on a PR? → may be a merge made on the agent; not for release tags', 'Always identical'],
    ['1–2 yrs', 'Stop a stray branch getting the prod key?', 'Key in the folder of a separate deploy job reading from main; validate parameters; authorization.', 'Why is when not enough? → whoever edits the branch edits when', '“Masked in logs, so safe”'],
    ['3+ yrs', 'Prove equivalence after porting?', 'Three-layer inventory, same situations incl. breakage, evidence, state what is not equivalent.', 'What goes falsely green? → gates that receive no input', 'Comparing one successful run'],
  ], { fs: 19, kw: 110, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Scripts in ci/ stay; rewrite <b>triggers, permissions, secrets, approval, cleanup</b></li>
<li>Half the trigger is <b>job configuration</b>: branch source, PR merge strategy, name filter</li>
<li><code>when { branch 'main' }</code> protects no key — split the deploy job, credential in <b>its folder</b></li>
<li><b>input</b> is a gate, but admins pass it and it allows self-approval</li>
<li>A green stage may have checked nothing — an <b>empty folder</b> scans green</li>
</ul>
${box('Next', '<b>9.3 — Porting to .gitlab-ci.yml, step by step</b>: the same release pipeline on GitLab, with the same nine tests.', 'lam')}` },
]);
