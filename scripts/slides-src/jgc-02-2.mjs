/**
 * jgc-02-2 — Jenkins & GitLab CI · Chapter 2 · Lesson 2.2 "when, environment, parameters and options" (slide EN, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s02-*.mjs › jgc-2-2-dieu-kien (bản EN: slide-jgc/src/jgc-2-2-dieu-kien.txt).
 * Mã/lệnh chép nguyên từ bài. Output TIẾNG VIỆT của 01-when / 02-bien / 03-thu-lai / 04-hang-doi / 05-giu-dia ⇒ vẽ lại thành
 * bảng/hình tiếng Anh, đúng từng dòng/số ("Vietnamese output translated"). Lệnh cần Jenkins thật ⇒ "reference — …".
 */
import { lamDeck, jf, sh, two, box, c, ic, icards, cmp, layers, flow, stageView, vsd, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-02-2', code: 'JGC 2.2', title: 'when, environment, parameters and options', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const run = '<span class="xanh">runs</span>', skp = '<span style="color:#888;font-weight:700">skipped</span>';

/* Tờ lịch trình: bốn dòng thêm. */
const tripMap = () => {
  const W = 1110, H = 280, rh = 54, gap = 9;
  const rows = [
    ['“Airport leg only if there is a flight”', 'false ⇒ leg dropped; the trip has not failed', 'when', 'stage level only — decides whether this stage runs', B],
    ['Notice stuck inside the car', 'everyone inside reads company name, dispatch no.', 'environment', 'NAME = value, visible to the steps in its scope', O],
    ['Boxes the customer fills in', 'where to, child seat or not', 'parameters', 'asked of the person who clicks; pipeline level only', G],
    ['Company rules', 'cancel overlong trips · one car, one trip · keep 30 days', 'options', 'timeout, disableConcurrentBuilds, buildDiscarder…', N],
  ];
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('tm')}</defs>`;
  s += `<text x="0" y="16" font-size="16" font-weight="800" fill="#777" letter-spacing=".6">FOUR EXTRA LINES ON THE TRIP SHEET</text>`;
  s += `<text x="560" y="16" font-size="16" font-weight="800" fill="#777" letter-spacing=".6">JENKINS DIRECTIVE</text>`;
  rows.forEach(([a, as, b, bs, m], i) => {
    const y = 28 + i * (rh + gap), mm = hx(m);
    s += `<rect x="0" y="${y}" width="460" height="${rh}" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="1.8"/>` +
      `<text x="16" y="${y + 25}" font-size="18" font-weight="700" fill="#404040">${xe(a)}</text>` +
      `<text x="16" y="${y + 48}" font-size="15" fill="#666">${xe(as)}</text>`;
    s += `<path d="M466,${y + rh / 2} H552" stroke="${N}" stroke-width="2.6" marker-end="url(#tm)"/>`;
    s += `<rect x="560" y="${y}" width="550" height="${rh}" rx="10" fill="${mm}12" stroke="${mm}" stroke-width="2.2"/>` +
      `<text x="578" y="${y + 25}" font-family="Menlo,monospace" font-size="20" font-weight="800" fill="${mm}">${xe(b)}</text>` +
      `<text x="578" y="${y + 48}" font-size="16" fill="#444">${xe(bs)}</text>`;
  });
  return s + '</svg>';
};

/* Gantt ba chế độ chạy chồng (04-hang-doi). '#' chạy, '.' chờ. */
const gantt = () => {
  const modes = [
    ['nothing declared', [[0, 0, 5, 'finished'], [1, 1, 6, 'finished'], [2, 2, 7, 'finished']], G],
    ['disableConcurrentBuilds()', [[0, 0, 5, 'finished'], [1, 5, 10, 'finished'], [2, 10, 15, 'finished']], B],
    ['disableConcurrentBuilds(abortPrevious: true)', [[0, 0, 1, 'ABORTED'], [1, 1, 2, 'ABORTED'], [2, 2, 7, 'finished']], R],
  ];
  const W = 1110, lx = 70, cw = 34, gx = lx + 16 * cw + 20, rh = 22, gh = 24 + 3 * (rh + 3) + 6;
  const HH = 22 + 3 * gh + 22;
  let s = `<svg viewBox="0 0 ${W} ${HH}" width="${W}" height="${HH}" font-family="Arial">`;
  for (let t = 0; t < 16; t++) s += `<text x="${lx + t * cw + cw / 2}" y="14" text-anchor="middle" font-size="12" fill="#999">${t}</text>`;
  modes.forEach(([t, rows, m], g) => {
    const y0 = 22 + g * gh;
    s += `<text x="0" y="${y0 + 17}" font-family="Menlo,monospace" font-size="16" font-weight="800" fill="${m}">${xe(t)}</text>`;
    rows.forEach(([kich, bat, het, kq], i) => {
      const y = y0 + 24 + i * (rh + 3);
      s += `<text x="${lx - 10}" y="${y + 17}" text-anchor="end" font-size="15" font-weight="700" fill="#b85a2b">#${i + 1}</text>`;
      s += `<rect x="${lx}" y="${y}" width="${16 * cw}" height="${rh}" fill="#fafafa" stroke="#e5e5e5"/>`;
      if (bat > kich) s += `<rect x="${lx + kich * cw}" y="${y + 4}" width="${(bat - kich) * cw}" height="${rh - 8}" fill="#fff" stroke="#b0b0b0" stroke-dasharray="4 3" rx="4"/>`;
      s += `<rect x="${lx + bat * cw}" y="${y + 2}" width="${(het - bat) * cw}" height="${rh - 4}" rx="5" fill="${kq === 'ABORTED' ? '#fbe1de' : hx(m) + '33'}" stroke="${kq === 'ABORTED' ? R : m}" stroke-width="1.8"/>`;
      s += `<text x="${gx}" y="${y + 16}" font-size="15" fill="#333">waited ${bat - kich}′ · minute ${bat}→${het} · <tspan font-weight="700" fill="${kq === 'ABORTED' ? R : G}">${kq}</tspan></text>`;
    });
  });
  s += `<text x="${lx}" y="${HH - 4}" font-size="14" fill="#777">04-hang-doi.mjs (${TR}) · solid = running · dashed = queued · 1 cell = 1 simulated minute · triggers 0, 1, 2; 5 min each</text>`;
  return s + '</svg>';
};

/* C vs D: một đồng hồ chung vs mỗi lần một đồng hồ. */
const clocks = () => {
  const W = 560, H = 196, sc = 150, x0 = 40;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  const att = (x, y, w, t, cut) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="5" fill="${cut ? '#fbe1de' : '#e4eef8'}" stroke="${cut ? R : B}" stroke-width="1.6"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-size="13" font-weight="700" fill="${cut ? R : B}">${t}</text>`;
  s += `<text x="0" y="18" font-size="15" font-weight="800" fill="${R}">C · timeout(1s) outside retry(3) — one shared clock</text>`;
  s += `<rect x="${x0}" y="30" width="${sc}" height="40" rx="6" fill="none" stroke="${R}" stroke-width="2" stroke-dasharray="6 4"/>`;
  s += att(x0 + 2, 37, 0.7 * sc - 4, 'try 1 · exit 1') + att(x0 + 0.7 * sc + 2, 37, 0.3 * sc - 4, 'try 2', true);
  s += `<text x="${x0 + sc + 10}" y="56" font-size="14" font-weight="700" fill="${R}">⇒ ABORTED during try 2</text>`;
  s += `<text x="0" y="110" font-size="15" font-weight="800" fill="${O}">D · retry(3) outside timeout(1s) — a clock per try</text>`;
  [0, 1, 2].forEach((k) => {
    const x = x0 + k * 0.7 * sc;
    s += `<rect x="${x}" y="${122 + k * 0}" width="${sc}" height="40" rx="6" fill="none" stroke="${hx('#aaa')}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
  });
  [0, 1, 2].forEach((k) => { s += att(x0 + k * 0.7 * sc + 2, 129, 0.7 * sc - 4, `try ${k + 1} · exit 1`); });
  s += `<text x="${x0 + 2.1 * sc + 50}" y="150" font-size="14" font-weight="700" fill="${R}">⇒ FAILURE</text>`;
  s += `<text x="0" y="188" font-size="13" fill="#777">same command each try: sleep 0.7; exit 1 · up to ~3× the time</text>`;
  return s + '</svg>';
};

/* Đĩa theo số nhánh (05-giu-dia). */
const diskBars = () => {
  const rows = [['1 branch × keep 20 builds', 1.6], ['15 branches × keep 20 builds', 23.4], ['15 branches × keep 5 builds', 5.9]];
  const W = 1110, H = 150, lx = 300, mx = 23.4, bw = 640;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  rows.forEach(([t, v], i) => {
    const y = 8 + i * 44, w = Math.max(8, (v / mx) * bw), m = v > 10 ? R : v > 3 ? O : G;
    s += `<text x="${lx - 14}" y="${y + 24}" text-anchor="end" font-size="18" font-weight="700" fill="#404040">${t}</text>`;
    s += `<rect x="${lx}" y="${y}" width="${w}" height="34" rx="6" fill="${hx(m)}33" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="${lx + w + 12}" y="${y + 24}" font-size="19" font-weight="800" fill="${m}">${v} GiB</text>`;
  });
  s += `<text x="${lx}" y="${H - 6}" font-size="14" fill="#777">× 80 MiB per build — an ASSUMPTION in the script; replace it with your measurement</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.2' }, [
  { cover: true, t: 'when, environment, parameters, options', sub: 'Which stage runs, with which values,<br>for how long — and what is kept afterwards.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Let only <b>main</b> deploy to staging and only a <b>tag</b> touch production</li>
<li>Tell <b>environment variables</b> from <b>build parameters</b></li>
<li>Stop <b>hung</b> builds, <b>overlapping</b> builds and a <b>full disk</b></li>
<li>Read the top of a company Jenkinsfile and <b>predict which stage is skipped</b></li>
</ul>
${box('First week of the internship', 'Your mentor: “I merged to main, why is the Deploy stage <b>grey</b>?”. There is no error to read — the stage is not red, it was <b>skipped</b>. To answer, read its condition and know which variables Jenkins set for that build.', 'lam')}
${box('Already covered in GitHub Actions 3.5 and 7.2', 'Conditions decide which parts run; overlapping runs must be handled explicitly. Here: four Jenkins directives, on top of the 2.1 skeleton (lab 0.1 + the Multibranch job of 1.4).', '')}` },

  { t: 'Four extra lines on the trip sheet', body: `
${tripMap()}
${two(layers([
    { t: 'pipeline → options', s: 'whole run: timeout, disableConcurrentBuilds, buildDiscarder', i: 'gear', mau: N },
    { t: 'pipeline → parameters', s: 'declared only once, at pipeline level', i: 'list', mau: G },
    { t: 'pipeline → environment', s: 'every step of every stage', i: 'file', mau: O },
  ], { kw: 0 }), layers([
    { t: 'stage → when', s: 'stage level only: does this stage run?', i: 'branch', mau: B },
    { t: 'stage → options', s: 'a subset: timeout, retry, timestamps, skipDefaultCheckout', i: 'gear', mau: N },
    { t: 'stage → environment', s: 'only the steps of this stage', i: 'file', mau: O },
  ], { kw: 0 }))}` },

  { t: 'The lesson file (1/3): options to environment', body: `
${jf(`pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20', daysToKeepStr: '30', artifactNumToKeepStr: '5'))
  }
  parameters {
    choice(name: 'DICH', choices: ['staging', 'production'], description: 'Noi deploy')
    booleanParam(name: 'CHAY_SMOKE', defaultValue: true, description: 'Chay smoke test')
  }
  environment {
    APP_NAME = 'labflow'
    PORT = '3000'
  }`, { fs: 14, hl: [4, 5, 6, 9, 10] })}
<p class="cap" style="margin:0">Lines 1–15. DICH = deploy target (“Noi deploy”); CHAY_SMOKE = run the smoke test. Not run on Jenkins — simulated below by reading this file.</p>
${cmp(['Line', 'In plain words', 'Line', 'In plain words'], [
    ['timeout(time: 15, …)', 'A run longer than 15 minutes is stopped.', 'buildDiscarder(…)', 'The rule for throwing away old history.'],
    ['disableConcurrentBuilds()', 'Two runs of this job never overlap.', "choice(name: 'DICH', …)", 'A drop-down; the <b>first value is the default</b>.'],
  ], { fs: 17, hm: ['#404040', B, '#404040', B] })}` },

  { t: 'The lesson file (2/3): Install, Test, Smoke', body: `
${two(jf(`  stages {
    stage('Install') {
      steps {
        retry(3) {
          sh 'npm ci'
        }
      }
    }
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }`, { fs: 16, hl: [4] }), jf(`    stage('Smoke') {
      when {
        expression { params.CHAY_SMOKE }
      }
      options {
        timeout(time: 2, unit: 'MINUTES')
      }
      environment {
        PORT = '20430'
      }
      steps {
        sh './ci/smoke.sh'
      }
    }`, { fs: 16, hl: [2, 3, 5, 6, 8, 9] }))}
<p class="cap" style="margin:0">Lines 16–42. Smoke uses all three stage-level directives: a when, its own 2-minute timeout, and its own PORT.</p>
${flow([
    { t: 'Install', s: 'retry(3) around npm ci', mau: B },
    { t: 'Test', s: 'always', mau: O },
    { t: 'Smoke', s: 'if params.CHAY_SMOKE', mau: G },
    { t: 'Deploy staging', s: 'main + DICH = staging', mau: N },
    { t: 'Deploy production', s: 'tag v* + DICH = production', mau: R },
  ], { h: 96, fs: 17 })}` },

  { t: 'The lesson file (3/3): two deploy stages', body: `
${two(jf(`    stage('Deploy staging') {
      when {
        branch 'main'
        equals expected: 'staging', actual: params.DICH
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }`, { fs: 13, hl: [3, 4] }), jf(`    stage('Deploy production') {
      when {
        tag 'v*'
        equals expected: 'production', actual: params.DICH
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
}`, { fs: 13, hl: [3, 4] }))}
${jf(`#!/usr/bin/env bash
# FAKE deploy: only prints what it would do. DICH comes from the pipeline parameter.
set -euo pipefail
case "\${DICH:?chua dat DICH}" in
  staging | production)
    echo "DEPLOY GIA \${APP_NAME:-labflow} -> $DICH (ban \${TAG_NAME:-\${GIT_COMMIT:-local}})"
    ;;
  *)
    echo "DICH khong hop le" >&2
    exit 2
    ;;
esac`, { fs: 13, lang: 'bash' })}
<p class="cap" style="margin:0">Lines 43–62: conditions one after another must <b>all</b> be true. <b>ci/deploy-gia.sh</b>: “DEPLOY GIA” = fake deploy, “chua dat DICH” = DICH not set, “khong hop le” = invalid. Real deploy: chapters 8–9.</p>` },

  { t: 'when: the conditions you will meet', body: `
${cmp(['Condition', 'True when', 'Note'], [
    ["<code>branch 'main'</code>", 'The branch being built matches the pattern', '<b>Works only in a Multibranch Pipeline</b>'],
    ["<code>tag 'v*'</code>", 'The TAG_NAME variable matches', 'An empty pattern behaves like buildingTag()'],
    ['<code>buildingTag()</code>', 'The build is building a Git tag', ''],
    ['<code>changeRequest()</code>', 'Building a pull request / merge request', "Filterable, e.g. changeRequest target: 'main'"],
    ["<code>changeset 'docs/**'</code>", 'A changed file matches', "Based on this build's list of changes"],
    ["<code>environment name: 'X', value: 'y'</code>", 'Variable X equals y', ''],
    ['<code>equals expected: a, actual: b</code>', 'The two values are equal', ''],
    ['<code>expression { … }</code>', 'The Groovy code returns true', 'The string "false" <b>still counts as true</b>'],
    ["<code>triggeredBy 'TimerTrigger'</code>", 'A schedule started the build', 'Triggers: lesson 2.4'],
    ['<code>not, allOf, anyOf</code>', 'Negation, all, at least one', 'Can be nested'],
  ], { fs: 15.5, kw: 340, hm: ['#404040', B, O] })}
${box('Several side by side = all of them', 'A when block needs at least one condition; several written one after another behave as if wrapped in <b>allOf</b>. Common ones per the Pipeline Syntax page.', 'lam')}` },

  { t: 'Step 1: seven builds, which stages run?', body: `
${stageView(['Install', 'Test', 'Smoke', 'Deploy staging', 'Deploy production'], [
    { n: 'A', note: 'branch main', st: ['ok', 'ok', 'ok', 'ok', 'skip'], t: ['runs', 'runs', 'runs', 'runs', 'skipped'] },
    { n: 'B', note: 'feature/dat-phong', st: ['ok', 'ok', 'ok', 'skip', 'skip'], t: ['runs', 'runs', 'runs', 'skipped', 'skipped'] },
    { n: 'C', note: 'pull request 7', st: ['ok', 'ok', 'ok', 'skip', 'skip'], t: ['runs', 'runs', 'runs', 'skipped', 'skipped'] },
    { n: 'D', note: 'tag v1.2.0, defaults', st: ['ok', 'ok', 'ok', 'skip', 'skip'], t: ['runs', 'runs', 'runs', 'skipped', 'skipped'] },
    { n: 'E', note: 'tag, production', st: ['ok', 'ok', 'ok', 'skip', 'ok'], t: ['runs', 'runs', 'runs', 'skipped', 'runs'] },
    { n: 'F', note: 'main, prod, no smoke', st: ['ok', 'ok', 'skip', 'skip', 'skip'], t: ['runs', 'runs', 'skipped', 'skipped', 'skipped'] },
    { n: 'G', note: 'plain Pipeline job', st: ['ok', 'ok', 'ok', 'skip', 'skip'], t: ['runs', 'runs', 'runs', 'skipped', 'skipped'] },
  ], { rh: 42, nw: 170, fs: 17 })}
<p class="cap" style="margin:0">node 01-when.mjs Jenkinsfile — reads your Jenkinsfile and applies the when rules to seven situations (defaults DICH = staging, CHAY_SMOKE = true). Ignores agents, evaluation order and failing stages. SIMULATION · ${TR}.</p>` },

  { t: 'Four things to notice — and globs', body: `
${icards([
    ['branch', 'A vs B', 'Same file: only main deploys to staging.', B],
    ['tag', 'D vs E', 'A tag alone is not enough — somebody must <b>choose</b> production.', O],
    ['warn', 'F', 'Main + production ⇒ nothing deployed, still <b>green</b>. The clicker may think prod was updated.', R],
    ['search', 'G', 'Plain Pipeline job: no BRANCH_NAME ⇒ the #1 answer to “why is Deploy grey”.', G],
  ], 4)}
${two(cmp(['Pattern', 'Name', 'Result'], [
    ['release/*', 'release/1.0', '<span class="xanh">matches</span>'],
    ['release/*', 'release/1.0/va-loi', '<span class="do">NO match</span>'],
    ['release/**', 'release/1.0/va-loi', '<span class="xanh">matches</span>'],
    ['v*', 'v1.2.0', '<span class="xanh">matches</span>'],
    ['v*', '<b>viet-lai-api</b>', '<span class="do">matches!</span>'],
    ['docs/**', 'docs/api/phong.md', '<span class="xanh">matches</span>'],
    ['**/*.js', 'src/server.mjs', '<span class="do">NO match</span>'],
  ], { fs: 15.5, kw: 100, hm: ['#404040', B, O] }) + `<p class="cap" style="margin:0">01-when.mjs glob block · translated.</p>`,
  jf(`when {
  anyOf {
    branch 'main'
    branch pattern: 'release/\\\\d+\\\\.\\\\d+', comparator: 'REGEXP'
  }
  not { changeRequest() }
}`, { fs: 13 }) +
  box('Ant-style globs, and two silent traps', '<code>*</code> stops at <code>/</code>, <code>**</code> does not; <code>comparator: \'REGEXP\'</code> / <code>\'EQUALS\'</code> to be strict. <code>v*</code> takes viet-lai-api as a version; <code>*.js</code> skips .mjs silently.', 'do2'), 'r46')}` },

  { t: 'Tags, empty changesets, and a false lock', body: `
${icards([
    ['tag', 'Tags do not build themselves', 'Multibranch default (Basic Branch Build Strategies page): build everything <b>except tags</b>. Seeing tags needs <b>Discover tags</b>; building them needs that plugin + a strategy (then branches must be declared again).', B],
    ['list', 'First run: no parameters yet', 'Parameters are recorded on a job only after a run has read the Jenkinsfile (1.4). First you see Build Now (defaults), only afterwards <b>Build with Parameters</b>.', O],
    ['history', 'changeset can be empty', 'It looks at this build’s new commits. A rebuild without new commits ⇒ empty list ⇒ stage skipped. Never the only condition for work that must run.', G],
  ], 3)}
${box('Trap — treating when as the lock that protects production', 'The condition lives in the Jenkinsfile of the <b>branch being built</b>; whoever can push the branch can edit that line. <b>when prevents running by mistake, not by intent.</b> Permissions live outside the file: who may push branches and tags, production keys in a separate job or folder (lesson 1.4, chapter 4). Many teams keep tags manual on purpose: production needs a person to click.', 'do2')}` },

  { t: 'When is when evaluated? beforeAgent', body: `
${flow([
    { t: '1 · Stage options', s: 'e.g. stage timeout starts', mau: N },
    { t: '2 · input', s: 'if present, wait for a person', mau: P },
    { t: '3 · Stage agent', s: 'get a machine, an executor', mau: B },
    { t: '4 · when', s: 'evaluated HERE by default', mau: R },
    { t: '5 · steps', s: 'only if when is true', mau: G },
  ], { h: 100, fs: 17 })}
${two(jf(`stage('Build anh') {
  agent { label 'docker' }
  when {
    beforeAgent true
    branch 'main'
  }
  steps {
    echo 'chi xin may "docker" khi dang o main'
  }
}`, { fs: 15, hl: [4] }) + `<p class="cap" style="margin:0">Not run (needs Jenkins). The echo: “only ask for the docker machine on main”.</p>`,
    cmp(['Switch', 'Evaluates when…'], [
      ['beforeAgent true', 'before getting a machine'],
      ['beforeInput true', 'before asking for approval'],
      ['beforeOptions true', 'even before options'],
    ], { fs: 18, kw: 200, hm: ['#404040', B] }) +
    box('Precedence and scope', 'beforeOptions &gt; beforeInput &gt; beforeAgent. Matters only when the stage has <b>its own agent</b> — in the lesson file the machine is already allocated at the top.', 'lam'), 'r46')}` },

  { t: 'environment: how a variable reaches sh', body: `
${cmp(['02-bien.mjs', 'Output (sh runs for real; merging the levels is simulated)'], [
    ['1 · what each stage sees', '<code>Test&nbsp;&nbsp;</code> APP_NAME=labflow <b>PORT=3000</b> DICH=staging<br><code>Smoke</code> APP_NAME=labflow <b>PORT=20430</b> DICH=staging'],
    ['2 · export in one sh step', 'step 1: BAN=abc123 &nbsp;·&nbsp; step 2: <span class="do">BAN=&lt;empty&gt;</span>'],
    ['3 · CHAY_SMOKE=false as text', 'asked “has a value?” → <span class="do">YES</span> &nbsp;·&nbsp; compared with true → SKIPPED'],
  ], { fs: 17, kw: 260, hm: ['#404040', B] })}
<p class="cap" style="margin:0">${TR}. Read in Groovy with <code>env.NAME</code>, in shell with <code>$NAME</code>. Jenkins also sets BUILD_NUMBER, BRANCH_NAME (multibranch), GIT_COMMIT.</p>
${two(layers([
    { t: '1 · Inner overrides outer', s: 'Smoke sees PORT=20430, Test still sees 3000', i: 'layers', mau: B },
    { t: '2 · Every sh is a new shell', s: 'export is gone next step — use environment, withEnv or one sh block', i: 'term', mau: O },
  ], { kw: 0 }), layers([
    { t: '3 · Env variables are TEXT', s: '"false" is still non-empty — compare it with "true"', i: 'file', mau: R },
    { t: '4 · Interpolation pastes text', s: 'once pasted, a ; inside the value starts a new command', i: 'warn', mau: P },
  ], { kw: 0 }))}` },

  { t: 'A typed parameter can run commands', body: `
${vsd(`<p style="margin:0 0 6px;font-size:19px">Groovy double quotes paste the value into the command (simulated by string concatenation):</p>` +
      sh(`ghi chu: sua loi
LENH-LA-DA-CHAY`, { title: "value: sua loi; echo LENH-LA-DA-CHAY", fs: 16 }) +
      `<p style="margin:6px 0 0;font-size:19px">The <code>;</code> opened a <b>second command</b> on the agent.</p>`,
    `<p style="margin:0 0 6px;font-size:19px">Single quotes: the command stays fixed, the shell reads <code>"$GHI_CHU"</code> itself:</p>` +
      sh(`ghi chu: sua loi; echo LENH-LA-DA-CHAY`, { title: "same value, read by the shell", fs: 16 }) +
      `<p style="margin:6px 0 0;font-size:19px">Printed as text. Nothing extra ran.</p>`,
    "✗ sh \"echo ${params.GHI_CHU}\"", '✓ single quotes: the shell reads "$GHI_CHU"')}
${two(box('Attacker’s angle', 'Anyone allowed to press Build can type into a parameter box; branch names are chosen by whoever pushes. Defence: sh in <b>single quotes</b>; for a few fixed values use <b>choice</b> and still check with <code>case</code>, as deploy-gia.sh does. Secrets leaking via interpolation: lesson 4.3.', 'do2'),
      cmp(['02-bien.mjs part 5', 'Result'], [
        ['shellcheck ci/deploy-gia.sh', 'exit 0'],
        ['DICH=staging', 'exit 0 · DEPLOY GIA labflow -&gt; staging (ban local)'],
        ['DICH=prod', '<span class="do">exit 2</span> · DICH khong hop le'],
      ], { fs: 16, kw: 200, hm: ['#404040', G] }))}
<p class="cap" style="margin:0">“ghi chu” = note; “LENH-LA-DA-CHAY” = strange command ran. Program output, ${TR} where it was Vietnamese.</p>` },

  { t: 'Setting variables during the run', body: `
${jf(`steps {
  script {
    env.BAN = sh(returnStdout: true, script: 'git rev-parse --short HEAD').trim()
  }
  withEnv(['NODE_ENV=test']) {
    sh 'echo "ban $BAN, che do $NODE_ENV"'
  }
}`, { fs: 15, hl: [3, 5] })}
<p class="cap" style="margin:0">Two ways you will meet in older code. Not run (needs Jenkins). “ban …, che do …” = version …, mode ….</p>
${icards([
    ['term', 'sh(returnStdout: true …)', 'Captures what a command prints; needs <code>.trim()</code>. A Groovy assignment ⇒ inside <code>script { }</code>.', B],
    ['layers', 'withEnv([…])', 'Sets variables for one block only.', O],
    ['key', "credentials('id')", 'A secret from the Jenkins store (4.2). <b>Never</b> NAME = \'password\': the Jenkinsfile is in Git.', R],
  ], 3)}
${vsd(`<p style="margin:0;font-size:19px">${c('when { expression { env.CHAY_SMOKE } }')} runs <b>even when the value is false</b>: "0" or "false" still evaluates to true.</p>`,
    `<p style="margin:0;font-size:19px">${c('params.CHAY_SMOKE')} is a real true/false. Through env it is text: ${c("env.CHAY_SMOKE == 'true'")}.</p>`, '✗ Trap (Pipeline Syntax page)', '✓ Right')}` },

  { t: 'parameters: asking the person who clicks', body: `
${cmp(['Type', 'Declaration example', 'What the user sees'], [
    ['string', "<code>string(name: 'GHI_CHU', defaultValue: '')</code>", 'One-line box'],
    ['text', "<code>text(name: 'MO_TA', defaultValue: '')</code>", 'Multi-line box'],
    ['booleanParam', "<code>booleanParam(name: 'CHAY_SMOKE', defaultValue: true)</code>", 'Checkbox'],
    ['choice', "<code>choice(name: 'DICH', choices: ['staging', 'production'])</code>", 'Drop-down list'],
    ['password', "<code>password(name: 'MA', defaultValue: '')</code>", 'Masked box. <b>Not</b> a replacement for the credentials store'],
  ], { fs: 17.5, kw: 150, hm: ['#404040', B, O] })}
${two(box('Read and exported', 'Read with <code>params.NAME</code>. Parameters are also exported as <b>environment variables</b> when the build starts, so a script reads <code>$DICH</code> with nothing passed — that is why deploy-gia.sh uses DICH directly.', 'lam'),
      box('The very first run', 'The docs read do not say what params holds then — do not guess. Make “empty” mean <b>nothing dangerous</b>: production is safe (empty ≠ \'production\'); smoke is not (empty skips it). For a safety gate prefer <code>BO_SMOKE</code> and <code>params.BO_SMOKE != true</code>.', 'do2'))}` },

  { t: 'options: timeout and retry', body: `
${cmp(['03-thu-lai.mjs', 'Attempts', 'Result', 'Meaning'], [
    ['A · retry(3), flaky (fails twice)', 'exit 1 · exit 1 · ok', '<span class="xanh">SUCCESS</span>', 'a flaky failure is rescued'],
    ['B · retry(3), real bug in code', 'exit 1 · exit 1 · exit 1', '<span class="do">FAILURE</span>', 'the bad news only arrives 3× later'],
    ['C · timeout(1s) outside retry(3)', 'exit 1 · <b>timed out</b>', '<span style="color:#888;font-weight:700">ABORTED</span>', 'one shared budget, gone in try 2'],
    ['D · retry(3) outside timeout(1s)', 'exit 1 · exit 1 · exit 1', '<span class="do">FAILURE</span>', 'a clock per try ⇒ up to ~3× as long'],
    ['E · retry(3) around a “deploy”', 'exit 1 × 3', '<span class="do">FAILURE</span>', '<b>migration ran 3 times</b>'],
  ], { fs: 16, kw: 290, hm: ['#404040', B, O, G] })}
<p class="cap" style="margin:0">Child processes and clocks are real; retry / timeout simulated. macOS arm64, Node 26.8.1 · ${TR}.</p>
${two(clocks(),
    box('Read the numbers', '<b>retry(3) = three runs in total</b> (step source), not 1 + 3. timeout unit defaults to MINUTES; <code>activity: true</code> = too long without log output.', 'lam') +
    box('Not checked here', 'Retry when an <b>inner</b> timeout fires? The retry page: always, except user aborts — confirm on your Jenkins.', 'do2'))}` },

  { t: 'Retry only what is safe to repeat', body: `
${two(jf(`retry(count: 2, conditions: [agent(), nonresumable()]) {
  node('linux') {
    checkout scm
    sh './ci/test.sh'
  }
}`, { fs: 15 }) + `<p class="cap" style="margin:0">Scripted form, not run (needs Jenkins). Conditions retry only certain failures — <code>agent()</code> = likely infrastructure trouble.</p>`,
    icards([
      ['check', 'Wrap narrowly', 'Only the command that depends on the network and is <b>idempotent</b>: npm ci, a download.', G],
      ['x', 'Never wrap a deploy', 'A half-finished deploy, a migration run again.', R],
    ], 1), 'r64')}
${vsd(jf(`options {
  retry(3)
}`, { fs: 16 }) + '<p style="margin:6px 0 0;font-size:19px">“To be safe” at the top: re-runs the <b>whole pipeline</b>, half-finished deploy included. A flaky test gets painted green and nobody fixes it.</p>',
      jf(`retry(3) {
  sh 'npm ci'
}`, { fs: 16 }) + '<p style="margin:6px 0 0;font-size:19px">As in the lesson file: only the network-bound install.</p>', '✗ Trap', '✓ Right')}` },

  { t: 'disableConcurrentBuilds: queue or abort?', body: `
${gantt()}
${cmp(['Kind of work', 'Choose', 'Why'], [
    ['Test-only pipeline / job', '<code>abortPrevious: true</code>', 'Feature branches, PRs: nobody needs the old commit’s result'],
    ['Deploy, migration', 'Queue (default)', 'Cutting in the middle leaves a half-old, half-new system'],
    ['Several jobs, one target', '<code>lock</code> (lesson 0.8)', 'disableConcurrentBuilds cannot see other jobs'],
  ], { fs: 16, kw: 240, hm: ['#404040', B, O] })}` },

  { t: 'buildDiscarder: count, age, branches', body: `
${two(cmp(['Build', 'Age', 'Result', "num '4' · days '30'"], [
    ['#6', '0 days', 'FAILURE', 'keep'],
    ['#5', '2 days', 'FAILURE', 'keep'],
    ['#4', '10 days', 'FAILURE', 'keep'],
    ['#3', '40 days', 'FAILURE', '<span class="do">DELETE (too old)</span>'],
    ['#2', '45 days', 'SUCCESS', '<span class="xanh">keep — protected: last success</span>'],
    ['#1', '90 days', 'FAILURE', '<span class="do">DELETE (count + age)</span>'],
  ], { fs: 15.5, kw: 50, hm: ['#404040', '#404040', '#404040', B] }),
    cmp(['Build', "num '2' · days '365'"], [
      ['#6', 'keep'], ['#5', 'keep'], ['#4', '<span class="do">DELETE (count)</span>'], ['#3', '<span class="do">DELETE (count)</span>'],
      ['#2', '<span class="xanh">keep — protected</span>'], ['#1', '<span class="do">DELETE (count)</span>'],
    ], { fs: 15.5, kw: 50, hm: ['#404040', O] }), 'r64')}
${diskBars()}
<p class="cap" style="margin:0">05-giu-dia.mjs, rules read from LogRotator.java · ${TR}. Breaking <b>either</b> rule is enough to be deleted. Multibranch: each branch is a job with its own history. buildDiscarder does not clean agent workspaces or Docker images; deleted branches go by the Orphaned Item Strategy, after a rescan.</p>` },

  { t: 'On a real Jenkins', body: `
${sh(`cd jgc-lab/labflow
git switch bai-2-1     # the branch that already has package-lock.json from lesson 2.1
git switch -c bai-2-2
cp ../b22/Jenkinsfile Jenkinsfile
mkdir -p ci
cp ../b22/ci/deploy-gia.sh ci/
git add Jenkinsfile ci/deploy-gia.sh
git update-index --chmod=+x ci/deploy-gia.sh
git commit -m "ci: when, parameters, options"
git push -u origin bai-2-2

# after adding "Discover tags" to the job's branch source
git tag v0.2.0
git push origin v0.2.0`, { title: 'reference — Multibranch job labflow-nhanh (not run in the lesson)', fs: 12.5 })}
${two(steps([
      '<b>bai-2-2</b>: Install, Test, Smoke; both Deploy skipped',
      'Tag <b>v0.2.0</b>: a child job that does not start itself',
      'Build once (default staging): both Deploy still skipped',
      'Build with Parameters → production: only Deploy production — <code>DEPLOY GIA labflow -&gt; production (ban v0.2.0)</code>',
    ]),
    box('You should see — first-run caveat', 'Press Scan Multibranch Pipeline Now. If Smoke / Deploy staging is skipped on the run that first reads parameters, run once more with Build with Parameters (defaults). Merge into main to see Deploy staging run.', 'do2'), 'r64')}` },

  { t: 'Port 20430: two branches can collide', body: `
${flow([
    { t: '1 · main runs Smoke', s: 'a good app holds port 20430', mau: G },
    { t: '2 · bai-2-2 runs Smoke', s: 'its app cannot open the port, dies', mau: R },
    { t: '3 · curl calls 20430', s: 'main’s app answers ⇒ SMOKE OK', mau: O },
  ], { h: 100, fs: 19 })}
<p class="cap" style="margin:0">disableConcurrentBuilds locks per branch, so both can be on one agent with ≥ 2 executors — a broken version reported as a <b>false green</b> (the shared-port trap of lesson 1.2).</p>
${two(jf(`stage('Smoke') {
  // when, options, environment: unchanged
  steps {
    sh 'PORT=$((20430 + EXECUTOR_NUMBER)) ./ci/smoke.sh'
  }
}`, { fs: 14.5 }) + box('Option 1 · one port per executor', 'Executor 0 → 20430, executor 1 → 20431; reserve a range. Not enough if two nodes share a machine. BUILD_NUMBER alone fails: main #3 and bai-2-2 #3 share a number.', 'lam'),
    jf(`steps {
  lock('smoke-port-20430') {
    sh './ci/smoke.sh'
  }
}`, { fs: 14.5 }) + box('Option 2 · a lock (Lockable Resources)', 'Works only if all jobs request the same name; runs wait for each other even on different machines — and waiting counts against Smoke’s 2-minute limit.', ''))}
<p class="cap" style="margin:0">Neither snippet is run in the lesson — they need Jenkins.</p>` },

  { t: 'What if… and cuongthai.com', body: two(
    cmp(['What if', 'Then'], [
      ['All grey after Test?', 'Not when: an earlier stage may have failed — check the overall status first'],
      ['Skip after yellow?', '<code>options { skipStagesAfterUnstable() }</code> (unstable: lesson 2.5)'],
      ['Timestamps?', '<code>options { timestamps() }</code> to find the slow step (Timestamper plugin)'],
      ['No resume?', 'Controller restarts mid-deploy ⇒ <code>options { disableResume() }</code>'],
      ['Approval?', '<b>input</b> (lesson 9.2) — choosing a parameter is not an approval'],
    ], { fs: 17, kw: 170, hm: ['#404040', B] }),
    icards([
      ['fire', '03/07 and 06/07/2026', 'Two push-triggered deploy workflows raced: feed 500, then a dead backend container — two <b>different</b> workflows, exactly what disableConcurrentBuilds cannot block.', R],
      ['sync', '19–20/08/2026 app releases', 'Queueing does not prevent duplicate work: the queued run still builds over the same release ⇒ check “is this version published?”.', O],
      ['term', 'deploy-nha.sh today', '“when” = a person pressing Enter, “parameters” = arguments, “buildDiscarder” = scheduled disk cleanup. Missing for free: a lock, a who-deployed-what history.', B],
    ], 1), 'r46') },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['clock', 'timeout + buildDiscarder', 'In nearly every pipeline, often from a shared template or library.', B],
      ['branch', 'Written conventions', 'Which branch → staging, which tag pattern → production, who may push tags.', O],
      ['key', 'Production behind people', 'An approver and separately stored credentials — not one when line.', R],
      ['eye', 'Conditions are reviewed', 'Changing a deploy condition changes the release process.', G],
    ], 4)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'environment vs parameters? → written in the file (or credentials) vs supplied when triggered; env.X / params.X. <span class="do">Not</span> “a boolean param is boolean in env”.'],
      ['Intern', 'Deploy only from main? → <code>when { branch \'main\' }</code> in a Multibranch job; a plain Pipeline job has no BRANCH_NAME.'],
      ['1–2 yrs', 'retry? → only temporary failures, idempotent operations, wrapped narrowly, with a timeout; retrying flaky tests hides race conditions.'],
      ['3+ yrs', 'Two teams, one environment? → shared lock named after the environment or a single deploy path + “already live?” check; not abortPrevious mid-migration.'],
    ], { fs: 17, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>when</b> decides whether a stage runs; skipped does not turn the build red</li>
<li><b>branch</b> needs Multibranch; <b>tags</b> are not built automatically by default</li>
<li>Env variables are <b>text</b>; every sh is a <b>new shell</b>; keep sh commands <b>single-quoted</b></li>
<li><b>retry(3)</b> = three runs; wrap only what is safe to repeat</li>
<li><b>disableConcurrentBuilds</b>: per job — queue, or abort the old run with abortPrevious</li>
<li><b>buildDiscarder</b> deletes past the count <b>or</b> the age, except protected builds</li>
</ul>
${box('Next', '<b>2.3 — parallel and matrix</b>: run lint and test at the same time, and fan one stage out over Node versions and operating systems.', 'lam')}` },
]);
