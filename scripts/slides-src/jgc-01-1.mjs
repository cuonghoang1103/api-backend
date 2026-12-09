/**
 * jgc-01-1 — Jenkins & GitLab CI · Chapter 1 · Lesson 1.1 "If you took GitHub Actions: what maps, what does not"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-1-1) — bản chữ EN: slide-jgc/src/jgc-1-1-neu-da-hoc-gha.txt.
 * Output thật chép từ bài (01-doi-chieu, 02-workspace.sh, 03-muon-controller) — chữ tiếng Việt vẽ lại tiếng Anh, giữ nguyên
 * nhãn KHOP/DOI/TU_LO, tên bước, tên plugin. Jenkinsfile / docker compose: bài KHÔNG chạy ⇒ "reference" + điều bài nói sẽ thấy.
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, kw, ic, icards, cmp, layers, steps, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-01-1', code: 'JGC 1.1', title: 'If you took GitHub Actions: what maps, what does not', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, nhiều dòng chữ. */
const flowM = (items, { w = 1110, h = 150, fs = 19, sfs = 15, gap = 36 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    if (it.i) s += ic(it.i, { x: x + 12, y: 13, s: 28, m });
    s += `<text x="${x + (it.i ? 46 : bw / 2)}" y="35" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    let y = 62;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmD)"/>`;
  });
  return s + '</svg>';
};

/* Chờ trong cùng nhóm: #1 đang chạy, #2 chờ, #3 tới. */
const hangCho = () => {
  const W = 1110, H = 210;
  const pill = (x, y, t, m, dash, cross) => `<rect x="${x}" y="${y}" width="150" height="40" rx="20" fill="${dash ? '#fff' : m + '22'}" stroke="${m}" stroke-width="2.4"${dash ? ' stroke-dasharray="6 4"' : ''}/>` +
    `<text x="${x + 75}" y="${y + 26}" text-anchor="middle" font-size="17" font-weight="700" fill="${m}">${t}</text>` +
    (cross ? `<line x1="${x + 10}" y1="${y + 6}" x2="${x + 140}" y2="${y + 34}" stroke="${R}" stroke-width="3"/>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="30" font-size="19" font-weight="800" fill="${B}">GitHub Actions</text><text x="0" y="52" font-size="14" fill="#666">no queue set</text>`;
  s += pill(190, 12, '#1 running', G) + pill(360, 12, '#2 pending', O, true, true) + pill(530, 12, '#3 pending', O, true);
  s += `<text x="700" y="30" font-size="16" fill="#333">one pending run per group:</text><text x="700" y="52" font-size="16" fill="#333">#3 arrives ⇒ <tspan font-weight="700" fill="${R}">#2 cancelled</tspan></text>`;
  s += `<line x1="0" y1="80" x2="${W}" y2="80" stroke="#ddd" stroke-width="1.5"/>`;
  s += `<text x="0" y="122" font-size="19" font-weight="800" fill="${O}">Jenkins</text><text x="0" y="144" font-size="14" fill="#666">by default</text>`;
  s += pill(190, 100, '#1 running', G) + pill(360, 100, '#2 waits', B, true) + pill(530, 100, '#3 waits', B, true);
  s += `<text x="700" y="118" font-size="16" fill="#333">different params (two branches):</text><text x="700" y="140" font-size="16" font-weight="700" fill="#333">both queue, run in turn</text>`;
  s += pill(360, 160, '#2 (+ #3)', B, true);
  s += `<text x="530" y="186" font-size="16" fill="#333">no / identical parameters: the queue <tspan font-weight="700">merges #3 into #2</tspan> ⇒ one more build</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Jenkins architecture', bai: '1.1' }, [
  { cover: true, t: 'If you took GitHub Actions:<br>what maps, what does not', sub: 'Every GitHub Actions word has a partner in Jenkins —<br>and every partner differs somewhere.' },

  { t: 'Hailing a ride vs running a taxi company', body: `
${box('Internship situation', 'Mentor: <i>“The client only allows Jenkins — move our ci.yml over.”</i> It looks like a syntax swap. Most lost hours come from <b>assumptions you carry along</b> without noticing.', '')}
${vsd('<p style="margin:0;font-size:21px"><b>GitHub-hosted runners = hailing a ride.</b> Each job is one trip: a clean car arrives and disappears afterwards. You never think about maintenance.</p>',
      '<p style="margin:0;font-size:21px"><b>Jenkins = your own taxi company.</b> Controller = dispatch office (queue, books, safe) · agent = a company car · executor = a free seat for work · label = “seven-seater”.</p>', 'GitHub Actions', 'Jenkins')}
${box('The sentence that explains nearly every surprise', 'A company car does <b>not vanish</b> after a trip: yesterday’s rubbish stays on the seat unless somebody cleans it.', 'do2')}
${box('Already covered — GitHub Actions 0.2 / 0.3', 'Workflow = YAML file; a job runs on its own runner; jobs are parallel unless <code>needs</code>; steps stop at the first failure. Here we only hold them up against Jenkins.', 'lam')}` },

  { t: 'Same word, different meaning', body: `
${cmp(['Word', 'In GitHub Actions', 'In Jenkins (official Glossary)'], [
    ['job', 'a group of steps on one runner, inside a workflow', 'a user-configured description of work, <b>one item in the UI</b> — the outer thing, closer to a whole workflow (old name: “Project”)'],
    ['run / build', 'run: one execution of a workflow', 'build: the result of one execution of a job — “Build #42” does not mean “compile only”'],
    ['executor', 'not a word used for runners', 'a <b>slot</b> for work on a node (GitLab Runner: how a job is run)'],
    ['node', '—', 'any machine that can execute work: the agents + the built-in node (the controller itself). Not Node.js!'],
  ], { fs: 18, kw: 130, hm: ['#404040', B, O] })}
${vsd('<p style="margin:0;font-size:20px">“Please re-run the test job.” A GitHub person hears <i>one part</i>; in Jenkins a job is the whole item, and <b>Build Now</b> re-runs the entire pipeline — possibly including <b>deploy</b>.</p>',
      '<p style="margin:0;font-size:20px">Before clicking, ask <b>“which job, or which stage?”</b> and read which stages that job contains.</p>', '✗ Trap', '✓ Avoid it')}` },

  { t: 'Three kinds of mapping', body: `
<p style="margin:0;font-size:20px;text-align:center"><b class="xanh">MATCHES</b> carries over almost unchanged · <b style="color:${O}">CHANGES</b> a counterpart that behaves differently · <b class="do">YOURS</b> GitHub did it, Jenkins leaves it to you</p>
${cmp(['GitHub Actions', 'Jenkins (declarative)', 'The difference to remember'], [
    ['workflow (.yml)', 'Pipeline (Jenkinsfile)', 'Jenkins also needs a <b>job in the UI</b> that points at the repository'],
    ['job', 'stage', 'a stage does <b>not</b> get a new machine by itself'],
    ['step <code>run:</code>', 'step <code>sh</code> (Windows: <code>bat</code>)', 'sh runs with <b>-xe</b> by default: -x prints each command first, -e stops at the first error code'],
    ['runner', 'agent (node)', 'you build and look after agents'],
    ['<code>runs-on</code>', "<code>agent { label '...' }</code>", 'no node matches the label ⇒ the build <b>waits</b>'],
    ['<code>needs</code>', 'stage order, parallel', 'the stage written first runs first'],
    ['<code>env</code>', '<code>environment { }</code>', 'nearly one to one'],
    ['<code>if:</code>', '<code>when { }</code>, <code>post { }</code>', '<code>if: always()</code> becomes a post block'],
    ['<code>secrets.X</code>', 'Credentials, withCredentials', 'the store lives on the controller (chapter 4)'],
    ['upload-artifact', 'archiveArtifacts, stash', 'two different jobs — see below'],
    ['<code>on:</code>', 'webhook, triggers { }, Multibranch', 'part of the setup lives <b>outside</b> the file'],
    ['<code>uses:</code> (action)', 'plugin, shared library', 'not a one-for-one swap'],
  ], { fs: 14.5, kw: 160, hm: [B, O, '#404040'] })}` },

  { t: 'The path of one execution', body: `
<div class="tcap">GitHub Actions — a push is enough</div>
${flowM([
    { t: '1 · push', i: 'git', mau: B, l: ['GitHub reads', '.github/workflows itself'] },
    { t: '2 · one runner per job', i: 'cloud', mau: B, l: ['prepared fresh;', 'checkout is a step you declare'] },
    { t: '3 · logs + artifacts', i: 'folder', mau: B, l: ['GitHub keeps them —', 'you manage no disk'] },
  ], { h: 106, fs: 18, sfs: 14.5 })}
<div class="tcap">Jenkins — somebody has to wire it up first</div>
${flowM([
    { t: '0 · create job', i: 'gear', mau: O, l: ['once: repo, Jenkinsfile', 'path, credential'] },
    { t: '1 · signal', i: 'bell', mau: O, l: ['webhook, schedule', 'or Build Now'] },
    { t: '2 · queue', i: 'clock', mau: O, l: ['wait for matching label', '+ free executor'] },
    { t: '3 · agent works', i: 'cpu', mau: O, l: ['auto checkout, stages', 'run in a workspace'] },
    { t: '4 · on controller', i: 'server', mau: O, l: ['logs, history, artifacts', 'sit on YOUR disk'] },
  ], { h: 106, fs: 16.5, sfs: 13.5, gap: 26 })}
${cmp(['GitHub variable', 'Jenkins (close to)', 'Note'], [
    ['GITHUB_SHA', 'GIT_COMMIT', 'set by the Git plugin'],
    ['GITHUB_RUN_NUMBER · GITHUB_WORKSPACE', 'BUILD_NUMBER · WORKSPACE', 'close, not identical'],
    ['GITHUB_REF_NAME', 'BRANCH_NAME', 'only in a <b>Multibranch Pipeline</b> — not in a plain Pipeline job'],
  ], { fs: 16, kw: 330, hm: [B, O, '#404040'] })}` },

  { t: 'Hands-on 1: the original ci.yml', body: two(
    yml(`name: ci
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-\${{ github.ref }}
env:
  PORT: "3000"
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh`, { fs: 12.5, hl: [7, 9, 10] }),
    yml(`  smoke:
    needs: test
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/smoke.sh > smoke.log 2>&1
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: smoke-log
          path: smoke.log`, { fs: 12.5, hl: [2, 11, 12] }) +
    box('Porting', 'Moving something to another platform while keeping its behaviour. Before writing any Groovy, <b>list everything that has to move</b>.', 'lam') +
    `<p class="nho" style="margin:0">jgc-lab/b11 · Node 22+, js-yaml@4, actionlint.</p>`) },

  { t: '01-doi-chieu.mjs: what each item becomes', body: `
${sh(`$ node 01-doi-chieu.mjs
actionlint ci.yml: no errors
ILLUSTRATIVE MAPPING TABLE (not an official conversion tool, not Jenkins)
DOI   on: push, pull_request        -> webhook + Multibranch Pipeline
TU_LO permissions                   -> permissions of the credential and the Git account
DOI   concurrency                   -> options { disableConcurrentBuilds() }
KHOP  env                           -> environment { }
DOI   jobs.test                     -> stage('test')
DOI     runs-on: ubuntu-24.04       -> agent { label '...' }
KHOP    timeout-minutes             -> options { timeout(...) }
DOI     uses: checkout              -> the agent's default checkout
TU_LO   uses: setup-node            -> preinstall Node on the agent, or a docker agent
KHOP    run:                        -> sh '...'
DOI   jobs.smoke                    -> stage('smoke')
DOI     runs-on: ubuntu-24.04       -> agent { label '...' }
KHOP    timeout-minutes             -> options { timeout(...) }
DOI     needs: test                 -> write the stage after the stage it waits for
DOI     uses: checkout              -> the agent's default checkout
TU_LO   uses: setup-node            -> preinstall Node on the agent, or a docker agent
KHOP    run:                        -> sh '...'
DOI     uses: upload-artifact       -> archiveArtifacts / stash
DOI     if: always()                -> post { always { } }`, { title: 'real output · macOS arm64, Node 26.8.1 · Vietnamese text translated, tags kept: KHOP = matches · DOI = changes · TU_LO = yours', fs: 11.5, hl: [5, 12, 20] })}
${box('Read the first column', 'KHOP lines are small matters; DOI and <b>TU_LO</b> decide correctness. setup-node on Jenkins = <b>“where does Node come from?”</b> — on the agent, a node:22 container (3.1), or the NodeJS plugin.', 'xanh')}` },

  { t: 'The first port: two jobs → three stages', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 10, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  environment {
    PORT = '3000'
  }
  stages {
    stage('Clean') {
      steps {
        sh 'git clean -fdx'
      }
    }`, { fs: 12.5, hl: [4, 5, 13] }),
    jf(`    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh > smoke.log 2>&1'
      }
    }
  }
  post {
    always {
      archiveArtifacts artifacts: 'smoke.log', allowEmptyArchive: true
    }
  }
}`, { fs: 12.5, hl: [14] })) +
    two(box('Reference — not run (no Jenkins)', 'Assumes an agent labelled <code>linux</code> with Node 22, Git, curl (lab 0.1). Put it on a <b>trial branch</b>, point the job there, click Build Now (a push does not start it).', 'lam'),
      box('You should see', 'Stages <b>Clean, Test, Smoke</b> in order; each sh command printed before it runs; <b>smoke.log</b> offered for download. Done when green and smoke.log contains <b>SMOKE OK</b>.', 'xanh')) },

  { t: 'What this port does not match', body: `
<p style="margin:0">List all of them in the <b>merge request description</b>:</p>
${icards([
    ['bell', 'Triggers', 'Nothing matches <code>on: push</code> / <code>pull_request</code>. With the lab 0.1 job, nothing runs after a push: click Build Now.', R],
    ['tag', 'Node version', 'The original pins Node 22 with setup-node; this pins nothing and uses whatever Node the agent has.', O],
    ['lock', 'Permissions', 'Nothing replaces <code>contents: read</code>; the Git credential attached to the job decides — outside the file.', P],
    ['clock', 'Time limit', 'This timeout covers the <b>whole pipeline</b>; the original timeout-minutes covers <b>each job</b>.', B],
    ['sync', 'Overlapping runs', '<code>disableConcurrentBuilds()</code> forbids two builds of the same Jenkins job at once — scope and waiting differ (next slide).', G],
    ['git', 'Checkout', 'The original declares checkout per job; declarative checks out <b>for you</b>, into one shared workspace.', N],
  ], 2)}` },

  { t: 'Overlapping runs: two platforms, two behaviours', body: `
${cmp(['Job type', 'disableConcurrentBuilds() blocks per…', 'vs the original group ci-${{ github.ref }}'], [
    ['Multibranch Pipeline (each branch = its own job)', '<b>branch</b> — two different branches still run in parallel', 'also per branch'],
    ['one plain job building many branches / a branch parameter', '<b>the whole job</b> — branch B waits for branch A', '<span class="do">stricter</span> than the original'],
  ], { fs: 17, kw: 0, hm: ['#404040', O, B] })}
<div class="tcap">Run #1 is in progress, then requests #2 and #3 arrive in the same group</div>
${hangCho()}` },

  { t: 'job ↔ stage: the most dangerous pair', body: `
${two(box('A GitHub job boundary = a machine boundary', 'With <code>agent</code> at the top of the pipeline, all stages run in the <b>same workspace</b> — a file made by one stage is visible to the next.', 'lam'),
    box('And between builds too', 'Per the Jenkins Glossary, workspaces are typically <b>left in place</b> after the build completes, unless the controller has a cleanup policy.', 'do2'))}
${flowM([
    { t: '1 · Build #1', i: 'check', mau: G, l: ['checkout, produce dist/,', 'tests pass — dist/ stays'] },
    { t: '2 · New commit', i: 'git', mau: O, l: ['renames a source file;', 'the test path is not updated'] },
    { t: '3 · Build #2, old workspace', i: 'warn', mau: R, l: ['the old file is still in dist/,', 'the test reads it and PASSES —', 'the new code is really broken'] },
  ], { h: 130, fs: 18, sfs: 14.5 })}
${two(sql(`chay() { # $1 = name of the run; works in the current folder
  sh build.sh
  if node --test kiem.test.mjs > ket-qua.log 2>&1; then
    echo "$1 -> XANH"
  else
    echo "$1 -> ĐỎ ($(grep -o 'ERR_MODULE_NOT_FOUND' ket-qua.log | head -n 1))"
  fi
}`, { lang: 'bash', fs: 11.5 }) + `<p class="nho" style="margin:0">Excerpt of <code>02-workspace.sh</code> — real Git + real Node; a kept folder plays the agent’s workspace (<b>not</b> Jenkins). XANH = green, ĐỎ = red.</p>`,
    cmp(['Run (translated)', 'Result'], [
      ['build 1, new folder', '<span class="xanh">GREEN</span>'],
      ['build 2, old folder', '<span class="xanh">GREEN</span><br>dist/: gia.mjs tinh-gia.mjs'],
      ['build 2, new machine', '<span class="do">RED</span> (ERR_MODULE_NOT_FOUND)'],
      ['build 2, old + git clean', '<span class="do">RED</span> (ERR_MODULE_NOT_FOUND)'],
    ], { fs: 13.5, kw: 0, hm: ['#404040', '#404040'] }), 'r64')}` },

  { t: 'Clean on purpose — and in the right order', body: `
${jf(`pipeline {
  agent { label 'linux' }
  options {
    skipDefaultCheckout()   // no automatic checkout; keep the old options too
  }
  stages {
    stage('Clean') {
      steps {
        deleteDir()         // 1. delete the current folder (the workspace)
        checkout scm        // 2. only then fetch the code
      }
    }
    // stages Test, Smoke and post as before
  }
}`, { fs: 12.5, hl: [4, 9, 10] })}
<p class="nho" style="margin:0">Reference — not run. <code>checkout scm</code> needs a job that reads its Jenkinsfile from Git (not a pasted “Pipeline script”).</p>
${two(box('One commit, two results', '<code>gia.mjs</code> is the <b>corpse</b> of the previous build; dist/ is in .gitignore, so checkout leaves it. <code>git clean -fdx</code> deletes ignored files too; Git plugin: “Clean before checkout”; <code>deleteDir()</code> removes the whole folder.', 'lam'),
    vsd('<p style="margin:0;font-size:18px"><code>deleteDir()</code> <b>after</b> the default checkout ⇒ fresh code wiped; Test: <code>./ci/test.sh</code> not found.</p>',
      '<p style="margin:0;font-size:18px">Skip the default checkout, delete, then <code>checkout scm</code>. Green on an old workspace ≠ builds from nothing.</p>'))}` },

  { t: 'Files between stages, and hands-on 2', body: two(
    cmp(['Need', 'Jenkins'], [
      ['a file for a <b>later stage</b> on another node', '<code>stash</code> / <code>unstash</code> — small files, discarded when the run ends (default)'],
      ['a file for a <b>person</b> to download later', '<code>archiveArtifacts</code> — saved on the controller'],
    ], { fs: 16, kw: 0, hm: ['#404040', O] }) +
    box('GitHub upload-artifact plays both roles', 'So when porting ask: is this file for a <b>later stage</b> or for a <b>person</b>? Each stage with its own agent ⇒ files do not follow.', 'lam') +
    box('A permanent agent ≈ a self-hosted runner', 'Self-hosted GitHub runners also keep leftovers between jobs (measured in GitHub Actions 13.3) — more like them than GitHub-hosted.', ''),
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Ghi dau vet') {
      steps {
        sh 'echo "build $BUILD_NUMBER" >> dau-vet.txt'
        sh 'cat dau-vet.txt'
        sh 'pwd'
      }
    }
  }
}`, { fs: 13.5, hl: [6] }) + `<p class="nho" style="margin:0">Job <code>jgc-dau-vet</code> (“leave a trace”), Definition “Pipeline script”, Build Now twice — not run in the lesson.</p>` +
    box('You should see', 'Build 1 log: <code>build 1</code>. Build 2 log: <code>build 1</code>, <code>build 2</code> — the old file is still there. <code>pwd</code> = a path on the <b>agent</b>. Add <code>deleteDir()</code> at the top of steps ⇒ one line.', 'xanh')) },

  { t: 'No action marketplace — there are plugins', body: `
${two(box('A plugin = a modification for the whole fleet', 'Installed on the controller, loaded by it, <b>every job shares one copy</b>. No line in a Jenkinsfile says “install plugin X”.', 'lam') +
    box('Consequence', 'A Jenkinsfile that works at one company can fail on its <b>first line</b> elsewhere: a missing plugin, label or credential.', 'do2'),
    cmp(['', 'GitHub action', 'Jenkins plugin'], [
      ['Who adds it', 'the workflow author', 'the Jenkins administrator'],
      ['Scope', 'the workflow that calls it', 'the whole controller, every team'],
      ['Version', 'in the file (@v4 or a SHA)', 'one installed copy for all'],
      ['Bad upgrade', 'breaks the workflow that changed', 'can break many jobs at once'],
      ['Dependencies', 'carried inside the action', 'plugins pull in other plugins'],
    ], { fs: 17, kw: 130, hm: ['#404040', B, O] }), 'r46')}
${sql(`FROM jenkins/jenkins:2.580.3-jdk21
COPY --chown=jenkins:jenkins plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli -f /usr/share/jenkins/ref/plugins.txt`, { lang: 'dockerfile', fs: 15 })}
<p class="nho" style="margin:0">Stop installing by hand: the official image ships <code>jenkins-plugin-cli</code>; <code>plugins.txt</code> = one <code>name:version</code> per line. Reference — needs Docker; take versions from plugins.jenkins.io, never from memory. Depth: 5.3 plugins · 5.1 shared libraries.</p>` },

  { t: 'An inherited Jenkinsfile', body: `
${jf(`@Library('cong-ty-ci@v2') _
pipeline {
  agent { label 'linux && node22' }
  options { timestamps() }
  stages {
    stage('Test') { ... junit 'bao-cao/*.xml' ... }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        input message: 'Deploy production?'
        withCredentials([string(credentialsId: 'labflow-api-token', variable: 'API_TOKEN')]) {
          sshagent(credentials: ['labflow-vps-key']) {
            sh './ci/deploy.sh'
  ...
  post { cleanup { cleanWs() } }`, { fs: 12.5, hl: [1, 3, 11, 12] })}
<p class="nho" style="margin:0">Condensed view of <code>Jenkinsfile.ke-thua</code> (“inherited”; “...” = lines left out).</p>
${three(box('Trap — <code>when { branch \'main\' }</code>', 'Works only in a <b>Multibranch Pipeline</b> (BRANCH_NAME). In a plain job like the lab’s, Deploy is <b>skipped</b> even on main.', 'do2'),
    box('input inside steps', 'Waits for approval <b>after</b> the agent is allocated — the executor stays busy (9.2).', ''),
    box('Question for this file', 'What does it <b>borrow</b> from the controller that the repo does not define?', 'lam'))}` },

  { t: 'What it borrows from the controller', body: `
<p class="nho" style="margin:0"><code>node 03-muon-controller.mjs</code> — real output: “STATIC SCAN, ILLUSTRATIVE (does not run Jenkins) — only knows the steps in the table below”. Vietnamese translated.</p>
${two(cmp(['Borrowed', ''], [
      ['shared library', 'cong-ty-ci@v2'], ['agent label', 'linux && node22'], ['credential ID', 'labflow-api-token, labflow-vps-key'],
    ], { fs: 17, kw: 0, hm: ['#404040', P] }) +
    box('None of them is defined in this repository', 'Seven steps from <b>seven different plugins</b>, plus a shared library, a combined label and two credential IDs.', 'do2') +
    box('Only text patterns', 'A step it does not know is <b>silently missed</b> — never use it as proof that the list is complete.', 'lam'),
    `<div class="tcap">step → where it comes from (per jenkins.io/doc/pipeline/steps/)</div>` +
    cmp(['Step', 'Provided by'], [
      ['sh', 'Pipeline: Nodes and Processes'], ['junit', 'JUnit'], ['input', 'Pipeline: Input Step'], ['withCredentials', 'Credentials Binding'],
      ['sshagent', 'SSH Agent'], ['timestamps', 'Timestamper'], ['cleanWs', 'Workspace Cleanup'],
    ], { fs: 17, kw: 0, hm: ['#404040', P] }))}` },

  { t: 'The attacker’s view: where other people’s code runs', body: two(
    icards([
      ['git', 'GitHub side — March 2025', '<b>tj-actions/changed-files</b> was injected with malicious code that exposed secrets in CI logs (<b>CVE-2025-30066</b>). Existing tags were re-pointed to the malicious commit, so <code>@v…</code> offered no protection; <b>pinning by SHA</b> keeps the version you reviewed.', B],
      ['server', 'Jenkins side — 24 January 2024', '<b>CVE-2024-23897</b> in Jenkins’ built-in CLI allowed reading arbitrary files on the controller, could lead to remote code execution. A flaw in <b>core</b>, not a plugin — and plugins add more code into that same place.', R],
    ], 1),
    `<div class="tcap">Defence</div>` + steps(['Use the <b>LTS</b> line; watch the Security Advisories page',
      'Install as <b>few plugins</b> as possible; remove unused ones (config stays behind; it truly stops only after a <b>controller restart</b>)',
      'No builds on the <b>built-in node</b>: builds there have the same file-system access as the Jenkins process itself']) +
    box('Both platforms run code written by others', 'What differs is <b>where</b> that code stands: an action on the job’s runner; a plugin on the controller, next to every secret.', 'lam')) },

  { t: 'The state lives on the controller: JENKINS_HOME', body: two(
    layers([
      { t: 'In Git', s: 'source, Jenkinsfile, ci/ scripts — clone again and you have them', i: 'git', mau: G },
      { t: 'In JENKINS_HOME', s: 'system + job config, build history, archived artifacts, plugins, encrypted credentials', i: 'db', mau: R },
      { t: 'On agents', s: 'workspaces, hand-installed tools — convenient, never a source of truth', i: 'cpu', mau: O },
    ], { kw: 0 }) +
    box('Biggest operational difference', 'GitHub.com: wipe your laptop, lose nothing. Jenkins: JENKINS_HOME (<code>/var/jenkins_home</code>) is the dispatch office’s <b>ledger and safe</b>.', 'lam'),
    sh(`$ cd jgc-lab/lab
$ docker compose exec jenkins ls /var/jenkins_home
$ docker compose exec jenkins ls /var/jenkins_home/jobs
$ docker compose exec jenkins ls /var/jenkins_home/plugins`, { title: 'reference — not run in the lesson', fs: 13.5 }) +
    box('You should see', 'config.xml, jobs, plugins…; folders named after your jobs; plugin files ending <b>.jpi</b> or <b>.hpi</b>. Done when you find <code>jgc-dau-vet</code>. Do <b>not</b> print the secrets folder.', 'xanh') +
    box('So: back up + rehearse restores', 'Never put <b>master.key</b> in the same backup. Folders: 1.3 · JCasC: 5.2.', 'do2'), 'r46') },

  { t: 'What if…? — and at work', body: two(
    icards([
      ['bell', 'Push, no build?', 'Job exists? Right branch + path? Can Git’s signal reach the controller (127.0.0.1 cannot be called)?', R],
      ['clock', 'Queue forever?', 'Read the queue reason; compare the label with online nodes.', O],
      ['puzzle', '“No such DSL method”?', 'Unknown step: missing plugin / library, or a typo.', P],
      ['layers', 'Two parallel stages, one file?', 'They trample each other in one workspace.', B],
    ], 1),
    box('cuongthai.com: Jenkins not needed yet', 'One VPS, Compose, lint + typecheck on Actions, home-built images, a hand-run deploy. Jenkins = a server to patch, back up, watch — no team to share it. But a home build machine <b>also keeps state</b>; 2 July 2026 a half-finished build missing a route ⇒ a post-deploy check.', 'lam') +
    `<div class="tcap">How companies do it</div>` +
    steps(['Jenkinsfile in the repo, reviewed; long commands in scripts', 'A team owns the controller; plugins are <b>requested</b>', 'Interns: make the matches / changes / yours table first', 'Run old + new side by side; the new one never deploys to prod meanwhile'])) },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Sample answer', 'Common mistake'], [
    ['Intern', 'A GitHub runner corresponds to?', 'An agent: controller coordinates, agents work, executors, chosen by label. Differs: a hosted runner is new, a permanent agent <b>keeps state</b>.', 'calling the controller the runner'],
    ['Fresher', 'GitHub job = Jenkins stage?', 'Not really: a job has its own runner, jobs parallel; stages in order, sharing a workspace. Two machines? stash/unstash small files, an artifact repo for large.', 'archiveArtifacts to pass files between stages'],
    ['1–2 yrs', 'Green on Jenkins, red on a new machine?', 'Leftover state: old workspace, hand-installed tools, cache. Clean, rebuild on a clean agent, compare versions; cache keyed on the lockfile.', 're-running until green'],
    ['3+ yrs', 'Move dozens of workflows to Jenkins?', 'Inventory; matches / changes / yours; shared library; minimal pinned plugins; side by side, switch gradually. Risk: the controller holds every secret.', 'talking only about syntax'],
  ], { fs: 18, kw: 80, hm: ['#404040', O, G, R] }) },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>A Jenkins <b>job</b> is the big configured item, closer to a workflow; one execution is a <b>build</b></li>
<li>runner ↔ agent, runs-on ↔ label, job ↔ stage — but a stage gets <b>no new machine</b> by itself</li>
<li>Workspaces are typically <b>left between builds</b> ⇒ false greens; clean them on purpose</li>
<li>An action is chosen per workflow; a <b>plugin</b> is installed on the controller for everyone</li>
<li><b>JENKINS_HOME</b> holds state Git does not: back up, patch, watch</li>
<li>A good port starts with an inventory: <b>matches · changes · yours</b></li>
</ul>
${two(box('Practice (15–20 min)', 'Write one sentence per TU_LO line · add <code>actions/cache@v4</code> (an extra TU_LO) · run 02-workspace.sh (2 green, then 2 red) · add <code>archiveArtifacts</code> (“Jenkins Core”).', ''),
    box('Next', '<b>1.2 — Controller, agents, executors and labels</b>: where a build really runs, SSH or WebSocket, labels, the queue.', 'lam'))}` },
]);
