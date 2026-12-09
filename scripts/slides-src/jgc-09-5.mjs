/**
 * jgc-09-5 — Jenkins & GitLab CI · Chapter 9 · Lesson 9.5 "Other CI/CD platforms you may meet"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026). Nguồn: content/courses/jenkins-gitlab-ci/s09-porting-one-pipeline-across-three-platfo.mjs
 * › jgc-9-5-nen-ci-khac. Sáu tệp khung (CircleCI, Buildkite, Bamboo, TeamCity, Tekton, Argo) + lệnh chép nguyên. Output
 * 01-nhan-dien, 02-doc-nhanh, 03-lam-hong, 04-thang-cap in TIẾNG VIỆT ⇒ vẽ lại hình/bảng tiếng Anh đúng từng dòng, ghi
 * "Vietnamese output translated". Các nền thật: bài ghi "Not run" ⇒ không bịa output. Ngày tháng/sự cố: chỉ theo bài.
 */
import { lamDeck, sql, yml, sh, two, three, box, icards, cmp, layers, steps, hx } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-09-5', code: 'JGC 9.5', title: 'Other CI/CD platforms you may meet', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0';
const TR = 'Vietnamese output translated';
const kt = (src, o = {}) => sql(src, { lang: 'kotlin', ...o });

const tw = (a, b, cols) => `<div class="hai" style="grid-template-columns:${cols}"><div class="k8-col">${a}</div><div class="k8-col">${b}</div></div>`;
const tt = (head, rows, o = {}) => {
  const { fs = 16, w = [], hc = [] } = o;
  const th = head.map((h, i) => `<th style="padding:5px 8px;${w[i] ? `width:${w[i]}px;` : ''}${hc[i] ? `background:${hc[i]}` : ''}">${h}</th>`).join('');
  const tr = rows.map((r) => '<tr>' + r.map((v) => `<td style="padding:4px 8px;line-height:1.3">${v}</td>`).join('') + '</tr>').join('');
  return `<table class="t" style="font-size:${fs}px"><tr>${th}</tr>${tr}</table>`;
};
const MK = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
const xe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* Hàng hộp có mũi tên + mô tả. */
function boxRow(items, o = {}) {
  const { w = 1110, bh = 80, gap = 26, fs = 19, dfs = 15, id = 'b95' } = o;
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

/* Hàng chuỗi: [{ t: 'CircleCI', w: ['test','build','⏸ hold','deploy'], a: [1,1,1], note }] — đợt chạy + ba câu trả lời. */
function chains(rows, o = {}) {
  const { w = 1110, rh = 50, gap = 10, id = 'c95' } = o;
  const lw = 150, aw = 3 * 92, cw = w - lw - aw - 20;
  const h = 34 + rows.length * (rh + gap);
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial">${MK(id)}`;
  ['build waits', 'deploy waits', 'person gates'].forEach((t, i) => { s += `<text x="${lw + cw + 20 + i * 92 + 46}" y="16" text-anchor="middle" font-size="13.5" font-weight="700" fill="#555">${t}</text>`; });
  ['for test', 'for test', 'deploy'].forEach((t, i) => { s += `<text x="${lw + cw + 20 + i * 92 + 46}" y="30" text-anchor="middle" font-size="13.5" font-weight="700" fill="#555">${t}</text>`; });
  rows.forEach((r, k) => {
    const y = 36 + k * (rh + gap), n = r.w.length, ga = 26, bw = (cw - ga * (n - 1)) / n;
    s += `<text x="${lw - 12}" y="${y + rh / 2 + 6}" text-anchor="end" font-size="17" font-weight="800" fill="#333">${r.t}</text>`;
    if (r.note) s += `<text x="${lw - 12}" y="${y + rh / 2 + 22}" text-anchor="end" font-size="11.5" fill="#888">${xe(r.note)}</text>`;
    r.w.forEach((t, i) => {
      const x = lw + i * (bw + ga), gate = t.startsWith('⏸'), m = gate ? P : t.includes('+') ? O : B;
      s += `<rect x="${x}" y="${y}" width="${bw}" height="${rh}" rx="10" fill="${hx(m)}14" stroke="${m}" stroke-width="2"/>`;
      const fsz = Math.min(16, Math.floor((bw - 10) / (t.length * 0.55)));
      s += `<text x="${x + bw / 2}" y="${y + rh / 2 + 6}" text-anchor="middle" font-size="${fsz}" font-weight="700" fill="${m}">${xe(t)}</text>`;
      if (i < n - 1) s += `<line x1="${x + bw + 1}" y1="${y + rh / 2}" x2="${x + bw + ga - 3}" y2="${y + rh / 2}" stroke="${N}" stroke-width="2.6" marker-end="url(#${id})"/>`;
    });
    r.a.forEach((v, i) => {
      const cx = lw + cw + 20 + i * 92 + 46, m = v ? G : R;
      s += `<circle cx="${cx}" cy="${y + rh / 2}" r="17" fill="${hx(m)}18" stroke="${m}" stroke-width="2"/><text x="${cx}" y="${y + rh / 2 + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${v ? 'yes' : 'NO'}</text>`;
    });
  });
  return s + '</svg>';
}

export const slides = lamDeck({ chuong: 'Chapter 9 — One pipeline, three platforms', bai: '9.5' }, [
  { cover: true, t: 'Other CI/CD platforms<br>you may meet', sub: 'CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows,<br>Octopus Deploy — look for the five things you already know.' },

  { t: 'What you will get from this lesson', body: `
<ul style="font-size:25px">
<li>Not expertise in seven tools: open a strange repo and say <b>where the pipeline lives</b>, <b>what runs first</b>, <b>which machine runs it</b>, <b>who stands in front of production</b></li>
<li>Tell SaaS, self-hosted and Kubernetes-native apart; read a strange pipeline quickly</li>
</ul>
${two(box('Analogy: a different car brand', 'A driver in another brand of car does not relearn driving: they look for the start button, the gear lever and the handbrake. Every CI tool answers the same five questions under different names.', 'lam'),
    box('↪ GitHub Actions 0.2 and 9.4', 'Workflows, jobs, steps, runners (the machines that take the work); approval gates. Here we only map what each tool calls them and where it behaves differently.', ''))}
${icards([
    ['rocket', 'CircleCI · TeamCity', 'Bamboo · Buildkite', B],
    ['net', 'Tekton · Argo Workflows', 'on Kubernetes', G],
    ['flag', 'Octopus Deploy', 'releases only', O],
  ], 3)}` },

  { t: 'Five questions for any pipeline', giua: true, body: `
${boxRow([
    { n: 'Question 1', t: 'Where is the config?', d: ['A file in the repository,', 'Kubernetes YAML, or only', 'on the tool’s server.'], m: B },
    { n: 'Question 2', t: 'What triggers it?', d: ['A push, a pull request,', 'a schedule, a new release,', 'a person clicking.'], m: O },
    { n: 'Question 3', t: 'Where does it run?', d: ['Vendor machines, company', 'machines, or a pod (smallest', 'container group in K8s).'], m: G },
    { n: 'Question 4', t: 'In what order?', d: ['Which job waits for', 'which, which run', 'in parallel.'], m: P },
    { n: 'Question 5', t: 'Keys and gates?', d: ['Where secrets come from,', 'who may let a version', 'into production.'], m: R },
  ], { fs: 20, dfs: 17, bh: 110 })}
${icards([
    ['play', 'Start button', 'what triggers it', O],
    ['gear', 'Gear lever', 'order and machines', G],
    ['lock', 'Handbrake', 'who stops it before production', R],
  ], 3)}
${box('Same five, different names', 'The rest of the lesson fills these five answers in for each tool.', 'xanh')}` },

  { t: 'A map of the seven tools', body: `
${layers([
    { t: 'A · CI/CD platforms', s: 'CircleCI, TeamCity, Bamboo, Buildkite — same family as GitHub Actions, Jenkins, GitLab CI: fetch code, build, test, possibly deploy.', i: 'rocket', mau: B },
    { t: 'B · Workflow engines on Kubernetes', s: 'Tekton, Argo Workflows — work runs as pods. Tekton targets CI/CD; Argo Workflows runs any graph of jobs (data, machine learning, builds).', i: 'net', mau: G },
    { t: 'C · A release tool', s: 'Octopus Deploy — starts after the CI machine has built: releases, environments, approvers.', i: 'flag', mau: O },
  ], { kw: 0, doc: true })}
${two(box('CI and CD', '<b>CI</b> (Continuous Integration): merge often, build and test automatically. <b>CD</b> (Continuous Delivery/Deployment): move the built version through environments. Some tools do both, some one half.', 'lam'),
    box('Two dates for job ads (read 9 Dec 2026)', 'CNCF lists <b>Argo</b> as graduated since 6 December 2022, <b>Tekton</b> accepted as incubating on 13 March 2026. Some older Tekton pages still say CD Foundation.', ''))}` },

  { t: 'Mapping table 1: four CI/CD platforms', body: `
${tt(['Concept', 'GitHub Actions · Jenkins · GitLab CI', 'CircleCI', 'TeamCity', 'Bamboo', 'Buildkite'], [
    ['File in the repo', '.github/workflows/ · Jenkinsfile · .gitlab-ci.yml', '.circleci/config.yml', '.teamcity/settings.kts (Kotlin)', 'bamboo-specs/bamboo.yaml or Java', '.buildkite/pipeline.yml'],
    ['Unit of work', 'job · stage · job', 'job', 'build configuration', 'plan → stage → job → task', 'step'],
    ['Ordering', 'needs · stages · stages/needs', 'requires', 'snapshot dependency (a build chain)', 'sequential stages', 'wait, depends_on'],
    ['Machine', 'runner · agent · runner', 'executor, self-hosted runner', 'build agent', 'agent + requirements', 'agent + queue'],
    ['Waiting for a person', 'environment · input · when: manual', 'job with type: approval', 'Build Approval build feature', 'stage with manual: true', 'block'],
    ['Reuse', 'reusable workflow · shared library · include', 'orb', 'build configuration template', '—', 'plugin'],
  ], { fs: 15.5, w: [130, 220] })}
${three(box('orb · executor', 'Packaged CircleCI config · the job’s environment: docker, machine, macos.', 'lam'),
    box('Snapshot dependency', 'B waits for A on the same source snapshot; Build Approval holds a build until named people approve.', ''),
    box('— = not verified', 'Bamboo’s Reuse cell: no solid official page read — ask the team.', 'do2'))}` },

  { t: 'Mapping table 2: Tekton, Argo, Octopus', body: `
${tt(['Concept', 'Tekton', 'Argo Workflows', 'Octopus Deploy'], [
    ['Configuration', 'Kubernetes resources: Task, Pipeline, PipelineRun', 'A Workflow resource', 'Project and deployment process on the Octopus server; can be stored in Git'],
    ['Unit of work', 'step in a Task; Task in a Pipeline', 'template; task in a dag', 'step in a deployment process'],
    ['Ordering', 'runAfter, finally', 'dependencies', 'step order; a lifecycle between environments'],
    ['Runs where', 'each Task is a pod', 'pods in the cluster', 'deployment target: a Tentacle, or Linux over SSH'],
    ['Waiting for a person', '<span class="do">No built-in gate found</span> (an add-on, Manual Approval Gate, exists)', 'suspend template', '“Manual Intervention Required” step'],
    ['Trigger', 'create a PipelineRun; Tekton Triggers receives events', 'submit a Workflow; CronWorkflow for schedules; events usually via Argo Events (separate)', 'create a release, usually as the last CI step'],
  ], { fs: 16.5, w: [160], hc: ['#404040', G, G, O] })}
${two(box('CRD', 'Custom Resource Definition — how you teach Kubernetes a new object type such as Pipeline or Workflow (Kubernetes course; agents on a cluster: 3.2).', 'lam'),
    box('Tentacle', 'Octopus’s small agent installed on a target machine.', ''))}` },

  { t: 'One LabFlow skeleton in six syntaxes', body: `
${sh(`cd jgc-lab
mkdir -p b95/mau/.circleci b95/mau/.buildkite b95/mau/bamboo-specs b95/mau/.teamcity b95/mau/k8s
cd b95
npm init -y
npm install js-yaml@4
# stand-in scripts ONLY for trying the skeleton: always succeed, test nothing
# on a real tool, the contents of mau/ are the root of the repository
mkdir -p mau/ci
(echo '#!/bin/sh'; echo 'exit 0') > mau/ci/test.sh
cp mau/ci/test.sh mau/ci/smoke.sh
chmod +x mau/ci/test.sh mau/ci/smoke.sh`, { title: 'b95 — needs the lab of 0.1', fs: 13 })}
${three(box('The shape', '<b>test → build → (human approval) → deploy</b>; build and deploy only echo. TeamCity shows only two chained builds; Tekton has no approval gate; in Tekton and Argo test only echoes too.', 'lam'),
    box('Real scripts', 'CircleCI, Buildkite, Bamboo call ./ci/test.sh and ./ci/smoke.sh (TeamCity only test.sh) — from 9.1. Missing ⇒ test red, nothing else reached. The stand-ins always exit 0.', 'do2'),
    box('Not run in this lesson', 'No account or cluster on the authoring machine: the five YAML files were only re-read with js-yaml; the Kotlin file not checked.', ''))}` },

  { t: 'CircleCI — .circleci/config.yml', body: tw(
    yml(`version: 2.1
jobs:
  test:
    docker:
      - image: node:22-bookworm
    steps:
      - checkout
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh`, { fs: 13 }) +
    yml(`  build:
    docker:
      - image: node:22-bookworm
    steps:
      - run: echo "dung va day anh"
  deploy:
    docker:
      - image: node:22-bookworm
    steps:
      - run: echo "deploy"`, { fs: 13 }) +
    box('jobs declare, workflows order', '<code>hold</code> (type: approval) exists only in the workflow; a <b>context</b> = a restrictable bag of variables.', 'lam'),
    yml(`workflows:
  release:
    jobs:
      - test
      - build:
          requires: [test]
          filters: pipeline.git.branch == "main"
      - hold:
          type: approval
          requires: [build]
          filters: pipeline.git.branch == "main"
      - deploy:
          requires: [hold]
          context: production
          filters: pipeline.git.branch == "main"`, { fs: 13, hl: [8, 9, 14] }) +
    yml(`      - build:
          requires: [test]
          filters:
            branches:
              only: main`, { fs: 13 }) +
    `<p class="cap" style="margin:0">Older spelling you will meet: <b>deprecated</b> in the configuration reference (read 9 Dec 2026) — read it, write expressions.</p>`, '1fr 1fr') },

  { t: 'Buildkite and TeamCity', body: tw(
    yml(`steps:
  - label: "test"
    key: "test"
    command: "./ci/test.sh && ./ci/smoke.sh"
  - wait
  - label: "build"
    key: "build"
    command: "echo build"
    branches: "main"
  - block: "duyet deploy"
    branches: "main"
  - label: "deploy"
    key: "deploy"
    command: "echo deploy"
    branches: "main"
    agents:
      queue: "deploy"`, { fs: 13.5, hl: [5, 10] }) +
    box('Buildkite', 'Steps run in <b>parallel</b> unless separated. <code>wait</code> = barrier, <code>block</code> = stop until a person unblocks, <code>queue</code> = a group of machines (like a Jenkins label). <code>branches: "main"</code>: added only on main.', 'lam'),
    kt(`import jetbrains.buildServer.configs.kotlin.*
import jetbrains.buildServer.configs.kotlin.buildSteps.script
version = "2026.03"
project {
    buildType(Test)
    buildType(Build)
}
object Test : BuildType({
    name = "test"
    steps { script { scriptContent = "./ci/test.sh" } }
})
object Build : BuildType({
    name = "build"
    steps { script { scriptContent = "echo build" } }
    dependencies { snapshot(Test) {} }
})`, { fs: 13, hl: [14] }) +
    box('TeamCity (Kotlin)', 'Two chained builds only; the repository declaration (VCS root) is left out, so it will not run as it stands.', ''), '1fr 560px') },

  { t: 'Bamboo — bamboo-specs/bamboo.yaml', body: tw(
    yml(`---
version: 2
plan:
  project-key: LAB
  key: FLOW
  name: LabFlow
stages:
  - Test stage:
    - Test
  - Build stage:
    - Build
  - Deploy stage:
      manual: true
      jobs:
        - Deploy`, { fs: 14.5, hl: [13] }),
    yml(`Test:
  tasks:
    - script:
        - ./ci/test.sh
        - ./ci/smoke.sh
Build:
  tasks:
    - script:
        - echo build
Deploy:
  tasks:
    - script:
        - echo deploy`, { fs: 14.5 }) +
    layers([
      { t: 'plan → stage → job → task', s: 'the hierarchy', i: 'layers', mau: B },
      { t: 'no checkout task?', s: 'Bamboo Specs inserts the checkout as the first task', i: 'git', mau: G },
      { t: 'deployment projects', s: 'separate, for releasing to environments — not used here', i: 'rocket', mau: O },
    ], { kw: 0, doc: true }), '1fr 1fr') },

  { t: 'Tekton — k8s/tekton.yaml', body: tw(
    yml(`apiVersion: tekton.dev/v1
kind: Pipeline
metadata:
  name: labflow
spec:
  tasks:
    - name: test
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo test
    - name: build
      runAfter: [test]
      taskSpec:
        steps:
          - name: run`, { fs: 12.5, hl: [14] }),
    yml(`            image: node:22-bookworm
            script: echo build
    - name: deploy
      runAfter: [build]
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo deploy
  finally:
    - name: report
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo report`, { fs: 12.5, hl: [4, 10] }) +
    box('finally · no checkout, no gate', '<code>finally</code> = Jenkins <code>post { always }</code>. Tekton does not clone for you: add a clone Task + a <b>workspace</b>; run via a PipelineRun.', 'do2'), '1fr 1fr') },

  { t: 'Argo Workflows — k8s/argo.yaml', body: tw(
    yml(`apiVersion: argoproj.io/v1alpha1
kind: Workflow
metadata:
  generateName: labflow-
spec:
  entrypoint: main
  templates:
    - name: say
      inputs:
        parameters:
          - name: msg
      container:
        image: alpine:3.23
        command: [echo, "{{inputs.parameters.msg}}"]
    - name: approve
      suspend: {}`, { fs: 13.5, hl: [15, 16] }),
    yml(`    - name: main
      dag:
        tasks:
          - name: test
            template: say
            arguments: {parameters: [{name: msg, value: test}]}
          - name: build
            dependencies: [test]
            template: say
            arguments: {parameters: [{name: msg, value: build}]}
          - name: approve
            dependencies: [build]
            template: approve
          - name: deploy
            dependencies: [approve]
            template: say
            arguments: {parameters: [{name: msg, value: deploy}]}`, { fs: 12, hl: [15] }) +
    box('dag · suspend · generateName', 'Each task names what it depends on; <code>suspend: {}</code> pauses until someone resumes; every submission gets a new name.', 'lam'), '480px 1fr') },

  { t: 'Try it 1: recognise the platform', body: tw(
    tt(['node 01-nhan-dien.mjs mau', 'Platform', 'top-level keys'], [
      ['.buildkite/pipeline.yml', 'Buildkite', 'steps'],
      ['.circleci/config.yml', 'CircleCI', 'version, jobs, workflows'],
      ['.teamcity/settings.kts', 'TeamCity', ''],
      ['bamboo-specs/bamboo.yaml', 'Bamboo Specs', 'version, plan, stages, Test, Build, Deploy'],
      ['k8s/argo.yaml', 'Argo Workflows (Workflow)', 'apiVersion, kind, metadata, spec'],
      ['k8s/tekton.yaml', 'Tekton (Pipeline)', 'apiVersion, kind, metadata, spec'],
    ], { fs: 16, w: [230, 200] }) +
    `<p class="cap" style="margin:0">Real run: macOS arm64, Node 26.8.1. “khoá” printed as top-level keys — ${TR}.</p>` +
    sh(`const THEO_DUONG_DAN = [
  ['CircleCI', /^\\.circleci\\/config\\.yml$/],
  ['Buildkite', /^\\.buildkite\\/pipeline\\.ya?ml$/],
  ['TeamCity', /^\\.teamcity\\//],
];`, { title: '01-nhan-dien.mjs (excerpt) — most families are recognised by path', fs: 13 }),
    box('Tekton and Argo: any file name', 'The program looks at <code>apiVersion</code>: tekton.dev/… or argoproj.io/… (an Application kind = Argo CD).', 'lam') +
    box('A file ≠ in use', 'Old repos keep forgotten Jenkinsfiles — check the build history.', 'do2') +
    box('No file ≠ no pipeline', 'Config may be clicked together on the server (Jenkins freestyle, TeamCity, Bamboo, Octopus), and paths can be changed.', 'do2'), '1fr 400px') },

  { t: 'Try it 2: read the order of a strange pipeline', body: `
${chains([
    { t: 'CircleCI', note: 'main only', w: ['test', 'build', '⏸ hold', 'deploy'], a: [1, 1, 1] },
    { t: 'Buildkite', note: 'main only', w: ['test', 'build', '⏸ block', 'deploy'], a: [1, 1, 1] },
    { t: 'Bamboo', w: ['test', 'build', '⏸ click “Deploy stage”', 'deploy'], a: [1, 1, 1] },
    { t: 'Argo', w: ['test', 'build', '⏸ approve', 'deploy'], a: [1, 1, 1] },
    { t: 'Tekton', w: ['test', 'build', 'deploy', 'report'], a: [1, 1, 0] },
  ], { rh: 48, gap: 10 })}
<p class="cap" style="margin:0">node 02-doc-nhanh.mjs mau — SIMULATION, not a real CI tool: five formats turned into one shape (name, must finish first, waits for a person?). Ignores branch conditions, matrices, caches, failures. ${TR}.</p>
${box('Tekton differs: nothing waits for a person', 'If the client requires approval, the team must install an extra component or move deployment behind a manual trigger elsewhere — ask early.', 'do2')}` },

  { t: 'Try it 3: delete one line, see what breaks', body: `
${chains([
    { t: 'CircleCI', note: 'deploy loses requires', w: ['test + deploy', 'build', '⏸ hold'], a: [1, 0, 0] },
    { t: 'Buildkite', note: 'delete “- wait”', w: ['test + build', '⏸ block', 'deploy'], a: [0, 1, 1] },
    { t: 'Bamboo', note: 'delete manual: true', w: ['test', 'build', 'deploy'], a: [1, 1, 0] },
    { t: 'Argo', note: 'deploy needs build', w: ['test', 'build', '⏸ approve + deploy'], a: [1, 1, 0] },
    { t: 'Tekton', note: 'build loses runAfter', w: ['test + build', 'deploy', 'report'], a: [0, 0, 0] },
  ], { rh: 42, gap: 8, id: 'c95b' })}
<p class="cap" style="margin:0">node 03-lam-hong.mjs mau — SIMULATION, edits in memory only. ${TR}. None of these is a syntax error: the configuration stays valid and does something else.</p>
${two(box('Buildkite', 'Without wait the image is built and pushed before test finishes — deploy still sits behind block, so a quick look suggests all is well.', 'lam'),
    box('Trap — “it shows an approval step, so production is protected”', 'In Argo the step is still there; nothing depends on it. Trace dependencies <b>backwards from deploy</b>, and verify once that deploy stays still when nobody clicks.', 'do2'))}` },

  { t: 'SaaS, self-hosted, or on Kubernetes?', body: tw(
    layers([
      { t: 'Fully SaaS', s: 'Vendor runs the coordinator and machines: CircleCI Cloud, Octopus Cloud, Buildkite with hosted agents.', i: 'cloud', mau: B },
      { t: 'Hybrid', s: 'Vendor coordinates, your machines work: Buildkite self-managed agents, CircleCI self-hosted runners.', i: 'sync', mau: O },
      { t: 'Self-hosted', s: 'You maintain both: TeamCity On-Premises, Bamboo Data Center, Octopus Server, CircleCI Server (in your K8s), Jenkins.', i: 'server', mau: N },
      { t: 'Born for Kubernetes', s: 'An extension of the cluster: Tekton, Argo Workflows — you look after cluster, permissions, storage, logs.', i: 'net', mau: G },
    ], { kw: 0, doc: true }),
    tt(['The client’s question', 'SaaS', 'Hybrid', 'Self / in-cluster'], [
      ['Who patches the coordinator?', 'Vendor', 'Vendor', 'You'],
      ['Where is code checked out?', 'Vendor machines', 'Your machines', 'Your machines'],
      ['Reach a closed network?', 'Hard; a path must be opened', 'Yes, the agent calls out or sits inside', 'Yes'],
      ['On call when the queue jams?', 'The vendor, while you wait', 'Shared', 'You'],
    ], { fs: 15, w: [150] }) +
    box('Two separate questions', 'Where the dispatch office sits ≠ where the cars park. “Hybrid” alone does not keep secrets in: it depends where you store them. A way of thinking, not a product promise.', 'lam'), '1fr 1fr') },

  { t: 'If the project uses Bamboo', giua: true, body: `
${boxRow([
    { n: '8 Sep 2025', t: 'Announcement', d: ['Atlassian announces the', 'sunset of its Data', 'Center products'], m: B },
    { n: '30 Mar 2026', t: 'No new customers', d: ['New subscriptions stop', 'for new customers'], m: O },
    { n: '30 Mar 2028', t: 'Last licences', d: ['Existing customers can', 'buy new licences until'], m: N },
    { n: '28 Mar 2029', t: 'End of life', d: ['“support ends on', 'March 28, 2029”'], m: R },
  ], { fs: 22, dfs: 18, bh: 120, id: 'b95b' })}
${two(box('For you', 'A Bamboo project likely has <b>migration work ahead</b> — the porting skill of this chapter applies directly: inventory of three layers, nine tests with evidence, only one platform holds the production key.', 'xanh'),
    box('Check the official page', 'for any client’s specific terms before advising. The Bamboo Data Center documentation pages also carry the line “support ends on March 28, 2029”. TeamCity: only On-Premises docs were read.', 'do2'))}` },

  { t: 'CI is not CD: a tool that only releases', body: `
${boxRow([
    { n: 'CI', t: 'Build once', d: ['Test, build, scan, push', 'a versioned package.'], m: B },
    { n: 'CD', t: 'Create a release', d: ['Freeze which package', 'and which process.'], m: O },
    { n: 'CD', t: 'dev', d: ['Deployed automatically.'], m: G },
    { n: 'CD', t: 'staging', d: ['Same release, different', 'environment settings.'], m: G },
    { n: 'CD', t: 'production', d: ['A person approves first;', 'roll back = deploy the', 'older release again.'], m: R },
  ], { fs: 20, dfs: 15.5, id: 'b95c' })}
${two(box('“Octopus assumes you already have a CI system up and running”', 'The CI machine builds a package; Octopus creates a <b>release</b> and moves the same bundle through environments. A <b>lifecycle</b> sets the promotion path: phases in sequence, an earlier phase must succeed first.', 'lam'),
    box('Analogy: a central kitchen', 'CI cooks one batch and labels it with a lot number. Delivery takes that exact lot to the tasting counter, then to customers. Nobody cooks again at each counter.', ''))}` },

  { t: 'Try it 4: why “build once” matters', body: tw(
    tt(['node 04-thang-cap.mjs', 'package hash'], [
      ['<b>A: each environment rebuilds commit a1b2c3d</b>', ''],
      ['dev', '71454b857a6a'],
      ['staging', '6f987c586a3e'],
      ['production', 'a669ae378e7e'],
      ['<b>B: build ONCE, frozen as release 1.4.0</b>', ''],
      ['dev', '8f305fe09c58 (release 1.4.0)'],
      ['production', '<span class="do">REFUSED: release 1.4.0 has not passed staging</span>'],
      ['staging', '8f305fe09c58 (release 1.4.0)'],
      ['production', '<span class="xanh">8f305fe09c58 (release 1.4.0)</span>'],
    ], { fs: 16.5, w: [300] }) +
    `<p class="cap" style="margin:0">SIMULATION, not Octopus — rule from octopus.com/docs/releases/lifecycles. ${TR} (TỪ CHỐI = REFUSED).</p>`,
    box('Approach A', 'One commit, three hashes (made to differ on purpose; in real life timestamps, base images, libraries). Staging-tested ≠ production.', 'do2') +
    box('Approach B', 'One hash end to end; production refused until the release passed staging.', 'xanh') +
    box('Trap — “used Argo” on your CV', '<b>Argo Workflows</b> runs a chain of jobs and finishes; <b>Argo CD</b> keeps pulling the cluster back to Git (GitOps). Write the full name.', 'lam'), '1fr 440px') },

  { t: 'The attacker’s view: the CI holds your keys', body: tw(
    box('CircleCI incident report, 12 January 2023', 'On <b>16 December 2022</b> malware on a CircleCI engineer’s laptop stole an SSO session that had already passed two-factor authentication. The attacker reached part of production and took customers’ environment variables, tokens and keys. Data was encrypted at rest, but the decryption keys were pulled from a running process. Customers were told to <b>rotate all secrets</b>.', 'do2') +
    box('Not specific to CircleCI', 'Any place that stores CI secrets is a target.', ''),
    icards([
      ['clock', 'Short-lived tokens', 'issued per run (OIDC, GitHub Actions 6.3) over keys that live forever', B],
      ['lock', 'Secrets only where needed', 'CircleCI contexts: restricting the approval job does not limit who approves — restrict the downstream job that uses the secret', R],
      ['list', 'A list of secrets', 'name, what it opens, who can rotate it — nobody wants to search on a bad day', G],
    ], 1), '1fr 1fr') },

  { t: 'How companies do it: the quick-reading sheet', body: tw(
    yml(`UNFAMILIAR PIPELINE SHEET — repository: ________
1. Platform and config files : (is anything still clicked on the server?)
2. Triggers                  : (push, PR, schedule, release, manual)
3. Where it runs             : (vendor / company machine / pod; who patches)
4. Order                     : (draw it; mark parallel parts)
5. Package produced          : (name, version; how many times built)
6. Secrets                   : (names, which job gets them; NEVER the values)
7. Before production         : (who approves; have you seen it really block)
8. Rollback                  : (what to click, how long, who knows how)
Not understood, need to ask  :`, { fs: 13 }) +
    box('Fill it in on day one', 'and send it to your mentor.', 'xanh'),
    icards([
      ['git', 'Already chosen', 'files reviewed like code; clicked settings moved into code', B],
      ['user', 'Approver + record', 'of who clicked, for production deploys', P],
      ['search', 'Intern tasks', '“why is it red”, “add a scan step”, “list old pipelines”', O],
      ['warn', 'Do not click to see', 'a re-run may push an old version — read, draw, ask', R],
    ], 1), '1fr 400px') },

  { t: 'What if…? And cuongthai.com', body: two(
    tt(['What if…?', 'Then'], [
      ['Built with GitHub Actions, released with Octopus', 'Normal: the last CI step pushes the package and creates the release. Ask which side sets the version number.'],
      ['Two tools deploy to the same target', 'Stop and report it. cuongthai.com, 3 July 2026: two deploy processes raced, the feed returned 500 (schema behind the new image).'],
      ['“How long to move from A to B?”', 'Do not guess: fill in the sheet for every pipeline, count what the new side lacks.'],
      ['An eighth tool', 'The same five questions. Azure Pipelines: the Azure DevOps course.'],
    ], { fs: 16, w: [190] }),
    box('cuongthai.com needs none of the seven', 'Actions lints and type-checks; images built at home; the VPS swaps with deploy-nha.sh. One person, one VPS. Tekton or Argo would also bring a whole cluster to maintain.', 'lam') +
    box('But “a release is frozen” applies now', '23 Sep 2026: the script pushed HEAD at push time, not the deployed commit — 26 undeployed commits reached GitHub. Fix: pin the SHA at the start.', 'do2') +
    box('A release tool pays off when', 'several environments, customers and clickers — and you must answer “which version is where”.', 'xanh')) },

  { t: 'The interviewer will ask', giua: true, body: cmp(['Level', 'Question', 'Core answer', 'Follow-up', 'Common mistake'], [
    ['Intern / Fresher', 'A tool you never used — week one?', 'Find the config, answer the five questions, map to a known platform, read recent logs, ask about gaps.', 'Read the docs cover to cover? → by question, project first', '“I will take a course first”'],
    ['Intern / Fresher', 'CI vs CD — where is Octopus?', 'CI builds and tests each change; CD moves the built version; Octopus takes over after CI.', 'Why not rebuild for prod? → run what was tested', 'CD = one more scp at the end'],
    ['1–2 yrs', 'SaaS + self-hosted agents safer?', 'Depends: code runs on our machines, but the vendor’s coordinator picks commands and may hold secrets.', 'Vendor breached? → rotate, check logs, short-lived tokens', '“Agent inside, so safe”'],
    ['3+ yrs', 'Team on Bamboo Data Center — plan?', 'Inventory plans + deployment projects, find gaps, port one plan, broken-case checks, parallel, one side deploys.', 'History and permissions? → decide separately', 'Migration = translating syntax'],
  ], { fs: 17.5, kw: 110, hm: ['#404040', B, G, O, R] }) },

  { t: 'Summary', to: true, body: `
<ul>
<li>A new tool: <b>config, trigger, where it runs, order, secrets and gates</b></li>
<li>CircleCI, TeamCity, Bamboo, Buildkite = CI/CD; <b>Tekton, Argo</b> = pods on K8s; <b>Octopus</b> starts after CI</li>
<li>Two questions: where is the <b>coordinator</b>, where do <b>jobs</b> run</li>
<li>One changed dependency line can open the door — config still valid</li>
<li><b>Build once</b>; any secret store is a target — rotate, use short-lived tokens</li>
</ul>
${box('Next', '<b>9.6 — Lab 9: two ports that look green</b> — the lab for the whole chapter.', 'lam')}` },
]);
