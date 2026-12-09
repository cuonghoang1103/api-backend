/**
 * jgc-07-5 — Jenkins & GitLab CI · Chapter 7 · Lesson 7.5 "Service containers, scheduled pipelines, pipeline triggers and the API,
 * retry/timeout/interruptible" (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s07-gitlab-ci-in-depth.mjs
 * › jgc-7-5-services-lich. YAML / SQL / bash chép nguyên (cú pháp ${…} thật của shell viết \${…}). Output (01-dich-vu, 02-cong-mo,
 * 03-cho-db, 04-lich, 05-nguon, 06-huy, 07-retry, 08-trigger) in TIẾNG VIỆT ⇒ vẽ lại bảng tiếng Anh đúng từng dòng/số, ghi
 * "Vietnamese output translated". Lệnh lên GitLab/Docker bài ghi "Not run" ⇒ terminal "reference", kết quả theo câu "you should see".
 */
import { lamDeck, yml, sql, sh, two, box, c, icards, cmp, layers, flow, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-07-5', code: 'JGC 7.5', title: 'Service containers, scheduled pipelines, pipeline triggers and the API, retry/timeout/interruptible', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const red = (t) => `<span class="do">${t}</span>`, grn = (t) => `<span class="xanh">${t}</span>`;
const stp = (items, fs = 22) => `<div class="steps">${items.map((t, i) => `<div style="font-size:${fs}px"><span class="n">${i + 1}</span><span>${t}</span></div>`).join('')}</div>`;

/* Lịch phòng A1: 7–9 và 9–11 nhận, 8–10 bị chặn (EXCLUDE … int4range … &&). */
const lichFig = () => {
  const W = 430, H = 220, x = (h) => 30 + (h - 6) * 62;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  for (let h = 6; h <= 12; h++) s += `<line x1="${x(h)}" y1="20" x2="${x(h)}" y2="186" stroke="#ddd"/><text x="${x(h)}" y="206" text-anchor="middle" font-size="14" fill="#777">${h}h</text>`;
  const bar = (a, b, y, m, t, dash) => `<rect x="${x(a)}" y="${y}" width="${x(b) - x(a)}" height="38" rx="8" fill="${hx(m)}22" stroke="${m}" stroke-width="2.4"${dash ? ' stroke-dasharray="6 4"' : ''}/>` +
    `<text x="${(x(a) + x(b)) / 2}" y="${y + 25}" text-anchor="middle" font-size="15" font-weight="700" fill="${m}">${t}</text>`;
  s += `<text x="4" y="16" font-size="14" font-weight="700" fill="#333">room A1</text>`;
  s += bar(7, 9, 34, G, '7–9 ✓') + bar(9, 11, 34, G, '9–11 ✓') + `<text x="${x(11) + 8}" y="58" font-size="14" fill="${G}" font-weight="700">accepted</text>`;
  s += bar(8, 10, 100, R, '8–10 ✗ refused', true);
  s += `<text x="${x(8)}" y="168" font-size="14" fill="${R}">same room (=) AND hours overlap (&amp;&amp;)</text>`;
  return s + '</svg>';
};

/* flow() của khuôn vẽ hộp cao cố định 96px — bản thấp hơn cho slide chật (hộp cao h - 8). */
function flowH(items, { w = 1110, h = 70, fs = 17 } = {}) {
  const n = items.length, gap = 46, bw = (w - gap * (n - 1)) / n, bh = h - 8;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="mtH" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || '#336791');
    s += `<rect x="${x + 2}" y="4" width="${bw - 4}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="${h / 2 - 2}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${m}">${it.t}</text>`;
    if (it.s) s += `<text x="${x + bw / 2}" y="${h / 2 + 18}" text-anchor="middle" font-size="${fs - 4}" fill="#555">${it.s}</text>`;
    if (i < n - 1) s += `<line x1="${x + bw + 2}" y1="${h / 2}" x2="${x + bw + gap - 4}" y2="${h / 2}" stroke="#b85a2b" stroke-width="3" marker-end="url(#mtH)"/>`;
  });
  return s + '</svg>';
}

/* Thanh xác suất đỏ theo số lần retry. */
const xacSuat = () => {
  const W = 470, H = 170, rows = [['retry 0', 20], ['retry 1', 4], ['retry 2', 0.8]];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([t, v], i) => {
    const y = 14 + i * 50, w = v * 16;
    s += `<text x="70" y="${y + 24}" text-anchor="end" font-size="16" font-weight="700" fill="#333">${t}</text>`;
    s += `<rect x="82" y="${y + 4}" width="${Math.max(4, w)}" height="30" rx="5" fill="${R}"/><text x="${90 + Math.max(4, w)}" y="${y + 25}" font-size="16" font-weight="700" fill="${R}">${v.toFixed(1)}%</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 7 — GitLab CI in depth', bai: '7.5' }, [
  { cover: true, t: 'Services, schedules, triggers,<br>retry, timeout, interruptible', sub: 'A good pipeline builds its own test database, runs on a clock,<br>takes orders from other systems — and knows when to stop.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Give a job a <b>temporary PostgreSQL</b>; <b>schedule</b> a pipeline; let another system <b>start</b> one</li>
<li>Decide when to <b>cancel</b> or <b>retry</b> a job</li>
<li>Write a CI file with integration tests, a nightly job and a cancel rule that <b>never cuts a deploy</b></li>
</ul>
${two(box('First week of an internship', 'Monday: “where is the nightly test report? Nothing for three days.” Nothing is red — the nightly pipeline <b>never ran</b>. The person who created the schedule has left the project.', 'do2'),
    box('↪ GitHub Actions 13.3, 1.3, 7.2', 'Service containers need a readiness check or tests turn flaky; a schedule is not accurate to the second; cancelling the older run suits tests, not deploys. Here only what GitLab does differently.', 'lam'))}
${icards([
    ['db', 'services:', 'a fridge rented for one shift', B],
    ['clock', 'schedule', 'the alarm clock for the night shift', O],
    ['phone', 'trigger token', 'a private phone number', P],
    ['x', 'timeout · retry · interruptible', 'closing time · cook again · may abandon', R],
  ], 4)}` },

  { t: 'Who starts a pipeline: CI_PIPELINE_SOURCE', body: two(
    layers([
      { t: '1 · push / MR', s: 'someone changes code (6.4)', i: 'git', mau: B },
      { t: '2 · schedule', s: 'GitLab’s clock — source is schedule', i: 'clock', mau: O },
      { t: '3 · trigger / API', s: 'another system calls — source is trigger or api', i: 'phone', mau: P },
      { t: '4 · pipeline', s: 'workflow:rules and rules read CI_PIPELINE_SOURCE, decide which jobs exist', i: 'pipe', mau: G },
      { t: '5 · job on a runner', s: 'may have services, has a time limit, can be cancelled or retried', i: 'server', mau: '#777' },
    ], { kw: 200 }),
    box('A kitchen rented per shift', 'Each job is a cooking shift. A service container is a fridge rented for the shift and returned afterwards. A schedule is the alarm clock. A trigger token is a private phone number: whoever knows it can order. timeout is closing time, retry is cooking again after a power cut, interruptible marks a dish you may abandon when the customer changes the order.', 'lam') +
    box('Remember this variable', '<code>CI_PIPELINE_SOURCE</code> is set by GitLab and says what created the pipeline — the whole lesson leans on it.', 'xanh'), 'r64') },

  { t: 'The CI file (1/2): workflow, default, test', body: `
${two(yml(`workflow:
  auto_cancel:
    on_new_commit: conservative
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - if: $CI_PIPELINE_SOURCE == "trigger"
    - if: $CI_COMMIT_BRANCH && $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH`, { fs: 14, hl: [2, 3, 6, 7] }),
    yml(`stages: [test, deploy]

default:
  image: node:22
  tags: [jgc-lab]
  interruptible: true

test:
  stage: test
  timeout: 10 minutes
  retry:
    max: 2
    when: [runner_system_failure, api_failure]
  script:
    - ./ci/test.sh`, { fs: 14, hl: [6, 10, 11, 12, 13] }))}
<p class="cap" style="margin:0">jgc-lab/b75/labflow.gitlab-ci.yml (rename to .gitlab-ci.yml on GitLab) — lines 1–27; drops the tag rule from 6.4 to stay short.</p>
${icards([
    ['x', 'auto_cancel', 'How an old pipeline is cancelled on a new commit — later in this lesson.', R],
    ['clock', 'schedule + trigger', 'Allowed by workflow:rules <b>before</b> the duplicate-pipeline guard.', O],
    ['sync', 'timeout · retry', 'test gives up after 10 minutes; reruns only on infrastructure failures.', B],
  ], 3)}` },

  { t: 'The CI file (2/2): database, night, deploy', body: two(
    yml(`test-tich-hop:
  stage: test
  image: postgres:17-alpine
  services:
    - name: postgres:17-alpine
      alias: db
  variables:
    POSTGRES_USER: labflow
    POSTGRES_DB: labflow_test
    POSTGRES_HOST_AUTH_METHOD: trust
    DATABASE_URL: postgresql://labflow@db:5432/labflow_test
  timeout: 10 minutes
  script:
    - ./ci/cho-db.sh 30
    - psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f ci/tich-hop.sql`, { fs: 13, hl: [4, 5, 6] }) + `<p class="cap" style="margin:0">tich-hop = integration; cho-db = wait for the database.</p>`,
    yml(`smoke-dem:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  interruptible: false
  resource_group: staging
  timeout: 15 minutes
  rules:
    - if: $CI_PIPELINE_SOURCE != "schedule" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - echo "deploy thu $CI_COMMIT_SHORT_SHA"`, { fs: 13, hl: [4, 10, 11, 14] }).replace('style="font-size:13px', 'style="white-space:pre-wrap;font-size:13px') + `<p class="cap" style="margin:0">smoke-dem = night smoke (schedule only); deploy-thu = trial deploy — never at night, never cut, one at a time.</p>`) },

  { t: 'services: a private PostgreSQL for each job', body: two(
    layers([
      { t: '1 · service created', s: 'postgres:17-alpine, extra host name db', i: 'db', mau: B },
      { t: '2 · port check', s: 'TCP to the port the image EXPOSEs', i: 'plug', mau: O },
      { t: '3 · job container', s: 'script talks to db:5432 on the internal network', i: 'term', mau: G },
      { t: '4 · clean-up', s: 'services stop, pass or fail; data is gone', i: 'trash', mau: '#777' },
    ], { kw: 0, doc: true }) +
    `<ul style="font-size:17px;gap:2px">
<li><b>No <code>ports:</code></b> — host name, not localhost</li>
<li>Name: drop after <code>:</code>; <code>/</code> → <code>__</code> and <code>-</code>; <code>alias</code> adds one</li>
<li><b>Shell executor: no services</b> (docker, kubernetes: yes)</li>
</ul>`,
    cmp(['01-dich-vu.mjs · service', 'host names'], [
      ['test-tich-hop · postgres:17-alpine', '<b>postgres, db</b>'],
      ['postgres:17-alpine', 'postgres'],
      ['nhom/postgres-gis:17', 'nhom__postgres-gis, nhom-postgres-gis'],
      ['redis:7-alpine + alias cache', 'redis, cache'],
    ], { fs: 16.5, kw: 250, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">SIMULATION of the naming rule only (no container, no pull, no registry port/digest). Also printed: YAML variables reaching the service = POSTGRES_USER, POSTGRES_DB, POSTGRES_HOST_AUTH_METHOD, DATABASE_URL. ${TR}.</p>` +
    box('Which variables reach the service', '<code>variables:</code> in YAML (global or job) — <b>yes</b>: POSTGRES_USER and POSTGRES_DB create the user and database. Settings → CI/CD → Variables — <b>no</b>: copy through YAML, e.g. <code>POSTGRES_PASSWORD: $MAT_KHAU_TEST</code>.', 'lam'), 'r46') },

  { t: '“Port open” is not “database ready”', body: two(
    cmp(['02-cong-mo.mjs', 'result'], [
      ['TCP port check', grn('open')],
      ['test runs at once', red('dang khoi dong') + ' (= starting)'],
      ['waiting properly', 'san sang (= ready) at query <b>4</b>'],
    ], { fs: 17, kw: 190, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">A fake server, NOT PostgreSQL: port open at once, ready after 1.5 s. One run, macOS arm64, Node 26.8.1. ${TR}.</p>` +
    box('The runner checks the TCP port only', 'It waits up to <code>wait_for_services_timeout</code> (default <b>30</b> s); on failure the log warns <i>Service … probably didn’t start properly</i> — do not rely on it to stop your tests. The fix: the job asks until the database answers, with a limit.', 'do2'),
    sh(`#!/bin/sh
# Usage: ci/cho-db.sh [attempts]. Needs DATABASE_URL.
set -eu
: "\${DATABASE_URL:?thiếu DATABASE_URL}"
han="\${1:-30}"
lan=1
until pg_isready -d "$DATABASE_URL" -q; do
  if [ "$lan" -ge "$han" ]; then
    echo "CSDL chưa sẵn sàng sau $han lần thử" >&2
    exit 1
  fi
  lan=$((lan + 1))
  sleep 1
done
echo "CSDL sẵn sàng ở lần thử thứ $lan"`, { title: 'cho-db.sh — pg_isready exits 0 when the server accepts connections', fs: 13 }) +
    cmp(['03-cho-db.mjs', 'output', 'exit'], [
      ['DB up after a while', 'DB ready at attempt 4', grn('0')],
      ['DB never up (limit 3)', 'DB not ready after 3 attempts', red('1')],
    ], { fs: 16, kw: 190, km: '#404040', hm: ['#404040', G, B] }) +
    `<p class="cap" style="margin:0">Runs that very file with a fake pg_isready first on PATH — no PostgreSQL needed. ${TR}.</p>`) },

  { t: 'What only a real database can test', body: two(
    sql(`CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE lich (
  id    serial PRIMARY KEY,
  phong text NOT NULL,
  tu    int  NOT NULL,
  den   int  NOT NULL CHECK (den > tu),
  EXCLUDE USING gist (phong WITH =, int4range(tu, den) WITH &&)
);
INSERT INTO lich (phong, tu, den) VALUES ('A1', 7, 9), ('A1', 9, 11);
DO $$
BEGIN
  INSERT INTO lich (phong, tu, den) VALUES ('A1', 8, 10);
  RAISE EXCEPTION 'CSDL đã cho đặt trùng';
EXCEPTION WHEN exclusion_violation THEN
  RAISE NOTICE 'OK: CSDL chặn lịch trùng';
END
$$;`, { fs: 13.5, hl: [7] }) + `<p class="cap" style="margin:0">tich-hop.sql, blank and comment lines dropped (the INSERT is “back to back: must be accepted”, the DO block “overlapping: must refuse”) — phong = room, tu = start hour, den = end hour.</p>`,
    box('Why', 'trungLich refuses overlaps in code — two requests arriving together can both see “nobody booked it”. <b>EXCLUDE</b> blocks it in the database.', 'lam') +
    lichFig() + `<p class="cap" style="margin:0">Illustration — <code>int4range(7, 9)</code> includes 7, excludes 9. <code>USING gist</code> understands “overlaps”; <code>btree_gist</code> adds <code>=</code> on phong. DO block: refused ⇒ prints OK (pass); accepted ⇒ RAISE EXCEPTION, psql fails.</p>`, 'r64') },

  { t: 'Try it on your machine first', body: `
${sh(`docker run -d --rm --name lf-db -e POSTGRES_USER=labflow -e POSTGRES_DB=labflow_test \\
  -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine
until docker exec lf-db pg_isready -h 127.0.0.1 -U labflow -d labflow_test; do sleep 1; done
docker cp tich-hop.sql lf-db:/tmp/tich-hop.sql
docker exec lf-db psql -U labflow -d labflow_test -v ON_ERROR_STOP=1 -f /tmp/tich-hop.sql
docker stop lf-db`, { title: 'reference — copy cho-db.sh and tich-hop.sql into labflow/ci/ first; not run (no Docker/PostgreSQL on the authoring machine)', fs: 13.5 })}
${two(box('You should see', 'The loop ends once the database accepts connections; psql creates the table, inserts two back-to-back bookings, prints a <b>NOTICE starting with “OK”</b>, exits 0. Without the EXCLUDE line (and its comma) psql must <b>fail</b>.', 'xanh') +
    box('Trap — sleep 10 instead of the loop', 'Fast machine: wasted time; busy one: still too short ⇒ random failures. Several ports? <code>HEALTHCHECK_TCP_PORT</code>.', 'do2'),
    box('POSTGRES_HOST_AUTH_METHOD: trust', 'No password — only because the database is empty, lives minutes, belongs to one job. <b>Never</b> on a real database; never point a test DATABASE_URL at one (cuongthai.com 10/10/2026: real storage keys in tests left junk in production).', 'do2') +
    box('Debugging a service', '<code>CI_DEBUG_SERVICES: "true"</code> briefly — it can reveal even masked variables. Services reaching each other: <code>FF_NETWORK_PER_BUILD</code>.', 'lam'))}` },

  { t: 'Pipeline schedules: the cron lives in GitLab', body: `
${two(box('Not in YAML', 'Build → <b>Pipeline schedules</b> → New schedule: description, cron pattern, time zone, target branch or tag, variables, the activate box. API time zone field: <code>cron_timezone</code>, default UTC.', 'lam'),
    box('cron: five fields', 'minute · hour · day of month · month · weekday. <code style="white-space:nowrap">0 2 * * *</code> = 02:00 every day.', ''))}
${cmp(['Remember', 'Consequence'], [
    ['The pipeline runs with the <b>schedule owner’s</b> permissions', 'Owner blocked or removed ⇒ the schedule can become <b>Inactive</b>. A Maintainer or Owner uses “Take ownership”.'],
    ['On a protected branch: merge permission on that branch', 'Only Maintainers merge into main ⇒ an intern with Developer cannot schedule it.'],
    ['GitLab’s scheduler has its own tick (GitLab.com: <code>*/5 * * * *</code>)', 'Cannot run more often; the real time may be later than the minute you wrote.'],
    ['GitLab.com Free: ≤ <b>10</b> schedules per project, <b>24</b> pipelines/day per schedule', 'A denser schedule is slowed down. Paid and self-managed limits differ.'],
    ['The ▶ button runs a schedule now, at most once a minute', 'Uses <b>your</b> permissions — green by hand does not prove green on the clock.'],
  ], { fs: 17, kw: 470, km: '#404040', hm: ['#404040', O] })}` },

  { t: 'Program 04: time zones and the tick', body: `
${two(yml(`# Three trial schedules for LabFlow
- { ten: smoke đêm, cron: '0 2 * * *', mui: 7 }
- { ten: kiểm đầu giờ làm, cron: '7 8 * * 1-5', mui: 7 }
- { ten: kiểm liên tục, cron: '*/30 * * * *', mui: 7 }`, { fs: 14 }) +
    `<p class="cap" style="margin:0">lich.yml — mui = hour offset from UTC; feeds the simulation only, GitLab never reads it.</p>`,
    box('Three things to see', '02:00 in Vietnam is <b>19:00 UTC the previous day</b>; minute 07 waits for the <b>minute-10 tick</b>; a 30-minute schedule <b>exceeds the Free ceiling</b>.', 'lam'), 'r64')}
${cmp(['schedule', 'first run: local = UTC', 'scheduler picks it up', 'per day'], [
    ['night smoke · <code>0 2 * * *</code>', 'Mon 02:00 = <b>Sun 19:00</b>', 'Mon 02:00', '1'],
    ['workday check · <code>7 8 * * 1-5</code>', 'Mon 08:07 = Mon 01:07', red('Mon 08:10'), '1'],
    ['continuous · <code>*/30 * * * *</code>', 'Mon 00:00 = Sun 17:00', 'Mon 00:00', red('48 &gt; Free ceiling 24')],
  ], { fs: 18, kw: 330, km: '#404040', hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">node 04-lich.mjs — SIMULATION: time zone +7, scheduler tick */5, Free ceiling 24; assumes pick-up at the first tick (a real queue can add delay). ${TR} (T2 = Mon, CN = Sun; smoke đêm = night smoke).</p>` },

  { t: 'Which jobs run on schedule — and the trap', body: two(
    cmp(['05-nguon.mjs · source', 'jobs in the pipeline'], [
      ['push main', 'test, test-tich-hop, <b>deploy-thu</b>'],
      ['schedule, main', 'test, test-tich-hop, <b>smoke-dem</b>'],
      ['trigger token', 'test, test-tich-hop, <b>deploy-thu</b>'],
      ['schedule + open MR', 'test, test-tich-hop, smoke-dem'],
      ['<i>B:</i> schedule, main', 'test, test-tich-hop, smoke-dem'],
      ['<i>B:</i> schedule + open MR', red('(no pipeline)')],
    ], { fs: 17, kw: 210, km: '#404040', hm: ['#404040', G] }) +
    `<p class="cap" style="margin:0"><i>B</i> = after deleting the line allowing “schedule” from workflow:rules. SIMULATION — knows only ==, !=, &amp;&amp;; ignores rules:changes. ${TR}.</p>`,
    box('A real trap', 'The “no branch pipeline while the branch has an open MR” rule (6.4) also <b>swallows the scheduled pipeline</b> unless the line allowing schedule comes before it. No pipeline ⇒ nothing turns red.', 'do2') +
    box('Several schedules, different jobs', 'Give each a variable and test it in rules. A schedule variable is a pipeline variable: the minimum-role setting (7.4) may block it — read GitLab’s error before widening permissions.', 'lam') +
    box('A schedule that does not run is silent', 'GitLab.com, 31/01/2017: several backup mechanisms were not working the way people thought. Alert on “time passed and <b>no green result</b>”, and check schedules are still Active.', ''), 'r46') },

  { t: 'Trigger tokens and the API', body: `
${cmp(['Key', 'Calls', 'CI_PIPELINE_SOURCE', 'Notes'], [
    ['Trigger token', '<code>POST /projects/:id/trigger/pipeline</code>', '<code>trigger</code>', 'Settings → CI/CD → Pipeline trigger tokens (Maintainer/Owner); permissions of the user tied to it; Revoke'],
    ['CI_JOB_TOKEN', 'the same path, called from a job', '<code>pipeline</code>', 'A running job’s temporary token; the target must allowlist the caller'],
    ['Access token (api)', '<code>POST /projects/:id/pipeline</code>', '<code>api</code>', 'Far wider power; project access tokens on GitLab.com need a paid tier'],
  ], { fs: 17, kw: 170, km: '#404040', hm: ['#404040', B, P, O] })}
${flowH([
    { t: 'another system', s: 'illustration: e.g. a front-end release', mau: P },
    { t: 'POST with a token', s: 'Pipelines / trigger API', mau: O },
    { t: 'pipeline created', s: 'CI_PIPELINE_SOURCE = trigger', mau: G },
  ], { h: 76, fs: 18 })}
${two(box('Webhook-only systems', 'No form fields ⇒ the token goes in the URL: <code style="word-break:break-all">/api/v4/projects/&lt;id&gt;/ref/&lt;branch&gt;/trigger/pipeline?token=…</code>; the body is in the file <code>TRIGGER_PAYLOAD</code> points to.', 'lam'),
    box('The simpler path', 'From inside a CI file, the <code>trigger:</code> keyword of 7.1 is simpler.', ''))}` },

  { t: 'Calling is not finishing: goi-pipeline.sh', body: `
${sh(`set -euo pipefail
: "\${GITLAB_URL:?}" "\${PROJECT_ID:?}" "\${TRIGGER_TOKEN:?}" "\${READ_TOKEN:?}"
nhanh="\${1:-main}"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"
tao="$(printf '%s' "$TRIGGER_TOKEN" | curl -sS --fail-with-body --max-time 20 \\
  --form "token=<-" --form "ref=$nhanh" "$api/trigger/pipeline")"
id="$(jq -er .id <<<"$tao")"
echo "đã tạo pipeline $id trên $nhanh"`, { title: 'excerpt of goi-pipeline.sh (1/2) — shebang and comments dropped; usage: ./goi-pipeline.sh [branch]', fs: 12.5 })}
${sh(`for _ in $(seq 1 "\${SO_LAN:-60}"); do
  tt="$(printf 'PRIVATE-TOKEN: %s\\n' "$READ_TOKEN" |
    curl -sS --fail-with-body --max-time 20 --header @- "$api/pipelines/$id" | jq -er .status)"
  echo "trạng thái: $tt"
  case "$tt" in
    success) exit 0 ;;
    failed | canceled | skipped) exit 1 ;;
    manual) exit 2 ;;
  esac
  sleep "\${NHIP:-10}"
done
echo "hết giờ chờ, pipeline vẫn chưa xong" >&2
exit 3`, { title: 'excerpt of goi-pipeline.sh (2/2) — poll the status, with a deadline', fs: 12.5 })}
<p class="cap" style="margin:0">The reply only says the pipeline was <b>created</b> ⇒ ask for the status until there is a result, with a deadline. <code>--form "token=&lt;-"</code> and <code>--header @-</code> read from stdin: the token never appears on the command line that ps can see.</p>` },

  { t: 'Program 08: four calls against a fake GitLab', body: `
${cmp(['case', 'printed after “created pipeline 1001 on main”', 'exit'], [
    ['green', 'status: pending → running → success', grn('0')],
    ['red', 'status: running → failed', red('1')],
    ['too long (SO_LAN=2)', 'status: running → running → “timed out, pipeline still not finished”', red('3')],
    ['wrong token', 'server: POST trigger, token wrong · <code>curl: (22) The requested URL returned error: 404</code>', red('22')],
  ], { fs: 17.5, kw: 200, km: '#404040', hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">node 08-trigger.mjs — curl and jq REALLY run; the GitLab on 127.0.0.1:20401 is FAKE (paths and a few statuses only, no permissions or rate limits). ${TR}.</p>
${flowH([
    { t: 'POST trigger', s: '201 · id 1001', mau: B },
    { t: 'GET status', s: 'every NHIP seconds', mau: O },
    { t: 'success / failed / manual', s: 'exit 0 / 1 / 2', mau: G },
    { t: 'deadline', s: 'SO_LAN tries ⇒ exit 3', mau: R },
  ], { h: 80, fs: 18 })}
<p class="cap" style="margin:0">Illustration of the script’s loop.</p>
${box('404 does not prove “wrong project id”', 'Real GitLab can also answer 404 when you use the wrong <i>kind</i> of token.', 'do2')}` },

  { t: 'Passing variables, and the attacker’s view', body: two(
    sh(`printf '%s' "$TRIGGER_TOKEN" | curl -sS --fail-with-body --max-time 20 \\
  --form "token=<-" --form "ref=main" \\
  --form "variables[SMOKE_TARGET]=staging" \\
  "$GITLAB_URL/api/v4/projects/$PROJECT_ID/trigger/pipeline"`, { title: 'reference — not run', fs: 13 }) +
    yml(`smoke-theo-yeu-cau:
  stage: test
  rules:
    - if: $CI_PIPELINE_SOURCE == "trigger" && $SMOKE_TARGET == "staging"
  script:
    - echo "smoke test target = $SMOKE_TARGET"`, { fs: 13 }) +
    `<p class="cap" style="margin:0">Illustration job, not in the lesson’s CI file (theo yêu cầu = on request). No variable or another value ⇒ the job is not in the pipeline.</p>` +
    box('A pipeline variable', 'Overrides YAML and project variables; the minimum-role setting (7.4) may block it. Untrusted values: <code>--form-string</code>. No secrets this way.', 'lam'),
    box('Docs: a leaked trigger token', 'could force an <b>unscheduled deployment</b> or try to get CI/CD variables. Here, triggering main runs <b>deploy-thu</b>.', 'do2') +
    `<ul style="font-size:17.5px;gap:3px">
<li>Keep it in a <b>masked variable</b>; never in chat</li>
<li><b>One token per calling system</b> — revocable alone</li>
<li>Never in web or app front-end code</li>
</ul>` +
    box('URL or form?', 'Your script: a form field. A webhook: the exception — treat the URL as a secret, own token, Revoke on suspicion.', ''), 'r64') },

  { t: 'timeout and retry', body: two(
    layers([
      { t: 'Runner', s: '“Maximum job timeout” — a hard ceiling no job can pass', i: 'server', mau: R },
      { t: 'Job', s: '<code>timeout: 10 minutes</code> — may exceed the project value, not the runner’s', i: 'clock', mau: B },
      { t: 'Project', s: 'Settings → CI/CD → General pipelines → Timeout, 60 min default', i: 'gear', mau: '#777' },
    ], { kw: 0, doc: true }) +
    `<p class="cap" style="margin:0">A hung job holds the runner until the limit: set the real duration + a margin.</p>` +
    box('Trap — retry: 2 for everything', 'Also reruns <code>script_failure</code>: a real bug costs 3× the time, a random bug hides; worse for deploys that cannot run twice.', 'do2'),
    cmp(['07-retry.mjs · failure', 'runs at most'], [
      ['runner_system_failure', '3'],
      ['api_failure', '3'],
      ['script_failure', red('1')],
    ], { fs: 17, kw: 260, km: '#404040', hm: ['#404040', B] }) +
    `<p class="cap" style="margin:0">Then: ASSUMED a test fails randomly 1 in 5, runs independent — job red with probability:</p>` +
    xacSuat() +
    `<p class="cap" style="margin:0">SIMULATION; 0.2³ = 0.008 — the flaky test nearly vanishes from view while the fault remains. ${TR}. Also <code>retry:exit_codes</code>; newer types such as runner_interrupted (19.1) — check your server version.</p>`, 'r46') },

  { t: 'Cancelling the old pipeline on a new commit', body: `
${two(stp(['<b>Project setting</b> “Auto-cancel redundant pipelines”',
      '<b>interruptible: true</b> marks jobs that may be abandoned (default <b>false</b>)',
      '<b>workflow:auto_cancel:on_new_commit</b> chooses how (default conservative)'], 17.5),
    cmp(['on_new_commit', 'Cancels in the old pipeline'], [
      ['conservative', 'Everything — only if no <code>interruptible: false</code> job has started'],
      ['interruptible', 'Only <code>interruptible: true</code> jobs'],
      ['none', 'Nothing'],
    ], { fs: 16, kw: 140, km: '#404040', hm: ['#404040', B] }), 'r46')}
${cmp(['06-huy.mjs · mode', 'old pipeline is testing', 'old one is deploying', 'one test already done'], [
    ['conservative', 'test, test-tich-hop, deploy-thu', grn('nothing'), 'test-tich-hop, deploy-thu'],
    ['interruptible', 'test, test-tich-hop', grn('nothing'), 'test-tich-hop'],
    ['none', 'nothing', 'nothing', 'nothing'],
    ['conservative, no default', red('nothing'), 'nothing', red('nothing')],
  ], { fs: 17, kw: 230, km: '#404040', hm: ['#404040', O, R, P] })}
<p class="cap" style="margin:0">Jobs CANCELLED in the older pipeline of a push to main. Last row: <code>default: interruptible: true</code> FORGOTTEN. SIMULATION — one older pipeline on the same branch; no MR or child pipelines. ${TR} (huỷ = cancel).</p>` },

  { t: 'Never cut a deploy', body: `
${box('Trap — auto-cancel on, nothing cancelled', 'interruptible defaults to false: under conservative the first running job “protects” the pipeline. Use <code>default: interruptible: true</code>; <code>false</code> only where a cut hurts.', 'do2')}
${flowH([
    { t: 'push A → deploy A', s: 'interruptible: false', mau: G },
    { t: 'push B arrives', s: 'deploy A keeps running', mau: O },
    { t: 'resource_group', s: 'deploy B waits its turn', mau: B },
  ], { h: 72, fs: 18 })}
<p class="cap" style="margin:0">Illustration — a deploy cut half-way leaves a half-old, half-new system (containers, database schema).</p>
${two(box('resource_group: staging', 'One job of the group at a time, the others wait — but <b>order is not promised</b>: an older deploy can run after a newer one and overwrite it.', 'lam') +
    box('Rerun ≠ new commit', '“New pipeline” on the same commit cancels nothing.', ''),
    box('Fix the order', '<code>process_mode: oldest_first</code> (API, not YAML), or “Prevent outdated deployment jobs” for jobs with an environment — 8.2.', 'xanh') +
    box('cuongthai.com paid for this', '<b>03/07/2026</b> and <b>06/07/2026</b>: automatic deploys raced — <b>500</b> errors, then a container dead with <b>Exited (137)</b> (8.3).', 'do2'))}` },

  { t: 'Step by step on your GitLab', body: two(
    sh(`cp ../b75/cho-db.sh ../b75/tich-hop.sql ci/
cp ../b75/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml ci
git update-index --chmod=+x ci/cho-db.sh
git commit -m "ci: test tich hop voi postgres"
git push`, { title: 'reference — A. integration test, inside labflow', fs: 14 }) +
    sh(`export GITLAB_URL=https://gitlab.com
export PROJECT_ID=123456   # use your own Project ID
read -rs TRIGGER_TOKEN; export TRIGGER_TOKEN
read -rs READ_TOKEN; export READ_TOKEN
bash goi-pipeline.sh main; echo "mã thoát: $?"
unset TRIGGER_TOKEN READ_TOKEN`, { title: 'reference — C. trigger, inside b75', fs: 14 }),
    `<p style="margin:0;font-weight:700">Not run here — on your machine you should see:</p>` +
    stp(['<b>A</b> — test-tich-hop starts the service, prints cho-db’s ready line and the SQL NOTICE; green. Rename <code>alias: db</code> ⇒ it fails in cho-db.sh',
      '<b>B</b> — schedule on main, <code>0 2 * * *</code>, Hanoi, press ▶: a <b>scheduled</b> pipeline with test, test-tich-hop, smoke-dem, no deploy-thu; then deactivate it',
      '<b>C</b> — “pipeline created”, a few status lines, source <b>trigger</b>; exit 0 for green; revoke both tokens',
      '<b>D</b> — auto-cancel on, <code>- sleep 120</code> in test, push twice: the first pipeline is <b>canceled</b>; without default interruptible it runs to the end'], 20)) },

  { t: 'Three platforms, cuongthai.com, companies', body: `
${cmp(['Task', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Temporary database', 'services:', 'sidecar via Docker Pipeline (withRun)', 'services:'],
    ['Clock', 'on: schedule in the file', 'triggers { cron(...) } (2.4)', 'Pipeline schedules page, outside the file'],
    ['Called from outside', 'workflow_dispatch, repository_dispatch', 'remote trigger, REST API', 'trigger token, Pipelines API'],
    ['Time limit, retry', 'timeout-minutes; no built-in job retry key', 'timeout(...); <b>retry(2) = 2 runs in total</b> (2.2)', 'timeout; <b>retry: 2 = 2 extra, ≤ 3 in total</b>'],
    ['Cancel the older run', 'concurrency: cancel-in-progress', 'disableConcurrentBuilds(abortPrevious: true)', 'interruptible + auto_cancel'],
  ], { fs: 15.5, kw: 170, km: '#404040', hm: ['#404040', '#24292f', '#d33833', P] })}
${two(box('cuongthai.com', 'Deploys through a hand-run script; a weekly GitHub Actions cron cleans the VPS disk. On GitLab: that becomes a schedule; services: once a test needs real PostgreSQL; auto-cancel is cheap. No trigger token yet — one person, one repo, one VPS.', 'lam'),
    `<ul style="font-size:17px;gap:3px">
<li>Throwaway test DB pinned to production’s version; real migrations first</li>
<li>Important schedules owned by a team account, in the runbook, alert on no result</li>
<li>One token per calling system, reviewed, revoked when unused</li>
<li>timeout / interruptible in shared templates (7.3)</li>
<li>Intern: flaky tests (missing DB wait), hung job, silent nightly</li>
</ul>`)}` },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / fresher', 'A test needs PostgreSQL in GitLab CI?', 'services: with a pinned image, connect by host name or alias, wait until ready, migrations, tests.', 'Why wait if the runner does? → port only', 'Connecting to localhost'],
    ['Intern / fresher', 'The nightly schedule did not run?', 'Active? owner still on the project? time zone? workflow:rules filtering schedule?', 'Why no red alert? → no pipeline, nothing red', 'Only reading job logs'],
    ['1–2 yrs', 'Cancel old pipelines without cutting a deploy?', 'Tests interruptible: true, deploy false, choose on_new_commit, add resource_group.', 'conservative vs interruptible?', 'Assuming jobs are interruptible by default'],
    ['3+ yrs', 'Let another system start a deploy?', 'Narrowest permission (trigger token or job token + allowlist), protected branch, environment with approval, audit, revocable, safe twice.', 'Duplicate calls?', 'One person’s api token on another machine'],
  ], { fs: 17.5, kw: 90, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>services:</b> a private database by host name or alias — not on the shell executor</li>
<li>The runner checks only the port; the job waits for <b>readiness</b> in a bounded loop</li>
<li><b>Schedules</b> live in GitLab, run as their owner, in a time zone — and can stop silently</li>
<li>A <b>trigger token</b> is a real secret: creating a pipeline may mean deploying</li>
<li><b>timeout</b> frees stuck runners; <b>retry</b> only for infrastructure failures</li>
<li>Auto-cancel needs the setting + <b>interruptible: true</b>; deploys stay uninterruptible</li>
</ul>
${box('Next', '<b>7.6 — Lab 7</b>: faster pipeline, gates intact.', 'lam')}` },
]);
