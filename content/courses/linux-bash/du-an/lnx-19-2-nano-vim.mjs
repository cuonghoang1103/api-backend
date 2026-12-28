export default {
  title: "19.2 — Editing files without a mouse: nano, and just enough vim|||19.2 — Sửa tệp không cần chuột: nano, và vim vừa đủ dùng",
  slug: "lnx-19-2-nano-vim",
  type: 'LESSON',
  isFreePreview: true,
  description: "Biết sửa tệp trực tiếp trong terminal bằng nano (và lưu ý pico trên macOS), nắm bộ lệnh vim vừa đủ để không bao giờ bị kẹt, chọn trình soạn thảo cho git, sửa tệp cấu hình an toàn và xử lý tệp .swp.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.2 · Working inside a real project</span>
<h2>Editing files without a mouse: nano, and just enough vim</h2>
<p class="lead">Sooner or later, you will need to fix a file on a machine that has no VS Code, no browser, and no mouse — a remote VPS over SSH, a stripped-down container, or a Git commit screen that popped open by itself. You do not need to become a vim wizard. You only need to know <strong>nano</strong> well enough to edit calmly, and <strong>just enough vim</strong> so you never freeze when a server or Git drops you into it.</p>

<h3>Why you cannot rely on a GUI editor</h3>
<p>On your own laptop, clicking a file in VS Code feels effortless. On a server, there is no desktop environment at all: everything happens inside one text-only SSH window. Even on your own Mac or Linux machine, running <code>git commit</code> without <code>-m</code> (or resolving an interactive rebase) automatically opens a terminal editor — usually <code>vi</code> or <code>vim</code> — right inside your shell.</p>
<p>There is also a practical trap people discover too late: <strong>do not assume every Linux server ships with <code>vim</code>, or that every server ships with <code>nano</code>.</strong> A minimal container may have only <code>vi</code>, while a fresh workstation distro (such as some default Fedora setups) ships GNU <code>nano</code> without full <code>vim</code>. Knowing a small, reliable subset of <em>both</em> means you are never stuck regardless of which machine you land on. (If you are on Windows, run these commands inside Git Bash or WSL2 — see <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Lesson 15.3 — Windows: WSL2, Git Bash, and CRLF</a>.)</p>

<div class="note-ct">On cuongthai.com, the stack runs behind Cloudflare and nginx inside Docker Compose on a single 6 GB VPS. When you SSH into that VPS to inspect a broken nginx config or tweak an environment setting, there is no GUI — a two-line fix has to happen straight from the keyboard in the terminal.</div>

<h3>Set up a small project for this lesson</h3>
<p>Every lesson from here on gets its own folder, so nothing you did in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Lesson 19.1</a> is overwritten. The number at the end is the lesson number: this one is <code>~/thu-linux/gio-hang-2</code>. Run the block once. (On zsh, type <code>setopt interactivecomments</code> first, as explained in 19.1.)</p>
<pre><code class="language-bash">mkdir -p ~/thu-linux/gio-hang-2/src ~/thu-linux/gio-hang-2/test
cd ~/thu-linux/gio-hang-2

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.0.0",
  "type": "module"
}
EOF

cat &gt; config.json &lt;&lt;'EOF'
{
  "appName": "gio-hang",
  "port": 21510,
  "timeoutMs": 3000,
  "maxItems": 20
}
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
// Gio hang mau cho Chuong 19
const DEFAULT_CURRENCY = 'OLD_CURRENCY';

// NHAP: dong thua can xoa bang dd
export function createCart(items) {
  return {
    currency: DEFAULT_CURRENCY,
    items: items || [],
  };
}

export function calcTotal(cart) {
  const shippingFee = 15000;
  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
  return {
    currency: cart.currency,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
}
EOF

cat &gt; test/cart.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCart, calcTotal } from '../src/cart.js';

test('calcTotal uses VND and 20000 shipping fee', () =&gt; {
  const cart = createCart([{ name: 'Ao thun', price: 120000, qty: 2 }]);
  const res = calcTotal(cart);
  assert.equal(res.currency, 'VND');
  assert.equal(res.shippingFee, 20000);
  assert.equal(res.total, 260000);
});
EOF

cat &gt; app.conf &lt;&lt;'EOF'
port=21510
max_items=20
currency=VND
EOF

git init -q -b main
git config user.name "Cuong Dev"
git config user.email "cuong@example.local"
git add . &amp;&amp; git commit -q -m "init: gio-hang-2"</code></pre>

<h3>nano: open a file and start typing immediately</h3>
<p>Think of <code>nano</code> like opening a plain sheet of paper with a pen already in your hand: whatever you type goes straight into the file. You do not switch modes. Even better, <code>nano</code> prints a two-line cheat sheet permanently at the bottom of your terminal so you do not have to memorize everything upfront.</p>
<p>The only notation you need to decode on those bottom two lines is two prefixes:</p>
<ul>
  <li><code>^</code> (caret) means the <strong>Ctrl</strong> key. So <code>^O</code> means hold <code>Ctrl</code> and press <code>O</code>, and <code>^X</code> means <code>Ctrl + X</code>.</li>
  <li><code>M-</code> means the <strong>Meta</strong> key — that is <code>Alt</code> on Linux (or press and release <code>Esc</code>, then press the letter on macOS).</li>
</ul>
<p>Six shortcuts cover almost every edit you will ever make in <code>nano</code>:</p>
<table>
  <thead>
    <tr>
      <th>Shortcut</th>
      <th>Bottom label</th>
      <th>What it actually does</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>^O</code></td>
      <td>Write Out</td>
      <td><strong>Save</strong> the file. nano asks you to confirm the filename at the bottom — press <code>Enter</code>.</td>
    </tr>
    <tr>
      <td><code>^X</code></td>
      <td>Exit</td>
      <td><strong>Quit</strong>. If you have unsaved edits, nano asks <code>Save modified buffer?</code> — press <code>Y</code> to save (then <code>Enter</code>) or <code>N</code> to discard.</td>
    </tr>
    <tr>
      <td><code>^W</code></td>
      <td>Where Is</td>
      <td><strong>Search</strong> forward for text. Type a word and press <code>Enter</code>. Press <code>^W</code> then <code>Enter</code> again to jump to the next match.</td>
    </tr>
    <tr>
      <td><code>^K</code></td>
      <td>Cut</td>
      <td><strong>Cut</strong> the entire current line into nano's cut buffer (think "Kill line"). Press it three times in a row to cut three lines together.</td>
    </tr>
    <tr>
      <td><code>^U</code></td>
      <td>Uncut</td>
      <td><strong>Paste</strong> the cut buffer at the cursor. Tip to copy without deleting: press <code>^K</code> then immediately <code>^U</code> to put the line back, move elsewhere, and press <code>^U</code> again.</td>
    </tr>
    <tr>
      <td><code>^_</code></td>
      <td>Go To Line</td>
      <td><strong>Jump to a line number</strong> (GNU nano only; press <code>Ctrl + Shift + -</code> on most keyboards). Type <code>12</code> and press <code>Enter</code> to land on line 12 (or <code>12,5</code> for line 12, column 5). On macOS Pico, press <code>^W</code> then <code>^T</code> (<code>LineNumber</code>).</td>
    </tr>
  </tbody>
</table>

<p>On Linux (GNU nano, for example GNU nano 8.7.1 on Fedora or Ubuntu), you can turn on line numbers along the left margin right when you open the file using <code>-l</code> (<code>--linenumbers</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># On Linux (GNU nano): open with line numbers in the left gutter</span>
nano -l src/cart.js</code></pre>
<p><em>(The command above is interactive and opens GNU nano on Linux, so it does not produce captured output here; see what happens on macOS right below.)</em></p>

<h4>macOS surprise: /usr/bin/nano is actually pico</h4>
<p>If you run <code>nano -l</code> on a default macOS machine, it fails immediately. Why? Because Apple ships <code>/usr/bin/nano</code> as a symbolic link pointing to <strong>UW Pico</strong> (Pico 5.09), an older editor that nano originally cloned — and Pico does not have GNU nano's <code>-l</code> flag. Here is the real output on macOS (arm64):</p>
<pre><code class="language-bash">ls -l /usr/bin/nano | awk '{print $9, $10, $11}'
nano -version
nano -l /dev/null 2&gt;&amp;1 | head -n 2</code></pre>
<div class="out">/usr/bin/nano -&gt; pico
Pico 5.09
Argument Error: unknown flag "l"
Possible Starting Arguments for Pico editor:</div>
<p>Read those four lines: <code>/usr/bin/nano -&gt; pico</code> explains the whole mystery in one glance. Five of those six core shortcuts (<code>^O</code>, <code>^X</code>, <code>^W</code>, <code>^K</code>, <code>^U</code>) work the same way in macOS Pico. The sixth, <code>^_</code>, does not exist in Pico (pressing it prints <code>[ Unknown Command: ^_ ]</code>): to jump to a line inside macOS Pico, press <code>^W</code> then <code>^T</code> (<code>LineNumber</code>), or open the file straight at line 12 with <code>nano +12 src/cart.js</code>; press <code>^C</code> (<code>Cur Pos</code> — Current Position) to print the current line number at the bottom. If you want full GNU nano with <code>-l</code> and syntax highlighting on macOS, you can install it via Homebrew, or simply use <code>vim</code> — which macOS ships as real Vim 9.1.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — freezing the screen with Ctrl+S or hiding the editor with Ctrl+Z.</strong> Coming from VS Code, your fingers automatically hit <code>Ctrl+S</code> to save. In some terminals, <code>Ctrl+S</code> does not save at all — it sends an XOFF flow-control signal that freezes terminal output so it looks completely hung; press <code>Ctrl+Q</code> to unfreeze it. Another reflex is hitting <code>Ctrl+Z</code> thinking "undo": in Unix terminals, <code>Ctrl+Z</code> does not undo — it <em>suspends</em> the editor into the background while keeping the file open (and leaving a <code>.swp</code> lock behind in vim). Run <code>jobs</code> to check and <code>fg</code> (foreground) to bring the editor back (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Lesson 5.4 — Jobs and background processes</a>).</p></div>

<h3>vim: three modes, and the small set of commands that lasts a career</h3>
<p>Why does every beginner feel lost the first time <code>vim</code> opens? Because <code>vim</code> does <strong>not</strong> start in typing mode. Think of <code>vim</code> like a manual-transmission car: pressing the gas pedal only moves you forward if you are in the right gear. In <code>vim</code>, those gears are called <strong>modes</strong>.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Mode 1</span>
    <span class="lz-t">Normal (command hub)</span>
    <span class="lz-d">Default mode when vim opens. Keys are movement and editing commands (<code>dd</code>, <code>u</code>), not text. Always return here with <code>Esc</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Mode 2</span>
    <span class="lz-t">Insert (typing text)</span>
    <span class="lz-d">Press <code>i</code> from Normal mode. Bottom bar shows <code>-- INSERT --</code>. Now type normally. Press <code>Esc</code> when done typing.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Mode 3</span>
    <span class="lz-t">Command-line (<code>:</code> / <code>/</code>)</span>
    <span class="lz-d">Press <code>:</code> or <code>/</code> from Normal mode. Cursor jumps to the bottom bar to save (<code>:w</code>), quit (<code>:q</code>), search, or replace, then press <code>Enter</code>.</span>
  </div>
</div>

<p>To move the cursor around in Normal mode, use the arrow keys — or <code>h</code> (left), <code>j</code> (down), <code>k</code> (up), <code>l</code> (right) on minimal <code>vi</code> setups where arrow keys misbehave. Once those three modes click, you only need twelve commands to handle almost any real-world editing task in <code>vim</code>:</p>
<ul>
  <li><code>i</code> (<strong>insert</strong>) — enter Insert mode before the cursor so you can type text (bonus: <code>o</code> opens a new line below and enters Insert mode).</li>
  <li><code>Esc</code> (<strong>escape</strong>) — leave Insert mode (or cancel a half-typed command) and return to Normal mode.</li>
  <li><code>:w</code> (<strong>write</strong>) — save the file without quitting.</li>
  <li><code>:q</code> (<strong>quit</strong>) — quit vim (only works if there are no unsaved changes).</li>
  <li><code>:wq</code> (<strong>write &amp; quit</strong>) — save changes and exit.</li>
  <li><code>:q!</code> (<strong>quit forced</strong>, <code>!</code> = override) — exit immediately and <strong>throw away</strong> every unsaved change.</li>
  <li><code>dd</code> (<strong>delete line</strong>) — in Normal mode, delete the entire current line (and copy it to vim's buffer; press <code>p</code> to paste it below).</li>
  <li><code>u</code> (<strong>undo</strong>) — undo the last change in Normal mode (press <code>Ctrl + r</code> to redo).</li>
  <li><code>/word</code> + <code>Enter</code> — search forward for <code>word</code>. Press <code>n</code> (next) for the next match, <code>N</code> for the previous match.</li>
  <li><code>:12</code> + <code>Enter</code> — jump straight to line 12 (vital when Node or Java prints a stack trace pointing to <code>cart.js:12</code>).</li>
  <li><code>:%s/a/b/gc</code> — find and replace across the whole file. Decode each letter: <code>%</code> = every line in the file, <code>s</code> = <strong>substitute</strong>, <code>a</code> = old pattern, <code>b</code> = replacement, <code>g</code> = <strong>global</strong> (every match on each line, not just the first), <code>c</code> = <strong>confirm</strong> (ask <code>y</code> yes / <code>n</code> no / <code>a</code> all / <code>q</code> quit on every match so you never overwrite by accident).</li>
  <li><code>:set number</code> — show line numbers on the left (turn off with <code>:set nonumber</code>).</li>
</ul>

<h4>Seeing those exact vim commands work on the sample project</h4>
<p>Interactive screen sessions cannot be captured into a static log, so below we run Vim's built-in non-interactive Ex mode (<code>vim -u NONE -es</code>) against the small project you just created. It executes the exact same line-based edits you would type interactively: delete a stray scratch comment on line 4 (<code>dd</code>), replace <code>OLD_CURRENCY</code> with <code>VND</code> across the file (<code>:%s/OLD_CURRENCY/VND/g</code>), jump to line 12 and fix <code>shippingFee</code> from <code>15000</code> to <code>20000</code>, save and quit (<code>:wq</code>), then inspect <code>diff -u</code> and run <code>node --test</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Save a backup copy for diff, then inspect line numbers (just like :set number inside vim)</span>
cp src/cart.js src/cart.js.goc
nl -ba src/cart.js

<span class="tok-comment"># Apply the edits via vim Ex mode (-es) and check diff + tests</span>
vim -u NONE -es src/cart.js &lt;&lt;'VIMCMD'
:4d
:%s/OLD_CURRENCY/VND/g
:12s/15000/20000/
:wq
VIMCMD

diff -u src/cart.js.goc src/cart.js | tail -n +3
node --test test/cart.test.js</code></pre>
<div class="out">     1	// Gio hang mau cho Chuong 19
     2	const DEFAULT_CURRENCY = 'OLD_CURRENCY';
     3	
     4	// NHAP: dong thua can xoa bang dd
     5	export function createCart(items) {
     6	  return {
     7	    currency: DEFAULT_CURRENCY,
     8	    items: items || [],
     9	  };
    10	}
    11	
    12	export function calcTotal(cart) {
    13	  const shippingFee = 15000;
    14	  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
    15	  return {
    16	    currency: cart.currency,
    17	    subtotal,
    18	    shippingFee,
    19	    total: subtotal + shippingFee,
    20	  };
    21	}
@@ -1,7 +1,6 @@
 // Gio hang mau cho Chuong 19
-const DEFAULT_CURRENCY = 'OLD_CURRENCY';
+const DEFAULT_CURRENCY = 'VND';
 
-// NHAP: dong thua can xoa bang dd
 export function createCart(items) {
   return {
     currency: DEFAULT_CURRENCY,
@@ -10,7 +9,7 @@
 }
 
 export function calcTotal(cart) {
-  const shippingFee = 15000;
+  const shippingFee = 20000;
   const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
   return {
     currency: cart.currency,
✔ calcTotal uses VND and 20000 shipping fee (0.493667ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0</div>
<p>Notice one sharp detail in that output: in the original file, <code>const shippingFee = 15000;</code> sat on <strong>line 13</strong>. Why did <code>:12s/15000/20000/</code> hit it? Because <code>:4d</code> deleted line 4 first, shifting every line below it up by one! When you edit interactively with <code>:set number</code> on, Vim recalculates the line numbers immediately so you always see the current line number before jumping. (Timing above was measured on the Mac this lesson was written on, using Node 26.8.1 — your duration will differ.)</p>

<h3>"Stuck in vim": the 3-second escape plan</h3>
<p>Every developer hits this moment sooner or later: you type <code>git commit</code> (forgetting <code>-m</code>), your terminal suddenly fills with <code>~</code> symbols down the left side, typing letters makes the cursor jump around or beep, and pressing <code>Ctrl+C</code> only flashes a line at the bottom saying <code>Type :qa! and press &lt;Enter&gt; to abandon all changes and exit Vim</code>.</p>
<p>Do not panic and do not close the terminal window (closing the window leaves a stale <code>.swp</code> file behind). Just run this three-step reflex:</p>
<ol>
  <li>Press <code>Esc</code> twice. Look at the bottom-left corner: if <code>-- INSERT --</code> disappears, you are safely back in Normal mode.</li>
  <li>Type <code>:q!</code> (if you want to exit without saving and abort the commit) or <code>:wq</code> (if you already typed a good commit message and want to save it).<br>One exception: with <code>git commit --amend</code> or <code>git merge</code>, Git has already filled in a message, so <code>:q!</code> keeps that message and the commit still happens. To really cancel there, type <code>:cq</code> (quit with an error code): Git sees the error and stops.</li>
  <li>Press <code>Enter</code>.</li>
</ol>
<p>On macOS, <code>/usr/bin/vi</code> is also a symlink to <code>vim</code> (verified on our machine: <code>/usr/bin/vi -&gt; vim</code>, Vim 9.1), so the exact same three-step escape works whether Git launches <code>vi</code> or <code>vim</code>.</p>

<h3>Choosing your default editor for Git and the shell</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Lesson 8.3 — Environment variables in practice</a>: a <code>KEY=value cmd</code> prefix sets a variable for one command only, while <code>export KEY=value</code> in your shell startup file (<code>~/.zshrc</code> or <code>~/.bashrc</code>) passes it to every child process in the session.</p></div>

<p>If you prefer <code>nano</code> (or VS Code on your laptop) over <code>vi</code> whenever Git opens a commit message, you do not have to fight Git every time. Git resolves which editor to launch using a strict priority stack — highest layer wins:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · GIT_EDITOR</span><span class="lz-v">Environment variable specifically for Git. Overrides everything below for the current command or session.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · core.editor</span><span class="lz-v">Git configuration setting (repo-level <code>.git/config</code> or user-level <code>~/.gitconfig</code>). The cleanest permanent choice for Git.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · VISUAL</span><span class="lz-v">General shell variable for full-screen visual editors (ignored by Git only when <code>TERM=dumb</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4 · EDITOR</span><span class="lz-v">Classic Unix fallback variable respected by Git, <code>crontab -e</code>, <code>sudoedit</code>, and <code>psql &#92;e</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5 · default (vi)</span><span class="lz-v">Compiled-in fallback when none of the above are set — the reason beginners unexpectedly land in <code>vi</code>.</span></div>
</div>

<p>You can ask Git which editor it will actually open — <em>without</em> opening any editor — using <code>git var GIT_EDITOR</code>. Here is the full priority stack proven live on the Mac this lesson was written on (with <code>TERM=xterm-256color</code> and isolated config):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Nothing set</span>
env -u GIT_EDITOR -u VISUAL -u EDITOR git var GIT_EDITOR
<span class="tok-comment"># 2. EDITOR=nano</span>
env -u GIT_EDITOR -u VISUAL EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># 3. VISUAL=vim beats EDITOR=nano</span>
env -u GIT_EDITOR VISUAL=vim EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># 4. git config core.editor nano beats VISUAL and EDITOR</span>
git config core.editor nano
env -u GIT_EDITOR VISUAL=vim EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># 5. GIT_EDITOR=vim overrides everything for one command</span>
GIT_EDITOR=vim VISUAL=vim EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># Check where core.editor came from</span>
git config --show-origin --get core.editor</code></pre>
<div class="out">vi
nano
vim
nano
vim
file:.git/config	nano</div>
<p>Read that output line by line: first <code>vi</code>, then <code>nano</code>, then <code>vim</code> (because <code>VISUAL</code> beats <code>EDITOR</code>), then back to <code>nano</code> (because <code>core.editor</code> beats both), and finally <code>vim</code> (because <code>GIT_EDITOR</code> sits at the very top). And <code>git config --show-origin --get core.editor</code> tells you the exact file that set it (<code>file:.git/config</code> here).</p>
<p>To configure your own machine permanently:</p>
<pre><code class="language-bash"><span class="tok-comment"># Option A: use nano for all Git repos on this machine (great on servers too)</span>
git config --global core.editor "nano"

<span class="tok-comment"># Option B: on a laptop with VS Code CLI installed, --wait tells Git to wait until you close the tab</span>
git config --global core.editor "code --wait"

<span class="tok-comment"># Also set EDITOR and VISUAL in ~/.zshrc (macOS) or ~/.bashrc (Linux) for crontab, sudoedit, etc.</span>
export EDITOR=nano
export VISUAL=nano</code></pre>
<p>The demo above stored <code>nano</code> for this one project only. Remove it with <code>git config --unset core.editor</code> if you want your global choice to win here too. <em>(The snippets in options A and B were not run for this lesson; they change your own settings. For writing clear commit messages once the editor opens, see <a href="/courses/git/learn?lessonSlug=git-1-4-loi-nhan-commit">Git Lesson 1.4 — Commit messages that still make sense a year later</a>.)</em></p>

<h3>Editing configuration files safely: backup, edit, validate, diff</h3>
<p>Editing a live configuration file directly on a server without a safety net is how a single missing comma or stray semicolon takes a whole site offline. Build one muscle memory before you ever touch a production config — whether it is <code>config.json</code>, an nginx site file, or a <code>systemd</code> unit:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Step 1</span>
    <span class="lz-t">Backup first</span>
    <span class="lz-d"><code>cp config.json config.json.bak</code> so you can roll back if anything goes wrong. Careful: some folders are read in full (nginx <code>sites-enabled/</code>, for example), so keep the backup <em>outside</em> them or the server loads both files.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 2</span>
    <span class="lz-t">Make a small edit</span>
    <span class="lz-d">Open in <code>nano</code> or <code>vim</code>, change only the target lines, and save.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 3</span>
    <span class="lz-t">Validate syntax</span>
    <span class="lz-d">Run a syntax checker (<code>node -e "JSON.parse(…)"</code>, <code>node --check</code>, <code>nginx -t</code>) before restarting anything.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Step 4</span>
    <span class="lz-t">Read <code>diff -u</code></span>
    <span class="lz-d">Compare <code>.bak</code> against the new file. Confirm <em>only</em> intended lines changed — then reload the service.</span>
  </div>
</div>

<p>Let us run this exact workflow on <code>config.json</code> in our sample project — including the classic human mistake of leaving a trailing comma on the last JSON field:</p>
<pre><code class="language-bash"><span class="tok-comment"># Step 1: backup and verify both files exist</span>
cp config.json config.json.bak
ls -1 config.json*

<span class="tok-comment"># Step 2: simulate an accidental trailing comma on line 5, then validate</span>
vim -u NONE -es config.json &lt;&lt;'VIMCMD'
:5s/20/20,/
:wq
VIMCMD
if node -e "JSON.parse(require('fs').readFileSync('config.json', 'utf8'))" 2&gt;&amp;1; then
  echo "JSON hop le"
else
  echo "PHAT HIEN LOI CU PHAP -&gt; KHONG RESTART, LUI LAI BAN SAO LUU"
fi

<span class="tok-comment"># Step 3: roll back from .bak, make the clean edit, validate again</span>
cp config.json.bak config.json
vim -u NONE -es config.json &lt;&lt;'VIMCMD'
:%s/21510/21512/
:%s/3000/5000/
:wq
VIMCMD
node -e "JSON.parse(require('fs').readFileSync('config.json', 'utf8')); console.log('JSON hop le: OK')"

<span class="tok-comment"># Step 4: inspect unified diff (-u) before reloading the service</span>
diff -u config.json.bak config.json | tail -n +3</code></pre>
<div class="out">config.json
config.json.bak
&lt;anonymous_script&gt;:6
}
^

SyntaxError: Expected double-quoted property name in JSON at position 83 (line 6 column 1)
…
PHAT HIEN LOI CU PHAP -&gt; KHONG RESTART, LUI LAI BAN SAO LUU
JSON hop le: OK
@@ -1,6 +1,6 @@
 {
   "appName": "gio-hang",
-  "port": 21510,
-  "timeoutMs": 3000,
+  "port": 21512,
+  "timeoutMs": 5000,
   "maxItems": 20
 }</div>
<p>Look at how cleanly Step 3 saved us: <code>JSON.parse</code> immediately caught the syntax error at line 6 column 1 before we ever restarted the server. Rolling back was a single <code>cp config.json.bak config.json</code>, and <code>diff -u</code> at the end showed clearly that only <code>port</code> and <code>timeoutMs</code> changed (lines marked <code>-</code> are old, lines marked <code>+</code> are new).</p>
<p>Apply the same validation habit to other file types on real servers (for example on a VPS running nginx and Docker Compose like cuongthai.com; the first two were not run for this lesson, because they need nginx and Docker):</p>
<pre><code class="language-bash"><span class="tok-comment"># Validate an nginx config before reloading (see Nginx Lesson 0.3)</span>
sudo nginx -t

<span class="tok-comment"># Validate a Docker Compose YAML file</span>
docker compose config --quiet

<span class="tok-comment"># Validate JavaScript syntax without executing the file</span>
node --check src/cart.js</code></pre>
<p>To learn how nginx parses its configuration blocks before you edit them on a VPS, see <a href="/courses/nginx/learn?lessonSlug=nginx-0-3-cau-hinh-dau-tien">Nginx Lesson 0.3 — The smallest working config file</a>.</p>

<h3>What is a .swp file (and why you should not delete it blindly)</h3>
<p>Whenever <code>vim</code> opens a file named <code>app.conf</code>, it quietly creates a hidden <strong>swap file</strong> right beside it named <code>.app.conf.swp</code>. Think of it like an emergency autosave scratchpad: as you type, vim records your unsaved edits into <code>.app.conf.swp</code>, and deletes that swap file automatically the moment you quit cleanly with <code>:wq</code> or <code>:q!</code>.</p>
<p>So if you later see a scary warning when opening a file — <code>E325: ATTENTION — Found a swap file by the name ".app.conf.swp"</code> — it means one of two things happened:</p>
<ol>
  <li><strong>Another vim session still has the file open</strong> (for example in another terminal tab, or suspended in the background after you pressed <code>Ctrl+Z</code>). If you choose <code>(E)dit anyway</code>, two editors will fight over the same file and whichever saves last silently wipes out the other's work!</li>
  <li><strong>A previous vim session crashed</strong> (your SSH connection dropped mid-edit, or your laptop battery died before you hit <code>:w</code>). In that case, <code>.app.conf.swp</code> holds the unsaved work you thought you lost.</li>
</ol>
<p>You can stage the crash yourself with two terminal windows. In the first one, run <code>vim app.conf</code>, press <code>G</code> then <code>o</code>, type <code>timeout_ms=5000</code>, press <code>Esc</code>, then type <code>:preserve</code> + <code>Enter</code> (write the swap file now instead of waiting a few seconds), and do not save. In the second window, run <code>pkill -9 -f "vim app.conf"</code>. We use <code>-9</code> here only because we want to imitate a crash. The result, run for real: a vim session added <code>timeout_ms=5000</code> to <code>app.conf</code>, got killed abruptly with <code>SIGKILL</code> (simulating a dropped SSH tunnel), left <code>.app.conf.swp</code> behind, and then we recovered the unsaved line with <code>vim -r</code>, checked the diff, and cleaned up the swap file:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Hidden swap file sits next to app.conf after an abrupt disconnect</span>
ls -1a | grep -E 'app&#92;.conf'

<span class="tok-comment"># 2. The original file on disk still does NOT have the unsaved line</span>
cat app.conf

<span class="tok-comment"># 3. Recover unsaved edits into a separate file and diff before replacing</span>
vim -u NONE -es --cmd "set directory=." -r app.conf &lt;&lt;'VIMCMD'
:write! app.conf.recovered
:q!
VIMCMD
diff -u app.conf app.conf.recovered | tail -n +3

<span class="tok-comment"># 4. Replace original with recovered version, then delete .swp</span>
mv app.conf.recovered app.conf
rm .app.conf.swp
ls -1a | grep -E 'app&#92;.conf'</code></pre>
<div class="out">.app.conf.swp
app.conf
port=21510
max_items=20
currency=VND
@@ -1,3 +1,4 @@
 port=21510
 max_items=20
 currency=VND
+timeout_ms=5000
app.conf</div>
<p>That <code>+timeout_ms=5000</code> line was rescued straight out of <code>.app.conf.swp</code> even though the original file on disk never received <code>:w</code>! Only <em>after</em> inspecting the diff and keeping the good version do you remove <code>.app.conf.swp</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — security and cleanup hazards around editors (<code>sudo vim</code> and leftover <code>.swp</code> files).</strong> Two real-world security mistakes happen around terminal editors. First, never grant or casually run <code>sudo vim</code> on shared servers: inside vim, typing <code>:!sh</code> spawns an interactive shell with whatever user owns the vim process — if vim runs as root, anyone who can run <code>sudo vim</code> gets an instant root shell (a classic privilege-escalation path). Use <code>sudoedit /path/to/file</code> (or <code>sudo -e</code>) instead: sudo copies the file to a temporary copy owned by <em>your</em> regular user, opens your <code>EDITOR</code> without root privileges, and only copies it back when you exit cleanly (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Lesson 14.4 — Deep security</a>). Second, leftover <code>.swp</code> files in a web root or Git repo can leak secrets you were editing or pollute commits — add <code>*.swp</code> and <code>*.swo</code> to your <code>.gitignore</code>, and remove stale swap files once you finish recovering.</p></div>

<h3>When to use sed instead of opening an editor</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">Lesson 3.5 — sed: editing a stream you never open</a>: the <code>s/old/new/g</code> substitute command, previewing changes with <code>-n …p</code> before editing in place with <code>-i.bak</code>, and the differences between GNU sed on Linux and BSD sed on macOS.</p></div>

<p>Knowing both an interactive editor and <code>sed</code> raises a natural question: which one should you reach for?</p>
<ul>
  <li><strong>Open <code>nano</code> or <code>vim</code></strong> when you are editing <strong>one or two files</strong>, need to read surrounding context before deciding what to change, are writing a commit message, or are making a careful one-off config change on a server.</li>
  <li><strong>Use <code>sed</code></strong> (Lesson 3.5) when you need to apply the <strong>same mechanical replacement across 20 files</strong>, automate an edit inside a deploy or CI script where nobody sits at a keyboard, or filter a multi-gigabyte text stream that would choke an interactive editor.</li>
  <li><strong>Use <code>jq</code> for JSON</strong> (not <code>sed</code>) when automating JSON edits — regex-based tools break easily on formatting changes, whereas <code>jq</code> parses JSON structure properly (you will learn <code>jq</code> from scratch in <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Lesson 19.6 — JSON and APIs: curl together with jq</a>).</li>
</ul>

<h3>Quick cheat sheet: "I want to … so I type …"</h3>
<table>
  <thead>
    <tr>
      <th>What you want to do</th>
      <th>In <code>nano</code></th>
      <th>In <code>vim</code> (from Normal mode)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Start typing text</td>
      <td>Just type immediately</td>
      <td>Press <code>i</code> (return with <code>Esc</code>)</td>
    </tr>
    <tr>
      <td>Save without quitting</td>
      <td><code>^O</code> then <code>Enter</code></td>
      <td><code>:w</code> then <code>Enter</code></td>
    </tr>
    <tr>
      <td>Save and quit</td>
      <td><code>^O</code>, <code>Enter</code>, then <code>^X</code></td>
      <td><code>:wq</code> then <code>Enter</code></td>
    </tr>
    <tr>
      <td>Quit and discard all changes</td>
      <td><code>^X</code> then <code>N</code></td>
      <td><code>Esc</code>, <code>:q!</code>, <code>Enter</code></td>
    </tr>
    <tr>
      <td>Show line numbers</td>
      <td>Open with <code>nano -l file</code> (Linux GNU nano only; on macOS Pico use <code>^C</code>)</td>
      <td><code>:set number</code> then <code>Enter</code></td>
    </tr>
    <tr>
      <td>Jump to line 12</td>
      <td><code>^_</code>, type <code>12</code>, <code>Enter</code> (GNU nano only); on macOS Pico press <code>^W</code> then <code>^T</code> (<code>LineNumber</code>), or open with <code>nano +12 file</code></td>
      <td><code>:12</code> then <code>Enter</code></td>
    </tr>
    <tr>
      <td>Search for a word</td>
      <td><code>^W</code>, type word, <code>Enter</code></td>
      <td><code>/word</code>, <code>Enter</code> (<code>n</code> next, <code>N</code> prev)</td>
    </tr>
    <tr>
      <td>Delete the current line</td>
      <td><code>^K</code> (paste back with <code>^U</code>)</td>
      <td><code>dd</code> (paste below with <code>p</code>)</td>
    </tr>
    <tr>
      <td>Undo last edit</td>
      <td><code>M-U</code> (GNU nano; not in macOS Pico)</td>
      <td><code>u</code></td>
    </tr>
    <tr>
      <td>Replace everywhere with confirmation</td>
      <td><code>^&#92;</code> (GNU nano)</td>
      <td><code>:%s/old/new/gc</code> then <code>Enter</code></td>
    </tr>
  </tbody>
</table>

<h3>Try it step by step on your own machine</h3>
<p>If you typed along with the demos above, the files have already been changed. Put them back to the starting state first: <code>cd ~/thu-linux/gio-hang-2 &amp;&amp; git restore .</code> (Git throws away every edit in this folder since the last commit, which is exactly what we want here; Lesson 19.3 explains when it is dangerous.) Then do these five steps in order:</p>
<ol>
  <li><strong>Check what <code>nano</code> really is on your machine:</strong> run <code>ls -l "$(which nano)"</code>. On macOS you will see <code>pico</code>; on Linux you will see GNU <code>nano</code>.</li>
  <li><strong>Safe config edit with <code>nano</code>:</strong> run <code>cp config.json config.json.bak</code>, open <code>nano config.json</code>, change <code>21510</code> to <code>21512</code>, press <code>^O</code> then <code>Enter</code>, then <code>^X</code>. Validate with <code>node -e "JSON.parse(require('fs').readFileSync('config.json','utf8'))"</code> and verify with <code>diff -u config.json.bak config.json</code>.</li>
  <li><strong>Hands-on edit with <code>vim</code>:</strong> run <code>vim src/cart.js</code>. Type <code>:set number</code> + <code>Enter</code>. Type <code>:4</code> + <code>Enter</code>, then press <code>dd</code> to delete the scratch comment line. Type <code>:%s/OLD_CURRENCY/VND/gc</code> + <code>Enter</code> and press <code>y</code> to confirm. Jump to the <code>shippingFee</code> line (now line 12: <code>:12</code> + <code>Enter</code>), search <code>/15000</code> + <code>Enter</code> (your cursor lands on the <code>1</code> of <code>15000</code>), press <code>cw</code> (change word — deletes <code>15000</code> and enters Insert mode), type <code>20000</code>, press <code>Esc</code>, then type <code>:wq</code> + <code>Enter</code>. (Alternatively, replace it directly with <code>:%s/15000/20000/gc</code> + <code>Enter</code> and press <code>y</code>.)</li>
  <li><strong>Confirm tests pass:</strong> run <code>node --test test/cart.test.js</code> — you should see <code>pass 1</code> and <code>fail 0</code>. (In <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Lesson 19.3</a> you will build the full small-edit → test → diff working loop.)</li>
  <li><strong>Check your Git editor:</strong> run <code>git var GIT_EDITOR</code> to see what Git currently opens, then decide whether to set <code>git config --global core.editor "nano"</code> (or <code>"vim"</code> / <code>"code --wait"</code>).</li>
</ol>

<h3>How teams do this at work</h3>
<p>On your first week of OJT or a backend job, you will often SSH into a staging machine or pair-debug on a teammate's terminal where your personal IDE is not available. Senior engineers do not waste time installing plugins on a remote host — they check <code>EDITOR</code>, open <code>nano</code> or <code>vim</code> with line numbers, make a tiny surgical change, validate syntax, and run <code>diff -u</code> before restarting any service. When asking a teammate for help with a config change, paste the exact <code>diff -u</code> output (with secrets redacted) instead of saying "I edited the config file" — reviewers can spot a typo in five seconds. Finally, every team keeps <code>*.swp</code> and <code>*.swo</code> in their global or repo <code>.gitignore</code> so vim crash files never pollute pull requests.</p>

<h3>AI agents follow this exact loop</h3>
<p>When an AI coding agent (such as CuongMini CLI or Claude Code) fixes a bug in your project, it does not open interactive <code>nano</code> or <code>vim</code> screens — but it runs the exact same mental workflow. First it reads the file with line numbers (the equivalent of <code>:set number</code>) and jumps to the failing line from a stack trace (like <code>:12</code>). Next it applies a narrow, targeted replacement instead of rewriting the whole file, validates syntax or runs the unit test (<code>node --test</code>), and checks the diff to confirm nothing unintended moved. Knowing how to read line numbers, validate configs, and inspect <code>diff -u</code> lets you audit every single edit an AI agent proposes before you accept it.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Junior — "You run <code>git commit</code> without <code>-m</code> and end up stuck in vim. How do you get out without saving, and how do you stop Git from opening vim next time?"</strong><br>
  <em>Model answer:</em> Press <code>Esc</code> twice to return to Normal mode, then type <code>:q!</code> and press <code>Enter</code> to exit without saving (aborting the commit). To change Git's editor permanently, run <code>git config --global core.editor "nano"</code> (or <code>"code --wait"</code> locally) and check it with <code>git var GIT_EDITOR</code>.<br>
  <em>Follow-up:</em> "What if you set <code>EDITOR=nano</code> in <code>~/.bashrc</code>, yet Git still opens <code>vim</code>?" (Check <code>GIT_EDITOR</code>, <code>core.editor</code> via <code>git config --show-origin --get core.editor</code>, and <code>VISUAL</code> — all three outrank <code>EDITOR</code>.)</li>
  <li><strong>Mid-level — "You SSH into a production server to edit an nginx config or JSON config file. Walk me through your exact steps so you do not cause downtime."</strong><br>
  <em>Model answer:</em> Never edit blindly and restart. First make a backup copy (<code>cp file file.bak</code>), use <code>sudoedit</code> (not <code>sudo vim</code>) for root-owned configs, make the minimal edit, run the tool's syntax validator (<code>nginx -t</code>, <code>JSON.parse</code>, <code>docker compose config</code>), inspect <code>diff -u file.bak file</code> to confirm only intended lines changed, and only then reload (preferring reload over hard restart where supported).<br>
  <em>Follow-up:</em> "Why is <code>sudoedit</code> safer than <code>sudo vim</code>?" (<code>sudo vim</code> runs the editor as root, allowing shell escapes like <code>:!sh</code>; <code>sudoedit</code> edits a user-owned copy without root privileges.)</li>
  <li><strong>Scenario — "While editing a config file over SSH, your Wi-Fi drops. When you reconnect and open the file in vim, you see <code>E325: ATTENTION — Found a swap file</code>. What do you do?"</strong><br>
  <em>Model answer:</em> Do not immediately press <code>D</code> (delete) or <code>E</code> (edit anyway). First confirm no live vim process still holds the file (<code>ps</code> / <code>jobs</code>). If the previous session died, recover the unsaved changes with <code>vim -r file</code>, save them to a separate path, run <code>diff -u</code> against the on-disk file to verify what was rescued, replace the original if good, and only then remove the <code>.swp</code> file.<br>
  <em>Follow-up:</em> "What if the file on disk was actually newer than the swap file?" (<code>diff -u</code> reveals that immediately, so you keep the on-disk file and safely delete the stale <code>.swp</code>.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Create or open <code>~/thu-linux/gio-hang-2</code> from the setup block above, make a backup <code>cp config.json config.json.bak</code>, and intentionally add a trailing comma to the last field inside <code>nano</code>.</li>
    <li>Run <code>node -e "JSON.parse(require('fs').readFileSync('config.json','utf8'))"</code> and read the exact line/column error. Restore from <code>config.json.bak</code>, then edit <code>port</code> to <code>21515</code> and <code>maxItems</code> to <code>50</code>, validate again, and inspect <code>diff -u config.json.bak config.json</code>.</li>
    <li>Open <code>src/cart.js</code> in <code>vim</code>, enable <code>:set number</code>, jump to the <code>shippingFee</code> line (<code>:12</code> if you already deleted line 4 above, or search <code>/shippingFee</code>), and move to the number using the arrow keys (or <code>h</code>/<code>l</code>). Temporarily change it to <code>25000</code> (place the cursor on the first digit, press <code>cw</code>, type <code>25000</code>, press <code>Esc</code>), practice undoing with <code>u</code> and redoing with <code>Ctrl+r</code>, then set it back to <code>20000</code> and save with <code>:wq</code> (or quit without saving using <code>:q!</code> if <code>shippingFee</code> was already <code>20000</code>; if <code>OLD_CURRENCY</code> is still present, change it to <code>VND</code> too). Finally run <code>node --test test/cart.test.js</code> to confirm the test passes.</li>
    <li>Verify Git's editor resolution with <code>git var GIT_EDITOR</code>, test overriding it for a single command with <code>GIT_EDITOR=nano git var GIT_EDITOR</code>, and check where your current <code>core.editor</code> comes from using <code>git config --show-origin --get core.editor</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node -e "JSON.parse(require('fs').readFileSync('config.json','utf8'))"</code> exits with code <code>0</code>, <code>diff -u config.json.bak config.json</code> shows only the two lines you intended to change, <code>node --test test/cart.test.js</code> reports <code>pass 1</code> / <code>fail 0</code>, and you can enter vim, edit a line, and exit with both <code>:wq</code> and <code>:q!</code> without looking at notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Normal mode</span><span class="v">Vim's default command hub where keys move or delete text rather than inserting characters; return here with <code>Esc</code>.</span></div>
  <div class="kv"><span class="k">Insert mode</span><span class="v">Vim's typing mode entered with <code>i</code> (or <code>o</code>/<code>a</code>), where keystrokes write characters into the file.</span></div>
  <div class="kv"><span class="k">Command-line mode</span><span class="v">Vim's bottom-bar prompt triggered by <code>:</code> or <code>/</code> for saving, quitting, searching, and global replacements.</span></div>
  <div class="kv"><span class="k">Swap file (.swp)</span><span class="v">Hidden crash-recovery file vim maintains next to an open file so unsaved edits survive sudden disconnects.</span></div>
  <div class="kv"><span class="k">Pico</span><span class="v">The older terminal editor that macOS links to <code>/usr/bin/nano</code> by default, lacking GNU nano flags such as <code>-l</code>.</span></div>
  <div class="kv"><span class="k">core.editor / EDITOR</span><span class="v">Git config and shell environment settings that control which editor launches automatically for commits and CLI tools.</span></div>
  <div class="kv"><span class="k">Unified diff (diff -u)</span><span class="v">Line-by-line comparison showing removed lines (<code>-</code>), added lines (<code>+</code>), and surrounding context before deploying a change.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always know a tiny, reliable subset of <strong>both</strong> <code>nano</code> and <code>vim</code> — servers and containers do not guarantee that your favorite one is installed.</li>
  <li>In <code>nano</code>, read the bottom two lines (<code>^</code> = Ctrl): <code>^O</code> save, <code>^X</code> exit, <code>^W</code> search, <code>^K</code> cut line, <code>^U</code> paste, <code>^_</code> go to line (GNU nano only) — and remember macOS <code>/usr/bin/nano</code> is <code>pico</code> (no <code>-l</code> flag; jump to a line with <code>^W</code> then <code>^T</code> or <code>nano +12</code>).</li>
  <li>In <code>vim</code>, master the three modes (Normal, Insert, Command-line) and twelve commands; whenever you feel stuck, press <code>Esc</code> twice, type <code>:q!</code>, and hit <code>Enter</code>.</li>
  <li>Git picks its editor in strict order: <code>GIT_EDITOR</code> → <code>core.editor</code> → <code>VISUAL</code> → <code>EDITOR</code> → <code>vi</code>; verify without opening anything using <code>git var GIT_EDITOR</code>.</li>
  <li>Edit server configs with the four-step safety loop: backup (<code>.bak</code>) → small edit → validate syntax → inspect <code>diff -u</code> (and prefer <code>sudoedit</code> over <code>sudo vim</code>).</li>
  <li>Treat <code>.swp</code> files as crash-recovery insurance: check for another live vim session first, recover with <code>vim -r</code> and diff before deleting <code>.swp</code>, and reach for <code>sed</code> (Lesson 3.5) only for multi-file or scripted edits.</li>
</ul>

<a class="link-card" href="https://git-scm.com/docs/git-var" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git Documentation — git-var (GIT_EDITOR)</span><span class="lc-sub">Official reference for how Git picks your text editor (GIT_EDITOR, core.editor, VISUAL, EDITOR, and default vi).</span></span>
</a>
<a class="link-card" href="https://www.vim.org/docs.php" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Vim Official Documentation</span><span class="lc-sub">Official user manual, vimtutor guide, and reference for modes, Ex commands, and swap file recovery.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-diff" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Git Documentation — git-diff</span><span class="lc-sub">How to read unified diff hunks and verify every changed line before committing or reloading a service.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.2 · Làm việc trong dự án thật</span>
<h2>Sửa tệp không cần chuột: nano, và vim vừa đủ dùng</h2>
<p class="lead">Sớm muộn gì bạn cũng phải sửa một tệp trên cái máy KHÔNG có VS Code, không có trình duyệt và không có chuột — đó là VPS từ xa qua SSH, container Docker tối giản, hay màn hình nhập lời nhắn <code>git commit</code> tự bung ra ngay trong terminal. Bạn không cần thành cao thủ vim. Bạn chỉ cần dùng <strong>nano</strong> đủ bình tĩnh cho việc hằng ngày, và nắm <strong>vim vừa đủ dùng</strong> để không bao giờ đứng hình khi máy chủ hoặc Git thả bạn vào đó.</p>

<h3>Vì sao không thể chỉ trông vào trình soạn thảo có giao diện</h3>
<p>Trên máy cá nhân, nhấp chuột mở tệp trong VS Code rất nhẹ nhàng. Nhưng khi vào một máy chủ từ xa, màn hình không hề có giao diện đồ hoạ (GUI — Graphical User Interface): mọi thứ chỉ diễn ra trong một khung chữ đen trắng qua SSH. Thậm chí ngay trên laptop của bạn, chỉ cần gõ <code>git commit</code> mà quên cờ <code>-m</code> (hoặc chạy <code>git merge</code>, <code>git rebase -i</code>), Git sẽ tự mở một trình soạn thảo dòng lệnh — thường là <code>vi</code> hoặc <code>vim</code> — ngay trong shell.</p>
<p>Còn một thực tế rất hay làm người mới bất ngờ: <strong>đừng mặc định máy Linux nào cũng có sẵn <code>vim</code>, và cũng đừng mặc định máy nào cũng có <code>nano</code>.</strong> Nhiều container tối giản chỉ có <code>vi</code> bản rút gọn, ngược lại nhiều máy Linux cài mới (chẳng hạn bản Fedora mặc định) lại có sẵn GNU <code>nano</code> nhưng chưa cài <code>vim</code>. Biết một bộ phím nhỏ, chắc chắn của <em>cả hai</em> giúp bạn đứng vững trên mọi máy mình chạm tới. (Nếu bạn dùng Windows, hãy gõ các lệnh trong Git Bash hoặc WSL2 — xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-3-windows-wsl2">Bài 15.3 — Windows: WSL2, Git Bash, và lỗi CRLF</a>.)</p>

<div class="note-ct">Trên cuongthai.com, toàn bộ hệ thống chạy sau Cloudflare và nginx trong Docker Compose trên một VPS 6 GB RAM. Lúc cần SSH vào VPS để kiểm tra lại cấu hình nginx hoặc chỉnh nhanh một thông số môi trường, không hề có chuột hay VS Code — một thay đổi hai dòng phải gõ sạch sẽ hoàn toàn bằng bàn phím trong terminal.</div>

<h3>Dựng một dự án nhỏ cho bài này</h3>
<p>Từ bài này trở đi, mỗi bài có một thư mục riêng, để không đè lên thứ bạn đã làm ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-1-du-an-la">Bài 19.1</a>. Số ở cuối tên là số bài: bài này dùng <code>~/thu-linux/gio-hang-2</code>. Chạy đoạn sau một lần. (Dùng zsh thì gõ <code>setopt interactivecomments</code> trước, như 19.1 đã nói.)</p>
<pre><code class="language-bash">mkdir -p ~/thu-linux/gio-hang-2/src ~/thu-linux/gio-hang-2/test
cd ~/thu-linux/gio-hang-2

cat &gt; package.json &lt;&lt;'EOF'
{
  "name": "gio-hang",
  "version": "1.0.0",
  "type": "module"
}
EOF

cat &gt; config.json &lt;&lt;'EOF'
{
  "appName": "gio-hang",
  "port": 21510,
  "timeoutMs": 3000,
  "maxItems": 20
}
EOF

cat &gt; src/cart.js &lt;&lt;'EOF'
// Gio hang mau cho Chuong 19
const DEFAULT_CURRENCY = 'OLD_CURRENCY';

// NHAP: dong thua can xoa bang dd
export function createCart(items) {
  return {
    currency: DEFAULT_CURRENCY,
    items: items || [],
  };
}

export function calcTotal(cart) {
  const shippingFee = 15000;
  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
  return {
    currency: cart.currency,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
}
EOF

cat &gt; test/cart.test.js &lt;&lt;'EOF'
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCart, calcTotal } from '../src/cart.js';

test('calcTotal uses VND and 20000 shipping fee', () =&gt; {
  const cart = createCart([{ name: 'Ao thun', price: 120000, qty: 2 }]);
  const res = calcTotal(cart);
  assert.equal(res.currency, 'VND');
  assert.equal(res.shippingFee, 20000);
  assert.equal(res.total, 260000);
});
EOF

cat &gt; app.conf &lt;&lt;'EOF'
port=21510
max_items=20
currency=VND
EOF

git init -q -b main
git config user.name "Cuong Dev"
git config user.email "cuong@example.local"
git add . &amp;&amp; git commit -q -m "init: gio-hang-2"</code></pre>

<h3>nano: mở lên là gõ được ngay</h3>
<p>Hãy tưởng tượng <code>nano</code> giống như mở một tờ giấy trắng đã cầm sẵn bút: bạn gõ chữ gì là chữ đó hiện thẳng vào tệp, không cần chuyển chế độ gì cả. Đáng quý hơn, <code>nano</code> luôn in sẵn <strong>hai dòng trợ giúp (help bar)</strong> ở sát đáy màn hình để bạn không phải học vẹt toàn bộ phím tắt ngay từ đầu.</p>
<p>Bạn chỉ cần giải mã đúng hai ký hiệu ở hai dòng đáy đó:</p>
<ul>
  <li>Dấu <code>^</code> (dấu mũ — caret) đại diện cho phím <strong>Ctrl</strong> (Control). Vì vậy <code>^O</code> nghĩa là giữ <code>Ctrl</code> rồi bấm <code>O</code>; <code>^X</code> là <code>Ctrl + X</code>.</li>
  <li>Ký hiệu <code>M-</code> đại diện cho phím <strong>Meta</strong> — trên Linux là phím <code>Alt</code> (trên macOS thường bấm rồi thả <code>Esc</code>, sau đó bấm chữ cái đi kèm).</li>
</ul>
<p>Đúng 6 tổ hợp phím dưới đây giải quyết hầu hết mọi lần sửa tệp bằng <code>nano</code>:</p>
<table>
  <thead>
    <tr>
      <th>Phím tắt</th>
      <th>Nhãn ở dòng đáy</th>
      <th>Việc nó làm (và mẹo nhớ)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>^O</code></td>
      <td>Write Out</td>
      <td><strong>Lưu tệp</strong> (Write Out = ghi ra đĩa). nano sẽ hiện tên tệp ở đáy để xác nhận — bạn chỉ việc bấm <code>Enter</code>.</td>
    </tr>
    <tr>
      <td><code>^X</code></td>
      <td>Exit</td>
      <td><strong>Thoát</strong>. Nếu bạn có sửa mà chưa lưu, nano hỏi <code>Save modified buffer?</code> (Lưu phần đã sửa không?) — bấm <code>Y</code> (Yes) rồi <code>Enter</code> để lưu, hoặc <code>N</code> (No) để bỏ.</td>
    </tr>
    <tr>
      <td><code>^W</code></td>
      <td>Where Is</td>
      <td><strong>Tìm chữ</strong> trong tệp (Where Is = nó ở đâu?). Gõ từ cần tìm rồi bấm <code>Enter</code>. Muốn tìm tiếp chỗ sau, bấm <code>^W</code> rồi <code>Enter</code> lần nữa.</td>
    </tr>
    <tr>
      <td><code>^K</code></td>
      <td>Cut</td>
      <td><strong>Cắt cả dòng</strong> con trỏ đang đứng (chữ K trong Kill line — cắt dòng). Bấm liên tiếp 3 lần sẽ cắt gộp cả 3 dòng.</td>
    </tr>
    <tr>
      <td><code>^U</code></td>
      <td>Uncut</td>
      <td><strong>Dán</strong> đoạn vừa cắt vào chỗ con trỏ (Uncut = hoàn cắt). Mẹo chép 1 dòng mà không làm mất bản gốc: bấm <code>^K</code> rồi bấm ngay <code>^U</code> để trả lại chỗ cũ, di chuyển tới nơi mới và bấm <code>^U</code> lần nữa.</td>
    </tr>
    <tr>
      <td><code>^_</code></td>
      <td>Go To Line</td>
      <td><strong>Nhảy tới số dòng</strong> (chỉ GNU nano; trên đa số bàn phím là <code>Ctrl + Shift + -</code>). Gõ <code>12</code> rồi <code>Enter</code> để nhảy thẳng tới dòng 12 (hoặc <code>12,5</code> để tới dòng 12 cột 5). Trên Pico của macOS, bấm <code>^W</code> rồi <code>^T</code> (<code>LineNumber</code>).</td>
    </tr>
  </tbody>
</table>

<p>Trên máy Linux dùng GNU nano (ví dụ GNU nano 8.7.1 trên Fedora hoặc Ubuntu), bạn bật luôn cột số dòng bên lề trái bằng cờ <code>-l</code> (viết tắt của <code>--linenumbers</code> — hiện số dòng):</p>
<pre><code class="language-bash"><span class="tok-comment"># Trên Linux (GNU nano): mở tệp kèm số dòng ở lề trái</span>
nano -l src/cart.js</code></pre>
<p><em>(Lệnh trên là trình tương tác mở GNU nano trên Linux nên không chạy thu output ở đây; hãy xem chuyện gì xảy ra khi chạy đúng lệnh đó trên macOS ngay bên dưới.)</em></p>

<h4>Bất ngờ trên macOS: /usr/bin/nano thật ra là pico</h4>
<p>Nếu bạn gõ <code>nano -l</code> trên máy Mac mặc định, máy báo lỗi ngay lập tức. Vì sao? Vì macOS không cài sẵn GNU nano: tệp <code>/usr/bin/nano</code> thực chất chỉ là một liên kết mềm (symlink) trỏ tới <strong>UW Pico</strong> (Pico 5.09) — trình soạn thảo đời cũ mà nano từng mô phỏng theo — và Pico KHÔNG có cờ <code>-l</code>. Đây là kết quả chạy thật trên macOS (arm64):</p>
<pre><code class="language-bash">ls -l /usr/bin/nano | awk '{print $9, $10, $11}'
nano -version
nano -l /dev/null 2&gt;&amp;1 | head -n 2</code></pre>
<div class="out">/usr/bin/nano -&gt; pico
Pico 5.09
Argument Error: unknown flag "l"
Possible Starting Arguments for Pico editor:</div>
<p>Chỉ bốn dòng kết quả đã giải thích trọn vẹn bí ẩn: <code>/usr/bin/nano -&gt; pico</code>. Năm trong sáu phím cốt lõi (<code>^O</code>, <code>^X</code>, <code>^W</code>, <code>^K</code>, <code>^U</code>) vẫn chạy giống hệt trên Pico của macOS. Riêng phím <code>^_</code> không có trên Pico (bấm vào máy báo <code>[ Unknown Command: ^_ ]</code>): để nhảy tới số dòng ngay trong Pico trên macOS, hãy bấm <code>^W</code> rồi <code>^T</code> (<code>LineNumber</code>), hoặc mở thẳng tệp ở dòng 12 bằng <code>nano +12 src/cart.js</code>; bấm <code>^C</code> (<code>Cur Pos</code> — Current Position, vị trí con trỏ hiện tại) ngay trong lúc sửa để xem mình đang đứng ở dòng bao nhiêu. Nếu muốn dùng GNU nano thật có cờ <code>-l</code> và tô màu cú pháp trên macOS, bạn có thể cài thêm qua Homebrew, hoặc chuyển sang dùng <code>vim</code> — vì macOS cài sẵn Vim 9.1 thật.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm đơ màn hình bằng Ctrl+S hoặc giấu mất trình soạn thảo bằng Ctrl+Z.</strong> Quen tay từ VS Code, ngón tay bạn rất hay tự động bấm <code>Ctrl+S</code> để lưu. Ở một số terminal, <code>Ctrl+S</code> không hề lưu tệp mà gửi tín hiệu XOFF tạm khoá hiển thị đầu ra, làm màn hình trông như bị treo cứng — bấm <code>Ctrl+Q</code> là màn hình chạy lại ngay. Một phản xạ khác là bấm <code>Ctrl+Z</code> với suy nghĩ "hoàn tác (undo)": trong terminal Unix, <code>Ctrl+Z</code> không hoàn tác mà <em>tạm dừng (suspend)</em> trình soạn thảo đẩy xuống chạy nền, tệp vẫn đang bị mở dở (và trong vim còn để lại tệp khoá <code>.swp</code>). Gõ <code>jobs</code> để xem việc đang tạm dừng rồi gõ <code>fg</code> (foreground — kéo lên trước) để quay lại màn hình sửa (xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Bài 5.4 — Job, chạy nền, và sống sót khi terminal đóng lại</a>).</p></div>

<h3>vim: ba chế độ, và bộ lệnh vừa đủ dùng cả đời</h3>
<p>Vì sao người mới mở <code>vim</code> lên lần đầu gần như ai cũng hoảng? Vì <code>vim</code> <strong>KHÔNG</strong> bắt đầu ở chế độ gõ chữ. Hãy liên tưởng <code>vim</code> như hộp số xe ô tô: đạp ga chỉ có tác dụng đúng khi bạn đang gài đúng "số". Trong <code>vim</code>, các số đó gọi là <strong>chế độ (mode)</strong>.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Chế độ 1</span>
    <span class="lz-t">Normal (chế độ điều khiển)</span>
    <span class="lz-d">Mặc định ngay khi vừa mở vim. Mọi phím bấm là lệnh di chuyển hoặc xoá (<code>dd</code>, <code>u</code>), không phải gõ chữ. Bấm <code>Esc</code> để luôn quay về đây.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Chế độ 2</span>
    <span class="lz-t">Insert (chế độ chèn chữ)</span>
    <span class="lz-d">Bấm <code>i</code> từ Normal mode. Góc đáy hiện <code>-- INSERT --</code>. Lúc này mới gõ văn bản bình thường. Gõ xong bấm <code>Esc</code> để rút ra.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Chế độ 3</span>
    <span class="lz-t">Command-line (dòng lệnh <code>:</code> / <code>/</code>)</span>
    <span class="lz-d">Từ Normal mode bấm <code>:</code> hoặc <code>/</code>. Con trỏ nhảy xuống đáy để nhập lệnh lưu (<code>:w</code>), thoát (<code>:q</code>), tìm hoặc thay thế, rồi bấm <code>Enter</code>.</span>
  </div>
</div>

<p>Để di chuyển con trỏ trong Normal mode, bạn dùng các phím mũi tên — hoặc <code>h</code> (trái), <code>j</code> (xuống), <code>k</code> (lên), <code>l</code> (phải) khi gặp bản <code>vi</code> tối giản không nhận phím mũi tên. Hiểu xong ba chế độ, bạn chỉ cần thuộc đúng 12 lệnh dưới đây là xử lý gọn hầu hết tình huống ngoài thực tế với <code>vim</code>:</p>
<ul>
  <li><code>i</code> (<strong>insert</strong> — chèn) — vào chế độ gõ chữ ngay trước con trỏ (mẹo thêm: <code>o</code> mở một dòng trắng mới bên dưới rồi vào thẳng Insert mode).</li>
  <li><code>Esc</code> (<strong>escape</strong> — thoát chế độ) — thoát khỏi Insert mode (hoặc huỷ lệnh đang gõ dở) để quay về Normal mode.</li>
  <li><code>:w</code> (<strong>write</strong> — ghi) — lưu tệp xuống đĩa mà chưa thoát.</li>
  <li><code>:q</code> (<strong>quit</strong> — thoát) — thoát vim (chỉ cho thoát khi tệp chưa có phần sửa chưa lưu).</li>
  <li><code>:wq</code> (<strong>write &amp; quit</strong> — ghi và thoát) — lưu toàn bộ thay đổi rồi thoát.</li>
  <li><code>:q!</code> (<strong>quit forced</strong> — dấu <code>!</code> nghĩa là ép buộc) — thoát ngay lập tức và <strong>BỎ HẾT</strong> mọi thứ vừa sửa chưa lưu.</li>
  <li><code>dd</code> (<strong>delete line</strong> — xoá dòng) — ở Normal mode, xoá nguyên dòng con trỏ đang đứng (đồng thời giữ vào bộ nhớ tạm; bấm <code>p</code> để dán xuống dưới).</li>
  <li><code>u</code> (<strong>undo</strong> — hoàn tác) — quay lại một bước vừa sửa ở Normal mode (muốn làm lại/redo thì bấm <code>Ctrl + r</code>).</li>
  <li><code>/tu_khoa</code> + <code>Enter</code> — tìm xuôi theo từ khoá. Bấm <code>n</code> (next — tiếp) tới kết quả sau, bấm <code>N</code> quay về kết quả trước.</li>
  <li><code>:12</code> + <code>Enter</code> — nhảy thẳng tới dòng 12 (rất đắc lực khi thông báo lỗi Node hay Java chỉ đích danh <code>cart.js:12</code>).</li>
  <li><code>:%s/a/b/gc</code> — tìm và thay thế trên toàn bộ tệp. Giải nghĩa từng ký tự: <code>%</code> = mọi dòng trong tệp, <code>s</code> = <strong>substitute</strong> (thay thế), <code>a</code> = chữ cũ, <code>b</code> = chữ mới, <code>g</code> = <strong>global</strong> (mọi chỗ khớp trên từng dòng, không chỉ chỗ đầu tiên), <code>c</code> = <strong>confirm</strong> (hỏi xác nhận từng chỗ: <code>y</code> đồng ý / <code>n</code> bỏ qua / <code>a</code> đổi hết / <code>q</code> dừng lại — giúp không bao giờ thay nhầm).</li>
  <li><code>:set number</code> — bật cột số dòng bên lề trái (tắt bằng <code>:set nonumber</code>).</li>
</ul>

<h4>Xem chính các lệnh vim đó chạy thật trên dự án mẫu</h4>
<p>Vì phiên vim tương tác toàn màn hình không thể chép thẳng thành log tĩnh, dưới đây ta chạy chính chế độ dòng lệnh không tương tác của Vim (<code>vim -u NONE -es</code> — Ex mode silent) trên dự án nhỏ bạn vừa dựng. Chuỗi lệnh thực hiện y hệt các thao tác bạn sẽ gõ tay: xoá dòng ghi chú nháp thừa ở dòng 4 (tương đương <code>dd</code>), thay <code>OLD_CURRENCY</code> thành <code>VND</code> toàn tệp (<code>:%s/OLD_CURRENCY/VND/g</code>), nhảy tới dòng 12 sửa <code>shippingFee</code> từ <code>15000</code> lên <code>20000</code>, lưu thoát (<code>:wq</code>), rồi so <code>diff -u</code> và chạy <code>node --test</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Chép bản gốc để lát so diff, rồi xem số dòng (giống khi bật :set number trong vim)</span>
cp src/cart.js src/cart.js.goc
nl -ba src/cart.js

<span class="tok-comment"># Sửa bằng chế độ Ex của vim (-es) rồi xem diff và chạy test</span>
vim -u NONE -es src/cart.js &lt;&lt;'VIMCMD'
:4d
:%s/OLD_CURRENCY/VND/g
:12s/15000/20000/
:wq
VIMCMD

diff -u src/cart.js.goc src/cart.js | tail -n +3
node --test test/cart.test.js</code></pre>
<div class="out">     1	// Gio hang mau cho Chuong 19
     2	const DEFAULT_CURRENCY = 'OLD_CURRENCY';
     3	
     4	// NHAP: dong thua can xoa bang dd
     5	export function createCart(items) {
     6	  return {
     7	    currency: DEFAULT_CURRENCY,
     8	    items: items || [],
     9	  };
    10	}
    11	
    12	export function calcTotal(cart) {
    13	  const shippingFee = 15000;
    14	  const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
    15	  return {
    16	    currency: cart.currency,
    17	    subtotal,
    18	    shippingFee,
    19	    total: subtotal + shippingFee,
    20	  };
    21	}
@@ -1,7 +1,6 @@
 // Gio hang mau cho Chuong 19
-const DEFAULT_CURRENCY = 'OLD_CURRENCY';
+const DEFAULT_CURRENCY = 'VND';
 
-// NHAP: dong thua can xoa bang dd
 export function createCart(items) {
   return {
     currency: DEFAULT_CURRENCY,
@@ -10,7 +9,7 @@
 }
 
 export function calcTotal(cart) {
-  const shippingFee = 15000;
+  const shippingFee = 20000;
   const subtotal = cart.items.reduce((sum, it) =&gt; sum + it.price * it.qty, 0);
   return {
     currency: cart.currency,
✔ calcTotal uses VND and 20000 shipping fee (0.493667ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0</div>
<p>Hãy để ý một chi tiết rất đáng chú ý trong output trên: ở tệp gốc, dòng <code>const shippingFee = 15000;</code> nằm ở <strong>dòng 13</strong>. Vì sao lệnh <code>:12s/15000/20000/</code> lại sửa trúng nó? Bởi vì lệnh <code>:4d</code> đã xoá dòng 4 trước đó, khiến mọi dòng phía dưới trồi lên 1 bậc! Khi bạn sửa tương tác và đã bật <code>:set number</code>, Vim cập nhật số dòng ngay lập tức nên bạn luôn nhìn thấy đúng số dòng hiện tại trước khi nhảy. (Thời gian chạy test ở trên đo trên máy Mac viết bài này, Node 26.8.1 — máy bạn sẽ khác.)</p>

<h3>"Kẹt trong vim" và cách thoát trong 3 giây</h3>
<p>Gần như lập trình viên nào cũng từng nếm trải cảnh này ít nhất một lần: bạn gõ <code>git commit</code> mà quên <code>-m</code>, màn hình bỗng đen kịt với hàng dấu <code>~</code> bên lề trái, gõ chữ thì con trỏ nhảy loạn xạ hoặc máy kêu bíp, còn bấm <code>Ctrl+C</code> thì dưới đáy chỉ hiện dòng chữ <code>Type :qa! and press &lt;Enter&gt; to abandon all changes and exit Vim</code>.</p>
<p>Đừng hoảng và cũng đừng vội bấm tắt ngang cửa sổ terminal (tắt ngang sẽ để sót lại tệp <code>.swp</code>). Chỉ cần thuộc đúng phản xạ 3 bước:</p>
<ol>
  <li>Bấm <code>Esc</code> hai lần. Nhìn góc dưới bên trái: khi không còn chữ <code>-- INSERT --</code> tức là bạn đã về chắc chắn ở Normal mode.</li>
  <li>Gõ <code>:q!</code> (nếu muốn thoát mà không lưu, huỷ luôn lượt commit đó) hoặc gõ <code>:wq</code> (nếu đã viết lời nhắn commit tử tế và muốn lưu).<br>Có một ngoại lệ: với <code>git commit --amend</code> hay <code>git merge</code>, Git đã điền sẵn lời nhắn, nên <code>:q!</code> giữ nguyên lời nhắn đó và commit vẫn được tạo. Muốn huỷ thật thì gõ <code>:cq</code> (thoát kèm mã lỗi): Git thấy lỗi là dừng.</li>
  <li>Bấm <code>Enter</code>.</li>
</ol>
<p>Trên macOS, <code>/usr/bin/vi</code> cũng là liên kết mềm trỏ tới <code>vim</code> (đã kiểm trên máy viết bài này: <code>/usr/bin/vi -&gt; vim</code>, Vim 9.1), nên đúng 3 bước trên thoát được cả khi Git mở <code>vi</code> lẫn <code>vim</code>.</p>

<h3>Chọn trình soạn thảo cho Git: EDITOR, VISUAL và core.editor</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-3-bien-moi-truong-bi-mat">Bài 8.3 — Biến môi trường trong thực tế, và bí mật thì đặt ở đâu</a>: cách đặt biến cho đúng một lệnh (<code>KEY=value cmd</code>) và cách dùng <code>export KEY=value</code> trong tệp khởi động shell (<code>~/.zshrc</code> hoặc <code>~/.bashrc</code>) để mọi tiến trình con kế thừa.</p></div>

<p>Nếu bạn muốn mỗi lần <code>git commit</code> máy mở sẵn <code>nano</code> (hoặc mở VS Code trên laptop cá nhân) thay vì <code>vi</code>, bạn hoàn toàn đặt được. Git quyết định mở trình soạn thảo nào theo một thứ tự ưu tiên chặt chẽ — tầng trên cao thắng mọi tầng bên dưới:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · GIT_EDITOR</span><span class="lz-v">Biến môi trường dành riêng cho Git. Thắng tất cả các tầng dưới cho lệnh hiện tại hoặc phiên shell đó.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · core.editor</span><span class="lz-v">Cấu hình của chính Git (theo repo trong <code>.git/config</code> hoặc toàn người dùng trong <code>~/.gitconfig</code>). Cách đặt lâu dài gọn nhất cho Git.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · VISUAL</span><span class="lz-v">Biến shell chung cho trình soạn thảo toàn màn hình (Git chỉ bỏ qua biến này khi <code>TERM=dumb</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">4 · EDITOR</span><span class="lz-v">Biến dự phòng cổ điển của Unix mà Git, <code>crontab -e</code>, <code>sudoedit</code> và <code>psql &#92;e</code> đều đọc.</span></div>
  <div class="lz-layer"><span class="lz-k">5 · mặc định (vi)</span><span class="lz-v">Giá trị biên dịch sẵn khi 4 tầng trên đều trống — chính là lý do người mới hay bị rơi thẳng vào <code>vi</code>.</span></div>
</div>

<p>Bạn có thể hỏi Git xem nó định mở trình soạn thảo nào — <em>mà không cần mở thật</em> — bằng lệnh <code>git var GIT_EDITOR</code>. Dưới đây là cả 5 tầng ưu tiên được kiểm chứng thật trên máy viết bài này (với <code>TERM=xterm-256color</code> và môi trường cấu hình tách riêng):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Không đặt biến hay config</span>
env -u GIT_EDITOR -u VISUAL -u EDITOR git var GIT_EDITOR
<span class="tok-comment"># 2. Chỉ đặt EDITOR=nano</span>
env -u GIT_EDITOR -u VISUAL EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># 3. Đặt cả VISUAL=vim và EDITOR=nano (VISUAL thắng)</span>
env -u GIT_EDITOR VISUAL=vim EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># 4. Đặt git config core.editor nano (core.editor thắng VISUAL và EDITOR)</span>
git config core.editor nano
env -u GIT_EDITOR VISUAL=vim EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># 5. Đặt thêm GIT_EDITOR=vim cho một lệnh (GIT_EDITOR thắng tất cả)</span>
GIT_EDITOR=vim VISUAL=vim EDITOR=nano git var GIT_EDITOR
<span class="tok-comment"># Kiểm tra core.editor đang lấy từ tệp nào</span>
git config --show-origin --get core.editor</code></pre>
<div class="out">vi
nano
vim
nano
vim
file:.git/config	nano</div>
<p>Đọc từng dòng kết quả: ban đầu là <code>vi</code>, đặt <code>EDITOR=nano</code> thì thành <code>nano</code>, thêm <code>VISUAL=vim</code> thì đổi sang <code>vim</code> (vì <code>VISUAL</code> thắng <code>EDITOR</code>), thêm <code>core.editor</code> thì về lại <code>nano</code>, và cuối cùng <code>GIT_EDITOR=vim</code> đè hết mọi tầng. Lệnh <code>git config --show-origin --get core.editor</code> chỉ đích danh tệp nào đang giữ cấu hình (<code>file:.git/config</code>) — cực hữu ích khi bạn không hiểu vì sao cấu hình của mình bị ghi đè.</p>
<p>Để đặt cố định trên máy của bạn:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cách A: dùng nano cho mọi repo Git (chạy tốt trên cả laptop lẫn VPS)</span>
git config --global core.editor "nano"

<span class="tok-comment"># Cách B: trên laptop có lệnh code của VS Code, cờ --wait bảo Git chờ tới khi bạn đóng tab</span>
git config --global core.editor "code --wait"

<span class="tok-comment"># Thêm vào ~/.zshrc (macOS) hoặc ~/.bashrc (Linux) cho cả crontab, sudoedit, psql</span>
export EDITOR=nano
export VISUAL=nano</code></pre>
<p>Ví dụ phía trên đã ghi <code>nano</code> riêng cho dự án này. Muốn lựa chọn chung của máy có hiệu lực ở đây luôn thì gỡ bằng <code>git config --unset core.editor</code>. <em>(Các dòng ở cách A và cách B chưa được chạy trong bài, vì chúng sửa cấu hình của chính bạn. Về cách viết lời nhắn commit rõ ràng khi trình soạn thảo mở ra, xem <a href="/courses/git/learn?lessonSlug=git-1-4-loi-nhan-commit">Khoá Git · Bài 1.4 — Lời nhắn commit một năm sau vẫn còn dùng được</a>.)</em></p>

<h3>Sửa tệp cấu hình an toàn: sao lưu, sửa, kiểm cú pháp, so diff</h3>
<p>Sửa thẳng tay một tệp cấu hình đang chạy trên máy chủ mà không có đường lùi là cách nhanh nhất để một dấu phẩy thừa hoặc một dấu chấm phẩy thiếu đánh sập cả trang web. Hãy biến quy trình 4 bước sau thành phản xạ cứng trước khi chạm vào bất kỳ tệp cấu hình nào — dù là <code>config.json</code>, tệp cấu hình nginx hay unit <code>systemd</code>:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bước 1</span>
    <span class="lz-t">Chép bản lưu (.bak)</span>
    <span class="lz-d"><code>cp config.json config.json.bak</code> để có sự cố thì lùi lại được. Cẩn thận: có thư mục mà chương trình đọc hết mọi tệp bên trong (như <code>sites-enabled/</code> của nginx), nên hãy để bản lưu <em>ở ngoài</em>, kẻo máy chủ nạp cả hai tệp.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 2</span>
    <span class="lz-t">Sửa gọn đúng chỗ</span>
    <span class="lz-d">Mở bằng <code>nano</code> hoặc <code>vim</code>, chỉ sửa đúng dòng cần đổi rồi lưu lại.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 3</span>
    <span class="lz-t">Kiểm cú pháp trước</span>
    <span class="lz-d">Chạy lệnh kiểm cú pháp (<code>JSON.parse</code>, <code>node --check</code>, <code>nginx -t</code>) TRƯỚC khi tải lại dịch vụ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bước 4</span>
    <span class="lz-t">So <code>diff -u</code></span>
    <span class="lz-d">So bản <code>.bak</code> với bản mới. Chắc chắn <em>chỉ</em> đúng dòng dự định thay đổi rồi mới reload dịch vụ.</span>
  </div>
</div>

<p>Hãy chạy thật trọn vẹn 4 bước này trên <code>config.json</code> của dự án mẫu — bao gồm lỗi người thật cực hay mắc là để dư dấu phẩy ở dòng cuối trong JSON:</p>
<pre><code class="language-bash"><span class="tok-comment"># Bước 1: tạo bản sao lưu và kiểm tra cả hai tệp đã có</span>
cp config.json config.json.bak
ls -1 config.json*

<span class="tok-comment"># Bước 2: giả lập sửa tay bị dư dấu phẩy ở dòng 5, rồi chạy kiểm cú pháp</span>
vim -u NONE -es config.json &lt;&lt;'VIMCMD'
:5s/20/20,/
:wq
VIMCMD
if node -e "JSON.parse(require('fs').readFileSync('config.json', 'utf8'))" 2&gt;&amp;1; then
  echo "JSON hop le"
else
  echo "PHAT HIEN LOI CU PHAP -&gt; KHONG RESTART, LUI LAI BAN SAO LUU"
fi

<span class="tok-comment"># Bước 3: lùi lại từ bản .bak, sửa đúng rồi kiểm cú pháp lại</span>
cp config.json.bak config.json
vim -u NONE -es config.json &lt;&lt;'VIMCMD'
:%s/21510/21512/
:%s/3000/5000/
:wq
VIMCMD
node -e "JSON.parse(require('fs').readFileSync('config.json', 'utf8')); console.log('JSON hop le: OK')"

<span class="tok-comment"># Bước 4: so diff thống nhất (-u = unified diff) trước khi reload</span>
diff -u config.json.bak config.json | tail -n +3</code></pre>
<div class="out">config.json
config.json.bak
&lt;anonymous_script&gt;:6
}
^

SyntaxError: Expected double-quoted property name in JSON at position 83 (line 6 column 1)
…
PHAT HIEN LOI CU PHAP -&gt; KHONG RESTART, LUI LAI BAN SAO LUU
JSON hop le: OK
@@ -1,6 +1,6 @@
 {
   "appName": "gio-hang",
-  "port": 21510,
-  "timeoutMs": 3000,
+  "port": 21512,
+  "timeoutMs": 5000,
   "maxItems": 20
 }</div>
<p>Nhìn cách bước kiểm cú pháp cứu chúng ta gọn gàng thế nào: <code>JSON.parse</code> báo ngay <code>SyntaxError</code> ở dòng 6 cột 1 trước khi bất kỳ dịch vụ nào bị khởi động lại. Lùi lại chỉ tốn một lệnh <code>cp config.json.bak config.json</code>, và cuối cùng <code>diff -u</code> cho bằng chứng rõ ràng: chỉ có hai dòng <code>port</code> và <code>timeoutMs</code> đổi (dấu <code>-</code> là dòng cũ, dấu <code>+</code> là dòng mới), không hề có ký tự lạ rơi vãi.</p>
<p>Cùng thói quen đó áp thẳng sang các tệp cấu hình thật trên VPS chạy nginx và Docker Compose như cuongthai.com (hai lệnh đầu chưa được chạy trong bài vì cần có nginx và Docker):</p>
<pre><code class="language-bash"><span class="tok-comment"># Kiểm cú pháp nginx trước khi reload (xem Khoá Nginx · Bài 0.3)</span>
sudo nginx -t

<span class="tok-comment"># Kiểm cú pháp tệp docker-compose.yml</span>
docker compose config --quiet

<span class="tok-comment"># Kiểm cú pháp JavaScript mà không chạy chương trình</span>
node --check src/cart.js</code></pre>
<p>Để hiểu cấu trúc tệp cấu hình nginx trước khi sửa trên VPS, xem thêm <a href="/courses/nginx/learn?lessonSlug=nginx-0-3-cau-hinh-dau-tien">Khoá Nginx · Bài 0.3 — Tệp cấu hình nhỏ nhất chạy được</a>.</p>

<h3>Tệp .swp là gì (và vì sao không được xoá vội)</h3>
<p>Mỗi lần <code>vim</code> mở một tệp tên <code>app.conf</code>, nó âm thầm tạo một <strong>tệp hoán đổi (swap file)</strong> ẩn ngay bên cạnh mang tên <code>.app.conf.swp</code>. Hãy tưởng tượng nó như bản nháp tự lưu khẩn cấp của Google Docs: trong lúc bạn đang gõ mà chưa kịp <code>:w</code>, vim ghi tạm phần sửa vào <code>.app.conf.swp</code>, rồi tự xoá tệp đó ngay khi bạn thoát sạch sẽ bằng <code>:wq</code> hoặc <code>:q!</code>.</p>
<p>Vì thế, khi mở tệp mà vim hiện bảng cảnh báo đáng sợ <code>E325: ATTENTION — Found a swap file by the name ".app.conf.swp"</code>, điều đó báo một trong hai tình huống:</p>
<ol>
  <li><strong>Có một phiên vim khác vẫn đang mở đúng tệp đó</strong> (ở một tab terminal khác, hoặc đang bị tạm dừng ở nền sau khi bạn bấm nhầm <code>Ctrl+Z</code>). Nếu bạn bấm <code>(E)dit anyway</code> (cứ mở sửa), hai phiên sẽ giẫm lên nhau và ai lưu sau sẽ âm thầm xoá trắng phần sửa của người lưu trước!</li>
  <li><strong>Phiên vim trước bị ngắt đột ngột</strong> (rớt mạng Wi-Fi giữa lúc đang SSH vào VPS, hoặc máy sập nguồn trước khi kịp bấm <code>:w</code>). Khi đó <code>.app.conf.swp</code> chính là phao cứu sinh chứa đoạn công sức bạn tưởng đã mất.</li>
</ol>
<p>Bạn tự dựng được cảnh này bằng hai cửa sổ terminal. Cửa sổ một: chạy <code>vim app.conf</code>, bấm <code>G</code> rồi <code>o</code>, gõ <code>timeout_ms=5000</code>, bấm <code>Esc</code>, rồi gõ <code>:preserve</code> + <code>Enter</code> (ghi tệp swap ngay, khỏi chờ vài giây), và đừng lưu. Cửa sổ hai: chạy <code>pkill -9 -f "vim app.conf"</code>. Ở đây dùng <code>-9</code> chỉ vì ta cố ý giả làm sự cố. Kết quả chạy thật như sau: một phiên vim vừa thêm dòng <code>timeout_ms=5000</code> vào <code>app.conf</code> thì bị ngắt đột ngột bằng <code>SIGKILL</code> (giống đứt SSH), để lại <code>.app.conf.swp</code>, rồi ta dùng <code>vim -r</code> (<code>-r</code> = recover — phục hồi) cứu lại dòng chưa lưu, so <code>diff -u</code> rồi mới dọn tệp swap:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Tệp ẩn .app.conf.swp nằm ngay cạnh app.conf sau khi phiên vim chết đột ngột</span>
ls -1a | grep -E 'app&#92;.conf'

<span class="tok-comment"># 2. Tệp gốc trên đĩa vẫn CHƯA có dòng mới</span>
cat app.conf

<span class="tok-comment"># 3. Phục hồi phần chưa lưu ra tệp riêng rồi so diff trước khi ghi đè</span>
vim -u NONE -es --cmd "set directory=." -r app.conf &lt;&lt;'VIMCMD'
:write! app.conf.recovered
:q!
VIMCMD
diff -u app.conf app.conf.recovered | tail -n +3

<span class="tok-comment"># 4. Chép bản đã cứu vào tệp gốc, sau đó mới xoá .swp</span>
mv app.conf.recovered app.conf
rm .app.conf.swp
ls -1a | grep -E 'app&#92;.conf'</code></pre>
<div class="out">.app.conf.swp
app.conf
port=21510
max_items=20
currency=VND
@@ -1,3 +1,4 @@
 port=21510
 max_items=20
 currency=VND
+timeout_ms=5000
app.conf</div>
<p>Dòng <code>+timeout_ms=5000</code> đã được cứu nguyên vẹn từ <code>.app.conf.swp</code> dù tệp gốc trên đĩa chưa từng được lưu <code>:w</code>! Chỉ <em>sau khi</em> đã so <code>diff -u</code> và chắc chắn giữ đúng bản cần dùng thì bạn mới chạy <code>rm .app.conf.swp</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai lỗ hổng bảo mật và vệ sinh quanh trình soạn thảo (<code>sudo vim</code> và tệp <code>.swp</code> bị bỏ quên).</strong> Thứ nhất, trên máy chủ dùng chung tuyệt đối tránh cấp quyền hoặc tiện tay chạy <code>sudo vim</code>: ngay bên trong vim, chỉ cần gõ <code>:!sh</code> là bật ra một shell mới mang đúng quyền của tiến trình vim — nếu vim đang chạy bằng quyền root thì người được phép chạy <code>sudo vim</code> lập tức chiếm được root shell (kỹ thuật leo thang đặc quyền / shell escape rất hay bị kẻ xấu lợi dụng). Cách an toàn là dùng <code>sudoedit /duong/dan/tep</code> (hoặc <code>sudo -e</code>): hệ thống chép tệp ra bản tạm thuộc quyền người dùng thường, mở trình soạn thảo <code>EDITOR</code> KHÔNG có quyền root, và chỉ chép ngược lại khi bạn lưu thoát sạch (xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-4-bao-mat-sau">Bài 14.4 — Bảo mật sâu</a>). Thứ hai, tệp <code>.swp</code> bỏ quên trong thư mục web hoặc kho Git có thể làm lộ bí mật bạn đang sửa dở hoặc lọt thành rác trong commit — hãy thêm <code>*.swp</code> và <code>*.swo</code> vào <code>.gitignore</code>, và luôn dọn <code>.swp</code> sau khi phục hồi xong.</p></div>

<h3>Khi nào sửa bằng lệnh (sed) thay vì mở trình soạn thảo</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">Bài 3.5 — sed: sửa một dòng dữ liệu mà bạn không hề mở ra</a>: lệnh thay thế <code>s/cu/moi/g</code>, chạy nháp xem trước với <code>-n …p</code> trước khi sửa tại chỗ bằng <code>-i.bak</code>, và những khác biệt quan trọng giữa GNU sed trên Linux với BSD sed trên macOS.</p></div>

<p>Khi trong tay đã có cả trình soạn thảo lẫn <code>sed</code>, quy tắc chọn công cụ rất rõ ràng:</p>
<ul>
  <li><strong>Mở <code>nano</code> hoặc <code>vim</code></strong> khi bạn chỉ sửa <strong>1–2 tệp</strong>, cần đọc các dòng xung quanh để hiểu ngữ cảnh rồi mới quyết định sửa, viết lời nhắn <code>git commit</code>, hay chỉnh tay cẩn thận một tệp cấu hình trên VPS.</li>
  <li><strong>Dùng <code>sed</code></strong> (Bài 3.5) khi cần đổi <strong>cùng một mẫu trên hàng chục tệp</strong>, tự động hoá việc sửa tệp bên trong script deploy/CI (không có con người ngồi bấm phím), hoặc xử lý luồng văn bản khổng lồ nhiều gigabyte mà trình soạn thảo tương tác không mở nổi.</li>
  <li><strong>Dùng <code>jq</code> cho JSON</strong> (không dùng <code>sed</code>) khi muốn tự động sửa tệp JSON trong script — vì biểu thức chính quy rất dễ phá hỏng cấu trúc khi JSON đổi cách xuống dòng, còn <code>jq</code> hiểu đúng cú pháp JSON (bạn sẽ học <code>jq</code> từ đầu ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-6-curl-jq">Bài 19.6 — JSON và API: curl đi cùng jq</a>).</li>
</ul>

<h3>Bảng tra nhanh: "Muốn … thì gõ …"</h3>
<table>
  <thead>
    <tr>
      <th>Muốn làm gì</th>
      <th>Trong <code>nano</code></th>
      <th>Trong <code>vim</code> (từ Normal mode)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Bắt đầu gõ chữ</td>
      <td>Gõ thẳng luôn</td>
      <td>Bấm <code>i</code> (xong thì bấm <code>Esc</code>)</td>
    </tr>
    <tr>
      <td>Lưu nhưng chưa thoát</td>
      <td><code>^O</code> rồi <code>Enter</code></td>
      <td><code>:w</code> rồi <code>Enter</code></td>
    </tr>
    <tr>
      <td>Lưu rồi thoát</td>
      <td><code>^O</code>, <code>Enter</code>, rồi <code>^X</code></td>
      <td><code>:wq</code> rồi <code>Enter</code></td>
    </tr>
    <tr>
      <td>Thoát và bỏ hết phần vừa sửa</td>
      <td><code>^X</code> rồi bấm <code>N</code></td>
      <td><code>Esc</code>, <code>:q!</code>, <code>Enter</code></td>
    </tr>
    <tr>
      <td>Bật số dòng</td>
      <td>Mở bằng <code>nano -l tep</code> (chỉ GNU nano trên Linux; macOS Pico dùng <code>^C</code>)</td>
      <td><code>:set number</code> rồi <code>Enter</code></td>
    </tr>
    <tr>
      <td>Nhảy tới dòng 12</td>
      <td><code>^_</code>, gõ <code>12</code>, <code>Enter</code> (chỉ GNU nano); trên macOS Pico bấm <code>^W</code> rồi <code>^T</code> (<code>LineNumber</code>), hoặc mở bằng <code>nano +12 tep</code></td>
      <td><code>:12</code> rồi <code>Enter</code></td>
    </tr>
    <tr>
      <td>Tìm một chữ trong tệp</td>
      <td><code>^W</code>, gõ chữ, <code>Enter</code></td>
      <td><code>/chu</code>, <code>Enter</code> (<code>n</code> tiếp, <code>N</code> lùi)</td>
    </tr>
    <tr>
      <td>Xoá nguyên dòng hiện tại</td>
      <td><code>^K</code> (dán lại bằng <code>^U</code>)</td>
      <td><code>dd</code> (dán xuống dưới bằng <code>p</code>)</td>
    </tr>
    <tr>
      <td>Hoàn tác bước vừa làm</td>
      <td><code>M-U</code> (GNU nano; Pico trên macOS không có)</td>
      <td><code>u</code></td>
    </tr>
    <tr>
      <td>Thay toàn tệp có hỏi xác nhận</td>
      <td><code>^&#92;</code> (GNU nano)</td>
      <td><code>:%s/cu/moi/gc</code> rồi <code>Enter</code></td>
    </tr>
  </tbody>
</table>

<h3>Chạy thử từng bước ngay trên máy bạn</h3>
<p>Nếu bạn đã gõ theo các ví dụ phía trên thì tệp đã bị sửa rồi. Đưa chúng về lúc đầu trước đã: <code>cd ~/thu-linux/gio-hang-2 &amp;&amp; git restore .</code> (Git bỏ mọi chỗ sửa trong thư mục này kể từ commit gần nhất, ở đây đó đúng là điều ta muốn; Bài 19.3 sẽ nói khi nào lệnh này nguy hiểm). Rồi làm 5 bước theo thứ tự:</p>
<ol>
  <li><strong>Kiểm tra <code>nano</code> trên máy bạn là gì:</strong> chạy <code>ls -l "$(which nano)"</code>. Trên macOS bạn sẽ thấy trỏ tới <code>pico</code>; trên Linux sẽ thấy GNU <code>nano</code>.</li>
  <li><strong>Sửa tệp cấu hình an toàn bằng <code>nano</code>:</strong> chạy <code>cp config.json config.json.bak</code>, mở <code>nano config.json</code>, đổi <code>21510</code> thành <code>21512</code>, bấm <code>^O</code> rồi <code>Enter</code> để lưu, bấm <code>^X</code> để thoát. Kiểm cú pháp bằng <code>node -e "JSON.parse(require('fs').readFileSync('config.json','utf8'))"</code> rồi so bằng <code>diff -u config.json.bak config.json</code>.</li>
  <li><strong>Tự tay sửa mã bằng <code>vim</code>:</strong> chạy <code>vim src/cart.js</code>. Gõ <code>:set number</code> + <code>Enter</code>. Gõ <code>:4</code> + <code>Enter</code> rồi bấm <code>dd</code> để xoá dòng ghi chú nháp. Gõ <code>:%s/OLD_CURRENCY/VND/gc</code> + <code>Enter</code> và bấm <code>y</code> để xác nhận. Nhảy tới dòng <code>shippingFee</code> (lúc này là dòng 12: gõ <code>:12</code> + <code>Enter</code>), tìm <code>/15000</code> + <code>Enter</code> (con trỏ sẽ đứng ngay tại chữ số <code>1</code> của <code>15000</code>), bấm <code>cw</code> (change word — xoá gọn <code>15000</code> và vào ngay Insert mode), gõ <code>20000</code>, bấm <code>Esc</code>, rồi gõ <code>:wq</code> + <code>Enter</code>. (Hoặc thay trực tiếp bằng <code>:%s/15000/20000/gc</code> + <code>Enter</code> rồi bấm <code>y</code>.)</li>
  <li><strong>Xác nhận test xanh:</strong> chạy <code>node --test test/cart.test.js</code> — bạn sẽ thấy <code>pass 1</code> và <code>fail 0</code>. (Sang <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-3-vong-sua-thu">Bài 19.3</a> bạn sẽ ghép thành trọn vòng làm việc sửa nhỏ → chạy test → đọc lỗi → xem diff.)</li>
  <li><strong>Kiểm tra trình soạn thảo của Git:</strong> chạy <code>git var GIT_EDITOR</code> để xem Git đang mở gì, rồi tự chọn đặt <code>git config --global core.editor "nano"</code> (hoặc <code>"vim"</code> / <code>"code --wait"</code>).</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<p>Ngày đầu đi OJT hay vào dự án thật, bạn sẽ thường xuyên phải SSH lên máy staging hoặc ngồi sửa lỗi trực tiếp trên terminal máy đồng nghiệp — nơi không có VS Code hay bộ phím tắt quen tay của riêng bạn. Kỹ sư có kinh nghiệm không cài đặt rườm rà lên máy chủ: họ kiểm nhanh <code>EDITOR</code>, mở <code>nano</code> hoặc <code>vim</code> kèm số dòng, sửa gọn đúng chỗ cần đổi, chạy lệnh kiểm cú pháp rồi kiểm <code>diff -u</code> trước khi tải lại dịch vụ. Khi cần nhờ đồng nghiệp hoặc anh lead duyệt một thay đổi cấu hình, hãy gửi thẳng khối <code>diff -u</code> (đã che bí mật) thay vì nhắn chung chung "em sửa file config rồi" — người xem chỉ mất 5 giây để phát hiện lỗi chính tả nếu có. Và ở hầu hết dự án, đội ngũ luôn đưa <code>*.swp</code>, <code>*.swo</code> vào <code>.gitignore</code> để tệp nháp của vim không bao giờ lọt lên pull request.</p>

<h3>AI agent cũng làm đúng vòng này</h3>
<p>Khi một AI agent lập trình (như CuongMini CLI hay Claude Code) sửa lỗi trong dự án, nó không mở màn hình tương tác của <code>nano</code> hay <code>vim</code>, nhưng nó đi đúng một vòng tư duy y hệt. Trước hết agent đọc tệp kèm số dòng (tương đương <code>:set number</code>) để lần đúng dòng báo lỗi (như <code>:12</code>). Tiếp theo nó sửa một đoạn thật hẹp thay vì viết lại cả tệp, chạy lệnh kiểm cú pháp hoặc test (<code>node --test</code>), rồi kiểm diff để bảo đảm không đụng hỏng dòng lân cận. Khi chính bạn thành thạo đọc số dòng, kiểm cú pháp và soi <code>diff -u</code>, bạn đọc hiểu và kiểm soát được mọi chỉnh sửa mà AI agent đề xuất trước khi bấm đồng ý.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Cơ bản — "Bạn gõ <code>git commit</code> mà quên <code>-m</code> nên bị rơi vào vim và đứng hình. Thoát ra không lưu thế nào, và chỉnh làm sao để lần sau Git không tự mở vim nữa?"</strong><br>
  <em>Trả lời mẫu:</em> Bấm <code>Esc</code> hai lần để chắc chắn quay về Normal mode, sau đó gõ <code>:q!</code> rồi bấm <code>Enter</code> để thoát không lưu (huỷ lượt commit đó). Để đổi trình soạn thảo mặc định của Git, chạy <code>git config --global core.editor "nano"</code> (hoặc <code>"code --wait"</code> trên máy cá nhân) và kiểm lại bằng <code>git var GIT_EDITOR</code>.<br>
  <em>Câu hỏi đào sâu:</em> "Bạn đã đặt <code>EDITOR=nano</code> trong <code>~/.bashrc</code> rồi mà Git vẫn mở <code>vim</code> — bạn kiểm tra gì?" (Kiểm theo thứ tự ưu tiên: <code>GIT_EDITOR</code>, <code>core.editor</code> qua <code>git config --show-origin --get core.editor</code>, và <code>VISUAL</code> — cả ba đều cao hơn <code>EDITOR</code>.)</li>
  <li><strong>Trung bình — "Bạn cần SSH lên máy chủ production sửa một tệp cấu hình nginx hoặc JSON. Hãy kể đúng trình tự bạn sẽ làm để không làm sập hệ thống."</strong><br>
  <em>Trả lời mẫu:</em> Không bao giờ sửa thẳng rồi restart ngay. Luôn chép bản sao lưu trước (<code>cp file file.bak</code>), dùng <code>sudoedit</code> (không dùng <code>sudo vim</code>) với tệp thuộc quyền root, sửa tối thiểu đúng dòng cần đổi, chạy lệnh kiểm cú pháp (<code>nginx -t</code>, <code>JSON.parse</code>, <code>docker compose config</code>), so <code>diff -u file.bak file</code> để chắc chỉ đúng dòng dự định đổi, rồi mới reload dịch vụ (ưu tiên reload thay vì restart cứng nếu hỗ trợ).<br>
  <em>Câu hỏi đào sâu:</em> "Vì sao <code>sudoedit</code> an toàn hơn <code>sudo vim</code>?" (<code>sudo vim</code> chạy trình soạn thảo bằng quyền root nên gõ <code>:!sh</code> là thoát ra root shell; <code>sudoedit</code> chỉ mở bản sao thuộc quyền user thường rồi mới chép trả lại khi lưu.)</li>
  <li><strong>Tình huống — "Đang sửa tệp cấu hình qua SSH thì rớt Wi-Fi. Vào lại mở tệp bằng vim thì thấy cảnh báo <code>E325: ATTENTION — Found a swap file</code>. Bạn xử lý từng bước ra sao?"</strong><br>
  <em>Trả lời mẫu:</em> Không bấm <code>D</code> xoá vội cũng không bấm <code>E</code> sửa bừa. Kiểm tra xem còn tiến trình vim nào đang sống giữ tệp không (<code>ps</code> / <code>jobs</code>). Nếu phiên cũ đã chết, chạy phục hồi <code>vim -r tep</code>, lưu ra bản riêng, so <code>diff -u</code> với tệp gốc trên đĩa để xem có dữ liệu chưa lưu cần cứu không, giữ bản đúng rồi mới xoá tệp <code>.swp</code>.<br>
  <em>Câu hỏi đào sâu:</em> "Nếu so <code>diff -u</code> thấy tệp trên đĩa mới hơn bản trong <code>.swp</code> thì sao?" (Khi đó giữ nguyên tệp trên đĩa và xoá an toàn tệp <code>.swp</code> cũ.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Vào thư mục <code>~/thu-linux/gio-hang-2</code> (tạo bằng đoạn lệnh phía trên nếu chưa có), sao lưu <code>cp config.json config.json.bak</code>, rồi mở <code>nano config.json</code> và cố tình thêm một dấu phẩy thừa ở cuối dòng giá trị cuối cùng, lưu thoát (<code>^O</code>, <code>Enter</code>, <code>^X</code>).</li>
    <li>Chạy <code>node -e "JSON.parse(require('fs').readFileSync('config.json','utf8'))"</code> và đọc dòng báo lỗi. Khôi phục từ <code>config.json.bak</code>, sau đó sửa đúng <code>port</code> thành <code>21515</code> và <code>maxItems</code> thành <code>50</code>, kiểm cú pháp lại và xem <code>diff -u config.json.bak config.json</code>.</li>
    <li>Mở <code>src/cart.js</code> bằng <code>vim</code>, bật <code>:set number</code>, nhảy tới dòng <code>shippingFee</code> (<code>:12</code> nếu bạn đã xoá dòng 4 ở phần trên, hoặc tìm <code>/shippingFee</code>), rồi dùng phím mũi tên (hoặc <code>h</code>/<code>l</code>) di chuyển tới con số. Sửa tạm sang <code>25000</code> (đặt con trỏ ở chữ số đầu, bấm <code>cw</code>, gõ <code>25000</code>, bấm <code>Esc</code>), thử hoàn tác bằng <code>u</code> rồi làm lại bằng <code>Ctrl+r</code>; sau đó trả giá trị về <code>20000</code> và lưu bằng <code>:wq</code> (hoặc thoát không lưu bằng <code>:q!</code> nếu trước đó <code>shippingFee</code> đã là <code>20000</code>; nếu chưa đổi <code>OLD_CURRENCY</code> thì đổi sang <code>VND</code> luôn). Cuối cùng chạy <code>node --test test/cart.test.js</code> để xác nhận test xanh.</li>
    <li>Kiểm tra trình soạn thảo Git bằng <code>git var GIT_EDITOR</code>, thử ghi đè cho đúng một lệnh bằng <code>GIT_EDITOR=nano git var GIT_EDITOR</code>, và xem nguồn cấu hình hiện tại bằng <code>git config --show-origin --get core.editor</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node -e "JSON.parse(require('fs').readFileSync('config.json','utf8'))"</code> thoát với mã <code>0</code>, <code>diff -u config.json.bak config.json</code> chỉ hiện đúng 2 dòng bạn muốn đổi, <code>node --test test/cart.test.js</code> báo <code>pass 1</code> / <code>fail 0</code>, và bạn tự mở được vim, sửa một dòng rồi thoát bằng cả <code>:wq</code> lẫn <code>:q!</code> mà không cần nhìn ghi chú.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Normal mode (chế độ điều khiển)</span><span class="v">Chế độ mặc định khi mở vim: phím bấm là lệnh di chuyển hoặc xoá chứ không chèn chữ; bấm <code>Esc</code> để luôn quay về đây.</span></div>
  <div class="kv"><span class="k">Insert mode (chế độ chèn chữ)</span><span class="v">Chế độ gõ văn bản của vim, vào bằng phím <code>i</code> (hoặc <code>o</code>/<code>a</code>) và thoát ra bằng <code>Esc</code>.</span></div>
  <div class="kv"><span class="k">Command-line mode (chế độ dòng lệnh)</span><span class="v">Thanh lệnh dưới đáy vim mở bằng <code>:</code> hoặc <code>/</code> để lưu, thoát, tìm kiếm và thay thế hàng loạt.</span></div>
  <div class="kv"><span class="k">Swap file (.swp — tệp hoán đổi/nháp)</span><span class="v">Tệp ẩn vim tự tạo bên cạnh tệp đang mở để lưu tạm phần chưa ghi, giúp phục hồi khi đứt SSH hoặc sập nguồn.</span></div>
  <div class="kv"><span class="k">Pico</span><span class="v">Trình soạn thảo đời cũ mà macOS mặc định trỏ <code>/usr/bin/nano</code> vào, không có các cờ mới của GNU nano như <code>-l</code>.</span></div>
  <div class="kv"><span class="k">core.editor / EDITOR</span><span class="v">Cấu hình Git và biến môi trường shell quyết định trình soạn thảo nào tự mở khi commit hay chạy công cụ dòng lệnh.</span></div>
  <div class="kv"><span class="k">Unified diff (so sánh thống nhất — diff -u)</span><span class="v">Bản so sánh từng dòng cho thấy dòng bỏ (<code>-</code>), dòng thêm (<code>+</code>) và vài dòng ngữ cảnh xung quanh trước khi tải lại dịch vụ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hãy nắm một bộ phím nhỏ nhưng chắc của <strong>cả</strong> <code>nano</code> lẫn <code>vim</code> — vì máy chủ và container không bảo đảm luôn cài sẵn trình bạn thích.</li>
  <li>Trong <code>nano</code>, đọc hai dòng trợ giúp dưới đáy (<code>^</code> = Ctrl): <code>^O</code> lưu, <code>^X</code> thoát, <code>^W</code> tìm, <code>^K</code> cắt dòng, <code>^U</code> dán, <code>^_</code> nhảy dòng (chỉ GNU nano) — và nhớ trên macOS <code>/usr/bin/nano</code> là <code>pico</code> (không có cờ <code>-l</code>; nhảy dòng bằng <code>^W</code> rồi <code>^T</code> hoặc <code>nano +12</code>).</li>
  <li>Trong <code>vim</code>, nắm vững 3 chế độ (Normal, Insert, Command-line) và 12 lệnh cơ bản; bất cứ lúc nào thấy kẹt: bấm <code>Esc</code> hai lần → gõ <code>:q!</code> → bấm <code>Enter</code>.</li>
  <li>Git chọn trình soạn thảo theo đúng thứ tự: <code>GIT_EDITOR</code> → <code>core.editor</code> → <code>VISUAL</code> → <code>EDITOR</code> → <code>vi</code>; kiểm tra ngay mà không cần mở bằng <code>git var GIT_EDITOR</code>.</li>
  <li>Sửa tệp cấu hình theo đúng vòng 4 bước an toàn: chép bản lưu (<code>.bak</code>) → sửa nhỏ → kiểm cú pháp → so <code>diff -u</code> (và ưu tiên <code>sudoedit</code> thay vì <code>sudo vim</code>).</li>
  <li>Đừng xoá bừa tệp <code>.swp</code>: kiểm tra xem còn phiên vim nào đang mở không, phục hồi bằng <code>vim -r</code> và so <code>diff -u</code> rồi mới xoá; chỉ dùng <code>sed</code> (Bài 3.5) khi sửa lặp trên nhiều tệp hoặc tự động hoá trong script.</li>
</ul>

<a class="link-card" href="https://git-scm.com/docs/git-var" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Git — git-var (GIT_EDITOR)</span><span class="lc-sub">Tài liệu chính thức về thứ tự Git chọn trình soạn thảo (GIT_EDITOR, core.editor, VISUAL, EDITOR và vi mặc định).</span></span>
</a>
<a class="link-card" href="https://www.vim.org/docs.php" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Vim</span><span class="lc-sub">Hướng dẫn sử dụng, vimtutor và tài liệu tham chiếu các chế độ, lệnh Ex, phục hồi tệp swap.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/git-diff" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Git — git-diff</span><span class="lc-sub">Cách đọc từng đoạn thay đổi (hunk) và kiểm lại từng dòng sửa trước khi commit hay tải lại dịch vụ.</span></span>
</a>
</div>
`,
};
