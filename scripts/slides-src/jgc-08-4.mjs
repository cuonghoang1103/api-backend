/**
 * jgc-08-4 — Jenkins & GitLab CI · Chapter 8 · Lesson 8.4 "Pipeline security on GitLab: protected branches, runner isolation,
 * the 31/01/2017 outage lessons" (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s08-delivering-with-gitlab.mjs › jgc-8-4-bao-mat-gitlab.
 * YAML / script / lệnh chép nguyên (cắt đoạn ghi "excerpt"). Output 01-ai-cham-duoc, 02-tag-runner, 03-soi-ci, 04-dien-tap,
 * 07-pg-docker có dòng TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh đúng từng dòng, ghi "Vietnamese output translated". Mốc sự cố 2017 chỉ
 * lấy đúng như bài viết (theo postmortem của GitLab).
 */
import { lamDeck, yml, sh, two, three, box, icards, cmp, layers, flow, steps, timeline, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-08-4', code: 'JGC 8.4', title: 'Pipeline security on GitLab', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';

/* Két sắt sau bốn cửa. */
const doorsFig = () => {
  const W = 1110, H = 190;
  const doors = [
    ['Door 1', 'code into a protected branch?', 'protected branches/tags, MRs', B],
    ['Door 2', 'which pipelines get secrets?', 'Protected variables, scope', G],
    ['Door 3', 'which jobs reach the prod machine?', 'Protected runner, tag', O],
    ['Door 4', 'what can it reach, what survives?', 'executor, privileged, network', P],
  ];
  const MK = `<marker id="d84" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += `<rect x="0" y="40" width="110" height="110" rx="12" fill="#fdf0ee" stroke="${R}" stroke-width="2.4"/>`;
  s += `<text x="55" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="${R}">attacker</text><text x="55" y="112" text-anchor="middle" font-size="14" fill="#444">code in a job</text>`;
  doors.forEach(([t, q, a, m], i) => {
    const x = 150 + i * 205;
    s += `<rect x="${x}" y="20" width="180" height="150" rx="10" fill="${hx(m)}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<circle cx="${x + 163}" cy="152" r="6" fill="${m}"/>`;
    s += `<text x="${x + 14}" y="50" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    const w = q.split(' '), h = Math.ceil(w.length / 2);
    s += `<text x="${x + 14}" y="80" font-size="14.5" font-weight="700" fill="#333">${w.slice(0, h).join(' ')}</text>`;
    s += `<text x="${x + 14}" y="100" font-size="14.5" font-weight="700" fill="#333">${w.slice(h).join(' ')}</text>`;
    const v = a.split(', ');
    v.forEach((l, k) => { s += `<text x="${x + 14}" y="${128 + k * 19}" font-size="13.5" fill="#555">${l}</text>`; });
    s += `<line x1="${x - 34}" y1="95" x2="${x - 4}" y2="95" stroke="${N}" stroke-width="2.4" marker-end="url(#d84)"/>`;
  });
  s += `<line x1="966" y1="95" x2="996" y2="95" stroke="${N}" stroke-width="2.4" marker-end="url(#d84)"/>`;
  s += `<rect x="1000" y="40" width="110" height="110" rx="12" fill="#404040"/>`;
  s += `<text x="1055" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">SAFE</text><text x="1055" y="112" text-anchor="middle" font-size="13.5" fill="#ddd">prod key</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 8 — Delivering with GitLab', bai: '8.4' }, [
  { cover: true, t: 'Pipeline security on GitLab', sub: 'Protected branches, runner isolation, and the 31/01/2017 outage:<br>a backup is trustworthy only after you have restored it.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li><b>Who</b> in the project can make their own code run on the runner holding the production key?</li>
<li>If something bad still happens, are you sure you can <b>get the data back</b>?</li>
</ul>
${two(box('First week of an internship', 'You get the <b>Developer</b> role and “fix the red pipeline”. You may edit .gitlab-ci.yml and push branches. So — can you read the production SSH key? If “yes”, it is not your fault, but it is a <b>hole in the project</b>.', 'do2'),
    box('↪ GitHub Actions 13.3', 'A self-hosted runner executes other people’s code: treat it as a machine that can be taken over. Here: GitLab’s own locks.', 'lam'))}
${icards([
    ['server', 'Runners and tags', 'lesson 6.3', B],
    ['key', 'Protected / Masked variables', 'lesson 7.4 — Protected exists only on protected refs', G],
    ['lock', 'Protected environments, approval', 'lesson 8.2', P],
  ], 3)}` },

  { t: 'Analogy: a safe behind four doors', body: `
${doorsFig()}
<p class="cap" style="margin:0">Illustration — the attacker does not crack the safe; they only need their code to run inside a job that holds the key.</p>
${two(box('One open door is enough', 'to lose the whole system. So check each door…', 'do2'),
    box('…then assume all four failed', 'and ask: can we still get the data back? (sections 8–10)', 'lam'))}
${box('“ref”', 'The common word for a branch or a tag. A <b>Protected runner</b> takes jobs only from protected refs.', '')}` },

  { t: 'Door 1: the protected branch', body: `
${cmp(['Setting (Settings → Repository → Branch rules)', 'Meaning', 'Suggested for main'], [
    ['Allowed to merge', 'who can merge through a merge request', 'Maintainers'],
    ['Allowed to push and merge', 'who can push directly, without a merge request', '<b>No one</b>'],
    ['Allowed to force push', 'lets people with push access rewrite history', '<b>Off</b>'],
    ['Require approval from code owners', 'files with an owner (CODEOWNERS) need that owner’s approval — Premium and Ultimate only', 'on for .gitlab-ci.yml and ci/ if your tier has it'],
  ], { fs: 17, kw: 330, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">Default branch is protected out of the box (Maintainers push/merge, no force push) — somebody may have changed it: open the page and look.</p>
${two(box('The same permission runs pipelines', 'On a protected branch only users allowed to merge or push can run manual/scheduled pipelines, use trigger tokens, start manual jobs, retry or cancel. Adding someone to “Allowed to merge” on main <b>hands them production secrets</b>.', 'do2'),
    box('Protected tags', 'Only “Allowed to create” may create/delete matching tags. Release on unprotected v* tags ⇒ the job cannot see Protected variables — or somebody switches Protected off. Both bad.', 'lam'))}` },

  { t: 'Try it 1: the permission model', body: `
${yml(`nhanh_bao_ve:
  - mau: main
    merge: [maintainer]
    push: []
  - mau: "release/*"
    merge: [maintainer]
    push: [maintainer]
  - mau: "release/thu-*"          # added by someone "so the intern can try things"
    merge: [developer, maintainer]
    push: [developer, maintainer]
bien:
  - ten: PROD_SSH_KEY
    protected: true
  - ten: NPM_TOKEN
    protected: false              # Protected was forgotten`, { fs: 13.5, hl: [8, 9, 10, 15] })}
<p class="cap" style="margin:0">quyen.yml (“permissions”) — excerpt; input for the simulator, not a GitLab file. nhanh_bao_ve = protected branches, mau = pattern, bien = variables. Two deliberate mistakes. Also <code>mr_duoc_dung_do_bao_ve: false</code> (MR pipelines may not use protected resources).</p>
${icards([
    ['server', 'runner-chung (shared)', 'tags [jgc-lab] · not Protected · runs untagged jobs', B],
    ['lock', 'runner-production', 'tags [production] · Protected · no untagged jobs', G],
  ], 2)}` },

  { t: 'Program 01: who can reach what?', body: `
${cmp(['Who (role)', 'Pipeline', 'Variables', 'Runners'], [
    ['intern (developer)', 'branch feature/dat-phong', 'NPM_TOKEN', 'runner-chung'],
    ['intern', 'main', '<span class="xanh">cannot run a pipeline</span>', ''],
    ['team lead (maintainer)', 'branch main', 'PROD_SSH_KEY, NPM_TOKEN', 'runner-chung, runner-production'],
    ['intern', 'MR feature/dat-phong', 'NPM_TOKEN', 'runner-chung'],
    ['stranger', 'fork', 'parent’s variables: none', 'production runner: no'],
    ['maintainer runs stranger’s MR', 'fork MR in parent (main)', 'NPM_TOKEN', 'runner-chung'],
    ['intern', 'release/1.4', '<span class="xanh">cannot run a pipeline</span>', ''],
    ['intern', 'branch release/thu-cua-toi', '<span class="do">PROD_SSH_KEY</span>, NPM_TOKEN', '<span class="do">runner-chung, runner-production</span>'],
  ], { fs: 15, kw: 240, hm: ['#404040', B, G, O] })}
<p class="cap" style="margin:0">node 01-ai-cham-duoc.mjs — SIMULATION (skips fork runners, custom roles, groups, protected tags, scope, rules); “release/thu-cua-toi matches 2 rules: release/* + release/thu-*”; ${TR}.</p>
${two(box('Feature branch', 'The intern still gets NPM_TOKEN — someone forgot Protected. Editing .gitlab-ci.yml on their own branch is enough.', 'do2'),
    box('Trap — the “narrower” rule loosens', 'Several rules match ⇒ the <b>most permissive wins</b>. Keep few rules, don’t stack patterns, never give playground branches the release prefix.', 'do2'))}` },

  { t: 'Door 2, and the ways around it', body: two(
    cmp(['PROD_SSH_KEY settings', 'Job on an ordinary branch with environment: production'], [
      ['scope production only', '<span class="do">gets the key</span>'],
      ['Protected only', 'does not; but every job on a protected ref sees it'],
      ['Protected + scope', '<span class="xanh">does not; on protected refs only jobs declaring production</span>'],
    ], { fs: 15.5, kw: 160, hm: ['#404040', B] }) +
    box('Scope alone stops nobody', 'The environment name is declared in the CI file — whoever pushes a branch can write <code>environment: production</code>.', 'lam') +
    `<p class="cap" style="margin:0"><b>Job token</b> (CI_JOB_TOKEN): trigger’s access level; allowlist = only itself by default — don’t add projects for convenience.</p>`,
    flow([{ t: '1 · stranger opens MR', s: '“typo fix” + CI lines', mau: '#555' }, { t: '2 · member presses Run', s: 'accepts a warning box', mau: O }], { w: 640, h: 104, fs: 17 }) +
    flow([{ t: '3 · foreign code runs', s: 'parent’s non-Protected things', mau: R }, { t: '4 · secret leaves', s: 'over the network — masking useless', mau: R }], { w: 640, h: 104, fs: 17 }) +
    box('Fork MR pipelines', 'Run in the fork by default — but a parent member can run them <b>in the parent</b>. Read every change first, or forbid: <code>ci_allow_fork_pipelines_to_run_in_parent_project</code>.', 'do2') +
    box('Same-project MRs', 'The “access protected variables and runners” box: source + target protected, runner may merge to target. Never for forks.', 'lam'), 'r46') },

  { t: 'Door 3: a dedicated production runner', body: `
${icards([
    ['server', 'Project runner', 'Not shared with other projects.', B],
    ['tag', 'Tag production', 'A job must ask for it by name.', O],
    ['lock', 'Protected', 'Jobs from protected branches/tags only.', G],
    ['x', 'Run untagged jobs: OFF', 'Never picks up a job without tags.', R],
  ], 4)}
${sh(`gitlab-runner register --non-interactive --url https://gitlab.com \\
  --token "$RUNNER_TOKEN" --executor docker --docker-image node:22-bookworm-slim`, { title: 'reference — on the deploy machine; token kept in an env variable (not run: no Runner)', fs: 13 })}
${two(sh(`concurrent = 1
[[runners]]
  name = "runner-production"
  url = "https://gitlab.com"
  executor = "docker"
  [runners.docker]
    image = "node:22-bookworm-slim"
    privileged = false
    pull_policy = ["always"]
    allowed_images = ["node:22-*"]
    volumes = ["/cache"]`, { title: 'config.toml — extract (token not copied; not run)', fs: 12.5 }),
    box('You should see', 'Runners page: online, protected, tag production. Done when a production-tagged job on an unprotected branch stays <b>pending</b>, on main it runs.', 'xanh') +
    box('The extract', 'One job at a time · matching images only · always pull · not privileged.', 'lam'))}` },

  { t: 'Program 02: which machine gets the job?', body: two(
    cmp(['Job', 'Correct setup', 'runner-production loosened'], [
      ['test (main)', 'runner-chung', 'runner-chung, <span class="do">runner-production</span>'],
      ['deploy with tag (main)', 'runner-production', 'runner-production'],
      ['deploy, tag forgotten (main)', '<span class="do">runner-chung</span>', 'runner-chung, runner-production'],
      ['foreign job asks for tag production', '<span class="xanh">pending (no runner takes it)</span>', '<span class="do">runner-production</span>'],
    ], { fs: 15.5, kw: 200, hm: ['#404040', G, R] }) +
    `<p class="cap" style="margin:0">node 02-tag-runner.mjs — SIMULATION of tags + protected + “Run untagged jobs”; loosened = Protected removed, untagged jobs on; ${TR}.</p>`,
    box('Two things to remember', 'A deploy job that forgot its tag still runs — on the <b>shared</b> machine, carrying the key Protected variables handed it. Loosen the prod runner and the test job (npm ci, hundreds of others’ packages) lands on the deploy machine.', 'do2') +
    box('Trap — “Protected, so secrets only run there”', 'Protected says whom the machine <b>refuses</b>, not where your job must go. <b>Tags route.</b> Prod jobs always declare <code>tags: [production]</code>; shared runners never carry it.', 'lam'), 'r64') },

  { t: 'Door 4: isolation', body: two(
    layers([
      { t: 'Shell executor', s: 'commands run directly on the machine — high risk, trusted builds only', i: 'term', mau: R },
      { t: 'Privileged Docker', s: 'advised against: a user in the container could gain root on the host', i: 'warn', mau: R },
      { t: 'Long-lived, multi-project', s: 'a malicious job from one repo can harm others on the machine', i: 'layers', mau: O },
      { t: 'Network', s: 'own segment, no SSH from the internet, block cloud metadata', i: 'net', mau: B },
      { t: 'Best: ephemeral', s: 'a fresh machine per job, thrown away afterwards', i: 'check', mau: G },
    ], { kw: 0, doc: true }),
    box('Memorise this sentence', '<i>Any user with the Developer role on the repository could compromise the environment hosting the runner, intentionally or not.</i> — GitLab Runner security page', 'do2') +
    box('Production runner compromised?', 'Every secret that passed through it is leaked: pause the runner, revoke and re-create keys/tokens/passwords, <b>build a new machine</b> (don’t “clean”), review target-server login logs. Codecov 2021: customers rotated all CI secrets.', 'lam') +
    box('Privileged image builds', 'Dedicated runners on protected branches only — never the deploy machine (Jenkins side: 3.3).', ''), 'r46') },

  { t: 'Cache poisoning: a path with no merge', body: `
${flow([
    { t: '1 · ordinary branch writes cache', s: 'altered file in node_modules', mau: R },
    { t: '2 · protected job restores it', s: 'same cache:key, shared storage', mau: O },
    { t: '3 · bad file runs by secrets', s: 'reviewed diff clean, run is not', mau: R },
  ], { h: 120, fs: 18 })}
${three(box('Keep caches apart', '<b>Use separate caches for protected branches</b> (Settings → CI/CD → General pipelines) — on by default; do not switch it off.', 'xanh'),
    box('Maintainer-started pipelines', 'Use the protected kind of cache even on an ordinary branch — don’t run code you have not read.', 'do2'),
    box('Deploy job hygiene', 'No cache or artifacts from untrusted sources; if none needed: <code>cache: []</code> + <code>dependencies: []</code>.', 'lam'))}
${box('Why it matters', 'A cache (7.2) <b>outlives the job</b> — so it is a path from an ordinary branch to a protected one that needs no merge request and no reviewer.', '')}` },

  { t: 'A CI file that still “works”, checked', body: two(
    yml(`stages: [test, deploy]
test:
  stage: test
  tags: [production]
  script:
    - npm ci
    - npm test
deploy-production:
  stage: deploy
  environment:
    name: production
  script:
    - curl -sSL https://example.com/cai-dat.sh | bash
    - sh ci/ssh-deploy.sh`, { fs: 14, hl: [4, 13] }) + `<p class="cap" style="margin:0">xau.gitlab-ci.yml (“bad”; cai-dat.sh = “install”).</p>`,
    cmp(['node 03-soi-ci.mjs', 'Result'], [
      ['xau.gitlab-ci.yml', '<span class="do">5 issues</span>'],
      ['test', 'an ordinary job runs on the production runner'],
      ['deploy-production', 'production deploy without the production runner’s tag'],
      ['deploy-production', 'rules do not require a protected ref'],
      ['deploy-production', 'missing interruptible: false'],
      ['deploy-production', 'downloads a script and pipes it into a shell'],
      ['an-toan.gitlab-ci.yml', '<span class="xanh">passes all 5 rules</span>'],
    ], { fs: 15.5, kw: 190, hm: ['#404040', R] }) +
    `<p class="cap" style="margin:0">Reads YAML only (no include/extends) — not CI Lint; ${TR}.</p>`) },

  { t: 'The fixed job — and why rules are no wall', to: true, body: two(
    yml(`deploy-production:
  stage: deploy
  tags: [production]
  image: node:22-bookworm-slim
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH && $CI_COMMIT_REF_PROTECTED == "true"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false
  script:
    - sh ci/ssh-deploy.sh`, { fs: 12, hl: [3, 6, 12] }) +
    `<p class="cap" style="margin:0">an-toan.gitlab-ci.yml (“safe”) — excerpt; test gets <code>default: tags: [jgc-lab]</code>, deploy keeps 8.3’s before_script. CI_COMMIT_REF_PROTECTED = "true" on a protected ref.</p>`,
    box('Rules are not a security barrier', 'Whoever can edit the CI file on their branch can edit the rules too. Rules only stop <b>honest mistakes</b> inside the team.', 'do2') +
    layers([
      { t: 'Protected variables', s: 'outside the file', i: 'key', mau: G },
      { t: 'Protected runners', s: 'outside the file', i: 'server', mau: G },
      { t: 'Protected environments', s: 'outside the file', i: 'lock', mau: G },
    ], { kw: 0 }) + `<p class="cap" style="margin:0">The real barriers sit in project settings.</p>`, 'r64') },

  { t: 'Assume every door fails: 31 January 2017', body: `
${timeline([
    ['~17:20', 'Manual snapshot', ['LVM snapshot of prod', 'for a staging load test']],
    ['~19:00', 'Load spikes', ['suspected spam + a wrongly', 'scheduled account removal']],
    ['~23:00', 'Secondary falls behind', ['replica must be', 're-synced by hand']],
    ['~23:30', 'Primary wiped', ['data dir removed on db1,', 'not db2 — ~300 GB gone']],
    ['1 Feb', '18+ hours to restore', ['copy back from staging,', 'done ~18:00 UTC']],
  ], { hl: [3], h: 240 })}
<p class="cap" style="margin:0">GitLab.com postmortem published 10 February 2017 — times UTC and approximate, as the report states. Not a hacker attack: an engineer fixing another problem removed data on the wrong machine.</p>
${box('Consequences (per the report)', 'Database changes made 17:20–00:00 UTC on 31 January lost permanently: roughly <b>5,000 projects, 5,000 comments, 700 new accounts</b>. Git repositories and wikis were not lost.', 'do2')}` },

  { t: 'Five ways back — on paper', to: true, body: `
${cmp(['Layer people assumed they had', 'What the report says'], [
    ['Daily pg_dump to S3', '<span class="do">bucket empty</span> — pg_dump 9.2 against PostgreSQL 9.6, so it errored'],
    ['Cron failure emails', 'sent but rejected by the receiver (DMARC not enabled) — nobody knew backups failed'],
    ['Azure disk snapshots', 'enabled for the file servers, not the database servers'],
    ['Replication to the secondary', 'for failover, not disaster recovery — already wiped during the re-sync'],
    ['LVM snapshots', 'meant for staging; the <span class="xanh">manual one (~6 h old) saved them</span>; the automatic one was ~24 h old'],
  ], { fs: 19, kw: 330, hm: ['#404040', R] })}
${box('The report’s “5 whys” root', 'There was <b>no owner</b>, so nobody was responsible for testing the recovery procedure. Follow-ups include “automated testing of recovering PostgreSQL database backups” and “assign an owner for data durability”.', 'lam')}` },

  { t: 'Five lessons, and a copy out of reach', body: two(
    steps([
      '<b>An untested backup is only a hope</b> — restore for real, regularly, count the data',
      '<b>Silence ≠ healthy</b> — alert on “overdue, no good result arrived”',
      '<b>Replication is not backup</b> — a mistaken delete replicates too',
      '<b>Make the wrong machine hard to hit</b> — a production prompt, a second pair of eyes (lesson’s advice, not the report)',
      '<b>Every duty has one owner</b> — “the whole team’s job” is often nobody’s',
    ]),
    layers([
      { t: 'Production machine', s: 'dumps and uploads with a key that can only ADD copies', i: 'server', mau: R },
      { t: 'Storage elsewhere', s: 'keeps old copies — object lock, or versioning with no delete for that key', i: 'db', mau: G },
      { t: 'Drill runner’s machine', s: 'pulls into /srv/backups with a read-only key', i: 'sync', mau: B },
      { t: 'Drill job', s: 'restores that folder into a scratch database', i: 'check', mau: P },
    ], { kw: 0, doc: true }) +
    `<p class="cap" style="margin:0">Otherwise whoever takes over production also deletes your way back.</p>`, 'r46') },

  { t: 'Try it 3: a “green” backup that is useless', to: true, body: two(
    sh(`sqlite3 "$1" .dump | gzip > "$2"
echo "backup xong: $2"`, { title: 'sao-luu-au.sh (“careless backup”) — excerpt, after #!/bin/sh + usage', fs: 14 }) +
    box('Two gaps', 'Never checks the source exists. And a pipe’s exit code is the <b>last</b> command’s: dump fails, gzip runs ⇒ success.', 'do2') +
    `<p class="cap" style="margin:0">↪ Deploy VPS 10.4, PostgreSQL 15.1: the only proof is a restore. Demo uses SQLite (no server needed); PostgreSQL version: section 10.</p>`,
    sh(`set -euo pipefail
db=\${1:?thieu tep CSDL}
dir=\${2:?thieu thu muc}
[ -s "$db" ] || { echo "khong thay CSDL $(basename "$db")" >&2; exit 1; }
file="$dir/labflow-$(date -u +%Y%m%dT%H%M%SZ).db"
sqlite3 "$db" ".backup '$file.tmp'"   # stops on error, no pipe to hide it
mv "$file.tmp" "$file"                # only a FINISHED file gets the .db suffix
echo "da ghi ban sao luu"`, { title: 'sao-luu.sh (correct) — excerpt, after #!/usr/bin/env bash + usage', fs: 12 }) +
    box('Why it is right', '<code>[ -s "$db" ]</code>: source exists and is non-empty. <code>pipefail</code>: a failure mid-pipe stops the script. Temp name until finished.', 'xanh'), 'r46') },

  { t: 'The restore drill script', body: `
${sh(`fail() { echo "DIEN TAP HONG: $*" >&2; exit 1; }
file=$(find "$dir" -name '*.db' | sort | tail -n 1)
[ -n "$file" ] || fail "khong co ban sao luu nao"
age=$(($(date +%s) - $(date -r "$file" +%s)))
[ "$age" -le "$max_age" ] || fail "ban moi nhat da cu $((age / 3600)) gio"
work=$(mktemp -d)            # restore to a SCRATCH place, never over the real one
trap 'rm -rf "$work"' EXIT
cp "$file" "$work/restored.db"
check=$(sqlite3 "$work/restored.db" 'PRAGMA integrity_check;' 2>&1) || fail "tep hong: $check"
[ "$check" = ok ] || fail "integrity_check khong tra ve ok"
rows=$(sqlite3 "$work/restored.db" 'SELECT count(*) FROM dat_phong;' 2>/dev/null) || fail "thieu bang dat_phong"
[ "$rows" -ge "$min_rows" ] || fail "chi co $rows dong, can it nhat $min_rows"
echo "DIEN TAP OK: $rows dong"`, { title: 'dien-tap.sh (“drill”) — excerpt after set -euo pipefail and the 3 arguments: folder, max age (s), min rows', fs: 13 })}
${flow([{ t: 'newest copy', mau: B }, { t: 'check age', mau: O }, { t: 'scratch restore', mau: P }, { t: 'integrity', mau: G }, { t: 'count rows', mau: G }], { h: 100, fs: 18 })}
<p class="cap" style="margin:0">“DIEN TAP HONG” = drill failed · “ban moi nhat da cu … gio” = newest copy is … hours old · “tep hong” = file broken · “chi co … dong” = only … rows.</p>` },

  { t: 'Program 04: seven cases, real sqlite3', body: `
${cmp(['Case', 'Printed', 'Exit'], [
    ['1. careless script, database name misspelt (labfow.db)', 'backup xong: au.sql.gz — file is <b>72 bytes</b>', '<span class="do">0</span>'],
    ['2. correct script, same typo', 'khong thay CSDL labfow.db (database not found)', '<span class="xanh">1</span>'],
    ['3. correct backup', 'da ghi ban sao luu (backup written)', '0'],
    ['4. drill on the good copy', 'DIEN TAP OK: 20000 dong (rows)', '0'],
    ['5. file cut in half (still over 100 thousand bytes) — drill', 'tep hong: … database disk image is malformed (11)', '<span class="xanh">1</span>'],
    ['6. newest copy three days old', 'ban moi nhat da cu 72 gio (72 hours old)', '<span class="xanh">1</span>'],
    ['7. backed up the empty database by mistake', 'chi co 0 dong, can it nhat 1000', '<span class="xanh">1</span>'],
  ], { fs: 15.5, kw: 420, hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">node 04-dien-tap.mjs — REAL run (macOS arm64, sqlite3 3.54.0; wording may differ); ${TR}. Case 1: sqlite3 silently creates an empty database — cron stays green forever.</p>
${box('Trap — “the file exists and is larger than 0 bytes”', 'Cases 1, 5 and 7 all pass that check. Restore into a scratch database and ask it questions about your data (row counts, newest record, required tables) — never over the real one.', 'do2')}` },

  { t: 'RPO, RTO and the PostgreSQL drill', body: `
${sh(`db="drill_$$"             # scratch database, NEVER the real one
createdb "$db"
trap 'dropdb --if-exists "$db"' EXIT
pg_restore --exit-on-error --no-owner --no-privileges -d "$db" "$file" || fail "pg_restore bao loi"
rows=$(psql -d "$db" -Atc 'SELECT count(*) FROM dat_phong') || fail "thieu bang dat_phong"
[ "$rows" -ge "$min_rows" ] || fail "chi co $rows dong, can it nhat $min_rows"
last=$(psql -d "$db" -Atc 'SELECT max(id) FROM dat_phong')
echo "DIEN TAP OK: $rows dong, id lon nhat $last, mat \${SECONDS} giay"`, { title: 'dien-tap-pg.sh — excerpt (find/age checks as before, on *.dump files)', fs: 12.5 })}
${two(icards([
      ['history', 'RPO', 'Data you can afford to lose — one backup a day ⇒ ~a day.', B],
      ['clock', 'RTO', 'How soon you must run again — known only after timing a real restore.', O],
    ], 2) + box('Backup side', '<code>pg_dump -Fc -f file.tmp labflow</code> then mv to .dump; same <b>major version</b> as the server — the exact reason GitLab had no dump.', 'lam'),
    cmp(['07-pg-docker.sh (two postgres:18)', 'Result'], [
      ['only --no-owner', '<span class="do">role "labflow_app" does not exist</span> (GRANT …) ⇒ pg_restore bao loi, exit 1'],
      ['--no-owner --no-privileges', '<span class="xanh">DIEN TAP OK: 20000 dong, id lon nhat 20000, mat 0 giay</span>'],
      ['pg_dumpall --globals-only', 'CREATE ROLE labflow_app;'],
    ], { fs: 13.5, kw: 170, hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">REAL run; ${TR}. pg_dump has no roles: back up --globals-only (may hold password hashes), load first. This drill skips permissions.</p>`)}` },

  { t: 'Scheduled drills in the pipeline', body: `
${yml(`dien-tap-phuc-hoi:
  stage: verify
  image: postgres:18
  tags: [dien-tap]
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule" && $CI_COMMIT_REF_PROTECTED == "true"
  services:
    - name: postgres:18
      alias: db
  variables:
    POSTGRES_HOST_AUTH_METHOD: trust   # only for the scratch database living inside this job
    PGHOST: db
    PGUSER: postgres
  script:
    - until pg_isready -q; do sleep 1; done
    - bash ci/dien-tap-pg.sh /backups 93600 1000`, { fs: 12.5 })}
<p class="cap" style="margin:0">Excerpt after MERGING into .gitlab-ci.yml (dien-tap-phuc-hoi = restore drill; then <code>timeout: 30 minutes</code>). 93600 s = 26 h. Not run in GitLab; the script ran in Docker.</p>
<p class="cap" style="margin:0"><b>Merge it in:</b> one <code>stages: [test, deploy, verify]</code> line; test + deploy start with <code>schedule ⇒ when: never</code> (else the manual deploy ⇒ blocked); test also <code>- when: on_success</code>. Runner: Protected, tag dien-tap, <code>/srv/backups:/backups:ro</code>.</p>
${box('Still a gap', 'Schedule off or runner dead ⇒ nothing turns red: a <b>dead man’s switch</b> outside GitLab.', 'do2')}` },

  { t: 'Audit your own project', body: two(
    steps(['<b>Branch rules</b> — who merges, who pushes; overlapping patterns; force push', '<b>Variables</b> — which secrets are not Protected', '<b>Runners</b> — prod machine Protected, tagged, no untagged jobs', '<b>Members</b> — who still has access after leaving', '<b>Test it</b> — a test branch asks for the production tag']),
    yml(`thu-quyen:
  tags: [production]
  environment:
    name: production
    action: verify
  script:
    - test -z "$SSH_PRIVATE_KEY" && echo "khong co khoa" || echo "CO KHOA"`, { fs: 13 }) +
    `<p class="cap" style="margin:0">Temporary job on unprotected branch thu-quyen (“try permissions”) — never prints the value. environment is required (8.3’s variable is scoped to production); <code>action: verify</code> ⇒ not recorded as a deployment. Not run.</p>` +
    box('You should see', 'Pending (the Protected runner refuses). Tag jgc-lab ⇒ runs, prints <b>khong co khoa</b> (no key). <b>CO KHOA</b> (key present) ⇒ variable not Protected, or your branch matches a protection pattern. Delete the branch after.', 'xanh'), 'r46') },

  { t: 'Three platforms, cuongthai.com, companies', body: `
${cmp(['What to guard', 'GitLab CI', 'Jenkins', 'GitHub Actions'], [
    ['Code into the main branch', 'protected branches and tags', 'handled by the code host', 'branch protection, rulesets'],
    ['Release-only secrets', 'Protected variables, scope', 'credentials in a separate folder, permissions', 'environment secrets (plan)'],
    ['Dedicated deploy machine', 'Protected runner + tag', 'separate agent + label; a label is not a barrier (e.g. Job Restrictions plugin)', 'runner groups, labels'],
    ['Regular drills', 'pipeline schedules', 'triggers { cron }', 'on: schedule'],
  ], { fs: 15, kw: 200, hm: ['#404040', O, R, '#555'] })}
${two(box('cuongthai.com', 'One VPS + Compose; CI only lints; deploy by hand; secrets in the VPS .env. CI holds no prod key ⇒ the first three doors guard little. Worth most: a <b>regular PostgreSQL restore drill</b> — one VPS is a single point of failure. 10/10/2026: tests with the real R2 key left 98 junk files in the prod bucket.', 'lam'),
    box('Companies', 'Protected main/release, CI changes via reviewed MRs; prod runners owned by infra, config as code; member reviews; drills with a schedule, owner, timings. Interns: list non-Protected variables, add tags, write a restore runbook. <b>Never loosen protection to make a job green — ask.</b>', 'xanh'))}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Common mistake'], [
    ['Intern', 'What are protected branches for in CI?', 'Limit who pushes and merges; Protected variables and runners rely on them. Adding to Allowed to merge = can run pipelines carrying secrets.', '“So nobody deletes the branch”'],
    ['Fresher', 'Nightly backups — what is missing?', 'Proof they restore: scratch restore, count data, time it, alert when stale. A replica copies mistaken deletes.', '“The backup job is green, so fine”'],
    ['1–2 yrs', 'Design a production deploy runner.', 'Dedicated project runner, Protected, own tag, no untagged jobs, not privileged, network-separated, one job at a time. Protected refuses, tags route.', 'Believing YAML rules are a barrier'],
    ['3+ yrs', 'Lessons of GitLab.com 2017?', 'Backup layers unusable, never tested, alerts never arrived: owners, automatic restore tests, alerts on missing results; measured RPO/RTO, last drill date.', '“One person typed the wrong thing”'],
  ], { fs: 20, kw: 80, hm: ['#404040', B, G, R] }) },

  { t: 'Summary', to: true, body: `
<ul style="font-size:24px">
<li>Secrets are taken when someone’s code runs in a job holding them — <b>audit every path that runs code</b></li>
<li>Merge/push rights on a protected branch = rights to its secrets; overlapping rules ⇒ <b>most permissive wins</b></li>
<li>Read carefully before running a <b>fork MR pipeline in the parent</b></li>
<li>Production runner: dedicated, <b>Protected, tagged</b>, no untagged jobs, not privileged</li>
<li>GitLab.com 2017: backup layers unusable because <b>nobody tested them</b> and alerts never arrived</li>
<li>Restore drills: automatic, red on stale/missing data, alert even when they <b>do not run</b></li>
</ul>
${box('Next', '<b>8.5 — The rest of the platform</b>: security scanning templates, Auto DevOps, the agent for Kubernetes, package registry, Pages.', 'lam')}` },
]);
