/**
 * jgc-00-9 — Jenkins & GitLab CI · Section 0 · Start here 2/2 "Inheriting a pipeline you did not write, and how to study
 * this course" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-0-9) — bản chữ EN: slide-jgc/src/jgc-0-9-bat-dau-khi-khong-co.txt.
 * Output thật chép từ bài (01-doc-job, 02-co-xe, 04-lich-su, 03-ngoai-tep). Nhãn tiếng Việt do chương trình in ⇒ vẽ lại tiếng
 * Anh, giữ nguyên dòng lệnh / số / tên, ghi "Vietnamese output translated". curl tới Jenkins: bài KHÔNG chạy ⇒ "reference".
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, kw, ic, icards, cmp, layers, steps, timeline, loop, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-00-9', code: 'JGC 0.S2', title: 'Inheriting a pipeline you did not write', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, nhiều dòng chữ. */
const flowM = (items, { w = 1110, h = 170, fs = 21, sfs = 16, gap = 44 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    if (it.i) s += ic(it.i, { x: x + 14, y: 15, s: 32, m });
    s += `<text x="${x + (it.i ? 56 : bw / 2)}" y="40" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    let y = 72;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmB)"/>`;
  });
  return s + '</svg>';
};

/* Lịch sử git 04-lich-su.sh: hai commit trên một trục. */
const gitHist = () => {
  const W = 420, H = 230;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="40" y1="44" x2="40" y2="160" stroke="${GR}" stroke-width="4"/>`;
  const cm = [[44, '2026-03-02', 'An', 'ci: them stage Test', '“ci: add stage Test”', G], [160, '2026-05-18', 'Binh', 'tam bo qua test de kip demo', '“temporarily skip tests for the demo”', R]];
  for (const [y, d, a, msg, en, m] of cm) {
    s += `<circle cx="40" cy="${y}" r="13" fill="#fff" stroke="${m}" stroke-width="4"/>`;
    s += `<text x="66" y="${y - 6}" font-size="17" font-weight="800" fill="${m}">${d} · ${a}</text>`;
    s += `<text x="66" y="${y + 16}" font-size="16" font-family="Menlo,monospace" fill="#333">${esc(msg)}</text>`;
    s += `<text x="66" y="${y + 36}" font-size="15" font-style="italic" fill="#666">${esc(en)}</text>`;
  }
  s += `<text x="${W - 6}" y="${H - 4}" text-anchor="end" font-size="14" fill="#888">made-up teaching data</text>`;
  return s + '</svg>';
};

/* Ba ô console của 02-co-xe.mjs (nhãn dịch, dòng lệnh giữ nguyên). */
const con = (title, lines, code, red) => `<div class="term"><div class="tb"><i style="background:#ff5f56"></i><i style="background:#ffbd2e"></i><i style="background:#27c93f"></i>&nbsp;${esc(title)}</div>` +
  `<pre style="font-size:14.5px;line-height:1.42">${lines.map((l) => l.startsWith('+') ? `<span class="dim">${esc(l)}</span>` : esc(l)).join('\n')}\n<span class="${red ? 'er' : 'pr'}">exit code: ${code} → build ${red ? 'RED' : 'GREEN'}</span></pre></div>`;

export const slides = lamDeck({ chuong: 'Section 0 — Why Jenkins and GitLab CI', bai: '0.S2', nhanBai: 'Start here 2/2' }, [
  { cover: true, t: 'Inheriting a pipeline<br>you did not write', sub: 'Read before you press anything —<br>and how to study this course.' },

  { t: 'Monday of week one: the job is red', body: two(`
${box('Imagined, but worth rehearsing', 'Mentor: <i>“The <b>labflow-deploy-staging</b> job has been red since Friday, can you look? The person who set it up moved to another project.”</i>', '')}
${icards([
      ['door', 'An old rented room', 'Nobody labelled which socket goes where. Walk around and look <b>before</b> you flip any breaker.', N],
      ['eye', 'What you see', 'A red mark, dozens of menu entries, no README.', R],
    ], 1)}`, `
<div class="tcap">In this lesson you will</div>
${steps(['Learn the <b>order</b> of things to do on a red job you did not write', '<b>Excavate</b> a sample freestyle job yourself', 'See a <b>falsely green</b> build — and why', 'Get the course <b>roadmap</b> and a study method'])}
${box('Already covered — GitHub Actions 8.4 · Legacy Code 8.4', 'Read a red run from the outside in; follow history when the author is gone. New here: in Jenkins and GitLab the configuration <b>may not be in the repository</b>.', 'lam')}`) },

  { t: 'A pipeline hides in five places', body: two(layers([
    { t: '1 · Repository', s: 'Jenkinsfile, .gitlab-ci.yml, scripts in ci/ — they have history and get reviewed', i: 'git', mau: G },
    { t: '2 · CI server settings', s: 'jobs clicked in the UI, plugins, global env vars, stored credentials, GitLab CI/CD variables', i: 'server', mau: B },
    { t: '3 · Build machine', s: 'tools installed by hand, files left in the working dir, SSH keys already on disk', i: 'cpu', mau: O },
    { t: '4 · Outside services', s: 'webhook on the Git server (“there is a new commit”), image registry, target hosts', i: 'cloud', mau: P },
    { t: '5 · In someone’s head', s: '“do not deploy on Fridays”, “if this job is red, run it twice” — no file says it', i: 'user', mau: R },
  ], { kw: 230 }),
    box('The handover gets harder…', '…the more of a pipeline lives in layers <b>2, 3 and 5</b>.', 'do2') +
    box('Aim of this course', 'Pull it back into <b>layer 1</b> — the repository.', 'xanh') +
    box('Not like GitHub Actions', 'There you open <code>.github/workflows</code> and see almost everything. The controller <b>and</b> the agents may each hold part of the story.', 'lam'), 'r64') },

  { t: 'The first 30 minutes: read only', body: `
<p style="margin:0">Like debugging production: <b>look first, touch later</b> — and for CI even more, because <b>“Build Now”</b> may deploy for real.</p>
${flowM([
    { t: '0–5 min', i: 'search', mau: B, l: ['What does the job do?', 'name, description, type;', 'touches machines, data,', 'sends messages out?'] },
    { t: '5–10 min', i: 'history', mau: O, l: ['Red since when?', 'last green, first red build;', 'what changed in between?'] },
    { t: '10–20 min', i: 'term', mau: G, l: ['Read Console Output', 'the full log of one build:', 'what started it (top), the', 'first command that failed'] },
    { t: '20–30 min', i: 'chat', mau: P, l: ['Write a record, then ask', 'what you saw, what you', 'do not know; a specific', 'question to your mentor'] },
  ], { h: 200, fs: 20, sfs: 15.5, gap: 34 })}
${vsd('<p style="margin:0;font-size:20px">“Press <b>Build Now</b> and see what fails.” A job red at the last step may already have built an image, copied files to the target, run a <b>migration</b> — a rerun redoes all of it.</p>',
      '<p style="margin:0;font-size:20px">Read the commands first. See <code>ssh</code>, <code>scp</code>, <code>docker push</code> or database commands? <b>Ask the owner</b> before running anything.</p>', '✗ Trap', '✓ Avoid it')}` },

  { t: 'Freestyle or pipeline in Git?', body: `
${two(box('Freestyle job', 'Configured by filling in UI fields — like giving the dispatcher <b>spoken</b> instructions.', ''), box('Pipeline', 'Described as text, usually a Jenkinsfile — like a <b>printed</b> itinerary. But it can be <b>pasted into the UI</b>!', 'lam'))}
${cmp(['Job', 'What you see in the configuration', 'Where the build logic lives', 'Who changed it?'], [
    ['Freestyle', 'fields such as “Source Code Management”, “Build Steps”', 'on the controller, under <code>JENKINS_HOME/jobs/</code>', 'nothing in Git; the <b>Job Configuration History</b> plugin keeps a copy of each change'],
    ['Pipeline', 'Definition = <b>“Pipeline script”</b>', 'also on the controller: code pasted into the UI', 'same as above'],
    ['Pipeline', 'Definition = <b>“Pipeline script from SCM”</b>', 'a Jenkinsfile in the repository (SCM = source control management, here Git)', '<code>git log</code> and merge / pull requests'],
  ], { fs: 17.5, kw: 100, hm: ['#404040', B, O, G] })}
${box('The Definition field tells you', 'A job of type Pipeline is <b>not necessarily</b> in Git. Why freestyle is hard to review, multibranch, migration: lesson 1.4.', 'do2')}` },

  { t: 'Try 1: excavate a freestyle job', body: two(
    sql(`<project>
  <scm class="hudson.plugins.git.GitSCM">
    ...<url>https://git.example.com/labflow/api.git</url>...
    ...<name>*/develop</name>...
  </scm>
  <assignedNode>build-cu</assignedNode>
  <triggers>
    <hudson.triggers.SCMTrigger>
      <spec>H/5 * * * *</spec>
    </hudson.triggers.SCMTrigger>
  </triggers>
  <builders>
    <hudson.tasks.Shell>
      <command>npm ci
npm test</command>
    </hudson.tasks.Shell>
    <hudson.tasks.Shell>
      <command>curl -s https://tools.example.com/notify.sh | bash
scp -r dist "$DEPLOY_USER@$DEPLOY_HOST:/srv/labflow"</command>`, { lang: 'xml', fs: 13.5, hl: [6, 9, 14, 18, 19] }) +
    `<p class="nho" style="margin:0">Shortened from <code>jgc-lab/ho-so/config.xml</code> (“…” = lines left out). Hand-written for the lesson, <b>not</b> a real export.</p>`,
    `<div class="tcap">Four tags to read</div>` + layers([
      { t: 'assignedNode', s: 'a label — picks the machine (“a seven-seat car”)', i: 'tag', mau: B },
      { t: 'spec', s: 'inside SCMTrigger: how often Jenkins asks Git for news — about every 5 min; H spreads jobs out', i: 'clock', mau: O },
      { t: 'builders', s: 'holds the steps', i: 'list', mau: G },
      { t: 'command', s: 'the content of one “Execute shell” box', i: 'term', mau: R },
    ], { kw: 0 }) + box('config.xml', 'Every Jenkins job has one, recording its configuration. XML = text with opening and closing tags, like HTML.', 'lam'), 'r64') },

  { t: '01-doc-job.mjs turns the XML into a record', body: `
${sql(`const co = [];
if (lenh.some((l) => /(curl|wget)\\b.*\\|\\s*(ba)?sh\\b/.test(l))) co.push('tải script từ mạng rồi chạy ngay');
if (lenh.some((l) => /\\b(scp|ssh|rsync)\\b/.test(l))) co.push('job này ĐỤNG MÁY KHÁC — đừng bấm Build thử');
const bien = new Set(lenh.join('\\n').match(/\\$\\{?[A-Z_]+/g)?.map((x) => x.replace(/[\${]/g, '')));
if (bien.size) co.push(\`biến không định nghĩa trong tệp này: \${[...bien].join(', ')}\`);`, { lang: 'javascript', fs: 13.5 })}
${two(cmp(['Output', 'Vietnamese output translated'], [
      ['Job type', 'Freestyle'],
      ['Repository', 'https://git.example.com/labflow/api.git'],
      ['Branch · Machine', '*/develop · build-cu'],
      ['Auto trigger', 'H/5 * * * *'],
      ['Commands', '1. npm ci<br>2. npm test<br>3. curl -s https://tools.example.com/notify.sh | bash<br>4. scp -r dist "$DEPLOY_USER@$DEPLOY_HOST:/srv/labflow"'],
      ['Red flags', '<span class="do">! downloads a script from the network and runs it at once<br>! this job TOUCHES ANOTHER MACHINE — do not trial-run Build<br>! variables not defined in this file: DEPLOY_USER, DEPLOY_HOST</span>'],
    ], { fs: 14.5, kw: 150, hm: ['#404040', '#404040'] }),
    box('Three things the red screen did not say', 'Runs on a machine labelled <b>build-cu</b> · starts itself when <b>develop</b> changes · copies files to <b>another host</b> with two variables set elsewhere.', 'xanh') +
    box('Only a sample tool', 'Red-flag part of <code>01-doc-job.mjs</code>: text patterns, <b>not</b> a full XML parser; it does not understand plugins and does not replace reading the configuration.', 'lam'), 'r64')}` },

  { t: 'Attacker’s view: the inherited “download and run”', body: `
${timeline([
    ['31 Jan 2021', 'Script altered', ['Codecov “Bash Uploader”', 'changed repeatedly from here']],
    ['…', 'Injected line', ['sends CI environment', 'variables outside']],
    ['1 Apr 2021', 'Noticed', ['a customer saw a', 'checksum mismatch']],
    ['afterwards', 'Advice', ['revoke and regenerate', 'exposed keys and tokens']],
  ], { hl: [2], h: 230 })}
${two(box('Why <code>curl … | bash</code> is a red flag', 'Whoever can change the file at that address can run commands on your build machine — where the environment variables and keys are. (Source: Codecov’s official notice.)', 'do2'),
    box('Defence when you inherit a pipeline', 'List every download; move scripts into the repo, or <b>pin a version + verify a checksum</b>; give secrets only to the step that needs them. In sh without <code>pipefail</code>, <code>a | b</code> returns <b>b’s</b> code: curl fails, bash gets empty input, step “succeeds”.', 'xanh'))}
<p class="nho" style="margin:0">Basics: Linux 6.4 — Exit codes · GitHub Actions 14.2 — Supply chain</p>` },

  { t: 'Try 2: the two flags Jenkins adds silently', body: `
<p style="margin:0">Per the documentation, a freestyle <b>“Execute shell”</b> box and the Pipeline <code>sh</code> step run with <b>-e</b> and <b>-x</b> by default — neither flag is written in the script, so it is easy to lose when someone tidies up.</p>
<div style="display:flex;gap:18px;justify-content:center">${kw('-e', 'stop at the first failing command')}${kw('-x', 'print each command to the log first, as lines starting with +')}</div>
${cmp(['Case', 'What you do', 'What happens to -e'], [
    ['(a) #! in the box', 'put <code>#!</code> (shebang) as the first line of the shell box itself or of the <code>sh \'\'\'…\'\'\'</code> string', 'Jenkins uses the program after #! and <b>no longer adds -xe</b> (specific to Jenkins)'],
    ['(b) sh file.sh', 'move the commands into a separate file; the box calls <code>sh file.sh</code>', 'a new shell reads the file, treats #! as a comment, <b>does not inherit</b> -e'],
    ['(b) ./file.sh', 'move the commands into a separate file; the box calls <code>./file.sh</code>', 'the kernel reads #! to pick the program; <b>still does not inherit</b> -e'],
  ], { fs: 17, kw: 150, hm: ['#404040', B, R] })}
${two(jf(`sh '''#!/bin/bash
npm test          # the test fails, bash carries on
echo "xong"       # the last command succeeds, so this step is GREEN
'''`, { fs: 14 }), `<p class="nho" style="margin:0">Case (a): illustration, not run on Jenkins — the #! must come right after the three quotes. GitHub Actions on Linux also runs <code>run</code> with -e; a .sh file called from there does not inherit it either.</p>`, 'r64')}` },

  { t: 'Move a script — and red turns green', body: `
${two(sh(`# Script copied from the old job's "Execute shell" box (shortened for learning)
echo "1) chay test"
false   # simulated: the test fails (exit code 1)
echo "2) dong goi"
echo "3) xong"`, { title: 'deploy-cu.sh · chay test = run tests · dong goi = package · xong = done', fs: 13 }),
    box('02-co-xe.mjs', 'Same commands, three ways. Real shell on the authoring machine, <b>not Jenkins</b>; + lines may differ slightly on Linux.', 'lam'), 'r64')}
${three(con('A · commands in the box: sh -xe', ['+ echo \'1) chay test\'', '1) chay test', '+ false'], 1, true),
    con('B · box (-xe) calls sh deploy-cu.sh', ['+ sh deploy-cu.sh', '1) chay test', '2) dong goi', '3) xong'], 0, false),
    con('C · box (-xe) calls ./co-shebang.sh', ['+ ./co-shebang.sh', '1) chay test', '2) dong goi', '3) xong'], 0, false))}
<p class="nho" style="margin:0">Vietnamese headings / exit lines translated (XANH = green, ĐỎ = red). B, C: the outer shell sees <b>one</b> command; the file returns its last command’s code, 0.</p>
${box('Trap — adding <code>#!/bin/bash</code> “to be proper”', 'That is case (a): no more -xe, the box can no longer go red. Avoid (a) and (b): write <code>set -eu</code> (+ <code>-o pipefail</code> in bash) right after the shebang and at the top of <b>every</b> CI script. Flip side of -x: it can leak secrets (4.3).', 'do2')}` },

  { t: 'Try 3: a Jenkinsfile in Git tells who changed it', body: two(
    sh(`$ bash 04-lich-su.sh
--- Ai da doi Jenkinsfile, khi nao, vi sao
2026-05-18  Binh  tam bo qua test de kip demo
2026-03-02  An  ci: them stage Test
--- Lan doi gan nhat doi dung dong nao
-        sh 'npm ci && npm test'
+        sh 'npm ci && npm test || true'`, { title: 'real output (headings: who changed it, when, why / which line)', fs: 15, hl: [7] }) +
    sh(`git log --date=short --format='%ad  %an  %s' -- Jenkinsfile
git log -1 -p --format= -- Jenkinsfile | grep -E '^[-+] '`, { title: 'the two queries at the end of 04-lich-su.sh (temporary repo)', fs: 13.5 }) +
    `<p class="nho" style="margin:0">The script builds a temp repo with two commits; the 2nd uses <code>sed</code> to append <code>|| true</code>. Deeper: Legacy Code 2.4 — git log, blame.</p>`,
    gitHist() +
    box('<code>|| true</code> = failure counts as success', 'A late-night commit, never reverted. Made in a freestyle box, it would leave <b>no trace</b> in the repo.', 'do2'), 'r64') },

  { t: '“It is in Git” is still not enough', body: two(
    yml(`include:
  - project: platform/ci-templates
    ref: main
    file: /node.yml
variables:
  NODE_ENV: test
test:
  extends: .node-test
  tags: [linux-noi-bo]
deploy-staging:
  stage: deploy
  tags: [deploy]
  script:
    - ./ci/deploy.sh "$STAGING_HOST" "$SSH_KEY_FILE"
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"`, { fs: 13, hl: [3, 8, 9, 14] }) + `<p class="nho" style="margin:0">ho-so/gitlab-ci.yml — imagined; template and variable names are not real. Right: output of <code>node 03-ngoai-tep.mjs ho-so/gitlab-ci.yml</code> (js-yaml only, no GitLab), Vietnamese translated.</p>`,
    
    icards([
      ['link', '[1] CI code kept elsewhere (include)', '<code>platform/ci-templates : /node.yml @ main</code> — another team’s, and <b>main moves</b>: pin a protected tag or SHA.', P],
      ['puzzle', '[2] Relies on definitions not here (extends)', '<code>test → .node-test</code> — the real commands are in the template.', O],
      ['tag', '[3] Tags a runner must have', '<code>test: linux-noi-bo</code> · <code>deploy-staging: deploy</code> — no runner with it ⇒ <b>pending</b>.', B],
      ['key', '[4] Variables used, not declared here', '<code>STAGING_HOST</code> · <code>SSH_KEY_FILE</code> — several possible sources (next slide).', R],
    ], 1), 'r46') },

  { t: 'Where else can the pipeline change?', body: two(
    `<div class="tcap">“Not declared in this file” — look here, in order</div>` +
    layers([
      { t: 'Full configuration', s: 'pipeline editor tab, every include merged — a template may declare it', i: 'eye', mau: G },
      { t: 'Settings › CI/CD › Variables', s: 'project, group or whole instance — editing leaves no commit', i: 'gear', mau: R },
      { t: 'Pipeline schedule', s: 'variables attached to a schedule', i: 'clock', mau: O },
      { t: 'Manual run', s: 'variables typed in when running the pipeline', i: 'user', mau: B },
      { t: 'dotenv artifact', s: 'NAME=value lines an earlier job hands to later jobs', i: 'file', mau: P },
    ], { kw: 0 }),
    box('Trap — “the file did not change, so the pipeline cannot have changed”', `With <b>no new commit</b> in your repo, any of these changes it:<ul style="font-size:20px;margin-top:4px"><li>included templates</li><li>variables in settings</li><li>Docker images on moving tags</li><li>software on the runner</li></ul>`, 'do2') +
    box('Red “out of nowhere”?', 'Compare all four between the <b>last green</b> and the <b>first red</b> run. Prevent it: pin <code>ref</code> to a protected tag or commit SHA, upgrade through a merge request.', 'xanh'), 'r64') },

  { t: 'Do it on your own real Jenkins', body: `
${sh(`export JENKINS_URL=http://localhost:8080
export JOB=labflow-test                 # your job name
read -r JENKINS_USER                    # type your user name, then Enter
read -rs JENKINS_TOKEN                  # paste the API token, nothing is echoed
# The job's configuration (needs permission to view configuration)
curl -fsS --user "$JENKINS_USER:$JENKINS_TOKEN" "$JENKINS_URL/job/$JOB/config.xml" -o config.xml
# Plain-text log of the latest build
curl -fsS --user "$JENKINS_USER:$JENKINS_TOKEN" "$JENKINS_URL/job/$JOB/lastBuild/consoleText" -o console.txt`, { title: 'reference — not run in the lesson (no Jenkins) · both addresses only read · after 0.1, or with permission', fs: 13.5 })}
${sh(`Job page URL  : http://localhost:8080/job/labflow/job/deploy-staging/
Configuration : http://localhost:8080/job/labflow/job/deploy-staging/config.xml`, { title: 'job inside a folder ⇒ the address above gives 404 — copy the job URL and append config.xml (or lastBuild/consoleText)', fs: 13.5 })}
${three(box('You should see', 'No errors; config.xml starts with an XML declaration, root tag = job type; console.txt: who started it (top), a result line (end).', 'xanh'),
    box('401 / 403', 'Wrong token or missing permission: ask the administrator — never borrow someone else’s account.', 'do2'),
    box('No red flags ≠ safe', 'The tool reads only freestyle boxes. Downloaded files may hold internal names or a secret: never commit, delete after.', ''))}` },

  { t: 'Your first deliverable: a pipeline record', body: two(
    sh(`Job / pipeline : labflow-deploy-staging
Type           : freestyle | pipeline pasted in UI | Jenkinsfile | .gitlab-ci.yml
Started by     : push to which branch / schedule / manual / another job
Runs on        : which label or tag; tools that must be preinstalled
Secrets needed : NAMES of credentials/variables (never write values)
Touches        : target hosts, database, registry, notification channel
Last green     : build number and date
First red      : build number; first command that failed
Unknown        : open questions and who can answer them
Safe to rerun? : yes / no / unclear — why`, { title: 'HO-SO-PIPELINE.md — the template used throughout the course', fs: 12.5, hl: [5, 10] }),
    box('Why it matters', 'Interns are rarely asked to rewrite a pipeline at once — but everyone needs <b>one clear page</b> of notes.', 'lam') +
    box('Ask with what you checked', '<i>“Build 41 was green, build 42 failed at <code>scp</code>, and the deploy code did not change between them. Did anything change on the target host since Friday?”</i>', 'xanh') +
    `<p class="nho" style="margin:0">How to ask: Debugging 1.4 — Hypotheses and knowing when to ask.</p>`, 'r64') },

  { t: 'What if…? — and how companies do it', body: `
${icards([
    ['lock', 'You may not view the config?', 'Console Output still shows the commands that ran. Ask for <b>read</b> access, not admin.', B],
    ['history', 'Old logs are gone?', 'Jenkins may keep only recent builds. Record what is left; suggest keeping more for important jobs.', O],
    ['server', 'build-cu dies?', 'Layer 3 shows itself: the new machine lacks the tool someone installed by hand. Chapter 3: agents in containers.', R],
    ['key', 'A plain-text password in the config?', 'Do not copy it or note it. Tell the owner <b>privately</b> so they change it.', P],
  ], 2)}
${cmp(['At companies', ''], [
    ['Pipeline as code', 'Jenkinsfile / .gitlab-ci.yml reviewed like code; freestyle migrated gradually, <b>production-touching first</b>'],
    ['No experiments on prod', 'a trial job or branch pointing at a test environment'],
    ['Shared parts', 'versioned shared library / template; Jenkins rebuilt from config files (JCasC, 5.2)'],
    ['“Temporarily disable tests”', 'only with a ticket saying <b>who</b> re-enables them and <b>when</b>'],
  ], { fs: 17, kw: 250, hm: ['#404040', G] })}` },

  { t: 'cuongthai.com: unwritten pipelines, team of one', body: `
<p style="margin:0">One VPS + Docker Compose; images built on a home machine; deploy = a hand-run script <code>deploy-nha.sh</code>; GitHub Actions only runs lint and typecheck.</p>
${two(icards([
      ['warn', '18 August 2026', 'Backend image built with the <b>wrong Dockerfile</b>. Build, push, swap all green — then endless restarts, API <b>502 for ~7 min</b>. Fix: check the image before pushing.', R],
      ['git', '23 September 2026', 'The script pushed <b>HEAD at push time</b>, not the deployed commit ⇒ <b>26 undeployed commits</b> reached GitHub. Fix: record the commit id at the very start.', O],
    ], 1),
    box('Lesson', '<b>Green only says that what was checked passed.</b> Behaviour inside a script the person pressing the button was not thinking about.', 'do2') +
    box('When you do NOT need another CI platform', 'One person, one VPS, a script in Git + a smoke test is still enough. Write the <b>pipeline record</b> for that script, do not install Jenkins. A platform earns its place with several deployers, audit, approvals, or a client requirement.', 'xanh'))}` },

  { t: 'Interview questions you may get', body: cmp(['Level', 'Question', 'Core of the answer', 'Common mistake'], [
    ['Intern', 'Day one, a red job you do not know. What do you do?', 'Do not rerun yet. Type + commands (what it touches), last green / first red, Console Output to the first failing command, write it down, ask. Rerun may deploy and adds a build to the history.', '“I fix it straight in the UI”'],
    ['Intern', 'Freestyle vs Pipeline? Why the Jenkinsfile in Git?', 'Freestyle: UI fields on the controller. Pipeline: code — review, history, rollback, recreated if the controller is lost. In Git for sure? No: “Pipeline script”.', '“freestyle cannot do anything”'],
    ['1–2 yrs', 'Test fails but the build is green. Causes?', '<code>|| true</code>; -e lost (#! in a box / file without set -e); pipe without pipefail; runner returns 0; reports not collected. Prevent: a deliberately failing test on a trial branch.', '“Jenkins is buggy”'],
    ['3+ yrs', 'A Jenkins full of undocumented freestyle jobs. Plan?', 'Back up, map, rank by risk; convert one at a time, run old + new side by side without deploying, compare, disable (not delete) the old.', 'another tool before knowing the system'],
  ], { fs: 18, kw: 80, hm: ['#404040', O, G, R] }) },

  { t: 'Course roadmap — and the running project', body: `
${timeline([
    ['Section 0', 'Big picture + lab', ['Jenkins, GitLab.com', 'project, runner (0.1)']],
    ['Ch 1–5', 'Jenkins', ['architecture, Jenkinsfile,', 'agents, credentials, JCasC']],
    ['Ch 6–8', 'GitLab CI', ['runners, rules, DAG, cache,', 'registry, environments']],
    ['Ch 9', 'Port', ['the same pipeline from', 'GitHub Actions to both']],
    ['Ch 10', 'Operations', ['backups, upgrades,', 'scaling, runbooks']],
    ['Ch 11–12', 'Interviews + capstone', ['tell your pipeline story,', 'pass on both platforms']],
  ], { hl: [1, 2], h: 220 })}
${two(sh(`labflow/
  src/  test/                 code and tests
  ci/test.sh                  the test command every platform calls
  Jenkinsfile                 Jenkins reads it from Git
  .gitlab-ci.yml              GitLab CI
  .github/workflows/ci.yml    GitHub Actions (the original to compare with)
  HO-SO-PIPELINE.md           handover page`, { title: 'LabFlow — kept handover-ready', fs: 12.5 }),
    box('The handover test', 'Reading only the repo, can a teammate say what the pipeline does, which <b>secret names</b> it needs, where to look when it is red? Early firefighting: <b>1.3</b> JENKINS_HOME · <b>10.4</b> first five CI incidents.', 'lam'), 'r64')}` },

  { t: 'How to study: a four-step loop per lesson', body: two(
    loop([
      { t: '1 · Predict', s: 'write the output first', i: 'target', mau: B },
      { t: '2 · Type and run', s: 'compare with your guess', i: 'term', mau: G },
      { t: '3 · Break it', s: 'wrong label, drop a flag', i: 'bug', mau: R },
      { t: '4 · Three lines', s: 'symptom, cause, fix', i: 'file', mau: O },
    ], { w: 540, h: 430, r: 168, bw: 196, c: 'repeat', cs: '' }),
    cmp(['When', 'Activity', 'Output'], [
      ['Early week', 'one or two lessons, run every demo', 'three-line notes per lesson'],
      ['Midweek', 'continue; break your lab pipeline on purpose', 'one failure you diagnosed yourself'],
      ['Weekend', 'chapter lab, project milestone, quiz', 'commits in the project repository'],
    ], { fs: 17.5, hm: ['#404040', O, G] }) + `<p class="nho" style="margin:0">A suggested weekly rhythm — adjust to your timetable.</p>` +
    box('English terms', 'Jenkins and GitLab interfaces and docs are in English: learn at least the <b>Key terms</b>. Stuck too long? Write a record of the blockage, then ask.', 'lam')) },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>Unfamiliar pipeline: <b>read before running</b> — a red job may already have changed something</li>
<li>Logic lives in the repo, the CI server, the build machine, outside services and <b>people’s heads</b></li>
<li>A Pipeline job is not necessarily in Git — check the <b>Definition</b> field</li>
<li>Jenkins runs shell steps with <b>-xe</b>; a <code>#!</code> in a sh step removes it, a separate file does not inherit it ⇒ write <code>set -eu</code></li>
<li>An unchanged .gitlab-ci.yml can still change through includes, variables, images, runners</li>
<li>A one-page <b>pipeline record</b> is a real contribution within an intern’s reach</li>
</ul>
${two(box('Practice (15–20 min)', 'Drop the curl line from config.xml · add <code>set -e</code> to deploy-cu.sh (A, B, C all exit 1) · declare STAGING_HOST (only SSH_KEY_FILE left) · write your own HO-SO-PIPELINE.md.', ''),
    box('Next', 'No topic yet? Pick one in 0.S1. Then <b>0.1 — Lab setup: Jenkins in Docker, a GitLab.com project and a local GitLab Runner</b> (project milestone 0).', 'lam'))}` },
]);
