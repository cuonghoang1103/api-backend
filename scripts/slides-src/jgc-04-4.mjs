/**
 * jgc-04-4 — Jenkins & GitLab CI · Chapter 4 · Lesson 4.4 "External secret stores: Vault and cloud secret managers" (slide EN, khuôn FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-4-4-ben-ngoai). Mã/lệnh/output chép từ bài.
 * Chỉ dùng giá trị GIẢ của bài (gia-tri-gia-de-thu, "gia-aaaa…", project_id 42, account 111122223333, vault.labflow.test…).
 * Output TIẾNG VIỆT của 01/02/tao-token/soi-token ⇒ vẽ lại tiếng Anh, đúng dòng/số, ghi "Vietnamese output translated".
 * Lệnh Vault/AWS/GitLab/Jenkins bài KHÔNG chạy ⇒ "reference", kết quả theo câu "you should see".
 */
import { lamDeck, jf, yml, sh, psql, two, three, box, c, ic, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-04-4', code: 'JGC 4.4', title: 'External secret stores: Vault and cloud secret managers', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const capm = (t) => `<p class="cap" style="margin:0">${t}</p>`;
const ok = (t) => `<span class="xanh">${t}</span>`, bad = (t) => `<span class="do">${t}</span>`;

/* hai mount jwt: GitLab và Jenkins */
const mounts = () => {
  const W = 1110, H = 200;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('mo')}</defs>`;
  const src = (y, m, t, s1) => `<rect x="0" y="${y}" width="250" height="70" rx="12" fill="${hx(m)}12" stroke="${m}" stroke-width="2.3"/>` +
    ic('git', { x: 12, y: y + 20, s: 30, m }) + `<text x="54" y="${y + 32}" font-size="18" font-weight="800" fill="${m}">${t}</text><text x="54" y="${y + 54}" font-size="14" fill="#555">${s1}</text>`;
  const mt = (y, m, t, s1, s2) => `<rect x="330" y="${y}" width="470" height="80" rx="12" fill="#fff" stroke="${m}" stroke-width="2.5"/>` +
    `<text x="348" y="${y + 28}" font-family="Menlo,monospace" font-size="18" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="348" y="${y + 50}" font-size="14.5" fill="#333">${s1}</text><text x="348" y="${y + 70}" font-family="Menlo,monospace" font-size="13.5" fill="#555">${s2}</text>`;
  s += src(10, P, 'GitLab job', 'id_tokens → JWT');
  s += src(110, O, 'Jenkins build', 'OIDC Provider plugin');
  s += mt(5, P, 'auth/jwt', 'trusts GitLab’s issuer + keys · role labflow-staging', '/v1/auth/jwt/login');
  s += mt(105, O, 'auth/jwt-jenkins', 'trusts Jenkins’ issuer + keys · role labflow-staging-jenkins', '/v1/auth/jwt-jenkins/login');
  s += `<path d="M250,45 H326" stroke="${N}" stroke-width="2.6" marker-end="url(#mo)"/><path d="M250,145 H326" stroke="${N}" stroke-width="2.6" marker-end="url(#mo)"/>`;
  s += `<rect x="860" y="40" width="250" height="110" rx="14" fill="#eef4fa" stroke="${B}" stroke-width="2.5"/>` + ic('lock', { x: 878, y: 58, s: 32, m: B }) +
    `<text x="920" y="80" font-size="18" font-weight="800" fill="${B}">Vault</text><text x="878" y="112" font-size="14.5" fill="#333">policy labflow-staging</text><text x="878" y="134" font-family="Menlo,monospace" font-size="12.5" fill="#555">secret/data/labflow/staging</text>`;
  s += `<path d="M800,45 C830,45 830,80 856,80" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#mo)"/><path d="M800,145 C830,145 830,115 856,115" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#mo)"/>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 4 — Credentials and secrets', bai: '4.4' }, [
  { cover: true, t: 'External secret stores:<br>Vault and cloud managers', sub: 'A good secret does not wait inside Jenkins: the pipeline<br>proves who it is and receives only what it needs,<br>for a few minutes.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Fetch secrets at <b>run time</b> from HashiCorp Vault or a cloud secret manager</li>
<li>Let Jenkins and GitLab use <b>OIDC</b> instead of long-lived keys</li>
<li>Read a pipeline with <code>withVault</code> or <code>id_tokens</code>; find <b>why it is rejected</b></li>
<li>Know <b>when it is not worth it</b></li>
</ul>
${two(box('First week of the internship', 'The deploy pipeline is red: <b>permission denied</b>. No Jenkins credential holds the database password — it lives in another system, and the pipeline must “ask to get in” on every run. Who asks, with what, at which door is it stopped?', 'lam'),
    box('Dispatcher vs reception desk', 'The Jenkins store: a dispatcher keeping every gate key in a drawer. An external store: a building’s reception desk — the driver shows a staff card, reception lends <b>one key</b>, which stops working when the time is up.', ''))}` },

  { t: 'Stored in advance, or requested at run time', body: `
${cmp(['', 'Kept in Jenkins / GitLab variables', 'Requested at run time from an external store'], [
    ['Where the original lives', 'Inside the CI tool', 'Inside the secret store'],
    ['Rotation', 'Edit every place that holds it', 'Edit one place; the next build picks it up'],
    ['Who read it?', 'Hard to answer fully', 'The store’s access log (must be enabled and kept)'],
    ['One more thing to operate', 'No', bad('Yes: keep it up, backed up, upgraded')],
    ['Value reaches the build machine?', 'Yes', bad('Still yes, while that step runs')],
  ], { fs: 16.5, kw: 260, hm: ['#404040', N, B] })}
${flow([
    { t: '1 · Job starts', s: 'the step needing a secret', mau: B },
    { t: '2 · Prove identity', s: 'signed token or AppRole', mau: O },
    { t: '3 · Store checks', s: 'caller, branch, expiry ⇒ policy', mau: P },
    { t: '4 · Read exactly that', s: 'paths the policy allows', mau: G },
    { t: '5 · Use, discard', s: 'token revoked / expires', mau: R },
  ], { h: 104, fs: 17 })}
${capm('Last row: an external store does not make a secret invisible — every leak path of 4.3 remains. It changes <b>where</b> the secret is kept and <b>how long</b> it lives. (OIDC basics: GitHub Actions 6.3; Secrets Manager: Cloud AWS 6.3.)')}` },

  { t: 'Secret zero: how do you get into the store?', body: `
${box('The trap in one sentence', 'If the proof is a password kept in Jenkins, you have turned ten secrets into one secret that opens all ten — the <b>secret zero</b>.', 'do2')}
${icards([
    ['key', 'A stored pair — AppRole', 'Vault’s role_id + secret_id. You still keep something in CI; in exchange you limit its lifetime and number of uses.', O],
    ['server', 'The identity of the machine', 'A cloud VM or pod with a role attached. Nothing stored — but every job on that machine gets those permissions.', P],
    ['target', 'The identity of the job — OIDC', 'The CI tool signs a token for this very job. Nothing stored; the store can tell project, branch and job apart. <b>The narrowest.</b>', G],
  ], 3)}
${box('The catch of the third', 'The store must verify Jenkins’ or GitLab’s signature, i.e. obtain the issuer’s <b>public key</b> — where internal Jenkins servers often get stuck.', 'lam')}` },

  { t: 'Road 1: Jenkins + Vault plugin (AppRole)', body: two(
    jf(`withVault([
  configuration: [vaultUrl: 'https://vault.labflow.test:8200',
                  vaultCredentialId: 'labflow-approle',
                  engineVersion: 2],
  vaultSecrets: [[path: 'secret/labflow/staging', engineVersion: 2,
    secretValues: [[envVar: 'DATABASE_URL', vaultKey: 'DATABASE_URL']]]]
]) {
  sh './ci/deploy.sh'
}`, { fs: 13.5, hl: [2, 3, 6] }) + capm('Stage <b>Deploy staging</b> (label linux), re-indented. Not run: no Jenkins, Groovy or Vault on the authoring machine.') +
    box('Expected', 'Green stage; deploy.sh receives DATABASE_URL; printed by mistake, the log <b>generally</b> shows ****. Done when you change the value in Vault, rebuild without touching Jenkins, and the new value arrives.', 'xanh'),
    cmp(['Read', ''], [
      ['vaultUrl', 'the store address'],
      ['vaultCredentialId', 'a Jenkins credential of kind <b>Vault App Role</b> — your secret zero'],
      ['secretValues', 'Vault key (vaultKey) → variable (envVar), only inside the block'],
      ['precedence', 'job beats folder, folder beats global'],
    ], { fs: 15, kw: 140, hm: ['#404040', B] }) +
    box('“Generally” masked', 'The plugin page’s own word — which is why lesson 4.3 still applies.', 'do2'), 'r64') },

  { t: 'The Vault side: AppRole and dynamic secrets', body: `
${sh(`# AppRole: a "role ID + secret ID" pair for machines
vault auth enable approle
vault write auth/approle/role/labflow-ci token_policies=labflow-staging secret_id_ttl=720h token_ttl=20m token_max_ttl=30m
vault read auth/approle/role/labflow-ci/role-id
vault write -f auth/approle/role/labflow-ci/secret-id

# dynamic secrets: every read creates a new database account with an expiry
vault read database/creds/my-role

# AWS Secrets Manager: read one secret (needs secretsmanager:GetSecretValue)
aws secretsmanager get-secret-value --secret-id labflow/staging/db --query SecretString --output text`, { title: 'reference — run by a Vault administrator (not run in the lesson)', fs: 12.5, hl: [3] })}
${three(box('You should see', 'role-id and secret-id: one identifier each. <code>database/creds/my-role</code>: a username + password with <b>lease_id</b> and <b>lease_duration</b>; two reads ⇒ two different accounts.', 'xanh'),
    box('Lease', 'A rental with an expiry: when it ends, the dynamic account is revoked unless renewed. The KV engine issues <b>no</b> lease — a static value stays static.', 'lam'),
    box('The stored secret_id expires too', '<code>secret_id_ttl=720h</code> ≈ 30 days, then every build fails to log in ⇒ a reissue routine with a named owner. Do not cap its uses (<code>secret_id_num_uses</code>) either.', 'do2'))}` },

  { t: 'Road 2: GitLab signs a token for the job', body: two(
    yml(`stages:
  - deploy

deploy-staging:
  stage: deploy
  tags: [labflow]              # runner that already has bash, curl, jq
  id_tokens:
    VAULT_ID_TOKEN:
      aud: https://vault.labflow.test
  variables:
    VAULT_ADDR: https://vault.labflow.test:8200
    VAULT_ROLE: labflow-staging
    SECRET_PATH: secret/data/labflow/staging
  script:
    - ./ci/lay-bi-mat.sh ./ci/deploy.sh
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'`, { fs: 13, hl: [7, 8, 9] }) + capm('.gitlab-ci.yml — GitLab puts a JWT signed with RS256 into VAULT_ID_TOKEN. <code>id_tokens</code> is on the <b>Free</b> tier too.'),
    box('Expected (not run)', 'Once Vault trusts GitLab: the job on a protected <b>main</b> reads the secret; on other branches the job does not appear. vault.labflow.test is an example.', 'xanh') +
    box('rules is not a security layer', 'It only decides whether the job is created — whoever pushes a branch can edit it. The layer that blocks is <b>bound_claims</b> in the Vault role.', 'do2') +
    box('Watch Vault refuse', 'Unprotected test branch: remove rules, script <code>./ci/lay-bi-mat.sh true</code>, run, restore.', 'lam'), 'r64') },

  { t: 'Making Vault trust the real GitLab', body: `
${sh(`vault auth enable jwt
vault write auth/jwt/config oidc_discovery_url="https://gitlab.com" bound_issuer="https://gitlab.com"
vault policy write labflow-staging chinh-sach.hcl
vault write auth/jwt/role/labflow-staging @vai-tro.json
vault secrets enable -path=secret kv-v2
vault kv put secret/labflow/staging DATABASE_URL=gia-tri-gia-de-thu`, { title: 'reference — on a REAL Vault your runner can reach (not run). Skip kv-v2 if enabled; never kv put over a real secret', fs: 11 })}
${cmp(['Claim', 'What it says — example'], [
    ['iss', 'who issued it — your GitLab address'],
    ['aud', 'who the token is for — the value under <code>aud:</code>'],
    ['sub', 'who this job is (default format) — <code>project_path:nhom/labflow:ref_type:branch:ref:main</code>'],
    ['project_id', 'numeric project ID — 42'],
    ['ref, ref_type, ref_protected', 'which branch or tag, and is it protected — main, branch, true'],
    ['exp', 'when it expires — the job timeout if one is set; otherwise 5 minutes'],
  ], { fs: 14, kw: 220, hm: ['#404040', P] })}
${box('Match three things', 'project_id 42 is an example · <code>aud:</code> = <b>bound_audiences</b> · self-managed GitLab: your address in both places (issuer error ⇒ copy a real token’s <code>iss</code>).', 'lam')}` },

  { t: 'Jenkins: the OpenID Connect Provider plugin', body: `
${jf(`withCredentials([string(credentialsId: 'labflow-oidc-vault', variable: 'VAULT_ID_TOKEN')]) {
  sh './ci/lay-bi-mat.sh ./ci/deploy.sh'
}`, { fs: 13.5 })}
${capm('Stage Deploy staging, <code>when { branch \'main\' }</code> (needs a Multibranch job). environment: VAULT_ADDR, VAULT_ROLE = labflow-staging-jenkins, SECRET_PATH, <b>VAULT_AUTH_PATH = \'jwt-jenkins\'</b>. Jenkins core issues no tokens: the plugin adds the kinds “OpenID Connect id token” and “… as file”; each binding = a fresh token.')}
${mounts()}
${two(box('The default Jenkins sub = the job URL', 'So Jenkins needs its <b>own role</b>; do not reuse the GitLab role. Decode a real token, read <code>sub</code>, copy that exact string.', 'do2'),
    box('One mount = one issuer + one key source', 'Hence a second mount <code>jwt-jenkins</code>; lay-bi-mat.sh reads VAULT_AUTH_PATH and falls back to <code>jwt</code>.', ''))}` },

  { t: 'The Jenkins role and its mount', body: `
${sh(`# a separate mount for Jenkins, next to GitLab's jwt mount
vault auth enable -path=jwt-jenkins jwt
# use the issuer URI that Jenkins shows; Vault must be able to reach it
vault write auth/jwt-jenkins/config oidc_discovery_url="https://jenkins.labflow.test/oidc" bound_issuer="https://jenkins.labflow.test/oidc"
vault write auth/jwt-jenkins/role/labflow-staging-jenkins @vai-tro-jenkins.json`, { title: 'reference — not run in the lesson', fs: 12 })}
${two(sh(`{
  "role_type": "jwt",
  "user_claim": "sub",
  "bound_audiences": ["https://vault.labflow.test"],
  "bound_claims": {
    "sub": "https://jenkins.labflow.test/job/labflow/job/main/"
  },
  "token_policies": ["labflow-staging"],
  "token_ttl": "10m",
  "token_explicit_max_ttl": "15m"
}`, { title: 'vai-tro-jenkins.json — binds sub instead', fs: 12, hl: [6] }),
    cmp(['Match', ''], [
      ['issuer', 'typically <code>https://YOUR_JENKINS_HOST/oidc</code> — copy what the credential shows'],
      ['audience', 'the credential’s audience = <code>https://vault.labflow.test</code>'],
      ['policy', '<code>labflow-staging</code> must already be loaded'],
    ], { fs: 15, kw: 100, hm: ['#404040', O] }) + capm('Expected: lay-bi-mat.sh logs in while Jenkins holds <b>no Vault password at all</b>. Host and job path are examples.'))}` },

  { t: 'The role on the store side decides', body: two(
    sh(`{
  "role_type": "jwt",
  "user_claim": "sub",
  "bound_audiences": ["https://vault.labflow.test"],
  "bound_claims": {
    "project_id": "42",
    "ref_protected": "true",
    "ref_type": "branch",
    "ref": "main"
  },
  "token_policies": ["labflow-staging"],
  "token_ttl": "10m",
  "token_explicit_max_ttl": "15m"
}`, { title: 'vai-tro.json (the role)', fs: 13, hl: [6, 7, 8, 9] }) +
    sh(`path "secret/data/labflow/staging" {
  capabilities = ["read"]
}`, { title: 'chinh-sach.hcl (the policy, HCL)', fs: 13.5 }),
    layers([
      { t: '1 · Signature', s: 'issuer’s public key; change one character and it fails', i: 'shield', mau: B },
      { t: '2 · exp, iss', s: 'not expired; the configured issuer', i: 'clock', mau: O },
      { t: '3 · aud', s: 'bound_audiences blocks tokens for another service', i: 'target', mau: P },
      { t: '4 · Claims', s: 'bound_claims: project, branch, protected', i: 'tag', mau: N },
      { t: '5 · Policy', s: 'token_policies ⇒ read one staging path only', i: 'list', mau: G },
    ], { kw: 0 }) +
    box('Costs beginners an afternoon', 'KV v2: the policy and API path contain <b>data/</b> (<code>secret/data/labflow/staging</code>); with <code>vault kv put</code> you type <code>secret/labflow/staging</code>.', 'do2'), 'r46') },

  { t: 'Who gets in, who is stopped', body: two(
    cmp(['Token sent by 01-doi-token.mjs', 'Login'], [
      ['protected branch main', ok('HTTP 200 → Vault token lives 600 seconds')],
      ['branch feature/thu-nghiem', bad('HTTP 400 → claim ref_protected does not match')],
      ['another project (id 99)', bad('HTTP 400 → claim project_id does not match')],
      ['token for another service', bad('HTTP 400 → aud does not match')],
      ['token 10 minutes old', bad('HTTP 400 → ID token expired (exp)')],
      ['payload tampered to main', bad('HTTP 400 → signature does not match')],
    ], { fs: 14.5, kw: 240, hm: ['#404040', B] }) +
    cmp(['With the Vault token received', ''], [
      ['read staging', ok('HTTP 200')],
      ['read production', bad('HTTP 403')],
      ['read staging after 11 fake minutes', bad('HTTP 403')],
    ], { fs: 14.5, kw: 240, hm: ['#404040', G] }) + capm(`SIMULATED Vault (vault-gia.mjs reads the real vai-tro.json and chinh-sach.hcl); RSA signatures are real. ${TR}.`),
    box('A valid signature is not enough', 'The odd branch and the foreign project both carry a valid “GitLab” signature — stopped by <b>ref_protected</b> and <b>project_id</b>.', 'do2') +
    box('The policy still narrows', 'The accepted token reads staging only; production returns 403.', 'lam') +
    box('Short-lived', 'After 11 minutes (fake clock) the Vault token is dead: found in an old file, it is useless.', 'xanh'), 'r64') },

  { t: 'One secret-fetching script for both', body: `
${sh(`tra_loi=$(jq -n '{role: env.VAULT_ROLE, jwt: env.VAULT_ID_TOKEN}' |
  curl -sS --max-time 10 --data-binary @- "$VAULT_ADDR/v1/auth/\${VAULT_AUTH_PATH:-jwt}/login")
phien=$(jq -r '.auth.client_token // empty' <<<"$tra_loi")`, { title: 'lay-bi-mat.sh — login (request body through stdin)', fs: 11.5 })}
${sh(`goi_vault() {
  printf 'header = "X-Vault-Token: %s"\\n' "$phien" | curl -sS --max-time 10 -K - "$@"
}`, { title: 'every Vault call (header through stdin)', fs: 11.5 })}
${sh(`trap thu_hoi EXIT

DATABASE_URL=$(goi_vault "$VAULT_ADDR/v1/$SECRET_PATH" | jq -er '.data.data.DATABASE_URL')
export DATABASE_URL
unset VAULT_ID_TOKEN # the child command does not need it
"$@"`, { title: 'the end — thu_hoi (“revoke”) POSTs …/v1/auth/token/revoke-self', fs: 11.5 })}
${box('Four things worth copying', '<b>1.</b> <code>set +x</code> · <b>2.</b> ID token and Vault token through <b>stdin</b>, not the command line (4.3) · <b>3.</b> <code>trap … EXIT</code> revokes even when the child fails · <b>4.</b> the secret is exported <b>only for the child</b>. One script for Jenkins and GitLab: only the variables differ (VAULT_AUTH_PATH, default jwt).', 'xanh')}` },

  { t: 'Five runs against the fake Vault', body: two(
    cmp(['02-chay-script.mjs', 'Output', 'Exit'], [
      ['1 · job on main', 'logged in, token lives 600 s · DATABASE_URL is <b>24</b> characters · VAULT_ID_TOKEN gone · revoke: HTTP 204', ok('0')],
      ['2 · secret rotated, pipeline unchanged', 'logged in, 600 s · DATABASE_URL is <b>40</b> characters · revoke: HTTP 204', ok('0')],
      ['3 · job on an unknown branch', bad('Vault refused the login: claim ref_protected does not match'), bad('1')],
      ['4 · mount that does not exist', bad('Vault refused the login: permission denied'), bad('1')],
      ['5 · secret store not running', bad('curl: (7) Failed to connect to 127.0.0.1 port 20420 after 0 ms: Couldn’t connect to server'), bad('7')],
    ], { fs: 14, kw: 210, hm: ['#404040', B, '#404040'] }) + capm(`Fake Vault; script, bash, curl, jq real (macOS arm64, Node 26.8.1). lenh-con.sh prints only the LENGTH. ${TR}; the curl line is original.`),
    box('Run 2', 'Why people build an external store: the secret changes there and <b>not one pipeline line</b> changes.', 'xanh') +
    box('Run 5 = the price', 'Store dies ⇒ deploys die. The script stops non-zero instead of using an empty value.', 'do2') +
    box('Trap — “dynamic secrets, so we are safe”', 'A fetched secret is a real string in the step’s environment; a malicious library from <code>npm install</code> in the same block can read it, and masking knows nothing of it. Fetch right before the command, in a job installing no dependencies; never print.', 'do2'), 'r64') },

  { t: 'Inspect a token yourself with openssl', body: `
${two(sh(`giai() { # base64url -> bytes
  local s
  s=$(printf %s "$1" | tr '_-' '/+')
  while [ $((\${#s} % 4)) -ne 0 ]; do s="$s="; done
  printf %s "$s" | openssl base64 -d -A
}
IFS=. read -r dau than chu_ky <"$tep" || true
giai "$than" | jq -c '{aud, sub, ref_protected, song_giay: (.exp - .iat)}'
giai "$chu_ky" >"$tam/chu-ky.bin"
printf %s "$dau.$than" >"$tam/du-lieu"
openssl dgst -sha256 -verify "$khoa" -signature "$tam/chu-ky.bin" "$tam/du-lieu"`, { title: 'soi-token.sh — core lines', fs: 10.5 }),
    box('Readable, not forgeable', 'A token is only base64url-encoded, not encrypted: anyone can read it. What cannot be forged is the <b>signature</b>. An unexpired token can request access — do not print it or save it as an artifact.', 'do2') +
    capm('Then one character is added to the payload and verified again. <code>./soi-token.sh id-token.jwt khoa-cong-khai.pem</code>; tao-token-thu.mjs writes the fake pair (private key never on disk).'))}
${psql(`wrote khoa-cong-khai.pem and id-token.jwt (fake token, lives 1 hour)
claims in the token:
{"aud":"https://vault.labflow.test","sub":"project_path:nhom/labflow:ref_type:branch:ref:main","ref_protected":"true","song_giay":3600}
signature of the original token:
Verified OK
add one character to the payload:
Verification failure`, { title: 'real jq + openssl on a fake token — headings translated, JSON and openssl lines original', fs: 12, hl: [5, 7] })}` },

  { t: 'Run it against a real Vault on your machine', body: `
${sh(`# window 1: Vault in dev mode (data lives in RAM, gone when stopped)
vault server -dev

# window 2: inside jgc-lab/b44
export VAULT_ADDR=http://127.0.0.1:8200
node tao-token-thu.mjs
vault kv put secret/labflow/staging DATABASE_URL=gia-tri-gia-de-thu
vault policy write labflow-staging chinh-sach.hcl
vault auth enable jwt
vault write auth/jwt/config jwt_validation_pubkeys=@khoa-cong-khai.pem bound_issuer=http://127.0.0.1:20420
vault write auth/jwt/role/labflow-staging @vai-tro.json
VAULT_ID_TOKEN="$(cat id-token.jwt)" VAULT_ROLE=labflow-staging \\
  SECRET_PATH=secret/data/labflow/staging ./lay-bi-mat.sh bash lenh-con.sh`, { title: 'reference — not run in the lesson (no Vault on the authoring machine)', fs: 12 })}
${three(box('You should see', 'Window 1: an unsealed Vault on 127.0.0.1:8200. The script: successful login, the length of DATABASE_URL, the revocation line.', 'xanh'),
    box('Done when', 'You change <code>"ref": "main"</code> to <code>"ref": "release"</code> in vai-tro.json, reload the role, run again — Vault refuses.', 'lam'),
    box('-dev is for learning only', 'RAM, no TLS, unseals itself — never production. A real Vault starts <b>sealed</b>. This trusts only your practice key.', 'do2'))}` },

  { t: 'Road 3: the cloud — temporary keys', body: `
${two(sh(`{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/gitlab.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "gitlab.com:aud": "https://gitlab.com",
          "gitlab.com:sub": "project_path:ten-nhom/labflow:ref_type:branch:ref:main"
        }
      }
    }
  ]
}`, { title: 'trust-policy.json — IAM role trusting GitLab’s OIDC provider', fs: 11.5, hl: [10, 11] }),
    box('GitLab side', 'id_tokens <b>AWS_ID_TOKEN</b>; aws-oidc.sh writes it to a temp file for <code>AWS_WEB_IDENTITY_TOKEN_FILE</code> — the AWS CLI exchanges it, never on a command line.', 'lam') +
    box('Expected (not run)', 'A temporary role ARN <code>assumed-role/labflow-deploy-staging/…</code>, not an IAM user. Jenkins: sub = job URL, aud typically sts.amazonaws.com.', 'xanh'), 'r64')}
${jf(`withCredentials([file(credentialsId: 'labflow-oidc-aws', variable: 'AWS_WEB_IDENTITY_TOKEN_FILE')]) {
  sh 'aws sts get-caller-identity'
}`, { fs: 12.5 })}
${capm('Jenkins: bind the token <b>file</b> straight into the variable AWS reads; environment AWS_ROLE_ARN = <code>arn:aws:iam::111122223333:role/labflow-deploy-staging</code>, region ap-southeast-1. Account 111122223333 is an example.')}` },

  { t: 'Where it breaks, and two other roads', body: `
${icards([
    ['net', 'The cloud cannot reach your issuer', 'AWS must fetch the public key. A Jenkins/GitLab inside a private network is unreachable ⇒ publish two static JSON key files at a public address. Do not expose the whole Jenkins for this.', R],
    ['plug', 'AWS Secrets Manager Credentials Provider', 'Secrets appear as Jenkins credentials: tag <code>jenkins:credentials:type</code>; role needs ListSecrets + GetSecretValue; list cached 5 minutes by default. Jenkinsfile keeps withCredentials.', B],
    ['warn', 'Trap — GitLab secrets: on Free', '<code>secrets: … vault:</code> fetches without a script but is <b>Premium and Ultimate</b>. Free has id_tokens + your own call. By default it writes a file and sets the path; <code>file: false</code> for the value.', O],
  ], 3)}
${two(box('The attacker’s view', 'No need to break the signature: push a branch whose .gitlab-ci.yml declares id_tokens with the right aud — GitLab signs it for real. A role checking only project_id ⇒ that branch reads production. Pin <b>ref_protected</b> and <b>ref</b>; one role and path per environment; protect branches (8.4).', 'do2'),
    box('Codecov, 2021', 'The altered Bash Uploader sent CI environment variables outside; customers were told to rotate all CI secrets. A stolen long-lived value works until changed; a few-minute token <b>narrows the window</b> — it limits damage, it is not immunity.', 'lam'))}` },

  { t: 'When it is worth it, and when it is not', body: `
${cmp(['Sign', 'What to do'], [
    ['One app, one person, one server', 'CI credentials or variables, or an .env with narrow permissions. <b>Enough.</b>'],
    ['The same secret copied into many jobs and repos', 'Consider an external store so you change one place'],
    ['The pipeline calls the cloud with a stored access key', '<b>OIDC first</b> — usually the cheapest, no new store is built'],
    ['The customer requires read logs and periodic rotation', 'A secret store with auditing (cloud-managed, or Vault)'],
    ['Nobody owns running Vault', 'Do not self-host; use a managed service'],
  ], { fs: 16, kw: 420, hm: ['#404040', B] })}
${box('cuongthai.com: not worth it yet', 'One 6 GB VPS that also runs the database: Vault = one more stateful service to unseal, back up and upgrade — and it dies with the machine. Cheaper first: very narrow read permission on <code>.env</code>, separate keys per environment (10/10/2026: testing with the real R2 key left junk in the production bucket), a “which secret is changed where” list.', 'lam')}
${capm('Secret management for a whole large system: Operating Large Systems 7.3 and Cloud &amp; Container Security 4.2.')}` },

  { t: 'At work, and in the interview', body: `
${icards([
    ['user', 'Ownership', 'A platform/security team owns the store; a project gets one role, one path; more via a ticket.', B],
    ['git', 'As code', 'Roles and policies reviewed as code; fetching wrapped in a shared library/template (5.1, 7.3).', G],
    ['lock', 'Production', 'Own role, protected branches only, manual approval.', R],
    ['search', 'Intern: “permission denied”', 'Token issued? aud, claims, policy + path (data/), network, seal. Compare decoded claims.', P],
  ], 4)}
${cmp(['Level', 'Question → sample answer', 'Common mistake'], [
    ['Intern', 'Why not every secret in Jenkins credentials? → fine for small; with many places, rotation and read records a store changes one place, grants by role, logs access — but the value still reaches the build machine', '“Using Vault makes it secure”'],
    ['Intern', 'What does OIDC solve? → no long-lived key: CI signs a token for the job, the receiver checks signature + claims. Why check sub/ref? Every job from that issuer has a valid signature', 'A token = a password in a variable'],
    ['1–2 yrs', 'AppRole vs OIDC? → a pair handed over beforehand (secret zero remains) vs signed per job; AppRole when the store cannot get the CI public key — with expiry + reissue', 'A secret_id that never expires'],
    ['3+ yrs', 'Vault down at 2 a.m.? → redundancy, monitoring, rehearsed unsealing; a traced break-glass path for few people, then rotation. A cache? Again a long-lived copy', 'Ignoring the shared point of failure'],
  ], { fs: 14.5, kw: 80, hm: ['#404040', B, R] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>An external store changes <b>where</b> a secret lives and <b>how long</b>; the value still reaches the build machine</li>
<li>First question: <b>secret zero</b> — AppRole, machine identity, or job identity</li>
<li>GitLab signs via <code>id_tokens</code>; Jenkins needs the <b>OpenID Connect Provider</b> plugin, with a different sub</li>
<li>A valid signature is not enough: pin <b>aud, project, protected branch</b>; open only the right path</li>
<li>GitLab <code>secrets:</code> needs Premium/Ultimate; a store is a <b>service you must operate</b></li>
</ul>
${box('Next', '<b>Chapter 5 — Jenkins at team scale · 5.1 — Shared libraries: vars, src and versioning</b>.', 'lam')}` },
]);
