/**
 * jgc-00-8 — Jenkins & GitLab CI · Section 0 · Start here 1/2 "Jenkins and GitLab CI: what they are, where they came from,
 * and who still runs them" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-0-8) — bản chữ EN: slide-jgc/src/jgc-0-8-bat-dau-tai-day.txt.
 * Output thật chép từ bài (01-nhan-dien, 02-chay-ba-nen, 03-hang-doi, 04-stages-needs). Dòng tiếng Việt do chương trình in
 * ⇒ vẽ lại bằng bảng / biểu đồ tiếng Anh, giữ nguyên con số, ghi "Vietnamese output translated".
 * Jenkinsfile / .gitlab-ci.yml / git push: bài KHÔNG chạy ⇒ terminal ghi "reference", không bịa output.
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, ic, icards, cmp, layers, steps, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-00-8', code: 'JGC 0.S1', title: 'Jenkins and GitLab CI: what, where from, who', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, mỗi hộp nhiều dòng chữ (flow() của khuôn chỉ có 1 dòng phụ). */
const flowM = (items, { w = 1110, h = 170, fs = 21, sfs = 16, gap = 44 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    let y = 40;
    if (it.i) { s += ic(it.i, { x: x + 14, y: 15, s: 32, m }); }
    s += `<text x="${x + (it.i ? 56 : bw / 2)}" y="${y}" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    y += 32;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmA)"/>`;
  });
  return s + '</svg>';
};

/* Biểu đồ Gantt: lanes [{ t, bars: [[từ, tới, nhãn, màu, nét đứt?]] }], trục 0..max phút. */
const gantt = (lanes, { w = 1110, max = 10, lw = 200, rh = 44, top = 8, tick = 1, unit = 'min' } = {}) => {
  const h = top + lanes.length * rh + 34, k = (w - lw - 16) / max;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">`;
  for (let t = 0; t <= max; t += tick) {
    const x = lw + t * k;
    s += `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + lanes.length * rh}" stroke="#e6e6e6" stroke-width="1.5"/>`;
    s += `<text x="${x}" y="${top + lanes.length * rh + 22}" text-anchor="middle" font-size="15" fill="#666">${t}</text>`;
  }
  s += `<text x="${lw - 12}" y="${top + lanes.length * rh + 22}" text-anchor="end" font-size="14" fill="#888">${unit} →</text>`;
  lanes.forEach((ln, r) => {
    const y = top + r * rh;
    s += `<text x="${lw - 12}" y="${y + rh / 2 + 6}" text-anchor="end" font-size="17" font-weight="700" fill="${ln.m || '#404040'}">${esc(ln.t)}</text>`;
    (ln.bars || []).forEach(([a, b, lab, m0, dash]) => {
      const m = hx(m0 || B), x = lw + a * k, bw = (b - a) * k;
      s += `<rect x="${x + 1}" y="${y + 6}" width="${bw - 2}" height="${rh - 12}" rx="7" fill="${dash ? '#fff' : m}" stroke="${m}" stroke-width="2"${dash ? ' stroke-dasharray="6 4"' : ''}/>`;
      s += `<text x="${x + bw / 2}" y="${y + rh / 2 + 6}" text-anchor="middle" font-size="${bw < 120 ? 14 : 16}" font-weight="700" fill="${dash ? m : '#fff'}">${esc(lab)}</text>`;
    });
  });
  return s + '</svg>';
};

/* Mốc lịch sử: trục năm tỉ lệ, nhãn so le trên / dưới. */
const lichSu = () => {
  const W = 1110, H = 268, y0 = 150, X = (i) => 85 + i * ((W - 190) / 7);
  const ev = [
    [0, '2004–2005', ['Kawaguchi starts', 'Hudson at Sun'], N, -1],
    [1, 'Jan 2011', ['Hudson renamed', 'Jenkins (214 vs 14)'], O, 1],
    [2, '8 Oct 2011', ['first commit', 'of GitLab'], P, -1],
    [3, 'Nov 2012', ['first version', 'of GitLab CI'], P, 1],
    [4, '8.0 (2015)', ['CI fully inside', 'GitLab'], P, -1],
    [5, 'Apr 2016', ['Jenkins 2.0 adds', 'Pipeline (Groovy DSL)'], O, 1],
    [6, 'Mar 2019', ['Jenkins joins the', 'CD Foundation'], O, -1],
    [7, 'Aug 2019', ['GitHub announces', 'Actions CI/CD beta'], B, 1],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="20" y1="${y0}" x2="${W - 26}" y2="${y0}" stroke="${N}" stroke-width="5" stroke-linecap="round"/><path d="M${W - 28},${y0 - 12} L${W - 6},${y0} L${W - 28},${y0 + 12} z" fill="${N}"/>`;
  ev.forEach(([yr, d, lines, m, side]) => {
    const x = X(yr), yb = side < 0 ? y0 - 30 : y0 + 30;
    s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${side < 0 ? y0 - 26 : y0 + 26}" stroke="${m}" stroke-width="2"/>`;
    s += `<circle cx="${x}" cy="${y0}" r="10" fill="#fff" stroke="${m}" stroke-width="4"/>`;
    const ty = side < 0 ? yb - 72 : yb + 22;
    s += `<text x="${x}" y="${ty}" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${esc(d)}</text>`;
    lines.forEach((ln, k) => { s += `<text x="${x}" y="${ty + 24 + k * 21}" text-anchor="middle" font-size="16.5" fill="#404040">${esc(ln)}</text>`; });
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Section 0 — Why Jenkins and GitLab CI', bai: '0.S1', nhanBai: 'Start here 1/2' }, [
  { cover: true, t: 'Jenkins and GitLab CI:<br>what, where from, who', sub: 'Knowing GitHub Actions is not enough —<br>real projects will hand you these two.' },

  { t: 'What you will get from this lesson', body: two(`
<ul style="font-size:24px">
<li>What <b>Jenkins</b> and <b>GitLab CI</b> are, in everyday pictures</li>
<li>Where they came from — <b>sourced</b> milestones</li>
<li>How they differ from <b>GitHub Actions</b></li>
<li>Why banks and outsourcing customers keep <b>self-hosting</b></li>
<li>Four small programs that show how they think</li>
<li>What you can do with them as a DevOps intern</li>
</ul>`, `
${box('Your first week of OJT', 'Mentor: <i>“The build is red, can you take a look?”</i> You open the repo — <b>no</b> <code>.github/workflows</code>. Only a <code>Jenkinsfile</code>, or a <code>.gitlab-ci.yml</code>.', '')}
<div style="display:flex;gap:14px;justify-content:center">
<div style="border:2px solid ${R};background:#fdf0ee;border-radius:10px;padding:10px 16px;font-size:20px;color:${R};font-weight:700">${ic('x', { s: 26, m: R })} .github/workflows/</div>
<div style="border:2px solid ${G};background:#f1f9f4;border-radius:10px;padding:10px 16px;font-size:20px;color:${G};font-weight:700">${ic('file', { s: 26, m: G })} Jenkinsfile</div>
<div style="border:2px solid ${G};background:#f1f9f4;border-radius:10px;padding:10px 16px;font-size:20px;color:${G};font-weight:700">${ic('file', { s: 26, m: G })} .gitlab-ci.yml</div></div>
${box('Already covered — GitHub Actions 0.2 / 0.3', 'CI, pipeline, runner are not taught again. This course goes straight to where Jenkins and GitLab are <b>different</b>.', 'lam')}`, 'r46') },

  { t: 'Jenkins is a taxi dispatch office', body: `
<p style="margin:0">An <b>open-source automation server</b> that you install and look after yourself.</p>
${icards([
    ['server', 'Controller', 'The dispatch office: queues requests, keeps records, holds the keys.', B],
    ['user', 'Agents', 'The drivers. They do the actual trips.', G],
    ['cpu', 'Executors', 'Trips one machine runs at once — cars per team.', O],
    ['tag', 'Label', '“Seven-seater”: only a machine with that label takes the job.', P],
    ['puzzle', 'Plugins', 'Aftermarket parts: more power; too many break and can be abused.', R],
    ['file', 'Jenkinsfile', 'The itinerary printed on paper, stored in the repo.', N],
  ], 3)}
${flowM([
    { t: 'Git server', i: 'git', mau: GR, l: ['GitHub, GitLab, Bitbucket…', 'holds code + Jenkinsfile,', 'notifies Jenkins of commits'] },
    { t: 'Controller', i: 'server', mau: B, l: ['web UI, queue, history,', 'credential store, plugins;', 'data in JENKINS_HOME'] },
    { t: 'Agent + executor', i: 'cpu', mau: G, l: ['Linux / Windows / macOS', 'machine or a container;', 'runs each step'] },
    { t: 'Target', i: 'rocket', mau: N, l: ['container registry,', 'staging server,', 'production server'] },
  ], { h: 158, fs: 20, sfs: 15 })}` },

  { t: 'GitLab CI: the runner comes to take work', body: `
<p style="margin:0">GitLab = an all-in-one platform around Git (repos, merge requests, issues, registry…). <b>GitLab CI/CD</b> is the pipeline part built in; you write <code>.gitlab-ci.yml</code> at the repo root.</p>
${flowM([
    { t: '1 · You push', i: 'git', mau: P, l: ['GitLab reads .gitlab-ci.yml,', 'creates a pipeline of jobs'] },
    { t: '2 · Runner asks', i: 'robot', mau: B, l: ['the runner calls GitLab —', 'no connection INTO the runner'] },
    { t: '3 · Run the script', i: 'term', mau: G, l: ['the executor (shell, docker,', 'kubernetes…) runs commands'] },
    { t: '4 · Report back', i: 'chat', mau: N, l: ['log, pass/fail status and', 'result files go to GitLab'] },
  ], { h: 150, fs: 20, sfs: 15.5 })}
${two(box('GitLab Runner', 'Like a casual worker walking up to the job board: takes work <b>itself</b>, reports back when done. Written in Go, shipped as a single binary.', 'lam'),
    box('One word, two meanings', 'Jenkins <b>executor</b> = a <b>slot</b> on a machine. GitLab Runner <b>executor</b> = the <b>way</b> a job is run (shell, docker…).', 'do2'))}` },

  { t: 'From Hudson to Jenkins, GitLab to GitLab CI', body: `
${lichSu()}
${two(box('Why Jenkins is everywhere', 'It predates GitHub Actions by roughly <b>fourteen years</b>. Many enterprise build systems set up in that time still run.', ''),
    box('Two release lines', '<b>weekly</b> (features arrive fast) and <b>LTS</b> (bug + security backports). Use LTS in production; check <code>jenkins.io/download</code>.', 'lam'))}
<p class="nho" style="margin:0">Sources: jenkins.io (2010, 2011, 2016, 2019, 2022 posts) · GitLab Handbook history · GitLab blog 14 Dec 2015 · GitHub Blog 8 Aug 2019</p>` },

  { t: 'Two ways to write a Jenkins pipeline', body: `
${vsd(`<p style="margin:0;font-size:22px">Starts with <code>pipeline { }</code> and has a <b>fixed shape</b>: agent, stages, steps, post. Easier to read and review — this course teaches it first (2.1).</p>`,
      `<p style="margin:0;font-size:22px">Usually starts with <code>node { }</code> — <b>freer</b> Groovy code. You will almost certainly meet it in old code.</p>`, 'Declarative', 'Scripted')}
${two(layers([
      { t: '1 · pipeline', s: 'the outermost shell of a declarative Jenkinsfile', i: 'box', mau: N },
      { t: '2 · agent', s: 'where to run: by label, inside a container…', i: 'cpu', mau: B },
      { t: '3 · stages → stage → steps', s: 'the phases (Test, Build…) and the commands in each', i: 'list', mau: G },
      { t: '4 · post', s: 'what to do at the end: on success, on failure, or always', i: 'flag', mau: O },
    ], { thut: 18, kw: 0 }),
    box('Groovy', 'A language running on the Java virtual machine. Since <b>Jenkins 2.0 (April 2016)</b> a Pipeline is written as text in a domain-specific language built on Groovy.', 'lam') +
    box('No Groovy needed in advance', 'Where Groovy is required, the course explains it on the spot. Lesson 2.1 goes line by line.', 'xanh'), 'r64')}` },

  { t: 'Three platforms, one task: run the tests', body: three(
    `<div class="tcap">.github/workflows/ci.yml — GitHub Actions</div>` + yml(`name: ci
on: [push]
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh`, { fs: 15, hl: [11] }),
    `<div class="tcap">.gitlab-ci.yml — GitLab CI</div>` + yml(`stages: [test]

test:
  stage: test
  image: node:22
  script:
    - ./ci/test.sh`, { fs: 15, hl: [7] }) + box('Key point', 'All three only <b>call a script</b> that lives in the repository.', 'xanh'),
    `<div class="tcap">Jenkinsfile — declarative</div>` + jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
  post {
    failure {
      echo 'Test do: xem Console Output'
    }
  }
}`, { fs: 14, hl: [6] })) + `<p class="nho" style="margin:0">Not executed (no Jenkins / GitLab Runner on the authoring machine); YAML parsed with js-yaml, workflow passed actionlint. Echo = “Test red: see Console Output”. Jenkins assumes an agent labelled <code>linux</code> with Node 22 + Git.</p>` },

  { t: 'Same concept, three spellings', body: cmp(['Concept', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Config file', '.github/workflows/*.yml', 'Jenkinsfile (or a job clicked in the UI)', '.gitlab-ci.yml'],
    ['Unit of work', 'job made of steps', 'stage made of steps', 'job with a script'],
    ['Default order', 'jobs in parallel unless <code>needs</code>', 'stages in sequence unless <code>parallel</code>', 'stages in sequence; a stage’s jobs in parallel'],
    ['Machine', 'runner', 'agent', 'runner'],
    ['Choosing it', '<code>runs-on</code>', '<code>agent { label }</code>', '<code>tags</code>'],
    ['Reuse', 'actions, reusable workflows', 'shared libraries, plugins', 'include, extends, components'],
    ['Secrets', 'secrets', 'Credentials', 'CI/CD variables'],
    ['Manual approval', 'environment with required reviewers', '<code>input</code> step', '<code>when: manual</code> (non-blocking by default outside rules); protected environments (paid tiers)'],
    ['Commit id', 'GITHUB_SHA', 'GIT_COMMIT (Git plugin)', 'CI_COMMIT_SHA'],
  ], { fs: 15.5, kw: 140, hm: ['#404040', B, O, P] }) +
  box('Trap — “copy the workflow over and rename the keys”', 'Slower, or green only thanks to <b>leftover files</b>. Write the <b>intent</b> first: what waits for what, which files move on.', 'do2') },

  { t: 'when: manual does not block by itself', body: two(
    yml(`stages: [test, deploy, notify]

test:
  stage: test
  script:
    - ./ci/test.sh

deploy-prod:
  stage: deploy
  script:
    - echo "deploy"
  when: manual
  # Without the next line, stage notify runs at once, without waiting for a click
  allow_failure: false

notify:
  stage: notify
  script:
    - echo "da deploy"`, { fs: 12.5, hl: [12, 14] }) + `<p class="nho" style="margin:0">Parsed with js-yaml, not run on GitLab. “da deploy” = deployed.</p>`,
    `${box('Default (outside rules)', '<code>allow_failure: true</code>: test → (button) → <b>notify runs at once</b>, prints “da deploy” — nothing was deployed.', 'do2')}
${box('allow_failure: false', 'Deploy <b>waits</b>, pipeline <b>blocked</b>; notify runs only after deploy started and succeeded. Inside <code>rules</code>: already false.', 'xanh')}
${box('Who can press it?', 'Anyone allowed to run the job on that branch. Restricting who = protected environments (paid tiers).', 'lam')}`, 'r64') },

  { t: 'Try 1: which CI does this repository use?', body: `
${sql(`if (co('.gitlab-ci.yml')) {
  const y = yaml.load(doc('.gitlab-ci.yml'));
  // Reserved top-level keys, not jobs
  const khoa = ['stages', 'variables', 'default', 'include', 'workflow', 'image', 'services', 'cache', 'before_script', 'after_script'];
  const jobs = Object.keys(y).filter((k) => !khoa.includes(k) && !k.startsWith('.'));
  console.log(\`GitLab CI       .gitlab-ci.yml  jobs: \${jobs.join(', ')}\`);
}
if (co('Jenkinsfile')) {
  const s = doc('Jenkinsfile');
  const kieu = /^\\s*pipeline\\s*\\{/m.test(s) ? 'declarative' : 'scripted/khác';
  const stages = [...s.matchAll(/stage\\(\\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  console.log(\`Jenkins         Jenkinsfile (\${kieu})  stages: \${stages.join(', ')}\`);
}`, { lang: 'javascript', fs: 13.2, hl: [10] })}
<p class="nho" style="margin:0">Excerpt of <code>01-nhan-dien.mjs</code> (Node + js-yaml@4) — it looks for text patterns, it is <b>not</b> a Groovy parser.</p>
${two(sh(`$ node 01-nhan-dien.mjs repo-mau
GitHub Actions  .github/workflows/ci.yml  jobs: test
GitLab CI       .gitlab-ci.yml  jobs: test
Jenkins         Jenkinsfile (declarative)  stages: Test`, { title: 'real output · authoring machine', fs: 14.5 }),
    box('A folder with no CI file (translated)', '“No CI file in the repo — possibly a <b>freestyle job</b> configured in the Jenkins UI.” Very real: a freestyle job leaves <b>nothing</b> in the repository.', 'lam'))}` },

  { t: 'Try 2: one script, three platforms', body: `
${sh(`#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="\${GITHUB_SHA:-\${CI_COMMIT_SHA:-\${GIT_COMMIT:-local}}}"
echo "== test LabFlow @ \${sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="`, { title: 'repo-mau/ci/test.sh', fs: 14.5, hl: [6] })}
${two(cmp(['02-chay-ba-nen.mjs', 'Output'], [
      ['shellcheck ci/test.sh', '<span class="xanh">no warnings (exit code 0)</span>'],
      ['actionlint ci.yml', '<span class="xanh">no errors (exit code 0)</span>'],
      ['simulate GITHUB_SHA', '== test LabFlow @ 4f9c2ab == · .. · == xong =='],
      ['simulate CI_COMMIT_SHA', '== test LabFlow @ 4f9c2ab == · .. · == xong =='],
      ['simulate GIT_COMMIT', '== test LabFlow @ 4f9c2ab == · .. · == xong =='],
    ], { fs: 15.5, kw: 190, hm: ['#404040', G] }) + `<p class="nho" style="margin:0">Vietnamese output translated · value set: <code>4f9c2ab1d0e7</code> · “xong” = done</p>`,
    sh(`$ chmod +x repo-mau/ci/test.sh
$ ls -l repo-mau/ci/test.sh`, { title: 'terminal — expect a line starting -rwx', fs: 14 }) +
    box('Two dots = two passing tests', 'Only the variable <b>names</b> of each platform were set — proof the script depends on none. Skip chmod ⇒ “Permission denied” / <b>EACCES</b>.', 'xanh'), 'r64')}` },

  { t: 'Push to GitLab — and the executable-bit trap', body: `
${sh(`$ cd repo-mau
$ git init -b main
$ git add .
$ git update-index --chmod=+x ci/test.sh
$ git commit -m "ci: test LabFlow"
$ git remote add origin https://gitlab.com/TEN_CUA_BAN/labflow-mau.git
$ git push -u origin main`, { title: 'reference — not run in the lesson (no GitLab Runner, no push to outside services) · TEN_CUA_BAN = your username', fs: 15, hl: [4] })}
${two(layers([
      { t: 'chmod +x', s: 'changes the file on your disk — you can run it now', i: 'laptop', mau: B },
      { t: 'update-index --chmod=+x', s: 'changes only the mode in Git’s index — what Linux CI receives', i: 'git', mau: P },
    ], { kw: 0 }) + box('“Permission denied” though it works locally', 'Git stores the executable bit. The 2nd command is needed when Git cannot pick it up from disk (e.g. committing from <b>Windows</b>). Do both.', 'do2'),
    box('You should see', 'Build → Pipelines: one pipeline with a job <b>test</b>; the log has “== test LabFlow @ …” and ends “== xong ==”. <b>Done when</b> the job is green and the commit id matches the first 7 characters of yours.', 'xanh') +
    box('Account verification?', 'If GitLab asks before letting you use its runners, follow the instructions — or wait for your own runner (0.1).', 'lam'))}` },

  { t: 'Try 3: why a build sits in the queue forever', body: `
${flowM([
    { t: 'Fresh install', i: 'warn', mau: R, l: ['built-in node has executors (usually 2):', 'builds run next to config + secrets'] },
    { t: 'What to do', i: 'gear', mau: O, l: ['add an agent,', 'set built-in executors to 0'] },
    { t: 'Afterwards', i: 'check', mau: G, l: ['the controller only coordinates;', 'jobs queue and run on agents'] },
  ], { h: 118, fs: 19, sfs: 15 })}
${gantt([
    { t: 'built-in (0 exec.)', m: GR, bars: [] },
    { t: 'agent-linux #1', m: G, bars: [[0, 4, 'labflow-api', G]] },
    { t: 'agent-linux #2', m: G, bars: [[0, 3, 'labflow-web', G], [3, 5, 'labflow-image', B]] },
    { t: 'agent-win', m: O, bars: [[0, 5, 'bao-cao-dotnet', O]] },
    { t: 'queue', m: R, bars: [[0, 3, 'image waits', B, 1], [3, 10, 'app-ios (label macos) — no node, waits forever', R, 1]] },
  ], { max: 10, rh: 40, lw: 175 })}
<p class="nho" style="margin:0">Simulated (03-hang-doi.mjs, not real Jenkins) — Vietnamese output translated, same minutes. Durations are assumptions. Stuck build: read the queue’s <b>waiting reason</b>, then the label, then is the agent online?</p>` },

  { t: 'Try 4: GitLab stages and needs', body: `
${two(yml(`stages: [lint, test, build]

lint-api:  { stage: lint, script: [npm run lint:api] }
lint-web:  { stage: lint, script: [npm run lint:web] }
test-api:  { stage: test, script: [npm run test:api], needs: [lint-api] }
test-web:  { stage: test, script: [npm run test:web], needs: [lint-web] }
build-api: { stage: build, script: [npm run build:api], needs: [test-api] }
build-web: { stage: build, script: [npm run build:web], needs: [test-web] }`, { fs: 12.5, hl: [5, 6, 7, 8] }),
    box('stages = shifts in a working day', 'The next shift starts only when the <b>whole</b> previous one has finished.', '') +
    box('needs = “dish A done ⇒ start dish B”', 'No waiting for the shift to end. Arrows, no loops = a <b>DAG</b>.', 'lam'), 'r64')}
${two(`<div class="tcap">Only by stages (needs ignored) ⇒ done at minute 15</div>` +
    gantt([
      { t: 'lint-api', bars: [[0, 1, '', B]] }, { t: 'lint-web', bars: [[0, 4, '0–4', G]] },
      { t: 'test-api', bars: [[4, 10, '4–10', B]] }, { t: 'test-web', bars: [[4, 6, '4–6', G]] },
      { t: 'build-api', bars: [[10, 13, '10–13', B]] }, { t: 'build-web', bars: [[10, 15, '10–15', G]] },
    ], { w: 545, max: 15, lw: 96, rh: 25, tick: 3, top: 2 }),
    `<div class="tcap">With needs (DAG) ⇒ done at minute 11</div>` +
    gantt([
      { t: 'lint-api', bars: [[0, 1, '', B]] }, { t: 'lint-web', bars: [[0, 4, '0–4', G]] },
      { t: 'test-api', bars: [[1, 7, '1–7', B]] }, { t: 'test-web', bars: [[4, 6, '4–6', G]] },
      { t: 'build-api', bars: [[7, 10, '7–10', B]] }, { t: 'build-web', bars: [[6, 11, '6–11', G]] },
    ], { w: 545, max: 15, lw: 96, rh: 25, tick: 3, top: 2 }))}
<p class="nho" style="margin:0">04-stages-needs.mjs (simulated, not real GitLab; Vietnamese output translated). lint-api 0–1. <b>Assumed</b> durations, always enough free runners — with one runner, needs cannot rescue the total (7.1).</p>` },

  { t: 'Self-hosted vs SaaS', body: two(
    icards([
      ['lock', 'Code + secrets stay inside', 'A contract or regulation may require it; no Internet.', B],
      ['net', 'Targets in a private network', 'No door opened for outside services.', G],
      ['history', 'Years of investment', 'Jobs, scripts, plugins, people; moving = cost + risk.', O],
      ['gear', 'Deep customisation', 'Old tools, special hardware, in-house approvals.', P],
    ], 1),
    cmp(['Question', 'Self-hosted', 'SaaS'], [
      ['Who patches the CI platform?', 'Your team', 'The vendor'],
      ['Full disks and backups?', 'Your team', 'Mostly the vendor; your own runners are still yours'],
      ['Where is the data?', 'Machines you choose', 'Vendor’s infrastructure'],
      ['Quick to start?', 'Install + configure', 'Almost immediately'],
    ], { fs: 17, hm: ['#404040', O, B] }) +
    box('Hybrid', 'GitHub Actions and GitLab.com accept a <b>self-hosted runner</b>: machines in your network, coordination stays with the service.', 'lam') +
    box('Trap — “self-hosted is safer”', 'It only changes <b>who is responsible</b>. Say: control, together with the duty to patch, back up and manage permissions.', 'do2'), 'r46') },

  { t: 'The attacker’s angle: two real lessons', body: two(
    `<div class="tcap">Jenkins · CVE-2024-23897 · advisory 24 January 2024 · Critical</div>` +
    flowM([
      { t: 'Built-in CLI', i: 'term', mau: B, l: ['args4j parses', 'the arguments'] },
      { t: 'File read', i: 'file', mau: O, l: ['arbitrary files', 'on the controller'] },
      { t: 'Code exec.', i: 'bug', mau: R, l: ['could lead to', 'remote code exec.'] },
    ], { w: 545, h: 132, fs: 17, sfs: 14.5, gap: 28 }) +
    cmp(['', 'Versions'], [['Affected', 'weekly 2.441 and earlier · LTS 2.426.2 and earlier'], ['Fixed', '2.442 · LTS 2.426.3 and 2.440.1']], { fs: 17, hm: ['#404040', R] }) +
    box('Defence', 'Watch jenkins.io/security/advisories, upgrade, disable or restrict the CLI, do not expose the controller to the Internet. It holds <b>every project’s credentials</b>.', 'xanh'),
    `<div class="tcap">GitLab.com · 31 January 2017</div>` +
    steps(['Fixing a database replication problem, data on the <b>primary</b> was removed by mistake',
      'Down for many hours; changes made roughly <b>17:20 – 00:00 UTC</b> lost for good (projects, comments, issues, accounts, snippets)',
      'Several backups did not work as believed; the usable copy was a <b>manual snapshot ~6 hours</b> older']) +
    box('Lesson for anyone running CI', 'A backup is only worth something once you have <b>rehearsed the restore</b> (lesson 8.4).', 'do2')) },

  { t: 'Who really uses them (with sources)', to: true, body: `
${icards([
    ['server', 'Eclipse Foundation → Jenkins', 'Jiro: cluster-based Jenkins infrastructure to administer <b>hundreds of Jenkins instances</b> with automation and configuration-as-code.', O],
    ['merge', 'KDE → GitLab CI/CD', 'The KDE wiki: code quality ensured with GitLab CI/CD, shared templates through <code>include</code>.', P],
    ['folder', 'GNOME → GitLab', 'GitLab blog, 31 May 2018: <b>more than 400 projects</b> moved — about the platform, not CI specifically.', B],
    ['chart', 'Jenkins’ scale', 'jenkins.io, June 2022: an installed base of <b>over 300,000 controllers</b> (a figure of that time).', G],
  ], 2)}
${box('Banks and outsourcing customers?', 'No public source solid enough to name organisations. Qualitatively: environments with data constraints often keep Jenkins or self-managed GitLab — <b>ask what your project uses</b>.', 'lam')}` },

  { t: 'Neighbours, and what to know first', body: two(
    cmp(['Course (* = being written)', 'Relation to this course'], [
      ['GitHub Actions', '<b>required base</b> — only the differences here'],
      ['Docker', 'agents and runners often run jobs in containers'],
      ['Git & GitHub', 'pipelines react to branches, tags, PR / MRs'],
      ['Deploying to a VPS', 'SSH deployment; Chapter 8 redoes it with GitLab CI'],
      ['DevSecOps *', 'scanners studied there; here only plugged in'],
      ['Infrastructure as Code *', 'Terraform / Ansible there; here run in pipelines'],
      ['Kubernetes *', 'here we only place agents / runners on clusters'],
      ['Azure DevOps *', 'a fourth platform you may meet (Azure Pipelines)'],
    ], { fs: 16, kw: 215, hm: ['#404040', B] }),
    layers([
      { t: 'GitHub Actions', s: 'the most important prerequisite', i: 'rocket', mau: B },
      { t: 'Git', s: 'branches, tags, pull requests', i: 'git', mau: P },
      { t: 'Docker', s: 'images, containers, volumes', i: 'box', mau: G },
      { t: 'Linux & Bash', s: 'permissions, env vars, exit codes', i: 'term', mau: O },
    ], { kw: 0 }) + box('Not needed / your machine', 'No Java or Groovy in advance. Docker Desktop (or Engine), Node 22, a free GitLab.com account.', 'xanh'), 'r64') },

  { t: 'What you will do — and how it is done at work', body: `
${icards([
    ['file', 'Pipeline as code', 'Jenkinsfile / .gitlab-ci.yml in the repo, reviewed like code', B],
    ['book', 'Versioned library', 'the procedure handbook of the whole taxi company', O],
    ['gear', 'JCasC, few plugins', 'Jenkins rebuilt from YAML; updated per advisories', G],
    ['key', 'Split credentials', 'by folder/team; prod has its own agent + an approver', R],
  ], 4)}
${two(steps(['Read and fix a project’s Jenkinsfile and .gitlab-ci.yml in your <b>first week</b>',
      'Set up a Jenkins controller + agent with Docker; register a GitLab Runner',
      'Keep secrets out of logs; move shared logic into libraries / templates',
      'Port a GitHub Actions pipeline to both platforms and explain the differences']),
    box('Roles', 'Intern/Junior DevOps · Build &amp; Release Engineer · Platform Engineer. In outsourcing (e.g. FPT Software) the <b>customer and project</b> usually decide the CI tool. Interns: fix a red pipeline, add a scan stage, freestyle → Jenkinsfile.', 'lam') +
    box('Ask in week one', '(1) where is the pipeline (2) who deploys to prod (3) where are secrets (4) whom to tell when CI is down', ''))}` },

  { t: 'cuongthai.com: the lock must be wide enough', body: `
<p style="margin:0;font-size:21px">One VPS + Docker Compose; images built on a home machine. <b>3 Jul 2026</b>: two deploy-on-push workflows raced ⇒ feed 500s; <b>6 Jul 2026</b>: raced again ⇒ backend died. Deploy-on-push was dropped.</p>
${cmp(['Mechanism', 'Stops', 'Does not stop'], [
    ['<code>disableConcurrentBuilds()</code> (Jenkins)', 'two overlapping builds of the <b>same job</b> (multibranch: same branch)', 'two different jobs or pipelines, two branches'],
    ['<code>lock(\'deploy-prod\')</code> (Lockable Resources)', 'jobs on the same Jenkins that all ask for that lock name', 'a job without the lock; a hand-run script; another CI'],
    ['<code>resource_group</code> (GitLab)', 'jobs with the same group in <b>one project</b>, even other pipelines', 'jobs in another project; a hand-run script'],
  ], { fs: 17, kw: 300, hm: ['#404040', G, R] })}
${two(jf(`stage('Deploy production') {
  steps {
    lock('deploy-prod') {
      sh './ci/deploy.sh'
    }
  }
}`, { fs: 14, hl: [3] }), yml(`deploy-prod:
  stage: deploy
  resource_group: production
  script:
    - ./ci/deploy.sh`, { fs: 14, hl: [3] }) + `<p class="nho" style="margin:0">Not run; <code>./ci/deploy.sh</code> is an assumed name. One person, one VPS: a script + Actions is enough.</p>`)}` },

  { t: 'What interviewers will ask', body: cmp(['Level', 'Question', 'Core of the answer', 'Common mistake'], [
    ['Intern', 'Controller vs agent?', 'Controller: UI, queue, config, credentials. Agents run the steps — set built-in executors to 0. Why? A build there reaches the controller’s secrets.', '“an agent is a second Jenkins”'],
    ['Intern', 'stages vs needs? cache vs artifacts?', 'needs starts a job when its dependencies finish. Cache speeds up the next run; artifacts are results passed on. Lost cache ⇒ only slower.', '“both store files”'],
    ['1–2 yrs', 'Hide secrets in Jenkins?', 'Credentials + <code>withCredentials</code>, scoped by folder, single-quoted <code>sh</code>. **** only matches strings; pipeline editors can take secrets.', '“an env var in the Jenkinsfile” — it is in Git'],
    ['3+ yrs', 'Which CI tool, and why?', 'Ask constraints first. GitHub + none: Actions; already on GitLab: GitLab CI; heavy investment: keep Jenkins.', '“tool A is the best”'],
  ], { fs: 17, kw: 80, hm: ['#404040', O, G, R] }) +
    jf(`withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
  sh 'curl -H "Authorization: Bearer $TOKEN" https://example.com/deploy'
}`, { fs: 14 }) + `<p class="nho" style="margin:0">Illustrates question 3 (lesson 4.3) — not run; <code>deploy-token</code> is a made-up id, example.com a sample address.</p>` },

  { t: 'The course project: LabFlow on three platforms', body: `
<p style="margin:0">One application, one standard — <b>test → build image → scan → approved deployment</b> — on GitHub Actions, Jenkins and GitLab CI.</p>
${flowM([
    { t: 'M 0–1', mau: GR, l: ['Set up + survey:', 'Jenkins + a runner;', 'map existing jobs'] },
    { t: 'M 2–5', mau: O, l: ['Jenkins: Jenkinsfile,', 'Docker agents, credentials,', 'shared lib + JCasC'] },
    { t: 'M 6–8', mau: P, l: ['GitLab CI: DAG, cache,', 'templates, registry,', 'environments, VPS'] },
    { t: 'M 9–10', mau: B, l: ['Port + operate:', 'both platforms;', 'write a runbook'] },
    { t: 'M 11 · Ch 12', mau: G, l: ['portfolio repo, diagram,', 'build times, walkthrough;', 'capstone release'] },
  ], { h: 150, fs: 19, sfs: 14.5, gap: 30 })}
${two(box('Defend it at the end', 'An AI plays the examination panel, asks about <b>your</b> pipeline, grades against a rubric. Practise: why this design, how failures are detected and rolled back, where secrets live.', 'lam'),
    box('Register your topic today', 'LabFlow API · your SDN302 API · Spring Boot (Maven/Gradle) · Next.js + Docker · MMA301 React Native · free choice. Write: <b>topic, repository, test command</b>.', 'xanh'))}` },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>Jenkins began as <b>Hudson</b> (2004–2005), renamed early 2011; GitLab CI dates from late 2012, inside GitLab from <b>8.0</b></li>
<li>Jenkins: the controller coordinates, agents work — set built-in executors to <b>0</b>; GitLab: runners <b>come and take</b> jobs</li>
<li>Self-hosting gives control, with the duty to <b>patch, back up and manage permissions</b></li>
<li>Build commands in a <b>repository script</b> make changing platforms much lighter</li>
<li><b>needs</b> shortens a pipeline when enough machines run in parallel</li>
<li>One person, one VPS: a script may still be enough — no CI platform just because it is famous</li>
</ul>
${two(box('Practice (15–20 min)', 'Run 01 on repo-mau; break <code>trungLich</code> with <code>&lt;=</code>; add a <code>macos</code> node to 03; set lint-web to 1 in 04 and predict both totals.', ''),
    box('Next', '<b>Start here 2/2 — Inheriting a pipeline you did not write</b>, and how to study this course.', 'lam'))}` },
]);
