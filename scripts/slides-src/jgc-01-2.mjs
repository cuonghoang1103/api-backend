/**
 * jgc-01-2 — Jenkins & GitLab CI · Chapter 1 · Lesson 1.2 "Controller, agents, executors and labels"
 * (slide EN, khuôn PG kiểu FU, 09/12/2026).
 * Nguồn: content/courses/jenkins-gitlab-ci (bài jgc-1-2) — bản chữ EN: slide-jgc/src/jgc-1-2-controller-agent.txt.
 * Output thật chép từ bài (01-label, 02-hang-doi, đo CPU, 04-hai-executor.sh, 03-giu-executor) — chữ tiếng Việt vẽ lại tiếng
 * Anh / thành biểu đồ, GIỮ NGUYÊN mọi con số và câu lý do chờ (tiếng Anh gốc của Jenkins). Lệnh cần Jenkins/Docker: "reference".
 */
import { lamDeck, jf, yml, sql, sh, two, three, box, vsd, c, kw, ic, icards, cmp, layers, steps, hx, esc } from './_jgc-chung.mjs';

export const deck = { key: 'jgc-01-2', code: 'JGC 1.2', title: 'Controller, agents, executors and labels', sub: 'Jenkins & GitLab CI — from Jenkinsfile to .gitlab-ci.yml' };

const B = '#336791', O = '#e08a1e', G = '#2f7d4f', R = '#c0392b', N = '#b85a2b', P = '#7b4fa0', GR = '#777777';

/* Hộp nối mũi tên, nhiều dòng chữ. */
const flowM = (items, { w = 1110, h = 150, fs = 19, sfs = 15, gap = 34 } = {}) => {
  const n = items.length, bw = (w - gap * (n - 1)) / n;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial"><defs><marker id="fmE" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  items.forEach((it, i) => {
    const x = i * (bw + gap), m = hx(it.mau || B);
    s += `<rect x="${x + 2}" y="3" width="${bw - 4}" height="${h - 6}" rx="12" fill="${m}12" stroke="${m}" stroke-width="2.4"/>`;
    if (it.i) s += ic(it.i, { x: x + 12, y: 13, s: 28, m });
    s += `<text x="${x + (it.i ? 46 : bw / 2)}" y="35" text-anchor="${it.i ? 'start' : 'middle'}" font-size="${fs}" font-weight="800" fill="${m}">${esc(it.t)}</text>`;
    let y = 62;
    (it.l || []).forEach((ln) => { s += `<text x="${x + bw / 2}" y="${y}" text-anchor="middle" font-size="${sfs}" fill="#444">${esc(ln)}</text>`; y += sfs + 6; });
    if (i < n - 1) s += `<line x1="${x + bw}" y1="${h / 2}" x2="${x + bw + gap - 3}" y2="${h / 2}" stroke="${N}" stroke-width="3" marker-end="url(#fmE)"/>`;
  });
  return s + '</svg>';
};

/* Kiến trúc: controller + 2 agent với ô executor. */
const kienTruc = () => {
  const W = 1110, H = 220;
  const slot = (x, y, t, m) => `<rect x="${x}" y="${y}" width="118" height="34" rx="7" fill="${m}22" stroke="${m}" stroke-width="2"/><text x="${x + 59}" y="${y + 23}" text-anchor="middle" font-size="14.5" font-weight="700" fill="${m}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial"><defs><marker id="ktA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${N}"/></marker></defs>`;
  s += `<rect x="2" y="10" width="400" height="200" rx="16" fill="${B}12" stroke="${B}" stroke-width="2.6"/>` + ic('server', { x: 18, y: 22, s: 32, m: B }) +
    `<text x="60" y="46" font-size="22" font-weight="800" fill="${B}">Controller</text>` +
    `<text x="22" y="82" font-size="15.5" fill="#333">web UI · configuration · plugins</text><text x="22" y="104" font-size="15.5" fill="#333">secrets · history · queue</text>`;
  s += `<rect x="22" y="128" width="360" height="62" rx="10" fill="#fff" stroke="${R}" stroke-width="2" stroke-dasharray="6 4"/><text x="202" y="155" text-anchor="middle" font-size="15.5" font-weight="700" fill="${R}">built-in node: 0 executors</text><text x="202" y="177" text-anchor="middle" font-size="14" fill="#555">(the dispatcher does not drive)</text>`;
  const ag = (y, t, lab, n, m) => {
    let r = `<rect x="700" y="${y}" width="408" height="92" rx="14" fill="${m}12" stroke="${m}" stroke-width="2.4"/>` + ic('cpu', { x: 714, y: y + 10, s: 28, m }) +
      `<text x="750" y="${y + 32}" font-size="19" font-weight="800" fill="${m}">${t}</text><text x="1096" y="${y + 32}" text-anchor="end" font-size="15" fill="#444">labels: ${lab}</text>`;
    for (let k = 0; k < n; k++) r += slot(716 + k * 130, y + 46, `executor ${k}`, m);
    return r;
  };
  s += ag(10, 'agent1', 'linux', 1, G) + ag(118, 'agent2', 'linux docker', 2, O);
  s += `<line x1="406" y1="56" x2="694" y2="56" stroke="${N}" stroke-width="3" marker-end="url(#ktA)" marker-start="url(#ktA)"/><line x1="406" y1="164" x2="694" y2="164" stroke="${N}" stroke-width="3" marker-end="url(#ktA)" marker-start="url(#ktA)"/>`;
  s += `<text x="550" y="46" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">SSH or inbound</text><text x="550" y="154" text-anchor="middle" font-size="15" font-weight="700" fill="${N}">SSH or inbound</text>`;
  s += `<text x="550" y="98" text-anchor="middle" font-size="14" fill="#555">two builds on agent2 share</text><text x="550" y="116" text-anchor="middle" font-size="14" fill="#555">CPU, RAM, disk, network ports</text>`;
  return s + '</svg>';
};

/* 02-hang-doi.mjs: phút chờ từng build theo số executor. */
const choChart = () => {
  const data = [[1, [0, 5, 10, 15, 20, 25], 36], [2, [0, 0, 4, 4, 8, 8], 19], [3, [0, 0, 0, 3, 3, 3], 14], [6, [0, 0, 0, 0, 0, 0], 11]];
  const W = 1110, H = 250, gw = 262, gap = (W - 4 * gw) / 3, y0 = 186, k = 5.6;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  data.forEach(([e, w, last], g) => {
    const x0 = g * (gw + gap), m = [R, O, B, G][g];
    s += `<text x="${x0 + gw / 2}" y="20" text-anchor="middle" font-size="18" font-weight="800" fill="${m}">${e} executor${e > 1 ? 's' : ''}</text>`;
    s += `<line x1="${x0}" y1="${y0}" x2="${x0 + gw}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
    w.forEach((v, i) => {
      const bx = x0 + 8 + i * 42, h = Math.max(2, v * k);
      s += `<rect x="${bx}" y="${y0 - h}" width="32" height="${h}" rx="4" fill="${m}"/>`;
      s += `<text x="${bx + 16}" y="${y0 - h - 6}" text-anchor="middle" font-size="14" font-weight="700" fill="#333">${v}</text>`;
      s += `<text x="${bx + 16}" y="${y0 + 18}" text-anchor="middle" font-size="13" fill="#666">#${i + 1}</text>`;
    });
    s += `<text x="${x0 + gw / 2}" y="${y0 + 46}" text-anchor="middle" font-size="16" font-weight="700" fill="${m}">last build done: minute ${last}</text>`;
  });
  return s + '</svg>';
};

/* Đo CPU: việc/giây theo số việc cùng lúc. */
const cpuChart = () => {
  const d = [[1, 0.31, 0.31, 3.3], [2, 0.31, 0.31, 6.4], [5, 0.33, 0.33, 14.9], [10, 0.52, 0.44, 19.2], [20, 1.18, 1.14, 16.9], [40, 2.75, 2.61, 14.6]];
  const W = 440, H = 306, y0 = 256, k = 10.5, bw = 52, gap = 22;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  s += `<text x="0" y="18" font-size="14" font-weight="700" fill="#555">tasks/second (bars) · n× at once · avg s per task</text>`;
  s += `<line x1="0" y1="${y0}" x2="${W}" y2="${y0}" stroke="#999" stroke-width="2"/>`;
  d.forEach(([n, , avg, tp], i) => {
    const x = 10 + i * (bw + gap), h = tp * k, m = n <= 10 ? G : R;
    s += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" rx="5" fill="${m}"/>`;
    s += `<text x="${x + bw / 2}" y="${y0 - h - 7}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${tp}</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 20}" text-anchor="middle" font-size="15" font-weight="700" fill="#333">${n}×</text>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 40}" text-anchor="middle" font-size="14" fill="#666">${avg.toFixed(2)} s</text>`;
  });
  s += `<line x1="${10 + 3 * (bw + gap) + bw + gap / 2}" y1="30" x2="${10 + 3 * (bw + gap) + bw + gap / 2}" y2="${y0}" stroke="#555" stroke-width="2" stroke-dasharray="5 4"/>`;
  s += `<text x="${10 + 3 * (bw + gap) + bw + gap / 2 + 6}" y="38" font-size="14" font-weight="700" fill="#555">10 cores</text>`;
  return s + '</svg>';
};

/* 03-giu-executor.mjs: ô executor theo thời gian, ba kiểu viết. */
const giuSlot = () => {
  const W = 1110, H = 250, x0 = 300, u = 150;
  const seg = (x, w, y, t, m, dash) => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="7" fill="${dash ? '#fff' : m}" stroke="${m}" stroke-width="2.2"${dash ? ' stroke-dasharray="6 4"' : ''}/><text x="${x + w / 2}" y="${y + 26}" text-anchor="middle" font-size="15" font-weight="700" fill="${dash ? m : '#fff'}">${t}</text>`;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial">`;
  const lane = (y, t, sub, m) => `<text x="0" y="${y + 18}" font-size="17" font-weight="800" fill="${m}">${t}</text><text x="0" y="${y + 38}" font-size="14" fill="#555">${sub}</text>`;
  s += lane(10, 'A · agent on top +', 'a stage asks for an agent too', R) + seg(x0, u, 10, 'top agent: slot taken', R) + seg(x0 + u + 10, u * 1.3, 10, 'Test asks: 0 free → waits', R, 1);
  s += `<text x="${x0 + u * 2.4 + 30}" y="36" font-size="16" font-weight="800" fill="${R}">STUCK — deadlock</text>`;
  s += lane(100, 'B · input inside steps', 'one slot, held the whole time', O) + seg(x0, u, 100, 'test', O) + seg(x0 + u, u * 1.4, 100, 'input: waiting for a person', O) + seg(x0 + u * 2.4, u, 100, 'deploy', O);
  s += `<text x="${x0 + u * 3.4 + 14}" y="126" font-size="16" font-weight="800" fill="${O}">DONE · others: 0 free</text>`;
  s += lane(190, 'C · agent none,', 'stage-level input', G) + seg(x0, u, 190, 'Test (slot)', G) + seg(x0 + u, u * 1.4, 190, 'input: slot FREE (1)', G, 1) + seg(x0 + u * 2.4, u, 190, 'Deploy (slot)', G);
  s += `<text x="${x0 + u * 3.4 + 14}" y="216" font-size="16" font-weight="800" fill="${G}">DONE</text>`;
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 1 — Jenkins architecture', bai: '1.2' }, [
  { cover: true, t: 'Controller, agents,<br>executors and labels', sub: 'Which machine your build really runs on —<br>and why it sometimes waits forever.' },

  { t: 'Half an hour “pending”, and no log', body: two(`
${box('First-week situation', 'You click <b>Build Now</b>; half an hour later it is still pending. No error log — <b>not a single command has run</b>. Whoever reads the queue finds the cause in minutes; whoever does not clicks Build Now three more times and makes the queue longer.', 'do2')}
${box('Already covered — GitHub Actions 2.1 / 13.1', 'A runner pulls work, runs it, sends logs back.', 'lam')}`,
    `<div class="tcap">Jenkins differs in three places — the three parts of this lesson</div>` +
    icards([
      ['net', 'Who calls whom', 'The controller <b>may call</b> the working machine (SSH) — or the agent calls in.', B],
      ['layers', 'One machine, several slots', 'A machine is split into <b>executors</b>.', O],
      ['server', 'The coordinator can build', '…unless you forbid it: built-in node = <b>0 executors</b>.', R],
    ], 1) + box('Afterwards you can', 'add an agent, write labels, read the waiting reason, choose executors <b>for a reason</b>.', 'xanh')) },

  { t: 'A taxi dispatch office', to: true, body: icards([
    ['server', 'Controller = the dispatch office', 'Takes orders, queues them, keeps the books and the safe. A good dispatcher <b>does not drive</b>.', B],
    ['list', 'Node = every car in the register', 'Any machine that can run work — including the dispatcher’s own seat (the <b>built-in node</b>).', GR],
    ['cpu', 'Agent = a car with a driver', 'A node other than the controller, running a small process connected to the office.', G],
    ['user', 'Executor = a passenger slot', 'A car with two slots carries two orders at once, <b>on one engine</b>.', O],
    ['tag', 'Label = “seven seats”, “child seat”', 'The customer states a need; the office picks a matching car, not a number plate.', P],
    ['clock', 'Queue = the waiting board', 'Orders without a matching free slot sit here — <b>with a reason</b>.', R],
  ], 2) },

  { t: 'The path of one build, leg by leg', body: `
${kienTruc()}
${flowM([
    { t: '1 · Signal', mau: GR, l: ['click, webhook, schedule:', 'a queue item'] },
    { t: '2 · Label match', mau: B, l: ['online node matching the', 'expression + free executor'] },
    { t: '3 · Executor taken', mau: O, l: ['held until the agent', 'block ends — even idle'] },
    { t: '4 · Run on the agent', mau: G, l: ['checkout + sh on that machine;', 'Groovy still on the controller'] },
    { t: '5 · Send back', mau: N, l: ['logs + artifacts stored on', 'the controller; slot freed'] },
  ], { h: 110, fs: 16.5, sfs: 13, gap: 24 })}
${box('“Stuck” — at which leg?', 'Leg 2 (no machine yet): <b>no command log at all</b>. Leg 4 (a command hangs): the log stops at a <b>specific command</b>.', 'lam')}` },

  { t: 'Why not build on the controller', body: `
${icards([
    ['shield', 'Safety', 'Controller Isolation: builds on the built-in node have the <b>same file-system access as the Jenkins process</b> — one sh line can read config and the secret store (1.3).', R],
    ['cpu', 'Resource contention', 'A heavy npm ci or image build eats CPU, RAM and disk of the machine serving the UI and queue to the <b>whole company</b>.', O],
    ['fire', 'Shared failure', 'A build that fills the controller’s disk breaks more than itself: Jenkins can no longer write history and config.', N],
  ], 3)}
${two(steps(['Add agents <b>first</b> — with no executor anywhere, builds cannot start', 'Manage Jenkins → Nodes → Built-In Node → Configure', 'Number of executors = <b>0</b> (you did this in lab 0.1)']),
    vsd('<p style="margin:0;font-size:19px">“A one-machine lab — let the built-in node build.” The habit follows you: <code>agent any</code> lands on the controller and nobody notices — it stays green.</p>',
      '<p style="margin:0;font-size:19px">0 executors from the lab on; “waits because there is no agent” is <b>correct</b> behaviour.</p>', '✗ Trap', '✓ Avoid it'), 'r37')}` },

  { t: '“0 executors” ≠ the controller runs nothing', body: `
${two(icards([
      ['server', 'Controller · lightweight (flyweight) slot', 'Runs the pipeline’s <b>Groovy</b>: stages, if, loops, <code>script {}</code>, and waits at <code>input</code>. Does not count toward executors.', B],
    ], 1), icards([
      ['cpu', 'Agent · 1 executor', 'Runs the steps that need a working machine: <code>sh</code>, <code>checkout</code> inside an agent/node block.', G],
    ], 1))}
${box('So with <code>agent none</code> + <code>input</code>', 'The pipeline waits <b>on the controller</b>, in that lightweight slot, holding <b>no</b> agent executor.', 'xanh')}
${vsd('<p style="margin:0;font-size:20px">Process heavy data in Groovy inside <code>script {}</code> — read a huge log or JSON and loop over every line — even in a stage with an agent: it eats the <b>controller’s</b> CPU and RAM.</p>',
      '<p style="margin:0;font-size:20px">Put that work in a script and call it with <code>sh</code>, so it runs <b>on the agent</b>.</p>', '✗ Do not', '✓ Do')}
${box('Do not confuse two protections', '<b>Agent → Controller Access Control</b> (always on since 2.326) stops agents reaching back into the controller. It does nothing for a build running <b>on</b> the controller.', 'do2')}` },

  { t: 'Connecting agents: who calls whom', body: `
${cmp(['Method', 'Who opens the connection', 'What must be open', 'Fits when'], [
    ['SSH (SSH Build Agents plugin)', '<b>controller</b> calls the agent', 'the agent accepts SSH from the controller', 'a fixed Linux machine the controller can reach'],
    ['Inbound over TCP', '<b>agent</b> calls the controller', 'a separate TCP port on the controller', 'older setups that already opened it'],
    ['Inbound over WebSocket', '<b>agent</b> calls the controller', 'only the Jenkins HTTP(S) address', 'agents behind <b>NAT</b> or outbound-only firewalls'],
  ], { fs: 16.5, kw: 0, hm: ['#404040', B, O, G] })}
${two(flowM([
      { t: 'SSH · 1', i: 'key', mau: B, l: ['controller opens SSH: key', 'in Credentials, checks host key'] },
      { t: 'SSH · 2', i: 'file', mau: B, l: ['copies remoting.jar,', 'starts it with agent’s Java'] },
    ], { w: 545, h: 104, fs: 16, sfs: 13, gap: 24 }),
    flowM([
      { t: 'Inbound · 1', i: 'term', mau: O, l: ['java -jar agent.jar', 'with node name + secret'] },
      { t: 'Inbound · 2', i: 'check', mau: O, l: ['right secret ⇒ node', 'online, takes builds'] },
    ], { w: 545, h: 104, fs: 16, sfs: 13, gap: 24 }))}
${two(box('Java on every agent', 'Even for Node.js projects: <b>Java 21 or 25</b> (support policy, read 8 Dec 2026), independent of the JDK you build with. Ignore “Java 8” guides.', 'lam'),
    box('Words', 'Inbound = old name <b>JNLP</b> (JNLP4-connect). TCP listener off in most packages; Docker images expose <b>50000</b> — the lab does not publish it.', ''))}` },

  { t: 'Step 1: add agent2 over WebSocket', body: `
${sh(`#!/usr/bin/env bash
# Runs INSIDE the container: the agent calls the controller over WebSocket
set -euo pipefail
mkdir -p "$HOME/agent2" && cd "$HOME/agent2"
read -rsp 'Dán secret của node agent2 rồi Enter: ' secret; echo
umask 077
printf '%s' "$secret" > secret-file
curl -fsSO http://jenkins:8080/jnlpJars/agent.jar
exec java -jar agent.jar -url http://jenkins:8080/ -name agent2 \\
  -secret @secret-file -webSocket -workDir "$HOME/agent2"`, { title: 'jgc-lab/lab/agent2.sh — passed shellcheck · prompt = “Paste node agent2’s secret, then Enter”', fs: 12.5, hl: [5, 10] })}
${two(sh(`$ cd jgc-lab/lab
$ docker compose run --rm --no-deps --user jenkins \\
    -v "$PWD/agent2.sh:/agent2.sh:ro" --entrypoint bash agent /agent2.sh`, { title: 'reference — not run (no Docker / Jenkins)', fs: 11.5 }) +
    box('First, in the UI', 'New Node <b>agent2</b>, Permanent, 1 executor, <code>/home/jenkins/agent2</code>, labels <code>linux ws</code>, “connecting it to the controller” + <b>WebSocket</b>.', 'lam'),
    box('You should see', 'No echo of the secret; agent.jar logs a connection; <b>agent2 online</b>; Ctrl+C takes it offline. Done when online with <b>no extra port</b> in compose.yaml.', 'xanh') +
    box('Secret hygiene', '<code>read -s</code> ⇒ not in shell history; <code>-secret @secret-file</code> ⇒ not in the process list. <code>http://</code> only inside one machine — beyond it, HTTPS.', 'do2'))}` },

  { t: 'Labels: say what you need, not which machine', body: two(
    `${box('Ask by capability', '<code>agent { label \'linux && docker\' }</code>. A replacement machine needs the right labels, not edits to dozens of Jenkinsfiles. Name them <b>linux, node22, docker, deploy-prod</b> — not people or rooms.', 'lam')}
${layers([
      { t: 'Assigned', s: 'linux, docker', i: 'tag', mau: B },
      { t: 'Automatic', s: 'agent2 — the node name itself', i: 'cpu', mau: O },
      { t: 'Matches', s: 'linux · agent2 · linux && !agent1', i: 'check', mau: G },
    ], { kw: 120 })}
${box('Do not pin a machine name', 'If that machine is replaced, a pinned build waits forever.', 'do2')}`,
    cmp(['Expression', 'Meaning'], [
      ['a && b', 'the node has both labels'],
      ['a || b', 'either one is enough'],
      ['!a', 'the node lacks label a'],
      ['(a || b) && c', 'parentheses group; precedence <b>!</b>, then <b>&&</b>, then <b>||</b>'],
      ['empty', 'matches every node'],
    ], { fs: 18, kw: 150, hm: ['#404040', B] }) +
    `<p class="nho" style="margin:0">Also <code>-></code> (implies) and <code>&lt;-></code> (rare). <b>No</b> wildcards (node*) or regular expressions. <code>agent any</code> = any machine.</p>` +
    box('Node “Usage” setting', '“Use as much as possible” or <b>“Only build jobs with label expressions matching this node”</b> — for expensive or sensitive machines, so someone’s <code>agent any</code> cannot take them.', 'xanh'), 'r46') },

  { t: 'Step 2: guess where each build lands', body: `
${cmp(['nodes.yaml', 'built-in', 'agent1', 'agent2', 'may-win', 'may-gpu'], [
    ['executors', '0', '1', '2', '1', '1'],
    ['labels', '[]', '[linux]', '[linux, docker]', '[windows] · only matching labels', '[gpu] · <span class="do">offline</span>'],
  ], { fs: 15, kw: 0, hm: ['#404040', GR, G, O, B, R] })}
<div class="tcap">node 01-label.mjs — SIMULATED; builds arrive in turn, none finishes; Vietnamese translated (CHẠY = runs, CHỜ = waits)</div>
${cmp(['Expression', 'Matches', 'Result'], [
    ['linux', 'agent1, agent2', '<span class="xanh">RUNS on agent1, executor 0</span>'],
    ['linux && docker', 'agent2', '<span class="xanh">RUNS on agent2, executor 0</span>'],
    ['linux && !docker', 'agent1', '<span class="do">WAITS:</span> Waiting for next available executor on ‘linux && !docker’'],
    ['windows || linux', 'agent1, agent2, may-win', '<span class="xanh">RUNS on agent2, executor 1</span>'],
    ['linux', 'agent1, agent2', '<span class="do">WAITS:</span> Waiting for next available executor on ‘linux’'],
    ['gpu', 'may-gpu', '<span class="do">WAITS:</span> All nodes of label ‘gpu’ are offline'],
    ['node22', '—', '<span class="do">WAITS:</span> There are no nodes with the label ‘node22’'],
    ['(agent any)', 'built-in, agent1, agent2, may-gpu', '<span class="do">WAITS:</span> Waiting for next available executor'],
  ], { fs: 13.5, kw: 0, hm: ['#404040', B, O] })}
<p class="nho" style="margin:0">nodes.yaml = simulation format, not Jenkins config · <b>gpu</b> vs <b>node22</b>: switch a machine on vs fix a label.</p>` },

  { t: 'Read the waiting reason before anything else', body: `
${cmp(['Reason shown', 'Meaning', 'What to do'], [
    ['Waiting for next available executor (on …)', 'matching machines exist, all busy', 'see which builds hold the slots, and for how long'],
    ['There are no nodes with the label ‘…’', 'no node carries that label', 'compare label spelling in the Jenkinsfile with the nodes'],
    ['All nodes of label ‘…’ are offline / ‘…’ is offline', 'matching machine, but disconnected', 'open the node log'],
    ['‘…’ doesn’t have label ‘…’', 'the named node lacks the label', 'read it together with the other reasons'],
    ['In the quiet period. Expires in …', 'Jenkins deliberately waits a moment', 'wait for it to expire'],
  ], { fs: 17.5, kw: 0, hm: ['#404040', B, G] })}
${two(box('A node: zero or more executors', '= the number of things it can run at once. Work beyond the slots waits in the queue. Hover over or click the waiting item: Jenkins tells you <b>why</b>.', 'lam'),
    box('The simulation simplifies', 'It always picks the first free node (real Jenkins chooses its own way) and uses three reason sentences — wording from Jenkins core (master); your version may differ slightly.', ''))}` },

  { t: 'Step 3: what one more executor buys', body: `
<p class="nho" style="margin:0"><code>02-hang-doi.mjs</code> — SIMULATED. ASSUMED: 6 builds arrive at minutes 0–5, each takes 6 minutes, no build slows another. Bars = minutes each build waits (Vietnamese output translated).</p>
${choChart()}
${two(box('Diminishing returns', '1 → 2 executors: the last build ends at minute <b>19 instead of 36</b>. 3 → 6 only moves <b>14 to 11</b>. Extra slots help a lot when you are short, then less and less.', 'xanh'),
    box('Quick estimate', 'busy slots ≈ builds per hour × hours per build: <b>20/h × 6 min = 2</b> busy on average. Only an average — the rush before a deadline is higher, so exactly 2 slots still queue.', 'lam'))}` },

  { t: 'How many executors are too many', body: two(
    cpuChart() + `<p class="nho" style="margin:0">CPU-only “fake builds” (sha256 rounds) started together · authoring machine: macOS arm64, Node 26.8.1, <b>10 cores</b>, one run — yours will differ.</p>`,
    cmp(['at once', 'total (s)', 'avg/task (s)', 'tasks/s'], [
      ['1', '0.31', '0.31', '3.3'], ['2', '0.31', '0.31', '6.4'], ['5', '0.33', '0.33', '14.9'],
      ['10', '0.52', '0.44', '<b>19.2</b>'], ['20', '1.18', '1.14', '16.9'], ['40', '2.75', '2.61', '14.6'],
    ], { fs: 15, kw: 0, hm: ['#404040', B, B, G] }) +
    box('An executor adds no CPU', 'Throughput grew up to 10; beyond the core count each task slowed sharply and throughput <b>fell</b>. Real builds also fight for RAM, disk.', 'do2') +
    box('Managing Nodes page', '<b>One executor per node</b> is safest; one per core can work for small tasks; watch CPU, memory, I/O (10.2).', 'lam'), 'r46') },

  { t: 'Two executors, one port: a lying smoke test', body: `
${sh(`echo "2) Vẫn bản HỎNG đó, nhưng build A đang giữ cổng 20400:"
PORT=20400 ban-hong/ci/smoke.sh 2>/dev/null | tom || true
echo "3) Mỗi executor một cổng: PORT = 20400 + EXECUTOR_NUMBER (ở đây giả đặt = 1):"
EXECUTOR_NUMBER=1
PORT=$((20400 + EXECUTOR_NUMBER)) ban-hong/ci/smoke.sh 2>/dev/null | tom || true`, { title: 'excerpt of 04-hai-executor.sh — real processes, not Jenkins · ban-tot = good copy, ban-hong = broken copy (route renamed)', fs: 12.5 })}
${three(sh(`200 /health
404 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE HONG`, { title: '1) broken copy, alone', fs: 13, hl: [2, 4] }),
      sh(`200 /health
200 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE OK`, { title: '2) same copy, build A holds 20400', fs: 13, hl: [2, 4] }),
      sh(`200 /health
404 /api/phong
200 /api/trung?phong=A1&tu=8&den=10
SMOKE HONG`, { title: '3) one port per executor', fs: 13, hl: [2, 4] }))}
${two(steps(['<b>Executor 0</b>: build A’s good app takes port 20400', '<b>Executor 1</b>: build B’s broken app cannot take it — runs in the background, the script goes on', '<b>!</b> B calls 127.0.0.1:20400 — <b>A answers</b>, B writes SMOKE OK']),
    jf(`sh 'PORT=$((3000 + EXECUTOR_NUMBER)) ./ci/smoke.sh'`, { fs: 13 }) +
    box('Trap — “disableConcurrentBuilds() is on”', 'Forbids overlap within <b>one job</b> only. Name ports, containers, /tmp files per build (or one container per build, 3.1).', 'do2'))}` },

  { t: 'Executors held while doing nothing', body: `
${giuSlot()}
<p class="nho" style="margin:0"><code>03-giu-executor.mjs</code> — SIMULATED, one agent with <b>1 executor</b> labelled linux; real output redrawn in English (KẸT = stuck, XONG = done). Filled = holds the only executor · dashed = holds none (C waits on the controller, flyweight).</p>
${three(box('A — deadlock', 'The build holds the only slot and waits for that same slot. Even with 2 slots, two such builds together can jam.', 'do2'),
    box('B — no jam, but…', 'the whole team waits for <b>one person</b> to click.', ''),
    box('C — slot free during approval', 'A stage-level <code>input</code> pauses <b>before</b> entering that stage’s agent (per the docs).', 'xanh'))}` },

  { t: 'Style C as a Jenkinsfile — and timeouts', body: two(
    jf(`pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy thu') {
      input {
        message 'Deploy?'
      }
      agent { label 'linux' }
      steps {
        sh 'echo deploy-gia'
      }
    }
  }
}`, { fs: 12.5, hl: [2, 11, 12, 13] }) + `<p class="nho" style="margin:0">“Deploy thu” = trial deploy · “deploy-gia” = fake deploy. Price: two stages may land on <b>different machines</b> — files do not follow (stash, 1.1).</p>`,
    `<div class="tcap">Does time waiting for a machine count against timeout?</div>` +
    cmp(['How it is written', 'Waiting for an agent'], [
      ['pipeline-level timeout, agent also at the top', '<span class="do">not counted</span>'],
      ['pipeline-level timeout, agent none + an agent per stage', 'still inside the pipeline timeout'],
      ['timeout in a stage’s options', '<span class="xanh">counted</span>'],
    ], { fs: 16.5, kw: 0, hm: ['#404040', B] }) +
    box('Rule', 'To stop a stage waiting for a machine forever, put the timeout <b>on the stage</b>. With agent none + a pipeline-wide timeout, include queueing and approval time in the number.', 'lam'), 'r46') },

  { t: 'Step 4: labels, the queue and a deadlock on Jenkins', body: two(
    jf(`pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux && !ws' }
      steps {
        sh 'echo "node=$NODE_NAME executor=$EXECUTOR_NUMBER"'
      }
    }
    stage('Smoke') {
      agent { label 'ws' }
      steps {
        sh 'echo "node=$NODE_NAME executor=$EXECUTOR_NUMBER"'
      }
    }
  }
}`, { fs: 12.5, hl: [5, 11] }) + box('Job jgc-label — you should see', 'Test prints <b>node=agent1</b>, Smoke <b>node=agent2</b>. Stop agent2: Test runs, Smoke waits with a reason (may name ‘agent2’). Restart agent2 ⇒ it continues without another click.', 'xanh'),
    jf(`pipeline {
  agent { label 'linux && !ws' }
  stages {
    stage('Test') {
      options { timeout(time: 2, unit: 'MINUTES') }
      agent { label 'linux && !ws' }
      steps {
        sh 'echo khong-bao-gio-toi-day'
      }
    }
  }
}`, { fs: 12.5, hl: [2, 5, 6] }) + box('A deadlock on purpose, with an exit', 'Stage Test cannot run: agent1’s only slot is held by this very build; after ~2 min the stage timeout stops it. Done when <code>khong-bao-gio-toi-day</code> (“never gets here”) never appears.', 'do2') +
    `<p class="nho" style="margin:0">Both: reference, not run in the lesson (no Jenkins). Not on a shared Jenkins!</p>`) },

  { t: 'What if…? — and the attacker’s view', body: two(
    icards([
      ['warn', 'Offline, network fine?', 'Jenkins watches disk, temp space, swap, clock drift, response time; past a threshold the node goes offline. Read the reason first.', O],
      ['x', 'Agent dies mid-build?', 'Assume neither “finished” nor “nothing happened”. For deploys, check the real state before rerunning.', R],
      ['server', 'Controller restarts?', 'UI gone, queue paused: a shared point of failure — schedule upgrades (10.1).', B],
    ], 1),
    box('A build sees everything its machine lets it see', 'Whoever changes a Jenkinsfile, a script it calls, or an npm package with an install script runs commands on the agent. Built-in node = the <b>whole controller</b>; a shared fixed agent = the last build’s files, caches, processes.', 'do2') +
    box('Leaked inbound secret', 'Someone connects as that node. Delete it, create one with a <b>new name</b> (same labels) — the secret is an HMAC of the name + a controller key, so the same name keeps the same secret.', '') +
    box('Also', 'SSH “Non verifying” strategy = no host-key check. Codecov 2021 ⇒ separate agents by trust (3.3).', 'lam')) },

  { t: 'cuongthai.com — and how companies do it', body: two(
    box('cuongthai.com already does one idea by hand', 'Building images on the VPS that serves the site once got a build killed for running out of RAM (<b>exit 137</b>), and the build cache swelled on the same disk as PostgreSQL. Now images are built on a home machine; the VPS only pulls and swaps.', 'lam') +
    box('In Jenkins words', 'The machine holding what matters takes <b>no build work</b>, and a build machine’s slot count must <b>fit its RAM</b>. Not yet a reason to run Jenkins: one person, one build machine, one script.', 'xanh'),
    `<div class="tcap">How companies do it</div>` +
    steps(['Built-in node: 0 executors; every build on an agent', 'Labels = an agreed, documented list of capabilities', 'Prod deploy agent separate: own label, “only matching jobs”', 'Approval waits hold <b>no</b> slot; disposable agents preferred (3.2)', 'Intern “stuck in queue” ticket: reason → node page → labels → who holds slots → report with evidence. Never re-enable the built-in node yourself'])) },

  { t: 'What interviewers ask', body: cmp(['Level', 'Question', 'Sample answer', 'Common mistake'], [
    ['Intern', 'Controller vs agent?', 'Controller: config, plugins, secrets, history, queue. Agents run builds with executors, chosen by label. Not on the controller: same file access as Jenkins + resources.', 'only “so it is not slow”'],
    ['Fresher', 'A build stays pending?', 'Read the queue reason: no label ⇒ fix label; offline ⇒ node log; no free executor ⇒ who holds it. Idle executors? on non-matching or “only matching” machines.', 'clicking Build Now again and again'],
    ['1–2 yrs', 'SSH or inbound agent?', 'Network direction. Reachable Linux ⇒ SSH, central. Behind NAT / outbound-only ⇒ inbound, preferably WebSocket (no extra port). Secrets: SSH key + host key, or the node secret.', 'thinking inbound = controller calls in'],
    ['3+ yrs', 'Long queue every Friday?', 'Measure: wait per label, duration per stage, slots held while waiting. Fix pipelines (agent none, caching, parallelism), then add / autoscale agents.', '“give it 20 executors”'],
  ], { fs: 19, kw: 80, hm: ['#404040', O, G, R] }) },

  { t: 'Summary', body: `
<ul style="font-size:23px">
<li>The controller coordinates and keeps secrets; built-in node = <b>0 executors</b> once agents exist</li>
<li><b>SSH</b>: the controller calls the agent · <b>inbound</b>: the agent calls in; WebSocket needs no extra port</li>
<li>Ask for machines by <b>capability labels</b>, combined with !, &&, ||</li>
<li>A waiting build always has a <b>reason</b> — read it first</li>
<li>An executor adds no CPU and isolates no port: overlap can make a smoke test <b>falsely green</b></li>
<li>Hold a slot only while working: <b>agent none</b>, per-stage agents, stage-level input</li>
</ul>
${two(box('Practice (15–20 min)', 'agent1 → [linux, node22] (node22 now waits for an executor) · moiGio 30 × 8 min = <b>4</b> busy · scenario A with 2 executors ends XONG · find 200 /api/phong + SMOKE OK in run 2.', ''),
    box('Next', '<b>1.3 — JENKINS_HOME: where jobs, builds and secrets live</b>.', 'lam'))}` },
]);
