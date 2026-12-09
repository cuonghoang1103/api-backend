/**
 * jgc-01-3 — Jenkins & GitLab CI · Chapter 1 · Lesson 1.3 "JENKINS_HOME: where jobs, builds and secrets live"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-1-3) — bản chữ EN: slide-jgc/src/jgc-1-3-jenkins-home.txt.
 * Output thật chép từ bài (00-dung-nha, 02-doc-job, 01-soi-dia, 03-giu-build, 04-ba-lop-khoa, 06-dien-tap) — chữ tiếng Việt vẽ lại
 * tiếng Anh / thành biểu đồ, GIỮ NGUYÊN mọi con số. df/du, docker run trên lab: bài KHÔNG chạy ⇒ "reference".
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, kw, ic, icards, cmp, layers, steps, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-01-3', code: 'JGC 1.3', title: 'JENKINS_HOME: where jobs, builds and secrets live', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, nhiều dòng chữ. */
const flowM = (items, { w = 1110, h = 150, fs = 19, sfs = 15, gap = 34 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmF" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    if (it.i) s += ic(it.i, { x: x + 12, y: 13, s: 28, m });
    s += `<text x="${x + (it.i ? 46 : bw / 2)}" y="35" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    let y = 62;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmF)"/>`;
  });
  return s + '</svg>';
};

/* 01-soi-dia.mjs: MiB theo loại (thanh ngang). */
const diaChart = () => {
  const d = [['saved artifacts', 7.81, R], ['build history (log, build.xml)', 1.76, O], ['workspace', 1.46, GR], ['re-downloadable (war, cache, tools)', 0.88, GR],
    ['unpacked plugins', 0.59, GR], ['plugin packages (.jpi/.hpi)', 0.29, B], ['configuration', 0.00, G], ['secrets/', 0.00, G]];
  const W = 640, rh = 36, lw = 290, H = d.length * rh + 6, k = (W - lw - 90) / 7.81;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  d.forEach(([t, v, m], i) => {
    const y = 3 + i * rh, w = Math.max(3, v * k);
    s += `<text x="${lw - 10}" y="${y + 23}" text-anchor="end" font-size="15.5" fill="#333">${esc(t)}</text>`;
    s += `<rect x="${lw}" y="${y + 5}" width="${w}" height="${rh - 10}" rx="5" fill="${m}"/>`;
    s += `<text x="${lw + w + 8}" y="${y + 23}" font-size="15.5" font-weight="800" fill="${m}">${v.toFixed(2)} MiB</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Jenkins architecture', bai: '1.3' }, [
  { cover: true, t: 'JENKINS_HOME: where jobs,<br>builds and secrets live', sub: 'A company’s whole Jenkins is one directory —<br>lose it and you lose jobs, history and secrets.' },

  { t: '“No space on disk” — delete nothing blindly', body: two(`
${box('First-week situation', 'Chat: <i>“Jenkins cannot build, it reports no space on disk.”</i> Mentor: <i>“See what is eating the disk, but delete nothing blindly.”</i> You must know which parts are <b>throwaway</b> and which can <b>never be recovered</b>.', 'do2')}
${box('The dispatch office’s filing cabinet + safe', 'Route procedures, the log of every ride, the keys to the safe — all in JENKINS_HOME. No separate database by default: <b>files and directories, mostly XML</b>. With GitHub Actions, GitHub keeps history and secrets; with Jenkins, <b>your team</b> does.', 'lam')}`,
    cmp(['Installation', 'Default JENKINS_HOME'], [
      ['Docker (this lab)', '<code>/var/jenkins_home</code>'],
      ['Linux packages', '<code>/var/lib/jenkins</code> (Debian/Ubuntu, RHEL, Fedora, openSUSE)'],
      ['jenkins.war', '<code>~/.jenkins</code>'],
      ['Windows installer', '<code>C:\\ProgramData\\Jenkins\\.jenkins</code>'],
    ], { fs: 16, kw: 0, hm: ['#404040', B] }) +
    box('Do not guess', 'Manage Jenkins → System → <b>Home directory</b> shows the real path; the JENKINS_HOME variable can move it.', 'xanh') +
    box('Already covered — Docker 7.5 · Linux 10.1', 'Kept data lives in a volume, backed up + restorable; measure before deleting. New: <b>what is inside</b>.', '')) },

  { t: 'The directory map: what each drawer holds', body: two(
    layers([
      { t: '*.xml at the root', s: 'global config: config.xml; credentials.xml = the shared store’s credentials; plugins’ own XML', i: 'file', mau: B },
      { t: 'jobs/', s: 'one directory per job: config.xml, nextBuildNumber, builds/', i: 'folder', mau: O },
      { t: 'secrets/', s: 'encryption keys: master.key, hudson.util.Secret and a few others', i: 'key', mau: R },
      { t: 'plugins/', s: '.jpi/.hpi packages + the directories unpacked from them', i: 'puzzle', mau: P },
      { t: 'nodes/ · users/', s: 'agent configuration and internal user accounts', i: 'user', mau: G },
      { t: 'workspace/ · war/ · cache/ · tools/', s: 'rebuildable: built-in-node checkouts, unpacked Jenkins, downloads', i: 'trash', mau: GR },
    ], { kw: 0 }),
    sh(`jobs/
  labflow-test/
    config.xml
    nextBuildNumber
    builds/1/ … builds/10/
  doi-web/                  ← a Folder
    config.xml
    jobs/
      labflow-deploy/
        config.xml
        builds/1/ … builds/40/`, { title: 'folders nest: job labflow-deploy in folder doi-web', fs: 13.5, hl: [6, 9] }) +
    box('Not here', 'The workspace of a build running on an <b>agent</b> is on the agent.', 'lam'), 'r64') },

  { t: 'Step 1: a fake JENKINS_HOME to practise on', body: two(
    sql(`put('config.xml', '<hudson><numExecutors>0</numExecutors></hudson>\\n');
put('credentials.xml', '<!-- gia: noi cat credential cua kho System -->\\n');
put('secrets/master.key', 'khoa-gia-khong-dung-that\\n');
put('secrets/hudson.util.Secret', 'khoa-gia-da-ma-hoa\\n');
put('nodes/agent1/config.xml', '<slave><name>agent1</name></slave>\\n');
put('users/admin_123/config.xml', '<user/>\\n');
put('plugins/git.jpi', kib(300));
put('plugins/git/WEB-INF/classes.bin', kib(600));
put('war/jenkins-giai-nen.bin', kib(900));
put('workspace/labflow-test/node_modules.bin', kib(1500));
// ...
job('jobs/labflow-test', pipelineXml, 10, 20, 0);
put('jobs/doi-web/config.xml', '<com.cloudbees.hudson.plugins.folder.Folder/>\\n');
job('jobs/doi-web/jobs/labflow-deploy', freestyleXml, 40, 40, 200);`, { lang: 'javascript', fs: 12.5, hl: [12, 14] }),
    box('00-dung-nha.mjs (“build the home”)', 'A tree <b>laid out like Jenkins</b> in <code>b13/nha/</code> — fake contents, made-up sizes, NOT from Jenkins.', 'lam') +
    `<div class="tcap">job(dir, xml, builds, logKiB, artifactKiB)</div>` +
    cmp(['Job', 'Builds', 'Log', 'Artifact'], [
      ['labflow-test', '10', '20 KiB', '—'],
      ['labflow-deploy', '40', '40 KiB', '200 KiB'],
    ], { fs: 15, kw: 0, hm: ['#404040', B, B, R] }) +
    sh(`$ node 00-dung-nha.mjs
built a fake JENKINS_HOME in directory nha/`, { title: 'real output (translated)', fs: 13 }) +
    `<p class="nho" style="margin:0">Excerpt: “// ...” = helpers + two job XMLs left out · “gia” = fake.</p>`, 'r64') },

  { t: 'A job’s config.xml: what you click ends up here', body: `
${sql(`<?xml version='1.1' encoding='UTF-8'?>
<flow-definition plugin="workflow-job">
  <description>Test LabFlow</description>
  <properties>
    <jenkins.model.BuildDiscarderProperty>
      <strategy class="hudson.tasks.LogRotator">
        <daysToKeep>-1</daysToKeep>
        <numToKeep>10</numToKeep>
        <artifactDaysToKeep>-1</artifactDaysToKeep>
        <artifactNumToKeep>3</artifactNumToKeep>
      </strategy>
    </jenkins.model.BuildDiscarderProperty>
  </properties>
  <definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps">
    <scriptPath>Jenkinsfile</scriptPath>
  </definition>
</flow-definition>`, { lang: 'xml', fs: 11.5, hl: [2, 6, 15] })}
${flowM([
    { t: '1 · Save on the web', mau: B, l: ['Jenkins changes the config', 'it holds in memory'] },
    { t: '2 · config.xml written', mau: O, l: ['the file on disk is', 'rewritten — Git knows nothing'] },
    { t: '3 · A build runs', mau: G, l: ['builds/<number>/ created', 'for the log and result'] },
    { t: '4 · Controller restarts', mau: N, l: ['Jenkins rereads the XML', 'to rebuild everything'] },
  ], { h: 96, fs: 17, sfs: 13.5, gap: 28 })}
${two(box('Read three places', '<b>flow-definition</b> = Pipeline (<b>project</b> = Freestyle) · <b>scriptPath</b> · <b>LogRotator</b>.', 'lam'),
    box('Hand-edited config.xml?', 'Unknown until a restart or <b>Reload Configuration from Disk</b> — a web <b>Save</b> before that overwrites it.', 'do2'))}` },

  { t: 'Step 2: survey every job quickly', body: two(
    sh(`$ node 02-doc-job.mjs nha
doi-web  [Folder]
doi-web/labflow-deploy  [Freestyle]
    the work lives in  in XML: ./deploy.sh staging
    history kept       NO LIMIT on build count or days in the job's config.xml
labflow-test  [Pipeline]
    the work lives in  Git: Jenkinsfile
    history kept       10 build`, { title: 'real output · Vietnamese labels translated', fs: 13, hl: [4, 5] }) +
    sql(`const where = tag(xml, 'scriptPath') ? \`Git: \${tag(xml, 'scriptPath')}\`
  : tag(xml, 'command') ? \`trong XML: \${tag(xml, 'command').split('\\n')[0]}\`
  : tag(xml, 'script') ? 'trong XML: Pipeline script dán tay' : 'không rõ';`, { lang: 'javascript', fs: 12 }) +
    `<p class="nho" style="margin:0">Core of 02-doc-job.mjs — text matching, not a real XML parser; no Multibranch branch jobs. In config.xml <b>-1 = no limit of that kind</b>.</p>`,
    box('The worrying line', '<b>doi-web/labflow-deploy</b>: the deploy command exists <b>only in XML</b> on the controller — nobody can review it — and no history limit. Into Git: lesson 1.4.', 'do2') +
    box('Trap — “all Jenkinsfiles are in Git, so a lost Jenkins can be rebuilt”', 'A Jenkinsfile only describes the steps. Repo URL, UI triggers, credentials, permissions, plugin settings, build numbers live in JENKINS_HOME.', 'do2') +
    box('Avoid it', 'List “if this volume vanished, what could I retype from Git?” — the rest is <b>backup material</b>.', 'xanh'), 'r64') },

  { t: 'Build history eats the disk', body: `
${two(layers([
      { t: 'builds/&lt;n&gt;/log', s: 'the Console Output text', i: 'file', mau: O },
      { t: 'builds/&lt;n&gt;/build.xml', s: 'result, timing', i: 'list', mau: B },
      { t: 'builds/&lt;n&gt;/archive/', s: 'artifacts — result files kept afterwards (a built package)', i: 'box', mau: R },
    ], { kw: 0 }), box('A job without a limit keeps growing', 'Each build adds a directory. Linux already has <code>df</code> and <code>du</code> — the Jenkins machine usually has no Node. These commands only <b>read</b>.', 'lam'), 'r64')}
${sh(`JENKINS_HOME=/var/lib/jenkins   # replace with the Home directory path
df -h "$JENKINS_HOME"                       # free space on the disk holding it
du -sh "$JENKINS_HOME"/* | sort -h          # which part is largest (listed last)
du -sh "$JENKINS_HOME"/jobs/* | sort -h     # which job or folder is largest`, { title: 'reference — on a real controller; changes and deletes nothing', fs: 14 })}
${three(box('Folders', 'doi-web is one line; go down with <code>…/jobs/doi-web/jobs/*</code>.', ''),
    box('Which disk is full?', '“No space left” in a build may be the <b>agent’s</b> disk (workspace). Console Output: <b>Running on …</b> ⇒ <code>df -h</code> there.', 'do2'),
    box('Permission denied?', 'Totals are incomplete — ask the machine’s owner. du on a huge dir is slow and loads the disk.', 'lam'))}` },

  { t: '01-soi-dia.mjs: which job, which kind of data', body: two(
    `<div class="tcap">By kind — node 01-soi-dia.mjs nha (fake directory; reads sizes only)</div>` + diaChart(),
    `<div class="tcap">By job (builds/ only)</div>` +
    cmp(['Size', 'Builds', 'Job'], [
      ['<b class="do">9.38 MiB</b>', '40', 'doi-web/labflow-deploy'],
      ['0.20 MiB', '10', 'labflow-test'],
    ], { fs: 17, kw: 0, hm: ['#404040', B, O] }) +
    box('The answer a mentor needs', '<b>Which job, which kind of data</b> — not “the disk is full”. Artifacts first; almost all of builds/ belongs to one job.', 'xanh') +
    `<p class="nho" style="margin:0">Real output, Vietnamese group names translated, same MiB figures.</p>`, 'r64') },

  { t: 'Limiting history: buildDiscarder', body: `
${jf(`pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '50', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}`, { fs: 13, hl: [4] })}
<p class="nho" style="margin:0">Reference — needs Jenkins (the keep/delete rule is simulated next). The rule lives in the Jenkinsfile, so Jenkins learns it only <b>after a run has read that file</b>. Full options syntax: 2.2.</p>
${two(cmp(['Setting', 'Keeps'], [
      ['numToKeepStr', 'how many builds keep their <b>log</b>'],
      ['artifactNumToKeepStr', 'how many keep <b>artifacts</b>'],
      ['daysToKeepStr …', 'limit by <b>age</b> instead (also artifactDaysToKeepStr)'],
    ], { fs: 16, kw: 0, hm: ['#404040', B] }),
    box('Some builds are never deleted by the rule', '“<b>Keep this build forever</b>”, the <b>last successful</b> (UNSTABLE counts), the <b>last stable</b> (SUCCESS only), a build <b>still running</b>.', 'xanh'))}` },

  { t: 'What logRotator keeps and deletes', body: `
<div class="tcap">03-giu-build.mjs — SIMULATED (LogRotator.java) · numToKeep=3, artifactNumToKeep=1 · newest first · translated</div>
${two(cmp(['Build', 'Result', 'Action'], [
    ['#8', 'FAILURE', '<span class="xanh">keep log + artifact</span>'],
    ['#7', 'FAILURE', '<span style="color:#b85a2b;font-weight:700">keep log, delete artifact</span>'],
    ['#6', 'UNSTABLE', '<span class="xanh">keep log + artifact</span> (protected: last successful)'],
    ['#5', 'FAILURE', '<span class="do">DELETE the whole build</span>'],
    ['#4', 'SUCCESS', '<span class="xanh">keep log + artifact</span> (protected: last stable)'],
    ['#3', 'FAILURE', '<span class="do">DELETE the whole build</span>'],
    ['#2', 'SUCCESS', '<span class="do">DELETE the whole build</span>'],
    ['#1', 'SUCCESS', '<span class="xanh">keep log + artifact</span> (protected: keep forever)'],
  ], { fs: 14.5, kw: 0, hm: ['#404040', B, G] }),
    box('#4 and #1', 'Older than the 3-build limit, still there: “keep 3” with <b>5 directories</b> is normal.', 'lam') +
    box('ASSUMED: 20 builds/day, 30 days, log 1 MiB, artifact 80 MiB', 'no limit: <b class="do">47.5 GiB</b><br>numToKeep=50, artifactNumToKeep=5: <b class="xanh">450 MiB</b> (protected builds not counted)', '') +
    box('Do not rm -rf while it runs', 'Jenkins holds the list in memory. Delete via <b>Delete build</b> or a rule; cut <b>artifacts</b> first.', 'do2'), 'r64')}` },

  { t: 'secrets/ and credentials.xml: keys wrapping keys', to: true, body: `
${flowM([
    { t: 'secrets/master.key', i: 'key', mau: R, l: ['ROOT key — stored on disk', 'UNENCRYPTED; opens the layer below'] },
    { t: 'hudson.util.Secret', i: 'lock', mau: O, l: ['DATA key — encrypted', 'by master.key'] },
    { t: 'credentials.xml', i: 'file', mau: B, l: ['encrypted secret — the', '{…} string in the XML'] },
    { t: 'during a build', i: 'play', mau: G, l: ['plain text — decrypted and', 'handed to the step needing it'] },
  ], { h: 116, fs: 16.5, sfs: 13.5, gap: 28 })}
${two(box('A safe holding the drawer keys…', '…and the safe’s key hangs <b>in the same room</b>. AES (one key locks and unlocks). It protects against <b>one XML file</b> leaking by accident — not against someone who can read the <b>whole directory</b>.', 'do2'),
    box('Per Jenkins’ security docs', 'master.key does not protect against attackers with direct access to it; <code>secrets/</code> readable + writable <b>only by the Jenkins account</b>. Some credential types use further keys there ⇒ back up the <b>whole</b> directory. Folder credentials live in the folder’s config.', 'lam'))}` },

  { t: '04-ba-lop-khoa.mjs: three layers, two outcomes', body: `
${sql(`const masterKeyFile = crypto.randomBytes(32).toString('hex');
const dataKey = crypto.randomBytes(16);
const secretKeyFile = seal(toKey(masterKeyFile), dataKey);
const password = 'mat-khau-gia-' + crypto.randomBytes(3).toString('hex');
const credentialValue = '{' + seal(dataKey, Buffer.from(password)).toString('base64') + '}';
// ...
restore('có đủ master.key + khoá dữ liệu + credentials.xml', masterKeyFile);
restore('thiếu master.key (Jenkins mới tự sinh khoá khác)  ', crypto.randomBytes(32).toString('hex'));`, { lang: 'javascript', fs: 13, hl: [7, 8] })}
${sh(`in credentials.xml you see: {H493rI3s4gCApk9Udbxgxi+aXOt2RbwyxM57+dgW2pOSmVzJhY4s5a+vjaGZSlcx}
master.key + data key + credentials.xml -> read back: mat-khau-gia-8befd5
master.key missing (new Jenkins makes another) -> CANNOT decrypt`, { title: 'real output · Vietnamese translated · excerpt above leaves out seal/open (AES-128-CBC) · SIMULATED, not Jenkins’ real format', fs: 13.5, hl: [2, 3] })}
${two(vsd('<p style="margin:0;font-size:19px"><b>Operations:</b> jobs return, secrets cannot be read — <b>each entered again</b>.</p>',
      '<p style="margin:0;font-size:19px"><b>Attacker:</b> with the full set there is <b>nothing to crack</b>.</p>', 'Missing master.key', 'All three files'),
    box('Two halves of one fact', 'The design that makes a lost root key fatal makes a <b>stolen</b> directory fully readable. The {…} string differs every run (random key + IV).', 'lam'), 'r64')}` },

  { t: 'The attacker’s view: reading files is enough', body: two(
    icards([
      ['bug', 'CVE-2024-23897 · 24/01/2024 · Critical', 'The built-in CLI replaced an argument <code>@path</code> with the file’s contents. Overall/Read: whole files; without it: the first few lines; binary key files too, with some limits. Several routes to <b>remote code execution</b>.', R],
      ['check', 'Fixed', 'Jenkins <b>2.442</b>, LTS <b>2.426.3</b> or <b>2.440.1</b>; temporary workaround: disable CLI access.', G],
    ], 1),
    steps(['<b>Patch by advisory</b> — the controller collects all the company’s keys',
      '<b>No builds on the controller</b> (1.2): one sh line reads what Jenkins reads',
      '<b>Administer</b> is huge: the Script Console can decrypt configured credentials (4.3)',
      '<b>A backup is a safe too</b>: abusable even without secrets/ — restrict readers, encrypt']) +
    box('Suspect the controller was read?', 'Patching is not enough: treat <b>every secret that ever lived there</b> as leaked and rotate it at the issuer.', 'do2')) },

  { t: 'What to back up, what to skip', body: two(
    cmp(['Part', 'Back up?', 'Why'], [
      ['root *.xml, jobs/**/config.xml, nodes/, users/', '<span class="xanh">Yes</span>', 'small; costliest to retype'],
      ['secrets/ except master.key', '<span class="xanh">Yes</span>', 'credentials cannot be decrypted without it'],
      ['secrets/master.key', '<span class="do">Yes, SEPARATELY</span>', 'docs: never in the same backup'],
      ['plugins/*.jpi, *.hpi', '<span class="xanh">Yes</span>', 'exact running versions'],
      ['jobs/**/builds/', 'team decision', 'if history is needed'],
      ['builds/*/archive/', 'if kept long', 'can be very large'],
      ['workspace/', 'usually no', 'can be checked out again'],
      ['war/, cache/, tools/, unpacked plugin dirs', 'No', 'downloaded / regenerated'],
    ], { fs: 15, kw: 0, hm: ['#404040', G, B] }),
    layers([
      { t: 'A · main archive', s: 'config, secrets/ without master.key, plugin packages, history worth keeping', i: 'box', mau: B },
      { t: 'B · root key, elsewhere', s: 'master.key — tiny, rarely changes; possibly held by someone else', i: 'key', mau: R },
      { t: 'C · restore drill', s: 'A + B bring up a test Jenkins: you can log in, credentials work', i: 'check', mau: G },
    ], { kw: 0 }) +
    box('Consistency', 'Copying while Jenkins writes may catch a half-written file: <b>snapshots</b> are best; in the lab, stop Jenkins briefly.', 'lam'), 'r64') },

  { t: 'Step 3: back up and drill on the fake directory', body: `
${sh(`# -prune = do not enter: war, cache, tools, workspace, unpacked plugins, master.key
find . \\( -path ./war -o -path ./cache -o -path ./tools -o -path ./workspace \\
  -o -path './plugins/*' -type d -o -path ./secrets/master.key \\) -prune \\
  -o \\( -type f -o -type l \\) -print > "$list"
tar -czf "$out/jenkins-home-$stamp.tgz" -T "$list"
cp secrets/master.key "$keys/master.key"`, { title: 'core of 05-sao-luu.sh (set -euo pipefail, umask 077) — main archive WITHOUT master.key, master.key stored apart', fs: 13.5, hl: [3, 6] })}
${two(cmp(['./06-dien-tap.sh — check (translated)', 'Result'], [
      ['main archive: 151 files', ''],
      ['main archive has no master.key', '<span class="xanh">PASS</span>'],
      ['main archive has no workspace, war', '<span class="xanh">PASS</span>'],
      ['every job’s config.xml present', '<span class="xanh">PASS</span>'],
      ['every build’s log present', '<span class="xanh">PASS</span>'],
      ['data key hudson.util.Secret present', '<span class="xanh">PASS</span>'],
      ['master.key present (FAILS until the key is returned)', '<span class="do">FAIL</span>'],
      ['-- return master.key from its separate place --', ''],
      ['master.key present', '<span class="xanh">PASS</span>'],
    ], { fs: 13.5, kw: 0, hm: ['#404040', G] }),
    box('The FAIL line is deliberate', 'It proves the main archive alone is <b>not enough</b>; only with master.key returned is the set complete. Both scripts pass shellcheck (exit code 0).', 'xanh') +
    box('Only the file list', 'Proves the list is right — <b>not</b> that Jenkins starts (step 4). Windows: WSL (Git Bash: MSYS_NO_PATHCONV=1, LF).', 'lam'), 'r64')}` },

  { t: 'Why the drill greps a file, not a pipe', body: `
${sql(`# write the list to a file, then grep: piping into grep -q under pipefail can report a false pass
tar -tzf "$archive" > dien-tap/ds.txt
check "gói chính không chứa master.key" '! grep -q "master.key" dien-tap/ds.txt'`, { lang: 'bash', fs: 14 })}
<p class="nho" style="margin:0">From 06-dien-tap.sh (“main archive has no master.key”). With a direct <code>! tar … | grep -q …</code>:</p>
${flowM([
    { t: '1 · grep -q matches', mau: B, l: ['and exits at once'] },
    { t: '2 · tar killed', mau: O, l: ['by SIGPIPE while', 'still writing'] },
    { t: '3 · pipefail', mau: R, l: ['marks the whole', 'pipeline failed'] },
    { t: '4 · ! inverts it', mau: R, l: ['“PASS” — although', 'master.key IS inside'] },
  ], { h: 110, fs: 18, sfs: 14.5 })}
${two(box('“It worked when I tried it” proves nothing', 'The larger the archive, the likelier; it also depends on the tar implementation.', 'do2'),
    box('Why so strict — GitLab.com, 31/01/2017', 'Per its postmortem, data on the primary database was accidentally removed and several backups <b>did not work as assumed</b>; the usable copy was a hand-made snapshot ~<b>6 hours</b> older. A backup never restored is only a <b>promise</b>.', 'lam'))}` },

  { t: 'Step 4: look at and back up your lab Jenkins', body: `
${sh(`docker run --rm -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s:ro" node:22-bookworm-slim node /s/01-soi-dia.mjs /h
docker run --rm -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s:ro" node:22-bookworm-slim node /s/02-doc-job.mjs /h`, { title: 'reference — first only LOOK, volume mounted read-only (:ro) · from jgc-lab/b13', fs: 11.5 })}
${box('You should see', 'Sizes by kind (incl. plugin packages and unpacked plugins); the jobs you created earlier. Volume name from compose.yaml — check <code>docker volume ls</code>. Done when you can say which job is a Pipeline reading Git and which lives only in XML.', 'xanh')}
${sh(`docker compose -f ../lab/compose.yaml stop jenkins
docker run --rm --user root --entrypoint bash \\
  -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s" jenkins/jenkins:2.580.3-jdk21 \\
  /s/05-sao-luu.sh /h /s/that/goi /s/that/khoa
docker compose -f ../lab/compose.yaml start jenkins`, { title: 'reference — then BACK UP · that/ holds the lab’s real secrets: keep it out of Git', fs: 13 })}
${box('You should see', '“main archive: … files”, a .tgz in that/goi, master.key in that/khoa (root-owned on Linux). Done when <code>tar -tzf that/goi/*.tgz</code> shows <b>no</b> line with master.key.', 'xanh')}` },

  { t: 'Restore into a second Jenkins — isolated', body: `
${sh(`docker volume create jgc_phuc_hoi
docker run --rm --user root --entrypoint bash \\
  -v jgc_phuc_hoi:/h -v "$PWD/that:/b:ro" jenkins/jenkins:2.580.3-jdk21 \\
  -c 'tar -xzf /b/goi/*.tgz -C /h && cp /b/khoa/master.key /h/secrets/ && chown -R 1000:1000 /h'
docker run --rm --name jgc-phuc-hoi -p 127.0.0.1:8081:8080 \\
  -v jgc_phuc_hoi:/var/jenkins_home jenkins/jenkins:2.580.3-jdk21
docker network connect jgc-lab_default jgc-phuc-hoi`, { title: 'reference — not run in the lesson · phuc-hoi = restore · last line in a 2nd terminal, before Ctrl+C (prints nothing on success)', fs: 13, hl: [4] })}
${two(box('You should see on 127.0.0.1:8081', 'Old account logs in, same job list, Credentials page lists the old entries. To prove a secret works, attach to the lab network and <b>reconnect agent1</b>. Then Ctrl+C, <code>docker volume rm jgc_phuc_hoi</code>, delete that/. Done when you wrote down <b>what was restored</b> and <b>what remains unchecked</b>.', 'xanh'),
    vsd('<p style="margin:0;font-size:18px">“Just start the restored copy to be sure” <b>next to production</b>: schedules, triggers, credentials, targets — it can run a deploy <b>a second time by itself</b>.</p>',
      '<p style="margin:0;font-size:18px">Drill on an <b>isolated</b> machine with no path to real systems. Lab network only.</p>', '✗ Trap', '✓ Avoid it'))}` },

  { t: 'What if…? — and how companies do it', body: two(
    icards([
      ['box', 'Container removed, volume kept?', 'Data remains. <code>down -v</code> removes volumes = your Jenkins.', R],
      ['git', 'Only Jenkinsfiles saved?', 'Credentials, permissions, history, freestyle jobs lost.', O],
      ['file', 'System config in Git too?', 'JCasC (5.2) — not build history. Backups, upgrades: 10.1.', B],
    ], 1) +
    box('cuongthai.com', 'No Jenkins; still: <b>if this disk dies, what cannot be rebuilt from Git?</b> 18/08/2026 a deploy died with <i>no space left on device</i>; a build cache once swelled on the PostgreSQL disk.', 'lam'),
    steps(['JENKINS_HOME on its <b>own disk</b> + capacity alert; watch agent disks too',
      'Which machine is full? <code>df</code>, <code>du | sort -h</code> before any deletion',
      'Retention rule everywhere; <b>Global Build Discarders</b>; artifacts ⇒ a repository (10.5)',
      'Automated backups, root key apart, scheduled restore drills; few with Administer',
      'Interns: find the hungry job, buildDiscarder via MR — never copy secrets/ to a laptop'])) },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Sample answer', 'Common mistake'], [
    ['Intern', 'What is in JENKINS_HOME?', 'System + job config (XML), build history + artifacts, plugins, agent + user config, keys in secrets/, encrypted credentials. Why Jenkinsfiles alone are not enough?', 'only “the jobs”'],
    ['Fresher', 'The Jenkins disk is full?', 'Measure by kind and by job: artifacts, logs, workspaces. buildDiscarder, delete through Jenkins, capacity alert. 7 builds kept with “keep 5”? forever + last successful + last stable.', '“rm -rf the builds directory”'],
    ['1–2 yrs', 'How do you back up Jenkins?', 'Config, jobs, plugins, secrets/; master.key apart; skip war, cache, workspace; consistent copy; restore on an isolated machine. Lost master.key ⇒ reissue credentials.', 'everything incl. master.key where anyone reads'],
    ['3+ yrs', 'Encrypted — why still sensitive?', 'Decryption keys on the same machine: filesystem read or Administer ⇒ plain text. Limit: patch, few admins, per-folder credentials, short-lived / external secrets (4.4).', '“it is encrypted, so it is safe”'],
  ], { fs: 18, kw: 80, hm: ['#404040', O, G, R] }) },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>JENKINS_HOME = the whole controller: config, jobs, history, plugins, keys — <b>mostly XML files</b></li>
<li>Saving on the web rewrites <b>config.xml</b> — Git knows nothing of it</li>
<li>History grows per build: measure <b>by kind and by job</b>, limit with <b>buildDiscarder</b>; protected builds stay</li>
<li>Keys wrap keys: lose <b>master.key</b> ⇒ re-enter every secret; read the whole directory ⇒ read every secret</li>
<li>Back up config, secrets/, plugin packages; <b>master.key apart</b>; skip war, cache, workspace</li>
<li>A backup counts only once you have <b>restored it</b> — on an isolated machine</li>
</ul>
${two(box('Practice (15–20 min)', 'Name the disk-hungry job + data kind · <code>keepForever: false</code> ⇒ #1 “DELETE the whole build” · explain the one FAIL · drop <code>-path ./secrets/master.key</code>: two lines flip (bad news!).', ''),
    box('Next', '<b>1.4 — Freestyle jobs vs Pipeline as code</b>: why clicked jobs cannot be reviewed, and how to migrate.', 'lam'))}` },
]);
