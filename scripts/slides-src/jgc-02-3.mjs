/**
 * jgc-02-3 — Jenkins & GitLab CI · Chapter 2 · Lesson 2.3 "parallel and matrix" (slide EN, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci/s02-*.mjs › jgc-2-3-song-song (bản EN: slide-jgc/src/jgc-2-3-song-song.txt).
 * Mã/lệnh chép nguyên từ bài. Output TIẾNG VIỆT của 01-chay-that / 02-chung-cho / 03-no-o / 04-mui-gio / 05-lich ⇒ vẽ lại
 * thành hình/bảng tiếng Anh, đúng từng số ("Vietnamese output translated"). Lệnh cần Jenkins ⇒ "reference"/"not run".
 */
import { lamDeck, jf, sh, two, box, c, ic, icards, cmp, layers, flow, stageView, vsd, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-02-3', code: 'JGC 2.3', title: 'parallel and matrix', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const MK = (id, m = N) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${m}"/></marker>`;
const TR = 'Vietnamese output translated';
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Lần lượt vs song song (sơ đồ, không số đo). */
const seqPar2 = () => {
  const W = 1110, H = 250;
  const bx = (x, y, w, t, m) => `<rect x="${x}" y="${y}" width="${w}" height="38" rx="8" fill="${hx(m)}1a" stroke="${m}" stroke-width="2"/><text x="${x + w / 2}" y="${y + 25}" text-anchor="middle" font-size="18" font-weight="700" fill="${m}">${t}</text>`;
  const A = (x1, y1, x2, y2) => `<path d="M${x1},${y1} C${(x1 + x2) / 2},${y1} ${(x1 + x2) / 2},${y2} ${x2},${y2}" fill="none" stroke="${N}" stroke-width="2.4" marker-end="url(#sp)"/>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('sp')}</defs>`;
  s += `<text x="0" y="18" font-size="17" font-weight="800" fill="#404040">Sequential: Lint → Test → Scan → Package</text>`;
  s += bx(0, 30, 170, 'Lint', B) + bx(196, 30, 330, 'Test', O) + bx(552, 30, 230, 'Scan', P) + bx(808, 30, 130, 'Package', G);
  s += A(171, 49, 193, 49) + A(527, 49, 549, 49) + A(783, 49, 805, 49);
  s += `<text x="948" y="55" font-size="16" fill="#666">= sum of four</text>`;
  s += `<text x="0" y="118" font-size="17" font-weight="800" fill="#404040">Parallel: [Lint | Test | Scan] → Package</text>`;
  s += bx(0, 130, 170, 'Lint', B) + bx(0, 172, 330, 'Test', O) + bx(0, 214, 230, 'Scan', P) + bx(370, 172, 130, 'Package', G);
  s += A(171, 149, 366, 191) + A(331, 191, 366, 191) + A(231, 233, 366, 191);
  s += `<text x="520" y="196" font-size="16" fill="#666">= the longest branch + Package, only if all three have a slot</text>`;
  return s + '</svg>';
};

/* 01-chay-that: bốn lượt, thanh theo giây thật. */
const rounds = () => {
  const R0 = [
    ['1 · sequential', [['Lint', 0, 1.4, 'ok'], ['Test', 1.4, 4.5, 'ok'], ['Quet', 4.5, 6.8, 'ok']], '6.8 s'],
    ['2 · parallel', [['Lint', 0, 1.1, 'ok'], ['Test', 0, 3.1, 'ok'], ['Quet', 0, 2.0, 'ok']], '3.1 s'],
    ['3 · parallel, Lint fails at 1 s, no failFast', [['Lint', 0, 1.0, 'fail'], ['Test', 0, 3.1, 'ok'], ['Quet', 0, 2.0, 'ok']], '3.1 s'],
    ['4 · parallel, Lint fails at 1 s, failFast true', [['Lint', 0, 1.0, 'fail'], ['Test', 0, 1.0, 'abort'], ['Quet', 0, 1.0, 'abort']], '1.0 s'],
  ];
  const W = 640, lx = 60, sc = 62, gh = 22 + 3 * 19 + 10;
  const col = { ok: [G, '#e3f4e9'], fail: [R, '#fbe1de'], abort: ['#999', '#f0f0f0'] };
  let s = `<svg viewBox="0 0 ${W} ${4 * gh + 4}" width="${W}" height="${4 * gh + 4}" font-family="Arial">`;
  R0.forEach(([t, bars, tong], g) => {
    const y0 = g * gh;
    s += `<text x="0" y="${y0 + 15}" font-size="15" font-weight="800" fill="#404040">${xe(t)}</text><text x="${W}" y="${y0 + 15}" text-anchor="end" font-size="15" font-weight="800" fill="${B}">total ${tong}</text>`;
    bars.forEach(([n, a, b, k], i) => {
      const y = y0 + 22 + i * 19, [m, f] = col[k];
      s += `<text x="${lx - 8}" y="${y + 13}" text-anchor="end" font-size="13" fill="#555">${n}</text>`;
      s += `<rect x="${lx + a * sc}" y="${y}" width="${(b - a) * sc}" height="16" rx="4" fill="${f}" stroke="${m}" stroke-width="1.5"/>`;
      s += `<text x="${lx + b * sc + 6}" y="${y + 13}" font-size="13" font-weight="700" fill="${m}">${k === 'abort' ? 'aborted ' : k === 'fail' ? 'red ' : ''}${b - a < 0.05 ? '' : (b - a).toFixed(1)}${k === 'ok' && n ? ' s' : ' s'}</text>`;
    });
  });
  return s + '</svg>';
};

/* Hai nhánh chung một thư mục vs mỗi nhánh một thư mục. */
const dirFig = () => {
  const W = 1110, H = 150;
  const br = (x, y, t, m) => `<rect x="${x}" y="${y}" width="150" height="40" rx="9" fill="${hx(m)}14" stroke="${m}" stroke-width="2"/><text x="${x + 75}" y="${y + 26}" text-anchor="middle" font-size="17" font-weight="700" fill="${m}">${t}</text>`;
  const dir = (x, y, t, sub, m) => `<rect x="${x}" y="${y}" width="230" height="58" rx="9" fill="#fff" stroke="${m}" stroke-width="2"/>` + ic('folder', { x: x + 10, y: y + 15, s: 28, m }) +
    `<text x="${x + 46}" y="${y + 25}" font-family="Menlo,monospace" font-size="15" font-weight="700" fill="${m}">${t}</text><text x="${x + 46}" y="${y + 45}" font-family="Menlo,monospace" font-size="13" fill="#555">${sub}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK('df', R)}${MK('dg', G)}</defs>`;
  s += `<text x="0" y="16" font-size="16" font-weight="800" fill="${R}">A · one shared directory (parallel without its own agent)</text>`;
  s += br(0, 30, 'test-node', B) + br(0, 90, 'test-api', P) + dir(250, 50, 'ket-qua/', 'bao-cao.txt', R);
  s += `<path d="M150,50 C200,50 210,70 246,74" fill="none" stroke="${R}" stroke-width="2.2" marker-end="url(#df)"/><path d="M150,110 C200,110 210,90 246,86" fill="none" stroke="${R}" stroke-width="2.2" marker-end="url(#df)"/>`;
  s += `<text x="0" y="146" font-size="14" fill="${R}">both delete it first, then write their own report</text>`;
  s += `<text x="580" y="16" font-size="16" font-weight="800" fill="${G}">B · one directory each (own agent per stage)</text>`;
  s += br(580, 30, 'test-node', B) + br(580, 90, 'test-api', P) + dir(860, 22, 'workspace/', 'ket-qua/…', G) + dir(860, 86, 'workspace@2/', 'ket-qua/…', G);
  s += `<path d="M730,50 H856" stroke="${G}" stroke-width="2.2" marker-end="url(#dg)"/><path d="M730,110 C790,110 800,115 856,115" fill="none" stroke="${G}" stroke-width="2.2" marker-end="url(#dg)"/>`;
  return s + '</svg>';
};

/* Lưới ô ma trận 2 × 3 (03-no-o). */
const grid = () => {
  const cols = ['Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'], rows = ['22', '24'];
  const ex = { '24|Asia/Ho_Chi_Minh': 1, '24|UTC': 1 };
  const W = 546, lx = 100, cw = 144, rh = 70, hh = 42;
  let s = `<svg viewBox="0 0 ${W} ${hh + 2 * (rh + 8) + 26}" width="${W}" height="${hh + 2 * (rh + 8) + 26}" font-family="Arial">`;
  s += `<text x="0" y="28" font-size="14" font-weight="800" fill="#777">NODE_BAN ↓ · MUI_GIO →</text>`;
  cols.forEach((t, i) => { s += `<rect x="${lx + i * (cw + 6)}" y="0" width="${cw}" height="${hh - 8}" rx="6" fill="#404040"/><text x="${lx + i * (cw + 6) + cw / 2}" y="${hh / 2 + 2}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${t}</text>`; });
  rows.forEach((r, j) => {
    const y = hh + j * (rh + 8);
    s += `<rect x="0" y="${y}" width="${lx - 12}" height="${rh}" rx="8" fill="#fff7ef" stroke="${O}" stroke-width="1.6"/><text x="${(lx - 12) / 2}" y="${y + rh / 2 + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="${N}">Node ${r}</text>`;
    cols.forEach((t, i) => {
      const x = lx + i * (cw + 6), e = ex[`${r}|${t}`];
      s += `<rect x="${x}" y="${y}" width="${cw}" height="${rh}" rx="8" fill="${e ? '#f0f0f0' : '#e3f4e9'}" stroke="${e ? '#aaa' : G}" stroke-width="1.8"${e ? ' stroke-dasharray="6 4"' : ''}/>`;
      if (e) s += `<line x1="${x + 10}" y1="${y + 10}" x2="${x + cw - 10}" y2="${y + rh - 10}" stroke="#bbb" stroke-width="2"/><text x="${x + cw / 2}" y="${y + rh / 2 + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#888">EXCLUDED</text>`;
      else s += `<text x="${x + cw / 2}" y="${y + 30}" text-anchor="middle" font-size="18" font-weight="800" fill="${G}">runs</text><text x="${x + cw / 2}" y="${y + 54}" text-anchor="middle" font-family="Menlo,monospace" font-size="14" fill="#444">agent: node${r}</text>`;
    });
  });
  s += `<text x="0" y="${hh + 2 * (rh + 8) + 20}" font-size="15" fill="#555">2 values × 3 values = 6 combinations · <tspan font-weight="800" fill="${G}">4 cells left</tspan></text>`;
  return s + '</svg>';
};

/* 05-lich: lịch theo số executor, hai cách viết — mỗi hàng 3 làn (Lint/Test/Quet) + Dong goi. */
const execGantt = () => {
  const data = [
    ['agent none at the top of the pipeline', [
      [1, [['Lint', 0, 2], ['Test', 2, 8], ['Quet', 8, 11]], 12], [2, [['Lint', 0, 2], ['Test', 0, 6], ['Quet', 2, 5]], 7],
      [3, [['Lint', 0, 2], ['Test', 0, 6], ['Quet', 0, 3]], 7], [4, [['Lint', 0, 2], ['Test', 0, 6], ['Quet', 0, 3]], 7]]],
    ['agent { label } at the top, branches also ask', [
      [1, null, 0], [2, [['Lint', 0, 2], ['Test', 2, 8], ['Quet', 8, 11]], 12],
      [3, [['Lint', 0, 2], ['Test', 0, 6], ['Quet', 2, 5]], 7], [4, [['Lint', 0, 2], ['Test', 0, 6], ['Quet', 0, 3]], 7]]],
  ];
  const M = { Lint: B, Test: O, Quet: P };
  const W = 1110, lx = 120, sc = 50, ln = 8, rh = 3 * ln + 3, gh = 22 + 4 * (rh + 3) + 2;
  const H = 18 + 2 * gh + 18;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  let lx2 = lx;
  [['Lint', B], ['Test', O], ['Quet', P], ['Dong goi', G]].forEach(([t, m]) => { s += `<rect x="${lx2}" y="2" width="16" height="12" rx="3" fill="${hx(m)}40" stroke="${m}"/><text x="${lx2 + 22}" y="13" font-size="13" fill="#444">${t}</text>`; lx2 += 100; });
  data.forEach(([t, rows], g) => {
    const y0 = 18 + g * gh;
    s += `<text x="0" y="${y0 + 16}" font-size="16" font-weight="800" fill="${g ? R : G}">${xe(t)}</text>`;
    rows.forEach(([e, bars, tong], i) => {
      const y = y0 + 22 + i * (rh + 3);
      s += `<text x="${lx - 10}" y="${y + rh / 2 + 5}" text-anchor="end" font-size="15" font-weight="700" fill="#b85a2b">${e} executor${e > 1 ? 's' : ''}</text>`;
      s += `<rect x="${lx}" y="${y}" width="${13 * sc}" height="${rh}" fill="#fafafa" stroke="#e8e8e8"/>`;
      if (!bars) { s += `<text x="${lx + 10}" y="${y + rh / 2 + 5}" font-size="15" font-weight="800" fill="${R}">DEADLOCK — all three branches wait for the slot this very build holds</text>`; return; }
      bars.forEach(([n, a, b], k) => {
        s += `<rect x="${lx + a * sc + 1}" y="${y + 2 + k * ln}" width="${(b - a) * sc - 2}" height="${ln - 1}" rx="2" fill="${hx(M[n])}55" stroke="${M[n]}" stroke-width="1"/>`;
      });
      s += `<rect x="${lx + (tong - 1) * sc + 1}" y="${y + 2}" width="${sc - 2}" height="${rh - 4}" rx="3" fill="#e3f4e9" stroke="${G}" stroke-width="1.5"/>`;
      s += `<text x="${lx + 13 * sc + 12}" y="${y + rh / 2 + 5}" font-size="14" fill="#333">${bars.map(([n, a, b]) => `${n} ${a}→${b}`).join(', ')} · done at minute <tspan font-weight="800" fill="${tong === 7 ? G : R}">${tong}</tspan></text>`;
    });
  });
  for (let t = 0; t <= 13; t += 1) s += `<text x="${lx + t * sc}" y="${H - 3}" text-anchor="middle" font-size="12" fill="#999">${t}</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 2 — Declarative Jenkinsfile', bai: '2.3' }, [
  { cover: true, t: 'parallel and matrix', sub: 'Faster only when there are free executors<br>and the branches stay out of each other’s way.' },

  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>Run <b>lint, test and scan</b> at the same time</li>
<li>Try one code base on several <b>versions and time zones</b> — no stage copied six times</li>
<li>Know what happens to the other branches when <b>one fails</b></li>
<li>Explain why “parallel” sometimes saves <b>no time at all</b></li>
</ul>
${box('First week of the internship', '“Too slow — run those checks in parallel.” You wrap three stages in parallel: total unchanged, the agent has <b>one executor</b>. Or worse: green one day, red the next — two branches <b>overwrite each other’s files</b>.', 'lam')}
${box('Already covered in GitHub Actions 2.5', 'Matrix + fail-fast. Jenkins differs: <b>failFast is off by default</b>; whether a branch gets its own machine is up to you.', '')}` },

  { t: 'One trip versus several at once', body: `
${icards([
    ['pipe', 'parallel', 'Dispatch sends three cars on three errands at once — faster only if three seats are really free.', B],
    ['branch', 'branch (of parallel)', 'One of the pieces of work running together. <b>Not</b> a Git branch.', O],
    ['layers', 'matrix', 'A “car type × route” table: each square is one test drive.', G],
    ['target', 'cell', 'One combination of values, e.g. Node 22 + Tokyo time zone.', P],
    ['flag', 'failFast', 'One car reports “road collapsed”, so the others are called back.', R],
    ['cpu', 'executor', 'Seats for jobs. No free seat = waiting, even if you call it “parallel”.', N],
  ], 3)}
${box('Before running two jobs together, ask', 'Does one need files or results from the other? Do both <b>write to the same place</b>? You need the lab of 0.1 (agent labelled linux) and executors / labels from 1.2.', 'lam')}` },

  { t: 'One after another, or side by side', body: `
${seqPar2()}
${two(box('Stages run in order', 'Stages inside stages run one after another; if one fails the later ones are skipped. Lint (how code is written), test and security scan do not need each other’s results — queueing them wastes time.', 'lam'),
      box('But only with free slots', 'Parallel helps only if each branch gets an executor. Package still waits for the whole block.', ''))}` },

  { t: 'The lesson file: three check branches', body: `
${two(jf(`pipeline {
  agent none
  options {
    timeout(time: 15, unit: 'MINUTES')
  }
  stages {
    stage('Kiem tra') {
      failFast true
      parallel {
        stage('Lint') {
          agent { label 'linux' }
          steps {
            sh './ci/lint.sh'
          }
        }
        stage('Test') {
          agent { label 'linux' }
          steps {
            sh './ci/test.sh'
          }
        }`, { fs: 13, hl: [2, 8, 9, 11] }), jf(`        stage('Quet') {
          agent { label 'linux' }
          steps {
            sh './ci/quet.sh'
          }
        }
      }
    }
    stage('Dong goi') {
      agent { label 'linux' }
      steps {
        sh 'tar -czf labflow.tgz package.json src'
      }
    }
  }
}`, { fs: 13 }) + `<p class="cap" style="margin:0">Lines 1–21 | 22–37. Kiem tra = check, Quet = scan, Dong goi = package. Not run on Jenkins in the lesson; its sh commands really run in step 1.</p>`)}` },

  { t: 'Reading it, and the two tiny scripts', body: `
${cmp(['Line', 'In plain words'], [
      ['agent none', 'The top of the pipeline holds no machine; each stage asks for its own.'],
      ['parallel { … }', 'The child stages in this block start together.'],
      ['failFast true', 'Placed on the stage that contains parallel: one branch failing aborts the others.'],
      ["agent { label 'linux' } in a branch", 'This branch asks for its own executor.'],
      ["stage('Dong goi') (package)", 'Runs only after the whole parallel block finished without failing.'],
    ], { fs: 17, kw: 330, hm: ['#404040', B] })}
${two(jf(`#!/usr/bin/env bash
# Minimal lint: syntax-check every file.
set -euo pipefail
cd "$(dirname "$0")/.."
for tep in src/*.mjs test/*.mjs; do
  node --check "$tep"
done
echo "LINT OK"`, { fs: 12.5, lang: 'bash' }),
    jf(`#!/usr/bin/env bash
# FAKE scan: only looks for the opening line of a private key. Real scanners: devsecops course.
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rnE 'BEGIN [A-Z ]*PRIVATE KEY' src test; then
  echo "QUET HONG: co khoa rieng trong ma" >&2
  exit 1
fi
echo "QUET OK"`, { fs: 12.5, lang: 'bash' }), 'r37')}
<p class="cap" style="margin:0">ci/lint.sh · ci/quet.sh (“QUET HONG: co khoa rieng trong ma” = scan failed: a private key in the code). Deliberately tiny: LabFlow has no lint tool yet. ShellCheck really ran: <b>0 warnings</b> (lint.sh, quet.sh, test.sh).</p>` },

  { t: 'Nesting rules, and where agent goes', body: `
${icards([
    ['list', 'Exactly one body', 'A stage has exactly one of steps, stages, parallel, matrix.', B],
    ['x', 'No parallel in parallel', 'Inside a branch of parallel or matrix, no other parallel/matrix. Sequential stages inside a branch: fine.', R],
    ['gear', 'Children keep directives', 'A child stage in a branch can still use agent, tools, when…', G],
  ], 3)}
${cmp(['Where agent goes', 'With parallel', 'With matrix'], [
    ['Parent stage, next to the block', '<span class="do">Wrong</span>', '<span class="do">Wrong</span>'],
    ['Right place', 'Inside each child stage of <code>parallel { }</code>', 'Inside <code>matrix { }</code> (one agent per cell), or in a child stage of the cell'],
  ], { fs: 18, kw: 300, hm: ['#404040', B, O] })}
${box('Rejected at validation', 'Put one on the parent and Jenkins rejects the file with a message like <code>"agent" is not allowed in stage "…" as it contains parallel or matrix stages</code> (similar for tools; wording from the plugin source, not run). The agent at the top of <code>pipeline { }</code> is different — not a parent stage, so it is allowed.', 'do2')}` },

  { t: 'Step 1: how much faster, what failFast cuts', body: two(
    rounds() + `<p class="cap" style="margin:0">node 01-chay-that.mjs — sh commands and clocks are real, branching/aborting simulated. Added waits stand in for heavy work (TRE: Lint 1, Test 3, Quet 2 s). macOS arm64, Node 26.8.1, one run · ${TR}.</p>`,
    layers([
      { t: '1 · Sequential', s: 'times add up: roughly the three durations together', i: 'list', mau: B },
      { t: '2 · Parallel', s: '= the longest branch; speeding up Lint does nothing while Test is longest', i: 'pipe', mau: G },
      { t: '3 · No failFast', s: 'everyone finishes; one run tells you all three results', i: 'clock', mau: O },
      { t: '4 · failFast', s: 'machines freed early — but you do not know whether Test and Quet would have passed', i: 'flag', mau: R },
    ], { kw: 0 }), 'r64') },

  { t: 'failFast: when to enable it, and never', body: `
${two(jf(`options {
  parallelsAlwaysFailFast()
}`, { fs: 17 }) + `<p class="cap" style="margin:0">Or <code>failFast true</code> on the stage containing parallel / matrix. This form applies to all later parallel blocks. Not run (needs Jenkins).</p>`,
    box('Default: nothing declared', 'Jenkins lets the other branches continue — and the stage still ends <b>red</b>.', 'lam'), 'r46')}
${cmp(['Situation', 'failFast?', 'Why'], [
    ['Pull request build, agents scarce', '<span class="xanh">Turn on</span>', 'Once it is red, give the machines back.'],
    ['Nightly build, matrix of many versions', 'Leave off', 'In the morning you want every broken cell, not the first one.'],
    ['Hunting a bug only in some cells', 'Off', 'The list of red cells is the clue.'],
    ['Branches with side effects (deploy, schema change)', '<span class="do">Not in parallel</span>', 'Aborting midway leaves a half-done state.'],
  ], { fs: 17, kw: 420, hm: ['#404040', B, O] })}` },

  { t: 'failFast interrupts — it undoes nothing', body: two(
    box('Trap — writes to a real system inside parallel + failFast', 'A branch interrupted while running a <b>migration</b> (a database structure change) leaves the database between two versions. Parallel is for read-and-check work, or work harmless to run again from the start.', 'do2') +
    icards([
      ['fire', 'cuongthai.com, 06/07/2026', 'Two deploy processes raced: the backend container died with <b>Exited (137)</b> while being recreated and left an orphan container. Since then: a single deploy path with a fixed order.', R],
    ], 1),
    jf(`steps {
  warnError('Quet co canh bao') {
    sh './ci/quet.sh'
  }
}`, { fs: 18, hl: [2] }) + `<p class="cap" style="margin:0">Not run. “Quet co canh bao” = the scan has warnings.</p>` +
    box('Warn without failing', '<code>warnError</code> marks the stage and build <b>UNSTABLE</b> (yellow) instead of FAILURE — e.g. a newly added scanner with many false alarms.', 'lam') +
    box('Set a removal date', 'A check that is always yellow is one nobody reads.', ''), 'r46') },

  { t: 'Who holds the executor?', body: two(
    jf(`pipeline {
  agent { label 'linux' }
  stages {
    stage('Chung cho') {
      parallel {
        stage('A') {
          steps {
            sh 'echo "A: node=$NODE_NAME executor=$EXECUTOR_NUMBER ws=$WORKSPACE"'
          }
        }
        stage('B') {
          steps {
            sh 'echo "B: node=$NODE_NAME executor=$EXECUTOR_NUMBER ws=$WORKSPACE"'
          }
        }
      }
    }
  }
}`, { fs: 12.5, hl: [2] }) + box('You should see (not run in the lesson)', 'A and B print the <b>same node, executor and ws</b>. Move the agent into A and B (agent none at the top): two independent machine requests. “Chung cho” = shared place.', 'lam'),
    icards([
      ['folder', 'Agent at the top, branches without', '1 executor, 1 directory: no second checkout, but easy to overwrite each other; CPU/RAM shared.', O],
      ['server', 'agent none, one per branch', 'Each its own executor + directory, maybe on other machines; each checks out itself.', G],
      ['warn', 'Agent at the top AND in branches', 'The outer executor idles but stays taken; too few slots ⇒ deadlock.', R],
    ], 1), 'r64') },

  { t: 'Step 2: a shared directory means overwriting', body: `
${dirFig()}
${cmp(['02-chung-cho.mjs (real processes, real files)', 'wrote', 'read back'], [
    ['A · shared directory — test-node', 'test-node', '<span class="do">test-api ← OVERWRITTEN</span>'],
    ['A · shared directory — test-api', 'test-api', 'test-api'],
    ['B · one directory each — test-node', 'test-node', '<span class="xanh">test-node</span>'],
    ['B · one directory each — test-api', 'test-api', '<span class="xanh">test-api</span>'],
  ], { fs: 16, kw: 400, hm: ['#404040', B, O] })}
<p class="cap" style="margin:0">${TR}. Both processes in A end normally with no error — the timing is arranged so the bug always shows; in a real build it appears only <b>sometimes</b>. With several executors Jenkins hands out another directory, usually with a suffix such as <code>@2</code>. Ports, shared caches and test databases are not separated for you (port clash: lesson 1.2).</p>` },

  { t: 'stash: small files between machines', body: two(
    jf(`// in the packaging stage (one agent)
sh 'tar -czf labflow.tgz package.json src'
stash name: 'goi', includes: 'labflow.tgz'

// in a later stage (another agent)
unstash 'goi'
sh 'tar -tzf labflow.tgz'`, { fs: 15.5, hl: [3, 6] }) + `<p class="cap" style="margin:0">Not run (needs Jenkins). “goi” = bundle.</p>`,
    flow([
      { t: 'agent 1', s: 'tar + stash', mau: B },
      { t: 'Jenkins', s: 'holds the bundle', mau: O },
      { t: 'agent 2', s: 'unstash + use', mau: G },
    ], { w: 600, h: 100, fs: 18 }) +
    icards([
      ['box', 'Within the same run only', 'Once branches are on separate machines, this is how files move between stages.', B],
      ['warn', 'Meant for small files', 'From roughly 5–100 MB consider alternatives (documentation). Long-term files (artifacts): lesson 2.5.', R],
    ], 1), 'r46') },

  { t: 'matrix: axes and excludes', body: two(
    jf(`pipeline {
  agent none
  stages {
    stage('Ma tran') {
      matrix {
        axes {
          axis {
            name 'NODE_BAN'
            values '22', '24'
          }
          axis {
            name 'MUI_GIO'
            values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'
          }
        }`, { fs: 13, hl: [8, 9, 12, 13] }) +
    box('A Japanese client', 'Two Node versions × several zones. A stage per combination = every change many times; matrix writes it once.', 'lam'),
    jf(`        excludes {
          exclude {
            axis {
              name 'NODE_BAN'
              values '24'
            }
            axis {
              name 'MUI_GIO'
              notValues 'Asia/Tokyo'
            }
          }
        }`, { fs: 13, hl: [9] }) +
    box('The exclude reads', '“Node 24 with a zone that is <b>not</b> Tokyo is dropped”: newer Node needs one cell. NODE_BAN = Node version, MUI_GIO = zone.', '')) },

  { t: 'matrix: what each cell does', body: two(
    jf(`        agent { label "node\${NODE_BAN}" }
        environment {
          TZ = "\${MUI_GIO}"
        }
        stages {
          stage('Test') {
            steps {
              sh './ci/test.sh'
            }
          }
          stage('Mui gio') {
            steps {
              sh 'node ci/mui-gio.mjs'
            }
          }
        }
      }
    }
  }
}`, { fs: 13, hl: [1, 3] }) + `<p class="cap" style="margin:0">Rest of Jenkinsfile.matrix. “Mui gio” = time zone.</p>`,
    cmp(['Block', 'Meaning'], [
      ['axes → axis', 'The axes: each has a name and values. <b>Required.</b>'],
      ['excludes → exclude', 'Removes cells matching <b>all</b> axes listed in one exclude. notValues = every value except.'],
      ['stages', 'What each cell does, sequentially inside the cell. <b>Required.</b>'],
      ['agent, environment, …', 'Also when, options, post, tools, input: at matrix level they apply to each cell, evaluated at run time.'],
    ], { fs: 16, kw: 160, hm: ['#404040', B] }) +
    box('Axis names are variables in a cell', 'Choose a label, set <b>TZ</b> (the variable that fixes a process’s time zone), read <code>$MUI_GIO</code> in sh.', 'lam'), 'r46') },

  { t: 'Step 3: how many cells?', body: two(
    grid() + `<p class="cap" style="margin:0">node 03-no-o.mjs Jenkinsfile.matrix · ${TR}. Keeps the axis product, exclude/notValues and the label substitution; ignores when, run order (none promised) and stages.</p>`,
    box('Count before you push', 'Cells = product of value counts − excluded. Two axes of 3 = 9; a third of 3 = <b>27</b>, each asking for an executor and doing its own checkout. A new value is cheap to type, expensive to run.', 'lam') +
    vsd(`<code>label 'node\${NODE_BAN}'</code><p style="margin:6px 0 0;font-size:18px">Kept as text — no machine carries that label, cells wait <b>forever</b>.</p>`,
      `<code>label "node\${NODE_BAN}"</code><p style="margin:6px 0 0;font-size:18px">Groovy substitutes ⇒ <b>node22</b>.</p>`, '✗ Single quotes', '✓ Double quotes') +
    box('Who reads the variable?', '<b>Groovy</b> for the label (double quotes); the <b>shell</b> for the command (single quotes, lesson 2.2).', 'do2')) },

  { t: 'Step 4: a bug that shows in one cell only', body: `
${jf(`// The lab is in Vietnam. Which day does a 23:30 (Vietnam time) booking fall on?
const luot = new Date('2026-12-08T23:30:00+07:00');

const ngayDat = (d) => d.getDate();          // BUG: takes the day in the time zone of the running MACHINE

const thay = ngayDat(luot);
console.log(\`TZ=\${process.env.TZ ?? '(mac dinh)'}: ngay \${thay}, mong doi 8 -> \${thay === 8 ? 'DAT' : 'HONG'}\`);
process.exitCode = thay === 8 ? 0 : 1;`, { fs: 13, lang: 'javascript', hl: [4] })}
<p class="cap" style="margin:0">ci/mui-gio.mjs (“ngay” = day, “mong doi” = expected, DAT = pass, HONG = fail). The fix in 04-mui-gio.mjs:</p>
${jf(`const SUA = \`const ngayDat = (d) => Number(new Intl.DateTimeFormat('en-US',
  { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric' }).format(d));\`;`, { fs: 13, lang: 'javascript' })}
${two(stageView(['Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'], [
      { n: 'buggy', st: ['ok', 'fail', 'ok'], t: ['day 8 · exit 0', 'day 9 · exit 1', 'day 8 · exit 0'] },
      { n: 'fixed', st: ['ok', 'ok', 'ok'], t: ['day 8 · exit 0', 'day 8 · exit 0', 'day 8 · exit 0'] },
    ], { w: 600, rh: 44, nw: 80, fs: 15, hh: 38 }) + `<p class="cap" style="margin:0">node 04-mui-gio.mjs — really run with three TZ values · ${TR}.</p>`,
    box('Why a matrix pays', 'Laptop in Vietnam green, UTC build machine green — only <b>Tokyo</b> red: 23:30 in Vietnam is already 01:30 next day in Japan. The fix no longer depends on the machine.', 'lam'), 'r64')}` },

  { t: 'Matrix over Node and Java versions', body: two(
    cmp(['Way', 'Written in the cell', 'Preparation'], [
      ['By label', 'Machines labelled by version: <code>label "node\${NODE_BAN}"</code>', 'At least one prepared agent per version'],
      ['Container', 'A container per version: <code>agent { docker { image … } }</code>', 'Agents able to run Docker (3.1)'],
      ['Jenkins tools', 'Tools installed by Jenkins: <code>tools { … }</code>', 'Admin declares them under Manage Jenkins → Tools'],
    ], { fs: 15.5, hm: ['#404040', B, O] }) +
    box('Test only what you promise', 'A web app you deploy yourself usually runs one Node version — a version matrix helps only during an upgrade. A library used by others is the opposite case.', 'lam'),
    jf(`matrix {
  axes {
    axis {
      name 'JDK'
      values '17', '21'
    }
  }
  agent {
    docker { image "maven:3.9-eclipse-temurin-\${JDK}" }
  }
  stages {
    stage('Verify') {
      steps {
        sh 'mvn -B verify'
      }
    }
  }
}`, { fs: 13, hl: [5, 9] }) + `<p class="cap" style="margin:0">Spring Boot: the axis is the JDK. Not run (no Jenkins, no Docker; chapter 3). <code>-B</code> = Maven non-interactive. For Node: <code>node:\${NODE_BAN}-bookworm-slim</code>.</p>`, 'r46') },

  { t: 'parallel does not create machines', body: `
${execGantt()}
<p class="cap" style="margin:0">node 05-lich.mjs — ASSUMED minutes (not measured): Lint 2, Test 6, Quet 3, Dong goi 1; one agent block = one executor · ${TR}.</p>
${box('Three conclusions', '<b>1 executor</b>: “parallel” becomes a queue, not faster. <b>2 → 4</b>: still minute 7 — the 6-minute Test is the longest path, so <b>split Test</b> instead of adding machines. <b>Agent at the top too</b>: one slot wasted, with 1 executor it <b>deadlocks</b> (1.2) — use agent none.', 'lam')}` },

  { t: 'Executors are not CPU — and old code', body: two(
    box('Do not just raise the executor count', 'Managing Nodes: <b>one executor per node</b> is safest; one per CPU core can work for small tasks. Branches on one machine share RAM — cuongthai.com had processes killed for running out of memory (<b>exit 137</b>) while building in parallel on the VPS (OS lesson 8.4). Auto-scaling agents: lesson 10.2.', 'do2') +
    box('A big matrix takes other teams’ slots', 'Fewer cells for pull requests, all cells nightly; or a dedicated label so heavy matrices compete for one group of machines.', 'lam'),
    jf(`script {
  def viec = [:]
  for (v in ['22', '24']) {
    def ban = v   // keep a separate value for each branch
    viec["Node \${ban}"] = {
      node("node\${ban}") {
        checkout scm
        sh './ci/test.sh'
      }
    }
  }
  viec.failFast = true   // optional: must be set BEFORE the parallel line
  parallel viec
}`, { fs: 14, hl: [12, 13] }) +
    box('Reading the scripted parallel step', 'A map “branch name → block”, handed to <code>parallel</code>. failFast is an entry of the same map, but not a branch. New code: prefer <b>matrix</b>. Not run; more Groovy in 2.6.', ''), 'r46') },

  { t: 'Three platforms, and “what if…”', body: `
${cmp(['Idea', 'GitHub Actions', 'Jenkins declarative', 'GitLab CI'], [
    ['Running in parallel', 'Jobs that do not <code>needs</code> each other', '<code>parallel</code> block', 'Jobs in the same stage'],
    ['Matrix', '<code>strategy.matrix</code>', '<code>matrix</code>', '<code>parallel:matrix</code> (up to 200 permutations)'],
    ['Stopping early', 'fail-fast, <b>on</b> by default', 'failFast, <b>off</b> by default', '<code>workflow:auto_cancel:on_job_failure: all</code> (whole pipeline)'],
  ], { fs: 16, kw: 170, hm: ['#404040', '#404040', O, P] })}
<p class="cap" style="margin:0">The GitLab column is for orientation only — studied properly in lesson 7.1.</p>
${icards([
    ['clock', 'Waits forever?', '“no nodes with the label” = wrong label; “waiting for next available executor” = no free slot.', B],
    ['target', 'One cell red?', 'Read that cell’s axis values first; reproduce locally with the same version and TZ.', O],
    ['list', 'Logs mixed?', 'Pipeline Overview (Graph View) or Blue Ocean: click the branch / cell.', G],
    ['bug', 'Flaky since parallel?', 'Suspect shared directories, ports, test data. Sequential cures it ⇒ close to the culprit.', R],
  ], 4)}` },

  { t: 'Attacker’s angle, and cuongthai.com', body: two(
    icards([
      ['warn', 'A matrix multiplies risk', 'A PR adding three long axes can occupy every executor of the company — denial of service inside the build system.', R],
      ['link', 'Supply chain, once per cell', 'Each cell downloading a script opens it again; Codecov 2021: a script downloaded in CI was altered to send environment variables out.', O],
      ['shield', 'Defences', 'Review Jenkinsfile changes like code; no automatic builds of strangers’ code on agents with secrets (3.3); secrets only to the stage that needs them.', G],
    ], 1),
    box('cuongthai.com: does one VPS need this?', 'Images are built on a home machine (12 cores, 31 GB), the VPS only pulls; lint and typecheck run on GitHub Actions — two jobs are enough to run them in parallel, no Jenkins needed. Deployment stays <b>sequential on purpose</b>: racing broke it before.', 'lam') +
    box('When a matrix pays off', 'People really use several versions (a library, a product installed at many clients) — or while upgrading Node.', ''), 'r46') },

  { t: 'At a company — and in the interview', body: `
${icards([
      ['bolt', 'Quick checks in parallel', 'PR pipelines give the author feedback early.', B],
      ['clock', 'Full matrix on a schedule', 'Nightly or before a release, not every commit.', O],
      ['list', 'Axes = promised versions', 'Reviewed like code.', G],
      ['x', 'Deploys out of parallel', 'Unless targets are truly independent, with a plan for one failing.', R],
    ], 4)}
${cmp(['Level', 'Question → core answer'], [
      ['Intern', 'Faster pipeline? → measure the long stage, run independent work in parallel, check executors. No speed-up when one slot or one long branch dominates.'],
      ['Intern', 'parallel vs matrix? → different jobs listed by hand vs cells doing the same job per axis values. <span class="do">Not</span> “a matrix runs more than the executors at once”.'],
      ['1–2 yrs', 'failFast? → fast feedback with scarce machines; off when you need every failure; dangerous with deploys. <span class="do">Not</span> on by default.'],
      ['3+ yrs', '40-cell matrix blocks the company? → tier by event, exclude, dedicated label, on-demand agents. Executors add no CPU or RAM — measure first.'],
    ], { fs: 17, kw: 90, hm: ['#404040', O] })}` },

  { t: 'Summary', to: true, body: `
<ul>
<li>Parallel only what does not depend on each other and does not <b>write to the same place</b></li>
<li>Branches without their own agent share <b>one executor and one workspace</b></li>
<li><b>matrix</b> multiplies the axes, <b>exclude</b> trims cells; each cell has its own agent and variables</li>
<li><b>failFast</b> is off by default; it interrupts and does not undo</li>
<li>Without enough executors parallel becomes a queue; never shorter than the <b>longest branch</b></li>
<li>Use <b>agent none</b> at the top when branches request their own machines</li>
</ul>
${box('Next', '<b>2.4 — Triggers</b>: webhooks, SCM polling, cron, upstream jobs, multibranch and pull-request builds.', 'lam')}` },
]);
