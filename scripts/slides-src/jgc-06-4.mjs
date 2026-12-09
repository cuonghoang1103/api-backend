/**
 * jgc-06-4 — Jenkins & GitLab CI · Chapter 6 · Lesson 6.4 "rules, workflow:rules and merge request pipelines"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s06-gitlab-ci-fundamentals.mjs › jgc-6-4-rules.
 * YAML / lệnh chép nguyên. Output mô phỏng (01-luat, 02-pipeline-doi, 03-labflow, 04-changes, 05-chuyen) in TIẾNG VIỆT ⇒ vẽ lại
 * bảng/hình tiếng Anh đúng từng dòng, ghi "Vietnamese output translated"; lỗi js-yaml (tiếng Anh) giữ nguyên. Lệnh lên GitLab
 * bài ghi "Not run" ⇒ terminal "reference", kết quả mong đợi lấy đúng câu "you should see".
 */
import { lamDeck, yml, sh, two, box, c, icards, cmp, layers, flow, glPipe, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-06-4', code: 'JGC 6.4', title: 'rules, workflow:rules and merge request pipelines', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const no = '<span class="do">NO job</span>', ns = '<span style="color:#999">not set</span>';

/* Một push, hai ứng viên pipeline, cổng workflow:rules. */
const twoPipes = () => {
  const W = 1110, H = 200;
  const MK = `<marker id="tp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker>`;
  const bx = (x, y, w, h, m, t, s2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${hx(m)}14" stroke="${m}" stroke-width="2.4"/>` +
    `<text x="${x + w / 2}" y="${y + (s2 ? h / 2 - 6 : h / 2 + 7)}" text-anchor="middle" font-size="19" font-weight="800" fill="${m}">${t}</text>` +
    (s2 ? `<text x="${x + w / 2}" y="${y + h / 2 + 18}" text-anchor="middle" font-size="14" fill="#444">${s2}</text>` : '');
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs>${MK}</defs>`;
  s += bx(0, 64, 200, 72, O, 'one git push', 'feat/a has an open MR');
  s += bx(300, 4, 380, 80, B, 'candidate 1 · branch pipeline', 'source = push · has CI_COMMIT_BRANCH');
  s += bx(300, 116, 380, 80, P, 'candidate 2 · MR pipeline', 'merge_request_event · no CI_COMMIT_BRANCH');
  s += bx(800, 50, 310, 100, G, 'gate: workflow:rules', 'no gate ⇒ both pass');
  s += `<path d="M200,92 C250,92 250,44 296,44" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#tp)"/>`;
  s += `<path d="M200,108 C250,108 250,156 296,156" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#tp)"/>`;
  s += `<path d="M680,44 C740,44 740,86 796,86" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#tp)"/>`;
  s += `<path d="M680,156 C740,156 740,114 796,114" fill="none" stroke="${N}" stroke-width="2.6" marker-end="url(#tp)"/>`;
  return s + '</svg>';
};

/* Mốc so sánh: A → (B, C) một lần push. */
const refFig = () => {
  const W = 540, H = 170;
  const dot = (x, t, m, s2) => `<circle cx="${x}" cy="60" r="22" fill="#fff" stroke="${m}" stroke-width="3"/><text x="${x}" y="67" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>` +
    `<text x="${x}" y="108" text-anchor="middle" font-size="14" fill="#444">${s2}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<line x1="70" y1="60" x2="470" y2="60" stroke="#999" stroke-width="3"/>`;
  s += dot(70, 'A', B, 'head before push') + dot(270, 'B', O, 'changes src/') + dot(470, 'C', O, 'changes a note');
  s += `<rect x="174" y="128" width="364" height="36" rx="9" fill="#f1f9f4" stroke="${G}" stroke-width="1.8"/>`;
  s += `<text x="356" y="151" text-anchor="middle" font-size="13.5" font-weight="700" fill="${G}">GitLab compares A → C: sees both ⇒ smoke runs</text>`;
  s += `<text x="0" y="152" font-size="13.5" fill="${R}" font-weight="700">HEAD~1 only: misses B</text>`;
  s += `<text x="370" y="22" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">one push</text>`;
  s += `<path d="M250,30 H490" stroke="${N}" stroke-width="2" stroke-dasharray="5 4"/>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 6 — GitLab CI fundamentals', bai: '6.4' }, [
  { cover: true, t: 'rules, workflow:rules<br>and merge request pipelines', sub: 'GitLab decides twice before running any command:<br>whether to create a pipeline, then which jobs it holds.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:26px">
<li>Why one push produces <b>two pipelines</b>, and why a job “<b>disappears</b>”</li>
<li>Run jobs by <b>branch, tag, changed files</b> or <b>merge request</b> — read and write rules and workflow:rules</li>
<li>Convert old <b>only/except</b> to the new form</li>
</ul>
${two(box('First week of an internship', 'You open a merge request (MR, ≈ a GitHub pull request), push one more commit — two pipelines run side by side, same jobs, same commit. Mentor: “The team runner is queueing because of this, please fix it”.', 'do2'),
    box('↪ GitHub Actions 1.2, 1.5, 3.5', 'An event starts a workflow; filters and <code>if:</code> decide what runs. Here only where GitLab differs: everything lives in <b>rules</b>, the <b>first matching rule wins</b>, one push can create two pipelines. Jenkins counterpart: <code>when</code> (2.2).', 'lam'))}
${glPipe([{ t: 'branch pipeline · feat/a', jobs: [{ t: 'lint', st: 'run' }] }, { t: 'MR pipeline · !1', jobs: [{ t: 'lint', st: 'run' }] }], { w: 1110, jh: 46, noi: false })}` },

  { t: 'Analogy: the guard at the gate, the receptionist', body: `
${layers([
    { t: 'event', s: 'branch push, tag push, MR created/updated, schedule, New pipeline button, API call', i: 'bolt', mau: O },
    { t: 'workflow:rules', s: 'first gate — is a pipeline created at all? (the guard at the gate)', i: 'door', mau: B },
    { t: 'rules of each job', s: 'second gate — is the job in, and how does it run (by itself, waiting for a click…)? (the receptionist)', i: 'list', mau: G },
    { t: 'stages / needs', s: 'only then the running order (6.2, 7.1)', i: 'layers', mau: P },
  ], { kw: 210, thut: 22 })}
${two(box('If the guard says no…', '…no receptionist ever sees the visitor: no pipeline, no job.', 'lam'),
    box('The most important point', 'Both gates are evaluated <b>when the pipeline is created</b>, before any runner takes work — so they cannot rely on files made by an earlier job or dotenv variables.', 'do2'))}` },

  { t: 'Variables that say “what just happened”', body: `
${cmp(['Situation', 'CI_PIPELINE_SOURCE', 'CI_COMMIT_BRANCH', 'CI_COMMIT_TAG'], [
    ['push to a branch', '<code>push</code>', 'branch name', ns],
    ['push a Git tag (e.g. v1.2.0)', '<code>push</code>', ns, 'tag name'],
    ['create or update an MR', '<code>merge_request_event</code>', ns, ns],
    ['scheduled pipeline on a branch', '<code>schedule</code>', 'branch name', ns],
    ['click New pipeline on the web', '<code>web</code>', 'branch name', ns],
  ], { fs: 18.5, kw: 330, km: '#404040', hm: ['#404040', B, O, G] })}
${icards([
    ['branch', 'CI_DEFAULT_BRANCH', 'Name of the default branch (usually main).', B],
    ['merge', 'CI_OPEN_MERGE_REQUESTS', 'Open MRs using this branch as source — exists only when the branch has one.', P],
    ['target', 'CI_MERGE_REQUEST_TARGET_BRANCH_NAME', 'The target branch inside an MR pipeline.', G],
  ], 3)}` },

  { t: 'rules: top to bottom, first match wins', body: two(
    flow([
      { t: '1 · next rule', s: 'if + changes + exists: ALL true', mau: B },
      { t: '2 · match ⇒ stop', s: 'its when (default on_success)', mau: G },
    ], { w: 540, h: 110, fs: 17 }) +
    flow([
      { t: '3 · when: never', s: 'job excluded', mau: R },
      { t: 'end · no match', s: 'job simply does not exist', mau: '#777' },
    ], { w: 540, h: 100, fs: 17 }) +
    box('Not red, not grey', 'With no match the job is not added — it vanishes without a trace. <code>when: never</code> is how you write “except in this case”.', 'do2') +
    box('A rule without when', 'uses the job’s <code>when</code>, which defaults to <code>on_success</code>.', 'lam'),
    yml(`deploy-thu:
  script:
    - echo "deploy thu"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: true
    - if: $CI_COMMIT_TAG =~ /^v\\d+\\.\\d+\\.\\d+$/`, { fs: 15.5 }) +
    `<p class="cap" style="margin:0">vi-du-rules.gitlab-ci.yml — a trial deploy: never on a schedule, click-to-run on main, by itself on a version tag.</p>`) },

  { t: 'Reading an if expression', body: `
${cmp(['You write', 'Meaning'], [
    ['<code>$A == "x"</code> · <code>$A != "x"</code>', 'equal / not equal; case-sensitive; the variable goes on the left'],
    ['<code>$A =~ /^v/</code> · <code>$A !~ /^v/</code>', 'matches / does not match a regular expression (RE2 syntax); add <code>i</code> after the slash to ignore case'],
    ['<code>$A</code>', 'the variable is defined and not empty'],
    ['<code>$A == null</code> · <code>$A == ""</code>', 'not defined / defined but empty'],
    ['<code>&&</code> · <code>||</code> · <code>( )</code>', 'and / or; && is evaluated before ||; parentheses change the order'],
  ], { fs: 19, kw: 330, km: '#404040', hm: ['#404040', B] })}
${two(box('Anchors matter', '<code>^</code> = start of text, <code>$</code> = end. Without them a pattern only has to match <b>part</b> of the text — tag <code>v1.2.0-rc1</code> is rejected thanks to the final <code>$</code>.', 'lam'),
    box('A model, not GitLab', 'mo-phong.mjs (js-yaml + the rules above) ignores include, extends, needs, exists, the ! operator and who clicks; regexes use the JavaScript engine, not RE2.', ''))}` },

  { t: 'Program 01: which rule wins?', body: `
${cmp(['node 01-luat.mjs', 'Result'], [
    ['push main', 'rule <b>2</b> matched ⇒ job added, when: <b>manual</b>'],
    ['nightly schedule on main', 'rule <b>1</b> matched, when: never ⇒ ' + no],
    ['push branch feat/a', 'no rule matched ⇒ ' + no],
    ['push tag v1.2.0', 'rule <b>3</b> matched ⇒ job added, when: on_success'],
    ['push tag v1.2.0-rc1', 'no rule matched ⇒ ' + no],
  ], { fs: 19.5, kw: 330, hm: ['#404040', B] })}
<p class="cap" style="margin:0">SIMULATION, not GitLab — macOS arm64, Node 26.8.1; ${TR}.</p>
${two(box('Read line 2 carefully', 'The nightly schedule is also on main, so rule 2 is true as well. But rule 1 comes first, so <b>it wins</b>.', 'lam'),
    box('Order is part of the meaning', 'Swap rules 1 and 2 and the deploy job appears in the nightly pipeline.', 'do2'))}` },

  { t: 'when and allow_failure', body: two(
    cmp(['when', 'The job runs when'], [
      ['on_success (default)', 'no job in earlier stages failed'],
      ['on_failure', 'some job in an earlier stage failed'],
      ['always', 'whatever happened earlier'],
      ['manual', 'someone clicks run'],
      ['delayed', 'after the delay in <code>start_in</code>'],
      ['never', 'never (in rules and workflow:rules)'],
    ], { fs: 18, kw: 190, hm: ['#404040', B] }),
    vsd_like() , 'r46') },

  { t: 'rules:variables, and the quotes that break the file', body: two(
    yml(`build:
  script:
    - echo "build cho $MOI_TRUONG"
  variables:
    MOI_TRUONG: thu
  rules:
    - if: $CI_COMMIT_TAG
      variables:
        MOI_TRUONG: that
    - if: $CI_COMMIT_BRANCH`, { fs: 15.5, hl: [8, 9] }) + `<p class="cap" style="margin:0">Illustration, not run — a rule sets variables for its own case (MOI_TRUONG = environment: thu = trial, that = real).</p>`,
    cmp(['Real js-yaml', 'Result'], [
      ['<code>- if: "$CI_COMMIT_BRANCH" == "main"</code><br>quotes around the variable only', '<span class="do">ERROR — bad indentation of a mapping entry</span>'],
      ['<code>- *.md</code> under changes<br>path starting with * unquoted', '<span class="do">ERROR — unidentified alias ".md"</span>'],
      ['<code>- if: $CI_COMMIT_BRANCH == "main"</code><br><code>- "*.md"</code>', '<span class="xanh">readable</span>'],
    ], { fs: 16, kw: 300, km: '#404040', hm: ['#404040', B] }) + `<p class="cap" style="margin:0">Row labels ${TR}; js-yaml’s messages verbatim.</p>` +
    box('YAML reads the file before GitLab reads any rule', 'Quote the <b>whole</b> expression; a leading <code>*</code> means “refer to an anchor”. GitLab words it differently — check with CI Lint (6.2).', 'do2'), 'r46') },

  { t: 'By branch, by tag, by changed files', body: `
${cmp(['Goal', 'Rule'], [
    ['Only main', '<code>if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code>'],
    ['Every release/… branch', '<code>if: $CI_COMMIT_BRANCH =~ /^release\\//</code>'],
    ['Only version tags', '<code>if: $CI_COMMIT_TAG =~ /^v\\d+\\.\\d+\\.\\d+$/</code> (tag naming: Git 7.2)'],
    ['Only when some files change', '<code>changes:</code> with a list of path patterns'],
    ['Only when the repo has a file', '<code>exists: [Dockerfile]</code> — cannot see artifacts (rules run before any job)'],
  ], { fs: 19, kw: 300, km: '#404040', hm: ['#404040', G] })}
${icards([
    ['folder', 'Path patterns', '<code>*</code> within one folder · <code>**/</code> crosses levels · <code>src/**/*</code> every file under src. Do not start with <code>./</code>.', B],
    ['list', 'Limits', 'At most <b>50</b> patterns per changes or exists section.', O],
    ['check', 'OR inside a list', 'One matching pattern is enough.', G],
  ], 3)}` },

  { t: 'changes compared with what?', body: `
${cmp(['Pipeline kind', 'Compared with'], [
      ['branch', 'the branch head <b>before this push</b> (if one push carries several commits, all of them count)'],
      ['merge request', 'the MR’s <b>target branch</b>'],
      ['first push of a new branch, tag, schedule, manual run', '<span class="do">no reference ⇒ changes is always true</span>'],
    ], { fs: 18, kw: 470, km: '#404040', hm: ['#404040', B] })}
${two(refFig() + box('“The previous commit on the branch”', 'The docs’ short form — do not read it as “only the last commit is looked at”.', 'lam'),
    yml(`smoke:
  script:
    - ./ci/smoke.sh
  rules:
    - if: $CI_COMMIT_BRANCH
      changes:
        paths:
          - src/**/*
        compare_to: refs/heads/main`, { fs: 14.5, hl: [9] }) +
    `<p class="cap" style="margin:0">Choose the reference yourself: <code>compare_to</code> (a branch, tag or commit SHA) with <code>paths</code> — not run in the lesson.</p>`)}` },

  { t: 'Trap: green because smoke never ran', body: `
${cmp(['04-changes.mjs — real git, job smoke: changes src/**/*', 'files seen', 'smoke'], [
      ['new branch, first push', '(no reference ⇒ treated as changed)', '<span class="xanh">runs</span>'],
      ['branch pipeline (compared one commit back)', 'docs/ghi-chu.md', '<span class="do">skipped</span>'],
      ['MR pipeline (compared with the target)', 'docs/ghi-chu.md, src/server.mjs', '<span class="xanh">runs</span>'],
      ['scheduled pipeline', '(no reference ⇒ treated as changed)', '<span class="xanh">runs</span>'],
    ], { fs: 18, kw: 470, km: '#404040', hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">Push 1 changed src/server.mjs (with a bug), push 2 only added a note; HEAD~1 is right here only because each push carries one commit. ${TR}.</p>
${box('Read line 2', 'The branch pipeline sees only the note and skips smoke: <b>green</b> while the buggy code from the previous push is still on the branch. The MR pipeline looks at the whole difference from main — it still runs.', 'do2')}
${icards([
      ['merge', 'Check before merging', 'with MR pipelines.', B],
      ['list', 'Widen the list', '.gitlab-ci.yml, the lockfile, CI scripts.', O],
      ['shield', 'Never filter must-run jobs', 'Tests, security scans.', R],
    ], 3)}` },

  { t: 'workflow:rules and the merge request pipeline', body: two(
    box('workflow:rules — the gate for the whole pipeline', 'Evaluated before any job, first match wins; no true rule ⇒ <b>no pipeline</b>. Here <code>when</code> accepts only <code>always</code> or <code>never</code>. A job written “run for tags” never runs if workflow does not allow tag pipelines.', 'lam') +
    box('Getting an MR pipeline', 'The file needs rules or workflow:rules matching <code>$CI_PIPELINE_SOURCE == "merge_request_event"</code>. It runs each time you create the MR or push to its source branch. The trigger needs <b>Developer</b> or higher in the source project.', 'xanh'),
    icards([
      ['file', 'Source branch contents', 'Runs on the source branch, <b>without merging the target</b> — unlike GitHub’s trial merge commit (GHA 1.4). Merged results pipelines: Premium / Ultimate.', B],
      ['x', 'No CI_COMMIT_BRANCH', '<code>if: $CI_COMMIT_BRANCH == "…"</code> is never true in an MR pipeline.', R],
      ['list', 'Jobs without rules', 'No workflow:rules ⇒ a job with no rules/only/except is <b>not</b> in MR pipelines. With a gate allowing MRs, it gets in.', P],
    ], 1)) },

  { t: 'Why one push gives two pipelines', body: `
${twoPipes()}
${two(yml(`lint:
  script:
    - echo "lint"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success`, { fs: 16, hl: [7] }) + `<p class="cap" style="margin:0">doi.gitlab-ci.yml (“double”) — “do not lint at night, lint otherwise”.</p>`,
    box('The usual culprit', 'A final <code>when</code> rule <b>without an if</b>: it matches everything, MRs included. GitLab also warns: <i>Job may allow multiple pipelines to run for a single action</i> — add workflow:rules or rewrite the rules.', 'do2'))}` },

  { t: 'The gate: one pipeline per action', body: two(
    yml(`workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH && $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH`, { fs: 14, hl: [3, 4, 5, 6] }) + `<p class="cap" style="margin:0">mot.gitlab-ci.yml (“one”) = the same lint job + this gate (the docs’ pattern).</p>` +
    steps(['an MR event passes', 'a branch pipeline for a branch that already has an open MR is <b>blocked</b>', 'any other branch pipeline passes']),
    cmp(['02-pipeline-doi.mjs', 'doi', 'mot'], [
      ['push to main', '1 · [branch] lint', '1 · [branch] lint'],
      ['push feature branch, no MR yet', '1 · [branch] lint', '1 · [branch] lint'],
      ['push branch with an open MR', '<span class="do">2</span> · [branch] lint + [MR] lint', '<span class="xanh">1</span> · [MR] lint'],
      ['push tag v1.2.0', '1 · [tag] lint', '<span class="do">0</span>'],
      ['nightly schedule on main', '0', '0'],
    ], { fs: 15, kw: 170, hm: ['#404040', R, G] }) + `<p class="cap" style="margin:0">SIMULATION, not GitLab — ${TR}.</p>` +
    box('The tag line: 1 → 0', 'The three-line pattern has no line for tags — a tag pipeline has no CI_COMMIT_BRANCH.', 'do2')) },

  { t: 'LabFlow (1/2): the gate and smoke', body: `
${two(yml(`workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH && $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG`, { fs: 13.5, hl: [7] }),
    yml(`smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh
  rules:
    - changes:
        - src/**/*
        - ci/**/*
        - package.json
        - .gitlab-ci.yml`, { fs: 13.5, hl: [9, 10] }))}
<p class="cap" style="margin:0">labflow.gitlab-ci.yml (excerpt) — also <code>stages: [test, smoke, release]</code>, default image node:22 + tag jgc-lab, and job test running ./ci/test.sh.</p>
${icards([
    ['door', 'One pipeline per action', 'The gate from mot.gitlab-ci.yml — plus an extra line for <b>tags</b>.', B],
    ['check', 'Tests always', 'Job test has no rules: it is in every pipeline the gate lets through.', G],
    ['file', 'Smoke when code changes', 'src, ci scripts, package.json and the CI file itself.', O],
  ], 3)}` },

  { t: 'LabFlow (2/2): deploy button and release', body: `
${yml(`deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH && $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: true

phat-hanh:
  stage: release
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /^v\\d+\\.\\d+\\.\\d+$/`, { fs: 15, hl: [6] })}
${two(box('Why <code>&& $CI_PIPELINE_SOURCE == "push"</code>?', 'Without it a scheduled pipeline on main would offer the deploy button too — it also carries CI_COMMIT_BRANCH.', 'lam'),
    box('deploy-thu · phat-hanh', 'A click-to-run trial deploy on main (it only prints for now), and a release (phat-hanh) by version tag.', 'xanh'))}` },

  { t: 'Program 03: one line too few = no release', body: `
${cmp(['Event (every push changes src/)', 'Pipelines', 'Jobs'], [
    ['push to main', '1 · branch', 'test, smoke, deploy-thu <b>(manual)</b>'],
    ['push feature branch, no MR yet', '1 · branch', 'test, smoke'],
    ['push branch with an open MR', '1 · MR', 'test, smoke'],
    ['push tag v1.2.0', '1 · tag', 'test, smoke, <b>phat-hanh</b>'],
    ['nightly schedule on main', '1 · schedule', 'test, smoke'],
    ['gate without the tag line: push tag v1.2.0', '<span class="do">0</span>', '—'],
  ], { fs: 18.5, kw: 420, km: '#404040', hm: ['#404040', B, G] })}
<p class="cap" style="margin:0">SIMULATION, not GitLab — ${TR}.</p>
${box('An expensive lesson', 'Remove exactly one line and pushing a tag creates <b>no pipeline at all</b>. Job phat-hanh is still in the file, nothing is red — nobody simply releases anything.', 'do2')}` },

  { t: 'only/except: what you meet in old projects', body: two(
    cmp(['Old', 'New (rules)'], [
      ['<code>only: [main]</code>', '<code>if: $CI_COMMIT_BRANCH == "main"</code>'],
      ['<code>only: [tags]</code>', '<code>if: $CI_COMMIT_TAG</code>'],
      ['<code>only: [merge_requests]</code>', '<code>if: $CI_PIPELINE_SOURCE == "merge_request_event"</code>'],
      ['<code>except: [tags]</code>', 'first rule <code>if: $CI_COMMIT_TAG</code> + <code>when: never</code>'],
      ['<code>only: [schedules]</code>', '<code>if: $CI_PIPELINE_SOURCE == "schedule"</code>'],
    ], { fs: 14.5, kw: 180, km: '#404040', hm: ['#404040', G] }) +
    box('Deprecated', 'Still works; may go in a future major release. None of rules/only/except ⇒ like <code>only: [branches, tags]</code>.', 'lam'),
    cmp(['05: cu vs moi (old vs new)', 'Same?', 'Jobs'], [
      ['push to main [branch]', '<span class="xanh">same</span>', 'test, smoke, deploy-thu'],
      ['feature, no MR [branch]', '<span class="xanh">same</span>', 'test, smoke'],
      ['open MR [branch]', '<span class="xanh">same</span>', 'test, smoke'],
      ['open MR [MR]', '<span class="xanh">same</span>', '(no pipeline)'],
      ['push tag v1.2.0 [tag]', '<span class="xanh">same</span>', 'test'],
      ['nightly on main [schedule]', '<span class="xanh">same</span>', 'test, smoke, <span class="do">deploy-thu</span>'],
    ], { fs: 15, kw: 200, km: '#404040', hm: ['#404040', G, B] }) + `<p class="cap" style="margin:0">Compared event by event — do not convert by eye. ${TR}.</p>` +
    box('An old flaw copied faithfully', 'The nightly run gets deploy-thu. Convert syntax first, fix behaviour in a <b>separate commit</b>; never mix only/except with rules jobs.', 'do2'), 'r46') },

  { t: 'Skipping, and the attacker’s angle', body: two(
    box('Skipping a pipeline on purpose', '<code>[ci skip]</code> in the commit message, or <code>git push -o ci.skip</code> — which does <b>not</b> skip MR pipelines: put <code>[ci skip]</code> in the MR title (GitLab 19.7+). For typo fixes, not to dodge a red job.', 'lam') +
    box('Real incident — CVE-2025-30066', 'March 2025: <b>tj-actions/changed-files</b> (GitHub) had code injected that exposed secrets in CI logs. rules:changes is built in — but anything you include from outside carries a similar risk: pin versions (7.3).', 'do2'),
    icards([
      ['file', 'The MR author edits the CI file', 'An MR pipeline uses the source branch’s .gitlab-ci.yml — never assume “my rules already forbid it”.', R],
      ['key', 'Unprotected variable', 'In every branch’s pipeline, even Masked (which only hides logs). Deploy secrets ⇒ <b>Protected</b> (7.4).', O],
      ['git', 'Fork MRs', 'Run in the fork; running in the parent is a choice — read the diff first. Protected resources in MR pipelines need both branches protected.', P],
      ['search', 'File filters are no fence', 'A secret scan only on src/ lets a secret in docs/ through.', G],
    ], 1), 'r46') },

  { t: 'Try it on your lab', body: `
${sh(`$ git switch -c thu-rules
$ cp ../b64/labflow.gitlab-ci.yml .gitlab-ci.yml
$ git add .gitlab-ci.yml
$ git commit -m "ci: thu rules va workflow"
$ git push -u origin thu-rules
$ echo "ghi chu" >> ghi-chu.md && git add ghi-chu.md && git commit -m "docs: ghi chu" && git push`, { title: 'reference — inside jgc-lab/labflow (no GitLab and no Runner on the authoring machine)', fs: 14 })}
${two(steps([
      'Build → Pipelines: <b>one</b> pipeline for thu-rules with test and smoke — no deploy-thu (not main), no phat-hanh (not a tag)',
      'Open an MR into main: one more pipeline appears, labelled <b>merge request</b>',
      'Edit a note, push again: only <b>one</b> new pipeline, MR kind — smoke still there (.gitlab-ci.yml differs from main)',
    ]),
    box('Done when', 'The push in step 3 creates exactly one pipeline.', 'xanh') +
    box('Clean up', 'Close the MR (do not merge), <code>git switch main</code>; optionally delete branch thu-rules locally and on GitLab.', ''), 'r64')}` },

  { t: 'cuongthai.com, and how companies do it', body: two(
    box('03/07/2026', 'Two deploy workflows both started on one push to main and raced: the feed returned <b>500</b> because the database schema lagged behind the new image. Not a GitLab duplicate — the same question: <b>how many things does one action of mine start?</b>', 'do2') +
    box('One person, a few CI minutes', 'A short workflow gate is enough; no changes filtering yet. Filtering pays off with several independent parts or slow jobs and a queueing runner.', 'lam'),
    icards([
      ['git', 'Reviewed like code', 'Rule changes on deploy jobs get the closest look.', B],
      ['puzzle', 'A team-standard gate', 'workflow:rules in a template, pulled in with include — open it before “this job vanished”.', P],
      ['lock', 'Narrow production deploys', 'Protected branch or tag + manual approval (8.2).', G],
      ['search', 'Intern first step', 'Write down the event and CI_PIPELINE_SOURCE / BRANCH / TAG; walk the rules top to bottom; try branch, MR, main, tag.', O],
    ], 1), 'r46') },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern', 'How are rules evaluated?', 'Top to bottom, first match decides; when: never excludes; no match ⇒ not added; if + changes in one rule both true.', 'Why does order matter? → a broad rule first swallows the narrow one', 'All true rules add up'],
    ['Fresher', 'One push, two pipelines — fix?', 'Open MR ⇒ the push updates branch and MR; a job matches both; workflow gate blocks the branch pipeline when CI_OPEN_MERGE_REQUESTS is set.', 'What do you lose? → tag pipelines, unless a tag line', 'Cancelling the extra one by hand'],
    ['1–2 yrs', 'When does changes misfire?', 'New branches, tags, schedules: no reference ⇒ always true; branch: head before this push ⇒ may miss; MR: vs target.', 'Filter a security scan? → not without a full scan', '“changes always compares with main”'],
    ['3+ yrs', 'Rules for prod deploys + outside MRs?', 'One shared gate; secret-free tests for MRs; deploys only from protected refs + protected vars/runners + approval; read fork MRs; version shared rules.', 'Why are rules not enough? → the MR author edits the CI file', 'if: …"main" as access control'],
  ], { fs: 16.5, kw: 80, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li><b>workflow:rules</b> decides whether there is a pipeline, <b>rules</b> which jobs — both at creation time</li>
<li>The <b>first matching rule wins</b>; with no match the job vanishes without turning red</li>
<li>MR pipelines have <b>no CI_COMMIT_BRANCH</b> and run on the source branch contents</li>
<li>Block duplicates with the <b>CI_OPEN_MERGE_REQUESTS</b> gate — remember a line for tags</li>
<li><b>changes</b> only makes sense when you know its reference; tags, schedules, new branches ⇒ always true</li>
</ul>
${box('Next', '<b>6.5 — Lab 6</b>: a GitLab pipeline that tells the truth. Then Chapter 7 goes deeper: needs and DAGs, cache, templates, variables.', 'lam')}` },
]);

/* when: manual — mặc định allow_failure khác nhau theo chỗ viết. */
function vsd_like() {
  return `<div class="vsd"><div class="dung"><div class="h">when: manual written at job level</div>` +
    `<p style="margin:0;font-size:19px">defaults to <b>allow_failure: true</b> — the pipeline carries on without waiting</p></div>` +
    `<div class="sai"><div class="h">when: manual written inside rules</div>` +
    `<p style="margin:0;font-size:19px">defaults to <b>allow_failure: false</b> — the pipeline stops there until someone clicks</p></div></div>` +
    box('Trap — moving when: manual into rules makes the pipeline “stuck”', 'You tidy the file; from then on later stages wait for a click. Write allow_failure <b>explicitly</b>: true for an optional deploy button, false for a gate that must be approved.', 'do2') +
    box('', '<code>allow_failure</code>: the pipeline continues even if the job fails.', 'lam');
}
