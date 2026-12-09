/**
 * jgc-02-5 — Jenkins & GitLab CI · Chapter 2 · Lesson 2.5 "post conditions, test reports and artifacts" (slide EN, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s02-*.mjs › jgc-2-5-post (bản EN: slide-jgc/src/jgc-2-5-post.txt).
 * Mã/lệnh chép nguyên từ bài. Output TIẾNG VIỆT của 01-bao-cao / 02-post / 03-bao-cao-cu / 04-artifact / 05-ba-nen ⇒ vẽ lại
 * thành bảng/hình tiếng Anh, đúng từng số ("Vietnamese output translated"). Lệnh cần Jenkins ⇒ "not run"/"reference".
 */
import { lamDeck, jf, yml, sh, two, three, box, c, ic, icards, cmp, layers, flow, steps, vsd, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-02-5', code: 'JGC 2.5', title: 'post conditions, test reports and artifacts', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', Y = '#c9a227';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cols = (a, b, fr) => `<div class="hai" style="grid-template-columns:${fr};gap:14px"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const ok = '<span class="xanh">SUCCESS</span>', un = '<span style="color:#8a6a00;font-weight:700">UNSTABLE</span>', fa = '<span class="do">FAILURE</span>';

/* Mã thoát và tệp XML đi hai đường riêng. */
const twoPaths = () => {
  const W = 1110, H = 150;
  const bx = (x, y, w, t, s, m) => `<rect x="${x}" y="${y}" width="${w}" height="56" rx="10" fill="${hx(m)}12" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 24}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${t}</text><text x="${x + w / 2}" y="${y + 45}" text-anchor="middle" font-size="14" fill="#444">${s}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('tp')}</defs>`;
  s += bx(0, 46, 260, 'ci/test-bao-cao.sh', 'a test fails', O);
  s += `<path d="M262,64 C330,64 340,28 420,28" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#tp)"/><path d="M262,92 C330,92 340,122 420,122" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#tp)"/>`;
  s += bx(424, 0, 300, 'exit code 1', 'tells Jenkins: the step FAILED', R) + bx(424, 94, 300, 'bao-cao/junit.xml', 'still written: name + &lt;failure&gt;', B);
  s += `<path d="M726,28 H800" stroke="${N}" stroke-width="2.4" marker-end="url(#tp)"/><path d="M726,122 H800" stroke="${N}" stroke-width="2.4" marker-end="url(#tp)"/>`;
  s += bx(804, 0, 306, 'sh step', 'red build', R) + bx(804, 94, 306, 'junit step', 'says WHAT failed', G);
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.5' }, [
  { cover: true, t: 'post, test reports, artifacts', sub: 'A red build must still leave evidence:<br>what gets recorded, what is kept, what is cleaned.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Know whether <b>clean-up still runs</b> after a stage fails</li>
<li>Make Jenkins show the <b>name of the failing test</b>, not hundreds of log lines</li>
<li>Know where <b>built files</b> go, and <b>when to clean</b> the workspace</li>
<li>Write a post block with <b>junit, archiveArtifacts</b> and clean-up in the right order</li>
</ul>
${box('First week of the internship', 'Mentor: “which test failed?”. You scroll the Console Output from the top, for ten minutes. A well-written pipeline answers on the build page: <b>test name, error message, a package to download</b>.', 'lam')}
${box('Already covered in GitHub Actions 5.4, Testing 9.2', 'Artifacts and machine-readable test reports. Here: the Jenkins way — post, junit, archiveArtifacts, a workspace that does not disappear by itself. Folder <code>jgc-lab/b25</code> with a <code>ci</code> subfolder.', '')}` },

  { t: 'The taxi returns to the depot', body: `
${box('However a trip ends, the driver has chores', 'Every trip goes into the logbook. A trip with an incident gets phoned in. A smooth trip hands in the receipt. Finally everyone cleans the car for the next passenger. <b>The post block is that list of end-of-trip chores.</b>', 'lam')}
${flow([
    { t: '1 · steps run', s: 'a failing step skips the rest', mau: B },
    { t: '2 · stage post', s: 'right after, on the stage’s agent', mau: O },
    { t: '3 · next stage', s: 'runs or skipped by the result', mau: P },
    { t: '4 · pipeline post', s: 'notify, summarise, clean', mau: G },
  ], { h: 130, fs: 19 })}
${icards([
    ['layers', 'Two places', 'post may appear directly in <b>pipeline</b> and inside <b>each stage</b>. Optional — but real pipelines almost always have it.', B],
    ['file', 'Stage post', 'A good place to read test reports: it runs on the stage’s own agent, right after its steps.', O],
  ], 2)}` },

  { t: 'Four ways a build can end', body: `
${icards([
    ['check', 'SUCCESS (green)', 'Everything passed.', G],
    ['warn', 'UNSTABLE (yellow)', 'The pipeline ran but something is worrying — usually failing tests.', Y],
    ['x', 'FAILURE (red)', 'A step failed.', R],
    ['clock', 'ABORTED', 'Someone pressed stop, or the run was stopped midway — e.g. by a timeout.', '#777'],
  ], 2)}
${box('Each block inside post is a condition', '“Only do this when…”. The Pipeline Syntax page states that condition blocks run in a <b>fixed order</b> (next slide) — <b>not in the order you write them</b> in the file.', 'do2')}` },

  { t: 'Ten conditions, in their real order', body: two(
    cmp(['#', 'Condition', 'Runs when'], [
      ['1', '<b>always</b>', 'Whatever the result.'],
      ['2', 'changed', 'The result differs from the previous run.'],
      ['3', 'fixed', 'Green now, the previous one red or yellow.'],
      ['4', 'regression', 'Red, yellow or aborted now; the previous one green.'],
      ['5', 'aborted', 'This run was aborted.'],
      ['6', 'failure', 'This run is red.'],
      ['7', 'success', 'This run is green.'],
      ['8', 'unstable', 'This run is yellow.'],
      ['9', 'unsuccessful', 'Any result other than green.'],
      ['10', '<b>cleanup</b>', 'After every other condition, whatever the result.'],
    ], { fs: 16.5, kw: 40, hm: ['#404040', B, O] }),
    box('Mix-up 1', 'Both always and cleanup “always run” — but <b>always runs first</b> and <b>cleanup runs last</b>.', 'lam') +
    box('Mix-up 2', 'Because always comes first, if a step inside it makes the result <b>worse</b>, the later conditions are judged on the new result.', 'do2'), 'r64') },

  { t: 'A stage’s post also sees the build result', body: `
${flow([
    { t: 'Test stage', s: 'one test fails, wrapped ⇒ build yellow', mau: Y },
    { t: 'Packaging: steps', s: 'still run, pass — package built', mau: G },
    { t: 'post { success }', s: 'green stage + yellow build ⇒ SKIPPED', mau: R },
    { t: 'Pipeline cleanup', s: 'workspace deleted — package gone', mau: '#777' },
  ], { h: 160, fs: 17 })}
<p class="cap" style="margin:0">If the archive step sat in post { success } of the packaging stage: no error message at all.</p>
${two(box('Judged on the worse of the two', 'Jenkins combines the stage’s result with the build’s current result. A stage’s <code>success</code> does <b>not</b> run once an earlier stage made the build yellow, even when every step of this stage passed.', 'lam'),
      box('So the lesson puts archiveArtifacts in steps', 'Right after the packaging command: command fails ⇒ archive skipped; command passes ⇒ package kept, green or yellow. From the Declarative plugin source (issue #1421) — not run on a Jenkins.', 'xanh'))}` },

  { t: 'Record, react, then clean', body: `
${icards([
    ['file', '1 · Record the evidence — always', 'Read test reports, keep logs. This can turn the result from green to yellow.', B],
    ['bell', '2 · React — fixed, regression, failure, success, unstable', 'Tell whoever needs to know; do what fits only one particular result.', O],
    ['trash', '3 · Clean — cleanup', 'Delete only after everything needed has been collected.', G],
  ], 3)}
${vsd(jf(`post {
  always {
    deleteDir()
  }
  success { … }
}`, { fs: 15 }) + '<p style="margin:6px 0 0;font-size:19px">always runs before success, failure and the rest: a later condition that saves files or reads logs finds <b>nothing</b>.</p>',
      jf(`post {
  cleanup {
    deleteDir()
  }
}`, { fs: 15 }) + '<p style="margin:6px 0 0;font-size:19px">Put deletion in cleanup, which exists for exactly that.</p>', '✗ Trap: cleaning the workspace in always', '✓ Clean in cleanup')}
<p class="cap" style="margin:0">Illustrative fragments of the lesson’s rule — the lesson’s own Jenkinsfile follows.</p>` },

  { t: 'Step 1: a JUnit report from Node tests', body: two(
    jf(`#!/usr/bin/env bash
# Run the tests and also write a JUnit report to bao-cao/junit.xml
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf bao-cao            # the PREVIOUS run's report must not survive
mkdir -p bao-cao          # Node does not create the destination folder

node --test \\
  --test-reporter=dot   --test-reporter-destination=stdout \\
  --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml \\
  test/*.test.mjs`, { fs: 13.5, lang: 'bash', hl: [6, 7, 10, 11] }) + `<p class="cap" style="margin:0"><b>ci/test-bao-cao.sh</b> (“test with report”; bao-cao = report).</p>`,
    icards([
      ['file', 'JUnit XML', 'An XML file per test: name, duration, pass or fail and why. Named after Java’s JUnit; Node’s built-in test runner has a <b>junit</b> reporter.', B],
      ['list', 'Two reporters, two destinations', 'Paired in the order written: <b>dot</b> prints dots for people, <b>junit</b> writes a file for machines.', O],
      ['warn', 'mkdir -p is not redundant', 'Without the folder Node 26.8.1 stopped with <b>ENOENT</b> while writing this lesson. <code>rm -rf</code> at the top: step 3.', R],
    ], 1), 'r64') },

  { t: 'Packaging, and a deliberately failing test', body: `
${jf(`#!/usr/bin/env bash
# Package the runnable code into dist/, named with the build number
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist
ten="labflow-\${BUILD_NUMBER:-local}.tgz"
tar -czf "dist/$ten" package.json src
echo "da dong goi dist/$ten"`, { fs: 12.5, lang: 'bash', hl: [8] })}
<p class="cap" style="margin:0"><b>ci/dong-goi.sh</b> (“package”; “da dong goi” = packaged), used later.</p>
${jf(`// Add a deliberately FAILING test. Usage: node them-test-hong.mjs <labflow-folder>
import fs from 'node:fs';
import path from 'node:path';

fs.writeFileSync(path.join(process.argv[2], 'test/ten-phong.test.mjs'),
  \`import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('tên phòng viết thường vẫn là một phòng', () => {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'a1', tu: 8, den: 10 }), true);
});
\`);`, { fs: 12, lang: 'javascript', hl: [10] })}
<p class="cap" style="margin:0"><b>them-test-hong.mjs</b> — adds the test “a lower-case room name is still the same room”, which the current code does not do. <b>01-bao-cao.sh</b> then runs both cases on a temporary copy, never the real repo.</p>` },

  { t: 'Step 1 output: exit code and XML', body: `
${cmp(['./01-bao-cao.sh', 'exit', 'testcases in bao-cao/junit.xml', 'summary'], [
    ['1 · all tests pass', '<span class="xanh">0</span>', '“two bookings overlapping in time clash” · “back-to-back bookings do not clash”', 'tests 2 · pass 2 · fail 0'],
    ['2 · add one failing test', '<span class="do">1</span>', 'the same two + “a lower-case room name is still the same room” with <code>&lt;failure type="testCodeFailure" message="Expected values to be strictly equal: … false</code>', 'tests 3 · pass 2 · <b class="do">fail 1</b>'],
  ], { fs: 16, kw: 200, hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">Real run, macOS arm64, Node 26.8.1 · test names and labels ${TR}; times differ per run; Node 22 may write slightly different attributes.</p>
${twoPaths()}
${box('Two facts travel separately', 'The failing test makes the script exit 1, and the XML is <b>still written</b>. The exit code tells Jenkins the step failed; the XML tells <b>what</b> failed.', 'lam')}` },

  { t: 'The lesson’s Jenkinsfile (1/2): stages', body: `
${cols(jf(`pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Test') {
      steps {
        sh './ci/test-bao-cao.sh'
      }`, { fs: 11.5, hl: [4] }),
    jf(`      post {
        always {
          junit 'bao-cao/*.xml'
        }
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        archiveArtifacts artifacts: 'dist/*.tgz', fingerprint: true
      }
    }
  }`, { fs: 11.5, hl: [1, 2, 3, 10] }), '56fr 44fr')}
<p class="cap" style="margin:0">Lines 1–15 | 16–28 of b25/Jenkinsfile. Dong goi = package. Not run (no Jenkins).</p>
${two(box('Why junit sits in post { always }', 'As a step after sh inside steps: exactly when a test fails, sh has already stopped the stage and junit is <b>never called</b> — no report when you need it most.', 'do2'),
      box('Why archiveArtifacts sits in steps', 'Right after the packaging command: kept whether the build is green or yellow at that point (previous slides).', 'xanh'))}` },

  { t: 'The lesson’s Jenkinsfile (2/2): post', body: two(
    jf(`  post {
    cleanup {
      deleteDir()
    }
    unstable {
      echo 'Vang: co test hong, mo tab Test Result'
    }
    failure {
      echo 'Do: mo Console Output, tim dong loi DAU TIEN'
    }
    fixed {
      echo 'Da xanh tro lai'
    }
    regression {
      echo 'Vua hong: luot truoc con xanh'
    }
    always {
      echo "Ket qua: \${currentBuild.currentResult}"
    }
  }
}`, { fs: 13, hl: [2, 17] }) + `<p class="cap" style="margin:0">Not run (no Jenkins). Vang = yellow, Do = red, “Da xanh tro lai” = green again, “Vua hong” = just broke, “Ket qua” = result.</p>`,
    layers([
      { t: '1 · always', s: 'prints the result', i: 'file', mau: B },
      { t: '2 · fixed / regression', s: 'did the state change?', i: 'sync', mau: P },
      { t: '3 · failure / unstable', s: 'this run’s colour', i: 'flag', mau: R },
      { t: '4 · cleanup', s: 'deleteDir()', i: 'trash', mau: G },
    ], { kw: 0 }) +
    `<p class="cap" style="margin:0">Written in the file as cleanup → unstable → failure → fixed → regression → always; they <b>run</b> in the order above.</p>` +
    box('Install keeps npm ci', 'labflow already uses it. buildDiscarder (lesson 2.2) keeps 20 logs but artifacts of only 5 builds.', 'lam'), 'hai') },

  { t: 'junit: red versus yellow', body: `
${cmp(['What happens', 'What junit does by default', 'Option that changes it'], [
    ['The report has at least one failed test', 'Marks <b>UNSTABLE</b>', '<code>skipMarkingBuildUnstable: true</code>'],
    ['No report file, or an empty report', '<b>Fails</b> the build', '<code>allowEmptyResults: true</code>'],
    ['All tests pass', 'Leaves the result alone', ''],
  ], { fs: 18, kw: 380, hm: ['#404040', B, O] })}
${flow([
    { t: 'sh', s: 'non-zero exit ⇒ FAILURE', mau: R },
    { t: 'junit', s: 'failures in the XML ⇒ UNSTABLE', mau: Y },
    { t: 'Build result', s: 'only gets worse: red never goes back to yellow', mau: '#404040' },
  ], { h: 104, fs: 18 })}
${box('Why many people see red, not yellow', 'Two things grade the build. With the Jenkinsfile above a failing test gives a <b>red</b> build: sh turned it red before junit could make it yellow.', 'lam')}` },

  { t: 'Choosing yellow on purpose', body: `
${jf(`        catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
          sh './ci/test-bao-cao.sh'
        }`, { fs: 14 })}
<p class="cap" style="margin:0"><b>Jenkinsfile.vang</b> (“yellow”): replaces the sh line of the Test stage — catch the error, then set the result you choose.</p>
${jf(`  options {
    skipStagesAfterUnstable()
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }`, { fs: 14, hl: [2] })}
<p class="cap" style="margin:0"><b>Jenkinsfile.vang-chan</b> (“yellow, blocking”): one line added — once yellow, skip the remaining stages. Neither snippet run (needs Jenkins).</p>
${vsd(`<p style="margin:0;font-size:19px">${c("sh './ci/test-bao-cao.sh || true'")} — also swallows errors that have nothing to do with tests.</p>`,
    `<p style="margin:0;font-size:19px">${c("catchError(buildResult: 'UNSTABLE', …)")} — only the wrapped block, with the result you name.</p>`, '✗ To get yellow', '✓ To get yellow')}` },

  { t: 'Step 2: three files, three scenarios', body: `
${cmp(['02-post.mjs', 'Jenkinsfile', 'Jenkinsfile.vang', 'Jenkinsfile.vang-chan'], [
    ['A · all tests pass, previous run red', `${ok} · package ✓<br>always → fixed → cleanup`, `${ok} · package ✓<br>always → fixed → cleanup`, `${ok} · package ✓<br>always → fixed → cleanup`],
    ['B · 1 test fails, previous run green', `${fa} · Dong goi skipped · no package<br>always → regression → failure → cleanup`, `${un} · Dong goi ran · <b class="do">package ✓</b><br>always → regression → unstable → cleanup`, `${un} · Dong goi skipped · no package<br>always → regression → unstable → cleanup`],
    ['C · script dies before a report exists', `${fa} · no package<br>always → regression → failure → cleanup`, `${fa} · no package<br>always → regression → failure → cleanup`, `${fa} · no package<br>always → regression → failure → cleanup`],
    ['Control: .vang, archive in post { success }, B', '', `${un} · Dong goi: SUCCESS · <b class="do">package NOT archived</b>`, ''],
  ], { fs: 14.5, kw: 230, hm: ['#404040', B, Y, P] })}
<p class="cap" style="margin:0">SIMULATION · ${TR}. Keeps: the order of the ten conditions, results only getting worse, junit’s two defaults, a stage’s post seeing the build result, catchError, skipStagesAfterUnstable. Ignores agents, checkout, errors of archiveArtifacts / deleteDir, aborts.</p>` },

  { t: 'Yellow is not “almost green”', body: `
${icards([
    ['sync', 'A', 'Previous run red, now green ⇒ <b>fixed</b> runs.', G],
    ['warn', 'B', 'Jenkinsfile: red. .vang: yellow, but Dong goi still runs — a package from code with a failing test, <b>archived</b>. .vang-chan: blocked.', Y],
    ['shield', 'C', 'No report ⇒ red in all three, even the “yellow” one: junit finds no file. That strict default protects you.', R],
    ['x', 'Control', 'Archive moved into the stage’s post { success }: the stage says SUCCESS, the package is <b>not</b> archived.', P],
  ], 2)}
${three(box('Carries on while yellow', 'A deploy stage that follows still ships the failing test. Choosing yellow ⇒ <code>skipStagesAfterUnstable()</code> or a <code>when</code> guard.', 'do2'),
    box('Never allowEmptyResults “to stop the red”', 'A test suite that runs nothing will be green too.', 'do2'),
    box('Notify only on change', '<b>fixed</b> and <b>regression</b> let email or chat fire only when the state changes (lesson 5.4).', 'lam'))}` },

  { t: 'Step 3: an old report posing as the new run', body: `
${cmp(['03-bao-cao-cu.sh', 'run', 'script exit', 'what bao-cao/ holds'], [
    ['A · old report not deleted', '1', '<span class="xanh">0</span>', '2 tests, 0 failed'],
    ['A · old report not deleted', '2', '<span class="do">1</span>', '<b class="do">2 tests, 0 failed — from run 1!</b>'],
    ['B · report deleted at the top of the script', '1', '<span class="xanh">0</span>', '2 tests, 0 failed'],
    ['B · report deleted at the top of the script', '2', '<span class="do">1</span>', '<span class="xanh">NO report ⇒ junit fails the build</span>'],
  ], { fs: 17, kw: 360, hm: ['#404040', '#404040', B, O] })}
<p class="cap" style="margin:0">Real Node and shell, no Jenkins; run 2 appends a syntax error to src/server.mjs, so the script dies <b>before</b> the tests · ${TR}.</p>
${two(box('The workspace survives between builds (1.1)', 'A test report is just another file in it. If someone swallows the exit code (like <code>|| true</code>), that stale file is all there is to grade.', 'do2'),
      box('Delete it right before testing', 'Do not rely on the report reader to spot old files — <code>rm -rf bao-cao</code> at the top of ci/test-bao-cao.sh.', 'xanh'))}` },

  { t: 'archiveArtifacts: keep what the build made', body: two(
    cmp(['Parameter', 'Meaning'], [
      ['artifacts', 'Pattern of files to keep, e.g. <code>dist/*.tgz</code>. Several patterns: comma-separated, relative to the workspace root.'],
      ['excludes', 'Pattern to leave out even if it matched above.'],
      ['allowEmptyArchive', 'By default matching no file <b>fails</b> the build; turned on, it only warns.'],
      ['fingerprint', 'Records a hash of the file content to trace which builds the file passed through.'],
    ], { fs: 16, kw: 170, hm: ['#404040', B] }) +
    box('Copied to the controller', 'Downloadable from the build page; normally kept as long as that build’s log.', 'lam') + `<p class="cap" style="margin:0">04-artifact.mjs: real package, simulated pattern matching; .env holds a FAKE secret · ${TR}; your counts and hashes may differ.</p>`,
    cmp(['pattern (workspace: 15 files)', 'Matches'], [
      ["<code>'dist/*.tgz'</code>", '<span class="xanh">1 file</span>'],
      ["<code>'*.tgz'</code>", '<span class="do">0 files ⇒ by default the step FAILS</span>'],
      ["<code>'**/*'</code>", '<span class="do">15 files — .env among them!</span>'],
    ], { fs: 16, kw: 250, hm: ['#404040', O] }) +
    sh(`package.json
src/
src/dat-phong.mjs
src/server.mjs`, { title: 'inside dist/labflow-41.tgz (real tar)', fs: 13 }) +
    cmp(['fingerprint (sha256)', ''], [
      ['original package', '<code>eac7ef894d785884</code>'],
      ['downloaded copy', '<code>eac7ef894d785884</code>'],
      ['one extra byte', '<code class="do">0a92ac8b92c4b942</code>'],
    ], { fs: 14.5, kw: 200, hm: ['#404040', '#404040'] }), 'hai') },

  { t: 'Three lessons, three ways to carry files', body: `
${icards([
    ['folder', '*.tgz misses dist/', 'It does not reach into subfolders, so it misses the package in dist/.', R],
    ['key', '**/* takes .env', 'Files in .gitignore are still archived: the step looks at the disk, not at Git.', O],
    ['search', 'Fingerprint = identity', 'Same content, same hash; one byte off, completely different — “which build made the package on staging?”.', G],
  ], 3)}
${cmp(['Way', 'For whom', 'How long it lives'], [
    ['stash / unstash (lesson 2.3)', 'Another stage of the same run', 'By default gone when the run ends'],
    ['archiveArtifacts', 'People who download and compare', 'Follows build history (buildDiscarder)'],
    ['Registry / package repository', 'Deployment systems, other projects (Docker registry, Nexus, Artifactory…)', 'The repository’s policy'],
  ], { fs: 17, kw: 300, hm: ['#404040', B, O] })}
${box('The controller disk is not a release repository', 'Every build adds another copy and the disk fills up (lesson 1.3). <code>artifactNumToKeepStr: \'5\'</code> keeps artifacts for fewer builds than logs.', 'do2')}` },

  { t: 'Cleaning the workspace at the end', body: two(
    cmp(['Way', 'Built in?', 'What it does'], [
      ['<code>deleteDir()</code>', 'A basic Pipeline step', 'Recursively deletes the current directory.'],
      ['<code>cleanWs()</code>', 'Workspace Cleanup plugin', 'Selective deletion by pattern and by build result.'],
      ['<code>git clean -fdx</code>', 'A Git command', 'Removes what Git does not track.'],
    ], { fs: 16, kw: 150, hm: ['#404040', B, O] }) +
    box('agent none?', 'The pipeline-level post then has <b>no workspace</b>: junit, archiveArtifacts, deleteDir placed there cannot work — move them into each stage’s post. Same idea as the shell’s <code>trap</code> (Linux 7.3).', 'do2'),
    jf(`post {
  cleanup {
    cleanWs(
      cleanWhenFailure: false,
      deleteDirs: true,
      patterns: [[pattern: 'node_modules/**', type: 'EXCLUDE']]
    )
  }
}`, { fs: 14.5, hl: [4, 6] }) + `<p class="cap" style="margin:0">Keep a failed build’s workspace to inspect; otherwise delete but spare node_modules. Not run (needs Jenkins + plugin).</p>` +
    box('Read the plugin page', 'With only an exclude pattern, <b>everything else is deleted</b>. Keeping node_modules keeps something old: npm ci removes it anyway — for speed, cache npm’s download store instead.', 'lam'), 'r46') },

  { t: 'The same work in GitLab CI', body: two(
    yml(`stages: [test, build]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test-bao-cao.sh
  after_script:
    - echo "job test ket thuc voi $CI_JOB_STATUS"
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml
    expire_in: 1 week

dong-goi:
  stage: build
  script:
    - ./ci/dong-goi.sh
  artifacts:
    paths:
      - dist/*.tgz
    expire_in: 2 weeks`, { fs: 11.5, hl: [14, 15, 16] }) + `<p class="cap" style="margin:0"><b>b25/.gitlab-ci.yml</b> (“ket thuc voi” = ended with).</p>`,
    cmp(['node 05-ba-nen.mjs', 'job green', 'job red'], [
      ['test (artifacts:when = always)', 'junit report bao-cao/junit.xml', 'junit report bao-cao/junit.xml'],
      ['dong-goi (when = on_success)', 'dist/*.tgz', '<span class="do">(nothing uploaded)</span>'],
    ], { fs: 16, kw: 200, hm: ['#404040', G, R] }) + `<p class="cap" style="margin:0">Top-level keys read: stages, default, test, dong-goi. Simulation, not a real GitLab Runner · ${TR}.</p>` +
    box('Reports always go up', 'Files listed in <code>artifacts:reports</code> are uploaded green or red; <code>paths</code> follow <code>when</code> (default on_success).', 'lam') +
    box('No real yellow in GitLab', 'Closest: a job allowed to fail (<code>allow_failure</code>). An error in after_script does not change the exit code. Artifacts passed to later stages: lesson 7.2.', ''), 'r46') },

  { t: 'And in GitHub Actions — side by side', body: two(
    yml(`name: ci-bao-cao
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test-bao-cao.sh
      - run: ./ci/dong-goi.sh
      - if: always()
        uses: actions/upload-artifact@v4
        with:
          name: bao-cao-test
          path: bao-cao/junit.xml
          retention-days: 7
      - uses: actions/upload-artifact@v4
        with:
          name: goi
          path: dist/*.tgz
          retention-days: 14`, { fs: 11.5, hl: [15] }) + `<p class="cap" style="margin:0"><b>b25/github-ci.yml</b> — comparison only. Real actionlint: <b>exit 0, no errors</b>; ShellCheck 0 warnings on four lesson scripts.</p>`,
    cmp(['Idea', 'Jenkins', 'GitLab CI', 'GitHub Actions'], [
      ['Even on failure', '<code>post { always }</code>', 'after_script, artifacts:when: always', '<code>if: always()</code>'],
      ['Test report', '<code>junit</code>', 'artifacts:reports:junit', 'No dedicated key; upload the file or use an action'],
      ['Failed test in XML ⇒ red?', 'Turns it <b>yellow</b> (UNSTABLE)', 'No; the script must exit non-zero', 'No; the step must exit non-zero'],
      ['Keep files', '<code>archiveArtifacts</code>', 'artifacts:paths + expire_in', 'upload-artifact + retention-days'],
    ], { fs: 14.5, kw: 120, hm: ['#404040', O, P, '#404040'] }) +
    box('Pin actions by SHA', 'Real projects should pin actions by SHA; tags are used here for readability. actionlint checks syntax and types — it does not run the workflow.', 'do2'), 'r37') },

  { t: 'Reading an unfamiliar build — and attackers', body: two(
    cmp(['Symptom', 'Check first'], [
      ['A test failed, no test result page', 'junit is in steps after the test command, not in post.'],
      ['Red at junit, yet tests pass', 'Wrong path pattern, or the script writes no file.'],
      ['Red at the archive step', 'The pattern matches no file (*.tgz vs dist/*.tgz).'],
      ['Green but far fewer tests', 'Tests skipped, or the test file pattern no longer matches.'],
      ['Yellow, packaging ran, no artifact', 'The archive step is in post { success }.'],
      ['Agent out of disk', 'Many branch workspaces never cleaned.'],
    ], { fs: 15.5, kw: 260, hm: ['#404040', B] }),
    icards([
      ['warn', 'Codecov, 2021', 'The Bash Uploader (sends coverage reports) was modified to send CI environment variables, secrets included, elsewhere; customers rotated all CI secrets.', R],
      ['shield', '“Just uploading a report”', 'No download-and-run in post — pinned, verifiable versions; a secret only to the step that needs it.', G],
      ['eye', 'Artifacts are widely readable', 'Whoever views the job can usually download them: narrow patterns, never <code>**/*</code>; test with fake data. Secret leaked? Change it first, then delete the artifact.', O],
    ], 1), 'r46') },

  { t: 'cuongthai.com, and at a company', body: two(
    box('cuongthai.com: done by hand today', 'No Jenkins: GitHub Actions runs lint and type checks; deploy is a script run by hand. The post-deploy <b>smoke test</b> is the “final check” (a core route 404 ⇒ deploy broken); disk clean-up is a weekly scheduled job. With one person and one VPS, the Docker image in the registry already <b>is</b> the artifact.', 'lam') +
    icards([
      ['fire', '18/08/2026', 'A deploy died midway: <b>no space left on device</b>. The build cache once grew to 7.6 GB on the disk holding PostgreSQL.', R],
    ], 1),
    icards([
      ['file', 'junit in every test stage', '<code>post { always { junit … } }</code>; the Jenkinsfile reviewed like code.', B],
      ['flag', 'One red/yellow policy', 'Red (simple, safe), or yellow + blocked deploy — not a habit per repository.', Y],
      ['box', 'Releases in a registry', 'Jenkins keeps only reports and a few recent artifacts.', G],
      ['trash', 'Clean-up by template', 'Shared library defaults, or single-use agents (chapter 3).', P],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: `
${cmp(['Level', 'Question → core answer', 'Common mistake'], [
    ['Intern', 'always vs cleanup? → both run whatever the result; always first, cleanup after every other condition. Record in always, delete in cleanup.', 'believing they run in file order'],
    ['Intern', 'UNSTABLE vs FAILURE? → a step failed vs finished with a problem (junit saw failed tests). Still red? sh exited non-zero first; results never go back.', 'suggesting <code>|| true</code> without the risk'],
    ['1–2 yrs', 'stash, archive, registry? → between stages of one run · for people to download and trace · for deployment and sharing. Not deploying from Jenkins artifacts: single point of failure, bloated disk, removed with history.', 'treating the workspace as storage'],
    ['3+ yrs', 'Post-build for 50 repos? → a versioned shared template: mandatory reports, one red/yellow policy, narrow patterns, retention, clean-up by default, notify on change. Empty suites: allowEmptyResults off, watch the test count.', 'talking only about tools, not policy'],
  ], { fs: 15.5, kw: 90, hm: ['#404040', O, R] })}
${box('Typical intern tasks', '“Add a test report to this job” · “the agent is out of disk, find which job never cleans” · “a test failed but the build still deployed, why”.', 'lam')}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>post at <b>stage and pipeline</b> level; fixed order — <b>always first, cleanup last</b>; a stage’s success skips once the build is yellow</li>
<li>Put <b>junit in post { always }</b> so a failing test still produces a report</li>
<li>A failing sh gives <b>red</b>; only junit gives <b>yellow</b> — and yellow carries on unless blocked</li>
<li>Delete old reports before testing; keep “<b>no report = failure</b>”</li>
<li><b>Narrow patterns</b> for archiveArtifacts; releases belong in a registry</li>
</ul>
${box('Next', '<b>2.6 — The Groovy underneath</b>: script blocks, the sandbox and script approval.', 'lam')}` },
]);
