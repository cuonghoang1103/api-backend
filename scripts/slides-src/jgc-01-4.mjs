/**
 * jgc-01-4 — Jenkins & GitLab CI · Chapter 1 · Lesson 1.4 "Freestyle jobs vs Pipeline as code"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-1-4) — bản chữ EN: slide-jgc/src/jgc-1-4-freestyle-vs-pipeline.txt.
 * Output thật chép từ bài (01-review.sh, 02-cong-review, 03-quet-nhanh, 07-co-script.sh, 05-nhap-jenkinsfile, shellcheck,
 * 04-tach-buoc.sh) — nhãn tiếng Việt dịch sang tiếng Anh, giữ nguyên dòng mã / số. Lệnh cần Jenkins: "reference".
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, kw, ic, icards, cmp, layers, steps, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-01-4', code: 'JGC 1.4', title: 'Freestyle jobs vs Pipeline as code', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, nhiều dòng chữ. */
const flowM = (items, { w = 1110, h = 150, fs = 19, sfs = 15, gap = 34 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    if (it.i) s += ic(it.i, { x: x + 12, y: 13, s: 28, m });
    s += `<text x="${x + (it.i ? 46 : bw / 2)}" y="35" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    let y = 62;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmG)"/>`;
  });
  return s + '</svg>';
};

/* Thư mục & credential: folder ngăn đội, KHÔNG ngăn nhánh. */
const folderFig = () => {
  const W = 620, H = 300;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="fdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${R}"/></marker></defs>`;
  s += `<rect x="2" y="2" width="370" height="290" rx="14" fill="#fafafa" stroke="#888" stroke-width="2" stroke-dasharray="7 5"/>` + ic('folder', { x: 14, y: 10, s: 26, m: '#555' }) + `<text x="46" y="30" font-size="16" font-weight="800" fill="#555">team folder</text>`;
  s += `<rect x="20" y="44" width="200" height="40" rx="8" fill="#fbe1de" stroke="${R}" stroke-width="2"/>` + ic('key', { x: 28, y: 52, s: 22, m: R }) + `<text x="56" y="70" font-size="15" font-weight="700" fill="${R}">folder credentials</text>`;
  s += `<rect x="20" y="100" width="336" height="180" rx="12" fill="${B}10" stroke="${B}" stroke-width="2.2"/><text x="34" y="124" font-size="15.5" font-weight="800" fill="${B}">Multibranch Pipeline = a folder</text>`;
  ['main', 'feature/x', 'any new branch'].forEach((b, i) => {
    const y = 140 + i * 44;
    s += `<rect x="40" y="${y}" width="170" height="34" rx="17" fill="#fff" stroke="${B}" stroke-width="2"/><text x="125" y="${y + 23}" text-anchor="middle" font-size="15" font-weight="700" fill="${B}">${b}</text>`;
    s += `<path d="M212,${y + 17} C 280,${y + 17} 280,64 224,64" fill="none" stroke="${R}" stroke-width="2" marker-end="url(#fdA)"/>`;
  });
  s += `<text x="300" y="250" text-anchor="middle" font-size="13.5" font-weight="700" fill="${R}">all can</text><text x="300" y="266" text-anchor="middle" font-size="13.5" font-weight="700" fill="${R}">use it</text>`;
  s += `<rect x="392" y="60" width="226" height="200" rx="14" fill="${G}10" stroke="${G}" stroke-width="2.4"/>` + ic('lock', { x: 404, y: 70, s: 26, m: G }) + `<text x="436" y="90" font-size="16" font-weight="800" fill="${G}">other folder</text>`;
  s += `<text x="406" y="122" font-size="14.5" fill="#333">separate deploy job</text><text x="406" y="144" font-size="14.5" fill="#333">+ production credential</text><text x="406" y="174" font-size="14.5" fill="#333">Jenkinsfile only a few</text><text x="406" y="194" font-size="14.5" fill="#333">people can edit; who may</text><text x="406" y="214" font-size="14.5" fill="#333">trigger it is restricted</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Jenkins architecture', bai: '1.4' }, [
  { cover: true, t: 'Freestyle jobs vs<br>Pipeline as code', sub: 'Freestyle lives in the controller’s UI —<br>a Jenkinsfile lives in Git and is reviewed like code.' },

  { t: 'Spoken instructions vs a printed schedule', body: `
${box('First-week situation', 'Mentor: <i>“labflow-deploy-staging has been running for ages — move it to a Jenkinsfile, <b>without changing its behaviour</b>.”</i> The last part is the hard part.', 'do2')}
${vsd('<p style="margin:0;font-size:21px"><b>Freestyle</b> (boxes in the UI) = telling the dispatcher by voice: “pick up on that street this afternoon”. Quick, anyone can do it — but the next shift cannot tell <b>who said it, when, or why</b> it changed.</p>',
      '<p style="margin:0;font-size:21px"><b>Pipeline as code</b> = the same schedule printed on paper: words, older copies to compare with, and someone <b>signs it</b> before it applies. That file is the <b>Jenkinsfile</b>.</p>', 'Spoken', 'Printed')}
${two(box('Already covered — GitHub Actions 0.3 · Git 6.2', 'A workflow is a file in the repo; changes go through a PR. GitHub Actions gives no other option — Jenkins lets you <b>click</b>, and many older systems did.', 'lam'),
    box('Building on 0.9 and 1.3', '0.9: recognise the kind of job. 1.3: where config.xml lives. Now: what the difference <b>costs</b>, and how to <b>migrate</b>.', ''))}` },

  { t: 'Three places a pipeline can live', body: `
${layers([
    { t: 'Freestyle job', s: 'UI boxes, stored as config.xml on the controller — every Save overwrites it', i: 'gear', mau: R },
    { t: 'Pipeline, “Pipeline script”', s: 'Pipeline code, but pasted into a UI box — says “Pipeline”, still lives on the controller', i: 'file', mau: O },
    { t: 'Pipeline, “Pipeline script from SCM”', s: 'a Jenkinsfile in source control (SCM = source code management, here Git) — full pipeline as code', i: 'git', mau: G },
  ], { kw: 330 })}
<div class="tcap">The Jenkins docs: four strengths of Pipeline over chained freestyle jobs</div>
${icards([
    ['file', 'Code', 'can be kept in Git', B], ['shield', 'Durable', 'survives controller restarts, planned or not', G],
    ['clock', 'Pausable', 'can stop and wait for a human approval', O], ['branch', 'Versatile', 'parallel branches, loops', P],
  ], 4)}
${box('Keeping the Jenkinsfile in Git adds', '<b>review</b> · an <b>audit trail</b> of who changed what · a <b>single source of truth</b>.', 'xanh')}` },

  { t: 'Why UI clicks cannot be reviewed', body: `
<p style="margin:0">Review = someone else sees a change <b>before</b> it takes effect.</p>
<div class="tcap">Freestyle — no gap for a second person</div>
${flowM([
    { t: '1 · Configure, edit a box', i: 'gear', mau: R, l: ['only the editor sees it'] },
    { t: '2 · Press Save', i: 'warn', mau: R, l: ['live at once — if wrong, the next', 'build already runs the wrong version'] },
  ], { h: 92, fs: 17, sfs: 14 })}
<div class="tcap">Git</div>
${flowM([
    { t: '1 · Edit on a branch', i: 'branch', mau: G, l: ['nothing changes on main'] },
    { t: '2 · Merge request', i: 'eye', mau: G, l: ['others read the diff,', 'machines run checks'] },
    { t: '3 · Merge into main', i: 'merge', mau: G, l: ['only now main’s pipeline', 'changes; go back = revert'] },
  ], { h: 92, fs: 17, sfs: 14 })}
${box('Job Configuration History plugin', 'Saves a copy of config.xml at every change, compares two versions, restores an older one; records <b>who</b> when Jenkins has a security policy. Very worth having on an old system — but it tells you <b>after</b> the change, it does not stop it before.', 'lam')}` },

  { t: 'Step 1: see a change before it runs', body: two(
    sh(`git add Jenkinsfile && git commit -qm 'ci: them pipeline test'
git switch -qc sua-cho-kip-demo
sed 's#./ci/test.sh#./ci/test.sh || true#' Jenkinsfile > moi && mv moi Jenkinsfile
git commit -qam 'fix ci'
echo '== Người review thấy đúng chừng này =='
git diff main...sua-cho-kip-demo -- Jenkinsfile | tail -n +3
echo '== Nhánh main vẫn nguyên =='
git show main:Jenkinsfile | grep 'sh '
git diff main...sua-cho-kip-demo > ../01-thay-doi.diff`, { title: 'end of 01-review.sh — a temp repo; a teammate “fixes” CI in time for a demo', fs: 11.5, hl: [3] }) +
    box('|| true', '“If the previous command fails, call it a success.” A red test turns green — a reviewer sees it in <b>one line</b>.', 'do2'),
    sh(`== this is all the reviewer sees ==
--- a/Jenkinsfile
+++ b/Jenkinsfile
@@ -3,7 +3,7 @@ pipeline {
   stages {
     stage('Test') {
       steps {
-        sh './ci/test.sh'
+        sh './ci/test.sh || true'
       }
     }
   }
== main is untouched ==
        sh './ci/test.sh'`, { title: 'real output (macOS arm64) · headings translated', fs: 13.5, hl: [8, 9, 14] }) +
    `<p class="nho" style="margin:0">Branch <code>sua-cho-kip-demo</code> = “fix in time for the demo” · “them pipeline test” = add test pipeline.</p>`, 'r64') },

  { t: 'A machine can read the pipeline too', body: two(
    sql(`const rules = [
  [/\\|\\|\\s*true\\b/, 'lệnh hỏng bị nuốt (|| true)'],
  [/(curl|wget)\\b.*\\|\\s*(ba)?sh\\b/, 'tải script từ mạng rồi chạy ngay'],
  [/disable.*test|-DskipTests/i, 'tắt test'],
];
const added = fs.readFileSync(process.argv[2], 'utf8')
  .split('\\n')
  .filter((l) => l.startsWith('+') && !l.startsWith('+++'));`, { lang: 'javascript', fs: 13, hl: [2, 3, 4] }) +
    `<p class="nho" style="margin:0">Excerpt of <code>02-cong-review.mjs</code> (“review gate”). Rules: swallowed failure (|| true) · download-and-run · tests disabled. Exit code 1 if any match.</p>` +
    sh(`$ node 02-cong-review.mjs 01-thay-doi.diff; echo "exit code: $?"
BLOCKED: a failing command is swallowed (|| true)
      sh './ci/test.sh || true'
added lines: 1, violations: 1
exit code: 1`, { title: 'real output · Vietnamese translated', fs: 13.5, hl: [2] }),
    box('Red check ≠ blocked merge', 'A non-zero exit turns the check job red. To <b>block merging</b> you also need a <b>required check</b> on the branch (Git 6.4 — Branch protection).', 'lam') +
    vsd('<p style="margin:0;font-size:18px">“We have an automatic gate, so we can skip review.” It looks for three text patterns: <code>|| echo skipped</code> slips through. A gate in the same repo can be edited by whoever edits the pipeline.</p>',
      '<p style="margin:0;font-size:18px">Machines catch <b>repeat</b> mistakes; a person still reads the diff. Require <b>named reviewers</b> for CI files.</p>', '✗ Trap', '✓ Avoid it'), 'r64') },

  { t: 'Connecting the job to a Jenkinsfile in Git', body: two(
    cmp(['UI box', 'Meaning', 'If wrong'], [
      ['Definition', '<b>Pipeline script from SCM</b>: read the pipeline from source control', 'with “Pipeline script”, the repo’s Jenkinsfile is <b>ignored</b>'],
      ['Branch Specifier', '<code>*/main</code>: which branch this job reads', 'you edit another branch, the job keeps the old version'],
      ['Script Path', '<code>Jenkinsfile</code>: path inside the repo (root by default)', 'the build fails: file not found'],
    ], { fs: 17.5, kw: 0, hm: ['#404040', B, R] }) +
    box('scm and checkout scm', 'The special variable <code>scm</code> points at the exact revision that triggered the run; <code>checkout scm</code> fetches it. A declarative pipeline with an agent checks out automatically (2.1).', 'lam'),
    box('The pipeline travels with the code', 'Branch <b>release/1.0</b> keeps its own Jenkinsfile: a new step added on main does not force a 1.0 hotfix to run something that did not exist yet.', 'xanh') +
    layers([
      { t: 'Travels', s: 'the Jenkinsfile, per branch', i: 'check', mau: G },
      { t: 'Does not', s: 'the job (repo URL, UI triggers), credentials, agents, plugins — JCasC (5.2)', i: 'x', mau: R },
    ], { kw: 0 }), 'r64') },

  { t: 'Multibranch Pipeline: one job per branch', body: `
${box('An SWP391 team project', 'Five people, a few branches each — a job per branch by hand is unbearable. A Multibranch Pipeline is a <b>supervisor walking the car park</b>: any car with a printed schedule gets a folder, any car that left gets marked.', '')}
${flowM([
    { t: '1 · Declare a source', i: 'git', mau: B, l: ['one multibranch job points', 'at one repo (Branch Sources)'] },
    { t: '2 · Scan (indexing)', i: 'search', mau: O, l: ['Jenkins walks the branches', 'looking for a Jenkinsfile'] },
    { t: '3 · Child jobs', i: 'folder', mau: G, l: ['each branch with a', 'Jenkinsfile: BRANCH_NAME set'] },
    { t: '4 · Scan again', i: 'sync', mau: P, l: ['new branches added; a vanished', 'branch leaves an orphaned job'] },
  ], { h: 116, fs: 17, sfs: 13.5, gap: 28 })}
${two(box('Jenkins does not re-index by itself (by default)', 'Unless you use an <b>Organization Folder</b> (watches a whole Git organisation), you need a <b>webhook</b> or the trigger “Periodically if not otherwise run”.', 'do2'),
    box('Orphans and pull requests', '<b>Orphaned Item Strategy</b> (keep or delete) applies only during a full indexing. PR/MR builds need a branch source plugin (GitHub / GitLab / Bitbucket Branch Source) ⇒ <code>CHANGE_ID</code>. More in 2.4.', 'lam'))}` },

  { t: 'Step 2: what a branch scan does', body: two(
    cmp(['Scan 1', 'Branch', 'Runs'], [
      ['skipped', 'docs/huong-dan', '(no Jenkinsfile)'],
      ['<b class="xanh">JOB CREATED</b>', 'feature/dat-phong', 'Test, Lint, Smoke'],
      ['<b class="xanh">JOB CREATED</b>', 'main', 'Test, Smoke, Deploy'],
      ['<b class="xanh">JOB CREATED</b>', 'release/1.0', 'Test'],
    ], { fs: 16, kw: 0, hm: ['#404040', B, G] }) +
    `<div class="tcap">Scan 2: delete the feature branch, add a Jenkinsfile to docs</div>` + cmp(['Scan 2', 'Branch', 'Runs'], [
      ['<b class="xanh">JOB CREATED</b>', 'docs/huong-dan', 'Test'],
      ['kept', 'main', 'Test, Smoke, Deploy'],
      ['kept', 'release/1.0', 'Test'],
      ['<b class="do">ORPHANED</b>', 'feature/dat-phong', 'Orphaned Item Strategy: keep / delete'],
    ], { fs: 16, kw: 0, hm: ['#404040', B, G] }) +
    `<p class="nho" style="margin:0"><code>03-quet-nhanh.mjs</code>: SIMULATED scan, REAL temp Git repo; BRANCH_NAME = branch; translated.</p>`,
    box('release/1.0 runs only Test', 'Its Jenkinsfile is <b>older</b> — no Deploy stage in it. Each job reads <b>its own branch’s</b> file.', 'xanh') +
    box('feature/dat-phong lists no Deploy — why?', 'The <b>simulation</b> ASSUMES Deploy is wrapped in <code>when { branch \'main\' }</code>; the generated files do not contain that line. On real Jenkins a file without <code>when</code> runs Deploy on <b>every</b> branch.', 'do2') +
    box('What it ignores', 'Pull requests, webhooks, retention periods; finds stage names by text pattern, not Groovy.', 'lam'), 'r64') },

  { t: 'Step 3: Multibranch on your lab Jenkins', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  options {
    disableConcurrentBuilds()
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Deploy (gia)') {
      when { branch 'main' }
      steps {
        echo "chi chay o nhanh \${env.BRANCH_NAME}"
      }
    }
  }
}`, { fs: 12, hl: [18, 20] }),
    sh(`$ cd labflow
$ git switch -c thu-multibranch
# paste the content above into Jenkinsfile, then:
$ git add Jenkinsfile
$ git commit -m "ci: them stage Deploy gia chi cho main"
$ git push -u origin thu-multibranch`, { title: 'reference — not run (no Jenkins)', fs: 12.5 }) +
    box('In Jenkins', 'New Item <b>labflow-nhanh</b> → Multibranch Pipeline → Git source, credential <code>gitlab-labflow-read</code> → “by Jenkinsfile”, Script Path Jenkinsfile → Save.', 'lam') +
    box('You should see', 'Jobs for <b>main</b> and <b>thu-multibranch</b>; in thu-multibranch “Deploy (gia)” (fake deploy) is <b>skipped</b>. main keeps the old file until you merge. New branch ⇒ <b>Scan Multibranch Pipeline Now</b> (no webhook to localhost).', 'xanh'), 'r46') },

  { t: 'Branch names are attacker input', to: true, body: `
${jf(`// WRONG: Groovy pastes the branch name into shell code, and the shell runs it
sh "echo \${env.BRANCH_NAME}"
// RIGHT: the shell receives the environment variable as plain data
sh 'echo "$BRANCH_NAME"'`, { fs: 19, hl: [2, 4] })}
${three(box('Why the echo step was safe', '<code>echo "…\${env.BRANCH_NAME}"</code> in step 3 is a <b>Jenkins step</b>: the string is printed, it never goes through a shell.', 'lam'),
    box('Why sh is not', 'The branch name is chosen by <b>whoever pushes</b>, and Git accepts names such as <code>x;$(id)</code>. Interpolating it into an sh command = <b>command injection</b>.', 'do2'),
    box('The rule', 'In <code>sh</code>, single quotes so Groovy leaves the text alone; the shell reads the variable inside double quotes. Secrets too (4.3).', 'xanh'))}` },

  { t: 'The attacker’s view: CI files are code', body: two(
    folderFig() +
    box('PyPI blog, 11 December 2024', 'Attackers hijacked the <b>Ultralytics</b> GitHub Actions workflow, then reached its PyPI token: 8.3.41, 8.3.42, 8.3.45, 8.3.46 affected. Not a PyPI flaw — <b>CI files are attack surface</b>.', 'do2'),
    `<div class="tcap">Whoever can push a branch can write any command — multibranch runs it, with that folder’s credentials. Defences:</div>
<ul style="font-size:18.5px;line-height:1.35;gap:5px">
<li>Prod credentials on a <b>separate deploy job</b>, in a folder that is not a parent of the Multibranch</li>
<li>Its Jenkinsfile where branch pushers <b>cannot edit</b> it (separate repo, few writers)</li>
<li>Restrict who can <b>trigger</b> it, incl. <code>build job:</code> (builds run as the system identity by default ⇒ e.g. Authorize Project)</li>
<li>Test permissions on a <b>dummy</b> echo job, never the prod job; “No item named … found” may mean <b>refused</b> — compare with an allowed caller</li>
<li>Protect main, review CI files; check fork-PR trust settings</li>
<li><code>when { branch 'main' }</code> is <b>not a fence</b> — the author can delete it</li>
</ul>`, 'r64') },

  { t: 'Inheriting a system of freestyle jobs', body: `
<p style="margin:0">Do <b>not</b> rewrite everything over one weekend — the old jobs do real work, including things nobody remembers. Job by job:</p>
${flowM([
    { t: '1 · Inventory', i: 'list', mau: B, l: ['+ back up: type, callers,', 'machines touched, last run'] },
    { t: '2 · Safe first', i: 'shield', mau: G, l: ['test and lint first;', 'production deploy last'] },
    { t: '3 · Into the repo', i: 'file', mau: O, l: ['shell box ⇒ ci/*.sh with', 'set -euxo pipefail'] },
    { t: '4 · Jenkinsfile', i: 'git', mau: P, l: ['calls the same script:', 'label, schedule, params, post'] },
    { t: '5 · Side by side', i: 'layers', mau: N, l: ['new job: NO deploy, cron,', 'downstream, notifications'] },
    { t: '6 · Switch', i: 'check', mau: G, l: ['disable the old job —', 'do not delete it yet'] },
  ], { h: 120, fs: 15.5, sfs: 12.5, gap: 20 })}
${two(box('Step 3 — do not skip the flags line', 'An Execute shell box runs with <b>-xe</b>; a separate script it calls does <b>not inherit</b> it (0.9). Copy commands as they are ⇒ npm test fails, packaging still runs, build <b>GREEN</b>.', 'do2'),
    sql(`#!/usr/bin/env bash
set -euxo pipefail`, { lang: 'bash', fs: 18 }) + box('Step 5 = characterization', 'Record what it does before you change it (Legacy Code 3.1). Rolling back = enabling the old job again.', 'lam'))}` },

  { t: '07-co-script.sh: the missing flags line', body: two(
    sh(`== shell box (sh -xe) calls ./ci/thieu-co.sh ==
+ ./ci/thieu-co.sh
npm test: 1 test hong
tar: van dong goi
exit code the job receives: 0`, { title: 'without the flags (thieu-co = flags missing)', fs: 14, hl: [4, 5] }) +
    sh(`== shell box (sh -xe) calls ./ci/du-co.sh ==
+ ./ci/du-co.sh
+ npm ci
+ npm test
npm test: 1 test hong
exit code the job receives: 1`, { title: 'with set -euxo pipefail (du-co = flags present)', fs: 14, hl: [6] }) +
    `<p class="nho" style="margin:0">Real output, headings translated. A fake <code>npm</code> always fails on <code>npm test</code> (“1 test hong” = 1 test failed); “tar: van dong goi” = tar: still packaging.</p>`,
    `<div class="tcap">Three things to remember</div>` +
    steps(['Call it as <code>./ci/test.sh</code> (execute permission) or <code>bash ci/test.sh</code>. With <code>sh ci/test.sh</code> the shebang is ignored, and sh may not know pipefail',
      'Stricter than the old <b>-xe</b> (no pipefail, no -u): <code>failing | tee log.txt</code> was green, now red; an unset variable now stops. Colour changed? Read the log, decide on purpose, write it in the MR — do not drop the flags',
      'Before trusting it, <b>break a test</b> on a trial branch and see the job go red (-x prints commands: mind secrets)'])) },

  { t: 'Translate box by box — and keep the old behaviour', body: two(
    cmp(['Freestyle box', 'Declarative Jenkinsfile'], [
      ['Restrict where this project can be run', '<code>agent { label \'…\' }</code>'],
      ['Build periodically / Poll SCM', '<code>triggers { cron(\'…\') }</code> / <code>pollSCM(\'…\')</code>'],
      ['This project is parameterized', '<code>parameters { string(…) }</code>'],
      ['Execute shell', '<code>sh \'…\'</code>'],
      ['Archive the artifacts', '<code>post { … archiveArtifacts }</code>'],
      ['Publish JUnit test result report', '<code>post { always { junit \'…\' } }</code>'],
      ['Build other projects', '<code>post { success { build job: \'…\', wait: false } }</code>'],
      ['Discard old builds', '<code>options { buildDiscarder(…) }</code>'],
      ['“Execute concurrent builds…” unticked', '<code>options { disableConcurrentBuilds() }</code>'],
    ], { fs: 14.5, kw: 0, hm: ['#404040', G] }),
    box('Why wait: false', 'By default <code>build</code> waits for the downstream job, its failure fails yours, and in a stage with an agent you <b>hold an executor</b> while waiting. Freestyle triggers and moves on — <code>wait: false</code> keeps that.', 'lam') +
    box('Trap — the old job ran one at a time', 'A freestyle job does not run two builds of itself at once; a Pipeline job <b>allows overlap</b>. Forget <code>disableConcurrentBuilds()</code> and two deploys can race. cuongthai.com, <b>3 July 2026</b> (another tool): two push-triggered deploys raced, the feed returned <b>500</b> — schema behind the new image.', 'do2'), 'r64') },

  { t: 'Step 4: config.xml → a draft Jenkinsfile', body: two(
    sh(`pipeline {
  agent { label 'linux' }
  options {
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }
  parameters {
    string(name: 'MOI_TRUONG', defaultValue: 'staging')
  }
  triggers {
    cron('H 2 * * *')
  }
  stages {
    stage('Build') {
      steps {
        sh '''`, { title: 'node 05-nhap-jenkinsfile.mjs config-cu.xml — real output (1/2)', fs: 12.5, hl: [4, 8, 11] }),
    sh(`          cd $WORKSPACE
          npm ci
          npm test
          tar czf labflow-$BUILD_NUMBER.tgz src package.json
        '''
      }
    }
  }
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
      build job: 'labflow-smoke-staging', wait: false
    }
  }
}
NOT CONVERTED (a person must do it): com.example.chat.ChatNotifier`, { title: '(2/2) — last line translated', fs: 12.5, hl: [12, 16] })) +
    two(box('Input: config-cu.xml', 'Hand-written freestyle job (not an export): LogRotator 10, parameter MOI_TRUONG, label linux, timer <code>H 2 * * *</code>, one shell box, archiver, BuildTrigger + an <b>invented</b> ChatNotifier plugin.', 'lam'),
      box('A draft Jenkins has not checked', 'Chat notification <b>missing</b>; <b>MOI_TRUONG</b> (target environment) declared but unused — dead, or read elsewhere? Comment out cron + <code>build job:</code> side by side.', 'do2')) },

  { t: 'The registration trap — and what ShellCheck says', body: two(
    box('Declared ≠ registered', '<code>parameters</code>, <code>triggers</code>, <code>options</code> reach the job configuration only once <b>a run has read the Jenkinsfile</b>. Before: no cron, no “Build with Parameters”.', 'do2') +
    `<ul style="font-size:18.5px;line-height:1.35;gap:5px;margin:0">
<li><b>Check 1</b> (step 5, triggers commented out): run by hand once, check <b>parameters + options</b> only</li>
<li><b>Check 2</b> (step 6): disable the old job, uncomment triggers, run once more (real side effects!), then check the <b>cron</b>. Skip it ⇒ that night <b>nothing may run</b></li>
</ul>` +
    jf(`  // off while running side by side
  // triggers {
  //   cron('H 2 * * *')
  // }`, { fs: 13 }),
    sh(`$ shellcheck buoc-cu.sh
In buoc-cu.sh line 2:
cd $WORKSPACE
^-----------^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.
Did you mean:
cd "$WORKSPACE" || exit
In buoc-cu.sh line 5:
tar czf labflow-$BUILD_NUMBER.tgz src package.json
                ^-----------^ SC2086 (info): Double quote to prevent globbing and word splitting.
Did you mean:
tar czf labflow-"$BUILD_NUMBER".tgz src package.json
exit code: 1`, { title: 'ShellCheck 0.11.0 · real output (links trimmed; last line translated)', fs: 10.5, hl: [4] }) +
    box('SC2164 matters', 'If <code>cd</code> fails, the rest runs in the wrong directory; outside the box, -e is gone ⇒ add <code>set -euxo pipefail</code>, quote variables. The Migration Assistant plugin is “best effort”: saves typing, not reading.', 'lam'), 'r46') },

  { t: 'Splitting one shell box into several sh steps', body: `
${sh(`sh -e -c 'cd web; export APP_ENV=staging; echo "o dau: \${PWD#"$1"}  APP_ENV=$APP_ENV"' _ "$goc"
sh -e -c 'cd web; export APP_ENV=staging'
sh -e -c 'echo "o dau: \${PWD#"$1"}  APP_ENV=\${APP_ENV:-<mat>}"' _ "$goc"`, { title: 'core of 04-tach-buoc.sh — a real shell: one process, then two separate sh processes', fs: 13 })}
${two(sh(`== One Execute shell box (one process) ==
o dau: /web  APP_ENV=staging
== Split into two sh steps (two processes) ==
o dau:   APP_ENV=<mat>`, { title: 'real output · o dau = where am I · <mat> = lost', fs: 13.5, hl: [4] }) +
    box('Each sh step is a new shell', '<code>cd</code> and <code>export</code> do <b>not</b> survive into the next step. Simplest: keep it all in one <code>sh \'\'\'…\'\'\'</code>.', 'do2'),
    jf(`pipeline {
  agent { label 'linux' }
  environment { APP_ENV = 'staging' }          // pipeline (or stage) level: replaces export
  stages { stage('Build') { steps {
    dir('web') { sh 'npm test' }               // a step inside steps: replaces cd web
    withEnv(['DEBUG=1']) { sh './ci/smoke.sh' }  // variable lives only inside this block
  } } }
}`, { fs: 10.5, hl: [3, 5, 6] }) +
    layers([
      { t: 'dir(\'web\') { … }', s: 'a step inside steps — replaces cd', i: 'folder', mau: B },
      { t: 'environment { … }', s: 'pipeline / stage level — inside steps = syntax error', i: 'list', mau: O },
      { t: 'withEnv([…]) { … }', s: 'a variable for only a few steps (more: 2.2)', i: 'tag', mau: G },
    ], { kw: 0 }), 'r46')}` },

  { t: 'Let Jenkins check the syntax — and what if…', body: two(
    sh(`curl -sS -X POST --user "$JENKINS_USER:$JENKINS_TOKEN" \\
  -F "jenkinsfile=<Jenkinsfile.nhap" \\
  http://localhost:8080/pipeline-model-converter/validate`, { title: 'reference — not run (no Jenkins) · needs your own API token', fs: 13 }) +
    box('You should see', 'Either “valid”, or a list of errors with line numbers. Only <b>declarative syntax</b> — it does not know whether credentials, labels or downstream jobs exist. Done when no syntax errors remain.', 'xanh') +
    box('Two UI generators', '<b>Snippet Generator</b> (<code>/pipeline-syntax</code>): a form ⇒ one step · <b>Declarative Directive Generator</b> (<code>/directive-generator</code>): a form ⇒ one block.', 'lam'),
    cmp(['What if…', 'Then'], [
      ['the customer forbids touching old jobs?', 'still ask: back up config.xml + enable configuration history; build the new job beside it'],
      ['a syntax error on one branch?', 'that branch fails; others keep using their own files'],
      ['a branch is renamed?', 'multibranch: a new branch + an orphan; build numbers restart, old history stays on the old job'],
      ['you want to try without committing?', '<b>Replay</b> (5.4) — then put the working fix into Git'],
      ['it is a one-off chore?', 'freestyle can do it; touches prod or lives longer than a week ⇒ Git'],
    ], { fs: 16, kw: 0, hm: ['#404040', B] })) },

  { t: 'cuongthai.com — and how companies do it', body: two(
    box('Does cuongthai.com need a Jenkinsfile? Not yet.', 'One VPS, Docker Compose; GitHub Actions does lint + typecheck; deploy = <code>deploy-nha.sh</code> run by hand. The main idea already applies: deploy logic is a <b>written script</b>, not the memory of whoever clicks.', 'lam') +
    box('23 September 2026', 'The script pushed <b>HEAD at push time</b> instead of the deployed commit ⇒ <b>26 undeployed commits</b> reached GitHub. Fix: pin the commit SHA at the very start. Clear because the fault sat in <b>readable text</b>.', 'do2') +
    box('Worth a full pipeline when', 'several people release, approvals are needed, you need a record of <b>who deployed what</b>.', 'xanh'),
    `<div class="tcap">How companies do it</div>` +
    steps(['Jenkinsfile in the app repo; changes via MR with a <b>named approver</b>',
      'Many branches ⇒ Multibranch Pipelines or Organization Folders, not hand-made jobs',
      'UI job editing limited to a few; repetitive jobs generated from code (Job DSL, JCasC)',
      'Freestyle migrated gradually by risk, one ticket each, with a rollback plan',
      'Intern task “move this test job to a Jenkinsfile” — hand it in with an <b>old-vs-new behaviour table</b>'])) },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Sample answer', 'Common mistake'], [
    ['Intern', 'Freestyle vs Pipeline?', 'Freestyle: UI boxes stored on the controller. Pipeline: code, usually a Jenkinsfile in Git — review, history, parallel, approval. In Git for sure? No: “Pipeline script”.', 'freestyle “cannot do the work”'],
    ['Intern', 'What is a Multibranch Pipeline?', 'Scans a repo, a child job per branch with a Jenkinsfile, each runs its own file. New branch, no job? path, rescan (webhook/periodic), credential, filters, scan log.', 'Jenkins instantly knows every branch'],
    ['1–2 yrs', 'Migrate 40 freestyle jobs?', 'Back up, inventory, order by risk, scripts with set -euxo pipefail, Jenkinsfiles, side by side with side effects off, switch + disable; shared library for common parts.', 'convert all at once with a tool'],
    ['3+ yrs', 'Security risk of pipeline as code?', 'Who edits the Jenkinsfile runs commands with the job’s permissions; folders separate teams, not branches ⇒ prod creds on a separate deploy job / folder / repo, restricted trigger. <code>when</code> is not enough.', '“Jenkins masks passwords, so it is safe”'],
  ], { fs: 18.5, kw: 80, hm: ['#404040', O, G, R] }) },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>Freestyle lives in UI boxes on the controller — a Save is live at once, <b>no review gap</b></li>
<li>“Pipeline script” is still on the controller; only <b>“from SCM”</b> is pipeline as code</li>
<li>Multibranch: a child job per branch with a Jenkinsfile; rescans need a webhook or a period</li>
<li>Branch names and Jenkinsfiles are <b>attacker input</b>: single-quoted sh, prod creds outside the Multibranch folder</li>
<li>Migrate job by job: scripts with <b>set -euxo pipefail</b>, side by side with side effects off, disable — don’t delete</li>
<li>Declared ≠ registered: triggers and parameters appear only <b>after a run</b> read the file</li>
</ul>
${two(box('Practice (15–20 min)', 'Make the gate print “downloads a script and runs it” · delete release/1.0 ⇒ ORPHANED · <code>concurrentBuild</code> true ⇒ <code>disableConcurrentBuilds()</code> disappears · build labflow-nhanh in the lab.', ''),
    box('Next', '<b>Chapter 2 — 2.1: pipeline, agent, stages, steps — the skeleton</b>.', 'lam'))}` },
]);
