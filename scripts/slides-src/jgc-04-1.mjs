/**
 * jgc-04-1 — Jenkins & GitLab CI · Chapter 4 · Lesson 4.1 "Secrets recap" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-4-1-neu-da-hoc). Mã/lệnh/output chép từ bài.
 * Chỉ dùng giá trị GIẢ của bài (ghp_****…, chuoi-gia-de-hoc, mat-khau-gia, token "gia-…" đảo ngược trong output).
 * Output TIẾNG VIỆT của 01/02/03 ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 */
import { lamDeck, jf, yml, sh, psql, two, three, box, c, ic, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-04-1', code: 'JGC 4.1', title: 'Secrets recap', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;
const ok = (t) => `<span class="xanh">${t}</span>`, bad = (t) => `<span class="do">${t}</span>`;

/* lịch sử git: commit 1 có token, commit 2 sạch; hai lần quét */
const gitDia = () => {
  const W = 1110, H = 210;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="60" y1="70" x2="700" y2="70" stroke="#999" stroke-width="4"/>`;
  const cm = (x, m, t1, t2, t3) => `<circle cx="${x}" cy="70" r="22" fill="#fff" stroke="${m}" stroke-width="5"/>` +
    `<text x="${x}" y="30" text-anchor="middle" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="#333">${t1}</text>` +
    `<text x="${x}" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t2}</text>` +
    `<text x="${x}" y="140" text-anchor="middle" font-family="Menlo,monospace" font-size="13.5" fill="#555">${t3}</text>`;
  s += cm(190, R, 'commit "them stage deploy"', 'Jenkinsfile line 4: the token', "DEPLOY_TOKEN = 'ghp_…'");
  s += cm(570, G, 'commit "chuyen token vao kho credentials"', 'file is clean now', "credentials('labflow-deploy-token')");
  s += `<rect x="760" y="20" width="350" height="70" rx="12" fill="#e3f4e9" stroke="${G}" stroke-width="2.4"/>` +
    `<text x="778" y="48" font-size="17" font-weight="800" fill="${G}">gitleaks dir — current files</text><text x="778" y="74" font-size="15" fill="#333">exit code 0 · 0 findings</text>`;
  s += `<rect x="760" y="110" width="350" height="90" rx="12" fill="#fde2e0" stroke="${R}" stroke-width="2.4"/>` +
    `<text x="778" y="138" font-size="17" font-weight="800" fill="${R}">gitleaks git — whole history</text><text x="778" y="162" font-size="15" fill="#333">exit code 1 · 1 finding</text>` +
    `<text x="778" y="186" font-family="Menlo,monospace" font-size="13" fill="#8e1f14">github-pat | Jenkinsfile line 4</text>`;
  s += `<text x="60" y="190" font-size="16" font-weight="800" fill="${R}">"git log -p" still contains the old token: YES</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 4 — Credentials and secrets', bai: '4.1' }, [
  { cover: true, t: 'Secrets recap', sub: 'Secrets stay out of Git, and **** in a log does not<br>protect them — Jenkins keeps them in a store,<br>the Jenkinsfile only calls them by name.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Map what you know about secrets onto <b>Jenkins</b></li>
<li>Add a <b>fake</b> credential to the store and use it <b>by its ID</b></li>
<li>See why <b>****</b> in the log is not enough</li>
<li>List which secrets an unfamiliar Jenkinsfile needs — an <b>inventory</b></li>
</ul>
${two(box('First week of the internship', 'Mentor: <b>“the deploy stage needs a new token, please add it to the pipeline.”</b> Fastest: paste it into the Jenkinsfile — which is how it stays in Git long after you “fixed” it.', 'lam'),
    box('The key cabinet at reception', 'Each drawer has a number (the <b>ID</b>). The work sheet only says “take the key from drawer 7”. Photocopying the sheet opens no door — but whoever gives orders can still send the key anywhere.', ''))}` },

  { t: 'Three things you bring with you', body: `
${icards([
    ['git', 'Web Security 7.1 · 7.2', 'A secret is given to a program at <b>run time</b>, not stored in source. Once committed, treat it as <b>leaked</b>. Images and CI logs: 7.3.', R],
    ['eye', 'GitHub Actions 6.1 — masking', 'A search-and-replace on log lines. Transformed values, files and network requests are out of reach. Leak? Change the secret first, clean the log second.', O],
    ['key', 'GitHub Actions 6.3 — OIDC', 'A job proves who it is with a signed token and gets short-lived access — no long-lived cloud key stored. A plain SSH server does not accept it.', G],
  ], 3)}
${cmp(['Task', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Where it is kept', 'Repo, environment or org secrets (GitHub holds them)', 'The credentials store on the controller (your team holds it)', 'Project, group or instance CI/CD variables'],
    ['Named in the pipeline', 'Secret name', '<b>Credential ID</b>', 'Variable name'],
    ['Log masking', '***', '**** (Credentials Binding plugin)', 'The variable must be set as masked'],
    ['Dropping long-lived keys', 'OIDC', 'See lesson 4.4', '4.4; GitLab variables in chapter 7'],
  ], { fs: 16, kw: 200, hm: ['#404040', B, N, P] })}` },

  { t: 'Editing a file is not deleting', body: `
${two(jf(`environment {
  DEPLOY_TOKEN = 'ghp_****…'
}`, { fs: 16, hl: [2] }) + capm('A hurried person’s Jenkinsfile (value masked by hand). Next day: <code>credentials(\'labflow-deploy-token\')</code>. The file is clean — and history?'),
    box('01-git-nho.mjs', 'REAL <b>git</b> + <b>gitleaks</b> on a temporary repo next to the file, removed at the end. The token is <b>fake</b>, assembled at run time, shaped like a GitHub token.', 'lam'))}
${gitDia()}
${capm(`node 01-git-nho.mjs — real output from the authoring machine. ${TR}.`)}` },

  { t: 'Clean file, dirty history: what next', body: two(
    steps([
      '<b>Change the token where it was issued</b> — create a new one, revoke the old one',
      'Put the <b>new</b> one in the credentials store',
      'Only then think about <b>rewriting history</b> (↪ Git 8.3 — removing a secret from history)',
    ]) +
    box('Trap — “the repo is private and I committed a removal”', 'A private repository is still cloned to the whole team, to build agents and into backups. A removal commit only adds a new version; it does not recall the old one. Treat the token as leaked and change it now; scan the history too.', 'do2'),
    `<div style="font-size:19px;font-weight:800;color:#404040">Other ways secrets enter Git</div>` +
    icards([
      ['file', '.env files', 'Run-time settings committed “just this once”.', R],
      ['key', '*.pem key files', 'Private keys dropped into the repo.', O],
      ['gear', 'Exported web-UI config', 'Configuration exported from a web UI.', P],
      ['term', 'ci/*.sh scripts', 'A hard-coded login line.', B],
    ], 1), 'r64') },

  { t: 'Log masking is not a shield', body: two(
    cmp(['$API_TOKEN', 'buoc-xau.sh line'], [
      ['to the log', '<code>echo "token: $API_TOKEN"</code>'],
      ['to a file', '<code>printf \'{"token":"%s"}\\n\' "$API_TOKEN" &gt; dist/cau-hinh.json</code>'],
      ['over the network', '<code>curl -sS --noproxy \'*\' --max-time 5 --data-binary "$API_TOKEN" "$DICH"</code>'],
      ['reversed, to the log', '<code>printf \'%s\' "$API_TOKEN" | rev</code>'],
    ], { fs: 15, kw: 150, hm: ['#404040', R] }) + capm('A build step written by someone who can edit the Jenkinsfile. <code>02-che-khong-chan.mjs</code> runs it for real with a fake token (“gia-…”), an HTTP server on 127.0.0.1:20400 as “the attacker’s machine”, and a minimal masker.'),
    cmp(['The log a viewer sees', ''], [
      ['token:', ok('****')],
      ['dist/cau-hinh.json', 'written'],
      ['network call', 'done'],
      ['reversed:', bad('aadac4cea41cd638-aig')],
    ], { fs: 16.5, kw: 190, hm: ['#404040', G] }) +
    cmp(['Places the masker never passes', ''], [
      ['dist/cau-hinh.json holds<br>the whole token', bad('YES')],
      ['receiver at 127.0.0.1:20400<br>got the whole token', bad('YES')],
      ['reversing the “reversed”<br>line gives the token', bad('YES')],
    ], { fs: 16, kw: 300, hm: ['#404040', R] }) + capm(`SIMULATED masker (exact string only). The real plugin also masks some other forms (Base64, some shell-quoted). ${TR}.`), 'r46') },

  { t: 'Five legs — only one is masked', body: `
${flow([
    { t: '1 · Git', s: 'only the ID — no value', mau: G },
    { t: '2 · Controller', s: 'finds by ID, decrypts', mau: B },
    { t: '3 · Agent', s: 'env var / temp file', mau: O },
    { t: '4 · Your command', s: 'write, send, transform', mau: R },
    { t: '5 · Log', s: 'the ONLY masked leg', mau: P },
  ], { h: 110, fs: 18 })}
${two(box('Jenkins documentation', 'Masking only reduces the risk of <b>accidental</b> exposure; it does not stop someone who deliberately captures the value another way. The masker has had flaws too: the plugin page lists advisories about improper masking, including <b>SECURITY-3499</b> — keep it updated (5.3).', 'lam') +
    box('One habit from now on', 'Write any <code>sh</code> command that uses a secret in <b>single quotes</b>. Groovy string interpolation should never be used with credentials (details: 4.3).', 'xanh'),
    box('A real incident: March 2025', 'The GitHub Actions action <b>tj-actions/changed-files</b> was injected with code that exposed secrets in CI logs (<b>CVE-2025-30066</b>). Not Jenkins — but third-party code in a build stands where the build’s secrets are. On GitHub: pin actions by SHA. On Jenkins: ask the same about plugins, shared libraries and downloaded scripts.', 'do2'))}` },

  { t: 'OIDC: the best secret is one you do not keep', body: `
${box('The question to bring every time', 'You are about to add a credential: <b>does this key need to outlive a single build?</b>', 'lam')}
${cmp(['Target', 'Long-lived key kept in Jenkins', 'Better direction'], [
    ['Cloud (AWS, Azure…)', 'The access key stays until someone changes it', 'Federated identity — the cloud trusts a token issued by Jenkins/GitLab and exchanges it for temporary access; or permissions attached to the build machine (4.4)'],
    ['VPS over SSH', 'A private key with no expiry', 'A separate deploy user and a key that can run only one command (↪ Deploy VPS 13.3)'],
    ['Image registry, external services', 'A long-lived token', 'The narrowest token, with an expiry and a named person who rotates it'],
  ], { fs: 18, kw: 210, hm: ['#404040', R, G] })}
${box('Do not copy a GitHub trust policy across', 'Jenkins and GitLab can do this too, but the setup differs (lesson 4.4): the token issuer and the claims (fields inside the token) are different.', 'do2')}` },

  { t: 'The Jenkins credentials store', body: `
${layers([
    { t: '1 · Manage Jenkins → Credentials', s: 'the door to the list of stores', i: 'door', mau: '#404040' },
    { t: '2 · Store: System', s: 'under “Stores scoped to Jenkins” — the shared store; a folder can have its own', i: 'server', mau: B },
    { t: '3 · Domain: Global credentials', s: '(unrestricted) — the default compartment, no restrictions', i: 'folder', mau: O },
    { t: '4 · Credential', s: 'ID + description + kind + scope + secret — the Add Credentials button', i: 'key', mau: G },
  ], { thut: 26, kw: 360 })}
${two(box('Stored encrypted on the controller', 'Pipelines use them only through their IDs. Whoever can read the whole JENKINS_HOME can open them (1.3). Do not confuse the <b>store</b> called System with the <b>scope</b> called System (only Jenkins’s own work) — scopes and kinds: 4.2.', 'lam'),
    `<div style="font-size:19px;font-weight:800;color:#404040">Three facts about IDs</div>` +
    steps([
      'Left empty ⇒ a long random string. Choose it: <code>labflow-prod-registry</code>',
      'Once set it <b>cannot be changed</b> — rename = new credential + edit every caller',
      'Adding needs <b>Credentials &gt; Create</b> (5.5)',
    ]))}` },

  { t: 'Step by step: store a fake token, call it', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Thu kho') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh 'echo "token: $API_TOKEN"'
          sh 'printf %s "$API_TOKEN" | wc -c'
        }
      }
    }
  }
}`, { fs: 13, hl: [6, 7, 8] }) + capm('Jenkinsfile.thu-kho — <code>withCredentials</code> fetches the credential by ID and binds it only inside its braces.') +
    box('Done when', 'You have seen all three results and no part of the Jenkinsfile contains the secret. <code>wc -c</code> confirms a secret loaded without printing it — but a length is still information: debug only, then remove.', 'xanh'),
    cmp(['Field', 'Add Credentials'], [
      ['Kind', 'Secret text'],
      ['Scope', 'Global'],
      ['Secret', '<code>chuoi-gia-de-hoc</code>'],
      ['ID', '<code>labflow-thu-token</code>'],
    ], { fs: 15, kw: 70, hm: ['#404040', B] }) + capm('System store · Global domain; the secret is a made-up string.') +
    cmp(['Step', 'You should see'], [
      ['echo', '<b>****</b>'],
      ['wc -c', 'the length of your string'],
      ['bad ID', 'red; error names the ID'],
    ], { fs: 15, kw: 70, hm: ['#404040', G] }) + capm('Not run in the lesson.'), 'r73') },

  { t: 'Intern task: which secrets does it need?', body: two(
    yml(`# Credential inventory: names and ownership ONLY, NEVER values
credentials:
  - id: labflow-thu-token
    loai: Secret text
    moi_truong: lab
    nguoi_giu: nhom-lab
  - id: labflow-vps-key
    loai: SSH Username with private key
    moi_truong: production
    nguoi_giu: nhom-van-hanh
  - id: labflow-api-cu
    loai: Secret text
    moi_truong: khong-ro
    nguoi_giu: khong-ro`, { fs: 14 }) + capm('kiem-ke.yaml — loai = kind, moi_truong = environment, nguoi_giu = keeper, khong-ro = unknown.'),
    jf(`pipeline {
  agent { label 'linux' }
  environment {
    DB_PASSWORD = 'mat-khau-gia'
  }
  stages {
    stage('Day anh') {
      environment {
        REGISTRY = credentials('labflow-registry')
      }
      steps {
        sh './ci/day-anh.sh'
      }
    }`, { fs: 14.5, hl: [4, 9] }) + capm('Jenkinsfile.deploy (first 14 lines) — then stage Deploy: <code>sshagent(credentials: [\'labflow-vps-key\']) { sh \'./ci/deploy.sh\' }</code>. Not run; sshagent needs the SSH Agent plugin.')) },

  { t: 'Compare IDs with the inventory', body: two(
    cmp(['03-doi-chieu-id.mjs', 'Finding'], [
      ['thu-kho · labflow-thu-token', ok('in the inventory (lab)')],
      ['deploy · labflow-registry', bad('MISSING from the inventory')],
      ['deploy · labflow-vps-key', ok('in the inventory (production)')],
      ['deploy · DB_PASSWORD', bad('HARD-CODED VALUE in the file')],
      ['in the inventory,<br>called by neither file', '<code>labflow-api-cu</code>'],
    ], { fs: 16.5, kw: 240, hm: ['#404040', B] }) + capm(`Static regex check (not real Jenkins): <code>credentialsId:</code>, <code>credentials(\'…\')</code>, <code>sshagent(credentials: [\'…\'</code>, and <code>*TOKEN|PASSWORD|SECRET|KEY* = \'…\'</code>. ${TR}.`),
    `<div style="font-size:19px;font-weight:800;color:#404040">Three findings, three questions for your mentor</div>` +
    steps([
      'Who keeps and rotates <code>labflow-registry</code>?',
      '<code>DB_PASSWORD</code> has been in Git — when is it changed?',
      'Does anyone still use <code>labflow-api-cu</code>?',
    ]) +
    box('Careful with the last one', 'The program read only two files. Other repos, branches, a shared library or a UI-configured job may call that ID; the regexes miss double quotes and IDs built from variables. <b>Do not delete</b> something just because the program did not see it.', 'do2'), 'r46') },

  { t: 'What if…? And the attacker’s view', body: two(
    cmp(['What if…', 'Then'], [
      ['someone can push a branch<br>to a multibranch job?', 'They edit the Jenkinsfile, call any ID that job can see, do what buoc-xau.sh does ⇒ keep production credentials out of branch jobs’ reach (3.3, 4.2)'],
      ['a token expires at midnight?', 'Change the value in the store, <b>keep the ID</b>, edit no Jenkinsfile — the real benefit of calling by name'],
      ['master.key is lost?', 'Jobs remain; secrets cannot be decrypted and must be entered again. The inventory says what to request, from whom'],
      ['a test build uses<br>a prod key?', 'cuongthai.com, 10 October 2026: tests with the real R2 key left junk in the production bucket — <b>98 files</b> cleaned by hand. Name by environment, grant only what is needed'],
    ], { fs: 15.5, kw: 230, hm: ['#404040', B] }),
    box('The attacker does not break the encryption', 'They aim where the secret is already open: one line in a Jenkinsfile, a poisoned library running during tests, or the controller itself (<b>CVE-2024-23897</b>, arbitrary file read through the CLI, lesson 1.3).', 'do2') +
    box('Defence', 'Review every change to the Jenkinsfile and <code>ci/</code>; give few secrets to few stages; patch the controller and plugins.', 'xanh'), 'r64') },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com today', 'Run-time secrets in a <code>.env</code> file on the VPS; deploy is a hand-run script; GitHub Actions mainly lint and type checks — app secrets need not pass through CI. For one person and one VPS that is enough: the fewer production keys CI holds, the less can leak from CI.', 'lam') +
    box('But note', 'The scheduled VPS disk-cleanup job on GitHub Actions reaches the server — its access deserves a line in the inventory too.', '') +
    box('A credentials store is worth it when…', 'a pipeline must deploy by itself · several people/repos need one key without seeing it · a key must change in one place · you need to know which job may use which key.', 'xanh'),
    layers([
      { t: 'IDs only', s: 'the Jenkinsfile lives in the repo, holds only IDs, reviewed like code', i: 'file', mau: B },
      { t: 'Convention', s: 'IDs name project, environment and purpose', i: 'tag', mau: O },
      { t: 'Folders', s: 'credentials in team folders; production keys apart from build jobs', i: 'folder', mau: G },
      { t: 'Interns', s: 'cannot view/create prod credentials — ask, use the ID; never the value over chat', i: 'user', mau: P },
      { t: 'Rotation', s: 'someone owns it; expiry dates recorded (↪ Authentication 11.2)', i: 'sync', mau: R },
    ], { kw: 0 })) },

  { t: 'What interviewers ask', body: `
${cmp(['Level', 'Question → sample answer', 'Common mistake'], [
    ['Intern', 'How do you hide secrets in Jenkins? → the credentials store; the Jenkinsfile only names the ID (withCredentials / credentials()); sh in single quotes. Why not a literal in environment? The file is in Git', '“Jenkins encrypts it, so it is perfectly safe”'],
    ['Intern', 'The log shows ****, what is left? → masking only replaces known string forms in the log; transformations still get through; files, artifacts, network are not masked. Threat: anyone who can write a command in that build, incl. a dependency', 'Only proposing “more masking”'],
    ['1–2 yrs', 'A token was committed, then removed? → revoke and reissue now, update the credential, check logs for the old token, then consider rewriting history + a secret scan. Clones already exist', 'Starting with <code>git push --force</code>'],
    ['3+ yrs', 'Reduce long-lived secrets in CI? → inventory by use and lifetime; federated identity for cloud keys; an external store for what changes often; narrow the rest. Not replaceable: a plain SSH server', 'Vault without saying who runs it'],
  ], { fs: 19, kw: 80, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Editing a file does not remove a secret from Git history: <b>change the key first</b></li>
<li>Log masking only handles <b>log text</b>; code in the build still holds the real value</li>
<li>The Jenkinsfile records only <b>IDs</b>; values are stored encrypted on the controller</li>
<li>Choose meaningful IDs from the start — they <b>cannot be changed</b></li>
<li>Before adding a long-lived key: does it need to <b>outlive one build</b>?</li>
<li>Inventory secrets by <b>name, environment and keeper</b> — never by value</li>
</ul>
${box('Next', '<b>4.2 — Credential types, scopes and withCredentials</b>.', 'lam')}` },
]);
