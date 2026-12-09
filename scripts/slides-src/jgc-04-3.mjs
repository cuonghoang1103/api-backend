/**
 * jgc-04-3 — Jenkins & GitLab CI · Chapter 4 · Lesson 4.3 "How secrets leak in Jenkins" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-4-3-ro-ri). Mã/lệnh/output chép từ bài.
 * Chỉ dùng giá trị GIẢ của bài (token "gia-…", gia-de-thu, tài khoản/IP giả trong quyen.yaml / access.log).
 * Output TIẾNG VIỆT của 01/02/03/04/05/06/07/08 ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 * Bài KHÔNG đưa mã dump credential ⇒ slide cũng không.
 */
import { lamDeck, jf, yml, sh, psql, two, three, box, c, ic, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-04-3', code: 'JGC 4.3', title: 'How secrets leak in Jenkins', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;
const ok = (t) => `<span class="xanh">${t}</span>`, bad = (t) => `<span class="do">${t}</span>`;

/* bảng trạng thái HTTP theo thứ tự thu hồi */
const revoke = () => {
  const W = 1110, H = 236, rows = [
    ['0. leak just discovered', 200, 200], ['1. delete the build log', 200, 200],
    ['2. issue new token, update the store', 200, 200], ['3. revoke the old token at the issuer', 401, 200]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="470" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#404040">whoever holds the copy</text>`;
  s += `<text x="830" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#404040">the pipeline</text>`;
  rows.forEach(([t, a, b2], i) => {
    const y = 34 + i * 50;
    s += `<rect x="0" y="${y}" width="330" height="42" rx="8" fill="${i === 3 ? '#e3f4e9' : '#f4f4f4'}" stroke="${i === 3 ? G : '#bbb'}" stroke-width="1.8"/>` +
      `<text x="14" y="${y + 27}" font-size="16" font-weight="700" fill="#333">${t}</text>`;
    const cell = (x, v) => { const m = v === 200 ? R : G; return `<rect x="${x}" y="${y}" width="260" height="42" rx="8" fill="${hx(m)}18" stroke="${m}" stroke-width="2"/><text x="${x + 130}" y="${y + 28}" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">HTTP ${v}${v === 200 ? ' — gets in' : ' — refused'}</text>`; };
    s += cell(340, a) + `<rect x="700" y="${y}" width="260" height="42" rx="8" fill="#e3f4e918" stroke="${G}" stroke-width="2"/><text x="830" y="${y + 28}" text-anchor="middle" font-size="18" font-weight="800" fill="${G}">HTTP ${b2} — works</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 4 — Credentials and secrets', bai: '4.3' }, [
  { cover: true, t: 'How secrets leak<br>in Jenkins', sub: 'Echo, Groovy string interpolation, build logs,<br>the script console — even when the credential<br>was stored correctly.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Why <code>sh "…"</code> and <code>sh '…'</code> are worlds apart</li>
<li>What <b>set -x</b> prints, and what the <b>Script Console</b> can reach</li>
<li>Find which builds printed a secret; state a <b>revocation plan</b> in order</li>
</ul>
${two(box('First week of the internship', 'You add a few debug lines to “fix the failing API stage”; the build turns green. Two days later: why is the <b>database password in the Console Output</b>? You never echoed it. <b>The shell printed it.</b>', 'lam'),
    box('The taxi dispatcher', 'The secret is a gate code. <b>Double quotes</b>: you read it aloud over the radio. <b>Single quotes</b>: “it is in the envelope in your car”. <b>set -x</b>: a driver who narrates everything. <b>Script Console</b>: the key to the dispatch room.', ''))}` },

  { t: 'Four leak paths specific to Jenkins', body: `
${icards([
    ['file', 'Path 1 · Groovy pastes it', 'Double quotes put the value into the script text: open to command injection, and Jenkins warns.', R],
    ['term', 'Path 2 · The shell prints it', 'set -x, env, error messages, debug commands.', O],
    ['folder', 'Path 3 · Outside the log', 'Workspace files, artifacts, test reports, network requests.', P],
    ['key', 'Path 4 · Rights', 'Editing the pipeline, the Script Console, the JENKINS_HOME disk, backups.', B],
  ], 2)}
${box('Already covered', 'GitHub Actions 6.1 and Web Security 7.3: masking is a string replacement on the way to the log, not a fence. Recall 4.2: secret variables show ****; secret file contents do not. Not proven again here.', 'lam')}` },

  { t: 'Two kinds of quotes: Groovy or the shell?', body: `
${cmp(['Written as', 'Who replaces <code>\${X}</code>', 'What the shell receives'], [
    ['<code>\'…\'</code> or <code>\'\'\'…\'\'\'</code>', 'Groovy leaves it; the <b>shell</b> replaces it at run time', ok('The variable name')],
    ['<code>"…"</code> or <code>"""…"""</code>', '<b>Groovy</b> replaces it first (string interpolation)', bad('The real value, as if you had typed it')],
  ], { fs: 21, kw: 230, hm: ['#404040', B, O] })}
${flow([
    { t: '1 · Controller reads', s: 'double quotes: value pasted HERE', mau: R },
    { t: '2 · String to agent', s: 'carries the secret / only the name', mau: O },
    { t: '3 · Shell parses', s: 'every pasted ; is shell syntax', mau: P },
    { t: '4 · Program runs', s: 'curl gets the value as an arg', mau: B },
  ], { h: 118, fs: 19 })}
${box('Step 4 holds for both quote styles', 'A Jenkinsfile is Groovy; the <code>sh</code> step hands a string to a shell on the agent. Whatever the quotes, an external program such as curl gets the real value <b>as an argument</b> — which <code>ps</code> can read.', 'lam')}` },

  { t: 'Jenkinsfile.ro-ri: four lines, two styles', body: `
${jf(`withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
  // A: Groovy pastes the value into the command (double quotes)
  sh "curl -sS -H 'Authorization: Bearer \${API_TOKEN}' http://127.0.0.1:20410/a"
  // B: the shell reads the variable itself (single quotes)
  sh 'curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/b'
  // C: a parameter typed by whoever presses Build, pasted into the command
  sh "echo ghi-chu: \${params.GHI_CHU}"
  // D: same parameter, read through an environment variable
  sh 'echo "ghi-chu: $GHI_CHU"'
}`, { fs: 14.5, hl: [3, 7] })}
${capm('Stage <b>Goi API</b> (“call the API”), re-indented. The pipeline declares <code>parameters { string(name: \'GHI_CHU\', defaultValue: \'phat hanh\', description: \'Ghi chu cho lan deploy\') }</code> — a deploy note.')}
${box('01-nhay.mjs', 'Reads this very file, plays Groovy (only the <code>\${…}</code> replacement), then hands the string to a <b>real bash</b>; curl is replaced by a function that prints the argument it receives. Fake token “gia-…”; GHI_CHU is typed as <code>v1; echo LENH-LA-DA-CHAY</code> (harmless, but has a <code>;</code>).', 'lam')}` },

  { t: 'What the agent and the shell really get', body: `
${cmp(['Line', 'Quotes', 'String handed to the agent', 'Holds the token?', 'Shell output'], [
    ['A', 'DOUBLE', '<code>curl -sS -H \'Authorization: Bearer &lt;REAL TOKEN&gt;\' …/a</code>', bad('YES'), 'curl receives: Authorization: Bearer &lt;REAL TOKEN&gt;'],
    ['B', 'single', '<code>curl -sS -H "Authorization: Bearer $API_TOKEN" …/b</code>', ok('no'), 'curl receives: Authorization: Bearer &lt;REAL TOKEN&gt;'],
    ['C', 'DOUBLE', '<code>echo ghi-chu: v1; echo LENH-LA-DA-CHAY</code>', 'no', bad('ghi-chu: v1<br>LENH-LA-DA-CHAY')],
    ['D', 'single', '<code>echo "ghi-chu: $GHI_CHU"</code>', 'no', ok('ghi-chu: v1; echo LENH-LA-DA-CHAY')],
  ], { fs: 15, kw: 60, hm: ['#404040', B, O, R, G] })}
${capm(`node 01-nhay.mjs — SIMULATION of one rule from “Using a Jenkinsfile”: double quotes interpolate first, single quotes do not. ${TR}.`)}
${three(box('A vs B', 'Same header — so people think they are equal. Only A hands the agent a string <b>already holding the token</b>. At the far end both put it on curl’s command line.', 'lam'),
    box('C = command injection', 'No secret on that line — yet whoever typed into GHI_CHU ran their own <code>echo</code> <b>inside the block holding the token</b>.', 'do2'),
    box('D is safe', 'A shell reading a variable’s value inside shell double quotes does not treat it as syntax — the <code>;</code> is printed as text.', 'xanh'))}` },

  { t: 'The attacker’s angle, and the process list', body: two(
    box('No right to edit the Jenkinsfile is needed', 'Controlling <b>one interpolated value</b> is enough: a parameter box, a branch name, a pull request title. If it is a command that sends the environment out, inside withCredentials, the token is gone.', 'do2') +
    box('Defence', 'Never interpolate into <code>sh</code>; read through environment variables like line D; check parameter values against an allow list (2.2).', 'xanh') +
    box('The masker cannot rewrite the process table', 'On a shared agent with several executors, another team’s build may see it. Who reads whose arguments depends on OS settings — do not bet on that.', 'lam'),
    cmp(['', 'A: double', 'B: single', 'Fixed: stdin'], [
      ['Script text on agent', bad('token'), '$API_TOKEN', '$API_TOKEN'],
      ['Arguments of curl', bad('token'), bad('token'), ok('no token')],
      ['Injection, warning', bad('Yes'), 'No', 'No'],
    ], { fs: 15, kw: 150, hm: ['#404040', R, O, G] }) +
    cmp(['02-ps.mjs (real)', 'ps sees', 'Token?'], [
      ['doi-so (argument)', '<code>bash -c sleep 2; : Bearer-&lt;REAL TOKEN&gt;</code>', bad('YES')],
      ['bien (variable)', '<code>bash -c sleep 2; : Bearer-$API_TOKEN</code>', ok('NO')],
    ], { fs: 14.5, kw: 130, hm: ['#404040', B, R] }) + capm(`One run, macOS arm64, Node 26.8.1. cau-hinh-ps.sh compares “value pasted into a string” with “variable name” on <code>bash -c</code> arguments — not a copy of Jenkins (the sh step writes its text to a file). ${TR}.`)) },

  { t: 'The warning Jenkins prints', body: `
${psql(`Warning: A secret was passed to "<step name>" using Groovy String interpolation, which is insecure.
         Affected argument(s) used the following variable(s): <variable names>
         See https://jenkins.io/redirect/groovy-string-interpolation for details.`, { title: 'copied from the Pipeline plugin source (DSL.java, workflow-cps) — not output from this lesson', fs: 14.5 })}
${icards([
    ['warn', 'Only a warning', 'By default the build keeps running and stays green.', O],
    ['gear', 'Admin can change the mode', 'System property <code>…workflow.cps.DSL.UNSAFE_GROOVY_INTERPOLATION</code>: warn (default) · fail · ignore.', B],
    ['eye', 'Bound credentials only', 'Line C (injection through a parameter) does not trigger it.', P],
  ], 3)}
${box('Trap — “the log shows ****, so double quotes are fine too”', 'A and B both produce **** — the log cannot tell them apart. A’s string held the token before it reached the shell; and B still gives curl the token as an argument. Review the <b>code</b>, not the log; fix the warning, do not switch it off.', 'do2')}` },

  { t: 'The right way: Jenkinsfile.da-sua', body: `
${jf(`withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
  sh '''
    set +x
    printf 'header = "Authorization: Bearer %s"\\\\n' "$API_TOKEN" |
      curl -sS -K - http://127.0.0.1:20410/a
  '''
  sh 'echo "ghi-chu: $GHI_CHU"'
}`, { fs: 13.5, hl: [2, 3, 4, 5] })}
${capm('Stage Goi API of Jenkinsfile.da-sua (“fixed”), re-indented: triple single quotes, tracing off, header fed to curl through stdin (<code>-K -</code>).')}
${two(steps([
    '<code>printf</code> is a shell built-in: no separate process; the token travels through a <b>pipe</b> into curl',
    '<code>\\\\n</code> in Groovy ⇒ the shell receives <code>\\n</code> (Groovy single-quoted strings still process escapes)',
    '<code>"$API_TOKEN"</code>: shell double quotes inside Groovy single quotes — two layers',
  ]),
    cmp(['08-kiem.mjs (real)', 'Result'], [
      ['shellcheck: 3 scripts + the sh body', ok('exit code 0 (all four)')],
      ['run the fixed sh body (fake gia-de-thu)', ok('exit code 0')],
      ['server received the right header', ok('YES')],
      ['token in the shell’s -xe log', ok('NO')],
    ], { fs: 15, kw: 280, hm: ['#404040', G] }) + capm(`Scripts: nap-env.sh, nap-env-tat.sh, cau-hinh-ps.sh; quyen.yaml re-read (key: jenkins). Local server on 127.0.0.1:20410. ${TR}.`))}` },

  { t: 'echo, env and “printing to be sure”', body: `
${cmp(['Debug line', 'Risk', 'Use instead'], [
    ['A slice, reversed, letters spaced out', 'No longer matches the original string ⇒ not masked', '<code>test -n "$API_TOKEN" &amp;&amp; echo "da co token"</code>'],
    ['<code>env</code> / <code>printenv</code> dumping everything', 'Variables derived from a secret print as they are', 'Print only the non-sensitive variable you need'],
    ['<code>cat</code> on a config file, secret file, SSH key', 'File contents are not masked', '<code>test -s "$ENV_FILE"</code>, or count the lines'],
    ['<code>curl -v</code> when an API errors', 'Prints request headers, including Authorization', '<code>curl -sS -o /dev/null -w \'%{http_code}\' …</code>'],
    ['Secret written to a file, then <code>archiveArtifacts</code>', 'Outside masking; anyone downloading the artifact reads it', 'Do not write it; if you must, delete it in <code>post</code>, never archive'],
  ], { fs: 16.5, kw: 300, hm: ['#404040', R, G] })}
${box('Limitations of Credentials Masking (official blog)', 'Jenkins recognises a few transformed forms (version-dependent), but masking is against <b>accidental</b> exposure, not someone doing it on purpose. <code>echo "\${API_TOKEN}"</code> as Jenkins’s own step: still masked, but Jenkins warns. Design nothing on “surely it gets masked”.', 'lam')}` },

  { t: 'set -x: the shell narrates everything', body: `
${sh(`# Step that loads a .env file then calls a service. ENV_FILE is set by Jenkins (file binding).
. "$ENV_FILE"
test -n "$DB_PASSWORD"
echo "da nap cau hinh"`, { title: 'nap-env.sh', fs: 12 })}
${capm('<b>nap-env-tat.sh</b> (“tracing off”) is the same three lines with <code>set +x</code> first — its comment: <i>Same job, but tracing is turned OFF before touching the secret.</i>')}
${two(psql(`SIMULATION — real sh -xe; masker replaces only ENV_FILE's value
== sh -xe nap-env.sh
  + . ****
  ++ DB_USER=labflow
  ++ DB_PASSWORD=<REAL PASSWORD>
  + test -n <REAL PASSWORD>
  + echo 'da nap cau hinh'
  da nap cau hinh
  password in the log: YES
== sh -xe nap-env-tat.sh
  + set +x
  da nap cau hinh
  password in the log: NO`, { title: '$ node 03-set-x.mjs', fs: 11, hl: [5, 6, 9] }) + capm(`No echo touched the password; it appears twice. ${TR}.`),
    box('The sh step turns it on for you', 'No <code>#!</code> line ⇒ default shell with <b>-xe</b>. Jenkins masks the file <b>path</b>, not the values inside.', 'do2') +
    cmp(['set +x', ''], [
      ['where', 'before the first line touching a secret — each sh step is a new shell'],
      ['limits', 'stops tracing only: not echo, errors, curl -v'],
      ['children', 'a child with set -x, or <code>bash -x</code>, turns it back on'],
    ], { fs: 14, kw: 80, hm: ['#404040', B] }))}` },

  { t: 'Screen a Jenkinsfile before review', body: two(
    cmp(['node 04-soi.mjs', 'Finding'], [
      ['<b>Jenkinsfile.ro-ri</b>', 'secret variables: API_TOKEN'],
      ['line 11', bad('SECRET EXPOSED (API_TOKEN)')],
      ['line 15', bad('COMMAND INJECTION (value pasted into the shell)')],
      ['lines to fix', '<b>2</b>'],
      ['<b>Jenkinsfile.da-sua</b>', 'secret variables: API_TOKEN'],
      ['lines to fix', ok('<b>0</b>')],
    ], { fs: 17, kw: 230, hm: ['#404040', R] }) + capm(`A text search, not a Groovy parser: looks for <code>sh|bat|powershell</code> followed by a double-quoted string containing <code>$</code>, incl. <code>sh(returnStdout: true, script: "…")</code>. ${TR}.`),
    box('Still crude', 'Only a string opened on the same line as <code>sh</code>. It misses calls split over several lines, multi-line <code>"""</code> strings, strings built earlier in a Groovy variable, shared libraries. It may over-report when <code>\\$X</code> is escaped for the shell.', 'do2') +
    box('Use it to nudge a reviewer', '…never to declare a file “clean”.', 'lam'), 'r46') },

  { t: 'No Administer needed to read a credential', body: `
${flow([
    { t: 'Way in', s: 'branch / PR that gets built, or Replay', mau: O },
    { t: 'Borrow', s: 'ask for ANY ID the job can reach', mau: N },
    { t: 'Read', s: 'transform it so the masker misses', mau: R },
  ], { h: 108, fs: 20 })}
${two(box('Official Jenkinsfile page', 'A Pipeline that uses credentials can also disclose them — <b>do not let untrusted Pipeline jobs use trusted credentials</b>. Example: an intern may edit LabFlow’s unit-test Jenkinsfile; a <b>global</b> deploy key is reachable from it. Put the key in the deploy job’s folder. Also: test scripts, Makefile, package.json run inside the block see the same variable.', 'do2'),
    cmp(['Defence', 'What to do'], [
      ['Scope per folder', 'store a credential in the folder of the jobs that need it'],
      ['Unknown PRs', 'no secret; run nothing from that PR inside a credential block; check multibranch trust'],
      ['Restrict Replay', '<b>Run / Replay</b> — implied by Job / Configure: give neither'],
      ['Review', 'Jenkinsfile + called scripts before merge (not Replay, not pre-review builds)'],
    ], { fs: 15, kw: 150, hm: ['#404040', G] }))}` },

  { t: 'Script Console: the master key', body: two(
    cmp(['Official documentation', ''], [
      ['Access', 'controlled by <b>Administer</b>'],
      ['Reaches', 'OS commands on the controller and agents, files Jenkins can read, <b>decrypting configured credentials</b>'],
      ['Restraint', 'none for an administrator — Script Console = admin rights'],
      ['Remote', 'POST to <code>/script</code> or <code>/scriptText</code>: a leaked admin API token opens it'],
    ], { fs: 15.5, kw: 110, hm: ['#404040', R] }) +
    jf(`println Jenkins.get().getNumExecutors()
println "whoami".execute().text`, { fs: 16 }) + capm('Two harmless lines for <b>your lab</b> (Manage Jenkins → Script Console → Run). Expected (not run): the controller’s executor count and the OS account running Jenkins — <b>not root</b>. No credential-dumping code here, on purpose.'),
    layers([
      { t: '1 · Folders, scopes', s: 'stop other teams’ jobs — not someone editing an allowed job', i: 'folder', mau: G },
      { t: '2 · Masking ****', s: 'stops accidental exposure in logs', i: 'eye', mau: B },
      { t: '3 · Administer', s: 'Script Console goes around both layers above', i: 'key', mau: O },
      { t: '4 · JENKINS_HOME', s: 'disk or a backup with the full key set: no Jenkins login needed (1.3)', i: 'db', mau: R },
    ], { kw: 0 }) +
    box('CVE-2024-23897 (24 January 2024)', 'Arbitrary file reads on the controller through the CLI; one consequence listed: decrypting stored secrets. Nobody needed admin. Patch per advisories (5.3).', 'do2'), 'r46') },

  { t: 'Who holds the master key? Fake config', body: two(
    yml(`jenkins:
  authorizationStrategy:
    globalMatrix:
      entries:
        - user:
            name: "truong-nhom"
            permissions:
              - "Overall/Administer"
        - user:
            name: "intern-moi"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"`, { fs: 12, hl: [11, 12] }) + capm('quyen.yaml — a JCasC fragment (5.2) of a FAKE controller, wrong on purpose; “authenticated” gets Overall/Read + Job/Build. truong-nhom = team lead, intern-moi = new intern.'),
    box('What this log can say', 'With nginx, the user field is filled only when the request carries HTTP Basic credentials (e.g. an API token). A browser session via the form or SSO carries only a cookie ⇒ <code>-</code>.', 'lam') +
    box('Two questions for operations', 'Who <b>can</b> open the Script Console (read the permission config: JCasC + Matrix Authorization)? Who <b>has</b> used it (read the access log)?', ''), 'r64') +
    sh(`10.0.0.5 - truong-nhom [08/Dec/2026:09:12:01 +0700] "GET /job/labflow-deploy/41/console HTTP/1.1" 200 5120
10.0.0.9 - intern-moi [08/Dec/2026:09:30:44 +0700] "GET /script HTTP/1.1" 200 8330
10.0.0.9 - intern-moi [08/Dec/2026:09:31:10 +0700] "POST /script HTTP/1.1" 200 9012
203.0.113.7 - robot-cu [08/Dec/2026:23:58:02 +0700] "POST /scriptText HTTP/1.1" 200 311
10.0.0.5 - truong-nhom [08/Dec/2026:10:02:19 +0700] "POST /job/labflow-deploy/build HTTP/1.1" 201 0
10.0.0.12 - - [08/Dec/2026:11:15:07 +0700] "POST /script HTTP/1.1" 200 4021`, { title: 'access.log of the reverse proxy (fake)', fs: 11 }) },

  { t: 'Who sent code to the Script Console?', body: two(
    cmp(['06-ai-mo-duoc.mjs', 'Result'], [
      ['<b>who has Overall/Administer</b>', '(= can open the Script Console)'],
      ['user', 'truong-nhom'],
      ['user', bad('intern-moi')],
      ['<b>POSTs of code in access.log</b>', ''],
      ['08/Dec/2026:09:31:10', 'intern-moi from 10.0.0.9 → /script'],
      ['08/Dec/2026:23:58:02', bad('robot-cu from 203.0.113.7 → /scriptText (NOT on the admin list!)')],
      ['08/Dec/2026:11:15:07', '<code>-</code> from 10.0.0.12 → /script (unknown: check Audit Trail, match IP and time)'],
    ], { fs: 15, kw: 220, hm: ['#404040', B] }) + capm(`Real run on fake data; <code>GET /script</code> only opens the page, so it is skipped. ${TR}.`),
    steps([
      'intern-moi has no reason to be an admin',
      'intern-moi <b>sent code</b>',
      'robot-cu sent code near midnight from an unfamiliar address, not on the list — changed config or a group not expanded? Investigate',
      'someone at 10.0.0.12 sent code; the log does not say who',
    ]) +
    box('Limits', 'An access log: address, path, time — who only if recorded, <b>never what code ran</b>. Use the <b>Audit Trail</b> plugin (logs Groovy scripts by default; only since installed) and ship logs to another machine.', 'lam') +
    box('Trap — Administer “to install one plugin”', 'Plugins, Script Console and every secret come with the same permission. “Logged-in users can do anything” = everyone is admin.', 'do2'), 'r46') },

  { t: 'Leaked: find out where it went', body: two(
    cmp(['Search (05)', 'Found in jobs/labflow-deploy/…'], [
      ['DB_PASSWORD verbatim', 'builds/41/log'],
      ['DB_PASSWORD base64', 'builds/43/log'],
      ['DB_PASSWORD base64 of user:secret', 'builds/43/log'],
      ['', '<b>3 places</b>'],
      ['GIT_TOKEN verbatim', 'builds/42/log — <b>1 place</b>'],
      ['gitleaks dir (by shape)', 'builds/42/log github-pat · builds/41/log generic-api-key'],
      ['', '<b>2 findings</b> — build 43 missed'],
    ], { fs: 15.5, kw: 270, hm: ['#404040', B] }) + capm(`Real run on a FAKE JENKINS_HOME/jobs/&lt;job&gt;/builds/&lt;n&gt;/log tree; fake values assembled at run time, never printed. ${TR}.`),
    box('Reading it', 'Known value + encodings also finds build 43 (a Basic header) — twice, as <code>ci:</code> is exactly 3 bytes. gitleaks guesses by shape: 41 and 42, not 43; the generic rule may differ next run.', 'lam') +
    box('Never pass the secret as an argument', '<code>grep PASSWORD-VALUE …</code> stays in shell history and the process table: use an env variable or a locked-down file.', 'do2') +
    box('Logs are not the only place', 'Artifacts, test reports, agent workspaces, emails/chat with logs, log collectors, backups.', ''), 'r64') },

  { t: 'Revocation: the order decides everything', body: `
${revoke()}
${capm(`07 · SIMULATED token issuer; the HTTP requests on 127.0.0.1:20411 are real. 200 = gets in, 401 = refused. ${TR}.`)}
${steps([
    '<b>Report now</b> — time, job, build number; never paste the value into chat · <b>Cut access</b> — new one, update the store (keep the ID), revoke the old; urgent ⇒ revoke first, accept a red pipeline',
    '<b>Check for use</b> in the issuer’s logs · <b>Clean copies</b> (build log, artifacts, workspaces, backups, log collectors) · <b>Fix the cause</b> and similar jobs',
  ])}` },

  { t: 'What revoking means, per kind', to: true, body: `
${cmp(['What leaked', 'Revoking means', 'Often missed'], [
    ['API token', 'Revoke it at the service that issued it', 'Only changing it in Jenkins'],
    ['SSH key', 'Remove the public key from <b>authorized_keys</b> on every server; new pair', 'Deleting the credential while servers still accept the old key'],
    ['Database password', 'Change it, update every app using it, close old connections', 'A service that shares the account'],
    ['A whole .env file', 'Change <b>every</b> value in the file', 'Only the line seen in the log'],
    ['Stranger in the Script Console / JENKINS_HOME', 'Every credential and API token on the controller is leaked; consider a clean rebuild', 'Only the “suspected” credential'],
  ], { fs: 18, kw: 240, hm: ['#404040', R, O] })}
${box('Secret reached Git?', 'Add history removal — <b>after</b> revoking (↪ Git 8.3). Leaked into a job only three people see? Revoke anyway: you do not know where the log was copied.', 'lam')}` },

  { t: 'The three platforms side by side', body: `
${cmp(['Leak path', 'Jenkins', 'GitHub Actions', 'GitLab CI'], [
    ['Value pasted before the shell runs', 'Groovy double-quoted string', '<code>\${{ … }}</code> written directly in <code>run:</code>', 'The shell reads variables; careful with <code>eval</code>'],
    ['Log masking', '**** for bound values', '*** for secrets', 'Only masked variables: one line, no spaces, ≥ 8 characters'],
    ['Pipeline editors can read secrets', 'Yes, without Administer: built branch/PR, Replay; every credential the job reaches', 'Yes: whoever edits a workflow that receives them', 'Yes: whoever changes a pipeline that receives them'],
    ['Administrative master key', 'Script Console on your controller', 'Repo and org administrators', 'Admins of a self-hosted instance'],
  ], { fs: 16, kw: 230, hm: ['#404040', N, B, P] })}
${box('Also', 'GitLab’s docs: masking is not guaranteed against someone doing it on purpose. GitLab variables: 7.4. Removing long-lived secrets from Jenkins: 4.4.', 'lam')}` },

  { t: 'Try it on your lab, and what if…', body: `
${jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Hai loai nhay') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh "true \${API_TOKEN}"
          sh 'true "$API_TOKEN"'
        }
      }
    }
  }
}`, { fs: 12.5, hl: [7, 8] })}
${two(box('Expected (not run) — made-up value for labflow-thu-token', 'Both green; the trace shows **** in both; a Groovy String interpolation warning naming sh and API_TOKEN. Delete the double-quoted line ⇒ the warning is gone.', 'xanh'),
    cmp(['What if…', 'Then'], [
      ['Groovy var + secret?', '<code>withEnv</code> for the Groovy variable; keep single quotes'],
      ['Windows agent?', '<code>%X%</code>, <code>$env:X</code> — still single-quoted; bat: <code>@echo off</code>'],
      ['<code>#!/bin/bash</code> first?', 'no automatic -xe ⇒ write <code>set -euo pipefail</code>'],
    ], { fs: 14.5, kw: 150, hm: ['#404040', B] }))}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('cuongthai.com: no Jenkins', 'Secrets in <code>.env</code> on the VPS, images built at home, hand-run deploy — no Script Console to worry about.', 'lam') +
    box('But leak path 2 works the same', 'A script that loads <code>.env</code>, debugged with <code>bash -x</code>, prints every value on screen and into whatever log catches it. The “master key” there is whoever can SSH into the VPS.', 'do2') +
    box('When Jenkins is worth it', 'Several people need to deploy without holding SSH — you then take on a new master key to guard.', ''),
    layers([
      { t: 'Review', s: 'double-quoted sh, cat on a secret file, curl -v get sent back', i: 'eye', mau: B },
      { t: 'fail mode', s: 'secret interpolation set to fail: the warning cannot be ignored', i: 'x', mau: R },
      { t: 'Few admins', s: 'Script Console during incidents, with a witness or a ticket', i: 'lock', mau: O },
      { t: 'Runbook', s: 'who revokes what, whom to call; outsourcing may require telling the customer — report, do not quietly delete', i: 'book', mau: G },
      { t: 'Intern tasks', s: '“search for secret interpolation”, “add set +x to steps loading .env”', i: 'user', mau: P },
    ], { kw: 0 })) },

  { t: 'Interview questions', body: `
${cmp(['Level', 'Question → sample answer', 'Common mistake'], [
    ['Intern', '<code>sh "…\${TOKEN}"</code> vs <code>sh \'…$TOKEN\'</code>? → Groovy substitutes first vs the shell reads the variable; double quotes paste the secret into the script (injection, warning). Neither hides curl’s arguments ⇒ stdin or a config file', '“Jenkins masks it, so they are the same”'],
    ['Intern', 'A token in the Console Output? → report, revoke + reissue at the issuer, check use, then clean the log and fix the pipeline. Delete the build first? Fine, but no substitute', 'Only “delete the log”'],
    ['1–2 yrs', 'Single quotes — how can it still leak? → set -x loading a secret file, transformed values, files/artifacts, network requests, child program arguments', 'Believing set +x covers everything'],
    ['3+ yrs', 'Admin account taken over? → every secret on the controller (and its agents) leaked; isolate, keep logs, revoke by importance, rebuild from Git, review target logs. Why not just change the password? A back door may exist', '“Credentials are encrypted, so we are safe”'],
  ], { fs: 20.5, kw: 80, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Secret or outside data in a command: <b>single-quoted</b> Groovy; for external programs, pass secrets through <b>stdin</b> or a config file</li>
<li>**** masking only acts on the <b>log</b> — not the process table, files or network</li>
<li>The sh step enables <b>-xe</b>: put <code>set +x</code> before handling a secret</li>
<li>Pipeline editors read what the job reaches; <b>Administer</b> reads everything via the Script Console</li>
<li>Once leaked, <b>revoke at the issuer</b>; deleting the log does not kill it</li>
</ul>
${box('Next', '<b>4.4 — External secret stores: Vault and cloud secret managers</b>.', 'lam')}` },
]);
