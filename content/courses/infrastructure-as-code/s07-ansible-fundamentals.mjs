/**
 * infrastructure-as-code — Chapter 7 — Ansible fundamentals / Chương 7 — Ansible căn bản
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-infrastructure-as-code/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T06:59. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Ansible fundamentals|||Chương 7 — Ansible căn bản",
  description: "Cấu hình máy qua SSH, không cần agent.",
  lessons: [
    {
      title: "7.1 — Inventory, connection and ad-hoc commands|||7.1 — Inventory, kết nối và lệnh ad-hoc",
      slug: "iac-7-1-inventory",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết inventory INI/YAML, hiểu biến nhóm nào đè biến nào, chọn đúng máy trước khi chạy, dùng ansible -m ping và đi vào máy sau NAT bằng khoá SSH với ProxyJump.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Ansible: inventory and connection</span>
<h2>Ansible is only right when its address book is right and the SSH path to every machine works</h2>
<p class="lead">How does Ansible know which machines exist, which way to get into them, and which variable value each one receives? By the end you can write an inventory in INI and YAML, pick the right hosts before running anything, use ad-hoc commands for quick checks, and reach a machine behind a jump host with SSH keys.</p>
<p>You need: the lab from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> (Ansible, one Ubuntu virtual machine), Node 22+, OpenSSH (already on macOS, Linux and WSL). The authoring machine has <strong>no Ansible</strong>. So the lesson separates three kinds of content: the SSH part was <strong>run for real</strong>; the inventory part is <strong>simulated</strong> with Node (its output always starts with the words MÔ PHỎNG, Vietnamese for SIMULATION); the <code>ansible</code> commands are <strong>for you to type</strong>.</p>

<h3>A housekeeper needs an address book and keys</h3>
<p><strong>Ansible</strong> is like a housekeeper who goes from house to house working through a task list. Before doing anything, the housekeeper needs two things: an <em>address book</em> (which houses exist, which district each belongs to) and <em>keys</em> (which door to use). The address book is the <strong>inventory</strong> (the list of managed machines). The key here is <strong>SSH</strong> (Secure Shell, an encrypted remote login protocol).</p>
<p>Ansible needs no <strong>agent</strong> (background software installed on the target). The machine you type on is the <strong>control node</strong>. A machine being configured is a <strong>managed node</strong>: usually it only needs SSH open and Python installed.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · You type</span><span class="lz-t">Host pattern + module</span><span class="lz-d">For example: group <code>web</code>, module <code>ping</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · Inventory</span><span class="lz-t">Pattern becomes a host list</span><span class="lz-d">With each host's variables: address, user, key.</span></div>
<div class="lz-step"><span class="lz-k">3 · SSH</span><span class="lz-t">Log in to each host</span><span class="lz-d">By default it uses the OpenSSH <code>ssh</code> program itself.</span></div>
<div class="lz-step"><span class="lz-k">4 · Target</span><span class="lz-t">Run the module</span><span class="lz-d">A module is a small program that does one kind of job.</span></div>
<div class="lz-step"><span class="lz-k">5 · Return</span><span class="lz-t">One result per host</span><span class="lz-d">Success, changed, failed, or unreachable.</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 — SSH: keys, the config file and tunnels</a>: an SSH key is a pair, the private key stays on your machine and the public key goes on the target; <code>~/.ssh/config</code> gives machines nicknames. This lesson does not repeat that. It uses them so Ansible can get into many machines, including one you must reach indirectly.</p></div>
<p>An internship's first week often starts right here: you receive an Ansible repository somebody else wrote, and the first question is "which machines will this command touch?".</p>

<h3>One address book, written as INI or YAML</h3>
<p><strong>INI</strong> is a file format split into <code>[name]</code> sections. <strong>YAML</strong> is a format where indentation shows the hierarchy. Ansible reads both. The INI file (<code>hosts.ini</code>):</p>
<pre><code class="language-text">[web]
web1 ansible_host=192.0.2.11 http_port=8080 backup=False
web2 ansible_host=192.0.2.12

[canary]
web2

[db]
db1 ansible_host=192.0.2.21

[labflow:children]
web
canary
db

[web:vars]
max_conn=100
tls=False

[build]
nha ansible_host=127.0.0.1 ansible_port=2222

[all:vars]
ansible_user=deploy</code></pre>
<p>Read from the top: <code>[web]</code> is a <strong>group</strong> of hosts. <code>web1</code> is the <em>name</em> inside the inventory, while <code>ansible_host</code> is the real address to connect to. <code>[labflow:children]</code> says group <code>labflow</code> is made of child groups. <code>[web:vars]</code> holds variables shared by the group. A host may sit in several groups: <code>web2</code> is in <code>web</code> and in <code>canary</code> (the machine that receives a new release first, as a test).</p>
<p>The YAML version below (<code>hosts.yml</code>) is the file used by the whole lesson. Same idea, plus a few variables for illustration and a host <code>nha</code> (Vietnamese for "home": a hypothetical home machine):</p>
<pre><code class="language-yaml">all:
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab
  children:
    labflow:
      vars:
        log_level: info
      children:
        web:
          hosts:
            web1:
              ansible_host: 192.0.2.11
            web2:
              ansible_host: 192.0.2.12
          vars:
            log_level: debug
        canary:
          hosts:
            web2:
        db:
          hosts:
            db1:
              ansible_host: 192.0.2.21
    build:
      hosts:
        nha:
          ansible_host: 127.0.0.1
          ansible_port: 2222
          ansible_user: cuong
          ansible_ssh_private_key_file: ~/.ssh/iac_nha
          ansible_ssh_common_args: "-o ProxyJump=deploy@203.0.113.10"</code></pre>
<p>The <code>192.0.2.x</code> and <code>203.0.113.x</code> ranges are reserved for documentation; no real machine lives there. When you try it, use your virtual machine's IP.</p>
<table><thead><tr><th>Task</th><th>INI</th><th>YAML</th></tr></thead><tbody>
<tr><td>Declare a group</td><td><code>[web]</code></td><td>key <code>web:</code> under <code>children:</code></td></tr>
<tr><td>Group of groups</td><td><code>[labflow:children]</code></td><td>nested <code>children:</code></td></tr>
<tr><td>Group variables</td><td><code>[web:vars]</code></td><td>the group's <code>vars:</code></td></tr>
<tr><td>Host ranges</td><td colspan="2"><code>web[01:03]</code> means web01, web02, web03 (both ends included)</td></tr>
<tr><td>Data types</td><td>depend on where you write them (see below)</td><td>follow YAML rules, fewer surprises</td></tr>
</tbody></table>
<p>Ansible always creates two groups by itself: <code>all</code> (every host) and <code>ungrouped</code> (hosts in no other group). Group names should follow variable naming rules: letters, digits, underscores. Write <code>lab_web</code>, not <code>lab-web</code>.</p>

<h3>INI trap: the same word False, two places, two meanings</h3>
<p>According to the Ansible documentation, in INI a value written <em>on the host line</em> is read as a Python value (number, boolean and so on), while a value in a <code>:vars</code> section is read as a <strong>string</strong> (text). This simulation reads the <code>hosts.ini</code> above. Save it as <code>ini-types.mjs</code>:</p>
<pre><code class="language-javascript">// ini-types.mjs — the same word False, two places in INI, two data types
import fs from 'node:fs';

const literal = (s) =&gt; (/^(True|False)$/.test(s) ? s === 'True' : /^-?&#92;d+$/.test(s) ? Number(s) : s);
let section = '';
console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com, trang inventory: dòng máy đọc kiểu Python, mục :vars đọc thành chuỗi');
for (const raw of fs.readFileSync(process.argv[2], 'utf8').split('&#92;n')) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('[')) { section = line.slice(1, -1); continue; }
  const inVars = section.endsWith(':vars');
  if (section.endsWith(':children')) continue;
  const pairs = inVars ? [line] : line.split(/&#92;s+/).slice(1);
  for (const pair of pairs) {
    const [key, value] = pair.split('=');
    if (!['http_port', 'backup', 'max_conn', 'tls'].includes(key)) continue;
    const parsed = inVars ? value : literal(value);
    const where = inVars ? &#96;[&#36;{section}]&#96; : &#96;host &#36;{line.split(/&#92;s+/)[0]}&#96;;
    console.log(&#96;&#36;{where.padEnd(12)} &#36;{key.padEnd(10)} -&gt; &#36;{JSON.stringify(parsed).padEnd(8)} (&#36;{typeof parsed}, if &#36;{key}: &#36;{Boolean(parsed)})&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node ini-types.mjs hosts.ini</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com, trang inventory: dòng máy đọc kiểu Python, mục :vars đọc thành chuỗi
host web1    http_port  -&gt; 8080     (number, if http_port: true)
host web1    backup     -&gt; false    (boolean, if backup: false)
[web:vars]   max_conn   -&gt; "100"    (string, if max_conn: true)
[web:vars]   tls        -&gt; "False"  (string, if tls: true)</div>
<p>The simulation only understands integers and <code>True</code>/<code>False</code>, and the <code>if</code> column is JavaScript's truth rule: a non-empty string counts as true. What to remember with real Ansible: the text <code>"False"</code> is <em>not</em> the boolean false; in a template, <code>{% if tls %}</code> still counts it as true. <code>when:</code> also differs by version: from <strong>ansible-core 2.19</strong>, a condition that yields a non-boolean value (such as the string <code>"False"</code>) is <strong>an error by default</strong>, no longer silently treated as true or false as before. Check your version with <code>ansible --version</code>. On every version, write <code>when: tls | bool</code>. The <code>| bool</code> filter is covered in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">lesson 7.4</a>; writing the inventory in YAML also helps avoid this trap.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>tls=False</code> in <code>[web:vars]</code> looks switched off.</strong> It is a five-letter string. To check on your machine: <code>ansible-inventory -i hosts.ini --host web1</code> prints the variables as JSON; a value in double quotes is a string.</p></div>

<h3>Groups and group variables: who overrides whom</h3>
<p>To keep the address book small, Ansible automatically reads two directories next to the inventory: <code>group_vars/</code> (per group) and <code>host_vars/</code> (per host). The file name matches the group or host name.</p>
<pre><code class="language-text">lab/
├── ansible.cfg
├── hosts.yml
├── group_vars/
│   ├── all.yml        log_level: warn
│   ├── labflow.yml    http_port: 80,   replicas: 1
│   ├── web.yml        http_port: 8080, release: stable
│   └── canary.yml     release: next
└── host_vars/
    └── web2.yml       http_port: 8081</code></pre>
<p>One variable can be declared in many places. Picture sheets of tracing paper stacked up: a later sheet covers an earlier one. For the inventory part, from weakest to strongest:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · weakest</span><span class="lz-v">Group variables written <em>inside the inventory file</em> (child groups included).</span></div>
<div class="lz-layer"><span class="lz-k">2</span><span class="lz-v"><code>group_vars/all</code></span></div>
<div class="lz-layer"><span class="lz-k">3</span><span class="lz-v"><code>group_vars/&lt;group&gt;</code>: parent first, child after (the child wins).</span></div>
<div class="lz-layer"><span class="lz-k">4</span><span class="lz-v">Variables written on the host in the inventory file.</span></div>
<div class="lz-layer"><span class="lz-k">5 · strongest here</span><span class="lz-v"><code>host_vars/&lt;host&gt;</code></span></div>
</div>
<p>Note: "child beats parent" only compares within <em>the same layer</em>. A parent group's variable in <code>group_vars/</code> (layer 3) still beats a child group's variable written in the inventory file (layer 1).</p>
<p>There are stronger layers still (playbook variables, and <code>-e</code> on the command line always wins), covered in lesson 7.4. Now see it. Save the simulator as <code>inv-sim.mjs</code> (it needs a YAML reader: <code>npm install js-yaml@4</code>):</p>
<pre><code class="language-javascript">// inv-sim.mjs — node inv-sim.mjs &lt;folder with hosts.yml&gt; [graph | host &lt;name&gt; | match &lt;pattern&gt;]
import fs from 'node:fs';
import yaml from 'js-yaml';

const [dir, cmd = 'graph', arg] = process.argv.slice(2);
const load = (p) =&gt; (fs.existsSync(p) ? yaml.load(fs.readFileSync(p, 'utf8')) ?? {} : {});
const groups = new Map();
const hostVars = new Map();
const group = (name) =&gt; {
  if (!groups.has(name)) groups.set(name, { name, depth: 0, vars: {}, hosts: new Set(), children: new Set() });
  return groups.get(name);
};
function walk(name, node, depth) {
  const g = group(name);
  g.depth = Math.max(g.depth, depth);
  Object.assign(g.vars, node?.vars);
  for (const [h, v] of Object.entries(node?.hosts ?? {})) {
    g.hosts.add(h);
    hostVars.set(h, { ...hostVars.get(h), ...v });
  }
  for (const [c, n] of Object.entries(node?.children ?? {})) {
    g.children.add(c);
    walk(c, n, depth + 1);
  }
}
group('all');
for (const [name, node] of Object.entries(load(&#96;&#36;{dir}/hosts.yml&#96;))) walk(name, node, name === 'all' ? 0 : 1);

const members = (name) =&gt; {
  if (name === 'all') return [...hostVars.keys()];
  const g = groups.get(name);
  if (!g) return hostVars.has(name) ? [name] : [];
  return [...new Set([...g.hosts, ...[...g.children].flatMap(members)])];
};
const priority = (g) =&gt; g.vars.ansible_group_priority ?? 1;
const order = (a, b) =&gt; a.depth - b.depth || priority(a) - priority(b) || a.name.localeCompare(b.name);

function varsOf(host) {
  const mine = [...groups.values()].filter((g) =&gt; members(g.name).includes(host)).sort(order);
  const layers = [
    ...mine.map((g) =&gt; [&#96;hosts.yml, group &#36;{g.name}&#96;, g.vars]),
    ['group_vars/all.yml', load(&#96;&#36;{dir}/group_vars/all.yml&#96;)],
    ...mine.filter((g) =&gt; g.name !== 'all').map((g) =&gt; [&#96;group_vars/&#36;{g.name}.yml&#96;, load(&#96;&#36;{dir}/group_vars/&#36;{g.name}.yml&#96;)]),
    ['hosts.yml, host line', hostVars.get(host)],
    [&#96;host_vars/&#36;{host}.yml&#96;, load(&#96;&#36;{dir}/host_vars/&#36;{host}.yml&#96;)],
  ];
  const out = {};
  for (const [from, vars] of layers) for (const [k, v] of Object.entries(vars ?? {})) out[k] = [v, from];
  return out;
}
function match(pattern) {
  const parts = pattern.split(/[:,]/);
  const pick = (mark) =&gt; parts.filter((p) =&gt; p.startsWith(mark)).map((p) =&gt; members(p.slice(1)));
  let set = [...new Set(parts.filter((p) =&gt; !/^[&amp;!]/.test(p)).flatMap(members))];
  if (set.length === 0 &amp;&amp; !parts.some((p) =&gt; !/^[&amp;!]/.test(p))) set = members('all');
  for (const m of pick('&amp;')) set = set.filter((h) =&gt; m.includes(h));
  for (const m of pick('!')) set = set.filter((h) =&gt; !m.includes(h));
  return set;
}
function graph(name, indent) {
  const g = groups.get(name);
  console.log(&#96;&#36;{indent}@&#36;{name}:&#96;);
  for (const c of g.children) graph(c, &#96;&#36;{indent}  &#96;);
  for (const h of g.hosts) console.log(&#96;&#36;{indent}  &#36;{h}&#96;);
}

console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence');
if (cmd === 'graph') graph('all', '');
if (cmd === 'host') for (const [k, [v, from]] of Object.entries(varsOf(arg))) console.log(&#96;&#36;{k.padEnd(28)} = &#36;{String(v).padEnd(34)} &lt;- &#36;{from}&#96;);
if (cmd === 'match') console.log(&#96;&#36;{arg.padEnd(22)} -&gt; &#36;{match(arg).join(' ') || '(không máy nào)'}&#96;);</code></pre>
<pre><code class="language-bash">node inv-sim.mjs . graph
node inv-sim.mjs . host web1
node inv-sim.mjs . host web2</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
@all:
  @labflow:
    @web:
      web1
      web2
    @canary:
      web2
    @db:
      db1
  @build:
    nha</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
ansible_user                 = deploy                             &lt;- hosts.yml, group all
ansible_ssh_private_key_file = ~/.ssh/iac_lab                     &lt;- hosts.yml, group all
log_level                    = warn                               &lt;- group_vars/all.yml
http_port                    = 8080                               &lt;- group_vars/web.yml
replicas                     = 1                                  &lt;- group_vars/labflow.yml
release                      = stable                             &lt;- group_vars/web.yml
ansible_host                 = 192.0.2.11                         &lt;- hosts.yml, host line</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
ansible_user                 = deploy                             &lt;- hosts.yml, group all
ansible_ssh_private_key_file = ~/.ssh/iac_lab                     &lt;- hosts.yml, group all
log_level                    = warn                               &lt;- group_vars/all.yml
http_port                    = 8081                               &lt;- host_vars/web2.yml
replicas                     = 1                                  &lt;- group_vars/labflow.yml
release                      = stable                             &lt;- group_vars/web.yml
ansible_host                 = 192.0.2.12                         &lt;- hosts.yml, host line</div>
<p>Three things stand out. One: <code>log_level</code> is <code>warn</code>, although <code>hosts.yml</code> says <code>debug</code> right on group <code>web</code>. The reason: <code>group_vars/all</code> sits in layer 2, stronger than any group variable written in the inventory file. Two: <code>web1</code> gets <code>http_port</code> 8080, because child group <code>web</code> beats parent <code>labflow</code>. Three: <code>web2</code> belongs to <code>canary</code> (which wants <code>release: next</code>) and still receives <code>stable</code>.</p>
<p>The third happens because <code>web</code> and <code>canary</code> are <strong>siblings</strong> (both children of <code>labflow</code>). Groups at the same level are merged in alphabetical order and the later one wins: <code>canary</code> first, <code>web</code> after. To make <code>canary</code> win, give it <code>ansible_group_priority</code> (default 1). That variable only works when written <em>in an inventory source</em>, not in <code>group_vars/</code>:</p>
<pre><code class="language-yaml">        canary:
          hosts:
            web2:
          vars:
            ansible_group_priority: 10</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
release                      = next                               &lt;- group_vars/canary.yml</div>
<p>(The output above is filtered to the <code>release</code> line.) The simulation <em>ignores</em>: <code>group_vars</code> next to a playbook, several <code>-i</code> sources, dynamic inventory, and Jinja2. For the truth on your machine:</p>
<pre><code class="language-bash">ansible-inventory -i hosts.yml --graph
ansible-inventory -i hosts.yml --host web2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> <code>--graph</code> printing the group tree starting at <code>@all</code> (with an extra <code>@ungrouped</code>); <code>--host web2</code> printing a JSON block of merged variables. Done when: <code>http_port</code>, <code>log_level</code> and <code>release</code> match the simulation. If they differ, believe real Ansible.</p></div>

<h3>Choose hosts before running: patterns</h3>
<p>A <strong>pattern</strong> is the part right after the word <code>ansible</code>. It accepts host names, group names, and three operations:</p>
<div class="kv-grid">
<div class="kv"><span class="k">web:db (union)</span><span class="v">Hosts in web <em>or</em> db.</span></div>
<div class="kv"><span class="k">web:&amp;canary (intersection)</span><span class="v">Hosts in web <em>and</em> canary.</span></div>
<div class="kv"><span class="k">labflow:!db (exclusion)</span><span class="v">Hosts in labflow, without db.</span></div>
</div>
<p>Ansible processes unions first, then intersections, then exclusions, whatever order you write them in. In a shell, wrap the pattern in <em>single quotes</em>, because <code>!</code> and <code>&amp;</code> mean something to the shell.</p>
<pre><code class="language-bash">node inv-sim.mjs . match 'labflow:!db'
node inv-sim.mjs . match 'web:&amp;canary'</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
web                    -&gt; web1 web2
labflow                -&gt; web1 web2 db1
web:db                 -&gt; web1 web2 db1
labflow:!db            -&gt; web1 web2
web:&amp;canary            -&gt; web2
all:!canary            -&gt; web1 db1 nha
webs                   -&gt; (không máy nào)</div>
<p>Look at the last line (<code>không máy nào</code> means "no host"): mistype <code>webs</code> and nothing is selected. Real Ansible likewise only warns that no host matched, so read carefully before believing "it finished without errors". The danger in the other direction is a pattern that is <em>too wide</em>.</p>
<p><strong>A real case:</strong> on 28 February 2017 the AWS S3 storage service in us-east-1 was disrupted. According to AWS's own summary, a team member ran a command from an established playbook to remove a small number of servers, but one input was entered incorrectly and more servers were removed than intended. AWS then changed the tool to remove capacity more slowly and to refuse going below a minimum level. It was not an Ansible command, yet the lesson applies directly: <em>look at the host list first, then press Enter</em>.</p>
<pre><code class="language-bash">ansible 'labflow:!db' -i hosts.yml --list-hosts     # only lists, runs nothing
ansible labflow -i hosts.yml --limit 'web1' -m ansible.builtin.ping</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> the first command printing a host count and each name; the second testing exactly one host, because <code>--limit</code> narrows further. Done when: the list matches what you guessed <em>before</em> typing.</p></div>

<h3>Ad-hoc commands: ask many machines quickly</h3>
<p>An <strong>ad-hoc command</strong> calls one module from the command line, with no file. General shape: <code>ansible &lt;pattern&gt; -i &lt;inventory&gt; -m &lt;module&gt; -a "&lt;arguments&gt;"</code>. Good for checking and quick fixes. Anything you must repeat belongs in a <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">playbook (lesson 7.2)</a>.</p>
<p>An <code>ansible.cfg</code> next to the inventory saves typing <code>-i</code> every time:</p>
<pre><code class="language-text">[defaults]
inventory = hosts.yml
forks = 5
host_key_checking = True</code></pre>
<p>Ansible uses only <em>one</em> configuration file, the first found: the <code>ANSIBLE_CONFIG</code> variable, <code>./ansible.cfg</code>, <code>~/.ansible.cfg</code>, <code>/etc/ansible/ansible.cfg</code>. It deliberately ignores an <code>ansible.cfg</code> in a world-writable directory (someone else could plant settings there). If you study in WSL and keep the repo under <code>/mnt/c</code>, you can easily hit exactly this.</p>
<p><strong>Before running:</strong> in <code>hosts.yml</code>, replace <code>192.0.2.11</code> of <code>web1</code> with the IP of your VM from lesson 0.1. You have only one VM, while <code>web2</code>, <code>db1</code> and <code>nha</code> carry fake addresses. So every command that connects to a machine adds <code>--limit web1</code>: the pattern stays <code>web</code> or <code>all</code>, but it runs only where that overlaps with <code>web1</code>. Without <code>--limit</code>, the fake machines report <code>UNREACHABLE!</code> even though you did nothing wrong.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ansible-inventory -i hosts.yml --graph
ansible-inventory -i hosts.yml --host web1
ansible 'labflow:!db' -i hosts.yml --list-hosts
ansible web -i hosts.yml --limit web1 -m ansible.builtin.ping
ansible all -i hosts.yml --limit web1 -a "uptime"
ansible web -i hosts.yml --limit web1 -m ansible.builtin.shell -a "df -h / | tail -n 1"
ansible web -i hosts.yml --limit web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
ansible web -i hosts.yml --limit web1 -b -m ansible.builtin.apt -a "name=htop state=present update_cache=true" --check</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible; the script was only checked with shellcheck) — on your machine you should see:</strong> run the lines one at a time. <code>ping</code> returns <code>SUCCESS</code> with <code>"ping": "pong"</code>. <code>-a "uptime"</code> reports <code>CHANGED</code> with <code>rc=0</code>. <code>setup</code> prints <em>facts</em> (information Ansible discovers about the machine) whose names start with <code>ansible_distribution</code>. The <code>apt --check</code> line only says whether something <em>would</em> change. Done when: only <code>web1</code> appears in the results of the commands that connect, and <code>web1</code> does not report <code>UNREACHABLE!</code>.</p></div>
<p>Two common misunderstandings. <strong><code>ping</code> is not a network ping</strong>: it sends no ICMP packet. It logs in over SSH, runs a bit of Python and returns <code>pong</code>. A machine that answers a network ping while the <code>ping</code> module fails is perfectly normal. <strong>The default module is <code>command</code></strong>: without <code>-m</code> the command runs directly, not through a shell, so <code>|</code>, <code>&gt;</code>, <code>&amp;</code> and <code>;</code> do not work. Use <code>-m ansible.builtin.shell</code> when you need them. <code>command</code> also cannot know whether your command changed anything, so whenever it runs it reports <code>CHANGED</code>, even for <code>uptime</code>.</p>
<table><thead><tr><th>Result</th><th>Meaning</th><th>Where to look</th></tr></thead><tbody>
<tr><td><code>SUCCESS</code></td><td>Ran, changed nothing</td><td>—</td></tr>
<tr><td><code>CHANGED</code></td><td>Ran and changed something (or the module cannot tell)</td><td>Whether that is what you meant</td></tr>
<tr><td><code>FAILED</code></td><td>Got into the host, but the job failed</td><td><code>msg</code>, <code>stderr</code>, sudo rights</td></tr>
<tr><td><code>UNREACHABLE!</code></td><td>Could not log in</td><td>Address, port, user, key, host key</td></tr>
</tbody></table>
<div class="kv-grid">
<div class="kv"><span class="k">-b / --become</span><span class="v">Raise privileges (sudo by default) on the target. <code>-K</code> asks for the sudo password.</span></div>
<div class="kv"><span class="k">-f 10</span><span class="v">How many hosts work in parallel. Default 5.</span></div>
<div class="kv"><span class="k">-u name</span><span class="v">Login user. But an <code>ansible_user</code> variable in the inventory <em>beats</em> <code>-u</code>.</span></div>
<div class="kv"><span class="k">-vvv</span><span class="v">Verbose output, including the <code>ssh</code> line Ansible is using.</span></div>
</div>

<h3>Keys: Ansible travels over your SSH</h3>
<p>Variables starting with <code>ansible_</code> control the connection: <code>ansible_host</code> (address), <code>ansible_port</code> (default 22), <code>ansible_user</code>, <code>ansible_ssh_private_key_file</code> (private key file), <code>ansible_ssh_common_args</code> (extra ssh arguments). Create a key with a <strong>passphrase</strong> (a password protecting the key file), load it into <strong>ssh-agent</strong> (a program holding unlocked keys in memory), then put the public key on the target (here the home machine, done while you are on the same network):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ssh-keygen -t ed25519 -f "$HOME/.ssh/iac_nha" -C "laptop-to-home"
ssh-add "$HOME/.ssh/iac_nha"
ssh-copy-id -i "$HOME/.ssh/iac_nha.pub" cuong@192.0.2.30</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (these three commands need your target machine; the script was only checked with shellcheck) — on your machine you should see:</strong> <code>ssh-keygen</code> asking for the passphrase twice; <code>ssh-copy-id</code> asking for the target's password once (the target must still allow password login, otherwise paste the public key into <code>~/.ssh/authorized_keys</code> yourself). Done when: <code>ssh -i ~/.ssh/iac_nha cuong@192.0.2.30</code> (use your own address) logs in without asking for the machine password.</p></div>

<h3>The detour: laptop → VPS → home machine</h3>
<p>Hypothetical: you want Ansible to configure a machine at home. It sits behind <strong>NAT</strong> (the router shares one public address among the whole house), so you cannot call it directly from outside. A VPS does have a public address. It is like leaving a parcel with the building guard: you cannot reach the room, but the person at the gate passes it on.</p>
<p><strong>ProxyJump</strong> tells ssh: connect to the VPS first, ask it to open a pipe to the destination, then log in to the destination <em>inside</em> that pipe. The middle machine is also called a <strong>bastion</strong> or jump host. But the VPS must also be able to <em>reach</em> the home machine. One way: the home machine dials out to the VPS and opens a <strong>reverse tunnel</strong>: "whoever knocks on port 2222 on the VPS gets forwarded to my port 22". A VPN (virtual private network) is another way.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Home dials out to the VPS (done first)</div><div class="lz-nsub">Opens the reverse tunnel: port 2222 listens only on the VPS's 127.0.0.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Laptop logs in to the VPS</div><div class="lz-nsub">With the laptop's key.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">VPS forwards bytes to 127.0.0.1:2222</div><div class="lz-nsub">This 127.0.0.1 belongs to the <em>VPS</em>, not to the laptop.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Laptop logs in to home through the pipe</div><div class="lz-nsub">Encrypted end to end; the private key never leaves the laptop.</div></div></div>
</div>
<p>Setting up the tunnel takes three steps. On the VPS it uses a separate user named <code>tunnel</code>, apart from the user you administer with. The VPS must also allow TCP forwarding (<code>AllowTcpForwarding</code>, on by default).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">A · home</span><span class="lz-t">Make a key just for the tunnel</span><span class="lz-d">The private key stays at home; copy the public key line it prints.</span></div>
<div class="lz-step"><span class="lz-k">B · VPS</span><span class="lz-t">Create user tunnel, install the public key</span><span class="lz-d">With the limits written in front of the key in <code>authorized_keys</code>.</span></div>
<div class="lz-step"><span class="lz-k">C · home</span><span class="lz-t">Open the tunnel</span><span class="lz-d">Using the key from step A.</span></div>
</div>
<p><strong>Step A, on the home machine.</strong> This key has no passphrase (<code>-N ""</code>) because the tunnel must reopen when nobody is there to type. In exchange, its rights on the VPS must be very narrow.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# Run on the HOME machine, as the user that will keep the tunnel
ssh-keygen -t ed25519 -f "$HOME/.ssh/iac_tunnel" -N "" -C "home-tunnel"
cat "$HOME/.ssh/iac_tunnel.pub"</code></pre>
<p><strong>Step B, on the VPS</strong>, as a user with <code>sudo</code>. Pass the whole public key line inside single quotes:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# Run on the VPS: bash tunnel-vps.sh 'ssh-ed25519 AAAA... home-tunnel'
pubkey="$1"
opts='restrict,port-forwarding,permitlisten="127.0.0.1:2222",command="/usr/bin/false"'
sudo adduser --disabled-password --gecos "" tunnel
sudo install -d -m 700 -o tunnel -g tunnel /home/tunnel/.ssh
printf '%s %s&#92;n' "$opts" "$pubkey" | sudo tee /home/tunnel/.ssh/authorized_keys
sudo chown tunnel:tunnel /home/tunnel/.ssh/authorized_keys
sudo chmod 600 /home/tunnel/.ssh/authorized_keys</code></pre>
<p>The <code>authorized_keys</code> line the script writes (key shortened):</p>
<pre><code class="language-text">restrict,port-forwarding,permitlisten="127.0.0.1:2222",command="/usr/bin/false" ssh-ed25519 AAAA… home-tunnel</code></pre>
<p>Keep <code>command="/usr/bin/false"</code> in real use too: whatever command this key asks to run, only <code>false</code> runs. <code>ssh -N</code> asks for no command, so the tunnel is unaffected. This line is <em>not tight enough yet</em>: also add the <code>Match User tunnel</code> block in the real-run section below.</p>
<p><strong>Step C, on the home machine.</strong> Replace <code>203.0.113.10</code> with your VPS address. The first time, ssh asks about the VPS's fingerprint: compare it before typing <code>yes</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ssh -N &#92;
  -i "$HOME/.ssh/iac_tunnel" &#92;
  -o IdentitiesOnly=yes &#92;
  -o ExitOnForwardFailure=yes &#92;
  -o ServerAliveInterval=30 &#92;
  -R 127.0.0.1:2222:localhost:22 &#92;
  tunnel@203.0.113.10</code></pre>
<div class="callout warn"><p><strong>Steps A, B and C were not run in this lesson on real machines (the scripts were only checked with shellcheck; the same tunnel mechanism was run on 127.0.0.1 right below) — on your machine you should see:</strong> the command sitting there printing nothing (<code>-N</code> means run no command). Done when: on the VPS, <code>ss -ltn</code> shows a listener on <code>127.0.0.1:2222</code>. A hand-typed command dies when the network drops; for long-term use something must keep it alive, for example a systemd service.</p></div>
<p>On the laptop side, write this into <code>~/.ssh/config</code>. The lesson uses a separate copy named <code>ssh_config</code> so experiments do not touch your real settings:</p>
<pre><code class="language-text"># Specific on top, general at the bottom: for each option the FIRST value wins.
Host vps
  HostName 203.0.113.10
  User deploy
  IdentityFile ~/.ssh/iac_lab

Host nha
  HostName 127.0.0.1
  Port 2222
  User cuong
  IdentityFile ~/.ssh/iac_nha
  ProxyJump vps

Host *
  User root
  IdentitiesOnly yes
  ForwardAgent no
  ServerAliveInterval 30</code></pre>
<div class="callout warn"><p>For your real settings, copy only the <code>vps</code> and <code>nha</code> blocks. The <code>Host *</code> block here illustrates ordering: copying <code>User root</code> and <code>IdentitiesOnly yes</code> would change how you connect to every other machine.</p></div>
<p><code>ssh -G</code> prints the settings ssh <em>would use</em> and exits without connecting anywhere. <code>-F</code> names the config file. This is a real run on the authoring machine (a few lines filtered):</p>
<pre><code class="language-bash">ssh -G -F ssh_config nha</code></pre>
<div class="out">$ ssh -G -F ssh_config nha
user cuong
hostname 127.0.0.1
port 2222
identitiesonly yes
identityfile ~/.ssh/iac_nha
forwardagent no
proxyjump vps
$ ssh -G -F ssh_config vps
user deploy
hostname 203.0.113.10
port 22
identitiesonly yes
identityfile ~/.ssh/iac_lab
forwardagent no
$ ssh -G -F ssh_config_sai nha   # khối "Host *" bị dời lên đầu
user root
hostname 127.0.0.1
port 2222
identitiesonly yes
identityfile ~/.ssh/iac_nha
forwardagent no
proxyjump vps</div>
<p>The last run uses a file with the order swapped (the Vietnamese comment says the <code>Host *</code> block was moved to the top). For each option ssh takes the <strong>first value it meets</strong>, so the general <code>User root</code> steals the place of <code>User cuong</code>. Put specific blocks at the top and <code>Host *</code> at the bottom.</p>

<h3>For real: three roles on one machine, eight attempts</h3>
<p>The authoring machine has no VPS, so the lesson starts two temporary SSH server programs (<code>sshd</code>) listening only on <code>127.0.0.1</code>: port 20301 plays the VPS, 20302 the home machine, and the reverse tunnel ends at 20303. Keys are generated for the run and then deleted. This is real OpenSSH; only the "three machines" are one machine and there is no real NAT. The <code>echo</code> replies come from each key being forced to run exactly that command. The step titles are in Vietnamese: 1 no tunnel yet; (home opens the tunnel); 2 into the VPS; 3 into home through the VPS; 4 unknown key; 5 forbidden destination; 6 <code>-i</code> does not reach the jump host; (home rebuilt); 7 host key changed; 8 reconnect after <code>ssh-keygen -R</code>.</p>
<div class="out">## 1. Chưa có đường hầm ngược: đi nhờ VPS cũng không tới
$ ssh nha true
stdio forwarding failed
(exit 255)
## (máy nhà vừa mở đường hầm ngược lên VPS)
## 2. Laptop vào thẳng VPS
$ ssh vps true
toi la VPS
(exit 0)
## 3. Laptop vào máy nhà, nhảy qua VPS
$ ssh nha true
toi la may nha
(exit 0)</div>
<p>Step 1 fails: ProxyJump does not create a path by itself. Step 3 succeeds once the home machine has opened the tunnel. The demo's "VPS" <code>authorized_keys</code> limits rights like this (keys shortened):</p>
<pre><code class="language-text">restrict,port-forwarding,permitopen="127.0.0.1:20303",command="echo toi la VPS" ssh-ed25519 AAAA… laptop
restrict,port-forwarding,permitlisten="127.0.0.1:20303",command="/usr/bin/false" ssh-ed25519 AAAA… tunnel</code></pre>
<p><code>restrict</code> turns off every extra right; <code>port-forwarding</code> turns port forwarding back on, <em>in both directions</em>. <code>permitopen</code> limits the destinations of the outward direction (<code>-L</code>, <code>-W</code>); <code>permitlisten</code> only limits the listening port of the reverse direction (<code>-R</code>). <code>command=</code> stops arbitrary commands.</p>
<div class="callout danger"><p><strong>The hole left in the <code>tunnel</code> key.</strong> Its line has no <code>permitopen</code>. Whoever steals this key gets no shell, but can still use <code>-L</code>, <code>-W</code> or <code>-D</code> to go <em>from the VPS</em> to any destination, including services that listen only on the VPS's <code>localhost</code>, such as a database or an admin page. <code>permitlisten</code> does not block those directions at all.</p></div>
<table><thead><tr><th>A holder of the <code>tunnel</code> key tries</th><th><code>authorized_keys</code> line only</th><th>Plus the <code>Match</code> block</th></tr></thead><tbody>
<tr><td>Running a command on the VPS</td><td>Blocked</td><td>Blocked</td></tr>
<tr><td><code>-R</code> on the allowed port</td><td>Allowed (the tunnel needs it)</td><td>Allowed</td></tr>
<tr><td><code>-R</code> on another port</td><td>Blocked</td><td>Blocked</td></tr>
<tr><td><code>-L</code>, <code>-W</code>, <code>-D</code> from the VPS elsewhere</td><td><strong>Allowed</strong></td><td>Blocked</td></tr>
</tbody></table>
<p>Close it on the server side, in the VPS's <code>sshd_config</code>:</p>
<pre><code class="language-text"># Put at the END of /etc/ssh/sshd_config on the VPS
Match User tunnel
    AllowTcpForwarding remote
    AllowStreamLocalForwarding no
    PermitListen 127.0.0.1:2222</code></pre>
<p><code>AllowTcpForwarding remote</code> leaves only the <code>-R</code> direction. <code>PermitListen</code> pins the listening port even if someone later loses the <code>permitlisten</code> option. <code>AllowStreamLocalForwarding no</code> also closes forwarding to Unix sockets (files that act as local connection points). A <code>Match</code> block applies to every line after it, so put it at the end of the file.</p>
<div class="callout warn"><p><strong>Not run in this lesson's demo (this block needs root on the VPS) — on your machine:</strong> keep your current SSH session open, run <code>sudo sshd -t</code> to check the syntax, then <code>sudo systemctl reload ssh</code> (Ubuntu), then restart the tunnel so a new session picks up the rules. Done when: the tunnel still opens, while from the home machine <code>ssh -i ~/.ssh/iac_tunnel -W 127.0.0.1:22 tunnel@203.0.113.10</code> is refused and no <code>SSH-2.0-…</code> greeting appears.</p></div>
<div class="out">## 4. Khoá lạ, không có trong authorized_keys
$ ssh -o IdentityFile=none -i la -p 20301 127.0.0.1 true
USER@127.0.0.1: Permission denied (publickey).
(exit 255)
## 5. Xin VPS chuyển tiếp tới một đích không được phép
$ ssh -W 127.0.0.1:20302 vps
stdio forwarding failed
(exit 255)
## 6. Khoá đưa bằng -i chỉ dùng cho máy đích, không dùng cho máy trung gian
$ ssh -F config_jump -i laptop nha true
USER@127.0.0.1: Permission denied (publickey).
(exit 255)</div>
<div class="out">## Nhật ký trên VPS: vì sao bước 1 và bước 5 hỏng
connect_to 127.0.0.1 port 20303: failed.
Received request from 127.0.0.1 port 63542 to connect to host 127.0.0.1 port 20302, but the request was denied.</div>
<p>Steps 5 and 1 show the same <code>stdio forwarding failed</code> on the laptop, but the VPS log tells them apart: in one nothing listens on the destination port, in the other the request was refused. Step 6 is the most common trap with Ansible.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — giving a key with <code>-i</code> or <code>ansible_ssh_private_key_file</code> and assuming the jump host uses it too.</strong> The <code>ssh</code> manual says command-line options apply to the destination, not to jump hosts. The jump host's key must be declared in <code>~/.ssh/config</code> (or already be in ssh-agent). The <code>Permission denied (publickey)</code> you see then comes from the <em>jump host</em>.</p></div>
<p>In the lesson's inventory, host <code>nha</code> uses <code>ansible_ssh_common_args: "-o ProxyJump=deploy@203.0.113.10"</code>. This puts the route into Git for the whole team to see. Each person then needs a <code>Host 203.0.113.10</code> block with their own <code>IdentityFile</code>. The alternative is to declare it only in <code>~/.ssh/config</code>: tidy, but newcomers and CI do not get it automatically.</p>

<h3>Host key changed: do not disable the check, verify</h3>
<p>Besides <em>your</em> key, every server has a <strong>host key</strong> (the identity key of that machine). With the default setting (<code>StrictHostKeyChecking ask</code>), the first time ssh shows the fingerprint and asks; compare it before typing <code>yes</code>, and only then is the key written to <code>known_hosts</code>. Later, if it differs, ssh blocks you. (The demo sets <code>accept-new</code> so it can run with nobody typing, so it records without asking; do not take that for the default.) The lesson rebuilt the "home machine" with a new host key:</p>
<div class="out">## (máy nhà vừa được dựng lại: host key mới)
## 7. Host key đổi
$ ssh nha true
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
SHA256:3lVxYrD6RrRmHxXmvbZpsH9dEnBoAursQCrQf6M0YKQ.
Please contact your system administrator.
Add correct host key in known_hosts to get rid of this message.
Offending ED25519 key in known_hosts:2
Host key for [127.0.0.1]:20303 has changed and you have requested strict checking.
Host key verification failed.
(exit 255)
## 8. Sau khi đã xác minh, xoá dấu cũ bằng ssh-keygen -R rồi nối lại
$ ssh nha true
toi la may nha
(exit 0)</div>
<p>This warning has two causes: you just reinstalled the machine (normal), or someone in the middle is posing as the server to eavesdrop. The right way: read the true fingerprint by another route (the provider's console, or <code>multipass exec</code>) with <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>, and only after it matches remove the old line.</p>
<p><code>ssh-keygen -R</code> needs the exact <em>name stored in</em> <code>known_hosts</code>. For a machine behind a tunnel that name is not <code>nha</code> but the address with its port, as in the line <code>Host key for [127.0.0.1]:20303 has changed</code> in the output above (20303 is the demo's port). With this lesson's configuration (port 2222):</p>
<pre><code class="language-bash">ssh-keygen -R '[127.0.0.1]:2222'
<span class="tok-comment"># if you set HostKeyAlias nha, use instead:</span>
ssh-keygen -R nha</code></pre>
<div class="callout danger"><p><strong>Two shortcuts an attacker hopes you take.</strong> (1) <code>host_key_checking = False</code>: Ansible no longer blocks a fake server. (2) <code>ssh -A</code> / <code>ForwardAgent yes</code> to "hop onward from the VPS": anyone with root on the VPS can borrow your agent to log in elsewhere while you are connected. ProxyJump needs no agent forwarding.</p></div>
<p>A machine behind a tunnel has the address <code>127.0.0.1:port</code>, which is easy to confuse inside <code>known_hosts</code>. The option <code>HostKeyAlias nha</code> makes ssh remember the host key under that name.</p>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com currently runs on one VPS, Docker images are built on a home machine, and deployment is a script run by hand. With one server and one person, <code>ssh vps 'df -h /'</code> is enough; an inventory would save nothing yet. Inventory and ad-hoc commands start paying off when several machines must stay alike (staging and production, or a VPS plus a build machine), or when a second person needs to know "which machines make up the system". The real incident of 18/08/2026, a deploy dying halfway with <code>no space left on device</code>, is the kind of question an ad-hoc command answers quickly before deploying: <code>ansible all -a "df -h /"</code>. It only <em>tells</em> you; it neither cleans up nor reminds you to ask.</p></div>
<p>Hardening SSH on the target (and why "file written" does not mean "in effect") is left for <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">lesson 7.5</a>.</p>

<h3>How companies do it</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">inventories/staging/</span><span class="lz-v">Its own <code>hosts.yml</code> + <code>group_vars/</code>. The default in <code>ansible.cfg</code> points here, never at production.</span></div>
<div class="lz-layer"><span class="lz-k">inventories/production/</span><span class="lz-v">Fully separate. Touching it requires an explicit <code>-i</code>.</span></div>
<div class="lz-layer"><span class="lz-k">bastion</span><span class="lz-v">Private-network machines are reachable only through it; one key per person, removed when they leave.</span></div>
<div class="lz-layer"><span class="lz-k">secrets</span><span class="lz-v">No clear-text passwords in the inventory; use <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Ansible Vault (lesson 8.2)</a>.</span></div>
<div class="lz-layer"><span class="lz-k">many cloud machines</span><span class="lz-v">When machines appear and disappear constantly, use <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-6-dynamic-inventory-awx">dynamic inventory (lesson 8.6)</a>.</span></div>
</div>
<ul>
<li>First week with someone else's repo: run <code>ansible-inventory --graph</code> and <code>--list-hosts</code> before anything else. Neither changes anything on the targets.</li>
<li>Inventory changes go through a pull request like code: adding one line adds one machine to the blast radius.</li>
<li>Use ad-hoc commands to <em>look</em>. Fixing with ad-hoc leaves no record, just like clicking around in a console.</li>
<li>Locking down a bastion on AWS (and an option that needs no open SSH) is in <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-6-vao-may">Cloud AWS 3.6</a>. Windows machines connect differently: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-7-ansible-windows">lesson 8.7</a>.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "What is an inventory? What does <code>ansible all -m ping</code> test?"</strong><br>
Sample answer: "The inventory is the list of managed hosts, grouped, with variables. The ping module logs in over SSH, runs Python on the target and returns pong."<br>
Follow-up: "Why can a network ping work while the module fails?" — wrong user, key, port or host key, or no Python.<br>
Common mistake: "it sends ICMP".</p>
<p><strong>2. (Fresher → 1 year) "A host is in two groups that define the same variable. Which value wins?"</strong><br>
Sample answer: "When declared in the same kind of source, a child group beats its parent. At the same level, <code>ansible_group_priority</code> counts, then alphabetical order, later wins. A host variable beats group variables."<br>
Follow-up: "Why not rely on alphabetical order?" — renaming a group changes behaviour with nobody noticing.<br>
Common mistake: "the group written later in the file wins".</p>
<p><strong>3. (1–2 years) "The target is in a private network. How does Ansible get in?"</strong><br>
Sample answer: "Through a bastion, with ProxyJump in the ssh config or <code>ansible_ssh_common_args</code>. The private key stays on the control node."<br>
Follow-up: "Why not agent forwarding?" — root on the bastion can borrow the agent.<br>
Common mistake: copying the private key onto the bastion.</p>
<p><strong>4. (3+ years) "How do you make it hard to hit production by accident?"</strong><br>
Sample answer: "One inventory per environment, a non-production default, different keys and rights, <code>--list-hosts</code> in the pipeline, production runs from CI with an approver."<br>
Follow-up: "Why do separate keys matter more than a reminder?" — a staging key cannot open production even if you mistype.<br>
Common mistake: answering only "be more careful".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>~/iac-lab/ansible71</code>, recreate <code>hosts.yml</code>, <code>group_vars/</code>, <code>host_vars/</code> and <code>inv-sim.mjs</code>; run <code>npm install js-yaml@4</code>.</li>
<li><em>Guess</em> first, then run <code>node inv-sim.mjs . match 'web:!canary'</code>.</li>
<li>Create <code>host_vars/web1.yml</code> containing <code>http_port: 9000</code>, run <code>node inv-sim.mjs . host web1</code>.</li>
<li>Create <code>ssh_config</code>, run <code>ssh -G -F ssh_config nha</code>; move <code>Host *</code> to the top and run again.</li>
<li>If you have the VM from lesson 0.1: put in its real IP, run <code>ansible-inventory -i hosts.yml --graph</code> then <code>ansible web1 -i hosts.yml -m ansible.builtin.ping</code>. To practise ProxyJump: create a second VM and enter it through the first with <code>ssh -J deploy@IP_VM_1 deploy@IP_VM_2</code> (first declare <code>IdentityFile ~/.ssh/iac_lab</code> for both addresses in <code>~/.ssh/config</code>, and on first connection compare each fingerprint before typing <code>yes</code>).</li>
</ol><p><strong>Done when:</strong> steps 2 and 3 print what is shown below; in step 4 you see <code>user</code> change from <code>cuong</code> to <code>root</code>.</p></div>
<p>Output of step 3, then step 2:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
ansible_user                 = deploy                             &lt;- hosts.yml, group all
ansible_ssh_private_key_file = ~/.ssh/iac_lab                     &lt;- hosts.yml, group all
log_level                    = warn                               &lt;- group_vars/all.yml
http_port                    = 9000                               &lt;- host_vars/web1.yml
replicas                     = 1                                  &lt;- group_vars/labflow.yml
release                      = stable                             &lt;- group_vars/web.yml
ansible_host                 = 192.0.2.11                         &lt;- hosts.yml, host line
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
web:!canary            -&gt; web1</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Inventory</span><span class="v">Which hosts, which groups, which variables.</span></div>
<div class="kv"><span class="k">Pattern</span><span class="v">Expression selecting hosts: union, intersection, exclusion.</span></div>
<div class="kv"><span class="k">Ad-hoc command</span><span class="v">Calling one module from the command line, without a playbook.</span></div>
<div class="kv"><span class="k">Module</span><span class="v">A small program doing one kind of job on the target.</span></div>
<div class="kv"><span class="k">ProxyJump</span><span class="v">Entering a destination through another machine while your private key stays with you.</span></div>
<div class="kv"><span class="k">Reverse tunnel</span><span class="v">An inside machine dials out and opens a way in through the other machine.</span></div>
<div class="kv"><span class="k">Host key</span><span class="v">What lets you know you reached the right machine.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The inventory answers "which machines, by which route"; check <code>--graph</code> and <code>--list-hosts</code> before running.</li>
<li><code>group_vars/all</code> beats group variables written in the inventory file; child beats parent; host variables beat group variables.</li>
<li>Sibling groups merge alphabetically unless you set <code>ansible_group_priority</code> in the inventory.</li>
<li>The <code>ping</code> module tests SSH and Python, not the network; <code>command</code> skips the shell and always reports changed when it runs.</li>
<li>ProxyJump needs a jump host that can reach the destination, and that host's key is declared separately in the ssh config.</li>
<li>When a host key changes, verify and then remove the old line; do not switch the check off.</li>
</ul>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2 — Playbooks, tasks, modules and handlers</a> · <a href="/courses/networking-for-developers">Networking for Developers</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Ansible — How to build your inventory</span><span class="lc-sub">INI/YAML, groups, variables, merge order, the ansible_* connection variables.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/inventory_guide/intro_patterns.html" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Ansible — Patterns</span><span class="lc-sub">The full host selection syntax and --limit.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/command_guide/intro_adhoc.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Ansible — Introduction to ad hoc commands</span><span class="lc-sub">Official ad-hoc examples, become, forks, check mode.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/ssh_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OpenSSH — ssh_config</span><span class="lc-sub">Look up ProxyJump, first-value-wins, StrictHostKeyChecking, HostKeyAlias.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the S3 service disruption (02/2017)</span><span class="lc-sub">The official account of the one mistyped input.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Ansible: inventory và kết nối</span>
<h2>Ansible chỉ đúng khi danh bạ máy đúng và đường SSH tới từng máy đã thông</h2>
<p class="lead">Ansible biết có những máy nào, đi đường nào để vào, và mỗi máy nhận giá trị biến nào? Học xong bài này bạn viết được inventory bằng INI và YAML, chọn đúng nhóm máy trước khi chạy, dùng lệnh ad-hoc để kiểm nhanh, và đi vào một máy nằm sau máy trung gian bằng khoá SSH.</p>
<p>Cần có: lab ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> (Ansible, một máy ảo Ubuntu), Node 22+, OpenSSH (có sẵn trên macOS, Linux, WSL). Máy soạn bài <strong>không có Ansible</strong>. Vì vậy bài tách ba loại nội dung: phần SSH <strong>chạy thật</strong>; phần inventory được <strong>mô phỏng</strong> bằng Node (output luôn mở đầu bằng chữ MÔ PHỎNG); lệnh <code>ansible</code> là lệnh <strong>cho bạn gõ</strong>.</p>

<h3>Người quản gia cần danh bạ và chìa khoá</h3>
<p><strong>Ansible</strong> giống một người quản gia đi từng nhà làm theo danh sách việc. Trước khi làm việc gì, người đó cần hai thứ: <em>danh bạ</em> (có những nhà nào, nhà nào thuộc khu nào) và <em>chìa khoá</em> (vào bằng cửa nào). Danh bạ gọi là <strong>inventory</strong> (danh sách máy được quản). Chìa khoá ở đây là <strong>SSH</strong> (Secure Shell — giao thức đăng nhập từ xa có mã hoá).</p>
<p>Ansible không cần <strong>agent</strong> (phần mềm chạy nền cài sẵn trên máy đích). Máy bạn gõ lệnh gọi là <strong>control node</strong> (máy điều khiển). Máy được cấu hình gọi là <strong>managed node</strong> (máy bị quản lý): thường chỉ cần mở SSH và có Python.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Bạn gõ</span><span class="lz-t">Mẫu chọn máy + module</span><span class="lz-d">Ví dụ: nhóm <code>web</code>, module <code>ping</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · Inventory</span><span class="lz-t">Mẫu thành danh sách máy</span><span class="lz-d">Kèm biến của từng máy: địa chỉ, user, khoá.</span></div>
<div class="lz-step"><span class="lz-k">3 · SSH</span><span class="lz-t">Đăng nhập từng máy</span><span class="lz-d">Mặc định dùng chính chương trình <code>ssh</code> của OpenSSH.</span></div>
<div class="lz-step"><span class="lz-k">4 · Máy đích</span><span class="lz-t">Chạy module</span><span class="lz-d">Module là một mẩu chương trình làm đúng một loại việc.</span></div>
<div class="lz-step"><span class="lz-k">5 · Trả về</span><span class="lz-t">Kết quả từng máy</span><span class="lz-d">Thành công, có đổi, lỗi, hoặc không tới được.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 — SSH: khoá, file cấu hình và đường hầm</a>: khoá SSH là một cặp, khoá riêng ở máy bạn, khoá công khai đặt trên máy đích; <code>~/.ssh/config</code> đặt biệt danh cho máy. Bài này không giảng lại, mà dùng chúng để Ansible đi vào nhiều máy, kể cả máy phải đi vòng.</p></div>
<p>Việc của tuần thực tập đầu thường bắt đầu đúng ở đây: nhận một repo Ansible người khác viết, và câu hỏi đầu tiên là "lệnh này sẽ chạm vào những máy nào?".</p>

<h3>Cùng một danh bạ: viết kiểu INI hoặc YAML</h3>
<p><strong>INI</strong> là kiểu tệp chia mục bằng <code>[tên]</code>. <strong>YAML</strong> là kiểu tệp phân cấp bằng thụt lề. Ansible đọc được cả hai. Tệp INI (<code>hosts.ini</code>):</p>
<pre><code class="language-text">[web]
web1 ansible_host=192.0.2.11 http_port=8080 backup=False
web2 ansible_host=192.0.2.12

[canary]
web2

[db]
db1 ansible_host=192.0.2.21

[labflow:children]
web
canary
db

[web:vars]
max_conn=100
tls=False

[build]
nha ansible_host=127.0.0.1 ansible_port=2222

[all:vars]
ansible_user=deploy</code></pre>
<p>Đọc từ trên xuống: <code>[web]</code> là một <strong>group</strong> (nhóm máy). <code>web1</code> là <em>tên gọi</em> trong inventory, còn <code>ansible_host</code> là địa chỉ thật để nối tới. <code>[labflow:children]</code> nghĩa là nhóm <code>labflow</code> gồm các nhóm con. <code>[web:vars]</code> là biến chung của nhóm. Một máy được nằm trong nhiều nhóm: <code>web2</code> vừa là <code>web</code> vừa là <code>canary</code> (máy nhận bản mới trước để thử).</p>
<p>Bản YAML dưới đây (<code>hosts.yml</code>) là tệp mà cả bài dùng. Nó cùng ý tưởng, thêm vài biến để minh hoạ và một máy <code>nha</code> (máy ở nhà, giả định):</p>
<pre><code class="language-yaml">all:
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab
  children:
    labflow:
      vars:
        log_level: info
      children:
        web:
          hosts:
            web1:
              ansible_host: 192.0.2.11
            web2:
              ansible_host: 192.0.2.12
          vars:
            log_level: debug
        canary:
          hosts:
            web2:
        db:
          hosts:
            db1:
              ansible_host: 192.0.2.21
    build:
      hosts:
        nha:
          ansible_host: 127.0.0.1
          ansible_port: 2222
          ansible_user: cuong
          ansible_ssh_private_key_file: ~/.ssh/iac_nha
          ansible_ssh_common_args: "-o ProxyJump=deploy@203.0.113.10"</code></pre>
<p>Địa chỉ <code>192.0.2.x</code> và <code>203.0.113.x</code> là dải dành riêng cho tài liệu, không có máy thật. Khi tự làm, thay bằng IP máy ảo của bạn.</p>
<table><thead><tr><th>Việc</th><th>INI</th><th>YAML</th></tr></thead><tbody>
<tr><td>Khai nhóm</td><td><code>[web]</code></td><td>khoá <code>web:</code> nằm dưới <code>children:</code></td></tr>
<tr><td>Nhóm chứa nhóm</td><td><code>[labflow:children]</code></td><td><code>children:</code> lồng bên trong</td></tr>
<tr><td>Biến của nhóm</td><td><code>[web:vars]</code></td><td><code>vars:</code> của nhóm</td></tr>
<tr><td>Dải máy</td><td colspan="2"><code>web[01:03]</code> là web01, web02, web03 (tính cả hai đầu)</td></tr>
<tr><td>Kiểu dữ liệu</td><td>tuỳ chỗ đặt (xem dưới)</td><td>theo luật YAML, ít bất ngờ hơn</td></tr>
</tbody></table>
<p>Ansible luôn tự có hai nhóm: <code>all</code> (mọi máy) và <code>ungrouped</code> (máy không thuộc nhóm nào khác). Tên nhóm nên theo luật đặt tên biến: dùng chữ, số, gạch dưới. Viết <code>lab_web</code>, đừng viết <code>lab-web</code>.</p>

<h3>Bẫy INI: cùng chữ False, hai chỗ đặt, hai nghĩa</h3>
<p>Theo tài liệu Ansible, trong INI giá trị viết <em>ngay trên dòng máy</em> được đọc như giá trị Python (số, đúng/sai…), còn giá trị trong mục <code>:vars</code> được đọc thành <strong>chuỗi</strong> (chữ). Mô phỏng sau đọc chính <code>hosts.ini</code> ở trên. Lưu thành <code>ini-types.mjs</code>:</p>
<pre><code class="language-javascript">// ini-types.mjs — cùng chữ False, hai chỗ đặt trong INI, hai kiểu dữ liệu
import fs from 'node:fs';

const literal = (s) =&gt; (/^(True|False)$/.test(s) ? s === 'True' : /^-?&#92;d+$/.test(s) ? Number(s) : s);
let section = '';
console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com, trang inventory: dòng máy đọc kiểu Python, mục :vars đọc thành chuỗi');
for (const raw of fs.readFileSync(process.argv[2], 'utf8').split('&#92;n')) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('[')) { section = line.slice(1, -1); continue; }
  const inVars = section.endsWith(':vars');
  if (section.endsWith(':children')) continue;
  const pairs = inVars ? [line] : line.split(/&#92;s+/).slice(1);
  for (const pair of pairs) {
    const [key, value] = pair.split('=');
    if (!['http_port', 'backup', 'max_conn', 'tls'].includes(key)) continue;
    const parsed = inVars ? value : literal(value);
    const where = inVars ? &#96;[&#36;{section}]&#96; : &#96;host &#36;{line.split(/&#92;s+/)[0]}&#96;;
    console.log(&#96;&#36;{where.padEnd(12)} &#36;{key.padEnd(10)} -&gt; &#36;{JSON.stringify(parsed).padEnd(8)} (&#36;{typeof parsed}, if &#36;{key}: &#36;{Boolean(parsed)})&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node ini-types.mjs hosts.ini</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com, trang inventory: dòng máy đọc kiểu Python, mục :vars đọc thành chuỗi
host web1    http_port  -&gt; 8080     (number, if http_port: true)
host web1    backup     -&gt; false    (boolean, if backup: false)
[web:vars]   max_conn   -&gt; "100"    (string, if max_conn: true)
[web:vars]   tls        -&gt; "False"  (string, if tls: true)</div>
<p>Mô phỏng chỉ hiểu số nguyên và <code>True</code>/<code>False</code>, và cột <code>if</code> là luật đúng/sai của JavaScript: chuỗi không rỗng được coi là đúng. Điều cần nhớ khi dùng Ansible thật: chữ <code>"False"</code> <em>không phải</em> giá trị boolean sai; trong template, <code>{% if tls %}</code> vẫn coi nó là đúng. Riêng <code>when:</code> còn khác theo phiên bản: từ <strong>ansible-core 2.19</strong>, điều kiện cho ra giá trị không phải boolean (như chuỗi <code>"False"</code>) mặc định <strong>báo lỗi</strong>, không còn được ngầm coi là đúng hay sai như trước. Xem phiên bản bằng <code>ansible --version</code>. Ở mọi phiên bản, hãy viết <code>when: tls | bool</code>. Bộ lọc <code>| bool</code> sẽ học ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">bài 7.4</a>; viết inventory bằng YAML cũng giúp tránh bẫy này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>tls=False</code> trong <code>[web:vars]</code> tưởng là đã tắt.</strong> Nó là chuỗi năm chữ cái. Cách kiểm trên máy bạn: <code>ansible-inventory -i hosts.ini --host web1</code> in biến dạng JSON; giá trị có dấu ngoặc kép là chuỗi.</p></div>

<h3>Nhóm và biến nhóm: ai đè ai</h3>
<p>Để biến ra khỏi tệp danh bạ cho gọn, Ansible tự đọc hai thư mục nằm cạnh inventory: <code>group_vars/</code> (biến theo nhóm) và <code>host_vars/</code> (biến theo máy). Tên tệp trùng tên nhóm hoặc tên máy.</p>
<pre><code class="language-text">lab/
├── ansible.cfg
├── hosts.yml
├── group_vars/
│   ├── all.yml        log_level: warn
│   ├── labflow.yml    http_port: 80,   replicas: 1
│   ├── web.yml        http_port: 8080, release: stable
│   └── canary.yml     release: next
└── host_vars/
    └── web2.yml       http_port: 8081</code></pre>
<p>Cùng một biến có thể được khai ở nhiều nơi. Hãy hình dung các lớp giấy bóng chồng lên nhau: lớp đặt sau che lớp trước. Với phần inventory, thứ tự từ yếu tới mạnh là:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · yếu nhất</span><span class="lz-v">Biến nhóm viết <em>trong tệp inventory</em> (kể cả nhóm con).</span></div>
<div class="lz-layer"><span class="lz-k">2</span><span class="lz-v"><code>group_vars/all</code></span></div>
<div class="lz-layer"><span class="lz-k">3</span><span class="lz-v"><code>group_vars/&lt;nhóm&gt;</code>: nhóm cha trước, nhóm con sau (con thắng).</span></div>
<div class="lz-layer"><span class="lz-k">4</span><span class="lz-v">Biến viết ngay trên máy trong tệp inventory.</span></div>
<div class="lz-layer"><span class="lz-k">5 · mạnh nhất ở đây</span><span class="lz-v"><code>host_vars/&lt;máy&gt;</code></span></div>
</div>
<p>Chú ý: "con thắng cha" chỉ so trong <em>cùng một lớp</em>. Biến của nhóm cha đặt trong <code>group_vars/</code> (lớp 3) vẫn thắng biến của nhóm con viết trong tệp inventory (lớp 1).</p>
<p>Còn nhiều lớp mạnh hơn (biến trong playbook, và <code>-e</code> trên dòng lệnh luôn thắng) — sẽ học ở bài 7.4. Giờ xem tận mắt. Lưu script mô phỏng thành <code>inv-sim.mjs</code> (cần gói đọc YAML: <code>npm install js-yaml@4</code>):</p>
<pre><code class="language-javascript">// inv-sim.mjs — node inv-sim.mjs &lt;thư mục có hosts.yml&gt; [graph | host &lt;tên&gt; | match &lt;mẫu&gt;]
import fs from 'node:fs';
import yaml from 'js-yaml';

const [dir, cmd = 'graph', arg] = process.argv.slice(2);
const load = (p) =&gt; (fs.existsSync(p) ? yaml.load(fs.readFileSync(p, 'utf8')) ?? {} : {});
const groups = new Map();
const hostVars = new Map();
const group = (name) =&gt; {
  if (!groups.has(name)) groups.set(name, { name, depth: 0, vars: {}, hosts: new Set(), children: new Set() });
  return groups.get(name);
};
function walk(name, node, depth) {
  const g = group(name);
  g.depth = Math.max(g.depth, depth);
  Object.assign(g.vars, node?.vars);
  for (const [h, v] of Object.entries(node?.hosts ?? {})) {
    g.hosts.add(h);
    hostVars.set(h, { ...hostVars.get(h), ...v });
  }
  for (const [c, n] of Object.entries(node?.children ?? {})) {
    g.children.add(c);
    walk(c, n, depth + 1);
  }
}
group('all');
for (const [name, node] of Object.entries(load(&#96;&#36;{dir}/hosts.yml&#96;))) walk(name, node, name === 'all' ? 0 : 1);

const members = (name) =&gt; {
  if (name === 'all') return [...hostVars.keys()];
  const g = groups.get(name);
  if (!g) return hostVars.has(name) ? [name] : [];
  return [...new Set([...g.hosts, ...[...g.children].flatMap(members)])];
};
const priority = (g) =&gt; g.vars.ansible_group_priority ?? 1;
const order = (a, b) =&gt; a.depth - b.depth || priority(a) - priority(b) || a.name.localeCompare(b.name);

function varsOf(host) {
  const mine = [...groups.values()].filter((g) =&gt; members(g.name).includes(host)).sort(order);
  const layers = [
    ...mine.map((g) =&gt; [&#96;hosts.yml, group &#36;{g.name}&#96;, g.vars]),
    ['group_vars/all.yml', load(&#96;&#36;{dir}/group_vars/all.yml&#96;)],
    ...mine.filter((g) =&gt; g.name !== 'all').map((g) =&gt; [&#96;group_vars/&#36;{g.name}.yml&#96;, load(&#96;&#36;{dir}/group_vars/&#36;{g.name}.yml&#96;)]),
    ['hosts.yml, host line', hostVars.get(host)],
    [&#96;host_vars/&#36;{host}.yml&#96;, load(&#96;&#36;{dir}/host_vars/&#36;{host}.yml&#96;)],
  ];
  const out = {};
  for (const [from, vars] of layers) for (const [k, v] of Object.entries(vars ?? {})) out[k] = [v, from];
  return out;
}
function match(pattern) {
  const parts = pattern.split(/[:,]/);
  const pick = (mark) =&gt; parts.filter((p) =&gt; p.startsWith(mark)).map((p) =&gt; members(p.slice(1)));
  let set = [...new Set(parts.filter((p) =&gt; !/^[&amp;!]/.test(p)).flatMap(members))];
  if (set.length === 0 &amp;&amp; !parts.some((p) =&gt; !/^[&amp;!]/.test(p))) set = members('all');
  for (const m of pick('&amp;')) set = set.filter((h) =&gt; m.includes(h));
  for (const m of pick('!')) set = set.filter((h) =&gt; !m.includes(h));
  return set;
}
function graph(name, indent) {
  const g = groups.get(name);
  console.log(&#96;&#36;{indent}@&#36;{name}:&#96;);
  for (const c of g.children) graph(c, &#96;&#36;{indent}  &#96;);
  for (const h of g.hosts) console.log(&#96;&#36;{indent}  &#36;{h}&#96;);
}

console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence');
if (cmd === 'graph') graph('all', '');
if (cmd === 'host') for (const [k, [v, from]] of Object.entries(varsOf(arg))) console.log(&#96;&#36;{k.padEnd(28)} = &#36;{String(v).padEnd(34)} &lt;- &#36;{from}&#96;);
if (cmd === 'match') console.log(&#96;&#36;{arg.padEnd(22)} -&gt; &#36;{match(arg).join(' ') || '(không máy nào)'}&#96;);</code></pre>
<pre><code class="language-bash">node inv-sim.mjs . graph
node inv-sim.mjs . host web1
node inv-sim.mjs . host web2</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
@all:
  @labflow:
    @web:
      web1
      web2
    @canary:
      web2
    @db:
      db1
  @build:
    nha</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
ansible_user                 = deploy                             &lt;- hosts.yml, group all
ansible_ssh_private_key_file = ~/.ssh/iac_lab                     &lt;- hosts.yml, group all
log_level                    = warn                               &lt;- group_vars/all.yml
http_port                    = 8080                               &lt;- group_vars/web.yml
replicas                     = 1                                  &lt;- group_vars/labflow.yml
release                      = stable                             &lt;- group_vars/web.yml
ansible_host                 = 192.0.2.11                         &lt;- hosts.yml, host line</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
ansible_user                 = deploy                             &lt;- hosts.yml, group all
ansible_ssh_private_key_file = ~/.ssh/iac_lab                     &lt;- hosts.yml, group all
log_level                    = warn                               &lt;- group_vars/all.yml
http_port                    = 8081                               &lt;- host_vars/web2.yml
replicas                     = 1                                  &lt;- group_vars/labflow.yml
release                      = stable                             &lt;- group_vars/web.yml
ansible_host                 = 192.0.2.12                         &lt;- hosts.yml, host line</div>
<p>Ba điều đáng chú ý. Một: <code>log_level</code> ra <code>warn</code>, dù <code>hosts.yml</code> ghi <code>debug</code> ngay ở nhóm <code>web</code>. Lý do: <code>group_vars/all</code> nằm ở lớp 2, mạnh hơn mọi biến nhóm viết trong tệp inventory. Hai: <code>http_port</code> của <code>web1</code> là 8080, vì nhóm con <code>web</code> thắng nhóm cha <code>labflow</code>. Ba: <code>web2</code> thuộc <code>canary</code> (muốn <code>release: next</code>) mà vẫn nhận <code>stable</code>.</p>
<p>Điều thứ ba xảy ra vì <code>web</code> và <code>canary</code> <strong>ngang hàng</strong> (cùng là con của <code>labflow</code>). Nhóm ngang hàng được gộp theo thứ tự ABC, nhóm gộp sau thắng: <code>canary</code> trước, <code>web</code> sau. Muốn <code>canary</code> thắng, đặt <code>ansible_group_priority</code> (độ ưu tiên nhóm, mặc định 1) cho nó. Biến này chỉ có tác dụng khi viết <em>trong nguồn inventory</em>, không phải trong <code>group_vars/</code>:</p>
<pre><code class="language-yaml">        canary:
          hosts:
            web2:
          vars:
            ansible_group_priority: 10</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
release                      = next                               &lt;- group_vars/canary.yml</div>
<p>(Output trên đã lọc còn dòng <code>release</code>.) Mô phỏng này <em>bỏ qua</em>: <code>group_vars</code> cạnh playbook, nhiều nguồn <code>-i</code>, inventory động, và Jinja2. Muốn biết sự thật trên máy bạn:</p>
<pre><code class="language-bash">ansible-inventory -i hosts.yml --graph
ansible-inventory -i hosts.yml --host web2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> <code>--graph</code> in cây nhóm bắt đầu từ <code>@all</code> (có thêm <code>@ungrouped</code>); <code>--host web2</code> in một khối JSON các biến sau khi gộp. Đạt khi: <code>http_port</code>, <code>log_level</code>, <code>release</code> giống mô phỏng. Nếu khác, tin Ansible thật.</p></div>

<h3>Chọn máy trước khi chạy: mẫu (pattern)</h3>
<p><strong>Pattern</strong> (mẫu chọn máy) là phần đứng ngay sau chữ <code>ansible</code>. Nó nhận tên máy, tên nhóm, và ba phép ghép:</p>
<div class="kv-grid">
<div class="kv"><span class="k">web:db (hợp)</span><span class="v">Máy thuộc web <em>hoặc</em> db.</span></div>
<div class="kv"><span class="k">web:&amp;canary (giao)</span><span class="v">Máy thuộc web <em>và</em> canary.</span></div>
<div class="kv"><span class="k">labflow:!db (trừ)</span><span class="v">Máy thuộc labflow, bỏ db.</span></div>
</div>
<p>Ansible xử lý phép hợp trước, rồi phép giao, cuối cùng phép trừ, bất kể bạn viết thứ tự nào. Trong shell hãy bọc mẫu bằng <em>nháy đơn</em>, vì <code>!</code> và <code>&amp;</code> có nghĩa riêng với shell.</p>
<pre><code class="language-bash">node inv-sim.mjs . match 'labflow:!db'
node inv-sim.mjs . match 'web:&amp;canary'</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
web                    -&gt; web1 web2
labflow                -&gt; web1 web2 db1
web:db                 -&gt; web1 web2 db1
labflow:!db            -&gt; web1 web2
web:&amp;canary            -&gt; web2
all:!canary            -&gt; web1 db1 nha
webs                   -&gt; (không máy nào)</div>
<p>Chú ý dòng cuối: gõ nhầm <code>webs</code> thì không máy nào được chọn. Ansible thật cũng chỉ cảnh báo rằng không khớp máy nào, nên đọc kỹ để khỏi tưởng "chạy xong, không lỗi". Nguy hiểm theo chiều ngược lại là mẫu <em>rộng quá</em>.</p>
<p><strong>Chuyện thật:</strong> ngày 28/02/2017, dịch vụ lưu trữ S3 của AWS ở vùng us-east-1 gián đoạn. Theo bản tường trình của AWS, một người trong đội chạy một lệnh theo quy trình có sẵn để gỡ một ít máy chủ, nhưng một tham số gõ sai làm gỡ nhiều máy hơn dự định. AWS sau đó sửa công cụ để gỡ chậm hơn và chặn việc gỡ xuống dưới mức tối thiểu. Đó không phải lệnh Ansible, nhưng bài học dùng được ngay: <em>xem danh sách máy trước, rồi mới bấm</em>.</p>
<pre><code class="language-bash">ansible 'labflow:!db' -i hosts.yml --list-hosts     # chỉ liệt kê, không chạy gì
ansible labflow -i hosts.yml --limit 'web1' -m ansible.builtin.ping</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> lệnh đầu in số máy và tên từng máy; lệnh sau chỉ thử đúng một máy vì <code>--limit</code> thu hẹp thêm. Đạt khi: danh sách khớp với điều bạn đoán <em>trước</em> khi gõ.</p></div>

<h3>Lệnh ad-hoc: hỏi nhanh nhiều máy</h3>
<p><strong>Ad-hoc command</strong> (lệnh chạy một lần) là gọi một module ngay trên dòng lệnh, không viết tệp. Dạng chung: <code>ansible &lt;mẫu&gt; -i &lt;inventory&gt; -m &lt;module&gt; -a "&lt;tham số&gt;"</code>. Hợp để kiểm tra và chữa nhanh. Việc cần lặp lại thì viết thành <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">playbook (bài 7.2)</a>.</p>
<p>Tệp <code>ansible.cfg</code> đặt cạnh inventory để khỏi gõ <code>-i</code> mỗi lần:</p>
<pre><code class="language-text">[defaults]
inventory = hosts.yml
forks = 5
host_key_checking = True</code></pre>
<p>Ansible chỉ dùng <em>một</em> tệp cấu hình, tệp đầu tiên tìm thấy: biến <code>ANSIBLE_CONFIG</code>, <code>./ansible.cfg</code>, <code>~/.ansible.cfg</code>, <code>/etc/ansible/ansible.cfg</code>. Nó cố ý bỏ qua <code>ansible.cfg</code> trong thư mục ai cũng ghi được (người khác có thể gài cấu hình). Học trên WSL mà để repo trong <code>/mnt/c</code> thì dễ gặp đúng chuyện này.</p>
<p><strong>Trước khi chạy:</strong> trong <code>hosts.yml</code>, thay <code>192.0.2.11</code> của <code>web1</code> bằng IP máy ảo ở bài 0.1. Bạn chỉ có một máy ảo, còn <code>web2</code>, <code>db1</code>, <code>nha</code> mang địa chỉ giả. Vì vậy mọi lệnh có nối tới máy đều kèm <code>--limit web1</code>: giữ nguyên mẫu <code>web</code> hay <code>all</code>, nhưng chỉ chạy trên phần trùng với <code>web1</code>. Bỏ <code>--limit</code> thì các máy giả báo <code>UNREACHABLE!</code> dù bạn không làm gì sai.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ansible-inventory -i hosts.yml --graph
ansible-inventory -i hosts.yml --host web1
ansible 'labflow:!db' -i hosts.yml --list-hosts
ansible web -i hosts.yml --limit web1 -m ansible.builtin.ping
ansible all -i hosts.yml --limit web1 -a "uptime"
ansible web -i hosts.yml --limit web1 -m ansible.builtin.shell -a "df -h / | tail -n 1"
ansible web -i hosts.yml --limit web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
ansible web -i hosts.yml --limit web1 -b -m ansible.builtin.apt -a "name=htop state=present update_cache=true" --check</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible; script chỉ được kiểm bằng shellcheck) — trên máy bạn, cần thấy:</strong> chạy từng dòng một. <code>ping</code> trả <code>SUCCESS</code> kèm <code>"ping": "pong"</code>. <code>-a "uptime"</code> báo <code>CHANGED</code> kèm <code>rc=0</code>. <code>setup</code> in các <em>fact</em> (thông tin Ansible tự dò về máy) bắt đầu bằng <code>ansible_distribution</code>. Dòng <code>apt --check</code> chỉ cho biết <em>sẽ</em> đổi hay không. Đạt khi: chỉ <code>web1</code> xuất hiện trong kết quả các lệnh nối tới máy, và <code>web1</code> không báo <code>UNREACHABLE!</code>.</p></div>
<p>Hai điều dễ hiểu nhầm. <strong><code>ping</code> không phải ping mạng</strong>: nó không gửi gói ICMP. Nó đăng nhập qua SSH, chạy một mẩu Python và trả <code>pong</code>. Máy trả lời <code>ping</code> mạng mà module <code>ping</code> lỗi là chuyện bình thường. <strong>Module mặc định là <code>command</code></strong>: bỏ <code>-m</code> thì lệnh chạy thẳng, không qua shell, nên <code>|</code>, <code>&gt;</code>, <code>&amp;</code>, <code>;</code> không hoạt động. Cần chúng thì dùng <code>-m ansible.builtin.shell</code>. <code>command</code> cũng không biết lệnh của bạn có đổi gì không, nên hễ chạy là báo <code>CHANGED</code>, kể cả với <code>uptime</code>.</p>
<table><thead><tr><th>Kết quả</th><th>Nghĩa</th><th>Nhìn vào đâu</th></tr></thead><tbody>
<tr><td><code>SUCCESS</code></td><td>Chạy được, không đổi gì</td><td>—</td></tr>
<tr><td><code>CHANGED</code></td><td>Chạy được, có đổi (hoặc module không biết chắc)</td><td>Có đúng ý mình không</td></tr>
<tr><td><code>FAILED</code></td><td>Vào được máy, nhưng việc hỏng</td><td><code>msg</code>, <code>stderr</code>, quyền sudo</td></tr>
<tr><td><code>UNREACHABLE!</code></td><td>Không đăng nhập được</td><td>Địa chỉ, cổng, user, khoá, host key</td></tr>
</tbody></table>
<div class="kv-grid">
<div class="kv"><span class="k">-b / --become</span><span class="v">Lên quyền (mặc định bằng sudo) trên máy đích. <code>-K</code> để được hỏi mật khẩu sudo.</span></div>
<div class="kv"><span class="k">-f 10</span><span class="v">Số máy làm song song. Mặc định 5.</span></div>
<div class="kv"><span class="k">-u tên</span><span class="v">User đăng nhập. Nhưng biến <code>ansible_user</code> trong inventory <em>thắng</em> <code>-u</code>.</span></div>
<div class="kv"><span class="k">-vvv</span><span class="v">In chi tiết, gồm cả dòng <code>ssh</code> Ansible đang dùng.</span></div>
</div>

<h3>Chìa khoá: Ansible đi qua SSH của bạn</h3>
<p>Các biến bắt đầu bằng <code>ansible_</code> điều khiển cách nối: <code>ansible_host</code> (địa chỉ), <code>ansible_port</code> (cổng, mặc định 22), <code>ansible_user</code>, <code>ansible_ssh_private_key_file</code> (tệp khoá riêng), <code>ansible_ssh_common_args</code> (tham số thêm cho ssh). Tạo khoá có <strong>passphrase</strong> (mật khẩu bảo vệ tệp khoá), nạp vào <strong>ssh-agent</strong> (chương trình giữ khoá đã mở trong bộ nhớ) rồi đưa khoá công khai lên máy đích (ở đây là máy nhà, làm lúc bạn đang cùng mạng với nó):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ssh-keygen -t ed25519 -f "$HOME/.ssh/iac_nha" -C "laptop-to-home"
ssh-add "$HOME/.ssh/iac_nha"
ssh-copy-id -i "$HOME/.ssh/iac_nha.pub" cuong@192.0.2.30</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (ba lệnh này cần máy đích của bạn; script chỉ được kiểm bằng shellcheck) — trên máy bạn, cần thấy:</strong> <code>ssh-keygen</code> hỏi passphrase hai lần; <code>ssh-copy-id</code> hỏi mật khẩu của máy đích một lần (máy phải còn cho đăng nhập bằng mật khẩu, nếu không thì tự dán khoá công khai vào <code>~/.ssh/authorized_keys</code>). Đạt khi: <code>ssh -i ~/.ssh/iac_nha cuong@192.0.2.30</code> (thay bằng địa chỉ của bạn) vào được mà không hỏi mật khẩu máy.</p></div>

<h3>Đường vòng: laptop → VPS → máy nhà</h3>
<p>Giả định: bạn muốn Ansible cấu hình một máy ở nhà. Máy nhà nằm sau <strong>NAT</strong> (bộ định tuyến dùng chung một địa chỉ công khai cho cả nhà), nên từ ngoài không gọi thẳng vào được. VPS thì có địa chỉ công khai. Giống như gửi đồ qua bảo vệ toà nhà: bạn không vào được tận phòng, nhưng người ở cổng chuyển giúp.</p>
<p><strong>ProxyJump</strong> (nhảy qua máy trung gian) bảo ssh: nối tới VPS trước, nhờ VPS mở một đường ống tới đích, rồi đăng nhập đích <em>bên trong</em> đường ống đó. Máy trung gian này còn gọi là <strong>bastion</strong> hay jump host. Nhưng VPS cũng phải <em>tới được</em> máy nhà. Một cách: máy nhà tự gọi ra VPS và mở <strong>reverse tunnel</strong> (đường hầm ngược): "ai gõ cổng 2222 trên VPS thì chuyển về cổng 22 của tôi". VPN (mạng riêng ảo) là cách khác.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy nhà gọi ra VPS (làm trước)</div><div class="lz-nsub">Mở đường hầm ngược: cổng 2222 chỉ nghe trên 127.0.0.1 của VPS.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Laptop đăng nhập VPS</div><div class="lz-nsub">Bằng khoá của laptop.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">VPS chuyển byte tới 127.0.0.1:2222</div><div class="lz-nsub">127.0.0.1 ở đây là <em>của VPS</em>, không phải của laptop.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Laptop đăng nhập máy nhà xuyên qua ống</div><div class="lz-nsub">Mã hoá từ đầu tới cuối; khoá riêng không rời laptop.</div></div></div>
</div>
<p>Dựng đường hầm gồm ba bước. Trên VPS, nó dùng một user riêng tên <code>tunnel</code>, tách khỏi user bạn dùng để quản trị. VPS cũng phải cho phép chuyển tiếp TCP (<code>AllowTcpForwarding</code>, mặc định bật).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">A · máy nhà</span><span class="lz-t">Tạo khoá riêng cho đường hầm</span><span class="lz-d">Khoá riêng ở lại máy nhà; chép dòng khoá công khai được in ra.</span></div>
<div class="lz-step"><span class="lz-k">B · VPS</span><span class="lz-t">Tạo user tunnel, đặt khoá công khai</span><span class="lz-d">Kèm các giới hạn đứng trước khoá trong <code>authorized_keys</code>.</span></div>
<div class="lz-step"><span class="lz-k">C · máy nhà</span><span class="lz-t">Mở đường hầm</span><span class="lz-d">Dùng đúng khoá ở bước A.</span></div>
</div>
<p><strong>Bước A, trên máy nhà.</strong> Khoá này không có passphrase (<code>-N ""</code>) vì đường hầm phải tự mở lại khi không có ai ngồi gõ. Đổi lại, quyền của nó trên VPS phải thật hẹp.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# Chạy trên MÁY NHÀ, bằng đúng user sẽ giữ đường hầm
ssh-keygen -t ed25519 -f "$HOME/.ssh/iac_tunnel" -N "" -C "home-tunnel"
cat "$HOME/.ssh/iac_tunnel.pub"</code></pre>
<p><strong>Bước B, trên VPS</strong>, bằng user có <code>sudo</code>. Đưa nguyên dòng khoá công khai vào trong nháy đơn:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
# Chạy trên VPS: bash tunnel-vps.sh 'ssh-ed25519 AAAA... home-tunnel'
pubkey="$1"
opts='restrict,port-forwarding,permitlisten="127.0.0.1:2222",command="/usr/bin/false"'
sudo adduser --disabled-password --gecos "" tunnel
sudo install -d -m 700 -o tunnel -g tunnel /home/tunnel/.ssh
printf '%s %s&#92;n' "$opts" "$pubkey" | sudo tee /home/tunnel/.ssh/authorized_keys
sudo chown tunnel:tunnel /home/tunnel/.ssh/authorized_keys
sudo chmod 600 /home/tunnel/.ssh/authorized_keys</code></pre>
<p>Dòng <code>authorized_keys</code> mà script ghi ra (khoá rút gọn):</p>
<pre><code class="language-text">restrict,port-forwarding,permitlisten="127.0.0.1:2222",command="/usr/bin/false" ssh-ed25519 AAAA… home-tunnel</code></pre>
<p><code>command="/usr/bin/false"</code> nên giữ cả khi dùng thật: khoá này có xin chạy lệnh gì thì cũng chỉ chạy <code>false</code>. <code>ssh -N</code> không xin chạy lệnh nên đường hầm không bị ảnh hưởng. Dòng này <em>chưa đủ chặt</em>: làm thêm khối <code>Match User tunnel</code> ở mục chạy thật bên dưới.</p>
<p><strong>Bước C, trên máy nhà.</strong> Thay <code>203.0.113.10</code> bằng địa chỉ VPS của bạn. Lần đầu ssh hỏi về vân tay của VPS: đối chiếu rồi mới gõ <code>yes</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ssh -N &#92;
  -i "$HOME/.ssh/iac_tunnel" &#92;
  -o IdentitiesOnly=yes &#92;
  -o ExitOnForwardFailure=yes &#92;
  -o ServerAliveInterval=30 &#92;
  -R 127.0.0.1:2222:localhost:22 &#92;
  tunnel@203.0.113.10</code></pre>
<div class="callout warn"><p><strong>Ba bước A, B, C chưa chạy trong bài với máy thật (script chỉ được kiểm bằng shellcheck; cơ chế đường hầm tương đương đã chạy trên 127.0.0.1 ở ngay dưới) — trên máy bạn, cần thấy:</strong> lệnh đứng yên, không in gì (<code>-N</code> nghĩa là không chạy lệnh nào). Đạt khi: trên VPS, <code>ss -ltn</code> có dòng nghe <code>127.0.0.1:2222</code>. Lệnh gõ tay sẽ chết khi mất mạng; dùng lâu dài thì phải có thứ giữ nó sống, ví dụ một service systemd.</p></div>
<p>Phía laptop, ghi vào <code>~/.ssh/config</code>. Bài dùng một bản riêng tên <code>ssh_config</code> để thử không đụng cấu hình thật:</p>
<pre><code class="language-text"># Cụ thể ở trên, chung ở dưới: với mỗi tuỳ chọn, giá trị gặp TRƯỚC thắng.
Host vps
  HostName 203.0.113.10
  User deploy
  IdentityFile ~/.ssh/iac_lab

Host nha
  HostName 127.0.0.1
  Port 2222
  User cuong
  IdentityFile ~/.ssh/iac_nha
  ProxyJump vps

Host *
  User root
  IdentitiesOnly yes
  ForwardAgent no
  ServerAliveInterval 30</code></pre>
<div class="callout warn"><p>Khi đưa vào cấu hình thật, chỉ chép khối <code>vps</code> và <code>nha</code>. Khối <code>Host *</code> ở đây để minh hoạ thứ tự: chép <code>User root</code> và <code>IdentitiesOnly yes</code> vào đó sẽ đổi cách bạn nối tới mọi máy khác.</p></div>
<p><code>ssh -G</code> in cấu hình ssh <em>sẽ dùng</em> rồi thoát, không nối đi đâu. <code>-F</code> chỉ tệp cấu hình. Đây là lần chạy thật trên máy soạn (đã lọc vài dòng):</p>
<pre><code class="language-bash">ssh -G -F ssh_config nha</code></pre>
<div class="out">$ ssh -G -F ssh_config nha
user cuong
hostname 127.0.0.1
port 2222
identitiesonly yes
identityfile ~/.ssh/iac_nha
forwardagent no
proxyjump vps
$ ssh -G -F ssh_config vps
user deploy
hostname 203.0.113.10
port 22
identitiesonly yes
identityfile ~/.ssh/iac_lab
forwardagent no
$ ssh -G -F ssh_config_sai nha   # khối "Host *" bị dời lên đầu
user root
hostname 127.0.0.1
port 2222
identitiesonly yes
identityfile ~/.ssh/iac_nha
forwardagent no
proxyjump vps</div>
<p>Lần chạy cuối là một tệp đảo thứ tự: khối <code>Host *</code> đứng đầu. Với mỗi tuỳ chọn, ssh lấy giá trị <strong>gặp đầu tiên</strong>, nên <code>User root</code> chung chiếm mất <code>User cuong</code>. Viết khối cụ thể ở trên, <code>Host *</code> ở cuối.</p>

<h3>Chạy thật: ba vai trên một máy, tám lần thử</h3>
<p>Máy soạn không có VPS, nên bài bật hai chương trình máy chủ SSH (<code>sshd</code>) tạm, chỉ nghe <code>127.0.0.1</code>: cổng 20301 đóng vai VPS, 20302 đóng vai máy nhà, đường hầm ngược ở 20303. Khoá sinh tạm rồi xoá. Đây là OpenSSH thật; chỉ có "ba máy" là cùng một máy, không có NAT thật. Lệnh <code>echo</code> trả lời là do từng khoá bị ép chạy đúng lệnh đó.</p>
<div class="out">## 1. Chưa có đường hầm ngược: đi nhờ VPS cũng không tới
$ ssh nha true
stdio forwarding failed
(exit 255)
## (máy nhà vừa mở đường hầm ngược lên VPS)
## 2. Laptop vào thẳng VPS
$ ssh vps true
toi la VPS
(exit 0)
## 3. Laptop vào máy nhà, nhảy qua VPS
$ ssh nha true
toi la may nha
(exit 0)</div>
<p>Bước 1 hỏng: ProxyJump không tự tạo ra đường. Bước 3 thành công sau khi máy nhà mở đường hầm. Khối <code>authorized_keys</code> trên "VPS" của demo giới hạn quyền như sau (rút gọn khoá):</p>
<pre><code class="language-text">restrict,port-forwarding,permitopen="127.0.0.1:20303",command="echo toi la VPS" ssh-ed25519 AAAA… laptop
restrict,port-forwarding,permitlisten="127.0.0.1:20303",command="/usr/bin/false" ssh-ed25519 AAAA… tunnel</code></pre>
<p><code>restrict</code> tắt mọi quyền phụ; <code>port-forwarding</code> bật lại chuyển tiếp cổng, <em>cả hai chiều</em>. <code>permitopen</code> giới hạn đích của chiều đi (<code>-L</code>, <code>-W</code>); <code>permitlisten</code> chỉ giới hạn cổng nghe của chiều ngược (<code>-R</code>). <code>command=</code> chặn việc chạy lệnh tuỳ ý.</p>
<div class="callout danger"><p><strong>Lỗ còn hở ở khoá <code>tunnel</code>.</strong> Dòng của nó không có <code>permitopen</code>. Ai lấy được khoá này không có shell, nhưng vẫn dùng <code>-L</code>, <code>-W</code> hoặc <code>-D</code> để đi <em>từ VPS</em> tới đích bất kỳ, kể cả dịch vụ chỉ nghe <code>localhost</code> trên VPS như cơ sở dữ liệu hay trang quản trị. <code>permitlisten</code> không hề chặn các chiều này.</p></div>
<table><thead><tr><th>Kẻ có khoá <code>tunnel</code> thử</th><th>Chỉ có dòng <code>authorized_keys</code></th><th>Thêm khối <code>Match</code></th></tr></thead><tbody>
<tr><td>Chạy lệnh trên VPS</td><td>Bị chặn</td><td>Bị chặn</td></tr>
<tr><td><code>-R</code> đúng cổng đã cho</td><td>Được (cần cho đường hầm)</td><td>Được</td></tr>
<tr><td><code>-R</code> cổng khác</td><td>Bị chặn</td><td>Bị chặn</td></tr>
<tr><td><code>-L</code>, <code>-W</code>, <code>-D</code> từ VPS đi nơi khác</td><td><strong>Được</strong></td><td>Bị chặn</td></tr>
</tbody></table>
<p>Vá ở phía máy chủ, trong <code>sshd_config</code> của VPS:</p>
<pre><code class="language-text"># Đặt ở CUỐI /etc/ssh/sshd_config trên VPS
Match User tunnel
    AllowTcpForwarding remote
    AllowStreamLocalForwarding no
    PermitListen 127.0.0.1:2222</code></pre>
<p><code>AllowTcpForwarding remote</code> chỉ còn cho chiều <code>-R</code>. <code>PermitListen</code> khoá cổng nghe ngay cả khi ai đó sửa mất <code>permitlisten</code>. <code>AllowStreamLocalForwarding no</code> đóng nốt việc chuyển tiếp tới Unix socket (tệp đóng vai cổng nối trong máy). Khối <code>Match</code> áp cho mọi dòng đứng sau nó, nên đặt ở cuối tệp.</p>
<div class="callout warn"><p><strong>Chưa chạy trong demo của bài (khối này cần quyền root trên VPS) — trên máy bạn:</strong> giữ nguyên phiên SSH đang mở, chạy <code>sudo sshd -t</code> để kiểm cú pháp, rồi <code>sudo systemctl reload ssh</code> (Ubuntu), sau đó khởi động lại đường hầm để phiên mới nhận luật. Đạt khi: đường hầm vẫn mở được; còn từ máy nhà, chạy <code>ssh -i ~/.ssh/iac_tunnel -W 127.0.0.1:22 tunnel@203.0.113.10</code> thì bị từ chối, không hiện dòng chào <code>SSH-2.0-…</code>.</p></div>
<div class="out">## 4. Khoá lạ, không có trong authorized_keys
$ ssh -o IdentityFile=none -i la -p 20301 127.0.0.1 true
USER@127.0.0.1: Permission denied (publickey).
(exit 255)
## 5. Xin VPS chuyển tiếp tới một đích không được phép
$ ssh -W 127.0.0.1:20302 vps
stdio forwarding failed
(exit 255)
## 6. Khoá đưa bằng -i chỉ dùng cho máy đích, không dùng cho máy trung gian
$ ssh -F config_jump -i laptop nha true
USER@127.0.0.1: Permission denied (publickey).
(exit 255)</div>
<div class="out">## Nhật ký trên VPS: vì sao bước 1 và bước 5 hỏng
connect_to 127.0.0.1 port 20303: failed.
Received request from 127.0.0.1 port 63542 to connect to host 127.0.0.1 port 20302, but the request was denied.</div>
<p>Bước 5 và bước 1 cho cùng một câu <code>stdio forwarding failed</code> ở phía laptop, nhưng nhật ký VPS nói rõ khác nhau: một bên là không có gì nghe ở cổng đích, một bên là bị từ chối. Bước 6 là bẫy hay gặp nhất với Ansible.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa khoá bằng <code>-i</code> hoặc <code>ansible_ssh_private_key_file</code> rồi tưởng máy trung gian cũng dùng nó.</strong> Tài liệu <code>ssh</code> ghi: tuỳ chọn trên dòng lệnh áp cho máy đích, không áp cho máy nhảy. Khoá của máy trung gian phải khai trong <code>~/.ssh/config</code> (hoặc nằm sẵn trong ssh-agent). Lỗi <code>Permission denied (publickey)</code> khi đó là của <em>máy trung gian</em>.</p></div>
<p>Trong inventory của bài, máy <code>nha</code> dùng <code>ansible_ssh_common_args: "-o ProxyJump=deploy@203.0.113.10"</code>. Cách này đưa đường đi vào Git cho cả đội thấy. Khi đó mỗi người cần một khối <code>Host 203.0.113.10</code> có <code>IdentityFile</code> của mình. Cách khác: chỉ khai trong <code>~/.ssh/config</code> — gọn, nhưng người mới và CI không tự có.</p>

<h3>Host key đổi: đừng tắt kiểm, hãy xác minh</h3>
<p>Ngoài khoá của <em>bạn</em>, mỗi máy chủ có <strong>host key</strong> (khoá nhận diện của chính máy đó). Với cấu hình mặc định (<code>StrictHostKeyChecking ask</code>), lần đầu ssh hiện vân tay và hỏi; đối chiếu rồi mới gõ <code>yes</code>, khi đó khoá được ghi vào <code>known_hosts</code>. Lần sau nếu khác, ssh chặn. (Demo đặt <code>accept-new</code> để chạy không cần người gõ, nên nó ghi luôn mà không hỏi; đừng coi đó là mặc định.) Bài dựng lại "máy nhà" với host key mới:</p>
<div class="out">## (máy nhà vừa được dựng lại: host key mới)
## 7. Host key đổi
$ ssh nha true
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
SHA256:3lVxYrD6RrRmHxXmvbZpsH9dEnBoAursQCrQf6M0YKQ.
Please contact your system administrator.
Add correct host key in known_hosts to get rid of this message.
Offending ED25519 key in known_hosts:2
Host key for [127.0.0.1]:20303 has changed and you have requested strict checking.
Host key verification failed.
(exit 255)
## 8. Sau khi đã xác minh, xoá dấu cũ bằng ssh-keygen -R rồi nối lại
$ ssh nha true
toi la may nha
(exit 0)</div>
<p>Cảnh báo này có hai nguyên nhân: bạn vừa cài lại máy (bình thường), hoặc có kẻ đứng giữa giả làm máy chủ để nghe lén. Cách đúng: xem vân tay thật bằng đường khác (màn hình console của nhà cung cấp, hoặc <code>multipass exec</code>) với <code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code>, khớp rồi mới xoá dòng cũ.</p>
<p><code>ssh-keygen -R</code> cần đúng <em>tên đã ghi trong</em> <code>known_hosts</code>. Với máy sau đường hầm, tên đó không phải <code>nha</code> mà là địa chỉ kèm cổng, như dòng <code>Host key for [127.0.0.1]:20303 has changed</code> trong output trên (20303 là cổng của demo). Với cấu hình của bài (cổng 2222):</p>
<pre><code class="language-bash">ssh-keygen -R '[127.0.0.1]:2222'
<span class="tok-comment"># nếu đã đặt HostKeyAlias nha thì dùng:</span>
ssh-keygen -R nha</code></pre>
<div class="callout danger"><p><strong>Hai lối tắt kẻ xấu mong bạn dùng.</strong> (1) <code>host_key_checking = False</code>: Ansible sẽ không còn chặn máy giả. (2) <code>ssh -A</code> / <code>ForwardAgent yes</code> để "đi tiếp từ VPS": ai có quyền root trên VPS có thể mượn agent của bạn để đăng nhập nơi khác trong lúc bạn còn nối. ProxyJump không cần chuyển tiếp agent.</p></div>
<p>Máy ở sau đường hầm có địa chỉ <code>127.0.0.1:cổng</code>, dễ lẫn nhau trong <code>known_hosts</code>. Tuỳ chọn <code>HostKeyAlias nha</code> cho ssh ghi nhớ host key theo tên đó.</p>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com hiện chạy trên một VPS, ảnh Docker build ở máy nhà, deploy bằng script chạy tay. Với một máy và một người, <code>ssh vps 'df -h /'</code> là đủ; thêm inventory chưa tiết kiệm được gì. Inventory và ad-hoc bắt đầu đáng khi có từ vài máy phải giữ giống nhau (staging và production, hay VPS cộng máy build), hoặc người thứ hai cần biết "hệ thống gồm những máy nào". Sự cố thật ngày 18/08/2026, deploy chết giữa chừng vì <code>no space left on device</code>, là loại câu hỏi ad-hoc trả lời nhanh trước khi deploy: <code>ansible all -a "df -h /"</code>. Nó chỉ <em>cho biết</em>, không tự dọn và không tự nhắc bạn hỏi.</p></div>
<p>Việc siết SSH trên máy đích (và chuyện "đã ghi tệp" chưa chắc "đã có hiệu lực") để dành cho <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">bài 7.5</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">inventories/staging/</span><span class="lz-v"><code>hosts.yml</code> + <code>group_vars/</code> riêng. Mặc định trong <code>ansible.cfg</code> trỏ vào đây, không trỏ production.</span></div>
<div class="lz-layer"><span class="lz-k">inventories/production/</span><span class="lz-v">Tách hẳn. Muốn chạm phải gõ <code>-i</code> rõ ràng.</span></div>
<div class="lz-layer"><span class="lz-k">bastion</span><span class="lz-v">Máy trong mạng riêng chỉ vào được qua đó; mỗi người một khoá, nghỉ việc thì gỡ khoá.</span></div>
<div class="lz-layer"><span class="lz-k">bí mật</span><span class="lz-v">Không có mật khẩu dạng rõ trong inventory; dùng <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Ansible Vault (bài 8.2)</a>.</span></div>
<div class="lz-layer"><span class="lz-k">nhiều máy cloud</span><span class="lz-v">Máy sinh ra và mất đi liên tục thì dùng <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-6-dynamic-inventory-awx">inventory động (bài 8.6)</a>.</span></div>
</div>
<ul>
<li>Tuần đầu nhận repo của người khác: chạy <code>ansible-inventory --graph</code> và <code>--list-hosts</code> trước mọi lệnh khác. Hai lệnh này không đổi gì trên máy đích.</li>
<li>Thay đổi inventory đi qua pull request như code: thêm một dòng là thêm một máy bị tác động.</li>
<li>Ad-hoc dùng để <em>xem</em>. Sửa bằng ad-hoc là sửa không có hồ sơ, giống sửa tay trên console.</li>
<li>Cách đóng bastion trên AWS (và phương án không cần mở SSH) đã có ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-6-vao-may">Cloud AWS 3.6</a>. Máy Windows nối kiểu khác: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-7-ansible-windows">bài 8.7</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Inventory là gì? <code>ansible all -m ping</code> kiểm tra điều gì?"</strong><br>
Trả lời mẫu: "Inventory là danh sách máy được quản, chia nhóm, kèm biến. Module ping đăng nhập qua SSH và chạy Python trên máy đích rồi trả pong."<br>
Hỏi sâu: "Vì sao ping mạng được mà module ping lỗi?" — vì sai user, khoá, cổng, host key, hoặc thiếu Python.<br>
Lỗi hay gặp: trả lời "nó gửi ICMP".</p>
<p><strong>2. (Fresher → 1 năm) "Một máy thuộc hai nhóm cùng khai một biến. Giá trị nào thắng?"</strong><br>
Trả lời mẫu: "Nếu cùng khai ở một loại nguồn thì nhóm con thắng nhóm cha. Cùng cấp thì xét <code>ansible_group_priority</code>, rồi thứ tự ABC, nhóm sau thắng. Biến của máy thắng biến nhóm."<br>
Hỏi sâu: "Vì sao không nên dựa vào thứ tự ABC?" — đổi tên nhóm là đổi hành vi mà không ai để ý.<br>
Lỗi hay gặp: "nhóm khai sau trong tệp thắng".</p>
<p><strong>3. (1–2 năm) "Máy đích nằm trong mạng riêng, Ansible vào bằng cách nào?"</strong><br>
Trả lời mẫu: "Qua bastion bằng ProxyJump trong ssh config hoặc <code>ansible_ssh_common_args</code>. Khoá riêng ở lại control node."<br>
Hỏi sâu: "Vì sao không dùng agent forwarding?" — root trên bastion mượn được agent.<br>
Lỗi hay gặp: chép khoá riêng lên bastion.</p>
<p><strong>4. (3+ năm) "Làm sao để một lệnh nhắm nhầm production khó xảy ra?"</strong><br>
Trả lời mẫu: "Tách inventory theo môi trường, mặc định không phải production, khoá và quyền khác nhau, xem <code>--list-hosts</code> trong pipeline, chạy production từ CI có người duyệt."<br>
Hỏi sâu: "Vì sao tách khoá quan trọng hơn lời dặn?" — khoá staging không mở được production dù gõ nhầm.<br>
Lỗi hay gặp: chỉ trả lời "cẩn thận hơn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>~/iac-lab/ansible71</code>, tạo lại <code>hosts.yml</code>, <code>group_vars/</code>, <code>host_vars/</code>, <code>inv-sim.mjs</code>; chạy <code>npm install js-yaml@4</code>.</li>
<li><em>Đoán</em> trước, rồi chạy <code>node inv-sim.mjs . match 'web:!canary'</code>.</li>
<li>Tạo <code>host_vars/web1.yml</code> chứa <code>http_port: 9000</code>, chạy <code>node inv-sim.mjs . host web1</code>.</li>
<li>Tạo <code>ssh_config</code>, chạy <code>ssh -G -F ssh_config nha</code>; dời <code>Host *</code> lên đầu và chạy lại.</li>
<li>Nếu có máy ảo ở bài 0.1: điền IP thật, chạy <code>ansible-inventory -i hosts.yml --graph</code> rồi <code>ansible web1 -i hosts.yml -m ansible.builtin.ping</code>. Muốn tập ProxyJump: tạo thêm một máy ảo thứ hai và đi vào nó qua máy thứ nhất bằng <code>ssh -J deploy@IP_MAY_1 deploy@IP_MAY_2</code> (trước đó khai <code>IdentityFile ~/.ssh/iac_lab</code> cho cả hai địa chỉ trong <code>~/.ssh/config</code>, và ở lần nối đầu, đối chiếu vân tay từng máy rồi mới gõ <code>yes</code>).</li>
</ol><p><strong>Đạt khi:</strong> bước 2 và 3 ra đúng như dưới; bước 4 thấy <code>user</code> đổi từ <code>cuong</code> sang <code>root</code>.</p></div>
<p>Output của bước 3 rồi bước 2:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
ansible_user                 = deploy                             &lt;- hosts.yml, group all
ansible_ssh_private_key_file = ~/.ssh/iac_lab                     &lt;- hosts.yml, group all
log_level                    = warn                               &lt;- group_vars/all.yml
http_port                    = 9000                               &lt;- host_vars/web1.yml
replicas                     = 1                                  &lt;- group_vars/labflow.yml
release                      = stable                             &lt;- group_vars/web.yml
ansible_host                 = 192.0.2.11                         &lt;- hosts.yml, host line
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: inventory, patterns, variable precedence
web:!canary            -&gt; web1</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Inventory (danh sách máy)</span><span class="v">Máy nào, nhóm nào, biến gì.</span></div>
<div class="kv"><span class="k">Pattern (mẫu chọn máy)</span><span class="v">Biểu thức chọn máy: hợp, giao, trừ.</span></div>
<div class="kv"><span class="k">Ad-hoc command (lệnh chạy một lần)</span><span class="v">Gọi một module từ dòng lệnh, không viết playbook.</span></div>
<div class="kv"><span class="k">Module (mô-đun)</span><span class="v">Chương trình nhỏ làm một loại việc trên máy đích.</span></div>
<div class="kv"><span class="k">ProxyJump (nhảy qua trung gian)</span><span class="v">Đi vào đích qua một máy khác, khoá riêng ở lại máy bạn.</span></div>
<div class="kv"><span class="k">Reverse tunnel (đường hầm ngược)</span><span class="v">Máy trong nhà gọi ra, mở lối cho bên ngoài đi vào qua máy kia.</span></div>
<div class="kv"><span class="k">Host key (khoá nhận diện máy chủ)</span><span class="v">Thứ giúp bạn biết mình nối đúng máy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Inventory trả lời "chạm vào máy nào, bằng đường nào"; xem <code>--graph</code> và <code>--list-hosts</code> trước khi chạy.</li>
<li><code>group_vars/all</code> thắng biến nhóm viết trong tệp inventory; nhóm con thắng nhóm cha; biến máy thắng biến nhóm.</li>
<li>Nhóm ngang hàng gộp theo ABC, trừ khi đặt <code>ansible_group_priority</code> trong inventory.</li>
<li>Module <code>ping</code> kiểm SSH và Python, không phải mạng; <code>command</code> không qua shell và luôn báo changed khi chạy.</li>
<li>ProxyJump cần máy trung gian tới được đích, và khoá của nó khai riêng trong ssh config.</li>
<li>Host key đổi thì xác minh rồi xoá dòng cũ, đừng tắt kiểm.</li>
</ul>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2 — Playbook, task, module và handler</a> · <a href="/courses/networking-for-developers">Networking for Developers</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Ansible — How to build your inventory</span><span class="lc-sub">INI/YAML, nhóm, biến, thứ tự gộp, các biến ansible_* để kết nối.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/inventory_guide/intro_patterns.html" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Ansible — Patterns</span><span class="lc-sub">Đủ cú pháp chọn máy và --limit.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/command_guide/intro_adhoc.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Ansible — Introduction to ad hoc commands</span><span class="lc-sub">Ví dụ ad-hoc chính thức, become, forks, check mode.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/ssh_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OpenSSH — ssh_config</span><span class="lc-sub">Tra ProxyJump, thứ tự lấy giá trị, StrictHostKeyChecking, HostKeyAlias.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">AWS — Summary of the S3 service disruption (02/2017)</span><span class="lc-sub">Tường trình chính thức của vụ một tham số gõ sai.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Playbooks, tasks, modules and handlers|||7.2 — Playbook, task, module và handler",
      slug: "iac-7-2-playbook",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết playbook dùng apt, user, copy, template, service; hiểu thứ tự thực thi, handler bị mất khi một task lỗi, và xem trước thay đổi bằng --check --diff.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Ansible: playbooks and handlers</span>
<h2>A playbook describes how the machine must be, and a handler runs only when a task really changed it</h2>
<p class="lead">How do you turn the commands you typed by hand on a VPS into a file you can run again, and reload nginx only when its config changed? After this lesson you can write a playbook with <code>apt</code>, <code>user</code>, <code>copy</code>, <code>template</code> and <code>service</code>, predict the execution order, use handlers, and preview changes with <code>--check --diff</code>.</p>
<p>You need: the Ubuntu VM and SSH key from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, the inventory ideas from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">lesson 7.1</a>, and Node 22+. The authoring machine has <strong>no Ansible</strong>. So this lesson has three kinds of content: playbook behaviour is <strong>simulated</strong> in Node (its output starts with a Vietnamese line saying it is a simulation); the YAML reading, inode and shellcheck parts <strong>really ran</strong>; <code>ansible-playbook</code> commands are <strong>for you to type</strong>.</p>

<h3>From a one-off command to a written recipe</h3>
<p>In lesson 7.1 you used ad-hoc commands: ask once, run once, forget. A <strong>playbook</strong> is the recipe written on paper for the housekeeper: which houses, which jobs, in which order. The file is YAML (a format where indentation shows structure), lives in Git, and anyone can read and review it.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Playbook (the whole file)</div><div class="lz-nsub">A list of one or more plays.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Play</div><div class="lz-nsub">Pairs a group of machines (<code>hosts</code>) with the job list for that group.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Task (one job)</div><div class="lz-nsub">A human-readable name, calling exactly one module.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Module (the tool)</div><div class="lz-nsub">A small program that knows how to check, then fix, one kind of thing: package, file, user, service.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Handler (waits to be called)</div><div class="lz-nsub">A special task that runs only when another task reports "I just changed something".</div></div></div>
</div>
<p>The difference from a bash script: a task does not say "run the install command". It says "the nginx package must be <em>present</em>". The module checks first: if it is there, it reports <code>ok</code> and does nothing; if not, it installs and reports <code>changed</code>. Giving the same result however many times you run it is called being <strong>idempotent</strong>; lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a> takes it apart.</p>

<h3>A real playbook: the LabFlow web server</h3>
<p>Goal: a machine with nginx in front of the LabFlow application (port 3000), a dedicated user for the app, and a health check file. In <code>~/iac-lab/ansible72</code> create four files. First, <code>site.yml</code>:</p>
<pre><code class="language-yaml">- name: Configure the LabFlow web server
  hosts: web
  become: true
  vars:
    app_user: labflow
    server_name: labflow.test
    app_port: 3000
  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Create the application user
      ansible.builtin.user:
        name: "{{ app_user }}"
        system: true
        shell: /usr/sbin/nologin
        create_home: false

    - name: Create the web root
      ansible.builtin.file:
        path: /var/www/labflow
        state: directory
        mode: "0755"

    - name: Copy the health file
      ansible.builtin.copy:
        src: files/healthz.txt
        dest: /var/www/labflow/healthz.txt
        mode: "0644"

    - name: Render the nginx site
      ansible.builtin.template:
        src: templates/labflow.conf.j2
        dest: /etc/nginx/sites-available/labflow.conf
        mode: "0644"
      notify: reload web

    - name: Enable the nginx site
      ansible.builtin.file:
        src: /etc/nginx/sites-available/labflow.conf
        dest: /etc/nginx/sites-enabled/labflow.conf
        state: link
      notify: reload web

    - name: Keep nginx running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Check nginx config
      ansible.builtin.command: nginx -t
      changed_when: false
      listen: reload web

    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
      listen: reload web</code></pre>
<p>Second, a <strong>template</strong> (a file with blanks), <code>templates/labflow.conf.j2</code>. Ansible fills the text inside <code>{{ }}</code> with variables before copying it to the target. This template syntax is called Jinja2, covered properly in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">lesson 7.4</a>.</p>
<pre><code class="language-text">server {
    listen 80;
    server_name {{ server_name }};
    root /var/www/labflow;

    location = /healthz.txt { }

    location / {
        proxy_pass http://127.0.0.1:{{ app_port }};
    }
}</code></pre>
<p>Third, <code>files/healthz.txt</code>, containing the single line <code>ok</code>. Fourth, <code>inventory.yml</code>; replace <code>REPLACE_WITH_VM_IP</code> with your VM's IP (with Vagrant, take the user and key path from the inventory file in lesson 0.1):</p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: REPLACE_WITH_VM_IP
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab</code></pre>
<p><code>become: true</code> means: log in as <code>deploy</code>, then <em>borrow root rights</em> with sudo, because installing packages and writing into <code>/etc</code> require them. If sudo on your machine asks for a password, add <code>-K</code>. The name <code>ansible.builtin.apt</code> is the full name: collection <code>ansible.builtin</code>, module <code>apt</code>.</p>
<p>The first error beginners usually hit is a YAML error. This small script reads <code>site.yml</code> itself and then tries three risky lines (needs <code>npm install js-yaml@4</code>; run <code>node yaml-check.mjs site.yml</code>):</p>
<pre><code class="language-javascript">// yaml-check.mjs — read the playbook, then show two YAML traps
import fs from 'node:fs';
import yaml from 'js-yaml';

const [play] = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
console.log('play keys:', Object.keys(play).join(', '));
play.tasks.forEach((t, i) =&gt; {
  const module = Object.keys(t).find((k) =&gt; k.includes('.'));
  console.log(&#96;&#36;{i + 1}. &#36;{t.name.padEnd(32)} &#36;{module}&#36;{t.notify ? &#96;  -&gt; notify: &#36;{t.notify}&#96; : ''}&#96;);
});
play.handlers.forEach((h) =&gt; console.log(&#96;handler: &#36;{h.name.padEnd(20)} listen: &#36;{h.listen}&#96;));

for (const line of ['mode: "0644"', 'mode: 644', 'name: {{ app_user }}']) {
  const [key, value] = Object.entries(yaml.load(line))[0];
  const note = typeof value === 'number' ? &#96; -&gt; as permission bits: 0o&#36;{value.toString(8)}&#96; : '';
  console.log(&#96;&#36;{line.padEnd(22)} =&gt; &#36;{key} is &#36;{typeof value} &#36;{JSON.stringify(value)}&#36;{note}&#96;);
}</code></pre>
<div class="out">play keys: name, hosts, become, vars, tasks, handlers
1. Install nginx                    ansible.builtin.apt
2. Create the application user      ansible.builtin.user
3. Create the web root              ansible.builtin.file
4. Copy the health file             ansible.builtin.copy
5. Render the nginx site            ansible.builtin.template  -&gt; notify: reload web
6. Enable the nginx site            ansible.builtin.file  -&gt; notify: reload web
7. Keep nginx running               ansible.builtin.service
handler: Check nginx config   listen: reload web
handler: Reload nginx         listen: reload web
mode: "0644"           =&gt; mode is string "0644"
mode: 644              =&gt; mode is number 644 -&gt; as permission bits: 0o1204
name: {{ app_user }}   =&gt; name is object {"[object Object]":null}</div>
<p>This output really ran. A file permission written as unquoted <code>644</code> is read as the <em>decimal number</em> 644, which is the octal permission set <code>1204</code>, nothing like what you meant. Always write <code>mode: "0644"</code>. Unquoted <code>{{ app_user }}</code> is read by YAML as a nested object, not text: a value starting with <code>{</code> must be wrapped in quotes. (This is how the js-yaml library reads it; Ansible uses a different parser, and its documentation also requires the quotes.)</p>

<h3>Five modules you will meet every day</h3>
<table><thead><tr><th>Module</th><th>You describe</th><th>Common parameters</th><th>Where people slip</th></tr></thead><tbody>
<tr><td><code>apt</code></td><td>whether a package is present</td><td><code>name</code>, <code>state</code>, <code>update_cache</code>, <code>cache_valid_time</code></td><td><code>state: latest</code> upgrades on its own</td></tr>
<tr><td><code>user</code></td><td>an account on the machine</td><td><code>name</code>, <code>system</code>, <code>shell</code>, <code>groups</code>, <code>append</code></td><td>no <code>append: true</code> loses old groups</td></tr>
<tr><td><code>copy</code></td><td>a file identical to the source</td><td><code>src</code>, <code>dest</code>, <code>owner</code>, <code>mode</code>, <code>backup</code></td><td>unquoted <code>mode</code></td></tr>
<tr><td><code>template</code></td><td>a file built from template + variables</td><td><code>src</code>, <code>dest</code>, <code>mode</code>, <code>validate</code></td><td>inserting the current time reports changed every run</td></tr>
<tr><td><code>service</code></td><td>a service running and enabled at boot</td><td><code>name</code>, <code>state</code>, <code>enabled</code></td><td><code>restarted</code> placed in tasks</td></tr>
</tbody></table>
<p><strong><code>apt</code></strong> is the declarative version of installing packages on Ubuntu/Debian. <code>state: present</code> (the default) means having it is enough. <code>state: latest</code> means it must be the newest, so an ordinary run may upgrade a version on production when you did not mean to. <code>update_cache: true</code> equals <code>apt-get update</code>; <code>cache_valid_time: 3600</code> says: if the package index is younger than 3600 seconds, do not download it again.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-2-goi-phan-mem">Linux &amp; Bash 10.2 — Packages: apt, dnf</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">4.4 — Users, groups and sudo</a>: packages come from repositories, and each service should run as its own low-privilege account. Here only the way of writing changes, from commands to description.</p></div>
<p><strong><code>user</code></strong> in this lesson creates a system account that cannot log in (<code>shell: /usr/sbin/nologin</code>). When you need to add a person to an extra group, write both lines:</p>
<pre><code class="language-yaml">- name: Let deploy use Docker without removing its other groups
  ansible.builtin.user:
    name: deploy
    groups:
      - docker
    append: true</code></pre>
<p>This snippet was not run in the lesson (it needs a machine that already has a <code>docker</code> group). Without <code>append: true</code>, <code>groups</code> means "belong to exactly these groups": the user is removed from <code>sudo</code> and you may lose your way of administering the box. The latest documentation (read on 09/12/2026) also says that from Ansible 2.21, <code>append</code> is required when <code>groups</code> is given. And remember: membership of the <code>docker</code> group is close to having root.</p>
<p><strong><code>copy</code> and <code>template</code></strong> both place a file on the target. <code>copy</code> copies verbatim; <code>template</code> fills variables first. Both compare content and do not write if it is the same. Both have <code>validate</code>: run a checking command on a temporary copy (its path replaces <code>%s</code>) <em>before</em> replacing the real file, for example <code>validate: /usr/sbin/visudo -cf %s</code> for a sudoers file. That command does not go through a shell, so <code>|</code> does not work.</p>
<p><code>validate</code> only helps when the file stands on its own. Ours is just one <code>server</code> block; <code>nginx -t</code> reading it alone would not understand it. So the playbook runs <code>nginx -t</code> (which checks the whole installed config) as a handler placed <em>before</em> the reload handler. The <code>changed_when: false</code> line on that handler says the check only reads, so do not count it as a change (lesson 7.3 explains).</p>
<p><strong><code>service</code></strong> manages a service through the machine's service manager. <code>state: started</code> and <code>enabled: true</code> are descriptions: running now, and started at boot. <code>reloaded</code> and <code>restarted</code> are different: according to the documentation they <em>always</em> act each time they are called. Their place is in handlers. If you just edited a systemd unit file you need <code>daemon_reload</code>, a parameter that exists on <code>ansible.builtin.systemd_service</code> only, not on <code>service</code>.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux &amp; Bash 11.1 — systemd units</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-11-2-nginx-t-chung-minh-gi">Nginx 11.2 — What nginx -t proves</a>: systemd keeps services alive; <code>nginx -t</code> catches some kinds of error before loading, not every kind. The playbook just calls those two in the right order.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>state: restarted</code> directly in tasks "to be safe".</strong> Every playbook run then restarts nginx, even when nothing changed, and the summary never reaches <code>changed=0</code>. Keep <code>started</code> in tasks; to reload on a config change, <code>notify</code> a handler.</p></div>

<h3>Execution order: top to bottom, one job on all machines before the next</h3>
<p>Plays run top to bottom, and so do the tasks inside a play. Before the first task, Ansible by default gathers <em>facts</em> (information about the target). A full play follows this sequence:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Gather facts</span><span class="lz-d">Ask each machine: which OS, which addresses…</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">pre_tasks → handlers</span><span class="lz-d">Preparation, then the handlers it notified.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">roles then tasks → handlers</span><span class="lz-d">Roles (reusable bundles, lesson 8.1) run before tasks; handlers run after both.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">post_tasks → handlers</span><span class="lz-d">Final checks, then their handlers.</span></div>
</div>
<p>With several machines, the default strategy is <code>linear</code>: task 1 runs on <em>all</em> machines of the play, and only then task 2. <strong>Forks</strong> (how many machines are handled in parallel) defaults to 5.</p>
<table><thead><tr><th>Task</th><th>web1</th><th>web2</th><th>What happens</th></tr></thead><tbody>
<tr><td>1. Install nginx</td><td>changed</td><td>changed</td><td>both finish before task 2</td></tr>
<tr><td>2. Write config</td><td>changed</td><td>failed</td><td>web2 is dropped from the rest</td></tr>
<tr><td>3. Keep nginx running</td><td>ok</td><td>(not run)</td><td>web1 continues alone</td></tr>
</tbody></table>
<p>This table is an illustration, not output. The consequence: a playbook failing halfway can leave machines in <em>different states</em>. To change them in batches instead of all at once, a play has the keyword <code>serial</code> (for example <code>serial: 1</code>). Batches alone are not enough, so also say when to stop: <code>max_fail_percentage</code> (stops the play when the share of failed hosts in the batch exceeds the threshold) or <code>any_errors_fatal: true</code> (one failed host stops the whole play after that task finishes on the current batch).</p>
<pre><code class="language-yaml">- name: Roll the change out in batches
  hosts: web
  serial: 2
  max_fail_percentage: 49
  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx</code></pre>
<p>This snippet was not run in the lesson. Each batch has 2 hosts, so 1 failed host is 50%. The threshold must be <em>exceeded</em>, not just equalled: with <code>49</code> the play stops and later batches are not touched; with <code>50</code> the other host of the batch carries on and so does the rollout, which stops only if both hosts fail.</p>
<table><thead><tr><th>Set on the play (<code>serial: 2</code>)</th><th>1 of the 2 hosts in a batch fails</th></tr></thead><tbody>
<tr><td><code>max_fail_percentage: 50</code></td><td>50% does not exceed 50: continue</td></tr>
<tr><td><code>max_fail_percentage: 49</code></td><td>50% exceeds 49: stop the play</td></tr>
<tr><td><code>any_errors_fatal: true</code></td><td>that task finishes on the whole batch, then the play stops</td></tr>
</tbody></table>

<h3>Handlers: only on change, and only once</h3>
<p>Analogy: you fix three things in the kitchen, and each needs the power switched back on. Nobody flips the switch three times; you finish everything and flip it once. The rules from the Ansible documentation:</p>
<ul>
<li>A handler is queued only when a task with <code>notify</code> returns <code>changed</code>.</li>
<li>Notified many times, it still runs once, and by default it runs after the tasks of that section finish.</li>
<li>The order is the order of <em>definition in the <code>handlers</code> section</em>, not the order listed in <code>notify</code>.</li>
<li><code>listen</code> lets several handlers listen to one "topic". Here <code>reload web</code> calls both <code>nginx -t</code> and the reload.</li>
<li>With two handlers of the same name, only the one loaded last can be called. A misspelled name in <code>notify</code> is an error by default.</li>
</ul>
<p>To see these rules, save this simulation as <code>play-sim.mjs</code>. It reads <code>site.yml</code> itself and treats <code>host.json</code> as a "fake server":</p>
<pre><code class="language-javascript">// play-sim.mjs — node play-sim.mjs &lt;playbook.yml&gt; [--fresh] [--check] [--diff] [--force-handlers] [-e key=value]
import fs from 'node:fs';
import yaml from 'js-yaml';

const argv = process.argv.slice(2);
const has = (flag) =&gt; argv.includes(flag);
const extra = Object.fromEntries(argv.flatMap((a, i) =&gt; (a === '-e' ? [argv[i + 1].split('=')] : [])));
const [play] = yaml.load(fs.readFileSync(argv[0], 'utf8'));
const vars = { ...play.vars, ...extra };
const fill = (text) =&gt; String(text).replace(/&#92;{&#92;{ *(&#92;w+) *&#92;}&#92;}/g, (_, key) =&gt; vars[key]);

// The fake server lives in host.json
const empty = { packages: [], users: [], dirs: [], files: {}, links: {}, running: false, enabled: false, loaded: null };
const host = !has('--fresh') &amp;&amp; fs.existsSync('host.json') ? JSON.parse(fs.readFileSync('host.json', 'utf8')) : empty;
const KNOWN_PACKAGES = ['nginx'];
const SITE = '/etc/nginx/sites-available/labflow.conf';

function showDiff(path, before = '', after) {
  const a = before.split('&#92;n');
  const b = after.split('&#92;n');
  console.log(&#96;  --- before: &#36;{path}&#92;n  +++ after: &#36;{path}&#96;);
  for (const line of a) if (line &amp;&amp; !b.includes(line)) console.log(&#96;  -&#36;{line}&#96;);
  for (const line of b) if (line &amp;&amp; !a.includes(line)) console.log(&#96;  +&#36;{line}&#96;);
}
// Each module: compare first, change only when different and not in check mode
function write(path, content) {
  if (host.files[path] === content) return 'ok';
  if (has('--diff')) showDiff(path, host.files[path], content);
  if (!has('--check')) host.files[path] = content;
  return 'changed';
}
function ensure(isDone, apply) {
  if (isDone) return 'ok';
  if (!has('--check')) apply();
  return 'changed';
}
const modules = {
  apt: ({ name }) =&gt; {
    if (!KNOWN_PACKAGES.includes(name)) throw new Error(&#96;no package named &#36;{name}&#96;);
    return ensure(host.packages.includes(name), () =&gt; host.packages.push(name));
  },
  user: ({ name }) =&gt; ensure(host.users.includes(fill(name)), () =&gt; host.users.push(fill(name))),
  file: ({ path, src, dest, state }) =&gt;
    state === 'directory'
      ? ensure(host.dirs.includes(path), () =&gt; host.dirs.push(path))
      : ensure(host.links[dest] === src, () =&gt; { host.links[dest] = src; }),
  copy: ({ src, dest }) =&gt; write(dest, fs.readFileSync(src, 'utf8')),
  template: ({ src, dest }) =&gt; write(dest, fill(fs.readFileSync(src, 'utf8'))),
  service: ({ state, enabled }) =&gt; {
    if (state === 'reloaded' || state === 'restarted') {
      if (!has('--check')) host.loaded = host.files[SITE];
      return 'changed';
    }
    const done = host.running &amp;&amp; (enabled === undefined || host.enabled === enabled);
    return ensure(done, () =&gt; {
      if (!host.running) host.loaded = host.files[SITE] ?? null;
      host.running = true;
      host.enabled = enabled ?? host.enabled;
    });
  },
  command: () =&gt; {
    if (has('--check')) {
      console.log('  note: command not run in check mode');
      return 'ok';
    }
    const text = host.files[SITE] ?? '';
    const count = (c) =&gt; text.split(c).length - 1;
    if (count('{') !== count('}')) throw new Error('nginx -t: unbalanced braces');
    return 'ok';
  },
};

const total = { ok: 0, changed: 0, failed: 0 };
const notified = new Set();
function run(task, label) {
  const key = Object.keys(task).find((k) =&gt; k.startsWith('ansible.builtin.'));
  const name = key.split('.').pop();
  let status;
  try {
    status = modules[name](typeof task[key] === 'string' ? {} : task[key]);
  } catch (error) {
    status = 'failed';
    console.log(&#96;  error: &#36;{error.message}&#96;);
  }
  total[status] += 1;
  console.log(&#96;&#36;{label.padEnd(8)}&#36;{task.name.padEnd(32)}&#36;{name.padEnd(10)}&#36;{status}&#96;);
  if (status === 'changed' &amp;&amp; task.notify) notified.add(task.notify);
  return status !== 'failed';
}

console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling');
let alive = true;
for (const task of play.tasks) {
  alive = run(task, 'TASK');
  if (!alive) break;
}
// Handlers: after all tasks, in the order of the handlers section, each at most once
if (alive || has('--force-handlers') || play.force_handlers) {
  for (const handler of play.handlers) {
    if (notified.has(handler.listen) &amp;&amp; !run(handler, 'HANDLER')) break;
  }
} else if (notified.size &gt; 0) {
  console.log(&#96;notified but NOT run (host failed): &#36;{[...notified].join(', ')}&#96;);
}
console.log(&#96;RECAP   unchanged=&#36;{total.ok} changed=&#36;{total.changed} failed=&#36;{total.failed}&#96;);
const port = (text) =&gt; text?.match(/127&#92;.0&#92;.0&#92;.1:(&#92;d+)/)?.[1] ?? 'none';
console.log(&#96;SERVER  port in the file: &#36;{port(host.files[SITE])} | port nginx is running with: &#36;{port(host.loaded)}&#96;);
if (!has('--check')) fs.writeFileSync('host.json', JSON.stringify(host, null, 2));</code></pre>
<p>The simulation keeps these rules: task order, notify on changed, handlers once in definition order, check mode writes nothing, a failed host stops. It <em>ignores</em>: SSH, fact gathering, file permissions, multiple hosts, <code>pre_tasks</code>/<code>post_tasks</code>, and the fact that on real Ubuntu installing the nginx package usually starts nginx already (so "Keep nginx running" would likely report <code>ok</code> on a real machine). Its fake <code>nginx -t</code> only counts curly braces.</p>
<p>First run on a blank machine:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml --fresh</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       changed
TASK    Create the application user     user      changed
TASK    Create the web root             file      changed
TASK    Copy the health file            copy      changed
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      changed
TASK    Keep nginx running              service   changed
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=1 changed=8 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>
<p>Two tasks notify <code>reload web</code> (writing the config and enabling the site), yet each handler runs once, at the end. Run again at once, changing nothing:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  ok
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
RECAP   unchanged=7 changed=0 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>
<p>No <code>HANDLER</code> line, <code>changed=0</code>: nginx is not touched. Now change the application port with <code>-e</code> (a command-line variable, which beats playbook variables):</p>
<pre><code class="language-bash">node play-sim.mjs site.yml -e app_port=3001 --diff</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
  --- before: /etc/nginx/sites-available/labflow.conf
  +++ after: /etc/nginx/sites-available/labflow.conf
  -        proxy_pass http://127.0.0.1:3000;
  +        proxy_pass http://127.0.0.1:3001;
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=7 changed=2 failed=0
SERVER  port in the file: 3001 | port nginx is running with: 3001</div>
<p>Only the template task changed, so the handlers ran. The <code>SERVER</code> line shows the file and the running process on the same port. Remember that these are <strong>two different things</strong>; below they will drift apart.</p>
<p>When a handler must run <em>in the middle</em> (for example load the config before calling the API), insert a special task:</p>
<pre><code class="language-yaml">- name: Run the notified handlers now
  ansible.builtin.meta: flush_handlers

- name: Check the site answers
  ansible.builtin.uri:
    url: http://127.0.0.1/healthz.txt
    headers:
      Host: "{{ server_name }}"
    status_code: 200</code></pre>
<p>This snippet was not run in the lesson (it needs real Ansible and nginx). <code>flush_handlers</code> runs every handler notified up to that point; the <code>uri</code> module sends an HTTP request and fails if the status is not 200.</p>

<h3>When a task fails: the handler call is lost</h3>
<p>This is where working engineers really get bitten. Create <code>broken.yml</code> by copying <code>site.yml</code> and inserting a task with a mistyped package name <em>before</em> "Keep nginx running":</p>
<pre><code class="language-yaml">    - name: Install a mistyped package
      ansible.builtin.apt:
        name: certbott</code></pre>
<pre><code class="language-bash">node play-sim.mjs broken.yml -e app_port=3002</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
  error: no package named certbott
TASK    Install a mistyped package      apt       failed
notified but NOT run (host failed): reload web
RECAP   unchanged=5 changed=1 failed=1
SERVER  port in the file: 3002 | port nginx is running with: 3001</div>
<p>The file on disk already says port 3002; nginx still runs on 3001. The natural reflex: fix the typo and run again.</p>
<pre><code class="language-bash">node play-sim.mjs site.yml -e app_port=3002</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  ok
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
RECAP   unchanged=7 changed=0 failed=0
SERVER  port in the file: 3002 | port nginx is running with: 3001</div>
<p>All green, <code>changed=0</code>, and nginx is <em>still running the old config</em>. Why: the file is already right, so template reports <code>ok</code>, and nobody calls the handler again. "Written" is not "in effect".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Run 1</span><span class="lz-t">Template changes the file</span><span class="lz-d">The handler is queued.</span></div>
<div class="lz-step"><span class="lz-k">Run 1</span><span class="lz-t">A later task fails</span><span class="lz-d">The host is dropped; the queue is not run.</span></div>
<div class="lz-step"><span class="lz-k">Run 2</span><span class="lz-t">File already matches</span><span class="lz-d">Template says ok, no notify.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Silent mismatch</span><span class="lz-d">The new config takes effect only when someone happens to reload or the machine restarts.</span></div>
</div>
<p>Prevention: run with <code>--force-handlers</code> (or <code>force_handlers: true</code> in the play) so notified handlers still run even if the host fails later:</p>
<pre><code class="language-bash">node play-sim.mjs broken.yml -e app_port=3003 --force-handlers</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
  error: no package named certbott
TASK    Install a mistyped package      apt       failed
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=6 changed=2 failed=1
SERVER  port in the file: 3003 | port nginx is running with: 3003</div>
<p>It is not magic: if the host becomes unreachable the handler still cannot run. If you already drifted, reload once by hand with an ad-hoc command (<code>ansible web -i inventory.yml -b -m ansible.builtin.service -a "name=nginx state=reloaded"</code>), after <code>nginx -t</code> passes.</p>
<p>Second case: the config itself is wrong. Here we deliberately push an extra <code>}</code> into the port variable:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml -e "app_port=3004 }"</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
  error: nginx -t: unbalanced braces
HANDLER Check nginx config              command   failed
RECAP   unchanged=6 changed=1 failed=1
SERVER  port in the file: 3004 | port nginx is running with: 3003</div>
<p>The check handler comes first, so reload does not run: nginx keeps serving with the old good config. But the broken file stays on disk; the next time nginx restarts (a reboot, say) it may fail to come up. When the check handler fails, <strong>fix and rerun immediately</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the rerun is green, so you believe it is done.</strong> After a failed run, check whether any task with <code>notify</code> had <code>changed</code> in that run. If so, the handler was skipped and the rerun will not make up for it. Verify the service itself (call the port, read the version), not only the summary.</p></div>

<h3>--check and --diff: look before you knock down a wall</h3>
<p><strong>Check mode</strong> (<code>--check</code> or <code>-C</code>) is a rehearsal: supporting modules say what they <em>would</em> change without changing it. <strong>Diff mode</strong> (<code>--diff</code> or <code>-D</code>) prints the before and after differences of files. Together they are like a cost estimate before renovating. Reset the fake server first, then rehearse:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml --fresh
node play-sim.mjs site.yml -e app_port=3001 --check --diff</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
  --- before: /etc/nginx/sites-available/labflow.conf
  +++ after: /etc/nginx/sites-available/labflow.conf
  -        proxy_pass http://127.0.0.1:3000;
  +        proxy_pass http://127.0.0.1:3001;
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
  note: command not run in check mode
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=7 changed=2 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>
<p>The fake server is on port 3000: the diff shows the single line that would change, and the <code>SERVER</code> line shows the machine was not touched. <code>nginx -t</code> was <em>not run</em> although its line says <code>ok</code>: the <code>command</code> module cannot know what an arbitrary command would do. According to the documentation, without <code>creates</code> or <code>removes</code> it returns <code>changed=False</code> in check mode (real Ansible may display it differently from the simulation, for example as skipped).</p>
<p>Check mode has limits, and the documentation openly calls it a simulation:</p>
<ul>
<li>A module without check mode support does nothing <em>and reports nothing</em>.</li>
<li>Tasks depending on the result of an earlier task (<code>register</code>: saves the result of a task in a variable for later tasks to use) may produce no output.</li>
<li>On a blank machine, a later job needs something an earlier job <em>did not really create</em>. For example the nginx service task may fail because nginx is not installed.</li>
<li><code>--check</code> does not run <code>nginx -t</code>, so it does not prove the config is valid.</li>
</ul>
<p>An example of <code>register</code> (not run in this lesson): the first task stores its result in the variable <code>nginx_version</code>, and the next one reads it. <code>nginx -v</code> prints to standard error, so we read <code>stderr</code>.</p>
<pre><code class="language-yaml">- name: Read the nginx version
  ansible.builtin.command: nginx -v
  register: nginx_version
  changed_when: false

- name: Show what was saved
  ansible.builtin.debug:
    var: nginx_version.stderr</code></pre>
<p>Under <code>--check</code> the <code>command</code> task above does not really run the command, so the variable holds no version number and the next task has nothing correct to show.</p>
<pre><code class="language-bash">node play-sim.mjs site.yml --fresh --check</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       changed
TASK    Create the application user     user      changed
TASK    Create the web root             file      changed
TASK    Copy the health file            copy      changed
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      changed
TASK    Keep nginx running              service   changed
  note: command not run in check mode
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=1 changed=8 failed=0
SERVER  port in the file: none | port nginx is running with: none</div>
<p>The simulation reports "would change" everywhere with no error; <strong>real Ansible may stop halfway</strong> in exactly this case, because the simulation does not check whether the service exists. Check mode is most trustworthy on a machine that is already built.</p>
<p>To let a read-only task really run during a check, set <code>check_mode: false</code> on it. The variable <code>ansible_check_mode</code> tells you whether you are rehearsing.</p>
<p><strong>The attacker's view:</strong> <code>--diff</code> prints file contents. A template holding a password, run in CI, puts the password in the log, and anyone who can read the log has it. Defence: set <code>diff: false</code> and <code>no_log: true</code> on tasks with secrets (note: <code>no_log</code> does not hide debug output), and encrypt secrets with <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Ansible Vault (lesson 8.2)</a>. Second point: a playbook runs as root, so whoever can change the repository and get it merged can run root commands on every machine. Protect the main branch as you protect the root password.</p>

<h3>Run it on your own VM</h3>
<p>A good order: check syntax, see which machines and which jobs, and only then apply. Run one line at a time and read the result before the next:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ansible-playbook -i inventory.yml site.yml --syntax-check
ansible-playbook -i inventory.yml site.yml --list-hosts --list-tasks
ansible-playbook -i inventory.yml site.yml --check --diff
ansible-playbook -i inventory.yml site.yml --diff
ansible-playbook -i inventory.yml site.yml
ansible-playbook -i inventory.yml site.yml -e app_port=3001 --check --diff
ansible-playbook -i inventory.yml site.yml -e app_port=3001 --diff</code></pre>
<div class="out">shellcheck run.sh: exit code 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible; the script was only checked with shellcheck) — on your machine you should see:</strong> <code>--syntax-check</code> reports no error; <code>--list-tasks</code> lists the seven tasks in file order; the first <code>--check --diff</code> on a blank machine may fail at the service task (explained above); the first real apply shows many <code>changed</code>; the run right after must show <code>changed=0</code>; the two port-change commands change only the template task and run the handlers. <strong>Done when:</strong> the <code>PLAY RECAP</code> of the rerun shows <code>changed=0 failed=0</code>, and <code>curl -H 'Host: labflow.test' http://YOUR_VM_IP/healthz.txt</code> returns <code>ok</code>.</p></div>
<p><code>curl -i -H 'Host: labflow.test' http://YOUR_VM_IP/</code> returns 502 because there is no application on port 3000 yet (after the last two port-change commands the config points to port 3001, where nothing listens either); that is correct. Opening the bare IP in a browser still shows the default nginx page, because that request does not match <code>server_name</code> and lands in Ubuntu's <code>default</code> site (<code>listen 80 default_server</code>), which this playbook does not remove.</p>
<table><thead><tr><th>Request</th><th><code>server</code> block that takes it</th><th>Result</th></tr></thead><tbody>
<tr><td><code>/</code> with <code>Host: labflow.test</code></td><td><code>labflow.conf</code></td><td>502</td></tr>
<tr><td><code>/</code> opened by bare IP</td><td><code>default</code></td><td>default nginx page</td></tr>
</tbody></table>
<p>Two useful debugging options: <code>--step</code> asks for confirmation before each task, and <code>--start-at-task "Render the nginx site"</code> starts from a given task.</p>

<h3>Config outside the Docker image: this website's own lesson</h3>
<p>The <code>deploy-nha.sh</code> script of cuongthai.com once <em>never deployed nginx changes</em>: the config file was bind-mounted (attached from the host disk into the container), so it sat outside the image. A playbook fixes exactly this kind of bug: the nginx file is a task, and when it changes the handler runs. But there is one more trap, also met for real: writing <code>nginx.conf</code> with <code>mv</code> changes the <strong>inode</strong> (the file's real identity number on disk). This script really ran; it uses a hard link (a second name for the same inode) to play "someone still holding the old file". Run <code>node inode.mjs</code>:</p>
<pre><code class="language-javascript">// inode.mjs — write in place vs write a new file then rename over the old one
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inode-'));
const conf = path.join(dir, 'nginx.conf');
const held = path.join(dir, 'held-by-reader');
const show = (step) =&gt; {
  const same = fs.statSync(conf).ino === fs.statSync(held).ino;
  console.log(&#96;&#36;{step.padEnd(22)} path=&#36;{fs.readFileSync(conf, 'utf8').padEnd(3)} reader=&#36;{fs.readFileSync(held, 'utf8').padEnd(3)} same inode: &#36;{same}&#96;);
};
try {
  fs.writeFileSync(conf, 'v1');
  fs.linkSync(conf, held); // a second name for the SAME inode: the reader keeps this one
  show('start');
  fs.writeFileSync(conf, 'v2');
  show('write in place');
  fs.writeFileSync(&#96;&#36;{conf}.tmp&#96;, 'v3');
  fs.renameSync(&#96;&#36;{conf}.tmp&#96;, conf);
  show('new file + rename');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<div class="out">start                  path=v1  reader=v1  same inode: true
write in place         path=v2  reader=v2  same inode: true
new file + rename      path=v3  reader=v2  same inode: false</div>
<p>Overwrite in place and the reader sees the new version. Write a new file and rename it over the old one, and the path points to a new inode while whoever holds the old inode still reads the old version. Bind-mounting <em>a single file</em> into a container also sticks to the inode. According to the documentation, <code>copy</code> and <code>template</code> write with atomic operations by default (nobody sees a half-written file), and it names Docker-mounted files as a case to watch. Atomic replacement is usually done by creating a new file and renaming it, so a reload inside the container may load the old version again. The tidiest fix: mount the whole config <em>directory</em> instead of one file, or have the handler recreate the container. (The hard link only illustrates inodes; it is not a real bind mount.)</p>
<div class="note-ct"><p><strong>For cuongthai.com today:</strong> one VPS, Docker Compose, deployment by a script run by hand. The application should still travel as a Docker image; Ansible is not needed to swap containers. A playbook is worth it for what lives <em>outside the image</em>: host packages, users, nginx and SSH config, directories, the disk cleanup schedule. Its value becomes clear when you have to rebuild the machine, get a second one, or someone else operates it with you. If the machine has one config file you edit once a year, a short script plus notes is still enough. And a playbook does not know what you <em>did not declare</em>: deleting a task does not delete what it created (to remove something, declare <code>state: absent</code>).</p></div>

<h3>How companies do it</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pull request</span><span class="lz-v">Every playbook change is reviewed; attach the <code>--check --diff</code> result from staging (with secrets hidden).</span></div>
<div class="lz-layer"><span class="lz-k">CI static checks</span><span class="lz-v"><code>--syntax-check</code> and <code>ansible-lint</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">lesson 8.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Staging first</span><span class="lz-v">Run twice; anything still <code>changed</code> the second time needs an explanation.</span></div>
<div class="lz-layer"><span class="lz-k">Production</span><span class="lz-v">Run from CI or a control server, with approval; roll in batches with <code>serial</code>; no hand edits on machines.</span></div>
</div>
<p>In your first week on an outsourcing project you will often inherit someone else's repository. Read in this order: inventory, <code>hosts:</code> of each play, the <code>handlers</code> section, and only then the tasks. Run <code>--list-hosts</code> and <code>--list-tasks</code> before anything that changes a machine.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What is a handler and how does it differ from a normal task?"</strong><br>
Sample answer: "A task that runs only when another task notifies it, and that task must be changed. Notified many times it still runs once, after the tasks finish."<br>
Follow-up: "Why not restart directly in tasks?" — every run would interrupt the service even with no change.<br>
Common mistake: saying the handler runs right after the task that calls it.</p>
<p><strong>2. (Fresher → 1 year) "If <code>--check</code> is green, will the real run surely be green?"</strong><br>
Sample answer: "No. Check mode is a simulation; some modules do not support it, tasks depending on earlier results may be skipped, and with a service not yet installed the result does not reflect reality."<br>
Follow-up: "Then why use it?" — to see in advance which machines and files would change, especially with <code>--diff</code>.<br>
Common mistake: treating it as identical to <code>terraform plan</code>; Ansible has no state, and no saved plan file that applies exactly what you reviewed.</p>
<p><strong>3. (1–2 years) "A playbook failed halfway, the rerun succeeded, yet the service still uses the old config. Why?"</strong><br>
Sample answer: "In run one the file changed and the handler was queued, but the host failed so the handler never ran. In run two the file was already right, so no notify. Fix with one reload; prevent with <code>--force-handlers</code> or <code>flush_handlers</code> in the right place."<br>
Follow-up: "How would you detect it automatically?" — check service behaviour after the run, for example a <code>uri</code> task reading the version.<br>
Common mistake: blaming a cache.</p>
<p><strong>4. (3+ years) "Change the nginx config on ten machines without interruption: how?"</strong><br>
Sample answer: "Use <code>serial</code> for batches, drain the machine from the load balancer, write the config, <code>flush_handlers</code> so <code>nginx -t</code> and the reload run now, health check, then put it back; set the stop threshold with <code>max_fail_percentage</code>, or <code>any_errors_fatal: true</code> if a single failed host must stop everything."<br>
Note: draining and putting back are tasks run on another machine on behalf of this one (<code>delegate_to</code>), for example on the one that manages the load balancer; this lesson does not teach it.<br>
Follow-up: "Why flush before the health check?" — otherwise you are testing the old config.<br>
Common mistake: only answering "increase forks".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>~/iac-lab/ansible72</code>, create <code>site.yml</code>, <code>templates/labflow.conf.j2</code>, <code>files/healthz.txt</code> and <code>play-sim.mjs</code>; run <code>npm install js-yaml@4</code>.</li>
<li>Run <code>node play-sim.mjs site.yml --fresh</code>, then run again without <code>--fresh</code>.</li>
<li>Change <code>files/healthz.txt</code> to <code>ok v2</code>. <em>Predict</em> whether a handler will run, then run.</li>
<li>Create <code>broken.yml</code>, reproduce the lost handler with <code>-e app_port=3002</code>, then rerun <code>site.yml</code> with the same value and read the <code>SERVER</code> line.</li>
<li>If you have the VM: put its IP into <code>inventory.yml</code> and run the commands of <code>run.sh</code> one by one.</li>
</ol><p><strong>Done when:</strong> step 3 prints what is shown below (one changed, no handler, because the <code>copy</code> task has no <code>notify</code>); step 4 shows two different ports on the <code>SERVER</code> line although <code>failed=0</code>.</p></div>
<p>Output of step 3:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      changed
TASK    Render the nginx site           template  ok
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
RECAP   unchanged=6 changed=1 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Playbook</span><span class="v">A YAML file made of plays.</span></div>
<div class="kv"><span class="k">Play</span><span class="v">A group of machines plus the job list for it.</span></div>
<div class="kv"><span class="k">Task</span><span class="v">One named module call.</span></div>
<div class="kv"><span class="k">Handler</span><span class="v">Runs when notified by a task that changed.</span></div>
<div class="kv"><span class="k">Template</span><span class="v">A file with blanks filled by variables.</span></div>
<div class="kv"><span class="k">Check mode</span><span class="v">Reports what would change without changing it.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Already in the wanted state means doing nothing.</span></div>
<div class="kv"><span class="k">Inode</span><span class="v">What really represents a file on disk, as opposed to its path.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A task describes the wanted state; the module compares before changing.</li>
<li>Tasks run top to bottom, finishing on all machines before the next; a failed host is dropped.</li>
<li>A handler runs when the notifying task changed, once, in <code>handlers</code> definition order.</li>
<li>If a host fails after notifying, the handler is dropped and a rerun does not make up for it.</li>
<li><code>--check --diff</code> is an estimate, not a guarantee; watch for secrets in the diff.</li>
<li>Replacing a file by rename changes the inode; mount the whole directory when config goes into a container.</li>
</ul>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 — Idempotency</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 — A first real playbook</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Ansible — Handlers</span><span class="lc-sub">Run order, listen, flush_handlers, duplicate names.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Ansible — Check mode and diff mode</span><span class="lc-sub">Limits of the rehearsal, check_mode and diff: false.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_error_handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Ansible — Error handling</span><span class="lc-sub">Handlers on failed hosts, force_handlers, aborting a rollout.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/template_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Ansible — template module</span><span class="lc-sub">validate, mode, unsafe_writes.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/user_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">Ansible — user module</span><span class="lc-sub">Read groups and append carefully before use.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Ansible: playbook và handler</span>
<h2>Playbook mô tả máy phải ra sao, handler chỉ chạy khi một việc thật sự làm máy thay đổi</h2>
<p class="lead">Làm sao biến chuỗi lệnh gõ tay trên VPS thành một tệp chạy lại được, và chỉ nạp lại nginx khi cấu hình đổi? Học xong bài này bạn viết được playbook dùng <code>apt</code>, <code>user</code>, <code>copy</code>, <code>template</code>, <code>service</code>, đoán đúng thứ tự thực thi, dùng handler, và xem trước thay đổi bằng <code>--check --diff</code>.</p>
<p>Cần có: máy ảo Ubuntu và khoá SSH ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, inventory ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">bài 7.1</a>, Node 22+. Máy soạn bài <strong>không có Ansible</strong>. Vì vậy bài tách ba loại nội dung: hành vi của playbook được <strong>mô phỏng</strong> bằng Node (output mở đầu bằng chữ MÔ PHỎNG); phần đọc YAML, inode và shellcheck <strong>chạy thật</strong>; lệnh <code>ansible-playbook</code> là lệnh <strong>cho bạn gõ</strong>.</p>

<h3>Từ lệnh gõ một lần đến tờ công thức</h3>
<p>Ở bài 7.1 bạn dùng lệnh ad-hoc: hỏi một câu, chạy một lần, rồi quên. <strong>Playbook</strong> (kịch bản) là tờ công thức ghi ra giấy cho người quản gia: nhà nào, làm những việc gì, theo thứ tự nào. Tệp viết bằng YAML (kiểu tệp phân cấp bằng thụt lề), nằm trong Git, ai cũng đọc và review được.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Playbook (cả tệp)</div><div class="lz-nsub">Một danh sách gồm một hoặc nhiều play.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Play (một màn)</div><div class="lz-nsub">Ghép một nhóm máy (<code>hosts</code>) với danh sách việc của nhóm đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Task (một việc)</div><div class="lz-nsub">Một tên người đọc hiểu, gọi đúng một module.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Module (dụng cụ)</div><div class="lz-nsub">Mẩu chương trình biết kiểm tra rồi sửa một loại thứ: gói, tệp, người dùng, dịch vụ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Handler (việc chờ được gọi)</div><div class="lz-nsub">Task đặc biệt, chỉ chạy khi có task khác báo "tôi vừa đổi".</div></div></div>
</div>
<p>Điểm khác với script bash: task không nói "hãy chạy lệnh cài". Nó nói "gói nginx phải <em>có mặt</em>". Module tự kiểm: đã có thì báo <code>ok</code> và không làm gì, chưa có thì cài và báo <code>changed</code>. Tính chất chạy nhiều lần vẫn ra một kết quả gọi là <strong>idempotent</strong>; bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a> sẽ mổ xẻ nó.</p>

<h3>Một playbook thật: máy web cho LabFlow</h3>
<p>Mục tiêu: một máy có nginx đứng trước ứng dụng LabFlow (cổng 3000), có người dùng riêng cho ứng dụng và một tệp kiểm sức khoẻ. Trong thư mục <code>~/iac-lab/ansible72</code> tạo bốn tệp. Tệp thứ nhất, <code>site.yml</code>:</p>
<pre><code class="language-yaml">- name: Configure the LabFlow web server
  hosts: web
  become: true
  vars:
    app_user: labflow
    server_name: labflow.test
    app_port: 3000
  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Create the application user
      ansible.builtin.user:
        name: "{{ app_user }}"
        system: true
        shell: /usr/sbin/nologin
        create_home: false

    - name: Create the web root
      ansible.builtin.file:
        path: /var/www/labflow
        state: directory
        mode: "0755"

    - name: Copy the health file
      ansible.builtin.copy:
        src: files/healthz.txt
        dest: /var/www/labflow/healthz.txt
        mode: "0644"

    - name: Render the nginx site
      ansible.builtin.template:
        src: templates/labflow.conf.j2
        dest: /etc/nginx/sites-available/labflow.conf
        mode: "0644"
      notify: reload web

    - name: Enable the nginx site
      ansible.builtin.file:
        src: /etc/nginx/sites-available/labflow.conf
        dest: /etc/nginx/sites-enabled/labflow.conf
        state: link
      notify: reload web

    - name: Keep nginx running
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

  handlers:
    - name: Check nginx config
      ansible.builtin.command: nginx -t
      changed_when: false
      listen: reload web

    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
      listen: reload web</code></pre>
<p>Tệp thứ hai là <strong>template</strong> (khuôn có chỗ trống) <code>templates/labflow.conf.j2</code>. Chữ trong <code>{{ }}</code> được Ansible điền bằng biến trước khi chép sang máy đích. Cú pháp khuôn này tên là Jinja2, học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">bài 7.4</a>.</p>
<pre><code class="language-text">server {
    listen 80;
    server_name {{ server_name }};
    root /var/www/labflow;

    location = /healthz.txt { }

    location / {
        proxy_pass http://127.0.0.1:{{ app_port }};
    }
}</code></pre>
<p>Tệp thứ ba là <code>files/healthz.txt</code>, chỉ có một dòng <code>ok</code>. Tệp thứ tư là <code>inventory.yml</code>; thay <code>REPLACE_WITH_VM_IP</code> bằng IP máy ảo của bạn (dùng Vagrant thì lấy user và đường dẫn khoá như tệp inventory ở bài 0.1):</p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: REPLACE_WITH_VM_IP
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab</code></pre>
<p><code>become: true</code> nghĩa là đăng nhập bằng <code>deploy</code> rồi <em>mượn quyền root</em> bằng sudo, vì cài gói và ghi vào <code>/etc</code> cần quyền đó. Nếu sudo trên máy bạn đòi mật khẩu, thêm <code>-K</code> khi chạy. Tên <code>ansible.builtin.apt</code> là tên đầy đủ: bộ sưu tập <code>ansible.builtin</code>, module <code>apt</code>.</p>
<p>Lỗi đầu tiên người mới hay gặp là lỗi YAML. Script nhỏ sau đọc chính <code>site.yml</code>, rồi thử ba dòng dễ sai (cần <code>npm install js-yaml@4</code>; chạy <code>node yaml-check.mjs site.yml</code>):</p>
<pre><code class="language-javascript">// yaml-check.mjs — đọc playbook, rồi cho xem hai bẫy YAML
import fs from 'node:fs';
import yaml from 'js-yaml';

const [play] = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
console.log('play keys:', Object.keys(play).join(', '));
play.tasks.forEach((t, i) =&gt; {
  const module = Object.keys(t).find((k) =&gt; k.includes('.'));
  console.log(&#96;&#36;{i + 1}. &#36;{t.name.padEnd(32)} &#36;{module}&#36;{t.notify ? &#96;  -&gt; notify: &#36;{t.notify}&#96; : ''}&#96;);
});
play.handlers.forEach((h) =&gt; console.log(&#96;handler: &#36;{h.name.padEnd(20)} listen: &#36;{h.listen}&#96;));

for (const line of ['mode: "0644"', 'mode: 644', 'name: {{ app_user }}']) {
  const [key, value] = Object.entries(yaml.load(line))[0];
  const note = typeof value === 'number' ? &#96; -&gt; as permission bits: 0o&#36;{value.toString(8)}&#96; : '';
  console.log(&#96;&#36;{line.padEnd(22)} =&gt; &#36;{key} is &#36;{typeof value} &#36;{JSON.stringify(value)}&#36;{note}&#96;);
}</code></pre>
<div class="out">play keys: name, hosts, become, vars, tasks, handlers
1. Install nginx                    ansible.builtin.apt
2. Create the application user      ansible.builtin.user
3. Create the web root              ansible.builtin.file
4. Copy the health file             ansible.builtin.copy
5. Render the nginx site            ansible.builtin.template  -&gt; notify: reload web
6. Enable the nginx site            ansible.builtin.file  -&gt; notify: reload web
7. Keep nginx running               ansible.builtin.service
handler: Check nginx config   listen: reload web
handler: Reload nginx         listen: reload web
mode: "0644"           =&gt; mode is string "0644"
mode: 644              =&gt; mode is number 644 -&gt; as permission bits: 0o1204
name: {{ app_user }}   =&gt; name is object {"[object Object]":null}</div>
<p>Đây là output chạy thật. Quyền tệp viết <code>644</code> không nháy bị đọc thành <em>số thập phân</em> 644, tức bộ quyền <code>1204</code> trong hệ bát phân, hoàn toàn khác ý bạn. Luôn viết <code>mode: "0644"</code>. Còn <code>{{ app_user }}</code> không nháy bị YAML hiểu là một đối tượng lồng nhau chứ không phải chữ: giá trị bắt đầu bằng <code>{{</code> thì phải bọc nháy kép. (Đây là cách thư viện js-yaml đọc; Ansible dùng bộ đọc khác, nhưng tài liệu của nó cũng yêu cầu bọc nháy.)</p>

<h3>Năm module bạn sẽ gặp mỗi ngày</h3>
<table><thead><tr><th>Module</th><th>Bạn mô tả</th><th>Tham số hay dùng</th><th>Chỗ dễ sai</th></tr></thead><tbody>
<tr><td><code>apt</code></td><td>gói phải có hay không</td><td><code>name</code>, <code>state</code>, <code>update_cache</code>, <code>cache_valid_time</code></td><td><code>state: latest</code> tự nâng cấp khi chạy</td></tr>
<tr><td><code>user</code></td><td>tài khoản trên máy</td><td><code>name</code>, <code>system</code>, <code>shell</code>, <code>groups</code>, <code>append</code></td><td>thiếu <code>append: true</code> là mất nhóm cũ</td></tr>
<tr><td><code>copy</code></td><td>tệp giống hệt tệp nguồn</td><td><code>src</code>, <code>dest</code>, <code>owner</code>, <code>mode</code>, <code>backup</code></td><td><code>mode</code> không bọc nháy</td></tr>
<tr><td><code>template</code></td><td>tệp sinh từ khuôn + biến</td><td><code>src</code>, <code>dest</code>, <code>mode</code>, <code>validate</code></td><td>chèn giờ hiện tại làm lần nào cũng changed</td></tr>
<tr><td><code>service</code></td><td>dịch vụ đang chạy, bật cùng máy</td><td><code>name</code>, <code>state</code>, <code>enabled</code></td><td><code>restarted</code> đặt trong tasks</td></tr>
</tbody></table>
<p><strong><code>apt</code></strong> là bản "khai báo" của lệnh cài gói trên Ubuntu/Debian. <code>state: present</code> (mặc định) nghĩa là có là được. <code>state: latest</code> nghĩa là phải mới nhất, nên một lần chạy bình thường có thể nâng phiên bản trên production mà bạn không định. <code>update_cache: true</code> tương đương <code>apt-get update</code>; <code>cache_valid_time: 3600</code> bảo: danh mục gói còn mới trong 3600 giây thì khỏi tải lại.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-2-goi-phan-mem">Linux &amp; Bash 10.2 — Gói phần mềm: apt, dnf</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">4.4 — Người dùng, nhóm và sudo</a>: gói đến từ kho phần mềm, mỗi dịch vụ nên chạy bằng tài khoản ít quyền riêng. Ở đây ta chỉ đổi cách viết, từ lệnh sang mô tả.</p></div>
<p><strong><code>user</code></strong> trong bài tạo tài khoản hệ thống không đăng nhập được (<code>shell: /usr/sbin/nologin</code>). Khi cần cho một người vào thêm nhóm, hãy viết cả hai dòng:</p>
<pre><code class="language-yaml">- name: Let deploy use Docker without removing its other groups
  ansible.builtin.user:
    name: deploy
    groups:
      - docker
    append: true</code></pre>
<p>Đoạn này không chạy trong bài (cần máy đã có nhóm <code>docker</code>). Không có <code>append: true</code>, <code>groups</code> nghĩa là "chỉ được thuộc đúng các nhóm này": người dùng bị gỡ khỏi nhóm <code>sudo</code> và bạn có thể mất đường quản trị. Tài liệu bản mới nhất (đọc ngày 09/12/2026) còn ghi từ Ansible 2.21, đã khai <code>groups</code> thì phải khai <code>append</code>. Và nhớ: vào được nhóm <code>docker</code> gần như có quyền root.</p>
<p><strong><code>copy</code> và <code>template</code></strong> đều đặt tệp lên máy đích. <code>copy</code> chép nguyên văn; <code>template</code> điền biến trước. Cả hai so nội dung, giống nhau thì không ghi. Cả hai có <code>validate</code>: chạy một lệnh kiểm trên bản tạm (đường dẫn thay vào <code>%s</code>) <em>trước khi</em> thay tệp thật, ví dụ <code>validate: /usr/sbin/visudo -cf %s</code> cho tệp sudoers. Lệnh đó không đi qua shell nên không dùng được <code>|</code>.</p>
<p><code>validate</code> chỉ dùng được khi tệp tự đứng một mình. Tệp của ta chỉ là một khối <code>server</code>; <code>nginx -t</code> đọc riêng nó sẽ không hiểu. Vì vậy playbook đặt <code>nginx -t</code> (kiểm toàn bộ cấu hình đang cài) làm handler đứng <em>trước</em> handler reload. Dòng <code>changed_when: false</code> ở handler đó nói rằng lệnh kiểm chỉ đọc, đừng tính là một thay đổi (bài 7.3 giải thích kỹ).</p>
<p><strong><code>service</code></strong> quản dịch vụ qua trình quản lý dịch vụ của máy. <code>state: started</code> và <code>enabled: true</code> là mô tả: đang chạy, và tự chạy khi máy khởi động. <code>reloaded</code> và <code>restarted</code> thì khác: theo tài liệu, chúng <em>luôn</em> hành động mỗi lần được gọi. Chỗ của chúng là trong handler. Vừa sửa tệp unit của systemd thì cần <code>daemon_reload</code>, tham số này chỉ có ở <code>ansible.builtin.systemd_service</code>, không có ở <code>service</code>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Linux &amp; Bash 11.1 — Unit của systemd</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-11-2-nginx-t-chung-minh-gi">Nginx 11.2 — nginx -t chứng minh được gì</a>: systemd giữ dịch vụ sống; <code>nginx -t</code> bắt một số loại lỗi trước khi nạp, không phải mọi loại. Playbook chỉ gọi đúng hai thứ đó theo đúng thứ tự.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>state: restarted</code> ngay trong tasks "cho chắc".</strong> Mỗi lần chạy playbook là một lần nginx bị khởi động lại, kể cả khi không có gì đổi, và bảng tổng kết không bao giờ về <code>changed=0</code>. Trong tasks để <code>started</code>; muốn nạp lại khi đổi cấu hình thì <code>notify</code> một handler.</p></div>

<h3>Thứ tự thực thi: từ trên xuống, xong một việc trên mọi máy mới sang việc sau</h3>
<p>Play chạy từ trên xuống, task trong play cũng từ trên xuống. Trước task đầu tiên, Ansible mặc định chạy một bước thu thập <em>fact</em> (thông tin về máy đích). Một play đầy đủ đi theo trình tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Thu thập fact</span><span class="lz-d">Hỏi mỗi máy: hệ điều hành gì, địa chỉ gì…</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">pre_tasks → handler</span><span class="lz-d">Việc chuẩn bị, rồi chạy handler vừa được gọi.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">roles rồi tasks → handler</span><span class="lz-d">Role (gói việc dùng lại, bài 8.1) chạy trước tasks; xong cả hai mới chạy handler.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">post_tasks → handler</span><span class="lz-d">Việc kiểm sau cùng, rồi handler của chúng.</span></div>
</div>
<p>Với nhiều máy, chiến lược mặc định tên <code>linear</code>: task 1 chạy trên <em>tất cả</em> máy của play, xong mới tới task 2. <strong>Fork</strong> (số máy xử lý song song) mặc định là 5.</p>
<table><thead><tr><th>Task</th><th>web1</th><th>web2</th><th>Điều xảy ra</th></tr></thead><tbody>
<tr><td>1. Cài nginx</td><td>changed</td><td>changed</td><td>cả hai xong mới sang task 2</td></tr>
<tr><td>2. Ghi cấu hình</td><td>changed</td><td>failed</td><td>web2 bị loại khỏi phần còn lại</td></tr>
<tr><td>3. Giữ nginx chạy</td><td>ok</td><td>(không chạy)</td><td>web1 đi tiếp một mình</td></tr>
</tbody></table>
<p>Bảng này là ví dụ minh hoạ, không phải output. Hệ quả: một playbook lỗi nửa chừng có thể để lại các máy <em>khác trạng thái nhau</em>. Muốn đổi dần từng đợt thay vì tất cả cùng lúc, play có từ khoá <code>serial</code> (ví dụ <code>serial: 1</code>). Chia đợt thôi chưa đủ, nên nói rõ lúc nào phải dừng: <code>max_fail_percentage</code> (dừng play khi tỉ lệ máy lỗi trong đợt vượt ngưỡng) hoặc <code>any_errors_fatal: true</code> (một máy lỗi là dừng cả play sau khi task đó xong trên đợt hiện tại).</p>
<pre><code class="language-yaml">- name: Roll the change out in batches
  hosts: web
  serial: 2
  max_fail_percentage: 49
  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx</code></pre>
<p>Đoạn này không chạy trong bài. Mỗi đợt có 2 máy, nên 1 máy lỗi là 50%. Ngưỡng phải bị <em>vượt</em> chứ bằng thì chưa tính: đặt <code>49</code> thì play dừng, các đợt sau không bị đụng; đặt <code>50</code> thì máy còn lại của đợt đi tiếp và rollout vẫn chạy, chỉ dừng khi cả 2 máy cùng lỗi.</p>
<table><thead><tr><th>Khai trong play (<code>serial: 2</code>)</th><th>1 trong 2 máy của đợt lỗi</th></tr></thead><tbody>
<tr><td><code>max_fail_percentage: 50</code></td><td>50% không vượt 50: đi tiếp</td></tr>
<tr><td><code>max_fail_percentage: 49</code></td><td>50% vượt 49: dừng play</td></tr>
<tr><td><code>any_errors_fatal: true</code></td><td>task đó chạy xong trên cả đợt, rồi dừng play</td></tr>
</tbody></table>

<h3>Handler: chỉ chạy khi có thay đổi, và chỉ một lần</h3>
<p>Liên tưởng: bạn sửa ba thứ trong bếp, thứ nào cũng cần "bật lại cầu dao". Không ai bật ba lần; sửa xong hết rồi bật một lần. Luật theo tài liệu Ansible:</p>
<ul>
<li>Handler chỉ được xếp hàng khi task có <code>notify</code> trả về <code>changed</code>.</li>
<li>Được gọi nhiều lần vẫn chỉ chạy một lần, và mặc định chạy sau khi các task của đoạn đó xong.</li>
<li>Thứ tự chạy theo thứ tự <em>khai trong mục <code>handlers</code></em>, không theo thứ tự trong <code>notify</code>.</li>
<li><code>listen</code> cho nhiều handler cùng nghe một "chủ đề". Trong bài, <code>reload web</code> gọi cả <code>nginx -t</code> lẫn reload.</li>
<li>Hai handler trùng tên thì chỉ cái được nạp sau cùng gọi được. Gõ sai tên trong <code>notify</code> thì mặc định Ansible báo lỗi.</li>
</ul>
<p>Để nhìn thấy các luật này, lưu mô phỏng sau thành <code>play-sim.mjs</code>. Nó đọc chính <code>site.yml</code>, coi tệp <code>host.json</code> là "máy chủ giả":</p>
<pre><code class="language-javascript">// play-sim.mjs — node play-sim.mjs &lt;tệp playbook.yml&gt; [--fresh] [--check] [--diff] [--force-handlers] [-e key=value]
import fs from 'node:fs';
import yaml from 'js-yaml';

const argv = process.argv.slice(2);
const has = (flag) =&gt; argv.includes(flag);
const extra = Object.fromEntries(argv.flatMap((a, i) =&gt; (a === '-e' ? [argv[i + 1].split('=')] : [])));
const [play] = yaml.load(fs.readFileSync(argv[0], 'utf8'));
const vars = { ...play.vars, ...extra };
const fill = (text) =&gt; String(text).replace(/&#92;{&#92;{ *(&#92;w+) *&#92;}&#92;}/g, (_, key) =&gt; vars[key]);

// Máy chủ giả nằm trong host.json
const empty = { packages: [], users: [], dirs: [], files: {}, links: {}, running: false, enabled: false, loaded: null };
const host = !has('--fresh') &amp;&amp; fs.existsSync('host.json') ? JSON.parse(fs.readFileSync('host.json', 'utf8')) : empty;
const KNOWN_PACKAGES = ['nginx'];
const SITE = '/etc/nginx/sites-available/labflow.conf';

function showDiff(path, before = '', after) {
  const a = before.split('&#92;n');
  const b = after.split('&#92;n');
  console.log(&#96;  --- before: &#36;{path}&#92;n  +++ after: &#36;{path}&#96;);
  for (const line of a) if (line &amp;&amp; !b.includes(line)) console.log(&#96;  -&#36;{line}&#96;);
  for (const line of b) if (line &amp;&amp; !a.includes(line)) console.log(&#96;  +&#36;{line}&#96;);
}
// Mỗi module: so trước, chỉ đổi khi khác và không ở check mode
function write(path, content) {
  if (host.files[path] === content) return 'ok';
  if (has('--diff')) showDiff(path, host.files[path], content);
  if (!has('--check')) host.files[path] = content;
  return 'changed';
}
function ensure(isDone, apply) {
  if (isDone) return 'ok';
  if (!has('--check')) apply();
  return 'changed';
}
const modules = {
  apt: ({ name }) =&gt; {
    if (!KNOWN_PACKAGES.includes(name)) throw new Error(&#96;no package named &#36;{name}&#96;);
    return ensure(host.packages.includes(name), () =&gt; host.packages.push(name));
  },
  user: ({ name }) =&gt; ensure(host.users.includes(fill(name)), () =&gt; host.users.push(fill(name))),
  file: ({ path, src, dest, state }) =&gt;
    state === 'directory'
      ? ensure(host.dirs.includes(path), () =&gt; host.dirs.push(path))
      : ensure(host.links[dest] === src, () =&gt; { host.links[dest] = src; }),
  copy: ({ src, dest }) =&gt; write(dest, fs.readFileSync(src, 'utf8')),
  template: ({ src, dest }) =&gt; write(dest, fill(fs.readFileSync(src, 'utf8'))),
  service: ({ state, enabled }) =&gt; {
    if (state === 'reloaded' || state === 'restarted') {
      if (!has('--check')) host.loaded = host.files[SITE];
      return 'changed';
    }
    const done = host.running &amp;&amp; (enabled === undefined || host.enabled === enabled);
    return ensure(done, () =&gt; {
      if (!host.running) host.loaded = host.files[SITE] ?? null;
      host.running = true;
      host.enabled = enabled ?? host.enabled;
    });
  },
  command: () =&gt; {
    if (has('--check')) {
      console.log('  note: command not run in check mode');
      return 'ok';
    }
    const text = host.files[SITE] ?? '';
    const count = (c) =&gt; text.split(c).length - 1;
    if (count('{') !== count('}')) throw new Error('nginx -t: unbalanced braces');
    return 'ok';
  },
};

const total = { ok: 0, changed: 0, failed: 0 };
const notified = new Set();
function run(task, label) {
  const key = Object.keys(task).find((k) =&gt; k.startsWith('ansible.builtin.'));
  const name = key.split('.').pop();
  let status;
  try {
    status = modules[name](typeof task[key] === 'string' ? {} : task[key]);
  } catch (error) {
    status = 'failed';
    console.log(&#96;  error: &#36;{error.message}&#96;);
  }
  total[status] += 1;
  console.log(&#96;&#36;{label.padEnd(8)}&#36;{task.name.padEnd(32)}&#36;{name.padEnd(10)}&#36;{status}&#96;);
  if (status === 'changed' &amp;&amp; task.notify) notified.add(task.notify);
  return status !== 'failed';
}

console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling');
let alive = true;
for (const task of play.tasks) {
  alive = run(task, 'TASK');
  if (!alive) break;
}
// Handler: sau mọi task, theo thứ tự trong mục handlers, mỗi cái nhiều nhất một lần
if (alive || has('--force-handlers') || play.force_handlers) {
  for (const handler of play.handlers) {
    if (notified.has(handler.listen) &amp;&amp; !run(handler, 'HANDLER')) break;
  }
} else if (notified.size &gt; 0) {
  console.log(&#96;notified but NOT run (host failed): &#36;{[...notified].join(', ')}&#96;);
}
console.log(&#96;RECAP   unchanged=&#36;{total.ok} changed=&#36;{total.changed} failed=&#36;{total.failed}&#96;);
const port = (text) =&gt; text?.match(/127&#92;.0&#92;.0&#92;.1:(&#92;d+)/)?.[1] ?? 'none';
console.log(&#96;SERVER  port in the file: &#36;{port(host.files[SITE])} | port nginx is running with: &#36;{port(host.loaded)}&#96;);
if (!has('--check')) fs.writeFileSync('host.json', JSON.stringify(host, null, 2));</code></pre>
<p>Mô phỏng giữ các luật: thứ tự task, notify khi changed, handler chạy một lần theo thứ tự khai, check mode không ghi, máy lỗi thì dừng. Nó <em>bỏ qua</em>: SSH, thu thập fact, quyền tệp, nhiều máy, <code>pre_tasks</code>/<code>post_tasks</code>, và chuyện trên Ubuntu thật việc cài gói nginx thường đã khởi động nginx luôn (nên task "Keep nginx running" ở máy thật nhiều khả năng báo <code>ok</code>). <code>nginx -t</code> giả chỉ đếm dấu ngoặc nhọn.</p>
<p>Lần chạy đầu trên máy trắng:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml --fresh</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       changed
TASK    Create the application user     user      changed
TASK    Create the web root             file      changed
TASK    Copy the health file            copy      changed
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      changed
TASK    Keep nginx running              service   changed
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=1 changed=8 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>
<p>Hai task cùng gọi <code>reload web</code> (ghi cấu hình và bật site), nhưng mỗi handler chỉ chạy một lần, ở cuối. Chạy lại ngay, không sửa gì:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  ok
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
RECAP   unchanged=7 changed=0 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>
<p>Không dòng <code>HANDLER</code> nào, <code>changed=0</code>: nginx không bị đụng. Giờ đổi cổng ứng dụng bằng <code>-e</code> (biến truyền từ dòng lệnh, thắng biến trong playbook):</p>
<pre><code class="language-bash">node play-sim.mjs site.yml -e app_port=3001 --diff</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
  --- before: /etc/nginx/sites-available/labflow.conf
  +++ after: /etc/nginx/sites-available/labflow.conf
  -        proxy_pass http://127.0.0.1:3000;
  +        proxy_pass http://127.0.0.1:3001;
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=7 changed=2 failed=0
SERVER  port in the file: 3001 | port nginx is running with: 3001</div>
<p>Chỉ task template đổi, nên handler chạy. Dòng <code>SERVER</code> cho thấy tệp và tiến trình đang chạy cùng một cổng. Hãy nhớ hai thứ đó là <strong>hai thứ khác nhau</strong>; phần sau chúng sẽ lệch.</p>
<p>Cần handler chạy <em>ngay giữa chừng</em> (ví dụ nạp cấu hình rồi mới gọi thử API) thì chèn một task đặc biệt:</p>
<pre><code class="language-yaml">- name: Run the notified handlers now
  ansible.builtin.meta: flush_handlers

- name: Check the site answers
  ansible.builtin.uri:
    url: http://127.0.0.1/healthz.txt
    headers:
      Host: "{{ server_name }}"
    status_code: 200</code></pre>
<p>Đoạn này không chạy trong bài (cần Ansible và nginx thật). <code>flush_handlers</code> chạy mọi handler đã được gọi tính đến lúc đó; module <code>uri</code> gửi một yêu cầu HTTP và báo lỗi nếu mã trả về khác 200.</p>

<h3>Khi một task lỗi: lời gọi handler bị mất</h3>
<p>Đây là chỗ người đi làm bị cắn thật. Tạo <code>broken.yml</code> bằng cách chép <code>site.yml</code> rồi chèn task gõ sai tên gói vào <em>trước</em> task "Keep nginx running":</p>
<pre><code class="language-yaml">    - name: Install a mistyped package
      ansible.builtin.apt:
        name: certbott</code></pre>
<pre><code class="language-bash">node play-sim.mjs broken.yml -e app_port=3002</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
  error: no package named certbott
TASK    Install a mistyped package      apt       failed
notified but NOT run (host failed): reload web
RECAP   unchanged=5 changed=1 failed=1
SERVER  port in the file: 3002 | port nginx is running with: 3001</div>
<p>Tệp trên đĩa đã là cổng 3002, nginx vẫn chạy cổng 3001. Phản xạ tự nhiên: sửa lỗi gõ và chạy lại.</p>
<pre><code class="language-bash">node play-sim.mjs site.yml -e app_port=3002</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  ok
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
RECAP   unchanged=7 changed=0 failed=0
SERVER  port in the file: 3002 | port nginx is running with: 3001</div>
<p>Xanh toàn bộ, <code>changed=0</code>, mà nginx <em>vẫn chạy cấu hình cũ</em>. Lý do: tệp đã đúng nên template báo <code>ok</code>, không ai gọi handler nữa. "Đã ghi" không bằng "đã có hiệu lực".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần 1</span><span class="lz-t">Template đổi tệp</span><span class="lz-d">Handler được xếp hàng chờ.</span></div>
<div class="lz-step"><span class="lz-k">Lần 1</span><span class="lz-t">Task sau lỗi</span><span class="lz-d">Máy bị loại, hàng chờ không được chạy.</span></div>
<div class="lz-step"><span class="lz-k">Lần 2</span><span class="lz-t">Tệp đã giống</span><span class="lz-d">Template báo ok, không notify.</span></div>
<div class="lz-step"><span class="lz-k">Hậu quả</span><span class="lz-t">Lệch ngầm</span><span class="lz-d">Cấu hình mới chỉ có hiệu lực khi tình cờ có ai reload hay máy khởi động lại.</span></div>
</div>
<p>Cách phòng: chạy với <code>--force-handlers</code> (hoặc <code>force_handlers: true</code> trong play) để handler đã được gọi vẫn chạy dù máy lỗi sau đó:</p>
<pre><code class="language-bash">node play-sim.mjs broken.yml -e app_port=3003 --force-handlers</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
  error: no package named certbott
TASK    Install a mistyped package      apt       failed
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=6 changed=2 failed=1
SERVER  port in the file: 3003 | port nginx is running with: 3003</div>
<p>Nó không phải bùa vạn năng: máy mất kết nối thì handler vẫn không chạy được. Đã lỡ lệch rồi thì reload tay một lần bằng ad-hoc (<code>ansible web -i inventory.yml -b -m ansible.builtin.service -a "name=nginx state=reloaded"</code>), sau khi <code>nginx -t</code> qua.</p>
<p>Trường hợp thứ hai: chính cấu hình bị sai. Ở đây ta cố tình nhét thêm một dấu <code>}</code> vào biến cổng:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml -e "app_port=3004 }"</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
  error: nginx -t: unbalanced braces
HANDLER Check nginx config              command   failed
RECAP   unchanged=6 changed=1 failed=1
SERVER  port in the file: 3004 | port nginx is running with: 3003</div>
<p>Handler kiểm đứng trước nên reload không chạy: nginx vẫn phục vụ bằng cấu hình tốt cũ. Nhưng tệp hỏng vẫn nằm trên đĩa; lần nginx khởi động lại kế tiếp (máy reboot chẳng hạn) có thể không lên được. Gặp handler kiểm báo lỗi thì <strong>sửa và chạy lại ngay</strong>, đừng để đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy lại thấy xanh nên tin là đã xong.</strong> Sau một lần chạy lỗi, hãy xem lần đó có task <code>notify</code> nào đã <code>changed</code> không. Có thì handler đã bị bỏ, và lần chạy lại sẽ không tự bù. Kiểm bằng chính dịch vụ (gọi thử cổng, xem phiên bản), không chỉ nhìn bảng tổng kết.</p></div>

<h3>--check và --diff: xem trước khi đục tường</h3>
<p><strong>Check mode</strong> (<code>--check</code>, hay <code>-C</code>) là chạy nháp: module hỗ trợ sẽ nói nó <em>sẽ</em> đổi gì mà không đổi. <strong>Diff mode</strong> (<code>--diff</code>, hay <code>-D</code>) in phần khác nhau trước và sau của tệp. Ghép hai cái giống bản dự toán trước khi sửa nhà. Dựng lại máy giả trước, rồi chạy nháp:</p>
<pre><code class="language-bash">node play-sim.mjs site.yml --fresh
node play-sim.mjs site.yml -e app_port=3001 --check --diff</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      ok
  --- before: /etc/nginx/sites-available/labflow.conf
  +++ after: /etc/nginx/sites-available/labflow.conf
  -        proxy_pass http://127.0.0.1:3000;
  +        proxy_pass http://127.0.0.1:3001;
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
  note: command not run in check mode
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=7 changed=2 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>
<p>Máy giả đang ở cổng 3000: diff chỉ ra đúng một dòng sẽ đổi, và dòng <code>SERVER</code> cho thấy máy chưa bị đụng. <code>nginx -t</code> <em>không được chạy</em> dù dòng của nó ghi <code>ok</code>: module <code>command</code> không biết trước một lệnh bất kỳ sẽ làm gì. Theo tài liệu, khi không khai <code>creates</code> hay <code>removes</code>, nó trả về <code>changed=False</code> ở check mode (Ansible thật có thể hiển thị khác mô phỏng, ví dụ là bỏ qua).</p>
<p>Check mode có giới hạn, và tài liệu gọi thẳng nó là một sự mô phỏng:</p>
<ul>
<li>Module không hỗ trợ check mode thì không làm gì <em>và không báo gì</em>.</li>
<li>Task phụ thuộc kết quả của task trước (<code>register</code>: lưu kết quả của một task vào biến để task sau dùng) có thể không cho ra gì.</li>
<li>Trên máy trắng, việc sau cần thứ việc trước <em>chưa thật sự tạo ra</em>. Ví dụ task quản dịch vụ nginx có thể lỗi vì nginx chưa được cài.</li>
<li><code>--check</code> không chạy <code>nginx -t</code>, nên không chứng minh cấu hình hợp lệ.</li>
</ul>
<p>Ví dụ về <code>register</code> (không chạy trong bài): task đầu cất kết quả vào biến <code>nginx_version</code>, task sau đọc lại. <code>nginx -v</code> in ra luồng lỗi chuẩn nên ta đọc <code>stderr</code>.</p>
<pre><code class="language-yaml">- name: Read the nginx version
  ansible.builtin.command: nginx -v
  register: nginx_version
  changed_when: false

- name: Show what was saved
  ansible.builtin.debug:
    var: nginx_version.stderr</code></pre>
<p>Khi chạy với <code>--check</code>, task <code>command</code> ở trên không thật sự chạy lệnh, nên biến không chứa số phiên bản và task sau không có gì đúng để hiện.</p>
<pre><code class="language-bash">node play-sim.mjs site.yml --fresh --check</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       changed
TASK    Create the application user     user      changed
TASK    Create the web root             file      changed
TASK    Copy the health file            copy      changed
TASK    Render the nginx site           template  changed
TASK    Enable the nginx site           file      changed
TASK    Keep nginx running              service   changed
  note: command not run in check mode
HANDLER Check nginx config              command   ok
HANDLER Reload nginx                    service   changed
RECAP   unchanged=1 changed=8 failed=0
SERVER  port in the file: none | port nginx is running with: none</div>
<p>Mô phỏng báo "sẽ đổi" cho mọi việc và không lỗi; <strong>Ansible thật có thể dừng giữa chừng</strong> ở đúng trường hợp này, vì mô phỏng không kiểm dịch vụ có tồn tại hay không. Check mode đáng tin nhất trên máy đã dựng rồi.</p>
<p>Muốn một task chỉ đọc vẫn chạy thật trong lúc check, đặt <code>check_mode: false</code> cho task đó. Biến <code>ansible_check_mode</code> cho biết đang chạy nháp hay không.</p>
<p><strong>Góc kẻ xấu:</strong> <code>--diff</code> in nội dung tệp. Template chứa mật khẩu mà chạy trong CI thì mật khẩu nằm trong log, ai đọc được log là lấy được. Phòng: đặt <code>diff: false</code> và <code>no_log: true</code> cho task có bí mật (lưu ý: <code>no_log</code> không che output khi bật chế độ debug), và mã hoá bí mật bằng <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Ansible Vault (bài 8.2)</a>. Điều thứ hai: playbook chạy bằng root, nên ai sửa được repo và được merge là chạy được lệnh root trên mọi máy. Bảo vệ nhánh chính như bảo vệ mật khẩu root.</p>

<h3>Chạy trên máy ảo của bạn</h3>
<p>Thứ tự nên theo: kiểm cú pháp, xem sẽ chạm máy nào và làm việc gì, rồi mới áp dụng. Chạy từng dòng, đọc kết quả rồi mới sang dòng sau:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
ansible-playbook -i inventory.yml site.yml --syntax-check
ansible-playbook -i inventory.yml site.yml --list-hosts --list-tasks
ansible-playbook -i inventory.yml site.yml --check --diff
ansible-playbook -i inventory.yml site.yml --diff
ansible-playbook -i inventory.yml site.yml
ansible-playbook -i inventory.yml site.yml -e app_port=3001 --check --diff
ansible-playbook -i inventory.yml site.yml -e app_port=3001 --diff</code></pre>
<div class="out">shellcheck run.sh: exit code 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible; script chỉ được kiểm bằng shellcheck) — trên máy bạn, cần thấy:</strong> <code>--syntax-check</code> không báo lỗi; <code>--list-tasks</code> liệt kê bảy task theo đúng thứ tự trong tệp; lệnh <code>--check --diff</code> đầu tiên trên máy trắng có thể lỗi ở task dịch vụ (đã giải thích ở trên); lần áp dụng thật đầu có nhiều <code>changed</code>; lần ngay sau đó phải <code>changed=0</code>; hai lệnh đổi cổng chỉ đổi task template và chạy handler. <strong>Đạt khi:</strong> dòng <code>PLAY RECAP</code> của lần chạy lại có <code>changed=0 failed=0</code>, và <code>curl -H 'Host: labflow.test' http://IP_MAY_AO/healthz.txt</code> trả <code>ok</code>.</p></div>
<p><code>curl -i -H 'Host: labflow.test' http://IP_MAY_AO/</code> trả 502 vì chưa có ứng dụng ở cổng 3000 (sau hai lệnh đổi cổng cuối thì cấu hình trỏ cổng 3001, cũng chưa có gì nghe); đó là đúng. Mở thẳng IP bằng trình duyệt thì vẫn thấy trang mặc định của nginx, vì request đó không khớp <code>server_name</code> và rơi vào site <code>default</code> của Ubuntu (<code>listen 80 default_server</code>), mà playbook này không gỡ.</p>
<table><thead><tr><th>Request</th><th>Khối <code>server</code> nhận</th><th>Kết quả</th></tr></thead><tbody>
<tr><td><code>/</code> kèm <code>Host: labflow.test</code></td><td><code>labflow.conf</code></td><td>502</td></tr>
<tr><td><code>/</code> mở thẳng bằng IP</td><td><code>default</code></td><td>trang mặc định của nginx</td></tr>
</tbody></table>
<p>Hai tuỳ chọn hữu ích khi gỡ lỗi: <code>--step</code> hỏi xác nhận trước mỗi task, <code>--start-at-task "Render the nginx site"</code> bắt đầu từ một task.</p>

<h3>Cấu hình nằm ngoài ảnh Docker: bài học của chính web này</h3>
<p>Script <code>deploy-nha.sh</code> của cuongthai.com đã từng <em>chưa bao giờ deploy thay đổi nginx</em>: tệp cấu hình được bind-mount (gắn thẳng từ đĩa máy vào container) nên nằm ngoài ảnh. Playbook chữa đúng loại lỗi này: tệp nginx là một task, đổi thì handler chạy. Nhưng còn một bẫy nữa, cũng đã gặp: ghi <code>nginx.conf</code> bằng <code>mv</code> làm đổi <strong>inode</strong> (số định danh thật của tệp trên đĩa). Script sau chạy thật, dùng một liên kết cứng (tên thứ hai của cùng inode) để đóng vai "người đang giữ tệp cũ". Chạy <code>node inode.mjs</code>:</p>
<pre><code class="language-javascript">// inode.mjs — ghi đè tại chỗ, so với ghi tệp mới rồi đổi tên đè lên
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inode-'));
const conf = path.join(dir, 'nginx.conf');
const held = path.join(dir, 'held-by-reader');
const show = (step) =&gt; {
  const same = fs.statSync(conf).ino === fs.statSync(held).ino;
  console.log(&#96;&#36;{step.padEnd(22)} path=&#36;{fs.readFileSync(conf, 'utf8').padEnd(3)} reader=&#36;{fs.readFileSync(held, 'utf8').padEnd(3)} same inode: &#36;{same}&#96;);
};
try {
  fs.writeFileSync(conf, 'v1');
  fs.linkSync(conf, held); // tên thứ hai của CÙNG inode: người đọc giữ cái này
  show('start');
  fs.writeFileSync(conf, 'v2');
  show('write in place');
  fs.writeFileSync(&#96;&#36;{conf}.tmp&#96;, 'v3');
  fs.renameSync(&#96;&#36;{conf}.tmp&#96;, conf);
  show('new file + rename');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<div class="out">start                  path=v1  reader=v1  same inode: true
write in place         path=v2  reader=v2  same inode: true
new file + rename      path=v3  reader=v2  same inode: false</div>
<p>Ghi đè tại chỗ thì người đọc thấy bản mới. Ghi tệp mới rồi đổi tên đè lên thì đường dẫn trỏ inode mới, người đang giữ inode cũ vẫn đọc bản cũ. Bind-mount <em>một tệp đơn</em> vào container cũng bám theo inode. Theo tài liệu, <code>copy</code> và <code>template</code> mặc định ghi bằng thao tác nguyên tử (không để ai thấy tệp ghi dở), và tài liệu nêu tệp được Docker mount là trường hợp cần để ý. Thay tệp nguyên tử thường là tạo tệp mới rồi đổi tên, nên reload bên trong container có thể nạp lại đúng bản cũ. Cách gọn nhất: mount cả <em>thư mục</em> cấu hình thay vì một tệp, hoặc để handler tạo lại container. (Liên kết cứng chỉ minh hoạ inode, không phải bind-mount thật.)</p>
<div class="note-ct"><p><strong>Với cuongthai.com hôm nay:</strong> một VPS, Docker Compose, deploy bằng script chạy tay. Ứng dụng vẫn nên đi theo ảnh Docker; không cần Ansible để tráo container. Playbook đáng dùng cho phần <em>nằm ngoài ảnh</em>: gói trên máy, người dùng, cấu hình nginx và SSH, thư mục, lịch dọn đĩa. Nó bắt đầu đáng giá rõ khi bạn phải dựng lại máy, có máy thứ hai, hoặc có người khác cùng vận hành. Nếu máy chỉ có một tệp cấu hình bạn sửa mỗi năm một lần, một script ngắn cộng ghi chép vẫn đủ. Và playbook không tự biết thứ bạn <em>không khai</em>: xoá một task không xoá thứ nó đã tạo (muốn gỡ thì khai <code>state: absent</code>).</p></div>

<h3>Ở công ty làm thế nào</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pull request</span><span class="lz-v">Mọi đổi playbook có người review; đính kèm kết quả <code>--check --diff</code> chạy trên staging (đã che bí mật).</span></div>
<div class="lz-layer"><span class="lz-k">CI kiểm tĩnh</span><span class="lz-v"><code>--syntax-check</code> và <code>ansible-lint</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">bài 8.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Staging trước</span><span class="lz-v">Chạy hai lần; lần hai còn <code>changed</code> là phải giải thích được.</span></div>
<div class="lz-layer"><span class="lz-k">Production</span><span class="lz-v">Chạy từ CI hoặc máy điều phối, có người duyệt; đổi dần bằng <code>serial</code>; không sửa tay trên máy.</span></div>
</div>
<p>Tuần đầu ở dự án outsourcing, bạn thường nhận repo người khác viết. Đọc theo thứ tự: inventory, <code>hosts:</code> của từng play, mục <code>handlers</code>, rồi mới tới tasks. Chạy <code>--list-hosts</code> và <code>--list-tasks</code> trước bất cứ thứ gì làm đổi máy.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Handler là gì, khác task thường chỗ nào?"</strong><br>
Trả lời mẫu: "Là task chỉ chạy khi được task khác notify, và task đó phải changed. Được gọi nhiều lần vẫn chạy một lần, sau khi các task xong."<br>
Hỏi sâu: "Vì sao không restart ngay trong tasks?" — vì lần nào chạy cũng gián đoạn dịch vụ dù không đổi gì.<br>
Lỗi hay gặp: nói handler chạy ngay sau task gọi nó.</p>
<p><strong>2. (Fresher → 1 năm) "<code>--check</code> xanh thì chạy thật có chắc xanh không?"</strong><br>
Trả lời mẫu: "Không. Check mode là mô phỏng; có module không hỗ trợ, task phụ thuộc kết quả trước có thể bị bỏ qua, dịch vụ chưa cài thì kết quả không phản ánh thực tế."<br>
Hỏi sâu: "Vậy vì sao vẫn dùng?" — để thấy trước máy nào, tệp nào sẽ đổi, nhất là kèm <code>--diff</code>.<br>
Lỗi hay gặp: coi nó giống <code>terraform plan</code> tuyệt đối; Ansible không có state hay tệp plan lưu lại để áp đúng y bản đã xem.</p>
<p><strong>3. (1–2 năm) "Playbook lỗi giữa chừng, chạy lại thành công, mà dịch vụ vẫn dùng cấu hình cũ. Vì sao?"</strong><br>
Trả lời mẫu: "Lần đầu tệp đã đổi và handler được xếp hàng nhưng máy lỗi nên handler không chạy. Lần hai tệp đã đúng, không notify. Sửa bằng reload một lần; phòng bằng <code>--force-handlers</code> hoặc <code>flush_handlers</code> đúng chỗ."<br>
Hỏi sâu: "Làm sao phát hiện tự động?" — kiểm hành vi dịch vụ sau khi chạy, ví dụ task <code>uri</code> đọc phiên bản.<br>
Lỗi hay gặp: đổ cho cache.</p>
<p><strong>4. (3+ năm) "Đổi cấu hình nginx trên mười máy mà không gián đoạn, bạn làm thế nào?"</strong><br>
Trả lời mẫu: "<code>serial</code> để làm từng đợt, rút máy khỏi bộ cân bằng tải, ghi cấu hình, <code>flush_handlers</code> để <code>nginx -t</code> và reload chạy ngay, kiểm sức khoẻ rồi mới đưa lại; đặt ngưỡng dừng bằng <code>max_fail_percentage</code>, hoặc <code>any_errors_fatal: true</code> nếu một máy lỗi là phải dừng."<br>
Ghi chú: rút máy và đưa lại là task chạy hộ trên máy khác (<code>delegate_to</code>), ví dụ trên máy quản bộ cân bằng tải; bài này chưa dạy.<br>
Hỏi sâu: "Vì sao phải flush trước khi kiểm sức khoẻ?" — nếu không, bạn đang kiểm cấu hình cũ.<br>
Lỗi hay gặp: chỉ trả lời "tăng forks".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>~/iac-lab/ansible72</code>, tạo <code>site.yml</code>, <code>templates/labflow.conf.j2</code>, <code>files/healthz.txt</code>, <code>play-sim.mjs</code>; chạy <code>npm install js-yaml@4</code>.</li>
<li>Chạy <code>node play-sim.mjs site.yml --fresh</code>, rồi chạy lại không có <code>--fresh</code>.</li>
<li>Sửa <code>files/healthz.txt</code> thành <code>ok v2</code>. <em>Đoán trước</em> handler có chạy không, rồi chạy.</li>
<li>Tạo <code>broken.yml</code>, làm lại cảnh "mất handler" với <code>-e app_port=3002</code>, sau đó chạy lại <code>site.yml</code> cùng giá trị và đọc dòng <code>SERVER</code>.</li>
<li>Nếu có máy ảo: điền IP vào <code>inventory.yml</code>, chạy lần lượt các lệnh trong <code>run.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 3 ra như dưới (một changed, không handler, vì task <code>copy</code> không có <code>notify</code>); bước 4 thấy hai cổng trong dòng <code>SERVER</code> khác nhau dù <code>failed=0</code>.</p></div>
<p>Output của bước 3:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: handlers, check mode, error handling
TASK    Install nginx                   apt       ok
TASK    Create the application user     user      ok
TASK    Create the web root             file      ok
TASK    Copy the health file            copy      changed
TASK    Render the nginx site           template  ok
TASK    Enable the nginx site           file      ok
TASK    Keep nginx running              service   ok
RECAP   unchanged=6 changed=1 failed=0
SERVER  port in the file: 3000 | port nginx is running with: 3000</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Playbook (kịch bản)</span><span class="v">Tệp YAML gồm các play.</span></div>
<div class="kv"><span class="k">Play (một màn)</span><span class="v">Nhóm máy cộng danh sách việc cho nhóm đó.</span></div>
<div class="kv"><span class="k">Task (một việc)</span><span class="v">Một lần gọi module, có tên.</span></div>
<div class="kv"><span class="k">Handler (việc chờ được gọi)</span><span class="v">Chạy khi được notify bởi task đã changed.</span></div>
<div class="kv"><span class="k">Template (khuôn)</span><span class="v">Tệp có chỗ trống được điền biến.</span></div>
<div class="kv"><span class="k">Check mode (chạy nháp)</span><span class="v">Báo sẽ đổi gì mà không đổi.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại không đổi thêm)</span><span class="v">Đã đúng trạng thái thì không làm gì.</span></div>
<div class="kv"><span class="k">Inode (số định danh tệp)</span><span class="v">Thứ thật sự đại diện một tệp trên đĩa, khác với đường dẫn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Task mô tả trạng thái muốn có; module tự so rồi mới đổi.</li>
<li>Task chạy từ trên xuống, xong trên mọi máy mới sang task sau; máy lỗi bị loại.</li>
<li>Handler chạy khi task notify nó đã changed, một lần, theo thứ tự khai trong <code>handlers</code>.</li>
<li>Máy lỗi sau khi notify thì handler bị bỏ và lần chạy lại không bù.</li>
<li><code>--check --diff</code> là bản dự toán, không phải lời bảo đảm; coi chừng bí mật trong diff.</li>
<li>Ghi tệp theo kiểu đổi tên làm đổi inode; mount cả thư mục khi cấu hình đi vào container.</li>
</ul>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 — Tính idempotent</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 — Playbook thật đầu tiên</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Ansible — Handlers</span><span class="lc-sub">Thứ tự chạy, listen, flush_handlers, trùng tên.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Ansible — Check mode và diff mode</span><span class="lc-sub">Giới hạn của chạy nháp, check_mode và diff: false.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_error_handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Ansible — Error handling</span><span class="lc-sub">Handler khi máy lỗi, force_handlers, dừng cả đợt.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/template_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Ansible — module template</span><span class="lc-sub">validate, mode, unsafe_writes.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/user_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">👤</span>
  <span class="lc-body"><span class="lc-title">Ansible — module user</span><span class="lc-sub">Đọc kỹ groups và append trước khi dùng.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Idempotency: why shell tasks break it and how to fix them|||7.3 — Tính idempotent: vì sao task shell phá nó và cách sửa",
      slug: "iac-7-3-idempotent",
      type: "LESSON",
      isFreePreview: true,
      description: "Vì sao task shell/command làm playbook mất tính idempotent, cách sửa bằng module, creates, changed_when, failed_when, và cổng kiểm lần chạy thứ hai phải changed=0.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Idempotency</span>
<h2>A playbook is trustworthy only when its second run changes nothing, and shell tasks are where that promise breaks most often</h2>
<p class="lead">Why does a module task stay quiet when you run the playbook again, while a <code>shell</code> task reports a change every time and may even damage the server without a sound? After this lesson you can replace shell commands with modules, use <code>creates</code>, <code>changed_when</code> and <code>failed_when</code> correctly, and build a gate that demands <code>changed=0</code> on the second run.</p>
<p>You need: playbooks and handlers from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">lesson 7.2</a>, inventory from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">lesson 7.1</a>, the virtual machine from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22+. The authoring machine has <strong>no Ansible</strong>. The bash and Node scripts here <strong>really ran</strong>; playbook behaviour is <strong>simulated</strong> (that output carries a line starting with MÔ PHỎNG, meaning "simulation"); <code>ansible-playbook</code> commands are <strong>for you to type</strong>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-16-1-dung-may">Linux &amp; Bash 16.1 — bootstrapping a VPS with a script you can run again</a>: a server setup script must survive a rerun.</p></div>
<p>You met idempotency in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">lesson 1.1</a> of this course: once or many times, same final state. This lesson goes into Ansible: how the tool <em>knows</em> whether it changed something, and when it does not know.</p>

<h3>Running twice: two promises, not one</h3>
<p>Picture a stove: an "off" button pressed ten times leaves the stove off. A "turn the flame up one notch" button pressed ten times burns the pot. Your automation should behave like the first button: state the <em>condition you want</em>, not the <em>step to add</em>.</p>
<p>In Ansible, "idempotent" holds two promises. Beginners usually think only of the first:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Final state</span><span class="v">After run two the machine is exactly as after run one: no extra line, no extra file, nothing restarted.</span></div>
<div class="kv"><span class="k">Honest report</span><span class="v">Run two says <code>changed=0</code>. A real change is reported as <code>changed</code>, no change as <code>ok</code>.</span></div>
</div>
<p>The second promise matters because <code>changed</code> is a signal: handlers rely on it to reload (lesson 7.2) and the person on duty relies on it to know the server was touched. If a playbook always says "5 changed", then on the day something really changes, nobody notices the 6.</p>
<p>A module keeps both promises by following a four-step loop:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the machine</span><span class="lz-d">Does the folder exist? What does that line say? Where does the link point?</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Compare with the wish</span><span class="lz-d">The task parameters are the picture of the finished dish.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Fix only the difference</span><span class="lz-d">If they match, do nothing.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Report ok or changed</span><span class="lz-d">The answer of step 2 is the report.</span></div>
</div>
<p>The Ansible documentation says most modules check whether the desired final state has already been reached before acting, and it also says clearly that <em>not all playbooks and not all modules behave this way</em>. Idempotency is something you verify, not a gift that comes with using Ansible.</p>

<h3>A real run: a folder setup script, executed twice</h3>
<p>Create <code>~/iac-lab/ansible73</code>. This is the script everyone writes first: make the application folder, a release folder, a <code>current</code> link pointing at the running release, and add one configuration line. Save <code>setup.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The "set up the server" script most of us write first
base=./vps
mkdir "$base"
mkdir -p "$base/releases/v1"
ln -s releases/v1 "$base/current"
echo "MAX_UPLOAD_MB=20" &gt;&gt; "$base/labflow.env"
echo "setup.sh finished, exit code of the last command: $?"</code></pre>
<p>And <code>twice.sh</code>, which runs it two times in a row and inspects the result each time:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
rm -rf ./vps
for n in 1 2; do
  echo "== run $n"
  bash setup.sh
  echo "lines in labflow.env: $(grep -c . vps/labflow.env)"
  echo "inside releases/v1:   $(ls vps/releases/v1 | tr '&#92;n' ' ')"
done</code></pre>
<pre><code class="language-bash">bash twice.sh</code></pre>
<div class="out">== run 1
setup.sh finished, exit code of the last command: 0
lines in labflow.env: 1
inside releases/v1:   
== run 2
mkdir: ./vps: File exists
setup.sh finished, exit code of the last command: 0
lines in labflow.env: 2
inside releases/v1:   v1 </div>
<p>This is real output (macOS; on Linux the <code>mkdir</code> error is worded slightly differently). Look closely at three things in run 2:</p>
<table><thead><tr><th>Command</th><th>What run 2 does</th><th>Why it hurts</th></tr></thead><tbody>
<tr><td><code>mkdir</code></td><td>fails with "File exists"</td><td>harmless error, but it trains people to ignore red text</td></tr>
<tr><td><code>ln -s</code></td><td>does <em>not</em> fail; it creates another <code>v1</code> <em>inside</em> <code>releases/v1</code></td><td><code>current</code> already points to a folder, so the new link lands in it. Silent damage</td></tr>
<tr><td><code>echo &gt;&gt;</code></td><td>adds a second line</td><td>the config file keeps growing; which line wins depends on the program reading it</td></tr>
</tbody></table>
<p>The script still ends with "exit code 0". Without <code>set -e</code>, an error in the middle slides past. With <code>set -e</code>, run 2 stops at <code>mkdir</code> and the later steps are never applied again. Neither is what you want.</p>

<h3>Why shell tasks break idempotency</h3>
<p>Moving that script into a playbook with <code>shell</code> fixes nothing. Ansible is like a housekeeper handed a slip saying "read this spell aloud": after reading it, the housekeeper has no idea what is different in the house. With <code>command</code> and <code>shell</code>, Ansible only knows that the command ran and its exit code (0 means success). So a command that ran is reported as <code>changed</code> by default, even a read-only one.</p>
<p>Save four things. The first, <code>files/migrate.sh</code>, is a fake "migration" (a step that changes the database structure): it applies once, then says there is nothing left.</p>
<pre><code class="language-bash">#!/bin/sh
# A fake migration: it applies once, afterwards there is nothing to do
flag="$1/schema_v1.done"
if [ -f "$flag" ]; then
  echo "nothing to migrate"
else
  : &gt; "$flag"
  echo "applied 1 migration"
fi</code></pre>
<p>The second is <code>bad.yml</code>:</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow release folder (shell only)
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Copy the migration script
      ansible.builtin.copy:
        src: files/migrate.sh
        dest: "{{ base }}/migrate.sh"
        mode: "0755"

    - name: Make the release folder
      ansible.builtin.shell: mkdir -p {{ base }}/releases/{{ version }}

    - name: Write the version file
      ansible.builtin.shell: echo {{ version }} &gt; {{ base }}/releases/{{ version }}/VERSION

    - name: Point current at the release
      ansible.builtin.shell: ln -s releases/{{ version }} {{ base }}/current

    - name: Set the upload limit
      ansible.builtin.shell: echo "MAX_UPLOAD_MB=20" &gt;&gt; {{ base }}/labflow.env

    - name: Run the migration
      ansible.builtin.command: sh {{ base }}/migrate.sh {{ base }}</code></pre>
<p>The third is the simulation <code>idem-sim.mjs</code> (needs <code>npm install js-yaml@4</code>). It reads the playbook itself, treats the folder <code>./fake-host</code> as the server, and <strong>really runs</strong> the shell commands of the playbook on your machine. Feed it only the files of this lesson.</p>
<pre><code class="language-javascript">// idem-sim.mjs — node idem-sim.mjs &lt;playbook.yml&gt; [--fresh] [--check] [-e key=value]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const argv = process.argv.slice(2);
const check = argv.includes('--check');
const extra = Object.fromEntries(argv.flatMap((a, i) =&gt; (a === '-e' ? [argv[i + 1].split('=')] : [])));
const [play] = yaml.load(fs.readFileSync(argv[0], 'utf8'));
// The fake server is the folder ./fake-host. Commands in the playbook REALLY run on your machine.
const vars = { ...play.vars, ...extra, base: 'fake-host' };
if (argv.includes('--fresh')) fs.rmSync(vars.base, { recursive: true, force: true });
fs.mkdirSync(vars.base, { recursive: true });

const fill = (v) =&gt; (typeof v === 'string' ? v.replace(/&#92;{&#92;{ *(&#92;w+) *&#92;}&#92;}/g, (_, k) =&gt; vars[k]) : v);
const read = (p) =&gt; (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);
const linkOf = (p) =&gt; { try { return fs.readlinkSync(p); } catch { return null; } };
const result = (changed, more = {}) =&gt; ({ changed, failed: false, stdout: '', rc: 0, ...more });

// Modules: look first, act only when the machine differs from the wish
function ensure(done, act) {
  if (done) return result(false);
  if (!check) act();
  return result(true);
}
const modules = {
  copy: ({ src, content, dest }) =&gt; {
    const wanted = content ?? read(src);
    return ensure(read(dest) === wanted, () =&gt; fs.writeFileSync(dest, wanted));
  },
  file: ({ path: p, src, dest, state }) =&gt; (state === 'directory'
    ? ensure(fs.existsSync(p), () =&gt; fs.mkdirSync(p, { recursive: true }))
    : ensure(linkOf(dest) === src, () =&gt; { fs.rmSync(dest, { force: true }); fs.symlinkSync(src, dest); })),
  lineinfile: ({ path: p, regexp, line }) =&gt; {
    const lines = (read(p) ?? '').split('&#92;n').filter(Boolean);
    const i = lines.findLastIndex((l) =&gt; new RegExp(regexp).test(l));
    return ensure(i &gt;= 0 &amp;&amp; lines[i] === line, () =&gt; {
      if (i &gt;= 0) lines[i] = line; else lines.push(line);
      fs.writeFileSync(p, &#96;&#36;{lines.join('&#92;n')}&#92;n&#96;);
    });
  },
};
// command and shell: Ansible cannot know what they did, so "it ran" means changed
function command(args) {
  const { cmd, creates, removes } = typeof args === 'string' ? { cmd: args } : args;
  if (creates &amp;&amp; fs.existsSync(fill(creates))) return result(false);
  if (removes &amp;&amp; !fs.existsSync(fill(removes))) return result(false);
  if (check) return creates || removes ? result(true) : result(false, { skipped: true });
  const run = spawnSync('sh', ['-c', fill(cmd)], { encoding: 'utf8' });
  return result(true, { rc: run.status, failed: run.status !== 0, stdout: run.stdout.trim(), stderr: run.stderr.trim() });
}
// A tiny subset of changed_when: false, 'text' in x.stdout. A list means AND.
function holds(rule, saved) {
  if (Array.isArray(rule)) return rule.every((r) =&gt; holds(r, saved));
  if (typeof rule === 'boolean') return rule;
  const m = rule.match(/^'(.*)' in (&#92;w+)&#92;.stdout$/);
  if (!m) throw new Error(&#96;rule not supported by the simulation: &#36;{rule}&#96;);
  return saved.stdout.includes(m[1]);
}

console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling');
const total = { unchanged: 0, changed: 0, failed: 0, skipped: 0, ignored: 0 };
for (const task of play.tasks) {
  const key = Object.keys(task).find((k) =&gt; k.startsWith('ansible.builtin.'));
  const name = key.split('.').pop();
  const isCommand = name === 'command' || name === 'shell';
  const args = isCommand ? task[key] : Object.fromEntries(Object.entries(task[key]).map(([k, v]) =&gt; [k, fill(v)]));
  const r = isCommand ? command(args) : modules[name](args);
  if (!r.skipped &amp;&amp; 'changed_when' in task) r.changed = holds(task.changed_when, r);
  const status = r.failed ? 'failed' : r.skipped ? 'skipped' : r.changed ? 'changed' : 'ok';
  console.log(&#96;&#36;{status.padEnd(8)} &#36;{name.padEnd(11)} &#36;{task.name}&#96;);
  if (r.failed) console.log(&#96;         stderr: &#36;{r.stderr.split('&#92;n')[0]}&#96;);
  if (r.failed &amp;&amp; task.ignore_errors) { total.ignored += 1; continue; }
  total[status === 'ok' ? 'unchanged' : status] += 1;
  if (r.failed) break;
}
console.log(&#96;RECAP    &#36;{Object.entries(total).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ')}&#96;);</code></pre>
<p>The simulation keeps these rules: modules compare before changing; a <code>command</code>/<code>shell</code> that ran reports changed; <code>creates</code>/<code>removes</code>; <code>changed_when</code>; check mode; a non-zero exit code is a failure and stops the host. It <em>ignores</em>: SSH, <code>become</code>, file permissions and ownership, handlers, Jinja2 beyond replacing a variable name, and most parameters of the real modules. Before writing your own playbook for it, read the list of limits in the Practice section at the end.</p>
<p>The fourth, <code>state.sh</code>, shows what the fake server really holds:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# What is really on the fake server now
cd fake-host || exit 1
find . -mindepth 1 | LC_ALL=C sort | while read -r f; do
  if [ -L "$f" ]; then echo "$f -&gt; $(readlink "$f")"
  elif [ -d "$f" ]; then echo "$f/"
  else echo "$f ($(grep -c . "$f") line)"
  fi
done</code></pre>
<pre><code class="language-bash">node idem-sim.mjs bad.yml --fresh
node idem-sim.mjs bad.yml
bash state.sh</code></pre>
<p>First run:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  shell       Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=1 changed=6 failed=0 skipped=0 ignored=0</div>
<p>Second run, without editing a single character:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
changed  shell       Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=2 changed=5 failed=0 skipped=0 ignored=0</div>
<p>And the state after two runs:</p>
<div class="out">./current -&gt; releases/v1
./labflow.env (2 line)
./migrate.sh (9 line)
./releases/
./releases/v1/
./releases/v1/VERSION (1 line)
./releases/v1/v1 -&gt; releases/v1
./schema_v1.done (0 line)</div>
<p>The two module tasks report <code>ok</code>. The five command tasks report <code>changed</code>, but those five words mean three different things:</p>
<table><thead><tr><th>Task</th><th>What really happened in run 2</th></tr></thead><tbody>
<tr><td>Make the folder, write the version file</td><td>the machine is unchanged, the report is wrong</td></tr>
<tr><td>Link <code>current</code>, upload limit</td><td>the machine really changed, and changed <em>wrongly</em> (<code>v1/v1</code>, two lines)</td></tr>
<tr><td>Migration</td><td>the script says there is nothing to do, Ansible still reports a change</td></tr>
</tbody></table>
<p>The recap cannot tell the three apart. That is the price of a report that has lost its meaning.</p>

<h3>The first fix: if a module exists, use the module</h3>
<p>Before typing <code>shell:</code>, ask "is there a module for this?". The common swaps:</p>
<table><thead><tr><th>You were about to type</th><th>Use the module</th><th>What the module checks</th></tr></thead><tbody>
<tr><td><code>mkdir -p</code>, <code>ln -s</code>, <code>chmod</code>, <code>rm -rf</code></td><td><code>file</code> (<code>state: directory</code>, <code>link</code>, <code>absent</code>)</td><td>existence, link target, permissions</td></tr>
<tr><td><code>echo &gt;&gt;</code>, <code>sed -i</code> for one line</td><td><code>lineinfile</code></td><td>the line matching <code>regexp</code></td></tr>
<tr><td>appending a multi-line block</td><td><code>blockinfile</code></td><td>the block between two marker lines</td></tr>
<tr><td><code>cat &gt; file</code></td><td><code>copy</code> or <code>template</code></td><td>file content</td></tr>
<tr><td><code>apt-get install</code></td><td><code>apt</code></td><td>whether the package is installed</td></tr>
<tr><td><code>useradd</code></td><td><code>user</code></td><td>the account and its attributes</td></tr>
<tr><td><code>systemctl enable --now</code></td><td><code>systemd_service</code> or <code>service</code></td><td>running, enabled</td></tr>
<tr><td><code>curl -o</code></td><td><code>get_url</code></td><td>the destination file, <code>checksum</code></td></tr>
<tr><td><code>tar -xzf</code></td><td><code>unarchive</code></td><td>destination content, or <code>creates</code></td></tr>
<tr><td><code>git clone</code></td><td><code>git</code></td><td>the commit checked out</td></tr>
</tbody></table>
<p>Rewrite it as <code>good.yml</code>:</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow release folder (modules)
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Copy the migration script
      ansible.builtin.copy:
        src: files/migrate.sh
        dest: "{{ base }}/migrate.sh"
        mode: "0755"

    - name: Make the release folder
      ansible.builtin.file:
        path: "{{ base }}/releases/{{ version }}"
        state: directory
        mode: "0755"

    - name: Write the version file
      ansible.builtin.copy:
        content: "{{ version }}&#92;n"
        dest: "{{ base }}/releases/{{ version }}/VERSION"
        mode: "0644"

    - name: Point current at the release
      ansible.builtin.file:
        src: "releases/{{ version }}"
        dest: "{{ base }}/current"
        state: link

    - name: Set the upload limit
      ansible.builtin.lineinfile:
        path: "{{ base }}/labflow.env"
        regexp: "^MAX_UPLOAD_MB="
        line: MAX_UPLOAD_MB=20
        create: true
        mode: "0640"

    - name: Run the migration
      ansible.builtin.command: sh {{ base }}/migrate.sh {{ base }}
      register: migrate
      changed_when: "'applied' in migrate.stdout"</code></pre>
<pre><code class="language-bash">node idem-sim.mjs good.yml --fresh
node idem-sim.mjs good.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  file        Make the release folder
changed  copy        Write the version file
changed  file        Point current at the release
changed  lineinfile  Set the upload limit
changed  command     Run the migration
RECAP    unchanged=1 changed=6 failed=0 skipped=0 ignored=0</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       file        Make the release folder
ok       copy        Write the version file
ok       file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0</div>
<p>Run two has no <code>changed</code> line left. The migration task is still a <code>command</code> (no module knows your own migration), but it has been taught how to report with <code>changed_when</code>, covered just below.</p>
<p>Idempotent does not mean "frozen forever". Change the target and only the related parts must change:</p>
<pre><code class="language-bash">node idem-sim.mjs good.yml -e version=v2
bash state.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
changed  file        Make the release folder
changed  copy        Write the version file
changed  file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=4 changed=3 failed=0 skipped=0 ignored=0
./current -&gt; releases/v2
./labflow.env (1 line)
./migrate.sh (9 line)
./releases/
./releases/v1/
./releases/v1/VERSION (1 line)
./releases/v2/
./releases/v2/VERSION (1 line)
./schema_v1.done (0 line)</div>
<p>The three version-related items changed, <code>current</code> moved to <code>v2</code>, the <code>v1</code> folder is still there for rolling back, and the limit is still exactly one line.</p>
<p><strong>Two places to stumble with file-editing modules.</strong> With <code>lineinfile</code>, the <code>regexp</code> must match <em>both the old line and the new one</em>. <code>^MAX_UPLOAD_MB=</code> does. If you write <code>^MAX_UPLOAD_MB=10&#36;</code> to turn 10 into 20, the first run is right; but the day you move on to 30, the file says 20, the <code>regexp</code> does not match, and per the documentation the new line is <em>added</em>: two lines that contradict each other. When several lines match, only the last one is replaced. With <code>blockinfile</code>, a custom <code>marker</code> must keep the <code>{mark}</code> placeholder; without it the documentation warns the block may be inserted again on every run.</p>
<p>Downloading a key and piping it to add a package repository, or downloading and unpacking, have modules too. File <code>repo.yml</code>:</p>
<pre><code class="language-yaml">- name: Replace download-and-pipe commands with modules
  hosts: web
  become: true
  tasks:
    - name: Make the folder to unpack into
      ansible.builtin.file:
        path: "/opt/labflow/releases/{{ version }}"
        state: directory
        mode: "0755"

    - name: Download a release archive and verify it
      ansible.builtin.get_url:
        url: "https://downloads.example.com/labflow-{{ version }}.tar.gz"
        dest: "/opt/labflow/labflow-{{ version }}.tar.gz"
        checksum: "sha256:{{ release_sha256 }}"
        mode: "0644"

    - name: Unpack it once per version
      ansible.builtin.unarchive:
        src: "/opt/labflow/labflow-{{ version }}.tar.gz"
        dest: "/opt/labflow/releases/{{ version }}"
        remote_src: true
        creates: "/opt/labflow/releases/{{ version }}/package.json"

    - name: Declare the Docker apt repository
      ansible.builtin.deb822_repository:
        name: docker
        types: deb
        uris: https://download.docker.com/linux/ubuntu
        suites: "{{ ansible_facts['distribution_release'] }}"
        components: stable
        signed_by: https://download.docker.com/linux/ubuntu/gpg
      register: docker_repo

    - name: Refresh the package index only when the repository changed
      ansible.builtin.apt:
        update_cache: true
      when: docker_repo is changed</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible; the YAML was only parsed with js-yaml) — on your machine you should see:</strong> you must pass <code>version</code> and <code>release_sha256</code> with <code>-e</code>, and replace <code>downloads.example.com</code> with the place holding your real release. <code>deb822_repository</code> exists since ansible-core 2.15, needs the <code>python3-debian</code> package on the target, and does <em>not</em> refresh the package index by itself. <strong>Done when:</strong> on the second run none of the five tasks reports <code>changed</code> (the last one is skipped).</p></div>
<p>Notice the last task: its <code>when</code> line (run condition) makes it run only when the repository just changed. That has the same trap as the handler in lesson 7.2: if the index refresh fails, the next run sees the repository "unchanged" and skips it. In that case run it once by hand, or use <code>update_cache</code> with <code>cache_valid_time</code> inside the package installation task.</p>

<h3>When you must run a command: creates, removes, changed_when, failed_when</h3>
<p>Some jobs have no module: a project-specific tool, a migration, a vendor installer. Then <em>you</em> must answer the two questions a module answers for you: "is there anything to do?" and "did what I just did change something?".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is there a module?</div><div class="lz-nsub">If so, use it and stop here.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the finished job leave a file?</div><div class="lz-nsub">Use <code>creates</code> (file exists, do not run) or <code>removes</code> (file gone, do not run).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does the command know and print it?</div><div class="lz-nsub"><code>register</code> the result, write <code>changed_when</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is it read-only?</div><div class="lz-nsub"><code>changed_when: false</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">None of the above?</div><div class="lz-nsub">Check first, then act, print a word when you acted, and catch that word with <code>changed_when</code>.</div></div></div>
</div>
<p>First, a distinction: <code>command</code> runs a program directly, <em>without a shell</em>, so <code>|</code>, <code>&gt;&gt;</code>, <code>&amp;&amp;</code> have no effect. <code>shell</code> hands the whole line to <code>/bin/sh</code>. Choose <code>command</code> by default; use <code>shell</code> only when you truly need a pipe, a redirect or an <code>if</code>.</p>
<p><code>creates</code> and <code>removes</code> are evaluated <em>before</em> running. <code>changed_when</code> and <code>failed_when</code> are evaluated <em>after</em> running, on the <code>register</code>ed result. Save <code>guarded.yml</code>, the version that keeps commands but fences them:</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow release folder (guarded commands)
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Copy the migration script
      ansible.builtin.copy:
        src: files/migrate.sh
        dest: "{{ base }}/migrate.sh"
        mode: "0755"

    - name: Make the release folder
      ansible.builtin.command:
        cmd: mkdir -p {{ base }}/releases/{{ version }}
        creates: "{{ base }}/releases/{{ version }}"

    - name: Write the version file
      ansible.builtin.shell:
        cmd: echo {{ version }} &gt; {{ base }}/releases/{{ version }}/VERSION
        creates: "{{ base }}/releases/{{ version }}/VERSION"

    - name: Point current at the release
      ansible.builtin.shell: |
        if [ "$(readlink {{ base }}/current)" != "releases/{{ version }}" ]; then
          ln -sfn releases/{{ version }} {{ base }}/current
          echo relinked
        fi
      register: link
      changed_when: "'relinked' in link.stdout"

    - name: Set the upload limit
      ansible.builtin.shell: |
        set -e
        f="{{ base }}/labflow.env"
        if ! grep -q "^MAX_UPLOAD_MB=" "$f" 2&gt;/dev/null; then
          echo "MAX_UPLOAD_MB=20" &gt;&gt; "$f"
          echo updated
        elif grep "^MAX_UPLOAD_MB=" "$f" | grep -qvxF "MAX_UPLOAD_MB=20"; then
          sed "s/^MAX_UPLOAD_MB=.*/MAX_UPLOAD_MB=20/" "$f" &gt; "$f.tmp"
          cat "$f.tmp" &gt; "$f"
          rm "$f.tmp"
          echo updated
        fi
      register: limit
      changed_when: "'updated' in limit.stdout"

    - name: Run the migration
      ansible.builtin.command: sh {{ base }}/migrate.sh {{ base }}
      register: migrate
      changed_when: "'applied' in migrate.stdout"</code></pre>
<pre><code class="language-bash">node idem-sim.mjs guarded.yml --fresh
node idem-sim.mjs guarded.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  command     Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=1 changed=6 failed=0 skipped=0 ignored=0</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       command     Make the release folder
ok       shell       Write the version file
ok       shell       Point current at the release
ok       shell       Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0</div>
<p>The upload limit task has to handle three situations, not just "is that exact line there":</p>
<table><thead><tr><th>In <code>labflow.env</code></th><th>What the guard does</th><th>Reports</th></tr></thead><tbody>
<tr><td>no <code>MAX_UPLOAD_MB=</code> line (or no file yet)</td><td>appends one line</td><td><code>changed</code></td></tr>
<tr><td>the line exists with another value, say 10</td><td><em>replaces</em> that line</td><td><code>changed</code></td></tr>
<tr><td>already 20</td><td>nothing</td><td><code>ok</code></td></tr>
</tbody></table>
<p>A guard like <code>grep -qxF "MAX_UPLOAD_MB=20" || echo &gt;&gt;</code> is very common but only right for the first and last rows: on a file that says 10, it appends a second line contradicting the old one. Try exactly that situation, playing the person who edited by hand:</p>
<pre><code class="language-bash">echo "MAX_UPLOAD_MB=10" &gt; fake-host/labflow.env
node idem-sim.mjs guarded.yml
cat fake-host/labflow.env
node idem-sim.mjs guarded.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       command     Make the release folder
ok       shell       Write the version file
ok       shell       Point current at the release
changed  shell       Set the upload limit
ok       command     Run the migration
RECAP    unchanged=6 changed=1 failed=0 skipped=0 ignored=0
MAX_UPLOAD_MB=20
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       command     Make the release folder
ok       shell       Write the version file
ok       shell       Point current at the release
ok       shell       Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0</div>
<p>On the first run only the upload limit task reports <code>changed</code>, the file still has one line and is back to 20; the next run is quiet. <code>set -e</code> at the top of the block makes the task turn red if <code>sed</code> fails, instead of printing <code>updated</code>.</p>
<p>Also <code>changed=0</code>, like the module version, but the two are not equal: this guard does not set the file mode, and if the last line of the file has no newline, <code>echo &gt;&gt;</code> glues the new text onto the end of it. Editing one configuration line is a job for <code>lineinfile</code>. But compare the length: those <code>if</code> blocks are things you write, review and debug yourself. <code>guarded.yml</code> is the option when there is no other road; <code>good.yml</code> is the default.</p>
<p><code>failed_when</code> redefines what "broken" means. Example, creating a database: if it already exists, <code>createdb</code> returns an error, but for us that is an acceptable outcome. <code>become_user: postgres</code> means run this task as the <code>postgres</code> account instead of root.</p>
<pre><code class="language-yaml">- name: A command with its own idea of success
  hosts: web
  become: true
  tasks:
    - name: Create the database if it is missing
      ansible.builtin.command: createdb labflow
      become_user: postgres
      register: createdb
      changed_when: createdb.rc == 0
      failed_when:
        - createdb.rc != 0
        - "'already exists' not in createdb.stderr"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible and no PostgreSQL target) — on your machine you should see:</strong> <code>changed</code> the first time, <code>ok</code> the second time even though the command returns an error code. A list of conditions in <code>failed_when</code> (and <code>changed_when</code>) is joined with <strong>AND</strong>: it counts as failed only when the exit code is not 0 <em>and</em> the reason is not "already exists". For OR, write one string containing <code>or</code>. <strong>Done when:</strong> with PostgreSQL stopped, the task turns red. In a real project the <code>community.postgresql</code> collection has a <code>postgresql_db</code> module, so prefer it.</p></div>
<p>Guards also affect <code>--check</code> (the dry run). Per the documentation, <code>command</code> supports check mode only when <code>creates</code> or <code>removes</code> is given:</p>
<pre><code class="language-bash">node idem-sim.mjs guarded.yml --fresh --check</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  command     Make the release folder
changed  shell       Write the version file
skipped  shell       Point current at the release
skipped  shell       Set the upload limit
skipped  command     Run the migration
RECAP    unchanged=1 changed=3 failed=0 skipped=3 ignored=0</div>
<p>The three <code>skipped</code> tasks are three places where the dry run <em>can tell you nothing</em>. "Check mode saw no change" does not mean "the real run will change nothing".</p>

<h3>Three ways to fool yourself while the board stays green</h3>
<p>A wrong guard is worse than none, because it reassures you. <code>traps.yml</code> packs three mistakes. The line <code>ignore_errors: true</code> (carry on although the task failed) is there only so one run shows all three:</p>
<pre><code class="language-yaml">- name: Three ways to lie to yourself
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Unpack a tool (breaks half way)
      ansible.builtin.shell:
        cmd: mkdir -p {{ base }}/tool &amp;&amp; cp {{ base }}/missing.bin {{ base }}/tool/run
        creates: "{{ base }}/tool"
      ignore_errors: true

    - name: Record the installed release
      ansible.builtin.shell:
        cmd: echo {{ version }} &gt; {{ base }}/installed
        creates: "{{ base }}/installed"

    - name: Add a hosts entry quietly
      ansible.builtin.shell: echo "10.0.0.5 db.internal" &gt;&gt; {{ base }}/hosts.extra
      changed_when: false</code></pre>
<pre><code class="language-bash">node idem-sim.mjs traps.yml --fresh
node idem-sim.mjs traps.yml -e version=v2
bash state.sh
echo "installed says: $(cat fake-host/installed)"</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
failed   shell       Unpack a tool (breaks half way)
         stderr: cp: fake-host/missing.bin: No such file or directory
changed  shell       Record the installed release
ok       shell       Add a hosts entry quietly
RECAP    unchanged=2 changed=1 failed=0 skipped=0 ignored=1</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       shell       Unpack a tool (breaks half way)
ok       shell       Record the installed release
ok       shell       Add a hosts entry quietly
RECAP    unchanged=4 changed=0 failed=0 skipped=0 ignored=0
./hosts.extra (2 line)
./installed (1 line)
./tool/
installed says: v1</div>
<p>Run two is perfectly green, <code>changed=0</code>. The machine, however:</p>
<ul>
<li><strong>A half-finished install counts as done.</strong> The folder <code>tool/</code> was created before the copy step failed. <code>creates</code> sees the folder and skips forever; the tool is never installed. Fix: point <code>creates</code> at <em>the thing that appears last</em>, once everything succeeded (here <code>tool/run</code>), and write to a temporary file before renaming.</li>
<li><strong>The upgrade never happens.</strong> <code>version=v2</code> was passed but the file still says <code>v1</code>, because <code>creates</code> only asks "does the file exist", not "is the content right". Fix: put the version into the path, or use <code>copy</code> with <code>content</code>.</li>
<li><strong><code>changed_when: false</code> lies.</strong> <code>hosts.extra</code> now has two lines, yet the report says nothing changed. <code>false</code> is only for commands that really are read-only.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>changed_when: false</code> until the recap reads 0.</strong> That removes the warning lamp, it does not repair the engine. For every task still yellow, answer first: does it really change the machine? If so, fix what it does; only if not, fix what it reports.</p></div>

<h3>Two other costs of shell: swallowed errors and injected commands</h3>
<p><strong>Swallowed errors.</strong> In a pipeline <code>a | b</code>, the exit code belongs to the last command. Try a backup whose source file does not exist (<code>pipe.sh</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A pipeline returns the exit code of its LAST command
sh -c 'cat no-such-dump.sql | gzip &gt; backup.sql.gz'
echo "plain sh:      exit code $?"
bash -c 'set -o pipefail; cat no-such-dump.sql | gzip &gt; backup.sql.gz'
echo "with pipefail: exit code $?"
echo "backup file size after both: $(wc -c &lt; backup.sql.gz | tr -d ' ') bytes"
rm -f backup.sql.gz</code></pre>
<pre><code class="language-bash">bash pipe.sh</code></pre>
<div class="out">cat: no-such-dump.sql: No such file or directory
plain sh:      exit code 0
cat: no-such-dump.sql: No such file or directory
with pipefail: exit code 1
backup file size after both: 20 bytes</div>
<p>With plain <code>sh</code>, the "backup succeeded" and left a compressed file with nothing in it. <code>set -o pipefail</code> makes the whole pipe fail when one stage fails. In Ansible, put <code>set -o pipefail</code> on the first line of the <code>shell</code> block and set <code>executable: /bin/bash</code>, because <code>/bin/sh</code> on Ubuntu is not bash. The <code>risky-shell-pipe</code> rule of <code>ansible-lint</code> catches exactly this.</p>
<p><strong>The attacker's view.</strong> A variable pasted into a shell string is read by the shell as <em>code</em>. Variables can come from an inventory, from a form in a tool that launches playbooks, from a Git branch name. A harmless demo, <code>inject.mjs</code>, which only creates files in a temporary folder:</p>
<pre><code class="language-javascript">// inject.mjs — the same variable, once pasted into a shell string, once passed as one argument
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inject-'));
const folder = 'reports; touch OWNED'; // imagine this came from a form or an inventory file
const list = () =&gt; fs.readdirSync(dir).sort().map((n) =&gt; JSON.stringify(n)).join(', ');
try {
  execFileSync('sh', ['-c', &#96;mkdir -p &#36;{folder}&#96;], { cwd: dir });
  console.log(&#96;shell string:    &#36;{list()}&#96;);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  execFileSync('mkdir', ['-p', folder], { cwd: dir });
  console.log(&#96;one argument:    &#36;{list()}&#96;);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node inject.mjs</code></pre>
<div class="out">shell string:    "OWNED", "reports"
one argument:    "reports; touch OWNED"</div>
<p>Through a shell, the <code>;</code> splits off a second command and the file <code>OWNED</code> appears. Passed as a single argument, the whole string is just an odd folder name. With <code>become: true</code>, that "second command" runs as root. Defence: use modules; if you must run a command, use <code>command</code> with <code>argv</code> (a list of arguments); if you are forced to use <code>shell</code>, write <code>{{ var_name | quote }}</code> as the <code>shell</code> module documentation advises.</p>

<h3>The gate: the second run must say changed=0</h3>
<p>Do not trust your eyes. Let the machine run twice and grade itself. Save <code>check-idempotent.sh</code>; it accepts any command that runs a playbook:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./check-idempotent.sh &lt;command that runs the playbook&gt;
set -euo pipefail
export ANSIBLE_NOCOLOR=1

echo "== run 1: apply"
"$@"

echo "== run 2: must change nothing"
rc=0
out=$("$@" 2&gt;&amp;1) || rc=$?
printf '%s&#92;n' "$out"

if [ "$rc" -ne 0 ]; then echo "FAIL: run 2 exited with $rc"; exit 1; fi
if ! grep -q 'changed=' &lt;&lt;&lt;"$out"; then echo "FAIL: no recap found"; exit 1; fi
# The space or start of line matters: "unchanged=6" also contains "changed=6"
if grep -Eq '(^|[[:space:]])(changed|failed|unreachable)=[1-9]' &lt;&lt;&lt;"$out"; then
  echo "FAIL: the playbook is not idempotent"
  exit 1
fi
echo "PASS: second run changed=0"</code></pre>
<pre><code class="language-bash">chmod +x check-idempotent.sh
rm -rf fake-host
./check-idempotent.sh node idem-sim.mjs bad.yml; echo "exit code: $?"
rm -rf fake-host
./check-idempotent.sh node idem-sim.mjs good.yml; echo "exit code: $?"</code></pre>
<p>With <code>bad.yml</code> (run 1 cut off):</p>
<div class="out">…
== run 2: must change nothing
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
changed  shell       Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=2 changed=5 failed=0 skipped=0 ignored=0
FAIL: the playbook is not idempotent
exit code: 1</div>
<p>With <code>good.yml</code>:</p>
<div class="out">…
== run 2: must change nothing
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       file        Make the release folder
ok       copy        Write the version file
ok       file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0
PASS: second run changed=0
exit code: 0</div>
<p>A true story from writing this lesson: the first version of the script searched for <code>changed=[1-9]</code> without requiring a space before it, and <em>failed the good playbook too</em>:</p>
<div class="out">…
== run 2: must change nothing
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       file        Make the release folder
ok       copy        Write the version file
ok       file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0
FAIL: the playbook is not idempotent
exit code: 1</div>
<p>That is because <code>unchanged=7</code> (the way the simulation counts) contains <code>changed=7</code>. Lesson: a gate is code too; test it with a case that must pass <em>and</em> a case that must fail.</p>
<p>On your virtual machine, reuse <code>inventory.yml</code> from lesson 7.2 and put the YAML files and the <code>files/</code> folder next to it:</p>
<pre><code class="language-bash">ansible-playbook -i inventory.yml good.yml --syntax-check
./check-idempotent.sh ansible-playbook -i inventory.yml good.yml
ansible web -i inventory.yml -b -m ansible.builtin.command -a "ls -l /opt/labflow /opt/labflow/releases/v1"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> run 1 with many <code>changed</code>; run 2 with a <code>PLAY RECAP</code> line showing <code>changed=0 unreachable=0 failed=0</code> and the script printing <code>PASS</code>. Repeating it with <code>bad.yml</code> on a clean virtual machine must give <code>FAIL</code>. If sudo asks for a password, add <code>-K</code> at the end of the command (the playbook runs twice, so you may be asked twice). <strong>Done when:</strong> <code>good.yml</code> passes and <code>releases/v1</code> holds no nested <code>v1</code> link.</p></div>
<p>The ready-made tool for this with roles is <strong>Molecule</strong>: its default test sequence has an <code>idempotence</code> step (you will study it in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">lesson 8.3</a>). A deliberately non-idempotent task can carry the tag <code>molecule-idempotence-notest</code> so that step skips it; use it sparingly and write down why. <code>ansible-lint</code> reads the code without running it: the rules <code>no-changed-when</code>, <code>command-instead-of-module</code> and <code>command-instead-of-shell</code> point straight at the mistakes of this lesson.</p>
<table><thead><tr><th><code>changed=0</code> proves</th><th><code>changed=0</code> does NOT prove</th></tr></thead><tbody>
<tr><td>the tasks reported that they changed nothing</td><td>that the report is honest (see <code>traps.yml</code>)</td></tr>
<tr><td>rerunning with the same input is quiet</td><td>that the machine is right: a service may still run old config (lost handler, lesson 7.2)</td></tr>
<tr><td>the tasks do not pile up on each other</td><td>that changing a variable changes the machine; to know, try a change such as <code>-e version=v2</code></td></tr>
</tbody></table>
<p><strong>What if the job really must happen every time?</strong> Taking a backup or calling an API to send a notice is an <em>action</em>, not a state. Do not force it. Move it to its own clearly named playbook, or add a condition so it runs only on request; and let it report <code>changed</code> truthfully. Also be careful with <code>state: latest</code> in <code>apt</code>: quiet on a rerun today, but when the repository gets a new version next week the same playbook upgrades the server.</p>

<h3>For cuongthai.com: check-before-act applies outside Ansible too</h3>
<p>On 19–20/08/2026, several work sessions released this site's desktop app at the same time: 11 version bumps in 4.5 hours, some versions bumped and never published, one version built twice onto the same release. GitHub Actions <code>concurrency:</code> only queues runs; it does not block duplicate work. The fix has the spirit of this lesson: one release script that <em>checks before acting</em> (no build running, version never published), checks the file list <em>after building</em>, and a second guard inside the workflow that refuses to build over a published release.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Before</span><span class="lz-v">"Has this been done, or is it being done?" — the counterpart of <code>creates</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Act</span><span class="lz-v">A single path to perform it.</span></div>
<div class="lz-layer"><span class="lz-k">After</span><span class="lz-v">"Is the result complete and right?" — the part <code>creates</code> does not do for you.</span></div>
</div>
<div class="note-ct"><p><strong>When you do not need this yet:</strong> this site has one VPS, Docker Compose and a hand-run deploy script; that part does not need Ansible just to "be idempotent". For a one-off job done by hand, a shell command is enough. It pays off when the work will be repeated: rebuilding after an incident, a second server, a second operator, or a scheduled run. And remember the limits: idempotency does not remove things you deleted from the playbook, nor does it stop two people running it at once.</p></div>

<h3>How teams do it at work</h3>
<p>In your first week on an outsourcing project, a task often given to an intern is "this playbook is yellow on every run, please clean it up". Work in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run twice on a test machine</span><span class="lz-d">Write down the tasks still changed in run 2.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Classify each task</span><span class="lz-d">A real change, or only a wrong report?</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Fix one task at a time</span><span class="lz-d">Module first, guarded command second. Small PRs are easy to review.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Test a change too</span><span class="lz-d">Edit by hand on the test machine, rerun: it must be put back, then the next run is quiet.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Lock it in CI</span><span class="lz-d">ansible-lint and the idempotence step keep the problem from returning.</span></div>
</div>
<p>In the PR description, paste the two <code>PLAY RECAP</code> lines (mask host names if the client asks). Reviewers ask most about <code>changed_when</code>: add a line saying what the command prints when it changes and when it does not, and how you checked. The text a tool prints may differ in a later version, so this is a spot that breaks silently.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "What does idempotent mean in Ansible? How do you check it?"</strong><br>
Sample answer: "Rerunning with the same input changes nothing more and reports exactly that. I run twice; the second run must show <code>changed=0</code>."<br>
Follow-up: "Is <code>changed=0</code> enough?" — no, <code>changed_when</code> can lie; you also verify the result on the machine.<br>
Common mistake: "the second run has no error, so it is fine".</p>
<p><strong>2. (Fresher) "Why is <code>shell</code> always changed? How do you fix it?"</strong><br>
Sample answer: "Ansible does not know what the command does, only that it ran. I switch to a module; without one I use <code>creates</code>/<code>removes</code> or <code>register</code> with <code>changed_when</code>."<br>
Follow-up: "How does <code>creates</code> differ from <code>changed_when</code>?" — <code>creates</code> decides whether to run; <code>changed_when</code> only changes the report after it ran.<br>
Common mistake: putting <code>changed_when: false</code> on every task.</p>
<p><strong>3. (1–2 years) "A task with <code>creates</code> says ok but the software is not on the machine. Why?"</strong><br>
Sample answer: "The marker appeared before the job completed, and a failed run left it behind. I move <code>creates</code> to the final product, or write to a temporary name and rename."<br>
Follow-up: "And on a version upgrade?" — the marker path must contain the version.<br>
Common mistake: blaming the fact cache.</p>
<p><strong>4. (3+ years) "You inherit a repository with 40 <code>shell</code> tasks. How do you improve it without breaking production?"</strong><br>
Sample answer: "No rewrite in one go. I run twice on a test machine to get the list, prioritise tasks that really change things and root tasks fed by outside variables, replace small groups, compare machine state before and after, then turn on lint and idempotence in CI for the clean part."<br>
Follow-up: "Why might the new module change something the old shell did not?" — a module also applies permissions and ownership from its parameters; look at <code>--check --diff</code> first.<br>
Common mistake: promising to replace everything in one PR.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout warn"><p><strong>Read before writing <code>mine.yml</code>: the simulation understands only a very small part of Ansible.</strong></p>
<table><thead><tr><th>Part</th><th>You can write</th><th>Anything else</th></tr></thead><tbody>
<tr><td>Module name</td><td>the full <code>ansible.builtin.*</code> form: <code>copy</code>, <code>file</code>, <code>lineinfile</code>, <code>command</code>, <code>shell</code></td><td>the script crashes (<code>blockinfile</code>, or the short <code>shell:</code>)</td></tr>
<tr><td><code>file</code></td><td><code>state: directory</code> with <code>path</code>; <code>state: link</code> with <code>src</code> and <code>dest</code></td><td>crashes (<code>state: absent</code>, a link using <code>path</code>)</td></tr>
<tr><td><code>lineinfile</code></td><td><code>path</code>, <code>regexp</code>, <code>line</code></td><td>without <code>regexp</code> the simulation overwrites the last line, unlike real Ansible</td></tr>
<tr><td><code>command</code>/<code>shell</code></td><td>one string, or <code>cmd</code>, <code>creates</code>, <code>removes</code> directly under the module name</td><td><code>argv</code> does not run; an <code>args:</code> block is ignored</td></tr>
<tr><td><code>changed_when</code></td><td><code>true</code>, <code>false</code>, <code>"'text' in x.stdout"</code>, or a list of those</td><td>crashes (<code>x.rc == 0</code>, <code>not in</code>)</td></tr>
</tbody></table>
<p>More dangerous than a crash are the places where the simulation <strong>silently lets things through</strong>:</p>
<ul>
<li><code>create: true</code> is ignored: the simulation always creates the file. In real Ansible, <code>lineinfile</code> does not create it by default and fails when <code>labflow.env</code> does not exist yet. A new file <strong>needs</strong> <code>create: true</code>.</li>
<li><code>when</code>, <code>failed_when</code> and <code>loop</code> are not processed; the variable name after <code>register</code> is not checked.</li>
<li><code>command</code> still goes through a shell in the simulation, so <code>|</code> and <code>&gt;&gt;</code> "work" here but not in real Ansible.</li>
</ul>
<p>A correct example for a new file (a different key from the exercise):</p>
<pre><code class="language-yaml">- name: Set the log level
  ansible.builtin.lineinfile:
    path: "{{ base }}/app.env"
    regexp: "^LOG_LEVEL="
    line: LOG_LEVEL=info
    create: true</code></pre>
<p>So a PASS in the simulation does not yet mean the playbook works with Ansible.</p></div>
<div class="callout ok"><ol>
<li>Create <code>~/iac-lab/ansible73</code> with <code>setup.sh</code>, <code>twice.sh</code>, <code>files/migrate.sh</code>, <code>bad.yml</code>, <code>good.yml</code>, <code>idem-sim.mjs</code>, <code>state.sh</code>, <code>check-idempotent.sh</code>; run <code>npm install js-yaml@4</code> and <code>bash twice.sh</code>.</li>
<li>Run <code>bad.yml</code> twice (the first time with <code>--fresh</code>), run <code>bash state.sh</code>, and point out what is wrong.</li>
<li>Copy <code>bad.yml</code> to <code>mine.yml</code> and fix each task. <em>Do not look</em> at <code>good.yml</code> yet. Each time you grade it, delete the fake server first and then run the gate, until it passes: <code>rm -rf fake-host</code>, then <code>./check-idempotent.sh node idem-sim.mjs mine.yml</code>. You must delete it because correct modules <em>do not clean up</em> what a wrong run left behind: the nested <code>v1/v1</code> link from step 2 and the repeated <code>MAX_UPLOAD_MB=20</code> line stay there even when <code>mine.yml</code> is right.</li>
<li>Run <code>node idem-sim.mjs mine.yml -e version=v2</code> then <code>bash state.sh</code>: <code>current</code> must point to <code>v2</code>.</li>
<li>If you have a clean virtual machine, run the gate with the real <code>ansible-playbook</code>.</li>
</ol><p><strong>Done when:</strong> after <code>rm -rf fake-host</code>, <code>./check-idempotent.sh node idem-sim.mjs mine.yml</code> prints <code>PASS: second run changed=0</code>; <code>state.sh</code> shows no <code>v1/v1</code> line and <code>labflow.env</code> has exactly 1 line; no task uses <code>changed_when: false</code> to hide a real change.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Idempotent</span><span class="v">Same input, a rerun changes nothing and says so.</span></div>
<div class="kv"><span class="k">creates</span><span class="v">If the file exists, the command does not run.</span></div>
<div class="kv"><span class="k">removes</span><span class="v">If the file is gone, the command does not run.</span></div>
<div class="kv"><span class="k">register</span><span class="v">Saves the exit code and output of a task in a variable.</span></div>
<div class="kv"><span class="k">changed_when / failed_when</span><span class="v">Conditions evaluated after the command ran, redefining changed and failed.</span></div>
<div class="kv"><span class="k">pipefail</span><span class="v">Shell option that fails the whole pipeline when one stage fails.</span></div>
<div class="kv"><span class="k">Command injection</span><span class="v">Data being read by the shell as code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Idempotency means no further change to the state <em>and</em> an honest report.</li>
<li>With <code>command</code>/<code>shell</code>, Ansible cannot see what changed, so a command that ran counts as changed by default.</li>
<li>Use a module when one exists; otherwise fence with <code>creates</code>/<code>removes</code> or <code>changed_when</code>/<code>failed_when</code>.</li>
<li>Wrong guards (early marker, missing version, careless <code>changed_when: false</code>) produce a false green.</li>
<li>The gate is a second run with <code>changed=0</code>, plus one test of a change and a check of the real result.</li>
<li>Shell also swallows errors in pipes and opens the door to command injection.</li>
</ul>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4 — Variables, facts, Jinja2 templates</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">8.3 — Molecule</a> · the same idea on the application side: <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 — retries and idempotency</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/command_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Ansible — command module</span><span class="lc-sub">creates, removes, argv, check mode.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/shell_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Ansible — shell module</span><span class="lc-sub">When a shell is needed and how to quote variables.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_error_handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Ansible — Error handling</span><span class="lc-sub">changed_when, failed_when and how lists are combined.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/lineinfile_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Ansible — lineinfile module</span><span class="lc-sub">How regexp decides between replacing and appending.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/projects/lint/rules/no-changed-when/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">ansible-lint — no-changed-when</span><span class="lc-sub">The static rule for command tasks that cannot report honestly.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/projects/molecule/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Molecule — configuration</span><span class="lc-sub">The default test sequence, including idempotence.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Tính idempotent</span>
<h2>Một playbook chỉ đáng tin khi chạy lần thứ hai mà không đổi gì, và task shell là chỗ lời hứa đó hay gãy nhất</h2>
<p class="lead">Vì sao cùng một playbook, task dùng module chạy lại thì yên, còn task <code>shell</code> lần nào cũng báo đổi, thậm chí âm thầm làm hỏng máy? Học xong bài này bạn thay được lệnh shell bằng module, dùng đúng <code>creates</code>, <code>changed_when</code>, <code>failed_when</code>, và dựng một cổng kiểm "lần chạy thứ hai phải <code>changed=0</code>".</p>
<p>Cần có: playbook và handler ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">bài 7.2</a>, inventory ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">bài 7.1</a>, máy ảo ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22+. Máy soạn bài <strong>không có Ansible</strong>. Script bash và Node trong bài <strong>chạy thật</strong>; hành vi của playbook được <strong>mô phỏng</strong> (output có dòng MÔ PHỎNG); lệnh <code>ansible-playbook</code> là lệnh <strong>cho bạn gõ</strong>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-16-1-dung-may">Linux &amp; Bash 16.1 — dựng VPS mới bằng script chạy lại không hỏng</a>: một script dựng máy phải chạy lại được.</p></div>
<p>Khái niệm idempotent bạn đã gặp ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-1-1-khai-bao">bài 1.1</a> của khoá này: làm một lần hay nhiều lần, trạng thái cuối như nhau. Bài này đi vào Ansible: công cụ <em>biết</em> mình có đổi gì hay không bằng cách nào, và khi nào nó không biết.</p>

<h3>Chạy hai lần: hai lời hứa chứ không phải một</h3>
<p>Liên tưởng: nút "tắt bếp" bấm mười lần thì bếp vẫn tắt. Nút "tăng lửa một nấc" bấm mười lần thì cháy nồi. Việc tự động hoá bạn viết nên giống nút thứ nhất: nói <em>trạng thái muốn có</em>, không nói <em>bước phải cộng thêm</em>.</p>
<p>Trong Ansible, "idempotent" gồm hai lời hứa. Người mới thường chỉ nghĩ tới lời đầu:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Trạng thái cuối</span><span class="v">Chạy lần hai, máy giống hệt sau lần một: không thêm dòng, không thêm tệp, không khởi động lại gì.</span></div>
<div class="kv"><span class="k">Báo cáo trung thực</span><span class="v">Lần hai Ansible nói <code>changed=0</code>. Có đổi thì báo <code>changed</code>, không đổi thì báo <code>ok</code>.</span></div>
</div>
<p>Lời hứa thứ hai quan trọng vì <code>changed</code> là tín hiệu: handler dựa vào nó để reload (bài 7.2), người trực dựa vào nó để biết máy vừa bị đụng. Một playbook lúc nào cũng "5 changed" thì ngày có thay đổi thật, con số 6 không ai để ý.</p>
<p>Module làm được cả hai nhờ đi theo một vòng bốn bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc máy</span><span class="lz-d">Thư mục có chưa? Dòng đó đang ghi gì? Liên kết trỏ đâu?</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">So với mong muốn</span><span class="lz-d">Tham số của task là ảnh món ăn mẫu.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chỉ sửa chỗ lệch</span><span class="lz-d">Giống rồi thì không làm gì.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Báo ok hoặc changed</span><span class="lz-d">Kết quả của bước 2 chính là câu trả lời.</span></div>
</div>
<p>Tài liệu Ansible nói phần lớn module kiểm xem trạng thái đích đã đạt chưa trước khi làm, và cũng nói rõ: <em>không phải playbook nào, module nào cũng hành xử như vậy</em>. Idempotent là thứ phải kiểm, không phải thứ được tặng kèm khi bạn dùng Ansible.</p>

<h3>Chạy thật: một script dựng thư mục, chạy hai lần</h3>
<p>Tạo thư mục <code>~/iac-lab/ansible73</code>. Đây là kiểu script ai cũng viết lần đầu: tạo thư mục ứng dụng, thư mục bản phát hành, liên kết <code>current</code> trỏ vào bản đang chạy, và thêm một dòng cấu hình. Lưu <code>setup.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Script "dựng máy" mà phần lớn chúng ta viết đầu tiên
base=./vps
mkdir "$base"
mkdir -p "$base/releases/v1"
ln -s releases/v1 "$base/current"
echo "MAX_UPLOAD_MB=20" &gt;&gt; "$base/labflow.env"
echo "setup.sh finished, exit code of the last command: $?"</code></pre>
<p>Và <code>twice.sh</code> để chạy nó hai lần liền, mỗi lần soi lại kết quả:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
rm -rf ./vps
for n in 1 2; do
  echo "== run $n"
  bash setup.sh
  echo "lines in labflow.env: $(grep -c . vps/labflow.env)"
  echo "inside releases/v1:   $(ls vps/releases/v1 | tr '&#92;n' ' ')"
done</code></pre>
<pre><code class="language-bash">bash twice.sh</code></pre>
<div class="out">== run 1
setup.sh finished, exit code of the last command: 0
lines in labflow.env: 1
inside releases/v1:   
== run 2
mkdir: ./vps: File exists
setup.sh finished, exit code of the last command: 0
lines in labflow.env: 2
inside releases/v1:   v1 </div>
<p>Đây là output thật (macOS; trên Linux câu báo lỗi của <code>mkdir</code> viết khác một chút). Đọc kỹ ba chuyện ở lần chạy 2:</p>
<table><thead><tr><th>Lệnh</th><th>Lần 2 làm gì</th><th>Vì sao nguy hiểm</th></tr></thead><tbody>
<tr><td><code>mkdir</code></td><td>báo lỗi "File exists"</td><td>lỗi vô hại, nhưng làm người ta quen bỏ qua chữ đỏ</td></tr>
<tr><td><code>ln -s</code></td><td><em>không</em> lỗi, tạo thêm <code>v1</code> <em>bên trong</em> <code>releases/v1</code></td><td><code>current</code> đã trỏ vào một thư mục nên liên kết mới rơi vào trong đó. Hỏng im lặng</td></tr>
<tr><td><code>echo &gt;&gt;</code></td><td>thêm dòng thứ hai</td><td>tệp cấu hình dài dần; chương trình đọc dòng nào là tuỳ chương trình</td></tr>
</tbody></table>
<p>Script vẫn kết thúc với "exit code 0". Không có <code>set -e</code>, lỗi ở giữa bị trôi qua. Có <code>set -e</code> thì lần 2 dừng ngay ở <code>mkdir</code>, và các bước sau không bao giờ được chạy lại. Cả hai đều không phải điều bạn muốn.</p>

<h3>Vì sao task shell phá tính idempotent</h3>
<p>Bê script đó vào playbook bằng <code>shell</code> không chữa được gì. Ansible giống người quản gia được đưa một mảnh giấy ghi "đọc to câu thần chú này": đọc xong, quản gia không biết nhà có gì khác đi. Với <code>command</code> và <code>shell</code>, Ansible chỉ biết lệnh có chạy và mã thoát (0 là thành công). Vì vậy lệnh nào đã chạy là mặc định báo <code>changed</code>, kể cả lệnh chỉ đọc.</p>
<p>Lưu bốn thứ sau. Tệp thứ nhất <code>files/migrate.sh</code> là một "migration" giả (bước đổi cấu trúc cơ sở dữ liệu): lần đầu áp dụng, các lần sau nói không còn gì.</p>
<pre><code class="language-bash">#!/bin/sh
# Migration giả: áp dụng một lần, sau đó không còn gì để làm
flag="$1/schema_v1.done"
if [ -f "$flag" ]; then
  echo "nothing to migrate"
else
  : &gt; "$flag"
  echo "applied 1 migration"
fi</code></pre>
<p>Tệp thứ hai <code>bad.yml</code>:</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow release folder (shell only)
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Copy the migration script
      ansible.builtin.copy:
        src: files/migrate.sh
        dest: "{{ base }}/migrate.sh"
        mode: "0755"

    - name: Make the release folder
      ansible.builtin.shell: mkdir -p {{ base }}/releases/{{ version }}

    - name: Write the version file
      ansible.builtin.shell: echo {{ version }} &gt; {{ base }}/releases/{{ version }}/VERSION

    - name: Point current at the release
      ansible.builtin.shell: ln -s releases/{{ version }} {{ base }}/current

    - name: Set the upload limit
      ansible.builtin.shell: echo "MAX_UPLOAD_MB=20" &gt;&gt; {{ base }}/labflow.env

    - name: Run the migration
      ansible.builtin.command: sh {{ base }}/migrate.sh {{ base }}</code></pre>
<p>Tệp thứ ba là mô phỏng <code>idem-sim.mjs</code> (cần <code>npm install js-yaml@4</code>). Nó đọc chính playbook, coi thư mục <code>./fake-host</code> là máy chủ, và <strong>chạy thật</strong> các lệnh shell trong playbook trên máy bạn. Chỉ đưa cho nó các tệp của bài này.</p>
<pre><code class="language-javascript">// idem-sim.mjs — node idem-sim.mjs &lt;tệp playbook.yml&gt; [--fresh] [--check] [-e key=value]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const argv = process.argv.slice(2);
const check = argv.includes('--check');
const extra = Object.fromEntries(argv.flatMap((a, i) =&gt; (a === '-e' ? [argv[i + 1].split('=')] : [])));
const [play] = yaml.load(fs.readFileSync(argv[0], 'utf8'));
// Máy chủ giả là thư mục ./fake-host. Lệnh trong playbook CHẠY THẬT trên máy bạn.
const vars = { ...play.vars, ...extra, base: 'fake-host' };
if (argv.includes('--fresh')) fs.rmSync(vars.base, { recursive: true, force: true });
fs.mkdirSync(vars.base, { recursive: true });

const fill = (v) =&gt; (typeof v === 'string' ? v.replace(/&#92;{&#92;{ *(&#92;w+) *&#92;}&#92;}/g, (_, k) =&gt; vars[k]) : v);
const read = (p) =&gt; (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);
const linkOf = (p) =&gt; { try { return fs.readlinkSync(p); } catch { return null; } };
const result = (changed, more = {}) =&gt; ({ changed, failed: false, stdout: '', rc: 0, ...more });

// Module: nhìn trước, chỉ làm khi máy khác mong muốn
function ensure(done, act) {
  if (done) return result(false);
  if (!check) act();
  return result(true);
}
const modules = {
  copy: ({ src, content, dest }) =&gt; {
    const wanted = content ?? read(src);
    return ensure(read(dest) === wanted, () =&gt; fs.writeFileSync(dest, wanted));
  },
  file: ({ path: p, src, dest, state }) =&gt; (state === 'directory'
    ? ensure(fs.existsSync(p), () =&gt; fs.mkdirSync(p, { recursive: true }))
    : ensure(linkOf(dest) === src, () =&gt; { fs.rmSync(dest, { force: true }); fs.symlinkSync(src, dest); })),
  lineinfile: ({ path: p, regexp, line }) =&gt; {
    const lines = (read(p) ?? '').split('&#92;n').filter(Boolean);
    const i = lines.findLastIndex((l) =&gt; new RegExp(regexp).test(l));
    return ensure(i &gt;= 0 &amp;&amp; lines[i] === line, () =&gt; {
      if (i &gt;= 0) lines[i] = line; else lines.push(line);
      fs.writeFileSync(p, &#96;&#36;{lines.join('&#92;n')}&#92;n&#96;);
    });
  },
};
// command và shell: Ansible không biết chúng làm gì, nên "đã chạy" nghĩa là changed
function command(args) {
  const { cmd, creates, removes } = typeof args === 'string' ? { cmd: args } : args;
  if (creates &amp;&amp; fs.existsSync(fill(creates))) return result(false);
  if (removes &amp;&amp; !fs.existsSync(fill(removes))) return result(false);
  if (check) return creates || removes ? result(true) : result(false, { skipped: true });
  const run = spawnSync('sh', ['-c', fill(cmd)], { encoding: 'utf8' });
  return result(true, { rc: run.status, failed: run.status !== 0, stdout: run.stdout.trim(), stderr: run.stderr.trim() });
}
// Một phần rất nhỏ của changed_when: false, 'chữ' in x.stdout. Danh sách nghĩa là VÀ.
function holds(rule, saved) {
  if (Array.isArray(rule)) return rule.every((r) =&gt; holds(r, saved));
  if (typeof rule === 'boolean') return rule;
  const m = rule.match(/^'(.*)' in (&#92;w+)&#92;.stdout$/);
  if (!m) throw new Error(&#96;rule not supported by the simulation: &#36;{rule}&#96;);
  return saved.stdout.includes(m[1]);
}

console.log('MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling');
const total = { unchanged: 0, changed: 0, failed: 0, skipped: 0, ignored: 0 };
for (const task of play.tasks) {
  const key = Object.keys(task).find((k) =&gt; k.startsWith('ansible.builtin.'));
  const name = key.split('.').pop();
  const isCommand = name === 'command' || name === 'shell';
  const args = isCommand ? task[key] : Object.fromEntries(Object.entries(task[key]).map(([k, v]) =&gt; [k, fill(v)]));
  const r = isCommand ? command(args) : modules[name](args);
  if (!r.skipped &amp;&amp; 'changed_when' in task) r.changed = holds(task.changed_when, r);
  const status = r.failed ? 'failed' : r.skipped ? 'skipped' : r.changed ? 'changed' : 'ok';
  console.log(&#96;&#36;{status.padEnd(8)} &#36;{name.padEnd(11)} &#36;{task.name}&#96;);
  if (r.failed) console.log(&#96;         stderr: &#36;{r.stderr.split('&#92;n')[0]}&#96;);
  if (r.failed &amp;&amp; task.ignore_errors) { total.ignored += 1; continue; }
  total[status === 'ok' ? 'unchanged' : status] += 1;
  if (r.failed) break;
}
console.log(&#96;RECAP    &#36;{Object.entries(total).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(' ')}&#96;);</code></pre>
<p>Mô phỏng giữ các luật: module so trước rồi mới đổi; <code>command</code>/<code>shell</code> đã chạy thì báo changed; <code>creates</code>/<code>removes</code>; <code>changed_when</code>; check mode; mã thoát khác 0 là lỗi và dừng. Nó <em>bỏ qua</em>: SSH, <code>become</code>, quyền và chủ sở hữu tệp, handler, Jinja2 ngoài việc thay tên biến, và hầu hết tham số của module thật. Khi tự viết playbook cho nó, đọc danh sách giới hạn ở mục Thực hành cuối bài.</p>
<p>Tệp thứ tư <code>state.sh</code> cho xem máy giả đang thật sự có gì:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Trên máy giả đang thật sự có gì
cd fake-host || exit 1
find . -mindepth 1 | LC_ALL=C sort | while read -r f; do
  if [ -L "$f" ]; then echo "$f -&gt; $(readlink "$f")"
  elif [ -d "$f" ]; then echo "$f/"
  else echo "$f ($(grep -c . "$f") line)"
  fi
done</code></pre>
<pre><code class="language-bash">node idem-sim.mjs bad.yml --fresh
node idem-sim.mjs bad.yml
bash state.sh</code></pre>
<p>Lần đầu:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  shell       Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=1 changed=6 failed=0 skipped=0 ignored=0</div>
<p>Lần hai, không sửa một chữ nào:</p>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
changed  shell       Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=2 changed=5 failed=0 skipped=0 ignored=0</div>
<p>Và trạng thái sau hai lần:</p>
<div class="out">./current -&gt; releases/v1
./labflow.env (2 line)
./migrate.sh (9 line)
./releases/
./releases/v1/
./releases/v1/VERSION (1 line)
./releases/v1/v1 -&gt; releases/v1
./schema_v1.done (0 line)</div>
<p>Hai task dùng module báo <code>ok</code>. Năm task dùng lệnh báo <code>changed</code>, nhưng năm chữ đó mang ba nghĩa khác nhau:</p>
<table><thead><tr><th>Task</th><th>Chuyện thật ở lần 2</th></tr></thead><tbody>
<tr><td>Tạo thư mục, ghi tệp phiên bản</td><td>máy không đổi, báo cáo sai</td></tr>
<tr><td>Liên kết <code>current</code>, giới hạn upload</td><td>máy đổi thật và đổi <em>sai</em> (<code>v1/v1</code>, hai dòng)</td></tr>
<tr><td>Migration</td><td>script nói không còn gì để làm, Ansible vẫn báo đổi</td></tr>
</tbody></table>
<p>Nhìn bảng tổng kết bạn không phân biệt được ba loại. Đó là cái giá của việc báo cáo mất ý nghĩa.</p>

<h3>Cách sửa đầu tiên: có module thì dùng module</h3>
<p>Trước khi gõ <code>shell:</code>, hỏi: "đã có module cho việc này chưa?". Bảng đổi hay dùng:</p>
<table><thead><tr><th>Bạn định gõ</th><th>Dùng module</th><th>Module tự kiểm gì</th></tr></thead><tbody>
<tr><td><code>mkdir -p</code>, <code>ln -s</code>, <code>chmod</code>, <code>rm -rf</code></td><td><code>file</code> (<code>state: directory</code>, <code>link</code>, <code>absent</code>)</td><td>tồn tại, đích liên kết, quyền</td></tr>
<tr><td><code>echo &gt;&gt;</code>, <code>sed -i</code> cho một dòng</td><td><code>lineinfile</code></td><td>dòng khớp <code>regexp</code></td></tr>
<tr><td>nối một đoạn nhiều dòng</td><td><code>blockinfile</code></td><td>đoạn giữa hai dòng đánh dấu</td></tr>
<tr><td><code>cat &gt; tệp</code></td><td><code>copy</code> hoặc <code>template</code></td><td>nội dung tệp</td></tr>
<tr><td><code>apt-get install</code></td><td><code>apt</code></td><td>gói đã cài chưa</td></tr>
<tr><td><code>useradd</code></td><td><code>user</code></td><td>tài khoản và thuộc tính</td></tr>
<tr><td><code>systemctl enable --now</code></td><td><code>systemd_service</code> hoặc <code>service</code></td><td>đang chạy, đã bật</td></tr>
<tr><td><code>curl -o</code></td><td><code>get_url</code></td><td>tệp đích, <code>checksum</code></td></tr>
<tr><td><code>tar -xzf</code></td><td><code>unarchive</code></td><td>nội dung đích, hoặc <code>creates</code></td></tr>
<tr><td><code>git clone</code></td><td><code>git</code></td><td>commit đang checkout</td></tr>
</tbody></table>
<p>Viết lại thành <code>good.yml</code>:</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow release folder (modules)
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Copy the migration script
      ansible.builtin.copy:
        src: files/migrate.sh
        dest: "{{ base }}/migrate.sh"
        mode: "0755"

    - name: Make the release folder
      ansible.builtin.file:
        path: "{{ base }}/releases/{{ version }}"
        state: directory
        mode: "0755"

    - name: Write the version file
      ansible.builtin.copy:
        content: "{{ version }}&#92;n"
        dest: "{{ base }}/releases/{{ version }}/VERSION"
        mode: "0644"

    - name: Point current at the release
      ansible.builtin.file:
        src: "releases/{{ version }}"
        dest: "{{ base }}/current"
        state: link

    - name: Set the upload limit
      ansible.builtin.lineinfile:
        path: "{{ base }}/labflow.env"
        regexp: "^MAX_UPLOAD_MB="
        line: MAX_UPLOAD_MB=20
        create: true
        mode: "0640"

    - name: Run the migration
      ansible.builtin.command: sh {{ base }}/migrate.sh {{ base }}
      register: migrate
      changed_when: "'applied' in migrate.stdout"</code></pre>
<pre><code class="language-bash">node idem-sim.mjs good.yml --fresh
node idem-sim.mjs good.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  file        Make the release folder
changed  copy        Write the version file
changed  file        Point current at the release
changed  lineinfile  Set the upload limit
changed  command     Run the migration
RECAP    unchanged=1 changed=6 failed=0 skipped=0 ignored=0</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       file        Make the release folder
ok       copy        Write the version file
ok       file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0</div>
<p>Lần hai không còn dòng <code>changed</code> nào. Task migration vẫn là <code>command</code> (không module nào biết migration của riêng bạn), nhưng nó đã được dạy cách báo cáo bằng <code>changed_when</code>, phần ngay dưới.</p>
<p>Idempotent không có nghĩa là "đứng yên mãi". Đổi cái đích thì phải đổi đúng phần liên quan:</p>
<pre><code class="language-bash">node idem-sim.mjs good.yml -e version=v2
bash state.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
changed  file        Make the release folder
changed  copy        Write the version file
changed  file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=4 changed=3 failed=0 skipped=0 ignored=0
./current -&gt; releases/v2
./labflow.env (1 line)
./migrate.sh (9 line)
./releases/
./releases/v1/
./releases/v1/VERSION (1 line)
./releases/v2/
./releases/v2/VERSION (1 line)
./schema_v1.done (0 line)</div>
<p>Ba việc dính tới phiên bản đổi, <code>current</code> chuyển sang <code>v2</code>, thư mục <code>v1</code> còn nguyên để quay lui, dòng giới hạn vẫn đúng một dòng.</p>
<p><strong>Hai chỗ dễ vấp với module sửa tệp.</strong> Với <code>lineinfile</code>, <code>regexp</code> phải khớp <em>cả dòng cũ lẫn dòng mới</em>. <code>^MAX_UPLOAD_MB=</code> đạt điều đó. Nếu viết <code>^MAX_UPLOAD_MB=10$</code> để đổi 10 thành 20, lần đầu chạy đúng; nhưng ngày đổi tiếp sang 30, tệp đang ghi 20 nên <code>regexp</code> không khớp, và theo tài liệu dòng mới được <em>thêm vào</em>: tệp có hai dòng chỏi nhau. Nhiều dòng cùng khớp thì chỉ dòng cuối bị thay. Với <code>blockinfile</code>, nếu tự đổi <code>marker</code> thì phải giữ chữ <code>{mark}</code>; thiếu nó, tài liệu cảnh báo đoạn có thể bị chèn lặp ở mỗi lần chạy.</p>
<p>Lệnh tải khoá rồi nối ống để thêm kho phần mềm, hay tải rồi giải nén, cũng có module. Tệp <code>repo.yml</code>:</p>
<pre><code class="language-yaml">- name: Replace download-and-pipe commands with modules
  hosts: web
  become: true
  tasks:
    - name: Make the folder to unpack into
      ansible.builtin.file:
        path: "/opt/labflow/releases/{{ version }}"
        state: directory
        mode: "0755"

    - name: Download a release archive and verify it
      ansible.builtin.get_url:
        url: "https://downloads.example.com/labflow-{{ version }}.tar.gz"
        dest: "/opt/labflow/labflow-{{ version }}.tar.gz"
        checksum: "sha256:{{ release_sha256 }}"
        mode: "0644"

    - name: Unpack it once per version
      ansible.builtin.unarchive:
        src: "/opt/labflow/labflow-{{ version }}.tar.gz"
        dest: "/opt/labflow/releases/{{ version }}"
        remote_src: true
        creates: "/opt/labflow/releases/{{ version }}/package.json"

    - name: Declare the Docker apt repository
      ansible.builtin.deb822_repository:
        name: docker
        types: deb
        uris: https://download.docker.com/linux/ubuntu
        suites: "{{ ansible_facts['distribution_release'] }}"
        components: stable
        signed_by: https://download.docker.com/linux/ubuntu/gpg
      register: docker_repo

    - name: Refresh the package index only when the repository changed
      ansible.builtin.apt:
        update_cache: true
      when: docker_repo is changed</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible; YAML chỉ được đọc lại bằng js-yaml) — trên máy bạn, cần thấy:</strong> phải truyền <code>version</code> và <code>release_sha256</code> bằng <code>-e</code>, và thay địa chỉ <code>downloads.example.com</code> bằng nơi chứa bản phát hành thật của bạn. <code>deb822_repository</code> có từ ansible-core 2.15, cần gói <code>python3-debian</code> trên máy đích, và <em>không</em> tự cập nhật danh mục gói. <strong>Đạt khi:</strong> chạy lần hai, cả năm task không báo <code>changed</code> (task cuối bị bỏ qua).</p></div>
<p>Để ý task cuối: dòng <code>when</code> (điều kiện chạy) khiến nó chỉ chạy khi kho vừa đổi. Cách này mắc đúng bẫy của handler ở bài 7.2: nếu cập nhật danh mục lỗi, lần chạy lại thấy kho "không đổi" và bỏ qua. Gặp thế thì chạy tay một lần, hoặc dùng <code>update_cache</code> kèm <code>cache_valid_time</code> ngay trong task cài gói.</p>

<h3>Khi bắt buộc phải dùng lệnh: creates, removes, changed_when, failed_when</h3>
<p>Có việc không module nào làm: công cụ riêng của dự án, migration, trình cài đặt của hãng. Khi đó bạn phải <em>tự trả lời</em> hai câu hỏi mà module vẫn trả lời hộ: "có cần làm không?" và "vừa làm có đổi gì không?".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có module không?</div><div class="lz-nsub">Có thì dùng, dừng ở đây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Việc xong có để lại một tệp?</div><div class="lz-nsub">Dùng <code>creates</code> (tệp có rồi thì không chạy) hoặc <code>removes</code> (tệp không còn thì không chạy).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lệnh tự biết và in ra?</div><div class="lz-nsub"><code>register</code> kết quả, viết <code>changed_when</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lệnh chỉ đọc?</div><div class="lz-nsub"><code>changed_when: false</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Không cách nào ở trên?</div><div class="lz-nsub">Tự kiểm trước rồi mới làm, in ra một từ khi đã làm, và bắt từ đó bằng <code>changed_when</code>.</div></div></div>
</div>
<p>Phân biệt trước: <code>command</code> chạy thẳng chương trình, <em>không qua shell</em>, nên <code>|</code>, <code>&gt;&gt;</code>, <code>&amp;&amp;</code> không có tác dụng. <code>shell</code> đưa cả dòng cho <code>/bin/sh</code>. Mặc định chọn <code>command</code>; chỉ dùng <code>shell</code> khi thật sự cần ống, chuyển hướng hay <code>if</code>.</p>
<p><code>creates</code> và <code>removes</code> được xét <em>trước</em> khi chạy. <code>changed_when</code> và <code>failed_when</code> được xét <em>sau</em> khi chạy, trên kết quả đã <code>register</code>. Lưu <code>guarded.yml</code>, bản giữ lệnh nhưng có rào:</p>
<pre><code class="language-yaml">- name: Prepare the LabFlow release folder (guarded commands)
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Copy the migration script
      ansible.builtin.copy:
        src: files/migrate.sh
        dest: "{{ base }}/migrate.sh"
        mode: "0755"

    - name: Make the release folder
      ansible.builtin.command:
        cmd: mkdir -p {{ base }}/releases/{{ version }}
        creates: "{{ base }}/releases/{{ version }}"

    - name: Write the version file
      ansible.builtin.shell:
        cmd: echo {{ version }} &gt; {{ base }}/releases/{{ version }}/VERSION
        creates: "{{ base }}/releases/{{ version }}/VERSION"

    - name: Point current at the release
      ansible.builtin.shell: |
        if [ "$(readlink {{ base }}/current)" != "releases/{{ version }}" ]; then
          ln -sfn releases/{{ version }} {{ base }}/current
          echo relinked
        fi
      register: link
      changed_when: "'relinked' in link.stdout"

    - name: Set the upload limit
      ansible.builtin.shell: |
        set -e
        f="{{ base }}/labflow.env"
        if ! grep -q "^MAX_UPLOAD_MB=" "$f" 2&gt;/dev/null; then
          echo "MAX_UPLOAD_MB=20" &gt;&gt; "$f"
          echo updated
        elif grep "^MAX_UPLOAD_MB=" "$f" | grep -qvxF "MAX_UPLOAD_MB=20"; then
          sed "s/^MAX_UPLOAD_MB=.*/MAX_UPLOAD_MB=20/" "$f" &gt; "$f.tmp"
          cat "$f.tmp" &gt; "$f"
          rm "$f.tmp"
          echo updated
        fi
      register: limit
      changed_when: "'updated' in limit.stdout"

    - name: Run the migration
      ansible.builtin.command: sh {{ base }}/migrate.sh {{ base }}
      register: migrate
      changed_when: "'applied' in migrate.stdout"</code></pre>
<pre><code class="language-bash">node idem-sim.mjs guarded.yml --fresh
node idem-sim.mjs guarded.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  command     Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=1 changed=6 failed=0 skipped=0 ignored=0</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       command     Make the release folder
ok       shell       Write the version file
ok       shell       Point current at the release
ok       shell       Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0</div>
<p>Task giới hạn upload phải xử lý ba tình huống, không chỉ "đã có đúng dòng đó chưa":</p>
<table><thead><tr><th>Trong <code>labflow.env</code></th><th>Rào làm gì</th><th>Báo</th></tr></thead><tbody>
<tr><td>chưa có dòng <code>MAX_UPLOAD_MB=</code> (hoặc chưa có tệp)</td><td>nối thêm một dòng</td><td><code>changed</code></td></tr>
<tr><td>có dòng đó nhưng giá trị khác, ví dụ 10</td><td><em>thay</em> dòng đó</td><td><code>changed</code></td></tr>
<tr><td>đã là 20</td><td>không làm gì</td><td><code>ok</code></td></tr>
</tbody></table>
<p>Rào kiểu <code>grep -qxF "MAX_UPLOAD_MB=20" || echo &gt;&gt;</code> rất hay gặp nhưng chỉ đúng ở hàng đầu và hàng cuối: gặp tệp đang ghi 10, nó nối thêm dòng thứ hai chỏi với dòng cũ. Thử đúng tình huống đó, giả làm người sửa tay:</p>
<pre><code class="language-bash">echo "MAX_UPLOAD_MB=10" &gt; fake-host/labflow.env
node idem-sim.mjs guarded.yml
cat fake-host/labflow.env
node idem-sim.mjs guarded.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       command     Make the release folder
ok       shell       Write the version file
ok       shell       Point current at the release
changed  shell       Set the upload limit
ok       command     Run the migration
RECAP    unchanged=6 changed=1 failed=0 skipped=0 ignored=0
MAX_UPLOAD_MB=20
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       command     Make the release folder
ok       shell       Write the version file
ok       shell       Point current at the release
ok       shell       Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0</div>
<p>Lượt đầu chỉ task giới hạn upload báo <code>changed</code>, tệp vẫn một dòng và đã về 20; lượt sau yên. <code>set -e</code> ở đầu khối để <code>sed</code> mà lỗi thì task đỏ, không in <code>updated</code>.</p>
<p>Cũng <code>changed=0</code> như bản dùng module, nhưng hai bản chưa ngang nhau: rào này không đặt quyền tệp, và nếu dòng cuối của tệp thiếu ký tự xuống dòng thì <code>echo &gt;&gt;</code> dán chữ mới vào đuôi dòng đó. Sửa một dòng cấu hình là việc của <code>lineinfile</code>. Nhưng so độ dài: những khối <code>if</code> kia là thứ bạn phải tự viết, tự review, tự sửa khi sai. <code>guarded.yml</code> là phương án khi không còn đường khác, <code>good.yml</code> là phương án mặc định.</p>
<p><code>failed_when</code> định nghĩa lại "thế nào là hỏng". Ví dụ tạo cơ sở dữ liệu: nếu đã có, <code>createdb</code> trả lỗi, nhưng với ta đó là kết quả chấp nhận được. <code>become_user: postgres</code> nghĩa là chạy task này bằng tài khoản <code>postgres</code> thay vì root.</p>
<pre><code class="language-yaml">- name: A command with its own idea of success
  hosts: web
  become: true
  tasks:
    - name: Create the database if it is missing
      ansible.builtin.command: createdb labflow
      become_user: postgres
      register: createdb
      changed_when: createdb.rc == 0
      failed_when:
        - createdb.rc != 0
        - "'already exists' not in createdb.stderr"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible; không có máy đích PostgreSQL) — trên máy bạn, cần thấy:</strong> lần đầu <code>changed</code>, lần hai <code>ok</code> dù lệnh trả mã lỗi. Danh sách điều kiện trong <code>failed_when</code> (và <code>changed_when</code>) được nối bằng <strong>VÀ</strong>: chỉ coi là hỏng khi mã thoát khác 0 <em>và</em> lý do không phải "đã tồn tại". Muốn HOẶC thì viết một chuỗi có chữ <code>or</code>. <strong>Đạt khi:</strong> tắt PostgreSQL rồi chạy thì task phải đỏ. Trong dự án thật, collection <code>community.postgresql</code> có module <code>postgresql_db</code>, nên ưu tiên nó.</p></div>
<p>Rào còn ảnh hưởng tới <code>--check</code> (chạy nháp). Theo tài liệu, <code>command</code> chỉ hỗ trợ check mode khi có <code>creates</code> hoặc <code>removes</code>:</p>
<pre><code class="language-bash">node idem-sim.mjs guarded.yml --fresh --check</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
changed  copy        Copy the migration script
changed  command     Make the release folder
changed  shell       Write the version file
skipped  shell       Point current at the release
skipped  shell       Set the upload limit
skipped  command     Run the migration
RECAP    unchanged=1 changed=3 failed=0 skipped=3 ignored=0</div>
<p>Ba task <code>skipped</code> là ba chỗ bản chạy nháp <em>không nói được gì</em>. "Check không thấy đổi" không đồng nghĩa "chạy thật sẽ không đổi".</p>

<h3>Ba cách tự lừa mình mà bảng vẫn xanh</h3>
<p>Rào viết sai còn tệ hơn không rào, vì nó làm bạn yên tâm. <code>traps.yml</code> gói ba lỗi. Dòng <code>ignore_errors: true</code> (task lỗi vẫn đi tiếp) ở đây chỉ để một lần chạy cho thấy cả ba:</p>
<pre><code class="language-yaml">- name: Three ways to lie to yourself
  hosts: web
  become: true
  vars:
    base: /opt/labflow
    version: v1
  tasks:
    - name: Make the application folder
      ansible.builtin.file:
        path: "{{ base }}"
        state: directory
        mode: "0755"

    - name: Unpack a tool (breaks half way)
      ansible.builtin.shell:
        cmd: mkdir -p {{ base }}/tool &amp;&amp; cp {{ base }}/missing.bin {{ base }}/tool/run
        creates: "{{ base }}/tool"
      ignore_errors: true

    - name: Record the installed release
      ansible.builtin.shell:
        cmd: echo {{ version }} &gt; {{ base }}/installed
        creates: "{{ base }}/installed"

    - name: Add a hosts entry quietly
      ansible.builtin.shell: echo "10.0.0.5 db.internal" &gt;&gt; {{ base }}/hosts.extra
      changed_when: false</code></pre>
<pre><code class="language-bash">node idem-sim.mjs traps.yml --fresh
node idem-sim.mjs traps.yml -e version=v2
bash state.sh
echo "installed says: $(cat fake-host/installed)"</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
failed   shell       Unpack a tool (breaks half way)
         stderr: cp: fake-host/missing.bin: No such file or directory
changed  shell       Record the installed release
ok       shell       Add a hosts entry quietly
RECAP    unchanged=2 changed=1 failed=0 skipped=0 ignored=1</div>
<div class="out">MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       shell       Unpack a tool (breaks half way)
ok       shell       Record the installed release
ok       shell       Add a hosts entry quietly
RECAP    unchanged=4 changed=0 failed=0 skipped=0 ignored=0
./hosts.extra (2 line)
./installed (1 line)
./tool/
installed says: v1</div>
<p>Lần hai xanh tuyệt đối, <code>changed=0</code>. Còn máy thì:</p>
<ul>
<li><strong>Cài dở bị coi là xong.</strong> Thư mục <code>tool/</code> được tạo trước khi bước chép lỗi. <code>creates</code> thấy thư mục là bỏ qua mãi mãi; công cụ không bao giờ được cài. Sửa: trỏ <code>creates</code> vào <em>thứ xuất hiện cuối cùng</em> khi mọi việc đã thành công (ở đây là <code>tool/run</code>), và ghi tệp tạm rồi mới đổi tên.</li>
<li><strong>Nâng phiên bản không xảy ra.</strong> Đã truyền <code>version=v2</code> mà tệp vẫn ghi <code>v1</code>, vì <code>creates</code> chỉ hỏi "tệp có chưa", không hỏi "nội dung đúng chưa". Sửa: đưa phiên bản vào đường dẫn, hoặc dùng <code>copy</code> với <code>content</code>.</li>
<li><strong><code>changed_when: false</code> nói dối.</strong> Tệp <code>hosts.extra</code> đã có hai dòng, báo cáo vẫn nói không đổi. Chữ <code>false</code> chỉ dành cho lệnh thật sự chỉ đọc.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>changed_when: false</code> cho đến khi bảng về 0.</strong> Làm vậy là tháo bóng đèn báo, không phải sửa máy. Với mỗi task còn vàng, trả lời trước: nó có thật sự đổi máy không? Có thì sửa cách làm; không thì mới sửa cách báo.</p></div>

<h3>Hai cái giá khác của shell: lỗi bị nuốt và lệnh bị chèn</h3>
<p><strong>Lỗi bị nuốt.</strong> Trong một đường ống <code>a | b</code>, mã thoát là của lệnh cuối. Thử với một bản sao lưu mà tệp nguồn không tồn tại (<code>pipe.sh</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đường ống trả mã thoát của lệnh CUỐI
sh -c 'cat no-such-dump.sql | gzip &gt; backup.sql.gz'
echo "plain sh:      exit code $?"
bash -c 'set -o pipefail; cat no-such-dump.sql | gzip &gt; backup.sql.gz'
echo "with pipefail: exit code $?"
echo "backup file size after both: $(wc -c &lt; backup.sql.gz | tr -d ' ') bytes"
rm -f backup.sql.gz</code></pre>
<pre><code class="language-bash">bash pipe.sh</code></pre>
<div class="out">cat: no-such-dump.sql: No such file or directory
plain sh:      exit code 0
cat: no-such-dump.sql: No such file or directory
with pipefail: exit code 1
backup file size after both: 20 bytes</div>
<p>Với <code>sh</code> thường, "sao lưu thành công" và để lại một tệp nén rỗng ruột. <code>set -o pipefail</code> làm cả ống lỗi khi một khâu lỗi. Trong Ansible, viết <code>set -o pipefail</code> ở dòng đầu khối <code>shell</code> và đặt <code>executable: /bin/bash</code>, vì <code>/bin/sh</code> trên Ubuntu không phải bash. Luật <code>risky-shell-pipe</code> của <code>ansible-lint</code> bắt đúng chỗ này.</p>
<p><strong>Góc kẻ xấu.</strong> Biến được dán vào chuỗi shell thì shell đọc nó như <em>mã</em>. Biến có thể đến từ inventory, từ form của một công cụ chạy playbook, từ tên nhánh Git. Demo vô hại <code>inject.mjs</code>, chỉ tạo tệp trong thư mục tạm:</p>
<pre><code class="language-javascript">// inject.mjs — cùng một biến: một lần dán vào chuỗi shell, một lần truyền làm một đối số
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inject-'));
const folder = 'reports; touch OWNED'; // hình dung nó đến từ một form hay tệp inventory
const list = () =&gt; fs.readdirSync(dir).sort().map((n) =&gt; JSON.stringify(n)).join(', ');
try {
  execFileSync('sh', ['-c', &#96;mkdir -p &#36;{folder}&#96;], { cwd: dir });
  console.log(&#96;shell string:    &#36;{list()}&#96;);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir);
  execFileSync('mkdir', ['-p', folder], { cwd: dir });
  console.log(&#96;one argument:    &#36;{list()}&#96;);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node inject.mjs</code></pre>
<div class="out">shell string:    "OWNED", "reports"
one argument:    "reports; touch OWNED"</div>
<p>Qua shell, dấu <code>;</code> tách thành lệnh thứ hai và tệp <code>OWNED</code> xuất hiện. Truyền như một đối số, toàn bộ chuỗi chỉ là cái tên thư mục kỳ quặc. Với <code>become: true</code>, "lệnh thứ hai" đó chạy bằng root. Phòng: dùng module; nếu phải chạy lệnh thì dùng <code>command</code> với <code>argv</code> (danh sách đối số); nếu buộc dùng <code>shell</code> thì viết <code>{{ ten_bien | quote }}</code> như tài liệu module <code>shell</code> khuyên.</p>

<h3>Cổng kiểm: lần chạy thứ hai phải changed=0</h3>
<p>Đừng tin mắt. Cho máy chạy hai lần và tự chấm. Lưu <code>check-idempotent.sh</code>; nó nhận bất kỳ lệnh chạy playbook nào:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cách dùng: ./check-idempotent.sh &lt;lệnh chạy playbook&gt;
set -euo pipefail
export ANSIBLE_NOCOLOR=1

echo "== run 1: apply"
"$@"

echo "== run 2: must change nothing"
rc=0
out=$("$@" 2&gt;&amp;1) || rc=$?
printf '%s&#92;n' "$out"

if [ "$rc" -ne 0 ]; then echo "FAIL: run 2 exited with $rc"; exit 1; fi
if ! grep -q 'changed=' &lt;&lt;&lt;"$out"; then echo "FAIL: no recap found"; exit 1; fi
# Khoảng trắng/đầu dòng là bắt buộc: "unchanged=6" cũng chứa "changed=6"
if grep -Eq '(^|[[:space:]])(changed|failed|unreachable)=[1-9]' &lt;&lt;&lt;"$out"; then
  echo "FAIL: the playbook is not idempotent"
  exit 1
fi
echo "PASS: second run changed=0"</code></pre>
<pre><code class="language-bash">chmod +x check-idempotent.sh
rm -rf fake-host
./check-idempotent.sh node idem-sim.mjs bad.yml; echo "exit code: $?"
rm -rf fake-host
./check-idempotent.sh node idem-sim.mjs good.yml; echo "exit code: $?"</code></pre>
<p>Với <code>bad.yml</code> (cắt phần lượt 1):</p>
<div class="out">…
== run 2: must change nothing
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
changed  shell       Make the release folder
changed  shell       Write the version file
changed  shell       Point current at the release
changed  shell       Set the upload limit
changed  command     Run the migration
RECAP    unchanged=2 changed=5 failed=0 skipped=0 ignored=0
FAIL: the playbook is not idempotent
exit code: 1</div>
<p>Với <code>good.yml</code>:</p>
<div class="out">…
== run 2: must change nothing
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       file        Make the release folder
ok       copy        Write the version file
ok       file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0
PASS: second run changed=0
exit code: 0</div>
<p>Một chuyện thật lúc soạn bài: bản đầu của script tìm chuỗi <code>changed=[1-9]</code> mà không đòi khoảng trắng phía trước, và <em>đánh trượt cả playbook tốt</em>:</p>
<div class="out">…
== run 2: must change nothing
MÔ PHỎNG (không phải ansible thật) — quy tắc theo docs.ansible.com: command, shell, lineinfile, error handling
ok       file        Make the application folder
ok       copy        Copy the migration script
ok       file        Make the release folder
ok       copy        Write the version file
ok       file        Point current at the release
ok       lineinfile  Set the upload limit
ok       command     Run the migration
RECAP    unchanged=7 changed=0 failed=0 skipped=0 ignored=0
FAIL: the playbook is not idempotent
exit code: 1</div>
<p>Vì <code>unchanged=7</code> (cách đếm của mô phỏng) có chứa <code>changed=7</code>. Bài học: cổng kiểm cũng là mã, phải thử nó bằng cả một trường hợp phải đạt <em>và</em> một trường hợp phải trượt.</p>
<p>Trên máy ảo của bạn, dùng <code>inventory.yml</code> của bài 7.2, chép các tệp YAML và thư mục <code>files/</code> vào cùng chỗ:</p>
<pre><code class="language-bash">ansible-playbook -i inventory.yml good.yml --syntax-check
./check-idempotent.sh ansible-playbook -i inventory.yml good.yml
ansible web -i inventory.yml -b -m ansible.builtin.command -a "ls -l /opt/labflow /opt/labflow/releases/v1"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> lượt 1 có nhiều <code>changed</code>; lượt 2 dòng <code>PLAY RECAP</code> có <code>changed=0 unreachable=0 failed=0</code> và script in <code>PASS</code>. Thử lại với <code>bad.yml</code> trên một máy ảo sạch thì phải ra <code>FAIL</code>. Nếu sudo hỏi mật khẩu thì thêm <code>-K</code> vào cuối lệnh (playbook chạy hai lần nên có thể bị hỏi hai lần). <strong>Đạt khi:</strong> <code>good.yml</code> PASS và trong <code>releases/v1</code> không có liên kết <code>v1</code> lồng bên trong.</p></div>
<p>Công cụ làm sẵn việc này cho role là <strong>Molecule</strong>: chuỗi test mặc định của nó có bước <code>idempotence</code> (sẽ học kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">bài 8.3</a>). Task cố ý không idempotent có thể gắn tag <code>molecule-idempotence-notest</code> để bước đó bỏ qua; dùng dè sẻn và ghi lý do. <code>ansible-lint</code> thì đọc tĩnh, không cần chạy: các luật <code>no-changed-when</code>, <code>command-instead-of-module</code>, <code>command-instead-of-shell</code> chỉ đúng vào những lỗi của bài này.</p>
<table><thead><tr><th><code>changed=0</code> chứng minh</th><th><code>changed=0</code> KHÔNG chứng minh</th></tr></thead><tbody>
<tr><td>các task báo cáo là không đổi gì</td><td>báo cáo đó trung thực (xem <code>traps.yml</code>)</td></tr>
<tr><td>chạy lại với cùng đầu vào thì yên</td><td>máy đang đúng: dịch vụ vẫn có thể chạy cấu hình cũ (handler bị mất, bài 7.2)</td></tr>
<tr><td>chuỗi task không tự chồng lên nhau</td><td>đổi biến thì máy đổi theo; muốn biết phải thử một lần đổi, như <code>-e version=v2</code></td></tr>
</tbody></table>
<p><strong>Nếu việc đó vốn phải làm mỗi lần thì sao?</strong> Chụp bản sao lưu, gọi API gửi thông báo: đó là <em>hành động</em>, không phải trạng thái. Đừng ép. Tách nó sang playbook riêng, đặt tên rõ, hoặc gắn điều kiện để chỉ chạy khi được yêu cầu; và để nó báo <code>changed</code> đúng sự thật. Cũng cẩn thận với <code>state: latest</code> của <code>apt</code>: hôm nay chạy lại yên, tuần sau kho có bản mới thì cùng playbook đó nâng cấp máy.</p>

<h3>Với cuongthai.com: kiểm trước khi làm cũng áp dụng ngoài Ansible</h3>
<p>Ngày 19–20/08/2026, nhiều phiên làm việc cùng bấm phát hành app desktop của web này: 11 lần tăng số phiên bản trong 4,5 giờ, có phiên bản tăng rồi không bao giờ được phát hành, có phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành. <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn việc trùng. Cách sửa mang đúng tinh thần bài này: một script phát hành duy nhất <em>kiểm trước khi làm</em> (không có lượt dựng nào đang chạy, số phiên bản chưa từng công bố), kiểm lại danh sách tệp <em>sau khi dựng</em>, và một chốt thứ hai trong workflow chặn dựng đè bản đã công bố.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trước</span><span class="lz-v">"Việc này đã làm rồi hay đang làm chưa?" — tương đương <code>creates</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Làm</span><span class="lz-v">Một đường duy nhất để thực hiện.</span></div>
<div class="lz-layer"><span class="lz-k">Sau</span><span class="lz-v">"Kết quả có đủ và đúng không?" — thứ <code>creates</code> không làm hộ bạn.</span></div>
</div>
<div class="note-ct"><p><strong>Khi nào chưa cần:</strong> web này có một VPS, Docker Compose và script deploy chạy tay; phần đó không cần Ansible chỉ để "cho idempotent". Với một việc làm một lần bằng tay, một lệnh shell là đủ. Đáng đầu tư khi việc sẽ chạy lại nhiều lần: dựng lại máy sau sự cố, máy thứ hai, người thứ hai cùng vận hành, hoặc chạy theo lịch. Và nhớ giới hạn: idempotent không tự gỡ thứ bạn đã xoá khỏi playbook, cũng không chặn hai người chạy cùng lúc.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu ở dự án outsourcing, một việc hay được giao cho intern là "playbook này lần nào chạy cũng vàng, dọn giúp". Làm theo thứ tự:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy hai lần ở máy thử</span><span class="lz-d">Ghi lại tên các task còn changed ở lượt 2.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Phân loại từng task</span><span class="lz-d">Đổi máy thật, hay chỉ báo sai?</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sửa từng task một</span><span class="lz-d">Module trước, rào lệnh sau. Mỗi PR nhỏ để dễ review.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Thử cả chiều đổi</span><span class="lz-d">Sửa tay trên máy thử, chạy lại: phải được sửa về, rồi lượt sau yên.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Khoá lại trong CI</span><span class="lz-d">ansible-lint và bước idempotence để lỗi không quay lại.</span></div>
</div>
<p>Trong mô tả PR, dán hai dòng <code>PLAY RECAP</code> (đã che tên máy nếu khách yêu cầu). Người review hỏi nhiều nhất về <code>changed_when</code>: hãy ghi một dòng nói lệnh in gì khi đổi và khi không đổi, và bạn đã kiểm bằng cách nào. Chuỗi chữ mà công cụ in ra có thể khác ở phiên bản sau, nên đó là chỗ dễ gãy im lặng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Idempotent trong Ansible nghĩa là gì? Kiểm bằng cách nào?"</strong><br>
Trả lời mẫu: "Chạy lại với cùng đầu vào không đổi thêm gì và báo đúng như vậy. Em chạy hai lần, lượt hai phải <code>changed=0</code>."<br>
Hỏi sâu: "Vậy <code>changed=0</code> đã đủ chưa?" — chưa, vì <code>changed_when</code> có thể nói dối; còn phải kiểm kết quả trên máy.<br>
Lỗi hay gặp: "chạy lần hai không lỗi là được".</p>
<p><strong>2. (Fresher) "Vì sao <code>shell</code> lần nào cũng changed? Sửa thế nào?"</strong><br>
Trả lời mẫu: "Ansible không biết lệnh làm gì, chỉ biết nó đã chạy. Em đổi sang module; không có module thì dùng <code>creates</code>/<code>removes</code> hoặc <code>register</code> với <code>changed_when</code>."<br>
Hỏi sâu: "<code>creates</code> khác <code>changed_when</code> chỗ nào?" — <code>creates</code> quyết định có chạy không; <code>changed_when</code> chỉ đổi cách báo sau khi đã chạy.<br>
Lỗi hay gặp: thêm <code>changed_when: false</code> cho mọi task.</p>
<p><strong>3. (1–2 năm) "Task có <code>creates</code> báo ok mà phần mềm không có trên máy. Vì sao?"</strong><br>
Trả lời mẫu: "Tệp đánh dấu xuất hiện trước khi việc hoàn tất, một lần chạy lỗi để lại nó. Em dời <code>creates</code> tới sản phẩm cuối, hoặc ghi tạm rồi đổi tên."<br>
Hỏi sâu: "Nâng phiên bản thì sao?" — đường dẫn đánh dấu phải chứa phiên bản.<br>
Lỗi hay gặp: đổ cho cache fact.</p>
<p><strong>4. (3+ năm) "Nhận một repo 40 task <code>shell</code>, bạn cải thiện ra sao mà không làm hỏng production?"</strong><br>
Trả lời mẫu: "Không viết lại một lượt. Em chạy hai lượt ở máy thử để có danh sách, ưu tiên task đổi máy thật và task chạy bằng root có biến từ ngoài, thay từng nhóm nhỏ, so trạng thái máy trước và sau, rồi bật lint và idempotence trong CI cho phần đã sạch."<br>
Hỏi sâu: "Vì sao module mới có thể đổi thứ shell cũ không đổi?" — module áp cả quyền, chủ sở hữu theo tham số; phải xem <code>--check --diff</code> trước.<br>
Lỗi hay gặp: hứa thay hết trong một PR.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout warn"><p><strong>Đọc trước khi viết <code>mine.yml</code>: mô phỏng chỉ hiểu một phần rất nhỏ của Ansible.</strong></p>
<table><thead><tr><th>Phần</th><th>Viết được</th><th>Viết khác thì</th></tr></thead><tbody>
<tr><td>Tên module</td><td>dạng đầy đủ <code>ansible.builtin.*</code>: <code>copy</code>, <code>file</code>, <code>lineinfile</code>, <code>command</code>, <code>shell</code></td><td>script văng lỗi (<code>blockinfile</code>, hay <code>shell:</code> viết tắt)</td></tr>
<tr><td><code>file</code></td><td><code>state: directory</code> với <code>path</code>; <code>state: link</code> với <code>src</code> và <code>dest</code></td><td>văng lỗi (<code>state: absent</code>, liên kết dùng <code>path</code>)</td></tr>
<tr><td><code>lineinfile</code></td><td><code>path</code>, <code>regexp</code>, <code>line</code></td><td>thiếu <code>regexp</code>: mô phỏng ghi đè dòng cuối, khác Ansible thật</td></tr>
<tr><td><code>command</code>/<code>shell</code></td><td>một chuỗi, hoặc <code>cmd</code>, <code>creates</code>, <code>removes</code> nằm ngay dưới tên module</td><td><code>argv</code> không chạy được; khối <code>args:</code> bị bỏ qua</td></tr>
<tr><td><code>changed_when</code></td><td><code>true</code>, <code>false</code>, <code>"'chữ' in x.stdout"</code>, hoặc danh sách các dạng đó</td><td>văng lỗi (<code>x.rc == 0</code>, <code>not in</code>)</td></tr>
</tbody></table>
<p>Nguy hiểm hơn lỗi văng ra là những chỗ mô phỏng <strong>im lặng cho qua</strong>:</p>
<ul>
<li><code>create: true</code> bị bỏ qua: mô phỏng luôn tự tạo tệp. Ansible thật thì <code>lineinfile</code> mặc định không tạo, và báo lỗi khi <code>labflow.env</code> chưa tồn tại. Tệp mới <strong>phải có</strong> <code>create: true</code>.</li>
<li><code>when</code>, <code>failed_when</code>, <code>loop</code> không được xử lý; tên biến sau <code>register</code> không được đối chiếu.</li>
<li><code>command</code> trong mô phỏng vẫn đi qua shell, nên <code>|</code> và <code>&gt;&gt;</code> "chạy được" ở đây mà không chạy ở Ansible thật.</li>
</ul>
<p>Ví dụ đúng cho một tệp mới (khoá khác với bài tập):</p>
<pre><code class="language-yaml">- name: Set the log level
  ansible.builtin.lineinfile:
    path: "{{ base }}/app.env"
    regexp: "^LOG_LEVEL="
    line: LOG_LEVEL=info
    create: true</code></pre>
<p>Vì vậy PASS ở mô phỏng chưa có nghĩa playbook chạy được bằng Ansible.</p></div>
<div class="callout ok"><ol>
<li>Tạo <code>~/iac-lab/ansible73</code> với <code>setup.sh</code>, <code>twice.sh</code>, <code>files/migrate.sh</code>, <code>bad.yml</code>, <code>good.yml</code>, <code>idem-sim.mjs</code>, <code>state.sh</code>, <code>check-idempotent.sh</code>; chạy <code>npm install js-yaml@4</code> và <code>bash twice.sh</code>.</li>
<li>Chạy <code>bad.yml</code> hai lần (lần đầu kèm <code>--fresh</code>), chạy <code>bash state.sh</code>, chỉ ra tệp nào sai.</li>
<li>Chép <code>bad.yml</code> thành <code>mine.yml</code> rồi tự sửa từng task. <em>Chưa nhìn</em> <code>good.yml</code>. Mỗi lần chấm, xoá máy giả trước rồi mới chạy cổng kiểm, tới khi PASS: <code>rm -rf fake-host</code>, sau đó <code>./check-idempotent.sh node idem-sim.mjs mine.yml</code>. Phải xoá vì module đúng <em>không tự dọn</em> rác của lần chạy sai: liên kết lồng <code>v1/v1</code> ở bước 2 và dòng <code>MAX_UPLOAD_MB=20</code> bị lặp vẫn nằm đó, dù <code>mine.yml</code> đã đúng.</li>
<li>Chạy <code>node idem-sim.mjs mine.yml -e version=v2</code> rồi <code>bash state.sh</code>: <code>current</code> phải trỏ <code>v2</code>.</li>
<li>Nếu có máy ảo sạch: chạy cổng kiểm với <code>ansible-playbook</code> thật.</li>
</ol><p><strong>Đạt khi:</strong> sau <code>rm -rf fake-host</code>, <code>./check-idempotent.sh node idem-sim.mjs mine.yml</code> in <code>PASS: second run changed=0</code>; <code>state.sh</code> không có dòng <code>v1/v1</code> và <code>labflow.env</code> đúng 1 dòng; không task nào dùng <code>changed_when: false</code> để che một thay đổi thật.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Idempotent (chạy lại không đổi thêm)</span><span class="v">Cùng đầu vào, chạy lại không đổi máy và báo đúng như thế.</span></div>
<div class="kv"><span class="k">creates (rào "đã tạo ra")</span><span class="v">Tệp đã có thì lệnh không chạy.</span></div>
<div class="kv"><span class="k">removes (rào "còn để xoá")</span><span class="v">Tệp không còn thì lệnh không chạy.</span></div>
<div class="kv"><span class="k">register (ghi lại kết quả)</span><span class="v">Cất mã thoát và output của task vào biến.</span></div>
<div class="kv"><span class="k">changed_when / failed_when (định nghĩa lại đổi / hỏng)</span><span class="v">Điều kiện xét sau khi lệnh chạy.</span></div>
<div class="kv"><span class="k">pipefail (ống lỗi là lỗi)</span><span class="v">Tuỳ chọn shell làm cả đường ống thất bại khi một khâu thất bại.</span></div>
<div class="kv"><span class="k">Command injection (chèn lệnh)</span><span class="v">Dữ liệu bị shell đọc như mã.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Idempotent gồm trạng thái không đổi thêm <em>và</em> báo cáo trung thực.</li>
<li>Với <code>command</code>/<code>shell</code>, Ansible không biết máy đổi gì nên mặc định coi lệnh đã chạy là changed.</li>
<li>Có module thì dùng module; không có thì rào bằng <code>creates</code>/<code>removes</code> hoặc <code>changed_when</code>/<code>failed_when</code>.</li>
<li>Rào sai (đánh dấu quá sớm, thiếu phiên bản, <code>changed_when: false</code> bừa) tạo ra màu xanh giả.</li>
<li>Cổng kiểm là lượt chạy thứ hai <code>changed=0</code>, cộng một lần thử đổi và kiểm kết quả thật.</li>
<li>Shell còn nuốt lỗi trong ống và mở đường cho chèn lệnh.</li>
</ul>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4 — Biến, facts, template Jinja2</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-3-molecule">8.3 — Molecule</a> · ý tưởng cùng tên phía ứng dụng: <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 — thử lại và idempotent</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/command_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Ansible — module command</span><span class="lc-sub">creates, removes, argv, check mode.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/shell_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Ansible — module shell</span><span class="lc-sub">Khi nào cần shell và cách bọc biến.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_error_handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Ansible — Error handling</span><span class="lc-sub">changed_when, failed_when và cách nối danh sách điều kiện.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/lineinfile_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Ansible — module lineinfile</span><span class="lc-sub">regexp quyết định thay dòng hay thêm dòng ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/projects/lint/rules/no-changed-when/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">ansible-lint — no-changed-when</span><span class="lc-sub">Luật đọc tĩnh cho task lệnh không báo cáo được trung thực.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/projects/molecule/configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Molecule — cấu hình</span><span class="lc-sub">Chuỗi test mặc định, có bước idempotence.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Variables, facts, Jinja2 templates and precedence|||7.4 — Biến, facts, template Jinja2 và thứ tự ưu tiên",
      slug: "iac-7-4-bien-template",
      type: "LESSON",
      isFreePreview: true,
      description: "Đặt biến bằng group_vars/host_vars, đọc ansible_facts, dựng nginx.conf bằng template Jinja2 và lần ra vì sao một giá trị bị đè theo thứ tự ưu tiên.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Variables, facts and templates</span>
<h2>One configuration template can serve every machine, as long as you know which value is winning</h2>
<p class="lead">Two web servers need two slightly different <code>nginx.conf</code> files, and the same variable is defined in three places: which value does each machine get? After this lesson you can place variables properly with <code>group_vars</code>/<code>host_vars</code>, read <code>ansible_facts</code>, write a Jinja2 template for nginx, and trace why a value is being ignored.</p>
<p>You need: the inventory from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">lesson 7.1</a>, playbooks and handlers from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">lesson 7.2</a>, a VM from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, and Node 22+. The authoring machine has <strong>no Ansible, no Jinja2 and no nginx</strong>. So: variable precedence and template rendering are <strong>simulated</strong> in Node over the lesson's own files (the output carries a line starting with MÔ PHỎNG, meaning "simulation", or is a comparison of two files the simulation produced); the YAML parsing and shellcheck runs are <strong>real</strong>; the <code>ansible…</code> commands are <strong>for you to type</strong>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Linux &amp; Bash 8.3 — environment variables in practice</a> and <a href="/courses/docker/learn?lessonSlug=dk-9-4-bien-profile">Docker 9.4 — variables, .env and profiles</a>: the same program behaves differently when you change values outside it, and when a variable has several sources there must be a rule for which one wins. Ansible works the same way, with far more sources, and every <em>machine</em> has its own set of values.</p></div>

<h3>Variables, facts, templates: three things that make one file</h3>
<p>Analogy: a school printing letters to parents. The master letter has blanks (the <strong>template</strong>). The school fills in what it <em>decides</em>: the fee, the deadline (<strong>variables</strong>). Height and weight have to be <em>measured on the student</em> (<strong>facts</strong>, information collected from the target machine). Put together, each family receives a different letter from the same master.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">You write</span><span class="lz-t">Variables</span><span class="lz-d">What you want: app port, domain name, upload limit.</span></div>
<div class="lz-step"><span class="lz-k">The machine answers</span><span class="lz-t">Facts</span><span class="lz-d">What is there: operating system, virtual CPUs, IP address.</span></div>
<div class="lz-step"><span class="lz-k">Control node</span><span class="lz-t">Render the template</span><span class="lz-d">Jinja2 fills the blanks, separately for each host.</span></div>
<div class="lz-step"><span class="lz-k">Target</span><span class="lz-t">Compare, then write</span><span class="lz-d">Written only if the content differs, then the handler is notified.</span></div>
</div>
<p>A common misunderstanding: the template is rendered <em>on the control node</em> (the machine where you type <code>ansible-playbook</code>), not on the target. The target only receives the finished file.</p>

<h3>group_vars and host_vars: variables next to the inventory</h3>
<p>In lesson 7.1 you met <strong>group_vars</strong> (a folder of variables per group) and <strong>host_vars</strong> (variables per machine), and the rule "a child group beats its parent, a host variable beats a group variable". This lesson adds something that surprises many people: Ansible looks for those two folders in <strong>two places</strong>, next to the inventory <em>and</em> next to the playbook. Create <code>~/iac-lab/ansible74</code> like this:</p>
<pre><code class="language-text">ansible74/
├── inventory/
│   ├── hosts.yml
│   ├── group_vars/all.yml      # every host
│   ├── group_vars/web.yml      # the web group
│   └── host_vars/web2.yml      # only web2 (the machine trying the new release)
├── group_vars/web.yml          # NEXT TO THE PLAYBOOK — the file "someone added and forgot"
├── templates/nginx.conf.j2
├── site.yml
├── site-fixed.yml
├── make-facts.mjs
└── vars-sim.mjs</code></pre>
<p><code>inventory/hosts.yml</code> has two groups: <code>web</code> (two machines running nginx) and <code>app</code> (two machines running the LabFlow application). The <code>192.0.2.x</code> addresses are reserved for documentation; use your VM addresses.</p>
<pre><code class="language-yaml">all:
  vars:
    ansible_user: deploy
  children:
    web:
      hosts:
        web1:
          ansible_host: 192.0.2.11
        web2:
          ansible_host: 192.0.2.12
    app:
      hosts:
        app1:
          ansible_host: 192.0.2.31
        app2:
          ansible_host: 192.0.2.32</code></pre>
<p><code>inventory/group_vars/all.yml</code> holds the default values for every host:</p>
<pre><code class="language-yaml">ansible_managed: "Managed by Ansible - do not edit by hand"
server_name: labflow.test
app_port: 3000
gzip_enabled: true
worker_connections: 768
limits:
  body_mb: 10
  timeout_s: 60</code></pre>
<p>The three remaining small files, in order: <code>inventory/group_vars/web.yml</code>, <code>inventory/host_vars/web2.yml</code>, and <code>group_vars/web.yml</code> (next to the playbook).</p>
<pre><code class="language-yaml">worker_connections: 1024</code></pre>
<pre><code class="language-yaml">app_port: 3001
limits:
  body_mb: 50</code></pre>
<pre><code class="language-yaml"># Someone added this months ago, next to the playbook
worker_connections: 2048</code></pre>
<p>Naming rules: a variable name holds only letters, digits and underscores and does not start with a digit (<code>app-port</code> is invalid). When one file grows too long, replace <code>web.yml</code> with a <em>folder</em> <code>web/</code> of several files; Ansible reads them in name order.</p>

<h3>Precedence: a list of 22 levels, and only a few landmarks to remember</h3>
<p><strong>Precedence</strong> answers "the same name is defined in several places, who wins". Analogy: school-wide rules, then faculty rules, then a note for your class, then what the teacher says during the lesson. Later beats earlier. The table is the list from the Ansible documentation (read on 9 December 2026), from <em>weakest</em> (1) to <em>strongest</em> (22):</p>
<table><thead><tr><th>Level</th><th>Source</th><th>In plain words</th></tr></thead><tbody>
<tr><td>1</td><td>command line values (for example <code>-u</code>)</td><td>command line options, not variables</td></tr>
<tr><td>2</td><td>role defaults</td><td>defaults of a role (a reusable bundle, lesson 8.1)</td></tr>
<tr><td>3</td><td>inventory file or script group vars</td><td>group variables written inside the inventory file</td></tr>
<tr><td>4</td><td>inventory <code>group_vars/all</code></td><td>next to the inventory, all hosts</td></tr>
<tr><td>5</td><td>playbook <code>group_vars/all</code></td><td>next to the playbook, all hosts</td></tr>
<tr><td>6</td><td>inventory <code>group_vars/*</code></td><td>next to the inventory, per group</td></tr>
<tr><td>7</td><td>playbook <code>group_vars/*</code></td><td>next to the playbook, per group</td></tr>
<tr><td>8</td><td>inventory file or script host vars</td><td>host variables written inside the inventory file</td></tr>
<tr><td>9</td><td>inventory <code>host_vars/*</code></td><td>next to the inventory, per host</td></tr>
<tr><td>10</td><td>playbook <code>host_vars/*</code></td><td>next to the playbook, per host</td></tr>
<tr><td>11</td><td>host facts, cached set_facts</td><td>facts of the host</td></tr>
<tr><td>12</td><td>play <code>vars</code></td><td>the <code>vars:</code> section of a play</td></tr>
<tr><td>13</td><td>play <code>vars_prompt</code></td><td>asked from the person running it</td></tr>
<tr><td>14</td><td>play <code>vars_files</code></td><td>variable files loaded by the play</td></tr>
<tr><td>15</td><td>role <code>vars</code></td><td>the "firm" variables of a role</td></tr>
<tr><td>16</td><td>block vars</td><td>only inside one block of tasks</td></tr>
<tr><td>17</td><td>task vars</td><td>only for one task</td></tr>
<tr><td>18</td><td><code>include_vars</code></td><td>a variable file loaded midway</td></tr>
<tr><td>19</td><td>registered vars, <code>set_fact</code></td><td>values created while running</td></tr>
<tr><td>20</td><td>role (and <code>include_role</code>) params</td><td>parameters passed when calling a role</td></tr>
<tr><td>21</td><td>include params</td><td>parameters passed on include</td></tr>
<tr><td>22</td><td>extra vars (<code>-e</code>)</td><td>command line — always wins</td></tr>
</tbody></table>
<p>Do not memorise the whole table. These four tiers cover most situations:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Strongest</span><span class="lz-v"><code>-e</code> on the command line (22)</span></div>
<div class="lz-layer"><span class="lz-k">Inside playbooks and roles</span><span class="lz-v">play <code>vars</code>, role <code>vars</code>, <code>set_fact</code>… (12–21)</span></div>
<div class="lz-layer"><span class="lz-k">Inventory and group_vars/host_vars</span><span class="lz-v">all → group → host (3–10)</span></div>
<div class="lz-layer"><span class="lz-k">Weakest</span><span class="lz-v">role <code>defaults</code> (2): where to put values you expect others to override</span></div>
</div>
<p>The trap sits in the second tier: <strong>the <code>vars:</code> section of a playbook beats <code>host_vars</code></strong>. Many people expect the opposite: "I set it for this one machine, so it must win". The playbook in lesson 7.2 kept <code>app_port</code> in the play's <code>vars:</code>; this lesson's <code>site.yml</code> keeps that habit:</p>
<pre><code class="language-yaml">- name: Collect facts from the app servers
  hosts: app
  tasks: []

- name: Configure the web servers
  hosts: web
  become: true
  vars:
    app_port: 3000
  tasks:
    - name: Check the inputs before touching the machine
      ansible.builtin.assert:
        that:
          - server_name is match('^[a-z0-9.-]+$')
          - app_port | int &gt; 1023
        fail_msg: "Bad server_name or app_port for {{ inventory_hostname }}"

    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Render nginx.conf
      ansible.builtin.template:
        src: templates/nginx.conf.j2
        dest: /etc/nginx/nginx.conf
        owner: root
        group: root
        mode: "0644"
        validate: /usr/sbin/nginx -t -c %s
        backup: true
      notify: Reload nginx

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded</code></pre>
<p>The first play (<code>tasks: []</code>, no work at all) exists only to collect facts from the two <code>app</code> machines; the reason comes later. The first task of the web play is <code>assert</code>: it checks the inputs, and if they are wrong that host stops before anything is installed or written. To see who wins, prepare two tool files. <code>make-facts.mjs</code> writes fake facts for the simulation:</p>
<pre><code class="language-javascript">// Fake facts for the simulation. A real run gets them from each machine.
import fs from 'node:fs';
fs.mkdirSync('facts', { recursive: true });
const machines = [['web1', '10.0.0.11', 2], ['web2', '10.0.0.12', 4], ['app1', '10.0.0.31', 2], ['app2', '10.0.0.32', 2]];
for (const [name, address, cpus] of machines) {
  const facts = { distribution: 'Ubuntu', distribution_version: '24.04', processor_vcpus: cpus, default_ipv4: { address } };
  fs.writeFileSync(&#96;facts/&#36;{name}.json&#96;, &#96;&#36;{JSON.stringify(facts, null, 2)}&#92;n&#96;);
}
console.log(&#96;wrote &#36;{machines.length} fact files into facts/&#96;);</code></pre>
<div class="out">wrote 4 fact files into facts/</div>
<div class="callout ok"><p><strong>The long file below is only a simulation tool:</strong> copy it as it is and run it; you do <em>not</em> need to understand any of the JavaScript. The lesson is about Ansible, and it is in the output and the explanation that follow.</p></div>
<p><code>vars-sim.mjs</code> reads your own inventory, <code>group_vars</code>, playbook and template (needs <code>npm install js-yaml@4</code>). It <em>keeps</em> the precedence order of levels 3–10, 12 and 22, the rule "a later value replaces the earlier one entirely", and <code>trim_blocks</code>. It <em>skips</em> SSH, roles, <code>vars_files</code>, <code>set_fact</code>, <code>register</code>, running tasks (including <code>assert</code>) and almost all of real Jinja2.</p>
<pre><code class="language-javascript">// vars-sim.mjs — node vars-sim.mjs explain|render|cond &lt;playbook.yml&gt; &lt;host&gt; [names] [-e ...] [--limit group]
// Keeps: a subset of the documented precedence order, whole-value replacement, trim_blocks.
// Skips: SSH, roles, set_fact, register, tasks, and most of Jinja2. Facts are fake JSON files.
import fs from 'node:fs';
import yaml from 'js-yaml';

const args = process.argv.slice(2);
const extra = {};
// key=value: split on spaces outside quotes, as Ansible does; every value is a string
function addPairs(text) {
  const word = /(?:[^&#92;s"']+|"[^"]*"|'[^']*')+/g;
  if (text.replace(word, '').trim()) throw new Error('unbalanced quotes in -e');
  for (const pair of text.match(word) ?? []) {
    const eq = pair.indexOf('=');
    if (eq &gt; 0) extra[pair.slice(0, eq)] = pair.slice(eq + 1).replace(/^(["'])(.*)&#92;1$/, '$2');
  }
}
let limit = null;
const rest = [];
for (let i = 0; i &lt; args.length; i++) {
  if (args[i] === '-e') {
    const text = args[++i];
    if (text.startsWith('{')) Object.assign(extra, JSON.parse(text));
    else addPairs(text);
  } else if (args[i] === '--limit') limit = args[++i];
  else rest.push(args[i]);
}
const [cmd, playbook, host, ...names] = rest;
const load = (p) =&gt; (fs.existsSync(p) ? yaml.load(fs.readFileSync(p, 'utf8')) ?? {} : {});

const inv = load('inventory/hosts.yml').all;
const groups = Object.fromEntries(Object.entries(inv.children).map(([g, n]) =&gt; [g, Object.keys(n.hosts)]));
const plays = load(playbook);
const myGroups = Object.keys(groups).filter((g) =&gt; groups[g].includes(host)).sort();
const play = plays.find((p) =&gt; myGroups.includes(p.hosts) &amp;&amp; p.tasks.length &gt; 0);

// Lowest precedence first. The number is the position in the official list of 22.
function layersFor(name) {
  const hostLine = myGroups.map((g) =&gt; inv.children[g].hosts[name]).find(Boolean);
  const own = Object.keys(groups).filter((g) =&gt; groups[g].includes(name)).sort();
  return [
    [3, 'inventory/hosts.yml, group vars', inv.vars],
    [4, 'inventory/group_vars/all.yml', load('inventory/group_vars/all.yml')],
    [5, 'group_vars/all.yml (playbook)', load('group_vars/all.yml')],
    ...own.map((g) =&gt; [6, &#96;inventory/group_vars/&#36;{g}.yml&#96;, load(&#96;inventory/group_vars/&#36;{g}.yml&#96;)]),
    ...own.map((g) =&gt; [7, &#96;group_vars/&#36;{g}.yml (playbook)&#96;, load(&#96;group_vars/&#36;{g}.yml&#96;)]),
    [8, 'inventory/hosts.yml, host line', hostLine],
    [9, &#96;inventory/host_vars/&#36;{name}.yml&#96;, load(&#96;inventory/host_vars/&#36;{name}.yml&#96;)],
    [10, &#96;host_vars/&#36;{name}.yml (playbook)&#96;, load(&#96;host_vars/&#36;{name}.yml&#96;)],
    [12, &#96;play vars (&#36;{playbook})&#96;, play?.vars],
    [22, 'extra vars (-e)', extra],
  ];
}
const merged = (name) =&gt; Object.assign({}, ...layersFor(name).map(([, , v]) =&gt; v ?? {}));

// Facts exist only for hosts that some play really targets (after --limit).
const targeted = new Set(plays.flatMap((p) =&gt; groups[p.hosts] ?? []));
const gathered = [...targeted].filter((h) =&gt; !limit || groups[limit].includes(h));
const factsOf = (h) =&gt; (gathered.includes(h) ? JSON.parse(fs.readFileSync(&#96;facts/&#36;{h}.json&#96;, 'utf8')) : undefined);
const hostvars = Object.fromEntries(Object.values(groups).flat().map((h) =&gt; [h, { ...merged(h), ansible_facts: factsOf(h) }]));
const scope = { ...merged(host), ansible_facts: factsOf(host), inventory_hostname: host, groups, hostvars };

// A very small piece of Jinja2: paths, filters default/bool/combine, if, for, set.
const truthy = (v) =&gt; !(v === undefined || v === null || v === false || v === 0 || v === ''
  || (Array.isArray(v) &amp;&amp; v.length === 0) || (typeof v === 'object' &amp;&amp; Object.keys(v).length === 0));
const toBool = (v) =&gt; v === true || v === 1 || ['yes', 'on', 'true', '1'].includes(String(v).toLowerCase());
// split on "|" only outside parentheses
function splitPipes(expr) {
  const parts = [''];
  let depth = 0;
  for (const c of expr) {
    depth += c === '(' ? 1 : c === ')' ? -1 : 0;
    if (c === '|' &amp;&amp; depth === 0) parts.push('');
    else parts[parts.length - 1] += c;
  }
  return parts.map((p) =&gt; p.trim());
}
function evaluate(expr, vars) {
  const [head, ...filters] = splitPipes(expr);
  let value = head === '{}' ? {} : lookup(head, vars);
  let missing = value === undefined ? head : null;
  for (const f of filters) {
    const [, fname, arg] = f.match(/^(&#92;w+)(?:&#92;((.*)&#92;))?$/);
    if (fname === 'default') { if (value === undefined) { value = literal(arg, vars); missing = null; } continue; }
    if (missing) break;
    if (fname === 'bool') value = toBool(value);
    else if (fname === 'combine') value = { ...value, ...evaluate(arg, vars) };
    else throw new Error(&#96;the simulation does not know the filter &#36;{fname}&#96;);
  }
  if (missing) throw new Error(&#96;undefined: &#36;{missing}&#96;);
  return value;
}
const literal = (text, vars) =&gt; (/^[&#92;d{'"]/.test(text) ? yaml.load(text) : evaluate(text, vars));
function lookup(path, vars) {
  const parts = [...path.matchAll(/&#92;[('?)([&#92;w]+)&#92;1&#92;]|&#92;.?(&#92;w+)/g)];
  let value = vars;
  for (const [, quote, inBrackets, plain] of parts) {
    const key = plain ?? (quote === "'" ? inBrackets : vars[inBrackets]);
    value = value?.[key];
  }
  return value;
}
function render(template, vars) {
  // trim_blocks: the first newline after a {% %} tag disappears (the template module's default)
  const tokens = template.replace(/(&#92;{%.*?%&#92;})&#92;n/g, '$1').split(/(&#92;{&#92;{.*?&#92;}&#92;}|&#92;{%.*?%&#92;})/);
  const run = (from, to, local) =&gt; {
    let out = '';
    for (let i = from; i &lt; to; i++) {
      const t = tokens[i];
      if (t.startsWith('{{')) out += evaluate(t.slice(2, -2).trim(), local);
      else if (t.startsWith('{%')) {
        const [word, ...words] = t.slice(2, -2).trim().split(' ');
        if (word === 'set') {
          const [, key, expr] = words.join(' ').match(/^(&#92;w+) = (.*)$/);
          local[key] = evaluate(expr, local);
          continue;
        }
        let end = i + 1;
        while (!tokens[end].includes(&#96;end&#36;{word}&#96;)) end++;
        if (word === 'if' &amp;&amp; truthy(evaluate(words.join(' '), local))) out += run(i + 1, end, local);
        if (word === 'for') for (const item of evaluate(words[2], local)) out += run(i + 1, end, { ...local, [words[0]]: item });
        i = end;
      } else out += t;
    }
    return out;
  };
  return run(0, tokens.length, { ...vars });
}

if (!args.includes('--raw')) console.log('MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"');
const show = (v) =&gt; JSON.stringify(v);
if (cmd === 'explain') {
  console.log(&#96;host &#36;{host}, playbook &#36;{playbook}&#96;);
  for (const key of names) {
    const found = layersFor(host).filter(([, , v]) =&gt; v &amp;&amp; key in v).reverse();
    console.log(&#96;&#92;n&#36;{key} = &#36;{found.length ? show(found[0][2][key]) : '(undefined)'}&#96;);
    found.forEach(([n, from, v], i) =&gt; console.log(&#96;  &#36;{String(n).padStart(2)}  &#36;{from.padEnd(36)} &#36;{show(v[key])}&#36;{i === 0 ? '   &lt;== wins' : ''}&#96;));
  }
} else if (cmd === 'cond') {
  const v = scope[names[0]];
  console.log(&#96;&#36;{names[0]} = &#36;{show(v)} (&#36;{typeof v})&#96;);
  console.log(&#96;  {% if &#36;{names[0]} %}         -&gt; &#36;{truthy(v)}&#96;);
  console.log(&#96;  {% if &#36;{names[0]} | bool %}  -&gt; &#36;{toBool(v)}&#96;);
} else if (cmd === 'render') {
  try {
    process.stdout.write(render(fs.readFileSync('templates/nginx.conf.j2', 'utf8'), scope));
  } catch (error) {
    console.log(&#96;FAILED on &#36;{host}: &#36;{error.message}&#96;);
    console.log('Nothing is written to the server.');
    process.exitCode = 2;
  }
}</code></pre>
<pre><code class="language-bash">node make-facts.mjs
node vars-sim.mjs explain site.yml web2 app_port worker_connections limits</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web2, playbook site.yml

app_port = 3000
  12  play vars (site.yml)                 3000   &lt;== wins
   9  inventory/host_vars/web2.yml         3001
   4  inventory/group_vars/all.yml         3000

worker_connections = 2048
   7  group_vars/web.yml (playbook)        2048   &lt;== wins
   6  inventory/group_vars/web.yml         1024
   4  inventory/group_vars/all.yml         768

limits = {"body_mb":50}
   9  inventory/host_vars/web2.yml         {"body_mb":50}   &lt;== wins
   4  inventory/group_vars/all.yml         {"body_mb":10,"timeout_s":60}</div>
<p>Read top down; the first line is the winner. Three things should startle you:</p>
<ol>
<li><code>app_port</code>: you set 3001 for web2 alone, and the machine still gets <strong>3000</strong>. No error, no warning.</li>
<li><code>worker_connections</code>: the inventory says 1024, but the forgotten file next to the playbook (level 7) overrides it with <strong>2048</strong>.</li>
<li><code>limits</code>: web2 only wanted to change <code>body_mb</code>, and as a result <code>timeout_s</code> <strong>disappeared</strong>. Something will break on this later.</li>
</ol>
<p>Fix the first: remove <code>vars:</code> from the play and leave the default in <code>inventory/group_vars/all.yml</code> (already there). That is the whole difference between <code>site-fixed.yml</code> and <code>site.yml</code> (copy the file and delete the two lines <code>vars:</code> and <code>app_port: 3000</code>):</p>
<pre><code class="language-bash">node vars-sim.mjs explain site-fixed.yml web2 app_port</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web2, playbook site-fixed.yml

app_port = 3001
   9  inventory/host_vars/web2.yml         3001   &lt;== wins
   4  inventory/group_vars/all.yml         3000</div>
<p><code>-e</code>, in turn, beats everything. Note the quotes around 3999:</p>
<pre><code class="language-bash">node vars-sim.mjs explain site.yml web2 app_port -e app_port=3999</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web2, playbook site.yml

app_port = "3999"
  22  extra vars (-e)                      "3999"   &lt;== wins
  12  play vars (site.yml)                 3000
   9  inventory/host_vars/web2.yml         3001
   4  inventory/group_vars/all.yml         3000</div>
<p>According to the documentation, a value passed as <code>key=value</code> is always a <strong>string</strong>. For numbers, booleans or lists pass JSON: <code>-e '{"app_port": 3999}'</code>, or load a whole file: <code>-e "@prod.yml"</code>.</p>
<p>The <code>key=value</code> form also <strong>splits on spaces</strong>: <code>-e "a=1 b=2"</code> is <em>two</em> variables. A value containing a space needs a second layer of quotes (<code>-e "motd='hello there'"</code>) or JSON.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting "default" values in the play's <code>vars:</code>.</strong> It sounds like a default but it is level 12 and overrides every <code>group_vars</code> and <code>host_vars</code>. A special machine or environment is ignored while the playbook stays green. Real defaults belong in <code>group_vars/all</code> (inside a role, in <code>defaults/</code>); keep play <code>vars:</code> for things you do <em>not</em> want the inventory to override.</p></div>

<h3>ansible_facts: ask the machine instead of guessing</h3>
<p>By default every play starts with <em>Gathering Facts</em>: the <code>ansible.builtin.setup</code> module runs on the target and returns a dictionary (a key–value table) called <code>ansible_facts</code>. Some frequently used keys:</p>
<table><thead><tr><th>Expression</th><th>Tells you</th><th>Used to</th></tr></thead><tbody>
<tr><td><code>ansible_facts['distribution']</code></td><td>distribution name</td><td>choose how to install per operating system</td></tr>
<tr><td><code>ansible_facts['distribution_version']</code></td><td>version</td><td>refuse machines that are too old</td></tr>
<tr><td><code>ansible_facts['processor_vcpus']</code></td><td>number of virtual CPUs</td><td>tune process counts</td></tr>
<tr><td><code>ansible_facts['memtotal_mb']</code></td><td>RAM in MB</td><td>tune caches</td></tr>
<tr><td><code>ansible_facts['default_ipv4']['address']</code></td><td>IP of the default route interface</td><td>point one machine at another</td></tr>
</tbody></table>
<p>See all facts of a machine with an ad-hoc command, optionally narrowed by <code>filter</code> (not run in this lesson; it is in <code>run.sh</code> at the end):</p>
<pre><code class="language-bash">ansible web1 -i inventory/hosts.yml -m ansible.builtin.setup -a "filter=ansible_distribution*"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible) — on your machine you should see:</strong> a JSON block under the key <code>ansible_facts</code> containing only entries whose names start with <code>ansible_distribution</code>. <strong>Done when:</strong> the distribution and version match the VM you built.</p></div>
<p>Older code writes <code>ansible_distribution</code> (facts "injected" as top-level variables). The porting guide for ansible-core 2.20 says this injection is deprecated and will be off by default from 2.24. Write <code>ansible_facts['distribution']</code> (inside <code>ansible_facts</code> the key has no <code>ansible_</code> prefix).</p>
<p>Four <strong>magic variables</strong> (set by Ansible itself; do not reuse their names):</p>
<ul>
<li><code>inventory_hostname</code>: the current host's name as written in the inventory.</li>
<li><code>groups</code>: every group and its list of hosts.</li>
<li><code>group_names</code>: the groups the current host belongs to.</li>
<li><code>hostvars</code>: read variables and facts of <em>another host</em>.</li>
</ul>
<p>Besides built-in facts, you can create values while running. This snippet is not run in the lesson:</p>
<pre><code class="language-yaml">- name: Ask nginx for its version
  ansible.builtin.command: nginx -v
  register: nginx_version
  changed_when: false

- name: Keep a derived value for later tasks
  ansible.builtin.set_fact:
    is_small_machine: "{{ ansible_facts['memtotal_mb'] &lt; 2048 }}"

- name: Show the effective values on this host
  ansible.builtin.debug:
    msg: "{{ inventory_hostname }} port={{ app_port }} connections={{ worker_connections }}"</code></pre>
<p>The most useful habit here is the final <code>debug</code> task: when in doubt about a value, <em>print it on that very host</em> instead of reasoning from memory. And <code>"{{ … }}"</code> must be quoted when it starts a YAML value, as lesson 7.2 showed.</p>
<p>If you set <code>gather_facts: false</code> for speed, <code>ansible_facts</code> holds no data, and a template that needs facts fails.</p>

<h3>The nginx.conf template: one mould for the whole file</h3>
<p><strong>Jinja2</strong> is the templating language Ansible uses. Three kinds of markers: <code>{{ … }}</code> prints a value, <code>{% … %}</code> is a statement (<code>if</code>, <code>for</code>, <code>set</code>), <code>{# … #}</code> is a comment that does not appear in the result.</p>
<p>Three things are enough to read the template:</p>
<ul>
<li><strong>Statement blocks must be closed.</strong> <code>{% for x in some_list %}</code> repeats what is inside for each item and ends with <code>{% endfor %}</code>. <code>{% if condition %}</code> keeps what is inside only when the condition is true and ends with <code>{% endif %}</code>.</li>
<li><code>{% set p = … %}</code> creates a temporary variable for use in the template. It is a single line with no closing tag.</li>
<li><code>x | f</code> passes <code>x</code> through the <strong>filter</strong> <code>f</code> and takes the result. <code>port | default(3000)</code>: use 3000 if <code>port</code> is undefined. <code>debug | bool</code>: turn a string such as <code>"false"</code> into a real false.</li>
</ul>
<p>A small example. The input is <code>names = ["app1", "app2"]</code>, <code>debug = "false"</code>, and <code>port</code> is not defined. The template:</p>
<pre><code class="language-text">{% set p = port | default(3000) %}
{% for name in names %}
server {{ name }}:{{ p }};
{% endfor %}
{% if debug | bool %}
# debug on
{% endif %}</code></pre>
<p>The result (an illustration; trace it line by line): the loop runs twice and the <code>if</code> block is dropped.</p>
<pre><code class="language-text">server app1:3000;
server app2:3000;</code></pre>
<p>Now the real one. <code>templates/nginx.conf.j2</code> manages the <em>entire</em> <code>nginx.conf</code>:</p>
<pre><code class="language-text"># {{ ansible_managed }}
# Built for {{ inventory_hostname }} ({{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }})
user www-data;
worker_processes {{ ansible_facts['processor_vcpus'] }};
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    worker_connections {{ worker_connections }};
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    server_tokens off;
{% if gzip_enabled | bool %}
    gzip on;
{% endif %}

    upstream labflow_app {
{% for host in groups['app'] %}
        server {{ hostvars[host]['ansible_facts']['default_ipv4']['address'] }}:{{ app_port }};
{% endfor %}
    }

    server {
        listen 80;
        server_name {{ server_name }};
        client_max_body_size {{ limits.body_mb }}m;

        location / {
            proxy_pass http://labflow_app;
            proxy_set_header Host $host;
            proxy_read_timeout {{ limits.timeout_s }}s;
        }
    }
}</code></pre>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/nginx/learn?lessonSlug=nginx-0-3-cau-hinh-dau-tien">Nginx 0.3 — the smallest working config</a> and <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — the upstream block</a>: <code>events</code>, <code>http</code> and <code>server</code> nest, and <code>upstream</code> lists the machines behind. The one new thing here is that the list is <em>generated from the inventory</em>. Add a host to the <code>app</code> group and nginx gains a <code>server</code> line.</p></div>
<p>Read three places carefully:</p>
<ul>
<li><code>$host</code> is an <em>nginx</em> variable. Jinja2 leaves it alone because it is not inside <code>{{ }}</code>.</li>
<li><code>{% for host in groups['app'] %}</code> walks over each application host, and <code>hostvars[host]['ansible_facts']…</code> reads that host's IP.</li>
<li><code>worker_processes</code> comes from a fact so you can watch it change per machine. In real life nginx has <code>worker_processes auto;</code>, and that is enough.</li>
</ul>
<p>Render it for web1:</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
# Managed by Ansible - do not edit by hand
# Built for web1 (Ubuntu 24.04)
user www-data;
worker_processes 2;
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    worker_connections 2048;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    server_tokens off;
    gzip on;

    upstream labflow_app {
        server 10.0.0.31:3000;
        server 10.0.0.32:3000;
    }

    server {
        listen 80;
        server_name labflow.test;
        client_max_body_size 10m;

        location / {
            proxy_pass http://labflow_app;
            proxy_set_header Host $host;
            proxy_read_timeout 60s;
        }
    }
}</div>
<p>No <code>{{</code> is left, and the <code>{% … %}</code> lines leave no blank lines. That is <code>trim_blocks</code> (drop the newline right after a statement tag), <strong>on</strong> by default in the <code>template</code> module. <code>lstrip_blocks</code> (drop the leading spaces before a statement tag) is <strong>off</strong> by default: if you indent <code>{% if %}</code>, those spaces can leak into the file. The simple way: keep statement tags against the left margin, as above.</p>
<p>When the template must print a literal <code>{{ … }}</code> (such as a <code>docker ps</code> format), wrap it in <code>raw</code> (not run in this lesson):</p>
<pre><code class="language-text">docker ps --format '{% raw %}{{.Names}}{% endraw %}'</code></pre>
<p>The <code>Render nginx.conf</code> task has two safety nets. <code>validate: /usr/sbin/nginx -t -c %s</code> checks the <em>temporary copy</em> (its path replaces <code>%s</code>) before the real file is replaced; if it fails, the old file stays. <code>backup: true</code> keeps the old version with a timestamp. Lesson 7.2 could not use <code>validate</code> because that file was only a <code>server</code> fragment; here the template is a complete file, so it works. Because <code>nginx -t</code> reads the temporary copy from another folder, every <code>include</code> in the template uses an absolute path.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible or nginx).</strong> Two things to know before applying: this template <em>replaces the whole</em> <code>/etc/nginx/nginx.conf</code> and no longer has <code>include sites-enabled</code>, so the site from lesson 7.2 on the same VM would stop being served — try it on a separate VM. And <code>validate</code> only proves what <code>nginx -t</code> can prove, see <a href="/courses/nginx/learn?lessonSlug=nginx-11-2-nginx-t-chung-minh-gi">Nginx 11.2</a>.</p></div>
<p>The first line <code>{{ ansible_managed }}</code> is a "do not edit by hand" sign. This lesson sets the value itself in <code>group_vars/all.yml</code>, because the current configuration reference marks the <code>ansible_managed</code> setting in <code>ansible.cfg</code> as deprecated and recommends defining it like any variable. <strong>This requires ansible-core 2.19 or later.</strong> On older versions the <code>template</code> module overwrites your variable with the string configured in <code>ansible.cfg</code> (by default <code>Ansible managed</code>), so the first line of your file reads <code># Ansible managed</code> instead of what this lesson shows. Check with <code>ansible --version</code> (read the number after <code>core</code>). Do not put the current time at the top of the file: content that differs on every run makes the task always <code>changed</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">lesson 7.3</a>).</p>
<p>If your <code>nginx.conf</code> is <em>bind-mounted</em> (a host file attached directly into a container), the inode trap (the file's number on disk) from lesson 7.2 still applies: replacing the file with a new one leaves the container looking at the old one. Compose stacks are handled in detail in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">lesson 8.4</a>.</p>

<h3>Three ways a template breaks, and how to read each</h3>
<p><strong>One: a dictionary is replaced entirely.</strong> By default (<code>hash_behaviour = replace</code>), when two places define <code>limits</code>, the winning value <em>replaces the whole thing</em> instead of mixing key by key. Like resubmitting a form: the new sheet replaces the old one, not only the line you filled.</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web2</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
FAILED on web2: undefined: limits.timeout_s
Nothing is written to the server.
exit code: 2</div>
<p>This failure is lucky: it stops before writing. By default Ansible treats an undefined variable as an error (the real message wording differs from the simulation). Fix it by giving the override its own name and merging on purpose with the <code>combine</code> filter. In <code>web2.yml</code> rename <code>limits:</code> to <code>limits_override:</code>; in the template add one <code>set</code> line right before <code>server {</code> and use <code>lim</code>:</p>
<p>Read the <code>set</code> line from the inside out: <code>limits_override | default({})</code> means "if this host overrides nothing, use an empty dictionary"; <code>limits | combine(…)</code> copies <code>limits</code> and then overwrites <em>each key</em> present in the override. For example, <code>{body_mb: 10, timeout_s: 60}</code> combined with <code>{body_mb: 50}</code> gives <code>{body_mb: 50, timeout_s: 60}</code>.</p>
<pre><code class="language-text">{% set lim = limits | combine(limits_override | default({})) %}
    server {
        ...
        client_max_body_size {{ lim.body_mb }}m;
        ...
            proxy_read_timeout {{ lim.timeout_s }}s;</code></pre>
<p>Render both hosts and compare (a real <code>diff</code> command over two files produced by the simulation):</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1 --raw &gt; web1.conf
node vars-sim.mjs render site-fixed.yml web2 --raw &gt; web2.conf
diff -u web1.conf web2.conf</code></pre>
<div class="out">--- web1.conf
+++ web2.conf
@@ -1,7 +1,7 @@
 # Managed by Ansible - do not edit by hand
-# Built for web1 (Ubuntu 24.04)
+# Built for web2 (Ubuntu 24.04)
 user www-data;
-worker_processes 2;
+worker_processes 4;
 pid /run/nginx.pid;
 include /etc/nginx/modules-enabled/*.conf;
 
@@ -16,14 +16,14 @@
     gzip on;
 
     upstream labflow_app {
-        server 10.0.0.31:3000;
-        server 10.0.0.32:3000;
+        server 10.0.0.31:3001;
+        server 10.0.0.32:3001;
     }
 
     server {
         listen 80;
         server_name labflow.test;
-        client_max_body_size 10m;
+        client_max_body_size 50m;
 
         location / {
             proxy_pass http://labflow_app;
exit code: 1</div>
<p>This is the picture to remember: one template, two files, different exactly where you intended (this host has 4 CPUs, points at port 3001, allows 50 MB uploads). <code>diff</code> exiting with 1 means "they differ", not an error. You could switch <code>hash_behaviour</code> to <code>merge</code>, but the documentation advises new projects to avoid it: it changes the meaning of <em>every</em> playbook.</p>
<p><strong>Two: facts of another host were never collected.</strong> <code>--limit web</code> means "touch only the web group". It also cuts off the first play, so nobody asks <code>app1</code> and <code>app2</code> for facts:</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1 --limit web</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
FAILED on web1: undefined: hostvars[host]['ansible_facts']['default_ipv4']['address']
Nothing is written to the server.
exit code: 2</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Whole playbook</span><span class="lz-t">Play 1 asks app1, app2</span><span class="lz-d">Facts are kept for the run.</span></div>
<div class="lz-step"><span class="lz-k">Play 2</span><span class="lz-t">web reads hostvars</span><span class="lz-d">The IPs are there, the template renders.</span></div>
<div class="lz-step"><span class="lz-k">With --limit web</span><span class="lz-t">Play 1 has no hosts left</span><span class="lz-d">app's hostvars lack facts, the template task fails.</span></div>
</div>
<p>Prevention: run <code>--limit web,app</code>; or enable fact caching (facts stored between runs, and possibly stale); or record the IP as an inventory variable if it rarely changes.</p>
<p>Enable fact caching with an <code>ansible.cfg</code> file inside <code>ansible74/</code> (run your commands from that folder). This snippet is <strong>not run in this lesson</strong>:</p>
<pre><code class="language-text">[defaults]
gathering = smart
fact_caching = jsonfile
fact_caching_connection = .facts_cache
fact_caching_timeout = 3600</code></pre>
<p><code>jsonfile</code> stores each host's facts as a file in the <code>.facts_cache</code> folder and keeps it for 3600 seconds (one hour). <code>smart</code> means a host with unexpired facts is not asked again. The cache starts empty, so <strong>one run that gathers the <code>app</code> group's facts must come first</strong>; only then can <code>--limit web</code> read them:</p>
<pre><code class="language-bash">ansible-playbook -i inventory/hosts.yml site-fixed.yml --limit app
ansible-playbook -i inventory/hosts.yml site-fixed.yml --limit web</code></pre>
<p>After an hour the cache expires and the error returns. If a host changes its IP while the cache is still valid, the template uses the old IP. Keep <code>.facts_cache</code> out of Git.</p>
<p><strong>Three: the string "false" counts as true.</strong></p>
<pre><code class="language-bash">node vars-sim.mjs cond site-fixed.yml web1 gzip_enabled -e gzip_enabled=false
node vars-sim.mjs cond site-fixed.yml web1 gzip_enabled -e '{"gzip_enabled": false}'</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
gzip_enabled = "false" (string)
  {% if gzip_enabled %}         -&gt; true
  {% if gzip_enabled | bool %}  -&gt; false
MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
gzip_enabled = false (boolean)
  {% if gzip_enabled %}         -&gt; false
  {% if gzip_enabled | bool %}  -&gt; false</div>
<p>A non-empty string is "true", even the word <code>false</code>. The lesson's template writes <code>{% if gzip_enabled | bool %}</code>, so it holds up either way. For <code>when:</code>, from ansible-core 2.19 a condition that does not produce a real boolean raises an error (lesson 7.1 mentioned it); <code>| bool</code> solves both.</p>
<p>Two more protective filters: <code>{{ x | default(768) }}</code> substitutes only when <code>x</code> is <em>undefined</em>; to substitute for an empty string too, write <code>default(768, true)</code>. Conversely <code>{{ x | mandatory }}</code> requires a value. Do not sprinkle <code>default</code> everywhere: it turns a misspelled variable name into a wrong value that runs smoothly.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>--check --diff</code> shows no error, so you trust the values.</strong> A wrongly overridden value (3000 instead of 3001) is still a valid configuration: no tool knows what you <em>meant</em> to write. Read the diff line by line, and add <code>assert</code> for things that must be true in prod.</p></div>

<h3>The attacker's view: variables are input, and the template pastes them into config</h3>
<p>A template only joins text. It does not know that <code>server_name</code> should be a domain name. If the value comes from a text box in a CI job and is fed into <code>-e</code> (here as JSON, so the whole string, spaces included, lands in <code>server_name</code>):</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1 -e '{"server_name": "labflow.test; return 301 http://evil.example"}' | grep -n -A1 'server_name'</code></pre>
<div class="out">26:        server_name labflow.test; return 301 http://evil.example;
27-        client_max_body_size 10m;</div>
<p>The <code>;</code> ends the <code>server_name</code> directive and opens a new redirect. This is well-formed nginx syntax, so <code>nginx -t</code> is unlikely to save you. The simulation does not run <code>assert</code>; on real Ansible the condition <code>server_name is match('^[a-z0-9.-]+$')</code> in <code>site.yml</code> blocks this value.</p>
<p>Worse is a CI job that glues strings, as in <code>-e "server_name=&#36;INPUT"</code>. The <code>key=value</code> form splits on spaces, so a single space lets whoever types the input <em>set other variables too</em>. With <code>INPUT</code> equal to <code>x ansible_host=203.0.113.9</code>:</p>
<pre><code class="language-bash">node vars-sim.mjs explain site-fixed.yml web1 server_name ansible_host -e "server_name=x ansible_host=203.0.113.9"</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web1, playbook site-fixed.yml

server_name = "x"
  22  extra vars (-e)                      "x"   &lt;== wins
   4  inventory/group_vars/all.yml         "labflow.test"

ansible_host = "203.0.113.9"
  22  extra vars (-e)                      "203.0.113.9"   &lt;== wins
   8  inventory/hosts.yml, host line       "192.0.2.11"</div>
<p><code>ansible_host</code> is the address Ansible will SSH to: the attacker has just steered the run to another machine (<code>-e</code> applies to <em>every</em> host). SSH checks host keys by default and may refuse an unknown machine, but many CI jobs switch that off, and it is not something to rely on. <code>assert</code> does not help, because <code>x</code> matches the domain pattern, and Ansible has already connected to gather facts before the first task. Lessons:</p>
<ul>
<li>Never splice outsiders' input into <code>-e</code>: level 22 overrides <em>any</em> variable, including connection variables.</li>
<li>If you must pass it, check the value in the CI job before calling Ansible, and let a tool build the JSON instead of gluing strings: <code>-e "&#36;(jq -cn --arg v "&#36;INPUT" '{server_name: &#36;v}')"</code> (not run in this lesson).</li>
<li>Validate inputs with an allowlist ("only these are permitted") using <code>assert</code>.</li>
<li>Facts are reported by the target. A compromised machine can lie, so do not use facts as proof for granting access.</li>
<li>No plain-text passwords in <code>group_vars</code> in Git — use <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Vault (lesson 8.2)</a>; give tasks that render secret files <code>no_log: true</code> and <code>diff: false</code>.</li>
</ul>

<h3>Run it on your VM</h3>
<p>Check that both playbooks and the variable files parse as YAML (a real run of <code>yaml-keys.mjs</code>):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
for (const file of ['site.yml', 'site-fixed.yml']) {
  const plays = yaml.load(fs.readFileSync(file, 'utf8'));
  for (const p of plays) console.log(&#96;&#36;{file.padEnd(15)} hosts=&#36;{p.hosts.padEnd(4)} keys: &#36;{Object.keys(p).join(', ')}&#96;);
}
for (const file of ['inventory/hosts.yml', 'inventory/group_vars/all.yml', 'inventory/group_vars/web.yml', 'inventory/host_vars/web2.yml', 'group_vars/web.yml']) {
  console.log(&#96;&#36;{file.padEnd(32)} &#36;{Object.keys(yaml.load(fs.readFileSync(file, 'utf8'))).join(', ')}&#96;);
}</code></pre>
<div class="out">site.yml        hosts=app  keys: name, hosts, tasks
site.yml        hosts=web  keys: name, hosts, become, vars, tasks, handlers
site-fixed.yml  hosts=app  keys: name, hosts, tasks
site-fixed.yml  hosts=web  keys: name, hosts, become, tasks, handlers
inventory/hosts.yml              all
inventory/group_vars/all.yml     ansible_managed, server_name, app_port, gzip_enabled, worker_connections, limits
inventory/group_vars/web.yml     worker_connections
inventory/host_vars/web2.yml     app_port, limits
group_vars/web.yml               worker_connections</div>
<p>Then the real commands, in <code>run.sh</code> (the first line tells you your ansible-core version). Run them one line at a time:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# For YOUR machine (needs Ansible and a lab VM). Run one line at a time.
set -euo pipefail

ansible --version
ansible web1 -i inventory/hosts.yml -m ansible.builtin.setup -a "filter=ansible_distribution*"
ansible-inventory -i inventory/hosts.yml --host web2
ansible-inventory -i inventory/hosts.yml --playbook-dir . --host web2
ansible-playbook -i inventory/hosts.yml site-fixed.yml --syntax-check
ansible-playbook -i inventory/hosts.yml site-fixed.yml --check --diff
ansible-playbook -i inventory/hosts.yml site-fixed.yml</code></pre>
<div class="out">shellcheck run.sh: exit code 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ansible; the script was only checked with shellcheck) — on your machine you should see:</strong> <code>ansible-inventory --host web2</code> gives <code>app_port</code> as 3001 — it knows only the inventory, <em>not</em> the play's <code>vars:</code>; add <code>--playbook-dir .</code> to make sure it also reads the <code>group_vars</code> next to the playbook (then <code>worker_connections</code> must be 2048). <code>--check --diff</code> on a machine without nginx may stop midway (lesson 7.2). With only one VM, point both <code>web1</code> and <code>app1</code> at its IP and remove <code>web2</code> and <code>app2</code>. <strong>Done when:</strong> the second real run reports <code>changed=0</code> and <code>/etc/nginx/nginx.conf</code> contains the port you set.</p></div>

<h3>How teams do it</h3>
<ul>
<li>One inventory folder per environment (<code>inventories/dev</code>, <code>inventories/prod</code>), each with its own <code>group_vars</code>. Prod values then never act as defaults for a test machine. cuongthai.com hit a mistake of the same family on 10 October 2026: tests on a personal machine used the real R2 keys and test junk landed in the production bucket.</li>
<li>"One home per variable": pick a tier for each variable, and let PR review catch redefinitions elsewhere.</li>
<li>Prefix names (<code>nginx_worker_connections</code>) so two parts cannot collide.</li>
<li>A PR that changes a template comes with <code>--check --diff</code> output from a test machine.</li>
<li><code>-e</code> only for per-run values (the version to deploy), never as a "temporary fix" of configuration.</li>
</ul>
<p>An intern's first week often brings exactly one task: "I changed the value in <code>group_vars</code> and the server did not change". Method: <code>grep -rn "var_name" .</code> across the repo, compare with the 22 levels, print the value with <code>debug</code> on that host. It echoes a lesson from the cuongthai.com server with sshd configuration files: "written" is not "in effect" (there the rule is reversed, the value read <em>first</em> wins — every tool has its own rule, so look it up).</p>
<div class="note-ct"><p><strong>For cuongthai.com (one VPS, Compose, a script):</strong> with one machine and one <code>nginx.conf</code>, copying the file from the repo with <code>copy</code> is enough and easier to read. A template pays off when two or more machines or environments differ in a few lines, or when the upstream list follows the number of machines. What is worth doing even for one VPS is the principle: configuration lives in Git and travels with the deploy, because the incident "deploy-nha.sh never deployed nginx changes" came from a file outside the image that nothing copied.</p></div>

<h3>Interviewers will ask</h3>
<p><strong>Intern/Fresher: "How do group_vars and host_vars differ, and what if both set a variable?"</strong><br>
Model answer: "One attaches variables to a group, the other to a single host; on conflict host_vars wins because it is more specific."<br>
Follow-up: "So why might your host_vars be ignored?" — play <code>vars</code>, role <code>vars</code>, <code>set_fact</code> and <code>-e</code> are all stronger.<br>
Common mistake: saying "host variables always beat everything".</p>
<p><strong>Fresher: "What is a fact, and can you turn it off?"</strong><br>
Model answer: "Information Ansible collects from the target at the start of each play, kept in ansible_facts. gather_facts: false turns it off for speed, if no task uses facts."<br>
Follow-up: "A web template needs the database host's IP, how?" — read it through <code>hostvars</code>, and make sure the database host's facts were gathered or cached.<br>
Common mistake: thinking facts are variables you declare.</p>
<p><strong>1–2 years: "You changed group_vars and the server did not change. How do you debug?"</strong><br>
Model answer: "Find every definition of the variable, print the value on that host, check group_vars next to the playbook, play and role vars, -e in the CI job; check the host really is in that group; only then check whether the handler ran."<br>
Follow-up: "Why does ansible-inventory disagree with the playbook run?" — it does not know play and role variables.<br>
Common mistake: adding <code>-e</code> to get it over with, leaving configuration nobody can trace.</p>
<p><strong>3+ years: "How would you design variables for many environments and teams?"</strong><br>
Model answer: "Separate inventories per environment; roles expose only prefixed defaults; role vars for internal constants; validate inputs with assert or role argument specs; secrets through Vault or a secret store; limit -e and avoid hash_behaviour=merge."<br>
Follow-up: "Why not enable merge for convenience?" — it changes behaviour globally, and third-party roles written for replace may misbehave; use <code>combine</code> where needed.<br>
Common mistake: reciting 22 levels without saying how to organise things so you rarely need them.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the lesson's folder tree, run <code>node make-facts.mjs</code> then <code>node vars-sim.mjs explain site.yml web2 app_port</code>. Before pressing Enter, write down your guess.</li>
<li>Create <code>site-fixed.yml</code> (without the play's <code>vars:</code>) and run again; then delete <code>group_vars/web.yml</code> next to the playbook and look at <code>worker_connections</code>.</li>
<li>Render web2, read the error, fix it with <code>limits_override</code> + <code>combine</code>, then <code>diff -u web1.conf web2.conf</code>.</li>
<li>Add a host <code>app3</code> to <code>inventory/hosts.yml</code> and to the list in <code>make-facts.mjs</code>; render again and find the new <code>server</code> line.</li>
</ol><p><strong>Done when:</strong> web2 renders, the upstream has three <code>server</code> lines on port 3001, <code>worker_connections</code> is 1024, and you can say which file each value came from.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Variable</span><span class="v">A name for a value you declare, which may differ per group or per host.</span></div>
<div class="kv"><span class="k">Fact</span><span class="v">Data Ansible collects from the target, kept in ansible_facts.</span></div>
<div class="kv"><span class="k">Template</span><span class="v">A file with blanks, rendered on the control node and then copied.</span></div>
<div class="kv"><span class="k">Jinja2</span><span class="v">The syntax {{ }}, {% %}, {# #} and its filters.</span></div>
<div class="kv"><span class="k">Filter</span><span class="v">A transformation written after |, such as default, bool, combine.</span></div>
<div class="kv"><span class="k">Precedence</span><span class="v">The rule deciding which value wins when names collide.</span></div>
<div class="kv"><span class="k">Extra vars</span><span class="v">Passed with -e, the strongest; key=value form is always a string.</span></div>
<div class="kv"><span class="k">Magic variable</span><span class="v">Set by Ansible itself: inventory_hostname, groups, hostvars…</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Variables are what you want, facts are what the machine has, and a template combines both into one file per host.</li>
<li><code>group_vars</code>/<code>host_vars</code> are searched next to the inventory and next to the playbook, and the playbook copy is stronger within the same kind.</li>
<li>Play <code>vars</code> override <code>host_vars</code>, <code>-e</code> overrides everything; put defaults in a low tier.</li>
<li>A dictionary with the same name is replaced entirely; merge deliberately with <code>combine</code>.</li>
<li>Reading another host's facts through <code>hostvars</code> works only if they were gathered — remember <code>--limit</code>.</li>
<li>Values are input: use <code>| bool</code>, <code>assert</code>, <code>validate</code>, and print the value when in doubt.</li>
</ul>

<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 — A first real playbook: users, SSH, firewall</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1 — Roles: defaults and vars</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2 — Vault</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪜</span>
  <span class="lc-body"><span class="lc-title">Ansible — Using variables</span><span class="lc-sub">The full precedence list and extra vars syntax.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_vars_facts.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Ansible — Facts and magic variables</span><span class="lc-sub">ansible_facts, local facts, hostvars and groups.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/template_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Ansible — template module</span><span class="lc-sub">validate, backup, trim_blocks and lstrip_blocks.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_filters.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Ansible — Filters</span><span class="lc-sub">default, mandatory, combine and omit.</span></span>
</a>
<a class="link-card" href="https://jinja.palletsprojects.com/en/stable/templates/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jinja — Template Designer Documentation</span><span class="lc-sub">Delimiters, whitespace control, raw blocks.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/porting_guides/porting_guide_core_2.20.html" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">ansible-core 2.20 porting guide</span><span class="lc-sub">The deprecation of injected fact variables.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Biến, facts và template</span>
<h2>Một khuôn cấu hình dùng được cho mọi máy, với điều kiện bạn biết giá trị nào đang thắng</h2>
<p class="lead">Hai máy web cần hai tệp <code>nginx.conf</code> hơi khác nhau, và cùng một biến được khai ở ba chỗ: máy nhận giá trị nào? Học xong bài này bạn đặt biến đúng chỗ bằng <code>group_vars</code>/<code>host_vars</code>, đọc <code>ansible_facts</code>, viết template Jinja2 cho nginx, và lần ra vì sao một giá trị "không ăn".</p>
<p>Cần có: inventory ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">bài 7.1</a>, playbook và handler ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">bài 7.2</a>, máy ảo ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22+. Máy soạn bài <strong>không có Ansible, không có Jinja2, không có nginx</strong>. Vì vậy: thứ tự biến và việc dựng template được <strong>mô phỏng</strong> bằng Node trên chính các tệp của bài (output có dòng MÔ PHỎNG, hoặc là kết quả so sánh hai tệp do mô phỏng sinh ra); phần đọc YAML và shellcheck <strong>chạy thật</strong>; lệnh <code>ansible…</code> là lệnh <strong>cho bạn gõ</strong>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Linux &amp; Bash 8.3 — Biến môi trường trong thực tế</a> và <a href="/courses/docker/learn?lessonSlug=dk-9-4-bien-profile">Docker 9.4 — Biến, .env và profile</a>: cùng một chương trình, đổi giá trị bên ngoài thì chạy khác; và khi một biến có nhiều nguồn thì phải có luật nguồn nào thắng. Ansible cũng vậy, nhưng nhiều nguồn hơn hẳn, và mỗi <em>máy</em> có bộ giá trị riêng.</p></div>

<h3>Biến, fact, template: ba thứ ghép thành một tệp</h3>
<p>Liên tưởng: trường in giấy báo cho phụ huynh. Tờ mẫu có chỗ trống (<strong>template</strong>, khuôn). Nhà trường điền những gì mình <em>quyết định</em>: học phí, hạn nộp (<strong>variable</strong>, biến). Còn chiều cao, cân nặng thì phải <em>đo trên chính học sinh</em> (<strong>fact</strong>, thông tin thu thập từ máy đích). Ghép lại, mỗi nhà nhận một tờ khác nhau từ cùng một mẫu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bạn viết</span><span class="lz-t">Biến</span><span class="lz-d">Điều bạn muốn: cổng ứng dụng, tên miền, giới hạn tải lên.</span></div>
<div class="lz-step"><span class="lz-k">Máy trả lời</span><span class="lz-t">Fact</span><span class="lz-d">Điều đang có: hệ điều hành, số CPU ảo, địa chỉ IP.</span></div>
<div class="lz-step"><span class="lz-k">Máy điều khiển</span><span class="lz-t">Dựng template</span><span class="lz-d">Jinja2 điền chỗ trống, riêng cho từng máy.</span></div>
<div class="lz-step"><span class="lz-k">Máy đích</span><span class="lz-t">So rồi ghi</span><span class="lz-d">Nội dung khác mới ghi, rồi gọi handler.</span></div>
</div>
<p>Điểm hay bị hiểu lầm: template được dựng <em>trên máy điều khiển</em> (máy bạn gõ <code>ansible-playbook</code>), không phải trên máy đích. Máy đích chỉ nhận tệp đã điền xong.</p>

<h3>group_vars và host_vars: đặt biến cạnh inventory</h3>
<p>Ở bài 7.1 bạn đã biết <strong>group_vars</strong> (thư mục chứa biến theo nhóm) và <strong>host_vars</strong> (biến theo từng máy), cùng luật "nhóm con thắng nhóm cha, biến của máy thắng biến của nhóm". Bài này thêm một điều gây rất nhiều bất ngờ: Ansible tìm hai thư mục đó ở <strong>hai nơi</strong>, cạnh inventory <em>và</em> cạnh playbook. Dựng thư mục <code>~/iac-lab/ansible74</code> như sau:</p>
<pre><code class="language-text">ansible74/
├── inventory/
│   ├── hosts.yml
│   ├── group_vars/all.yml      # mọi máy
│   ├── group_vars/web.yml      # nhóm web
│   └── host_vars/web2.yml      # riêng web2 (máy chạy thử bản mới)
├── group_vars/web.yml          # nằm CẠNH PLAYBOOK — tệp "ai đó thêm rồi quên"
├── templates/nginx.conf.j2
├── site.yml
├── site-fixed.yml
├── make-facts.mjs
└── vars-sim.mjs</code></pre>
<p><code>inventory/hosts.yml</code> có hai nhóm: <code>web</code> (hai máy chạy nginx) và <code>app</code> (hai máy chạy ứng dụng LabFlow). Địa chỉ <code>192.0.2.x</code> là dải dành cho tài liệu, hãy thay bằng IP máy ảo của bạn.</p>
<pre><code class="language-yaml">all:
  vars:
    ansible_user: deploy
  children:
    web:
      hosts:
        web1:
          ansible_host: 192.0.2.11
        web2:
          ansible_host: 192.0.2.12
    app:
      hosts:
        app1:
          ansible_host: 192.0.2.31
        app2:
          ansible_host: 192.0.2.32</code></pre>
<p><code>inventory/group_vars/all.yml</code> giữ giá trị mặc định cho mọi máy:</p>
<pre><code class="language-yaml">ansible_managed: "Managed by Ansible - do not edit by hand"
server_name: labflow.test
app_port: 3000
gzip_enabled: true
worker_connections: 768
limits:
  body_mb: 10
  timeout_s: 60</code></pre>
<p>Ba tệp nhỏ còn lại, theo thứ tự: <code>inventory/group_vars/web.yml</code>, <code>inventory/host_vars/web2.yml</code>, và <code>group_vars/web.yml</code> (cạnh playbook).</p>
<pre><code class="language-yaml">worker_connections: 1024</code></pre>
<pre><code class="language-yaml">app_port: 3001
limits:
  body_mb: 50</code></pre>
<pre><code class="language-yaml"># Ai đó thêm tệp này từ mấy tháng trước, cạnh playbook
worker_connections: 2048</code></pre>
<p>Vài luật đặt tên: tên biến chỉ gồm chữ, số, gạch dưới và không bắt đầu bằng số (<code>app-port</code> không hợp lệ). Nhiều biến quá thì thay tệp <code>web.yml</code> bằng <em>thư mục</em> <code>web/</code> chứa nhiều tệp; Ansible đọc chúng theo thứ tự tên.</p>

<h3>Thứ tự ưu tiên: danh sách 22 bậc, và bạn chỉ cần nhớ vài mốc</h3>
<p><strong>Precedence</strong> (thứ tự ưu tiên) trả lời câu "cùng tên biến khai ở nhiều chỗ thì ai thắng". Liên tưởng: quy định chung của trường, rồi quy định của khoa, rồi thông báo riêng của lớp, rồi lời thầy nói ngay trong buổi học. Cái sau đè cái trước. Bảng dưới là danh sách trong tài liệu Ansible (đọc ngày 09/12/2026), từ <em>yếu nhất</em> (1) đến <em>mạnh nhất</em> (22):</p>
<table><thead><tr><th>Bậc</th><th>Nguồn</th><th>Nói bằng lời</th></tr></thead><tbody>
<tr><td>1</td><td>command line values (ví dụ <code>-u</code>)</td><td>tuỳ chọn dòng lệnh, không phải biến</td></tr>
<tr><td>2</td><td>role defaults</td><td>mặc định của role (gói việc dùng lại, bài 8.1)</td></tr>
<tr><td>3</td><td>inventory file or script group vars</td><td>biến nhóm viết trong tệp inventory</td></tr>
<tr><td>4</td><td>inventory <code>group_vars/all</code></td><td>cạnh inventory, cho mọi máy</td></tr>
<tr><td>5</td><td>playbook <code>group_vars/all</code></td><td>cạnh playbook, cho mọi máy</td></tr>
<tr><td>6</td><td>inventory <code>group_vars/*</code></td><td>cạnh inventory, theo nhóm</td></tr>
<tr><td>7</td><td>playbook <code>group_vars/*</code></td><td>cạnh playbook, theo nhóm</td></tr>
<tr><td>8</td><td>inventory file or script host vars</td><td>biến máy viết trong tệp inventory</td></tr>
<tr><td>9</td><td>inventory <code>host_vars/*</code></td><td>cạnh inventory, theo máy</td></tr>
<tr><td>10</td><td>playbook <code>host_vars/*</code></td><td>cạnh playbook, theo máy</td></tr>
<tr><td>11</td><td>host facts, cached set_facts</td><td>fact của máy</td></tr>
<tr><td>12</td><td>play <code>vars</code></td><td>mục <code>vars:</code> trong play</td></tr>
<tr><td>13</td><td>play <code>vars_prompt</code></td><td>hỏi người chạy</td></tr>
<tr><td>14</td><td>play <code>vars_files</code></td><td>tệp biến do play nạp</td></tr>
<tr><td>15</td><td>role <code>vars</code></td><td>biến "cứng" của role</td></tr>
<tr><td>16</td><td>block vars</td><td>chỉ trong một khối task</td></tr>
<tr><td>17</td><td>task vars</td><td>chỉ trong một task</td></tr>
<tr><td>18</td><td><code>include_vars</code></td><td>nạp tệp biến giữa chừng</td></tr>
<tr><td>19</td><td>registered vars, <code>set_fact</code></td><td>giá trị tạo ra lúc đang chạy</td></tr>
<tr><td>20</td><td>role (và <code>include_role</code>) params</td><td>tham số truyền khi gọi role</td></tr>
<tr><td>21</td><td>include params</td><td>tham số truyền khi include</td></tr>
<tr><td>22</td><td>extra vars (<code>-e</code>)</td><td>dòng lệnh — luôn thắng</td></tr>
</tbody></table>
<p>Đừng học thuộc cả bảng. Nhớ bốn tầng này là đủ cho phần lớn tình huống:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mạnh nhất</span><span class="lz-v"><code>-e</code> trên dòng lệnh (22)</span></div>
<div class="lz-layer"><span class="lz-k">Trong playbook và role</span><span class="lz-v">play <code>vars</code>, role <code>vars</code>, <code>set_fact</code>… (12–21)</span></div>
<div class="lz-layer"><span class="lz-k">Inventory và group_vars/host_vars</span><span class="lz-v">all → nhóm → máy (3–10)</span></div>
<div class="lz-layer"><span class="lz-k">Yếu nhất</span><span class="lz-v">role <code>defaults</code> (2): chỗ đặt giá trị mong người khác ghi đè</span></div>
</div>
<p>Cái bẫy nằm ở tầng thứ hai: <strong>mục <code>vars:</code> trong playbook mạnh hơn <code>host_vars</code></strong>. Nhiều người nghĩ ngược lại: "khai riêng cho máy thì phải thắng". Playbook ở bài 7.2 đặt <code>app_port</code> trong <code>vars:</code> của play; <code>site.yml</code> của bài này giữ y thói quen đó:</p>
<pre><code class="language-yaml">- name: Collect facts from the app servers
  hosts: app
  tasks: []

- name: Configure the web servers
  hosts: web
  become: true
  vars:
    app_port: 3000
  tasks:
    - name: Check the inputs before touching the machine
      ansible.builtin.assert:
        that:
          - server_name is match('^[a-z0-9.-]+$')
          - app_port | int &gt; 1023
        fail_msg: "Bad server_name or app_port for {{ inventory_hostname }}"

    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Render nginx.conf
      ansible.builtin.template:
        src: templates/nginx.conf.j2
        dest: /etc/nginx/nginx.conf
        owner: root
        group: root
        mode: "0644"
        validate: /usr/sbin/nginx -t -c %s
        backup: true
      notify: Reload nginx

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded</code></pre>
<p>Play đầu tiên (<code>tasks: []</code>, không có việc nào) chỉ để thu thập fact của hai máy <code>app</code>; lý do ở phần sau. Task đầu tiên của play web là <code>assert</code>: nó kiểm đầu vào, sai thì máy đó dừng trước khi cài hay ghi bất cứ thứ gì. Để thấy ai thắng, chạy trước hai tệp công cụ. <code>make-facts.mjs</code> tạo fact giả cho mô phỏng:</p>
<pre><code class="language-javascript">// Fact giả cho mô phỏng. Chạy thật thì Ansible hỏi từng máy.
import fs from 'node:fs';
fs.mkdirSync('facts', { recursive: true });
const machines = [['web1', '10.0.0.11', 2], ['web2', '10.0.0.12', 4], ['app1', '10.0.0.31', 2], ['app2', '10.0.0.32', 2]];
for (const [name, address, cpus] of machines) {
  const facts = { distribution: 'Ubuntu', distribution_version: '24.04', processor_vcpus: cpus, default_ipv4: { address } };
  fs.writeFileSync(&#96;facts/&#36;{name}.json&#96;, &#96;&#36;{JSON.stringify(facts, null, 2)}&#92;n&#96;);
}
console.log(&#96;wrote &#36;{machines.length} fact files into facts/&#96;);</code></pre>
<div class="out">wrote 4 fact files into facts/</div>
<div class="callout ok"><p><strong>Tệp dài bên dưới chỉ là công cụ mô phỏng:</strong> chép nguyên để chạy, <em>không cần đọc hiểu</em> dòng JavaScript nào. Bài học là Ansible, nằm ở phần output và lời giải thích sau đó.</p></div>
<p><code>vars-sim.mjs</code> đọc chính inventory, <code>group_vars</code>, playbook và template của bạn (cần <code>npm install js-yaml@4</code>). Nó <em>giữ</em> thứ tự ưu tiên của các bậc 3–10, 12 và 22, luật "giá trị sau thay trọn giá trị trước", và <code>trim_blocks</code>. Nó <em>bỏ qua</em> SSH, role, <code>vars_files</code>, <code>set_fact</code>, <code>register</code>, việc chạy task (kể cả <code>assert</code>) và gần như toàn bộ Jinja2 thật.</p>
<pre><code class="language-javascript">// vars-sim.mjs — node vars-sim.mjs explain|render|cond &lt;playbook.yml&gt; &lt;máy&gt; [tên biến] [-e ...] [--limit nhóm]
// Giữ: một phần thứ tự ưu tiên trong tài liệu, thay trọn giá trị, trim_blocks.
// Bỏ qua: SSH, role, set_fact, register, task, và phần lớn Jinja2. Fact là tệp JSON giả.
import fs from 'node:fs';
import yaml from 'js-yaml';

const args = process.argv.slice(2);
const extra = {};
// key=value: tách theo khoảng trắng nằm ngoài nháy, như Ansible; giá trị nào cũng là chuỗi
function addPairs(text) {
  const word = /(?:[^&#92;s"']+|"[^"]*"|'[^']*')+/g;
  if (text.replace(word, '').trim()) throw new Error('unbalanced quotes in -e');
  for (const pair of text.match(word) ?? []) {
    const eq = pair.indexOf('=');
    if (eq &gt; 0) extra[pair.slice(0, eq)] = pair.slice(eq + 1).replace(/^(["'])(.*)&#92;1$/, '$2');
  }
}
let limit = null;
const rest = [];
for (let i = 0; i &lt; args.length; i++) {
  if (args[i] === '-e') {
    const text = args[++i];
    if (text.startsWith('{')) Object.assign(extra, JSON.parse(text));
    else addPairs(text);
  } else if (args[i] === '--limit') limit = args[++i];
  else rest.push(args[i]);
}
const [cmd, playbook, host, ...names] = rest;
const load = (p) =&gt; (fs.existsSync(p) ? yaml.load(fs.readFileSync(p, 'utf8')) ?? {} : {});

const inv = load('inventory/hosts.yml').all;
const groups = Object.fromEntries(Object.entries(inv.children).map(([g, n]) =&gt; [g, Object.keys(n.hosts)]));
const plays = load(playbook);
const myGroups = Object.keys(groups).filter((g) =&gt; groups[g].includes(host)).sort();
const play = plays.find((p) =&gt; myGroups.includes(p.hosts) &amp;&amp; p.tasks.length &gt; 0);

// Yếu nhất đứng trước. Số là bậc trong danh sách 22 bậc của tài liệu.
function layersFor(name) {
  const hostLine = myGroups.map((g) =&gt; inv.children[g].hosts[name]).find(Boolean);
  const own = Object.keys(groups).filter((g) =&gt; groups[g].includes(name)).sort();
  return [
    [3, 'inventory/hosts.yml, group vars', inv.vars],
    [4, 'inventory/group_vars/all.yml', load('inventory/group_vars/all.yml')],
    [5, 'group_vars/all.yml (playbook)', load('group_vars/all.yml')],
    ...own.map((g) =&gt; [6, &#96;inventory/group_vars/&#36;{g}.yml&#96;, load(&#96;inventory/group_vars/&#36;{g}.yml&#96;)]),
    ...own.map((g) =&gt; [7, &#96;group_vars/&#36;{g}.yml (playbook)&#96;, load(&#96;group_vars/&#36;{g}.yml&#96;)]),
    [8, 'inventory/hosts.yml, host line', hostLine],
    [9, &#96;inventory/host_vars/&#36;{name}.yml&#96;, load(&#96;inventory/host_vars/&#36;{name}.yml&#96;)],
    [10, &#96;host_vars/&#36;{name}.yml (playbook)&#96;, load(&#96;host_vars/&#36;{name}.yml&#96;)],
    [12, &#96;play vars (&#36;{playbook})&#96;, play?.vars],
    [22, 'extra vars (-e)', extra],
  ];
}
const merged = (name) =&gt; Object.assign({}, ...layersFor(name).map(([, , v]) =&gt; v ?? {}));

// Chỉ máy được một play thật sự đụng tới (sau --limit) mới có fact.
const targeted = new Set(plays.flatMap((p) =&gt; groups[p.hosts] ?? []));
const gathered = [...targeted].filter((h) =&gt; !limit || groups[limit].includes(h));
const factsOf = (h) =&gt; (gathered.includes(h) ? JSON.parse(fs.readFileSync(&#96;facts/&#36;{h}.json&#96;, 'utf8')) : undefined);
const hostvars = Object.fromEntries(Object.values(groups).flat().map((h) =&gt; [h, { ...merged(h), ansible_facts: factsOf(h) }]));
const scope = { ...merged(host), ansible_facts: factsOf(host), inventory_hostname: host, groups, hostvars };

// Một mẩu rất nhỏ của Jinja2: đường dẫn, lọc default/bool/combine, if, for, set.
const truthy = (v) =&gt; !(v === undefined || v === null || v === false || v === 0 || v === ''
  || (Array.isArray(v) &amp;&amp; v.length === 0) || (typeof v === 'object' &amp;&amp; Object.keys(v).length === 0));
const toBool = (v) =&gt; v === true || v === 1 || ['yes', 'on', 'true', '1'].includes(String(v).toLowerCase());
// chỉ tách theo "|" khi ở ngoài ngoặc tròn
function splitPipes(expr) {
  const parts = [''];
  let depth = 0;
  for (const c of expr) {
    depth += c === '(' ? 1 : c === ')' ? -1 : 0;
    if (c === '|' &amp;&amp; depth === 0) parts.push('');
    else parts[parts.length - 1] += c;
  }
  return parts.map((p) =&gt; p.trim());
}
function evaluate(expr, vars) {
  const [head, ...filters] = splitPipes(expr);
  let value = head === '{}' ? {} : lookup(head, vars);
  let missing = value === undefined ? head : null;
  for (const f of filters) {
    const [, fname, arg] = f.match(/^(&#92;w+)(?:&#92;((.*)&#92;))?$/);
    if (fname === 'default') { if (value === undefined) { value = literal(arg, vars); missing = null; } continue; }
    if (missing) break;
    if (fname === 'bool') value = toBool(value);
    else if (fname === 'combine') value = { ...value, ...evaluate(arg, vars) };
    else throw new Error(&#96;the simulation does not know the filter &#36;{fname}&#96;);
  }
  if (missing) throw new Error(&#96;undefined: &#36;{missing}&#96;);
  return value;
}
const literal = (text, vars) =&gt; (/^[&#92;d{'"]/.test(text) ? yaml.load(text) : evaluate(text, vars));
function lookup(path, vars) {
  const parts = [...path.matchAll(/&#92;[('?)([&#92;w]+)&#92;1&#92;]|&#92;.?(&#92;w+)/g)];
  let value = vars;
  for (const [, quote, inBrackets, plain] of parts) {
    const key = plain ?? (quote === "'" ? inBrackets : vars[inBrackets]);
    value = value?.[key];
  }
  return value;
}
function render(template, vars) {
  // trim_blocks: bỏ ký tự xuống dòng ngay sau thẻ {% %} (mặc định của module template)
  const tokens = template.replace(/(&#92;{%.*?%&#92;})&#92;n/g, '$1').split(/(&#92;{&#92;{.*?&#92;}&#92;}|&#92;{%.*?%&#92;})/);
  const run = (from, to, local) =&gt; {
    let out = '';
    for (let i = from; i &lt; to; i++) {
      const t = tokens[i];
      if (t.startsWith('{{')) out += evaluate(t.slice(2, -2).trim(), local);
      else if (t.startsWith('{%')) {
        const [word, ...words] = t.slice(2, -2).trim().split(' ');
        if (word === 'set') {
          const [, key, expr] = words.join(' ').match(/^(&#92;w+) = (.*)$/);
          local[key] = evaluate(expr, local);
          continue;
        }
        let end = i + 1;
        while (!tokens[end].includes(&#96;end&#36;{word}&#96;)) end++;
        if (word === 'if' &amp;&amp; truthy(evaluate(words.join(' '), local))) out += run(i + 1, end, local);
        if (word === 'for') for (const item of evaluate(words[2], local)) out += run(i + 1, end, { ...local, [words[0]]: item });
        i = end;
      } else out += t;
    }
    return out;
  };
  return run(0, tokens.length, { ...vars });
}

if (!args.includes('--raw')) console.log('MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"');
const show = (v) =&gt; JSON.stringify(v);
if (cmd === 'explain') {
  console.log(&#96;host &#36;{host}, playbook &#36;{playbook}&#96;);
  for (const key of names) {
    const found = layersFor(host).filter(([, , v]) =&gt; v &amp;&amp; key in v).reverse();
    console.log(&#96;&#92;n&#36;{key} = &#36;{found.length ? show(found[0][2][key]) : '(undefined)'}&#96;);
    found.forEach(([n, from, v], i) =&gt; console.log(&#96;  &#36;{String(n).padStart(2)}  &#36;{from.padEnd(36)} &#36;{show(v[key])}&#36;{i === 0 ? '   &lt;== wins' : ''}&#96;));
  }
} else if (cmd === 'cond') {
  const v = scope[names[0]];
  console.log(&#96;&#36;{names[0]} = &#36;{show(v)} (&#36;{typeof v})&#96;);
  console.log(&#96;  {% if &#36;{names[0]} %}         -&gt; &#36;{truthy(v)}&#96;);
  console.log(&#96;  {% if &#36;{names[0]} | bool %}  -&gt; &#36;{toBool(v)}&#96;);
} else if (cmd === 'render') {
  try {
    process.stdout.write(render(fs.readFileSync('templates/nginx.conf.j2', 'utf8'), scope));
  } catch (error) {
    console.log(&#96;FAILED on &#36;{host}: &#36;{error.message}&#96;);
    console.log('Nothing is written to the server.');
    process.exitCode = 2;
  }
}</code></pre>
<pre><code class="language-bash">node make-facts.mjs
node vars-sim.mjs explain site.yml web2 app_port worker_connections limits</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web2, playbook site.yml

app_port = 3000
  12  play vars (site.yml)                 3000   &lt;== wins
   9  inventory/host_vars/web2.yml         3001
   4  inventory/group_vars/all.yml         3000

worker_connections = 2048
   7  group_vars/web.yml (playbook)        2048   &lt;== wins
   6  inventory/group_vars/web.yml         1024
   4  inventory/group_vars/all.yml         768

limits = {"body_mb":50}
   9  inventory/host_vars/web2.yml         {"body_mb":50}   &lt;== wins
   4  inventory/group_vars/all.yml         {"body_mb":10,"timeout_s":60}</div>
<p>Đọc từ trên xuống, dòng đầu là kẻ thắng. Ba điều đáng giật mình:</p>
<ol>
<li><code>app_port</code>: bạn đặt 3001 cho riêng web2, máy vẫn nhận <strong>3000</strong>. Không lỗi, không cảnh báo.</li>
<li><code>worker_connections</code>: inventory nói 1024, nhưng tệp bị quên cạnh playbook (bậc 7) đè thành <strong>2048</strong>.</li>
<li><code>limits</code>: web2 chỉ muốn đổi <code>body_mb</code>, kết quả là <code>timeout_s</code> <strong>biến mất</strong>. Phần sau sẽ vỡ vì chuyện này.</li>
</ol>
<p>Sửa điều thứ nhất: xoá <code>vars:</code> khỏi play, để giá trị mặc định nằm ở <code>inventory/group_vars/all.yml</code> (đã có sẵn). Đó là toàn bộ khác biệt giữa <code>site-fixed.yml</code> và <code>site.yml</code> (hãy chép tệp rồi xoá hai dòng <code>vars:</code> và <code>app_port: 3000</code>):</p>
<pre><code class="language-bash">node vars-sim.mjs explain site-fixed.yml web2 app_port</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web2, playbook site-fixed.yml

app_port = 3001
   9  inventory/host_vars/web2.yml         3001   &lt;== wins
   4  inventory/group_vars/all.yml         3000</div>
<p>Còn <code>-e</code> thắng tất cả. Chú ý dấu nháy quanh 3999:</p>
<pre><code class="language-bash">node vars-sim.mjs explain site.yml web2 app_port -e app_port=3999</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web2, playbook site.yml

app_port = "3999"
  22  extra vars (-e)                      "3999"   &lt;== wins
  12  play vars (site.yml)                 3000
   9  inventory/host_vars/web2.yml         3001
   4  inventory/group_vars/all.yml         3000</div>
<p>Theo tài liệu, giá trị truyền dạng <code>key=value</code> luôn là <strong>chuỗi</strong>. Muốn số, đúng/sai hay danh sách thì truyền JSON: <code>-e '{"app_port": 3999}'</code>, hoặc nạp cả tệp: <code>-e "@prod.yml"</code>.</p>
<p>Dạng <code>key=value</code> còn <strong>tách theo khoảng trắng</strong>: <code>-e "a=1 b=2"</code> là <em>hai</em> biến. Giá trị có dấu cách thì phải bọc thêm một lớp nháy (<code>-e "motd='xin chao'"</code>) hoặc dùng JSON.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt giá trị "mặc định" vào <code>vars:</code> của play.</strong> Nghe như mặc định nhưng nó là bậc 12, đè mọi <code>group_vars</code> và <code>host_vars</code>. Máy riêng hay môi trường riêng sẽ bị bỏ qua mà playbook vẫn xanh. Mặc định thật thì đặt ở <code>group_vars/all</code> (trong role thì đặt ở <code>defaults/</code>); <code>vars:</code> của play chỉ dành cho thứ bạn <em>không</em> muốn inventory ghi đè.</p></div>

<h3>ansible_facts: hỏi máy thay vì đoán</h3>
<p>Mặc định mỗi play mở đầu bằng bước <em>Gathering Facts</em>: module <code>ansible.builtin.setup</code> chạy trên máy đích và trả về một dictionary (bảng khoá–giá trị) tên <code>ansible_facts</code>. Vài khoá dùng nhiều:</p>
<table><thead><tr><th>Biểu thức</th><th>Cho biết</th><th>Dùng để</th></tr></thead><tbody>
<tr><td><code>ansible_facts['distribution']</code></td><td>tên bản phân phối</td><td>chọn cách cài theo hệ điều hành</td></tr>
<tr><td><code>ansible_facts['distribution_version']</code></td><td>phiên bản</td><td>chặn máy quá cũ</td></tr>
<tr><td><code>ansible_facts['processor_vcpus']</code></td><td>số CPU ảo</td><td>chỉnh số tiến trình</td></tr>
<tr><td><code>ansible_facts['memtotal_mb']</code></td><td>RAM (MB)</td><td>chỉnh bộ nhớ đệm</td></tr>
<tr><td><code>ansible_facts['default_ipv4']['address']</code></td><td>IP của đường mạng mặc định</td><td>cấu hình máy này trỏ tới máy kia</td></tr>
</tbody></table>
<p>Xem toàn bộ fact của một máy bằng lệnh ad-hoc, có thể lọc bằng <code>filter</code> (không chạy trong bài, nằm trong <code>run.sh</code> ở cuối):</p>
<pre><code class="language-bash">ansible web1 -i inventory/hosts.yml -m ansible.builtin.setup -a "filter=ansible_distribution*"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible) — trên máy bạn, cần thấy:</strong> một khối JSON dưới khoá <code>ansible_facts</code> chỉ gồm các mục có tên bắt đầu bằng <code>ansible_distribution</code>. <strong>Đạt khi:</strong> bản phân phối và phiên bản khớp với máy ảo bạn đã dựng.</p></div>
<p>Bạn sẽ thấy code cũ viết <code>ansible_distribution</code> (fact được "bơm" thành biến cấp trên cùng). Hướng dẫn chuyển đổi lên ansible-core 2.20 ghi rằng cách bơm này đã bị đánh dấu lỗi thời và mặc định sẽ tắt từ 2.24. Viết <code>ansible_facts['distribution']</code> (trong <code>ansible_facts</code>, tên khoá không có tiền tố <code>ansible_</code>).</p>
<p>Bốn <strong>biến đặc biệt</strong> (magic variable, do Ansible tự đặt, bạn không được đặt trùng tên):</p>
<ul>
<li><code>inventory_hostname</code>: tên máy hiện tại như ghi trong inventory.</li>
<li><code>groups</code>: mọi nhóm và danh sách máy của nhóm.</li>
<li><code>group_names</code>: các nhóm mà máy hiện tại thuộc về.</li>
<li><code>hostvars</code>: đọc biến và fact của <em>máy khác</em>.</li>
</ul>
<p>Ngoài fact có sẵn, bạn tạo được giá trị lúc đang chạy. Đoạn sau không chạy trong bài:</p>
<pre><code class="language-yaml">- name: Ask nginx for its version
  ansible.builtin.command: nginx -v
  register: nginx_version
  changed_when: false

- name: Keep a derived value for later tasks
  ansible.builtin.set_fact:
    is_small_machine: "{{ ansible_facts['memtotal_mb'] &lt; 2048 }}"

- name: Show the effective values on this host
  ansible.builtin.debug:
    msg: "{{ inventory_hostname }} port={{ app_port }} connections={{ worker_connections }}"</code></pre>
<p>Chỉ dẫn quan trọng nhất ở đây là task <code>debug</code> cuối: khi nghi ngờ giá trị, <em>in nó ra trên đúng máy đó</em>, đừng suy luận từ trí nhớ. Còn <code>"{{ … }}"</code> phải bọc nháy khi đứng đầu giá trị YAML, như bài 7.2 đã thấy.</p>
<p>Nếu bạn đặt <code>gather_facts: false</code> cho nhanh thì <code>ansible_facts</code> không có dữ liệu, và template cần fact sẽ lỗi.</p>

<h3>Template nginx.conf: khuôn cho cả tệp</h3>
<p><strong>Jinja2</strong> là ngôn ngữ khuôn mẫu Ansible dùng. Ba loại ký hiệu: <code>{{ … }}</code> in ra một giá trị, <code>{% … %}</code> là câu lệnh (<code>if</code>, <code>for</code>, <code>set</code>), <code>{# … #}</code> là ghi chú không xuất hiện trong tệp kết quả.</p>
<p>Đọc được ba điều này là đọc được khuôn:</p>
<ul>
<li><strong>Khối lệnh phải đóng.</strong> <code>{% for x in danh_sách %}</code> lặp phần ở giữa cho từng phần tử, kết thúc bằng <code>{% endfor %}</code>. <code>{% if điều_kiện %}</code> chỉ giữ phần ở giữa khi điều kiện đúng, kết thúc bằng <code>{% endif %}</code>.</li>
<li><code>{% set p = … %}</code> đặt một biến tạm dùng ngay trong khuôn. Nó chỉ có một dòng, không cần thẻ đóng.</li>
<li><code>x | f</code> là đưa <code>x</code> qua <strong>bộ lọc</strong> (filter) <code>f</code> rồi lấy kết quả. <code>port | default(3000)</code>: <code>port</code> chưa khai thì lấy 3000. <code>debug | bool</code>: đổi chuỗi như <code>"false"</code> thành sai thật.</li>
</ul>
<p>Ví dụ nhỏ. Đầu vào là <code>names = ["app1", "app2"]</code>, <code>debug = "false"</code>, còn <code>port</code> không khai. Khuôn:</p>
<pre><code class="language-text">{% set p = port | default(3000) %}
{% for name in names %}
server {{ name }}:{{ p }};
{% endfor %}
{% if debug | bool %}
# debug on
{% endif %}</code></pre>
<p>Kết quả (minh hoạ, bạn tự dò từng dòng): vòng lặp chạy hai lần, khối <code>if</code> bị bỏ.</p>
<pre><code class="language-text">server app1:3000;
server app2:3000;</code></pre>
<p>Bây giờ tới khuôn thật. <code>templates/nginx.conf.j2</code> quản <em>toàn bộ</em> <code>nginx.conf</code>:</p>
<pre><code class="language-text"># {{ ansible_managed }}
# Built for {{ inventory_hostname }} ({{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }})
user www-data;
worker_processes {{ ansible_facts['processor_vcpus'] }};
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    worker_connections {{ worker_connections }};
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    server_tokens off;
{% if gzip_enabled | bool %}
    gzip on;
{% endif %}

    upstream labflow_app {
{% for host in groups['app'] %}
        server {{ hostvars[host]['ansible_facts']['default_ipv4']['address'] }}:{{ app_port }};
{% endfor %}
    }

    server {
        listen 80;
        server_name {{ server_name }};
        client_max_body_size {{ limits.body_mb }}m;

        location / {
            proxy_pass http://labflow_app;
            proxy_set_header Host $host;
            proxy_read_timeout {{ limits.timeout_s }}s;
        }
    }
}</code></pre>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nginx/learn?lessonSlug=nginx-0-3-cau-hinh-dau-tien">Nginx 0.3 — tệp cấu hình nhỏ nhất chạy được</a> và <a href="/courses/nginx/learn?lessonSlug=nginx-9-1-khoi-upstream">Nginx 9.1 — khối upstream</a>: <code>events</code>, <code>http</code>, <code>server</code> lồng nhau, và <code>upstream</code> là danh sách máy phía sau. Ở đây chỉ có một điều mới: danh sách đó được <em>sinh từ inventory</em>. Thêm máy vào nhóm <code>app</code> là nginx có thêm một dòng <code>server</code>.</p></div>
<p>Ba chỗ cần đọc kỹ:</p>
<ul>
<li><code>$host</code> là biến của <em>nginx</em>. Jinja2 không đụng tới vì nó không nằm trong <code>{{ }}</code>.</li>
<li><code>{% for host in groups['app'] %}</code> đi qua từng máy ứng dụng, <code>hostvars[host]['ansible_facts']…</code> lấy IP của máy đó.</li>
<li><code>worker_processes</code> lấy từ fact để bạn thấy fact đổi theo máy. Ngoài đời, nginx có sẵn <code>worker_processes auto;</code>, dùng nó là đủ.</li>
</ul>
<p>Dựng thử cho web1:</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
# Managed by Ansible - do not edit by hand
# Built for web1 (Ubuntu 24.04)
user www-data;
worker_processes 2;
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    worker_connections 2048;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    server_tokens off;
    gzip on;

    upstream labflow_app {
        server 10.0.0.31:3000;
        server 10.0.0.32:3000;
    }

    server {
        listen 80;
        server_name labflow.test;
        client_max_body_size 10m;

        location / {
            proxy_pass http://labflow_app;
            proxy_set_header Host $host;
            proxy_read_timeout 60s;
        }
    }
}</div>
<p>Không còn dấu <code>{{</code> nào, các dòng <code>{% … %}</code> không để lại dòng trống. Đó là nhờ <code>trim_blocks</code> (bỏ ký tự xuống dòng ngay sau thẻ lệnh), mặc định <strong>bật</strong> ở module <code>template</code>. <code>lstrip_blocks</code> (bỏ khoảng trắng đầu dòng trước thẻ lệnh) mặc định <strong>tắt</strong>: nếu bạn thụt lề thẻ <code>{% if %}</code>, khoảng trắng đó có thể lọt vào tệp. Cách đơn giản: để thẻ lệnh sát lề trái như khuôn trên.</p>
<p>Khuôn cần in chính chuỗi <code>{{ … }}</code> (ví dụ định dạng của <code>docker ps</code>) thì bọc bằng <code>raw</code> (không chạy trong bài):</p>
<pre><code class="language-text">docker ps --format '{% raw %}{{.Names}}{% endraw %}'</code></pre>
<p>Task <code>Render nginx.conf</code> trong playbook có hai lưới an toàn. <code>validate: /usr/sbin/nginx -t -c %s</code> kiểm <em>bản tạm</em> (đường dẫn thay vào <code>%s</code>) trước khi thay tệp thật; hỏng thì tệp cũ còn nguyên. <code>backup: true</code> giữ lại bản cũ kèm dấu thời gian. Bài 7.2 không dùng được <code>validate</code> vì tệp khi đó chỉ là một mảnh <code>server</code>; ở đây khuôn là tệp đầy đủ nên dùng được. Vì <code>nginx -t</code> đọc bản tạm ở thư mục khác, các dòng <code>include</code> trong khuôn đều viết đường dẫn tuyệt đối.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible và nginx).</strong> Hai điều cần biết trước khi áp dụng: khuôn này <em>thay trọn</em> <code>/etc/nginx/nginx.conf</code> và không còn <code>include sites-enabled</code>, nên site của bài 7.2 trên cùng máy ảo sẽ ngừng được phục vụ — hãy thử trên máy ảo riêng. Và <code>validate</code> chỉ chứng minh những gì <code>nginx -t</code> chứng minh được, xem <a href="/courses/nginx/learn?lessonSlug=nginx-11-2-nginx-t-chung-minh-gi">Nginx 11.2</a>.</p></div>
<p>Dòng đầu <code>{{ ansible_managed }}</code> là biển "đừng sửa tay". Bài này tự đặt giá trị trong <code>group_vars/all.yml</code>, vì tài liệu cấu hình hiện hành ghi thiết lập <code>ansible_managed</code> trong <code>ansible.cfg</code> đã lỗi thời và khuyên đặt như biến thường. <strong>Cách đặt này cần ansible-core 2.19 trở lên.</strong> Ở bản cũ hơn, module <code>template</code> ghi đè biến của bạn bằng chuỗi cấu hình trong <code>ansible.cfg</code> (mặc định <code>Ansible managed</code>), nên dòng đầu tệp sẽ là <code># Ansible managed</code> chứ không giống bài. Kiểm phiên bản bằng <code>ansible --version</code> (đọc số sau chữ <code>core</code>). Đừng chèn giờ hiện tại vào đầu tệp: nội dung khác mỗi lần chạy thì task luôn <code>changed</code> (<a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">bài 7.3</a>).</p>
<p>Nếu <code>nginx.conf</code> của bạn được <em>bind-mount</em> (gắn thẳng một tệp của máy vào container) thì còn bẫy inode (số hiệu tệp trên đĩa) ở bài 7.2: thay tệp bằng tệp mới thì container vẫn thấy tệp cũ. Cụm Compose được làm kỹ ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-4-compose">bài 8.4</a>.</p>

<h3>Ba cách template vỡ, và đọc lỗi thế nào</h3>
<p><strong>Một: dictionary bị thay trọn.</strong> Mặc định (<code>hash_behaviour = replace</code>), khi hai nơi cùng khai <code>limits</code>, giá trị thắng <em>thay cả cục</em>, không trộn từng khoá. Giống nộp lại đơn: tờ mới thay tờ cũ, không phải chỉ thay dòng bạn viết.</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web2</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
FAILED on web2: undefined: limits.timeout_s
Nothing is written to the server.
exit code: 2</div>
<p>Lỗi này là may: dừng trước khi ghi. Ansible mặc định coi biến chưa khai là lỗi (câu chữ lỗi thật khác mô phỏng). Sửa bằng cách đặt tên riêng cho phần ghi đè và trộn có chủ đích bằng bộ lọc <code>combine</code>. Trong <code>web2.yml</code> đổi <code>limits:</code> thành <code>limits_override:</code>; trong khuôn thêm một dòng <code>set</code> ngay trước <code>server {</code> và dùng <code>lim</code>:</p>
<p>Đọc dòng <code>set</code> từ trong ra: <code>limits_override | default({})</code> nghĩa là "máy không ghi đè gì thì dùng dictionary rỗng"; <code>limits | combine(…)</code> chép <code>limits</code> rồi đè lên <em>từng khoá</em> có trong phần ghi đè. Ví dụ <code>{body_mb: 10, timeout_s: 60}</code> kết hợp <code>{body_mb: 50}</code> ra <code>{body_mb: 50, timeout_s: 60}</code>.</p>
<pre><code class="language-text">{% set lim = limits | combine(limits_override | default({})) %}
    server {
        ...
        client_max_body_size {{ lim.body_mb }}m;
        ...
            proxy_read_timeout {{ lim.timeout_s }}s;</code></pre>
<p>Dựng cả hai máy rồi so (lệnh <code>diff</code> thật, trên hai tệp do mô phỏng sinh):</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1 --raw &gt; web1.conf
node vars-sim.mjs render site-fixed.yml web2 --raw &gt; web2.conf
diff -u web1.conf web2.conf</code></pre>
<div class="out">--- web1.conf
+++ web2.conf
@@ -1,7 +1,7 @@
 # Managed by Ansible - do not edit by hand
-# Built for web1 (Ubuntu 24.04)
+# Built for web2 (Ubuntu 24.04)
 user www-data;
-worker_processes 2;
+worker_processes 4;
 pid /run/nginx.pid;
 include /etc/nginx/modules-enabled/*.conf;
 
@@ -16,14 +16,14 @@
     gzip on;
 
     upstream labflow_app {
-        server 10.0.0.31:3000;
-        server 10.0.0.32:3000;
+        server 10.0.0.31:3001;
+        server 10.0.0.32:3001;
     }
 
     server {
         listen 80;
         server_name labflow.test;
-        client_max_body_size 10m;
+        client_max_body_size 50m;
 
         location / {
             proxy_pass http://labflow_app;
exit code: 1</div>
<p>Đây là hình ảnh nên nhớ: một khuôn, hai tệp, khác đúng ở những chỗ bạn định (máy này 4 CPU, trỏ cổng 3001, cho tải lên 50 MB). <code>diff</code> trả mã 1 nghĩa là "có khác nhau", không phải lỗi. Có thể đổi <code>hash_behaviour</code> sang <code>merge</code>, nhưng tài liệu khuyên dự án mới tránh dùng: nó đổi cách hiểu của <em>mọi</em> playbook.</p>
<p><strong>Hai: fact của máy khác chưa được thu thập.</strong> <code>--limit web</code> nghĩa là "chỉ đụng nhóm web". Nó cũng cắt luôn play đầu, nên không ai hỏi fact của <code>app1</code>, <code>app2</code>:</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1 --limit web</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
FAILED on web1: undefined: hostvars[host]['ansible_facts']['default_ipv4']['address']
Nothing is written to the server.
exit code: 2</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chạy cả playbook</span><span class="lz-t">Play 1 hỏi app1, app2</span><span class="lz-d">Fact được giữ trong lượt chạy.</span></div>
<div class="lz-step"><span class="lz-k">Play 2</span><span class="lz-t">web đọc hostvars</span><span class="lz-d">Có IP, dựng được khuôn.</span></div>
<div class="lz-step"><span class="lz-k">Với --limit web</span><span class="lz-t">Play 1 không còn máy nào</span><span class="lz-d">hostvars của app thiếu fact, task template lỗi.</span></div>
</div>
<p>Cách phòng: chạy <code>--limit web,app</code>; hoặc bật fact cache (lưu fact giữa các lượt, chấp nhận có thể cũ); hoặc ghi IP thành biến trong inventory nếu nó ít đổi.</p>
<p>Bật fact cache bằng tệp <code>ansible.cfg</code> đặt trong <code>ansible74/</code> (chạy lệnh từ thư mục đó). Đoạn này <strong>chưa chạy trong bài</strong>:</p>
<pre><code class="language-text">[defaults]
gathering = smart
fact_caching = jsonfile
fact_caching_connection = .facts_cache
fact_caching_timeout = 3600</code></pre>
<p><code>jsonfile</code> lưu fact của mỗi máy vào một tệp trong thư mục <code>.facts_cache</code>, giữ 3600 giây (một giờ). <code>smart</code> nghĩa là máy nào đã có fact còn hạn thì không hỏi lại. Cache ban đầu rỗng, nên <strong>phải có một lượt chạy thu fact của nhóm <code>app</code> trước</strong>, rồi <code>--limit web</code> mới đọc được:</p>
<pre><code class="language-bash">ansible-playbook -i inventory/hosts.yml site-fixed.yml --limit app
ansible-playbook -i inventory/hosts.yml site-fixed.yml --limit web</code></pre>
<p>Quá một giờ thì cache hết hạn và lỗi quay lại. Máy đổi IP trong lúc cache còn hạn thì khuôn dùng IP cũ. Đừng đưa <code>.facts_cache</code> lên Git.</p>
<p><strong>Ba: chuỗi "false" được coi là đúng.</strong></p>
<pre><code class="language-bash">node vars-sim.mjs cond site-fixed.yml web1 gzip_enabled -e gzip_enabled=false
node vars-sim.mjs cond site-fixed.yml web1 gzip_enabled -e '{"gzip_enabled": false}'</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
gzip_enabled = "false" (string)
  {% if gzip_enabled %}         -&gt; true
  {% if gzip_enabled | bool %}  -&gt; false
MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
gzip_enabled = false (boolean)
  {% if gzip_enabled %}         -&gt; false
  {% if gzip_enabled | bool %}  -&gt; false</div>
<p>Chuỗi không rỗng thì "đúng", kể cả chữ <code>false</code>. Khuôn của bài viết <code>{% if gzip_enabled | bool %}</code> nên đứng vững trong cả hai cách truyền. Với <code>when:</code>, từ ansible-core 2.19 điều kiện không cho ra đúng/sai thật sẽ báo lỗi (bài 7.1 đã nói); <code>| bool</code> giải quyết cả hai.</p>
<p>Hai bộ lọc phòng thân khác: <code>{{ x | default(768) }}</code> chỉ thay khi <code>x</code> <em>chưa khai</em>; muốn thay cả khi là chuỗi rỗng thì viết <code>default(768, true)</code>. Ngược lại, <code>{{ x | mandatory }}</code> bắt buộc phải có. Đừng rắc <code>default</code> khắp nơi: nó biến lỗi gõ sai tên biến thành giá trị sai chạy êm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>--check --diff</code> không lỗi nên tin giá trị đã đúng.</strong> Giá trị bị đè sai (3000 thay vì 3001) vẫn là cấu hình hợp lệ: không công cụ nào biết bạn <em>định</em> viết gì. Hãy đọc diff từng dòng, và thêm <code>assert</code> cho những điều phải đúng trên prod.</p></div>

<h3>Góc kẻ xấu: biến là đầu vào, template dán nó vào cấu hình</h3>
<p>Template chỉ ghép chữ. Nó không biết <code>server_name</code> phải là một tên miền. Nếu giá trị đến từ một ô nhập trong job CI và được đưa vào <code>-e</code> (ở đây dạng JSON, nên cả chuỗi có dấu cách nằm trọn trong <code>server_name</code>):</p>
<pre><code class="language-bash">node vars-sim.mjs render site-fixed.yml web1 -e '{"server_name": "labflow.test; return 301 http://evil.example"}' | grep -n -A1 'server_name'</code></pre>
<div class="out">26:        server_name labflow.test; return 301 http://evil.example;
27-        client_max_body_size 10m;</div>
<p>Dấu <code>;</code> kết thúc lệnh <code>server_name</code> và mở một lệnh chuyển hướng mới. Cấu hình này đúng cú pháp theo cách viết của nginx, nên <code>nginx -t</code> khó mà cứu bạn. Mô phỏng không chạy <code>assert</code>; trên Ansible thật, điều kiện <code>server_name is match('^[a-z0-9.-]+$')</code> trong <code>site.yml</code> chặn giá trị này.</p>
<p>Nguy hiểm hơn là job CI ghép chuỗi kiểu <code>-e "server_name=&#36;INPUT"</code>. Dạng <code>key=value</code> tách theo khoảng trắng, nên người nhập chỉ cần một dấu cách là <em>đặt thêm được biến khác</em>. Với <code>INPUT</code> là <code>x ansible_host=203.0.113.9</code>:</p>
<pre><code class="language-bash">node vars-sim.mjs explain site-fixed.yml web1 server_name ansible_host -e "server_name=x ansible_host=203.0.113.9"</code></pre>
<div class="out">MÔ PHỎNG (không phải ansible-playbook thật) — quy tắc theo docs.ansible.com "Using variables"
host web1, playbook site-fixed.yml

server_name = "x"
  22  extra vars (-e)                      "x"   &lt;== wins
   4  inventory/group_vars/all.yml         "labflow.test"

ansible_host = "203.0.113.9"
  22  extra vars (-e)                      "203.0.113.9"   &lt;== wins
   8  inventory/hosts.yml, host line       "192.0.2.11"</div>
<p><code>ansible_host</code> là địa chỉ Ansible sẽ SSH tới: kẻ xấu vừa lái lượt chạy sang máy khác (vì <code>-e</code> áp cho <em>mọi</em> máy). SSH mặc định kiểm khoá máy chủ (host key) nên có thể chặn kết nối tới máy lạ, nhưng nhiều job CI tắt kiểm tra này, và đó không phải chỗ để dựa vào. <code>assert</code> không cứu được, vì <code>x</code> khớp mẫu tên miền, và Ansible đã kết nối để thu fact trước khi tới task đầu tiên. Bài học:</p>
<ul>
<li>Không nối dữ liệu người ngoài nhập vào <code>-e</code>: bậc 22 đè được <em>mọi</em> biến, kể cả biến kết nối.</li>
<li>Buộc phải truyền thì kiểm giá trị ngay trong job CI trước khi gọi Ansible, và để công cụ tạo JSON thay vì tự ghép chuỗi: <code>-e "&#36;(jq -cn --arg v "&#36;INPUT" '{server_name: &#36;v}')"</code> (chưa chạy trong bài).</li>
<li>Kiểm đầu vào theo kiểu "chỉ cho phép" (allowlist) bằng <code>assert</code>.</li>
<li>Fact do máy đích báo về. Máy đã bị chiếm có thể báo sai, đừng dùng fact làm bằng chứng để cấp quyền.</li>
<li>Mật khẩu không nằm dạng rõ trong <code>group_vars</code> trên Git — dùng <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">Vault (bài 8.2)</a>; task dựng tệp có bí mật đặt <code>no_log: true</code> và <code>diff: false</code>.</li>
</ul>

<h3>Chạy trên máy ảo của bạn</h3>
<p>Kiểm hai playbook và các tệp biến đọc được bằng YAML (chạy thật, tệp <code>yaml-keys.mjs</code>):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
for (const file of ['site.yml', 'site-fixed.yml']) {
  const plays = yaml.load(fs.readFileSync(file, 'utf8'));
  for (const p of plays) console.log(&#96;&#36;{file.padEnd(15)} hosts=&#36;{p.hosts.padEnd(4)} keys: &#36;{Object.keys(p).join(', ')}&#96;);
}
for (const file of ['inventory/hosts.yml', 'inventory/group_vars/all.yml', 'inventory/group_vars/web.yml', 'inventory/host_vars/web2.yml', 'group_vars/web.yml']) {
  console.log(&#96;&#36;{file.padEnd(32)} &#36;{Object.keys(yaml.load(fs.readFileSync(file, 'utf8'))).join(', ')}&#96;);
}</code></pre>
<div class="out">site.yml        hosts=app  keys: name, hosts, tasks
site.yml        hosts=web  keys: name, hosts, become, vars, tasks, handlers
site-fixed.yml  hosts=app  keys: name, hosts, tasks
site-fixed.yml  hosts=web  keys: name, hosts, become, tasks, handlers
inventory/hosts.yml              all
inventory/group_vars/all.yml     ansible_managed, server_name, app_port, gzip_enabled, worker_connections, limits
inventory/group_vars/web.yml     worker_connections
inventory/host_vars/web2.yml     app_port, limits
group_vars/web.yml               worker_connections</div>
<p>Sau đó là các lệnh thật, tệp <code>run.sh</code> (dòng đầu cho biết phiên bản ansible-core của bạn). Chạy từng dòng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dành cho máy CỦA BẠN (cần Ansible và máy ảo lab). Chạy từng dòng.
set -euo pipefail

ansible --version
ansible web1 -i inventory/hosts.yml -m ansible.builtin.setup -a "filter=ansible_distribution*"
ansible-inventory -i inventory/hosts.yml --host web2
ansible-inventory -i inventory/hosts.yml --playbook-dir . --host web2
ansible-playbook -i inventory/hosts.yml site-fixed.yml --syntax-check
ansible-playbook -i inventory/hosts.yml site-fixed.yml --check --diff
ansible-playbook -i inventory/hosts.yml site-fixed.yml</code></pre>
<div class="out">shellcheck run.sh: exit code 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Ansible; script chỉ được kiểm bằng shellcheck) — trên máy bạn, cần thấy:</strong> <code>ansible-inventory --host web2</code> cho <code>app_port</code> là 3001 — nó chỉ biết inventory, <em>không</em> biết <code>vars:</code> của play; thêm <code>--playbook-dir .</code> để chắc chắn nó đọc cả <code>group_vars</code> cạnh playbook (khi đó <code>worker_connections</code> phải là 2048). <code>--check --diff</code> trên máy chưa cài nginx có thể dừng giữa chừng (bài 7.2). Nếu chỉ có một máy ảo, cho cả <code>web1</code> và <code>app1</code> trỏ vào IP đó và xoá <code>web2</code>, <code>app2</code>. <strong>Đạt khi:</strong> lần chạy thật thứ hai có <code>changed=0</code> và <code>/etc/nginx/nginx.conf</code> chứa đúng cổng bạn đặt.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mỗi môi trường một thư mục inventory riêng (<code>inventories/dev</code>, <code>inventories/prod</code>), mỗi thư mục có <code>group_vars</code> của nó. Nhờ vậy giá trị prod không bao giờ làm mặc định cho máy thử. cuongthai.com từng dính một lỗi cùng họ ngày 10/10/2026: test ở máy cá nhân dùng khoá R2 thật, rác test nằm trên bucket production.</li>
<li>Quy ước "mỗi biến một nhà": chọn một tầng cho mỗi biến, review PR bắt việc khai lại ở tầng khác.</li>
<li>Đặt tiền tố tên (<code>nginx_worker_connections</code>) để hai phần không đụng tên nhau.</li>
<li>PR sửa template kèm output <code>--check --diff</code> trên máy thử.</li>
<li><code>-e</code> chỉ cho giá trị theo lượt chạy (phiên bản cần deploy), không dùng để "chữa tạm" cấu hình.</li>
</ul>
<p>Intern tuần đầu hay gặp đúng một việc: "sửa giá trị trong <code>group_vars</code> rồi mà server không đổi". Cách làm: <code>grep -rn "ten_bien" .</code> trên cả repo, đối chiếu bảng 22 bậc, in giá trị bằng <code>debug</code> trên đúng máy. Giống bài học ở máy chủ cuongthai.com với tệp cấu hình sshd: "đã ghi" không bằng "có hiệu lực" (ở đó luật lại ngược, giá trị đọc <em>trước</em> thắng — mỗi công cụ một luật, phải tra).</p>
<div class="note-ct"><p><strong>Với cuongthai.com (một VPS, Compose, script):</strong> chỉ có một máy và một <code>nginx.conf</code> thì chép nguyên tệp từ repo bằng <code>copy</code> là đủ và dễ đọc hơn. Template đáng dùng khi có từ hai máy hoặc hai môi trường khác nhau ở vài dòng, hoặc khi danh sách upstream đổi theo số máy. Cái đáng làm ngay cả với một VPS là nguyên tắc: cấu hình nằm trong Git và đi cùng lượt deploy, vì sự cố "deploy-nha.sh chưa bao giờ deploy thay đổi nginx" đến từ tệp nằm ngoài ảnh mà không ai chép.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/Fresher: "group_vars và host_vars khác gì nhau, trùng biến thì sao?"</strong><br>
Trả lời mẫu: "Một cái gắn biến cho nhóm, một cái cho từng máy; trùng thì host_vars thắng vì cụ thể hơn."<br>
Đào sâu: "Vậy vì sao host_vars của em có thể không ăn?" — vì play <code>vars</code>, role <code>vars</code>, <code>set_fact</code>, <code>-e</code> đều mạnh hơn.<br>
Lỗi hay gặp: nói "biến của máy luôn thắng mọi thứ".</p>
<p><strong>Fresher: "Fact là gì, tắt đi được không?"</strong><br>
Trả lời mẫu: "Thông tin Ansible thu từ máy đích đầu mỗi play, nằm trong ansible_facts. Tắt bằng gather_facts: false để nhanh hơn, nếu không task nào dùng fact."<br>
Đào sâu: "Template của web cần IP máy db thì làm sao?" — đọc qua <code>hostvars</code>, và phải bảo đảm fact của db đã được thu hoặc cache.<br>
Lỗi hay gặp: nghĩ fact là biến mình tự khai.</p>
<p><strong>1–2 năm: "Sửa group_vars mà server không đổi, em debug thế nào?"</strong><br>
Trả lời mẫu: "Tìm mọi chỗ khai biến đó, in giá trị trên đúng máy, kiểm group_vars cạnh playbook, vars của play và role, tham số -e trong job CI; kiểm máy có thật thuộc nhóm đó không; rồi mới xem handler có chạy không."<br>
Đào sâu: "Vì sao ansible-inventory báo khác lúc chạy playbook?" — nó không biết biến của play và role.<br>
Lỗi hay gặp: thêm luôn <code>-e</code> cho xong, để lại cấu hình không ai biết từ đâu ra.</p>
<p><strong>3+ năm: "Em thiết kế biến cho nhiều môi trường, nhiều đội thế nào?"</strong><br>
Trả lời mẫu: "Inventory tách theo môi trường; role chỉ công bố defaults có tiền tố; vars của role dành cho hằng số nội bộ; kiểm đầu vào bằng assert hoặc đặc tả tham số của role; bí mật qua Vault hoặc kho bí mật; hạn chế -e và hạn chế hash_behaviour=merge."<br>
Đào sâu: "Sao không bật merge cho tiện?" — nó đổi hành vi toàn cục, role bên thứ ba viết với giả định replace có thể chạy sai; dùng <code>combine</code> đúng chỗ.<br>
Lỗi hay gặp: kể thuộc 22 bậc mà không nói được cách tổ chức để khỏi cần tới nó.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo cây thư mục của bài, chạy <code>node make-facts.mjs</code> rồi <code>node vars-sim.mjs explain site.yml web2 app_port</code>. Trước khi Enter, viết ra giấy bạn đoán giá trị nào.</li>
<li>Tạo <code>site-fixed.yml</code> (bỏ <code>vars:</code> của play) và chạy lại; sau đó xoá <code>group_vars/web.yml</code> cạnh playbook và xem <code>worker_connections</code>.</li>
<li>Dựng khuôn cho web2, đọc lỗi, sửa bằng <code>limits_override</code> + <code>combine</code>, rồi <code>diff -u web1.conf web2.conf</code>.</li>
<li>Thêm máy <code>app3</code> vào <code>inventory/hosts.yml</code> và vào danh sách trong <code>make-facts.mjs</code>; dựng lại và tìm dòng <code>server</code> mới.</li>
</ol><p><strong>Đạt khi:</strong> web2 dựng được, upstream có ba dòng <code>server</code> cổng 3001, <code>worker_connections</code> là 1024, và bạn nói được mỗi giá trị đến từ tệp nào.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Variable (biến)</span><span class="v">Tên đại diện cho một giá trị bạn khai, có thể khác theo nhóm hay theo máy.</span></div>
<div class="kv"><span class="k">Fact (thông tin thu thập)</span><span class="v">Dữ liệu Ansible hỏi được từ máy đích, nằm trong ansible_facts.</span></div>
<div class="kv"><span class="k">Template (khuôn mẫu)</span><span class="v">Tệp có chỗ trống, được dựng trên máy điều khiển rồi mới chép sang.</span></div>
<div class="kv"><span class="k">Jinja2 (ngôn ngữ khuôn)</span><span class="v">Cú pháp {{ }}, {% %}, {# #} và các bộ lọc.</span></div>
<div class="kv"><span class="k">Filter (bộ lọc)</span><span class="v">Phép biến đổi viết sau dấu |, như default, bool, combine.</span></div>
<div class="kv"><span class="k">Precedence (thứ tự ưu tiên)</span><span class="v">Luật quyết định giá trị nào thắng khi trùng tên.</span></div>
<div class="kv"><span class="k">Extra vars (biến dòng lệnh)</span><span class="v">Truyền bằng -e, mạnh nhất; dạng key=value luôn là chuỗi.</span></div>
<div class="kv"><span class="k">Magic variable (biến đặc biệt)</span><span class="v">Biến Ansible tự đặt: inventory_hostname, groups, hostvars…</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Biến là điều bạn muốn, fact là điều máy đang có, template ghép cả hai thành tệp riêng cho từng máy.</li>
<li><code>group_vars</code>/<code>host_vars</code> được tìm cả cạnh inventory lẫn cạnh playbook, và bản cạnh playbook mạnh hơn ở cùng loại.</li>
<li>Play <code>vars</code> đè <code>host_vars</code>, <code>-e</code> đè tất cả; mặc định thì đặt ở tầng thấp.</li>
<li>Dictionary trùng tên bị thay trọn; muốn trộn thì dùng <code>combine</code> có chủ đích.</li>
<li>Đọc fact máy khác qua <code>hostvars</code> chỉ được khi fact đó đã được thu — nhớ <code>--limit</code>.</li>
<li>Giá trị là đầu vào: dùng <code>| bool</code>, <code>assert</code>, <code>validate</code>, và in giá trị ra khi nghi ngờ.</li>
</ul>

<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 — Playbook thật: người dùng, SSH, tường lửa</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1 — Role: defaults và vars</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-2-vault">8.2 — Vault</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪜</span>
  <span class="lc-body"><span class="lc-title">Ansible — Using variables</span><span class="lc-sub">Danh sách thứ tự ưu tiên đầy đủ và cú pháp extra vars.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_vars_facts.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Ansible — Facts và biến đặc biệt</span><span class="lc-sub">ansible_facts, fact tự đặt, hostvars và groups.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/template_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Ansible — module template</span><span class="lc-sub">validate, backup, trim_blocks và lstrip_blocks.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_filters.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Ansible — Bộ lọc</span><span class="lc-sub">default, mandatory, combine và omit.</span></span>
</a>
<a class="link-card" href="https://jinja.palletsprojects.com/en/stable/templates/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jinja — tài liệu viết template</span><span class="lc-sub">Ký hiệu, kiểm soát khoảng trắng, khối raw.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/porting_guides/porting_guide_core_2.20.html" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn chuyển lên ansible-core 2.20</span><span class="lc-sub">Việc đánh dấu lỗi thời các biến fact được bơm.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — A first real playbook: users, SSH hardening, firewall, unattended upgrades|||7.5 — Playbook thật đầu tiên: người dùng, siết SSH, tường lửa, tự cập nhật bảo mật",
      slug: "iac-7-5-ssh-hardening",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết playbook tạo người quản trị, siết SSH bằng drop-in 01-, bật ufw, tự vá bảo mật, và chứng minh cấu hình có hiệu lực bằng sshd -T cùng một kết nối mới.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · A hardening playbook</span>
<h2>Hardening a new server is about order: open the new way in, test it, and only then close the old one</h2>
<p class="lead">Anyone on the Internet can knock on the SSH door of a freshly rented VPS. This lesson writes a playbook that does four jobs: create an admin user, harden SSH, turn on the ufw firewall, and keep security patches installing by themselves. You will also learn to <em>prove</em> a setting is in force, not merely "written to a file".</p>
<p>You need: the Ubuntu VM and SSH key from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, handlers from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a>, idempotency from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3</a>, variables and templates from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4</a>, and Node 22+.</p>
<p>The authoring machine (macOS) <strong>has no ufw and no Ubuntu server</strong>, but it does have a real <code>sshd</code> and <code>ssh</code>; <code>ansible-core</code> was installed temporarily only to check a few parts of the playbook on that machine. There are three kinds of content: the experiments on SSH, assert, <code>listen</code> and <code>check_mode</code> are <strong>real runs</strong> on the authoring machine; the task order of the playbook is <strong>simulated</strong> (its output carries the Vietnamese tag MÔ PHỎNG, meaning simulation); running the whole playbook, <code>ufw</code> and <code>apt</code> are commands <strong>for you to type</strong> on your VM.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 — SSH keys and config files</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">9.5 — Firewalls</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">4.4 — Users, groups and sudo</a>: the public key lives on the server and the private key on your machine; the firewall decides which packets get in; sudo lends root rights. This lesson does not reteach those commands; it turns them into a repeatable, self-checking playbook.</p></div>

<h3>Four jobs for a new server, in an order that cannot lock you out</h3>
<p><strong>Hardening</strong> means removing doors you do not need and locking the ones you keep. Picture changing the lock on your house. A careful person fits the new lock, <em>tries the new key</em> while the door is still open, and only then throws the old lock away. Do it backwards and you are standing in the street.</p>
<p>On a remote server, "standing in the street" means SSH no longer works, and Ansible travels over SSH too. So the playbook goes in this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0</span><span class="lz-t">Safety catch</span><span class="lz-d">Stop at once if running as root, or if the SSH allow list misses the account running the playbook.</span></div>
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">User and key</span><span class="lz-d">Create the admin account, install the public key, grant sudo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Firewall</span><span class="lz-d">Allow SSH and web first, set default deny, then enable.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">SSH</span><span class="lz-d">Write the config file, reload, read the effective values, open a new connection.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Self-patching</span><span class="lz-d">Record in code that automatic security updates are on, and whether the machine reboots by itself.</span></div>
</div>
<p>What if you swap steps 1 and 3? You disable passwords while no key is on the machine, and nobody can get in.</p>

<h3>Before you run: the machine must already have an account for Ansible</h3>
<p>This playbook does <em>not</em> start from nothing. It needs three things already on the machine: the account <code>deploy</code>, your public key in the <code>authorized_keys</code> of <code>deploy</code>, and passwordless <code>sudo</code> (<code>NOPASSWD</code>). A VM created with cloud-init in <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a> has all three. The Vagrant route of that lesson does <em>not</em> create <code>deploy</code>. And a freshly rented VPS usually has only <code>root</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">New VPS</span><span class="lz-t">Usually only root</span><span class="lz-d">You log in as root once and work by hand.</span></div>
<div class="lz-step"><span class="lz-k">Prepare</span><span class="lz-t">Create deploy</span><span class="lz-d">Account, key, NOPASSWD sudo, then test the login.</span></div>
<div class="lz-step"><span class="lz-k">From then on</span><span class="lz-t">Ansible logs in as deploy</span><span class="lz-d">The playbook may now disable root login.</span></div>
</div>
<p>Prepare <code>deploy</code> like this (commands for you to type, <strong>not run in this lesson</strong>). Replace <code>PASTE_YOUR_PUBLIC_KEY_LINE</code> with the single line in <code>~/.ssh/iac_lab.pub</code> on your machine:</p>
<pre><code class="language-bash">ssh root@VPS_IP
adduser --disabled-password --gecos "" deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
echo 'PASTE_YOUR_PUBLIC_KEY_LINE' > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
echo 'deploy ALL=(ALL) NOPASSWD:ALL' > /root/90-deploy
visudo -cf /root/90-deploy &amp;&amp; install -m 440 /root/90-deploy /etc/sudoers.d/90-deploy
exit
<span class="tok-comment"># on YOUR machine: go on only if it prints OK</span>
ssh -i ~/.ssh/iac_lab -o IdentitiesOnly=yes deploy@VPS_IP 'sudo -n true' &amp;&amp; echo OK</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the machine only has root, so set <code>ansible_user: root</code> to save time".</strong> If you also add <code>root</code> to <code>ssh_allow_users</code>, the check "the running account is on the list" still passes. Then <code>PermitRootLogin no</code> closes the very road Ansible travels. That is why the safety catch also requires <code>ansible_user != 'root'</code>. The fix is to create <code>deploy</code> first, not to delete that condition.</p></div>
<p>On the Vagrant route of lesson 0.1 pick one of two options. <strong>For both</strong>, <code>~/.ssh/iac_lab</code> and <code>iac_lab.pub</code> must exist on your machine, because <code>opsadmin</code> receives that public key. If you do not have them yet, run <code>ssh-keygen -t ed25519 -f ~/.ssh/iac_lab -C "iac-lab"</code>.</p>
<p><strong>Option 1:</strong> create <code>deploy</code> as above. Inside the VM (<code>vagrant ssh</code>), type <code>sudo -i</code> to become root, then run the commands from <code>adduser</code> to <code>visudo</code>. Before running the playbook, add <code>vagrant</code> to <code>ssh_allow_users</code> in <code>group_vars/web.yml</code>; otherwise, after the reload, <code>AllowUsers</code> refuses the <code>vagrant</code> account and <code>vagrant ssh</code> (and any Vagrant step that waits for SSH, such as <code>vagrant reload</code>) can no longer log in. The safety check does not catch this because <code>ansible_user</code> is <code>deploy</code>. With that one addition, the rest of the lesson works as written, with <code>192.168.56.10</code> as the VM address.</p>
<p><strong>Option 2:</strong> keep using the <code>vagrant</code> account. It does <em>not</em> accept <code>~/.ssh/iac_lab</code>: it uses the private key Vagrant issued, shown on the <code>IdentityFile</code> line of <code>vagrant ssh-config</code> (lesson 0.1; on Windows with WSL it is the copy <code>~/.ssh/iac_vagrant</code>). Add <code>vagrant</code> to <code>ssh_allow_users</code>, and write <code>inventory.yml</code> as below instead of the version in the next section. The group is named <code>web</code>, not <code>lab</code> as in lesson 0.1, because this playbook and <code>group_vars/web.yml</code> look for <code>web</code>. Replace <code>IDENTITYFILE_PATH</code> with that key path:</p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: 192.168.56.10
  vars:
    ansible_user: vagrant
    ansible_ssh_private_key_file: "IDENTITYFILE_PATH"</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># the vagrant account: the Vagrant key</span>
ssh -i "IDENTITYFILE_PATH" -o IdentitiesOnly=yes vagrant@192.168.56.10 'sudo -n true' &amp;&amp; echo OK
./check-ssh.sh 192.168.56.10 vagrant "IDENTITYFILE_PATH"
<span class="tok-comment"># opsadmin: still your iac_lab key</span>
ssh -i ~/.ssh/iac_lab -o IdentitiesOnly=yes opsadmin@192.168.56.10 'sudo -n true' &amp;&amp; echo OK
./check-ssh.sh 192.168.56.10 opsadmin ~/.ssh/iac_lab</code></pre>
<p>These are commands for you to type, <strong>not run in this lesson</strong>; run <code>check-ssh.sh</code> only after the playbook. In every later <code>ssh</code> or <code>check-ssh.sh</code> command that logs in as <code>deploy</code>, use <code>vagrant</code> <em>and</em> the Vagrant key. Commands for <code>opsadmin</code> keep <code>~/.ssh/iac_lab</code>.</p>

<h3>The folder, the variables, then the whole playbook</h3>
<p>Create <code>~/iac-lab/ansible75</code> with the tree below. Every file is printed in full in this lesson.</p>
<pre><code class="language-text">ansible75/
├── inventory.yml
├── group_vars/web.yml
├── templates/01-hardening.conf.j2
├── templates/52unattended-upgrades-local.j2
├── site.yml
├── check-ssh.sh
└── harden-sim.mjs</code></pre>
<p><code>inventory.yml</code> is the same as in lesson 7.2; replace <code>REPLACE_WITH_VM_IP</code> with your VM address (Vagrant option 2: use the version in the section above):</p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: REPLACE_WITH_VM_IP
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab</code></pre>
<p><code>group_vars/web.yml</code> holds the values you adjust for each group of machines (the address and login account are in <code>inventory.yml</code>):</p>
<pre><code class="language-yaml">admin_user: opsadmin
admin_key_file: ~/.ssh/iac_lab.pub
ssh_allow_users:
  - deploy
  - opsadmin
  - ubuntu
public_tcp_ports:
  - 80
  - 443
auto_reboot: false</code></pre>
<div class="callout danger"><p><strong>The SSH port is deliberately not a variable.</strong> The firewall task hard-codes <code>port: "22"</code>: that is the port sshd is <em>already</em> listening on, and the playbook does <em>not</em> change the sshd port (the drop-in has no <code>Port</code> line). If you change only the number in the ufw rule to 2222, ufw opens 2222 and blocks 22 while sshd still listens on 22: you lock yourself out, and the safety catch at the start of the play does not notice. Do not change this number. If your sshd was already listening on another port, write that listening port instead (check with <code>sudo ss -tlnp</code>).</p></div>
<p><code>opsadmin</code> is the new admin account. In the lab it shares a public key with <code>deploy</code> to keep things short; at work every person has their own key. <code>ubuntu</code> is on the list because the VM from lesson 0.1 keeps the image's default account; this lesson could not check which account your VM tool uses to get in, so keep it in the lab. On a real VPS, remove accounts nobody uses.</p>
<p>Here is the whole <code>site.yml</code>. Skim it once; the following sections explain each part:</p>
<pre><code class="language-yaml">- name: Harden a fresh Ubuntu server
  hosts: web
  become: true

  pre_tasks:
    - name: Stop if this play would lock Ansible out
      ansible.builtin.assert:
        that:
          - ansible_user != 'root'
          - ansible_user in ssh_allow_users
          - admin_user in ssh_allow_users
        fail_msg: "Do not run as root. ssh_allow_users must contain {{ ansible_user }} and {{ admin_user }}"
      tags: [always]

  tasks:
    - name: Create the admin account
      ansible.builtin.user:
        name: "{{ admin_user }}"
        shell: /bin/bash
        groups:
          - sudo
        append: true
      tags: [users]

    - name: Install the admin public key
      ansible.posix.authorized_key:
        user: "{{ admin_user }}"
        key: "{{ lookup('ansible.builtin.file', admin_key_file) }}"
      tags: [users]

    - name: Let the admin account use sudo (lab choice, no password)
      ansible.builtin.copy:
        dest: /etc/sudoers.d/90-ops-admin
        content: "{{ admin_user }} ALL=(ALL) NOPASSWD:ALL&#92;n"
        owner: root
        group: root
        mode: "0440"
        validate: /usr/sbin/visudo -cf %s
      tags: [users]

    - name: Install ufw and unattended-upgrades
      ansible.builtin.apt:
        name:
          - ufw
          - unattended-upgrades
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Allow SSH before anything gets blocked
      community.general.ufw:
        rule: allow
        # The port sshd ALREADY listens on. This playbook never changes it.
        port: "22"
        proto: tcp

    - name: Allow the public web ports
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ public_tcp_ports }}"

    - name: Deny all other incoming traffic
      community.general.ufw:
        default: deny
        direction: incoming

    - name: Allow outgoing traffic
      community.general.ufw:
        default: allow
        direction: outgoing

    - name: Turn the firewall on
      community.general.ufw:
        state: enabled

    - name: Write the SSH drop-in
      ansible.builtin.template:
        src: templates/01-hardening.conf.j2
        dest: /etc/ssh/sshd_config.d/01-labflow-hardening.conf
        owner: root
        group: root
        mode: "0644"
        validate: /usr/sbin/sshd -t -f %s
      notify: reload ssh

    - name: Reload SSH now, not at the end of the play
      ansible.builtin.meta: flush_handlers

    - name: Read the effective SSH settings
      ansible.builtin.command: /usr/sbin/sshd -T -C user={{ ansible_user }},host=localhost,addr=127.0.0.1
      register: sshd_effective
      changed_when: false
      check_mode: false

    - name: Prove the settings are in force
      ansible.builtin.assert:
        that:
          - "'passwordauthentication no' in sshd_effective.stdout_lines | map('lower')"
          - "'kbdinteractiveauthentication no' in sshd_effective.stdout_lines | map('lower')"
          - "'permitrootlogin no' in sshd_effective.stdout_lines | map('lower')"
          # No missing and no extra name in the effective AllowUsers
          - &gt;-
            sshd_effective.stdout_lines
            | select('match', '(?i)allowusers ')
            | map('regex_replace', '(?i)^allowusers +', '')
            | symmetric_difference(ssh_allow_users) | length == 0

    - name: Drop the old SSH connection
      ansible.builtin.meta: reset_connection

    - name: Prove a NEW SSH connection still works
      ansible.builtin.wait_for_connection:
        timeout: 30

    - name: Turn on the daily apt jobs
      ansible.builtin.copy:
        dest: /etc/apt/apt.conf.d/20auto-upgrades
        content: |
          APT::Periodic::Update-Package-Lists "1";
          APT::Periodic::Unattended-Upgrade "1";
        mode: "0644"

    - name: Set the reboot policy in our own file
      ansible.builtin.template:
        src: templates/52unattended-upgrades-local.j2
        dest: /etc/apt/apt.conf.d/52unattended-upgrades-local
        mode: "0644"

    - name: Keep the apt timers enabled
      ansible.builtin.systemd_service:
        name: "{{ item }}"
        enabled: true
        state: started
      loop:
        - apt-daily.timer
        - apt-daily-upgrade.timer

  handlers:
    - name: Check the whole SSH configuration
      ansible.builtin.command: /usr/sbin/sshd -t
      changed_when: false
      listen: reload ssh

    - name: Reload the SSH service
      ansible.builtin.service:
        name: ssh
        state: reloaded
      listen: reload ssh</code></pre>
<p>A script that re-reads the lesson's YAML (a real run, using js-yaml) confirms the file parses and counts the tasks:</p>
<div class="out">play keys: name, hosts, become, pre_tasks, tasks, handlers
pre_tasks: 1  tasks: 18  handlers: 2
 1. Create the admin account
 2. Install the admin public key
 3. Let the admin account use sudo (lab choice, no password)
 4. Install ufw and unattended-upgrades
 5. Allow SSH before anything gets blocked
 6. Allow the public web ports
 7. Deny all other incoming traffic
 8. Allow outgoing traffic
 9. Turn the firewall on
10. Write the SSH drop-in
11. Reload SSH now, not at the end of the play
12. Read the effective SSH settings
13. Prove the settings are in force
14. Drop the old SSH connection
15. Prove a NEW SSH connection still works
16. Turn on the daily apt jobs
17. Set the reboot policy in our own file
18. Keep the apt timers enabled
group_vars/web.yml keys: admin_user, admin_key_file, ssh_allow_users, public_tcp_ports, auto_reboot
inventory.yml groups: web</div>
<p><code>community.general.ufw</code> and <code>ansible.posix.authorized_key</code> come from two <strong>collections</strong> (module bundles) outside the core. The full <code>ansible</code> package includes them; if you installed only <code>ansible-core</code>, run the install command in "Step by step".</p>

<h3>The admin user: create first, test first, lock afterwards</h3>
<p>Sharing the <code>root</code> account is like a whole house sharing one key: when something goes missing, nobody knows who came in. The playbook creates a separate account with three tasks:</p>
<ul>
<li><code>ansible.builtin.user</code> creates the account and adds it to the <code>sudo</code> group. Remember <code>append: true</code> (lesson 7.2): without it, the <code>groups</code> list replaces every existing group.</li>
<li><code>ansible.posix.authorized_key</code> adds the public key to <code>authorized_keys</code>. <code>lookup</code> reads the <code>.pub</code> file on your machine, not on the server. <code>exclusive</code> defaults to false: old keys are <em>not</em> removed.</li>
<li><code>copy</code> writes a file into <code>/etc/sudoers.d/</code>, and <code>validate: /usr/sbin/visudo -cf %s</code> checks the syntax of a temporary copy first. A sudoers file with a syntax error can break sudo on the whole machine.</li>
</ul>
<p>The new account has no password, so using sudo needs a <code>NOPASSWD</code> line. This is a lab choice. It means whoever obtains the private key also has root. At work, ask what the rule is before copying this line.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — naming the sudoers file <code>90-ops.conf</code>.</strong> According to the sudoers manual, when sudo reads a whole directory it <em>skips</em> file names containing a dot or ending in <code>~</code>. The file exists, <code>visudo</code> approves the syntax, the playbook reports success, and the permission does not exist. Use a name without dots: <code>90-ops-admin</code>.</p></div>
<p>The task under <code>pre_tasks</code> (run before everything) is the <strong>safety catch</strong>. <code>ansible.builtin.assert</code> stops the playbook when a condition is false. Here: do not run as <code>root</code>, and both the account Ansible uses and the admin account must be in <code>ssh_allow_users</code>. It runs before anything is changed.</p>
<p><strong>The playbook does not do the "test" step for you.</strong> Run in one go, it creates <code>opsadmin</code> and carries straight on to disabling passwords and root, without ever trying to log in as <code>opsadmin</code>. <code>wait_for_connection</code> in the SSH part only tests the account Ansible uses (<code>deploy</code>), and it runs <em>after</em> hardening. In this lesson <code>opsadmin</code> is only tested by <code>check-ssh.sh</code> at the very end. On a real machine, put the test in the middle yourself:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pass 1</span><span class="lz-t">--tags users</span><span class="lz-d">Only create the user, install the key, grant sudo.</span></div>
<div class="lz-step"><span class="lz-k">You test</span><span class="lz-t">ssh opsadmin@… 'sudo -n true'</span><span class="lz-d">Login works and sudo asks for no password. If not, stop here.</span></div>
<div class="lz-step"><span class="lz-k">Pass 2</span><span class="lz-t">Run the whole playbook</span><span class="lz-d">Only now enable the firewall and harden SSH.</span></div>
</div>
<p><code>tags</code> are labels on tasks. <code>--tags users</code> runs only the tasks labelled <code>users</code>, plus tasks with the special label <code>always</code> (here, the safety catch). A real <code>--list-tasks --tags users</code> on the authoring machine:</p>
<div class="out"># --list-tasks --tags users
Stop if this play would lock Ansible out	TAGS: [always]
Create the admin account	TAGS: [users]
Install the admin public key	TAGS: [users]
Let the admin account use sudo (lab choice, no password)	TAGS: [users]</div>
<p><code>sudo -n</code> means "never prompt for a password; fail instead if one is needed". The full commands are in "Step by step".</p>

<h3>sshd drop-ins: the line read FIRST wins</h3>
<p><code>sshd</code> is the server program that accepts SSH connections. A <strong>drop-in</strong> is a small config file placed in <code>/etc/ssh/sshd_config.d/</code> and pulled in by the main file with <code>Include</code>. On Ubuntu the <code>Include</code> line sits at the very <em>top</em> of <code>sshd_config</code>. The OpenSSH manual gives two rules:</p>
<ol>
<li>For each keyword, unless noted otherwise, <strong>the first obtained value</strong> is used.</li>
<li>Files matched by an <code>Include</code> pattern are processed in <strong>lexical order</strong> of their names.</li>
</ol>
<p>Picture grabbing a seat in a queue. Whoever sits down first keeps the seat; whatever later arrivals say changes nothing.</p>
<p>cuongthai.com hit exactly this: a drop-in named <code>70-…</code> lost to <code>50-cloud-init</code>. The file was written and its content was right, yet it had no effect. The experiment below runs a real <code>sshd -T</code> on the authoring machine with a temporary main file that has <code>Include</code> at the top (<code>-T</code>: check the config, then print the effective values):</p>
<div class="out"># A: our file is 70-
files: 50-cloud-init.conf  70-hardening.conf
PasswordAuthentication yes

# B: our file is 01-
files: 01-hardening.conf  50-cloud-init.conf
PasswordAuthentication no

# C: names are compared as TEXT, not as numbers
files: 100-hardening.conf  50-cloud-init.conf
PasswordAuthentication no</div>
<p>Case A is that incident. Case B renames our file to <code>01-</code> and it wins. Case C shows that lexical order <em>compares characters, not numbers</em>: <code>100-</code> comes before <code>50-</code> because the character <code>1</code> comes before <code>5</code>. Always use exactly two digits.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Read 1st</span><span class="lz-v"><code>01-labflow-hardening.conf</code> — ours, takes the seat first</span></div>
<div class="lz-layer"><span class="lz-k">Read 2nd</span><span class="lz-v"><code>50-cloud-init.conf</code> (if present) — lines with the same keyword are ignored</span></div>
<div class="lz-layer"><span class="lz-k">Read 3rd</span><span class="lz-v">the rest of <code>sshd_config</code>, after the <code>Include</code> line</span></div>
</div>
<p>Every tool has its own rule. Do not carry one tool's rule over to another:</p>
<table><thead><tr><th>Tool</th><th>Who wins on a duplicate</th><th>Exception worth remembering</th></tr></thead><tbody>
<tr><td><code>sshd_config</code></td><td>the <em>first</em> value read</td><td><code>AllowUsers</code> accumulates; <code>Match</code> blocks override conditionally</td></tr>
<tr><td><code>sudoers</code></td><td>the <em>last</em> matching entry</td><td>file names with a dot are skipped</td></tr>
<tr><td><code>apt.conf.d</code></td><td>a later file reassigns a single value</td><td>lists are not replaced by one assignment</td></tr>
<tr><td>Ansible variables</td><td>the precedence table (lesson 7.4)</td><td><code>-e</code> beats everything</td></tr>
</tbody></table>
<p>The content of our drop-in, <code>templates/01-hardening.conf.j2</code>:</p>
<pre><code class="language-text"># Managed by Ansible - do not edit by hand
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
X11Forwarding no
MaxAuthTries 3
AllowUsers {{ ssh_allow_users | join(' ') }}</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">PubkeyAuthentication yes</span><span class="v">Allow public key login.</span></div>
<div class="kv"><span class="k">PasswordAuthentication no</span><span class="v">Disable password login.</span></div>
<div class="kv"><span class="k">KbdInteractiveAuthentication no</span><span class="v">Disable the keyboard question-and-answer method; it defaults to <code>yes</code> and may still ask for a password.</span></div>
<div class="kv"><span class="k">PermitRootLogin no</span><span class="v">No direct root login.</span></div>
<div class="kv"><span class="k">X11Forwarding no</span><span class="v">A server does not need to forward graphical windows.</span></div>
<div class="kv"><span class="k">MaxAuthTries 3</span><span class="v">Only a few attempts per connection. If your ssh-agent holds many keys you may be rejected early; then use <code>-o IdentitiesOnly=yes</code>.</span></div>
<div class="kv"><span class="k">AllowUsers</span><span class="v">Only the listed accounts may log in.</span></div>
</div>
<p>There are two places where "name it 01-" is still not enough. First, <code>AllowUsers</code> <em>accumulates</em>: a later file can still add people to the list (real run):</p>
<div class="out">01-hardening.conf: AllowUsers deploy opsadmin
90-old.conf:       AllowUsers tester
$ sshd -T
AllowUsers deploy
AllowUsers opsadmin
AllowUsers tester</div>
<p>Second, a <code>Match</code> block (conditional settings) overrides the global part for whoever matches, even from a <code>60-</code> file. Real run:</p>
<div class="out">$ sshd -T
PasswordAuthentication no

$ sshd -T -C user=deploy,host=localhost,addr=127.0.0.1
PasswordAuthentication yes</div>
<p>Plain <code>sshd -T</code> says <code>no</code>, yet the user <code>deploy</code> can still log in with a password. To learn the truth for one person, add <code>-C user=…,host=…,addr=…</code> (a description of a hypothetical connection). That is why the playbook calls <code>sshd -T -C</code>. The authoring machine prints keyword names with capitals; your OpenSSH may print lower case, so compare case-insensitively (<code>grep -i</code>, or the <code>lower</code> filter in the playbook).</p>

<p>The playbook's assert catches an extra name in <code>AllowUsers</code>. For <code>Match</code>, it only sees blocks that apply to the very connection it asks about; the next section states the scope.</p>

<h3>Four levels of proof: written, valid, effective, able to log in</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Written</div><div class="lz-nsub">The task says <code>changed</code>. It only proves the file has that content.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Valid syntax</div><div class="lz-nsub"><code>sshd -t</code> on the temporary copy (<code>validate</code>) and on the whole config (handler).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Effective on paper</div><div class="lz-nsub"><code>sshd -T -C</code>: for the described connection, the files on disk add up to the values you compare.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Effective for real</div><div class="lz-nsub">The running process has reloaded, and a <em>new</em> connection behaves correctly.</div></div></div>
</div>
<p><strong>Level 2.</strong> The <code>validate</code> option of <code>template</code> runs a check on the temporary copy (its path replaces <code>%s</code>); on failure the real file is not replaced. One mistyped letter (real run):</p>
<div class="out">$ sshd -t -f ./typo.conf
./typo.conf: line 2: Bad configuration option: PermitRootLogn
./typo.conf: terminating, 1 bad configuration options
exit code: 255</div>
<p>But <code>validate</code> reads the temporary file <em>alone</em> and sees no other file. So one more <code>sshd -t</code> on the whole configuration is needed before the reload. That is the job of the <code>handlers</code> block.</p>
<p><strong><code>listen</code></strong> gives a handler a "channel name". The task says <code>notify: reload ssh</code> <em>once</em>, and every handler listening on <code>reload ssh</code> runs. They run in the <em>order they are written in the <code>handlers</code> block</em>, so the check is written first and the reload below it. If the check fails, that host stops and the reload is never reached. Picture one bell heard by two people already standing in line.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task</span><span class="lz-t">notify: reload ssh</span><span class="lz-d">Only fires when the drop-in really changed.</span></div>
<div class="lz-step"><span class="lz-k">Handler 1</span><span class="lz-t">sshd -t</span><span class="lz-d">Checks the whole configuration.</span></div>
<div class="lz-step"><span class="lz-k">Handler 2</span><span class="lz-t">Reload ssh</span><span class="lz-d">Reached only if handler 1 passed.</span></div>
</div>
<p><strong>Level 3 is not level 4.</strong> <code>sshd -T</code> reads files on disk. The running process keeps the old config until it is reloaded. Real experiment: a temporary <code>sshd</code> on <code>127.0.0.1:20300</code>, asked which login methods it still accepts (the script replaces the real user name with <code>demo</code>):</p>
<div class="out"># 1. only 50-cloud-init.conf
demo@127.0.0.1: Permission denied (publickey,password).

# 2. wrote 01-hardening.conf, no reload yet
sshd -T says:   PasswordAuthentication no
server answers: demo@127.0.0.1: Permission denied (publickey,password).

# 3. after reload (SIGHUP)
server answers: demo@127.0.0.1: Permission denied (publickey).</div>
<p>In step 2, <code>sshd -T</code> already says <code>no</code> while the server still offers <code>password</code>. That is why the playbook runs <code>meta: flush_handlers</code> (run pending handlers now instead of at the end of the play) before checking.</p>
<p><strong><code>check_mode: false</code></strong> on the task "Read the effective SSH settings" means: this task really runs <em>even when</em> you type <code>--check</code> (dry run, change nothing). Normally <code>--check</code> skips <code>command</code> tasks, and then the assert after it would have nothing to read. Only set this on a <em>read-only</em> command such as <code>sshd -T</code>. A real experiment with <code>ansible-core</code> on the authoring machine, run with <code>--check</code> (the two handlers are replaced by <code>debug</code> with the same names and <code>listen</code>):</p>
<div class="out"># listen and check_mode: false, with --check
TASK [notify once] changed
TASK [read only] skipping
TASK [read only with check_mode false] ok
RUNNING HANDLER [Check the whole SSH configuration] ok
RUNNING HANDLER [Reload the SSH service] ok</div>
<p>The ordinary read task is <code>skipping</code>, the one with <code>check_mode: false</code> runs. Both handlers run after a single <code>notify</code>, in the order written.</p>
<p><strong>What the assert catches and what it misses.</strong> The task "Prove the settings are in force" compares exactly four things: <code>passwordauthentication</code>, <code>kbdinteractiveauthentication</code>, <code>permitrootlogin</code>, and the set of names in the <code>allowusers</code> lines, which must match <code>ssh_allow_users</code>. It asks about <em>one</em> connection only: user <code>ansible_user</code>, from <code>127.0.0.1</code>. (<code>symmetric_difference</code> is what appears in only one of two lists; empty means nothing extra and nothing missing.) A real run of that very assert on the <code>sshd -T -C</code> output of temporary configs:</p>
<div class="out"># assert "Prove the settings are in force" (normal run and --check)
only our drop-in                         run: passes  --check: passes
extra file: AllowUsers tester            run: FAILS   --check: FAILS
00- file: PasswordAuthentication yes     run: FAILS   --check: FAILS
Match User deploy: password yes          run: FAILS   --check: FAILS
Match User tester: password yes          run: passes  --check: passes
Match Address 10.0.0.0/8: password yes   run: passes  --check: passes

# assert "Stop if this play would lock Ansible out"
ansible_user=deploy                      passes
ansible_user=root, root added to list    FAILS</div>
<p>The two <code>Match</code> lines for another user and another address still <em>pass</em> although passwords are open again for them. Other keywords (<code>MaxAuthTries</code>, <code>X11Forwarding</code>…) are not compared either. For wider coverage you must also ask <code>sshd -T -C</code> for each user and address you care about, and read every <code>Match</code> block on the machine.</p>
<p>This assert has <em>no</em> <code>when: not ansible_check_mode</code>, so a periodic <code>--check</code> still turns red when one of those four things is overridden. The price: <code>--check</code> on a brand new machine reports red, because the drop-in has not been written yet.</p>
<p>The last two SSH tasks: <code>meta: reset_connection</code> drops the SSH connection Ansible keeps open, then <code>wait_for_connection</code> makes Ansible connect again. Success means <code>deploy</code> can still get in <em>after</em> hardening. It says nothing about <code>opsadmin</code>.</p>
<p>On Ubuntu the service is called <code>ssh</code> (not <code>sshd</code>). Newer Ubuntu releases also use <code>ssh.socket</code> to start sshd on the first incoming connection; if you ever <em>change the SSH port</em>, read the socket documentation first. This lesson keeps port 22.</p>
<p>Checking from <em>outside</em> is the strongest proof. Save this as <code>check-ssh.sh</code> and run <code>chmod +x check-ssh.sh</code> (the file passed shellcheck). Its trick: <code>PreferredAuthentications=none</code> offers nothing, so the server has to list the methods it still accepts.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# check-ssh.sh HOST USER KEY [PORT] - test the server from the OUTSIDE
set -u
host=$1 user=$2 key=$3 port=&#36;{4:-22}
opts=(-F /dev/null -p "$port" -o BatchMode=yes -o ConnectTimeout=5
  -o StrictHostKeyChecking=accept-new
  -o "UserKnownHostsFile=&#36;{KNOWN_HOSTS:-$HOME/.ssh/known_hosts}")
fail=0

if ssh "&#36;{opts[@]}" -o IdentitiesOnly=yes -i "$key" "$user@$host" true 2&gt;/dev/null; then
  echo "PASS  key login works"
else
  echo "FAIL  key login does not work"
  fail=1
fi

# Offer nothing: the server answers with the methods it still accepts
reply=$(ssh "&#36;{opts[@]}" -o PubkeyAuthentication=no &#92;
  -o PreferredAuthentications=none "$user@$host" true 2&gt;&amp;1)
methods=$(printf '%s&#92;n' "$reply" | sed -n 's/.*Permission denied (&#92;(.*&#92;)).*/&#92;1/p')

case "$methods" in
  "") echo "FAIL  no answer from the server, nothing proven"; fail=1 ;;
  publickey) echo "PASS  server offers: $methods" ;;
  *) echo "FAIL  server offers: $methods"; fail=1 ;;
esac
exit "$fail"</code></pre>
<div class="out">$ shellcheck check-ssh.sh
(no findings)
exit code: 0</div>
<p>A real run against the temporary server above, before and after hardening:</p>
<div class="out"># before hardening
PASS  key login works
FAIL  server offers: publickey,password
exit code: 1

# after hardening and reload
PASS  key login works
PASS  server offers: publickey
exit code: 0</div>
<p>Note the <code>""</code> branch: with no answer the script reports FAIL, not success. A check that also turns green when the server is dead is worthless.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>sshd -T</code> looks right, so you close your SSH window.</strong> It only describes the files on disk. Before closing the session you have, open a <em>second window</em> and log in afresh. The old session is your safety rope if the new one is refused.</p></div>

<h3>The ufw firewall: keep the SSH door open before locking the house</h3>
<p><strong>ufw</strong> (Uncomplicated Firewall) is a simple front end for managing the firewall on Ubuntu; it is disabled by default. The <code>community.general.ufw</code> module does three kinds of work: add a rule (<code>rule</code>, <code>port</code>, <code>proto</code>), set a default (<code>default</code>, <code>direction</code>), and switch on or off (<code>state</code>). Per its documentation, <code>state: enabled</code> reloads the firewall and also enables it at boot.</p>
<p>What if you swap the order and set default deny and enable before allowing SSH? The simulation reads the very same <code>site.yml</code> and asks after each task: can a <em>new</em> SSH connection from <code>deploy</code> still get in?</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
--- run 1 ---
changed  Create the admin account                                   deploy: ok
changed  Install the admin public key                               deploy: ok
changed  Let the admin account use sudo (lab choice, no password)   deploy: ok
changed  Deny all other incoming traffic                            deploy: ok
changed  Turn the firewall on                                       deploy: BLOCKED by ufw
changed  Allow SSH before anything gets blocked                     deploy: ok
changed  Allow the public web ports                                 deploy: ok
ok       Allow outgoing traffic                                     deploy: ok
changed  Write the SSH drop-in                                      deploy: ok
handler  reload ssh
changed  Turn on the daily apt jobs                                 deploy: ok
changed  Set the reboot policy in our own file                      deploy: ok
changed=10  ufw allows: 22, 80, 443  opsadmin: ok</div>
<p>At the BLOCKED line the door is shut. If the play runs smoothly, the next task reopens it. But if the network drops or a task fails at that moment, the machine stays locked. The correct order never passes through that state.</p>
<p>ufw also has <code>rule: limit</code>: per the man page, an IP address that opens 6 or more connections within 30 seconds is denied. Useful against password guessing, but it can block you or a CI job that opens many connections in a row. This lesson uses <code>allow</code> because passwords are already off.</p>
<p><strong>Removing a port from the list does not close it.</strong> The module only does what you list; old rules stay on the machine. Simulation: run once, delete 443 from <code>public_tcp_ports</code>, run again:</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
…
(removed 443 from the list: public_tcp_ports = 80)
--- run 2 ---
changed=0  ufw allows: 22, 80, 443  opsadmin: ok</div>
<p><code>changed=0</code> and port 443 is still open. The module documentation warns about this too: to close it, write a task with <code>delete: true</code> (the snippet below was not run; it needs a machine with ufw):</p>
<pre><code class="language-yaml">- name: Close a port we no longer publish
  community.general.ufw:
    rule: allow
    port: "443"
    proto: tcp
    delete: true</code></pre>
<div class="callout danger"><p><strong>Ports published by Docker bypass ufw.</strong> Docker's documentation says traffic to a container is diverted before it goes through the ufw rules. <code>ports: "5432:5432"</code> in Compose can expose PostgreSQL to the Internet while <code>ufw status</code> looks airtight. Read <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Publishing ports and the firewall trap</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy 12.3 — Open only the right ports</a>. The safest choice: publish to <code>127.0.0.1</code> only, or do not publish at all.</p></div>

<h3>unattended-upgrades: let the machine install security patches</h3>
<p><strong>unattended-upgrades</strong> is the package that installs updates with nobody watching. Picture a service that replaces your water filter on a schedule. You do not have to remember, but you must know what they replace and when the water goes off.</p>
<p>Do not conclude that a new machine patches nothing by itself. According to Ubuntu's automatic-updates page, this package is installed by default and automatic installation of security updates is on right after the operating system is installed (a provider's image may differ, so check with <code>apt-config dump APT::Periodic</code>). The playbook here <em>states and keeps</em> that condition in code, and adds your reboot policy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">apt-daily.timer</span><span class="lz-t">Fetch package lists</span><span class="lz-d">A timer is systemd's alarm clock.</span></div>
<div class="lz-step"><span class="lz-k">apt-daily-upgrade.timer</span><span class="lz-t">Install patches</span><span class="lz-d">Runs unattended-upgrade with your config.</span></div>
<div class="lz-step"><span class="lz-k">/var/log/unattended-upgrades/</span><span class="lz-t">Write logs</span><span class="lz-d">Where to see what was installed.</span></div>
<div class="lz-step"><span class="lz-k">Reboot?</span><span class="lz-t">Your policy decides</span><span class="lz-d">By default there is no automatic reboot.</span></div>
</div>
<p>Two files live in <code>/etc/apt/apt.conf.d/</code>:</p>
<ul>
<li><code>20auto-upgrades</code>: switches it on and sets the pace. Values are in days; <code>"1"</code> is daily, <code>"0"</code> is off. The playbook writes this content directly.</li>
<li><code>50unattended-upgrades</code>: default behaviour shipped by the package. Do not edit it. We write our own <code>52unattended-upgrades-local</code>, read later, so single values in it win.</li>
</ul>
<pre><code class="language-text">// Managed by Ansible. Read after 50unattended-upgrades.
Unattended-Upgrade::Automatic-Reboot "{{ auto_reboot | string | lower }}";</code></pre>
<p>Notice: in apt the <em>higher</em> numbered file overrides; in sshd the <em>lower</em> numbered file wins. Same <code>/etc</code> tree, two opposite rules.</p>
<p>According to the Ubuntu documentation, the default config takes patches from the <code>-security</code> pocket (plus the base release pocket and the ESM, expanded security maintenance, pockets), while <code>-updates</code> is commented out. So it does <em>not</em> upgrade everything to the newest version. To hold one package still, there is <code>Unattended-Upgrade::Package-Blacklist</code>.</p>
<p>A patched kernel usually needs a reboot to take effect; the sign is the file <code>/var/run/reboot-required</code>. We set <code>auto_reboot: false</code>: a lone machine running PostgreSQL that reboots itself during busy hours is a self-made incident. In exchange you must watch for that file and pick the time. If you set it to <code>true</code>, also set <code>Unattended-Upgrade::Automatic-Reboot-Time</code>.</p>
<p>Docker packages from their own repository are not in those default pockets. Do not assume "auto-patching is on" covers all software on the machine, and the host's apt never touches container images.</p>

<h3>Step by step</h3>
<p><strong>Step 1 — no VM needed.</strong> Save the simulation as <code>harden-sim.mjs</code>, run <code>npm install js-yaml@4</code>, then <code>node harden-sim.mjs</code>. It keeps: task order, compare-then-change, handlers run when notified, the blocking rules of ufw and <code>AllowUsers</code>. It skips: real SSH, apt, systemd, sudoers, <code>sshd -T</code>, the assert in the middle of the play, and the no-<code>root</code> condition of the safety catch.</p>
<pre><code class="language-javascript">// harden-sim.mjs - node harden-sim.mjs [--firewall-first] [--forget-deploy] [--drop-443]
import fs from 'node:fs';
import yaml from 'js-yaml';

const play = yaml.load(fs.readFileSync(new URL('site.yml', import.meta.url), 'utf8'))[0];
const vars = yaml.load(fs.readFileSync(new URL('group_vars/web.yml', import.meta.url), 'utf8'));
vars.ansible_user = 'deploy';
const flag = (f) =&gt; process.argv.includes(f);

// The fake server: fresh Ubuntu, firewall off, password login still on
const host = {
  users: { deploy: { key: true } },
  ufw: { on: false, incoming: 'allow', allow: [] },
  files: {},
  running: { password: true, allowUsers: null },
};
const fill = (v, item) =&gt; String(v).replace(/&#92;{&#92;{&#92;s*(&#92;w+)&#92;s*&#92;}&#92;}/g, (_, k) =&gt; (k === 'item' ? item : vars[k]));

// Can a NEW connection get in as this user?
function canLogin(user) {
  const { ufw, running, users } = host;
  if (ufw.on &amp;&amp; ufw.incoming === 'deny' &amp;&amp; !ufw.allow.includes('22')) return 'BLOCKED by ufw';
  if (running.allowUsers &amp;&amp; !running.allowUsers.includes(user)) return 'REFUSED by AllowUsers';
  if (!users[user]?.key) return running.password ? 'password only' : 'REFUSED, no key';
  return 'ok';
}

const set = (obj, key, value) =&gt; {
  if (JSON.stringify(obj[key]) === JSON.stringify(value)) return false;
  obj[key] = value;
  return true;
};

// One fake module per task kind: compare first, change only when different
function apply(task, item, notified) {
  if (task['ansible.builtin.user']) {
    const name = fill(task['ansible.builtin.user'].name);
    return host.users[name] ? false : set(host.users, name, { key: false });
  }
  if (task['ansible.posix.authorized_key']) {
    return set(host.users[fill(task['ansible.posix.authorized_key'].user)], 'key', true);
  }
  const fw = task['community.general.ufw'];
  if (fw) {
    if (fw.state === 'enabled') return set(host.ufw, 'on', true);
    if (fw.default) return fw.direction === 'incoming' ? set(host.ufw, 'incoming', fw.default) : false;
    const port = fill(fw.port, item);
    if (host.ufw.allow.includes(port)) return false;
    host.ufw.allow.push(port);
    return true;
  }
  const file = task['ansible.builtin.template'] ?? task['ansible.builtin.copy'];
  if (file) {
    const body = file.content ?? fs.readFileSync(new URL(file.src, import.meta.url), 'utf8')
      .replace(/&#92;{&#92;{&#92;s*(&#92;w+)[^}]*&#92;}&#92;}/g, (_, k) =&gt; String(vars[k]));
    const changed = set(host.files, file.dest, body);
    if (changed &amp;&amp; task.notify) notified.add(task.notify);
    return changed;
  }
  return false; // apt, systemd, command, assert: not modelled
}

function reloadSsh() {
  host.running = { password: false, allowUsers: [...vars.ssh_allow_users] };
}

function run(label) {
  console.log(&#96;--- &#36;{label} ---&#96;);
  const [guard] = play.pre_tasks;
  const missing = [vars.ansible_user, vars.admin_user].filter((u) =&gt; !vars.ssh_allow_users.includes(u));
  if (missing.length) {
    console.log(&#96;FAILED  &#36;{guard.name}: not in ssh_allow_users: &#36;{missing.join(', ')}&#96;);
    return;
  }
  let tasks = [...play.tasks];
  if (flag('--firewall-first')) {
    const early = tasks.filter((t) =&gt; /Deny all other|Turn the firewall on/.test(t.name));
    tasks = tasks.filter((t) =&gt; !early.includes(t));
    tasks.splice(tasks.findIndex((t) =&gt; /Allow SSH/.test(t.name)), 0, ...early);
  }
  const notified = new Set();
  let changed = 0;
  for (const task of tasks) {
    if (task['ansible.builtin.meta'] === 'flush_handlers') {
      if (notified.size) { reloadSsh(); notified.clear(); console.log('handler  reload ssh'); }
      continue;
    }
    if (task['ansible.builtin.meta'] || /apt|systemd|command|assert|wait_for/.test(Object.keys(task).join(' '))) continue;
    const items = Array.isArray(task.loop) ? task.loop : task.loop ? vars[task.loop.match(/&#92;w+/)[0]] : [null];
    const did = items.map((i) =&gt; apply(task, i, notified)).some(Boolean);
    if (did) changed += 1;
    console.log(&#96;&#36;{did ? 'changed' : 'ok     '}  &#36;{task.name.padEnd(58)} deploy: &#36;{canLogin('deploy')}&#96;);
  }
  console.log(&#96;changed=&#36;{changed}  ufw allows: &#36;{host.ufw.allow.join(', ')}  opsadmin: &#36;{canLogin(vars.admin_user)}&#96;);
}

console.log('MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers');
if (flag('--forget-deploy')) vars.ssh_allow_users = vars.ssh_allow_users.filter((u) =&gt; u !== 'deploy');
run('run 1');
if (!flag('--firewall-first') &amp;&amp; !flag('--forget-deploy')) {
  if (flag('--drop-443')) {
    vars.public_tcp_ports = vars.public_tcp_ports.filter((p) =&gt; p !== 443);
    console.log(&#96;(removed 443 from the list: public_tcp_ports = &#36;{vars.public_tcp_ports.join(', ')})&#96;);
  }
  run('run 2');
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
--- run 1 ---
changed  Create the admin account                                   deploy: ok
changed  Install the admin public key                               deploy: ok
changed  Let the admin account use sudo (lab choice, no password)   deploy: ok
changed  Allow SSH before anything gets blocked                     deploy: ok
changed  Allow the public web ports                                 deploy: ok
changed  Deny all other incoming traffic                            deploy: ok
ok       Allow outgoing traffic                                     deploy: ok
changed  Turn the firewall on                                       deploy: ok
changed  Write the SSH drop-in                                      deploy: ok
handler  reload ssh
changed  Turn on the daily apt jobs                                 deploy: ok
changed  Set the reboot policy in our own file                      deploy: ok
changed=10  ufw allows: 22, 80, 443  opsadmin: ok
--- run 2 ---
ok       Create the admin account                                   deploy: ok
ok       Install the admin public key                               deploy: ok
ok       Let the admin account use sudo (lab choice, no password)   deploy: ok
ok       Allow SSH before anything gets blocked                     deploy: ok
ok       Allow the public web ports                                 deploy: ok
ok       Deny all other incoming traffic                            deploy: ok
ok       Allow outgoing traffic                                     deploy: ok
ok       Turn the firewall on                                       deploy: ok
ok       Write the SSH drop-in                                      deploy: ok
ok       Turn on the daily apt jobs                                 deploy: ok
ok       Set the reboot policy in our own file                      deploy: ok
changed=0  ufw allows: 22, 80, 443  opsadmin: ok</div>
<p><code>changed=0</code> on the second run is the sign of idempotency. Real Ansible will report a different <code>changed</code> count because the simulation skips some tasks. Now drop <code>deploy</code> from the list (<code>node harden-sim.mjs --forget-deploy</code>):</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
--- run 1 ---
FAILED  Stop if this play would lock Ansible out: not in ssh_allow_users: deploy</div>
<p>The safety catch stops before anything is changed.</p>
<p><strong>Step 2 — on the VM.</strong> Take a snapshot first (lesson 0.1) so you can go back if something breaks.</p>
<pre><code class="language-bash">cd ~/iac-lab/ansible75
ansible-galaxy collection install community.general ansible.posix
ansible-playbook -i inventory.yml site.yml --syntax-check
<span class="tok-comment"># pass 1: only create opsadmin, key, sudo</span>
ansible-playbook -i inventory.yml site.yml --tags users
<span class="tok-comment"># test: must print OK, otherwise STOP</span>
ssh -i ~/.ssh/iac_lab -o IdentitiesOnly=yes opsadmin@VM_IP 'sudo -n true' &amp;&amp; echo OK
<span class="tok-comment"># pass 2: firewall, SSH, self-patching</span>
ansible-playbook -i inventory.yml site.yml
ansible-playbook -i inventory.yml site.yml          <span class="tok-comment"># second run</span>
./check-ssh.sh VM_IP deploy ~/.ssh/iac_lab
./check-ssh.sh VM_IP opsadmin ~/.ssh/iac_lab</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no ufw or Ubuntu VM) — on your machine you should see:</strong> the <code>opsadmin</code> test prints <code>OK</code>; the playbook runs end with no <code>failed</code> or <code>unreachable</code>; the last run changes nothing; both <code>check-ssh.sh</code> runs print two PASS lines. Done when the last PLAY RECAP shows <code>changed=0</code>.</p></div>
<p><strong>Step 3 — inspect the server itself.</strong></p>
<pre><code class="language-bash">ssh -i ~/.ssh/iac_lab deploy@VM_IP
ls /etc/ssh/sshd_config.d/
sudo sshd -T | grep -iE '^(passwordauthentication|permitrootlogin|allowusers) '
sudo ufw status verbose
apt-config dump APT::Periodic
systemctl list-timers 'apt-daily*'
sudo unattended-upgrade -v --dry-run</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Ubuntu VM) — on your machine you should see:</strong> the file <code>01-labflow-hardening.conf</code> exists; password and root login are <code>no</code>; ufw is active, denies incoming by default and allows 22, 80, 443; both <code>APT::Periodic</code> keys equal 1; the two timers are scheduled; <code>--dry-run</code> only rehearses and installs nothing. Done when all five match.</p></div>
<p>Do not rely on <code>--check</code> on a brand new machine: later tasks need things that earlier tasks (not really executed) would create, so it can report false errors (lesson 7.2), and the SSH assert will be red because the drop-in does not exist yet.</p>

<h3>If you do lock yourself out</h3>
<ol>
<li>An old SSH session is still open: keep it, fix the file, <code>sudo sshd -t</code>, reload, try a new session.</li>
<li>All sessions are gone: use your VPS provider's console or the VM console (a way in that does not use SSH). Find that button <em>before</em> you need it.</li>
<li>Lab VM: restore the snapshot.</li>
<li>After fixing, fix the <em>playbook</em> too. A hand fix without a code change gets overwritten by the old mistake on the next run.</li>
</ol>

<h3>The attacker's view: the SSH door is knocked on constantly</h3>
<p>A machine with a public IP usually soon shows login attempts for <code>root</code>, <code>admin</code> and <code>test</code> from automated scanners in its logs. Reading those logs is taught in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-3-auth-log">Logs 8.3 — auth.log</a>. With passwords off, guessing passwords over SSH stops working; what an attacker needs now is your <em>private key</em>, so give it a passphrase and never put it in Git.</p>
<p>Hardening the config does not help when the software itself is poisoned. In March 2024 a backdoor was found in released versions of the xz/liblzma library, targeting sshd (CVE-2024-3094); the first clue was SSH logins using unusual CPU time. Lesson: automatic updates are necessary but not sufficient; you also have to follow security notices, know which version your machine runs, and take "strangely slow" seriously. Blocking guessers with fail2ban is covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux &amp; Bash 14.4</a>.</p>

<h3>For cuongthai.com: where doing it by hand slipped</h3>
<div class="note-ct"><p>cuongthai.com is one VPS running Docker Compose, deployed by a script. SSH settings are the kind of job you do once and forget, and that is exactly the kind that slipped: the <code>70-…</code> drop-in had no effect. A playbook prevents two things: the correct file name lives in code; and the <code>sshd -T -C</code> + assert step turns the run <em>red</em> if the effective password, keyboard-interactive, root or <code>AllowUsers</code> settings differ from what you meant, <em>judged only for <code>ansible_user</code> connecting from 127.0.0.1</em>. It does <em>not</em> catch: a <code>Match</code> block for another user or address, keywords it does not compare, someone editing by hand afterwards with nobody rerunning it, Docker ports bypassing ufw, or a leaked private key.</p><p>For one machine, careful notes plus <code>check-ssh.sh</code> still work. The playbook pays off when you must rebuild the machine (changing provider, the disaster drill in chapter 12), have two or more machines, or share the work with a second person.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Hardening lives in a shared role (lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1</a>), versioned, changed through reviewed pull requests.</li>
<li>It runs on test machines first, then production in small batches (<code>serial</code>), so one mistake does not lock the whole fleet at once.</li>
<li>One SSH key per person; when someone leaves, remove it with <code>state: absent</code>, not just by deleting a line from a list.</li>
<li>There is often also a cloud provider firewall outside the machine, and SSH is reachable only through a VPN or a jump host.</li>
<li>A client may hand over their own hardening standard; the team's job is to turn each line into a task and a check.</li>
<li>Post-patch reboots go into an agreed maintenance window.</li>
</ul>
<p>In week one an intern may be asked: "check whether password login is disabled on staging". Do not open the config file and answer. Run <code>sshd -T</code> (with the access you were granted), try from outside, and attach the output. Any change goes through a PR.</p>

<h3>What interviewers ask</h3>
<p><strong>Intern: "How do you harden SSH on a new server?"</strong><br>
Sample answer: "Create a separate account with a key, confirm it can log in, only then disable passwords and root; keep the old session open while testing."<br>
Follow-up: "Why test first?" — closing the old way before the new one works means losing the machine.<br>
Common mistake: mentioning only "change port 22" and treating it as the main defence.</p>
<p><strong>Fresher: "You set PasswordAuthentication no but password login still works. Why?"</strong><br>
Sample answer: "Another file read earlier may set yes; or a Match block; or sshd was not reloaded; or keyboard-interactive is still on. I run sshd -T -C and then test from outside."<br>
Follow-up: "Why can sshd -T be right while passwords still work?" — it reads files on disk; the running process has not reloaded.<br>
Common mistake: saying "the higher numbered file overrides the earlier one".</p>
<p><strong>1–2 years: "A playbook changes SSH config. How do you avoid locking out the whole fleet?"</strong><br>
Sample answer: "validate before writing, sshd -t before reload, an assert on AllowUsers, batches with serial, a fresh connection test with reset_connection and wait_for_connection, and a console fallback."<br>
Follow-up: "Is validate enough?" — no, it only checks one file's syntax, not the merged result or the intent.<br>
Common mistake: believing <code>--check</code> is a full rehearsal.</p>
<p><strong>3+ years: "How do you know a hundred machines still comply six months later?"</strong><br>
Sample answer: "Run periodically with --check and alert on changed or failed. The assert on effective values still runs in check mode, but it compares only a few keywords for one user from 127.0.0.1, so add an independent check: sshd -T -C for each user and address that matters, login attempts and port scans from outside. Restrict manual access; exceptions must be written in code."<br>
Follow-up: "What does check mode miss?" — whatever the playbook does not manage or compare: Match blocks for other users, extra ufw rules, unknown keys in authorized_keys, an sshd process that has not reloaded. If the read task or the assert is skipped under --check (for example <code>when: not ansible_check_mode</code>), then even an overridden effective value will not turn the run red.<br>
Common mistake: thinking <code>changed=0</code> means the machine is safe.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node harden-sim.mjs --firewall-first</code>, point at the BLOCKED line and explain how the order in <code>site.yml</code> avoids it.</li>
<li>On the VM (snapshot taken), run <code>--tags users</code>, test <code>ssh -i ~/.ssh/iac_lab opsadmin@VM_IP 'sudo -n true'</code>, then run the whole playbook twice and <code>check-ssh.sh</code>.</li>
<li>Reproduce the incident: create <code>/etc/ssh/sshd_config.d/40-demo.conf</code> containing <code>PasswordAuthentication yes</code>, rename our file to <code>70-labflow-hardening.conf</code>, run <code>sudo sshd -T | grep -i passwordauth</code>.</li>
<li>Rerun the playbook (it writes the <code>01-</code> file again), check the value, then delete <code>40-demo.conf</code> and the <code>70-</code> file and reload with <code>sudo systemctl reload ssh</code>.</li>
</ol><p><strong>Done when:</strong> step 3 prints <code>yes</code>, step 4 prints <code>no</code>, <code>check-ssh.sh</code> shows two PASS lines, and you can explain it with "the first value read wins".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hardening</span><span class="v">Removing spare doors and locking the rest.</span></div>
<div class="kv"><span class="k">Drop-in</span><span class="v">A small file in a .d directory, loaded by the main file or the program.</span></div>
<div class="kv"><span class="k">Effective configuration</span><span class="v">The values after merging all files, defaults and conditions.</span></div>
<div class="kv"><span class="k">Firewall</span><span class="v">The rules deciding which packets may pass in and out.</span></div>
<div class="kv"><span class="k">Lockout</span><span class="v">After a change, no way is left to log in.</span></div>
<div class="kv"><span class="k">Reload</span><span class="v">A process rereads its config without fully stopping.</span></div>
<div class="kv"><span class="k">Unattended upgrades</span><span class="v">Patches installed on a schedule with nobody clicking.</span></div>
<div class="kv"><span class="k">Assert</span><span class="v">A task that stops the play when a required condition is false.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Safe order: create the new way in and test it yourself (the playbook does not test it for you) before closing the old one; allow SSH in the firewall before enabling it.</li>
<li>sshd uses the first value read and files sort as text, so name your drop-in <code>01-</code>.</li>
<li>A good name is not enough: <code>AllowUsers</code> accumulates and <code>Match</code> overrides; <code>sshd -T -C</code> answers only for the connection you describe, and an assert catches only what it compares.</li>
<li><code>sshd -T</code> describes files; only a new connection after reload describes the running machine.</li>
<li>The ufw module does not remove old rules by itself, and Docker published ports bypass ufw.</li>
<li>Ubuntu usually has unattended-upgrades on already; the playbook keeps that state in code, while rebooting is your decision and must be written down.</li>
</ul>

<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-6-lab">7.6 — Chapter 7 lab</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1 — Roles</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1 — cloud-init and sshd drop-ins</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd_config(5)</span><span class="lc-sub">First-value rule, Include, Match and every keyword.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/community/general/ufw_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Ansible — ufw module</span><span class="lc-sub">rule, default, state, delete and the warning about leftover rules.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/posix/authorized_key_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Ansible — authorized_key module</span><span class="lc-sub">Adding and removing keys, and the exclusive option.</span></span>
</a>
<a class="link-card" href="https://ubuntu.com/server/docs/how-to/software/automatic-updates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Ubuntu Server — Automatic updates</span><span class="lc-sub">The two config files, timers, logs and reboots.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker — Packet filtering and firewalls</span><span class="lc-sub">Why published ports bypass ufw.</span></span>
</a>
<a class="link-card" href="https://www.sudo.ws/docs/man/sudoers.man/" target="_blank" rel="noopener">
  <span class="lc-ico">👮</span>
  <span class="lc-body"><span class="lc-title">sudoers manual</span><span class="lc-sub">The last match wins; which file names are skipped.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">oss-security — the xz backdoor</span><span class="lc-sub">The disclosure mail by Andres Freund, 29 March 2024.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Playbook siết máy chủ</span>
<h2>Siết một máy mới là việc làm đúng thứ tự: mở đường vào mới, thử nó, rồi mới đóng đường cũ</h2>
<p class="lead">Một VPS vừa thuê thì ai trên Internet cũng gõ cửa SSH được. Bài này viết một playbook làm bốn việc: tạo người quản trị, siết SSH, bật tường lửa ufw, giữ cho bản vá bảo mật tự được cài. Học xong bạn còn biết <em>chứng minh</em> cấu hình đã có hiệu lực, chứ không chỉ "đã ghi tệp".</p>
<p>Cần có: máy ảo Ubuntu và khoá SSH ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, handler ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">bài 7.2</a>, idempotent ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">bài 7.3</a>, biến và template ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">bài 7.4</a>, Node 22+.</p>
<p>Máy soạn bài (macOS) <strong>không có ufw và không có máy chủ Ubuntu</strong>, nhưng có <code>sshd</code> và <code>ssh</code> thật; <code>ansible-core</code> chỉ được cài tạm để kiểm vài đoạn của playbook ngay trên máy đó. Bài tách ba loại nội dung: thí nghiệm về SSH, assert, <code>listen</code> và <code>check_mode</code> <strong>chạy thật</strong> trên máy soạn; thứ tự các task của playbook được <strong>mô phỏng</strong> (output có chữ MÔ PHỎNG); lệnh chạy cả playbook, <code>ufw</code>, <code>apt</code> là lệnh <strong>cho bạn gõ</strong> trên máy ảo.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux &amp; Bash 9.3 — SSH: khoá và file cấu hình</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">9.5 — Tường lửa</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">4.4 — Người dùng, nhóm và sudo</a>: khoá công khai nằm trên máy chủ, khoá riêng nằm ở máy bạn; tường lửa quyết định gói nào được vào; sudo cho mượn quyền root. Bài này không dạy lại các lệnh đó, mà biến chúng thành một playbook chạy lại được và tự kiểm.</p></div>

<h3>Bốn việc cho một máy mới, và thứ tự để không tự khoá mình ngoài cửa</h3>
<p><strong>Hardening</strong> (siết máy, gia cố) là bỏ bớt những cửa không cần và khoá chặt những cửa còn lại. Liên tưởng: thay ổ khoá nhà. Người cẩn thận lắp khoá mới, <em>thử chìa mới</em> khi cửa còn mở, rồi mới bỏ khoá cũ. Làm ngược lại là đứng ngoài đường.</p>
<p>Với máy chủ ở xa, "đứng ngoài đường" nghĩa là SSH không vào được nữa, và Ansible cũng đi bằng SSH. Vì vậy playbook đi theo thứ tự này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0</span><span class="lz-t">Chốt an toàn</span><span class="lz-d">Dừng ngay nếu đang chạy bằng root, hoặc danh sách được phép SSH thiếu tài khoản đang chạy playbook.</span></div>
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Người và khoá</span><span class="lz-d">Tạo tài khoản quản trị, đặt khoá công khai, cấp sudo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tường lửa</span><span class="lz-d">Mở SSH và web trước, đặt mặc định chặn, rồi mới bật.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">SSH</span><span class="lz-d">Ghi tệp cấu hình, nạp lại, đọc giá trị hiệu lực, mở một kết nối mới.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tự vá</span><span class="lz-d">Ghi vào code việc cập nhật bảo mật tự động đang bật, và có tự khởi động lại không.</span></div>
</div>
<p>Nếu bạn đảo bước 1 và bước 3 thì sao? Bạn tắt mật khẩu khi chưa có khoá nào trên máy, và không còn ai vào được.</p>

<h3>Trước khi chạy: máy phải có sẵn một tài khoản cho Ansible</h3>
<p>Playbook này <em>không</em> đi từ con số không. Nó cần ba thứ có sẵn trên máy: tài khoản <code>deploy</code>, khoá công khai của bạn trong <code>authorized_keys</code> của <code>deploy</code>, và quyền <code>sudo</code> không hỏi mật khẩu (<code>NOPASSWD</code>). Máy ảo tạo bằng cloud-init ở <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a> đã có đủ. Nhánh Vagrant của bài đó thì <em>không</em> tạo <code>deploy</code>. Còn một VPS vừa thuê thường chỉ có <code>root</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">VPS mới</span><span class="lz-t">Thường chỉ có root</span><span class="lz-d">Bạn vào bằng root một lần, làm tay.</span></div>
<div class="lz-step"><span class="lz-k">Chuẩn bị</span><span class="lz-t">Tạo deploy</span><span class="lz-d">Tài khoản, khoá, sudo NOPASSWD, rồi thử đăng nhập.</span></div>
<div class="lz-step"><span class="lz-k">Từ đó về sau</span><span class="lz-t">Ansible vào bằng deploy</span><span class="lz-d">Playbook được phép tắt đăng nhập root.</span></div>
</div>
<p>Chuẩn bị <code>deploy</code> như sau (lệnh cho bạn gõ, <strong>chưa chạy trong bài</strong>). Thay <code>PASTE_YOUR_PUBLIC_KEY_LINE</code> bằng đúng một dòng trong tệp <code>~/.ssh/iac_lab.pub</code> trên máy bạn:</p>
<pre><code class="language-bash">ssh root@VPS_IP
adduser --disabled-password --gecos "" deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
echo 'PASTE_YOUR_PUBLIC_KEY_LINE' > /home/deploy/.ssh/authorized_keys
chown deploy:deploy /home/deploy/.ssh/authorized_keys
chmod 600 /home/deploy/.ssh/authorized_keys
echo 'deploy ALL=(ALL) NOPASSWD:ALL' > /root/90-deploy
visudo -cf /root/90-deploy &amp;&amp; install -m 440 /root/90-deploy /etc/sudoers.d/90-deploy
exit
<span class="tok-comment"># trên MÁY BẠN: phải in OK thì mới đi tiếp</span>
ssh -i ~/.ssh/iac_lab -o IdentitiesOnly=yes deploy@VPS_IP 'sudo -n true' &amp;&amp; echo OK</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy chỉ có root thì đặt <code>ansible_user: root</code> cho nhanh".</strong> Nếu thêm cả <code>root</code> vào <code>ssh_allow_users</code>, phép kiểm "tài khoản đang chạy có trong danh sách" vẫn qua. Rồi <code>PermitRootLogin no</code> khoá đúng đường Ansible đang đi. Vì vậy chốt an toàn còn có điều kiện <code>ansible_user != 'root'</code>. Cách đúng là tạo <code>deploy</code> trước, không phải xoá điều kiện đó.</p></div>
<p>Đi nhánh Vagrant của bài 0.1 thì chọn một trong hai phương án. <strong>Cả hai</strong> đều cần <code>~/.ssh/iac_lab</code> và <code>iac_lab.pub</code> trên máy bạn, vì <code>opsadmin</code> được cấp khoá công khai đó. Chưa có thì chạy <code>ssh-keygen -t ed25519 -f ~/.ssh/iac_lab -C "iac-lab"</code>.</p>
<p><strong>Phương án 1:</strong> tạo <code>deploy</code> như trên. Vào máy ảo (<code>vagrant ssh</code>), gõ <code>sudo -i</code> để thành root rồi chạy các lệnh từ <code>adduser</code> đến <code>visudo</code>. Trước khi chạy playbook, thêm <code>vagrant</code> vào <code>ssh_allow_users</code> trong <code>group_vars/web.yml</code>; nếu không, sau khi reload, <code>AllowUsers</code> sẽ từ chối tài khoản <code>vagrant</code> và <code>vagrant ssh</code> (cùng mọi bước Vagrant chờ đăng nhập SSH như <code>vagrant reload</code>) không vào được nữa. Chốt an toàn không bắt được lỗi này vì <code>ansible_user</code> là <code>deploy</code>. Thêm dòng đó rồi thì phần còn lại của bài làm đúng như viết, với địa chỉ máy ảo là <code>192.168.56.10</code>.</p>
<p><strong>Phương án 2:</strong> dùng tiếp tài khoản <code>vagrant</code>. Tài khoản này <em>không</em> nhận <code>~/.ssh/iac_lab</code>: nó dùng khoá riêng do Vagrant cấp, ghi ở dòng <code>IdentityFile</code> của <code>vagrant ssh-config</code> (bài 0.1; Windows dùng WSL thì là bản chép <code>~/.ssh/iac_vagrant</code>). Thêm <code>vagrant</code> vào <code>ssh_allow_users</code>, và viết <code>inventory.yml</code> như dưới đây thay cho bản ở mục sau. Nhóm tên là <code>web</code>, không phải <code>lab</code> như ở bài 0.1, vì playbook này và <code>group_vars/web.yml</code> tìm nhóm <code>web</code>. Thay <code>IDENTITYFILE_PATH</code> bằng đường dẫn khoá đó:</p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: 192.168.56.10
  vars:
    ansible_user: vagrant
    ansible_ssh_private_key_file: "IDENTITYFILE_PATH"</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># tài khoản vagrant: khoá của Vagrant</span>
ssh -i "IDENTITYFILE_PATH" -o IdentitiesOnly=yes vagrant@192.168.56.10 'sudo -n true' &amp;&amp; echo OK
./check-ssh.sh 192.168.56.10 vagrant "IDENTITYFILE_PATH"
<span class="tok-comment"># opsadmin: vẫn là khoá iac_lab của bạn</span>
ssh -i ~/.ssh/iac_lab -o IdentitiesOnly=yes opsadmin@192.168.56.10 'sudo -n true' &amp;&amp; echo OK
./check-ssh.sh 192.168.56.10 opsadmin ~/.ssh/iac_lab</code></pre>
<p>Đây là các lệnh để bạn gõ, <strong>chưa chạy trong bài</strong>; <code>check-ssh.sh</code> chỉ chạy sau playbook. Mọi lệnh <code>ssh</code> hay <code>check-ssh.sh</code> về sau đăng nhập bằng <code>deploy</code> thì bạn đổi thành <code>vagrant</code> <em>và</em> dùng khoá Vagrant. Lệnh cho <code>opsadmin</code> vẫn dùng <code>~/.ssh/iac_lab</code>.</p>

<h3>Thư mục, biến, rồi cả playbook</h3>
<p>Tạo <code>~/iac-lab/ansible75</code> với cây sau. Các tệp đều in đầy đủ trong bài.</p>
<pre><code class="language-text">ansible75/
├── inventory.yml
├── group_vars/web.yml
├── templates/01-hardening.conf.j2
├── templates/52unattended-upgrades-local.j2
├── site.yml
├── check-ssh.sh
└── harden-sim.mjs</code></pre>
<p><code>inventory.yml</code> giống bài 7.2; thay <code>REPLACE_WITH_VM_IP</code> bằng IP máy ảo (phương án 2 của Vagrant: dùng bản ở mục trên):</p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: REPLACE_WITH_VM_IP
  vars:
    ansible_user: deploy
    ansible_ssh_private_key_file: ~/.ssh/iac_lab</code></pre>
<p><code>group_vars/web.yml</code> chứa các giá trị bạn chỉnh cho từng nhóm máy (địa chỉ và tài khoản đăng nhập thì nằm ở <code>inventory.yml</code>):</p>
<pre><code class="language-yaml">admin_user: opsadmin
admin_key_file: ~/.ssh/iac_lab.pub
ssh_allow_users:
  - deploy
  - opsadmin
  - ubuntu
public_tcp_ports:
  - 80
  - 443
auto_reboot: false</code></pre>
<div class="callout danger"><p><strong>Cổng SSH cố ý không phải là biến.</strong> Task tường lửa ghi cứng <code>port: "22"</code>: đó là cổng sshd <em>đang</em> nghe, và playbook <em>không</em> đổi cổng của sshd (drop-in không có dòng <code>Port</code>). Nếu chỉ sửa số trong luật ufw thành 2222, ufw mở 2222, chặn 22, còn sshd vẫn nghe 22: bạn tự khoá mình ngoài cửa, và chốt an toàn đầu play không bắt được. Đừng đổi số này. Máy của bạn đã cho sshd nghe cổng khác từ trước thì ghi đúng cổng đang nghe đó (kiểm bằng <code>sudo ss -tlnp</code>).</p></div>
<p><code>opsadmin</code> là tài khoản quản trị mới. Trong lab, nó dùng chung khoá công khai với <code>deploy</code> cho gọn; ở công ty mỗi người một khoá. <code>ubuntu</code> nằm trong danh sách vì máy ảo ở bài 0.1 giữ tài khoản mặc định của ảnh; bài không kiểm được công cụ máy ảo của bạn dùng tài khoản nào để vào, nên cứ giữ lại trong lab. Trên VPS thật, bỏ tài khoản không ai dùng.</p>
<p>Đây là toàn bộ <code>site.yml</code>. Đọc lướt một lượt, các mục sau giải thích từng đoạn:</p>
<pre><code class="language-yaml">- name: Harden a fresh Ubuntu server
  hosts: web
  become: true

  pre_tasks:
    - name: Stop if this play would lock Ansible out
      ansible.builtin.assert:
        that:
          - ansible_user != 'root'
          - ansible_user in ssh_allow_users
          - admin_user in ssh_allow_users
        fail_msg: "Do not run as root. ssh_allow_users must contain {{ ansible_user }} and {{ admin_user }}"
      tags: [always]

  tasks:
    - name: Create the admin account
      ansible.builtin.user:
        name: "{{ admin_user }}"
        shell: /bin/bash
        groups:
          - sudo
        append: true
      tags: [users]

    - name: Install the admin public key
      ansible.posix.authorized_key:
        user: "{{ admin_user }}"
        key: "{{ lookup('ansible.builtin.file', admin_key_file) }}"
      tags: [users]

    - name: Let the admin account use sudo (lab choice, no password)
      ansible.builtin.copy:
        dest: /etc/sudoers.d/90-ops-admin
        content: "{{ admin_user }} ALL=(ALL) NOPASSWD:ALL&#92;n"
        owner: root
        group: root
        mode: "0440"
        validate: /usr/sbin/visudo -cf %s
      tags: [users]

    - name: Install ufw and unattended-upgrades
      ansible.builtin.apt:
        name:
          - ufw
          - unattended-upgrades
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Allow SSH before anything gets blocked
      community.general.ufw:
        rule: allow
        # Cổng sshd ĐANG nghe sẵn. Playbook này không bao giờ đổi cổng đó.
        port: "22"
        proto: tcp

    - name: Allow the public web ports
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ public_tcp_ports }}"

    - name: Deny all other incoming traffic
      community.general.ufw:
        default: deny
        direction: incoming

    - name: Allow outgoing traffic
      community.general.ufw:
        default: allow
        direction: outgoing

    - name: Turn the firewall on
      community.general.ufw:
        state: enabled

    - name: Write the SSH drop-in
      ansible.builtin.template:
        src: templates/01-hardening.conf.j2
        dest: /etc/ssh/sshd_config.d/01-labflow-hardening.conf
        owner: root
        group: root
        mode: "0644"
        validate: /usr/sbin/sshd -t -f %s
      notify: reload ssh

    - name: Reload SSH now, not at the end of the play
      ansible.builtin.meta: flush_handlers

    - name: Read the effective SSH settings
      ansible.builtin.command: /usr/sbin/sshd -T -C user={{ ansible_user }},host=localhost,addr=127.0.0.1
      register: sshd_effective
      changed_when: false
      check_mode: false

    - name: Prove the settings are in force
      ansible.builtin.assert:
        that:
          - "'passwordauthentication no' in sshd_effective.stdout_lines | map('lower')"
          - "'kbdinteractiveauthentication no' in sshd_effective.stdout_lines | map('lower')"
          - "'permitrootlogin no' in sshd_effective.stdout_lines | map('lower')"
          # AllowUsers hiệu lực không được thiếu và không được thừa tên nào
          - &gt;-
            sshd_effective.stdout_lines
            | select('match', '(?i)allowusers ')
            | map('regex_replace', '(?i)^allowusers +', '')
            | symmetric_difference(ssh_allow_users) | length == 0

    - name: Drop the old SSH connection
      ansible.builtin.meta: reset_connection

    - name: Prove a NEW SSH connection still works
      ansible.builtin.wait_for_connection:
        timeout: 30

    - name: Turn on the daily apt jobs
      ansible.builtin.copy:
        dest: /etc/apt/apt.conf.d/20auto-upgrades
        content: |
          APT::Periodic::Update-Package-Lists "1";
          APT::Periodic::Unattended-Upgrade "1";
        mode: "0644"

    - name: Set the reboot policy in our own file
      ansible.builtin.template:
        src: templates/52unattended-upgrades-local.j2
        dest: /etc/apt/apt.conf.d/52unattended-upgrades-local
        mode: "0644"

    - name: Keep the apt timers enabled
      ansible.builtin.systemd_service:
        name: "{{ item }}"
        enabled: true
        state: started
      loop:
        - apt-daily.timer
        - apt-daily-upgrade.timer

  handlers:
    - name: Check the whole SSH configuration
      ansible.builtin.command: /usr/sbin/sshd -t
      changed_when: false
      listen: reload ssh

    - name: Reload the SSH service
      ansible.builtin.service:
        name: ssh
        state: reloaded
      listen: reload ssh</code></pre>
<p>Script đọc lại YAML của bài (chạy thật, bằng js-yaml) xác nhận tệp đọc được và đếm đúng số việc:</p>
<div class="out">play keys: name, hosts, become, pre_tasks, tasks, handlers
pre_tasks: 1  tasks: 18  handlers: 2
 1. Create the admin account
 2. Install the admin public key
 3. Let the admin account use sudo (lab choice, no password)
 4. Install ufw and unattended-upgrades
 5. Allow SSH before anything gets blocked
 6. Allow the public web ports
 7. Deny all other incoming traffic
 8. Allow outgoing traffic
 9. Turn the firewall on
10. Write the SSH drop-in
11. Reload SSH now, not at the end of the play
12. Read the effective SSH settings
13. Prove the settings are in force
14. Drop the old SSH connection
15. Prove a NEW SSH connection still works
16. Turn on the daily apt jobs
17. Set the reboot policy in our own file
18. Keep the apt timers enabled
group_vars/web.yml keys: admin_user, admin_key_file, ssh_allow_users, public_tcp_ports, auto_reboot
inventory.yml groups: web</div>
<p><code>community.general.ufw</code> và <code>ansible.posix.authorized_key</code> thuộc hai <strong>collection</strong> (bộ sưu tập module) ngoài lõi. Gói <code>ansible</code> đầy đủ đã kèm; nếu chỉ cài <code>ansible-core</code> thì gõ lệnh cài ở mục "Chạy thử từng bước".</p>

<h3>Người quản trị: tạo trước, thử trước, khoá sau</h3>
<p>Dùng chung tài khoản <code>root</code> giống cả phòng trọ xài một chìa: mất đồ không biết ai vào. Playbook tạo một tài khoản riêng bằng ba task:</p>
<ul>
<li><code>ansible.builtin.user</code> tạo tài khoản và thêm vào nhóm <code>sudo</code>. Nhớ <code>append: true</code> (bài 7.2): thiếu nó, danh sách <code>groups</code> thay thế mọi nhóm đang có.</li>
<li><code>ansible.posix.authorized_key</code> thêm khoá công khai vào <code>authorized_keys</code>. <code>lookup</code> (tra cứu) đọc tệp <code>.pub</code> trên máy bạn, không phải trên máy chủ. Mặc định <code>exclusive: false</code>: khoá cũ <em>không</em> bị xoá.</li>
<li><code>copy</code> ghi một tệp vào <code>/etc/sudoers.d/</code>, và <code>validate: /usr/sbin/visudo -cf %s</code> kiểm cú pháp trên bản tạm trước. Một tệp sudoers sai cú pháp có thể làm hỏng sudo trên cả máy.</li>
</ul>
<p>Tài khoản mới không có mật khẩu, nên muốn dùng sudo thì phải có dòng <code>NOPASSWD</code>. Đây là lựa chọn cho lab. Nó có nghĩa là ai lấy được khoá riêng thì có luôn quyền root. Ở công ty, hãy hỏi quy định trước khi chép dòng này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt tên tệp sudoers là <code>90-ops.conf</code>.</strong> Theo tài liệu sudoers, khi đọc cả thư mục, sudo <em>bỏ qua</em> tên tệp có dấu chấm hoặc kết thúc bằng <code>~</code>. Tệp có đó, <code>visudo</code> khen cú pháp đúng, playbook báo thành công, nhưng quyền không tồn tại. Đặt tên không có dấu chấm: <code>90-ops-admin</code>.</p></div>
<p>Còn task trong <code>pre_tasks</code> (việc làm trước) là <strong>chốt an toàn</strong>. <code>ansible.builtin.assert</code> (khẳng định) dừng playbook nếu điều kiện sai. Ở đây: không chạy bằng <code>root</code>, và tài khoản Ansible đang dùng cùng tài khoản quản trị đều phải nằm trong <code>ssh_allow_users</code>. Nó chạy trước khi bất cứ thứ gì bị đổi.</p>
<p><strong>Playbook không tự làm bước "thử".</strong> Chạy một mạch thì nó tạo <code>opsadmin</code> rồi đi thẳng tới tắt mật khẩu và root, không hề đăng nhập thử <code>opsadmin</code>. <code>wait_for_connection</code> ở đoạn SSH chỉ thử tài khoản Ansible đang dùng (<code>deploy</code>), và chạy <em>sau khi</em> đã siết. Trong bài, <code>opsadmin</code> chỉ được thử bằng <code>check-ssh.sh</code> ở cuối cùng. Trên máy thật, bạn tự chèn bước thử vào giữa:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">--tags users</span><span class="lz-d">Chỉ tạo người, đặt khoá, cấp sudo.</span></div>
<div class="lz-step"><span class="lz-k">Bạn thử</span><span class="lz-t">ssh opsadmin@… 'sudo -n true'</span><span class="lz-d">Vào được và sudo không hỏi mật khẩu. Hỏng thì dừng ở đây.</span></div>
<div class="lz-step"><span class="lz-k">Lượt 2</span><span class="lz-t">Chạy cả playbook</span><span class="lz-d">Lúc này mới bật tường lửa và siết SSH.</span></div>
</div>
<p><code>tags</code> là nhãn gắn vào task. <code>--tags users</code> chỉ chạy các task mang nhãn <code>users</code>, cộng task mang nhãn đặc biệt <code>always</code> (ở đây là chốt an toàn). Chạy thật <code>--list-tasks --tags users</code> trên máy soạn:</p>
<div class="out"># --list-tasks --tags users
Stop if this play would lock Ansible out	TAGS: [always]
Create the admin account	TAGS: [users]
Install the admin public key	TAGS: [users]
Let the admin account use sudo (lab choice, no password)	TAGS: [users]</div>
<p><code>sudo -n</code> nghĩa là "không được hỏi mật khẩu, cần hỏi thì báo lỗi luôn". Lệnh cụ thể ở mục "Chạy thử từng bước".</p>

<h3>Drop-in sshd: dòng đọc TRƯỚC thắng</h3>
<p><code>sshd</code> là chương trình trên máy chủ nhận kết nối SSH. <strong>Drop-in</strong> (tệp cấu hình cắm thêm) là tệp nhỏ đặt trong <code>/etc/ssh/sshd_config.d/</code>, được tệp chính nạp bằng <code>Include</code>. Trên Ubuntu, dòng <code>Include</code> nằm ngay <em>đầu</em> <code>sshd_config</code>. Có hai luật trong tài liệu OpenSSH:</p>
<ol>
<li>Với mỗi từ khoá, trừ khi tài liệu ghi khác, <strong>giá trị đọc được đầu tiên</strong> được dùng.</li>
<li>Các tệp khớp mẫu của <code>Include</code> được xử lý theo <strong>thứ tự từ điển</strong> của tên.</li>
</ol>
<p>Liên tưởng: xếp hàng xí chỗ. Ai ngồi vào ghế trước thì giữ ghế, người đến sau nói gì cũng không đổi.</p>
<p>cuongthai.com đã gặp đúng chuyện này: một drop-in tên <code>70-…</code> thua tệp <code>50-cloud-init</code>. Tệp đã ghi, nội dung đúng, nhưng không có hiệu lực. Thí nghiệm sau chạy <code>sshd -T</code> thật trên máy soạn, với một tệp chính tạm có <code>Include</code> ở đầu (<code>-T</code>: kiểm cấu hình rồi in giá trị hiệu lực):</p>
<div class="out"># A: our file is 70-
files: 50-cloud-init.conf  70-hardening.conf
PasswordAuthentication yes

# B: our file is 01-
files: 01-hardening.conf  50-cloud-init.conf
PasswordAuthentication no

# C: names are compared as TEXT, not as numbers
files: 100-hardening.conf  50-cloud-init.conf
PasswordAuthentication no</div>
<p>Ca A là sự cố trên. Ca B đổi tên thành <code>01-</code> là thắng. Ca C cho thấy thứ tự từ điển <em>so chữ, không so số</em>: <code>100-</code> đứng trước <code>50-</code> vì ký tự <code>1</code> đứng trước <code>5</code>. Hãy luôn dùng đúng hai chữ số.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đọc 1</span><span class="lz-v"><code>01-labflow-hardening.conf</code> — của ta, giữ chỗ trước</span></div>
<div class="lz-layer"><span class="lz-k">Đọc 2</span><span class="lz-v"><code>50-cloud-init.conf</code> (nếu máy có) — dòng trùng từ khoá bị bỏ qua</span></div>
<div class="lz-layer"><span class="lz-k">Đọc 3</span><span class="lz-v">phần còn lại của <code>sshd_config</code>, nằm sau dòng <code>Include</code></span></div>
</div>
<p>Mỗi công cụ có luật riêng. Đừng mang luật của cái này sang cái kia:</p>
<table><thead><tr><th>Công cụ</th><th>Trùng khai báo thì ai thắng</th><th>Ngoại lệ đáng nhớ</th></tr></thead><tbody>
<tr><td><code>sshd_config</code></td><td>giá trị đọc <em>đầu tiên</em></td><td><code>AllowUsers</code> cộng dồn; khối <code>Match</code> ghi đè theo điều kiện</td></tr>
<tr><td><code>sudoers</code></td><td>mục khớp <em>cuối cùng</em></td><td>tên tệp có dấu chấm bị bỏ qua</td></tr>
<tr><td><code>apt.conf.d</code></td><td>tệp đọc sau gán lại giá trị đơn</td><td>danh sách không bị thay bằng một lần gán</td></tr>
<tr><td>Biến Ansible</td><td>theo bảng ưu tiên (bài 7.4)</td><td><code>-e</code> thắng tất cả</td></tr>
</tbody></table>
<p>Nội dung drop-in của ta, <code>templates/01-hardening.conf.j2</code>:</p>
<pre><code class="language-text"># Do Ansible quản lý - đừng sửa tay
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
X11Forwarding no
MaxAuthTries 3
AllowUsers {{ ssh_allow_users | join(' ') }}</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">PubkeyAuthentication yes</span><span class="v">Cho đăng nhập bằng khoá công khai.</span></div>
<div class="kv"><span class="k">PasswordAuthentication no</span><span class="v">Tắt đăng nhập bằng mật khẩu.</span></div>
<div class="kv"><span class="k">KbdInteractiveAuthentication no</span><span class="v">Tắt kiểu "hỏi đáp qua bàn phím"; mặc định là <code>yes</code> và có thể vẫn hỏi mật khẩu.</span></div>
<div class="kv"><span class="k">PermitRootLogin no</span><span class="v">Cấm đăng nhập thẳng bằng root.</span></div>
<div class="kv"><span class="k">X11Forwarding no</span><span class="v">Máy chủ không cần chuyển cửa sổ đồ hoạ.</span></div>
<div class="kv"><span class="k">MaxAuthTries 3</span><span class="v">Mỗi kết nối chỉ được thử vài lần. Máy bạn nạp nhiều khoá trong ssh-agent thì có thể bị từ chối sớm; khi đó dùng <code>-o IdentitiesOnly=yes</code>.</span></div>
<div class="kv"><span class="k">AllowUsers</span><span class="v">Chỉ những tài khoản liệt kê mới được vào.</span></div>
</div>
<p>Hai chỗ mà "đặt tên 01-" vẫn không đủ. Thứ nhất, <code>AllowUsers</code> <em>cộng dồn</em>: tệp đến sau vẫn thêm được người vào danh sách (chạy thật):</p>
<div class="out">01-hardening.conf: AllowUsers deploy opsadmin
90-old.conf:       AllowUsers tester
$ sshd -T
AllowUsers deploy
AllowUsers opsadmin
AllowUsers tester</div>
<p>Thứ hai, khối <code>Match</code> (áp dụng có điều kiện) ghi đè phần chung cho người khớp điều kiện, dù nó nằm ở tệp <code>60-</code>. Chạy thật:</p>
<div class="out">$ sshd -T
PasswordAuthentication no

$ sshd -T -C user=deploy,host=localhost,addr=127.0.0.1
PasswordAuthentication yes</div>
<p><code>sshd -T</code> trơn báo <code>no</code>, nhưng riêng người dùng <code>deploy</code> vẫn đăng nhập bằng mật khẩu được. Muốn biết sự thật cho một người, thêm <code>-C user=…,host=…,addr=…</code> (mô tả kết nối giả định). Vì thế playbook gọi <code>sshd -T -C</code>. Máy soạn in tên từ khoá có chữ hoa; bản OpenSSH trên máy bạn có thể in chữ thường, nên khi so phải bỏ qua hoa thường (<code>grep -i</code>, hoặc bộ lọc <code>lower</code> trong playbook).</p>

<p>Assert của playbook bắt được tên thừa trong <code>AllowUsers</code>. Với <code>Match</code>, nó chỉ thấy những khối áp vào đúng kết nối đem hỏi; mục sau nói rõ phạm vi.</p>

<h3>Bốn mức bằng chứng: đã ghi, đúng cú pháp, có hiệu lực, vào được</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đã ghi</div><div class="lz-nsub">Task báo <code>changed</code>. Chỉ chứng minh tệp có nội dung đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đúng cú pháp</div><div class="lz-nsub"><code>sshd -t</code> trên bản tạm (<code>validate</code>) và trên toàn bộ cấu hình (handler).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có hiệu lực trên giấy</div><div class="lz-nsub"><code>sshd -T -C</code>: với kết nối được mô tả, các tệp trên đĩa tính ra đúng những giá trị bạn đem so.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có hiệu lực thật</div><div class="lz-nsub">Tiến trình đang chạy đã nạp lại, và một kết nối <em>mới</em> cư xử đúng.</div></div></div>
</div>
<p><strong>Mức 2.</strong> <code>validate</code> của <code>template</code> chạy lệnh kiểm trên bản tạm (đường dẫn thế vào <code>%s</code>), sai thì tệp thật không bị thay. Gõ sai một chữ cái (chạy thật):</p>
<div class="out">$ sshd -t -f ./typo.conf
./typo.conf: line 2: Bad configuration option: PermitRootLogn
./typo.conf: terminating, 1 bad configuration options
exit code: 255</div>
<p>Nhưng <code>validate</code> chỉ đọc <em>một mình</em> bản tạm, không thấy các tệp khác. Vì vậy cần thêm một lần <code>sshd -t</code> trên toàn bộ cấu hình, trước khi nạp lại. Đó là việc của khối <code>handlers</code>.</p>
<p><strong><code>listen</code></strong> (lắng nghe) đặt cho handler một "tên kênh". Task chỉ <code>notify: reload ssh</code> <em>một lần</em>, và mọi handler đang nghe kênh <code>reload ssh</code> đều chạy. Chúng chạy theo <em>thứ tự khai báo trong khối <code>handlers</code></em>, nên phép kiểm viết trên, lệnh nạp lại viết dưới. Kiểm hỏng thì máy đó dừng, không tới lượt nạp lại. Liên tưởng: một hồi chuông, hai người cùng nghe, đứng sẵn theo hàng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task</span><span class="lz-t">notify: reload ssh</span><span class="lz-d">Chỉ gọi khi drop-in thật sự đổi.</span></div>
<div class="lz-step"><span class="lz-k">Handler 1</span><span class="lz-t">sshd -t</span><span class="lz-d">Kiểm toàn bộ cấu hình.</span></div>
<div class="lz-step"><span class="lz-k">Handler 2</span><span class="lz-t">Nạp lại ssh</span><span class="lz-d">Chỉ tới đây khi handler 1 đạt.</span></div>
</div>
<p><strong>Mức 3 chưa phải mức 4.</strong> <code>sshd -T</code> đọc tệp trên đĩa. Tiến trình đang chạy thì giữ cấu hình cũ cho tới khi được nạp lại. Thí nghiệm thật: một <code>sshd</code> chạy tạm ở <code>127.0.0.1:20300</code>, hỏi nó còn nhận cách đăng nhập nào (script đổi tên người dùng thật thành <code>demo</code>):</p>
<div class="out"># 1. only 50-cloud-init.conf
demo@127.0.0.1: Permission denied (publickey,password).

# 2. wrote 01-hardening.conf, no reload yet
sshd -T says:   PasswordAuthentication no
server answers: demo@127.0.0.1: Permission denied (publickey,password).

# 3. after reload (SIGHUP)
server answers: demo@127.0.0.1: Permission denied (publickey).</div>
<p>Ở bước 2, <code>sshd -T</code> đã nói <code>no</code> mà máy chủ vẫn chào <code>password</code>. Đó là lý do playbook có <code>meta: flush_handlers</code> (chạy ngay các handler đang chờ, không đợi hết play) trước khi kiểm.</p>
<p><strong><code>check_mode: false</code></strong> ở task "Read the effective SSH settings" nghĩa là: task này chạy thật <em>kể cả khi</em> bạn gõ <code>--check</code> (chạy thử, không đổi gì). Bình thường <code>--check</code> bỏ qua task <code>command</code>, khi đó assert phía sau không có gì để đọc. Chỉ được đặt như vậy cho lệnh <em>chỉ đọc</em> như <code>sshd -T</code>. Thí nghiệm thật bằng <code>ansible-core</code> trên máy soạn, chạy với <code>--check</code> (hai handler thay bằng <code>debug</code> cùng tên, cùng <code>listen</code>):</p>
<div class="out"># listen and check_mode: false, with --check
TASK [notify once] changed
TASK [read only] skipping
TASK [read only with check_mode false] ok
RUNNING HANDLER [Check the whole SSH configuration] ok
RUNNING HANDLER [Reload the SSH service] ok</div>
<p>Task đọc thường bị <code>skipping</code>, task có <code>check_mode: false</code> thì chạy. Hai handler cùng chạy sau một lần <code>notify</code>, đúng thứ tự khai báo.</p>
<p><strong>Assert bắt được gì, bỏ sót gì.</strong> Task "Prove the settings are in force" so đúng bốn thứ: <code>passwordauthentication</code>, <code>kbdinteractiveauthentication</code>, <code>permitrootlogin</code>, và tập tên trong các dòng <code>allowusers</code> phải trùng <code>ssh_allow_users</code>. Nó chỉ hỏi cho <em>một</em> kết nối: người dùng <code>ansible_user</code>, từ <code>127.0.0.1</code>. (<code>symmetric_difference</code> là phần chỉ có ở một trong hai danh sách; rỗng nghĩa là không thừa, không thiếu.) Chạy thật chính assert đó với output <code>sshd -T -C</code> của cấu hình tạm:</p>
<div class="out"># assert "Prove the settings are in force" (normal run and --check)
only our drop-in                         run: passes  --check: passes
extra file: AllowUsers tester            run: FAILS   --check: FAILS
00- file: PasswordAuthentication yes     run: FAILS   --check: FAILS
Match User deploy: password yes          run: FAILS   --check: FAILS
Match User tester: password yes          run: passes  --check: passes
Match Address 10.0.0.0/8: password yes   run: passes  --check: passes

# assert "Stop if this play would lock Ansible out"
ansible_user=deploy                      passes
ansible_user=root, root added to list    FAILS</div>
<p>Hai dòng <code>Match</code> cho người khác và địa chỉ khác vẫn <em>passes</em> dù mật khẩu đã mở lại cho họ. Từ khoá khác (<code>MaxAuthTries</code>, <code>X11Forwarding</code>…) cũng không được so. Muốn phủ rộng hơn, bạn phải hỏi thêm <code>sshd -T -C</code> cho từng người, từng địa chỉ cần quan tâm, và đọc mọi khối <code>Match</code> trên máy.</p>
<p>Assert này <em>không</em> có <code>when: not ansible_check_mode</code>, nên <code>--check</code> định kỳ vẫn đỏ khi một trong bốn thứ trên bị ghi đè. Đổi lại: máy mới tinh chạy <code>--check</code> sẽ báo đỏ, vì drop-in chưa được ghi.</p>
<p>Hai task cuối của đoạn SSH: <code>meta: reset_connection</code> ngắt kết nối SSH đang giữ sẵn, rồi <code>wait_for_connection</code> bắt Ansible nối lại. Nối được nghĩa là tài khoản <code>deploy</code> vẫn vào được <em>sau</em> khi siết. Nó không nói gì về <code>opsadmin</code>.</p>
<p>Trên Ubuntu dịch vụ tên là <code>ssh</code> (không phải <code>sshd</code>). Bản Ubuntu mới còn dùng <code>ssh.socket</code> để khởi động sshd khi có kết nối đầu tiên; nếu sau này bạn <em>đổi cổng</em> SSH, phải đọc tài liệu về socket trước. Bài này giữ cổng 22.</p>
<p>Kiểm từ <em>bên ngoài</em> là bằng chứng mạnh nhất. Lưu thành <code>check-ssh.sh</code> rồi <code>chmod +x check-ssh.sh</code> (tệp đã qua shellcheck). Mẹo của nó: <code>PreferredAuthentications=none</code> là không chìa thứ gì ra, để máy chủ phải kể những cách nó còn nhận.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# check-ssh.sh HOST USER KEY [PORT] - kiểm máy chủ từ BÊN NGOÀI
set -u
host=$1 user=$2 key=$3 port=&#36;{4:-22}
opts=(-F /dev/null -p "$port" -o BatchMode=yes -o ConnectTimeout=5
  -o StrictHostKeyChecking=accept-new
  -o "UserKnownHostsFile=&#36;{KNOWN_HOSTS:-$HOME/.ssh/known_hosts}")
fail=0

if ssh "&#36;{opts[@]}" -o IdentitiesOnly=yes -i "$key" "$user@$host" true 2&gt;/dev/null; then
  echo "PASS  key login works"
else
  echo "FAIL  key login does not work"
  fail=1
fi

# Không chìa gì ra: máy chủ trả lời bằng các cách nó còn nhận
reply=$(ssh "&#36;{opts[@]}" -o PubkeyAuthentication=no &#92;
  -o PreferredAuthentications=none "$user@$host" true 2&gt;&amp;1)
methods=$(printf '%s&#92;n' "$reply" | sed -n 's/.*Permission denied (&#92;(.*&#92;)).*/&#92;1/p')

case "$methods" in
  "") echo "FAIL  no answer from the server, nothing proven"; fail=1 ;;
  publickey) echo "PASS  server offers: $methods" ;;
  *) echo "FAIL  server offers: $methods"; fail=1 ;;
esac
exit "$fail"</code></pre>
<div class="out">$ shellcheck check-ssh.sh
(no findings)
exit code: 0</div>
<p>Chạy thật với máy chủ tạm ở trên, trước và sau khi siết:</p>
<div class="out"># before hardening
PASS  key login works
FAIL  server offers: publickey,password
exit code: 1

# after hardening and reload
PASS  key login works
PASS  server offers: publickey
exit code: 0</div>
<p>Chú ý nhánh <code>""</code>: không nhận được câu trả lời thì script báo FAIL, không báo đạt. Một phép kiểm mà "máy chủ chết" cũng xanh là phép kiểm vô dụng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>sshd -T</code> báo đúng nên đóng luôn cửa sổ SSH.</strong> Nó chỉ nói về tệp trên đĩa. Trước khi đóng phiên đang mở, hãy mở <em>cửa sổ thứ hai</em> và đăng nhập mới. Phiên cũ còn sống là sợi dây an toàn để sửa nếu phiên mới bị từ chối.</p></div>

<h3>Tường lửa ufw: chừa cửa SSH rồi mới khoá nhà</h3>
<p><strong>ufw</strong> (Uncomplicated Firewall) là lớp lệnh đơn giản để quản tường lửa trên Ubuntu; mặc định nó đang tắt. Module <code>community.general.ufw</code> có ba kiểu việc: thêm luật (<code>rule</code>, <code>port</code>, <code>proto</code>), đặt mặc định (<code>default</code>, <code>direction</code>), và bật tắt (<code>state</code>). Theo tài liệu, <code>state: enabled</code> nạp lại tường lửa và bật cả khi khởi động máy.</p>
<p>Nếu đảo thứ tự, đặt mặc định chặn và bật trước khi cho phép SSH, thì sao? Mô phỏng đọc chính <code>site.yml</code> và hỏi sau mỗi task: một kết nối SSH <em>mới</em> của <code>deploy</code> còn vào được không?</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
--- run 1 ---
changed  Create the admin account                                   deploy: ok
changed  Install the admin public key                               deploy: ok
changed  Let the admin account use sudo (lab choice, no password)   deploy: ok
changed  Deny all other incoming traffic                            deploy: ok
changed  Turn the firewall on                                       deploy: BLOCKED by ufw
changed  Allow SSH before anything gets blocked                     deploy: ok
changed  Allow the public web ports                                 deploy: ok
ok       Allow outgoing traffic                                     deploy: ok
changed  Write the SSH drop-in                                      deploy: ok
handler  reload ssh
changed  Turn on the daily apt jobs                                 deploy: ok
changed  Set the reboot policy in our own file                      deploy: ok
changed=10  ufw allows: 22, 80, 443  opsadmin: ok</div>
<p>Ở dòng BLOCKED, cửa đã đóng. Playbook chạy trơn thì task kế tiếp mở lại. Nhưng nếu mạng đứt hoặc một task lỗi đúng lúc đó, máy nằm lại ở trạng thái khoá. Thứ tự đúng không bao giờ đi qua trạng thái ấy.</p>
<p>ufw còn có <code>rule: limit</code>: theo trang man, một địa chỉ IP mở từ 6 kết nối trở lên trong 30 giây sẽ bị từ chối. Hữu ích chống dò mật khẩu, nhưng có thể chặn chính bạn hoặc job CI mở nhiều kết nối liên tiếp. Bài dùng <code>allow</code> vì mật khẩu đã tắt.</p>
<p><strong>Bỏ một cổng khỏi danh sách không đóng cổng đó.</strong> Module chỉ làm việc bạn liệt kê; luật cũ vẫn nằm trên máy. Mô phỏng: chạy một lần, xoá 443 khỏi <code>public_tcp_ports</code>, chạy lại:</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
…
(removed 443 from the list: public_tcp_ports = 80)
--- run 2 ---
changed=0  ufw allows: 22, 80, 443  opsadmin: ok</div>
<p><code>changed=0</code> mà cổng 443 vẫn mở. Tài liệu module cũng cảnh báo điều này: muốn đóng thì viết thêm task có <code>delete: true</code> (đoạn dưới không chạy trong bài, cần máy có ufw):</p>
<pre><code class="language-yaml">- name: Close a port we no longer publish
  community.general.ufw:
    rule: allow
    port: "443"
    proto: tcp
    delete: true</code></pre>
<div class="callout danger"><p><strong>Cổng Docker publish đi vòng qua ufw.</strong> Tài liệu Docker nói lưu lượng tới container bị chuyển hướng trước khi đi qua các luật ufw. <code>ports: "5432:5432"</code> trong Compose có thể phơi PostgreSQL ra Internet dù <code>ufw status</code> trông rất kín. Đọc <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Công bố cổng và bẫy tường lửa</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy 12.3 — Chỉ mở đúng cổng</a>. Cách chắc nhất: chỉ publish vào <code>127.0.0.1</code>, hoặc không publish.</p></div>

<h3>unattended-upgrades: để máy tự cài bản vá bảo mật</h3>
<p><strong>unattended-upgrades</strong> (nâng cấp không cần người ngồi canh) là gói tự cài bản cập nhật. Liên tưởng: dịch vụ đến thay lõi lọc nước định kỳ. Bạn không phải nhớ, nhưng phải biết họ thay gì và khi nào cắt nước.</p>
<p>Đừng hiểu nhầm là máy mới chưa tự vá gì. Theo trang automatic-updates của Ubuntu, gói này được cài sẵn và việc tự cài bản vá bảo mật đã bật ngay sau khi cài hệ điều hành (ảnh của nhà cung cấp có thể khác, hãy kiểm bằng <code>apt-config dump APT::Periodic</code>). Playbook ở đây <em>ghi rõ và giữ</em> trạng thái đó trong code, cộng thêm chính sách khởi động lại của bạn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">apt-daily.timer</span><span class="lz-t">Tải danh mục gói</span><span class="lz-d">Timer là đồng hồ hẹn giờ của systemd.</span></div>
<div class="lz-step"><span class="lz-k">apt-daily-upgrade.timer</span><span class="lz-t">Cài bản vá</span><span class="lz-d">Chạy unattended-upgrade theo cấu hình.</span></div>
<div class="lz-step"><span class="lz-k">/var/log/unattended-upgrades/</span><span class="lz-t">Ghi log</span><span class="lz-d">Nơi xem đã cài gì.</span></div>
<div class="lz-step"><span class="lz-k">Khởi động lại?</span><span class="lz-t">Theo chính sách của bạn</span><span class="lz-d">Mặc định là không tự khởi động lại.</span></div>
</div>
<p>Có hai tệp trong <code>/etc/apt/apt.conf.d/</code>:</p>
<ul>
<li><code>20auto-upgrades</code>: bật và đặt nhịp. Giá trị là số ngày; <code>"1"</code> là hằng ngày, <code>"0"</code> là tắt. Playbook ghi thẳng nội dung này.</li>
<li><code>50unattended-upgrades</code>: hành vi mặc định do gói cài. Đừng sửa tệp này. Ta viết tệp riêng <code>52unattended-upgrades-local</code>, được đọc sau, nên giá trị đơn trong đó thắng.</li>
</ul>
<pre><code class="language-text">// Do Ansible quản lý. Được đọc sau 50unattended-upgrades.
Unattended-Upgrade::Automatic-Reboot "{{ auto_reboot | string | lower }}";</code></pre>
<p>Để ý: ở apt, tệp số <em>lớn</em> hơn đè lên; ở sshd, tệp số <em>nhỏ</em> hơn thắng. Cùng một thư mục <code>/etc</code>, hai luật ngược nhau.</p>
<p>Theo tài liệu Ubuntu, cấu hình mặc định lấy bản vá từ kênh <code>-security</code> (cùng kênh phát hành gốc và kênh ESM, bảo trì mở rộng), còn <code>-updates</code> để dạng chú thích. Nghĩa là nó <em>không</em> nâng mọi thứ lên mới nhất. Muốn giữ một gói đứng yên, có <code>Unattended-Upgrade::Package-Blacklist</code>.</p>
<p>Vá kernel xong thường phải khởi động lại mới có tác dụng; dấu hiệu là tệp <code>/var/run/reboot-required</code>. Ta đặt <code>auto_reboot: false</code>: máy một mình chạy PostgreSQL mà tự khởi động lại giữa giờ dùng là một sự cố tự tạo. Đổi lại, bạn phải tự theo dõi tệp đó và chọn giờ. Đặt <code>true</code> thì nên đặt thêm <code>Unattended-Upgrade::Automatic-Reboot-Time</code>.</p>
<p>Gói Docker từ kho riêng không nằm trong các kênh mặc định đó. Đừng tưởng "đã bật tự vá" là mọi phần mềm trên máy đều được vá, và ảnh container thì apt của máy chủ không chạm tới.</p>

<h3>Chạy thử từng bước</h3>
<p><strong>Bước 1 — không cần máy ảo.</strong> Lưu mô phỏng thành <code>harden-sim.mjs</code>, gõ <code>npm install js-yaml@4</code> rồi <code>node harden-sim.mjs</code>. Nó giữ đúng: thứ tự task, so rồi mới đổi, handler chạy khi được gọi, luật chặn của ufw và <code>AllowUsers</code>. Nó bỏ qua: SSH thật, apt, systemd, sudoers, <code>sshd -T</code>, assert ở giữa play, và điều kiện cấm <code>root</code> của chốt an toàn.</p>
<pre><code class="language-javascript">// harden-sim.mjs - chạy: node harden-sim.mjs [--firewall-first] [--forget-deploy] [--drop-443]
import fs from 'node:fs';
import yaml from 'js-yaml';

const play = yaml.load(fs.readFileSync(new URL('site.yml', import.meta.url), 'utf8'))[0];
const vars = yaml.load(fs.readFileSync(new URL('group_vars/web.yml', import.meta.url), 'utf8'));
vars.ansible_user = 'deploy';
const flag = (f) =&gt; process.argv.includes(f);

// Máy chủ giả: Ubuntu mới, tường lửa tắt, còn đăng nhập mật khẩu
const host = {
  users: { deploy: { key: true } },
  ufw: { on: false, incoming: 'allow', allow: [] },
  files: {},
  running: { password: true, allowUsers: null },
};
const fill = (v, item) =&gt; String(v).replace(/&#92;{&#92;{&#92;s*(&#92;w+)&#92;s*&#92;}&#92;}/g, (_, k) =&gt; (k === 'item' ? item : vars[k]));

// Một kết nối MỚI của người này có vào được không?
function canLogin(user) {
  const { ufw, running, users } = host;
  if (ufw.on &amp;&amp; ufw.incoming === 'deny' &amp;&amp; !ufw.allow.includes('22')) return 'BLOCKED by ufw';
  if (running.allowUsers &amp;&amp; !running.allowUsers.includes(user)) return 'REFUSED by AllowUsers';
  if (!users[user]?.key) return running.password ? 'password only' : 'REFUSED, no key';
  return 'ok';
}

const set = (obj, key, value) =&gt; {
  if (JSON.stringify(obj[key]) === JSON.stringify(value)) return false;
  obj[key] = value;
  return true;
};

// Mỗi loại task một module giả: so trước, khác mới đổi
function apply(task, item, notified) {
  if (task['ansible.builtin.user']) {
    const name = fill(task['ansible.builtin.user'].name);
    return host.users[name] ? false : set(host.users, name, { key: false });
  }
  if (task['ansible.posix.authorized_key']) {
    return set(host.users[fill(task['ansible.posix.authorized_key'].user)], 'key', true);
  }
  const fw = task['community.general.ufw'];
  if (fw) {
    if (fw.state === 'enabled') return set(host.ufw, 'on', true);
    if (fw.default) return fw.direction === 'incoming' ? set(host.ufw, 'incoming', fw.default) : false;
    const port = fill(fw.port, item);
    if (host.ufw.allow.includes(port)) return false;
    host.ufw.allow.push(port);
    return true;
  }
  const file = task['ansible.builtin.template'] ?? task['ansible.builtin.copy'];
  if (file) {
    const body = file.content ?? fs.readFileSync(new URL(file.src, import.meta.url), 'utf8')
      .replace(/&#92;{&#92;{&#92;s*(&#92;w+)[^}]*&#92;}&#92;}/g, (_, k) =&gt; String(vars[k]));
    const changed = set(host.files, file.dest, body);
    if (changed &amp;&amp; task.notify) notified.add(task.notify);
    return changed;
  }
  return false; // apt, systemd, command, assert: không mô phỏng
}

function reloadSsh() {
  host.running = { password: false, allowUsers: [...vars.ssh_allow_users] };
}

function run(label) {
  console.log(&#96;--- &#36;{label} ---&#96;);
  const [guard] = play.pre_tasks;
  const missing = [vars.ansible_user, vars.admin_user].filter((u) =&gt; !vars.ssh_allow_users.includes(u));
  if (missing.length) {
    console.log(&#96;FAILED  &#36;{guard.name}: not in ssh_allow_users: &#36;{missing.join(', ')}&#96;);
    return;
  }
  let tasks = [...play.tasks];
  if (flag('--firewall-first')) {
    const early = tasks.filter((t) =&gt; /Deny all other|Turn the firewall on/.test(t.name));
    tasks = tasks.filter((t) =&gt; !early.includes(t));
    tasks.splice(tasks.findIndex((t) =&gt; /Allow SSH/.test(t.name)), 0, ...early);
  }
  const notified = new Set();
  let changed = 0;
  for (const task of tasks) {
    if (task['ansible.builtin.meta'] === 'flush_handlers') {
      if (notified.size) { reloadSsh(); notified.clear(); console.log('handler  reload ssh'); }
      continue;
    }
    if (task['ansible.builtin.meta'] || /apt|systemd|command|assert|wait_for/.test(Object.keys(task).join(' '))) continue;
    const items = Array.isArray(task.loop) ? task.loop : task.loop ? vars[task.loop.match(/&#92;w+/)[0]] : [null];
    const did = items.map((i) =&gt; apply(task, i, notified)).some(Boolean);
    if (did) changed += 1;
    console.log(&#96;&#36;{did ? 'changed' : 'ok     '}  &#36;{task.name.padEnd(58)} deploy: &#36;{canLogin('deploy')}&#96;);
  }
  console.log(&#96;changed=&#36;{changed}  ufw allows: &#36;{host.ufw.allow.join(', ')}  opsadmin: &#36;{canLogin(vars.admin_user)}&#96;);
}

console.log('MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers');
if (flag('--forget-deploy')) vars.ssh_allow_users = vars.ssh_allow_users.filter((u) =&gt; u !== 'deploy');
run('run 1');
if (!flag('--firewall-first') &amp;&amp; !flag('--forget-deploy')) {
  if (flag('--drop-443')) {
    vars.public_tcp_ports = vars.public_tcp_ports.filter((p) =&gt; p !== 443);
    console.log(&#96;(removed 443 from the list: public_tcp_ports = &#36;{vars.public_tcp_ports.join(', ')})&#96;);
  }
  run('run 2');
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
--- run 1 ---
changed  Create the admin account                                   deploy: ok
changed  Install the admin public key                               deploy: ok
changed  Let the admin account use sudo (lab choice, no password)   deploy: ok
changed  Allow SSH before anything gets blocked                     deploy: ok
changed  Allow the public web ports                                 deploy: ok
changed  Deny all other incoming traffic                            deploy: ok
ok       Allow outgoing traffic                                     deploy: ok
changed  Turn the firewall on                                       deploy: ok
changed  Write the SSH drop-in                                      deploy: ok
handler  reload ssh
changed  Turn on the daily apt jobs                                 deploy: ok
changed  Set the reboot policy in our own file                      deploy: ok
changed=10  ufw allows: 22, 80, 443  opsadmin: ok
--- run 2 ---
ok       Create the admin account                                   deploy: ok
ok       Install the admin public key                               deploy: ok
ok       Let the admin account use sudo (lab choice, no password)   deploy: ok
ok       Allow SSH before anything gets blocked                     deploy: ok
ok       Allow the public web ports                                 deploy: ok
ok       Deny all other incoming traffic                            deploy: ok
ok       Allow outgoing traffic                                     deploy: ok
ok       Turn the firewall on                                       deploy: ok
ok       Write the SSH drop-in                                      deploy: ok
ok       Turn on the daily apt jobs                                 deploy: ok
ok       Set the reboot policy in our own file                      deploy: ok
changed=0  ufw allows: 22, 80, 443  opsadmin: ok</div>
<p>Lượt hai <code>changed=0</code> là dấu hiệu idempotent. Số <code>changed</code> của Ansible thật sẽ khác vì mô phỏng bỏ vài task. Giờ thử bỏ <code>deploy</code> khỏi danh sách (<code>node harden-sim.mjs --forget-deploy</code>):</p>
<div class="out">MÔ PHỎNG (không phải Ansible thật) — quy tắc theo docs.ansible.com: user, ufw, handlers
--- run 1 ---
FAILED  Stop if this play would lock Ansible out: not in ssh_allow_users: deploy</div>
<p>Chốt an toàn dừng trước khi bất cứ thứ gì bị đổi.</p>
<p><strong>Bước 2 — trên máy ảo.</strong> Chụp snapshot trước (bài 0.1), để hỏng thì quay lại.</p>
<pre><code class="language-bash">cd ~/iac-lab/ansible75
ansible-galaxy collection install community.general ansible.posix
ansible-playbook -i inventory.yml site.yml --syntax-check
<span class="tok-comment"># lượt 1: chỉ tạo opsadmin, khoá, sudo</span>
ansible-playbook -i inventory.yml site.yml --tags users
<span class="tok-comment"># thử: phải in OK, không thì DỪNG</span>
ssh -i ~/.ssh/iac_lab -o IdentitiesOnly=yes opsadmin@VM_IP 'sudo -n true' &amp;&amp; echo OK
<span class="tok-comment"># lượt 2: tường lửa, SSH, tự vá</span>
ansible-playbook -i inventory.yml site.yml
ansible-playbook -i inventory.yml site.yml          <span class="tok-comment"># lần hai</span>
./check-ssh.sh VM_IP deploy ~/.ssh/iac_lab
./check-ssh.sh VM_IP opsadmin ~/.ssh/iac_lab</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có ufw hay máy ảo Ubuntu) — trên máy bạn, cần thấy:</strong> lệnh thử <code>opsadmin</code> in <code>OK</code>; các lượt playbook kết thúc không có <code>failed</code> hay <code>unreachable</code>; lượt cuối không đổi gì; cả hai lượt <code>check-ssh.sh</code> in hai dòng PASS. Đạt khi PLAY RECAP cuối có <code>changed=0</code>.</p></div>
<p><strong>Bước 3 — soi trên chính máy chủ.</strong></p>
<pre><code class="language-bash">ssh -i ~/.ssh/iac_lab deploy@VM_IP
ls /etc/ssh/sshd_config.d/
sudo sshd -T | grep -iE '^(passwordauthentication|permitrootlogin|allowusers) '
sudo ufw status verbose
apt-config dump APT::Periodic
systemctl list-timers 'apt-daily*'
sudo unattended-upgrade -v --dry-run</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy ảo Ubuntu) — trên máy bạn, cần thấy:</strong> có tệp <code>01-labflow-hardening.conf</code>; mật khẩu và root đều <code>no</code>; ufw đang hoạt động, mặc định chặn chiều vào, cho phép 22, 80, 443; hai khoá <code>APT::Periodic</code> bằng 1; hai timer có lịch; lệnh <code>--dry-run</code> chỉ diễn tập, không cài. Đạt khi cả năm điều khớp.</p></div>
<p>Đừng trông vào <code>--check</code> trên máy mới tinh: các task sau cần thứ mà task trước (chưa thật sự chạy) tạo ra, nên có thể báo lỗi giả (bài 7.2), và assert SSH sẽ đỏ vì drop-in chưa có.</p>

<h3>Lỡ khoá mình ngoài cửa thì sao</h3>
<ol>
<li>Còn phiên SSH cũ: giữ nguyên, sửa tệp, <code>sudo sshd -t</code>, nạp lại, thử phiên mới.</li>
<li>Mất hết phiên: dùng console của nhà cung cấp VPS hoặc console máy ảo (đường vào không qua SSH). Hãy tìm nút đó <em>trước</em> khi cần.</li>
<li>Máy lab: quay lại snapshot.</li>
<li>Sửa xong thì sửa luôn <em>playbook</em>. Sửa tay trên máy mà không sửa code thì lần chạy sau ghi đè lại lỗi cũ.</li>
</ol>

<h3>Góc kẻ xấu: cửa SSH bị gõ liên tục</h3>
<p>Máy có IP công khai thường nhanh chóng thấy trong log những lần đăng nhập thử với tên <code>root</code>, <code>admin</code>, <code>test</code> từ các chương trình quét tự động. Cách đọc log đó học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-3-auth-log">Log 8.3 — auth.log</a>. Tắt mật khẩu làm việc dò mật khẩu qua SSH hết tác dụng; thứ kẻ xấu cần lúc này là <em>khoá riêng</em> của bạn, nên khoá phải có passphrase và không bao giờ vào Git.</p>
<p>Siết cấu hình không cứu được khi chính phần mềm bị cài độc. Tháng 3/2024, một cửa hậu được phát hiện trong bản phát hành của thư viện xz/liblzma, nhắm vào sshd (CVE-2024-3094); manh mối ban đầu là đăng nhập SSH tốn CPU bất thường. Bài học: tự cập nhật là cần nhưng không đủ; còn phải theo dõi thông báo bảo mật, biết máy mình đang chạy bản nào, và chú ý cả những dấu hiệu "chậm lạ". Phần chống dò bằng fail2ban đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Linux &amp; Bash 14.4</a>.</p>

<h3>Với cuongthai.com: làm tay đã từng trượt ở đâu</h3>
<div class="note-ct"><p>cuongthai.com là một VPS chạy Docker Compose, deploy bằng script. Thiết lập SSH là loại việc làm một lần rồi quên, và chính loại đó đã trượt: drop-in <code>70-…</code> không có hiệu lực. Playbook chặn được hai thứ: tên tệp đúng nằm trong code; và bước <code>sshd -T -C</code> + assert làm lượt chạy <em>đỏ</em> nếu mật khẩu, keyboard-interactive, root hoặc danh sách <code>AllowUsers</code> hiệu lực khác ý bạn, <em>xét cho riêng <code>ansible_user</code> nối từ 127.0.0.1</em>. Nó <em>không</em> bắt được: khối <code>Match</code> cho người dùng hay địa chỉ khác, từ khoá không được so, người sửa tay sau đó mà không ai chạy lại playbook, cổng Docker đi vòng qua ufw, hay khoá riêng bị lộ.</p><p>Một máy thì một tệp ghi chú cẩn thận cộng <code>check-ssh.sh</code> vẫn dùng được. Playbook đáng viết khi bạn cần dựng lại máy (đổi nhà cung cấp, diễn tập thảm hoạ ở chương 12), có từ hai máy, hoặc có người thứ hai cùng quản.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Siết máy nằm trong một role dùng chung (bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1</a>), có phiên bản, đổi qua pull request và có người review.</li>
<li>Chạy trên máy thử trước, rồi production theo từng đợt nhỏ (<code>serial</code>), để một lỗi không khoá cả đội máy cùng lúc.</li>
<li>Khoá SSH theo từng người; người nghỉ việc thì gỡ bằng <code>state: absent</code>, không chỉ xoá dòng trong danh sách.</li>
<li>Thường có thêm tường lửa của nhà cung cấp cloud ở ngoài máy, và SSH chỉ mở qua VPN hoặc máy trung chuyển.</li>
<li>Khách hàng có thể đưa một bộ tiêu chuẩn siết riêng; việc của đội là biến từng dòng tiêu chuẩn thành task và phép kiểm.</li>
<li>Khởi động lại sau vá được xếp vào khung giờ bảo trì đã thống nhất.</li>
</ul>
<p>Intern tuần đầu có thể được giao: "kiểm xem máy staging đã tắt đăng nhập mật khẩu chưa". Đừng mở tệp cấu hình rồi trả lời. Chạy <code>sshd -T</code> (cần quyền được cấp), thử từ bên ngoài, và gửi kèm output. Việc đổi thì đi qua PR.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern: "Em siết SSH trên một máy mới thế nào?"</strong><br>
Trả lời mẫu: "Tạo tài khoản riêng có khoá, thử đăng nhập được, rồi mới tắt mật khẩu và root; giữ phiên cũ trong lúc thử."<br>
Đào sâu: "Vì sao phải thử trước?" — vì tắt đường cũ khi đường mới chưa chạy là mất máy.<br>
Lỗi hay gặp: chỉ kể "đổi cổng 22" và coi đó là biện pháp chính.</p>
<p><strong>Fresher: "Em đặt PasswordAuthentication no mà vẫn đăng nhập bằng mật khẩu được. Vì sao?"</strong><br>
Trả lời mẫu: "Có thể tệp khác được đọc trước đã đặt yes; hoặc khối Match; hoặc chưa nạp lại sshd; hoặc còn keyboard-interactive. Em chạy sshd -T -C rồi thử từ ngoài."<br>
Đào sâu: "Vì sao sshd -T đúng mà vẫn vào được bằng mật khẩu?" — nó đọc tệp trên đĩa, tiến trình đang chạy chưa nạp lại.<br>
Lỗi hay gặp: nói "tệp số lớn hơn đè tệp trước".</p>
<p><strong>1–2 năm: "Playbook đổi cấu hình SSH, em làm sao để không khoá cả đội máy?"</strong><br>
Trả lời mẫu: "validate trước khi ghi, sshd -t trước khi reload, chốt assert cho AllowUsers, chạy từng đợt với serial, kiểm kết nối mới bằng reset_connection và wait_for_connection, có đường console dự phòng."<br>
Đào sâu: "validate đã đủ chưa?" — chưa, nó chỉ kiểm cú pháp của một tệp, không biết kết quả gộp hay ý đồ.<br>
Lỗi hay gặp: tin <code>--check</code> là chạy thử đầy đủ.</p>
<p><strong>3+ năm: "Làm sao biết cả trăm máy vẫn đúng chuẩn sau sáu tháng?"</strong><br>
Trả lời mẫu: "Chạy định kỳ với --check, báo động khi có changed hoặc failed. Assert đọc giá trị hiệu lực vẫn chạy trong check mode, nhưng chỉ so vài từ khoá cho một người từ 127.0.0.1, nên phải có thêm phép kiểm độc lập: sshd -T -C cho từng người và địa chỉ cần quan tâm, thử đăng nhập và quét cổng từ ngoài. Siết quyền sửa tay; ngoại lệ phải ghi trong code."<br>
Đào sâu: "Check mode bỏ sót gì?" — thứ playbook không quản hoặc không so: khối Match cho người khác, luật ufw thừa, khoá lạ trong authorized_keys, tiến trình sshd chưa nạp lại. Nếu task đọc hoặc assert bị đặt điều kiện bỏ qua khi --check (ví dụ <code>when: not ansible_check_mode</code>), thì cả giá trị hiệu lực bị ghi đè cũng không làm đỏ.<br>
Lỗi hay gặp: nghĩ <code>changed=0</code> nghĩa là máy an toàn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node harden-sim.mjs --firewall-first</code>, chỉ ra dòng BLOCKED và nói vì sao thứ tự trong <code>site.yml</code> tránh được nó.</li>
<li>Trên máy ảo (đã snapshot), chạy <code>--tags users</code>, thử <code>ssh -i ~/.ssh/iac_lab opsadmin@VM_IP 'sudo -n true'</code>, rồi chạy cả playbook hai lần và chạy <code>check-ssh.sh</code>.</li>
<li>Tái hiện sự cố: tạo <code>/etc/ssh/sshd_config.d/40-demo.conf</code> chứa <code>PasswordAuthentication yes</code>, đổi tên tệp của ta thành <code>70-labflow-hardening.conf</code>, chạy <code>sudo sshd -T | grep -i passwordauth</code>.</li>
<li>Chạy lại playbook (nó ghi lại tệp <code>01-</code>), kiểm giá trị, rồi xoá <code>40-demo.conf</code> và tệp <code>70-</code>, nạp lại bằng <code>sudo systemctl reload ssh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 3 in <code>yes</code>, bước 4 in <code>no</code>, <code>check-ssh.sh</code> có hai dòng PASS, và bạn giải thích được vì sao bằng câu "giá trị đọc trước thắng".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hardening (siết máy, gia cố)</span><span class="v">Bỏ cửa thừa, khoá chặt cửa còn lại.</span></div>
<div class="kv"><span class="k">Drop-in (tệp cấu hình cắm thêm)</span><span class="v">Tệp nhỏ trong thư mục .d, được tệp chính hoặc chương trình nạp.</span></div>
<div class="kv"><span class="k">Effective configuration (cấu hình hiệu lực)</span><span class="v">Giá trị sau khi gộp mọi tệp, mặc định và điều kiện.</span></div>
<div class="kv"><span class="k">Firewall (tường lửa)</span><span class="v">Bộ luật quyết định gói tin nào được vào, ra.</span></div>
<div class="kv"><span class="k">Lockout (tự khoá ngoài cửa)</span><span class="v">Đổi cấu hình xong không còn đường nào đăng nhập.</span></div>
<div class="kv"><span class="k">Reload (nạp lại)</span><span class="v">Tiến trình đọc lại cấu hình mà không tắt hẳn.</span></div>
<div class="kv"><span class="k">Unattended upgrades (tự cập nhật)</span><span class="v">Cài bản vá theo lịch, không cần người bấm.</span></div>
<div class="kv"><span class="k">Assert (khẳng định)</span><span class="v">Task dừng play khi một điều kiện phải đúng lại sai.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thứ tự an toàn: tạo đường vào mới và tự tay thử nó (playbook không thử hộ) trước, đóng đường cũ sau; mở SSH trên tường lửa trước khi bật.</li>
<li>sshd dùng giá trị đọc đầu tiên, tệp xếp theo chữ, nên drop-in của bạn đặt tên <code>01-</code>.</li>
<li>Tên đúng chưa đủ: <code>AllowUsers</code> cộng dồn, <code>Match</code> ghi đè; <code>sshd -T -C</code> chỉ trả lời cho đúng kết nối bạn mô tả và assert chỉ bắt những gì nó so.</li>
<li><code>sshd -T</code> nói về tệp; chỉ kết nối mới sau khi nạp lại mới nói về máy đang chạy.</li>
<li>ufw module không tự xoá luật cũ, và cổng Docker publish đi vòng qua ufw.</li>
<li>Ubuntu thường đã bật sẵn unattended-upgrades; playbook giữ trạng thái đó trong code, còn khởi động lại là quyết định của bạn, phải ghi ra.</li>
</ul>

<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-6-lab">7.6 — Lab chương 7</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1 — Role</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-9-1-cloud-init">9.1 — cloud-init và drop-in sshd</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd_config(5)</span><span class="lc-sub">Luật giá trị đầu tiên, Include, Match và từng từ khoá.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/community/general/ufw_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Ansible — module ufw</span><span class="lc-sub">rule, default, state, delete và cảnh báo luật cũ còn lại.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/posix/authorized_key_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Ansible — module authorized_key</span><span class="lc-sub">Thêm, gỡ khoá và tham số exclusive.</span></span>
</a>
<a class="link-card" href="https://ubuntu.com/server/docs/how-to/software/automatic-updates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Ubuntu Server — Cập nhật tự động</span><span class="lc-sub">Hai tệp cấu hình, timer, log, khởi động lại.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker — Lọc gói và tường lửa</span><span class="lc-sub">Vì sao cổng publish đi vòng qua ufw.</span></span>
</a>
<a class="link-card" href="https://www.sudo.ws/docs/man/sudoers.man/" target="_blank" rel="noopener">
  <span class="lc-ico">👮</span>
  <span class="lc-body"><span class="lc-title">sudoers — trang man</span><span class="lc-sub">Mục khớp cuối cùng thắng; tên tệp nào bị bỏ qua.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">oss-security — cửa hậu trong xz</span><span class="lc-sub">Thư công bố ngày 29/03/2024 của Andres Freund.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Lab 7: Fix a hastily written playbook in four PRs|||7.6 — 🧪 Lab 7: Sửa một playbook viết vội qua bốn PR + 🛠 Mốc dự án 7",
      slug: "iac-7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Nhận một playbook Ansible dựng máy web LabFlow có nhiều lỗi cài sẵn (gom thành bốn nhóm theo bốn PR), sửa qua bốn PR (inventory và biến, idempotent, handler, SSH và ufw) cho tới khi lần chạy thứ hai không đổi gì, rồi áp vào mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Chapter 7 lab + Project milestone 7</span>
<h2>Take over a hastily written playbook that builds a web host: fix it in four PRs until the second run changes nothing and the host never locks itself out</h2>
<p class="lead">You inherit an Ansible repo that builds the LabFlow web host. It has many planted bugs, grouped into four sets that match the four PRs: the wrong host group, a variable that is overridden or missing, and nginx never installed (PR 1); <code>shell</code> breaking idempotency (PR 2); nginx not reloaded at the right moment (PR 3); an SSH drop-in with the wrong name, ufw enabled before the SSH port is opened, and no proof (PR 4). When you finish, you prove it with output: the second run says <code>changed=0</code>, <code>sshd -T</code> says passwords are off, and the host is never locked out.</p>
<p><strong>You need:</strong> the <code>iac-lab</code> folder from <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">lesson 0.1</a>, Node 22+, Git, bash or zsh for the shell commands (Windows: WSL2 or Git Bash; the Node scripts run anywhere). <code>npm install</code> needs the network once. An Ubuntu VM (Multipass or Vagrant from lesson 0.1) is needed only for the last step, not for grading.</p>
<div class="callout warn"><p><strong>Three kinds of content in this lab.</strong> (1) <em>Really run</em> on the authoring machine (macOS arm64, Node 26.8.1 — your machine will differ): every Node script, the <code>git</code> commands, reading the YAML files back with <code>js-yaml</code>; and <strong>real Ansible</strong> (ansible-core 2.21.7 inside an Ubuntu 24.04 container run by Docker; 2.22.1 in a throwaway venv on the authoring machine) for <code>--syntax-check</code>, <code>--check</code>, two runs, and the tasks <code>apt</code>, <code>user</code>, <code>authorized_key</code>, <code>lineinfile</code>, <code>template</code> with <code>validate: sshd -t</code>, <code>command: sshd -T</code>, <code>assert</code> with <code>map('lower')</code>. Real output starts with a command line beginning with <code>$</code>. (2) <em>Simulation</em>: <code>twice.mjs</code> plays <code>ansible-playbook</code> twice against a fake host (a folder); <code>grade.mjs</code> is a home-made grader, <strong>not</strong> ansible-lint or Molecule. Their output either starts with the word SIMULATION or is a score computed by the grader. (3) <em>Not run</em>: real ufw (not tried in the container), reloading services through systemd (the container has no systemd, so the test version drops the ufw tasks, the handlers and <code>flush_handlers</code>), <code>become</code> through sudo on a VM, and the password-login test. You run those yourself in the section “The real run on a VM”.</p></div>

<h3>Context: "it works, just run it exactly once"</h3>
<p>This is a made-up situation, but it closely resembles the first week of a DevOps intern on an outsourcing project (a company that works for client companies). The client left an Ansible repo and the person in charge says:</p>
<blockquote><p>"This playbook works. To build a new host, run it once and you are done. Just remember: run it exactly once."</p></blockquote>
<p>The last sentence is the biggest smell. A good playbook run ten times is the same as run once. "Run exactly once" means some task will break or bloat the host when run again.</p>
<p>An everyday picture: you take over a rental flat together with the previous manager's job list. The list says "lock the main gate" on line 3, and only on line 9 "hand the spare key to the guest". Follow the list in order and you stand outside the gate with the key inside. Your job is not to build a new flat. Your job is to fix the list so anyone can follow it, any number of times.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3 — SSH: keys, config files and tunnels</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 — Open only the right ports: ss, ufw, and how Docker goes around your firewall</a>: how sshd reads its configuration, how ufw blocks and opens ports. This lab does not teach those two lessons again. It makes Ansible do the same things, in the right order, and prove it.</p></div>

<h3>Map: where the lab uses chapter 7</h3>
<table>
<thead><tr><th>Chapter 7 lesson</th><th>Where the lab uses it</th></tr></thead>
<tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1 Inventory</a></td><td>PR 1: <code>hosts:</code> must hit a group that really exists in <code>inventory.yml</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2 Playbooks and handlers</a></td><td>PR 3: reload nginx through a handler; see a handler abandoned when the play stops midway</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 Idempotency</a></td><td>PR 2: replace <code>shell</code> with modules; the second run must be <code>changed=0</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4 Variables and templates</a></td><td>PR 1: a variable overridden by the play's <code>vars:</code>, a variable used in a template but never defined</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 SSH hardening</a></td><td>PR 4: drop-in named <code>01-</code>, <code>validate</code>, ufw order, proof with <code>sshd -T</code></td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Right host, right variables</span><span class="lz-d">Host group, overridden variable, missing variable, nginx not installed. Checks C1, C5.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Modules instead of shell</span><span class="lz-d">user, lineinfile, full module names. Check C8, part of C3.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Handler</span><span class="lz-d">Reload nginx only when the site file changed. Check C4.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">SSH and ufw without locking yourself out</span><span class="lz-d">Drop-in 01-, open port 22 first, assert. Checks C2, C3, C6, C7, C9.</span></div>
</div>
<p>A PR (pull request: a proposal to merge code that others review first) can be just a separate commit with a description if you work alone.</p>

<h3>Requirements</h3>
<ol>
<li>The play's <code>hosts:</code> hits a group that exists in <code>inventory.yml</code>.</li>
<li>Whoever deploys can change the site port through <code>host_vars</code> without editing the play: the host <code>iac-web</code> must run with port 4000.</li>
<li>A blank Ubuntu host has no nginx: the playbook installs it with <code>ansible.builtin.apt</code> before it writes the site file.</li>
<li>No <code>shell</code> task does something a module already does. Every task uses an FQCN (fully qualified collection name: the full three-part module name, for example <code>ansible.builtin.user</code>).</li>
<li>Second run: <code>changed=0</code>, no errors.</li>
<li>nginx is reloaded only when the site file changed, through a handler (a special task that runs at the end of the play, once, and only if some task said "I just changed something").</li>
<li>SSH: the drop-in (a small config file placed in the <code>sshd_config.d</code> folder) has a name starting with <code>01-</code> and uses <code>validate</code>; <code>sshd -T</code> on the fake host must show <code>passwordauthentication no</code>; an <code>assert</code> task proves it.</li>
<li>ufw: allow port 22 <strong>before</strong> enabling; at no moment may the host lose its way in (UNREACHABLE).</li>
<li>Each PR records: what changed, the evidence, the way back. No real secrets in the repo (the key in this lab is a fake string).</li>
</ol>
<p>The <strong>way back</strong> is how you return to the old state if a PR turns out wrong. <code>git revert</code> changes code only and does not touch the host:</p>
<table>
<thead><tr><th>Layer</th><th>Does reverting the commit undo it?</th><th>What else you must do</th></tr></thead>
<tbody>
<tr><td>Code in the repo</td><td>Yes</td><td>Read the diff before running again</td></tr>
<tr><td>Files on the server (nginx, SSH drop-in)</td><td>No</td><td>Run the playbook with the reverted code; files the old version did not manage stay there</td></tr>
<tr><td>ufw rules already added</td><td>No</td><td>The <code>ufw</code> module does not close old rules by itself; to close one you write a <code>delete: true</code> task (see 7.5)</td></tr>
<tr><td>Accounts already created</td><td>No</td><td>A <code>state: absent</code> task, once you are sure nobody uses it</td></tr>
</tbody>
</table>

<h3>Starter code</h3>
<p>Create the folders and install the YAML reader (once, needs the network):</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab7/group_vars ~/iac-lab/lab7/host_vars ~/iac-lab/lab7/templates
cd ~/iac-lab/lab7
npm install js-yaml@4
git init -q -b main</code></pre>
<p>The folder tree after you finish typing:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Root lab7/</span><span class="lz-v">ansible.cfg · inventory.yml · site.yml · .gitignore</span></div>
<div class="lz-layer"><span class="lz-k">group_vars/</span><span class="lz-v">web.yml — variables shared by the web group</span></div>
<div class="lz-layer"><span class="lz-k">host_vars/</span><span class="lz-v">iac-web.yml — variables of one host, they beat the group's</span></div>
<div class="lz-layer"><span class="lz-k">templates/</span><span class="lz-v">labflow.conf.j2 (nginx) · 01-hardening.conf.j2 (SSH)</span></div>
<div class="lz-layer"><span class="lz-k">Grading tools</span><span class="lz-v">twice.mjs (simulates two runs) · grade.mjs (scores 10 points)</span></div>
</div>
<p><strong><code>ansible.cfg</code></strong></p>
<pre><code class="language-text">[defaults]
inventory = ./inventory.yml</code></pre>
<p><strong><code>inventory.yml</code></strong></p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: 192.0.2.10
  vars:
    ansible_user: deploy</code></pre>
<p><strong><code>group_vars/web.yml</code></strong></p>
<pre><code class="language-yaml">app_port: 3000
admin_user: opsadmin
admin_key: "ssh-ed25519 AAAA-LAB-KEY-ONLY opsadmin@lab"
ssh_allow_users:
  - deploy
  - opsadmin
public_tcp_ports:
  - 80
  - 443</code></pre>
<p><strong><code>host_vars/iac-web.yml</code></strong></p>
<pre><code class="language-yaml">app_port: 4000</code></pre>
<p><strong><code>templates/labflow.conf.j2</code></strong></p>
<pre><code class="language-text"># Managed by Ansible - do not edit by hand
server {
    listen 80;
    server_name {{ server_name }};

    location / {
        proxy_pass http://127.0.0.1:{{ app_port }};
    }
}</code></pre>
<p><strong><code>templates/01-hardening.conf.j2</code></strong></p>
<pre><code class="language-text"># Managed by Ansible - do not edit by hand
PasswordAuthentication no
PermitRootLogin no
AllowUsers {{ ssh_allow_users | join(' ') }}</code></pre>
<p><strong><code>.gitignore</code></strong> (the fake host folder must stay out of Git)</p>
<pre><code class="language-text">node_modules/
.sim-host/</code></pre>
<p><strong><code>site.yml</code></strong> — this is the playbook you will fix:</p>
<pre><code class="language-yaml">- name: Build the LabFlow web host
  hosts: webservers
  become: true
  vars:
    app_port: 3000

  tasks:
    - name: Create the admin user
      shell: useradd -m -s /bin/bash {{ admin_user }}

    - name: Install the admin key
      ansible.posix.authorized_key:
        user: "{{ admin_user }}"
        key: "{{ admin_key }}"

    - name: Mark the environment
      shell: echo "APP_ENV=prod" &gt;&gt; /etc/labflow.env

    - name: Install the nginx site
      ansible.builtin.template:
        src: labflow.conf.j2
        dest: /etc/nginx/conf.d/labflow.conf
        mode: "0644"

    - name: Restart nginx
      shell: systemctl restart nginx

    - name: Turn the firewall on
      community.general.ufw:
        state: enabled

    - name: Allow the web ports
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ public_tcp_ports }}"

    - name: Write the SSH drop-in
      ansible.builtin.template:
        src: 01-hardening.conf.j2
        dest: /etc/ssh/sshd_config.d/70-labflow.conf
        mode: "0644"</code></pre>
<p>Two grading tools. Type them exactly as below (or copy them), because the lab depends on their behaviour. Both read <em>your own files</em>, not the answer.</p>
<p><strong><code>twice.mjs</code></strong> — simulates two runs against a fake host:</p>
<pre><code class="language-javascript">// twice.mjs - SIMULATION of ansible-playbook, not the real tool.
// Runs the first play of site.yml twice against ONE fake host (the folder .sim-host plus a few facts in memory).
// Usage: node twice.mjs          a brand-new fake host, then two runs
//        node twice.mjs --keep   keep the fake host from the last time (change one line, run again)
// Needs: js-yaml (npm install js-yaml@4)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const HOST = '.sim-host';
const read = (p) =&gt; (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
const yml = (p) =&gt; yaml.load(read(p)) ?? {};
const KEYWORDS = new Set(['name', 'loop', 'register', 'when', 'changed_when', 'failed_when', 'notify', 'args', 'tags', 'no_log', 'check_mode', 'become', 'listen']);
export const moduleOf = (task) =&gt; Object.keys(task).find((k) =&gt; !KEYWORDS.has(k));
const onHost = (p) =&gt; path.join(HOST, p);

// Inventory and variables. Order, low to high: inventory group vars, group_vars/&lt;group&gt;.yml,
// inventory host vars, host_vars/&lt;host&gt;.yml, play vars.
function inventory() {
  const groups = {};
  const hostVars = {};
  for (const [name, body] of Object.entries(yml('inventory.yml'))) {
    groups[name] = { hosts: Object.keys(body.hosts ?? {}), vars: body.vars ?? {} };
    for (const [h, v] of Object.entries(body.hosts ?? {})) hostVars[h] = { ...hostVars[h], ...(v ?? {}) };
  }
  return { groups, hostVars };
}
const hostsFor = (pattern, inv) =&gt;
  pattern === 'all' ? Object.keys(inv.hostVars) : inv.groups[pattern] ? inv.groups[pattern].hosts : inv.hostVars[pattern] ? [pattern] : [];
function varsFor(host, inv, play) {
  let vars = {};
  for (const [g, body] of Object.entries(inv.groups))
    if (body.hosts.includes(host)) vars = { ...vars, ...body.vars, ...yml(&#96;group_vars/&#36;{g}.yml&#96;) };
  return { ...vars, ...inv.hostVars[host], ...yml(&#96;host_vars/&#36;{host}.yml&#96;), ...(play.vars ?? {}) };
}

// The fake host: a blank Ubuntu cloud image (sshd yes, nginx NO), or the one left by the last run (--keep)
const FACTS = onHost('.facts.json');
function freshHost(keep) {
  if (keep &amp;&amp; fs.existsSync(FACTS)) {
    const f = JSON.parse(read(FACTS));
    return { users: new Set(f.users), installed: new Set(f.installed), running: new Set(f.running), events: [], ufw: { ...f.ufw, allow: new Set(f.ufw.allow) } };
  }
  fs.rmSync(HOST, { recursive: true, force: true });
  const put = (p, text) =&gt; { fs.mkdirSync(path.dirname(onHost(p)), { recursive: true }); fs.writeFileSync(onHost(p), text); };
  put('etc/ssh/sshd_config', 'Include /etc/ssh/sshd_config.d/*.conf&#92;n');
  put('etc/ssh/sshd_config.d/50-cloud-init.conf', 'PasswordAuthentication yes&#92;n');
  put('home/deploy/.ssh/authorized_keys', 'ssh-ed25519 AAAA-LAB-DEPLOY deploy@lab&#92;n');
  return { users: new Set(['deploy']), installed: new Set(), running: new Set(['ssh']), events: [], ufw: { on: false, incoming: 'deny', allow: new Set() } };
}

// Effective sshd settings: Include files in name order, FIRST value wins. Only two keys are modelled.
export function sshdEffective() {
  const seen = new Map();
  const walk = (file) =&gt; {
    for (const line of read(file).split('&#92;n')) {
      const inc = line.match(/^&#92;s*Include&#92;s+(&#92;S+)/i);
      if (inc) {
        const dir = onHost(path.dirname(inc[1]));
        if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.conf')) walk(path.join(dir, f));
        continue;
      }
      const kv = line.match(/^&#92;s*(PasswordAuthentication|PermitRootLogin)&#92;s+(&#92;S+)/i);
      if (kv &amp;&amp; !seen.has(kv[1].toLowerCase())) seen.set(kv[1].toLowerCase(), kv[2].toLowerCase());
    }
  };
  walk(onHost('etc/ssh/sshd_config'));
  if (!seen.has('passwordauthentication')) seen.set('passwordauthentication', 'yes');
  return [...seen].map(([k, v]) =&gt; &#96;&#36;{k} &#36;{v}&#96;);
}

const render = (text, vars, item) =&gt;
  String(text).replace(/&#92;{&#92;{&#92;s*([^}]+?)&#92;s*&#92;}&#92;}/g, (_, expr) =&gt; {
    const [name, ...filters] = expr.split('|').map((s) =&gt; s.trim());
    let value = name === 'item' ? item : vars[name];
    if (value === undefined) throw new Error(&#96;'&#36;{name}' is undefined&#96;);
    for (const f of filters) {
      const j = f.match(/^join&#92;('(.*)'&#92;)$/);
      if (!j) throw new Error(&#96;this simulator does not know the filter: &#36;{f}&#96;);
      value = [].concat(value).join(j[1]);
    }
    return String(value);
  });

const write = (dest, content) =&gt; {
  if (fs.existsSync(onHost(dest)) &amp;&amp; read(onHost(dest)) === content) return false;
  fs.mkdirSync(path.dirname(onHost(dest)), { recursive: true });
  fs.writeFileSync(onHost(dest), content);
  return true;
};
// template and copy do not create the parent folder of dest (lineinfile does): a missing one is an error.
const needDir = (dest) =&gt; (fs.existsSync(onHost(path.dirname(dest))) ? null : { failed: true, msg: &#96;Destination directory &#36;{path.dirname(dest)} does not exist&#96; });
const SSHD_KEYS = /^(PasswordAuthentication|PermitRootLogin|AllowUsers|PubkeyAuthentication|KbdInteractiveAuthentication|X11Forwarding|MaxAuthTries)&#92;s/;

// One fake module per task kind: compare first, change only when different.
function apply(task, ctx, item) {
  const key = moduleOf(task);
  const mod = key.split('.').pop();
  const a = task[key];
  const R = (v) =&gt; render(v, ctx.vars, item);
  const host = ctx.host;
  if (mod === 'shell' || mod === 'command') {
    const cmd = R(a);
    const creates = task.args?.creates &amp;&amp; R(task.args.creates);
    if (creates &amp;&amp; fs.existsSync(onHost(creates))) return { skipped: true };
    let m;
    if ((m = cmd.match(/^useradd .*?(&#92;S+)$/))) {
      if (host.users.has(m[1])) return { failed: true, msg: &#96;useradd: user '&#36;{m[1]}' already exists (rc=9)&#96; };
      host.users.add(m[1]);
      return { changed: true };
    }
    if ((m = cmd.match(/^echo "(.*)" &gt;&gt; (&#92;S+)$/))) {
      fs.mkdirSync(path.dirname(onHost(m[2])), { recursive: true });
      fs.appendFileSync(onHost(m[2]), m[1] + '&#92;n');
      return { changed: true };
    }
    if ((m = cmd.match(/^systemctl (restart|reload) (&#92;S+)$/))) {
      if (!host.running.has(m[2])) return { failed: true, msg: &#96;Unit &#36;{m[2]}.service not found.&#96; };
      host.events.push(&#96;&#36;{m[2]}:&#36;{m[1]}ed&#96;);
      return { changed: true };
    }
    if (/^(&#92;/usr&#92;/sbin&#92;/)?sshd -T/.test(cmd)) {
      const lines = sshdEffective();
      return { changed: true, stdout_lines: lines, stdout: lines.join('&#92;n') };
    }
    return { failed: true, msg: &#96;this simulator does not know the command: &#36;{cmd}&#96; };
  }
  if (mod === 'file') {
    if (a.state !== 'directory') throw new Error('this simulator only knows file with state: directory');
    const dir = onHost(R(a.path));
    if (fs.existsSync(dir)) return {};
    fs.mkdirSync(dir, { recursive: true });
    return { changed: true };
  }
  if (mod === 'copy') return needDir(R(a.dest)) ?? { changed: write(R(a.dest), R(a.content)) };
  if (mod === 'template') {
    const text = render(read(path.join('templates', R(a.src))), ctx.vars, item);
    if (a.validate?.includes('sshd -t'))
      for (const line of text.split('&#92;n').filter((l) =&gt; l.trim() &amp;&amp; !l.startsWith('#')))
        if (!SSHD_KEYS.test(line)) return { failed: true, msg: &#96;validate failed, bad configuration option: &#36;{line}&#96; };
    return needDir(R(a.dest)) ?? { changed: write(R(a.dest), text) };
  }
  if (mod === 'lineinfile') {
    const dest = R(a.path);
    if (!fs.existsSync(onHost(dest)) &amp;&amp; !a.create) return { failed: true, msg: &#96;&#36;{dest} does not exist (lineinfile needs create: true)&#96; };
    const lines = read(onHost(dest)).split('&#92;n').filter((l) =&gt; l !== '');
    const line = R(a.line);
    const at = a.regexp ? lines.findIndex((l) =&gt; new RegExp(a.regexp).test(l)) : lines.indexOf(line);
    if (at &gt;= 0 &amp;&amp; lines[at] === line) return {};
    if (at &gt;= 0) lines[at] = line; else lines.push(line);
    return { changed: write(dest, lines.join('&#92;n') + '&#92;n') };
  }
  if (mod === 'apt') {
    const name = R(a.name);
    if (host.installed.has(name)) return {};
    host.installed.add(name);
    if (name === 'nginx') { fs.mkdirSync(onHost('etc/nginx/conf.d'), { recursive: true }); host.running.add('nginx'); } // the Ubuntu package starts the service
    return { changed: true };
  }
  if (mod === 'user') {
    const name = R(a.name);
    if (host.users.has(name)) return {};
    host.users.add(name);
    return { changed: true };
  }
  if (mod === 'authorized_key') {
    const user = R(a.user);
    if (!host.users.has(user)) return { failed: true, msg: &#96;user &#36;{user} does not exist&#96; };
    const file = &#96;home/&#36;{user}/.ssh/authorized_keys&#96;;
    const keys = read(onHost(file)).split('&#92;n').filter(Boolean);
    if (keys.includes(R(a.key))) return {};
    return { changed: write(file, [...keys, R(a.key)].join('&#92;n') + '&#92;n') };
  }
  if (mod === 'service' || mod === 'systemd_service' || mod === 'systemd') {
    const name = R(a.name);
    if (a.state === 'started') return { changed: !host.running.has(name) &amp;&amp; !!host.running.add(name) };
    if (!host.running.has(name)) return { failed: true, msg: &#96;Could not find the service &#36;{name}&#96; };
    host.events.push(&#96;&#36;{name}:&#36;{a.state}&#96;);
    return { changed: true };
  }
  if (mod === 'ufw') {
    const u = host.ufw;
    let changed = false;
    if (a.default) { changed = u.incoming !== a.default; u.incoming = a.default; }
    if (a.rule) { const p = R(a.port); changed = !u.allow.has(p); u.allow.add(p); }
    if (a.state === 'enabled') { changed = !u.on; u.on = true; }
    // Simplification: real ufw keeps packets of an ESTABLISHED session, so the open SSH window usually survives;
    // the lock-out shows on the NEXT connection. Here it is reported at once, to keep the lab short.
    if (u.on &amp;&amp; u.incoming === 'deny' &amp;&amp; !u.allow.has('22'))
      return { unreachable: true, msg: 'ufw is on and nothing allows port 22: Ansible just lost its way in' };
    return { changed };
  }
  if (mod === 'assert') {
    for (const expr of a.that) {
      const m = expr.match(/^'([^']+)' in (&#92;w+)&#92;.stdout_lines( &#92;| map&#92;('lower'&#92;))?$/);
      if (!m) throw new Error(&#96;this simulator only knows: 'text' in var.stdout_lines [| map('lower')] (got: &#36;{expr})&#96;);
      if (!ctx.registered[m[2]]?.stdout_lines?.map((l) =&gt; l.toLowerCase()).includes(m[1])) return { failed: true, msg: &#96;Assertion failed: &#36;{expr}&#96; };
    }
    return {};
  }
  if (mod === 'meta' &amp;&amp; a === 'flush_handlers') return { flush: true };
  throw new Error(&#96;this simulator does not know the module &#36;{key}&#96;);
}

function runOnce(host) {
  const play = yaml.load(read('site.yml'))[0];
  const inv = inventory();
  const hosts = hostsFor(play.hosts, inv);
  const lines = [];
  const counts = { ok: 0, changed: 0, unreachable: 0, failed: 0, skipped: 0 };
  host.events = [];
  if (!hosts.length) lines.push(&#96;skipping: no hosts matched (pattern: &#36;{play.hosts})&#96;);
  for (const name of hosts) {
    const ctx = { host, vars: varsFor(name, inv, play), registered: {} };
    const pending = [];
    const runHandlers = () =&gt; {
      for (const h of play.handlers ?? []) {
        if (![h.name, ...[].concat(h.listen ?? [])].some((k) =&gt; pending.includes(k))) continue;
        const r = apply(h, ctx);
        lines.push(&#96;&#36;{r.changed ? 'changed' : 'ok     '}  [handler] &#36;{h.name}&#96;);
        r.changed ? counts.changed++ : counts.ok++;
      }
      pending.length = 0;
    };
    let stopped = false;
    for (const task of play.tasks) {
      if (stopped) break;
      const items = typeof task.loop === 'string' ? ctx.vars[task.loop.match(/&#92;{&#92;{&#92;s*(&#92;w+)&#92;s*&#92;}&#92;}/)[1]] : task.loop ?? [undefined];
      for (const item of items) {
        if (task.when &amp;&amp; task.when !== 'not ansible_check_mode') throw new Error('this simulator only knows: when: not ansible_check_mode');
        let r;
        try { r = apply(task, ctx, item); } catch (e) { r = { failed: true, msg: e.message }; }
        const label = &#96;&#36;{task.name}&#36;{item !== undefined ? &#96; (&#36;{item})&#96; : ''}&#96;;
        if (r.flush) { runHandlers(); continue; }
        if (r.skipped) { counts.skipped++; lines.push(&#96;skipped  &#36;{label}&#96;); continue; }
        if (r.failed || r.unreachable) {
          counts[r.failed ? 'failed' : 'unreachable']++;
          lines.push(&#96;&#36;{r.failed ? 'FAILED' : 'UNREACHABLE'}  &#36;{label}  =&gt; &#36;{r.msg}&#96;);
          if (pending.length) lines.push(&#96;(handlers not run, they were waiting: &#36;{pending.join(', ')})&#96;);
          stopped = true;
          break;
        }
        const changed = task.changed_when === false ? false : !!r.changed;
        if (task.register) ctx.registered[task.register] = { ...r, changed };
        if (changed &amp;&amp; task.notify) pending.push(...[].concat(task.notify));
        changed ? counts.changed++ : counts.ok++;
        lines.push(&#96;&#36;{changed ? 'changed' : 'ok     '}  &#36;{label}&#96;);
      }
    }
    if (!stopped) runHandlers();
  }
  return { lines, counts, events: [...host.events], matched: hosts };
}

export function runTwice(keep = false) {
  const host = freshHost(keep);
  const runs = [runOnce(host), runOnce(host)];
  const { users, installed, running, ufw } = host;
  fs.writeFileSync(FACTS, JSON.stringify({ users: [...users], installed: [...installed], running: [...running], ufw: { ...ufw, allow: [...ufw.allow] } }));
  return { runs, ufw: host.ufw, sshd: sshdEffective() };
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com');
  const { runs, sshd } = runTwice(process.argv.includes('--keep'));
  runs.forEach((run, i) =&gt; {
    console.log(&#96;--- run &#36;{i + 1}&#96;);
    for (const l of run.lines) console.log(l);
    const c = run.counts;
    console.log(&#96;recap: ok=&#36;{c.ok} changed=&#36;{c.changed} unreachable=&#36;{c.unreachable} failed=&#36;{c.failed} skipped=&#36;{c.skipped}&#96;);
  });
  console.log('--- effective sshd settings on the fake host (disk, simulated sshd -T)');
  for (const l of sshd) console.log(l);
}</code></pre>
<p><strong><code>grade.mjs</code></strong> — scores 9 checks, 10 points in total:</p>
<pre><code class="language-javascript">// grade.mjs - a home-made checker, NOT ansible-lint and NOT Molecule.
// It reads site.yml and the variable files, runs twice.mjs (the simulator) and scores 9 checks out of 10 points.
// Usage: node grade.mjs      Exit code: 0 = 10/10, 1 = something to fix
import fs from 'node:fs';
import yaml from 'js-yaml';
import { moduleOf, runTwice } from './twice.mjs';

const read = (p) =&gt; (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
const play = yaml.load(read('site.yml'))[0];
const tasks = play.tasks ?? [];
const { runs, ufw, sshd } = runTwice();
const [r1, r2] = runs;
const hostVars = yaml.load(read('host_vars/iac-web.yml')) ?? {};
const nginxConf = read('.sim-host/etc/nginx/conf.d/labflow.conf');
const noTrouble = (r) =&gt; r.counts.failed + r.counts.unreachable === 0;
const firstFailure = (r) =&gt; r.lines.find((l) =&gt; /^(FAILED|UNREACHABLE)/.test(l));

// [id, name, points, ok?, why-not]
const checks = [
  ['C1', 'the play matches at least one host', 1, r1.matched.length &gt; 0, &#96;hosts: &#36;{play.hosts} matches nothing in inventory.yml&#96;],
  ['C2', 'both runs finish without FAILED or UNREACHABLE', 1, r1.matched.length &gt; 0 &amp;&amp; noTrouble(r1) &amp;&amp; noTrouble(r2),
    r1.matched.length ? firstFailure(r1) ?? firstFailure(r2) : 'no host matched, nothing ran'],
  ['C3', 'second run changes nothing', 2, r1.matched.length &gt; 0 &amp;&amp; noTrouble(r2) &amp;&amp; r2.counts.changed === 0,
    r1.matched.length ? &#96;run 2 recap: changed=&#36;{r2.counts.changed}, failed=&#36;{r2.counts.failed}, unreachable=&#36;{r2.counts.unreachable}&#96; : 'no host matched, nothing ran'],
  ['C4', 'handlers: nginx and ssh reloaded once on run 1, never on run 2',
    1, r1.events.includes('nginx:reloaded') &amp;&amp; r1.events.includes('ssh:reloaded') &amp;&amp; r2.events.length === 0 &amp;&amp; !r1.events.some((e) =&gt; /restarted/.test(e)),
    &#96;run 1 events: [&#36;{r1.events.join(', ')}], run 2 events: [&#36;{r2.events.join(', ')}]&#96;],
  ['C5', 'the nginx site proxies to the port from host_vars', 1, nginxConf.includes(&#96;127.0.0.1:&#36;{hostVars.app_port}&#96;),
    nginxConf ? &#96;nginx file says &#36;{nginxConf.match(/127&#92;.0&#92;.0&#92;.1:(&#92;d+)/)?.[1]}, host_vars says &#36;{hostVars.app_port}&#96; : 'the nginx file was never written'],
  ['C6', 'sshd effective: passwordauthentication no', 1, sshd.includes('passwordauthentication no'), &#96;effective: &#36;{sshd.join(', ')}&#96;],
  ['C7', 'firewall on, SSH allowed, never locked out', 1, ufw.on &amp;&amp; ufw.allow.has('22') &amp;&amp; r1.counts.unreachable === 0, &#96;ufw on=&#36;{ufw.on}, allow=[&#36;{[...ufw.allow].join(',')}]&#96;],
  ['C8', 'every task uses a fully qualified module name', 1,
    [...tasks, ...(play.handlers ?? [])].every((t) =&gt; moduleOf(t).split('.').length &gt;= 3),
    &#96;short names: &#36;{[...tasks, ...(play.handlers ?? [])].map(moduleOf).filter((m) =&gt; m.split('.').length &lt; 3).join(', ')}&#96;],
  ['C9', 'an assert proves passwordauthentication no after the change', 1,
    tasks.some((t) =&gt; moduleOf(t)?.endsWith('assert') &amp;&amp; JSON.stringify(t).includes('passwordauthentication no')), 'no assert task checks sshd -T output'],
];

let score = 0;
for (const [id, name, points, ok, why] of checks) {
  if (ok) score += points;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{id} &#36;{name}&#36;{ok ? '' : &#96;  &lt;- &#36;{why}&#96;}&#96;);
}
console.log(&#96;&#36;{score}/10 points&#96;);
process.exitCode = score === 10 ? 0 : 1;</code></pre>
<p>Which rules does this simulation keep, and what does it skip? It keeps: variable order (group variables &lt; host variables &lt; the play's <code>vars:</code>, per the <a href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html">Using variables</a> page), handlers that run only when a task reports a change and are abandoned when the play stops (the <a href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html">Handlers</a> page), sshd taking the <em>first</em> value and reading the files in <code>sshd_config.d</code> in name order (the <a href="https://man.openbsd.org/sshd_config">sshd_config</a> page). It skips: every module outside the list in <code>apply()</code>, file permissions, a real network, a real systemd, and the <code>--check</code> mode (<code>when</code> understands exactly one form, <code>not ansible_check_mode</code>, and always treats the run as real). The fake host always starts as a blank Ubuntu: it has sshd, it does <em>not</em> have nginx yet, and it has a <code>50-cloud-init.conf</code> file containing <code>PasswordAuthentication yes</code>, imitating how many Ubuntu cloud images are packaged. Two things the fake host does exactly like real Ansible, which the first version of the simulation hid: <code>template</code> does not create the parent folder of <code>dest</code> (the section “The real run” shows the real error), and nginx exists only after it is installed.</p>

<h3>First run: measure before you fix</h3>
<p>When you take over someone else's repo, measure first; do not start editing. Run the grader and the simulation on the handed-over version:</p>
<pre><code class="language-bash">git add -A &amp;&amp; git commit -qm "start: handed over"
node grade.mjs
node twice.mjs</code></pre>
<div class="out">FAIL  C1 the play matches at least one host  &lt;- hosts: webservers matches nothing in inventory.yml
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- no host matched, nothing ran
FAIL  C3 second run changes nothing  &lt;- no host matched, nothing ran
FAIL  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2  &lt;- run 1 events: [], run 2 events: []
FAIL  C5 the nginx site proxies to the port from host_vars  &lt;- the nginx file was never written
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes
FAIL  C7 firewall on, SSH allowed, never locked out  &lt;- ufw on=false, allow=[]
FAIL  C8 every task uses a fully qualified module name  &lt;- short names: shell, shell, shell
FAIL  C9 an assert proves passwordauthentication no after the change  &lt;- no assert task checks sshd -T output
0/10 points
exit=1</div>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
skipping: no hosts matched (pattern: webservers)
recap: ok=0 changed=0 unreachable=0 failed=0 skipped=0
--- run 2
skipping: no hosts matched (pattern: webservers)
recap: ok=0 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Read the output in order: score 0/10, and <code>skipping: no hosts matched</code>. The playbook does nothing at all because <code>hosts: webservers</code> hits no group. Real Ansible warns about exactly this (a host pattern that matches nothing makes the play skip). You found the first bug before reading a single line of <code>tasks</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The grader points at what is wrong</div><div class="lz-nsub">Each FAIL line has a reason after the &lt;- sign. Read the reason before you open a file.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The simulation shows the real order</div><div class="lz-nsub">One changed/ok line per task. Run 2 matters most: it measures "is running again calm".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fix ONE group of bugs, run again, commit</div><div class="lz-nsub">One PR, one idea. The second bug often shows only after the first is cleaned up.</div></div></div>
</div>

<h3>Three-level hints</h3>
<p>Only read level 1 after being stuck for 15 minutes. Each level is more concrete than the last.</p>
<h4>Level 1 — a direction to think</h4>
<ul>
<li>PR 1: what is the group called in the inventory? Which <code>app_port</code> value is winning, and why does <code>host_vars</code> not win? On a blank Ubuntu, does the folder the nginx task writes into exist yet?</li>
<li>PR 2: which task says "<em>do</em> this" instead of "the host must <em>be</em> like this"? What does it do when run a second time?</li>
<li>PR 3: when does nginx need a reload? When the site file just changed, or on every playbook run?</li>
<li>PR 4: if port 22 is closed the moment ufw turns on, who is left outside the gate? And which file does sshd read first?</li>
</ul>
<h4>Level 2 — tools to use</h4>
<ul>
<li>PR 1: the play's <code>vars:</code> beats both <code>group_vars</code> and <code>host_vars</code>. For a variable used in a template but defined nowhere, read the error message to learn its name. The folder <code>/etc/nginx/conf.d</code> exists only after nginx is installed, so an <code>ansible.builtin.apt</code> task (<code>name: nginx</code>, <code>state: present</code>, <code>update_cache: true</code>) must come <em>before</em> the task that writes the site file.</li>
<li>PR 2: <code>ansible.builtin.user</code> replaces <code>useradd</code>; <code>ansible.builtin.lineinfile</code> replaces <code>echo ... &gt;&gt;</code>. If the file does not exist yet, <code>lineinfile</code> needs <code>create: true</code>.</li>
<li>PR 3: <code>notify:</code> on the task that changes the file, a <code>handlers:</code> block at the same level as <code>tasks:</code>, a handler name identical to the text in <code>notify</code>. The module that reloads a service is <code>ansible.builtin.service</code> with <code>state: reloaded</code>.</li>
<li>PR 4: <code>community.general.ufw</code> has three kinds of job: rules (<code>rule</code>, <code>port</code>, <code>proto</code>), defaults (<code>default</code>, <code>direction</code>), on/off (<code>state</code>). <code>ansible.builtin.meta: flush_handlers</code> runs handlers right now. <code>ansible.builtin.command</code> runs <code>sshd -T</code>; <code>register</code> keeps the result.</li>
</ul>
<h4>Level 3 — close to the solution</h4>
<ul>
<li>PR 1: <code>hosts: web</code>; delete the play's <code>vars:</code> block; add <code>server_name: labflow.example.test</code> to <code>group_vars/web.yml</code>; add an <code>apt</code> task that installs nginx right before the task <code>Install the nginx site</code>.</li>
<li>PR 2: <code>user</code> with <code>name</code> and <code>shell</code>; <code>lineinfile</code> with <code>path</code>, <code>regexp: "^APP_ENV="</code>, <code>line</code>, <code>create: true</code>. The remaining <code>Restart nginx</code> task is temporarily changed to <code>ansible.builtin.shell</code> so every name is full; PR 3 deletes it.</li>
<li>PR 3: delete the <code>Restart nginx</code> task; add <code>notify: Reload nginx</code> to the task that installs the site; add a handler named <code>Reload nginx</code>.</li>
<li>PR 4: ufw order: allow 22, allow the web ports, set <code>default: deny</code>, and only then <code>state: enabled</code>. Name the drop-in <code>01-labflow-hardening.conf</code> with <code>validate: /usr/sbin/sshd -t -f %s</code> and <code>notify: Reload ssh</code>. Close with <code>flush_handlers</code>, <code>command: /usr/sbin/sshd -T</code> with <code>changed_when: false</code>, then <code>assert</code>; both of the last two tasks carry <code>when: not ansible_check_mode</code> (the reason is in “The real run”). Write the condition with <code>| map('lower')</code> as in 7.5, because the letter case of <code>sshd -T</code> output can differ between OpenSSH versions.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>How it is checked</th><th>Points</th></tr></thead>
<tbody>
<tr><td>C1 <code>hosts:</code> hits at least one host</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C2 both runs have no FAILED and no UNREACHABLE</td><td>grade.mjs (simulation)</td><td>1</td></tr>
<tr><td>C3 second run <code>changed=0</code></td><td>grade.mjs (simulation) <strong>and</strong> you read <code>.sim-host/etc/labflow.env</code> and see only one line</td><td>2</td></tr>
<tr><td>C4 handlers: nginx and ssh reloaded once on run 1, never on run 2</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C5 the nginx site uses the port from <code>host_vars</code></td><td>grade.mjs reads the nginx file on the fake host (the file is written only once nginx is installed)</td><td>1</td></tr>
<tr><td>C6 <code>passwordauthentication no</code> in force</td><td>grade.mjs (simulated sshd -T)</td><td>1</td></tr>
<tr><td>C7 ufw on, port 22 open, never lost the way in</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C8 every task uses a full module name</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C9 an <code>assert</code> proves it after the change</td><td>grade.mjs (looks for the string); you read for yourself: the assert stands after the task that writes the drop-in. Remember it only proves the file order and the merged value on disk; whether the running sshd has loaded it is proved by the handler and by the refused password login</td><td>1</td></tr>
</tbody>
</table>
<p>If each PR records all three lines (what changed, evidence, way back), give yourself one more point for attitude. It is not in the grader, because a machine cannot read your habits.</p>

<h3>Four traps in the lab</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — the play's <code>vars:</code> overrides <code>host_vars</code>.</strong> You edit <code>host_vars/iac-web.yml</code> to port 4000 but the host still runs 3000, because someone left <code>vars: app_port: 3000</code> right under <code>become</code>. The play level ranks higher than host_vars. Try putting that line back into the fixed version:</p></div>
<div class="out"># put "vars: app_port: 3000" back under the play
PASS  C1 the play matches at least one host
PASS  C2 both runs finish without FAILED or UNREACHABLE
PASS  C3 second run changes nothing
PASS  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2
FAIL  C5 the nginx site proxies to the port from host_vars  &lt;- nginx file says 3000, host_vars says 4000
PASS  C6 sshd effective: passwordauthentication no
PASS  C7 firewall on, SSH allowed, never locked out
PASS  C8 every task uses a fully qualified module name
PASS  C9 an assert proves passwordauthentication no after the change
9/10 points
exit=1</div>
<p>Score 9/10, only C5 is red, and <strong>the bug shows up nowhere else</strong>: both runs stay green, no task reports an error. Ansible does not know which port you "meant". How to avoid it: put variables that the deployer may change in <code>group_vars</code>/<code>host_vars</code> (or in a role's <code>defaults</code>, chapter 8), not in the play's <code>vars:</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the <code>70-</code> drop-in loses to <code>50-cloud-init.conf</code>.</strong> sshd reads the files in <code>sshd_config.d</code> in name order and takes the first value of each keyword. Rename your drop-in to <code>70-labflow.conf</code> and keep everything else:</p></div>
<div class="out">PASS  C1 the play matches at least one host
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- FAILED  Prove password login is off  =&gt; Assertion failed: 'passwordauthentication no' in sshd_effective.stdout_lines | map('lower')
FAIL  C3 second run changes nothing  &lt;- run 2 recap: changed=0, failed=1, unreachable=0
PASS  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2
PASS  C5 the nginx site proxies to the port from host_vars
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes, permitrootlogin no
PASS  C7 firewall on, SSH allowed, never locked out
PASS  C8 every task uses a fully qualified module name
PASS  C9 an assert proves passwordauthentication no after the change
6/10 points
exit=1
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
permitrootlogin no
exit=0</div>
<p>Look closely: C4 and C7 stay green, the file is written, the handler runs, <code>validate</code> passes. Only the <code>assert</code> (and C6) catches it: <code>sshd -T</code> still says <code>passwordauthentication yes</code>. "Written" is not "in force". Real Ubuntu 24.04 gives exactly this result: the section “The real run” below runs the <code>70-</code> case with real Ansible, the assert goes red and <code>sshd -T</code> still says <code>yes</code>. This really happened on the VPS of this very website (see "With cuongthai.com" below), so the assert at the end is not decoration.</p>
<p><strong>What this assert proves, and what it does not.</strong> <code>sshd -T</code> prints the configuration <em>read from the files on disk</em> (Include files too), merged by the "first value wins" rule; it does not ask the running sshd process. So the assert proves two things: the file order is right (<code>01-</code> comes before <code>50-cloud-init</code>) and the merged value is <code>no</code>. Whether the running sshd has loaded the new configuration is a different question: the <code>Reload ssh</code> handler takes care of it, and the final proof is the password login being refused. Because <code>sshd -T</code> does not depend on the process, putting the assert before or after <code>flush_handlers</code> gives the same result; the lab puts it after only to read in a natural order: change the file, reload, then check.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — without <code>notify</code>, everything stays "green".</strong> Delete <code>notify: Reload nginx</code> from the task that installs the site, then change the port in <code>host_vars</code> from 4000 to 5000 and run again on the old fake host (<code>--keep</code>):</p></div>
<div class="out"># the nginx task loses its notify, then the port changes
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=12 changed=1 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>
<p>Run 1 writes the new file (<code>changed  Install the nginx site</code>) but <strong>there is no handler line</strong>, and run 2 says <code>changed=0</code>. The file on disk says port 5000; the running nginx process keeps its old configuration. There is no error to read. The grader notices because C4 checks the reload events; you only notice by asking the running process, not the file.</p>
<p><strong>Which command asks the process?</strong> Do not ask the file: <code>cat</code>, <code>grep</code>, and even <code>nginx -T</code> all read the file on disk. Send a real request through nginx, or ask the operating system which ports nginx listens on. Below is a real run in an Ubuntu 24.04 container (nginx 1.24, real Ansible): the app listens on port 4000, then moves to 5000 through exactly the task that has no <code>notify</code>:</p>
<div class="out"># the app listens on 4000, nginx proxies to 4000
$ curl -s -w ' [HTTP %{http_code}]&#92;n' -H 'Host: labflow.example.test' http://127.0.0.1/
app on 4000
 [HTTP 200]

# the app moves to 5000; the playbook task has NO notify, so nobody reloads nginx
$ ansible-playbook site.yml -e app_port=5000
  changed: [iac-web]
  iac-web                    : ok=9    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
$ grep proxy_pass /etc/nginx/conf.d/labflow.conf     # the FILE
        proxy_pass http://127.0.0.1:5000;
$ nginx -T 2&gt;/dev/null | grep proxy_pass            # nginx -T also reads the FILE
        proxy_pass http://127.0.0.1:5000;
$ curl -s -w ' [HTTP %{http_code}]&#92;n' -H 'Host: labflow.example.test' http://127.0.0.1/
&lt;html&gt;
&lt;head&gt;&lt;title&gt;502 Bad Gateway&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
&lt;center&gt;&lt;h1&gt;502 Bad Gateway&lt;/h1&gt;&lt;/center&gt;
&lt;hr&gt;&lt;center&gt;nginx/1.24.0 (Ubuntu)&lt;/center&gt;
&lt;/body&gt;
&lt;/html&gt;
 [HTTP 502]

$ nginx -s reload      # what the handler would have done
2026/12/09 06:36:16 [notice] 6439#6439: signal process started
$ curl -s -w ' [HTTP %{http_code}]&#92;n' -H 'Host: labflow.example.test' http://127.0.0.1/
app on 5000
 [HTTP 200]</div>
<p>The file and <code>nginx -T</code> both say 5000, but a <code>curl</code> through nginx returns <strong>502</strong>: nginx still connects to port 4000, where nothing listens any more. Only after <code>nginx -s reload</code> (what the handler would have done) does it return 200. In this lab <code>app_port</code> is the port of the <em>application behind nginx</em>, and nginx always listens on port 80, so the test is a <code>curl</code> through nginx. If what you changed is the port nginx listens on (<code>listen</code>), ask the operating system: <code>ss -ltnp | grep nginx</code> on the VM (needs sudo to show the process name) or <code>curl -sI http://127.0.0.1:5000</code>; the new port has a listener only after nginx reloads.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling ufw before opening port 22.</strong> Delete the task "Allow SSH before anything gets blocked" from the fixed version:</p></div>
<div class="out"># delete the "Allow SSH" task
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
changed  Allow the web ports (80)
changed  Allow the web ports (443)
ok       Deny all other incoming traffic
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
(handlers not run, they were waiting: Reload nginx)
recap: ok=1 changed=7 unreachable=1 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
UNREACHABLE  Allow the web ports (80)  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=5 changed=0 unreachable=1 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Run 1 stops with <code>UNREACHABLE</code> right at the task that enables the firewall, and the line <code>(handlers not run, ...)</code> says the waiting handler was abandoned (the lesson of 7.2). Run 2 reports that it can no longer connect: the host has locked itself out.</p>
<p><strong>The fake host simplifies this spot.</strong> The default rules of a real ufw accept packets that belong to an open (ESTABLISHED) connection, so the SSH session Ansible is already using usually survives, run 1 may finish, and the lock-out shows only on a <em>new connection</em>: run 2, or an SSH window you have just opened. So to test whether you are locked out, the second SSH window must be opened <em>fresh after ufw is enabled</em>; a window opened earlier only proves the old session is alive. Once you are really locked out, you need the provider's console (VNC/serial) to get in and repair it.</p>

<h3>The real run on a VM</h3>
<p>When the grader says 10/10, take exactly those files to the Ubuntu VM from lesson 0.1. Change <code>ansible_host</code> in <code>inventory.yml</code> to your VM's IP and put an SSH key for <code>deploy</code> in place (see 7.5).</p>
<p><strong>A sudo prerequisite.</strong> The play has <code>become: true</code> and <code>deploy</code> is an ordinary user, so Ansible runs <code>sudo</code> for you and nobody is there to type a password. <code>deploy</code> therefore needs passwordless sudo (NOPASSWD) on the VM, for example a file created with <code>sudo visudo -f /etc/sudoers.d/deploy</code> holding exactly one line, <code>deploy ALL=(ALL) NOPASSWD:ALL</code> (only do this on a throwaway VM). Without it the play stops at the first task with <code>Missing sudo password</code>. The alternative: add <code>--ask-become-pass</code> (short form <code>-K</code>) to every <code>ansible-playbook</code> command and type the sudo password each time.</p>
<p><strong>Before the first run, edit two values in <code>group_vars/web.yml</code>.</strong> (1) <code>ssh_allow_users</code>: also add the account your VM tool logs in with (<code>ubuntu</code> for Multipass, <code>vagrant</code> for Vagrant), as in 7.5. The drop-in writes <code>AllowUsers</code>, so an account missing from the list is refused after the reload, and <code>multipass shell</code>, <code>multipass exec</code> or <code>vagrant ssh</code> stops working. (2) <code>admin_key</code>: replace the fake string with your real public key (<code>~/.ssh/iac_lab.pub</code>), otherwise <code>opsadmin</code> exists but nobody can log in as it. The Vagrant VM has no <code>deploy</code> account: create it first as in 7.5. Take a snapshot (lesson 0.1) before you run.</p>
<p><strong>Keep a second SSH window open for the whole first run</strong> so you have a place to repair things if the sshd step goes wrong. But do not take it as proof that you are not locked out: a real ufw usually lets an open connection live on. The right test is to open one more <em>new</em> SSH connection after ufw is enabled.</p>
<pre><code class="language-bash"># the full ansible package already ships ansible.posix and community.general
ansible-inventory -i inventory.yml --graph
ansible-playbook site.yml --syntax-check
# blank host: run for real, twice (--check stops midway on a blank host, see the real output below)
ansible-playbook site.yml
ansible-playbook site.yml
# built host: see which files still differ
ansible-playbook site.yml --check --diff
# from a NEW window, after ufw is on: try a password login, offering no key
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password deploy@IP_OF_THE_VM</code></pre>
<h4>Real Ansible on Ubuntu 24.04: what was run</h4>
<p>The authoring machine started a blank Ubuntu 24.04 container (Docker), installed real ansible-core with pip, and ran the reference playbook. The test version is generated by <code>real/make-test.mjs</code> from <code>solution/site.yml</code> itself and drops only what a container cannot run: the ufw tasks, the two handlers, <code>flush_handlers</code>, and <code>become</code> (the container is already root). The rest is real code: <code>apt</code>, <code>user</code>, <code>authorized_key</code>, <code>lineinfile</code>, two <code>template</code> tasks (one with <code>validate: /usr/sbin/sshd -t -f %s</code>), <code>command: sshd -T</code>, <code>assert</code>. The container's <code>sshd_config</code> holds just the <code>Include</code> line, plus a <code>50-cloud-init.conf</code> with <code>PasswordAuthentication yes</code>, the same conditions as the fake host.</p>
<div class="out">$ . /etc/os-release; echo $PRETTY_NAME
Ubuntu 24.04.5 LTS
$ ansible --version | head -1
ansible [core 2.21.7]
$ ls /etc/nginx
ls: cannot access '/etc/nginx': No such file or directory

$ ansible-playbook site.yml --syntax-check
playbook: site.yml

$ ansible-playbook site.yml --check --diff     # blank machine
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
changed: [iac-web]
TASK [Install the admin key] ***************************************************
fatal: [iac-web]: FAILED! =&gt; {"changed": false, "msg": "Either user must exist or you must provide full path to key file in check mode"}
iac-web                    : ok=2    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   

$ ansible-playbook site.yml     # run 1
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
changed: [iac-web]
TASK [Install the admin key] ***************************************************
changed: [iac-web]
TASK [Mark the environment] ****************************************************
changed: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
changed: [iac-web]
TASK [Install the nginx site] **************************************************
changed: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
changed: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
ok: [iac-web] =&gt; {
    "msg": "All assertions passed"
}
iac-web                    : ok=9    changed=6    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   

$ ansible-playbook site.yml     # run 2
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
ok: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
ok: [iac-web] =&gt; {
    "msg": "All assertions passed"
}
iac-web                    : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   

$ ansible-playbook site.yml --check --diff     # machine already built
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
ok: [iac-web]
TASK [Read the effective SSH settings] *****************************************
skipping: [iac-web]
TASK [Prove password login is off] *********************************************
skipping: [iac-web]
iac-web                    : ok=7    changed=0    unreachable=0    failed=0    skipped=2    rescued=0    ignored=0   

$ ansible-playbook site-noguard.yml --check --diff     # same, without 'when: not ansible_check_mode'
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
ok: [iac-web]
TASK [Read the effective SSH settings] *****************************************
skipping: [iac-web]
TASK [Prove password login is off] *********************************************
fatal: [iac-web]: FAILED! =&gt; {
    "msg": "Assertion failed"
}
iac-web                    : ok=7    changed=0    unreachable=0    failed=1    skipped=1    rescued=0    ignored=0   

$ sshd -T | grep -E '^(passwordauthentication|permitrootlogin|allowusers)'
permitrootlogin no
passwordauthentication no
allowusers deploy
allowusers opsadmin

$ rm /etc/ssh/sshd_config.d/01-labflow-hardening.conf; ansible-playbook site-70.yml     # drop-in named 70-
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
changed: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
fatal: [iac-web]: FAILED! =&gt; {
    "msg": "Assertion failed"
}
iac-web                    : ok=8    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   
$ ls /etc/ssh/sshd_config.d; sshd -T | grep passwordauthentication
50-cloud-init.conf
70-labflow.conf
passwordauthentication yes

$ rm /etc/ssh/sshd_config.d/*-labflow*.conf; ansible-playbook site-force.yml --check     # command forced to run in check mode, drop-in not on disk yet
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
changed: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
fatal: [iac-web]: FAILED! =&gt; {
    "msg": "Assertion failed"
}
iac-web                    : ok=8    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   </div>
<p>Read the output in order:</p>
<ol>
<li><strong>A blank host has no <code>/etc/nginx</code></strong> (the first <code>ls</code> line). The <code>apt</code> task is therefore real work, not decoration.</li>
<li><strong><code>--check --diff</code> on the blank host stops at "Install the admin key"</strong> with <code>Either user must exist or you must provide full path to key file in check mode</code>. In check mode the <code>user</code> task only <em>reports</em> that it would create the account; it does not create it, so a later task that needs that account has nothing to preview. Conclusion: <code>--check</code> cannot preview the whole playbook on a host that is not built yet. Use it as the "which files still differ" check on a built host.</li>
<li><strong>Real run 1 is <code>changed=6</code>, run 2 is <code>changed=0 failed=0</code>.</strong> This is idempotency measured with real Ansible, not with the simulation. <code>validate</code> passes, the assert is green.</li>
<li><strong><code>--check --diff</code> on the built host: <code>changed=0</code> and two <code>skipping</code> tasks.</strong> Those two are <code>sshd -T</code> and the assert, skipped thanks to <code>when: not ansible_check_mode</code>. The <code>site-noguard.yml</code> run (same playbook, the two <code>when</code> lines removed) shows why they are needed: the <code>command</code> task is skipped under <code>--check</code>, the variable <code>sshd_effective</code> is just a "skipped" result without <code>stdout_lines</code>, and the assert goes red with <code>Assertion failed</code>. That is a false failure caused by check mode, not a problem on the host. Forcing the <code>command</code> to run in check mode (<code>check_mode: false</code>) does not save you on a new host either. The last block of the output is that case really run (<code>site-force.yml</code>, drop-in not on disk yet): the <code>command</code> runs, but check mode does not write the drop-in, so <code>sshd -T</code> still says <code>yes</code> and the assert still goes red. The right fix is <code>when: not ansible_check_mode</code> on both tasks.</li>
<li><strong><code>sshd -T</code> prints <code>allowusers</code> as separate lines</strong> (<code>deploy</code>, <code>opsadmin</code>), while <code>passwordauthentication no</code> is one line; the assert needs only that line.</li>
<li><strong>The <code>70-</code> case on real Ubuntu:</strong> after the drop-in is renamed the file is written (<code>changed</code>), but the assert goes red and <code>sshd -T</code> still says <code>passwordauthentication yes</code>. Both files sit on disk and <code>50-cloud-init.conf</code> is read first. This is the "70-" trap above, no longer a simulation.</li>
</ol>
<p>One more thing check mode does not catch. Try making the <code>template</code> module write into a folder that does not exist:</p>
<div class="out">$ ansible-playbook nodir.yml --check --diff
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Write a file into /etc/no-such-dir] **************************************
changed: [iac-web]
iac-web                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   

$ ansible-playbook nodir.yml
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Write a file into /etc/no-such-dir] **************************************
fatal: [iac-web]: FAILED! =&gt; {"changed": false, "checksum": "cab91771632193b3328e8d011b138362495f6290", "msg": "Destination directory /etc/no-such-dir does not exist"}
iac-web                    : ok=1    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   </div>
<p><code>--check</code> says <code>changed</code> (looks fine) while the real run is <code>FAILED</code> with <code>Destination directory ... does not exist</code>. This is also the error the starting playbook hits on a blank host when nginx is missing. The lesson: a green <code>--check</code> does not guarantee a green real run, which is why the lab asks for two real runs and a read of the recap.</p>
<div class="callout warn"><p><strong>Not run in this lesson — on your VM you should see:</strong> <code>--graph</code> lists <code>iac-web</code> under the group <code>web</code>; <code>--syntax-check</code> reports no error; the first real run has many <code>changed</code> and <strong>real ufw, the handlers reloading nginx and ssh through systemd, and <code>become</code> through sudo</strong> all work (these are the parts the container did not try); on the second run the last line has <code>changed=0</code>; a later <code>--check --diff</code> gives <code>changed=0</code> and skips the last two tasks; the final <code>ssh</code> command is refused because the host no longer accepts passwords. The page <a href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html">Validating tasks: check mode and diff mode</a> describes check mode. <strong>Done when:</strong> the second run shows <code>changed=0 failed=0 unreachable=0</code>; a <em>new</em> SSH connection, opened after ufw is on, still gets in; and the password login is refused. If any of the three fails, write "not yet" with the output; do not write "done".</p></div>

<h3>How it works at a company</h3>
<ul>
<li><strong>Taking over someone else's playbook is everyday work.</strong> On an outsourcing project you rarely write from a blank page; you inherit the client's repo or your predecessor's. This lab's routine is the real one: measure first (run twice, read the recap), fix in small PRs, prove with output, and only then touch the real host.</li>
<li><strong>A PR with evidence.</strong> The PR description attaches an excerpt of <code>--check --diff</code> (if available) and the recap of the second run, and the reviewer reads them before reading the code. Reviewing an infrastructure change is like reviewing a prescription: look at what it intends to do and the evidence that it did it.</li>
<li><strong>Second run <code>changed=0</code> is an automatic gate.</strong> The CI pipeline runs the playbook twice on a test host and fails if the second run still has <code>changed</code>. A linter (static check) such as <a href="https://ansible.readthedocs.io/projects/lint/">ansible-lint</a> catches more, such as short module names or <code>shell</code> used in the wrong place.</li>
<li><strong>Keep the target narrow.</strong> When running against prod, limit it with <code>--limit</code> or a dedicated group. The AWS S3 incident of February 2017 began when a member of the S3 team ran an established procedure meant to remove a small number of servers and one input was entered incorrectly, so more servers were removed than intended (<a href="https://aws.amazon.com/message/41926/">AWS's message</a>). The lesson applies to Ansible: a host pattern is a parameter, so check it before you press enter.</li>
<li><strong>No hand edits.</strong> If someone SSHes in to change one line "to be quick", the next playbook run either overwrites it or (worse) never sees it. Every change goes through the repo. Knight Capital in 2012, according to public analyses, ran into a major incident when one of a group of servers did not receive the same deployment as the others. I have no official page I can read for this case, so I only state the idea qualitatively: infrastructure that differs host by host is exactly what a playbook run on a regular basis exists to prevent.</li>
<li><strong>A DevOps intern's first week.</strong> Common jobs: being asked to re-run a playbook on staging and read the recap; being handed a <code>shell</code> task in the repo and turning it into a module; being given a "ran it but the host did not change" report and finding why (usually variable order or a handler that never ran). The skills of this lab are exactly those jobs.</li>
<li><strong>Attacker's corner: the playbook repo is the key to the whole fleet.</strong> A playbook runs with high privilege (<code>become: true</code>) on every host in the inventory, so anyone who can edit the repo has root everywhere. Hence: protect the main branch, require review, never run a playbook against prod from a personal laptop, and keep secrets in Vault (chapter 8), not in the repo.</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher).</strong> "You run a playbook twice and the second run still says <code>changed=3</code>. What do you think and what do you do?"</p>
<ul>
<li><em>Model answer:</em> three tasks are not idempotent. I look at which lines say <code>changed</code> on the second run; usually it is <code>shell</code>/<code>command</code> running unconditionally or <code>echo &gt;&gt;</code> bloating a file. I replace them with a module that compares first and changes second (<code>lineinfile</code>, <code>user</code>, <code>template</code>), or add <code>creates</code> when a command is unavoidable.</li>
<li><em>Follow-up:</em> "Why not add <code>changed_when: false</code> to be quick?" — because that only hides the number; the change still happens every time, and the report no longer tells the truth.</li>
<li><em>Common mistake:</em> answering "running it again does no harm", or using <code>changed_when: false</code> as the default fix.</li>
</ul>
<p><strong>Question 2 (fresher).</strong> "I set <code>app_port</code> in <code>host_vars</code> but the host still uses another value. Why?"</p>
<ul>
<li><em>Model answer:</em> variable precedence. The play's <code>vars:</code>, <code>--extra-vars</code> and a few other levels override <code>host_vars</code>. I find which level sets that other value, then move the value to a single place.</li>
<li><em>Follow-up:</em> "Where should a playbook's users put variables they may change?" — in a role's <code>defaults</code> or in <code>group_vars</code>, because a low level is easy to override on purpose.</li>
<li><em>Common mistake:</em> blaming Ansible, or switching to <code>--extra-vars</code> and then forgetting about it.</li>
</ul>
<p><strong>Question 3 (1–2 years).</strong> "How do you enable ufw on a remote host without locking yourself out?"</p>
<ul>
<li><em>Model answer:</em> open the SSH port first, set the default deny second, enable last; keep a second SSH session open; use a guard (an assert) at the top of the play that stops if the connecting user is not on the allowed list.</li>
<li><em>Follow-up:</em> "If Docker publishes a port, can ufw block it?" — not reliably, because Docker adds its own rules (see the ufw lesson in deploy-vps 12.3).</li>
<li><em>Follow-up:</em> "<code>sshd -T</code> already says <code>passwordauthentication no</code>, so has the running sshd turned passwords off?" — not necessarily: <code>sshd -T</code> prints the configuration read from the files on disk and does not ask the running process. It proves the file order and the merged value. Whether the process has loaded it is proved by the reload handler, then by a password login that is really refused.</li>
<li><em>Common mistake:</em> enabling first and thinking about the port later; changing the SSH port in the ufw rule without changing the port sshd actually listens on.</li>
</ul>
<p><strong>Question 4 (3+ years).</strong> "You inherit someone's playbook and do not dare to run it against prod. What is your process?"</p>
<ul>
<li><em>Model answer:</em> read first, lint, run <code>--check --diff</code> on staging, run twice on a test host that looks like prod and read the recap, fix in small PRs, run prod with <code>--limit</code> on a single host first, and have the way back written in advance (fix forward, not only revert).</li>
<li><em>Follow-up:</em> "Is <code>--check</code> always right?" — no: tasks that run commands (<code>shell</code>, <code>command</code>) are skipped, so a later task that reads their result breaks. This lab's own playbook falls into that trap: <code>sshd -T</code> and the <code>assert</code> must carry <code>when: not ansible_check_mode</code>, or the assert goes red because <code>sshd_effective</code> has no <code>stdout_lines</code>. Besides, on a blank host <code>authorized_key</code> stops because the account is not created yet, and a <code>template</code> into a missing folder still says <code>changed</code> while the real run fails.</li>
<li><em>Common mistake:</em> treating <code>--check</code> as sufficient evidence, or running straight against the whole inventory.</li>
</ul>

<h3>With cuongthai.com: when it is worth it</h3>
<p>Today cuongthai.com runs on one VPS that was built by hand plus scripts. What this lab's playbook does (SSH, ufw, nginx) is part of that "hand-built infrastructure". Two real incidents of this site are exactly two of the traps above:</p>
<ul>
<li>An sshd drop-in named <code>70-</code> lost to <code>50-cloud-init</code>: the file was written but not in force. The "70-" trap above is a simulation of this, and an <code>assert</code> on <code>sshd -T</code> is what should have caught it.</li>
<li>The script <code>deploy-nha.sh</code> "has never deployed a change to nginx", because the nginx configuration is a bind mount (a folder from the server attached into the container) that lives outside the Docker image. It is in the same family as the missing-<code>notify</code> trap: the change is in the repo while the running host keeps the old configuration. Lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a> already went deeper into this.</li>
</ul>
<p>When is one VPS plus a script still enough? When one person touches the host, the host rarely has to be rebuilt, and you can remember everything you changed by hand. When is a playbook worth it? When you need a second host (staging, or rebuilding after an incident), when a second person starts touching the VPS, or when you have once had to guess "what did I change on this host last time". The cost: writing and keeping the playbook true to reality, plus a test host to check the second run.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add a <code>--check</code> mode to <code>twice.mjs</code>: work out which tasks would be <code>changed</code> without writing anything to the fake host. Then use it to find a <code>shell</code> task that a real <code>--check</code> would skip.</li>
<li>Add criterion C10 to <code>grade.mjs</code>: no task uses <code>command</code>/<code>shell</code> other than <code>sshd -T</code>. Then add a legitimate <code>shell</code> task with <code>creates</code> and decide whether your grader should let it pass.</li>
<li>On a real VM: run <a href="https://ansible.readthedocs.io/projects/lint/">ansible-lint</a> on <code>site.yml</code> and write down every warning your grader did not catch.</li>
</ul>

<h3>🛠 Project milestone 7</h3>
<p>Work on the topic you registered in Section 0 (<strong>LabFlow infrastructure as code</strong> or your own topic). Milestone 7 turns a "blank Ubuntu host" into a "configured web host, provably". Milestone 8 will turn this playbook into a role, hide the secrets and deploy Docker Compose.</p>
<h3>✅ Required for the milestone</h3>
<ol>
<li><code>inventory.yml</code>, <code>group_vars/</code> and <code>host_vars/</code> for at least one VM of yours (from lesson 0.1).</li>
<li><code>site.yml</code> does it all: creates an admin account with a public key, an SSH drop-in named <code>01-…</code> with <code>validate</code>, ufw in the right order, at least one template with per-host variables, a handler, and an <code>assert</code> proof using <code>sshd -T</code>.</li>
<li>The output of the second run on the real VM shows <code>changed=0</code> (paste the recap into <code>docs/ket-qua-7.md</code>), plus the password-login test being refused.</li>
<li><code>docs/ket-qua-7.md</code> records at least three bugs you hit on the way (the bug, how you found it, how you fixed it).</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>A clean <code>ansible-lint</code> run, or a guard at the top of the play that refuses to run when <code>ansible_user</code> is <code>root</code>.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table>
<thead><tr><th>Topic</th><th>The web host you build at this milestone</th></tr></thead>
<tbody>
<tr><td>LabFlow infrastructure as code (the course's sample topic)</td><td>An nginx web host for the lab-booking system, proxying to API port 4000</td></tr>
<tr><td>University library</td><td>An nginx web host for the book search page, proxying to the app port; a separate admin account for the librarian</td></tr>
<tr><td>Boarding house / dormitory management</td><td>An nginx web host for the rent-collection report page; only ports 80 and 443 open to the outside</td></tr>
<tr><td>Online course platform</td><td>An nginx web host for the learning site; a separate <code>server_name</code> variable for each environment</td></tr>
<tr><td>Food delivery for several restaurants</td><td>An nginx web host for the ordering page; the <code>assert</code> guard also checks that the app port is exactly as declared</td></tr>
<tr><td>Self-chosen topic</td><td>Do the four requirements above for any web service of yours; if one does not fit, write in the README which part of your topic practises that skill instead</td></tr>
</tbody>
</table>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone</li><li><code>docs/ket-qua-7.md</code> with the second-run recap and the password test</li></ul>
<p><strong>Done when:</strong> on a fresh VM (with or without nginx, the playbook installs it; <code>deploy</code> has passwordless sudo or you add <code>--ask-become-pass</code>), from the repo, one <code>ansible-playbook site.yml</code> builds the host; the second run is <code>changed=0</code>; the <code>assert</code> is green; <code>git log -p</code> contains no real secret. If you have no VM yet, write "not run on a real host" in the README; do not claim it is done.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<h4>PR 1 — Right host, right variables</h4>
<p>Change <code>hosts: webservers</code> to <code>hosts: web</code>. Make only that edit, then run again:</p>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
FAILED  Install the nginx site  =&gt; 'server_name' is undefined
recap: ok=0 changed=3 unreachable=0 failed=1 skipped=0
--- run 2
FAILED  Create the admin user  =&gt; useradd: user 'opsadmin' already exists (rc=9)
recap: ok=0 changed=0 unreachable=0 failed=1 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Now the playbook runs and exposes a new bug: the template mentions the variable <code>server_name</code>, which is not defined (run 1 stops at the nginx task), and run 2 stops at the very first task because <code>useradd</code> cannot be run again. This is the "the second bug only shows after the first is cleaned up" effect. Continue PR 1: delete the two <code>vars:</code> lines of the play, and add the variable to <code>group_vars/web.yml</code>:</p>
<pre><code class="language-yaml"># site.yml: delete these two lines (the play's vars: beats host_vars)
#   vars:
#     app_port: 3000
# group_vars/web.yml: add this line
server_name: labflow.example.test</code></pre>
<p>Run again. The variable bug is gone, but the next one shows at once:</p>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
FAILED  Install the nginx site  =&gt; Destination directory /etc/nginx/conf.d does not exist
recap: ok=0 changed=3 unreachable=0 failed=1 skipped=0
--- run 2
FAILED  Create the admin user  =&gt; useradd: user 'opsadmin' already exists (rc=9)
recap: ok=0 changed=0 unreachable=0 failed=1 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>A blank Ubuntu host has no nginx, so the folder <code>/etc/nginx/conf.d</code> does not exist, and <code>template</code> does not create the parent folder of <code>dest</code>, so it stops. Real Ansible reports exactly this (see the real output in “The real run”). A lenient fake host that has nginx pre-installed and creates folders on its own would hide this bug; this lab's fake host starts from a blank Ubuntu. Add a task that installs nginx <em>before</em> the task that writes the site:</p>
<pre><code class="language-yaml"># site.yml: new task, placed right BEFORE "Install the nginx site"
- name: Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
  ansible.builtin.apt:
    name: nginx
    state: present
    update_cache: true</code></pre>
<div class="out">PASS  C1 the play matches at least one host
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
FAIL  C3 second run changes nothing  &lt;- run 2 recap: changed=0, failed=1, unreachable=0
FAIL  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2  &lt;- run 1 events: [nginx:restarted], run 2 events: []
PASS  C5 the nginx site proxies to the port from host_vars
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes
FAIL  C7 firewall on, SSH allowed, never locked out  &lt;- ufw on=true, allow=[]
FAIL  C8 every task uses a fully qualified module name  &lt;- short names: shell, shell, shell
FAIL  C9 an assert proves passwordauthentication no after the change  &lt;- no assert task checks sshd -T output
2/10 points
exit=1</div>
<p>Score 2/10: C1 and C5 are green. You have cleaned the variables and the nginx part. Port 4000 reached the nginx file.</p>
<h4>PR 2 — Modules instead of shell</h4>
<p>Replace the two tasks that use <code>shell</code>. First try writing <code>lineinfile</code> and forgetting <code>create: true</code>:</p>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
FAILED  Mark the environment  =&gt; /etc/labflow.env does not exist (lineinfile needs create: true)
recap: ok=0 changed=2 unreachable=0 failed=1 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
FAILED  Mark the environment  =&gt; /etc/labflow.env does not exist (lineinfile needs create: true)
recap: ok=2 changed=0 unreachable=0 failed=1 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>The fake host behaves like the real module: when the file does not exist yet, <code>lineinfile</code> stops unless you say that creating it is allowed. Fix it:</p>
<pre><code class="language-yaml">- name: Create the admin user
  ansible.builtin.user:
    name: "{{ admin_user }}"
    shell: /bin/bash

- name: Mark the environment
  ansible.builtin.lineinfile:
    path: /etc/labflow.env
    regexp: "^APP_ENV="
    line: APP_ENV=prod
    create: true
    mode: "0644"

- name: Restart nginx
  ansible.builtin.shell: systemctl restart nginx   # temporary: PR 3 deletes it</code></pre>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
changed  Restart nginx
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=0 changed=6 unreachable=1 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
changed  Restart nginx
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=5 changed=1 unreachable=1 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<div class="out">PASS  C1 the play matches at least one host
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
FAIL  C3 second run changes nothing  &lt;- run 2 recap: changed=1, failed=0, unreachable=1
FAIL  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2  &lt;- run 1 events: [nginx:restarted], run 2 events: [nginx:restarted]
PASS  C5 the nginx site proxies to the port from host_vars
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes
FAIL  C7 firewall on, SSH allowed, never locked out  &lt;- ufw on=true, allow=[]
PASS  C8 every task uses a fully qualified module name
FAIL  C9 an assert proves passwordauthentication no after the change  &lt;- no assert task checks sshd -T output
3/10 points
exit=1</div>
<p>3/10. The second run is still red because the <code>Restart nginx</code> task is always <code>changed</code> (you can see it in run 2 of the PR 2 output), and ufw still shuts the door.</p>
<h4>PR 3 — Handler</h4>
<p>Delete the <code>Restart nginx</code> task, add <code>notify</code> to the site task and a <code>handlers</code> block:</p>
<pre><code class="language-yaml">- name: Install the nginx site
  ansible.builtin.template:
    src: labflow.conf.j2
    dest: /etc/nginx/conf.d/labflow.conf
    mode: "0644"
  notify: Reload nginx

# at the end of the play, at the same level as tasks:
  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded</code></pre>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
(handlers not run, they were waiting: Reload nginx)
recap: ok=0 changed=5 unreachable=1 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=5 changed=0 unreachable=1 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Run 1 stops at ufw (not fixed yet) and the line <code>(handlers not run, they were waiting: Reload nginx)</code> shows the handler being abandoned. A handler cannot replace fixing the root cause. On to PR 4.</p>
<h4>PR 4 — SSH and ufw without locking yourself out</h4>
<p>The full solution of <code>site.yml</code> after PR 4:</p>
<pre><code class="language-yaml">- name: Build the LabFlow web host
  hosts: web
  become: true

  tasks:
    - name: Create the admin user
      ansible.builtin.user:
        name: "{{ admin_user }}"
        shell: /bin/bash

    - name: Install the admin key
      ansible.posix.authorized_key:
        user: "{{ admin_user }}"
        key: "{{ admin_key }}"

    - name: Mark the environment
      ansible.builtin.lineinfile:
        path: /etc/labflow.env
        regexp: "^APP_ENV="
        line: APP_ENV=prod
        create: true
        mode: "0644"

    - name: Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Install the nginx site
      ansible.builtin.template:
        src: labflow.conf.j2
        dest: /etc/nginx/conf.d/labflow.conf
        mode: "0644"
      notify: Reload nginx

    - name: Allow SSH before anything gets blocked
      community.general.ufw:
        rule: allow
        port: "22"
        proto: tcp

    - name: Allow the web ports
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ public_tcp_ports }}"

    - name: Deny all other incoming traffic
      community.general.ufw:
        default: deny
        direction: incoming

    - name: Turn the firewall on
      community.general.ufw:
        state: enabled

    - name: Write the SSH drop-in
      ansible.builtin.template:
        src: 01-hardening.conf.j2
        dest: /etc/ssh/sshd_config.d/01-labflow-hardening.conf
        mode: "0644"
        validate: /usr/sbin/sshd -t -f %s
      notify: Reload ssh

    - name: Apply pending reloads now, before the proof
      ansible.builtin.meta: flush_handlers

    - name: Read the effective SSH settings
      ansible.builtin.command: /usr/sbin/sshd -T
      register: sshd_effective
      changed_when: false
      when: not ansible_check_mode

    - name: Prove password login is off
      ansible.builtin.assert:
        that:
          - "'passwordauthentication no' in sshd_effective.stdout_lines | map('lower')"
      when: not ansible_check_mode

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded

    - name: Reload ssh
      ansible.builtin.service:
        name: ssh
        state: reloaded</code></pre>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
changed  Allow SSH before anything gets blocked
changed  Allow the web ports (80)
changed  Allow the web ports (443)
ok       Deny all other incoming traffic
changed  Turn the firewall on
changed  Write the SSH drop-in
changed  [handler] Reload nginx
changed  [handler] Reload ssh
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=3 changed=12 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>
<p>Read run 1: the handlers <code>Reload nginx</code> and <code>Reload ssh</code> run at the end thanks to <code>flush_handlers</code>, before the task that reads <code>sshd -T</code>. Run 2 has no <code>changed</code> at all, and no handler line either, because no task reported a change. Remember the reason for two things that are new compared with the starting version: the <code>apt</code> task that installs nginx stands <em>before</em> the task that writes the site file (a blank host has no <code>/etc/nginx</code>), and the last two tasks (<code>sshd -T</code> and <code>assert</code>) carry <code>when: not ansible_check_mode</code>. Under <code>--check</code> the <code>command</code> task is skipped, so <code>sshd_effective</code> has no <code>stdout_lines</code> and the assert goes red; and if you force the <code>command</code> to run in check mode, the drop-in has not been written, so <code>sshd -T</code> still says <code>yes</code> and the assert still goes red. Both are false failures of check mode, and the real output in “The real run” shows both. The fake host at the end:</p>
<div class="out">$ ls .sim-host/etc/ssh/sshd_config.d
01-labflow-hardening.conf
50-cloud-init.conf
$ cat .sim-host/etc/nginx/conf.d/labflow.conf
# Managed by Ansible - do not edit by hand
server {
    listen 80;
    server_name labflow.example.test;

    location / {
        proxy_pass http://127.0.0.1:4000;
    }
}
$ cat .sim-host/etc/labflow.env
APP_ENV=prod</div>
<div class="out">PASS  C1 the play matches at least one host
PASS  C2 both runs finish without FAILED or UNREACHABLE
PASS  C3 second run changes nothing
PASS  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2
PASS  C5 the nginx site proxies to the port from host_vars
PASS  C6 sshd effective: passwordauthentication no
PASS  C7 firewall on, SSH allowed, never locked out
PASS  C8 every task uses a fully qualified module name
PASS  C9 an assert proves passwordauthentication no after the change
10/10 points
exit=0</div>
<p>The Git history, one commit per PR:</p>
<div class="out">$ git log --format=%s
pr4: ssh drop-in first, firewall in order, proof
pr3: reload nginx through a handler
pr2: user and lineinfile modules
pr1: right host group, host_vars wins, server_name defined, nginx installed
start: handed over</div>
<p>Read the YAML back with <code>js-yaml</code> to be sure the syntax is right, and that the reference solution equals the version you built through the four PRs:</p>
<div class="out">inventory.yml: web
group_vars/web.yml: app_port, admin_user, admin_key, ssh_allow_users, server_name, public_tcp_ports
host_vars/iac-web.yml: app_port
site.yml: name, hosts, become, tasks, handlers
solution/site.yml: name, hosts, become, tasks, handlers
same as final: true</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The lab is at 10/10. Run <code>node twice.mjs</code> to get a fresh fake host, then change <code>host_vars/iac-web.yml</code> to <code>app_port: 5000</code>. <em>Predict</em> which tasks will be <code>changed</code>, then run <code>node twice.mjs --keep</code> (keep the old fake host). Undo with <code>git checkout -- host_vars</code>.</li>
<li>Add <code>- 8080</code> to <code>public_tcp_ports</code> in <code>group_vars/web.yml</code>, after running <code>node twice.mjs</code> once to get a fresh fake host with the old ports. Then run <code>node twice.mjs --keep</code>. Undo.</li>
<li>Rename the drop-in to <code>70-labflow.conf</code> (change <code>dest</code>) and predict which lines of <code>grade.mjs</code> go red before you run it. Undo.</li>
<li>Delete <code>notify: Reload ssh</code>. Run <code>node grade.mjs</code>: which check goes red and why do the other checks stay green? Undo.</li>
</ol><p><strong>Done when:</strong> step 1 has only two <code>changed</code> lines in run 1 (<code>Install the nginx site</code> and <code>[handler] Reload nginx</code>) and run 2 is <code>changed=0</code>; step 2 has exactly one <code>changed</code> line, <code>Allow the web ports (8080)</code>; step 3 shows C2, C3, C6 red and a line with <code>Assertion failed</code>; step 4 shows only C4 red (9/10); finally <code>node grade.mjs</code> prints <code>10/10 points</code> again.</p></div>
<p>All four steps really run on the authoring machine. Steps 1 and 2 have matching output:</p>
<div class="out"># host_vars/iac-web.yml: app_port 4000 -&gt; 5000
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
changed  [handler] Reload nginx
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=12 changed=2 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>
<div class="out"># group_vars/web.yml: public_tcp_ports gets 8080
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
changed  Allow the web ports (8080)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=1 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Allow the web ports (8080)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=14 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Idempotent</span><span class="v">Running it once more does not change the host again; the second run must be <code>changed=0</code>.</span></div>
<div class="kv"><span class="k">Handler</span><span class="v">A task that runs at the end of the play, once, only if a task <code>notify</code>-ing it reported a change.</span></div>
<div class="kv"><span class="k">FQCN (fully qualified collection name)</span><span class="v">The form <code>namespace.collection.module</code>, so the source is never ambiguous.</span></div>
<div class="kv"><span class="k">Precedence</span><span class="v">When a variable is defined in several places the higher level wins; the play's <code>vars:</code> is above <code>host_vars</code>.</span></div>
<div class="kv"><span class="k">Drop-in</span><span class="v">A small config file dropped into <code>sshd_config.d</code>, read in name order; the first value wins.</span></div>
<div class="kv"><span class="k">Check mode</span><span class="v">The <code>--check</code> flag: work out what would change without changing it; command tasks are skipped.</span></div>
<div class="kv"><span class="k">Simulation</span><span class="v">A home-made program imitating a tool by rules from its documentation; it never replaces the real one.</span></div>
<div class="kv"><span class="k">Fix forward</span><span class="v">Add a new commit that fixes the problem instead of going back to the old version.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When you inherit a playbook, measure first: run it twice, read the recap, then fix; one idea per PR, with evidence and a way back.</li>
<li>The second run must be <code>changed=0</code>, and that number must come from the right modules, not from <code>changed_when: false</code> covering things up.</li>
<li>Put variables where the deployer can change them; the play's <code>vars:</code> overrides <code>host_vars</code> without any error.</li>
<li>A missing <code>notify</code>, or a handler that was abandoned, means "the file changed but the process does not know": you can only prove it by asking the running state.</li>
<li>Open the SSH port before enabling ufw; name the SSH drop-in <code>01-</code>; close with <code>sshd -T</code> and <code>assert</code> (they prove the file order), then the refused password login (it proves the process).</li>
<li>The grader and the simulation do not replace real Ansible, and a green <code>--check</code> does not replace a real run: you have to do the VM step and record the result yourself.</li>
</ul>

<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Ansible — Handlers</span><span class="lc-sub">When a handler runs, how many times, and what happens when a task fails midway.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Ansible — Using variables</span><span class="lc-sub">The variable precedence section: which level overrides which.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Ansible — Check mode and diff mode</span><span class="lc-sub">A dry run that changes nothing, and the tasks this mode skips.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/lineinfile_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Ansible — lineinfile module</span><span class="lc-sub">create, regexp, line: how to guarantee exactly one line in a file.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/community/general/ufw_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Ansible — ufw module</span><span class="lc-sub">rule, default, state and the warning about leftover rules.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd_config(5)</span><span class="lc-sub">The first-value rule, Include and every keyword.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">A static checker for playbooks: module names, misplaced shell, and many more rules.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS — S3 service disruption summary (02/2017)</span><span class="lc-sub">The official write-up: one mistyped input and its consequences.</span></span>
</a>
<p>Read next: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-7-quiz">7.7 — Chapter 7 quiz</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1 — Roles</a> · <a href="/roadmap/devops">DevOps roadmap</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Lab chương 7 + Mốc dự án 7</span>
<h2>Nhận một playbook dựng máy web viết vội: sửa qua bốn PR cho tới khi lần chạy thứ hai không đổi gì và máy không tự khoá mình ngoài cửa</h2>
<p class="lead">Bạn nhận repo Ansible dựng máy web LabFlow. Bên trong có nhiều lỗi cài sẵn, gom thành bốn nhóm theo bốn PR: sai nhóm máy, biến bị đè hoặc thiếu và nginx chưa được cài (PR 1); <code>shell</code> phá tính idempotent (PR 2); nginx không được nạp lại đúng lúc (PR 3); drop-in SSH đặt sai tên, ufw bật trước khi mở cổng SSH, không có bằng chứng (PR 4). Làm xong, bạn chứng minh bằng output: lần hai <code>changed=0</code>, <code>sshd -T</code> báo mật khẩu đã tắt, và máy không lúc nào bị khoá.</p>
<p><strong>Cần có:</strong> thư mục <code>iac-lab</code> của <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-0-1-lab">bài 0.1</a>, Node 22+, Git, bash hoặc zsh cho các lệnh shell (Windows: WSL2 hoặc Git Bash; các script Node chạy ở đâu cũng được). Lệnh <code>npm install</code> cần mạng một lần. Máy ảo Ubuntu (Multipass hoặc Vagrant ở bài 0.1) chỉ cần cho bước cuối, không bắt buộc để chấm.</p>
<div class="callout warn"><p><strong>Ba loại nội dung trong lab.</strong> (1) <em>Chạy thật</em> ở máy soạn (macOS arm64, Node 26.8.1 — máy bạn sẽ khác): mọi script Node, lệnh <code>git</code>, việc đọc lại tệp YAML bằng <code>js-yaml</code>; và <strong>Ansible thật</strong> (ansible-core 2.21.7 trong container Ubuntu 24.04 chạy bằng Docker; 2.22.1 trong một venv tạm trên máy soạn) cho <code>--syntax-check</code>, <code>--check</code>, hai lượt chạy và các task <code>apt</code>, <code>user</code>, <code>authorized_key</code>, <code>lineinfile</code>, <code>template</code> với <code>validate: sshd -t</code>, <code>command: sshd -T</code>, <code>assert</code> với <code>map('lower')</code>. Output thật mở đầu bằng dòng lệnh có dấu <code>$</code>. (2) <em>Mô phỏng</em>: <code>twice.mjs</code> đóng vai <code>ansible-playbook</code> chạy hai lần trên một máy giả (một thư mục); <code>grade.mjs</code> là bộ chấm tự viết, <strong>không phải</strong> ansible-lint hay Molecule. Output của chúng luôn mở đầu bằng chữ SIMULATION hoặc là điểm do bộ chấm tính. (3) <em>Chưa chạy</em>: ufw thật (không thử trong container), việc nạp lại dịch vụ qua systemd (container không có systemd, nên bản thử bỏ các task ufw, các handler và <code>flush_handlers</code>), <code>become</code> qua sudo trên máy ảo, và phép thử đăng nhập bằng mật khẩu. Bạn tự chạy các phần đó ở mục «Bản chạy thật trên máy ảo».</p></div>

<h3>Bối cảnh: "chạy được rồi, nhớ chạy đúng một lần thôi"</h3>
<p>Đây là tình huống dựng ra, nhưng rất giống tuần đầu của một intern DevOps ở dự án outsourcing (công ty làm thuê cho khách hàng). Khách để lại một repo Ansible và anh phụ trách nói:</p>
<blockquote><p>"Playbook này chạy được rồi. Dựng máy mới thì chạy một lần là xong, nhớ chạy đúng một lần thôi nhé."</p></blockquote>
<p>Câu cuối là mùi đáng ngờ nhất. Một playbook tốt chạy mười lần vẫn như một lần. "Chạy đúng một lần" nghĩa là có task sẽ hỏng hoặc phình ra khi chạy lại.</p>
<p>Liên tưởng đời thường: bạn nhận bàn giao một căn hộ cho thuê cùng tờ giấy việc của người trước. Tờ giấy ghi "khoá cổng chính" ở dòng 3, còn dòng 9 mới ghi "đưa chìa dự phòng cho khách". Làm đúng thứ tự trên giấy thì bạn đứng ngoài cổng với chìa trong nhà. Việc của bạn không phải dựng căn hộ mới. Việc của bạn là sửa tờ giấy để ai làm theo cũng được, bao nhiêu lần cũng được.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3 — SSH: khoá, file cấu hình và đường hầm</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-12-3-cong-mo-ra-internet">Deploy VPS 12.3 — Chỉ mở đúng cổng: ss, ufw, và cách Docker đi vòng qua tường lửa</a>: sshd đọc cấu hình thế nào, ufw chặn và mở cổng ra sao. Lab này không giảng lại hai bài đó. Nó bắt Ansible làm đúng những việc ấy, theo đúng thứ tự, và chứng minh được.</p></div>

<h3>Bản đồ: lab dùng chương 7 ở đâu</h3>
<table>
<thead><tr><th>Bài của chương 7</th><th>Lab dùng ở đâu</th></tr></thead>
<tbody>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1 Inventory</a></td><td>PR 1: <code>hosts:</code> phải trúng một nhóm có thật trong <code>inventory.yml</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2 Playbook và handler</a></td><td>PR 3: nạp lại nginx bằng handler; thấy handler bị bỏ rơi khi play dừng giữa chừng</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 Idempotent</a></td><td>PR 2: thay <code>shell</code> bằng module, lần hai phải <code>changed=0</code></td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4 Biến và template</a></td><td>PR 1: biến bị <code>vars:</code> của play đè, biến chưa khai báo trong template</td></tr>
<tr><td><a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 Siết SSH</a></td><td>PR 4: drop-in tên <code>01-</code>, <code>validate</code>, thứ tự ufw, bằng chứng bằng <code>sshd -T</code></td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR 1</span><span class="lz-t">Đúng máy, đúng biến</span><span class="lz-d">Nhóm máy, biến bị đè, biến thiếu, nginx chưa cài. Chấm C1, C5.</span></div>
<div class="lz-step"><span class="lz-k">PR 2</span><span class="lz-t">Module thay shell</span><span class="lz-d">user, lineinfile, tên module đầy đủ. Chấm C8, một phần C3.</span></div>
<div class="lz-step"><span class="lz-k">PR 3</span><span class="lz-t">Handler</span><span class="lz-d">Chỉ nạp lại nginx khi tệp site đổi. Chấm C4.</span></div>
<div class="lz-step"><span class="lz-k">PR 4</span><span class="lz-t">SSH và ufw không tự khoá</span><span class="lz-d">Drop-in 01-, mở cổng 22 trước, assert. Chấm C2, C3, C6, C7, C9.</span></div>
</div>
<p>PR (pull request: đề nghị gộp code để người khác xem trước) ở đây có thể chỉ là một commit riêng kèm mô tả, nếu bạn làm một mình.</p>

<h3>Yêu cầu</h3>
<ol>
<li><code>hosts:</code> của play trúng đúng nhóm có trong <code>inventory.yml</code>.</li>
<li>Người triển khai đổi được cổng của site bằng <code>host_vars</code> mà không phải sửa play: máy <code>iac-web</code> phải chạy với cổng 4000.</li>
<li>Máy Ubuntu trắng chưa có nginx: playbook tự cài nginx bằng <code>ansible.builtin.apt</code> trước khi ghi tệp site.</li>
<li>Không còn task <code>shell</code> làm việc mà module có sẵn làm được. Mọi task dùng FQCN (fully qualified collection name: tên module đầy đủ ba phần, ví dụ <code>ansible.builtin.user</code>).</li>
<li>Lượt chạy thứ hai: <code>changed=0</code>, không lỗi.</li>
<li>nginx chỉ được nạp lại khi tệp site đổi, qua handler (task đặc biệt chạy cuối play, một lần, và chỉ khi có task đã báo "tôi vừa đổi một thứ").</li>
<li>SSH: drop-in (tệp cấu hình nhỏ đặt trong thư mục <code>sshd_config.d</code>) tên bắt đầu bằng <code>01-</code>, có <code>validate</code>; <code>sshd -T</code> trên máy giả phải ra <code>passwordauthentication no</code>; một task <code>assert</code> chứng minh điều đó.</li>
<li>ufw: cho phép cổng 22 <strong>trước</strong> khi bật; không lúc nào máy "mất đường vào" (UNREACHABLE).</li>
<li>Mỗi PR ghi: đổi gì, bằng chứng, đường quay lại. Không đưa bí mật thật vào repo (khoá trong lab là chuỗi giả).</li>
</ol>
<p><strong>Đường quay lại</strong> là cách trở về tình trạng cũ nếu PR hoá ra sai. <code>git revert</code> chỉ đổi code, không đụng tới máy:</p>
<table>
<thead><tr><th>Lớp</th><th>Revert commit có hoàn tác không?</th><th>Cần làm thêm</th></tr></thead>
<tbody>
<tr><td>Code trong repo</td><td>Có</td><td>Đọc diff trước khi chạy lại</td></tr>
<tr><td>Tệp trên máy chủ (nginx, drop-in SSH)</td><td>Không</td><td>Chạy playbook với code đã revert; tệp mà bản cũ không quản vẫn nằm đó</td></tr>
<tr><td>Luật ufw đã thêm</td><td>Không</td><td>Module <code>ufw</code> không tự đóng luật cũ; muốn đóng phải viết task <code>delete: true</code> (xem 7.5)</td></tr>
<tr><td>Tài khoản đã tạo</td><td>Không</td><td>Task <code>state: absent</code>, sau khi chắc không ai dùng</td></tr>
</tbody>
</table>

<h3>Mã khởi đầu</h3>
<p>Tạo thư mục và cài thư viện đọc YAML (một lần, cần mạng):</p>
<pre><code class="language-bash">mkdir -p ~/iac-lab/lab7/group_vars ~/iac-lab/lab7/host_vars ~/iac-lab/lab7/templates
cd ~/iac-lab/lab7
npm install js-yaml@4
git init -q -b main</code></pre>
<p>Cây thư mục sau khi gõ xong:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Gốc lab7/</span><span class="lz-v">ansible.cfg · inventory.yml · site.yml · .gitignore</span></div>
<div class="lz-layer"><span class="lz-k">group_vars/</span><span class="lz-v">web.yml — biến chung của nhóm web</span></div>
<div class="lz-layer"><span class="lz-k">host_vars/</span><span class="lz-v">iac-web.yml — biến riêng của một máy, thắng biến nhóm</span></div>
<div class="lz-layer"><span class="lz-k">templates/</span><span class="lz-v">labflow.conf.j2 (nginx) · 01-hardening.conf.j2 (SSH)</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ chấm</span><span class="lz-v">twice.mjs (mô phỏng chạy hai lần) · grade.mjs (chấm 10 điểm)</span></div>
</div>
<p><strong><code>ansible.cfg</code></strong></p>
<pre><code class="language-text">[defaults]
inventory = ./inventory.yml</code></pre>
<p><strong><code>inventory.yml</code></strong></p>
<pre><code class="language-yaml">web:
  hosts:
    iac-web:
      ansible_host: 192.0.2.10
  vars:
    ansible_user: deploy</code></pre>
<p><strong><code>group_vars/web.yml</code></strong></p>
<pre><code class="language-yaml">app_port: 3000
admin_user: opsadmin
admin_key: "ssh-ed25519 AAAA-LAB-KEY-ONLY opsadmin@lab"
ssh_allow_users:
  - deploy
  - opsadmin
public_tcp_ports:
  - 80
  - 443</code></pre>
<p><strong><code>host_vars/iac-web.yml</code></strong></p>
<pre><code class="language-yaml">app_port: 4000</code></pre>
<p><strong><code>templates/labflow.conf.j2</code></strong></p>
<pre><code class="language-text"># Managed by Ansible - do not edit by hand
server {
    listen 80;
    server_name {{ server_name }};

    location / {
        proxy_pass http://127.0.0.1:{{ app_port }};
    }
}</code></pre>
<p><strong><code>templates/01-hardening.conf.j2</code></strong></p>
<pre><code class="language-text"># Managed by Ansible - do not edit by hand
PasswordAuthentication no
PermitRootLogin no
AllowUsers {{ ssh_allow_users | join(' ') }}</code></pre>
<p><strong><code>.gitignore</code></strong> (thư mục máy giả không được vào Git)</p>
<pre><code class="language-text">node_modules/
.sim-host/</code></pre>
<p><strong><code>site.yml</code></strong> — đây là playbook bạn sẽ sửa:</p>
<pre><code class="language-yaml">- name: Build the LabFlow web host
  hosts: webservers
  become: true
  vars:
    app_port: 3000

  tasks:
    - name: Create the admin user
      shell: useradd -m -s /bin/bash {{ admin_user }}

    - name: Install the admin key
      ansible.posix.authorized_key:
        user: "{{ admin_user }}"
        key: "{{ admin_key }}"

    - name: Mark the environment
      shell: echo "APP_ENV=prod" &gt;&gt; /etc/labflow.env

    - name: Install the nginx site
      ansible.builtin.template:
        src: labflow.conf.j2
        dest: /etc/nginx/conf.d/labflow.conf
        mode: "0644"

    - name: Restart nginx
      shell: systemctl restart nginx

    - name: Turn the firewall on
      community.general.ufw:
        state: enabled

    - name: Allow the web ports
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ public_tcp_ports }}"

    - name: Write the SSH drop-in
      ansible.builtin.template:
        src: 01-hardening.conf.j2
        dest: /etc/ssh/sshd_config.d/70-labflow.conf
        mode: "0644"</code></pre>
<p>Hai công cụ chấm. Gõ lại đúng như dưới đây (hoặc chép), vì lab bám vào hành vi của chúng. Cả hai đọc <em>chính tệp của bạn</em> chứ không đọc đáp án.</p>
<p><strong><code>twice.mjs</code></strong> — mô phỏng chạy hai lần trên một máy giả:</p>
<pre><code class="language-javascript">// twice.mjs - MÔ PHỎNG ansible-playbook, không phải công cụ thật.
// Chạy play đầu tiên của site.yml hai lần trên MỘT máy giả (thư mục .sim-host cộng vài thông tin trong bộ nhớ).
// Cách dùng: node twice.mjs          máy giả mới tinh, rồi hai lượt chạy
//            node twice.mjs --keep   giữ máy giả của lần trước (đổi một dòng, chạy lại)
// Cần: js-yaml (npm install js-yaml@4)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const HOST = '.sim-host';
const read = (p) =&gt; (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
const yml = (p) =&gt; yaml.load(read(p)) ?? {};
const KEYWORDS = new Set(['name', 'loop', 'register', 'when', 'changed_when', 'failed_when', 'notify', 'args', 'tags', 'no_log', 'check_mode', 'become', 'listen']);
export const moduleOf = (task) =&gt; Object.keys(task).find((k) =&gt; !KEYWORDS.has(k));
const onHost = (p) =&gt; path.join(HOST, p);

// Inventory và biến. Thứ tự từ thấp lên cao: biến nhóm trong inventory, group_vars/&lt;nhóm&gt;.yml,
// biến máy trong inventory, host_vars/&lt;máy&gt;.yml, vars: của play.
function inventory() {
  const groups = {};
  const hostVars = {};
  for (const [name, body] of Object.entries(yml('inventory.yml'))) {
    groups[name] = { hosts: Object.keys(body.hosts ?? {}), vars: body.vars ?? {} };
    for (const [h, v] of Object.entries(body.hosts ?? {})) hostVars[h] = { ...hostVars[h], ...(v ?? {}) };
  }
  return { groups, hostVars };
}
const hostsFor = (pattern, inv) =&gt;
  pattern === 'all' ? Object.keys(inv.hostVars) : inv.groups[pattern] ? inv.groups[pattern].hosts : inv.hostVars[pattern] ? [pattern] : [];
function varsFor(host, inv, play) {
  let vars = {};
  for (const [g, body] of Object.entries(inv.groups))
    if (body.hosts.includes(host)) vars = { ...vars, ...body.vars, ...yml(&#96;group_vars/&#36;{g}.yml&#96;) };
  return { ...vars, ...inv.hostVars[host], ...yml(&#96;host_vars/&#36;{host}.yml&#96;), ...(play.vars ?? {}) };
}

// Máy giả: một image Ubuntu cloud trắng (có sshd, KHÔNG có nginx), hoặc máy còn lại của lần chạy trước (--keep)
const FACTS = onHost('.facts.json');
function freshHost(keep) {
  if (keep &amp;&amp; fs.existsSync(FACTS)) {
    const f = JSON.parse(read(FACTS));
    return { users: new Set(f.users), installed: new Set(f.installed), running: new Set(f.running), events: [], ufw: { ...f.ufw, allow: new Set(f.ufw.allow) } };
  }
  fs.rmSync(HOST, { recursive: true, force: true });
  const put = (p, text) =&gt; { fs.mkdirSync(path.dirname(onHost(p)), { recursive: true }); fs.writeFileSync(onHost(p), text); };
  put('etc/ssh/sshd_config', 'Include /etc/ssh/sshd_config.d/*.conf&#92;n');
  put('etc/ssh/sshd_config.d/50-cloud-init.conf', 'PasswordAuthentication yes&#92;n');
  put('home/deploy/.ssh/authorized_keys', 'ssh-ed25519 AAAA-LAB-DEPLOY deploy@lab&#92;n');
  return { users: new Set(['deploy']), installed: new Set(), running: new Set(['ssh']), events: [], ufw: { on: false, incoming: 'deny', allow: new Set() } };
}

// Cấu hình sshd hiệu lực: đọc tệp Include theo thứ tự tên, giá trị ĐẦU TIÊN thắng. Chỉ mô phỏng hai từ khoá.
export function sshdEffective() {
  const seen = new Map();
  const walk = (file) =&gt; {
    for (const line of read(file).split('&#92;n')) {
      const inc = line.match(/^&#92;s*Include&#92;s+(&#92;S+)/i);
      if (inc) {
        const dir = onHost(path.dirname(inc[1]));
        if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.conf')) walk(path.join(dir, f));
        continue;
      }
      const kv = line.match(/^&#92;s*(PasswordAuthentication|PermitRootLogin)&#92;s+(&#92;S+)/i);
      if (kv &amp;&amp; !seen.has(kv[1].toLowerCase())) seen.set(kv[1].toLowerCase(), kv[2].toLowerCase());
    }
  };
  walk(onHost('etc/ssh/sshd_config'));
  if (!seen.has('passwordauthentication')) seen.set('passwordauthentication', 'yes');
  return [...seen].map(([k, v]) =&gt; &#96;&#36;{k} &#36;{v}&#96;);
}

const render = (text, vars, item) =&gt;
  String(text).replace(/&#92;{&#92;{&#92;s*([^}]+?)&#92;s*&#92;}&#92;}/g, (_, expr) =&gt; {
    const [name, ...filters] = expr.split('|').map((s) =&gt; s.trim());
    let value = name === 'item' ? item : vars[name];
    if (value === undefined) throw new Error(&#96;'&#36;{name}' is undefined&#96;);
    for (const f of filters) {
      const j = f.match(/^join&#92;('(.*)'&#92;)$/);
      if (!j) throw new Error(&#96;this simulator does not know the filter: &#36;{f}&#96;);
      value = [].concat(value).join(j[1]);
    }
    return String(value);
  });

const write = (dest, content) =&gt; {
  if (fs.existsSync(onHost(dest)) &amp;&amp; read(onHost(dest)) === content) return false;
  fs.mkdirSync(path.dirname(onHost(dest)), { recursive: true });
  fs.writeFileSync(onHost(dest), content);
  return true;
};
// template và copy không tạo thư mục cha của dest (lineinfile thì có): thiếu thư mục là lỗi.
const needDir = (dest) =&gt; (fs.existsSync(onHost(path.dirname(dest))) ? null : { failed: true, msg: &#96;Destination directory &#36;{path.dirname(dest)} does not exist&#96; });
const SSHD_KEYS = /^(PasswordAuthentication|PermitRootLogin|AllowUsers|PubkeyAuthentication|KbdInteractiveAuthentication|X11Forwarding|MaxAuthTries)&#92;s/;

// Mỗi loại task một module giả: so trước, khác mới đổi.
function apply(task, ctx, item) {
  const key = moduleOf(task);
  const mod = key.split('.').pop();
  const a = task[key];
  const R = (v) =&gt; render(v, ctx.vars, item);
  const host = ctx.host;
  if (mod === 'shell' || mod === 'command') {
    const cmd = R(a);
    const creates = task.args?.creates &amp;&amp; R(task.args.creates);
    if (creates &amp;&amp; fs.existsSync(onHost(creates))) return { skipped: true };
    let m;
    if ((m = cmd.match(/^useradd .*?(&#92;S+)$/))) {
      if (host.users.has(m[1])) return { failed: true, msg: &#96;useradd: user '&#36;{m[1]}' already exists (rc=9)&#96; };
      host.users.add(m[1]);
      return { changed: true };
    }
    if ((m = cmd.match(/^echo "(.*)" &gt;&gt; (&#92;S+)$/))) {
      fs.mkdirSync(path.dirname(onHost(m[2])), { recursive: true });
      fs.appendFileSync(onHost(m[2]), m[1] + '&#92;n');
      return { changed: true };
    }
    if ((m = cmd.match(/^systemctl (restart|reload) (&#92;S+)$/))) {
      if (!host.running.has(m[2])) return { failed: true, msg: &#96;Unit &#36;{m[2]}.service not found.&#96; };
      host.events.push(&#96;&#36;{m[2]}:&#36;{m[1]}ed&#96;);
      return { changed: true };
    }
    if (/^(&#92;/usr&#92;/sbin&#92;/)?sshd -T/.test(cmd)) {
      const lines = sshdEffective();
      return { changed: true, stdout_lines: lines, stdout: lines.join('&#92;n') };
    }
    return { failed: true, msg: &#96;this simulator does not know the command: &#36;{cmd}&#96; };
  }
  if (mod === 'file') {
    if (a.state !== 'directory') throw new Error('this simulator only knows file with state: directory');
    const dir = onHost(R(a.path));
    if (fs.existsSync(dir)) return {};
    fs.mkdirSync(dir, { recursive: true });
    return { changed: true };
  }
  if (mod === 'copy') return needDir(R(a.dest)) ?? { changed: write(R(a.dest), R(a.content)) };
  if (mod === 'template') {
    const text = render(read(path.join('templates', R(a.src))), ctx.vars, item);
    if (a.validate?.includes('sshd -t'))
      for (const line of text.split('&#92;n').filter((l) =&gt; l.trim() &amp;&amp; !l.startsWith('#')))
        if (!SSHD_KEYS.test(line)) return { failed: true, msg: &#96;validate failed, bad configuration option: &#36;{line}&#96; };
    return needDir(R(a.dest)) ?? { changed: write(R(a.dest), text) };
  }
  if (mod === 'lineinfile') {
    const dest = R(a.path);
    if (!fs.existsSync(onHost(dest)) &amp;&amp; !a.create) return { failed: true, msg: &#96;&#36;{dest} does not exist (lineinfile needs create: true)&#96; };
    const lines = read(onHost(dest)).split('&#92;n').filter((l) =&gt; l !== '');
    const line = R(a.line);
    const at = a.regexp ? lines.findIndex((l) =&gt; new RegExp(a.regexp).test(l)) : lines.indexOf(line);
    if (at &gt;= 0 &amp;&amp; lines[at] === line) return {};
    if (at &gt;= 0) lines[at] = line; else lines.push(line);
    return { changed: write(dest, lines.join('&#92;n') + '&#92;n') };
  }
  if (mod === 'apt') {
    const name = R(a.name);
    if (host.installed.has(name)) return {};
    host.installed.add(name);
    if (name === 'nginx') { fs.mkdirSync(onHost('etc/nginx/conf.d'), { recursive: true }); host.running.add('nginx'); } // gói nginx của Ubuntu tự khởi động dịch vụ
    return { changed: true };
  }
  if (mod === 'user') {
    const name = R(a.name);
    if (host.users.has(name)) return {};
    host.users.add(name);
    return { changed: true };
  }
  if (mod === 'authorized_key') {
    const user = R(a.user);
    if (!host.users.has(user)) return { failed: true, msg: &#96;user &#36;{user} does not exist&#96; };
    const file = &#96;home/&#36;{user}/.ssh/authorized_keys&#96;;
    const keys = read(onHost(file)).split('&#92;n').filter(Boolean);
    if (keys.includes(R(a.key))) return {};
    return { changed: write(file, [...keys, R(a.key)].join('&#92;n') + '&#92;n') };
  }
  if (mod === 'service' || mod === 'systemd_service' || mod === 'systemd') {
    const name = R(a.name);
    if (a.state === 'started') return { changed: !host.running.has(name) &amp;&amp; !!host.running.add(name) };
    if (!host.running.has(name)) return { failed: true, msg: &#96;Could not find the service &#36;{name}&#96; };
    host.events.push(&#96;&#36;{name}:&#36;{a.state}&#96;);
    return { changed: true };
  }
  if (mod === 'ufw') {
    const u = host.ufw;
    let changed = false;
    if (a.default) { changed = u.incoming !== a.default; u.incoming = a.default; }
    if (a.rule) { const p = R(a.port); changed = !u.allow.has(p); u.allow.add(p); }
    if (a.state === 'enabled') { changed = !u.on; u.on = true; }
    // Đơn giản hoá: ufw thật vẫn nhận gói của phiên ESTABLISHED, nên cửa sổ SSH đang mở thường sống tiếp;
    // cú khoá lộ ra ở kết nối kế tiếp. Ở đây báo ngay lập tức cho bài lab ngắn gọn.
    if (u.on &amp;&amp; u.incoming === 'deny' &amp;&amp; !u.allow.has('22'))
      return { unreachable: true, msg: 'ufw is on and nothing allows port 22: Ansible just lost its way in' };
    return { changed };
  }
  if (mod === 'assert') {
    for (const expr of a.that) {
      const m = expr.match(/^'([^']+)' in (&#92;w+)&#92;.stdout_lines( &#92;| map&#92;('lower'&#92;))?$/);
      if (!m) throw new Error(&#96;this simulator only knows: 'text' in var.stdout_lines [| map('lower')] (got: &#36;{expr})&#96;);
      if (!ctx.registered[m[2]]?.stdout_lines?.map((l) =&gt; l.toLowerCase()).includes(m[1])) return { failed: true, msg: &#96;Assertion failed: &#36;{expr}&#96; };
    }
    return {};
  }
  if (mod === 'meta' &amp;&amp; a === 'flush_handlers') return { flush: true };
  throw new Error(&#96;this simulator does not know the module &#36;{key}&#96;);
}

function runOnce(host) {
  const play = yaml.load(read('site.yml'))[0];
  const inv = inventory();
  const hosts = hostsFor(play.hosts, inv);
  const lines = [];
  const counts = { ok: 0, changed: 0, unreachable: 0, failed: 0, skipped: 0 };
  host.events = [];
  if (!hosts.length) lines.push(&#96;skipping: no hosts matched (pattern: &#36;{play.hosts})&#96;);
  for (const name of hosts) {
    const ctx = { host, vars: varsFor(name, inv, play), registered: {} };
    const pending = [];
    const runHandlers = () =&gt; {
      for (const h of play.handlers ?? []) {
        if (![h.name, ...[].concat(h.listen ?? [])].some((k) =&gt; pending.includes(k))) continue;
        const r = apply(h, ctx);
        lines.push(&#96;&#36;{r.changed ? 'changed' : 'ok     '}  [handler] &#36;{h.name}&#96;);
        r.changed ? counts.changed++ : counts.ok++;
      }
      pending.length = 0;
    };
    let stopped = false;
    for (const task of play.tasks) {
      if (stopped) break;
      const items = typeof task.loop === 'string' ? ctx.vars[task.loop.match(/&#92;{&#92;{&#92;s*(&#92;w+)&#92;s*&#92;}&#92;}/)[1]] : task.loop ?? [undefined];
      for (const item of items) {
        if (task.when &amp;&amp; task.when !== 'not ansible_check_mode') throw new Error('this simulator only knows: when: not ansible_check_mode');
        let r;
        try { r = apply(task, ctx, item); } catch (e) { r = { failed: true, msg: e.message }; }
        const label = &#96;&#36;{task.name}&#36;{item !== undefined ? &#96; (&#36;{item})&#96; : ''}&#96;;
        if (r.flush) { runHandlers(); continue; }
        if (r.skipped) { counts.skipped++; lines.push(&#96;skipped  &#36;{label}&#96;); continue; }
        if (r.failed || r.unreachable) {
          counts[r.failed ? 'failed' : 'unreachable']++;
          lines.push(&#96;&#36;{r.failed ? 'FAILED' : 'UNREACHABLE'}  &#36;{label}  =&gt; &#36;{r.msg}&#96;);
          if (pending.length) lines.push(&#96;(handlers not run, they were waiting: &#36;{pending.join(', ')})&#96;);
          stopped = true;
          break;
        }
        const changed = task.changed_when === false ? false : !!r.changed;
        if (task.register) ctx.registered[task.register] = { ...r, changed };
        if (changed &amp;&amp; task.notify) pending.push(...[].concat(task.notify));
        changed ? counts.changed++ : counts.ok++;
        lines.push(&#96;&#36;{changed ? 'changed' : 'ok     '}  &#36;{label}&#96;);
      }
    }
    if (!stopped) runHandlers();
  }
  return { lines, counts, events: [...host.events], matched: hosts };
}

export function runTwice(keep = false) {
  const host = freshHost(keep);
  const runs = [runOnce(host), runOnce(host)];
  const { users, installed, running, ufw } = host;
  fs.writeFileSync(FACTS, JSON.stringify({ users: [...users], installed: [...installed], running: [...running], ufw: { ...ufw, allow: [...ufw.allow] } }));
  return { runs, ufw: host.ufw, sshd: sshdEffective() };
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com');
  const { runs, sshd } = runTwice(process.argv.includes('--keep'));
  runs.forEach((run, i) =&gt; {
    console.log(&#96;--- run &#36;{i + 1}&#96;);
    for (const l of run.lines) console.log(l);
    const c = run.counts;
    console.log(&#96;recap: ok=&#36;{c.ok} changed=&#36;{c.changed} unreachable=&#36;{c.unreachable} failed=&#36;{c.failed} skipped=&#36;{c.skipped}&#96;);
  });
  console.log('--- effective sshd settings on the fake host (disk, simulated sshd -T)');
  for (const l of sshd) console.log(l);
}</code></pre>
<p><strong><code>grade.mjs</code></strong> — chấm 9 tiêu chí, tổng 10 điểm:</p>
<pre><code class="language-javascript">// grade.mjs - bộ chấm tự viết, KHÔNG phải ansible-lint và KHÔNG phải Molecule.
// Đọc site.yml và các tệp biến, chạy twice.mjs (bản mô phỏng) rồi chấm 9 tiêu chí trên 10 điểm.
// Cách dùng: node grade.mjs      Mã thoát: 0 = 10/10, 1 = còn chỗ phải sửa
import fs from 'node:fs';
import yaml from 'js-yaml';
import { moduleOf, runTwice } from './twice.mjs';

const read = (p) =&gt; (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');
const play = yaml.load(read('site.yml'))[0];
const tasks = play.tasks ?? [];
const { runs, ufw, sshd } = runTwice();
const [r1, r2] = runs;
const hostVars = yaml.load(read('host_vars/iac-web.yml')) ?? {};
const nginxConf = read('.sim-host/etc/nginx/conf.d/labflow.conf');
const noTrouble = (r) =&gt; r.counts.failed + r.counts.unreachable === 0;
const firstFailure = (r) =&gt; r.lines.find((l) =&gt; /^(FAILED|UNREACHABLE)/.test(l));

// [mã, tên, điểm, đạt?, lý do chưa đạt]
const checks = [
  ['C1', 'the play matches at least one host', 1, r1.matched.length &gt; 0, &#96;hosts: &#36;{play.hosts} matches nothing in inventory.yml&#96;],
  ['C2', 'both runs finish without FAILED or UNREACHABLE', 1, r1.matched.length &gt; 0 &amp;&amp; noTrouble(r1) &amp;&amp; noTrouble(r2),
    r1.matched.length ? firstFailure(r1) ?? firstFailure(r2) : 'no host matched, nothing ran'],
  ['C3', 'second run changes nothing', 2, r1.matched.length &gt; 0 &amp;&amp; noTrouble(r2) &amp;&amp; r2.counts.changed === 0,
    r1.matched.length ? &#96;run 2 recap: changed=&#36;{r2.counts.changed}, failed=&#36;{r2.counts.failed}, unreachable=&#36;{r2.counts.unreachable}&#96; : 'no host matched, nothing ran'],
  ['C4', 'handlers: nginx and ssh reloaded once on run 1, never on run 2',
    1, r1.events.includes('nginx:reloaded') &amp;&amp; r1.events.includes('ssh:reloaded') &amp;&amp; r2.events.length === 0 &amp;&amp; !r1.events.some((e) =&gt; /restarted/.test(e)),
    &#96;run 1 events: [&#36;{r1.events.join(', ')}], run 2 events: [&#36;{r2.events.join(', ')}]&#96;],
  ['C5', 'the nginx site proxies to the port from host_vars', 1, nginxConf.includes(&#96;127.0.0.1:&#36;{hostVars.app_port}&#96;),
    nginxConf ? &#96;nginx file says &#36;{nginxConf.match(/127&#92;.0&#92;.0&#92;.1:(&#92;d+)/)?.[1]}, host_vars says &#36;{hostVars.app_port}&#96; : 'the nginx file was never written'],
  ['C6', 'sshd effective: passwordauthentication no', 1, sshd.includes('passwordauthentication no'), &#96;effective: &#36;{sshd.join(', ')}&#96;],
  ['C7', 'firewall on, SSH allowed, never locked out', 1, ufw.on &amp;&amp; ufw.allow.has('22') &amp;&amp; r1.counts.unreachable === 0, &#96;ufw on=&#36;{ufw.on}, allow=[&#36;{[...ufw.allow].join(',')}]&#96;],
  ['C8', 'every task uses a fully qualified module name', 1,
    [...tasks, ...(play.handlers ?? [])].every((t) =&gt; moduleOf(t).split('.').length &gt;= 3),
    &#96;short names: &#36;{[...tasks, ...(play.handlers ?? [])].map(moduleOf).filter((m) =&gt; m.split('.').length &lt; 3).join(', ')}&#96;],
  ['C9', 'an assert proves passwordauthentication no after the change', 1,
    tasks.some((t) =&gt; moduleOf(t)?.endsWith('assert') &amp;&amp; JSON.stringify(t).includes('passwordauthentication no')), 'no assert task checks sshd -T output'],
];

let score = 0;
for (const [id, name, points, ok, why] of checks) {
  if (ok) score += points;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'}  &#36;{id} &#36;{name}&#36;{ok ? '' : &#96;  &lt;- &#36;{why}&#96;}&#96;);
}
console.log(&#96;&#36;{score}/10 points&#96;);
process.exitCode = score === 10 ? 0 : 1;</code></pre>
<p>Mô phỏng này giữ đúng các quy tắc nào, và bỏ qua gì? Giữ: thứ tự biến (biến của nhóm &lt; biến của máy &lt; <code>vars:</code> của play, theo trang <a href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html">Using variables</a>), handler chỉ chạy khi có task báo đổi và bị bỏ rơi khi play dừng (trang <a href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html">Handlers</a>), sshd lấy giá trị <em>đầu tiên</em> và đọc tệp trong <code>sshd_config.d</code> theo thứ tự tên (trang <a href="https://man.openbsd.org/sshd_config">sshd_config</a>). Bỏ qua: mọi module ngoài danh sách trong <code>apply()</code>, quyền tệp, mạng thật, systemd thật, và chế độ <code>--check</code> (<code>when</code> chỉ hiểu đúng một dạng, <code>not ansible_check_mode</code>, và luôn coi như đang chạy thật). Máy giả luôn bắt đầu như một Ubuntu trắng: có sshd, <em>chưa</em> có nginx, và một tệp <code>50-cloud-init.conf</code> chứa <code>PasswordAuthentication yes</code>, mô phỏng cách nhiều image Ubuntu cloud được đóng gói. Hai điều máy giả làm đúng như Ansible thật mà bản mô phỏng đầu tiên đã che: <code>template</code> không tự tạo thư mục cha của <code>dest</code> (mục «Bản chạy thật» cho thấy lỗi thật), và nginx chỉ có sau khi cài.</p>

<h3>Chạy lần đầu: đo trước khi sửa</h3>
<p>Nhận repo của người khác thì đo trước, đừng sửa ngay. Chạy bộ chấm và bản mô phỏng trên chính bản bàn giao:</p>
<pre><code class="language-bash">git add -A &amp;&amp; git commit -qm "start: handed over"
node grade.mjs
node twice.mjs</code></pre>
<div class="out">FAIL  C1 the play matches at least one host  &lt;- hosts: webservers matches nothing in inventory.yml
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- no host matched, nothing ran
FAIL  C3 second run changes nothing  &lt;- no host matched, nothing ran
FAIL  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2  &lt;- run 1 events: [], run 2 events: []
FAIL  C5 the nginx site proxies to the port from host_vars  &lt;- the nginx file was never written
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes
FAIL  C7 firewall on, SSH allowed, never locked out  &lt;- ufw on=false, allow=[]
FAIL  C8 every task uses a fully qualified module name  &lt;- short names: shell, shell, shell
FAIL  C9 an assert proves passwordauthentication no after the change  &lt;- no assert task checks sshd -T output
0/10 points
exit=1</div>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
skipping: no hosts matched (pattern: webservers)
recap: ok=0 changed=0 unreachable=0 failed=0 skipped=0
--- run 2
skipping: no hosts matched (pattern: webservers)
recap: ok=0 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Đọc output theo thứ tự: điểm 0/10, và <code>skipping: no hosts matched</code>. Playbook không làm gì cả vì <code>hosts: webservers</code> không trúng nhóm nào. Ansible thật cũng cảnh báo đúng chuyện này (không khớp mẫu máy thì bỏ qua cả play). Bạn đã tìm ra lỗi đầu tiên trước khi đọc một dòng nào của <code>tasks</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy chấm chỉ ra nơi sai</div><div class="lz-nsub">Mỗi dòng FAIL có phần sau dấu &lt;- là lý do. Đọc lý do trước khi mở tệp.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bản mô phỏng cho thấy thứ tự thật</div><div class="lz-nsub">Mỗi task một dòng changed/ok. Lượt 2 là lượt quan trọng nhất: nó đo "chạy lại có yên không".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sửa MỘT nhóm lỗi, chạy lại, commit</div><div class="lz-nsub">Một PR một ý. Lỗi thứ hai thường chỉ lộ ra sau khi lỗi thứ nhất được dọn.</div></div></div>
</div>

<h3>Gợi ý ba bậc</h3>
<p>Kẹt 15 phút mới đọc bậc 1. Mỗi bậc cụ thể hơn bậc trước.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>PR 1: nhóm trong inventory tên gì? Giá trị <code>app_port</code> nào đang thắng, và vì sao <code>host_vars</code> không thắng? Trên Ubuntu trắng, thư mục mà task nginx ghi vào đã có chưa?</li>
<li>PR 2: task nào nói "hãy <em>làm</em> việc này" thay vì "máy phải <em>như thế</em> này"? Chạy lần hai nó làm gì?</li>
<li>PR 3: nginx cần nạp lại khi nào? Khi tệp site vừa đổi, hay mỗi lần chạy playbook?</li>
<li>PR 4: nếu cổng 22 bị đóng ngay lúc ufw bật, ai còn đứng ngoài cổng? Và sshd đọc tệp nào trước?</li>
</ul>
<h4>Bậc 2 — công cụ cần dùng</h4>
<ul>
<li>PR 1: <code>vars:</code> của play đè cả <code>group_vars</code> lẫn <code>host_vars</code>. Biến dùng trong template mà chưa khai báo ở đâu thì nhìn thông báo lỗi để biết tên. Thư mục <code>/etc/nginx/conf.d</code> chỉ có sau khi cài nginx, nên cần một task <code>ansible.builtin.apt</code> (<code>name: nginx</code>, <code>state: present</code>, <code>update_cache: true</code>) đứng <em>trước</em> task ghi tệp site.</li>
<li>PR 2: <code>ansible.builtin.user</code> thay <code>useradd</code>; <code>ansible.builtin.lineinfile</code> thay <code>echo ... &gt;&gt;</code>. Tệp chưa có thì <code>lineinfile</code> cần <code>create: true</code>.</li>
<li>PR 3: <code>notify:</code> ở task đổi tệp, khối <code>handlers:</code> cùng cấp với <code>tasks:</code>, tên handler giống hệt chữ trong <code>notify</code>. Module nạp lại dịch vụ là <code>ansible.builtin.service</code> với <code>state: reloaded</code>.</li>
<li>PR 4: <code>community.general.ufw</code> có ba kiểu việc: luật (<code>rule</code>, <code>port</code>, <code>proto</code>), mặc định (<code>default</code>, <code>direction</code>), bật tắt (<code>state</code>). <code>ansible.builtin.meta: flush_handlers</code> chạy handler ngay. <code>ansible.builtin.command</code> chạy <code>sshd -T</code>; <code>register</code> giữ kết quả.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>PR 1: <code>hosts: web</code>; xoá khối <code>vars:</code> của play; thêm <code>server_name: labflow.example.test</code> vào <code>group_vars/web.yml</code>; thêm task <code>apt</code> cài nginx ngay trước task <code>Install the nginx site</code>.</li>
<li>PR 2: <code>user</code> với <code>name</code> và <code>shell</code>; <code>lineinfile</code> với <code>path</code>, <code>regexp: "^APP_ENV="</code>, <code>line</code>, <code>create: true</code>. Task <code>Restart nginx</code> còn lại tạm đổi sang <code>ansible.builtin.shell</code> cho đủ tên đầy đủ, PR 3 sẽ xoá nó.</li>
<li>PR 3: xoá task <code>Restart nginx</code>; thêm <code>notify: Reload nginx</code> vào task cài site; thêm handler <code>Reload nginx</code>.</li>
<li>PR 4: thứ tự ufw: cho phép 22, cho phép cổng web, đặt <code>default: deny</code>, rồi mới <code>state: enabled</code>. Drop-in đặt tên <code>01-labflow-hardening.conf</code>, có <code>validate: /usr/sbin/sshd -t -f %s</code> và <code>notify: Reload ssh</code>. Chốt bằng <code>flush_handlers</code>, <code>command: /usr/sbin/sshd -T</code> với <code>changed_when: false</code>, rồi <code>assert</code>; cả hai task cuối mang <code>when: not ansible_check_mode</code> (lý do ở mục «Bản chạy thật»). Viết điều kiện kèm <code>| map('lower')</code> như ở 7.5, vì chữ hoa/thường của output <code>sshd -T</code> có thể khác tuỳ phiên bản OpenSSH.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead>
<tbody>
<tr><td>C1 <code>hosts:</code> trúng ít nhất một máy</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C2 hai lượt chạy không FAILED, không UNREACHABLE</td><td>grade.mjs (mô phỏng)</td><td>1</td></tr>
<tr><td>C3 lượt hai <code>changed=0</code></td><td>grade.mjs (mô phỏng) <strong>và</strong> bạn tự đọc <code>.sim-host/etc/labflow.env</code> chỉ có một dòng</td><td>2</td></tr>
<tr><td>C4 handler: nginx và ssh nạp lại một lần ở lượt 1, không lần nào ở lượt 2</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C5 site nginx dùng cổng từ <code>host_vars</code></td><td>grade.mjs đọc tệp nginx trên máy giả (tệp chỉ được ghi khi nginx đã cài)</td><td>1</td></tr>
<tr><td>C6 <code>passwordauthentication no</code> hiệu lực</td><td>grade.mjs (sshd -T mô phỏng)</td><td>1</td></tr>
<tr><td>C7 ufw bật, cổng 22 mở, không lúc nào mất đường vào</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C8 mọi task dùng tên module đầy đủ</td><td>grade.mjs</td><td>1</td></tr>
<tr><td>C9 có <code>assert</code> chứng minh sau thay đổi</td><td>grade.mjs (tìm chuỗi); bạn tự đọc: assert đứng sau task ghi drop-in. Nhớ rằng nó chỉ chứng minh thứ tự tệp và giá trị gộp trên đĩa; tiến trình sshd đã nạp hay chưa thì do handler và phép thử đăng nhập mật khẩu bị từ chối chứng minh</td><td>1</td></tr>
</tbody>
</table>
<p>Mỗi PR ghi đủ ba dòng (đổi gì, bằng chứng, đường quay lại) thì bạn tự chấm mình thêm một điểm thái độ. Điểm này không nằm trong bộ chấm, vì máy không đọc được thói quen của bạn.</p>

<h3>Bốn cái bẫy của lab</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>vars:</code> của play đè <code>host_vars</code>.</strong> Bạn sửa <code>host_vars/iac-web.yml</code> thành cổng 4000 nhưng máy vẫn chạy 3000, vì ai đó để sẵn <code>vars: app_port: 3000</code> ngay dưới <code>become</code>. Bậc ưu tiên của play cao hơn của host_vars. Thử đặt lại dòng đó vào bản đã sửa xong:</p></div>
<div class="out"># put "vars: app_port: 3000" back under the play
PASS  C1 the play matches at least one host
PASS  C2 both runs finish without FAILED or UNREACHABLE
PASS  C3 second run changes nothing
PASS  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2
FAIL  C5 the nginx site proxies to the port from host_vars  &lt;- nginx file says 3000, host_vars says 4000
PASS  C6 sshd effective: passwordauthentication no
PASS  C7 firewall on, SSH allowed, never locked out
PASS  C8 every task uses a fully qualified module name
PASS  C9 an assert proves passwordauthentication no after the change
9/10 points
exit=1</div>
<p>Điểm 9/10, chỉ C5 đỏ, và <strong>lỗi không hiện ở đâu khác</strong>: cả hai lượt vẫn xanh, không task nào báo lỗi. Ansible không biết bạn "muốn" cổng nào. Cách tránh: biến người triển khai được đổi thì đặt ở <code>group_vars</code>/<code>host_vars</code> (hoặc <code>defaults</code> của role ở chương 8), không đặt ở <code>vars:</code> của play.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — drop-in <code>70-</code> thua <code>50-cloud-init.conf</code>.</strong> sshd đọc các tệp trong <code>sshd_config.d</code> theo thứ tự tên và lấy giá trị đầu tiên của mỗi từ khoá. Đổi tên drop-in của bạn thành <code>70-labflow.conf</code>, phần còn lại giữ nguyên:</p></div>
<div class="out">PASS  C1 the play matches at least one host
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- FAILED  Prove password login is off  =&gt; Assertion failed: 'passwordauthentication no' in sshd_effective.stdout_lines | map('lower')
FAIL  C3 second run changes nothing  &lt;- run 2 recap: changed=0, failed=1, unreachable=0
PASS  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2
PASS  C5 the nginx site proxies to the port from host_vars
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes, permitrootlogin no
PASS  C7 firewall on, SSH allowed, never locked out
PASS  C8 every task uses a fully qualified module name
PASS  C9 an assert proves passwordauthentication no after the change
6/10 points
exit=1
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
permitrootlogin no
exit=0</div>
<p>Nhìn kỹ: C4 và C7 vẫn xanh, tệp được ghi, handler chạy, <code>validate</code> qua. Chỉ có <code>assert</code> (và C6) bắt được: <code>sshd -T</code> vẫn báo <code>passwordauthentication yes</code>. "Đã ghi" khác "có hiệu lực". Ubuntu 24.04 thật cho đúng kết quả này: mục «Bản chạy thật» bên dưới chạy ca <code>70-</code> bằng Ansible thật, assert đỏ và <code>sshd -T</code> vẫn <code>yes</code>. Đây là chuyện đã xảy ra thật trên VPS của chính web này (xem mục "Với cuongthai.com" bên dưới), nên assert ở cuối không phải là trang trí.</p>
<p><strong>Assert này chứng minh gì, và chưa chứng minh gì.</strong> <code>sshd -T</code> in cấu hình <em>đọc từ các tệp trên đĩa</em> (kể cả tệp Include), đã gộp theo luật "giá trị đầu tiên thắng"; nó không hỏi tiến trình sshd đang chạy. Nên assert chứng minh hai điều: thứ tự tệp đúng (<code>01-</code> đứng trước <code>50-cloud-init</code>) và giá trị gộp là <code>no</code>. Tiến trình sshd đã nạp cấu hình mới hay chưa là chuyện khác: handler <code>Reload ssh</code> lo việc đó, và bằng chứng cuối cùng là phép thử đăng nhập bằng mật khẩu bị từ chối. Vì <code>sshd -T</code> không phụ thuộc tiến trình, đặt assert trước hay sau <code>flush_handlers</code> đều ra cùng kết quả; lab đặt nó sau chỉ để thứ tự đọc thuận: đổi tệp, nạp lại, rồi kiểm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thiếu <code>notify</code> thì mọi thứ vẫn "xanh".</strong> Xoá <code>notify: Reload nginx</code> khỏi task cài site, rồi đổi cổng trong <code>host_vars</code> từ 4000 sang 5000 và chạy lại trên máy giả cũ (<code>--keep</code>):</p></div>
<div class="out"># the nginx task loses its notify, then the port changes
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=12 changed=1 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>
<p>Lượt 1 ghi tệp mới (<code>changed  Install the nginx site</code>) nhưng <strong>không có dòng handler nào</strong>, và lượt 2 <code>changed=0</code>. Tệp trên đĩa nói cổng 5000, tiến trình nginx đang chạy vẫn giữ cấu hình cũ. Không có lỗi nào để đọc. Máy chấm nhận ra vì C4 kiểm sự kiện nạp lại; tự bạn chỉ nhận ra bằng cách hỏi tiến trình đang chạy chứ không hỏi tệp.</p>
<p><strong>Hỏi tiến trình bằng lệnh gì?</strong> Đừng hỏi tệp: <code>cat</code>, <code>grep</code>, và cả <code>nginx -T</code> đều đọc tệp trên đĩa. Hãy gửi một yêu cầu thật đi qua nginx, hoặc hỏi hệ điều hành nginx đang nghe cổng nào. Dưới đây là chạy thật trong container Ubuntu 24.04 (nginx 1.24, Ansible thật): ứng dụng chạy ở cổng 4000, rồi chuyển sang 5000 bằng đúng task không có <code>notify</code>:</p>
<div class="out"># the app listens on 4000, nginx proxies to 4000
$ curl -s -w ' [HTTP %{http_code}]&#92;n' -H 'Host: labflow.example.test' http://127.0.0.1/
app on 4000
 [HTTP 200]

# the app moves to 5000; the playbook task has NO notify, so nobody reloads nginx
$ ansible-playbook site.yml -e app_port=5000
  changed: [iac-web]
  iac-web                    : ok=9    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
$ grep proxy_pass /etc/nginx/conf.d/labflow.conf     # the FILE
        proxy_pass http://127.0.0.1:5000;
$ nginx -T 2&gt;/dev/null | grep proxy_pass            # nginx -T also reads the FILE
        proxy_pass http://127.0.0.1:5000;
$ curl -s -w ' [HTTP %{http_code}]&#92;n' -H 'Host: labflow.example.test' http://127.0.0.1/
&lt;html&gt;
&lt;head&gt;&lt;title&gt;502 Bad Gateway&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
&lt;center&gt;&lt;h1&gt;502 Bad Gateway&lt;/h1&gt;&lt;/center&gt;
&lt;hr&gt;&lt;center&gt;nginx/1.24.0 (Ubuntu)&lt;/center&gt;
&lt;/body&gt;
&lt;/html&gt;
 [HTTP 502]

$ nginx -s reload      # what the handler would have done
2026/12/09 06:36:16 [notice] 6439#6439: signal process started
$ curl -s -w ' [HTTP %{http_code}]&#92;n' -H 'Host: labflow.example.test' http://127.0.0.1/
app on 5000
 [HTTP 200]</div>
<p>Tệp và <code>nginx -T</code> đều nói 5000, nhưng <code>curl</code> đi qua nginx trả <strong>502</strong>: nginx vẫn nối tới cổng 4000, nơi không còn gì nghe. Chỉ sau <code>nginx -s reload</code> (việc mà handler lẽ ra đã làm) mới ra 200. Trong lab này <code>app_port</code> là cổng của <em>ứng dụng phía sau</em>, còn nginx luôn nghe ở cổng 80, nên phép thử là <code>curl</code> qua nginx. Nếu thứ bạn đổi là cổng nginx nghe (<code>listen</code>) thì hỏi hệ điều hành: <code>ss -ltnp | grep nginx</code> trên máy ảo (cần sudo để thấy tên tiến trình) hoặc <code>curl -sI http://127.0.0.1:5000</code>; cổng mới chỉ có người nghe sau khi nginx reload.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật ufw trước khi mở cổng 22.</strong> Xoá task "Allow SSH before anything gets blocked" khỏi bản đã sửa:</p></div>
<div class="out"># delete the "Allow SSH" task
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
changed  Allow the web ports (80)
changed  Allow the web ports (443)
ok       Deny all other incoming traffic
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
(handlers not run, they were waiting: Reload nginx)
recap: ok=1 changed=7 unreachable=1 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
UNREACHABLE  Allow the web ports (80)  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=5 changed=0 unreachable=1 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Lượt 1 dừng ở <code>UNREACHABLE</code> ngay task bật tường lửa, và dòng <code>(handlers not run, ...)</code> cho biết handler đang chờ bị bỏ rơi (đúng bài học ở 7.2). Lượt 2 báo không kết nối được nữa: máy đã tự khoá.</p>
<p><strong>Máy giả đơn giản hoá chỗ này.</strong> Luật mặc định của ufw thật chấp nhận gói thuộc kết nối đang mở (ESTABLISHED), nên phiên SSH mà Ansible đang dùng thường sống tiếp, lượt 1 có thể chạy hết, và cú khoá chỉ lộ ra ở <em>kết nối mới</em>: lượt 2, hoặc một cửa sổ SSH vừa mở. Vì vậy, để thử xem có bị khoá không, cửa sổ SSH thứ hai phải được mở <em>mới sau khi bật ufw</em>; cửa sổ mở từ trước chỉ chứng minh phiên cũ còn sống. Khi đã khoá thật, bạn cần console của nhà cung cấp (VNC/serial) để vào sửa.</p>

<h3>Bản chạy thật trên máy ảo</h3>
<p>Khi máy chấm 10/10, mang đúng các tệp đó sang máy ảo Ubuntu của bài 0.1. Sửa <code>ansible_host</code> trong <code>inventory.yml</code> thành IP máy ảo của bạn và thêm khoá SSH cho <code>deploy</code> (xem 7.5).</p>
<p><strong>Điều kiện tiên quyết về sudo.</strong> Play có <code>become: true</code> còn <code>deploy</code> là user thường, nên Ansible chạy <code>sudo</code> thay bạn và không có ai gõ mật khẩu. Vì vậy <code>deploy</code> cần sudo không mật khẩu (NOPASSWD) trên máy ảo, ví dụ tạo tệp bằng <code>sudo visudo -f /etc/sudoers.d/deploy</code> với đúng một dòng <code>deploy ALL=(ALL) NOPASSWD:ALL</code> (chỉ nên làm vậy trên máy ảo thử). Thiếu điều này, play dừng ngay ở task đầu với lỗi <code>Missing sudo password</code>. Cách khác: chạy mọi lệnh <code>ansible-playbook</code> kèm <code>--ask-become-pass</code> (viết tắt <code>-K</code>) và gõ mật khẩu sudo mỗi lần.</p>
<p><strong>Trước lần chạy đầu, sửa hai giá trị trong <code>group_vars/web.yml</code>.</strong> (1) <code>ssh_allow_users</code>: thêm cả tài khoản mà công cụ máy ảo dùng để vào (<code>ubuntu</code> với Multipass, <code>vagrant</code> với Vagrant), như bài 7.5. Drop-in ghi <code>AllowUsers</code>, nên tài khoản thiếu tên sẽ bị từ chối sau khi reload, và <code>multipass shell</code>, <code>multipass exec</code> hay <code>vagrant ssh</code> không vào được nữa. (2) <code>admin_key</code>: thay chuỗi giả bằng khoá công khai thật của bạn (<code>~/.ssh/iac_lab.pub</code>), không thì có tài khoản <code>opsadmin</code> mà không ai đăng nhập được. Máy ảo Vagrant chưa có tài khoản <code>deploy</code>: tạo trước như bài 7.5. Chụp snapshot (bài 0.1) rồi hãy chạy.</p>
<p><strong>Giữ một cửa sổ SSH thứ hai mở suốt lần chạy đầu</strong> để có chỗ sửa nếu bước sshd hỏng. Nhưng đừng coi nó là bằng chứng bạn không bị khoá: ufw thật thường cho kết nối đang mở sống tiếp. Phép thử đúng là mở thêm một kết nối SSH <em>mới</em> sau khi ufw đã bật.</p>
<pre><code class="language-bash"># gói ansible đầy đủ đã kèm ansible.posix và community.general
ansible-inventory -i inventory.yml --graph
ansible-playbook site.yml --syntax-check
# máy trắng: chạy thật hai lần (--check trên máy trắng dừng giữa chừng, xem output thật bên dưới)
ansible-playbook site.yml
ansible-playbook site.yml
# máy đã dựng: xem còn tệp nào lệch
ansible-playbook site.yml --check --diff
# từ một cửa sổ MỚI, sau khi ufw bật: thử đăng nhập bằng mật khẩu, không đưa khoá
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password deploy@IP_MAY_AO</code></pre>
<h4>Ansible thật trên Ubuntu 24.04: những gì đã chạy</h4>
<p>Máy soạn dựng một container Ubuntu 24.04 trắng (Docker), cài ansible-core thật bằng pip, rồi chạy playbook lời giải. Bản thử do <code>real/make-test.mjs</code> sinh ra từ chính <code>solution/site.yml</code> và chỉ bỏ những gì container không chạy được: các task ufw, hai handler, <code>flush_handlers</code>, và <code>become</code> (container đã là root). Còn lại là mã thật: <code>apt</code>, <code>user</code>, <code>authorized_key</code>, <code>lineinfile</code>, hai <code>template</code> (có <code>validate: /usr/sbin/sshd -t -f %s</code>), <code>command: sshd -T</code>, <code>assert</code>. Tệp <code>sshd_config</code> của container chỉ có dòng <code>Include</code>, cộng một <code>50-cloud-init.conf</code> với <code>PasswordAuthentication yes</code>, đúng điều kiện của máy giả.</p>
<div class="out">$ . /etc/os-release; echo $PRETTY_NAME
Ubuntu 24.04.5 LTS
$ ansible --version | head -1
ansible [core 2.21.7]
$ ls /etc/nginx
ls: cannot access '/etc/nginx': No such file or directory

$ ansible-playbook site.yml --syntax-check
playbook: site.yml

$ ansible-playbook site.yml --check --diff     # blank machine
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
changed: [iac-web]
TASK [Install the admin key] ***************************************************
fatal: [iac-web]: FAILED! =&gt; {"changed": false, "msg": "Either user must exist or you must provide full path to key file in check mode"}
iac-web                    : ok=2    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   

$ ansible-playbook site.yml     # run 1
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
changed: [iac-web]
TASK [Install the admin key] ***************************************************
changed: [iac-web]
TASK [Mark the environment] ****************************************************
changed: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
changed: [iac-web]
TASK [Install the nginx site] **************************************************
changed: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
changed: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
ok: [iac-web] =&gt; {
    "msg": "All assertions passed"
}
iac-web                    : ok=9    changed=6    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   

$ ansible-playbook site.yml     # run 2
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
ok: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
ok: [iac-web] =&gt; {
    "msg": "All assertions passed"
}
iac-web                    : ok=9    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   

$ ansible-playbook site.yml --check --diff     # machine already built
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
ok: [iac-web]
TASK [Read the effective SSH settings] *****************************************
skipping: [iac-web]
TASK [Prove password login is off] *********************************************
skipping: [iac-web]
iac-web                    : ok=7    changed=0    unreachable=0    failed=0    skipped=2    rescued=0    ignored=0   

$ ansible-playbook site-noguard.yml --check --diff     # same, without 'when: not ansible_check_mode'
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
ok: [iac-web]
TASK [Read the effective SSH settings] *****************************************
skipping: [iac-web]
TASK [Prove password login is off] *********************************************
fatal: [iac-web]: FAILED! =&gt; {
    "msg": "Assertion failed"
}
iac-web                    : ok=7    changed=0    unreachable=0    failed=1    skipped=1    rescued=0    ignored=0   

$ sshd -T | grep -E '^(passwordauthentication|permitrootlogin|allowusers)'
permitrootlogin no
passwordauthentication no
allowusers deploy
allowusers opsadmin

$ rm /etc/ssh/sshd_config.d/01-labflow-hardening.conf; ansible-playbook site-70.yml     # drop-in named 70-
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
changed: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
fatal: [iac-web]: FAILED! =&gt; {
    "msg": "Assertion failed"
}
iac-web                    : ok=8    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   
$ ls /etc/ssh/sshd_config.d; sshd -T | grep passwordauthentication
50-cloud-init.conf
70-labflow.conf
passwordauthentication yes

$ rm /etc/ssh/sshd_config.d/*-labflow*.conf; ansible-playbook site-force.yml --check     # command forced to run in check mode, drop-in not on disk yet
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Create the admin user] ***************************************************
ok: [iac-web]
TASK [Install the admin key] ***************************************************
ok: [iac-web]
TASK [Mark the environment] ****************************************************
ok: [iac-web]
TASK [Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)] ***
ok: [iac-web]
TASK [Install the nginx site] **************************************************
ok: [iac-web]
TASK [Write the SSH drop-in] ***************************************************
changed: [iac-web]
TASK [Read the effective SSH settings] *****************************************
ok: [iac-web]
TASK [Prove password login is off] *********************************************
fatal: [iac-web]: FAILED! =&gt; {
    "msg": "Assertion failed"
}
iac-web                    : ok=8    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   </div>
<p>Đọc output theo thứ tự:</p>
<ol>
<li><strong>Máy trắng không có <code>/etc/nginx</code></strong> (dòng <code>ls</code> đầu). Task <code>apt</code> vì thế là việc thật, không phải trang trí.</li>
<li><strong><code>--check --diff</code> trên máy trắng dừng ở «Install the admin key»</strong> với <code>Either user must exist or you must provide full path to key file in check mode</code>. Ở chế độ chạy thử, task <code>user</code> chỉ <em>báo</em> sẽ tạo tài khoản chứ chưa tạo, nên task sau cần tài khoản ấy không có gì để xem trước. Kết luận: <code>--check</code> không xem trước được cả playbook trên máy chưa dựng. Dùng nó như phép kiểm "còn tệp nào lệch" trên máy đã dựng.</li>
<li><strong>Lượt thật 1 <code>changed=6</code>, lượt 2 <code>changed=0 failed=0</code>.</strong> Đây là tính idempotent đo bằng Ansible thật, không phải bản mô phỏng. <code>validate</code> qua, assert xanh.</li>
<li><strong><code>--check --diff</code> trên máy đã dựng: <code>changed=0</code> và hai task <code>skipping</code>.</strong> Hai task đó là <code>sshd -T</code> và assert, được bỏ qua nhờ <code>when: not ansible_check_mode</code>. Bản <code>site-noguard.yml</code> (cùng playbook, bỏ hai dòng <code>when</code>) cho thấy vì sao cần chúng: task <code>command</code> bị bỏ qua ở <code>--check</code>, biến <code>sshd_effective</code> chỉ là một kết quả "skipped" không có <code>stdout_lines</code>, và assert đỏ <code>Assertion failed</code>. Đó là lỗi giả do chế độ kiểm, không phải lỗi máy. Ép <code>command</code> chạy ở chế độ kiểm (<code>check_mode: false</code>) cũng không cứu được trên máy mới. Dòng cuối của output là ca đó chạy thật (<code>site-force.yml</code>, drop-in chưa có trên đĩa): <code>command</code> chạy, nhưng chế độ kiểm không ghi drop-in nên <code>sshd -T</code> vẫn ra <code>yes</code> và assert vẫn đỏ. Chỗ đúng là <code>when: not ansible_check_mode</code> cho cả hai task.</li>
<li><strong><code>sshd -T</code> in <code>allowusers</code> thành từng dòng riêng</strong> (<code>deploy</code>, <code>opsadmin</code>), còn <code>passwordauthentication no</code> là một dòng; assert chỉ cần dòng này.</li>
<li><strong>Ca <code>70-</code> trên Ubuntu thật:</strong> sau khi đổi tên drop-in, tệp được ghi (<code>changed</code>), nhưng assert đỏ và <code>sshd -T</code> vẫn <code>passwordauthentication yes</code>. Hai tệp nằm trên đĩa, <code>50-cloud-init.conf</code> được đọc trước. Đây là bẫy "70-" ở trên, không còn là mô phỏng.</li>
</ol>
<p>Một điều nữa mà chế độ kiểm không bắt được. Thử cho module <code>template</code> ghi vào một thư mục chưa tồn tại:</p>
<div class="out">$ ansible-playbook nodir.yml --check --diff
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Write a file into /etc/no-such-dir] **************************************
changed: [iac-web]
iac-web                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   

$ ansible-playbook nodir.yml
TASK [Gathering Facts] *********************************************************
ok: [iac-web]
TASK [Write a file into /etc/no-such-dir] **************************************
fatal: [iac-web]: FAILED! =&gt; {"changed": false, "checksum": "cab91771632193b3328e8d011b138362495f6290", "msg": "Destination directory /etc/no-such-dir does not exist"}
iac-web                    : ok=1    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0   </div>
<p><code>--check</code> báo <code>changed</code> (trông ổn) còn lần chạy thật <code>FAILED</code> với <code>Destination directory ... does not exist</code>. Đó cũng là lỗi mà playbook khởi đầu gặp trên máy trắng khi thiếu nginx. Bài học: <code>--check</code> xanh không bảo đảm lần chạy thật xanh, nên lab đòi chạy thật hai lần và đọc recap.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy ảo của bạn, cần thấy:</strong> <code>--graph</code> liệt kê <code>iac-web</code> dưới nhóm <code>web</code>; <code>--syntax-check</code> không báo lỗi; lần chạy thật thứ nhất có nhiều <code>changed</code> và <strong>ufw thật, handler nạp lại nginx và ssh qua systemd, <code>become</code> qua sudo</strong> chạy được (đây là những phần container không thử); lần thứ hai dòng cuối có <code>changed=0</code>; <code>--check --diff</code> sau đó cho <code>changed=0</code> và bỏ qua hai task cuối; lệnh <code>ssh</code> cuối bị từ chối vì máy không còn nhận mật khẩu. Trang <a href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html">Validating tasks: check mode and diff mode</a> mô tả chế độ kiểm. <strong>Đạt khi:</strong> lần hai <code>changed=0 failed=0 unreachable=0</code>; một kết nối SSH <em>mới</em>, mở sau khi ufw bật, vẫn vào được; và đăng nhập bằng mật khẩu bị từ chối. Không đạt một trong ba thì ghi "chưa đạt" kèm output, đừng ghi là xong.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Nhận lại playbook của người khác là việc thường ngày.</strong> Ở dự án outsourcing, bạn hiếm khi viết từ trang trắng; bạn nhận repo của khách hoặc của người đi trước. Quy trình của lab này là quy trình thật: đo trước (chạy hai lần, đọc recap), sửa nhỏ từng PR, chứng minh bằng output, rồi mới chạm vào máy thật.</li>
<li><strong>PR kèm bằng chứng.</strong> Mô tả PR đính kèm phần trích của <code>--check --diff</code> (nếu có), recap của lần chạy hai, và người review đọc chúng trước khi đọc code. Review một thay đổi hạ tầng giống review một đơn thuốc: xem nó định làm gì và chứng cứ nó đã làm đúng.</li>
<li><strong>Lần hai <code>changed=0</code> là cổng tự động.</strong> Pipeline CI chạy playbook hai lần trên máy thử, hỏng nếu lần hai còn <code>changed</code>. Công cụ lint (kiểm tĩnh) như <a href="https://ansible.readthedocs.io/projects/lint/">ansible-lint</a> bắt thêm các lỗi như tên module ngắn hoặc <code>shell</code> dùng sai chỗ.</li>
<li><strong>Chọn máy thật hẹp.</strong> Chạy lên prod thì giới hạn bằng <code>--limit</code> hoặc nhóm riêng. Sự cố S3 tháng 02/2017 của AWS bắt đầu khi một thành viên đội S3 chạy một quy trình có sẵn để gỡ một số nhỏ máy chủ và một tham số đầu vào bị nhập sai, nên số máy bị gỡ lớn hơn dự định (<a href="https://aws.amazon.com/message/41926/">thông báo của AWS</a>). Bài học áp được cho Ansible: mẫu chọn máy là một tham số, kiểm nó trước khi bấm.</li>
<li><strong>Không sửa tay.</strong> Ai đó SSH vào sửa một dòng cho "nhanh" thì lần chạy sau của playbook hoặc ghi đè nó, hoặc (tệ hơn) không thấy nó. Mọi thay đổi đi qua repo. Knight Capital năm 2012, theo các phân tích công khai, gặp sự cố lớn khi một trong nhóm máy chủ không nhận cùng bản triển khai như những máy còn lại. Mình không có trang chính thức đọc được cho vụ này nên chỉ nêu ý định tính: hạ tầng lệch nhau theo từng máy là thứ playbook chạy đều đặn sinh ra để chặn.</li>
<li><strong>Tuần đầu của intern DevOps.</strong> Việc hay gặp: được giao chạy lại playbook trên staging và đọc recap; nhận một task <code>shell</code> trong repo và đổi nó sang module; nhận lỗi "đã chạy mà máy không đổi" để tìm vì sao (thường là thứ tự biến hoặc handler chưa chạy). Kỹ năng của lab này là đúng những việc đó.</li>
<li><strong>Góc kẻ xấu: repo playbook là chìa khoá cả đội máy.</strong> Playbook chạy bằng quyền cao (<code>become: true</code>) trên mọi máy trong inventory, nên ai sửa được repo thì có quyền root khắp nơi. Vì thế: bảo vệ nhánh chính, bắt buộc review, không chạy playbook từ máy cá nhân lên prod, và để bí mật trong Vault (chương 8), không trong repo.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher).</strong> "Bạn chạy một playbook hai lần, lần hai vẫn báo <code>changed=3</code>. Bạn nghĩ gì và làm gì?"</p>
<ul>
<li><em>Trả lời mẫu:</em> có ba task không idempotent. Tôi xem dòng nào <code>changed</code> ở lần hai; thường là <code>shell</code>/<code>command</code> chạy vô điều kiện hoặc <code>echo &gt;&gt;</code> làm tệp phình. Tôi thay bằng module so trước rồi mới đổi (<code>lineinfile</code>, <code>user</code>, <code>template</code>), hoặc thêm <code>creates</code> khi bắt buộc dùng lệnh.</li>
<li><em>Đào sâu:</em> "Sao không thêm <code>changed_when: false</code> cho nhanh?" — vì đó chỉ che con số; thay đổi vẫn xảy ra mỗi lần, chỉ là bảng báo cáo không còn nói thật nữa.</li>
<li><em>Lỗi hay gặp:</em> trả lời "chạy lại cũng không sao" hoặc dùng <code>changed_when: false</code> như cách sửa mặc định.</li>
</ul>
<p><strong>Câu 2 (fresher).</strong> "Tôi đặt <code>app_port</code> trong <code>host_vars</code> nhưng máy vẫn dùng giá trị khác. Tại sao?"</p>
<ul>
<li><em>Trả lời mẫu:</em> thứ tự ưu tiên biến. <code>vars:</code> của play, <code>--extra-vars</code> và vài tầng khác đè <code>host_vars</code>. Tôi tìm xem giá trị kia được đặt ở tầng nào, rồi dời giá trị về một chỗ.</li>
<li><em>Đào sâu:</em> "Người dùng playbook nên đặt biến đổi được ở đâu?" — ở <code>defaults</code> của role hoặc <code>group_vars</code>, vì tầng thấp dễ bị đè một cách chủ ý.</li>
<li><em>Lỗi hay gặp:</em> đổ lỗi cho Ansible, hoặc đổi sang <code>--extra-vars</code> rồi quên.</li>
</ul>
<p><strong>Câu 3 (1–2 năm).</strong> "Làm sao bật ufw trên máy từ xa mà không tự khoá?"</p>
<ul>
<li><em>Trả lời mẫu:</em> mở cổng SSH trước, đặt mặc định chặn sau, bật cuối cùng; giữ sẵn một phiên SSH thứ hai; dùng một chốt kiểm (assert) đầu play để dừng nếu người dùng kết nối không nằm trong danh sách được phép.</li>
<li><em>Đào sâu:</em> "Docker publish cổng thì ufw có chặn được không?" — không chặn đáng tin, vì Docker thêm luật riêng của nó (xem bài ufw ở deploy-vps 12.3).</li>
<li><em>Đào sâu:</em> "<code>sshd -T</code> đã ra <code>passwordauthentication no</code>, vậy sshd đang chạy đã tắt mật khẩu chưa?" — chưa chắc: <code>sshd -T</code> in cấu hình đọc từ tệp trên đĩa, không hỏi tiến trình đang chạy. Nó chứng minh thứ tự tệp và giá trị gộp. Tiến trình đã nạp hay chưa thì chứng minh bằng handler nạp lại, rồi một phép thử đăng nhập mật khẩu thật sự bị từ chối.</li>
<li><em>Lỗi hay gặp:</em> bật trước rồi mới nghĩ tới cổng; đổi cổng SSH trong luật ufw nhưng không đổi cổng sshd đang nghe.</li>
</ul>
<p><strong>Câu 4 (3+ năm).</strong> "Bạn nhận playbook của người khác và chưa dám chạy lên prod. Quy trình của bạn?"</p>
<ul>
<li><em>Trả lời mẫu:</em> đọc trước, lint, chạy <code>--check --diff</code> trên staging, chạy hai lần trên một máy thử giống prod và đọc recap, sửa từng PR nhỏ, chạy prod với <code>--limit</code> một máy đầu tiên, và có đường quay lại viết sẵn (sửa tiến chứ không chỉ revert).</li>
<li><em>Đào sâu:</em> "<code>--check</code> có luôn đúng không?" — không: task chạy lệnh (<code>shell</code>, <code>command</code>) bị bỏ qua, nên task sau đọc kết quả của chúng sẽ gãy. Chính playbook của lab này dính bẫy đó: <code>sshd -T</code> và <code>assert</code> phải mang <code>when: not ansible_check_mode</code>, nếu không assert đỏ vì <code>sshd_effective</code> không có <code>stdout_lines</code>. Ngoài ra, trên máy trắng <code>authorized_key</code> dừng vì tài khoản chưa tạo, và <code>template</code> vào thư mục chưa có vẫn báo <code>changed</code> mà chạy thật thì lỗi.</li>
<li><em>Lỗi hay gặp:</em> coi <code>--check</code> là bằng chứng đủ, hoặc chạy thẳng lên toàn bộ inventory.</li>
</ul>

<h3>Với cuongthai.com: khi nào đáng làm</h3>
<p>Hiện tại cuongthai.com chạy trên một VPS và được dựng bằng tay cộng script. Những thứ playbook của lab này làm (SSH, ufw, nginx) nằm trong "hạ tầng dựng tay" đó. Hai sự cố thật của web này chính là hai bẫy ở trên:</p>
<ul>
<li>Drop-in sshd tên <code>70-</code> bị <code>50-cloud-init</code> thắng: tệp đã ghi nhưng không có hiệu lực. Bẫy "70-" ở trên là bản mô phỏng của chuyện này, và <code>assert</code> với <code>sshd -T</code> là thứ lẽ ra bắt được nó.</li>
<li>Script <code>deploy-nha.sh</code> "chưa bao giờ deploy thay đổi nginx", vì cấu hình nginx là thứ bind-mount (gắn thư mục từ máy chủ vào container) nằm ngoài ảnh Docker. Cùng họ với bẫy thiếu <code>notify</code>: thay đổi đã nằm trong repo mà máy đang chạy vẫn giữ cấu hình cũ. Bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2</a> đã đi sâu phần này.</li>
</ul>
<p>Khi nào một VPS cộng script vẫn đủ? Khi chỉ một người chạm vào máy, máy ít khi phải dựng lại, và bạn nhớ được mọi thứ đã sửa tay. Khi nào đáng chuyển sang playbook? Khi bạn cần máy thứ hai (staging, hoặc dựng lại sau sự cố), khi người thứ hai bắt đầu chạm vào VPS, hoặc khi bạn đã một lần phải đoán "lần trước mình sửa gì trên máy này". Cái giá: viết và giữ playbook đúng theo thực tế, kèm một máy thử để kiểm lần chạy hai.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm chế độ <code>--check</code> cho <code>twice.mjs</code>: tính xem task nào sẽ <code>changed</code> nhưng không ghi gì lên máy giả. Rồi dùng nó để tìm ra task <code>shell</code> mà <code>--check</code> thật sẽ bỏ qua.</li>
<li>Thêm tiêu chí C10 vào <code>grade.mjs</code>: không task nào dùng <code>command</code>/<code>shell</code> ngoài <code>sshd -T</code>. Sau đó thử thêm một task <code>shell</code> hợp lệ có <code>creates</code> và quyết định bộ chấm có nên cho qua không.</li>
<li>Trên máy ảo thật: chạy <a href="https://ansible.readthedocs.io/projects/lint/">ansible-lint</a> lên <code>site.yml</code> và ghi lại mọi cảnh báo mà bộ chấm của bạn không bắt được.</li>
</ul>

<h3>🛠 Mốc dự án 7</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (<strong>Hạ tầng LabFlow bằng code</strong> hoặc đề riêng). Mốc 7 biến "máy Ubuntu trắng" thành "máy web đã được cấu hình, chứng minh được". Mốc 8 sẽ biến playbook này thành role, cất bí mật và triển khai Docker Compose.</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol>
<li><code>inventory.yml</code>, <code>group_vars/</code> và <code>host_vars/</code> cho ít nhất một máy ảo của bạn (từ bài 0.1).</li>
<li><code>site.yml</code> làm đủ: tạo tài khoản quản trị kèm khoá công khai, drop-in SSH tên <code>01-…</code> có <code>validate</code>, ufw theo đúng thứ tự, ít nhất một template có biến riêng của từng máy, handler, và bằng chứng <code>assert</code> với <code>sshd -T</code>.</li>
<li>Output lần chạy hai trên máy ảo thật có <code>changed=0</code> (dán recap vào <code>docs/ket-qua-7.md</code>), kèm phép thử đăng nhập bằng mật khẩu bị từ chối.</li>
<li><code>docs/ket-qua-7.md</code> ghi ít nhất ba lỗi bạn gặp trên đường làm (lỗi, cách phát hiện, cách sửa).</li>
</ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Một lần chạy <code>ansible-lint</code> sạch, hoặc một chốt kiểm đầu play từ chối chạy khi <code>ansible_user</code> là <code>root</code>.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table>
<thead><tr><th>Đề tài</th><th>Máy web bạn dựng ở mốc này</th></tr></thead>
<tbody>
<tr><td>Hạ tầng LabFlow bằng code (đề mẫu của khoá)</td><td>Máy web nginx cho hệ thống đặt phòng lab, proxy về cổng API 4000</td></tr>
<tr><td>Thư viện trường</td><td>Máy web nginx cho trang tra cứu sách, proxy về cổng ứng dụng; tài khoản quản trị riêng cho thủ thư</td></tr>
<tr><td>Quản lý nhà trọ / ký túc xá</td><td>Máy web nginx cho trang báo cáo thu tiền; chỉ mở cổng 80 và 443 ra ngoài</td></tr>
<tr><td>Nền tảng khoá học online</td><td>Máy web nginx cho trang học; một biến <code>server_name</code> riêng cho từng môi trường</td></tr>
<tr><td>Đặt đồ ăn nhiều quán</td><td>Máy web nginx cho trang đặt món; chốt <code>assert</code> kiểm cả cổng ứng dụng đúng như đã khai</td></tr>
<tr><td>Đề tài tự chọn</td><td>Làm đủ bốn yêu cầu trên cho một dịch vụ web bất kỳ của bạn; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế</td></tr>
</tbody>
</table>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + commit/tag của mốc này</li><li><code>docs/ket-qua-7.md</code> có recap lần chạy hai và phép thử mật khẩu</li></ul>
<p><strong>Đạt khi:</strong> trên máy ảo mới (có nginx hay chưa đều được, playbook tự cài; <code>deploy</code> có sudo không mật khẩu hoặc bạn thêm <code>--ask-become-pass</code>), từ repo, một lệnh <code>ansible-playbook site.yml</code> dựng được máy; lần chạy thứ hai <code>changed=0</code>; <code>assert</code> xanh; <code>git log -p</code> không có bí mật thật nào. Chưa có máy ảo thì ghi rõ "chưa chạy trên máy thật" trong README, đừng ghi là đã đạt.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>PR 1 — Đúng máy, đúng biến</h4>
<p>Đổi <code>hosts: webservers</code> thành <code>hosts: web</code>. Chỉ sửa thế thôi, rồi chạy lại:</p>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
FAILED  Install the nginx site  =&gt; 'server_name' is undefined
recap: ok=0 changed=3 unreachable=0 failed=1 skipped=0
--- run 2
FAILED  Create the admin user  =&gt; useradd: user 'opsadmin' already exists (rc=9)
recap: ok=0 changed=0 unreachable=0 failed=1 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Giờ playbook chạy được và lộ lỗi mới: template nhắc tới biến <code>server_name</code> chưa khai báo (lượt 1 dừng ở task nginx), và lượt 2 dừng ngay task đầu vì <code>useradd</code> không chạy lại được. Đây là chuyện "lỗi thứ hai chỉ lộ sau khi dọn lỗi thứ nhất". Tiếp tục PR 1: xoá hai dòng <code>vars:</code> của play, và thêm biến vào <code>group_vars/web.yml</code>:</p>
<pre><code class="language-yaml"># site.yml: xoá hai dòng này (vars: của play đè host_vars)
#   vars:
#     app_port: 3000
# group_vars/web.yml: thêm dòng này
server_name: labflow.example.test</code></pre>
<p>Chạy lại. Lỗi biến đã hết, nhưng lộ ngay lỗi kế tiếp:</p>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
FAILED  Install the nginx site  =&gt; Destination directory /etc/nginx/conf.d does not exist
recap: ok=0 changed=3 unreachable=0 failed=1 skipped=0
--- run 2
FAILED  Create the admin user  =&gt; useradd: user 'opsadmin' already exists (rc=9)
recap: ok=0 changed=0 unreachable=0 failed=1 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Máy Ubuntu trắng chưa cài nginx, nên thư mục <code>/etc/nginx/conf.d</code> chưa tồn tại, và <code>template</code> không tự tạo thư mục cha của <code>dest</code> nên dừng. Ansible thật báo đúng như vậy (xem output thật ở mục «Bản chạy thật»). Một máy giả dễ dãi, dựng sẵn nginx và tự tạo thư mục, sẽ che mất lỗi này; máy giả của lab bắt đầu từ Ubuntu trắng. Thêm task cài nginx <em>trước</em> task ghi site:</p>
<pre><code class="language-yaml"># site.yml: task mới, đặt ngay TRƯỚC "Install the nginx site"
- name: Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
  ansible.builtin.apt:
    name: nginx
    state: present
    update_cache: true</code></pre>
<div class="out">PASS  C1 the play matches at least one host
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
FAIL  C3 second run changes nothing  &lt;- run 2 recap: changed=0, failed=1, unreachable=0
FAIL  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2  &lt;- run 1 events: [nginx:restarted], run 2 events: []
PASS  C5 the nginx site proxies to the port from host_vars
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes
FAIL  C7 firewall on, SSH allowed, never locked out  &lt;- ufw on=true, allow=[]
FAIL  C8 every task uses a fully qualified module name  &lt;- short names: shell, shell, shell
FAIL  C9 an assert proves passwordauthentication no after the change  &lt;- no assert task checks sshd -T output
2/10 points
exit=1</div>
<p>Điểm 2/10: C1 và C5 xanh. Bạn đã dọn xong phần biến và phần nginx. Cổng 4000 đã vào tệp nginx.</p>
<h4>PR 2 — Module thay shell</h4>
<p>Thay hai task dùng <code>shell</code>. Trước hết thử viết <code>lineinfile</code> mà quên <code>create: true</code>:</p>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
FAILED  Mark the environment  =&gt; /etc/labflow.env does not exist (lineinfile needs create: true)
recap: ok=0 changed=2 unreachable=0 failed=1 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
FAILED  Mark the environment  =&gt; /etc/labflow.env does not exist (lineinfile needs create: true)
recap: ok=2 changed=0 unreachable=0 failed=1 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Máy giả cũng làm đúng như module thật: tệp chưa có thì <code>lineinfile</code> dừng, trừ khi bạn nói rõ cho phép tạo. Sửa lại:</p>
<pre><code class="language-yaml">- name: Create the admin user
  ansible.builtin.user:
    name: "{{ admin_user }}"
    shell: /bin/bash

- name: Mark the environment
  ansible.builtin.lineinfile:
    path: /etc/labflow.env
    regexp: "^APP_ENV="
    line: APP_ENV=prod
    create: true
    mode: "0644"

- name: Restart nginx
  ansible.builtin.shell: systemctl restart nginx   # tạm thời: PR 3 sẽ xoá</code></pre>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
changed  Restart nginx
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=0 changed=6 unreachable=1 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
changed  Restart nginx
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=5 changed=1 unreachable=1 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<div class="out">PASS  C1 the play matches at least one host
FAIL  C2 both runs finish without FAILED or UNREACHABLE  &lt;- UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
FAIL  C3 second run changes nothing  &lt;- run 2 recap: changed=1, failed=0, unreachable=1
FAIL  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2  &lt;- run 1 events: [nginx:restarted], run 2 events: [nginx:restarted]
PASS  C5 the nginx site proxies to the port from host_vars
FAIL  C6 sshd effective: passwordauthentication no  &lt;- effective: passwordauthentication yes
FAIL  C7 firewall on, SSH allowed, never locked out  &lt;- ufw on=true, allow=[]
PASS  C8 every task uses a fully qualified module name
FAIL  C9 an assert proves passwordauthentication no after the change  &lt;- no assert task checks sshd -T output
3/10 points
exit=1</div>
<p>3/10. Lượt hai vẫn đỏ vì task <code>Restart nginx</code> luôn <code>changed</code> (bạn thấy nó ở lượt hai trong output của PR 2), và ufw vẫn chặn cửa.</p>
<h4>PR 3 — Handler</h4>
<p>Xoá task <code>Restart nginx</code>, thêm <code>notify</code> vào task cài site và khối <code>handlers</code>:</p>
<pre><code class="language-yaml">- name: Install the nginx site
  ansible.builtin.template:
    src: labflow.conf.j2
    dest: /etc/nginx/conf.d/labflow.conf
    mode: "0644"
  notify: Reload nginx

# cuối play, cùng cấp với tasks:
  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded</code></pre>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
(handlers not run, they were waiting: Reload nginx)
recap: ok=0 changed=5 unreachable=1 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
UNREACHABLE  Turn the firewall on  =&gt; ufw is on and nothing allows port 22: Ansible just lost its way in
recap: ok=5 changed=0 unreachable=1 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication yes
exit=0</div>
<p>Lượt 1 dừng ở ufw (chưa sửa) và dòng <code>(handlers not run, they were waiting: Reload nginx)</code> cho thấy handler bị bỏ rơi. Handler không thay được việc sửa nguyên nhân gốc. Sang PR 4.</p>
<h4>PR 4 — SSH và ufw không tự khoá</h4>
<p>Lời giải đầy đủ của <code>site.yml</code> sau PR 4:</p>
<pre><code class="language-yaml">- name: Build the LabFlow web host
  hosts: web
  become: true

  tasks:
    - name: Create the admin user
      ansible.builtin.user:
        name: "{{ admin_user }}"
        shell: /bin/bash

    - name: Install the admin key
      ansible.posix.authorized_key:
        user: "{{ admin_user }}"
        key: "{{ admin_key }}"

    - name: Mark the environment
      ansible.builtin.lineinfile:
        path: /etc/labflow.env
        regexp: "^APP_ENV="
        line: APP_ENV=prod
        create: true
        mode: "0644"

    - name: Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Install the nginx site
      ansible.builtin.template:
        src: labflow.conf.j2
        dest: /etc/nginx/conf.d/labflow.conf
        mode: "0644"
      notify: Reload nginx

    - name: Allow SSH before anything gets blocked
      community.general.ufw:
        rule: allow
        port: "22"
        proto: tcp

    - name: Allow the web ports
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ public_tcp_ports }}"

    - name: Deny all other incoming traffic
      community.general.ufw:
        default: deny
        direction: incoming

    - name: Turn the firewall on
      community.general.ufw:
        state: enabled

    - name: Write the SSH drop-in
      ansible.builtin.template:
        src: 01-hardening.conf.j2
        dest: /etc/ssh/sshd_config.d/01-labflow-hardening.conf
        mode: "0644"
        validate: /usr/sbin/sshd -t -f %s
      notify: Reload ssh

    - name: Apply pending reloads now, before the proof
      ansible.builtin.meta: flush_handlers

    - name: Read the effective SSH settings
      ansible.builtin.command: /usr/sbin/sshd -T
      register: sshd_effective
      changed_when: false
      when: not ansible_check_mode

    - name: Prove password login is off
      ansible.builtin.assert:
        that:
          - "'passwordauthentication no' in sshd_effective.stdout_lines | map('lower')"
      when: not ansible_check_mode

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded

    - name: Reload ssh
      ansible.builtin.service:
        name: ssh
        state: reloaded</code></pre>
<div class="out">SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
changed  Create the admin user
changed  Install the admin key
changed  Mark the environment
changed  Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
changed  Allow SSH before anything gets blocked
changed  Allow the web ports (80)
changed  Allow the web ports (443)
ok       Deny all other incoming traffic
changed  Turn the firewall on
changed  Write the SSH drop-in
changed  [handler] Reload nginx
changed  [handler] Reload ssh
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=3 changed=12 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>
<p>Đọc lượt 1: handler <code>Reload nginx</code> và <code>Reload ssh</code> chạy ở cuối nhờ <code>flush_handlers</code>, trước task đọc <code>sshd -T</code>. Lượt 2 không có <code>changed</code> nào, và cũng không có dòng handler nào, vì không task nào báo đổi. Hai chỗ mới so với bản khởi đầu cần nhớ lý do: task <code>apt</code> cài nginx đứng <em>trước</em> task ghi tệp site (máy trắng không có <code>/etc/nginx</code>), và hai task cuối (<code>sshd -T</code> và <code>assert</code>) mang <code>when: not ansible_check_mode</code>. Ở <code>--check</code>, task <code>command</code> bị bỏ qua nên <code>sshd_effective</code> không có <code>stdout_lines</code> và assert đỏ; còn nếu ép <code>command</code> chạy ở chế độ kiểm thì drop-in chưa được ghi nên <code>sshd -T</code> vẫn ra <code>yes</code> và assert vẫn đỏ. Cả hai đều là lỗi giả của chế độ kiểm, và output thật ở mục «Bản chạy thật» cho thấy cả hai. Máy giả sau cùng:</p>
<div class="out">$ ls .sim-host/etc/ssh/sshd_config.d
01-labflow-hardening.conf
50-cloud-init.conf
$ cat .sim-host/etc/nginx/conf.d/labflow.conf
# Managed by Ansible - do not edit by hand
server {
    listen 80;
    server_name labflow.example.test;

    location / {
        proxy_pass http://127.0.0.1:4000;
    }
}
$ cat .sim-host/etc/labflow.env
APP_ENV=prod</div>
<div class="out">PASS  C1 the play matches at least one host
PASS  C2 both runs finish without FAILED or UNREACHABLE
PASS  C3 second run changes nothing
PASS  C4 handlers: nginx and ssh reloaded once on run 1, never on run 2
PASS  C5 the nginx site proxies to the port from host_vars
PASS  C6 sshd effective: passwordauthentication no
PASS  C7 firewall on, SSH allowed, never locked out
PASS  C8 every task uses a fully qualified module name
PASS  C9 an assert proves passwordauthentication no after the change
10/10 points
exit=0</div>
<p>Lịch sử Git, mỗi PR một commit:</p>
<div class="out">$ git log --format=%s
pr4: ssh drop-in first, firewall in order, proof
pr3: reload nginx through a handler
pr2: user and lineinfile modules
pr1: right host group, host_vars wins, server_name defined, nginx installed
start: handed over</div>
<p>Đọc lại YAML bằng <code>js-yaml</code> để chắc cú pháp đúng, và bản lời giải trùng với bản đã làm qua bốn PR:</p>
<div class="out">inventory.yml: web
group_vars/web.yml: app_port, admin_user, admin_key, ssh_allow_users, server_name, public_tcp_ports
host_vars/iac-web.yml: app_port
site.yml: name, hosts, become, tasks, handlers
solution/site.yml: name, hosts, become, tasks, handlers
same as final: true</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lab đã 10/10. Chạy <code>node twice.mjs</code> để có máy giả mới, rồi đổi <code>host_vars/iac-web.yml</code> thành <code>app_port: 5000</code>. <em>Đoán trước</em> task nào sẽ <code>changed</code>, rồi chạy <code>node twice.mjs --keep</code> (giữ máy giả cũ). Hoàn tác bằng <code>git checkout -- host_vars</code>.</li>
<li>Thêm <code>- 8080</code> vào <code>public_tcp_ports</code> trong <code>group_vars/web.yml</code>, nhưng trước đó chạy <code>node twice.mjs</code> một lần để có máy giả mới với danh sách cổng cũ. Thêm xong thì chạy <code>node twice.mjs --keep</code>. Hoàn tác.</li>
<li>Đổi tên drop-in thành <code>70-labflow.conf</code> (đổi <code>dest</code>), đoán dòng nào của <code>grade.mjs</code> đỏ trước khi chạy. Hoàn tác.</li>
<li>Xoá <code>notify: Reload ssh</code>. Chạy <code>node grade.mjs</code>: tiêu chí nào đỏ và vì sao các tiêu chí khác vẫn xanh? Hoàn tác.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 chỉ có hai dòng <code>changed</code> ở lượt 1 (<code>Install the nginx site</code> và <code>[handler] Reload nginx</code>) và lượt 2 <code>changed=0</code>; bước 2 chỉ có đúng một dòng <code>changed</code> là <code>Allow the web ports (8080)</code>; bước 3 báo C2, C3, C6 đỏ và có dòng <code>Assertion failed</code>; bước 4 chỉ C4 đỏ (9/10); cuối cùng <code>node grade.mjs</code> lại in <code>10/10 points</code>.</p></div>
<p>Cả bốn bước chạy được thật ở máy soạn. Bước 1 và 2 có output tương ứng:</p>
<div class="out"># host_vars/iac-web.yml: app_port 4000 -&gt; 5000
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
changed  Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
changed  [handler] Reload nginx
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=12 changed=2 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>
<div class="out"># group_vars/web.yml: public_tcp_ports gets 8080
SIMULATION (not real ansible-playbook) - rules from the playbook, handler, variable-precedence and module pages on docs.ansible.com
--- run 1
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
changed  Allow the web ports (8080)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=13 changed=1 unreachable=0 failed=0 skipped=0
--- run 2
ok       Create the admin user
ok       Install the admin key
ok       Mark the environment
ok       Install nginx (a blank Ubuntu has no /etc/nginx and no nginx service)
ok       Install the nginx site
ok       Allow SSH before anything gets blocked
ok       Allow the web ports (80)
ok       Allow the web ports (443)
ok       Allow the web ports (8080)
ok       Deny all other incoming traffic
ok       Turn the firewall on
ok       Write the SSH drop-in
ok       Read the effective SSH settings
ok       Prove password login is off
recap: ok=14 changed=0 unreachable=0 failed=0 skipped=0
--- effective sshd settings on the fake host (disk, simulated sshd -T)
passwordauthentication no
permitrootlogin no
exit=0</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Idempotent (chạy lại không đổi)</span><span class="v">Chạy thêm lần nữa không làm máy khác đi; lần hai phải <code>changed=0</code>.</span></div>
<div class="kv"><span class="k">Handler (việc chạy khi được báo)</span><span class="v">Task chạy cuối play, một lần, chỉ khi có task <code>notify</code> nó và task đó đã đổi gì.</span></div>
<div class="kv"><span class="k">FQCN (tên module đầy đủ)</span><span class="v">Dạng <code>namespace.collection.module</code>, không nhầm nguồn.</span></div>
<div class="kv"><span class="k">Precedence (thứ tự ưu tiên biến)</span><span class="v">Khi một biến khai báo nhiều chỗ, tầng cao hơn thắng; <code>vars:</code> của play cao hơn <code>host_vars</code>.</span></div>
<div class="kv"><span class="k">Drop-in (tệp cấu hình nhỏ thả vào thư mục)</span><span class="v">Tệp trong <code>sshd_config.d</code>, đọc theo thứ tự tên; giá trị đầu tiên thắng.</span></div>
<div class="kv"><span class="k">Check mode (chế độ chạy thử)</span><span class="v">Cờ <code>--check</code>: tính xem sẽ đổi gì mà không đổi; task lệnh bị bỏ qua.</span></div>
<div class="kv"><span class="k">Simulation (mô phỏng)</span><span class="v">Chương trình tự viết bắt chước một công cụ theo quy tắc trong tài liệu; không thay được bản thật.</span></div>
<div class="kv"><span class="k">Fix forward (sửa tiến)</span><span class="v">Thêm một commit sửa lỗi thay vì quay về bản cũ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhận playbook của người khác thì đo trước: chạy hai lần, đọc recap, rồi mới sửa; mỗi PR một ý, kèm bằng chứng và đường quay lại.</li>
<li>Lần chạy thứ hai phải <code>changed=0</code>, và con số đó phải đến từ module đúng chứ không từ <code>changed_when: false</code> che đậy.</li>
<li>Biến đặt ở chỗ người triển khai đổi được; <code>vars:</code> của play đè <code>host_vars</code> mà không báo lỗi.</li>
<li>Thiếu <code>notify</code> hay handler bị bỏ rơi nghĩa là "tệp đã đổi, tiến trình chưa biết": chỉ chứng minh bằng cách hỏi trạng thái đang chạy.</li>
<li>Mở cổng SSH trước khi bật ufw; drop-in SSH tên <code>01-</code>; chốt bằng <code>sshd -T</code> và <code>assert</code> (chứng minh thứ tự tệp), rồi phép thử mật khẩu bị từ chối (chứng minh tiến trình).</li>
<li>Bộ chấm và mô phỏng không thay được Ansible thật, và <code>--check</code> xanh cũng không thay được lần chạy thật: tự bạn phải chạy bước máy ảo và ghi lại kết quả.</li>
</ul>

<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_handlers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Ansible — Handlers</span><span class="lc-sub">Khi nào handler chạy, chạy mấy lần, và chuyện gì xảy ra khi task lỗi giữa chừng.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Ansible — Using variables</span><span class="lc-sub">Mục thứ tự ưu tiên biến: tầng nào đè tầng nào.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_checkmode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Ansible — Check mode và diff mode</span><span class="lc-sub">Chạy thử không đổi gì, và những task mà chế độ này bỏ qua.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/ansible/builtin/lineinfile_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Ansible — module lineinfile</span><span class="lc-sub">create, regexp, line: cách đảm bảo đúng một dòng trong tệp.</span></span>
</a>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/collections/community/general/ufw_module.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Ansible — module ufw</span><span class="lc-sub">rule, default, state và cảnh báo luật cũ còn lại.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd_config(5)</span><span class="lc-sub">Luật giá trị đầu tiên, Include và từng từ khoá.</span></span>
</a>
<a class="link-card" href="https://ansible.readthedocs.io/projects/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">ansible-lint</span><span class="lc-sub">Máy kiểm tĩnh cho playbook: tên module, shell dùng sai chỗ, và nhiều luật khác.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS — thông báo sự cố S3 (02/2017)</span><span class="lc-sub">Bản mô tả chính thức: một tham số nhập sai và hệ quả.</span></span>
</a>
<p>Đọc tiếp: <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-7-quiz">7.7 — Kiểm tra chương 7</a> · <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-8-1-role">8.1 — Role</a> · <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7 (8 câu)",
      slug: "iac-7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống của chương 7: chọn máy bằng mẫu, handler bị mất, --check trên máy trắng, lệnh shell phá idempotent, thứ tự ưu tiên biến, dictionary bị thay trọn, drop-in sshd thua tệp đứng trước và validate chặn tệp lỗi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Quiz</span>
<h2>"The playbook went green" is not "the machine changed": ask what is actually in effect</h2>
<p class="lead">Eight situations from Chapter 7, in lesson order; the questions appear below this text, 1 point each, 12 minutes. In each one, separate four things: what the playbook says, what Ansible reports, what is on the disk, and what the running program has loaded.</p>
<div class="callout ok"><p><strong>How the behaviour was checked.</strong> Everything behind the questions was run for real on Ubuntu 24.04 in Docker: Ansible 2.21.7 (real playbooks, run twice), nginx 1.24 and OpenSSH 9.6 with a running daemon. The outputs are in chay/iac-7-7-quiz/. Not exercised: systemd (a reload was sent as a signal) and ufw.</p></div>
<div class="callout ok"><p>Aim for 7/8. If you miss one, reopen its lesson: question 1 is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1 Inventory</a>, questions 2–3 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2 Playbooks</a>, question 4 is <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 Idempotency</a>, questions 5–6 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4 Variables and templates</a>, questions 7–8 are <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 SSH hardening</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-6-lab">Lab 7</a> puts them together; redo it if two or more answers were wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can pick machines with a pattern (group, intersection with &amp;, exclusion with !) and quote it for the shell.</li>
<li>I know when a handler (a task that runs only when called) is lost, and what --check (a rehearsal that writes nothing) cannot follow.</li>
<li>I can tell a task that is idempotent (safe to run again, with the same result) from a shell line that only looks like one.</li>
<li>I can say which of group_vars, host_vars and the play's own vars: wins, and why a whole dictionary is replaced, not merged.</li>
<li>I know that sshd keeps the first value it reads and reads drop-in files in name order, and that sshd -T shows what a newly started sshd would decide, not what the running one has loaded.</li>
<li>I know what validate: protects, and what a failed validate leaves on the server.</li>
</ul>
<h3>How sshd reads the files: the one read first wins</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">sshd_config</span><span class="lz-d">Read first. Its first line is Include /etc/ssh/sshd_config.d/*.conf.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Include</span><span class="lz-d">Pulls in the folder, files in name order: 01-, then 50-, then 60-.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">01-labflow.conf</span><span class="lz-d">PasswordAuthentication no. After the fix: read first, so it wins.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">50-cloud-init.conf</span><span class="lz-d">PasswordAuthentication yes. Wins only if no earlier file sets the option.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t"><s>60-labflow.conf</s></span><span class="lz-d">PasswordAuthentication no, but read last, so it loses. This crossed-out file is the trap of question 7.</span></div>
</div>
<h3>The thread of Chapter 7</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Choose</span><span class="lz-d">Inventory, groups and patterns decide which machines a command touches.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Write</span><span class="lz-d">Tasks in order, handlers at the end of the play, --check as a rehearsal.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Repeat</span><span class="lz-d">A second run must say changed=0. Shell lines break that promise.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Vary</span><span class="lz-d">Variables, facts and templates, and the order in which sources override each other.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Harden</span><span class="lz-d">SSH drop-in, firewall, validate. Prove the result with sshd -T.</span></div>
<div class="lz-step"><span class="lz-k">7.6</span><span class="lz-t">Prove</span><span class="lz-d">A lab on inherited machines: measure first, change in four small pull requests.</span></div>
</div>
<h3>Four levels of "it worked"</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ansible says ok or changed</span><span class="lz-v">A report about the task. It says nothing about the process that is running.</span></div>
<div class="lz-layer"><span class="lz-k">The file on disk is right</span><span class="lz-v">What grep, diff, sshd -T and nginx -T show. The last two read the files and print the settings a program started now would use. The running program may still hold an older copy.</span></div>
<div class="lz-layer"><span class="lz-k">The running program has loaded it</span><span class="lz-v">After a reload or restart. A lost handler leaves it behind the file.</span></div>
<div class="lz-layer"><span class="lz-k">A real test sees the result</span><span class="lz-v">A new login where the password is refused, curl against the real port, a check made after the reload. Only this level proves the behaviour.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "All green, changed=0, so it is in effect".</strong> Green and changed=0 compare what the tasks looked at. A reload that was lost (question 2), a drop-in that loses to an earlier file (question 7), or a variable that a higher level overrode (question 5) all leave a clean recap and a wrong machine. Even a clean sshd -T or nginx -T is only the file level: they read the disk, not the process. After every change, name the level you proved: file, process or behaviour.</p></div>
<div class="callout warn"><p><strong>On a real project.</strong> In your first intern week on machines someone else configured, start with read-only checks: ansible-inventory, --check on a built machine, sshd -T. Tell your mentor what looks strange before you run anything that writes. Typical interview questions: "what does idempotent mean, and how do you test it" and "the playbook is green but the setting is not applied: where do you look". For cuongthai.com (one VPS, Docker Compose, a deploy script run by hand), these habits are already needed: a drop-in numbered 70- lost to 50-cloud-init, and deploy-nha.sh never deployed an nginx change. Ansible starts to pay off when you must rebuild a second machine the same way, or when someone else will run the playbook after you.</p><p><strong>A real incident pattern.</strong> Many Ubuntu cloud images ship /etc/ssh/sshd_config.d/50-cloud-init.conf with PasswordAuthentication yes (the content depends on the provider and on cloud-init). A team writes a hardening drop-in called 60- or 99-, the playbook is green, review passes, and the server still accepts passwords for months until a scan finds it. How to prevent it: after the write, run validate, reload ssh, run sshd -T, and then try one password login from a new session that must be refused, in CI against a test container or right after the reload on the machine.</p></div>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ansible — using variables</span><span class="lc-sub">The full precedence list (22 levels) behind questions 5 and 6.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — sshd_config manual</span><span class="lc-sub">Why the first value wins, how Include reads files, and what -T prints.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>"Playbook xanh" chưa phải "máy đã đổi": hãy hỏi điều gì thật sự đang có hiệu lực</h2>
<p class="lead">Tám tình huống của Chương 7, xếp theo thứ tự bài; câu hỏi hiện bên dưới đoạn này, mỗi câu 1 điểm, làm trong 12 phút. Câu nào cũng tách bốn thứ ra: playbook (danh sách việc) nói gì, Ansible báo gì, trên đĩa có gì, và chương trình đang chạy đã nạp gì.</p>
<div class="callout ok"><p><strong>Hành vi được kiểm thế nào.</strong> Mọi thứ đứng sau các câu hỏi đều đã chạy thật trên Ubuntu 24.04 trong Docker: Ansible 2.21.7 (playbook thật, chạy hai lần), nginx 1.24 và OpenSSH 9.6 với một daemon đang chạy. Output nằm ở chay/iac-7-7-quiz/. Chưa kiểm: systemd (lệnh reload được gửi bằng tín hiệu) và ufw.</p></div>
<div class="callout ok"><p>Hãy nhắm 7/8. Sai câu nào thì mở lại bài đó: câu 1 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-1-inventory">7.1 Inventory</a>, câu 2–3 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-2-playbook">7.2 Playbook</a>, câu 4 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-3-idempotent">7.3 Idempotent</a>, câu 5–6 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-4-bien-template">7.4 Biến và template</a>, câu 7–8 là <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-5-ssh-hardening">7.5 Siết SSH</a>. <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-7-6-lab">Lab 7</a> gộp tất cả; sai từ hai câu trở lên thì làm lại lab.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chọn được máy bằng mẫu (nhóm, giao bằng &amp;, loại bằng !) và biết đặt mẫu trong nháy để shell không đọc nhầm.</li>
<li>Tôi biết khi nào handler (task chỉ chạy khi được gọi) bị mất, và --check (chạy thử, không ghi gì) không theo nổi chỗ nào.</li>
<li>Tôi phân biệt được task idempotent (chạy lại an toàn, kết quả như cũ) với dòng shell chỉ trông giống như vậy.</li>
<li>Tôi nói được group_vars, host_vars và mục vars: của chính play, cái nào thắng, và vì sao cả dictionary bị thay chứ không trộn.</li>
<li>Tôi biết sshd giữ giá trị đầu tiên nó đọc, đọc các tệp drop-in theo thứ tự tên, và sshd -T cho thấy điều một sshd mới khởi chạy sẽ quyết định, chứ không phải điều sshd đang chạy đã nạp.</li>
<li>Tôi biết validate: bảo vệ điều gì, và khi validate trượt thì máy chủ còn lại gì.</li>
</ul>
<h3>sshd đọc các tệp thế nào: tệp được đọc trước thì thắng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">sshd_config</span><span class="lz-d">Đọc đầu tiên. Dòng đầu của nó là Include /etc/ssh/sshd_config.d/*.conf.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Include</span><span class="lz-d">Kéo cả thư mục vào, các tệp theo thứ tự tên: 01-, rồi 50-, rồi 60-.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">01-labflow.conf</span><span class="lz-d">PasswordAuthentication no. Sau khi sửa: được đọc trước nên thắng.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">50-cloud-init.conf</span><span class="lz-d">PasswordAuthentication yes. Chỉ thắng khi chưa tệp nào đứng trước đặt tuỳ chọn này.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t"><s>60-labflow.conf</s></span><span class="lz-d">PasswordAuthentication no, nhưng đọc sau cùng nên thua. Tệp bị gạch chéo này chính là bẫy của câu 7.</span></div>
</div>
<h3>Mạch của Chương 7</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Chọn máy</span><span class="lz-d">Inventory (danh bạ máy), nhóm và mẫu quyết định lệnh đụng vào máy nào.</span></div>
<div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Viết việc</span><span class="lz-d">Task theo thứ tự, handler ở cuối play, --check là buổi tập dượt.</span></div>
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Lặp lại</span><span class="lz-d">Lượt chạy thứ hai phải báo changed=0. Dòng shell phá lời hứa này.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Biến thiên</span><span class="lz-d">Biến, facts (thông tin máy tự thu) và template, cùng thứ tự các nguồn đè nhau.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Siết</span><span class="lz-d">Drop-in SSH, tường lửa, validate. Chứng minh kết quả bằng sshd -T.</span></div>
<div class="lz-step"><span class="lz-k">7.6</span><span class="lz-t">Chứng minh</span><span class="lz-d">Lab trên máy nhận bàn giao: đo trước, đổi bằng bốn pull request nhỏ.</span></div>
</div>
<h3>Bốn mức của "đã chạy được"</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ansible báo ok hoặc changed</span><span class="lz-v">Một bản báo cáo về task. Nó không nói gì về tiến trình đang chạy.</span></div>
<div class="lz-layer"><span class="lz-k">Tệp trên đĩa đúng</span><span class="lz-v">Thứ grep, diff, sshd -T và nginx -T cho thấy. Hai lệnh sau đọc tệp rồi in cấu hình mà một chương trình khởi chạy lúc này sẽ dùng. Chương trình đang chạy vẫn có thể giữ bản cũ.</span></div>
<div class="lz-layer"><span class="lz-k">Chương trình đang chạy đã nạp</span><span class="lz-v">Sau reload hoặc restart. Handler bị mất làm nó tụt lại sau tệp.</span></div>
<div class="lz-layer"><span class="lz-k">Phép thử thật thấy kết quả</span><span class="lz-v">Một lần đăng nhập mới mà mật khẩu bị từ chối, curl vào cổng thật, một phép kiểm làm sau khi reload. Chỉ mức này mới chứng minh hành vi.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Xanh hết, changed=0, nên đã có hiệu lực".</strong> Xanh và changed=0 chỉ so thứ mà các task đã nhìn. Lời gọi reload bị mất (câu 2), drop-in thua một tệp đứng trước (câu 7), hay biến bị bậc cao hơn đè (câu 5) đều để lại bản tổng kết sạch mà máy thì sai. Ngay cả sshd -T hay nginx -T sạch cũng chỉ là mức tệp: chúng đọc đĩa, không hỏi tiến trình. Sau mỗi thay đổi, hãy gọi tên mức bạn đã chứng minh: tệp, tiến trình hay hành vi.</p></div>
<div class="callout warn"><p><strong>Ở dự án thật.</strong> Tuần đầu thực tập trên máy do người khác cấu hình, bắt đầu bằng các phép kiểm chỉ đọc: ansible-inventory, --check trên máy đã dựng xong, sshd -T. Thấy gì lạ thì báo người hướng dẫn trước khi chạy bất cứ thứ gì có ghi. Câu phỏng vấn hay gặp: "idempotent nghĩa là gì, kiểm bằng cách nào" và "playbook xanh mà thiết lập chưa áp dụng thì bạn tìm ở đâu". Với cuongthai.com (một VPS, Docker Compose, script deploy chạy tay), các thói quen này đã cần sẵn: một drop-in đặt số 70- thua 50-cloud-init, và deploy-nha.sh chưa bao giờ deploy thay đổi nginx. Ansible bắt đầu đáng giá khi bạn phải dựng máy thứ hai giống hệt, hoặc khi người khác sẽ chạy playbook sau bạn.</p><p><strong>Một kiểu sự cố có thật.</strong> Nhiều ảnh Ubuntu cloud có sẵn /etc/ssh/sshd_config.d/50-cloud-init.conf với PasswordAuthentication yes (nội dung tuỳ nhà cung cấp và cấu hình cloud-init). Một nhóm viết drop-in siết bảo mật đặt tên 60- hoặc 99-, playbook xanh, review qua, mà máy chủ vẫn nhận mật khẩu hàng tháng cho tới khi một lần quét phát hiện. Cách phòng: sau khi ghi thì validate, reload ssh, chạy sshd -T, rồi thử một lần đăng nhập mật khẩu từ phiên mới, và nó phải bị từ chối; làm trong CI trên một container thử, hoặc ngay sau reload trên máy.</p></div>
<a class="link-card" href="https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Ansible — dùng biến</span><span class="lc-sub">Danh sách ưu tiên đầy đủ (22 bậc) đứng sau câu 5 và 6.</span></span>
</a>
<a class="link-card" href="https://man.openbsd.org/sshd_config" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenBSD — trang hướng dẫn sshd_config</span><span class="lc-sub">Vì sao giá trị đầu tiên thắng, Include đọc tệp ra sao, và -T in gì.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "An inventory (the list of machines Ansible may touch) has three groups. You want to ping only the production web machines, and not the canary (the machine that gets changes first).\n\nweb:    web1  web2  web3\nprod:   web2  web3  db1\ncanary: web3\n\n$ ansible 'web:&prod:!canary' -m ping\n\nWhich machines does Ansible contact?|||Inventory (danh bạ các máy Ansible được phép đụng vào) có ba nhóm. Bạn muốn ping riêng các máy web ở production, trừ máy canary (máy nhận thay đổi đầu tiên).\n\nweb:    web1  web2  web3\nprod:   web2  web3  db1\ncanary: web3\n\n$ ansible 'web:&prod:!canary' -m ping\n\nAnsible kết nối tới những máy nào?",
            "options": [
              "web1, web2 and web3: the whole web group|||web1, web2 và web3: cả nhóm web",
              "web2 and web3: the production web machines|||web2 và web3: các máy web ở production",
              "web2 only: in web and prod, minus the canary|||chỉ web2: thuộc web và prod, trừ canary",
              "web1, web2, web3 and db1: web and prod joined|||web1, web2, web3 và db1: gộp web với prod"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The pattern reads: start from web, keep only what is also in prod (&), then remove canary (!). web AND prod is web2 and web3; removing canary takes web3 away, so web2 is left. The tempting answer is \"web2 and web3\": it forgets that !canary removes web3. The quotes matter because the shell would read & and ! itself. Checked with real Ansible 2.21.7 (--list-hosts and -m ping on a five-line inventory): chay/iac-7-7-quiz/01-pattern.txt.|||Mẫu này đọc là: bắt đầu từ web, chỉ giữ máy cũng nằm trong prod (&), rồi bỏ canary (!). web VÀ prod là web2 và web3; bỏ canary thì web3 mất, còn lại web2. Đáp án dễ chọn nhầm là \"web2 và web3\": nó quên rằng !canary loại web3. Phải đặt trong nháy đơn vì shell sẽ tự đọc & và !. Đã kiểm bằng Ansible thật 2.21.7 (--list-hosts và -m ping trên một inventory năm dòng): chay/iac-7-7-quiz/01-pattern.txt."
          },
          {
            "question": "A playbook (the file listing tasks) writes the nginx site file and notifies a handler (a task that runs only when called, at the end of the play). The file is written first and the reload is called last, so a task that fails in between loses the call. The next task checks the app. On the first run the app was down.\n\nrun 1:  Write nginx site (notify: Reload nginx)   changed\n        Check the app answers                      FAILED\n        (no \"RUNNING HANDLER\" line)\n\nYou start the app, then run the same playbook again.\n\nrun 2:  Write nginx site                           ok\n        Check the app answers                      ok\n        recap: changed=0  failed=0\n\nAfter run 2, what is true about the nginx that is running?|||Một playbook (tệp liệt kê các task) ghi tệp site nginx và gọi một handler (task chỉ chạy khi được gọi, vào cuối play). Tệp được ghi trước và reload được gọi sau cùng, nên một task lỗi giữa chừng làm mất lời gọi. Task kế tiếp kiểm ứng dụng. Lượt đầu ứng dụng đang tắt.\n\nrun 1:  Write nginx site (notify: Reload nginx)   changed\n        Check the app answers                      FAILED\n        (no \"RUNNING HANDLER\" line)\n\nBạn bật ứng dụng lên, rồi chạy lại đúng playbook đó.\n\nrun 2:  Write nginx site                           ok\n        Check the app answers                      ok\n        recap: changed=0  failed=0\n\nSau lượt 2, điều gì đúng về nginx đang chạy?",
            "options": [
              "It still serves the old config: the reload was lost in run 1 and nothing asks for it in run 2|||Nó vẫn chạy cấu hình cũ: lời gọi reload mất ở lượt 1, lượt 2 không ai gọi lại",
              "It reloaded at the start of run 2, because Ansible remembers handlers that were notified in a failed run|||Nó reload ở đầu lượt 2, vì Ansible nhớ các handler đã được gọi trong một lượt bị lỗi trước đó",
              "It already reloaded at the end of run 1, because handlers always run when the play ends, even after a failure|||Nó đã reload cuối lượt 1, vì handler luôn chạy khi play kết thúc, kể cả khi có task lỗi",
              "It uses the new config: changed=0 means the machine matches the playbook|||Nó dùng cấu hình mới: changed=0 nghĩa là máy đã khớp playbook"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A handler runs once, at the end of the play, and only for a host that has not failed (unless you ask for --force-handlers or force_handlers: true). Run 1 failed, so the call was dropped. In run 2 the file already matches, so the task says ok and notifies nothing. changed=0 compares files, not what the nginx process loaded; that is the tempting answer. Fix now: reload once by hand, then add --force-handlers or put the risky check before the write. Real run (Ansible 2.21.7 with a real nginx 1.24 in Docker, chay/iac-7-7-quiz/02-handler.txt): after run 2 the file and nginx -T both say 3001, yet curl still answers 3000 because nginx -T only reads the file; nginx -s reload makes curl answer 3001; with --force-handlers the handler runs even though the check failed.|||Handler chạy một lần, vào cuối play, và chỉ cho máy chưa lỗi (trừ khi bạn xin --force-handlers hoặc force_handlers: true). Lượt 1 lỗi nên lời gọi bị bỏ. Lượt 2 tệp đã khớp, task báo ok và không gọi gì. changed=0 so tệp chứ không so thứ tiến trình nginx đã nạp; đó là đáp án dễ chọn nhầm. Sửa ngay: reload tay một lần, rồi thêm --force-handlers hoặc đặt bước kiểm rủi ro lên trước bước ghi. Chạy thật (Ansible 2.21.7 với nginx 1.24 thật trong Docker, chay/iac-7-7-quiz/02-handler.txt): sau lượt 2 tệp và nginx -T đều ghi 3001, nhưng curl vẫn trả 3000 vì nginx -T chỉ đọc tệp; nginx -s reload thì curl mới trả 3001; với --force-handlers, handler chạy dù bước kiểm đã lỗi."
          },
          {
            "question": "Before the first real run on a blank Ubuntu VM, you rehearse with --check (run without writing anything). This is an abridged log of a real Ansible 2.21.7 run (chay/iac-7-7-quiz/03-check-mode.txt).\n\n$ ansible-playbook site.yml --check\nTASK [Create the admin user]\nchanged: [localhost]\nTASK [Install the admin key]\nfatal: [localhost]: FAILED! => {\"changed\": false, \"msg\": \"Either user must exist or you must provide full path to key file in check mode\"}\n\nHow do you read this?|||Trước lần chạy thật đầu tiên trên một máy ảo Ubuntu trắng, bạn tập dượt bằng --check (chạy mà không ghi gì). Đây là log rút gọn của một lần chạy Ansible 2.21.7 thật (chay/iac-7-7-quiz/03-check-mode.txt).\n\n$ ansible-playbook site.yml --check\nTASK [Create the admin user]\nchanged: [localhost]\nTASK [Install the admin key]\nfatal: [localhost]: FAILED! => {\"changed\": false, \"msg\": \"Either user must exist or you must provide full path to key file in check mode\"}\n\nBạn đọc kết quả này thế nào?",
            "options": [
              "The key file is broken: regenerate the key pair with ssh-keygen, update the variable and run --check again|||Tệp khoá bị hỏng: tạo lại cặp khoá bằng ssh-keygen, sửa biến rồi chạy --check lại",
              "The real run will fail at the same task for the same reason, so add ignore_errors: true to that task|||Lần chạy thật cũng sẽ lỗi ở đúng task đó vì cùng lý do, nên thêm ignore_errors: true cho nó",
              "The task order is wrong: put the key task before the user task|||Thứ tự task sai: đặt task khoá lên trước task tạo người dùng",
              "Check mode did not really create the user, so the next task in the chain has nothing to work on|||Chế độ check không tạo người dùng thật, nên task kế trong chuỗi không có gì để làm tiếp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "In check mode the user task only reports that it would change something; no user is created. The next task needs that user's home folder and stops. In the real run on the same blank machine the playbook succeeded (run 1 changed=2, run 2 changed=0), and --check on an already built machine passed. Swapping the tasks would break the real run, because the key needs the user first. ignore_errors would also hide a genuine failure later. The right fix: give the key task when: not ansible_check_mode, so --check skips it on a blank machine (the log shows skipping and a green recap); or accept that --check goes red on a blank machine and trust --check only on a machine that is already built. A rehearsal is evidence, not proof.|||Ở chế độ check, task người dùng chỉ báo \"sẽ đổi\"; người dùng không hề được tạo. Task kế tiếp cần thư mục home của người dùng đó nên dừng. Khi chạy thật trên đúng máy trắng đó, playbook chạy được (lượt 1 changed=2, lượt 2 changed=0), và --check trên máy đã dựng xong thì qua. Đảo thứ tự sẽ làm hỏng lần chạy thật, vì khoá cần người dùng có trước. ignore_errors còn che luôn một lỗi thật về sau. Cách sửa đúng: cho task khoá thêm when: not ansible_check_mode, để --check bỏ qua nó trên máy trắng (log hiện skipping và bản tổng kết xanh); hoặc chấp nhận --check đỏ trên máy trắng và chỉ tin --check trên máy đã dựng. Bản tập dượt là bằng chứng, chưa phải chứng minh."
          },
          {
            "question": "The file app.env already has MAX_UPLOAD_MB=20 from a hand edit. You want exactly one line MAX_UPLOAD_MB=10 and changed=0 on the second run. Today's task, run twice, leaves three lines.\n\n- name: Limit uploads\n  ansible.builtin.shell: echo \"MAX_UPLOAD_MB=10\" >> /opt/labflow/app.env\n\nafter run 2:\n  APP_PORT=3001\n  MAX_UPLOAD_MB=20\n  MAX_UPLOAD_MB=10\n  MAX_UPLOAD_MB=10\n\nWhich fix meets all three goals?|||Tệp app.env đã có MAX_UPLOAD_MB=20 do ai đó sửa tay. Bạn muốn đúng một dòng MAX_UPLOAD_MB=10 và changed=0 ở lượt chạy thứ hai. Task hiện tại, chạy hai lần, để lại ba dòng.\n\n- name: Limit uploads\n  ansible.builtin.shell: echo \"MAX_UPLOAD_MB=10\" >> /opt/labflow/app.env\n\nafter run 2:\n  APP_PORT=3001\n  MAX_UPLOAD_MB=20\n  MAX_UPLOAD_MB=10\n  MAX_UPLOAD_MB=10\n\nCách sửa nào đạt cả ba mục tiêu?",
            "options": [
              "Keep the shell line and add changed_when: false to the task, so that the second run reports changed=0|||Giữ nguyên dòng shell và thêm changed_when: false vào task, để lượt chạy thứ hai báo changed=0",
              "Use ansible.builtin.lineinfile with regexp '^MAX_UPLOAD_MB=' and line 'MAX_UPLOAD_MB=10'|||Dùng ansible.builtin.lineinfile với regexp '^MAX_UPLOAD_MB=' và line 'MAX_UPLOAD_MB=10'",
              "Add creates: /opt/labflow/app.env to the shell task so that it runs only once|||Thêm creates: /opt/labflow/app.env vào task shell để nó chỉ chạy một lần",
              "Replace the shell line with a GNU sed -i command that rewrites the MAX_UPLOAD_MB line|||Thay dòng shell bằng một lệnh sed -i (GNU) viết lại dòng MAX_UPLOAD_MB"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "lineinfile looks for a line matching the regexp: it replaces it when the text differs, adds it when none exists, and reports ok when the line is already right. So run 1 is changed, run 2 is ok, and the file has one line. changed_when: false only silences the report; the shell line still adds one more line every run. creates: skips the task because app.env exists, so the value stays 20. sed fixes the file, but a shell task cannot know whether it changed anything, so it reports changed every run. All five variants were run twice with real Ansible 2.21.7 (shell: changed both times and four lines; changed_when: false: ok but still four lines; creates: ok without running, value stays 20; sed: changed both times; lineinfile: changed, then ok, one line): chay/iac-7-7-quiz/04-duplicate.txt.|||lineinfile tìm dòng khớp regexp: khác chữ thì thay, chưa có thì thêm, đã đúng thì báo ok. Vậy lượt 1 là changed, lượt 2 là ok, và tệp chỉ có một dòng. changed_when: false chỉ làm báo cáo im đi; dòng shell vẫn thêm một dòng mới mỗi lượt. creates: bỏ qua task vì app.env đã tồn tại, nên giá trị vẫn là 20. sed sửa đúng tệp, nhưng task shell không biết mình có đổi gì không, nên lần nào cũng báo changed. Cả năm biến thể đều đã chạy hai lần bằng Ansible thật 2.21.7 (shell: cả hai lần changed và bốn dòng; changed_when: false: ok nhưng vẫn bốn dòng; creates: ok mà không chạy, giá trị vẫn 20; sed: cả hai lần changed; lineinfile: changed rồi ok, một dòng): chay/iac-7-7-quiz/04-duplicate.txt."
          },
          {
            "question": "The same variable is set in three places. There is no -e on the command line.\n\ngroup_vars/web.yml:   nginx_worker_connections: 1024\nhost_vars/web2.yml:   nginx_worker_connections: 4096\nsite.yml (the play):  vars:\n                        nginx_worker_connections: 512\n\nWhich value does the template render on web2?|||Cùng một biến được đặt ở ba nơi. Trên dòng lệnh không có -e.\n\ngroup_vars/web.yml:   nginx_worker_connections: 1024\nhost_vars/web2.yml:   nginx_worker_connections: 4096\nsite.yml (the play):  vars:\n                        nginx_worker_connections: 512\n\nTemplate render giá trị nào trên web2?",
            "options": [
              "512|||512",
              "4096|||4096",
              "1024|||1024",
              "None: Ansible stops because the variable is defined three times|||Không giá trị nào: Ansible dừng vì biến bị khai ba lần"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Ansible does not complain about duplicates; it has a precedence list of 22 levels and the higher one wins. In that list play vars sit above inventory host_vars, which sit above group_vars, so web2 gets 512 (web1, with no host_vars file and the same play, would get 512 too). 4096 is the tempting answer: \"the most specific file for web2 wins\" is true only inside inventory, not against the play's own vars:. Real Ansible 2.21.7 on a two-host inventory: without the play vars web1 prints 1024 and web2 4096; with vars: 512 both print 512 (chay/iac-7-7-quiz/05-vars.txt).|||Ansible không phàn nàn khi khai trùng; nó có danh sách ưu tiên 22 bậc và bậc cao hơn thắng. Trong danh sách đó play vars nằm trên host_vars của inventory, host_vars nằm trên group_vars, nên web2 nhận 512 (web1, không có tệp host_vars và cùng play đó, cũng nhận 512). 4096 là đáp án dễ chọn nhầm: \"tệp riêng cho web2 thì thắng\" chỉ đúng trong phạm vi inventory, không thắng được mục vars: của chính play. Ansible thật 2.21.7 trên inventory hai máy: không có vars của play thì web1 in 1024 và web2 in 4096; có vars: 512 thì cả hai in 512 (chay/iac-7-7-quiz/05-vars.txt)."
          },
          {
            "question": "Both files define a dictionary (a set of key: value pairs) named nginx. The template uses nginx.keepalive. You run the play on web1 and web2 with default settings.\n\ngroup_vars/web.yml:        host_vars/web2.yml:\nnginx:                     nginx:\n  worker_connections: 1024     worker_connections: 4096\n  keepalive: 65\n\ntemplate line: keepalive_timeout {{ nginx.keepalive }};\n\nWhat happens?|||Cả hai tệp cùng định nghĩa một dictionary (tập các cặp khoá: giá trị) tên nginx. Template dùng nginx.keepalive. Bạn chạy play trên web1 và web2 với cấu hình mặc định.\n\ngroup_vars/web.yml:        host_vars/web2.yml:\nnginx:                     nginx:\n  worker_connections: 1024     worker_connections: 4096\n  keepalive: 65\n\ntemplate line: keepalive_timeout {{ nginx.keepalive }};\n\nChuyện gì xảy ra?",
            "options": [
              "web2 gets 4096 and keepalive 65: Ansible merges the two dictionaries key by key|||web2 nhận 4096 và keepalive 65: Ansible trộn hai dictionary theo từng khoá",
              "web2 gets 4096 and an empty keepalive_timeout line, because a missing key renders as an empty string|||web2 nhận 4096 và dòng keepalive_timeout để trống, vì khoá thiếu thì render ra chuỗi rỗng",
              "Ansible stops at the start: one variable name defined in two files is not allowed|||Ansible dừng ngay từ đầu: một tên biến khai ở hai tệp là không được phép",
              "web1 renders fine; the template fails on web2, where host_vars replaced the whole dictionary|||web1 render bình thường; template lỗi trên web2, nơi host_vars đã thay cả dictionary"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "By default Ansible replaces the whole dictionary instead of merging it, like handing in a new form rather than editing one line of the old one. web2 only has worker_connections, so nginx.keepalive does not exist and the template fails on that host; web1 renders fine. The real error of Ansible 2.21.7 is: \"object of type 'dict' has no attribute 'keepalive'\". Do not switch merging on: the ansible-config text of this version says to avoid merge in new projects, because it makes roles non-portable. Safer: flat variables (nginx_keepalive), or an explicit combine filter. Real run: chay/iac-7-7-quiz/05-vars.txt.|||Mặc định Ansible thay cả dictionary chứ không trộn, giống nộp lại một tờ đơn mới thay vì sửa một dòng trên tờ cũ. web2 chỉ còn worker_connections, nên nginx.keepalive không tồn tại và template lỗi trên máy đó; web1 vẫn render bình thường. Lỗi thật của Ansible 2.21.7 là: \"object of type 'dict' has no attribute 'keepalive'\". Đừng bật chế độ trộn: văn bản ansible-config của đúng phiên bản này dặn tránh merge ở dự án mới, vì nó làm role khó mang sang nơi khác. An toàn hơn: dùng biến phẳng (nginx_keepalive), hoặc lọc combine viết rõ ràng. Chạy thật: chay/iac-7-7-quiz/05-vars.txt."
          },
          {
            "question": "The playbook finished green and wrote a drop-in (a small file in a folder that the main config includes). On the Ubuntu server, sshd_config starts with Include /etc/ssh/sshd_config.d/*.conf. A test shows that password login still works.\n\n$ ls /etc/ssh/sshd_config.d\n50-cloud-init.conf  60-labflow.conf\n$ grep -H PasswordAuthentication /etc/ssh/sshd_config.d/*.conf\n50-cloud-init.conf:PasswordAuthentication yes\n60-labflow.conf:PasswordAuthentication no\n$ sudo sshd -T | grep -i passwordauthentication\npasswordauthentication yes\n\nWhy, and what is the fix?|||Playbook chạy xanh và đã ghi một drop-in (tệp nhỏ trong thư mục mà cấu hình chính nạp thêm). Trên máy chủ Ubuntu, sshd_config bắt đầu bằng Include /etc/ssh/sshd_config.d/*.conf. Thử thì thấy đăng nhập bằng mật khẩu vẫn được.\n\n$ ls /etc/ssh/sshd_config.d\n50-cloud-init.conf  60-labflow.conf\n$ grep -H PasswordAuthentication /etc/ssh/sshd_config.d/*.conf\n50-cloud-init.conf:PasswordAuthentication yes\n60-labflow.conf:PasswordAuthentication no\n$ sudo sshd -T | grep -i passwordauthentication\npasswordauthentication yes\n\nVì sao, và sửa thế nào?",
            "options": [
              "60- is newer than 50-, so it should win; the only thing missing is a reload of sshd, and once sshd -T prints no the server is safe|||60- mới hơn 50- nên đáng ra phải thắng; chỉ còn thiếu một lần reload sshd, và khi sshd -T in no thì máy chủ đã an toàn",
              "sshd keeps the first value it reads, so 50- wins: rename the file to 01-, reload ssh, check sshd -T, then try a new password login|||sshd giữ giá trị đầu tiên nó đọc nên 50- thắng: đổi tên tệp thành 01-, reload ssh, xem sshd -T, rồi thử đăng nhập mật khẩu ở phiên mới",
              "A drop-in is read only after a reboot of the whole server; reboot it, then sshd -T will show that password login is off and the work is done|||Drop-in chỉ được đọc sau khi khởi động lại cả máy chủ; reboot, rồi sshd -T sẽ cho thấy đăng nhập mật khẩu đã tắt và việc xong",
              "The main sshd_config always beats drop-ins, so delete the Include line, put the setting in the main file and run sshd -T to confirm|||sshd_config chính luôn thắng drop-in, nên hãy xoá dòng Include, đặt thiết lập vào tệp chính rồi chạy sshd -T để xác nhận"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "sshd keeps the first value it finds for most options, and Include reads the files in name order. 50-cloud-init.conf comes before 60-labflow.conf, so its yes is kept. The fix is a name that sorts earlier (01-labflow.conf, with the old 60- file deleted, or changing the 50- file). But a clean sshd -T is not the end: sshd -T reads the files on disk and prints what a newly started sshd would decide; the daemon that is already running keeps its old settings until a reload. Order of work: validate, reload ssh, sshd -T, then a new login with the password, which must be refused. Keep the old session open so that a mistake does not lock you out. Real run (Ubuntu 24.04, OpenSSH 9.6, a daemon started before the change, chay/iac-7-7-quiz/07-sshd-order.txt): with 60- sshd -T says yes; after renaming to 01- sshd -T says no, but a new password login still succeeded; after the reload it was refused.|||sshd giữ giá trị đầu tiên nó gặp với đa số tuỳ chọn, và Include đọc các tệp theo thứ tự tên. 50-cloud-init.conf đứng trước 60-labflow.conf, nên chữ yes của nó được giữ. Cách sửa là đặt tên xếp trước (01-labflow.conf) hoặc sửa chính tệp 50-, rồi chạy sshd -T lại. Nhưng sshd -T sạch chưa phải là xong: sshd -T đọc tệp trên đĩa và in ra điều một sshd mới khởi chạy sẽ quyết định; daemon đang chạy vẫn giữ cấu hình cũ cho tới khi reload. Thứ tự làm: validate, reload ssh, sshd -T, rồi mở một phiên đăng nhập mới bằng mật khẩu, và phiên đó phải bị từ chối. Giữ phiên cũ đang mở để lỡ sai không tự khoá mình. Chạy thật (Ubuntu 24.04, OpenSSH 9.6, daemon đã khởi chạy trước khi đổi, chay/iac-7-7-quiz/07-sshd-order.txt): với 60- thì sshd -T ra yes; đổi thành 01- thì sshd -T ra no, nhưng một lần đăng nhập mật khẩu mới vẫn thành công; sau khi reload thì bị từ chối."
          },
          {
            "question": "The task below renders hardening.conf.j2 with a typo, PermitRootLogn, in line 2. The destination already holds a good 01-labflow.conf from last week.\n\n- name: Write the SSH drop-in\n  ansible.builtin.template:\n    src: hardening.conf.j2\n    dest: /etc/ssh/sshd_config.d/01-labflow.conf\n    validate: sshd -t -f %s\n  notify: Reload ssh\n\nWhat is the state of the server once the task has failed?|||Task dưới đây render hardening.conf.j2 với một lỗi gõ, PermitRootLogn, ở dòng 2. Tệp đích đã có sẵn một 01-labflow.conf tốt từ tuần trước.\n\n- name: Write the SSH drop-in\n  ansible.builtin.template:\n    src: hardening.conf.j2\n    dest: /etc/ssh/sshd_config.d/01-labflow.conf\n    validate: sshd -t -f %s\n  notify: Reload ssh\n\nMáy chủ ở trạng thái nào sau khi task báo lỗi?",
            "options": [
              "The typo file is on disk and sshd already runs it, so new logins fail until you fix it|||Tệp lỗi đã nằm trên đĩa và sshd đã chạy theo nó, nên đăng nhập mới sẽ hỏng cho tới khi bạn sửa",
              "The typo file is on disk but sshd keeps its old settings until a reload; a reboot now would lock you out of the server|||Tệp lỗi đã nằm trên đĩa nhưng sshd giữ cấu hình cũ tới khi reload; reboot lúc này sẽ làm bạn bị khoá ngoài máy chủ",
              "The old 01-labflow.conf is untouched, sshd runs as before, and the play stops for this host|||01-labflow.conf cũ không bị đụng, sshd chạy như trước, và play dừng ở máy này",
              "Ansible restores last week's file after the failure and goes on with the next tasks|||Ansible khôi phục tệp tuần trước sau khi lỗi rồi chạy tiếp các task sau"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "validate runs the command on a temporary copy of the rendered file before the destination is replaced. A non-zero exit fails the task and the old file stays. With no change there is no notify, and a failed host runs no handler anyway. Real run (Ansible 2.21.7, chay/iac-7-7-quiz/08-validate.txt): \"failed to validate\", exit_status 255, \"Bad configuration option: PermitRootLogn\"; the old file was byte-identical afterwards and the handler never ran. Ansible does not roll back or continue by itself, which is why the last option is wrong; the first two options describe a file that validate never lets onto the disk. Limit: validate only proves that this piece can be read. It cannot see that the drop-in loses to an earlier file (question 7: the 60- file passed validate and was written, and sshd -T still said yes). The effect of the whole config must be checked with sshd -T on the full configuration, then a reload and a new login.|||validate chạy lệnh trên một bản tạm của tệp đã render, trước khi thay tệp đích. Mã thoát khác 0 thì task lỗi và tệp cũ giữ nguyên. Không có thay đổi thì không có notify, và máy đã lỗi thì dù sao cũng không chạy handler. Chạy thật (Ansible 2.21.7, chay/iac-7-7-quiz/08-validate.txt): \"failed to validate\", exit_status 255, \"Bad configuration option: PermitRootLogn\"; sau đó tệp cũ giống hệt từng byte và handler không chạy. Ansible không tự lùi hay tự chạy tiếp, nên phương án cuối sai; hai phương án đầu tả một tệp mà validate không cho lên đĩa. Giới hạn: validate chỉ chứng minh mảnh này đọc được. Nó không thấy drop-in thua một tệp đứng trước (câu 7: tệp 60- qua validate, được ghi, mà sshd -T vẫn ra yes). Hiệu lực toàn bộ phải kiểm bằng sshd -T trên cấu hình đầy đủ, sau đó reload và thử đăng nhập mới."
          }
        ]
      },
    },
  ],
};
