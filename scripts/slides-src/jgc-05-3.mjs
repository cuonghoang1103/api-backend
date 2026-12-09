/**
 * jgc-05-3 — Jenkins & GitLab CI · Chapter 5 · Lesson 5.3 "Plugins: power, dependency hell and security advisories"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s05-jenkins-at-team-scale.mjs › jgc-5-3-plugin.
 * Lệnh / Dockerfile / plugins.txt / Groovy chép nguyên. Output 01-do-thi, 02-canh-bao, 03-it-plugin, 04-at-file, 05-volume in
 * TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Số phiên bản, SECURITY-id, ngày
 * advisory: đúng như bài. Lệnh cần Jenkins/Docker: bài ghi "Not run" ⇒ terminal "reference" + câu "you should see".
 */
import { lamDeck, jf, yml, sh, two, three, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-05-3', code: 'JGC 5.3', title: 'Plugins: power, dependency hell and security advisories', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const hit = '<span class="do">AFFECTED</span>', ok = '<span class="xanh">ok</span>';

/* Đồ thị phụ thuộc (tên/phiên bản bịa của bài): chọn 3, cài 8. */
const depGraph = () => {
  const W = 1110, H = 270, bw = 230, bh = 46;
  const nodes = {
    'bao-chat': [20, 8, B, '5.0'], 'bao-cao-test': [440, 8, B, '1.8'], 'keo-ma': [860, 8, B, '7.1'],
    'http-chung': [150, 100, O, '3.2'], 'kho-khoa': [730, 100, O, '2.5'], 'bieu-do': [440, 100, O, '4.3'],
    'json-chung': [290, 192, O, '1.4'], 'giao-dien-chung': [590, 192, O, '2.2'],
  };
  const edges = [['bao-chat', 'http-chung', '≥3.0'], ['bao-chat', 'kho-khoa', '≥2.0'], ['keo-ma', 'http-chung', '≥2.0'], ['keo-ma', 'kho-khoa', '≥2.4'],
    ['bao-cao-test', 'bieu-do', '≥4.0'], ['http-chung', 'json-chung', '≥1.0'], ['bieu-do', 'json-chung', '≥1.1'], ['bieu-do', 'giao-dien-chung', '≥2.0']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="dg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#999"/></marker></defs>`;
  for (const [a, b, v] of edges) {
    const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
    const ax = x1 + bw / 2, ay = y1 + bh, bx2 = x2 + bw / 2, by = y2;
    s += `<path d="M${ax},${ay} C${ax},${ay + 26} ${bx2},${by - 26} ${bx2},${by - 3}" fill="none" stroke="#999" stroke-width="2" marker-end="url(#dg)"/>`;
  }
  for (const [n, [x, y, m, v]] of Object.entries(nodes)) {
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="${hx(m)}16" stroke="${m}" stroke-width="${m === B ? 2.6 : 1.8}"/>` +
      `<text x="${x + bw / 2}" y="${y + 29}" text-anchor="middle" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${m === B ? B : N}">${n} ${v}</text>`;
  }
  s += `<text x="1100" y="264" text-anchor="end" font-size="14" fill="#666"><tspan fill="${B}" font-weight="700">blue</tspan> = you chose · <tspan fill="${N}" font-weight="700">orange</tspan> = pulled in · each arrow carries a MINIMUM version (keo-ma needs kho-khoa ≥ 2.4)</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Jenkins at team scale', bai: '5.3' }, [
  { cover: true, t: 'Plugins, dependency hell<br>and security advisories', sub: 'Every plugin is code running inside the controller:<br>install few, pin them, patch from the advisories.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>What plugins give Jenkins, and why choosing <b>three</b> installs <b>eight</b></li>
<li>How to read a <b>security advisory</b> — including CVE-2024-23897</li>
<li>Audit a plugin list, match it against advisories, write an <b>upgrade plan with a way back</b></li>
</ul>
${two(box('First week of an internship', 'The admin page shows a row of yellow warnings. Lead: “Find out which are urgent and which can wait, report on Friday”. Pressing “update everything” at 4 p.m. is the fastest way to stop the whole team from building.', 'do2'),
    box('Analogy: aftermarket car parts', 'The stock car drives but does little; parts add abilities. Many parts make repairs harder, some clash with each other, and some leave a door open for thieves.', 'lam'))}
${icards([
    ['plug', 'Power', 'Git, Jenkinsfile, test reports, credentials, JCasC — mostly plugins.', B],
    ['layers', 'Dependency hell', 'One copy per plugin, no lockfile.', O],
    ['shield', 'Advisories', 'Five questions, then patch.', R],
  ], 3)}` },

  { t: 'A plugin is not an “action”', body: `
${cmp(['Question', 'Jenkins plugin', 'GitHub Actions action', 'GitLab include/component'], [
    ['Where does the code run?', '<b>in the controller</b> (parts sent to agents)', 'on the runner, in the calling job', 'configuration merged into the pipeline; jobs on runners'],
    ['Who picks the version?', 'the administrator, <b>for all jobs</b>', 'each workflow, in <code>uses:</code>', 'each project, by ref/version'],
    ['Two teams, two versions?', '<span class="do">not on one controller</span>', 'possible', 'possible'],
    ['What does a vulnerability reach?', '<span class="do">possibly the whole controller and its secrets</span>', 'the job using it + secrets it sees', 'depends on the jobs it is merged into'],
  ], { fs: 16, kw: 210, km: '#404040', hm: ['#404040', R, B, O] })}
${two(layers([
    { t: 'Team jobs', s: 'call steps (junit…)', i: 'file', mau: B },
    { t: 'Chosen plugins', s: 'steps, screens, logins', i: 'plug', mau: G },
    { t: 'Pulled-in plugins', s: 'you did not choose them', i: 'puzzle', mau: O },
    { t: 'Core + JENKINS_HOME', s: 'minimum core · secrets', i: 'server', mau: R },
  ], { kw: 0 }),
    box('↪ Web Security 8.4 · GitHub Actions 12.4', 'Each dependency is one more party to trust: remove what you can, pin what you keep — here inside a <b>running CI server shared by every team</b>, loaded into the controller process itself.', 'lam'))}` },

  { t: 'Dependency hell: pick three, receive eight', body: `
${depGraph()}
${two(cmp(['01-do-thi.mjs', 'Result'], [
    ['you chose 3, installed', '<b>8</b>: bao-chat, http-chung, json-chung, kho-khoa, bao-cao-test, bieu-do, giao-dien-chung, keo-ma'],
    ['shared', 'http-chung ← bao-chat, keo-ma · json-chung ← http-chung, bieu-do · kho-khoa ← bao-chat, keo-ma'],
  ], { fs: 15, kw: 160, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">b53/do-thi.json — INVENTED names and versions; SIMULATION, not Jenkins. ${TR}.</p>`,
    cmp(['Break it', 'BROKEN … because'], [
      ['A · downgrade kho-khoa to 2.1', 'keo-ma: kho-khoa 2.1 &lt; 2.4'],
      ['B · delete json-chung', 'http-chung, bieu-do: json-chung missing ⇒ keo-ma, bao-chat, bao-cao-test: their dependency did not load'],
    ], { fs: 15, kw: 200, km: '#404040', hm: ['#404040', R] }))}` },

  { t: 'Why a single upgrade spreads', body: `
${flow([
    { t: '1 · Upgrade one', s: 'only to fix one warning', mau: B },
    { t: '2 · Newer library', s: 'a shared library upgrades too', mau: O },
    { t: '3 · Newer core', s: 'now Jenkins itself must upgrade', mau: N },
    { t: '4 · Neighbour breaks', s: 'their job turns red, no change', mau: R },
  ], { h: 124, fs: 18.5 })}
${two(box('↪ Node.js 4.2 — semver and lockfiles', 'package.json says what you want, the lockfile records exactly what was installed. Jenkins differs twice: a controller holds <b>only one copy</b> of each plugin (npm allows nested copies), and <b>no lockfile</b> is generated for you.', 'lam'),
    box('Read the simulation', 'Downgrading a shared library breaks the plugin that needs a higher version. Deleting one at the bottom breaks the whole chain above it. The docs: removing a plugin file others require may stop the controller from <b>booting correctly</b>.', 'do2'))}
${box('Small, regular upgrades hurt less', 'Postpone them, and an urgent patch may drag along all four steps at the worst moment.', 'xanh')}` },

  { t: 'Know what you have installed', body: `
${sh(`export JENKINS_USER=admin
read -rs JENKINS_TOKEN && export JENKINS_TOKEN
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" \\
  'http://127.0.0.1:8080/pluginManager/api/json?tree=plugins[shortName,version,enabled]' \\
  | jq -r '.plugins[] | select(.enabled) | "\\(.shortName):\\(.version)"' \\
  | sort > da-cai-that.txt`, { title: 'way 1 — REST API with an API token (reference, no Jenkins on the authoring machine)', fs: 13.5 })}
${jf(`Jenkins.instance.pluginManager.plugins.sort { it.shortName }.each { println "\${it.shortName}:\${it.version}" }`, { fs: 13.5 })}
<p class="cap" style="margin:0">way 2 — the Script Console (administrators only; it can do anything — paste only code you understand). Also lists disabled plugins.</p>
${two(box('You should see', 'da-cai-that.txt (“really installed”): one short-name:version per line — <b>more lines than the plugins you remember choosing</b>. Empty ⇒ wrong token or missing permission.', 'xanh'),
    box('Done when', 'You can point to one plugin you never installed on purpose, and explain any difference between the two lists. The first task when you inherit a Jenkins.', 'lam'))}` },

  { t: 'Fewer plugins is safer: who uses what?', body: two(
    cmp(['03-it-plugin.mjs', 'Plugin', 'Found'], [
      ['USED', 'workflow-durable-task-step', 'step sh'],
      ['USED', 'workflow-scm-step', 'step checkout'],
      ['USED', 'junit · timestamper · ws-cleanup', 'junit · timestamps · cleanWs'],
      ['ASK AROUND', '<b>ansicolor · slack · htmlpublisher · docker-workflow</b>', '<span class="do">nobody seen calling it</span>'],
      ['CONFIG', 'configuration-as-code · matrix-auth · ssh-slaves', 'not visible in a Jenkinsfile'],
      ['called but not installed', '—', 'none'],
    ], { fs: 15.5, kw: 130, hm: ['#404040', B, B] }) + `<p class="cap" style="margin:0">Text check of one Jenkinsfile against a step → plugin table (b53/buoc-plugin.json), not Jenkins. ${TR}.</p>`,
    box('Attack surface', 'Each plugin adds screens, HTTP endpoints and code. An unused plugin is <b>still loaded</b> and can still be vulnerable.', 'do2') +
    box('ASK AROUND is not “uninstall”', 'It sees one Jenkinsfile only — not other repos, the shared library (5.1), freestyle jobs (1.4) or the plugins behind pipeline syntax. A list of questions for the teams.', 'lam'), 'r64') },

  { t: 'Disable, uninstall, purge', body: `
${cmp(['Action', 'What happens (Managing Plugins page)', 'When to use it'], [
    ['Disable', 'Jenkins still knows it is installed but does not start it; takes effect after restart', 'to find out whether anyone still needs it; easy to re-enable'],
    ['Uninstall', 'removes the plugin file; its configuration is <b>not</b> removed, Jenkins warns at boot about data it cannot load', 'after a quiet trial period while disabled'],
    ['Manage Old Data', 'page that purges leftover configuration', 'when you are sure you will not reinstall'],
  ], { fs: 19, kw: 200, km: '#404040', hm: ['#404040', B, G] })}
${flow([
    { t: 'ASK AROUND list', s: 'questions to the teams', mau: O },
    { t: 'Disable', s: 'restart, wait quietly', mau: B },
    { t: 'Uninstall', s: 'top of the chain first', mau: R },
    { t: 'Manage Old Data', s: 'only when sure', mau: '#777' },
  ], { h: 106, fs: 19 })}
${box('Top down', 'The UI only offers uninstall for plugins that <b>no other plugin depends on</b>. To remove one in the middle of a chain, remove from the top down.', 'lam')}` },

  { t: 'Reading a security advisory: five questions', to: true, body: two(
    steps([
      '<b>Do I have that component?</b> Compare with your exported list, pulled-in plugins included',
      '<b>Is my version in the range?</b> Read “up to and including”, watch for “except”',
      '<b>What permission does the attacker need?</b> No login needed is far more urgent',
      '<b>What conditions?</b> A feature must be on, a permission granted',
      '<b>A fix, or a temporary block?</b> Without a fix: disable, remove or isolate',
    ]),
    box('Where', '<b>jenkins.io/security/advisories</b>, RSS, the jenkinsci-advisories list; also inside Jenkins. <b>Subscribe</b>. Each entry: a SECURITY id, usually a CVE, a severity.', 'lam') +
    box('No fix?', 'Still published, with warnings in Jenkins and on the plugin site; in severe cases distribution stops. “No fix” = as of publication.', 'do2'), 'r64') },

  { t: 'Exercise: the advisory of 25 November 2026', body: two(
    icards([
      ['file', 'SECURITY-4429 · Configuration as Code · High', 'Affected 2134.ve13a_2fc90835 – 2147.v8a_8d38668c72, <b>except</b> 2140.2142.v3836c98f1b_30; needs Overall/SystemRead; fixed in 2148.v9d0c041b_a_13c.', R],
      ['gear', 'SECURITY-4075 · Gradle · High', 'Only controllers with Develocity Maven auto-injection enabled — question 4.', O],
      ['shield', 'SECURITY-4278 · Script Security · High', 'Sandbox bypass; needs permission to define and run sandboxed scripts, <b>plus</b> a suitable class on the classpath (“a rare case”).', B],
      ['shield', 'SECURITY-4152 · Pipeline: Groovy · High', 'Sandbox bypass; same permission, <b>no extra condition</b> of that kind.', P],
    ], 1),
    box('Question 3 — who has that permission?', 'Do not count only administrators: <b>whoever can edit a Jenkinsfile the controller runs</b> may be in this group (sandbox: 2.6).', 'do2') +
    box('Rank it', 'Both High — but on a Jenkins where many people edit Jenkinsfiles, <b>4152 before 4278</b> (fewer conditions). The lesson’s judgement, not the advisory’s; both have fixes, so one round is simplest.', 'xanh'), 'r64') },

  { t: 'Step by step: match your list against warnings', body: two(
    sh(`FROM jenkins/jenkins:2.580.1-jdk21
# plugins.txt
configuration-as-code:2147.v8a_8d38668c72
script-security:1436.v1082791135e4
workflow-cps:4403.v471713a_cea_19
git:5.11.0
assembla:1.4`, { title: 'b53/cu (“old”) — Dockerfile FROM + plugins.txt', fs: 13 }) +
    sh(`FROM jenkins/jenkins:2.580.3-jdk21
# plugins.txt
configuration-as-code:2156.v7733a_d4c8366
script-security:1436.1438.v3dc5ef7d16f2
workflow-cps:4403.4405.va_b_cdb_b_d0b_89f
git:5.11.0`, { title: 'b53/moi (“new”)', fs: 13 }),
    box('b53/canh-bao.json', 'Hand-copied, reduced from the advisories of 24 Jan 2024, 28 Oct 2026, 25 Nov 2026 and (assembla) warnings.json, read 8 Dec 2026. <b>Incomplete, will age.</b>', 'lam') +
    box('Versions are not plain semver', 'Many look like <code>4403.v471713a_cea_19</code> (a number, then a commit hash). b53/phien-ban.mjs compares the leading numbers — a shortcut, not Jenkins’ full algorithm.', '') +
    box('XXE (assembla)', 'XML External Entity: an XML parser tricked into opening a file or address the document names — “copy that server file into this spot”, and it obeys.', 'do2'), 'r46') },

  { t: 'Program 02: what the old set is exposed to', body: two(
    cmp(['node 02-canh-bao.mjs cu', 'Result'], [
      ['core 2.580.1', `${hit}: 2026-10-28 core advisory → LTS 2.580.2 / weekly 2.588`],
      ['configuration-as-code 2147…', `${hit}: SECURITY-4429 (arbitrary file read) → 2148.v9d0c041b_a_13c`],
      ['script-security 1436.v108…', `${hit}: SECURITY-4278 (sandbox bypass) → 1436.1438…`],
      ['workflow-cps 4403.v471…', `${hit}: SECURITY-4152 (sandbox bypass) → 4403.4405…`],
      ['git 5.11.0', ok],
      ['assembla 1.4', `${hit}: SECURITY-3692 (1) (XXE) → <b>NO FIX YET: remove the plugin</b>`],
      ['total warnings', '<b>5</b> · exit code 1 (a pipeline can stop on it)'],
      ['<code>moi</code>', 'all ok · total 0 · exit code 0'],
    ], { fs: 14.5, kw: 210, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">SIMULATION, not Jenkins — ${TR}.</p>`,
    cmp(['Core version', 'Entries in the file'], [
      ['2.426.2', 'SECURITY-3314 + 2026-10-28'],
      ['2.426.3', '2026-10-28'],
      ['2.440.1', '2026-10-28'],
      ['2.441', 'SECURITY-3314 + 2026-10-28'],
      ['2.442', '2026-10-28'],
      ['2.580.1', '2026-10-28'],
      ['2.580.3', 'none in the file'],
    ], { fs: 14.5, kw: 110, km: '#404040', hm: ['#404040', O] }) +
    box('Three things to keep', '<b>LTS</b> (3 parts) and <b>weekly</b> (2 parts) have different ranges · 2.426.3 was fixed for 2024 yet hit in 2026: “patched” until the next notice · “0 warnings” = nothing matched a reduced file.', 'do2'), 'r64') },

  { t: 'CVE-2024-23897: an @ sign that reads files', body: two(
    cmp(['Point', 'According to the advisory (24 January 2024, SECURITY-3314, Critical)'], [
      ['Affected', 'weekly up to 2.441; LTS up to 2.426.2'],
      ['Fixed', 'weekly 2.442; LTS 2.426.3 or 2.440.1'],
      ['With Overall/Read', 'can read <b>entire files</b>'],
      ['Without it', 'can still read the first few lines'],
      ['Consequences', 'paths to remote code execution; decrypting stored secrets; deleting items…'],
      ['Temporary block', 'disable CLI access — short-term only'],
    ], { fs: 15, kw: 150, km: '#404040', hm: ['#404040', R] }) +
    box('Why file reading is so frightening', 'JENKINS_HOME also holds the keys that decrypt credentials. Once the keys can be read, encryption hides nothing.', 'do2'),
    flow([
      { t: '1 · @file argument', s: 'sent through the CLI', mau: B },
      { t: '2 · args4j opens it', s: 'with Jenkins’ own rights', mau: R },
    ], { w: 540, h: 104, fs: 17 }) +
    flow([
      { t: '3 · lines = arguments', s: 'as if the user typed them', mau: O },
      { t: '4 · error echoes back', s: 'file content to the sender', mau: N },
    ], { w: 540, h: 104, fs: 17 }) +
    box('The mechanism', 'The CLI parses arguments with <b>args4j</b>; <code>expandAtFiles</code> replaces <code>@path</code> by the file’s content — on by default.', 'lam'), 'r46') },

  { t: 'Program 04: the mechanism, on a fake file', body: `
${cmp(['04-at-file.mjs', 'What comes back'], [
      ['sender types', '<code>connect-node @&lt;path-to-file-on-the-server&gt;</code>'],
      ['<b>before the fix</b> (open @file)', '<span class="do">error: no agent named "DB_PASSWORD=gia-khong-phai-that"</span> · <span class="do">error: no agent named "SIGNING_KEY=cung-la-gia"</span>'],
      ['<b>after the fix</b> (feature off)', '<span class="xanh">error: no agent named "@&lt;path-to-file&gt;"</span>'],
    ], { fs: 16.5, kw: 280, km: '#404040', hm: ['#404040', B] })}
<p class="cap" style="margin:0">SIMULATION (not Jenkins/args4j) on a fake file it creates and deletes; the values are fake (“not real”, “also fake”). Ignores permissions, encodings, the real CLI protocol. ${TR}.</p>
${sh(`curl -sI http://127.0.0.1:8080/login | grep -i '^x-jenkins:'`, { title: 'reference — check your lab’s core version: one header line, compare with your image tag', fs: 15 })}
${three(box('Not the command’s fault', 'connect-node just repeats the name in its error; the flaw is the <b>argument-parsing layer</b> in front of it.', 'lam'),
    box('Never on someone else’s server', 'The operator’s job: know the running version, upgrade, limit who can reach the controller.', 'do2'),
    box('Cannot upgrade at once?', 'jenkinsci-cert/SECURITY-3314-3315: remove the HTTP CLI endpoint by script <b>and</b> set the SSH port to Disable — <b>two doors</b>.', 'xanh'))}` },

  { t: 'Trap: “my plugins.txt is clean”', body: `
${sh(`cd jgc-lab/b53
docker run --rm -v "$PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 \\
  jenkins-plugin-cli --latest=false --no-download --list --plugin-file /work/plugins.txt
docker run --rm -v "$PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 \\
  jenkins-plugin-cli --latest=false --no-download --available-updates --plugin-file /work/plugins.txt
docker run --rm -v "$PWD/moi:/work:ro" jenkins/jenkins:2.580.3-jdk21 \\
  jenkins-plugin-cli --latest=false --no-download --view-all-security-warnings --plugin-file /work/plugins.txt`, { title: 'reference — no Docker on the authoring machine', fs: 12.5 })}
<p class="cap" style="margin:0">You should see: <code>--list</code> — an effective set <b>longer</b> than the four lines declared · <code>--available-updates</code> — newer releases · <code>--view-all-security-warnings</code> — warned plugins. Done when you find a dependency not in plugins.txt.</p>
${three(box('--latest defaults to true', 'Pinned versions may not be kept. <code>--latest=false</code> keeps pins — but unlisted dependencies arrive at the <b>minimum</b> version, possibly old and warned.', 'do2'),
    box('Closest to a lockfile', 'Check the <b>effective</b> list (transitive included), then pin the dependencies you must control in the file.', 'xanh'),
    box('Let the tool match', 'Never add <code>--hide-security-warnings</code>; check the all-warnings list against your effective list. Questions 3 and 4 stay yours.', 'lam'))}` },

  { t: 'Trap: the volume keeps what the image dropped', body: two(
    cmp(['05-volume.mjs', 'default', 'PLUGINS_FORCE_UPGRADE=true'], [
      ['git', 'keep 5.11.0', 'keep 5.11.0'],
      ['script-security', 'upgrade 1436.v108… → 1436.1438…', 'upgrade → 1436.1438…'],
      ['workflow-cps', '<span class="do">STAYS 4403.v471… (upgraded by hand once)</span>', 'upgrade → 4403.4405…'],
      ['assembla', '<span class="do">STAYS 1.4 (image no longer declares it, the volume keeps it)</span>', '<span class="do">STAYS 1.4</span>'],
      ['junit', 'copied new 2.0', 'copied new 2.0'],
    ], { fs: 15, kw: 150, km: '#404040', hm: ['#404040', O, G] }) + `<p class="cap" style="margin:0">SIMULATION (no Docker) of the image copying /usr/share/jenkins/ref into the volume, rules from the jenkinsci/docker README; junit 2.0 is made up. ${TR}.</p>`,
    box('Only adds and upgrades', 'The copying never removes. assembla is gone from the new image but <b>still loaded</b>: uninstall it in the UI, then restart. Plugins without a marker file stay unless <code>TRY_UPGRADE_IF_NO_MARKER=true</code>.', 'do2') +
    box('Do not “start clean” with a new volume', 'On a controller in use you lose build history, the keys in secrets/, every job or credential not in JCasC / Job DSL. <code>docker compose down -v</code> deletes the volume at once — only after a JENKINS_HOME backup.', 'lam'), 'r64') },

  { t: 'Upgrading plugins with a plan', body: `
${flow([
    { t: '1 · Read', s: 'advisories, changelog', mau: B },
    { t: '2 · Back up', s: 'home + plugin list', mau: O },
    { t: '3 · Copy', s: 'new image, no builds', mau: N },
    { t: '4 · Try jobs', s: 'sample pipelines', mau: G },
    { t: '5 · Upgrade', s: 'Prepare for Shutdown', mau: P },
    { t: '6 · Verify', s: 'fail ⇒ image + backup', mau: R },
  ], { h: 116, fs: 17 })}
${two(box('Two kinds of work', '<b>Urgent patching</b>: an advisory matches — act soon, change as little as possible. <b>Routine upgrading</b>: on a calendar; a new LTS baseline about every <b>12 weeks</b>, minor releases in four-week cycles.', 'lam') +
    box('Not a rollback', 'Downgrading single plugins does not bring the whole dependency set and configuration data back. The reliable way back: <b>old image + volume backup</b>.', 'do2'),
    box('Installed ≠ running', 'The new file is on disk, the old version keeps running in memory until the restart. Upgrade script-security at 10:00, restart at 18:00 ⇒ <b>eight hours still vulnerable</b>. The ticket includes the restart time; check versions afterwards.', 'do2') +
    box('The upgrade ticket', 'Reason (advisory ids), the plugins.txt diff, approver, slot, restart time, tester, pass criteria, rollback.', 'xanh'))}` },

  { t: 'Rehearse on a copy — that really upgrades', body: `
${cmp(['Plugin in the volume (image has a newer one)', 'Default', 'With the two variables'], [
      ['no marker file (e.g. installed by the initial setup wizard)', '<span class="do">old version kept</span>', 'upgraded — <code>TRY_UPGRADE_IF_NO_MARKER=true</code>'],
      ['marker present, upgraded manually later', '<span class="do">current version kept</span>', 'upgraded — <code>PLUGINS_FORCE_UPGRADE=true</code>'],
      ['marker present, never upgraded manually', 'upgraded', 'upgraded'],
    ], { fs: 15, kw: 420, km: '#404040', hm: ['#404040', R, G] })}
${two(box('Why it matters here', 'Lab 0.1 used “Install suggested plugins” ⇒ no markers. Copy the volume, change the image — the copy may not run the new versions: a rehearsal that “passes” without testing anything. The real upgrade needs the <b>same two variables</b>; neither downgrades.', 'do2') +
    box('A copy of production is not a toy', 'Real credentials, agents, scheduled jobs; shutdown blocks only <b>new</b> builds. Isolate it, delete it after.', 'lam'),
    sh(`docker run -d --name jenkins-thu -p 127.0.0.1:8082:8080 \\
  -e TRY_UPGRADE_IF_NO_MARKER=true -e PLUGINS_FORCE_UPGRADE=true \\
  -v "$TEST_VOL:/var/jenkins_home" "$TEST_IMAGE"`, { title: 'b53/thu-nang-cap.sh — last step (shellcheck clean; Docker not run)', fs: 12 }) +
    `<p class="cap" style="margin:0">Before it: build ./moi, stop the lab Jenkins (a trap restarts it), copy the volume, add <code>init.groovy.d/no-build.groovy</code> calling <code>doQuietDown()</code>.</p>` +
    box('Done when', 'On the copy, no plugin listed in moi/plugins.txt is lower than its pin.', 'xanh'))}` },

  { t: 'Attacker’s view, companies, cuongthai.com', body: two(
    icards([
      ['cloud', 'Exposed and patched late', 'Advisories are public: everyone knows the affected versions. Put it behind a VPN or an auth layer, patch on schedule.', R],
      ['eye', 'Read-only rights handed out widely', 'Many flaws need only Overall/Read or SystemRead — fewer people with rights (5.5).', O],
      ['plug', 'An unfamiliar plugin “for convenience”', 'Its code runs in the controller. Only the platform team installs; check for warnings, deprecated, adopt-this-plugin.', P],
    ], 1),
    box('How companies do it', 'plugins.txt + Dockerfile in Git, a plugin = an MR saying why and who uses it; few hold Administer; someone owns the advisory feed, each match = a ticket with a deadline. Outsourcing: the controller is often the client’s — an intern does not press update, but writes “plugin, version, advisory, fixed version, impact”.', 'lam') +
    box('cuongthai.com', 'No Jenkins ⇒ no plugin to patch — a real advantage; the equivalent work is npm packages and base images. <b>18 August 2026</b>: an image built and pushed green, then restarted endlessly, API down ~7 min — an image that builds is not a Jenkins that starts.', 'xanh'), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'A plugin — why not install many?', 'An extension loaded into the controller; each brings dependencies, attack surface, upgrade work.', 'Worse than a job flaw? → runs where all secrets are', '“Disk space”'],
    ['Fresher', 'What is CVE-2024-23897?', 'File read via the CLI: args4j replaced @file with its content; 24 Jan 2024, Critical, fixed 2.442 / LTS 2.426.3.', 'Cannot upgrade now? → disable HTTP + SSH CLI, restrict network', '“Only reads files, fine”'],
    ['1–2 yrs', 'Upgrade plugins on a shared Jenkins?', 'Read, back up, copy with builds blocked, sample jobs, window, upgrade, restart, verify, rollback via image + backup.', 'Downgrade one by one? → sets and data must match', '“Update all and see”'],
    ['3+ yrs', 'Ten teams, clashing plugins?', 'A minimal set in code, a request process, team logic in agent containers and scripts; split controllers only when needs differ.', 'Cost of splitting? → patching, backup, permissions ×N', 'Treating the split as free'],
  ], { fs: 17, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Plugins run <b>inside the controller</b>, shared by every job — install as few as possible</li>
<li>Dependencies declare <b>minimum versions</b>; upgrading or deleting one spreads</li>
<li>Advisories: present? version? permission? condition? fix or block?</li>
<li><b>CVE-2024-23897</b>: <code>@file</code> read controller files — close <b>both</b> CLI doors</li>
<li>Check the <b>effective</b> plugin list; the volume keeps what the image dropped</li>
<li>Upgrade on a copy, restart, verify; roll back with <b>old image + backup</b></li>
</ul>
${box('Next', '<b>5.4 — Notifications, the UI and its successors</b>: email/chat, build history, Blue Ocean, replay and restart from stage.', 'lam')}` },
]);
