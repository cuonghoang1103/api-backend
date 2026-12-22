/**
 * azure-devops — Chapter 7 — Observability / Chương 7 — Quan sát hệ thống
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T18:20. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Observability|||Chương 7 — Quan sát hệ thống",
  description: "Azure Monitor, Log Analytics, Application Insights.",
  lessons: [
    {
      title: "7.1 — Azure Monitor and Log Analytics: metrics, logs, KQL basics|||7.1 — Azure Monitor và Log Analytics: metric, log, KQL cơ bản",
      slug: "azd-7-1-monitor",
      type: "LESSON",
      isFreePreview: true,
      description: "Azure Monitor gom metric và log; workspace Log Analytics, diagnostic settings bị quên, KQL đầu tiên chạy từng bước, đối chiếu CloudWatch và cách ước lượng, đo, giảm chi phí nạp log.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Azure Monitor and Log Analytics</span>
<h2>One place where everything is recorded, one language to ask it: Azure Monitor collects numbers and logs, Log Analytics + KQL answer "what happened at 09:20?"</h2>
<p class="lead">This lesson answers one question: when a service on Azure fails, <em>where is the log, and how do you ask it</em>? When you finish you can tell a <strong>metric</strong> (a number, the gauge on the electrical panel) from a <strong>log</strong> (the written record), explain why you must turn on <strong>diagnostic settings</strong> (the "send my logs somewhere" switch), create a <strong>Log Analytics workspace</strong> (a queryable store for logs), write your first <strong>KQL</strong> queries (Kusto Query Language, the query language of Azure Monitor), map each piece to the CloudWatch you already learned — and, just as important, estimate the <em>log-ingestion bill</em> before it arrives.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-7-1-monitor/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-7-1-monitor/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-1-logs">Cloud AWS 10.1 — CloudWatch Logs and Logs Insights</a>: logs should be structured JSON with a <code>requestId</code>; one log group per application and one stream per source; <em>set retention (how long to keep) from day one</em>; the money is in <strong>ingesting</strong> logs, not storing them; never write passwords or tokens into logs. All of that is still true on Azure and this lesson does <strong>not</strong> repeat it — it only shows how Azure names, organizes, bills and permissions the same things <em>differently</em>.</p></div>

<p>In this course: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">lesson 4.3</a> gave you a web app on App Service and a way to read its logs "on the spot"; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a> taught budgets and cost alerts; <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a> taught roles and scopes (we reuse them to grant log read access). Right after this one: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2 Application Insights</a> (measuring from inside the app, stored in the very workspace of this lesson) and <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 alerts</a> (alerts built on exactly the KQL queries you write today).</p>

<h3>First week of an internship: "yesterday at 09:20 users could not book a room — why, and who touched the resource group?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. The client messages your lead: "Around 09:20–09:35 yesterday many people reported they could not book a room. Tell us: <strong>(1)</strong> how many requests failed, and when it started and ended; <strong>(2)</strong> whether new code caused it; <strong>(3)</strong> how long logs are kept and who can read them." Your lead gives you read access to the project's workspace and says "open Logs and ask."</p>
<p>With none of the concepts, you stare at an empty box that wants typing. The map of this lesson takes you from the empty box to an answer:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What Azure Monitor is, and how metrics differ from logs</div><div class="lz-nsub">Two data stores, two ways to ask; the Activity log as a special log; the CloudWatch mapping table</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Workspace and diagnostic settings: how logs reach the store</div><div class="lz-nsub">No diagnostic settings = an empty workspace; tables, retention, ingestion cap, permissions</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Your first KQL — run it step by step</div><div class="lz-nsub">where, summarize, bin, percentile, sort, take; two traps that give wrong results without an error</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The cost of ingesting logs</div><div class="lz-nsub">Measure what costs money with KQL itself; the knobs that shrink the bill</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lab on your account, infrastructure as code, and cuongthai.com</div><div class="lz-nsub">A command sequence with cleanup; when one VPS + <code>docker logs</code> is still enough</div></div></div>
</div>

<h3>Analogy: the operations room of an office building</h3>
<p>A building produces two kinds of information. The <strong>gauge panel</strong> in the security room: power draw, temperature per floor, people in the elevator — numbers, updated continuously, one glance tells you "normal or not". That is a <strong>metric</strong>. And the <strong>logbook</strong>: "09:21 door on floor 3 opened by badge 482", "09:22 elevator B reported a sensor fault" — individual events, with words and detail. That is a <strong>log</strong>. The gauge tells you <em>something is wrong</em>; the logbook tells you <em>what, and whose</em>. Azure Monitor is the whole operations room; a <strong>Log Analytics workspace</strong> is the archive room that gathers every logbook from every floor into one place, and <strong>KQL</strong> is how you ask the archivist: "give me every line from elevator B between 09:00 and 10:00, grouped by 10 minutes."</p>
<div class="kv-grid">
<div class="kv"><span class="k">Metric</span><span class="v">A number over time, light and fast, e.g. "requests per minute", "% CPU". Many Azure services emit platform metrics on their own, with nothing for you to configure.</span></div>
<div class="kv"><span class="k">Log</span><span class="v">An individual event record with many fields. Stored in a workspace, asked with KQL. Richer than a metric but you pay to ingest it.</span></div>
<div class="kv"><span class="k">Resource log</span><span class="v">A log a <em>single resource</em> emits about what it is doing: a web app records each HTTP request, Key Vault records each secret read. <strong>Not collected automatically</strong> — you must turn on diagnostic settings.</span></div>
<div class="kv"><span class="k">Activity log</span><span class="v">The record of every <em>management</em> operation at subscription level: who created/deleted/changed which resource and when (including <code>az group delete</code>). Available by default and kept for a limited time; send it to a workspace to query it with KQL or keep it longer.</span></div>
<div class="kv"><span class="k">Diagnostic settings</span><span class="v">A configuration attached to a resource: "send these log categories and these metrics to that destination" (workspace, storage account, event hub…). Every resource needs its own.</span></div>
<div class="kv"><span class="k">Log Analytics workspace</span><span class="v">A store of logs with its own address, permissions, retention and ingestion cap. Inside are <strong>tables</strong> — one per kind of log, each with fixed columns.</span></div>
<div class="kv"><span class="k">KQL</span><span class="v">Kusto Query Language: a read-only query language where data flows through operators joined by <code>|</code> (the pipe). Used by Log Analytics, Application Insights, Azure Data Explorer and also alerts (lesson 7.3).</span></div>
</div>

<h3>The whole picture: where a log travels from and to</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Source</span><span class="lz-d">Web app, AKS, Key Vault, VM, and the subscription itself (Activity log).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Collection</span><span class="lz-d">Platform metrics are automatic; resource logs need <strong>diagnostic settings</strong>; logs inside a machine/container need an agent or add-on.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Store</span><span class="lz-d">Metrics go to the metrics store (fast, limited retention); logs go to a <strong>workspace</strong> (tables).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Use</span><span class="lz-d">KQL in the portal, charts, workbooks, alerts (7.3), export elsewhere.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Consumption</span><span class="lz-v">Logs blade (KQL) · Metrics explorer · Workbooks/Dashboards · Alerts (7.3)</span></div>
<div class="lz-layer"><span class="lz-k">Store</span><span class="lz-v">Metrics store (numeric time series) · Log Analytics workspace (tables: <code>AzureActivity</code>, <code>AppServiceHTTPLogs</code>, <code>ContainerLogV2</code>, <code>AppRequests</code>…)</span></div>
<div class="lz-layer"><span class="lz-k">Collection</span><span class="lz-v">Platform metrics (automatic) · Diagnostic settings · Azure Monitor Agent / container add-on · Application Insights SDK (7.2)</span></div>
<div class="lz-layer"><span class="lz-k">Source</span><span class="lz-v">Azure resources · VMs/containers · your application · the subscription's Activity log</span></div>
</div>

<h3>CloudWatch ↔ Azure Monitor mapping</h3>
<p>The table follows Microsoft's page <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services comparison</a> and what you learned in Cloud AWS chapter 10. The last column is the lesson's content; no two services match 100% — "approximate" is a hint for finding documentation, not an equals sign.</p>
<table>
<thead><tr><th>Need</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Numbers over time</td><td>CloudWatch Metrics</td><td>Azure Monitor Metrics</td><td>Many Azure services emit platform metrics by themselves, visible at once in the resource's <em>Metrics</em> blade; "dimensions" split by attribute. The metrics store keeps data for a limited time (about three months — check the docs page).</td></tr>
<tr><td>Log store</td><td>Log group + log stream (one group per app)</td><td>Log Analytics workspace + <em>tables by type</em></td><td>AWS groups by <em>application</em>; Azure groups by <em>store</em> and then splits by <em>log type</em> (HTTP, console, activity…). One workspace usually receives logs from many resources; each row carries a column naming its source resource.</td></tr>
<tr><td>Query logs</td><td>Logs Insights (<code>fields | filter | stats</code>)</td><td>KQL (<code>where | summarize | project</code>)</td><td>Same pipe way of thinking; KQL is more powerful (joins across tables, string/time functions, <code>parse_json</code>). A syntax translation table is below.</td></tr>
<tr><td>Turn on log delivery</td><td>Services usually write to a log group on their own; Lambda/ECS are preconfigured</td><td><strong>Diagnostic settings</strong> per resource</td><td>Azure does <em>not</em> collect resource logs by default; forget diagnostic settings and the workspace is empty. This is mistake number one.</td></tr>
<tr><td>Who did what to a resource</td><td>CloudTrail</td><td>Activity log (+ the <code>AzureActivity</code> table)</td><td>Approximate. The Activity log covers management operations at subscription level and needs no switch; data-access logs (reading a secret, reading a blob) are <em>resource logs</em> you enable separately.</td></tr>
<tr><td>Alerts</td><td>CloudWatch Alarms</td><td>Azure Monitor alerts</td><td>Both metric alerts <em>and</em> alerts that run a KQL query on a schedule. Lesson 7.3.</td></tr>
<tr><td>Tracing inside the app</td><td>X-Ray</td><td>Application Insights</td><td>Lesson 7.2. Application Insights now stores its data in a workspace ("workspace-based") — so everything you learn today is reusable.</td></tr>
<tr><td>Ship logs to another system</td><td>Subscription filter → Kinesis/Firehose</td><td>Diagnostic settings → Storage account / Event Hubs / partner</td><td>Approximate; besides the workspace, one diagnostic setting can send to several destinations.</td></tr>
</tbody>
</table>

<h3>See it directly: what the Azure CLI says (real run, no account needed)</h3>
<p>Before touching a real account, ask the tool itself. The code below runs <code>az … --help</code> (no sign-in, no network) and prints only the parameters this lesson uses:</p>
<pre><code class="language-javascript">// REAL run: Azure CLI --help (no sign-in, no account access, NO extension install).
// Run from the lane root: node chay/azd-7-1-monitor/01-az-help.mjs
import { spawnSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-7-1', AZURE_EXTENSION_USE_DYNAMIC_INSTALL: 'no' };
const az = (...a) =&gt; spawnSync('az', a, { env, encoding: 'utf8', timeout: 90000, stdio: ['ignore', 'pipe', 'pipe'] }).stdout;
console.log('az version → azure-cli', JSON.parse(az('version', '--output', 'json'))['azure-cli']);
const sub = az('monitor', '--help').split('Subgroups:')[1].split('Commands:')[0].split('&#92;n').filter((l) =&gt; /^ {4}&#92;S/.test(l)).map((l) =&gt; l.trim().split(/&#92;s+/)[0]);
console.log('&#92;n$ az monitor --help   (nhóm con)&#92;n  ' + sub.join(', '));
// for each command: check that the parameters this lesson uses really appear in --help (print the first description line)
const kiem = (lenh, ts) =&gt; {
  const t = az(...lenh, '--help'); const ls = t.split('&#92;n');
  console.log(&#96;&#92;n$ az &#36;{lenh.join(' ')} --help&#96;);
  console.log('  ' + ls[2].trim());
  for (const x of ts) {
    const i = ls.findIndex((l) =&gt; new RegExp('^&#92;&#92;s+(--[a-z-]+ )*--' + x + '&#92;&#92;b').test(l));
    if (i &lt; 0) { console.log(&#96;  --&#36;{x}: (không thấy)&#96;); continue; }
    let d = ls[i].trim(); for (let k = i + 1; k &lt;= i + 2 &amp;&amp; ls[k] &amp;&amp; !/^&#92;s*(--|$)/.test(ls[k]); k++) d += ' ' + ls[k].trim();   // join up to 2 following description lines
    console.log('  ' + d.replace(/&#92;s+/g, ' '));
  }
};
kiem(['monitor', 'log-analytics', 'workspace', 'create'], ['location', 'retention-time', 'quota', 'sku']);
kiem(['monitor', 'log-analytics', 'workspace', 'table', 'update'], ['retention-time', 'total-retention-time', 'plan']);
kiem(['monitor', 'diagnostic-settings', 'create'], ['resource', 'workspace', 'logs', 'metrics', 'export-to-resource-specific']);
kiem(['monitor', 'metrics', 'list'], ['resource', 'metrics', 'interval', 'aggregation', 'offset']);
kiem(['monitor', 'activity-log', 'list'], ['resource-group', 'caller', 'offset', 'status']);
kiem(['webapp', 'log', 'config'], ['application-logging', 'docker-container-logging', 'web-server-logging', 'level']);
// the query command lives in an extension: NOT run here (it would download from the network); only record what the CLI said the first time on the authoring machine
console.log('&#92;n(az monitor log-analytics query --help: không chạy — lệnh này cần extension "log-analytics"; CLI từng báo "The command requires the extension log-analytics. It will be installed first." — trên máy bạn CLI sẽ hỏi cài, hãy trả lời có)');</code></pre>
<p>Result on the authoring machine (Azure CLI 2.93.0 — your version may differ; short excerpt):</p>
<div class="out">az version → azure-cli 2.93.0

$ az monitor --help   (nhóm con)
  account, action-group, activity-log, autoscale, dashboard, diagnostic-settings, log-analytics, log-profiles, metrics, private-link-scope, sli, trace-association
$ az monitor log-analytics workspace create --help
  az monitor log-analytics workspace create : Create a workspace instance.
  --location -l : The geo-location where the resource lives When not specified, the location of the resource group will be used.
  --retention-time : The workspace data retention in days. Allowed values are per pricing plan. See pricing tiers documentation for details. Default: 30.
  --quota : The workspace daily quota for ingestion in gigabytes. The minimum value is 0.023 and default is -1 which means unlimited.
  --sku --sku-name : The name of the SKU. Allowed values: CapacityReservation, Free, LACluster, PerGB2018, PerNode, Premium, Standalone, Standard. Default:
$ az monitor log-analytics workspace table update --help
  az monitor log-analytics workspace table update : Update the properties of a Log Analytics
  --retention-time : The table retention in days, between 4 and 730. Setting this property to -1 will default to the workspace retention.
  --total-retention-time : The table total retention in days, between 4 and 2556. Setting this property to -1 will default to table retention.
  --plan : The table plan. Allowed values: Analytics, Basic.
$ az monitor diagnostic-settings create --help
  az monitor diagnostic-settings create : Create diagnostic settings for the specified resource.
  --resource [Required] : Name or ID of the target resource.
  --workspace : Name or ID of the Log Analytics workspace to send diagnostic logs to.
  --export-to-resource-specific : Indicate that the export to LA must be done to a resource specific table, a.k.a. dedicated or fixed schema table, as opposed to the default dynamic schema table called
$ az monitor metrics list --help
  az monitor metrics list : List the metric values for a resource.
  --resource [Required] : Name or ID of the target resource.
  --metrics : Space-separated list of metric names to retrieve. Values from: az monitor metrics list-definitions.</div>
<ul>
<li>A workspace keeps <strong>30 days</strong> by default and has <strong>no ingestion cap</strong> (<code>--quota</code> defaults to <code>-1</code> = unlimited) — two defaults to remember whenever the bill comes up.</li>
<li>Each <em>table</em> has its own retention (4–730 days) and a "total retention" up to 2556 days (about seven years); the long-term part is cheaper but not meant for everyday queries. Tables have two "plans": <code>Analytics</code> (full) and <code>Basic</code> (cheaper to ingest, limited queries).</li>
<li><code>--export-to-resource-specific</code> chooses between a <em>dedicated table per type</em> (such as <code>AppServiceHTTPLogs</code>, fixed columns) and the shared <code>AzureDiagnostics</code> table (dynamic columns). This lesson uses the dedicated kind: easier to query, fewer odd columns.</li>
<li><code>az monitor log-analytics query</code> lives in a separate <em>extension</em> — the first time you run it the CLI says "The command requires the extension log-analytics" and offers to install it. This lesson runs queries in the portal to avoid the detour.</li>
</ul>

<h3>The workspace: your log store, and four knobs</h3>
<p>Creating a workspace is quick (one command in the lab). What is worth learning is the four things you configure on it:</p>
<table>
<thead><tr><th>Knob</th><th>Meaning</th><th>Risk if ignored</th></tr></thead>
<tbody>
<tr><td><strong>Retention</strong></td><td>Default 30 days for the whole workspace; set differently per table; add "total retention" for cheaper long-term storage.</td><td>Too short: last week's incident has no evidence. Too long on tables you do not need: you pay to store them.</td></tr>
<tr><td><strong>Daily cap</strong></td><td>When the cap is hit the workspace <em>stops accepting</em> billable data until the cap resets. Some data types may not be blocked — check the docs page.</td><td>Both directions hurt: no cap and a runaway log loop spikes the bill; a low cap <em>loses the logs of exactly the day the incident happens</em>. Set it deliberately, with an alert before the cap is reached.</td></tr>
<tr><td><strong>Table plan</strong> (Analytics / Basic)</td><td>Big, rarely-read tables (debug logs, high-volume access logs) can use the Basic plan to ingest more cheaply.</td><td>Basic limits queries and alerts — do not use it for a table you need to alert on.</td></tr>
<tr><td><strong>Permissions</strong></td><td>Azure RBAC like any resource (lesson 2.2): role <code>Log Analytics Reader</code> (read/query), <code>Log Analytics Contributor</code> (read + change configuration), <code>Monitoring Reader</code>/<code>Monitoring Contributor</code> for Monitor in general. Two modes: grant on the <em>workspace</em>, or by <em>source resource</em> (whoever has rights on the web app can read that web app's logs).</td><td>Logs hold emails, IPs and sometimes things that should never be logged. Grant to a <em>group</em>, minimally; be careful with write/delete roles (see "the attacker's corner").</td></tr>
</tbody>
</table>
<div class="note-ct"><p>One workspace or many? A sensible default is <strong>one workspace per environment</strong> (dev, prod) for a small project — easy to query across resources. Split further only for a concrete reason: different retention/legal requirements by region, different people allowed to see, or a need to separate the bill. At large customers this decision is usually already made in their "landing zone" — an intern's job is to know <em>which workspace you are looking at</em>.</p></div>

<h3>Diagnostic settings: the forgotten pipe</h3>
<p>This is the biggest trap of the lesson. You create a workspace, open <em>Logs</em>, type <code>AppServiceHTTPLogs | take 10</code> and get "no data" — even though the web app runs fine. The reason: the web app has not been <strong>pointed</strong> at the workspace. Every resource has a list of log "categories" it can emit (for a web app: <code>AppServiceHTTPLogs</code> for each HTTP request, <code>AppServiceConsoleLogs</code> for the container's stdout/stderr…); a diagnostic setting says "which category goes where".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — An empty workspace because there is no diagnostic setting (or there is one but the categories are incomplete).</strong> Nothing reports an error: the resource runs, the workspace is "healthy", simply nothing arrives. Two habits: (1) after creating a resource, check its <em>Monitoring → Diagnostic settings</em>; (2) at work, do not rely on memory — use Azure Policy (lesson 1.5) to attach diagnostic settings to every new resource automatically, and put it in infrastructure code (the Terraform below). After turning it on, wait a few minutes: logs do not arrive instantly.</p></div>
<p>The same setting can also send <strong>metrics</strong> (<code>AllMetrics</code>) into the workspace — but you only need that when you want to query metrics with KQL next to logs; viewing metric charts needs no diagnostic setting.</p>

<h3>Run it (1): what <code>summarize</code> really does — do it by hand</h3>
<p>Before typing KQL, understand its most important verb. <code>summarize … by bin(TimeGenerated, 10m)</code> does four things: <em>rounds</em> each timestamp down to the start of a 10-minute cell, <em>groups</em> rows in the same cell, <em>computes</em> a count/average/percentile for each group, and returns one row per group. The Node code below (Node 22+, type-it-yourself, no packages) does exactly those four things over 90 simulated requests to <code>POST /api/bookings</code>, where from 09:20 to 09:35 60% of requests fail:</p>
<pre><code class="language-javascript">// Type it yourself: what does KQL "summarize ... by bin(TimeGenerated, 10m)" do under the hood? Group by 10-minute cell, count, count 5xx errors, compute p95.
// Run: node 02-summarize-tay.mjs   (Node 22+, no packages needed)
let seed = 42;                                                 // a simple pseudo-random generator, same result every run
const rnd = () =&gt; (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const T0 = Date.parse('2026-12-09T09:00:00Z');
const rows = [];
for (let i = 0; i &lt; 90; i++) {                                 // 90 POST /api/bookings requests spread over 60 minutes
  const t = T0 + i * 40000;
  const hong = t &gt;= T0 + 20 * 60000 &amp;&amp; t &lt; T0 + 35 * 60000 &amp;&amp; rnd() &lt; 0.6;   // 09:20–09:35: 60% of requests fail
  rows.push({ t, status: hong ? 503 : 201, ms: hong ? 5000 + Math.floor(rnd() * 800) : 40 + Math.floor(rnd() * 100) });
}
const nhom = new Map();                                        // bin(): round the time DOWN to the start of its 10-minute cell
for (const r of rows) {
  const o = Math.floor(r.t / 600000) * 600000;
  nhom.set(o, [...(nhom.get(o) ?? []), r]);
}
const p95 = (xs) =&gt; [...xs].sort((a, b) =&gt; a - b)[Math.ceil(0.95 * xs.length) - 1];   // percentile(ms, 95), "nearest rank" style
console.log('ô 10 phút (UTC)           tổng  lỗi5xx  p95_ms');
for (const [o, rs] of [...nhom].sort((a, b) =&gt; a[0] - b[0])) {
  const loi = rs.filter((r) =&gt; r.status &gt;= 500).length;
  console.log(&#96;&#36;{new Date(o).toISOString()}  &#36;{String(rs.length).padStart(4)}  &#36;{String(loi).padStart(6)}  &#36;{String(p95(rs.map((r) =&gt; r.ms))).padStart(6)}&#96;);
}</code></pre>
<div class="out">ô 10 phút (UTC)           tổng  lỗi5xx  p95_ms
2026-12-09T09:00:00.000Z    15       0     139
2026-12-09T09:10:00.000Z    15       0     135
2026-12-09T09:20:00.000Z    15       7    5706
2026-12-09T09:30:00.000Z    15       5    5783
2026-12-09T09:40:00.000Z    15       0     138
2026-12-09T09:50:00.000Z    15       0     131</div>
<p>These numbers come from a program really run on the authoring machine (macOS arm64, Node 26.8.1 — your machine gives the same result because the generator has a fixed seed). Look at the table: the 09:20 and 09:30 cells have 5xx errors, and <strong>p95 jumps from about 135 ms to over 5000 ms</strong> — failing requests do not return an error quickly, they <em>wait a long time and then fail</em> (a database-timeout pattern). This is exactly the story the client is asking about.</p>

<h3>Your first KQL</h3>
<p>A KQL query is: a <strong>table name</strong>, then operators joined by <code>|</code>. Data flows left to right; each operator takes the table from the previous step and returns a new one. Every table has a <code>TimeGenerated</code> column (the UTC time the record was created). The six operators you use 90% of the time:</p>
<table>
<thead><tr><th>KQL</th><th>What it does</th><th>Nearest in Logs Insights</th></tr></thead>
<tbody>
<tr><td><code>where</code></td><td>keep rows that satisfy a condition</td><td><code>filter</code></td></tr>
<tr><td><code>project</code></td><td>choose/rename columns</td><td><code>fields</code></td></tr>
<tr><td><code>extend</code></td><td>add a computed column</td><td><code>fields … as</code></td></tr>
<tr><td><code>summarize … by …</code></td><td>group and compute (count, avg, percentile…)</td><td><code>stats … by …</code></td></tr>
<tr><td><code>sort by</code> / <code>top</code></td><td>order / take the first N rows</td><td><code>sort</code> / <code>limit</code></td></tr>
<tr><td><code>take</code> (=<code>limit</code>)</td><td>take N <em>arbitrary</em> rows (to peek)</td><td><code>limit</code></td></tr>
</tbody>
</table>
<p>The table below is the lesson's simulated web app (table <code>AppServiceHTTPLogs</code>: one row per HTTP request; columns <code>CsMethod</code>, <code>CsUriStem</code> — the path, <code>ScStatus</code> — the status code, <code>TimeTaken</code> — milliseconds). Check the real columns in your workspace with <code>AppServiceHTTPLogs | getschema</code>.</p>
<div class="callout warn"><p><strong>Simulation — read carefully.</strong> The KQL results below come from <em>a small hand-written Node simulator</em> (<code>03-kql-mo-phong.mjs</code>) running on <strong>made-up data</strong>, <em>not</em> from real Log Analytics or Kusto. It keeps the documented KQL rules for exactly the operators this lesson uses (<code>where, project, extend, summarize, sort, top, take, count, bin, ago, has, contains, =~</code>) and <strong>ignores</strong> everything else: join, let, parse_json, dynamic types, result limits, optimization, the row order of <code>take</code>. Real results in your workspace will be different numbers — but the <em>shape</em> of the answer is identical.</p></div>

<p><strong>Query 1 — peek at a few rows.</strong> Always start like this to learn what the table holds:</p>
<pre><code class="language-text">AppServiceHTTPLogs
| project TimeGenerated, CsMethod, CsUriStem, ScStatus, TimeTaken
| take 4</code></pre>
<div class="out">TimeGenerated             CsMethod  CsUriStem      ScStatus  TimeTaken
2026-12-09T08:00:00.000Z  GET       /health             200          3
2026-12-09T08:00:00.000Z  POST      /api/bookings       201        134
2026-12-09T08:00:07.391Z  GET       /api/rooms          200         94
2026-12-09T08:00:16.978Z  POST      /api/bookings       201        110
(4 dòng)</div>
<p><code>take</code> returns <em>arbitrary</em> rows — on real Azure there is no ordering guarantee. Do not use <code>take</code> to "get the newest rows" (see the trap below).</p>

<p><strong>Query 2 — count errors in the last two hours.</strong> <code>ago(2h)</code> means "two hours before now":</p>
<pre><code class="language-text">AppServiceHTTPLogs
| where TimeGenerated &gt; ago(2h)
| where ScStatus &gt;= 500
| count</code></pre>
<div class="out">Count
    8
(1 dòng)</div>

<p><strong>Query 3 — which route fails most, and how slow is it?</strong> This is the answer for the client. Three calculations in one <code>summarize</code>, then one extra column with <code>extend</code>:</p>
<pre><code class="language-text">AppServiceHTTPLogs
| where CsUriStem != "/health"
| summarize yeuCau=count(), loi5xx=countif(ScStatus &gt;= 500), p95=percentile(TimeTaken, 95) by CsMethod, CsUriStem
| extend tiLeLoi = round(100.0 * loi5xx / yeuCau, 1)
| sort by loi5xx desc</code></pre>
<div class="out">CsMethod  CsUriStem      yeuCau  loi5xx  p95   tiLeLoi
POST      /api/bookings     106       8  5524      7.5
GET       /api/rooms        444       0    95        0
GET       /api/devices       48       0    96        0
GET       /api/bookings     179       0   125        0
GET       /favicon.ico       24       0     3        0
(5 dòng)</div>
<p>One question, one table, and the "culprit" shows: <code>POST /api/bookings</code> has 8 5xx errors and a p95 over 5 seconds while every other route has none. (<code>percentile</code> here uses the "nearest rank" method; on very large data Azure may compute it approximately.)</p>

<p><strong>Query 4 — when did the errors start and stop?</strong> Group into 10-minute cells, keep cells with errors, order by time:</p>
<pre><code class="language-text">AppServiceHTTPLogs
| where CsUriStem == "/api/bookings" and CsMethod == "POST"
| summarize tong=count(), loi=countif(ScStatus &gt;= 500) by bin(TimeGenerated, 10m)
| where loi &gt; 0
| sort by TimeGenerated asc</code></pre>
<div class="out">TimeGenerated             tong  loi
2026-12-09T09:20:00.000Z     9    7
2026-12-09T09:30:00.000Z    10    1
(2 dòng)</div>
<p>Two adjacent cells — 09:20 and 09:30 — match the window the client reported. Add <code>| render timechart</code> at the end and the portal draws a line chart (the drawing exists only on Azure; the simulator has none).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Peek</span><span class="lz-d"><code>take</code> + <code>project</code>: which columns, what the data looks like.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Narrow</span><span class="lz-d"><code>where</code> on time first, then on other conditions.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Group and compute</span><span class="lz-d"><code>summarize</code> by route or by time <code>bin()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Tell the story</span><span class="lz-d"><code>sort</code>, <code>top</code>, <code>render</code> — turn the table into an answer.</span></div>
</div>

<h3>Two KQL traps that give wrong results without an error</h3>
<p><strong>Trap 1: <code>==</code> is case-sensitive; <code>has</code> matches a whole "term".</strong> Try it:</p>
<pre><code class="language-text">AppServiceHTTPLogs | where CsMethod == "post" | count     // lowercase
AppServiceHTTPLogs | where CsMethod =~ "post" | count     // =~ : case-insensitive</code></pre>
<div class="out">Count
    0
Count
  106</div>
<p>Same intent, 0 versus 106. And for the path string <code>/api/bookings</code>:</p>
<pre><code class="language-text">AppServiceHTTPLogs | where CsUriStem has "book" | count        // has: must equal a WHOLE term
AppServiceHTTPLogs | where CsUriStem contains "book" | count   // contains: substring</code></pre>
<div class="out">Count
    0
Count
  285</div>
<p><code>has</code> splits the string into "terms" (at non-letter/digit characters such as <code>/</code>) and compares whole terms — <code>bookings</code> is a term, <code>book</code> is not, so you get 0. <code>contains</code> looks for a substring so it matches every row with "book". The KQL documentation says <code>has</code> is faster than <code>contains</code> on big data because it uses a term index — use <code>has "bookings"</code> when you know the whole word, <code>contains</code> when you need a substring. A common mistake: using <code>has</code> with a fragment of a word, then concluding "there is no log".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>sort by x</code> without <code>asc</code>/<code>desc</code> is DESCENDING; and <code>take</code> is not "the newest rows".</strong> In KQL, <code>sort by TimeTaken | take 3</code> returns the three <em>slowest</em> rows; for the three fastest you must write <code>sort by TimeTaken asc</code>. People used to SQL (<code>ORDER BY</code> defaults to ascending) invert the intent. Team rule: <strong>always write <code>asc</code> or <code>desc</code></strong>. For "the N largest" use <code>top N by column</code>; for "newest" use <code>sort by TimeGenerated desc | take N</code> — never <code>take</code> alone and trust it to be the newest.</p></div>
<div class="out">TimeGenerated             CsUriStem      ScStatus  TimeTaken
2026-12-09T09:22:05.560Z  /api/bookings       500       5796
2026-12-09T09:29:49.870Z  /api/bookings       500       5778
2026-12-09T09:27:46.274Z  /api/bookings       500       5664
(3 dòng)
TimeGenerated             CsUriStem  ScStatus  TimeTaken
2026-12-09T08:00:30.000Z  /health         200          1
2026-12-09T08:02:00.000Z  /health         200          1
2026-12-09T08:04:00.000Z  /health         200          1</div>
<p>The two blocks above: <code>sort by TimeTaken | take 3</code> returns the three slowest 5xx rows (5796, 5778, 5664 ms); adding <code>asc</code> returns three 1 ms <code>/health</code> rows.</p>

<h3>The same queries, translated from Logs Insights</h3>
<p>You have already written Logs Insights; the table helps move the habit to KQL (see also Microsoft's "SQL to KQL" and "Splunk to KQL" pages if you know those languages):</p>
<table>
<thead><tr><th>Task</th><th>Logs Insights (AWS)</th><th>KQL (Azure)</th></tr></thead>
<tbody>
<tr><td>Filter errors</td><td><code>filter status &gt;= 500</code></td><td><code>where ScStatus &gt;= 500</code></td></tr>
<tr><td>Count by route</td><td><code>stats count(*) by route</code></td><td><code>summarize count() by CsUriStem</code></td></tr>
<tr><td>99th percentile</td><td><code>pct(ms, 99)</code></td><td><code>percentile(TimeTaken, 99)</code></td></tr>
<tr><td>Per 5 minutes</td><td><code>stats count(*) by bin(5m)</code></td><td><code>summarize count() by bin(TimeGenerated, 5m)</code></td></tr>
<tr><td>Choose columns</td><td><code>fields @timestamp, route</code></td><td><code>project TimeGenerated, CsUriStem</code></td></tr>
<tr><td>One request by id</td><td><code>filter requestId = "…"</code></td><td><code>where requestId == "…"</code> (after <code>parse_json</code> — see below)</td></tr>
<tr><td>Sort</td><td><code>sort @timestamp desc</code></td><td><code>sort by TimeGenerated desc</code> — remember to write <code>desc</code></td></tr>
</tbody>
</table>

<h3>LabFlow's own JSON logs: <code>parse_json</code></h3>
<p>The <code>AppServiceHTTPLogs</code> table only knows HTTP. What your Node app prints with <code>console.log</code> (JSON lines with <code>requestId</code>, <code>level</code>… as the CloudWatch lesson taught) goes into the <code>AppServiceConsoleLogs</code> table, usually in the <code>ResultDescription</code> column as text. To filter on a field you must <code>parse_json</code> (turn the JSON string into an object) and then read fields with a dot:</p>
<pre><code class="language-text">AppServiceConsoleLogs
| where TimeGenerated &gt; ago(1h)
| extend j = parse_json(ResultDescription)
| where tostring(j.level) == "error"
| project TimeGenerated, requestId = tostring(j.requestId), msg = tostring(j.msg)
| sort by TimeGenerated desc
| take 20</code></pre>
<p>(this snippet does not run in the lesson — it needs a real workspace with data; the simulator has no <code>parse_json</code>. Check the column name with <code>AppServiceConsoleLogs | getschema</code> before trusting it. For a line that is not valid JSON, <code>parse_json</code> raises no error and yields an empty value — one more reason to log JSON everywhere.)</p>

<h3>The cost of ingesting logs: the bill is in "ingest", not "store"</h3>
<p>As with CloudWatch, Log Analytics bills mainly by the <strong>volume of data ingested into the workspace</strong> (per GB), plus retained data beyond the plan's free allowance. The price per GB, the free allowance and "commitment tiers" (paying ahead for a daily volume to get a lower rate) <strong>change over time and by region</strong>, so the lesson copies no figures — read the <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">free services page</a> and the Azure Monitor pricing page when you study. What the lesson teaches is <em>how to estimate and how to measure</em>.</p>
<p><strong>Estimate before you turn it on.</strong> GB/month = lines per second × 86,400 × 30 × bytes per line ÷ 10<sup>9</sup>. The code below measures the average line size from the simulated data and then computes three load levels and two log levels (info — one line per request; debug — an assumed twelve lines per request):</p>
<pre><code class="language-javascript">// Back-of-the-envelope estimate of log volume ingested per month. NO prices in this file:
// price per GB and the free allowance change over time and by region — read the pricing page yourself and multiply (see the GIA_USD_GB variable below; "GIA" = price).
import { sinhDuLieu } from './du-lieu.mjs';
const rows = sinhDuLieu();
const bytes = (r) =&gt; Buffer.byteLength(JSON.stringify(r)) + 1;
const tong = rows.reduce((s, r) =&gt; s + bytes(r), 0);
const bytesMoiDong = tong / rows.length;
const health = rows.filter((r) =&gt; r.CsUriStem === '/health');
const tyLeHealth = health.length / rows.length;
console.log(&#96;dữ liệu mô phỏng: &#36;{rows.length} dòng, trung bình &#36;{bytesMoiDong.toFixed(1)} byte/dòng (JSON, đo trên máy soạn — dòng thật trong Log Analytics có thêm cột hệ thống nên tốn hơn)&#96;);
console.log(&#96;dòng /health chiếm &#36;{(tyLeHealth * 100).toFixed(1)}% số dòng của MẪU NÀY (mẫu có thăm dò mỗi 30 giây; hệ thật tỉ lệ khác)&#96;);
const NGAY = 30;
const gb = (dongMoiGiay, byteMoiDong) =&gt; (dongMoiGiay * 86400 * NGAY * byteMoiDong) / 1e9;
console.log('&#92;nGB nạp mỗi tháng = dòng/giây × 86400 × 30 × byte/dòng ÷ 10^9');
console.log('dòng/giây   mức info (1 dòng/yêu cầu)   mức debug (12 dòng/yêu cầu — GIẢ ĐỊNH)');
for (const rps of [0.5, 5, 50]) console.log(&#96;&#36;{String(rps).padStart(9)}   &#36;{gb(rps, bytesMoiDong).toFixed(2).padStart(10)} GB             &#36;{gb(rps * 12, bytesMoiDong).toFixed(2).padStart(10)} GB&#96;);
console.log(&#96;&#92;nBỏ dòng /health khỏi nguồn (ở mẫu này): còn &#36;{((1 - tyLeHealth) * 100).toFixed(1)}% khối lượng&#96;);
const gia = Number(process.env.GIA_USD_GB);
if (!gia) console.log('&#92;nTiền = (GB nạp − phần miễn phí) × giá mỗi GB. Chưa đặt GIA_USD_GB: đọc trang giá Azure Monitor rồi chạy lại: GIA_USD_GB=&lt;số&gt; node 04-chi-phi.mjs');
else console.log(&#96;&#92;nVới GIA_USD_GB=&#36;{gia} (số bạn tự nhập): 5 dòng/giây mức info ≈ &#36;{(gb(5, bytesMoiDong) * gia).toFixed(2)} USD/tháng (chưa trừ phần miễn phí)&#96;);</code></pre>
<div class="out">dữ liệu mô phỏng: 1041 dòng, trung bình 163.2 byte/dòng (JSON, đo trên máy soạn — dòng thật trong Log Analytics có thêm cột hệ thống nên tốn hơn)
dòng /health chiếm 23.1% số dòng của MẪU NÀY (mẫu có thăm dò mỗi 30 giây; hệ thật tỉ lệ khác)

GB nạp mỗi tháng = dòng/giây × 86400 × 30 × byte/dòng ÷ 10^9
dòng/giây   mức info (1 dòng/yêu cầu)   mức debug (12 dòng/yêu cầu — GIẢ ĐỊNH)
      0.5         0.21 GB                   2.54 GB
        5         2.12 GB                  25.39 GB
       50        21.16 GB                 253.87 GB

Bỏ dòng /health khỏi nguồn (ở mẫu này): còn 76.9% khối lượng

Tiền = (GB nạp − phần miễn phí) × giá mỗi GB. Chưa đặt GIA_USD_GB: đọc trang giá Azure Monitor rồi chạy lại: GIA_USD_GB=&lt;số&gt; node 04-chi-phi.mjs</div>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1, one run — your machine gives the same result because the data is fixed). Two lessons: (1) <strong>turning on debug level in production multiplies volume by a factor of ten or more</strong> — the most common way a log bill "mysteriously" balloons; (2) the harmless-looking <code>/health</code> probe is nearly a quarter of the rows in this sample. Real log rows cost more than the simulated JSON rows because of system columns; get the <em>real numbers</em> from your own workspace:</p>
<pre><code class="language-text">// GB ingested by data type over 30 days (the Quantity column of the Usage table is in MB)
Usage
| where TimeGenerated &gt; ago(30d) and IsBillable == true
| summarize GB = sum(Quantity) / 1000 by DataType
| sort by GB desc

// Inside ONE table: which path is the most "expensive"? (_BilledSize is the billed bytes of each row)
AppServiceHTTPLogs
| where TimeGenerated &gt; ago(7d)
| summarize MB = sum(_BilledSize) / 1000000 by CsUriStem
| sort by MB desc</code></pre>
<p>(not run in the lesson — needs a real workspace; the <code>Quantity</code> column of <code>Usage</code> and the system column <code>_BilledSize</code> follow the Azure Monitor documentation, verify with <code>getschema</code>.) The second query is the fastest way to find "how much of the bill is a health-check route".</p>
<p><strong>Knobs to reduce the bill</strong>, in the order to try them:</p>
<ul>
<li><strong>Do not enable categories nobody reads.</strong> A diagnostic setting lets you pick each category; enable only what you actually query or alert on.</li>
<li><strong>Log less at the source:</strong> drop <code>/health</code> lines, turn off debug in production, sample successful lines under very high load (same idea as the CloudWatch lesson).</li>
<li><strong>Use the Basic plan</strong> for big rarely-read tables; <strong>shorten retention</strong> for low-value tables and use total retention for what must be kept long (the lab below has a <code>table update</code> command).</li>
<li><strong>The daily cap</strong> as a safety net — but remember it cuts <em>everything</em> once hit, including the incident's logs.</li>
<li><strong>Set a cost alert</strong> at subscription/budget level as in lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> — and remember the first day after enabling diagnostic settings is the day to look at <code>Usage</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Setting the cap too low "for peace of mind about money", then losing logs on exactly the day of the incident.</strong> Incidents usually make an app <em>log more</em> (repeated errors, retries), so a low cap is hit at the moment you need logs most and the workspace stops accepting data. How to avoid it: set the cap deliberately above normal, add an alert at ~80% of the cap, and treat hitting the cap as an incident to handle, not a number to ignore. (Hypothetical scenario: a retry loop on a failing call writes millions of lines in a few hours — the bill climbs fast, and no "cap reached" day tells anyone unless you set an alert.)</p></div>

<h3>The attacker's corner: they want to <em>blind</em> you first</h3>
<p>Logs are what defenders rely on to detect and investigate. So an attacker who already has rights in a cloud account often tries to <strong>turn off or delete the evidence</strong> — MITRE ATT&amp;CK names this technique <em>Impair Defenses: Disable or Modify Cloud Logs</em> (T1562.008). On Azure the concrete moves are: deleting or editing a diagnostic setting, shortening retention, deleting table data, or lowering the ingestion cap to almost nothing. That is why <em>write permission on monitoring configuration</em> is as sensitive as read permission on data.</p>
<p><strong>Defences:</strong> grant <code>Monitoring Contributor</code>/<code>Log Analytics Contributor</code> only to the operations group, not broadly through "Contributor on everything"; use Azure Policy to require diagnostic settings and <em>alert when one is deleted</em> (deleting a diagnostic setting is itself an event in the Activity log — lesson 7.3 builds an alert on exactly that kind of event); ship a copy of important logs somewhere else (an append-only storage account, or a workspace in a subscription held by the security team); protect important resource groups/workspaces with resource locks (lesson 1.5). A parallel lesson on the Windows side is in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-4-3-xoa-log-chinh-sach">Logs A–Z 4.3 — signs of tampering: log clearing and audit-policy changes</a>: the same principle, different events.</p>
<p>For real identity incidents at Microsoft itself — Storm-0558 (MSRC 07/2023) and Midnight Blizzard (MSRC 01/2024) — read the two MSRC blog posts verbatim (links at the end) to see a large organization describe its own incident and remediation; this lesson does not paraphrase their details to avoid misreporting them.</p>
<p>And then there is <em>logs leaking data</em>: a password/token that lands in a log line can be read by anyone who can read the workspace — covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-1-logs">Cloud AWS 10.1</a>, identical on Azure. The <code>Log Analytics Reader</code> role is also a right to read sensitive data.</p>

<h3>The same idea as infrastructure code (Terraform azurerm)</h3>
<p>A workspace plus diagnostic settings is exactly the kind of thing that belongs in code so a new environment gets logs automatically. The code below builds a tagged resource group, a workspace (30 days, 1 GB/day cap), a diagnostic setting for the web app, and one for the subscription's Activity log. Terraform in depth is <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">lesson 10.2</a>; here you only need the shape.</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.14"
    }
  }
}

provider "azurerm" {
  features {}
}

variable "web_app_id" {
  type        = string
  description = "Resource ID of the LabFlow web app (azurerm_linux_web_app.labflow.id)"
}

data "azurerm_subscription" "current" {}

resource "azurerm_resource_group" "mon" {
  name     = "rg-labflow-mon"
  location = "southeastasia"
  tags = {
    owner = "cuong"
    env   = "lab"
    cost  = "hoc"
  }
}

resource "azurerm_log_analytics_workspace" "labflow" {
  name                = "law-labflow-dev"
  location            = azurerm_resource_group.mon.location
  resource_group_name = azurerm_resource_group.mon.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
  daily_quota_gb      = 1
  tags                = azurerm_resource_group.mon.tags
}

# Resource logs of the web app -&gt; workspace (resource-specific tables such as AppServiceHTTPLogs)
resource "azurerm_monitor_diagnostic_setting" "web" {
  name                           = "to-law"
  target_resource_id             = var.web_app_id
  log_analytics_workspace_id     = azurerm_log_analytics_workspace.labflow.id
  log_analytics_destination_type = "Dedicated"

  enabled_log {
    category = "AppServiceHTTPLogs"
  }

  enabled_log {
    category = "AppServiceConsoleLogs"
  }

  metric {
    category = "AllMetrics"
  }
}

# Activity log of the whole subscription -&gt; workspace (who created/deleted what)
resource "azurerm_monitor_diagnostic_setting" "activity" {
  name                       = "activity-to-law"
  target_resource_id         = data.azurerm_subscription.current.id
  log_analytics_workspace_id = azurerm_log_analytics_workspace.labflow.id

  enabled_log {
    category = "Administrative"
  }
}</code></pre>
<p>Format check with <code>terraform fmt</code> (real run; Terraform on the authoring machine is 1.5.7):</p>
<div class="out">Terraform v1.5.7
terraform fmt -check -diff main.tf → mã thoát 0 (đúng chuẩn, không có gì cần sửa)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account, and <code>terraform init</code> must download the azurerm provider from the network) — on your machine you should see:</strong> <code>terraform init</code> then <code>terraform validate</code> reporting a valid configuration; set <code>export ARM_SUBSCRIPTION_ID=$(az account show --query id -o tsv)</code> (azurerm 4.x must know the subscription; without it <code>plan</code> fails), then <code>terraform plan -var web_app_id=…</code> listing 4 resources to create (resource group, workspace, two diagnostic settings). The block names <code>enabled_log</code>/<code>metric</code> and <code>log_analytics_destination_type</code> follow the azurerm provider documentation — check the provider page for the version you pin (<code>~&gt; 4.14</code>). Done when: the plan reports no attribute errors.</p></div>

<h3>Lab on your own account (a command sequence with cleanup)</h3>
<p>You need: an Azure account, <code>az login</code>, and the budget and alert from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>. The lab creates a <strong>dedicated resource group</strong>, a workspace, a small Node web app (Linux B1 plan — <em>it costs money while running</em>, keep it short), turns on a diagnostic setting, makes a few requests, and then you query. Set <code>SUFFIX</code> (a short lowercase string of yours) and <code>RUNTIME</code> (from <code>az webapp list-runtimes --os linux</code>, form <code>NODE:&lt;version&gt;</code>) as in lesson 4.3.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 7.1 (EN) — Log Analytics workspace + web app + diagnostic setting + a few requests. COSTS REAL MONEY while the plan runs — clean up with lab-3-don.en.sh.
# Needs: az login done; budget + alert set in lesson 0.1/1.4; run anywhere (no app code needed).
set -euo pipefail

RG="rg-labflow-mon"
LOC="&#36;{LOC:-southeastasia}"                       # a region you are allowed to use
SUFFIX="&#36;{SUFFIX:?set SUFFIX to a short lowercase string of yours, e.g. SUFFIX=cuong01}"
RUNTIME="&#36;{RUNTIME:?set RUNTIME from the output of az webapp list-runtimes --os linux, form NODE:&lt;version&gt;}"
WS="law-labflow-&#36;{SUFFIX}"
PLAN="plan-labflow-mon"
APP="labflow-mon-&#36;{SUFFIX}"                       # the web app name must be globally UNIQUE

# 1) A dedicated resource group with owner/environment/cost tags
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) Workspace: keep 30 days, ingestion cap 1 GB/day (--quota; default -1 = unlimited)
az monitor log-analytics workspace create --resource-group "$RG" --workspace-name "$WS" --location "$LOC" --retention-time 30 --quota 1
WS_ID="$(az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --query id --output tsv)"

# 3) A small Node web app so something emits logs (Linux plan B1, cheap enough for a short lab)
az appservice plan create --resource-group "$RG" --name "$PLAN" --sku B1 --is-linux
az webapp create --resource-group "$RG" --plan "$PLAN" --name "$APP" --runtime "$RUNTIME"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"

# 4) Diagnostic setting: web app logs -&gt; workspace (without this step the workspace stays empty)
az monitor diagnostic-settings create --name to-law --resource "$APP_ID" --workspace "$WS_ID" &#92;
  --export-to-resource-specific true &#92;
  --logs '[{"category":"AppServiceHTTPLogs","enabled":true},{"category":"AppServiceConsoleLogs","enabled":true}]' &#92;
  --metrics '[{"category":"AllMetrics","enabled":true}]'

# 5) Make a few requests: 20 hits on the home page (200) and 5 on a path that does not exist (404)
HOST="$(az webapp show --resource-group "$RG" --name "$APP" --query defaultHostName --output tsv)"
for _ in $(seq 1 20); do curl -s -o /dev/null "https://&#36;{HOST}/"; done
for _ in $(seq 1 5); do curl -s -o /dev/null "https://&#36;{HOST}/khong-co-trang-nay"; done
echo "Done. Wait a few minutes for logs to reach the workspace, then open portal &gt; workspace &#36;{WS} &gt; Logs and run the queries from the lesson."</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> every <code>az</code> command finishes without error and prints the JSON of the resource it created; the script ends with a "Done" line. In the portal open workspace <code>law-labflow-&lt;SUFFIX&gt;</code> → <em>Logs</em>; wait a few minutes (logs do not arrive instantly). Run <code>AppServiceHTTPLogs | summarize count() by ScStatus</code>: you should see one row for 200 (about 20 requests, possibly a few more from Azure itself) and one for 404 (about 5). If you see "no data" after ~10 minutes: re-check the diagnostic setting (the very trap above) with <code>az monitor diagnostic-settings list --resource &lt;web app id&gt;</code>. <strong>Done when:</strong> the KQL query returns exactly the two status codes 200 and 404.</p></div>
<p>Next, try the KQL from the previous sections in the Logs blade (change table/column names if <code>getschema</code> says otherwise), and try two things that exist only on real Azure — platform metrics and the Activity log — plus changing one table's retention:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 7.1 (EN) — look at metrics, the activity log and table retention from the command line. Run AFTER lab-1-tao.en.sh (same RG).
set -euo pipefail
RG="rg-labflow-mon"

# Metric of the web app: total requests per minute over the last hour — a platform metric, no diagnostic setting needed
APP_ID="$(az webapp list --resource-group "$RG" --query "[0].id" --output tsv)"
az monitor metrics list --resource "$APP_ID" --metrics Requests --aggregation Total --interval PT1M --offset 1h --output table

# Activity log of this resource group over the last 2 hours: WHO did WHAT
az monitor activity-log list --resource-group "$RG" --offset 2h --query "[].{op:operationName.localizedValue, caller:caller, status:status.localizedValue}" --output table

# Change the retention of one table (AppServiceConsoleLogs: 30 days interactive, 90 days total — the cheaper long-term tier)
WS="$(az monitor log-analytics workspace list --resource-group "$RG" --query "[0].name" --output tsv)"
az monitor log-analytics workspace table update --resource-group "$RG" --workspace-name "$WS" --name AppServiceConsoleLogs --retention-time 30 --total-retention-time 90</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> (1) a table of requests per minute over the last hour with a time column and a total (the largest number coincides with when you ran the <code>curl</code> loop); (2) a table of the operations you just performed in the resource group (creating the plan, the web app, the diagnostic setting…) with the caller (your account) and a success status — that is the Activity log answering "who did what"; (3) the <code>table update</code> command only works once the <code>AppServiceConsoleLogs</code> table exists (data has arrived); if the CLI says the table does not exist, wait and rerun. If the <code>--query</code> JMESPath gives empty columns, rerun without <code>--query</code> to see the real field names. <strong>Done when:</strong> you can point at the Activity log row that created your web app, with your account as the caller.</p></div>
<p>One more "who deleted?" query — the kind you will really use in an incident (it needs a diagnostic setting sending the <em>subscription's Activity log</em> to the workspace, like the <code>activity</code> block in the Terraform; if you do not have it, use the <code>az monitor activity-log list</code> command above):</p>
<pre><code class="language-text">AzureActivity
| where TimeGenerated &gt; ago(1d)
| where OperationNameValue =~ "Microsoft.Resources/subscriptions/resourceGroups/delete"
| project TimeGenerated, Caller, ActivityStatusValue, ResourceGroup
| sort by TimeGenerated desc</code></pre>
<p>(not run in the lesson — needs a workspace with the Activity log; verify column names with <code>getschema</code>. In this lab, the resource-group delete row will appear after you run the cleanup below; look for it later — but the workspace lives inside the very resource group being deleted, so to keep real evidence you must send the Activity log to a workspace <em>outside</em> that resource group. That is why at work the monitoring workspace usually lives on its own.)</p>
<p><strong>Clean up as soon as you finish</strong> — one command deletes everything (workspace, plan, web app, and the diagnostic setting that sits on the web app):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Clean up lab 7.1: delete the whole resource group (takes the workspace, plan, web app and the web app's diagnostic setting with it)
set -euo pipefail
az group delete --name "rg-labflow-mon" --yes --no-wait
echo "Delete request sent. Check: az group exists --name rg-labflow-mon  (false when done)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the script prints "Delete request sent"; a few minutes later <code>az group exists --name rg-labflow-mon</code> prints <code>false</code>. A deleted Log Analytics workspace has a recovery mechanism (soft delete), so its <em>name</em> may not be reusable immediately — that is why the lab puts <code>SUFFIX</code> in the name; if you recreate it, change <code>SUFFIX</code> (for the exact period, see the documentation page on deleting workspaces). <strong>Done when:</strong> <code>false</code>, and your Cost Management page shows no lab resources.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if Logs says the table is "not found"?</strong> A table exists only after the first data of that kind arrives. Check the diagnostic setting and wait.</li>
<li><strong>What if a query runs very long or returns too much?</strong> Narrow <code>TimeGenerated</code> before anything else, then <code>where</code> on short columns first, and <code>project</code> away extra columns early. The Logs blade has a time-range picker — it applies <em>on top of</em> your query; remember what it is set to.</li>
<li><strong>What if the app runs on AKS?</strong> Container logs flow through the Container insights add-on/Azure Monitor Agent into tables such as <code>ContainerLogV2</code> — a different collection mechanism from diagnostic settings (see <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">lesson 5.2</a> for the AKS side); the KQL is the same.</li>
<li><strong>What if the client wants logs kept for years?</strong> That is total retention (up to 2556 days on a workspace) or an export to a storage account — and it is a cost decision to write into the project documentation.</li>
</ul>

<h3>How does cuongthai.com do this today, and when is a workspace worth it?</h3>
<p>cuongthai.com runs Docker Compose on one VPS: container logs sit on that very machine. When something breaks — for example 18/08/2026, when the backend restarted endlessly after an image swap and the API returned 502 for about seven minutes — you SSH in and read the container logs on the spot. For <em>one machine and one reader</em> that is enough, and the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course already teaches doing it properly: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">rotating logs so the disk does not fill</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">shipping logs off the machine</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">LogQL</a> (a query language in the same family of thinking as KQL).</p>
<p>A Log Analytics workspace is worth it when one of these is true: the service runs on PaaS (App Service, Functions) where <em>there is no machine to SSH into</em>; many resources/environments need one place to query across; a client demands long-term activity records with group-based permissions; or you need alerts built on logs. If none of those holds, one VPS + <code>docker logs</code> + rotation is still the right and cheaper choice. Your situation during OJT will be the opposite: the client's system already lives on Azure, and the first job is <em>to open the right workspace and ask the right question</em>.</p>

<h3>How companies do it</h3>
<ul>
<li>Workspaces and diagnostic settings are created in code (Bicep/Terraform), inside a resource group with owner/environment/cost tags; Azure Policy attaches diagnostic settings to new resources automatically.</li>
<li>Read access to logs is granted to a <em>group</em> (<code>Log Analytics Reader</code> or <code>Monitoring Reader</code>), never to individuals. Interns are usually granted read access on the project's own workspace/resource group — ask your lead <em>which workspace, which group</em> on day one.</li>
<li>Frequently used queries are saved in the repo (<code>.kql</code> files next to the runbook) and become the basis for alerts (7.3); after an incident, the KQL that found the cause is added to the runbook.</li>
<li>Someone owns the cost of logs: they look at the <code>Usage</code> table weekly, alert on ingestion spikes, and group tables by different retention/price levels.</li>
<li>Outsourcing clients often demand traceability: the activity record (who did what in production) must be kept as long as the contract says.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>Intern/fresher — "How is a metric different from a log? Where do you look at each on Azure?"</strong> A metric is a number over time, light, emitted by many resources on their own, viewed in Metrics; a log is a detailed event record, stored in a Log Analytics workspace and asked with KQL. Follow-up: <em>"Why are metrics alone not enough to investigate an error?"</em> — a metric shows that errors <em>increased</em> but not which request or which user; you need logs. Common mistake: saying "a log is a more detailed metric" without naming the difference in store and in how you ask.</li>
<li><strong>Intern/fresher — "Write KQL that counts 5xx errors per 5 minutes over the last hour."</strong> <code>AppServiceHTTPLogs | where TimeGenerated &gt; ago(1h) | where ScStatus &gt;= 500 | summarize count() by bin(TimeGenerated, 5m) | sort by TimeGenerated asc</code>. Follow-up: <em>"What if you leave out asc?"</em> — KQL sorts descending by default. Common mistakes: forgetting <code>bin</code> so every distinct <code>TimeGenerated</code> value becomes its own group (almost one group per row, because the timestamp is finer than a millisecond); comparing with <code>==</code> against a different letter case.</li>
<li><strong>1–2 years — "The web app runs fine but the workspace has no HTTP logs. What do you check?"</strong> Whether the web app's diagnostic setting exists; whether it selects the right category (<code>AppServiceHTTPLogs</code>) and points to the right workspace; wait a few minutes; query the right time range; your own permissions on the workspace. Follow-up: <em>"How do you guarantee every new resource has one?"</em> — Azure Policy with deployIfNotExists plus infrastructure code. Common mistake: suspecting the application instead of the pipeline.</li>
<li><strong>3+ years — "The Log Analytics bill tripled this week. How do you investigate and fix it?"</strong> Query <code>Usage</code> by <code>DataType</code> and by day to find the table/day that spiked, then <code>_BilledSize</code> by source/route within that table; find the cause (debug level newly on, an error loop, a new category); fix at the source first (log less), then retention/table plan; use the ingestion cap as a safety net with an alert. Follow-up: <em>"One central workspace or many?"</em> — a trade-off between simple cross-resource querying and needs for separate permissions, separate bills and data-residency rules. Common mistake: setting a low cap and losing logs during an incident.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Type in <code>02-summarize-tay.mjs</code> (or copy it) and run it with Node 22+; change the 10-minute cell to 5 minutes and see how the two "error cells" split.</li>
<li>Do the lab above up to the step that makes requests; in the Logs blade write a query that counts requests by <code>ScStatus</code> and another that computes the p95 of <code>TimeTaken</code> by <code>CsUriStem</code>.</li>
<li>Run the two <code>Usage</code> and <code>_BilledSize</code> queries from the cost section; note which table costs most in your lab workspace.</li>
<li>Change one table's retention with <code>table update</code>, then run <code>lab-3-don.sh</code> to clean up.</li>
</ol><p><strong>Done when:</strong> you have (a) the table from step 1 with 5-minute cells — an hour of 5-minute cells is up to 12 rows (not 6), and the two error cells 09:20–09:35 are now split into smaller 5-minute cells, (b) a real KQL result showing status 200 and 404 in your workspace, (c) <code>az group exists --name rg-labflow-mon</code> printing <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Azure Monitor</span><span class="v">The platform that gathers metrics and logs from Azure resources and applications for viewing, querying and alerting.</span></div>
<div class="kv"><span class="k">Metric</span><span class="v">A number over time, light, emitted by many resources on their own.</span></div>
<div class="kv"><span class="k">Log Analytics workspace</span><span class="v">A log store with its own tables, permissions, retention and ingestion cap.</span></div>
<div class="kv"><span class="k">Diagnostic settings</span><span class="v">A configuration on a resource: which log categories/metrics go to which destination.</span></div>
<div class="kv"><span class="k">Activity log</span><span class="v">The record of management operations at subscription level: who did what, when.</span></div>
<div class="kv"><span class="k">KQL (Kusto Query Language)</span><span class="v">A read-only query language whose operators are joined by a pipe.</span></div>
<div class="kv"><span class="k">Retention</span><span class="v">How many days logs stay queryable; total retention adds cheaper long-term storage.</span></div>
<div class="kv"><span class="k">Daily cap</span><span class="v">A limit on GB ingested per day; once hit, billable data stops being accepted.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A metric tells you <em>something is wrong</em>, a log tells you <em>what</em>; Azure Monitor gathers both, logs live in a Log Analytics workspace and are asked with KQL.</li>
<li>Resource logs are not collected automatically: without diagnostic settings the workspace is empty — check it first, and put it in infrastructure code/Azure Policy.</li>
<li>A workspace keeps 30 days by default with no ingestion cap; retention, cap, table plan and permissions are four knobs to set on purpose.</li>
<li>KQL: a table name then pipes <code>where → summarize → sort → take</code>; remember <code>sort</code> defaults to descending, <code>==</code> is case-sensitive, <code>has</code> matches a whole term, and <code>take</code> is not "newest".</li>
<li>The bill is in the volume of logs <em>ingested</em>: estimate with lines per second × bytes, measure with the <code>Usage</code> table and <code>_BilledSize</code>, reduce at the source first.</li>
<li>Write permission on monitoring configuration is as sensitive as read permission: attackers like to switch logs off first; keep evidence somewhere that cannot be deleted along with the rest.</li>
</ul>

<p>📌 Further reading — official documentation:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor documentation</span><span class="lc-sub">Overview of metrics, logs, diagnostic settings, Log Analytics, alerts, and the pricing/retention pages you need when you apply this for real.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">The official mapping CloudWatch/CloudTrail/X-Ray ↔ Azure Monitor/Activity log/Application Insights.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI reference</span><span class="lc-sub">Look up <code>az monitor</code> and <code>az webapp log</code> for your own CLI version.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Azure free services</span><span class="lc-sub">Where to read the current free allowances — the per-GB price is not copied into the lesson because it changes.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC 07/2023 — Storm-0558</span><span class="lc-sub">Microsoft's own post on an identity incident: what they describe and how they remediated.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC 01/2024 — Midnight Blizzard</span><span class="lc-sub">Microsoft's official post on another identity incident; read it for the lesson about test accounts and MFA.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Azure Monitor và Log Analytics</span>
<h2>Một nơi để mọi thứ ghi lại, một ngôn ngữ để hỏi: Azure Monitor gom số đo và log, Log Analytics + KQL trả lời "chuyện gì đã xảy ra lúc 09:20?"</h2>
<p class="lead">Bài này trả lời một câu hỏi: khi một dịch vụ trên Azure lỗi, <em>log nằm ở đâu, và hỏi nó bằng cách nào</em>? Học xong bạn phân biệt được <strong>metric</strong> (số đo, đồng hồ trên bảng điện) với <strong>log</strong> (sổ ghi chép), biết vì sao phải bật <strong>diagnostic settings</strong> (cài đặt chẩn đoán — nút "gửi log đi đâu"), tạo được một <strong>Log Analytics workspace</strong> (kho chứa log, truy vấn được), viết những câu <strong>KQL</strong> đầu tiên (Kusto Query Language — ngôn ngữ truy vấn của Azure Monitor), đối chiếu từng thứ với CloudWatch bạn đã học, và — quan trọng không kém — ước lượng được <em>hoá đơn nạp log</em> trước khi nó đến.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-7-1-monitor/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-7-1-monitor/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-1-logs">Cloud AWS 10.1 — CloudWatch Logs và Logs Insights</a>: log nên là JSON có cấu trúc kèm <code>requestId</code>; mỗi ứng dụng một log group, mỗi nguồn một stream; <em>đặt retention (thời gian giữ) từ ngày đầu</em>; tiền nằm ở <strong>nạp</strong> log chứ không phải ở lưu; không bao giờ ghi mật khẩu/token vào log. Tất cả vẫn đúng trên Azure và bài này <strong>không nhắc lại</strong> — nó chỉ chỉ ra Azure đặt tên, tổ chức, tính tiền và phân quyền cho cùng những thứ đó <em>khác</em> thế nào.</p></div>

<p>Trong khoá này: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">bài 4.3</a> đã cho bạn một web app trên App Service và cách xem log "tại chỗ"; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a> dạy ngân sách và cảnh báo chi phí; <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a> dạy role/scope (ta dùng lại để cấp quyền đọc log). Ngay sau bài này: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2 Application Insights</a> (đo từ bên trong ứng dụng, lưu vào chính workspace của bài này), <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 cảnh báo</a> (cảnh báo dựa trên đúng những truy vấn KQL bạn viết hôm nay).</p>

<h3>Tuần đầu thực tập: "hôm qua 09:20 người dùng đặt phòng lỗi — vì sao, và ai đã động vào resource group?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án outsourcing. Khách hàng nhắn qua lead: "Khoảng 09:20–09:35 hôm qua nhiều người báo không đặt được phòng. Cho chúng tôi biết: <strong>(1)</strong> bao nhiêu yêu cầu lỗi, bắt đầu và kết thúc lúc nào; <strong>(2)</strong> có phải do mã mới không; <strong>(3)</strong> log giữ bao lâu và ai đọc được". Lead cấp cho bạn quyền đọc trên workspace của dự án — và bảo "mở Logs, hỏi đi".</p>
<p>Nếu chưa có khái niệm nào, bạn sẽ nhìn một khung trống gõ chữ. Bản đồ bài này đưa bạn từ khung trống đến câu trả lời:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Azure Monitor là gì, metric và log khác nhau thế nào</div><div class="lz-nsub">Hai kho dữ liệu, hai cách hỏi; Activity log là loại log đặc biệt; bảng đối chiếu với CloudWatch</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Workspace và diagnostic settings: log đến kho bằng đường nào</div><div class="lz-nsub">Không bật diagnostic settings = workspace trống; bảng, retention, trần nạp, phân quyền</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">KQL đầu tiên — chạy thử từng bước</div><div class="lz-nsub">where, summarize, bin, percentile, sort, take; hai cái bẫy làm sai kết quả mà không báo lỗi</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chi phí nạp log</div><div class="lz-nsub">Đo cái gì tốn tiền bằng chính KQL; những núm vặn để giảm hoá đơn</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lab trên tài khoản của bạn, mã hạ tầng, và cuongthai.com</div><div class="lz-nsub">Chuỗi lệnh có dọn; khi nào một VPS + <code>docker logs</code> vẫn đủ</div></div></div>
</div>

<h3>Liên tưởng: trung tâm điều hành của một toà nhà</h3>
<p>Toà nhà công ty có hai kiểu thông tin. <strong>Bảng đồng hồ</strong> ở phòng bảo vệ: điện năng đang dùng, nhiệt độ từng tầng, số người trong thang máy — con số, cập nhật liên tục, nhìn một cái biết "bình thường hay không". Đó là <strong>metric</strong>. Còn <strong>sổ ghi chép</strong>: "09:21 cửa tầng 3 mở bởi thẻ số 482", "09:22 thang máy B báo lỗi cảm biến" — từng sự kiện, có chữ, có chi tiết. Đó là <strong>log</strong>. Đồng hồ cho biết <em>có chuyện</em>; sổ cho biết <em>chuyện gì, của ai</em>. Azure Monitor là cả trung tâm điều hành đó; <strong>Log Analytics workspace</strong> là phòng lưu trữ gom mọi cuốn sổ của mọi tầng vào một chỗ, và <strong>KQL</strong> là cách bạn hỏi thủ thư: "đưa tôi mọi dòng của thang máy B từ 09:00 đến 10:00, gom theo từng 10 phút".</p>
<div class="kv-grid">
<div class="kv"><span class="k">Metric (số đo)</span><span class="v">Con số theo thời gian, nhẹ và nhanh, ví dụ "số request mỗi phút", "% CPU". Nhiều dịch vụ Azure tự phát metric nền tảng (platform metrics) mà không cần bạn cấu hình gì.</span></div>
<div class="kv"><span class="k">Log (nhật ký)</span><span class="v">Từng bản ghi sự kiện có nhiều trường. Lưu trong workspace, hỏi bằng KQL. Phong phú hơn metric nhưng tốn tiền nạp.</span></div>
<div class="kv"><span class="k">Resource log (log tài nguyên)</span><span class="v">Log do <em>một tài nguyên</em> phát ra về việc nó đang làm: web app ghi từng HTTP request, Key Vault ghi từng lần đọc bí mật. <strong>Không tự thu thập</strong> — phải bật diagnostic settings.</span></div>
<div class="kv"><span class="k">Activity log (nhật ký hoạt động)</span><span class="v">Sổ ghi mọi thao tác <em>quản lý</em> ở mức subscription: ai tạo/xoá/sửa tài nguyên nào, lúc nào (kể cả <code>az group delete</code>). Có sẵn, giữ có hạn; muốn truy vấn bằng KQL hoặc giữ lâu hơn thì gửi vào workspace.</span></div>
<div class="kv"><span class="k">Diagnostic settings (cài đặt chẩn đoán)</span><span class="v">Một cấu hình gắn lên tài nguyên: "gửi các loại log này và metric này tới đích kia" (workspace, storage account, event hub…). Mỗi tài nguyên cần một cái.</span></div>
<div class="kv"><span class="k">Log Analytics workspace</span><span class="v">Kho chứa log, có địa chỉ, quyền, thời gian giữ và trần nạp riêng. Bên trong là các <strong>bảng</strong> (table) — mỗi loại log một bảng, mỗi bảng có cột cố định.</span></div>
<div class="kv"><span class="k">KQL</span><span class="v">Kusto Query Language: ngôn ngữ truy vấn chỉ-đọc, dữ liệu chảy qua các toán tử nối bằng dấu <code>|</code> (pipe). Dùng cho Log Analytics, Application Insights, Azure Data Explorer và cả cảnh báo (bài 7.3).</span></div>
</div>

<h3>Bức tranh một lượt: log đi từ đâu đến đâu</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nguồn phát</span><span class="lz-d">Web app, AKS, Key Vault, VM, và chính subscription (Activity log).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu thập</span><span class="lz-d">Metric nền tảng tự có; resource log cần <strong>diagnostic settings</strong>; log trong máy/container cần agent hoặc add-on.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kho</span><span class="lz-d">Metric vào kho metric (nhanh, có hạn); log vào <strong>workspace</strong> (các bảng).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dùng</span><span class="lz-d">KQL trong portal, biểu đồ, workbook, cảnh báo (7.3), xuất ra nơi khác.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tiêu thụ</span><span class="lz-v">Màn Logs (KQL) · Metrics explorer · Workbooks/Dashboards · Alerts (7.3)</span></div>
<div class="lz-layer"><span class="lz-k">Kho</span><span class="lz-v">Kho metric (chuỗi thời gian số) · Log Analytics workspace (các bảng: <code>AzureActivity</code>, <code>AppServiceHTTPLogs</code>, <code>ContainerLogV2</code>, <code>AppRequests</code>…)</span></div>
<div class="lz-layer"><span class="lz-k">Thu thập</span><span class="lz-v">Platform metrics (tự động) · Diagnostic settings · Azure Monitor Agent / container add-on · SDK Application Insights (7.2)</span></div>
<div class="lz-layer"><span class="lz-k">Nguồn</span><span class="lz-v">Tài nguyên Azure · máy ảo/container · ứng dụng của bạn · Activity log của subscription</span></div>
</div>

<h3>Đối chiếu CloudWatch ↔ Azure Monitor</h3>
<p>Bảng theo trang chính thức <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services comparison</a> cùng những gì bạn đã học ở Cloud AWS chương 10. Cột cuối là nội dung của bài; hai dịch vụ không bao giờ khớp 100% — chữ "gần đúng" nghĩa là gợi ý để tìm tài liệu, không phải dấu bằng.</p>
<table>
<thead><tr><th>Cần gì</th><th>AWS</th><th>Azure</th><th>Khác chỗ nào</th></tr></thead>
<tbody>
<tr><td>Số đo theo thời gian</td><td>CloudWatch Metrics</td><td>Azure Monitor Metrics</td><td>Nhiều dịch vụ Azure tự phát metric nền tảng, xem được ngay ở blade <em>Metrics</em> của tài nguyên; có "dimension" để tách theo thuộc tính. Kho metric giữ có hạn (khoảng ba tháng — kiểm trang tài liệu).</td></tr>
<tr><td>Kho log</td><td>Log group + log stream (mỗi app một group)</td><td>Log Analytics workspace + <em>bảng theo loại</em></td><td>AWS gom theo <em>ứng dụng</em>; Azure gom theo <em>kho</em> rồi chia theo <em>loại log</em> (HTTP, console, activity…). Một workspace thường nhận log của nhiều tài nguyên; mỗi dòng có cột chỉ tài nguyên nguồn.</td></tr>
<tr><td>Truy vấn log</td><td>Logs Insights (<code>fields | filter | stats</code>)</td><td>KQL (<code>where | summarize | project</code>)</td><td>Cùng tư duy pipe; KQL mạnh hơn (join giữa các bảng, hàm chuỗi/thời gian, <code>parse_json</code>). Bảng dịch cú pháp ở dưới.</td></tr>
<tr><td>Bật gửi log</td><td>Dịch vụ thường tự ghi vào log group; Lambda/ECS cấu hình sẵn</td><td><strong>Diagnostic settings</strong> cho từng tài nguyên</td><td>Azure mặc định <em>không</em> thu resource log; quên diagnostic settings = workspace trống. Đây là lỗi số một.</td></tr>
<tr><td>Ai làm gì với tài nguyên</td><td>CloudTrail</td><td>Activity log (+ bảng <code>AzureActivity</code>)</td><td>Gần đúng. Activity log cho thao tác quản lý ở mức subscription và có sẵn không cần bật; log truy cập dữ liệu (đọc bí mật, đọc blob) lại là <em>resource log</em> phải bật riêng.</td></tr>
<tr><td>Cảnh báo</td><td>CloudWatch Alarms</td><td>Azure Monitor alerts</td><td>Có cảnh báo theo metric <em>và</em> cảnh báo chạy một câu KQL theo lịch. Học ở bài 7.3.</td></tr>
<tr><td>Truy vết trong ứng dụng</td><td>X-Ray</td><td>Application Insights</td><td>Học ở bài 7.2. Application Insights hiện lưu dữ liệu vào một workspace (kiểu "workspace-based") — nên mọi thứ bạn học hôm nay dùng lại được.</td></tr>
<tr><td>Đẩy log ra hệ khác</td><td>Subscription filter → Kinesis/Firehose</td><td>Diagnostic settings → Storage account / Event Hubs / đối tác</td><td>Gần đúng; ngoài workspace, cùng một diagnostic setting có thể gửi tới nhiều đích.</td></tr>
</tbody>
</table>

<h3>Xem trực tiếp: Azure CLI nói gì (chạy thật, không cần tài khoản)</h3>
<p>Trước khi đụng tài khoản thật, hỏi chính công cụ. Đoạn mã dưới chạy <code>az … --help</code> (không đăng nhập, không gọi mạng) và chỉ in các tham số liên quan bài này:</p>
<pre><code class="language-javascript">// Chạy THẬT: Azure CLI --help (không đăng nhập, không chạm tài khoản, KHÔNG cài extension).
// Chạy từ thư mục gốc của làn: node chay/azd-7-1-monitor/01-az-help.mjs
import { spawnSync } from 'node:child_process';
const env = { ...process.env, AZURE_CONFIG_DIR: 'tmp/azure-7-1', AZURE_EXTENSION_USE_DYNAMIC_INSTALL: 'no' };
const az = (...a) =&gt; spawnSync('az', a, { env, encoding: 'utf8', timeout: 90000, stdio: ['ignore', 'pipe', 'pipe'] }).stdout;
console.log('az version → azure-cli', JSON.parse(az('version', '--output', 'json'))['azure-cli']);
const sub = az('monitor', '--help').split('Subgroups:')[1].split('Commands:')[0].split('&#92;n').filter((l) =&gt; /^ {4}&#92;S/.test(l)).map((l) =&gt; l.trim().split(/&#92;s+/)[0]);
console.log('&#92;n$ az monitor --help   (nhóm con)&#92;n  ' + sub.join(', '));
// với mỗi lệnh: kiểm các tham số bài này dùng CÓ xuất hiện trong --help hay không (in dòng mô tả đầu của tham số)
const kiem = (lenh, ts) =&gt; {
  const t = az(...lenh, '--help'); const ls = t.split('&#92;n');
  console.log(&#96;&#92;n$ az &#36;{lenh.join(' ')} --help&#96;);
  console.log('  ' + ls[2].trim());
  for (const x of ts) {
    const i = ls.findIndex((l) =&gt; new RegExp('^&#92;&#92;s+(--[a-z-]+ )*--' + x + '&#92;&#92;b').test(l));
    if (i &lt; 0) { console.log(&#96;  --&#36;{x}: (không thấy)&#96;); continue; }
    let d = ls[i].trim(); for (let k = i + 1; k &lt;= i + 2 &amp;&amp; ls[k] &amp;&amp; !/^&#92;s*(--|$)/.test(ls[k]); k++) d += ' ' + ls[k].trim();   // nối tối đa 2 dòng mô tả tiếp theo
    console.log('  ' + d.replace(/&#92;s+/g, ' '));
  }
};
kiem(['monitor', 'log-analytics', 'workspace', 'create'], ['location', 'retention-time', 'quota', 'sku']);
kiem(['monitor', 'log-analytics', 'workspace', 'table', 'update'], ['retention-time', 'total-retention-time', 'plan']);
kiem(['monitor', 'diagnostic-settings', 'create'], ['resource', 'workspace', 'logs', 'metrics', 'export-to-resource-specific']);
kiem(['monitor', 'metrics', 'list'], ['resource', 'metrics', 'interval', 'aggregation', 'offset']);
kiem(['monitor', 'activity-log', 'list'], ['resource-group', 'caller', 'offset', 'status']);
kiem(['webapp', 'log', 'config'], ['application-logging', 'docker-container-logging', 'web-server-logging', 'level']);
// lệnh query nằm ở extension: KHÔNG chạy ở đây (sẽ tự tải từ mạng); chỉ ghi lại điều CLI báo khi chạy lần đầu trên máy soạn
console.log('&#92;n(az monitor log-analytics query --help: không chạy — lệnh này cần extension "log-analytics"; CLI từng báo "The command requires the extension log-analytics. It will be installed first." — trên máy bạn CLI sẽ hỏi cài, hãy trả lời có)');</code></pre>
<p>Kết quả trên máy soạn (Azure CLI 2.93.0 — máy bạn có thể khác phiên bản; chép đoạn ngắn):</p>
<div class="out">az version → azure-cli 2.93.0

$ az monitor --help   (nhóm con)
  account, action-group, activity-log, autoscale, dashboard, diagnostic-settings, log-analytics, log-profiles, metrics, private-link-scope, sli, trace-association
$ az monitor log-analytics workspace create --help
  az monitor log-analytics workspace create : Create a workspace instance.
  --location -l : The geo-location where the resource lives When not specified, the location of the resource group will be used.
  --retention-time : The workspace data retention in days. Allowed values are per pricing plan. See pricing tiers documentation for details. Default: 30.
  --quota : The workspace daily quota for ingestion in gigabytes. The minimum value is 0.023 and default is -1 which means unlimited.
  --sku --sku-name : The name of the SKU. Allowed values: CapacityReservation, Free, LACluster, PerGB2018, PerNode, Premium, Standalone, Standard. Default:
$ az monitor log-analytics workspace table update --help
  az monitor log-analytics workspace table update : Update the properties of a Log Analytics
  --retention-time : The table retention in days, between 4 and 730. Setting this property to -1 will default to the workspace retention.
  --total-retention-time : The table total retention in days, between 4 and 2556. Setting this property to -1 will default to table retention.
  --plan : The table plan. Allowed values: Analytics, Basic.
$ az monitor diagnostic-settings create --help
  az monitor diagnostic-settings create : Create diagnostic settings for the specified resource.
  --resource [Required] : Name or ID of the target resource.
  --workspace : Name or ID of the Log Analytics workspace to send diagnostic logs to.
  --export-to-resource-specific : Indicate that the export to LA must be done to a resource specific table, a.k.a. dedicated or fixed schema table, as opposed to the default dynamic schema table called
$ az monitor metrics list --help
  az monitor metrics list : List the metric values for a resource.
  --resource [Required] : Name or ID of the target resource.
  --metrics : Space-separated list of metric names to retrieve. Values from: az monitor metrics list-definitions.</div>
<ul>
<li>Workspace mặc định giữ <strong>30 ngày</strong> và <strong>không có trần nạp</strong> (<code>--quota</code> mặc định <code>-1</code> = không giới hạn) — hai mặc định phải nhớ khi nói về hoá đơn.</li>
<li>Mỗi <em>bảng</em> có retention riêng (4–730 ngày) và "total retention" tới 2556 ngày (khoảng bảy năm); phần lưu dài hạn rẻ hơn nhưng không dùng để truy vấn thường ngày. Bảng có hai "gói" (plan): <code>Analytics</code> (đầy đủ) và <code>Basic</code> (rẻ hơn khi nạp, truy vấn hạn chế).</li>
<li><code>--export-to-resource-specific</code> chọn giữa bảng <em>riêng theo loại</em> (như <code>AppServiceHTTPLogs</code>, cột cố định) và bảng chung <code>AzureDiagnostics</code> (cột động). Bài dùng loại riêng: dễ hỏi hơn, ít cột lạ.</li>
<li>Lệnh <code>az monitor log-analytics query</code> nằm ở một <em>extension</em> riêng — lần đầu chạy CLI sẽ báo "The command requires the extension log-analytics" và hỏi cài. Bài này chạy truy vấn trong portal cho đỡ vướng.</li>
</ul>

<h3>Workspace: kho log của bạn, và bốn núm vặn</h3>
<p>Tạo workspace rất nhanh (một lệnh ở lab). Điều đáng học là bốn thứ bạn cấu hình lên nó:</p>
<table>
<thead><tr><th>Núm vặn</th><th>Ý nghĩa</th><th>Rủi ro nếu bỏ qua</th></tr></thead>
<tbody>
<tr><td><strong>Retention</strong> (thời gian giữ)</td><td>Mặc định 30 ngày cho cả workspace; đặt khác theo từng bảng; thêm "total retention" cho lưu dài hạn rẻ hơn.</td><td>Giữ quá ít: sự cố tuần trước không còn bằng chứng. Giữ quá nhiều bảng không cần: tốn tiền lưu.</td></tr>
<tr><td><strong>Daily cap</strong> (trần nạp mỗi ngày)</td><td>Chạm trần thì workspace <em>ngừng nhận</em> dữ liệu tính phí cho đến khi trần được đặt lại. Một số loại dữ liệu có thể không bị chặn — kiểm trang tài liệu.</td><td>Hai chiều: không đặt thì một vòng lặp log điên làm hoá đơn tăng vọt; đặt thấp thì <em>mất đúng log của ngày xảy ra sự cố</em>. Đặt có suy nghĩ, kèm cảnh báo trước khi chạm trần.</td></tr>
<tr><td><strong>Gói bảng</strong> (Analytics / Basic)</td><td>Bảng nhiều và ít đọc (log debug, log truy cập khối lượng lớn) có thể đặt gói Basic để nạp rẻ hơn.</td><td>Basic hạn chế truy vấn/cảnh báo — đừng đặt cho bảng bạn cần cảnh báo.</td></tr>
<tr><td><strong>Quyền</strong></td><td>Azure RBAC như mọi tài nguyên (bài 2.2): role <code>Log Analytics Reader</code> (đọc/truy vấn), <code>Log Analytics Contributor</code> (đọc + đổi cấu hình), <code>Monitoring Reader</code>/<code>Monitoring Contributor</code> cho phía Monitor nói chung. Có hai chế độ: cấp quyền trên <em>workspace</em> hoặc theo <em>tài nguyên nguồn</em> (ai có quyền trên web app thì đọc được log của chính web app đó).</td><td>Log chứa email, IP, đôi khi cả thứ không nên ghi. Cấp <em>group</em>, tối thiểu; cẩn thận role ghi/xoá (xem "góc kẻ xấu").</td></tr>
</tbody>
</table>
<div class="note-ct"><p>Một workspace hay nhiều? Mặc định hợp lý là <strong>một workspace cho mỗi môi trường</strong> (dev, prod) của một dự án nhỏ — dễ truy vấn xuyên tài nguyên. Chia nhiều hơn khi có lý do cụ thể: khác yêu cầu lưu trữ/pháp lý theo vùng, khác người được xem, hoặc cần tách hoá đơn. Với khách hàng lớn, quyết định này thường đã có sẵn trong "landing zone" của họ — việc của intern là biết <em>mình đang nhìn vào workspace nào</em>.</p></div>

<h3>Diagnostic settings: đường ống bị quên</h3>
<p>Đây là bẫy lớn nhất của bài. Bạn tạo workspace, mở <em>Logs</em>, gõ <code>AppServiceHTTPLogs | take 10</code> và nhận "không có dữ liệu" — dù web app đang chạy tốt. Lý do: web app <strong>chưa được chỉ đường</strong> tới workspace. Mỗi tài nguyên có một danh sách "category" log nó có thể phát (với web app: <code>AppServiceHTTPLogs</code> cho từng HTTP request, <code>AppServiceConsoleLogs</code> cho stdout/stderr của container…); diagnostic setting nói "category nào đi đâu".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Workspace trống vì chưa có diagnostic setting (hoặc có nhưng chọn thiếu category).</strong> Không có lỗi nào báo ra: tài nguyên vẫn chạy, workspace vẫn "healthy", chỉ là không có gì tới. Hai thói quen: (1) sau khi tạo tài nguyên, kiểm <em>Monitoring → Diagnostic settings</em> của nó; (2) ở công ty, đừng nhớ bằng đầu — dùng Azure Policy (bài 1.5) để tự gắn diagnostic settings cho mọi tài nguyên mới, và đặt trong mã hạ tầng (đoạn Terraform bên dưới). Sau khi bật, chờ vài phút: log không về tức thì.</p></div>
<p>Cùng một setting cũng gửi được <strong>metric</strong> (<code>AllMetrics</code>) vào workspace — nhưng chỉ cần khi bạn muốn truy vấn metric bằng KQL cùng log; xem biểu đồ metric thì không cần diagnostic setting.</p>

<h3>Chạy thử (1): <code>summarize</code> thật ra làm gì — tự làm bằng tay</h3>
<p>Trước khi gõ KQL, hiểu động từ quan trọng nhất của nó. <code>summarize … by bin(TimeGenerated, 10m)</code> làm bốn việc: <em>làm tròn</em> mỗi mốc thời gian xuống đầu ô 10 phút, <em>nhóm</em> các dòng cùng ô, <em>tính</em> số đếm/trung bình/phân vị cho mỗi nhóm, rồi trả một dòng mỗi nhóm. Đoạn Node dưới (Node 22+, gõ lại được, không cần gói) làm đúng bốn việc đó trên 90 request giả lập tới <code>POST /api/bookings</code>, trong đó 09:20–09:35 có 60% request hỏng:</p>
<pre><code class="language-javascript">// Gõ lại được: KQL "summarize ... by bin(TimeGenerated, 10m)" làm gì dưới nắp? Nhóm theo ô 10 phút, đếm, đếm lỗi 5xx, tính p95.
// Chạy: node 02-summarize-tay.mjs   (Node 22+, không cần gói nào)
let seed = 42;                                                 // bộ sinh số giả ngẫu nhiên đơn giản, cho cùng kết quả mỗi lần
const rnd = () =&gt; (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const T0 = Date.parse('2026-12-09T09:00:00Z');
const rows = [];
for (let i = 0; i &lt; 90; i++) {                                 // 90 yêu cầu POST /api/bookings trải đều 60 phút
  const t = T0 + i * 40000;
  const hong = t &gt;= T0 + 20 * 60000 &amp;&amp; t &lt; T0 + 35 * 60000 &amp;&amp; rnd() &lt; 0.6;   // 09:20–09:35: 60% yêu cầu hỏng
  rows.push({ t, status: hong ? 503 : 201, ms: hong ? 5000 + Math.floor(rnd() * 800) : 40 + Math.floor(rnd() * 100) });
}
const nhom = new Map();                                        // bin(): làm tròn thời gian XUỐNG đầu ô 10 phút
for (const r of rows) {
  const o = Math.floor(r.t / 600000) * 600000;
  nhom.set(o, [...(nhom.get(o) ?? []), r]);
}
const p95 = (xs) =&gt; [...xs].sort((a, b) =&gt; a - b)[Math.ceil(0.95 * xs.length) - 1];   // percentile(ms, 95), kiểu "hạng gần nhất"
console.log('ô 10 phút (UTC)           tổng  lỗi5xx  p95_ms');
for (const [o, rs] of [...nhom].sort((a, b) =&gt; a[0] - b[0])) {
  const loi = rs.filter((r) =&gt; r.status &gt;= 500).length;
  console.log(&#96;&#36;{new Date(o).toISOString()}  &#36;{String(rs.length).padStart(4)}  &#36;{String(loi).padStart(6)}  &#36;{String(p95(rs.map((r) =&gt; r.ms))).padStart(6)}&#96;);
}</code></pre>
<div class="out">ô 10 phút (UTC)           tổng  lỗi5xx  p95_ms
2026-12-09T09:00:00.000Z    15       0     139
2026-12-09T09:10:00.000Z    15       0     135
2026-12-09T09:20:00.000Z    15       7    5706
2026-12-09T09:30:00.000Z    15       5    5783
2026-12-09T09:40:00.000Z    15       0     138
2026-12-09T09:50:00.000Z    15       0     131</div>
<p>Số ở đây ra từ chương trình chạy thật trên máy soạn (macOS arm64, Node 26.8.1 — máy bạn cho cùng kết quả vì bộ sinh số có hạt giống cố định). Nhìn bảng: hai ô 09:20 và 09:30 có lỗi 5xx, và <strong>p95 nhảy từ khoảng 135 ms lên hơn 5000 ms</strong> — request hỏng không trả lỗi nhanh, nó <em>chờ rất lâu rồi mới hỏng</em> (kiểu hết giờ chờ CSDL). Đây chính xác là câu chuyện mà khách hàng đang hỏi.</p>

<h3>KQL đầu tiên</h3>
<p>Một truy vấn KQL là: <strong>tên bảng</strong>, rồi các toán tử nối bằng <code>|</code>. Dữ liệu chảy từ trái sang phải, mỗi toán tử nhận bảng của bước trước và trả bảng mới. Mọi bảng đều có cột <code>TimeGenerated</code> (mốc giờ UTC bản ghi được tạo). Sáu toán tử bạn dùng 90% thời gian:</p>
<table>
<thead><tr><th>KQL</th><th>Làm gì</th><th>Gần nhất trong Logs Insights</th></tr></thead>
<tbody>
<tr><td><code>where</code></td><td>giữ các dòng thoả điều kiện</td><td><code>filter</code></td></tr>
<tr><td><code>project</code></td><td>chọn/đặt tên cột</td><td><code>fields</code></td></tr>
<tr><td><code>extend</code></td><td>thêm cột tính ra</td><td><code>fields … as</code></td></tr>
<tr><td><code>summarize … by …</code></td><td>nhóm và tính (count, avg, percentile…)</td><td><code>stats … by …</code></td></tr>
<tr><td><code>sort by</code> / <code>top</code></td><td>sắp xếp / lấy N dòng đứng đầu</td><td><code>sort</code> / <code>limit</code></td></tr>
<tr><td><code>take</code> (=<code>limit</code>)</td><td>lấy N dòng <em>bất kỳ</em> (để xem thử)</td><td><code>limit</code></td></tr>
</tbody>
</table>
<p>Bảng dưới là web app của bài giả lập (bảng <code>AppServiceHTTPLogs</code>: mỗi dòng một HTTP request, các cột <code>CsMethod</code>, <code>CsUriStem</code> — đường dẫn, <code>ScStatus</code> — mã trạng thái, <code>TimeTaken</code> — mili-giây). Cột thật trong workspace của bạn kiểm bằng <code>AppServiceHTTPLogs | getschema</code>.</p>
<div class="callout warn"><p><strong>Mô phỏng — đọc kỹ.</strong> Các kết quả KQL dưới đây do <em>một bộ mô phỏng Node nhỏ tự viết</em> (<code>03-kql-mo-phong.mjs</code>) chạy trên <strong>dữ liệu giả lập</strong>, <em>không phải</em> Log Analytics hay Kusto thật. Nó giữ đúng quy tắc của tài liệu KQL cho đúng những toán tử bài dùng (<code>where, project, extend, summarize, sort, top, take, count, bin, ago, has, contains, =~</code>) và <strong>bỏ qua</strong> mọi thứ khác: join, let, parse_json, kiểu dữ liệu động, giới hạn kết quả, tối ưu, thứ tự dòng của <code>take</code>. Kết quả thật trong workspace của bạn sẽ là số khác — nhưng <em>hình dạng</em> câu trả lời giống hệt.</p></div>

<p><strong>Câu 1 — xem thử vài dòng.</strong> Luôn bắt đầu bằng thế này để biết bảng có gì:</p>
<pre><code class="language-text">AppServiceHTTPLogs
| project TimeGenerated, CsMethod, CsUriStem, ScStatus, TimeTaken
| take 4</code></pre>
<div class="out">TimeGenerated             CsMethod  CsUriStem      ScStatus  TimeTaken
2026-12-09T08:00:00.000Z  GET       /health             200          3
2026-12-09T08:00:00.000Z  POST      /api/bookings       201        134
2026-12-09T08:00:07.391Z  GET       /api/rooms          200         94
2026-12-09T08:00:16.978Z  POST      /api/bookings       201        110
(4 dòng)</div>
<p><code>take</code> trả dòng <em>bất kỳ</em> — trên Azure thật không đảm bảo thứ tự. Đừng dùng <code>take</code> để "lấy dòng mới nhất" (xem bẫy dưới).</p>

<p><strong>Câu 2 — đếm lỗi trong hai giờ qua.</strong> <code>ago(2h)</code> là "hai giờ trước tính từ bây giờ":</p>
<pre><code class="language-text">AppServiceHTTPLogs
| where TimeGenerated &gt; ago(2h)
| where ScStatus &gt;= 500
| count</code></pre>
<div class="out">Count
    8
(1 dòng)</div>

<p><strong>Câu 3 — route nào hỏng nhiều nhất, chậm thế nào?</strong> Đây là câu trả lời cho khách hàng. Ba phép tính trong một <code>summarize</code>, rồi một cột tính thêm bằng <code>extend</code>:</p>
<pre><code class="language-text">AppServiceHTTPLogs
| where CsUriStem != "/health"
| summarize yeuCau=count(), loi5xx=countif(ScStatus &gt;= 500), p95=percentile(TimeTaken, 95) by CsMethod, CsUriStem
| extend tiLeLoi = round(100.0 * loi5xx / yeuCau, 1)
| sort by loi5xx desc</code></pre>
<div class="out">CsMethod  CsUriStem      yeuCau  loi5xx  p95   tiLeLoi
POST      /api/bookings     106       8  5524      7.5
GET       /api/rooms        444       0    95        0
GET       /api/devices       48       0    96        0
GET       /api/bookings     179       0   125        0
GET       /favicon.ico       24       0     3        0
(5 dòng)</div>
<p>Một câu hỏi, một bảng, và "thủ phạm" lộ ra: <code>POST /api/bookings</code> có 8 lỗi 5xx và p95 hơn 5 giây, trong khi mọi route khác không lỗi. (<code>percentile</code> ở đây theo kiểu "hạng gần nhất"; trên dữ liệu rất lớn Azure có thể tính xấp xỉ.)</p>

<p><strong>Câu 4 — lỗi bắt đầu và kết thúc lúc nào?</strong> Gom theo ô 10 phút, giữ ô có lỗi, xếp theo thời gian:</p>
<pre><code class="language-text">AppServiceHTTPLogs
| where CsUriStem == "/api/bookings" and CsMethod == "POST"
| summarize tong=count(), loi=countif(ScStatus &gt;= 500) by bin(TimeGenerated, 10m)
| where loi &gt; 0
| sort by TimeGenerated asc</code></pre>
<div class="out">TimeGenerated             tong  loi
2026-12-09T09:20:00.000Z     9    7
2026-12-09T09:30:00.000Z    10    1
(2 dòng)</div>
<p>Hai ô liền nhau — 09:20 và 09:30 — khớp đúng khung giờ khách báo. Thêm <code>| render timechart</code> vào cuối thì portal vẽ thành biểu đồ đường (phần vẽ chỉ có trên Azure, mô phỏng không có).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xem thử</span><span class="lz-d"><code>take</code> + <code>project</code>: bảng có cột gì, dữ liệu trông ra sao.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu hẹp</span><span class="lz-d"><code>where</code> theo thời gian trước, rồi theo điều kiện khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gom và tính</span><span class="lz-d"><code>summarize</code> theo route hoặc theo <code>bin()</code> thời gian.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kể chuyện</span><span class="lz-d"><code>sort</code>, <code>top</code>, <code>render</code> — biến bảng thành câu trả lời.</span></div>
</div>

<h3>Hai cái bẫy KQL làm sai kết quả mà không báo lỗi</h3>
<p><strong>Bẫy 1: <code>==</code> phân biệt hoa thường; <code>has</code> khớp trọn một "từ".</strong> Chạy thử:</p>
<pre><code class="language-text">AppServiceHTTPLogs | where CsMethod == "post" | count     // chữ thường
AppServiceHTTPLogs | where CsMethod =~ "post" | count     // =~ : không phân biệt hoa thường</code></pre>
<div class="out">Count
    0
Count
  106</div>
<p>Cùng ý định, ra 0 và 106. Và với chuỗi đường dẫn <code>/api/bookings</code>:</p>
<pre><code class="language-text">AppServiceHTTPLogs | where CsUriStem has "book" | count        // has: phải trùng TRỌN một từ
AppServiceHTTPLogs | where CsUriStem contains "book" | count   // contains: chuỗi con</code></pre>
<div class="out">Count
    0
Count
  285</div>
<p><code>has</code> cắt chuỗi thành các "từ" (ở ký tự không phải chữ/số, ví dụ dấu <code>/</code>) rồi so cả từ — <code>bookings</code> là một từ, <code>book</code> thì không, nên ra 0. <code>contains</code> tìm chuỗi con nên ra mọi dòng chứa "book". Tài liệu KQL nói <code>has</code> nhanh hơn <code>contains</code> trên dữ liệu lớn vì dùng chỉ mục từ — hãy dùng <code>has "bookings"</code> khi bạn biết nguyên từ, <code>contains</code> khi cần tìm chuỗi con. Lỗi thường gặp: dùng <code>has</code> cho một mảnh từ rồi kết luận "không có log".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>sort by x</code> không ghi <code>asc</code>/<code>desc</code> là GIẢM DẦN; còn <code>take</code> không phải "dòng mới nhất".</strong> Trong KQL, <code>sort by TimeTaken | take 3</code> trả ba dòng <em>chậm nhất</em>, còn muốn ba dòng nhanh nhất phải viết <code>sort by TimeTaken asc</code>. Ai quen SQL (<code>ORDER BY</code> mặc định tăng dần) hay đảo ngược ý. Quy tắc cho cả đội: <strong>luôn ghi rõ <code>asc</code> hoặc <code>desc</code></strong>. Muốn "N dòng lớn nhất" dùng <code>top N by cột</code>; muốn "mới nhất" dùng <code>sort by TimeGenerated desc | take N</code> — đừng bao giờ <code>take</code> một mình rồi tin đó là mới nhất.</p></div>
<div class="out">TimeGenerated             CsUriStem      ScStatus  TimeTaken
2026-12-09T09:22:05.560Z  /api/bookings       500       5796
2026-12-09T09:29:49.870Z  /api/bookings       500       5778
2026-12-09T09:27:46.274Z  /api/bookings       500       5664
(3 dòng)
TimeGenerated             CsUriStem  ScStatus  TimeTaken
2026-12-09T08:00:30.000Z  /health         200          1
2026-12-09T08:02:00.000Z  /health         200          1
2026-12-09T08:04:00.000Z  /health         200          1</div>
<p>Hai khối trên: <code>sort by TimeTaken | take 3</code> ra ba dòng lỗi 5xx chậm nhất (5796, 5778, 5664 ms); thêm <code>asc</code> thì ra ba dòng <code>/health</code> 1 ms.</p>

<h3>Cùng truy vấn, dịch từ Logs Insights</h3>
<p>Bạn đã viết Logs Insights; bảng dịch giúp chuyển thói quen sang KQL (xem thêm tài liệu "SQL to KQL" và "Splunk to KQL" của Microsoft nếu đã quen các ngôn ngữ đó):</p>
<table>
<thead><tr><th>Việc</th><th>Logs Insights (AWS)</th><th>KQL (Azure)</th></tr></thead>
<tbody>
<tr><td>Lọc lỗi</td><td><code>filter status &gt;= 500</code></td><td><code>where ScStatus &gt;= 500</code></td></tr>
<tr><td>Đếm theo route</td><td><code>stats count(*) by route</code></td><td><code>summarize count() by CsUriStem</code></td></tr>
<tr><td>Phân vị 99</td><td><code>pct(ms, 99)</code></td><td><code>percentile(TimeTaken, 99)</code></td></tr>
<tr><td>Theo từng 5 phút</td><td><code>stats count(*) by bin(5m)</code></td><td><code>summarize count() by bin(TimeGenerated, 5m)</code></td></tr>
<tr><td>Chọn cột</td><td><code>fields @timestamp, route</code></td><td><code>project TimeGenerated, CsUriStem</code></td></tr>
<tr><td>Một request theo id</td><td><code>filter requestId = "…"</code></td><td><code>where requestId == "…"</code> (sau <code>parse_json</code> — xem dưới)</td></tr>
<tr><td>Sắp xếp</td><td><code>sort @timestamp desc</code></td><td><code>sort by TimeGenerated desc</code> — nhớ ghi <code>desc</code></td></tr>
</tbody>
</table>

<h3>Log JSON của chính LabFlow: <code>parse_json</code></h3>
<p>Bảng <code>AppServiceHTTPLogs</code> chỉ biết HTTP. Những gì ứng dụng Node của bạn <code>console.log</code> ra (dòng JSON có <code>requestId</code>, <code>level</code>… như bài CloudWatch dạy) vào bảng <code>AppServiceConsoleLogs</code>, thường ở cột <code>ResultDescription</code> dưới dạng chữ. Muốn lọc theo trường, phải <code>parse_json</code> (biến chuỗi JSON thành đối tượng) rồi lấy trường bằng dấu chấm:</p>
<pre><code class="language-text">AppServiceConsoleLogs
| where TimeGenerated &gt; ago(1h)
| extend j = parse_json(ResultDescription)
| where tostring(j.level) == "error"
| project TimeGenerated, requestId = tostring(j.requestId), msg = tostring(j.msg)
| sort by TimeGenerated desc
| take 20</code></pre>
<p>(đoạn này không chạy trong bài — cần workspace thật có dữ liệu; bộ mô phỏng không có <code>parse_json</code>. Tên cột kiểm bằng <code>AppServiceConsoleLogs | getschema</code> trước khi tin. Với dòng không phải JSON hợp lệ, <code>parse_json</code> không báo lỗi mà trả giá trị rỗng — thêm một lý do để log JSON ở mọi nơi.)</p>

<h3>Chi phí nạp log: hoá đơn nằm ở "nạp", không phải "lưu"</h3>
<p>Cũng như CloudWatch, Log Analytics tính tiền chủ yếu theo <strong>dung lượng dữ liệu nạp vào workspace</strong> (tính theo GB), cộng phần giữ lại vượt mức miễn phí của gói. Giá mỗi GB, phần miễn phí và các "mức cam kết" (commitment tier — trả trước theo dung lượng ngày để được giá thấp hơn) <strong>đổi theo thời gian và khu vực</strong>, nên bài không chép con số — bạn đọc <a href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">trang dịch vụ miễn phí</a> và trang giá Azure Monitor tại thời điểm bạn học. Điều bài dạy là <em>cách ước lượng và cách đo</em>.</p>
<p><strong>Ước lượng trước khi bật.</strong> GB/tháng = số dòng mỗi giây × 86.400 × 30 × byte mỗi dòng ÷ 10<sup>9</sup>. Đoạn dưới đo kích thước trung bình một dòng từ dữ liệu giả lập rồi tính cho ba mức tải và hai mức log (info — một dòng mỗi request; debug — giả định mười hai dòng mỗi request):</p>
<pre><code class="language-javascript">// Ước lượng (back-of-the-envelope) khối lượng log nạp mỗi tháng. KHÔNG có giá tiền nào trong tệp này:
// giá/GB và phần miễn phí đổi theo thời gian và khu vực — bạn tự đọc trang giá rồi nhân (xem biến GIA_USD_GB bên dưới).
import { sinhDuLieu } from './du-lieu.mjs';
const rows = sinhDuLieu();
const bytes = (r) =&gt; Buffer.byteLength(JSON.stringify(r)) + 1;
const tong = rows.reduce((s, r) =&gt; s + bytes(r), 0);
const bytesMoiDong = tong / rows.length;
const health = rows.filter((r) =&gt; r.CsUriStem === '/health');
const tyLeHealth = health.length / rows.length;
console.log(&#96;dữ liệu mô phỏng: &#36;{rows.length} dòng, trung bình &#36;{bytesMoiDong.toFixed(1)} byte/dòng (JSON, đo trên máy soạn — dòng thật trong Log Analytics có thêm cột hệ thống nên tốn hơn)&#96;);
console.log(&#96;dòng /health chiếm &#36;{(tyLeHealth * 100).toFixed(1)}% số dòng của MẪU NÀY (mẫu có thăm dò mỗi 30 giây; hệ thật tỉ lệ khác)&#96;);
const NGAY = 30;
const gb = (dongMoiGiay, byteMoiDong) =&gt; (dongMoiGiay * 86400 * NGAY * byteMoiDong) / 1e9;
console.log('&#92;nGB nạp mỗi tháng = dòng/giây × 86400 × 30 × byte/dòng ÷ 10^9');
console.log('dòng/giây   mức info (1 dòng/yêu cầu)   mức debug (12 dòng/yêu cầu — GIẢ ĐỊNH)');
for (const rps of [0.5, 5, 50]) console.log(&#96;&#36;{String(rps).padStart(9)}   &#36;{gb(rps, bytesMoiDong).toFixed(2).padStart(10)} GB             &#36;{gb(rps * 12, bytesMoiDong).toFixed(2).padStart(10)} GB&#96;);
console.log(&#96;&#92;nBỏ dòng /health khỏi nguồn (ở mẫu này): còn &#36;{((1 - tyLeHealth) * 100).toFixed(1)}% khối lượng&#96;);
const gia = Number(process.env.GIA_USD_GB);
if (!gia) console.log('&#92;nTiền = (GB nạp − phần miễn phí) × giá mỗi GB. Chưa đặt GIA_USD_GB: đọc trang giá Azure Monitor rồi chạy lại: GIA_USD_GB=&lt;số&gt; node 04-chi-phi.mjs');
else console.log(&#96;&#92;nVới GIA_USD_GB=&#36;{gia} (số bạn tự nhập): 5 dòng/giây mức info ≈ &#36;{(gb(5, bytesMoiDong) * gia).toFixed(2)} USD/tháng (chưa trừ phần miễn phí)&#96;);</code></pre>
<div class="out">dữ liệu mô phỏng: 1041 dòng, trung bình 163.2 byte/dòng (JSON, đo trên máy soạn — dòng thật trong Log Analytics có thêm cột hệ thống nên tốn hơn)
dòng /health chiếm 23.1% số dòng của MẪU NÀY (mẫu có thăm dò mỗi 30 giây; hệ thật tỉ lệ khác)

GB nạp mỗi tháng = dòng/giây × 86400 × 30 × byte/dòng ÷ 10^9
dòng/giây   mức info (1 dòng/yêu cầu)   mức debug (12 dòng/yêu cầu — GIẢ ĐỊNH)
      0.5         0.21 GB                   2.54 GB
        5         2.12 GB                  25.39 GB
       50        21.16 GB                 253.87 GB

Bỏ dòng /health khỏi nguồn (ở mẫu này): còn 76.9% khối lượng

Tiền = (GB nạp − phần miễn phí) × giá mỗi GB. Chưa đặt GIA_USD_GB: đọc trang giá Azure Monitor rồi chạy lại: GIA_USD_GB=&lt;số&gt; node 04-chi-phi.mjs</div>
<p>Số đo trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy — máy bạn cho cùng kết quả vì dữ liệu cố định). Hai bài học: (1) <strong>bật mức debug ở production nhân khối lượng lên cả chục lần</strong> — đó là cách phổ biến nhất để một hoá đơn log "tự nhiên" phình ra; (2) dòng kiểm sức khoẻ <code>/health</code> tưởng vô hại nhưng trong mẫu này chiếm gần một phần tư số dòng. Dòng log thật tốn hơn dòng JSON mô phỏng vì có cột hệ thống; <em>số thật</em> lấy từ chính workspace:</p>
<pre><code class="language-text">// GB nạp theo loại dữ liệu trong 30 ngày (cột Quantity của bảng Usage tính bằng MB)
Usage
| where TimeGenerated &gt; ago(30d) and IsBillable == true
| summarize GB = sum(Quantity) / 1000 by DataType
| sort by GB desc

// Trong MỘT bảng: đường dẫn nào "đắt" nhất? (_BilledSize là số byte tính phí của từng dòng)
AppServiceHTTPLogs
| where TimeGenerated &gt; ago(7d)
| summarize MB = sum(_BilledSize) / 1000000 by CsUriStem
| sort by MB desc</code></pre>
<p>(không chạy trong bài — cần workspace thật; cột <code>Quantity</code> của <code>Usage</code> và cột hệ thống <code>_BilledSize</code> theo tài liệu Azure Monitor, kiểm bằng <code>getschema</code>.) Truy vấn thứ hai là cách nhanh nhất tìm ra "một route health-check đang chiếm bao nhiêu phần hoá đơn".</p>
<p><strong>Núm vặn giảm hoá đơn</strong>, theo thứ tự nên thử:</p>
<ul>
<li><strong>Đừng bật category không đọc.</strong> Diagnostic setting cho chọn từng category; chỉ bật những loại bạn thật sự truy vấn hoặc cảnh báo.</li>
<li><strong>Log ít đi ngay tại nguồn:</strong> bỏ dòng <code>/health</code>, tắt mức debug ở production, lấy mẫu dòng thành công khi tải rất lớn (cùng ý như bài CloudWatch).</li>
<li><strong>Đặt gói Basic</strong> cho bảng khối lượng lớn ít đọc; <strong>giảm retention</strong> của bảng ít giá trị, dùng total retention cho thứ cần giữ lâu (lab bên dưới có lệnh <code>table update</code>).</li>
<li><strong>Trần nạp (daily cap)</strong> làm lưới an toàn — nhưng nhớ nó cắt <em>mọi</em> thứ khi chạm, kể cả log của sự cố.</li>
<li><strong>Đặt cảnh báo chi phí</strong> ở mức subscription/ngân sách như bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> — và nhớ ngày đầu sau khi bật diagnostic settings là ngày nên nhìn <code>Usage</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt trần nạp quá thấp để "yên tâm tiền", rồi mất log đúng ngày có sự cố.</strong> Sự cố thường làm ứng dụng <em>log nhiều hơn</em> (lặp lỗi, thử lại), nên trần thấp chạm đúng lúc cần log nhất và workspace ngừng nhận dữ liệu. Cách tránh: trần đặt cao hơn mức bình thường có chủ đích, cộng cảnh báo khi dùng ~80% trần, và coi việc chạm trần là một sự cố cần xử lý, không phải một con số để mặc kệ. (Tình huống giả định: một vòng lặp thử lại lỗi tạo hàng triệu dòng trong vài giờ — hoá đơn tăng nhanh nhưng không có ngày "chạm trần" nào báo cho ai biết nếu không đặt cảnh báo.)</p></div>

<h3>Góc kẻ xấu: kẻ tấn công muốn <em>mù hoá</em> bạn trước</h3>
<p>Nhật ký là thứ phòng thủ dựa vào để phát hiện và điều tra. Vì vậy kẻ tấn công đã có quyền trong tài khoản cloud thường thử <strong>tắt hoặc xoá bằng chứng</strong> — MITRE ATT&amp;CK đặt tên kỹ thuật này là <em>Impair Defenses: Disable or Modify Cloud Logs</em> (T1562.008). Trên Azure, những nước đi đó cụ thể là: xoá hoặc sửa diagnostic setting, rút ngắn retention, xoá dữ liệu bảng, hoặc hạ trần nạp xuống rất thấp. Chính vì thế <em>quyền ghi lên cấu hình giám sát</em> nhạy cảm không kém quyền đọc dữ liệu.</p>
<p><strong>Cách phòng:</strong> cấp <code>Monitoring Contributor</code>/<code>Log Analytics Contributor</code> chỉ cho nhóm vận hành, không cấp rộng cho "Contributor mọi thứ"; dùng Azure Policy để bắt buộc diagnostic settings tồn tại và <em>cảnh báo khi nó bị xoá</em> (xoá một diagnostic setting cũng là một sự kiện trong Activity log — bài 7.3 sẽ dựng cảnh báo trên đúng loại sự kiện này); gửi một bản log quan trọng sang nơi khác (storage account chỉ-ghi-thêm, hoặc workspace ở subscription do đội bảo mật giữ); khoá resource group/workspace quan trọng bằng resource lock (bài 1.5). Bài học song song ở phía Windows có trong <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-4-3-xoa-log-chinh-sach">Log từ A đến Z 4.3 — dấu hiệu can thiệp: xoá log, đổi chính sách audit</a>: nguyên tắc y hệt, chỉ khác sự kiện.</p>
<p>Với sự cố danh tính thật ở chính Microsoft — Storm-0558 (MSRC 07/2023) và Midnight Blizzard (MSRC 01/2024) — hãy đọc nguyên văn hai bài blog của MSRC (link ở cuối bài) để thấy một tổ chức lớn tự mô tả sự cố và cách khắc phục của mình; bài này không chép lại chi tiết để khỏi diễn giải sai.</p>
<p>Ngoài ra là chuyện <em>log làm lộ dữ liệu</em>: mật khẩu/token lọt vào dòng log rồi ai có quyền đọc workspace đọc được hết — đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-1-logs">Cloud AWS 10.1</a>, đúng nguyên xi trên Azure. Quyền <code>Log Analytics Reader</code> cũng là quyền đọc dữ liệu nhạy cảm.</p>

<h3>Cùng ý tưởng, viết thành mã hạ tầng (Terraform azurerm)</h3>
<p>Workspace + diagnostic settings là đúng loại thứ nên nằm trong mã, để môi trường mới tự có log. Đoạn dưới dựng resource group có tag, workspace (30 ngày, trần 1 GB/ngày), diagnostic setting cho web app, và một cái cho Activity log của cả subscription. Chi tiết Terraform học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">bài 10.2</a>; bài này chỉ cần thấy hình dạng.</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.14"
    }
  }
}

provider "azurerm" {
  features {}
}

variable "web_app_id" {
  type        = string
  description = "Resource ID of the LabFlow web app (azurerm_linux_web_app.labflow.id)"
}

data "azurerm_subscription" "current" {}

resource "azurerm_resource_group" "mon" {
  name     = "rg-labflow-mon"
  location = "southeastasia"
  tags = {
    owner = "cuong"
    env   = "lab"
    cost  = "hoc"
  }
}

resource "azurerm_log_analytics_workspace" "labflow" {
  name                = "law-labflow-dev"
  location            = azurerm_resource_group.mon.location
  resource_group_name = azurerm_resource_group.mon.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
  daily_quota_gb      = 1
  tags                = azurerm_resource_group.mon.tags
}

# Resource logs of the web app -&gt; workspace (resource-specific tables such as AppServiceHTTPLogs)
resource "azurerm_monitor_diagnostic_setting" "web" {
  name                           = "to-law"
  target_resource_id             = var.web_app_id
  log_analytics_workspace_id     = azurerm_log_analytics_workspace.labflow.id
  log_analytics_destination_type = "Dedicated"

  enabled_log {
    category = "AppServiceHTTPLogs"
  }

  enabled_log {
    category = "AppServiceConsoleLogs"
  }

  metric {
    category = "AllMetrics"
  }
}

# Activity log of the whole subscription -&gt; workspace (who created/deleted what)
resource "azurerm_monitor_diagnostic_setting" "activity" {
  name                       = "activity-to-law"
  target_resource_id         = data.azurerm_subscription.current.id
  log_analytics_workspace_id = azurerm_log_analytics_workspace.labflow.id

  enabled_log {
    category = "Administrative"
  }
}</code></pre>
<p>Kiểm định dạng bằng <code>terraform fmt</code> (chạy thật; Terraform trên máy soạn là 1.5.7):</p>
<div class="out">Terraform v1.5.7
terraform fmt -check -diff main.tf → mã thoát 0 (đúng chuẩn, không có gì cần sửa)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, và <code>terraform init</code> cần tải provider azurerm từ mạng) — trên máy bạn, cần thấy:</strong> <code>terraform init</code> rồi <code>terraform validate</code> báo cấu hình hợp lệ; đặt <code>export ARM_SUBSCRIPTION_ID=$(az account show --query id -o tsv)</code> (azurerm 4.x bắt buộc biết subscription, thiếu là <code>plan</code> báo lỗi), rồi <code>terraform plan -var web_app_id=…</code> liệt kê 4 tài nguyên sẽ tạo (resource group, workspace, hai diagnostic setting). Tên khối <code>enabled_log</code>/<code>metric</code> và <code>log_analytics_destination_type</code> theo tài liệu provider azurerm — kiểm trang provider ứng với phiên bản bạn ghim (<code>~&gt; 4.14</code>). Đạt khi: plan không báo lỗi thuộc tính.</p></div>

<h3>Lab trên tài khoản của bạn (chuỗi lệnh có dọn)</h3>
<p>Cần: tài khoản Azure, <code>az login</code>, ngân sách và cảnh báo đã đặt ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>. Lab tạo <strong>resource group riêng</strong>, một workspace, một web app Node nhỏ (plan Linux B1 — <em>có tính tiền khi chạy</em>, ngắn thôi), bật diagnostic setting, tạo vài request, rồi bạn truy vấn. Đặt biến <code>SUFFIX</code> (chuỗi chữ thường ngắn của bạn) và <code>RUNTIME</code> (lấy từ <code>az webapp list-runtimes --os linux</code>, dạng <code>NODE:&lt;phiên bản&gt;</code>) như ở bài 4.3.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 7.1 (VI) — workspace Log Analytics + web app + diagnostic setting + vài request. TỐN TIỀN THẬT khi plan chạy — dọn bằng lab-3-don.sh.
# Cần: đã az login; đã đặt ngân sách + cảnh báo ở bài 0.1/1.4; chạy ở thư mục bất kỳ (không cần mã ứng dụng).
set -euo pipefail

RG="rg-labflow-mon"
LOC="&#36;{LOC:-southeastasia}"                       # vùng bạn được dùng
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là chuỗi chữ thường ngắn của bạn, ví dụ SUFFIX=cuong01}"
RUNTIME="&#36;{RUNTIME:?đặt RUNTIME theo kết quả az webapp list-runtimes --os linux, dạng NODE:&lt;phiên bản&gt;}"
WS="law-labflow-&#36;{SUFFIX}"
PLAN="plan-labflow-mon"
APP="labflow-mon-&#36;{SUFFIX}"                       # tên web app phải DUY NHẤT toàn cầu

# 1) Resource group riêng, có tag chủ sở hữu/môi trường/chi phí
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# 2) Workspace: giữ 30 ngày, trần nạp 1 GB/ngày (--quota; mặc định -1 = không giới hạn)
az monitor log-analytics workspace create --resource-group "$RG" --workspace-name "$WS" --location "$LOC" --retention-time 30 --quota 1
WS_ID="$(az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --query id --output tsv)"

# 3) Một web app Node để có thứ phát ra log (plan B1 Linux, đủ rẻ cho lab ngắn)
az appservice plan create --resource-group "$RG" --name "$PLAN" --sku B1 --is-linux
az webapp create --resource-group "$RG" --plan "$PLAN" --name "$APP" --runtime "$RUNTIME"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"

# 4) Diagnostic setting: log của web app -&gt; workspace (không có bước này thì workspace trống)
az monitor diagnostic-settings create --name to-law --resource "$APP_ID" --workspace "$WS_ID" &#92;
  --export-to-resource-specific true &#92;
  --logs '[{"category":"AppServiceHTTPLogs","enabled":true},{"category":"AppServiceConsoleLogs","enabled":true}]' &#92;
  --metrics '[{"category":"AllMetrics","enabled":true}]'

# 5) Tạo vài request: 20 lần trang chủ (200) và 5 lần đường không tồn tại (404)
HOST="$(az webapp show --resource-group "$RG" --name "$APP" --query defaultHostName --output tsv)"
for _ in $(seq 1 20); do curl -s -o /dev/null "https://&#36;{HOST}/"; done
for _ in $(seq 1 5); do curl -s -o /dev/null "https://&#36;{HOST}/khong-co-trang-nay"; done
echo "Xong. Chờ vài phút cho log về workspace, rồi mở portal &gt; workspace &#36;{WS} &gt; Logs và chạy các truy vấn ở bài."</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> mỗi lệnh <code>az</code> kết thúc không lỗi và in JSON của tài nguyên vừa tạo; cuối script có dòng "Xong". Vào portal → workspace <code>law-labflow-&lt;SUFFIX&gt;</code> → <em>Logs</em>; chờ vài phút (log không về tức thì). Chạy <code>AppServiceHTTPLogs | summarize count() by ScStatus</code>: cần thấy một dòng cho mã 200 (khoảng 20 request, có thể thêm vài request của chính Azure) và một dòng cho mã 404 (khoảng 5). Nếu thấy "không có dữ liệu" sau ~10 phút: kiểm lại diagnostic setting (đúng cái bẫy ở trên) bằng <code>az monitor diagnostic-settings list --resource &lt;id web app&gt;</code>. <strong>Đạt khi:</strong> câu KQL ra đúng hai mã trạng thái 200 và 404.</p></div>
<p>Tiếp theo, thử câu KQL ở phần trước trong màn Logs (đổi tên bảng/cột nếu <code>getschema</code> cho khác), và thử hai thứ chỉ có trên Azure thật — metric nền tảng, Activity log — cùng chỉnh retention của một bảng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LAB 7.1 (VI) — nhìn chi phí và nhật ký hoạt động bằng lệnh. Chạy SAU lab-1-tao.sh (cùng RG).
set -euo pipefail
RG="rg-labflow-mon"

# Metric (số đo) của web app: tổng số request mỗi phút trong 1 giờ qua — platform metric, không cần diagnostic setting
APP_ID="$(az webapp list --resource-group "$RG" --query "[0].id" --output tsv)"
az monitor metrics list --resource "$APP_ID" --metrics Requests --aggregation Total --interval PT1M --offset 1h --output table

# Activity log (nhật ký hoạt động) của resource group này trong 2 giờ qua: AI đã làm GÌ
az monitor activity-log list --resource-group "$RG" --offset 2h --query "[].{op:operationName.localizedValue, caller:caller, status:status.localizedValue}" --output table

# Đổi retention của một bảng (bảng AppServiceConsoleLogs giữ 30 ngày, lưu dài hạn tổng 90 ngày — mức "lưu trữ rẻ hơn")
WS="$(az monitor log-analytics workspace list --resource-group "$RG" --query "[0].name" --output tsv)"
az monitor log-analytics workspace table update --resource-group "$RG" --workspace-name "$WS" --name AppServiceConsoleLogs --retention-time 30 --total-retention-time 90</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> (1) bảng số request mỗi phút trong giờ qua, có cột thời gian và tổng (số lớn nhất trùng lúc bạn chạy vòng <code>curl</code>); (2) bảng các thao tác bạn vừa làm ở resource group (tạo plan, tạo web app, tạo diagnostic setting…) cùng người gọi (tài khoản của bạn) và trạng thái thành công — đó chính là Activity log trả lời "ai làm gì"; (3) lệnh <code>table update</code> chỉ chạy được khi bảng <code>AppServiceConsoleLogs</code> đã tồn tại (đã có dữ liệu về); nếu CLI báo bảng không tồn tại thì chờ thêm rồi chạy lại. Nếu <code>--query</code> JMESPath cho cột rỗng, chạy lại không có <code>--query</code> để xem tên trường thật. <strong>Đạt khi:</strong> bạn chỉ ra được trong Activity log dòng tạo web app của chính bạn và người gọi là tài khoản của bạn.</p></div>
<p>Thử thêm một truy vấn "ai xoá?" — thứ bạn sẽ dùng thật khi có sự cố (cần diagnostic setting gửi <em>Activity log của subscription</em> vào workspace, như khối <code>activity</code> trong Terraform; nếu chưa có thì dùng <code>az monitor activity-log list</code> ở trên):</p>
<pre><code class="language-text">AzureActivity
| where TimeGenerated &gt; ago(1d)
| where OperationNameValue =~ "Microsoft.Resources/subscriptions/resourceGroups/delete"
| project TimeGenerated, Caller, ActivityStatusValue, ResourceGroup
| sort by TimeGenerated desc</code></pre>
<p>(không chạy trong bài — cần workspace có Activity log; tên cột kiểm bằng <code>getschema</code>. Ở lab này, dòng xoá resource group sẽ xuất hiện sau khi bạn chạy lệnh dọn bên dưới; hãy xem lại nó sau — nhưng workspace nằm trong chính resource group bị xoá, nên để lại bằng chứng thật sự thì phải gửi Activity log sang workspace <em>ngoài</em> resource group đó. Đó là lý do ở công ty workspace giám sát thường nằm riêng.)</p>
<p><strong>Dọn ngay khi xong</strong> — một lệnh xoá tất cả (workspace, plan, web app, diagnostic setting nằm trên web app):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 7.1: xoá nguyên resource group (kéo theo workspace, plan, web app, diagnostic setting nằm trên web app)
set -euo pipefail
az group delete --name "rg-labflow-mon" --yes --no-wait
echo "Đã gửi lệnh xoá. Kiểm: az group exists --name rg-labflow-mon  (false khi xong)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> script in "Đã gửi lệnh xoá"; sau vài phút <code>az group exists --name rg-labflow-mon</code> in <code>false</code>. Workspace Log Analytics bị xoá có cơ chế khôi phục (soft-delete) nên <em>tên</em> workspace có thể chưa dùng lại ngay — vì vậy lab đặt tên có <code>SUFFIX</code>; nếu tạo lại, đổi <code>SUFFIX</code> (chi tiết thời hạn: xem trang tài liệu xoá workspace). <strong>Đạt khi:</strong> <code>false</code>, và trang Cost Management của bạn không còn tài nguyên của lab.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu mở Logs mà bảng báo "không tìm thấy"?</strong> Bảng chỉ tồn tại sau khi có dữ liệu loại đó về lần đầu. Kiểm diagnostic setting và chờ.</li>
<li><strong>Nếu truy vấn chạy rất lâu hoặc trả quá nhiều?</strong> Thu hẹp <code>TimeGenerated</code> trước mọi thứ, rồi <code>where</code> bằng cột ngắn trước, <code>project</code> bỏ cột thừa sớm. Màn Logs có bộ chọn khoảng thời gian — nó áp thêm vào truy vấn của bạn; nhớ nó đang chọn gì.</li>
<li><strong>Nếu app trên AKS?</strong> Log container đi qua add-on Container insights/Azure Monitor Agent vào bảng như <code>ContainerLogV2</code> — một cơ chế thu thập khác diagnostic settings (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-5-2-aks">bài 5.2</a> cho phần AKS); phần KQL thì y hệt.</li>
<li><strong>Nếu khách yêu cầu giữ log nhiều năm?</strong> Đó là total retention (tới 2556 ngày ở workspace) hoặc xuất sang storage account — và là quyết định chi phí cần ghi vào tài liệu dự án.</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng workspace?</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS: log của container nằm trên chính máy đó. Khi có sự cố — ví dụ lần 18/08/2026 backend khởi động lại vô tận sau một lần tráo ảnh, API trả 502 khoảng bảy phút — bạn SSH vào và đọc log container tại chỗ. Với <em>một máy, một người đọc</em> thì thế là đủ, và khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> đã dạy cách làm cho tử tế: <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-2-xoay-vong">xoay vòng log để đĩa không đầy</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-3-trinh-thu-log">thu log ra khỏi máy</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-4-logql">LogQL</a> (một ngôn ngữ truy vấn cùng họ tư duy với KQL).</p>
<p>Workspace Log Analytics đáng dùng khi một trong những điều sau xảy ra: dịch vụ chạy trên PaaS (App Service, Functions) nơi <em>không có máy để SSH</em>; nhiều tài nguyên/môi trường cần truy vấn xuyên suốt một chỗ; khách hàng đòi nhật ký hoạt động giữ dài hạn và phân quyền theo group; hoặc cần cảnh báo xây trên log. Chưa có điều nào trong đó thì một VPS + <code>docker logs</code> + xoay vòng vẫn là lựa chọn đúng và rẻ hơn. Tình huống của bạn khi OJT sẽ ngược lại: hệ thống của khách đã nằm trên Azure, và việc đầu tiên là <em>biết mở đúng workspace và đặt đúng câu hỏi</em>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Workspace và diagnostic settings được tạo bằng mã (Bicep/Terraform), nằm trong resource group có tag chủ sở hữu/môi trường/chi phí; Azure Policy tự gắn diagnostic settings cho tài nguyên mới.</li>
<li>Quyền đọc log cấp cho <em>group</em> (<code>Log Analytics Reader</code> hoặc <code>Monitoring Reader</code>), không cấp cho từng người. Intern thường được cấp quyền đọc ở đúng workspace/resource group của dự án — hỏi lead <em>workspace nào, group nào</em> ngay ngày đầu.</li>
<li>Truy vấn hay dùng được lưu trong repo (tệp <code>.kql</code> cạnh runbook) và dùng làm nền cho cảnh báo (7.3); sau sự cố, câu KQL tìm ra nguyên nhân được thêm vào runbook.</li>
<li>Có người chịu trách nhiệm chi phí log: xem bảng <code>Usage</code> hằng tuần, cảnh báo khi nạp tăng đột biến, nhóm bảng theo mức giữ/giá khác nhau.</li>
<li>Khách hàng outsourcing thường yêu cầu truy vết: nhật ký hoạt động (ai đã làm gì ở môi trường production) phải còn đủ lâu theo hợp đồng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Metric khác log thế nào? Trên Azure xem cái nào ở đâu?"</strong> Metric là số đo theo thời gian, nhẹ, nhiều tài nguyên tự phát, xem ở Metrics; log là bản ghi sự kiện có chi tiết, lưu trong Log Analytics workspace và hỏi bằng KQL. Đào sâu: <em>"Vì sao chỉ dùng metric không đủ để điều tra lỗi?"</em> — metric cho biết <em>có</em> tăng lỗi nhưng không cho biết request nào, người dùng nào; cần log. Lỗi hay gặp: nói "log là metric chi tiết hơn" mà không nêu được khác biệt về kho và cách hỏi.</li>
<li><strong>Intern/fresher — "Viết KQL đếm lỗi 5xx theo từng 5 phút trong một giờ qua."</strong> <code>AppServiceHTTPLogs | where TimeGenerated &gt; ago(1h) | where ScStatus &gt;= 500 | summarize count() by bin(TimeGenerated, 5m) | sort by TimeGenerated asc</code>. Đào sâu: <em>"Nếu không ghi asc thì sao?"</em> — KQL mặc định giảm dần. Lỗi hay gặp: quên <code>bin</code> nên mỗi giá trị <code>TimeGenerated</code> riêng lẻ thành một nhóm (gần như mỗi dòng một nhóm, vì mốc thời gian chính xác dưới mili-giây); so sánh <code>==</code> với chữ khác hoa thường.</li>
<li><strong>1–2 năm — "Web app chạy tốt nhưng workspace không có HTTP log. Bạn kiểm gì?"</strong> Diagnostic settings của web app có tồn tại không; có chọn đúng category (<code>AppServiceHTTPLogs</code>) và đích là đúng workspace không; chờ vài phút; truy vấn đúng khoảng thời gian; quyền của bạn trên workspace. Đào sâu: <em>"Làm sao bảo đảm mọi tài nguyên mới đều có?"</em> — Azure Policy loại deployIfNotExists + mã hạ tầng. Lỗi hay gặp: nghi ngờ ứng dụng thay vì nghi đường ống.</li>
<li><strong>3+ năm — "Hoá đơn Log Analytics tăng gấp ba trong tuần. Bạn điều tra và xử lý thế nào?"</strong> Truy vấn <code>Usage</code> theo <code>DataType</code> và theo ngày để tìm bảng/ngày đột biến, rồi <code>_BilledSize</code> theo nguồn/route trong bảng đó; tìm nguyên nhân (mức debug mới bật, vòng lặp lỗi, category mới); xử lý tại nguồn trước (giảm log), rồi tới retention/gói bảng; trần nạp làm lưới an toàn có cảnh báo. Đào sâu: <em>"Một workspace trung tâm hay nhiều?"</em> — đánh đổi giữa truy vấn xuyên suốt/đơn giản và nhu cầu tách quyền, tách hoá đơn, yêu cầu vùng dữ liệu. Lỗi hay gặp: đặt trần thấp rồi mất log lúc sự cố.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gõ lại <code>02-summarize-tay.mjs</code> (hoặc sao chép), chạy với Node 22+; đổi ô 10 phút thành 5 phút và xem hai "ô lỗi" tách ra thế nào.</li>
<li>Làm lab ở trên đến bước tạo request; trong màn Logs, viết truy vấn đếm request theo <code>ScStatus</code> và một truy vấn tính p95 của <code>TimeTaken</code> theo <code>CsUriStem</code>.</li>
<li>Chạy hai truy vấn <code>Usage</code> và <code>_BilledSize</code> ở phần chi phí; ghi lại bảng nào tốn nhất trong workspace lab của bạn.</li>
<li>Đổi retention của một bảng bằng <code>table update</code>, rồi chạy <code>lab-3-don.sh</code> để dọn.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) bảng của bước 1 với ô 5 phút — một giờ chia ô 5 phút tối đa 12 dòng (không phải 6), và hai ô lỗi 09:20–09:35 nay tách thành các ô 5 phút nhỏ hơn, (b) kết quả KQL thật ra mã 200 và 404 ở workspace của bạn, (c) <code>az group exists --name rg-labflow-mon</code> in <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Azure Monitor (trung tâm giám sát Azure)</span><span class="v">Nền tảng gom metric và log của tài nguyên Azure và ứng dụng, để xem, truy vấn và cảnh báo.</span></div>
<div class="kv"><span class="k">Metric (số đo)</span><span class="v">Con số theo thời gian, nhẹ, nhiều tài nguyên tự phát.</span></div>
<div class="kv"><span class="k">Log Analytics workspace (kho log)</span><span class="v">Kho chứa log có bảng, quyền, retention và trần nạp riêng.</span></div>
<div class="kv"><span class="k">Diagnostic settings (cài đặt chẩn đoán)</span><span class="v">Cấu hình trên tài nguyên: gửi category log/metric nào tới đích nào.</span></div>
<div class="kv"><span class="k">Activity log (nhật ký hoạt động)</span><span class="v">Sổ ghi thao tác quản lý ở mức subscription: ai làm gì, lúc nào.</span></div>
<div class="kv"><span class="k">KQL (ngôn ngữ truy vấn Kusto)</span><span class="v">Ngôn ngữ truy vấn chỉ-đọc, toán tử nối bằng pipe.</span></div>
<div class="kv"><span class="k">Retention (thời gian giữ)</span><span class="v">Số ngày log được giữ truy vấn được; có thêm total retention để lưu dài hạn rẻ hơn.</span></div>
<div class="kv"><span class="k">Daily cap (trần nạp mỗi ngày)</span><span class="v">Giới hạn GB nạp mỗi ngày; chạm trần thì ngừng nhận dữ liệu tính phí.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Metric cho biết <em>có chuyện</em>, log cho biết <em>chuyện gì</em>; Azure Monitor gom cả hai, log nằm trong Log Analytics workspace và được hỏi bằng KQL.</li>
<li>Resource log không tự thu thập: không có diagnostic settings thì workspace trống — kiểm nó đầu tiên, và đưa nó vào mã hạ tầng/Azure Policy.</li>
<li>Workspace mặc định giữ 30 ngày, không có trần nạp; retention, trần nạp, gói bảng và quyền là bốn núm vặn cần đặt có chủ đích.</li>
<li>KQL: tên bảng rồi pipe <code>where → summarize → sort → take</code>; nhớ <code>sort</code> mặc định giảm dần, <code>==</code> phân biệt hoa thường, <code>has</code> khớp trọn từ, <code>take</code> không phải "mới nhất".</li>
<li>Hoá đơn nằm ở lượng log <em>nạp</em>: ước lượng bằng dòng/giây × byte, đo thật bằng bảng <code>Usage</code> và <code>_BilledSize</code>, giảm ngay tại nguồn trước.</li>
<li>Quyền ghi lên cấu hình giám sát nhạy cảm như quyền đọc: kẻ tấn công thích tắt log trước; giữ nơi lưu bằng chứng tách khỏi nơi có thể bị xoá cùng.</li>
</ul>

<p>📌 Đọc thêm — tài liệu chính thức:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor — tài liệu</span><span class="lc-sub">Tổng quan metric, log, diagnostic settings, Log Analytics, cảnh báo và trang giá/retention bạn cần đọc khi áp dụng thật.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">Bảng đối chiếu chính thức CloudWatch/CloudTrail/X-Ray ↔ Azure Monitor/Activity log/Application Insights.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tham chiếu lệnh</span><span class="lc-sub">Tra <code>az monitor</code> và <code>az webapp log</code> cho đúng phiên bản CLI của bạn.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Dịch vụ miễn phí của Azure</span><span class="lc-sub">Chỗ đọc hạn mức miễn phí hiện hành — số tiền/GB không chép trong bài vì đổi theo thời gian.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2023/07/microsoft-mitigates-china-based-threat-actor-storm-0558-targeting-of-customer-email/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC 07/2023 — Storm-0558</span><span class="lc-sub">Bài chính thức của Microsoft về một sự cố danh tính: họ mô tả gì và khắc phục ra sao.</span></span>
</a>
<a class="link-card" href="https://msrc.microsoft.com/blog/2024/01/microsoft-actions-following-attack-by-nation-state-actor-midnight-blizzard/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MSRC 01/2024 — Midnight Blizzard</span><span class="lc-sub">Bài chính thức về một sự cố danh tính khác; đọc để thấy bài học về tài khoản thử nghiệm và MFA.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Application Insights for Node and Spring Boot|||7.2 — Application Insights cho Node và Spring Boot",
      slug: "azd-7-2-app-insights",
      type: "LESSON",
      isFreePreview: true,
      description: "Application Insights ghi request, dependency, exception theo OperationId; gắn Node bằng distro OpenTelemetry và Spring Boot bằng Java agent, đặt tên vai trò, hỏi bằng KQL và chọn lấy mẫu để kiểm soát chi phí.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Application Insights</span>
<h2>Measure from inside the application: Application Insights records every request, every outgoing call and every exception on one thread of evidence — and Node and Spring Boot attach through OpenTelemetry</h2>
<p class="lead">Lesson 7.1 gave you a log store and the KQL language. This lesson answers the next question: <em>which user request was slow or failed, and at which step?</em> When you finish you can tell a <strong>request</strong> (incoming call) from a <strong>dependency</strong> (outgoing call: database, another API) and an <strong>exception</strong>; attach Application Insights to a <strong>Node</strong> app and a <strong>Spring Boot</strong> app with OpenTelemetry (no change to business logic); set the <strong>cloud role name</strong> so two services appear as two nodes on the map; query by <code>OperationId</code> with KQL; and choose <strong>sampling</strong> so the bill does not balloon.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-2-otel-trong-node">Observability 6.2 — OpenTelemetry in Node</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">3.4 — W3C Trace Context</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-5-opentelemetry-trace">Node.js 15.5 — Trace</a>: a <strong>span</strong> is a stretch of time that has a parent; spans sharing one <code>trace id</code> form a <strong>trace</strong>; the <code>traceparent</code> header carries the trace id from one service to the next. This lesson does <strong>not</strong> repeat that — it only shows how Azure names, stores and bills the same things <em>differently</em>.</p></div>

<p>In this course: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> taught the workspace and KQL (this lesson's lab creates a new workspace of the same kind and does not assume the old one still exists); <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a> taught App Service, where we set environment variables; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> taught budgets. Right after this one: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 — alerts</a> will be built on the very queries you write today.</p>

<h3>First week of an internship: "the booking page is sometimes slow, sometimes returns 500" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. The client writes: "Some people wait over a second to book, some get a 500 error. Where?" The system is a Node API (<code>labflow-api</code>) that calls a Spring Boot service (<code>labflow-stock</code>) and a database. The logs from lesson 7.1 give you single lines, but <em>which lines belong to the same click of the same user</em>? This lesson attaches one thread through everything, then you follow the thread.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What Application Insights is and where it sits in Azure Monitor</div><div class="lz-nsub">Data lands in a Log Analytics workspace (the same kind as in 7.1) as the tables AppRequests / AppDependencies / AppExceptions</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Three record types and the OperationId thread</div><div class="lz-nsub">First run: one request crossing two services</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attach to Node, then to Spring Boot</div><div class="lz-nsub">Initialization order, connection string, role name</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ask with KQL, then sample</div><div class="lz-nsub">Find the exception of the exact failed request; why keeping 100% of the data is not always wise</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lab on your account, and cuongthai.com</div><div class="lz-nsub">A command sequence with cleanup; when one VPS with <code>docker logs</code> is still enough</div></div></div>
</div>

<h3>Analogy: a tracking slip travelling through several counters</h3>
<p>You send a parcel. The first counter writes a <strong>tracking number</strong> on a <strong>slip</strong>. That counter hands the parcel to the warehouse; the warehouse calls a truck; every leg records <em>the same tracking number</em>, its start time, how long it took, success or not. To learn where the parcel was slow you do not read each counter's own notebook — you look up the <em>tracking number</em>. Here: a <strong>request</strong> is a job a counter received (a call arriving at your application); a <strong>dependency</strong> is a job that counter passes on to another counter (your application calling a database or another API); an <strong>exception</strong> is an incident report stapled to the slip; <strong>OperationId</strong> is the tracking number.</p>

<h3>1. Where Application Insights sits in Azure Monitor</h3>
<p>Application Insights is the part of <strong>Azure Monitor</strong> that measures <em>inside the application</em> (the kind of work called APM — application performance monitoring). In 7.1 you had platform metrics and resource logs; Application Insights adds <strong>telemetry</strong> (data measured remotely) emitted by your own code. When you create Application Insights you <strong>connect it to a Log Analytics workspace</strong>; the data lands in tables prefixed <code>App</code> (<code>AppRequests</code>, <code>AppDependencies</code>, <code>AppExceptions</code>, <code>AppTraces</code>) — per Microsoft's table reference, read on 10 Dec 2026. So the KQL and the way you grant read access from 7.1 apply unchanged to this workspace. This lesson's lab creates a <em>new</em> workspace of the same kind (7.1 may already have been cleaned up); if your 7.1 workspace still exists, drop the <code>workspace create</code> line and set <code>WS</code> to its resource ID — the <code>--workspace</code> parameter takes a name or a resource ID. <strong>Ingestion</strong> is data flowing into the workspace; cost mostly follows the amount ingested.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your code</span><span class="lz-v">Node (Express) · Spring Boot — emits spans, logs, exceptions</span></div>
<div class="lz-layer"><span class="lz-k">OpenTelemetry + Microsoft's "distro"</span><span class="lz-v">Automatic collection (HTTP, database) and packaging for sending</span></div>
<div class="lz-layer"><span class="lz-k">Application Insights (connection string)</span><span class="lz-v">The intake door + the screens: Application map, Failures, Performance, Live metrics, Search</span></div>
<div class="lz-layer"><span class="lz-k">Log Analytics workspace (lesson 7.1)</span><span class="lz-v">Tables AppRequests, AppDependencies, AppExceptions, AppTraces — queried with KQL, billed by ingested volume</span></div>
</div>
<table>
<thead><tr><th>Job to do</th><th>What you know on AWS</th><th>On Azure</th></tr></thead>
<tbody>
<tr><td>Follow one request across services</td><td>AWS X-Ray (traces)</td><td>Application Insights (Application map, Search view)</td></tr>
<tr><td>A log store to query</td><td>CloudWatch Logs + Logs Insights</td><td>Log Analytics workspace + KQL (lesson 7.1)</td></tr>
<tr><td>Numbers over time</td><td>CloudWatch Metrics</td><td>Azure Monitor Metrics</td></tr>
</tbody>
</table>
<p>The first two rows are only <em>roughly alike</em>, not 1-to-1: X-Ray is only traces, while Application Insights gathers requests, dependencies, exceptions and logs in one place. The official table: <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services comparison</a>.</p>

<h3>2. Three record types: request, dependency, exception</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Request (incoming call)</span><span class="v">One time your application <em>is called</em> — usually one HTTP request. Table <code>AppRequests</code>: <code>Name</code>, <code>Success</code>, <code>ResultCode</code>, <code>DurationMs</code>, <code>OperationId</code>.</span></div>
<div class="kv"><span class="k">Dependency (outgoing call)</span><span class="v">One time your application <em>calls out</em>: database, HTTP to another service. Table <code>AppDependencies</code>: adds <code>DependencyType</code>, <code>Target</code>, <code>Data</code> (the SQL text or URL).</span></div>
<div class="kv"><span class="k">Exception</span><span class="v">A recorded error with its stack. Table <code>AppExceptions</code>: <code>ExceptionType</code>, <code>OuterMessage</code>, <code>OperationId</code>. No <code>DurationMs</code> or <code>Success</code>.</span></div>
<div class="kv"><span class="k">Trace / log line</span><span class="v">Table <code>AppTraces</code>: <code>Message</code>, <code>SeverityLevel</code>. Do not confuse it with the distributed "trace".</span></div>
</div>
<p>All four tables have <code>OperationId</code> (the same meaning as trace id), <code>ParentId</code> and <code>AppRoleName</code> (role name, see section 5). Column names were checked against Microsoft's table reference on 10 Dec 2026.</p>
<p>With OpenTelemetry you do not call "log a request" or "log a dependency" by hand. You have <strong>spans</strong>; the Azure Monitor exporter <em>converts</em> each span to a record by kind: a <strong>server</strong> span (<code>SERVER</code>, someone called you) becomes a request; a <strong>client</strong> span (<code>CLIENT</code>, you called out) becomes a dependency; an <code>exception</code> event on a span becomes an exception (the exception rule is the gist; I did not check it against a page). What about the <strong>internal</strong> span (<code>INTERNAL</code>, one you write yourself such as <code>tinh-gia-phong</code> in <code>server.mjs</code>)? Per Microsoft's <code>opentelemetry-add-modify</code> page (read 10 Dec 2026), in .NET: CLIENT, PRODUCER and INTERNAL become dependencies, SERVER and CONSUMER become requests; in Java and Python a hand-written span lands by default in <code>AppDependencies</code> with <code>DependencyType</code> <code>InProc</code>. The page does not say it separately for Node, so do not be surprised if your own span shows up as an "odd" row such as <code>InProc</code> in <code>AppDependencies</code> — it is only an internal span, not a call to the outside; verify it with KQL in the lab. The simulation below builds only SERVER and CLIENT.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SERVER span</span><span class="lz-t">→ AppRequests</span><span class="lz-d">Someone calls into your service.</span></div>
<div class="lz-step"><span class="lz-k">CLIENT span</span><span class="lz-t">→ AppDependencies</span><span class="lz-d">You call a database or another service.</span></div>
<div class="lz-step"><span class="lz-k">INTERNAL span (hand-written)</span><span class="lz-t">→ AppDependencies (.NET; Java/Python: InProc)</span><span class="lz-d">Not a call to the outside — just a stretch of work you measure.</span></div>
<div class="lz-step"><span class="lz-k">Exception event</span><span class="lz-t">→ AppExceptions</span><span class="lz-d">Attached to the span running when the error happened.</span></div>
<div class="lz-step"><span class="lz-k">Same trace id</span><span class="lz-t">→ same OperationId</span><span class="lz-d">The thread that ties the three tables together.</span></div>
</div>

<h3>First run — one request crossing two services (a simulation: see the thread)</h3>
<p>The program <code>02-trace-mo-phong.mjs</code> starts two real <code>node:http</code> services on 127.0.0.1 (ports 20450 and 20451). <code>labflow-api</code> receives <code>GET /api/rooms/:id</code>, asks a fake "database", then calls <code>labflow-stock</code> with a <code>traceparent</code> header. Each step records a span by hand, then the program maps the spans onto the three tables. Room 13 throws an exception; room 21 makes the stock service return 503; room 7 has a deliberately slow query (120 ms). <strong>This is a simulation</strong>: no Azure, no real SDK; it keeps the idea "SERVER → request, CLIENT → dependency, exception → AppExceptions, trace id → OperationId" and skips everything else (batching, retries, sampling).</p>
<pre><code class="language-javascript">// SIMULATION (not the real Azure Monitor). Two real node:http services on 127.0.0.1 send each other a traceparent header
// (W3C Trace Context); at each step we record a "span" by hand, then map spans to three App* tables following the GIST of the exporter rules:
// SERVER span -&gt; AppRequests, CLIENT span -&gt; AppDependencies, exception event -&gt; AppExceptions.
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const hex = (n) =&gt; randomBytes(n).toString('hex');
const spans = [];
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TP = /^00-([0-9a-f]{32})-([0-9a-f]{16})-0[01]$/;
const open = (o) =&gt; ({ ...o, spanId: hex(8), t0: performance.now(), events: [], status: 'OK', code: '' });
const close = (s) =&gt; { s.ms = Math.round(performance.now() - s.t0); spans.push(s); };

async function api(req, res) {
  const m = /^&#92;/api&#92;/rooms&#92;/(&#92;d+)$/.exec(req.url);
  const inc = TP.exec(req.headers.traceparent ?? '');
  const srv = open({ service: 'labflow-api', kind: 'SERVER', name: 'GET /api/rooms/:id', traceId: inc?.[1] ?? hex(16), parentId: inc?.[2] ?? '' });
  const id = Number(m[1]);
  try {
    const db = open({ service: 'labflow-api', kind: 'CLIENT', name: 'SELECT rooms', traceId: srv.traceId, parentId: srv.spanId, target: 'postgres:5432/labflow', type: 'postgresql', data: 'SELECT * FROM rooms WHERE id = $1' });
    await sleep(id === 7 ? 120 : 15);
    db.code = '0'; close(db);
    if (id === 13) throw new Error('room 13 has no layout');
    const st = open({ service: 'labflow-api', kind: 'CLIENT', name: 'GET /stock', traceId: srv.traceId, parentId: srv.spanId, target: '127.0.0.1:20451', type: 'HTTP', data: 'http://127.0.0.1:20451/stock?room=' + id });
    const r = await fetch(st.data, { headers: { traceparent: &#96;00-&#36;{srv.traceId}-&#36;{st.spanId}-01&#96; } });
    st.code = String(r.status); st.status = r.status &gt;= 400 ? 'ERROR' : 'OK'; close(st);
    srv.code = r.status &gt;= 400 ? '502' : '200'; srv.status = r.status &gt;= 400 ? 'ERROR' : 'OK';
  } catch (e) {
    srv.events.push({ type: 'Error', message: e.message });
    srv.code = '500'; srv.status = 'ERROR';
  }
  res.writeHead(Number(srv.code)).end(srv.code); close(srv);
}
async function stock(req, res) {
  const inc = TP.exec(req.headers.traceparent ?? '');
  const srv = open({ service: 'labflow-stock', kind: 'SERVER', name: 'GET /stock', traceId: inc?.[1] ?? hex(16), parentId: inc?.[2] ?? '' });
  await sleep(10);
  const bad = req.url.endsWith('room=21');
  srv.code = bad ? '503' : '200'; srv.status = bad ? 'ERROR' : 'OK';
  res.writeHead(Number(srv.code)).end(); close(srv);
}
const servers = [[20450, api], [20451, stock]].map(([p, h]) =&gt; http.createServer((q, s) =&gt; h(q, s)).listen(p, '127.0.0.1'));
const timer = setTimeout(() =&gt; process.exit(2), 15000);
try {
  for (const id of [1, 2, 7, 13, 21]) await fetch('http://127.0.0.1:20450/api/rooms/' + id);
} finally {
  clearTimeout(timer);
  await Promise.all(servers.map((s) =&gt; new Promise((r) =&gt; s.close(r))));
}

const AppRequests = spans.filter((s) =&gt; s.kind === 'SERVER').map((s) =&gt; ({ Name: s.name, Success: s.status !== 'ERROR', ResultCode: s.code, DurationMs: s.ms, OperationId: s.traceId, Id: s.spanId, ParentId: s.parentId, AppRoleName: s.service }));
const AppDependencies = spans.filter((s) =&gt; s.kind === 'CLIENT').map((s) =&gt; ({ Name: s.name, DependencyType: s.type, Target: s.target, Data: s.data, Success: s.status !== 'ERROR', ResultCode: s.code, DurationMs: s.ms, OperationId: s.traceId, Id: s.spanId, ParentId: s.parentId, AppRoleName: s.service }));
const AppExceptions = spans.flatMap((s) =&gt; s.events.map((e) =&gt; ({ ExceptionType: e.type, OuterMessage: e.message, OperationId: s.traceId, ParentId: s.spanId, AppRoleName: s.service })));
writeFileSync(new URL('telemetry.json', import.meta.url), JSON.stringify({ AppRequests, AppDependencies, AppExceptions }, null, 1));

const op = (id) =&gt; id.slice(0, 6);   // shorten OperationId for readability (printing only)
console.log('MÔ PHỎNG (không phải Azure Monitor thật) — ánh xạ span → bảng App* theo đại ý tài liệu OpenTelemetry của Azure Monitor');
console.log(&#96;&#92;nAppRequests (&#36;{AppRequests.length} dòng): role | name | code | ms | operation&#96;);
for (const r of AppRequests) console.log(&#96;  &#36;{r.AppRoleName.padEnd(14)} &#36;{r.Name.padEnd(20)} &#36;{r.ResultCode} &#36;{String(r.DurationMs).padStart(4)}  &#36;{op(r.OperationId)}  ok=&#36;{r.Success}&#96;);
console.log(&#96;&#92;nAppDependencies (&#36;{AppDependencies.length} dòng): type | target | code | ms | operation&#96;);
for (const d of AppDependencies) console.log(&#96;  &#36;{d.DependencyType.padEnd(11)} &#36;{d.Target.padEnd(22)} &#36;{d.ResultCode.padEnd(3)} &#36;{String(d.DurationMs).padStart(4)}  &#36;{op(d.OperationId)}  ok=&#36;{d.Success}&#96;);
console.log(&#96;&#92;nAppExceptions (&#36;{AppExceptions.length} dòng):&#96;);
for (const x of AppExceptions) console.log(&#96;  &#36;{x.ExceptionType}: &#36;{x.OuterMessage}  operation=&#36;{op(x.OperationId)}&#96;);
const nOp = new Set(spans.map((s) =&gt; s.traceId)).size;
console.log(&#96;&#92;n&#36;{spans.length} span, &#36;{nOp} OperationId khác nhau (5 request người dùng ⇒ 5 chuỗi; dịch vụ stock dùng lại OperationId của api nhờ header traceparent)&#96;);</code></pre>
<p>Run it: <code>node chay/azd-7-2-app-insights/02-trace-mo-phong.mjs</code> (measured on the authoring machine, macOS arm64, Node 26.8.1 — the millisecond numbers on your machine will differ, and differ on every run):</p>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — ánh xạ span → bảng App* theo đại ý tài liệu OpenTelemetry của Azure Monitor

AppRequests (9 dòng): role | name | code | ms | operation
  labflow-stock  GET /stock           200   12  e2625a  ok=true
  labflow-api    GET /api/rooms/:id   200   34  e2625a  ok=true
  labflow-stock  GET /stock           200   12  d827da  ok=true
  labflow-api    GET /api/rooms/:id   200   32  d827da  ok=true
  labflow-stock  GET /stock           200   12  af7ecf  ok=true
  labflow-api    GET /api/rooms/:id   200  137  af7ecf  ok=true
  labflow-api    GET /api/rooms/:id   500   16  38cc63  ok=false
  labflow-stock  GET /stock           503   12  7456b8  ok=false
  labflow-api    GET /api/rooms/:id   502   31  7456b8  ok=false

AppDependencies (9 dòng): type | target | code | ms | operation
  postgresql  postgres:5432/labflow  0     17  e2625a  ok=true
  HTTP        127.0.0.1:20451        200   16  e2625a  ok=true
  postgresql  postgres:5432/labflow  0     17  d827da  ok=true
  HTTP        127.0.0.1:20451        200   15  d827da  ok=true
  postgresql  postgres:5432/labflow  0    123  af7ecf  ok=true
  HTTP        127.0.0.1:20451        200   14  af7ecf  ok=true
  postgresql  postgres:5432/labflow  0     16  38cc63  ok=true
  postgresql  postgres:5432/labflow  0     17  7456b8  ok=true
  HTTP        127.0.0.1:20451        503   14  7456b8  ok=false

AppExceptions (1 dòng):
  Error: room 13 has no layout  operation=38cc63

18 span, 5 OperationId khác nhau (5 request người dùng ⇒ 5 chuỗi; dịch vụ stock dùng lại OperationId của api nhờ header traceparent)</div>
<p>Reading the result: room 7 (OperationId <code>af7ecf</code>) has a slow <code>postgresql</code> dependency, 123 ms — the request is still <code>200</code>, the user just feels it slow. Room 13 (<code>38cc63</code>) has exactly one exception and <em>no</em> dependency call to stock. Room 21 (<code>7456b8</code>) has <strong>no exception at all</strong> but the request is <code>502</code> because the HTTP dependency returned <code>503</code> — the fault lies in another service. And <code>labflow-stock</code> reuses the OperationId of <code>labflow-api</code>: that is what <code>traceparent</code> is for.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — looking only at the exceptions table to find "failed requests".</strong> The <code>502</code> request of room 21 has no row in <code>AppExceptions</code>: the failure is a dependency returning 503, not a thrown exception. To find failures look at <code>AppRequests</code> (<code>Success == false</code>) and <code>AppDependencies</code>, joined by <code>OperationId</code>.</p></div>

<h3>3. Attach to a Node app with OpenTelemetry</h3>
<p>From Microsoft's guide (updated 09 Oct 2026, read 10 Dec 2026): the package is <code>@microsoft/opentelemetry</code> (install with <code>npm install @microsoft/opentelemetry</code>), it requires <strong>Node 22 or later</strong>, and the init function is <code>useMicrosoftOpenTelemetry</code>. <strong>ESM</strong> is JavaScript's <code>import</code>/<code>export</code> module style (as opposed to CommonJS <code>require</code>), used by <code>.mjs</code> files or a <code>package.json</code> with <code>"type": "module"</code>; Node's <code>--import</code> flag is for this ESM style. For ESM you create a bootstrap file <code>telemetry.mjs</code> and load it <strong>before</strong> the app with <code>node --import ./telemetry.mjs server.mjs</code>.</p>
<pre><code class="language-javascript">// Load BEFORE every other library: node --import ./telemetry.mjs server.mjs
// Needs: npm install @microsoft/opentelemetry @opentelemetry/resources   (Node 22+)
import "@microsoft/opentelemetry/loader";
import { useMicrosoftOpenTelemetry } from "@microsoft/opentelemetry";
import { resourceFromAttributes } from "@opentelemetry/resources";

useMicrosoftOpenTelemetry({
  // The cloud role name comes from the resource. The Microsoft page sets the resource in code
  // and reads OTEL_SERVICE_NAME right here; do NOT assume the distro reads this variable itself.
  resource: resourceFromAttributes({
    "service.name": process.env.OTEL_SERVICE_NAME || "labflow-api",
  }),
  azureMonitor: {
    azureMonitorExporterOptions: {
      // NEVER write the connection string in code; read it from an environment variable (App Service: an App setting)
      connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING,
    },
  },
  // sampling: 0 = turn off the "rate-limited" kind, use a fixed ratio: SAMPLING_RATIO, 10% if unset
  samplingRatio: Number(process.env.SAMPLING_RATIO || 0.1),
  tracesPerSecond: 0,
});</code></pre>
<p>Three details: (0) the role name: Microsoft's page builds the <code>resource</code> in code (<code>resourceFromAttributes</code> with <code>service.name</code>, package <code>@opentelemetry/resources</code>) and the <em>sample code itself</em> reads <code>OTEL_SERVICE_NAME</code>; the page does not say the distro reads that variable on its own, so <code>telemetry.mjs</code> also reads it and passes it into <code>resource</code>, and the lab sets <code>OTEL_SERVICE_NAME=labflow-api</code>; (1) the connection string is read from the environment variable <code>APPLICATIONINSIGHTS_CONNECTION_STRING</code>, never written in code; (2) <code>samplingRatio</code> and <code>tracesPerSecond</code> are top-level keys of the options object, siblings of <code>azureMonitor</code>. The Node default is rate-limited sampling, five traces per second; setting <code>tracesPerSecond: 0</code> switches to a fixed ratio — see section 7.</p>
<p>To add a hand-written span and record an exception use the <code>@opentelemetry/api</code> package (<code>npm install @opentelemetry/api</code>) — the standard OpenTelemetry API, not tied to Azure, so this code moves to Jaeger or Grafana (Observability 6.2) unchanged:</p>
<pre><code class="language-javascript">// Sample server with one hand-written span and a recorded exception. Needs: npm install @opentelemetry/api
// GET /room/13 -&gt; 500 with an exception; any other path -&gt; 200.
import http from "node:http";
import { trace, SpanStatusCode } from "@opentelemetry/api";

const tracer = trace.getTracer("labflow-api");

http
  .createServer(async (req, res) =&gt; {
    await tracer.startActiveSpan("tinh-gia-phong", async (span) =&gt; {
      try {
        const id = Number(req.url.split("/").pop()) || 0;
        span.setAttribute("room.id", id);
        if (id === 13) throw new Error("room 13 has no layout");
        res.writeHead(200).end("ok");
      } catch (err) {
        span.recordException(err);
        span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
        res.writeHead(500).end("loi");
      } finally {
        span.end();
      }
    });
  })
  // App Service on Linux passes the port in the PORT variable
  .listen(process.env.PORT || 3000);</code></pre>
<p><code>recordException</code> attaches the exception to the span; <code>setStatus</code> with <code>SpanStatusCode.ERROR</code> marks the span as failed. The two files above do not run in this lesson (they need npm packages and a real Application Insights resource); what really ran here is a syntax check, together with a check of the configuration files used later:</p>
<div class="out">node --check telemetry.mjs: cú pháp hợp lệ
node --check server.mjs: cú pháp hợp lệ
applicationinsights.json: JSON hợp lệ, khoá cấp cao = role, sampling | role.name = labflow-stock | sampling.percentage = 10
có "InstrumentationKey=" viết cứng trong tệp nào không? không</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — initializing AFTER loading Express.</strong> If <code>import express</code> runs before <code>useMicrosoftOpenTelemetry</code>, the library is already loaded without being hooked for measuring, and you see <em>no requests at all</em> in Application Insights even though the app runs fine. Always load the telemetry file first (<code>--import</code>), and verify by sending a request and waiting a few minutes to see whether <code>AppRequests</code> gets a row.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — following an old guide from the web.</strong> Many blog posts use the package <code>@azure/monitor-opentelemetry</code> and the function <code>useAzureMonitor</code>; Microsoft's current page (09 Oct 2026) uses <code>@microsoft/opentelemetry</code> and <code>useMicrosoftOpenTelemetry</code>, calls the earlier one the older name ("Azure Monitor OpenTelemetry Distro"), and says not to initialize both distros in the same application. When you meet old code: read the official page first, and do not mix.</p></div>

<h3>4. Attach to Spring Boot: one JAR file, no code change</h3>
<p>For Java, Microsoft provides a <strong>Java agent</strong> (a JAR file attached to the JVM — the Java virtual machine that runs Java code — at startup). The version on the documentation page read on 10 Dec 2026 is <code>3.7.9</code>; it requires Java 8 or later; the page says "no code changes are required". You add the flag <code>-javaagent:path/to/applicationinsights-agent-3.7.9.jar</code> before <code>-jar</code>. In Docker (this is a sample <code>Dockerfile.spring</code>, not run in this lesson — the authoring machine does not use Docker):</p>
<pre><code class="language-text">FROM eclipse-temurin:21-jre
WORKDIR /app
ADD https://github.com/microsoft/ApplicationInsights-Java/releases/download/3.7.9/applicationinsights-agent-3.7.9.jar /app/applicationinsights-agent-3.7.9.jar
COPY applicationinsights.json /app/applicationinsights.json
COPY target/labflow-stock.jar /app/app.jar
# the connection string is NOT in the image: pass it at run time via APPLICATIONINSIGHTS_CONNECTION_STRING
ENTRYPOINT ["java", "-javaagent:/app/applicationinsights-agent-3.7.9.jar", "-jar", "/app/app.jar"]</code></pre>
<p>The file <code>applicationinsights.json</code> sits in the same directory as the agent JAR (the place the guide names) and sets the role name and sampling:</p>
<pre><code class="language-json">{
  "role": { "name": "labflow-stock" },
  "sampling": { "percentage": 10 }
}</code></pre>
<p>The keys <code>role.name</code> and <code>sampling.percentage</code> are on the Java standalone configuration page (updated 19 Aug 2026). If you prefer environment variables over a file: <code>APPLICATIONINSIGHTS_ROLE_NAME</code> for the role name, <code>APPLICATIONINSIGHTS_SAMPLING_PERCENTAGE</code> for the percentage. For Spring Boot the documentation names two more ways: attach the agent <em>in code</em> (call <code>ApplicationInsights.attach()</code> on the first line of <code>main</code> with the <code>applicationinsights-runtime-attach</code> artifact), or use the "Spring Boot native" variant with <code>applicationinsights.connection.string</code> and <code>spring.application.name</code> in <code>application.properties</code> — read the <code>java-spring-boot</code> page yourself before using either, because they carry their own constraints (for example the <code>attach()</code> call must be at the start of <code>main</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — baking the connection string into the Docker image.</strong> A line <code>ENV APPLICATIONINSIGHTS_CONNECTION_STRING=...</code> in the Dockerfile puts the string into every image layer, and anyone who pulls the image can read it. Treat the connection string as sensitive configuration: it identifies where your telemetry goes. Microsoft's <code>azure-ad-authentication</code> page (read 10 Dec 2026) says Microsoft Entra authentication ensures only authenticated telemetry is ingested, and offers a <code>DisableLocalAuth</code> property to require Entra for all access; the page does not spell out what happens when it is off, so I claim nothing more. Pass it at run time: an App setting on App Service, or a Kubernetes secret.</p></div>

<h3>5. Role names and the application map</h3>
<p>In Application Insights each service has a <strong>cloud role name</strong> — the <code>AppRoleName</code> column you saw above. If you do not set it, per the Java configuration page it defaults (for Java) to the name of the Application Insights resource itself — two services sharing one resource then merge into <em>one</em> node; Microsoft's page also requires setting names when two or more services send into the same resource. For Node the page states no default, so do not expect a nicely named node unless you set it. Set it explicitly:</p>
<table>
<thead><tr><th>Language</th><th>Set the role name with</th><th>Note</th></tr></thead>
<tbody>
<tr><td>Node</td><td>The OpenTelemetry resource attribute <code>service.name</code> (and <code>service.namespace</code> if present), built into a <code>resource</code> in code as in <code>telemetry.mjs</code>; the page's sample reads <code>OTEL_SERVICE_NAME</code> in code and passes it into <code>resource</code></td><td>Without <code>service.namespace</code> only <code>service.name</code> is used</td></tr>
<tr><td>Java agent</td><td><code>role.name</code> in <code>applicationinsights.json</code>, or <code>APPLICATIONINSIGHTS_ROLE_NAME</code></td><td>Precedence: system property, then environment variable, then file</td></tr>
<tr><td>Spring Boot native</td><td><code>spring.application.name</code></td><td>See the java-spring-boot page</td></tr>
</tbody>
</table>
<p>When both services send into one Application Insights resource and pass <code>traceparent</code> to each other (Node calling Spring over HTTP), the <strong>Application map</strong> screen draws two nodes joined by an arrow, each showing its failure rate and timing. For a failed request, the transaction search screen gives you the timeline of the whole chain. The screen names (Application map, Live metrics, Search, Failures, Performance, Availability) come from the Application Insights overview page, read on 10 Dec 2026.</p>

<h3>6. Ask the data with KQL: the OperationId thread</h3>
<p>The real data sits in the workspace, so you use the KQL of 7.1. The program <code>03-kql-mo-phong.mjs</code> runs the <em>equivalent computation</em> of four KQL queries on the data from the first run (a simulation: it does not parse KQL, it only prints each KQL query beside a result computed in JavaScript; percentile uses the nearest-rank method). These are the queries you will type for real in the lab:</p>
<div class="out">MÔ PHỎNG (không phải KQL thật) — phép tính tương đương, nearest-rank cho percentile

// Câu 1: request nào hỏng, theo dịch vụ?
AppRequests | summarize total=count(), failed=countif(Success == false), p95=percentile(DurationMs, 95) by AppRoleName
  labflow-stock  total=4 failed=1 p95=12
  labflow-api    total=5 failed=2 p95=137

// Câu 2: request hỏng + exception của CÙNG một OperationId
AppRequests | where Success == false and AppRoleName == "labflow-api"
| join kind=leftouter (AppExceptions) on OperationId | project OperationId, ResultCode, OuterMessage
  38cc63 500 room 13 has no layout
  7456b8 502 (không có exception — lỗi nằm ở dependency)

// Câu 3: dependency nào chậm nhất?
AppDependencies | summarize max_ms=max(DurationMs), n=count() by DependencyType, Target | order by max_ms desc
  postgresql postgres:5432/labflow   max_ms=123 n=5
  HTTP 127.0.0.1:20451               max_ms=16 n=4

// Câu 4: dependency hỏng thuộc request nào?
AppDependencies | where Success == false | project OperationId, Target, ResultCode
  7456b8 127.0.0.1:20451 503</div>
<p>Look at query 2: a <code>join</code> on <code>OperationId</code> is the most-used technique. The <code>500</code> request joins to the exception "room 13 has no layout"; the <code>502</code> request joins to nothing, so you move to query 4 and see the dependency <code>127.0.0.1:20451</code> returning 503. That is how an intern answers "where is the error" in five minutes.</p>
<p>The four queries above are only a simulation. Here are two real KQL queries to type on the workspace's Logs page (not run in this lesson — they need real data). Always start with <code>where TimeGenerated &gt; ago(1h)</code>: the query reads only the time range you need, runs faster and does not drag in all history (some table plans also bill by the amount of data a query scans — I did not check the pricing page, so verify before relying on it). The first compares <code>count()</code> with <code>sum(ItemCount)</code> after sampling; the second finds the <code>InProc</code> rows of hand-written spans, and <code>take 10</code> caps the rows when you only want a peek:</p>
<pre><code class="language-sql">AppRequests
| where TimeGenerated &gt; ago(1h)
| summarize rows = count(), real = sum(ItemCount) by ResultCode

AppDependencies
| where TimeGenerated &gt; ago(1h)
| where DependencyType == "InProc"
| take 10</code></pre>

<h3>7. Sampling: keep enough to diagnose, not enough to go broke</h3>
<p>Every span you send is <em>ingested</em> into the workspace and, as lesson 7.1 said, the money is in the ingested volume. <strong>Sampling</strong> means keeping only part of the traces. Per Microsoft's sampling page (updated 09 Oct 2026): the distro for Node/Python/.NET defaults to <em>rate-limited sampling, five traces per second</em>; there are two kinds — <strong>fixed ratio</strong> (a number from 0 to 1) and <strong>rate-limited</strong> (a maximum number of traces per second). The Java agent defaults to roughly five requests per second (since version 3.4.0). Metrics are <em>not</em> sampled.</p>
<p>The program <code>04-lay-mau.mjs</code> computes for real on seeded fake data (it is not the distro's internal algorithm; it only illustrates two points). The assumed load is 20 requests per second for 60 seconds; each request has 4 spans.</p>
<div class="out">Tải giả định: 20 request/giây × 60 giây = 1200 trace, 4800 span

[Tỉ lệ cố định 0.1, quyết định theo traceId] giữ 116 trace = 464 span; trace đứt gãy: 0 (cùng traceId ⇒ cùng quyết định)
[Xúc xắc riêng từng span, SAI] trace còn đủ 4 span: 0; trace bị đứt (còn 1–3 span): 427; trace mất hẳn: 773
[Giới hạn 5 trace/giây] giữ 300 trace = 1200 span (mỗi giây đúng 5, bất kể tải)
[Tải ×5 = 100 request/giây] giữ vẫn 300 trace trên 6000 ⇒ tỉ lệ giữ 5.0% (còn ở tải 20/giây: 25.0%)</div>
<p>Two lessons. <strong>One:</strong> sampling must decide by <em>trace id</em> so a whole chain is kept or dropped together; rolling separate dice per span gave 0 complete traces in the example above (427 traces broken, 773 lost entirely) — a waterfall with scattered fragments. <strong>Two:</strong> rate limiting keeps a <em>fixed number of traces</em> whatever the load: when load grows fivefold you still keep 300 traces but only 5% instead of 25% — a short incident at peak time slips through. Pick a fixed ratio when you need stable statistics; pick rate limiting when you need a sure cost ceiling.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning on sampling and still trusting the "request count".</strong> When you keep 10% of traces, <code>count()</code> on <code>AppRequests</code> is no longer the real number of requests. The table has an <code>ItemCount</code> column for this purpose; to count correctly use adjusted arithmetic (<code>sum(ItemCount)</code>) or use metrics (which are not sampled). I could not run this in the lesson (it needs real data) — check it in the lab: compare <code>count()</code> with <code>sum(ItemCount)</code> after enabling sampling.</p></div>
<div class="callout warn"><p><strong>A surprise bill — no publicly verifiable incident:</strong> I could not find a named case with a link that opens, so what follows is a <em>hypothetical scenario</em>, not a true story: a busy API sets 100% sampling "to be safe" and records the full SQL text in the <code>Data</code> column; at month end the workspace ingested many times more than planned. What is verifiable is Microsoft's own word: the <a href="https://learn.microsoft.com/en-us/troubleshoot/azure/azure-monitor/app-insights/telemetry/troubleshoot-high-data-ingestion" target="_blank" rel="noopener">high data ingestion troubleshooting</a> page (updated 16 Jul 2026) says an Application Insights/Log Analytics bill often rises from high ingestion, for example an exception message logged too frequently or a new logger category emitting too much; the <a href="https://learn.microsoft.com/en-us/azure/azure-monitor/logs/daily-cap" target="_blank" rel="noopener">daily cap</a> page says the <strong>daily cap</strong> (a per-day ingestion ceiling) stops collecting billable data until the reset time once the threshold is hit, cannot stop at exactly the threshold (the excess is still billed), has a reset hour you cannot configure, and Microsoft says to use it as a safeguard, not as the main way to reduce data — hitting it means you are blind. Prevention: budgets as in 1.4, an alert when ingestion is high, the daily cap as the last net, the default or a small sampling ratio, measure with the <code>Usage</code> table from 7.1 after a week, then tune.</p></div>
<div class="callout danger"><p><strong>The attacker's corner / sensitive data:</strong> a dependency's <code>Data</code> column holds the SQL text or URL; an exception's <code>OuterMessage</code> holds the error message. If your code builds SQL by concatenation (<code>"... WHERE email = '" + email</code>), the user's email enters the telemetry store, and everyone who can read the workspace sees it. Use parameters (<code>$1</code> as in the demo), keep tokens and passwords out of error messages, and limit workspace read access as in lesson 7.1.</p></div>

<h3>Lab on your account (needs the lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>)</h3>
<p>Check the parameter syntax of Azure CLI 2.93.0 (a real <code>--help</code> run on the authoring machine, not logged in; the <code>application-insights</code> extension was already installed in the lesson's temp folder):</p>
<div class="out">az version → azure-cli 2.93.0

$ az monitor app-insights component create --help
  az monitor app-insights component create : Create a new Application Insights resource.
  --app -a [Required] : GUID, app name, or fully-qualified Azure resource name of Application Insights component. The application GUID may be
  --workspace : Name or resource ID of a log analytics workspace.
  --application-type : Type of application being monitored. Default: web.
  --kind -k : The kind of application that this component refers to, used to customize UI. This value is a freeform string, values should
  --location -l [Required] : Location. Values from: &#96;az account list-locations&#96;. You can configure the default location using &#96;az configure --defaults

$ az monitor app-insights component show --help
  az monitor app-insights component show : Get an Application Insights resource.
  --app -a : GUID, app name, or fully-qualified Azure resource name of Application Insights component. The application GUID may be acquired from the API
  --resource-group -g : Name of resource group. You can configure the default group using &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az monitor app-insights query --help
  az monitor app-insights query : Execute a query over data in your application.
  --apps -a : GUID, app name, or fully-qualified Azure resource name of Application Insights component. The application GUID may be
  --analytics-query [Required] : Query to execute over Application Insights data.
  --offset : Time offset of the query range, in ##d##h format. Default: 1h. Can be used with either --start-time or --end-time. If used with --start-time, then the end

$ az webapp config appsettings set --help
  az webapp config appsettings set : Set a web app's settings.
  --settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. See https://go.microsoft.com/fwlink/?linkid=2219923 for
  --slot-settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. Given setting are added to the configuration and marked as
  --slot -s : The name of the slot. Default to the productions slot if not specified.

$ az webapp deploy --help
  az webapp deploy : Deploys a provided artifact to Azure Web Apps.
  --src-path : Path of the artifact to be deployed. Ex: "myapp.zip" or "/myworkspace/apps/myapp.war".
  --type : Used to override the type of artifact being deployed. Allowed values: ear, jar, lib, startup, static, war, zip.</div>
<p>The command sequence below creates a new workspace, an Application Insights resource connected to it, a Node web app, passes the connection string and the role name as <strong>app settings</strong> (never written in code), then deploys the code. You need Node 22+ and <code>zip</code> on your machine, and you run it in the folder holding <code>package.json</code>, <code>telemetry.mjs</code>, <code>server.mjs</code>. Run it piece by piece, not in one go. <code>--output none</code> is there because <code>appsettings set</code> may echo the settings as JSON, and one setting is the connection string. <code>SCM_DO_BUILD_DURING_DEPLOYMENT=true</code> tells App Service to run <code>npm install</code> when it receives the code (without it there is no <code>node_modules</code> and the app does not start). The <code>package.json</code> has <code>"type": "module"</code> and a <code>start</code> script that loads telemetry before the app: It passes <code>shellcheck 0.11.0</code> with no warnings.</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node --import ./telemetry.mjs server.mjs" },
  "engines": { "node": "&gt;=22" }
}</code></pre>
<p>The commands:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.2 — create a NEW workspace + Application Insights + a Node web app. Run it in pieces, NOT in one go.
set -euo pipefail
RG="rg-labflow-7-2"
LOC="southeastasia"
WS="log-labflow"
AI="appi-labflow"
APP="app-labflow-&#36;{RANDOM}"   # the web app name must be globally unique
RUNTIME="NODE:22-lts"          # check the real list with: az webapp list-runtimes --os linux
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az extension add --name application-insights
az monitor log-analytics workspace create --resource-group "$RG" --workspace-name "$WS" --location "$LOC"
az monitor app-insights component create --app "$AI" --resource-group "$RG" --location "$LOC" &#92;
  --workspace "$WS" --application-type web
CS=$(az monitor app-insights component show --app "$AI" --resource-group "$RG" --query connectionString --output tsv)
az appservice plan create --name plan-labflow --resource-group "$RG" --sku B1 --is-linux
az webapp create --name "$APP" --resource-group "$RG" --plan plan-labflow --runtime "$RUNTIME"
# -o none: this command may echo the settings as JSON, and that includes the connection string
az webapp config appsettings set --name "$APP" --resource-group "$RG" --output none --settings &#92;
  "APPLICATIONINSIGHTS_CONNECTION_STRING=$CS" "OTEL_SERVICE_NAME=labflow-api" "SAMPLING_RATIO=1" &#92;
  "SCM_DO_BUILD_DURING_DEPLOYMENT=true"

# Deploy the code: a folder holding package.json, telemetry.mjs, server.mjs
npm install @microsoft/opentelemetry @opentelemetry/resources @opentelemetry/api
zip -r app.zip package.json telemetry.mjs server.mjs
az webapp deploy --name "$APP" --resource-group "$RG" --src-path app.zip --type zip
# Send a few requests (needs "$APP" still set in this shell, or use the real name)
for i in 7 13 21; do curl -s -o /dev/null -w "%{http_code}&#92;n" "https://&#36;{APP}.azurewebsites.net/room/$i"; done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group create</code> returns JSON with <code>"provisioningState": "Succeeded"</code>; <code>component create</code> returns a resource with a <code>connectionString</code> (a string starting with <code>InstrumentationKey=</code>… — do not paste it anywhere public); <code>appsettings set</code> with <code>--output none</code> prints nothing (without the flag its output may contain the connection string; before taking a screenshot add <code>--query "[?name=='OTEL_SERVICE_NAME']"</code> or <code>-o none</code>). After the deploy step, the last three <code>curl</code> commands print <code>200</code>, <code>500</code> (room 13 throws on purpose), <code>200</code>. Send a few more requests, wait a few minutes and run: <code>az monitor app-insights query --apps appi-labflow --resource-group rg-labflow-7-2 --analytics-query "requests | summarize count() by resultCode" --offset 1h</code> — you should see at least one row with code <code>200</code>. (This command queries through the Application Insights resource, so it uses the older names <code>requests</code> and <code>resultCode</code>; on the workspace Logs page they are <code>AppRequests</code> and <code>ResultCode</code>.) The lab sets <code>SAMPLING_RATIO=1</code> to keep every request; at 10%, three requests would very likely all be dropped. To try sampling, change that app setting to <code>0.1</code>, send about 200 requests and compare <code>count()</code> with <code>sum(ItemCount)</code>. <strong>Done when:</strong> you see your own request in <code>AppRequests</code>, and the Application map has a node named <code>labflow-api</code> (the <code>OTEL_SERVICE_NAME</code> value you set); the query also shows a <code>500</code> row and <code>AppExceptions</code> has a row for room 13. Data can lag a few minutes; if it is still empty after ten minutes, check in turn: the variable <code>APPLICATIONINSIGHTS_CONNECTION_STRING</code> is on the app, <code>telemetry.mjs</code> is loaded first, the connection string has no stray spaces. Not checked directly: App Service on Linux runs <code>npm start</code> when <code>package.json</code> has a <code>start</code> script — if the app does not start, set a custom startup command to <code>npm start</code> or <code>node --import ./telemetry.mjs server.mjs</code>. Do not set <code>NODE_OPTIONS=--import</code> and also use this kind of <code>start</code>, or telemetry is loaded twice.</p></div>
<p>The cleanup command (<strong>mandatory</strong> when you finish, so nothing keeps billing; a B1 App Service plan is billed hourly while it exists):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Clean up: delete the whole resource group (Application Insights, workspace and App Service plan go with it)
set -euo pipefail
az group delete --name "rg-labflow-7-2" --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after a few minutes <code>az group exists --name rg-labflow-7-2</code> prints <code>false</code>. <strong>Done when:</strong> that command prints <code>false</code> and Cost Management shows no new lab resources.</p></div>

<h3>How a company does it</h3>
<ul>
<li><strong>One Application Insights per environment</strong> (dev/staging/prod), connected to that environment's workspace; every resource carries tags for owner, environment and cost.</li>
<li><strong>Role names by convention</strong> (for example <code>project-name-api</code>) so the Application map reads well and queries stay stable.</li>
<li><strong>The connection string lives in configuration</strong> (an App setting, or a Key Vault reference as in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>), never in the repo or the Docker image.</li>
<li><strong>Read access is granted to a group</strong> (with built-in roles such as <em>Monitoring Reader</em> and <em>Log Analytics Reader</em>), not to individuals. Interns usually get read-only.</li>
<li><strong>Sampling and the daily cap are approved by the team lead</strong>; budget alerts (lesson 1.4) and operational alerts in <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a> are in place.</li>
<li>Outsourcing clients often ask: "which request caused the error at 09:20 yesterday?" — the answer lives in <code>OperationId</code>.</li>
</ul>

<h3>How does cuongthai.com do this today, and when is it worth it?</h3>
<p>cuongthai.com runs Docker Compose on one VPS: logs are in <code>docker logs</code>, enough to read on the spot; to find one specific request you must match timestamps and guess. This does <em>not yet</em> need Application Insights while there is one person, one machine and a few dozen log lines a minute. It becomes worth it when: two or more services call each other (Next.js calls Express, Express calls another service) and you truly need to know which step is slow; when several people operate the system; or when the client requires Azure. The OpenTelemetry you learned in Observability 6.2 carries over to Azure almost untouched: only the place that receives the data differs.</p>

<h3>Interviewers will ask</h3>
<ol>
<li><strong>(Intern/fresher)</strong> "How do request, dependency and exception differ in Application Insights?" <em>Sample answer:</em> a request is a call arriving at my application, a dependency is a call my application sends out (database, another API), an exception is a recorded error; all three share <code>OperationId</code> so they can be joined. <em>Follow-up:</em> "Why a 502 request with no exception?" — the dependency returned an error rather than throwing. <em>Common mistake:</em> saying you only need the exceptions table.</li>
<li><strong>(Intern/fresher)</strong> "How do you attach Application Insights to a Node app and a Spring Boot app?" <em>Sample answer:</em> Node uses Microsoft's OpenTelemetry distro, loaded before the app; Spring Boot attaches the Java agent with <code>-javaagent</code>; both receive the connection string through an environment variable. <em>Follow-up:</em> "Why load it first?" — so libraries get hooked for measuring. <em>Common mistake:</em> writing the connection string in code.</li>
<li><strong>(1–2 years)</strong> "Two services call each other — how do you see them as one chain?" <em>Sample answer:</em> pass <code>traceparent</code> (W3C Trace Context), use the same Application Insights, give the services different role names. <em>Follow-up:</em> "What if there is a queue between them?" — see <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Background jobs 9.2</a>. <em>Common mistake:</em> forgetting the role names so both services collapse into one node.</li>
<li><strong>(3+ years)</strong> "Design sampling for a busy API so cost stays under control yet rare errors can still be diagnosed." <em>Sample answer:</em> decide by trace id; choose fixed ratio or rate limit according to the goal; metrics are not sampled so counts stay correct; consider keeping failed traces separately; watch ingested volume with the <code>Usage</code> table. <em>Follow-up:</em> "What harm does a limit of five traces per second do when load grows?" — the kept share drops. <em>Common mistake:</em> counting requests from a sampled table.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/azd-7-2-app-insights/02-trace-mo-phong.mjs</code> (or retype it from the lesson) with Node 22+; change room 13 to room 14 in the line that throws the exception and watch how the exception row changes.</li>
<li>Run <code>03-kql-mo-phong.mjs</code>, then edit query 3 to sort by <code>n</code> instead of <code>max_ms</code>.</li>
<li>Run <code>04-lay-mau.mjs</code>, change <code>RPS</code> from 20 to 40 and predict first how many traces the "5 traces/second limit" mode keeps (answer: still 300).</li>
<li>If you have an Azure account: do the lab above and run the cleanup command.</li>
</ol><p><strong>Done when:</strong> (a) you can explain why room 21 is a 502 request yet <code>AppExceptions</code> has no row for it; (b) in step 3 the kept traces stay 300 while the kept share drops; (c) if you did the lab: <code>az group exists</code> prints <code>false</code> after cleanup.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Application Insights</span><span class="v">The part of Azure Monitor that measures requests, dependencies and exceptions from application code; data lands in the workspace.</span></div>
<div class="kv"><span class="k">Telemetry</span><span class="v">Data the application sends back by itself: spans, logs, metrics.</span></div>
<div class="kv"><span class="k">OperationId</span><span class="v">Same meaning as trace id; joins request, dependency and exception.</span></div>
<div class="kv"><span class="k">Cloud role name</span><span class="v">The service name shown on the Application map; the <code>AppRoleName</code> column.</span></div>
<div class="kv"><span class="k">Sampling</span><span class="v">Keeping only part of the traces to cut ingestion cost.</span></div>
<div class="kv"><span class="k">Java agent</span><span class="v">A JAR attached to the JVM with <code>-javaagent</code>, measuring without code changes.</span></div>
<div class="kv"><span class="k">Connection string</span><span class="v">The string telling the SDK where to send telemetry; passed through an environment variable.</span></div>
<div class="kv"><span class="k">Distro</span><span class="v">Microsoft's OpenTelemetry bundle preconfigured for Azure Monitor.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Application Insights measures inside the application; data lands in the tables <code>AppRequests</code>, <code>AppDependencies</code>, <code>AppExceptions</code>, <code>AppTraces</code> of the workspace from 7.1.</li>
<li>A SERVER span becomes a request, a CLIENT span (and a hand-written INTERNAL span) a dependency, an exception event an exception; <code>OperationId</code> joins all three.</li>
<li>Node: <code>@microsoft/opentelemetry</code> loaded before the app with <code>--import</code>; Spring Boot: the Java agent with <code>-javaagent</code>; the connection string always comes through an environment variable.</li>
<li>Give each service a role name so the Application map separates the nodes; pass <code>traceparent</code> between services.</li>
<li>A failed request may have no exception: look at dependencies too, joined by <code>OperationId</code>.</li>
<li>Sampling decides by trace id; rate limiting keeps a fixed number of traces so the kept share falls as load grows; sensitive data must stay out of <code>Data</code> and error messages.</li>
</ul>

<p>📌 Further reading — official documentation:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Enable Azure Monitor OpenTelemetry (Node, Java…)</span><span class="lc-sub">The attach guide: package names, Node/Java versions, connection string; read it again whenever versions change.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-sampling" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry sampling in Azure Monitor</span><span class="lc-sub">Fixed ratio and rate-limited, and the current defaults.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor — documentation</span><span class="lc-sub">Overview of Application Insights, Log Analytics and the pricing page.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">The official table mapping X-Ray/CloudWatch to Application Insights/Azure Monitor.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — command reference</span><span class="lc-sub">Look up <code>az monitor app-insights</code> and <code>az webapp config appsettings</code> for your CLI version.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Application Insights</span>
<h2>Đo từ bên trong ứng dụng: Application Insights ghi mỗi request, mỗi lời gọi đi tiếp và mỗi exception vào cùng một chuỗi theo dõi — Node và Spring Boot gắn bằng OpenTelemetry</h2>
<p class="lead">Bài 7.1 cho bạn kho log và ngôn ngữ KQL. Bài này trả lời câu hỏi tiếp theo: <em>request nào của người dùng chậm hoặc hỏng, và nó chậm ở khâu nào?</em> Học xong bạn làm được: phân biệt <strong>request</strong> (yêu cầu vào), <strong>dependency</strong> (lời gọi đi ra: CSDL, API khác) và <strong>exception</strong> (ngoại lệ); gắn Application Insights vào một app <strong>Node</strong> và một app <strong>Spring Boot</strong> bằng OpenTelemetry (không sửa logic nghiệp vụ); đặt <strong>cloud role name</strong> (tên vai trò) để hai dịch vụ hiện thành hai nút trên bản đồ; hỏi dữ liệu bằng KQL theo <code>OperationId</code>; và chọn <strong>lấy mẫu</strong> (sampling) để hoá đơn không phình.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-6-2-otel-trong-node">Observability 6.2 — OpenTelemetry trong Node</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">3.4 — W3C Trace Context</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-5-opentelemetry-trace">Node.js 15.5 — Trace</a>: một <strong>span</strong> là một khoảng thời gian có cha; nhiều span cùng <code>trace id</code> hợp thành một <strong>trace</strong>; header <code>traceparent</code> chuyển trace id từ dịch vụ này sang dịch vụ khác. Bài này <strong>không</strong> dạy lại những điều đó — nó chỉ cho thấy Azure đặt tên, lưu và tính tiền cùng các thứ ấy <em>khác</em> đi thế nào.</p></div>

<p>Trong khoá này: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> dạy workspace và KQL (lab của bài này tạo một workspace mới cùng kiểu, không giả định workspace cũ còn tồn tại); <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a> dạy App Service nơi ta đặt biến môi trường; <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> dạy ngân sách. Ngay sau bài này: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 — cảnh báo</a> sẽ dựng trên chính các truy vấn bạn viết hôm nay.</p>

<h3>Tuần đầu thực tập: "trang đặt phòng thỉnh thoảng chậm, thỉnh thoảng lỗi 500" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án outsourcing. Khách nhắn: "Có người đặt phòng bị chờ hơn một giây, có người nhận lỗi 500. Ở đâu?" Hệ thống gồm một API Node (<code>labflow-api</code>) gọi một dịch vụ Spring Boot (<code>labflow-stock</code>) và một CSDL. Log của bài 7.1 cho bạn từng dòng, nhưng <em>dòng nào thuộc về cùng một lần bấm của người dùng</em>? Bài này gắn một sợi chỉ xuyên suốt, rồi bạn lần theo sợi chỉ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Application Insights là gì, nằm ở đâu trong Azure Monitor</div><div class="lz-nsub">Dữ liệu vào một Log Analytics workspace (cùng kiểu workspace ở 7.1), thành các bảng AppRequests / AppDependencies / AppExceptions</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ba loại bản ghi và sợi chỉ OperationId</div><div class="lz-nsub">Chạy thử: một request đi qua hai dịch vụ</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gắn vào Node, rồi vào Spring Boot</div><div class="lz-nsub">Thứ tự khởi tạo, chuỗi kết nối, tên vai trò</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi bằng KQL, rồi lấy mẫu</div><div class="lz-nsub">Tìm exception của đúng request hỏng; vì sao 100% dữ liệu không phải lúc nào cũng nên giữ</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lab trên tài khoản của bạn, và cuongthai.com</div><div class="lz-nsub">Chuỗi lệnh có dọn dẹp; khi nào một VPS với <code>docker logs</code> vẫn đủ</div></div></div>
</div>

<h3>Liên tưởng: phiếu theo dõi đơn hàng đi qua nhiều quầy</h3>
<p>Bạn gửi một bưu kiện. Quầy nhận ghi vào <strong>phiếu</strong> một <strong>mã vận đơn</strong>. Quầy nhận chuyển bưu kiện cho kho; kho gọi xe tải; mỗi chặng đều ghi lại <em>cùng mã vận đơn</em>, giờ bắt đầu, bao lâu, thành công hay không. Muốn biết bưu kiện chậm ở đâu, bạn không đọc từng sổ riêng của từng quầy — bạn tra <em>mã vận đơn</em>. Ở đây: <strong>request</strong> là việc quầy nhận được giao (một yêu cầu đến ứng dụng của bạn); <strong>dependency</strong> là việc quầy đó giao tiếp cho quầy khác (ứng dụng gọi CSDL hay API khác); <strong>exception</strong> là biên bản sự cố đính vào phiếu; <strong>OperationId</strong> là mã vận đơn.</p>

<h3>1. Application Insights nằm ở đâu trong Azure Monitor</h3>
<p>Application Insights là phần của <strong>Azure Monitor</strong> chuyên đo <em>bên trong ứng dụng</em> (loại việc người ta gọi là APM — giám sát hiệu năng ứng dụng). Ở 7.1 bạn đã có metric của nền tảng và log của tài nguyên; Application Insights thêm <strong>telemetry</strong> (dữ liệu đo từ xa) do chính mã của bạn phát ra. Khi tạo Application Insights, bạn <strong>nối nó vào một Log Analytics workspace</strong>; dữ liệu nằm trong các bảng có tiền tố <code>App</code> (<code>AppRequests</code>, <code>AppDependencies</code>, <code>AppExceptions</code>, <code>AppTraces</code>) — theo trang tham chiếu bảng của Microsoft, đọc ngày 10/12/2026. Nghĩa là KQL và cách cấp quyền đọc bạn học ở 7.1 áp dụng nguyên cho workspace này. Lab cuối bài tạo một workspace <em>mới</em> cùng kiểu (bài 7.1 có thể đã được dọn); nếu workspace của 7.1 còn, bỏ dòng <code>workspace create</code> và đặt <code>WS</code> bằng resource ID của nó — tham số <code>--workspace</code> nhận tên hoặc resource ID. <strong>Ingestion</strong> (nạp dữ liệu) là việc dữ liệu đi vào workspace; tiền tính chủ yếu theo lượng nạp.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã của bạn</span><span class="lz-v">Node (Express) · Spring Boot — phát span, log, exception</span></div>
<div class="lz-layer"><span class="lz-k">OpenTelemetry + bản "distro" của Microsoft</span><span class="lz-v">Thu thập tự động (HTTP, CSDL) và đóng gói gửi đi</span></div>
<div class="lz-layer"><span class="lz-k">Application Insights (chuỗi kết nối)</span><span class="lz-v">Cửa nhận dữ liệu + các màn: Application map, Failures, Performance, Live metrics, Search</span></div>
<div class="lz-layer"><span class="lz-k">Log Analytics workspace (bài 7.1)</span><span class="lz-v">Bảng AppRequests, AppDependencies, AppExceptions, AppTraces — hỏi bằng KQL, tính tiền theo lượng nạp</span></div>
</div>
<table>
<thead><tr><th>Việc cần làm</th><th>Bạn đã biết ở AWS</th><th>Ở Azure</th></tr></thead>
<tbody>
<tr><td>Theo dõi một request qua nhiều dịch vụ</td><td>AWS X-Ray (trace)</td><td>Application Insights (Application map, Search view)</td></tr>
<tr><td>Kho log để hỏi</td><td>CloudWatch Logs + Logs Insights</td><td>Log Analytics workspace + KQL (bài 7.1)</td></tr>
<tr><td>Số đo theo thời gian</td><td>CloudWatch Metrics</td><td>Azure Monitor Metrics</td></tr>
</tbody>
</table>
<p>Hai cột đầu chỉ <em>gần giống</em>, không 1–1: X-Ray chỉ là trace, còn Application Insights gom cả request, dependency, exception và log vào một chỗ. Bảng chính thức: <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services comparison</a>.</p>

<h3>2. Ba loại bản ghi: request, dependency, exception</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Request (yêu cầu vào)</span><span class="v">Một lần ứng dụng của bạn <em>được gọi</em> — thường là một request HTTP. Bảng <code>AppRequests</code>: <code>Name</code>, <code>Success</code>, <code>ResultCode</code>, <code>DurationMs</code>, <code>OperationId</code>.</span></div>
<div class="kv"><span class="k">Dependency (lời gọi đi ra)</span><span class="v">Một lần ứng dụng <em>gọi ra ngoài</em>: CSDL, HTTP tới dịch vụ khác. Bảng <code>AppDependencies</code>: thêm <code>DependencyType</code>, <code>Target</code>, <code>Data</code> (câu SQL hoặc URL).</span></div>
<div class="kv"><span class="k">Exception (ngoại lệ)</span><span class="v">Một lỗi được ghi lại kèm ngăn xếp. Bảng <code>AppExceptions</code>: <code>ExceptionType</code>, <code>OuterMessage</code>, <code>OperationId</code>. Không có <code>DurationMs</code> hay <code>Success</code>.</span></div>
<div class="kv"><span class="k">Trace/log (dòng log)</span><span class="v">Bảng <code>AppTraces</code>: <code>Message</code>, <code>SeverityLevel</code>. Đừng nhầm với "trace" phân tán.</span></div>
</div>
<p>Cả bốn bảng đều có <code>OperationId</code> (cùng nghĩa với trace id), <code>ParentId</code> và <code>AppRoleName</code> (tên vai trò, xem phần 5). Tên cột đã đối chiếu với trang tham chiếu bảng của Microsoft ngày 10/12/2026.</p>
<p>Với OpenTelemetry, bạn không gọi "ghi request", "ghi dependency" bằng tay. Bạn có <strong>span</strong>; bộ xuất dữ liệu của Azure Monitor <em>đổi</em> span thành bản ghi theo loại: span <strong>máy chủ</strong> (<code>SERVER</code>, do ai đó gọi vào bạn) thành request; span <strong>máy khách</strong> (<code>CLIENT</code>, bạn gọi ra) thành dependency; sự kiện <code>exception</code> trên span thành exception (quy tắc exception là đại ý, tôi chưa đối chiếu trang nào). Còn span <strong>nội bộ</strong> (<code>INTERNAL</code>, span bạn tự viết như <code>tinh-gia-phong</code> trong <code>server.mjs</code>) thì sao? Theo trang <code>opentelemetry-add-modify</code> của Microsoft (đọc 10/12/2026), ở .NET: CLIENT, PRODUCER và INTERNAL thành dependency, SERVER và CONSUMER thành request; ở Java và Python, span tự viết mặc định vào <code>AppDependencies</code> với <code>DependencyType</code> là <code>InProc</code>. Trang không nêu riêng cho Node, nên đừng ngạc nhiên nếu span tự viết của bạn hiện thành một dòng "lạ" kiểu <code>InProc</code> trong <code>AppDependencies</code> — đó chỉ là span nội bộ, không phải lời gọi ra ngoài; bạn kiểm ở lab bằng KQL. Chương trình mô phỏng bên dưới chỉ dựng SERVER và CLIENT.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Span SERVER</span><span class="lz-t">→ AppRequests</span><span class="lz-d">Ai đó gọi vào dịch vụ của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Span CLIENT</span><span class="lz-t">→ AppDependencies</span><span class="lz-d">Bạn gọi CSDL hoặc dịch vụ khác.</span></div>
<div class="lz-step"><span class="lz-k">Span INTERNAL (tự viết)</span><span class="lz-t">→ AppDependencies (.NET; Java/Python: InProc)</span><span class="lz-d">Không phải lời gọi ra ngoài — chỉ là một đoạn việc bạn đo.</span></div>
<div class="lz-step"><span class="lz-k">Sự kiện exception</span><span class="lz-t">→ AppExceptions</span><span class="lz-d">Gắn vào span đang chạy khi lỗi xảy ra.</span></div>
<div class="lz-step"><span class="lz-k">Cùng trace id</span><span class="lz-t">→ cùng OperationId</span><span class="lz-d">Sợi chỉ nối ba bảng lại.</span></div>
</div>

<h3>Chạy thử 1 — một request đi qua hai dịch vụ (mô phỏng, nhìn thấy sợi chỉ)</h3>
<p>Chương trình <code>02-trace-mo-phong.mjs</code> dựng hai dịch vụ <code>node:http</code> thật trên 127.0.0.1 (cổng 20450 và 20451). <code>labflow-api</code> nhận <code>GET /api/rooms/:id</code>, hỏi một "CSDL" giả, rồi gọi <code>labflow-stock</code> kèm header <code>traceparent</code>. Mỗi bước ghi một span bằng tay, rồi chương trình ánh xạ span thành ba bảng. Phòng 13 ném exception; phòng 21 làm dịch vụ stock trả 503; phòng 7 có truy vấn chậm có chủ ý (120 ms). <strong>Đây là mô phỏng</strong>: không có Azure, không có SDK thật; nó giữ đúng ý "SERVER → request, CLIENT → dependency, exception → AppExceptions, trace id → OperationId" và bỏ qua mọi việc còn lại (lô gửi, thử lại, lấy mẫu).</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure Monitor thật). Hai dịch vụ node:http thật trên 127.0.0.1 gửi header traceparent (W3C Trace Context)
// cho nhau; mỗi bước ta ghi một "span" bằng tay rồi ánh xạ sang ba bảng App* theo ĐẠI Ý quy tắc của exporter:
// span SERVER -&gt; AppRequests, span CLIENT -&gt; AppDependencies, sự kiện exception -&gt; AppExceptions.
import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const hex = (n) =&gt; randomBytes(n).toString('hex');
const spans = [];
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const TP = /^00-([0-9a-f]{32})-([0-9a-f]{16})-0[01]$/;
const open = (o) =&gt; ({ ...o, spanId: hex(8), t0: performance.now(), events: [], status: 'OK', code: '' });
const close = (s) =&gt; { s.ms = Math.round(performance.now() - s.t0); spans.push(s); };

async function api(req, res) {
  const m = /^&#92;/api&#92;/rooms&#92;/(&#92;d+)$/.exec(req.url);
  const inc = TP.exec(req.headers.traceparent ?? '');
  const srv = open({ service: 'labflow-api', kind: 'SERVER', name: 'GET /api/rooms/:id', traceId: inc?.[1] ?? hex(16), parentId: inc?.[2] ?? '' });
  const id = Number(m[1]);
  try {
    const db = open({ service: 'labflow-api', kind: 'CLIENT', name: 'SELECT rooms', traceId: srv.traceId, parentId: srv.spanId, target: 'postgres:5432/labflow', type: 'postgresql', data: 'SELECT * FROM rooms WHERE id = $1' });
    await sleep(id === 7 ? 120 : 15);
    db.code = '0'; close(db);
    if (id === 13) throw new Error('room 13 has no layout');
    const st = open({ service: 'labflow-api', kind: 'CLIENT', name: 'GET /stock', traceId: srv.traceId, parentId: srv.spanId, target: '127.0.0.1:20451', type: 'HTTP', data: 'http://127.0.0.1:20451/stock?room=' + id });
    const r = await fetch(st.data, { headers: { traceparent: &#96;00-&#36;{srv.traceId}-&#36;{st.spanId}-01&#96; } });
    st.code = String(r.status); st.status = r.status &gt;= 400 ? 'ERROR' : 'OK'; close(st);
    srv.code = r.status &gt;= 400 ? '502' : '200'; srv.status = r.status &gt;= 400 ? 'ERROR' : 'OK';
  } catch (e) {
    srv.events.push({ type: 'Error', message: e.message });
    srv.code = '500'; srv.status = 'ERROR';
  }
  res.writeHead(Number(srv.code)).end(srv.code); close(srv);
}
async function stock(req, res) {
  const inc = TP.exec(req.headers.traceparent ?? '');
  const srv = open({ service: 'labflow-stock', kind: 'SERVER', name: 'GET /stock', traceId: inc?.[1] ?? hex(16), parentId: inc?.[2] ?? '' });
  await sleep(10);
  const bad = req.url.endsWith('room=21');
  srv.code = bad ? '503' : '200'; srv.status = bad ? 'ERROR' : 'OK';
  res.writeHead(Number(srv.code)).end(); close(srv);
}
const servers = [[20450, api], [20451, stock]].map(([p, h]) =&gt; http.createServer((q, s) =&gt; h(q, s)).listen(p, '127.0.0.1'));
const timer = setTimeout(() =&gt; process.exit(2), 15000);
try {
  for (const id of [1, 2, 7, 13, 21]) await fetch('http://127.0.0.1:20450/api/rooms/' + id);
} finally {
  clearTimeout(timer);
  await Promise.all(servers.map((s) =&gt; new Promise((r) =&gt; s.close(r))));
}

const AppRequests = spans.filter((s) =&gt; s.kind === 'SERVER').map((s) =&gt; ({ Name: s.name, Success: s.status !== 'ERROR', ResultCode: s.code, DurationMs: s.ms, OperationId: s.traceId, Id: s.spanId, ParentId: s.parentId, AppRoleName: s.service }));
const AppDependencies = spans.filter((s) =&gt; s.kind === 'CLIENT').map((s) =&gt; ({ Name: s.name, DependencyType: s.type, Target: s.target, Data: s.data, Success: s.status !== 'ERROR', ResultCode: s.code, DurationMs: s.ms, OperationId: s.traceId, Id: s.spanId, ParentId: s.parentId, AppRoleName: s.service }));
const AppExceptions = spans.flatMap((s) =&gt; s.events.map((e) =&gt; ({ ExceptionType: e.type, OuterMessage: e.message, OperationId: s.traceId, ParentId: s.spanId, AppRoleName: s.service })));
writeFileSync(new URL('telemetry.json', import.meta.url), JSON.stringify({ AppRequests, AppDependencies, AppExceptions }, null, 1));

const op = (id) =&gt; id.slice(0, 6);   // rút gọn OperationId cho dễ nhìn (chỉ để in)
console.log('MÔ PHỎNG (không phải Azure Monitor thật) — ánh xạ span → bảng App* theo đại ý tài liệu OpenTelemetry của Azure Monitor');
console.log(&#96;&#92;nAppRequests (&#36;{AppRequests.length} dòng): role | name | code | ms | operation&#96;);
for (const r of AppRequests) console.log(&#96;  &#36;{r.AppRoleName.padEnd(14)} &#36;{r.Name.padEnd(20)} &#36;{r.ResultCode} &#36;{String(r.DurationMs).padStart(4)}  &#36;{op(r.OperationId)}  ok=&#36;{r.Success}&#96;);
console.log(&#96;&#92;nAppDependencies (&#36;{AppDependencies.length} dòng): type | target | code | ms | operation&#96;);
for (const d of AppDependencies) console.log(&#96;  &#36;{d.DependencyType.padEnd(11)} &#36;{d.Target.padEnd(22)} &#36;{d.ResultCode.padEnd(3)} &#36;{String(d.DurationMs).padStart(4)}  &#36;{op(d.OperationId)}  ok=&#36;{d.Success}&#96;);
console.log(&#96;&#92;nAppExceptions (&#36;{AppExceptions.length} dòng):&#96;);
for (const x of AppExceptions) console.log(&#96;  &#36;{x.ExceptionType}: &#36;{x.OuterMessage}  operation=&#36;{op(x.OperationId)}&#96;);
const nOp = new Set(spans.map((s) =&gt; s.traceId)).size;
console.log(&#96;&#92;n&#36;{spans.length} span, &#36;{nOp} OperationId khác nhau (5 request người dùng ⇒ 5 chuỗi; dịch vụ stock dùng lại OperationId của api nhờ header traceparent)&#96;);</code></pre>
<p>Chạy: <code>node chay/azd-7-2-app-insights/02-trace-mo-phong.mjs</code> (đo trên máy soạn macOS arm64, Node 26.8.1 — số mili-giây trên máy bạn sẽ khác, và mỗi lần chạy mỗi khác):</p>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — ánh xạ span → bảng App* theo đại ý tài liệu OpenTelemetry của Azure Monitor

AppRequests (9 dòng): role | name | code | ms | operation
  labflow-stock  GET /stock           200   12  e2625a  ok=true
  labflow-api    GET /api/rooms/:id   200   34  e2625a  ok=true
  labflow-stock  GET /stock           200   12  d827da  ok=true
  labflow-api    GET /api/rooms/:id   200   32  d827da  ok=true
  labflow-stock  GET /stock           200   12  af7ecf  ok=true
  labflow-api    GET /api/rooms/:id   200  137  af7ecf  ok=true
  labflow-api    GET /api/rooms/:id   500   16  38cc63  ok=false
  labflow-stock  GET /stock           503   12  7456b8  ok=false
  labflow-api    GET /api/rooms/:id   502   31  7456b8  ok=false

AppDependencies (9 dòng): type | target | code | ms | operation
  postgresql  postgres:5432/labflow  0     17  e2625a  ok=true
  HTTP        127.0.0.1:20451        200   16  e2625a  ok=true
  postgresql  postgres:5432/labflow  0     17  d827da  ok=true
  HTTP        127.0.0.1:20451        200   15  d827da  ok=true
  postgresql  postgres:5432/labflow  0    123  af7ecf  ok=true
  HTTP        127.0.0.1:20451        200   14  af7ecf  ok=true
  postgresql  postgres:5432/labflow  0     16  38cc63  ok=true
  postgresql  postgres:5432/labflow  0     17  7456b8  ok=true
  HTTP        127.0.0.1:20451        503   14  7456b8  ok=false

AppExceptions (1 dòng):
  Error: room 13 has no layout  operation=38cc63

18 span, 5 OperationId khác nhau (5 request người dùng ⇒ 5 chuỗi; dịch vụ stock dùng lại OperationId của api nhờ header traceparent)</div>
<p>Đọc kết quả: phòng 7 (OperationId <code>af7ecf</code>) có dependency <code>postgresql</code> chậm 123 ms — request vẫn <code>200</code>, người dùng chỉ thấy chậm. Phòng 13 (<code>38cc63</code>) có đúng một exception và <em>không</em> có dependency gọi stock. Phòng 21 (<code>7456b8</code>) <strong>không có exception nào</strong> nhưng request là <code>502</code> vì dependency HTTP trả <code>503</code> — lỗi nằm ở dịch vụ khác. Và <code>labflow-stock</code> dùng lại OperationId của <code>labflow-api</code>: đó chính là tác dụng của <code>traceparent</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ nhìn bảng exception để tìm "request lỗi".</strong> Request <code>502</code> của phòng 21 không có dòng nào trong <code>AppExceptions</code>: lỗi là một dependency trả mã 503 chứ không phải ngoại lệ bị ném. Tìm lỗi phải nhìn cả <code>AppRequests</code> (<code>Success == false</code>) lẫn <code>AppDependencies</code>, nối bằng <code>OperationId</code>.</p></div>

<h3>3. Gắn vào app Node bằng OpenTelemetry</h3>
<p>Từ trang hướng dẫn của Microsoft (cập nhật 09/10/2026, đọc ngày 10/12/2026): gói là <code>@microsoft/opentelemetry</code> (cài bằng <code>npm install @microsoft/opentelemetry</code>), yêu cầu <strong>Node 22 trở lên</strong>, hàm khởi tạo là <code>useMicrosoftOpenTelemetry</code>. <strong>ESM</strong> là kiểu module <code>import</code>/<code>export</code> của JavaScript (khác <code>require</code> của CommonJS), tệp đuôi <code>.mjs</code> hoặc <code>package.json</code> có <code>"type": "module"</code>; cờ <code>--import</code> của Node chỉ dùng cho ESM theo cách này. Với ESM, bạn tạo tệp khởi động <code>telemetry.mjs</code> và nạp nó <strong>trước</strong> ứng dụng bằng <code>node --import ./telemetry.mjs server.mjs</code>.</p>
<pre><code class="language-javascript">// Nạp TRƯỚC mọi thư viện khác: node --import ./telemetry.mjs server.mjs
// Cần: npm install @microsoft/opentelemetry @opentelemetry/resources   (Node 22+)
import "@microsoft/opentelemetry/loader";
import { useMicrosoftOpenTelemetry } from "@microsoft/opentelemetry";
import { resourceFromAttributes } from "@opentelemetry/resources";

useMicrosoftOpenTelemetry({
  // Tên vai trò (cloud role name) đến từ resource. Trang Microsoft đặt resource trong mã
  // và đọc OTEL_SERVICE_NAME ở đây; KHÔNG giả định distro tự đọc biến này.
  resource: resourceFromAttributes({
    "service.name": process.env.OTEL_SERVICE_NAME || "labflow-api",
  }),
  azureMonitor: {
    azureMonitorExporterOptions: {
      // KHÔNG viết chuỗi kết nối vào mã; lấy từ biến môi trường (App Service: App setting)
      connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING,
    },
  },
  // lấy mẫu: 0 = tắt kiểu "giới hạn tốc độ", dùng tỉ lệ cố định: SAMPLING_RATIO, không đặt thì 10%
  samplingRatio: Number(process.env.SAMPLING_RATIO || 0.1),
  tracesPerSecond: 0,
});</code></pre>
<p>Ba chi tiết: (0) tên vai trò: trang Microsoft đặt <code>resource</code> ngay trong mã (<code>resourceFromAttributes</code> với <code>service.name</code>, gói <code>@opentelemetry/resources</code>) và <em>chính mã mẫu</em> đọc <code>OTEL_SERVICE_NAME</code>; trang không nói distro tự đọc biến đó, nên <code>telemetry.mjs</code> cũng đọc nó rồi truyền vào <code>resource</code>, và lab đặt <code>OTEL_SERVICE_NAME=labflow-api</code>; (1) chuỗi kết nối đọc từ biến môi trường <code>APPLICATIONINSIGHTS_CONNECTION_STRING</code>, không viết vào mã; (2) <code>samplingRatio</code> và <code>tracesPerSecond</code> là khoá cấp cao của đối tượng cấu hình, đứng cùng cấp với <code>azureMonitor</code>. Mặc định của bản Node là lấy mẫu giới hạn tốc độ, năm trace mỗi giây; đặt <code>tracesPerSecond: 0</code> để dùng tỉ lệ cố định — xem phần 7.</p>
<p>Thêm một span tự viết và ghi exception dùng gói <code>@opentelemetry/api</code> (<code>npm install @opentelemetry/api</code>) — API chuẩn của OpenTelemetry, không dính tới Azure, nên mã này mang sang Jaeger hay Grafana (bài Observability 6.2) vẫn chạy:</p>
<pre><code class="language-javascript">// Máy chủ mẫu có một span tự viết và ghi exception. Cần: npm install @opentelemetry/api
// GET /room/13 -&gt; lỗi 500 có exception; đường dẫn khác -&gt; 200.
import http from "node:http";
import { trace, SpanStatusCode } from "@opentelemetry/api";

const tracer = trace.getTracer("labflow-api");

http
  .createServer(async (req, res) =&gt; {
    await tracer.startActiveSpan("tinh-gia-phong", async (span) =&gt; {
      try {
        const id = Number(req.url.split("/").pop()) || 0;
        span.setAttribute("room.id", id);
        if (id === 13) throw new Error("room 13 has no layout");
        res.writeHead(200).end("ok");
      } catch (err) {
        span.recordException(err);
        span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
        res.writeHead(500).end("loi");
      } finally {
        span.end();
      }
    });
  })
  // App Service Linux đặt cổng qua biến PORT
  .listen(process.env.PORT || 3000);</code></pre>
<p><code>recordException</code> gắn exception vào span; <code>setStatus</code> với <code>SpanStatusCode.ERROR</code> đánh dấu span lỗi. Hai tệp trên không chạy trong bài (cần gói npm và một resource Application Insights thật); phần chạy thật ở đây là kiểm cú pháp, cùng với kiểm các tệp cấu hình ở phần sau:</p>
<div class="out">node --check telemetry.mjs: cú pháp hợp lệ
node --check server.mjs: cú pháp hợp lệ
applicationinsights.json: JSON hợp lệ, khoá cấp cao = role, sampling | role.name = labflow-stock | sampling.percentage = 10
có "InstrumentationKey=" viết cứng trong tệp nào không? không</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khởi tạo SAU khi nạp Express.</strong> Nếu <code>import express</code> chạy trước <code>useMicrosoftOpenTelemetry</code>, thư viện đã nạp xong mà chưa được "móc" đo đạc, và bạn thấy <em>không có request nào</em> trong Application Insights dù app chạy bình thường. Luôn nạp tệp telemetry trước (<code>--import</code>), và kiểm bằng cách gửi một request rồi chờ vài phút xem <code>AppRequests</code> có dòng không.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm theo bài hướng dẫn cũ trên mạng.</strong> Nhiều bài blog dùng gói <code>@azure/monitor-opentelemetry</code> và hàm <code>useAzureMonitor</code>; trang hiện hành của Microsoft (09/10/2026) dùng <code>@microsoft/opentelemetry</code> và <code>useMicrosoftOpenTelemetry</code>, gọi bản cũ là tên cũ ("Azure Monitor OpenTelemetry Distro") và nói đừng khởi tạo hai bản trong cùng một ứng dụng. Khi gặp mã cũ: đọc trang chính thức trước, đừng trộn.</p></div>

<h3>4. Gắn vào Spring Boot: một tệp JAR, không sửa mã</h3>
<p>Với Java, Microsoft cung cấp <strong>Java agent</strong> (một tệp JAR gắn vào JVM — máy ảo Java chạy mã Java — lúc khởi động). Phiên bản trên trang tài liệu đọc ngày 10/12/2026 là <code>3.7.9</code>; yêu cầu Java 8 trở lên; trang ghi "không cần sửa mã". Bạn thêm cờ <code>-javaagent:đường-dẫn/applicationinsights-agent-3.7.9.jar</code> trước <code>-jar</code>. Trong Docker (đây là <code>Dockerfile.spring</code> mẫu, không chạy trong bài — máy soạn không dùng Docker):</p>
<pre><code class="language-text">FROM eclipse-temurin:21-jre
WORKDIR /app
ADD https://github.com/microsoft/ApplicationInsights-Java/releases/download/3.7.9/applicationinsights-agent-3.7.9.jar /app/applicationinsights-agent-3.7.9.jar
COPY applicationinsights.json /app/applicationinsights.json
COPY target/labflow-stock.jar /app/app.jar
# chuỗi kết nối KHÔNG nằm trong ảnh: truyền lúc chạy qua APPLICATIONINSIGHTS_CONNECTION_STRING
ENTRYPOINT ["java", "-javaagent:/app/applicationinsights-agent-3.7.9.jar", "-jar", "/app/app.jar"]</code></pre>
<p>Tệp <code>applicationinsights.json</code> nằm cùng thư mục với JAR agent (đúng chỗ trang hướng dẫn nói) và đặt tên vai trò cùng lấy mẫu:</p>
<pre><code class="language-json">{
  "role": { "name": "labflow-stock" },
  "sampling": { "percentage": 10 }
}</code></pre>
<p>Khoá <code>role.name</code> và <code>sampling.percentage</code> có trên trang cấu hình Java standalone (cập nhật 19/08/2026). Nếu bạn muốn một biến môi trường thay vì tệp: <code>APPLICATIONINSIGHTS_ROLE_NAME</code> cho tên vai trò, <code>APPLICATIONINSIGHTS_SAMPLING_PERCENTAGE</code> cho phần trăm. Với Spring Boot còn hai cách khác mà trang tài liệu nêu: gắn agent <em>bằng mã</em> (gọi <code>ApplicationInsights.attach()</code> ở dòng đầu của <code>main</code> với gói <code>applicationinsights-runtime-attach</code>), hoặc dùng bản "Spring Boot native" với <code>applicationinsights.connection.string</code> và <code>spring.application.name</code> trong <code>application.properties</code> — hai cách này bạn tự đọc trang <code>java-spring-boot</code> trước khi dùng, vì chúng có ràng buộc riêng (ví dụ lời gọi <code>attach()</code> phải ở đầu <code>main</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhét chuỗi kết nối vào ảnh Docker.</strong> Dòng <code>ENV APPLICATIONINSIGHTS_CONNECTION_STRING=...</code> trong Dockerfile làm chuỗi nằm trong mọi lớp ảnh và ai kéo ảnh về cũng đọc được. Chuỗi kết nối là định danh nơi nhận telemetry của bạn; coi nó như cấu hình nhạy cảm. Trang <code>azure-ad-authentication</code> của Microsoft (đọc 10/12/2026) nói xác thực Microsoft Entra bảo đảm chỉ telemetry đã xác thực được nạp, và có thuộc tính <code>DisableLocalAuth</code> để buộc dùng Entra cho mọi truy cập; trang không mô tả thẳng chuyện gì xảy ra khi chưa bật, nên tôi không khẳng định thêm. Truyền nó lúc chạy: App setting trên App Service, hoặc secret trong Kubernetes.</p></div>

<h3>5. Tên vai trò và bản đồ ứng dụng</h3>
<p>Trong Application Insights, mỗi dịch vụ có một <strong>cloud role name</strong> (tên vai trò trên đám mây) — cột <code>AppRoleName</code> bạn đã thấy ở trên. Nếu bạn không đặt, theo trang cấu hình Java, mặc định (với Java) nó là tên của chính resource Application Insights — hai dịch vụ dùng chung một resource sẽ trộn thành <em>một</em> nút; trang Microsoft cũng yêu cầu đặt tên khi có từ hai dịch vụ gửi vào cùng một resource. Với Node trang không nêu giá trị mặc định, nên đừng chờ một nút có tên đẹp nếu chưa đặt. Đặt rõ:</p>
<table>
<thead><tr><th>Ngôn ngữ</th><th>Đặt tên vai trò bằng</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>Node</td><td>Thuộc tính tài nguyên OpenTelemetry <code>service.name</code> (và <code>service.namespace</code> nếu có), tạo <code>resource</code> trong mã như <code>telemetry.mjs</code>; mẫu của trang đọc <code>OTEL_SERVICE_NAME</code> trong mã rồi truyền vào <code>resource</code></td><td>Không có <code>service.namespace</code> thì chỉ dùng <code>service.name</code></td></tr>
<tr><td>Java agent</td><td><code>role.name</code> trong <code>applicationinsights.json</code>, hoặc <code>APPLICATIONINSIGHTS_ROLE_NAME</code></td><td>Thứ tự ưu tiên: system property, rồi biến môi trường, rồi tệp</td></tr>
<tr><td>Spring Boot native</td><td><code>spring.application.name</code></td><td>Xem trang java-spring-boot</td></tr>
</tbody>
</table>
<p>Khi cả hai dịch vụ cùng gửi vào một resource Application Insights và truyền <code>traceparent</code> cho nhau (Node gọi Spring bằng HTTP), màn <strong>Application map</strong> vẽ hai nút nối bằng một mũi tên, mỗi nút hiện tỉ lệ lỗi và thời gian. Với một request hỏng, màn tìm kiếm giao dịch cho bạn dòng thời gian của cả chuỗi. Tên các màn (Application map, Live metrics, Search, Failures, Performance, Availability) lấy từ trang tổng quan Application Insights, đọc ngày 10/12/2026.</p>

<h3>6. Hỏi dữ liệu bằng KQL: sợi chỉ OperationId</h3>
<p>Dữ liệu thật nằm trong workspace nên bạn dùng KQL của 7.1. Chương trình <code>03-kql-mo-phong.mjs</code> chạy <em>phép tính tương đương</em> với bốn câu KQL trên chính dữ liệu của bước chạy thử (mô phỏng: nó không hiểu cú pháp KQL, chỉ in câu KQL cạnh kết quả tính bằng JavaScript; percentile theo kiểu nearest-rank). Đây là những câu bạn sẽ gõ thật ở lab:</p>
<div class="out">MÔ PHỎNG (không phải KQL thật) — phép tính tương đương, nearest-rank cho percentile

// Câu 1: request nào hỏng, theo dịch vụ?
AppRequests | summarize total=count(), failed=countif(Success == false), p95=percentile(DurationMs, 95) by AppRoleName
  labflow-stock  total=4 failed=1 p95=12
  labflow-api    total=5 failed=2 p95=137

// Câu 2: request hỏng + exception của CÙNG một OperationId
AppRequests | where Success == false and AppRoleName == "labflow-api"
| join kind=leftouter (AppExceptions) on OperationId | project OperationId, ResultCode, OuterMessage
  38cc63 500 room 13 has no layout
  7456b8 502 (không có exception — lỗi nằm ở dependency)

// Câu 3: dependency nào chậm nhất?
AppDependencies | summarize max_ms=max(DurationMs), n=count() by DependencyType, Target | order by max_ms desc
  postgresql postgres:5432/labflow   max_ms=123 n=5
  HTTP 127.0.0.1:20451               max_ms=16 n=4

// Câu 4: dependency hỏng thuộc request nào?
AppDependencies | where Success == false | project OperationId, Target, ResultCode
  7456b8 127.0.0.1:20451 503</div>
<p>Hãy nhìn câu 2: <code>join</code> theo <code>OperationId</code> là kỹ thuật dùng nhiều nhất. Request <code>500</code> nối ra exception "room 13 has no layout"; request <code>502</code> không nối ra gì, nên bạn sang câu 4 và thấy dependency <code>127.0.0.1:20451</code> trả 503. Đó là cách một intern trả lời "lỗi ở đâu" trong năm phút.</p>
<p>Bốn câu trên chỉ là mô phỏng. Đây là hai câu KQL thật, bạn gõ ở trang Logs của workspace (chưa chạy trong bài — cần dữ liệu thật). Luôn mở đầu bằng <code>where TimeGenerated &gt; ago(1h)</code>: truy vấn chỉ đọc khoảng thời gian cần, nhanh hơn và không kéo cả lịch sử (một số gói bảng còn tính phí theo lượng dữ liệu truy vấn quét — tôi chưa đối chiếu trang giá, bạn kiểm trước khi dựa vào). Câu đầu so <code>count()</code> với <code>sum(ItemCount)</code> sau khi lấy mẫu; câu hai tìm các dòng <code>InProc</code> của span tự viết, và <code>take 10</code> giới hạn số dòng khi bạn chỉ muốn xem thử:</p>
<pre><code class="language-sql">AppRequests
| where TimeGenerated &gt; ago(1h)
| summarize rows = count(), real = sum(ItemCount) by ResultCode

AppDependencies
| where TimeGenerated &gt; ago(1h)
| where DependencyType == "InProc"
| take 10</code></pre>

<h3>7. Lấy mẫu: giữ đủ để chẩn đoán, không giữ đủ để phá sản</h3>
<p>Mọi span bạn gửi đều được <em>nạp</em> vào workspace và, như bài 7.1 đã nói, tiền nằm ở lượng nạp. <strong>Lấy mẫu</strong> (sampling) nghĩa là chỉ giữ một phần trace. Theo trang lấy mẫu của Microsoft (cập nhật 09/10/2026): bản distro cho Node/Python/.NET mặc định là <em>giới hạn tốc độ, năm trace mỗi giây</em>; có hai kiểu — <strong>tỉ lệ cố định</strong> (một số từ 0 đến 1) và <strong>giới hạn tốc độ</strong> (số trace tối đa mỗi giây). Java agent: mặc định khoảng năm request mỗi giây (từ bản 3.4.0). Số đo (metric) <em>không</em> bị lấy mẫu.</p>
<p>Chương trình <code>04-lay-mau.mjs</code> tính thật trên dữ liệu giả có hạt giống cố định (không phải thuật toán nội bộ của distro; chỉ minh hoạ hai điều). Tải giả định là 20 request mỗi giây trong 60 giây; mỗi request có 4 span.</p>
<div class="out">Tải giả định: 20 request/giây × 60 giây = 1200 trace, 4800 span

[Tỉ lệ cố định 0.1, quyết định theo traceId] giữ 116 trace = 464 span; trace đứt gãy: 0 (cùng traceId ⇒ cùng quyết định)
[Xúc xắc riêng từng span, SAI] trace còn đủ 4 span: 0; trace bị đứt (còn 1–3 span): 427; trace mất hẳn: 773
[Giới hạn 5 trace/giây] giữ 300 trace = 1200 span (mỗi giây đúng 5, bất kể tải)
[Tải ×5 = 100 request/giây] giữ vẫn 300 trace trên 6000 ⇒ tỉ lệ giữ 5.0% (còn ở tải 20/giây: 25.0%)</div>
<p>Hai bài học. <strong>Một:</strong> lấy mẫu phải quyết định theo <em>trace id</em> để cả chuỗi cùng giữ hoặc cùng bỏ; tung xúc xắc riêng cho từng span cho kết quả 0 trace đủ bộ trong ví dụ trên (427 trace đứt, 773 mất hẳn) — một biểu đồ thác với vài mẩu rời. <strong>Hai:</strong> giới hạn tốc độ giữ <em>số trace cố định</em> bất kể tải: khi tải tăng gấp năm, bạn vẫn giữ 300 trace nhưng chỉ còn 5% thay vì 25% — sự cố ngắn lúc cao điểm dễ lọt lưới. Chọn tỉ lệ cố định khi cần thống kê ổn định; chọn giới hạn tốc độ khi cần trần chi phí chắc chắn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật lấy mẫu rồi tin con số "số request".</strong> Khi giữ 10% trace, <code>count()</code> trên <code>AppRequests</code> không còn là tổng số request thật. Bảng có cột <code>ItemCount</code> cho mục đích này; muốn đếm đúng, dùng số học điều chỉnh (<code>sum(ItemCount)</code>) hoặc dùng metric (không bị lấy mẫu). Tôi chưa chạy được điều này trong bài (cần dữ liệu thật) — bạn tự kiểm ở lab: so <code>count()</code> với <code>sum(ItemCount)</code> sau khi bật lấy mẫu.</p></div>
<div class="callout warn"><p><strong>Hoá đơn bất ngờ — chưa có sự cố công khai kiểm được:</strong> tôi chưa tìm được một vụ có tên, có đường dẫn mở được để dẫn ở đây, nên đoạn sau là <em>tình huống giả định</em>, không phải chuyện có thật: một API đông khách, đặt lấy mẫu 100% "cho chắc", ghi cả câu SQL đầy đủ trong cột <code>Data</code>; cuối tháng workspace nạp nhiều hơn dự kiến nhiều lần. Điều kiểm được là lời Microsoft: trang <a href="https://learn.microsoft.com/en-us/troubleshoot/azure/azure-monitor/app-insights/telemetry/troubleshoot-high-data-ingestion" target="_blank" rel="noopener">xử lý nạp dữ liệu cao</a> (cập nhật 16/07/2026) nói hoá đơn Application Insights/Log Analytics tăng thường do nạp nhiều, ví dụ một thông điệp exception bị ghi quá dày hoặc một nhóm logger mới ghi quá nhiều; trang <a href="https://learn.microsoft.com/en-us/azure/azure-monitor/logs/daily-cap" target="_blank" rel="noopener">daily cap</a> nói <strong>daily cap</strong> (trần nạp mỗi ngày) dừng thu dữ liệu tính phí cho tới giờ đặt lại khi chạm ngưỡng, không dừng chính xác đúng ngưỡng (phần dư vẫn tính tiền), giờ đặt lại không chỉnh được, và Microsoft dặn dùng nó như lưới an toàn chứ không phải cách chính để giảm dữ liệu — vì chạm trần nghĩa là bạn mù. Phòng tránh: ngân sách như 1.4, cảnh báo khi nạp cao, daily cap làm lưới cuối, giữ lấy mẫu mặc định hoặc tỉ lệ nhỏ, đo bằng bảng <code>Usage</code> ở 7.1 sau một tuần, rồi mới chỉnh.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu / dữ liệu nhạy cảm:</strong> cột <code>Data</code> của dependency chứa câu SQL hoặc URL; <code>OuterMessage</code> của exception chứa thông điệp lỗi. Nếu code của bạn nối chuỗi lúc dựng câu SQL (<code>"... WHERE email = '" + email</code>), email người dùng đi vào kho telemetry, và mọi người có quyền đọc workspace đều thấy. Dùng tham số hoá (<code>$1</code> như trong demo), không đưa token/mật khẩu vào thông điệp lỗi, và hạn chế quyền đọc workspace theo bài 7.1.</p></div>

<h3>Lab trên tài khoản của bạn (cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>)</h3>
<p>Kiểm cú pháp tham số của Azure CLI 2.93.0 (chạy thật <code>--help</code> ở máy soạn, không đăng nhập; extension <code>application-insights</code> đã cài sẵn trong thư mục tạm của bài):</p>
<div class="out">az version → azure-cli 2.93.0

$ az monitor app-insights component create --help
  az monitor app-insights component create : Create a new Application Insights resource.
  --app -a [Required] : GUID, app name, or fully-qualified Azure resource name of Application Insights component. The application GUID may be
  --workspace : Name or resource ID of a log analytics workspace.
  --application-type : Type of application being monitored. Default: web.
  --kind -k : The kind of application that this component refers to, used to customize UI. This value is a freeform string, values should
  --location -l [Required] : Location. Values from: &#96;az account list-locations&#96;. You can configure the default location using &#96;az configure --defaults

$ az monitor app-insights component show --help
  az monitor app-insights component show : Get an Application Insights resource.
  --app -a : GUID, app name, or fully-qualified Azure resource name of Application Insights component. The application GUID may be acquired from the API
  --resource-group -g : Name of resource group. You can configure the default group using &#96;az configure --defaults group=&lt;name&gt;&#96;.

$ az monitor app-insights query --help
  az monitor app-insights query : Execute a query over data in your application.
  --apps -a : GUID, app name, or fully-qualified Azure resource name of Application Insights component. The application GUID may be
  --analytics-query [Required] : Query to execute over Application Insights data.
  --offset : Time offset of the query range, in ##d##h format. Default: 1h. Can be used with either --start-time or --end-time. If used with --start-time, then the end

$ az webapp config appsettings set --help
  az webapp config appsettings set : Set a web app's settings.
  --settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. See https://go.microsoft.com/fwlink/?linkid=2219923 for
  --slot-settings : Space-separated appsettings in KEY=VALUE format. Use @{file} to load from a file. Given setting are added to the configuration and marked as
  --slot -s : The name of the slot. Default to the productions slot if not specified.

$ az webapp deploy --help
  az webapp deploy : Deploys a provided artifact to Azure Web Apps.
  --src-path : Path of the artifact to be deployed. Ex: "myapp.zip" or "/myworkspace/apps/myapp.war".
  --type : Used to override the type of artifact being deployed. Allowed values: ear, jar, lib, startup, static, war, zip.</div>
<p>Chuỗi lệnh dưới đây tạo một workspace mới, Application Insights nối vào workspace, một web app Node, truyền chuỗi kết nối và tên vai trò bằng <strong>app setting</strong> (không viết vào mã), rồi triển khai mã. Cần Node 22+ và <code>zip</code> trên máy bạn, chạy trong thư mục chứa <code>package.json</code>, <code>telemetry.mjs</code>, <code>server.mjs</code>. Chạy từng đoạn, không chạy một mạch. Thêm <code>--output none</code> vì lệnh <code>appsettings set</code> có thể in lại JSON các setting, mà một setting là chuỗi kết nối. <code>SCM_DO_BUILD_DURING_DEPLOYMENT=true</code> bảo App Service chạy <code>npm install</code> khi nhận mã (nếu thiếu, thư mục <code>node_modules</code> không có và app không khởi động). Tệp <code>package.json</code> có <code>"type": "module"</code> và script <code>start</code> nạp telemetry trước app: Đã qua <code>shellcheck 0.11.0</code> không cảnh báo.</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "start": "node --import ./telemetry.mjs server.mjs" },
  "engines": { "node": "&gt;=22" }
}</code></pre>
<p>Chuỗi lệnh:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.2 — tạo workspace MỚI + Application Insights + web app Node. Chạy từng đoạn, KHÔNG chạy một mạch.
set -euo pipefail
RG="rg-labflow-7-2"
LOC="southeastasia"
WS="log-labflow"
AI="appi-labflow"
APP="app-labflow-&#36;{RANDOM}"   # tên web app phải duy nhất toàn cầu
RUNTIME="NODE:22-lts"          # kiểm danh sách thật bằng: az webapp list-runtimes --os linux
az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az extension add --name application-insights
az monitor log-analytics workspace create --resource-group "$RG" --workspace-name "$WS" --location "$LOC"
az monitor app-insights component create --app "$AI" --resource-group "$RG" --location "$LOC" &#92;
  --workspace "$WS" --application-type web
CS=$(az monitor app-insights component show --app "$AI" --resource-group "$RG" --query connectionString --output tsv)
az appservice plan create --name plan-labflow --resource-group "$RG" --sku B1 --is-linux
az webapp create --name "$APP" --resource-group "$RG" --plan plan-labflow --runtime "$RUNTIME"
# -o none: lệnh này có thể in lại JSON các setting, trong đó có chuỗi kết nối
az webapp config appsettings set --name "$APP" --resource-group "$RG" --output none --settings &#92;
  "APPLICATIONINSIGHTS_CONNECTION_STRING=$CS" "OTEL_SERVICE_NAME=labflow-api" "SAMPLING_RATIO=1" &#92;
  "SCM_DO_BUILD_DURING_DEPLOYMENT=true"

# Triển khai mã: thư mục có package.json, telemetry.mjs, server.mjs
npm install @microsoft/opentelemetry @opentelemetry/resources @opentelemetry/api
zip -r app.zip package.json telemetry.mjs server.mjs
az webapp deploy --name "$APP" --resource-group "$RG" --src-path app.zip --type zip
# Gửi vài request (cần "$APP" còn trong shell, hoặc thay bằng tên thật)
for i in 7 13 21; do curl -s -o /dev/null -w "%{http_code}&#92;n" "https://&#36;{APP}.azurewebsites.net/room/$i"; done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group create</code> trả JSON có <code>"provisioningState": "Succeeded"</code>; <code>component create</code> trả một resource có <code>connectionString</code> (chuỗi bắt đầu bằng <code>InstrumentationKey=</code>… — chuỗi này bạn không dán vào đâu công khai); <code>appsettings set</code> với <code>--output none</code> không in gì (nếu bỏ cờ, output có thể chứa chuỗi kết nối; khi chụp màn hình hãy thêm <code>--query "[?name=='OTEL_SERVICE_NAME']"</code> hoặc <code>-o none</code>). Sau bước triển khai, ba lệnh <code>curl</code> cuối lần lượt in <code>200</code>, <code>500</code> (phòng 13 cố ý ném exception), <code>200</code>. Gửi thêm vài request, chờ vài phút và chạy: <code>az monitor app-insights query --apps appi-labflow --resource-group rg-labflow-7-2 --analytics-query "requests | summarize count() by resultCode" --offset 1h</code> — cần thấy ít nhất một dòng có mã <code>200</code>. (Lệnh này hỏi qua resource Application Insights nên dùng tên bảng kiểu cũ <code>requests</code>, <code>resultCode</code>; ở trang Logs của workspace thì là <code>AppRequests</code>, <code>ResultCode</code>.) Lab đặt <code>SAMPLING_RATIO=1</code> để giữ mọi request; với 10% thì ba request gần như chắc chắn mất. Muốn thử lấy mẫu: đổi app setting đó thành <code>0.1</code>, gửi khoảng 200 request rồi so <code>count()</code> với <code>sum(ItemCount)</code>. <strong>Đạt khi:</strong> bạn thấy request của chính mình trong <code>AppRequests</code>, và Application map có nút tên <code>labflow-api</code> (giá trị <code>OTEL_SERVICE_NAME</code> bạn đặt); thêm một dòng <code>500</code> trong kết quả truy vấn và một dòng trong <code>AppExceptions</code> cho phòng 13. Dữ liệu có thể trễ vài phút; nếu trống hoàn toàn sau mười phút, kiểm lần lượt: biến <code>APPLICATIONINSIGHTS_CONNECTION_STRING</code> có trên app, <code>telemetry.mjs</code> được nạp trước, chuỗi kết nối không dư khoảng trắng. Chưa kiểm trực tiếp: App Service Linux chạy <code>npm start</code> khi có script <code>start</code> trong <code>package.json</code> — nếu app không khởi động, đặt lệnh khởi động tuỳ chỉnh (startup command) là <code>npm start</code> hoặc <code>node --import ./telemetry.mjs server.mjs</code>. Đừng vừa đặt <code>NODE_OPTIONS=--import</code> vừa dùng <code>start</code> kiểu này, vì telemetry sẽ bị nạp hai lần.</p></div>
<p>Lệnh dọn (<strong>bắt buộc</strong> khi xong, để không tốn tiền; App Service plan B1 tính tiền theo giờ khi còn tồn tại):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab: xoá cả resource group (Application Insights, workspace, App Service plan đi theo)
set -euo pipefail
az group delete --name "rg-labflow-7-2" --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau vài phút <code>az group exists --name rg-labflow-7-2</code> in ra <code>false</code>. <strong>Đạt khi:</strong> lệnh đó in ra <code>false</code> và trang Cost Management không còn tài nguyên mới của lab.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Một Application Insights cho mỗi môi trường</strong> (dev/staging/prod), nối vào workspace của môi trường đó; mọi tài nguyên có tag chủ sở hữu, môi trường, chi phí.</li>
<li><strong>Tên vai trò theo quy ước</strong> (ví dụ <code>tên-dự-án-api</code>) để Application map dễ đọc và truy vấn ổn định.</li>
<li><strong>Chuỗi kết nối nằm trong cấu hình</strong> (App setting, hoặc tham chiếu Key Vault như <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>), không vào repo, không vào ảnh Docker.</li>
<li><strong>Quyền đọc gán cho nhóm</strong> (có vai trò dựng sẵn như <em>Monitoring Reader</em> và <em>Log Analytics Reader</em>), không gán từng người. Intern thường chỉ được đọc.</li>
<li><strong>Lấy mẫu và daily cap do trưởng nhóm duyệt</strong>; có cảnh báo ngân sách (bài 1.4) và cảnh báo vận hành ở <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a>.</li>
<li>Khách outsourcing hay hỏi: "lỗi lúc 09:20 hôm qua là của request nào?" — câu trả lời nằm trong <code>OperationId</code>.</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS: log ở <code>docker logs</code>, đủ để đọc tại chỗ; tìm một request cụ thể thì phải đối chiếu giờ và đoán. Việc này <em>chưa cần</em> Application Insights khi chỉ có một người, một máy, vài chục dòng log mỗi phút. Nó đáng dùng khi: có từ hai dịch vụ gọi nhau (Next.js gọi Express, Express gọi dịch vụ khác) và bạn thật sự cần biết chậm ở khâu nào; khi có nhiều người vận hành; hoặc khi khách hàng bắt buộc dùng Azure. Phần OpenTelemetry bạn đã học ở Observability 6.2 mang sang Azure gần như nguyên vẹn: chỉ khác nơi nhận dữ liệu.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher)</strong> "Request, dependency và exception trong Application Insights khác nhau thế nào?" <em>Mẫu:</em> request là yêu cầu đến ứng dụng của mình, dependency là lời gọi ứng dụng gửi đi (CSDL, API khác), exception là lỗi ghi lại; cả ba chia sẻ <code>OperationId</code> nên nối được. <em>Đào sâu:</em> "Vì sao request 502 mà không có exception?" — dependency trả lỗi chứ không ném ngoại lệ. <em>Lỗi hay gặp:</em> nói chỉ cần xem bảng exception.</li>
<li><strong>(Intern/fresher)</strong> "Gắn Application Insights vào app Node và Spring Boot thế nào?" <em>Mẫu:</em> Node dùng distro OpenTelemetry của Microsoft, nạp trước app; Spring Boot gắn Java agent bằng <code>-javaagent</code>; cả hai nhận chuỗi kết nối qua biến môi trường. <em>Đào sâu:</em> "Vì sao nạp trước?" — để thư viện được móc đo đạc. <em>Lỗi hay gặp:</em> viết chuỗi kết nối vào mã.</li>
<li><strong>(1–2 năm)</strong> "Hai dịch vụ gọi nhau, làm sao thấy chúng là một chuỗi?" <em>Mẫu:</em> truyền <code>traceparent</code> (W3C Trace Context), cùng một Application Insights, đặt tên vai trò khác nhau. <em>Đào sâu:</em> "Nếu giữa hai dịch vụ có hàng đợi?" — bài <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Background jobs 9.2</a>. <em>Lỗi hay gặp:</em> quên tên vai trò nên hai dịch vụ dồn thành một nút.</li>
<li><strong>(3+ năm)</strong> "Thiết kế lấy mẫu cho một API đông khách để chi phí kiểm soát được mà vẫn chẩn đoán được lỗi hiếm." <em>Mẫu:</em> quyết định theo trace id; chọn tỉ lệ cố định hay giới hạn tốc độ dựa vào mục tiêu; metric không lấy mẫu để đếm đúng; cân nhắc giữ riêng trace lỗi; theo dõi lượng nạp bằng bảng <code>Usage</code>. <em>Đào sâu:</em> "Giới hạn năm trace mỗi giây có hại gì khi tải tăng?" — tỉ lệ giữ tụt. <em>Lỗi hay gặp:</em> đếm request từ bảng đã lấy mẫu.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/azd-7-2-app-insights/02-trace-mo-phong.mjs</code> (hoặc gõ lại từ bài) với Node 22+; đổi phòng 13 thành phòng 14 trong đoạn ném exception và xem dòng exception đổi thế nào.</li>
<li>Chạy <code>03-kql-mo-phong.mjs</code>, rồi sửa câu 3 để sắp theo <code>n</code> thay vì <code>max_ms</code>.</li>
<li>Chạy <code>04-lay-mau.mjs</code>, đổi <code>RPS</code> từ 20 thành 40 và dự đoán trước số trace giữ ở chế độ "giới hạn 5 trace/giây" (đáp án: vẫn 300).</li>
<li>Nếu có tài khoản Azure: làm lab ở trên và chạy lệnh dọn.</li>
</ol><p><strong>Đạt khi:</strong> (a) bạn giải thích được vì sao phòng 21 là request 502 mà <code>AppExceptions</code> không có dòng nào cho nó; (b) ở bước 3, số trace giữ vẫn 300 còn tỉ lệ giữ giảm; (c) nếu làm lab: <code>az group exists</code> in ra <code>false</code> sau khi dọn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Application Insights (giám sát bên trong ứng dụng)</span><span class="v">Phần của Azure Monitor đo request, dependency, exception từ mã ứng dụng; dữ liệu nằm trong workspace.</span></div>
<div class="kv"><span class="k">Telemetry (dữ liệu đo từ xa)</span><span class="v">Dữ liệu ứng dụng tự gửi về: span, log, metric.</span></div>
<div class="kv"><span class="k">OperationId (mã chuỗi thao tác)</span><span class="v">Cùng nghĩa trace id; nối request, dependency, exception.</span></div>
<div class="kv"><span class="k">Cloud role name (tên vai trò)</span><span class="v">Tên dịch vụ hiện trên Application map; cột <code>AppRoleName</code>.</span></div>
<div class="kv"><span class="k">Sampling (lấy mẫu)</span><span class="v">Chỉ giữ một phần trace để giảm chi phí nạp.</span></div>
<div class="kv"><span class="k">Java agent (tác tử Java)</span><span class="v">Tệp JAR gắn vào JVM bằng <code>-javaagent</code>, đo mà không sửa mã.</span></div>
<div class="kv"><span class="k">Connection string (chuỗi kết nối)</span><span class="v">Chuỗi cho biết gửi telemetry đi đâu; truyền qua biến môi trường.</span></div>
<div class="kv"><span class="k">Distro (bản đóng gói sẵn)</span><span class="v">Bộ OpenTelemetry của Microsoft đã cấu hình sẵn cho Azure Monitor.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Application Insights đo từ bên trong ứng dụng; dữ liệu vào bảng <code>AppRequests</code>, <code>AppDependencies</code>, <code>AppExceptions</code>, <code>AppTraces</code> của workspace ở 7.1.</li>
<li>Span SERVER thành request, span CLIENT (và span tự viết INTERNAL) thành dependency, sự kiện exception thành exception; <code>OperationId</code> nối cả ba.</li>
<li>Node: <code>@microsoft/opentelemetry</code> nạp trước app bằng <code>--import</code>; Spring Boot: Java agent bằng <code>-javaagent</code>; chuỗi kết nối luôn qua biến môi trường.</li>
<li>Đặt tên vai trò cho từng dịch vụ để Application map tách đúng nút; truyền <code>traceparent</code> giữa các dịch vụ.</li>
<li>Request lỗi có thể không có exception: nhìn cả dependency, nối bằng <code>OperationId</code>.</li>
<li>Lấy mẫu quyết định theo trace id; giới hạn tốc độ giữ số trace cố định nên tỉ lệ giữ tụt khi tải tăng; dữ liệu nhạy cảm không vào <code>Data</code> hay thông điệp lỗi.</li>
</ul>

<p>📌 Đọc thêm — tài liệu chính thức:</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bật Azure Monitor OpenTelemetry (Node, Java…)</span><span class="lc-sub">Trang hướng dẫn gắn: tên gói, phiên bản Node/Java, chuỗi kết nối; đọc để cập nhật khi phiên bản đổi.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-sampling" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Lấy mẫu OpenTelemetry trong Azure Monitor</span><span class="lc-sub">Tỉ lệ cố định và giới hạn tốc độ, mặc định hiện hành.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor — tài liệu</span><span class="lc-sub">Tổng quan Application Insights, Log Analytics và trang giá.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">Bảng đối chiếu chính thức X-Ray/CloudWatch ↔ Application Insights/Azure Monitor.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI — tham chiếu lệnh</span><span class="lc-sub">Tra <code>az monitor app-insights</code> và <code>az webapp config appsettings</code> cho đúng phiên bản.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Alerts, action groups and a first runbook|||7.3 — Cảnh báo, action group và runbook đầu tiên",
      slug: "azd-7-3-canh-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn loại cảnh báo metric/log/activity log, hiểu cửa sổ và tần suất chấm, dựng action group gửi email và webhook, rồi viết và diễn tập runbook đầu tiên khi App Service trả 5xx.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Alerts</span>
<h2>An alert is a promise to wake someone up: the rule measures, the action group calls a person, the runbook says what that person does at 3 a.m.</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 6:49 · 6:57</strong>, the video says: rule B reports recovery at 09:30 and rule C at 09:59.<br><strong>Correct:</strong> those times belong to the <strong>simulation</strong>, which switches to <code>Resolved</code> at the first check that passes. Real Azure waits for <strong>three consecutive checks</strong> that pass, so recovery comes later: about 2 minutes later for rule B, about 30 minutes later for rule C.</li></ul></div>
<p class="lead">Lesson 7.1 gave you a log store, lesson 7.2 gave you every request. But nobody stares at a screen all night. This lesson answers one question: <em>when App Service starts returning 5xx errors, <strong>who finds out first — you, or the customer?</strong></em> By the end you can: choose the right <strong>alert rule</strong> for each job; understand how the two knobs <strong>window size</strong> (how much recent data is combined) and <strong>evaluation frequency</strong> (how often the rule is checked) decide whether an alert is fast or noisy; build an <strong>action group</strong> (who is notified, through which channel) that sends email and a webhook; and write your first <strong>runbook</strong> (an incident-handling playbook) for "App Service returns 5xx" — so an intern can follow it without guessing.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-3-alarms">Cloud AWS 10.3 — Alarms worth having, delivered through SNS</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 — An alert is a promise to wake someone up</a>: an alert measures a number, compares it with a threshold, then notifies a recipient; and an alert is only worth having if a real person must do something when it fires. This lesson does <strong>not</strong> re-teach how to derive thresholds or SLOs and burn rate (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4 — alert fatigue</a>). It only shows how Azure names, separates and builds these pieces <em>differently</em>.</p></div>

<p>In this course: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> teaches the workspace and KQL; <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2</a> teaches the <code>AppRequests</code> table (this lesson's log alert runs on exactly that table); <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a> teaches App Service and deployment slots (the fast way to undo a change); <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> teaches budgets — which also call the kind of action group you are about to build. Right after this one: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 — backup and recovery</a>; at the end of the course, <a href="/courses/azure-devops/learn?lessonSlug=azd-12-3-van-hanh">12.3</a> gathers alerts + runbooks into an operations handover.</p>

<h3>First week of an internship: "02:40 a.m., an email says 5xx — now what?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. In week two the on-call engineer asks you to "keep an eye on things" for one night. At 02:40 your inbox lights up: <em>"Fired: alert-labflow-5xx"</em>. You have never seen this alert. Three questions hit at once: <strong>is this a real failure? where is it broken? what am I allowed to press?</strong> Without a runbook you will guess — and guessing at 3 a.m. is how a small incident becomes a large one. This lesson builds all three pieces: the thing that makes the email ring, the thing that decides who gets it, and the sheet of paper that answers the three questions.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Alert types, and how they compare with CloudWatch alarms</div><div class="lz-nsub">Metric, log, activity log; the AWS ↔ Azure table; a real az --help run</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Two knobs: window and frequency; count or ratio</div><div class="lz-nsub">Two real simulations over the same night of synthetic data</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Action groups: email, webhook, automatic runbook</div><div class="lz-nsub">A real webhook receiver running on 127.0.0.1</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The first runbook for "App Service returns 5xx"</div><div class="lz-nsub">Written as code (YAML), checked by a machine, then rehearsed with a lab app</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">A lab on your own account, and cuongthai.com</div><div class="lz-nsub">A command sequence with cleanup; when a VPS plus a script is still enough</div></div></div>
</div>

<h3>Analogy: a building's fire-alarm system</h3>
<p>A building has three separate things. <strong>Smoke detectors</strong> on the ceiling: they do one job — measure and compare with a threshold (this is the <em>alert rule</em>). <strong>The bell panel and the emergency phone list</strong>: when a detector triggers, which floor's bell rings, which guard is called, whether the fire brigade is called (this is the <em>action group</em>). <strong>The "In case of fire" sheet</strong> posted by the stairs: step one, step two, who to call if it does not work (this is the <em>runbook</em>). The key point: the three are <em>separate</em>. When the night guard changes, you edit the phone list in one place, not climb up and rewire every detector. Azure does the same: one action group shared by many rules.</p>

<h3>CloudWatch alarm + SNS ↔ Azure Monitor alerts</h3>
<table>
<thead><tr><th>Job</th><th>AWS (you know this)</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Measure a number, compare with a threshold</td><td>CloudWatch alarm</td><td>Metric alert rule</td><td>Window size and evaluation frequency are two separate knobs; severity 0–4 lives in the rule itself</td></tr>
<tr><td>State</td><td>OK / ALARM / INSUFFICIENT_DATA</td><td>Condition <code>Fired</code>/<code>Resolved</code> <em>and</em> handling state <code>New</code>/<code>Acknowledged</code>/<code>Closed</code></td><td>Azure separates "what the machine sees" from "whether a person has picked it up"</td></tr>
<tr><td>Where recipients are grouped</td><td>SNS topic + subscription</td><td>Action group</td><td>An action group already includes many receiver types: email, SMS, webhook, Automation runbook, Function, Logic App…</td></tr>
<tr><td>Alert on log content</td><td>Metric filter → metric → alarm</td><td>Log search alert (runs a KQL query on a schedule)</td><td>The rule runs the KQL directly; no need to turn logs into a metric first</td></tr>
<tr><td>"Who just did what to a resource?"</td><td>CloudTrail + EventBridge rule</td><td>Activity log alert</td><td>Close, not 1-to-1: the activity log records management-plane operations (who created/deleted/changed)</td></tr>
<tr><td>The provider itself has an incident</td><td>AWS Health</td><td>Service Health / Resource Health alert</td><td>Same idea: tell you when the problem is on the provider's side, not in your app</td></tr>
<tr><td>Run something automatically when an alert fires</td><td>Lambda / SSM Automation</td><td>Automation runbook, Function, Logic App (all receiver types)</td><td>Called from the action group itself</td></tr>
<tr><td>A threshold learned from history</td><td>CloudWatch anomaly detection alarm</td><td>Dynamic thresholds on a metric alert</td><td>Close in idea, not one-to-one; see the "static and dynamic thresholds" paragraph below</td></tr>
<tr><td>Budget crosses a threshold</td><td>AWS Budgets → SNS</td><td>Cost Management budget → action group</td><td>The same action group as technical alerts (see <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>)</td></tr>
</tbody>
</table>
<p>The official service-mapping table is the page <em>AWS to Azure services</em> (link at the bottom). The "what differs" column is what to remember: people used to CloudWatch tend to put <em>everything</em> in the alarm; in Azure you must think of <strong>three separate parts</strong> (rule — action group — human handling).</p>

<h3>Four kinds of alert: which one for which job</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Metric alert</span><span class="v">A number the resource already exposes, e.g. App Service's <code>Http5xx</code>. Checked frequently on a cycle; right for "is it broken right now" when you need a fast reaction.</span></div>
<div class="kv"><span class="k">Log search alert</span><span class="v">Runs a KQL query on a schedule against the workspace (lesson 7.1). Right for complex conditions: error ratios, comparing two tables. A little slower because logs must first be ingested into the workspace.</span></div>
<div class="kv"><span class="k">Activity log alert</span><span class="v">Fires on management-plane operations: who deleted a resource group, who changed a configuration. Says nothing about users' requests.</span></div>
<div class="kv"><span class="k">Service Health / Resource Health</span><span class="v">Fires when the incident is on Azure's side (a region, a service) rather than in your code. Saves you an hour of debugging something that is not yours.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the resource already expose the number?</span><span class="lz-d">Yes (Http5xx, CPU…) and the condition is simple → metric alert</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Need a ratio, a comparison, content filtering?</span><span class="lz-d">Write KQL → log search alert</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Is what you need "who did what"?</span><span class="lz-d">Activity log alert</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Suspect the provider's fault?</span><span class="lz-d">Service/Resource Health</span></div>
</div>

<p><strong>Static and dynamic thresholds.</strong> Every example in this lesson uses a <em>static threshold</em> (<code>Http5xx</code> greater than 5). Azure metric alerts also offer <strong>dynamic thresholds</strong>: Azure learns the metric's history (including hour-of-day and day-of-week patterns), computes a "normal" band itself, and alerts when the metric leaves it; on the AWS side the closest idea is an <em>anomaly detection alarm</em> (close in idea, not one-to-one). It suits metrics with their own rhythm and noise, such as CPU or traffic. <strong>Avoid it</strong> when: there is too little data (per the documentation the rule does not alert before it has gathered about three days and 30 samples; weekly patterns need several weeks of history); the metric was just created; or you need a threshold you can explain. For an app's 5xx errors teams usually pick a <em>static threshold</em> (or a ratio with a floor, as in the log section below), because "normal" is close to 0 and a static threshold ties directly to what you promised the customer; the Microsoft documentation lists error-rate-type metrics as a fit for dynamic thresholds, so this is a design choice, not a rule. Dynamic thresholds are also slow to catch slowly drifting problems and carry a billing surcharge.</p>
<h3>See it directly: what the Azure CLI says (real run, no account needed)</h3>
<p>Before building anything, let the CLI describe its own commands. We use only <code>--help</code> and <code>az version</code>, with no sign-in, so no account is touched. On the authoring machine: Azure CLI 2.93.0; your version may differ — syntax can shift slightly, so trust <code>--help</code> on your machine over this lesson.</p>
<pre><code class="language-bash">az version
az monitor metrics alert create --help
az monitor action-group create --help
az monitor action-group test-notifications create --help
az monitor activity-log alert create --help
az monitor scheduled-query create --help   # may ask to install an extension</code></pre>
<div class="out">az version → azure-cli 2.93.0

$ az monitor metrics alert create --help
  az monitor metrics alert create : Create a metric-based alert rule.
  --condition [Required] : The condition which triggers the rule. It can be created by 'az monitor metrics alert condition create' command. Usage: --condition {avg,min,max,total,count} [NAMESPACE.]METRIC [{=,!=,&gt;,&gt;=,&lt;,&lt;=} THRESHOLD]
  --window-size : Time over which to aggregate metrics in "##h##m##s" format. Default: 5m.
  --evaluation-frequency : Frequency with which to evaluate the rule in "##h##m##s" format. Default: 1m.
  --severity : Severity of the alert from 0 (critical) to 4 (verbose). Default: 2.
  --auto-mitigate : Automatically resolve the alert. Allowed values: false, true.
  --action -a : Add an action group and optional webhook properties to fire when the alert is triggered. Usage: --action ACTION_GROUP_NAME_OR_ID [KEY=VAL [KEY=VAL ...]]

$ az monitor action-group create --help
  az monitor action-group create : Create a new action group.
  --group-short-name --short-name : The short name of the action group. This will be used in SMS messages.
  --location -l : Location. Values from: &#96;az account list-locations&#96;. You can configure the default location using &#96;az configure --defaults location=&lt;location&gt;&#96;. When not specified, the location of the resource group will be

$ az monitor action-group test-notifications create --help
  az monitor action-group test-notifications create : Create an action group test-notifications.
  --alert-type [Required] : The value of the supported alert type. Supported alert type values are: servicehealth, metricstaticthreshold, metricsdynamicthreshold, logalertv2, smartalert, webtestalert,

$ az monitor activity-log alert create --help
  az monitor activity-log alert create : Create a default activity log alert rule.
  --condition -c : The condition that will cause the alert rule to activate. The format is FIELD=VALUE[ and FIELD=VALUE...] The possible values for the field are 'resourceId', 'category', 'caller',
  --action-group -a : Add an action group. Accepts space-separated action group identifiers. The identifier can be the action group's name or its resource ID. Support shorthand-syntax, json-file and yaml-

Ghi chú: "az monitor scheduled-query" là phần mở rộng (extension) — xem tiếp ở dòng dưới.
  --window-size : Time over which to aggregate metrics in "##h##m##s" format. Default: 5m.
  --auto-mitigate : The flag that indicates whether the alert should be automatically resolved or not. The default is true. Allowed values: false, true. Default: True.
  --mad --mute-actions-duration : Mute actions for the chosen period of time (in ISO 8601 duration format) after the alert is fired.</div>
<p>Three things to read from the output: (1) a metric alert defaults to a <strong>5-minute window, checked every 1 minute, severity 2</strong>; (2) <code>--severity</code> runs from <strong>0 (critical)</strong> to <strong>4 (verbose)</strong>; (3) <code>test-notifications</code> has built-in test kinds for <code>metricstaticthreshold</code>, <code>logalertv2</code>, <code>activitylog</code> and even <code>budget</code> — so you can test the delivery path without causing a real failure. Log search alerts (<code>az monitor scheduled-query</code>) are an <strong>extension</strong> of the CLI (an add-on you install) and on the authoring machine it appeared as a preview — check the current documentation when you use it; that is why this lesson also gives a Terraform version below.</p>

<h3>An alert has three parts and two states</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Scope</span><span class="lz-v">Which resource the rule watches: one web app, one workspace, a whole resource group</span></div>
<div class="lz-layer"><span class="lz-k">2 · Condition</span><span class="lz-v">Which metric, how it is aggregated (Total, Average…), which threshold, over how long a window, checked how often</span></div>
<div class="lz-layer"><span class="lz-k">3 · Action</span><span class="lz-v">Which action group to call on a state change; severity 0–4 goes with it</span></div>
<div class="lz-layer"><span class="lz-k">State 1: condition</span><span class="lz-v"><code>Fired</code> when the condition is true, <code>Resolved</code> once it has not been true for three consecutive checks for a metric alert (if auto-resolve is on)</span></div>
<div class="lz-layer"><span class="lz-k">State 2: handling</span><span class="lz-v"><code>New</code> → <code>Acknowledged</code> → <code>Closed</code>: changed by people, not by machines</span></div>
</div>
<p>Two independent states are where AWS-trained people slip: an alert can already be <code>Resolved</code> (numbers are fine again) while still <code>New</code> (nobody confirmed reading it) — and that is exactly what you need to record in an incident report. An example rule for App Service (printed only, not run here; the complete sequence is in the lab below):</p>
<pre><code class="language-bash">az monitor metrics alert create --resource-group "$RG" --name alert-labflow-5xx --scopes "$APP_ID" &#92;
  --condition "total Http5xx &gt; 5" --window-size 5m --evaluation-frequency 1m --severity 1 &#92;
  --action "$AG_ID"</code></pre>
<p>Read it as: "<em>Every 1 minute, add up the 5xx errors of the last 5 minutes; if the total is above 5, raise severity 1 and call the action group.</em>" The metric name <code>Http5xx</code> is its identifier in Azure Monitor (the portal shows a friendlier display name); the sure way is to ask your own resource with <code>az monitor metrics list-definitions --resource "$APP_ID"</code>.</p>

<h3>Run it 1 — window and frequency: fast or noisy? (a simulation you can see)</h3>
<p>Synthetic data for one morning of <code>labflow-api</code> (UTC, deterministic rather than truly random): about 30 requests per minute; at <strong>09:12</strong> a bad deploy makes most requests return 500; at <strong>09:26</strong> the rollback ends the errors; at <strong>09:40</strong> there is a "blip" of 6 errors within a single minute (an instance restarting). The data comes from an <strong>LCG</strong> — a seeded pseudo-random number generator: run it again and you get exactly the same numbers, so the output in this lesson can be re-checked. <strong>Conclusion first, code after:</strong> a short window reports fast but is noisy, a long window is calm but reports recovery slowly; read the output and the explanation first — the full code sits at the end of this section for reference.</p>
<p>The first simulation applies the metric-alert rule: every <em>frequency</em> it adds up <code>Http5xx</code> over the latest <em>window</em> and compares it with the threshold; true means <code>Fired</code>, false again means <code>Resolved</code>. It is <strong>not</strong> the real Azure Monitor: it ignores metric collection delay, dynamic thresholds, dimensions and notification rate limits. One more difference to remember: real Azure treats a metric alert as <code>Resolved</code> only when the condition is not met for <strong>three consecutive checks</strong> (<a href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview#stateful-alerts" target="_blank" rel="noopener">the alerts overview page</a>), while the simulation switches at the first one; so the <code>Resolved</code> times below come two checks later on Azure (A and B: about 2 minutes; C: about 30 minutes). How values are combined: <code>Total</code> adds up every value in the window (here the number of 5xx errors), <code>Average</code> takes the mean, <code>Count</code> counts the data points. The column "delay after first error" is the number of minutes from when errors began (09:12) to the first <code>Fired</code> — data is aggregated per minute (one "bucket" = one one-minute cell), so 1 minute means it fired in the very first cell.</p>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — luật: total Http5xx &gt; 5, dữ liệu 09:00–09:59 UTC (du-lieu.mjs)
phút 09:12 bắt đầu bản deploy xấu, 09:26 hoàn tác; 09:40 có gợn 6 lỗi trong đúng một phút

A  window=1m  frequency=1m         fired=2 giả=1 trễ so với lỗi đầu: 1 phút thông báo=4
    09:12 Fired    Total Http5xx trong cửa sổ = 21
    09:26 Resolved Total Http5xx trong cửa sổ = 0
    09:40 Fired    Total Http5xx trong cửa sổ = 7
    09:41 Resolved Total Http5xx trong cửa sổ = 0
B  window=5m  frequency=1m         fired=2 giả=1 trễ so với lỗi đầu: 1 phút thông báo=4
    09:12 Fired    Total Http5xx trong cửa sổ = 21
    09:30 Resolved Total Http5xx trong cửa sổ = 1
    09:40 Fired    Total Http5xx trong cửa sổ = 7
    09:45 Resolved Total Http5xx trong cửa sổ = 0
C  window=15m frequency=15m        fired=1 giả=0 trễ so với lỗi đầu: 3 phút thông báo=2
    09:14 Fired    Total Http5xx trong cửa sổ = 55
    09:59 Resolved Total Http5xx trong cửa sổ = 1</div>
<p>Reading the result. All three rules catch the real incident (after 1–3 minutes). They differ in everything else:</p>
<ul>
<li><strong>A (1-minute window)</strong>: reports almost instantly, <em>but</em> the 09:40 blip also makes it <code>Fired</code> and then <code>Resolved</code> the next minute — four notifications for one real incident and one blip. The on-call person gets two "Fired" messages and cannot tell which one to fear.</li>
<li><strong>B (5-minute window, checked every minute)</strong>: also catches the blip, and has a tail: the incident ended at 09:26 but <code>Resolved</code> arrives only at 09:30 because the window still remembers the old failing minutes.</li>
<li><strong>C (15-minute window)</strong>: no false alarm, but the 09:40 blip still sits in the last window, so <code>Resolved</code> arrives only at 09:59 — about half an hour after the real incident ended. A long window reports an incident a few minutes later (3 versus 1) and "remembers" an old blip for a long time.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking the window and threshold by gut feeling.</strong> A short window is sensitive but noisy (A). A long window is calm but slow to report recovery (C). There is no universally right pair — it depends on traffic and on what one minute of errors costs your customers. The method: re-run the simulation with your own numbers (lessons 7.1 and 7.2 give you the table), try raising A's threshold from 5 to 8 (measured on the authoring machine: A then fires only once and ignores the blip) and look at the cost of each kind of mistake. A principled way to derive thresholds is in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Observability 9.2</a>.</p></div>
<p><strong>Full code for Run it 1</strong> (read it after you understand the result above). Save the data generator as <code>du-lieu.mjs</code>:</p>
<pre><code class="language-javascript">// The ONLY synthetic data for the demos of lesson 7.3 (deterministic, not truly random: an LCG generator with a fixed seed).
// Two scenarios, one group of labflow-api requests per minute (UTC):
//   "ngay"  09:00–09:59: ~30 requests/minute. At 09:12 a bad deploy makes most requests return 500; at 09:26 the rollback ends the errors.
//           At 09:40 there is a "blip" of 6 errors within a single minute (an instance restarts).
//   "dem"   03:00–03:09: ~1 request/minute; at 03:04 exactly 1 request fails with 500.
function lcg(seed) { let s = seed &gt;&gt;&gt; 0; return () =&gt; ((s = (Math.imul(s, 1664525) + 1013904223) &gt;&gt;&gt; 0) / 2 ** 32); }
const hhmm = (base, m) =&gt; { const t = base + m; return &#96;&#36;{String(Math.floor(t / 60) % 24).padStart(2, '0')}:&#36;{String(t % 60).padStart(2, '0')}&#96;; };

export function sinh(kichban) {
  const rnd = lcg(kichban === 'ngay' ? 7 : 11);
  const rows = [];
  const cfg = kichban === 'ngay' ? { base: 9 * 60, phut: 60 } : { base: 3 * 60, phut: 10 };
  for (let m = 0; m &lt; cfg.phut; m++) {
    const gio = hhmm(cfg.base, m);
    let n, loi;
    if (kichban === 'ngay') {
      n = 24 + Math.floor(rnd() * 13);                       // 24..36 requests/minute
      const hong = m &gt;= 12 &amp;&amp; m &lt; 26;                        // 09:12–09:25: the bad deploy
      const goi = m === 40 ? 6 : 0;                          // 09:40: a blip of 6 errors
      loi = hong ? Math.round(n * (0.55 + rnd() * 0.15)) : goi + (rnd() &lt; 0.15 ? 1 : 0);
    } else { n = 1; loi = m === 4 ? 1 : 0; }
    for (let i = 0; i &lt; n; i++) rows.push({ TimeGenerated: gio, ResultCode: i &lt; loi ? '500' : '200', AppRoleName: 'labflow-api' });
  }
  const phut = [...new Set(rows.map((r) =&gt; r.TimeGenerated))].map((t) =&gt; {
    const rs = rows.filter((r) =&gt; r.TimeGenerated === t);
    return { t, requests: rs.length, http5xx: rs.filter((r) =&gt; r.ResultCode.startsWith('5')).length };
  });
  return { rows, phut };
}</code></pre>
<p>Then save the simulation as <code>02-metric-alert-mo-phong.mjs</code> next to it and run it with Node 22+:</p>
<pre><code class="language-javascript">// SIMULATION (not the real Azure Monitor) — rules per learn.microsoft.com/azure/azure-monitor/alerts/alerts-types (metric alerts):
// every "evaluation frequency" the rule is evaluated once; each time it aggregates the last "window size" minutes (here: Total of Http5xx),
// compares with the threshold; condition true =&gt; Fired, false again =&gt; Resolved (auto-resolve). Each state change is one call to the action group.
// SKIPPED: metric collection delay, dynamic thresholds, dimensions, multiple time series, notification rate limits.
import { sinh } from './du-lieu.mjs';
const { phut } = sinh('ngay');
const tt = (t) =&gt; { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const bat0 = tt(phut[0].t);
const tong = (i, w) =&gt; phut.slice(Math.max(0, i - w + 1), i + 1).reduce((s, p) =&gt; s + p.http5xx, 0);   // Total over (i-w, i]
function chay(ten, w, f, nguong) {
  let fired = false, tu = null; const dong = [];
  for (let i = f - 1; i &lt; phut.length; i += f) {                                                        // evaluate at the end of each f-minute cycle
    const v = tong(i, w), dang = v &gt; nguong;
    if (dang &amp;&amp; !fired) { fired = true; tu = i; dong.push({ s: 'Fired', t: phut[i].t, v }); }
    else if (!dang &amp;&amp; fired) { fired = false; dong.push({ s: 'Resolved', t: phut[i].t, v }); }
  }
  const batDau = dong.filter((d) =&gt; d.s === 'Fired').map((d) =&gt; tt(d.t) - bat0);
  const that = batDau.filter((p) =&gt; p &gt;= 12 &amp;&amp; p &lt; 26 + w).length;                                      // Fired episodes caused by the real incident 09:12–09:25
  const gia = batDau.length - that;
  const dau = dong.find((d) =&gt; d.s === 'Fired');
  console.log(&#96;&#36;{ten.padEnd(34)} fired=&#36;{String(batDau.length).padStart(1)} giả=&#36;{gia} trễ so với lỗi đầu: &#36;{dau ? tt(dau.t) - bat0 - 12 + 1 + ' phút' : '-'} thông báo=&#36;{dong.length}&#96;);
  for (const d of dong) console.log(&#96;    &#36;{d.t} &#36;{d.s.padEnd(8)} Total Http5xx trong cửa sổ = &#36;{d.v}&#96;);
}
console.log('MÔ PHỎNG (không phải Azure Monitor thật) — luật: total Http5xx &gt; 5, dữ liệu 09:00–09:59 UTC (du-lieu.mjs)');
console.log(&#96;phút 09:12 bắt đầu bản deploy xấu, 09:26 hoàn tác; 09:40 có gợn 6 lỗi trong đúng một phút&#92;n&#96;);
chay('A  window=1m  frequency=1m', 1, 1, 5);
chay('B  window=5m  frequency=1m', 5, 1, 5);
chay('C  window=15m frequency=15m', 15, 15, 5);</code></pre>

<h3>Log alerts: count, or a ratio with a traffic floor?</h3>
<p>A metric alert counts absolute errors. But 6 errors in 5 minutes is a disaster for an app with 30 requests a minute and noise for an app with a million. A log search alert lets you write a <strong>ratio</strong> in KQL (the query language from 7.1). The KQL below returns a row only when <em>total requests are at least 20 and more than 5% failed</em>; the rule just asks "is there any row?":</p>
<pre><code class="language-sql">AppRequests
| summarize total = count(), failed = countif(ResultCode startswith "5")
| extend rate = todouble(failed) / total
| where total &gt;= 20 and rate &gt; 0.05</code></pre>
<p>The time window is decided by the rule itself, so do not add your own time filter to the query, or the two time ranges can drift apart. The second simulation runs three rules over two periods: a <strong>quiet night</strong> (03:00–03:09, one request a minute — at night almost nobody uses the app, and 1 request/minute was chosen to show clearly that a ratio rule without a floor fires on a single bad request; exactly one failing request at 03:04) and <strong>the morning of the incident</strong>. It does not parse KQL — each rule prints its KQL next to the equivalent JavaScript — and it ignores log ingestion delay, <em>failing periods</em> (how many consecutive violations are required) and dimensions.</p>
<div class="out">MÔ PHỎNG (không phải KQL/Azure Monitor thật) — truy vấn tương đương:
  R1 đếm: AppRequests | where ResultCode startswith "5" | summarize failed=count()
  R2 tỉ lệ: AppRequests | summarize total=count(), failed=countif(ResultCode startswith "5") | extend rate=todouble(failed)/total | where rate &gt; 0.05
  R3 tỉ lệ + chặn ít traffic: … | where total &gt;= 20 and rate &gt; 0.05

Kịch bản "dem": window=5m, frequency=5m
  R1 đếm   : failed &gt; 5                                → im lặng
  R2 tỉ lệ : rate &gt; 5%                                 → vi phạm 1/2 lần chấm, lần đầu 03:04 (total=5, failed=1)
  R3 tỉ lệ + chặn ít traffic: total&gt;=20 and rate&gt;5%    → im lặng

Kịch bản "ngay": window=5m, frequency=5m
  R1 đếm   : failed &gt; 5                                → vi phạm 5/12 lần chấm, lần đầu 09:14 (total=138, failed=54)
  R2 tỉ lệ : rate &gt; 5%                                 → vi phạm 4/12 lần chấm, lần đầu 09:14 (total=138, failed=54)
  R3 tỉ lệ + chặn ít traffic: total&gt;=20 and rate&gt;5%    → vi phạm 4/12 lần chấm, lần đầu 09:14 (total=138, failed=54)</div>
<p>Quiet night: the count rule (R1) stays silent — correct; the ratio rule <em>without a floor</em> (R2) fires because 1 failure in 5 requests is 20% — a false alarm; the rule with a floor (R3) stays silent. Incident morning: all three fire. And on the 09:40 blip (7 errors in the window, but only about 4.8% of the requests in it — 7 out of 145, computed from this synthetic data): R1 fires one extra time, R2/R3 do not — that is 5 versus 4 violating checks.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a ratio rule with no traffic floor.</strong> "More than 5% errors" at 3 a.m. fires on a single failed request, and the on-call person is woken for one mistaken click. Always add <code>total &gt;= N</code> and choose <code>N</code> from your real traffic. The flip side: if traffic drops to zero because of <em>the incident itself</em> (the app is completely dead), the ratio rule is silent too — so a ratio rule and a "no requests at all" rule should go together.</p></div>
<p><strong>Full code of the second simulation</strong> (read it after). Save it as <code>03-log-alert-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION (not the real Azure Monitor / KQL) — rules per learn.microsoft.com/azure/azure-monitor/alerts/alerts-types (log search alerts):
// every evaluation frequency, run the query over the log rows inside the latest "window", take one measure (here: row count, or a ratio), compare with the threshold.
// We do NOT parse KQL: each rule prints its KQL next to the equivalent JavaScript. SKIPPED: log ingestion delay, "failing periods", dimensions, mute actions.
import { sinh } from './du-lieu.mjs';
const tt = (t) =&gt; { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const LUAT = [
  { ten: 'R1 đếm   : failed &gt; 5', kql: 'AppRequests | where ResultCode startswith "5" | summarize failed=count()', dk: (a) =&gt; a.failed &gt; 5 },
  { ten: 'R2 tỉ lệ : rate &gt; 5%', kql: 'AppRequests | summarize total=count(), failed=countif(ResultCode startswith "5") | extend rate=todouble(failed)/total | where rate &gt; 0.05', dk: (a) =&gt; a.total &gt; 0 &amp;&amp; a.failed / a.total &gt; 0.05 },
  { ten: 'R3 tỉ lệ + chặn ít traffic: total&gt;=20 and rate&gt;5%', kql: '… | where total &gt;= 20 and rate &gt; 0.05', dk: (a) =&gt; a.total &gt;= 20 &amp;&amp; a.failed / a.total &gt; 0.05 },
];
function danhGia(kichban, w, f) {
  const { rows } = sinh(kichban); const phut = [...new Set(rows.map((r) =&gt; r.TimeGenerated))];
  console.log(&#96;&#92;nKịch bản "&#36;{kichban}": window=&#36;{w}m, frequency=&#36;{f}m&#96;);
  for (const l of LUAT) {
    const dong = []; let lan = 0;
    for (let i = f - 1; i &lt; phut.length; i += f) {
      const cuaSo = new Set(phut.slice(Math.max(0, i - w + 1), i + 1));
      const rs = rows.filter((r) =&gt; cuaSo.has(r.TimeGenerated));
      const a = { total: rs.length, failed: rs.filter((r) =&gt; r.ResultCode.startsWith('5')).length };
      lan++;
      if (l.dk(a)) dong.push(&#96;&#36;{phut[i]} (total=&#36;{a.total}, failed=&#36;{a.failed})&#96;);
    }
    console.log(&#96;  &#36;{l.ten.padEnd(52)} → &#36;{dong.length ? 'vi phạm ' + dong.length + '/' + lan + ' lần chấm, lần đầu ' + dong[0] : 'im lặng'}&#96;);
  }
}
console.log('MÔ PHỎNG (không phải KQL/Azure Monitor thật) — truy vấn tương đương:');
for (const l of LUAT) console.log(&#96;  &#36;{l.ten.split(':')[0].trim()}: &#36;{l.kql}&#96;);
danhGia('dem', 5, 5);
danhGia('ngay', 5, 5);</code></pre>

<h3>Action groups: people and actions in one place</h3>
<p>An action group is a resource of its own (its location defaults to <code>Global</code>, per the help output above) that lists <strong>receivers</strong> — people or systems that get notified. Many rules point to the same action group; changing the on-call person is a one-place edit. From the real <code>--help</code>: email, SMS, voice (a phone call), Azure app push, webhook, ARM role (email to people holding an Azure role), Automation runbook, Logic App, Azure Function, Event Hub, ITSM.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Email / SMS / voice</span><span class="v">For humans. The short name (<code>--short-name</code>) appears in SMS messages.</span></div>
<div class="kv"><span class="k">Webhook</span><span class="v">Azure sends an HTTP POST with JSON to an address you provide — a chat channel, a ticket system, your own Node service.</span></div>
<div class="kv"><span class="k">Automation runbook / Function / Logic App</span><span class="v">Run something automatically when the alert fires — but only for safe steps, see the runbook section.</span></div>
<div class="kv"><span class="k">Common alert schema</span><span class="v">One uniform JSON shape for every alert type; enabled per receiver with <code>usecommonalertschema</code>. That lets one receiver handle metric and log alerts alike.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting one person's personal email in the action group.</strong> When that person goes on leave, changes jobs or filters unknown mail, alerts fall into the void while the rule still looks "green". Use a distribution list or a shared channel, and <em>send a test</em> with <code>az monitor action-group test-notifications create</code> after every change of recipients. If the test does not arrive, check the spam folder before suspecting Azure.</p></div>
<p>Permissions: creating and editing rules/action groups needs a role such as <strong>Monitoring Contributor</strong>; reading alerts is enough with <strong>Monitoring Reader</strong>. Interns usually get read access first — which is why in week one you "look at" alerts rather than edit them. Assigning roles by scope is in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a>.</p>

<h3>Run it 2 — a webhook receiver: answer fast, drop duplicates, check the token</h3>
<p>When an action group calls a webhook, your side must: (1) be sure this really is your alert, (2) answer <code>200</code> <em>quickly</em>, (3) not process the same alert twice (notifications can be re-sent), (4) route work by severity. The code (at the end of this section) is a real Node server running on <code>127.0.0.1:20450</code>; the script sends it seven test payloads. These payloads are <strong>hand-built by me</strong> in the shape of the common alert schema from the documentation (<code>schemaId</code>, <code>data.essentials</code> with <code>alertId</code>, <code>alertRule</code>, <code>severity</code>, <code>monitorCondition</code>…) — <em>not</em> payloads sent by Azure; compare with the common-alert-schema page (link at the bottom) before writing real code. "Call the on-call person" only prints a line of text; it calls nobody. Read the output first, the code after.</p>
<div class="out">Đầu nhận webhook chạy thật ở 127.0.0.1:20450; tải dựng tay theo common alert schema

   [nhận] 200 alert-labflow-5xx Sev1 Fired target=app-labflow-demo → gọi người trực + gửi liên kết runbook-5xx
1. Fired Sev1                      → HTTP 200
   [nhận] 200 trùng (Fired) — bỏ qua
2. cùng Fired gửi lại (thử lại)    → HTTP 200
   [nhận] 200 alert-labflow-5xx Sev1 Resolved target=app-labflow-demo → ghi nhận hồi phục, KHÔNG gọi ai
3. Resolved                        → HTTP 200
   [nhận] 200 alert-labflow-5xx Sev3 Fired target=app-labflow-demo → chỉ ghi nhận
4. Fired Sev3 (alertId khác)       → HTTP 200
   [nhận] 401 token sai/thiếu — không xử lý
5. sai token                       → HTTP 401
   [nhận] 400 JSON hỏng
6. thân không phải JSON            → HTTP 400
   [nhận] 400 không phải common alert schema
7. JSON nhưng sai schema           → HTTP 400</div>
<p>The lines in square brackets come from the server, the <code>→ HTTP</code> lines from the client. Worth noticing: resending the same <code>Fired</code> still returns 200 (so Azure stops retrying) but is ignored; <code>Resolved</code> is a different event, so it is recorded and calls <em>nobody</em>; a wrong token returns 401 before the body is even read.</p>
<p><strong>Two unfamiliar things in the code.</strong> <code>createServer</code> (from <code>node:http</code>) builds an HTTP server in a few lines. <code>timingSafeEqual</code> compares two strings in time that does not depend on where they first differ, so an attacker cannot guess the token character by character from response timing.</p>
<p><strong>This demo is not enough for real life in three ways.</strong> (1) The de-duplication key <code>alertId|monitorCondition</code> is only a demo key: according to the common alert schema documentation, <code>alertId</code> identifies <em>one alert instance</em>; the documentation does not say clearly whether a new <code>Fired</code> after a <code>Resolved</code> carries a new or the same <code>alertId</code>, so do not assume — add the time (<code>firedDateTime</code>) to the key or give seen keys a TTL, or you may miss a genuine new incident because it collides with an old key. (2) An in-memory <code>Set</code> grows forever and is wiped when the app restarts (a notification re-sent afterwards would be processed twice); real code uses an external store such as Redis or a database table with expiry. (3) About retries: answer <code>200</code> so Azure stops retrying; per the action groups page, Azure retries only on 408, 429, 503, 504 or connection errors — other 4xx codes such as 400/401 are <strong>not retried</strong>, so if you return 401 because the token is misconfigured, the real alert is simply lost with no second delivery (check that page, because the list can change).</p>
<div class="callout warn"><p><strong>Attacker's corner — a leaked webhook address lets anyone "send alerts".</strong> A plain webhook is just a URL; anyone who knows it can POST to it. An attacker (or a colleague who clicked wrongly) could fire fake alerts to keep waking the on-call person, or the opposite — flood junk alerts so the real ones drown. Defence: put an unguessable token in the path and check it as above; never paste the URL into a public chat or commit it to a repo (treat it as a secret — see <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 Key Vault</a>); for more assurance use a <em>secure webhook</em> authenticated with Microsoft Entra — the help above shows a <code>useaadauth</code> option for webhooks.</p></div>
<p><strong>Full code of the webhook receiver</strong> (read it after). Save it as <code>04-webhook-nhan.mjs</code>:</p>
<pre><code class="language-javascript">// A REAL Node server on 127.0.0.1:20450 acts as the action group's "webhook receiver"; the script then sends it
// payloads hand-built in the shape of the "common alert schema" from the docs (NOT payloads sent by Azure).
// It checks: token in the URL, valid JSON, fast 200, de-duplication (alertId + monitorCondition), routing by severity.
import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
const PORT = 20450, TOKEN = 'token-demo-khong-phai-bi-mat';
const daThay = new Set(); const ghi = (...a) =&gt; console.log('   [nhận]', ...a);

function quyetDinh(e) {
  if (e.monitorCondition === 'Resolved') return 'ghi nhận hồi phục, KHÔNG gọi ai';
  if (e.severity === 'Sev0' || e.severity === 'Sev1') return 'gọi người trực + gửi liên kết runbook-5xx';
  if (e.severity === 'Sev2') return 'đăng vào kênh chat của đội';
  return 'chỉ ghi nhận';
}
const server = createServer((req, res) =&gt; {
  const chunks = []; req.on('data', (c) =&gt; chunks.push(c));
  req.on('end', () =&gt; {
    const nhan = (req.url ?? '').split('/')[2] ?? '';
    const a = Buffer.from(nhan), b = Buffer.from(TOKEN);
    if (!req.url?.startsWith('/hook/') || a.length !== b.length || !timingSafeEqual(a, b)) { res.writeHead(401).end('token sai'); return ghi('401 token sai/thiếu — không xử lý'); }
    let p; try { p = JSON.parse(Buffer.concat(chunks).toString()); } catch { res.writeHead(400).end('json hỏng'); return ghi('400 JSON hỏng'); }
    const e = p?.data?.essentials;
    if (p?.schemaId !== 'azureMonitorCommonAlertSchema' || !e) { res.writeHead(400).end('không phải common alert schema'); return ghi('400 không phải common alert schema'); }
    res.writeHead(200).end('ok');                                         // answer IMMEDIATELY; slow work comes later
    // DEMO key. In real life: alertId is one alert instance; add firedDateTime to the key (or a TTL), and this Set is lost on restart.
    const khoa = &#96;&#36;{e.alertId}|&#36;{e.monitorCondition}&#96;;
    if (daThay.has(khoa)) return ghi(&#96;200 trùng (&#36;{e.monitorCondition}) — bỏ qua&#96;);
    daThay.add(khoa);
    ghi(&#96;200 &#36;{e.alertRule} &#36;{e.severity} &#36;{e.monitorCondition} target=&#36;{e.configurationItems?.join(',')} → &#36;{quyetDinh(e)}&#96;);
  });
});
const mau = (dk, sev = 'Sev1', id = 'a1') =&gt; ({ schemaId: 'azureMonitorCommonAlertSchema', data: { essentials: {
  alertId: &#96;/subscriptions/00000000-0000-0000-0000-000000000000/providers/Microsoft.AlertsManagement/alerts/&#36;{id}&#96;,
  alertRule: 'alert-labflow-5xx', severity: sev, signalType: 'Metric', monitorCondition: dk, monitoringService: 'Platform',
  alertTargetIDs: ['/subscriptions/00000000-0000-0000-0000-000000000000/resourcegroups/rg-labflow-7-3/providers/microsoft.web/sites/app-labflow-demo'],
  configurationItems: ['app-labflow-demo'], essentialsVersion: '1.0', alertContextVersion: '1.0' }, alertContext: {} } });
const gui = async (nhan, duong, body) =&gt; { const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{duong}&#96;, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }); console.log(&#96;&#36;{nhan.padEnd(34)} → HTTP &#36;{r.status}&#96;); };

await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
const dung = setTimeout(() =&gt; server.close(), 15000); dung.unref();
try {
  console.log('Đầu nhận webhook chạy thật ở 127.0.0.1:' + PORT + '; tải dựng tay theo common alert schema&#92;n');
  await gui('1. Fired Sev1', &#96;/hook/&#36;{TOKEN}&#96;, mau('Fired'));
  await gui('2. cùng Fired gửi lại (thử lại)', &#96;/hook/&#36;{TOKEN}&#96;, mau('Fired'));
  await gui('3. Resolved', &#96;/hook/&#36;{TOKEN}&#96;, mau('Resolved'));
  await gui('4. Fired Sev3 (alertId khác)', &#96;/hook/&#36;{TOKEN}&#96;, mau('Fired', 'Sev3', 'a2'));
  await gui('5. sai token', '/hook/doan-bua', mau('Fired', 'Sev1', 'a3'));
  await gui('6. thân không phải JSON', &#96;/hook/&#36;{TOKEN}&#96;, 'khong-phai-json');
  await gui('7. JSON nhưng sai schema', &#96;/hook/&#36;{TOKEN}&#96;, { hello: 'world' });
} finally { clearTimeout(dung); server.close(); }</code></pre>

<h3>Alerts cost money too, and notifications are rate-limited</h3>
<p>Two ideas that are forgotten until the first bill. <strong>(1) Alerting is a billed service.</strong> Per the pricing page: a log search alert is billed by <em>how often the query runs</em> — every 1 minute costs more than every 5 minutes, and splitting by dimension adds a charge per time series; a metric alert is billed per <em>time series</em> monitored; dynamic thresholds carry a surcharge; SMS and voice notifications are priced separately by country, and email/webhook have their own tier. Disabled rules and activity log/Service Health alerts are not charged. So do not set every rule to 1 minute "to be safe": pick the frequency by how fast you truly need to know (the simulation shows a 5-minute window is already enough for many jobs), and treat alerts like any other resource — a cost tag, inside the budget from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>. Prices change, so this lesson copies no numbers; see the Azure Monitor pricing page (link at the bottom). <strong>(2) Notifications are rate-limited.</strong> Per the action groups page, Azure Monitor suspends SMS, voice, push and email to a given phone number/address when too many are sent (the limit is counted across subscriptions); other channels such as webhooks are not limited this way. Consequence: an alert storm can get the on-call person's own email blocked exactly when it is needed — one more reason to cut noise and to have a second channel besides email.</p>
<h3>Runbook: the "In case of fire" sheet by the stairs</h3>
<p>The word <strong>runbook</strong> has two meanings; do not mix them up. (a) <em>A document for humans</em>: a list of steps, commands, "what you should see" and "if not, go to…". (b) <em>An Azure Automation runbook</em>: a script that runs inside the Azure Automation service and can be called from an action group (receiver type <code>automationrunbook</code>). <strong>Your first runbook should be (a).</strong> The honest reason: you do not yet know which steps are safe to automate until a human has done them by hand a few times. A common rule: automate first the steps that are <em>read-only or notify-only</em> (collect numbers, open a ticket, post to chat); steps that <em>change production</em> (restart, change configuration, swap a slot) are approved by a person at first. The <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> course (in progress) will teach runbook structure and automating it in depth; here we build one you can use today.</p>
<p>For "App Service returns 5xx" the sensible order is <strong>confirm → scope → "who changed what?" → roll back → verify</strong>, and remember: <em>roll back first, find the cause later</em>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · confirm</span><span class="lz-t">Real or a blip?</span><span class="lz-d">Look at Http5xx and Requests per minute; if it was one minute and gone, note it and close</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · scope</span><span class="lz-t">Where is it broken?</span><span class="lz-d">KQL grouping errors by path and status code (the AppRequests table from 7.2)</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · changed</span><span class="lz-t">Who changed what?</span><span class="lz-d">The activity log for the last two hours: a write operation right before the errors began is suspect number one</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · rollback</span><span class="lz-t">Undo</span><span class="lz-d">Restore the configuration, or swap the slot back (lesson 4.3); write the approver's name into the ticket</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · verify</span><span class="lz-t">Check again</span><span class="lz-d">Http5xx at 0 for several minutes in a row; the alert goes to Resolved; if not, escalate</span></div>
</div>
<p>A detail about 5xx that is often missed: the code may be returned by <em>your application itself</em> (an uncaught exception) or by <em>the platform</em> when the application does not respond (restarting, out of memory). Steps 2 and 3 are how you tell them apart: if the activity log shows no change and the application log shows no exception, suspect a platform problem and escalate — do not keep pressing restart.</p>

<h3>Run it 3 — a runbook written as code, with a machine checker</h3>
<p>A runbook in a Word file dies slowly because nobody reviews it. Put it <strong>in the repo</strong> as YAML: changing the runbook goes through a pull request like any other change, and a machine can check the basic rules. This is <code>runbook-5xx.yml</code>. The commands in <code>do</code> are commands for learners on their own account (not run in this lesson); only the <code>rollback</code> step uses the mechanism of the lab app below (<code>FAIL_MODE</code>) — in real life that is "undo whatever you just changed".</p>
<pre><code class="language-yaml"># runbook-5xx.yml — a file INSIDE the repo, reviewed like code (changing the runbook = opening a pull request)
name: labflow-api trả 5xx
alert: alert-labflow-5xx
severity: Sev1
owner: nhom-van-hanh-labflow
budget_minutes: 20
escalate_to: quan-ly-ca-truc            # who gets the call when time runs out and errors have not dropped
steps:
  - id: confirm
    minutes: 2
    ask: Lỗi có thật và còn đang xảy ra, hay chỉ là một gợn?
    do: az monitor metrics list --resource "$APP_ID" --metrics Http5xx Requests --aggregation Total --interval PT1M --offset 1h --output table
    see: Http5xx lớn hơn 0 liên tục nhiều phút và Requests vẫn có
    if_not: close_blip
  - id: scope
    minutes: 2
    ask: Hỏng ở mọi đường dẫn hay chỉ một đường dẫn?
    do: KQL — AppRequests | where TimeGenerated &gt; ago(30m) and ResultCode startswith "5" | summarize n=count() by Name, ResultCode
    see: một hai Name chiếm gần hết số lỗi, hoặc mọi Name đều lỗi
    if_not: escalate
  - id: changed
    minutes: 3
    ask: Ai đã đổi gì ở resource group này trong hai giờ qua?
    do: az monitor activity-log list --resource-group "$RG" --offset 2h --query "[].{khi:eventTimestamp,ai:caller,viec:operationName.value,kq:status.value}" --output table
    see: một thao tác ghi (write) ngay trước khi lỗi bắt đầu
    if_not: logs
  - id: rollback
    minutes: 3
    ask: Hoàn tác thay đổi đó (đổi lại app setting, hoặc swap slot ngược lại)
    do: az webapp config appsettings set --resource-group "$RG" --name "$APP" --settings FAIL_MODE=off
    change: true
    approver: người trực ca (ghi tên vào ticket trước khi chạy)
    see: lệnh thành công; chờ 2–3 phút cho app khởi động lại và số liệu cập nhật
    if_not: escalate
  - id: logs
    minutes: 3
    ask: Không thấy thay đổi nào — ứng dụng nói gì khi lỗi?
    do: az webapp log tail --resource-group "$RG" --name "$APP"   # needs the logging enabled in lab part 1; if the output is empty, use Log stream in the portal (lesson 4.3) or the AppServiceConsoleLogs table
    see: một dòng lỗi lặp lại (kết nối CSDL, thiếu biến môi trường...)
    if_not: escalate
  - id: verify
    minutes: 6
    ask: Lỗi đã hết và cảnh báo đã tự giải quyết chưa?
    do: az monitor metrics list --resource "$APP_ID" --metrics Http5xx --aggregation Total --interval PT1M --offset 1h --output table
    see: Http5xx về 0 ít nhất năm phút liên tiếp; cảnh báo chuyển sang Resolved
    if_not: escalate
  - id: close_blip
    minutes: 1
    ask: Chỉ là gợn — ghi lại và đóng
    do: ghi giờ, số lỗi, và "không cần xử lý" vào ticket
    see: ticket có đủ ba thông tin trên
    if_not: escalate
  - id: escalate
    minutes: 0
    ask: Hết cách của runbook này — gọi người cấp trên, đừng đoán tiếp
    do: gọi escalate_to, đọc lại những gì đã thử
    see: có người nhận cuộc gọi và nhận việc
    if_not: escalate</code></pre>
<p>The checker below is <em>this lesson's own</em> (not an Azure tool): it reads the YAML with <code>js-yaml</code> (install once: <code>npm init -y &amp;&amp; npm install js-yaml@4</code> in your working folder) and applies seven rules — all fields present; every <code>if_not</code> points to a real step; a command that changes production must have <code>change: true</code> and an <code>approver</code>; no duplicate ids; a <code>verify</code> step exists; an <code>escalate</code> step exists; the main path fits the time budget. At the end of the script is a reverse test: a deliberately broken copy <em>must</em> be caught, so you know the checker is not "always green". The full code comes after the results.</p>
<div class="out">khoá cấp cao: name, alert, severity, owner, budget_minutes, escalate_to, steps
8 bước; đường chính (confirm, scope, changed, rollback, verify) = 16 phút / ngân sách 20 phút
  confirm     2p                  nếu KHÔNG "Http5xx lớn hơn 0 liên t…" → close_blip
  scope       2p                  nếu KHÔNG "một hai Name chiếm gần h…" → escalate
  changed     3p                  nếu KHÔNG "một thao tác ghi (write)…" → logs
  rollback    3p [ĐỔI production] nếu KHÔNG "lệnh thành công; chờ 2–3…" → escalate
  logs        3p                  nếu KHÔNG "một dòng lỗi lặp lại (kế…" → escalate
  verify      6p                  nếu KHÔNG "Http5xx về 0 ít nhất năm…" → escalate
  close_blip  1p                  nếu KHÔNG "ticket có đủ ba thông ti…" → escalate
  escalate    0p                  nếu KHÔNG "có người nhận cuộc gọi v…" → escalate
runbook-5xx.yml: đạt cả bảy quy tắc

Bản cố ý làm hỏng (bỏ approver, trỏ sai bước, xoá verify):
  scope: if_not trỏ tới bước không có: buoc-khong-co
  rollback: lệnh đổi trạng thái production nhưng thiếu change:true + approver
  thiếu bước verify (kiểm lại sau khi sửa)</div>
<p><strong>About the time numbers.</strong> The main path adds up to <strong>16 minutes</strong> against a <strong>20-minute</strong> budget: confirm 2 + scope 2 + changed 3 + rollback 3 + verify 6. The last two steps are where people undercount: <code>rollback</code> already includes the 2–3 minutes of waiting for the app to restart, and then <code>verify</code> requires <code>Http5xx</code> to stay at 0 for <em>five consecutive minutes</em>, so it needs about 5–6 minutes, not 2. The original budget of 15 minutes with verify at 2 minutes was a wrong number (now fixed); you could only keep 15 by loosening the criterion to "0 for 2–3 minutes" — but then your check of recovery is weaker.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a runbook with a production-changing command and no word on who may run it.</strong> At our <code>rollback</code> step anyone could type the command in a panic. The <code>approver</code> rule forces you to write "the on-call engineer, write their name in the ticket before running". For an intern: if you only have read access, that step belongs to the on-call person; your job is to call them and read out the results of steps 1–3.</p></div>
<p><strong>Full code of the checker</strong> (read it after). Save it as <code>05-runbook-kiem.mjs</code>:</p>
<pre><code class="language-javascript">// This lesson's OWN checker (not an Azure tool): reads runbook-5xx.yml with js-yaml and applies seven rules
// a runbook usable at 3 a.m. should satisfy. Point: a runbook is code too — a machine can check it.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const CO_DOI = /az webapp (restart|config appsettings set|deployment slot swap)|az group delete/;
function kiem(rb) {
  const loi = []; const ids = new Set(rb.steps.map((s) =&gt; s.id));
  for (const s of rb.steps) {
    for (const k of ['id', 'ask', 'do', 'see', 'if_not', 'minutes']) if (s[k] === undefined) loi.push(&#96;&#36;{s.id ?? '?'}: thiếu "&#36;{k}"&#96;);
    if (s.if_not &amp;&amp; !ids.has(s.if_not)) loi.push(&#96;&#36;{s.id}: if_not trỏ tới bước không có: &#36;{s.if_not}&#96;);
    if (CO_DOI.test(s.do) &amp;&amp; !(s.change === true &amp;&amp; s.approver)) loi.push(&#96;&#36;{s.id}: lệnh đổi trạng thái production nhưng thiếu change:true + approver&#96;);
  }
  if (ids.size !== rb.steps.length) loi.push('có id trùng');
  if (!ids.has('verify')) loi.push('thiếu bước verify (kiểm lại sau khi sửa)');
  if (!ids.has('escalate')) loi.push('thiếu bước escalate');
  const chinh = rb.steps.filter((s) =&gt; ['confirm', 'scope', 'changed', 'rollback', 'verify'].includes(s.id));
  const tong = chinh.reduce((a, s) =&gt; a + s.minutes, 0);
  if (tong &gt; rb.budget_minutes) loi.push(&#96;đường chính &#36;{tong} phút &gt; ngân sách &#36;{rb.budget_minutes}&#96;);
  return { loi, tong };
}
const rb = yaml.load(readFileSync(new URL('./runbook-5xx.yml', import.meta.url), 'utf8'));
console.log('khoá cấp cao:', Object.keys(rb).join(', '));
const { loi, tong } = kiem(rb);
console.log(&#96;&#36;{rb.steps.length} bước; đường chính (confirm, scope, changed, rollback, verify) = &#36;{tong} phút / ngân sách &#36;{rb.budget_minutes} phút&#96;);
for (const s of rb.steps) console.log(&#96;  &#36;{s.id.padEnd(10)} &#36;{String(s.minutes).padStart(2)}p &#36;{s.change ? '[ĐỔI production]' : '                '} nếu KHÔNG "&#36;{s.see.slice(0, 24)}…" → &#36;{s.if_not}&#96;);
console.log(loi.length ? 'LỖI:&#92;n  ' + loi.join('&#92;n  ') : 'runbook-5xx.yml: đạt cả bảy quy tắc');
// Reverse test: a deliberately broken copy must be caught (proves the checker is not "always green")
const hong = structuredClone(rb);
delete hong.steps.find((s) =&gt; s.id === 'rollback').approver;
hong.steps.find((s) =&gt; s.id === 'scope').if_not = 'buoc-khong-co';
hong.steps = hong.steps.filter((s) =&gt; s.id !== 'verify');
console.log('&#92;nBản cố ý làm hỏng (bỏ approver, trỏ sai bước, xoá verify):');
for (const l of kiem(hong).loi) console.log('  ' + l);</code></pre>

<h3>Run it 4 — the lab app: a controlled 5xx</h3>
<p>To rehearse you need an app that breaks on demand. This is a Node web app with no package dependencies: when the environment variable <code>FAIL_MODE=on</code>, every path except <code>/health</code> returns 500 — simulating a "bad deploy" with one app setting. Save two files in an <code>app/</code> folder:</p>
<pre><code class="language-javascript">// Lab app for lesson 7.3: a Node web app with no package dependencies.
// FAIL_MODE=on  → every path except /health returns 500 (simulates a "bad deploy" with one app setting).
const http = require('node:http');
const server = http.createServer((req, res) =&gt; {
  const hong = process.env.FAIL_MODE === 'on';
  const code = req.url === '/health' ? 200 : hong ? 500 : 200;
  console.log(JSON.stringify({ level: code &gt;= 500 ? 'error' : 'info', msg: 'request', path: req.url, status: code }));
  res.writeHead(code, { 'content-type': 'text/plain' }).end(code === 200 ? 'labflow ok&#92;n' : 'loi may chu&#92;n');
});
if (require.main === module) server.listen(process.env.PORT || 8080);   // App Service sets PORT for you
module.exports = server;</code></pre>
<pre><code class="language-json">{
  "name": "labflow-canh-bao",
  "version": "1.0.0",
  "private": true,
  "scripts": { "start": "node server.js" }
}</code></pre>
<p>Run this app for real on the authoring machine (port 20451), toggle <code>FAIL_MODE</code> and count the status codes:</p>
<pre><code class="language-javascript">// Runs the lab app (app/server.js) FOR REAL on 127.0.0.1:20451: toggles FAIL_MODE and counts status codes — exactly how the lab produces 5xx.
import { createRequire } from 'node:module';
const server = createRequire(import.meta.url)('./app/server.js');
const PORT = 20451, dem = {};
const lay = async (duong) =&gt; { const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{duong}&#96;); await r.text(); dem[r.status] = (dem[r.status] ?? 0) + 1; return r.status; };
const log = console.log; console.log = () =&gt; {};                 // silence the app's own log to keep the output short
await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
const dung = setTimeout(() =&gt; server.close(), 10000); dung.unref();
try {
  for (const che of ['off', 'on', 'off']) {
    process.env.FAIL_MODE = che; for (const k of Object.keys(dem)) delete dem[k];
    const trangChu = []; for (let i = 0; i &lt; 5; i++) trangChu.push(await lay('/'));
    const suc = await lay('/health');
    log(&#96;FAIL_MODE=&#36;{che.padEnd(3)}  /  → &#36;{trangChu.join(',')}   /health → &#36;{suc}   tổng theo mã: &#36;{JSON.stringify(dem)}&#96;);
  }
} finally { clearTimeout(dung); server.close(); }</code></pre>
<div class="out">FAIL_MODE=off  /  → 200,200,200,200,200   /health → 200   tổng theo mã: {"200":6}
FAIL_MODE=on   /  → 500,500,500,500,500   /health → 200   tổng theo mã: {"200":1,"500":5}
FAIL_MODE=off  /  → 200,200,200,200,200   /health → 200   tổng theo mã: {"200":6}</div>
<p>Look at the middle line: <code>/health</code> stays <strong>200</strong> while the home page is all 500s. That is a small lesson about shallow health checks: it is green while users still hit errors — which is why a 5xx alert based on <em>real request numbers</em> cannot be replaced by a health check (see 4.3 on health checks).</p>

<h3>The same idea as Terraform (azurerm)</h3>
<p>The lab below uses the CLI because it is easy to see; real teams put alerts in IaC so they can be reviewed and rebuilt (the <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course teaches it in depth; chapter 10 of this course comes back to it, see <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a>). The version below has an action group (email + webhook), a 5xx metric alert and an error-ratio log alert with a traffic floor. The variable <code>chat_webhook_url</code> is marked <code>sensitive</code> because a webhook URL is a secret.</p>
<div class="callout warn"><p><strong>Not validated — read it as a sketch, not as code known to run.</strong> The block below has only passed <code>terraform fmt</code> (formatting is right); it has <em>not</em> been through <code>terraform init</code> or <code>terraform validate</code>, so the argument names have not been checked against the real provider. This course already taught ARM/Bicep in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3</a>: if you are more comfortable with Bicep, build the same three resources in Bicep. Unfamiliar keywords: <code>azurerm</code> is Terraform's provider (plugin) for Azure; <code>~&gt; 4.0</code> means version 4.x, never 5; <code>subscription_id</code> is the subscription the provider works in (provider version 4 usually requires it — see the docs); <code>sensitive</code> hides the value from Terraform's output; <code>time_aggregation_method = "Count"</code> is how the KQL query result is aggregated, the same idea as <code>Total</code>/<code>Count</code> in Run it 1.</p></div>
<pre><code class="language-text"># alerts.tf — action group + two alerts (metric and log) for labflow-api. Needs the azurerm provider; see the version note in the lesson.
terraform {
  required_version = "&gt;= 1.5.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

variable "subscription_id" { type = string }
variable "resource_group_name" { type = string }
variable "app_id" { type = string }
variable "workspace_id" { type = string }
variable "oncall_email" { type = string }
variable "chat_webhook_url" {
  type      = string
  sensitive = true
}

data "azurerm_resource_group" "rg" {
  name = var.resource_group_name
}

resource "azurerm_monitor_action_group" "oncall" {
  name                = "ag-labflow-oncall"
  resource_group_name = data.azurerm_resource_group.rg.name
  short_name          = "labflow"

  email_receiver {
    name                    = "nguoi-truc"
    email_address           = var.oncall_email
    use_common_alert_schema = true
  }

  webhook_receiver {
    name                    = "kenh-chat"
    service_uri             = var.chat_webhook_url
    use_common_alert_schema = true
  }
}

resource "azurerm_monitor_metric_alert" "http5xx" {
  name                = "alert-labflow-5xx"
  resource_group_name = data.azurerm_resource_group.rg.name
  scopes              = [var.app_id]
  description         = "Quá 5 lỗi 5xx trong 5 phút. Runbook: runbook-5xx.yml"
  severity            = 1
  frequency           = "PT1M"
  window_size         = "PT5M"

  criteria {
    metric_namespace = "Microsoft.Web/sites"
    metric_name      = "Http5xx"
    aggregation      = "Total"
    operator         = "GreaterThan"
    threshold        = 5
  }

  action {
    action_group_id = azurerm_monitor_action_group.oncall.id
  }
}

resource "azurerm_monitor_scheduled_query_rules_alert_v2" "ti_le_loi" {
  name                 = "alert-labflow-ti-le-loi"
  resource_group_name  = data.azurerm_resource_group.rg.name
  location             = data.azurerm_resource_group.rg.location
  scopes               = [var.workspace_id]
  severity             = 2
  evaluation_frequency = "PT5M"
  window_duration      = "PT5M"

  criteria {
    query                   = &lt;&lt;-QUERY
      AppRequests
      | summarize total = count(), failed = countif(ResultCode startswith "5")
      | extend rate = todouble(failed) / total
      | where total &gt;= 20 and rate &gt; 0.05
    QUERY
    time_aggregation_method = "Count"
    operator                = "GreaterThan"
    threshold               = 0
  }

  auto_mitigation_enabled = true

  action {
    action_groups = [azurerm_monitor_action_group.oncall.id]
  }
}</code></pre>
<p>The authoring machine has only Terraform 1.5.7 and does <strong>not</strong> download the azurerm provider, so only the <em>format</em> can be checked, with <code>terraform fmt</code> (plus shellcheck for the lab scripts). Whether the argument names are right for your provider version must be checked on the <em>azurerm</em> docs (link at the bottom) and with <code>terraform validate</code> on your machine; the <code>~&gt; 4.0</code> constraint is this lesson's choice — look up the current version on the registry.</p>
<pre><code class="language-javascript">// REAL run: shellcheck for the lab scripts and terraform fmt for alerts.tf (checks only SYNTAX/FORMAT — not the azurerm schema, no network).
import { execFileSync, spawnSync } from 'node:child_process';
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const d = 'chay/azd-7-3-canh-bao';
for (const f of ['lab-1-tao.sh', 'lab-2-gay-loi.sh', 'lab-3-don.sh']) {
  const r = spawnSync('shellcheck', [&#96;&#36;{d}/&#36;{f}&#96;], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{f.padEnd(18)} → exit &#36;{r.status}&#36;{r.stdout.trim() ? '&#92;n' + r.stdout : ''}&#96;);
}
const tf = spawnSync('terraform', ['fmt', '-check', '-diff', '-no-color', &#96;&#36;{d}/alerts.tf&#96;], { encoding: 'utf8', env });
console.log(&#96;terraform fmt -check alerts.tf → exit &#36;{tf.status} (&#36;{execFileSync('terraform', ['version'], { encoding: 'utf8', env }).split('&#92;n')[0]})&#96;);
// Reverse test: a copy with wrong indentation must be caught
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const dir = mkdtempSync(&#96;&#36;{d}/../../tmp/fmt-&#96;);
writeFileSync(&#96;&#36;{dir}/sai.tf&#96;, readFileSync(&#96;&#36;{d}/alerts.tf&#96;, 'utf8').replace('    aggregation      = "Total"', '  aggregation = "Total"'));
const sai = spawnSync('terraform', ['fmt', '-check', '-diff', '-no-color', &#96;&#36;{dir}/sai.tf&#96;], { encoding: 'utf8', env });
console.log(&#96;bản cố ý thụt sai → exit &#36;{sai.status}; dòng diff đầu: &#36;{sai.stdout.split('&#92;n').find((l) =&gt; l.startsWith('-') &amp;&amp; !l.startsWith('---'))?.trim()}&#96;);</code></pre>
<div class="out">shellcheck lab-1-tao.sh       → exit 0
shellcheck lab-2-gay-loi.sh   → exit 0
shellcheck lab-3-don.sh       → exit 0
terraform fmt -check alerts.tf → exit 0 (Terraform v1.5.7)
bản cố ý thụt sai → exit 3; dòng diff đầu: -  aggregation = "Total"</div>

<h3>A lab on your own account (a command sequence with cleanup)</h3>
<p>You need: an Azure account with a budget set in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>, <code>az login</code>, the <code>app/</code> folder above, and the <code>zip</code> command. A running B1 App Service plan <strong>costs real money</strong> — do it in one sitting and clean up at once; prices and free-tier limits change over time, see the official pricing page, this lesson copies no figures. Run <em>section by section</em> and read the output between sections.</p>
<p><strong>Section 1 — create the web app, the action group, the alert.</strong> Set <code>SUFFIX</code>, <code>EMAIL</code>, <code>RUNTIME</code> (take it from <code>az webapp list-runtimes --os linux</code>), then run <code>lab-1-tao.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.3 — web app + action group + 5xx alert. COSTS REAL MONEY while the plan runs: clean up with lab-3-don.sh. Run section by section, not in one go.
# Needs: az login done, a budget set in lesson 1.4, an app/ folder (server.js + package.json) next to the script, and zip.
set -euo pipefail
RG="rg-labflow-7-3"
LOC="&#36;{LOC:-southeastasia}"
SUFFIX="&#36;{SUFFIX:?set SUFFIX, e.g. SUFFIX=cuong01}"
EMAIL="&#36;{EMAIL:?set EMAIL to your own email address}"
APP="app-labflow-&#36;{SUFFIX}"
RUNTIME="&#36;{RUNTIME:?take it from: az webapp list-runtimes --os linux (form NODE:&lt;version&gt;)}"

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az appservice plan create --resource-group "$RG" --name plan-labflow --sku B1 --is-linux
az webapp create --resource-group "$RG" --plan plan-labflow --name "$APP" --runtime "$RUNTIME"
az webapp config appsettings set --resource-group "$RG" --name "$APP" --output none --settings FAIL_MODE=off
(cd app &amp;&amp; zip -r ../app.zip . -x '*.DS_Store')
az webapp deploy --resource-group "$RG" --name "$APP" --src-path app.zip --type zip
# Turn logging on so the runbook's "logs" step (az webapp log tail) has something to read: the app only console.logs to stdout
az webapp log config --resource-group "$RG" --name "$APP" --application-logging filesystem --level information --docker-container-logging filesystem

# Action group: email (location defaults to Global)
az monitor action-group create --resource-group "$RG" --name ag-labflow-oncall --short-name labflow &#92;
  --action email nguoi-truc "$EMAIL" usecommonalertschema

# Metric alert: Total Http5xx &gt; 5 in a 5-minute window, evaluated every 1 minute, severity 1
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"
AG_ID="$(az monitor action-group show --resource-group "$RG" --name ag-labflow-oncall --query id --output tsv)"
az monitor metrics alert create --resource-group "$RG" --name alert-labflow-5xx --scopes "$APP_ID" &#92;
  --condition "total Http5xx &gt; 5" --window-size 5m --evaluation-frequency 1m --severity 1 &#92;
  --action "$AG_ID" --description "5xx &gt; 5 in 5 minutes; runbook: runbook-5xx.yml"

# Send a test notification WITHOUT causing a real failure
az monitor action-group test-notifications create --resource-group "$RG" --action-group ag-labflow-oncall &#92;
  --alert-type metricstaticthreshold --add-action email nguoi-truc "$EMAIL" usecommonalertschema
echo "APP=$APP"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group create</code> returns JSON with <code>"provisioningState": "Succeeded"</code>; <code>az webapp deploy</code> reports the deployment finished; <code>az webapp log config</code> returns the logging configuration JSON (application logs and container logs written to the file system — without this command, <code>az webapp log tail</code> in the runbook's <code>logs</code> step would be empty because the app only <code>console.log</code>s); <code>az monitor action-group create</code> returns a resource named <code>ag-labflow-oncall</code> in location <code>Global</code>; <code>az monitor metrics alert create</code> returns the rule's JSON with <code>"severity": 1</code>, and <code>"windowSize"</code> and <code>"evaluationFrequency"</code> matching 5 minutes and 1 minute. The <code>test-notifications create</code> command makes your mailbox receive a test email (this can take a few minutes; check spam). <strong>Done when:</strong> the test email arrives, and the portal (Monitor → Alerts → Alert rules) lists <code>alert-labflow-5xx</code> as enabled. Not checked directly: the metric name <code>Http5xx</code> and the runtime constraint — if the rule creation complains about the metric, run <code>az monitor metrics list-definitions --resource "$APP_ID" --output table</code> to see the real name; if the app does not come up, see 4.3 on the startup command.</p></div>
<p><strong>Section 2 — cause the failure and follow the runbook.</strong> Set <code>APP</code> to the name printed at the end of section 1, then run <code>lab-2-gay-loi.sh</code> <em>block by block</em>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.3 — cause a controlled 5xx failure, then follow the runbook. Run section by section (wait for the email between sections). Run after lab-1; set APP to the name printed at the end of lab-1.
set -euo pipefail
RG="rg-labflow-7-3"
APP="&#36;{APP:?set APP=&lt;your web app name&gt;}"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"

# 1) The "bad deploy": one app setting turns every path into a 500 (the app restarts itself when a setting changes)
az webapp config appsettings set --resource-group "$RG" --name "$APP" --output none --settings FAIL_MODE=on
sleep 60
# 2) Send ~90 requests over ~3 minutes to pass the 5-errors-in-5-minutes threshold
for _ in $(seq 1 90); do curl -s -o /dev/null -w "%{http_code} " "https://&#36;{APP}.azurewebsites.net/"; sleep 2; done; echo

# 3) Runbook steps "confirm" and "changed"
az monitor metrics list --resource "$APP_ID" --metrics Http5xx Requests --aggregation Total --interval PT1M --offset 1h --output table
az monitor activity-log list --resource-group "$RG" --offset 2h &#92;
  --query "[].{khi:eventTimestamp,ai:caller,viec:operationName.value,kq:status.value}" --output table

# 4) Runbook steps "rollback" then "verify" — stop here to check the "Fired" email, keep going to see "Resolved"
az webapp config appsettings set --resource-group "$RG" --name "$APP" --output none --settings FAIL_MODE=off
for _ in $(seq 1 30); do curl -s -o /dev/null -w "%{http_code} " "https://&#36;{APP}.azurewebsites.net/"; sleep 10; done; echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> block 2 prints a run of <code>500</code> (about 90 codes). Block 3: a table of <code>Http5xx</code> per minute with numbers above 0 in the minutes you just fired at, and an activity-log table with a write operation (usually of the form <code>Microsoft.Web/sites/config/write</code>) with your own name in the <code>ai</code> column — that is the runbook's "who changed what" step. After a few minutes (metrics and evaluation have a delay) a <strong>Fired</strong> email arrives, severity 1. Block 4: the codes go back to <code>200</code>, and after a while a <strong>Resolved</strong> email arrives. <strong>Done when:</strong> you receive both emails, compare the <code>Fired</code> time with the time you set <code>FAIL_MODE=on</code>, and write down on paper three numbers: when the errors began, when the alert arrived, when recovery came. The first difference is the real <em>detection delay</em> of the rule you set — compare it with the simulation.</p></div>
<p><strong>Section 3 — clean up.</strong> Delete the whole resource group; the web app, plan, action group and rules go with it:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Clean up lab 7.3: delete the whole resource group (web app, plan, action group and alert rules go with it)
set -euo pipefail
az group delete --name "rg-labflow-7-3" --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after a few minutes <code>az group exists --name rg-labflow-7-3</code> prints <code>false</code>. <strong>Done when:</strong> that command prints <code>false</code> and Cost Management shows no new resources from the lab.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if there are too many noisy alerts, or one alert keeps switching on and off (flapping)?</strong> Do not picture "fires every 5 minutes through the whole incident": metric alerts and log alerts v2 are <em>stateful</em> by default — Azure sends one notification at <code>Fired</code> and one at <code>Resolved</code>, and does not repeat while the condition stays true (exactly as in simulations A/B/C: two notifications per episode). The real pain is (a) many noisy rules firing together, and (b) a rule oscillating around its threshold so <code>Fired</code>/<code>Resolved</code> follow each other — like rule A with the 09:40 blip. To reduce it: a longer window, a traffic floor, requiring several consecutive violations, merging duplicate rules. Notifications repeat only when the rule is <strong>stateless</strong> (every activity log alert is stateless; metric and log alerts can be set to it) or auto-mitigate is turned off on a log alert; for log alerts specifically, <code>--mute-actions-duration</code> (in the help of <code>az monitor scheduled-query</code>, not available on metric alerts) blocks notifications for a period after the first one. For metric alerts, and for scheduled muting such as a maintenance window, use an <strong>alert processing rule</strong>; for the exact steps see the <em>alert processing rules</em> documentation.</li>
<li><strong>What if you delete the web app but the rule stays?</strong> A rule pointing at a resource that no longer exists has no data to evaluate, so it says nothing — a "forever green" alert. Keep the rule in the same resource group and the same IaC as the resource so their lifecycles move together.</li>
<li><strong>What if a whole Azure region has an incident?</strong> The alerts you set may also be late or not arrive. That is why Service Health alerts exist, and one reason to also have a check from the outside (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Observability 8.5</a>).</li>
<li><strong>What if the on-call person does not respond?</strong> Our runbook has an <code>escalate</code> step and an <code>escalate_to</code> field. An alert with no escalation path is a promise made to only one person.</li>
</ul>

<h3>Incident corner: the status board went blind exactly when the system broke (AWS S3, 28 Feb 2017)</h3>
<div class="callout warn"><p><strong>A real incident, with AWS's own post-incident report.</strong> On the morning of 28 Feb 2017 the S3 service in US-EAST-1 had an outage: according to the report, an operations command was entered with one input wrong and removed more servers than intended, forcing two S3 subsystems to restart completely (S3 was operating normally again around 1:54 PM PST, per the times in the report). What matters for this lesson: <strong>from the start of the event until 11:37 AM PST, AWS could not update individual services' status on the Service Health Dashboard, because the dashboard's own administration console depended on S3.</strong> They communicated through their Twitter account and banner text, and afterwards changed the console to run across multiple regions. The lesson for your alerting chain: <em>the alert channel and the status board must not depend on the very thing they monitor</em>. Applied to Azure: if the action group only emails through a system in the same region or platform as the app, or the runbook lives in a wiki running on the very infrastructure that is down, you go blind at the worst moment. So: keep the runbook somewhere independent (a repo, a printout), have a second channel besides email, and add an outside check (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Observability 8.5</a>). Source: AWS's post-event summary (link at the bottom).</p></div>
<div class="callout warn"><p><strong>One more hypothetical scenario (not a true story):</strong> a team mutes notifications for the 5xx alert during a weekend maintenance window so the on-call person is not woken by expected errors. On Monday the maintenance is over but the mute is still on; a Tuesday-afternoon deploy raises 5xx all night and <em>nobody knows until a customer calls</em>. What can be verified is the mechanism: Azure lets you suppress notifications on a schedule (alert processing rules) and lets you test the notification path (<code>test-notifications</code>). Prevention: every mute carries an <strong>expiry date and time</strong>; after maintenance run <code>test-notifications</code> and see the bell ring again; record the re-enable in the maintenance ticket itself.</p></div>

<h3>With cuongthai.com (one VPS + Compose + a script): how is this done today, and when is it worth it?</h3>
<p>According to cuongthai.com's operations notes, a finished deploy runs a <strong>smoke test</strong>: it calls the core GET routes, and any route returning 404 marks the deploy as broken (a lesson from 02/07/2026). That is an <em>active check at one moment in time</em>: it catches errors right when you deploy, but says nothing at 3 a.m. when nobody is deploying. On 18/08/2026 the API was down with 502 for about seven minutes because the image was built from the wrong Dockerfile; this lesson's question is: <em>in those seven minutes, who found out first — you or the users?</em> An alert is the <em>continuous</em> check after the smoke test. With one VPS and one operator you do not need an action group: a <code>curl</code> script on a schedule that sends a message to your phone is enough, and much cheaper. The mechanism in this lesson is worth it when: <strong>several people</strong> share on-call (you need a recipient group and escalation), a customer demands <strong>evidence</strong> (alert history, who received it when), the infrastructure has <strong>many resources</strong> you cannot watch by eye, or alerts must connect to tickets and automatic runbooks.</p>

<h3>How a company does it</h3>
<ul>
<li><strong>Alerts live in IaC</strong> (Bicep/Terraform) in the same repo as the resources, with owner/environment/cost tags; thresholds change through pull requests.</li>
<li><strong>Action groups per team, not per person</strong>: use a distribution list or a channel; severity 0–1 calls the on-call person, severity 2 goes to the chat channel, severity 3–4 become tickets. (The exact mapping differs by company — ask the on-call engineer.)</li>
<li><strong>The alert description contains a link to the runbook</strong>: whoever gets the email at 3 a.m. is one click away from the right sheet.</li>
<li><strong>Maintenance windows have an end</strong> through alert processing rules; cleaning noisy alerts is a recurring job, not a "when we have time" job.</li>
<li><strong>Interns usually get Reader/Monitoring Reader</strong> on one resource group of the customer: you read alerts, run the read-only steps of the runbook (confirm, scope, changed), and call the on-call person for production-changing steps. Outsourcing customers often ask "who received the alert when" — write the times in the ticket.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>(Intern/fresher)</strong> "What is an action group? What is the AWS equivalent?" <em>Model answer:</em> a resource listing who is notified and through which channel (email, SMS, webhook, runbook…); many alert rules share it; close to an SNS topic but with many receiver types built in. <em>Dig deeper:</em> "Why separate it from the rule?" — change the on-call person in one place. <em>Common mistake:</em> attaching personal emails to each rule.</li>
<li><strong>(Intern/fresher)</strong> "App Service is returning 5xx in bulk — what do you do in the first 10 minutes?" <em>Model answer:</em> confirm real versus blip; narrow down by path; check the activity log for who changed what; roll back the suspected change (with an approver); verify the numbers; escalate if it is not fixed. <em>Dig deeper:</em> "Why roll back before finding the cause?" — stop the damage first, investigate afterwards from logs. <em>Common mistake:</em> restarting immediately without looking at what changed.</li>
<li><strong>(1–2 years)</strong> "Metric alert or log alert — how do you choose?" <em>Model answer:</em> a simple condition on a ready-made metric that needs a fast reaction means metric; ratios, comparisons, content filtering mean log (accepting ingestion delay and a cost per query run). <em>Dig deeper:</em> "Why does a ratio rule need a traffic floor?" — one failed request on a quiet night is 100% errors. <em>Common mistake:</em> writing "errors above 5%" without a <code>total &gt;= N</code> condition.</li>
<li><strong>(3+ years)</strong> "Design low-noise alerting for a multi-service system." <em>Model answer:</em> alert on user-visible symptoms (error ratio, latency) rather than causes (CPU); route by severity; mute with an expiry; measure alerts per shift and delete the ones that lead to no action; consider SLOs and burn rate. <em>Dig deeper:</em> "How do you know an alert is worth keeping?" — does someone have to do something each time it fires. <em>Common mistake:</em> adding an alert after every incident and never removing any.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>canh-bao/</code>, save <code>du-lieu.mjs</code> and <code>02-metric-alert-mo-phong.mjs</code> from the lesson, run <code>node 02-metric-alert-mo-phong.mjs</code> (Node 22+). Change rule A's threshold from <code>5</code> to <code>8</code> and run again: line A must report <code>fired=1</code> and a false-alarm count of 0.</li>
<li>Save and run <code>03-log-alert-mo-phong.mjs</code>. Change R3's <code>total &gt;= 20</code> to <code>total &gt;= 3</code> and run again: does R3 fire in the <code>dem</code> scenario? (Measured result: yes, just like R2 — a floor of 3 is below the 5 requests of the quiet night, so it no longer blocks anything.) Explain it using the idea of a "traffic floor".</li>
<li>Save <code>runbook-5xx.yml</code> and <code>05-runbook-kiem.mjs</code> (after <code>npm init -y &amp;&amp; npm install js-yaml@4</code>). Delete the <code>approver</code> line in the <code>rollback</code> step and run again: the checker must print a missing-<code>approver</code> error. Then add a new step named <code>restart</code> with an <code>az webapp restart</code> command and no <code>change: true</code> — and see how it gets caught.</li>
<li>Save <code>04-webhook-nhan.mjs</code>, run it, then change <code>TOKEN</code> in the script to another string of your own and run again: test number 5 (wrong token) must still give 401, the other tests as before.</li>
</ol><p><strong>Done when:</strong> you produced exactly the three changes above yourself (A is left with <code>fired=1</code> and zero false alarms; the checker reports the missing <code>approver</code>; the webhook still returns 401 for a wrong token), and you can explain in words why a short window is noisy while a long window is slow to report recovery.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Alert rule</span><span class="v">Scope + condition + action; it only measures and compares with a threshold.</span></div>
<div class="kv"><span class="k">Action group</span><span class="v">A shared phone list: who is notified, through which channel, and whether anything runs automatically.</span></div>
<div class="kv"><span class="k">Window size / evaluation frequency</span><span class="v">How much recent data is combined; how often the rule is checked.</span></div>
<div class="kv"><span class="k">Severity</span><span class="v">A number from 0 (most severe) to 4 (just so you know).</span></div>
<div class="kv"><span class="k">Fired / Resolved</span><span class="v">Condition state set by the machine; different from New/Acknowledged/Closed set by people.</span></div>
<div class="kv"><span class="k">Webhook</span><span class="v">Azure POSTs JSON to an address you provide when an alert changes state.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">The steps, commands and "what you should see" for handling one kind of incident; it can be a document for humans or an Automation script.</span></div>
<div class="kv"><span class="k">Alert processing rule</span><span class="v">Suppresses or adds action groups for alerts on a schedule, e.g. during maintenance.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An alert has three separate parts: the rule measures, the action group calls people, the runbook says what to do — like detectors, the emergency phone list and the "In case of fire" sheet.</li>
<li>Choose the type by job: metric for ready-made numbers that need speed, log search for ratios/comparisons, activity log for "who did what", Service Health for incidents on Azure's side.</li>
<li>A short window is sensitive but noisy, a long window is calm but slow to report recovery; a ratio rule always needs a traffic floor.</li>
<li>Action groups are shared and hold a team mailbox, not a person; send a test after each change; a webhook is a secret URL that needs a token check.</li>
<li>The first runbook should be a human document, in the repo, checkable by a machine; automate only read-only steps, and let a person approve production-changing steps.</li>
<li>For one VPS and one person, a scheduled <code>curl</code> script is enough; Azure Monitor alerts pay off with several on-call people, a need for evidence and many resources.</li>
</ul>
<p>To go further: the matching infrastructure map is on the <a href="/roadmap/devops">DevOps roadmap</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor alerts overview</span><span class="lc-sub">The alert types, the Fired/Resolved and handling states — the official version of the "four kinds" above.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/action-groups" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Action groups</span><span class="lc-sub">The full list of receiver types, limits and how to send a test.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-common-schema" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Common alert schema</span><span class="lc-sub">The real JSON shape your webhook receives — compare it with the hand-built payloads in this lesson before writing real code.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">The official service-mapping table; look up the Monitoring row to see what CloudWatch maps to.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/details/monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor pricing</span><span class="lc-sub">The official price page: what alerts are billed by (rules, time series, query frequency, notification type). The lesson copies no numbers because prices change.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: summary of the 28 Feb 2017 S3 event</span><span class="lc-sub">Source of the incident corner: read the passage about the Service Health Dashboard depending on S3.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗</span>
  <span class="lc-body"><span class="lc-title">Terraform azurerm provider</span><span class="lc-sub">Per-resource docs (monitor_action_group, monitor_metric_alert…) to check argument names for the version you use.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Cảnh báo</span>
<h2>Cảnh báo là lời hứa đánh thức một người: rule đo, action group gọi người, runbook nói người ấy làm gì lúc 3 giờ sáng</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 6:49 · 6:57</strong>, video nói: luật B báo hồi phục lúc 09:30, luật C lúc 09:59.<br><strong>Đúng là:</strong> đó là giờ của bản <strong>mô phỏng</strong>, vốn chuyển sang <code>Resolved</code> ngay lần chấm đạt đầu tiên. Azure thật đợi <strong>ba lần chấm liên tiếp</strong> đều đạt nên báo hồi phục muộn hơn: luật B muộn thêm khoảng 2 phút, luật C khoảng 30 phút.</li></ul></div>
<p class="lead">Bài 7.1 cho bạn kho log, bài 7.2 cho bạn từng request. Nhưng không ai ngồi nhìn màn hình cả đêm. Bài này trả lời câu hỏi: <em>khi App Service bắt đầu trả lỗi 5xx, <strong>ai biết trước — bạn hay khách hàng?</strong></em> Học xong bạn làm được: chọn đúng loại <strong>alert rule</strong> (luật cảnh báo) cho từng việc; hiểu hai núm <strong>window size</strong> (cửa sổ gộp số liệu) và <strong>evaluation frequency</strong> (tần suất chấm) quyết định cảnh báo nhanh hay ồn; dựng <strong>action group</strong> (nhóm hành động: ai nhận, bằng kênh nào) gửi email và webhook; và viết <strong>runbook</strong> (sổ tay xử lý sự cố) đầu tiên cho tình huống "App Service trả 5xx" — sao cho một intern làm theo được mà không cần đoán.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-3-alarms">Cloud AWS 10.3 — Cảnh báo đáng có, gửi qua SNS</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1 — Một cảnh báo là lời hứa sẽ đánh thức ai đó</a>: một cảnh báo đo một số liệu, so với ngưỡng, rồi gửi thông báo tới người nhận; và một cảnh báo chỉ đáng có nếu có người thật phải làm gì đó khi nó kêu. Bài này <strong>không</strong> dạy lại cách suy ra ngưỡng hay SLO/tốc độ đốt (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">9.2</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">9.3</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">9.4 — mệt mỏi vì cảnh báo</a>). Bài này chỉ cho thấy Azure đặt tên, tách phần và dựng chúng <em>khác</em> thế nào.</p></div>

<p>Trong khoá này: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1</a> dạy workspace và KQL; <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2</a> dạy bảng <code>AppRequests</code> (cảnh báo log của bài này chạy trên đúng bảng đó); <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">4.3</a> dạy App Service và deployment slot (cách hoàn tác nhanh); <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> dạy ngân sách — thứ cũng gọi action group mà bạn sắp dựng. Ngay sau bài này: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 — sao lưu và khôi phục</a>; ở cuối khoá, <a href="/courses/azure-devops/learn?lessonSlug=azd-12-3-van-hanh">12.3</a> gom cảnh báo + runbook thành bản bàn giao vận hành.</p>

<h3>Tuần đầu thực tập: "02:40 sáng có email báo 5xx — rồi sao?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án outsourcing. Tuần thứ hai, người trực ca nhờ bạn "để mắt giúp" một đêm. Lúc 02:40 hộp thư reo: <em>"Fired: alert-labflow-5xx"</em>. Bạn chưa từng thấy cảnh báo này. Ba câu hỏi ập tới cùng lúc: <strong>đây có phải lỗi thật không? hỏng ở đâu? mình được phép bấm gì?</strong> Nếu không có runbook, bạn sẽ đoán — và đoán lúc 3 giờ sáng là cách biến một sự cố nhỏ thành sự cố lớn. Bài này dựng cả ba mảnh: cái làm email reo, cái quyết định email gửi cho ai, và tờ giấy trả lời ba câu hỏi trên.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Loại cảnh báo và so với CloudWatch alarm</div><div class="lz-nsub">Metric, log, activity log; bảng đối chiếu AWS ↔ Azure; chạy thử az --help thật</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hai núm: cửa sổ và tần suất; đếm hay tỉ lệ</div><div class="lz-nsub">Hai mô phỏng chạy thật trên cùng một đêm dữ liệu giả</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Action group: email, webhook, runbook tự động</div><div class="lz-nsub">Một đầu nhận webhook thật chạy ở 127.0.0.1</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Runbook đầu tiên cho "App Service trả 5xx"</div><div class="lz-nsub">Viết như mã (YAML), kiểm bằng máy, rồi diễn tập bằng app lab</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lab trên tài khoản của bạn và cuongthai.com</div><div class="lz-nsub">Chuỗi lệnh có dọn dẹp; khi nào một VPS với script vẫn đủ</div></div></div>
</div>

<h3>Liên tưởng: hệ thống báo cháy của một toà nhà</h3>
<p>Một toà nhà có ba thứ riêng biệt. <strong>Cảm biến khói</strong> trên trần: chỉ làm một việc — đo và so với ngưỡng (đây là <em>alert rule</em>). <strong>Bảng nối chuông và danh bạ khẩn cấp</strong>: cảm biến kêu thì rung chuông tầng nào, gọi bảo vệ nào, gọi cứu hoả không (đây là <em>action group</em>). <strong>Tờ "Khi có cháy"</strong> dán cạnh cầu thang: bước một làm gì, bước hai làm gì, không cứu được thì gọi ai (đây là <em>runbook</em>). Điểm quan trọng: ba thứ <em>tách rời</em>. Đổi bảo vệ trực đêm thì sửa danh bạ một chỗ, không phải leo lên trần thay từng cảm biến. Azure làm đúng như vậy: một action group dùng chung cho nhiều rule.</p>

<h3>Đối chiếu CloudWatch alarm + SNS ↔ Azure Monitor alerts</h3>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS (bạn đã học)</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Đo một số liệu, so ngưỡng</td><td>CloudWatch alarm</td><td>Metric alert rule</td><td>Cửa sổ gộp (window size) và tần suất chấm (evaluation frequency) là hai núm riêng; mức nghiêm trọng 0–4 gắn ngay trong rule</td></tr>
<tr><td>Trạng thái</td><td>OK / ALARM / INSUFFICIENT_DATA</td><td>Điều kiện <code>Fired</code>/<code>Resolved</code> <em>và</em> trạng thái xử lý <code>New</code>/<code>Acknowledged</code>/<code>Closed</code></td><td>Azure tách "máy thấy gì" khỏi "người đã nhận chưa"</td></tr>
<tr><td>Chỗ gom người nhận</td><td>SNS topic + subscription</td><td>Action group</td><td>Action group đã gồm sẵn nhiều loại receiver: email, SMS, webhook, Automation runbook, Function, Logic App…</td></tr>
<tr><td>Cảnh báo từ nội dung log</td><td>Metric filter → metric → alarm</td><td>Log search alert (chạy câu KQL theo lịch)</td><td>Rule chạy thẳng câu KQL, không cần đổi log thành metric trước</td></tr>
<tr><td>"Ai vừa làm gì với tài nguyên?"</td><td>CloudTrail + EventBridge rule</td><td>Activity log alert</td><td>Gần giống, không 1–1: activity log là nhật ký thao tác trên tầng quản lý (ai tạo/xoá/sửa)</td></tr>
<tr><td>Việc nhà cung cấp tự gặp sự cố</td><td>AWS Health</td><td>Service Health / Resource Health alert</td><td>Cùng ý: báo khi sự cố nằm ở phía nhà cung cấp, không phải ứng dụng bạn</td></tr>
<tr><td>Tự chạy việc khi cảnh báo kêu</td><td>Lambda / SSM Automation</td><td>Automation runbook, Function, Logic App (đều là loại receiver)</td><td>Gọi từ chính action group</td></tr>
<tr><td>Ngưỡng tự học theo lịch sử</td><td>CloudWatch anomaly detection alarm</td><td>Dynamic thresholds của metric alert</td><td>Gần nhau về ý, không 1–1; xem đoạn «ngưỡng cố định và ngưỡng động» bên dưới</td></tr>
<tr><td>Ngân sách vượt ngưỡng</td><td>AWS Budgets → SNS</td><td>Cost Management budget → action group</td><td>Cùng action group với cảnh báo kỹ thuật (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>)</td></tr>
</tbody>
</table>
<p>Bảng đối chiếu dịch vụ chính thức nằm ở trang <em>AWS to Azure services</em> (link cuối bài). Cột "khác ở đâu" là phần bạn cần nhớ: người từng dùng CloudWatch hay đặt <em>mọi thứ</em> vào alarm; ở Azure bạn phải nghĩ <strong>ba phần tách rời</strong> (rule — action group — người xử lý).</p>

<h3>Bốn loại cảnh báo: chọn loại nào cho việc nào</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Metric alert (cảnh báo số đo)</span><span class="v">Số đo có sẵn trên tài nguyên, ví dụ <code>Http5xx</code> của App Service. Chấm thường xuyên theo chu kỳ; hợp việc "có đang hỏng không" cần phản ứng nhanh.</span></div>
<div class="kv"><span class="k">Log search alert (cảnh báo tìm trong log)</span><span class="v">Chạy một câu KQL theo lịch trên workspace (bài 7.1). Hợp điều kiện phức tạp: tỉ lệ lỗi, so sánh hai bảng. Chậm hơn một chút vì phải chờ log được nạp vào workspace.</span></div>
<div class="kv"><span class="k">Activity log alert (cảnh báo nhật ký thao tác)</span><span class="v">Báo khi có thao tác trên tầng quản lý: ai xoá resource group, ai đổi cấu hình. Không nói gì về request của người dùng.</span></div>
<div class="kv"><span class="k">Service Health / Resource Health</span><span class="v">Báo khi sự cố nằm ở phía Azure (vùng, dịch vụ) chứ không phải mã của bạn. Giúp bạn khỏi mất một giờ debug thứ không phải của mình.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Số đo có sẵn trên tài nguyên chưa?</span><span class="lz-d">Có (Http5xx, CPU…) và điều kiện đơn giản → metric alert</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Cần tỉ lệ, so sánh, lọc theo nội dung?</span><span class="lz-d">Viết KQL → log search alert</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Điều cần biết là "ai vừa làm gì"?</span><span class="lz-d">Activity log alert</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Nghi lỗi của nhà cung cấp?</span><span class="lz-d">Service/Resource Health</span></div>
</div>

<p><strong>Ngưỡng cố định và ngưỡng động.</strong> Mọi ví dụ trong bài dùng <em>ngưỡng cố định</em> (<code>Http5xx</code> lớn hơn 5). Metric alert của Azure còn có <strong>dynamic thresholds</strong> (ngưỡng động): Azure học hành vi lịch sử của số đo (kể cả theo giờ trong ngày, ngày trong tuần) rồi tự tính khoảng «bình thường» và báo khi số đo ra ngoài; phía AWS, ý gần nhất là <em>anomaly detection alarm</em> (hai bên gần nhau về ý, không 1–1). Hợp với số đo có nhịp riêng và nhiễu như CPU hay lưu lượng. <strong>Nên tránh</strong> khi: dữ liệu quá ít (theo tài liệu, rule không báo trước khi gom đủ khoảng ba ngày và 30 mẫu; nhịp theo tuần cần nhiều tuần lịch sử); số đo mới vừa tạo; hoặc khi cần ngưỡng giải thích được. Với lỗi 5xx của app, đội thường chọn <em>ngưỡng cố định</em> (hoặc tỉ lệ có sàn như phần log bên dưới) vì «bình thường» là gần 0 và ngưỡng cố định gắn thẳng với cam kết với khách; tài liệu Microsoft liệt kê cả số đo kiểu error rate là hợp với ngưỡng động, nên đây là lựa chọn thiết kế chứ không phải luật. Ngưỡng động cũng chậm bắt sự cố trôi từ từ và có phụ phí tính tiền.</p>
<h3>Xem trực tiếp: Azure CLI nói gì (chạy thật, không cần tài khoản)</h3>
<p>Trước khi dựng gì, hãy để chính CLI mô tả các lệnh. Chỉ dùng <code>--help</code> và <code>az version</code>, không đăng nhập, nên không chạm tài khoản nào. Trên máy soạn: Azure CLI 2.93.0; máy bạn có thể khác bản — cú pháp có thể lệch đôi chút, hãy tin <code>--help</code> trên máy bạn hơn bài này.</p>
<pre><code class="language-bash">az version
az monitor metrics alert create --help
az monitor action-group create --help
az monitor action-group test-notifications create --help
az monitor activity-log alert create --help
az monitor scheduled-query create --help   # có thể hỏi cài extension</code></pre>
<div class="out">az version → azure-cli 2.93.0

$ az monitor metrics alert create --help
  az monitor metrics alert create : Create a metric-based alert rule.
  --condition [Required] : The condition which triggers the rule. It can be created by 'az monitor metrics alert condition create' command. Usage: --condition {avg,min,max,total,count} [NAMESPACE.]METRIC [{=,!=,&gt;,&gt;=,&lt;,&lt;=} THRESHOLD]
  --window-size : Time over which to aggregate metrics in "##h##m##s" format. Default: 5m.
  --evaluation-frequency : Frequency with which to evaluate the rule in "##h##m##s" format. Default: 1m.
  --severity : Severity of the alert from 0 (critical) to 4 (verbose). Default: 2.
  --auto-mitigate : Automatically resolve the alert. Allowed values: false, true.
  --action -a : Add an action group and optional webhook properties to fire when the alert is triggered. Usage: --action ACTION_GROUP_NAME_OR_ID [KEY=VAL [KEY=VAL ...]]

$ az monitor action-group create --help
  az monitor action-group create : Create a new action group.
  --group-short-name --short-name : The short name of the action group. This will be used in SMS messages.
  --location -l : Location. Values from: &#96;az account list-locations&#96;. You can configure the default location using &#96;az configure --defaults location=&lt;location&gt;&#96;. When not specified, the location of the resource group will be

$ az monitor action-group test-notifications create --help
  az monitor action-group test-notifications create : Create an action group test-notifications.
  --alert-type [Required] : The value of the supported alert type. Supported alert type values are: servicehealth, metricstaticthreshold, metricsdynamicthreshold, logalertv2, smartalert, webtestalert,

$ az monitor activity-log alert create --help
  az monitor activity-log alert create : Create a default activity log alert rule.
  --condition -c : The condition that will cause the alert rule to activate. The format is FIELD=VALUE[ and FIELD=VALUE...] The possible values for the field are 'resourceId', 'category', 'caller',
  --action-group -a : Add an action group. Accepts space-separated action group identifiers. The identifier can be the action group's name or its resource ID. Support shorthand-syntax, json-file and yaml-

Ghi chú: "az monitor scheduled-query" là phần mở rộng (extension) — xem tiếp ở dòng dưới.
  --window-size : Time over which to aggregate metrics in "##h##m##s" format. Default: 5m.
  --auto-mitigate : The flag that indicates whether the alert should be automatically resolved or not. The default is true. Allowed values: false, true. Default: True.
  --mad --mute-actions-duration : Mute actions for the chosen period of time (in ISO 8601 duration format) after the alert is fired.</div>
<p>Ba điều đọc ra từ output: (1) metric alert mặc định <strong>cửa sổ 5 phút, chấm mỗi 1 phút, mức nghiêm trọng 2</strong>; (2) <code>--severity</code> chạy từ <strong>0 (critical)</strong> tới <strong>4 (verbose)</strong>; (3) <code>test-notifications</code> có sẵn kiểu thử cho <code>metricstaticthreshold</code>, <code>logalertv2</code>, <code>activitylog</code> và cả <code>budget</code> — tức là bạn thử được đường gửi mà không cần gây lỗi thật. Riêng log search alert (<code>az monitor scheduled-query</code>) là một <strong>extension</strong> của CLI (phần mở rộng cài thêm) và trên máy soạn nó hiện ở dạng preview (bản xem trước) — kiểm trang tài liệu hiện hành khi dùng; bài này vì vậy cho thêm bản Terraform ở dưới.</p>

<h3>Một cảnh báo gồm ba phần, và hai trạng thái</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Scope (phạm vi)</span><span class="lz-v">Rule nhìn vào tài nguyên nào: một web app, một workspace, cả một resource group</span></div>
<div class="lz-layer"><span class="lz-k">2 · Condition (điều kiện)</span><span class="lz-v">Số đo nào, gộp kiểu gì (Total, Average…), so ngưỡng nào, trong cửa sổ bao lâu, chấm bao lâu một lần</span></div>
<div class="lz-layer"><span class="lz-k">3 · Action (hành động)</span><span class="lz-v">Gọi action group nào khi đổi trạng thái; mức nghiêm trọng 0–4 đi kèm</span></div>
<div class="lz-layer"><span class="lz-k">Trạng thái 1: điều kiện</span><span class="lz-v"><code>Fired</code> khi điều kiện đúng, <code>Resolved</code> khi hết đúng qua ba lần chấm liên tiếp với metric alert (nếu bật tự giải quyết)</span></div>
<div class="lz-layer"><span class="lz-k">Trạng thái 2: xử lý</span><span class="lz-v"><code>New</code> → <code>Acknowledged</code> → <code>Closed</code>: do con người đổi, không phải máy</span></div>
</div>
<p>Hai trạng thái độc lập là chỗ người học AWS hay nhầm: cảnh báo có thể đã <code>Resolved</code> (số liệu ổn lại) mà vẫn <code>New</code> (chưa ai xác nhận đã đọc) — và đó chính xác là thứ bạn cần ghi vào báo cáo sự cố. Ví dụ rule cho App Service (chỉ in, chưa chạy ở đây; chuỗi hoàn chỉnh nằm trong lab bên dưới):</p>
<pre><code class="language-bash">az monitor metrics alert create --resource-group "$RG" --name alert-labflow-5xx --scopes "$APP_ID" &#92;
  --condition "total Http5xx &gt; 5" --window-size 5m --evaluation-frequency 1m --severity 1 &#92;
  --action "$AG_ID"</code></pre>
<p>Đọc: "<em>Cứ mỗi 1 phút, cộng số lỗi 5xx của 5 phút gần nhất; nếu lớn hơn 5 thì báo mức 1 và gọi action group.</em>" Tên số đo <code>Http5xx</code> là định danh trong Azure Monitor (portal hiển thị bằng một tên dễ đọc hơn); cách chắc chắn là tự hỏi tài nguyên của bạn bằng <code>az monitor metrics list-definitions --resource "$APP_ID"</code>.</p>

<h3>Chạy thử 1 — cửa sổ và tần suất: nhanh hay ồn? (mô phỏng, nhìn thấy)</h3>
<p>Dữ liệu giả cho một buổi sáng của <code>labflow-api</code> (giờ UTC, xác định chứ không ngẫu nhiên thật): khoảng 30 request mỗi phút; <strong>09:12</strong> một bản deploy xấu làm phần lớn request trả 500; <strong>09:26</strong> hoàn tác thì hết lỗi; <strong>09:40</strong> có một "gợn" 6 lỗi trong đúng một phút (một instance khởi động lại). Dữ liệu do một <strong>LCG</strong> sinh ra — LCG là bộ sinh số giả ngẫu nhiên cố định hạt: chạy lại ra y hệt, nên output trong bài kiểm lại được. <strong>Kết luận trước, mã sau:</strong> cửa sổ ngắn báo nhanh nhưng ồn, cửa sổ dài êm nhưng báo hồi phục chậm; đọc output và phần giải thích trước, mã đầy đủ nằm ở cuối phần này để đối chiếu.</p>
<p>Mô phỏng thứ nhất áp đúng quy tắc của metric alert: cứ mỗi <em>frequency</em> thì cộng <code>Http5xx</code> trong <em>window</em> gần nhất, so với ngưỡng; đúng thì <code>Fired</code>, sai trở lại thì <code>Resolved</code>. Nó <strong>không phải</strong> Azure Monitor thật: bỏ qua độ trễ thu thập số liệu, ngưỡng động, chiều (dimension) và giới hạn tốc độ thông báo. Một chỗ khác nữa phải nhớ: Azure thật chỉ coi metric alert là <code>Resolved</code> khi điều kiện không còn đúng ở <strong>ba lần chấm liên tiếp</strong> (<a href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview#stateful-alerts" target="_blank" rel="noopener">trang alerts overview</a>), còn mô phỏng đổi ngay ở lần đầu; vậy các mốc <code>Resolved</code> bên dưới trên Azure đến muộn hơn hai lần chấm (A và B: khoảng 2 phút; C: khoảng 30 phút). Cách gộp: <code>Total</code> là cộng mọi giá trị trong cửa sổ (ở đây số lỗi 5xx), <code>Average</code> là trung bình, <code>Count</code> là đếm số điểm dữ liệu. Cột «trễ so với lỗi đầu» là số phút từ lúc lỗi bắt đầu (09:12) tới phút <code>Fired</code> đầu tiên — số liệu được gộp theo từng phút (một «bucket» = một ô một phút), nên 1 phút nghĩa là báo ngay ở ô đầu tiên.</p>
<div class="out">MÔ PHỎNG (không phải Azure Monitor thật) — luật: total Http5xx &gt; 5, dữ liệu 09:00–09:59 UTC (du-lieu.mjs)
phút 09:12 bắt đầu bản deploy xấu, 09:26 hoàn tác; 09:40 có gợn 6 lỗi trong đúng một phút

A  window=1m  frequency=1m         fired=2 giả=1 trễ so với lỗi đầu: 1 phút thông báo=4
    09:12 Fired    Total Http5xx trong cửa sổ = 21
    09:26 Resolved Total Http5xx trong cửa sổ = 0
    09:40 Fired    Total Http5xx trong cửa sổ = 7
    09:41 Resolved Total Http5xx trong cửa sổ = 0
B  window=5m  frequency=1m         fired=2 giả=1 trễ so với lỗi đầu: 1 phút thông báo=4
    09:12 Fired    Total Http5xx trong cửa sổ = 21
    09:30 Resolved Total Http5xx trong cửa sổ = 1
    09:40 Fired    Total Http5xx trong cửa sổ = 7
    09:45 Resolved Total Http5xx trong cửa sổ = 0
C  window=15m frequency=15m        fired=1 giả=0 trễ so với lỗi đầu: 3 phút thông báo=2
    09:14 Fired    Total Http5xx trong cửa sổ = 55
    09:59 Resolved Total Http5xx trong cửa sổ = 1</div>
<p>Đọc kết quả. Cả ba luật bắt được sự cố thật (sau 1–3 phút). Khác nhau ở phần còn lại:</p>
<ul>
<li><strong>A (cửa sổ 1 phút)</strong>: báo gần như tức thì, <em>nhưng</em> gợn 09:40 cũng làm nó <code>Fired</code> rồi <code>Resolved</code> ngay phút sau — bốn thông báo cho một sự cố thật và một gợn. Người trực nhận hai lần "Fired" và không biết lần nào đáng sợ.</li>
<li><strong>B (cửa sổ 5 phút, chấm mỗi phút)</strong>: cũng bắt gợn, và còn có đuôi: sự cố hết lúc 09:26 nhưng <code>Resolved</code> chỉ đến 09:30 vì cửa sổ vẫn nhớ các phút lỗi cũ.</li>
<li><strong>C (cửa sổ 15 phút)</strong>: không có báo động giả, nhưng gợn 09:40 vẫn nằm trong cửa sổ cuối nên <code>Resolved</code> chỉ tới 09:59 — khoảng nửa tiếng sau khi sự cố thật đã hết. Cửa sổ dài báo sự cố chậm hơn vài phút (3 so với 1) và còn "nhớ" gợn cũ rất lâu.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn cửa sổ và ngưỡng theo cảm giác.</strong> Cửa sổ ngắn: nhạy nhưng ồn (A). Cửa sổ dài: êm nhưng chậm báo hồi phục (C). Không có cặp "đúng" chung — nó phụ thuộc lưu lượng và tác hại của một phút lỗi với khách. Cách làm: chạy lại mô phỏng với số liệu thật của bạn (bài 7.1, 7.2 cho bạn bảng), thử đổi ngưỡng của A từ 5 lên 8 (kết quả đo trên máy soạn: A chỉ còn một lần <code>Fired</code>, không báo gợn) và xem chi phí của mỗi kiểu sai. Cách suy ra ngưỡng có phương pháp nằm ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-2-nguong-suy-ra">Observability 9.2</a>.</p></div>
<p><strong>Mã đầy đủ của Chạy thử 1</strong> (đọc sau khi đã hiểu kết quả ở trên). Lưu bộ sinh dữ liệu thành <code>du-lieu.mjs</code>:</p>
<pre><code class="language-javascript">// Dữ liệu tổng hợp DUY NHẤT cho các demo của bài 7.3 (xác định, không ngẫu nhiên thật: bộ sinh số LCG hạt cố định).
// Hai kịch bản, mỗi phút một nhóm request của labflow-api (giờ UTC):
//   "ngay"  09:00–09:59: ~30 request/phút. 09:12 có bản deploy xấu → phần lớn request trả 500; 09:26 hoàn tác → hết lỗi.
//           09:40 có một "gợn" 6 lỗi trong đúng một phút (một instance khởi động lại).
//   "dem"   03:00–03:09: ~1 request/phút; 03:04 có đúng 1 request lỗi 500.
function lcg(seed) { let s = seed &gt;&gt;&gt; 0; return () =&gt; ((s = (Math.imul(s, 1664525) + 1013904223) &gt;&gt;&gt; 0) / 2 ** 32); }
const hhmm = (base, m) =&gt; { const t = base + m; return &#96;&#36;{String(Math.floor(t / 60) % 24).padStart(2, '0')}:&#36;{String(t % 60).padStart(2, '0')}&#96;; };

export function sinh(kichban) {
  const rnd = lcg(kichban === 'ngay' ? 7 : 11);
  const rows = [];
  const cfg = kichban === 'ngay' ? { base: 9 * 60, phut: 60 } : { base: 3 * 60, phut: 10 };
  for (let m = 0; m &lt; cfg.phut; m++) {
    const gio = hhmm(cfg.base, m);
    let n, loi;
    if (kichban === 'ngay') {
      n = 24 + Math.floor(rnd() * 13);                       // 24..36 request/phút
      const hong = m &gt;= 12 &amp;&amp; m &lt; 26;                        // 09:12–09:25: bản deploy xấu
      const goi = m === 40 ? 6 : 0;                          // 09:40: gợn 6 lỗi
      loi = hong ? Math.round(n * (0.55 + rnd() * 0.15)) : goi + (rnd() &lt; 0.15 ? 1 : 0);
    } else { n = 1; loi = m === 4 ? 1 : 0; }
    for (let i = 0; i &lt; n; i++) rows.push({ TimeGenerated: gio, ResultCode: i &lt; loi ? '500' : '200', AppRoleName: 'labflow-api' });
  }
  const phut = [...new Set(rows.map((r) =&gt; r.TimeGenerated))].map((t) =&gt; {
    const rs = rows.filter((r) =&gt; r.TimeGenerated === t);
    return { t, requests: rs.length, http5xx: rs.filter((r) =&gt; r.ResultCode.startsWith('5')).length };
  });
  return { rows, phut };
}</code></pre>
<p>Rồi lưu mô phỏng thành <code>02-metric-alert-mo-phong.mjs</code> cạnh nó, chạy bằng Node 22+:</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure Monitor thật) — quy tắc theo learn.microsoft.com/azure/azure-monitor/alerts/alerts-types (cảnh báo metric):
// cứ mỗi "evaluation frequency" luật được chấm một lần; mỗi lần gộp số liệu của "window size" phút gần nhất (ở đây: Total của Http5xx),
// so với ngưỡng; điều kiện đúng ⇒ Fired, sai trở lại ⇒ Resolved (tự giải quyết). Mỗi lần đổi trạng thái là một lần gọi action group.
// BỎ QUA: độ trễ thu thập metric, ngưỡng động (dynamic thresholds), chiều (dimension), nhiều time series, giới hạn tốc độ thông báo.
import { sinh } from './du-lieu.mjs';
const { phut } = sinh('ngay');
const tt = (t) =&gt; { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const bat0 = tt(phut[0].t);
const tong = (i, w) =&gt; phut.slice(Math.max(0, i - w + 1), i + 1).reduce((s, p) =&gt; s + p.http5xx, 0);   // Total trong (i-w, i]
function chay(ten, w, f, nguong) {
  let fired = false, tu = null; const dong = [];
  for (let i = f - 1; i &lt; phut.length; i += f) {                                                        // chấm tại cuối mỗi chu kỳ f phút
    const v = tong(i, w), dang = v &gt; nguong;
    if (dang &amp;&amp; !fired) { fired = true; tu = i; dong.push({ s: 'Fired', t: phut[i].t, v }); }
    else if (!dang &amp;&amp; fired) { fired = false; dong.push({ s: 'Resolved', t: phut[i].t, v }); }
  }
  const batDau = dong.filter((d) =&gt; d.s === 'Fired').map((d) =&gt; tt(d.t) - bat0);
  const that = batDau.filter((p) =&gt; p &gt;= 12 &amp;&amp; p &lt; 26 + w).length;                                      // lần Fired do sự cố thật 09:12–09:25
  const gia = batDau.length - that;
  const dau = dong.find((d) =&gt; d.s === 'Fired');
  console.log(&#96;&#36;{ten.padEnd(34)} fired=&#36;{String(batDau.length).padStart(1)} giả=&#36;{gia} trễ so với lỗi đầu: &#36;{dau ? tt(dau.t) - bat0 - 12 + 1 + ' phút' : '-'} thông báo=&#36;{dong.length}&#96;);
  for (const d of dong) console.log(&#96;    &#36;{d.t} &#36;{d.s.padEnd(8)} Total Http5xx trong cửa sổ = &#36;{d.v}&#96;);
}
console.log('MÔ PHỎNG (không phải Azure Monitor thật) — luật: total Http5xx &gt; 5, dữ liệu 09:00–09:59 UTC (du-lieu.mjs)');
console.log(&#96;phút 09:12 bắt đầu bản deploy xấu, 09:26 hoàn tác; 09:40 có gợn 6 lỗi trong đúng một phút&#92;n&#96;);
chay('A  window=1m  frequency=1m', 1, 1, 5);
chay('B  window=5m  frequency=1m', 5, 1, 5);
chay('C  window=15m frequency=15m', 15, 15, 5);</code></pre>

<h3>Cảnh báo log: đếm, hay tỉ lệ có chặn ít traffic?</h3>
<p>Metric alert đếm lỗi tuyệt đối. Nhưng 6 lỗi trong 5 phút là thảm hoạ với app 30 request/phút và là tiếng ồn với app triệu request. Log search alert cho bạn viết <strong>tỉ lệ</strong> bằng KQL (ngôn ngữ truy vấn của 7.1). Câu KQL dưới đây chỉ trả ra một dòng khi <em>tổng request ít nhất 20 và lỗi quá 5%</em>; rule chỉ cần "có dòng nào không":</p>
<pre><code class="language-sql">AppRequests
| summarize total = count(), failed = countif(ResultCode startswith "5")
| extend rate = todouble(failed) / total
| where total &gt;= 20 and rate &gt; 0.05</code></pre>
<p>Cửa sổ thời gian (window) do chính rule quyết định, nên đừng tự thêm bộ lọc thời gian vào câu truy vấn kẻo hai mốc lệch nhau. Mô phỏng thứ hai chạy ba luật trên hai buổi: một <strong>đêm vắng</strong> (03:00–03:09, mỗi phút một request — ban đêm gần như không ai dùng, và chọn 1 request/phút để thấy rõ luật tỉ lệ không sàn bị một request hỏng làm kêu; đúng một request lỗi lúc 03:04) và <strong>sáng hôm có sự cố</strong>. Nó không phân tích KQL — mỗi luật in câu KQL cạnh phép tính JavaScript tương đương — và bỏ qua độ trễ nạp log, <em>failing periods</em> (số lần vi phạm liên tiếp cần có) và chiều.</p>
<div class="out">MÔ PHỎNG (không phải KQL/Azure Monitor thật) — truy vấn tương đương:
  R1 đếm: AppRequests | where ResultCode startswith "5" | summarize failed=count()
  R2 tỉ lệ: AppRequests | summarize total=count(), failed=countif(ResultCode startswith "5") | extend rate=todouble(failed)/total | where rate &gt; 0.05
  R3 tỉ lệ + chặn ít traffic: … | where total &gt;= 20 and rate &gt; 0.05

Kịch bản "dem": window=5m, frequency=5m
  R1 đếm   : failed &gt; 5                                → im lặng
  R2 tỉ lệ : rate &gt; 5%                                 → vi phạm 1/2 lần chấm, lần đầu 03:04 (total=5, failed=1)
  R3 tỉ lệ + chặn ít traffic: total&gt;=20 and rate&gt;5%    → im lặng

Kịch bản "ngay": window=5m, frequency=5m
  R1 đếm   : failed &gt; 5                                → vi phạm 5/12 lần chấm, lần đầu 09:14 (total=138, failed=54)
  R2 tỉ lệ : rate &gt; 5%                                 → vi phạm 4/12 lần chấm, lần đầu 09:14 (total=138, failed=54)
  R3 tỉ lệ + chặn ít traffic: total&gt;=20 and rate&gt;5%    → vi phạm 4/12 lần chấm, lần đầu 09:14 (total=138, failed=54)</div>
<p>Đêm vắng: luật đếm (R1) im lặng — đúng; luật tỉ lệ <em>không chặn</em> (R2) kêu vì 1 lỗi trên 5 request là 20% — báo động giả; luật có chặn (R3) im lặng. Buổi sáng sự cố: cả ba kêu. Và gợn 09:40 (7 lỗi trong cửa sổ, nhưng chỉ khoảng 4,8% số request trong cửa sổ (7 trên 145) — số này tính từ chính dữ liệu giả): R1 kêu thêm một lần, R2/R3 không — đó là 5 so với 4 lần vi phạm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — luật tỉ lệ không có sàn lưu lượng.</strong> "Lỗi quá 5%" lúc 3 giờ sáng chỉ cần một request hỏng là kêu, người trực bị đánh thức vì một lần bấm nhầm. Luôn thêm điều kiện <code>total &gt;= N</code> và chọn <code>N</code> theo lưu lượng thật của bạn. Đổi lại, nếu lưu lượng tụt về 0 vì <em>chính sự cố</em> (app chết hẳn), luật tỉ lệ cũng im lặng — vì vậy luật tỉ lệ và luật "không có request nào" nên đi đôi.</p></div>
<p><strong>Mã đầy đủ của mô phỏng thứ hai</strong> (đọc sau). Lưu thành <code>03-log-alert-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure Monitor / KQL thật) — quy tắc theo learn.microsoft.com/azure/azure-monitor/alerts/alerts-types (cảnh báo tìm kiếm log):
// cứ mỗi evaluation frequency, chạy truy vấn trên các dòng log nằm trong "window" gần nhất, lấy một số đo (ở đây: số dòng, hoặc tỉ lệ), so với ngưỡng.
// Ta KHÔNG phân tích câu KQL: mỗi luật in câu KQL cạnh phép tính JavaScript tương đương. BỎ QUA: độ trễ nạp log, "failing periods", chiều, mute actions.
import { sinh } from './du-lieu.mjs';
const tt = (t) =&gt; { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const LUAT = [
  { ten: 'R1 đếm   : failed &gt; 5', kql: 'AppRequests | where ResultCode startswith "5" | summarize failed=count()', dk: (a) =&gt; a.failed &gt; 5 },
  { ten: 'R2 tỉ lệ : rate &gt; 5%', kql: 'AppRequests | summarize total=count(), failed=countif(ResultCode startswith "5") | extend rate=todouble(failed)/total | where rate &gt; 0.05', dk: (a) =&gt; a.total &gt; 0 &amp;&amp; a.failed / a.total &gt; 0.05 },
  { ten: 'R3 tỉ lệ + chặn ít traffic: total&gt;=20 and rate&gt;5%', kql: '… | where total &gt;= 20 and rate &gt; 0.05', dk: (a) =&gt; a.total &gt;= 20 &amp;&amp; a.failed / a.total &gt; 0.05 },
];
function danhGia(kichban, w, f) {
  const { rows } = sinh(kichban); const phut = [...new Set(rows.map((r) =&gt; r.TimeGenerated))];
  console.log(&#96;&#92;nKịch bản "&#36;{kichban}": window=&#36;{w}m, frequency=&#36;{f}m&#96;);
  for (const l of LUAT) {
    const dong = []; let lan = 0;
    for (let i = f - 1; i &lt; phut.length; i += f) {
      const cuaSo = new Set(phut.slice(Math.max(0, i - w + 1), i + 1));
      const rs = rows.filter((r) =&gt; cuaSo.has(r.TimeGenerated));
      const a = { total: rs.length, failed: rs.filter((r) =&gt; r.ResultCode.startsWith('5')).length };
      lan++;
      if (l.dk(a)) dong.push(&#96;&#36;{phut[i]} (total=&#36;{a.total}, failed=&#36;{a.failed})&#96;);
    }
    console.log(&#96;  &#36;{l.ten.padEnd(52)} → &#36;{dong.length ? 'vi phạm ' + dong.length + '/' + lan + ' lần chấm, lần đầu ' + dong[0] : 'im lặng'}&#96;);
  }
}
console.log('MÔ PHỎNG (không phải KQL/Azure Monitor thật) — truy vấn tương đương:');
for (const l of LUAT) console.log(&#96;  &#36;{l.ten.split(':')[0].trim()}: &#36;{l.kql}&#96;);
danhGia('dem', 5, 5);
danhGia('ngay', 5, 5);</code></pre>

<h3>Action group: gom người và việc vào một chỗ</h3>
<p>Action group là một resource riêng (vùng mặc định <code>Global</code> theo help ở trên) liệt kê <strong>receiver</strong> — người hoặc hệ thống nhận thông báo. Nhiều rule trỏ vào cùng một action group; đổi người trực chỉ sửa ở một nơi. Từ <code>--help</code> thật: email, SMS, voice (gọi điện), Azure app push, webhook, ARM role (gửi email cho người giữ một role Azure), Automation runbook, Logic App, Azure Function, Event Hub, ITSM.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Email / SMS / voice</span><span class="v">Cho con người. Tên ngắn (<code>--short-name</code>) dùng trong tin SMS.</span></div>
<div class="kv"><span class="k">Webhook (móc gọi HTTP)</span><span class="v">Azure gửi một yêu cầu POST chứa JSON tới địa chỉ của bạn — kênh chat, hệ thống ticket, một dịch vụ Node của bạn.</span></div>
<div class="kv"><span class="k">Automation runbook / Function / Logic App</span><span class="v">Chạy một đoạn tự động khi cảnh báo kêu — nhưng chỉ nên cho bước an toàn, xem phần runbook.</span></div>
<div class="kv"><span class="k">Common alert schema (lược đồ cảnh báo chung)</span><span class="v">Một hình dạng JSON thống nhất cho mọi loại cảnh báo; bật bằng <code>usecommonalertschema</code> ở từng receiver. Nhờ đó một đầu nhận xử lý được cả metric lẫn log.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn email cá nhân của một người vào action group.</strong> Người đó nghỉ phép, đổi việc hay chặn email lạ thì cảnh báo rơi vào hư không mà rule vẫn "xanh". Dùng nhóm thư (distribution list) hoặc kênh chung, và <em>gửi thử</em> bằng <code>az monitor action-group test-notifications create</code> sau mỗi lần đổi người nhận. Đã gửi thử mà không thấy gì thì kiểm hộp thư rác trước khi nghi Azure.</p></div>
<p>Quyền: tạo và sửa rule/action group cần một role như <strong>Monitoring Contributor</strong>; chỉ đọc cảnh báo thì <strong>Monitoring Reader</strong> là đủ. Intern thường được cấp quyền đọc trước — đó là lý do tuần đầu bạn "xem" cảnh báo chứ chưa sửa. Cách cấp quyền theo scope xem <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a>.</p>

<h3>Chạy thử 2 — đầu nhận webhook: trả lời nhanh, loại trùng, kiểm token</h3>
<p>Khi action group gọi webhook, phía bạn phải: (1) chắc đây đúng là cảnh báo của mình, (2) trả <code>200</code> <em>nhanh</em>, (3) không xử lý hai lần cùng một cảnh báo (thông báo có thể được gửi lại), (4) phân việc theo mức nghiêm trọng. Đoạn mã (ở cuối phần này) là một server Node thật chạy ở <code>127.0.0.1:20450</code>; script tự gửi vào nó bảy tải thử. Các tải này do <strong>tôi dựng tay</strong> theo hình dạng của common alert schema trong tài liệu (<code>schemaId</code>, <code>data.essentials</code> với <code>alertId</code>, <code>alertRule</code>, <code>severity</code>, <code>monitorCondition</code>…) — <em>không phải</em> tải do Azure gửi; hãy so với trang common alert schema (link cuối bài) trước khi viết mã thật. Việc "gọi người trực" chỉ in ra dòng chữ, không gọi ai. Đọc output trước, mã sau.</p>
<div class="out">Đầu nhận webhook chạy thật ở 127.0.0.1:20450; tải dựng tay theo common alert schema

   [nhận] 200 alert-labflow-5xx Sev1 Fired target=app-labflow-demo → gọi người trực + gửi liên kết runbook-5xx
1. Fired Sev1                      → HTTP 200
   [nhận] 200 trùng (Fired) — bỏ qua
2. cùng Fired gửi lại (thử lại)    → HTTP 200
   [nhận] 200 alert-labflow-5xx Sev1 Resolved target=app-labflow-demo → ghi nhận hồi phục, KHÔNG gọi ai
3. Resolved                        → HTTP 200
   [nhận] 200 alert-labflow-5xx Sev3 Fired target=app-labflow-demo → chỉ ghi nhận
4. Fired Sev3 (alertId khác)       → HTTP 200
   [nhận] 401 token sai/thiếu — không xử lý
5. sai token                       → HTTP 401
   [nhận] 400 JSON hỏng
6. thân không phải JSON            → HTTP 400
   [nhận] 400 không phải common alert schema
7. JSON nhưng sai schema           → HTTP 400</div>
<p>Dòng <code>[nhận]</code> là phía server, dòng <code>→ HTTP</code> là phía client. Đáng chú ý: lần gửi lại cùng một <code>Fired</code> vẫn trả 200 (để Azure thôi thử lại) nhưng bị bỏ qua; <code>Resolved</code> là một sự kiện khác, nên được ghi nhận và <em>không</em> gọi ai; sai token trả 401 trước khi đọc nội dung.</p>
<p><strong>Hai thứ lạ trong mã.</strong> <code>createServer</code> (gói <code>node:http</code>) dựng một server HTTP chỉ vài dòng. <code>timingSafeEqual</code> so hai chuỗi trong thời gian không phụ thuộc vào vị trí khác nhau đầu tiên, để kẻ tấn công không dò token từng ký tự qua độ trễ phản hồi.</p>
<p><strong>Bản demo này chưa đủ cho đời thật ở ba chỗ.</strong> (1) Khoá loại trùng <code>alertId|monitorCondition</code> chỉ là khoá demo: theo tài liệu common alert schema, <code>alertId</code> định danh <em>một alert instance</em>; tài liệu không nói rõ một lần <code>Fired</code> mới sau <code>Resolved</code> mang <code>alertId</code> mới hay cũ, nên đừng giả định — thêm thời điểm (<code>firedDateTime</code>) vào khoá hoặc đặt TTL cho khoá đã thấy, kẻo bỏ sót một đợt sự cố thật vì trùng khoá cũ. (2) <code>Set</code> trong bộ nhớ phình mãi và mất sạch khi app khởi động lại (thông báo gửi lại sau đó sẽ bị xử lý hai lần); đời thật dùng kho ngoài như Redis hay bảng CSDL có hạn dùng. (3) Về thử lại: trả <code>200</code> để Azure thôi thử lại; theo trang action groups, Azure chỉ thử lại khi gặp 408, 429, 503, 504 hoặc lỗi kết nối — mã 4xx khác như 400/401 <strong>không được thử lại</strong>, nên nếu bạn trả 401 vì cấu hình token sai thì cảnh báo thật mất luôn, không có lần gửi thứ hai (hãy đối chiếu trang đó vì danh sách có thể đổi).</p>
<div class="callout warn"><p><strong>Góc kẻ xấu — địa chỉ webhook lộ thì ai cũng "gửi cảnh báo" được.</strong> Một webhook thường chỉ là một URL; ai biết URL đều POST được. Kẻ xấu (hoặc một đồng nghiệp bấm nhầm) có thể bắn cảnh báo giả để đánh thức người trực liên tục, hoặc ngược lại nhồi cảnh báo rác để cảnh báo thật chìm đi. Phòng: đặt một token khó đoán trong đường dẫn và kiểm như ở trên; không dán URL vào chat công khai hay commit vào repo (coi nó như một bí mật — xem <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 Key Vault</a>); muốn chắc hơn thì dùng <em>secure webhook</em> xác thực bằng Microsoft Entra — help ở trên có tuỳ chọn <code>useaadauth</code> cho webhook.</p></div>
<p><strong>Mã đầy đủ của đầu nhận webhook</strong> (đọc sau). Lưu thành <code>04-webhook-nhan.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy THẬT một server Node trên 127.0.0.1:20450 làm "đầu nhận webhook" của action group, rồi tự gửi vào nó
// các tải (payload) dựng tay theo hình dạng "common alert schema" trong tài liệu (KHÔNG phải tải do Azure gửi).
// Kiểm: token trong URL, JSON hợp lệ, trả 200 nhanh, loại trùng (alertId + monitorCondition), phân việc theo severity.
import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
const PORT = 20450, TOKEN = 'token-demo-khong-phai-bi-mat';
const daThay = new Set(); const ghi = (...a) =&gt; console.log('   [nhận]', ...a);

function quyetDinh(e) {
  if (e.monitorCondition === 'Resolved') return 'ghi nhận hồi phục, KHÔNG gọi ai';
  if (e.severity === 'Sev0' || e.severity === 'Sev1') return 'gọi người trực + gửi liên kết runbook-5xx';
  if (e.severity === 'Sev2') return 'đăng vào kênh chat của đội';
  return 'chỉ ghi nhận';
}
const server = createServer((req, res) =&gt; {
  const chunks = []; req.on('data', (c) =&gt; chunks.push(c));
  req.on('end', () =&gt; {
    const nhan = (req.url ?? '').split('/')[2] ?? '';
    const a = Buffer.from(nhan), b = Buffer.from(TOKEN);
    if (!req.url?.startsWith('/hook/') || a.length !== b.length || !timingSafeEqual(a, b)) { res.writeHead(401).end('token sai'); return ghi('401 token sai/thiếu — không xử lý'); }
    let p; try { p = JSON.parse(Buffer.concat(chunks).toString()); } catch { res.writeHead(400).end('json hỏng'); return ghi('400 JSON hỏng'); }
    const e = p?.data?.essentials;
    if (p?.schemaId !== 'azureMonitorCommonAlertSchema' || !e) { res.writeHead(400).end('không phải common alert schema'); return ghi('400 không phải common alert schema'); }
    res.writeHead(200).end('ok');                                         // trả lời NGAY; việc chậm làm sau
    // Khoá DEMO. Đời thật: alertId là một alert instance; cần thêm firedDateTime vào khoá (hoặc TTL), và Set này mất khi app khởi động lại.
    const khoa = &#96;&#36;{e.alertId}|&#36;{e.monitorCondition}&#96;;
    if (daThay.has(khoa)) return ghi(&#96;200 trùng (&#36;{e.monitorCondition}) — bỏ qua&#96;);
    daThay.add(khoa);
    ghi(&#96;200 &#36;{e.alertRule} &#36;{e.severity} &#36;{e.monitorCondition} target=&#36;{e.configurationItems?.join(',')} → &#36;{quyetDinh(e)}&#96;);
  });
});
const mau = (dk, sev = 'Sev1', id = 'a1') =&gt; ({ schemaId: 'azureMonitorCommonAlertSchema', data: { essentials: {
  alertId: &#96;/subscriptions/00000000-0000-0000-0000-000000000000/providers/Microsoft.AlertsManagement/alerts/&#36;{id}&#96;,
  alertRule: 'alert-labflow-5xx', severity: sev, signalType: 'Metric', monitorCondition: dk, monitoringService: 'Platform',
  alertTargetIDs: ['/subscriptions/00000000-0000-0000-0000-000000000000/resourcegroups/rg-labflow-7-3/providers/microsoft.web/sites/app-labflow-demo'],
  configurationItems: ['app-labflow-demo'], essentialsVersion: '1.0', alertContextVersion: '1.0' }, alertContext: {} } });
const gui = async (nhan, duong, body) =&gt; { const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{duong}&#96;, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }); console.log(&#96;&#36;{nhan.padEnd(34)} → HTTP &#36;{r.status}&#96;); };

await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
const dung = setTimeout(() =&gt; server.close(), 15000); dung.unref();
try {
  console.log('Đầu nhận webhook chạy thật ở 127.0.0.1:' + PORT + '; tải dựng tay theo common alert schema&#92;n');
  await gui('1. Fired Sev1', &#96;/hook/&#36;{TOKEN}&#96;, mau('Fired'));
  await gui('2. cùng Fired gửi lại (thử lại)', &#96;/hook/&#36;{TOKEN}&#96;, mau('Fired'));
  await gui('3. Resolved', &#96;/hook/&#36;{TOKEN}&#96;, mau('Resolved'));
  await gui('4. Fired Sev3 (alertId khác)', &#96;/hook/&#36;{TOKEN}&#96;, mau('Fired', 'Sev3', 'a2'));
  await gui('5. sai token', '/hook/doan-bua', mau('Fired', 'Sev1', 'a3'));
  await gui('6. thân không phải JSON', &#96;/hook/&#36;{TOKEN}&#96;, 'khong-phai-json');
  await gui('7. JSON nhưng sai schema', &#96;/hook/&#36;{TOKEN}&#96;, { hello: 'world' });
} finally { clearTimeout(dung); server.close(); }</code></pre>

<h3>Cảnh báo cũng tính tiền, và thông báo có giới hạn tần suất</h3>
<p>Hai ý hay bị quên cho tới hoá đơn đầu tiên. <strong>(1) Cảnh báo là một dịch vụ tính tiền.</strong> Theo trang giá: log search alert tính theo <em>tần suất chạy truy vấn</em> — chạy mỗi 1 phút đắt hơn mỗi 5 phút, và tách theo chiều (dimension) thì mỗi time series thêm phí; metric alert tính theo số <em>time series</em> được theo dõi; ngưỡng động có phụ phí; thông báo SMS và voice tính riêng theo quốc gia, email/webhook cũng có mức riêng. Rule bị tắt và activity log/Service Health alert không bị tính. Vậy đừng đặt mọi rule ở 1 phút «cho chắc»: chọn tần suất theo mức nhanh thật sự cần (bài mô phỏng cho thấy cửa sổ 5 phút đã đủ cho nhiều việc), và coi cảnh báo như mọi tài nguyên khác — có tag chi phí, nằm trong ngân sách của <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>. Giá đổi theo thời gian nên bài không chép số; xem trang giá Azure Monitor (link cuối bài). <strong>(2) Thông báo có giới hạn tần suất.</strong> Theo trang action groups, Azure Monitor tạm ngừng gửi SMS, voice, push và email tới một số điện thoại/địa chỉ khi gửi quá nhiều (giới hạn tính chung qua các subscription); các kênh khác như webhook không bị giới hạn kiểu này. Hệ quả: một cơn bão cảnh báo có thể khiến chính email của người trực bị chặn đúng lúc cần — thêm lý do để giảm nhiễu và để có kênh thứ hai ngoài email.</p>
<h3>Runbook: tờ "Khi có cháy" dán cạnh cầu thang</h3>
<p>Từ <strong>runbook</strong> có hai nghĩa; đừng nhầm. (a) <em>Tài liệu cho người</em>: danh sách bước, lệnh, "cần thấy gì", "không thấy thì đi đâu". (b) <em>Azure Automation runbook</em>: một script chạy trong dịch vụ Azure Automation, gọi được từ action group (loại receiver <code>automationrunbook</code>). <strong>Runbook đầu tiên của bạn nên là (a).</strong> Lý do thật thà: bạn chưa biết bước nào an toàn để tự động hoá cho tới khi một con người đã làm tay vài lần. Quy tắc dùng chung: tự động hoá trước các bước <em>chỉ đọc hoặc chỉ thông báo</em> (thu số liệu, mở ticket, nhắn kênh chat); bước <em>đổi production</em> (khởi động lại, đổi cấu hình, swap slot) ban đầu để người duyệt. Khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (đang soạn) sẽ học kỹ cấu trúc runbook và việc tự động hoá nó; ở đây ta làm một bản dùng được ngay.</p>
<p>Với "App Service trả 5xx", thứ tự hợp lý là <strong>xác nhận → khoanh vùng → "ai đổi gì?" → hoàn tác → kiểm lại</strong>, và nhớ rằng <em>hoàn tác trước, tìm nguyên nhân sau</em>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · confirm</span><span class="lz-t">Lỗi thật hay gợn?</span><span class="lz-d">Xem Http5xx và Requests từng phút; chỉ một phút rồi hết thì ghi lại và đóng</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · scope</span><span class="lz-t">Hỏng ở đâu?</span><span class="lz-d">KQL gom lỗi theo đường dẫn và mã lỗi (bảng AppRequests của 7.2)</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · changed</span><span class="lz-t">Ai đổi gì?</span><span class="lz-d">Activity log hai giờ qua: một thao tác ghi ngay trước lúc lỗi bắt đầu là nghi phạm số một</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · rollback</span><span class="lz-t">Hoàn tác</span><span class="lz-d">Đổi lại cấu hình, hoặc swap slot ngược (bài 4.3); ghi tên người duyệt vào ticket</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · verify</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Http5xx về 0 vài phút liền; cảnh báo sang Resolved; không thì leo thang</span></div>
</div>
<p>Một chi tiết hay bị bỏ qua về 5xx: mã đó có thể do <em>chính ứng dụng</em> trả (ngoại lệ chưa bắt) hoặc do <em>nền tảng</em> trả khi ứng dụng không phản hồi (đang khởi động lại, hết bộ nhớ). Bước 2 và bước 3 chính là cách phân biệt hai trường hợp: nếu activity log không có thay đổi nào và log ứng dụng không có exception, hãy nghi vấn đề nền tảng và leo thang, đừng bấm khởi động lại liên tục.</p>

<h3>Chạy thử 3 — runbook viết như mã, và có bộ kiểm máy</h3>
<p>Runbook trong một file Word chết dần vì không ai review. Đặt nó <strong>trong repo</strong> dưới dạng YAML: đổi runbook phải qua pull request như mọi thay đổi khác, và máy kiểm được các quy tắc cơ bản. Đây là <code>runbook-5xx.yml</code>. Lệnh trong <code>do</code> là lệnh cho người học trên tài khoản của họ (chưa chạy ở bài này); riêng bước <code>rollback</code> dùng đúng cơ chế của app lab bên dưới (<code>FAIL_MODE</code>) — trong đời thật đó là "đổi lại thứ bạn vừa đổi".</p>
<pre><code class="language-yaml"># runbook-5xx.yml — một tệp nằm TRONG repo, được review như mã (đổi runbook = tạo pull request)
name: labflow-api trả 5xx
alert: alert-labflow-5xx
severity: Sev1
owner: nhom-van-hanh-labflow
budget_minutes: 20
escalate_to: quan-ly-ca-truc            # người nhận khi hết giờ mà chưa giảm lỗi
steps:
  - id: confirm
    minutes: 2
    ask: Lỗi có thật và còn đang xảy ra, hay chỉ là một gợn?
    do: az monitor metrics list --resource "$APP_ID" --metrics Http5xx Requests --aggregation Total --interval PT1M --offset 1h --output table
    see: Http5xx lớn hơn 0 liên tục nhiều phút và Requests vẫn có
    if_not: close_blip
  - id: scope
    minutes: 2
    ask: Hỏng ở mọi đường dẫn hay chỉ một đường dẫn?
    do: KQL — AppRequests | where TimeGenerated &gt; ago(30m) and ResultCode startswith "5" | summarize n=count() by Name, ResultCode
    see: một hai Name chiếm gần hết số lỗi, hoặc mọi Name đều lỗi
    if_not: escalate
  - id: changed
    minutes: 3
    ask: Ai đã đổi gì ở resource group này trong hai giờ qua?
    do: az monitor activity-log list --resource-group "$RG" --offset 2h --query "[].{khi:eventTimestamp,ai:caller,viec:operationName.value,kq:status.value}" --output table
    see: một thao tác ghi (write) ngay trước khi lỗi bắt đầu
    if_not: logs
  - id: rollback
    minutes: 3
    ask: Hoàn tác thay đổi đó (đổi lại app setting, hoặc swap slot ngược lại)
    do: az webapp config appsettings set --resource-group "$RG" --name "$APP" --settings FAIL_MODE=off
    change: true
    approver: người trực ca (ghi tên vào ticket trước khi chạy)
    see: lệnh thành công; chờ 2–3 phút cho app khởi động lại và số liệu cập nhật
    if_not: escalate
  - id: logs
    minutes: 3
    ask: Không thấy thay đổi nào — ứng dụng nói gì khi lỗi?
    do: az webapp log tail --resource-group "$RG" --name "$APP"   # cần đã bật log ở lab đoạn 1; nếu trống thì dùng Log stream trên portal (bài 4.3) hoặc bảng AppServiceConsoleLogs
    see: một dòng lỗi lặp lại (kết nối CSDL, thiếu biến môi trường...)
    if_not: escalate
  - id: verify
    minutes: 6
    ask: Lỗi đã hết và cảnh báo đã tự giải quyết chưa?
    do: az monitor metrics list --resource "$APP_ID" --metrics Http5xx --aggregation Total --interval PT1M --offset 1h --output table
    see: Http5xx về 0 ít nhất năm phút liên tiếp; cảnh báo chuyển sang Resolved
    if_not: escalate
  - id: close_blip
    minutes: 1
    ask: Chỉ là gợn — ghi lại và đóng
    do: ghi giờ, số lỗi, và "không cần xử lý" vào ticket
    see: ticket có đủ ba thông tin trên
    if_not: escalate
  - id: escalate
    minutes: 0
    ask: Hết cách của runbook này — gọi người cấp trên, đừng đoán tiếp
    do: gọi escalate_to, đọc lại những gì đã thử
    see: có người nhận cuộc gọi và nhận việc
    if_not: escalate</code></pre>
<p>Bộ kiểm dưới đây là của <em>riêng bài này</em> (không phải công cụ Azure): đọc YAML bằng <code>js-yaml</code> (cài một lần: <code>npm init -y &amp;&amp; npm install js-yaml@4</code> trong thư mục làm việc) và áp bảy quy tắc — đủ trường; mỗi <code>if_not</code> trỏ tới bước có thật; lệnh đổi production phải có <code>change: true</code> và <code>approver</code>; id không trùng; có bước <code>verify</code>; có bước <code>escalate</code>; đường chính không vượt ngân sách thời gian. Cuối script là phép thử ngược: một bản cố ý làm hỏng <em>phải</em> bị bắt, để biết bộ kiểm không "luôn xanh". Mã đầy đủ nằm sau phần kết quả.</p>
<div class="out">khoá cấp cao: name, alert, severity, owner, budget_minutes, escalate_to, steps
8 bước; đường chính (confirm, scope, changed, rollback, verify) = 16 phút / ngân sách 20 phút
  confirm     2p                  nếu KHÔNG "Http5xx lớn hơn 0 liên t…" → close_blip
  scope       2p                  nếu KHÔNG "một hai Name chiếm gần h…" → escalate
  changed     3p                  nếu KHÔNG "một thao tác ghi (write)…" → logs
  rollback    3p [ĐỔI production] nếu KHÔNG "lệnh thành công; chờ 2–3…" → escalate
  logs        3p                  nếu KHÔNG "một dòng lỗi lặp lại (kế…" → escalate
  verify      6p                  nếu KHÔNG "Http5xx về 0 ít nhất năm…" → escalate
  close_blip  1p                  nếu KHÔNG "ticket có đủ ba thông ti…" → escalate
  escalate    0p                  nếu KHÔNG "có người nhận cuộc gọi v…" → escalate
runbook-5xx.yml: đạt cả bảy quy tắc

Bản cố ý làm hỏng (bỏ approver, trỏ sai bước, xoá verify):
  scope: if_not trỏ tới bước không có: buoc-khong-co
  rollback: lệnh đổi trạng thái production nhưng thiếu change:true + approver
  thiếu bước verify (kiểm lại sau khi sửa)</div>
<p><strong>Về con số thời gian.</strong> Đường chính cộng được <strong>16 phút</strong> trên ngân sách <strong>20 phút</strong>: confirm 2 + scope 2 + changed 3 + rollback 3 + verify 6. Hai bước cuối là chỗ dễ tính thiếu: <code>rollback</code> đã gồm 2–3 phút chờ app khởi động lại, rồi <code>verify</code> đòi <code>Http5xx</code> về 0 <em>năm phút liên tiếp</em> nên cần khoảng 5–6 phút, không phải 2. Ngân sách ban đầu 15 phút với verify 2 phút là con số sai (đã sửa); nếu bạn rút tiêu chí về «0 trong 2–3 phút» thì mới giữ được 15 phút — nhưng khi đó bạn kiểm hồi phục kém chắc hơn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — runbook có lệnh đổi production mà không ghi ai được phép chạy.</strong> Ở bước <code>rollback</code> của ta, ai cũng có thể gõ lệnh khi hoảng. Quy tắc <code>approver</code> ép bạn viết ra "người trực ca, ghi tên vào ticket trước khi chạy". Với intern: nếu bạn chỉ có quyền đọc, bước đó là của người trực, việc của bạn là gọi họ và đọc cho họ nghe kết quả bước 1–3.</p></div>
<p><strong>Mã đầy đủ của bộ kiểm</strong> (đọc sau). Lưu thành <code>05-runbook-kiem.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ kiểm của CHÍNH bài này (không phải công cụ của Azure): đọc runbook-5xx.yml bằng js-yaml và áp bảy quy tắc
// mà một runbook dùng được lúc 3 giờ sáng nên có. Mục đích: runbook cũng là mã — có thể kiểm bằng máy.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const CO_DOI = /az webapp (restart|config appsettings set|deployment slot swap)|az group delete/;
function kiem(rb) {
  const loi = []; const ids = new Set(rb.steps.map((s) =&gt; s.id));
  for (const s of rb.steps) {
    for (const k of ['id', 'ask', 'do', 'see', 'if_not', 'minutes']) if (s[k] === undefined) loi.push(&#96;&#36;{s.id ?? '?'}: thiếu "&#36;{k}"&#96;);
    if (s.if_not &amp;&amp; !ids.has(s.if_not)) loi.push(&#96;&#36;{s.id}: if_not trỏ tới bước không có: &#36;{s.if_not}&#96;);
    if (CO_DOI.test(s.do) &amp;&amp; !(s.change === true &amp;&amp; s.approver)) loi.push(&#96;&#36;{s.id}: lệnh đổi trạng thái production nhưng thiếu change:true + approver&#96;);
  }
  if (ids.size !== rb.steps.length) loi.push('có id trùng');
  if (!ids.has('verify')) loi.push('thiếu bước verify (kiểm lại sau khi sửa)');
  if (!ids.has('escalate')) loi.push('thiếu bước escalate');
  const chinh = rb.steps.filter((s) =&gt; ['confirm', 'scope', 'changed', 'rollback', 'verify'].includes(s.id));
  const tong = chinh.reduce((a, s) =&gt; a + s.minutes, 0);
  if (tong &gt; rb.budget_minutes) loi.push(&#96;đường chính &#36;{tong} phút &gt; ngân sách &#36;{rb.budget_minutes}&#96;);
  return { loi, tong };
}
const rb = yaml.load(readFileSync(new URL('./runbook-5xx.yml', import.meta.url), 'utf8'));
console.log('khoá cấp cao:', Object.keys(rb).join(', '));
const { loi, tong } = kiem(rb);
console.log(&#96;&#36;{rb.steps.length} bước; đường chính (confirm, scope, changed, rollback, verify) = &#36;{tong} phút / ngân sách &#36;{rb.budget_minutes} phút&#96;);
for (const s of rb.steps) console.log(&#96;  &#36;{s.id.padEnd(10)} &#36;{String(s.minutes).padStart(2)}p &#36;{s.change ? '[ĐỔI production]' : '                '} nếu KHÔNG "&#36;{s.see.slice(0, 24)}…" → &#36;{s.if_not}&#96;);
console.log(loi.length ? 'LỖI:&#92;n  ' + loi.join('&#92;n  ') : 'runbook-5xx.yml: đạt cả bảy quy tắc');
// Thử ngược: một bản bị làm hỏng có chủ đích phải bị bắt (chứng minh bộ kiểm không "luôn xanh")
const hong = structuredClone(rb);
delete hong.steps.find((s) =&gt; s.id === 'rollback').approver;
hong.steps.find((s) =&gt; s.id === 'scope').if_not = 'buoc-khong-co';
hong.steps = hong.steps.filter((s) =&gt; s.id !== 'verify');
console.log('&#92;nBản cố ý làm hỏng (bỏ approver, trỏ sai bước, xoá verify):');
for (const l of kiem(hong).loi) console.log('  ' + l);</code></pre>

<h3>Chạy thử 4 — app lab: gây 5xx có kiểm soát</h3>
<p>Để diễn tập cần một app biết hỏng theo ý mình. Đây là một web Node không phụ thuộc gói nào: khi biến môi trường <code>FAIL_MODE=on</code>, mọi đường dẫn trừ <code>/health</code> trả 500 — mô phỏng "bản deploy xấu" bằng một app setting. Lưu hai tệp vào thư mục <code>app/</code>:</p>
<pre><code class="language-javascript">// Ứng dụng lab cho bài 7.3: một web Node không phụ thuộc gói nào.
// FAIL_MODE=on  → mọi đường dẫn trừ /health trả 500 (mô phỏng "bản deploy xấu" bằng một app setting).
const http = require('node:http');
const server = http.createServer((req, res) =&gt; {
  const hong = process.env.FAIL_MODE === 'on';
  const code = req.url === '/health' ? 200 : hong ? 500 : 200;
  console.log(JSON.stringify({ level: code &gt;= 500 ? 'error' : 'info', msg: 'request', path: req.url, status: code }));
  res.writeHead(code, { 'content-type': 'text/plain' }).end(code === 200 ? 'labflow ok&#92;n' : 'loi may chu&#92;n');
});
if (require.main === module) server.listen(process.env.PORT || 8080);   // App Service đặt PORT cho bạn
module.exports = server;</code></pre>
<pre><code class="language-json">{
  "name": "labflow-canh-bao",
  "version": "1.0.0",
  "private": true,
  "scripts": { "start": "node server.js" }
}</code></pre>
<p>Chạy thật app này ở máy soạn (cổng 20451), bật/tắt <code>FAIL_MODE</code> và đếm mã trả về:</p>
<pre><code class="language-javascript">// Chạy THẬT app lab (app/server.js) trên 127.0.0.1:20451: bật/tắt FAIL_MODE và đếm mã trả về — chính là cách lab sinh ra lỗi 5xx.
import { createRequire } from 'node:module';
const server = createRequire(import.meta.url)('./app/server.js');
const PORT = 20451, dem = {};
const lay = async (duong) =&gt; { const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT}&#36;{duong}&#96;); await r.text(); dem[r.status] = (dem[r.status] ?? 0) + 1; return r.status; };
const log = console.log; console.log = () =&gt; {};                 // im log của app để output gọn
await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
const dung = setTimeout(() =&gt; server.close(), 10000); dung.unref();
try {
  for (const che of ['off', 'on', 'off']) {
    process.env.FAIL_MODE = che; for (const k of Object.keys(dem)) delete dem[k];
    const trangChu = []; for (let i = 0; i &lt; 5; i++) trangChu.push(await lay('/'));
    const suc = await lay('/health');
    log(&#96;FAIL_MODE=&#36;{che.padEnd(3)}  /  → &#36;{trangChu.join(',')}   /health → &#36;{suc}   tổng theo mã: &#36;{JSON.stringify(dem)}&#96;);
  }
} finally { clearTimeout(dung); server.close(); }</code></pre>
<div class="out">FAIL_MODE=off  /  → 200,200,200,200,200   /health → 200   tổng theo mã: {"200":6}
FAIL_MODE=on   /  → 500,500,500,500,500   /health → 200   tổng theo mã: {"200":1,"500":5}
FAIL_MODE=off  /  → 200,200,200,200,200   /health → 200   tổng theo mã: {"200":6}</div>
<p>Chú ý dòng giữa: <code>/health</code> vẫn <strong>200</strong> trong khi trang chủ toàn 500. Đó là bài học nhỏ về health check nông: nó xanh mà người dùng vẫn gặp lỗi — vì vậy cảnh báo 5xx từ <em>số liệu request thật</em> không thay được bằng health check (xem 4.3 về health check).</p>

<h3>Cùng ý ấy dưới dạng Terraform (azurerm)</h3>
<p>Lab bên dưới dùng CLI cho dễ nhìn; đội thật đặt cảnh báo trong IaC để review và dựng lại được (khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> dạy sâu; chương 10 của khoá này sẽ quay lại, xem <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a>). Bản dưới gồm action group (email + webhook), metric alert 5xx và log alert tỉ lệ lỗi có sàn lưu lượng. Biến <code>chat_webhook_url</code> đánh dấu <code>sensitive</code> vì URL webhook là bí mật.</p>
<div class="callout warn"><p><strong>Chưa validate — đọc như bản phác, không phải mã đã chạy được.</strong> Khối dưới mới qua <code>terraform fmt</code> (đúng định dạng), <em>chưa</em> <code>terraform init</code> hay <code>terraform validate</code>, nên tên tham số chưa được kiểm với provider thật. Khoá này đã dạy ARM/Bicep ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-3-arm">1.3</a>: nếu bạn quen Bicep hơn, hãy dựng cùng ba resource bằng Bicep. Từ khoá lạ: <code>azurerm</code> là provider (bộ mở rộng) của Terraform cho Azure; <code>~&gt; 4.0</code> nghĩa là bản 4.x, không lên 5; <code>subscription_id</code> là subscription mà provider làm việc (provider bản 4 thường đòi khai báo — xem docs); <code>sensitive</code> che giá trị khỏi output của Terraform; <code>time_aggregation_method = "Count"</code> là cách gộp kết quả truy vấn KQL, giống <code>Total</code>/<code>Count</code> ở Chạy thử 1.</p></div>
<pre><code class="language-text"># alerts.tf — action group + hai cảnh báo (metric và log) cho labflow-api. Cần provider azurerm; xem ghi chú phiên bản trong bài.
terraform {
  required_version = "&gt;= 1.5.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

variable "subscription_id" { type = string }
variable "resource_group_name" { type = string }
variable "app_id" { type = string }
variable "workspace_id" { type = string }
variable "oncall_email" { type = string }
variable "chat_webhook_url" {
  type      = string
  sensitive = true
}

data "azurerm_resource_group" "rg" {
  name = var.resource_group_name
}

resource "azurerm_monitor_action_group" "oncall" {
  name                = "ag-labflow-oncall"
  resource_group_name = data.azurerm_resource_group.rg.name
  short_name          = "labflow"

  email_receiver {
    name                    = "nguoi-truc"
    email_address           = var.oncall_email
    use_common_alert_schema = true
  }

  webhook_receiver {
    name                    = "kenh-chat"
    service_uri             = var.chat_webhook_url
    use_common_alert_schema = true
  }
}

resource "azurerm_monitor_metric_alert" "http5xx" {
  name                = "alert-labflow-5xx"
  resource_group_name = data.azurerm_resource_group.rg.name
  scopes              = [var.app_id]
  description         = "Quá 5 lỗi 5xx trong 5 phút. Runbook: runbook-5xx.yml"
  severity            = 1
  frequency           = "PT1M"
  window_size         = "PT5M"

  criteria {
    metric_namespace = "Microsoft.Web/sites"
    metric_name      = "Http5xx"
    aggregation      = "Total"
    operator         = "GreaterThan"
    threshold        = 5
  }

  action {
    action_group_id = azurerm_monitor_action_group.oncall.id
  }
}

resource "azurerm_monitor_scheduled_query_rules_alert_v2" "ti_le_loi" {
  name                 = "alert-labflow-ti-le-loi"
  resource_group_name  = data.azurerm_resource_group.rg.name
  location             = data.azurerm_resource_group.rg.location
  scopes               = [var.workspace_id]
  severity             = 2
  evaluation_frequency = "PT5M"
  window_duration      = "PT5M"

  criteria {
    query                   = &lt;&lt;-QUERY
      AppRequests
      | summarize total = count(), failed = countif(ResultCode startswith "5")
      | extend rate = todouble(failed) / total
      | where total &gt;= 20 and rate &gt; 0.05
    QUERY
    time_aggregation_method = "Count"
    operator                = "GreaterThan"
    threshold               = 0
  }

  auto_mitigation_enabled = true

  action {
    action_groups = [azurerm_monitor_action_group.oncall.id]
  }
}</code></pre>
<p>Máy soạn chỉ có Terraform 1.5.7 và <strong>không</strong> tải provider azurerm, nên chỉ kiểm được <em>định dạng</em> bằng <code>terraform fmt</code> (cùng shellcheck cho script lab). Việc đúng tên tham số theo từng bản provider phải kiểm trên trang <em>azurerm</em> (link cuối bài) và <code>terraform validate</code> trên máy bạn; ràng buộc <code>~&gt; 4.0</code> là lựa chọn của bài, hãy xem phiên bản hiện hành trên registry.</p>
<pre><code class="language-javascript">// Chạy THẬT: shellcheck cho các script lab và terraform fmt cho alerts.tf (chỉ kiểm CÚ PHÁP/ĐỊNH DẠNG — không phải kiểm lược đồ azurerm, không gọi mạng).
import { execFileSync, spawnSync } from 'node:child_process';
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1' };
const d = 'chay/azd-7-3-canh-bao';
for (const f of ['lab-1-tao.sh', 'lab-2-gay-loi.sh', 'lab-3-don.sh']) {
  const r = spawnSync('shellcheck', [&#96;&#36;{d}/&#36;{f}&#96;], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{f.padEnd(18)} → exit &#36;{r.status}&#36;{r.stdout.trim() ? '&#92;n' + r.stdout : ''}&#96;);
}
const tf = spawnSync('terraform', ['fmt', '-check', '-diff', '-no-color', &#96;&#36;{d}/alerts.tf&#96;], { encoding: 'utf8', env });
console.log(&#96;terraform fmt -check alerts.tf → exit &#36;{tf.status} (&#36;{execFileSync('terraform', ['version'], { encoding: 'utf8', env }).split('&#92;n')[0]})&#96;);
// Thử ngược: một bản thụt lề sai phải bị bắt
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const dir = mkdtempSync(&#96;&#36;{d}/../../tmp/fmt-&#96;);
writeFileSync(&#96;&#36;{dir}/sai.tf&#96;, readFileSync(&#96;&#36;{d}/alerts.tf&#96;, 'utf8').replace('    aggregation      = "Total"', '  aggregation = "Total"'));
const sai = spawnSync('terraform', ['fmt', '-check', '-diff', '-no-color', &#96;&#36;{dir}/sai.tf&#96;], { encoding: 'utf8', env });
console.log(&#96;bản cố ý thụt sai → exit &#36;{sai.status}; dòng diff đầu: &#36;{sai.stdout.split('&#92;n').find((l) =&gt; l.startsWith('-') &amp;&amp; !l.startsWith('---'))?.trim()}&#96;);</code></pre>
<div class="out">shellcheck lab-1-tao.sh       → exit 0
shellcheck lab-2-gay-loi.sh   → exit 0
shellcheck lab-3-don.sh       → exit 0
terraform fmt -check alerts.tf → exit 0 (Terraform v1.5.7)
bản cố ý thụt sai → exit 3; dòng diff đầu: -  aggregation = "Total"</div>

<h3>Lab trên tài khoản của bạn (chuỗi lệnh có dọn dẹp)</h3>
<p>Cần: tài khoản Azure đã đặt ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a>, <code>az login</code>, thư mục <code>app/</code> ở trên, lệnh <code>zip</code>. App Service plan B1 chạy là <strong>tốn tiền thật</strong> — làm một mạch rồi dọn ngay; giá và hạn mức miễn phí đổi theo thời gian, xem trang giá chính thức, bài không chép con số. Chạy <em>từng đoạn</em>, đọc output giữa các đoạn.</p>
<p><strong>Đoạn 1 — tạo web app, action group, cảnh báo.</strong> Đặt <code>SUFFIX</code>, <code>EMAIL</code>, <code>RUNTIME</code> (lấy từ <code>az webapp list-runtimes --os linux</code>) rồi chạy <code>lab-1-tao.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.3 — web app + action group + cảnh báo 5xx. TỐN TIỀN THẬT khi plan chạy: dọn bằng lab-3-don.sh. Chạy từng đoạn, đừng chạy một mạch.
# Cần: đã az login, đã đặt ngân sách ở bài 1.4, có thư mục app/ (server.js + package.json) cạnh script, và zip.
set -euo pipefail
RG="rg-labflow-7-3"
LOC="&#36;{LOC:-southeastasia}"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX, ví dụ SUFFIX=cuong01}"
EMAIL="&#36;{EMAIL:?đặt EMAIL là địa chỉ email của bạn}"
APP="app-labflow-&#36;{SUFFIX}"
RUNTIME="&#36;{RUNTIME:?lấy từ: az webapp list-runtimes --os linux (dạng NODE:&lt;phiên bản&gt;)}"

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az appservice plan create --resource-group "$RG" --name plan-labflow --sku B1 --is-linux
az webapp create --resource-group "$RG" --plan plan-labflow --name "$APP" --runtime "$RUNTIME"
az webapp config appsettings set --resource-group "$RG" --name "$APP" --output none --settings FAIL_MODE=off
(cd app &amp;&amp; zip -r ../app.zip . -x '*.DS_Store')
az webapp deploy --resource-group "$RG" --name "$APP" --src-path app.zip --type zip
# Bật log để bước "logs" của runbook (az webapp log tail) có gì mà đọc: app chỉ console.log ra stdout
az webapp log config --resource-group "$RG" --name "$APP" --application-logging filesystem --level information --docker-container-logging filesystem

# Action group: email (location mặc định là Global)
az monitor action-group create --resource-group "$RG" --name ag-labflow-oncall --short-name labflow &#92;
  --action email nguoi-truc "$EMAIL" usecommonalertschema

# Cảnh báo metric: Total Http5xx &gt; 5 trong cửa sổ 5 phút, chấm mỗi 1 phút, mức nghiêm trọng 1
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"
AG_ID="$(az monitor action-group show --resource-group "$RG" --name ag-labflow-oncall --query id --output tsv)"
az monitor metrics alert create --resource-group "$RG" --name alert-labflow-5xx --scopes "$APP_ID" &#92;
  --condition "total Http5xx &gt; 5" --window-size 5m --evaluation-frequency 1m --severity 1 &#92;
  --action "$AG_ID" --description "5xx &gt; 5 trong 5 phút; runbook: runbook-5xx.yml"

# Gửi thử thông báo mà KHÔNG cần gây lỗi thật
az monitor action-group test-notifications create --resource-group "$RG" --action-group ag-labflow-oncall &#92;
  --alert-type metricstaticthreshold --add-action email nguoi-truc "$EMAIL" usecommonalertschema
echo "APP=$APP"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group create</code> trả JSON có <code>"provisioningState": "Succeeded"</code>; <code>az webapp deploy</code> báo triển khai xong; <code>az webapp log config</code> trả JSON cấu hình log (ghi log ứng dụng và log container ra hệ tệp — nếu thiếu lệnh này thì <code>az webapp log tail</code> ở bước <code>logs</code> của runbook sẽ trống vì app chỉ <code>console.log</code>); <code>az monitor action-group create</code> trả một resource có tên <code>ag-labflow-oncall</code>, vùng <code>Global</code>; <code>az monitor metrics alert create</code> trả JSON của rule có <code>"severity": 1</code>, <code>"windowSize"</code> và <code>"evaluationFrequency"</code> tương ứng 5 phút và 1 phút. Lệnh <code>test-notifications create</code> làm hộp thư của bạn nhận một email thử (có thể mất vài phút; kiểm thư rác). <strong>Đạt khi:</strong> email thử đến, và portal (Monitor → Alerts → Alert rules) liệt kê <code>alert-labflow-5xx</code> ở trạng thái bật. Chưa kiểm trực tiếp: tên số đo <code>Http5xx</code> và ràng buộc runtime — nếu lệnh tạo rule báo lỗi số đo, chạy <code>az monitor metrics list-definitions --resource "$APP_ID" --output table</code> để xem tên thật; nếu app không lên, xem 4.3 về lệnh khởi động.</p></div>
<p><strong>Đoạn 2 — gây lỗi, đi đúng runbook.</strong> Đặt <code>APP</code> là tên in ở cuối đoạn 1, rồi chạy <code>lab-2-gay-loi.sh</code> <em>từng khối</em>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.3 — gây lỗi 5xx có kiểm soát, rồi đi đúng runbook. Chạy từng đoạn (đợi email giữa các đoạn). Chạy sau lab-1; đặt APP là tên in ra ở cuối lab-1.
set -euo pipefail
RG="rg-labflow-7-3"
APP="&#36;{APP:?đặt APP=&lt;tên web app của bạn&gt;}"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"

# 1) "Bản deploy xấu": một app setting đổi mọi đường dẫn thành 500 (app tự khởi động lại khi đổi setting)
az webapp config appsettings set --resource-group "$RG" --name "$APP" --output none --settings FAIL_MODE=on
sleep 60
# 2) Bắn ~90 request trong ~3 phút để vượt ngưỡng 5 lỗi/5 phút
for _ in $(seq 1 90); do curl -s -o /dev/null -w "%{http_code} " "https://&#36;{APP}.azurewebsites.net/"; sleep 2; done; echo

# 3) Bước runbook "confirm" và "changed"
az monitor metrics list --resource "$APP_ID" --metrics Http5xx Requests --aggregation Total --interval PT1M --offset 1h --output table
az monitor activity-log list --resource-group "$RG" --offset 2h &#92;
  --query "[].{khi:eventTimestamp,ai:caller,viec:operationName.value,kq:status.value}" --output table

# 4) Bước "rollback" rồi "verify" — dừng ở đây, kiểm email "Fired", chạy tiếp để thấy "Resolved"
az webapp config appsettings set --resource-group "$RG" --name "$APP" --output none --settings FAIL_MODE=off
for _ in $(seq 1 30); do curl -s -o /dev/null -w "%{http_code} " "https://&#36;{APP}.azurewebsites.net/"; sleep 10; done; echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> khối 2 in một dãy <code>500</code> (khoảng 90 mã). Khối 3: bảng <code>Http5xx</code> theo từng phút có số lớn hơn 0 trong các phút bạn vừa bắn, và bảng activity log có một dòng thao tác ghi (thường dạng <code>Microsoft.Web/sites/config/write</code>) với tên của chính bạn ở cột <code>ai</code> — đó là bước "ai đổi gì" của runbook. Sau vài phút (số liệu và việc chấm có độ trễ) email <strong>Fired</strong> đến, mức nghiêm trọng 1. Khối 4: dãy mã chuyển về <code>200</code>, và sau một lúc email <strong>Resolved</strong> đến. <strong>Đạt khi:</strong> bạn nhận cả hai email, đối chiếu giờ <code>Fired</code> với giờ bạn đổi <code>FAIL_MODE=on</code>, và ghi ra giấy ba con số: lỗi bắt đầu lúc nào, cảnh báo đến lúc nào, hồi phục lúc nào. Hiệu số đầu là <em>độ trễ phát hiện</em> thực của rule bạn đặt — hãy so với bài mô phỏng.</p></div>
<p><strong>Đoạn 3 — dọn.</strong> Xoá cả resource group; web app, plan, action group và rule đi theo:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn lab 7.3: xoá cả resource group (web app, plan, action group, luật cảnh báo đi theo)
set -euo pipefail
az group delete --name "rg-labflow-7-3" --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau vài phút <code>az group exists --name rg-labflow-7-3</code> in <code>false</code>. <strong>Đạt khi:</strong> lệnh đó in <code>false</code> và Cost Management không còn tài nguyên mới của lab.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu có quá nhiều cảnh báo ồn, hoặc một cảnh báo cứ bật–tắt liên tục (flapping)?</strong> Đừng hình dung «kêu mỗi 5 phút suốt sự cố»: metric alert và log alert v2 là <em>stateful</em> theo mặc định — Azure gửi một thông báo khi <code>Fired</code> và một khi <code>Resolved</code>, không lặp lại chừng nào điều kiện còn đúng (đúng như mô phỏng A/B/C: mỗi đợt hai thông báo). Nỗi đau thật là (a) nhiều rule ồn cùng kêu, và (b) một rule dao động quanh ngưỡng nên <code>Fired</code>/<code>Resolved</code> nối nhau — như luật A với gợn 09:40. Cách giảm: cửa sổ dài hơn, sàn lưu lượng, đòi vi phạm liên tiếp nhiều lần, gộp rule trùng. Chỉ khi rule là <strong>stateless</strong> (mọi activity log alert là stateless; metric và log alert chọn được kiểu này) hoặc tắt tự giải quyết (auto-mitigate) ở log alert thì thông báo mới lặp lại; riêng với log alert, <code>--mute-actions-duration</code> (có trong help của <code>az monitor scheduled-query</code>, không có ở metric alert) chặn thông báo một khoảng sau lần kêu đầu. Với metric alert, và để tắt theo lịch như cửa sổ bảo trì, dùng <strong>alert processing rule</strong> (luật xử lý cảnh báo); chi tiết kiểm trang <em>alert processing rules</em>.</li>
<li><strong>Nếu xoá web app rồi mà rule còn?</strong> Rule trỏ vào tài nguyên không còn thì không có số liệu để chấm, nên không báo gì — một cảnh báo "xanh vĩnh viễn". Đặt rule cùng resource group và cùng IaC với tài nguyên để vòng đời đi chung.</li>
<li><strong>Nếu cả vùng Azure gặp sự cố?</strong> Cảnh báo bạn đặt có thể cũng chậm hoặc không đến. Đó là lý do có Service Health alert, và một lý do để có kiểm tra từ bên ngoài (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Observability 8.5</a>).</li>
<li><strong>Nếu người trực không phản hồi?</strong> Runbook của ta có bước <code>escalate</code> và trường <code>escalate_to</code>. Một cảnh báo không có đường leo thang là một lời hứa chỉ với một người.</li>
</ul>

<h3>Góc sự cố: bảng trạng thái bị mù đúng lúc hệ thống hỏng (AWS S3, 28/02/2017)</h3>
<div class="callout warn"><p><strong>Sự cố thật, có báo cáo của chính AWS.</strong> Sáng 28/02/2017 dịch vụ S3 ở vùng US-EAST-1 gặp sự cố: theo báo cáo, một lệnh vận hành bị gõ sai một tham số nên gỡ nhiều server hơn dự định, buộc hai hệ thống con của S3 phải khởi động lại toàn bộ (S3 chạy bình thường lại khoảng 13:54 giờ PST, theo mốc giờ trong báo cáo). Điều liên quan tới bài này: <strong>từ đầu sự cố tới 11:37 PST, AWS không cập nhật được trạng thái từng dịch vụ trên Service Health Dashboard, vì bảng quản trị của chính dashboard đó phụ thuộc vào S3.</strong> Họ phải báo bằng tài khoản Twitter và dòng chữ banner; sau đó đổi để console quản trị chạy trên nhiều vùng. Bài học cho chuỗi cảnh báo: <em>kênh cảnh báo và bảng trạng thái không được phụ thuộc vào đúng thứ nó giám sát</em>. Đặt vào Azure: nếu action group chỉ gửi email qua hệ thống nằm cùng vùng hay cùng nền tảng với app, hoặc runbook nằm trong wiki chạy trên chính hạ tầng đang hỏng, thì lúc cần nhất bạn mù. Cho nên: giữ runbook ở nơi độc lập (repo, bản in), có kênh thứ hai ngoài email, và thêm kiểm tra từ bên ngoài (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-5-kiem-tu-ben-ngoai">Observability 8.5</a>). Nguồn: báo cáo sau sự cố của AWS (link cuối bài).</p></div>
<div class="callout warn"><p><strong>Thêm một tình huống giả định (không phải chuyện có thật):</strong> đội tắt thông báo cho cảnh báo 5xx trong cửa sổ bảo trì cuối tuần, để người trực không bị đánh thức vì lỗi dự kiến. Thứ Hai bảo trì xong nhưng tắt tiếng vẫn còn; một bản deploy chiều thứ Ba làm 5xx tăng cả đêm và <em>không ai biết cho tới khi khách gọi</em>. Điều kiểm được là cơ chế: Azure cho chặn thông báo theo lịch (alert processing rule) và cho gửi thử đường thông báo (<code>test-notifications</code>). Phòng: tắt tiếng luôn đi kèm <strong>ngày giờ hết hạn</strong>; sau bảo trì chạy <code>test-notifications</code> để thấy chuông kêu lại; ghi việc bật lại vào chính ticket bảo trì.</p></div>

<h3>Với cuongthai.com (một VPS + Compose + script) thì việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>Theo tài liệu vận hành của cuongthai.com, deploy xong có <strong>smoke-test</strong>: gọi các route GET cốt lõi, route nào trả 404 thì coi deploy hỏng (bài học từ 02/07/2026). Đó là một <em>kiểm chủ động ở một thời điểm</em>: nó bắt lỗi ngay lúc bạn deploy, nhưng không nói gì lúc 3 giờ sáng khi không ai deploy. Ngày 18/08/2026 API chết 502 khoảng bảy phút vì ảnh dựng nhầm Dockerfile; câu hỏi của bài này là: <em>bảy phút đó, ai biết đầu tiên — bạn hay người dùng?</em> Cảnh báo là kiểm <em>liên tục</em> sau smoke-test. Với một VPS và một người vận hành, bạn không cần action group: một script <code>curl</code> theo lịch gửi tin tới điện thoại là đủ, và rẻ hơn nhiều. Cơ chế của bài này đáng dùng khi: có <strong>nhiều người</strong> cùng trực (cần nhóm nhận và leo thang), khách hàng đòi <strong>bằng chứng</strong> (lịch sử cảnh báo, ai nhận lúc nào), hạ tầng có <strong>nhiều tài nguyên</strong> không thể nhìn bằng mắt, hoặc cảnh báo cần nối vào ticket và runbook tự động.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cảnh báo nằm trong IaC</strong> (Bicep/Terraform) cùng repo với tài nguyên, có tag chủ sở hữu/môi trường/chi phí; đổi ngưỡng qua pull request.</li>
<li><strong>Action group theo đội, không theo người</strong>: dùng nhóm thư hoặc kênh; mức 0–1 gọi người trực, mức 2 vào kênh chat, mức 3–4 thành ticket. (Cách ánh xạ cụ thể mỗi công ty một khác — hỏi người trực ca.)</li>
<li><strong>Mô tả cảnh báo chứa liên kết tới runbook</strong>: người nhận email lúc 3 giờ sáng bấm một lần là tới đúng tờ hướng dẫn.</li>
<li><strong>Cửa sổ bảo trì có hạn</strong> bằng alert processing rule; dọn cảnh báo ồn là việc định kỳ, không phải việc "khi nào rảnh".</li>
<li><strong>Intern thường được Reader/Monitoring Reader</strong> ở một resource group của khách: bạn đọc cảnh báo, chạy các bước chỉ đọc của runbook (confirm, scope, changed), và gọi người trực cho bước đổi production. Khách outsourcing hay hỏi lại "ai nhận cảnh báo lúc nào" — hãy ghi giờ vào ticket.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher)</strong> "Action group là gì? Giống gì bên AWS?" <em>Mẫu:</em> một resource liệt kê ai nhận thông báo và bằng kênh nào (email, SMS, webhook, runbook…); nhiều alert rule dùng chung; gần với SNS topic nhưng đã gồm sẵn nhiều loại receiver. <em>Đào sâu:</em> "Vì sao tách khỏi rule?" — đổi người trực một chỗ. <em>Lỗi hay gặp:</em> gắn email cá nhân vào từng rule.</li>
<li><strong>(Intern/fresher)</strong> "App Service đang trả 5xx hàng loạt, 10 phút đầu bạn làm gì?" <em>Mẫu:</em> xác nhận thật hay gợn; khoanh vùng theo đường dẫn; xem activity log ai đổi gì; hoàn tác thay đổi nghi ngờ (có người duyệt); kiểm lại số liệu; không ổn thì leo thang. <em>Đào sâu:</em> "Vì sao hoàn tác trước khi tìm nguyên nhân?" — dừng thiệt hại trước, điều tra sau trên bản sao hoặc log. <em>Lỗi hay gặp:</em> khởi động lại ngay mà chưa xem gì đổi.</li>
<li><strong>(1–2 năm)</strong> "Metric alert hay log alert — chọn thế nào?" <em>Mẫu:</em> điều kiện đơn giản trên số đo có sẵn cần phản ứng nhanh thì metric; tỉ lệ, so sánh, lọc nội dung thì log (chấp nhận trễ nạp log và tốn tiền theo lần chạy truy vấn). <em>Đào sâu:</em> "Vì sao luật tỉ lệ cần sàn lưu lượng?" — một request hỏng lúc đêm vắng là 100% lỗi. <em>Lỗi hay gặp:</em> viết "lỗi quá 5%" mà không có điều kiện <code>total &gt;= N</code>.</li>
<li><strong>(3+ năm)</strong> "Thiết kế cảnh báo ít nhiễu cho một hệ thống nhiều dịch vụ." <em>Mẫu:</em> báo theo triệu chứng người dùng thấy (tỉ lệ lỗi, độ trễ) hơn nguyên nhân (CPU); định tuyến theo mức nghiêm trọng; tắt tiếng có hạn; đo số cảnh báo/ca trực và xoá cái không dẫn tới hành động; cân nhắc SLO và tốc độ đốt. <em>Đào sâu:</em> "Làm sao biết một cảnh báo đáng giữ?" — mỗi lần kêu có ai phải làm gì không. <em>Lỗi hay gặp:</em> thêm cảnh báo sau mỗi sự cố mà không bao giờ bớt.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>canh-bao/</code>, lưu <code>du-lieu.mjs</code> và <code>02-metric-alert-mo-phong.mjs</code> từ bài, chạy <code>node 02-metric-alert-mo-phong.mjs</code> (Node 22+). Đổi ngưỡng của luật A từ <code>5</code> thành <code>8</code> và chạy lại: dòng A phải báo <code>fired=1 giả=0</code>.</li>
<li>Lưu và chạy <code>03-log-alert-mo-phong.mjs</code>. Sửa <code>total &gt;= 20</code> của R3 thành <code>total &gt;= 3</code> rồi chạy lại: ở kịch bản <code>dem</code> R3 có kêu không? (Kết quả đo: có, y như R2 — sàn 3 thấp hơn 5 request của đêm vắng nên không còn chặn được.) Giải thích bằng khái niệm "sàn lưu lượng".</li>
<li>Lưu <code>runbook-5xx.yml</code> và <code>05-runbook-kiem.mjs</code> (sau <code>npm init -y &amp;&amp; npm install js-yaml@4</code>). Xoá dòng <code>approver</code> ở bước <code>rollback</code> và chạy lại: bộ kiểm phải in lỗi thiếu <code>approver</code>. Rồi thêm một bước mới tên <code>restart</code> có lệnh <code>az webapp restart</code> mà không đặt <code>change: true</code> — và xem nó bị bắt thế nào.</li>
<li>Lưu <code>04-webhook-nhan.mjs</code>, chạy, rồi đổi <code>TOKEN</code> trong script thành chuỗi khác của bạn và chạy lại: thử số 5 (sai token) vẫn phải ra 401, các thử khác vẫn ra như cũ.</li>
</ol><p><strong>Đạt khi:</strong> bạn tự tạo ra đúng ba thay đổi trên (A chỉ còn <code>fired=1 giả=0</code>; bộ kiểm báo thiếu <code>approver</code>; webhook vẫn trả 401 cho sai token), và giải thích được bằng lời vì sao cửa sổ ngắn thì ồn còn cửa sổ dài thì chậm báo hồi phục.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Alert rule (luật cảnh báo)</span><span class="v">Phạm vi + điều kiện + hành động; chỉ đo và so ngưỡng.</span></div>
<div class="kv"><span class="k">Action group (nhóm hành động)</span><span class="v">Danh bạ dùng chung: ai nhận thông báo, bằng kênh nào, và có chạy việc tự động không.</span></div>
<div class="kv"><span class="k">Window size / evaluation frequency (cửa sổ / tần suất chấm)</span><span class="v">Gộp số liệu của bao lâu gần nhất; bao lâu chấm một lần.</span></div>
<div class="kv"><span class="k">Severity (mức nghiêm trọng)</span><span class="v">Số từ 0 (nghiêm trọng nhất) tới 4 (chỉ để biết).</span></div>
<div class="kv"><span class="k">Fired / Resolved (đã kêu / đã hết)</span><span class="v">Trạng thái điều kiện do máy xác định; khác với New/Acknowledged/Closed do người đặt.</span></div>
<div class="kv"><span class="k">Webhook (móc gọi HTTP)</span><span class="v">Azure POST JSON tới địa chỉ bạn cung cấp khi cảnh báo đổi trạng thái.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Các bước, lệnh và "cần thấy gì" để xử lý một loại sự cố; có thể là tài liệu cho người hoặc script Automation.</span></div>
<div class="kv"><span class="k">Alert processing rule (luật xử lý cảnh báo)</span><span class="v">Chặn hoặc thêm action group cho cảnh báo theo lịch, ví dụ lúc bảo trì.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cảnh báo gồm ba phần tách rời: rule đo, action group gọi người, runbook nói làm gì — giống cảm biến, danh bạ khẩn cấp và tờ "Khi có cháy".</li>
<li>Chọn loại theo việc: metric cho số đo có sẵn cần nhanh, log search cho tỉ lệ/so sánh, activity log cho "ai làm gì", Service Health cho sự cố phía Azure.</li>
<li>Cửa sổ ngắn nhạy nhưng ồn, cửa sổ dài êm nhưng báo hồi phục chậm; luật tỉ lệ luôn cần sàn lưu lượng.</li>
<li>Action group dùng chung, gắn nhóm thư chứ không gắn người; gửi thử sau mỗi lần đổi; webhook là một URL bí mật cần kiểm token.</li>
<li>Runbook đầu tiên nên là tài liệu cho người, nằm trong repo, kiểm được bằng máy; chỉ tự động hoá bước chỉ đọc, bước đổi production cần người duyệt.</li>
<li>Với một VPS một người, script <code>curl</code> theo lịch là đủ; Azure Monitor alerts đáng dùng khi có nhiều người trực, cần bằng chứng và nhiều tài nguyên.</li>
</ul>
<p>Muốn học thêm: sổ tay hạ tầng tương ứng ở <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor alerts overview</span><span class="lc-sub">Các loại cảnh báo, trạng thái Fired/Resolved và trạng thái xử lý — bản chính thức của phần "bốn loại" ở trên.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/action-groups" target="_blank" rel="noopener">
  <span class="lc-ico">👥</span>
  <span class="lc-body"><span class="lc-title">Action groups</span><span class="lc-sub">Danh sách đầy đủ loại receiver, giới hạn và cách gửi thử.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-common-schema" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Common alert schema</span><span class="lc-sub">Hình dạng JSON thật mà webhook của bạn nhận — so với tải dựng tay trong bài trước khi viết mã thật.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">Bảng đối chiếu dịch vụ chính thức; tra dòng Monitoring để thấy CloudWatch ứng với gì.</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/details/monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor pricing</span><span class="lc-sub">Trang giá chính thức: cảnh báo tính theo gì (rule, time series, tần suất chạy, loại thông báo). Bài không chép số vì giá đổi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/41926/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">AWS: báo cáo sự cố S3 ngày 28/02/2017</span><span class="lc-sub">Nguồn của «Góc sự cố»: đọc đoạn nói về Service Health Dashboard phụ thuộc vào S3.</span></span>
</a>
<a class="link-card" href="https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗</span>
  <span class="lc-body"><span class="lc-title">Terraform azurerm provider</span><span class="lc-sub">Tài liệu từng resource (monitor_action_group, monitor_metric_alert…) để kiểm tên tham số theo bản bạn dùng.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Azure Backup and Site Recovery: backups you have actually restored|||7.4 — Azure Backup và Site Recovery: bản sao lưu bạn đã thật sự khôi phục",
      slug: "azd-7-4-backup-dr",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt sao lưu, DR và HA; dựng Recovery Services vault và chính sách giữ bản cho VM, khoá chính bản sao lưu, chạy diễn tập khôi phục có đo thời gian, và biết khi nào cần Site Recovery.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Backup and disaster recovery</span>
<h2>A backup only has value once you have restored it: Recovery Services vault, retention policy, restore drills, and when you need Site Recovery</h2>
<p class="lead">Lesson 7.3 helped you learn about a failure <em>before the customer does</em>. This lesson answers the question that comes next: <em>it broke — what can you get back, and how long does it take?</em> By the end you can tell <strong>backup</strong>, <strong>disaster recovery</strong> (DR) and <strong>high availability</strong> (HA) apart; set up a <strong>Recovery Services vault</strong> (the store that holds backups) and a <strong>backup policy</strong> (schedule + retention) for a virtual machine; protect the <em>backups themselves</em> from deletion; and run a <strong>restore drill</strong> and write down the number you <em>measured</em> instead of the number you <em>hoped for</em>.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-7-4-backup-dr/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-7-4-backup-dr/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">lesson 6.3 — managed databases</a>: Flexible Server backs itself up and supports point-in-time restore (PITR), and a restore always creates a <em>new</em> server. In <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">lesson 6.2</a> you saw that "redundancy is not backup", and the GitLab.com story of 31 Jan 2017 was told in both 6.2 and 6.3. On the AWS side you have <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">EBS snapshots (4.3)</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">RDS backups (6.2)</a>; for a hand-built VPS the manual way is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">Deploy VPS 10.1</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">15.3</a>. This lesson does <strong>not</strong> retell the GitLab incident or re-teach PostgreSQL PITR; it only turns that lesson into a <em>checklist you can run</em>, and then moves to what Azure adds that earlier lessons did not teach: the <strong>Azure Backup</strong> service for virtual machines and retention beyond 35 days, how to <strong>lock down the backups themselves</strong>, and <strong>Azure Site Recovery</strong>.</p></div>

<p>In this course: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1</a> teaches virtual machines and disks; <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a> teaches RBAC (reused here to control access to the backup vault); <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> teaches budgets; <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a> teaches Terraform with azurerm. Right after this lesson comes the <a href="/courses/azure-devops/learn?lessonSlug=azd-7-5-lab">Chapter 7 lab</a>.</p>

<h3>First week as an intern: "if someone deletes the customer's VM, how long until we have it back?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. The on-call engineer asks you, half joking: <em>"If someone deletes the worker VM at 01:40 in the morning, what do we get back, and how long does it take?"</em> You open the portal, see a green "Backup: Enabled" line and are about to say "we have backups." The right question is not "do we have backups" but four questions: <strong>when is the latest copy? how long is it kept? who can delete it? and has anyone restored it yet?</strong> This lesson teaches you to answer all four — with measurements, not feelings.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Three things that get lumped together: HA, backup, DR</div><div class="lz-nsub">Plus two numbers, RPO and RTO; an AWS Backup ↔ Azure Backup comparison table</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Recovery Services vault and the VM backup policy</div><div class="lz-nsub">Two vault types, region, redundancy, grandfather-father-son, application consistency; a real simulation run</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Backing up databases and App Service</div><div class="lz-nsub">What already exists, and what needs Azure Backup for long retention</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Protecting the backups themselves</div><div class="lz-nsub">Soft delete, immutable vault, Resource Guard, RBAC roles</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The restore drill — the heart of the lesson</div><div class="lz-nsub">Five ways to restore a VM, a miniature drill that really runs on your machine, an inventory table</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">When you need Site Recovery, and the lab on your own account</div><div class="lz-nsub">Recovery plan, test failover; a lab with cleanup commands; cuongthai.com</div></div></div>
</div>

<h3>Analogy: a photo of the filing cabinet, a standby office and a second kitchen</h3>
<p>Your company has an office with a filing cabinet. <strong>Backup</strong> is photographing the whole cabinet every night and sending it to another warehouse, <em>keeping many old photos</em>: on Tuesday morning you discover someone tore up a folder, so you take Monday night's photo. <strong>DR (disaster recovery)</strong> is renting a ready office in another city and copying the files there continuously: if the building burns down, staff sit down at the new place tomorrow morning. <strong>HA (high availability)</strong> is two kitchens in the same restaurant: one breaks, the other keeps cooking at once, and customers never know. The key point: the standby office <em>also receives the torn-up folder</em> (replication copies every change, including wrong ones) — so DR <strong>cannot replace</strong> backup.</p>

<h3>Three easily confused things and two numbers to know</h3>
<table>
<thead><tr><th>Mechanism</th><th>Protects against</th><th>Does not protect against</th><th>Azure example</th></tr></thead>
<tbody>
<tr><td>HA — high availability</td><td>One machine or zone failing, maintenance</td><td>Accidental deletion, corrupted data (the other copy is corrupted too)</td><td>Availability zones, zone-redundant (see 4.2, 6.2)</td></tr>
<tr><td>Backup</td><td>Accidental deletion, corruption, ransomware: go back to <em>a point in the past</em></td><td>Does not keep running at once: restoring takes time</td><td>Azure Backup, Flexible Server PITR</td></tr>
<tr><td>DR — disaster recovery</td><td>Losing a whole region/site: keep running elsewhere</td><td>Accidental deletion (the mistake is replicated too); does not replace backup</td><td>Azure Site Recovery for VMs; multi-region deployment for PaaS</td></tr>
</tbody>
</table>
<div class="kv-grid">
<div class="kv"><span class="k">RPO — Recovery Point Objective</span><span class="v">The most data you may lose, counted backwards from the incident. A backup every day at 02:00 means an incident at 01:40 loses almost 24 hours.</span></div>
<div class="kv"><span class="k">RTO — Recovery Time Objective</span><span class="v">From the incident until the service runs again. You only know this number by <strong>measuring</strong> it in a drill.</span></div>
<div class="kv"><span class="k">Recovery point</span><span class="v">A "photo" at one moment, stored in the vault; when you restore you pick one point.</span></div>
<div class="kv"><span class="k">Retention</span><span class="v">How long each recovery point is kept before it is deleted automatically.</span></div>
</div>

<h3>AWS ↔ Azure comparison for this lesson</h3>
<table>
<thead><tr><th>Job to do</th><th>AWS (you have learned)</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>One service that gathers backups</td><td>AWS Backup (backup plan, backup vault)</td><td>Azure Backup (backup policy, vault)</td><td>Same idea. Azure has <strong>two vault types</strong> depending on resource type (see the section below)</td></tr>
<tr><td>Snapshot of a VM's disks</td><td>EBS snapshot</td><td>Managed disk snapshot; Azure Backup for VMs uses snapshots and then copies into the vault</td><td>Azure Backup manages schedule, retention and restoring the whole VM, not just single disks</td></tr>
<tr><td>Database: go back to a point in time</td><td>RDS automated backup + PITR</td><td>Flexible Server backs itself up + PITR (lesson 6.3)</td><td>Keeping more than 35 days: add Azure Backup (Backup vault type)</td></tr>
<tr><td>Stop backups being deleted/changed</td><td>Vault Lock (write-once style)</td><td>Soft delete (default), immutable vault, Resource Guard (needs a second person's approval)</td><td>Close in idea on "immutable"; Resource Guard has no 1-to-1 row I am sure of — check the docs</td></tr>
<tr><td>Replicate VMs to another region to keep running</td><td>AWS Elastic Disaster Recovery</td><td>Azure Site Recovery</td><td>Close in idea, not 1-to-1; Site Recovery also replicates VMware/Hyper-V/physical machines to Azure</td></tr>
<tr><td>Restore backups in the paired region</td><td>Copy backups to another region</td><td>Geo-redundant + Cross Region Restore</td><td>Set at vault level (see the vault section); see the support matrix page for the exact conditions</td></tr>
</tbody>
</table>
<p>The "what differs" column is the part to remember. The official <em>AWS to Azure services</em> page (link at the end) is where each row is confirmed; for everything in the table above the golden rule stays "close in idea, not 1-to-1".</p>

<h3>Recovery Services vault and Backup vault: two kinds of store</h3>
<p>Analogy: a vault is a <strong>cold store with a logbook</strong> for backup photos. But Azure has <em>two</em> kinds of store, because the backup service grew in two waves. According to Microsoft's overview pages (read 10 Dec 2026): a <strong>Recovery Services vault</strong> protects IaaS virtual machines (Linux/Windows), SQL Server in VMs, SAP HANA in VMs, Azure Files and on-premises machines via an agent; a <strong>Backup vault</strong> is the newer kind and protects Azure Blob, Azure Database for PostgreSQL and newer workloads. This lesson uses a Recovery Services vault for VMs; when a customer says "back up the PostgreSQL database and keep it 10 years", that is a Backup vault.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Subscription (contract + invoice)</span><span class="lz-v">The vault and the VM can be in different subscriptions (for VM backup in a Recovery Services vault, per the support matrix)</span></div>
<div class="lz-layer"><span class="lz-k">A SEPARATE resource group for the vault</span><span class="lz-v">Apart from the VM's resource group: deleting the VM group by mistake does not take the backups along; locks and permissions are set separately</span></div>
<div class="lz-layer"><span class="lz-k">Recovery Services vault (same region as the VM)</span><span class="lz-v">Holds: policies, backup items (the VMs being protected), recovery points, jobs</span></div>
<div class="lz-layer"><span class="lz-k">Vault-level settings</span><span class="lz-v">Storage redundancy, soft delete, immutability, Cross Region Restore</span></div>
</div>
<p>Three rules from the <em>support matrix</em> page (updated 11 Nov 2026): (1) <strong>backup stays inside a region</strong> — you need a vault in every region that has VMs to back up, and you cannot back up to another region by placing the vault far away; (2) the vault's storage redundancy (geo-redundant or locally redundant) can only be changed <strong>before</strong> the first backup is stored — afterwards it is locked (the CLI accepts GeoRedundant, LocallyRedundant, ZoneRedundant); (3) moving a vault to another region is not supported. Consequence: choose redundancy <em>when you create the vault</em>, in the same meeting with the customer about RPO/RTO — the way you learned in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">6.2</a>. There is also <strong>Cross Region Restore</strong>: restore a VM in the paired region of the primary region, enabled at vault level; the <em>about-azure-vm-restore</em> page even lists a "no outage" scenario for BCDR drills.</p>

<h3>The VM backup policy: schedule, retention, and what "consistent" means</h3>
<p>A <strong>backup policy</strong> answers two questions: <em>when to take a copy</em> and <em>how long to keep it</em>. How one VM backup runs, per the <em>backup-azure-vms-introduction</em> page: the first time, Azure installs an <strong>extension</strong> into the running VM; then it takes snapshots of the disks and transfers the data to the vault. The first backup is always <em>full</em>; later ones only send the <em>changes</em> (the FAQ page states both).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The scheduled time arrives</span><span class="lz-d">Or you press Backup now</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Snapshot the disks</span><span class="lz-d">The extension coordinates with the operating system</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Transfer the changes to the vault</span><span class="lz-d">First time: everything; afterwards: only changed blocks</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">A new recovery point exists</span><span class="lz-d">The latest snapshot restores fast (instant restore); older ones come from the vault</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Deleted when retention ends</span><span class="lz-d">By the policy's daily/weekly/monthly/yearly rules</span></div>
</div>
<p><strong>Consistency</strong> is whether the copy is "intact" from the application's point of view. According to the introduction page: <em>application-consistent</em> (Windows uses VSS writers, Linux uses <em>pre/post</em> scripts you write yourself) is best; <em>file-system consistent</em> is the default level when there are no scripts; <em>crash-consistent</em> (as if you pulled the power and copied the disk) is the lowest, and Azure Backup falls back to it by itself when the VM is switched off. A PostgreSQL running <em>inside</em> a VM can usually still recover from a crash-consistent copy thanks to WAL, but that is exactly why you must run a drill — do not guess.</p>
<p>Two policy kinds: <strong>Standard</strong> (the default; minimum RPO of one day per the FAQ) and <strong>Enhanced</strong> (more frequent backups — per the <em>enhanced-policy</em> page as often as every 4 hours — snapshots kept up to 30 days, support for newer disk/VM types; per the page you cannot switch back to Standard once enabled). For retention Azure uses a <strong>grandfather-father-son</strong> model: keep every day for 30 days, every week for 12 weeks, every month for 12 months, every year for some years — the older, the sparser. Azure's configuration ceilings are so high you need not memorize them (per the FAQ: 9999 days, 5163 weeks, 1188 months, 99 years); what matters is that <em>every extra retention rule costs extra money</em>.</p>
<div class="callout warn"><p><strong>Do not trust the default numbers in this lesson.</strong> The defaults of DefaultPolicy and the values the portal suggests change over time and by policy kind. Every schedule/retention number in the simulation below is a <strong>lesson assumption</strong>, not an Azure default. You read the real values with <code>az backup policy show</code> in the lab step.</p></div>

<h3>Databases and App Service: what already exists, what must be added</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PostgreSQL Flexible Server</span><span class="v">Already has automatic backup + PITR (lesson 6.3, default 7 days, maximum 35). To keep longer than 35 days: Azure Backup. Per the overview page (updated 24 Nov 2026): kept up to 10 years; the generally-available solution restores as files (<em>Restore as Files</em>); the v2 solution can restore straight into a server but is in <strong>preview</strong> — check the terms before offering it to a customer.</span></div>
<div class="kv"><span class="k">SQL Server running inside a VM</span><span class="v">Workload-aware backup through a Recovery Services vault (same family as VM backup but it understands the database inside).</span></div>
<div class="kv"><span class="k">App Service</span><span class="v">Has its own backup. <strong>Automatic backup</strong>: hourly, kept 30 days, up to 30 GB, no linked database, stored in the same datacenter. <strong>Custom backup</strong>: you configure it, it needs a storage account, up to 10 GB. The official page says plainly: <em>do not rely on automatic backups as your DR plan</em>; and while restoring, App Service stops the target app (or slot) — so restore into a deployment slot and then swap.</span></div>
<div class="kv"><span class="k">App Service and DR</span><span class="v">Per the reliability page: App Service is a <strong>single-region</strong> service; if the region goes down the app goes down. To survive a regional outage you must deploy plans in several regions, configure traffic routing and replicate data across regions. Site Recovery is not on that list.</span></div>
</div>
<p>Recall <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">lesson 4.3</a>: App Service is the "serviced apartment" — your code lives in Git/artifacts, so the <em>code</em> can be rebuilt by a pipeline. What is hard to replace is the <strong>data</strong> (database, uploaded files) and the <strong>secret configuration</strong>. The right design question is "what of mine cannot be rebuilt from Git?" — only that needs serious backup.</p>

<h3>Protecting the backups themselves: the attacker deletes backups first</h3>
<p>A hypothetical scenario (not a real incident): an attacker obtains admin rights, and the first thing they do is <em>delete the backups</em>, and only then damage the primary data — with no way back, extorting money is easier. Azure stacks several layers, per the <em>Secure by Default with Soft Delete</em> page (updated 8 Dec 2026) and related pages:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 — RBAC roles</span><span class="lz-v">Backup Reader only views; Backup Operator cannot stop-and-delete backup data or manage policies; Backup Contributor does almost everything except delete the vault and grant access to others</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 — Soft delete</span><span class="lz-v">Per the page: enforced by default in public regions; kept 14 days, configurable 14–180 days; the default 14 days carries no retention cost for copies in the vault</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 — Immutable vault</span><span class="lz-v">Three states: disabled; enabled (blocks operations that could lose backups, can still be turned off); enabled and locked (irreversible)</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 — Multi-user authorization</span><span class="lz-v">Uses a Resource Guard: critical operations, such as disabling soft delete, need permission on the Resource Guard held by a security administrator</span></div>
</div>
<p>Understand layer 2 as <strong>the kitchen bin</strong>: you throw things in, and the bin is emptied 14 days later — so you can fish things back out. But remember two practical consequences: <em>the deleted copy is still there</em> (so deleting a vault that holds soft-deleted items is refused — the <em>delete-vault</em> page quotes an error message saying such items "are permanently deleted after 14 days"), and <em>money</em>: the default 14 days carries no retention cost; if you configure it longer (up to 180 days) the days beyond 14 are billed (at the default, after day 14 the copy is deleted for good, so there is nothing left to bill). The real commands for this setting: <code>az backup vault backup-properties set --soft-delete-feature-state</code> (allowed values: AlwaysOn, Disable, Enable) and <code>--soft-delete-duration</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Putting the vault in the same resource group as the VM and "cleaning the lab with one command".</strong> Two things happen at once: (1) <code>az group delete</code> on a group holding a vault with backups usually does <em>not</em> run smoothly, because a vault cannot be deleted while it holds backup data or soft-deleted items; (2) conversely, if someone deletes by mistake a group containing both VM and vault, you lose the machine and its backups together. How to avoid it: the vault lives in its own resource group, and when cleaning a lab you stop protection and delete the backup data first (see the lab).</p></div>

<h3>The restore drill: five ways to restore a VM and which one to use for practice</h3>
<p>According to the <em>about-azure-vm-restore</em> page and the FAQ, you have five ways to restore a VM; each fits a situation:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Create a new VM</span><span class="v">Restore the whole VM into a new VM, in the original or another location. The page says it is used for a lost VM or for a "restore drill for audit or compliance". <strong>This is the way to use for drills</strong>, because it does not touch the running machine.</span></div>
<div class="kv"><span class="k">Restore disks</span><span class="v">Take only the disks (and a configuration template) out to a storage account/resource group, then build the VM yourself. Fits when you must adjust configuration first; the lab in this lesson uses this way.</span></div>
<div class="kv"><span class="k">Replace existing</span><span class="v">Overwrite the OS and data disks of the source VM itself; per the FAQ the VM must be switched off. Use it when truly broken and you want to go back; <strong>do not use it for practice</strong>.</span></div>
<div class="kv"><span class="k">Cross Region Restore</span><span class="v">Build a VM or disks in the secondary region; the page lists a "no outage" scenario for BCDR drills.</span></div>
<div class="kv"><span class="k">File recovery</span><span class="v">Pick a recovery point, browse and pull out a few files without building a whole VM. Fits when a user deleted a folder by mistake.</span></div>
</div>
<p>A real drill is a <strong>six-step cycle</strong>, and the last step is the one most often forgotten:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Plant a "fingerprint"</span><span class="lz-d">A file/line of data you will recognize, created before the backup</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Start the clock</span><span class="lz-d">Write down the start time</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Restore to a NEW place</span><span class="lz-d">New resource group/VM, never overwriting what is running</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify like the application</span><span class="lz-d">Does it start, is the data complete, is the "fingerprint" still there</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Record the numbers</span><span class="lz-d">Real elapsed time (measured RTO) + problems met</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Clean up and fix the runbook</span><span class="lz-d">Delete temporary resources; update the document with what you learned</span></div>
</div>
<p>So you can <em>see</em> why "the job is green" is not enough, the "Run it step by step" section below has a miniature drill that really runs on your machine: a "backup job" that always reports success, and four scenarios that only the verification step can tell apart.</p>

<h3>Site Recovery: when you need it, and what it does not do</h3>
<p><strong>Azure Site Recovery</strong> (ASR) is a service that <em>continuously replicates</em> virtual machines elsewhere so you can keep running when the main place stops. Per the overview page (updated 29 Nov 2026): it replicates Azure VMs from one region to another, and also VMware, Hyper-V and physical machines into Azure. The page does <strong>not</strong> list App Service, Azure SQL or PostgreSQL among the replicated workloads — for PaaS the DR path goes through each service's own mechanism (table above). Two things to remember so you do not confuse it with backup:</p>
<ul>
<li>ASR keeps VM <em>recovery points</em> to choose from at failover, but by default only <strong>one day</strong>, and disk writes are streamed continuously through a cache to the target region (Azure-to-Azure architecture page). Delete data by mistake in the source VM and that change reaches the target too. That is why ASR cannot replace Azure Backup.</li>
<li>ASR recovery points: <em>crash-consistent</em> every 5 minutes by default (cannot be changed); <em>app-consistent</em> is <strong>off</strong> by default (frequency "Zero hours") and you enable it if needed.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Enable replication</span><span class="lz-d">The Mobility extension installs itself; data flows through cache storage to the target region</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Test failover</span><span class="lz-d">The drill: creates a test VM in the target region; choose a NON-production network</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Clean up the test failover</span><span class="lz-d">Record notes, select Testing is complete to delete the test VM</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Real failover</span><span class="lz-d">Choose a recovery point; the VM is created in the target region</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Failback</span><span class="lz-d">When the primary region works again, switch back (see the documentation for the commit and re-protect steps)</span></div>
</div>
<p>When several machines depend on each other (database before API, API before web), you gather them in a <strong>recovery plan</strong>: <em>groups</em> run one after another, machines inside a group run in parallel, and between groups you can insert manual steps or scripts; per the <em>recovery-plan-overview</em> page, up to 100 protected machines can be in one plan. The same page advises running a test failover first, and if you missed something, clean up and run it again. The simulation in step 5 below reads a <code>recovery-plan.json</code> file and prints exactly that order.</p>
<div class="callout warn"><p><strong>What ASR does not give you.</strong> (1) The documentation does not promise RPO/RTO figures for Azure VMs — your figure is the one you measure in a test failover. (2) Both test failover and real failover create billable resources; remember the cleanup. (3) On most projects an intern meets, DR with Site Recovery is the architect's decision; your job is usually to run drills following the runbook.</p></div>

<h3>The GitLab lesson of 31 Jan 2017: turning a story into a checklist</h3>
<p>The story was told in 6.2 and 6.3 (GitLab's official postmortem: data deleted by mistake on the primary database machine; permanent loss of data changes in roughly 17:20–00:00 UTC; the usable copy was one an engineer had taken by hand about six hours earlier; several other backup mechanisms did not work as assumed). What this lesson adds: <strong>"did not work as assumed" is a list you can check line by line before an incident</strong>. The four scenarios in the drill program below are four general kinds of failure that I built myself — they are <em>not</em> a description of GitLab's individual mechanisms (for details read the postmortem linked at the end):</p>
<ul>
<li><strong>Green job, empty store</strong> — wrong source path; the job has nothing to fail on.</li>
<li><strong>Backup corrupted after writing</strong> — only a checksum or a trial restore reveals it.</li>
<li><strong>A missing piece outside the data</strong> — configuration, keys, env files: the data is there yet the application still will not start.</li>
<li><strong>Nobody is told when the job fails</strong> — the inventory in step 6 flags exactly this.</li>
</ul>
<p>One line in the inventory you will run: <em>"never rehearsed a restore"</em>. For an intern this is a contribution you can make in week one without any high permission: <strong>ask for the project's backup inventory, and if there is none, propose creating one</strong>.</p>

<h3>Run it step by step</h3>
<p>Create an empty folder, for example <code>labflow-backup</code>, and save the files below with exactly those names. You need Node 22 or later; the real runs on the authoring machine were macOS arm64, Node v26.8.1 — timings on your machine will differ.</p>

<h4>Step 1 — Let Azure CLI itself describe the commands (no login needed)</h4>
<p>Only <code>--help</code> and <code>az version</code> are used, so no account is touched. The authoring machine runs Azure CLI 2.93.0; your syntax may differ slightly — trust <code>--help</code> on your machine over this lesson.</p>
<pre><code class="language-bash">az version
az backup vault create --help
az backup vault backup-properties set --help
az backup protection enable-for-vm --help
az backup protection backup-now --help
az backup restore restore-disks --help
az backup protection disable --help</code></pre>
<p>Below is an excerpt of the real <code>--help</code> (a small program on the authoring machine filters the parameters; you only need to type the commands above):</p>
<div class="out">az version → azure-cli 2.93.0

$ az backup vault create --help
  az backup vault create : Create a new Recovery Services vault or update an existing one.
  --immutability-state : Use this parameter to configure immutability settings for the vault. By default, immutability is "Disabled" for the vault. "Unlocked" means that
  --cross-subscription-restore-state : Use this parameter to configure cross subscription restore settings for the vault. By default, the property is "Enabled" for the vault. Allowed

$ az backup vault backup-properties set --help
  az backup vault backup-properties set : Sets backup related properties of the Recovery Services
  --backup-storage-redundancy : Set backup storage properties for a Recovery Services vault. Allowed values: GeoRedundant, LocallyRedundant, ZoneRedundant.
  --soft-delete-feature-state : Set soft-delete feature state for a Recovery Services Vault. Allowed values: AlwaysOn, Disable, Enable.
  --soft-delete-duration : Set soft-delete retention duration time in days for a Recovery Services Vault.
  --cross-region-restore-flag : Set cross-region-restore feature state for a Recovery Services Vault. Default: False. Allowed values: False, True.

$ az backup protection enable-for-vm --help
  az backup protection enable-for-vm : Start protecting a previously unprotected Azure VM as per
  --policy-name -p [Required] : Name of the backup policy.
  --vm [Required] : Name or ID of the Virtual Machine to be protected.

$ az backup protection backup-now --help
  az backup protection backup-now : Perform an on-demand backup of a backed up item.
  --retain-until : The date until which this backed up copy will be available for retrieval, in UTC (d-m-Y). In case of VM and AzureFileShare a default value of 30 days is taken. For MSSQL workload, retain-until min value is 2 days and max value is 99 years for backup-type 'CopyOnlyFull'.
  --item-name -i : Name of the backed up item.

$ az backup restore restore-disks --help
  az backup restore restore-disks : Restore disks of the backed VM from the specified recovery
  --storage-account [Required] : Name or ID of the staging storage account. The VM configuration will be restored to this storage account. See the help for --restore-to-staging-storage-account parameter for more info. The ID might be needed for
  --restore-mode : Specify the restore mode. Allowed values: AlternateLocation, OriginalLocation. Default: AlternateLocation.
  --target-resource-group -t : Use this to specify the target resource group in which the restored disks will be saved.

$ az backup protection disable --help
  az backup protection disable : Stop protecting a backed up item. Can retain the backed up data
  --delete-backup-data : Option to delete existing backed up data in the Recovery services vault. Allowed values: false, true.</div>

<h4>Step 2 — The grandfather-father-son retention policy (simulation)</h4>
<p>The file <code>chinh-sach.json</code> is the <strong>lesson's simplified model</strong>, not Azure's ARM schema:</p>
<pre><code class="language-json">{
  "ten": "labflow-vm-daily (MÔ HÌNH ĐƠN GIẢN CỦA BÀI, không phải lược đồ ARM)",
  "moiNgayLuc": "02:00 UTC",
  "instantRestoreNgay": 2,
  "giu": {
    "ngay": 30,
    "tuan": { "soTuan": 12, "thu": 0 },
    "thang": { "soThang": 12, "thuTuMay": 0, "tuanThuMay": 1 },
    "nam": { "soNam": 3, "thang": 1, "thuTuMay": 0, "tuanThuMay": 1 }
  }
}</code></pre>
<p>The program reads it, assumes the vault has one copy per day since 2023-01-01 and "today" is 2026-12-10, then counts which copies are still kept. The simulation keeps the idea of daily/weekly/monthly/yearly retention (per the VM backup FAQ page); it <strong>ignores</strong> real run times, transfer time, failed copies, and the fact that snapshots restore faster than the vault.</p>
<pre><code class="language-javascript">// SIMULATION of a grandfather-father-son retention policy: read chinh-sach.json, count the copies still kept.
import { readFileSync } from 'node:fs';
const P = JSON.parse(readFileSync(new URL('./chinh-sach.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Azure Backup thật) — khái niệm theo learn.microsoft.com/azure/backup/backup-azure-vm-backup-faq (giữ theo ngày/tuần/tháng/năm)');
console.log('Bỏ qua: giờ chạy thật, thời gian chuyển dữ liệu, bản lỗi, tầng snapshot khác tầng vault về tốc độ.');
const DAY = 864e5;
const hom = Date.UTC(2026, 11, 10); // the lesson's assumed "today": 2026-12-10
const dau = Date.UTC(2023, 0, 1);   // assume the vault has one copy per day since 2023-01-01
const iso = (t) =&gt; new Date(t).toISOString().slice(0, 10);
const tuanThuMay = (t) =&gt; Math.floor((new Date(t).getUTCDate() - 1) / 7) + 1;
const luat = (t) =&gt; {
  const d = new Date(t), tuoi = Math.round((hom - t) / DAY), g = P.giu, r = [];
  if (tuoi &lt; g.ngay) r.push('ngày');
  if (d.getUTCDay() === g.tuan.thu &amp;&amp; tuoi &lt; g.tuan.soTuan * 7) r.push('tuần');
  if (d.getUTCDay() === g.thang.thuTuMay &amp;&amp; tuanThuMay(t) === g.thang.tuanThuMay &amp;&amp; tuoi &lt; g.thang.soThang * 30.4375) r.push('tháng');
  if (d.getUTCMonth() + 1 === g.nam.thang &amp;&amp; d.getUTCDay() === g.nam.thuTuMay &amp;&amp; tuanThuMay(t) === g.nam.tuanThuMay &amp;&amp; tuoi &lt; g.nam.soNam * 365.25) r.push('năm');
  return r;
};
const giu = [];
for (let t = dau; t &lt;= hom; t += DAY) { const r = luat(t); if (r.length) giu.push({ t, r }); }
const dem = (k) =&gt; giu.filter((x) =&gt; x.r.includes(k)).length;
console.log(&#96;&#92;nHôm nay &#36;{iso(hom)}; mỗi ngày một bản từ &#36;{iso(dau)} (&#36;{Math.round((hom - dau) / DAY) + 1} lần chạy).&#96;);
console.log(&#96;Còn giữ: &#36;{giu.length} bản — theo luật ngày &#36;{dem('ngày')}, tuần &#36;{dem('tuần')}, tháng &#36;{dem('tháng')}, năm &#36;{dem('năm')} (một bản có thể thuộc nhiều luật).&#96;);
console.log(&#96;Bản cũ nhất còn giữ: &#36;{iso(giu[0].t)}; mới nhất: &#36;{iso(giu.at(-1).t)}.&#96;);
console.log('&#92;nHỏi: ngày D còn khôi phục được không?');
for (const nDay of [1, 3, 29, 45, 100, 200, 400, 800, 1200]) {
  const t = hom - nDay * DAY, x = giu.find((y) =&gt; y.t === t);
  const gan = giu.filter((y) =&gt; y.t &lt;= t).at(-1);
  const instant = nDay &lt;= P.instantRestoreNgay ? 'có snapshot nhanh (instant restore)' : 'lấy từ vault';
  console.log(&#96;  &#36;{iso(t)} (cách &#36;{String(nDay).padStart(4)} ngày): &#36;{x ? &#96;CÓ — &#36;{instant}, giữ vì luật &#36;{x.r.join('+')}&#96; : &#96;KHÔNG đúng ngày này; bản gần nhất trước đó: &#36;{gan ? iso(gan.t) : '(không có)'}&#96;}&#96;);
}</code></pre>
<pre><code class="language-bash">node 02-chinh-sach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Backup thật) — khái niệm theo learn.microsoft.com/azure/backup/backup-azure-vm-backup-faq (giữ theo ngày/tuần/tháng/năm)
Bỏ qua: giờ chạy thật, thời gian chuyển dữ liệu, bản lỗi, tầng snapshot khác tầng vault về tốc độ.

Hôm nay 2026-12-10; mỗi ngày một bản từ 2023-01-01 (1440 lần chạy).
Còn giữ: 49 bản — theo luật ngày 30, tuần 12, tháng 12, năm 3 (một bản có thể thuộc nhiều luật).
Bản cũ nhất còn giữ: 2024-01-07; mới nhất: 2026-12-10.

Hỏi: ngày D còn khôi phục được không?
  2026-12-09 (cách    1 ngày): CÓ — có snapshot nhanh (instant restore), giữ vì luật ngày
  2026-12-07 (cách    3 ngày): CÓ — lấy từ vault, giữ vì luật ngày
  2026-11-11 (cách   29 ngày): CÓ — lấy từ vault, giữ vì luật ngày
  2026-10-26 (cách   45 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2026-10-25
  2026-09-01 (cách  100 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2026-08-02
  2026-05-24 (cách  200 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2026-05-03
  2025-11-05 (cách  400 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2025-01-05
  2024-10-01 (cách  800 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2024-01-07
  2023-08-28 (cách 1200 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: (không có)</div>
<p>Reading the result: more than 1,400 runs but only 49 copies kept; asking to restore 26 Oct returns <em>no copy of exactly that day</em>, only Sunday 25 Oct. That is the price of grandfather-father-son — and the reason to tell the customer beforehand, not after the incident.</p>

<h4>Step 3 — RPO by arithmetic, RTO by clock</h4>
<p>This program simulates no service; it is plain arithmetic with the <strong>lesson's assumptions</strong> (incident at 01:40; 64 GB of data; three assumed speeds). Change the numbers and run again. Remember: the "copy the data" part is only <em>one part</em> of RTO.</p>
<pre><code class="language-javascript">// Plain arithmetic (not a service simulation): data lost = from the last backup to the moment of the incident.
const gio = (ph) =&gt; &#96;&#36;{Math.floor(ph / 60)} giờ &#36;{String(ph % 60).padStart(2, '0')} phút&#96;;
console.log('PHÉP TÍNH với giả định của bài (lịch giả định, không phải lịch của bạn) — bạn tự thay số rồi chạy lại.');
const suCo = 1 * 60 + 40; // incident at 01:40
const lich = [
  { ten: 'VM, mỗi ngày 02:00', gioChay: [2 * 60] },
  { ten: 'VM, mỗi 4 giờ từ 08:00', gioChay: [8 * 60, 12 * 60, 16 * 60, 20 * 60, 0, 4 * 60] },
  { ten: 'VM, mỗi ngày 23:00', gioChay: [23 * 60] },
];
console.log(&#96;&#92;nSự cố giả định: &#36;{gio(suCo).replace(' giờ ', ':').replace(' phút', '')} sáng (xoá nhầm). Bản sao lưu gần nhất TRƯỚC sự cố là bản nào?&#96;);
for (const l of lich) {
  const mocTruoc = l.gioChay.map((g) =&gt; (g &lt;= suCo ? suCo - g : suCo + 1440 - g));
  const mat = Math.min(...mocTruoc);
  console.log(&#96;  &#36;{l.ten.padEnd(28)} → mất tối đa tới sự cố: &#36;{gio(mat)} dữ liệu (chưa tính phần "bản chưa chạy xong")&#96;);
}
console.log('&#92;nRTO KHÔNG tính được từ tài liệu — nó là số bạn ĐO khi diễn tập. Công thức khung để bạn điền số đo của mình:');
const dungLuong = 64, tocDo = [20, 50, 100]; // GB, MB/s — ASSUMED, only to show how to calculate
for (const v of tocDo) {
  const giay = Math.round((dungLuong * 1024) / v);
  console.log(&#96;  dữ liệu &#36;{dungLuong} GB, tốc độ giả định &#36;{String(v).padStart(3)} MB/s → riêng bước chép dữ liệu ≈ &#36;{Math.floor(giay / 60)} phút &#36;{giay % 60} giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)&#96;);
}
console.log('&#92;nKết luận cho runbook: ghi RTO ĐO ĐƯỢC của lần diễn tập gần nhất, kèm ngày đo — không ghi số "mong muốn".');</code></pre>
<pre><code class="language-bash">node 03-rpo-rto.mjs</code></pre>
<div class="out">PHÉP TÍNH với giả định của bài (lịch giả định, không phải lịch của bạn) — bạn tự thay số rồi chạy lại.

Sự cố giả định: 1:40 sáng (xoá nhầm). Bản sao lưu gần nhất TRƯỚC sự cố là bản nào?
  VM, mỗi ngày 02:00           → mất tối đa tới sự cố: 23 giờ 40 phút dữ liệu (chưa tính phần "bản chưa chạy xong")
  VM, mỗi 4 giờ từ 08:00       → mất tối đa tới sự cố: 1 giờ 40 phút dữ liệu (chưa tính phần "bản chưa chạy xong")
  VM, mỗi ngày 23:00           → mất tối đa tới sự cố: 2 giờ 40 phút dữ liệu (chưa tính phần "bản chưa chạy xong")

RTO KHÔNG tính được từ tài liệu — nó là số bạn ĐO khi diễn tập. Công thức khung để bạn điền số đo của mình:
  dữ liệu 64 GB, tốc độ giả định  20 MB/s → riêng bước chép dữ liệu ≈ 54 phút 37 giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)
  dữ liệu 64 GB, tốc độ giả định  50 MB/s → riêng bước chép dữ liệu ≈ 21 phút 51 giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)
  dữ liệu 64 GB, tốc độ giả định 100 MB/s → riêng bước chép dữ liệu ≈ 10 phút 55 giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)

Kết luận cho runbook: ghi RTO ĐO ĐƯỢC của lần diễn tập gần nhất, kèm ngày đo — không ghi số "mong muốn".</div>

<h4>Step 4 — A miniature restore drill (really runs, no Azure needed)</h4>
<p>The program builds a real "LabFlow data" folder (500 booking lines, 20 uploaded files, one config file), runs four "backup jobs" — all of them report <code>SUCCESS</code> — then restores and verifies each one. It only uses the operating system's temporary folder and cleans up after itself.</p>
<pre><code class="language-javascript">// REAL run on your machine (no Azure needed): a miniature restore drill.
// "LabFlow data" is a real folder; "backup" = copy + checksum ledger; "restore" = copy back; "verify" = compare checksums + application-style checks.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const sha = (b) =&gt; createHash('sha256').update(b).digest('hex');
const goc = mkdtempSync(join(tmpdir(), 'labflow-drill-'));
const lietKe = (d) =&gt; readdirSync(d, { recursive: true }).map(String).filter((p) =&gt; statSync(join(d, p)).isFile()).sort();

// 1. Fake LabFlow data: 500 room bookings, 20 uploaded files, 1 runtime config file
function dungDuLieu(d) {
  mkdirSync(join(d, 'db'), { recursive: true }); mkdirSync(join(d, 'uploads')); mkdirSync(join(d, 'config'));
  const dong = [];
  for (let i = 1; i &lt;= 500; i++) dong.push(JSON.stringify({ id: i, room: &#96;LAB-&#36;{(i % 12) + 1}&#96;, slot: &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:00&#96; }));
  writeFileSync(join(d, 'db', 'bookings.jsonl'), dong.join('&#92;n') + '&#92;n');
  for (let i = 1; i &lt;= 20; i++) writeFileSync(join(d, 'uploads', &#96;anh-&#36;{i}.bin&#96;), createHash('sha256').update('anh' + i).digest().toString('hex').repeat(64));
  writeFileSync(join(d, 'config', 'runtime.json'), JSON.stringify({ dbMode: 'jsonl', region: 'southeastasia' }));
}
dungDuLieu(goc);

// 2. The "backup job": copy files matching a filter into the store, write a checksum ledger, ALWAYS report success unless it throws
function saoLuu(nguon, kho, { loai = () =&gt; true } = {}) {
  mkdirSync(kho, { recursive: true });
  const so = [];
  for (const p of existsSync(nguon) ? lietKe(nguon) : []) {
    if (!loai(p)) continue;
    const b = readFileSync(join(nguon, p));
    mkdirSync(dirname(join(kho, p)), { recursive: true });
    writeFileSync(join(kho, p), b);
    so.push({ p, sha: sha(b), bytes: b.length });
  }
  writeFileSync(join(kho, 'MANIFEST.json'), JSON.stringify(so));
  return so.length;
}

// 3. Restore + verify
function khoiPhuc(kho, dich) {
  const t0 = process.hrtime.bigint();
  const so = JSON.parse(readFileSync(join(kho, 'MANIFEST.json'), 'utf8'));
  for (const f of so) { mkdirSync(dirname(join(dich, f.p)), { recursive: true }); writeFileSync(join(dich, f.p), readFileSync(join(kho, f.p))); }
  return { so, ms: Number(process.hrtime.bigint() - t0) / 1e6 };
}
function kiem(dich, so) {
  const loi = [];
  if (so.length === 0) loi.push('kho sao lưu RỖNG (0 tệp)');
  for (const f of so) {
    const b = readFileSync(join(dich, f.p));
    if (sha(b) !== f.sha) loi.push(&#96;checksum lệch: &#36;{f.p}&#96;);
  }
  const dongDb = existsSync(join(dich, 'db/bookings.jsonl')) ? readFileSync(join(dich, 'db/bookings.jsonl'), 'utf8').trim().split('&#92;n').length : 0;
  if (dongDb !== 500) loi.push(&#96;kiểm kiểu ứng dụng: bookings có &#36;{dongDb} dòng, cần 500&#96;);
  const anh = existsSync(join(dich, 'uploads')) ? readdirSync(join(dich, 'uploads')).length : 0;
  if (anh !== 20) loi.push(&#96;kiểm kiểu ứng dụng: uploads có &#36;{anh} tệp, cần 20&#96;);
  if (!existsSync(join(dich, 'config/runtime.json'))) loi.push('ứng dụng không khởi động được: thiếu config/runtime.json');
  return loi;
}

// 4. Four scenarios
const kichBan = [
  { ten: 'A. sao lưu đúng', chay: (k) =&gt; saoLuu(goc, k) },
  { ten: 'B. đường dẫn nguồn sai (job vẫn báo xanh)', chay: (k) =&gt; saoLuu(join(goc, 'data-khong-ton-tai'), k) },
  { ten: 'C. kho bị hỏng một byte sau khi sao lưu', chay: (k) =&gt; { const n = saoLuu(goc, k); const f = join(k, 'uploads', 'anh-7.bin'); const b = readFileSync(f); b[0] ^= 1; writeFileSync(f, b); return n; } },
  { ten: 'D. quên sao lưu thư mục config/', chay: (k) =&gt; saoLuu(goc, k, { loai: (p) =&gt; !p.startsWith('config') }) },
];
console.log(&#96;Dữ liệu nguồn: &#36;{lietKe(goc).length} tệp (db/bookings.jsonl 500 dòng, uploads/ 20 tệp, config/runtime.json).&#96;);
const tom = [];
for (const kb of kichBan) {
  const kho = mkdtempSync(join(tmpdir(), 'kho-')), dich = mkdtempSync(join(tmpdir(), 'dich-'));
  const n = kb.chay(kho);
  console.log(&#96;&#92;n## &#36;{kb.ten}&#92;n  job sao lưu: SUCCESS (exit 0) — đã chép &#36;{n} tệp&#96;);
  const { so, ms } = khoiPhuc(kho, dich);
  const loi = kiem(dich, so);
  console.log(&#96;  diễn tập khôi phục: &#36;{loi.length ? 'FAIL' : 'PASS'} — thời gian chép ngược &#36;{ms.toFixed(1)} ms (một lần chạy, máy này)&#96;);
  for (const l of loi) console.log(&#96;    ✗ &#36;{l}&#96;);
  tom.push([kb.ten.split('.')[0], loi.length ? 'FAIL' : 'PASS']);
  rmSync(kho, { recursive: true }); rmSync(dich, { recursive: true });
}
console.log('&#92;nTóm tắt: ' + tom.map(([a, b]) =&gt; &#96;&#36;{a}=&#36;{b}&#96;).join('  ') + '  — cả bốn job sao lưu đều "xanh"; chỉ buổi diễn tập mới phân biệt được.');
rmSync(goc, { recursive: true });</code></pre>
<pre><code class="language-bash">node 04-dien-tap-khoi-phuc.mjs</code></pre>
<div class="out">Dữ liệu nguồn: 22 tệp (db/bookings.jsonl 500 dòng, uploads/ 20 tệp, config/runtime.json).

## A. sao lưu đúng
  job sao lưu: SUCCESS (exit 0) — đã chép 22 tệp
  diễn tập khôi phục: PASS — thời gian chép ngược 4.1 ms (một lần chạy, máy này)

## B. đường dẫn nguồn sai (job vẫn báo xanh)
  job sao lưu: SUCCESS (exit 0) — đã chép 0 tệp
  diễn tập khôi phục: FAIL — thời gian chép ngược 0.0 ms (một lần chạy, máy này)
    ✗ kho sao lưu RỖNG (0 tệp)
    ✗ kiểm kiểu ứng dụng: bookings có 0 dòng, cần 500
    ✗ kiểm kiểu ứng dụng: uploads có 0 tệp, cần 20
    ✗ ứng dụng không khởi động được: thiếu config/runtime.json

## C. kho bị hỏng một byte sau khi sao lưu
  job sao lưu: SUCCESS (exit 0) — đã chép 22 tệp
  diễn tập khôi phục: FAIL — thời gian chép ngược 3.3 ms (một lần chạy, máy này)
    ✗ checksum lệch: uploads/anh-7.bin

## D. quên sao lưu thư mục config/
  job sao lưu: SUCCESS (exit 0) — đã chép 21 tệp
  diễn tập khôi phục: FAIL — thời gian chép ngược 3.4 ms (một lần chạy, máy này)
    ✗ ứng dụng không khởi động được: thiếu config/runtime.json

Tóm tắt: A=PASS  B=FAIL  C=FAIL  D=FAIL  — cả bốn job sao lưu đều "xanh"; chỉ buổi diễn tập mới phân biệt được.</div>
<p>The millisecond numbers above were measured on the authoring machine, one run, tiny data — your machine will differ, and with real data the figures are very different. What to see: <strong>all four jobs are green, but only one copy truly restores</strong>. The two checks (checksum + application-style) caught all three faults; dropping either one lets something through.</p>

<h4>Step 5 — A recovery plan (simulation)</h4>
<p>The file <code>recovery-plan.json</code> is the lesson's simplified model; the minute figures are <strong>assumptions</strong>. The simulation keeps: machines gathered in groups, groups running in order, manual/script steps inserted between groups, the limit of 100 machines; it ignores: real time, errors, recovery-point choice, target network.</p>
<pre><code class="language-json">{
  "ten": "rp-labflow-vung-phu (MÔ HÌNH ĐƠN GIẢN của bài)",
  "nhom": [
    { "ten": "Nhóm 1 — CSDL", "may": [{ "ten": "vm-db", "phutKhoiDong": 12 }], "sauKhiXong": { "loai": "thu-cong", "viec": "Kiểm CSDL nhận kết nối", "phut": 5 } },
    { "ten": "Nhóm 2 — API", "may": [{ "ten": "vm-api-1", "phutKhoiDong": 8 }, { "ten": "vm-api-2", "phutKhoiDong": 9 }], "sauKhiXong": { "loai": "kich-ban", "viec": "Trỏ chuỗi kết nối API sang CSDL ở vùng phụ", "phut": 2 } },
    { "ten": "Nhóm 3 — Web", "may": [{ "ten": "vm-web", "phutKhoiDong": 7 }], "sauKhiXong": null }
  ]
}</code></pre>
<pre><code class="language-javascript">// SIMULATION of how a recovery plan runs: groups run one after another, machines inside a group run in parallel.
import { readFileSync } from 'node:fs';
const R = JSON.parse(readFileSync(new URL('./recovery-plan.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Site Recovery thật) — quy tắc theo learn.microsoft.com/azure/site-recovery/recovery-plan-overview');
console.log('Giữ: máy gom thành nhóm; nhóm xử lý theo thứ tự; việc thủ công/kịch bản chạy giữa các nhóm; tối đa 100 máy được bảo vệ trong một plan.');
console.log('Bỏ qua: thời gian thật (số phút trong tệp là GIẢ ĐỊNH của bài), lỗi mạng, chọn recovery point, mạng đích.');
const tong = R.nhom.reduce((s, g) =&gt; s + g.may.length, 0);
if (tong &gt; 100) throw new Error('quá 100 máy trong một plan');
console.log(&#96;&#92;nPlan "&#36;{R.ten}": &#36;{R.nhom.length} nhóm, &#36;{tong} máy (giới hạn 100).&#96;);
let t = 0;
for (const g of R.nhom) {
  const dai = Math.max(...g.may.map((m) =&gt; m.phutKhoiDong));
  console.log(&#96;&#92;n[t=&#36;{String(t).padStart(2)} phút] bắt đầu &#36;{g.ten}: &#36;{g.may.map((m) =&gt; &#96;&#36;{m.ten} (&#36;{m.phutKhoiDong}')&#96;).join(' ‖ ')}&#96;);
  t += dai;
  console.log(&#96;[t=&#36;{String(t).padStart(2)} phút] &#36;{g.ten} xong (máy chậm nhất quyết định: &#36;{dai} phút)&#96;);
  if (g.sauKhiXong) { t += g.sauKhiXong.phut; console.log(&#96;[t=&#36;{String(t).padStart(2)} phút] &#36;{g.sauKhiXong.loai === 'thu-cong' ? 'DỪNG chờ người làm' : 'chạy kịch bản'}: &#36;{g.sauKhiXong.viec} (&#36;{g.sauKhiXong.phut}')&#96;); }
}
console.log(&#96;&#92;nTổng thời gian giả định của plan: &#36;{t} phút. Số RTO thật chỉ có sau khi bạn chạy test failover và đo.&#96;);</code></pre>
<pre><code class="language-bash">node 06-recovery-plan.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Site Recovery thật) — quy tắc theo learn.microsoft.com/azure/site-recovery/recovery-plan-overview
Giữ: máy gom thành nhóm; nhóm xử lý theo thứ tự; việc thủ công/kịch bản chạy giữa các nhóm; tối đa 100 máy được bảo vệ trong một plan.
Bỏ qua: thời gian thật (số phút trong tệp là GIẢ ĐỊNH của bài), lỗi mạng, chọn recovery point, mạng đích.

Plan "rp-labflow-vung-phu (MÔ HÌNH ĐƠN GIẢN của bài)": 3 nhóm, 4 máy (giới hạn 100).

[t= 0 phút] bắt đầu Nhóm 1 — CSDL: vm-db (12')
[t=12 phút] Nhóm 1 — CSDL xong (máy chậm nhất quyết định: 12 phút)
[t=17 phút] DỪNG chờ người làm: Kiểm CSDL nhận kết nối (5')

[t=17 phút] bắt đầu Nhóm 2 — API: vm-api-1 (8') ‖ vm-api-2 (9')
[t=26 phút] Nhóm 2 — API xong (máy chậm nhất quyết định: 9 phút)
[t=28 phút] chạy kịch bản: Trỏ chuỗi kết nối API sang CSDL ở vùng phụ (2')

[t=28 phút] bắt đầu Nhóm 3 — Web: vm-web (7')
[t=35 phút] Nhóm 3 — Web xong (máy chậm nhất quyết định: 7 phút)

Tổng thời gian giả định của plan: 35 phút. Số RTO thật chỉ có sau khi bạn chạy test failover và đo.</div>

<h4>Step 6 — The backup inventory (simulation)</h4>
<p>The data in <code>kiem-ke.json</code> is the lesson's <strong>assumption</strong> for LabFlow (not the real state of any real system). The program flags three kinds of problems: a copy that is too old, never rehearsed or rehearsed long ago, and no alert when it fails.</p>
<pre><code class="language-json">{
  "ngayKiem": "2026-12-10",
  "nguongDienTapNgay": 90,
  "nguongBanCuNgay": 2,
  "taiSan": [
    { "ten": "PostgreSQL Flexible Server (LabFlow)", "cach": "sao lưu tự động + PITR (bài 6.3)", "banCuoi": "2026-12-10", "dienTapCuoi": "2026-11-02", "canhBaoKhiHong": true, "chu": "cuong" },
    { "ten": "VM chạy worker IoT", "cach": "Azure Backup, chính sách VM (bài này)", "banCuoi": "2026-12-10", "dienTapCuoi": null, "canhBaoKhiHong": true, "chu": "cuong" },
    { "ten": "Blob: ảnh người dùng tải lên", "cach": "soft delete blob + dự phòng vùng (bài 6.2)", "banCuoi": "2026-12-10", "dienTapCuoi": "2026-06-15", "canhBaoKhiHong": false, "chu": "cuong" },
    { "ten": "Key Vault: bí mật ứng dụng", "cach": "soft delete + purge protection (bài 6.4)", "banCuoi": "2026-12-10", "dienTapCuoi": null, "canhBaoKhiHong": false, "chu": "cuong" },
    { "ten": "Mã nguồn + hạ tầng dạng mã", "cach": "Git (Azure Repos) + Bicep/Terraform (chương 10)", "banCuoi": "2026-12-09", "dienTapCuoi": "2026-12-01", "canhBaoKhiHong": true, "chu": "cuong" }
  ]
}</code></pre>
<pre><code class="language-javascript">// SIMULATION of a backup inventory review: read kiem-ke.json, flag assets that "have a backup but have not proved they can be restored".
import { readFileSync } from 'node:fs';
const K = JSON.parse(readFileSync(new URL('./kiem-ke.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải công cụ Azure nào) — một bảng kiểm do bài đặt ra, theo ý của postmortem GitLab 31/01/2017: có sao lưu ≠ khôi phục được.');
const ngay = (s) =&gt; Date.parse(s + 'T00:00:00Z');
const tuoi = (s) =&gt; Math.round((ngay(K.ngayKiem) - ngay(s)) / 864e5);
console.log(&#96;Ngày kiểm: &#36;{K.ngayKiem}. Quy ước: diễn tập trong &#36;{K.nguongDienTapNgay} ngày; bản sao lưu không cũ quá &#36;{K.nguongBanCuNgay} ngày.&#92;n&#96;);
let chua = 0;
for (const a of K.taiSan) {
  const co = [];
  if (tuoi(a.banCuoi) &gt; K.nguongBanCuNgay) co.push(&#96;bản cuối cách &#36;{tuoi(a.banCuoi)} ngày&#96;);
  if (a.dienTapCuoi === null) co.push('CHƯA TỪNG diễn tập khôi phục');
  else if (tuoi(a.dienTapCuoi) &gt; K.nguongDienTapNgay) co.push(&#96;diễn tập cuối cách &#36;{tuoi(a.dienTapCuoi)} ngày&#96;);
  if (!a.canhBaoKhiHong) co.push('sao lưu hỏng thì không ai được báo');
  if (co.length) chua++;
  console.log(&#96;&#36;{co.length ? '⚠' : '✓'} &#36;{a.ten}&#92;n    cơ chế: &#36;{a.cach}&#36;{co.length ? '&#92;n    cờ: ' + co.join('; ') : ''}&#96;);
}
console.log(&#96;&#92;n&#36;{chua}/&#36;{K.taiSan.length} tài sản chưa đạt. Việc tiếp theo: xếp lịch diễn tập cho từng dòng ⚠ và ghi kết quả vào chính bảng này.&#96;);</code></pre>
<pre><code class="language-bash">node 05-kiem-ke.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải công cụ Azure nào) — một bảng kiểm do bài đặt ra, theo ý của postmortem GitLab 31/01/2017: có sao lưu ≠ khôi phục được.
Ngày kiểm: 2026-12-10. Quy ước: diễn tập trong 90 ngày; bản sao lưu không cũ quá 2 ngày.

✓ PostgreSQL Flexible Server (LabFlow)
    cơ chế: sao lưu tự động + PITR (bài 6.3)
⚠ VM chạy worker IoT
    cơ chế: Azure Backup, chính sách VM (bài này)
    cờ: CHƯA TỪNG diễn tập khôi phục
⚠ Blob: ảnh người dùng tải lên
    cơ chế: soft delete blob + dự phòng vùng (bài 6.2)
    cờ: diễn tập cuối cách 178 ngày; sao lưu hỏng thì không ai được báo
⚠ Key Vault: bí mật ứng dụng
    cơ chế: soft delete + purge protection (bài 6.4)
    cờ: CHƯA TỪNG diễn tập khôi phục; sao lưu hỏng thì không ai được báo
✓ Mã nguồn + hạ tầng dạng mã
    cơ chế: Git (Azure Repos) + Bicep/Terraform (chương 10)

3/5 tài sản chưa đạt. Việc tiếp theo: xếp lịch diễn tập cho từng dòng ⚠ và ghi kết quả vào chính bảng này.</div>

<h4>Step 7 — The authoring machine checked the syntax of the lab files</h4>
<p>The three lab scripts pass <code>shellcheck</code>; the Terraform file passes <code>terraform fmt -check</code> (Terraform 1.5.7 on the authoring machine — an old version). This checks <strong>syntax/format</strong>, not the azurerm schema nor a real run on Azure; the azurerm attributes in <code>backup.tf</code> follow the provider documentation and need <code>terraform validate</code> on your machine. The last line is a reverse test: a deliberately wrong indent must be caught by <code>fmt</code>.</p>
<div class="out">shellcheck lab-1-tao.sh         → exit 0
shellcheck lab-2-khoi-phuc.sh   → exit 0
shellcheck lab-3-don.sh         → exit 0
terraform fmt -check backup.tf → exit 0 (Terraform v1.5.7)
bản cố ý thụt sai → exit 3; dòng diff đầu: -  frequency = "Daily"</div>

<h3>Lab on your own Azure account: back up a VM, restore into a new group, then clean up</h3>
<p>You need: the account and budget set up in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> and <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> (budget + alert <em>first</em>), and <code>az login</code> done. Prices of the VM, storage and backup service change over time — see the official pricing pages; this lesson copies no figures. The three scripts below are <strong>type 2</strong>: the authoring machine has no Azure account so they were not run; each passed shellcheck. Run them <strong>piece by piece</strong>, not in one go. The commands <code>az backup protection backup-now</code> and <code>az backup restore restore-disks</code> only <em>start</em> a job and return immediately (the job runs in the background on Azure, anywhere from a few minutes to tens of minutes), so the scripts have a <strong>pause</strong> (<code>read -r -p</code>): in lab 1 after <code>backup-now</code>, in lab 2 after <code>restore-disks</code>. Press Enter only once <code>az backup job list</code> shows Completed — press early and lab 2 finds no recovery point, or <code>OSDISK</code> comes back empty.</p>
<p><strong>Lab 1 — create the vault and a small VM, enable protection, run the first backup.</strong> Set <code>SIZE</code> to a small VM size <strong>with at least 2 vCPUs and 1 GB of RAM</strong>, for example <code>export SIZE=Standard_B2s</code> (see lesson 4.1): the Azure Backup support matrix starts at that level, so do not pick a 1-vCPU size.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.4 — vault + small VM + protection + first backup. COSTS REAL MONEY: clean up with lab-3-don.sh. Run it piece by piece, not in one go.
# Needs: az login done, a budget set in lesson 1.4, an SSH key (~/.ssh/id_ed25519.pub, or let az generate one).
set -euo pipefail
LOC="&#36;{LOC:-southeastasia}"
RG_VM="rg-labflow-7-4-vm"
RG_VAULT="rg-labflow-7-4-vault"
VM="vm-labflow-bk"
VAULT="rsv-labflow-bk"
SIZE="&#36;{SIZE:?đặt SIZE là cỡ VM nhỏ có TỪ 2 vCPU (Azure Backup yêu cầu), ví dụ Standard_B2s, xem: az vm list-sizes --location $LOC --output table}"

# The vault lives in its OWN resource group, apart from the VM (so deleting the VM group by mistake does not take the backups along)
az group create --name "$RG_VAULT" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az group create --name "$RG_VM" --location "$LOC" --tags owner=cuong env=lab cost=hoc

az backup vault create --resource-group "$RG_VAULT" --name "$VAULT" --location "$LOC"
az backup vault backup-properties set --resource-group "$RG_VAULT" --name "$VAULT" --backup-storage-redundancy LocallyRedundant

# If the Ubuntu2204 alias errors: run az vm image list --offer Ubuntu --all --output table, then replace it with the URN you pick
az vm create --resource-group "$RG_VM" --name "$VM" --image Ubuntu2204 --size "$SIZE" &#92;
  --admin-username azureuser --generate-ssh-keys --public-ip-sku Standard

# Plant a "fingerprint" in the VM: after the restore, look for exactly this line
az vm run-command invoke --resource-group "$RG_VM" --name "$VM" --command-id RunShellScript &#92;
  --scripts "echo 'labflow-backup-drill-$(date +%Y%m%d)' | sudo tee /home/azureuser/dau-van-tay.txt"

# Look at the vault's default policy (read YOUR real values before trusting any number in this lesson)
az backup policy show --resource-group "$RG_VAULT" --vault-name "$VAULT" --name DefaultPolicy --output json

VM_ID="$(az vm show --resource-group "$RG_VM" --name "$VM" --query id --output tsv)"
az backup protection enable-for-vm --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --vm "$VM_ID" --policy-name DefaultPolicy

# The first backup runs now, without waiting for the schedule. For a VM the default retention is 30 days.
az backup protection backup-now --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --backup-management-type AzureIaasVM
az backup job list --resource-group "$RG_VAULT" --vault-name "$VAULT" --output table
# backup-now only STARTS the job: there is no recovery point until the job is Completed, so pause here before lab 2
read -r -p "Nhấn Enter khi job Backup đã Completed (chạy lại az backup job list để xem; có thể lâu): "
echo "Xong lab 1. Có thể sang lab-2-khoi-phuc.sh"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> two resource groups created, the VM running, <code>az backup policy show</code> printing the default policy with <em>your real</em> schedule and retention (compare with step 2), and <code>az backup job list</code> showing a backup job running and then turning Completed (it may take a while). <strong>If a command fails:</strong> (a) <code>--image Ubuntu2204</code> reports not found ⇒ run <code>az vm image list --offer Ubuntu --all --output table</code>, pick a current Ubuntu LTS row and use its URN instead; (b) <code>az vm run-command invoke</code> errors (VM agent not ready: wait 1–2 minutes and retry; still failing, <code>ssh azureuser@&lt;public IP&gt;</code> and run the script's <code>tee</code> command yourself). These three points (image alias, run-command, disk filter) were <strong>not tried</strong> on real Azure. <strong>Done when:</strong> in the portal, vault → Backup items → Azure Virtual Machine lists your VM with at least one recovery point.</p></div>
<p><strong>Lab 2 — the restore drill.</strong> Restore the <em>disks</em> into a new resource group, build a VM from the OS disk, then look for the "fingerprint". Write down start/end times: that is your first <em>measured</em> RTO.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.4 — restore drill: restore the disks into a NEW resource group, build a VM from them, find the fingerprint again. Time it with a clock.
set -euo pipefail
LOC="&#36;{LOC:-southeastasia}"
RG_VAULT="rg-labflow-7-4-vault"
RG_RESTORE="rg-labflow-7-4-restore"
VM="vm-labflow-bk"
VAULT="rsv-labflow-bk"
SA="&#36;{SA:?đặt SA là tên storage account tạm (chữ thường + số, 3–24 ký tự, duy nhất toàn cầu), ví dụ stlabflowbk01}"
SIZE="&#36;{SIZE:?đặt SIZE giống lab-1}"

az group create --name "$RG_RESTORE" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az storage account create --resource-group "$RG_RESTORE" --name "$SA" --location "$LOC" --sku Standard_LRS

# The newest recovery point BY TIME (--latest-rp-only only applies to workloads inside a VM and does not filter VM backups, so we sort ourselves)
RP="$(az backup recoverypoint list --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --backup-management-type AzureIaasVM &#92;
  --query "sort_by(@,&amp;properties.recoveryPointTime)[-1].name" --output tsv)"
[ -n "$RP" ] || { echo "Không có recovery point: lab 1 chưa xong job Backup?"; exit 1; }
echo "Recovery point: $RP"

date -u +"BẮT ĐẦU khôi phục: %H:%M:%S UTC"
az backup restore restore-disks --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --rp-name "$RP" &#92;
  --storage-account "$SA" --storage-account-resource-group "$RG_RESTORE" &#92;
  --restore-mode AlternateLocation --target-resource-group "$RG_RESTORE"
az backup job list --resource-group "$RG_VAULT" --vault-name "$VAULT" --output table
# restore-disks only STARTS the job and returns at once: wait for Completed, or the next step finds 0 disks
read -r -p "Nhấn Enter khi job Restore đã Completed (xem bảng job ở trên, chạy lại az backup job list nếu cần): "

az disk list --resource-group "$RG_RESTORE" --output table
OSDISK="$(az disk list --resource-group "$RG_RESTORE" --query "[?contains(name,'OsDisk')].name | [0]" --output tsv)"
[ -n "$OSDISK" ] || { echo "Lọc OsDisk ra rỗng: đọc bảng az disk list ở trên rồi tự gán OSDISK=&lt;tên đĩa hệ điều hành&gt;"; exit 1; }
az vm create --resource-group "$RG_RESTORE" --name vm-labflow-khoiphuc --attach-os-disk "$OSDISK" &#92;
  --os-type linux --size "$SIZE" --public-ip-sku Standard

az vm run-command invoke --resource-group "$RG_RESTORE" --name vm-labflow-khoiphuc --command-id RunShellScript &#92;
  --scripts "cat /home/azureuser/dau-van-tay.txt"
date -u +"KẾT THÚC: %H:%M:%S UTC"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> a Restore job turning Completed; disks in the new resource group (names usually contain OsDisk; if the filter returns empty, the script stops and says so; read the <code>az disk list</code> table and set <code>OSDISK</code> by hand); the new VM starting; and the <code>run-command</code> printing back exactly the <code>labflow-backup-drill-…</code> line you planted in lab 1. <strong>If a command fails:</strong> <code>run-command</code> not working on the new VM ⇒ <code>ssh azureuser@&lt;public IP of vm-labflow-khoiphuc&gt;</code> then <code>cat /home/azureuser/dau-van-tay.txt</code>; disk names without OsDisk ⇒ read <code>az disk list</code> and pick the OS disk yourself. The <code>RP</code> variable takes the recovery point that is <em>newest by time</em> using <code>sort_by(@,&amp;properties.recoveryPointTime)[-1]</code>, because <code>--latest-rp-only</code> applies only to workloads inside a VM and does not filter VM backups. <strong>Done when:</strong> the fingerprint line appears and you can note the time from starting the restore to reading that line.</p></div>
<p><strong>Lab 3 — clean up.</strong> Order matters: stop protection and delete the backup data first, then delete the groups.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.4 — CLEAN UP. Order matters: stop protection + delete backup data FIRST, only then delete the groups.
set -euo pipefail
RG_VAULT="rg-labflow-7-4-vault"
VM="vm-labflow-bk"
VAULT="rsv-labflow-bk"

az backup protection disable --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --backup-management-type AzureIaasVM &#92;
  --delete-backup-data true --yes

az group delete --name rg-labflow-7-4-restore --yes --no-wait
az group delete --name rg-labflow-7-4-vm --yes --no-wait

# The group holding the vault: deleted copies still sit in soft-delete state (14 days by default), so the vault may NOT be deletable yet.
az backup vault backup-properties show --resource-group "$RG_VAULT" --name "$VAULT" --output json
az group list --output table
echo "Nếu xoá vault bị từ chối vì còn mục soft delete: đặt nhắc ngày thứ 15 rồi chạy lại: az group delete --name $RG_VAULT --yes"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the stop-protection command finishing; the VM group and the restore group being deleted (with <code>--no-wait</code> it can take a few minutes before they vanish from <code>az group list</code>). For the vault's group: per Microsoft's <em>delete-vault</em> page a vault cannot be deleted while items remain in soft-delete state, and those items are permanently deleted after 14 days (the default) — so deleting the vault group may be refused today. The page also describes steps to delete earlier (disable soft delete, then delete the items); but the security page says that in public regions the portal does not let you disable soft delete — the two pages do not fully agree, so <strong>do what your portal allows</strong>, or set a reminder for day 15 and then delete the group. <strong>Done when:</strong> after the vault group is gone, <code>az group list</code> shows no group whose name starts with <code>rg-labflow-7-4</code>, and your Cost Management page shows no new cost line for the vault.</p></div>
<p>The same idea as infrastructure code (Terraform azurerm): the vault, a policy "daily at 02:00, keep 30 days + 12 weeks", and protection of one VM. This file only passed <code>fmt</code> (step 7); the provider is pinned to <code>~&gt; 4.0</code>. You will meet this style again in <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">lesson 10.2</a>.</p>
<pre><code class="language-hcl"># backup.tf — vault + VM policy + protect one VM. Needs the azurerm provider; see the version note in the lesson.
terraform {
  required_version = "&gt;= 1.5.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

variable "subscription_id" { type = string }
variable "vault_rg" { type = string }
variable "location" { type = string }
variable "vm_id" { type = string }

resource "azurerm_recovery_services_vault" "labflow" {
  name                = "rsv-labflow-lab"
  location            = var.location
  resource_group_name = var.vault_rg
  sku                 = "Standard"
  storage_mode_type   = "LocallyRedundant"
  soft_delete_enabled = true

  tags = {
    owner = "cuong"
    env   = "lab"
    cost  = "hoc"
  }
}

resource "azurerm_backup_policy_vm" "daily" {
  name                = "labflow-vm-daily"
  resource_group_name = var.vault_rg
  recovery_vault_name = azurerm_recovery_services_vault.labflow.name
  timezone            = "UTC"

  backup {
    frequency = "Daily"
    time      = "02:00"
  }

  retention_daily {
    count = 30
  }

  retention_weekly {
    count    = 12
    weekdays = ["Sunday"]
  }
}

resource "azurerm_backup_protected_vm" "worker" {
  resource_group_name = var.vault_rg
  recovery_vault_name = azurerm_recovery_services_vault.labflow.name
  source_vm_id        = var.vm_id
  backup_policy_id    = azurerm_backup_policy_vm.daily.id
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — Looking only at the word "Completed" on the backup job.</strong> A finished job means Azure copied the data <em>according to the current configuration</em>; it says nothing about whether the configuration skipped a data disk, whether the application inside the VM is consistent, or whether you know how to restore. How to avoid it: a recurring drill schedule (the inventory in step 6), an owner for each line, and the measured RTO of the latest drill written down.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if a user deletes the VM entirely?</strong> The backups sit in a vault in another group, so they are intact; you restore into a new VM. If the vault shares the group and the group is deleted, you lose both — the reason to separate groups.</li>
<li><strong>What if the customer asks to "keep 7 years"?</strong> That is a cost and legal decision, not yours. Your job: record it in the policy (the yearly rule), report a cost estimate from the pricing page, and remember each extra retention rule costs more.</li>
<li><strong>What if the main Azure region stops?</strong> Backups only live in the region (unless you enabled geo-redundant + Cross Region Restore from the start). If you prepared nothing in advance, you have nothing in another region to restore from.</li>
<li><strong>What if the very first backup has not finished when the incident happens?</strong> Then you have no backup at all — the reason to enable protection and run <em>Backup now</em> as soon as the VM is created, not wait for the scheduled time.</li>
</ul>

<h3>How does cuongthai.com do this today, and when is this mechanism worth it?</h3>
<p>cuongthai.com runs PostgreSQL in Docker Compose on one VPS together with Next.js, Express and Redis; images and videos sit on Cloudflare R2; Docker images are built on a home machine. With this kind of infrastructure, <strong>backup and restore are things you write scripts for and remember to do yourself</strong> (the method is in Deploy VPS 10.1 and 15.3 — reopen those two lessons and ask yourself: when did I last restore a copy as a test?). A real case from the operations notes: the VPS disk once filled up right during a deploy (18 Aug 2026) — a reminder that a single machine is a single point of failure. Azure Backup is worth it when: there are many VMs and many operators and nobody wants to be "the only one who knows how to restore"; when a customer demands retention and an operation log in writing; when you need to keep permission to delete backups away from people who administer the machines. <strong>When a VPS + scripts is still enough:</strong> you operate alone, losing a few hours of data is acceptable, and the budget is counted coin by coin — as long as you have a copy <em>outside the machine</em> and have restored it as a test. Worth borrowing from Azure even if you do not use it: a separate vault, grandfather-father-son retention, the inventory, and the six-step drill cycle.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>The vault lives in its own resource group (or subscription)</strong>, tagged with owner/environment/cost like any resource (lesson 1.5).</li>
<li><strong>Permissions go to groups, not individuals</strong>: the on-call group has Backup Operator (run and restore), only a small group has Backup Contributor; anyone may be Backup Reader. Interns usually get only Reader/Contributor on one resource group — enough to <em>view</em> jobs and recovery points, not necessarily to restore.</li>
<li><strong>Policy as code</strong>: the policy and VM protection live in Bicep/Terraform and change through pull requests.</li>
<li><strong>Azure Policy checks "which VMs are not backed up"</strong>: Microsoft has a built-in policy along the lines of "Azure Backup should be enabled for Virtual Machines" (look it up by name in Policy definitions to confirm the current name).</li>
<li><strong>Alerts when a backup job fails</strong> go through an action group (lesson 7.3), the same channel as the 5xx alert.</li>
<li><strong>The restore runbook carries the date of the last drill and the measured RTO</strong>, an approver agrees before restoring into production; production uses Resource Guard/MUA or an immutable vault when the customer requires it.</li>
<li><strong>Traceability</strong>: a request to change the backup policy goes through a work item linked to a commit/PR (Azure Boards, chapter 8) — outsourcing customers often ask "who changed the retention, when and why".</li>
</ul>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) How do Azure Backup and Site Recovery differ?</strong><br/>Sample: Backup keeps <em>many points in the past</em> to go back to after accidental deletion, corruption or ransomware. Site Recovery replicates VMs to another region to <em>keep running</em> when a whole region/site stops. They do not replace each other. Follow-up: "Why can't ASR rescue an accidental deletion?" — because disk writes are replicated to the target, and ASR keeps recovery points for one day by default. Common mistake: saying "ASR is a better backup".</li>
<li><strong>(Fresher → 1–2 years) The customer says "backup is already on". What do you do to believe it?</strong><br/>Sample: check the latest job, check the schedule + retention match the RPO the customer wants, then <em>restore as a test into a new place</em>, verify data and application, and record the measured time. Follow-up: "How do you verify a database inside a VM?" — run a query that counts rows against an expected number, not just see the VM boot. Common mistake: stopping at "Backup: Enabled" or a "Completed" job.</li>
<li><strong>(1–2 years) Why should the vault be in its own resource group with soft delete and immutability?</strong><br/>Sample: so deleting the application group, or a hijacked account, does not delete the backups with it; soft delete gives 14 days (default) to fish things back; immutability blocks operations that lose recovery points; Resource Guard needs a second person to approve sensitive operations. Follow-up: "Does soft delete cost money?" — per the page, the default 14 days carries no retention cost; if you configure it longer (up to 180) the days beyond 14 are billed; at the default, after day 14 the copy is deleted for good so there is nothing left to bill. Check the current pricing page. Common mistake: thinking soft delete is a second backup.</li>
<li><strong>(3+ years) Design DR for an App Service + PostgreSQL app with RPO 15 minutes and RTO 1 hour?</strong><br/>Sample: say first what cannot be used — ASR does not apply to PaaS; App Service is a single-region service so it needs a plan in a second region and traffic routing; data needs the database's own replication mechanism (check the PostgreSQL docs on replicating to another region) because restoring from a geo copy per lesson 6.3 can lose up to an hour of data; infrastructure rebuilt from code; and <em>a real drill</em> to measure RPO/RTO instead of promising. Follow-up: "Do we still need backup?" — yes, because DR does not protect against accidental deletion. Common mistake: saying only "turn on geo-redundant" and declaring the RPO met.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>chinh-sach.json</code> and <code>02-chinh-sach.mjs</code>, run them, then change <code>giu.ngay</code> from 30 to 7 and <code>soNam</code> from 3 to 1; run again and note the total number of copies kept and the oldest date.</li>
<li>Save <code>04-dien-tap-khoi-phuc.mjs</code>, run it, then add a scenario E of your own (for example: a backup that misses the <code>uploads/</code> folder) and confirm the program prints <code>FAIL</code>.</li>
<li>Save <code>kiem-ke.json</code> and <code>05-kiem-ke.mjs</code>, replace the data with 4–5 real assets of your own project/cuongthai.com (real last-drill dates), and run it.</li>
<li>(Optional, with an Azure account) Do labs 1 → 2 → 3 above and write down the restore time you measured.</li>
</ol><p><strong>Done when:</strong> step 1 prints a total different from 49 and you can explain why; step 2 prints <code>E=FAIL</code> in the summary line; step 3 prints an inventory with exactly your number of assets and at least one ⚠ flag (if there is none, you have been rehearsing regularly — write the dates down).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Recovery Services vault</span><span class="v">The store for backups of VMs, SQL in VMs, Azure Files…; in the same region as the protected resource.</span></div>
<div class="kv"><span class="k">Backup vault</span><span class="v">The vault type for Blob, PostgreSQL and newer workloads.</span></div>
<div class="kv"><span class="k">Backup policy</span><span class="v">Capture schedule + retention by day/week/month/year.</span></div>
<div class="kv"><span class="k">Recovery point</span><span class="v">A copy at one moment, to choose from when restoring.</span></div>
<div class="kv"><span class="k">RPO / RTO</span><span class="v">Two objectives: the most data you may lose, and the longest time to run again; RTO is only trustworthy once measured.</span></div>
<div class="kv"><span class="k">Soft delete</span><span class="v">A deleted copy is still kept for a while (14 days by default) so it can be fished back.</span></div>
<div class="kv"><span class="k">Immutable vault</span><span class="v">Blocks operations that could lose recovery points; has a locked, irreversible state.</span></div>
<div class="kv"><span class="k">Site Recovery / failover / failback</span><span class="v">A service that replicates VMs elsewhere; failover switches to the replica, failback switches back when the primary works again.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>HA, backup and DR are three different things; replication (DR) also replicates the accidental deletion, so it cannot replace backup.</li>
<li>A Recovery Services vault serves VMs/SQL-in-VM/Files, a Backup vault serves Blob/PostgreSQL; backup stays inside a region and redundancy can only be chosen before the first backup.</li>
<li>A policy is schedule + grandfather-father-son retention; every default number must be read from your own vault, not from an article.</li>
<li>Protect the backups themselves with stacked layers: RBAC, soft delete, immutable vault, Resource Guard; the vault in its own resource group.</li>
<li>A backup only has value once restored as a test: restore into a new place, verify like the application, record the measured RTO, then update the runbook.</li>
<li>Site Recovery replicates VMs so you can keep running elsewhere (test failover + recovery plan); for PaaS such as App Service, DR means multi-region deployment — and clean up after every lab.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-recovery-services-vault-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Recovery Services vault overview (Microsoft Learn)</span><span class="lc-sub">What a vault holds, region and redundancy; read it to confirm the "which vault type for which workload" table.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-vm-backup-faq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure VM backup — FAQ</span><span class="lc-sub">Maximum retention, RPO of Standard vs Enhanced, the defaults of Backup now.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/secure-by-default" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Secure by Default with Soft Delete for Azure Backup</span><span class="lc-sub">Default soft delete, retention period, cost; read it before cleaning up the lab.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-delete-vault" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Delete a Recovery Services vault</span><span class="lc-sub">The steps and conditions to delete a vault that still holds backup data.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/site-recovery/site-recovery-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">About Azure Site Recovery</span><span class="lc-sub">What Site Recovery protects, the failover/failback concepts.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/site-recovery/azure-to-azure-tutorial-dr-drill" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Run a disaster recovery drill for Azure VMs</span><span class="lc-sub">Test failover step by step and how to clean up after the drill.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/manage-backup" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Back up and restore an app in Azure App Service</span><span class="lc-sub">Automatic and custom backups, limits, and the advice not to rely on automatic backups as DR.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">The official service comparison; look up the backup and disaster recovery rows to confirm the table in this lesson.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Postmortem of database outage of January 31 (GitLab)</span><span class="lc-sub">The original: read each backup mechanism that did not work as assumed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Sao lưu và khôi phục thảm hoạ</span>
<h2>Sao lưu chỉ có giá trị khi bạn đã khôi phục thử: Recovery Services vault, chính sách giữ bản, diễn tập, và khi nào cần Site Recovery</h2>
<p class="lead">Bài 7.3 giúp bạn biết <em>trước khách hàng</em> khi hệ thống hỏng. Bài này trả lời câu hỏi đến sau đó: <em>hỏng rồi — bạn lấy lại được gì, và mất bao lâu?</em> Học xong bạn làm được: phân biệt <strong>sao lưu</strong> (backup), <strong>nhân bản dự phòng</strong> (disaster recovery, DR) và <strong>sẵn sàng cao</strong> (high availability, HA); dựng <strong>Recovery Services vault</strong> (kho lưu bản sao lưu) và một <strong>backup policy</strong> (chính sách sao lưu: lịch + thời gian giữ) cho máy ảo; hiểu cách bảo vệ <em>chính bản sao lưu</em> khỏi bị xoá; chạy một buổi <strong>restore drill</strong> (diễn tập khôi phục) và ghi lại con số bạn <em>đo được</em> thay vì con số bạn <em>hy vọng</em>.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-7-4-backup-dr/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-7-4-backup-dr/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">bài 6.3 — CSDL managed</a>: Flexible Server tự sao lưu và cho khôi phục về một thời điểm (PITR), và khôi phục luôn tạo server <em>mới</em>. Ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">bài 6.2</a> bạn đã thấy "dự phòng không phải sao lưu", và câu chuyện GitLab.com 31/01/2017 đã được kể ở cả 6.2 lẫn 6.3. Phía AWS bạn có <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">snapshot EBS (4.3)</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">sao lưu RDS (6.2)</a>; với một VPS tự dựng, cách làm thủ công nằm ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">Deploy VPS 10.1</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">15.3</a>. Bài này <strong>không</strong> kể lại sự cố GitLab và không dạy lại PITR của PostgreSQL; nó chỉ lấy bài học ấy ra làm <em>bảng kiểm chạy được</em>, rồi đi tiếp sang thứ Azure có mà các bài trước chưa dạy: dịch vụ <strong>Azure Backup</strong> cho máy ảo và giữ lâu hơn 35 ngày, cách <strong>khoá chính bản sao lưu</strong>, và <strong>Azure Site Recovery</strong>.</p></div>

<p>Trong khoá này: <a href="/courses/azure-devops/learn?lessonSlug=azd-4-1-vm">4.1</a> dạy máy ảo và đĩa; <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">2.2</a> dạy RBAC (bài này dùng lại để phân quyền cho kho sao lưu); <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> dạy ngân sách; <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">10.2</a> dạy Terraform với azurerm. Ngay sau bài này là <a href="/courses/azure-devops/learn?lessonSlug=azd-7-5-lab">Lab chương 7</a>.</p>

<h3>Tuần đầu thực tập: "xoá nhầm máy ảo của khách thì bao lâu có lại?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án outsourcing. Người trực ca hỏi bạn, nửa đùa nửa thật: <em>"Nếu ai đó lỡ xoá VM chạy worker lúc 01:40 sáng, mình có lại được cái gì, và mất bao lâu?"</em> Bạn mở portal, thấy dòng "Backup: Enabled" màu xanh và định nói "có sao lưu rồi". Câu hỏi đúng không phải "có sao lưu chưa" mà là bốn câu: <strong>bản gần nhất là lúc nào? giữ được bao lâu? ai xoá được nó? và đã có ai khôi phục thử chưa?</strong> Bài này dạy bạn trả lời cả bốn — bằng số đo, không bằng cảm giác.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ba thứ hay bị gộp làm một: HA, sao lưu, DR</div><div class="lz-nsub">Và hai con số RPO, RTO; bảng đối chiếu AWS Backup ↔ Azure Backup</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Recovery Services vault và chính sách sao lưu VM</div><div class="lz-nsub">Hai loại vault, vùng, mức dự phòng, ông-cha-con, nhất quán ứng dụng; chạy mô phỏng thật</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu cơ sở dữ liệu và App Service</div><div class="lz-nsub">Cái nào đã có sẵn, cái nào giữ lâu phải thêm Azure Backup</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bảo vệ chính bản sao lưu</div><div class="lz-nsub">Soft delete, vault bất biến, Resource Guard, vai trò RBAC</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Diễn tập khôi phục — trái tim của bài</div><div class="lz-nsub">Bốn cách restore VM, một diễn tập thu nhỏ chạy thật trên máy bạn, bảng kiểm kê</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Site Recovery khi nào cần, và lab trên tài khoản của bạn</div><div class="lz-nsub">Recovery plan, test failover; lab có lệnh dọn dẹp; cuongthai.com</div></div></div>
</div>

<h3>Liên tưởng: ảnh chụp tủ hồ sơ, nhà dự phòng và bếp thứ hai</h3>
<p>Công ty bạn có một văn phòng với tủ hồ sơ. <strong>Sao lưu</strong> là mỗi tối chụp ảnh cả tủ rồi gửi sang kho khác, <em>giữ nhiều tấm ảnh cũ</em>: sáng thứ Ba phát hiện ai đó xé nhầm một tập, bạn lấy ảnh tối thứ Hai. <strong>DR (nhân bản dự phòng)</strong> là thuê sẵn một văn phòng ở thành phố khác, chép hồ sơ sang đó liên tục: cháy toà nhà thì sáng mai nhân viên ngồi làm ở chỗ mới. <strong>HA (sẵn sàng cao)</strong> là có hai bếp trong cùng một nhà hàng: một bếp hỏng, bếp kia nấu tiếp ngay, khách không biết. Điều quan trọng: văn phòng dự phòng <em>cũng bị chép luôn tập hồ sơ bị xé nhầm</em> (nhân bản ghi mọi thay đổi, kể cả thay đổi sai) — vì vậy DR <strong>không thay được</strong> sao lưu.</p>

<h3>Ba thứ dễ lẫn và hai con số cần thuộc</h3>
<table>
<thead><tr><th>Cơ chế</th><th>Chống lại</th><th>Không chống được</th><th>Ví dụ ở Azure</th></tr></thead>
<tbody>
<tr><td>HA — sẵn sàng cao</td><td>Một máy/một zone hỏng, bảo trì</td><td>Xoá nhầm, dữ liệu hỏng (bản kia cũng hỏng theo)</td><td>Availability zone, zone-redundant (xem 4.2, 6.2)</td></tr>
<tr><td>Sao lưu (backup)</td><td>Xoá nhầm, dữ liệu hỏng, mã độc: quay về <em>một điểm trong quá khứ</em></td><td>Không chạy tiếp ngay: khôi phục tốn thời gian</td><td>Azure Backup, PITR của Flexible Server</td></tr>
<tr><td>DR — nhân bản dự phòng</td><td>Mất cả một vùng/site: chạy tiếp ở chỗ khác</td><td>Xoá nhầm (lỗi cũng được nhân bản); không thay sao lưu</td><td>Azure Site Recovery cho VM; triển khai nhiều vùng cho PaaS</td></tr>
</tbody>
</table>
<div class="kv-grid">
<div class="kv"><span class="k">RPO — Recovery Point Objective (mức mất dữ liệu chấp nhận được)</span><span class="v">Tối đa bao lâu dữ liệu được phép mất, tính ngược từ lúc sự cố. Sao lưu mỗi ngày 02:00 nghĩa là sự cố lúc 01:40 mất gần 24 giờ.</span></div>
<div class="kv"><span class="k">RTO — Recovery Time Objective (thời gian chấp nhận được để chạy lại)</span><span class="v">Từ lúc sự cố tới lúc dịch vụ chạy lại. Con số này chỉ biết bằng cách <strong>đo</strong> khi diễn tập.</span></div>
<div class="kv"><span class="k">Recovery point (điểm khôi phục)</span><span class="v">Một "tấm ảnh" tại một thời điểm, nằm trong vault; khi khôi phục bạn chọn một điểm.</span></div>
<div class="kv"><span class="k">Retention (thời gian giữ)</span><span class="v">Mỗi điểm khôi phục được giữ bao lâu trước khi bị xoá tự động.</span></div>
</div>

<h3>Bảng đối chiếu AWS ↔ Azure cho bài này</h3>
<table>
<thead><tr><th>Việc cần làm</th><th>AWS (bạn đã học)</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Dịch vụ sao lưu gom một chỗ</td><td>AWS Backup (backup plan, backup vault)</td><td>Azure Backup (backup policy, vault)</td><td>Cùng ý. Azure có <strong>hai loại vault</strong> tuỳ loại tài nguyên (xem mục dưới)</td></tr>
<tr><td>Ảnh chụp ổ đĩa của máy ảo</td><td>Snapshot EBS</td><td>Snapshot của managed disk; Azure Backup VM dùng snapshot rồi chép vào vault</td><td>Azure Backup quản cả lịch, giữ, và khôi phục cả VM, không chỉ từng đĩa</td></tr>
<tr><td>CSDL: quay về thời điểm</td><td>RDS automated backup + PITR</td><td>Flexible Server tự sao lưu + PITR (bài 6.3)</td><td>Giữ lâu hơn 35 ngày: thêm Azure Backup (vault loại Backup vault)</td></tr>
<tr><td>Chống xoá/sửa bản sao lưu</td><td>Vault Lock (kiểu ghi một lần)</td><td>Soft delete (mặc định), immutable vault, Resource Guard (cần người thứ hai duyệt)</td><td>Gần nhau về ý ở chỗ "bất biến"; Resource Guard không có dòng 1–1 mà tôi chắc, hãy tra tài liệu</td></tr>
<tr><td>Nhân bản VM sang vùng khác để chạy tiếp</td><td>AWS Elastic Disaster Recovery</td><td>Azure Site Recovery</td><td>Gần nhau về ý, không 1–1; Site Recovery còn nhân bản VMware/Hyper-V/máy vật lý về Azure</td></tr>
<tr><td>Khôi phục bản sao lưu ở vùng cặp</td><td>Sao chép bản sao lưu sang vùng khác</td><td>Geo-redundant + Cross Region Restore</td><td>Bật ở cấp vault (xem mục vault); điều kiện chi tiết xem trang support matrix</td></tr>
</tbody>
</table>
<p>Cột "khác ở đâu" là phần cần nhớ. Trang chính thức <em>AWS to Azure services</em> (link cuối bài) là nơi xác nhận từng dòng; với mọi điều trong bảng ở trên, quy tắc vàng vẫn là "gần nhau về ý, không 1–1".</p>

<h3>Recovery Services vault và Backup vault: hai loại kho</h3>
<p>Liên tưởng: vault là <strong>kho lạnh có sổ ghi</strong> của một ngân hàng ảnh chụp. Nhưng Azure có <em>hai</em> loại kho, vì dịch vụ sao lưu lớn lên theo hai đợt. Theo các trang tổng quan của Microsoft (đọc 10/12/2026): <strong>Recovery Services vault</strong> bảo vệ máy ảo IaaS (Linux/Windows), SQL Server trong máy ảo, SAP HANA trong máy ảo, Azure Files và các máy tại chỗ qua agent; <strong>Backup vault</strong> là loại mới hơn, bảo vệ Azure Blob, Azure Database for PostgreSQL và các workload mới. Bài này dùng Recovery Services vault cho VM; khi một khách nói "sao lưu CSDL PostgreSQL giữ 10 năm", đó là Backup vault.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Subscription (hợp đồng + hoá đơn)</span><span class="lz-v">Vault và VM có thể ở subscription khác nhau (với sao lưu VM trong Recovery Services vault, theo support matrix)</span></div>
<div class="lz-layer"><span class="lz-k">Resource group RIÊNG cho vault</span><span class="lz-v">Tách khỏi resource group của VM: xoá nhầm nhóm VM không kéo theo bản sao lưu; khoá/quyền đặt riêng</span></div>
<div class="lz-layer"><span class="lz-k">Recovery Services vault (cùng vùng với VM)</span><span class="lz-v">Chứa: policy, backup item (VM đang được bảo vệ), recovery point, job</span></div>
<div class="lz-layer"><span class="lz-k">Cấu hình ở cấp vault</span><span class="lz-v">Mức dự phòng lưu trữ, soft delete, bất biến, Cross Region Restore</span></div>
</div>
<p>Ba quy tắc theo trang <em>support matrix</em> (cập nhật 11/11/2026): (1) <strong>sao lưu nằm trong một vùng</strong> — cần một vault ở mỗi vùng có VM cần sao lưu, không sao lưu sang vùng khác bằng cách đặt vault ở xa; (2) mức dự phòng lưu trữ của vault (geo-redundant hoặc locally redundant) chỉ đổi được <strong>trước khi</strong> có bản sao lưu đầu tiên — sau đó khoá cứng (CLI cho các giá trị GeoRedundant, LocallyRedundant, ZoneRedundant); (3) di chuyển vault sang vùng khác không được hỗ trợ. Hệ quả: chọn mức dự phòng <em>khi tạo vault</em>, cùng một cuộc họp với khách về RPO/RTO — theo cách bạn đã học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">6.2</a>. Có thêm <strong>Cross Region Restore</strong>: khôi phục VM ở vùng cặp (paired region) của vùng chính, bật ở cấp vault; trang <em>about-azure-vm-restore</em> nêu cả kịch bản "không có sự cố nào" để diễn tập BCDR.</p>

<h3>Chính sách sao lưu VM: lịch, thời gian giữ, và "nhất quán" nghĩa là gì</h3>
<p>Một <strong>backup policy</strong> trả lời hai câu: <em>khi nào chụp</em> và <em>giữ bao lâu</em>. Cách chạy của một lần sao lưu VM, theo trang <em>backup-azure-vms-introduction</em>: lần đầu Azure cài một <strong>extension</strong> (phần mở rộng) vào VM đang chạy; sau đó chụp snapshot của các đĩa, rồi chuyển dữ liệu sang vault. Lần sao lưu đầu luôn là bản <em>đầy đủ</em>; các lần sau chỉ gửi phần <em>thay đổi</em> (trang FAQ nói rõ cả hai điều này).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đến giờ theo lịch</span><span class="lz-d">Hoặc bạn bấm Backup now</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chụp snapshot các đĩa</span><span class="lz-d">Extension phối hợp với hệ điều hành</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuyển phần thay đổi sang vault</span><span class="lz-d">Lần đầu: toàn bộ; sau đó: chỉ khối đã đổi</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Có recovery point mới</span><span class="lz-d">Snapshot gần nhất khôi phục nhanh (instant restore); bản cũ lấy từ vault</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Hết hạn giữ thì xoá</span><span class="lz-d">Theo luật ngày/tuần/tháng/năm của policy</span></div>
</div>
<p><strong>Nhất quán (consistency)</strong> là chuyện bản chụp có "lành lặn" từ góc nhìn của ứng dụng hay không. Theo trang giới thiệu: <em>application-consistent</em> (ứng dụng nhất quán: Windows dùng VSS writer, Linux dùng script <em>pre/post</em> do chính bạn viết) là tốt nhất; <em>file-system consistent</em> (hệ tệp nhất quán) là mức mặc định khi không có script; <em>crash-consistent</em> (như rút điện máy rồi chụp đĩa) là mức thấp nhất, và Azure Backup tự rơi về mức này khi VM đang tắt. Với PostgreSQL chạy <em>trong</em> VM, crash-consistent vẫn khôi phục được nhờ WAL, nhưng đó là lý do bạn phải diễn tập — đừng đoán.</p>
<p>Hai kiểu policy: <strong>Standard</strong> (mặc định, RPO tối thiểu một ngày theo trang FAQ) và <strong>Enhanced</strong> (sao lưu tần suất cao hơn — theo trang <em>enhanced-policy</em> tới mỗi 4 giờ — giữ snapshot tới 30 ngày, hỗ trợ thêm loại đĩa/VM mới; theo trang, không đổi ngược về Standard sau khi bật). Với thời gian giữ, Azure dùng mô hình <strong>ông-cha-con</strong>: giữ mỗi ngày trong 30 ngày, mỗi tuần trong 12 tuần, mỗi tháng trong 12 tháng, mỗi năm trong vài năm — càng cũ càng thưa. Trần cấu hình của Azure cao đến mức bạn không cần nhớ (theo FAQ: ngày 9999 ngày, tuần 5163 tuần, tháng 1188 tháng, năm 99 năm); điều cần biết là <em>mỗi luật giữ thêm là tốn thêm tiền</em>.</p>
<div class="callout warn"><p><strong>Đừng tin con số mặc định trong bài.</strong> Số mặc định của DefaultPolicy và các giá trị portal gợi ý đổi theo thời gian và theo kiểu policy. Mọi con số về lịch/thời gian giữ trong phần mô phỏng dưới đây là <strong>giả định của bài</strong>, không phải mặc định của Azure. Bạn đọc giá trị thật bằng <code>az backup policy show</code> ở bước lab.</p></div>

<h3>Cơ sở dữ liệu và App Service: cái nào đã có sẵn, cái nào phải thêm</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PostgreSQL Flexible Server</span><span class="v">Đã có sao lưu tự động + PITR (bài 6.3, mặc định giữ 7 ngày, tối đa 35). Muốn giữ lâu hơn 35 ngày: Azure Backup. Theo trang tổng quan (cập nhật 24/11/2026): giữ tới 10 năm; khôi phục của giải pháp GA là dạng tệp (<em>Restore as Files</em>); bản v2 cho phép khôi phục thẳng ra server nhưng đang <strong>preview</strong> (bản xem trước) — cần kiểm điều khoản trước khi cho khách dùng.</span></div>
<div class="kv"><span class="k">SQL Server chạy trong VM</span><span class="v">Sao lưu theo workload qua Recovery Services vault (cùng họ với sao lưu VM nhưng hiểu cơ sở dữ liệu bên trong).</span></div>
<div class="kv"><span class="k">App Service</span><span class="v">Có backup riêng. <strong>Automatic backup</strong>: theo giờ, giữ 30 ngày, tối đa 30 GB, không gồm CSDL liên kết, lưu cùng datacenter. <strong>Custom backup</strong>: bạn cấu hình, cần storage account, tối đa 10 GB. Trang chính thức viết thẳng: <em>không nên dựa vào automatic backup làm kế hoạch DR</em>; và khi restore, App Service dừng app (hoặc slot) đích — nên restore vào một deployment slot rồi swap.</span></div>
<div class="kv"><span class="k">App Service và DR</span><span class="v">Theo trang độ tin cậy: App Service là dịch vụ <strong>một vùng</strong>; vùng sập thì app sập. Muốn sống qua sự cố vùng phải triển khai plan ở nhiều vùng, cấu hình điều phối lưu lượng, và sao chép dữ liệu qua vùng. Site Recovery không nằm trong danh sách đó.</span></div>
</div>
<p>Nhớ lại <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">bài 4.3</a>: App Service là "căn hộ dịch vụ" — mã của bạn nằm trong Git/artifact, nên <em>mã</em> dựng lại được bằng pipeline. Thứ khó thay là <strong>dữ liệu</strong> (CSDL, tệp tải lên) và <strong>cấu hình bí mật</strong>. Câu hỏi thiết kế đúng là "thứ nào của tôi không dựng lại được từ Git?" — chỉ thứ đó mới cần sao lưu nghiêm túc.</p>

<h3>Bảo vệ chính bản sao lưu: kẻ xấu xoá sao lưu trước, rồi mới ra tay</h3>
<p>Tình huống giả định (không phải sự cố có thật): kẻ xấu có được quyền quản trị, và điều đầu tiên chúng làm là <em>xoá các bản sao lưu</em>, rồi mới phá dữ liệu chính — vì không còn đường lui, đòi tiền chuộc dễ hơn. Azure xếp các lớp chặn chồng lên nhau, theo trang <em>Secure by Default with Soft Delete</em> (cập nhật 08/12/2026) và các trang liên quan:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1 — RBAC theo vai trò</span><span class="lz-v">Backup Reader chỉ xem; Backup Operator không dừng-và-xoá dữ liệu sao lưu, không quản chính sách; Backup Contributor làm gần hết trừ xoá vault và cấp quyền cho người khác</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 — Soft delete (xoá mềm)</span><span class="lz-v">Theo trang: được bật theo mặc định ở các vùng public; giữ 14 ngày, cấu hình 14–180 ngày; 14 ngày mặc định không tính phí lưu giữ cho bản trong vault</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 — Immutable vault (vault bất biến)</span><span class="lz-v">Ba trạng thái: tắt; bật (chặn thao tác có thể làm mất bản sao lưu, vẫn tắt lại được); bật và khoá (không đảo ngược)</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 4 — Multi-user authorization (nhiều người cùng duyệt)</span><span class="lz-v">Dùng Resource Guard: thao tác quan trọng, như tắt soft delete, cần quyền trên Resource Guard do người quản trị bảo mật giữ</span></div>
</div>
<p>Hãy hiểu lớp 2 bằng liên tưởng <strong>thùng rác của nhà bếp</strong>: bỏ đồ vào thùng, 14 ngày sau mới đổ — nhờ vậy bạn nhặt lại được. Nhưng nhớ hai hệ quả thực tế: <em>bản đã xoá vẫn nằm đó</em> (nên xoá một vault chứa mục soft-deleted bị từ chối — trang <em>delete-vault</em> trích thông báo lỗi nói rõ các mục "sẽ bị xoá vĩnh viễn sau 14 ngày"), và <em>về tiền</em>: 14 ngày mặc định không tốn phí lưu; nếu bạn cấu hình dài hơn (tối đa 180 ngày) thì phần ngày vượt 14 bị tính phí (còn ở mặc định, sau ngày 14 bản bị xoá hẳn nên không còn gì để tính). Lệnh thật cho cấu hình này: <code>az backup vault backup-properties set --soft-delete-feature-state</code> (giá trị cho phép: AlwaysOn, Disable, Enable) và <code>--soft-delete-duration</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt vault chung resource group với VM rồi "dọn lab bằng một lệnh".</strong> Hai chuyện cùng xảy ra: (1) <code>az group delete</code> trên nhóm chứa vault còn bản sao lưu thường <em>không</em> chạy trơn, vì vault không xoá được khi còn dữ liệu sao lưu hoặc mục soft-deleted; (2) ngược lại, nếu ai đó xoá nhầm nhóm chứa cả VM lẫn vault, bạn mất cả máy lẫn bản sao lưu. Cách tránh: vault ở resource group riêng, và lúc dọn lab dừng bảo vệ + xoá dữ liệu sao lưu trước (xem lab).</p></div>

<h3>Diễn tập khôi phục: bốn cách restore VM và chọn cách nào cho buổi tập</h3>
<p>Theo trang <em>about-azure-vm-restore</em> và FAQ, bạn có năm lựa chọn khôi phục VM; mỗi cách hợp một tình huống:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Create a new VM (tạo VM mới)</span><span class="v">Khôi phục cả VM ra một VM mới, ở vị trí gốc hoặc vị trí khác. Trang nêu rõ dùng cho mất VM hoặc "restore drill cho kiểm toán/tuân thủ". <strong>Đây là cách nên dùng để diễn tập</strong>, vì không đụng vào máy đang chạy.</span></div>
<div class="kv"><span class="k">Restore disks (khôi phục đĩa)</span><span class="v">Chỉ lấy các đĩa (và mẫu cấu hình) ra storage account/resource group, rồi bạn tự dựng VM. Hợp khi cần chỉnh cấu hình trước khi dựng; lab của bài dùng cách này.</span></div>
<div class="kv"><span class="k">Replace existing (thay đĩa của VM gốc)</span><span class="v">Ghi đè đĩa hệ điều hành và đĩa dữ liệu của chính VM nguồn; theo FAQ VM phải đang tắt. Dùng khi hỏng thật và muốn quay lại; <strong>không dùng để tập</strong>.</span></div>
<div class="kv"><span class="k">Cross Region Restore (khôi phục ở vùng cặp)</span><span class="v">Dựng VM hoặc đĩa ở vùng phụ; trang nêu cả kịch bản "không có sự cố" để diễn tập BCDR.</span></div>
<div class="kv"><span class="k">File recovery (khôi phục từng tệp)</span><span class="v">Chọn recovery point, duyệt và lấy riêng vài tệp ra, không dựng cả VM. Hợp khi người dùng xoá nhầm một thư mục.</span></div>
</div>
<p>Một buổi diễn tập đúng nghĩa là <strong>chu trình sáu bước</strong>, và bước cuối hay bị quên nhất:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đặt "dấu vân tay"</span><span class="lz-d">Một tệp/dòng dữ liệu bạn nhận ra, tạo trước khi sao lưu</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bật đồng hồ</span><span class="lz-d">Ghi giờ bắt đầu</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khôi phục sang chỗ MỚI</span><span class="lz-d">Resource group/VM mới, không ghi đè bản đang chạy</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm kiểu ứng dụng</span><span class="lz-d">Khởi động được không, dữ liệu đủ không, "dấu vân tay" còn không</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi số đo</span><span class="lz-d">Thời gian thật (RTO đo được) + lỗi gặp phải</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Dọn và sửa runbook</span><span class="lz-d">Xoá tài nguyên tạm; cập nhật tài liệu theo điều vừa học</span></div>
</div>
<p>Để bạn <em>thấy</em> vì sao "job xanh" chưa đủ, phần "Chạy thử từng bước" bên dưới có một diễn tập thu nhỏ chạy thật ngay trên máy bạn: một "công việc sao lưu" luôn báo thành công, và bốn tình huống mà chỉ bước kiểm mới phân biệt được.</p>

<h3>Site Recovery: khi nào cần, và nó không làm gì</h3>
<p><strong>Azure Site Recovery</strong> (ASR) là dịch vụ <em>nhân bản liên tục</em> máy ảo sang nơi khác để chạy tiếp khi nơi chính ngừng. Theo trang tổng quan (cập nhật 29/11/2026): nó nhân bản VM Azure từ vùng này sang vùng khác, và cả VMware, Hyper-V, máy vật lý về Azure. Trang <strong>không</strong> nêu App Service, Azure SQL hay PostgreSQL trong danh sách được nhân bản — với PaaS, đường DR đi qua cơ chế riêng của từng dịch vụ (bảng trên). Hai điều cần nhớ để khỏi nhầm với sao lưu:</p>
<ul>
<li>ASR giữ các <em>recovery point</em> của VM để chọn khi failover, nhưng mặc định chỉ giữ <strong>một ngày</strong> và ghi đĩa được chuyển liên tục qua vùng đệm sang vùng đích (trang kiến trúc Azure-to-Azure). Xoá nhầm dữ liệu trong VM nguồn thì thay đổi đó cũng sang vùng đích. Đó là lý do ASR không thay được Azure Backup.</li>
<li>Recovery point của ASR: <em>crash-consistent</em> mỗi 5 phút theo mặc định (không đổi được); <em>app-consistent</em> mặc định <strong>tắt</strong> (tần suất "Zero hours") và bạn bật nếu cần.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bật replication</span><span class="lz-d">Mobility extension tự cài; dữ liệu đi qua cache storage sang vùng đích</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Test failover</span><span class="lz-d">Diễn tập: tạo VM thử ở vùng đích, nên chọn mạng KHÔNG phải production</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cleanup test failover</span><span class="lz-d">Ghi nhận xét, bấm Testing is complete để xoá VM thử</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Failover thật</span><span class="lz-d">Chọn recovery point; VM được tạo ở vùng đích</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Failback</span><span class="lz-d">Khi vùng chính chạy lại, chuyển về (xem trang tài liệu cho các bước commit và bảo vệ lại)</span></div>
</div>
<p>Khi có nhiều máy phụ thuộc nhau (CSDL phải lên trước API, API trước web), bạn gom chúng vào <strong>recovery plan</strong> (kế hoạch khôi phục): các <em>nhóm</em> chạy lần lượt, máy trong một nhóm chạy song song, giữa các nhóm có thể chèn bước thủ công hoặc kịch bản; theo trang <em>recovery-plan-overview</em>, tối đa 100 máy được bảo vệ trong một plan. Cùng trang khuyên chạy test failover trước, nếu thấy thiếu gì thì cleanup rồi chạy lại. Phần mô phỏng ở bước 5 bên dưới đọc một tệp <code>recovery-plan.json</code> và in đúng thứ tự đó.</p>
<div class="callout warn"><p><strong>Thứ ASR không cho bạn.</strong> (1) Trang tài liệu không cam kết con số RPO/RTO cho VM Azure — con số của bạn là con số bạn đo trong test failover. (2) Test failover hay failover thật đều tạo tài nguyên tính tiền; nhớ cleanup. (3) Với đa số dự án intern gặp, DR bằng Site Recovery là quyết định của kiến trúc sư; việc của bạn thường là chạy diễn tập theo runbook.</p></div>

<h3>Bài học GitLab 31/01/2017: biến một câu chuyện thành bảng kiểm</h3>
<p>Câu chuyện đã kể ở 6.2 và 6.3 (postmortem chính thức của GitLab: xoá nhầm dữ liệu trên máy CSDL chính; mất vĩnh viễn thay đổi dữ liệu trong khoảng 17:20–00:00 UTC; bản dùng được là bản một kỹ sư chụp tay khoảng sáu giờ trước; nhiều cơ chế sao lưu khác không chạy được như tưởng). Điều bài này thêm: <strong>"không chạy được như tưởng" là một danh sách có thể kiểm tra từng dòng trước khi sự cố xảy ra</strong>. Bốn tình huống trong chương trình diễn tập bên dưới là bốn kiểu thất bại tổng quát, tôi tự dựng — <em>không</em> phải mô tả từng cơ chế của GitLab (muốn biết chi tiết, đọc postmortem ở link cuối bài):</p>
<ul>
<li><strong>Job xanh nhưng kho rỗng</strong> — đường dẫn nguồn sai; job không có gì để lỗi.</li>
<li><strong>Bản sao lưu hỏng sau khi ghi</strong> — chỉ checksum hoặc một lần khôi phục thử mới thấy.</li>
<li><strong>Thiếu một mảnh ngoài dữ liệu</strong> — cấu hình, khoá, tệp env: có dữ liệu mà ứng dụng vẫn không lên.</li>
<li><strong>Không ai được báo khi job hỏng</strong> — bảng kiểm kê ở bước 6 gắn cờ thẳng điều này.</li>
</ul>
<p>Một dòng trong bảng kiểm kê bạn sẽ chạy: <em>"CHƯA TỪNG diễn tập khôi phục"</em>. Với intern, đây là một việc đóng góp được ngay tuần đầu mà không cần quyền gì cao: <strong>hỏi xin bảng kiểm kê sao lưu của dự án, và nếu chưa có, đề xuất lập một bảng</strong>.</p>

<h3>Chạy thử từng bước</h3>
<p>Tạo một thư mục trống, ví dụ <code>labflow-backup</code>, rồi lưu các tệp bên dưới đúng tên. Cần Node 22 trở lên; phần chạy thật ở máy soạn là macOS arm64, Node v26.8.1 — máy bạn sẽ khác về thời gian đo.</p>

<h4>Bước 1 — Để chính Azure CLI mô tả các lệnh (không cần đăng nhập)</h4>
<p>Chỉ dùng <code>--help</code> và <code>az version</code>, nên không chạm tài khoản nào. Máy soạn chạy Azure CLI 2.93.0; cú pháp máy bạn có thể lệch — tin <code>--help</code> trên máy bạn hơn bài này.</p>
<pre><code class="language-bash">az version
az backup vault create --help
az backup vault backup-properties set --help
az backup protection enable-for-vm --help
az backup protection backup-now --help
az backup restore restore-disks --help
az backup protection disable --help</code></pre>
<p>Dưới đây là phần cắt từ <code>--help</code> thật (một chương trình nhỏ ở máy soạn lọc các tham số; bạn chỉ cần gõ lệnh ở trên):</p>
<div class="out">az version → azure-cli 2.93.0

$ az backup vault create --help
  az backup vault create : Create a new Recovery Services vault or update an existing one.
  --immutability-state : Use this parameter to configure immutability settings for the vault. By default, immutability is "Disabled" for the vault. "Unlocked" means that
  --cross-subscription-restore-state : Use this parameter to configure cross subscription restore settings for the vault. By default, the property is "Enabled" for the vault. Allowed

$ az backup vault backup-properties set --help
  az backup vault backup-properties set : Sets backup related properties of the Recovery Services
  --backup-storage-redundancy : Set backup storage properties for a Recovery Services vault. Allowed values: GeoRedundant, LocallyRedundant, ZoneRedundant.
  --soft-delete-feature-state : Set soft-delete feature state for a Recovery Services Vault. Allowed values: AlwaysOn, Disable, Enable.
  --soft-delete-duration : Set soft-delete retention duration time in days for a Recovery Services Vault.
  --cross-region-restore-flag : Set cross-region-restore feature state for a Recovery Services Vault. Default: False. Allowed values: False, True.

$ az backup protection enable-for-vm --help
  az backup protection enable-for-vm : Start protecting a previously unprotected Azure VM as per
  --policy-name -p [Required] : Name of the backup policy.
  --vm [Required] : Name or ID of the Virtual Machine to be protected.

$ az backup protection backup-now --help
  az backup protection backup-now : Perform an on-demand backup of a backed up item.
  --retain-until : The date until which this backed up copy will be available for retrieval, in UTC (d-m-Y). In case of VM and AzureFileShare a default value of 30 days is taken. For MSSQL workload, retain-until min value is 2 days and max value is 99 years for backup-type 'CopyOnlyFull'.
  --item-name -i : Name of the backed up item.

$ az backup restore restore-disks --help
  az backup restore restore-disks : Restore disks of the backed VM from the specified recovery
  --storage-account [Required] : Name or ID of the staging storage account. The VM configuration will be restored to this storage account. See the help for --restore-to-staging-storage-account parameter for more info. The ID might be needed for
  --restore-mode : Specify the restore mode. Allowed values: AlternateLocation, OriginalLocation. Default: AlternateLocation.
  --target-resource-group -t : Use this to specify the target resource group in which the restored disks will be saved.

$ az backup protection disable --help
  az backup protection disable : Stop protecting a backed up item. Can retain the backed up data
  --delete-backup-data : Option to delete existing backed up data in the Recovery services vault. Allowed values: false, true.</div>

<h4>Bước 2 — Chính sách giữ bản ông-cha-con (mô phỏng)</h4>
<p>Tệp <code>chinh-sach.json</code> là <strong>mô hình đơn giản của bài</strong>, không phải lược đồ ARM của Azure:</p>
<pre><code class="language-json">{
  "ten": "labflow-vm-daily (MÔ HÌNH ĐƠN GIẢN CỦA BÀI, không phải lược đồ ARM)",
  "moiNgayLuc": "02:00 UTC",
  "instantRestoreNgay": 2,
  "giu": {
    "ngay": 30,
    "tuan": { "soTuan": 12, "thu": 0 },
    "thang": { "soThang": 12, "thuTuMay": 0, "tuanThuMay": 1 },
    "nam": { "soNam": 3, "thang": 1, "thuTuMay": 0, "tuanThuMay": 1 }
  }
}</code></pre>
<p>Chương trình đọc nó, giả định vault có một bản mỗi ngày từ 01/01/2023 và "hôm nay" là 10/12/2026, rồi đếm những bản nào còn giữ. Mô phỏng này giữ khái niệm giữ theo ngày/tuần/tháng/năm (theo trang FAQ về sao lưu VM); nó <strong>bỏ qua</strong> giờ chạy thật, thời gian chuyển dữ liệu, bản lỗi, và việc snapshot khôi phục nhanh hơn vault.</p>
<pre><code class="language-javascript">// MÔ PHỎNG chính sách giữ bản (retention) kiểu ông-cha-con: đọc chinh-sach.json, đếm bản còn giữ.
import { readFileSync } from 'node:fs';
const P = JSON.parse(readFileSync(new URL('./chinh-sach.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Azure Backup thật) — khái niệm theo learn.microsoft.com/azure/backup/backup-azure-vm-backup-faq (giữ theo ngày/tuần/tháng/năm)');
console.log('Bỏ qua: giờ chạy thật, thời gian chuyển dữ liệu, bản lỗi, tầng snapshot khác tầng vault về tốc độ.');
const DAY = 864e5;
const hom = Date.UTC(2026, 11, 10); // "hôm nay" giả định của bài: 10/12/2026
const dau = Date.UTC(2023, 0, 1);   // vault giả định có bản mỗi ngày từ 01/01/2023
const iso = (t) =&gt; new Date(t).toISOString().slice(0, 10);
const tuanThuMay = (t) =&gt; Math.floor((new Date(t).getUTCDate() - 1) / 7) + 1;
const luat = (t) =&gt; {
  const d = new Date(t), tuoi = Math.round((hom - t) / DAY), g = P.giu, r = [];
  if (tuoi &lt; g.ngay) r.push('ngày');
  if (d.getUTCDay() === g.tuan.thu &amp;&amp; tuoi &lt; g.tuan.soTuan * 7) r.push('tuần');
  if (d.getUTCDay() === g.thang.thuTuMay &amp;&amp; tuanThuMay(t) === g.thang.tuanThuMay &amp;&amp; tuoi &lt; g.thang.soThang * 30.4375) r.push('tháng');
  if (d.getUTCMonth() + 1 === g.nam.thang &amp;&amp; d.getUTCDay() === g.nam.thuTuMay &amp;&amp; tuanThuMay(t) === g.nam.tuanThuMay &amp;&amp; tuoi &lt; g.nam.soNam * 365.25) r.push('năm');
  return r;
};
const giu = [];
for (let t = dau; t &lt;= hom; t += DAY) { const r = luat(t); if (r.length) giu.push({ t, r }); }
const dem = (k) =&gt; giu.filter((x) =&gt; x.r.includes(k)).length;
console.log(&#96;&#92;nHôm nay &#36;{iso(hom)}; mỗi ngày một bản từ &#36;{iso(dau)} (&#36;{Math.round((hom - dau) / DAY) + 1} lần chạy).&#96;);
console.log(&#96;Còn giữ: &#36;{giu.length} bản — theo luật ngày &#36;{dem('ngày')}, tuần &#36;{dem('tuần')}, tháng &#36;{dem('tháng')}, năm &#36;{dem('năm')} (một bản có thể thuộc nhiều luật).&#96;);
console.log(&#96;Bản cũ nhất còn giữ: &#36;{iso(giu[0].t)}; mới nhất: &#36;{iso(giu.at(-1).t)}.&#96;);
console.log('&#92;nHỏi: ngày D còn khôi phục được không?');
for (const nDay of [1, 3, 29, 45, 100, 200, 400, 800, 1200]) {
  const t = hom - nDay * DAY, x = giu.find((y) =&gt; y.t === t);
  const gan = giu.filter((y) =&gt; y.t &lt;= t).at(-1);
  const instant = nDay &lt;= P.instantRestoreNgay ? 'có snapshot nhanh (instant restore)' : 'lấy từ vault';
  console.log(&#96;  &#36;{iso(t)} (cách &#36;{String(nDay).padStart(4)} ngày): &#36;{x ? &#96;CÓ — &#36;{instant}, giữ vì luật &#36;{x.r.join('+')}&#96; : &#96;KHÔNG đúng ngày này; bản gần nhất trước đó: &#36;{gan ? iso(gan.t) : '(không có)'}&#96;}&#96;);
}</code></pre>
<pre><code class="language-bash">node 02-chinh-sach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure Backup thật) — khái niệm theo learn.microsoft.com/azure/backup/backup-azure-vm-backup-faq (giữ theo ngày/tuần/tháng/năm)
Bỏ qua: giờ chạy thật, thời gian chuyển dữ liệu, bản lỗi, tầng snapshot khác tầng vault về tốc độ.

Hôm nay 2026-12-10; mỗi ngày một bản từ 2023-01-01 (1440 lần chạy).
Còn giữ: 49 bản — theo luật ngày 30, tuần 12, tháng 12, năm 3 (một bản có thể thuộc nhiều luật).
Bản cũ nhất còn giữ: 2024-01-07; mới nhất: 2026-12-10.

Hỏi: ngày D còn khôi phục được không?
  2026-12-09 (cách    1 ngày): CÓ — có snapshot nhanh (instant restore), giữ vì luật ngày
  2026-12-07 (cách    3 ngày): CÓ — lấy từ vault, giữ vì luật ngày
  2026-11-11 (cách   29 ngày): CÓ — lấy từ vault, giữ vì luật ngày
  2026-10-26 (cách   45 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2026-10-25
  2026-09-01 (cách  100 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2026-08-02
  2026-05-24 (cách  200 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2026-05-03
  2025-11-05 (cách  400 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2025-01-05
  2024-10-01 (cách  800 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: 2024-01-07
  2023-08-28 (cách 1200 ngày): KHÔNG đúng ngày này; bản gần nhất trước đó: (không có)</div>
<p>Đọc kết quả: hơn 1.400 lần chạy mà chỉ giữ 49 bản; hỏi khôi phục ngày 26/10 thì <em>không có đúng ngày đó</em>, chỉ có bản Chủ nhật 25/10. Đó là cái giá của "ông-cha-con" — và là lý do bạn phải nói với khách hàng trước, không phải sau sự cố.</p>

<h4>Bước 3 — RPO bằng phép tính, RTO bằng đồng hồ</h4>
<p>Chương trình này không mô phỏng dịch vụ nào, chỉ là phép tính với <strong>giả định của bài</strong> (sự cố lúc 01:40; dữ liệu 64 GB; ba tốc độ giả định). Bạn thay số rồi chạy lại. Điểm cần nhớ: phần "chép dữ liệu" chỉ là <em>một phần</em> của RTO.</p>
<pre><code class="language-javascript">// Phép tính (không phải mô phỏng dịch vụ): mất dữ liệu tối đa = từ bản sao lưu cuối tới lúc sự cố.
const gio = (ph) =&gt; &#96;&#36;{Math.floor(ph / 60)} giờ &#36;{String(ph % 60).padStart(2, '0')} phút&#96;;
console.log('PHÉP TÍNH với giả định của bài (lịch giả định, không phải lịch của bạn) — bạn tự thay số rồi chạy lại.');
const suCo = 1 * 60 + 40; // sự cố lúc 01:40
const lich = [
  { ten: 'VM, mỗi ngày 02:00', gioChay: [2 * 60] },
  { ten: 'VM, mỗi 4 giờ từ 08:00', gioChay: [8 * 60, 12 * 60, 16 * 60, 20 * 60, 0, 4 * 60] },
  { ten: 'VM, mỗi ngày 23:00', gioChay: [23 * 60] },
];
console.log(&#96;&#92;nSự cố giả định: &#36;{gio(suCo).replace(' giờ ', ':').replace(' phút', '')} sáng (xoá nhầm). Bản sao lưu gần nhất TRƯỚC sự cố là bản nào?&#96;);
for (const l of lich) {
  const mocTruoc = l.gioChay.map((g) =&gt; (g &lt;= suCo ? suCo - g : suCo + 1440 - g));
  const mat = Math.min(...mocTruoc);
  console.log(&#96;  &#36;{l.ten.padEnd(28)} → mất tối đa tới sự cố: &#36;{gio(mat)} dữ liệu (chưa tính phần "bản chưa chạy xong")&#96;);
}
console.log('&#92;nRTO KHÔNG tính được từ tài liệu — nó là số bạn ĐO khi diễn tập. Công thức khung để bạn điền số đo của mình:');
const dungLuong = 64, tocDo = [20, 50, 100]; // GB, MB/s — GIẢ ĐỊNH, chỉ để minh hoạ cách tính
for (const v of tocDo) {
  const giay = Math.round((dungLuong * 1024) / v);
  console.log(&#96;  dữ liệu &#36;{dungLuong} GB, tốc độ giả định &#36;{String(v).padStart(3)} MB/s → riêng bước chép dữ liệu ≈ &#36;{Math.floor(giay / 60)} phút &#36;{giay % 60} giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)&#96;);
}
console.log('&#92;nKết luận cho runbook: ghi RTO ĐO ĐƯỢC của lần diễn tập gần nhất, kèm ngày đo — không ghi số "mong muốn".');</code></pre>
<pre><code class="language-bash">node 03-rpo-rto.mjs</code></pre>
<div class="out">PHÉP TÍNH với giả định của bài (lịch giả định, không phải lịch của bạn) — bạn tự thay số rồi chạy lại.

Sự cố giả định: 1:40 sáng (xoá nhầm). Bản sao lưu gần nhất TRƯỚC sự cố là bản nào?
  VM, mỗi ngày 02:00           → mất tối đa tới sự cố: 23 giờ 40 phút dữ liệu (chưa tính phần "bản chưa chạy xong")
  VM, mỗi 4 giờ từ 08:00       → mất tối đa tới sự cố: 1 giờ 40 phút dữ liệu (chưa tính phần "bản chưa chạy xong")
  VM, mỗi ngày 23:00           → mất tối đa tới sự cố: 2 giờ 40 phút dữ liệu (chưa tính phần "bản chưa chạy xong")

RTO KHÔNG tính được từ tài liệu — nó là số bạn ĐO khi diễn tập. Công thức khung để bạn điền số đo của mình:
  dữ liệu 64 GB, tốc độ giả định  20 MB/s → riêng bước chép dữ liệu ≈ 54 phút 37 giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)
  dữ liệu 64 GB, tốc độ giả định  50 MB/s → riêng bước chép dữ liệu ≈ 21 phút 51 giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)
  dữ liệu 64 GB, tốc độ giả định 100 MB/s → riêng bước chép dữ liệu ≈ 10 phút 55 giây (chưa gồm: tạo VM, khởi động, kiểm tra, chuyển DNS)

Kết luận cho runbook: ghi RTO ĐO ĐƯỢC của lần diễn tập gần nhất, kèm ngày đo — không ghi số "mong muốn".</div>

<h4>Bước 4 — Diễn tập khôi phục thu nhỏ (chạy thật, không cần Azure)</h4>
<p>Chương trình dựng một thư mục "dữ liệu LabFlow" thật (500 dòng đặt phòng, 20 tệp tải lên, một tệp cấu hình), chạy bốn "công việc sao lưu" — tất cả đều báo <code>SUCCESS</code> — rồi khôi phục và kiểm từng cái. Nó chỉ dùng thư mục tạm của hệ điều hành và tự dọn.</p>
<pre><code class="language-javascript">// CHẠY THẬT trên máy bạn (không cần Azure): bản thu nhỏ của một buổi diễn tập khôi phục.
// "Dữ liệu LabFlow" là thư mục thật; "sao lưu" = chép + sổ checksum; "khôi phục" = chép ngược; "kiểm" = so checksum + kiểm kiểu ứng dụng.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';

const sha = (b) =&gt; createHash('sha256').update(b).digest('hex');
const goc = mkdtempSync(join(tmpdir(), 'labflow-drill-'));
const lietKe = (d) =&gt; readdirSync(d, { recursive: true }).map(String).filter((p) =&gt; statSync(join(d, p)).isFile()).sort();

// 1. Dữ liệu giả của LabFlow: 500 lượt đặt phòng, 20 tệp tải lên, 1 tệp cấu hình chạy
function dungDuLieu(d) {
  mkdirSync(join(d, 'db'), { recursive: true }); mkdirSync(join(d, 'uploads')); mkdirSync(join(d, 'config'));
  const dong = [];
  for (let i = 1; i &lt;= 500; i++) dong.push(JSON.stringify({ id: i, room: &#96;LAB-&#36;{(i % 12) + 1}&#96;, slot: &#96;2026-12-&#36;{String((i % 28) + 1).padStart(2, '0')}T08:00&#96; }));
  writeFileSync(join(d, 'db', 'bookings.jsonl'), dong.join('&#92;n') + '&#92;n');
  for (let i = 1; i &lt;= 20; i++) writeFileSync(join(d, 'uploads', &#96;anh-&#36;{i}.bin&#96;), createHash('sha256').update('anh' + i).digest().toString('hex').repeat(64));
  writeFileSync(join(d, 'config', 'runtime.json'), JSON.stringify({ dbMode: 'jsonl', region: 'southeastasia' }));
}
dungDuLieu(goc);

// 2. "Công việc sao lưu": chép các tệp khớp bộ lọc vào kho, ghi sổ checksum, LUÔN báo thành công nếu không ném lỗi
function saoLuu(nguon, kho, { loai = () =&gt; true } = {}) {
  mkdirSync(kho, { recursive: true });
  const so = [];
  for (const p of existsSync(nguon) ? lietKe(nguon) : []) {
    if (!loai(p)) continue;
    const b = readFileSync(join(nguon, p));
    mkdirSync(dirname(join(kho, p)), { recursive: true });
    writeFileSync(join(kho, p), b);
    so.push({ p, sha: sha(b), bytes: b.length });
  }
  writeFileSync(join(kho, 'MANIFEST.json'), JSON.stringify(so));
  return so.length;
}

// 3. Khôi phục + kiểm
function khoiPhuc(kho, dich) {
  const t0 = process.hrtime.bigint();
  const so = JSON.parse(readFileSync(join(kho, 'MANIFEST.json'), 'utf8'));
  for (const f of so) { mkdirSync(dirname(join(dich, f.p)), { recursive: true }); writeFileSync(join(dich, f.p), readFileSync(join(kho, f.p))); }
  return { so, ms: Number(process.hrtime.bigint() - t0) / 1e6 };
}
function kiem(dich, so) {
  const loi = [];
  if (so.length === 0) loi.push('kho sao lưu RỖNG (0 tệp)');
  for (const f of so) {
    const b = readFileSync(join(dich, f.p));
    if (sha(b) !== f.sha) loi.push(&#96;checksum lệch: &#36;{f.p}&#96;);
  }
  const dongDb = existsSync(join(dich, 'db/bookings.jsonl')) ? readFileSync(join(dich, 'db/bookings.jsonl'), 'utf8').trim().split('&#92;n').length : 0;
  if (dongDb !== 500) loi.push(&#96;kiểm kiểu ứng dụng: bookings có &#36;{dongDb} dòng, cần 500&#96;);
  const anh = existsSync(join(dich, 'uploads')) ? readdirSync(join(dich, 'uploads')).length : 0;
  if (anh !== 20) loi.push(&#96;kiểm kiểu ứng dụng: uploads có &#36;{anh} tệp, cần 20&#96;);
  if (!existsSync(join(dich, 'config/runtime.json'))) loi.push('ứng dụng không khởi động được: thiếu config/runtime.json');
  return loi;
}

// 4. Bốn tình huống
const kichBan = [
  { ten: 'A. sao lưu đúng', chay: (k) =&gt; saoLuu(goc, k) },
  { ten: 'B. đường dẫn nguồn sai (job vẫn báo xanh)', chay: (k) =&gt; saoLuu(join(goc, 'data-khong-ton-tai'), k) },
  { ten: 'C. kho bị hỏng một byte sau khi sao lưu', chay: (k) =&gt; { const n = saoLuu(goc, k); const f = join(k, 'uploads', 'anh-7.bin'); const b = readFileSync(f); b[0] ^= 1; writeFileSync(f, b); return n; } },
  { ten: 'D. quên sao lưu thư mục config/', chay: (k) =&gt; saoLuu(goc, k, { loai: (p) =&gt; !p.startsWith('config') }) },
];
console.log(&#96;Dữ liệu nguồn: &#36;{lietKe(goc).length} tệp (db/bookings.jsonl 500 dòng, uploads/ 20 tệp, config/runtime.json).&#96;);
const tom = [];
for (const kb of kichBan) {
  const kho = mkdtempSync(join(tmpdir(), 'kho-')), dich = mkdtempSync(join(tmpdir(), 'dich-'));
  const n = kb.chay(kho);
  console.log(&#96;&#92;n## &#36;{kb.ten}&#92;n  job sao lưu: SUCCESS (exit 0) — đã chép &#36;{n} tệp&#96;);
  const { so, ms } = khoiPhuc(kho, dich);
  const loi = kiem(dich, so);
  console.log(&#96;  diễn tập khôi phục: &#36;{loi.length ? 'FAIL' : 'PASS'} — thời gian chép ngược &#36;{ms.toFixed(1)} ms (một lần chạy, máy này)&#96;);
  for (const l of loi) console.log(&#96;    ✗ &#36;{l}&#96;);
  tom.push([kb.ten.split('.')[0], loi.length ? 'FAIL' : 'PASS']);
  rmSync(kho, { recursive: true }); rmSync(dich, { recursive: true });
}
console.log('&#92;nTóm tắt: ' + tom.map(([a, b]) =&gt; &#96;&#36;{a}=&#36;{b}&#96;).join('  ') + '  — cả bốn job sao lưu đều "xanh"; chỉ buổi diễn tập mới phân biệt được.');
rmSync(goc, { recursive: true });</code></pre>
<pre><code class="language-bash">node 04-dien-tap-khoi-phuc.mjs</code></pre>
<div class="out">Dữ liệu nguồn: 22 tệp (db/bookings.jsonl 500 dòng, uploads/ 20 tệp, config/runtime.json).

## A. sao lưu đúng
  job sao lưu: SUCCESS (exit 0) — đã chép 22 tệp
  diễn tập khôi phục: PASS — thời gian chép ngược 4.1 ms (một lần chạy, máy này)

## B. đường dẫn nguồn sai (job vẫn báo xanh)
  job sao lưu: SUCCESS (exit 0) — đã chép 0 tệp
  diễn tập khôi phục: FAIL — thời gian chép ngược 0.0 ms (một lần chạy, máy này)
    ✗ kho sao lưu RỖNG (0 tệp)
    ✗ kiểm kiểu ứng dụng: bookings có 0 dòng, cần 500
    ✗ kiểm kiểu ứng dụng: uploads có 0 tệp, cần 20
    ✗ ứng dụng không khởi động được: thiếu config/runtime.json

## C. kho bị hỏng một byte sau khi sao lưu
  job sao lưu: SUCCESS (exit 0) — đã chép 22 tệp
  diễn tập khôi phục: FAIL — thời gian chép ngược 3.3 ms (một lần chạy, máy này)
    ✗ checksum lệch: uploads/anh-7.bin

## D. quên sao lưu thư mục config/
  job sao lưu: SUCCESS (exit 0) — đã chép 21 tệp
  diễn tập khôi phục: FAIL — thời gian chép ngược 3.4 ms (một lần chạy, máy này)
    ✗ ứng dụng không khởi động được: thiếu config/runtime.json

Tóm tắt: A=PASS  B=FAIL  C=FAIL  D=FAIL  — cả bốn job sao lưu đều "xanh"; chỉ buổi diễn tập mới phân biệt được.</div>
<p>Số mili-giây ở trên đo trên máy soạn, một lần chạy, dữ liệu nhỏ — máy bạn sẽ khác, và với dữ liệu thật thì con số khác hẳn. Điều cần thấy: <strong>cả bốn job đều xanh, nhưng chỉ một bản khôi phục được thật</strong>. Hai lần kiểm (checksum + kiểu ứng dụng) bắt được cả ba lỗi; thiếu một trong hai là lọt.</p>

<h4>Bước 5 — Recovery plan (mô phỏng)</h4>
<p>Tệp <code>recovery-plan.json</code> là mô hình đơn giản của bài; các số phút là <strong>giả định</strong>. Mô phỏng giữ: máy gom thành nhóm, nhóm chạy theo thứ tự, việc thủ công/kịch bản chèn giữa các nhóm, giới hạn 100 máy; bỏ qua: thời gian thật, lỗi, chọn recovery point, mạng đích.</p>
<pre><code class="language-json">{
  "ten": "rp-labflow-vung-phu (MÔ HÌNH ĐƠN GIẢN của bài)",
  "nhom": [
    { "ten": "Nhóm 1 — CSDL", "may": [{ "ten": "vm-db", "phutKhoiDong": 12 }], "sauKhiXong": { "loai": "thu-cong", "viec": "Kiểm CSDL nhận kết nối", "phut": 5 } },
    { "ten": "Nhóm 2 — API", "may": [{ "ten": "vm-api-1", "phutKhoiDong": 8 }, { "ten": "vm-api-2", "phutKhoiDong": 9 }], "sauKhiXong": { "loai": "kich-ban", "viec": "Trỏ chuỗi kết nối API sang CSDL ở vùng phụ", "phut": 2 } },
    { "ten": "Nhóm 3 — Web", "may": [{ "ten": "vm-web", "phutKhoiDong": 7 }], "sauKhiXong": null }
  ]
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG thứ tự chạy của một recovery plan: nhóm chạy lần lượt, máy trong một nhóm chạy song song.
import { readFileSync } from 'node:fs';
const R = JSON.parse(readFileSync(new URL('./recovery-plan.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải Site Recovery thật) — quy tắc theo learn.microsoft.com/azure/site-recovery/recovery-plan-overview');
console.log('Giữ: máy gom thành nhóm; nhóm xử lý theo thứ tự; việc thủ công/kịch bản chạy giữa các nhóm; tối đa 100 máy được bảo vệ trong một plan.');
console.log('Bỏ qua: thời gian thật (số phút trong tệp là GIẢ ĐỊNH của bài), lỗi mạng, chọn recovery point, mạng đích.');
const tong = R.nhom.reduce((s, g) =&gt; s + g.may.length, 0);
if (tong &gt; 100) throw new Error('quá 100 máy trong một plan');
console.log(&#96;&#92;nPlan "&#36;{R.ten}": &#36;{R.nhom.length} nhóm, &#36;{tong} máy (giới hạn 100).&#96;);
let t = 0;
for (const g of R.nhom) {
  const dai = Math.max(...g.may.map((m) =&gt; m.phutKhoiDong));
  console.log(&#96;&#92;n[t=&#36;{String(t).padStart(2)} phút] bắt đầu &#36;{g.ten}: &#36;{g.may.map((m) =&gt; &#96;&#36;{m.ten} (&#36;{m.phutKhoiDong}')&#96;).join(' ‖ ')}&#96;);
  t += dai;
  console.log(&#96;[t=&#36;{String(t).padStart(2)} phút] &#36;{g.ten} xong (máy chậm nhất quyết định: &#36;{dai} phút)&#96;);
  if (g.sauKhiXong) { t += g.sauKhiXong.phut; console.log(&#96;[t=&#36;{String(t).padStart(2)} phút] &#36;{g.sauKhiXong.loai === 'thu-cong' ? 'DỪNG chờ người làm' : 'chạy kịch bản'}: &#36;{g.sauKhiXong.viec} (&#36;{g.sauKhiXong.phut}')&#96;); }
}
console.log(&#96;&#92;nTổng thời gian giả định của plan: &#36;{t} phút. Số RTO thật chỉ có sau khi bạn chạy test failover và đo.&#96;);</code></pre>
<pre><code class="language-bash">node 06-recovery-plan.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Site Recovery thật) — quy tắc theo learn.microsoft.com/azure/site-recovery/recovery-plan-overview
Giữ: máy gom thành nhóm; nhóm xử lý theo thứ tự; việc thủ công/kịch bản chạy giữa các nhóm; tối đa 100 máy được bảo vệ trong một plan.
Bỏ qua: thời gian thật (số phút trong tệp là GIẢ ĐỊNH của bài), lỗi mạng, chọn recovery point, mạng đích.

Plan "rp-labflow-vung-phu (MÔ HÌNH ĐƠN GIẢN của bài)": 3 nhóm, 4 máy (giới hạn 100).

[t= 0 phút] bắt đầu Nhóm 1 — CSDL: vm-db (12')
[t=12 phút] Nhóm 1 — CSDL xong (máy chậm nhất quyết định: 12 phút)
[t=17 phút] DỪNG chờ người làm: Kiểm CSDL nhận kết nối (5')

[t=17 phút] bắt đầu Nhóm 2 — API: vm-api-1 (8') ‖ vm-api-2 (9')
[t=26 phút] Nhóm 2 — API xong (máy chậm nhất quyết định: 9 phút)
[t=28 phút] chạy kịch bản: Trỏ chuỗi kết nối API sang CSDL ở vùng phụ (2')

[t=28 phút] bắt đầu Nhóm 3 — Web: vm-web (7')
[t=35 phút] Nhóm 3 — Web xong (máy chậm nhất quyết định: 7 phút)

Tổng thời gian giả định của plan: 35 phút. Số RTO thật chỉ có sau khi bạn chạy test failover và đo.</div>

<h4>Bước 6 — Bảng kiểm kê sao lưu (mô phỏng)</h4>
<p>Dữ liệu trong <code>kiem-ke.json</code> là <strong>giả định của bài</strong> cho LabFlow (không phải hiện trạng của hệ thống nào có thật). Chương trình gắn cờ ba loại: bản quá cũ, chưa từng diễn tập hoặc diễn tập đã lâu, và không có cảnh báo khi hỏng.</p>
<pre><code class="language-json">{
  "ngayKiem": "2026-12-10",
  "nguongDienTapNgay": 90,
  "nguongBanCuNgay": 2,
  "taiSan": [
    { "ten": "PostgreSQL Flexible Server (LabFlow)", "cach": "sao lưu tự động + PITR (bài 6.3)", "banCuoi": "2026-12-10", "dienTapCuoi": "2026-11-02", "canhBaoKhiHong": true, "chu": "cuong" },
    { "ten": "VM chạy worker IoT", "cach": "Azure Backup, chính sách VM (bài này)", "banCuoi": "2026-12-10", "dienTapCuoi": null, "canhBaoKhiHong": true, "chu": "cuong" },
    { "ten": "Blob: ảnh người dùng tải lên", "cach": "soft delete blob + dự phòng vùng (bài 6.2)", "banCuoi": "2026-12-10", "dienTapCuoi": "2026-06-15", "canhBaoKhiHong": false, "chu": "cuong" },
    { "ten": "Key Vault: bí mật ứng dụng", "cach": "soft delete + purge protection (bài 6.4)", "banCuoi": "2026-12-10", "dienTapCuoi": null, "canhBaoKhiHong": false, "chu": "cuong" },
    { "ten": "Mã nguồn + hạ tầng dạng mã", "cach": "Git (Azure Repos) + Bicep/Terraform (chương 10)", "banCuoi": "2026-12-09", "dienTapCuoi": "2026-12-01", "canhBaoKhiHong": true, "chu": "cuong" }
  ]
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG phiên kiểm kê sao lưu: đọc kiem-ke.json, gắn cờ tài sản "có sao lưu nhưng chưa chứng minh khôi phục được".
import { readFileSync } from 'node:fs';
const K = JSON.parse(readFileSync(new URL('./kiem-ke.json', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải công cụ Azure nào) — một bảng kiểm do bài đặt ra, theo ý của postmortem GitLab 31/01/2017: có sao lưu ≠ khôi phục được.');
const ngay = (s) =&gt; Date.parse(s + 'T00:00:00Z');
const tuoi = (s) =&gt; Math.round((ngay(K.ngayKiem) - ngay(s)) / 864e5);
console.log(&#96;Ngày kiểm: &#36;{K.ngayKiem}. Quy ước: diễn tập trong &#36;{K.nguongDienTapNgay} ngày; bản sao lưu không cũ quá &#36;{K.nguongBanCuNgay} ngày.&#92;n&#96;);
let chua = 0;
for (const a of K.taiSan) {
  const co = [];
  if (tuoi(a.banCuoi) &gt; K.nguongBanCuNgay) co.push(&#96;bản cuối cách &#36;{tuoi(a.banCuoi)} ngày&#96;);
  if (a.dienTapCuoi === null) co.push('CHƯA TỪNG diễn tập khôi phục');
  else if (tuoi(a.dienTapCuoi) &gt; K.nguongDienTapNgay) co.push(&#96;diễn tập cuối cách &#36;{tuoi(a.dienTapCuoi)} ngày&#96;);
  if (!a.canhBaoKhiHong) co.push('sao lưu hỏng thì không ai được báo');
  if (co.length) chua++;
  console.log(&#96;&#36;{co.length ? '⚠' : '✓'} &#36;{a.ten}&#92;n    cơ chế: &#36;{a.cach}&#36;{co.length ? '&#92;n    cờ: ' + co.join('; ') : ''}&#96;);
}
console.log(&#96;&#92;n&#36;{chua}/&#36;{K.taiSan.length} tài sản chưa đạt. Việc tiếp theo: xếp lịch diễn tập cho từng dòng ⚠ và ghi kết quả vào chính bảng này.&#96;);</code></pre>
<pre><code class="language-bash">node 05-kiem-ke.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải công cụ Azure nào) — một bảng kiểm do bài đặt ra, theo ý của postmortem GitLab 31/01/2017: có sao lưu ≠ khôi phục được.
Ngày kiểm: 2026-12-10. Quy ước: diễn tập trong 90 ngày; bản sao lưu không cũ quá 2 ngày.

✓ PostgreSQL Flexible Server (LabFlow)
    cơ chế: sao lưu tự động + PITR (bài 6.3)
⚠ VM chạy worker IoT
    cơ chế: Azure Backup, chính sách VM (bài này)
    cờ: CHƯA TỪNG diễn tập khôi phục
⚠ Blob: ảnh người dùng tải lên
    cơ chế: soft delete blob + dự phòng vùng (bài 6.2)
    cờ: diễn tập cuối cách 178 ngày; sao lưu hỏng thì không ai được báo
⚠ Key Vault: bí mật ứng dụng
    cơ chế: soft delete + purge protection (bài 6.4)
    cờ: CHƯA TỪNG diễn tập khôi phục; sao lưu hỏng thì không ai được báo
✓ Mã nguồn + hạ tầng dạng mã
    cơ chế: Git (Azure Repos) + Bicep/Terraform (chương 10)

3/5 tài sản chưa đạt. Việc tiếp theo: xếp lịch diễn tập cho từng dòng ⚠ và ghi kết quả vào chính bảng này.</div>

<h4>Bước 7 — Máy soạn đã kiểm cú pháp các tệp lab</h4>
<p>Ba script lab đi qua <code>shellcheck</code>; tệp Terraform đi qua <code>terraform fmt -check</code> (Terraform 1.5.7 ở máy soạn — bản cũ). Đây là kiểm <strong>cú pháp/định dạng</strong>, không phải kiểm lược đồ azurerm hay chạy thật trên Azure; thuộc tính azurerm trong <code>backup.tf</code> viết theo tài liệu provider, cần <code>terraform validate</code> trên máy bạn. Dòng cuối là thử ngược: cố ý thụt sai thì <code>fmt</code> phải bắt.</p>
<div class="out">shellcheck lab-1-tao.sh         → exit 0
shellcheck lab-2-khoi-phuc.sh   → exit 0
shellcheck lab-3-don.sh         → exit 0
terraform fmt -check backup.tf → exit 0 (Terraform v1.5.7)
bản cố ý thụt sai → exit 3; dòng diff đầu: -  frequency = "Daily"</div>

<h3>Lab trên tài khoản Azure của bạn: sao lưu một VM, khôi phục sang nhóm mới, rồi dọn</h3>
<p>Cần: tài khoản và ngân sách đã dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> và <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">1.4</a> (đặt ngân sách + cảnh báo <em>trước</em>), đã <code>az login</code>. Giá VM, storage và dịch vụ sao lưu đổi theo thời gian — xem trang giá chính thức, bài này không chép con số. Ba script dưới là <strong>loại 2</strong>: máy soạn không có tài khoản Azure nên chưa chạy; mỗi script đã qua shellcheck. Chạy <strong>từng đoạn</strong>, đừng chạy một mạch. Hai lệnh <code>az backup protection backup-now</code> và <code>az backup restore restore-disks</code> chỉ <em>khởi tạo</em> job rồi trả về ngay (job chạy nền trên Azure, có thể vài phút tới vài chục phút), nên script có chỗ <strong>dừng chờ</strong> (<code>read -r -p</code>): ở lab 1 sau <code>backup-now</code>, ở lab 2 sau <code>restore-disks</code>. Chờ tới khi <code>az backup job list</code> hiện Completed mới nhấn Enter — nhấn sớm thì lab 2 không có recovery point, hoặc <code>OSDISK</code> rỗng.</p>
<p><strong>Lab 1 — tạo vault, VM nhỏ, bật bảo vệ, chạy bản sao lưu đầu.</strong> Đặt <code>SIZE</code> là một cỡ VM nhỏ <strong>có từ 2 vCPU và 1 GB RAM trở lên</strong>, ví dụ <code>export SIZE=Standard_B2s</code> (xem bài 4.1): trang support matrix của Azure Backup chỉ hỗ trợ từ mức đó, nên đừng chọn cỡ 1 vCPU.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.4 — vault + VM nhỏ + bảo vệ + bản sao lưu đầu tiên. TỐN TIỀN THẬT: dọn bằng lab-3-don.sh. Chạy từng đoạn, đừng chạy một mạch.
# Cần: đã az login, đã đặt ngân sách ở bài 1.4, đã có khoá SSH (~/.ssh/id_ed25519.pub hoặc để az tự tạo).
set -euo pipefail
LOC="&#36;{LOC:-southeastasia}"
RG_VM="rg-labflow-7-4-vm"
RG_VAULT="rg-labflow-7-4-vault"
VM="vm-labflow-bk"
VAULT="rsv-labflow-bk"
SIZE="&#36;{SIZE:?đặt SIZE là cỡ VM nhỏ có TỪ 2 vCPU (Azure Backup yêu cầu), ví dụ Standard_B2s, xem: az vm list-sizes --location $LOC --output table}"

# Vault nằm trong resource group RIÊNG, tách khỏi VM (để xoá nhầm nhóm VM không kéo theo bản sao lưu)
az group create --name "$RG_VAULT" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az group create --name "$RG_VM" --location "$LOC" --tags owner=cuong env=lab cost=hoc

az backup vault create --resource-group "$RG_VAULT" --name "$VAULT" --location "$LOC"
az backup vault backup-properties set --resource-group "$RG_VAULT" --name "$VAULT" --backup-storage-redundancy LocallyRedundant

# Nếu alias Ubuntu2204 báo lỗi: az vm image list --offer Ubuntu --all --output table, rồi thay bằng URN bạn chọn
az vm create --resource-group "$RG_VM" --name "$VM" --image Ubuntu2204 --size "$SIZE" &#92;
  --admin-username azureuser --generate-ssh-keys --public-ip-sku Standard

# Đặt một "dấu vân tay" vào VM: sau khi khôi phục, tìm lại đúng dòng này
az vm run-command invoke --resource-group "$RG_VM" --name "$VM" --command-id RunShellScript &#92;
  --scripts "echo 'labflow-backup-drill-$(date +%Y%m%d)' | sudo tee /home/azureuser/dau-van-tay.txt"

# Xem chính sách mặc định của vault (đọc giá trị THẬT của bạn trước khi tin bất kỳ con số nào trong bài)
az backup policy show --resource-group "$RG_VAULT" --vault-name "$VAULT" --name DefaultPolicy --output json

VM_ID="$(az vm show --resource-group "$RG_VM" --name "$VM" --query id --output tsv)"
az backup protection enable-for-vm --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --vm "$VM_ID" --policy-name DefaultPolicy

# Bản đầu tiên chạy ngay, không đợi lịch. Mặc định giữ 30 ngày với VM.
az backup protection backup-now --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --backup-management-type AzureIaasVM
az backup job list --resource-group "$RG_VAULT" --vault-name "$VAULT" --output table
# backup-now chỉ KHỞI TẠO job: chưa có recovery point nào cho tới khi job Completed, nên dừng chờ ở đây trước khi sang lab 2
read -r -p "Nhấn Enter khi job Backup đã Completed (chạy lại az backup job list để xem; có thể lâu): "
echo "Xong lab 1. Có thể sang lab-2-khoi-phuc.sh"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> hai resource group được tạo, VM chạy, lệnh <code>az backup policy show</code> in policy mặc định với lịch và thời gian giữ <em>thật của bạn</em> (đối chiếu với bước 2), và <code>az backup job list</code> hiện một job sao lưu đang chạy rồi chuyển sang trạng thái Completed (có thể mất một lúc). <strong>Nếu lệnh lỗi:</strong> (a) <code>--image Ubuntu2204</code> báo không tìm thấy ⇒ chạy <code>az vm image list --offer Ubuntu --all --output table</code>, chọn một dòng Ubuntu LTS còn bán và thay bằng URN của dòng đó; (b) <code>az vm run-command invoke</code> lỗi (VM agent chưa sẵn sàng, đợi 1–2 phút rồi chạy lại; vẫn lỗi thì <code>ssh azureuser@&lt;IP công khai&gt;</code> và tự chạy lệnh <code>tee</code> trong script). Ba điểm này (alias ảnh, run-command, lọc đĩa) <strong>chưa được chạy thử</strong> trên Azure thật. <strong>Đạt khi:</strong> trong portal, vault → Backup items → Azure Virtual Machine có VM của bạn và ít nhất một recovery point.</p></div>
<p><strong>Lab 2 — diễn tập khôi phục.</strong> Khôi phục <em>đĩa</em> sang resource group mới, dựng VM từ đĩa hệ điều hành đó, rồi tìm lại "dấu vân tay". Ghi giờ bắt đầu/kết thúc: đó là RTO <em>đo được</em> đầu tiên của bạn.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.4 — diễn tập khôi phục: restore đĩa sang resource group MỚI, dựng VM từ đĩa đó, tìm lại dấu vân tay. Đo thời gian bằng đồng hồ.
set -euo pipefail
LOC="&#36;{LOC:-southeastasia}"
RG_VAULT="rg-labflow-7-4-vault"
RG_RESTORE="rg-labflow-7-4-restore"
VM="vm-labflow-bk"
VAULT="rsv-labflow-bk"
SA="&#36;{SA:?đặt SA là tên storage account tạm (chữ thường + số, 3–24 ký tự, duy nhất toàn cầu), ví dụ stlabflowbk01}"
SIZE="&#36;{SIZE:?đặt SIZE giống lab-1}"

az group create --name "$RG_RESTORE" --location "$LOC" --tags owner=cuong env=lab cost=hoc
az storage account create --resource-group "$RG_RESTORE" --name "$SA" --location "$LOC" --sku Standard_LRS

# Bản khôi phục mới nhất theo THỜI GIAN (--latest-rp-only chỉ dành cho workload trong VM, không lọc được VM nên tự sắp xếp)
RP="$(az backup recoverypoint list --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --backup-management-type AzureIaasVM &#92;
  --query "sort_by(@,&amp;properties.recoveryPointTime)[-1].name" --output tsv)"
[ -n "$RP" ] || { echo "Không có recovery point: lab 1 chưa xong job Backup?"; exit 1; }
echo "Recovery point: $RP"

date -u +"BẮT ĐẦU khôi phục: %H:%M:%S UTC"
az backup restore restore-disks --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --rp-name "$RP" &#92;
  --storage-account "$SA" --storage-account-resource-group "$RG_RESTORE" &#92;
  --restore-mode AlternateLocation --target-resource-group "$RG_RESTORE"
az backup job list --resource-group "$RG_VAULT" --vault-name "$VAULT" --output table
# restore-disks chỉ KHỞI TẠO job rồi trả về ngay: phải đợi Completed, nếu không bước sau thấy 0 đĩa
read -r -p "Nhấn Enter khi job Restore đã Completed (xem bảng job ở trên, chạy lại az backup job list nếu cần): "

az disk list --resource-group "$RG_RESTORE" --output table
OSDISK="$(az disk list --resource-group "$RG_RESTORE" --query "[?contains(name,'OsDisk')].name | [0]" --output tsv)"
[ -n "$OSDISK" ] || { echo "Lọc OsDisk ra rỗng: đọc bảng az disk list ở trên rồi tự gán OSDISK=&lt;tên đĩa hệ điều hành&gt;"; exit 1; }
az vm create --resource-group "$RG_RESTORE" --name vm-labflow-khoiphuc --attach-os-disk "$OSDISK" &#92;
  --os-type linux --size "$SIZE" --public-ip-sku Standard

az vm run-command invoke --resource-group "$RG_RESTORE" --name vm-labflow-khoiphuc --command-id RunShellScript &#92;
  --scripts "cat /home/azureuser/dau-van-tay.txt"
date -u +"KẾT THÚC: %H:%M:%S UTC"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> một job Restore chuyển sang Completed; trong resource group mới có các đĩa (tên thường chứa OsDisk; nếu lọc ra rỗng, script dừng và báo; đọc bảng <code>az disk list</code> rồi gán <code>OSDISK</code> bằng tay); VM mới khởi động; và lệnh <code>run-command</code> in lại đúng dòng <code>labflow-backup-drill-…</code> bạn đã đặt ở lab 1. <strong>Nếu lệnh lỗi:</strong> <code>run-command</code> không chạy được trên VM mới ⇒ <code>ssh azureuser@&lt;IP công khai của vm-labflow-khoiphuc&gt;</code> rồi <code>cat /home/azureuser/dau-van-tay.txt</code>; tên đĩa không chứa OsDisk ⇒ đọc <code>az disk list</code> và tự chọn đĩa hệ điều hành. Biến <code>RP</code> lấy recovery point <em>mới nhất theo thời gian</em> bằng <code>sort_by(@,&amp;properties.recoveryPointTime)[-1]</code>, vì <code>--latest-rp-only</code> chỉ áp dụng cho workload trong VM chứ không lọc được bản sao lưu VM. <strong>Đạt khi:</strong> dòng dấu vân tay xuất hiện và bạn ghi được thời gian từ lúc bắt đầu khôi phục tới lúc đọc được dòng đó.</p></div>
<p><strong>Lab 3 — dọn.</strong> Thứ tự quan trọng: dừng bảo vệ và xoá dữ liệu sao lưu trước, rồi mới xoá nhóm.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7.4 — DỌN. Thứ tự quan trọng: dừng bảo vệ + xoá dữ liệu sao lưu TRƯỚC, rồi mới xoá nhóm.
set -euo pipefail
RG_VAULT="rg-labflow-7-4-vault"
VM="vm-labflow-bk"
VAULT="rsv-labflow-bk"

az backup protection disable --resource-group "$RG_VAULT" --vault-name "$VAULT" &#92;
  --container-name "$VM" --item-name "$VM" --backup-management-type AzureIaasVM &#92;
  --delete-backup-data true --yes

az group delete --name rg-labflow-7-4-restore --yes --no-wait
az group delete --name rg-labflow-7-4-vm --yes --no-wait

# Nhóm chứa vault: bản đã xoá còn nằm ở trạng thái soft delete (mặc định 14 ngày) nên vault có thể CHƯA xoá được ngay.
az backup vault backup-properties show --resource-group "$RG_VAULT" --name "$VAULT" --output json
az group list --output table
echo "Nếu xoá vault bị từ chối vì còn mục soft delete: đặt nhắc ngày thứ 15 rồi chạy lại: az group delete --name $RG_VAULT --yes"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh dừng bảo vệ chạy xong; hai nhóm VM và restore bị xoá (<code>--no-wait</code> nên có thể vài phút mới biến mất khỏi <code>az group list</code>). Với nhóm chứa vault: theo trang <em>delete-vault</em> của Microsoft, vault không xoá được khi còn mục ở trạng thái soft delete, và các mục đó tự bị xoá vĩnh viễn sau 14 ngày (mặc định) — nên lệnh xoá nhóm vault có thể bị từ chối hôm nay. Trang cũng mô tả các bước xoá sớm (tắt soft delete rồi xoá mục); nhưng trang bảo mật nói ở vùng public portal không cho tắt soft delete — hai trang không khớp hẳn, nên <strong>hãy làm theo điều portal của bạn cho phép</strong>, hoặc đặt nhắc ngày thứ 15 rồi xoá nhóm. <strong>Đạt khi:</strong> sau khi xoá xong cả nhóm vault, <code>az group list</code> không còn nhóm nào có tên bắt đầu <code>rg-labflow-7-4</code>, và trang Cost Management của bạn không còn dòng chi phí mới cho vault.</p></div>
<p>Cùng ý ấy ở dạng mã hạ tầng (Terraform azurerm): vault, một policy "mỗi ngày 02:00, giữ 30 ngày + 12 tuần", và bảo vệ một VM. Tệp này chỉ qua <code>fmt</code> (bước 7); provider ghim <code>~&gt; 4.0</code>. Bạn sẽ gặp lại cách viết này ở <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">bài 10.2</a>.</p>
<pre><code class="language-hcl"># backup.tf — vault + chính sách VM + bảo vệ một VM. Cần provider azurerm; xem ghi chú phiên bản trong bài.
terraform {
  required_version = "&gt;= 1.5.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

variable "subscription_id" { type = string }
variable "vault_rg" { type = string }
variable "location" { type = string }
variable "vm_id" { type = string }

resource "azurerm_recovery_services_vault" "labflow" {
  name                = "rsv-labflow-lab"
  location            = var.location
  resource_group_name = var.vault_rg
  sku                 = "Standard"
  storage_mode_type   = "LocallyRedundant"
  soft_delete_enabled = true

  tags = {
    owner = "cuong"
    env   = "lab"
    cost  = "hoc"
  }
}

resource "azurerm_backup_policy_vm" "daily" {
  name                = "labflow-vm-daily"
  resource_group_name = var.vault_rg
  recovery_vault_name = azurerm_recovery_services_vault.labflow.name
  timezone            = "UTC"

  backup {
    frequency = "Daily"
    time      = "02:00"
  }

  retention_daily {
    count = 30
  }

  retention_weekly {
    count    = 12
    weekdays = ["Sunday"]
  }
}

resource "azurerm_backup_protected_vm" "worker" {
  resource_group_name = var.vault_rg
  recovery_vault_name = azurerm_recovery_services_vault.labflow.name
  source_vm_id        = var.vm_id
  backup_policy_id    = azurerm_backup_policy_vm.daily.id
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ nhìn chữ "Completed" của job sao lưu.</strong> Job báo xong nghĩa là Azure đã chép dữ liệu <em>theo cấu hình hiện tại</em>; nó không nói gì về chuyện cấu hình có bỏ sót một đĩa dữ liệu, ứng dụng bên trong VM có nhất quán không, hay bạn có biết cách khôi phục không. Cách tránh: lịch diễn tập định kỳ (bảng kiểm kê ở bước 6), có người chịu trách nhiệm từng dòng, và ghi RTO đo được lần gần nhất.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu người dùng xoá nhầm VM (xoá cả VM)?</strong> Bản sao lưu nằm trong vault ở nhóm khác nên còn nguyên; bạn khôi phục sang VM mới. Nếu vault nằm chung nhóm và nhóm bị xoá, mất cả hai — đó là lý do tách nhóm.</li>
<li><strong>Nếu khách hỏi "giữ 7 năm"?</strong> Đó là quyết định về chi phí và pháp lý, không phải của bạn. Việc của bạn: ghi vào policy (luật năm), báo ước tính chi phí từ trang giá, và nhớ rằng mỗi luật giữ thêm tốn thêm tiền.</li>
<li><strong>Nếu vùng Azure chính ngừng?</strong> Bản sao lưu chỉ sống trong vùng (trừ khi bật geo-redundant + Cross Region Restore từ đầu). Không chuẩn bị gì trước thì bạn không có gì ở vùng khác để khôi phục.</li>
<li><strong>Nếu bản sao lưu đầu tiên chưa xong mà sự cố xảy ra?</strong> Lúc đó bạn chưa có bản sao lưu nào — lý do bật bảo vệ và chạy <em>Backup now</em> ngay khi tạo VM, không đợi tới giờ theo lịch.</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng cơ chế này?</h3>
<p>cuongthai.com chạy PostgreSQL trong Docker Compose trên một VPS cùng Next.js, Express và Redis; ảnh/video nằm ở Cloudflare R2; ảnh Docker build ở máy nhà. Với kiểu hạ tầng này, <strong>sao lưu và khôi phục là việc bạn tự viết script và tự nhớ làm</strong> (cách làm ở Deploy VPS 10.1 và 15.3 — hãy mở lại hai bài đó và tự hỏi: lần cuối tôi khôi phục thử là khi nào?). Tình huống thật trong ghi chép vận hành: đĩa VPS từng đầy đúng lúc deploy (18/08/2026) — nhắc rằng máy duy nhất là điểm lỗi duy nhất. Azure Backup đáng dùng khi: có nhiều VM và nhiều người vận hành mà không ai muốn là "người duy nhất biết khôi phục"; khi khách hàng yêu cầu thời gian giữ và nhật ký thao tác bằng văn bản; khi bạn cần khoá quyền xoá bản sao lưu khỏi những người có quyền quản trị máy. <strong>Khi nào VPS + script vẫn đủ:</strong> một mình vận hành, dữ liệu mất vài giờ vẫn chấp nhận được, ngân sách đếm từng đồng — miễn là bạn có bản sao <em>ở ngoài máy</em> và đã khôi phục thử. Đáng học từ Azure ngay cả khi không dùng: vault riêng, giữ theo ông-cha-con, bảng kiểm kê, và chu trình diễn tập sáu bước.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Vault ở resource group (hoặc subscription) riêng</strong>, gắn tag chủ sở hữu/môi trường/chi phí như mọi tài nguyên (bài 1.5).</li>
<li><strong>Quyền gán cho nhóm, không cho từng người</strong>: nhóm trực ca có Backup Operator (chạy và khôi phục), chỉ một nhóm nhỏ có Backup Contributor; ai cũng có thể Backup Reader. Intern thường chỉ được Reader/Contributor ở một resource group — đủ để <em>xem</em> job và recovery point, chưa chắc được khôi phục.</li>
<li><strong>Chính sách như mã</strong>: policy và bảo vệ VM nằm trong Bicep/Terraform, đổi bằng pull request.</li>
<li><strong>Azure Policy kiểm "VM nào chưa được sao lưu"</strong>: Microsoft có chính sách dựng sẵn kiểu "Azure Backup should be enabled for Virtual Machines" (tìm theo tên trong Policy definitions để xác nhận tên hiện hành).</li>
<li><strong>Cảnh báo khi job sao lưu hỏng</strong> đi qua action group (bài 7.3), cùng kênh với cảnh báo 5xx.</li>
<li><strong>Runbook khôi phục có ngày diễn tập cuối và RTO đo được</strong>, người duyệt đồng ý trước khi khôi phục vào production; production có Resource Guard/MUA hoặc immutable vault theo yêu cầu khách.</li>
<li><strong>Truy vết</strong>: yêu cầu thay đổi chính sách sao lưu đi qua work item gắn với commit/PR (Azure Boards, chương 8) — khách hàng outsourcing hay hỏi "ai đổi thời gian giữ, khi nào, vì sao".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) Azure Backup và Site Recovery khác nhau thế nào?</strong><br/>Mẫu: Backup giữ <em>nhiều điểm trong quá khứ</em> để quay về khi xoá nhầm, hỏng, mã độc. Site Recovery nhân bản VM sang vùng khác để <em>chạy tiếp</em> khi cả vùng/site ngừng. Không thay nhau. Đào sâu: "Vì sao ASR không cứu được lỗi xoá nhầm?" — vì ghi đĩa được nhân bản sang đích, mà ASR mặc định chỉ giữ recovery point một ngày. Lỗi hay gặp: nói "ASR là sao lưu xịn hơn".</li>
<li><strong>(Fresher → 1–2 năm) Khách nói "đã bật sao lưu rồi". Bạn làm gì để tin?</strong><br/>Mẫu: kiểm job gần nhất, kiểm lịch + thời gian giữ có khớp RPO khách muốn, rồi <em>khôi phục thử sang chỗ mới</em>, kiểm dữ liệu và ứng dụng, ghi thời gian đo được. Đào sâu: "Kiểm kiểu gì cho CSDL trong VM?" — chạy truy vấn đếm dòng/so với số kỳ vọng, không chỉ xem VM bật lên. Lỗi hay gặp: dừng ở dòng "Backup: Enabled" hoặc job "Completed".</li>
<li><strong>(1–2 năm) Vì sao vault nên ở resource group riêng và bật soft delete, immutable?</strong><br/>Mẫu: để xoá nhầm nhóm ứng dụng hay một tài khoản bị chiếm quyền không xoá luôn bản sao lưu; soft delete cho 14 ngày (mặc định) nhặt lại; immutable chặn thao tác làm mất recovery point; Resource Guard cần người thứ hai duyệt thao tác nhạy cảm. Đào sâu: "Soft delete có tính tiền không?" — theo trang, 14 ngày mặc định không tốn phí lưu; nếu cấu hình dài hơn (tối đa 180) thì phần ngày vượt 14 bị tính phí; ở mặc định sau ngày 14 bản bị xoá hẳn nên không còn gì để tính. Hỏi lại trang giá hiện hành. Lỗi hay gặp: tưởng soft delete là bản sao lưu thứ hai.</li>
<li><strong>(3+ năm) Thiết kế DR cho app trên App Service + PostgreSQL với RPO 15 phút, RTO 1 giờ?</strong><br/>Mẫu: nói rõ cái gì không dùng được — ASR không áp cho PaaS; App Service là dịch vụ một vùng nên cần plan ở vùng thứ hai và điều phối lưu lượng; dữ liệu cần cơ chế sao chép riêng của CSDL (kiểm tài liệu PostgreSQL về sao chép sang vùng khác) vì khôi phục từ bản sao geo theo bài 6.3 có thể mất tới một giờ dữ liệu; hạ tầng dựng lại bằng mã; và <em>diễn tập thật</em> để đo RPO/RTO chứ không hứa. Đào sâu: "Backup còn cần không?" — còn, vì DR không chống xoá nhầm. Lỗi hay gặp: chỉ nói "bật geo-redundant" rồi tuyên bố đạt RPO.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>chinh-sach.json</code> và <code>02-chinh-sach.mjs</code>, chạy, rồi đổi <code>giu.ngay</code> từ 30 sang 7 và <code>soNam</code> từ 3 sang 1; chạy lại và ghi tổng số bản còn giữ cùng ngày cũ nhất.</li>
<li>Lưu <code>04-dien-tap-khoi-phuc.mjs</code>, chạy, rồi thêm một tình huống E của riêng bạn (ví dụ: sao lưu thiếu thư mục <code>uploads/</code>) và xác nhận chương trình in <code>FAIL</code>.</li>
<li>Lưu <code>kiem-ke.json</code> và <code>05-kiem-ke.mjs</code>, thay bằng 4–5 tài sản có thật của dự án/cuongthai.com của bạn (ngày diễn tập cuối thật), rồi chạy.</li>
<li>(Tuỳ chọn, có tài khoản Azure) Làm lab 1 → 2 → 3 ở trên và ghi lại thời gian khôi phục bạn đo được.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in tổng số bản khác 49 và bạn giải thích được vì sao; bước 2 in <code>E=FAIL</code> trong dòng Tóm tắt; bước 3 in bảng kiểm kê với đúng số tài sản của bạn và ít nhất một cờ ⚠ (nếu không có, bạn đã diễn tập đều đặn — hãy ghi rõ ngày).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Recovery Services vault (kho phục hồi)</span><span class="v">Kho chứa bản sao lưu của VM, SQL trong VM, Azure Files…; cùng vùng với tài nguyên được bảo vệ.</span></div>
<div class="kv"><span class="k">Backup vault (kho sao lưu loại mới)</span><span class="v">Loại vault cho Blob, PostgreSQL và các workload mới hơn.</span></div>
<div class="kv"><span class="k">Backup policy (chính sách sao lưu)</span><span class="v">Lịch chụp + thời gian giữ theo ngày/tuần/tháng/năm.</span></div>
<div class="kv"><span class="k">Recovery point (điểm khôi phục)</span><span class="v">Một bản chụp tại một thời điểm, để chọn khi khôi phục.</span></div>
<div class="kv"><span class="k">RPO / RTO (mức mất dữ liệu / thời gian chạy lại)</span><span class="v">Hai mục tiêu: mất tối đa bao nhiêu dữ liệu, và mất tối đa bao lâu để chạy lại; RTO chỉ tin được khi đã đo.</span></div>
<div class="kv"><span class="k">Soft delete (xoá mềm)</span><span class="v">Bản đã xoá còn giữ một thời gian (mặc định 14 ngày) để nhặt lại.</span></div>
<div class="kv"><span class="k">Immutable vault (vault bất biến)</span><span class="v">Chặn thao tác có thể làm mất recovery point; có trạng thái khoá không đảo ngược.</span></div>
<div class="kv"><span class="k">Site Recovery / failover / failback (nhân bản dự phòng / chuyển sang / chuyển về)</span><span class="v">Dịch vụ nhân bản VM sang nơi khác; failover là chuyển sang bản nhân bản, failback là chuyển về khi nơi chính chạy lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>HA, sao lưu và DR là ba thứ khác nhau; nhân bản (DR) cũng nhân bản luôn lỗi xoá nhầm, nên không thay được sao lưu.</li>
<li>Recovery Services vault cho VM/SQL-trong-VM/Files, Backup vault cho Blob/PostgreSQL; sao lưu nằm trong một vùng và mức dự phòng chỉ chọn được trước bản sao lưu đầu tiên.</li>
<li>Policy là lịch + thời gian giữ ông-cha-con; mọi con số mặc định phải đọc từ vault của bạn, không từ bài viết.</li>
<li>Bảo vệ chính bản sao lưu bằng lớp chồng: RBAC, soft delete, vault bất biến, Resource Guard; vault ở resource group riêng.</li>
<li>Một bản sao lưu chỉ có giá trị khi đã khôi phục thử: restore sang chỗ mới, kiểm kiểu ứng dụng, ghi RTO đo được, rồi cập nhật runbook.</li>
<li>Site Recovery nhân bản VM để chạy tiếp ở nơi khác (test failover + recovery plan); với PaaS như App Service, DR là triển khai nhiều vùng — và dọn tài nguyên sau mỗi lab.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-recovery-services-vault-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Recovery Services vault overview (Microsoft Learn)</span><span class="lc-sub">Vault chứa gì, vùng và dự phòng; đọc để xác nhận bảng "loại vault nào cho workload nào".</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-vm-backup-faq" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Azure VM backup — FAQ</span><span class="lc-sub">Thời gian giữ tối đa, RPO của Standard và Enhanced, mặc định của Backup now.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/secure-by-default" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Secure by Default with Soft Delete for Azure Backup</span><span class="lc-sub">Soft delete mặc định, thời gian giữ, chi phí; đọc trước khi dọn lab.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-delete-vault" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Delete a Recovery Services vault</span><span class="lc-sub">Các bước và điều kiện để xoá một vault còn dữ liệu sao lưu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/site-recovery/site-recovery-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">About Azure Site Recovery</span><span class="lc-sub">Site Recovery bảo vệ gì, khái niệm failover/failback.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/site-recovery/azure-to-azure-tutorial-dr-drill" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Run a disaster recovery drill for Azure VMs</span><span class="lc-sub">Test failover từng bước và cách cleanup sau diễn tập.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/manage-backup" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Back up and restore an app in Azure App Service</span><span class="lc-sub">Automatic và custom backup, giới hạn, và khuyến cáo không dựa vào automatic backup làm DR.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">Bảng đối chiếu dịch vụ chính thức; tra các dòng về sao lưu và khôi phục thảm hoạ để xác nhận bảng trong bài.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Postmortem of database outage of January 31 (GitLab)</span><span class="lc-sub">Bản gốc: đọc từng cơ chế sao lưu đã không chạy được như tưởng.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: check LabFlow's monitoring and backup plan + 🛠 Project milestone 7|||7.5 — 🧪 Lab 7: kiểm kế hoạch giám sát và sao lưu của LabFlow + 🛠 Mốc dự án 7",
      slug: "azd-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 7: viết bốn hàm kiểm kế hoạch giám sát của LabFlow (kho log, Application Insights, cảnh báo, sao lưu và khôi phục), kiểm trạng thái thật trên tài khoản của bạn, rồi nộp Mốc dự án 7 là thẻ hệ thống báo cho ai, bằng gì và khôi phục mất bao lâu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Lab and Project Milestone 7</span>
<h2>Lab 7: write four functions so a machine reads LabFlow's monitoring and backup plan and catches mistakes before the system goes quiet</h2>
<p class="lead">This lab merges the four lessons of chapter 7 (Azure Monitor and Log Analytics, Application Insights, alerts, backup and restore) into a job that feels like your first week at work: you receive a draft of "how LabFlow is monitored" and write four checking functions so a machine points out logs that never reach the store, two services sharing one name on the map, alerts that fire to nobody, and backups that were never restored. Part A runs on your machine with no account. Part B builds a small workspace on your own account, deliberately gets three things wrong and lets the checker catch them. Finally you hand in Project Milestone 7: a card saying "who my system tells, through what, and how long recovery takes".</p>

<h3>Minimum route — follow this order, do not read everything first</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy every file</span><span class="lz-d">Create the files in the "complete list of files" section (a table lists them all; every one is printed in the lesson). Part A first needs only <code>obs.mjs</code>, <code>check-obs.mjs</code>, <code>plan/</code> and <code>plan.fixed/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Part A</span><span class="lz-d">Run <code>node check-obs.mjs ./obs.mjs</code> and fix one function at a time until 30/30 is green. This is the core of the lab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Part B, Milestone 7, Part C</span><span class="lz-d">Only after Part A is green: audit real resources on your account, hand in the Milestone 7 card, let the pipeline check again, then clean up.</span></div>
</div>
<p>You need the lab set up in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (tools, account, budget, Azure DevOps organisation). Files marked <strong>[read closely]</strong> are where you learn; files marked <strong>[just copy]</strong> are copied verbatim and run. In the working folder, run <code>npm init -y</code> and <code>npm install js-yaml@4</code> once (only <code>check-moc7.mjs</code> needs it), and after creating the scripts run <code>chmod +x lab-7*.sh</code> (macOS/Linux; on Windows use Git Bash or WSL).</p>

<h3>Context and the brief</h3>
<p>A hypothetical situation. You are a DevOps intern on the LabFlow team (lab room booking, equipment loans, sensor readings). After four lessons the team has a draft <code>plan/observability.json</code>: one workspace, three resources that must send logs, two services with Application Insights, three alerts, two action groups and three things to back up. The team lead writes: "Tonight I go on call. I do not want to learn tomorrow night, from a customer's phone call, that an alert is attached to nothing. Write me a checker: a machine reads the draft and says which parts will <em>stay silent exactly when we need them to shout</em>."</p>
<p>Everyday picture: before handing over the night shift, the manager walks the building with a checklist. Is the fire alarm wired to the central panel? Does the basement camera record to the recorder or is it just a shell? Do two guards wear the same "Guard" name tag so nobody knows who is where? Has anyone opened the backup filing cabinet to see it can be read? Writing the checker is walking that round, but letting a machine walk it.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 — Restore (7.4)</span><span class="lz-v">After a failure, what do you get back and how long does it take — as a MEASURED number, not a feeling. Function <code>backupProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 — Alerts (7.3)</span><span class="lz-v">Alert rule, action group, runbook: who finds out before the customer. Function <code>alertProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — Each request (7.2)</span><span class="lz-v">Application Insights: request, dependency, exception, role name. Function <code>appInsightsProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — Log store (7.1)</span><span class="lz-v">Workspace, diagnostic settings, retention, daily cap. Function <code>workspaceProblems</code>.</span></div>
</div>
<p>If a lower layer is broken the layers above go blind: with no logs in the store, the KQL of 7.2 returns an empty table and the log alerts of 7.3 never fire. That is why the first function you write checks layer 1.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-5-lab-10">Cloud AWS — 10.5 Chapter 10 lab</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-3-alarms">10.3 Alarms worth having, sent through SNS</a>: you already merged CloudWatch Logs, alarms and SNS into a lab and know that "an alert nobody hears" is a real mistake. Today you repeat it with Azure's parts; this lesson does not re-teach the concepts, it makes you use the rules <em>specific to Azure</em> from the previous four lessons.</p></div>

<h3>What you bring from the previous four lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in function</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1 Monitor and Log Analytics</a></td><td>Without diagnostic settings the workspace stays empty. A workspace keeps 30 days by default and <code>--quota</code> defaults to -1 (no daily cap). A cap lower than the real log volume loses logs on exactly the day of the incident.</td><td><code>workspaceProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2 Application Insights</a></td><td>Two services with the same cloud role name become ONE node on the map. The connection string is configuration, not code. Sampling is a percentage in (0, 100].</td><td><code>appInsightsProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 Alerts</a></td><td>Severity 0–4; a rule with no action group fires into the void; rate alerts must guard against low traffic; webhooks use HTTPS; severe levels need a runbook.</td><td><code>alertProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 Backup and Site Recovery</a></td><td>A backup you never restored is an unchecked promise. The vault lives in its own resource group. Record the MEASURED time of a drill and compare it with the RTO target.</td><td><code>backupProblems</code></td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully so you do not mix them up)</h3>
<ul>
<li><strong>Run for real on the authoring machine (has an output block):</strong> Azure CLI 2.93.0 <code>az … --help</code> (no sign-in), the four checking functions, the tests, the report, js-yaml reading YAML files, shellcheck. Measured on the authoring machine (macOS arm64, Node 26.8.1) — your machine will differ in versions and paths.</li>
<li><strong>Commands for you to type on your own account (no output in the lesson):</strong> every <code>az</code> command that touches Azure in Part B. The lesson does not know your subscription ID, resource names or real JSON, so it invents none. Each block has a "what you should see" box in words and a "Done when".</li>
<li><strong>Sample data built by the lesson:</strong> the folders <code>live.sample-truoc/</code> and <code>live.sample-sau/</code> hold JSON <em>written by hand for this lesson</em> in the shape <code>az … show</code> usually returns; it is NOT real <code>az</code> output. It only lets you watch the checker work before touching a real account.</li>
</ul>

<h3>Requirements (numbered)</h3>
<ol>
<li><code>workspaceProblems(ws, resources)</code>: catch a missing daily cap, a cap lower than the estimated log volume, retention unset or under 30 days, resources without a diagnostic setting, logs sent to the wrong workspace, missing required log category (<code>AppServiceHTTPLogs</code> for App Service, <code>AuditEvent</code> for Key Vault, <code>PostgreSQLLogs</code> for PostgreSQL).</li>
<li><code>appInsightsProblems(apps)</code>: catch a component not based on a workspace, a missing or duplicated role name, a connection string in code, invalid sampling.</li>
<li><code>alertProblems(alerts, actionGroups)</code>: catch a wrong severity, no or unknown action group, severity 0–1 without a runbook, a metric alert window under 5 minutes, a rate alert without a low-traffic guard, an empty action group, a webhook that is not HTTPS.</li>
<li><code>backupProblems(b)</code>: catch something with no backup, a stale last backup, never restored, an old drill, a measured time above the RTO target, a vault in the same resource group as what it protects.</li>
<li>Part B: run <code>lab-7.sh</code> (three deliberate mistakes), let <code>audit-live.mjs</code> catch all three, fix them with <code>lab-7-sua.sh</code>, catch again and get 0.</li>
<li>Milestone 7: the <code>moc7.yml</code> card for your topic, through <code>check-moc7.mjs</code>.</li>
<li>Clean up: <code>az group delete</code> on the lab resource group.</li>
</ol>
<p>Note: rules such as "retention ≥ 30 days" or "window ≥ 5 minutes" are <em>lab rules</em> (enough to practise with), not hard limits of Azure. At a company, thresholds are the team's decision.</p>

<h3>The files of the lab (copy them verbatim into your working folder)</h3>
<p><strong>[read closely] <code>obs.mjs</code></strong> — the starter. Four functions return an array of error codes; an empty array means clean. The <code>[SỬA]</code> marks are your job. Written for Node 22 or newer.</p>
<pre><code class="language-javascript">// obs.mjs — KHỞI ĐẦU. Bốn hàm trả về MẢNG MÃ LỖI (mảng rỗng = sạch). Sửa chỗ [SỬA] cho tới khi check-obs.mjs xanh.
// Quy ước mã: CHU_HOA_GACH_DUOI, thêm ":tên" khi cần chỉ rõ vật nào, ví dụ NO_DIAG:kv-labflow.
export const REQUIRED_CATEGORY = { appservice: 'AppServiceHTTPLogs', keyvault: 'AuditEvent', postgres: 'PostgreSQLLogs' };

export function workspaceProblems(ws, resources) {
  const out = [];
  // [SỬA] 1) trần nạp: dailyQuotaGb === -1 (hoặc thiếu) ⇒ 'NO_DAILY_CAP'
  // [SỬA] 2) trần &gt; 0 mà estimatedGbPerDay lớn hơn trần ⇒ 'CAP_BELOW_ESTIMATE'
  // [SỬA] 3) retentionDays thiếu ⇒ 'RETENTION_NOT_SET'; &lt; 30 ⇒ 'RETENTION_UNDER_30'
  // [SỬA] 4) mỗi resource: không có r.diag ⇒ 'NO_DIAG:&lt;tên&gt;'; diag.workspace khác ws.name ⇒ 'DIAG_WRONG_WORKSPACE:&lt;tên&gt;';
  //         thiếu REQUIRED_CATEGORY[r.kind] trong diag.categories ⇒ 'MISSING_CATEGORY:&lt;tên&gt;:&lt;loại&gt;'
  return out;
}

export function appInsightsProblems(apps) {
  const out = [];
  // [SỬA] mỗi app: workspaceBased !== true ⇒ 'NOT_WORKSPACE_BASED:&lt;tên&gt;'; thiếu roleName ⇒ 'NO_ROLE:&lt;tên&gt;';
  //        connectionStringSource === 'code' ⇒ 'CONN_IN_CODE:&lt;tên&gt;'; samplingPercentage không phải số trong (0,100] ⇒ 'SAMPLING_INVALID:&lt;tên&gt;'
  // [SỬA] hai app trùng roleName ⇒ 'DUP_ROLE:&lt;roleName&gt;' (một mã cho mỗi roleName trùng)
  return out;
}

export function alertProblems(alerts, actionGroups) {
  const out = [];
  // [SỬA] mỗi alert: severity không phải số nguyên 0..4 ⇒ 'BAD_SEVERITY:&lt;tên&gt;'; thiếu actionGroup ⇒ 'NO_ACTION_GROUP:&lt;tên&gt;';
  //        actionGroup không có trong danh sách ⇒ 'UNKNOWN_ACTION_GROUP:&lt;tên&gt;'; severity ≤ 1 mà runbook rỗng ⇒ 'NO_RUNBOOK:&lt;tên&gt;';
  //        type 'metric' có windowMinutes &lt; 5 ⇒ 'WINDOW_TOO_SHORT:&lt;tên&gt;'; type 'log' có usesRate và minTraffic không &gt; 0 ⇒ 'RATE_NO_MIN_TRAFFIC:&lt;tên&gt;'
  // [SỬA] mỗi action group: receivers rỗng ⇒ 'EMPTY_ACTION_GROUP:&lt;tên&gt;'; webhook có url không bắt đầu bằng https:// ⇒ 'WEBHOOK_NOT_HTTPS:&lt;tên&gt;'
  return out;
}

export function backupProblems(b) {
  const out = [];
  // [SỬA] mỗi asset: method rỗng ⇒ 'NO_BACKUP:&lt;tên&gt;'; tuổi bản cuối (ngày, so với b.today) &gt; b.maxAgeDays ⇒ 'BACKUP_STALE:&lt;tên&gt;';
  //        lastDrill null ⇒ 'NEVER_RESTORED:&lt;tên&gt;'; ngược lại tuổi lastDrill &gt; b.drillMaxAgeDays ⇒ 'DRILL_OLD:&lt;tên&gt;';
  //        rtoMeasuredMin &gt; rtoTargetMin ⇒ 'RTO_OVER:&lt;tên&gt;'; resourceGroup === b.vaultResourceGroup ⇒ 'VAULT_SAME_RG:&lt;tên&gt;'
  return out;
}</code></pre>
<p><strong>[read closely] <code>plan/observability.json</code></strong> — a draft that deliberately contains mistakes. Read it before writing the functions: how many wrong spots can you find by eye?</p>
<pre><code class="language-json">{
  "workspace": { "name": "law-labflow", "retentionDays": 14, "dailyQuotaGb": -1, "estimatedGbPerDay": 0.8 },
  "resources": [
    { "name": "app-labflow-api", "kind": "appservice", "diag": { "workspace": "law-labflow", "categories": ["AppServiceConsoleLogs"] } },
    { "name": "kv-labflow", "kind": "keyvault", "diag": null },
    { "name": "psql-labflow", "kind": "postgres", "diag": { "workspace": "law-labflow-OLD", "categories": ["PostgreSQLLogs"] } }
  ],
  "apps": [
    { "name": "labflow-api", "roleName": "labflow", "workspaceBased": true, "connectionStringSource": "code", "samplingPercentage": 100 },
    { "name": "labflow-stock", "roleName": "labflow", "workspaceBased": true, "connectionStringSource": "appsetting" }
  ],
  "actionGroups": [
    { "name": "ag-oncall", "receivers": [{ "type": "email", "to": "oncall@example.invalid" }, { "type": "webhook", "url": "http://chat.example.invalid/hook" }] },
    { "name": "ag-empty", "receivers": [] }
  ],
  "alerts": [
    { "name": "alert-5xx", "type": "metric", "severity": 1, "windowMinutes": 1, "frequencyMinutes": 1, "actionGroup": "ag-oncall", "runbook": "" },
    { "name": "alert-error-rate", "type": "log", "severity": 2, "windowMinutes": 5, "frequencyMinutes": 5, "usesRate": true, "minTraffic": 0, "actionGroup": null, "runbook": "runbook-5xx.yml" },
    { "name": "alert-latency", "type": "metric", "severity": 7, "windowMinutes": 5, "frequencyMinutes": 1, "actionGroup": "ag-khong-co", "runbook": "runbook-5xx.yml" }
  ],
  "backups": {
    "today": "2026-12-10", "maxAgeDays": 2, "drillMaxAgeDays": 90, "vaultResourceGroup": "rg-labflow-prod",
    "assets": [
      { "name": "PostgreSQL labflow", "method": "PITR + sao lưu tự động", "resourceGroup": "rg-labflow-prod", "lastBackup": "2026-12-10", "lastDrill": "2026-08-01", "rtoTargetMin": 60, "rtoMeasuredMin": 95 },
      { "name": "VM worker IoT", "method": null, "resourceGroup": "rg-labflow-iot", "lastBackup": null, "lastDrill": null, "rtoTargetMin": 120, "rtoMeasuredMin": null },
      { "name": "Blob ảnh", "method": "soft delete + ZRS", "resourceGroup": "rg-labflow-data", "lastBackup": "2026-12-04", "lastDrill": null, "rtoTargetMin": 30, "rtoMeasuredMin": null }
    ]
  }
}</code></pre>
<h3>The complete list of files your working folder needs</h3>
<p>Every file below is <strong>printed verbatim inside this lesson</strong> (this section plus Part B, Milestone 7 and Part C), so there is nothing to download: create a file with the same name and paste the content. <strong>[read closely]</strong> marks a file you learn from and edit; <strong>[just copy]</strong> means copy verbatim and run, no need to understand each line.</p>
<table><thead><tr><th>File</th><th>Kind</th><th>Used in</th></tr></thead><tbody>
<tr><td><code>obs.mjs</code>, <code>plan/observability.json</code></td><td>[read closely]</td><td>Part A (you edit <code>obs.mjs</code>)</td></tr>
<tr><td><code>check-obs.mjs</code>, <code>report-plan.mjs</code>, <code>plan.fixed/observability.json</code></td><td>[just copy]</td><td>Part A: scores the 30 tests, prints the report</td></tr>
<tr><td><code>lab-7.sh</code>, <code>lab-7-sua.sh</code>, <code>lab-7-down.sh</code></td><td>[read closely]</td><td>Part B and clean-up</td></tr>
<tr><td><code>audit-live.mjs</code></td><td>[just copy], except the mapping layer at the top: [read closely]</td><td>Part B: reads the real JSON from <code>az</code></td></tr>
<tr><td><code>live.sample-truoc/</code>, <code>live.sample-sau/</code> (6 JSON files)</td><td>[just copy], optional</td><td>Part B: only to watch the checker run before touching a real account; may be skipped</td></tr>
<tr><td><code>moc7.yml</code>, <code>check-moc7.mjs</code>, <code>moc7.example.yml</code></td><td><code>moc7.yml</code> [read closely, you fill it in]; the other two [just copy]</td><td>Project Milestone 7</td></tr>
<tr><td><code>azure-pipelines.yml</code></td><td>[read closely]</td><td>Part C</td></tr>
<tr><td><code>obs.solution.mjs</code></td><td>[read closely] after you try it yourself</td><td>The solution; also the functions used to try the checker on sample data</td></tr>
</tbody></table>
<p><strong>[just copy] <code>check-obs.mjs</code></strong> — 30 tests, each calling your function with a tiny piece of data.</p>
<pre><code class="language-javascript">// check-obs.mjs &lt;tệp-hàm&gt; — phép thử cho bốn hàm. Ví dụ: node check-obs.mjs ./obs.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2] ?? './obs.mjs')).href);
const plan = (d) =&gt; JSON.parse(readFileSync(new URL(&#96;./&#36;{d}/observability.json&#96;, import.meta.url), 'utf8'));
let pass = 0, fail = 0;
const same = (a, b) =&gt; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const t = (name, got, want) =&gt; {
  if (same(got, want)) { pass++; console.log(&#96;  ✓ &#36;{name}&#96;); }
  else { fail++; console.log(&#96;  ✗ &#36;{name}&#92;n      cần : &#36;{JSON.stringify(want)}&#92;n      được: &#36;{JSON.stringify(got)}&#96;); }
};
const ws = { name: 'law', retentionDays: 30, dailyQuotaGb: 1, estimatedGbPerDay: 0.5 };
const okRes = { name: 'app', kind: 'appservice', diag: { workspace: 'law', categories: ['AppServiceHTTPLogs'] } };
console.log('workspaceProblems');
t('sạch', m.workspaceProblems(ws, [okRes]), []);
t('không trần nạp', m.workspaceProblems({ ...ws, dailyQuotaGb: -1 }, [okRes]), ['NO_DAILY_CAP']);
t('trần thấp hơn ước tính', m.workspaceProblems({ ...ws, dailyQuotaGb: 0.3 }, [okRes]), ['CAP_BELOW_ESTIMATE']);
t('giữ 14 ngày', m.workspaceProblems({ ...ws, retentionDays: 14 }, [okRes]), ['RETENTION_UNDER_30']);
t('chưa đặt retention', m.workspaceProblems({ ...ws, retentionDays: null }, [okRes]), ['RETENTION_NOT_SET']);
t('quên diagnostic', m.workspaceProblems(ws, [{ ...okRes, diag: null }]), ['NO_DIAG:app']);
t('gửi nhầm workspace', m.workspaceProblems(ws, [{ ...okRes, diag: { workspace: 'khac', categories: ['AppServiceHTTPLogs'] } }]), ['DIAG_WRONG_WORKSPACE:app']);
t('thiếu loại log', m.workspaceProblems(ws, [{ ...okRes, diag: { workspace: 'law', categories: ['AppServiceConsoleLogs'] } }]), ['MISSING_CATEGORY:app:AppServiceHTTPLogs']);
console.log('appInsightsProblems');
const ap = { name: 'a', roleName: 'a', workspaceBased: true, connectionStringSource: 'appsetting', samplingPercentage: 50 };
t('sạch', m.appInsightsProblems([ap]), []);
t('hai app cùng role', m.appInsightsProblems([ap, { ...ap, name: 'b' }]), ['DUP_ROLE:a']);
t('chuỗi kết nối trong mã', m.appInsightsProblems([{ ...ap, connectionStringSource: 'code' }]), ['CONN_IN_CODE:a']);
t('lấy mẫu thiếu hoặc 0', m.appInsightsProblems([{ ...ap, samplingPercentage: 0 }, { ...ap, name: 'b', roleName: 'b', samplingPercentage: undefined }]), ['SAMPLING_INVALID:a', 'SAMPLING_INVALID:b']);
t('kiểu cũ + thiếu role', m.appInsightsProblems([{ ...ap, workspaceBased: false, roleName: '' }]), ['NOT_WORKSPACE_BASED:a', 'NO_ROLE:a']);
console.log('alertProblems');
const ag = [{ name: 'g', receivers: [{ type: 'email', to: 'x' }] }];
const al = { name: 'r', type: 'metric', severity: 2, windowMinutes: 5, actionGroup: 'g', runbook: '' };
t('sạch', m.alertProblems([al], ag), []);
t('mức 7', m.alertProblems([{ ...al, severity: 7 }], ag), ['BAD_SEVERITY:r']);
t('không action group', m.alertProblems([{ ...al, actionGroup: null }], ag), ['NO_ACTION_GROUP:r']);
t('action group không tồn tại', m.alertProblems([{ ...al, actionGroup: 'z' }], ag), ['UNKNOWN_ACTION_GROUP:r']);
t('mức 1 thiếu runbook', m.alertProblems([{ ...al, severity: 1 }], ag), ['NO_RUNBOOK:r']);
t('cửa sổ 1 phút', m.alertProblems([{ ...al, windowMinutes: 1 }], ag), ['WINDOW_TOO_SHORT:r']);
t('tỉ lệ không chặn ít traffic', m.alertProblems([{ ...al, type: 'log', usesRate: true, minTraffic: 0 }], ag), ['RATE_NO_MIN_TRAFFIC:r']);
t('nhóm rỗng + webhook http', m.alertProblems([al], [{ name: 'e', receivers: [] }, { name: 'h', receivers: [{ type: 'webhook', url: 'http://x' }] }, ...ag]), ['EMPTY_ACTION_GROUP:e', 'WEBHOOK_NOT_HTTPS:h']);
console.log('backupProblems');
const bk = { today: '2026-12-10', maxAgeDays: 2, drillMaxAgeDays: 90, vaultResourceGroup: 'rg-v', assets: [] };
const as = { name: 'x', method: 'm', resourceGroup: 'rg-d', lastBackup: '2026-12-10', lastDrill: '2026-12-01', rtoTargetMin: 60, rtoMeasuredMin: 30 };
t('sạch', m.backupProblems({ ...bk, assets: [as] }), []);
t('chưa có sao lưu', m.backupProblems({ ...bk, assets: [{ ...as, method: null, lastBackup: null }] }), ['NO_BACKUP:x']);
t('bản cuối cũ 5 ngày', m.backupProblems({ ...bk, assets: [{ ...as, lastBackup: '2026-12-05' }] }), ['BACKUP_STALE:x']);
t('chưa từng khôi phục', m.backupProblems({ ...bk, assets: [{ ...as, lastDrill: null, rtoMeasuredMin: null }] }), ['NEVER_RESTORED:x']);
t('diễn tập cũ', m.backupProblems({ ...bk, assets: [{ ...as, lastDrill: '2026-06-01' }] }), ['DRILL_OLD:x']);
t('đo lâu hơn mục tiêu', m.backupProblems({ ...bk, assets: [{ ...as, rtoMeasuredMin: 95 }] }), ['RTO_OVER:x']);
t('vault cùng nhóm', m.backupProblems({ ...bk, assets: [{ ...as, resourceGroup: 'rg-v' }] }), ['VAULT_SAME_RG:x']);
console.log('kế hoạch thật');
const all = (p) =&gt; [...m.workspaceProblems(p.workspace, p.resources), ...m.appInsightsProblems(p.apps), ...m.alertProblems(p.alerts, p.actionGroups), ...m.backupProblems(p.backups)];
t('plan/ (bản nháp) có đúng 23 phát hiện', all(plan('plan')).length === 23 ? [] : ['sai số lượng'], []);
t('plan.fixed/ sạch', all(plan('plan.fixed')), []);
console.log(&#96;&#92;n&#36;{pass}/&#36;{pass + fail} phép thử đạt&#96;);
process.exit(fail ? 1 : 0);</code></pre>
<p><strong>[just copy] <code>report-plan.mjs</code></strong> — prints every finding of a plan folder.</p>
<pre><code class="language-javascript">// report-plan.mjs &lt;tệp-hàm&gt; &lt;thư-mục-plan&gt; — in từng phát hiện của một kế hoạch.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , fn = './obs.solution.mjs', dir = 'plan'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const p = JSON.parse(readFileSync(&#96;&#36;{dir}/observability.json&#96;, 'utf8'));
const rows = [
  ...m.workspaceProblems(p.workspace, p.resources).map((c) =&gt; ['workspace', c]),
  ...m.appInsightsProblems(p.apps).map((c) =&gt; ['appinsights', c]),
  ...m.alertProblems(p.alerts, p.actionGroups).map((c) =&gt; ['alert', c]),
  ...m.backupProblems(p.backups).map((c) =&gt; ['backup', c]),
];
if (!rows.length) console.log(&#96;&#36;{dir}: sạch, không có phát hiện&#96;);
else { rows.forEach(([w, c]) =&gt; console.log(&#96;&#36;{w.padEnd(12)} &#36;{c}&#96;)); console.log(&#96;&#36;{rows.length} phát hiện&#96;); }
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>[just copy] <code>plan.fixed/observability.json</code></strong> — the corrected draft, which must come out clean.</p>
<pre><code class="language-json">{
  "workspace": {
    "name": "law-labflow",
    "retentionDays": 30,
    "dailyQuotaGb": 1,
    "estimatedGbPerDay": 0.8
  },
  "resources": [
    {
      "name": "app-labflow-api",
      "kind": "appservice",
      "diag": {
        "workspace": "law-labflow",
        "categories": [
          "AppServiceHTTPLogs",
          "AppServiceConsoleLogs"
        ]
      }
    },
    {
      "name": "kv-labflow",
      "kind": "keyvault",
      "diag": {
        "workspace": "law-labflow",
        "categories": [
          "AuditEvent"
        ]
      }
    },
    {
      "name": "psql-labflow",
      "kind": "postgres",
      "diag": {
        "workspace": "law-labflow",
        "categories": [
          "PostgreSQLLogs"
        ]
      }
    }
  ],
  "apps": [
    {
      "name": "labflow-api",
      "roleName": "labflow-api",
      "workspaceBased": true,
      "connectionStringSource": "appsetting",
      "samplingPercentage": 100
    },
    {
      "name": "labflow-stock",
      "roleName": "labflow-stock",
      "workspaceBased": true,
      "connectionStringSource": "appsetting",
      "samplingPercentage": 50
    }
  ],
  "actionGroups": [
    {
      "name": "ag-oncall",
      "receivers": [
        {
          "type": "email",
          "to": "oncall@example.invalid"
        },
        {
          "type": "webhook",
          "url": "https://chat.example.invalid/hook"
        }
      ]
    }
  ],
  "alerts": [
    {
      "name": "alert-5xx",
      "type": "metric",
      "severity": 1,
      "windowMinutes": 5,
      "frequencyMinutes": 1,
      "actionGroup": "ag-oncall",
      "runbook": "runbook-5xx.yml"
    },
    {
      "name": "alert-error-rate",
      "type": "log",
      "severity": 2,
      "windowMinutes": 5,
      "frequencyMinutes": 5,
      "usesRate": true,
      "minTraffic": 20,
      "actionGroup": "ag-oncall",
      "runbook": "runbook-5xx.yml"
    },
    {
      "name": "alert-latency",
      "type": "metric",
      "severity": 3,
      "windowMinutes": 5,
      "frequencyMinutes": 1,
      "actionGroup": "ag-oncall",
      "runbook": ""
    }
  ],
  "backups": {
    "today": "2026-12-10",
    "maxAgeDays": 2,
    "drillMaxAgeDays": 90,
    "vaultResourceGroup": "rg-labflow-prod",
    "assets": [
      {
        "name": "PostgreSQL labflow",
        "method": "PITR + sao lưu tự động",
        "resourceGroup": "rg-labflow-data",
        "lastBackup": "2026-12-10",
        "lastDrill": "2026-11-20",
        "rtoTargetMin": 60,
        "rtoMeasuredMin": 42
      },
      {
        "name": "VM worker IoT",
        "method": "Azure Backup (chính sách VM)",
        "resourceGroup": "rg-labflow-iot",
        "lastBackup": "2026-12-10",
        "lastDrill": "2026-11-25",
        "rtoTargetMin": 120,
        "rtoMeasuredMin": 70
      },
      {
        "name": "Blob ảnh",
        "method": "soft delete + ZRS",
        "resourceGroup": "rg-labflow-data",
        "lastBackup": "2026-12-10",
        "lastDrill": "2026-10-20",
        "rtoTargetMin": 30,
        "rtoMeasuredMin": 12
      }
    ]
  }
}</code></pre>
<p><strong>[just copy] <code>audit-live.mjs</code></strong> — used in Part B. The part between the two <code>mapping layer</code> comments is where you may have to fix field names.</p>
<pre><code class="language-javascript">// audit-live.mjs [thư-mục=live] [tệp-hàm=./obs.solution.mjs] — đọc JSON thô của az, ánh xạ về dạng kế hoạch, dùng lại hàm của bạn.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , dir = 'live', fn = './obs.solution.mjs'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const mins = (iso) =&gt; { const r = /^PT(?:(&#92;d+)H)?(?:(&#92;d+)M)?$/.exec(iso ?? ''); return r ? (+(r[1] ?? 0)) * 60 + (+(r[2] ?? 0)) : NaN; };
const rows = [];
const add = (what, codes) =&gt; codes.forEach((c) =&gt; rows.push(&#96;&#36;{what.padEnd(9)} &#36;{c}&#96;));
// --- lớp ánh xạ (dễ vỡ nhất): tên trường theo JSON của az; nếu bản az của bạn khác, sửa các dòng này ---
if (existsSync(&#96;&#36;{dir}/workspace.raw.json&#96;)) {
  const w = j('workspace.raw.json');
  const res = [];
  if (existsSync(&#96;&#36;{dir}/diag.raw.json&#96;)) {
    const d = j('diag.raw.json');
    res.push({ name: 'app', kind: 'appservice', diag: { workspace: w.name, categories: (d.logs ?? []).filter((l) =&gt; l.enabled).map((l) =&gt; l.category) } });
  }
  add('workspace', m.workspaceProblems({ name: w.name, retentionDays: w.retentionInDays, dailyQuotaGb: w.workspaceCapping?.dailyQuotaGb, estimatedGbPerDay: 0.1 }, res));
}
if (existsSync(&#96;&#36;{dir}/alert.raw.json&#96;)) {
  const a = j('alert.raw.json');
  add('alert', m.alertProblems([{ name: a.name, type: 'metric', severity: a.severity, windowMinutes: mins(a.windowSize), actionGroup: a.actions?.[0]?.actionGroupId ? 'ag' : null, runbook: 'runbook-5xx.yml' }], [{ name: 'ag', receivers: [{ type: 'email' }] }]));
}
// --- hết lớp ánh xạ ---
if (!rows.length) console.log('sạch: không phát hiện nào');
else { rows.forEach((r) =&gt; console.log(r)); console.log(&#96;&#36;{rows.length} phát hiện&#96;); }
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>[just copy] <code>check-moc7.mjs</code></strong> — the Milestone 7 card checker, used in the Project Milestone 7 section.</p>
<pre><code class="language-javascript">// check-moc7.mjs &lt;thẻ.yml&gt; — kiểm thẻ Mốc 7. Mã thoát 1 nếu còn lỗi.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(readFileSync(process.argv[2] ?? 'moc7.yml', 'utf8')) ?? {};
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
need(typeof c.topic === 'string' &amp;&amp; c.topic.trim(), 'topic: chưa điền đề tài');
need(typeof c.firstQuestion === 'string' &amp;&amp; c.firstQuestion.trim().length &gt;= 20, 'firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà hệ thống phải trả lời được');
const s = Array.isArray(c.signals) ? c.signals : [];
need(s.length &gt;= 3, &#96;signals: cần ≥ 3 phép đo, đang có &#36;{s.length}&#96;);
need(s.some((x) =&gt; x.source === 'metric') &amp;&amp; s.some((x) =&gt; x.source === 'log'), 'signals: cần ít nhất một metric VÀ một log');
s.forEach((x, i) =&gt; need(x.why &amp;&amp; String(x.why).trim(), &#96;signals[&#36;{i}] (&#36;{x.name}): thiếu "why"&#96;));
need(new Set(s.map((x) =&gt; x.where)).size === s.length, 'signals: hai phép đo trùng "where"');
const a = Array.isArray(c.alerts) ? c.alerts : [];
need(a.length &gt;= 1, 'alerts: cần ≥ 1 cảnh báo');
a.forEach((x) =&gt; {
  need(Number.isInteger(x.severity) &amp;&amp; x.severity &gt;= 0 &amp;&amp; x.severity &lt;= 4, &#96;&#36;{x.name}: severity phải 0..4&#96;);
  need(x.windowMinutes &gt;= 5, &#96;&#36;{x.name}: windowMinutes &lt; 5 (lab coi là quá ồn)&#96;);
  need(x.actionGroup, &#96;&#36;{x.name}: thiếu actionGroup&#96;);
  need(x.runbook, &#96;&#36;{x.name}: thiếu runbook&#96;);
});
need(c.cost?.dailyQuotaGb &gt; 0, 'cost.dailyQuotaGb: phải đặt trần &gt; 0');
need(c.cost?.dailyQuotaGb &gt;= c.cost?.estimatedGbPerDay, 'cost: trần nạp thấp hơn ước tính — sẽ mất log đúng ngày sự cố');
const d = c.backupDrill ?? {};
need(d.asset, 'backupDrill.asset: chưa chọn thứ cần khôi phục');
need(typeof d.rtoMeasuredMin === 'number', 'backupDrill.rtoMeasuredMin: chưa có số ĐO thật (chưa diễn tập)');
need(typeof d.rtoMeasuredMin !== 'number' || d.rtoMeasuredMin &lt;= d.rtoTargetMin, 'backupDrill: thời gian đo vượt mục tiêu');
if (e.length) { e.forEach((m) =&gt; console.log('✗ ' + m)); console.log(&#96;&#36;{e.length} lỗi&#96;); process.exit(1); }
console.log('✓ thẻ Mốc 7 đạt');</code></pre>
<p><strong>[read closely, you fill it in] <code>moc7.yml</code></strong> — an empty card for you to fill in for your own topic (the sample card <code>moc7.example.yml</code> is in the Milestone 7 section).</p>
<pre><code class="language-yaml"># Thẻ Mốc 7 — điền cho đề tài CỦA BẠN. Chạy: node check-moc7.mjs moc7.yml
topic: ""
firstQuestion: ""
signals: []
alerts: []
cost:
  estimatedGbPerDay: 0
  dailyQuotaGb: -1
backupDrill:
  asset: ""
  rtoTargetMin: 0
  rtoMeasuredMin: null
  date: null</code></pre>
<p><strong>[just copy, optional] sample data</strong> — six JSON files <em>written by hand for the lesson</em> (not real <code>az</code> output). You only need them to run the sample command in Part B. That command uses <code>obs.solution.mjs</code> (the Solution section), so skip it if you want to try on your own first.</p>
<p><code>live.sample-truoc/workspace.raw.json</code></p>
<pre><code class="language-json">{ "name": "law-labflow-lab", "retentionInDays": 30, "workspaceCapping": { "dailyQuotaGb": -1.0 } }</code></pre>
<p><code>live.sample-truoc/diag.raw.json</code></p>
<pre><code class="language-json">{ "name": "to-law", "workspaceId": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-lab7/providers/Microsoft.OperationalInsights/workspaces/law-labflow-lab", "logs": [ { "category": "AppServiceConsoleLogs", "enabled": true }, { "category": "AppServiceHTTPLogs", "enabled": false } ] }</code></pre>
<p><code>live.sample-truoc/alert.raw.json</code></p>
<pre><code class="language-json">{ "name": "alert-labflow-5xx", "severity": 1, "windowSize": "PT5M", "evaluationFrequency": "PT1M", "actions": [] }</code></pre>
<p><code>live.sample-sau/workspace.raw.json</code></p>
<pre><code class="language-json">{ "name": "law-labflow-lab", "retentionInDays": 30, "workspaceCapping": { "dailyQuotaGb": 1.0 } }</code></pre>
<p><code>live.sample-sau/diag.raw.json</code></p>
<pre><code class="language-json">{ "name": "to-law", "workspaceId": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-lab7/providers/Microsoft.OperationalInsights/workspaces/law-labflow-lab", "logs": [ { "category": "AppServiceConsoleLogs", "enabled": true }, { "category": "AppServiceHTTPLogs", "enabled": true } ] }</code></pre>
<p><code>live.sample-sau/alert.raw.json</code></p>
<pre><code class="language-json">{ "name": "alert-labflow-5xx", "severity": 1, "windowSize": "PT5M", "evaluationFrequency": "PT1M", "actions": [ { "actionGroupId": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-lab7/providers/microsoft.insights/actionGroups/ag-labflow-oncall" } ] }</code></pre>

<h3>Starter code — run it to see where it is wrong</h3>
<p>Run the tests against the starter. A function not yet written returns an empty array, so only the "clean" tests pass:</p>
<pre><code class="language-bash">node check-obs.mjs ./obs.mjs</code></pre>
<div class="out">workspaceProblems
  ✓ sạch
  ✗ không trần nạp
      cần : ["NO_DAILY_CAP"]
      được: []
  ✗ trần thấp hơn ước tính
      cần : ["CAP_BELOW_ESTIMATE"]
      được: []
  ✗ giữ 14 ngày
      cần : ["RETENTION_UNDER_30"]
      được: []
  ✗ chưa đặt retention
      cần : ["RETENTION_NOT_SET"]
      được: []
…</div>
<p>What matters more is the last test. Let the report run with the starter on a draft that has at least twenty mistakes:</p>
<pre><code class="language-bash">node report-plan.mjs ./obs.mjs plan</code></pre>
<div class="out">plan: sạch, không có phát hiện</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "clean" does not mean safe.</strong> A checker that is unwritten, or written incompletely, still prints "clean". A silent checking tool is more dangerous than none because it gives you the feeling you checked. How to avoid it: give every rule a test that is DELIBERATELY WRONG (like the 30 tests of <code>check-obs.mjs</code>) to prove the rule can catch; only trust it when green after you saw it red.</p></div>

<h3>Hints — one layer at a time, try first</h3>
<p><strong>Tier 1 (direction).</strong> Each function is a loop: walk each element, for each rule check one condition, and when true push one code into <code>out</code>. Do not try to write it all at once: fix one rule, run the tests, watch one ✗ line become ✓, then move to the next.</p>
<p><strong>Tier 2 (structure).</strong> For <code>workspaceProblems</code>: the cap and retention rules read only <code>ws</code>; the diagnostic rule walks <code>resources</code> and looks up <code>REQUIRED_CATEGORY[r.kind]</code>. For <code>appInsightsProblems</code>: use a <code>Map</code> counting how often each <code>roleName</code> appears, and report duplicates only after the loop — one code per duplicated name. For <code>alertProblems</code>: build a <code>Map</code> from action group name to object first so "does it exist" is a lookup. For <code>backupProblems</code>: write one helper that computes days between two <code>YYYY-MM-DD</code> dates with <code>Date.UTC</code> so time zones cannot bite.</p>
<p><strong>Tier 3 (near the solution).</strong> Two common slips: (a) <code>dailyQuotaGb</code> equal to <code>-1</code> means "no cap", while a positive cap smaller than <code>estimatedGbPerDay</code> means "cap too low" — two different codes, never both at once; (b) <code>lastDrill</code> equal to <code>null</code> is <code>NEVER_RESTORED</code>, while a date older than 90 days is <code>DRILL_OLD</code> — mutually exclusive.</p>

<h3>Run it for real so the CLI states what the lab relies on</h3>
<p>Before touching an account, ask Azure CLI directly about the flags Part B will use. No sign-in, no network: it only reads the help text.</p>
<pre><code class="language-bash">AZURE_CONFIG_DIR=./tmp-azure az monitor log-analytics workspace update --help</code></pre>
<div class="out">az version → 2.93.0

$ az monitor log-analytics workspace update --help
  --quota : The workspace daily quota for ingestion in gigabytes. The
  --retention-time : The workspace data retention in days. Allowed values are

$ az monitor log-analytics workspace show --help
  --name --workspace-name -n : Name of the Log Analytics Workspace.
  --resource-group -g : Name of resource group. You can configure the default group using
…</div>
<p>Reading it: <code>--quota</code> is the daily ingestion cap in gigabytes, and it sits on the <code>update</code> command so it can be changed after creation; <code>metrics alert update</code> has <code>--add-action</code> so an action group can be attached to an existing rule; <code>diagnostic-settings create</code> has <code>--logs</code>, which takes a JSON list of log categories. These are the three flags Part B uses to FIX things. The rest of the output (other command groups) is in <code>01-az-help.txt</code> in the run folder.</p>

<h3>Part B — check on your own account</h3>
<p>This part creates real resources and costs real money (very little if you clean up at once); see the official pricing page, the lesson copies no numbers. Prerequisite: a budget and an alert set in <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>. Everything lives in ONE dedicated resource group so one command cleans it up. Run it in pieces, not in one go.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Build it wrong on purpose</span><span class="lz-d">A workspace with no daily cap, a diagnostic setting missing the HTTP log, an alert with no action group.</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Export JSON</span><span class="lz-d">Three <code>show</code> commands write into the <code>live/</code> folder.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">The machine catches</span><span class="lz-d"><code>audit-live.mjs</code> reads the JSON, reuses your functions, prints three findings.</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Fix and catch again</span><span class="lz-d">Three <code>update</code>/<code>create</code> commands, export again, result: clean.</span></div>
</div>
<p><strong>Before you run it:</strong> run <code>az webapp list-runtimes --os linux</code>, pick exactly ONE <code>NODE:…</code> string that appears in your own list and paste it into <code>RUNTIME</code> (the value in the example below is only an illustration; the runtime list changes over time). If <code>az webapp create</code> reports an invalid runtime, come back to this step, pick another string from the list and rerun from the <code>webapp create</code> command.</p>
<pre><code class="language-bash">az webapp list-runtimes --os linux
export SUFFIX=cuong01 EMAIL=ban@example.com RUNTIME="NODE:22-lts"   # đổi theo bạn; RUNTIME MUST be a NODE:… line that appears in the list just printed
./lab-7.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7 phần B — dựng nhỏ trên tài khoản của bạn, CỐ Ý đặt sai ba chỗ, xuất JSON để audit-live.mjs bắt. TỐN TIỀN THẬT (ít, nếu dọn ngay).
# Cần: đã az login; đã đặt ngân sách + cảnh báo ở bài 0.1/1.4; chạy từng đoạn, đừng chạy một mạch.
set -euo pipefail
RG="rg-labflow-lab7"
LOC="&#36;{LOC:-southeastasia}"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX, ví dụ SUFFIX=cuong01}"
EMAIL="&#36;{EMAIL:?đặt EMAIL là email của bạn}"
RUNTIME="&#36;{RUNTIME:?lấy từ: az webapp list-runtimes --os linux (dạng NODE:&lt;phiên bản&gt;)}"
WS="law-labflow-&#36;{SUFFIX}"
APP="app-labflow-l7-&#36;{SUFFIX}"

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# SAI #1: không đặt --quota ⇒ workspace không có trần nạp (-1)
az monitor log-analytics workspace create --resource-group "$RG" --workspace-name "$WS" --location "$LOC" --retention-time 30
WS_ID="$(az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --query id --output tsv)"

az appservice plan create --resource-group "$RG" --name plan-labflow-l7 --sku B1 --is-linux
az webapp create --resource-group "$RG" --plan plan-labflow-l7 --name "$APP" --runtime "$RUNTIME"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"

# SAI #2: chỉ bật log console, quên AppServiceHTTPLogs
az monitor diagnostic-settings create --name to-law --resource "$APP_ID" --workspace "$WS_ID" &#92;
  --logs '[{"category":"AppServiceConsoleLogs","enabled":true}]'

az monitor action-group create --resource-group "$RG" --name ag-labflow-oncall --short-name labflow &#92;
  --action email nguoi-truc "$EMAIL" usecommonalertschema

# SAI #3: tạo cảnh báo nhưng KHÔNG gắn --action ⇒ kêu mà không ai nghe
az monitor metrics alert create --resource-group "$RG" --name alert-labflow-5xx --scopes "$APP_ID" &#92;
  --condition "total Http5xx &gt; 5" --window-size 5m --evaluation-frequency 1m --severity 1

# Xuất JSON thô cho audit-live.mjs
mkdir -p live
az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --output json &gt; live/workspace.raw.json
az monitor diagnostic-settings show --name to-law --resource "$APP_ID" --output json &gt; live/diag.raw.json
az monitor metrics alert show --resource-group "$RG" --name alert-labflow-5xx --output json &gt; live/alert.raw.json
echo "APP_ID=$APP_ID" ; echo "Xong. Chạy: node audit-live.mjs live ./obs.solution.mjs (hoặc obs.mjs của bạn)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the <code>create</code> commands finish without error; three files <code>live/workspace.raw.json</code>, <code>live/diag.raw.json</code>, <code>live/alert.raw.json</code> appear and are valid JSON. In <code>workspace.raw.json</code> the daily cap field (<code>workspaceCapping.dailyQuotaGb</code>) holds -1. In <code>alert.raw.json</code> the <code>actions</code> list is empty. Done when: the three JSON files exist and you can point out the three mistakes by eye before running the machine.</p></div>
<p>The JSON field names below are the part the lesson has <strong>not verified against real output</strong>, so before trusting the checker, let <code>az</code> itself show you the real names. Run these three commands (replace <code>$WS</code> with your <code>law-labflow-…</code> workspace name; <code>$APP_ID</code> is the <code>APP_ID=…</code> line that <code>lab-7.sh</code> printed):</p>
<pre><code class="language-bash">az monitor log-analytics workspace show --resource-group rg-labflow-lab7 --workspace-name "$WS" --query "{retention:retentionInDays,cap:workspaceCapping}"
az monitor diagnostic-settings show --name to-law --resource "$APP_ID" --query "logs[].{category:category,enabled:enabled}"
az monitor metrics alert show --resource-group rg-labflow-lab7 --name alert-labflow-5xx --query "{window:windowSize,severity:severity,actions:actions}"</code></pre>
<p>What you should see (the expected shape, not real output from the lesson): command 1 gives <code>retention</code> as a number and <code>cap</code> holding <code>dailyQuotaGb</code> equal to -1; command 2 gives a list of category/enabled pairs; command 3 gives <code>window</code> like <code>PT5M</code> and an empty <code>actions</code>. If a field comes back <code>null</code> or missing, the name differs from the lesson: rerun the command <em>without</em> <code>--query</code> to read the whole JSON, or use <code>--query "keys(@)"</code> to list the top-level field names, and only then edit the mapping layer in <code>audit-live.mjs</code>. In the table below the left column is the name in the JSON from <code>az</code>, the middle column is the name your function expects, and the right column is the line to edit if the left column turns out wrong.</p>
<table><thead><tr><th>Field in the JSON from <code>az</code> (to confirm)</th><th>Name in the plan</th><th>Line in <code>audit-live.mjs</code></th></tr></thead><tbody>
<tr><td><code>retentionInDays</code></td><td><code>retentionDays</code></td><td><code>w.retentionInDays</code></td></tr>
<tr><td><code>workspaceCapping.dailyQuotaGb</code></td><td><code>dailyQuotaGb</code></td><td><code>w.workspaceCapping?.dailyQuotaGb</code></td></tr>
<tr><td><code>logs[].category</code>, <code>logs[].enabled</code></td><td><code>diag.categories</code></td><td><code>d.logs</code></td></tr>
<tr><td><code>windowSize</code> (for example <code>PT5M</code>)</td><td><code>windowMinutes</code> (minutes)</td><td><code>mins(a.windowSize)</code></td></tr>
<tr><td><code>actions[].actionGroupId</code></td><td><code>actionGroup</code></td><td><code>a.actions?.[0]?.actionGroupId</code></td></tr>
</tbody></table>
<p>Now let the machine catch them. With SAMPLE data built by the lesson (not real <code>az</code> output) the result is:</p>
<pre><code class="language-bash">node audit-live.mjs live.sample-truoc ./obs.solution.mjs</code></pre>
<div class="out">workspace NO_DAILY_CAP
workspace MISSING_CATEGORY:app:AppServiceHTTPLogs
alert     NO_ACTION_GROUP:alert-labflow-5xx
3 phát hiện</div>
<p>On your machine run <code>node audit-live.mjs live ./obs.mjs</code> (with your own functions). The checker has a mapping layer at the top of the file that turns <code>az</code> field names into the plan shape (<code>retentionInDays</code> into <code>retentionDays</code>, <code>windowSize</code> in <code>PT5M</code> form into minutes…). This is the most fragile part: if your <code>az</code> version names a field differently, edit those few lines, not the rules.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> exactly three findings, shaped like <code>workspace NO_DAILY_CAP</code>, <code>workspace MISSING_CATEGORY:app:AppServiceHTTPLogs</code> and <code>alert NO_ACTION_GROUP:alert-labflow-5xx</code>. Done when: your checker prints exactly these three codes, no more, no fewer. If one is missing, check whether the mapping layer reads the right field before blaming a rule.</p></div>
<p>Then fix and catch again:</p>
<pre><code class="language-bash">./lab-7-sua.sh
node audit-live.mjs live ./obs.mjs</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7 — sửa đúng ba chỗ rồi xuất lại JSON. Cần cùng biến với lab-7.sh.
set -euo pipefail
RG="rg-labflow-lab7"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX}"
WS="law-labflow-&#36;{SUFFIX}"
APP="app-labflow-l7-&#36;{SUFFIX}"
WS_ID="$(az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --query id --output tsv)"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"
AG_ID="$(az monitor action-group show --resource-group "$RG" --name ag-labflow-oncall --query id --output tsv)"

az monitor log-analytics workspace update --resource-group "$RG" --workspace-name "$WS" --quota 1
az monitor diagnostic-settings create --name to-law --resource "$APP_ID" --workspace "$WS_ID" &#92;
  --logs '[{"category":"AppServiceHTTPLogs","enabled":true},{"category":"AppServiceConsoleLogs","enabled":true}]'
az monitor metrics alert update --resource-group "$RG" --name alert-labflow-5xx --add-action "$AG_ID"

az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --output json &gt; live/workspace.raw.json
az monitor diagnostic-settings show --name to-law --resource "$APP_ID" --output json &gt; live/diag.raw.json
az monitor metrics alert show --resource-group "$RG" --name alert-labflow-5xx --output json &gt; live/alert.raw.json</code></pre>
<p>With the "after the fix" sample data (also built by the lesson):</p>
<div class="out">sạch: không phát hiện nào</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> "sạch: không phát hiện nào" (the checker's own "clean" line, kept in Vietnamese in the output) and exit code 0. Done when: you see the same three spots fixed without touching the checker code.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — sending a test notification and believing the alert exists.</strong> The alert in this lab is sent through an action group; if you forget <code>--action</code> when creating the rule, <code>az monitor action-group test-notifications create</code> still sends a test email and everything looks fine, yet the real rule calls nobody. Check the rule's own <code>actions</code> list, as <code>audit-live.mjs</code> does.</p></div>

<h3>🛠 Project Milestone 7 — hand in the card "who my system tells, through what, and how long recovery takes"</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 (a self-chosen topic follows the same requirements; if one does not fit, write in the README which part of your topic practises that skill instead). The table below is a suggestion, not an answer.</p>
<table>
<thead><tr><th>Topic</th><th>The first question the system must answer</th><th>Suggested thing to restore-test</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>Yesterday at peak booking time, which bookings failed and on which route?</td><td>PostgreSQL (bookings, readings)</td></tr>
<tr><td>Library API</td><td>Did any loan record fail to save while the reminder mail was being sent?</td><td>PostgreSQL (loans)</td></tr>
<tr><td>Small shop</td><td>Which order was charged but never written to the database?</td><td>PostgreSQL (orders) or Blob (product photos)</td></tr>
<tr><td>Submission and grading</td><td>Which submission is taking too long to grade or is stuck?</td><td>Blob (submitted files)</td></tr>
<tr><td>Your team's SWP391 project</td><td>Pick a question that fits the project; if it uses Spring Boot, note how you attach the Java agent</td><td>The thing the team fears losing most</td></tr>
<tr><td>Self-chosen</td><td>One real question starting "yesterday at … did … happen?"</td><td>The data hardest to rebuild</td></tr>
</tbody>
</table>
<p><strong>Requirements of the milestone:</strong></p>
<ol>
<li>The card <code>moc7.yml</code>: topic; <code>firstQuestion</code> (≥ 20 characters); at least three <code>signals</code> (both a <code>metric</code> and a <code>log</code>, each with a different <code>where</code> and a concrete <code>why</code>); at least one entry in <code>alerts</code> (severity 0–4, window ≥ 5 minutes, with <code>actionGroup</code> and <code>runbook</code>); <code>cost</code> with a positive cap not lower than the estimate; <code>backupDrill</code> with a <em>real measured</em> time of a restore.</li>
<li>Passes <code>node check-moc7.mjs moc7.yml</code> with the output "✓ thẻ Mốc 7 đạt".</li>
<li>A file <code>runbook-5xx.yml</code> or a Markdown snippet with the first three steps of the runbook for your topic (follow <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">lesson 7.3</a>).</li>
<li>A short README (5–8 lines): one thing the checker cannot see (for example: it does not know whether alert emails land in spam; it does not know whether your "measured" number was taken on a quiet or busy machine).</li>
<li>When a VPS plus scripts is still enough for your topic (see the cuongthai.com section below, in your own words).</li>
</ol>
<p>A sample card for the topic "Badminton court rental" (a sample topic, <em>not</em> the answer to yours):</p>
<pre><code class="language-yaml"># Thẻ Mốc 7 — ví dụ cho đề tài MẪU "Cho thuê sân cầu lông" (không nằm trong danh sách gợi ý; đề tài của bạn viết thẻ riêng)
topic: Cho thuê sân cầu lông
firstQuestion: Hôm qua lúc 19:00 có khách đặt sân bị lỗi không, và lỗi ở khâu nào?
signals:
  - name: Số lỗi 5xx của web app
    source: metric
    where: Http5xx (Total)
    why: Biết ngay khi người đặt sân gặp lỗi máy chủ
  - name: Tỉ lệ request lỗi theo route
    source: log
    where: AppRequests, group theo Name
    why: Chỉ ra route nào hỏng, không chỉ "có lỗi"
  - name: Thời gian gọi CSDL
    source: log
    where: AppDependencies, DurationMs
    why: "Chậm ở đâu: app hay CSDL"
alerts:
  - name: alert-sancaulong-5xx
    severity: 1
    windowMinutes: 5
    frequencyMinutes: 1
    actionGroup: ag-sancaulong-oncall
    runbook: runbook-5xx.yml
cost:
  estimatedGbPerDay: 0.3
  dailyQuotaGb: 1
backupDrill:
  asset: PostgreSQL sancaulong
  rtoTargetMin: 60
  rtoMeasuredMin: 38
  date: 2026-12-10</code></pre>
<p>The checker's result on the sample card, on a sloppy card (<code>moc7.bad.yml</code>: only two signals of the same kind, a 1-minute window, no action group, a cap lower than the estimate, no drill yet) and on the blank card (<code>moc7.yml</code> as first copied, showing what the checker demands):</p>
<div class="out">✓ thẻ Mốc 7 đạt</div>
<div class="out">✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà hệ thống phải trả lời được
✗ signals: cần ≥ 3 phép đo, đang có 2
✗ signals: cần ít nhất một metric VÀ một log
✗ signals[0] (Số lỗi 5xx): thiếu "why"
✗ signals: hai phép đo trùng "where"
✗ alert-5xx: windowMinutes &lt; 5 (lab coi là quá ồn)
✗ alert-5xx: thiếu actionGroup
✗ alert-5xx: thiếu runbook
✗ cost: trần nạp thấp hơn ước tính — sẽ mất log đúng ngày sự cố
✗ backupDrill.rtoMeasuredMin: chưa có số ĐO thật (chưa diễn tập)
10 lỗi</div>
<div class="out">✗ topic: chưa điền đề tài
✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà hệ thống phải trả lời được
✗ signals: cần ≥ 3 phép đo, đang có 0
✗ signals: cần ít nhất một metric VÀ một log
✗ alerts: cần ≥ 1 cảnh báo
✗ cost.dailyQuotaGb: phải đặt trần &gt; 0
✗ cost: trần nạp thấp hơn ước tính — sẽ mất log đúng ngày sự cố
✗ backupDrill.asset: chưa chọn thứ cần khôi phục
✗ backupDrill.rtoMeasuredMin: chưa có số ĐO thật (chưa diễn tập)
9 lỗi</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a colon inside a YAML value.</strong> A line like <code>why: Slow where: app or database</code> without quotes is read as a "new key", and the whole file breaks (the lesson hit exactly this while writing the sample card). Azure Pipelines reads YAML by the same rules. Put any value that contains <code>: </code> in double quotes:</p></div>
<div class="out">KHÔNG nháy → bad indentation of a mapping entry (dòng 1, cột 16)
Có nháy    → {"why":"Chậm ở đâu: app hay CSDL"}</div>
<div class="callout ok"><p><strong>🎯 Done when (Milestone 7)</strong></p><ul><li><code>node check-moc7.mjs moc7.yml</code> prints "✓ thẻ Mốc 7 đạt"</li><li>The number <code>rtoMeasuredMin</code> is a figure you MEASURED in a real restore (not one you hope for), with the date you did it</li><li>Every <code>why</code> line gives a concrete reason for your topic, not "to be safe"</li></ul></div>

<h3>Part C — let the pipeline check again</h3>
<p>Push the folder to Azure Repos (lesson 0.1 created the organisation and project) and create a pipeline from the YAML file at the repository root. The <code>pool:</code> block with <code>vmImage: ubuntu-24.04</code> picks a Microsoft-hosted agent. The pipeline picks Node 22 with a <code>NodeTool@0</code> step (the default Node version on a hosted agent is not fixed, so the lesson does not rely on it), installs js-yaml, reruns the tests, reports the fixed plan and the Milestone 7 card. The point of Part C: a mistake you catch by hand today will be caught tomorrow by someone else (a machine). Deeper YAML syntax comes in lesson 9.2; here you only need to read it.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

steps:
  - checkout: self
  - task: NodeTool@0
    displayName: Use Node 22
    inputs:
      versionSpec: '22.x'
  - script: npm install --no-save js-yaml@4
    displayName: Install js-yaml
  - script: node check-obs.mjs ./obs.mjs
    displayName: Lab 7 rules
  - script: node report-plan.mjs ./obs.mjs plan.fixed
    displayName: Plan report
  - script: node check-moc7.mjs moc7.yml
    displayName: Milestone 7 card</code></pre>
<p>The authoring machine has no Azure DevOps, so the pipeline is not run; the lesson only re-reads the file with js-yaml to be sure the indentation is right (a simulation that reads structure only, it does NOT run any step), plus shellcheck on the three scripts:</p>
<div class="out">azure-pipelines.yml: khoá cấp cao = trigger, pool, steps
  bước 1: checkout
  bước 2: Use Node 22
  bước 3: Install js-yaml
  bước 4: Lab 7 rules
  bước 5: Plan report
  bước 6: Milestone 7 card
moc7.yml: khoá cấp cao = topic, firstQuestion, signals, alerts, cost, backupDrill
moc7.example.yml: khoá cấp cao = topic, firstQuestion, signals, alerts, cost, backupDrill</div>
<div class="out">exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps) — on your machine you should see:</strong> on the first run the step "Lab 7 rules" is green if your <code>obs.mjs</code> is complete, and the step "Milestone 7 card" is RED if you have not filled <code>moc7.yml</code>. Done when: after filling the card and fixing, all steps are green. Seeing a step red at the right place is also a result: the pipeline is doing its job.</p></div>

<h3>Clean up and close Milestone 7</h3>
<pre><code class="language-bash">./lab-7-down.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: xoá cả resource group bằng một lệnh. KHÔNG dùng --no-wait: lệnh chờ tới khi xoá xong (thường vài phút), rồi mới kiểm (mong đợi: false).
set -euo pipefail
az group delete --name rg-labflow-lab7 --yes
az group exists --name rg-labflow-lab7</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the <code>az group delete</code> command waits until the deletion finishes (usually a few minutes, longer if there is an App Service plan; type nothing meanwhile), then the last command prints <code>false</code> (the resource group is gone). If you change the script to <code>--no-wait</code>, the delete runs in the background and <code>az group exists</code> may still print <code>true</code> for a while: that means it is not finished yet, not that the clean-up failed; repeat the command until it prints <code>false</code>. Done when: <code>az group delete</code> ends without error, <code>az group exists</code> returns <code>false</code>, and the next day Cost Management shows no resource of the lab still running. A resource group for the restore drill of 7.4 (if you did it separately) must also be removed with that lesson's command.</p></div>

<h3>Marking scheme (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How it is checked</th></tr></thead>
<tbody>
<tr><td><code>workspaceProblems</code> passes all its tests</td><td>2</td><td>workspace section of <code>check-obs.mjs</code> green</td></tr>
<tr><td><code>appInsightsProblems</code></td><td>1</td><td>appInsights section green</td></tr>
<tr><td><code>alertProblems</code> (the most rules)</td><td>2</td><td>alert section green</td></tr>
<tr><td><code>backupProblems</code></td><td>2</td><td>backup section green; 30/30 and 23 findings on <code>plan/</code></td></tr>
<tr><td>Part B: catch all three, fix to clean</td><td>1</td><td>two runs of <code>audit-live.mjs</code></td></tr>
<tr><td>Milestone 7: card passes, with a real measured number</td><td>1</td><td><code>check-moc7.mjs</code> + drill date</td></tr>
<tr><td>Clean-up + README naming what the checker cannot see</td><td>1</td><td><code>az group exists</code> = <code>false</code></td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add a fifth rule to <code>alertProblems</code>: two rules with the same scope, condition and severity but different names (they fire twice). Write the red test first, then the rule.</li>
<li>Write <code>cost-estimate.mjs</code>: from requests per day and the average size of one log line (two numbers you assume and state), estimate GB per day and compare with the cap — like the calculation in lesson 7.1.</li>
<li>Add a rule to <code>check-moc7.mjs</code>: the <code>runbook</code> must point to a file that exists in the folder.</li>
</ul>

<h3>Compared with cuongthai.com (one VPS + Compose + scripts) — and when you do not need this yet</h3>
<p>cuongthai.com today has a post-deploy gate (a smoke test that calls the core GET routes; a route that returns 404 makes the deploy count as broken; added after the incident of 02/07/2026) and a disk-cleanup job on a weekly schedule. Those are two genuinely useful "manual alerts", but both run only at deploy time or on a schedule; neither watches continuously. On 18/08/2026 the API was down with 502 for about seven minutes after an image was built from the wrong Dockerfile; the question of this lab is: <em>who found out first, you or the users?</em> The lesson does not claim whether a continuous alerting system exists today; you answer that for your own system.</p>
<p>When a VPS plus scripts is still enough: one operator, a few dozen users, no customer demanding traceability or a written recovery time — then an outside check (a ping that emails you) plus a database backup you have restored once is already better than many projects. Move to this chapter's machinery when several people share the on-call (you need action groups and permissions), when a customer demands response-time figures and RTO, or when logs live in many services you cannot SSH into one by one. Revisit <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">lesson 7.3</a> and the course <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</p>

<h3>How it is done at a company</h3>
<ul>
<li>Monitoring configuration lives in code (Bicep/Terraform, chapter 10) and is checked automatically like this lab's checker; nobody clicks in the portal and forgets.</li>
<li>Every resource in the resource group has owner, environment and cost tags; the workspace has a daily cap and the subscription budget has an alert.</li>
<li>Action groups point to an on-call group (not to personal emails); every severe alert has a runbook; incidents are written into a work item (traceability is something outsourcing customers often demand — see chapter 8).</li>
<li>In the first week an intern is often given Reader or Contributor on ONE resource group of the customer: read logs, read alerts, not yet edit action groups. Ask before pressing "Test notification" on a real on-call group.</li>
<li>Recovery time is recorded as the measured figure of a dated drill, with the name of who did it.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How do you know a web app on Azure is failing before users report it?"</strong> Sample: build a metric alert on Http5xx of the App Service, attach an action group that sends email or a webhook, have a runbook; test with a test notification. Follow-up: "why a 5-minute window and not 1 minute?" — 1 minute is fast but noisy on a single blip of errors (see the simulation in 7.3). Common mistake: saying only "turn on Application Insights" without saying who is told and through which channel.</p>
<p><strong>2 (intern/fresher). "What are diagnostic settings for?"</strong> Sample: they send a resource's platform logs (App Service, Key Vault…) to a workspace; without them the workspace is empty so KQL has nothing to ask. Follow-up: "do you see logs immediately after enabling?" — usually after a few minutes. Common mistake: thinking Azure sends every log to one place by itself.</p>
<p><strong>3 (1–2 years). "How do you prove a backup is usable?"</strong> Sample: restore it to a new place, time it, check a data fingerprint, record the measured time and date. Follow-up: "how do RPO and RTO differ, which one did you measure?" Common mistake: answering "I saw the job Completed" — that does not prove a restore.</p>
<p><strong>4 (3+ years). "Design monitoring for a two-service system with controlled cost."</strong> Sample: one workspace, diagnostic settings as code, workspace-based Application Insights with a distinct role name per service, sampling, a daily cap and a budget, alerts on symptoms (error rate guarded against low traffic) rather than causes, runbooks and scheduled restore drills. Follow-up: "what is the risk of a low daily cap?" — losing logs on the day of the incident. Common mistake: leaving everything at 100% with no cap.</p>

<h3>✅ Reference solution (read only after you've done it)</h3>
<p>The solution uses exactly the codes listed in the Requirements. Three spots are worth reading: the day-count helper uses <code>Date.UTC</code>; a <code>Map</code> counts role names so each duplicated name is reported once; and the <code>else if</code> on the cap makes the two cap codes mutually exclusive.</p>
<pre><code class="language-javascript">// obs.solution.mjs — LỜI GIẢI THAM KHẢO. Chỉ mở sau khi bạn đã tự làm obs.mjs.
export const REQUIRED_CATEGORY = { appservice: 'AppServiceHTTPLogs', keyvault: 'AuditEvent', postgres: 'PostgreSQLLogs' };

const dayAge = (today, d) =&gt; Math.round((Date.UTC(...today.split('-').map((x, i) =&gt; (i === 1 ? +x - 1 : +x))) - Date.UTC(...d.split('-').map((x, i) =&gt; (i === 1 ? +x - 1 : +x)))) / 86400000);

export function workspaceProblems(ws, resources) {
  const out = [];
  if (ws.dailyQuotaGb === undefined || ws.dailyQuotaGb === -1) out.push('NO_DAILY_CAP');
  else if (ws.dailyQuotaGb &gt; 0 &amp;&amp; ws.estimatedGbPerDay &gt; ws.dailyQuotaGb) out.push('CAP_BELOW_ESTIMATE');
  if (ws.retentionDays == null) out.push('RETENTION_NOT_SET');
  else if (ws.retentionDays &lt; 30) out.push('RETENTION_UNDER_30');
  for (const r of resources) {
    if (!r.diag) { out.push(&#96;NO_DIAG:&#36;{r.name}&#96;); continue; }
    if (r.diag.workspace !== ws.name) out.push(&#96;DIAG_WRONG_WORKSPACE:&#36;{r.name}&#96;);
    const need = REQUIRED_CATEGORY[r.kind];
    if (need &amp;&amp; !(r.diag.categories ?? []).includes(need)) out.push(&#96;MISSING_CATEGORY:&#36;{r.name}:&#36;{need}&#96;);
  }
  return out;
}

export function appInsightsProblems(apps) {
  const out = [];
  const seen = new Map();
  for (const a of apps) {
    if (a.workspaceBased !== true) out.push(&#96;NOT_WORKSPACE_BASED:&#36;{a.name}&#96;);
    if (!a.roleName) out.push(&#96;NO_ROLE:&#36;{a.name}&#96;);
    else seen.set(a.roleName, (seen.get(a.roleName) ?? 0) + 1);
    if (a.connectionStringSource === 'code') out.push(&#96;CONN_IN_CODE:&#36;{a.name}&#96;);
    const s = a.samplingPercentage;
    if (typeof s !== 'number' || !(s &gt; 0 &amp;&amp; s &lt;= 100)) out.push(&#96;SAMPLING_INVALID:&#36;{a.name}&#96;);
  }
  for (const [role, n] of seen) if (n &gt; 1) out.push(&#96;DUP_ROLE:&#36;{role}&#96;);
  return out;
}

export function alertProblems(alerts, actionGroups) {
  const out = [];
  const groups = new Map(actionGroups.map((g) =&gt; [g.name, g]));
  for (const a of alerts) {
    if (!Number.isInteger(a.severity) || a.severity &lt; 0 || a.severity &gt; 4) out.push(&#96;BAD_SEVERITY:&#36;{a.name}&#96;);
    if (!a.actionGroup) out.push(&#96;NO_ACTION_GROUP:&#36;{a.name}&#96;);
    else if (!groups.has(a.actionGroup)) out.push(&#96;UNKNOWN_ACTION_GROUP:&#36;{a.name}&#96;);
    if (Number.isInteger(a.severity) &amp;&amp; a.severity &lt;= 1 &amp;&amp; !a.runbook) out.push(&#96;NO_RUNBOOK:&#36;{a.name}&#96;);
    if (a.type === 'metric' &amp;&amp; a.windowMinutes &lt; 5) out.push(&#96;WINDOW_TOO_SHORT:&#36;{a.name}&#96;);
    if (a.type === 'log' &amp;&amp; a.usesRate &amp;&amp; !(a.minTraffic &gt; 0)) out.push(&#96;RATE_NO_MIN_TRAFFIC:&#36;{a.name}&#96;);
  }
  for (const g of actionGroups) {
    if (!g.receivers?.length) out.push(&#96;EMPTY_ACTION_GROUP:&#36;{g.name}&#96;);
    if ((g.receivers ?? []).some((r) =&gt; r.type === 'webhook' &amp;&amp; !String(r.url).startsWith('https://'))) out.push(&#96;WEBHOOK_NOT_HTTPS:&#36;{g.name}&#96;);
  }
  return out;
}

export function backupProblems(b) {
  const out = [];
  for (const a of b.assets) {
    if (!a.method) out.push(&#96;NO_BACKUP:&#36;{a.name}&#96;);
    if (a.lastBackup &amp;&amp; dayAge(b.today, a.lastBackup) &gt; b.maxAgeDays) out.push(&#96;BACKUP_STALE:&#36;{a.name}&#96;);
    if (a.lastDrill == null) out.push(&#96;NEVER_RESTORED:&#36;{a.name}&#96;);
    else if (dayAge(b.today, a.lastDrill) &gt; b.drillMaxAgeDays) out.push(&#96;DRILL_OLD:&#36;{a.name}&#96;);
    if (a.rtoMeasuredMin != null &amp;&amp; a.rtoMeasuredMin &gt; a.rtoTargetMin) out.push(&#96;RTO_OVER:&#36;{a.name}&#96;);
    if (a.resourceGroup === b.vaultResourceGroup) out.push(&#96;VAULT_SAME_RG:&#36;{a.name}&#96;);
  }
  return out;
}</code></pre>
<p>Test result (trimmed; each ✓ line is a rule proven to catch):</p>
<div class="out">workspaceProblems
  ✓ sạch
  ✓ không trần nạp
  ✓ trần thấp hơn ước tính
  ✓ giữ 14 ngày
  ✓ chưa đặt retention
  ✓ quên diagnostic
  ✓ gửi nhầm workspace
  ✓ thiếu loại log
appInsightsProblems
  ✓ sạch
  ✓ hai app cùng role
…</div>
<p>And the report on the draft <code>plan/</code>: twenty-three findings across all layers. Each line corresponds to one lesson of the chapter:</p>
<div class="out">workspace    NO_DAILY_CAP
workspace    RETENTION_UNDER_30
workspace    MISSING_CATEGORY:app-labflow-api:AppServiceHTTPLogs
workspace    NO_DIAG:kv-labflow
workspace    DIAG_WRONG_WORKSPACE:psql-labflow
appinsights  CONN_IN_CODE:labflow-api
appinsights  SAMPLING_INVALID:labflow-stock
appinsights  DUP_ROLE:labflow
alert        NO_RUNBOOK:alert-5xx
alert        WINDOW_TOO_SHORT:alert-5xx
alert        NO_ACTION_GROUP:alert-error-rate
alert        RATE_NO_MIN_TRAFFIC:alert-error-rate
alert        BAD_SEVERITY:alert-latency
alert        UNKNOWN_ACTION_GROUP:alert-latency
alert        WEBHOOK_NOT_HTTPS:ag-oncall
alert        EMPTY_ACTION_GROUP:ag-empty
backup       DRILL_OLD:PostgreSQL labflow
backup       RTO_OVER:PostgreSQL labflow
backup       VAULT_SAME_RG:PostgreSQL labflow
backup       NO_BACKUP:VM worker IoT
backup       NEVER_RESTORED:VM worker IoT
backup       BACKUP_STALE:Blob ảnh
backup       NEVER_RESTORED:Blob ảnh
23 phát hiện</div>
<p>The <code>plan.fixed/</code> folder after the hand fix, same set of rules:</p>
<div class="out">plan.fixed: sạch, không có phát hiện</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Workspace group (5 codes)</div><div class="lz-nsub">NO_DAILY_CAP, RETENTION_UNDER_30, MISSING_CATEGORY, NO_DIAG, DIAG_WRONG_WORKSPACE — logs do not arrive, or arrive at the wrong store. Lesson 7.1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">App Insights group (3 codes)</div><div class="lz-nsub">CONN_IN_CODE, SAMPLING_INVALID, DUP_ROLE — a secret in code, a bill hard to control, a map that merges two services into one. Lesson 7.2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alert group (8 lines)</div><div class="lz-nsub">NO_RUNBOOK, WINDOW_TOO_SHORT, NO_ACTION_GROUP, RATE_NO_MIN_TRAFFIC, BAD_SEVERITY, UNKNOWN_ACTION_GROUP, WEBHOOK_NOT_HTTPS, EMPTY_ACTION_GROUP — fires but nobody hears. Lesson 7.3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Backup group (7 lines)</div><div class="lz-nsub">DRILL_OLD, RTO_OVER, VAULT_SAME_RG, NO_BACKUP, NEVER_RESTORED (twice), BACKUP_STALE — a restore promise never checked. Lesson 7.4.</div></div></div>
</div>
<p>That adds up to exactly 23 lines on <code>plan/</code> (5 + 3 + 8 + 7). If your number differs, compare line by line with the report above.</p>

<h3>What if…?</h3>
<p><strong>What if</strong> you set a 1 GB cap while the real logs are 3 GB a day? The workspace stops accepting billable data when it hits the cap, and your log alerts go blind from the middle of the day — exactly when the incident happens. The code <code>CAP_BELOW_ESTIMATE</code> exists to catch this. <strong>What if</strong> both services set their role name to <code>labflow</code>? The application map merges them into one node and you cannot tell which service is slow. <strong>What if</strong> the checker is green yet the real alert still does not fire? The checker reads the <em>plan</em> or the rule's JSON; it does not know whether the email lands in spam or the webhook is blocked by a firewall; that is why you need the test notification and the restore drill.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>obs.mjs</code>, <code>check-obs.mjs</code> and the two plan folders; run <code>node check-obs.mjs ./obs.mjs</code> and note how many tests pass at the start.</li>
<li>Finish <code>workspaceProblems</code> only; run again and note how many tests pass.</li>
<li>Run <code>node report-plan.mjs ./obs.mjs plan</code>; count how many lines belong to the workspace group and compare with the Solution section.</li>
<li>Fill <code>moc7.yml</code> for your topic (no measured number needed yet) and run <code>check-moc7.mjs</code>; copy the errors it reports.</li>
</ol><p><strong>Done when:</strong> after step 2 the number of passing tests has grown by 7 (from 5 to 12 of 30; the workspace "clean" test already passed at the start, so the 8 workspace tests add only 7), and step 4 prints a list of concrete errors instead of a YAML syntax error.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Diagnostic settings</span><span class="v">The switch "send this resource's logs and metrics where"; off means an empty workspace.</span></div>
<div class="kv"><span class="k">Daily cap / quota</span><span class="v">The limit of GB of logs per day for a workspace; at the cap it stops accepting billable data.</span></div>
<div class="kv"><span class="k">Cloud role name</span><span class="v">The label of each service on the application map; identical names merge into one node.</span></div>
<div class="kv"><span class="k">Action group</span><span class="v">The list of people and jobs an alert calls: email, webhook, runbook.</span></div>
<div class="kv"><span class="k">Runbook</span><span class="v">Steps a person can follow at 2 a.m. without guessing.</span></div>
<div class="kv"><span class="k">RTO (recovery time objective)</span><span class="v">How long you accept the system being down; the lab compares it with a MEASURED number.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">A real restore to a new place, with timing and a data check.</span></div>
<div class="kv"><span class="k">Resource group</span><span class="v">The box of one project; delete the box and everything goes, so lab clean-up is one command.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The four lessons of chapter 7 stack into four layers: log store, each request, alerts, restore — if a lower layer breaks, the layers above go blind.</li>
<li>A silent checker is more dangerous than no checker: always keep a deliberately wrong test to prove the rule can catch.</li>
<li>An alert with no action group, a cap below the log volume, duplicated role names and an unrestored backup are four mistakes that stay quiet exactly when needed.</li>
<li>An RTO figure must be MEASURED from a real restore, with the date — not a hoped-for number.</li>
<li>Thresholds such as "30 days" or "5 minutes" are team rules; the lab picks them to practise, companies pick them by risk and cost.</li>
<li>Part B uses one dedicated resource group cleaned with one command; Milestone 7 is the card for your own topic.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Azure Monitor documentation</span><span class="lc-sub">Home page for metrics, logs, alerts and Application Insights; look up each flag here when the lab reports an error.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure service comparison</span><span class="lc-sub">Microsoft's official table: what CloudWatch maps to, what Backup maps to; use it when an interview asks "and on AWS?".</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI reference</span><span class="lc-sub">Flags and examples for every az command used in the lab; check it when your CLI version differs from the lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab và Mốc dự án 7</span>
<h2>Lab 7: viết bốn hàm để máy đọc kế hoạch giám sát và sao lưu của LabFlow rồi bắt lỗi trước khi hệ thống kêu</h2>
<p class="lead">Lab này gộp bốn bài của chương 7 (Azure Monitor và Log Analytics, Application Insights, cảnh báo, sao lưu và khôi phục) thành một việc giống tuần đầu đi làm: nhận bản nháp "LabFlow được giám sát thế nào", rồi viết bốn hàm kiểm để máy chỉ ra chỗ log không về kho, chỗ hai dịch vụ trùng tên trên bản đồ, chỗ cảnh báo kêu mà không ai nghe, chỗ sao lưu chưa từng được khôi phục. Phần A làm trên máy bạn, không cần tài khoản. Phần B dựng một workspace nhỏ trên tài khoản của bạn, cố ý đặt sai ba chỗ rồi để bộ kiểm bắt. Cuối cùng bạn nộp Mốc dự án 7: thẻ "hệ thống của tôi báo cho ai, bằng gì, và khôi phục mất bao lâu".</p>

<h3>Lộ trình tối thiểu — làm theo thứ tự này, đừng đọc hết trước</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép đủ tệp</span><span class="lz-d">Tạo các tệp trong mục "Danh sách đủ tệp" (bảng liệt kê mọi tệp; tất cả đều in sẵn trong bài). Phần A trước hết chỉ cần <code>obs.mjs</code>, <code>check-obs.mjs</code>, <code>plan/</code> và <code>plan.fixed/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phần A</span><span class="lz-d">Chạy <code>node check-obs.mjs ./obs.mjs</code>, sửa từng hàm tới khi xanh 30/30. Đây là lõi của lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần B, Mốc 7, Phần C</span><span class="lz-d">Chỉ sau khi Phần A xanh: kiểm đồ thật trên tài khoản của bạn, nộp thẻ Mốc 7, để pipeline chấm lại, rồi dọn.</span></div>
</div>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (công cụ, tài khoản, ngân sách, tổ chức Azure DevOps). Tệp ghi <strong>[đọc kỹ]</strong> là nơi bạn học; tệp ghi <strong>[chỉ chép]</strong> thì chép nguyên văn và chạy. Trong thư mục làm việc, chạy <code>npm init -y</code> và <code>npm install js-yaml@4</code> một lần (chỉ <code>check-moc7.mjs</code> cần), và sau khi tạo các script thì chạy <code>chmod +x lab-7*.sh</code> (macOS/Linux; trên Windows dùng Git Bash hoặc WSL).</p>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu số đo cảm biến). Sau bốn bài, nhóm có bản nháp <code>plan/observability.json</code>: một workspace, ba tài nguyên cần gửi log, hai dịch vụ gắn Application Insights, ba cảnh báo, hai action group và ba thứ cần sao lưu. Trưởng nhóm nhắn: "Tối nay anh bật chế độ trực. Anh không muốn đêm mai nhận cuộc gọi của khách rồi mới biết cảnh báo không gắn vào đâu. Em viết giúp anh bộ kiểm: máy đọc bản nháp và nói chỗ nào sẽ <em>im lặng đúng lúc cần nó kêu</em>."</p>
<p>Liên tưởng đời thường: trước khi giao ca bảo vệ, quản lý đi một vòng toà nhà với bản danh sách. Chuông báo cháy có gắn vào bảng trung tâm không? Camera tầng hầm có ghi vào đầu ghi không, hay chỉ là cái vỏ? Hai bảo vệ có cùng đeo một biển tên "Bảo vệ" nên không ai biết ai ở đâu? Tủ hồ sơ sao lưu có thật sự đã được mở ra thử chưa? Bạn viết bộ kiểm là đi vòng đó, nhưng để máy đi thay.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 — Khôi phục (7.4)</span><span class="lz-v">Hỏng rồi thì lấy lại được gì, mất bao lâu — bằng số ĐO, không bằng cảm giác. Hàm <code>backupProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Cảnh báo (7.3)</span><span class="lz-v">Alert rule, action group, runbook: ai biết trước khách. Hàm <code>alertProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Từng request (7.2)</span><span class="lz-v">Application Insights: request, dependency, exception, tên vai trò. Hàm <code>appInsightsProblems</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Kho log (7.1)</span><span class="lz-v">Workspace, diagnostic settings, retention, trần nạp. Hàm <code>workspaceProblems</code>.</span></div>
</div>
<p>Tầng dưới hỏng thì tầng trên mù: không có log về kho thì KQL của 7.2 trả về bảng trống, cảnh báo log của 7.3 không bao giờ kêu. Vì vậy hàm đầu tiên bạn viết kiểm tầng 1.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-5-lab-10">Cloud AWS — 10.5 Lab chương 10</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-10-3-alarms">10.3 Cảnh báo đáng có, gửi qua SNS</a>: bạn đã gom CloudWatch Logs, alarm và SNS thành lab và biết "cảnh báo không ai nghe" là lỗi có thật. Hôm nay làm lại với đồ của Azure; bài không dạy lại khái niệm, nó bắt bạn dùng những quy tắc <em>riêng của Azure</em> ở bốn bài trước.</p></div>

<h3>Bạn mang gì từ bốn bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở hàm</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1 Monitor và Log Analytics</a></td><td>Không bật diagnostic settings thì workspace trống. Workspace mặc định giữ 30 ngày và <code>--quota</code> mặc định -1 (không trần nạp). Trần đặt thấp hơn lượng log thật thì mất log đúng ngày có sự cố.</td><td><code>workspaceProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2 Application Insights</a></td><td>Hai dịch vụ cùng cloud role name thì hiện thành MỘT nút trên bản đồ. Chuỗi kết nối là cấu hình, không nằm trong mã. Lấy mẫu là tỉ lệ trong (0, 100].</td><td><code>appInsightsProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 Cảnh báo</a></td><td>Mức nghiêm trọng 0–4; rule không gắn action group thì kêu vào khoảng không; cảnh báo theo tỉ lệ phải chặn lúc ít traffic; webhook dùng HTTPS; runbook cho mức nặng.</td><td><code>alertProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 Backup và Site Recovery</a></td><td>Bản sao lưu chưa khôi phục thử là lời hứa chưa kiểm. Vault ở resource group riêng. Ghi số ĐO của buổi diễn tập, so với mục tiêu RTO.</td><td><code>backupProblems</code></td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<ul>
<li><strong>Chạy thật ở máy soạn (có khối output):</strong> <code>az … --help</code> của Azure CLI 2.93.0 (không đăng nhập), bốn hàm kiểm, phép thử, báo cáo, js-yaml đọc tệp YAML, shellcheck. Đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác về phiên bản và đường dẫn.</li>
<li><strong>Lệnh cho bạn gõ trên tài khoản của bạn (không có output trong bài):</strong> mọi lệnh <code>az</code> chạm Azure ở Phần B. Bài không biết ID subscription, tên tài nguyên hay JSON thật của bạn nên không bịa. Mỗi khối có ô "cần thấy" bằng lời và "Đạt khi".</li>
<li><strong>Dữ liệu mẫu do bài dựng:</strong> thư mục <code>live.sample-truoc/</code> và <code>live.sample-sau/</code> chứa JSON <em>do bài viết tay</em> theo hình dạng mà <code>az … show</code> thường trả; chúng KHÔNG phải output thật của <code>az</code>. Chúng chỉ để bạn thấy bộ kiểm hoạt động trước khi chạm tài khoản thật.</li>
</ul>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><code>workspaceProblems(ws, resources)</code>: bắt thiếu trần nạp, trần thấp hơn lượng log ước tính, retention chưa đặt hoặc dưới 30 ngày, tài nguyên không có diagnostic setting, gửi nhầm workspace, thiếu loại log bắt buộc (<code>AppServiceHTTPLogs</code> cho App Service, <code>AuditEvent</code> cho Key Vault, <code>PostgreSQLLogs</code> cho PostgreSQL).</li>
<li><code>appInsightsProblems(apps)</code>: bắt kiểu không dựa trên workspace, thiếu hoặc trùng role name, chuỗi kết nối nằm trong mã, lấy mẫu không hợp lệ.</li>
<li><code>alertProblems(alerts, actionGroups)</code>: bắt mức nghiêm trọng sai, không gắn hoặc gắn nhầm action group, mức 0–1 thiếu runbook, cảnh báo metric cửa sổ dưới 5 phút, cảnh báo tỉ lệ không chặn ít traffic, action group rỗng, webhook không HTTPS.</li>
<li><code>backupProblems(b)</code>: bắt thứ chưa có sao lưu, bản cuối quá cũ, chưa từng khôi phục, lần diễn tập quá cũ, thời gian đo vượt mục tiêu RTO, vault nằm cùng resource group với thứ nó bảo vệ.</li>
<li>Phần B: chạy <code>lab-7.sh</code> (cố ý sai ba chỗ), để <code>audit-live.mjs</code> bắt đủ ba, sửa bằng <code>lab-7-sua.sh</code>, bắt lại ra 0.</li>
<li>Mốc 7: thẻ <code>moc7.yml</code> cho đề tài của bạn qua <code>check-moc7.mjs</code>.</li>
<li>Dọn: <code>az group delete</code> resource group của lab.</li>
</ol>
<p>Lưu ý: các luật như "retention ≥ 30 ngày" hay "cửa sổ ≥ 5 phút" là <em>luật của lab</em> (đủ để luyện), không phải giới hạn cứng của Azure. Ở công ty, ngưỡng do nhóm quyết định.</p>

<h3>Các tệp của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p><strong>[đọc kỹ] <code>obs.mjs</code></strong> — mã khởi đầu. Bốn hàm trả về mảng mã lỗi; mảng rỗng nghĩa là sạch. Chỗ <code>[SỬA]</code> là việc của bạn. Mã được viết cho Node 22 trở lên.</p>
<pre><code class="language-javascript">// obs.mjs — KHỞI ĐẦU. Bốn hàm trả về MẢNG MÃ LỖI (mảng rỗng = sạch). Sửa chỗ [SỬA] cho tới khi check-obs.mjs xanh.
// Quy ước mã: CHU_HOA_GACH_DUOI, thêm ":tên" khi cần chỉ rõ vật nào, ví dụ NO_DIAG:kv-labflow.
export const REQUIRED_CATEGORY = { appservice: 'AppServiceHTTPLogs', keyvault: 'AuditEvent', postgres: 'PostgreSQLLogs' };

export function workspaceProblems(ws, resources) {
  const out = [];
  // [SỬA] 1) trần nạp: dailyQuotaGb === -1 (hoặc thiếu) ⇒ 'NO_DAILY_CAP'
  // [SỬA] 2) trần &gt; 0 mà estimatedGbPerDay lớn hơn trần ⇒ 'CAP_BELOW_ESTIMATE'
  // [SỬA] 3) retentionDays thiếu ⇒ 'RETENTION_NOT_SET'; &lt; 30 ⇒ 'RETENTION_UNDER_30'
  // [SỬA] 4) mỗi resource: không có r.diag ⇒ 'NO_DIAG:&lt;tên&gt;'; diag.workspace khác ws.name ⇒ 'DIAG_WRONG_WORKSPACE:&lt;tên&gt;';
  //         thiếu REQUIRED_CATEGORY[r.kind] trong diag.categories ⇒ 'MISSING_CATEGORY:&lt;tên&gt;:&lt;loại&gt;'
  return out;
}

export function appInsightsProblems(apps) {
  const out = [];
  // [SỬA] mỗi app: workspaceBased !== true ⇒ 'NOT_WORKSPACE_BASED:&lt;tên&gt;'; thiếu roleName ⇒ 'NO_ROLE:&lt;tên&gt;';
  //        connectionStringSource === 'code' ⇒ 'CONN_IN_CODE:&lt;tên&gt;'; samplingPercentage không phải số trong (0,100] ⇒ 'SAMPLING_INVALID:&lt;tên&gt;'
  // [SỬA] hai app trùng roleName ⇒ 'DUP_ROLE:&lt;roleName&gt;' (một mã cho mỗi roleName trùng)
  return out;
}

export function alertProblems(alerts, actionGroups) {
  const out = [];
  // [SỬA] mỗi alert: severity không phải số nguyên 0..4 ⇒ 'BAD_SEVERITY:&lt;tên&gt;'; thiếu actionGroup ⇒ 'NO_ACTION_GROUP:&lt;tên&gt;';
  //        actionGroup không có trong danh sách ⇒ 'UNKNOWN_ACTION_GROUP:&lt;tên&gt;'; severity ≤ 1 mà runbook rỗng ⇒ 'NO_RUNBOOK:&lt;tên&gt;';
  //        type 'metric' có windowMinutes &lt; 5 ⇒ 'WINDOW_TOO_SHORT:&lt;tên&gt;'; type 'log' có usesRate và minTraffic không &gt; 0 ⇒ 'RATE_NO_MIN_TRAFFIC:&lt;tên&gt;'
  // [SỬA] mỗi action group: receivers rỗng ⇒ 'EMPTY_ACTION_GROUP:&lt;tên&gt;'; webhook có url không bắt đầu bằng https:// ⇒ 'WEBHOOK_NOT_HTTPS:&lt;tên&gt;'
  return out;
}

export function backupProblems(b) {
  const out = [];
  // [SỬA] mỗi asset: method rỗng ⇒ 'NO_BACKUP:&lt;tên&gt;'; tuổi bản cuối (ngày, so với b.today) &gt; b.maxAgeDays ⇒ 'BACKUP_STALE:&lt;tên&gt;';
  //        lastDrill null ⇒ 'NEVER_RESTORED:&lt;tên&gt;'; ngược lại tuổi lastDrill &gt; b.drillMaxAgeDays ⇒ 'DRILL_OLD:&lt;tên&gt;';
  //        rtoMeasuredMin &gt; rtoTargetMin ⇒ 'RTO_OVER:&lt;tên&gt;'; resourceGroup === b.vaultResourceGroup ⇒ 'VAULT_SAME_RG:&lt;tên&gt;'
  return out;
}</code></pre>
<p><strong>[đọc kỹ] <code>plan/observability.json</code></strong> — bản nháp có chủ ý chứa lỗi. Đọc nó trước khi viết hàm: bạn tự tìm được bao nhiêu chỗ sai bằng mắt?</p>
<pre><code class="language-json">{
  "workspace": { "name": "law-labflow", "retentionDays": 14, "dailyQuotaGb": -1, "estimatedGbPerDay": 0.8 },
  "resources": [
    { "name": "app-labflow-api", "kind": "appservice", "diag": { "workspace": "law-labflow", "categories": ["AppServiceConsoleLogs"] } },
    { "name": "kv-labflow", "kind": "keyvault", "diag": null },
    { "name": "psql-labflow", "kind": "postgres", "diag": { "workspace": "law-labflow-OLD", "categories": ["PostgreSQLLogs"] } }
  ],
  "apps": [
    { "name": "labflow-api", "roleName": "labflow", "workspaceBased": true, "connectionStringSource": "code", "samplingPercentage": 100 },
    { "name": "labflow-stock", "roleName": "labflow", "workspaceBased": true, "connectionStringSource": "appsetting" }
  ],
  "actionGroups": [
    { "name": "ag-oncall", "receivers": [{ "type": "email", "to": "oncall@example.invalid" }, { "type": "webhook", "url": "http://chat.example.invalid/hook" }] },
    { "name": "ag-empty", "receivers": [] }
  ],
  "alerts": [
    { "name": "alert-5xx", "type": "metric", "severity": 1, "windowMinutes": 1, "frequencyMinutes": 1, "actionGroup": "ag-oncall", "runbook": "" },
    { "name": "alert-error-rate", "type": "log", "severity": 2, "windowMinutes": 5, "frequencyMinutes": 5, "usesRate": true, "minTraffic": 0, "actionGroup": null, "runbook": "runbook-5xx.yml" },
    { "name": "alert-latency", "type": "metric", "severity": 7, "windowMinutes": 5, "frequencyMinutes": 1, "actionGroup": "ag-khong-co", "runbook": "runbook-5xx.yml" }
  ],
  "backups": {
    "today": "2026-12-10", "maxAgeDays": 2, "drillMaxAgeDays": 90, "vaultResourceGroup": "rg-labflow-prod",
    "assets": [
      { "name": "PostgreSQL labflow", "method": "PITR + sao lưu tự động", "resourceGroup": "rg-labflow-prod", "lastBackup": "2026-12-10", "lastDrill": "2026-08-01", "rtoTargetMin": 60, "rtoMeasuredMin": 95 },
      { "name": "VM worker IoT", "method": null, "resourceGroup": "rg-labflow-iot", "lastBackup": null, "lastDrill": null, "rtoTargetMin": 120, "rtoMeasuredMin": null },
      { "name": "Blob ảnh", "method": "soft delete + ZRS", "resourceGroup": "rg-labflow-data", "lastBackup": "2026-12-04", "lastDrill": null, "rtoTargetMin": 30, "rtoMeasuredMin": null }
    ]
  }
}</code></pre>
<h3>Danh sách đủ tệp phải có trong thư mục làm việc</h3>
<p>Mọi tệp bên dưới đều được <strong>in nguyên văn ngay trong bài</strong> (mục này và các mục Phần B, Mốc 7, Phần C), nên bạn không cần tải ở đâu cả: tạo tệp cùng tên, dán nội dung vào. Đánh dấu <strong>[đọc kỹ]</strong> là tệp bạn học và sửa; <strong>[chỉ chép]</strong> là chép nguyên văn rồi chạy, không cần hiểu từng dòng.</p>
<table><thead><tr><th>Tệp</th><th>Loại</th><th>Dùng ở</th></tr></thead><tbody>
<tr><td><code>obs.mjs</code>, <code>plan/observability.json</code></td><td>[đọc kỹ]</td><td>Phần A (bạn sửa <code>obs.mjs</code>)</td></tr>
<tr><td><code>check-obs.mjs</code>, <code>report-plan.mjs</code>, <code>plan.fixed/observability.json</code></td><td>[chỉ chép]</td><td>Phần A: chấm 30 phép thử, in báo cáo</td></tr>
<tr><td><code>lab-7.sh</code>, <code>lab-7-sua.sh</code>, <code>lab-7-down.sh</code></td><td>[đọc kỹ]</td><td>Phần B và dọn dẹp</td></tr>
<tr><td><code>audit-live.mjs</code></td><td>[chỉ chép], trừ lớp ánh xạ ở đầu tệp: [đọc kỹ]</td><td>Phần B: đọc JSON thật của <code>az</code></td></tr>
<tr><td><code>live.sample-truoc/</code>, <code>live.sample-sau/</code> (6 tệp JSON)</td><td>[chỉ chép], tuỳ chọn</td><td>Phần B: chỉ để xem bộ kiểm chạy trước khi chạm tài khoản thật; bỏ qua được</td></tr>
<tr><td><code>moc7.yml</code>, <code>check-moc7.mjs</code>, <code>moc7.example.yml</code></td><td><code>moc7.yml</code> [đọc kỹ, bạn điền]; hai tệp kia [chỉ chép]</td><td>Mốc dự án 7</td></tr>
<tr><td><code>azure-pipelines.yml</code></td><td>[đọc kỹ]</td><td>Phần C</td></tr>
<tr><td><code>obs.solution.mjs</code></td><td>[đọc kỹ] sau khi tự làm</td><td>Lời giải; cũng là hàm để chạy thử bộ kiểm trên dữ liệu mẫu</td></tr>
</tbody></table>
<p><strong>[chỉ chép] <code>check-obs.mjs</code></strong> — 30 phép thử, mỗi phép gọi hàm của bạn với một mẩu dữ liệu nhỏ.</p>
<pre><code class="language-javascript">// check-obs.mjs &lt;tệp-hàm&gt; — phép thử cho bốn hàm. Ví dụ: node check-obs.mjs ./obs.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const m = await import(pathToFileURL(resolve(process.argv[2] ?? './obs.mjs')).href);
const plan = (d) =&gt; JSON.parse(readFileSync(new URL(&#96;./&#36;{d}/observability.json&#96;, import.meta.url), 'utf8'));
let pass = 0, fail = 0;
const same = (a, b) =&gt; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const t = (name, got, want) =&gt; {
  if (same(got, want)) { pass++; console.log(&#96;  ✓ &#36;{name}&#96;); }
  else { fail++; console.log(&#96;  ✗ &#36;{name}&#92;n      cần : &#36;{JSON.stringify(want)}&#92;n      được: &#36;{JSON.stringify(got)}&#96;); }
};
const ws = { name: 'law', retentionDays: 30, dailyQuotaGb: 1, estimatedGbPerDay: 0.5 };
const okRes = { name: 'app', kind: 'appservice', diag: { workspace: 'law', categories: ['AppServiceHTTPLogs'] } };
console.log('workspaceProblems');
t('sạch', m.workspaceProblems(ws, [okRes]), []);
t('không trần nạp', m.workspaceProblems({ ...ws, dailyQuotaGb: -1 }, [okRes]), ['NO_DAILY_CAP']);
t('trần thấp hơn ước tính', m.workspaceProblems({ ...ws, dailyQuotaGb: 0.3 }, [okRes]), ['CAP_BELOW_ESTIMATE']);
t('giữ 14 ngày', m.workspaceProblems({ ...ws, retentionDays: 14 }, [okRes]), ['RETENTION_UNDER_30']);
t('chưa đặt retention', m.workspaceProblems({ ...ws, retentionDays: null }, [okRes]), ['RETENTION_NOT_SET']);
t('quên diagnostic', m.workspaceProblems(ws, [{ ...okRes, diag: null }]), ['NO_DIAG:app']);
t('gửi nhầm workspace', m.workspaceProblems(ws, [{ ...okRes, diag: { workspace: 'khac', categories: ['AppServiceHTTPLogs'] } }]), ['DIAG_WRONG_WORKSPACE:app']);
t('thiếu loại log', m.workspaceProblems(ws, [{ ...okRes, diag: { workspace: 'law', categories: ['AppServiceConsoleLogs'] } }]), ['MISSING_CATEGORY:app:AppServiceHTTPLogs']);
console.log('appInsightsProblems');
const ap = { name: 'a', roleName: 'a', workspaceBased: true, connectionStringSource: 'appsetting', samplingPercentage: 50 };
t('sạch', m.appInsightsProblems([ap]), []);
t('hai app cùng role', m.appInsightsProblems([ap, { ...ap, name: 'b' }]), ['DUP_ROLE:a']);
t('chuỗi kết nối trong mã', m.appInsightsProblems([{ ...ap, connectionStringSource: 'code' }]), ['CONN_IN_CODE:a']);
t('lấy mẫu thiếu hoặc 0', m.appInsightsProblems([{ ...ap, samplingPercentage: 0 }, { ...ap, name: 'b', roleName: 'b', samplingPercentage: undefined }]), ['SAMPLING_INVALID:a', 'SAMPLING_INVALID:b']);
t('kiểu cũ + thiếu role', m.appInsightsProblems([{ ...ap, workspaceBased: false, roleName: '' }]), ['NOT_WORKSPACE_BASED:a', 'NO_ROLE:a']);
console.log('alertProblems');
const ag = [{ name: 'g', receivers: [{ type: 'email', to: 'x' }] }];
const al = { name: 'r', type: 'metric', severity: 2, windowMinutes: 5, actionGroup: 'g', runbook: '' };
t('sạch', m.alertProblems([al], ag), []);
t('mức 7', m.alertProblems([{ ...al, severity: 7 }], ag), ['BAD_SEVERITY:r']);
t('không action group', m.alertProblems([{ ...al, actionGroup: null }], ag), ['NO_ACTION_GROUP:r']);
t('action group không tồn tại', m.alertProblems([{ ...al, actionGroup: 'z' }], ag), ['UNKNOWN_ACTION_GROUP:r']);
t('mức 1 thiếu runbook', m.alertProblems([{ ...al, severity: 1 }], ag), ['NO_RUNBOOK:r']);
t('cửa sổ 1 phút', m.alertProblems([{ ...al, windowMinutes: 1 }], ag), ['WINDOW_TOO_SHORT:r']);
t('tỉ lệ không chặn ít traffic', m.alertProblems([{ ...al, type: 'log', usesRate: true, minTraffic: 0 }], ag), ['RATE_NO_MIN_TRAFFIC:r']);
t('nhóm rỗng + webhook http', m.alertProblems([al], [{ name: 'e', receivers: [] }, { name: 'h', receivers: [{ type: 'webhook', url: 'http://x' }] }, ...ag]), ['EMPTY_ACTION_GROUP:e', 'WEBHOOK_NOT_HTTPS:h']);
console.log('backupProblems');
const bk = { today: '2026-12-10', maxAgeDays: 2, drillMaxAgeDays: 90, vaultResourceGroup: 'rg-v', assets: [] };
const as = { name: 'x', method: 'm', resourceGroup: 'rg-d', lastBackup: '2026-12-10', lastDrill: '2026-12-01', rtoTargetMin: 60, rtoMeasuredMin: 30 };
t('sạch', m.backupProblems({ ...bk, assets: [as] }), []);
t('chưa có sao lưu', m.backupProblems({ ...bk, assets: [{ ...as, method: null, lastBackup: null }] }), ['NO_BACKUP:x']);
t('bản cuối cũ 5 ngày', m.backupProblems({ ...bk, assets: [{ ...as, lastBackup: '2026-12-05' }] }), ['BACKUP_STALE:x']);
t('chưa từng khôi phục', m.backupProblems({ ...bk, assets: [{ ...as, lastDrill: null, rtoMeasuredMin: null }] }), ['NEVER_RESTORED:x']);
t('diễn tập cũ', m.backupProblems({ ...bk, assets: [{ ...as, lastDrill: '2026-06-01' }] }), ['DRILL_OLD:x']);
t('đo lâu hơn mục tiêu', m.backupProblems({ ...bk, assets: [{ ...as, rtoMeasuredMin: 95 }] }), ['RTO_OVER:x']);
t('vault cùng nhóm', m.backupProblems({ ...bk, assets: [{ ...as, resourceGroup: 'rg-v' }] }), ['VAULT_SAME_RG:x']);
console.log('kế hoạch thật');
const all = (p) =&gt; [...m.workspaceProblems(p.workspace, p.resources), ...m.appInsightsProblems(p.apps), ...m.alertProblems(p.alerts, p.actionGroups), ...m.backupProblems(p.backups)];
t('plan/ (bản nháp) có đúng 23 phát hiện', all(plan('plan')).length === 23 ? [] : ['sai số lượng'], []);
t('plan.fixed/ sạch', all(plan('plan.fixed')), []);
console.log(&#96;&#92;n&#36;{pass}/&#36;{pass + fail} phép thử đạt&#96;);
process.exit(fail ? 1 : 0);</code></pre>
<p><strong>[chỉ chép] <code>report-plan.mjs</code></strong> — in từng phát hiện của một thư mục kế hoạch.</p>
<pre><code class="language-javascript">// report-plan.mjs &lt;tệp-hàm&gt; &lt;thư-mục-plan&gt; — in từng phát hiện của một kế hoạch.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , fn = './obs.solution.mjs', dir = 'plan'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const p = JSON.parse(readFileSync(&#96;&#36;{dir}/observability.json&#96;, 'utf8'));
const rows = [
  ...m.workspaceProblems(p.workspace, p.resources).map((c) =&gt; ['workspace', c]),
  ...m.appInsightsProblems(p.apps).map((c) =&gt; ['appinsights', c]),
  ...m.alertProblems(p.alerts, p.actionGroups).map((c) =&gt; ['alert', c]),
  ...m.backupProblems(p.backups).map((c) =&gt; ['backup', c]),
];
if (!rows.length) console.log(&#96;&#36;{dir}: sạch, không có phát hiện&#96;);
else { rows.forEach(([w, c]) =&gt; console.log(&#96;&#36;{w.padEnd(12)} &#36;{c}&#96;)); console.log(&#96;&#36;{rows.length} phát hiện&#96;); }
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>[chỉ chép] <code>plan.fixed/observability.json</code></strong> — bản đã sửa, phải ra sạch.</p>
<pre><code class="language-json">{
  "workspace": {
    "name": "law-labflow",
    "retentionDays": 30,
    "dailyQuotaGb": 1,
    "estimatedGbPerDay": 0.8
  },
  "resources": [
    {
      "name": "app-labflow-api",
      "kind": "appservice",
      "diag": {
        "workspace": "law-labflow",
        "categories": [
          "AppServiceHTTPLogs",
          "AppServiceConsoleLogs"
        ]
      }
    },
    {
      "name": "kv-labflow",
      "kind": "keyvault",
      "diag": {
        "workspace": "law-labflow",
        "categories": [
          "AuditEvent"
        ]
      }
    },
    {
      "name": "psql-labflow",
      "kind": "postgres",
      "diag": {
        "workspace": "law-labflow",
        "categories": [
          "PostgreSQLLogs"
        ]
      }
    }
  ],
  "apps": [
    {
      "name": "labflow-api",
      "roleName": "labflow-api",
      "workspaceBased": true,
      "connectionStringSource": "appsetting",
      "samplingPercentage": 100
    },
    {
      "name": "labflow-stock",
      "roleName": "labflow-stock",
      "workspaceBased": true,
      "connectionStringSource": "appsetting",
      "samplingPercentage": 50
    }
  ],
  "actionGroups": [
    {
      "name": "ag-oncall",
      "receivers": [
        {
          "type": "email",
          "to": "oncall@example.invalid"
        },
        {
          "type": "webhook",
          "url": "https://chat.example.invalid/hook"
        }
      ]
    }
  ],
  "alerts": [
    {
      "name": "alert-5xx",
      "type": "metric",
      "severity": 1,
      "windowMinutes": 5,
      "frequencyMinutes": 1,
      "actionGroup": "ag-oncall",
      "runbook": "runbook-5xx.yml"
    },
    {
      "name": "alert-error-rate",
      "type": "log",
      "severity": 2,
      "windowMinutes": 5,
      "frequencyMinutes": 5,
      "usesRate": true,
      "minTraffic": 20,
      "actionGroup": "ag-oncall",
      "runbook": "runbook-5xx.yml"
    },
    {
      "name": "alert-latency",
      "type": "metric",
      "severity": 3,
      "windowMinutes": 5,
      "frequencyMinutes": 1,
      "actionGroup": "ag-oncall",
      "runbook": ""
    }
  ],
  "backups": {
    "today": "2026-12-10",
    "maxAgeDays": 2,
    "drillMaxAgeDays": 90,
    "vaultResourceGroup": "rg-labflow-prod",
    "assets": [
      {
        "name": "PostgreSQL labflow",
        "method": "PITR + sao lưu tự động",
        "resourceGroup": "rg-labflow-data",
        "lastBackup": "2026-12-10",
        "lastDrill": "2026-11-20",
        "rtoTargetMin": 60,
        "rtoMeasuredMin": 42
      },
      {
        "name": "VM worker IoT",
        "method": "Azure Backup (chính sách VM)",
        "resourceGroup": "rg-labflow-iot",
        "lastBackup": "2026-12-10",
        "lastDrill": "2026-11-25",
        "rtoTargetMin": 120,
        "rtoMeasuredMin": 70
      },
      {
        "name": "Blob ảnh",
        "method": "soft delete + ZRS",
        "resourceGroup": "rg-labflow-data",
        "lastBackup": "2026-12-10",
        "lastDrill": "2026-10-20",
        "rtoTargetMin": 30,
        "rtoMeasuredMin": 12
      }
    ]
  }
}</code></pre>
<p><strong>[chỉ chép] <code>audit-live.mjs</code></strong> — dùng ở Phần B. Phần giữa hai dòng comment <code>lớp ánh xạ</code> là nơi bạn có thể phải sửa tên trường.</p>
<pre><code class="language-javascript">// audit-live.mjs [thư-mục=live] [tệp-hàm=./obs.solution.mjs] — đọc JSON thô của az, ánh xạ về dạng kế hoạch, dùng lại hàm của bạn.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , dir = 'live', fn = './obs.solution.mjs'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const mins = (iso) =&gt; { const r = /^PT(?:(&#92;d+)H)?(?:(&#92;d+)M)?$/.exec(iso ?? ''); return r ? (+(r[1] ?? 0)) * 60 + (+(r[2] ?? 0)) : NaN; };
const rows = [];
const add = (what, codes) =&gt; codes.forEach((c) =&gt; rows.push(&#96;&#36;{what.padEnd(9)} &#36;{c}&#96;));
// --- lớp ánh xạ (dễ vỡ nhất): tên trường theo JSON của az; nếu bản az của bạn khác, sửa các dòng này ---
if (existsSync(&#96;&#36;{dir}/workspace.raw.json&#96;)) {
  const w = j('workspace.raw.json');
  const res = [];
  if (existsSync(&#96;&#36;{dir}/diag.raw.json&#96;)) {
    const d = j('diag.raw.json');
    res.push({ name: 'app', kind: 'appservice', diag: { workspace: w.name, categories: (d.logs ?? []).filter((l) =&gt; l.enabled).map((l) =&gt; l.category) } });
  }
  add('workspace', m.workspaceProblems({ name: w.name, retentionDays: w.retentionInDays, dailyQuotaGb: w.workspaceCapping?.dailyQuotaGb, estimatedGbPerDay: 0.1 }, res));
}
if (existsSync(&#96;&#36;{dir}/alert.raw.json&#96;)) {
  const a = j('alert.raw.json');
  add('alert', m.alertProblems([{ name: a.name, type: 'metric', severity: a.severity, windowMinutes: mins(a.windowSize), actionGroup: a.actions?.[0]?.actionGroupId ? 'ag' : null, runbook: 'runbook-5xx.yml' }], [{ name: 'ag', receivers: [{ type: 'email' }] }]));
}
// --- hết lớp ánh xạ ---
if (!rows.length) console.log('sạch: không phát hiện nào');
else { rows.forEach((r) =&gt; console.log(r)); console.log(&#96;&#36;{rows.length} phát hiện&#96;); }
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>[chỉ chép] <code>check-moc7.mjs</code></strong> — bộ kiểm thẻ Mốc 7, dùng ở mục Mốc dự án 7.</p>
<pre><code class="language-javascript">// check-moc7.mjs &lt;thẻ.yml&gt; — kiểm thẻ Mốc 7. Mã thoát 1 nếu còn lỗi.
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(readFileSync(process.argv[2] ?? 'moc7.yml', 'utf8')) ?? {};
const e = [];
const need = (ok, msg) =&gt; { if (!ok) e.push(msg); };
need(typeof c.topic === 'string' &amp;&amp; c.topic.trim(), 'topic: chưa điền đề tài');
need(typeof c.firstQuestion === 'string' &amp;&amp; c.firstQuestion.trim().length &gt;= 20, 'firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà hệ thống phải trả lời được');
const s = Array.isArray(c.signals) ? c.signals : [];
need(s.length &gt;= 3, &#96;signals: cần ≥ 3 phép đo, đang có &#36;{s.length}&#96;);
need(s.some((x) =&gt; x.source === 'metric') &amp;&amp; s.some((x) =&gt; x.source === 'log'), 'signals: cần ít nhất một metric VÀ một log');
s.forEach((x, i) =&gt; need(x.why &amp;&amp; String(x.why).trim(), &#96;signals[&#36;{i}] (&#36;{x.name}): thiếu "why"&#96;));
need(new Set(s.map((x) =&gt; x.where)).size === s.length, 'signals: hai phép đo trùng "where"');
const a = Array.isArray(c.alerts) ? c.alerts : [];
need(a.length &gt;= 1, 'alerts: cần ≥ 1 cảnh báo');
a.forEach((x) =&gt; {
  need(Number.isInteger(x.severity) &amp;&amp; x.severity &gt;= 0 &amp;&amp; x.severity &lt;= 4, &#96;&#36;{x.name}: severity phải 0..4&#96;);
  need(x.windowMinutes &gt;= 5, &#96;&#36;{x.name}: windowMinutes &lt; 5 (lab coi là quá ồn)&#96;);
  need(x.actionGroup, &#96;&#36;{x.name}: thiếu actionGroup&#96;);
  need(x.runbook, &#96;&#36;{x.name}: thiếu runbook&#96;);
});
need(c.cost?.dailyQuotaGb &gt; 0, 'cost.dailyQuotaGb: phải đặt trần &gt; 0');
need(c.cost?.dailyQuotaGb &gt;= c.cost?.estimatedGbPerDay, 'cost: trần nạp thấp hơn ước tính — sẽ mất log đúng ngày sự cố');
const d = c.backupDrill ?? {};
need(d.asset, 'backupDrill.asset: chưa chọn thứ cần khôi phục');
need(typeof d.rtoMeasuredMin === 'number', 'backupDrill.rtoMeasuredMin: chưa có số ĐO thật (chưa diễn tập)');
need(typeof d.rtoMeasuredMin !== 'number' || d.rtoMeasuredMin &lt;= d.rtoTargetMin, 'backupDrill: thời gian đo vượt mục tiêu');
if (e.length) { e.forEach((m) =&gt; console.log('✗ ' + m)); console.log(&#96;&#36;{e.length} lỗi&#96;); process.exit(1); }
console.log('✓ thẻ Mốc 7 đạt');</code></pre>
<p><strong>[đọc kỹ, bạn điền] <code>moc7.yml</code></strong> — thẻ rỗng để bạn điền cho đề tài của mình (thẻ mẫu <code>moc7.example.yml</code> nằm ở mục Mốc 7).</p>
<pre><code class="language-yaml"># Thẻ Mốc 7 — điền cho đề tài CỦA BẠN. Chạy: node check-moc7.mjs moc7.yml
topic: ""
firstQuestion: ""
signals: []
alerts: []
cost:
  estimatedGbPerDay: 0
  dailyQuotaGb: -1
backupDrill:
  asset: ""
  rtoTargetMin: 0
  rtoMeasuredMin: null
  date: null</code></pre>
<p><strong>[chỉ chép, tuỳ chọn] dữ liệu mẫu</strong> — sáu tệp JSON <em>do bài viết tay</em> (không phải output thật của <code>az</code>). Chỉ cần nếu bạn muốn chạy lệnh mẫu ở Phần B. Lệnh đó dùng <code>obs.solution.mjs</code> (mục Lời giải), nên nếu muốn tự làm trước thì bỏ qua.</p>
<p><code>live.sample-truoc/workspace.raw.json</code></p>
<pre><code class="language-json">{ "name": "law-labflow-lab", "retentionInDays": 30, "workspaceCapping": { "dailyQuotaGb": -1.0 } }</code></pre>
<p><code>live.sample-truoc/diag.raw.json</code></p>
<pre><code class="language-json">{ "name": "to-law", "workspaceId": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-lab7/providers/Microsoft.OperationalInsights/workspaces/law-labflow-lab", "logs": [ { "category": "AppServiceConsoleLogs", "enabled": true }, { "category": "AppServiceHTTPLogs", "enabled": false } ] }</code></pre>
<p><code>live.sample-truoc/alert.raw.json</code></p>
<pre><code class="language-json">{ "name": "alert-labflow-5xx", "severity": 1, "windowSize": "PT5M", "evaluationFrequency": "PT1M", "actions": [] }</code></pre>
<p><code>live.sample-sau/workspace.raw.json</code></p>
<pre><code class="language-json">{ "name": "law-labflow-lab", "retentionInDays": 30, "workspaceCapping": { "dailyQuotaGb": 1.0 } }</code></pre>
<p><code>live.sample-sau/diag.raw.json</code></p>
<pre><code class="language-json">{ "name": "to-law", "workspaceId": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-lab7/providers/Microsoft.OperationalInsights/workspaces/law-labflow-lab", "logs": [ { "category": "AppServiceConsoleLogs", "enabled": true }, { "category": "AppServiceHTTPLogs", "enabled": true } ] }</code></pre>
<p><code>live.sample-sau/alert.raw.json</code></p>
<pre><code class="language-json">{ "name": "alert-labflow-5xx", "severity": 1, "windowSize": "PT5M", "evaluationFrequency": "PT1M", "actions": [ { "actionGroupId": "/subscriptions/00000000-0000-0000-0000-000000000000/resourceGroups/rg-labflow-lab7/providers/microsoft.insights/actionGroups/ag-labflow-oncall" } ] }</code></pre>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Chạy phép thử với mã khởi đầu. Hàm chưa viết trả về mảng rỗng, nên chỉ những phép thử "sạch" đạt:</p>
<pre><code class="language-bash">node check-obs.mjs ./obs.mjs</code></pre>
<div class="out">workspaceProblems
  ✓ sạch
  ✗ không trần nạp
      cần : ["NO_DAILY_CAP"]
      được: []
  ✗ trần thấp hơn ước tính
      cần : ["CAP_BELOW_ESTIMATE"]
      được: []
  ✗ giữ 14 ngày
      cần : ["RETENTION_UNDER_30"]
      được: []
  ✗ chưa đặt retention
      cần : ["RETENTION_NOT_SET"]
      được: []
…</div>
<p>Điều đáng chú ý hơn là phép thử cuối. Hãy cho báo cáo chạy với mã khởi đầu trên bản nháp có ít nhất hai mươi lỗi:</p>
<pre><code class="language-bash">node report-plan.mjs ./obs.mjs plan</code></pre>
<div class="out">plan: sạch, không có phát hiện</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "sạch" không có nghĩa là an toàn.</strong> Bộ kiểm chưa viết, hoặc viết thiếu, vẫn in "sạch". Một công cụ kiểm im lặng còn nguy hiểm hơn không có công cụ vì nó cho bạn cảm giác đã kiểm. Cách tránh: mỗi luật có một phép thử CỐ Ý SAI (như 30 phép của <code>check-obs.mjs</code>) để chứng minh luật có bắt được; thấy nó đỏ thì mới tin khi nó xanh.</p></div>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p><strong>Bậc 1 (hướng nghĩ).</strong> Mỗi hàm là một vòng lặp: duyệt từng phần tử, với mỗi luật kiểm một điều kiện, đúng thì đẩy một mã vào <code>out</code>. Đừng cố viết hết một lần: sửa một luật, chạy phép thử, thấy một dòng ✗ chuyển ✓, rồi sang luật sau.</p>
<p><strong>Bậc 2 (cấu trúc).</strong> Với <code>workspaceProblems</code>: luật trần nạp và retention chỉ đọc <code>ws</code>; luật diagnostic duyệt <code>resources</code> và tra <code>REQUIRED_CATEGORY[r.kind]</code>. Với <code>appInsightsProblems</code>: dùng một <code>Map</code> đếm số lần mỗi <code>roleName</code> xuất hiện, rồi sau vòng lặp mới báo trùng — mỗi tên trùng chỉ một mã. Với <code>alertProblems</code>: dựng sẵn <code>Map</code> từ tên action group sang đối tượng để tra "có tồn tại không". Với <code>backupProblems</code>: viết một hàm tính số ngày giữa hai ngày dạng <code>YYYY-MM-DD</code> bằng <code>Date.UTC</code> để khỏi sai vì múi giờ.</p>
<p><strong>Bậc 3 (gần lời giải).</strong> Hai chỗ hay sai: (a) <code>dailyQuotaGb</code> bằng <code>-1</code> là "không trần", còn trần dương mà nhỏ hơn <code>estimatedGbPerDay</code> là "trần quá thấp" — hai mã khác nhau, không được báo cả hai cùng lúc; (b) <code>lastDrill</code> bằng <code>null</code> là <code>NEVER_RESTORED</code>, còn có ngày nhưng quá 90 ngày là <code>DRILL_OLD</code> — loại trừ nhau.</p>

<h3>Chạy thật để CLI tự nói những điều lab dựa vào</h3>
<p>Trước khi chạm tài khoản, hỏi thẳng Azure CLI các cờ mà Phần B sẽ dùng. Không đăng nhập, không gọi mạng: chỉ đọc phần trợ giúp.</p>
<pre><code class="language-bash">AZURE_CONFIG_DIR=./tmp-azure az monitor log-analytics workspace update --help</code></pre>
<div class="out">az version → 2.93.0

$ az monitor log-analytics workspace update --help
  --quota : The workspace daily quota for ingestion in gigabytes. The
  --retention-time : The workspace data retention in days. Allowed values are

$ az monitor log-analytics workspace show --help
  --name --workspace-name -n : Name of the Log Analytics Workspace.
  --resource-group -g : Name of resource group. You can configure the default group using
…</div>
<p>Đọc ra: <code>--quota</code> là trần nạp mỗi ngày tính bằng gigabyte, nằm ngay ở lệnh <code>update</code> nên sửa được sau khi tạo; <code>metrics alert update</code> có <code>--add-action</code> nên gắn được action group vào rule đã có; <code>diagnostic-settings create</code> có <code>--logs</code> nhận danh sách loại log dạng JSON. Đây là ba cờ Phần B dùng để SỬA. Phần còn lại của output (các nhóm lệnh khác) nằm trong tệp <code>01-az-help.txt</code> bên thư mục chạy thật.</p>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Phần này tạo tài nguyên thật và tốn tiền thật (rất ít nếu dọn ngay); xem giá ở trang chính thức, bài không chép con số. Điều kiện: đã đặt ngân sách và cảnh báo ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>. Mọi thứ nằm trong MỘT resource group riêng để dọn bằng một lệnh. Chạy từng đoạn, đừng chạy một mạch.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Dựng và cố ý sai</span><span class="lz-d">Workspace không trần nạp, diagnostic setting thiếu log HTTP, cảnh báo không gắn action group.</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Xuất JSON</span><span class="lz-d">Ba lệnh <code>show</code> ghi ra thư mục <code>live/</code>.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Máy bắt</span><span class="lz-d"><code>audit-live.mjs</code> đọc JSON, dùng lại hàm của bạn, in ba phát hiện.</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Sửa và bắt lại</span><span class="lz-d">Ba lệnh <code>update</code>/<code>create</code>, xuất lại, kết quả: sạch.</span></div>
</div>
<p><strong>Trước khi chạy:</strong> chạy <code>az webapp list-runtimes --os linux</code>, chọn đúng MỘT chuỗi dạng <code>NODE:…</code> có trong danh sách của bạn rồi dán vào <code>RUNTIME</code> (giá trị ở ví dụ dưới chỉ để minh hoạ, danh sách runtime đổi theo thời gian). Nếu <code>az webapp create</code> báo runtime không hợp lệ, quay lại bước này, chọn chuỗi khác trong danh sách và chạy lại từ lệnh <code>webapp create</code>.</p>
<pre><code class="language-bash">az webapp list-runtimes --os linux
export SUFFIX=cuong01 EMAIL=ban@example.com RUNTIME="NODE:22-lts"   # đổi theo bạn; RUNTIME PHẢI là một dòng NODE:… có trong danh sách vừa in
./lab-7.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7 phần B — dựng nhỏ trên tài khoản của bạn, CỐ Ý đặt sai ba chỗ, xuất JSON để audit-live.mjs bắt. TỐN TIỀN THẬT (ít, nếu dọn ngay).
# Cần: đã az login; đã đặt ngân sách + cảnh báo ở bài 0.1/1.4; chạy từng đoạn, đừng chạy một mạch.
set -euo pipefail
RG="rg-labflow-lab7"
LOC="&#36;{LOC:-southeastasia}"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX, ví dụ SUFFIX=cuong01}"
EMAIL="&#36;{EMAIL:?đặt EMAIL là email của bạn}"
RUNTIME="&#36;{RUNTIME:?lấy từ: az webapp list-runtimes --os linux (dạng NODE:&lt;phiên bản&gt;)}"
WS="law-labflow-&#36;{SUFFIX}"
APP="app-labflow-l7-&#36;{SUFFIX}"

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=hoc

# SAI #1: không đặt --quota ⇒ workspace không có trần nạp (-1)
az monitor log-analytics workspace create --resource-group "$RG" --workspace-name "$WS" --location "$LOC" --retention-time 30
WS_ID="$(az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --query id --output tsv)"

az appservice plan create --resource-group "$RG" --name plan-labflow-l7 --sku B1 --is-linux
az webapp create --resource-group "$RG" --plan plan-labflow-l7 --name "$APP" --runtime "$RUNTIME"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"

# SAI #2: chỉ bật log console, quên AppServiceHTTPLogs
az monitor diagnostic-settings create --name to-law --resource "$APP_ID" --workspace "$WS_ID" &#92;
  --logs '[{"category":"AppServiceConsoleLogs","enabled":true}]'

az monitor action-group create --resource-group "$RG" --name ag-labflow-oncall --short-name labflow &#92;
  --action email nguoi-truc "$EMAIL" usecommonalertschema

# SAI #3: tạo cảnh báo nhưng KHÔNG gắn --action ⇒ kêu mà không ai nghe
az monitor metrics alert create --resource-group "$RG" --name alert-labflow-5xx --scopes "$APP_ID" &#92;
  --condition "total Http5xx &gt; 5" --window-size 5m --evaluation-frequency 1m --severity 1

# Xuất JSON thô cho audit-live.mjs
mkdir -p live
az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --output json &gt; live/workspace.raw.json
az monitor diagnostic-settings show --name to-law --resource "$APP_ID" --output json &gt; live/diag.raw.json
az monitor metrics alert show --resource-group "$RG" --name alert-labflow-5xx --output json &gt; live/alert.raw.json
echo "APP_ID=$APP_ID" ; echo "Xong. Chạy: node audit-live.mjs live ./obs.solution.mjs (hoặc obs.mjs của bạn)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> các lệnh <code>create</code> kết thúc không lỗi; ba tệp <code>live/workspace.raw.json</code>, <code>live/diag.raw.json</code>, <code>live/alert.raw.json</code> xuất hiện và là JSON hợp lệ. Trong <code>workspace.raw.json</code>, trường trần nạp mỗi ngày (<code>workspaceCapping.dailyQuotaGb</code>) mang giá trị -1. Trong <code>alert.raw.json</code>, danh sách <code>actions</code> rỗng. Đạt khi: ba tệp JSON tồn tại và bạn chỉ ra được ba chỗ sai bằng mắt trước khi chạy máy.</p></div>
<p>Tên trường JSON dưới đây là phần bài <strong>chưa kiểm bằng output thật</strong>, nên trước khi tin bộ kiểm, hãy để chính <code>az</code> cho bạn thấy tên thật. Chạy ba lệnh sau (thay <code>$WS</code> bằng tên workspace <code>law-labflow-…</code> của bạn; <code>$APP_ID</code> là dòng <code>APP_ID=…</code> mà <code>lab-7.sh</code> đã in):</p>
<pre><code class="language-bash">az monitor log-analytics workspace show --resource-group rg-labflow-lab7 --workspace-name "$WS" --query "{retention:retentionInDays,cap:workspaceCapping}"
az monitor diagnostic-settings show --name to-law --resource "$APP_ID" --query "logs[].{category:category,enabled:enabled}"
az monitor metrics alert show --resource-group rg-labflow-lab7 --name alert-labflow-5xx --query "{window:windowSize,severity:severity,actions:actions}"</code></pre>
<p>Cần thấy (đây là hình dạng kỳ vọng, không phải output thật của bài): lệnh 1 ra <code>retention</code> là một số và <code>cap</code> chứa <code>dailyQuotaGb</code> bằng -1; lệnh 2 ra danh sách các cặp category/enabled; lệnh 3 ra <code>window</code> dạng <code>PT5M</code> và <code>actions</code> rỗng. Nếu một trường ra <code>null</code> hoặc không có, tên trường khác với bài: chạy lại lệnh <em>không</em> có <code>--query</code> để đọc toàn bộ JSON, hoặc dùng <code>--query "keys(@)"</code> để liệt kê tên trường cấp trên cùng, rồi mới sửa lớp ánh xạ trong <code>audit-live.mjs</code>. Bảng dưới: cột trái là tên trong JSON của <code>az</code>, cột giữa là tên hàm của bạn mong đợi, cột phải là dòng cần sửa nếu cột trái sai.</p>
<table><thead><tr><th>Trường trong JSON của <code>az</code> (cần xác nhận)</th><th>Tên trong kế hoạch</th><th>Dòng trong <code>audit-live.mjs</code></th></tr></thead><tbody>
<tr><td><code>retentionInDays</code></td><td><code>retentionDays</code></td><td><code>w.retentionInDays</code></td></tr>
<tr><td><code>workspaceCapping.dailyQuotaGb</code></td><td><code>dailyQuotaGb</code></td><td><code>w.workspaceCapping?.dailyQuotaGb</code></td></tr>
<tr><td><code>logs[].category</code>, <code>logs[].enabled</code></td><td><code>diag.categories</code></td><td><code>d.logs</code></td></tr>
<tr><td><code>windowSize</code> (ví dụ <code>PT5M</code>)</td><td><code>windowMinutes</code> (số phút)</td><td><code>mins(a.windowSize)</code></td></tr>
<tr><td><code>actions[].actionGroupId</code></td><td><code>actionGroup</code></td><td><code>a.actions?.[0]?.actionGroupId</code></td></tr>
</tbody></table>
<p>Giờ để máy bắt. Với dữ liệu MẪU do bài dựng (không phải output thật của <code>az</code>), kết quả là:</p>
<pre><code class="language-bash">node audit-live.mjs live.sample-truoc ./obs.solution.mjs</code></pre>
<div class="out">workspace NO_DAILY_CAP
workspace MISSING_CATEGORY:app:AppServiceHTTPLogs
alert     NO_ACTION_GROUP:alert-labflow-5xx
3 phát hiện</div>
<p>Trên máy bạn, chạy <code>node audit-live.mjs live ./obs.mjs</code> (với hàm của chính bạn). Bộ kiểm có một lớp ánh xạ ở đầu tệp đổi tên trường của <code>az</code> sang dạng kế hoạch (<code>retentionInDays</code> thành <code>retentionDays</code>, <code>windowSize</code> dạng <code>PT5M</code> thành số phút…). Đây là chỗ dễ vỡ nhất: nếu bản <code>az</code> của bạn đặt tên trường khác, sửa vài dòng ở đó chứ đừng sửa luật.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> đúng ba phát hiện, dạng <code>workspace NO_DAILY_CAP</code>, <code>workspace MISSING_CATEGORY:app:AppServiceHTTPLogs</code> và <code>alert NO_ACTION_GROUP:alert-labflow-5xx</code>. Đạt khi: bộ kiểm của bạn in đúng ba mã này, không hơn không kém. Nếu thiếu một mã, tìm xem lớp ánh xạ đã đọc đúng trường chưa trước khi nghi luật.</p></div>
<p>Rồi sửa và bắt lại:</p>
<pre><code class="language-bash">./lab-7-sua.sh
node audit-live.mjs live ./obs.mjs</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 7 — sửa đúng ba chỗ rồi xuất lại JSON. Cần cùng biến với lab-7.sh.
set -euo pipefail
RG="rg-labflow-lab7"
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX}"
WS="law-labflow-&#36;{SUFFIX}"
APP="app-labflow-l7-&#36;{SUFFIX}"
WS_ID="$(az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --query id --output tsv)"
APP_ID="$(az webapp show --resource-group "$RG" --name "$APP" --query id --output tsv)"
AG_ID="$(az monitor action-group show --resource-group "$RG" --name ag-labflow-oncall --query id --output tsv)"

az monitor log-analytics workspace update --resource-group "$RG" --workspace-name "$WS" --quota 1
az monitor diagnostic-settings create --name to-law --resource "$APP_ID" --workspace "$WS_ID" &#92;
  --logs '[{"category":"AppServiceHTTPLogs","enabled":true},{"category":"AppServiceConsoleLogs","enabled":true}]'
az monitor metrics alert update --resource-group "$RG" --name alert-labflow-5xx --add-action "$AG_ID"

az monitor log-analytics workspace show --resource-group "$RG" --workspace-name "$WS" --output json &gt; live/workspace.raw.json
az monitor diagnostic-settings show --name to-law --resource "$APP_ID" --output json &gt; live/diag.raw.json
az monitor metrics alert show --resource-group "$RG" --name alert-labflow-5xx --output json &gt; live/alert.raw.json</code></pre>
<p>Với dữ liệu mẫu "sau khi sửa" (cũng do bài dựng):</p>
<div class="out">sạch: không phát hiện nào</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> "sạch: không phát hiện nào" và mã thoát 0. Đạt khi: bạn thấy chính ba chỗ đã sai được sửa mà không động vào mã bộ kiểm.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gửi thử thông báo xong tưởng đã có cảnh báo.</strong> Cảnh báo ở lab này gửi qua action group; nếu bạn quên <code>--action</code> khi tạo rule thì <code>az monitor action-group test-notifications create</code> vẫn gửi được email thử, mọi thứ trông đã ổn, nhưng rule thật không gọi ai. Kiểm bằng danh sách <code>actions</code> của chính rule, như <code>audit-live.mjs</code> đang làm.</p></div>

<h3>🛠 Mốc dự án 7 — nộp thẻ "hệ thống của tôi báo cho ai, bằng gì, và khôi phục mất bao lâu"</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế). Bảng dưới là gợi ý, không phải đáp án.</p>
<table>
<thead><tr><th>Đề tài</th><th>Câu hỏi đầu tiên hệ thống phải trả lời được</th><th>Gợi ý thứ cần khôi phục thử</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>Hôm qua giờ cao điểm đặt phòng, lượt đặt nào lỗi và lỗi ở route nào?</td><td>PostgreSQL (lượt đặt, số đo)</td></tr>
<tr><td>API thư viện</td><td>Có phiếu mượn nào ghi thất bại trong lúc gửi mail nhắc hạn không?</td><td>PostgreSQL (phiếu mượn)</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Đơn nào bị trừ tiền nhưng không ghi vào CSDL?</td><td>PostgreSQL (đơn hàng) hoặc Blob (ảnh sản phẩm)</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>Bài nộp nào chấm quá lâu hoặc bị kẹt?</td><td>Blob (tệp bài nộp)</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Chọn câu hỏi hợp với đồ án; nếu dùng Spring Boot, ghi cách gắn Java agent</td><td>Thứ nhóm sợ mất nhất</td></tr>
<tr><td>Tự chọn</td><td>Một câu hỏi thật, bắt đầu bằng "hôm qua lúc… có… không?"</td><td>Dữ liệu khó làm lại nhất</td></tr>
</tbody>
</table>
<p><strong>Yêu cầu của mốc:</strong></p>
<ol>
<li>Thẻ <code>moc7.yml</code>: đề tài; <code>firstQuestion</code> (≥ 20 ký tự); ít nhất ba <code>signals</code> (có cả <code>metric</code> và <code>log</code>, mỗi cái có <code>where</code> khác nhau và <code>why</code> cụ thể); ít nhất một <code>alerts</code> (mức 0–4, cửa sổ ≥ 5 phút, có <code>actionGroup</code> và <code>runbook</code>); <code>cost</code> với trần nạp dương và không thấp hơn lượng ước tính; <code>backupDrill</code> có <em>số đo thật</em> của một buổi khôi phục.</li>
<li>Qua <code>node check-moc7.mjs moc7.yml</code> với đầu ra "✓ thẻ Mốc 7 đạt".</li>
<li>Một tệp <code>runbook-5xx.yml</code> hoặc đoạn Markdown ba bước đầu của runbook cho đề tài (làm theo <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">bài 7.3</a>).</li>
<li>README 5–8 dòng: một chỗ bộ kiểm không nhìn thấy (ví dụ: nó không biết email cảnh báo có rơi vào thư rác không; nó không biết số "đo" của bạn lấy ở máy lúc rảnh hay lúc bận).</li>
<li>Khi nào VPS + script vẫn đủ cho đề tài của bạn (xem mục cuongthai.com bên dưới, viết bằng lời của bạn).</li>
</ol>
<p>Thẻ mẫu cho đề tài "Cho thuê sân cầu lông" (đề tài mẫu, <em>không phải</em> đáp án của bạn):</p>
<pre><code class="language-yaml"># Thẻ Mốc 7 — ví dụ cho đề tài MẪU "Cho thuê sân cầu lông" (không nằm trong danh sách gợi ý; đề tài của bạn viết thẻ riêng)
topic: Cho thuê sân cầu lông
firstQuestion: Hôm qua lúc 19:00 có khách đặt sân bị lỗi không, và lỗi ở khâu nào?
signals:
  - name: Số lỗi 5xx của web app
    source: metric
    where: Http5xx (Total)
    why: Biết ngay khi người đặt sân gặp lỗi máy chủ
  - name: Tỉ lệ request lỗi theo route
    source: log
    where: AppRequests, group theo Name
    why: Chỉ ra route nào hỏng, không chỉ "có lỗi"
  - name: Thời gian gọi CSDL
    source: log
    where: AppDependencies, DurationMs
    why: "Chậm ở đâu: app hay CSDL"
alerts:
  - name: alert-sancaulong-5xx
    severity: 1
    windowMinutes: 5
    frequencyMinutes: 1
    actionGroup: ag-sancaulong-oncall
    runbook: runbook-5xx.yml
cost:
  estimatedGbPerDay: 0.3
  dailyQuotaGb: 1
backupDrill:
  asset: PostgreSQL sancaulong
  rtoTargetMin: 60
  rtoMeasuredMin: 38
  date: 2026-12-10</code></pre>
<p>Kết quả bộ kiểm trên thẻ mẫu, trên thẻ viết ẩu (<code>moc7.bad.yml</code>: chỉ hai phép đo cùng loại, cửa sổ 1 phút, không action group, trần nạp thấp hơn ước tính, chưa diễn tập) và trên thẻ trống (<code>moc7.yml</code> lúc mới chép, cho thấy bộ kiểm đòi gì):</p>
<div class="out">✓ thẻ Mốc 7 đạt</div>
<div class="out">✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà hệ thống phải trả lời được
✗ signals: cần ≥ 3 phép đo, đang có 2
✗ signals: cần ít nhất một metric VÀ một log
✗ signals[0] (Số lỗi 5xx): thiếu "why"
✗ signals: hai phép đo trùng "where"
✗ alert-5xx: windowMinutes &lt; 5 (lab coi là quá ồn)
✗ alert-5xx: thiếu actionGroup
✗ alert-5xx: thiếu runbook
✗ cost: trần nạp thấp hơn ước tính — sẽ mất log đúng ngày sự cố
✗ backupDrill.rtoMeasuredMin: chưa có số ĐO thật (chưa diễn tập)
10 lỗi</div>
<div class="out">✗ topic: chưa điền đề tài
✗ firstQuestion: viết câu hỏi thật (≥ 20 ký tự) mà hệ thống phải trả lời được
✗ signals: cần ≥ 3 phép đo, đang có 0
✗ signals: cần ít nhất một metric VÀ một log
✗ alerts: cần ≥ 1 cảnh báo
✗ cost.dailyQuotaGb: phải đặt trần &gt; 0
✗ cost: trần nạp thấp hơn ước tính — sẽ mất log đúng ngày sự cố
✗ backupDrill.asset: chưa chọn thứ cần khôi phục
✗ backupDrill.rtoMeasuredMin: chưa có số ĐO thật (chưa diễn tập)
9 lỗi</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dấu hai chấm trong giá trị YAML.</strong> Dòng <code>why: Chậm ở đâu: app hay CSDL</code> không có nháy bị đọc là "khoá mới", và cả tệp hỏng (bài đã gặp đúng lỗi này lúc viết thẻ mẫu). Azure Pipelines đọc YAML theo cùng luật. Đặt giá trị có <code>: </code> trong nháy kép:</p></div>
<div class="out">KHÔNG nháy → bad indentation of a mapping entry (dòng 1, cột 16)
Có nháy    → {"why":"Chậm ở đâu: app hay CSDL"}</div>
<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc 7)</strong></p><ul><li><code>node check-moc7.mjs moc7.yml</code> in "✓ thẻ Mốc 7 đạt"</li><li>Con số <code>rtoMeasuredMin</code> là số bạn ĐO ở một buổi khôi phục thật (không phải số bạn hy vọng), kèm ngày làm</li><li>Mỗi dòng <code>why</code> nêu một lý do cụ thể của đề tài, không phải "cho chắc"</li></ul></div>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Đẩy thư mục lên Azure Repos (bài 0.1 đã tạo tổ chức và project) và tạo pipeline từ tệp YAML ở gốc kho. Khối <code>pool:</code> với <code>vmImage: ubuntu-24.04</code> chọn agent do Microsoft cung cấp. Pipeline chọn Node 22 bằng bước <code>NodeTool@0</code> (agent hosted không cố định phiên bản Node mặc định, nên bài không dựa vào nó), cài js-yaml, chạy lại phép thử, báo cáo kế hoạch đã sửa và thẻ Mốc 7. Ý của Phần C: lỗi bạn bắt bằng tay hôm nay thì ngày mai tự có người (máy) bắt thay. Cú pháp YAML sâu hơn sẽ học ở bài 9.2; ở đây chỉ cần đọc được.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

steps:
  - checkout: self
  - task: NodeTool@0
    displayName: Use Node 22
    inputs:
      versionSpec: '22.x'
  - script: npm install --no-save js-yaml@4
    displayName: Install js-yaml
  - script: node check-obs.mjs ./obs.mjs
    displayName: Lab 7 rules
  - script: node report-plan.mjs ./obs.mjs plan.fixed
    displayName: Plan report
  - script: node check-moc7.mjs moc7.yml
    displayName: Milestone 7 card</code></pre>
<p>Máy soạn không có Azure DevOps nên không chạy pipeline; bài chỉ đọc lại tệp bằng js-yaml để chắc thụt lề đúng (mô phỏng chỉ đọc cấu trúc, KHÔNG chạy bước nào), cùng shellcheck cho ba script:</p>
<div class="out">azure-pipelines.yml: khoá cấp cao = trigger, pool, steps
  bước 1: checkout
  bước 2: Use Node 22
  bước 3: Install js-yaml
  bước 4: Lab 7 rules
  bước 5: Plan report
  bước 6: Milestone 7 card
moc7.yml: khoá cấp cao = topic, firstQuestion, signals, alerts, cost, backupDrill
moc7.example.yml: khoá cấp cao = topic, firstQuestion, signals, alerts, cost, backupDrill</div>
<div class="out">exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Azure DevOps) — trên máy bạn, cần thấy:</strong> lần chạy đầu, bước "Lab 7 rules" xanh nếu <code>obs.mjs</code> của bạn đã đủ, bước "Milestone 7 card" ĐỎ nếu bạn chưa điền <code>moc7.yml</code>. Đạt khi: sau khi điền thẻ và sửa, mọi bước xanh. Thấy bước đỏ đúng chỗ cũng là kết quả: pipeline đang làm việc của nó.</p></div>

<h3>Dọn dẹp và đóng Mốc 7</h3>
<pre><code class="language-bash">./lab-7-down.sh</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: xoá cả resource group bằng một lệnh. KHÔNG dùng --no-wait: lệnh chờ tới khi xoá xong (thường vài phút), rồi mới kiểm (mong đợi: false).
set -euo pipefail
az group delete --name rg-labflow-lab7 --yes
az group exists --name rg-labflow-lab7</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh <code>az group delete</code> chờ tới khi xoá xong (thường vài phút, có thể lâu hơn nếu có App Service plan; không gõ gì thêm trong lúc đó), rồi lệnh cuối in <code>false</code> (resource group không còn). Nếu bạn tự đổi script sang <code>--no-wait</code>, lệnh xoá chạy nền và <code>az group exists</code> có thể còn in <code>true</code> một lúc: đó là chưa xoá xong, không phải lỗi; lặp lại lệnh tới khi ra <code>false</code>. Đạt khi: <code>az group delete</code> kết thúc không lỗi, <code>az group exists</code> trả <code>false</code>, và hôm sau bạn xem Cost Management thấy không có tài nguyên nào của lab còn chạy. Resource group cho buổi diễn tập khôi phục của 7.4 (nếu bạn làm riêng) cũng phải dọn bằng lệnh của bài đó.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách kiểm</th></tr></thead>
<tbody>
<tr><td><code>workspaceProblems</code> đạt toàn bộ phép thử của nó</td><td>2</td><td><code>check-obs.mjs</code> mục workspace xanh</td></tr>
<tr><td><code>appInsightsProblems</code></td><td>1</td><td>mục appInsights xanh</td></tr>
<tr><td><code>alertProblems</code> (nhiều luật nhất)</td><td>2</td><td>mục alert xanh</td></tr>
<tr><td><code>backupProblems</code></td><td>2</td><td>mục backup xanh; 30/30 và ra 23 phát hiện trên <code>plan/</code></td></tr>
<tr><td>Phần B: bắt đủ ba chỗ, sửa về sạch</td><td>1</td><td>hai lần chạy <code>audit-live.mjs</code></td></tr>
<tr><td>Mốc 7: thẻ qua bộ kiểm, có số đo thật</td><td>1</td><td><code>check-moc7.mjs</code> + ngày diễn tập</td></tr>
<tr><td>Dọn dẹp + README nêu chỗ bộ kiểm không thấy</td><td>1</td><td><code>az group exists</code> = <code>false</code></td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm luật thứ năm cho <code>alertProblems</code>: hai rule trùng phạm vi, điều kiện và mức nghiêm trọng nhưng khác tên (kêu gấp đôi). Viết phép thử đỏ trước, rồi luật.</li>
<li>Viết <code>cost-estimate.mjs</code>: từ số request mỗi ngày và kích thước trung bình một dòng log (hai con số bạn tự đặt giả định, ghi rõ), ước lượng GB mỗi ngày rồi so với trần — như phép tính ở bài 7.1.</li>
<li>Thêm vào <code>check-moc7.mjs</code> luật: <code>runbook</code> phải trỏ tới tệp tồn tại trong thư mục.</li>
</ul>

<h3>Với cuongthai.com (một VPS + Compose + script) thì việc này đang làm thế nào, và khi nào mới đáng dùng?</h3>
<p>cuongthai.com hiện có một cửa kiểm sau deploy (smoke-test gọi các route GET cốt lõi, route nào trả 404 thì coi deploy hỏng; thêm sau sự cố 02/07/2026) và một job dọn đĩa chạy theo lịch hằng tuần. Đó là hai "cảnh báo thủ công" thật sự hữu ích, nhưng cả hai chỉ chạy lúc deploy hoặc theo lịch, không nhìn liên tục. Hôm 18/08/2026, API chết 502 khoảng bảy phút sau một lần dựng nhầm Dockerfile; câu hỏi của Lab này là: <em>ai biết đầu tiên, bạn hay người dùng?</em> Bài không khẳng định hiện có hay không có hệ thống cảnh báo liên tục; bạn tự trả lời cho hệ thống của mình.</p>
<p>Khi nào một VPS + script vẫn đủ: một người vận hành, vài chục người dùng, không khách nào đòi truy vết hay thời gian khôi phục bằng văn bản, thì một kiểm tra từ bên ngoài (ping có báo qua email) cộng bản sao lưu CSDL mà bạn đã khôi phục thử một lần là đã hơn nhiều dự án. Chuyển sang cơ chế của chương này khi có nhiều người trực chung (cần action group và phân quyền), khi khách yêu cầu số liệu thời gian phản hồi và RTO, hoặc khi log nằm ở nhiều dịch vụ mà bạn không thể SSH vào từng máy. Xem lại <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">bài 7.3</a> và khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Cấu hình giám sát nằm trong mã (Bicep/Terraform, chương 10) và có kiểm tự động như bộ kiểm của lab, không ai bấm tay trong portal rồi quên.</li>
<li>Mọi tài nguyên trong resource group có tag chủ sở hữu, môi trường, chi phí; workspace có trần nạp và ngân sách theo subscription có cảnh báo.</li>
<li>Action group gắn vào nhóm người trực (không vào email cá nhân); mỗi cảnh báo mức nặng có runbook; sự cố ghi lại vào work item (truy vết là điều khách outsourcing hay yêu cầu — xem chương 8).</li>
<li>Intern tuần đầu thường được cấp Reader hoặc Contributor ở MỘT resource group của khách: xem log, đọc cảnh báo, chưa được sửa action group. Hỏi trước khi bấm "Test notification" vào nhóm trực thật.</li>
<li>Thời gian khôi phục được ghi bằng số đo của buổi diễn tập có ngày tháng, kèm người làm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Làm sao biết web trên Azure đang lỗi trước khi người dùng báo?"</strong> Mẫu: dựng metric alert trên Http5xx của App Service, gắn action group gửi email hoặc webhook, có runbook; thử bằng test notification. Đào sâu: "vì sao cửa sổ 5 phút chứ không phải 1 phút?" — 1 phút báo nhanh nhưng ồn với một gợn lỗi (xem mô phỏng ở 7.3). Lỗi hay gặp: chỉ nói "bật Application Insights" mà không nói ai được báo và bằng kênh nào.</p>
<p><strong>2 (intern/fresher). "Diagnostic settings để làm gì?"</strong> Mẫu: gửi log nền tảng của một tài nguyên (App Service, Key Vault…) tới workspace; không bật thì workspace trống nên KQL không có gì để hỏi. Đào sâu: "bật xong thấy log ngay chưa?" — thường chờ vài phút. Lỗi hay gặp: nghĩ Azure tự gửi mọi log về một chỗ.</p>
<p><strong>3 (1–2 năm). "Bạn chứng minh một bản sao lưu dùng được thế nào?"</strong> Mẫu: khôi phục thử sang chỗ mới, đo thời gian, kiểm một dấu vân tay dữ liệu, ghi số đo và ngày. Đào sâu: "RPO và RTO khác nhau chỗ nào, bạn đo cái nào?" Lỗi hay gặp: trả lời "em thấy job Completed" — chưa chứng minh khôi phục.</p>
<p><strong>4 (3+ năm). "Thiết kế giám sát cho hệ thống hai dịch vụ, chi phí có kiểm soát."</strong> Mẫu: một workspace, diagnostic settings bằng mã, Application Insights workspace-based với role name riêng mỗi dịch vụ, lấy mẫu, trần nạp và ngân sách, cảnh báo theo triệu chứng (tỉ lệ lỗi có chặn ít traffic) chứ không theo nguyên nhân, runbook và diễn tập khôi phục có lịch. Đào sâu: "trần nạp đặt thấp có rủi ro gì?" — mất log đúng ngày sự cố. Lỗi hay gặp: đặt mọi thứ ở 100% và không trần.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lời giải dùng đúng các mã đã nêu ở Yêu cầu. Đáng đọc nhất là ba chỗ: hàm đếm ngày dùng <code>Date.UTC</code>; <code>Map</code> đếm role name để mỗi tên trùng chỉ báo một lần; và <code>else if</code> ở trần nạp để hai mã loại trừ nhau.</p>
<pre><code class="language-javascript">// obs.solution.mjs — LỜI GIẢI THAM KHẢO. Chỉ mở sau khi bạn đã tự làm obs.mjs.
export const REQUIRED_CATEGORY = { appservice: 'AppServiceHTTPLogs', keyvault: 'AuditEvent', postgres: 'PostgreSQLLogs' };

const dayAge = (today, d) =&gt; Math.round((Date.UTC(...today.split('-').map((x, i) =&gt; (i === 1 ? +x - 1 : +x))) - Date.UTC(...d.split('-').map((x, i) =&gt; (i === 1 ? +x - 1 : +x)))) / 86400000);

export function workspaceProblems(ws, resources) {
  const out = [];
  if (ws.dailyQuotaGb === undefined || ws.dailyQuotaGb === -1) out.push('NO_DAILY_CAP');
  else if (ws.dailyQuotaGb &gt; 0 &amp;&amp; ws.estimatedGbPerDay &gt; ws.dailyQuotaGb) out.push('CAP_BELOW_ESTIMATE');
  if (ws.retentionDays == null) out.push('RETENTION_NOT_SET');
  else if (ws.retentionDays &lt; 30) out.push('RETENTION_UNDER_30');
  for (const r of resources) {
    if (!r.diag) { out.push(&#96;NO_DIAG:&#36;{r.name}&#96;); continue; }
    if (r.diag.workspace !== ws.name) out.push(&#96;DIAG_WRONG_WORKSPACE:&#36;{r.name}&#96;);
    const need = REQUIRED_CATEGORY[r.kind];
    if (need &amp;&amp; !(r.diag.categories ?? []).includes(need)) out.push(&#96;MISSING_CATEGORY:&#36;{r.name}:&#36;{need}&#96;);
  }
  return out;
}

export function appInsightsProblems(apps) {
  const out = [];
  const seen = new Map();
  for (const a of apps) {
    if (a.workspaceBased !== true) out.push(&#96;NOT_WORKSPACE_BASED:&#36;{a.name}&#96;);
    if (!a.roleName) out.push(&#96;NO_ROLE:&#36;{a.name}&#96;);
    else seen.set(a.roleName, (seen.get(a.roleName) ?? 0) + 1);
    if (a.connectionStringSource === 'code') out.push(&#96;CONN_IN_CODE:&#36;{a.name}&#96;);
    const s = a.samplingPercentage;
    if (typeof s !== 'number' || !(s &gt; 0 &amp;&amp; s &lt;= 100)) out.push(&#96;SAMPLING_INVALID:&#36;{a.name}&#96;);
  }
  for (const [role, n] of seen) if (n &gt; 1) out.push(&#96;DUP_ROLE:&#36;{role}&#96;);
  return out;
}

export function alertProblems(alerts, actionGroups) {
  const out = [];
  const groups = new Map(actionGroups.map((g) =&gt; [g.name, g]));
  for (const a of alerts) {
    if (!Number.isInteger(a.severity) || a.severity &lt; 0 || a.severity &gt; 4) out.push(&#96;BAD_SEVERITY:&#36;{a.name}&#96;);
    if (!a.actionGroup) out.push(&#96;NO_ACTION_GROUP:&#36;{a.name}&#96;);
    else if (!groups.has(a.actionGroup)) out.push(&#96;UNKNOWN_ACTION_GROUP:&#36;{a.name}&#96;);
    if (Number.isInteger(a.severity) &amp;&amp; a.severity &lt;= 1 &amp;&amp; !a.runbook) out.push(&#96;NO_RUNBOOK:&#36;{a.name}&#96;);
    if (a.type === 'metric' &amp;&amp; a.windowMinutes &lt; 5) out.push(&#96;WINDOW_TOO_SHORT:&#36;{a.name}&#96;);
    if (a.type === 'log' &amp;&amp; a.usesRate &amp;&amp; !(a.minTraffic &gt; 0)) out.push(&#96;RATE_NO_MIN_TRAFFIC:&#36;{a.name}&#96;);
  }
  for (const g of actionGroups) {
    if (!g.receivers?.length) out.push(&#96;EMPTY_ACTION_GROUP:&#36;{g.name}&#96;);
    if ((g.receivers ?? []).some((r) =&gt; r.type === 'webhook' &amp;&amp; !String(r.url).startsWith('https://'))) out.push(&#96;WEBHOOK_NOT_HTTPS:&#36;{g.name}&#96;);
  }
  return out;
}

export function backupProblems(b) {
  const out = [];
  for (const a of b.assets) {
    if (!a.method) out.push(&#96;NO_BACKUP:&#36;{a.name}&#96;);
    if (a.lastBackup &amp;&amp; dayAge(b.today, a.lastBackup) &gt; b.maxAgeDays) out.push(&#96;BACKUP_STALE:&#36;{a.name}&#96;);
    if (a.lastDrill == null) out.push(&#96;NEVER_RESTORED:&#36;{a.name}&#96;);
    else if (dayAge(b.today, a.lastDrill) &gt; b.drillMaxAgeDays) out.push(&#96;DRILL_OLD:&#36;{a.name}&#96;);
    if (a.rtoMeasuredMin != null &amp;&amp; a.rtoMeasuredMin &gt; a.rtoTargetMin) out.push(&#96;RTO_OVER:&#36;{a.name}&#96;);
    if (a.resourceGroup === b.vaultResourceGroup) out.push(&#96;VAULT_SAME_RG:&#36;{a.name}&#96;);
  }
  return out;
}</code></pre>
<p>Kết quả phép thử (cắt bớt, mỗi dòng ✓ là một luật đã được chứng minh bắt được):</p>
<div class="out">workspaceProblems
  ✓ sạch
  ✓ không trần nạp
  ✓ trần thấp hơn ước tính
  ✓ giữ 14 ngày
  ✓ chưa đặt retention
  ✓ quên diagnostic
  ✓ gửi nhầm workspace
  ✓ thiếu loại log
appInsightsProblems
  ✓ sạch
  ✓ hai app cùng role
…</div>
<p>Và báo cáo trên bản nháp <code>plan/</code>: hai mươi ba phát hiện, đủ ba tầng. Mỗi dòng ứng với một bài của chương:</p>
<div class="out">workspace    NO_DAILY_CAP
workspace    RETENTION_UNDER_30
workspace    MISSING_CATEGORY:app-labflow-api:AppServiceHTTPLogs
workspace    NO_DIAG:kv-labflow
workspace    DIAG_WRONG_WORKSPACE:psql-labflow
appinsights  CONN_IN_CODE:labflow-api
appinsights  SAMPLING_INVALID:labflow-stock
appinsights  DUP_ROLE:labflow
alert        NO_RUNBOOK:alert-5xx
alert        WINDOW_TOO_SHORT:alert-5xx
alert        NO_ACTION_GROUP:alert-error-rate
alert        RATE_NO_MIN_TRAFFIC:alert-error-rate
alert        BAD_SEVERITY:alert-latency
alert        UNKNOWN_ACTION_GROUP:alert-latency
alert        WEBHOOK_NOT_HTTPS:ag-oncall
alert        EMPTY_ACTION_GROUP:ag-empty
backup       DRILL_OLD:PostgreSQL labflow
backup       RTO_OVER:PostgreSQL labflow
backup       VAULT_SAME_RG:PostgreSQL labflow
backup       NO_BACKUP:VM worker IoT
backup       NEVER_RESTORED:VM worker IoT
backup       BACKUP_STALE:Blob ảnh
backup       NEVER_RESTORED:Blob ảnh
23 phát hiện</div>
<p>Bản <code>plan.fixed/</code> sau khi sửa tay, cùng bộ luật:</p>
<div class="out">plan.fixed: sạch, không có phát hiện</div>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hạng mục workspace (5 mã)</div><div class="lz-nsub">NO_DAILY_CAP, RETENTION_UNDER_30, MISSING_CATEGORY, NO_DIAG, DIAG_WRONG_WORKSPACE — log không về hoặc về sai kho. Bài 7.1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hạng mục App Insights (3 mã)</div><div class="lz-nsub">CONN_IN_CODE, SAMPLING_INVALID, DUP_ROLE — bí mật trong mã, hoá đơn khó kiểm soát, bản đồ gộp hai dịch vụ làm một. Bài 7.2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hạng mục cảnh báo (8 dòng)</div><div class="lz-nsub">NO_RUNBOOK, WINDOW_TOO_SHORT, NO_ACTION_GROUP, RATE_NO_MIN_TRAFFIC, BAD_SEVERITY, UNKNOWN_ACTION_GROUP, WEBHOOK_NOT_HTTPS, EMPTY_ACTION_GROUP — kêu mà không ai nghe. Bài 7.3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hạng mục sao lưu (7 dòng)</div><div class="lz-nsub">DRILL_OLD, RTO_OVER, VAULT_SAME_RG, NO_BACKUP, NEVER_RESTORED (hai lần), BACKUP_STALE — lời hứa khôi phục chưa kiểm. Bài 7.4.</div></div></div>
</div>
<p>Cộng lại đúng 23 dòng trên <code>plan/</code> (5 + 3 + 8 + 7). Nếu số của bạn khác, so từng dòng với báo cáo trên.</p>

<h3>Nếu… thì sao?</h3>
<p><strong>Nếu</strong> bạn đặt trần nạp 1 GB mà log thật là 3 GB mỗi ngày? Workspace ngừng nhận dữ liệu tính phí khi chạm trần, và cảnh báo log của bạn mù từ giữa ngày — đúng lúc có sự cố. Hàm <code>CAP_BELOW_ESTIMATE</code> sinh ra để bắt chuyện này. <strong>Nếu</strong> hai dịch vụ đều đặt role name là <code>labflow</code>? Bản đồ ứng dụng gộp hai thành một nút, bạn không phân biệt được dịch vụ nào chậm. <strong>Nếu</strong> bộ kiểm xanh mà cảnh báo thật vẫn không kêu? Bộ kiểm đọc <em>kế hoạch</em> hoặc JSON của rule, nó không biết email có vào thư rác hay webhook có bị chặn tường lửa không; đó là lý do cần buổi test notification và buổi diễn tập.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>obs.mjs</code>, <code>check-obs.mjs</code> và hai thư mục kế hoạch; chạy <code>node check-obs.mjs ./obs.mjs</code> và ghi số phép thử đạt lúc đầu.</li>
<li>Viết xong <code>workspaceProblems</code> (chỉ hàm này); chạy lại, ghi số phép thử đạt.</li>
<li>Chạy <code>node report-plan.mjs ./obs.mjs plan</code>; đếm xem bao nhiêu dòng thuộc hạng mục workspace và so với phần Lời giải.</li>
<li>Điền <code>moc7.yml</code> cho đề tài của bạn (chưa cần số đo thật) và chạy <code>check-moc7.mjs</code>; chép lại những lỗi nó báo.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2 số phép thử đạt tăng thêm 7 (từ 5 lên 12/30; phép "sạch" của workspace đã đạt từ đầu nên 8 phép của hạng mục workspace chỉ thêm 7), và bước 4 in danh sách lỗi cụ thể thay vì lỗi cú pháp YAML.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Diagnostic settings (cài đặt chẩn đoán)</span><span class="v">Nút "gửi log và metric của tài nguyên này đi đâu"; không bật thì workspace trống.</span></div>
<div class="kv"><span class="k">Daily cap / quota (trần nạp mỗi ngày)</span><span class="v">Giới hạn GB log mỗi ngày của workspace; chạm trần thì ngừng nhận dữ liệu tính phí.</span></div>
<div class="kv"><span class="k">Cloud role name (tên vai trò)</span><span class="v">Nhãn mỗi dịch vụ trên bản đồ ứng dụng; trùng nhau thì gộp thành một nút.</span></div>
<div class="kv"><span class="k">Action group (nhóm hành động)</span><span class="v">Danh sách người và việc cảnh báo gọi tới: email, webhook, runbook.</span></div>
<div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Các bước một người làm theo được lúc 2 giờ sáng mà không cần đoán.</span></div>
<div class="kv"><span class="k">RTO (recovery time objective — thời gian khôi phục mục tiêu)</span><span class="v">Chấp nhận mất bao lâu để hệ thống chạy lại; lab so với số ĐO thật.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Khôi phục thật sang chỗ mới, đo thời gian, kiểm dữ liệu.</span></div>
<div class="kv"><span class="k">Resource group (nhóm tài nguyên)</span><span class="v">Thùng đồ của một dự án; xoá thùng là xoá hết, dọn lab bằng một lệnh.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bốn bài chương 7 xếp thành bốn tầng: kho log, từng request, cảnh báo, khôi phục — tầng dưới hỏng thì tầng trên mù.</li>
<li>Bộ kiểm im lặng nguy hiểm hơn không có bộ kiểm: luôn có phép thử cố ý sai để chứng minh luật bắt được.</li>
<li>Cảnh báo không gắn action group, trần nạp thấp hơn lượng log, role name trùng, bản sao lưu chưa khôi phục: bốn lỗi "im lặng đúng lúc cần".</li>
<li>Số RTO phải là số ĐO từ một buổi khôi phục thật, kèm ngày — không phải số hy vọng.</li>
<li>Ngưỡng như "30 ngày" hay "5 phút" là luật của nhóm; lab chọn để luyện, công ty chọn theo rủi ro và chi phí.</li>
<li>Phần B dùng một resource group riêng và dọn bằng một lệnh; Mốc 7 là thẻ của đề tài bạn.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Azure Monitor</span><span class="lc-sub">Trang gốc cho metric, log, cảnh báo và Application Insights; tra từng cờ ở đây khi lab báo lỗi.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu dịch vụ AWS ↔ Azure</span><span class="lc-sub">Bảng chính thức của Microsoft: CloudWatch ứng với gì, Backup ứng với gì; dùng khi phỏng vấn bị hỏi "bên AWS thì sao".</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Tham chiếu Azure CLI</span><span class="lc-sub">Cờ và ví dụ của từng lệnh az dùng trong lab; kiểm khi bản CLI của bạn khác bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz (8 questions)|||7.6 — Kiểm tra chương 7 (8 câu)",
      slug: "azd-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 7: diagnostic settings và workspace trống, has và contains trong KQL, OperationId và dependency, thứ tự nạp telemetry, rule tỉ lệ cần sàn lưu lượng, rule không gắn action group, sao lưu khác DR, diễn tập khôi phục để đo thời gian khôi phục thực tế.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Quiz</span>
<h2>Before you trust a green dashboard on Azure, you can say what feeds it, who it calls at 02:40 and how long the restore really takes</h2>
<p class="lead">Eight situations from Chapter 7 (Azure Monitor and Log Analytics, Application Insights, alerts and action groups, Backup and Site Recovery, and the lab). You have 12 minutes. Read the setting, the query or the command in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a new workspace stays empty without a diagnostic setting, and what the defaults of retention (30 days) and --quota (-1, no daily cap) mean (question 1).</li>
<li>I can read a KQL query and spot the trap that returns a wrong answer without an error: has against contains (question 2). Revision from 7.1, not asked below: sort without asc or desc is descending by default.</li>
<li>I can follow one OperationId across AppRequests, AppDependencies and AppExceptions, and I know a failed request is not always an exception.</li>
<li>I can say why the telemetry file must load before express (question 4). Revision from 7.2, not asked below: a sampled table needs ItemCount (how many records one row stands for) to count correctly.</li>
<li>I can choose the alert type, the window and the floor of a ratio rule, and I check that the rule itself has an action group, not only that the group can send a test.</li>
<li>I can tell backup from DR and high availability, and I know the real recovery time is known only by measuring it in a restore drill to a new place, with a clock and a fingerprint; that number shows whether the promised RTO (Recovery Time Objective, a target) is feasible.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1 Monitor and Log Analytics</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2 Application Insights</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 Alerts and runbooks</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 Backup and Site Recovery</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-5-lab">7.5 Lab 7</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Is anything arriving?</span><span class="lz-d">A workspace is only a store: each resource needs a diagnostic setting; ask KQL with care (has, sort); watch the daily cap.</span></div><div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Where did one request go?</span><span class="lz-d">OperationId ties requests, dependencies and exceptions; load telemetry before express; sampling changes what count() means.</span></div><div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Who is woken, and when?</span><span class="lz-d">Window and frequency trade speed for noise; a ratio rule needs a floor; the rule, not only the group, must point to an action.</span></div><div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Can you get it back?</span><span class="lz-d">HA and DR copy a delete as well; a backup goes back in time; a restore drill to a new place gives a measured recovery time to compare with the promised RTO.</span></div><div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Does a checker agree?</span><span class="lz-d">Four functions read the plan files and flag monitoring and backup mistakes; each rule is tested with a deliberately wrong input.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the colour green.</strong> Every lesson of this chapter has a green signal that proves little: a workspace that is "healthy" while empty, a rule that is "enabled" while it calls nobody, a backup job that says Completed while nobody has restored it, a checker that prints "clean" while it checks nothing. Before you answer, ask what exactly the green thing proves, then look for the evidence that it does the work: rows in the table, an action on the rule, a restore you have timed.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then reread the matching section or rerun the command of that lesson. At work, the same habit is the best first week of an intern on a customer project: you may only hold a Reader role, so you read the logs, the alert rule and the backup list, and you say what evidence you saw. In an interview, "I would first check which table, which action and which restore the claim rests on" is a better answer than a guess.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Monitor documentation</span><span class="lc-sub">Metrics, logs, workspaces, diagnostic settings and KQL, the official source for questions 1 to 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Monitor alerts overview</span><span class="lc-sub">Alert types, rules and action groups, the official source for questions 5 and 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-recovery-services-vault-overview" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Recovery Services vaults overview</span><span class="lc-sub">What a vault protects, and how backup differs from replication, the official source for questions 7 and 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/site-recovery/site-recovery-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — About Azure Site Recovery</span><span class="lc-sub">What Site Recovery replicates and what it does not do, to read together with question 7.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — AWS to Azure services comparison</span><span class="lc-sub">The official map between CloudWatch and Azure Monitor, and between AWS Backup and Azure Backup, useful when you explain this chapter to someone who knows AWS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra</span>
<h2>Trước khi tin một bảng điều khiển toàn màu xanh trên Azure, bạn nói được cái gì nuôi nó, nó gọi ai lúc 02:40 và khôi phục thật sự mất bao lâu</h2>
<p class="lead">Tám tình huống rút từ Chương 7 (Azure Monitor và Log Analytics, Application Insights, cảnh báo và action group, Backup và Site Recovery, và lab). Bạn có 12 phút. Đọc kỹ cài đặt, câu truy vấn hoặc câu lệnh trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao workspace mới vẫn trống khi chưa có diagnostic setting (cài đặt chẩn đoán), và hai giá trị mặc định thời gian giữ (30 ngày) và --quota (-1, không có trần nạp mỗi ngày) nghĩa là gì (câu 1).</li>
<li>Tôi đọc được một câu KQL và nhận ra cái bẫy cho kết quả sai mà không báo lỗi: has so với contains (câu 2). Ôn lại từ bài 7.1, không có câu hỏi bên dưới: sort không ghi asc hay desc thì mặc định là giảm dần.</li>
<li>Tôi lần được một OperationId qua AppRequests, AppDependencies và AppExceptions, và biết một request hỏng không phải lúc nào cũng là exception.</li>
<li>Tôi nói được vì sao tệp telemetry phải nạp trước express (câu 4). Ôn lại từ bài 7.2, không có câu hỏi bên dưới: bảng đã lấy mẫu cần ItemCount (số bản ghi mà một dòng đại diện) để đếm đúng.</li>
<li>Tôi chọn được loại cảnh báo, cửa sổ và sàn lưu lượng của một rule tỉ lệ, và kiểm xem chính rule có action group (nhóm hành động) hay không, chứ không chỉ nhóm gửi thử được.</li>
<li>Tôi phân biệt được sao lưu với DR (khôi phục thảm hoạ) và sẵn sàng cao, và biết thời gian khôi phục thực tế chỉ biết bằng cách đo qua một buổi diễn tập khôi phục ra chỗ mới, có đồng hồ và dấu vân tay; số đo đó cho biết RTO cam kết (Recovery Time Objective, mục tiêu thời gian chấp nhận được để chạy lại) có khả thi không.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">7.1 Monitor và Log Analytics</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-2-app-insights">7.2 Application Insights</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3 Cảnh báo và runbook</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 Backup và Site Recovery</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-7-5-lab">7.5 Lab 7</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">7.1</span><span class="lz-t">Có gì tới không?</span><span class="lz-d">Workspace chỉ là kho: mỗi tài nguyên cần một diagnostic setting; hỏi KQL cẩn thận (has, sort); để mắt tới trần nạp mỗi ngày.</span></div><div class="lz-step"><span class="lz-k">7.2</span><span class="lz-t">Một request đã đi đâu?</span><span class="lz-d">OperationId nối request, dependency và exception; nạp telemetry trước express; lấy mẫu đổi nghĩa của count().</span></div><div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Ai bị gọi, và khi nào?</span><span class="lz-d">Cửa sổ và tần suất đổi tốc độ lấy tiếng ồn; rule tỉ lệ cần sàn; chính rule, không chỉ nhóm, phải trỏ tới một hành động.</span></div><div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Lấy lại được không?</span><span class="lz-d">HA và DR chép cả lệnh xoá; sao lưu cho quay về quá khứ; diễn tập khôi phục ra chỗ mới cho thời gian khôi phục đo được, để so với RTO đã cam kết.</span></div><div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Bộ kiểm có đồng ý không?</span><span class="lz-d">Bốn hàm đọc tệp kế hoạch và báo lỗi giám sát, sao lưu; mỗi luật được thử bằng một đầu vào cố tình sai.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào màu xanh.</strong> Mỗi bài của chương này có một tín hiệu xanh chứng minh rất ít: workspace "khoẻ" mà trống, rule "đã bật" mà không gọi ai, job sao lưu báo Completed mà chưa ai khôi phục thử, bộ kiểm in "sạch" mà chẳng kiểm gì. Trước khi chọn, hãy hỏi tín hiệu xanh đó chứng minh chính xác điều gì, rồi tìm bằng chứng cho thấy nó làm đúng việc: có dòng trong bảng, có action trên rule, có một lần khôi phục đã đo giờ.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi đọc lại phần tương ứng hoặc chạy lại lệnh của bài đó. Đi làm, thói quen này là tuần đầu tốt nhất của một intern ở dự án khách hàng: có thể bạn chỉ giữ role Reader (chỉ đọc), nên bạn đọc log, đọc rule cảnh báo, đọc danh sách sao lưu và nói rõ mình đã thấy bằng chứng gì. Đi phỏng vấn, trả lời "em sẽ kiểm trước xem khẳng định đó dựa vào bảng nào, action nào, lần khôi phục nào" tốt hơn là đoán.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Monitor</span><span class="lc-sub">Metric, log, workspace, diagnostic settings và KQL, nguồn chính thức cho câu 1 đến 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan cảnh báo Azure Monitor</span><span class="lc-sub">Các loại cảnh báo, rule và action group, nguồn chính thức cho câu 5 và 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/backup/backup-azure-recovery-services-vault-overview" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tổng quan Recovery Services vault</span><span class="lc-sub">Vault bảo vệ những gì, và sao lưu khác nhân bản ra sao, nguồn chính thức cho câu 7 và 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/site-recovery/site-recovery-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Giới thiệu Azure Site Recovery</span><span class="lc-sub">Site Recovery nhân bản gì và không làm gì, đọc cùng câu 7.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Đối chiếu dịch vụ AWS và Azure</span><span class="lc-sub">Bản đồ chính thức giữa CloudWatch và Azure Monitor, giữa AWS Backup và Azure Backup, hữu ích khi bạn giải thích chương này cho người đã biết AWS.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A script creates a Log Analytics workspace, then a web app and a Key Vault. Next morning the web app serves traffic normally, but the query AppServiceHTTPLogs | count in the workspace returns 0 rows and nothing shows an error. What is the most likely cause?|||Một script tạo workspace Log Analytics, rồi tạo web app và Key Vault. Sáng hôm sau web app vẫn phục vụ bình thường, nhưng truy vấn AppServiceHTTPLogs | count trong workspace trả 0 dòng và không đâu báo lỗi. Nguyên nhân khả dĩ nhất là gì?",
            "options": [
              "The default retention of 30 days has already expired, so the first day of logs was already deleted|||Thời gian giữ mặc định 30 ngày đã hết, nên log của ngày đầu tiên đã bị xoá mất rồi",
              "The workspace --quota default of -1 blocks ingestion until someone sets a positive daily cap|||Giá trị --quota mặc định -1 chặn việc nạp cho tới khi ai đó đặt trần nạp mỗi ngày là số dương",
              "No diagnostic setting sends the web app logs to this workspace, so nothing is ever delivered|||Chưa có diagnostic setting nào gửi log của web app tới workspace này, nên chẳng có gì được chuyển tới",
              "AppServiceHTTPLogs only fills after the app has been restarted once with logging switched on|||AppServiceHTTPLogs chỉ có dữ liệu sau khi app được khởi động lại một lần với ghi log đã bật"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A workspace is only a store. Each resource must have a diagnostic setting that names the workspace and the log categories (for example AppServiceHTTPLogs); without it the workspace stays empty and healthy, with no error. Option A is the tempting one: retention is 30 days by default, but a workspace created yesterday has lost nothing. Option B reads the number backwards: --quota defaults to -1, which means unlimited, not blocked. Option D invents a restart step. Fix it in the infrastructure code or with an Azure Policy that attaches the setting to every new resource. Lesson 7.1.|||Workspace chỉ là kho chứa. Mỗi tài nguyên phải có một diagnostic setting nêu rõ workspace và các loại log (ví dụ AppServiceHTTPLogs); thiếu nó thì workspace trống mà vẫn \"khoẻ\", không báo lỗi. Phương án A là cái bẫy dễ chọn: thời gian giữ mặc định là 30 ngày, nhưng workspace mới tạo hôm qua chưa mất gì. Phương án B đọc ngược con số: --quota mặc định là -1, nghĩa là không giới hạn, không phải bị chặn. Phương án D bịa ra bước khởi động lại. Cách sửa: đặt diagnostic setting trong mã hạ tầng, hoặc dùng Azure Policy tự gắn cho mọi tài nguyên mới. Bài 7.1."
          },
          {
            "question": "An intern runs AppServiceHTTPLogs | where CsUriStem has \"book\" | count and gets 0, then reports \"there are no booking requests in the logs\". The same table clearly holds lines such as /api/bookings. What went wrong?|||Một bạn intern chạy AppServiceHTTPLogs | where CsUriStem has \"book\" | count và nhận 0, rồi báo \"trong log không có request đặt phòng nào\". Cũng bảng đó rõ ràng có các dòng như /api/bookings. Chuyện gì đã sai?",
            "options": [
              "has matches whole terms: bookings is one term, book is not; use has \"bookings\" or contains \"book\"|||has khớp trọn từ: bookings là một từ, book thì không; dùng has \"bookings\" hoặc contains \"book\"",
              "has is case-sensitive, so the intern must type \"Book\" with a capital letter to match the path that is stored in the table|||has phân biệt hoa thường, nên bạn intern phải gõ \"Book\" viết hoa mới khớp với đường dẫn đang lưu trong bảng",
              "count only counts rows from the most recent hour, and the booking requests in the table were older than that hour|||count chỉ đếm các dòng trong một giờ gần nhất, còn các request đặt phòng trong bảng thì cũ hơn một giờ đó",
              "has needs the operator == written next to it, because has on its own only works on numeric columns of the table|||has cần đi kèm toán tử == viết cạnh nó, vì has đứng một mình chỉ chạy trên các cột số của bảng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "KQL has cuts the string into terms at characters that are not letters or digits, then compares whole terms: /api/bookings gives api and bookings, so has \"book\" finds nothing. contains searches a substring (slower on big data). The mistake is concluding \"no log\" from an empty answer. Option B is wrong because has is not case-sensitive (== is). Option C invents a time limit that has nothing to do with count. Option D is not KQL. Always cross-check an empty result with another form of the query. Lesson 7.1.|||has trong KQL cắt chuỗi thành các từ ở ký tự không phải chữ hay số rồi so cả từ: /api/bookings cho ra api và bookings, nên has \"book\" không thấy gì. contains tìm chuỗi con (chậm hơn trên dữ liệu lớn). Lỗi nằm ở chỗ kết luận \"không có log\" từ một kết quả rỗng. Phương án B sai vì has không phân biệt hoa thường (còn == thì có). Phương án C bịa ra giới hạn thời gian không liên quan tới count. Phương án D không phải KQL. Luôn kiểm chéo một kết quả rỗng bằng một dạng truy vấn khác. Bài 7.1."
          },
          {
            "question": "In Application Insights a request with OperationId 7456b8 returned 502 for room 21 (Success is false). AppExceptions has no row for that OperationId. A teammate says \"no exception, so the error is not ours or the data was lost\". What should you do next?|||Trong Application Insights, một request có OperationId 7456b8 trả 502 cho phòng 21 (Success là false). AppExceptions không có dòng nào cho OperationId đó. Đồng đội bảo \"không có exception thì lỗi không phải của mình hoặc dữ liệu bị mất\". Bước tiếp theo bạn nên làm gì?",
            "options": [
              "Raise the sampling rate to 100 percent and wait for the next 502 to happen, because the exception was sampled out|||Nâng tỉ lệ lấy mẫu lên 100 phần trăm rồi chờ lần 502 tiếp theo xảy ra, vì exception đã bị lấy mẫu bỏ đi",
              "Open only the AppTraces table, because every failure writes a text line there before it returns a status code|||Chỉ mở bảng AppTraces, vì mọi lỗi đều ghi một dòng chữ ở đó trước khi trả mã trạng thái",
              "Restart the app so that the missing exception is written again when the same request is replayed by a tester|||Khởi động lại app để exception còn thiếu được ghi lại khi một người kiểm thử phát lại đúng request đó",
              "Query AppDependencies with the same OperationId: the failure may be a downstream call that returned 503|||Truy vấn AppDependencies với cùng OperationId: lỗi có thể là một lời gọi đi ra trả 503"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A failed request is not always an exception. Here the code received a 503 from a dependency and answered 502, so nothing was thrown: the evidence is a row in AppDependencies, joined to the request by OperationId, the thread that ties requests, dependencies and exceptions together. Option A is the tempting one: sampling decides which traces are kept, but it keeps or drops a whole trace by its id, so the request row would be missing too. Options B and C guess instead of following the thread. Lesson 7.2.|||Một request hỏng không phải lúc nào cũng là exception. Ở đây mã nhận 503 từ một dependency rồi trả 502 nên không có gì bị ném ra: bằng chứng là một dòng trong AppDependencies, nối với request qua OperationId, sợi chỉ buộc request, dependency và exception lại. Phương án A là cái bẫy dễ chọn: lấy mẫu quyết định giữ trace nào, nhưng giữ hay bỏ cả trace theo id, nên dòng request cũng sẽ mất theo. Phương án B và C là đoán mò thay vì lần theo sợi chỉ. Bài 7.2."
          },
          {
            "question": "A Node app sets up Application Insights. The connection string is confirmed correct and the process logs no error, yet ten minutes after real traffic AppRequests is empty. The entry file starts with: import express from \"express\"; import { useMicrosoftOpenTelemetry } from \"@microsoft/opentelemetry\"; useMicrosoftOpenTelemetry({ /* connection string from the environment */ }); const app = express(); What is the fix?|||Một app Node đã cài Application Insights. Chuỗi kết nối đã kiểm đúng và tiến trình không in lỗi nào, vậy mà mười phút sau khi có lưu lượng thật, AppRequests vẫn trống. Tệp vào của app bắt đầu bằng: import express from \"express\"; import { useMicrosoftOpenTelemetry } from \"@microsoft/opentelemetry\"; useMicrosoftOpenTelemetry({ /* chuỗi kết nối lấy từ biến môi trường */ }); const app = express(); Cách sửa là gì?",
            "options": [
              "Replace the import of express with require, because the telemetry library only supports old CommonJS modules|||Đổi import express thành require, vì thư viện telemetry chỉ hỗ trợ kiểu module CommonJS cũ",
              "Load the telemetry file first, e.g. node --import ./telemetry.mjs server.mjs, then send a request|||Nạp tệp telemetry trước, ví dụ node --import ./telemetry.mjs server.mjs, rồi gửi một request",
              "Set the sampling ratio to 0.1 so that the library has fewer spans to hand over to the exporter at the end|||Đặt tỉ lệ lấy mẫu là 0.1 để thư viện có ít span hơn phải giao cho bộ xuất dữ liệu ở cuối chuỗi",
              "Call the setup function a second time after app.listen so that it can see the routes that already exist|||Gọi hàm khởi tạo lần thứ hai sau app.listen để nó có thể thấy các route đã có sẵn trong app"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The telemetry library must hook the libraries it measures before they are loaded. With import express first, express is already loaded and never instrumented, so the app runs fine and Application Insights sees nothing. Loading the telemetry file first (node --import) fixes the order; then send a request and wait a few minutes. Option A confuses module style with load order. Option C would shrink the data, not create it. Option D makes it worse, since the lesson says not to start two instances in one app. Lesson 7.2.|||Thư viện telemetry phải \"móc\" các thư viện nó đo trước khi chúng được nạp. Với import express chạy trước, express đã nạp xong mà chưa được đo, nên app vẫn chạy tốt còn Application Insights không thấy gì. Nạp tệp telemetry trước (node --import) sửa đúng thứ tự; rồi gửi một request và chờ vài phút. Phương án A nhầm kiểu module với thứ tự nạp. Phương án C chỉ làm dữ liệu ít đi chứ không tạo ra dữ liệu. Phương án D còn tệ hơn, vì bài dặn không khởi tạo hai bản trong một ứng dụng. Bài 7.2."
          },
          {
            "question": "A log alert rule runs this KQL every 5 minutes and fires when it returns a row: AppRequests | summarize total = count(), failed = countif(ResultCode startswith \"5\") | extend rate = todouble(failed) / total | where rate > 0.05. At 03:04 one request failed out of five and the on-call engineer was woken. Daytime traffic is heavy, so the ratio must stay. What is the fix?|||Một rule cảnh báo log chạy câu KQL này mỗi 5 phút và kêu khi nó trả về một dòng: AppRequests | summarize total = count(), failed = countif(ResultCode startswith \"5\") | extend rate = todouble(failed) / total | where rate > 0.05. Lúc 03:04 một request trong năm request bị lỗi và người trực bị đánh thức. Ban ngày lưu lượng lớn nên phải giữ tỉ lệ. Cách sửa là gì?",
            "options": [
              "Raise the threshold from 0.05 to 0.25, because one failure in five requests is only 20 percent|||Nâng ngưỡng từ 0.05 lên 0.25, vì một lỗi trong năm request chỉ là 20 phần trăm",
              "Shorten the window to 1 minute, so that each evaluation looks at fewer requests and is more precise|||Rút cửa sổ xuống 1 phút để mỗi lần chấm chỉ nhìn ít request hơn, nhờ đó chính xác hơn",
              "Switch to a metric rule that fires when Http5xx is greater than 5, and delete the ratio rule|||Đổi sang rule metric kêu khi Http5xx lớn hơn 5, và xoá rule tỉ lệ",
              "Add where total >= N with N from real traffic, and keep a separate rule for \"no requests at all\"|||Thêm where total >= N theo lưu lượng thật, và một rule riêng cho \"không có request nào\""
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A ratio rule has no floor: with very little traffic a single failed request is a large percentage. Adding total >= N makes the rule stay silent when there is too little data to judge; choose N from your real traffic. The second rule covers the opposite gap: if the app dies and traffic falls to zero, the ratio rule is silent too. Option A only moves the problem (one failure in three requests is 33 percent). Option B makes it worse: fewer requests per window means a bigger swing. Option C drops the ratio that the question says must stay. Lesson 7.3.|||Rule tỉ lệ không có sàn: lưu lượng rất ít thì một request hỏng đã là phần trăm lớn. Thêm total >= N khiến rule im lặng khi chưa đủ dữ liệu để phán đoán; chọn N theo lưu lượng thật. Rule thứ hai che lỗ hổng ngược lại: nếu app chết hẳn và lưu lượng về 0 thì rule tỉ lệ cũng im lặng. Phương án A chỉ dời vấn đề (một lỗi trong ba request là 33 phần trăm). Phương án B làm tệ hơn: càng ít request trong cửa sổ thì dao động càng lớn. Phương án C bỏ mất tỉ lệ mà đề đã nói phải giữ. Bài 7.3."
          },
          {
            "question": "The team creates a metric alert with az monitor metrics alert create --name alert-labflow-5xx --scopes \"$APP_ID\" --condition \"total Http5xx > 5\" --window-size 5m --evaluation-frequency 1m --severity 1, with no --action. They press \"send test\" on the action group and the email arrives. At 02:40 the app returns 5xx for twenty minutes and nobody is called. Why?|||Đội tạo một cảnh báo metric bằng az monitor metrics alert create --name alert-labflow-5xx --scopes \"$APP_ID\" --condition \"total Http5xx > 5\" --window-size 5m --evaluation-frequency 1m --severity 1, không có --action. Họ bấm \"gửi thử\" trên action group và email tới nơi. Lúc 02:40 app trả 5xx suốt hai mươi phút mà không ai bị gọi. Vì sao?",
            "options": [
              "A window of 5 minutes is too short for severity 1, so the rule can never reach the Fired state at all|||Cửa sổ 5 phút quá ngắn cho mức nghiêm trọng 1, nên rule hoàn toàn không thể tới trạng thái Fired",
              "The rule has no action group; the test only proves the group works, not the rule|||Rule chưa gắn action group nào; gửi thử chỉ chứng minh nhóm chạy được, không chứng minh rule",
              "The test email went to the spam folder, which proves that the production alert emails will also go there|||Email gửi thử rơi vào thư rác, điều đó chứng minh email cảnh báo thật cũng sẽ rơi vào đúng chỗ đó",
              "Http5xx is a log table and cannot be used in a metric alert, so Azure quietly disabled the rule for you|||Http5xx là một bảng log nên không dùng được trong cảnh báo metric, vì vậy Azure đã âm thầm tắt rule giúp bạn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A rule becomes a notification only through an action group attached to it (the --action option). The test-notification command sends a message through the group and says nothing about whether any rule uses it. The rule can go Fired and nobody is told. Check the rule itself, listing its actions, like the live audit in lab 7. Option A invents a minimum window for severity 1. Option C contradicts the question (the test arrived). Option D is wrong: Http5xx is a metric of App Service. Lessons 7.3 and 7.5.|||Một rule chỉ thành thông báo nhờ một action group gắn vào nó (tuỳ chọn --action). Lệnh gửi thử đi qua nhóm và không nói gì về việc có rule nào dùng nhóm đó không. Rule có thể sang Fired mà không ai được báo. Phải kiểm chính rule, liệt kê các action của nó, như bước kiểm trực tiếp ở lab 7. Phương án A bịa ra cửa sổ tối thiểu cho mức 1. Phương án C mâu thuẫn với đề (email thử đã tới). Phương án D sai: Http5xx là một metric của App Service. Bài 7.3 và 7.5."
          },
          {
            "question": "A customer has Azure Site Recovery replicating a VM to a second region. Someone runs a command that deletes the data folder inside the VM by mistake, and it is noticed three days later. The manager says \"we are covered, we have DR\". What is the accurate answer?|||Một khách hàng dùng Azure Site Recovery nhân bản một VM sang vùng thứ hai. Có người lỡ chạy lệnh xoá thư mục dữ liệu bên trong VM, và ba ngày sau mới bị phát hiện. Quản lý nói \"ta an toàn rồi, ta có DR\". Câu trả lời chính xác là gì?",
            "options": [
              "Not covered: the replication copies the deletion too, so a backup such as Azure Backup is needed|||Chưa an toàn: nhân bản chép luôn lệnh xoá, nên cần một bản sao lưu như Azure Backup",
              "Covered: fail over to the second region and the folder comes back, because the copy there was not deleted|||An toàn: failover sang vùng thứ hai là thư mục quay lại, vì bản ở đó chưa bị xoá",
              "Covered: Site Recovery keeps one recovery point per year, so choose the point from last year and restore the folder|||An toàn: Site Recovery giữ một điểm khôi phục mỗi năm, nên chọn điểm của năm ngoái và khôi phục thư mục",
              "Not covered, but only because the replication is asynchronous; with synchronous replication the delete would be undone|||Chưa an toàn, nhưng chỉ vì nhân bản bất đồng bộ; nếu nhân bản đồng bộ thì lệnh xoá sẽ được hoàn tác"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "High availability and DR protect against losing a machine, a zone or a whole region; a backup protects against a delete, corruption or malware, because it lets you go back to a point in the past. Site Recovery copies disk writes continuously, so the delete reaches the target region as well. Site Recovery keeps recovery points for only about 24 hours by default, so when the delete is noticed late (here, three days later) no point from before the delete is left. It is also not a data-recovery tool, so it cannot replace Azure Backup. Option B is the tempting one: it would work only if the delete were noticed within hours and you chose an older recovery point; the latest copy in the second region already lacks the folder. Option C invents the yearly point. Option D would not undo anything: synchronous copying copies the delete even faster. Lesson 7.4.|||Sẵn sàng cao và DR chống mất một máy, một zone hay cả vùng; sao lưu chống lệnh xoá, dữ liệu hỏng, mã độc vì cho phép quay về một thời điểm trong quá khứ. Site Recovery chép các lần ghi đĩa liên tục, nên lệnh xoá cũng sang vùng đích. Site Recovery mặc định chỉ giữ điểm khôi phục khoảng 24 giờ, nên nếu phát hiện muộn (ở đây là ba ngày sau) thì không còn điểm nào trước lúc xoá. Nó cũng không phải công cụ khôi phục dữ liệu, nên không thay được Azure Backup. Phương án B là cái bẫy dễ chọn: nó chỉ có thể cứu được nếu phát hiện trong vài giờ và chọn một điểm khôi phục cũ hơn; bản mới nhất ở vùng hai đã mất thư mục rồi. Phương án C bịa ra điểm theo năm. Phương án D không hoàn tác được gì: chép đồng bộ còn chép lệnh xoá nhanh hơn. Bài 7.4."
          },
          {
            "question": "The backup job of a customer VM has shown Completed every night for three months. The customer asks \"if the VM is deleted tonight, how long until it is back?\". Nobody has ever restored it. What is the best way to answer with a number you can defend?|||Job sao lưu VM của một khách hàng báo Completed mỗi đêm suốt ba tháng. Khách hỏi \"nếu tối nay VM bị xoá thì bao lâu có lại?\". Chưa ai từng khôi phục thử. Cách tốt nhất để trả lời bằng một con số bảo vệ được là gì?",
            "options": [
              "Read the retention rules in the backup policy, because they tell you how long a full recovery will take|||Đọc các luật thời gian giữ trong chính sách sao lưu, vì chúng cho biết một lần khôi phục đầy đủ mất bao lâu",
              "Use Replace existing on the real VM in a quiet hour, so that the drill proves the real thing from end to end|||Dùng Replace existing trên chính VM thật vào giờ vắng, để buổi tập chứng minh được thứ thật từ đầu đến cuối",
              "Run a drill: restore to a new place with a clock running, check a known fingerprint, record the time|||Chạy một buổi diễn tập: khôi phục sang chỗ mới có đồng hồ chạy, kiểm một dấu vân tay đã biết, ghi lại thời gian",
              "Estimate it from the disk size and the network speed, since the vault will copy back at a steady rate|||Ước lượng từ dung lượng đĩa và tốc độ mạng, vì vault sẽ chép ngược về với một tốc độ đều đặn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The real recovery time (from the incident until the service runs again) is known only by measuring it; that measured figure tells you whether the RTO you promised the customer (the Recovery Time Objective, a target) is feasible. A good drill restores to a new VM or new resource group, so the running machine is untouched: put a recognizable fingerprint in before the backup, start the clock, restore, check the app like a user would, write down the measured time and the problems, then clean up and fix the runbook. A Completed job only says that data was copied. Option A confuses retention (how long a point is kept) with recovery time, which a policy cannot give. Option B overwrites the production disks and is for real failures, not for practice. Option D is a guess. Lesson 7.4 and the restore line of the lab 7 check.|||Thời gian khôi phục thực tế (từ lúc sự cố tới khi dịch vụ chạy lại) chỉ biết bằng cách đo; số đo đó cho biết RTO cam kết với khách (Recovery Time Objective, mục tiêu thời gian) có khả thi không. Một buổi diễn tập tốt khôi phục ra VM mới hoặc resource group mới, để máy đang chạy không bị đụng: đặt một dấu vân tay dễ nhận ra trước khi sao lưu, bật đồng hồ, khôi phục, kiểm app như người dùng, ghi lại thời gian đo và các vấp váp, rồi dọn và sửa runbook. Job Completed chỉ nói dữ liệu đã được chép. Phương án A nhầm thời gian giữ (một điểm được giữ bao lâu) với thời gian khôi phục. Phương án B ghi đè đĩa production và dành cho hỏng thật, không để tập. Phương án D là đoán. Bài 7.4 và dòng khôi phục của bộ kiểm lab 7."
          }
        ]
      },
    },
  ],
};
