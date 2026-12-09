/**
 * jgc-08-3 — Jenkins & GitLab CI · Chapter 8 · Lesson 8.3 "Deploying to a VPS over SSH from GitLab CI"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s08-delivering-with-gitlab.mjs › jgc-8-3-deploy-vps.
 * YAML / script / lệnh chép nguyên (cắt đoạn ghi "excerpt"; dòng quá dài ngắt cho vừa slide thì ghi rõ). Output 01-khoa-tep,
 * 02-deploy-ssh, 03-hang-doi, 04-chong-va-dut, 05-soi có dòng TIẾNG VIỆT ⇒ vẽ lại bảng/hình tiếng Anh đúng từng dòng, ghi
 * "Vietnamese output translated". Lệnh cần VPS/GitLab bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi theo "you should see".
 */
import { lamDeck, yml, sh, two, three, box, icards, cmp, layers, flow, steps, stageView, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-08-3', code: 'JGC 8.3', title: 'Deploying to a VPS over SSH from GitLab CI', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

/* 03-hang-doi: 4 process mode × 3 pipeline, phút 0 → 18. */
const queueFig = () => {
  const W = 1110, H = 4 * 52 + 40, x0 = 200, x1 = W - 170, k = (x1 - x0) / 18;
  const X = (m) => x0 + m * k;
  const col = { c1: R, c2: O, c3: G };
  const rows = [
    ['unordered', [[102, 'c2', 2, 5], [103, 'c3', 5, 8], [101, 'c1', 9, 12]], 'c1'],
    ['oldest_first', [[101, 'c1', 9, 12], [102, 'c2', 12, 15], [103, 'c3', 15, 18]], 'c3'],
    ['newest_first', [[103, 'c3', 4, 7], [102, 'c2', 7, 10], [101, 'c1', 10, 13]], 'c1'],
    ['newest_ready_first', [[102, 'c2', 2, 5], [103, 'c3', 5, 8], [101, 'c1', 9, 12]], 'c1'],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  for (let m = 0; m <= 18; m += 3) {
    s += `<line x1="${X(m)}" y1="6" x2="${X(m)}" y2="${H - 30}" stroke="#e4e4e4" stroke-width="1.2"/>`;
    s += `<text x="${X(m)}" y="${H - 10}" text-anchor="middle" font-size="14" fill="#777">min ${m}</text>`;
  }
  rows.forEach(([mode, runs, last], r) => {
    const y = 10 + r * 52;
    s += `<text x="0" y="${y + 27}" font-size="17" font-weight="800" fill="#404040" font-family="Menlo,monospace">${mode}</text>`;
    runs.forEach(([id, c, a, b]) => {
      const m = col[c];
      s += `<rect x="${X(a)}" y="${y + 4}" width="${X(b) - X(a) - 3}" height="34" rx="7" fill="${hx(m)}22" stroke="${m}" stroke-width="2"/>`;
      s += `<text x="${(X(a) + X(b)) / 2}" y="${y + 26}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${m}">#${id}(${c})</text>`;
    });
    const ok = last === 'c3';
    s += `<rect x="${x1 + 14}" y="${y + 4}" width="156" height="34" rx="7" fill="${ok ? '#e3f4e9' : '#fbe1de'}" stroke="${ok ? G : R}" stroke-width="1.8"/>`;
    s += `<text x="${x1 + 92}" y="${y + 26}" text-anchor="middle" font-size="14.5" font-weight="800" fill="${ok ? G : R}">ends on ${last}${ok ? ' (newest)' : ' (OLDER)'}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 8 — Delivering with GitLab', bai: '8.3' }, [
  { cover: true, t: 'Deploying to a VPS over SSH<br>from GitLab CI', sub: 'Safe when the SSH key can do only one thing, two deploys never overlap,<br>and the smoke test asks for the exact version just shipped.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:24px">
<li>Give GitLab CI an <b>SSH key without leaking it</b> · stop two deploys <b>overlapping</b> · prove the server runs the <b>new version</b></li>
</ul>
${flow([
    { t: '1 · variables', s: 'key + known_hosts as temp files', mau: B },
    { t: '2 · group lock', s: 'resource_group: production', mau: O },
    { t: '3 · one SSH call', s: '“deploy &lt;SHA&gt;”', mau: P },
    { t: '4 · swap on server', s: 'own lock; pull image by SHA', mau: G },
    { t: '5 · smoke test', s: 'right version + routes', mau: R },
  ], { h: 120, fs: 17 })}
${two(box('First week of an internship', 'The deploy job is red with one line: <b>Permission denied (publickey)</b>. The fault may be in the key, the variable, the branch or the server — this lesson narrows it down.', 'do2'),
    box('Analogy: the delivery driver', 'Not the front-door key — the key to the <b>parcel box</b>. Check the house number (host key), queue if someone else is delivering (resource_group), call back to confirm the right item arrived (smoke test).', 'lam'))}
<p class="cap" style="margin:0">↪ Deploy VPS 13.3 · GitHub Actions 15.3 covered CI’s own key, <code>command="…",restrict</code>, pinned known_hosts and a version-exact smoke test — here built with GitLab’s file variables, protected variables, resource_group.</p>` },

  { t: 'Create the key, fit the lock', to: true, body: `
${sh(`ssh-keygen -t ed25519 -N '' -C labflow-ci -f ./labflow-ci    # no passphrase: a job cannot type one
ssh-keyscan -t ed25519 your-vps.example.com > known_hosts   # fetch the host key
ssh-keygen -lf known_hosts                                  # fingerprint to compare
# on the VPS (opened through a path you already trust): ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`, { title: 'reference — once, on a machine you trust (not run: no VPS)', fs: 15 })}
${sh(`command="/usr/local/bin/labflow-deploy",restrict ssh-ed25519 AAAA… labflow-ci`, { title: 'one line in the deploy account’s authorized_keys — syntax per sshd(8), not run', fs: 18 })}
${three(box('Private key = the key', 'The public key is the lock you fit on the server.', 'lam'),
    box('You should see', 'labflow-ci, labflow-ci.pub, one line in known_hosts. Done when the <b>SHA256:…</b> fingerprints match.', 'xanh'),
    box('restrict + command=', 'Whatever the key asks for, sshd runs only labflow-deploy (full setup: section 5).', ''))}` },

  { t: 'CI/CD variables for the deploy', body: `
${cmp(['Key', 'Type', 'Visibility', 'Protected', 'Environment scope'], [
    ['SSH_PRIVATE_KEY', '<b>File</b>', 'Visible', 'On', 'production'],
    ['SSH_KNOWN_HOSTS', '<b>File</b>', 'Visible', 'On', 'production'],
    ['DEPLOY_HOST, DEPLOY_USER', 'Variable', 'Visible', 'On', 'production'],
    ['APP_URL', 'Variable', 'Visible', 'Optional', 'production'],
  ], { fs: 18, kw: 300, hm: ['#404040', B, O, G, P] })}
<p class="cap" style="margin:0">Settings → CI/CD → Variables. SSH not on port 22 ⇒ <code>ssh-keyscan -p &lt;port&gt;</code> + a DEPLOY_PORT variable.</p>
${two(box('Why Visible, not Masked?', 'Masked needs a single line, no spaces, ≥ 8 characters — a multi-line key cannot be masked. Since GitLab 18.3 new variables default to <b>Masked</b>: change that field. Guard it otherwise: Protected, scope, never <code>cat</code>/<code>tee</code> the key file.', 'lam'),
    box('Trap — Protected variable, unprotected branch', 'On branch thu-deploy the job sees an empty SSH_PRIVATE_KEY; newcomers “fix” it by unticking Protected ⇒ anyone who pushes a branch takes the production key. Deploy prod only from a <b>protected main</b>; experiment with a staging key and server.', 'do2'))}` },

  { t: 'File variables: a path, not the text', body: two(
    yml(`before_script:
  - eval $(ssh-agent -s)
  - chmod 400 "$SSH_PRIVATE_KEY"
  - ssh-add "$SSH_PRIVATE_KEY"`, { fs: 15 }) +
    `<p class="cap" style="margin:0">Shortened from GitLab’s SSH keys page; not run. The lesson uses <code>ssh -i "$SSH_PRIVATE_KEY"</code> — fewer moving parts; ssh-agent helps when git/rsync need the key.</p>` +
    box('File variable', 'GitLab writes the value to a temporary file; <code>$SSH_PRIVATE_KEY</code> holds the <b>path</b>.', 'lam'),
    cmp(['01-khoa-tep.mjs case', 'Exit', 'ssh-keygen -y says'], [
      ['correct', '<span class="xanh">0</span>', 'readable'],
      ['last newline lost', '<span class="do">255</span>', 'Load key …: invalid format'],
      ['CRLF from Windows', '<span class="do">255</span>', 'Load key …: invalid format'],
      ['mode 0644', '<span class="do">255</span>', 'Permissions 0644 … are too open. | bad permissions'],
      ['ordinary Variable type', '<span class="do">255</span>', '<b>private key lines printed to the log: 7/7</b>'],
    ], { fs: 15, kw: 175, hm: ['#404040', B, R] }) +
    `<p class="cap" style="margin:0">node 01-khoa-tep.mjs — REAL run with a throwaway key (macOS arm64, OpenSSH 10.5p1; wording may differ); ${TR}.</p>` +
    box('Variable instead of File = key leaked', '<code>ssh -i</code> takes the key text as a file name and prints it. Remove its line from authorized_keys, make a new key, erase the job log, check the SSH login log.', 'do2'), 'r37') },

  { t: 'known_hosts, and the attacker’s view', body: two(
    layers([
      { t: 'Pin it once', s: 'run ssh-keyscan from a trusted network; store the result as File variable SSH_KNOWN_HOSTS', i: 'lock', mau: G },
      { t: 'Never scan in the job', s: 'a machine-in-the-middle can offer its own key', i: 'x', mau: R },
      { t: 'Point ssh at it', s: 'UserKnownHostsFile + StrictHostKeyChecking=yes: a mismatch stops the job', i: 'shield', mau: B },
      { t: 'VPS rebuilt?', s: 'its host key changes — a red job is correct: compare fingerprints, update the variable', i: 'sync', mau: O },
    ], { kw: 0, doc: true }),
    box('Code in a job reads every variable it gets', 'In 2021 Codecov’s Bash Uploader was altered to send CI environment variables out; customers had to replace all their CI secrets.', 'do2') +
    box('So keep the deploy job small', 'No unknown scripts downloaded from the internet inside a job holding the production key. Never <code>cat</code> or <code>tee</code> the key file.', 'xanh') +
    box('Newline matters', 'GitLab requires the key value to end with a newline; its troubleshooting names the <b>error in libcrypto</b> message.', 'lam'), 'r46') },

  { t: 'Server side: one key, one verb', body: `
${sh(`set -f
# shellcheck disable=SC2086
set -- \${SSH_ORIGINAL_COMMAND:-}
{ [ "$#" -eq 2 ] && [ "$1" = deploy ]; } || reject
sha=$2
case $sha in *[!0-9a-f]*) reject ;; esac
[ "\${#sha}" -eq 40 ] || reject
[ -f "$state/releases/$sha" ] || { echo "khong co ban $sha" >&2; exit 3; }
if command -v flock >/dev/null 2>&1; then
  exec 9>"$state/lock"
  flock -n 9 || busy
else
  mkdir "$state/lock.d" 2>/dev/null || busy`, { title: 'nhan-lenh.sh (“receive command”) — excerpt 1/2, comments omitted', fs: 13.5 })}
<p class="cap" style="margin:0">Practice server: sshd forces the CI key to run this file; the client’s request arrives in SSH_ORIGINAL_COMMAND. reject() ⇒ exit 2 (“refused: only 'deploy &lt;40-char sha&gt;'”), busy() ⇒ exit 75 (“another deploy is running”). Linux has flock; macOS does not, so mkdir.</p>
${two(box('1 · Split and check', 'The outside string is split into words and each part is checked; it is <b>never passed to eval</b>.', 'lam'),
    box('2 · Lock on the server', 'Where every deploy path meets — GitLab job, a manual SSH, a home-machine script.', 'xanh'))}` },

  { t: 'Server side: the swap', body: `
${sh(`previous=none
[ ! -f "$state/current" ] || previous=$(cat "$state/current")
echo "previous=$previous"
{
  sleep "\${SWAP_SECONDS:-1}"
  echo "$sha" > "$state/current.tmp"
  mv "$state/current.tmp" "$state/current"
  echo "$previous -> $sha"
} >> "$state/deploy.log" 2>&1
echo "deployed=$sha"`, { title: 'nhan-lenh.sh — excerpt 2/2, after the lock (comment omitted)', fs: 14 })}
${flow([
    { t: 'previous=', s: 'echoed back to the job', mau: B },
    { t: 'swap', s: 'output → deploy.log only', mau: O },
    { t: 'deployed=', s: 'the job reads it', mau: G },
  ], { h: 104, fs: 18 })}
${box('3 · The swap never writes into the SSH connection', 'A dropped link cannot leave it half done — section 9 shows what happens when it does. The job learns <code>previous=</code> for a rollback and <code>deployed=</code> to confirm.', 'do2')}` },

  { t: 'The real VPS: server-docker.sh', body: two(
    sh(`reject() { echo "tu choi: chi nhan 'deploy <sha 40 ky tu>'" >&2; exit 2; }
read -r verb sha extra <<<"\${SSH_ORIGINAL_COMMAND:-}"
[[ "$verb" == deploy && -z "$extra" && "$sha" =~ ^[0-9a-f]{40}$ ]] || reject
cd /opt/labflow
exec 9>.deploy.lock
flock -n 9 || { echo "dang co lan deploy khac: thoat" >&2; exit 75; }
previous=$(sed -n 's/^IMAGE=.*://p' .env)
echo "previous=\${previous:-none}"
repo=$(cat registry-repo)   # e.g. registry.gitlab.com/<group>/labflow
{
  docker pull "$repo:$sha"
  printf 'IMAGE=%s:%s\\n' "$repo" "$sha" > .env.tmp
  mv .env.tmp .env
  docker compose up -d --wait --wait-timeout 60
} >> deploy.log 2>&1
echo "deployed=$sha"`, { title: '/usr/local/bin/labflow-deploy — excerpt (after the header comments and set -euo pipefail); shellcheck only', fs: 12.5 }),
    box('The job builds nothing', 'The image came from 8.1; the VPS only pulls it. cuongthai.com works this way: building on the VPS once got killed for RAM (exit 137).', 'lam') +
    box('Read-only registry login', 'The VPS ran <code>docker login</code> once with a deploy token limited to <b>read_registry</b>.', 'xanh') +
    box('.env holds ONLY IMAGE=', 'The script overwrites it; app secrets go in another file (env_file:). An account that can call Docker is <b>close to root</b> ⇒ command= and restrict matter even more.', 'do2'), 'r64') },

  { t: 'compose.yaml, and preparing the VPS', body: `
${yml(`services:
  app:
    image: \${IMAGE:?}   # read from /opt/labflow/.env
    restart: unless-stopped
    ports:
      - "3000:3000"   # open on every address of the VPS: practice machine only
    environment:
      HOST: 0.0.0.0   # server.mjs listens on 127.0.0.1 only by default
    healthcheck:   # lets "up --wait" know when the app is healthy
      test: ["CMD", "node", "-e",
        "fetch('http://127.0.0.1:3000/health').then((r)=>process.exit(r.ok?0:1),()=>process.exit(1))"]
      interval: 5s
      timeout: 3s
      retries: 10`, { fs: 12.5, hl: [9, 10, 11] })}
<p class="cap" style="margin:0">/opt/labflow/compose.yaml — excerpt; the <code>test:</code> list is one line in the lesson, wrapped here (same YAML). Not run (no Docker, no VPS). <code>--wait</code> waits for “healthy” only with a healthcheck; real production: HTTPS proxy, publish only 127.0.0.1:3000:3000.</p>
${flow([
    { t: '1 · deploy account', s: 'no password, may call Docker', mau: B },
    { t: '2 · key and script', s: 'CI key forced into labflow-deploy', mau: O },
    { t: '3 · /opt/labflow', s: 'compose.yaml, .env, registry-repo', mau: G },
    { t: '4 · registry login', s: 'as the deploy account itself', mau: P },
  ], { h: 110, fs: 17 })}` },

  { t: 'Preparing the VPS: the commands', body: `
${sh(`sudo adduser --disabled-password --gecos '' deploy          # a separate account, no password login
sudo usermod -aG docker deploy                              # may call Docker (close to root)
sudo install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
printf 'command="/usr/local/bin/labflow-deploy",restrict %s\\n' "$(cat labflow-ci.pub)" |
  sudo tee /home/deploy/.ssh/authorized_keys > /dev/null
sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys
sudo chmod 600 /home/deploy/.ssh/authorized_keys
sudo install -m 755 -o root -g root server-docker.sh /usr/local/bin/labflow-deploy
sudo install -d -m 750 -o deploy -g deploy /opt/labflow     # writable by deploy: .env, deploy.log, lock
sudo install -m 644 -o root -g root compose.yaml /opt/labflow/compose.yaml
sudo -u deploy touch /opt/labflow/.env                      # may be empty, but must exist
echo 'registry.gitlab.com/<group>/labflow' | sudo -u deploy tee /opt/labflow/registry-repo
sudo -u deploy -H docker login registry.gitlab.com -u '<deploy-token-username>'   # paste the token at the password prompt`, { title: 'reference — Ubuntu/Debian VPS with Docker + Compose (not run in the lesson)', fs: 12.5 })}
${three(box('Before', 'scp labflow-ci.pub, server-docker.sh, compose.yaml; deploy token with <b>read_registry</b> only.', 'lam'),
    box('-H matters', 'Stores the login in deploy’s home — log in as another account and docker pull is refused at deploy time.', 'do2'),
    box('Done when', 'Running labflow-deploy by hand prints previous= then deployed=; sending <code>deploy latest</code> is rejected with code 2.', 'xanh'))}` },

  { t: 'The deploy job in .gitlab-ci.yml', body: `
${yml(`deploy-production:
  stage: deploy
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 10 minutes
  before_script:
    - apt-get update -qq && apt-get install -y -qq openssh-client curl ca-certificates
  script:
    - sh ci/ssh-deploy.sh`, { fs: 12.5, hl: [10, 11, 12] })}
<p class="cap" style="margin:0">ssh.gitlab-ci.yml — excerpt; also stages [test, deploy], default image node:22-bookworm-slim + tag jgc-lab, an interruptible test job. interruptible = auto-cancel when a newer pipeline appears on the same ref — not a person pressing Cancel.</p>
${cmp(['Line', 'Why', 'Line', 'Why'], [
    ['environment', 'records the deployment; production-scoped variables reach the job', 'timeout', 'a hung SSH must not hold the lock forever (≤ runner timeout)'],
    ['resource_group', 'one job of the group at a time, even across pipelines', 'no retry', 'default 0: a person reads the log first'],
    ['interruptible: false', 'already the default — written so nobody changes it', '', ''],
  ], { fs: 14, kw: 150, hm: ['#404040', B, '#404040', B] }).replace(/<td>timeout<\/td>|<td>no retry<\/td>/g, (m) => m.replace('<td>', '<td class="k8-k" style="background:#336791">'))}` },

  { t: 'ssh-deploy.sh (1/2): checks and remote()', body: `
${sh(`: "\${SSH_PRIVATE_KEY:?thieu bien: nhanh chua protected hoac sai environment scope}"
: "\${SSH_KNOWN_HOSTS:?thieu bien}"
: "\${DEPLOY_HOST:?thieu bien}" "\${DEPLOY_USER:?thieu bien}"
: "\${APP_URL:?thieu bien}" "\${CI_COMMIT_SHA:?thieu bien}"
# Catch a wrongly typed variable BEFORE chmod: its error would print the whole key.
[ -f "$SSH_PRIVATE_KEY" ] || { echo "SSH_PRIVATE_KEY phai la bien kieu File" >&2; exit 1; }
here=$(dirname "$0")
chmod 400 "$SSH_PRIVATE_KEY"
remote() {
  ssh -F /dev/null -i "$SSH_PRIVATE_KEY" -p "\${DEPLOY_PORT:-22}" \\
    -o IdentitiesOnly=yes -o IdentityAgent=none -o BatchMode=yes \\
    -o StrictHostKeyChecking=yes -o UserKnownHostsFile="$SSH_KNOWN_HOSTS" \\
    -o GlobalKnownHostsFile=/dev/null -o ConnectTimeout=10 \\
    "$DEPLOY_USER@$DEPLOY_HOST" "$1"
}`, { title: 'ci/ssh-deploy.sh — excerpt 1/2 (after #!/bin/sh, comment, set -eu); runs in the job AND outside GitLab', fs: 13.3, hl: [6] })}
${three(box('Missing variable ⇒ say where to look', '“thieu bien: nhanh chua protected hoac sai environment scope” = missing: branch not protected or wrong scope.', 'lam'),
    box('[ -f … ] before chmod', 'A Variable-type value is the key text; chmod would print all of it (7/7 lines, tried). Stop first, without the value.', 'do2'),
    box('remote()', 'Only our key and our pinned known_hosts: no config, no agent, no prompts, strict host check, 10 s connect timeout.', 'xanh'))}` },

  { t: 'ssh-deploy.sh (2/2): deploy, smoke, roll back', body: `
${sh(`status=0
answer=$(remote "deploy $CI_COMMIT_SHA") || status=$?
echo "$answer"
previous=$(echo "$answer" | sed -n 's/^previous=//p')
if [ "$status" -eq 0 ] && sh "$here/smoke-ban.sh" "$APP_URL" "$CI_COMMIT_SHA"; then
  exit 0
fi
if [ -n "$previous" ] && [ "$previous" != none ]; then
  echo "== deploy hong: lui ve $previous"
  remote "deploy $previous"
  sh "$here/smoke-ban.sh" "$APP_URL" "$previous" || echo "LUI CUNG HONG: goi nguoi truc"
fi
[ "$status" -eq 0 ] || exit "$status"
exit 1`, { title: 'ci/ssh-deploy.sh — excerpt 2/2', fs: 13.8 })}
${three(box('$CI_COMMIT_SHA', 'Fixed when the pipeline is created — never “the latest”. cuongthai.com 23/09/2026: HEAD at push time ⇒ 26 undeployed commits reached GitHub.', 'lam'),
    box('Broken ⇒ roll back', '“deploy hong: lui ve” = broken, rolling back to; “LUI CUNG HONG: goi nguoi truc” = rollback broken too: call on-call.', ''),
    box('Rolled back = still red', 'The final <code>exit 1</code>: a healthy production does not mean the deploy succeeded.', 'do2'))}` },

  { t: 'Smoke test: right version, then routes', body: `
${sh(`base=\${1:?thieu URL}
want=\${2:?thieu SHA}
try=0
until curl -fsS --max-time 3 "$base/health" 2>/dev/null | grep -q "\\"version\\":\\"$want\\""; do
  try=$((try + 1))
  if [ "$try" -ge "\${SMOKE_TRIES:-15}" ]; then
    echo "SMOKE HONG: /health khong bao dung ban $want"
    exit 1
  fi
  sleep "\${SMOKE_WAIT:-2}"
done
echo "200 /health dung ban"`, { title: 'smoke-ban.sh — excerpt 1/2 (after #!/bin/sh, usage comment, set -eu): wait for the exact version', fs: 12.5 })}
${sh(`bad=0
for path in /api/phong "/api/trung?phong=A1&tu=8&den=10"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$path" || true)
  echo "$code $path"
  [ "$code" = 200 ] || bad=1
done
[ "$bad" -eq 0 ] || { echo "SMOKE HONG: route cot loi"; exit 1; }
echo "SMOKE OK"`, { title: 'excerpt 2/2: then the core routes', fs: 12.5 })}
<p class="cap" style="margin:0">“Returns 200” is not enough — the old version also returns 200: wait for the <b>exact</b> SHA, then GET two core routes (no test data). cuongthai.com, 02/07/2026: a half-built production missing /api/v1/gifs ⇒ the 404-route gate.</p>` },

  { t: 'Make the app report its version', body: `
${flow([
    { t: 'build job', s: '--build-arg APP_VERSION=$CI_COMMIT_SHA', mau: B },
    { t: 'image', s: 'ARG → ENV APP_VERSION', mau: O },
    { t: '/health', s: '{"ok":true,"version":"3f9c…"}', mau: G },
  ], { h: 120, fs: 19 })}
${sh(`if (url.pathname === '/health') return tra(200, { ok: true, version: process.env.APP_VERSION ?? 'dev' });`, { title: 'src/server.mjs — replace the old /health line', fs: 14 })}
${sh(`ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION`, { title: 'Dockerfile — add these two lines before the CMD line', fs: 14 })}
${sh(`docker build --pull --build-arg APP_VERSION="$CI_COMMIT_SHA" -t "$IMAGE" .`, { title: 'in lesson 8.1’s build-image job — replace the docker build line', fs: 14 })}
${box('Mandatory step', 'LabFlow’s /health from 0.1 returns only <code>{"ok":true}</code> — without this the smoke test is always red. Outside Docker without the variable: <code>"version":"dev"</code>; without --build-arg the image carries dev too.', 'do2')}` },

  { t: 'Program 02: real SSH, three deploys', body: `
${stageView(['ssh deploy', '/health version', '/api/phong', '/api/trung', 'smoke', 'job exit'], [
    { n: 'c1', note: '2f22765d', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['prev none', '200', '200', '200', 'OK', '0'] },
    { n: 'c2', note: '6b1f5330', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'], t: ['prev c1', '200', '200', '200', 'OK', '0'] },
    { n: 'c3', note: 'a625406f', st: ['ok', 'ok', 'fail', 'ok', 'fail', 'skip'], t: ['prev c2', '200', '404', '200', 'HONG', 'roll back'] },
    { n: '→ c2', note: 'rollback', st: ['ok', 'ok', 'ok', 'ok', 'ok', 'fail'], t: ['prev c3', '200', '200', '200', 'OK', '1'] },
  ], { rh: 46, nw: 130 })}
<p class="cap" style="margin:0">node 02-deploy-ssh.mjs — REAL ssh-deploy.sh over SSH to the practice server (temporary sshd on 127.0.0.1:20410, app on :20420; may-tap.mjs, macOS only); drawn from its output, SHAs shortened; ${TR}. Server ends on c2.</p>
${two(box('A healthy production ≠ a successful deploy', 'c3 has the right version on /health but /api/phong is 404. The script rolls back to c2, smokes again — and still exits <b>1</b>.', 'do2'),
    box('Rollback only while the DB agrees', 'A migration that dropped a column is not undone by rolling the code back (GitHub Actions 9.3). Never copy <code>StrictModes no</code> / <code>UsePAM no</code> from the practice sshd.', 'lam'))}` },

  { t: 'Program 02: what an attacker gets', body: `
${cmp(['Case (same run, continued)', 'Exit', 'Log says'], [
      ['branch not protected: SSH variables not given', '1', 'line 4: SSH_PRIVATE_KEY: thieu bien: nhanh chua protected hoac sai environment scope'],
      ['variable created as type Variable (key CONTENT)', '1', 'SSH_PRIVATE_KEY phai la bien kieu File — <b>not a line of the key</b>'],
      ['holder of the CI key asks: <code>id</code> · <code>cat /etc/passwd</code> · <code>deploy 2f22765d; id</code>', '2 · 2 · 2', 'tu choi: chi nhan \'deploy &lt;sha 40 ky tu&gt;\' (all three)'],
      ['known_hosts pinned to the wrong host key', '255', 'WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED! · Host key verification failed.'],
    ], { fs: 15, kw: 330, hm: ['#404040', R, B] }).replace('kw', 'kw')}
<p class="cap" style="margin:0">node 02-deploy-ssh.mjs; ${TR} — “thieu bien” = missing variable, “phai la bien kieu File” = must be a File variable, “tu choi: chi nhan …” = refused: only ‘deploy &lt;40-char sha&gt;’.</p>
${icards([
      ['search', 'Missing variable', 'Stops at the check, pointing where to look.', B],
      ['lock', 'Forced command', 'No id with the CI key. Left: deploying an existing — maybe old, vulnerable — version.', G],
      ['x', 'Host key mismatch', 'ssh stops with code 255.', R],
      ['sync', 'Half-done swap', 'previous= then an error ⇒ rollback; refused at start ⇒ nothing to roll back.', O],
    ], 4)}` },

  { t: 'resource_group: it queues — in which order?', body: `
${cmp(['Process mode', 'Per the docs', 'Worth knowing'], [
    ['unordered (default)', 'processes jobs whenever one is ready', 'no order promised'],
    ['oldest_first', 'the upcoming job with the smallest pipeline ID', 'runs old → new in turn, may have to wait'],
    ['newest_first', 'the upcoming job with the largest pipeline ID', 'jobs must be idempotent (safe to rerun)'],
    ['newest_ready_first', 'among jobs waiting for the lock, the largest ID', 'jobs must be idempotent'],
  ], { fs: 17, kw: 210, hm: ['#404040', B, O] })}
${sh(`curl --request PUT \\
  --header "PRIVATE-TOKEN: $GITLAB_TOKEN" \\
  --data "process_mode=oldest_first" \\
  --url "https://gitlab.com/api/v4/projects/<PROJECT_ID>/resource_groups/production"`, { title: 'reference — process mode is set via the API, not YAML; the group must already exist (not run)', fs: 13.5 })}
${three(box('A lock in ONE project', 'Same name in two projects ≠ a shared lock. Log: “Waiting for resource”. You should see JSON with process_mode oldest_first.', 'lam'),
    box('Prevent outdated deployment jobs', '“Age” = job <b>start</b> time, not commit time — read the docs’ example first.', ''),
    box('Parent/child deadlock', 'Same group in a triggered child + oldest_first ⇒ may wait forever: put it on the trigger job + <code>trigger:strategy</code>.', 'do2'))}` },

  { t: 'Program 03: who wins the queue?', body: `
${queueFig()}
<p class="cap" style="margin:0">node 03-hang-doi.mjs — SIMULATION reading ssh.gitlab-ci.yml (deploy-production, resource_group: production); #101 (c1) is the oldest but ready last (minute 9), deploys take 3 min; ${TR}.</p>
${two(box('One at a time ≠ newest wins', 'In this scenario only <b>oldest_first</b> ends on c3. unordered and newest_ready_first happen to match here — the practice step separates them.', 'do2'),
    box('What the model ignores', 'All three jobs listed from minute 0 and all run; no unpressed manual jobs, cancelled jobs or busy runners.', 'lam'))}` },

  { t: 'Locks GitLab cannot see; dropped links', body: two(
    layers([
      { t: 'resource_group', s: 'separates jobs in one project — blind to manual SSH, a home-machine script, another project', i: 'list', mau: B },
      { t: 'lock on the server', s: 'stops every path through the same deploy script; the latecomer gets code 75', i: 'lock', mau: G },
      { t: 'team discipline', s: 'nobody runs docker compose up directly, bypassing the script', i: 'user', mau: O },
    ], { kw: 0, doc: true }),
    cmp(['04-chong-va-dut.mjs', 'Result'], [
      ['(a) GitLab job + manual deploy at once — first', '0 · previous=none | deployed=c1'],
      ['(a) … second arrival', '<span class="do">75</span> · another deploy running: exit'],
      ['(b) job cancelled mid-swap (ssh client killed at 0.5 s)', 'server then runs <b>c3</b>; next deploy 0 (lock not stuck)'],
      ['(c) script NOT separating output from the link', 'service: <span class="do">STOPPED</span>'],
      ['(c) + <code>exec >> deploy.log</code>, retried', 'service: <span class="xanh">RUNNING</span>'],
    ], { fs: 14.5, kw: 230, hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">REAL run, killing the client by hand (not GitLab’s Cancel; Linux may differ); ${TR}.</p>` +
    box('Why (c) stops the service', 'Stop old version, link drops, next echo writes into a closed pipe ⇒ the script dies. <code>after_script</code> won’t rescue a timed-out job.', 'do2'), 'r46') },

  { t: 'Program 05: copied-tutorial mistakes', body: `
${yml(`deploy-production:
  image: node:22
  variables:
    SSH_PRIVATE_KEY: "dan-khoa-vao-day"
  interruptible: true
  retry: 2
  before_script:
    - echo "$SSH_PRIVATE_KEY" > key
    - cat key
    - ssh-keyscan "$DEPLOY_HOST" >> ~/.ssh/known_hosts
  script:
    - ssh -o StrictHostKeyChecking=no -i key deploy@$DEPLOY_HOST "./deploy.sh latest"
  environment:
    name: production`, { fs: 13, hl: [4, 9, 10, 12] })}
<p class="cap" style="margin:0">xau.gitlab-ci.yml (“bad”; <code>dan-khoa-vao-day</code> = “paste key here”) — mistakes often found in copied tutorials.</p>
<div style="columns:2;column-gap:24px;font-size:18px;line-height:1.5;color:#a52a1d;font-weight:700;background:#fdf0ee;border:1.5px solid #e3a59c;border-radius:10px;padding:8px 16px">
✗ no resource_group<br>✗ interruptible: true on a deploy job<br>✗ retry re-runs the deploy automatically<br>✗ SSH key declared in YAML (so it is in Git)<br>
✗ key printed (cat/echo)<br>✗ ssh-keyscan inside the job<br>✗ host key check disabled<br>✗ deploys tag latest</div>
<p class="cap" style="margin:0">node 05-soi.mjs — ssh.gitlab-ci.yml passes every rule; shellcheck of the 4 scripts: no warnings. ${TR}. Team rules as text patterns, not CI Lint — a reviewer still reads.</p>` },

  { t: 'Run it on your GitLab', body: `
${two(sh(`cd ~/jgc-lab/labflow        # change to where you cloned it
mkdir -p ci
cp ../b83/ssh-deploy.sh ../b83/smoke-ban.sh ci/
cp ../b83/ssh.gitlab-ci.yml .gitlab-ci.yml   # replaces the old file, keep a copy
# STOP: merge build-image (block below) into .gitlab-ci.yml before going on
git add ci .gitlab-ci.yml src/server.mjs Dockerfile
git commit -m "ci: deploy over SSH with resource_group and smoke test"
git push origin main`, { title: 'reference — not run (no Runner, no VPS)', fs: 11.5 }),
    box('You should see', 'test + build-image green, deploy waiting for ▶; then previous=, deployed=, SMOKE OK — not one line of the key. Done when $APP_URL/health shows the exact SHA.', 'xanh'), 'r64')}
<p class="cap" style="margin:0">Before pushing: VPS prepared · variables (DEPLOY_USER=deploy) · /health + Dockerfile changed · <code>stages: [test, build, deploy]</code> + 8.1’s build-image with --build-arg.</p>
${cmp(['Job red? Read the message', 'Look at'], [
      ['“thieu bien …” (missing variable)', 'main not protected, wrong environment scope, misspelled name'],
      ['invalid format / error in libcrypto', 'last newline lost, CRLF, pasted incompletely'],
      ['Permission denied (publickey)', 'wrong account / DEPLOY_USER, server file permissions — read the sshd log'],
      ['Host key verification failed', 'known_hosts missing or stale (new VPS/port/name) — compare fingerprints, never disable'],
      ['code 75 / Waiting for resource', 'another deploy holds the lock — find it first, don’t rush to delete the lock'],
    ], { fs: 15, kw: 330, hm: ['#404040', B] })}` },

  { t: 'Three platforms, cuongthai.com, companies', body: `
${cmp(['Task', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Store the SSH key', 'environment secret (job writes a file)', 'credential “SSH Username with private key”', 'File variable, Protected, scoped'],
    ['Use the key', 'printf to a file, then ssh -i', 'sshUserPrivateKey or sshagent', 'ssh -i "$SSH_PRIVATE_KEY"'],
    ['One deploy at a time', 'concurrency', 'disableConcurrentBuilds(); lock (Lockable Resources)', 'resource_group'],
  ], { fs: 16, kw: 180, hm: ['#404040', '#555', R, O] })}
<p class="cap" style="margin:0">Jenkins side: lesson 4.2. The server and its receiving script stay the same on all three — the part worth investing in.</p>
${two(box('cuongthai.com', 'deploy-nha.sh by hand; home machine builds, VPS pulls and swaps; secrets in the VPS .env; smoke blocks 404 routes. Move to CI when a second person must deploy <b>without a shell</b>, or you need a record. If you move: <b>keep the VPS lock</b>.', 'lam'),
    box('Companies', 'Keys per environment and project, rotated periodically and when someone leaves; a dedicated production runner (8.4). Interns: “deploy job red — why?”, “replace StrictHostKeyChecking=no”. First read the log; <b>ask before rerunning</b> a job that touches production.', 'xanh'))}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'How do you store an SSH key?', 'File variable, Protected, scoped to production; job uses the path, chmod 400, never prints it. Not Masked: multi-line.', 'Assuming every variable is masked'],
    ['Fresher', 'Why not StrictHostKeyChecking=no?', 'Accepts any machine at that address. Pin a compared known_hosts; keyscan in the job still trusts a middleman.', '“SSH is encrypted so it is safe”'],
    ['1–2 yrs', 'Two merges back to back — older overwrites newer?', 'resource_group; a process mode or outdated-deployment prevention; a server lock; deploy by SHA. Order not guaranteed by default.', '“Add resource_group and done”'],
    ['3+ yrs', 'The deploy key leaked?', 'Remove it from the server, new key, check logins + deployments, find the leak. Forced command, key per env, dedicated runner, pull model / short-lived creds.', 'Deleting the GitLab variable, forgetting authorized_keys'],
  ], { fs: 18.5, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:24px">
<li>SSH key in a <b>File</b> variable, Protected, scoped to production — it cannot be masked, so never print it</li>
<li>An ordinary variable with <code>ssh -i</code> puts the <b>whole private key</b> in the log</li>
<li>Pin <b>known_hosts</b>; on the server force the key into one verb: <code>deploy &lt;sha&gt;</code></li>
<li><b>resource_group</b> stops overlap; it does not by itself make the newest version win</li>
<li>A <b>server-side lock</b> covers paths outside GitLab; the swap never writes into the SSH connection</li>
<li>Smoke asks for the <b>exact SHA</b> + core routes; after a rollback the job is still red</li>
</ul>
${box('Next', '<b>8.4 — Pipeline security on GitLab</b>: protected branches, runner isolation, the 31/01/2017 outage lessons.', 'lam')}` },
]);
