/**
 * jgc-02-1 — Jenkins & GitLab CI · Chapter 2 · Lesson 2.1 "pipeline, agent, stages, steps: the skeleton" (slide EN, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s02-*.mjs › jgc-2-1-cau-truc (bản EN: slide-jgc/src/jgc-2-1-cau-truc.txt).
 * Mã/lệnh chép nguyên từ bài. Output in TIẾNG VIỆT của 01-npm-ci.sh / 02-soat-khung.mjs / 03-chay-mini.mjs / 04-soat-sh.mjs
 * ⇒ vẽ lại thành bảng/hình tiếng Anh, đúng từng dòng/số, ghi "Vietnamese output translated". Lệnh cần Jenkins thật (bài ghi
 * "Not run") ⇒ terminal nhãn "reference — …", kết quả mong đợi lấy đúng câu "you should see" của bài.
 */
import { lamDeck, jf, sh, two, box, c, ic, icards, cmp, layers, flow, stageView, vsd, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-02-1', code: 'JGC 2.1', title: 'pipeline, agent, stages, steps: the skeleton', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Tờ lịch trình chuyến xe ↔ Jenkinsfile. */
const tripMap = () => {
  const W = 1110, H = 308, rh = 60, gap = 12;
  const rows = [
    ['Top of the sheet', 'which kind of car may take the trip', 'agent', 'where the pipeline (or one stage) runs', B],
    ['Body, legs in order', 'leg 1 → leg 2 → leg 3', 'stages / stage', 'named groups of work, one column each in the UI', O],
    ['Inside each leg', 'the concrete tasks', 'steps / step', 'one task: sh (shell command), echo (print a line)', G],
    ['Bottom of the sheet', 'what to do back at the depot', 'post', 'what runs after the stages, by result', N],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('tm')}</defs>`;
  s += `<text x="0" y="16" font-size="16" font-weight="800" fill="#777" letter-spacing=".6">TAXI COMPANY TRIP SHEET</text>`;
  s += `<text x="560" y="16" font-size="16" font-weight="800" fill="#777" letter-spacing=".6">JENKINSFILE — the outer wrapper is pipeline { }</text>`;
  rows.forEach(([a, as, b, bs, m], i) => {
    const y = 28 + i * (rh + gap), mm = hx(m);
    s += `<rect x="0" y="${y}" width="460" height="${rh}" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="1.8"/>` +
      `<text x="16" y="${y + 25}" font-size="19" font-weight="700" fill="#404040">${xe(a)}</text>` +
      `<text x="16" y="${y + 48}" font-size="16" fill="#666">${xe(as)}</text>`;
    s += `<path d="M466,${y + rh / 2} H552" stroke="${N}" stroke-width="2.6" marker-end="url(#tm)"/>`;
    s += `<rect x="560" y="${y}" width="550" height="${rh}" rx="10" fill="${mm}12" stroke="${mm}" stroke-width="2.2"/>` +
      `<text x="578" y="${y + 25}" font-family="Menlo,monospace" font-size="20" font-weight="800" fill="${mm}">${xe(b)}</text>` +
      `<text x="578" y="${y + 48}" font-size="16" fill="#444">${xe(bs)}</text>`;
  });
  return s + '</svg>';
};

/* Khung lồng nhau: pipeline ⊃ agent, stages ⊃ stage ⊃ steps, post. */
const nest = () => {
  const W = 520, H = 470;
  const bx = (x, y, w, h, m, t, sub, dash) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}0f" stroke="${m}" stroke-width="2.2"${dash ? ' stroke-dasharray="7 5"' : ''}/>` +
    `<text x="${x + 14}" y="${y + 25}" font-family="Menlo,monospace" font-size="18" font-weight="800" fill="${m}">${xe(t)}</text>` +
    (sub ? `<text x="${x + w - 12}" y="${y + 24}" text-anchor="end" font-size="14" fill="#666">${xe(sub)}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += bx(1, 1, W - 2, H - 2, '#404040', 'pipeline { }', 'outermost · required');
  s += bx(18, 42, W - 36, 48, B, "agent { label 'linux' }", 'required');
  s += bx(18, 102, W - 36, 266, O, 'stages { }', 'required · ≥ 1 stage');
  [['Install', "sh 'npm ci'"], ['Test', "sh './ci/test.sh'"]].forEach(([t, st], i) => {
    const y = 140 + i * 112;
    s += bx(34, y, W - 68, 100, N, `stage('${t}') { }`, 'name = string');
    s += bx(52, y + 38, W - 104, 50, G, `steps { ${st} }`, '');
  });
  s += bx(18, 382, W - 36, 74, P, 'post { failure { … } }', 'optional', true);
  s += `<text x="34" y="440" font-size="15" fill="#555">runs after the stages, depending on the result</text>`;
  return s + '</svg>';
};

/* Một agent chung vs mỗi stage một agent. */
const wsFig = () => {
  const W = 1110, H = 190;
  const mach = (x, y, w, t, m) => `<rect x="${x}" y="${y}" width="${w}" height="150" rx="12" fill="${hx(m)}0d" stroke="${m}" stroke-width="2.2"/>` +
    ic('server', { x: x + 12, y: y + 10, s: 26, m }) + `<text x="${x + 46}" y="${y + 30}" font-size="17" font-weight="800" fill="${m}">${xe(t)}</text>`;
  const stg = (x, y, t, m) => `<rect x="${x}" y="${y}" width="104" height="38" rx="8" fill="#fff" stroke="${m}" stroke-width="2"/><text x="${x + 52}" y="${y + 25}" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">${t}</text>`;
  const ws = (x, y, w, t, m) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="7" fill="${hx(m)}1a" stroke="${m}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${x + w / 2}" y="${y + 23}" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="${m}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('wa')}</defs>`;
  s += `<text x="0" y="18" font-size="17" font-weight="800" fill="${G}">✓ One agent at the top</text>`;
  s += mach(0, 30, 470, 'agent1 · label linux', G);
  s += stg(16, 76, 'Install', G) + stg(182, 76, 'Test', G) + stg(348, 76, 'Smoke', G);
  s += `<path d="M122,95 H178" stroke="${N}" stroke-width="2.4" marker-end="url(#wa)"/><path d="M288,95 H344" stroke="${N}" stroke-width="2.4" marker-end="url(#wa)"/>`;
  s += ws(16, 130, 438, 'one workspace · node_modules stays', G);
  s += `<text x="530" y="18" font-size="17" font-weight="800" fill="${R}">✗ Each stage its own agent</text>`;
  s += mach(530, 30, 270, 'machine A', B) + mach(840, 30, 270, 'machine B', P);
  s += stg(546, 76, 'Install', B) + ws(546, 130, 238, 'node_modules here', B);
  s += stg(856, 76, 'Test', P) + ws(856, 130, 238, 'node_modules missing', R);
  s += `<path d="M652,95 C730,95 780,95 852,95" stroke="${N}" stroke-width="2.4" marker-end="url(#wa)"/>`;
  return s + '</svg>';
};

/* deploy-nha.sh đọc như một pipeline. */
const nhaFlow = () => flow([
  { t: 'build image', s: 'home machine', mau: B },
  { t: 'push', s: 'image registry', mau: O },
  { t: 'VPS pulls', s: 'swap containers', mau: N },
  { t: 'smoke test', s: 'blocks on 404', mau: G },
], { w: 640, h: 100, fs: 18 });

export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.1' }, [
  { cover: true, t: 'pipeline, agent, stages, steps', sub: 'The declarative skeleton: where it runs, which legs<br>it goes through, what each leg does.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Know what <b>pipeline, agent, stages, steps</b> mean and where each one goes</li>
<li>Tell <b>declarative</b> from <b>scripted</b> at a glance</li>
<li>Write a pipeline that runs <b>npm ci</b>, then the tests</li>
<li>Read <b>Console Output</b> (the text log of one build) and <b>Stage View</b> (the grid of boxes per stage)</li>
<li>Check the syntax <b>before pushing</b>, and know what the linter cannot see</li>
</ul>
${box('First week of the internship', 'Your mentor sends a red build: “can you see where it fails?”. Hundreds of lines. Someone who knows the skeleton finds the fault in <b>three looks</b>: which stage is red, which command in that stage, what the first error line says.', 'lam')}` },

  { t: 'A trip sheet printed on paper', body: `
${tripMap()}
${box('Already covered in GitHub Actions 0.2 and 2.4', 'Work is split into units and steps, runs on a machine, and a non-zero exit code fails the step. This lesson goes into <b>Jenkins’ own syntax</b>. You need the lab of lesson 0.1: an agent labelled <code>linux</code>, Node 22, the labflow repository.', 'lam')}` },

  { t: 'The skeleton: what nests inside what', body: two(nest(),
    cmp(['Block', 'Rule'], [
      ['pipeline { }', 'Outermost. <b>Required.</b>'],
      ['agent', 'Required at pipeline level. A stage may also declare its own.'],
      ['stages { }', 'Required. Holds at least one stage.'],
      ['stage(\'Name\')', 'Name is a mandatory string. Body: steps, or nested / parallel stages (later lessons).'],
      ['steps { }', 'One or more steps. <code>sh</code> goes here, <b>not</b> directly inside the stage.'],
      ['post { }', 'Optional. Runs after the stages, depending on the result.'],
    ], { fs: 17.5, kw: 150, hm: ['#404040', B] }), 'r46') },

  { t: 'Two rules people trip over', body: `
${cmp(['Jenkins syntax reference', 'Rule'], [
    ['No <code>;</code> separator', 'One statement per line.'],
    ['Only four kinds of content', 'Blocks may contain only <b>sections</b>, <b>directives</b> (such as options or when), <b>steps</b> or <b>assignments</b>.'],
  ], { fs: 20, kw: 330, hm: ['#404040', '#404040'] })}
${vsd(jf(`// Rejected: a Groovy variable declared directly in steps
steps {
  def name = 'labflow'
}`, { fs: 15 }), jf(`// Allowed: an assignment inside environment
environment {
  APP_NAME = 'labflow'
}`, { fs: 15 }), '✗ Rejected: def directly in steps', '✓ Allowed: NAME = \'value\' in environment (2.2)')}
${box('Nor a bare if or for', 'You do not write a bare <code>if</code> or <code>for</code> in this skeleton either. Logic has its own place: <code>script { }</code> (lesson 2.6) — or, better, a script in <code>ci/</code>.', 'do2')}` },

  { t: 'The lesson’s Jenkinsfile: three stages', body: `
${two(jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }`, { fs: 15, hl: [2, 4, 6] }), jf(`    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
  }
  post {
    failure {
      echo 'Pipeline do: mo Console Output, tim dong loi DAU TIEN'
    }
  }
}`, { fs: 15, hl: [7, 8] }), 'r46')}
<p class="cap" style="margin:0">Lines 1–13 | 14–25. Replaces the two-stage Jenkinsfile of lab 0.1. The echo says: “pipeline red: open Console Output, find the FIRST error line”. Not run on a real Jenkins in the lesson — its sh commands are run later by a simulated runner.</p>
${flow([
    { t: 'Install', s: "sh 'npm ci'", mau: B },
    { t: 'Test', s: "sh './ci/test.sh'", mau: O },
    { t: 'Smoke', s: "sh './ci/smoke.sh'", mau: G },
    { t: 'post · failure', s: 'only when the pipeline failed', mau: R },
  ], { h: 100, fs: 19 })}` },

  { t: 'Line by line, in plain words', body: `
${cmp(['Line', 'In plain words'], [
    ["<code>agent { label 'linux' }</code>", 'Find a machine labelled linux (lesson 1.2) and take one <b>executor</b> (a slot) on it.'],
    ["<code>stage('Install')</code>", 'A leg called Install. The name shows in the UI, so choose one others understand.'],
    ["<code>sh 'npm ci'</code>", 'Run a command in the agent’s shell. A <b>non-zero exit code fails the step</b>.'],
    ['<code>post { failure { … } }</code>', 'Runs only when the pipeline failed. Other conditions: lesson 2.5.'],
  ], { fs: 20, kw: 300, hm: ['#404040', B] })}
${two(box('Where does the source code come from?', 'No line fetches it. By default the <b>agent</b> directive ensures the repository is <b>checked out</b> (copied into the working directory) for the following stages — when the job reads the Jenkinsfile from Git.', 'lam'),
      box('Turning it off', `${c('options { skipDefaultCheckout() }')} disables that automatic checkout.`, ''))}` },

  { t: 'agent: four forms you will meet', body: `
${cmp(['Form', 'Meaning', 'When you see it'], [
    ['<code>agent any</code>', 'Any available machine', 'Samples, small Jenkins'],
    ["<code>agent { label 'linux' }</code>", "A machine with that label; expressions such as <code>'linux &amp;&amp; docker'</code> are allowed", 'Common at companies'],
    ['<code>agent none</code>', 'No global machine; <b>every stage must declare its own</b>', 'Approval waits, several machine types'],
    ["<code>agent { docker { image '…' } }</code>", 'Run inside a container', 'Taught in lesson 3.1'],
  ], { fs: 18, kw: 330, hm: ['#404040', B, O] })}
${wsFig()}
<p class="cap" style="margin:0">With one agent at the top, stages share one <b>workspace</b> (working directory). Per-stage agents may land on two machines — what Install put in node_modules is not there for Test.</p>` },

  { t: 'Scripted: the same job on a blank sheet', body: two(
    jf(`node('linux') {
  stage('Checkout') {
    checkout scm
  }
  stage('Install') {
    sh 'npm ci'
  }
  for (name in ['test', 'smoke']) {
    stage(name) {
      sh "./ci/\${name}.sh"
    }
  }
}`, { fs: 19, hl: [1, 3, 8] }) + `<p class="cap" style="margin:0">Not run in this lesson — the authoring machine has no Jenkins.</p>`,
    icards([
      ['box', 'Outer block is node', 'Not pipeline. Groovy — a language running on the Java virtual machine.', B],
      ['git', 'You call checkout scm', 'Nothing fetches the code for you.', O],
      ['sync', 'Stages made at run time', 'A for loop creates stage names. To know the legs, you must execute the code in your head.', R],
    ], 1), 'r46') },

  { t: 'A form versus a blank sheet', body: `
${cmp(['', 'Declarative', 'Scripted'], [
    ['Outermost block', '<code>pipeline { }</code>', 'Usually <code>node { }</code>'],
    ['Structure', 'Fixed, validated before running', 'Free, like a program'],
    ['After-build handling', '<code>post</code>', 'Your own Groovy try/finally'],
    ['Unusual logic', 'Open a <code>script { }</code> block (lesson 2.6)', 'Write it directly'],
    ['Limit', 'Docs note an open issue: code inside pipeline { } has a <b>maximum size</b>', 'That limit does not apply'],
  ], { fs: 19, kw: 220, hm: ['#404040', G, P] })}
${two(box('Same engine underneath', 'Both run on the same Pipeline system. The docs describe declarative as designed to make writing and reading easier. This course writes <b>declarative</b> for every new file — and you still read scripted in older projects.', 'lam'),
      box('Trap: pasting a scripted snippet', 'A <code>for</code>, an <code>if</code> or <code>def x = …</code> placed directly in steps is rejected. Look at the <b>outermost block</b> of a sample before copying (pipeline or node). Need logic? <code>script { }</code>, or better a script in <code>ci/</code> called with sh.', 'do2'))}` },

  { t: 'Step 1: npm ci needs a lockfile', body: two(
    icards([
      ['lock', 'A lockfile is required', 'npm ci installs exactly the versions in package-lock.json.', B],
      ['trash', 'node_modules removed first', 'An existing node_modules is deleted before installing.', O],
      ['x', 'Mismatch ⇒ error', 'If the lockfile does not match package.json it errors instead of fixing it. That is why CI uses ci, not install.', R],
    ], 1),
    cmp(['01-npm-ci.sh, on a temp copy', 'npm printed', 'exit'], [
      ['1 · no lockfile yet', 'The `npm ci` command can only install with an existing package-lock.json', '<span class="do">1</span>'],
      ['2 · create it once, then npm ci', 'up to date · test: <code>..</code> (two dots = two tests) · <code>== xong ==</code> (done)', '<span class="xanh">—</span>'],
      ['3 · edit package.json, forget the lockfile', '… package.json and package-lock.json … are in sync … <b>Missing: thu-vien@1.0.0 from lock file</b>', '<span class="do">1</span>'],
    ], { fs: 15.5, kw: 150, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">macOS arm64, Node 26.8.1, npm 11.19.0 — script headings in Vietnamese, translated.</p>` +
    sh(`cd jgc-lab/labflow
git switch -c bai-2-1
npm install --package-lock-only
git add package-lock.json
git commit -m "chore: them tep khoa cho npm ci"`, { title: 'reference — commit the lockfile before the new Jenkinsfile', sm: true }), 'r37') },

  { t: 'Step 2: check the skeleton before running', body: `
${flow([
    { t: 'Jenkinsfile', s: 'plain text', mau: '#404040' },
    { t: 'doc-jf.mjs', s: 'reads a tree by { }', mau: B },
    { t: '02-soat-khung.mjs', s: 'a few Pipeline Syntax rules', mau: O },
    { t: 'errors / stage list', s: 'skeleton only', mau: G },
  ], { h: 100, fs: 19 })}
${two(jf(`pipeline {
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}`, { fs: 15 }) + `<p class="cap" style="margin:0"><b>Jenkinsfile.thieu-agent</b> (“missing agent”)</p>`,
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      sh './ci/test.sh';
    }
  }
}`, { fs: 15, hl: [5] }) + `<p class="cap" style="margin:0"><b>Jenkinsfile.quen-steps</b> (“forgot steps”)</p>`)}
${box('A miniature checker', 'It does not understand Groovy and does not know which steps exist. Two more variants: <b>Jenkinsfile.scripted</b> (the scripted sample) and <b>Jenkinsfile.sai-label</b> (linux typed as <code>linx</code>).', 'lam')}` },

  { t: 'What the mini checker reports', body: `
${cmp(['File', 'Result', 'Errors reported'], [
    ['Jenkinsfile', '<span class="xanh">skeleton valid</span>', 'stages: Install → Test → Smoke'],
    ['Jenkinsfile.thieu-agent', '<span class="do">1 error</span>', 'missing required section “agent” in pipeline'],
    ['Jenkinsfile.quen-steps', '<span class="do">3 errors</span>', 'line 5: semicolon (one statement per line) · line 5: “sh” sits directly in stage “Test” (steps belong in steps) · stage “Test”: needs exactly one of steps/stages/parallel/matrix, has 0'],
    ['Jenkinsfile.scripted', '<span class="do">1 error</span>', 'no pipeline { } block outermost: this is not declarative'],
    ['Jenkinsfile.sai-label', '<span class="xanh">skeleton valid</span>', 'stages: Install → Test → Smoke'],
  ], { fs: 17.5, kw: 240, hm: ['#404040', B, R] })}
<p class="cap" style="margin:0">node 02-soat-khung.mjs Jenkinsfile Jenkinsfile.thieu-agent Jenkinsfile.quen-steps Jenkinsfile.scripted Jenkinsfile.sai-label — SIMULATION, not Jenkins’ real linter · ${TR}.</p>
${box('Look at the last line', 'Jenkinsfile.sai-label has the typo <code>linx</code> and is still “valid”. A syntax check does not ask Jenkins whether any machine carries that label. The real build would <b>wait in the queue</b> rather than turn red (reading the waiting reason: lesson 1.2).', 'do2')}` },

  { t: 'The real Jenkins linter', body: `
${sh(`# 1) HTTP: JENKINS_AUTH has the form username:api_token
read -rs JENKINS_AUTH
curl -sS -X POST --user "$JENKINS_AUTH" \\
  -F "jenkinsfile=<Jenkinsfile" \\
  http://localhost:8080/pipeline-model-converter/validate

# 2) SSH (recommended by the docs): needs Jenkins' SSH server enabled and your public key on your account
ssh -p "$JENKINS_PORT" "$JENKINS_HOST" declarative-linter < Jenkinsfile`, { title: 'reference — needs a running Jenkins (not run in the lesson)', fs: 14 })}
${two(layers([
      { t: 'Gate 1 · Linter', s: 'skeleton, syntax, step parameters — not labels, credentials, sh strings', i: 'check', mau: B },
      { t: 'Gate 2 · ShellCheck', s: 'shell mistakes in scripts and multi-line sh blocks', i: 'term', mau: O },
      { t: 'Gate 3 · Trial build', s: 'on a branch: real labels, credentials, paths, tools?', i: 'play', mau: G },
    ], { kw: 0 }),
    box('You should see', 'Correct file: <b>Jenkinsfile successfully validated.</b> · no agent: <b>Missing required section "agent"</b>. Lab 0.1 has no SSH ⇒ use HTTP. <code>read -rs</code>: token off screen, out of history.', 'lam') +
    box('Not a spell-checker for steps', 'A step name it cannot look up (<code>ech</code> for echo) is skipped — read from the validator source, not tried.', 'do2'))}` },

  { t: 'Step 3: one build walks through the stages', body: `
${flow([
    { t: '1 · Ask for a machine', s: 'queue until a free executor', mau: B },
    { t: '2 · Checkout', s: 'code into the workspace', mau: O },
    { t: '3 · Stages in order', s: 'a failed step skips the rest', mau: N },
    { t: '4 · post', s: 'failure, success, always…', mau: P },
    { t: '5 · Result', s: 'executor released', mau: G },
  ], { h: 104, fs: 17 })}
${stageView(['Install', 'Test', 'Smoke'], [
    { n: '#3', st: ['ok', 'ok', 'ok'], t: ['0.2s', '0.1s', '1.1s'] },
    { n: '#2', st: ['ok', 'fail', 'skip'], t: ['0.2s', '0.1s', 'skipped'] },
    { n: '#1', st: ['ok', 'ok', 'ok'], t: ['0.2s', '0.2s', '1.1s'] },
  ], { rh: 46 })}
<p class="cap" style="margin:0">03-chay-mini.mjs plays Jenkins: really runs each sh with <code>sh -xe</code> on a copy of labflow, breaks a test in build #2. Keeps three rules (sequential stages, skip after a failure, post by result); ignores agents, checkout, plugins, UNSTABLE. Newest on top · ${TR} · your timings will differ.</p>` },

  { t: 'Build #2: where exactly it broke', body: two(
    cmp(['Stage', 'Printed (selected lines)', 'Exit'], [
      ['Install', '<code>+ npm ci</code><br>up to date in 142ms', '<span class="xanh">0</span>'],
      ['Test', '<code>+ ./ci/test.sh</code><br>== test LabFlow @ local ==<br><code>.X</code><br><span class="do">✖ back-to-back bookings do not overlap (0.498ms)</span>', '<span class="do">1</span>'],
      ['Smoke', 'skipped because an earlier stage failed', '—'],
      ['post failure', 'Pipeline do: mo Console Output, tim dong loi DAU TIEN', ''],
      ['Result', '<b class="do">FAILURE</b>', ''],
    ], { fs: 17, kw: 130, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">Simulation output of build #2 — ${TR}.</p>`,
    box('The deliberate break', `Before build #2 the runner edits ${c('src/dat-phong.mjs')}: ${c('b.tu < a.den')} → ${c('b.tu <= a.den')}. Build #3 restores it and is green again.`, 'lam') +
    steps(['Install green', 'Test red with exit code 1; the <b>✖</b> line names the failing test', 'Smoke does not run', 'post failure prints its message']) +
    box('', 'Other Node versions may print the failure slightly differently.', ''), 'r64') },

  { t: 'Console Output: reading a red log', body: two(
    sh(`cd jgc-lab/labflow          # on branch bai-2-1
# copy the lesson's Jenkinsfile here, then:
git add Jenkinsfile
git commit -m "ci: stage Install, Test, Smoke"
git push -u origin bai-2-1`, { title: 'reference — job labflow-b21, Branch Specifier */bai-2-1', sm: true }) +
    box('You should see', 'Build Now → build number → Console Output: runs on <b>agent1</b>, fetches from Git, enters Install, Test, Smoke; each sh command printed with a leading <code>+</code>, then its output; the status closes the log. Green with <b>SMOKE OK</b>.', 'lam'),
    box('Where the + comes from', 'The sh step runs the shell with <code>-xe</code> by default: <b>-x</b> prints each command, <b>-e</b> stops at a failing one (lesson 0.9: when the flag is lost).', '') +
    layers([
      { t: '1 · Scroll to the end', s: 'the status and the last error sentence (which exit code)', i: 'search', mau: B },
      { t: '2 · First failed stage', s: 'Pipeline marker lines say which stage; later skipped ones are only a consequence', i: 'flag', mau: O },
      { t: '3 · Last + line before the error', s: 'the failing sh step; a called script has no + lines inside — read its output', i: 'term', mau: N },
      { t: '4 · That step’s FIRST error', s: 'here: output after + ./ci/test.sh — then run the same command on your machine', i: 'bug', mau: R },
    ], { kw: 0 }), 'r46') },

  { t: 'Stage View and Pipeline Overview', body: `
${stageView(['Install', 'Test', 'Smoke'], [
      { n: '#3', st: ['ok', 'ok', 'ok'], t: ['0.2s', '0.1s', '1.1s'] },
      { n: '#2', st: ['ok', 'fail', 'skip'], t: ['0.2s', '0.1s', 'skipped'] },
      { n: '#1', st: ['ok', 'ok', 'ok'], t: ['0.2s', '0.2s', '1.1s'] },
    ], { rh: 40, hh: 40 })}
<p class="cap" style="margin:0">The <b>Pipeline: Stage View</b> plugin: one column per stage, one row per build; each cell has a duration and a button for that stage’s log.</p>
${two(icards([
      ['list', 'Read along a row', 'Where did one build break?', B],
      ['chart', 'Read down a column', 'Is a stage often red, or getting slower?', O],
    ], 1),
    box('Easy place to get lost', 'Jenkins’ suggested plugin list (main branch, read 08/12/2026) has <b>Pipeline Graph View</b>, not Stage View ⇒ after “Install suggested plugins” you may see a graph under <b>Pipeline Overview</b> and no grid. Manage Jenkins → Plugins → install Pipeline: Stage View. At a company, use what the team installed.', 'do2') +
    box('You should see', 'Extra stages declarative adds for fetching code and for post. Done when you click the red cell / node and read only that stage’s log.', ''), 'r37')}` },

  { t: 'The linter does not look inside sh strings', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh '''
          cd $THU_MUC_APP
          npm ci
          npm test
        '''
      }
    }
  }
}`, { fs: 15, hl: [7] }) + `<p class="cap" style="margin:0">Jenkinsfile.nhieu-dong — to Jenkins, <code>sh '''…'''</code> is just a string.</p>`,
    cmp(['node 04-soat-sh.mjs', 'Result'], [
      ['skeleton linter (simulated)', '<span class="xanh">0 errors</span>'],
      ['sh block 1: ShellCheck (real)', 'exit 1 · line 2:4: note: Double quote to prevent globbing and word splitting. [SC2086]'],
      ['unquoted: <code>cd $THU_MUC_APP</code>', '<span class="do">exit 0, jumped to the agent’s HOME and carried on</span>'],
      ['required: <code>cd "\${THU_MUC_APP:?chua dat bien}"</code>', '<span class="xanh">exit 1, stopped at once</span>'],
    ], { fs: 16.5, kw: 300, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Real ShellCheck and a real sh run with THU_MUC_APP unset · ${TR}.</p>` +
    box('Why it is dangerous', 'Empty and unquoted, <code>cd</code> gets no argument, jumps to HOME, carries on with code 0 — <b>-e does not help</b>. <code>\${NAME:?message}</code> forces the variable to exist.', 'do2'), 'r37') },

  { t: 'What if…', body: `
${cmp(['Question', 'Answer'], [
    ['A test fails and you still want Smoke?', 'Not <code>|| true</code> blindly. Docs pair it with the junit step so the build turns <b>unstable</b> (yellow); without junit a red test turns green → lesson 2.5'],
    ['Lint and test at the same time?', '<b>parallel</b> → lesson 2.3'],
    ['A stage only on main?', '<b>when</b> → lesson 2.2'],
    ['npm not found?', 'The agent has no Node, or the build landed on another machine. Check at the top of the log which machine ran it.'],
    ['agent none at the top, one stage without agent?', 'That stage has nowhere to run — declare an agent for every stage.'],
  ], { fs: 18.5, kw: 330, hm: ['#404040', B] })}
${icards([
    ['git', 'Thin Jenkinsfile', 'Logic in repo scripts: runs on your machine, ShellCheck-able, reusable in GitHub Actions and GitLab CI.', G],
    ['history', 'Rerun without reading?', 'Loses clues and hides flaky failures.', R],
  ], 2)}` },

  { t: 'Every sh line runs on a company machine', body: two(
    box('Attacker’s view', 'Whoever edits the Jenkinsfile runs commands on the agent (1.4). Watch for a line that <b>downloads a script and runs it</b>.', 'do2') +
    icards([
      ['warn', 'Codecov, 2021 (official notice)', 'The Bash Uploader many pipelines downloaded was modified to send CI environment variables, secrets included, elsewhere. Customers rotated all CI secrets.', R],
      ['shield', 'When writing stages', 'No <code>curl … | sh</code>; tools baked into the agent image, pinned; review every new sh line. <b>-x</b> prints commands ⇒ no password on a command line (4.3).', G],
    ], 1),
    box('cuongthai.com: does it need a Jenkinsfile?', 'GitHub Actions does lint and typecheck; deploy runs through <code>deploy-nha.sh</code> — already a pipeline written in shell. Stages would show which leg broke and the history — but for one person, one build machine, a Jenkins costs more than it gives.', 'lam') +
    nhaFlow() +
    box('02/07/2026', 'Production ran an old build missing a route ⇒ 404. The smoke test added afterwards is exactly a <b>stage after deploy</b>: a name, its own log, everyone sees it turn red.', 'xanh'), 'r46') },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['git', 'Reviewed like code', 'Jenkinsfile in the repo, changed by merge request; many teams require the linter first.', G],
      ['list', 'Same stage names', 'Install, Test, Build, Scan, Deploy — anyone reads another team’s grid.', B],
      ['tag', 'Agent by label', 'Never by machine name; builds do not run on the controller.', O],
      ['puzzle', 'Thin Jenkinsfile', 'Logic in repo scripts; repeats across repos ⇒ shared library.', P],
    ], 4)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Declarative vs scripted? → pipeline { }, fixed skeleton, validated before running · node { }, free Groovy. Same Pipeline system. <span class="do">Not</span> “scripted no longer works”.'],
      ['Intern', 'Build is red, first move? → red stage, its log, failing command + first error, compare with the last green run, rerun locally.'],
      ['1–2 yrs', 'Why npm ci? → exactly the lockfile, removes node_modules, never rewrites the lockfile; fails if missing / out of sync. Fix: npm install locally, review, commit.'],
      ['3+ yrs', 'Linter green, pipeline fails? → environment (label, tool, credential ID), misspelled step, shell inside sh strings, Groovy run-time errors in script, swallowed exit codes.'],
    ], { fs: 18, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>pipeline</b> wraps <b>agent</b> and <b>stages</b>; each stage has <b>steps</b>; <b>post</b> is optional</li>
<li>Stages run in order; a non-zero exit code <b>skips the later stages</b></li>
<li><b>npm ci</b> needs a package-lock.json that matches package.json</li>
<li>Red build: <b>which stage, which command, what is the first error</b></li>
<li>The linter checks skeleton, syntax, step parameters — <b>not</b> labels, credentials, tools, or inside sh strings</li>
<li>Write <b>declarative</b> for new files; be able to read <b>scripted</b></li>
</ul>
${box('Next', '<b>2.2 — when, environment, parameters and options</b>: run a stage only on main, set variables, ask for inputs, and tune the build.', 'lam')}` },
]);
