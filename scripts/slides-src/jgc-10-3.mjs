/**
 * jgc-10-3 — Jenkins & GitLab CI · Chapter 10 · Lesson 10.3 "Monitoring pipelines: duration, failure rate, flaky tests, DORA"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s10-operating-ci-platforms.mjs
 * › jgc-10-3-giam-sat. Mã/YAML/lệnh chép nguyên (\${…} cho cú pháp thật). Output 00/01/02/03/04/05/06/07/08 in TIẾNG VIỆT ⇒
 * vẽ lại bảng/hình tiếng Anh đúng từng con số, ghi "Vietnamese output translated". JSON dài (sổ deploy) vẽ lại thành bảng đúng
 * từng trường. GitLab/Jenkins/Prometheus thật: bài ghi "Not run" ⇒ terminal "reference".
 */
import { lamDeck, sql, jf, yml, sh, two, three, box, icards, cmp, layers, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-10-3', code: 'JGC 10.3', title: 'Monitoring pipelines: duration, failure rate, flaky tests, DORA metrics', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const js = (src, o = {}) => sql(src, { lang: 'javascript', ...o });

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
const IN = '<span style="color:#1f6b40;font-weight:700">INFRA</span>', CO = '<span style="color:#a52a1d;font-weight:700">CODE</span>', LK = '<span style="color:#8a6a00;font-weight:700">NEEDS A LOOK</span>';

function boxRow(items, o = {}) {
  const { w = 1110, bh = 80, gap = 26, fs = 19, dfs = 15, id = 'b103' } = o;
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  const nd = Math.max(...items.map((x) => (x.d || []).length));
  const h = bh + 14 + nd * (dfs + 5) + 6;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">${MK(id)}`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.m || B);
    s += `<rect x="${x + 1}" y="2" width="${bw - 2}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="2.4"/>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 - 4}" text-anchor="middle" font-size="${fs - 4}" font-weight="700" fill="#777">${it.n}</text>`;
    s += `<text x="${x + bw / 2}" y="${bh / 2 + 20}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${m}">${it.t}</text>`;
    (it.d || []).forEach((l, k) => { s += `<text x="${x + bw / 2}" y="${bh + 26 + k * (dfs + 5)}" text-anchor="middle" font-size="${dfs}" fill="#555">${l}</text>`; });
    if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${bh / 2 + 2}" x2="${x + bw + gap - 3}" y2="${bh / 2 + 2}" stroke="${N}" stroke-width="3" marker-end="url(#${id})"/>`;
  });
  return s + '</svg>';
}

/* Thanh xếp chồng: [{ t, v, m }] tổng = sum. */
function stackBar(parts, o = {}) {
  const { w = 520, h = 56, label = '' } = o;
  const tot = parts.reduce((a, p) => a + p.v, 0);
  let x = 0, s = `<svg viewBox="0 0 ${w} ${h + 26}" width="${w}" height="${h + 26}" font-family="Arial">`;
  if (label) s += `<text x="0" y="16" font-size="15" font-weight="700" fill="#444">${label}</text>`;
  parts.forEach((p) => {
    const pw = (w * p.v) / tot, m = hx(p.m);
    s += `<rect x="${x}" y="24" width="${pw - 3}" height="${h - 4}" rx="6" fill="${m}22" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${x + pw / 2}" y="${24 + h / 2 - 2}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${p.t}</text>`;
    s += `<text x="${x + pw / 2}" y="${24 + h / 2 + 17}" text-anchor="middle" font-size="14" fill="#444">${p.v}</text>`;
    x += pw;
  });
  return s + '</svg>';
}

/* Đỏ lượt đầu vs đỏ sau lượt cuối, theo job. */
function retryFig() {
  const rows = [['lint', 1, 1, 0], ['test', 7, 2, 5], ['build-image', 3, 0, 3]];
  const W = 540, H = 230, lw = 120, sc = (v) => (v * (W - lw - 70)) / 20;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<rect x="${lw}" y="4" width="14" height="12" fill="${hx(R)}44" stroke="${R}"/><text x="${lw + 20}" y="15" font-size="13" fill="#444">red on the first run</text>`;
  s += `<rect x="${lw + 180}" y="4" width="14" height="12" fill="#bbbbbb55" stroke="#888"/><text x="${lw + 200}" y="15" font-size="13" fill="#444">still red after the last run</text>`;
  rows.forEach(([t, a, b, f], i) => {
    const y = 30 + i * 66;
    s += `<text x="${lw - 10}" y="${y + 26}" text-anchor="end" font-size="16" font-weight="800" fill="#333">${t}</text>`;
    s += `<rect x="${lw}" y="${y}" width="${Math.max(3, sc(a))}" height="20" rx="3" fill="${hx(R)}44" stroke="${R}" stroke-width="1.5"/><text x="${lw + Math.max(3, sc(a)) + 6}" y="${y + 15}" font-size="13.5" font-weight="700" fill="${R}">${a}/20</text>`;
    s += `<rect x="${lw}" y="${y + 24}" width="${Math.max(3, sc(b))}" height="20" rx="3" fill="#bbbbbb55" stroke="#888" stroke-width="1.5"/><text x="${lw + Math.max(3, sc(b)) + 6}" y="${y + 39}" font-size="13.5" font-weight="700" fill="#666">${b}/20 · flipped ${f}/20</text>`;
  });
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 10 — Operating CI platforms', bai: '10.3' }, [
  { cover: true, t: 'Monitoring pipelines:<br>duration, failures, flaky tests,<br>DORA metrics', sub: 'A pipeline is a production system too:<br>without measurements every red run looks the same.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Is this red run caused by <b>infrastructure or by code</b>? Is the CI platform getting healthier or sicker?</li>
<li>Compute <b>duration</b>, <b>failure rate</b>, signs of <b>flaky tests</b> and the <b>DORA metrics</b> from your own data</li>
</ul>
${two(box('First week of an internship', '“The pipeline has been red a lot lately, have a look.” How much is a lot? Red where? Who can fix it? “The runner is probably weak” helps nobody — a three-line table with numbers does.', 'do2'),
    box('↪ GitHub Actions 15.4 · Observability 4.2 · Testing 8.3', 'Read one red run outside-in; measure a flaky test by running it many times; why an average misleads; fixing flaky tests. Here: whole histories on Jenkins and GitLab, then delivery.', 'lam'))}
${box('Within this course', '5.4 test trends from JUnit reports · 7.5 how retry hides faults · 10.2 measuring the queue.', '')}` },

  { t: 'A health record, not one temperature reading', to: true, body: `
${box('Analogy', 'One red run is one temperature reading: a fever now, not whether the patient is getting better or worse. Monitoring (measuring continuously to see trends) is the health record — three layers, each for a different reader.', 'lam')}
${layers([
    { t: 'Each job run', s: 'Why it failed, how long it ran, how long it waited. Reader: you, fixing the pipeline.', i: 'play', mau: B },
    { t: 'CI platform', s: 'Queue, busy executors (slots that run work), runner errors. Reader: whoever keeps Jenkins and the runners.', i: 'server', mau: O },
    { t: 'Delivery', s: 'DORA metrics: how quickly and safely changes reach users. Reader: the whole team and the project manager.', i: 'rocket', mau: G },
  ], { kw: 200, thut: 24 })}` },

  { t: 'Red because of infrastructure, or code?', body: `
${box('A motorbike that will not start', 'A closed petrol station (outside) is different from a broken spark plug (your bike). The deciding question: <b>rerun it without changing anything — is there any hope of green?</b>', 'lam')}
${boxRow([
    { n: 'Question 1', t: 'Did your script run?', d: ['No (no runner, image not', 'pulled, machine died):', 'leans to infrastructure.'], m: B },
    { n: 'Question 2', t: 'What does the log say?', d: ['Full disk, network, registry:', 'infrastructure. Assertion,', 'type error, lint: code.'], m: O },
    { n: 'Question 3', t: 'Green on same commit?', d: ['Yes: not a deterministic', 'code bug — infrastructure', 'or flakiness is left.'], m: P },
    { n: 'Question 4', t: 'Many projects red?', d: ['Almost certainly shared:', 'runner, registry, network,', 'template.'], m: R },
  ], { fs: 20, dfs: 17, bh: 112 })}
${box('Then route it', 'Infrastructure ⇒ whoever keeps the platform · code ⇒ the developer · unknown ⇒ open the log before blaming anyone.', 'xanh')}` },

  { t: 'What the platforms tell you', body: `
${tt(['You see', 'Meaning', 'Leans to'], [
    ['GitLab <code>runner_system_failure</code>', 'the machine running the job had trouble', IN],
    ['GitLab <code>api_failure</code>', 'communication with GitLab failed', IN],
    ['GitLab <code>script_failure</code>', 'a command in the job returned non-zero', 'unknown: read the log'],
    ['GitLab <code>stuck_or_timeout_failure</code>', 'stuck or over time', 'unknown'],
    ['Jenkins UNSTABLE', 'usually the junit step found failing tests', 'code or tests'],
    ['Jenkins FAILURE', 'a step reported an error', 'unknown: read the log'],
    ['Jenkins ABORTED', 'cancelled (by a person, or by a timeout)', 'count separately'],
  ], { fs: 18.5, w: [380, 0, 230] })}
${box('Two different shapes', 'GitLab stores a <b>failure_reason</b> on every failed job. Jenkins has no such field: it gives a build <b>result</b>, and the reason lives in the log.', 'lam')}` },

  { t: 'Run 1: classify with rules you can write down', body: `
${js(`const INFRA_REASONS = new Set(['runner_system_failure', 'api_failure', 'scheduler_failure',
  'runner_external_dependency_failure', 'stuck_pending_no_matching_runners']);
const INFRA_SIGNS = /no space left on device|ETIMEDOUT|ECONNRESET|Cannot connect to the Docker daemon|toomanyrequests/i;
const VAGUE_SIGNS = /exit code 137|Timeout/i;

export function classify(job) {
  if (INFRA_REASONS.has(job.failure_reason)) return ['HẠ TẦNG', 'failure_reason'];
  if (job.failure_reason !== 'script_failure') return ['CẦN XEM', 'failure_reason'];
  if (INFRA_SIGNS.test(job.log_tail ?? '')) return ['HẠ TẦNG', 'dấu vết trong log'];
  if (VAGUE_SIGNS.test(job.log_tail ?? '')) return ['CẦN XEM', 'dấu vết mơ hồ'];
  return ['CODE', 'script hỏng'];
}`, { fs: 12.5, hl: [3, 4] })}
<p class="cap" style="margin:0">b103/01-phan-loai.mjs (excerpt) — rules of THIS LESSON, not GitLab’s. HẠ TẦNG = infrastructure, CẦN XEM = needs a look.</p>
${two(box('Three buckets on purpose', 'Infrastructure, code — and <b>needs a look</b>: “we do not know yet” beats guessing.', 'xanh'), box('Fake data first', '<code>node 00-du-lieu.mjs</code> writes jobs.json: 20 fake LabFlow commits × 3 jobs → <b>68 job runs, 11 failed</b> (each shaped like a GitLab API job).', 'lam'))}` },

  { t: 'Run 1 output: script_failure is not “code”', body: tw(
    tt(['node 01-phan-loai.mjs', 'failure_reason', 'bucket (why)'], [
      ['c03 test', 'script_failure', CO + ' (script broken)'],
      ['c04 test', 'script_failure', LK + ' (vague sign)'],
      ['c06 build-image', 'runner_system_failure', IN + ' (failure_reason)'],
      ['c08 test', 'script_failure', LK + ' (vague sign)'],
      ['c09 build-image', 'script_failure', IN + ' (sign in the log)'],
      ['c11 lint', 'script_failure', CO + ' (script broken)'],
      ['c12 test', 'script_failure', IN + ' (sign in the log)'],
      ['c14 test', 'script_failure', LK + ' (vague sign)'],
      ['c15 build-image', 'stuck_or_timeout_failure', LK + ' (failure_reason)'],
      ['c17 test', 'script_failure', CO + ' (script broken)'],
      ['c19 test', 'script_failure', LK + ' (vague sign)'],
    ], { fs: 14.5, w: [140, 190] }) + `<p class="cap" style="margin:0">${TR}.</p>`,
    stackBar([{ t: 'CODE', v: 3, m: R }, { t: 'NEEDS A LOOK', v: 5, m: '#c9a227' }, { t: 'INFRA', v: 3, m: G }], { w: 440, label: 'Total of 11 failed runs' }) +
    box('c09, c12', 'GitLab says script_failure — but a full disk and an unresponsive npm registry are not bugs in your code. exit code 137 (killed, often out of memory) stays in “needs a look”.', 'lam') +
    box('Trap — “script_failure = the developer’s fault”', 'npm ci losing the network is a script_failure too. Add a log-sign layer, keep an “unknown” bucket, open a few rows by hand now and then.', 'do2'), '1fr 440px') },

  { t: 'Real data out of GitLab: keep retried runs', body: `
${sh(`#!/usr/bin/env bash
# Fetch job runs (INCLUDING retried ones) of recent pipelines into jobs.json
# Needs: GITLAB_URL, PROJECT_ID, GITLAB_TOKEN (read_api scope), curl, jq
set -euo pipefail
: "\${GITLAB_URL:?}" "\${PROJECT_ID:?}" "\${GITLAB_TOKEN:?}"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"
api_get() { # the token goes through stdin, never on the command line
  printf 'PRIVATE-TOKEN: %s\\n' "$GITLAB_TOKEN" | curl -sS --fail-with-body --max-time 20 -H @- "$1"
}
…
while read -r p; do
  api_get "$api/pipelines/$p/jobs?include_retried=true&per_page=100" |`, { title: 'lay-job.sh (excerpt — the full script also fetches the last 40 log lines of each failed job)', fs: 12, hl: [12] })}
${tw(sh(`  GET /api/v4/projects/7/pipelines?per_page=20
  GET /api/v4/projects/7/pipelines/51/jobs?include_retried=true&per_page=100
  GET /api/v4/projects/7/jobs/901/trace
wrote jobs.json: 2 job runs (exit code 0)
  901 failed "$ npm test\\nError: Timeout waiting for sensor reading"
  902 success ""`, { title: 'node 05-thu-lay-job.mjs — the REAL script against a FAKE API on 127.0.0.1', fs: 12.5 }) +
    `<p class="cap" style="margin:0">SIMULATION, not GitLab: three paths and the token header only — no pagination, permissions, rate limits. ${TR}.</p>`,
    box('include_retried defaults to false', 'Forget it and retried runs <b>vanish</b> from your statistics.', 'do2'), '1fr 330px')}` },

  { t: 'Running it for real, and Jenkins', body: `
${tw(sh(`export GITLAB_URL=https://gitlab.com
export PROJECT_ID=123456            # the numeric id shown on your project page
read -rs GITLAB_TOKEN; export GITLAB_TOKEN   # paste a read_api token, press Enter
./lay-job.sh                        # OVERWRITES the fake jobs.json with your data`, { title: 'reference — not run (no real GitLab access)', fs: 13 }),
    box('Expected', 'One line with how many runs were written; failure_reason on failed jobs. read_api only, never a write token. Done when 01 runs on your data and you re-classify one “needs a look” row from its log.', 'lam'), '1fr 360px')}
${sh(`#!/usr/bin/env bash
# Fetch the last 50 builds of a Jenkins job. Needs: JENKINS_URL, JOB_PATH, JENKINS_USER, JENKINS_TOKEN
set -euo pipefail
: "\${JENKINS_URL:?}" "\${JOB_PATH:?}" "\${JENKINS_USER:?}" "\${JENKINS_TOKEN:?}"
# -g: stop curl treating [] and {} in the URL as patterns; -K -: read the account from stdin
printf 'user = "%s:%s"\\n' "$JENKINS_USER" "$JENKINS_TOKEN" |
  curl -sS -g --fail-with-body --max-time 20 -K - \\
    "$JENKINS_URL/$JOB_PATH/api/json?tree=builds[number,result,duration,timestamp]{0,50}" |
  jq -r '.builds[] | [.number, (.result // "DANG-CHAY"), (.duration / 1000 | floor)] | @tsv'`, { title: 'lay-build.sh — reference, not run (no Jenkins). Each line: number, result, seconds', fs: 12 })}
<p class="cap" style="margin:0">tree picks the fields, {0,50} the 50 most recent; multibranch: job/&lt;name&gt;/job/main. Per-stage durations: the Pipeline REST API (/job/&lt;name&gt;/wfapi/runs). A build deleted by buildDiscarder can no longer be counted.</p>` },

  { t: 'Duration and failure rate: one number is not enough', body: tw(
    tt(['node 02-so-do.mjs', 'runs', 'mean (all)', 'p50 (green)', 'p95 (green)', 'queue p95'], [
      ['lint', '20', '49 s', '50 s', '62 s', '254 s'],
      ['test', '25', '<span class="do">168 s</span>', '191 s', '202 s', '254 s'],
      ['build-image', '23', '<span class="do">443 s</span>', '310 s', '321 s', '255 s'],
    ], { fs: 16 }) +
    tt(['Failure rate', ''], [
      ['overall', '11/68 = <b>16.2%</b>'],
      ['due to CODE', '3/68 = <span class="do">4.4%</span>'],
      ['due to INFRA', '3/68 = 4.4%'],
      ['NEEDS A LOOK', '5/68 = 7.4%'],
    ], { fs: 16, w: [200] }) +
    `<p class="cap" style="margin:0">p50 = the level half the runs do not exceed; p95 = the slow tail people remember. ${TR}.</p>`,
    icards([
      ['warn', 'The mean is wrong both ways', 'test 168 s &lt; p50 (failed runs die early); build-image 443 s &gt; p95 (one 3600 s hang)', R],
      ['check', 'Duration on green runs', 'count hangs apart', G],
      ['clock', 'Waiting ≠ running', 'queue p95 ~254 s: capacity (10.2), not scripts', B],
      ['search', '16.2% sounds frightening', 'certainly-code is 4.4% — catching bugs is CI’s job', O],
    ], 1), '1fr 440px') },

  { t: 'Flaky tests: do not let reruns erase the trace', body: tw(
    retryFig() +
    `<p class="cap" style="margin:0">node 03-chap-chon.mjs — result changed on the SAME commit. Illustration of its numbers; ${TR}.</p>` +
    tt(['test — signs on flipped commits', ''], [
      ['Error: Timeout waiting for sensor reading', '<b>3×</b>'],
      ['npm error code ETIMEDOUT registry.npmjs.org', '1×'],
      ['Command terminated with exit code 137', '1×'],
    ], { fs: 15 }),
    box('A loose light switch', 'Flip it ten times, twice nothing happens — it works when the electrician arrives.', 'lam') +
    box('What retry hid', 'test: red first for <b>7/20</b> commits, only 2 after retries — five interruptions vanish from the final status. The sensor timeout (3×) is the first issue to file.', 'do2') +
    box('Changed ≠ proven flaky', 'build-image’s flips involve no test; a flaky test nobody reran is invisible.', '') +
    box('Lifecycle', '<b>Detect</b> weekly → <b>quarantine</b> (owner, deadline) → <b>fix</b> (timed waits, shared data, order) → <b>restore</b> after measuring again.', 'xanh'), '540px 1fr') },

  { t: 'Quarantine on GitLab: a separate job', body: `
${yml(`# .gitlab-ci.yml — quarantined tests live apart, in the quarantine/ folder
test:
  script:
    - node --test --test-reporter=junit --test-reporter-destination=junit.xml "test/*.test.js"
  artifacts:
    when: always
    reports:
      junit: junit.xml

test-quarantine:
  allow_failure: true   # a failure shows a warning and does not fail the pipeline
  script:
    - node --test --test-reporter=junit --test-reporter-destination=junit-quarantine.xml "quarantine/*.test.js"
  artifacts:
    when: always
    reports:
      junit: junit-quarantine.xml`, { fs: 12.5, hl: [11] })}
${three(box('test/ — red blocks', 'The pipeline fails; the merge request waits for a fix (when a green pipeline is required).', 'do2'),
    box('quarantine/ — red only warns', 'Results still recorded, so you can tell when the test stops flaking.', 'xanh'),
    box('To find the exact test', 'Compare each test case’s JUnit result across runs of the same commit.', 'lam'))}` },

  { t: 'Quarantine on Jenkins: catchError first', body: `
${jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('test-quarantine') {
      steps {
        catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
          sh 'node --test --test-reporter=junit --test-reporter-destination=junit-quarantine.xml "quarantine/*.test.js"'
        }
      }
      post { always { junit testResults: 'junit-quarantine.xml', skipMarkingBuildUnstable: true } }
    }`, { fs: 12.5, hl: [6, 10] }) +
    jf(`    stage('test') {
      steps {
        sh 'node --test --test-reporter=junit --test-reporter-destination=junit.xml "test/*.test.js"'
      }
      post { always { junit 'junit.xml' } }
    }
  }
}`, { fs: 12.5 })}
<div class="hai" style="grid-template-columns:1.6fr 1fr"><div class="k8-col">${box('', '<b>Why first?</b> (excerpt, comments dropped) catchError ⇒ stage UNSTABLE, build SUCCESS; skipMarkingBuildUnstable keeps junit from lowering it; after test it would be skipped.', 'lam')}</div><div class="k8-col">${box('', '<b>Not run here.</b> A failing test in test/ turns it red.', '')}</div></div>` },

  { t: 'Retry only infrastructure failures', body: tw(
    jf(`// Scripted Pipeline: retry only when the failure belongs to the infrastructure
retry(count: 2, conditions: [agent(), nonresumable()]) {
  node('linux') {
    checkout scm
    sh './ci/test.sh'
  }
}`, { fs: 12.5, hl: [2] }) +
    box('Scripted, not declarative', 'Starts straight with a step, no <code>pipeline {}</code>. Paste it in place of the whole file in a throwaway job — never inside a pipeline block (declarative configures retry differently, e.g. in stage options).', 'do2'),
    icards([
      ['server', 'agent()', 'looks caused by the agent machine: lost connection, node removed', B],
      ['history', 'nonresumable()', 'controller restart mid-step that cannot resume', O],
      ['warn', 'Without conditions', 'every failure retried, real bugs included (GitLab: retry:when, 7.5). retry sits outside node for a fresh agent.', R],
    ], 1) +
    `<p class="cap" style="margin:0">Not run (no Jenkins): a normal test failure goes red at once, single attempt.</p>`, '640px 1fr') },

  { t: 'Prometheus metrics, at concept level', body: `
${boxRow([
    { n: '1 · Sources', t: 'The meters', d: ['Jenkins plugin: /prometheus/', 'Runner: /metrics once', 'listen_address set (9252)'], m: B },
    { n: '2 · Prometheus', t: 'Pulls and stores', d: ['Reads once per', 'scrape_interval,', 'timestamps the values'], m: O },
    { n: '3 · Alert rules', t: 'Expressions', d: ['true long enough', '⇒ an alert'], m: R },
    { n: '4 · Charts', t: 'Grafana or similar', d: ['draws the trends'], m: G },
  ], { fs: 19, dfs: 15, bh: 84, id: 'p103' })}
${tt(['Metric name', 'Source', 'Question it answers'], [
    ['default_jenkins_executors_queue_length', 'Jenkins', 'How many items could run but wait for an executor?'],
    ['default_jenkins_executors_busy', 'Jenkins', 'How many executors are busy?'],
    ['default_jenkins_builds_failed_build_count', 'Jenkins', 'How many builds have failed?'],
    ['default_jenkins_builds_duration_milliseconds_summary', 'Jenkins', 'How long do builds take?'],
    ['gitlab_runner_jobs · gitlab_runner_job_duration_seconds', 'Runner', 'Running jobs · distribution of job run time'],
    ['gitlab_runner_errors_total', 'Runner', 'Warnings and errors the runner has logged?'],
  ], { fs: 14.5, w: [440, 80] })}
<p class="cap" style="margin:0">A meter reader (pull model): Jenkins and the runner only hang the meter outside as a text page. Prefix and names can differ by version — open your own metrics page. GitLab.com: only your runners and the API.</p>` },

  { t: 'Counter vs gauge: totals hide an incident', body: tw(
    tt(['04-prom.mjs: two scrapes, 5 min apart', 'before → after', 'kind'], [
      ['…builds_total_build_count{jenkins_job="labflow",repo="NA",buildable="true"}', '140 → 152', 'counter'],
      ['…builds_failed_build_count{…same labels…}', '12 → 17', 'counter'],
      ['default_jenkins_executors_busy', '2 → 4', 'gauge'],
      ['default_jenkins_executors_queue_length', '<span class="do">0 → 6</span>', 'gauge'],
    ], { fs: 14.5, w: [330, 100] }) +
    `<p class="cap" style="margin:0">SIMULATION: a fake server plays the Jenkins metrics page (text format per prometheus.io). {…} = labels: jenkins_job (configurable), repo, buildable; outside a folder repo="NA". ${TR}.</p>` +
    sh(`curl -sS http://127.0.0.1:8080/prometheus/ | grep failed_build_count`, { title: 'search the exact name first (a _total suffix may appear — not verified)', fs: 13 }),
    icards([
      ['history', 'Since the start', '17/152 builds failed = <b>11%</b>', B],
      ['fire', 'In these 5 minutes', '5/12 builds failed = <b>42%</b>, queue 0 → 6', R],
    ], 1) +
    box('Gauge vs counter', 'A gauge goes up and down; a counter only accumulates (an odometer) — for “lately” take the difference. Real Prometheus: <code>increase()</code> / <code>rate()</code>, which also handle a reset to 0.', 'lam') +
    '', '1fr 400px') },

  { t: 'Scrape configuration and three alert rules', body: tw(
    yml(`global:
  scrape_interval: 60s

rule_files:
  - canh-bao-ci.yml

scrape_configs:
  - job_name: jenkins
    metrics_path: /prometheus/
    static_configs:
      - targets: ['jenkins:8080']

  - job_name: gitlab-runner
    metrics_path: /metrics
    static_configs:
      - targets: ['runner:9252']`, { fs: 15 }) + `<p class="cap" style="margin:0">prometheus.yml</p>`,
    yml(`groups:
  - name: ci
    rules:
      - alert: CIMatSoDo
        expr: up{job=~"jenkins|gitlab-runner"} == 0
        for: 5m
        annotations:
          summary: "Khong lay duoc so do tu {{ $labels.instance }}"
      - alert: JenkinsHangDoiKeoDai
        expr: default_jenkins_executors_queue_length > 0
        for: 15m
        annotations:
          summary: "Co viec cho executor lien tuc 15 phut"
      - alert: RunnerBaoLoi
        expr: increase(gitlab_runner_errors_total{level="error"}[15m]) > 0
        annotations:
          summary: "GitLab Runner ghi loi trong 15 phut qua"`, { fs: 14.5, hl: [5] }) +
    `<p class="cap" style="margin:0">canh-bao-ci.yml (“CI alerts”): metrics lost · queue lasting 15 min · runner errors. <code>up</code> = Prometheus’s own metric (1 = last scrape OK). 08-soi.mjs re-reads both files (for: 5m, 15m, 0) and shellcheck finds no warnings in the three scripts — YAML parses, not proof Prometheus accepts it.</p>`, '380px 1fr') },

  { t: 'On your lab, and the attacker’s view', body: `
${sh(`cd jgc-lab/lab
curl -sS http://127.0.0.1:8080/prometheus/ | grep '^default_jenkins_executors'
docker compose exec runner vi /etc/gitlab-runner/config.toml
docker compose restart runner
docker compose exec runner wget -qO- http://127.0.0.1:9252/metrics | grep '^gitlab_runner' | head`, { title: 'reference — not run. Install the Prometheus metrics plugin; add listen_address = ":9252" at the top of config.toml', fs: 13 })}
${three(box('Expected', 'Lines starting with default_jenkins_executors_ (keep the trailing /). 403 ⇒ authentication on: an account with Metrics.VIEW. Recomputed every 120 s by default.', 'lam'),
    box('A metrics page is a free map', 'Job names, client project names, machine counts, versions. The Runner docs: the metrics server has <b>no authorization</b> — internal networks only, firewall, never publish 9252 (the lab adds no port for it).', 'do2'),
    box('Silence is not green', 'GitLab.com, 31 Jan 2017: several backup mechanisms were not working as assumed. Scheduled jobs need someone to learn when they do <b>not run</b> — CIMatSoDo makes losing metrics an alert.', ''))}` },

  { t: 'The four DORA metrics — and the fifth', body: `
${tt(['Metric (current name)', 'Question', 'Group'], [
    ['Deployment frequency', 'How often do you ship to production?', 'throughput'],
    ['Change lead time', 'How long from commit to running in production?', 'throughput'],
    ['Failed deployment recovery time', 'A deployment fails and needs immediate action: how long until it is fine?', 'throughput'],
    ['Change fail rate', 'What share of deployments need immediate intervention?', 'instability'],
    ['Deployment rework rate — <b>the fifth</b>', 'What share of deployments are unplanned, caused by a production incident?', 'instability'],
  ], { fs: 17.5, w: [320, 0, 130] })}
${two(box('A food delivery shop', 'How many trips, how long from order to door, how many wrong deliveries, how long to put one right. Fast but constantly wrong is not good. DORA = DevOps Research and Assessment.', 'lam'),
    box('dora.dev, read 9 Dec 2026', 'Interviews ask “the four keys”; the current set has five: rework rate added in 2024, MTTR renamed in 2023. DORA measures <b>production deployments</b>, not builds.', ''))}` },

  { t: 'Run 2: a deploy log for script deployers', body: `
${sh(`#!/usr/bin/env bash
set -euo pipefail
result=\${1:?ok hoặc hong}
logfile=\${2:?đường dẫn sổ deploy}
case "$result" in
  ok) intervention=false ;;
  hong) intervention=true ;;
  *) echo "kết quả phải là ok hoặc hong" >&2; exit 2 ;;
esac
sha=$(git rev-parse HEAD)
prev=""
if [ -s "$logfile" ]; then prev=$(tail -n 1 "$logfile" | jq -r .sha); fi`, { title: 'ghi-deploy.sh ok|hong <log.jsonl> — excerpt, comment lines dropped; run inside the repo (hong = broken); needs git and jq', fs: 12.5 }) +
    sql(`if [ -n "$prev" ]; then
  commits=$(git log --format=%cI "$prev..$sha" | jq -R . | jq -cs .)
else
  commits=$(git log -1 --format=%cI "$sha" | jq -R . | jq -cs .)
fi
jq -cn --arg sha "$sha" --argjson commits "$commits" \\
  --arg at "\${DEPLOY_AT:-$(date -u +%Y-%m-%dT%H:%M:%SZ)}" \\
  --argjson intervention "$intervention" --argjson unplanned "\${UNPLANNED:-false}" \\
  '{sha: $sha[0:7], commits: $commits, finished_at: $at,
    intervention: $intervention, recovered_at: null, unplanned: $unplanned}' >> "$logfile"
tail -n 1 "$logfile"`, { lang: 'bash', fs: 12.5 })}
<p class="cap" style="margin:0">The script knows the commits and the deploy time; the other two facts come from you (next slide).</p>` },

  { t: 'The log in practice, then five numbers', body: `
${tt(['06-thu-so-deploy.sh (real script, throwaway repo)', 'sha', 'commits', 'finished_at', 'intervention'], [
    ['good deploy', '5431776', '2026-11-02T09:00', '2026-11-02T17:00', 'false'],
    ['two more commits, broken deploy', 'e2f7bbf', '2026-11-05T15:00, 2026-11-03T10:00', '2026-11-06T11:00', '<span class="do">true</span>'],
  ], { fs: 14.5, w: [250] })}
${tt(['Situation', 'What you do', 'Feeds'], [
      ['Ordinary planned deploy', 'nothing extra', '—'],
      ['Unplanned deploy fixing an incident', '<code>UNPLANNED=true ./ghi-deploy.sh ok ../so.jsonl</code>', 'rework rate'],
      ['A broken deploy has recovered', 'hand-edit <code>"recovered_at": "2026-11-06T11:07:00+07:00"</code> on its line', 'recovery time'],
    ], { fs: 14.5, w: [260] })}
${icards([
    ['rocket', '1 · Frequency', '<b>2.0</b> deploys/week', B],
    ['clock', '2 · Lead time', 'median <b>24.0 h</b> (mean 50.6 h, 9 commits)', O],
    ['x', '3 · Change fail rate', '2/8 = <b>25.0%</b>', R],
    ['history', '4 · Recovery time', 'median <b>0.8 h</b> (2 incidents)', G],
    ['sync', '5 · Rework rate', '1/8 = <b>12.5%</b>', P],
  ], 5)}
<p class="cap" style="margin:0">06: the real script in a throwaway repo (times +07:00). Never set UNPLANNED ⇒ rework rate always 0%; recovered_at left null ⇒ the next good deploy is used. 07-dora.mjs on a fuller fake log (8 deploys d01–d08, 28 days): the mean lead time is 50.6 h because d05’s commit waited 11 days; 2/8 is a small sample. ${TR}.</p>` },

  { t: 'Same name, not the same formula', body: `
${tt(['Metric', 'How GitLab computes it (docs)', 'Difference from the log'], [
    ['Frequency', 'average successful deployments per day to the production environment', 'the log counts failed ones too, per week'],
    ['Lead time', 'median, from merge to production', 'the log counts from commit: review waiting included'],
    ['Recovery', 'median time an incident stayed open on production', 'requires GitLab incidents'],
    ['Fail rate', 'incidents divided by production deployments', 'no incident opened, nothing counted'],
  ], { fs: 18, w: [140] })}
${two(box('GitLab', 'Built-in DORA dashboards on the <b>Ultimate</b> tier; production = the <code>environment</code> keyword (8.2).', 'lam'),
    box('Jenkins', 'No built-in notion: call ghi-deploy.sh in a <code>post</code> block, keep the log where the workspace wipe cannot reach, and check out enough history (a shallow clone cannot see older commits).', ''))}` },

  { t: 'Gaming the numbers', body: tw(
    tt(['node 07-dora.mjs --empty-deploys=12', 'honest log', '+ 12 empty deploys'], [
      ['Frequency', '2.0 /week', '<span class="xanh">5.0 /week</span>'],
      ['Lead time', 'median 24.0 h', 'median 24.0 h'],
      ['Change fail rate', '2/8 = 25.0%', '<span class="xanh">2/20 = 10.0%</span>'],
      ['Recovery time', 'median 0.8 h', 'median 0.8 h'],
      ['Rework rate', '1/8 = 12.5%', '1/20 = 5.0%'],
    ], { fs: 17, w: [190] }) +
    `<p class="cap" style="margin:0">A manager sets “5 deployments a week, fail rate below 15%”; someone adds 12 deployments carrying no change. ${TR}.</p>`,
    box('Both targets met', 'Users got nothing extra; the two failures are exactly as before. The DORA guide warns: metrics as goals (Goodhart’s law), comparing unlike apps, team contests. Measure one service at a time, read the set together.', 'do2') +
    box('Trap — scoring individuals', 'With DORA or red-build rates people stop pushing early, rerun until green, stop recording incidents: numbers improve, the system goes blind. Use them to find <b>bottlenecks</b>, not to rank people.', 'do2'), '1fr 1fr') },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('What cuongthai.com can measure', 'Script deploys by hand, Actions only lints and type-checks, one VPS, one person: no separate Prometheus yet. The cheap, worthwhile step: the <b>deploy log</b> — one call at the end of deploy-nha.sh on success, one on failure.', 'lam') +
    box('18 Aug 2026: every build step green', 'Wrong Dockerfile ⇒ API 502 for ~7 minutes. A chart of red builds shows nothing; a deploy log records an intervention with ~7 min recovery. 2 Jul 2026 (stale build, 404) is why the smoke test exists — its result is exactly ok/hong.', 'do2'),
    icards([
      ['server', 'Platform team', 'controller + runner metrics in shared monitoring; alerts: lasting queue, offline runners, full disks', B],
      ['chart', 'Project page', 'p50/p95 of MR pipelines, red rate by cause, quarantined tests with owners', O],
      ['git', 'Rules in the repo', 'classification reviewed like code; clients: agree definitions first', P],
      ['user', 'Intern tasks', '“why red so often”, “most failing tests”, “record deployments” — a table + one line with numbers', G],
    ], 1)) },

  { t: 'What interviewers ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / Fresher', 'The four DORA metrics?', 'Frequency, lead time, change fail rate, recovery time (was MTTR) — plus rework rate now.', 'Why both groups? → throughput alone = careless; instability alone = stop deploying', '“Test coverage”, “commit count”'],
    ['Intern / Fresher', 'Red: code or infrastructure?', 'Did the script run, failure_reason + log, green on the same commit, other projects red?', 'Why not script_failure? → network or disk also returns non-zero', '“Retry; green = infra”'],
    ['1–2 yrs', 'CI is slow — what first?', 'Queue vs run time; p50/p95 per job; only the critical path; before/after.', 'Why not the average? → one hang drags it', 'New machines first'],
    ['3+ yrs', 'Rank teams by DORA?', 'No: contexts and definitions differ, a target gets polished; compare a service with itself.', 'Detect polishing? → empty deploys, unrecorded incidents, more reruns', '“Automated = objective”'],
  ], { fs: 17.5, kw: 100, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>Could an unchanged rerun turn green? Keep an <b>“unknown” bucket</b> instead of guessing</li>
<li><b>p50/p95 on green runs</b>; queue time apart; hangs counted apart</li>
<li>Keep <b>retried runs</b> — the final status hides flaky tests</li>
<li>Prometheus pulls /prometheus/ and /metrics — <b>never expose them</b></li>
<li><b>DORA</b>: four became five, per application, on production deploys — find bottlenecks, not people</li>
</ul>
${box('Next', '<b>10.4 — Runbook: the five CI incidents you will meet first</b>.', 'lam')}` },
]);
