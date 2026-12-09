/**
 * jgc-05-5 — Jenkins & GitLab CI · Chapter 5 · Lesson 5.5 "Authentication and authorization: matrix security, folders, SSO"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s05-jenkins-at-team-scale.mjs › jgc-5-5-quyen.
 * YAML / Groovy / shell chép nguyên (cú pháp ${…} thật của JCasC viết \${…}). Output 01-quyen, 02-soi, 03-sinh, 04-cong, 05 in
 * TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh, ghi "Vietnamese output translated". Jenkins/LDAP/IdP: bài ghi "Not run" ⇒ "reference"
 * + câu "you should see". Tên miền/mật khẩu: giá trị giả của bài.
 */
import { lamDeck, jf, yml, sh, two, three, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-05-5', code: 'JGC 5.5', title: 'Authentication and authorization: matrix security, folders, SSO', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const y = '<span class="xanh">allowed</span>', n = 'denied', okk = '<span class="xanh">✓</span>', bad = '<span class="do">✗ wrong</span>';

/* Cây quyền LabFlow. */
const permTree = () => {
  const W = 540, H = 300;
  const node = (x, y0, w, m, t, s2, dash) => `<rect x="${x}" y="${y0}" width="${w}" height="58" rx="10" fill="${hx(m)}12" stroke="${m}" stroke-width="2.2"${dash ? ' stroke-dasharray="7 4"' : ''}/>` +
    `<text x="${x + 12}" y="${y0 + 23}" font-size="16" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x + 12}" y="${y0 + 45}" font-size="12.5" fill="#333">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<path d="M30,62 V124 H58 M30,124 V232 H58 M160,182 V196 H190" fill="none" stroke="#aaa" stroke-width="2"/>`;
  s += node(4, 4, 532, B, '1 · Global', 'devops: Administer · authenticated: Overall/Read only');
  s += node(58, 96, 478, G, '2 · web (inherits)', 'doi-web: Read, Build, Cancel · lan: also Configure');
  s += node(190, 166, 346, R, '3 · web/deploy-prod — does NOT inherit', 'only lan: Read, Build', true);
  s += node(58, 236, 478, O, '4 · mobile (inherits)', 'doi-mobile: Read, Build, Cancel');
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 5 — Jenkins at team scale', bai: '5.5' }, [
  { cover: true, t: 'Authentication<br>and authorization', sub: 'Matrix security, folders, SSO — a shared Jenkins is safe<br>only when each person touches just their own team’s part.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul style="font-size:26px">
<li>Who may get in, and what they may do once inside</li>
<li>Stop the web team from pressing another team’s deploy job — <b>per folder</b></li>
<li>Read a matrix, understand an SSO/LDAP configuration, find “who did it” in an audit trail</li>
</ul>
${vsdBox()}
<p class="cap" style="margin:0">↪ Authentication 9.1 / 9.2: authentication = “who are you”, authorization = “what may you do”, RBAC grants permissions to roles. Here: where Jenkins puts those two questions, and what is easy to misconfigure.</p>` },

  { t: 'Two different locks', body: `
${flow([
    { t: '1 · A request arrives', s: 'browser, curl, a webhook', mau: '#777' },
    { t: '2 · Security realm', s: 'who are you? else anonymous', mau: B },
    { t: '3 · Authorization', s: 'does the name / a group have it?', mau: O },
    { t: '4 · Do it or refuse', s: 'on this object', mau: G },
  ], { h: 116, fs: 19 })}
${two(box('Analogy: the taxi dispatch office', 'The <b>security realm</b> is the guard at the gate, who only checks badges. The <b>authorization strategy</b> is the board saying who may hold the key to which room. Through the gate ≠ able to open the accounting room.', 'lam'),
    box('Where they live', 'Manage Jenkins → Security; in JCasC (5.2) <code>jenkins.securityRealm</code> and <code>jenkins.authorizationStrategy</code>.', 'xanh'))}
${cmp(['Security realm (who?)', 'Used when'], [
    ['Jenkins’ own user database', 'labs, very small teams'],
    ['LDAP — the organisation’s user directory', 'the company already runs a directory server'],
    ['SSO via OpenID Connect or SAML', 'the company has a shared identity provider'],
  ], { fs: 16.5, kw: 420, km: '#404040', hm: ['#404040', B] })}` },

  { t: 'Authorization strategies: what each really means', body: `
${cmp(['Authorization strategy (what?)', 'Consequence'], [
    ['Anyone can do anything', '<span class="do">Everyone has full control, including people not logged in.</span> The docs forbid it outside local test machines.'],
    ['Legacy mode', '“admin” has full control, everyone else <b>including anonymous</b> can read. Advised against.'],
    ['Logged-in users can do anything', 'Logging in = full control. Only when every account is fully trusted.'],
    ['Matrix-based security', 'Each permission per user or group, for the whole Jenkins.'],
    ['Project-based Matrix Authorization', 'The same, plus separate permissions <b>per job, folder and agent</b>.'],
  ], { fs: 18, kw: 380, km: '#404040', hm: ['#404040', O] })}
${two(box('matrix-auth', 'The last two rows come from the Matrix Authorization Strategy plugin (id <code>matrix-auth</code>; 3.3 as read on 08/12/2026). The Jenkins docs suggest matrix security as the starting point for production.', 'lam'),
    box('Rare for new setups', 'Unix user/group, or delegation to the servlet container — legacy.', ''))}` },

  { t: 'Switch off self sign-up before anything else', body: two(
    icards([
      ['user', 'Sign-up + “logged-in can do anything”', 'A stranger fills in the form and <b>becomes an administrator</b>. The Access Control docs warn about exactly this combination.', R],
      ['eye', 'Sign-up + authenticated: Overall/Read', '<code>authenticated</code> = anyone logged in. With sign-up open, a stranger grants themselves Overall/Read.', O],
      ['lock', 'In JCasC', '<code>securityRealm.local.allowsSignup: false</code>; <b>anonymous</b> gets no permissions.', G],
    ], 1),
    box('Attacker’s view — “read only” is not harmless', 'CVE-2024-23897 (24/01/2024, Critical): through the CLI, an attacker with <b>Overall/Read</b> could read entire files on the controller; without it, still the first few lines. Patch from advisories (5.3) <b>and</b> do not hand Overall/Read to strangers.', 'do2') +
    box('Trap — “it’s all internal, leave sign-up open”', '“Internal” often includes client machines, guest Wi-Fi, a partner’s VPN, a compromised container. A self-made account is not tied to the directory — nobody disables it when the person leaves. Sign-up off; accounts from LDAP/SSO.', 'do2'), 'r46') },

  { t: 'Matrix security: reading a permission table', body: two(
    cmp(['Permission', 'What it allows'], [
      ['Overall/Read', 'getting into Jenkins — a prerequisite for most others'],
      ['Overall/Administer', 'everything: plugins, the Script Console, commands on the controller'],
      ['Job/Read', 'seeing a job (implies Job/Discover)'],
      ['Job/Build, Job/Cancel', 'pressing run, pressing abort'],
      ['Job/Configure', 'editing a job — <b>implies Run/Replay</b>'],
      ['Job/Workspace', 'viewing files in a build’s working directory'],
      ['Credentials/Create, /Update', 'adding and editing secrets (Credentials plugin)'],
    ], { fs: 14.5, kw: 200, km: '#404040', hm: ['#404040', B] }),
    layers([
      { t: 'Rule 1 · only add', s: 'union of your name, your groups, authenticated, anonymous — there is no “deny” cell', i: 'layers', mau: B },
      { t: 'Rule 2 · front door first', s: 'without Overall/Read most other permissions cannot be used', i: 'door', mau: O },
      { t: 'Rule 3 · permissions imply others', s: 'Job/Configure ⇒ Replay; Administer ⇒ almost everything', i: 'link', mau: R },
    ], { kw: 0, doc: true }) +
    box('Why Replay is scary', 'Whoever can edit a Jenkinsfile can make the pipeline use any credential that job can see — log masking does not stop it (4.3).', 'do2') +
    `<p class="cap" style="margin:0">A matrix: rows = users or groups, columns = permissions (Category/Action), a ticked cell = allowed. Overall/Manage (on by default since 2.542) and Overall/SystemRead are often lumped in.</p>`, 'r46') },

  { t: 'Per folder and team: one compartment each', body: two(
    permTree() + box('Office building', 'Your badge opens the shared entrance; each floor has its own lock. A folder also scopes a team’s credentials (4.2).', 'lam'),
    cmp(['In the UI', 'In code', 'The folder receives'], [
      ['Inherit permissions (default)', '<code>inheriting</code>', 'the parent’s + global + its own rows'],
      ['Inherit global configuration only', '<code>inheritingGlobal</code>', 'global + its own, ignoring the parent'],
      ['Do not inherit permissions', '<code>nonInheriting</code>', 'only its own rows (admins still get in)'],
    ], { fs: 13.5, kw: 160, km: '#404040', hm: ['#404040', B, G] }) +
    box('Prerequisite', 'Global strategy = <b>Project-based</b> (<code>projectMatrix</code>), else folders carry no permissions.', 'xanh') +
    box('Plugin page warning', 'Whoever may configure a folder can grant themselves everything on it — no folder-level Job/Configure for a whole team.', 'do2'), 'r46') },

  { t: 'Try it 1: write expectations first', body: two(
    yml(`thuMuc:
  web:
    keThua: inheriting
    entries:
      - group: doi-web
        permissions: [Job/Read, Job/Build, Job/Cancel]
      - user: lan
        permissions: [Job/Configure]
  web/deploy-prod:
    keThua: nonInheriting
    entries:
      - user: lan
        permissions: [Job/Read, Job/Build]`, { fs: 15, hl: [10] }) +
    `<p class="cap" style="margin:0">b55/mo-hinh.yaml (excerpt; the lesson’s own format, NOT read by Jenkins) — also people hoa (devops), lan + cuong (doi-web), minh (doi-mobile), the global rows and folder mobile.</p>`,
    yml(`# Each line: who, where, which permission, expected allowed or not
- [cuong, web, Job/Build, true]
- [cuong, web, Job/Configure, false]
- [cuong, web/deploy-prod, Job/Build, false]
- [lan, web, Run/Replay, true]
- [lan, web/deploy-prod, Job/Build, true]
- [lan, web/deploy-prod, Job/Configure, false]
- [minh, web, Job/Read, false]
- [minh, mobile, Job/Build, true]
- [khach, web, Job/Read, false]
- [hoa, web/deploy-prod, Job/Configure, true]`, { fs: 13 }) + `<p class="cap" style="margin:0">b55/ky-vong.yaml (“expectations”) — khach = a visitor with no account. Habit from Web Security 3.4: write “who may, who may not”, then check automatically.</p>`) },

  { t: 'Program 01: where the “convenient” version leaks', body: `
${cmp(['Who · where · permission', 'Expected', 'mo-hinh (good)', 'mo-hinh-xau', 'globalMatrix'], [
    ['cuong · web · Job/Build', y, okk, okk, bad],
    ['cuong · web · Job/Configure', n, okk, okk, okk],
    ['cuong · web/deploy-prod · Job/Build', n, okk, bad, okk],
    ['lan · web · Run/Replay', y, okk, okk, bad],
    ['lan · web/deploy-prod · Job/Build', y, okk, okk, bad],
    ['lan · web/deploy-prod · Job/Configure', n, okk, bad, okk],
    ['minh · web · Job/Read', n, okk, bad, okk],
    ['minh · mobile · Job/Build', y, okk, okk, bad],
    ['khach · web · Job/Read', n, okk, okk, okk],
    ['hoa · web/deploy-prod · Job/Configure', y, okk, okk, okk],
    ['<b>mismatches</b>', '', '<b>0/10</b>', '<span class="do"><b>3/10</b></span>', '<span class="do"><b>4/10</b></span>'],
  ], { fs: 12, kw: 300, km: '#404040', hm: ['#404040', '#404040', G, R, O] })}
${box('', '<b>-xau</b> (“bad”): authenticated gets Job/Read + Build, deploy-prod inherits — only adding, no subtracting. <b>globalMatrix</b>: folder grants ignored.', 'do2')}
<p class="cap" style="margin:0">SIMULATION (01-quyen.mjs) — ${TR}.</p>` },

  { t: 'Try it 3: review the JCasC file before loading', body: two(
    yml(`jenkins:
  securityRealm:
    local:
      allowsSignup: true
  authorizationStrategy:
    globalMatrix:
      entries:
        - group:
            name: "anonymous"
            permissions:
              - "Overall/Read"
              - "Job/Read"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Administer"
        - userOrGroup:
            name: "dev"
            permissions:
              - "Job/Configure"`, { fs: 12, hl: [4, 9, 16, 17] }) + `<p class="cap" style="margin:0">b55/xau-casc.yaml — deliberately wrong, never load it.</p>`,
    cmp(['node 02-soi.mjs', 'Problems'], [
      ['b55/casc/jenkins.yaml', '<span class="xanh">0</span> — sign-up off, projectMatrix, admin + authenticated: Overall/Read'],
      ['b55/xau-casc.yaml', '<span class="do">4</span>'],
      ['', 'allowsSignup not off: strangers create accounts'],
      ['', 'anonymous has permissions: Overall/Read, Job/Read'],
      ['', 'everyone logged in has: Overall/Administer'],
      ['', '“dev”: does not say whether user or group'],
    ], { fs: 15, kw: 170, km: '#404040', hm: ['#404040', R] }) + `<p class="cap" style="margin:0">A reviewer, NOT Jenkins’ own validator. ${TR}.</p>` +
    box('userOrGroup is the old style', 'Someone able to take a username equal to a group name could receive the group’s permissions. Write <code>user:</code> or <code>group:</code> explicitly.', 'do2'), 'r46') },

  { t: 'Try it 4: folders and permissions from code', body: two(
    jf(`{
  properties {
    authorizationMatrix {
      inheritanceStrategy {
        nonInheriting()
      }
      entries {
        user {
          name('lan')
          permissions(['Job/Read', 'Job/Build'])
        }
      }
    }
  }`, { fs: 14.5, hl: [5] }) + `<p class="cap" style="margin:0">03-sinh.mjs output: the block after <code>folder('web/deploy-prod')</code> — “wrote b55/casc/folders.yaml: 3 folders, 51 lines; top-level key: jobs” (${TR}).</p>`,
    box('Why generate', 'Ticking permissions folder by folder in the UI cannot be reviewed. matrix-auth supports Job DSL (5.2): <code>properties { authorizationMatrix { … } }</code> inside <code>folder(…)</code>. What you test and what you load share <b>one source</b>.', 'lam') +
    box('Groups in the lab', 'Jenkins’ own user database has no groups ⇒ the program expands each group into people. At a company groups come from LDAP/SSO: declare <code>group { name(\'doi-web\') … }</code> directly.', 'xanh') +
    box('Not run', 'This Groovy has not been run by a real Jenkins in the lesson.', ''), 'r46') },

  { t: 'A person’s permissions are not a build’s', to: true, body: `
${flow([
    { t: 'Person', s: 'has Job/Build on web; the UI stops them', mau: B },
    { t: 'Code', s: 'edits the Jenkinsfile — repo access decides', mau: O },
    { t: 'Build', s: 'runs as SYSTEM: may affect other jobs', mau: R },
  ], { h: 120, fs: 20 })}
${two(box('Build authorization docs', 'By default every build runs as the internal <b>SYSTEM</b> user with full permissions: run on any node, create or delete jobs, start and cancel other builds. Whoever edits a Jenkinsfile may do through a build what the UI would not let them do.', 'do2'),
    box('Defence', 'Review every Jenkinsfile change; protect the main branch; the controller takes no builds (<code>numExecutors: 0</code>, 3.3); teams that do not trust each other get separate agents, sometimes separate controllers. Authorize Project runs builds as a user — with limitations, read first.', 'xanh'))}` },

  { t: 'Signing in through LDAP', body: two(
    yml(`jenkins:
  securityRealm:
    ldap:
      configurations:
        - server: "ldaps://ldap.cong-ty.example"
          rootDN: "dc=cong-ty,dc=example"
          managerDN: "cn=jenkins-doc,dc=cong-ty,dc=example"
          managerPasswordSecret: "\${trim:\${readFile:/run/secrets/ldap_password}}"
          userSearch: "uid={0}"`, { fs: 11.5 }) + `<p class="cap" style="margin:0">b55/ldap.yaml — sample, fake domain. LDAP = the company phone book: one entry per person, with groups.</p>` +
    layers([
      { t: 'dc=example', s: 'last part of the domain cong-ty.example', i: 'net', mau: B },
      { t: 'dc=cong-ty', s: 'first part — these two levels = the rootDN', i: 'folder', mau: O },
      { t: 'uid=lan', s: 'the person whose login is lan (the service account: cn=jenkins-doc)', i: 'user', mau: G },
    ], { kw: 0, doc: true, thut: 18 }),
    icards([
      ['lock', 'ldaps://', 'LDAP over TLS, default port 636; a bare host = unencrypted 389.', G],
      ['search', 'rootDN · userSearch', 'Where to search; <code>{0}</code> = login name.', B],
      ['key', 'managerDN + password', 'A read-only service account, not a person’s.', O],
      ['warn', 'Referrals', 'LDAP plugin: SECURITY-3654 (remote code execution via unvalidated referrals). Keep the default <b>ignore</b>.', R],
    ], 1), 'r64') },

  { t: 'Signing in through SSO with OpenID Connect', body: `
${yml(`jenkins:
  securityRealm:
    oic:
      serverConfiguration:
        wellKnown:
          wellKnownOpenIDConfigurationUrl: "https://sso.cong-ty.example/.well-known/openid-configuration"
      clientId: "jenkins-labflow"
      clientSecret: "\${trim:\${readFile:/run/secrets/oidc_secret}}"
      userNameField: "preferred_username"
      groupsFieldName: "groups"
      properties:
        - escapeHatch:
            username: "cuu-ho"
            secret: "\${trim:\${readFile:/run/secrets/escape_secret}}"
            group: "devops"
        - "pkce"`, { fs: 12, hl: [12, 16] })}
${flow([
    { t: '1 · Open Jenkins', s: 'redirect to the IdP', mau: '#777' },
    { t: '2 · Log in at IdP', s: 'password + second factor', mau: B },
    { t: '3 · Come back', s: '…/securityRealm/finishLogin', mau: O },
    { t: '4 · Code → tokens', s: 'name + groups from claims', mau: G },
    { t: '5 · Matrix decides', s: 'group names must match', mau: P },
  ], { h: 100, fs: 17 })}
<p class="cap" style="margin:0">b55/oidc.yaml (oic-auth plugin, fake addresses). <b>pkce</b>: a stolen code is useless without Jenkins’ per-login secret (Authentication 8.2). <b>escapeHatch</b> “cuu-ho” (rescue): a backup account when the IdP is down — it bypasses SSO.</p>` },

  { t: 'LDAP or OIDC — and locking yourself out', body: `
${cmp(['', 'LDAP', 'OIDC / SAML'], [
      ['Does Jenkins see the password?', 'yes, then passes it to the directory', '<span class="xanh">no</span>'],
      ['Multi-factor (MFA)', 'hard to add at this step', 'handled by the IdP'],
      ['Disabling a leaver', 'disable in the directory', 'disable at the IdP'],
    ], { fs: 18, kw: 330, km: '#404040', hm: ['#404040', B, G] })}
${two(box('Not everything is revoked', 'API tokens and keys issued inside Jenkins must be checked when someone leaves. And Jenkins has <b>one realm at a time</b>: switch to SSO and local accounts stop working — try it on a copy.', 'do2'),
    box('The docs’ rescue', 'Listen on <b>127.0.0.1</b> only, put the setting below in JCasC (or edit config.xml: remove securityRealm and authorizationStrategy, useSecurity false), restart — turn security back on <b>right after</b>.', 'xanh'))}
${yml(`jenkins:
  authorizationStrategy: unsecured   # TEMPORARY: anyone who gets in has full control`, { fs: 15 })}` },

  { t: 'Audit trail: who did what, and when', body: two(
    yml(`unclassified:
  audit-trail:
    logBuildCause: true
    loggers:
      - logFile:
          log: "/var/jenkins_home/audit-%g.log"
          limit: 10
          count: 5`, { fs: 15 }) + `<p class="cap" style="margin:0">b55/casc/audit.yaml — %g = file number during rotation, count = files kept, limit = size cap per file; a syslog destination also exists. By default it records creating, configuring, deleting jobs, starting and deleting builds; logins, credential use and Groovy script runs too.</p>` +
    box('Trap — one shared admin account', 'Every line says “admin”: it cannot answer “who”. One SSO account per person; local admin / escape hatch for rescues only.', 'do2'),
    layers([
      { t: '1 · Audit Trail', s: 'who invoked which action, when', i: 'list', mau: B },
      { t: '2 · Job Config History', s: 'which lines of a job’s configuration changed', i: 'history', mau: O },
      { t: '3 · Git history', s: 'Jenkinsfile and JCasC: who changed, who approved', i: 'git', mau: G },
      { t: '4 · Proxy and IdP logs', s: 'where it came from, which login', i: 'net', mau: P },
    ], { kw: 0, doc: true }) +
    box('Watch out', 'Behind a proxy: set X-Forwarded-For, never trust a client’s own header. Admins can edit controller files ⇒ ship the log elsewhere. It starts when you switch it on. Job Config History had SECURITY-3742.', 'lam'), 'r46') },

  { t: 'Try it 5: check from outside, like a stranger', body: two(
    sh(`#!/usr/bin/env bash
# Ask Jenkins WITHOUT logging in: every path below must be refused.
set -euo pipefail
url="\${1:-http://localhost:8081}"
hong=0
for duong in /api/json /computer/api/json /job/web/api/json; do
  ma=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url$duong")
  case "$ma" in
    401 | 403 | 404) echo "OK    $ma $duong" ;;
    *) echo "HỎNG  $ma $duong"; hong=1 ;;
  esac
done
exit "$hong"`, { title: 'b55/kiem-cong.sh — HỎNG = BROKEN', fs: 12.5 }),
    cmp(['04-cong.mjs (two FAKE servers in Node)', 'Result'], [
      ['shellcheck kiem-cong.sh', 'no warnings'],
      ['fake: blocks anonymous (403)', '<span class="xanh">OK 403</span> ×3 paths · exit code 0'],
      ['fake: lets anonymous read (200)', '<span class="do">HỎNG 200</span> ×3 paths · exit code 1'],
    ], { fs: 15, kw: 250, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Not answers from Jenkins — it shows the script tells the two cases apart. ${TR}. All lesson YAML re-read with js-yaml (indentation only).</p>` +
    box('Correct on paper is not enough', 'Ask Jenkins without logging in. 401, 403 or 404 = refused.', 'xanh'), 'r64') },

  { t: 'Build it for real on your lab', body: `
${sh(`docker compose -f b52/compose.yaml down
cp -r b52 b55-lab
rm b55-lab/casc/jobs.yaml
openssl rand -base64 18 > b55-lab/secrets/lab_password
printf 'cloudbees-folder:6.1107.v31f8955765c8\\naudit-trail:472.vb_51e5934ec50\\n' >> b55-lab/plugins.txt`, { title: 'reference — inside jgc-lab (b52 from 5.2 exists); b55-lab is a copy to play with permissions', fs: 13 })}
${two(steps([
      'Swap in the securityRealm + authorizationStrategy blocks from Try it 3; keep nodes, unclassified',
      'Copy audit.yaml and the generated folders.yaml into b55-lab/casc/',
      'compose.yaml: <code>name: jgc-quyen</code> (a separate volume) + the lab_password secret',
    ]),
    box('You should see (not run here)', 'Only OK lines from kiem-cong.sh; <b>lan</b> gets 200 on /job/web and deploy-prod; <b>minh</b> on /job/web and <b>cuong</b> on deploy-prod do not (usually 404 — Jenkins hides the existence); the audit log shows your Build of thu-audit, with admin.', 'xanh') +
    box('Does not start?', '<code>docker compose -f b55-lab/compose.yaml logs jenkins</code> — find the YAML key it rejects.', 'lam'))}` },

  { t: 'GitHub, GitLab — and gating production', body: `
${cmp(['Question', 'Jenkins', 'GitHub', 'GitLab'], [
      ['Identity from', 'the security realm you pick', 'GitHub accounts (SAML SSO: Enterprise Cloud)', 'GitLab accounts, LDAP/SSO by edition'],
      ['Unit of permission', 'folder, job', 'organization, team, repository', 'group, subgroup, project'],
      ['Style', 'individual matrix cells', 'repository roles', 'roles: Reporter, Developer, Maintainer'],
      ['Guarding prod deploys', 'separate folder, input with submitter', 'environment with reviewers (private repos: by plan)', 'protected environment (Premium/Ultimate)'],
    ], { fs: 15, kw: 200, km: '#404040', hm: ['#404040', R, B, O] })}
${two(jf(`stage('Deploy prod') {
  steps {
    input message: 'Deploy prod?', submitter: 'release-managers'
    echo 'approved'
  }
}`, { fs: 13, hl: [3] }) + `<p class="cap" style="margin:0">Illustration, not run on a real Jenkins. GitHub Free, Pro and Team: required reviewers only for public repos.</p>`,
    box('input without submitter', 'Anyone with build permission can approve. Even with it: Administer can still approve, Job/Cancel can abort, whoever edits the Jenkinsfile can delete submitter ⇒ pair it with <b>code review</b> (GHA 9.4; GitLab 8.2, 8.4).', 'do2'))}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com', 'No Jenkins: one VPS, Compose, a deploy script run by hand. “Who may deploy” = who can get into the machine and push images — enough with a <b>single operator</b>. A second and third person releasing need separate accounts, per-task permissions, a record of who pressed.', 'lam') +
    box('19–20/08/2026', 'Several working sessions pressed the desktop app release at once: “who may press, and when” must be enforced by the system, not memory. Authorization answers “who”; preventing duplicates needs its own guard.', 'do2'),
    icards([
      ['user', 'SSO / LDAP, no sign-up', 'anonymous has no permissions; very few hold Administer.', B],
      ['layers', 'Groups, not individuals', 'Join a team = join a group; leave = removed.', G],
      ['folder', 'One folder per team', 'Team credentials inside; the prod deploy job where inheritance is cut.', O],
      ['search', 'Intern tasks', '“Why does the new person see no jobs?”, “add a folder from the template”. Ask which group you are in — not for Administer.', P],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'Authentication vs authorization in Jenkins?', 'Security realm checks identity (LDAP, SSO); authorization strategy decides what it may do, usually a matrix.', 'Why a matrix after SSO? → SSO proves employment, not project', '“Logged-in users can do anything”'],
    ['Fresher', 'Stop team A seeing team B’s jobs?', 'Project-based matrix, a folder per team, groups granted on the folder; globally only Overall/Read.', 'Grant globally, block on B? → no deny cell', '“Untick it on folder B”'],
    ['1–2 yrs', 'Move Jenkins to SSO — order?', 'Copy from JCasC, register the return address, map groups, rescue path, test normal + admin + API-token scripts, then the real one.', 'Why a rescue path? → IdP down or wrong mapping ⇒ nobody gets in', 'Switching directly on prod'],
    ['3+ yrs', 'Per-folder permissions — isolated?', 'No: builds run as SYSTEM; shared controller, plugins, agents. Separate agents, Jenkinsfile review, separate controllers if needed.', 'Cost of more controllers? → patching, backup, permissions ×N', 'Folders = isolation'],
  ], { fs: 16.5, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>The <b>security realm</b> answers “who”, the <b>authorization strategy</b> “what” — missing either leaves a hole</li>
<li>Sign-up off, nothing for anonymous; <b>Overall/Read is a real permission</b></li>
<li>Matrix permissions <b>only add</b>: keep a folder closed by not granting above it, or cut inheritance</li>
<li>Per-folder needs <b>Project-based</b>; grant to groups, one folder per team</li>
<li>Builds run as <b>SYSTEM</b>: Jenkinsfile review and separate agents are authorization too</li>
</ul>
${box('Next', '<b>5.6 — Lab 5</b>: a Jenkins you can delete and rebuild. Then Chapter 6 moves to GitLab CI.', 'lam')}` },
]);

function vsdBox() {
  return `<div class="vsd"><div class="sai"><div class="h">“I’ll just give you admin, it’s quicker”</div><p style="margin:0;font-size:21px">First week: you log in and see no jobs. Admin works today — and makes you a person who can do everything, everywhere, forever.</p></div>` +
    `<div class="dung"><div class="h">“Are you in the doi-web group yet?”</div><p style="margin:0;font-size:21px">The right reply: permissions come from your team’s group, on your team’s folder. This lesson shows why.</p></div></div>`;
}
