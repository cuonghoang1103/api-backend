/**
 * jgc-05-2 — Jenkins & GitLab CI · Chapter 5 · Lesson 5.2 "Configuration as Code (JCasC): Jenkins from a YAML file"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s05-jenkins-at-team-scale.mjs › jgc-5-2-jcasc.
 * YAML / Dockerfile / Groovy / lệnh chép nguyên (cú pháp ${…} thật của JCasC/Groovy viết \${…}). Output 01-soi, 02-phan-giai,
 * 03-gop, 04-lech, 05-quet in TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh, ghi "Vietnamese output translated". Docker/Jenkins: bài ghi
 * "Not run" ⇒ terminal "reference", kết quả mong đợi theo câu "you should see". Mật khẩu/token chỉ là giá trị giả của bài.
 */
import { lamDeck, jf, yml, sh, two, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-05-2', code: 'JGC 5.2', title: 'Configuration as Code (JCasC): Jenkins from a YAML file', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const yes = '<span class="xanh">Yes</span>', no = '<span class="do">No</span>';

export const slides = lamDeck({ chuong: 'Chapter 5 — Jenkins at team scale', bai: '5.2' }, [
  { cover: true, t: 'Configuration as Code:<br>Jenkins from a YAML file', sub: 'When the configuration lives in Git,<br>losing the controller no longer means losing your memory.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>Rebuild a Jenkins <b>from zero</b> without clicking through dozens of screens</li>
<li>Where <b>secrets</b> go once configuration is in Git — and where <b>jobs</b> come from</li>
<li>Write a JCasC file for the lab, check it before loading, rehearse deleting the controller</li>
</ul>
${two(box('First week of an internship', '“Set up a Jenkins like the running one so we can try an upgrade.” The running one was configured by hand for two years. Nobody remembers which fields changed, which plugins were added, where each credential points.', 'do2'),
    box('Analogy: the assembly drawing', 'Hand configuration = explaining by word of mouth how to arrange the taxi dispatch office. JCasC = the drawing: office burns down, rent a room, build the same thing. The drawing does not keep the log of past trips.', 'lam'))}
<p class="cap" style="margin:0">↪ Deploying to a VPS 4.1: configuration and secrets live outside the artifact and arrive at run time — here applied to the CI machine itself.</p>` },

  { t: 'Clicking in the UI vs JCasC in Git', body: `
${cmp(['Question', 'Clicking in the UI', 'JCasC in Git'], [
    ['Who changed what, when?', '<span class="do">hard to know without an audit plugin</span>', '<span class="xanh">read the commit history</span>'],
    ['Review before applying?', no, 'a merge request, like code'],
    ['A copy to try an upgrade?', 'click it again from memory', 'same files, another machine'],
    ['Undo a change?', 'remember the old value', 'revert the commit and reload'],
  ], { fs: 20, kw: 300, km: '#404040', hm: ['#404040', R, G] })}
${icards([
    ['plug', 'configuration-as-code', 'The plugin’s name in Jenkins. It does <b>not install plugins</b> for you — the README says so.', B],
    ['list', 'plugins.txt', 'The pinned plugin list, baked into the image.', O],
    ['file', 'the YAML', 'How Jenkins must behave. Both files travel together.', G],
  ], 3)}` },

  { t: 'How a Jenkins is built from code', body: `
${flow([
    { t: '1 · Build the image', s: 'pinned Jenkins + plugins.txt', mau: B },
    { t: '2 · Start', s: 'secrets at /run/secrets, YAML read-only', mau: O },
    { t: '3 · JCasC reads YAML', s: 'every ${…} replaced by a value', mau: N },
    { t: '4 · Apply', s: 'accounts, agents, credentials, jobs', mau: G },
  ], { h: 104, fs: 19 })}
${two(box('Where does Jenkins look?', '<code>CASC_JENKINS_CONFIG</code> (or Java property <code>casc.jenkins.config</code>): one or more comma-separated entries — a directory (scanned recursively for .yml/.yaml), a file, or an HTTP/HTTPS address.', 'lam'),
    box('Neither set?', 'The plugin looks for the single file <code>$JENKINS_HOME/jenkins.yaml</code>.', ''))}
${layers([
    { t: 'jenkins:', s: 'core — system message, executors, login, authorization, agents (nodes)', i: 'server', mau: B },
    { t: 'credentials:', s: 'the system-level credential store (4.2)', i: 'key', mau: R },
    { t: 'unclassified:', s: 'settings of most plugins — Jenkins address, shared libraries (5.1)', i: 'puzzle', mau: O },
    { t: 'tool: · jobs:', s: 'build tools (Git, JDK, Maven) · Job DSL scripts (needs job-dsl)', i: 'gear', mau: G },
  ], { kw: 210 })}` },

  { t: 'Step 1: pin Jenkins and its plugins', body: `
${two(sh(`# artifactId:version — read on plugins.jenkins.io on 2026-12-08
configuration-as-code:2156.v7733a_d4c8366
job-dsl:3759.v91c1108cc4dd
workflow-aggregator:608.v67378e9d3db_1
git:5.11.0
ssh-slaves:3.1097.v868116049892
ssh-credentials:372.…8cd
matrix-auth:3.3`, { title: 'b52/plugins.txt', fs: 13.5 }),
    box('A separate lab', 'jgc-lab/b52 is fully apart from the old lab Jenkins: another Compose project name, another volume, port <b>8081</b> — rehearse deletion without losing anything.', 'lam') +
    box('Versions read on 8 December 2026', 'When you study this, open each plugin page and check the security warnings (5.3) before reusing them.', 'do2'))}
${sh(`FROM jenkins/jenkins:2.580.3-jdk21
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --latest=false --plugin-file /usr/share/jenkins/ref/plugins.txt`, { title: 'b52/Dockerfile', fs: 15 })}
<p class="cap" style="margin:0"><code>jenkins-plugin-cli</code> is the plugin installer shipped in the official image; <code>--latest=false</code> keeps the pinned versions instead of pulling the newest.</p>` },

  { t: 'casc/jenkins.yaml: login, permissions, agent', body: `
${two(yml(`jenkins:
  systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien"
  numExecutors: 0
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "admin"
          password: "\${trim:\${readFile:/run/secrets/admin_password}}"
  authorizationStrategy:
    globalMatrix:
      entries:
        - user:
            name: "admin"
            permissions:
              - "Overall/Administer"`, { fs: 12, hl: [3, 9] }),
    yml(`  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1
        launcher:
          ssh:
            host: "agent"
            port: 22
            credentialsId: "jgc-agent-key"
            sshHostKeyVerificationStrategy:
              manuallyTrustedKeyVerificationStrategy:
                requireInitialManualTrust: false

unclassified:
  location:
    url: "http://localhost:8081/"`, { fs: 12, hl: [14] }))}
${icards([
    ['x', 'numExecutors: 0', 'The controller takes no builds.', R],
    ['user', 'securityRealm', '<code>local</code>: Jenkins’ own user database, self sign-up off.', B],
    ['lock', 'globalMatrix', 'A permission table (matrix-auth): only admin has full rights — finer ones in 5.5.', G],
    ['warn', 'Looser than real life', 'Trusts the agent’s host key on first connection; 0.1 pasted it by hand. Real servers: a pre-declared key.', O],
  ], 4)}` },

  { t: 'casc/credentials.yaml: no secret in Git', body: two(
    yml(`credentials:
  system:
    domainCredentials:
      - credentials:
          - basicSSHUserPrivateKey:
              scope: SYSTEM
              id: "jgc-agent-key"
              username: "jenkins"
              privateKeySource:
                directEntry:
                  privateKey: "\${readFile:/run/secrets/agent_key}"
          - usernamePassword:
              scope: GLOBAL
              id: "gitlab-read"
              username: "oauth2"
              password: "\${trim:\${readFile:/run/secrets/gitlab_token}}"`, { fs: 13.5, hl: [6, 11, 13, 16] }),
    icards([
      ['lock', 'scope: SYSTEM', 'Only Jenkins itself uses it — here to reach the agent. Jobs cannot take it.', R],
      ['key', 'scope: GLOBAL', 'Usable by jobs — the read-only GitLab token for checkout.', B],
      ['file', '\${readFile:…}', 'The value is read from <code>/run/secrets</code> at startup — Git only holds the blank.', G],
    ], 1), 'r64') },

  { t: 'casc/jobs.yaml: the first job, declared', body: `
${yml(`jobs:
  - script: |
      pipelineJob('labflow') {
        definition {
          cpsScm {
            scm {
              git {
                remote {
                  url('\${LABFLOW_REPO:-https://gitlab.com/ten-cua-ban/labflow.git}')
                  credentials('gitlab-read')
                }
                branch('*/main')
              }
            }
          }
        }
      }`, { fs: 13.5, hl: [9] })}
${two(box('What it does', 'Creates the job <b>labflow</b>, which reads the Jenkinsfile in your repository with the <code>gitlab-read</code> credential.', 'lam'),
    box('Your address', 'Edit the default value (the part after <code>:-</code>), or add a <code>LABFLOW_REPO</code> variable under environment of the jenkins service in Compose.', 'xanh'))}` },

  { t: 'compose.yaml: secrets in, YAML read-only', body: two(
    yml(`  jenkins:
    build: .
    ports:
      - "127.0.0.1:8081:8080"
    environment:
      CASC_JENKINS_CONFIG: /var/jenkins_casc
      CASC_STRICT_SECRET_RESOLUTION: "true"
      JAVA_OPTS: "-Djenkins.install.runSetupWizard=false"
    volumes:
      - casc_home:/var/jenkins_home
      - ./casc:/var/jenkins_casc:ro
    secrets:
      - admin_password
      - agent_key
      - gitlab_token`, { fs: 13, hl: [4, 7, 11] }) +
    `<p class="cap" style="margin:0">b52/compose.yaml (excerpt; port bound to 127.0.0.1 only) — project <code>name: jgc-casc</code>, an <code>agent</code> service built from ../lab/agent, file secrets under <code>./secrets/</code>, volume <code>casc_home</code>.</p>`,
    icards([
      ['lock', ':ro, outside JENKINS_HOME', 'casc is mounted read-only, outside the controller’s state.', B],
      ['shield', 'Strict secret resolution', '<code>CASC_STRICT_SECRET_RESOLUTION</code>: abort the load on an unresolved variable.', G],
      ['warn', 'runSetupWizard=false', 'Skips the wizard — only if the YAML sets up login and authorization, else Jenkins may run <b>without asking anyone to log in</b>.', R],
    ], 1), 'r64') },

  { t: 'Step 2: check the files before loading them', body: two(
    yml(`jenkins:
  numExecutors: 4
  securityRealm:
    local:
      allowsSignup: true
      users:
        - id: "admin"
          password: "admin123"
  authorizationStrategy: loggedInUsersCanDoAnything
credential:
  system: {}`, { fs: 17, hl: [2, 5, 8, 9, 10] }) + `<p class="cap" style="margin:0">b52/xau.yaml (“bad”) — deliberately wrong, kept outside casc/ so it is never loaded.</p>`,
    cmp(['node 01-soi.mjs …', 'Finding'], [
      ['b52/casc (3 files)', '<span class="xanh">error count: 0</span>'],
      ['xau.yaml · credential', 'unknown root key “credential” (typo?)'],
      ['jenkins.numExecutors: 4', 'builds will run on the controller'],
      ['…local.allowsSignup', 'anyone can sign up'],
      ['…users.0.password', 'secret written in plain text'],
      ['authorizationStrategy', 'logged in = can do anything'],
      ['xau.yaml', '<span class="do">error count: 5</span>'],
    ], { fs: 17.5, kw: 220, km: '#404040', hm: ['#404040', R] }) + `<p class="cap" style="margin:0">Reads real YAML with js-yaml — NOT Jenkins’ validator; it does not know which keys Jenkins understands. ${TR}.</p>`) },

  { t: 'Secrets in JCasC: blanks filled at startup', body: `
${two(cmp(['Syntax', 'Meaning (the plugin’s secrets document)'], [
      ['<code>\${NAME}</code>', 'from a secret source or an environment variable'],
      ['<code>\${NAME:-default}</code>', 'use the default when it is missing'],
      ['<code>\${readFile:/path}</code>', 'read a file on the controller'],
      ['<code>\${trim:…}</code>', 'remove trailing whitespace and newlines'],
      ['<code>^\${NAME}</code>', 'keep the text <code>\${NAME}</code> as it is'],
    ], { fs: 16, kw: 200, km: '#404040', hm: ['#404040', B] }),
    box('Secret sources', 'Files under <b>/run/secrets/</b> (Docker, Kubernetes), a .properties file, Vault, AWS Secrets Manager, Azure Key Vault… <b>Not</b> environment variables — the document calls that unsafe.', 'lam') +
    box('Mistyped name?', 'By default only a warning and an <b>empty string</b>. <code>CASC_STRICT_SECRET_RESOLUTION=true</code> aborts the load.', 'do2'))}
${sh(`mkdir -p secrets
printf 'secrets/\\n.env\\n' > .gitignore
[ -f secrets/admin_password ] || openssl rand -base64 24 > secrets/admin_password
[ -f secrets/agent_key ] || ssh-keygen -t ed25519 -N '' -C jgc-casc -f secrets/agent_key`, { title: 'b52/chuan-bi.sh (excerpt; then asks for the GitLab token once with read -r -s, writes .env) — secrets/ stays OUT of Git', fs: 14 })}` },

  { t: 'Program 02: how ${…} is resolved', body: two(
    cmp(['Value', 'Resolved to'], [
      ['admin password', '**** (16 characters)'],
      ['agent SSH key', '**** (9 characters)'],
      ['GitLab token', '**** (13 characters)'],
      ['repo URL', '"https://gitlab.com/ten-cua-ban/labflow.git"'],
      ['text to keep: <code>^\${BUILD_NUMBER}</code>', '"\${BUILD_NUMBER}"'],
      ['forgot to escape: <code>build so \${BUILD_NUMBER}</code>', '"build so " — <span class="do">WARNING: cannot resolve \${BUILD_NUMBER}</span>'],
      ['typo: <code>\${gitlab_tokn}</code>', '<span class="do">(EMPTY) — WARNING: cannot resolve \${gitlab_tokn}</span>'],
      ['default mode', 'load continues, <b>2</b> places become empty strings'],
      ['strict mode', '<span class="do">load ABORTED</span> — reload keeps old config; a <b>first start has none</b>'],
    ], { fs: 15, kw: 300, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">SIMULATION (not JCasC) — fake secret directory with fake values; ignores source precedence, Vault, decryption. ${TR}.</p>`,
    box('Trap — <code>\${BUILD_NUMBER}</code> in a script under jobs', 'You mean text for build time. JCasC sees <code>\${…}</code> first and replaces it while <b>loading</b>: empty by default, load aborted in strict mode (this lab). It applies to all JCasC values, not only secrets. Write <code>^\${BUILD_NUMBER}</code>; separate .groovy files read by a seed job do not pass through it.', 'do2') +
    box('Do not assume “a failed load is still safe”', 'On a fresh volume (after <code>down -v</code>) there is no old configuration — and the wizard is off.', ''), 'r64') },

  { t: 'Attacker’s view: configuration can read files', body: two(
    box('Think backwards', 'Whoever can edit the YAML can write <code>systemMessage: "\${SOME_SECRET}"</code> and read it on the home page. README + secrets document: anyone with write access to JCasC configuration must be trusted like someone who can read <b>every secret</b> ⇒ branch protection, strict review.', 'do2') +
    box('SECURITY-4429 — 25 November 2026 (High)', 'The validation endpoint, callable with <b>Overall/SystemRead</b>, resolved variables before validating and printed an invalid value in the error ⇒ controller files, environment variables, secret sources readable. Fixed in <b>2148.v9d0c041b_a_13c</b>. “Read only” is not automatically harmless.', 'do2'),
    box('Export configuration', 'Standard secrets are exported encrypted, but the plugin cannot guarantee every case. Read before pasting an export into Git or chat; it has no jobs and may not load as is.', 'lam') +
    cmp(['05-quet.mjs (real gitleaks 8.30.1)', 'Result'], [
      ['gitleaks exit code', '1'],
      ['github-pat on line 13', '<span class="xanh">caught</span> (fake token built at run time)'],
      ['password “admin123” on line 6', '<span class="do">NOT reported</span>'],
      ['shellcheck b52/chuan-bi.sh', 'exit code 0'],
    ], { fs: 15.5, kw: 260, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Default rules, one run. A check by key name (01-soi.mjs) covers the gap. ${TR}.</p>`) },

  { t: 'Several files, several teams: merging', body: two(
    yml(`jenkins:
  systemMessage: "Chao mung doi B"
  numExecutors: 2
unclassified:
  location:
    adminAddress: "doi-b@example.com"`, { fs: 16, hl: [3] }) + `<p class="cap" style="margin:0">b52/them-doi-b.yaml — team B’s extra file (“Welcome team B”).</p>` +
    box('Two strategies', '<b>errorOnConflict</b> (default): files may only supplement each other; the same value twice ⇒ error. <code>CASC_MERGE_STRATEGY=override</code>: a later file overrides an earlier one.', 'lam'),
    cmp(['03-gop.mjs', 'Result'], [
      ['errorOnConflict', '<span class="do">STOP: conflict at jenkins.systemMessage (b52/them-doi-b.yaml)</span>'],
      ['override · systemMessage', '“LabFlow CI - …” → “Chao mung doi B”'],
      ['override · numExecutors', '<span class="do">0 → 2</span>'],
      ['override · result', 'numExecutors=2, location = url + adminAddress'],
    ], { fs: 16, kw: 210, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">SIMULATION — single values only, not how the plugin merges lists. ${TR}.</p>` +
    box('Read the 0 → 2 line', 'Under override, an extra file <b>silently opened executors on the controller</b>. Keep the default.', 'do2'), 'r46') },

  { t: 'Rebuild the controller from zero', body: two(
    sh(`cd jgc-lab/b52
bash chuan-bi.sh                      # asks for the GitLab token once
docker compose up -d --build
docker compose logs -f jenkins        # Ctrl+C to stop following the log
# Open http://localhost:8081, log in as admin (secrets/admin_password)

# Rehearse losing the controller. ONLY inside b52: -v deletes this project's volumes
docker compose down -v
docker compose up -d`, { title: 'reference — not run (no Docker / Jenkins on the authoring machine)', fs: 12 }) +
    box('You should see', 'No “Unlock Jenkins” screen; a login page; then the “LabFlow CI…” message, agent agent1, two credentials and job labflow; no variable-resolution warning. <b>Done when</b> after <code>down -v</code> + <code>up -d</code> it is all back without clicking a field.', 'xanh'),
    `<div class="tcap">After every build, all three</div>` +
    steps([
      'Read the log: <code>docker compose logs jenkins</code> — Configuration as Code errors, unresolved variables',
      'Open the page in a <b>private window</b>: it must ask for a login. Dashboard straight away? <code>docker compose stop jenkins</code>, fix the files',
      'Keep the port on <b>127.0.0.1</b> until both checks pass',
    ]) +
    box('Why rehearse', 'GitLab.com, 31 January 2017: a backup mechanism never rehearsed may not work — same for “Jenkins from code”. Only delete-and-rebuild proves it.', 'do2'), 'r64') },

  { t: 'What comes back — and checking without loading', body: `
${cmp(['After rebuilding', 'Does it come back?', 'Thanks to'], [
      ['pinned Jenkins and plugin versions', yes, 'Dockerfile, plugins.txt'],
      ['login, permissions, agents, address', yes, 'jenkins.yaml'],
      ['credentials', 'Yes, if the secret files survive', 'an external secret store, not Git'],
      ['jobs', 'Yes, the job definitions', 'jobs / seed job'],
      ['build history, build numbers, artifacts', no, 'a JENKINS_HOME backup (lesson 10.1)'],
      ['anything clicked but not declared', no, 'nothing'],
    ], { fs: 16, kw: 360, km: '#404040', hm: ['#404040', G, B] })}
${two(sh(`read -r -s -p 'API token cua admin: ' JTOKEN; echo
curl -X POST -u "admin:$JTOKEN" -H 'Content-Type: application/yaml' \\
  --data-binary @casc/jenkins.yaml \\
  http://localhost:8081/manage/configuration-as-code/check`, { title: 'reference — check a file without loading it', fs: 11.5 }) +
    `<p class="cap" style="margin:0">You should see: a valid file ⇒ <code>[]</code>; a misspelled key ⇒ a list of issues. Reload: Manage Jenkins → Configuration as Code → Reload existing configuration.</p>`,
    box('/reload-configuration-as-code/', 'Off by default, on only with <code>CASC_RELOAD_TOKEN</code>. The token travels in the URL ⇒ proxy logs. Beginners: leave it off.', 'do2'), 'r64')}` },

  { t: 'Configuration drift: someone still clicks', body: two(
    yml(`jenkins:
  systemMessage: "LabFlow CI - sua trong Git, dung bam tren giao dien"
  numExecutors: 2
  quietPeriod: 5
  securityRealm:
    local:
      allowsSignup: false
  nodes:
    - permanent:
        name: "agent1"
        labelString: "linux docker"
        remoteFS: "/home/jenkins/agent"
        numExecutors: 1`, { fs: 11.5, hl: [3, 4, 11] }) + `<p class="cap" style="margin:0">b52/dang-chay.yaml (“running”) — a stand-in for an Export configuration dump (shortened; also unclassified.location).</p>`,
    cmp(['04: Git vs the running export', 'Git', 'Jenkins'], [
      ['<b>declared in Git, different on Jenkins</b>', '', ''],
      ['jenkins.numExecutors', '0', '<span class="do">2</span>'],
      ['…nodes.0.permanent.labelString', '"linux"', '<span class="do">"linux docker"</span>'],
      ['<b>on Jenkins, NOT declared in Git</b>', '', ''],
      ['jenkins.quietPeriod', '—', '5'],
    ], { fs: 15, kw: 240, km: '#404040', hm: ['#404040', B, R] }) + `<p class="cap" style="margin:0">Real run on fake data — single values only, sensitive branches skipped. ${TR}.</p>` +
    box('JCasC does not lock the UI', 'The next load sets declared values back; undeclared ones — test on a copy. Export regularly and compare. Fixed it in the UI in an emergency? Write it back into the YAML right away.', 'do2')) },

  { t: 'Job DSL and the seed job', body: `
${flow([
    { t: '1 · JCasC', s: 'builds the controller + one job: seed', mau: B },
    { t: '2 · Seed job', s: 'checks out labflow-jobs, runs jobDsl', mau: O },
    { t: '3 · Generated jobs', s: 'labflow-api · -web · -iot', mau: G },
    { t: '4 · Each Jenkinsfile', s: 'how that job builds (ch. 2)', mau: P },
  ], { h: 116, fs: 19 })}
${two(jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Seed') {
      steps {
        jobDsl targets: 'jobs/*.groovy',
               removedJobAction: 'DISABLE',
               removedViewAction: 'IGNORE'
      }
    }
  }
}`, { fs: 14, hl: [7] }) + `<p class="cap" style="margin:0">labflow-jobs/Jenkinsfile — not run (no Jenkins or Groovy).</p>`,
    box('Keep the roles clear', 'Job DSL <b>creates jobs</b>; the Jenkinsfile describes the work inside a job; a shared library holds the common parts. A seed job = a manager who reads the list of routes and draws up a duty board for each.', 'lam') +
    box('removedJobAction', 'A job removed from the script: <b>IGNORE</b> (default — stays, can still run) · <b>DISABLE</b> (this lesson) · <b>DELETE</b> (with its build history).', ''), 'r46')}` },

  { t: 'Approve every edit — or use the sandbox', body: two(
    jf(`// jobs/dich_vu.groovy — one list entry per service, Job DSL creates one job each
['labflow-api', 'labflow-web', 'labflow-iot'].each { ten ->
  pipelineJob(ten) {
    description('Sinh bởi seed job. Sửa trong Git, đừng sửa trên giao diện.')
    definition {
      cpsScm {
        scm {
          git {
            remote {
              url("https://gitlab.com/ten-cua-ban/\${ten}.git")
              credentials('gitlab-read')
            }
            branch('*/main')
          }
        }
      }
    }
  }
}`, { fs: 12, hl: [2] }) + `<p class="cap" style="margin:0">Letters and underscores only in the file name — Job DSL treats it like a Groovy class name. Description: “Generated by the seed job. Edit in Git, not in the UI.” Never switch script security off to stop the nagging (2.6).</p>`,
    steps([
      'First run: seed blocked ⇒ an admin reads, approves, reruns ⇒ three jobs',
      'Add one name, merge — the script content is now <b>different</b>',
      'Seed blocked again ⇒ approve the new version ⇒ the new job appears',
    ]) +
    cmp(['', 'Approval', 'Sandbox (sandbox: true)'], [
      ['After editing', 'an admin approves again', 'runs right away, if nothing blocked is called'],
      ['You need', 'an admin willing to read', 'Authorize Project + a user with Job/Create, Job/Configure'],
    ], { fs: 14, kw: 90, km: '#404040', hm: ['#404040', O, G] }) + `<p class="cap" style="margin:0">This lab’s plugins.txt has no Authorize Project ⇒ <code>sandbox: true</code> alone is not enough.</p>`, 'r64') },

  { t: 'What if… and the GitLab equivalent', body: two(
    icards([
      ['key', 'secrets/ is lost?', 'Configuration can be rebuilt, secrets cannot: they need their own home and a re-issue procedure (4.4).', R],
      ['plug', 'A plugin upgrade renames a key?', 'The next start may fail — try it on the b52 copy first.', O],
      ['git', 'GitLab equivalent', 'Self-managed: <code>/etc/gitlab/gitlab.rb</code> + <code>sudo gitlab-ctl reconfigure</code>; some settings live in the database (Admin page / API); runners in config.toml; jobs already in .gitlab-ci.yml — no seed job.', B],
    ], 1),
    box('cuongthai.com', 'No Jenkins ⇒ no JCasC. Part of the idea is there: Compose describes services, secrets in a .env on the VPS, deploy-nha.sh deploys. Ask the same question: if the VPS is lost, which files in Git rebuild it, and what lives only on its disk (PostgreSQL data, .env, things typed by hand)?', 'lam') +
    icards([
      ['user', 'Platform team repo', 'YAML, plugins.txt, Dockerfile reviewed via MR; tried on a temporary controller first.', G],
      ['search', 'Intern tasks', 'Add an agent to the YAML, a job to the seed script, move a clicked field into files (export, copy only what you need).', P],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'JCasC vs a Jenkinsfile?', 'JCasC = the controller’s configuration in YAML; a Jenkinsfile = one project’s pipeline in its repo.', 'Why both? → the factory vs how one product is made', 'JCasC replaces the Jenkinsfile'],
    ['Fresher', 'Where do secrets go?', 'Git holds only <code>\${…}</code> blanks; values from secret files or a store at run time; strict mode on.', 'Why not env variables? → docs: unsafe, easy to print', '“Encrypt and commit, done”'],
    ['1–2 yrs', 'The controller died — recover?', 'Image from code, mount secrets, load YAML, run the seed; history from a JENKINS_HOME backup.', 'Does it work? → rehearse on an empty machine', 'JCasC replaces backups'],
    ['3+ yrs', 'Risks of CI config in Git?', 'Merging there ≈ admin (readFile, Job DSL, trusted library); protect the branch, dedicated reviewers, advisories.', 'Many teams? → sandboxed job scripts vs platform-owned config', 'Listing only benefits'],
  ], { fs: 19, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>JCasC = the controller as <b>YAML in Git</b> + a pinned <b>plugins.txt</b> (it installs no plugins)</li>
<li>Git holds <code>\${…}</code> blanks; secrets come from <b>/run/secrets</b> or a store; <b>strict mode</b> on</li>
<li>Escape build-time text: <code>^\${BUILD_NUMBER}</code></li>
<li>Write access to the YAML ≈ reading every secret — protect and review it</li>
<li><b>Rehearse</b> delete-and-rebuild; history still needs a JENKINS_HOME backup</li>
<li>Jobs come from <b>Job DSL</b> via a seed job — approval or sandbox, never off</li>
</ul>
${box('Next', '<b>5.3 — Plugins</b>: power, dependency hell and security advisories.', 'lam')}` },
]);
