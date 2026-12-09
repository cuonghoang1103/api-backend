/**
 * jgc-08-5 — Jenkins & GitLab CI · Chapter 8 · Lesson 8.5 "The rest of the platform: security scanning templates, Auto DevOps,
 * the agent for Kubernetes, package registry, Pages" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s08-delivering-with-gitlab.mjs › jgc-8-5-gitlab-khac.
 * YAML / script / lệnh chép nguyên (cắt đoạn ghi "excerpt"). Output 01, 02, 03, 04, 07 có dòng TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh
 * đúng từng dòng, ghi "Vietnamese output translated"; output kubectl (05) và js-yaml (06) tiếng Anh giữ nguyên.
 */
import { lamDeck, yml, sh, two, three, box, icards, cmp, layers, flow, steps, hub, glPipe, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-08-5', code: 'JGC 8.5', title: 'The rest of the platform', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

export const slides = lamDeck({ chuong: 'Chapter 8 — Delivering with GitLab', bai: '8.5' }, [
  { cover: true, t: 'The rest of the platform', sub: 'Security templates, Auto DevOps, the agent for Kubernetes,<br>package registry, Pages — know exactly what each does and does not do.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>What <b>two lines of security scanning</b> give you — and how to write your own <b>security gate</b></li>
<li>What <b>Auto DevOps</b> does · how the <b>agent for Kubernetes</b> connects a cluster</li>
<li>How to use the <b>package registry</b> and <b>Pages</b></li>
</ul>
${two(box('First week of an internship', '“Please add a scanning stage.” You paste two include lines, the pipeline is green, you report done. A week later: “There is a <b>High</b> severity finding — why could it still be merged?”', 'do2'),
    box('↪ GitHub Actions 14.2 · Web Security 10.2', 'A scanner produces findings; somebody has to read them. Here only how GitLab plugs scanners into a pipeline. Tuning rules: the DevSecOps course. include/extends: 7.3 · rules: 6.4.', 'lam'))}
${sh(`mkdir -p jgc-lab/b85
cd jgc-lab && npm install js-yaml@4
cd b85`, { title: 'setup — Node 22+, npm, kubectl (client only)', fs: 15 })}` },

  { t: 'Analogy: an office building’s services', body: `
${hub({ t: 'Your rented floor', s: 'repository + pipeline', i: 'box' }, [
    { t: 'Security templates', s: 'bag scanner: writes a record, does not lock the door', i: 'search', mau: R },
    { t: 'Auto DevOps', s: 'all-inclusive — if you live the way it assumes', i: 'gear', mau: O },
    { t: 'Agent for Kubernetes', s: 'a rep inside the warehouse phones the building', i: 'phone', mau: B },
    { t: 'Package registry', s: 'internal parcel store, fetched by version', i: 'folder', mau: G },
    { t: 'Pages', s: 'the notice board outside: static pages', i: 'book', mau: P },
  ], { bw: 420, h: 350, bh: 84 })}
${box('Ask two questions about every service', 'Which GitLab <b>plan</b> has it (Free, Premium, Ultimate)? And what <b>permissions</b> does it run with?', 'lam')}` },

  { t: 'Turning on SAST and secret detection', body: two(
    yml(`stages: [test, gate, deploy]
include:
  - template: Jobs/SAST.gitlab-ci.yml
  - template: Jobs/Secret-Detection.gitlab-ci.yml
variables:
  AST_ENABLE_MR_PIPELINES: "true"
  SAST_EXCLUDED_PATHS: "spec, test, tests, tmp, docs"
security-gate:
  stage: gate
  image: node:22
  needs: [semgrep-sast]
  script:
    - node ci/cong-bao-mat.mjs gl-sast-report.json ci/ngoai-le.json
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH`, { fs: 12.5, hl: [3, 4, 6] }) +
    `<p class="cap" style="margin:0">bao-mat.gitlab-ci.yml (“security”) — excerpt; also a workflow gate (6.4) and unit-test. Not run (no Runner); parsed with js-yaml and simulated.</p>`,
    layers([
      { t: 'include: template', s: 'SAST adds analyzer jobs — for JS/TS <b>semgrep-sast</b>; secret detection adds <b>secret_detection</b>', i: 'puzzle', mau: B },
      { t: 'stage test', s: 'the template jobs sit in test: your stages <b>must keep test</b>', i: 'layers', mau: O },
      { t: 'AST_ENABLE_MR_PIPELINES', s: 'security jobs run in branch pipelines only by default; "true" (18.0+) adds MR pipelines', i: 'merge', mau: P },
      { t: 'SAST_EXCLUDED_PATHS', s: 'paths not scanned; default spec, test, tests, tmp', i: 'folder', mau: G },
      { t: 'security-gate', s: 'YOUR job, not GitLab’s — section 3', i: 'shield', mau: R },
    ], { kw: 0, doc: true }), 'r64') },

  { t: 'What each plan gives you', body: `
${cmp(['What you want', 'Free / Premium', 'Ultimate'], [
    ['Basic SAST with open-source analyzers, downloadable JSON report', '<span class="xanh">Yes</span>', '<span class="xanh">Yes</span>'],
    ['Pipeline secret detection', '<span class="xanh">Yes</span>', '<span class="xanh">Yes</span>'],
    ['New findings shown inside the merge request, vulnerability management', '<span class="do">No</span>', '<span class="xanh">Yes</span>'],
    ['Dependency scanning (third-party libraries)', '<span class="do">No</span>', '<span class="xanh">Yes</span>'],
  ], { fs: 19, kw: 620, km: '#404040', hm: ['#404040', B, P] })}
<p class="cap" style="margin:0">Per the documentation pages read on 9 December 2026 — plans change quickly: check again before promising a customer.</p>
${two(yml(`include:
  - template: Jobs/Dependency-Scanning.v2.gitlab-ci.yml`, { fs: 16 }) + `<p class="cap" style="margin:0">The SBOM-based variant the docs recommend — not run (needs Ultimate).</p>`,
    box('Old Gemnasium variant', 'Deprecated since GitLab <b>17.9</b>. Still on Jobs/Dependency-Scanning.gitlab-ci.yml? Tell the owner, read the migration page first. Without Ultimate: your own <code>npm audit</code> job (Web Security 8.1).', 'do2'))}` },

  { t: 'Try it 1: which jobs are actually created?', body: `
${yml(`semgrep-sast:
  extends: .sast-analyzer
  rules:
    - if: $SAST_DISABLED == 'true'
      when: never
    - if: $AST_ENABLE_MR_PIPELINES == "true" && $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $AST_ENABLE_MR_PIPELINES == "true" && $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH`, { fs: 12, hl: [6] })}
<p class="cap" style="margin:0">template-rut-gon.yml — trimmed excerpt of Jobs/SAST (9 Dec 2026); .sast-analyzer extends sast (stage test), allow_failure: true.</p>
${cmp(['01-job-nao-duoc-tao.mjs', 'AST_ENABLE_MR_PIPELINES', 'Branch push, no MR', 'Merge request pipeline'], [
    ['templates only, no gate', '"true"', 'unit-test, semgrep-sast, secret_detection', 'unit-test, semgrep-sast, secret_detection'],
    ['templates only, no gate', '(not set)', 'unit-test, semgrep-sast, secret_detection', '<span class="do">unit-test</span> — scanners vanish'],
    ['with security-gate', '"true"', '… + security-gate', '… + security-gate'],
    ['with security-gate', '(not set)', '… + security-gate', '<span class="xanh">ERROR, pipeline cannot be created: security-gate needs semgrep-sast</span>'],
  ], { fs: 13, kw: 170, hm: ['#404040', B, G, P] })}
<p class="cap" style="margin:0">SIMULATION (first matching rule + needs). Also printed: semgrep-sast after extends: stage=test allow_failure=true; stages contain "test"? true. ${TR}.</p>` },

  { t: 'The same forgotten variable, two outcomes', body: `
${cmp(['AST_ENABLE_MR_PIPELINES forgotten, MR pipeline', 'What happens', 'Do you find out?'], [
    ['Templates included, no gate', 'the pipeline runs with only unit-test', '<span class="do">No</span> — scanners vanish silently, the MR is still green'],
    ['security-gate with needs: [semgrep-sast]', 'GitLab cannot create the pipeline; not even unit-test runs', '<span class="xanh">Yes</span> — an error names the missing needed job'],
  ], { fs: 18, kw: 330, hm: ['#404040', B, G] })}
${glPipe([
    { t: 'test', jobs: [{ t: 'unit-test', st: 'ok' }, { t: 'semgrep-sast', st: 'fail' }, { t: 'secret_detection', st: 'ok' }] },
    { t: 'gate', jobs: [{ t: 'security-gate', st: 'wait' }] },
  ], { w: 1110, jh: 34, gap: 6, needs: [['semgrep-sast', 'security-gate']] })}
<p class="cap" style="margin:0">Illustration — the gate needs semgrep-sast. Don’t add <code>optional: true</code> to a security gate: a loud error beats a silent skip.</p>
${two(box('allow_failure: true is inherited', 'A red scanner is not a red pipeline.', 'do2'),
    box('Trap — SAST_EXCLUDED_PATHS: "docs"', 'Replaces the defaults: test, tests scanned again. Copy the defaults, append.', 'do2'))}` },

  { t: 'A green job does not mean clean code', body: `
${flow([
    { t: '1 · Scan', s: 'semgrep-sast writes the report', mau: B },
    { t: '2 · Keep', s: 'artifacts: reports + paths', mau: G },
    { t: '3 · Judge', s: 'security-gate: your rule', mau: O },
    { t: '4 · Block', s: '“Pipelines must succeed”', mau: R },
  ], { h: 104, fs: 18 })}
${sh(`try {
  baoCao = JSON.parse(readFileSync(tepBaoCao, 'utf8'));
  ngoaiLe = JSON.parse(readFileSync(tepNgoaiLe, 'utf8'));
  if (!Array.isArray(baoCao.vulnerabilities)) throw new Error('thiếu mảng vulnerabilities');
} catch (e) {
  console.error(\`KHÔNG ĐỌC ĐƯỢC đầu vào: \${e.code ?? e.message}\`);
  process.exit(2); // no report must NOT count as clean
}
const conHan = (v) => ngoaiLe.some((n) =>
  n.file === v.location.file && n.line === v.location.start_line && n.expires >= homNay);
const chan = baoCao.vulnerabilities.filter((v) =>
  ['Critical', 'High'].includes(v.severity) && !conHan(v));
process.exit(chan.length > 0 ? 1 : 0);`, { title: 'ci/cong-bao-mat.mjs (“security gate”) — excerpt; template does 1–2, steps 3–4 are yours (Ultimate: approval policies)', fs: 11.8 })}
${three(box('Fail closed', 'No readable report ⇒ red (exit 2). A crashed scanner is not clean code.', 'do2'),
    box('Expiring exceptions', 'ci/ngoai-le.json: file, line, expiry, ticket — expired ⇒ red again.', 'lam'),
    box('Only High + Critical block', 'Blocking every level on day one makes the team switch the gate off.', 'xanh'))}` },

  { t: 'Try it 2: the gate in four situations', body: `
${sh(`{
  "vulnerabilities": [
    { "name": "SQL query built by string concatenation", "severity": "High",
      "location": { "file": "src/rooms.mjs", "start_line": 14 } },
    { "name": "Insecure random value used for a token", "severity": "Medium",
      "location": { "file": "src/booking.mjs", "start_line": 8 } }
  ]
}`, { title: 'gl-sast-report.mau.json — hand-written SAMPLE with only the fields the gate reads, not scanner output', fs: 11.5 })}
${sh(`[
  { "file": "src/rooms.mjs", "line": 14, "expires": "2026-12-31",
    "reason": "input is a fixed enum, ticket LAB-41" }
]`, { title: 'ci/ngoai-le.json (“exceptions”)', fs: 11.5 })}
${cmp(['02-cong-chan.mjs case', 'Gate prints', 'Job'], [
    ['valid exception (today 2026-12-09)', 'found: 2, blocking: 0', '<span class="xanh">exit 0 · GREEN</span>'],
    ['expired exception (today 2027-01-02)', 'found: 2, blocking: 1 · High src/rooms.mjs:14 SQL query built by string concatenation', '<span class="do">exit 1 · RED</span>'],
    ['no exception', 'found: 2, blocking: 1 · High src/rooms.mjs:14 SQL query built by string concatenation', '<span class="do">exit 1 · RED</span>'],
    ['scanner dead, no report', 'CANNOT READ input: ENOENT', '<span class="do">exit 2 · RED</span>'],
  ], { fs: 14, kw: 270, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">The real gate ran; its input is fake. ${TR}. Note the last case: exit <b>2</b>, not 0.</p>` },

  { t: 'Attacker’s view: who guards the gate?', body: `
${yml(`security-gate:                # same job name as in the template: keys here override it
  script: [echo bo-qua]
  allow_failure: true`, { fs: 15 })}
<p class="cap" style="margin:0">Not run; bo-qua = skipped. Gate script + exceptions live in the repo: an MR can edit them, override the job or delete the include. A shared template gives reuse, <b>not enforcement</b>.</p>
${cmp(['Approach', 'Plan', 'What it protects'], [
    ['Pipeline execution policy (injects jobs, managed outside the project repo)', 'Ultimate', '<span class="xanh">enforcement</span>: the policy’s jobs run whatever the project’s .gitlab-ci.yml says'],
    ['Required CODEOWNERS approval for .gitlab-ci.yml, ci/, CODEOWNERS — on the protected branch', 'Premium+', 'still editable, but cannot be merged until the owner approves'],
    ['A shared template and nothing else', 'every plan', '<span class="do">enforces nothing</span>'],
  ], { fs: 15, kw: 400, hm: ['#404040', P, G] })}
${two(box('GATE_TODAY', 'Test-only: whoever starts a manual pipeline could turn back the date. Remove it.', 'do2'),
    box('CVE-2025-30066 (March 2025)', 'tj-actions/changed-files leaked secrets into CI logs (GitHub side): outside code runs in your pipeline.', 'do2'))}` },

  { t: 'CODEOWNERS: make CI changes need approval', body: two(
    sh(`/.gitlab-ci.yml       @nhom-cuong/devops
/ci/                  @nhom-cuong/devops
/.gitlab/CODEOWNERS   @nhom-cuong/devops`, { title: '.gitlab/CODEOWNERS — not run; nhom-cuong/devops is a made-up group', fs: 15 }) +
    steps(['Invite the group with <b>Developer</b> or higher — only its direct members can approve',
      'Settings → Repository → Branch rules → main → <b>Require approval from code owners</b> (Premium+); keep “Allowed to push and merge” at No one',
      'Test it: an MR editing one line under ci/ must ask that group for approval']),
    box('Only ONE file is read', 'GitLab looks at the root, then docs/, then .gitlab/. A CODEOWNERS already in one of the first two places ⇒ this one is ignored.', 'do2') +
    box('Invalid owner ⇒ auto-approved', 'A misspelled or uninvited group does not block — it approves. That is why step 3 matters.', 'do2') +
    box('On Free', 'security-gate guards against <b>carelessness, not intent</b>; reviewers read CI changes themselves (8.4).', 'lam'), 'r46') },

  { t: 'Auto DevOps: a pre-written pipeline', body: `
${flow([
    { t: 'Build', s: 'root Dockerfile, else Buildpacks', mau: B },
    { t: 'Test', s: 'auto test, code quality', mau: G },
    { t: 'Secure', s: 'SAST, secrets, container scan', mau: R },
    { t: 'Deploy', s: 'review apps + Kubernetes', mau: P },
  ], { h: 110, fs: 19 })}
<p class="cap" style="margin:0">Analogy: a lunch box — fast and good enough, but you cannot ask for less onion. Dependency scanning and DAST need Ultimate.</p>
${two(yml(`include:
  - template: Auto-DevOps.gitlab-ci.yml
variables:
  TEST_DISABLED: "true"
  CODE_QUALITY_DISABLED: "true"`, { fs: 15 }) + `<p class="cap" style="margin:0">auto-devops.gitlab-ci.yml — not run. TEST_DISABLED only has to be present; SAST_DISABLED must equal "true" — look each up in the variable table.</p>`,
    box('Switching it on', 'Settings → CI/CD → Auto DevOps → “Default to Auto DevOps pipeline”. An admin may enable it instance-wide; a .gitlab-ci.yml takes precedence.', 'lam') +
    box('Needs', 'Kubernetes, an ingress controller, wildcard DNS, a privileged Docker runner — without Kubernetes, deploy and review apps are skipped.', 'do2'))}
<p class="cap" style="margin:0"><b>Two pages disagree (9 Dec 2026):</b> container scanning is listed on every plan, yet the Auto DevOps stages page says it is skipped below Ultimate — on Free, check whether container_scanning was created.</p>` },

  { t: 'When to use Auto DevOps — and when not', to: true, body: `
${cmp(['Situation', 'Use Auto DevOps?'], [
    ['Quick trial of a simple web app, a Kubernetes cluster already exists', '<span class="xanh">Fine</span>, to see what it produces'],
    ['A customer project that must explain every step and gets audited', '<span class="do">No</span> — explicit pipeline; borrow single template jobs'],
    ['Docker Compose deployment on one VPS (like cuongthai.com)', '<span class="do">No</span> — its deploy part targets Kubernetes'],
    ['Monorepo, several services, special deploy order (migrations first)', '<span class="do">No</span> — you will fight the template’s assumptions'],
  ], { fs: 22, kw: 600, km: '#404040', hm: ['#404040', B] })}
${flow([{ t: 'include one job', s: 'e.g. Jobs/Build.gitlab-ci.yml', mau: B }, { t: 'write the rest', s: 'explicit, explainable', mau: G }], { w: 700, h: 100, fs: 18 })}
${box('A common middle road', 'Include only one job and write the rest yourself.', 'xanh')}` },

  { t: 'The agent for Kubernetes: cluster calls GitLab', to: true, body: `
${flow([
    { t: 'install once', s: 'agentk dials KAS, keeps the line', mau: B },
    { t: 'job runs', s: 'gets a KUBECONFIG', mau: O },
    { t: 'kubectl', s: 'job → KAS, not into the cluster', mau: P },
    { t: 'execute', s: 'KAS → agentk → API server', mau: G },
  ], { h: 140, fs: 19 })}
<p class="cap" style="margin:0">The crude way exposes the API server to the internet and stores a kubeconfig in a CI variable; the agent reverses the direction (Kubernetes 0.2: an order = a call to the API server).</p>
${cmp(['Name', 'What it does', 'Runs CI jobs?'], [
    ['Jenkins agent (3.2)', 'machine or pod that takes builds', '<span class="xanh">Yes</span>'],
    ['GitLab Runner (6.3)', 'pulls jobs and runs them, possibly inside a cluster', '<span class="xanh">Yes</span>'],
    ['GitLab agent for Kubernetes', 'a secure connection between GitLab and a cluster', '<span class="do">No</span>'],
  ], { fs: 20, kw: 360, hm: ['#404040', B, O] })}` },

  { t: 'Connecting a cluster in three steps', body: two(
    yml(`ci_access:
  projects:
    - id: nhom-cuong/labflow`, { fs: 16 }) +
    `<p class="cap" style="margin:0">1 · .gitlab/agents/labflow-staging/config.yaml on the default branch of nhom-cuong/labflow-ha-tang (“infra”) — authorized projects share the top-level group.</p>` +
    box('2 · Register', 'Operate → Kubernetes clusters → Connect a cluster ⇒ an <b>agent access token</b>: store it like a password.', 'lam') +
    box('You should see (not run)', 'The agent pod running in the new namespace; the clusters page reports it connected. Done when GitLab shows the agent’s last connection.', 'xanh'),
    sh(`helm repo add gitlab https://charts.gitlab.io
helm repo update
helm upgrade --install labflow-staging gitlab/gitlab-agent \\
  --namespace gitlab-agent-labflow --create-namespace \\
  --set image.tag=<phien-ban-agentk> \\
  --set config.token=<agent-access-token> \\
  --set config.kasAddress=<dia-chi-kas>`, { title: 'reference — 3 · install with Helm (general shape; no cluster here)', fs: 12.5 }) +
    `<p class="cap" style="margin:0">The three bracketed values (agentk version, token, KAS address) come from the registration screen.</p>` +
    box('Default permissions are very wide', 'The generated Helm command gives the agent’s service account <b>cluster-admin</b> — the docs warn not to use that in production. CI jobs get the agent’s permissions by default ⇒ whoever edits an authorized project’s CI file can do anything. Narrow RBAC, limit by environments in ci_access, access_as (Premium+).', 'do2'), 'r46') },

  { t: 'The deploy job: pick the agent’s context', body: two(
    yml(`deploy-staging:
  stage: deploy
  image:
    name: registry.example.com/tools/kubectl:1.34.1
    entrypoint: [""]
  environment:
    name: staging
  resource_group: staging
  variables:
    KUBE_CONTEXT: nhom-cuong/labflow-ha-tang:labflow-staging
  script:
    - kubectl config get-contexts
    - kubectl config use-context "$KUBE_CONTEXT"
    - kubectl apply --namespace labflow-staging -f k8s/`, { fs: 13.5, hl: [10, 13] }),
    box('Context = path/to/config-project:agent-name', 'The name of “which cluster I am talking to”. An authorized job gets a KUBECONFIG with one context per shared agent.', 'lam') +
    box('Push vs GitOps', 'The docs call “a CI job runs kubectl” the push style — weaker, not advised for production. GitLab recommends <b>GitOps</b> with Flux alongside agentk.', 'do2') +
    `<p class="cap" style="margin:0">trien-khai-k8s.gitlab-ci.yml (“deploy”) — excerpt, not run; made-up kubectl image: use one your team controls.</p>`, 'r64') },

  { t: 'Try it 3: the wrong context name', body: `
${sh(`$ kubectl config get-contexts -o name
nhom-cuong/labflow-ha-tang:labflow-staging
(exit 0)
$ kubectl config use-context labflow-staging
error: no context exists with the name: "labflow-staging"
(exit 1)
$ kubectl config use-context nhom-cuong/labflow-ha-tang:labflow-staging
Switched to context "nhom-cuong/labflow-ha-tang:labflow-staging".
(exit 0)`, { title: 'node 05-context.mjs — the REAL kubectl client reads a FAKE kubeconfig with a GitLab-style context name (no cluster exists)', fs: 15, hl: [4, 5] })}
${two(box('Use the full name', 'Beginners type the bare agent name (labflow-staging) and get exactly the middle error. <code>kubectl config get-contexts</code> shows the full one.', 'lam'),
    box('Default permissions are very wide', 'An authorized CI job gets the agent’s permissions — by default cluster-admin from the generated Helm command. Narrow RBAC, limit by environments.', 'do2'))}` },

  { t: 'Package registry: publish an npm package', body: `
${yml(`publish-npm:
  stage: publish
  image: node:22
  script:
    - echo "@nhom-cuong:registry=https://\${CI_SERVER_HOST}/api/v4/projects/\${CI_PROJECT_ID}/packages/npm/" > .npmrc
    - echo "//\${CI_SERVER_HOST}/api/v4/projects/\${CI_PROJECT_ID}/packages/npm/:_authToken=\${CI_JOB_TOKEN}" >> .npmrc
    - npm publish
  rules:
    - if: $CI_COMMIT_TAG`, { fs: 12, hl: [6] })}
<p class="cap" style="margin:0">goi-npm.gitlab-ci.yml — excerpt, not run on GitLab. Line 1: the @scope lives in this project’s registry; line 2: CI_JOB_TOKEN for exactly that address.</p>
${two(cmp(['04-npm-registry.mjs (real npm, fake registry)', 'Result'], [
      ['package without "files"', 'contains <span class="do">.env</span>, package.json, src/slots.mjs'],
      ['"files": ["src"]', 'contains package.json, src/slots.mjs'],
      ['[A] token line matches the registry path', 'exit 0 · PUT …/projects/123/packages/npm/@labflow-demo%2fslots auth=Bearer job-token-gia'],
      ['[B] wrong project id (124 instead of 123)', '<span class="do">exit 1 · npm error code ENEEDAUTH · PUT requests: 0</span>'],
    ], { fs: 13.5, kw: 200, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">${TR}.</p>`,
    box('Container vs package registry', 'One keeps Docker images to <b>run</b> (8.1), the other libraries to <b>install</b>.', 'lam') +
    box('Before publishing', 'Declare <code>"files"</code>, run <code>npm pack --dry-run</code>; never cat .npmrc (it holds the token); bump the version every release.', 'do2'))}` },

  { t: 'The consuming side (1/2): .npmrc and the token', body: `
${sh(`@nhom-cuong:registry=https://gitlab.com/api/v4/projects/<id-project-chua-goi>/packages/npm/
//gitlab.com/api/v4/projects/<id-project-chua-goi>/packages/npm/:_authToken=\${NPM_TOKEN}`, { title: 'ben-dung.npmrc (“consumer side”) → .npmrc at the root of the web project; it holds only the variable NAME, so it can be committed', fs: 13 })}
<p class="cap" style="margin:0">&lt;id-project-chua-goi&gt; = the numeric Project ID of the project holding the package — not CI_PROJECT_ID (in a web job that is the web project). Self-managed: replace gitlab.com.</p>
${cmp(['Where it runs', 'What NPM_TOKEN is'], [
    ['your own machine, download only', 'a deploy token of the package’s project, scope <b>read_package_registry</b> — prefer this'],
    ['your own machine, your own token', 'a personal access token: the npm page requires scope <b>api</b> — set a short expiry, guard it'],
    ['a CI job in another project', 'CI_JOB_TOKEN + the package project’s <b>job token allowlist</b> (Maintainer or higher)'],
  ], { fs: 16, kw: 300, hm: ['#404040', B] })}
${box('Unscoped internal names', 'A package not found is forwarded to npmjs.com by default: mistype an unscoped internal name and you may fetch a stranger’s package. Keep a scope.', 'do2')}` },

  { t: 'The consuming side (2/2): CI job, Try it 5', to: true, body: two(
    yml(`test-web:
  stage: test
  image: node:22
  script:
    - export NPM_TOKEN="$CI_JOB_TOKEN"
    - npm ci
    - npm test`, { fs: 17 }) + `<p class="cap" style="margin:0">ben-dung.gitlab-ci.yml — not run on GitLab; package-lock.json committed. The user who triggers the job also needs access to the package’s project.</p>` +
    flow([{ t: 'labflow', s: 'npm publish', mau: B }, { t: 'web .npmrc', s: 'scope + token', mau: O }, { t: 'npm install', s: 'GitLab checks', mau: G }], { w: 546, h: 120, fs: 16 }),
    cmp(['07-cai-goi.mjs (real npm, fake registry)', 'Result'], [
      ['[A] NPM_TOKEN forgotten', '<span class="do">exit 1 · npm error code E401</span> · GET (package metadata) → 401'],
      ['[B] with NPM_TOKEN', '<span class="xanh">exit 0</span> · GET (package metadata) → 200 · GET (.tgz file) → 200'],
      ['src/slots.mjs installed?', 'true'],
      ['package.json records', '{"@labflow-demo/slots":"^1.0.0"}'],
    ], { fs: 17, kw: 190, hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0">${TR}. The fake registry does not model the allowlist: on real GitLab, refused despite CI_JOB_TOKEN ⇒ check the allowlist first.</p>`) },

  { t: 'Pages: publishing static docs', body: `
${flow([
    { t: 'docs/huong-dan.md', s: 'changes via merge requests', mau: B },
    { t: 'ci/tao-trang.mjs', s: 'builds public/index.html', mau: O },
    { t: 'pages: true', s: 'this job publishes Pages', mau: G },
    { t: 'gitlab.io address', s: 'CI_PAGES_URL says which', mau: P },
  ], { h: 110, fs: 17 })}
${two(yml(`publish-docs:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  pages: true
  environment:
    name: docs
    url: $CI_PAGES_URL
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`, { fs: 13.5, hl: [6] }) + `<p class="cap" style="margin:0">pages.gitlab-ci.yml — excerpt (stages [test, deploy]); not yet run on GitLab.</p>`,
    yml(`# Old way: the job MUST be named "pages" and upload public as an artifact
pages:
  stage: deploy
  image: node:22
  script:
    - node ci/tao-trang.mjs
  artifacts:
    paths: [public]`, { fs: 12 }) + `<p class="cap" style="margin:0">pages-cu.gitlab-ci.yml (“old”), deprecated — still seen on older self-managed GitLab.</p>` +
    box('Every plan; no server code', 'Hosts API docs, not an Express backend. Custom job names from <b>17.6</b>; the path joins artifacts:paths automatically from <b>17.10</b>; another folder: <code>pages.publish</code>.', 'lam'))}` },

  { t: 'Try it 6: page up, CSS gone', body: `
${cmp(['LINK_STYLE', 'Address style', 'CSS requested', 'Status'], [
    ['absolute', 'unique domain: own-name.gitlab.io/', '/style.css', '<span class="xanh">200</span>'],
    ['absolute', 'by path: group.gitlab.io/labflow/', '/style.css', '<span class="do">404</span>'],
    ['relative', 'unique domain: own-name.gitlab.io/', '/style.css', '<span class="xanh">200</span>'],
    ['relative', 'by path: group.gitlab.io/labflow/', '/labflow/style.css', '<span class="xanh">200</span>'],
  ], { fs: 16, kw: 150, hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">node 03-pages.mjs — SIMULATION of both GitLab.com address styles with node:http; ${TR}. A unique domain (default for new projects) serves from /; turn it off ⇒ a subfolder. A link starting with <code>/</code> breaks in a subfolder; a relative link works in both.</p>
${two(box('Attacker’s view', 'Every file in public/ is published — a scan report, a config file or a source map copied in by mistake becomes public. Pages access control decides who views: check in a private window; “private repo” ≠ “private site”.', 'do2'),
    sh(`bao-mat.gitlab-ci.yml: stages, include, variables, workflow, unit-test, security-gate
auto-devops.gitlab-ci.yml: include, variables
.gitlab/agents/labflow-staging/config.yaml: ci_access
trien-khai-k8s.gitlab-ci.yml: stages, deploy-staging
pages.gitlab-ci.yml: stages, publish-docs
pages-cu.gitlab-ci.yml: pages
goi-npm.gitlab-ci.yml: stages, publish-npm
ben-dung.gitlab-ci.yml: stages, test-web`, { title: 'node 06-yaml.mjs — every YAML well formed (not CI Lint, 6.2)', fs: 12 }), 'r46')}` },

  { t: 'Three platforms, cuongthai.com, companies', body: `
${cmp(['Task', 'GitLab', 'GitHub', 'Jenkins'], [
    ['Code scanning', 'include the SAST template', 'CodeQL / code scanning, scanner actions', 'install a tool, call it in a stage, plugin optional'],
    ['Ready-made pipeline', 'Auto DevOps', 'starter workflows', 'your own shared libraries'],
    ['Connecting Kubernetes', 'agent for Kubernetes', 'no bundled agent; OIDC or GitOps tool', 'Kubernetes plugin (mainly agents)'],
    ['Package store / static site', 'package registry / Pages', 'GitHub Packages / Pages', 'Nexus, Artifactory / nothing built in'],
  ], { fs: 14.5, kw: 190, hm: ['#404040', O, '#555', R] })}
${two(box('cuongthai.com', 'Secret scanning + SAST: <b>the most worthwhile</b> (one leaked R2 key costs far more) — on its GitHub setup, GitHub tools. Auto DevOps / agent: not needed, no cluster. Package registry: once two projects share a library. Pages: a runbook readable when the VPS is down.', 'lam'),
    box('Companies', 'Platform team ships scanning in a shared CI file + blocking rule + exception process (include enforces nothing). Ask “Free, Premium or Ultimate?” first. Agent installed by infra, per-namespace; production via GitOps. Before silencing a finding: reason, expiry, approver.', 'xanh'))}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'How do you add SAST in GitLab?', 'Include Jobs/SAST, keep stage test, set the MR variable, read the report. Green ≠ safe: allow_failure, Free shows no findings in the MR — add a gate.', '“include makes GitLab block it”'],
    ['Fresher', 'Container vs package registry?', 'Images to run vs libraries to install. Job token: temporary, nothing stored, doesn’t die when a person leaves.', 'Treating them as the same'],
    ['1–2 yrs', 'What does the Kubernetes agent solve?', 'Cluster dials out: no exposed API server, no long-lived kubeconfig. Remaining risk: the service account — RBAC, GitOps for prod.', 'Thinking the agent is a runner'],
    ['3+ yrs', 'When not to use Auto DevOps?', 'Target not Kubernetes, special deploy order, every step justified. Migrate: include single jobs, replace gradually, compare results.', 'Praising/dismissing without its assumptions'],
  ], { fs: 20, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:25px">
<li>Templates turn scanners on, but their jobs <b>may fail</b> and run in <b>branch pipelines only</b> by default</li>
<li>To block a merge: a <b>gate</b> that reads the report, goes red with no report, has <b>expiring</b> exceptions</li>
<li>Dependency scanning needs <b>Ultimate</b>; basic SAST and secret detection exist on Free</li>
<li>Auto DevOps suits apps that fit its mould <b>on Kubernetes</b>, not a VPS with Compose</li>
<li>The Kubernetes agent is a <b>connection, not a runner</b>; default install permissions are too wide</li>
<li>npm packages and Pages sites are <b>publications</b>: check the file list before you publish</li>
</ul>
${box('Next', '<b>8.6 — Lab 8</b>: a release pipeline that really blocks.', 'lam')}` },
]);
