/**
 * jgc-02-4 — Jenkins & GitLab CI · Chapter 2 · Lesson 2.4 "Triggers" (slide EN, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s02-*.mjs › jgc-2-4-trigger (bản EN: slide-jgc/src/jgc-2-4-trigger.txt).
 * Mã/lệnh chép nguyên từ bài. Output TIẾNG VIỆT của 01-poll-webhook / 02-cron / 03-pr-fork / 04-cha-con ⇒ vẽ lại thành
 * bảng/hình tiếng Anh, đúng từng số ("Vietnamese output translated"). Lệnh cần Jenkins ⇒ "reference — …".
 */
import { lamDeck, jf, sh, two, three, box, c, ic, icards, cmp, layers, flow, hub, steps, vsd, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-02-4', code: 'JGC 2.4', title: 'Triggers: webhooks, polling, cron, upstream, PRs', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Polling vs webhook trên một trục thời gian (sơ đồ của bước 1: hỏi mỗi 2 s, push 2 và 3 sát nhau). */
const pollHook = () => {
  const W = 1110, H = 236, x0 = 150, sc = 82;
  const pushes = [[0.5, '1'], [4.6, '2'], [4.95, '3']];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('ph1', B)}${MK('ph2', G)}</defs>`;
  s += `<line x1="${x0}" y1="128" x2="${x0 + 11 * sc}" y2="128" stroke="#999" stroke-width="2"/>`;
  s += `<text x="0" y="133" font-size="16" font-weight="800" fill="#404040">Git server</text>`;
  pushes.forEach(([t, n]) => {
    const x = x0 + t * sc;
    s += `<circle cx="${x}" cy="128" r="12" fill="${O}" stroke="#fff" stroke-width="2"/><text x="${x}" y="133" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${n}</text>`;
  });
  s += `<text x="${x0 + 4.75 * sc}" y="160" text-anchor="middle" font-size="14" fill="${N}">pushes 2 and 3 close together</text>`;
  /* polling */
  s += `<text x="0" y="40" font-size="16" font-weight="800" fill="${B}">Polling</text><text x="0" y="60" font-size="14" fill="#666">Jenkins asks every 2 s</text>`;
  [2, 4, 6, 8, 10].forEach((t, i) => {
    const x = x0 + t * sc, thay = t === 2 || t === 6;
    s += `<path d="M${x},40 V112" stroke="${B}" stroke-width="2" stroke-dasharray="${thay ? '' : '4 4'}" marker-end="url(#ph1)"/>`;
    s += `<rect x="${x - 40}" y="16" width="80" height="24" rx="6" fill="${thay ? '#e4eef8' : '#fff'}" stroke="${B}" stroke-width="1.5"/><text x="${x}" y="33" text-anchor="middle" font-size="13" font-weight="700" fill="${B}">${t === 2 ? 'sees 1' : t === 6 ? 'sees 3 only' : '“no”'}</text>`;
  });
  /* webhook */
  s += `<text x="0" y="206" font-size="16" font-weight="800" fill="${G}">Webhook</text><text x="0" y="226" font-size="14" fill="#666">Git calls Jenkins</text>`;
  pushes.forEach(([t, n], i) => {
    const x = x0 + t * sc + (i === 2 ? 18 : i === 1 ? -14 : 0);
    s += `<path d="M${x},142 V194" stroke="${G}" stroke-width="2.4" marker-end="url(#ph2)"/><text x="${x + (i === 1 ? -6 : 6)}" y="214" text-anchor="${i === 1 ? 'end' : 'start'}" font-size="13" font-weight="700" fill="${G}">POST ${n}</text>`;
  });
  s += `<text x="${x0 + 11 * sc}" y="${H - 6}" text-anchor="end" font-size="13" fill="#888">schematic of step 1 — time not to scale</text>`;
  return s + '</svg>';
};

/* 12 job: '0 2' vs 'H 2' vs 'H H(0-5)' (02-cron). */
const cronBars = () => {
  const rows = [["'0 2 * * *'", 1, 12], ["'H 2 * * *'", 12, 1], ["'H H(0-5) * * *'", 12, 1]];
  const W = 1110, H = 168, lx = 230, sc = 26;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="${lx}" y="14" font-size="14" font-weight="800" fill="${B}">distinct times</text><text x="${lx + 380}" y="14" font-size="14" font-weight="800" fill="${R}">busiest minute (jobs)</text>`;
  rows.forEach(([t, d, b], i) => {
    const y = 26 + i * 46;
    s += `<text x="${lx - 14}" y="${y + 24}" text-anchor="end" font-family="Menlo,monospace" font-size="17" font-weight="700" fill="#404040">${t}</text>`;
    s += `<rect x="${lx}" y="${y}" width="${d * sc}" height="34" rx="5" fill="${hx(B)}33" stroke="${B}" stroke-width="1.8"/><text x="${lx + d * sc + 8}" y="${y + 24}" font-size="18" font-weight="800" fill="${B}">${d}</text>`;
    s += `<rect x="${lx + 380}" y="${y}" width="${b * sc}" height="34" rx="5" fill="${b > 1 ? '#fbe1de' : '#e3f4e9'}" stroke="${b > 1 ? R : G}" stroke-width="1.8"/><text x="${lx + 380 + b * sc + 8}" y="${y + 24}" font-size="18" font-weight="800" fill="${b > 1 ? R : G}">${b} job${b > 1 ? 's' : ''}/minute</text>`;
  });
  return s + '</svg>';
};

/* PR từ fork: Jenkinsfile lấy từ main, nhưng ci/test.sh là của PR. */
const forkFig = () => {
  const W = 1110, H = 200;
  const bx = (x, y, w, h, t, sub, m, dash) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${hx(m)}12" stroke="${m}" stroke-width="2"${dash ? ' stroke-dasharray="6 4"' : ''}/>` +
    `<text x="${x + 14}" y="${y + 24}" font-size="16" font-weight="800" fill="${m}">${t}</text>` + (sub ? `<text x="${x + 14}" y="${y + 48}" font-family="Menlo,monospace" font-size="14" fill="#333">${xe(sub)}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('fk', R)}${MK('fg', G)}</defs>`;
  s += bx(0, 10, 330, 66, 'Jenkinsfile from main ✓', "sh './ci/test.sh'", G);
  s += bx(0, 110, 330, 66, 'PR’s Jenkinsfile — ignored', "sh './ci/lay-het.sh'", '#999', true);
  s += `<line x1="10" y1="143" x2="320" y2="143" stroke="#999" stroke-width="2"/>`;
  s += bx(400, 10, 320, 66, 'ci/test.sh — from the PR ✗', 'changed by the stranger', R);
  s += `<path d="M332,43 H396" stroke="${R}" stroke-width="2.6" marker-end="url(#fk)"/><text x="364" y="34" text-anchor="middle" font-size="13" fill="${R}">calls</text>`;
  s += bx(790, 0, 320, 86, 'build WITH a secret', 'BI_M…123', R);
  s += bx(790, 104, 320, 86, 'build WITHOUT a secret', 'BI_MAT_GIA=<empty>', G);
  s += `<path d="M722,36 C760,36 760,40 786,42" fill="none" stroke="${R}" stroke-width="2.4" marker-end="url(#fk)"/><path d="M722,52 C760,60 750,140 786,146" fill="none" stroke="${G}" stroke-width="2.4" marker-end="url(#fg)"/>`;
  s += `<text x="404" y="110" font-size="14" fill="#555">files the PR changed:</text><text x="404" y="132" font-family="Menlo,monospace" font-size="14" fill="#333">Jenkinsfile, ci/test.sh</text>`;
  s += `<text x="804" y="70" font-size="13" fill="${R}">test.sh of the PR could read it</text>`;
  return s + '</svg>';
};

/* Cha giữ suất khi chờ con (04-cha-con, 1 executor) — trường hợp A, nằm ngang. */
const slotFig = () => {
  const W = 1110, H = 118;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('sl', R)}</defs>`;
  s += `<rect x="1" y="1" width="470" height="114" rx="12" fill="#f6f9fc" stroke="${B}" stroke-width="2"/>` + ic('server', { x: 14, y: 10, s: 26, m: B }) + `<text x="48" y="30" font-size="16" font-weight="800" fill="${B}">agent · 1 executor</text>`;
  s += `<rect x="18" y="42" width="436" height="58" rx="9" fill="#fff7ef" stroke="${O}" stroke-width="2"/><text x="34" y="66" font-size="16" font-weight="800" fill="${N}">labflow-cha (parent) holds the only slot</text><text x="34" y="88" font-size="14" fill="#555">build job: 'labflow-smoke', wait: true …</text>`;
  s += `<rect x="560" y="22" width="260" height="76" rx="9" fill="#fff" stroke="${R}" stroke-width="2" stroke-dasharray="6 4"/><text x="576" y="50" font-size="16" font-weight="800" fill="${R}">labflow-smoke (child)</text><text x="576" y="74" font-size="14" fill="#555">needs 1 slot · waits in the queue</text>`;
  s += `<path d="M556,60 H476" stroke="${R}" stroke-width="2.6" marker-end="url(#sl)"/>`;
  s += `<text x="850" y="48" font-size="17" font-weight="800" fill="${R}">A · deadlock</text><text x="850" y="72" font-size="14" fill="#444">until timeout(20 min)</text><text x="850" y="92" font-size="14" fill="#444">aborts the parent</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.4' }, [
  { cover: true, t: 'Triggers', sub: 'Webhooks, SCM polling, cron, upstream jobs,<br>multibranch and pull-request builds.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>After a push: <b>who tells Jenkins</b>?</li>
<li>When to <b>ask periodically</b>, when to <b>schedule</b></li>
<li>How <b>pull requests</b> are discovered and built — and the risk of a stranger’s PR</li>
<li>How <b>one job calls another</b></li>
<li>Trace “I pushed, why is there no build?” and read a <b>triggers</b> block</li>
</ul>
${box('First week of the internship', '“I pushed 20 minutes ago and Jenkins has not run.” No red log — there is <b>no build at all</b>. The fault is before the pipeline: somewhere on the signal’s path.', 'lam')}` },

  { t: 'How does the dispatcher learn of a customer?', body: `
${hub({ t: 'Build queue', s: 'a trigger puts a build here', i: 'list' }, [
    { t: 'webhook', s: 'the customer rings: Git POSTs on push', i: 'bell', mau: G },
    { t: 'SCM polling', s: 'a driver checks the gate every few minutes', i: 'search', mau: B },
    { t: 'cron (schedule)', s: 'a pre-booked ride: leaves on time anyway', i: 'clock', mau: O },
    { t: 'upstream', s: 'connecting ride after this one finishes', i: 'link', mau: P },
    { t: 'manual / API', s: 'dispatcher presses the button, or a program calls', i: 'user', mau: N },
    { t: 'Queue and agents', s: 'even with a signal: waits for an executor (1.2)', i: 'cpu', mau: R },
  ], { h: 290, bw: 380 })}
${box('Already covered in GitHub Actions 1.2 and 1.3', 'There, <code>on:</code> lives in the file and the platform wires the rest. In Jenkins part lives in the Jenkinsfile, part in the <b>job configuration</b>, part on the <b>Git server</b>. SCM = source code management, here Git.', 'lam')}` },

  { t: 'Where trigger configuration lives', body: `
${two(layers([
      { t: 'Git server', s: 'webhook settings: which URL, which events, which secret', i: 'git', mau: O },
      { t: 'Job configuration', s: 'job type, branch source, PR discovery rules, who is trusted', i: 'gear', mau: B },
      { t: 'Jenkinsfile', s: 'the triggers block (cron, pollSCM, upstream) and parameters', i: 'file', mau: G },
      { t: 'Queue and agents', s: 'a signal still waits for an executor', i: 'cpu', mau: R },
    ], { kw: 0 }),
    box('The triggers block', 'Appears <b>once</b> inside pipeline and lists three kinds: <code>cron</code>, <code>pollSCM</code>, <code>upstream</code> (Pipeline Syntax page). Plugins add more, e.g. <code>githubPush()</code> from the GitHub plugin.', 'lam') +
    box('Run it by hand once', 'Jenkins only knows what your Jenkinsfile says <b>after it has read the file during a build</b>. After adding or changing triggers, run the job once so the new schedule is registered.', 'do2'), 'r46')}
${flow([
    { t: 'Git server', s: 'push ⇒ webhook call', mau: O },
    { t: 'Job configuration', s: 'which job, which branches', mau: B },
    { t: 'Jenkinsfile', s: 'triggers, when, parameters', mau: G },
    { t: 'Queue', s: 'wait for a free executor', mau: R },
  ], { h: 96, fs: 18 })}
<p class="cap" style="margin:0">The path one signal travels — the order to debug “no build” in, later in this lesson.</p>` },

  { t: 'Asking or being told', body: two(
    flow([
      { t: 'Time to ask', s: 'anything new since last build?', mau: B },
      { t: 'Mostly “no”', s: 'every job asks, even at midnight', mau: '#888' },
    ], { w: 540, h: 100, fs: 17 }) +
    flow([
      { t: 'A push happens', s: 'Git POSTs to Jenkins', mau: G },
      { t: 'Check, then queue', s: 'nothing to ask while quiet', mau: G },
    ], { w: 540, h: 100, fs: 17 }) +
    `<p class="cap" style="margin:0">Top: polling (Jenkins asks). Bottom: webhook (Git tells).</p>`,
    jf(`pipeline {
  agent { label 'linux' }
  triggers {
    pollSCM('H/5 * * * *')
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}`, { fs: 16, hl: [3, 4, 5] }) + `<p class="cap" style="margin:0"><b>Jenkinsfile.poll</b> — “ask about every five minutes” (H: see the cron section). Not run (no Jenkins).</p>`) },

  { t: 'Step 1: two ways to get the news', body: `
${pollHook()}
${two(cmp(['01-poll-webhook.mjs', 'Result'], [
    ['pushed', '3 times'],
    ['polling', 'asked <b>5</b> times, saw a change <b>2</b> times · push 1 after 1565 ms; push 3 after 241 ms'],
    ['webhook', 'called <b>3</b> times · push 1 after 716 ms; push 2 after 123 ms; push 3 after 269 ms'],
  ], { fs: 16, kw: 100, hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Real Git repo, hook and HTTP; “CI” = a Node server; 2 s stand for minutes. macOS arm64, one run · ${TR}.</p>`,
    box('Not the numbers', 'Polling sees only the tip when it asks: <b>no run for push 2</b>. It asks when nothing happened. The server answers <b>202</b> first (GitHub: 2XX within 10 s).', 'lam'), 'r64')}` },

  { t: 'Webhook vs polling, and three doors', body: `
${cmp(['Criterion', 'Webhook', 'SCM polling'], [
    ['Delay', 'Almost immediate', 'Up to about one polling interval'],
    ['Network direction', 'Git calls into Jenkins', 'Jenkins calls out to Git'],
    ['Repository quiet', 'Costs nothing', 'Keeps asking'],
    ['Use when', 'The Git server can reach Jenkins', 'Jenkins is behind a firewall, no inbound calls'],
  ], { fs: 16.5, kw: 190, hm: ['#404040', G, B] })}
${cmp(['Door', 'Receiving address', 'Notes'], [
    ['GitHub plugin', '<code>JENKINS_URL/github-webhook/</code>', 'One address for all repositories; job enables “GitHub hook trigger for GITScm polling” (Jenkinsfile: <code>githubPush()</code>)'],
    ['GitLab Branch Source', '<code>JENKINS_URL/gitlab-webhook/post</code>', 'Multibranch; select push, tag and MR events; set a secret token'],
    ['Git plugin (any server)', '<code>JENKINS_URL/git/notifyCommit?url=…&amp;token=…</code>', 'Only <b>nudges</b> jobs with Poll SCM enabled for that URL; token required by default'],
  ], { fs: 15, kw: 190, hm: ['#404040', O, B] })}
${box('Not guaranteed exactly once', 'A webhook often only nudges Jenkins to check; identical queued requests can merge into one build. If Jenkins is down or the network drops, the call is lost and must be redelivered.', 'do2')}` },

  { t: 'notifyCommit: “go and poll right now”', body: `
${jf(`triggers {
  pollSCM('')   // never polls on a timer; only when nudged by notifyCommit
}`, { fs: 15 })}
${sh(`export GIT_TOKEN_NOTIFY='paste-the-token-here'   # never write it into a repository file
curl --get "http://localhost:8080/git/notifyCommit" \\
  --data-urlencode "url=https://gitlab.com/YOUR-NAME/labflow.git" \\
  --data-urlencode "token=$GIT_TOKEN_NOTIFY"`, { title: 'reference — your lab Jenkins (not run in the lesson)', fs: 14 })}
<p class="cap" style="margin:0">Token: security configuration page, “Git plugin notifyCommit access tokens”. Replace YOUR-NAME with your GitLab user name.</p>
${three(box('The misunderstood door', 'The call does not say “build”, it says “go and poll now”. A job without polling does nothing; no schedule needed ⇒ an <b>empty string</b>.', 'lam'),
    box('You should see', 'The response lists the <b>names of the nudged jobs</b>. None? Check the repository URL matches the job’s, and Poll SCM is on. Done when a new pushed commit builds without waiting.', ''),
    box('localhost cannot be called', 'GitLab.com and GitHub cannot call your localhost (GitHub docs). In the lab <b>you play the Git server</b> with curl.', 'do2'))}` },

  { t: 'Jenkinsfile (1/2): a schedule only on main', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  triggers {
    cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')
  }
  parameters {
    booleanParam(name: 'CHAY_LAU', defaultValue: false, description: 'Chay them bo kiem lau')
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }`, { fs: 13, hl: [7, 8, 9, 11] }) + `<p class="cap" style="margin:0">The LabFlow Jenkinsfile of this lesson, lines 1–18. Not run (needs Jenkins). CHAY_LAU = also run the long checks.</p>`,
    icards([
      ['clock', 'Why schedule at all?', 'Work that does not follow pushes: a long nightly test run, a scan for old libraries, cleanup.', O],
      ['branch', 'Only main gets the cron', 'On any other branch the expression returns <code>\'\'</code> — no schedule.', G],
      ['flag', 'Default false', 'An automatic build gets the defaults, so the long run is off unless asked.', B],
    ], 1), 'r73') },

  { t: 'Jenkinsfile (2/2): PR check and nightly suite', body: two(
    jf(`    stage('Kiem PR') {
      when { changeRequest target: 'main' }
      steps {
        sh 'echo "PR so $CHANGE_ID: $CHANGE_BRANCH vao $CHANGE_TARGET"'
      }
    }
    stage('Bo kiem dem') {
      when {
        anyOf {
          triggeredBy 'TimerTrigger'
          expression { params.CHAY_LAU }
        }
      }
      steps {
        sh './ci/kiem-dem.sh'
      }
    }
  }
}`, { fs: 13, hl: [2, 10, 11] }) + `<p class="cap" style="margin:0">Lines 19–37. Kiem PR = check PR (“PR so … vao …” = PR number …: branch … into …); Bo kiem dem = nightly check.</p>`,
    icards([
      ['branch', "changeRequest target: 'main'", 'Runs only in PR jobs aimed at main; it echoes CHANGE_ID, CHANGE_BRANCH, CHANGE_TARGET.', B],
      ['flag', "triggeredBy 'TimerTrigger'", 'The schedule started it — or a person ticked CHAY_LAU. Others: SCMTrigger, BuildUpstreamCause, UserIdCause.', O],
      ['file', 'ci/kiem-dem.sh', 'A new script next to ci/test.sh: runs the tests 5 times to catch flaky ones (next slide).', G],
    ], 1), 'r64') },

  { t: 'Five cron fields, plus H', body: `
${cmp(['Field', 'Values', "In 'H 2 * * 1-5'"], [
    ['Minute', '0–59', '<b>H</b>: a minute Jenkins picks for this job'],
    ['Hour', '0–23', '2 o’clock'],
    ['Day of month', '1–31', 'every day'],
    ['Month', '1–12', 'every month'],
    ['Day of week', '0–7 (0 and 7 are Sunday)', 'Monday to Friday'],
  ], { fs: 17, kw: 200, hm: ['#404040', B, O] })}
${two(box('H = hash', 'Computed from the <b>job name</b>: not random, the same every time, but different jobs land on different minutes. <code>H(0-7)</code> restricts it; <code>H/15</code> = every 15 minutes from the job’s own offset. Same five fields as Linux cron (Linux 11.2).', 'lam'),
    jf(`#!/usr/bin/env bash
# Minimal nightly check: run the tests 5 times to catch flaky tests.
set -euo pipefail
cd "$(dirname "$0")/.."
for lan in 1 2 3 4 5; do
  echo "lan $lan"
  ./ci/test.sh
done`, { fs: 12.5, lang: 'bash' }) + `<p class="cap" style="margin:0"><b>ci/kiem-dem.sh</b> (“lan” = round). ShellCheck: 0 warnings.</p>`)}` },

  { t: 'Step 2: why you should not write 0', body: `
${cronBars()}
${two(cmp(['02-cron.mjs reads', 'Result'], [
    ["Jenkinsfile · <code>cron('H 2 * * 1-5')</code>, job labflow/main", 'runs at <b>02:41</b>'],
    ["Jenkinsfile.poll · <code>pollSCM('H/5 * * * *')</code>, job labflow-poll", 'every hour at minutes 02, 07, 12, 17, … (12 times/hour)'],
    ['controller on UTC, schedule 02:00', 'Vietnam <b>09:00</b>, Tokyo <b>11:00</b>'],
  ], { fs: 15.5, kw: 330, hm: ['#404040', B] }),
    box('Twelve jobs at “0 2”', 'All 12 land on the <b>same minute</b> and fight for executors, network and CPU. The Jenkins docs: use H wherever possible.', 'do2'), 'r64')}
<p class="cap" style="margin:0">SIMULATION · ${TR}. Its hash is not Jenkins’s, so your real minute will not be 41; it ignores @daily, @hourly and the TZ= line.</p>` },

  { t: 'Time zones, branches, and who started it', body: two(
    jf(`triggers {
  cron('''TZ=Asia/Ho_Chi_Minh
H 2 * * 1-5''')
}`, { fs: 18, hl: [2] }) + `<p class="cap" style="margin:0">Not run. The first line of the schedule can set a time zone.</p>` +
    box('The controller’s clock', 'Times follow the <b>controller’s</b> time zone, not yours: on UTC, “2 a.m.” is 9 a.m. in Vietnam — exactly when the team needs the agents. Day-of-month cycles like <code>H/3</code> are uneven near month end; for a weekly rhythm use the day-of-week field.', 'lam'),
    box('Trap — a bare cron in a Multibranch Jenkinsfile', 'Every branch is a job and reads its own Jenkinsfile: <code>cron(\'H 2 * * *\')</code> makes <b>every feature branch</b> run nightly. Twenty forgotten branches = twenty night builds. Return the schedule only when <code>env.BRANCH_NAME == \'main\'</code>, else <code>\'\'</code>; delete merged branches.', 'do2') +
    icards([
      ['flag', "triggeredBy 'TimerTrigger'", 'Did the schedule or a person start it? Others: SCMTrigger, BuildUpstreamCause, UserIdCause.', B],
    ], 1), 'r46') },

  { t: 'Multibranch and pull request builds', body: `
${flow([
    { t: '1 · Event', s: 'push / PR webhook, or periodic scan', mau: B },
    { t: '2 · Discovery', s: 'branches, same-repo PRs, fork PRs', mau: O },
    { t: '3 · Trust check', s: 'whose Jenkinsfile? does NOT block', mau: R },
    { t: '4 · A child job', s: 'per PR, with CHANGE_* variables', mau: G },
  ], { h: 100, fs: 18 })}
${cmp(['Discovery rule', 'Choice', 'Meaning'], [
    ['Branches', 'Only branches not filed as PR/MR', 'Avoids building the same change twice.'],
    ['Same-repository PRs', 'Merged with the target branch', 'Tests what will be on main; a target change rebuilds the PR (cf. GA 1.4).'],
    ['Same-repository PRs', 'The PR commit itself', 'Only the author’s change, without what is new on the target.'],
    ['Fork PRs', 'Who is trusted', 'A <b>security setting</b>, not a convenience.'],
  ], { fs: 15.5, kw: 190, hm: ['#404040', B, O] })}
${box('PR jobs', 'Need a branch source plugin (GitHub / GitLab / Bitbucket Branch Source). Variables: <b>CHANGE_ID</b>, <b>CHANGE_BRANCH</b>, <b>CHANGE_TARGET</b>; BRANCH_NAME = <code>PR-7</code> / <code>MR-7</code> ⇒ use <code>changeRequest target: \'main\'</code>, not <code>branch \'main\'</code>. Keep a sparse periodic scan (once a day/week) for lost events; <code>abortPrevious: true</code> for checks only.', 'lam')}` },

  { t: 'A pull request from a stranger', body: `
${cmp(['Plugin', 'Documentation recommends', 'Dangerous option'], [
    ['GitHub Branch Source', '“From users with Admin or Write permission”', '“Everyone”'],
    ['GitLab Branch Source', '“Trusted Members” (Developer and above)', '“Everyone” — plugin page: <b>never use it</b>, may reveal secret variables'],
  ], { fs: 16, kw: 200, hm: ['#404040', G, R] })}
${forkFig()}
<p class="cap" style="margin:0">node 03-pr-fork.mjs — Git repository, checkout and sh script are real; “Jenkins choosing files” simulated (help-trust.html of GitHub Branch Source); the secret is fake · ${TR}. The “clean” Jenkinsfile still ran the modified script.</p>` },

  { t: '“Trust” does not block the build', body: two(
    box('What trust really decides', 'Only <b>whose Jenkinsfile</b> is used. An untrusted fork PR is still built automatically and still runs the PR’s code; only the Jenkinsfile comes from the target branch. There is no approval gate here.', 'do2') +
    box('Do not want strangers’ code?', 'Remove “Discover pull requests from forks” (GitLab: “Discover merge requests from forks”), or build your own approval step and verify it works.', 'lam'),
    icards([
      ['key', 'No secrets in PR builds', 'No deploy credential, no registry key.', R],
      ['server', 'Separate, single-use agents', 'Lesson 3.3.', B],
      ['user', 'Trust only writers', 'People who already have write access.', G],
      ['bug', 'All of it is PR code', 'Tests, package.json, library install scripts — written by whoever opened the PR.', O],
    ], 1), 'r46') },

  { t: 'Keeping secrets out of PR builds', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy') {
      when {
        allOf {
          branch 'main'
          not { changeRequest() }
        }
      }
      steps {
        withCredentials([string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}`, { fs: 12, hl: [11, 12, 13, 17] }) + `<p class="cap" style="margin:0">Not run; ci/deploy.sh and labflow-deploy-token are illustrative names. Main and PR jobs read the same Jenkinsfile.</p>`,
    icards([
      ['lock', 'Only in Deploy', 'Guarded by main + not changeRequest: a PR build skips it.', G],
      ['x', 'Not pipeline-level', 'credentials() at the top ⇒ Test, running PR code, reads it.', R],
      ['folder', 'Unreachable', 'Deploy credential + job in a separate folder PR builds cannot reach; test it.', B],
    ], 1), 'r73') },

  { t: 'Trusted PRs, and the webhook door', body: two(
    box('when does not protect you from a trusted PR', 'That PR uses <b>its own</b> Jenkinsfile: it can delete the when or call withCredentials elsewhere. when holds only while the Jenkinsfile comes from the target branch. Against a trusted PR the protection is a credential its job <b>cannot reach</b>.', 'do2') +
    icards([
      ['warn', 'Ultralytics, PyPI blog 11/12/2024', 'Attackers took over the project’s GitHub Actions workflow, then a PyPI token; releases 8.3.41, 8.3.42, 8.3.45, 8.3.46 were affected and removed. Same trap in GA: <code>pull_request_target</code> (14.2).', R],
    ], 1),
    icards([
      ['shield', 'Keep Jenkins updated', 'Exposed to receive webhooks ⇒ strangers can knock. <b>CVE-2024-23897</b> (24/01/2024): reading arbitrary files on the controller through the CLI.', O],
      ['key', 'Give the webhook a secret', 'GitHub signs the body in <code>X-Hub-Signature-256</code>; GitLab’s token travels as plain text in <code>X-Gitlab-Token</code> ⇒ HTTPS required.', B],
      ['book', 'Writing a receiver yourself', 'Signature check, replay protection: API Design 10.6.', G],
    ], 1), 'r46') },

  { t: 'Parameterised builds nobody fills in', body: `
${jf(`#!/usr/bin/env bash
# Start a parameterised job from outside. The token comes from the environment, never from a file.
set -euo pipefail
: "\${JENKINS_URL:?chua dat JENKINS_URL}"
: "\${JENKINS_USER:?chua dat JENKINS_USER}"
: "\${JENKINS_TOKEN:?chua dat JENKINS_TOKEN}"
curl --fail --silent --show-error \\
  --user "$JENKINS_USER:$JENKINS_TOKEN" \\
  --data-urlencode "DICH=\${1:-staging}" \\
  "$JENKINS_URL/job/labflow-smoke/buildWithParameters"
echo "da xep hang"`, { fs: 12.5, lang: 'bash', hl: [9, 10] })}
<p class="cap" style="margin:0"><b>ci/kich-tu-xa.sh</b> (“chua dat” = not set, “da xep hang” = queued). ShellCheck: 0 warnings (kiem-dem.sh, kich-tu-xa.sh); the Jenkins call is not run.</p>
${two(box('Defaults are what automation gets', 'Webhook or schedule ⇒ nobody fills the boxes ⇒ <b>defaults</b> (choice: the first value). The default must be the safe choice: staging before production, CHAY_LAU = false. Never your login password.', 'lam'),
    cmp(['Remote Access API', 'POST to'], [
      ['without parameters', '<code>/job/NAME/build</code>'],
      ['with parameters', '<code>/job/NAME/buildWithParameters</code>'],
    ], { fs: 16, kw: 170, hm: ['#404040', B] }) +
    box('API token, low privilege', 'Revocable, from your user page; never in a file. Whoever can start a deploy job can deploy.', 'do2'))}` },

  { t: 'Parent and child jobs', body: `
${cmp(['Method', 'Who knows whom', 'Fits when'], [
    ['<code>upstream</code> in the later job', 'The later job listens; the earlier one knows nothing', '“When the library is built, the app using it rebuilds”'],
    ['the <code>build</code> step in the parent', 'The parent calls the child by name, passes parameters, can get the result', '“After tests, run the smoke job for staging”'],
  ], { fs: 15.5, kw: 250, hm: ['#404040', B, O] })}
${jf(`pipeline {
  agent { label 'linux' }
  triggers {
    upstream(upstreamProjects: 'labflow-lib', threshold: hudson.model.Result.SUCCESS)
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}`, { fs: 12, hl: [4] })}
${box('Jenkinsfile.nghe — the listening job (“nghe” = listen)', '<b>threshold</b> = minimum result of the earlier job: with SUCCESS, a red or yellow upstream run does <b>not</b> start this one. Not run.', 'lam')}` },

  { t: 'The build step: parent calls child', body: two(
    jf(`pipeline {
  agent none
  options {
    timeout(time: 20, unit: 'MINUTES')
  }
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Goi job con') {
      steps {
        build job: 'labflow-smoke', wait: true, propagate: true,
          parameters: [string(name: 'DICH', value: 'staging')]
      }
    }
  }
}`, { fs: 13, hl: [2, 15, 16] }) + `<p class="cap" style="margin:0"><b>Jenkinsfile.cha</b> — the parent (“Goi job con” = call the child job). Not run on Jenkins.</p>`,
    cmp(['build step', 'Default / meaning'], [
      ['wait', '<b>true</b>: the parent waits for the child to finish'],
      ['propagate', '<b>true</b>: a failed child fails this step. With false the step succeeds and you read <code>result</code> from the return value'],
      ['wait: false', 'Drop the child into the queue and move on — a green parent says nothing about the child'],
    ], { fs: 16, kw: 110, hm: ['#404040', B] }) +
    box('Notice', '<b>agent none</b> at the top, and the calling stage declares no agent — the next slide shows why.', 'lam'), 'hai') },

  { t: 'The child job: labflow-smoke', body: `
${jf(`pipeline {
  agent { label 'linux' }
  parameters {
    choice(name: 'DICH', choices: ['staging', 'production'], description: 'Moi truong can thu')
  }
  stages {
    stage('Smoke') {
      steps {
        sh 'echo "smoke cho $DICH"'
      }
    }
  }
}`, { fs: 14, hl: [4, 9] })}
<p class="cap" style="margin:0"><b>Jenkinsfile.con</b> (“Moi truong can thu” = environment to test). Not run on Jenkins.</p>
${flow([
    { t: 'labflow-cha', s: 'Test stage, then the build step', mau: B },
    { t: 'labflow-smoke', s: 'parameter DICH = staging', mau: O },
    { t: 'log', s: 'smoke cho staging', mau: G },
  ], { h: 86, fs: 19 })}
${box('Do not split child jobs just to look tidy', 'One repository, one release ⇒ stages of one pipeline: one log, one Jenkinsfile to review. Split when many pipelines call it, it needs other permissions, or another team owns it.', '')}` },

  { t: 'Who holds the executor while waiting?', body: `
${slotFig()}
${cmp(['04-cha-con.mjs', '1 executor', '2 executors'], [
    ['A · build inside an agent, wait: true', '<span class="do">parent holds 1 slot, waits; child needs 1, none left → STUCK until timeout</span>', 'parent holds 1 → child runs → parent gets its result'],
    ['B · agent none, wait: true', '<span class="xanh">parent waits → child runs → parent gets its result</span>', 'same'],
    ['C · build inside an agent, wait: false', 'parent queues the child, finishes, frees its slot → child runs later; parent does <b>not</b> know green or red', 'same'],
  ], { fs: 15, kw: 300, hm: ['#404040', R, G] })}
<p class="cap" style="margin:0">“Jenkinsfile.cha: the calling stage declares NO agent of its own” · simple slot-counting model, one parent, one child, nobody else · ${TR}. Without <code>timeout</code> the parent may wait forever; with two slots A “works” until two parents run at once (cf. 2.3).</p>` },

  { t: '“I pushed and there is no build”', body: `
${layers([
    { t: '1 · Did Git send it?', s: 'open the webhook delivery history on the Git server: was there a call, what status came back', i: 'git', mau: O },
    { t: '2 · Did it reach Jenkins?', s: 'name not resolvable, firewall, wrong path, wrong secret', i: 'net', mau: B },
    { t: '3 · Did the job accept it?', s: 'scan log (multibranch) or polling log: repository URL, branch name, discovery rules', i: 'list', mau: P },
    { t: '4 · Is it waiting?', s: 'look at the queue: no free executor or a wrong label', i: 'clock', mau: R },
  ], { kw: 300 })}
${icards([
    ['history', 'Jenkins was down during the push', 'Redeliver from the Git server — a GitHub redelivery keeps the same <code>X-GitHub-Delivery</code> id — or scan / build by hand.', B],
    ['sync', 'One push, two builds', 'Usually a webhook plus polling on two different jobs, or both a branch build and a PR build.', O],
    ['link', 'Upstream does not fire', 'Job name right (including folders)? Listening job run by hand once? Earlier result reaches threshold?', G],
  ], 3)}` },

  { t: 'Three platforms, and cuongthai.com', body: `
${cmp(['Idea', 'GitHub Actions', 'Jenkins', 'GitLab CI'], [
    ['Run on push, PR/MR', '<code>on: push, pull_request</code>', 'webhook + Multibranch', 'Built in; filtered with <code>rules</code> (6.4)'],
    ['Schedule', '<code>on: schedule</code>', '<code>triggers { cron }</code>', 'Pipeline schedule (7.5)'],
    ['Manual run with inputs', 'workflow_dispatch + inputs', 'parameters', 'Variables on Run pipeline; trigger token / API (7.5)'],
    ['Pipeline calling pipeline', 'workflow_run, workflow_call', 'upstream, the build step', '<code>trigger</code>: parent–child, multi-project (7.1)'],
  ], { fs: 18, kw: 250, hm: ['#404040', '#404040', O, P] })}
${icards([
    ['fire', '03/07/2026', 'Two deploy processes started on a push to main and raced: feed <b>500</b>, schema behind the image.', R],
    ['sync', '06/07/2026 → today', 'No deploy-on-push: one manual script, fixed order. A weekly VPS disk cleanup runs on GitHub Actions cron.', O],
    ['check', 'The lesson', 'Check automatically on push; <b>changing the live system</b> on push needs a duplicate-run guard and a person responsible.', G],
  ], 3)}` },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['bell', 'Prefer webhooks', 'Poll only when inbound calls are forbidden — with H.', B],
      ['layers', 'Multibranch / Org Folder', 'Configured as code, not clicked (5.2).', P],
      ['key', 'No deploy secrets in PRs', 'Deploy from protected branches, with an approver.', R],
      ['clock', 'Night outside work hours', 'Time zone stated — Japanese / European customers.', O],
    ], 4)}
${cmp(['Level', 'Question → core answer'], [
    ['Intern', 'Webhook vs polling? → Git tells vs Jenkins asks; webhooks fast and light but Git must reach Jenkins. <span class="do">Not</span> “webhooks never get lost”.'],
    ['Intern', 'H in cron? → spreads jobs across minutes, from the job name so it stays stable. <span class="do">Not</span> “H = hour”.'],
    ['1–2 yrs', 'Fork PRs? → a stranger’s code on our machines; trust only picks the Jenkinsfile — scripts and tests still come from the PR. No fork builds, or no secrets + separate agents.'],
    ['3+ yrs', '40 repos, one library? → Multibranch / Org Folder + webhooks; version the library, consumers upgrade via PRs — not 40 upstream jobs exploding.'],
  ], { fs: 17, kw: 90, hm: ['#404040', O] })}
${box('Typical intern tasks', '“The new repository’s webhook does not fire, please look” · “add a nightly test run” · “move the poll-every-minute jobs to webhooks”.', 'lam')}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Trigger setup lives in <b>three places</b>: Git server, job configuration, Jenkinsfile</li>
<li><b>Webhooks</b> by default; polling only without inbound calls — it can skip commits</li>
<li>Schedule with <b>H</b>, mind the <b>controller’s time zone</b>, cron only on main</li>
<li>PRs get their own job with <b>CHANGE_*</b>; no secrets for a stranger’s code</li>
<li><b>upstream</b> listens, the <b>build</b> step calls; never hold an executor while waiting</li>
<li>Automatic builds get <b>default parameters</b> — make them safe</li>
</ul>
${box('Next', '<b>2.5 — post conditions, test reports and artifacts</b>: what runs after the stages, how test results and files are kept.', 'lam')}` },
]);
