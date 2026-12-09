/**
 * jgc-11-1 — Jenkins & GitLab CI · Chapter 11 · Lesson 11.1 "Jenkins interview questions"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s11-interviews.mjs › jgc-11-1-cau-hoi-jenkins.
 * Jenkinsfile / Groovy / bash chép nguyên (cú pháp ${…} thật viết \${…}). Output (01-nuot-loi, 02-pipeline-do, 03-soi-de, 04-do-y) có
 * phần TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh đúng từng dòng, ghi "Vietnamese output translated"; dòng lỗi/git/shellcheck tiếng Anh giữ
 * nguyên. Jenkins không chạy trong bài ⇒ "not run"; câu trả lời mẫu tiếng Việt của bài chỉ dịch ý, ghi rõ.
 */
import { lamDeck, jf, yml, sh, two, three, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-11-1', code: 'JGC 11.1', title: 'Jenkins interview questions', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* flow() thấp hơn (hộp cao h - 8) — flow() của khuôn cố định 96 px. */
function flowH(items, { w = 1110, h = 80, fs = 17 } = {}) {
  const n = items.length, gap = 40, bw = (w - gap * (n - 1)) / n, bh = h - 8;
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

/* Đường đi của một build: tín hiệu → controller → agent → bước, mỗi chặng "kẹt ở đây". */
const duongBuild = () => {
  const W = 1110, H = 170, T = [
    ['1 · a signal arrives', 'webhook, schedule, a click', 'no build appears at all', O],
    ['2 · controller schedules', 'reads the pipeline, finds a label', 'the build sits in the queue', B],
    ['3 · an agent takes it', 'an executor checks out code', 'agent offline, checkout error', P],
    ['4 · steps run', 'sh on the agent, logs to controller', 'a red stage', G]];
  const bw = 250, gap = (W - 4 * bw) / 3;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="db" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  T.forEach(([t, s1, k, m], i) => {
    const x = i * (bw + gap), mm = hx(m);
    s += `<rect x="${x}" y="4" width="${bw}" height="80" rx="12" fill="${mm}14" stroke="${mm}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="${mm}">${t}</text><text x="${x + bw / 2}" y="62" text-anchor="middle" font-size="14.5" fill="#444">${s1}</text>`;
    s += `<rect x="${x + 10}" y="104" width="${bw - 20}" height="56" rx="9" fill="#fdf0ee" stroke="${R}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += `<text x="${x + bw / 2}" y="127" text-anchor="middle" font-size="13.5" font-weight="800" fill="${R}">stuck here:</text><text x="${x + bw / 2}" y="148" text-anchor="middle" font-size="14" fill="#333">${k}</text>`;
    s += `<line x1="${x + bw / 2}" y1="84" x2="${x + bw / 2}" y2="102" stroke="${R}" stroke-width="1.6"/>`;
    if (i < 3) s += `<line x1="${x + bw + 4}" y1="44" x2="${x + bw + gap - 6}" y2="44" stroke="${N}" stroke-width="3" marker-end="url(#db)"/>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 11 — Interviews', bai: '11.1' }, [
  { cover: true, t: 'Jenkins interview questions', sub: 'A good answer has four parts: say it right, say why,<br>show evidence — and state the limit.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Four common question groups — and the <b>follow-ups</b> that come after them</li>
<li>A red pipeline that <b>you reproduced yourself</b>, ready to tell in 90 seconds</li>
</ul>
${icards([
    ['layers', '1 · Declarative vs scripted', 'The same job written both ways; the swallowed error.', B],
    ['server', '2 · Controller and agent', 'The path of one build — where it gets stuck.', O],
    ['key', '3 · Credentials + shared libraries', '“Ten repos, one token” — and the gap people miss.', R],
    ['fire', '4 · “Tell me about a red pipeline”', 'Six stages, ending with the guard.', G],
  ], 2)}
${box('↪ Already covered', 'GitHub Actions 15.4: reading a red CI run from the outside in · Interview prep 2.3: telling an incident without blaming · Interview prep 5.3: general CI/CD questions. Here: only the Jenkins-specific part.', 'lam')}` },

  { t: 'What the interviewer is measuring', to: true, body: `
${box('A driving test', 'Knowing the road signs is necessary — but the examiner also watches what you do when someone steps onto the road. The definition only opens the door; <b>“why”</b> and <b>“what if it breaks”</b> separate candidates.', 'lam')}
${flowH([
    { t: '1 · Say it right', s: '1–2 sentences, no detours', mau: B },
    { t: '2 · Say why', s: 'safety, speed, reviewability', mau: O },
    { t: '3 · Show evidence', s: 'a lab or your own project', mau: G },
    { t: '4 · State the limit', s: 'what it does not solve', mau: R },
  ], { h: 96, fs: 19 })}
<p class="cap" style="margin:0">Illustration of the lesson’s four parts of a good answer.</p>
${box('Why these four groups', 'A DevOps intern in the first week meets exactly them: an existing Jenkinsfile to read, a red job to look at, a shared library they may not change on their own.', 'xanh')}` },

  { t: 'Group 1: the same job, declarative and scripted', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
  post {
    always {
      sh './ci/don-dep.sh'
    }
  }
}`, { fs: 13.5, hl: [10, 11, 12, 13, 14] }) + `<p class="cap" style="margin:0">Declarative — a form with fixed boxes (2.1).</p>`,
    jf(`node('linux') {
  checkout scm
  try {
    stage('Test') {
      sh './ci/test.sh'
    }
  } finally {
    sh './ci/don-dep.sh'
  }
}`, { fs: 13.5, hl: [7, 8, 9] }) + `<p class="cap" style="margin:0">Scripted (Groovy) — a blank sheet. Not run (no Jenkins); ci/don-dep.sh = an assumed cleanup script.</p>` +
    cmp(['Follow-up', 'Declarative', 'Scripted'], [
      ['How does it start?', '<code>pipeline { }</code>, agent, stages', 'usually <code>node { }</code>'],
      ['Cleanup on failure', 'the <code>post</code> block', 'Groovy <code>try / finally</code>'],
      ['Free loops, branches', 'needs <code>script { }</code>, or when, matrix', 'written directly'],
      ['Restart from a stage (5.4)', grn('available'), red('not available')],
    ], { fs: 15, kw: 180, km: '#404040', hm: ['#404040', B, O] })) },

  { t: '“You catch the error — what colour is the build?”', body: two(
    cmp(['01-nuot-loi.mjs · style', 'result', 'steps run'], [
      ['catch, no rethrow', red('SUCCESS'), './ci/test.sh ; echo loi'],
      ['catch, then rethrow', grn('FAILURE'), './ci/test.sh ; echo loi'],
      ['try/finally', grn('FAILURE'), './ci/test.sh ; ./ci/don-dep.sh'],
    ], { fs: 17, kw: 210, km: '#404040', hm: ['#404040', R, B] }) +
    `<p class="cap" style="margin:0">SIMULATION in JavaScript — try/catch/finally behaves the same on both sides here. Keeps one rule: does the exception escape? Ignores agents, plugins, catchError, currentBuild.result. ${TR}.</p>` +
    box('The trap is the first line', 'The test failed and the result is still <b>SUCCESS</b>: a caught error that is not rethrown is treated as handled. Many answer “red” — and are wrong.', 'do2'),
    box('90-second sample answer', '“Both run on the same Pipeline system. Declarative has a fixed structure, is easy to review and is validated before running. Scripted is more flexible because it is Groovy. I default to declarative and move complex work into scripts in the repo or a shared library instead of stuffing Groovy into the Jenkinsfile. In an old scripted project, I keep it and do not rewrite it on my own.”', 'xanh') +
    box('Next question', '“Does declarative protect you from <b>NotSerializableException</b>?” Not really: inside <code>script { }</code> you still write Groovy (2.6).', 'lam')) },

  { t: 'Group 2: controller and agent', body: `
${box('Taxi dispatch', 'The controller is the dispatch office, agents are the drivers, <b>executors</b> = how many jobs each takes at once (1.2). If you can tell the path of one build, you can answer every “where is it stuck”.', 'lam')}
${duongBuild()}
<p class="cap" style="margin:0">Illustration of the lesson’s four steps.</p>
${icards([
    ['server', 'Fresh Jenkins: where do builds run?', 'Out of the box on the <b>built-in node</b> = the controller. Controller Isolation: don’t; set its executors to <b>0</b>.', R],
    ['warn', 'Is agent any safe?', 'Any free machine — including the built-in node if it still has executors. Name a <b>label</b>.', O],
    ['sync', 'Controller restarts mid-build?', 'Pipelines are designed to survive restarts; whether a step resumes depends on the step and plugin. Announce, wait, check afterwards.', B],
  ], 3)}` },

  { t: 'Group 3: credentials and shared libraries', body: `
${box('“Ten repos deploy with one token. Your design?”', 'The library receives the credential <b>ID</b>, not the value: “take the key from drawer 3” (4.2, 4.3, 5.1).', 'lam')}
${jf(`// vars/labflowDeploy.groovy: takes the credential ID, not the value
def call(Map config) {
  withCredentials([string(credentialsId: config.credentialsId, variable: 'TOKEN')]) {
    sh './ci/deploy.sh'
  }
}`, { fs: 14, hl: [3] })}
<p class="cap" style="margin:0">Not run. Called as <code>labflowDeploy credentialsId: 'deploy-token'</code>.</p>
${layers([
    { t: '1 · folder credential store', s: 'follow-up: who administers it, can other teams see it?', i: 'folder', mau: B },
    { t: '2 · the library asks by ID', s: 'follow-up: which version is pinned, who can push to it?', i: 'book', mau: P },
    { t: '3 · withCredentials opens a block', s: 'follow-up: which other commands in the block can read it?', i: 'lock', mau: O },
    { t: '4 · the script reads the variable', s: 'follow-up: printed? written to a file? on a command line?', i: 'term', mau: R },
  ], { kw: 330 })}` },

  { t: 'What the docs say, and the attacker’s view', body: two(
    box('Two documentation sentences', '“Using a Jenkinsfile”: <i>Groovy string interpolation should never be used with credentials</i>.<br><br>Shared Libraries, on <b>trusted</b> libraries (outside the sandbox): anyone able to push commits to that repository <i>could obtain unlimited access to Jenkins</i>. Folder-level libraries are always untrusted.', 'lam') +
    box('“Which Jenkins security incident do you know?”', 'A checkable answer: <b>CVE-2024-23897</b> (advisory of 24/01/2024) — the built-in CLI allowed reading arbitrary files on the controller. Lesson: update according to advisories (5.3).', ''),
    box('Attacker’s view', 'Someone after the token breaks no encryption: they change a Jenkinsfile, the library, or a script these call — and send the variable away.', 'do2') +
    icards([
      ['search', 'Mandatory review', 'of Jenkinsfiles, the library, ci/ scripts', B],
      ['shield', 'Protected branches and tags', 'who can push what', P],
      ['folder', 'Credentials split by folder', 'not system-wide', O],
      ['key', 'A just-enough token', 'rights for one job only', G],
    ], 2)) },

  { t: 'The gap: the deploy script lives in the caller', body: `
${flowH([
    { t: '1 · change one repo', s: 'repo #7: ci/deploy.sh sends TOKEN away', mau: R },
    { t: '2 · the library runs it', s: 'unchanged; withCredentials, calls the script', mau: O },
    { t: '3 · all ten exposed', s: 'one token ⇒ every repo’s deploy target', mau: R },
  ], { h: 80, fs: 18 })}
${jf(`// vars/labflowDeploy.groovy: the deploy script lives in the library (resources/labflow/deploy.sh)
def call(Map config) {
  writeFile file: '.labflow-deploy.sh', text: libraryResource('labflow/deploy.sh')
  withCredentials([string(credentialsId: config.credentialsId, variable: 'TOKEN')]) {
    sh 'bash .labflow-deploy.sh'
  }
}`, { fs: 13.5, hl: [3] })}
<p class="cap" style="margin:0">One mitigation, not run: the calling repo no longer decides which commands hold the token. That script must not call the repo’s files, source its config or run its npm targets.</p>
${two(`<ul style="font-size:17.5px;gap:3px">
<li><b>A token per repository or folder</b> — one leak loses one part</li>
<li><b>Deploy only from a protected branch</b> — <code>when { branch 'main' }</code> alone is not enough: another branch’s Jenkinsfile can delete it</li>
<li><b>Review</b> ci/ and the Jenkinsfile — CODEOWNERS + branch protection</li>
</ul>`,
    box('The limit', '<code>libraryResource</code> does not stop a Jenkinsfile writing its own withCredentials with the same ID; the copied file can be altered in the workspace — deploy on a clean agent.', 'do2'))}` },

  { t: 'About 90 seconds: “ten repos, one token”', body: two(
    stp(['First ask whether one shared token is really required. If not, <b>split tokens</b> per repo or group — one leak affects all ten.',
      'If it must be shared: a credential of the <b>folder</b> holding exactly those deploy jobs, not system-wide. Logic in a shared library <b>pinned to a tag</b>; the Jenkinsfile passes only the ID; withCredentials wraps the one command; the script lives in the library.',
      'The token can deploy and nothing else. Few folder admins; few can push to the library, its tags protected; Jenkinsfile and ci/ reviewed; only a protected branch deploys.',
      'Remaining limit: anyone who can run an arbitrary pipeline in that folder can still use it, and masking does not stop a deliberate person ⇒ a way to <b>revoke, rotate</b> and see <b>who deployed</b>.'], 17.5),
    box('Be honest', 'This is a proposed design. If you have not built it, add: “I have not operated this for ten real repositories”.', 'do2') +
    box('Follow-up: “Jenkins masks it as ****, so it’s safe?”', '<b>No.</b> The masker matches strings on their way into the log — the value and some transformed forms it knows (some base64 in current Credentials Binding; do not rely on it). Encoded differently, cut, reversed: it gets through. Written to a file, archived, sent over the network: never passes the log. <i>Masking protects against accidental exposure, not against someone who can change pipeline code</i> (4.3).', 'lam'), 'r64') },

  { t: 'On the spot: “review this Jenkinsfile”', body: `
${box('', 'You get a file and one question: <b>“what is wrong with it?”</b> Look for five minutes on your own.', 'lam')}
${two(jf(`@Library('labflow-lib@main') _

pipeline {
  agent any
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test || true'
      }
    }`, { fs: 13 }) + jf(`    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh "./ci/deploy.sh \${TOKEN}"
        }
      }
    }
  }
}`, { fs: 13 }) + `<p class="cap" style="margin:0">Jenkinsfile.de-review, lines 1–11 and 12–20 — not run (no Jenkins).</p>`,
    `<p style="margin:0;font-weight:700;font-size:19px">Where to look:</p>
<ul style="font-size:18px;gap:6px">
<li><b>What it pulls in</b> — which library version runs?</li>
<li><b>Where it runs</b> — which machine may take it?</li>
<li><b>What it swallows</b> — can a failure stay green?</li>
<li><b>How the secret travels</b> — into a string? onto a command line?</li>
<li><b>What gates the deploy</b> — branch, approval, two runs at once, a time limit?</li>
</ul>`, 'r73')}` },

  { t: 'The fixed version', body: two(
    jf(`@Library('labflow-lib@v1.2.0') _

pipeline {
  agent none
  options {
    timeout(time: 30, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
    }`, { fs: 13, hl: [1, 4, 6, 7, 11, 14] }) + `<p class="cap" style="margin:0">Jenkinsfile.da-sua (“fixed”), lines 1–16 …</p>`,
    jf(`    stage('Deploy') {
      when {
        beforeInput true
        branch 'main'
      }
      input {
        message 'Deploy production?'
      }
      agent { label 'deploy' }
      steps {
        withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}`, { fs: 12.5, hl: [4, 6, 7, 9, 12] }).replace('style="font-size:12.5px', 'style="white-space:pre-wrap;font-size:12.5px') + `<p class="cap" style="margin:0">… lines 17–33 (long line wraps). Not run; <code>branch 'main'</code> needs a multibranch pipeline; ci/deploy.sh reads TOKEN itself.</p>`, 'r46') },

  { t: 'A text matcher — and how to present it', body: two(
    cmp(['where', 'node 03-soi-de.mjs Jenkinsfile.de-review'], [
      ['line 1', 'library pinned to a branch: content changes by itself'],
      ['line 4', 'agent any: names no machine to run on'],
      ['line 9', '|| true: a failed command, the build stays green'],
      ['line 15', 'double quotes + secret: Groovy pastes the value into the command'],
      ['line 15', 'secret as an argument: visible in the process list'],
      ['whole file', 'no timeout: a hung build holds the executor'],
      ['whole file', 'two builds may deploy over each other'],
      ['whole file', 'deploy not limited to branch main'],
    ], { fs: 15.5, kw: 120, km: '#404040', hm: ['#404040', R] }) +
    `<p class="cap" style="margin:0"><b>8 points to fix</b>; Jenkinsfile.da-sua: <b>0</b>. It matches text, does not understand Groovy — “0” means no pattern matched, not “safe”. ${TR} (unaccented in the original).</p>`,
    `<p style="margin:0;font-weight:700;font-size:20px">Present by danger, not from line 1:</p>` +
    stp(['<b>Secrets</b> — interpolation, the process list', '<b>Swallowed errors</b> — <code>|| true</code>', '<b>A deploy with no gate</b> — branch, approval, concurrency', '<b>Tidiness</b> — pinning, timeout, agent'], 19) +
    box('“What still worries you about the fix?”', 'A pipeline-wide timeout also counts time <b>waiting for approval</b>; with disableConcurrentBuilds a run waiting for approval keeps later runs waiting. Knowing your own solution’s weak point earns credit.', 'lam'), 'r64') },

  { t: 'Group 4: tell me about a red pipeline', body: `
${icards([
    ['warn', '1 · Symptom', 'Which stage is red, the first error line, since which commit.', R],
    ['search', '2 · Narrow down', 'Code, pipeline or machine? Compare with the last green run.', O],
    ['chat', '3 · Hypothesis', '“I think it is X, because I saw Y.”', P],
    ['term', '4 · Evidence', 'The command that confirms or rejects it.', B],
    ['gear', '5 · Fix', 'The smallest change, then a rerun that turns green.', G],
    ['shield', '6 · Prevent', 'A guard so this kind of fault does not come back.', N],
  ], 3)}
${three(box('A doctor taking a history', 'Order matters more than jargon. No case yet? Create one in a lab — and say it is a lab.', 'lam'),
    box('The lab case: CRLF', 'A script written on Windows is committed with <b>CRLF</b> endings (CR + LF); the Linux agent expects LF.', 'do2'),
    box('When can CRLF get in?', 'Only with <code>core.autocrlf=false</code> and no <code>.gitattributes</code> rule. With <code>true</code> (Git for Windows’ usual default) or <code>input</code>, Git converts it to LF.', ''))}` },

  { t: 'Try it: reproduce the red pipeline', body: two(
    sh(`printf '%s\\r\\n' '#!/usr/bin/env bash' 'set -euo pipefail' \\
  'node --check src/dat-phong.mjs' 'echo "lint OK"' > ci/lint.sh
chmod +x ci/lint.sh
git add .
git commit -qm 'them ci/lint.sh'`, { title: 'excerpt of 02-pipeline-do.sh — commit a CRLF script', fs: 12.5 }) +
    sh(`echo '*.sh text eol=lf' > .gitattributes
git add .gitattributes
git add --renormalize .
git commit -qm 'ep *.sh dung LF'`, { title: 'excerpt — step 3, the fix', fs: 12.5 }) +
    sh(`#!/usr/bin/env bash
set -euo pipefail
ds="$(git ls-files --eol -- '*.sh')"
if grep -E '^i/(crlf|mixed)' <<<"$ds"; then
  echo 'CHAN: con tep .sh CRLF trong Git'
  exit 1
fi
echo 'OK: khong co tep .sh CRLF trong Git'`, { title: 'ci/kiem-crlf.sh — step 5, the guard', fs: 12.5 }),
    box('02-pipeline-do.sh', '<code>bash 02-pipeline-do.sh</code> in an empty folder (Git, Node, ShellCheck; WSL on Windows). Temporary folder only; ignores your Git config.', 'lam') +
    box('chay_nhu_agent', '“Run like an agent”: a <b>clean clone</b> + the Jenkinsfile’s command — not a real agent.', '') +
    box('Five steps', 'red build · evidence · fix · fresh clone · guard on the old copy (ws1) and the fixed one (ws3).', 'xanh'), 'r64') },

  { t: 'The real output, read part by part', body: two(
    cmp(['step', 'output (macOS arm64)'], [
      ['1 · red build', '<code>env: bash\\r: No such file or directory</code> · ' + red('exit=127')],
      ['2 · evidence', '<code>i/crlf  w/crlf  attr/  ci/lint.sh</code><br><code>ci/lint.sh:1:20: error: Literal carriage return. Run script through tr -d \'\\r\' . [SC1017]</code> (and line 2)'],
      ['3 · fix', '<code>i/lf  w/crlf  attr/text eol=lf  ci/lint.sh</code>'],
      ['4 · fresh clone', 'lint OK · ' + grn('exit=0')],
      ['5 · guard on ws1', '<code>i/crlf … ci/lint.sh</code> · BLOCKED: a CRLF .sh file is still in Git · ' + red('exit=1')],
      ['5 · guard on ws3', 'OK: no CRLF .sh file in Git · ' + grn('exit=0')],
    ], { fs: 14.5, kw: 140, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Real run. Step names and the CHAN/OK messages ${TR}; error, git and shellcheck lines verbatim.</p>`,
    `<ul style="font-size:17.5px;gap:4px">
<li><b>127</b> = command not found: the system looks for a program called <code>bash</code> with a CR stuck to it</li>
<li><code>i/crlf</code>: the copy in the <b>index</b> (what Git commits) is CRLF</li>
<li>After the fix <code>i/lf</code>; <code>w/crlf</code> remains on disk — the new clone is what an agent sees</li>
<li>A check that only warns and exits 0 stays green: <b>it blocks nothing</b></li>
<li><code>.gitattributes</code> travels with the repo; “configure your editor” does not</li>
</ul>` +
    jf(`stage('Chan CRLF') {
  steps {
    sh 'bash ci/kiem-crlf.sh'
  }
}`, { fs: 13 }) + `<p class="cap" style="margin:0">Call it before the Lint stage (not run). Limit: only *.sh, and whoever edits the Jenkinsfile can remove it.</p>`, 'r46') },

  { t: 'Tell it in 90 seconds — and only if it is yours', body: two(
    box('The 90-second version', '“In a lab I built, the lint script failed on a clean clone with exit 127 and the line <code>env: bash\\r</code>. The script had only a few simple commands, yet the message mentioned bash with a strange character, so I suspected the file rather than the logic. <code>git ls-files --eol</code> showed it was stored with CRLF. I added .gitattributes, renormalised, and got a clean run on a fresh clone. Finally I added ci/kiem-crlf.sh, which exits 1 while any .sh file is CRLF, for the pipeline to call before the lint stage.”', 'xanh') +
    `<p class="cap" style="margin:0">Only ran the demo script? Do not say “the Jenkins build went red” or “I added a stage” — do Practice step 5 first.</p>`,
    box('Trap — telling a nice story that is not yours', '“My real project had this” collapses at the second question: “how did your teammate react, how long did it take?” <b>“I reproduced this to learn”</b> still counts as evidence; inventing destroys trust. No invented numbers; later, no customer names or internal configuration (NDA).', 'do2') +
    box('cuongthai.com — cases to practise on, not yours', '<b>02/07/2026</b>: production ran a stale build, one route returned <b>404</b> ⇒ a smoke test blocking 404. <b>18/08/2026</b>: the backend image built from the wrong Dockerfile, every step green, API <b>502</b> for about seven minutes ⇒ an image check before pushing. Split each into symptom, fix, prevention; open with “a case I read in a course, not my work, not Jenkins”.', 'lam'), 'r46') },

  { t: 'Check an answer before you say it', body: two(
    yml(`controller-agent:
  cau: 'Controller va agent khac nhau the nao?'
  y:
    - ten: 'controller dieu phoi, giu cau hinh'
      tu: ['điều phối', 'hàng đợi', 'cấu hình']
    - ten: 'agent chay build'
      tu: ['agent chạy', 'chạy build', 'chạy các bước']
    - ten: 'executor / label'
      tu: ['executor', 'label', 'nhãn']
    - ten: 'vi sao: an toan'
      tu: ['bí mật', 'credential', 'an toàn']
    - ten: 'vi du cua chinh minh'
      tu: ['lab của em', 'em đã', 'em từng']`, { fs: 12.5 }) +
    `<p class="cap" style="margin:0">cau-hoi.yaml — the required ideas (y) and their keywords (tu), Vietnamese because the learner practises in Vietnamese; add English ones. Needs js-yaml@4.</p>`,
    cmp(['idea (04-do-y.mjs)', 'weak', 'strong'], [
      ['controller coordinates, keeps configuration', red('missing'), grn('present')],
      ['agent runs builds', red('missing'), grn('present')],
      ['executor / label', red('missing'), grn('present')],
      ['why: safety', red('missing'), grn('present')],
      ['an example of your own', red('missing'), grn('present')],
      ['<b>total</b>', red('0/5'), grn('5/5')],
    ], { fs: 15.5, kw: 280, km: '#404040', hm: ['#404040', R, G] }) +
    `<p class="cap" style="margin:0">Weak (translated): “Controller is the main machine, agent the helper; agents make it less slow.” Strong: coordination, queue, credentials; labels and executors; no builds on the controller because they could touch secret files; “in my lab, built-in node executors set to 0, an SSH agent”. ${TR}.</p>` +
    box('Only keyword matching', 'Every keyword can still be wrong; a correct answer in other words can be “missing”. A reminder — then read it aloud and let a friend ask “why” three times.', 'do2'), 'r46') },

  { t: 'When you do NOT need Jenkins, and companies', body: two(
    box('cuongthai.com', 'Builds images on a home machine, deploys with deploy-nha.sh, secrets in an .env on the VPS; GitHub Actions only lints and type-checks — enough for one person and one VPS.', 'lam') +
    box('“So when would you set up Jenkins?”', 'An honest answer: when several people release, when approval and a record of who deployed what are required, or when a customer insists on building inside their own network. Before that, another controller is <b>just another machine to patch</b>.', 'xanh'),
    layers([
      { t: 'Jenkinsfile in the repo', s: 'reviewed like code; interns change it by pull request', i: 'git', mau: B },
      { t: 'Libraries versioned', s: 'few can push; interns read and test, not merge', i: 'book', mau: P },
      { t: 'Folders, no controller builds', s: 'credentials per team; updates by advisories', i: 'lock', mau: R },
      { t: 'Newcomer tasks', s: 'red pipeline, scanning stage, freestyle → Jenkinsfile', i: 'user', mau: O },
      { t: 'Ask with evidence', s: '“stage red, first error line …, tried …, I think …”', i: 'chat', mau: G },
    ], { kw: 0, doc: true }), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / fresher', 'Never used Jenkins on a real project — why believe you?', '“Not at a company. In a lab: controller + agent with Docker, a Jenkinsfile for a booking app, a few red builds reproduced. Not operated for several teams.”', 'Why controller executors 0?', '“I am proficient”, then failing the next question'],
    ['Intern / fresher', 'Test green, customer hits a bug tests should catch?', 'Did tests really run, how many? <code>|| true</code>, catch without rethrow, a stage skipped by when; tested vs deployed commit.', 'Why does || true turn it green? → the line returns 0', 'Only “write more tests”'],
    ['1–2 yrs', 'One library change turned 10 repos red: first 15 min?', 'Same error and time as the change? Tell the teams; revert the library (not rewrite history); one repo green; then fix, pin, test.', 'Why all at once? → the same moving ref', 'Editing ten Jenkinsfiles by hand'],
    ['3+ yrs', 'Customer wants to leave Jenkins — assess?', 'Inventory jobs, plugins, libraries, credentials, where builds must run; measurable pain; migrate one project, run both, compare.', 'Why not all at once? → no way back', 'Choosing by personal taste'],
  ], { fs: 16, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Practice, and on a real Jenkins', body: two(
    stp(['Run <code>bash 02-pipeline-do.sh</code>; point at the exit 127 line and the i/crlf line, explain each aloud',
      'Cover the fix; review Jenkinsfile.de-review for 5 minutes by danger; then run 03-soi-de.mjs',
      'Write your own “controller and agent” answer; run <code>node 04-do-y.mjs controller-agent tra-loi-cua-em.txt</code>',
      'Record a 90-second story in six stages from a case you really did; mark every missing “why”',
      'On the lab Jenkins (0.1): commit a CRLF lint.sh with the commands on the right, add a stage, push'], 17.5),
    sh(`printf '%s\\r\\n' '#!/usr/bin/env bash' 'echo "lint OK"' > ci/lint.sh
git -c core.autocrlf=false add ci/lint.sh
git update-index --chmod=+x ci/lint.sh
git ls-files --eol ci/lint.sh
git ls-files -s ci/lint.sh`, { title: 'reference — step 5 in the LabFlow repo (Git Bash on Windows); not run', fs: 13 }) +
    box('Check before pushing', 'First line must contain <code>i/crlf</code>, second must start with <code>100755</code>. <code>i/lf</code> ⇒ Git converted it; <code>100644</code> ⇒ the build fails with “Permission denied”, not CRLF.', 'lam') +
    box('Done when', 'exit=127 then exit=0; guard ws1: exit=1, ws3: exit=0; ≥ 5 of the 8 review points found yourself; answer ≤ 90 s. On Jenkins: the stage is red with bash + CR in Console Output; green after .gitattributes + renormalise.', 'xanh'), 'r46') },

  { t: 'Summary', to: true, body: `
<ul>
<li>Every answer: <b>correct, why, evidence, limit</b></li>
<li>Declarative is the reviewable default; in scripted, a <b>catch without rethrow</b> turns a failure green</li>
<li>The controller schedules, agents work: built-in node executors <b>0</b>, name labels</li>
<li>Libraries receive credential <b>IDs</b>; whoever can change a pipeline or library can reach the secret</li>
<li>Tell a red pipeline in <b>six stages</b>, ending with the guard</li>
<li>Only tell what <b>you</b> did — even when it was a lab</li>
</ul>
${box('Next', '<b>11.2 — GitLab CI interview questions.</b>', 'lam')}` },
]);
