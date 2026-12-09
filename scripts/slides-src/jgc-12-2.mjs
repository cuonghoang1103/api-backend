/**
 * jgc-12-2 — Jenkins & GitLab CI · Chapter 12 · Lesson 12.2 "GitLab CI: DAG pipeline, registry, protected environments, review apps"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s12-capstone-labflow-delivery-on-jenkins-and.mjs › jgc-12-2-gitlab.
 * Bài capstone dài ⇒ gộp ý, chọn đoạn trích .gitlab-ci.yml / script (≤ ~14 dòng, ghi "excerpt"). Mã chép nguyên. Output 01-ghep, 02-cua,
 * 03-dien-tap, 04-soat có dòng TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Lệnh lên
 * GitLab thật bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi chỉ lấy từ câu "you should see".
 */
import { lamDeck, yml, sh, two, three, box, icards, cmp, layers, flow, steps, stageView, glPipe, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-12-2', code: 'JGC 12.2', title: 'Capstone on GitLab CI: DAG, registry, environments, review apps', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const BL = '<span class="xanh">blocked</span>', RUN = '<span class="do">STILL RUNS</span>';

/* Ai đứng đâu: 2 project Git → GitLab → hai runner → máy chủ, ba vai. */
const mapFig = () => {
  const W = 1110, H = 240;
  const MK = `<marker id="m122" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const bx = (x, y, w, h, m, t, lines, dark) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${dark ? m : hx(m) + '14'}" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + 14}" y="${y + 28}" font-size="18" font-weight="800" fill="${dark ? '#fff' : m}">${t}</text>`;
    lines.forEach((l, k) => { s += `<text x="${x + 14}" y="${y + 52 + k * 20}" font-size="14" fill="${dark ? '#eef' : '#444'}">${l}</text>`; });
    return s;
  };
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += bx(0, 40, 220, 160, '#555', 'Git: 2 projects', ['ci-templates', '(the shared manual)', 'labflow: code,', '.gitlab-ci.yml, ci/']);
  s += bx(280, 30, 250, 180, O, 'GitLab (self-hosted)', ['merges configuration', 'creates pipelines', 'CI/CD variables', 'environment records', 'container registry'], true);
  s += bx(590, 10, 230, 100, B, 'runner jgc-docker', ['Docker executor, privileged', 'builds images (dind)']);
  s += bx(590, 130, 230, 100, G, 'runner jgc-lab', ['everything else', 'test, lint, deploy jobs']);
  s += bx(880, 40, 230, 160, R, 'Server', ['each SSH key forced to', 'nhan-lenh.sh with ONE', 'role: review, staging', 'or production']);
  const ar = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${N}" stroke-width="2.6" marker-end="url(#m122)"/>`;
  s += ar(222, 120, 276, 120) + ar(532, 90, 586, 60) + ar(532, 150, 586, 180) + ar(822, 180, 876, 150);
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone: LabFlow delivery', bai: '12.2' }, [
  { cover: true, t: 'Capstone on GitLab CI:<br>DAG, registry,<br>environments, review apps', sub: 'Ready for handover when the new owner can point to which gate blocks what,<br>which key opens which environment, and where a bad release goes back to.' },

  { t: 'The brief from the client', body: `
${box('Week four of your internship — the lead', '“The Japanese client runs <b>self-hosted GitLab</b>. Merging into main must update <b>staging by itself</b>. Production needs <b>a person to click</b>. Every merge request needs <b>a link the client can open</b>. A failed deploy must <b>not take the site down</b>.” — “I think it works” is not an answer: point at each gate.', 'do2')}
${flow([
    { t: 'shared template', s: 'pinned by SHA', mau: P },
    { t: 'DAG pipeline', s: 'needs = the gates', mau: B },
    { t: 'review app per MR', s: 'born, used, dies', mau: O },
    { t: 'staging auto', s: 'merge ⇒ deploy', mau: G },
    { t: 'production ▶', s: 'same image, a click', mau: R },
  ], { h: 110, fs: 17 })}
${box('↪ GitHub Actions 15.3 and 12.1', 'A deploy needs an environment, one run at a time, a smoke test, a rollback, and shared parts pinned to a version. Here only the GitLab side, assembled into one product. You need: jgc-lab (js-yaml), labflow + runners jgc-lab and jgc-docker, the b93 folder (9.3), Node 22+, bash, curl, shellcheck.', 'lam')}` },

  { t: 'Eight acceptance criteria, two platforms', body: `
${cmp(['#', 'Criterion', 'Jenkins (12.1)', 'GitLab (here)', 'How to test it'], [
    ['1', 'Shared parts are versioned', 'library pinned to a tag', 'include pinned to a SHA', 'change it to main: the checker must complain'],
    ['2', 'Tests on Node 22 and 24', 'matrix', 'parallel:matrix', 'the pipeline has two test jobs'],
    ['3', 'Image tagged by commit, scanned before push', 'two stages', 'one build-image job', 'plant a fake token: no new image reaches the registry'],
    ['4', 'Staging updates after merge', 'calls a deploy job', 'deploy-staging', 'merge an MR and click nothing'],
    ['5', 'Production needs a click', 'input', 'when: manual + protected env', 'the pipeline stops as blocked'],
    ['6', 'Smoke asks for the right version; failure rolls back, job red', 'ci/deploy.sh', 'ci/deploy.sh', 'release a version with a missing route'],
    ['7', 'One preview per MR, cleaned up automatically', 'not required', 'review app', 'merge + delete the branch: the preview disappears'],
    ['8', 'One environment’s key cannot open another', 'separate agent and folder', 'scoped variables + forced command', 'call production with the review key'],
  ], { fs: 14.5, kw: 30, hm: ['#404040', B, R, O, G] })}` },

  { t: 'The picture: who stands where', body: `
${mapFig()}
<p class="cap" style="margin:0">Illustration — a hotel: the template is the chain’s procedure manual, the DAG the “finish A before B” board, a review app a show room set up for one visitor, the three deploy keys three key cards — the show room card does not open the safe.</p>
${cmp(['Path (capstone-gitlab/)', 'Its job', 'Origin'], [
    ['ci-templates/labflow-mau.yml', 'shared hidden jobs (pushed to its own project)', 'new, following 7.3'],
    ['app/.gitlab-ci.yml · app/Dockerfile, src/server.mjs', 'the pipeline · /health now reports the version', 'from 9.3 · changed'],
    ['app/ci/deploy.sh, smoke.sh · thu-anh.sh', 'deploy, check, roll back (3 environments) · boot before push', 'changed · 8.1'],
    ['may-chu/nhan-lenh.sh · tap/, 0*.mjs', 'the only door a CI key goes through · local rehearsal and checks', 'idea of 8.3 · new'],
  ], { fs: 14, kw: 300, hm: ['#404040', B, O] })}` },

  { t: 'The version travels into the image', body: two(
    sh(`FROM node:22-bookworm-slim
WORKDIR /app
COPY src ./src
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION HOST=0.0.0.0
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]`, { title: 'app/Dockerfile', fs: 15, hl: [4, 5] }) +
    flow([{ t: 'commit SHA', s: 'in the job', mau: B }, { t: 'build-arg', s: '→ ENV', mau: O }, { t: '/health', s: 'version', mau: G }], { w: 437, h: 100, fs: 14 }),
    sh(`mkdir -p capstone-gitlab/ci-templates capstone-gitlab/app/ci capstone-gitlab/app/src
mkdir -p capstone-gitlab/app/test capstone-gitlab/may-chu capstone-gitlab/tap
cp b93/ci/test.sh b93/ci/scan.sh capstone-gitlab/app/ci/
cp b93/src/dat-phong.mjs capstone-gitlab/app/src/
cp b93/test/dat-phong.test.mjs capstone-gitlab/app/test/
cd capstone-gitlab`, { title: 'from jgc-lab: folders + what you already wrote', fs: 12 }) +
    sh(`const version = process.env.APP_VERSION ?? 'dev';
…
  if (url.pathname === '/health') return tra(200, { ok: true, version });`, { title: 'app/src/server.mjs — excerpt', fs: 12 }) +
    box('Why it matters', 'The smoke test asks /health for the <b>exact SHA</b> just deployed. app/ci/thu-anh.sh (8.1) boots the image and calls /health before any push.', 'lam'), 'r46') },

  { t: 'Step 1: a template of hidden jobs only', body: `
${yml(`.chi-main:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
.node-test:
  stage: test
  image: node:$NODE-bookworm
  script:
    - ./ci/test.sh
    - ./ci/smoke.sh
.docker:
  tags: [jgc-docker]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  before_script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin`, { fs: 12.5, hl: [11] })}
<p class="cap" style="margin:0">ci-templates/labflow-mau.yml — excerpt (also .chi-mr, DOCKER_TLS_CERTDIR "/certs", <code>apk add bash</code>, and .ssh that checks + chmods the File variable SSH_PRIVATE_KEY). Not run; read with js-yaml + shellcheck in Trial 4.</p>
${three(box('Hidden = a dot', 'Only borrowed with extends — every running job is named in the app repo.', 'lam'),
    box('Self-hosted: no SaaS tags', '<code>saas-linux-…</code> exists only on GitLab.com. Images go to <b>$CI_REGISTRY</b>.', 'do2'),
    box('Not a barrier', 'Same name in the app repo wins (7.3). Barriers live in settings + the server.', ''))}` },

  { t: 'Step 2: include, workflow, stages, tests', body: `
${yml(`include:
  - project: nhom-cua-ban/ci-templates
    ref: "0000000000000000000000000000000000000000" # replace with a real SHA
    file: /labflow-mau.yml
workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      variables:
        IMAGE_REPO: $CI_REGISTRY_IMAGE/review
    - if: $CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      variables:
        IMAGE_REPO: $CI_REGISTRY_IMAGE
stages: [test, build, review, staging, production]`, { fs: 11.5, hl: [3, 9] })}
<p class="cap" style="margin:0">app/.gitlab-ci.yml — excerpt 1 (nhom-cua-ban = “your group”), then default tags [jgc-lab]. Not run; check in CI Lint first.</p>
${two(yml(`test:
  extends: .node-test
  needs: []
  parallel:
    matrix:
      - NODE: ["22", "24"]`, { fs: 12 }) + `<p class="cap" style="margin:0">lint: needs [], <code>shellcheck ci/*.sh</code>.</p>`,
    box('Keep the SHA in quotes', 'Else YAML turns 40 zeros into the number 0 (it happened).', 'do2') +
    box('Two kinds of pipeline only', 'MR and push to main; MR images under <b>/review</b>. <code>needs: []</code> = start now.', 'lam'))}` },

  { t: 'Build, boot, scan — only then push', body: `
${yml(`build-image:
  extends: .docker
  stage: build
  needs: [test]
  script:
    - docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE_REPO:$CI_COMMIT_SHA" .
    - sh ci/thu-anh.sh "$IMAGE_REPO:$CI_COMMIT_SHA"
    - mkdir -p "$CI_PROJECT_DIR/.tmp-quet"
    - TMPDIR="$CI_PROJECT_DIR/.tmp-quet" ./ci/scan.sh "$IMAGE_REPO:$CI_COMMIT_SHA"
    - docker push "$IMAGE_REPO:$CI_COMMIT_SHA"`, { fs: 12.5, hl: [7, 9, 10] })}
<p class="cap" style="margin:0">app/.gitlab-ci.yml — excerpt 2. If one command fails, docker push never runs (12.1 showed why push-then-scan is too late).</p>
${icards([
    ['eye', 'In the registry = readable', 'Anyone with read access can pull an image once it is pushed.', R],
    ['bug', 'Green build ≠ image runs', 'cuongthai.com 18/08/2026: built from the wrong Dockerfile, every step green, API 502 for about seven minutes.', O],
    ['user', 'Outsiders see review apps', 'Previews may be shown to people outside the team.', P],
  ], 3)}` },

  { t: 'Review app jobs (1/2): deploy-review', body: two(
    yml(`deploy-review:
  extends: [.ssh, .chi-mr]
  stage: review
  needs: [build-image]
  script:
    - ./ci/deploy.sh "$CI_ENVIRONMENT_SLUG" "$CI_COMMIT_SHA"
  artifacts:
    reports:
      dotenv: deploy.env
  environment:
    name: review/$CI_COMMIT_REF_SLUG
    url: $REVIEW_URL
    on_stop: stop-review
    auto_stop_in: 2 days
  resource_group: review/$CI_COMMIT_REF_SLUG`, { fs: 12.5, hl: [9, 12, 13, 14] }),
    box('URL from dotenv', 'The server picks the port at run time: deploy.sh writes <code>REVIEW_URL=…</code> to deploy.env, and <code>url: $REVIEW_URL</code> reads it.', 'lam') +
    box('on_stop + auto_stop_in', 'Names its stop job and an expiry of 2 days. resource_group: one job of the group at a time (8.3).', 'xanh') +
    `<p class="cap" style="margin:0">app/.gitlab-ci.yml — excerpt 3.</p>`, 'r64') + `
${glPipe([
    { t: 'test', jobs: [{ t: 'test (Node 22, 24)', st: 'ok' }, { t: 'lint', st: 'ok' }] },
    { t: 'build', jobs: [{ t: 'build-image', st: 'ok' }] },
    { t: 'review', jobs: [{ t: 'deploy-review', st: 'ok' }, { t: 'stop-review', st: 'manual' }] },
  ], { w: 1110, jh: 30, gap: 6, fs: 15, needs: [['test (Node 22, 24)', 'build-image'], ['build-image', 'deploy-review']] })}
<p class="cap" style="margin:0">Illustration — the MR pipeline: deploy-review does not wait for lint; stop-review is there from the start.</p>` },

  { t: 'Review app jobs (2/2): stop-review', body: `
${yml(`stop-review:
  extends: .ssh
  stage: review
  needs: []
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
      when: manual
      allow_failure: true
  variables:
    GIT_STRATEGY: none
  script:
    - >-
      ssh -i "$SSH_PRIVATE_KEY" -o BatchMode=yes -o StrictHostKeyChecking=yes
      -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" "deploy@$DEPLOY_HOST" "stop $CI_ENVIRONMENT_SLUG"`, { fs: 13, hl: [10] })}
<p class="cap" style="margin:0">app/.gitlab-ci.yml — excerpt 4 (+ environment name review/$CI_COMMIT_REF_SLUG, action: stop, the same resource_group).</p>
${three(box('GIT_STRATEGY: none', 'No code fetched ⇒ stop cannot call repo scripts: the ssh command is written in YAML.', 'lam'),
    box('Same rules, manual', 'when: manual + allow_failure: true, so a blocked MR pipeline is never caused by it.', 'xanh'),
    box('Who calls it?', 'Merge or delete the branch, auto_stop_in expiring, or a person pressing Stop.', ''))}` },

  { t: 'Staging by itself', body: two(
    yml(`deploy-staging:
  extends: [.ssh, .chi-main]
  stage: staging
  needs: [build-image, lint]
  script:
    - ./ci/deploy.sh staging "$CI_COMMIT_SHA"
  environment:
    name: staging
    url: $APP_URL
  resource_group: staging`, { fs: 14, hl: [4] }) + `<p class="cap" style="margin:0">app/.gitlab-ci.yml — excerpt 5.</p>`,
    box('needs: [build-image, lint]', 'Staging waits for the image <b>and</b> for lint — so a shell-style failure blocks it (Trial 2 shows why that matters).', 'lam') +
    box('.chi-main', 'Only on a push to the default branch: merge an MR and click nothing.', 'xanh'), 'r64') + `
${glPipe([
    { t: 'test', jobs: [{ t: 'test (Node 22, 24)', st: 'ok' }, { t: 'lint', st: 'ok' }] },
    { t: 'build', jobs: [{ t: 'build-image', st: 'ok' }] },
    { t: 'staging', jobs: [{ t: 'deploy-staging', st: 'ok' }] },
    { t: 'production', jobs: [{ t: 'deploy-production', st: 'manual' }] },
  ], { w: 1110, jh: 38, gap: 8, fs: 16, needs: [['test (Node 22, 24)', 'build-image'], ['build-image', 'deploy-staging'], ['lint', 'deploy-staging'], ['deploy-staging', 'deploy-production']] })}
<p class="cap" style="margin:0">Illustration — push main: staging runs by itself; production is the same image, same SHA, nothing rebuilt.</p>` },

  { t: 'Production by a click', body: `
${yml(`deploy-production:
  extends: .ssh
  stage: production
  needs: [deploy-staging]
  rules:
    - if: $CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  script:
    - ./ci/deploy.sh production "$CI_COMMIT_SHA"`, { fs: 14, hl: [4, 7, 8] })}
<p class="cap" style="margin:0">app/.gitlab-ci.yml — excerpt 6 (also: environment production, url $APP_URL, resource_group production, <code>manual_confirmation: "Deploy len PRODUCTION?"</code>).</p>
${three(box('needs: [deploy-staging]', 'Exactly the previous environment’s job — the staging barrier stays.', 'xanh'),
    box('manual + allow_failure: false', 'The pipeline stops as <b>blocked</b> until someone presses ▶ — not “passed” before deploying.', 'lam'),
    box('Who may press?', 'Merge rights on main; a protected environment with approvals on Premium+.', 'do2'))}` },

  { t: 'Trial 1: merge the template, read the DAG', body: two(
    cmp(['Pipeline', 'Job', 'Waits for'], [
      ['merge request', 'test', 'runs immediately'],
      ['', 'lint', 'runs immediately'],
      ['', 'build-image', 'test'],
      ['', 'deploy-review', 'build-image'],
      ['', 'stop-review', 'runs immediately <b>[manual]</b>'],
      ['push main', 'test, lint', 'runs immediately'],
      ['', 'build-image', 'test'],
      ['', 'deploy-staging', 'build-image, lint'],
      ['', 'deploy-production', 'deploy-staging <b>[manual]</b>'],
      ['push other branch', '—', '<span class="do">workflow:rules no match: no pipeline</span>'],
    ], { fs: 13.3, kw: 150, hm: ['#404040', B, G] }) +
    `<p class="cap" style="margin:0">node 01-ghep.mjs — SIMULATION (doc-ci.mjs merges both YAML files); ${TR}.</p>`,
    sh(`top-level keys of app : include, workflow, stages, default, test, lint,
  build-image, deploy-review, stop-review, deploy-staging, deploy-production
top-level keys of template : .chi-mr, .chi-main, .node-test, .docker, .ssh`, { title: 'same run — first lines (translated)', fs: 12 }) +
    steps(['The MR has <b>no</b> staging or production job', 'main has <b>no</b> review job', 'Pushing a branch with no MR creates <b>no</b> pipeline']) +
    box('Maps merge deeply', 'Arrays and strings of the later file <b>replace</b> the earlier.', 'lam'), 'r46') },

  { t: 'Trial 2: the gate matrix', body: `
${cmp(['If this job FAILS…', 'Lesson version: staging · production', 'Quick fix 1 — staging drops lint from needs', 'Quick fix 2 — production needs build-image “to wait less”'], [
    ['test', `${BL} · ${BL}`, `${BL} · ${BL}`, `${BL} · ${BL}`],
    ['lint', `${BL} · ${BL}`, `${RUN} · ${RUN}`, `${BL} · ${RUN}`],
    ['build-image', `${BL} · ${BL}`, `${BL} · ${BL}`, `${BL} · ${BL}`],
    ['deploy-staging', `— · ${BL}`, `— · ${BL}`, `— · ${RUN}`],
  ], { fs: 16, kw: 170, hm: ['#404040', G, O, R] })}
<p class="cap" style="margin:0">node 02-cua.mjs — SIMULATION of needs on the “push main” pipeline: is each environment still deployable when the left job fails? ${TR}.</p>
${two(box('needs is the list of gates', 'Faster — but a job outside the waiting chain blocks nothing when it fails. Both quick fixes are valid YAML and the pipeline still runs. Rerun this table every time someone edits needs.', 'lam'),
    box('Trap — “add needs so production is faster”', '<code>needs: [build-image]</code> on production removes the staging barrier: staging can be red from its smoke test and the ▶ button still works. Production needs <b>exactly</b> the previous environment’s job; the table goes into the MR review.', 'do2'))}` },

  { t: 'Step 3: three environments, three keys', body: `
${cmp(['Variable', 'Type', 'Scope', 'Protected'], [
    ['SSH_PRIVATE_KEY (review key)', 'File', 'review/*', '<span class="do">No</span>'],
    ['SSH_PRIVATE_KEY (staging key)', 'File', 'staging', 'Yes'],
    ['SSH_PRIVATE_KEY (production key)', 'File', 'production', 'Yes'],
    ['SSH_KNOWN_HOSTS, DEPLOY_HOST', 'File / Variable', 'per environment', 'same as the key in that row'],
    ['APP_URL', 'Variable', 'staging, production', 'Yes'],
  ], { fs: 14, kw: 330, hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">The review key is the weakest: a review job runs the MR author’s code — and Protected variables never reach ordinary branches. Scope alone is not enough: anyone can declare <code>environment: production</code>.</p>
${sh(`command="/opt/labflow/nhan-lenh.sh review",restrict     ssh-ed25519 (review public key)
command="/opt/labflow/nhan-lenh.sh staging",restrict    ssh-ed25519 (staging public key)
command="/opt/labflow/nhan-lenh.sh production",restrict ssh-ed25519 (production public key)`, { title: 'server authorized_keys — one forced command per role', fs: 12.5 })}
${flow([
    { t: '1 · GitLab: scope', s: 'a job gets its env’s key', mau: B },
    { t: '2 · GitLab: Protected', s: 'staging + prod keys stay protected', mau: G },
    { t: '3 · Server: command=', s: 'a leaked key does only its role', mau: R },
  ], { h: 92, fs: 17 })}` },

  { t: 'nhan-lenh.sh: the server’s whole “API”', body: `
${sh(`vai="\${1:?thieu vai}"
read -r viec ten sha thua <<<"\${SSH_ORIGINAL_COMMAND:-}"
[[ -z "$thua" ]] || tu_choi "thua doi so"
case "$vai" in
  review) [[ "$ten" =~ ^review-[a-z0-9-]{1,40}$ ]] || tu_choi "chi duoc dung review-*" ;;
  staging | production) [[ "$ten" == "$vai" ]] || tu_choi "chi duoc dung $vai" ;;
  *) tu_choi "vai khong ro" ;;
esac
[[ "$viec" == deploy && "$sha" =~ ^[0-9a-f]{40}$ ]] || tu_choi "chi nhan: deploy <ten> <sha 40>"`, { title: 'may-chu/nhan-lenh.sh — excerpt 1: role (vai) and request checks', fs: 13 })}
${two(box('Never eval', 'The received string is split into words, each matched against a pattern, anything else refused (tu_choi = refuse; “thua doi so” = extra arguments; “chi duoc dung” = may only use).', 'xanh'),
    box('One role per key', 'review may touch only <code>review-*</code>; staging and production only their own name. A leaked key still does only its role’s work.', 'lam'))}` },

  { t: 'nhan-lenh.sh: the swap', body: `
${sh(`echo "previous=$(doc "state/$ten" none)"
docker pull "$repo:$sha" >/dev/null # pull first, only then remove the old one
docker rm -f "$hop" >/dev/null 2>&1 || true
chay=(run -d --name "$hop" --restart unless-stopped
  --memory 256m --cap-drop ALL --security-opt no-new-privileges
  -p "$bind:$cong:3000")`, { title: 'may-chu/nhan-lenh.sh — excerpt 2: the swap (also: stop for review, a flock/mkdir lock per environment, url= printed at the end)', fs: 14 })}
${flow([
    { t: 'previous=', s: 'from the state file', mau: B },
    { t: 'pull first', s: 'image missing ⇒ old one kept', mau: G },
    { t: 'remove old', s: 'then run the new one', mau: O },
    { t: 'url=', s: 'review: Docker picks the port', mau: P },
  ], { h: 100, fs: 17 })}
${box('Limits, not safety', '<code class="i">--cap-drop&nbsp;ALL</code>, <code class="i">no-new-privileges</code> and <code class="i">--memory</code> reduce the container’s privileges and cap its RAM — they do not make a shared machine safe. Review apps run images built from unreviewed code: <b>put review on a different machine</b> from production. An account that can call Docker is close to full control.', 'do2')}` },

  { t: 'Step 4: smoke asks for the right version', body: `
${sh(`while :; do
  than="$(curl -s --max-time 3 "$base/health" || true)"
  if [ -z "$muon" ]; then mau='"ok":true'; else mau="\\"version\\":\\"$muon\\""; fi
  case "$than" in *"$mau"*) break ;; esac
  lan=$((lan + 1))
  if [ "$lan" -ge "\${SMOKE_TRIES:-15}" ]; then
    echo "SMOKE HONG: /health khong bao dung ban"
    exit 1
  fi
  sleep "\${SMOKE_WAIT:-2}"
done
for duong in /health /api/phong "/api/trung?phong=A1&tu=8&den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"`, { title: 'app/ci/smoke.sh — excerpt (no URL ⇒ starts the app itself; ends with “SMOKE HONG: route cot loi” or SMOKE OK)', fs: 12 })}
<p class="cap" style="margin:0">“200” stays green on the old version: ask for <b>exactly</b> the SHA just deployed, then the core routes (muon = wanted, mau = pattern). cuongthai.com, 02/07/2026: a half-built production missing a route ⇒ the 404 gate.</p>
${flow([
    { t: '1 · deploy new SHA', s: 'server returns previous=, url=', mau: B },
    { t: '2 · smoke it', s: 'green ⇒ job green, done', mau: G },
    { t: '3 · redeploy previous', s: 'then smoke the old one', mau: O },
    { t: '4 · job stays red', s: 'someone must know', mau: R },
  ], { h: 96, fs: 16 })}` },

  { t: 'deploy.sh: roll back to what the server reports', body: `
${sh(`ma=0
tra_loi="$(may_chu "deploy $ten $sha")" || ma=$?
echo "$tra_loi"
truoc="$(lay previous "$tra_loi")"
if [ "$ma" -eq 0 ]; then
  url="$(dia_chi "$tra_loi")"
  if "$day/smoke.sh" "$url" "$sha"; then
    echo "REVIEW_URL=$url" > deploy.env
    echo "DEPLOY OK: $ten"
    exit 0
  fi
fi
if [[ "$truoc" =~ ^[0-9a-f]{40}$ ]]; then
  echo "HONG: quay lui $ten ve \${truoc:0:8}"
  if lui="$(may_chu "deploy $ten $truoc")" && "$day/smoke.sh" "$(dia_chi "$lui")" "$truoc"; then
    echo "DA QUAY LUI (job van DO)"`, { title: 'app/ci/deploy.sh — excerpt (may_chu() = ssh with the File variables; review: server returns the url, staging/production: APP_URL)', fs: 11.5 })}
<p class="cap" style="margin:0">Then <code>QUAY LUI CUNG HONG: goi nguoi truc</code> (rollback failed too: call on-call) or “no previous version to roll back to”, and always <code>exit 1</code>. quay lui = roll back; “DA QUAY LUI (job van DO)” = rolled back (job still RED). truoc = previous.</p>
${box('“previous” comes from the server, not from Git', 'It is the last <b>deployed</b> version, not the last <b>good</b> one — a real limit of this set. Stricter: have the server record “good” only after a green smoke.', 'do2')}` },

  { t: 'Trial 3: rehearse the deployment locally', body: `
${stageView(['server deploy', '/health version', '/api/phong', '/api/trung', 'smoke', 'exit'], [
    { n: 'staging ← A', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['prev none', '200', '200', '200', 'OK', '0'] },
    { n: 'prod ← A ▶', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['prev none', '200', '200', '200', 'OK', '0'] },
    { n: 'prod ← B', st: ['ok', 'ok', 'fail', 'ok', 'fail', 'skip'], t: ['prev 1ccba934', '200', '404', '200', 'HONG', 'roll back'] },
    { n: '→ A again', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'fail'], t: ['', '200', '200', '200', 'OK', '1'] },
    { n: 'review ← C', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: [':20440', '200', '200', '200', 'OK', '0'] },
  ], { rh: 38, nw: 150, fs: 15 })}
<p class="cap" style="margin:0">node 03-dien-tap.mjs — fake ssh + docker in tap/, REAL deploy.sh, smoke.sh, nhan-lenh.sh with real HTTP on 127.0.0.1 (A=1ccba934 good, B=7e9d5c7c loses a route, C=e9a74873 MR branch); drawn from its output, ${TR}.</p>
${cmp(['Then…', 'Server answers', 'Exit'], [
    ['job stop-review', 'stopped=review-dat-lich-x1 — review port afterwards: nobody listening', '0'],
    ['leaked review key tries production', 'refused (review): only review-* allowed', '<span class="do">2</span>'],
    ['staging key tries production', 'refused (staging): only staging allowed', '<span class="do">2</span>'],
    ['appended command: <code>deploy production latest; id</code>', 'refused (production): extra arguments — production still runs 1ccba934', '<span class="do">2</span>'],
  ], { fs: 14, kw: 330, hm: ['#404040', B, R] })}` },

  { t: 'Review apps must die; the rollback button', body: two(
    steps(['<b>Open MR / push again</b> — deploy-review creates or replaces the preview; the link shows on the MR', '<b>Merge or delete the branch</b> — GitLab runs stop-review', '<b>Forgotten</b> — auto_stop_in: 2 days cleans up (the sweep can be late)']) +
    box('bind and review-host', 'Both default to 127.0.0.1: the smoke test runs on the runner ⇒ deploy-review turns red on real GitLab. Set them to an internal/VPN IP — never the internet: Docker-published ports can bypass ufw.', 'do2') +
    `<p class="cap" style="margin:0">CI_ENVIRONMENT_SLUG for review/… starts with review- — the pattern the server accepts; review-dat-lich-x1 is a made-up name.</p>`,
    cmp(['If… (Rollback environment button, 8.2)', 'Then', 'Prevent it by'], [
      ['the old SHA’s image was cleaned up', 'docker pull fails, running version kept (pull first); recreated once', 'a cleanup policy keeping rollback targets'],
      ['a migration is not backward compatible', 'old code on new tables may fail', 'two-step schema change (GHA 9.3)'],
      ['rollback to A also fails smoke', 'deploy.sh “rolls back” to B, the broken one', 'whoever clicks reads the log to the last line'],
      ['both old and new fail', 'QUAY LUI CUNG HONG', 'a runbook naming who is on duty'],
    ], { fs: 13.5, kw: 170, hm: ['#404040', O, G] }) +
    `<p class="cap" style="margin:0">Automatic rollback only catches what the smoke test can see; a business bug found an hour later ⇒ the button: a new job reruns the deploy script at the old commit.</p>`, 'r46') },

  { t: 'Trial 4: check before you push', body: two(
    cmp(['04-soat.mjs — team rules', 'Result'], [
      ['the lesson’s set', '<span class="xanh">passes</span>'],
      ['ref changed to main', '<span class="do">include not pinned to a 40-char SHA</span>'],
      ['production rules deleted', '<span class="do">production lacks a manual gate that blocks the pipeline</span>'],
      ['.chi-main redeclared in app', '<span class="do">app overrides a template entry: .chi-main</span>'],
      ['auto_stop_in forgotten', '<span class="do">review has no auto_stop_in</span>'],
    ], { fs: 15, kw: 220, hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Deliberately wrong versions prove the checker can complain. ${TR}. Not a CI Lint replacement; knows nothing of project settings (protected branches, Protected variables, who may click).</p>`,
    cmp(['Also in the same run', 'Exit'], [
      ['shellcheck: deploy.sh, smoke.sh, scan.sh, test.sh, thu-anh.sh, nhan-lenh.sh, tap/ssh', '<span class="xanh">0</span> each'],
      ['shellcheck: commands in the YAML (19 items)', '<span class="xanh">0</span>'],
      ['test.sh at the machine', '<span class="xanh">0</span>'],
      ['smoke.sh at the machine — 200 /health, /api/phong, /api/trung… · SMOKE OK', '<span class="xanh">0</span>'],
    ], { fs: 14, kw: 330, hm: ['#404040', G] }) +
    box('Valid syntax ≠ what the team intends', 'The rules (SHA pin, manual gate, no override, resource_group, pinned images, review stop + expiry) are written as code.', 'lam'), 'r46') },

  { t: 'Putting it on real GitLab', body: `
${sh(`sudo mkdir -p /opt/labflow/state
sudo cp may-chu/nhan-lenh.sh /opt/labflow/ && sudo chmod 755 /opt/labflow/nhan-lenh.sh
echo 'registry.khach.example/nhom-cua-ban/labflow' | sudo tee /opt/labflow/registry-repo
sudo useradd -m -G docker deploy
sudo chown deploy /opt/labflow/state
ssh-keygen -t ed25519 -N '' -f khoa-review -C ci-review   # repeat for staging, production`, { title: 'reference — the server (not run); registry-repo must equal $CI_REGISTRY_IMAGE of the project', fs: 13 })}
${two(steps(['nginx in front: two domains → ports 3001 / 3000 (127.0.0.1 only)', 'the three command= lines into ~deploy/.ssh/authorized_keys', 'registry login as deploy with a <b>read_registry</b> deploy token', 'Step 3 variables; delete the private keys locally; <code>git push -u origin main</code>']),
    box('You should see (not run here)', 'main: two test jobs, lint, build-image, deploy-staging green, then <b>blocked</b> at production’s ▶. An MR shows a review link; merging marks review stopped. Done when all eight rows have evidence.', 'xanh'))}
<p class="cap" style="margin:0"><b>Free vs Premium:</b> running a manual job needs merge rights on that branch ⇒ protect main. Protected environments + approvals are Premium/Ultimate — on Free, write the gap into the handover document.</p>` },

  { t: 'Attacker’s view, cuongthai.com, companies', body: two(
    icards([
      ['bug', 'A malicious MR holds the review key', 'Create/stop others’ previews, run any image on the review machine: separate machine, no real data, no prod network.', R],
      ['box', 'The job token can write the registry', 'An edited CI file can overwrite a tag: protected container tags, deploy by digest (8.1).', O],
      ['puzzle', 'The template gets changed', 'It runs with your variables: pin a SHA, protect its branch (CVE-2025-30066, tj-actions, 03/2025).', P],
      ['net', 'Downloads from the internet', 'lint apt-gets a package; Codecov (2021): a tampered script sent env vars away.', B],
    ], 2),
    box('cuongthai.com', 'Home machine builds, VPS pulls and swaps, secrets in the VPS .env. Adopt now: smoke for the right version, fix the SHA at the start (23/09/2026). Three keys: unnecessary with one deployer. Review apps on the 6 GB user-facing VPS: <b>a bad idea</b>.', 'lam') +
    box('Companies · debug order', 'Templates owned, released as protected tags; CI changes need an extra approver (CODEOWNERS); prod runners apart from MR runners (8.4). Debug: job there (rules) → variables (scope, Protected) → runner (tags) → server answer (tu choi, previous=) → which smoke question failed.', 'xanh'), 'r64') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'Automatic staging, manual production?', 'Both only on the default branch; production: when: manual + allow_failure: false in rules, needs staging — blocked, not “success before deploying”.', 'when: manual as access control'],
    ['Fresher', 'What should a smoke test check?', 'The right version, then a few core paths; short, no real data. 200 from /health: the old version gives it too.', 'Rerunning all unit tests'],
    ['1–2 yrs', 'A deploy failed: roll back — when can’t you?', 'Redeploy the previous SHA image, smoke again, job stays red; not with an incompatible migration, a cleaned image, wrong data. previous = server state.', '“Just git revert”'],
    ['3+ yrs', 'Review apps a malicious MR can’t use to reach prod?', 'Separate scoped keys, Protected prod key, forced command per role, separate review machine + network, fake data, auto stop.', '“Mark it masked”'],
  ], { fs: 19.5, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:25px">
<li>The template holds only <b>hidden jobs</b>, pinned by SHA — for sharing, not a barrier</li>
<li>Read <b>needs as the list of gates</b>: a job outside the waiting chain blocks nothing</li>
<li><b>Build, boot, scan, then push</b>; staging automatic, production = the same image waiting for a click</li>
<li>One key per environment: <b>scope + Protected</b> in GitLab, a <b>forced command</b> per role on the server</li>
<li>Smoke asks for the exact SHA; on failure roll back to what the server reports — <b>job stays red</b></li>
<li>A review app needs a way to die: stop job, expiry, a machine holding nothing valuable</li>
</ul>
${box('Next', '<b>12.3 — Acceptance</b>: break it on purpose, measure, document.', 'lam')}` },
]);
