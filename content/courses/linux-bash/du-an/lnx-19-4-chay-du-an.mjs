export default {
  title: "19.4 — Running a project: npm, mvn, environment variables, busy ports, background servers|||19.4 — Chạy dự án: npm, mvn, biến môi trường, cổng bị chiếm, máy chủ chạy nền",
  slug: "lnx-19-4-chay-du-an",
  type: 'LESSON',
  isFreePreview: true,
  description: "Khởi chạy dự án Node.js và Java từ terminal: đọc scripts trong package.json, npm ci khác npm install, npx, mvn test/-q/-Dtest và ./mvnw, truyền biến môi trường với node --env-file, gỡ kẹt cổng EADDRINUSE (kèm bẫy next-server), và chạy máy chủ nền có log, vòng chờ curl và dừng sạch.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.4 · Working inside a real project</span>
<h2>Start, configure, inspect, and stop any Node or Java project cleanly</h2>
<p class="lead">Reading code and running unit tests only take you halfway — sooner or later you need to boot the actual server, feed it the right configuration, clear a port that another process forgot to release, and run it in the background while your terminal stays free. This lesson turns running Node.js (<code>npm</code>/<code>npx</code>) and Java (<code>mvn</code>/<code>./mvnw</code>) projects from guesswork into a repeatable terminal habit.</p>

<h3>Which files control how a project runs?</h3>
<p>Think of entering a kitchen you have never cooked in before: you do not turn on random burners first — you check the recipe card and see which switches control which stove. In a software repository you just cloned (after the five-minute survey from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1</a>), five files tell you almost everything about how to build, test, and start the project:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>package.json</code> (Node.js / Next.js / Express)</div><div class="lz-nsub">Its <code>"scripts"</code> block is the project's command menu: how to start, run in watch mode, lint, build, and test.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>package-lock.json</code> (Node.js lockfile)</div><div class="lz-nsub">Pins the exact version and hash of every dependency so <code>npm ci</code> builds the identical tree on your laptop and on CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>.env</code> and <code>.env.example</code></div><div class="lz-nsub"><code>.env.example</code> is committed to Git as a template of required settings; <code>.env</code> holds your real local values and stays git-ignored.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>pom.xml</code> (Java / Spring Boot — Maven)</div><div class="lz-nsub">Declares the Java version, libraries (such as JUnit), and plugins that power <code>mvn test</code> and <code>mvn package</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>./mvnw</code> and <code>.mvn/wrapper/</code> (Maven Wrapper)</div><div class="lz-nsub">Pins the exact Maven version inside the repo so every developer and CI server runs the same Maven without global mismatches.</div></div></div>
</div>

<p>The sample is still the shopping cart from <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1</a>, in a folder of its own. For the scripts, a <code>.env</code> file, a local binary inside <code>node_modules/.bin</code>, and a server that shuts down gracefully, run the block below (on zsh, type <code>setopt interactivecomments</code> first) to create <code>~/thu-linux/gio-hang-4</code> (zero <code>npm install</code> needed). On Windows, run every command in this lesson inside Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3 — Windows: WSL2, Git Bash, and CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Create ~/thu-linux/gio-hang-4 for this lesson (pure Node.js, zero packages to install)</span>
mkdir -p ~/thu-linux/gio-hang-4/src ~/thu-linux/gio-hang-4/test ~/thu-linux/gio-hang-4/node_modules/.bin
cd ~/thu-linux/gio-hang-4

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js",
    "test": "node --test",
    "check": "node --check src/server.js &amp;&amp; node --check src/cart.js",
    "config": "node src/config.js"
  }
}
EOF

cat &gt; .env &lt;&lt;'EOF'
# Local run settings — NEVER commit this file to Git
PORT=21510
CURRENCY=VND
SHIPPING_FLAT_VND=25000
APP_LABEL="Gio Hang Local"
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
export function calcTotal(items, shippingFlatVnd = 30000) {
  const subtotal = items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
  const shipping = subtotal &gt;= 300000 || subtotal === 0 ? 0 : shippingFlatVnd;
  return { subtotal, shipping, total: subtotal + shipping };
}
EOF

cat &gt; src/config.js &lt;&lt;'EOF'
const config = {
  port: Number(process.env.PORT || 3000),
  currency: process.env.CURRENCY || 'VND',
  shippingFlatVnd: Number(process.env.SHIPPING_FLAT_VND || 30000),
  appLabel: process.env.APP_LABEL || 'Mac dinh',
};
console.log(JSON.stringify(config));
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';

const PORT = Number(process.env.PORT || 21510);
const DELAY = Number(process.env.STARTUP_DELAY_MS || 0);

if (process.env.REQUIRE_SECRET === '1' &amp;&amp; !process.env.API_SECRET) {
  console.error('[FATAL] Thieu bien moi truong API_SECRET');
  process.exit(1);
}

const server = http.createServer((req, res) =&gt; {
  console.log('[REQ] ' + req.method + ' ' + req.url);
  if (req.method === 'GET' &amp;&amp; req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, service: 'gio-hang', port: PORT }));
  }
  if (req.method === 'GET' &amp;&amp; req.url === '/api/cart') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ items: [], total: 0 }));
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
});

process.on('SIGTERM', () =&gt; {
  console.log('[STOP] Nhan SIGTERM, dong ket noi va thoat sach');
  server.close(() =&gt; process.exit(0));
});

console.log('[BOOT] Dang khoi tao gio-hang...');
setTimeout(() =&gt; {
  server.listen(PORT, '127.0.0.1', () =&gt; {
    console.log('[READY] gio-hang listening on http://127.0.0.1:' + PORT);
  });
}, DELAY);
EOF

cat &gt; test/cart.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcTotal } from '../src/cart.js';

test('tinh tong don co phi ship', () =&gt; {
  const res = calcTotal([{ price: 120000, qty: 2 }], 30000);
  assert.strictEqual(res.total, 270000);
});

test('don tu 300000 duoc mien phi ship', () =&gt; {
  const res = calcTotal([{ price: 150000, qty: 2 }], 30000);
  assert.strictEqual(res.shipping, 0);
  assert.strictEqual(res.total, 300000);
});
EOF

cat &gt; node_modules/.bin/kiem-tra-nhanh &lt;&lt;'EOF'
#!/usr/bin/env bash
echo "kiem-tra-nhanh: tim thay $(ls src/*.js | wc -l | tr -d ' ') tep trong src/"
EOF
chmod +x node_modules/.bin/kiem-tra-nhanh</code></pre>

<h3>Node.js projects: reading scripts, npm run, npm ci vs npm install, and npx</h3>
<p>When you land in a Node.js repository, you do not even need to open <code>package.json</code> in an editor just to discover its commands. Typing <code>npm run</code> with <strong>no arguments</strong> prints every script defined in <code>package.json</code>, split into two clear groups:</p>

<pre><code class="language-bash"><span class="tok-comment"># List every script in package.json without opening the file</span>
npm run</code></pre>
<div class="out">Lifecycle scripts included in gio-hang@1.2.0:
  start
    node src/server.js
  test
    node --test
available via &#96;npm run&#96;:
  dev
    node --watch src/server.js
  check
    node --check src/server.js &amp;&amp; node --check src/cart.js
  config
    node src/config.js</div>

<p>Read those two headings carefully — they answer a question every beginner trips over: why does <code>npm start</code> work without <code>run</code>, while <code>npm dev</code> fails? <strong>Lifecycle scripts</strong> (such as <code>start</code>, <code>test</code>, <code>stop</code>, <code>restart</code>) have built-in npm shorthand commands (<code>npm start</code>, <code>npm test</code>). Every custom name a team invents (<code>dev</code>, <code>build</code>, <code>lint</code>, <code>check</code>) must be launched via <code>npm run &lt;name&gt;</code>.</p>
<p>Let us run our custom <code>check</code> script (which runs <code>node --check</code> to syntax-check a file without executing it; it takes <strong>one file at a time</strong>, and silently ignores a second file name, hence the <code>&amp;&amp;</code>) and pass a filter flag through <code>npm test</code> using the standalone <code>--</code> separator (introduced in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Lesson 19.3</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Run a custom script (requires "run")</span>
npm run check
echo "exit=$?"

<span class="tok-comment"># Forward extra flags to the underlying test command using "--"</span>
npm test -- --test-name-pattern="mien phi ship"</code></pre>
<div class="out">&gt; gio-hang@1.2.0 check
&gt; node --check src/server.js &amp;&amp; node --check src/cart.js

exit=0
&gt; gio-hang@1.2.0 test
&gt; node --test --test-name-pattern=mien phi ship

✔ don tu 300000 duoc mien phi ship (0.469125ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 72.707</div>

<p><em>(One run measured on the Mac this lesson was written on: macOS arm64, Node 26.8.1, npm 11.19.0 — timings on your machine will differ.)</em></p>
<p>Tip: if you pipe a script's output to another tool (like <code>jq</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Lesson 19.6</a>), npm's two header lines (<code>&gt; gio-hang@1.2.0 ...</code>) will break JSON parsing. Add <code>-s</code> (<code>--silent</code>) — <code>npm run -s config</code> — to hide those banner lines.</p>

<h4>npx: run a project-local tool without installing it globally</h4>
<p>Inside real projects, tools like <code>prisma</code>, <code>tsc</code> (TypeScript), <code>eslint</code>, or <code>next</code> live inside <code>./node_modules/.bin/</code> — not in <code>/usr/local/bin</code>. Different repos often need different versions (Project A on Prisma 5, Project B on Prisma 6). Instead of installing one global version that breaks half your projects, run them with <strong><code>npx</code></strong> (<em>Node Package Execute</em>): it checks <code>./node_modules/.bin</code> first and runs the exact version installed for this repo.</p>

<pre><code class="language-bash"><span class="tok-comment"># Run a local binary inside node_modules/.bin; --no-install refuses network downloads</span>
npx --no-install kiem-tra-nhanh</code></pre>
<div class="out">kiem-tra-nhanh: tim thay 3 tep trong src/</div>

<p>Remember that <code>--no-install</code> flag! Without it, if you make a tiny typo in a command name (say <code>npx prsma</code> instead of <code>npx prisma</code>), <code>npx</code> can ask to download a stranger's package from the public npm registry and run it immediately — a classic <strong>typosquatting</strong> (fake look-alike package name) attack vector. On a server or inside scripts, always add <code>--no-install</code> so <code>npx</code> only ever runs binaries already installed in <code>node_modules/.bin</code>.</p>

<h4>npm ci vs npm install: never confuse them in CI or Docker</h4>
<p>Beginners almost always run <code>npm install</code> everywhere, including inside Dockerfiles and CI pipelines. That is a subtle source of "works on my laptop, fails in production" bugs. Compare the two commands side by side:</p>

<table>
<thead>
<tr><th>Behavior</th><th><code>npm install</code></th><th><code>npm ci</code> (Clean Install)</th></tr>
</thead>
<tbody>
<tr><td>Existing <code>node_modules/</code></td><td>Keeps it and patches differences (stale files can linger).</td><td><strong>Deletes <code>node_modules/</code> completely</strong> and reinstalls from scratch.</td></tr>
<tr><td><code>package-lock.json</code></td><td>Creates it if missing, and <strong>modifies</strong> it whenever it no longer matches <code>package.json</code>.</td><td><strong>Strictly reads</strong> <code>package-lock.json</code>; never modifies it.</td></tr>
<tr><td>Missing or mismatched lockfile</td><td>Quietly resolves latest matching versions from the registry.</td><td><strong>Fails immediately</strong> with an error so drift is caught early.</td></tr>
<tr><td>When to use</td><td>Adding/updating a package on your dev machine.</td><td>Cloning a teammate's repo, GitHub Actions CI, and <code>Dockerfile</code> builds.</td></tr>
</tbody>
</table>

<p>Watch what happens when you run <code>npm ci</code> in a folder without <code>package-lock.json</code> — it refuses to guess versions and stops cleanly with exit code <code>1</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Without package-lock.json, npm ci refuses to guess and exits 1</span>
npm ci
echo "exit=$?"</code></pre>
<div class="out">npm error code EUSAGE
npm error
npm error The &#96;npm ci&#96; command can only install with an existing package-lock.json or
npm error npm-shrinkwrap.json with lockfileVersion &gt;= 1. Run an install with npm@5 or
npm error later to generate a package-lock.json file, then try again.
...
exit=1</div>

<p>Also keep a security eye on package installation: both <code>npm install</code> and <code>npm ci</code> execute third-party <code>postinstall</code> scripts by default. When inspecting an unfamiliar, untrusted repository from the internet, read <code>package.json</code> first or run with <code>--ignore-scripts</code> until you trust its dependencies.</p>

<h3>Java &amp; Spring Boot projects: mvn test, mvn -q, mvn -Dtest=…, and ./mvnw</h3>
<p>You will run into Java/Spring Boot backends at school and in companies like FPT Software. Instead of <code>package.json</code>, Maven projects are driven by <code>pom.xml</code> (<em>Project Object Model</em> — see <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot — Lesson 0.2: Anatomy of a Spring Boot project</a> for the full layout). Create a tiny standalone Maven project <code>~/thu-linux/gio-hang-java</code> to practice the exact commands you will use on day one:</p>

<pre><code class="language-bash"><span class="tok-comment"># Create a minimal Java 21 + JUnit 5 Maven project in ~/thu-linux/gio-hang-java</span>
mkdir -p ~/thu-linux/gio-hang-java/src/main/java/com/giohang
mkdir -p ~/thu-linux/gio-hang-java/src/test/java/com/giohang
cd ~/thu-linux/gio-hang-java

cat &gt; pom.xml &lt;&lt;'EOF'
&lt;project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd"&gt;
  &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
  &lt;groupId&gt;com.giohang&lt;/groupId&gt;
  &lt;artifactId&gt;gio-hang-java&lt;/artifactId&gt;
  &lt;version&gt;1.0.0&lt;/version&gt;

  &lt;properties&gt;
    &lt;maven.compiler.release&gt;21&lt;/maven.compiler.release&gt;
    &lt;project.build.sourceEncoding&gt;UTF-8&lt;/project.build.sourceEncoding&gt;
  &lt;/properties&gt;

  &lt;dependencies&gt;
    &lt;dependency&gt;
      &lt;groupId&gt;org.junit.jupiter&lt;/groupId&gt;
      &lt;artifactId&gt;junit-jupiter&lt;/artifactId&gt;
      &lt;version&gt;5.12.2&lt;/version&gt;
      &lt;scope&gt;test&lt;/scope&gt;
    &lt;/dependency&gt;
  &lt;/dependencies&gt;

  &lt;build&gt;
    &lt;plugins&gt;
      &lt;plugin&gt;
        &lt;groupId&gt;org.apache.maven.plugins&lt;/groupId&gt;
        &lt;artifactId&gt;maven-surefire-plugin&lt;/artifactId&gt;
        &lt;version&gt;3.5.3&lt;/version&gt;
      &lt;/plugin&gt;
    &lt;/plugins&gt;
  &lt;/build&gt;
&lt;/project&gt;
EOF

cat &gt; src/main/java/com/giohang/CartService.java &lt;&lt;'EOF'
package com.giohang;

public class CartService {
    public long apMaGiam10(long tamTinh) {
        return Math.round(tamTinh * 0.9);
    }

    public long tinhPhiShip(long sauGiam) {
        return sauGiam &gt;= 300_000 ? 0 : 30_000;
    }
}
EOF

cat &gt; src/test/java/com/giohang/CartServiceTest.java &lt;&lt;'EOF'
package com.giohang;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CartServiceTest {
    private final CartService service = new CartService();

    @Test
    void apMaGiam10() {
        assertEquals(180_000, service.apMaGiam10(200_000));
    }

    @Test
    void mienPhiShipTu300k() {
        assertEquals(0, service.tinhPhiShip(300_000));
        assertEquals(30_000, service.tinhPhiShip(250_000));
    }
}
EOF</code></pre>

<p>Now run the full test suite with <code>mvn test</code> (the first run on a brand-new machine needs internet once to cache JUnit into <code>~/.m2/repository</code>; subsequent runs work even offline with <code>-o</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Compile main + test code and run all JUnit tests</span>
mvn test</code></pre>
<div class="out">[INFO] Scanning for projects...
[INFO] ---------------------&lt; com.giohang:gio-hang-java &gt;----------------------
[INFO] Building gio-hang-java 1.0.0
[INFO]   from pom.xml
...
[INFO] --- compiler:3.13.0:compile (default-compile) @ gio-hang-java ---
[INFO] Compiling 1 source file with javac [debug release 21] to target/classes
...
[INFO] --- surefire:3.5.3:test (default-test) @ gio-hang-java ---
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running com.giohang.CartServiceTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.023 s -- in com.giohang.CartServiceTest
[INFO] Results:
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  1.049 s</div>

<p><em>(One run measured on the Mac this lesson was written on: macOS arm64, Maven 3.9.11, JDK 21, using offline cached dependencies <code>-o -B -ntp</code> — timings on your machine will differ.)</em></p>
<p>Notice how chatty Maven is by default: 30+ <code>[INFO]</code> lines just for two tests! Two flags make Maven dramatically faster to read and run every day:</p>
<ul>
<li><strong><code>mvn -q test</code></strong> (<code>-q</code> = <em>quiet</em>): hides all <code>[INFO]</code> lines and prints <strong>only errors</strong>. If everything passes, the screen stays completely clean and exit code is <code>0</code> — ideal inside shell scripts and <code>&amp;&amp;</code> chains.</li>
<li><strong><code>mvn -Dtest=ClassName#methodName test</code></strong> (<code>-D</code> = <em>define system property</em>): Maven's direct counterpart to <code>node --test --test-name-pattern</code>. It runs <strong>one</strong> test class or <strong>one</strong> test method instead of waiting for hundreds of Spring Boot tests.</li>
<li>Bonus CI flags worth recognizing: <code>-B</code> (<em>batch mode</em> — non-interactive), <code>-ntp</code> (<em>no-transfer-progress</em> — stops download progress bars from flooding logs), and <code>-o</code> (<em>offline</em> — uses only local <code>~/.m2</code> cache).</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># 1. Quiet mode: silent on success, prints errors on failure</span>
mvn -q test
echo "exit=$?"

<span class="tok-comment"># 2. Run only ONE test method inside CartServiceTest</span>
mvn -Dtest=CartServiceTest#apMaGiam10 test</code></pre>
<div class="out">exit=0
...
[INFO] Running com.giohang.CartServiceTest
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.020 s -- in com.giohang.CartServiceTest
[INFO] Results:
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
[INFO] Total time:  0.670 s</div>

<h4>What is ./mvnw (Maven Wrapper)?</h4>
<p>When you open a Spring Boot repository, you will almost always see two extra files at the project root: <code>mvnw</code> (for macOS/Linux) and <code>mvnw.cmd</code> (for Windows), along with <code>.mvn/wrapper/maven-wrapper.properties</code>. Think of <code>./mvnw</code> like the exact-size Allen wrench included inside a flat-pack furniture box: instead of hoping every teammate installed Maven 3.9.11 globally (and debugging weird errors when one person has Maven 3.6), the repository carries a tiny wrapper script that automatically downloads and runs the <strong>exact</strong> Maven version declared in <code>maven-wrapper.properties</code>. Rule of thumb: <strong>if <code>./mvnw</code> exists in the repo, run <code>./mvnw test</code> (or <code>./mvnw spring-boot:run</code>) instead of bare <code>mvn</code>.</strong> (If Linux/macOS says <code>Permission denied</code>, run <code>chmod +x mvnw</code> once.)</p>

<h3>Environment variables when starting a project: one-command prefix, .env, and node --env-file</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Lesson 8.3 — Environment variables in practice, and where secrets go</a>: how shell variables differ from <code>export</code>, why a child cannot modify its parent's environment, why <code>source .env</code> executes shell code, and where production secrets belong. Here we skip those fundamentals and focus on <strong>configuring a single project run cleanly</strong> using command prefixes and Node's built-in <code>--env-file</code> flag.</p></div>

<p>Back in <code>~/thu-linux/gio-hang-4</code>, let us test five ways to configure <code>src/config.js</code> (and the exact same pattern works with <code>npm start</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Default values (no env vars set)</span>
node src/config.js

<span class="tok-comment"># 2. Pass env vars for THIS ONE COMMAND ONLY — does not pollute your shell</span>
PORT=21511 SHIPPING_FLAT_VND=0 npm run -s config
echo "PORT trong shell sau lenh: [&#36;{PORT:-}]"

<span class="tok-comment"># 3. Load .env natively with Node (zero dotenv package, no shell code execution)</span>
node --env-file=.env src/config.js

<span class="tok-comment"># 4. Precedence check: command-line env var overrides .env!</span>
PORT=21512 node --env-file=.env src/config.js

<span class="tok-comment"># 5. Optional file: do not crash if .env.local is missing (Node 22.9+ / Node 26)</span>
node --env-file-if-exists=.env.local --env-file=.env src/config.js
echo "exit=$?"</code></pre>
<div class="out">{"port":3000,"currency":"VND","shippingFlatVnd":30000,"appLabel":"Mac dinh"}
{"port":21511,"currency":"VND","shippingFlatVnd":0,"appLabel":"Mac dinh"}
PORT trong shell sau lenh: []
{"port":21510,"currency":"VND","shippingFlatVnd":25000,"appLabel":"Gio Hang Local"}
{"port":21512,"currency":"VND","shippingFlatVnd":25000,"appLabel":"Gio Hang Local"}
.env.local not found. Continuing without it.
{"port":21510,"currency":"VND","shippingFlatVnd":25000,"appLabel":"Gio Hang Local"}
exit=0</div>

<p>Compare that output with the five commands. Three practical rules come out of it:</p>
<ol>
<li><strong>One-command prefix stays scoped:</strong> <code>PORT=21511 ... npm start</code> (or <code>npm run -s config</code>) passes <code>PORT=21511</code> to npm and its child Node process, and leaves <code>PORT</code> completely unset in your terminal afterward.</li>
<li><strong><code>node --env-file=.env</code> beats <code>source .env</code>:</strong> Built into Node.js (both Node 22 on Linux and Node 26.8.1 on macOS), it parses <code>KEY=VALUE</code> pairs strictly as data — so even if a malicious repo slipped <code>$(curl evil.example)</code> inside a <code>.env</code>, Node will <em>not</em> execute it as a shell command. "Safer" is not "safe", though: a <code>NODE_OPTIONS=--require ./x.cjs</code> line in that file still makes Node load and run <code>x.cjs</code>. Read a stranger's <code>.env</code> before using it. (For subtler <code>.env</code> format quirks across Docker/dotenv/systemd, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-3-env-khong-phai-mot-dinh-dang">Deploy VPS — Lesson 4.3: .env is not one format</a>.)</li>
<li><strong>Explicit environment overrides <code>.env</code>:</strong> In command #4, <code>.env</code> contained <code>PORT=21510</code>, yet <code>PORT=21512 node --env-file=.env</code> used <code>21512</code>. That lets you keep team defaults in <code>.env</code> while overriding just one variable on the fly (for instance, spinning up a second copy on another port) without editing any file.</li>
</ol>

<div class="note-ct"><p><strong>Real incident on cuongthai.com (10/10/2026):</strong> running dev/test locally with real production Cloudflare R2 and email credentials in the environment dumped 98 test files onto the production storage bucket and sent dozens of real emails to fake test addresses (triggering bounces). The permanent fix was a mandatory sandbox mode for storage and email outside production. Before you pass any <code>--env-file</code>, verify which environment that file points to — and never commit real <code>.env</code> files to Git.</p></div>

<h3>Busy ports (EADDRINUSE): identify the owner before stopping anything</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Lesson 5.3 — Signals: what Ctrl-C actually sends</a>: what <code>SIGINT</code>, <code>SIGTERM</code>, and <code>SIGKILL</code> mean, why exit codes follow <code>128+N</code>, and why <code>kill -9</code> is a last resort. Here we apply that escalation ladder specifically to diagnosing and clearing <strong><code>EADDRINUSE</code></strong> when starting a project server.</p></div>

<p>Picture a TCP port on <code>127.0.0.1</code> as a numbered meeting room. Only one server can hold room <code>21510</code> at a time. When you forgot an old dev server running in another terminal tab and launch a second one on the same port, the operating system refuses with <strong><code>EADDRINUSE</code></strong> (<em>Error Address In Use</em>). Never panic and never blindly kill processes — follow this five-step flow:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the port</span><span class="lz-d">Spot the exact address and port in the error line, e.g. <code>127.0.0.1:21510</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the PID</span><span class="lz-d">Run <code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code> (macOS/Linux) or <code>ss -ltnp 'sport = :21510'</code> (Linux).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Ask who it is</span><span class="lz-d">Run <code>ps -o pid,ppid,user,comm,args -p &lt;PID&gt;</code>. Only stop processes you own and recognize!</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Polite kill first</span><span class="lz-d">Send <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>), wait a few seconds; use <code>kill -9 &lt;PID&gt;</code> ONLY if genuinely frozen.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Verify &amp; restart</span><span class="lz-d">Re-run <code>lsof</code>/<code>ss</code> to confirm the port is empty, then start your project cleanly.</span></div>
</div>

<p>Let us reproduce a real <code>EADDRINUSE</code> on port <code>21510</code> and walk through all five steps:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Start server #1 in the background on port 21510</span>
PORT=21510 node src/server.js &gt; s1.log 2&gt;&amp;1 &amp;
sleep 0.4

<span class="tok-comment"># 2. Try starting server #2 on the exact same port -&gt; EADDRINUSE!</span>
PORT=21510 node src/server.js</code></pre>
<div class="out">Error: listen EADDRINUSE: address already in use 127.0.0.1:21510
    at Server.setupListenHandle [as _listen2] (node:net:2328:16)
    at listenInCluster (node:net:2437:12)
...
  code: 'EADDRINUSE',
  errno: -48,</div>

<p>Now inspect who holds port <code>21510</code> using <code>lsof</code> (<em>list open files</em> — in Unix, network sockets are file descriptors too). Every flag has a specific job:</p>
<ul>
<li><code>-n</code> (<em>numeric hosts</em>): skip reverse DNS lookup so output appears instantly instead of stalling.</li>
<li><code>-P</code> (<em>numeric ports</em>): print <code>21510</code> instead of translating ports into service names from <code>/etc/services</code>.</li>
<li><code>-iTCP:21510</code>: filter strictly to TCP sockets on port <code>21510</code>.</li>
<li><code>-sTCP:LISTEN</code>: show <strong>only</strong> the server listening on that port, not browsers or <code>curl</code> clients connected to it.</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># 3. Find the listening process on port 21510</span>
lsof -nP -iTCP:21510 -sTCP:LISTEN

<span class="tok-comment"># 4. Ask WHO that PID is BEFORE stopping it</span>
OWNER_PID="$(lsof -tiTCP:21510 -sTCP:LISTEN)"
ps -o pid,ppid,user,comm,args -p "$OWNER_PID"

<span class="tok-comment"># 5. Stop politely with SIGTERM, then confirm the port is free</span>
kill "$OWNER_PID"
sleep 0.3
lsof -nP -iTCP:21510 -sTCP:LISTEN || echo "Cong 21510 da trong"</code></pre>
<div class="out">COMMAND   PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
node    53990 admin   15u  IPv4 0xd1463d1f8fd51c69      0t0  TCP 127.0.0.1:21510 (LISTEN)
  PID  PPID USER  COMM ARGS
53990 53976 admin node node src/server.js
Cong 21510 da trong</div>

<p><em>(<code>errno: -48</code> is the macOS number; Linux prints <code>-98</code>. PIDs such as <code>53990</code> come from one real run on macOS arm64 — your PIDs and username will differ.)</em></p>
<p><strong>What if Step 4 reveals it is NOT your old server?</strong> Suppose <code>ps</code> shows <code>postgres</code>, <code>docker-proxy</code>, or another teammate's service on a shared Linux machine. Do <strong>not</strong> kill it! Instead, pick a free port for your own run (<code>PORT=21511 npm start</code>). And if it <em>is</em> your own process and polite <code>kill "$OWNER_PID"</code> does not terminate it after waiting 3–5 seconds (check with <code>kill -0 "$OWNER_PID"</code>), only then escalate to <code>kill -9 "$OWNER_PID"</code>.</p>

<p><strong>macOS vs Linux difference — <code>lsof</code> vs <code>ss</code>:</strong> macOS does <strong>not</strong> ship <code>ss</code>, so <code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code> is your go-to command on a Mac. On Linux (Fedora, Ubuntu, VPS servers), <code>lsof</code> may not be pre-installed, while <strong><code>ss</code></strong> (<em>socket statistics</em>) is built-in and faster:</p>

<pre><code class="language-bash"><span class="tok-comment"># Linux only (not run on the Mac this lesson was written on; equivalent behavior ran with lsof above)</span>
<span class="tok-comment"># -l = listening, -t = TCP, -n = numeric port/IP, -p = show process name &amp; PID</span>
ss -ltnp 'sport = :21510'</code></pre>
<p><em>(Note: on Linux, <code>ss -ltnp</code> only shows the <code>-p</code> process column for processes owned by your user; to see system services owned by other users, you need <code>sudo ss -ltnp</code>.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Next.js renames its process to <code>next-server</code>, so <code>pkill</code> by command name misses it (real learner incident).</strong> Suppose you started a Next.js app with <code>npm run start</code> (which calls <code>next start</code>) and later try to stop it by typing <code>pkill -f "next start"</code>. At startup, Next.js overwrites <code>process.title</code> to <code>next-server (v15.x.y)</code>, erasing the original command arguments from the process table! As a result, <code>pkill</code> exits <code>1</code> ("found nothing"), the old server keeps occupying the port, and your new start immediately crashes with <code>EADDRINUSE</code>. Watch this exact mechanism reproduced on port <code>21514</code> with a Node script that sets <code>process.title = 'next-server (v15.5.4)'</code>:</p></div>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create a mini script mimicking Next.js renaming its process title</span>
cat &gt; src/fake-next.js &lt;&lt;'EOF'
import http from 'node:http';

process.title = 'next-server (v15.5.4)';

const PORT = Number(process.env.PORT || 21514);
const server = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('ok&#92;n');
});
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log('fake-next listening on http://127.0.0.1:' + PORT);
});
EOF

<span class="tok-comment"># 2. Start it in the background on port 21514 and read its log</span>
PORT=21514 node src/fake-next.js --port 21514 &gt; next.log 2&gt;&amp;1 &amp;
PID_NEXT=$!
sleep 0.4
cat next.log

<span class="tok-comment"># 3. Searching by original script name misses it!</span>
pgrep -af "fake-next" || echo "pgrep khong tim thay 'fake-next' (ma thoat=$?)"

<span class="tok-comment"># 4. Looking up by PORT finds it</span>
lsof -nP -iTCP:21514 -sTCP:LISTEN
NEXT_FOUND="$(lsof -tiTCP:21514 -sTCP:LISTEN)"
ps -o pid,comm,args -p "$NEXT_FOUND"

<span class="tok-comment"># 5. Clean up port 21514</span>
kill "$NEXT_FOUND"
wait "$PID_NEXT" 2&gt;/dev/null || true
lsof -nP -iTCP:21514 -sTCP:LISTEN || echo "Cong 21514 da trong"</code></pre>
<div class="out">fake-next listening on http://127.0.0.1:21514
pgrep khong tim thay 'fake-next' (ma thoat=1)
COMMAND   PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
node    54121 admin   15u  IPv4 0x8854b0563b43e1cf      0t0  TCP 127.0.0.1:21514 (LISTEN)
  PID COMM             ARGS
54121 next-server (v15 next-server (v15.5.4)
Cong 21514 da trong</div>

<p>Look at that proof: <code>pgrep -af "fake-next"</code> came back empty with <code>ma thoat=1</code>, while <code>lsof</code> on port <code>21514</code> immediately pinpointed PID <code>54121</code> — and <code>ps</code> exposed its renamed title <code>next-server (v15.5.4)</code>. Takeaway: <strong>never trust process names when stopping a server; always identify it by its saved PID (<code>$!</code>) or its listening port (<code>lsof</code>/<code>ss</code>).</strong></p>

<h3>Background servers: log files, curl readiness loops, and clean shutdown</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Lesson 5.4 — Jobs, background, and surviving a closed terminal</a>: <code>Ctrl+Z</code>, <code>jobs</code>, <code>fg</code>/<code>bg</code>, why closing SSH sends <code>SIGHUP</code>, and why long-lived services belong in <code>tmux</code> or <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Lesson 11.1</a>). Here we focus on the daily developer pattern of <strong>running a project server in the background during development, testing, or scripts</strong> without corrupting your terminal or leaving orphan processes behind.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Start &amp; log</span><span class="lz-t">Redirect + save <code>$!</code></span><span class="lz-d"><code>cmd &gt; may-chu.log 2&gt;&amp;1 &amp; SERVER_PID=$!</code> keeps logs in a file and saves the exact PID.</span></div>
<div class="lz-step"><span class="lz-k">2. Watch or wait</span><span class="lz-t"><code>tail -f</code> or <code>curl</code> loop</span><span class="lz-d">Humans watch with <code>tail -f</code>; scripts poll <code>/health</code> with <code>curl -sf</code> and check <code>kill -0</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Test / use</span><span class="lz-t">Send real requests</span><span class="lz-d">Call API routes or run integration tests once the server proves it is listening.</span></div>
<div class="lz-step"><span class="lz-k">4. Clean stop</span><span class="lz-t"><code>kill</code> + <code>wait</code> (+ <code>trap</code>)</span><span class="lz-d">Send <code>SIGTERM</code>, wait for graceful exit, and wire <code>trap cleanup EXIT</code> in scripts.</span></div>
</div>

<p>Notice two small syntax details that trip beginners up every week:</p>
<ul>
<li><strong>Why <code>&gt; may-chu.log 2&gt;&amp;1 &amp;</code> in that exact order?</strong> <code>&gt; may-chu.log</code> points standard output (FD 1) to the file; <code>2&gt;&amp;1</code> then points standard error (FD 2) to the <em>same</em> destination as FD 1; finally, <code>&amp;</code> launches the whole command in the background. Immediately store <code>SERVER_PID=$!</code> (<code>$!</code> = PID of the most recent background job).</li>
<li><strong>Watching live logs with <code>tail -f may-chu.log</code>:</strong> <code>-f</code> (<em>follow</em>) prints new lines the instant the server writes them. Pressing <code>Ctrl+C</code> stops <strong>only <code>tail</code></strong> — your server stays alive in the background! (Add <code>-n 30</code> to see the last 30 lines first, or use uppercase <code>-F</code> if a log rotator replaces the file.)</li>
</ul>

<h4>Wait until ready with a curl loop — never guess with sleep</h4>
<p>Suppose your script starts <code>gio-hang</code> (which takes 400 ms to warm up, or a Spring Boot app that takes 4–8 seconds) and immediately runs an API test. What happens if you write <code>sleep 2</code>? On a fast laptop, Node is ready in 0.1 s, so <code>sleep 2</code> wastes time on every run. On a busy CI server or Spring Boot boot, 2 seconds is <em>too short</em>, so <code>curl</code> fails randomly with <code>Connection refused</code>. Instead, poll a real <code>/health</code> endpoint with a <strong>bounded <code>curl</code> loop</strong> — and check <code>kill -0 "$SERVER_PID"</code> on every iteration so a crash on startup fails immediately instead of waiting out every retry:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Start in background with log + 400ms simulated boot delay, capture PID</span>
PORT=21512 STARTUP_DELAY_MS=400 node src/server.js &gt; may-chu.log 2&gt;&amp;1 &amp;
SERVER_PID=$!
echo "Da bat may chu nen (PID da luu)"

<span class="tok-comment"># 2. Wait until /health returns HTTP 200 (max 20 attempts, fail fast if process dies)</span>
SAN_SANG=0
for i in $(seq 1 20); do
  if ! kill -0 "$SERVER_PID" 2&gt;/dev/null; then
    echo "LOI: may chu da chet som o lan thu $i"
    break
  fi
  if curl -sf http://127.0.0.1:21512/health &gt;/dev/null; then
    echo "San sang o lan thu $i"
    SAN_SANG=1
    break
  fi
  sleep 0.15
done

<span class="tok-comment"># 3. Call the API once ready (see Lesson 9.2 and 19.6 for deeper curl + jq)</span>
curl -s http://127.0.0.1:21512/health; echo ""
curl -s http://127.0.0.1:21512/api/cart; echo ""

<span class="tok-comment"># 4. Clean shutdown: send SIGTERM, wait for exit, then inspect the full log</span>
kill "$SERVER_PID"
wait "$SERVER_PID"
echo "Ma thoat sau SIGTERM: $?"
cat may-chu.log</code></pre>
<div class="out">Da bat may chu nen (PID da luu)
San sang o lan thu 4
{"ok":true,"service":"gio-hang","port":21512}
{"items":[],"total":0}
Ma thoat sau SIGTERM: 0
[BOOT] Dang khoi tao gio-hang...
[READY] gio-hang listening on http://127.0.0.1:21512
[REQ] GET /health
[REQ] GET /health
[REQ] GET /api/cart
[STOP] Nhan SIGTERM, dong ket noi va thoat sach</div>

<p>Read every line of that log like a story: the server booted, became ready on attempt 4 (~0.45 s instead of guessing a 3-second sleep), handled the health check and API call, caught our polite <code>SIGTERM</code>, closed its HTTP socket cleanly, and exited with code <code>0</code>! (Remember <code>curl -sf</code>: <code>-s</code> = silent, <code>-f</code> = fail with nonzero exit on HTTP 4xx/5xx — covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Lesson 9.2 — curl</a> and expanded with <code>jq</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Lesson 19.6</a>.)</p>

<p>Now watch why that <code>kill -0 "$SERVER_PID"</code> check inside the loop is worth its weight in gold. Suppose the server crashes instantly on startup because <code>API_SECRET</code> is missing:</p>

<pre><code class="language-bash"><span class="tok-comment"># Server crashes immediately on missing API_SECRET -&gt; loop stops on attempt 1!</span>
PORT=21512 REQUIRE_SECRET=1 node src/server.js &gt; chet-som.log 2&gt;&amp;1 &amp;
BAD_PID=$!
sleep 0.2
for i in $(seq 1 20); do
  if ! kill -0 "$BAD_PID" 2&gt;/dev/null; then
    echo "Phat hien may chu chet som o lan thu $i (khong cho uong 20 lan)"
    break
  fi
  curl -sf http://127.0.0.1:21512/health &gt;/dev/null &amp;&amp; break
  sleep 0.15
done
wait "$BAD_PID" 2&gt;/dev/null
echo "Ma thoat cua tien trinh loi: $?"
cat chet-som.log</code></pre>
<div class="out">Phat hien may chu chet som o lan thu 1 (khong cho uong 20 lan)
Ma thoat cua tien trinh loi: 1
[FATAL] Thieu bien moi truong API_SECRET</div>

<p>Instead of hanging blindly for all 20 retries, the script spotted the crash on attempt 1, collected its exit code (<code>1</code>), and printed the exact error line from <code>chet-som.log</code>. And whenever you put this pattern inside a bash script (for example, an automated smoke-test script), always register a cleanup trap at the top so that even if a test fails halfway through, the background server is guaranteed to stop:</p>

<pre><code class="language-bash"><span class="tok-comment"># Put at the top of any test script so no orphan server is ever left behind</span>
SERVER_PID=""
cleanup() {
  if [ -n "$SERVER_PID" ] &amp;&amp; kill -0 "$SERVER_PID" 2&gt;/dev/null; then
    kill "$SERVER_PID" 2&gt;/dev/null || true
    wait "$SERVER_PID" 2&gt;/dev/null || true
  fi
}
trap cleanup EXIT</code></pre>
<p><em>(Put this in a script file. Typed straight into your terminal, <code>trap … EXIT</code> only fires when you close that terminal.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Guessing readiness with <code>sleep 2</code> or assuming "process started" means "service works."</strong> A fixed <code>sleep</code> breaks whenever a machine is slightly slower than expected, and forgetting <code>trap cleanup EXIT</code> leaves orphan servers holding ports so the very next CI run crashes with <code>EADDRINUSE</code>. Even worse: a running process can still serve broken routes. On cuongthai.com (02/07/2026), an old build started cleanly without mounting <code>/api/v1/gifs</code> and returned 404 — which is why production deploys now run an automated HTTP smoke-test against real endpoints after startup rather than trusting a green build or a sleep timer. And on 06/07/2026, two racing deploys created orphan containers and <code>Exited (137)</code> failures until deploys were serialized into one clean script.</p></div>

<h3>Quick reference: what you want vs what to type</h3>
<table>
<thead>
<tr><th>You want to…</th><th>Command to type</th><th>Flags &amp; Mac / Linux notes</th></tr>
</thead>
<tbody>
<tr><td>See all Node.js scripts</td><td><code>npm run</code></td><td>Lists lifecycle (<code>start</code>/<code>test</code>) and custom scripts in <code>package.json</code>.</td></tr>
<tr><td>Run a custom script quietly</td><td><code>npm run -s check</code></td><td><code>-s</code> (<code>--silent</code>) hides npm header lines.</td></tr>
<tr><td>Clean-install exact lockfile versions</td><td><code>npm ci</code></td><td>Deletes <code>node_modules</code>; requires <code>package-lock.json</code>. Use in CI/Docker.</td></tr>
<tr><td>Run a local project CLI safely</td><td><code>npx --no-install prisma -v</code></td><td><code>--no-install</code> blocks accidental registry downloads on typos.</td></tr>
<tr><td>Run all Java Maven tests</td><td><code>mvn test</code> (or <code>./mvnw test</code>)</td><td>Prefer <code>./mvnw</code> whenever present in the repo.</td></tr>
<tr><td>Run Maven tests quietly</td><td><code>mvn -q test</code></td><td><code>-q</code> (quiet): prints only errors; exit <code>0</code> = green.</td></tr>
<tr><td>Run ONE Java test method</td><td><code>mvn -Dtest=CartServiceTest#apMaGiam10 test</code></td><td><code>-D</code> sets Surefire's <code>test</code> property (<code>Class#method</code>).</td></tr>
<tr><td>Set env var for one command</td><td><code>PORT=21510 npm start</code></td><td>Does not leak into your shell afterward.</td></tr>
<tr><td>Load <code>.env</code> safely in Node</td><td><code>node --env-file=.env src/server.js</code></td><td>Parses as data (no shell exec); CLI env vars win over <code>.env</code>.</td></tr>
<tr><td>Find who holds port 21510 (Mac/Linux)</td><td><code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code></td><td><code>-n</code> numeric host, <code>-P</code> numeric port, <code>LISTEN</code> sockets only.</td></tr>
<tr><td>Find who holds port 21510 (Linux)</td><td><code>ss -ltnp 'sport = :21510'</code></td><td>Built-in on Linux; not available on macOS. Add <code>sudo</code> for other users' PIDs.</td></tr>
<tr><td>Inspect PID before killing</td><td><code>ps -o pid,ppid,user,comm,args -p &lt;PID&gt;</code></td><td>Always verify ownership and command before running <code>kill</code>.</td></tr>
<tr><td>Stop politely, then force only if stuck</td><td><code>kill &lt;PID&gt;</code> → wait → <code>kill -9 &lt;PID&gt;</code></td><td><code>SIGTERM</code> lets the server close connections; <code>SIGKILL</code> is last resort.</td></tr>
<tr><td>Start server in background with log</td><td><code>PORT=21512 node src/server.js &gt; may-chu.log 2&gt;&amp;1 &amp; PID=$!</code></td><td>Order matters: file redirect before <code>2&gt;&amp;1</code> before <code>&amp;</code>.</td></tr>
<tr><td>Watch server log live</td><td><code>tail -f may-chu.log</code></td><td><code>Ctrl+C</code> stops <code>tail</code>, NOT the server. Use <code>-F</code> if logs rotate.</td></tr>
<tr><td>Check server health in a loop</td><td><code>curl -sf http://127.0.0.1:21512/health &gt;/dev/null</code></td><td><code>-s</code> silent, <code>-f</code> nonzero exit on 4xx/5xx; combine with <code>kill -0 "$PID"</code>.</td></tr>
</tbody>
</table>

<h3>How teams do this at work</h3>
<p>On day one of an internship (OJT) or a new backend role (Node.js or Spring Boot), nobody hands you a "click here to run" button. The standard onboarding routine is pure terminal: check <code>npm run</code> or <code>pom.xml</code>/<code>./mvnw</code>, copy <code>.env.example</code> to <code>.env</code> and fill in local sandbox credentials, install strictly with <code>npm ci</code> (never randomly overwriting <code>package-lock.json</code>), and run one targeted test before starting the whole app.</p>
<p>On a shared staging server or a teammate's machine over SSH (no mouse, no IDE), the golden safety rule is <strong>never run <code>kill -9</code> or <code>pkill -f node</code> blindly</strong>: always run <code>ss -ltnp</code> or <code>lsof</code>, inspect the PID with <code>ps</code>, and confirm it is your process. When a server refuses to start and you need to ask a senior developer for help, send three concrete items instead of "it won't run": (1) the exact start command and Node/Java version, (2) the <code>lsof</code>/<code>ss</code> output if it is a port error, and (3) the last 20 lines of <code>may-chu.log</code> with every secret/token redacted (we cover trimming huge logs in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">Lesson 19.5</a>).</p>

<h3>AI agents follow this exact playbook</h3>
<p>Watch a coding agent like CuongMini CLI or Claude Code boot and verify a project. When it works well, it reads <code>package.json</code> or <code>pom.xml</code> first, runs <code>npm ci</code> or <code>./mvnw -q test</code>, starts the server in the background redirecting output to a log file while capturing <code>$!</code>, polls <code>/health</code> with a bounded <code>curl</code> loop, checks <code>lsof</code>/<code>ss</code> on <code>EADDRINUSE</code>, and stops its own PID in cleanup. Because you now know every command in that playbook, you can audit what an AI agent is about to execute — and immediately stop it if it proposes risky shortcuts like <code>pkill -9 node</code> on your laptop, committing a real <code>.env</code>, or using a fragile <code>sleep 5</code> in a test script.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Basic — Why do teams run <code>npm ci</code> in GitHub Actions and Dockerfiles instead of <code>npm install</code>?</strong><br>
<em>Sample answer:</em> <code>npm ci</code> deletes any existing <code>node_modules</code> and installs the exact versions pinned in <code>package-lock.json</code> without ever modifying the lockfile; if <code>package.json</code> and <code>package-lock.json</code> disagree, it fails immediately. That guarantees identical, reproducible builds across laptops, CI, and production.<br>
<em>Follow-up:</em> What is the Java/Maven equivalent that prevents "works on my Maven version, fails on CI"? (Committing the Maven Wrapper <code>./mvnw</code> and <code>.mvn/wrapper/maven-wrapper.properties</code> to Git.)</li>
<li><strong>Intermediate — You get <code>EADDRINUSE</code> on port 3000 after running <code>pkill -f "next start"</code>. Why did <code>pkill</code> miss it, and how do you fix it safely?</strong><br>
<em>Sample answer:</em> Next.js changes its <code>process.title</code> at runtime to <code>next-server (v...)</code>, so matching <code>"next start"</code> finds nothing and returns exit code 1. Instead, find the PID by port (<code>lsof -nP -iTCP:3000 -sTCP:LISTEN</code> on macOS/Linux or <code>ss -ltnp 'sport = :3000'</code> on Linux), inspect it with <code>ps -p &lt;PID&gt;</code> to make sure it is your server, then stop it politely with <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>) before ever considering <code>kill -9</code>.<br>
<em>Follow-up:</em> Why should you avoid <code>kill -9</code> as your first command? (<code>SIGKILL</code> cannot be caught, so the server cannot close DB pools, flush buffers, or clean up lock files.)</li>
<li><strong>Scenario — Your team's smoke-test script starts the Node server in the background, runs <code>sleep 2</code>, then calls <code>curl</code>. Half the time CI fails with <code>Connection refused</code>, and when a test fails, the next run fails with <code>EADDRINUSE</code>. How do you fix both bugs?</strong><br>
<em>Sample answer:</em> Replace <code>sleep 2</code> with a bounded readiness loop that polls <code>curl -sf http://127.0.0.1:&lt;port&gt;/health</code> and checks <code>kill -0 "$SERVER_PID"</code> on each step so startup crashes fail fast. To stop leaving orphan servers behind, record <code>SERVER_PID=$!</code> and register a <code>trap cleanup EXIT</code> function that runs <code>kill "$SERVER_PID"</code> and <code>wait "$SERVER_PID"</code> no matter how the script exits.<br>
<em>Follow-up:</em> How do you pass a temporary <code>PORT</code> to that server if the repo also has a <code>.env</code> loaded via <code>node --env-file=.env</code>? (Prefix the command with <code>PORT=21512 node --env-file=.env ...</code> — explicit environment variables take precedence over values in <code>.env</code>.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the setup block at the top of the lesson to create <code>~/thu-linux/gio-hang-4</code>. Run <code>npm run</code>, <code>npm run check</code>, <code>npx --no-install kiem-tra-nhanh</code>, and <code>npm ci</code> (observe why <code>npm ci</code> rejects a folder without <code>package-lock.json</code>).</li>
<li>Test environment precedence in <code>~/thu-linux/gio-hang-4</code>: run <code>node --env-file=.env src/config.js</code>, then override the port for one run only with <code>PORT=21515 node --env-file=.env src/config.js</code>, and verify <code>echo "[$PORT]"</code> is still empty in your shell.</li>
<li>Reproduce <code>EADDRINUSE</code> safely on port <code>21510</code>: start one copy of <code>node src/server.js</code> in the background, try starting a second copy on <code>21510</code>, locate the first PID with <code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code> (or <code>ss -ltnp 'sport = :21510'</code> on Linux), verify its identity with <code>ps</code>, and stop it cleanly with <code>kill</code>.</li>
<li>Write a short script <code>kiem-nhanh.sh</code> in <code>~/thu-linux/gio-hang-4</code> that sets <code>trap cleanup EXIT</code>, starts <code>PORT=21512 STARTUP_DELAY_MS=400 node src/server.js &gt; may-chu.log 2&gt;&amp;1 &amp;</code>, waits with a bounded <code>curl -sf .../health</code> + <code>kill -0</code> loop, fetches <code>/api/cart</code>, and stops the server cleanly. <em>Hint:</em> <code>cleanup</code> goes first, then the start line and <code>SERVER_PID=$!</code>, then the loop from this lesson, then <code>curl -s</code>. The trap does the stopping.</li>
<li>(If you have Java 21 + Maven installed) Create <code>~/thu-linux/gio-hang-java</code> using the Maven setup block above, then run <code>mvn test</code>, <code>mvn -q test</code>, and <code>mvn -Dtest=CartServiceTest#apMaGiam10 test</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>bash kiem-nhanh.sh</code> prints the JSON from <code>/api/cart</code>, exits <code>0</code>, <code>may-chu.log</code> ends with <code>[STOP] Nhan SIGTERM, dong ket noi va thoat sach</code>, and <code>lsof -nP -iTCP:21512 -sTCP:LISTEN</code> (or <code>ss -ltnp 'sport = :21512'</code>) returns empty — zero leftover background processes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">package.json scripts</span><span class="v">The named command shortcuts inside a Node.js project; run <code>npm run</code> with no arguments to list them all.</span></div>
<div class="kv"><span class="k">npm ci (Clean Install)</span><span class="v">Deletes <code>node_modules</code> and installs strictly from <code>package-lock.json</code> without editing the lockfile — mandatory for reproducible CI/Docker builds.</span></div>
<div class="kv"><span class="k">npx</span><span class="v">Executes a package binary from local <code>node_modules/.bin</code> first; pair with <code>--no-install</code> to prevent accidental downloads.</span></div>
<div class="kv"><span class="k">Maven Wrapper (./mvnw)</span><span class="v">A script committed to a Java repo that guarantees every developer and CI job runs the exact same Maven version.</span></div>
<div class="kv"><span class="k">EADDRINUSE</span><span class="v">OS error ("Error Address In Use") thrown when a server tries to bind a TCP port already held by another listening process.</span></div>
<div class="kv"><span class="k">Readiness loop</span><span class="v">A bounded <code>curl -sf .../health</code> polling loop (paired with <code>kill -0 "$PID"</code>) that waits until a server truly accepts requests instead of guessing with <code>sleep</code>.</span></div>
<div class="kv"><span class="k">Graceful shutdown</span><span class="v">Stopping a server with polite <code>SIGTERM</code> (<code>kill</code>) so it finishes open requests and closes sockets cleanly before exiting with code 0.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Start every unfamiliar project by inspecting its command menu (<code>npm run</code> for Node.js, <code>pom.xml</code> and <code>./mvnw</code> for Java Maven).</li>
<li>Use <code>npm ci</code> (not <code>npm install</code>) for clean, lockfile-exact installs; use <code>npx --no-install</code> to run project-local binaries safely without global clutter or typosquatting risk.</li>
<li>Pass one-off overrides with <code>PORT=... cmd</code>, and load local <code>.env</code> files natively with <code>node --env-file=.env</code> (which parses data without executing shell code, and lets CLI env vars override <code>.env</code>).</li>
<li>On <code>EADDRINUSE</code>, locate the owner by <strong>port</strong> (<code>lsof -nP -iTCP:&lt;port&gt; -sTCP:LISTEN</code> on macOS/Linux, <code>ss -ltnp</code> on Linux), check who it is with <code>ps</code>, and escalate <code>kill</code> → wait → <code>kill -9</code> — never trust <code>pkill -f</code> because tools like Next.js rename themselves to <code>next-server</code>.</li>
<li>Launch background servers with <code>&gt; app.log 2&gt;&amp;1 &amp; PID=$!</code>, watch logs with <code>tail -f</code>, and wait with a bounded <code>curl -sf</code> + <code>kill -0</code> readiness loop instead of fragile <code>sleep</code> guesses.</li>
<li>Always stop background servers cleanly with <code>kill "$PID"</code> + <code>wait "$PID"</code> and wire <code>trap cleanup EXIT</code> in scripts so no orphan process blocks your next run.</li>
</ul>

<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-run" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm Docs — npm run</span><span class="lc-sub">Official reference for listing scripts, lifecycle shortcuts, <code>--silent</code>, and forwarding arguments after <code>--</code>.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm Docs — npm ci</span><span class="lc-sub">Exact rules of clean installs from <code>package-lock.json</code> and how <code>npm ci</code> differs from <code>npm install</code>.</span></span>
</a>
<a class="link-card" href="https://maven.apache.org/guides/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Maven — Getting Started Guide</span><span class="lc-sub">Official guide to <code>pom.xml</code>, build lifecycle phases (<code>compile</code>, <code>test</code>, <code>package</code>), and Maven CLI flags.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/cli.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Node.js Docs — Command-line API</span><span class="lc-sub">Official reference for <code>--env-file</code>, <code>--env-file-if-exists</code>, <code>--watch</code>, and <code>--check</code>.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.4 · Làm việc trong dự án thật</span>
<h2>Khởi chạy, truyền cấu hình, gỡ kẹt cổng và dừng sạch mọi dự án Node hay Java</h2>
<p class="lead">Đọc được mã nguồn và chạy test đơn vị mới chỉ là nửa chặng đường — sớm muộn bạn cũng phải bật máy chủ thật, truyền đúng biến môi trường, tìm ra tiến trình nào đang giữ mất cổng mạng, và cho máy chủ chạy nền trong khi terminal vẫn rảnh tay. Bài này biến việc chạy dự án Node.js (<code>npm</code>/<code>npx</code>) lẫn Java (<code>mvn</code>/<code>./mvnw</code>) từ đoán mò thành một thói quen chắc tay trên dòng lệnh.</p>

<h3>Tệp nào điều khiển việc chạy một dự án?</h3>
<p>Hãy tưởng tượng bạn bước vào một căn bếp lạ: bạn không bật bừa mọi bếp ga ngay — bạn nhìn thực đơn và xem công tắc nào bật bếp nào. Trong một kho mã nguồn vừa tải về (sau 5 phút khảo sát ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1</a>), đúng năm tệp cho bạn biết gần như toàn bộ cách dựng, chạy test và khởi chạy dự án:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>package.json</code> (Node.js / Next.js / Express)</div><div class="lz-nsub">Mục <code>"scripts"</code> là thực đơn lệnh của dự án: lệnh bật máy chủ, chế độ theo dõi tự tải lại, kiểm lỗi cú pháp, build và test.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>package-lock.json</code> (tệp khoá phiên bản Node.js)</div><div class="lz-nsub">Chốt chính xác từng phiên bản và mã băm của mọi gói thư viện để <code>npm ci</code> cài ra cây <code>node_modules</code> giống hệt giữa máy bạn và máy CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>.env</code> và <code>.env.example</code></div><div class="lz-nsub"><code>.env.example</code> được đẩy lên Git làm bản mẫu các biến bắt buộc; <code>.env</code> chứa giá trị thật ở máy bạn và luôn nằm trong <code>.gitignore</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>pom.xml</code> (Java / Spring Boot — Maven)</div><div class="lz-nsub">Khai báo phiên bản Java, thư viện (như JUnit) và plugin điều khiển <code>mvn test</code> hay <code>mvn package</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>./mvnw</code> và <code>.mvn/wrapper/</code> (Maven Wrapper — bộ bọc Maven)</div><div class="lz-nsub">Ghim cứng phiên bản Maven ngay trong kho mã nguồn để cả nhóm và máy CI chạy cùng một bản Maven, không lệch phiên bản cài sẵn trên máy.</div></div></div>
</div>

<p>Dự án mẫu vẫn là giỏ hàng như ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1</a>, nằm trong thư mục riêng. Để có đủ các lệnh <code>scripts</code>, tệp <code>.env</code>, một công cụ cục bộ trong <code>node_modules/.bin</code> và máy chủ biết dừng êm, hãy chạy đoạn lệnh dưới đây (dùng zsh thì gõ <code>setopt interactivecomments</code> trước) để tự tạo <code>~/thu-linux/gio-hang-4</code> (không cần cài gói ngoài). Trên Windows, hãy dùng Git Bash hoặc WSL2 — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3 — Windows: WSL2, Git Bash, và lỗi CRLF</a>.</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo dự án mẫu ~/thu-linux/gio-hang-4 cho bài 19.4 (Node.js thuần, không cần npm install)</span>
mkdir -p ~/thu-linux/gio-hang-4/src ~/thu-linux/gio-hang-4/test ~/thu-linux/gio-hang-4/node_modules/.bin
cd ~/thu-linux/gio-hang-4

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js",
    "test": "node --test",
    "check": "node --check src/server.js &amp;&amp; node --check src/cart.js",
    "config": "node src/config.js"
  }
}
EOF

cat &gt; .env &lt;&lt;'EOF'
# Cau hinh chay cuc bo — KHONG commit tep nay len Git
PORT=21510
CURRENCY=VND
SHIPPING_FLAT_VND=25000
APP_LABEL="Gio Hang Local"
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
export function calcTotal(items, shippingFlatVnd = 30000) {
  const subtotal = items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
  const shipping = subtotal &gt;= 300000 || subtotal === 0 ? 0 : shippingFlatVnd;
  return { subtotal, shipping, total: subtotal + shipping };
}
EOF

cat &gt; src/config.js &lt;&lt;'EOF'
const config = {
  port: Number(process.env.PORT || 3000),
  currency: process.env.CURRENCY || 'VND',
  shippingFlatVnd: Number(process.env.SHIPPING_FLAT_VND || 30000),
  appLabel: process.env.APP_LABEL || 'Mac dinh',
};
console.log(JSON.stringify(config));
EOF

cat &gt; src/server.js &lt;&lt;'EOF'
import http from 'node:http';

const PORT = Number(process.env.PORT || 21510);
const DELAY = Number(process.env.STARTUP_DELAY_MS || 0);

if (process.env.REQUIRE_SECRET === '1' &amp;&amp; !process.env.API_SECRET) {
  console.error('[FATAL] Thieu bien moi truong API_SECRET');
  process.exit(1);
}

const server = http.createServer((req, res) =&gt; {
  console.log('[REQ] ' + req.method + ' ' + req.url);
  if (req.method === 'GET' &amp;&amp; req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, service: 'gio-hang', port: PORT }));
  }
  if (req.method === 'GET' &amp;&amp; req.url === '/api/cart') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ items: [], total: 0 }));
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
});

process.on('SIGTERM', () =&gt; {
  console.log('[STOP] Nhan SIGTERM, dong ket noi va thoat sach');
  server.close(() =&gt; process.exit(0));
});

console.log('[BOOT] Dang khoi tao gio-hang...');
setTimeout(() =&gt; {
  server.listen(PORT, '127.0.0.1', () =&gt; {
    console.log('[READY] gio-hang listening on http://127.0.0.1:' + PORT);
  });
}, DELAY);
EOF

cat &gt; test/cart.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcTotal } from '../src/cart.js';

test('tinh tong don co phi ship', () =&gt; {
  const res = calcTotal([{ price: 120000, qty: 2 }], 30000);
  assert.strictEqual(res.total, 270000);
});

test('don tu 300000 duoc mien phi ship', () =&gt; {
  const res = calcTotal([{ price: 150000, qty: 2 }], 30000);
  assert.strictEqual(res.shipping, 0);
  assert.strictEqual(res.total, 300000);
});
EOF

cat &gt; node_modules/.bin/kiem-tra-nhanh &lt;&lt;'EOF'
#!/usr/bin/env bash
echo "kiem-tra-nhanh: tim thay $(ls src/*.js | wc -l | tr -d ' ') tep trong src/"
EOF
chmod +x node_modules/.bin/kiem-tra-nhanh</code></pre>

<h3>Dự án Node.js: đọc scripts trong package.json, npm run, npm ci khác npm install và npx</h3>
<p>Khi bước vào một dự án Node.js lạ, bạn thậm chí không cần mở tệp <code>package.json</code> để mò xem dự án có những lệnh nào. Chỉ cần gõ <code>npm run</code> <strong>không kèm đối số</strong>, npm sẽ in gọn toàn bộ thực đơn lệnh, chia làm hai nhóm rõ ràng:</p>

<pre><code class="language-bash"><span class="tok-comment"># Liệt kê toàn bộ lệnh trong scripts của package.json mà không cần mở tệp</span>
npm run</code></pre>
<div class="out">Lifecycle scripts included in gio-hang@1.2.0:
  start
    node src/server.js
  test
    node --test
available via &#96;npm run&#96;:
  dev
    node --watch src/server.js
  check
    node --check src/server.js &amp;&amp; node --check src/cart.js
  config
    node src/config.js</div>

<p>Đọc kỹ hai dòng tiêu đề đó — nó giải thích ngay thắc mắc quen thuộc của người mới: vì sao <code>npm start</code> chạy được mà <code>npm dev</code> lại báo lỗi? Các <strong>lifecycle scripts</strong> (lệnh vòng đời có sẵn như <code>start</code>, <code>test</code>, <code>stop</code>, <code>restart</code>) được npm cho gõ tắt bỏ chữ <code>run</code> (<code>npm start</code>, <code>npm test</code>). Mọi tên lệnh tự đặt của nhóm (<code>dev</code>, <code>build</code>, <code>lint</code>, <code>check</code>) đều bắt buộc phải gõ đủ <code>npm run &lt;tên&gt;</code>.</p>
<p>Thử chạy lệnh tự đặt <code>check</code> (gọi <code>node --check</code> để kiểm cú pháp tệp JS mà không chạy mã bên trong; mỗi lần chỉ kiểm <strong>một tệp</strong>, ghi thêm tệp thứ hai thì nó lặng lẽ bỏ qua, nên phải nối bằng <code>&amp;&amp;</code>) và truyền cờ lọc xuyên qua <code>npm test</code> bằng dấu <code>--</code> đứng riêng (đã làm quen ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Bài 19.3</a>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy lệnh tự đặt (bắt buộc có "run")</span>
npm run check
echo "exit=$?"

<span class="tok-comment"># Đẩy thêm cờ cho lệnh test bên dưới nhờ dấu "--" đứng riêng</span>
npm test -- --test-name-pattern="mien phi ship"</code></pre>
<div class="out">&gt; gio-hang@1.2.0 check
&gt; node --check src/server.js &amp;&amp; node --check src/cart.js

exit=0
&gt; gio-hang@1.2.0 test
&gt; node --test --test-name-pattern=mien phi ship

✔ don tu 300000 duoc mien phi ship (0.469125ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 72.707</div>

<p><em>(Một lần chạy đo trên máy viết bài này: macOS arm64, Node 26.8.1, npm 11.19.0 — số mili-giây trên máy bạn sẽ khác.)</em></p>
<p>Mẹo nhỏ: nếu bạn định nối đầu ra của một script sang công cụ khác (như <code>jq</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Bài 19.6</a>), hai dòng tiêu đề <code>&gt; gio-hang@1.2.0 ...</code> mà npm tự in thêm sẽ làm hỏng JSON. Chỉ cần thêm cờ <code>-s</code> (<code>--silent</code> — im lặng), ví dụ <code>npm run -s config</code>, là npm bỏ hẳn phần tiêu đề đó.</p>

<h4>npx: chạy công cụ nằm sẵn trong dự án mà không cần cài toàn máy</h4>
<p>Trong dự án Node.js thật, các công cụ dòng lệnh như <code>prisma</code>, <code>tsc</code> (TypeScript), <code>eslint</code> hay <code>next</code> nằm ngay trong thư mục <code>./node_modules/.bin/</code> của từng dự án chứ không cài chung cho cả máy. Lý do rất dễ hiểu: dự án A có thể dùng Prisma 5, dự án B dùng Prisma 6 — nếu cài chung toàn máy thì một trong hai sẽ gãy. Lệnh <strong><code>npx</code></strong> (<em>Node Package Execute</em> — chạy công cụ gói Node) tìm trong <code>./node_modules/.bin</code> trước và chạy đúng phiên bản của dự án hiện tại:</p>

<pre><code class="language-bash"><span class="tok-comment"># Chạy công cụ cục bộ trong node_modules/.bin; --no-install cấm tự tải gói từ mạng</span>
npx --no-install kiem-tra-nhanh</code></pre>
<div class="out">kiem-tra-nhanh: tim thay 3 tep trong src/</div>

<p>Hãy nhớ kỹ cờ <code>--no-install</code>! Nếu không có nó, giả sử bạn gõ nhầm tên một chữ (ví dụ <code>npx prsma</code> thay vì <code>npx prisma</code>), <code>npx</code> có thể hỏi tải một gói lạ từ kho npm công khai về rồi chạy ngay lập tức — đây là kiểu tấn công <strong>typosquatting</strong> (giả mạo tên gói gần giống để cài mã độc). Khi viết script hay chạy trên máy chủ, luôn gắn <code>--no-install</code> để <code>npx</code> chỉ chạy đúng công cụ đã có sẵn trong <code>node_modules/.bin</code>.</p>

<h4>npm ci khác npm install ở điểm nào?</h4>
<p>Người mới thường quen tay gõ <code>npm install</code> ở mọi nơi, kể cả trong Dockerfile hay GitHub Actions. Đó là nguồn gốc quen thuộc của lỗi "máy em chạy được mà lên CI/VPS lại hỏng". Hãy đặt hai lệnh cạnh nhau để thấy khác biệt cốt lõi:</p>

<table>
<thead>
<tr><th>Hành vi</th><th><code>npm install</code></th><th><code>npm ci</code> (Clean Install — cài sạch)</th></tr>
</thead>
<tbody>
<tr><td>Thư mục <code>node_modules/</code> cũ</td><td>Giữ nguyên và vá thêm (có thể sót tệp cũ).</td><td><strong>Xoá sạch <code>node_modules/</code></strong> rồi cài lại từ đầu.</td></tr>
<tr><td>Tệp <code>package-lock.json</code></td><td>Tạo mới nếu chưa có, và <strong>tự sửa</strong> khi nó không còn khớp với <code>package.json</code>.</td><td><strong>Đọc cứng</strong> từ <code>package-lock.json</code>, tuyệt đối không sửa tệp này.</td></tr>
<tr><td>Thiếu lockfile hoặc lệch với <code>package.json</code></td><td>Âm thầm tải bản mới nhất khớp dải phiên bản từ mạng.</td><td><strong>Báo lỗi dừng ngay</strong> để lộ chỗ lệch phiên bản.</td></tr>
<tr><td>Khi nào dùng</td><td>Khi tự thêm/nâng cấp thư viện lúc đang code trên máy mình.</td><td>Khi mới clone dự án của nhóm, chạy CI (GitHub Actions), dựng ảnh Docker.</td></tr>
</tbody>
</table>

<p>Xem tận mắt phản ứng của <code>npm ci</code> khi chạy trong thư mục chưa có <code>package-lock.json</code> — nó từ chối đoán phiên bản và thoát ngay với mã lỗi <code>1</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Thiếu package-lock.json: npm ci từ chối cài bừa và báo lỗi EUSAGE</span>
npm ci
echo "exit=$?"</code></pre>
<div class="out">npm error code EUSAGE
npm error
npm error The &#96;npm ci&#96; command can only install with an existing package-lock.json or
npm error npm-shrinkwrap.json with lockfileVersion &gt;= 1. Run an install with npm@5 or
npm error later to generate a package-lock.json file, then try again.
...
exit=1</div>

<p>Thêm một lưu ý bảo mật khi cài gói: mặc định cả <code>npm install</code> lẫn <code>npm ci</code> đều tự chạy các đoạn lệnh <code>postinstall</code> mà tác giả gói nhúng vào. Khi mới tải một kho mã nguồn lạ trên mạng chưa rõ nguồn gốc, hãy đọc <code>package.json</code> trước hoặc thêm cờ <code>--ignore-scripts</code> để chặn mã lạ tự chạy trong lúc cài.</p>

<h3>Dự án Java/Spring Boot: mvn test, mvn -q, mvn -Dtest=… và ./mvnw là gì?</h3>
<p>Ở trường hoặc khi đi thực tập tại các công ty như FPT Software, ngoài Node.js bạn sẽ rất hay đụng các dự án backend Java/Spring Boot. Thay cho <code>package.json</code>, dự án Maven dùng tệp <code>pom.xml</code> (<em>Project Object Model</em> — xem thêm cấu trúc đầy đủ ở <a href="/courses/spring-boot/learn?lessonSlug=sb-0-2-cau-truc-du-an">Spring Boot — Bài 0.2: Giải phẫu một dự án Spring Boot</a>). Hãy tạo một dự án Maven tí hon <code>~/thu-linux/gio-hang-java</code> để gõ thử đúng các lệnh thực chiến:</p>

<pre><code class="language-bash"><span class="tok-comment"># Tạo dự án Maven tối giản (Java 21 + JUnit 5) tại ~/thu-linux/gio-hang-java</span>
mkdir -p ~/thu-linux/gio-hang-java/src/main/java/com/giohang
mkdir -p ~/thu-linux/gio-hang-java/src/test/java/com/giohang
cd ~/thu-linux/gio-hang-java

cat &gt; pom.xml &lt;&lt;'EOF'
&lt;project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd"&gt;
  &lt;modelVersion&gt;4.0.0&lt;/modelVersion&gt;
  &lt;groupId&gt;com.giohang&lt;/groupId&gt;
  &lt;artifactId&gt;gio-hang-java&lt;/artifactId&gt;
  &lt;version&gt;1.0.0&lt;/version&gt;

  &lt;properties&gt;
    &lt;maven.compiler.release&gt;21&lt;/maven.compiler.release&gt;
    &lt;project.build.sourceEncoding&gt;UTF-8&lt;/project.build.sourceEncoding&gt;
  &lt;/properties&gt;

  &lt;dependencies&gt;
    &lt;dependency&gt;
      &lt;groupId&gt;org.junit.jupiter&lt;/groupId&gt;
      &lt;artifactId&gt;junit-jupiter&lt;/artifactId&gt;
      &lt;version&gt;5.12.2&lt;/version&gt;
      &lt;scope&gt;test&lt;/scope&gt;
    &lt;/dependency&gt;
  &lt;/dependencies&gt;

  &lt;build&gt;
    &lt;plugins&gt;
      &lt;plugin&gt;
        &lt;groupId&gt;org.apache.maven.plugins&lt;/groupId&gt;
        &lt;artifactId&gt;maven-surefire-plugin&lt;/artifactId&gt;
        &lt;version&gt;3.5.3&lt;/version&gt;
      &lt;/plugin&gt;
    &lt;/plugins&gt;
  &lt;/build&gt;
&lt;/project&gt;
EOF

cat &gt; src/main/java/com/giohang/CartService.java &lt;&lt;'EOF'
package com.giohang;

public class CartService {
    public long apMaGiam10(long tamTinh) {
        return Math.round(tamTinh * 0.9);
    }

    public long tinhPhiShip(long sauGiam) {
        return sauGiam &gt;= 300_000 ? 0 : 30_000;
    }
}
EOF

cat &gt; src/test/java/com/giohang/CartServiceTest.java &lt;&lt;'EOF'
package com.giohang;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CartServiceTest {
    private final CartService service = new CartService();

    @Test
    void apMaGiam10() {
        assertEquals(180_000, service.apMaGiam10(200_000));
    }

    @Test
    void mienPhiShipTu300k() {
        assertEquals(0, service.tinhPhiShip(300_000));
        assertEquals(30_000, service.tinhPhiShip(250_000));
    }
}
EOF</code></pre>

<p>Giờ chạy toàn bộ bộ test bằng <code>mvn test</code> (lần đầu trên máy mới sẽ cần mạng một lần để Maven tải JUnit vào bộ nhớ đệm <code>~/.m2/repository</code>; từ lần sau có thể chạy không cần mạng với cờ <code>-o</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># Biên dịch mã nguồn + mã test và chạy toàn bộ JUnit test</span>
mvn test</code></pre>
<div class="out">[INFO] Scanning for projects...
[INFO] ---------------------&lt; com.giohang:gio-hang-java &gt;----------------------
[INFO] Building gio-hang-java 1.0.0
[INFO]   from pom.xml
...
[INFO] --- compiler:3.13.0:compile (default-compile) @ gio-hang-java ---
[INFO] Compiling 1 source file with javac [debug release 21] to target/classes
...
[INFO] --- surefire:3.5.3:test (default-test) @ gio-hang-java ---
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running com.giohang.CartServiceTest
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.023 s -- in com.giohang.CartServiceTest
[INFO] Results:
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
[INFO] Total time:  1.049 s</div>

<p><em>(Một lần chạy đo trên máy viết bài này: macOS arm64, Maven 3.9.11, JDK 21, chạy ngoại tuyến với bộ nhớ đệm sẵn <code>-o -B -ntp</code> — thời gian trên máy bạn sẽ khác.)</em></p>
<p>Bạn thấy ngay đặc sản của Maven: chỉ có 2 bài test mà nó in hơn 30 dòng <code>[INFO]</code>! Hai cờ dưới đây giúp bạn làm việc với Maven gọn hơn rất nhiều:</p>
<ul>
<li><strong><code>mvn -q test</code></strong> (<code>-q</code> viết tắt của <em>quiet</em> — im lặng): ẩn toàn bộ dòng <code>[INFO]</code>, chỉ in khi có <strong>lỗi</strong>. Nếu mọi test đều xanh, màn hình trống trơn và mã thoát là <code>0</code> — cực kỳ sạch khi ghép với <code>&amp;&amp;</code> hoặc chạy trong script.</li>
<li><strong><code>mvn -Dtest=TênLớp#tênHàm test</code></strong> (<code>-D</code> viết tắt của <em>Define property</em> — gán tham số hệ thống): bản tương đương bên Java của <code>node --test --test-name-pattern</code>. Nó chỉ chạy đúng <strong>một lớp</strong> hoặc <strong>một hàm test</strong> duy nhất thay vì chờ hàng trăm test Spring Boot.</li>
<li>Ba cờ phụ hay gặp trong log CI: <code>-B</code> (<em>batch mode</em> — chế độ không tương tác), <code>-ntp</code> (<em>no-transfer-progress</em> — tắt thanh phần trăm tải xuống cho đỡ rối log), và <code>-o</code> (<em>offline</em> — chỉ dùng thư viện đã lưu sẵn trong <code>~/.m2</code>).</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># 1. Chế độ im lặng: xanh thì không in rác, đỏ mới in lỗi</span>
mvn -q test
echo "exit=$?"

<span class="tok-comment"># 2. Chạy đúng MỘT hàm test trong CartServiceTest</span>
mvn -Dtest=CartServiceTest#apMaGiam10 test</code></pre>
<div class="out">exit=0
...
[INFO] Running com.giohang.CartServiceTest
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.020 s -- in com.giohang.CartServiceTest
[INFO] Results:
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS
[INFO] Total time:  0.670 s</div>

<h4>./mvnw (Maven Wrapper) là gì?</h4>
<p>Khi mở một dự án Spring Boot thật, bạn gần như luôn thấy hai tệp nằm ngay ở gốc dự án: <code>mvnw</code> (cho macOS/Linux) và <code>mvnw.cmd</code> (cho Windows), đi kèm <code>.mvn/wrapper/maven-wrapper.properties</code>. Hãy liên tưởng <code>./mvnw</code> như chiếc lục giác vừa khít được đóng sẵn trong thùng đồ gỗ lắp ráp: thay vì cầu mong mọi thành viên đều cài sẵn đúng Maven 3.9.11 (rồi đau đầu vì máy đồng nghiệp cài Maven 3.6 nên build lỗi), dự án đính kèm luôn script nhỏ này để tự tải và chạy <strong>đúng phiên bản Maven</strong> ghi trong <code>maven-wrapper.properties</code>. Nguyên tắc vàng: <strong>thấy tệp <code>./mvnw</code> trong dự án thì luôn gõ <code>./mvnw test</code> (hoặc <code>./mvnw spring-boot:run</code>) thay vì gõ <code>mvn</code> trơn.</strong> (Nếu máy báo <code>Permission denied</code>, cấp quyền chạy một lần bằng <code>chmod +x mvnw</code>.)</p>

<h3>Truyền biến môi trường khi chạy dự án: tiền tố một lệnh, .env và node --env-file</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Bài 8.3 — Biến môi trường trong thực tế, và bí mật thì đặt ở đâu</a>: khác biệt giữa biến shell và biến đã <code>export</code>, quy tắc tiến trình con không đổi được môi trường của cha, rủi ro thực thi mã khi <code>source .env</code> và chỗ đặt bí mật trên máy chủ. Bài này không lặp lại phần nền đó mà đi thẳng vào cách <strong>truyền cấu hình cho từng lần chạy dự án</strong> bằng tiền tố lệnh và cờ <code>node --env-file</code> có sẵn.</p></div>

<p>Quay lại thư mục <code>~/thu-linux/gio-hang-4</code>, ta chạy thử năm cách truyền cấu hình cho <code>src/config.js</code> (cú pháp giống hệt khi bạn chạy <code>npm start</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Không đặt biến nào (chương trình tự lấy giá trị mặc định)</span>
node src/config.js

<span class="tok-comment"># 2. Đặt biến cho ĐÚNG MỘT LỆNH — không làm bẩn shell hiện tại</span>
PORT=21511 SHIPPING_FLAT_VND=0 npm run -s config
echo "PORT trong shell sau lenh: [&#36;{PORT:-}]"

<span class="tok-comment"># 3. Nạp tệp .env bằng cờ có sẵn của Node (không cần cài dotenv, không thực thi mã shell)</span>
node --env-file=.env src/config.js

<span class="tok-comment"># 4. Kiểm tra thứ tự ưu tiên: biến truyền trên dòng lệnh THẮNG tệp .env!</span>
PORT=21512 node --env-file=.env src/config.js

<span class="tok-comment"># 5. Tệp cấu hình tuỳ chọn: không lỗi nếu .env.local chưa có (Node 22.9+ / Node 26)</span>
node --env-file-if-exists=.env.local --env-file=.env src/config.js
echo "exit=$?"</code></pre>
<div class="out">{"port":3000,"currency":"VND","shippingFlatVnd":30000,"appLabel":"Mac dinh"}
{"port":21511,"currency":"VND","shippingFlatVnd":0,"appLabel":"Mac dinh"}
PORT trong shell sau lenh: []
{"port":21510,"currency":"VND","shippingFlatVnd":25000,"appLabel":"Gio Hang Local"}
{"port":21512,"currency":"VND","shippingFlatVnd":25000,"appLabel":"Gio Hang Local"}
.env.local not found. Continuing without it.
{"port":21510,"currency":"VND","shippingFlatVnd":25000,"appLabel":"Gio Hang Local"}
exit=0</div>

<p>So output trên với năm lệnh vừa gõ, bạn rút ra được ba quy tắc:</p>
<ol>
<li><strong>Tiền tố <code>BIEN=giatri lenh</code> chỉ sống trong đúng lệnh đó:</strong> <code>PORT=21511 ... npm start</code> (hoặc <code>npm run -s config</code>) chỉ truyền <code>PORT=21511</code> cho lệnh đó và tiến trình con của nó; chạy xong, <code>PORT</code> trong terminal vẫn rỗng <code>[]</code>.</li>
<li><strong><code>node --env-file=.env</code> đỡ rủi ro và gọn hơn <code>source .env</code>:</strong> Tính năng có sẵn trong Node.js (cả Node 22 trên Linux lẫn Node 26.8.1 trên macOS) — không cần cài thêm gói <code>dotenv</code>. Quan trọng hơn về mặt bảo mật: Node chỉ <strong>đọc dữ liệu</strong> <code>KHOA=GIATRI</code> chứ không <strong>chạy</strong> tệp đó như một script bash, nên dù một kho mã nguồn lạ có lén nhét <code>$(curl ...)</code> vào <code>.env</code> thì lệnh ấy cũng không chạy. Đỡ rủi ro chứ chưa phải an toàn tuyệt đối: một dòng <code>NODE_OPTIONS=--require ./x.cjs</code> trong tệp đó vẫn khiến Node nạp và chạy <code>x.cjs</code>. Gặp tệp <code>.env</code> của người lạ thì đọc trước rồi hãy dùng. (Muốn hiểu kỹ sự khác nhau giữa các định dạng <code>.env</code> trên Docker/systemd/dotenv, đọc thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-3-env-khong-phai-mot-dinh-dang">Deploy VPS — Bài 4.3: Tệp .env không phải MỘT định dạng</a>.)</li>
<li><strong>Biến dòng lệnh thắng tệp <code>.env</code>:</strong> Ở lệnh số 4, trong <code>.env</code> ghi <code>PORT=21510</code> nhưng <code>PORT=21512 node --env-file=.env</code> lại lấy <code>21512</code>. Nhờ luật ưu tiên này, bạn giữ nguyên cấu hình chung trong <code>.env</code> và chỉ cần ghi đè tạm một biến (như đổi cổng <code>PORT</code>) ngay trên dòng lệnh mà không phải sửa tệp.</li>
</ol>

<div class="note-ct"><p><strong>Sự cố thật trên cuongthai.com (10/10/2026):</strong> chạy test/dev ở máy cá nhân khi biến môi trường còn trỏ bằng khoá Cloudflare R2 và email thật đã xả 98 tệp rác lên bucket production và bắn hàng chục email thật tới các địa chỉ giả (gây thư bị trả về). Cách sửa triệt để là bắt buộc bật chế độ "hộp cát" lưu trữ và email khi không phải production. Trước khi bấm Enter chạy <code>--env-file</code>, luôn liếc nhanh xem tệp <code>.env</code> đang trỏ vào môi trường thử nghiệm hay dữ liệu thật — và tuyệt đối không commit tệp <code>.env</code> lên Git.</p></div>

<h3>Cổng bị chiếm (EADDRINUSE): hỏi nó là ai trước khi dừng</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Bài 5.3 — Tín hiệu: Ctrl-C thật ra gửi cái gì</a>: ý nghĩa của <code>SIGINT</code>, <code>SIGTERM</code>, <code>SIGKILL</code>, mã thoát <code>128+N</code> và lý do không dùng <code>kill -9</code> làm bước đầu tiên. Ở đây ta áp dụng đúng bậc thang <code>kill</code> → chờ → <code>kill -9</code> vào tình huống thực tế gặp hằng ngày: lỗi <strong><code>EADDRINUSE</code></strong> khi khởi chạy máy chủ dự án.</p></div>

<p>Hãy hình dung mỗi cổng TCP trên <code>127.0.0.1</code> giống như một phòng họp đánh số. Cùng một thời điểm chỉ có duy nhất một máy chủ được giữ phòng số <code>21510</code>. Nếu bạn quên tắt máy chủ cũ ở một tab terminal khác rồi bật thêm bản mới trên đúng cổng đó, hệ điều hành sẽ đóng sầm cửa và ném ra lỗi <strong><code>EADDRINUSE</code></strong> (<em>Error Address In Use</em> — địa chỉ/cổng đang có người dùng). Đừng cuống và đừng tắt bừa — đi đúng năm bước:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đúng số cổng</span><span class="lz-d">Nhìn ngay dòng lỗi để lấy đúng địa chỉ và cổng, ví dụ <code>127.0.0.1:21510</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm PID đang giữ cổng</span><span class="lz-d">Gõ <code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code> (macOS/Linux) hoặc <code>ss -ltnp 'sport = :21510'</code> (Linux).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hỏi nó là ai</span><span class="lz-d">Gõ <code>ps -o pid,ppid,user,comm,args -p &lt;PID&gt;</code>. Chỉ dừng tiến trình của chính mình và mình nhận ra!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dừng lịch sự trước</span><span class="lz-d">Gõ <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>), chờ vài giây; chỉ dùng <code>kill -9 &lt;PID&gt;</code> khi nó thật sự treo cứng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm cổng trống rồi bật lại</span><span class="lz-d">Chạy lại <code>lsof</code>/<code>ss</code> thấy trống trơn rồi mới bật lại dự án của bạn.</span></div>
</div>

<p>Cùng dựng lại một lỗi <code>EADDRINUSE</code> thật trên cổng <code>21510</code> và gỡ gọn theo đúng năm bước:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bật máy chủ thứ nhất ở nền trên cổng 21510</span>
PORT=21510 node src/server.js &gt; s1.log 2&gt;&amp;1 &amp;
sleep 0.4

<span class="tok-comment"># 2. Bật máy chủ thứ hai trùng đúng cổng 21510 -&gt; dính ngay EADDRINUSE</span>
PORT=21510 node src/server.js</code></pre>
<div class="out">Error: listen EADDRINUSE: address already in use 127.0.0.1:21510
    at Server.setupListenHandle [as _listen2] (node:net:2328:16)
    at listenInCluster (node:net:2437:12)
...
  code: 'EADDRINUSE',
  errno: -48,</div>

<p>Bây giờ hỏi hệ điều hành xem ai đang giữ cổng <code>21510</code> bằng lệnh <code>lsof</code> (<em>list open files</em> — liệt kê tệp đang mở; trong Unix, socket mạng cũng là một dạng tệp). Từng lá cờ đều có lý do rõ ràng:</p>
<ul>
<li><code>-n</code> (<em>numeric hosts</em>): in thẳng IP số, không mất thời gian tra ngược tên miền DNS.</li>
<li><code>-P</code> (<em>numeric ports</em>): in thẳng số cổng <code>21510</code> thay vì dịch sang tên dịch vụ trong <code>/etc/services</code>.</li>
<li><code>-iTCP:21510</code>: chỉ lọc các kết nối TCP trên cổng <code>21510</code>.</li>
<li><code>-sTCP:LISTEN</code>: chỉ hiện đúng tiến trình đang <strong>lắng nghe</strong> (máy chủ), bỏ qua các tab trình duyệt hay <code>curl</code> đang gọi vào kẻo lỡ tay tắt nhầm trình duyệt.</li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># 3. Tìm tiến trình đang lắng nghe trên cổng 21510</span>
lsof -nP -iTCP:21510 -sTCP:LISTEN

<span class="tok-comment"># 4. Hỏi xem PID đó là chương trình gì TRƯỚC KHI dừng</span>
OWNER_PID="$(lsof -tiTCP:21510 -sTCP:LISTEN)"
ps -o pid,ppid,user,comm,args -p "$OWNER_PID"

<span class="tok-comment"># 5. Dừng lịch sự bằng SIGTERM rồi kiểm tra lại cổng trống</span>
kill "$OWNER_PID"
sleep 0.3
lsof -nP -iTCP:21510 -sTCP:LISTEN || echo "Cong 21510 da trong"</code></pre>
<div class="out">COMMAND   PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
node    53990 admin   15u  IPv4 0xd1463d1f8fd51c69      0t0  TCP 127.0.0.1:21510 (LISTEN)
  PID  PPID USER  COMM ARGS
53990 53976 admin node node src/server.js
Cong 21510 da trong</div>

<p><em>(<code>errno: -48</code> là số của macOS, trên Linux là <code>-98</code>. Các số PID như <code>53990</code> lấy từ một lần chạy thật trên macOS arm64 — PID và tên tài khoản trên máy bạn sẽ khác.)</em></p>
<p><strong>Nếu Bước 4 hiện ra KHÔNG phải máy chủ cũ của bạn thì sao?</strong> Giả sử <code>ps</code> hiện ra <code>postgres</code>, <code>docker-proxy</code> hay dịch vụ của đồng nghiệp trên máy chủ dùng chung: <strong>tuyệt đối không tắt!</strong> Thay vào đó, chỉ cần đổi cổng cho lần chạy của bạn (<code>PORT=21511 npm start</code>). Còn nếu đúng là tiến trình cũ của mình mà gõ <code>kill "$OWNER_PID"</code> rồi chờ 3–5 giây vẫn không chịu tắt (kiểm bằng <code>kill -0 "$OWNER_PID"</code>), lúc ấy mới dùng phương án cuối là <code>kill -9 "$OWNER_PID"</code>.</p>

<p><strong>Khác nhau giữa Mac và Linux — <code>lsof</code> và <code>ss</code>:</strong> macOS <strong>không có</strong> lệnh <code>ss</code>, nên trên Mac bạn luôn dùng <code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code>. Ngược lại, trên Linux (Fedora, Ubuntu, VPS), đôi khi <code>lsof</code> chưa cài sẵn nhưng <strong><code>ss</code></strong> (<em>socket statistics</em> — thống kê socket) có sẵn và chạy rất nhanh:</p>

<pre><code class="language-bash"><span class="tok-comment"># Đoạn này không chạy trên máy Mac viết bài này — cần Linux; hành vi tương đương đã chạy bằng lsof ở trên</span>
<span class="tok-comment"># -l = listening (đang lắng nghe), -t = TCP, -n = hiện số, -p = hiện tên tiến trình &amp; PID</span>
ss -ltnp 'sport = :21510'</code></pre>
<p><em>(Lưu ý trên Linux: <code>ss -ltnp</code> chỉ hiện cột tiến trình <code>-p</code> với những tiến trình thuộc tài khoản của bạn; muốn thấy tiến trình của dịch vụ hệ thống do người dùng khác chạy thì thêm <code>sudo ss -ltnp</code>.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Next.js đổi tên tiến trình thành <code>next-server</code> nên <code>pkill</code> theo tên lệnh không khớp (tình huống thật của người học).</strong> Bạn chạy ứng dụng Next.js bằng <code>npm run start</code> (bên trong gọi <code>next start</code>), rồi sau đó muốn tắt nó bằng lệnh <code>pkill -f "next start"</code>. Thực tế, lúc khởi động Next.js tự ghi đè <code>process.title</code> thành <code>next-server (v15.x.y)</code>, xoá mất chuỗi đối số cũ trong bảng tiến trình! Kết quả là <code>pkill</code> thoát với mã <code>1</code> (không tìm thấy gì), máy chủ cũ vẫn ôm chặt cổng, còn máy chủ mới bật lên lập tức chết với <code>EADDRINUSE</code>. Xem đúng hiện tượng đó tái hiện trên cổng <code>21514</code> bằng một script Node tự đổi <code>process.title = 'next-server (v15.5.4)'</code>:</p></div>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo script mô phỏng Next.js tự đổi tên tiến trình thành next-server</span>
cat &gt; src/fake-next.js &lt;&lt;'EOF'
import http from 'node:http';

process.title = 'next-server (v15.5.4)';

const PORT = Number(process.env.PORT || 21514);
const server = http.createServer((req, res) =&gt; {
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end('ok&#92;n');
});
process.on('SIGTERM', () =&gt; server.close(() =&gt; process.exit(0)));
server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log('fake-next listening on http://127.0.0.1:' + PORT);
});
EOF

<span class="tok-comment"># 2. Bật nền trên cổng 21514 rồi đọc log xác nhận đã lắng nghe</span>
PORT=21514 node src/fake-next.js --port 21514 &gt; next.log 2&gt;&amp;1 &amp;
PID_NEXT=$!
sleep 0.4
cat next.log

<span class="tok-comment"># 3. Tìm theo tên script ban đầu -&gt; trượt hoàn toàn</span>
pgrep -af "fake-next" || echo "pgrep khong tim thay 'fake-next' (ma thoat=$?)"

<span class="tok-comment"># 4. Tìm theo CỔNG thì ra ngay</span>
lsof -nP -iTCP:21514 -sTCP:LISTEN
NEXT_FOUND="$(lsof -tiTCP:21514 -sTCP:LISTEN)"
ps -o pid,comm,args -p "$NEXT_FOUND"

<span class="tok-comment"># 5. Dọn sạch cổng 21514 sau khi thử xong</span>
kill "$NEXT_FOUND"
wait "$PID_NEXT" 2&gt;/dev/null || true
lsof -nP -iTCP:21514 -sTCP:LISTEN || echo "Cong 21514 da trong"</code></pre>
<div class="out">fake-next listening on http://127.0.0.1:21514
pgrep khong tim thay 'fake-next' (ma thoat=1)
COMMAND   PID  USER   FD   TYPE             DEVICE SIZE/OFF NODE NAME
node    54121 admin   15u  IPv4 0x8854b0563b43e1cf      0t0  TCP 127.0.0.1:21514 (LISTEN)
  PID COMM             ARGS
54121 next-server (v15 next-server (v15.5.4)
Cong 21514 da trong</div>

<p>Bằng chứng rõ mồn một: <code>pgrep -af "fake-next"</code> về tay trắng với <code>ma thoat=1</code>, trong khi <code>lsof</code> hỏi theo cổng <code>21514</code> tóm gọn ngay PID <code>54121</code> — và <code>ps</code> lột trần tên đã bị đổi là <code>next-server (v15.5.4)</code>. Bài học khắc cốt ghi tâm: <strong>đừng bao giờ tin tên tiến trình khi cần dừng máy chủ; hãy luôn tìm theo PID đã lưu (<code>$!</code>) hoặc theo cổng đang lắng nghe (<code>lsof</code>/<code>ss</code>).</strong></p>

<h3>Chạy máy chủ ở nền có log, chờ sẵn sàng bằng vòng curl và dừng sạch</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Bài 5.4 — Job, chạy nền, và sống sót khi terminal đóng lại</a>: <code>Ctrl+Z</code>, <code>jobs</code>, <code>fg</code>/<code>bg</code>, vì sao đóng SSH gửi <code>SIGHUP</code>, và vì sao dịch vụ chạy lâu dài phải dùng <code>tmux</code> hoặc <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Bài 11.1</a>). Phần này tập trung vào mẫu chạy <strong>máy chủ ứng dụng ở nền để phát triển, kiểm thử hoặc tự động hoá bằng script</strong>: ghi log sạch sẽ, giữ <code>$!</code>, chờ sẵn sàng bằng <code>curl</code> và dừng sạch khi xong.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bật &amp; ghi log</span><span class="lz-t">Chuyển hướng + lưu <code>$!</code></span><span class="lz-d"><code>lenh &gt; may-chu.log 2&gt;&amp;1 &amp; SERVER_PID=$!</code> gom log vào tệp để terminal sạch sẽ và giữ đúng PID.</span></div>
<div class="lz-step"><span class="lz-k">2. Xem hoặc chờ</span><span class="lz-t"><code>tail -f</code> hoặc vòng <code>curl</code></span><span class="lz-d">Người ngồi xem thì dùng <code>tail -f</code>; script tự động thì hỏi <code>/health</code> bằng <code>curl -sf</code> kèm <code>kill -0</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Dùng / thử API</span><span class="lz-t">Gửi yêu cầu thật</span><span class="lz-d">Gọi các route API hoặc chạy bộ test tích hợp ngay khi máy chủ xác nhận đã mở cổng.</span></div>
<div class="lz-step"><span class="lz-k">4. Dừng sạch</span><span class="lz-t"><code>kill</code> + <code>wait</code> (+ <code>trap</code>)</span><span class="lz-d">Gửi <code>SIGTERM</code>, chờ tiến trình thoát êm, và gắn <code>trap cleanup EXIT</code> trong script để không sót rác.</span></div>
</div>

<p>Chú ý hai chi tiết cú pháp nhỏ nhưng rất hay bị gõ nhầm:</p>
<ul>
<li><strong>Vì sao phải viết đúng thứ tự <code>&gt; may-chu.log 2&gt;&amp;1 &amp;</code>?</strong> <code>&gt; may-chu.log</code> chuyển luồng chuẩn (FD 1) vào tệp; <code>2&gt;&amp;1</code> tiếp tục gộp luồng lỗi (FD 2) vào <em>cùng chỗ</em> với FD 1; cuối cùng dấu <code>&amp;</code> đưa cả lệnh ra chạy nền. Ngay dòng tiếp theo, lưu lại <code>SERVER_PID=$!</code> (<code>$!</code> là PID của tiến trình nền vừa bật gần nhất).</li>
<li><strong>Xem log trực tiếp bằng <code>tail -f may-chu.log</code>:</strong> cờ <code>-f</code> (<em>follow</em> — bám theo) in ngay dòng mới mỗi khi máy chủ ghi ra. Bấm <code>Ctrl+C</code> chỉ dừng lệnh <strong><code>tail</code></strong> chứ <strong>không</strong> tắt máy chủ đang chạy nền! (Thêm <code>-n 30</code> để xem trước 30 dòng cuối, hoặc dùng chữ hoa <code>-F</code> nếu tệp log có cơ chế xoay vòng.)</li>
</ul>

<h4>Chờ tới khi sẵn sàng bằng vòng curl thay vì sleep đoán mò</h4>
<p>Giả sử script của bạn bật máy chủ <code>gio-hang</code> (mất 400 ms khởi tạo, hoặc một ứng dụng Spring Boot mất 4–8 giây) rồi gọi ngay API kiểm thử. Nếu bạn viết bừa <code>sleep 2</code> thì sao? Trên máy nhanh, Node chỉ cần 0,1 giây là xong nên <code>sleep 2</code> phí gần 2 giây mỗi lượt chạy. Trên máy CI đang bận hoặc Spring Boot khởi động chậm, 2 giây lại <em>quá ngắn</em> khiến <code>curl</code> báo <code>Connection refused</code> lúc được lúc không. Giải pháp chuẩn là hỏi trực tiếp đường dẫn <code>/health</code> bằng <strong>vòng lặp <code>curl</code> có giới hạn số lần</strong> — đồng thời kiểm tra <code>kill -0 "$SERVER_PID"</code> ở mỗi vòng để nếu máy chủ chết ngay lúc khởi động thì báo lỗi tức thì thay vì ngồi chờ uổng công:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Chạy nền ghi log (giả lập khởi tạo chậm 400ms), lưu PID vào SERVER_PID</span>
PORT=21512 STARTUP_DELAY_MS=400 node src/server.js &gt; may-chu.log 2&gt;&amp;1 &amp;
SERVER_PID=$!
echo "Da bat may chu nen (PID da luu)"

<span class="tok-comment"># 2. Chờ tối đa 20 lần tới khi /health trả HTTP 200; dừng sớm nếu máy chủ chết</span>
SAN_SANG=0
for i in $(seq 1 20); do
  if ! kill -0 "$SERVER_PID" 2&gt;/dev/null; then
    echo "LOI: may chu da chet som o lan thu $i"
    break
  fi
  if curl -sf http://127.0.0.1:21512/health &gt;/dev/null; then
    echo "San sang o lan thu $i"
    SAN_SANG=1
    break
  fi
  sleep 0.15
done

<span class="tok-comment"># 3. Máy chủ đã sẵn sàng -&gt; gọi thử API (xem thêm curl + jq ở Bài 9.2 và 19.6)</span>
curl -s http://127.0.0.1:21512/health; echo ""
curl -s http://127.0.0.1:21512/api/cart; echo ""

<span class="tok-comment"># 4. Dừng sạch: gửi SIGTERM, chờ thoát hẳn rồi đọc lại toàn bộ log</span>
kill "$SERVER_PID"
wait "$SERVER_PID"
echo "Ma thoat sau SIGTERM: $?"
cat may-chu.log</code></pre>
<div class="out">Da bat may chu nen (PID da luu)
San sang o lan thu 4
{"ok":true,"service":"gio-hang","port":21512}
{"items":[],"total":0}
Ma thoat sau SIGTERM: 0
[BOOT] Dang khoi tao gio-hang...
[READY] gio-hang listening on http://127.0.0.1:21512
[REQ] GET /health
[REQ] GET /health
[REQ] GET /api/cart
[STOP] Nhan SIGTERM, dong ket noi va thoat sach</div>

<p>Đọc từng dòng trong <code>may-chu.log</code> cứ như đọc nhật ký hành trình: máy chủ khởi động, sẵn sàng đúng ở lần thử thứ 4 (chỉ ~0,45 giây thay vì chờ mù 3 giây), phục vụ <code>/health</code> và <code>/api/cart</code>, nhận <code>SIGTERM</code> lịch sự, đóng socket gọn gàng và thoát đúng mã <code>0</code>! (Nhắc lại cờ <code>curl -sf</code>: <code>-s</code> = <em>silent</em> ẩn thanh tiến trình, <code>-f</code> = <em>fail</em> trả mã thoát khác 0 khi gặp HTTP 4xx/5xx — đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Bài 9.2 — curl</a> và sẽ kết hợp sâu với <code>jq</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Bài 19.6</a>.)</p>

<p>Giờ xem giá trị của dòng <code>kill -0 "$SERVER_PID"</code> khi máy chủ chết ngay lúc khởi động vì thiếu biến bắt buộc <code>API_SECRET</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Máy chủ chết ngay do thiếu API_SECRET -&gt; vòng chờ phát hiện ở ngay lần thử 1!</span>
PORT=21512 REQUIRE_SECRET=1 node src/server.js &gt; chet-som.log 2&gt;&amp;1 &amp;
BAD_PID=$!
sleep 0.2
for i in $(seq 1 20); do
  if ! kill -0 "$BAD_PID" 2&gt;/dev/null; then
    echo "Phat hien may chu chet som o lan thu $i (khong cho uong 20 lan)"
    break
  fi
  curl -sf http://127.0.0.1:21512/health &gt;/dev/null &amp;&amp; break
  sleep 0.15
done
wait "$BAD_PID" 2&gt;/dev/null
echo "Ma thoat cua tien trinh loi: $?"
cat chet-som.log</code></pre>
<div class="out">Phat hien may chu chet som o lan thu 1 (khong cho uong 20 lan)
Ma thoat cua tien trinh loi: 1
[FATAL] Thieu bien moi truong API_SECRET</div>

<p>Thay vì ngồi đợi đủ 20 vòng vô ích, script phát hiện ngay ở lần thử đầu tiên, lấy được mã thoát <code>1</code> và in đúng dòng nguyên nhân từ <code>chet-som.log</code>. Và mỗi khi viết script tự bật máy chủ (ví dụ script smoke-test), luôn đặt sẵn một hàm dọn dẹp <code>trap cleanup EXIT</code> ngay đầu tệp để dù bài test giữa chừng có lỗi và thoát ngang, máy chủ nền vẫn chắc chắn bị tắt sạch:</p>

<pre><code class="language-bash"><span class="tok-comment"># Đặt ở đầu script kiểm thử để không bao giờ để sót máy chủ mồ côi</span>
SERVER_PID=""
cleanup() {
  if [ -n "$SERVER_PID" ] &amp;&amp; kill -0 "$SERVER_PID" 2&gt;/dev/null; then
    kill "$SERVER_PID" 2&gt;/dev/null || true
    wait "$SERVER_PID" 2&gt;/dev/null || true
  fi
}
trap cleanup EXIT</code></pre>
<p><em>(Mẫu này để trong tệp script. Gõ thẳng vào terminal thì <code>trap … EXIT</code> chỉ chạy khi bạn đóng terminal đó.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đoán mò thời gian khởi động bằng <code>sleep 2</code> hoặc tin rằng "tiến trình đã chạy" là "dịch vụ đã ổn".</strong> <code>sleep</code> cố định sẽ chập chờn hễ máy chậm đi một chút, còn quên <code>trap cleanup EXIT</code> sẽ để sót tiến trình mồ côi ôm cổng làm hỏng ngay lần chạy CI kế tiếp với <code>EADDRINUSE</code>. Nguy hiểm hơn, tiến trình bật lên chưa chắc đã gắn đủ route: ngày 02/07/2026 trên cuongthai.com, một bản build cũ chạy êm nhưng thiếu route <code>/api/v1/gifs</code> nên trả 404, dẫn tới quy định bắt buộc phải có cửa kiểm <code>curl</code> gọi thẳng các route thật sau khi khởi chạy. Còn ngày 06/07/2026, hai lượt deploy chạy chồng lên nhau gây container mồ côi và chết <code>Exited (137)</code>, buộc phải gom về một script chạy tuần tự có kiểm soát.</p></div>

<h3>Bảng tra nhanh: muốn làm gì thì gõ gì</h3>
<table>
<thead>
<tr><th>Bạn muốn…</th><th>Lệnh cần gõ</th><th>Giải nghĩa cờ / lưu ý Mac &amp; Linux</th></tr>
</thead>
<tbody>
<tr><td>Xem mọi lệnh có sẵn của dự án Node</td><td><code>npm run</code></td><td>Liệt kê lệnh vòng đời (<code>start</code>/<code>test</code>) và lệnh tự đặt trong <code>package.json</code>.</td></tr>
<tr><td>Chạy lệnh tự đặt không in tiêu đề npm</td><td><code>npm run -s check</code></td><td><code>-s</code> (<code>--silent</code>) tắt 2 dòng tiêu đề <code>&gt; ...</code>.</td></tr>
<tr><td>Cài sạch đúng theo tệp khoá</td><td><code>npm ci</code></td><td>Xoá <code>node_modules</code>, đọc cứng <code>package-lock.json</code>. Dùng trong CI/Docker.</td></tr>
<tr><td>Chạy công cụ cục bộ an toàn</td><td><code>npx --no-install prisma -v</code></td><td><code>--no-install</code> cấm tự tải từ mạng nếu lỡ gõ sai tên.</td></tr>
<tr><td>Chạy cả bộ test Java Maven</td><td><code>mvn test</code> (hoặc <code>./mvnw test</code>)</td><td>Luôn ưu tiên <code>./mvnw</code> nếu có trong dự án.</td></tr>
<tr><td>Chạy test Maven chế độ im lặng</td><td><code>mvn -q test</code></td><td><code>-q</code> (quiet): chỉ in khi có lỗi; thoát <code>0</code> = xanh.</td></tr>
<tr><td>Chạy đúng MỘT hàm test Java</td><td><code>mvn -Dtest=CartServiceTest#apMaGiam10 test</code></td><td><code>-D</code> gán thuộc tính <code>test</code> (<code>TênLớp#tênHàm</code>).</td></tr>
<tr><td>Đặt biến môi trường cho một lệnh</td><td><code>PORT=21510 npm start</code></td><td>Không làm thay đổi biến trong shell sau khi lệnh xong.</td></tr>
<tr><td>Nạp <code>.env</code> an toàn bằng Node</td><td><code>node --env-file=.env src/server.js</code></td><td>Đọc như dữ liệu (không chạy mã shell); biến dòng lệnh thắng <code>.env</code>.</td></tr>
<tr><td>Tìm ai chiếm cổng 21510 (Mac/Linux)</td><td><code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code></td><td><code>-n</code> IP số, <code>-P</code> cổng số, chỉ lấy socket đang <code>LISTEN</code>.</td></tr>
<tr><td>Tìm ai chiếm cổng 21510 (Linux)</td><td><code>ss -ltnp 'sport = :21510'</code></td><td>Có sẵn trên Linux; macOS không có <code>ss</code>. Thêm <code>sudo</code> nếu cần xem PID người khác.</td></tr>
<tr><td>Hỏi tiến trình đó là ai trước khi tắt</td><td><code>ps -o pid,ppid,user,comm,args -p &lt;PID&gt;</code></td><td>Luôn xem chủ sở hữu và lệnh gốc trước khi <code>kill</code>.</td></tr>
<tr><td>Dừng lịch sự, treo mới cưỡng chế</td><td><code>kill &lt;PID&gt;</code> → chờ → <code>kill -9 &lt;PID&gt;</code></td><td><code>SIGTERM</code> cho đóng kết nối sạch; <code>SIGKILL</code> là đường cùng.</td></tr>
<tr><td>Bật máy chủ chạy nền có log</td><td><code>PORT=21512 node src/server.js &gt; may-chu.log 2&gt;&amp;1 &amp; PID=$!</code></td><td>Đúng thứ tự: ghi tệp trước, <code>2&gt;&amp;1</code> sau, <code>&amp;</code> cuối cùng.</td></tr>
<tr><td>Theo dõi log trực tiếp</td><td><code>tail -f may-chu.log</code></td><td>Bấm <code>Ctrl+C</code> chỉ thoát <code>tail</code>, KHÔNG tắt máy chủ. Dùng <code>-F</code> nếu xoay log.</td></tr>
<tr><td>Kiểm tra sẵn sàng trong vòng lặp</td><td><code>curl -sf http://127.0.0.1:21512/health &gt;/dev/null</code></td><td><code>-s</code> im lặng, <code>-f</code> báo lỗi khi 4xx/5xx; ghép với <code>kill -0 "$PID"</code>.</td></tr>
</tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<p>Ngày đầu nhận dự án khi đi thực tập OJT (ví dụ vào nhóm backend Node.js hay Spring Boot ở FPT Software), hiếm khi có nút bấm "chạy một phát ăn ngay". Nếp làm việc chuẩn của kỹ sư trên terminal là: gõ <code>npm run</code> hoặc nhìn <code>pom.xml</code>/<code>./mvnw</code> để nắm lệnh chuẩn, sao chép <code>.env.example</code> thành <code>.env</code> rồi điền cấu hình thử nghiệm, cài thư viện bằng <code>npm ci</code> (tuyệt đối không gõ bừa <code>npm install</code> làm nhảy hàng trăm dòng trong <code>package-lock.json</code>), và chạy thử một test nhỏ trước khi bật máy chủ.</p>
<p>Khi phải SSH vào máy thử nghiệm dùng chung hoặc máy đồng nghiệp không có chuột, quy tắc sinh tử là <strong>không bao giờ gõ <code>kill -9</code> hay <code>pkill -f node</code> theo cảm tính</strong>: luôn tra theo cổng bằng <code>ss -ltnp</code> hoặc <code>lsof</code>, soi bằng <code>ps</code> để chắc chắn đúng tiến trình của mình rồi mới dừng. Lúc gặp lỗi không bật được máy chủ và cần nhắn anh chị hỗ trợ, đừng chỉ nhắn "anh ơi em chạy bị lỗi" — hãy gửi đúng ba mảnh thông tin gọn gàng: (1) lệnh chính xác vừa gõ kèm phiên bản Node/Java, (2) kết quả <code>lsof</code>/<code>ss</code> nếu kẹt cổng, và (3) 20 dòng cuối của <code>may-chu.log</code> đã che sạch mọi mật khẩu/token (bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-5-ket-qua-dai">19.5</a> sẽ hướng dẫn cắt lọc log dài thật nhanh).</p>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Để ý cách CuongMini CLI hay Claude Code chạy thử một dự án giúp bạn. Khi làm tốt, nó đọc <code>package.json</code> hoặc <code>pom.xml</code> trước, chạy <code>npm ci</code> hoặc <code>./mvnw -q test</code>, bật máy chủ ở nền đẩy log ra tệp rồi lưu <code>$!</code>, hỏi <code>/health</code> bằng vòng lặp <code>curl</code> thay vì đoán <code>sleep</code>, tra <code>lsof</code>/<code>ss</code> nếu đụng <code>EADDRINUSE</code> và tự dừng đúng PID của nó khi xong việc. Khi bạn thuộc lòng từng lệnh trong vòng này, bạn đọc được ngay AI đang làm gì — và kịp thời bấm dừng nếu thấy nó định gõ lệnh ẩu như <code>pkill -9 node</code> trên máy bạn, commit nhầm tệp <code>.env</code>, hay viết <code>sleep 5</code> chập chờn vào bộ test.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Cơ bản — Vì sao trong GitHub Actions và Dockerfile các nhóm luôn dùng <code>npm ci</code> thay vì <code>npm install</code>?</strong><br>
<em>Trả lời mẫu:</em> <code>npm ci</code> xoá sạch <code>node_modules</code> cũ rồi cài đúng từng phiên bản chốt trong <code>package-lock.json</code> mà không bao giờ sửa lockfile; nếu <code>package.json</code> và <code>package-lock.json</code> lệch nhau thì nó báo lỗi dừng ngay. Nhờ vậy bản dựng giữa máy lập trình viên, CI và production khớp nhau tuyệt đối.<br>
<em>Câu hỏi đào sâu:</em> Bên Java/Maven có cơ chế nào tương tự để tránh lỗi lệch phiên bản công cụ build giữa máy mình và máy CI? (Đưa bộ bọc Maven Wrapper <code>./mvnw</code> và <code>.mvn/wrapper/maven-wrapper.properties</code> vào Git.)</li>
<li><strong>Trung cấp — Bạn gõ <code>pkill -f "next start"</code> rồi bật lại ứng dụng Next.js nhưng vẫn dính <code>EADDRINUSE</code> ở cổng 3000. Vì sao và xử lý an toàn thế nào?</strong><br>
<em>Trả lời mẫu:</em> Lúc chạy, Next.js tự đổi <code>process.title</code> thành <code>next-server (v...)</code> nên <code>pkill -f "next start"</code> không khớp gì cả (thoát mã 1), máy chủ cũ vẫn chiếm cổng. Cách xử lý đúng là tìm PID theo cổng (<code>lsof -nP -iTCP:3000 -sTCP:LISTEN</code> trên Mac/Linux hoặc <code>ss -ltnp 'sport = :3000'</code> trên Linux), soi bằng <code>ps -p &lt;PID&gt;</code> xem đúng tiến trình của mình chưa, rồi gửi <code>kill &lt;PID&gt;</code> (<code>SIGTERM</code>) trước khi nghĩ tới <code>kill -9</code>.<br>
<em>Câu hỏi đào sâu:</em> Vì sao không nên dùng <code>kill -9</code> ngay từ bước đầu? (<code>SIGKILL</code> không bắt được nên máy chủ không kịp đóng kết nối CSDL, xả bộ đệm hay dọn tệp khoá.)</li>
<li><strong>Tình huống — Script smoke-test trên CI bật máy chủ Node ở nền, chạy <code>sleep 2</code> rồi gọi <code>curl</code>. Nửa số lần chạy bị lỗi <code>Connection refused</code>, còn hễ test đỏ là lượt chạy sau dính <code>EADDRINUSE</code>. Bạn sửa cả hai lỗi thế nào?</strong><br>
<em>Trả lời mẫu:</em> Thay <code>sleep 2</code> bằng vòng lặp chờ có giới hạn số lần gọi <code>curl -sf http://127.0.0.1:&lt;cổng&gt;/health</code> kết hợp kiểm tra <code>kill -0 "$SERVER_PID"</code> để báo lỗi ngay nếu máy chủ chết sớm. Để không sót tiến trình mồ côi giữ cổng, lưu <code>SERVER_PID=$!</code> và gắn <code>trap cleanup EXIT</code> gọi <code>kill "$SERVER_PID"</code> cùng <code>wait "$SERVER_PID"</code> mỗi khi script kết thúc vì bất kỳ lý do nào.<br>
<em>Câu hỏi đào sâu:</em> Nếu dự án đang nạp <code>.env</code> bằng <code>node --env-file=.env</code> mà script muốn ép nó chạy trên một cổng tạm khác thì làm sao? (Truyền tiền tố <code>PORT=21512 node --env-file=.env ...</code> — biến môi trường truyền từ dòng lệnh luôn thắng giá trị trong <code>.env</code>.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đoạn lệnh khởi tạo ở đầu bài để dựng <code>~/thu-linux/gio-hang-4</code>. Gõ lần lượt <code>npm run</code>, <code>npm run check</code>, <code>npx --no-install kiem-tra-nhanh</code> và <code>npm ci</code> (quan sát lỗi <code>EUSAGE</code> chứng minh <code>npm ci</code> từ chối chạy khi thiếu <code>package-lock.json</code>).</li>
<li>Kiểm chứng thứ tự ưu tiên biến môi trường trong <code>~/thu-linux/gio-hang-4</code>: chạy <code>node --env-file=.env src/config.js</code>, sau đó ghi đè tạm cho một lệnh bằng <code>PORT=21515 node --env-file=.env src/config.js</code>, rồi kiểm <code>echo "[$PORT]"</code> để xác nhận shell vẫn sạch.</li>
<li>Tái hiện lỗi <code>EADDRINUSE</code> an toàn trên cổng <code>21510</code>: bật một bản <code>node src/server.js</code> ở nền, bật tiếp bản thứ hai trùng cổng <code>21510</code>, tìm PID bản đầu bằng <code>lsof -nP -iTCP:21510 -sTCP:LISTEN</code> (hoặc <code>ss -ltnp 'sport = :21510'</code> trên Linux), kiểm tra nó là ai bằng <code>ps</code> rồi dừng lịch sự bằng <code>kill</code>.</li>
<li>Viết một script ngắn tên <code>kiem-nhanh.sh</code> trong <code>~/thu-linux/gio-hang-4</code>: gắn <code>trap cleanup EXIT</code>, bật <code>PORT=21512 STARTUP_DELAY_MS=400 node src/server.js &gt; may-chu.log 2&gt;&amp;1 &amp;</code>, chờ bằng vòng <code>curl -sf .../health</code> + <code>kill -0</code>, gọi <code>/api/cart</code>, rồi dừng sạch máy chủ. <em>Gợi ý:</em> đặt <code>cleanup</code> lên đầu, tới dòng bật máy chủ kèm <code>SERVER_PID=$!</code>, tới vòng chờ trong bài, cuối cùng là <code>curl -s</code>. Việc dừng để cho <code>trap</code> lo.</li>
<li>(Nếu máy có cài sẵn Java 21 + Maven) Dựng <code>~/thu-linux/gio-hang-java</code> bằng đoạn lệnh Maven ở trên, rồi chạy thử cả ba lệnh: <code>mvn test</code>, <code>mvn -q test</code> và <code>mvn -Dtest=CartServiceTest#apMaGiam10 test</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> chạy <code>bash kiem-nhanh.sh</code> in ra đúng JSON của <code>/api/cart</code> và thoát mã <code>0</code>; tệp <code>may-chu.log</code> kết thúc bằng dòng <code>[STOP] Nhan SIGTERM, dong ket noi va thoat sach</code>; và <code>lsof -nP -iTCP:21512 -sTCP:LISTEN</code> (hoặc <code>ss -ltnp 'sport = :21512'</code>) trả về rỗng — không sót tiến trình nền nào.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">package.json scripts (tập lệnh dự án Node)</span><span class="v">Bảng lệnh tắt của dự án Node.js; gõ <code>npm run</code> không đối số để xem toàn bộ danh sách.</span></div>
<div class="kv"><span class="k">npm ci (Clean Install — cài sạch theo khoá)</span><span class="v">Xoá <code>node_modules</code> và cài cứng theo <code>package-lock.json</code> mà không sửa tệp khoá — chuẩn cho CI và Docker.</span></div>
<div class="kv"><span class="k">npx (Node Package Execute — chạy công cụ gói)</span><span class="v">Chạy lệnh nhị phân ngay trong <code>node_modules/.bin</code> của dự án; kèm <code>--no-install</code> để chặn tự tải nhầm từ mạng.</span></div>
<div class="kv"><span class="k">Maven Wrapper (./mvnw — bộ bọc Maven)</span><span class="v">Script lưu trong kho mã nguồn Java giúp cả nhóm và máy CI chạy cùng một phiên bản Maven cố định.</span></div>
<div class="kv"><span class="k">EADDRINUSE (lỗi cổng đang bị chiếm)</span><span class="v">Mã lỗi hệ điều hành (<em>Error Address In Use</em>) khi máy chủ đòi mở một cổng TCP đã có tiến trình khác lắng nghe.</span></div>
<div class="kv"><span class="k">Readiness loop (vòng chờ sẵn sàng)</span><span class="v">Vòng lặp <code>curl -sf .../health</code> có giới hạn (ghép <code>kill -0 "$PID"</code>) đợi tới khi máy chủ thật sự nhận yêu cầu thay vì đoán <code>sleep</code>.</span></div>
<div class="kv"><span class="k">Graceful shutdown (dừng êm)</span><span class="v">Dừng máy chủ bằng tín hiệu <code>SIGTERM</code> (<code>kill</code>) để nó xử lý nốt kết nối đang mở, đóng socket sạch sẽ rồi thoát mã 0.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mở bất kỳ dự án lạ nào cũng xem thực đơn lệnh trước: gõ <code>npm run</code> với Node.js, hoặc xem <code>pom.xml</code> và ưu tiên <code>./mvnw</code> với Java Maven.</li>
<li>Dùng <code>npm ci</code> (thay vì <code>npm install</code>) khi muốn cài sạch khớp <code>package-lock.json</code>; dùng <code>npx --no-install</code> để chạy công cụ cục bộ an toàn không sợ gõ nhầm dính gói giả.</li>
<li>Truyền biến cho một lần chạy bằng tiền tố <code>PORT=... lenh</code>, và nạp <code>.env</code> bằng <code>node --env-file=.env</code> (đọc như dữ liệu an toàn, biến truyền trên dòng lệnh luôn thắng <code>.env</code>).</li>
<li>Gặp <code>EADDRINUSE</code>, luôn tìm chủ nhân theo <strong>cổng</strong> (<code>lsof -nP -iTCP:&lt;cổng&gt; -sTCP:LISTEN</code> trên Mac/Linux, <code>ss -ltnp</code> trên Linux), soi <code>ps</code> xem nó là ai, rồi dừng <code>kill</code> → chờ → <code>kill -9</code> — không tin <code>pkill -f</code> vì tiến trình như Next.js tự đổi tên thành <code>next-server</code>.</li>
<li>Bật máy chủ nền bằng <code>&gt; app.log 2&gt;&amp;1 &amp; PID=$!</code>, theo dõi bằng <code>tail -f</code>, và chờ sẵn sàng bằng vòng <code>curl -sf</code> kèm <code>kill -0</code> thay cho <code>sleep</code> đoán mò.</li>
<li>Luôn dừng sạch bằng <code>kill "$PID"</code> + <code>wait "$PID"</code> và đặt <code>trap cleanup EXIT</code> trong script để không bao giờ bỏ quên tiến trình mồ côi giữ cổng.</li>
</ul>

<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-run" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu npm — npm run</span><span class="lc-sub">Tài liệu chính thức về liệt kê scripts, lệnh vòng đời rút gọn, cờ <code>--silent</code> và truyền đối số sau <code>--</code>.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu npm — npm ci</span><span class="lc-sub">Quy tắc cài sạch theo <code>package-lock.json</code> và toàn bộ khác biệt so với <code>npm install</code>.</span></span>
</a>
<a class="link-card" href="https://maven.apache.org/guides/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Maven — Hướng dẫn nhập môn</span><span class="lc-sub">Tài liệu chính thức về <code>pom.xml</code>, vòng đời build (<code>compile</code>, <code>test</code>, <code>package</code>) và các cờ dòng lệnh Maven.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/cli.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Node.js — Giao diện dòng lệnh (CLI)</span><span class="lc-sub">Tham chiếu chính thức cho cờ <code>--env-file</code>, <code>--env-file-if-exists</code>, <code>--watch</code> và <code>--check</code>.</span></span>
</a>
</div>
`,
};
