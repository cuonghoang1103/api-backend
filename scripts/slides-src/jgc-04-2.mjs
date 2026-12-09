/**
 * jgc-04-2 — Jenkins & GitLab CI · Chapter 4 · Lesson 4.2 "Credential types, scopes and withCredentials" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-4-2-credentials). Mã/lệnh/output chép từ bài.
 * Chỉ dùng giá trị GIẢ của bài (robot-ci, "gia-…", khoa-bia-khong-duoc-che, chuoi-gia-de-hoc, gia-tri-bia-ra).
 * Output TIẾNG VIỆT của 01/02/03 ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 */
import { lamDeck, jf, yml, sh, psql, two, three, box, c, ic, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-04-2', code: 'JGC 4.2', title: 'Credential types, scopes and withCredentials', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;
const ok = (t) => `<span class="xanh">${t}</span>`, bad = (t) => `<span class="do">${t}</span>`;

/* cây folder + credential; job chỉ tìm từ folder của mình lên gốc */
const tree = () => {
  const W = 1110, H = 330;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('tu', G)}</defs>`;
  const fd = (x, y, w, h, m, name, lines) => {
    m = hx(m);
    let r = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${m}10" stroke="${m}" stroke-width="2.4"/>` +
      ic('folder', { x: x + 12, y: y + 10, s: 26, m }) + `<text x="${x + 46}" y="${y + 30}" font-size="18" font-weight="800" fill="${m}">${name}</text>`;
    lines.forEach(([t, k, mm], i) => {
      r += ic(k === 'sys' ? 'lock' : 'key', { x: x + 14, y: y + 44 + i * 28, s: 20, m: mm || '#555' }) +
        `<text x="${x + 42}" y="${y + 60 + i * 28}" font-family="Menlo,monospace" font-size="14.5" fill="#333">${t}</text>`;
    });
    return r;
  };
  s += fd(330, 4, 450, 104, B, 'Root (/)', [['agent-ssh-key — System: jobs cannot use it', 'sys', R], ['cty-npm-token — Global: every job', 'key', G]]);
  s += fd(60, 150, 400, 76, O, '/doi-web', [['labflow-registry', 'key', O]]);
  s += fd(60, 250, 400, 76, R, '/doi-web/prod', [['labflow-vps-key · labflow-env', 'key', R]]);
  s += fd(650, 150, 400, 76, P, '/doi-mobile', [['mobile-sign-pass', 'key', P]]);
  s += `<path d="M260,150 V128 H420 V112" fill="none" stroke="#999" stroke-width="2.2"/><path d="M850,150 V128 H690 V112" fill="none" stroke="#999" stroke-width="2.2"/>`;
  s += `<path d="M260,250 V230" fill="none" stroke="#999" stroke-width="2.2"/>`;
  s += `<path d="M480,300 C560,300 560,200 520,150 C500,120 520,90 560,112" fill="none" stroke="${G}" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#tu)"/>`;
  s += `<text x="580" y="262" font-size="16" font-weight="800" fill="${G}">a job searches UP:</text><text x="580" y="284" font-size="15" fill="#333">own folder → parent → … → root.</text>`;
  s += `<text x="580" y="306" font-size="15" fill="#333">Never down into children, never sideways.</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 4 — Credentials and secrets', bai: '4.2' }, [
  { cover: true, t: 'Credential types, scopes<br>and withCredentials', sub: 'Pick the right kind, store it at the right level,<br>open it in the right block.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Which <b>kind</b> for a password, token, configuration file or SSH key</li>
<li>Which jobs can see a credential, depending on <b>where</b> you put it</li>
<li>Take it out with <b>withCredentials</b> — in exactly one block</li>
<li>Fix “credential not found” / “wrong kind”; split the store with <b>folders</b></li>
</ul>
${two(box('First week of the internship', 'You copy a working deploy stage from the web team’s job into the mobile team’s job. The log: the credential <b>cannot be found</b> — although you “clearly see it in Jenkins”. It exists; it sits at a level your job does not look at.', 'lam'),
    box('The building’s key cabinet', '<b>Kind</b> = shape of the key (card, metal key, PIN). <b>Scope and folders</b> = the floor the cabinet hangs on. <b>withCredentials</b> = the loan slip: hold the key for one job, then hand it back.', ''))}` },

  { t: 'Four kinds you will meet (and one more)', body: `
${cmp(['Kind in the UI', 'Used for', 'Binding', 'What the variable holds'], [
    ['Secret text', 'API token, personal access token', '<code>string</code>', 'The string itself'],
    ['Username with password', 'Image registry, Git over HTTPS, database account', '<code>usernamePassword</code> or <code>usernameColonPassword</code>', 'Two variables, or one in the form name:password'],
    ['Secret file', '.env, kubeconfig, keystore (app signing key store)', '<code>file</code>', 'The <b>path</b> to a temporary file'],
    ['SSH Username with private key', 'SSH into a server, Git over SSH', '<code>sshUserPrivateKey</code>', 'The <b>path</b> of the key file; optionally user name and passphrase'],
    ['Certificate (PKCS#12)', 'Services requiring a client certificate', '<code>certificate</code>', 'Keystore path; optionally alias and password'],
  ], { fs: 17, kw: 260, hm: ['#404040', B, O, G] })}
${box('With the wrong kind the value still saves — but the binding step fails', 'Kind decides which fields the store asks for and which binding gets it back. UI names differ slightly between versions (docs: “Username and password”); the binding names in code are the stable part.', 'lam')}` },

  { t: 'Choose the kind by the shape', to: true, body: two(
    steps([
      'Is the secret <b>ONE string</b>? → Secret text → <code>string</code>',
      'A <b>name + password PAIR</b>? → Username with password → <code>usernamePassword</code>. Do not split it into two Secret texts',
      'Does the program want a <b>FILE</b>? → Secret file → <code>file</code>',
      'A <b>key for SSH</b>? → SSH Username with private key → <code>sshUserPrivateKey</code> or <code>sshagent</code>',
    ]),
    box('Trap — a .env file or an SSH key pasted into Secret text', 'Secret text is made for a short single-line string. A multi-line file pasted there easily <b>loses its line breaks</b>, and a program that needs a file path receives the content instead.', 'do2') +
    box('Avoid it', 'Content that is a file goes in <b>Secret file</b>; an SSH key goes in the <b>SSH</b> kind.', 'xanh'), 'r64') },

  { t: 'withCredentials: borrow inside one block', body: two(
    jf(`withCredentials([
  usernamePassword(credentialsId: 'labflow-registry',
                   usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW'),
  string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN'),
  file(credentialsId: 'labflow-env', variable: 'ENV_FILE'),
  sshUserPrivateKey(credentialsId: 'labflow-vps-key',
                    keyFileVariable: 'SSH_KEY', usernameVariable: 'SSH_USER')
]) {
  sh '''
    set +x
    test -n "$REG_USR" && test -n "$REG_PSW" && echo "registry: du hai bien"
    printf %s "$API_TOKEN" | wc -c
    grep -c . "$ENV_FILE"
    ssh-keygen -y -f "$SSH_KEY" > /dev/null && echo "khoa SSH doc duoc"
  '''
}
sh 'echo "ngoai khoi: \${API_TOKEN:-khong co}"'`, { fs: 12.5, hl: [9, 10, 17] }) + capm('Jenkinsfile.bon-loai (“four kinds”), stage <b>Bon loai</b> on label linux — not run in the lesson.'),
    cmp(['Read it top down', ''], [
      ['credentialsId', 'the ID in the store; the other parameters are variable names <b>you</b> choose'],
      ['<code>sh \'\'\'…\'\'\'</code>', 'single quotes: Groovy does not paste values in; the shell reads the variables (double quotes: 4.3)'],
      ['<code>set +x</code>', 'no command echo before running — the plugin page advises it for secret scripts'],
      ['file, sshUserPrivateKey', 'the variable holds a <b>path</b>; it may show as ****, the content is <b>NOT</b> masked'],
    ], { fs: 15.5, kw: 140, hm: ['#404040', B] }) +
    box('cat "$ENV_FILE"', 'prints the whole secret to the log.', 'do2'), 'r64') },

  { t: 'The life of a binding block', body: `
${flow([
    { t: '1 · Resolve ID', s: 'one this job may see — else fail', mau: B },
    { t: '2 · Prepare', s: 'env vars; files → temp files', mau: O },
    { t: '3 · Run block', s: 'variable values show as ****', mau: G },
    { t: '4 · Leave block', s: 'vars gone, temp files deleted', mau: P },
  ], { h: 110, fs: 19 })}
${two(box('What is never cleaned up', 'Secret file and SSH key <b>contents</b> are not masked in step 3. In step 4 anything <b>your command copied elsewhere remains</b>.', 'do2'),
    box('Docs vs source', 'The step reference says the file is deleted “when the build completes”; the plugin source (BindingStep) cleans up as soon as the block ends. This lesson follows the source.', 'lam'))}
${icards([
    ['cpu', 'Several executors', 'Another build on the same machine can read the secret file.', R],
    ['folder', 'Inside dir()', 'May put the secret file where anyone browsing the workspace sees it — keep withCredentials outside dir().', O],
    ['user', 'Same Linux account', 'Other processes running under it can read environment variables.', P],
  ], 3)}` },

  { t: 'Watch a binding block open and close', body: two(
    psql(`SIMULATION (not real Jenkins) — rules from credentials-binding-plugin source
== step inside the block
  registry password: ****
  registry returned HTTP 200
  file path: ****
  lines in the file: 2
  APP_KEY=khoa-bia-khong-duoc-che
  MODE=lab
== leaving the block
  credential temp file still there: NO
== step outside the block (no variables left)
  REG_PSW outside the block: <absent>
  ENV_FILE outside the block: <absent>
  ban-sao.env still in the workspace, lines: 2
  self-made copy still holds the key: YES`, { title: '$ node 02-vong-doi-binding.mjs', fs: 13.5, hl: [4, 7, 8, 15] }) +
    capm(`Real bash, temp file and HTTP “registry” on 127.0.0.1:20405; user robot-ci, fake password “gia-…”. dung.sh passes the password to curl through stdin (<code>-K -</code>), not on the command line. ${TR}.`),
    cmp(['In the block', 'Log', 'Why'], [
      ['echo "$REG_PSW"', ok('****'), 'value of a secret variable'],
      ['echo "$ENV_FILE"', ok('****'), 'the path is the variable’s value'],
      ['cat "$ENV_FILE"', bad('full content'), 'file content is not on the mask list'],
    ], { fs: 15, kw: 140, hm: ['#404040', G, O] }) +
    box('Three things to read', 'HTTP 200 behind **** ⇒ the real value was used · masking matches the variable (the path), not the file · leaving deletes the temp file, not the <code>ban-sao.env</code> your step made. <code>cat "$SSH_KEY"</code> prints the private key too.', 'lam'), 'r64') },

  { t: 'Shorter forms: credentials() and sshagent', body: `
${two(jf(`    stage('Day anh') {
      environment {
        REGISTRY = credentials('labflow-registry')
      }
      steps {
        sh '''
          printf %s "$REGISTRY_PSW" |
            docker login registry.example.invalid -u "$REGISTRY_USR" --password-stdin
        '''
      }
    }`, { fs: 12, hl: [3] }) +
    jf(`        sshagent(credentials: ['labflow-vps-key']) {
          sh 'ssh deploy@vps.example.invalid ./deploy.sh'
        }`, { fs: 12, hl: [1] }) + capm('Jenkinsfile.env — its two stages, Day anh and Deploy. Not run: needs Jenkins, Docker, a real server; <code>.invalid</code> does not exist on purpose.'),
    cmp(['Rule', ''], [
      ['3 variables', '<code>REGISTRY</code> (name:password), <code>REGISTRY_USR</code>, <code>REGISTRY_PSW</code>'],
      ['4 kinds', 'Secret text, Username and password, Secret file, SSH with Private Key (KEY = path, KEY_USR, KEY_PSW). Certificates ⇒ withCredentials'],
      ['where', 'top-level = every stage; in a stage = that stage. <b>Put it in the stage</b>'],
      ['sshagent', 'SSH Agent plugin + ssh-agent on the agent; private-key credentials only'],
    ], { fs: 14.5, kw: 95, hm: ['#404040', B] }), 'r64')}
${box('Do not switch off host key checking', '<code>StrictHostKeyChecking=no</code> “to make it run” accepts a fake machine in the middle. Record the server key in known_hosts beforehand.', 'do2')}` },

  { t: 'Quote the key path: shellcheck agrees', body: `
${sh(`#!/usr/bin/env bash
# The hurried version: the path variable is not quoted.
ssh -i $SSH_KEY "$SSH_USER@vps.example.invalid" true`, { title: 'nhap-nhay.sh (“quoting”)', fs: 14.5, hl: [3] })}
${sh(`#!/usr/bin/env bash
ssh -i "$SSH_KEY" -o IdentitiesOnly=yes "$SSH_USER@vps.example.invalid" true`, { title: 'da-sua.sh (“fixed”)', fs: 14.5, hl: [2] })}
${two(cmp(['03-kiem.mjs (real)', 'Result'], [
    ['kho.yaml top-level keys', 'kho, jobs'],
    ['shellcheck dung.sh · sau.sh · da-sua.sh', ok('exit code 0')],
    ['shellcheck nhap-nhay.sh', bad('exit code 1')],
  ], { fs: 16, kw: 300, hm: ['#404040', B] }) + capm(`SC2154 is off: Jenkins sets those variables. ${TR}.`),
    box('Only difference', 'The quotes around <code>$SSH_KEY</code> (plus one <code>IdentitiesOnly</code> option). Use them whenever you call <code>ssh -i</code> yourself.', 'lam'))}
${sh(`  nhap-nhay.sh:3:8: note: Double quote to prevent globbing and word splitting. [SC2086]`, { title: 'shellcheck’s note (real output)', fs: 14 })}` },

  { t: 'Scope: System and Global', body: `
${cmp(['Scope', 'Who can use it', 'Example', 'Where it can be created'], [
    ['System', 'Jenkins itself; <b>jobs cannot use it</b>', 'SSH key to connect agents, mail account', 'Only the root store (the System store)'],
    ['Global', 'The place that holds it <b>and everything below</b>', 'A token your pipeline needs', 'Root store, and folder stores'],
  ], { fs: 18.5, kw: 120, hm: ['#404040', B, O, G] })}
${box('“Global” misleads', 'In the root store it really means all of Jenkins. In the store of folder <code>doi-web</code> (“web team”), “global” only means everything inside doi-web.', 'lam')}
${two(box('Trap — the agent connection key left Global “for convenience”', 'Every pipeline can call it by ID — including a job that builds unknown branches — and obtain a key to the build machines themselves. What only Jenkins needs goes in <b>System</b>.', 'do2'),
    box('A domain is not a fence', 'A domain filters credentials by where they are used. The Credentials plugin docs: domains are <b>not intended to restrict access</b>. To restrict, use the right <b>folder</b>.', 'do2'))}` },

  { t: 'Folders to separate teams', body: `
${tree()}
${box('Jenkins security page', 'Credentials defined for a folder are only available to Pipelines run from that folder; define each credential at the <b>lowest possible level</b>. (Folders need the Folders plugin.)', 'lam')}` },

  { t: 'Who sees what: 01-ai-thay-gi.mjs', body: two(
    cmp(['Job · request', 'Result'], [
      ['<b>/doi-web/labflow-pr</b>', ''],
      ['string(cty-npm-token)', ok('OK, taken from /')],
      ['usernamePassword(labflow-registry)', ok('OK, taken from /doi-web')],
      ['sshUserPrivateKey(labflow-vps-key)', bad('NOT VISIBLE (not on the path up to the root)')],
      ['<b>/doi-web/prod/labflow-deploy</b>', ''],
      ['usernamePassword(labflow-registry)', ok('OK, taken from /doi-web')],
      ['sshUserPrivateKey(labflow-vps-key)', ok('OK, taken from /doi-web/prod')],
      ['string(labflow-env)', bad('WRONG KIND: store has secret-file, binding wants secret-text')],
      ['<b>/doi-mobile/app-build</b>', ''],
      ['usernamePassword(labflow-registry)', bad('NOT VISIBLE (not on the path up to the root)')],
      ['sshUserPrivateKey(agent-ssh-key)', bad('CANNOT BE USED (system scope)')],
      ['string(mobile-sign-pass)', ok('OK, taken from /doi-mobile')],
    ], { fs: 14, kw: 280, hm: ['#404040', B] }) + capm(`SIMULATION over kho.yaml (credentials-plugin docs/user.adoc rules). ${TR}.`),
    `<div style="font-size:19px;font-weight:800;color:#404040">Four bad results worth memorising</div>` +
    steps([
      'labflow-pr asks for the VPS key: it lives in the <b>child</b> folder prod — exactly what you want',
      'labflow-deploy calls <code>string</code> on a Secret file: <b>wrong kind</b>',
      'app-build asks for the web team’s registry: a <b>sibling</b> folder',
      'app-build asks for the agent connection key: <b>system</b> scope',
    ]), 'r64') },

  { t: 'Duplicate IDs, and the attacker’s view', body: two(
    box('Duplicate IDs: Jenkins will not save you', 'Real Jenkins raises <b>no error</b>: it silently takes one of the two copies, so you can use the wrong secret while the build stays <b>green</b>. Example: root and <code>doi-web</code> both hold <code>labflow-registry</code> with different accounts. (The “DUPLICATE ID” line is a warning from the simulation only.) Define each ID at <b>one level</b>.', 'do2') +
    box('A folder stops jobs outside it', '…not people who can change jobs inside it. Whoever can push a Jenkinsfile change that a prod job runs can use the prod keys. So a production folder holds <b>no multibranch job</b> and <b>no pull request build</b> — only deploy jobs from a protected branch (permissions: 5.5, isolation: 3.3).', 'lam'),
    box('A real incident: Codecov, 2021', 'Per Codecov’s security update page, the Bash Uploader script many pipelines downloaded and ran had been modified to send CI environment variables elsewhere; customers were told to replace their secrets.', 'do2') +
    box('Applied here', 'Every variable you bound is within reach of every command in the block. A top-level <code>environment</code> means a downloaded script in the test stage also holds the deploy key.', '') +
    `<div style="font-size:26px;font-weight:800;color:#1f6b40;text-align:center">Bind late · bind narrowly · close early</div>`) },

  { t: 'The three platforms side by side', to: true, body: `
${cmp(['Idea', 'Jenkins', 'GitHub Actions', 'GitLab CI'], [
    ['Shape of a secret', 'Several structured kinds', 'A secret is a string', 'Variable of type Variable or File'],
    ['Levels', 'Root, folder, subfolder', 'Organisation, repository, environment', 'Instance, group, project'],
    ['Into a step', 'withCredentials, credentials()', '<code>\${{ secrets.NAME }}</code> in env or with', 'Environment variables of the job'],
  ], { fs: 23, kw: 230, hm: ['#404040', N, B, P] })}
${box('Later', 'GitLab variables are covered in depth in lesson 7.4.', 'lam')}` },

  { t: 'On your own Jenkins lab — fake values only', body: two(
    sh(`$ mkdir -p gia && cd gia
$ ssh-keygen -t ed25519 -N '' -C khoa-tap -f ./khoa-tap
$ printf 'APP_KEY=gia-tri-bia-ra\\nMODE=lab\\n' > labflow.env`, { title: 'a practice SSH key and env file', fs: 14 }) +
    cmp(['ID', 'Kind', 'What to enter'], [
      ['labflow-registry', 'Username with password', 'robot-ci + an invented password'],
      ['labflow-thu-token', 'Secret text', '<code>chuoi-gia-de-hoc</code>'],
      ['labflow-env', 'Secret file', 'upload <code>gia/labflow.env</code>'],
      ['labflow-vps-key', 'SSH Username with private key', 'user <code>deploy</code>, paste <code>gia/khoa-tap</code>'],
    ], { fs: 15, kw: 160, hm: ['#404040', B, O] }) + capm('New Item → Folder <b>doi-web</b> → its own store, domain Global, Add Credentials ×4. Delete labflow-thu-token from the root store first (duplicate ID).'),
    cmp(['You should see (not run)', ''], [
      ['inside doi-web', ok('succeeds')],
      ['log lines', '<code>registry: du hai bien</code> (both present) · the token length · <code>2</code> · <code>khoa SSH doc duoc</code> (key readable)'],
      ['after the block', '<code>khong co</code> (absent)'],
      ['outside the folder', bad('fails, names the ID')],
    ], { fs: 15, kw: 130, hm: ['#404040', G] }) +
    box('Done when', 'The same Jenkinsfile, differing only in where it stands, gives those two results. Then delete the four credentials and the practice key.', 'xanh'), 'r64') },

  { t: 'What if… and cuongthai.com', body: two(
    cmp(['What if…', 'Then'], [
      ['you move a job<br>to another folder?', 'It loses its path to the old folder’s credentials — list the IDs the Jenkinsfile calls before moving'],
      ['two teams need<br>the same token?', 'No two copies (one gets missed at rotation): the nearest common parent — every job below sees it'],
      ['each environment<br>has its own key?', 'Two folders (staging, prod) or two IDs with a suffix. Folders are clearer: a misplacement shows at once'],
      ['the agent runs<br>Windows?', 'bat / powershell read variables differently — use the Snippet Generator, do not copy the sh lines'],
    ], { fs: 17.5, kw: 180, hm: ['#404040', B] }),
    box('cuongthai.com, translated', 'Secrets in <code>.env</code> on the VPS, images built at home, hand-run deploy. On Jenkins: image push account = <b>Username with password</b>, VPS key = a dedicated deploy <b>SSH key</b>, <code>.env</code> = <b>Secret file</b>.', 'lam') +
    box('But for one person, one VPS', 'Leaving <code>.env</code> on the server and never giving it to CI is still leaner. Scopes and folders pay off with many people, many teams, and some who must not touch production.', 'xanh')) },

  { t: 'Companies, and the interview', body: `
${icards([
    ['folder', 'Folder per customer', 'Prod apart from build/test; one customer’s keys invisible to another’s jobs.', B],
    ['lock', 'Few can Create', 'Credentials &gt; Create severely limited (security page).', R],
    ['tag', 'One ID, one level', 'project-environment-purpose; never duplicated.', O],
    ['search', 'Intern method', 'ID in the log → job’s folder → walk up to root → Kind vs binding.', G],
  ], 4)}
${cmp(['Level', 'Question → sample answer', 'Common mistake'], [
    ['Intern', 'Kinds? SSH key? → Secret text, Username with password, Secret file, SSH Username with private key, Certificate; SSH kind via sshUserPrivateKey / sshagent', '“Just store it as an environment variable”'],
    ['Intern', 'credentials() vs withCredentials? → environment, stage/pipeline reach, fewer kinds vs a step wrapping exactly the part that needs it, many bindings', 'Saying they are identical'],
    ['1–2 yrs', 'Stop team A using team B’s keys? → each team’s folder store, permissions per folder, no team key at root. Domains? Not a restriction', 'Only “hard-to-guess IDs”'],
    ['3+ yrs', 'Folders separated — how is a prod key still taken? → Jenkinsfile/job editors in that folder, a dependency in the block, another build reading the temp file, an admin', '“Jenkins encrypts, so nobody can”'],
  ], { fs: 15, kw: 80, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Choose the <b>kind</b> by the shape: string, name + password, file, SSH key</li>
<li><code>file</code> and <code>sshUserPrivateKey</code> give a <b>path</b>; file content is <b>not masked</b></li>
<li>withCredentials limits variables to the block — it cannot recall what a command copied away</li>
<li><b>System</b> is for Jenkins; <b>Global</b> means “here and everything below”</li>
<li>A job searches from its folder <b>up to the root</b>; define credentials at the lowest level</li>
<li>A folder cannot stop someone who can change a job <b>inside</b> it</li>
</ul>
${box('Next', '<b>4.3 — How secrets leak in Jenkins</b>: echo, Groovy string interpolation, build logs, the script console.', 'lam')}` },
]);
