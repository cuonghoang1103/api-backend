/**
 * nhung-iot-chuyen-sau — Chapter 14 — IoT security and reliability / Chương 14 — Bảo mật và độ tin cậy thiết bị IoT
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-nhung-iot-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-06T09:19. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 14 — IoT security and reliability|||Chương 14 — Bảo mật và độ tin cậy thiết bị IoT",
  description: "Thiết bị bị tấn công thế nào và làm sao để nó chạy bền nhiều năm.",
  lessons: [
    {
      title: "14.1 — The device attack surface: open UART, firmware dumps, default passwords|||14.1 — Bề mặt tấn công thiết bị: UART bỏ ngỏ, đọc trộm firmware, mật khẩu mặc định",
      slug: "emb-14-1-be-mat-tan-cong",
      type: "LESSON",
      isFreePreview: true,
      description: "Xem tận mắt trên mô hình vì sao thiết bị IoT bị chiếm: mật khẩu mặc định kiểu Mirai, UART/cổng gỡ lỗi để ngỏ, khoá nằm trong firmware, rồi bịt từng lỗ bằng khoá riêng từng máy và khoá tạm tăng dần.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.1 · IoT security and reliability</span>
<h2>Attackers need no magic: just an unchanged password, an open debug port and a key sitting in the firmware</h2>
<p class="lead">Most IoT devices are not hacked with clever techniques. They are taken over because the factory password was never changed, the UART port still talks to anyone who plugs in a wire, and the secret key sits inside a firmware file anyone can read. This lesson lets you <strong>watch each of these holes run for real on your own computer</strong> (a safe model, no one else's device is touched), then teaches you how to close them.</p>

<h3>0. What an attack surface is, and why an IoT device differs from a web server</h3>
<p>↪ <strong>Already learned in IOT102 10.1 and 10.2:</strong> the basic threats and defences (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-de-doa">10.1</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">10.2</a>). This lesson goes deeper: <em>inside</em> the device, what an attacker can get, how, and how many lines of code it takes to close each hole.</p>
<p>The <strong>attack surface</strong> is every place where an outsider can touch your system: network ports, serial ports, debug pins, update files, the phone app. <strong>Everyday picture:</strong> a house with many front doors, windows, back doors and vents has that many places a burglar can try. You have two ways to make it safer: <em>lock each door properly</em> and <em>have fewer doors</em>. The second is usually cheaper and works better.</p>
<p>Your web app on the VPS (Next.js, Express, PostgreSQL) sits in a locked machine room; an attacker only reaches it over the network. An IoT device differs in three ways:</p>
<table>
<thead><tr><th>Difference</th><th>Web server on a VPS</th><th>IoT device in the field</th></tr></thead>
<tbody>
<tr><td>Who can touch it</td><td>Only over the network; the hardware is inside the provider</td><td>Over the network <strong>and by hand</strong>: open the case, clip on wires, solder to pins</td></tr>
<tr><td>Identical copies</td><td>A few machines</td><td>Thousands to millions with the same firmware: one flaw hits the whole fleet</td></tr>
<tr><td>Patching</td><td>SSH in and update in minutes</td><td>Needs a remote-update mechanism; many devices have none, or users never update (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">lesson 11.5</a>)</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Physical (by hand)</span><span class="lz-v">UART, JTAG/SWD, flash chip read directly. This lesson: sections 2 and 3.</span></div>
<div class="lz-layer"><span class="lz-k">Local network / Internet</span><span class="lz-v">Open ports (telnet, admin web page), default passwords. This lesson: section 1. TLS in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">14.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Firmware</span><span class="lz-v">Keys, passwords and PINs inside the file. This lesson: section 3. Firmware signing in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Cloud and app</span><span class="lz-v">Unauthenticated APIs, tokens leaked on GitHub. Connects to the <a href="/courses/web-security">Web Security course</a>.</span></div>
</div>
<div class="callout danger"><p><strong>Only test what you own.</strong> Every demo here runs on your machine against <em>fake devices in memory</em>. Scanning or trying passwords on cameras, routers or anyone else's devices, even "just to see", is against the law. To practise real attacks, use devices you own on your private network, or a lab/CTF (capture-the-flag security contest) where the owner has given permission.</p></div>
<p><strong>Threat modelling in 4 questions</strong> (recalled from IOT102): What am I protecting? Who might attack (a curious neighbour, an automated bot, a skilled thief)? What can they reach? If they win, what happens? Carry these four questions through the whole lesson.</p>

<h3>1. Mirai 2016: no technique at all, just a key under the doormat</h3>
<p><strong>The incident (real).</strong> In 2016 the <strong>Mirai</strong> malware spread through IoT devices such as cameras and video recorders by logging in over <strong>Telnet</strong> (a remote admin port that sends data as plain text) with default passwords. The captured devices formed a <strong>botnet</strong> (a network of "zombie" machines under remote control), and on <strong>21 October 2016</strong> it was used for a <strong>DDoS</strong> attack (overwhelming a target with a huge amount of traffic) on the DNS provider Dyn, making many large sites hard to reach. According to IOT102 10.1, the malware tried a list of about 60 default username/password pairs. What matters is that <strong>there was no clever vulnerability</strong>: owners had not changed the factory password, and manufacturers had not forced them to.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scan</span><span class="lz-d">A program probes addresses on the Internet for machines with a remote-admin port open.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Try default passwords</span><span class="lz-d">It tries a short list of common factory username/password pairs.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Plant the malware</span><span class="lz-d">If login works the device becomes a new "soldier"; its owner usually has no idea.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Scan again</span><span class="lz-d">Each new machine goes looking for others: the network grows.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Attack together</span><span class="lz-d">The controller gives one order and the whole network sends traffic at a single target.</span></div>
</div>
<p><strong>Everyday picture:</strong> an apartment block where a hundred flats all keep the key under the doormat, and the thief just walks down the corridor lifting mats. You do not need genius for that, only patience and a computer.</p>

<h3>Step by step: a "scanner" model in memory</h3>
<p>We cannot (and should not) scan for real. Instead we build <strong>a fleet of 1000 fake devices in memory</strong> and let a fake "scanner" try 6 default password pairs. All three scenarios run in one Node.js program (Node 22 or newer, no packages to install):</p>
<pre><code class="language-javascript">// Mô hình trong bộ nhớ: KHÔNG chạm mạng, KHÔNG có thiết bị thật.
// Câu hỏi: nếu kẻ quét chỉ thử một danh sách ngắn mật khẩu mặc định, bao nhiêu thiết bị "thất thủ"?
// Các tỉ lệ dưới đây là GIẢ ĐỊNH VÍ DỤ để so sánh kịch bản, không phải số liệu thực tế.
function mulberry32(a) { return () =&gt; { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a); t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t; return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296; }; }
const rnd = mulberry32(2016);
const DEFAULTS = [['admin', 'admin'], ['root', '12345'], ['root', 'root'], ['admin', '1234'], ['user', 'user'], ['admin', 'password']];
const N = 1000;
const GIA_DINH = { moTelnet: 0.5, giuMatKhauNhaMay: 0.4 };
console.log('== Mô hình đội thiết bị (ví dụ) ==');
console.log(&#96;Số thiết bị giả: &#36;{N}; giả định: &#36;{GIA_DINH.moTelnet * 100}% mở cổng quản trị từ xa, &#36;{GIA_DINH.giuMatKhauNhaMay * 100}% chưa đổi mật khẩu nhà máy&#96;);
function taoDoi(kichBan) {
  const doi = [];
  for (let i = 0; i &lt; N; i++) {
    const mo = rnd() &lt; GIA_DINH.moTelnet;
    let cred;
    if (kichBan === 'A') cred = rnd() &lt; GIA_DINH.giuMatKhauNhaMay ? DEFAULTS[Math.floor(rnd() * DEFAULTS.length)] : ['admin', 'k' + Math.floor(rnd() * 1e9).toString(36) + 'Zq'];
    else cred = ['admin', 'u' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(rnd() * 1e12).toString(36)]; // B, C: mỗi máy một mật khẩu ngẫu nhiên
    doi.push({ id: i, moCong: kichBan === 'C' ? false : mo, cred });
  }
  return doi;
}
function quet(doi) {
  let chiem = 0, lan = 0;
  for (const d of doi) {
    if (!d.moCong) continue;
    for (const [u, p] of DEFAULTS) { lan++; if (d.cred[0] === u &amp;&amp; d.cred[1] === p) { chiem++; break; } }
  }
  return { chiem, lan };
}
for (const [k, ten] of [['A', 'A. như hiện trạng: nhiều máy giữ mật khẩu nhà máy chung'], ['B', 'B. mỗi máy một mật khẩu ngẫu nhiên (in trên tem)'], ['C', 'C. đóng cổng quản trị từ xa']]) {
  const r = quet(taoDoi(k));
  console.log(&#96;Kịch bản &#36;{ten}&#92;n   -&gt; bị chiếm &#36;{r.chiem}/&#36;{N} máy sau &#36;{r.lan} lần thử đăng nhập&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-mat-khau-mac-dinh.mjs</code></pre>
<div class="out">== Mô hình đội thiết bị (ví dụ) ==
Số thiết bị giả: 1000; giả định: 50% mở cổng quản trị từ xa, 40% chưa đổi mật khẩu nhà máy
Kịch bản A. như hiện trạng: nhiều máy giữ mật khẩu nhà máy chung
   -&gt; bị chiếm 204/1000 máy sau 2568 lần thử đăng nhập
Kịch bản B. mỗi máy một mật khẩu ngẫu nhiên (in trên tem)
   -&gt; bị chiếm 0/1000 máy sau 3078 lần thử đăng nhập
Kịch bản C. đóng cổng quản trị từ xa
   -&gt; bị chiếm 0/1000 máy sau 0 lần thử đăng nhập</div>
<p><strong>Reading the result.</strong> The two percentages on the first line (50% with the port open, 40% with the factory password unchanged) are <strong>example assumptions of the program</strong>, not real-world statistics. What is worth learning is the <em>comparison between the three scenarios</em>:</p>
<ul>
<li><strong>A</strong>: with only 6 default pairs and a few thousand tries the scanner took 204 machines. For an automated program a few thousand tries cost almost nothing.</li>
<li><strong>B</strong>: one random password per machine, printed on a sticker: the scanner gets 0 however many times it tries (the number of tries is even higher because every open machine must be tried against the whole list).</li>
<li><strong>C</strong>: the remote-admin port is closed: nothing to try, 0 attempts. This is "fewer doors".</li>
</ul>
<div class="callout ok"><p><strong>What if…?</strong> If the maker only changes the default to a "hard to guess" string that is <em>the same on every unit</em>, scenario A happens all over again: one buyer looks up that string and tries it on the whole fleet. A shared password is still shared, however long.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "my device is behind the router so it is safe".</strong> Many routers open ports for devices automatically (UPnP), or users open a port to watch a camera remotely; then the device is exposed to the Internet. Even if not, another infected machine inside the house tries default passwords on every device on the network. Avoid it: never assume "the home network is trusted"; set a separate password per device and turn off unused services.</p></div>
<p><strong>Link to what you already run.</strong> On your VPS ask the very same questions: is PostgreSQL listening on every address with a weak password? Does SSH still allow password login? IoT devices make exactly these mistakes, only inside a plastic box. Read more in the <a href="/courses/network-security">Network Security course</a> and the <a href="/courses/web-security">Web Security course</a>.</p>
<p><strong>Defences, in the order to do them:</strong> (1) no shared default password: a random per-unit password loaded at manufacture, or force the user to set one on first use and refuse to work until they do; (2) turn off every service not needed (Telnet almost never is); (3) limit the number of tries (see section 4); (4) have an update mechanism so you can patch. In the <a href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">OWASP IoT Top 10 (2018 edition)</a>, item I1 is "Weak, Guessable, or Hardcoded Passwords". The <a href="https://www.etsi.org/deliver/etsi_en/303600_303699/303645/02.01.01_60/en_303645v020101p.pdf" target="_blank" rel="noopener">ETSI EN 303 645 (V2.1.1) standard for consumer devices</a> has <strong>provision 5.1 "No universal default passwords"</strong>, the first provision in clause 5 of the standard. Both were checked against the official page/file.</p>

<h3>2. Debug ports left open: UART talks to anyone who plugs in a wire</h3>
<p>↪ <strong>Already learned:</strong> the UART frame in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">lesson 10.1</a> and the SWD debug port in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">lesson 12.5</a>. There the port was <em>your tool</em>. Here we look at it from the attacker's side.</p>
<p>While building firmware you leave yourself "windows into the chip": a TX pin that prints a log, debug pins that program and halt the chip. On commercial boards those pins are often still there, as 3 or 4 solder pads or an unused pin header. A curious person opens the case, touches 3 wires (GND, TX, sometimes RX) and can read every line the device prints at boot. If the firmware still has a "console" that accepts commands, they can type commands too.</p>
<p><em>Illustration (once the image is attached): the inside of a smart-home gadget, a green circuit board with a small empty row of pins at one edge and three wires clipped onto that row.</em> That small row of pins is the UART or debug header the manufacturer used for programming and testing.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open the case</span><span class="lz-d">A few minutes with a screwdriver; a "warranty" sticker does not stop current.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the pins</span><span class="lz-d">Measure with a meter or read the board labels: GND, TX, RX, sometimes 3V3.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Listen</span><span class="lz-d">A USB-UART adapter or a logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">lesson 10.4</a>) turns the 0/1 levels into text.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read the secrets</span><span class="lz-d">Boot logs often print settings, addresses, sometimes the Wi-Fi password.</span></div>
</div>
<div class="callout danger"><p><strong>Electrical safety when connecting a USB-UART adapter to a real device.</strong> Getting this wrong can destroy the device's UART chip or the adapter.</p>
<ul>
<li><strong>Connect only GND, TX and RX.</strong> Never connect the adapter's <strong>VCC/3V3 wire</strong> to the board: the device has its own supply, and two supplies tied together fight each other and can burn parts.</li>
<li><strong>Set the adapter to 3.3 V logic before connecting</strong> (jumper or switch on the adapter). Many IoT UART chips tolerate only 3.3 V; putting 5 V on the RX pin can destroy the chip.</li>
<li><strong>Cross the lines:</strong> adapter TX to device RX, adapter RX to device TX; connect the common GND first.</li>
<li><strong>Do this only on a device you own</strong>, with the power off while you attach wires; opening and probing someone else's device is against the law.</li>
</ul></div>

<h3>Inside the chip: how a byte becomes 0s and 1s on a UART wire</h3>
<p>The TX pin does not "know letters". The program writes a byte into the UART block's data register (on the ATmega328P it is <code>UDR0</code>). The UART hardware then pushes a sequence of voltage levels onto TX following the <strong>8N1</strong> convention (8 data bits, no parity, 1 stop bit): the idle line is level <strong>1</strong>; a frame starts with a <strong>START bit</strong> (pulled to 0), then 8 data bits <strong>least significant bit first</strong>, then a <strong>STOP bit</strong> (back to 1). Each bit lasts a fixed time, the inverse of the <strong>baud rate</strong> (bits per second). A listener only needs the baud rate, and there are only a few common values to try (9600, 115200…).</p>
<p>The C program below builds a fake wire as an array of 0/1, sends a "forgotten" log, then runs the decoder an eavesdropper would use: find the <em>falling edge</em> from 1 to 0 (the START bit), read the next 8 bits, assemble a byte. (Standard C11, no hardware needed; the wire is simulated with an array.) Syntax you need: <code>(c &gt;&gt; i) &amp; 1</code> takes bit number <code>i</code> of <code>c</code> (shift right by <code>i</code> places, keep the lowest bit; see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">lesson 5.3</a>), and <code>c |= (uint8_t)(x &lt;&lt; k)</code> sets bit number <code>k</code> of <code>c</code> if <code>x</code> is 1.</p>
<pre><code class="language-c">// Mô phỏng đường dây UART (8N1) bằng mảng mức logic 0/1, rồi "nghe lén" và giải mã lại thành chữ.
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#define MAXBIT 4000
static uint8_t line[MAXBIT]; static int nbit = 0;
static void put(int b) { line[nbit++] = (uint8_t)b; }
static void send_byte(uint8_t c) {          // một khung 8N1
  put(0);                                    // bit START: kéo đường xuống 0
  for (int i = 0; i &lt; 8; i++) put((c &gt;&gt; i) &amp; 1); // 8 bit dữ liệu, bit thấp (LSB) đi trước
  put(1);                                    // bit STOP: trả đường về 1
}
int main(void) {
  const char *log = "boot v1.2&#92;nwifi=Nha_Cuong pass=DEMO-1234&#92;nready&#92;n"; // log gỡ lỗi "quên tắt"
  const double baud = 115200.0;
  printf("== Thời gian của UART 8N1 ==&#92;n");
  printf("1 bit = %.2f us; 1 byte = 10 bit = %.1f us; tối đa %.0f byte/s&#92;n", 1e6 / baud, 10e6 / baud, baud / 10);
  printf("Đổ 1 MiB (1048576 byte) qua dây này mất khoảng %.0f giây&#92;n", 1048576.0 / (baud / 10));
  printf("&#92;n== Một khung: chữ 'W' (0x57) ==&#92;n");
  nbit = 0; send_byte('W');
  for (int i = 0; i &lt; nbit; i++) printf("%d", line[i]);
  printf("   (START=0, rồi 8 bit thấp-&gt;cao, STOP=1)&#92;n");
  nbit = 0;
  for (int i = 0; i &lt; 3; i++) put(1);        // đường rảnh = 1
  for (const char *p = log; *p; p++) { send_byte((uint8_t)*p); put(1); }
  printf("&#92;n== Kẻ nghe lén chỉ cần dây GND + dây TX, %d mẫu thu được ==&#92;n", nbit);
  char out[256]; int n = 0;
  for (int i = 1; i &lt; nbit - 9; ) {          // tìm sườn xuống 1 -&gt; 0 = bit START
    if (line[i - 1] == 1 &amp;&amp; line[i] == 0) {
      uint8_t c = 0;
      for (int k = 0; k &lt; 8; k++) c |= (uint8_t)(line[i + 1 + k] &lt;&lt; k);
      out[n++] = (char)c; i += 10;
    } else i++;
  }
  out[n] = 0;
  printf("%s", out);
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 02-uart-nghe-len 02-uart-nghe-len.c -lm
./02-uart-nghe-len</code></pre>
<div class="out">== Thời gian của UART 8N1 ==
1 bit = 8.68 us; 1 byte = 10 bit = 86.8 us; tối đa 11520 byte/s
Đổ 1 MiB (1048576 byte) qua dây này mất khoảng 91 giây

== Một khung: chữ 'W' (0x57) ==
0111010101   (START=0, rồi 8 bit thấp-&gt;cao, STOP=1)

== Kẻ nghe lén chỉ cần dây GND + dây TX, 509 mẫu thu được ==
boot v1.2
wifi=Nha_Cuong pass=DEMO-1234
ready</div>
<p><strong>Reading the result.</strong> The letter <code>W</code> (code 0x57 = 01010111 in binary) goes out as <code>0 11101010 1</code>: START, then 8 bits from low to high (1,1,1,0,1,0,1,0), then STOP. The decoder rebuilds all three log lines, including <code>pass=DEMO-1234</code>. The timing lines show one more thing: at 115200 baud one byte takes about 86.8 µs, so dumping a whole 1 MiB over this wire takes only about 91 seconds (numbers computed by the program, assuming the wire runs at full speed). So "UART is slow" is not a shield.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving debug logs that contain secrets in the release.</strong> During development we <code>Serial.println</code> everything for easy debugging: Wi-Fi password, token, internal state. The release build keeps those lines, and anyone who connects to TX can read them. Avoid it: split a <strong>debug</strong> build and a <strong>release</strong> build with a compile flag (<code>#if DEBUG_CONSOLE</code>, see the sketch in 🔌); in release, print no secrets and accept no commands from the console; and never print a password, even while debugging.</p></div>
<table>
<thead><tr><th>Port</th><th>What an attacker can do if it is left open</th><th>How to lock it</th></tr></thead>
<tbody>
<tr><td>UART console</td><td>Read the log; type commands; sometimes land in an admin shell with no password</td><td>Remove the console from release, or require a per-unit password; never print secrets</td></tr>
<tr><td>UART bootloader</td><td>The official flashing tool (for example esptool on ESP32) can also <em>read back</em> flash memory if protection is not enabled</td><td>Turn on flash read protection and flash encryption (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>)</td></tr>
<tr><td>JTAG / SWD</td><td>Halt the CPU, read and write all memory: no password involved</td><td>Lock the debug port with the chip's fuses/options at the factory; choose the "no way back" level deliberately (14.3)</td></tr>
<tr><td>External flash chip (SPI)</td><td>Clip on and read the firmware directly, without the main chip running</td><td>Encrypt flash contents; keep the key away from the data</td></tr>
</tbody>
</table>
<p><strong>Concrete examples of "the chip's fuses/options".</strong> STM32 chips have <strong>RDP (Readout Protection)</strong> at three levels: level 0 is no protection; level 1 blocks reading flash through the debug port (though it can still be lowered to level 0 by erasing all of flash); level 2 is <strong>irreversible</strong>: the debug port is disabled for good, so setting it by mistake on a board that still needs debugging ruins debugging forever. ESP32 chips have <strong>eFuses</strong> (one-time fuses: a bit that has been "burned" can never be cleared) to disable JTAG and to turn on flash read protection. In this lesson you only need the names and the idea; how to enable each level, in what order, and the risks are in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>.</p>
<p><strong>Real incident: Jeep Cherokee 2015.</strong> Security researchers Charlie Miller and Chris Valasek controlled a Jeep Cherokee <strong>remotely</strong> through its Uconnect entertainment system; Fiat Chrysler then recalled about 1.4 million vehicles. The lesson ties directly to this section: a port "only for entertainment" that sits on a network and connects to the car's control systems is an attack surface. When two systems of different importance share a link, the weaker one decides the safety of both (cars use the CAN bus, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">lesson 10.5</a>).</p>

<h3>3. Secret keys in firmware: a firmware image is just a file, and anyone who has it can read it</h3>
<p>Firmware is only a sequence of bytes in flash memory. If an attacker gets those bytes (through an open debug port, by clipping onto the flash chip, or simply by downloading the update from the manufacturer's site) then <strong>everything inside is theirs</strong>: text strings, constants, keys. <strong>Everyday picture:</strong> writing the safe's combination on the inside of the safe's own lid and then selling the safe by the thousand.</p>
<p><strong>What does someone who dumps firmware do?</strong> Two simple things: (1) run something like the <code>strings</code> command, listing every printable string of a few characters or more; (2) scan for stretches of "random-looking" bytes (high entropy: very varied bytes), because a real cryptographic key is random, quite unlike repetitive machine code. The C program below builds a toy 4096-byte "flash image" (structured fake code, three configuration strings, one random 32-byte key) and does exactly those two things:</p>
<p><strong>What is entropy in bits per byte?</strong> It is the average number of "surprise" bits per byte: a sequence of one repeated value scores 0 bits/byte; a sequence in which every value is equally likely scores the maximum. The maximum depends on the size of the window being measured: a <strong>32-byte</strong> window holds at most 32 different values, so the maximum is log<sub>2</sub>(32) = <strong>5 bits/byte</strong> (which is why the scale in the demo stops at 5.00). Real data uses larger windows (256 bytes or more) and the scale then goes up to 8 bits/byte. The <strong>4.7</strong> threshold in the demo is a value chosen for this toy image, not a standard figure.</p>
<pre><code class="language-c">// "Ảnh flash" đồ chơi 4096 byte: phần mã giả (ít đa dạng) + vài chuỗi + một khoá ngẫu nhiên 32 byte.
// Rồi làm đúng việc kẻ đổ firmware làm: (1) tìm chuỗi đọc được, (2) quét vùng "trông như ngẫu nhiên".
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;
#define SZ 4096
static uint8_t img[SZ];
static uint32_t s = 0x1234567u;
static uint8_t rnd8(void) { s ^= s &lt;&lt; 13; s ^= s &gt;&gt; 17; s ^= s &lt;&lt; 5; return (uint8_t)(s &gt;&gt; 11); }
static void chen(int off, const void *p, int n) { memcpy(img + off, p, (size_t)n); }
int main(void) {
  const uint8_t op[8] = {0x0C, 0x94, 0x80, 0xE0, 0x90, 0xE0, 0x08, 0x95}; // "mã máy" giả, lặp lại
  for (int i = 0; i &lt; SZ; i++) img[i] = op[(i + (rnd8() &amp; 1)) &amp; 7];
  const char *c1 = "WIFI_SSID=Nha_Cuong"; const char *c2 = "WIFI_PASS=DEMO-hunter2"; const char *c3 = "API_KEY=sk_demo_NOT_REAL_0001";
  chen(900, c1, (int)strlen(c1) + 1); chen(1000, c2, (int)strlen(c2) + 1); chen(1100, c3, (int)strlen(c3) + 1);
  uint8_t key[32]; for (int i = 0; i &lt; 32; i++) key[i] = rnd8() ^ (uint8_t)(i * 37 + 11);
  chen(2048, key, 32);
  printf("== Bước 1: lệnh 'strings' (chuỗi in được dài từ 8 ký tự) ==&#92;n");
  int start = -1;
  for (int i = 0; i &lt;= SZ; i++) {
    int pr = (i &lt; SZ) &amp;&amp; img[i] &gt;= 32 &amp;&amp; img[i] &lt; 127;
    if (pr &amp;&amp; start &lt; 0) start = i;
    if (!pr &amp;&amp; start &gt;= 0) { if (i - start &gt;= 8) printf("0x%04X: %.*s&#92;n", start, i - start, (char *)img + start); start = -1; }
  }
  printf("&#92;n== Bước 2: quét cửa sổ 32 byte, tìm vùng có entropy cao (tối đa 5.00 bit/byte) ==&#92;n");
  for (int off = 0; off + 32 &lt;= SZ; off += 16) {
    int cnt[256] = {0}; for (int i = 0; i &lt; 32; i++) cnt[img[off + i]]++;
    double h = 0; for (int v = 0; v &lt; 256; v++) if (cnt[v]) { double p = cnt[v] / 32.0; h -= p * log2(p); }
    if (h &gt;= 4.7) printf("offset 0x%04X entropy = %.2f bit/byte  &lt;- nghi là khoá/dữ liệu mã hoá&#92;n", off, h);
  }
  printf("&#92;n(ảnh đồ chơi: mã giả cố ý có entropy thấp; firmware thật không sạch như vậy, nhưng nguyên lý tìm kiếm giống nhau)&#92;n");
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 03-do-firmware 03-do-firmware.c -lm
./03-do-firmware</code></pre>
<div class="out">== Bước 1: lệnh 'strings' (chuỗi in được dài từ 8 ký tự) ==
0x0384: WIFI_SSID=Nha_Cuong
0x03E8: WIFI_PASS=DEMO-hunter2
0x044C: API_KEY=sk_demo_NOT_REAL_0001

== Bước 2: quét cửa sổ 32 byte, tìm vùng có entropy cao (tối đa 5.00 bit/byte) ==
offset 0x0800 entropy = 4.88 bit/byte  &lt;- nghi là khoá/dữ liệu mã hoá

(ảnh đồ chơi: mã giả cố ý có entropy thấp; firmware thật không sạch như vậy, nhưng nguyên lý tìm kiếm giống nhau)</div>
<p><strong>Reading the result.</strong> Step 1 immediately pulls out the Wi-Fi name, the Wi-Fi password and an API key (all fake values containing DEMO or NOT_REAL). Step 2 points at offset <code>0x0800</code> as the place hiding the 32-byte key (<code>2048</code> decimal = <code>0x800</code> hexadecimal). This is a toy image so the fake code is deliberately tidy; real firmware is noisier, but the search principle is the same and the tools are ready-made and automatic.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">File layer</span><span class="lz-v">A downloaded update, or an image dumped from the chip: strings and constants readable with <code>strings</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Analysis layer</span><span class="lz-v">Reverse-engineering tools put function names and string references on screen (see the <a href="/courses/reverse-engineering">Reverse Engineering course</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Inference layer</span><span class="lz-v">From a shared key in the firmware the attacker can sign fake commands for <em>every</em> unit of that model.</span></div>
</div>
<p><strong>The right way: a separate key per unit, and the master key never inside the device.</strong> If every unit shares one key, getting one unit loses the whole fleet. Instead the factory makes each unit its own key by <strong>derivation</strong>: unit_key = HMAC(master_key, unit_id). <strong>HMAC</strong> (Hash-based Message Authentication Code) is a one-way calculation: knowing unit_key does not reveal master_key. The master key lives only on the server (or in the factory's hardware vault); to check a unit the server recomputes that unit's key from its id, with no need to store every key. The other direction works the same way: a unit receives a command signed by the server with <em>that unit's own key</em> and checks it with the key loaded at manufacture, so the server must compute exactly that key from the unit id for the unit to accept it. The Node.js program below shows the difference (using the built-in <code>node:crypto</code>):</p>
<pre><code class="language-javascript">// Khoá dùng chung cho cả đội máy vs khoá riêng từng máy dẫn xuất bằng HMAC-SHA256 (node:crypto có sẵn).
import { createHmac, timingSafeEqual } from 'node:crypto';
const hmac = (key, msg) =&gt; createHmac('sha256', key).update(msg).digest();
const hex8 = (b) =&gt; b.toString('hex').slice(0, 16);
const lenh = 'OPEN door-7';
console.log('== Kiểu 1: cả đội dùng MỘT khoá nằm trong firmware ==');
const KHOA_CHUNG = 'DEMO-shared-key-in-firmware';
const dumpTuMayA = KHOA_CHUNG; // kẻ đổ firmware của máy A đọc được khoá này
const veGia = hmac(dumpTuMayA, lenh);
console.log('Chữ ký giả (làm từ khoá lấy ở máy A):', hex8(veGia));
console.log('Máy B (cùng khoá chung) kiểm:', timingSafeEqual(veGia, hmac(KHOA_CHUNG, lenh)) ? 'CHẤP NHẬN -&gt; cả đội thất thủ' : 'từ chối');
console.log('&#92;n== Kiểu 2: khoá riêng = HMAC(khoá_gốc_trên_server, mã_máy) ==');
const GOC = 'DEMO-master-only-on-server'; // KHÔNG bao giờ nằm trong firmware
const khoaMay = (id) =&gt; hmac(GOC, id);      // nhà máy nạp khoá này vào đúng máy có mã đó
const khoaA = khoaMay('dev-0001'), khoaB = khoaMay('dev-0002'); // khoaB: khoá nhà máy nạp vào máy B
console.log('Khoá máy A:', hex8(khoaA), '| khoá máy B:', hex8(khoaB));
const veGiaA = hmac(khoaA, lenh);  // kẻ có khoá máy A cố mở máy B
const serverTinhChoB = hmac(khoaMay('dev-0002'), lenh);
console.log('Máy B kiểm chữ ký làm bằng khoá máy A:', timingSafeEqual(veGiaA, serverTinhChoB) ? 'chấp nhận' : 'TỪ CHỐI -&gt; mất một máy, không mất cả đội');
// Server không lưu khoá của B: nó tính lại từ mã máy. Máy B ký/kiểm lệnh bằng khoá đã nạp trong chính nó,
// nên hai khoá này (tính ở hai nơi, hai thời điểm) phải giống hệt nhau thì lệnh server ký mới được máy B chấp nhận.
const khoaServerTinhLai = khoaMay('dev-0002');
console.log('Khoá B do nhà máy nạp vs khoá server tính lại từ mã máy:', timingSafeEqual(khoaB, khoaServerTinhLai) ? 'khớp (server không cần lưu)' : 'lệch');
const lenhTuServer = hmac(khoaServerTinhLai, lenh);
console.log('Máy B kiểm lệnh do server ký bằng khoá tính lại:', timingSafeEqual(lenhTuServer, hmac(khoaB, lenh)) ? 'CHẤP NHẬN' : 'từ chối');</code></pre>
<pre><code class="language-bash">node 04-khoa-rieng-tung-may.mjs</code></pre>
<div class="out">== Kiểu 1: cả đội dùng MỘT khoá nằm trong firmware ==
Chữ ký giả (làm từ khoá lấy ở máy A): 2e0ee46009a8c230
Máy B (cùng khoá chung) kiểm: CHẤP NHẬN -&gt; cả đội thất thủ

== Kiểu 2: khoá riêng = HMAC(khoá_gốc_trên_server, mã_máy) ==
Khoá máy A: b019d98a06615654 | khoá máy B: 2097f7740c54bcb1
Máy B kiểm chữ ký làm bằng khoá máy A: TỪ CHỐI -&gt; mất một máy, không mất cả đội
Khoá B do nhà máy nạp vs khoá server tính lại từ mã máy: khớp (server không cần lưu)
Máy B kiểm lệnh do server ký bằng khoá tính lại: CHẤP NHẬN</div>
<p><strong>Reading the result.</strong> Style 1: a key taken from one unit opens another, "the whole fleet falls". Style 2: unit A's key does not open unit B. The attacker can still break the <em>one</em> unit in front of them, but cannot multiply it into the fleet. The last two lines compare <code>khoaMay('dev-0002')</code> computed in two places: one copy is the key the factory loaded into unit B, the other is the key the server recomputes when it needs to sign a command. When the two match, unit B accepts the command the server signed, and the server never stored any key. This is also only a model: how to exchange keys safely in production, with TLS and per-unit certificates, is taught in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">14.2</a>; keeping keys in read-protected storage with eFuses is in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>. For the cryptography foundations see the <a href="/courses/applied-cryptography">Applied Cryptography course</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "encrypting" the key with XOR or base64 and keeping it in the firmware.</strong> Base64 is just another way of writing the bytes, not encryption; XOR with a constant puts that constant right in the code. Whoever dumps the firmware reads the constant together with the key. A secret the device must unlock by itself can be unlocked by whoever holds the device. Avoid it: do not hide it, <em>do not store it</em>; or use hardware that protects keys (lesson 14.3).</p></div>
<div class="callout warn"><p><strong>The same lesson as GitHub.</strong> Pasting an API key and Wi-Fi password into a sketch and pushing it to a public GitHub repository is the identical mistake, and bots scan public repositories looking for exactly those strings (IOT102 10.1 warned about this). The habit is the same as on the web: keep secrets in a separate file excluded from the repository (like <code>secrets.h</code> or <code>.env</code>) and see the OWASP secrets-management guide in the sources at the end.</p></div>

<h3>4. Defending: fewer doors, stronger doors, and slowing down whoever keeps trying</h3>
<p>The three sections above give a priority order. Real situation: your group builds the IOT102 "PIN door lock" project and takes the demo to class.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Fewer doors</div><div class="lz-nsub">Turn off services, ports and consoles you do not use. Every spare port is one more thing to be probed.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">No shared password</div><div class="lz-nsub">A separate key/password per unit, from the factory; or make the user set one.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No secrets in the file</div><div class="lz-nsub">No PIN, no shared key in the code; no secrets printed to the log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Slow the guesser down</div><div class="lz-nsub">Limit wrong tries with growing lockouts; compare in constant time.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lock the physical ports</div><div class="lz-nsub">Flash read protection, debug lock at the factory (14.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Be patchable</div><div class="lz-nsub">Signed OTA updates (11.5, 14.3): every flaw is discovered one day.</div></div></div>
</div>
<p>Step 4 is the one you can do right in code. The program below runs two parts. <strong>Part 1</strong> compares two ways to check a PIN: <em>early exit</em> (stop at the first wrong character) and <em>constant time</em> (always walk everything before deciding, accumulating differences with <code>|=</code> and <code>^</code>). Early exit makes the number of steps <em>depend on how many leading digits are right</em>, so measuring time or current can "leak" the PIN one digit at a time. Here we count steps instead of measuring time, so the result is certain. Syntax: <code>d |= (a[i] ^ b[i])</code> accumulates every difference: <code>^</code> (XOR) gives 0 when two bytes are equal, and <code>|=</code> keeps <code>d</code> non-zero once any difference appears. <strong>Part 2</strong> computes <strong>growing lockouts</strong>: from the 3rd wrong try wait 1 s, then 2 s, 4 s… up to 60 s.</p>
<pre><code class="language-c">// (1) So sánh PIN: thoát sớm vs thời gian không đổi (đếm số bước, không đo giờ).
// (2) Khoá tạm tăng dần sau lần sai: bao lâu để thử hết 10000 PIN 4 chữ số?
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;
static int so_thoat_som(const char *a, const char *b, int *buoc) { *buoc = 0; for (int i = 0; a[i] || b[i]; i++) { (*buoc)++; if (a[i] != b[i]) return 0; } return 1; }
static int so_khong_doi(const char *a, const char *b, int *buoc) { uint8_t d = 0; *buoc = 0; for (int i = 0; i &lt; 4; i++) { (*buoc)++; d |= (uint8_t)(a[i] ^ b[i]); } return d == 0; }
// HÀM NÀY GIỐNG HỆT hàm trong sketch Wokwi ở mục 🔌
static uint32_t lockout_ms(uint8_t fails) {
  if (fails &lt; 3) return 0;
  uint8_t s = (uint8_t)(fails - 3); if (s &gt; 6) s = 6;
  uint32_t d = 1000UL &lt;&lt; s;
  return d &gt; 60000UL ? 60000UL : d;
}
int main(void) {
  const char *pin = "4821"; const char *thu[] = {"0000", "4000", "4800", "4820", "4821"};
  printf("== So sánh PIN thật = %s ==&#92;n", pin);
  printf("%-6s %-22s %-22s&#92;n", "thử", "thoát sớm (bước)", "không đổi (bước)");
  for (int i = 0; i &lt; 5; i++) { int b1, b2; so_thoat_som(thu[i], pin, &amp;b1); so_khong_doi(thu[i], pin, &amp;b2); printf("%-6s %-22d %-22d&#92;n", thu[i], b1, b2); }
  printf("&#92;n== Khoá tạm sau lần sai thứ n ==&#92;n");
  for (uint8_t n = 1; n &lt;= 12; n += (n &lt; 4 ? 1 : (n &lt; 9 ? 1 : 3))) printf("sai %2u lần -&gt; chờ %5lu ms&#92;n", n, (unsigned long)lockout_ms(n));
  const double moi_lan_ms = 50.0; // giả định ví dụ: mỗi lần gõ + kiểm mất 50 ms
  double khong = 10000 * moi_lan_ms / 1000.0, co = 0;
  for (uint32_t k = 1; k &lt;= 10000; k++) co += (moi_lan_ms + lockout_ms((uint8_t)(k &gt; 255 ? 255 : k))) / 1000.0;
  printf("&#92;n== Thử hết 10000 PIN (giả định mỗi lần 50 ms, kẻ tấn công không tắt nguồn để xoá bộ đếm) ==&#92;n");
  printf("Không khoá tạm: %.0f giây (= %.1f phút)&#92;n", khong, khong / 60);
  printf("Có khoá tạm   : %.0f giây (= %.1f ngày)&#92;n", co, co / 86400);
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 05-pin-khoa-tam 05-pin-khoa-tam.c -lm
./05-pin-khoa-tam</code></pre>
<div class="out">== So sánh PIN thật = 4821 ==
thử  thoát sớm (bước) không đổi (bước)
0000   1                      4                     
4000   2                      4                     
4800   3                      4                     
4820   4                      4                     
4821   4                      4                     

== Khoá tạm sau lần sai thứ n ==
sai  1 lần -&gt; chờ     0 ms
sai  2 lần -&gt; chờ     0 ms
sai  3 lần -&gt; chờ  1000 ms
sai  4 lần -&gt; chờ  2000 ms
sai  5 lần -&gt; chờ  4000 ms
sai  6 lần -&gt; chờ  8000 ms
sai  7 lần -&gt; chờ 16000 ms
sai  8 lần -&gt; chờ 32000 ms
sai  9 lần -&gt; chờ 60000 ms
sai 12 lần -&gt; chờ 60000 ms

== Thử hết 10000 PIN (giả định mỗi lần 50 ms, kẻ tấn công không tắt nguồn để xoá bộ đếm) ==
Không khoá tạm: 500 giây (= 8.3 phút)
Có khoá tạm   : 600083 giây (= 6.9 ngày)</div>
<p><strong>Reading the result.</strong> The "early exit" column grows 1, 2, 3, 4 as the number of correct leading digits grows (0, 1, 2, 3 digits right), while the "constant" column is always 4. The timing part uses the example assumption "each try takes 50 ms": with no lockout, trying all 10000 four-digit PINs takes only 500 seconds (about 8 minutes); with growing lockouts the figure jumps to about 6.9 days. A 4-digit PIN is still weak, but the lockout turns an 8-minute attack into a week-long one.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — keeping the wrong-try counter in RAM.</strong> If the attacker pulls the power, RAM is wiped, the counter returns to 0 and the lockout is meaningless. Avoid it: store the failure count and lockout time in memory that survives power loss (EEPROM or flash, see <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1</a>); remember EEPROM/flash allows only a limited number of writes, so do not write on every key press (write when the state changes). The sample sketch in 🔌 keeps the counter in RAM for simplicity, and that is the upgrade you make in the practice task.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>Wokwi runs new projects without sign-in: <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">open an Arduino UNO project</a>. You will build a "PIN door lock" that takes commands from the <strong>Serial Monitor</strong> (a text window connected to the chip's TX/RX pins). The lockout and PIN-compare logic is the <em>same code</em> as the C program in section 4 (running on your computer there, on the chip here).</p>
<table>
<thead><tr><th>Part · pin</th><th>Connect to</th></tr></thead>
<tbody>
<tr><td>UNO · pin 8</td><td>220 Ω resistor, other end to green LED · anode (positive leg)</td></tr>
<tr><td>Green LED · cathode</td><td>UNO GND</td></tr>
<tr><td>UNO · pin 9</td><td>220 Ω resistor, other end to red LED · anode (positive leg)</td></tr>
<tr><td>Red LED · cathode</td><td>UNO GND</td></tr>
</tbody>
</table>
<p>The 220 Ω resistor limits the LED current (calculated in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">lesson 2.4</a>); never connect an LED straight to a pin without a resistor. Paste this into <code>sketch.ino</code> (this runs on Wokwi/real board, so there is no real output to copy; the logic matches the demo <code>05-pin-khoa-tam.c</code> above):</p>
{{CODE:cpp:ma/sketch.{ng}.ino}}
<p><strong>You will see</strong> (a description of the expected result on Wokwi, not copied output): (1) Open the Serial Monitor and see the line asking for a PIN. (2) Type <code>4821</code> and Enter: it prints <code>OPEN</code> and the green LED lights for about 1.5 seconds. (3) Type wrong twice: each prints <code>WRONG</code> and <code>wait ms=0</code>. The third, fourth and fifth wrong tries print waits of 1000, 2000 and 4000 ms, and the red LED stays on while waiting. <strong>Typing while the red LED is still on only prints <code>LOCKED</code> and does not count as a try</strong>, so to see every step: after the 3rd wrong try (<code>wait ms=1000</code>) <strong>wait for the red LED to go out (1 second)</strong> before the 4th wrong try (<code>wait ms=2000</code>); wait for it to go out again (2 seconds) before the 5th wrong try (<code>wait ms=4000</code>). (4) Change <code>#define DEBUG_CONSOLE 0</code> to <code>1</code>, run again and type <code>dbg</code>: the "back door" console prints the PIN. That is exactly what must vanish from a release build.</p>
<div class="callout danger"><p><strong>Electrical safety.</strong> A real door lock uses a relay or an electric strike: never connect a relay coil or motor straight to a microcontroller pin (use a transistor or an isolated relay module, see lesson 2.3), and 220 V mains is done only with someone supervising. In this lesson everything is just two LEDs.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Threat modelling from the design stage</strong>: the team draws the data flows and the ports of the product, then asks the four questions from section 0 for each port. It is cheapest before the chip is chosen and the board is drawn.</li>
<li><strong>Separate debug and release builds</strong> with build configuration; before release there is a checklist: console off, no secrets in logs, debug port locked, no default password exists.</li>
<li><strong>Loading keys at manufacture (provisioning)</strong>: the production line loads each unit with its own identity and key, recorded in the factory system, then locks the debug port. Firmware engineers coordinate with the manufacturing team on this step.</li>
<li><strong>Secret scanning in the repository with a tool in continuous integration</strong>, so an accidentally committed key is blocked before it reaches the main branch; also secure-coding standards (such as MISRA C) and code review reduce memory bugs.</li>
<li><strong>Penetration testing and a vulnerability-report channel</strong>: outsiders try to break the product before it ships, and there is a public address for researchers to report flaws, with a plan to release patches.</li>
</ul>
<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Why is one default password for a whole product line dangerous, and how do you design instead?"</strong> Because exposing one unit exposes the line, and automated scanning is cheap (Mirai 2016). Design: a per-unit password/key loaded at manufacture, or force the user to set one on first use; turn off extra services; limit the number of tries; provide remote updates.</li>
<li><strong>"What is the risk of an open UART console on the board?"</strong> Anyone with physical access reads the log (which may contain secrets) and may type commands. To reduce it: no console in release, or a per-unit password; print no secrets; lock debugging; and treat the board as something an attacker can hold.</li>
<li><strong>"Why is using <code>strcmp</code> to compare a PIN/MAC/key a bug?"</strong> Because <code>strcmp</code> exits at the first wrong byte, so the running time reveals how many leading bytes are correct: an attacker guesses one byte at a time instead of the whole string (demo 05 counts steps instead of timing). Use a constant-time comparison (accumulate every difference with XOR then OR, walking the full length) or the cryptographic library's own function (for example <code>timingSafeEqual</code> in Node, <code>CRYPTO_memcmp</code> in OpenSSL, <code>mbedtls_ct_memcmp</code> in Mbed TLS). Note: an optimizing compiler can turn a hand-written loop back into an early-exit one, so prefer the well-tested library function.</li>
<li><strong>"I encrypt the API key with XOR and keep it in the firmware. Is that fine?"</strong> No. If the device can unlock it by itself, whoever holds the device can too. The right direction: a per-unit key derived from a master key kept on the server, or a key held in hardware-protected storage; details in 14.3.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the four code files above with exactly these names (<code>01-mat-khau-mac-dinh.mjs</code>, <code>02-uart-nghe-len.c</code>, <code>03-do-firmware.c</code>, <code>05-pin-khoa-tam.c</code>), run each and compare the output with the lesson.</li>
<li>In <code>01-mat-khau-mac-dinh.mjs</code> change <code>giuMatKhauNhaMay</code> from <code>0.4</code> to <code>0.1</code> and run again: the number of machines taken in scenario A drops clearly. Note the new number.</li>
<li>In <code>02-uart-nghe-len.c</code> delete <code>pass=DEMO-1234</code> from the <code>log</code> string and run again: the password line disappears from the eavesdropped output.</li>
<li>In <code>05-pin-khoa-tam.c</code> change <code>60000UL</code> (two places in the function <code>lockout_ms</code>) to <code>30000UL</code>, run again and compare the number of days to try all 10000 PINs.</li>
<li>Paste the sketch into Wokwi, try all four steps in 🔌, then add code that saves <code>fails</code> to EEPROM (hint: <code>EEPROM.put</code>/<code>EEPROM.get</code>, IOT102 9.1).</li>
</ol><p><strong>Done when:</strong> you can explain why scenarios B and C of demo 01 give 0 machines taken; demo 02 still prints the other lines after you delete the password line; and in Wokwi the third wrong try prints <code>wait ms=1000</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Attack surface</span><span class="v">Every place an outsider can touch the system: network ports, debug pins, update files.</span></div>
<div class="kv"><span class="k">Botnet</span><span class="v">Many captured devices that obey the commands of a single controller.</span></div>
<div class="kv"><span class="k">DDoS (distributed denial of service)</span><span class="v">Many machines send a huge amount of traffic to one target to overload it.</span></div>
<div class="kv"><span class="k">UART 8N1</span><span class="v">Serial frame: 1 START bit (0), 8 data bits low-first, 1 STOP bit (1), no parity.</span></div>
<div class="kv"><span class="k">Entropy</span><span class="v">A measure of how varied a byte sequence is; real keys have high entropy, repetitive machine code lower.</span></div>
<div class="kv"><span class="k">HMAC (hash-based message authentication code)</span><span class="v">A one-way calculation from a key and a message; used to sign commands and to derive per-unit keys.</span></div>
<div class="kv"><span class="k">Provisioning</span><span class="v">The factory step of loading a unique key/certificate into each device.</span></div>
<div class="kv"><span class="k">Lockout</span><span class="v">Forcing a longer wait after each wrong entry to slow down a guesser.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An IoT device's attack surface includes both the network and a hand on the board: remove doors first, then lock the rest.</li>
<li>Mirai 2016 used no clever flaw: it tried default passwords over Telnet, and that was enough to build the botnet behind the Dyn DDoS of 21 October 2016.</li>
<li>UART is a stream of 0/1 levels that is easy to listen to: a debug log with secrets leaks them; an open JTAG/SWD is worse still.</li>
<li>Firmware is a file: every string and key in it can be found with <code>strings</code> and an entropy scan; "encrypting" with XOR/base64 is not protection.</li>
<li>A per-unit key (derived from a master key kept on the server) turns "lose the whole fleet" into "lose one unit".</li>
<li>Growing lockouts, constant-time comparison and a counter kept in persistent storage turn guessing a PIN from minutes into many days.</li>
</ul>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Internet of Things Project</span><span class="lc-sub">The most common IoT weaknesses; read it to learn where attackers usually aim.</span></span>
</a>
<a class="link-card" href="https://www.etsi.org/deliver/etsi_en/303600_303699/303645/02.01.01_60/en_303645v020101p.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">ETSI EN 303 645 V2.1.1 — Cyber Security for Consumer IoT</span><span class="lc-sub">The European standard for consumer devices; see provision 5.1 on banning shared default passwords.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secrets Management Cheat Sheet</span><span class="lc-sub">How to store, rotate and avoid leaking keys and passwords; useful for both web and firmware.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Security (Espressif)</span><span class="lc-sub">Official docs on secure boot and flash encryption for ESP32; preparation for lesson 14.3.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to use the Serial Monitor, add parts and run a sketch in the browser.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.1 · Bảo mật và độ tin cậy thiết bị IoT</span>
<h2>Kẻ tấn công không cần phép thuật: chỉ cần mật khẩu để nguyên, cổng gỡ lỗi để ngỏ và khoá nằm trong firmware</h2>
<p class="lead">Phần lớn thiết bị IoT không bị hack bằng kỹ thuật cao siêu. Chúng bị chiếm vì mật khẩu nhà máy chưa ai đổi, cổng UART vẫn nói chuyện với bất cứ ai cắm dây vào, và khoá bí mật nằm ngay trong tệp firmware ai cũng đọc được. Bài này cho bạn <strong>nhìn thấy từng lỗ hổng đó chạy thật trên máy tính của bạn</strong> (mô hình an toàn, không chạm thiết bị người khác), rồi dạy cách bịt chúng.</p>

<h3>0. Bề mặt tấn công là gì và vì sao thiết bị IoT khác máy chủ web</h3>
<p>↪ <strong>Đã học ở IOT102 10.1 và 10.2:</strong> các mối đe doạ và biện pháp phòng vệ cơ bản (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-de-doa">10.1</a>, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">10.2</a>). Bài này đi sâu hơn: <em>bên trong</em> thiết bị, kẻ tấn công lấy được gì, bằng cách nào, và mỗi lỗ hổng tốn của bạn mấy dòng mã để bịt.</p>
<p><strong>Bề mặt tấn công (attack surface)</strong> là tập hợp mọi chỗ mà người ngoài có thể chạm vào hệ thống của bạn: cổng mạng, cổng nối tiếp, chân gỡ lỗi, tệp cập nhật, ứng dụng điện thoại. <strong>Liên tưởng đời thường:</strong> căn nhà có bao nhiêu cửa chính, cửa sổ, cửa sau, ô thông gió thì có bấy nhiêu chỗ kẻ trộm thử nạy. Muốn nhà an toàn hơn, bạn có hai cách: <em>khoá chắc từng cửa</em> và <em>bớt cửa đi</em>. Cách thứ hai thường rẻ hơn và hiệu quả hơn.</p>
<p>Web của bạn trên VPS (Next.js, Express, PostgreSQL) nằm trong một phòng máy khoá cửa, kẻ tấn công chỉ chạm tới qua mạng. Thiết bị IoT thì khác ở ba điểm:</p>
<table>
<thead><tr><th>Khác biệt</th><th>Máy chủ web trên VPS</th><th>Thiết bị IoT ngoài hiện trường</th></tr></thead>
<tbody>
<tr><td>Ai chạm vào được</td><td>Chỉ qua mạng; phần cứng nằm trong nhà cung cấp</td><td>Qua mạng <strong>và cả bằng tay</strong>: mở vỏ, cắm dây, hàn chân</td></tr>
<tr><td>Số lượng giống hệt nhau</td><td>Một vài máy</td><td>Hàng nghìn đến hàng triệu máy cùng một firmware: một lỗ hổng là cả đội</td></tr>
<tr><td>Vá lỗi</td><td>SSH vào, cập nhật trong vài phút</td><td>Cần cơ chế cập nhật từ xa; nhiều máy không có, hoặc người dùng không bao giờ cập nhật (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">bài 11.5</a>)</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vật lý (chạm bằng tay)</span><span class="lz-v">UART, JTAG/SWD, chip flash bị đọc trực tiếp. Bài này: mục 2 và 3.</span></div>
<div class="lz-layer"><span class="lz-k">Mạng nội bộ / Internet</span><span class="lz-v">Cổng mở (telnet, web quản trị), mật khẩu mặc định. Bài này: mục 1. TLS ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">14.2</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Firmware</span><span class="lz-v">Khoá, mật khẩu và PIN nằm ngay trong tệp. Bài này: mục 3. Chữ ký firmware ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Cloud và ứng dụng</span><span class="lz-v">API không xác thực, token lộ trên GitHub. Nối với <a href="/courses/web-security">khoá Bảo mật web</a>.</span></div>
</div>
<div class="callout danger"><p><strong>Chỉ thử trên đồ của mình.</strong> Mọi demo trong bài chạy trên máy bạn, với thiết bị <em>giả trong bộ nhớ</em>. Quét hay thử mật khẩu vào camera, router, thiết bị của người khác, kể cả "chỉ để thử", là vi phạm pháp luật. Muốn tập tấn công thật, hãy dùng thiết bị bạn sở hữu, trong mạng riêng, hoặc phòng lab/CTF (cuộc thi bảo mật) có người cho phép.</p></div>
<p><strong>Mô hình đe doạ trong 4 câu hỏi</strong> (nhắc lại từ IOT102): Tôi đang bảo vệ cái gì? Ai có thể tấn công (hàng xóm tò mò, bot tự động, kẻ trộm có tay nghề)? Họ chạm được tới đâu? Nếu họ thắng thì chuyện gì xảy ra? Hãy mang bốn câu này theo suốt bài.</p>

<h3>1. Mirai 2016: không có kỹ thuật nào, chỉ có chìa khoá để dưới thảm</h3>
<p><strong>Sự việc (có thật).</strong> Năm 2016, mã độc <strong>Mirai</strong> lây qua các thiết bị IoT như camera và đầu ghi hình, bằng cách đăng nhập <strong>Telnet</strong> (cổng quản trị từ xa, dữ liệu đi dạng chữ trần) với mật khẩu mặc định. Hàng loạt thiết bị bị chiếm hợp thành một mạng máy bị điều khiển (<strong>botnet</strong>, mạng máy "zombie"), và ngày <strong>21/10/2016</strong> mạng này dùng để tấn công <strong>DDoS</strong> (làm quá tải bằng lượng truy cập khổng lồ) vào nhà cung cấp DNS tên là Dyn, khiến nhiều trang lớn khó truy cập. Theo bài IOT102 10.1, mã độc thử một danh sách khoảng 60 cặp tên đăng nhập/mật khẩu mặc định. Đáng nói là <strong>không có lỗ hổng cao siêu nào</strong>: chủ nhân thiết bị chưa đổi mật khẩu nhà máy, và nhà sản xuất cũng không bắt họ đổi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét</span><span class="lz-d">Chương trình dò các địa chỉ trên Internet, tìm máy có cổng quản trị từ xa mở.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử mật khẩu mặc định</span><span class="lz-d">Thử một danh sách ngắn các cặp tên/mật khẩu nhà máy hay gặp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cấy mã độc</span><span class="lz-d">Đăng nhập được thì thiết bị trở thành một "binh lính" mới; chủ nhân thường không hề hay biết.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lại quét tiếp</span><span class="lz-d">Mỗi máy mới đi tìm máy khác: mạng lớn dần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đồng loạt tấn công</span><span class="lz-d">Kẻ điều khiển ra lệnh một lần, cả mạng cùng gửi dữ liệu vào một mục tiêu.</span></div>
</div>
<p><strong>Liên tưởng:</strong> một khu chung cư mà cả trăm căn đều để chìa khoá dưới thảm trước cửa, và tên trộm chỉ việc đi dọc hành lang lật thảm. Bạn không cần thiên tài để làm điều đó, chỉ cần kiên nhẫn và một cái máy tính.</p>

<h3>Chạy thử từng bước: mô hình "kẻ quét" trong bộ nhớ</h3>
<p>Ta không thể (và không nên) quét thật. Thay vào đó, ta dựng <strong>một đội 1000 thiết bị giả trong bộ nhớ</strong> và cho một "kẻ quét" giả thử 6 cặp mật khẩu mặc định. Cả ba kịch bản cùng chạy trên một chương trình Node.js (cần Node 22 trở lên, không cần cài gói nào):</p>
<pre><code class="language-javascript">// Mô hình trong bộ nhớ: KHÔNG chạm mạng, KHÔNG có thiết bị thật.
// Câu hỏi: nếu kẻ quét chỉ thử một danh sách ngắn mật khẩu mặc định, bao nhiêu thiết bị "thất thủ"?
// Các tỉ lệ dưới đây là GIẢ ĐỊNH VÍ DỤ để so sánh kịch bản, không phải số liệu thực tế.
function mulberry32(a) { return () =&gt; { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a); t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t; return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296; }; }
const rnd = mulberry32(2016);
const DEFAULTS = [['admin', 'admin'], ['root', '12345'], ['root', 'root'], ['admin', '1234'], ['user', 'user'], ['admin', 'password']];
const N = 1000;
const GIA_DINH = { moTelnet: 0.5, giuMatKhauNhaMay: 0.4 };
console.log('== Mô hình đội thiết bị (ví dụ) ==');
console.log(&#96;Số thiết bị giả: &#36;{N}; giả định: &#36;{GIA_DINH.moTelnet * 100}% mở cổng quản trị từ xa, &#36;{GIA_DINH.giuMatKhauNhaMay * 100}% chưa đổi mật khẩu nhà máy&#96;);
function taoDoi(kichBan) {
  const doi = [];
  for (let i = 0; i &lt; N; i++) {
    const mo = rnd() &lt; GIA_DINH.moTelnet;
    let cred;
    if (kichBan === 'A') cred = rnd() &lt; GIA_DINH.giuMatKhauNhaMay ? DEFAULTS[Math.floor(rnd() * DEFAULTS.length)] : ['admin', 'k' + Math.floor(rnd() * 1e9).toString(36) + 'Zq'];
    else cred = ['admin', 'u' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(rnd() * 1e12).toString(36)]; // B, C: mỗi máy một mật khẩu ngẫu nhiên
    doi.push({ id: i, moCong: kichBan === 'C' ? false : mo, cred });
  }
  return doi;
}
function quet(doi) {
  let chiem = 0, lan = 0;
  for (const d of doi) {
    if (!d.moCong) continue;
    for (const [u, p] of DEFAULTS) { lan++; if (d.cred[0] === u &amp;&amp; d.cred[1] === p) { chiem++; break; } }
  }
  return { chiem, lan };
}
for (const [k, ten] of [['A', 'A. như hiện trạng: nhiều máy giữ mật khẩu nhà máy chung'], ['B', 'B. mỗi máy một mật khẩu ngẫu nhiên (in trên tem)'], ['C', 'C. đóng cổng quản trị từ xa']]) {
  const r = quet(taoDoi(k));
  console.log(&#96;Kịch bản &#36;{ten}&#92;n   -&gt; bị chiếm &#36;{r.chiem}/&#36;{N} máy sau &#36;{r.lan} lần thử đăng nhập&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-mat-khau-mac-dinh.mjs</code></pre>
<div class="out">== Mô hình đội thiết bị (ví dụ) ==
Số thiết bị giả: 1000; giả định: 50% mở cổng quản trị từ xa, 40% chưa đổi mật khẩu nhà máy
Kịch bản A. như hiện trạng: nhiều máy giữ mật khẩu nhà máy chung
   -&gt; bị chiếm 204/1000 máy sau 2568 lần thử đăng nhập
Kịch bản B. mỗi máy một mật khẩu ngẫu nhiên (in trên tem)
   -&gt; bị chiếm 0/1000 máy sau 3078 lần thử đăng nhập
Kịch bản C. đóng cổng quản trị từ xa
   -&gt; bị chiếm 0/1000 máy sau 0 lần thử đăng nhập</div>
<p><strong>Đọc kết quả.</strong> Hai tỉ lệ ở dòng đầu (50% mở cổng, 40% chưa đổi mật khẩu) là <strong>giả định ví dụ của chương trình</strong>, không phải thống kê thật ngoài đời. Điều đáng học là <em>so sánh giữa ba kịch bản</em>:</p>
<ul>
<li><strong>A</strong>: chỉ với 6 cặp mật khẩu mặc định và vài nghìn lần thử, kẻ quét chiếm được 204 máy. Với chương trình tự động, vài nghìn lần thử gần như không tốn gì.</li>
<li><strong>B</strong>: mỗi máy một mật khẩu ngẫu nhiên in trên tem, kẻ quét thử bao nhiêu lần cũng ra 0 (số lần thử còn tăng vì máy nào cũng phải thử đủ danh sách).</li>
<li><strong>C</strong>: đóng cổng quản trị từ xa: kẻ quét không có gì để thử, 0 lần thử. Đây là cách "bớt cửa".</li>
</ul>
<div class="callout ok"><p><strong>Nếu… thì sao?</strong> Nếu nhà sản xuất chỉ đổi mật khẩu mặc định thành một chuỗi "khó đoán" nhưng <em>giống nhau cho mọi máy</em>, kịch bản A xảy ra y hệt: một người mua một máy, tra ra chuỗi đó, rồi thử cho cả đội. Mật khẩu chung dù dài vẫn là mật khẩu chung.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thiết bị của mình nằm sau router nên an toàn".</strong> Nhiều router tự mở cổng cho thiết bị (UPnP) hoặc người dùng mở cổng để xem camera từ xa; khi đó thiết bị đã lộ ra Internet. Ngay cả khi không, một máy khác trong nhà bị nhiễm vẫn thử mật khẩu mặc định vào mọi thiết bị trong mạng. Cách tránh: đừng giả định "mạng nhà là tin cậy"; đặt mật khẩu riêng cho từng thiết bị và tắt dịch vụ không dùng.</p></div>
<p><strong>Liên hệ với việc bạn đang làm.</strong> Trên VPS của bạn, hãy tự hỏi đúng câu hỏi đó: PostgreSQL có đang lắng nghe ra mọi địa chỉ với mật khẩu yếu không? SSH còn cho đăng nhập bằng mật khẩu không? Thiết bị IoT mắc đúng những lỗi ấy, chỉ khác là chạy trong hộp nhựa. Đọc thêm ở <a href="/courses/network-security">khoá An ninh mạng</a> và <a href="/courses/web-security">khoá Bảo mật web</a>.</p>
<p><strong>Cách phòng, xếp theo thứ tự nên làm:</strong> (1) không có mật khẩu mặc định chung; mỗi máy một mật khẩu ngẫu nhiên nạp lúc sản xuất, hoặc bắt người dùng đặt mật khẩu ở lần dùng đầu và không cho dùng cho đến lúc đặt; (2) tắt mọi dịch vụ không cần (Telnet gần như không bao giờ cần); (3) giới hạn số lần thử (xem mục 4); (4) có cơ chế cập nhật để vá khi có lỗ hổng. Trong <a href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">OWASP IoT Top 10 (bản 2018)</a>, mục I1 là "Weak, Guessable, or Hardcoded Passwords" (mật khẩu yếu, đoán được hoặc cứng trong mã). Chuẩn <a href="https://www.etsi.org/deliver/etsi_en/303600_303699/303645/02.01.01_60/en_303645v020101p.pdf" target="_blank" rel="noopener">ETSI EN 303 645 (V2.1.1) cho thiết bị tiêu dùng</a> có điều khoản <strong>5.1 "No universal default passwords"</strong> (không có mật khẩu mặc định chung), và đó là điều khoản đầu tiên trong mục 5 của chuẩn. Cả hai đã đối chiếu với trang/tệp chính thức.</p>

<h3>2. Cổng gỡ lỗi để ngỏ: UART nói chuyện với bất cứ ai cắm dây vào</h3>
<p>↪ <strong>Đã học:</strong> khung UART ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-1-uart-sau">bài 10.1</a> và cổng gỡ lỗi SWD ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-12-5-go-loi-swd">bài 12.5</a>. Ở đó cổng là <em>công cụ của bạn</em>. Ở đây ta xem nó dưới góc nhìn kẻ tấn công.</p>
<p>Khi làm firmware, bạn để lại cho mình các "cửa sổ nhìn vào trong": chân TX in log, chân gỡ lỗi để nạp và dừng chip. Trên bo mạch thương mại, các chân đó thường vẫn còn, dưới dạng 3 đến 4 điểm hàn hoặc hàng chân không dùng. Kẻ tò mò mở vỏ máy, chạm 3 đầu dây (GND, TX, đôi khi RX) là đọc được mọi dòng chữ thiết bị in ra lúc khởi động. Nếu bản firmware còn một "console" nhận lệnh, họ còn gõ lệnh vào được.</p>
<p><em>Minh hoạ (khi ảnh được gắn): mặt trong của một thiết bị nhà thông minh, bo mạch xanh có một hàng chân nhỏ để trống ở mép, và ba sợi dây đang kẹp vào hàng chân đó.</em> Hàng chân nhỏ ấy là đầu UART hoặc đầu gỡ lỗi mà nhà sản xuất dùng khi lập trình và kiểm tra.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở vỏ</span><span class="lz-d">Mất vài phút với tuốc nơ vít; tem "bảo hành" không ngăn được dòng điện.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm chân</span><span class="lz-d">Đo bằng đồng hồ hoặc nhìn nhãn in trên bo: GND, TX, RX, đôi khi 3V3.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nghe</span><span class="lz-d">Một bộ chuyển USB-UART hoặc logic analyzer (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-4-logic-analyzer">bài 10.4</a>) đọc mức 0/1 thành chữ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc bí mật</span><span class="lz-d">Log khởi động hay in cấu hình, địa chỉ, đôi khi cả mật khẩu Wi-Fi.</span></div>
</div>
<div class="callout danger"><p><strong>An toàn điện khi nối bộ chuyển USB-UART vào thiết bị thật.</strong> Làm sai có thể hỏng chip UART của thiết bị hoặc hỏng bộ chuyển.</p>
<ul>
<li><strong>Chỉ nối GND, TX và RX.</strong> Tuyệt đối <strong>không nối dây VCC/3V3</strong> của bộ chuyển vào bo: thiết bị đã có nguồn riêng, hai nguồn nối chung sẽ đấu nhau và có thể cháy linh kiện.</li>
<li><strong>Chỉnh bộ chuyển về mức logic 3,3 V trước khi nối</strong> (jumper hoặc công tắc trên bộ chuyển). Nhiều chip UART của thiết bị IoT chỉ chịu được 3,3 V; đưa 5 V vào chân RX có thể làm hỏng chip.</li>
<li><strong>Nối chéo:</strong> TX của bộ chuyển vào RX của thiết bị, RX của bộ chuyển vào TX của thiết bị; nối GND chung trước tiên.</li>
<li><strong>Chỉ làm trên thiết bị của chính bạn</strong>, đã rút nguồn khi đang nối dây; mở vỏ và nối vào thiết bị của người khác là vi phạm pháp luật.</li>
</ul></div>

<h3>Bên trong chip: một byte đi qua dây UART thành dãy mức 0 và 1 thế nào</h3>
<p>Chân TX của chip không "biết chữ". Chương trình ghi một byte vào thanh ghi dữ liệu của khối UART (trên ATmega328P là <code>UDR0</code>). Phần cứng UART rồi tự đẩy ra chân TX dãy mức điện áp theo quy ước <strong>8N1</strong> (8 bit dữ liệu, không kiểm chẵn lẻ, 1 bit dừng): đường dây ở trạng thái rảnh là mức <strong>1</strong>; một khung bắt đầu bằng <strong>bit START</strong> (kéo xuống 0), rồi 8 bit dữ liệu <strong>bit thấp đi trước</strong>, rồi <strong>bit STOP</strong> (trả về 1). Mỗi bit kéo dài đúng một khoảng thời gian cố định, nghịch đảo của <strong>baud</strong> (số bit mỗi giây). Máy nghe lén chỉ cần biết baud rate, mà baud rate chỉ có vài giá trị phổ biến để thử (9600, 115200…).</p>
<p>Chương trình C dưới đây dựng đường dây giả bằng mảng 0/1, gửi một đoạn log "quên tắt", rồi chạy bộ giải mã mà kẻ nghe lén dùng: tìm <em>sườn xuống</em> từ 1 sang 0 (đó là bit START), đọc 8 bit kế tiếp, ráp thành byte. (Mã C chuẩn C11, không cần phần cứng; ta mô phỏng đường dây bằng mảng.) Cú pháp cần biết: <code>(c &gt;&gt; i) &amp; 1</code> lấy bit thứ <code>i</code> của <code>c</code> (dịch phải <code>i</code> vị trí rồi giữ lại bit thấp nhất; xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">bài 5.3</a>), còn <code>c |= (uint8_t)(x &lt;&lt; k)</code> bật bit thứ <code>k</code> của <code>c</code> lên nếu <code>x</code> là 1.</p>
<pre><code class="language-c">// Mô phỏng đường dây UART (8N1) bằng mảng mức logic 0/1, rồi "nghe lén" và giải mã lại thành chữ.
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#define MAXBIT 4000
static uint8_t line[MAXBIT]; static int nbit = 0;
static void put(int b) { line[nbit++] = (uint8_t)b; }
static void send_byte(uint8_t c) {          // một khung 8N1
  put(0);                                    // bit START: kéo đường xuống 0
  for (int i = 0; i &lt; 8; i++) put((c &gt;&gt; i) &amp; 1); // 8 bit dữ liệu, bit thấp (LSB) đi trước
  put(1);                                    // bit STOP: trả đường về 1
}
int main(void) {
  const char *log = "boot v1.2&#92;nwifi=Nha_Cuong pass=DEMO-1234&#92;nready&#92;n"; // log gỡ lỗi "quên tắt"
  const double baud = 115200.0;
  printf("== Thời gian của UART 8N1 ==&#92;n");
  printf("1 bit = %.2f us; 1 byte = 10 bit = %.1f us; tối đa %.0f byte/s&#92;n", 1e6 / baud, 10e6 / baud, baud / 10);
  printf("Đổ 1 MiB (1048576 byte) qua dây này mất khoảng %.0f giây&#92;n", 1048576.0 / (baud / 10));
  printf("&#92;n== Một khung: chữ 'W' (0x57) ==&#92;n");
  nbit = 0; send_byte('W');
  for (int i = 0; i &lt; nbit; i++) printf("%d", line[i]);
  printf("   (START=0, rồi 8 bit thấp-&gt;cao, STOP=1)&#92;n");
  nbit = 0;
  for (int i = 0; i &lt; 3; i++) put(1);        // đường rảnh = 1
  for (const char *p = log; *p; p++) { send_byte((uint8_t)*p); put(1); }
  printf("&#92;n== Kẻ nghe lén chỉ cần dây GND + dây TX, %d mẫu thu được ==&#92;n", nbit);
  char out[256]; int n = 0;
  for (int i = 1; i &lt; nbit - 9; ) {          // tìm sườn xuống 1 -&gt; 0 = bit START
    if (line[i - 1] == 1 &amp;&amp; line[i] == 0) {
      uint8_t c = 0;
      for (int k = 0; k &lt; 8; k++) c |= (uint8_t)(line[i + 1 + k] &lt;&lt; k);
      out[n++] = (char)c; i += 10;
    } else i++;
  }
  out[n] = 0;
  printf("%s", out);
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 02-uart-nghe-len 02-uart-nghe-len.c -lm
./02-uart-nghe-len</code></pre>
<div class="out">== Thời gian của UART 8N1 ==
1 bit = 8.68 us; 1 byte = 10 bit = 86.8 us; tối đa 11520 byte/s
Đổ 1 MiB (1048576 byte) qua dây này mất khoảng 91 giây

== Một khung: chữ 'W' (0x57) ==
0111010101   (START=0, rồi 8 bit thấp-&gt;cao, STOP=1)

== Kẻ nghe lén chỉ cần dây GND + dây TX, 509 mẫu thu được ==
boot v1.2
wifi=Nha_Cuong pass=DEMO-1234
ready</div>
<p><strong>Đọc kết quả.</strong> Chữ <code>W</code> (mã 0x57 = 01010111 nhị phân) đi ra là <code>0 11101010 1</code>: START, rồi 8 bit từ thấp lên cao (1,1,1,0,1,0,1,0), rồi STOP. Bộ giải mã ráp lại được cả ba dòng log, trong đó có dòng <code>pass=DEMO-1234</code>. Dòng tính thời gian cho thấy thêm một điều: ở 115200 baud, một byte mất khoảng 86,8 µs, nên đổ cả 1 MiB qua dây này chỉ mất chừng 91 giây (con số ra từ chương trình, với giả định đường dây chạy hết tốc độ). Đó là lý do "đường UART chậm" không phải lá chắn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để log gỡ lỗi chứa bí mật rồi quên tắt khi phát hành.</strong> Trong lúc phát triển, ta <code>Serial.println</code> mọi thứ cho dễ gỡ lỗi: mật khẩu Wi-Fi, token, trạng thái nội bộ. Bản phát hành giữ nguyên những dòng đó, và ai cắm dây vào TX đều đọc được. Cách tránh: chia bản <strong>debug</strong> và bản <strong>release</strong> bằng cờ biên dịch (<code>#if DEBUG_CONSOLE</code>, xem sketch ở mục 🔌); trong bản release không in bí mật, không nhận lệnh từ console; và đừng bao giờ in mật khẩu ra, ngay cả khi đang debug.</p></div>
<table>
<thead><tr><th>Cổng</th><th>Kẻ tấn công làm được gì nếu để ngỏ</th><th>Cách khoá</th></tr></thead>
<tbody>
<tr><td>UART console</td><td>Đọc log; gõ lệnh; đôi khi vào thẳng dòng lệnh quản trị không cần mật khẩu</td><td>Bỏ console khỏi bản release, hoặc bắt mật khẩu riêng từng máy; không in bí mật</td></tr>
<tr><td>Bootloader nạp qua UART</td><td>Công cụ nạp chính thức (ví dụ esptool với ESP32) cũng dùng để <em>đọc ngược</em> bộ nhớ flash nếu chưa bật bảo vệ</td><td>Bật bảo vệ đọc flash và mã hoá flash (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>)</td></tr>
<tr><td>JTAG / SWD</td><td>Dừng CPU, đọc và ghi toàn bộ bộ nhớ: không cần biết mật khẩu nào</td><td>Khoá cổng gỡ lỗi bằng cầu chì/tuỳ chọn của chip khi xuất xưởng; mức khoá "không quay lại" nên chọn có chủ ý (14.3)</td></tr>
<tr><td>Chip flash ngoài (SPI)</td><td>Kẹp kẹp đọc thẳng nội dung firmware, không cần chip chính chạy</td><td>Mã hoá nội dung flash; khoá không nằm cạnh dữ liệu</td></tr>
</tbody>
</table>
<p><strong>Ví dụ cụ thể về "cầu chì/tuỳ chọn của chip".</strong> Chip STM32 có <strong>RDP (Readout Protection, bảo vệ chống đọc ngược)</strong> ở ba mức: mức 0 là không bảo vệ; mức 1 chặn việc đọc flash qua cổng gỡ lỗi (nhưng vẫn có thể hạ về mức 0 bằng cách xoá sạch flash); mức 2 là <strong>không quay lại được</strong>: cổng gỡ lỗi bị tắt vĩnh viễn, nên đặt nhầm trên bo còn cần gỡ lỗi là hỏng đường gỡ lỗi mãi mãi. Chip ESP32 có <strong>eFuse</strong> (cầu chì một lần: đã "đốt" bit nào thì không xoá được) để tắt JTAG và bật bảo vệ đọc flash. Ở bài này bạn chỉ cần nhớ tên và ý nghĩa; cách bật từng mức, thứ tự làm và rủi ro nằm ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>.</p>
<p><strong>Sự việc có thật: Jeep Cherokee 2015.</strong> Hai nhà nghiên cứu bảo mật Charlie Miller và Chris Valasek điều khiển được một chiếc Jeep Cherokee <strong>từ xa</strong> thông qua hệ thống giải trí Uconnect; hãng Fiat Chrysler sau đó thu hồi khoảng 1,4 triệu xe. Bài học liên quan trực tiếp tới mục này: một cổng "chỉ để giải trí" nằm trên mạng và nối với hệ điều khiển xe là một bề mặt tấn công. Khi hai hệ thống có tầm quan trọng khác nhau dùng chung một đường nối, an toàn của hệ yếu nhất quyết định an toàn của cả hai (xe dùng bus CAN, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-10-5-can-1wire">bài 10.5</a>).</p>

<h3>3. Khoá bí mật trong firmware: tệp firmware là một tệp, ai có nó đều đọc được</h3>
<p>Firmware chỉ là một dãy byte nằm trong bộ nhớ flash. Nếu kẻ tấn công lấy được dãy byte đó (qua cổng gỡ lỗi để ngỏ, qua kẹp đọc chip flash, hoặc đơn giản là tải bản cập nhật từ trang của nhà sản xuất) thì <strong>mọi thứ nằm trong đó đều là của họ</strong>: chuỗi chữ, hằng số, khoá. <strong>Liên tưởng:</strong> viết mật khẩu két sắt lên mặt trong nắp của chính chiếc két đó rồi bán két đi hàng loạt.</p>
<p><strong>Kẻ đổ firmware làm gì?</strong> Hai việc rất đơn giản: (1) chạy kiểu lệnh <code>strings</code>, liệt kê mọi chuỗi in được dài từ vài ký tự trở lên; (2) quét tìm vùng byte "trông như ngẫu nhiên" (entropy cao: các byte rất đa dạng), vì khoá mật mã thật là dãy ngẫu nhiên, khác hẳn mã máy lặp lại nhiều. Chương trình C sau dựng một "ảnh flash" đồ chơi 4096 byte (mã giả có cấu trúc, ba chuỗi cấu hình, một khoá ngẫu nhiên 32 byte) và làm đúng hai việc đó:</p>
<p><strong>Entropy tính bằng bit/byte là gì?</strong> Đó là số bit "bất ngờ" trung bình của mỗi byte: dãy toàn một giá trị cho 0 bit/byte; dãy mà mọi giá trị đều có khả năng xuất hiện như nhau cho mức tối đa. Mức tối đa phụ thuộc cỡ cửa sổ đang đo: cửa sổ <strong>32 byte</strong> có tối đa 32 giá trị khác nhau, nên tối đa là log<sub>2</sub>(32) = <strong>5 bit/byte</strong> (đó là lý do thang trong demo dừng ở 5,00). Với dữ liệu thật, người ta dùng cửa sổ lớn hơn (từ 256 byte trở lên) và thang chạy tới tối đa 8 bit/byte. Ngưỡng <strong>4,7</strong> trong demo là ngưỡng do mình chọn cho ảnh đồ chơi này, không phải con số chuẩn.</p>
<pre><code class="language-c">// "Ảnh flash" đồ chơi 4096 byte: phần mã giả (ít đa dạng) + vài chuỗi + một khoá ngẫu nhiên 32 byte.
// Rồi làm đúng việc kẻ đổ firmware làm: (1) tìm chuỗi đọc được, (2) quét vùng "trông như ngẫu nhiên".
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;
#include &lt;stdint.h&gt;
#include &lt;math.h&gt;
#define SZ 4096
static uint8_t img[SZ];
static uint32_t s = 0x1234567u;
static uint8_t rnd8(void) { s ^= s &lt;&lt; 13; s ^= s &gt;&gt; 17; s ^= s &lt;&lt; 5; return (uint8_t)(s &gt;&gt; 11); }
static void chen(int off, const void *p, int n) { memcpy(img + off, p, (size_t)n); }
int main(void) {
  const uint8_t op[8] = {0x0C, 0x94, 0x80, 0xE0, 0x90, 0xE0, 0x08, 0x95}; // "mã máy" giả, lặp lại
  for (int i = 0; i &lt; SZ; i++) img[i] = op[(i + (rnd8() &amp; 1)) &amp; 7];
  const char *c1 = "WIFI_SSID=Nha_Cuong"; const char *c2 = "WIFI_PASS=DEMO-hunter2"; const char *c3 = "API_KEY=sk_demo_NOT_REAL_0001";
  chen(900, c1, (int)strlen(c1) + 1); chen(1000, c2, (int)strlen(c2) + 1); chen(1100, c3, (int)strlen(c3) + 1);
  uint8_t key[32]; for (int i = 0; i &lt; 32; i++) key[i] = rnd8() ^ (uint8_t)(i * 37 + 11);
  chen(2048, key, 32);
  printf("== Bước 1: lệnh 'strings' (chuỗi in được dài từ 8 ký tự) ==&#92;n");
  int start = -1;
  for (int i = 0; i &lt;= SZ; i++) {
    int pr = (i &lt; SZ) &amp;&amp; img[i] &gt;= 32 &amp;&amp; img[i] &lt; 127;
    if (pr &amp;&amp; start &lt; 0) start = i;
    if (!pr &amp;&amp; start &gt;= 0) { if (i - start &gt;= 8) printf("0x%04X: %.*s&#92;n", start, i - start, (char *)img + start); start = -1; }
  }
  printf("&#92;n== Bước 2: quét cửa sổ 32 byte, tìm vùng có entropy cao (tối đa 5.00 bit/byte) ==&#92;n");
  for (int off = 0; off + 32 &lt;= SZ; off += 16) {
    int cnt[256] = {0}; for (int i = 0; i &lt; 32; i++) cnt[img[off + i]]++;
    double h = 0; for (int v = 0; v &lt; 256; v++) if (cnt[v]) { double p = cnt[v] / 32.0; h -= p * log2(p); }
    if (h &gt;= 4.7) printf("offset 0x%04X entropy = %.2f bit/byte  &lt;- nghi là khoá/dữ liệu mã hoá&#92;n", off, h);
  }
  printf("&#92;n(ảnh đồ chơi: mã giả cố ý có entropy thấp; firmware thật không sạch như vậy, nhưng nguyên lý tìm kiếm giống nhau)&#92;n");
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 03-do-firmware 03-do-firmware.c -lm
./03-do-firmware</code></pre>
<div class="out">== Bước 1: lệnh 'strings' (chuỗi in được dài từ 8 ký tự) ==
0x0384: WIFI_SSID=Nha_Cuong
0x03E8: WIFI_PASS=DEMO-hunter2
0x044C: API_KEY=sk_demo_NOT_REAL_0001

== Bước 2: quét cửa sổ 32 byte, tìm vùng có entropy cao (tối đa 5.00 bit/byte) ==
offset 0x0800 entropy = 4.88 bit/byte  &lt;- nghi là khoá/dữ liệu mã hoá

(ảnh đồ chơi: mã giả cố ý có entropy thấp; firmware thật không sạch như vậy, nhưng nguyên lý tìm kiếm giống nhau)</div>
<p><strong>Đọc kết quả.</strong> Bước 1 lôi ra ngay tên Wi-Fi, mật khẩu Wi-Fi và khoá API (toàn là giá trị giả, có chữ DEMO). Bước 2 chỉ ra vùng ở offset <code>0x0800</code> là nơi giấu khoá 32 byte (<code>2048</code> thập phân = <code>0x800</code> thập lục phân). Đây là ảnh đồ chơi nên mã giả cố ý sạch sẽ; firmware thật có "nhiễu" hơn, nhưng nguyên lý tìm kiếm y như vậy và công cụ có sẵn, tự động.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng tệp</span><span class="lz-v">Bản cập nhật tải về, hoặc ảnh đổ từ chip: chuỗi và hằng số đọc được bằng <code>strings</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng phân tích</span><span class="lz-v">Công cụ dịch ngược đưa tên hàm, tham chiếu chuỗi lên màn hình (xem <a href="/courses/reverse-engineering">khoá Dịch ngược</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng suy ra</span><span class="lz-v">Từ khoá chung trong firmware, kẻ tấn công ký được lệnh giả cho <em>mọi</em> máy cùng đời.</span></div>
</div>
<p><strong>Cách đúng: khoá riêng cho từng máy, và khoá gốc không bao giờ nằm trong thiết bị.</strong> Nếu mọi máy dùng cùng một khoá thì lấy được một máy là mất cả đội. Thay vì vậy, nhà máy tạo cho mỗi máy một khoá riêng bằng cách <strong>dẫn xuất</strong>: khoá_máy = HMAC(khoá_gốc, mã_máy). <strong>HMAC</strong> (Hash-based Message Authentication Code, mã xác thực thông điệp dựa trên hàm băm) là phép tính một chiều: biết khoá_máy không suy ra được khoá_gốc. Khoá gốc chỉ nằm trên server (hoặc két phần cứng của nhà máy); server muốn kiểm tra một máy thì tự tính lại khoá của nó từ mã máy, không cần lưu từng khoá. Chiều ngược lại cũng vậy: máy nhận một lệnh do server ký bằng <em>khoá của chính máy đó</em> và kiểm bằng khoá đã được nạp lúc sản xuất, nên server phải tính ra đúng khoá ấy từ mã máy thì máy mới chấp nhận. Chương trình Node.js sau cho thấy khác biệt (dùng <code>node:crypto</code> có sẵn):</p>
<pre><code class="language-javascript">// Khoá dùng chung cho cả đội máy vs khoá riêng từng máy dẫn xuất bằng HMAC-SHA256 (node:crypto có sẵn).
import { createHmac, timingSafeEqual } from 'node:crypto';
const hmac = (key, msg) =&gt; createHmac('sha256', key).update(msg).digest();
const hex8 = (b) =&gt; b.toString('hex').slice(0, 16);
const lenh = 'OPEN door-7';
console.log('== Kiểu 1: cả đội dùng MỘT khoá nằm trong firmware ==');
const KHOA_CHUNG = 'DEMO-shared-key-in-firmware';
const dumpTuMayA = KHOA_CHUNG; // kẻ đổ firmware của máy A đọc được khoá này
const veGia = hmac(dumpTuMayA, lenh);
console.log('Chữ ký giả (làm từ khoá lấy ở máy A):', hex8(veGia));
console.log('Máy B (cùng khoá chung) kiểm:', timingSafeEqual(veGia, hmac(KHOA_CHUNG, lenh)) ? 'CHẤP NHẬN -&gt; cả đội thất thủ' : 'từ chối');
console.log('&#92;n== Kiểu 2: khoá riêng = HMAC(khoá_gốc_trên_server, mã_máy) ==');
const GOC = 'DEMO-master-only-on-server'; // KHÔNG bao giờ nằm trong firmware
const khoaMay = (id) =&gt; hmac(GOC, id);      // nhà máy nạp khoá này vào đúng máy có mã đó
const khoaA = khoaMay('dev-0001'), khoaB = khoaMay('dev-0002'); // khoaB: khoá nhà máy nạp vào máy B
console.log('Khoá máy A:', hex8(khoaA), '| khoá máy B:', hex8(khoaB));
const veGiaA = hmac(khoaA, lenh);  // kẻ có khoá máy A cố mở máy B
const serverTinhChoB = hmac(khoaMay('dev-0002'), lenh);
console.log('Máy B kiểm chữ ký làm bằng khoá máy A:', timingSafeEqual(veGiaA, serverTinhChoB) ? 'chấp nhận' : 'TỪ CHỐI -&gt; mất một máy, không mất cả đội');
// Server không lưu khoá của B: nó tính lại từ mã máy. Máy B ký/kiểm lệnh bằng khoá đã nạp trong chính nó,
// nên hai khoá này (tính ở hai nơi, hai thời điểm) phải giống hệt nhau thì lệnh server ký mới được máy B chấp nhận.
const khoaServerTinhLai = khoaMay('dev-0002');
console.log('Khoá B do nhà máy nạp vs khoá server tính lại từ mã máy:', timingSafeEqual(khoaB, khoaServerTinhLai) ? 'khớp (server không cần lưu)' : 'lệch');
const lenhTuServer = hmac(khoaServerTinhLai, lenh);
console.log('Máy B kiểm lệnh do server ký bằng khoá tính lại:', timingSafeEqual(lenhTuServer, hmac(khoaB, lenh)) ? 'CHẤP NHẬN' : 'từ chối');</code></pre>
<pre><code class="language-bash">node 04-khoa-rieng-tung-may.mjs</code></pre>
<div class="out">== Kiểu 1: cả đội dùng MỘT khoá nằm trong firmware ==
Chữ ký giả (làm từ khoá lấy ở máy A): 2e0ee46009a8c230
Máy B (cùng khoá chung) kiểm: CHẤP NHẬN -&gt; cả đội thất thủ

== Kiểu 2: khoá riêng = HMAC(khoá_gốc_trên_server, mã_máy) ==
Khoá máy A: b019d98a06615654 | khoá máy B: 2097f7740c54bcb1
Máy B kiểm chữ ký làm bằng khoá máy A: TỪ CHỐI -&gt; mất một máy, không mất cả đội
Khoá B do nhà máy nạp vs khoá server tính lại từ mã máy: khớp (server không cần lưu)
Máy B kiểm lệnh do server ký bằng khoá tính lại: CHẤP NHẬN</div>
<p><strong>Đọc kết quả.</strong> Kiểu 1: khoá lấy từ một máy mở được máy khác, "cả đội thất thủ". Kiểu 2: khoá máy A không mở được máy B. Kẻ tấn công vẫn có thể phá <em>một</em> máy trước mặt họ, nhưng không nhân lên thành cả đội. Hai dòng cuối so <code>khoaMay('dev-0002')</code> tính ở hai nơi: một bản là khoá nhà máy đã nạp vào máy B, một bản là khoá server tự tính lại lúc cần ký lệnh. Hai bản khớp thì máy B chấp nhận lệnh do server ký mà server không phải lưu khoá nào. Chữ ký này cũng chỉ là mô hình: cách trao khoá an toàn khi chạy thật, TLS và chứng chỉ riêng từng máy được dạy ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">14.2</a>; lưu khoá vào vùng chống đọc nhờ eFuse ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">14.3</a>. Tìm hiểu nền tảng mật mã ở <a href="/courses/applied-cryptography">khoá Mật mã ứng dụng</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "mã hoá" khoá bằng XOR hay base64 rồi cất trong firmware.</strong> Base64 chỉ là cách viết khác, không phải mã hoá; XOR với một hằng số cũng nằm ngay trong mã. Kẻ đổ firmware đọc hằng số đó cùng lúc với khoá. Một bí mật mà chính thiết bị phải tự giải ra thì kẻ cầm thiết bị cũng giải ra được. Cách tránh: đừng giấu, hãy <em>không để</em>; hoặc dùng phần cứng bảo vệ khoá (bài 14.3).</p></div>
<div class="callout warn"><p><strong>Cùng một bài học với GitHub.</strong> Dán khoá API và mật khẩu Wi-Fi vào sketch rồi đẩy lên GitHub công khai là lỗi y hệt, và có bot quét kho mã công khai chuyên tìm những chuỗi đó (IOT102 10.1 đã cảnh báo). Cùng một thói quen với web: giữ bí mật trong tệp riêng bị loại khỏi kho mã (như <code>secrets.h</code>, <code>.env</code>), và xem trang hướng dẫn quản lý bí mật của OWASP trong phần nguồn học cuối bài.</p></div>

<h3>4. Phòng thế nào: ít cửa, cửa chắc, và kẻ thử nhiều thì bị chậm lại</h3>
<p>Từ ba mục trước ta rút ra thứ tự ưu tiên. Ví dụ tình huống thật: nhóm bạn làm đồ án IOT102 "khoá cửa bằng PIN" rồi mang demo lên trường.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bớt cửa</div><div class="lz-nsub">Tắt dịch vụ, cổng và console không cần dùng. Mỗi cổng thừa là thêm một chỗ để bị thử.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Không mật khẩu chung</div><div class="lz-nsub">Mỗi máy một khoá/mật khẩu riêng, lấy từ nhà máy; hoặc bắt người dùng tự đặt.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không bí mật trong tệp</div><div class="lz-nsub">Không PIN, không khoá chung trong mã; không in bí mật ra log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Làm chậm kẻ thử</div><div class="lz-nsub">Giới hạn số lần sai bằng khoá tạm tăng dần; so sánh thời gian không đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Khoá cổng vật lý</div><div class="lz-nsub">Bảo vệ đọc flash, khoá gỡ lỗi khi xuất xưởng (14.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Vá được</div><div class="lz-nsub">Cập nhật OTA có ký (11.5, 14.3): lỗ hổng nào cũng có ngày bị phát hiện.</div></div></div>
</div>
<p>Bước 4 là bước bạn làm được ngay trong mã. Chương trình dưới đây chạy hai phần. <strong>Phần 1</strong> so sánh hai cách kiểm PIN: <em>thoát sớm</em> (dừng ở ký tự sai đầu tiên) và <em>thời gian không đổi</em> (luôn duyệt đủ rồi mới kết luận, gộp sai lệch bằng <code>|=</code> và <code>^</code>). Cách thoát sớm làm số bước <em>phụ thuộc vào số chữ số đúng liên tiếp</em>, nên đo thời gian hoặc dòng điện có thể "rỉ" thông tin từng chữ số một. Ở đây ta đếm số bước thay vì đo giờ, để kết quả chắc chắn. Cú pháp: <code>d |= (a[i] ^ b[i])</code> cộng dồn mọi khác biệt: <code>^</code> (XOR) cho 0 khi hai byte bằng nhau, và <code>|=</code> giữ cho <code>d</code> khác 0 một khi có bất kỳ sai khác. <strong>Phần 2</strong> tính <strong>khoá tạm tăng dần</strong>: sai từ lần thứ 3 thì chờ 1 s, rồi 2 s, 4 s… tối đa 60 s.</p>
<pre><code class="language-c">// (1) So sánh PIN: thoát sớm vs thời gian không đổi (đếm số bước, không đo giờ).
// (2) Khoá tạm tăng dần sau lần sai: bao lâu để thử hết 10000 PIN 4 chữ số?
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;
static int so_thoat_som(const char *a, const char *b, int *buoc) { *buoc = 0; for (int i = 0; a[i] || b[i]; i++) { (*buoc)++; if (a[i] != b[i]) return 0; } return 1; }
static int so_khong_doi(const char *a, const char *b, int *buoc) { uint8_t d = 0; *buoc = 0; for (int i = 0; i &lt; 4; i++) { (*buoc)++; d |= (uint8_t)(a[i] ^ b[i]); } return d == 0; }
// HÀM NÀY GIỐNG HỆT hàm trong sketch Wokwi ở mục 🔌
static uint32_t lockout_ms(uint8_t fails) {
  if (fails &lt; 3) return 0;
  uint8_t s = (uint8_t)(fails - 3); if (s &gt; 6) s = 6;
  uint32_t d = 1000UL &lt;&lt; s;
  return d &gt; 60000UL ? 60000UL : d;
}
int main(void) {
  const char *pin = "4821"; const char *thu[] = {"0000", "4000", "4800", "4820", "4821"};
  printf("== So sánh PIN thật = %s ==&#92;n", pin);
  printf("%-6s %-22s %-22s&#92;n", "thử", "thoát sớm (bước)", "không đổi (bước)");
  for (int i = 0; i &lt; 5; i++) { int b1, b2; so_thoat_som(thu[i], pin, &amp;b1); so_khong_doi(thu[i], pin, &amp;b2); printf("%-6s %-22d %-22d&#92;n", thu[i], b1, b2); }
  printf("&#92;n== Khoá tạm sau lần sai thứ n ==&#92;n");
  for (uint8_t n = 1; n &lt;= 12; n += (n &lt; 4 ? 1 : (n &lt; 9 ? 1 : 3))) printf("sai %2u lần -&gt; chờ %5lu ms&#92;n", n, (unsigned long)lockout_ms(n));
  const double moi_lan_ms = 50.0; // giả định ví dụ: mỗi lần gõ + kiểm mất 50 ms
  double khong = 10000 * moi_lan_ms / 1000.0, co = 0;
  for (uint32_t k = 1; k &lt;= 10000; k++) co += (moi_lan_ms + lockout_ms((uint8_t)(k &gt; 255 ? 255 : k))) / 1000.0;
  printf("&#92;n== Thử hết 10000 PIN (giả định mỗi lần 50 ms, kẻ tấn công không tắt nguồn để xoá bộ đếm) ==&#92;n");
  printf("Không khoá tạm: %.0f giây (= %.1f phút)&#92;n", khong, khong / 60);
  printf("Có khoá tạm   : %.0f giây (= %.1f ngày)&#92;n", co, co / 86400);
  return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 05-pin-khoa-tam 05-pin-khoa-tam.c -lm
./05-pin-khoa-tam</code></pre>
<div class="out">== So sánh PIN thật = 4821 ==
thử  thoát sớm (bước) không đổi (bước)
0000   1                      4                     
4000   2                      4                     
4800   3                      4                     
4820   4                      4                     
4821   4                      4                     

== Khoá tạm sau lần sai thứ n ==
sai  1 lần -&gt; chờ     0 ms
sai  2 lần -&gt; chờ     0 ms
sai  3 lần -&gt; chờ  1000 ms
sai  4 lần -&gt; chờ  2000 ms
sai  5 lần -&gt; chờ  4000 ms
sai  6 lần -&gt; chờ  8000 ms
sai  7 lần -&gt; chờ 16000 ms
sai  8 lần -&gt; chờ 32000 ms
sai  9 lần -&gt; chờ 60000 ms
sai 12 lần -&gt; chờ 60000 ms

== Thử hết 10000 PIN (giả định mỗi lần 50 ms, kẻ tấn công không tắt nguồn để xoá bộ đếm) ==
Không khoá tạm: 500 giây (= 8.3 phút)
Có khoá tạm   : 600083 giây (= 6.9 ngày)</div>
<p><strong>Đọc kết quả.</strong> Cột "thoát sớm" tăng dần 1, 2, 3, 4 khi số chữ số đúng liên tiếp tăng (0, 1, 2, 3 chữ số đúng), còn cột "không đổi" luôn bằng 4. Phần tính thời gian dùng giả định ví dụ "mỗi lần thử mất 50 ms": nếu không có khoá tạm, thử hết 10000 PIN 4 chữ số chỉ mất 500 giây (khoảng 8 phút); có khoá tạm tăng dần, con số vọt lên khoảng 6,9 ngày. Mã PIN 4 số vẫn yếu, nhưng khoá tạm biến một cuộc tấn công 8 phút thành cả tuần.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bộ đếm số lần sai nằm trong RAM.</strong> Nếu kẻ tấn công rút nguồn, RAM xoá, bộ đếm về 0 và khoá tạm vô nghĩa. Cách tránh: lưu số lần sai và thời điểm khoá vào bộ nhớ không mất khi mất điện (EEPROM hoặc flash, xem <a href="/courses/internet-of-things/learn?lessonSlug=iot102-eeprom">IOT102 9.1</a>); nhớ rằng EEPROM/flash chỉ ghi được số lần giới hạn nên đừng ghi mỗi lần bấm (ghi khi đổi trạng thái). Mẫu sketch ở 🔌 để bộ đếm trong RAM cho đơn giản, và đó là điểm bạn nâng cấp ở bài thực hành.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Wokwi chạy dự án mới không cần đăng nhập: <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">mở một dự án Arduino UNO</a>. Bạn sẽ làm một "khoá cửa PIN" nhận lệnh từ <strong>Serial Monitor</strong> (cửa sổ chữ nối với chân TX/RX của chip). Logic khoá tạm và so sánh PIN <em>cùng mã</em> với chương trình C ở mục 4 (chạy ở đây trên máy, ở kia trên chip).</p>
<table>
<thead><tr><th>Linh kiện · chân</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>UNO · chân 8</td><td>Điện trở 220 Ω, đầu kia vào LED xanh · chân dương (anode)</td></tr>
<tr><td>LED xanh · chân âm (cathode)</td><td>UNO GND</td></tr>
<tr><td>UNO · chân 9</td><td>Điện trở 220 Ω, đầu kia vào LED đỏ · chân dương (anode)</td></tr>
<tr><td>LED đỏ · chân âm (cathode)</td><td>UNO GND</td></tr>
</tbody>
</table>
<p>Điện trở 220 Ω hạn dòng cho LED (cách tính ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-4-diode-led">bài 2.4</a>); không bao giờ nối LED thẳng vào chân mà không có điện trở. Dán mã sau vào <code>sketch.ino</code> (đoạn này chạy trên Wokwi/board thật, không có output thật để chép; logic giống demo <code>05-pin-khoa-tam.c</code> ở trên):</p>
{{CODE:cpp:ma/sketch.{ng}.ino}}
<p><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi khi chạy trên Wokwi, không phải output đã chép): (1) Mở Serial Monitor, thấy dòng hướng dẫn nhập PIN. (2) Gõ <code>4821</code> rồi Enter: in <code>OPEN</code>, đèn xanh sáng khoảng 1,5 giây. (3) Gõ sai hai lần: mỗi lần in <code>WRONG</code> và <code>wait ms=0</code>. Lần sai thứ ba, thứ tư, thứ năm in lần lượt chờ 1000, 2000, 4000 ms, và đèn đỏ sáng trong lúc chờ. <strong>Gõ thêm trong lúc đèn đỏ còn sáng chỉ nhận <code>LOCKED</code> và không tính là một lần thử</strong>, nên để thấy đủ các mốc: sau lần sai thứ 3 (<code>wait ms=1000</code>) hãy <strong>đợi đèn đỏ tắt (1 giây)</strong> rồi mới gõ sai lần thứ 4 (<code>wait ms=2000</code>); lại đợi đèn đỏ tắt (2 giây) rồi gõ sai lần thứ 5 (<code>wait ms=4000</code>). (4) Đổi <code>#define DEBUG_CONSOLE 0</code> thành <code>1</code>, chạy lại và gõ <code>dbg</code>: console "cửa hậu" in ra PIN. Đây chính là thứ phải biến mất khỏi bản phát hành.</p>
<div class="callout danger"><p><strong>An toàn điện.</strong> Khoá cửa thật dùng relay hoặc chốt điện: không nối cuộn relay/động cơ thẳng vào chân vi điều khiển (cần transistor/module relay có cách ly, xem bài 2.3), và điện lưới 220 V chỉ làm khi có người hướng dẫn. Trong bài này mọi thứ chỉ là hai LED.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mô hình đe doạ ngay từ thiết kế</strong>: nhóm vẽ sơ đồ các luồng dữ liệu và các cổng của sản phẩm, rồi hỏi bốn câu ở mục 0 cho từng cổng. Việc này rẻ nhất khi làm trước khi chọn chip và vẽ bo mạch.</li>
<li><strong>Tách bản debug và release</strong> bằng cấu hình biên dịch; trước khi phát hành có danh sách kiểm: console tắt, không bí mật trong log, cổng gỡ lỗi khoá, mật khẩu mặc định không tồn tại.</li>
<li><strong>Nạp khoá lúc sản xuất (provisioning)</strong>: dây chuyền nạp cho mỗi máy một danh tính và khoá riêng, ghi lại trong hệ thống nhà máy; sau đó khoá cổng gỡ lỗi. Đây là bước người viết firmware phối hợp với nhóm sản xuất.</li>
<li><strong>Quét bí mật trong kho mã bằng công cụ trong quy trình tích hợp liên tục</strong>, để một khoá lỡ commit bị chặn trước khi vào nhánh chính; đồng thời chuẩn lập trình an toàn (như MISRA C) và review mã giúp giảm lỗi bộ nhớ.</li>
<li><strong>Kiểm thử xâm nhập (pen test) và nhận báo cáo lỗ hổng</strong>: có người ngoài thử phá sản phẩm trước khi bán, và có địa chỉ công khai để nhà nghiên cứu báo lỗi, kèm kế hoạch phát hành bản vá.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao mật khẩu mặc định chung cho cả dòng sản phẩm nguy hiểm, và bạn thiết kế thế nào?"</strong> Vì lộ một máy là lộ cả dòng, và kẻ quét tự động thử rất rẻ (Mirai 2016). Thiết kế: mỗi máy một mật khẩu/khoá riêng nạp lúc sản xuất, hoặc buộc người dùng đặt khi dùng lần đầu; tắt dịch vụ thừa; giới hạn số lần thử; có cập nhật từ xa.</li>
<li><strong>"UART console bỏ ngỏ trên bo mạch thì rủi ro gì?"</strong> Người có quyền chạm vật lý đọc được log (có thể chứa bí mật) và có thể gõ lệnh. Cách giảm rủi ro: bản release không có console hoặc có mật khẩu riêng, không in bí mật, khoá gỡ lỗi; và coi bo mạch là thứ kẻ tấn công cầm được.</li>
<li><strong>"Vì sao dùng <code>strcmp</code> để so PIN/MAC/khoá là lỗi?"</strong> Vì <code>strcmp</code> thoát ở byte sai đầu tiên, nên thời gian chạy lộ ra số byte đúng liên tiếp: kẻ tấn công đoán từng byte một thay vì cả chuỗi (demo 05 đếm bước thay cho đo giờ). Dùng so sánh thời gian không đổi (gộp mọi khác biệt bằng XOR rồi OR, duyệt đủ độ dài) hoặc hàm có sẵn của thư viện mật mã (ví dụ <code>timingSafeEqual</code> trong Node, <code>CRYPTO_memcmp</code> của OpenSSL, <code>mbedtls_ct_memcmp</code> của Mbed TLS). Lưu ý: trình biên dịch tối ưu có thể biến vòng lặp tự viết thành bản thoát sớm, nên ưu tiên hàm thư viện đã được kiểm chứng.</li>
<li><strong>"Tôi mã hoá khoá API bằng XOR rồi để trong firmware, có ổn không?"</strong> Không. Thiết bị tự giải được thì kẻ có thiết bị cũng giải được. Hướng đúng: khoá riêng từng máy dẫn xuất từ khoá gốc nằm trên server, hoặc khoá lưu trong vùng bảo vệ phần cứng; cách làm chi tiết ở 14.3.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu bốn tệp mã ở trên đúng tên (<code>01-mat-khau-mac-dinh.mjs</code>, <code>02-uart-nghe-len.c</code>, <code>03-do-firmware.c</code>, <code>05-pin-khoa-tam.c</code>), chạy từng cái và so output với bài.</li>
<li>Trong <code>01-mat-khau-mac-dinh.mjs</code> đổi <code>giuMatKhauNhaMay</code> từ <code>0.4</code> thành <code>0.1</code>, chạy lại: số máy bị chiếm ở kịch bản A giảm rõ. Ghi lại con số mới.</li>
<li>Trong <code>02-uart-nghe-len.c</code> xoá chữ <code>pass=DEMO-1234</code> khỏi chuỗi <code>log</code>, chạy lại: dòng mật khẩu biến mất khỏi kết quả nghe lén.</li>
<li>Trong <code>05-pin-khoa-tam.c</code> đổi <code>60000UL</code> (hai chỗ trong hàm <code>lockout_ms</code>) thành <code>30000UL</code>, chạy lại và so số ngày thử hết 10000 PIN.</li>
<li>Dán sketch vào Wokwi, thử đủ bốn bước ở mục 🔌, rồi tự thêm đoạn lưu <code>fails</code> vào EEPROM (gợi ý: <code>EEPROM.put</code>/<code>EEPROM.get</code>, IOT102 9.1).</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được vì sao kịch bản B và C của demo 01 ra 0 máy bị chiếm; demo 02 vẫn in ra đủ các dòng còn lại sau khi bạn xoá dòng mật khẩu; và trong Wokwi, lần sai thứ ba in <code>wait ms=1000</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Attack surface (bề mặt tấn công)</span><span class="v">Mọi chỗ người ngoài chạm được vào hệ thống: cổng mạng, chân gỡ lỗi, tệp cập nhật.</span></div>
<div class="kv"><span class="k">Botnet (mạng máy bị điều khiển)</span><span class="v">Nhiều thiết bị bị chiếm, nghe lệnh chung của một kẻ điều khiển.</span></div>
<div class="kv"><span class="k">DDoS (từ chối dịch vụ phân tán)</span><span class="v">Nhiều máy cùng gửi lượng truy cập khổng lồ vào một đích để làm nó quá tải.</span></div>
<div class="kv"><span class="k">UART 8N1</span><span class="v">Khung nối tiếp: 1 bit START (0), 8 bit dữ liệu thấp-trước, 1 bit STOP (1), không kiểm chẵn lẻ.</span></div>
<div class="kv"><span class="k">Entropy (độ ngẫu nhiên)</span><span class="v">Đo độ đa dạng của dãy byte; khoá thật có entropy cao, mã máy lặp lại có entropy thấp hơn.</span></div>
<div class="kv"><span class="k">HMAC (mã xác thực dựa trên băm)</span><span class="v">Phép tính một chiều từ khoá và thông điệp; dùng để ký lệnh và dẫn xuất khoá riêng từng máy.</span></div>
<div class="kv"><span class="k">Provisioning (nạp danh tính khi sản xuất)</span><span class="v">Bước nhà máy nạp khoá/chứng chỉ riêng vào từng thiết bị.</span></div>
<div class="kv"><span class="k">Lockout (khoá tạm)</span><span class="v">Buộc chờ lâu dần sau mỗi lần nhập sai để làm chậm kẻ đoán mò.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bề mặt tấn công của thiết bị IoT gồm cả mạng lẫn chạm tay: bớt cửa trước, rồi mới khoá cửa còn lại.</li>
<li>Mirai 2016 không dùng lỗ hổng cao siêu: nó thử mật khẩu mặc định qua Telnet, và đủ để nhiều thiết bị hợp thành mạng tấn công DDoS Dyn ngày 21/10/2016.</li>
<li>UART là chuỗi mức 0/1 rất dễ nghe: log gỡ lỗi chứa bí mật là lộ bí mật; JTAG/SWD để ngỏ còn nặng hơn.</li>
<li>Firmware là tệp: mọi chuỗi và khoá trong đó đều đọc được bằng <code>strings</code> và quét entropy; "mã hoá" bằng XOR/base64 không phải bảo vệ.</li>
<li>Khoá riêng từng máy (dẫn xuất từ khoá gốc nằm trên server) biến "mất cả đội" thành "mất một máy".</li>
<li>Khoá tạm tăng dần, so sánh thời gian không đổi và bộ đếm lưu bền biến cuộc đoán PIN từ vài phút thành nhiều ngày.</li>
</ul>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP — Internet of Things Project</span><span class="lc-sub">Danh sách các lỗi IoT hay gặp nhất, đọc để biết kẻ tấn công thường nhắm vào đâu.</span></span>
</a>
<a class="link-card" href="https://www.etsi.org/deliver/etsi_en/303600_303699/303645/02.01.01_60/en_303645v020101p.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">ETSI EN 303 645 V2.1.1 — Cyber Security for Consumer IoT</span><span class="lc-sub">Chuẩn châu Âu cho thiết bị tiêu dùng; xem điều khoản 5.1 về cấm mật khẩu mặc định chung.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secrets Management Cheat Sheet</span><span class="lc-sub">Cách cất, luân chuyển và không làm rò khoá/mật khẩu; dùng được cả cho web lẫn firmware.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Security (Espressif)</span><span class="lc-sub">Tài liệu chính thức về secure boot, mã hoá flash trên ESP32; chuẩn bị cho bài 14.3.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Hướng dẫn dùng Serial Monitor, thêm linh kiện và chạy sketch trên trình duyệt.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.2 — TLS and certificates on a microcontroller|||14.2 — TLS và chứng chỉ trên vi điều khiển",
      slug: "emb-14-2-tls-thiet-bi",
      type: "LESSON",
      isFreePreview: true,
      description: "Xem tận mắt TLS cho MQTT hoạt động ra sao trên thiết bị: bắt tay và kiểm chứng chỉ, ghim chứng chỉ qua các lần gia hạn, và vì sao đồng hồ sai làm TLS hỏng, rồi đưa vào ESP32 trên Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.2 · IoT security and reliability</span>
<h2>TLS only means something when the device knows the right time and knows whom to trust</h2>
<p class="lead">Adding an "S" to the connection does not make a device safe by itself. TLS (Transport Layer Security) protects you only when the device <strong>checks the certificate properly</strong>, <strong>has a correct clock</strong> to know whether the certificate is still valid, and <strong>has enough memory</strong> to run it. This lesson lets you watch each link of that chain run for real on your computer (hand-built certificates, an eavesdropper, an impostor, pinning, a wrong clock), then moves them onto an ESP32 in Wokwi.</p>

<h3>0. Why plain MQTT is a "postcard" and TLS is a "locked envelope"</h3>
<p>↪ <strong>Already learned in IOT102 10.2:</strong> the basic defences, including encrypting the link (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">10.2</a>). This lesson goes deeper: what happens <em>inside</em> TLS, why it breaks easily on a microcontroller, and what the device must check. The previous lesson (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1</a>) covered default passwords and keys in firmware; this one protects what travels <em>on the wire</em>. You met MQTT (the "post office" messaging protocol) in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">lesson 13.1</a>.</p>
<p><strong>Everyday analogy.</strong> Plain MQTT is a <em>postcard</em>: anyone who handles it on the way (the postman, the person sharing the café Wi-Fi) can read it. TLS is a <em>locked envelope</em> together with the <em>recipient's ID card</em>: only the real recipient can open it, and you check that it is the right person before you send anything.</p>
<p><strong>Real situation.</strong> In your team project your ESP32 sends temperature to a broker over dorm or café Wi-Fi. Anyone on the same network who knows how to capture packets can read the topic name, the value, <strong>and the MQTT username and password too</strong> (the CONNECT packet carries them as plain text). If you reuse that password elsewhere, you lose the other place as well.</p>
<p>TLS gives you three different things. Do not mix them up, because most mistakes are in the third:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Confidentiality</span><span class="v">An eavesdropper sees only meaningless bytes. Done with symmetric encryption (AES).</span></div>
<div class="kv"><span class="k">Integrity</span><span class="v">If anyone changes even one bit on the way, the receiver notices. Done with the authentication tag of GCM mode (Galois/Counter Mode: an AES mode that both encrypts and produces a small "tag" the receiver uses to check the data was not altered).</span></div>
<div class="kv"><span class="k">Authentication</span><span class="v">You know you are talking to the right server. Done with certificates and digital signatures. <strong>This is the part devices often skip.</strong></span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Application: MQTT</span><span class="lz-v">CONNECT, PUBLISH, SUBSCRIBE: what lesson 13.1 taught. Nothing changes.</span></div>
<div class="lz-layer"><span class="lz-k">TLS (this lesson)</span><span class="lz-v">Handshake, certificate check, encryption of each "record". Sits between the application and TCP.</span></div>
<div class="lz-layer"><span class="lz-k">TCP</span><span class="lz-v">Delivers bytes completely and in order (see the <a href="/courses/networking-for-developers">Networking for Developers course</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Wi-Fi / Ethernet</span><span class="lz-v">Radio and cable. Anyone nearby can "hear" radio.</span></div>
</div>
<p>Conventional ports: plain MQTT uses <strong>1883</strong>, MQTT over TLS uses <strong>8883</strong> (registered with IANA as "secure-mqtt"). The MQTT packets stay the same; one TLS layer is wrapped beneath them.</p>

<h3>1. Step by step: what does an eavesdropper see on the wire?</h3>
<p>We build, in <em>one</em> Node.js program (Node 22 or newer, no packages, only 127.0.0.1 ports inside your machine): two fake MQTT brokers (one plain, one TLS) and an <strong>eavesdropping proxy</strong> that copies every byte passing through. First create a folder <code>tls-lab</code> and copy in two shared files (<code>mini-ca.mjs</code> is explained in section 3):</p>
<pre><code class="language-javascript">// mqtt-tiny.mjs — MQTT 3.1.1 tối giản (CONNECT có user/pass, CONNACK, PUBLISH QoS 0) chạy trên BẤT KỲ socket nào (net hoặc tls).
export const str = (s) =&gt; { const b = Buffer.from(s, 'utf8'); return Buffer.concat([Buffer.from([b.length &gt;&gt; 8, b.length &amp; 255]), b]); };
const varint = (n) =&gt; { const b = []; do { let d = n % 128; n = Math.floor(n / 128); if (n &gt; 0) d |= 128; b.push(d); } while (n &gt; 0); return Buffer.from(b); };
const pkt = (type, flags, body) =&gt; Buffer.concat([Buffer.from([(type &lt;&lt; 4) | flags]), varint(body.length), body]);
export const connect = (clientId, user, pass) =&gt; pkt(1, 0, Buffer.concat([str('MQTT'), Buffer.from([4, 0xc2, 0, 60]), str(clientId), str(user), str(pass)]));
export const publish = (topic, payload) =&gt; pkt(3, 0, Buffer.concat([str(topic), Buffer.from(payload)]));
export const CONNACK_OK = Buffer.from([0x20, 0x02, 0x00, 0x00]);
export const CONNACK_BAD = Buffer.from([0x20, 0x02, 0x00, 0x05]); // 5 = không được phép
// Broker: gắn vào một socket; gọi onPublish(topic, payload) khi nhận PUBLISH.
export function brokerAttach(sock, { user, pass, onPublish, onLog = () =&gt; {} }) {
  let buf = Buffer.alloc(0), ok = false;
  sock.on('data', (c) =&gt; {
    buf = Buffer.concat([buf, c]);
    while (buf.length &gt;= 2) {
      let mult = 1, n = 0, i = 1, b;
      do { b = buf[i++]; n += (b &amp; 127) * mult; mult *= 128; } while (b &amp; 128 &amp;&amp; i &lt; buf.length);
      if (buf.length &lt; i + n) return;
      const type = buf[0] &gt;&gt; 4, body = buf.subarray(i, i + n); buf = buf.subarray(i + n);
      if (type === 1) {
        let p = 2 + body.readUInt16BE(0) + 4; const rd = () =&gt; { const l = body.readUInt16BE(p); const s = body.toString('utf8', p + 2, p + 2 + l); p += 2 + l; return s; };
        const cid = rd(), u = rd(), pw = rd(); ok = u === user &amp;&amp; pw === pass;
        onLog(&#96;broker: CONNECT từ "&#36;{cid}" ⇒ &#36;{ok ? 'cho vào' : 'từ chối'}&#96;);
        sock.write(ok ? CONNACK_OK : CONNACK_BAD);
      } else if (type === 3 &amp;&amp; ok) {
        const l = body.readUInt16BE(0); onPublish(body.toString('utf8', 2, 2 + l), body.subarray(2 + l).toString('utf8'));
      }
    }
  });
}</code></pre>
<p><code>mqtt-tiny.mjs</code> only rebuilds the structure of MQTT 3.1.1 packets: the first byte is the packet type (1 = CONNECT, 3 = PUBLISH), then the length, then the content. It runs on <em>any</em> socket, including a TLS socket: that is exactly what "TLS wrapped underneath" means. Copy <code>mini-ca.mjs</code> (section 3) into the same folder, then:</p>
<pre><code class="language-javascript">// 02 — kẻ nghe lén trên đường truyền (proxy cục bộ) so sánh MQTT thường (cổng 1883 kiểu) và MQTT qua TLS (8883 kiểu).
import net from 'node:net';
import tls from 'node:tls';
import { makeCert, newKey, DAY } from './mini-ca.mjs';
import { connect, publish, brokerAttach } from './mqtt-tiny.mjs';
const now = Date.now(), ca = newKey(), srv = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: ca.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 365 * DAY, isCA: true });
const leaf = makeCert({ subjectCN: 'broker.demo.local', issuerCN: 'Demo Root CA', pubKey: srv.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 90 * DAY, dns: ['broker.demo.local'], serial: 2 });
const SECRET = 'matkhau-thiet-bi-42';
const got = [];
const onPublish = (t, p) =&gt; got.push(&#96;&#36;{t} = &#36;{p}&#96;);
const BROKER_PLAIN = 18701, PROXY_PLAIN = 18702, BROKER_TLS = 18703, PROXY_TLS = 18704;

// broker thường và broker TLS
const bPlain = net.createServer((s) =&gt; brokerAttach(s, { user: 'dev1', pass: SECRET, onPublish })).listen(BROKER_PLAIN, '127.0.0.1');
const bTls = tls.createServer({ key: srv.privateKey.export({ type: 'pkcs8', format: 'pem' }), cert: leaf.pem }, (s) =&gt; brokerAttach(s, { user: 'dev1', pass: SECRET, onPublish })).listen(BROKER_TLS, '127.0.0.1');

// "kẻ nghe lén": proxy chép mọi byte đi qua rồi chuyển tiếp
function wiretap(listenPort, targetPort, bucket) {
  return net.createServer((c) =&gt; {
    const up = net.connect(targetPort, '127.0.0.1');
    c.on('data', (d) =&gt; { bucket.push(d); up.write(d); }); up.on('data', (d) =&gt; c.write(d));
    c.on('close', () =&gt; up.destroy()); up.on('close', () =&gt; c.destroy()); c.on('error', () =&gt; {}); up.on('error', () =&gt; {});
  }).listen(listenPort, '127.0.0.1');
}
const seenPlain = [], seenTls = [];
const pPlain = wiretap(PROXY_PLAIN, BROKER_PLAIN, seenPlain), pTls = wiretap(PROXY_TLS, BROKER_TLS, seenTls);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
await wait(100);

// thiết bị 1: MQTT thường
await new Promise((res) =&gt; { const s = net.connect(PROXY_PLAIN, '127.0.0.1', () =&gt; { s.write(Buffer.concat([connect('esp32-a', 'dev1', SECRET), publish('nha/phong-khach/nhiet-do', '27.5')])); setTimeout(() =&gt; { s.end(); res(); }, 200); }); });
// thiết bị 2: MQTT qua TLS, tin cậy CA gốc
await new Promise((res) =&gt; { const s = tls.connect({ port: PROXY_TLS, host: '127.0.0.1', servername: 'broker.demo.local', ca: root.pem }, () =&gt; { s.write(Buffer.concat([connect('esp32-b', 'dev1', SECRET), publish('nha/phong-khach/nhiet-do', '27.5')])); setTimeout(() =&gt; { s.end(); res(); }, 200); }); s.on('error', (e) =&gt; { console.log('lỗi', e.code); res(); }); });

const p = Buffer.concat(seenPlain), t = Buffer.concat(seenTls);
const hex = (b, n) =&gt; b.subarray(0, n).toString('hex').match(/../g).join(' ');
console.log('=== 02. Kẻ nghe lén thấy gì trên dây? ===');
console.log(&#96;Broker nhận được &#36;{got.length} tin: &#36;{got.length === 2 ? 'cả hai thiết bị đều gửi được' : '?'}&#96;);
console.log('--- MQTT thường ---');
console.log(&#96;byte thấy trên dây: &#36;{p.length &gt; 0 ? 'có' : 'không'}; chứa mật khẩu "&#36;{SECRET}": &#36;{p.includes(SECRET)}&#96;);
console.log(&#96;chứa tên topic "nha/phong-khach": &#36;{p.includes('nha/phong-khach')}; chứa giá trị "27.5": &#36;{p.includes('27.5')}&#96;);
console.log(&#96;24 byte đầu (hex): &#36;{hex(p, 24)}&#96;);
console.log(&#96;24 byte đầu (chữ): &#36;{JSON.stringify(p.subarray(0, 24).toString('latin1').replace(/[^&#92;x20-&#92;x7e]/g, '.'))}&#96;);
console.log(&#96;mật khẩu bắt đầu ở byte số &#36;{p.indexOf(SECRET)} (sau 24 byte đầu), tức là vẫn nằm trọn trong gói CONNECT đầu tiên: &#36;{p.indexOf(SECRET) &gt;= 24}&#96;);
console.log('--- MQTT qua TLS ---');
console.log(&#96;byte thấy trên dây: &#36;{t.length &gt; 0 ? 'có' : 'không'}; chứa mật khẩu: &#36;{t.includes(SECRET)}&#96;);
console.log(&#96;chứa tên topic: &#36;{t.includes('nha/phong-khach')}; chứa giá trị "27.5": &#36;{t.includes('27.5')}&#96;);
console.log(&#96;byte đầu tiên = 0x&#36;{t[0].toString(16)} (0x16 = "handshake" của TLS), phiên bản ghi 0x&#36;{t.subarray(1, 3).toString('hex')}&#96;);
console.log('=&gt; TLS không giấu việc "có kết nối"; nó giấu NỘI DUNG (mật khẩu, topic, giá trị).');
[bPlain, bTls, pPlain, pTls].forEach((x) =&gt; x.close());
setTimeout(() =&gt; process.exit(0), 100);</code></pre>
<pre><code class="language-bash">node 02-mqtt-nghe-len.mjs</code></pre>
<div class="out">=== 02. Kẻ nghe lén thấy gì trên dây? ===
Broker nhận được 2 tin: cả hai thiết bị đều gửi được
--- MQTT thường ---
byte thấy trên dây: có; chứa mật khẩu "matkhau-thiet-bi-42": true
chứa tên topic "nha/phong-khach": true; chứa giá trị "27.5": true
24 byte đầu (hex): 10 2e 00 04 4d 51 54 54 04 c2 00 3c 00 07 65 73 70 33 32 2d 61 00 04 64
24 byte đầu (chữ): "....MQTT...&lt;..esp32-a..d"
mật khẩu bắt đầu ở byte số 29 (sau 24 byte đầu), tức là vẫn nằm trọn trong gói CONNECT đầu tiên: true
--- MQTT qua TLS ---
byte thấy trên dây: có; chứa mật khẩu: false
chứa tên topic: false; chứa giá trị "27.5": false
byte đầu tiên = 0x16 (0x16 = "handshake" của TLS), phiên bản ghi 0x0301
=&gt; TLS không giấu việc "có kết nối"; nó giấu NỘI DUNG (mật khẩu, topic, giá trị).</div>
<p>Reading the result: with plain MQTT the eavesdropper sees <code>MQTT</code> and the client ID <code>esp32-a</code> right in the first 24 bytes (the text column above, including the first letter <code>d</code> of the username <code>dev1</code>). The password comes immediately after, starting at byte 29: the line "mật khẩu bắt đầu ở byte số" and the line <code>chứa mật khẩu "matkhau-thiet-bi-42": true</code> are the proof. With TLS the password, topic and value are gone. The first byte <code>0x16</code> is the TLS "handshake" record type: the listener still knows you are connecting, but not what you say. <em>(An in-memory model: safe, nothing leaves your machine. Capturing other people's Wi-Fi traffic is illegal; only do it on your own equipment.)</em></p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "There is a lock on the wire, so we are done".</strong> In the demo above TLS hid the content <em>because the client checked the certificate</em>. If the client accepts any certificate, a man in the middle plays the broker, receives your password and forwards the traffic: you have a "lock", but you locked it with a <em>stranger</em>. Section 4 runs exactly that case.</p></div>

<h3>2. Inside TLS: handshake, session key, and why it is heavy for small chips</h3>
<p>TLS works in two phases: the <strong>handshake</strong>, which uses public-key cryptography (slow, but needs no shared secret in advance); then <strong>data transfer</strong>, which uses symmetric cryptography (fast) with the session key just agreed. A few abbreviations appear right below, so here is a one-line meaning for each before you meet them:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Cipher suite</span><span class="v">The combination of algorithms both sides agree to use for this session: key exchange, signing, encryption, authentication.</span></div>
<div class="kv"><span class="k">SNI (Server Name Indication)</span><span class="v">The server name the client sends in its very first message, so a server hosting many names can pick the right certificate.</span></div>
<div class="kv"><span class="k">X25519</span><span class="v">An elliptic curve used for key exchange: each side sends only a 32-byte public key yet both compute the same shared secret.</span></div>
<div class="kv"><span class="k">HKDF</span><span class="v">A key-derivation function: turns the raw shared secret into session keys of the right length, separate for each purpose.</span></div>
<div class="kv"><span class="k">AES-GCM</span><span class="v">Symmetric AES encryption in GCM mode: encrypts the content and attaches an authentication tag that exposes tampering.</span></div>
<div class="kv"><span class="k">DER</span><span class="v">The way a certificate is written as binary bytes in a "tag–length–content" layout (section 3).</span></div>
<div class="kv"><span class="k">PEM</span><span class="v">A certificate (DER) turned into text with Base64, wrapped between a BEGIN CERTIFICATE line and an END CERTIFICATE line: the form you can paste into code or an email.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">ClientHello</span><span class="lz-d">The device says: "I support these cipher suites; I want to talk to server name X" (the SNI field, Server Name Indication).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">ServerHello + certificate</span><span class="lz-d">The server picks a cipher suite and sends its certificate and key-exchange part, signed with its private key.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The device checks the certificate</span><span class="lz-d">Signature valid? Issued by a CA I trust? Still valid by MY CLOCK? Right server name?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Both sides compute the session key</span><span class="lz-d">Each side computes the same shared secret from the other's public key; nobody sends the secret itself.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Encrypted data</span><span class="lz-d">Every "record" is encrypted and carries an authentication tag. From here MQTT runs inside.</span></div>
</div>
<p><strong>Analogy:</strong> two strangers in a crowded room want to agree on a code word nobody can overhear. Each mixes a private paint colour with a public common colour and hands the <em>mixture</em> to the other; each then mixes their own private colour into the other's mixture, and both end with the same final colour. A listener has only the two mixtures and the common colour and cannot unmix them. (That is the idea of Diffie–Hellman key exchange.) Run the miniature:</p>
<pre><code class="language-javascript">// 06 — "bắt tay" thu nhỏ: trao đổi khoá (X25519) → khoá phiên (HKDF) → mã hoá có xác thực (AES-256-GCM). Mô hình học tập, KHÔNG phải TLS.
import crypto from 'node:crypto';
const dev = crypto.generateKeyPairSync('x25519'), srv = crypto.generateKeyPairSync('x25519');
const k1 = crypto.diffieHellman({ privateKey: dev.privateKey, publicKey: srv.publicKey });
const k2 = crypto.diffieHellman({ privateKey: srv.privateKey, publicKey: dev.publicKey });
console.log('=== 06. Bắt tay thu nhỏ ===');
console.log(&#96;Hai bên chỉ trao nhau khoá CÔNG KHAI (mỗi khoá &#36;{dev.publicKey.export({ type: 'spki', format: 'der' }).length} byte DER) mà tính ra cùng bí mật chung: &#36;{k1.equals(k2)} (dài &#36;{k1.length} byte)&#96;);
const key = Buffer.from(crypto.hkdfSync('sha256', k1, Buffer.alloc(0), 'demo-phien-1', 32));
console.log(&#96;HKDF rút ra khoá phiên AES dài &#36;{key.length} byte&#96;);
const seal = (m) =&gt; { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(m), c.final()]); return { iv, ct, tag: c.getAuthTag() }; };
const open = ({ iv, ct, tag }) =&gt; { const d = crypto.createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(tag); return Buffer.concat([d.update(ct), d.final()]).toString(); };
const msg = seal(Buffer.from('relay=ON'));
console.log(&#96;bản rõ 8 byte "relay=ON" → bản mã &#36;{msg.ct.length} byte + thẻ xác thực &#36;{msg.tag.length} byte + IV &#36;{msg.iv.length} byte&#96;);
console.log(&#96;giải mã bình thường: "&#36;{open(msg)}"&#96;);
const bad = { ...msg, ct: Buffer.from(msg.ct) }; bad.ct[0] ^= 1;   // kẻ xấu lật đúng 1 bit
try { open(bad); console.log('lật 1 bit: vẫn mở được (SAI!)'); } catch (e) { console.log('lật 1 bit trên đường truyền: BỊ PHÁT HIỆN — giải mã thất bại, không có dữ liệu giả lọt qua'); }
const other = crypto.generateKeyPairSync('x25519');
const k3 = crypto.diffieHellman({ privateKey: other.privateKey, publicKey: srv.publicKey });
console.log(&#96;kẻ nghe lén có khoá công khai của cả hai nhưng tự tính ra bí mật chung khác: &#36;{!k3.equals(k1)}&#96;);
console.log('Chưa có gì ở đây chứng minh "bên kia đúng là máy chủ thật": việc đó là của chứng chỉ (demo 03).');</code></pre>
<div class="out">=== 06. Bắt tay thu nhỏ ===
Hai bên chỉ trao nhau khoá CÔNG KHAI (mỗi khoá 44 byte DER) mà tính ra cùng bí mật chung: true (dài 32 byte)
HKDF rút ra khoá phiên AES dài 32 byte
bản rõ 8 byte "relay=ON" → bản mã 8 byte + thẻ xác thực 16 byte + IV 12 byte
giải mã bình thường: "relay=ON"
lật 1 bit trên đường truyền: BỊ PHÁT HIỆN — giải mã thất bại, không có dữ liệu giả lọt qua
kẻ nghe lén có khoá công khai của cả hai nhưng tự tính ra bí mật chung khác: true
Chưa có gì ở đây chứng minh "bên kia đúng là máy chủ thật": việc đó là của chứng chỉ (demo 03).</div>
<p>Two things to remember: (1) the shared secret is identical at both ends and <em>nobody sent it</em>; (2) flipping exactly one bit on the wire is detected thanks to the authentication tag. But the last line is a reminder: key exchange alone does <strong>not</strong> prove the other side is the real server; a man in the middle can complete step 4 with you too. Proving identity is the certificate's job (section 3).</p>
<h3>Inside the chip: what TLS costs a microcontroller</h3>
<p>The common TLS library in embedded devices is <strong>mbedTLS</strong> (ESP-IDF uses it). It needs three things small microcontrollers rarely have:</p>
<ul>
<li><strong>RAM for records.</strong> The TLS standard allows one record to carry up to 2<sup>14</sup> = 16,384 bytes of data, and the library usually reserves buffers for both the receive and send directions. Run demo 05d below: that buffer is larger than the <em>whole RAM</em> of the ATmega328P (Arduino UNO).</li>
<li><strong>Flash for code and the CA store.</strong> The library plus the trusted root certificates live in flash.</li>
<li><strong>Computing power for big-number maths.</strong> The handshake does arithmetic on very large numbers (RSA, elliptic curves). The ESP32 has hardware accelerators for AES, SHA and big-number maths (per Espressif documentation); the ATmega328P has no such block, so software is very slow.</li>
</ul>
<h4>Three things embedded engineers are often asked: TLS version, ECDSA, and trimming RAM</h4>
<table>
<thead><tr><th>Topic</th><th>Key idea</th><th>mbedTLS / ESP-IDF options (Kconfig names; check them in your version)</th></tr></thead>
<tbody>
<tr><td><strong>TLS 1.2 vs 1.3</strong></td><td>TLS 1.3 has a shorter handshake (fewer send–receive round trips, which saves time and energy on Wi-Fi or cellular) and drops many old weak cipher suites. TLS 1.2 is still very common because many brokers and old libraries speak only 1.2. What matters: <em>both ends must support it</em>, so check which version your broker speaks.</td><td><code>CONFIG_MBEDTLS_SSL_PROTO_TLS1_2</code>, <code>CONFIG_MBEDTLS_SSL_PROTO_TLS1_3</code> (1.3 exists only in newer ESP-IDF, which uses mbedTLS 3.x)</td></tr>
<tr><td><strong>ECDSA/ECC certificates are lighter than RSA</strong></td><td>ECDSA P-256 keys, signatures and certificates are much smaller than RSA-2048 (the certificate in demo 01 is only about 350 bytes; RSA-2048 is usually twice that or more): less flash, less RAM, fewer bytes over the network. An ECDSA private key <em>signs</em> much faster than RSA, which helps when the device must sign (mutual TLS, section 5). Note: <em>verifying</em> an ECDSA signature is not necessarily faster than RSA. And the broker must have an EC certificate for you to benefit.</td><td><code>CONFIG_MBEDTLS_ECP_C</code>, <code>CONFIG_MBEDTLS_ECDSA_C</code>, <code>CONFIG_MBEDTLS_ECDH_C</code> (usually on by default)</td></tr>
<tr><td><strong>Trimming RAM: max fragment length and asymmetric buffers</strong></td><td><em>Max fragment length</em> (MFL): the client asks the server to use small records (512, 1024, 2048 or 4096 bytes instead of 16,384); the server must accept. <em>Asymmetric</em>: a device mostly sends small packets, so the <em>send</em> buffer can be small (a few KB), while the <em>receive</em> buffer must be big enough for what the server sends. Shrink the receive buffer only once the server has accepted MFL, otherwise a large record from the server causes an error.</td><td><code>CONFIG_MBEDTLS_SSL_MAX_FRAGMENT_LENGTH</code>; <code>CONFIG_MBEDTLS_ASYMMETRIC_CONTENT_LEN</code> with <code>CONFIG_MBEDTLS_SSL_IN_CONTENT_LEN</code> and <code>CONFIG_MBEDTLS_SSL_OUT_CONTENT_LEN</code></td></tr>
</tbody>
</table>
<p>Practical consequence: <strong>UNO + TLS is usually not feasible</strong> (people let a Wi-Fi/modem module handle TLS); an ESP32 (520 KB SRAM in total; the heap actually free for your application is much less) can do it, but measure the peak RAM during the handshake on the real board (section 7 and the 🔌 skeleton). Choosing a chip in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">lesson 11.1</a> is also choosing security capability.</p>

<h3>3. X.509 certificates: a signed note saying "this person really is this name"</h3>
<p>An X.509 <strong>certificate</strong> is a small statement containing: the <em>subject</em> (server name), the subject's <em>public key</em>, the <em>validity period</em> (notBefore, notAfter), the <em>issuer</em>, and the issuer's <em>signature</em> over everything above. <strong>Analogy:</strong> a national ID card: it has a photo (public key), a name (server name), an expiry date, an issuing office, and a stamp (signature) anyone can check but nobody can forge.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Root CA</span><span class="lz-v">Self-signed; EMBEDDED in the device. The starting point of trust.</span></div>
<div class="lz-layer"><span class="lz-k">Intermediate CA</span><span class="lz-v">Signed by the root; issues everyday certificates so the root key can stay locked away.</span></div>
<div class="lz-layer"><span class="lz-k">Server certificate (leaf)</span><span class="lz-v">Signed by the intermediate; holds the broker name + public key + validity. The server sends it during the handshake.</span></div>
</div>
<p>The device checks the <strong>chain</strong>: server certificate ← intermediate ← the root <em>it already has</em>. The server proves it owns the private key by signing handshake data. To understand it at the root, build one: <code>mini-ca.mjs</code> below creates X.509 certificates by hand from DER blocks (the binary format "tag–length–content") (only <code>node:crypto</code>; <em>a learning tool, not for real use</em>):</p>
<p>Before reading the code, look at the <strong>shape</strong> of a certificate: just three big parts one after another, and the signature (part 3) covers only part 1.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">① TBS ("to be signed")</span><span class="lz-v">Version, serial number, issuer, validity (notBefore/notAfter), subject, the subject's public key, extensions (server name SAN, whether it is a CA, key usage).</span></div>
<div class="lz-layer"><span class="lz-k">② Signature algorithm</span><span class="lz-v">Here ECDSA + SHA-256, so the checker knows which kind of signature to verify.</span></div>
<div class="lz-layer"><span class="lz-k">③ Signature</span><span class="lz-v">The issuer's stamp = a signature (with the issuer's private key) over exactly part ①. Change one byte in ① and the signature is wrong.</span></div>
</div>
<div class="callout ok"><p><strong>A beginner only needs to read two places in the code below:</strong> the <code>tlv</code> function (everything in DER is "tag + length + content", nested) and the <code>crypto.sign(...)</code> line (the stamp). The other helpers (<code>oid</code>, <code>utc</code>, <code>name</code>, <code>ext</code>, <code>bits</code>) are just how each field is written under the DER rules; skim them. Two unfamiliar words: an <em>OID</em> is a dotted number like <code>2.5.4.3</code> that names an algorithm or field (for example <code>2.5.4.3</code> = common name CN), and a <em>bit string</em> is a box holding raw bits (the signature and the public key sit in such a box).</p></div>
<pre><code class="language-javascript">// mini-ca.mjs — tự dựng chứng chỉ X.509 bằng tay (DER) chỉ với node:crypto. DÙNG ĐỂ HỌC, không dùng thật.
import crypto from 'node:crypto';

// ---- DER: mỗi phần tử = [thẻ][độ dài][nội dung] ----
const len = (n) =&gt; (n &lt; 128 ? Buffer.from([n]) : n &lt; 256 ? Buffer.from([0x81, n]) : Buffer.from([0x82, n &gt;&gt; 8, n &amp; 255]));
const tlv = (tag, ...parts) =&gt; { const body = Buffer.concat(parts); return Buffer.concat([Buffer.from([tag]), len(body.length), body]); };
const seq = (...p) =&gt; tlv(0x30, ...p);
const set = (...p) =&gt; tlv(0x31, ...p);
const oid = (s) =&gt; {
  const a = s.split('.').map(Number); const out = [a[0] * 40 + a[1]];
  for (const v of a.slice(2)) { const t = [v &amp; 127]; let x = v &gt;&gt; 7; while (x &gt; 0) { t.unshift((x &amp; 127) | 128); x &gt;&gt;= 7; } out.push(...t); }
  return tlv(0x06, Buffer.from(out));
};
const utf8 = (s) =&gt; tlv(0x0c, Buffer.from(s, 'utf8'));
const bool = (v) =&gt; tlv(0x01, Buffer.from([v ? 0xff : 0]));
const octet = (b) =&gt; tlv(0x04, b);
const bits = (b) =&gt; tlv(0x03, Buffer.from([0]), b);
const utc = (d) =&gt; { const p = (n) =&gt; String(n).padStart(2, '0'); return tlv(0x17, Buffer.from(&#96;&#36;{p(d.getUTCFullYear() % 100)}&#36;{p(d.getUTCMonth() + 1)}&#36;{p(d.getUTCDate())}&#36;{p(d.getUTCHours())}&#36;{p(d.getUTCMinutes())}&#36;{p(d.getUTCSeconds())}Z&#96;)); };
const name = (cn) =&gt; seq(set(seq(oid('2.5.4.3'), utf8(cn))));
const ext = (o, critical, value) =&gt; seq(oid(o), ...(critical ? [bool(true)] : []), octet(value));
const ECDSA_SHA256 = seq(oid('1.2.840.10045.4.3.2'));

export const DAY = 86400 * 1000;
export function newKey() { return crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' }); }

// Tạo chứng chỉ: subject/issuer là tên (CN), signer = khoá riêng của người ký.
export function makeCert({ subjectCN, issuerCN = subjectCN, pubKey, signKey, notBefore, notAfter, isCA = false, dns = [], serial = 1 }) {
  const exts = [ext('2.5.29.19', true, seq(...(isCA ? [bool(true)] : [])))];                // basicConstraints
  exts.push(ext('2.5.29.15', true, tlv(0x03, Buffer.from(isCA ? [1, 0x06] : [7, 0x80])))); // keyUsage: CA = ký chứng chỉ (keyCertSign+cRLSign); máy chủ = digitalSignature
  if (dns.length) exts.push(ext('2.5.29.17', false, seq(...dns.map((d) =&gt; tlv(0x82, Buffer.from(d))))));  // subjectAltName
  const tbs = seq(
    tlv(0xa0, tlv(0x02, Buffer.from([2]))),                                // version = v3
    tlv(0x02, Buffer.from([serial])),                                      // số seri
    ECDSA_SHA256, name(issuerCN),
    seq(utc(new Date(notBefore)), utc(new Date(notAfter))),
    name(subjectCN),
    pubKey.export({ type: 'spki', format: 'der' }),                        // khoá công khai của chủ thể
    tlv(0xa3, seq(...exts)));
  const sig = crypto.sign('sha256', tbs, signKey);                          // chữ ký ECDSA (DER)
  const der = seq(tbs, ECDSA_SHA256, bits(sig));
  const pem = &#96;-----BEGIN CERTIFICATE-----&#92;n&#36;{der.toString('base64').match(/.{1,64}/g).join('&#92;n')}&#92;n-----END CERTIFICATE-----&#92;n&#96;;
  return { der, pem, tbsLength: tbs.length, sigLength: sig.length };
}
export const x509 = (pem) =&gt; new crypto.X509Certificate(pem);
export const spkiHash = (cert) =&gt; crypto.createHash('sha256').update(cert.publicKey.export({ type: 'spki', format: 'der' })).digest('hex');
export const certHash = (cert) =&gt; cert.fingerprint256.replace(/:/g, '').toLowerCase();
export const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));</code></pre>
<p>Lines worth reading: the <code>tlv</code> function is the entire DER format (each element = tag + length + content, nested); the <code>tbs</code> ("to be signed") part holds all the fields above; the line <code>crypto.sign('sha256', tbs, signKey)</code> is the issuer's stamp. Now build the chain root CA → broker certificate and read it back with Node's standard parser:</p>
<pre><code class="language-javascript">// 01 — tự dựng chuỗi chứng chỉ (CA gốc → chứng chỉ broker) rồi đọc lại bằng bộ phân tích X.509 của Node.
import { makeCert, newKey, x509, spkiHash, DAY } from './mini-ca.mjs';
const now = Date.now();
const ca = newKey(), srv = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: ca.publicKey, signKey: ca.privateKey, notBefore: now - 365 * DAY, notAfter: now + 3650 * DAY, isCA: true });
const leaf = makeCert({ subjectCN: 'broker.demo.local', issuerCN: 'Demo Root CA', pubKey: srv.publicKey, signKey: ca.privateKey, notBefore: now - 30 * DAY, notAfter: now + 90 * DAY, dns: ['broker.demo.local'], serial: 2 });
const R = x509(root.pem), L = x509(leaf.pem);
const days = (d) =&gt; Math.round((new Date(d).getTime() - now) / DAY);
console.log('=== 01. Chứng chỉ X.509 tự dựng ===');
console.log(&#96;Chứng chỉ broker dài khoảng &#36;{Math.round(leaf.der.length / 50) * 50} byte (DER); chứng chỉ CA gốc khoảng &#36;{Math.round(root.der.length / 50) * 50} byte&#96;);
console.log(&#96;Phần được ký (TBS) &#36;{leaf.tbsLength} byte; chữ ký ECDSA nằm trong khoảng 68-72 byte: &#36;{leaf.sigLength &gt;= 68 &amp;&amp; leaf.sigLength &lt;= 72}&#96;);
console.log('--- chứng chỉ broker ---');
console.log(&#96;chủ thể (subject): &#36;{L.subject}&#96;);
console.log(&#96;người cấp (issuer): &#36;{L.issuer}&#96;);
console.log(&#96;hiệu lực: từ &#36;{days(L.validFrom)} ngày đến +&#36;{days(L.validTo)} ngày (so với hôm nay)&#96;);
console.log(&#96;tên máy chủ trong SAN: &#36;{L.subjectAltName}&#96;);
console.log(&#96;là CA?: &#36;{L.ca}   (CA gốc: &#36;{R.ca})&#96;);
console.log('--- kiểm chuỗi ---');
console.log(&#96;broker do CA gốc cấp (checkIssued): &#36;{L.checkIssued(R)}&#96;);
console.log(&#96;chữ ký broker đúng với khoá công khai của CA: &#36;{L.verify(R.publicKey)}&#96;);
console.log(&#96;chữ ký broker đúng với khoá công khai của chính nó: &#36;{L.verify(L.publicKey)}&#96;);
console.log(&#96;khớp tên "broker.demo.local": &#36;{L.checkHost('broker.demo.local') !== undefined}; khớp "evil.example": &#36;{L.checkHost('evil.example') !== undefined}&#96;);
console.log(&#96;dấu vân tay chứng chỉ (SHA-256) dài &#36;{L.fingerprint256.replace(/:/g, '').length} ký tự hex; khoá sinh ngẫu nhiên nên giá trị đổi mỗi lần chạy&#96;);
console.log(&#96;băm khoá công khai dài &#36;{spkiHash(L).length} ký tự hex (SHA-256 = 32 byte)&#96;);</code></pre>
<pre><code class="language-bash">node 01-x509-tu-tay.mjs</code></pre>
<div class="out">=== 01. Chứng chỉ X.509 tự dựng ===
Chứng chỉ broker dài khoảng 350 byte (DER); chứng chỉ CA gốc khoảng 300 byte
Phần được ký (TBS) 266 byte; chữ ký ECDSA nằm trong khoảng 68-72 byte: true
--- chứng chỉ broker ---
chủ thể (subject): CN=broker.demo.local
người cấp (issuer): CN=Demo Root CA
hiệu lực: từ -30 ngày đến +90 ngày (so với hôm nay)
tên máy chủ trong SAN: DNS:broker.demo.local
là CA?: false   (CA gốc: true)
--- kiểm chuỗi ---
broker do CA gốc cấp (checkIssued): true
chữ ký broker đúng với khoá công khai của CA: true
chữ ký broker đúng với khoá công khai của chính nó: false
khớp tên "broker.demo.local": true; khớp "evil.example": false
dấu vân tay chứng chỉ (SHA-256) dài 64 ký tự hex; khoá sinh ngẫu nhiên nên giá trị đổi mỗi lần chạy
băm khoá công khai dài 64 ký tự hex (SHA-256 = 32 byte)</div>
<p>Look at the "chain check" lines: the broker certificate's signature is valid under the <em>CA's</em> public key but <strong>invalid</strong> under its own key, which means the CA really signed it. And the name <code>broker.demo.local</code> matches while <code>evil.example</code> does not. An ECDSA signature in DER form is 68 to 72 bytes long depending on the signing run (because of how the two numbers r and s are written), so the code checks the range 68–72 rather than one exact number. A certificate of about three hundred bytes: small, but the device must check a signature with public-key maths (heavy) for every link in the chain.</p>
<p><strong>The trust store on a microcontroller.</strong> Computers and phones come with hundreds of root CAs that the operating system keeps updated. A microcontroller gets <strong>whatever you put in</strong>. There are two approaches: embed exactly <em>one</em> root CA, the one of the broker you use (small and strict, but changing provider means updating firmware); or embed a bundle of many CAs (ESP-IDF ships a "certificate bundle" for this; it costs more flash but works with many public servers). Either way the store is <strong>frozen at build time</strong>, and that is the root of the next incident.</p>
<div class="callout warn"><p><strong>Real incident: Let's Encrypt, 30 September 2021.</strong> The root certificate "DST Root CA X3" that Let's Encrypt had relied on so that older devices would trust it expired on 30 September 2021. Let's Encrypt moved to rely mainly on its own root ISRG Root X1, but old devices that no longer receive updates (a frozen CA store without ISRG Root X1) will <strong>never trust</strong> the new certificates; Let's Encrypt itself named IoT devices and API providers as the groups to watch. <strong>Lesson:</strong> devices live for years; the CA store in firmware needs an update path (OTA, lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">11.5</a>), and you should choose a CA with a long enough plan.</p></div>

<h3>4. Seven scenarios: how a device checks a certificate, and what "setInsecure" does</h3>
<p>Now let the device meet seven kinds of server. The program uses Node's real TLS (not a model): there are real servers on 127.0.0.1, the certificates are made by <code>mini-ca.mjs</code>, and the device is a client with different options.</p>
<pre><code class="language-javascript">// 03 — thiết bị (client TLS) kiểm chứng chỉ thế nào: đúng, thiếu CA, sai tên, hết hạn, chưa tới hạn (đồng hồ sai), kẻ giả mạo.
import tls from 'node:tls';
import { makeCert, newKey, DAY } from './mini-ca.mjs';
const now = Date.now(), HOST = 'broker.demo.local';
const pem = (k) =&gt; k.privateKey.export({ type: 'pkcs8', format: 'pem' });
const caKey = newKey(), rogueKey = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: caKey.publicKey, signKey: caKey.privateKey, notBefore: now - 365 * DAY, notAfter: now + 3650 * DAY, isCA: true });
const rogue = makeCert({ subjectCN: 'Ke Gia Mao CA', pubKey: rogueKey.publicKey, signKey: rogueKey.privateKey, notBefore: now - DAY, notAfter: now + 365 * DAY, isCA: true });
const mk = (signer, issuerCN, from, to, dns = [HOST]) =&gt; { const k = newKey(); return { k, cert: makeCert({ subjectCN: dns[0] ?? 'x', issuerCN, pubKey: k.publicKey, signKey: signer.privateKey, notBefore: now + from * DAY, notAfter: now + to * DAY, dns, serial: 7 }) }; };
let nextPort = 18710;
function server(s) {
  return new Promise((res) =&gt; { const port = nextPort++; const got = []; const srv = tls.createServer({ key: pem(s.k), cert: s.cert.pem }, (c) =&gt; { c.on('data', (d) =&gt; got.push(d.toString())); c.on('error', () =&gt; {}); }).listen(port, '127.0.0.1', () =&gt; res({ port, srv, got })); });
}
function dial(port, opts) {
  return new Promise((res) =&gt; {
    const c = tls.connect({ port, host: '127.0.0.1', servername: HOST, ...opts }, () =&gt; { c.write('PASSWORD=matkhau-42'); setTimeout(() =&gt; { c.end(); res('KẾT NỐI ĐƯỢC (đã mã hoá)'); }, 50); });
    c.on('error', (e) =&gt; res(&#96;TỪ CHỐI: &#36;{e.code}&#96;));
  });
}
const cases = [
  ['1. Chứng chỉ đúng, thiết bị tin CA gốc', mk(caKey, 'Demo Root CA', -30, 90), { ca: root.pem }],
  ['2. Chứng chỉ đúng nhưng thiết bị KHÔNG có CA gốc trong kho', mk(caKey, 'Demo Root CA', -30, 90), {}],
  ['3. Chứng chỉ của tên khác (evil.example)', mk(caKey, 'Demo Root CA', -30, 90, ['evil.example']), { ca: root.pem }],
  ['4. Chứng chỉ đã hết hạn 1 ngày', mk(caKey, 'Demo Root CA', -90, -1), { ca: root.pem }],
  ['5. Chứng chỉ có hiệu lực từ 10 ngày nữa (như đồng hồ thiết bị chạy sai về quá khứ)', mk(caKey, 'Demo Root CA', 10, 100), { ca: root.pem }],
  ['6. Kẻ giả mạo, chứng chỉ do CA giả ký; thiết bị tin CA gốc thật', mk(rogueKey, 'Ke Gia Mao CA', -1, 90), { ca: root.pem }],
  ['7. Như 6 nhưng thiết bị tắt kiểm tra (rejectUnauthorized:false = setInsecure)', mk(rogueKey, 'Ke Gia Mao CA', -1, 90), { rejectUnauthorized: false }],
];
console.log('=== 03. Thiết bị kiểm chứng chỉ ===');
for (const [ten, s, opts] of cases) {
  const { port, srv, got } = await server(s);
  console.log(&#96;&#36;{ten}&#92;n   ⇒ &#36;{await dial(port, opts)}; máy chủ phía bên kia đọc được mật khẩu: &#36;{got.length &gt; 0}&#96;);
  srv.close();
}
setTimeout(() =&gt; process.exit(0), 50);</code></pre>
<pre><code class="language-bash">node 03-xac-thuc-chung-chi.mjs</code></pre>
<div class="out">=== 03. Thiết bị kiểm chứng chỉ ===
1. Chứng chỉ đúng, thiết bị tin CA gốc
   ⇒ KẾT NỐI ĐƯỢC (đã mã hoá); máy chủ phía bên kia đọc được mật khẩu: true
2. Chứng chỉ đúng nhưng thiết bị KHÔNG có CA gốc trong kho
   ⇒ TỪ CHỐI: UNABLE_TO_VERIFY_LEAF_SIGNATURE; máy chủ phía bên kia đọc được mật khẩu: false
3. Chứng chỉ của tên khác (evil.example)
   ⇒ TỪ CHỐI: ERR_TLS_CERT_ALTNAME_INVALID; máy chủ phía bên kia đọc được mật khẩu: false
4. Chứng chỉ đã hết hạn 1 ngày
   ⇒ TỪ CHỐI: CERT_HAS_EXPIRED; máy chủ phía bên kia đọc được mật khẩu: false
5. Chứng chỉ có hiệu lực từ 10 ngày nữa (như đồng hồ thiết bị chạy sai về quá khứ)
   ⇒ TỪ CHỐI: CERT_NOT_YET_VALID; máy chủ phía bên kia đọc được mật khẩu: false
6. Kẻ giả mạo, chứng chỉ do CA giả ký; thiết bị tin CA gốc thật
   ⇒ TỪ CHỐI: UNABLE_TO_VERIFY_LEAF_SIGNATURE; máy chủ phía bên kia đọc được mật khẩu: false
7. Như 6 nhưng thiết bị tắt kiểm tra (rejectUnauthorized:false = setInsecure)
   ⇒ KẾT NỐI ĐƯỢC (đã mã hoá); máy chủ phía bên kia đọc được mật khẩu: true</div>
<p>Read it line by line, because this is the diagnostic table you will use for your whole career with devices:</p>
<table>
<thead><tr><th>Error code you see</th><th>Meaning</th><th>Common cause on a device</th></tr></thead>
<tbody>
<tr><td><code>UNABLE_TO_VERIFY_LEAF_SIGNATURE</code></td><td>Cannot trace back to a CA I trust</td><td>Forgot to embed the root CA; embedded the wrong CA; the broker does not send the intermediate; <strong>or an impostor</strong></td></tr>
<tr><td><code>ERR_TLS_CERT_ALTNAME_INVALID</code></td><td>The name in the certificate does not match the name being called</td><td>Connecting by IP address while the certificate is issued for a domain name; a typo in the broker name</td></tr>
<tr><td><code>CERT_HAS_EXPIRED</code></td><td>Past its end date by the device's clock</td><td>Forgot to renew the broker certificate; <strong>or the device clock jumped into the future</strong></td></tr>
<tr><td><code>CERT_NOT_YET_VALID</code></td><td>Before its start date</td><td><strong>The device clock is still at 1970 or 2000</strong> (when the library checks expiry); or a just-issued certificate and a slow device clock</td></tr>
</tbody>
</table>
<p>The last two cases are the biggest lesson. Case 6: the impostor has a "valid" certificate signed by <em>his own</em> CA, and the device trusts only the real root CA, so it refuses. Case 7: change one option, <code>rejectUnauthorized:false</code> (in Arduino-ESP32 it is <code>client.setInsecure()</code>), and the impostor <strong>gets in and reads the password</strong>. The data is still "encrypted", but encrypted for the <em>wrong party</em>.</p>
<p><strong>"What if…?"</strong> When you hit a TLS error during a project, it is very easy to find a snippet online saying "call <code>setInsecure()</code> and it works". It does work, and that is why many products have "TLS" yet are no safer than a postcard against an active attacker. Use it only for a quick test on your own network, then delete it before you hand in.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — not knowing whether your library checks expiry at all.</strong> In mbedTLS, certificate expiry checking depends on a configuration option that uses the time library (<code>MBEDTLS_HAVE_TIME_DATE</code>). According to the ESP-IDF Kconfig, this option is <em>off by default</em>, and when it is off the validity dates in the certificate are ignored. Both extremes hurt: off, the device still connects when its clock is wrong (comfortable) but also accepts an expired certificate; on, a wrong clock breaks the connection (section 7). <strong>How to avoid it:</strong> read the configuration of the exact version and toolchain you use (menuconfig/sdkconfig), choose deliberately, and <em>write a test</em> for an expired certificate like case 4 above.</p></div>

<h3>5. MQTT over TLS: port 8883, two layers of identity</h3>
<p>With MQTT, TLS gives you two different directions of authentication:</p>
<ul>
<li><strong>The device authenticates the broker (you must do this):</strong> check the broker certificate as in section 4. It stops someone impersonating the broker.</li>
<li><strong>The broker authenticates the device:</strong> the simple way is an MQTT username + password sent <em>inside</em> the TLS channel (as in demo 02: it is safe only because TLS hides it); the stronger way is a <strong>device-side certificate</strong> (mutual TLS, "two-way TLS"): each device holds its own private key + its own certificate that you issued. When one device is compromised, you revoke just that one. <em>How is it revoked?</em> The web uses a CRL (certificate revocation list) or OCSP (asking the CA whether a certificate is still valid), but microcontrollers usually <strong>do not check CRL/OCSP</strong>: it costs RAM, adds another connection, and many embedded libraries do not support it. For a <em>device</em> certificate the checker is the broker, so revocation lives on the broker side: the broker keeps a deny list keyed by the device certificate's <strong>serial number or CN</strong> and drops the connection when it sees one (with Mosquitto: the <code>crlfile</code> option, or use the CN as the username with <code>use_identity_as_username</code> and then deny/ACL by that name). A complement: issue <strong>short-lived</strong> device certificates (weeks or months) so a leaked one expires on its own, in return for needing automatic renewal and a correct clock (section 7). Loading a per-unit private key at manufacture (provisioning) and storing it safely is the subject of <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>.</li>
</ul>
<p>Naming rule: certificates are issued for a <strong>domain name</strong> (<code>broker.your-domain.example</code>), so firmware connects by name, not by IP address, and checks that the name matches (case 3 above). For a broker you run yourself on your VPS (Mosquitto behind nginx or standing alone), you can get a certificate from a public CA or run your own private CA for the device fleet: a private CA lets you <strong>embed exactly one root CA of your own</strong> in firmware, which is tidier and safer, but you must guard the CA key like a safe.</p>
<p>After connecting, the rest of MQTT (topics, QoS, retained, last will) stays as in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">lesson 13.1</a>. TLS does not hide the fact that a connection exists, so combine keep-alive and last will to notice a cut connection. The Node.js backend receives the data in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">lesson 13.2</a>, and the Applied Cryptography course goes deeper into TLS and signatures <a href="/courses/applied-cryptography">here</a> (further reading).</p>

<h3>6. Certificate pinning: trust exactly "this one", not the whole world</h3>
<p>Normally a device trusts <em>any</em> certificate signed by a CA it trusts. But a CA can be hacked or can issue by mistake. <strong>Real incident: DigiNotar, 2011.</strong> A Dutch CA was breached, and a fake certificate for a Google domain was issued; targeted users could be eavesdropped on while still seeing the padlock. According to Google, the Chrome browser (version 13 and newer) detected the fake certificate because it <strong>had Google's real certificates pinned</strong>; afterwards DigiNotar was removed from trust lists. <strong>Pinning</strong> means: besides checking the chain, the device compares against a known "fingerprint" and refuses everything else, even if a valid CA signed it.</p>
<p>The design question is <strong>what to pin</strong>. The model below measures three choices across three renewals of the broker certificate:</p>
<pre><code class="language-javascript">// 04 — ghim chứng chỉ: ghim băm chứng chỉ, ghim băm khoá công khai (SPKI), và chuyện gì xảy ra khi gia hạn.
import tls from 'node:tls';
import { makeCert, newKey, x509, spkiHash, certHash, DAY } from './mini-ca.mjs';
const now = Date.now(), HOST = 'broker.demo.local';
const caKey = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: caKey.publicKey, signKey: caKey.privateKey, notBefore: now - 365 * DAY, notAfter: now + 3650 * DAY, isCA: true });
const issue = (k, from, to, serial) =&gt; makeCert({ subjectCN: HOST, issuerCN: 'Demo Root CA', pubKey: k.publicKey, signKey: caKey.privateKey, notBefore: now + from * DAY, notAfter: now + to * DAY, dns: [HOST], serial });
const keyA = newKey(), keyB = newKey();
const certV1 = issue(keyA, -300, 30, 11);   // chứng chỉ hiện tại, sắp hết hạn
const certV2 = issue(keyA, -1, 90, 12);     // gia hạn, GIỮ khoá cũ
const certV3 = issue(keyB, -1, 90, 13);     // gia hạn, ĐỔI khoá
const pin = (c) =&gt; ({ leaf: certHash(x509(c.pem)), spki: spkiHash(x509(c.pem)) });
const pins = pin(certV1);
const backup = spkiHash(x509(certV3.pem)); // ghim DỰ PHÒNG: khoá B đã sinh sẵn, cất kỹ, chưa dùng
let port = 18730;
// thiết bị: xác thực CA như thường, RỒI so thêm ghim
function dial(c, mode) {
  return new Promise((res) =&gt; {
    const p = port++;
    const srv = tls.createServer({ key: (c === certV3 ? keyB : keyA).privateKey.export({ type: 'pkcs8', format: 'pem' }), cert: c.pem }, (s) =&gt; s.on('error', () =&gt; {})).listen(p, '127.0.0.1', () =&gt; {
      const s = tls.connect({ port: p, host: '127.0.0.1', servername: HOST, ca: root.pem }, () =&gt; {
        const peer = s.getPeerX509Certificate();
        const seen = mode === 'leaf' ? certHash(peer) : spkiHash(peer);
        const ok = mode === 'leaf' ? seen === pins.leaf : mode === 'spki' ? seen === pins.spki : [pins.spki, backup].includes(seen);
        s.end(); srv.close(); res(ok ? 'CHẤP NHẬN' : 'TỪ CHỐI (không khớp ghim)');
      });
      s.on('error', (e) =&gt; { srv.close(); res(&#96;TỪ CHỐI: &#36;{e.code}&#96;); });
    });
  });
}
console.log('=== 04. Ghim chứng chỉ qua các lần gia hạn ===');
console.log('Thiết bị được nạp ghim từ chứng chỉ V1 (còn 30 ngày).');
const rows = [['V1 (chứng chỉ hiện tại)', certV1], ['V2 (gia hạn, GIỮ khoá cũ)', certV2], ['V3 (gia hạn, ĐỔI khoá)', certV3]];
console.log('kiểu ghim            | V1                          | V2                          | V3');
for (const mode of ['leaf', 'spki', 'spki+dp']) {
  const cells = []; for (const [, c] of rows) cells.push((await dial(c, mode)).padEnd(27));
  console.log(&#96;&#36;{({ leaf: 'ghim cả chứng chỉ', spki: 'ghim khoá công khai', 'spki+dp': 'ghim khoá + dự phòng' })[mode].padEnd(20)} | &#36;{cells.join(' | ')}&#96;);
}
console.log(&#96;băm khoá V1 và V2 giống nhau: &#36;{pin(certV1).spki === pin(certV2).spki}; băm chứng chỉ giống nhau: &#36;{pin(certV1).leaf === pin(certV2).leaf}&#96;);
console.log('=&gt; ghim cả chứng chỉ: gia hạn nào cũng làm cả đội thiết bị "mất kết nối".');
console.log('=&gt; ghim khoá: sống qua gia hạn giữ khoá, chết khi đổi khoá — nên nạp thêm ghim dự phòng.');
console.log('=&gt; ghim khoá + khoá dự phòng sinh sẵn: đổi khoá vẫn sống (hàng cuối).');
setTimeout(() =&gt; process.exit(0), 50);</code></pre>
<pre><code class="language-bash">node 04-ghim.mjs</code></pre>
<div class="out">=== 04. Ghim chứng chỉ qua các lần gia hạn ===
Thiết bị được nạp ghim từ chứng chỉ V1 (còn 30 ngày).
kiểu ghim            | V1                          | V2                          | V3
ghim cả chứng chỉ    | CHẤP NHẬN                   | TỪ CHỐI (không khớp ghim)   | TỪ CHỐI (không khớp ghim)  
ghim khoá công khai  | CHẤP NHẬN                   | CHẤP NHẬN                   | TỪ CHỐI (không khớp ghim)  
ghim khoá + dự phòng | CHẤP NHẬN                   | CHẤP NHẬN                   | CHẤP NHẬN                  
băm khoá V1 và V2 giống nhau: true; băm chứng chỉ giống nhau: false
=&gt; ghim cả chứng chỉ: gia hạn nào cũng làm cả đội thiết bị "mất kết nối".
=&gt; ghim khoá: sống qua gia hạn giữ khoá, chết khi đổi khoá — nên nạp thêm ghim dự phòng.
=&gt; ghim khoá + khoá dự phòng sinh sẵn: đổi khoá vẫn sống (hàng cuối).</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Option 1</span><span class="lz-t">Pin the whole certificate</span><span class="lz-d">Strictest, but public certificates are renewed often: every renewal cuts the whole fleet off until it is updated.</span></div>
<div class="lz-step"><span class="lz-k">Option 2</span><span class="lz-t">Pin the public key (SPKI)</span><span class="lz-d">Survives renewal if the key is kept. Dies when the key changes.</span></div>
<div class="lz-step"><span class="lz-k">Option 3</span><span class="lz-t">Pin key + backup key</span><span class="lz-d">Generate key B in advance, store it safely, load B's pin into devices from day one. You may switch to B whenever you like.</span></div>
<div class="lz-step"><span class="lz-k">Option 4</span><span class="lz-t">Pin the CA</span><span class="lz-d">Embed only your own root/intermediate CA. Renew leaf certificates freely; the risk sits in the CA key.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — pinning with no way to change it.</strong> Pinning raises safety but also creates a <em>way to brick your own fleet</em>: if the pin is hard-coded in firmware with no OTA and the certificate changes, you must collect every unit to update it. <strong>How to avoid it:</strong> always keep a backup pin, have OTA working <em>before</em> you pin, and put the expiry date in the team calendar (see "How it is done at a company").</p></div>
<p><strong>A suggestion for your project:</strong> run your own CA and embed exactly your root CA (option 4); it is the easiest way to be strict without breaking at every leaf renewal. Use option 3 when you rely on a public certificate and want to be stricter.</p>

<h3>7. Real-time clock and certificate expiry: the device's chicken-and-egg problem</h3>
<p>Checking certificate expiry needs to know <strong>what time it is now</strong>. But a freshly powered microcontroller <em>knows nothing</em>: its clock counts seconds since power-on, or sits at a default near 1970. To learn the time it must ask a time server over the network (NTP), yet a secure network connection needs the time. A short explanation: the <strong>RTC (real-time clock)</strong> is a seconds counter driven by an oscillator (often a 32.768 kHz crystal), which can run from a small battery when main power is off. With no battery, or a dead one, it returns to its default.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Power on</span><span class="lz-d">Time = 0 (1970), or an old stored time from a battery-backed RTC.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Join Wi-Fi</span><span class="lz-d">Joining Wi-Fi does not need the time yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Sync the time (NTP)</span><span class="lz-d">Ask a time server, reset the clock. Check "is this time plausible?" before continuing.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Only then open TLS</span><span class="lz-d">With the right time the expiry check means something. With no valid time: do NOT open TLS, retry.</span></div>
</div>
<p>This logic is written as plain C functions that run on your computer now and paste into firmware later (the professional way to test firmware: same code, different place to run it). The program has four parts: (a) the expiry check with four clock states; (b) clock drift; (c) the year-2038 bug; (d) TLS buffers versus RAM.</p>
<pre><code class="language-c">// 05 — logic "đồng hồ + hạn chứng chỉ" viết bằng C thuần: chạy trên máy tính, dán nguyên được vào firmware.
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef enum { CERT_OK, CERT_NOT_YET_VALID, CERT_EXPIRED } cert_status_t;

// Số ngày từ 1970-01-01 tới (y, m, d) theo lịch Gregory — thuật toán "days_from_civil" của Howard Hinnant.
static int64_t days_from_civil(int y, int m, int d) {
    y -= m &lt;= 2;
    int64_t era = (y &gt;= 0 ? y : y - 399) / 400;
    int64_t yoe = y - era * 400;
    int64_t doy = (153 * (m + (m &gt; 2 ? -3 : 9)) + 2) / 5 + d - 1;
    int64_t doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    return era * 146097 + doe - 719468;
}
static int64_t epoch_of(int y, int m, int d, int hh, int mm, int ss) {
    return days_from_civil(y, m, d) * 86400 + hh * 3600 + mm * 60 + ss;
}
static void civil_from_days(int64_t z, int *y, int *m, int *d) {
    z += 719468;
    int64_t era = (z &gt;= 0 ? z : z - 146096) / 146097;
    int64_t doe = z - era * 146097;
    int64_t yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    int64_t yy = yoe + era * 400;
    int64_t doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    int64_t mp = (5 * doy + 2) / 153;
    *d = (int)(doy - (153 * mp + 2) / 5 + 1);
    *m = (int)(mp &lt; 10 ? mp + 3 : mp - 9);
    *y = (int)(yy + (*m &lt;= 2));
}
static void fmt(int64_t t, char *out) {
    int y, m, d; int64_t days = t &gt;= 0 ? t / 86400 : -((-t + 86399) / 86400);
    int64_t rem = t - days * 86400; civil_from_days(days, &amp;y, &amp;m, &amp;d);
    sprintf(out, "%04d-%02d-%02d %02d:%02d:%02d", y, m, d, (int)(rem / 3600), (int)(rem % 3600 / 60), (int)(rem % 60));
}

// HÀM FIRMWARE: đúng thứ mà thư viện TLS làm với đồng hồ của bạn.
static cert_status_t cert_time_check(int64_t now, int64_t not_before, int64_t not_after) {
    if (now &lt; not_before) return CERT_NOT_YET_VALID;
    if (now &gt; not_after) return CERT_EXPIRED;
    return CERT_OK;
}
static const char *name_of(cert_status_t s) { return s == CERT_OK ? "OK" : s == CERT_NOT_YET_VALID ? "CHUA_TOI_HAN (not yet valid)" : "HET_HAN (expired)"; }

int main(void) {
    char a[32], b[32];
    int64_t nb = epoch_of(2026, 10, 1, 0, 0, 0), na = epoch_of(2027, 1, 1, 0, 0, 0);
    fmt(nb, a); fmt(na, b);
    printf("=== 05a. Một chứng chỉ có hiệu lực %s đến %s (UTC) ===&#92;n", a, b);
    struct { const char *ten; int64_t now; } dev[] = {
        { "Vừa cấp điện, RTC chưa chỉnh (0 giây)", 0 },
        { "Đã đồng bộ giờ (NTP): 2026-12-06 08:00", epoch_of(2026, 12, 6, 8, 0, 0) },
        { "Pin RTC cạn, về mốc 2000-01-01", epoch_of(2000, 1, 1, 0, 0, 0) },
        { "Đồng hồ nhảy sang 2027-01-01 00:00:01", epoch_of(2027, 1, 1, 0, 0, 1) },
    };
    for (int i = 0; i &lt; 4; i++) { fmt(dev[i].now, a); printf("%-42s | giờ thiết bị %s | %s&#92;n", dev[i].ten, a, name_of(cert_time_check(dev[i].now, nb, na))); }

    printf("&#92;n=== 05b. Đồng hồ trôi (ví dụ với giả định độ lệch ppm) ===&#92;n");
    double ppms[] = { 20.0, 100.0 }; // giả định ví dụ: thạch anh tốt 20 ppm, loại kém 100 ppm
    for (int i = 0; i &lt; 2; i++) {
        double per_day = ppms[i] * 1e-6 * 86400.0;
        printf("lệch %5.0f ppm: %.3f giây/ngày; sau 365 ngày lệch %.1f giây (%.1f phút); chạm 5 phút sau %.1f ngày&#92;n",
               ppms[i], per_day, per_day * 365, per_day * 365 / 60.0, 300.0 / per_day);
    }
    printf("lệch 5%% (ví dụ dao động RC thô): %.0f giây/ngày = %.0f phút/ngày&#92;n", 0.05 * 86400, 0.05 * 86400 / 60);
    int64_t issued = epoch_of(2026, 12, 6, 8, 0, 0);
    int64_t slow = issued - 600;   // thiết bị chậm 10 phút, chứng chỉ vừa cấp lúc 'issued'
    printf("chứng chỉ vừa cấp lúc notBefore; thiết bị chậm 600 giây =&gt; %s&#92;n", name_of(cert_time_check(slow, issued, issued + 90 * 86400)));

    printf("&#92;n=== 05c. Năm 2038 với time_t 32 bit có dấu ===&#92;n");
    fmt((int64_t)INT32_MAX, a);
    printf("INT32_MAX = %d giây =&gt; %s UTC&#92;n", INT32_MAX, a);
    int64_t na2 = epoch_of(2040, 1, 1, 0, 0, 0);
    uint32_t raw = (uint32_t)na2; int32_t t32; memcpy(&amp;t32, &amp;raw, 4);
    fmt(na2, a); fmt((int64_t)t32, b);
    printf("notAfter thật %s (= %lld giây); nhét vào int32 thành %d =&gt; hiểu là %s&#92;n", a, (long long)na2, t32, b);
    printf("đồng hồ thiết bị 2026-12-06, chứng chỉ hết hạn 2040 đọc sai: %s&#92;n", name_of(cert_time_check(issued, nb, (int64_t)t32)));

    printf("&#92;n=== 05d. Bộ đệm bản ghi TLS so với RAM ===&#92;n");
    const int rec = 16384;  // tối đa dữ liệu trong một bản ghi TLS (2^14 byte)
    printf("một bản ghi TLS tối đa %d byte; hai chiều (nhận + gửi) = %d byte&#92;n", rec, 2 * rec);
    printf("ATmega328P (SRAM 2048 byte): một bản ghi gấp %d lần toàn bộ RAM&#92;n", rec / 2048);
    printf("ESP32 (SRAM 520 KB = %d byte): hai bộ đệm chiếm %.1f%% tổng SRAM (heap trống thực tế thấp hơn nhiều)&#92;n", 520 * 1024, 100.0 * 2 * rec / (520 * 1024));
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 05-dong-ho-han-chung-chi 05-dong-ho-han-chung-chi.c -lm
./05-dong-ho-han-chung-chi</code></pre>
<div class="out">=== 05a. Một chứng chỉ có hiệu lực 2026-10-01 00:00:00 đến 2027-01-01 00:00:00 (UTC) ===
Vừa cấp điện, RTC chưa chỉnh (0 giây) | giờ thiết bị 1970-01-01 00:00:00 | CHUA_TOI_HAN (not yet valid)
Đã đồng bộ giờ (NTP): 2026-12-06 08:00 | giờ thiết bị 2026-12-06 08:00:00 | OK
Pin RTC cạn, về mốc 2000-01-01       | giờ thiết bị 2000-01-01 00:00:00 | CHUA_TOI_HAN (not yet valid)
Đồng hồ nhảy sang 2027-01-01 00:00:01 | giờ thiết bị 2027-01-01 00:00:01 | HET_HAN (expired)

=== 05b. Đồng hồ trôi (ví dụ với giả định độ lệch ppm) ===
lệch    20 ppm: 1.728 giây/ngày; sau 365 ngày lệch 630.7 giây (10.5 phút); chạm 5 phút sau 173.6 ngày
lệch   100 ppm: 8.640 giây/ngày; sau 365 ngày lệch 3153.6 giây (52.6 phút); chạm 5 phút sau 34.7 ngày
lệch 5% (ví dụ dao động RC thô): 4320 giây/ngày = 72 phút/ngày
chứng chỉ vừa cấp lúc notBefore; thiết bị chậm 600 giây =&gt; CHUA_TOI_HAN (not yet valid)

=== 05c. Năm 2038 với time_t 32 bit có dấu ===
INT32_MAX = 2147483647 giây =&gt; 2038-01-19 03:14:07 UTC
notAfter thật 2040-01-01 00:00:00 (= 2208988800 giây); nhét vào int32 thành -2085978496 =&gt; hiểu là 1903-11-25 17:31:44
đồng hồ thiết bị 2026-12-06, chứng chỉ hết hạn 2040 đọc sai: HET_HAN (expired)

=== 05d. Bộ đệm bản ghi TLS so với RAM ===
một bản ghi TLS tối đa 16384 byte; hai chiều (nhận + gửi) = 32768 byte
ATmega328P (SRAM 2048 byte): một bản ghi gấp 8 lần toàn bộ RAM
ESP32 (SRAM 520 KB = 532480 byte): hai bộ đệm chiếm 6.2% tổng SRAM (heap trống thực tế thấp hơn nhiều)</div>
<p>Note: the results in (a) below assume the library <em>does</em> check expiry (see the trap in section 4). <strong>(a)</strong> <em>If the library has expiry checking on:</em> a device just powered on with an unset RTC (time 1970) sees <em>every</em> current certificate as "not yet valid", so it cannot connect even though everything else is right; a dead RTC battery returning to 2000 does the same; a clock that jumps into the future does the opposite: "expired". <em>If the library has expiry checking off</em> (the ESP-IDF default per its Kconfig): the validity dates are ignored, so the device still connects with a wrong clock, but it also accepts certificates that have already expired, which is a lost layer of protection. You cannot be sure which case your build is (Arduino-ESP32 ships a prebuilt library whose configuration may differ from plain ESP-IDF), so: print <code>time()</code> to Serial and test on a <em>real board</em> with a deliberately expired certificate (like case 4) to see whether it is rejected or let through. Either way you <strong>still must sync the clock before opening TLS</strong>: so that expiry checking (when on) means something, and because logs, data timestamps and tokens all need the right time. <strong>(b)</strong> The ppm numbers are <em>example assumptions</em> (20 ppm is about a good crystal, 100 ppm about a poor one; the 5% rough RC oscillator is likewise just an illustration): at 20 ppm the clock drifts about 1.7 seconds per day, adding up to 10 minutes after a year. Not a disaster, but if a certificate was just issued and the clock is 10 minutes slow, the device refuses until the time catches up. <strong>Re-sync periodically</strong>; never trust the RTC forever. <strong>(c)</strong> A signed 32-bit <code>time_t</code> overflows at 03:14:07 UTC on 19 January 2038. A certificate expiring in 2040, read into a 32-bit number, becomes the year 1903 and is judged "expired": a perfectly good certificate is rejected because of the <em>data type</em>. Use 64-bit time for everything about expiry. <strong>(d)</strong> A TLS record buffer of up to 16,384 bytes is 8 times the whole RAM of the ATmega328P. The 6.2% for the ESP32 is computed on the <em>total</em> 520 KB SRAM; the truly free heap is much lower because Wi-Fi, LwIP, FreeRTOS and your application already take a share (the heap usable by an application is often about 300 KB or less, depending on configuration). The two buffers are not the whole cost either: one real handshake on an ESP32 typically needs a few tens of KB of RAM at its peak (buffers, certificates, big-number working memory). That is a rough figure: <strong>measure on the real board</strong> with <code>ESP.getFreeHeap()</code> before and <code>ESP.getMinFreeHeap()</code> after the handshake (the 🔌 skeleton already prints both).</p>
<p><strong>A related incident:</strong> Ariane 5, flight 501 (4 June 1996), destroyed itself because the guidance software converted a 64-bit floating-point number to a 16-bit integer and it overflowed. The same family of bug, "a number type too narrow", as the 32-bit <code>time_t</code> above; the difference is that yours is far milder if you test it as in this demo.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — opening TLS before the clock is synced, then "fixing" it with setInsecure().</strong> The most common mistake in student projects: TLS will not connect (when the library checks expiry) because the time is still 1970; the learner sees a certificate error and switches certificate checking off to get rid of the annoyance. The correct fix is to sync the time first (the 🔌 section below), and if there is no time, <em>do not open</em> the connection (do not lower your security standard).</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi, a new ESP32 project</a> (it runs without signing in). Wokwi's "Wokwi-GUEST" Wi-Fi network is simulated, needs <strong>no password</strong>, and reaches the Internet from inside the simulation.</p>
<table>
<thead><tr><th>Part</th><th>Pin ⇒ pin</th></tr></thead>
<tbody>
<tr><td>ESP32 DevKit (already in a new project)</td><td>No external wiring. Only the Serial Monitor (virtual serial port) is used.</td></tr>
</tbody>
</table>
<p>Paste the code into <code>sketch.ino</code> and press ▶:</p>
<pre><code class="language-cpp">#include &lt;WiFi.h&gt;
#include &lt;time.h&gt;

// Floor: 2026-01-01 00:00:00 UTC. A time below this means the clock was NOT synced yet.
const time_t FLOOR_TIME = 1767225600;

bool clockLooksValid() { return time(nullptr) &gt; FLOOR_TIME; }

void setup() {
  Serial.begin(115200);
  Serial.printf("Luc khoi dong: time()=%ld&#92;n", (long)time(nullptr));

  WiFi.begin("Wokwi-GUEST", "", 6);                 // Wokwi's simulated Wi-Fi, no password
  while (WiFi.status() != WL_CONNECTED) delay(200);

  configTime(0, 0, "pool.ntp.org", "time.nist.gov"); // ask a time server (NTP) to set the clock; offset 0 = UTC
  uint32_t t0 = millis();
  while (!clockLooksValid() &amp;&amp; millis() - t0 &lt; 15000) delay(200);

  if (!clockLooksValid()) {                          // no synced clock =&gt; do NOT open TLS
    Serial.println("Khong dong bo duoc gio -&gt; KHONG mo TLS");
    return;
  }
  time_t now = time(nullptr);
  struct tm tmv;
  gmtime_r(&amp;now, &amp;tmv);                              // convert seconds since 1970 into a date
  char buf[32];
  strftime(buf, sizeof buf, "%Y-%m-%d %H:%M:%S", &amp;tmv);
  Serial.printf("Da dong bo: %s UTC (time()=%ld)&#92;n", buf, (long)now);
}

void loop() {}</code></pre>
<p><strong>You will see</strong> (an expected description, not a result run here): the first line prints <code>time()</code> near 0; after a moment of joining Wi-Fi and asking NTP, the second line prints the current date and time (year 2026 or later) with a much larger <code>time()</code> value. If the virtual network does not answer NTP within 15 seconds, the program prints "Khong dong bo duoc gio -> KHONG mo TLS" (clock not synced, TLS not opened): the correct handling when there is no time.</p>
<p>The code below is the <strong>skeleton</strong> of MQTT over TLS on the ESP32 (add the <code>PubSubClient</code> library in Wokwi's Library Manager tab). It needs a TLS broker and the PEM of the root CA; right below the skeleton are two concrete routes to get both. The two <code>heap</code> lines print free RAM so you can measure the handshake cost:</p>
<pre><code class="language-cpp">#include &lt;WiFi.h&gt;
#include &lt;WiFiClientSecure.h&gt;
#include &lt;PubSubClient.h&gt;
#include &lt;time.h&gt;

const char* MQTT_HOST = "broker.your-domain.example";  // REPLACE with your broker (the certificate must be issued for exactly this name)
const int   MQTT_PORT = 8883;                      // 8883 = MQTT over TLS (1883 = plain MQTT)

// Paste the PEM of the ROOT CA that issued the broker certificate between R"EOF( and )EOF".
const char ROOT_CA[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
...paste the root CA here...
-----END CERTIFICATE-----
)EOF";

WiFiClientSecure tlsClient;
PubSubClient mqtt(tlsClient);

bool syncClock() {                                 // step 1: have the correct time BEFORE the TLS handshake
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  uint32_t t0 = millis();
  while (time(nullptr) &lt; 1767225600L &amp;&amp; millis() - t0 &lt; 15000) delay(200);
  return time(nullptr) &gt;= 1767225600L;
}

void setup() {
  Serial.begin(115200);
  WiFi.begin("Wokwi-GUEST", "", 6);
  while (WiFi.status() != WL_CONNECTED) delay(200);

  if (!syncClock()) { Serial.println("Khong co gio -&gt; dung lai"); return; }

  tlsClient.setCACert(ROOT_CA);                    // step 2: trust only this CA. NEVER use setInsecure() in a product
  mqtt.setServer(MQTT_HOST, MQTT_PORT);

  Serial.printf("heap truoc: %u&#92;n", ESP.getFreeHeap());       // measure free RAM before the TLS handshake
  if (mqtt.connect("esp32-demo", "dev1", "your-password")) {   // step 3: TLS handshake first, only then the MQTT password is sent
    mqtt.publish("nha/phong-khach/nhiet-do", "27.5");
    Serial.println("Da gui qua TLS");
  } else {
    char err[100];
    tlsClient.lastError(err, sizeof err);          // why TLS failed (wrong CA, wrong name, wrong clock...)
    Serial.printf("That bai: mqtt=%d, tls=%s&#92;n", mqtt.state(), err);
  }
  Serial.printf("heap thap nhat: %u&#92;n", ESP.getMinFreeHeap());  // lowest free RAM since boot: roughly the handshake peak
}

void loop() { mqtt.loop(); }</code></pre>
<p>(This part runs on Wokwi/a real board: see 🔌; the expiry logic is the same as demo 05 above.) The order matters: <strong>time → CA → handshake → MQTT password</strong>. To get the PEM of a root CA from any HTTPS site, use the browser's certificate viewer and export the root CA at the top of the chain (PEM/Base64 format). If <code>connect</code> fails, print <code>lastError</code> and compare it with the error table in section 4: a wrong CA, a wrong name and a wrong clock have different symptoms.</p>
<h4>Run it now: two routes to a TLS broker and the CA's PEM</h4>
<p><strong>Route A: your own Mosquitto, with the CA taken from <code>mini-ca.mjs</code></strong> (good for a real ESP32 board on the same network, and for testing from the command line on your machine). The server name in the certificate must be the name the firmware calls (do not call by IP). The file <code>07-xuat-pem.mjs</code> reuses <code>mini-ca.mjs</code>: it writes <code>root.pem</code> (the root CA's PEM: what you paste into <code>ROOT_CA</code> in the firmware), <code>broker.crt</code> and <code>broker.key</code> (for the broker).</p>
<pre><code class="language-javascript">// 07 — xuất CA gốc + chứng chỉ broker + khoá riêng ra tệp PEM để dựng Mosquitto TLS (cổng 8883) và nạp CA vào firmware.
import fs from 'node:fs';
import { makeCert, newKey, x509, DAY } from './mini-ca.mjs';
const host = process.argv[2] || 'broker.demo.local';          // tên máy chủ: PHẢI khớp tên firmware dùng để kết nối
const dir = process.argv[3] || 'pki';
const now = Date.now(), ca = newKey(), srv = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: ca.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 3650 * DAY, isCA: true });
const leaf = makeCert({ subjectCN: host, issuerCN: 'Demo Root CA', pubKey: srv.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 365 * DAY, dns: [host], serial: 2 });
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/root.pem&#96;, root.pem);                 // CA gốc: nhúng vào firmware (ROOT_CA) và đưa cho mosquitto_pub --cafile
fs.writeFileSync(&#96;&#36;{dir}/broker.crt&#96;, leaf.pem);               // chứng chỉ broker (Mosquitto: certfile)
fs.writeFileSync(&#96;&#36;{dir}/broker.key&#96;, srv.privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });  // khoá riêng broker (Mosquitto: keyfile) — GIỮ KÍN
// CA gốc chỉ cần khoá CÔNG KHAI trong firmware; khoá riêng của CA cất ngoài máy (ở đây ta bỏ đi vì chỉ là demo).
const L = x509(leaf.pem);
console.log('=== 07. Xuất PEM cho Mosquitto TLS ===');
console.log(&#96;tệp trong &#36;{dir}/: &#36;{fs.readdirSync(dir).sort().join(', ')}&#96;);
console.log(&#96;root.pem bắt đầu bằng: &#36;{root.pem.split('&#92;n')[0]}  (rồi các dòng Base64, kết thúc bằng -----END CERTIFICATE-----)&#96;);
console.log(&#96;broker.crt do root.pem cấp: &#36;{L.checkIssued(x509(root.pem))}; khớp tên "&#36;{host}": &#36;{L.checkHost(host) !== undefined}&#96;);
console.log('mosquitto.conf cần: listener 8883 / cafile root.pem / certfile broker.crt / keyfile broker.key');</code></pre>
<pre><code class="language-bash">node 07-xuat-pem.mjs broker.demo.local pki</code></pre>
<div class="out">=== 07. Xuất PEM cho Mosquitto TLS ===
tệp trong pki/: broker.crt, broker.key, root.pem
root.pem bắt đầu bằng: -----BEGIN CERTIFICATE-----  (rồi các dòng Base64, kết thúc bằng -----END CERTIFICATE-----)
broker.crt do root.pem cấp: true; khớp tên "broker.demo.local": true
mosquitto.conf cần: listener 8883 / cafile root.pem / certfile broker.crt / keyfile broker.key</div>
<p>Install Mosquitto (<code>brew install mosquitto</code> or <code>apt install mosquitto mosquitto-clients</code>), create a <code>mosquitto.conf</code> file and a password file, then run:</p>
<pre><code class="language-text">listener 8883
cafile pki/root.pem
certfile pki/broker.crt
keyfile pki/broker.key
allow_anonymous false
password_file passwd</code></pre>
<pre><code class="language-bash">mosquitto_passwd -c passwd dev1
mosquitto -c mosquitto.conf
# second terminal: map the name to the broker machine (on your own machine: add "127.0.0.1 broker.demo.local" to the hosts file)
mosquitto_pub -h broker.demo.local -p 8883 --cafile pki/root.pem -u dev1 -P "matkhau-cua-ban" -t nha/phong-khach/nhiet-do -m 27.5</code></pre>
<p>Done when <code>mosquitto_pub</code> finishes without an error; drop <code>--cafile</code> and you will see a certificate verification error (just like case 1 in section 4). Then paste the full contents of <code>pki/root.pem</code> into <code>ROOT_CA</code> and set <code>MQTT_HOST</code> to <code>broker.demo.local</code> (this name must resolve from the ESP32: use your router's DNS or a real domain name pointing at the broker machine). <strong>Wokwi runs in the cloud, so it cannot reach your computer or your LAN</strong> (Wokwi's private gateway is a separate feature); for Wokwi use route B.</p>
<p><strong>Route B: the public test broker <code>test.mosquitto.org</code></strong> (works inside Wokwi, nothing to set up). Port <strong>8883</strong> is encrypted MQTT with no login required (a fake username/password is accepted) and uses their own CA: download <code>https://test.mosquitto.org/ssl/mosquitto.org.crt</code> and paste it into <code>ROOT_CA</code>. Port <strong>8885</strong> is encrypted with login, test account <code>rw</code> / password <code>readwrite</code> (public, everyone knows it). <strong>Note:</strong> the certificate on 8883 carries the name only in the CN field, with no SAN; modern OpenSSL/Node therefore report "hostname mismatch", while mbedTLS usually still accepts the CN fallback (I have not run it on a board to confirm, so try it yourself). If it is rejected, use port <strong>8886</strong>: it uses a Let's Encrypt certificate (with a SAN), so <code>ROOT_CA</code> is <em>ISRG Root X1</em> (download <code>https://letsencrypt.org/certs/isrgrootx1.pem</code>): the same root as the incident in section 3. This is a public broker and anyone can read every message: send fake data only, put a random suffix in the topic, never use a real password.</p>
<div class="callout danger"><p><strong>Safety and ethics:</strong> only try this on your own broker and devices. Do not send your real passwords through a public broker even with TLS (anyone can read messages on a public broker), and do not paste a real private key into public code.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Choose the trust model at the start:</strong> private CA for the fleet or a public CA; what to pin; whether device-side certificates are needed. Write it in the design document and review it like a circuit schematic review.</li>
<li><strong>Per-device certificates at manufacture (provisioning):</strong> the private key is generated <em>inside</em> the device or a security chip and never leaves it; the production line takes only the public key to issue the certificate.</li>
<li><strong>An expiry calendar:</strong> every certificate (broker, CA, device certificates) has an end date in the monitoring system, with alerts weeks ahead (tie it to the <a href="/courses/observability-monitoring">Observability course</a>). Most certificate incidents are <em>forgotten renewals</em>, not hacks.</li>
<li><strong>Testing:</strong> automated cases for an expired certificate, a wrong name, a not-yet-valid certificate, an unknown CA (like demo 03), and for a device that boots with no time; this is the kind of code that is easy to test on a computer (lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>).</li>
<li><strong>An update path for the CA store and pins</strong> (signed OTA, lesson 14.3), tested <em>before</em> shipping; measure memory (peak RAM during the handshake) on the real board, not only on the bench.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Why does an IoT device that has just powered on fail to connect over TLS even though the certificate is right?"</strong> It depends: <em>if</em> the library has expiry checking on (mbedTLS with <code>MBEDTLS_HAVE_TIME_DATE</code>), an unsynced clock (time 1970) makes the certificate "not yet valid" and the handshake fails; <em>if</em> it is off (the ESP-IDF default) the dates are ignored so it connects anyway, but it also accepts expired certificates. Other causes with the same symptom: a missing or wrong CA, a wrong name (section 4), so print <code>time()</code> and <code>lastError</code> to tell them apart. Either way, sync the clock (RTC/NTP) and check it is plausible <em>before</em> opening TLS, retry with back-off; do not turn certificate checking off. And you test on a real board to learn which case your build is.</li>
<li><strong>"What do you lose by using setInsecure() or rejectUnauthorized:false?"</strong> Authentication: the data is still encrypted but to anyone who claims to be the server, so a man in the middle can read and change everything (demo 03, case 7). Acceptable only for a quick test, never in a product.</li>
<li><strong>"What are the pros and cons of certificate pinning? What do you pin?"</strong> Pro: protects against a compromised or mistaken CA (DigiNotar 2011). Con: renewing without an update path cuts the whole fleet off. Usually pin the public key or a private CA, with a backup key and a working OTA.</li>
<li><strong>"Why is TLS hard on an Arduino UNO?"</strong> One TLS record of up to 16 KB is larger than the whole 2 KB SRAM, plus heavy public-key maths the chip cannot accelerate in hardware: usually another module handles it, or you use a chip such as the ESP32.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder <code>tls-lab</code>, copy in <code>mini-ca.mjs</code> and <code>mqtt-tiny.mjs</code>, and run <code>01</code> to <code>04</code> and <code>06</code> with <code>node</code> (Node 22+), then build/run <code>05</code> with <code>cc -std=c11</code>.</li>
<li>In <code>03-xac-thuc-chung-chi.mjs</code> add a case 8: an expired certificate but the client sets <code>rejectUnauthorized:false</code>. Confirm it connects and write one sentence on why that is dangerous.</li>
<li>In <code>05-dong-ho-han-chung-chi.c</code> add to the <code>dev[]</code> array a device whose time is 2026-09-30 23:00 (exactly 1 hour before <code>notBefore</code>) and change the <code>for</code> loop to <code>i &lt; 5</code>. Predict the result before running.</li>
<li>Run <code>fw-dong-ho</code> on Wokwi and capture your own "Da dong bo" line.</li>
<li>Run <code>node 07-xuat-pem.mjs broker.demo.local pki</code>, then check it with <code>openssl verify -CAfile pki/root.pem pki/broker.crt</code> (on a machine with OpenSSL).</li>
</ol><p><strong>Done when:</strong> the output of 03 has a case 8 line reporting that the connection succeeded; the new line in 05 prints the result you predicted (certificate not yet valid); Wokwi's Serial Monitor prints a date in 2026 or later; <code>openssl verify</code> prints <code>pki/broker.crt: OK</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">TLS (Transport Layer Security)</span><span class="v">The encryption + authentication layer beneath application protocols such as MQTT and HTTP.</span></div>
<div class="kv"><span class="k">Certificate / X.509</span><span class="v">A signed statement: subject name, public key, validity period, issuer.</span></div>
<div class="kv"><span class="k">CA, Root CA (certificate authority)</span><span class="v">The party the device trusts in advance; the root CA is embedded in the device.</span></div>
<div class="kv"><span class="k">Handshake</span><span class="v">The first phase of TLS: agree on a cipher suite, check the certificate, compute the session key.</span></div>
<div class="kv"><span class="k">Certificate pinning</span><span class="v">Additionally compare against a known fingerprint; refuse even certificates signed by a valid CA.</span></div>
<div class="kv"><span class="k">SPKI (Subject Public Key Info)</span><span class="v">The part of a certificate holding the public key; hashing it gives a pin that survives renewal.</span></div>
<div class="kv"><span class="k">RTC (real-time clock)</span><span class="v">A seconds counter, possibly battery-backed; needed to check certificate expiry.</span></div>
<div class="kv"><span class="k">NTP (Network Time Protocol)</span><span class="v">Asks a time server to set the device clock.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Plain MQTT exposes even the password; MQTT over TLS (port 8883) hides the content but not the fact that a connection exists.</li>
<li>Encryption is not enough: you must <strong>authenticate</strong> the server through the certificate chain; <code>setInsecure()</code> turns TLS into a lock shared with a stranger.</li>
<li>If the library checks expiry it needs a correct clock (time 1970 makes certificates "not yet valid"); if it does not, it accepts expired certificates. Either way: sync the time (NTP) first, and with no time do not open TLS.</li>
<li>The CA store in firmware is frozen at build time; you need OTA to change it (Let's Encrypt 2021).</li>
<li>Pinning the public key (with a backup pin) or embedding your own CA balances strictness against bricking your own fleet.</li>
<li>TLS costs RAM, flash and computing power: an ESP32 can do it, an UNO cannot.</li>
</ul>

<a class="link-card" href="https://mqtt.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">mqtt.org</span><span class="lc-sub">The home of the MQTT standard: the specification and lists of brokers/clients.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/tls.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Node.js: tls module</span><span class="lc-sub">Documentation for the <code>ca</code>, <code>servername</code> and <code>rejectUnauthorized</code> options demo 03 uses.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/protocols/mbedtls.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF: mbedTLS</span><span class="lc-sub">mbedTLS configuration on the ESP32, including the expiry-check option and memory.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi: ESP32 Wi-Fi</span><span class="lc-sub">How to use the simulated "Wokwi-GUEST" Wi-Fi network to run code that needs the network.</span></span>
</a>
<a class="link-card" href="/courses/applied-cryptography">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Applied Cryptography course</span><span class="lc-sub">Further reading on TLS, digital signatures and key exchange in more depth.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.2 · Bảo mật và độ tin cậy thiết bị IoT</span>
<h2>TLS chỉ có nghĩa khi thiết bị biết đúng giờ và biết mình đang tin ai</h2>
<p class="lead">Thêm chữ "S" vào cổng kết nối không tự làm thiết bị an toàn. TLS (lớp bảo mật truyền tin) chỉ bảo vệ được bạn khi thiết bị <strong>kiểm tra đúng chứng chỉ</strong>, <strong>có đồng hồ đúng</strong> để biết chứng chỉ còn hạn, và <strong>có đủ bộ nhớ</strong> để chạy nó. Bài này cho bạn thấy từng mắt xích chạy thật trên máy tính (chứng chỉ tự dựng, kẻ nghe lén, kẻ giả mạo, ghim chứng chỉ, đồng hồ sai), rồi đưa chúng vào ESP32 trên Wokwi.</p>

<h3>0. Vì sao MQTT thường là "bưu thiếp" và TLS là "phong bì khoá kín"</h3>
<p>↪ <strong>Đã học ở IOT102 10.2:</strong> các biện pháp phòng vệ cơ bản, trong đó có mã hoá đường truyền (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">10.2</a>). Bài này đi sâu: <em>bên trong</em> TLS làm gì, vì sao nó dễ hỏng trên vi điều khiển, và thiết bị phải kiểm tra những gì. Bài trước (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1</a>) đã chỉ ra mật khẩu mặc định và khoá trong firmware; còn bài này bảo vệ thứ nằm <em>trên đường truyền</em>. MQTT (giao thức nhắn tin kiểu "bưu điện") bạn đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">bài 13.1</a>.</p>
<p><strong>Liên tưởng đời thường.</strong> MQTT thường giống <em>bưu thiếp</em>: ai chuyền tay nó trên đường (người đưa thư, người cùng quán cà phê dùng chung Wi-Fi) đều đọc được. TLS là <em>phong bì khoá kín</em> kèm <em>chứng minh thư của người nhận</em>: chỉ người nhận thật mới mở được, và bạn kiểm tra được đúng người đó trước khi gửi.</p>
<p><strong>Tình huống thật.</strong> Trong đồ án nhóm ở trường, ESP32 của bạn gửi nhiệt độ lên broker bằng Wi-Fi ký túc xá hoặc quán cà phê. Ai cùng mạng và biết cách bắt gói tin đều có thể đọc tên topic, giá trị, <strong>và cả tên đăng nhập/mật khẩu MQTT</strong> (gói CONNECT mang chúng ở dạng chữ trần). Nếu bạn dùng chung mật khẩu đó ở nơi khác, thì mất luôn chỗ khác.</p>
<p>TLS cho ba thứ khác nhau. Đừng nhầm, vì phần lớn lỗi nằm ở thứ thứ ba:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Bí mật (confidentiality)</span><span class="v">Người nghe lén chỉ thấy dữ liệu vô nghĩa. Làm bằng mã hoá đối xứng (AES).</span></div>
<div class="kv"><span class="k">Toàn vẹn (integrity)</span><span class="v">Ai sửa dù một bit trên đường, bên nhận phát hiện ngay. Làm bằng thẻ xác thực của chế độ GCM (Galois/Counter Mode: chế độ AES vừa mã hoá vừa tạo ra một "thẻ" nhỏ để bên nhận kiểm dữ liệu có bị sửa không).</span></div>
<div class="kv"><span class="k">Xác thực (authentication)</span><span class="v">Biết chắc đang nói chuyện với đúng máy chủ. Làm bằng chứng chỉ và chữ ký số. <strong>Đây là phần thiết bị hay bỏ qua.</strong></span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ứng dụng: MQTT</span><span class="lz-v">CONNECT, PUBLISH, SUBSCRIBE: những gì bài 13.1 đã dạy. Không đổi gì.</span></div>
<div class="lz-layer"><span class="lz-k">TLS (bài này)</span><span class="lz-v">Bắt tay, kiểm chứng chỉ, mã hoá từng "bản ghi" (record). Nằm giữa ứng dụng và TCP.</span></div>
<div class="lz-layer"><span class="lz-k">TCP</span><span class="lz-v">Đưa byte đi đủ và đúng thứ tự (xem <a href="/courses/networking-for-developers">khoá Mạng cho lập trình viên</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Wi-Fi / Ethernet</span><span class="lz-v">Sóng và dây. Ai ở gần đều "nghe" được sóng.</span></div>
</div>
<p>Cổng quy ước: MQTT thường dùng <strong>1883</strong>, MQTT qua TLS dùng <strong>8883</strong> (được IANA đăng ký là "secure-mqtt"). Gói MQTT giữ nguyên, chỉ bọc thêm một lớp TLS ở dưới.</p>

<h3>1. Chạy thử từng bước: kẻ nghe lén thấy gì trên dây?</h3>
<p>Ta dựng trong <em>một</em> chương trình Node.js (cần Node 22 trở lên, không cài gói, chỉ dùng cổng 127.0.0.1 trong máy bạn): hai broker MQTT giả (một thường, một TLS) và một <strong>proxy nghe lén</strong> chép mọi byte đi qua. Đầu tiên bạn tạo thư mục <code>tls-lab</code> và chép vào hai tệp dùng chung (tệp <code>mini-ca.mjs</code> ở mục 3 sẽ giải thích):</p>
<pre><code class="language-javascript">// mqtt-tiny.mjs — MQTT 3.1.1 tối giản (CONNECT có user/pass, CONNACK, PUBLISH QoS 0) chạy trên BẤT KỲ socket nào (net hoặc tls).
export const str = (s) =&gt; { const b = Buffer.from(s, 'utf8'); return Buffer.concat([Buffer.from([b.length &gt;&gt; 8, b.length &amp; 255]), b]); };
const varint = (n) =&gt; { const b = []; do { let d = n % 128; n = Math.floor(n / 128); if (n &gt; 0) d |= 128; b.push(d); } while (n &gt; 0); return Buffer.from(b); };
const pkt = (type, flags, body) =&gt; Buffer.concat([Buffer.from([(type &lt;&lt; 4) | flags]), varint(body.length), body]);
export const connect = (clientId, user, pass) =&gt; pkt(1, 0, Buffer.concat([str('MQTT'), Buffer.from([4, 0xc2, 0, 60]), str(clientId), str(user), str(pass)]));
export const publish = (topic, payload) =&gt; pkt(3, 0, Buffer.concat([str(topic), Buffer.from(payload)]));
export const CONNACK_OK = Buffer.from([0x20, 0x02, 0x00, 0x00]);
export const CONNACK_BAD = Buffer.from([0x20, 0x02, 0x00, 0x05]); // 5 = không được phép
// Broker: gắn vào một socket; gọi onPublish(topic, payload) khi nhận PUBLISH.
export function brokerAttach(sock, { user, pass, onPublish, onLog = () =&gt; {} }) {
  let buf = Buffer.alloc(0), ok = false;
  sock.on('data', (c) =&gt; {
    buf = Buffer.concat([buf, c]);
    while (buf.length &gt;= 2) {
      let mult = 1, n = 0, i = 1, b;
      do { b = buf[i++]; n += (b &amp; 127) * mult; mult *= 128; } while (b &amp; 128 &amp;&amp; i &lt; buf.length);
      if (buf.length &lt; i + n) return;
      const type = buf[0] &gt;&gt; 4, body = buf.subarray(i, i + n); buf = buf.subarray(i + n);
      if (type === 1) {
        let p = 2 + body.readUInt16BE(0) + 4; const rd = () =&gt; { const l = body.readUInt16BE(p); const s = body.toString('utf8', p + 2, p + 2 + l); p += 2 + l; return s; };
        const cid = rd(), u = rd(), pw = rd(); ok = u === user &amp;&amp; pw === pass;
        onLog(&#96;broker: CONNECT từ "&#36;{cid}" ⇒ &#36;{ok ? 'cho vào' : 'từ chối'}&#96;);
        sock.write(ok ? CONNACK_OK : CONNACK_BAD);
      } else if (type === 3 &amp;&amp; ok) {
        const l = body.readUInt16BE(0); onPublish(body.toString('utf8', 2, 2 + l), body.subarray(2 + l).toString('utf8'));
      }
    }
  });
}</code></pre>
<p><code>mqtt-tiny.mjs</code> chỉ viết lại đúng cấu trúc gói MQTT 3.1.1: byte đầu là loại gói (1 = CONNECT, 3 = PUBLISH), kế đó là độ dài, rồi nội dung. Nó chạy được trên <em>mọi</em> socket, kể cả socket TLS: đó chính là ý nghĩa của "bọc TLS bên dưới". Tệp <code>mini-ca.mjs</code> (mục 3) chép vào cùng thư mục, rồi:</p>
<pre><code class="language-javascript">// 02 — kẻ nghe lén trên đường truyền (proxy cục bộ) so sánh MQTT thường (cổng 1883 kiểu) và MQTT qua TLS (8883 kiểu).
import net from 'node:net';
import tls from 'node:tls';
import { makeCert, newKey, DAY } from './mini-ca.mjs';
import { connect, publish, brokerAttach } from './mqtt-tiny.mjs';
const now = Date.now(), ca = newKey(), srv = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: ca.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 365 * DAY, isCA: true });
const leaf = makeCert({ subjectCN: 'broker.demo.local', issuerCN: 'Demo Root CA', pubKey: srv.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 90 * DAY, dns: ['broker.demo.local'], serial: 2 });
const SECRET = 'matkhau-thiet-bi-42';
const got = [];
const onPublish = (t, p) =&gt; got.push(&#96;&#36;{t} = &#36;{p}&#96;);
const BROKER_PLAIN = 18701, PROXY_PLAIN = 18702, BROKER_TLS = 18703, PROXY_TLS = 18704;

// broker thường và broker TLS
const bPlain = net.createServer((s) =&gt; brokerAttach(s, { user: 'dev1', pass: SECRET, onPublish })).listen(BROKER_PLAIN, '127.0.0.1');
const bTls = tls.createServer({ key: srv.privateKey.export({ type: 'pkcs8', format: 'pem' }), cert: leaf.pem }, (s) =&gt; brokerAttach(s, { user: 'dev1', pass: SECRET, onPublish })).listen(BROKER_TLS, '127.0.0.1');

// "kẻ nghe lén": proxy chép mọi byte đi qua rồi chuyển tiếp
function wiretap(listenPort, targetPort, bucket) {
  return net.createServer((c) =&gt; {
    const up = net.connect(targetPort, '127.0.0.1');
    c.on('data', (d) =&gt; { bucket.push(d); up.write(d); }); up.on('data', (d) =&gt; c.write(d));
    c.on('close', () =&gt; up.destroy()); up.on('close', () =&gt; c.destroy()); c.on('error', () =&gt; {}); up.on('error', () =&gt; {});
  }).listen(listenPort, '127.0.0.1');
}
const seenPlain = [], seenTls = [];
const pPlain = wiretap(PROXY_PLAIN, BROKER_PLAIN, seenPlain), pTls = wiretap(PROXY_TLS, BROKER_TLS, seenTls);
const wait = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
await wait(100);

// thiết bị 1: MQTT thường
await new Promise((res) =&gt; { const s = net.connect(PROXY_PLAIN, '127.0.0.1', () =&gt; { s.write(Buffer.concat([connect('esp32-a', 'dev1', SECRET), publish('nha/phong-khach/nhiet-do', '27.5')])); setTimeout(() =&gt; { s.end(); res(); }, 200); }); });
// thiết bị 2: MQTT qua TLS, tin cậy CA gốc
await new Promise((res) =&gt; { const s = tls.connect({ port: PROXY_TLS, host: '127.0.0.1', servername: 'broker.demo.local', ca: root.pem }, () =&gt; { s.write(Buffer.concat([connect('esp32-b', 'dev1', SECRET), publish('nha/phong-khach/nhiet-do', '27.5')])); setTimeout(() =&gt; { s.end(); res(); }, 200); }); s.on('error', (e) =&gt; { console.log('lỗi', e.code); res(); }); });

const p = Buffer.concat(seenPlain), t = Buffer.concat(seenTls);
const hex = (b, n) =&gt; b.subarray(0, n).toString('hex').match(/../g).join(' ');
console.log('=== 02. Kẻ nghe lén thấy gì trên dây? ===');
console.log(&#96;Broker nhận được &#36;{got.length} tin: &#36;{got.length === 2 ? 'cả hai thiết bị đều gửi được' : '?'}&#96;);
console.log('--- MQTT thường ---');
console.log(&#96;byte thấy trên dây: &#36;{p.length &gt; 0 ? 'có' : 'không'}; chứa mật khẩu "&#36;{SECRET}": &#36;{p.includes(SECRET)}&#96;);
console.log(&#96;chứa tên topic "nha/phong-khach": &#36;{p.includes('nha/phong-khach')}; chứa giá trị "27.5": &#36;{p.includes('27.5')}&#96;);
console.log(&#96;24 byte đầu (hex): &#36;{hex(p, 24)}&#96;);
console.log(&#96;24 byte đầu (chữ): &#36;{JSON.stringify(p.subarray(0, 24).toString('latin1').replace(/[^&#92;x20-&#92;x7e]/g, '.'))}&#96;);
console.log(&#96;mật khẩu bắt đầu ở byte số &#36;{p.indexOf(SECRET)} (sau 24 byte đầu), tức là vẫn nằm trọn trong gói CONNECT đầu tiên: &#36;{p.indexOf(SECRET) &gt;= 24}&#96;);
console.log('--- MQTT qua TLS ---');
console.log(&#96;byte thấy trên dây: &#36;{t.length &gt; 0 ? 'có' : 'không'}; chứa mật khẩu: &#36;{t.includes(SECRET)}&#96;);
console.log(&#96;chứa tên topic: &#36;{t.includes('nha/phong-khach')}; chứa giá trị "27.5": &#36;{t.includes('27.5')}&#96;);
console.log(&#96;byte đầu tiên = 0x&#36;{t[0].toString(16)} (0x16 = "handshake" của TLS), phiên bản ghi 0x&#36;{t.subarray(1, 3).toString('hex')}&#96;);
console.log('=&gt; TLS không giấu việc "có kết nối"; nó giấu NỘI DUNG (mật khẩu, topic, giá trị).');
[bPlain, bTls, pPlain, pTls].forEach((x) =&gt; x.close());
setTimeout(() =&gt; process.exit(0), 100);</code></pre>
<pre><code class="language-bash">node 02-mqtt-nghe-len.mjs</code></pre>
<div class="out">=== 02. Kẻ nghe lén thấy gì trên dây? ===
Broker nhận được 2 tin: cả hai thiết bị đều gửi được
--- MQTT thường ---
byte thấy trên dây: có; chứa mật khẩu "matkhau-thiet-bi-42": true
chứa tên topic "nha/phong-khach": true; chứa giá trị "27.5": true
24 byte đầu (hex): 10 2e 00 04 4d 51 54 54 04 c2 00 3c 00 07 65 73 70 33 32 2d 61 00 04 64
24 byte đầu (chữ): "....MQTT...&lt;..esp32-a..d"
mật khẩu bắt đầu ở byte số 29 (sau 24 byte đầu), tức là vẫn nằm trọn trong gói CONNECT đầu tiên: true
--- MQTT qua TLS ---
byte thấy trên dây: có; chứa mật khẩu: false
chứa tên topic: false; chứa giá trị "27.5": false
byte đầu tiên = 0x16 (0x16 = "handshake" của TLS), phiên bản ghi 0x0301
=&gt; TLS không giấu việc "có kết nối"; nó giấu NỘI DUNG (mật khẩu, topic, giá trị).</div>
<p>Đọc kết quả: ở MQTT thường, kẻ nghe lén thấy rõ <code>MQTT</code> và mã thiết bị <code>esp32-a</code> ngay trong 24 byte đầu (cột chữ ở trên, kể cả chữ <code>d</code> đầu của tên đăng nhập <code>dev1</code>). Mật khẩu nằm ngay sau đó, bắt đầu ở byte số 29: dòng "mật khẩu bắt đầu ở byte số" và dòng <code>chứa mật khẩu "matkhau-thiet-bi-42": true</code> là bằng chứng. Ở TLS, mật khẩu, topic và giá trị đều biến mất. Byte đầu tiên <code>0x16</code> là loại bản ghi "handshake" của TLS: kẻ nghe vẫn biết bạn đang kết nối, nhưng không biết bạn nói gì. <em>(Mô hình trong bộ nhớ, an toàn, không chạm mạng ngoài. Thử bắt gói tin Wi-Fi của người khác là vi phạm pháp luật; chỉ làm trên đồ của mình.)</em></p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Có ổ khoá trên đường truyền là xong".</strong> Ở demo trên, TLS che nội dung <em>vì client đã kiểm chứng chỉ</em>. Nếu client chấp nhận bất kỳ chứng chỉ nào, kẻ đứng giữa tự đóng vai broker, nhận mật khẩu của bạn rồi chuyển tiếp: bạn có "ổ khoá" nhưng đang khoá với <em>kẻ lạ</em>. Mục 4 chạy đúng tình huống đó.</p></div>

<h3>2. Bên trong TLS: bắt tay, khoá phiên và vì sao nó nặng với chip nhỏ</h3>
<p>TLS làm việc theo hai giai đoạn: <strong>bắt tay (handshake)</strong>, dùng mật mã khoá công khai (chậm, nhưng không cần bí mật chung từ trước); rồi <strong>truyền dữ liệu</strong>, dùng mật mã đối xứng (nhanh) với khoá phiên vừa thoả thuận. Mấy từ viết tắt hay gặp ngay dưới đây, giải nghĩa một dòng trước cho khỏi vấp:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Bộ mật mã (cipher suite)</span><span class="v">Tổ hợp thuật toán hai bên thoả thuận dùng cho phiên này: cách trao đổi khoá, cách ký, cách mã hoá, cách xác thực.</span></div>
<div class="kv"><span class="k">SNI (Server Name Indication)</span><span class="v">Tên máy chủ mà client gửi kèm ngay lúc chào, để máy chủ chứa nhiều tên chọn đúng chứng chỉ.</span></div>
<div class="kv"><span class="k">X25519</span><span class="v">Một đường cong elliptic dùng để trao đổi khoá: mỗi bên chỉ gửi khoá công khai 32 byte mà vẫn tính ra cùng một bí mật chung.</span></div>
<div class="kv"><span class="k">HKDF</span><span class="v">Hàm rút khoá: biến bí mật chung (thô) thành khoá phiên đúng độ dài, tách riêng cho từng mục đích.</span></div>
<div class="kv"><span class="k">AES-GCM</span><span class="v">Mã hoá đối xứng AES ở chế độ GCM: mã hoá nội dung và gắn thẻ xác thực để phát hiện bị sửa.</span></div>
<div class="kv"><span class="k">DER</span><span class="v">Cách ghi chứng chỉ thành chuỗi byte nhị phân theo kiểu "thẻ–độ dài–nội dung" (mục 3).</span></div>
<div class="kv"><span class="k">PEM</span><span class="v">Chứng chỉ (DER) được mã hoá Base64 thành chữ, kẹp giữa dòng BEGIN CERTIFICATE và END CERTIFICATE: dạng dán được vào mã hoặc email.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">ClientHello</span><span class="lz-d">Thiết bị nói: "tôi hỗ trợ các bộ mật mã này; tôi muốn nói chuyện với tên máy chủ X" (trường SNI, Server Name Indication, ghi tên máy chủ muốn gặp).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">ServerHello + chứng chỉ</span><span class="lz-d">Máy chủ chọn bộ mật mã, gửi chứng chỉ và phần trao đổi khoá, ký bằng khoá riêng của nó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thiết bị kiểm chứng chỉ</span><span class="lz-d">Chữ ký đúng? Cấp bởi CA tôi tin? Còn hạn theo ĐỒNG HỒ của tôi? Đúng tên máy chủ?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hai bên tính khoá phiên</span><span class="lz-d">Mỗi bên tự tính ra cùng một bí mật chung từ khoá công khai của nhau, không ai gửi bí mật đó đi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Truyền dữ liệu mã hoá</span><span class="lz-d">Từng "bản ghi" được mã hoá + gắn thẻ xác thực. Từ đây MQTT chạy bên trong.</span></div>
</div>
<p><strong>Liên tưởng:</strong> hai người lạ trong phòng đông đúc muốn thống nhất một mật hiệu mà không ai nghe ra. Mỗi người pha một màu sơn riêng (bí mật), trộn với một màu chung công khai rồi trao <em>hỗn hợp</em> cho nhau; mỗi người trộn tiếp màu riêng của mình vào hỗn hợp của đối phương và ra cùng một màu cuối. Người đứng nghe chỉ có hai hỗn hợp và màu chung, không tách ngược ra được. (Đó là ý tưởng của trao đổi khoá Diffie–Hellman.) Chạy mô hình thu nhỏ:</p>
<pre><code class="language-javascript">// 06 — "bắt tay" thu nhỏ: trao đổi khoá (X25519) → khoá phiên (HKDF) → mã hoá có xác thực (AES-256-GCM). Mô hình học tập, KHÔNG phải TLS.
import crypto from 'node:crypto';
const dev = crypto.generateKeyPairSync('x25519'), srv = crypto.generateKeyPairSync('x25519');
const k1 = crypto.diffieHellman({ privateKey: dev.privateKey, publicKey: srv.publicKey });
const k2 = crypto.diffieHellman({ privateKey: srv.privateKey, publicKey: dev.publicKey });
console.log('=== 06. Bắt tay thu nhỏ ===');
console.log(&#96;Hai bên chỉ trao nhau khoá CÔNG KHAI (mỗi khoá &#36;{dev.publicKey.export({ type: 'spki', format: 'der' }).length} byte DER) mà tính ra cùng bí mật chung: &#36;{k1.equals(k2)} (dài &#36;{k1.length} byte)&#96;);
const key = Buffer.from(crypto.hkdfSync('sha256', k1, Buffer.alloc(0), 'demo-phien-1', 32));
console.log(&#96;HKDF rút ra khoá phiên AES dài &#36;{key.length} byte&#96;);
const seal = (m) =&gt; { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(m), c.final()]); return { iv, ct, tag: c.getAuthTag() }; };
const open = ({ iv, ct, tag }) =&gt; { const d = crypto.createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(tag); return Buffer.concat([d.update(ct), d.final()]).toString(); };
const msg = seal(Buffer.from('relay=ON'));
console.log(&#96;bản rõ 8 byte "relay=ON" → bản mã &#36;{msg.ct.length} byte + thẻ xác thực &#36;{msg.tag.length} byte + IV &#36;{msg.iv.length} byte&#96;);
console.log(&#96;giải mã bình thường: "&#36;{open(msg)}"&#96;);
const bad = { ...msg, ct: Buffer.from(msg.ct) }; bad.ct[0] ^= 1;   // kẻ xấu lật đúng 1 bit
try { open(bad); console.log('lật 1 bit: vẫn mở được (SAI!)'); } catch (e) { console.log('lật 1 bit trên đường truyền: BỊ PHÁT HIỆN — giải mã thất bại, không có dữ liệu giả lọt qua'); }
const other = crypto.generateKeyPairSync('x25519');
const k3 = crypto.diffieHellman({ privateKey: other.privateKey, publicKey: srv.publicKey });
console.log(&#96;kẻ nghe lén có khoá công khai của cả hai nhưng tự tính ra bí mật chung khác: &#36;{!k3.equals(k1)}&#96;);
console.log('Chưa có gì ở đây chứng minh "bên kia đúng là máy chủ thật": việc đó là của chứng chỉ (demo 03).');</code></pre>
<div class="out">=== 06. Bắt tay thu nhỏ ===
Hai bên chỉ trao nhau khoá CÔNG KHAI (mỗi khoá 44 byte DER) mà tính ra cùng bí mật chung: true (dài 32 byte)
HKDF rút ra khoá phiên AES dài 32 byte
bản rõ 8 byte "relay=ON" → bản mã 8 byte + thẻ xác thực 16 byte + IV 12 byte
giải mã bình thường: "relay=ON"
lật 1 bit trên đường truyền: BỊ PHÁT HIỆN — giải mã thất bại, không có dữ liệu giả lọt qua
kẻ nghe lén có khoá công khai của cả hai nhưng tự tính ra bí mật chung khác: true
Chưa có gì ở đây chứng minh "bên kia đúng là máy chủ thật": việc đó là của chứng chỉ (demo 03).</div>
<p>Hai điều cần nhớ: (1) bí mật chung giống nhau ở hai đầu mà <em>không ai gửi nó đi</em>; (2) lật đúng 1 bit trên đường là bị phát hiện nhờ thẻ xác thực. Nhưng dòng cuối nhắc: trao đổi khoá một mình <strong>không</strong> chứng minh bên kia là máy chủ thật; kẻ đứng giữa cũng làm được bước 4 với bạn. Việc chứng minh là của chứng chỉ (mục 3).</p>
<h3>Bên trong chip: TLS tiêu tốn gì của vi điều khiển</h3>
<p>Thư viện TLS phổ biến trong thiết bị nhúng là <strong>mbedTLS</strong> (ESP-IDF dùng nó). Nó cần ba thứ mà vi điều khiển nhỏ ít có:</p>
<ul>
<li><strong>RAM cho bản ghi.</strong> Chuẩn TLS cho phép một bản ghi chứa tới 2<sup>14</sup> = 16 384 byte dữ liệu, và thư viện thường dành bộ đệm cho cả chiều nhận lẫn chiều gửi. Chạy demo 05d bên dưới để thấy: bộ đệm đó lớn hơn <em>cả RAM</em> của ATmega328P (Arduino UNO).</li>
<li><strong>Flash cho mã và kho CA.</strong> Thư viện + các chứng chỉ gốc tin cậy nằm trong flash.</li>
<li><strong>Sức tính cho toán số lớn.</strong> Bắt tay dùng phép toán trên số rất lớn (RSA, đường cong elliptic). ESP32 có khối tăng tốc phần cứng cho AES, SHA và toán số lớn (theo tài liệu Espressif); ATmega328P không có, nên chạy bằng phần mềm rất chậm.</li>
</ul>
<h4>Ba điều dân nhúng hay bị hỏi: phiên bản TLS, ECDSA và cách bớt RAM</h4>
<table>
<thead><tr><th>Chủ đề</th><th>Ý chính</th><th>Tuỳ chọn mbedTLS / ESP-IDF (tên Kconfig, kiểm lại ở bản của bạn)</th></tr></thead>
<tbody>
<tr><td><strong>TLS 1.2 so với 1.3</strong></td><td>TLS 1.3 bắt tay ngắn hơn (ít vòng gửi–nhận hơn, tiết kiệm thời gian và điện trên Wi-Fi/mạng di động) và bỏ hẳn nhiều bộ mật mã cũ yếu. TLS 1.2 vẫn rất phổ biến vì nhiều broker và thư viện cũ chỉ nói 1.2. Điều quan trọng: <em>cả hai đầu phải cùng hỗ trợ</em>, nên hãy xem broker của bạn nói được bản nào.</td><td><code>CONFIG_MBEDTLS_SSL_PROTO_TLS1_2</code>, <code>CONFIG_MBEDTLS_SSL_PROTO_TLS1_3</code> (bản 1.3 chỉ có ở ESP-IDF mới, dùng mbedTLS 3.x)</td></tr>
<tr><td><strong>Chứng chỉ ECDSA/ECC nhẹ hơn RSA</strong></td><td>Khoá, chữ ký và chứng chỉ ECDSA P-256 nhỏ hơn nhiều so với RSA-2048 (chứng chỉ trong demo 01 chỉ cỡ 350 byte; RSA-2048 thường gấp đôi trở lên): ít flash, ít RAM, ít byte phải gửi qua mạng. Khoá riêng ECDSA <em>ký</em> nhanh hơn RSA đáng kể, có ích khi thiết bị phải ký (TLS hai chiều, mục 5). Lưu ý: việc <em>kiểm</em> chữ ký ECDSA không nhất thiết nhanh hơn RSA. Và broker phải có chứng chỉ EC thì bạn mới hưởng lợi.</td><td><code>CONFIG_MBEDTLS_ECP_C</code>, <code>CONFIG_MBEDTLS_ECDSA_C</code>, <code>CONFIG_MBEDTLS_ECDH_C</code> (thường bật sẵn)</td></tr>
<tr><td><strong>Giảm RAM: max fragment length và bộ đệm bất đối xứng</strong></td><td><em>Max fragment length</em> (MFL): client xin máy chủ dùng bản ghi nhỏ (512, 1024, 2048 hoặc 4096 byte thay vì 16 384); máy chủ phải chấp nhận. <em>Bất đối xứng</em>: thiết bị chủ yếu gửi gói nhỏ nên bộ đệm <em>gửi</em> có thể nhỏ (vài KB), còn bộ đệm <em>nhận</em> phải đủ lớn cho cái máy chủ gửi. Chỉ thu nhỏ bộ đệm nhận khi máy chủ đã chấp nhận MFL, nếu không bản ghi lớn từ máy chủ sẽ gây lỗi.</td><td><code>CONFIG_MBEDTLS_SSL_MAX_FRAGMENT_LENGTH</code>; <code>CONFIG_MBEDTLS_ASYMMETRIC_CONTENT_LEN</code> cùng <code>CONFIG_MBEDTLS_SSL_IN_CONTENT_LEN</code> và <code>CONFIG_MBEDTLS_SSL_OUT_CONTENT_LEN</code></td></tr>
</tbody>
</table>
<p>Hệ quả thực tế: <strong>UNO + TLS thường không khả thi</strong> (người ta để một mô-đun Wi-Fi/modem lo phần TLS); ESP32 (520 KB SRAM tổng; phần heap còn trống cho ứng dụng ít hơn nhiều) làm được, nhưng nên đo RAM đỉnh khi bắt tay trên board thật (mục 7 và khung 🔌). Chọn chip ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-1-esp32-tong-quan">bài 11.1</a> là chọn cả khả năng bảo mật.</p>

<h3>3. Chứng chỉ X.509: tờ giấy "người này đúng là tên này" có chữ ký</h3>
<p><strong>Chứng chỉ (certificate)</strong> chuẩn X.509 là một tờ khai nhỏ gồm: <em>chủ thể</em> (tên máy chủ), <em>khoá công khai</em> của chủ thể, <em>thời hạn</em> (notBefore, notAfter), <em>người cấp</em>, và <em>chữ ký</em> của người cấp lên toàn bộ phần trên. <strong>Liên tưởng:</strong> căn cước công dân: có ảnh (khoá công khai), họ tên (tên máy chủ), ngày hết hạn, cơ quan cấp, và con dấu (chữ ký) mà ai cũng kiểm được nhưng không giả được.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CA gốc (root)</span><span class="lz-v">Tự ký; được NHÚNG sẵn trong thiết bị. Là điểm xuất phát của lòng tin.</span></div>
<div class="lz-layer"><span class="lz-k">CA trung gian (intermediate)</span><span class="lz-v">Do CA gốc ký; cấp chứng chỉ hằng ngày để khoá gốc được cất kỹ.</span></div>
<div class="lz-layer"><span class="lz-k">Chứng chỉ máy chủ (leaf)</span><span class="lz-v">Do trung gian ký; chứa tên broker + khoá công khai + hạn dùng. Máy chủ gửi nó khi bắt tay.</span></div>
</div>
<p>Thiết bị kiểm <strong>chuỗi</strong>: chứng chỉ máy chủ ← trung gian ← gốc <em>mà nó đã có sẵn</em>. Máy chủ chứng minh mình sở hữu khoá riêng bằng cách ký vào dữ liệu bắt tay. Hiểu tận gốc thì tự dựng thử: <code>mini-ca.mjs</code> dưới đây tạo chứng chỉ X.509 bằng tay từ các khối DER (định dạng nhị phân "thẻ–độ dài–nội dung") (chỉ dùng <code>node:crypto</code>; <em>công cụ học, không dùng thật</em>):</p>
<p>Trước khi đọc mã, nhìn <strong>hình dạng</strong> của một chứng chỉ: chỉ có ba phần lớn xếp liền nhau, và chữ ký (phần 3) chỉ bao phủ phần 1.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">① TBS ("to be signed", phần được ký)</span><span class="lz-v">Phiên bản, số seri, người cấp, thời hạn (notBefore/notAfter), chủ thể, khoá công khai của chủ thể, phần mở rộng (tên máy chủ SAN, có phải CA không, mục đích dùng khoá).</span></div>
<div class="lz-layer"><span class="lz-k">② Thuật toán ký</span><span class="lz-v">Ở đây là ECDSA + SHA-256, để bên kiểm biết phải kiểm chữ ký kiểu nào.</span></div>
<div class="lz-layer"><span class="lz-k">③ Chữ ký</span><span class="lz-v">Con dấu của người cấp = ký (khoá riêng của người cấp) lên đúng phần ①. Sửa một byte ở ① là chữ ký sai.</span></div>
</div>
<div class="callout ok"><p><strong>Người mới chỉ cần đọc hai chỗ trong mã dưới:</strong> hàm <code>tlv</code> (mọi thứ trong DER đều là "thẻ + độ dài + nội dung", lồng nhau) và dòng <code>crypto.sign(...)</code> (con dấu). Các hàm còn lại (<code>oid</code>, <code>utc</code>, <code>name</code>, <code>ext</code>, <code>bits</code>) chỉ là cách ghi từng trường theo luật DER; lướt qua được. Hai từ lạ: <em>OID</em> là mã số dạng <code>2.5.4.3</code> đặt tên cho một thuật toán hoặc trường (ví dụ <code>2.5.4.3</code> = tên chung CN), còn <em>bit string</em> là ô chứa chuỗi bit thô (chữ ký và khoá công khai nằm trong ô này).</p></div>
<pre><code class="language-javascript">// mini-ca.mjs — tự dựng chứng chỉ X.509 bằng tay (DER) chỉ với node:crypto. DÙNG ĐỂ HỌC, không dùng thật.
import crypto from 'node:crypto';

// ---- DER: mỗi phần tử = [thẻ][độ dài][nội dung] ----
const len = (n) =&gt; (n &lt; 128 ? Buffer.from([n]) : n &lt; 256 ? Buffer.from([0x81, n]) : Buffer.from([0x82, n &gt;&gt; 8, n &amp; 255]));
const tlv = (tag, ...parts) =&gt; { const body = Buffer.concat(parts); return Buffer.concat([Buffer.from([tag]), len(body.length), body]); };
const seq = (...p) =&gt; tlv(0x30, ...p);
const set = (...p) =&gt; tlv(0x31, ...p);
const oid = (s) =&gt; {
  const a = s.split('.').map(Number); const out = [a[0] * 40 + a[1]];
  for (const v of a.slice(2)) { const t = [v &amp; 127]; let x = v &gt;&gt; 7; while (x &gt; 0) { t.unshift((x &amp; 127) | 128); x &gt;&gt;= 7; } out.push(...t); }
  return tlv(0x06, Buffer.from(out));
};
const utf8 = (s) =&gt; tlv(0x0c, Buffer.from(s, 'utf8'));
const bool = (v) =&gt; tlv(0x01, Buffer.from([v ? 0xff : 0]));
const octet = (b) =&gt; tlv(0x04, b);
const bits = (b) =&gt; tlv(0x03, Buffer.from([0]), b);
const utc = (d) =&gt; { const p = (n) =&gt; String(n).padStart(2, '0'); return tlv(0x17, Buffer.from(&#96;&#36;{p(d.getUTCFullYear() % 100)}&#36;{p(d.getUTCMonth() + 1)}&#36;{p(d.getUTCDate())}&#36;{p(d.getUTCHours())}&#36;{p(d.getUTCMinutes())}&#36;{p(d.getUTCSeconds())}Z&#96;)); };
const name = (cn) =&gt; seq(set(seq(oid('2.5.4.3'), utf8(cn))));
const ext = (o, critical, value) =&gt; seq(oid(o), ...(critical ? [bool(true)] : []), octet(value));
const ECDSA_SHA256 = seq(oid('1.2.840.10045.4.3.2'));

export const DAY = 86400 * 1000;
export function newKey() { return crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' }); }

// Tạo chứng chỉ: subject/issuer là tên (CN), signer = khoá riêng của người ký.
export function makeCert({ subjectCN, issuerCN = subjectCN, pubKey, signKey, notBefore, notAfter, isCA = false, dns = [], serial = 1 }) {
  const exts = [ext('2.5.29.19', true, seq(...(isCA ? [bool(true)] : [])))];                // basicConstraints
  exts.push(ext('2.5.29.15', true, tlv(0x03, Buffer.from(isCA ? [1, 0x06] : [7, 0x80])))); // keyUsage: CA = ký chứng chỉ (keyCertSign+cRLSign); máy chủ = digitalSignature
  if (dns.length) exts.push(ext('2.5.29.17', false, seq(...dns.map((d) =&gt; tlv(0x82, Buffer.from(d))))));  // subjectAltName
  const tbs = seq(
    tlv(0xa0, tlv(0x02, Buffer.from([2]))),                                // version = v3
    tlv(0x02, Buffer.from([serial])),                                      // số seri
    ECDSA_SHA256, name(issuerCN),
    seq(utc(new Date(notBefore)), utc(new Date(notAfter))),
    name(subjectCN),
    pubKey.export({ type: 'spki', format: 'der' }),                        // khoá công khai của chủ thể
    tlv(0xa3, seq(...exts)));
  const sig = crypto.sign('sha256', tbs, signKey);                          // chữ ký ECDSA (DER)
  const der = seq(tbs, ECDSA_SHA256, bits(sig));
  const pem = &#96;-----BEGIN CERTIFICATE-----&#92;n&#36;{der.toString('base64').match(/.{1,64}/g).join('&#92;n')}&#92;n-----END CERTIFICATE-----&#92;n&#96;;
  return { der, pem, tbsLength: tbs.length, sigLength: sig.length };
}
export const x509 = (pem) =&gt; new crypto.X509Certificate(pem);
export const spkiHash = (cert) =&gt; crypto.createHash('sha256').update(cert.publicKey.export({ type: 'spki', format: 'der' })).digest('hex');
export const certHash = (cert) =&gt; cert.fingerprint256.replace(/:/g, '').toLowerCase();
export const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));</code></pre>
<p>Mấy dòng đáng đọc: hàm <code>tlv</code> là cả định dạng DER (mỗi phần tử = thẻ + độ dài + nội dung, lồng nhau); phần <code>tbs</code> ("to be signed", phần được ký) gồm đủ các trường nói trên; dòng <code>crypto.sign('sha256', tbs, signKey)</code> là con dấu của người cấp. Giờ tạo chuỗi CA gốc → chứng chỉ broker rồi đọc lại bằng bộ phân tích chuẩn của Node:</p>
<pre><code class="language-javascript">// 01 — tự dựng chuỗi chứng chỉ (CA gốc → chứng chỉ broker) rồi đọc lại bằng bộ phân tích X.509 của Node.
import { makeCert, newKey, x509, spkiHash, DAY } from './mini-ca.mjs';
const now = Date.now();
const ca = newKey(), srv = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: ca.publicKey, signKey: ca.privateKey, notBefore: now - 365 * DAY, notAfter: now + 3650 * DAY, isCA: true });
const leaf = makeCert({ subjectCN: 'broker.demo.local', issuerCN: 'Demo Root CA', pubKey: srv.publicKey, signKey: ca.privateKey, notBefore: now - 30 * DAY, notAfter: now + 90 * DAY, dns: ['broker.demo.local'], serial: 2 });
const R = x509(root.pem), L = x509(leaf.pem);
const days = (d) =&gt; Math.round((new Date(d).getTime() - now) / DAY);
console.log('=== 01. Chứng chỉ X.509 tự dựng ===');
console.log(&#96;Chứng chỉ broker dài khoảng &#36;{Math.round(leaf.der.length / 50) * 50} byte (DER); chứng chỉ CA gốc khoảng &#36;{Math.round(root.der.length / 50) * 50} byte&#96;);
console.log(&#96;Phần được ký (TBS) &#36;{leaf.tbsLength} byte; chữ ký ECDSA nằm trong khoảng 68-72 byte: &#36;{leaf.sigLength &gt;= 68 &amp;&amp; leaf.sigLength &lt;= 72}&#96;);
console.log('--- chứng chỉ broker ---');
console.log(&#96;chủ thể (subject): &#36;{L.subject}&#96;);
console.log(&#96;người cấp (issuer): &#36;{L.issuer}&#96;);
console.log(&#96;hiệu lực: từ &#36;{days(L.validFrom)} ngày đến +&#36;{days(L.validTo)} ngày (so với hôm nay)&#96;);
console.log(&#96;tên máy chủ trong SAN: &#36;{L.subjectAltName}&#96;);
console.log(&#96;là CA?: &#36;{L.ca}   (CA gốc: &#36;{R.ca})&#96;);
console.log('--- kiểm chuỗi ---');
console.log(&#96;broker do CA gốc cấp (checkIssued): &#36;{L.checkIssued(R)}&#96;);
console.log(&#96;chữ ký broker đúng với khoá công khai của CA: &#36;{L.verify(R.publicKey)}&#96;);
console.log(&#96;chữ ký broker đúng với khoá công khai của chính nó: &#36;{L.verify(L.publicKey)}&#96;);
console.log(&#96;khớp tên "broker.demo.local": &#36;{L.checkHost('broker.demo.local') !== undefined}; khớp "evil.example": &#36;{L.checkHost('evil.example') !== undefined}&#96;);
console.log(&#96;dấu vân tay chứng chỉ (SHA-256) dài &#36;{L.fingerprint256.replace(/:/g, '').length} ký tự hex; khoá sinh ngẫu nhiên nên giá trị đổi mỗi lần chạy&#96;);
console.log(&#96;băm khoá công khai dài &#36;{spkiHash(L).length} ký tự hex (SHA-256 = 32 byte)&#96;);</code></pre>
<pre><code class="language-bash">node 01-x509-tu-tay.mjs</code></pre>
<div class="out">=== 01. Chứng chỉ X.509 tự dựng ===
Chứng chỉ broker dài khoảng 350 byte (DER); chứng chỉ CA gốc khoảng 300 byte
Phần được ký (TBS) 266 byte; chữ ký ECDSA nằm trong khoảng 68-72 byte: true
--- chứng chỉ broker ---
chủ thể (subject): CN=broker.demo.local
người cấp (issuer): CN=Demo Root CA
hiệu lực: từ -30 ngày đến +90 ngày (so với hôm nay)
tên máy chủ trong SAN: DNS:broker.demo.local
là CA?: false   (CA gốc: true)
--- kiểm chuỗi ---
broker do CA gốc cấp (checkIssued): true
chữ ký broker đúng với khoá công khai của CA: true
chữ ký broker đúng với khoá công khai của chính nó: false
khớp tên "broker.demo.local": true; khớp "evil.example": false
dấu vân tay chứng chỉ (SHA-256) dài 64 ký tự hex; khoá sinh ngẫu nhiên nên giá trị đổi mỗi lần chạy
băm khoá công khai dài 64 ký tự hex (SHA-256 = 32 byte)</div>
<p>Nhìn các dòng "kiểm chuỗi": chữ ký chứng chỉ broker đúng với khoá công khai của <em>CA</em> nhưng <strong>sai</strong> với khoá của chính nó, nghĩa là nó thật sự do CA ký. Và tên <code>broker.demo.local</code> khớp, <code>evil.example</code> thì không. Chữ ký ECDSA ở dạng DER dài từ 68 đến 72 byte tuỳ lần ký (do cách ghi hai số r, s), nên mã kiểm khoảng 68–72 chứ không kiểm đúng một số. Một chứng chỉ cỡ ba trăm byte: nhỏ, nhưng thiết bị phải kiểm chữ ký bằng toán khoá công khai (nặng) cho mỗi mắt xích trong chuỗi.</p>
<p><strong>Kho tin cậy trên vi điều khiển.</strong> Máy tính và điện thoại có sẵn hàng trăm CA gốc do hệ điều hành cập nhật. Vi điều khiển thì <strong>bạn tự nhét</strong>. Có hai cách: nhúng đúng <em>một</em> CA gốc của broker bạn dùng (nhỏ, chặt, nhưng đổi nhà cung cấp phải cập nhật firmware); hoặc nhúng một gói nhiều CA (ESP-IDF có sẵn "certificate bundle" cho việc này; tốn flash hơn, dùng được với nhiều máy chủ công cộng). Dù cách nào, kho đó <strong>đóng băng theo thời điểm build</strong>, và đó là gốc của sự cố sau.</p>
<div class="callout warn"><p><strong>Sự cố thật: Let's Encrypt, 30/9/2021.</strong> Chứng chỉ gốc "DST Root CA X3" mà Let's Encrypt từng dựa vào để được các thiết bị cũ tin đã hết hạn ngày 30/9/2021. Let's Encrypt đã chuyển sang dựa chủ yếu vào gốc riêng ISRG Root X1, nhưng những thiết bị cũ không còn được cập nhật (kho CA đóng băng, không có ISRG Root X1) thì <strong>không bao giờ tin</strong> chứng chỉ mới; chính Let's Encrypt nêu IoT và nhà cung cấp API là nhóm cần lưu ý. <strong>Bài học:</strong> thiết bị sống nhiều năm; kho CA trong firmware phải có đường cập nhật (OTA, bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">11.5</a>), và nên chọn CA có kế hoạch sống đủ dài.</p></div>

<h3>4. Bảy kịch bản: thiết bị kiểm chứng chỉ ra sao, và "setInsecure" làm gì</h3>
<p>Bây giờ cho thiết bị gặp bảy loại máy chủ khác nhau. Chương trình dùng TLS thật của Node (không phải mô hình): có máy chủ thật trên 127.0.0.1, chứng chỉ do <code>mini-ca.mjs</code> tạo, và thiết bị là client với các tuỳ chọn khác nhau.</p>
<pre><code class="language-javascript">// 03 — thiết bị (client TLS) kiểm chứng chỉ thế nào: đúng, thiếu CA, sai tên, hết hạn, chưa tới hạn (đồng hồ sai), kẻ giả mạo.
import tls from 'node:tls';
import { makeCert, newKey, DAY } from './mini-ca.mjs';
const now = Date.now(), HOST = 'broker.demo.local';
const pem = (k) =&gt; k.privateKey.export({ type: 'pkcs8', format: 'pem' });
const caKey = newKey(), rogueKey = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: caKey.publicKey, signKey: caKey.privateKey, notBefore: now - 365 * DAY, notAfter: now + 3650 * DAY, isCA: true });
const rogue = makeCert({ subjectCN: 'Ke Gia Mao CA', pubKey: rogueKey.publicKey, signKey: rogueKey.privateKey, notBefore: now - DAY, notAfter: now + 365 * DAY, isCA: true });
const mk = (signer, issuerCN, from, to, dns = [HOST]) =&gt; { const k = newKey(); return { k, cert: makeCert({ subjectCN: dns[0] ?? 'x', issuerCN, pubKey: k.publicKey, signKey: signer.privateKey, notBefore: now + from * DAY, notAfter: now + to * DAY, dns, serial: 7 }) }; };
let nextPort = 18710;
function server(s) {
  return new Promise((res) =&gt; { const port = nextPort++; const got = []; const srv = tls.createServer({ key: pem(s.k), cert: s.cert.pem }, (c) =&gt; { c.on('data', (d) =&gt; got.push(d.toString())); c.on('error', () =&gt; {}); }).listen(port, '127.0.0.1', () =&gt; res({ port, srv, got })); });
}
function dial(port, opts) {
  return new Promise((res) =&gt; {
    const c = tls.connect({ port, host: '127.0.0.1', servername: HOST, ...opts }, () =&gt; { c.write('PASSWORD=matkhau-42'); setTimeout(() =&gt; { c.end(); res('KẾT NỐI ĐƯỢC (đã mã hoá)'); }, 50); });
    c.on('error', (e) =&gt; res(&#96;TỪ CHỐI: &#36;{e.code}&#96;));
  });
}
const cases = [
  ['1. Chứng chỉ đúng, thiết bị tin CA gốc', mk(caKey, 'Demo Root CA', -30, 90), { ca: root.pem }],
  ['2. Chứng chỉ đúng nhưng thiết bị KHÔNG có CA gốc trong kho', mk(caKey, 'Demo Root CA', -30, 90), {}],
  ['3. Chứng chỉ của tên khác (evil.example)', mk(caKey, 'Demo Root CA', -30, 90, ['evil.example']), { ca: root.pem }],
  ['4. Chứng chỉ đã hết hạn 1 ngày', mk(caKey, 'Demo Root CA', -90, -1), { ca: root.pem }],
  ['5. Chứng chỉ có hiệu lực từ 10 ngày nữa (như đồng hồ thiết bị chạy sai về quá khứ)', mk(caKey, 'Demo Root CA', 10, 100), { ca: root.pem }],
  ['6. Kẻ giả mạo, chứng chỉ do CA giả ký; thiết bị tin CA gốc thật', mk(rogueKey, 'Ke Gia Mao CA', -1, 90), { ca: root.pem }],
  ['7. Như 6 nhưng thiết bị tắt kiểm tra (rejectUnauthorized:false = setInsecure)', mk(rogueKey, 'Ke Gia Mao CA', -1, 90), { rejectUnauthorized: false }],
];
console.log('=== 03. Thiết bị kiểm chứng chỉ ===');
for (const [ten, s, opts] of cases) {
  const { port, srv, got } = await server(s);
  console.log(&#96;&#36;{ten}&#92;n   ⇒ &#36;{await dial(port, opts)}; máy chủ phía bên kia đọc được mật khẩu: &#36;{got.length &gt; 0}&#96;);
  srv.close();
}
setTimeout(() =&gt; process.exit(0), 50);</code></pre>
<pre><code class="language-bash">node 03-xac-thuc-chung-chi.mjs</code></pre>
<div class="out">=== 03. Thiết bị kiểm chứng chỉ ===
1. Chứng chỉ đúng, thiết bị tin CA gốc
   ⇒ KẾT NỐI ĐƯỢC (đã mã hoá); máy chủ phía bên kia đọc được mật khẩu: true
2. Chứng chỉ đúng nhưng thiết bị KHÔNG có CA gốc trong kho
   ⇒ TỪ CHỐI: UNABLE_TO_VERIFY_LEAF_SIGNATURE; máy chủ phía bên kia đọc được mật khẩu: false
3. Chứng chỉ của tên khác (evil.example)
   ⇒ TỪ CHỐI: ERR_TLS_CERT_ALTNAME_INVALID; máy chủ phía bên kia đọc được mật khẩu: false
4. Chứng chỉ đã hết hạn 1 ngày
   ⇒ TỪ CHỐI: CERT_HAS_EXPIRED; máy chủ phía bên kia đọc được mật khẩu: false
5. Chứng chỉ có hiệu lực từ 10 ngày nữa (như đồng hồ thiết bị chạy sai về quá khứ)
   ⇒ TỪ CHỐI: CERT_NOT_YET_VALID; máy chủ phía bên kia đọc được mật khẩu: false
6. Kẻ giả mạo, chứng chỉ do CA giả ký; thiết bị tin CA gốc thật
   ⇒ TỪ CHỐI: UNABLE_TO_VERIFY_LEAF_SIGNATURE; máy chủ phía bên kia đọc được mật khẩu: false
7. Như 6 nhưng thiết bị tắt kiểm tra (rejectUnauthorized:false = setInsecure)
   ⇒ KẾT NỐI ĐƯỢC (đã mã hoá); máy chủ phía bên kia đọc được mật khẩu: true</div>
<p>Đọc từng dòng, vì đây là bảng chẩn đoán bạn sẽ dùng cả đời làm thiết bị:</p>
<table>
<thead><tr><th>Mã lỗi thấy được</th><th>Nghĩa</th><th>Nguyên nhân hay gặp trên thiết bị</th></tr></thead>
<tbody>
<tr><td><code>UNABLE_TO_VERIFY_LEAF_SIGNATURE</code></td><td>Không lần được ngược tới CA mình tin</td><td>Quên nhúng CA gốc; nhúng nhầm CA; broker không gửi kèm chứng chỉ trung gian; <strong>hoặc kẻ giả mạo</strong></td></tr>
<tr><td><code>ERR_TLS_CERT_ALTNAME_INVALID</code></td><td>Tên trong chứng chỉ không khớp tên đang gọi</td><td>Kết nối bằng địa chỉ IP trong khi chứng chỉ cấp cho tên miền; gõ nhầm tên broker</td></tr>
<tr><td><code>CERT_HAS_EXPIRED</code></td><td>Đã quá hạn theo đồng hồ của thiết bị</td><td>Quên gia hạn chứng chỉ broker; <strong>hoặc đồng hồ thiết bị nhảy sang tương lai</strong></td></tr>
<tr><td><code>CERT_NOT_YET_VALID</code></td><td>Chưa tới ngày hiệu lực</td><td><strong>Đồng hồ thiết bị còn ở năm 1970 hoặc 2000</strong> (khi thư viện có kiểm hạn); hoặc chứng chỉ vừa cấp mà thiết bị chạy chậm</td></tr>
</tbody>
</table>
<p>Hai dòng cuối là bài học lớn nhất. Ca 6: kẻ giả mạo có chứng chỉ "hợp lệ" do CA <em>của hắn</em> ký, thiết bị chỉ tin CA gốc thật nên từ chối. Ca 7: chỉ thay một tuỳ chọn <code>rejectUnauthorized:false</code> (trong Arduino-ESP32 là <code>client.setInsecure()</code>), kẻ giả mạo <strong>được vào và đọc được mật khẩu</strong>. Dữ liệu vẫn "mã hoá", nhưng mã hoá với <em>kẻ sai</em>.</p>
<p><strong>"Nếu… thì sao?"</strong> Nếu bạn gặp lỗi TLS lúc làm đồ án, rất dễ tìm trên mạng đoạn mã "gọi <code>setInsecure()</code> là chạy". Nó chạy thật, và đó là lý do nhiều sản phẩm có "TLS" nhưng không an toàn hơn bưu thiếp trước kẻ tấn công chủ động. Chỉ dùng nó để thử nhanh trên mạng của mình, rồi xoá trước khi nộp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Không biết thư viện của mình có kiểm hạn hay không.</strong> Trong mbedTLS, việc kiểm hạn chứng chỉ phụ thuộc tuỳ chọn cấu hình dùng thư viện thời gian (<code>MBEDTLS_HAVE_TIME_DATE</code>). Theo Kconfig của ESP-IDF, tuỳ chọn này <em>mặc định tắt</em>, và khi tắt thì ngày hiệu lực trong chứng chỉ bị bỏ qua. Hai thái cực đều có hại: tắt thì thiết bị vẫn kết nối khi giờ sai (dễ chịu), nhưng cũng chấp nhận chứng chỉ đã hết hạn; bật thì giờ sai làm hỏng kết nối (mục 7). <strong>Cách tránh:</strong> đọc cấu hình của đúng phiên bản và bộ công cụ bạn dùng (menuconfig/sdkconfig), chọn có chủ ý, và <em>viết một ca kiểm thử</em> cho chứng chỉ hết hạn như ca 4 ở trên.</p></div>

<h3>5. MQTT qua TLS: cổng 8883, hai lớp danh tính</h3>
<p>Với MQTT, TLS cho bạn hai chiều xác thực khác nhau:</p>
<ul>
<li><strong>Thiết bị xác thực broker (bắt buộc làm):</strong> kiểm chứng chỉ broker như mục 4. Chống kẻ giả mạo broker.</li>
<li><strong>Broker xác thực thiết bị:</strong> cách đơn giản là tên đăng nhập + mật khẩu MQTT <em>gửi bên trong</em> đường TLS (như demo 02: nó chỉ an toàn vì TLS che nó); cách mạnh hơn là <strong>chứng chỉ phía thiết bị</strong> (mutual TLS, "TLS hai chiều"): mỗi thiết bị giữ một khoá riêng + chứng chỉ riêng do bạn cấp. Khi một thiết bị bị lộ, bạn thu hồi riêng nó. <em>Thu hồi bằng cách nào?</em> Web dùng CRL (danh sách chứng chỉ bị thu hồi) hoặc OCSP (hỏi CA xem một chứng chỉ còn hiệu lực không), nhưng vi điều khiển thường <strong>không kiểm CRL/OCSP</strong>: tốn RAM, thêm một kết nối nữa, nhiều thư viện nhúng không hỗ trợ. Với chứng chỉ của <em>thiết bị</em>, người kiểm là broker, nên việc thu hồi nằm ở phía broker: broker giữ danh sách từ chối theo <strong>số seri hoặc CN</strong> của chứng chỉ thiết bị và ngắt kết nối khi gặp (với Mosquitto: tuỳ chọn <code>crlfile</code>, hoặc cho CN làm tên đăng nhập bằng <code>use_identity_as_username</code> rồi từ chối/ACL theo tên đó). Cách bổ sung: cấp chứng chỉ thiết bị <strong>sống ngắn</strong> (vài tuần hoặc vài tháng) để chứng chỉ bị lộ tự hết hạn, đổi lại bạn cần cơ chế gia hạn tự động và đồng hồ đúng (mục 7). Việc nạp khoá riêng từng máy lúc sản xuất (provisioning) và cất nó cho an toàn là chủ đề của <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>.</li>
</ul>
<p>Quy tắc đặt tên: chứng chỉ cấp cho <strong>tên miền</strong> (<code>broker.cua-ban.example</code>), nên firmware kết nối bằng tên chứ không bằng địa chỉ IP; và kiểm tra SNI/tên khớp (ca 3 ở trên). Với broker tự vận hành trên VPS của bạn (Mosquitto sau nginx hoặc đứng riêng), bạn có thể lấy chứng chỉ từ một CA công cộng hoặc tự làm CA riêng cho đội thiết bị: CA riêng cho phép <strong>chỉ nhúng đúng một CA gốc của bạn</strong> vào firmware, gọn và an toàn hơn, nhưng bạn phải tự giữ khoá CA như giữ két sắt.</p>
<p>Sau khi kết nối, phần còn lại của MQTT (topic, QoS, retained, last will) giữ nguyên như <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">bài 13.1</a>. Để chống kẻ chặn đứng kết nối (TLS không giấu việc "có kết nối") hãy kết hợp keep-alive và last will. Backend Node.js nhận dữ liệu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">bài 13.2</a>, và khoá Mật mã ứng dụng đi sâu vào TLS/chữ ký ở <a href="/courses/applied-cryptography">đây</a> (đọc thêm).</p>

<h3>6. Ghim chứng chỉ: tin đúng "người này", không tin cả thế giới</h3>
<p>Bình thường thiết bị tin <em>bất kỳ</em> chứng chỉ nào do CA mình tin ký. Nhưng CA cũng có thể bị hack hoặc cấp nhầm. <strong>Sự cố thật: DigiNotar, 2011.</strong> Một CA ở Hà Lan bị xâm nhập, và chứng chỉ giả cho tên miền của Google được cấp ra; người dùng bị nhắm vào có thể bị nghe lén dù thấy ổ khoá. Theo Google, trình duyệt Chrome (từ phiên bản 13) phát hiện chứng chỉ giả vì <strong>đã ghim sẵn</strong> chứng chỉ thật của Google; sau đó DigiNotar bị loại khỏi danh sách tin cậy. <strong>Ghim (pinning)</strong> nghĩa là: ngoài việc kiểm chuỗi, thiết bị còn so với một "dấu vân tay" đã biết trước, và từ chối mọi thứ khác dù do CA hợp lệ ký.</p>
<p>Câu hỏi thiết kế là <strong>ghim cái gì</strong>. Mô hình sau đo ba lựa chọn qua ba lần gia hạn của chứng chỉ broker:</p>
<pre><code class="language-javascript">// 04 — ghim chứng chỉ: ghim băm chứng chỉ, ghim băm khoá công khai (SPKI), và chuyện gì xảy ra khi gia hạn.
import tls from 'node:tls';
import { makeCert, newKey, x509, spkiHash, certHash, DAY } from './mini-ca.mjs';
const now = Date.now(), HOST = 'broker.demo.local';
const caKey = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: caKey.publicKey, signKey: caKey.privateKey, notBefore: now - 365 * DAY, notAfter: now + 3650 * DAY, isCA: true });
const issue = (k, from, to, serial) =&gt; makeCert({ subjectCN: HOST, issuerCN: 'Demo Root CA', pubKey: k.publicKey, signKey: caKey.privateKey, notBefore: now + from * DAY, notAfter: now + to * DAY, dns: [HOST], serial });
const keyA = newKey(), keyB = newKey();
const certV1 = issue(keyA, -300, 30, 11);   // chứng chỉ hiện tại, sắp hết hạn
const certV2 = issue(keyA, -1, 90, 12);     // gia hạn, GIỮ khoá cũ
const certV3 = issue(keyB, -1, 90, 13);     // gia hạn, ĐỔI khoá
const pin = (c) =&gt; ({ leaf: certHash(x509(c.pem)), spki: spkiHash(x509(c.pem)) });
const pins = pin(certV1);
const backup = spkiHash(x509(certV3.pem)); // ghim DỰ PHÒNG: khoá B đã sinh sẵn, cất kỹ, chưa dùng
let port = 18730;
// thiết bị: xác thực CA như thường, RỒI so thêm ghim
function dial(c, mode) {
  return new Promise((res) =&gt; {
    const p = port++;
    const srv = tls.createServer({ key: (c === certV3 ? keyB : keyA).privateKey.export({ type: 'pkcs8', format: 'pem' }), cert: c.pem }, (s) =&gt; s.on('error', () =&gt; {})).listen(p, '127.0.0.1', () =&gt; {
      const s = tls.connect({ port: p, host: '127.0.0.1', servername: HOST, ca: root.pem }, () =&gt; {
        const peer = s.getPeerX509Certificate();
        const seen = mode === 'leaf' ? certHash(peer) : spkiHash(peer);
        const ok = mode === 'leaf' ? seen === pins.leaf : mode === 'spki' ? seen === pins.spki : [pins.spki, backup].includes(seen);
        s.end(); srv.close(); res(ok ? 'CHẤP NHẬN' : 'TỪ CHỐI (không khớp ghim)');
      });
      s.on('error', (e) =&gt; { srv.close(); res(&#96;TỪ CHỐI: &#36;{e.code}&#96;); });
    });
  });
}
console.log('=== 04. Ghim chứng chỉ qua các lần gia hạn ===');
console.log('Thiết bị được nạp ghim từ chứng chỉ V1 (còn 30 ngày).');
const rows = [['V1 (chứng chỉ hiện tại)', certV1], ['V2 (gia hạn, GIỮ khoá cũ)', certV2], ['V3 (gia hạn, ĐỔI khoá)', certV3]];
console.log('kiểu ghim            | V1                          | V2                          | V3');
for (const mode of ['leaf', 'spki', 'spki+dp']) {
  const cells = []; for (const [, c] of rows) cells.push((await dial(c, mode)).padEnd(27));
  console.log(&#96;&#36;{({ leaf: 'ghim cả chứng chỉ', spki: 'ghim khoá công khai', 'spki+dp': 'ghim khoá + dự phòng' })[mode].padEnd(20)} | &#36;{cells.join(' | ')}&#96;);
}
console.log(&#96;băm khoá V1 và V2 giống nhau: &#36;{pin(certV1).spki === pin(certV2).spki}; băm chứng chỉ giống nhau: &#36;{pin(certV1).leaf === pin(certV2).leaf}&#96;);
console.log('=&gt; ghim cả chứng chỉ: gia hạn nào cũng làm cả đội thiết bị "mất kết nối".');
console.log('=&gt; ghim khoá: sống qua gia hạn giữ khoá, chết khi đổi khoá — nên nạp thêm ghim dự phòng.');
console.log('=&gt; ghim khoá + khoá dự phòng sinh sẵn: đổi khoá vẫn sống (hàng cuối).');
setTimeout(() =&gt; process.exit(0), 50);</code></pre>
<pre><code class="language-bash">node 04-ghim.mjs</code></pre>
<div class="out">=== 04. Ghim chứng chỉ qua các lần gia hạn ===
Thiết bị được nạp ghim từ chứng chỉ V1 (còn 30 ngày).
kiểu ghim            | V1                          | V2                          | V3
ghim cả chứng chỉ    | CHẤP NHẬN                   | TỪ CHỐI (không khớp ghim)   | TỪ CHỐI (không khớp ghim)  
ghim khoá công khai  | CHẤP NHẬN                   | CHẤP NHẬN                   | TỪ CHỐI (không khớp ghim)  
ghim khoá + dự phòng | CHẤP NHẬN                   | CHẤP NHẬN                   | CHẤP NHẬN                  
băm khoá V1 và V2 giống nhau: true; băm chứng chỉ giống nhau: false
=&gt; ghim cả chứng chỉ: gia hạn nào cũng làm cả đội thiết bị "mất kết nối".
=&gt; ghim khoá: sống qua gia hạn giữ khoá, chết khi đổi khoá — nên nạp thêm ghim dự phòng.
=&gt; ghim khoá + khoá dự phòng sinh sẵn: đổi khoá vẫn sống (hàng cuối).</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cách 1</span><span class="lz-t">Ghim cả chứng chỉ</span><span class="lz-d">Chặt nhất, nhưng chứng chỉ công cộng gia hạn thường xuyên: mỗi lần gia hạn là cả đội thiết bị mất kết nối cho tới khi cập nhật.</span></div>
<div class="lz-step"><span class="lz-k">Cách 2</span><span class="lz-t">Ghim khoá công khai (SPKI)</span><span class="lz-d">Sống qua gia hạn nếu giữ nguyên khoá. Chết khi đổi khoá.</span></div>
<div class="lz-step"><span class="lz-k">Cách 3</span><span class="lz-t">Ghim khoá + khoá dự phòng</span><span class="lz-d">Sinh sẵn khoá B, cất kỹ, nạp ghim của B vào thiết bị từ đầu. Đổi sang B lúc nào cũng được.</span></div>
<div class="lz-step"><span class="lz-k">Cách 4</span><span class="lz-t">Ghim CA</span><span class="lz-d">Chỉ nhúng CA gốc/trung gian của bạn. Gia hạn lá chứng chỉ thoải mái; rủi ro nằm ở khoá CA.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghim mà không có đường thay.</strong> Ghim tăng độ an toàn nhưng cũng tạo ra <em>cách tự làm hỏng cả đội thiết bị</em>: nếu ghim cứng trong firmware không có OTA và chứng chỉ đổi, bạn phải cầm từng máy ra cập nhật. <strong>Cách tránh:</strong> luôn có ghim dự phòng, có OTA hoạt động <em>trước</em> khi ghim, và có ngày đến hạn ghi trong lịch của đội (xem mục "Ở công ty").</p></div>
<p><strong>Gợi ý chọn cho đồ án của bạn:</strong> tự làm CA riêng và nhúng đúng CA gốc của bạn (cách 4) là dễ nhất để vừa chặt vừa không gãy mỗi lần gia hạn lá chứng chỉ; cách 3 khi bạn dùng chứng chỉ công cộng và muốn chặt thêm.</p>

<h3>7. Đồng hồ thời gian thực và hạn chứng chỉ: cái "con gà - quả trứng" của thiết bị</h3>
<p>Kiểm hạn chứng chỉ cần biết <strong>bây giờ là mấy giờ</strong>. Nhưng vi điều khiển vừa cắm điện <em>không biết gì</em>: đồng hồ của nó đếm giây kể từ lúc bật, hoặc ở mức mặc định gần mốc 1970. Muốn biết giờ phải hỏi máy chủ giờ qua mạng (NTP), mà để kết nối mạng an toàn lại cần giờ. Giải thích ngắn: <strong>RTC (đồng hồ thời gian thực)</strong> là bộ đếm giây chạy từ một dao động (thường thạch anh 32,768 kHz), có thể nuôi bằng pin nhỏ để chạy tiếp khi mất điện chính. Không có pin hoặc pin cạn, nó trở về mốc mặc định.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bật nguồn</span><span class="lz-d">Giờ = 0 (1970) hoặc giờ lưu cũ từ RTC có pin.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nối Wi-Fi</span><span class="lz-d">Chưa cần giờ để nối Wi-Fi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đồng bộ giờ (NTP)</span><span class="lz-d">Hỏi máy chủ giờ, đặt lại đồng hồ. Kiểm tra "giờ có hợp lý không" trước khi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mới mở TLS</span><span class="lz-d">Giờ đúng thì kiểm hạn mới có nghĩa. Giờ chưa đúng: KHÔNG mở TLS, thử lại.</span></div>
</div>
<p>Phần logic này viết thành hàm C thuần, chạy được ngay trên máy tính của bạn rồi dán vào firmware (cách kiểm thử firmware chuyên nghiệp: cùng mã, khác chỗ chạy). Chương trình có bốn phần: (a) hàm kiểm hạn với bốn trạng thái đồng hồ; (b) đồng hồ trôi; (c) lỗi năm 2038; (d) bộ đệm TLS so với RAM.</p>
<pre><code class="language-c">// 05 — logic "đồng hồ + hạn chứng chỉ" viết bằng C thuần: chạy trên máy tính, dán nguyên được vào firmware.
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef enum { CERT_OK, CERT_NOT_YET_VALID, CERT_EXPIRED } cert_status_t;

// Số ngày từ 1970-01-01 tới (y, m, d) theo lịch Gregory — thuật toán "days_from_civil" của Howard Hinnant.
static int64_t days_from_civil(int y, int m, int d) {
    y -= m &lt;= 2;
    int64_t era = (y &gt;= 0 ? y : y - 399) / 400;
    int64_t yoe = y - era * 400;
    int64_t doy = (153 * (m + (m &gt; 2 ? -3 : 9)) + 2) / 5 + d - 1;
    int64_t doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    return era * 146097 + doe - 719468;
}
static int64_t epoch_of(int y, int m, int d, int hh, int mm, int ss) {
    return days_from_civil(y, m, d) * 86400 + hh * 3600 + mm * 60 + ss;
}
static void civil_from_days(int64_t z, int *y, int *m, int *d) {
    z += 719468;
    int64_t era = (z &gt;= 0 ? z : z - 146096) / 146097;
    int64_t doe = z - era * 146097;
    int64_t yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    int64_t yy = yoe + era * 400;
    int64_t doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    int64_t mp = (5 * doy + 2) / 153;
    *d = (int)(doy - (153 * mp + 2) / 5 + 1);
    *m = (int)(mp &lt; 10 ? mp + 3 : mp - 9);
    *y = (int)(yy + (*m &lt;= 2));
}
static void fmt(int64_t t, char *out) {
    int y, m, d; int64_t days = t &gt;= 0 ? t / 86400 : -((-t + 86399) / 86400);
    int64_t rem = t - days * 86400; civil_from_days(days, &amp;y, &amp;m, &amp;d);
    sprintf(out, "%04d-%02d-%02d %02d:%02d:%02d", y, m, d, (int)(rem / 3600), (int)(rem % 3600 / 60), (int)(rem % 60));
}

// HÀM FIRMWARE: đúng thứ mà thư viện TLS làm với đồng hồ của bạn.
static cert_status_t cert_time_check(int64_t now, int64_t not_before, int64_t not_after) {
    if (now &lt; not_before) return CERT_NOT_YET_VALID;
    if (now &gt; not_after) return CERT_EXPIRED;
    return CERT_OK;
}
static const char *name_of(cert_status_t s) { return s == CERT_OK ? "OK" : s == CERT_NOT_YET_VALID ? "CHUA_TOI_HAN (not yet valid)" : "HET_HAN (expired)"; }

int main(void) {
    char a[32], b[32];
    int64_t nb = epoch_of(2026, 10, 1, 0, 0, 0), na = epoch_of(2027, 1, 1, 0, 0, 0);
    fmt(nb, a); fmt(na, b);
    printf("=== 05a. Một chứng chỉ có hiệu lực %s đến %s (UTC) ===&#92;n", a, b);
    struct { const char *ten; int64_t now; } dev[] = {
        { "Vừa cấp điện, RTC chưa chỉnh (0 giây)", 0 },
        { "Đã đồng bộ giờ (NTP): 2026-12-06 08:00", epoch_of(2026, 12, 6, 8, 0, 0) },
        { "Pin RTC cạn, về mốc 2000-01-01", epoch_of(2000, 1, 1, 0, 0, 0) },
        { "Đồng hồ nhảy sang 2027-01-01 00:00:01", epoch_of(2027, 1, 1, 0, 0, 1) },
    };
    for (int i = 0; i &lt; 4; i++) { fmt(dev[i].now, a); printf("%-42s | giờ thiết bị %s | %s&#92;n", dev[i].ten, a, name_of(cert_time_check(dev[i].now, nb, na))); }

    printf("&#92;n=== 05b. Đồng hồ trôi (ví dụ với giả định độ lệch ppm) ===&#92;n");
    double ppms[] = { 20.0, 100.0 }; // giả định ví dụ: thạch anh tốt 20 ppm, loại kém 100 ppm
    for (int i = 0; i &lt; 2; i++) {
        double per_day = ppms[i] * 1e-6 * 86400.0;
        printf("lệch %5.0f ppm: %.3f giây/ngày; sau 365 ngày lệch %.1f giây (%.1f phút); chạm 5 phút sau %.1f ngày&#92;n",
               ppms[i], per_day, per_day * 365, per_day * 365 / 60.0, 300.0 / per_day);
    }
    printf("lệch 5%% (ví dụ dao động RC thô): %.0f giây/ngày = %.0f phút/ngày&#92;n", 0.05 * 86400, 0.05 * 86400 / 60);
    int64_t issued = epoch_of(2026, 12, 6, 8, 0, 0);
    int64_t slow = issued - 600;   // thiết bị chậm 10 phút, chứng chỉ vừa cấp lúc 'issued'
    printf("chứng chỉ vừa cấp lúc notBefore; thiết bị chậm 600 giây =&gt; %s&#92;n", name_of(cert_time_check(slow, issued, issued + 90 * 86400)));

    printf("&#92;n=== 05c. Năm 2038 với time_t 32 bit có dấu ===&#92;n");
    fmt((int64_t)INT32_MAX, a);
    printf("INT32_MAX = %d giây =&gt; %s UTC&#92;n", INT32_MAX, a);
    int64_t na2 = epoch_of(2040, 1, 1, 0, 0, 0);
    uint32_t raw = (uint32_t)na2; int32_t t32; memcpy(&amp;t32, &amp;raw, 4);
    fmt(na2, a); fmt((int64_t)t32, b);
    printf("notAfter thật %s (= %lld giây); nhét vào int32 thành %d =&gt; hiểu là %s&#92;n", a, (long long)na2, t32, b);
    printf("đồng hồ thiết bị 2026-12-06, chứng chỉ hết hạn 2040 đọc sai: %s&#92;n", name_of(cert_time_check(issued, nb, (int64_t)t32)));

    printf("&#92;n=== 05d. Bộ đệm bản ghi TLS so với RAM ===&#92;n");
    const int rec = 16384;  // tối đa dữ liệu trong một bản ghi TLS (2^14 byte)
    printf("một bản ghi TLS tối đa %d byte; hai chiều (nhận + gửi) = %d byte&#92;n", rec, 2 * rec);
    printf("ATmega328P (SRAM 2048 byte): một bản ghi gấp %d lần toàn bộ RAM&#92;n", rec / 2048);
    printf("ESP32 (SRAM 520 KB = %d byte): hai bộ đệm chiếm %.1f%% tổng SRAM (heap trống thực tế thấp hơn nhiều)&#92;n", 520 * 1024, 100.0 * 2 * rec / (520 * 1024));
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 05-dong-ho-han-chung-chi 05-dong-ho-han-chung-chi.c -lm
./05-dong-ho-han-chung-chi</code></pre>
<div class="out">=== 05a. Một chứng chỉ có hiệu lực 2026-10-01 00:00:00 đến 2027-01-01 00:00:00 (UTC) ===
Vừa cấp điện, RTC chưa chỉnh (0 giây) | giờ thiết bị 1970-01-01 00:00:00 | CHUA_TOI_HAN (not yet valid)
Đã đồng bộ giờ (NTP): 2026-12-06 08:00 | giờ thiết bị 2026-12-06 08:00:00 | OK
Pin RTC cạn, về mốc 2000-01-01       | giờ thiết bị 2000-01-01 00:00:00 | CHUA_TOI_HAN (not yet valid)
Đồng hồ nhảy sang 2027-01-01 00:00:01 | giờ thiết bị 2027-01-01 00:00:01 | HET_HAN (expired)

=== 05b. Đồng hồ trôi (ví dụ với giả định độ lệch ppm) ===
lệch    20 ppm: 1.728 giây/ngày; sau 365 ngày lệch 630.7 giây (10.5 phút); chạm 5 phút sau 173.6 ngày
lệch   100 ppm: 8.640 giây/ngày; sau 365 ngày lệch 3153.6 giây (52.6 phút); chạm 5 phút sau 34.7 ngày
lệch 5% (ví dụ dao động RC thô): 4320 giây/ngày = 72 phút/ngày
chứng chỉ vừa cấp lúc notBefore; thiết bị chậm 600 giây =&gt; CHUA_TOI_HAN (not yet valid)

=== 05c. Năm 2038 với time_t 32 bit có dấu ===
INT32_MAX = 2147483647 giây =&gt; 2038-01-19 03:14:07 UTC
notAfter thật 2040-01-01 00:00:00 (= 2208988800 giây); nhét vào int32 thành -2085978496 =&gt; hiểu là 1903-11-25 17:31:44
đồng hồ thiết bị 2026-12-06, chứng chỉ hết hạn 2040 đọc sai: HET_HAN (expired)

=== 05d. Bộ đệm bản ghi TLS so với RAM ===
một bản ghi TLS tối đa 16384 byte; hai chiều (nhận + gửi) = 32768 byte
ATmega328P (SRAM 2048 byte): một bản ghi gấp 8 lần toàn bộ RAM
ESP32 (SRAM 520 KB = 532480 byte): hai bộ đệm chiếm 6.2% tổng SRAM (heap trống thực tế thấp hơn nhiều)</div>
<p>Lưu ý: các kết quả (a) dưới đây giả định thư viện <em>có</em> kiểm hạn (xem bẫy ở mục 4). <strong>(a)</strong> <em>Nếu thư viện bật kiểm hạn:</em> thiết bị vừa bật và RTC chưa chỉnh (giờ 1970) thấy <em>mọi</em> chứng chỉ hiện hành là "chưa tới hạn", nên không kết nối được dù mọi thứ khác đúng; pin RTC cạn về 2000 cũng vậy; đồng hồ nhảy sang tương lai thì ngược lại: "hết hạn". <em>Nếu thư viện tắt kiểm hạn</em> (mặc định của ESP-IDF theo Kconfig): ngày hiệu lực bị bỏ qua, thiết bị vẫn kết nối được khi giờ sai, nhưng cũng chấp nhận cả chứng chỉ đã hết hạn, tức là mất một lớp bảo vệ. Chưa chắc bản của bạn thuộc trường hợp nào (Arduino-ESP32 dựng sẵn thư viện, cấu hình có thể khác ESP-IDF thuần), nên: in <code>time()</code> ra Serial rồi thử trên <em>board thật</em> với một chứng chỉ cố ý hết hạn (như ca 4), xem nó bị từ chối hay lọt qua. Dù thế nào cũng <strong>vẫn phải đồng bộ giờ trước khi mở TLS</strong>: để việc kiểm hạn (khi bật) có nghĩa, và vì nhật ký, dấu thời gian dữ liệu, token đều cần giờ đúng. <strong>(b)</strong> Các con số ppm là <em>giả định ví dụ</em> (20 ppm là cỡ thạch anh tốt, 100 ppm cỡ loại kém; dao động RC thô 5% cũng chỉ là ví dụ minh hoạ): với 20 ppm, đồng hồ lệch khoảng 1,7 giây mỗi ngày, tích lại thành 10 phút sau một năm. Không phải thảm hoạ, nhưng nếu chứng chỉ vừa cấp mà đồng hồ chậm 10 phút thì thiết bị từ chối cho đến khi giờ bắt kịp. <strong>Phải đồng bộ lại định kỳ</strong>, không tin RTC mãi mãi. <strong>(c)</strong> <code>time_t</code> 32 bit có dấu tràn lúc 03:14:07 UTC ngày 19/1/2038. Chứng chỉ hết hạn 2040 đọc vào số 32 bit thành năm 1903 và bị coi là "hết hạn": một chứng chỉ vẫn tốt bị từ chối vì <em>kiểu dữ liệu</em>. Dùng thời gian 64 bit cho mọi thứ liên quan đến hạn. <strong>(d)</strong> Bộ đệm bản ghi TLS tối đa 16 384 byte gấp 8 lần toàn bộ RAM của ATmega328P. Con số 6,2% ở ESP32 tính trên <em>tổng</em> SRAM 520 KB; heap trống thực tế thấp hơn nhiều vì Wi-Fi, LwIP, FreeRTOS và ứng dụng đã chiếm một phần (heap dùng được cho ứng dụng thường chỉ cỡ 300 KB trở xuống, tuỳ cấu hình). Hai bộ đệm cũng chưa phải tất cả: một lần bắt tay thật trên ESP32 thường cần vài chục KB RAM ở đỉnh (bộ đệm, chứng chỉ, bộ nhớ cho toán số lớn). Đây là con số ước chừng: hãy <strong>đo trên board thật</strong> bằng <code>ESP.getFreeHeap()</code> trước và <code>ESP.getMinFreeHeap()</code> sau bắt tay (khung 🔌 đã có sẵn hai dòng in).</p>
<p><strong>Sự cố cùng họ:</strong> Ariane 5, chuyến bay 501 (4/6/1996), tự huỷ vì phần mềm dẫn đường đổi một số thực 64 bit sang số nguyên 16 bit và bị tràn. Cùng kiểu lỗi "kiểu số quá hẹp" như <code>time_t</code> 32 bit ở trên; khác ở chỗ lỗi của bạn nhẹ hơn nhiều nếu bạn kiểm thử nó như demo này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mở TLS khi đồng hồ chưa đồng bộ, rồi "chữa" bằng setInsecure().</strong> Lỗi thường gặp nhất khi làm đồ án: TLS không kết nối (khi thư viện có kiểm hạn) vì giờ còn là 1970; người học thấy lỗi chứng chỉ và tắt kiểm chứng chỉ cho đỡ phiền. Chữa đúng là đồng bộ giờ trước (đoạn 🔌 bên dưới), và nếu không có giờ thì <em>không mở</em> kết nối (đừng hạ chuẩn bảo mật).</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi, dự án ESP32 mới</a> (chạy không cần đăng nhập). Mạng Wi-Fi "Wokwi-GUEST" của Wokwi là mạng giả, <strong>không cần mật khẩu</strong>, ra được Internet từ trong mô phỏng.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân ⇒ chân</th></tr></thead>
<tbody>
<tr><td>ESP32 DevKit (có sẵn trong dự án mới)</td><td>Không cần nối dây ngoài. Chỉ dùng Serial Monitor (cổng nối tiếp ảo).</td></tr>
</tbody>
</table>
<p>Dán mã vào <code>sketch.ino</code>, bấm ▶ chạy:</p>
<pre><code class="language-cpp">#include &lt;WiFi.h&gt;
#include &lt;time.h&gt;

// Mốc sàn: 2026-01-01 00:00:00 UTC. Giờ nhỏ hơn mốc này = đồng hồ CHƯA được đồng bộ.
const time_t FLOOR_TIME = 1767225600;

bool clockLooksValid() { return time(nullptr) &gt; FLOOR_TIME; }

void setup() {
  Serial.begin(115200);
  Serial.printf("Luc khoi dong: time()=%ld&#92;n", (long)time(nullptr));   // ESP32 mới bật thường ra gần 0 = năm 1970

  WiFi.begin("Wokwi-GUEST", "", 6);                 // mạng Wi-Fi giả của Wokwi, không mật khẩu
  while (WiFi.status() != WL_CONNECTED) delay(200);

  configTime(0, 0, "pool.ntp.org", "time.nist.gov"); // nhờ máy chủ giờ (NTP) chỉnh đồng hồ, múi giờ 0 = UTC
  uint32_t t0 = millis();
  while (!clockLooksValid() &amp;&amp; millis() - t0 &lt; 15000) delay(200);

  if (!clockLooksValid()) {                          // KHÔNG đồng bộ được thì KHÔNG mở TLS
    Serial.println("Khong dong bo duoc gio -&gt; KHONG mo TLS");
    return;
  }
  time_t now = time(nullptr);
  struct tm tmv;
  gmtime_r(&amp;now, &amp;tmv);                              // đổi giây kể từ 1970 thành ngày giờ
  char buf[32];
  strftime(buf, sizeof buf, "%Y-%m-%d %H:%M:%S", &amp;tmv);
  Serial.printf("Da dong bo: %s UTC (time()=%ld)&#92;n", buf, (long)now);
}

void loop() {}</code></pre>
<p><strong>Bạn sẽ thấy</strong> (mô tả kỳ vọng, không phải kết quả đã chạy ở đây): dòng đầu in <code>time()</code> gần 0; sau một lúc nối Wi-Fi và hỏi NTP, dòng thứ hai in ngày giờ hiện tại (năm 2026 trở đi) kèm giá trị <code>time()</code> lớn hơn nhiều. Nếu mạng ảo không trả lời NTP trong 15 giây, chương trình in "Khong dong bo duoc gio -> KHONG mo TLS": đúng cách xử lý khi chưa có giờ.</p>
<p>Mã dưới là <strong>khung</strong> MQTT qua TLS trên ESP32 (thêm thư viện <code>PubSubClient</code> trong tab Library Manager của Wokwi). Nó cần broker TLS và PEM của CA gốc; ngay dưới khung có hai đường chạy cụ thể để bạn lấy hai thứ đó. Hai dòng <code>heap</code> in ra RAM trống để bạn đo chi phí bắt tay:</p>
<pre><code class="language-cpp">#include &lt;WiFi.h&gt;
#include &lt;WiFiClientSecure.h&gt;
#include &lt;PubSubClient.h&gt;
#include &lt;time.h&gt;

const char* MQTT_HOST = "broker.cua-ban.example";  // THAY bằng broker của bạn (chứng chỉ phải cấp cho đúng tên này)
const int   MQTT_PORT = 8883;                      // 8883 = MQTT qua TLS (1883 = MQTT thường)

// Dán PEM của CA GỐC đã cấp chứng chỉ cho broker vào giữa hai dấu ngoặc nhọn (R"EOF( ... )EOF").
const char ROOT_CA[] PROGMEM = R"EOF(
-----BEGIN CERTIFICATE-----
...dán nội dung CA gốc ở đây...
-----END CERTIFICATE-----
)EOF";

WiFiClientSecure tlsClient;
PubSubClient mqtt(tlsClient);

bool syncClock() {                                 // bước 1: có giờ đúng TRƯỚC KHI bắt tay TLS
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");
  uint32_t t0 = millis();
  while (time(nullptr) &lt; 1767225600L &amp;&amp; millis() - t0 &lt; 15000) delay(200);
  return time(nullptr) &gt;= 1767225600L;
}

void setup() {
  Serial.begin(115200);
  WiFi.begin("Wokwi-GUEST", "", 6);
  while (WiFi.status() != WL_CONNECTED) delay(200);

  if (!syncClock()) { Serial.println("Khong co gio -&gt; dung lai"); return; }

  tlsClient.setCACert(ROOT_CA);                    // bước 2: chỉ tin CA này. KHÔNG dùng setInsecure() ở sản phẩm
  mqtt.setServer(MQTT_HOST, MQTT_PORT);

  Serial.printf("heap truoc: %u&#92;n", ESP.getFreeHeap());       // đo RAM trống trước khi bắt tay TLS
  if (mqtt.connect("esp32-demo", "dev1", "matkhau-cua-ban")) {   // bước 3: TLS bắt tay rồi mới gửi mật khẩu MQTT
    mqtt.publish("nha/phong-khach/nhiet-do", "27.5");
    Serial.println("Da gui qua TLS");
  } else {
    char err[100];
    tlsClient.lastError(err, sizeof err);          // lý do TLS thất bại (sai CA, sai tên, sai giờ...)
    Serial.printf("That bai: mqtt=%d, tls=%s&#92;n", mqtt.state(), err);
  }
  Serial.printf("heap thap nhat: %u&#92;n", ESP.getMinFreeHeap());  // RAM trống thấp nhất từ lúc khởi động: gần đúng đỉnh của bắt tay
}

void loop() { mqtt.loop(); }</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật: xem 🔌; logic kiểm hạn giống demo 05 ở trên.) Thứ tự quan trọng: <strong>giờ → CA → bắt tay → mật khẩu MQTT</strong>. Muốn lấy PEM của CA gốc từ một trang HTTPS bất kỳ, dùng chức năng xem chứng chỉ trong trình duyệt và xuất CA gốc ở đầu chuỗi (định dạng PEM/Base64). Nếu <code>connect</code> lỗi, in <code>lastError</code> và đối chiếu bảng mã lỗi ở mục 4: sai CA, sai tên và sai giờ có triệu chứng khác nhau.</p>
<h4>Chạy được ngay: hai đường dựng broker TLS và lấy PEM của CA</h4>
<p><strong>Đường A: Mosquitto của riêng bạn, CA lấy từ <code>mini-ca.mjs</code></strong> (hợp với board ESP32 thật cùng mạng, và để thử bằng dòng lệnh trên máy bạn). Tên máy chủ trong chứng chỉ phải là tên firmware dùng để gọi (đừng gọi bằng IP). Tệp <code>07-xuat-pem.mjs</code> dùng lại <code>mini-ca.mjs</code>: nó ghi ra <code>root.pem</code> (PEM của CA gốc: cái bạn dán vào <code>ROOT_CA</code> trong firmware), <code>broker.crt</code> và <code>broker.key</code> (của broker).</p>
<pre><code class="language-javascript">// 07 — xuất CA gốc + chứng chỉ broker + khoá riêng ra tệp PEM để dựng Mosquitto TLS (cổng 8883) và nạp CA vào firmware.
import fs from 'node:fs';
import { makeCert, newKey, x509, DAY } from './mini-ca.mjs';
const host = process.argv[2] || 'broker.demo.local';          // tên máy chủ: PHẢI khớp tên firmware dùng để kết nối
const dir = process.argv[3] || 'pki';
const now = Date.now(), ca = newKey(), srv = newKey();
const root = makeCert({ subjectCN: 'Demo Root CA', pubKey: ca.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 3650 * DAY, isCA: true });
const leaf = makeCert({ subjectCN: host, issuerCN: 'Demo Root CA', pubKey: srv.publicKey, signKey: ca.privateKey, notBefore: now - DAY, notAfter: now + 365 * DAY, dns: [host], serial: 2 });
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/root.pem&#96;, root.pem);                 // CA gốc: nhúng vào firmware (ROOT_CA) và đưa cho mosquitto_pub --cafile
fs.writeFileSync(&#96;&#36;{dir}/broker.crt&#96;, leaf.pem);               // chứng chỉ broker (Mosquitto: certfile)
fs.writeFileSync(&#96;&#36;{dir}/broker.key&#96;, srv.privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });  // khoá riêng broker (Mosquitto: keyfile) — GIỮ KÍN
// CA gốc chỉ cần khoá CÔNG KHAI trong firmware; khoá riêng của CA cất ngoài máy (ở đây ta bỏ đi vì chỉ là demo).
const L = x509(leaf.pem);
console.log('=== 07. Xuất PEM cho Mosquitto TLS ===');
console.log(&#96;tệp trong &#36;{dir}/: &#36;{fs.readdirSync(dir).sort().join(', ')}&#96;);
console.log(&#96;root.pem bắt đầu bằng: &#36;{root.pem.split('&#92;n')[0]}  (rồi các dòng Base64, kết thúc bằng -----END CERTIFICATE-----)&#96;);
console.log(&#96;broker.crt do root.pem cấp: &#36;{L.checkIssued(x509(root.pem))}; khớp tên "&#36;{host}": &#36;{L.checkHost(host) !== undefined}&#96;);
console.log('mosquitto.conf cần: listener 8883 / cafile root.pem / certfile broker.crt / keyfile broker.key');</code></pre>
<pre><code class="language-bash">node 07-xuat-pem.mjs broker.demo.local pki</code></pre>
<div class="out">=== 07. Xuất PEM cho Mosquitto TLS ===
tệp trong pki/: broker.crt, broker.key, root.pem
root.pem bắt đầu bằng: -----BEGIN CERTIFICATE-----  (rồi các dòng Base64, kết thúc bằng -----END CERTIFICATE-----)
broker.crt do root.pem cấp: true; khớp tên "broker.demo.local": true
mosquitto.conf cần: listener 8883 / cafile root.pem / certfile broker.crt / keyfile broker.key</div>
<p>Cài Mosquitto (<code>brew install mosquitto</code> hoặc <code>apt install mosquitto mosquitto-clients</code>), tạo tệp <code>mosquitto.conf</code> và tệp mật khẩu rồi chạy:</p>
<pre><code class="language-text">listener 8883
cafile pki/root.pem
certfile pki/broker.crt
keyfile pki/broker.key
allow_anonymous false
password_file passwd</code></pre>
<pre><code class="language-bash">mosquitto_passwd -c passwd dev1
mosquitto -c mosquitto.conf
# máy thứ hai: ánh xạ tên tới máy chạy broker (thử trên máy bạn: thêm "127.0.0.1 broker.demo.local" vào tệp hosts)
mosquitto_pub -h broker.demo.local -p 8883 --cafile pki/root.pem -u dev1 -P "matkhau-cua-ban" -t nha/phong-khach/nhiet-do -m 27.5</code></pre>
<p>Đạt khi lệnh <code>mosquitto_pub</code> chạy xong không báo lỗi; thử bỏ <code>--cafile</code> sẽ thấy lỗi xác minh chứng chỉ (đúng như ca 1 ở mục 4). Rồi dán toàn bộ nội dung <code>pki/root.pem</code> vào <code>ROOT_CA</code>, đặt <code>MQTT_HOST</code> là <code>broker.demo.local</code> (tên này phải phân giải được từ ESP32: dùng DNS của router hoặc một tên miền thật trỏ về máy broker). <strong>Wokwi chạy trên đám mây nên không với được máy hay mạng LAN của bạn</strong> (cổng nối riêng của Wokwi là tính năng khác); với Wokwi, dùng đường B.</p>
<p><strong>Đường B: broker thử nghiệm công khai <code>test.mosquitto.org</code></strong> (chạy được trong Wokwi, không cần dựng gì). Cổng <strong>8883</strong> là MQTT mã hoá, không đòi đăng nhập (user/mật khẩu giả vẫn được nhận), và dùng CA riêng của họ: tải <code>https://test.mosquitto.org/ssl/mosquitto.org.crt</code> rồi dán vào <code>ROOT_CA</code>. Cổng <strong>8885</strong> là mã hoá có đăng nhập, tài khoản thử <code>rw</code> / mật khẩu <code>readwrite</code> (công khai, ai cũng biết). <strong>Lưu ý:</strong> chứng chỉ ở 8883 chỉ ghi tên trong trường CN, không có SAN; OpenSSL/Node hiện đại vì thế báo "hostname mismatch", còn mbedTLS thường vẫn chấp nhận dự phòng qua CN (tôi chưa chạy trên board để xác nhận, bạn tự thử). Nếu bị từ chối, dùng cổng <strong>8886</strong>: nó dùng chứng chỉ Let's Encrypt (có SAN), nên <code>ROOT_CA</code> là <em>ISRG Root X1</em> (tải ở <code>https://letsencrypt.org/certs/isrgrootx1.pem</code>): cùng gốc với sự cố mục 3. Đây là broker công cộng, ai cũng đọc được mọi tin: chỉ gửi dữ liệu giả, đặt topic có hậu tố ngẫu nhiên, không dùng mật khẩu thật.</p>
<div class="callout danger"><p><strong>An toàn và đạo đức:</strong> chỉ thử trên broker và thiết bị của chính bạn. Đừng gửi mật khẩu thật của bạn qua broker công cộng dù có TLS (broker công cộng ai cũng đọc được tin trong đó), và đừng dán khoá riêng thật vào mã công khai.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chọn mô hình tin cậy từ đầu:</strong> CA riêng cho đội thiết bị hay CA công cộng; ghim gì; có cần chứng chỉ phía thiết bị. Ghi thành tài liệu thiết kế và review như review sơ đồ mạch.</li>
<li><strong>Cấp chứng chỉ từng thiết bị lúc sản xuất (provisioning):</strong> khoá riêng được sinh ngay <em>trong</em> thiết bị hoặc trong chip bảo mật, không bao giờ rời ra ngoài; dây chuyền chỉ lấy khoá công khai để cấp chứng chỉ.</li>
<li><strong>Lịch hết hạn:</strong> mọi chứng chỉ (broker, CA, chứng chỉ thiết bị) có ngày hết hạn trong hệ thống giám sát, cảnh báo trước nhiều tuần (nối với khoá <a href="/courses/observability-monitoring">Giám sát</a>). Hầu hết sự cố chứng chỉ là <em>quên gia hạn</em>, không phải bị hack.</li>
<li><strong>Kiểm thử:</strong> có ca kiểm tự động cho chứng chỉ hết hạn, sai tên, chưa tới hạn, CA lạ (như demo 03) và cho thiết bị khởi động không có giờ; đây là phần mã dễ kiểm trên máy tính (bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">6.6</a>).</li>
<li><strong>Có đường cập nhật cho kho CA và ghim</strong> (OTA có chữ ký, bài 14.3) và kiểm thử nó <em>trước</em> khi xuất xưởng; đo bộ nhớ (RAM đỉnh khi bắt tay) trên board thật, không chỉ trên bàn làm việc.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao thiết bị IoT vừa bật lại không kết nối được TLS dù chứng chỉ đúng?"</strong> Có điều kiện: <em>nếu</em> thư viện bật kiểm hạn (mbedTLS có <code>MBEDTLS_HAVE_TIME_DATE</code>) thì đồng hồ chưa đồng bộ (giờ 1970) khiến chứng chỉ bị coi là chưa tới hạn và bắt tay thất bại; <em>nếu</em> tắt (mặc định ESP-IDF) thì hạn bị bỏ qua nên vẫn kết nối được, nhưng lại chấp nhận cả chứng chỉ hết hạn. Các nguyên nhân khác cùng triệu chứng: thiếu/sai CA, sai tên (mục 4), nên in <code>time()</code> và <code>lastError</code> để phân biệt. Dù tắt hay bật, vẫn đồng bộ giờ (RTC/NTP) và kiểm giờ hợp lý <em>trước</em> khi mở TLS, thử lại có lùi bước; không tắt kiểm chứng chỉ. Và bạn thử trên board thật để biết bản của mình thuộc trường hợp nào.</li>
<li><strong>"Dùng setInsecure() hay rejectUnauthorized:false thì mất gì?"</strong> Mất xác thực: dữ liệu vẫn mã hoá nhưng với bất kỳ ai tự xưng là máy chủ, nên kẻ đứng giữa đọc và sửa được tất cả (demo 03, ca 7). Nó chỉ chấp nhận để thử nhanh, tuyệt đối không ở sản phẩm.</li>
<li><strong>"Ghim chứng chỉ có lợi và hại gì? Ghim gì?"</strong> Lợi: chống CA bị lộ hoặc cấp nhầm (DigiNotar 2011). Hại: gia hạn mà không có đường cập nhật thì cả đội mất kết nối. Hay chọn ghim khoá công khai hoặc CA riêng, kèm khoá dự phòng và OTA hoạt động.</li>
<li><strong>"Vì sao Arduino UNO khó chạy TLS?"</strong> Một bản ghi TLS tối đa 16 KB lớn hơn cả 2 KB SRAM, thêm toán khoá công khai nặng mà chip không có tăng tốc phần cứng: thường để mô-đun khác lo hoặc dùng chip như ESP32.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>tls-lab</code>, chép <code>mini-ca.mjs</code>, <code>mqtt-tiny.mjs</code> và chạy lần lượt <code>01</code> đến <code>04</code>, <code>06</code> bằng <code>node</code> (Node 22+), và biên dịch/chạy <code>05</code> bằng <code>cc -std=c11</code>.</li>
<li>Trong <code>03-xac-thuc-chung-chi.mjs</code>, thêm ca thứ 8: chứng chỉ hết hạn nhưng client đặt <code>rejectUnauthorized:false</code>. Xác nhận kết nối được và ghi một câu vì sao điều đó nguy hiểm.</li>
<li>Trong <code>05-dong-ho-han-chung-chi.c</code>, thêm vào mảng <code>dev[]</code> một thiết bị có giờ 2026-09-30 23:00 (chậm hơn <code>notBefore</code> đúng 1 tiếng) và sửa vòng <code>for</code> thành <code>i &lt; 5</code>. Dự đoán kết quả trước khi chạy.</li>
<li>Chạy <code>fw-dong-ho</code> trên Wokwi, chụp lại dòng "Da dong bo" của bạn.</li>
<li>Chạy <code>node 07-xuat-pem.mjs broker.demo.local pki</code>, rồi kiểm bằng <code>openssl verify -CAfile pki/root.pem pki/broker.crt</code> (máy có OpenSSL).</li>
</ol><p><strong>Đạt khi:</strong> output của 03 có dòng ca 8 "KẾT NỐI ĐƯỢC"; dòng mới ở 05 in đúng kết quả bạn dự đoán (chứng chỉ chưa tới hạn); Serial Monitor của Wokwi in ngày giờ năm 2026 trở đi; <code>openssl verify</code> in <code>pki/broker.crt: OK</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">TLS (Transport Layer Security, bảo mật tầng truyền tải)</span><span class="v">Lớp mã hoá + xác thực nằm dưới giao thức ứng dụng như MQTT, HTTP.</span></div>
<div class="kv"><span class="k">Certificate / X.509 (chứng chỉ)</span><span class="v">Tờ khai có chữ ký: tên chủ thể, khoá công khai, thời hạn, người cấp.</span></div>
<div class="kv"><span class="k">CA, Root CA (tổ chức cấp chứng chỉ, CA gốc)</span><span class="v">Bên mà thiết bị tin sẵn; CA gốc được nhúng vào thiết bị.</span></div>
<div class="kv"><span class="k">Handshake (bắt tay)</span><span class="v">Giai đoạn đầu của TLS: thoả thuận bộ mật mã, kiểm chứng chỉ, tính khoá phiên.</span></div>
<div class="kv"><span class="k">Certificate pinning (ghim chứng chỉ)</span><span class="v">So thêm với dấu vân tay biết trước; từ chối kể cả chứng chỉ do CA hợp lệ ký.</span></div>
<div class="kv"><span class="k">SPKI (Subject Public Key Info, thông tin khoá công khai)</span><span class="v">Phần chứa khoá công khai trong chứng chỉ; băm nó cho ghim sống qua gia hạn.</span></div>
<div class="kv"><span class="k">RTC (Real-Time Clock, đồng hồ thời gian thực)</span><span class="v">Bộ đếm giây, có thể nuôi bằng pin; cần để kiểm hạn chứng chỉ.</span></div>
<div class="kv"><span class="k">NTP (Network Time Protocol, giao thức giờ mạng)</span><span class="v">Hỏi máy chủ giờ để đặt lại đồng hồ thiết bị.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>MQTT thường để lộ cả mật khẩu; MQTT qua TLS (cổng 8883) giấu nội dung nhưng không giấu việc "có kết nối".</li>
<li>Mã hoá không đủ: phải <strong>xác thực</strong> máy chủ bằng chuỗi chứng chỉ; <code>setInsecure()</code> biến TLS thành ổ khoá với kẻ lạ.</li>
<li>Nếu thư viện kiểm hạn thì cần đồng hồ đúng (giờ 1970 làm chứng chỉ "chưa tới hạn"); nếu không kiểm thì lại chấp nhận chứng chỉ hết hạn. Dù sao: đồng bộ giờ (NTP) trước, không có giờ thì không mở TLS.</li>
<li>Kho CA trong firmware bị đóng băng theo thời điểm build; cần OTA để thay (Let's Encrypt 2021).</li>
<li>Ghim khoá công khai (kèm ghim dự phòng) hoặc nhúng CA riêng cân bằng giữa chặt và không tự làm gãy đội thiết bị.</li>
<li>TLS tốn RAM, flash và sức tính: ESP32 làm được, UNO thì không.</li>
</ul>

<a class="link-card" href="https://mqtt.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">mqtt.org</span><span class="lc-sub">Trang chính của chuẩn MQTT: đặc tả và danh sách broker/client.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/tls.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Node.js: module tls</span><span class="lc-sub">Tài liệu các tuỳ chọn <code>ca</code>, <code>servername</code>, <code>rejectUnauthorized</code> mà demo 03 dùng.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/protocols/mbedtls.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF: mbedTLS</span><span class="lc-sub">Cấu hình mbedTLS trên ESP32, kể cả tuỳ chọn kiểm hạn và bộ nhớ.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/guides/esp32-wifi" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi: Wi-Fi cho ESP32</span><span class="lc-sub">Cách dùng mạng Wi-Fi giả "Wokwi-GUEST" để chạy mã có mạng.</span></span>
</a>
<a class="link-card" href="/courses/applied-cryptography">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Khoá Mật mã ứng dụng</span><span class="lc-sub">Đọc thêm về TLS, chữ ký số và trao đổi khoá một cách sâu hơn.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.3 — Secure boot, flash encryption and signed OTA|||14.3 — Secure boot, mã hoá flash và OTA có chữ ký",
      slug: "emb-14-3-secure-boot",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự tay chạy chuỗi tin cậy khi khởi động, eFuse chỉ ghi một chiều, ký firmware, mã hoá flash và OTA có chữ ký kèm chống hạ cấp, rồi đưa cổng kiểm OTA vào ESP32 trên Wokwi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.3 · IoT security and reliability</span>
<h2>A device should run only code it can prove is yours, and a few decisions here have no Undo button</h2>
<p class="lead">Lesson 14.1 showed that an attacker can plug a wire into a device and read or load firmware (the program that runs inside the chip). Lesson 14.2 protected data on the wire. This lesson protects the <strong>code running inside the chip</strong>: three layers (<strong>secure boot</strong> that checks signatures, <strong>flash encryption</strong> against reading, and <strong>signed OTA plus anti-rollback</strong>) on top of a one-way store called <strong>eFuse</strong>. You will run each mechanism for real on your computer (a real RSA-3072 signature, real XTS-AES encryption, an eFuse model built from bit operations), then move the decision logic onto an ESP32 in Wokwi.</p>

<h3>0. The chain of trust: each link runs the next one only after checking it</h3>
<p>↪ <strong>Already learned in IOT102 10.2:</strong> the defence checklist, including "support firmware updates" and "do not leave secrets in plain-text Flash" (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">lesson 10.2</a>). This lesson goes deeper: <em>how</em> the chip refuses foreign code by itself, what is inside the chip to do it, and where the points of no return are. Lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1</a> covered the UART and JTAG ports and firmware dumps; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">14.2</a> covered data on the wire; lesson <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">11.5</a> taught OTA (Over-The-Air: updating firmware over the network), with flash split into two A/B slots and an automatic return to the old version on failure.</p>
<p><strong>Everyday analogy.</strong> Picture a building with three gates in a row. The guard at gate 1 is fixed and <em>cannot be replaced</em> (that is the ROM code built into the chip). He lets in only someone carrying a badge with the company's real signature, and that person (the bootloader, the start-up program) then acts as the guard of gate 2 and checks the final visitor's badge (your application). If gate 1 is trustworthy, the whole chain is. This is the <strong>chain of trust</strong>, and the unchangeable starting point is called the <strong>root of trust</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Root</span><span class="lz-t">ROM + eFuse</span><span class="lz-d">Code hard-wired into the chip and a write-once memory. Nobody can change it after the factory.</span></div>
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">ROM checks the bootloader</span><span class="lz-d">Only if the signature is right and the public key matches the hash in eFuse does it jump into the bootloader.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Bootloader checks the app</span><span class="lz-d">Same check. If it fails, the app does not run; another correctly signed app image may be tried.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">App runs</span><span class="lz-d">When the app receives a new OTA it checks the signature again before accepting. The chain extends to later versions.</span></div>
</div>
<p>According to the ESP-IDF documentation (Espressif's official development framework), on the ESP32 the ROM code <em>needs no signature</em> because it is read-only and cannot be changed; the second stage bootloader and every application must carry a signature, and <strong>the image is verified on every boot and on every OTA update</strong>. Here are five threats and the mechanism against each; every one has its own section below:</p>
<table>
<thead><tr><th>The attacker wants to…</th><th>Mechanism that stops it</th><th>Section</th></tr></thead>
<tbody>
<tr><td>Plug in a cable and load foreign firmware</td><td>Secure boot: code without a valid signature does not run</td><td>3</td></tr>
<tr><td>Dump the firmware to get keys and Wi-Fi passwords</td><td>Flash encryption: reading gives meaningless bytes</td><td>4</td></tr>
<tr><td>Forge an OTA update while it downloads</td><td>Signed OTA (plus TLS from lesson 14.2)</td><td>5</td></tr>
<tr><td>Push the device back to an old version with a known hole (its signature is still <em>valid</em>)</td><td>Anti-rollback with a number in eFuse</td><td>5</td></tr>
<tr><td>Steal the vendor's signing key</td><td>Keep the key in a safe place, key revocation, spare keys</td><td>3 and 6</td></tr>
</tbody>
</table>
<div class="kv-grid">
<div class="kv"><span class="k">Encryption (confidentiality)</span><span class="v">Outsiders cannot read it. It does not tell you whether the content was changed.</span></div>
<div class="kv"><span class="k">Signature (authenticity and integrity)</span><span class="v">You know the right party signed it and it was not altered. It does not hide the content.</span></div>
</div>
<p>These two get mixed up all the time. A demo near the end shows that encryption without a signature can still be silently damaged by an attacker. You need <strong>both</strong>.</p>

<h3>1. Step by step: hashes, digital signatures and the chain of trust</h3>
<p><strong>Setup.</strong> A Mac or Windows machine with Node 22 or newer (check with <code>node -v</code>) and a C compiler (<code>cc --version</code>; on Windows use WSL or MinGW). Create a folder <code>secure-lab</code> and save the five pieces of code in this lesson under the file names given in the comment at the top of each: <code>01-chuoi-tin-cay.mjs</code>, <code>02-efuse.c</code>, <code>ota_gate.h</code> with <code>03-cong-ota.c</code>, <code>04-ma-hoa-flash.mjs</code>, <code>05-thu-hoi-khoa.mjs</code>. No packages to install.</p>
<p>Read this part carefully because everything later depends on it. A <strong>hash</strong> (here SHA-256) is a "fingerprint" of a pile of bytes: always exactly 32 bytes, change <em>one bit</em> of the input and the fingerprint changes completely, and you cannot work backwards to the content. A <strong>digital signature</strong> uses a pair of keys: the <strong>private key</strong> stays only where signing happens and creates signatures; the <strong>public key</strong> is known to everyone and is only used to <em>check</em> signatures. Think of a company seal: the real seal is locked in a safe (private key), and the specimen stamp registered at the bank (public key) lets anyone compare. Without the seal you cannot make a stamp that matches the specimen. The mathematics lives in the <a href="/courses/applied-cryptography">Applied Cryptography</a> course (optional extra reading).</p>
<p>How it is used inside a chip: the device does not keep the whole public key (an RSA-3072 key is hundreds of bytes). It keeps a <strong>32-byte hash of the public key in eFuse</strong>, and the full public key travels with the firmware image. The check has two parts: (1) does the accompanying key hash to the value in eFuse? (2) does the signature match the content? An attacker who supplies his own key fails (1); one who edits the content fails (2). Run the demo to see all five cases. Save this file and run it:</p>
<pre><code class="language-javascript">// 01 — Chuỗi tin cậy: ROM tin eFuse → eFuse tin khoá công khai → khoá ký bootloader → bootloader ký app.
// Chữ ký THẬT: RSA-3072 + PSS (SHA-256, salt 32 byte) giống Secure Boot v2 của ESP32 (theo ESP-IDF).
// Định dạng "ảnh" ở đây là mô hình đơn giản hoá: [nội dung][khối chữ ký = khoá công khai + chữ ký].
import crypto from 'node:crypto';
const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest();
const PSS = { padding: crypto.constants.RSA_PKCS1_PSS_PADDING, saltLength: 32 };
const taoKhoa = () =&gt; crypto.generateKeyPairSync('rsa', { modulusLength: 3072, publicExponent: 65537 });
const pubDer = (k) =&gt; k.publicKey.export({ type: 'spki', format: 'der' });

function kyAnh(noiDung, khoa) {
  const sig = crypto.sign('sha256', noiDung, { key: khoa.privateKey, ...PSS });
  return { noiDung, pub: pubDer(khoa), sig };
}
// "Phần cứng": chỉ có hàm kiểm. eFuse chỉ giữ SHA-256 của khoá công khai (32 byte), không giữ cả khoá.
function kiemAnh(anh, efuseDigest) {
  if (!sha(anh.pub).equals(efuseDigest)) return 'TỪ CHỐI: khoá công khai trong ảnh không khớp mã băm trong eFuse';
  const pub = crypto.createPublicKey({ key: anh.pub, format: 'der', type: 'spki' });
  const ok = crypto.verify('sha256', anh.noiDung, { key: pub, ...PSS }, anh.sig);
  return ok ? 'CHO CHẠY: chữ ký đúng' : 'TỪ CHỐI: chữ ký không khớp nội dung';
}
function khoiDong(ten, boot, app, efuse) {
  const r1 = kiemAnh(boot, efuse);
  console.log(&#96;  [ROM → bootloader] &#36;{r1}&#96;);
  if (!r1.startsWith('CHO')) { console.log(&#96;  ⇒ &#36;{ten}: DỪNG, không chạy gì cả&#92;n&#96;); return; }
  const r2 = kiemAnh(app, efuse);
  console.log(&#96;  [bootloader → app] &#36;{r2}&#96;);
  console.log(&#96;  ⇒ &#36;{ten}: &#36;{r2.startsWith('CHO') ? 'app chạy' : 'DỪNG, không chạy app'}&#92;n&#96;);
}

const hang = taoKhoa();          // khoá của hãng (khoá riêng nằm ở máy ký, KHÔNG ở trong thiết bị)
const keXau = taoKhoa();         // khoá của kẻ tấn công
const efuse = sha(pubDer(hang)); // lúc xuất xưởng: đốt mã băm của khoá công khai hãng vào eFuse
console.log('=== 01. CHUỖI TIN CẬY (RSA-3072 + PSS, SHA-256) ===');
console.log(&#96;Độ dài mã băm trong eFuse: &#36;{efuse.length} byte (đủ để nhận ra khoá, không đủ để làm lại khoá)&#96;);
console.log(&#96;Độ dài khoá công khai trong khối chữ ký: &#36;{pubDer(hang).length} byte (DER), chữ ký: &#36;{kyAnh(Buffer.from('x'), hang).sig.length} byte&#92;n&#96;);

const boot = Buffer.from('BOOTLOADER v1: doc bang phan vung, kiem chu ky app, nhay vao app');
const app = Buffer.from('APP v1.0: doc cam bien, gui MQTT qua TLS, nhan lenh OTA');

console.log('Ca 1: ảnh chính hãng');
khoiDong('ca 1', kyAnh(boot, hang), kyAnh(app, hang), efuse);

console.log('Ca 2: kẻ xấu sửa 1 byte trong app (đổi "v1.0" thành "v1.1") nhưng giữ nguyên chữ ký cũ');
const appSua = kyAnh(app, hang); appSua.noiDung = Buffer.from(app.toString().replace('v1.0', 'v1.1'));
khoiDong('ca 2', kyAnh(boot, hang), appSua, efuse);

console.log('Ca 3: kẻ xấu tự ký app độc hại bằng khoá của chính hắn, kèm khoá công khai của hắn');
khoiDong('ca 3', kyAnh(boot, hang), kyAnh(Buffer.from('APP gia: gui mat khau ra ngoai'), keXau), efuse);

console.log('Ca 4: kẻ xấu thay luôn bootloader bằng bản của hắn (ký bằng khoá hắn)');
khoiDong('ca 4', kyAnh(Buffer.from('BOOTLOADER gia: bo qua kiem tra'), keXau), kyAnh(app, hang), efuse);

console.log('Ca 5: kẻ xấu chép chữ ký chính hãng của app sang một app khác');
const appKhac = kyAnh(app, hang); appKhac.noiDung = Buffer.from('APP doc hai khac hoan toan');
khoiDong('ca 5', kyAnh(boot, hang), appKhac, efuse);</code></pre>
<p>The unusual lines: <code>Buffer</code> is Node's array of bytes. <code>crypto.sign('sha256', noiDung, {key, ...PSS})</code> computes SHA-256 of the content and signs it with the private key; <code>...PSS</code> copies the properties of the object <code>PSS</code> into that place (like <code>{padding, saltLength}</code>). PSS is the standard way of padding with a random salt before an RSA signature; all you need to know is that the ESP32 (according to ESP-IDF) also uses RSA-PSS with SHA-256 and a 32-byte salt. The function <code>kiemAnh</code> is exactly the two-part check above. Run:</p>
<pre><code class="language-bash">node 01-chuoi-tin-cay.mjs</code></pre>
<div class="out">=== 01. CHUỖI TIN CẬY (RSA-3072 + PSS, SHA-256) ===
Độ dài mã băm trong eFuse: 32 byte (đủ để nhận ra khoá, không đủ để làm lại khoá)
Độ dài khoá công khai trong khối chữ ký: 422 byte (DER), chữ ký: 384 byte

Ca 1: ảnh chính hãng
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] CHO CHẠY: chữ ký đúng
  ⇒ ca 1: app chạy

Ca 2: kẻ xấu sửa 1 byte trong app (đổi "v1.0" thành "v1.1") nhưng giữ nguyên chữ ký cũ
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] TỪ CHỐI: chữ ký không khớp nội dung
  ⇒ ca 2: DỪNG, không chạy app

Ca 3: kẻ xấu tự ký app độc hại bằng khoá của chính hắn, kèm khoá công khai của hắn
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] TỪ CHỐI: khoá công khai trong ảnh không khớp mã băm trong eFuse
  ⇒ ca 3: DỪNG, không chạy app

Ca 4: kẻ xấu thay luôn bootloader bằng bản của hắn (ký bằng khoá hắn)
  [ROM → bootloader] TỪ CHỐI: khoá công khai trong ảnh không khớp mã băm trong eFuse
  ⇒ ca 4: DỪNG, không chạy gì cả

Ca 5: kẻ xấu chép chữ ký chính hãng của app sang một app khác
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] TỪ CHỐI: chữ ký không khớp nội dung
  ⇒ ca 5: DỪNG, không chạy app</div>
<p><strong>Reading the result.</strong> Cases 2 and 5: a real signature attached to different content ⇒ stopped by part (2). Cases 3 and 4: the attacker signs perfectly with his own key, the signature is valid mathematically, but his key does not hash to the value in eFuse ⇒ stopped by part (1). The first two lines give sizes: a 32-byte hash, a 422-byte public key (DER format), a 384-byte signature. The hex of the keys differs on each run because keys are random, but these sizes are fixed for RSA-3072.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "A valid signature" does not mean "my signature".</strong> If the code just calls <code>verify</code> with the public key sitting <em>inside the image itself</em> and never compares it with the hash locked in eFuse, the attacker signs with his own key, drops his own public key into the image, and everything looks "valid". The anchor of trust must sit where the attacker cannot write (ROM plus eFuse), never inside the file he hands you.</p></div>
<p><strong>Inside the chip.</strong> When the chip powers on, the CPU runs ROM code at a fixed address (this code is written into the chip during manufacture; review the chip's memory layout in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">lesson 5.1</a>). The ROM code reads <strong>one bit in eFuse</strong> that says "is secure boot enabled?". If not, it loads the bootloader as usual. If so, it reads the key hash from eFuse, hashes the key that came with the bootloader, compares, then computes the SHA-256 of the image and checks the signature (the ESP-IDF documentation describes exactly this sequence). The ESP32 hardware has accelerators for SHA and big-number maths to make this fast; you do not need the circuit details.</p>

<h3>2. eFuse: memory that can be written in one direction only</h3>
<p><strong>Analogy.</strong> Writing with a ballpoint pen on paper: you can add more writing, you cannot erase it. An eFuse (electronic fuse) is a kind of <strong>OTP</strong> (One-Time Programmable) memory: every bit starts at 0; when "burned" it becomes 1 and <strong>never goes back to 0</strong>. Flash is different: you can rewrite it as often as you like.</p>
<p><strong>The C you need here</strong> (taught in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a>, three lines of reminder): <code>x |= m;</code> sets the bits that are in mask <code>m</code> without touching the others (for example <code>0b0101 | 0b0001</code> is still <code>0b0101</code>). <code>x &amp;= ~m;</code> clears the bits in <code>m</code>. <code>(x &gt;&gt; i) &amp; 1</code> reads bit number i. An eFuse allows only the <em>|=</em> operation; the clearing operation does not exist. Below is a model: the function <code>efuse_ghi</code> contains only <code>|=</code>, plus a write-protect flag, plus the two "counter" tricks the real ESP32 uses.</p>
<pre><code class="language-c">// 02 — Mô hình eFuse: chỉ ghi được 0 → 1, không bao giờ 1 → 0.
// Mô hình ví dụ (không phải thanh ghi thật của ESP32); cách đếm bit và cờ khoá ghi theo tinh thần tài liệu ESP-IDF.
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct { uint32_t bits; int khoa_ghi; } efuse_t;   // khoa_ghi = bit "write-protect"

static void in_nhi_phan(const char *ten, uint32_t v, int n) {
    printf("  %-22s = ", ten);
    for (int i = n - 1; i &gt;= 0; i--) putchar((v &gt;&gt; i) &amp; 1 ? '1' : '0');
    printf("&#92;n");
}

// Ghi vào eFuse: phần cứng chỉ có thể "đốt" thêm bit 1. Ghi 0 lên bit đã là 1 thì bit vẫn là 1.
static int efuse_ghi(efuse_t *e, uint32_t gia_tri) {
    if (e-&gt;khoa_ghi) return -1;            // đã khoá ghi: lệnh bị bỏ qua
    e-&gt;bits |= gia_tri;                    // |= chỉ thêm bit 1, không bao giờ xoá
    return 0;
}
static int dem_bit1(uint32_t v) { int n = 0; while (v) { n += v &amp; 1u; v &gt;&gt;= 1; } return n; }

int main(void) {
    printf("=== 02. eFuse: CHỈ ĐỐT THÊM, KHÔNG XOÁ ===&#92;n&#92;n");

    printf("[1] Ghi 0b0101, rồi 'ghi' 0b0001 (ý định: xoá bit 2)&#92;n");
    efuse_t a = {0, 0};
    efuse_ghi(&amp;a, 0x05); in_nhi_phan("sau khi ghi 0b0101", a.bits, 4);
    efuse_ghi(&amp;a, 0x01); in_nhi_phan("sau khi ghi 0b0001", a.bits, 4);
    printf("  Bit 2 vẫn là 1: ghi 0 không xoá được bit đã đốt.&#92;n&#92;n");

    printf("[2] Bit khoá ghi (write-protect): đốt xong rồi khoá, ai cũng không ghi thêm được&#92;n");
    efuse_t d = {0, 0};
    efuse_ghi(&amp;d, 0x0A); d.khoa_ghi = 1;
    int kq = efuse_ghi(&amp;d, 0x04);
    in_nhi_phan("giá trị cuối", d.bits, 4);
    printf("  Lệnh ghi thêm 0b0100 trả về %d (-1 = bị từ chối)&#92;n&#92;n", kq);

    printf("[3] Đếm bit: cách lưu 'bật/tắt nhiều lần' khi chỉ đốt được một chiều&#92;n");
    printf("  Quy tắc (giống FLASH_CRYPT_CNT của ESP32): số bit 1 LẺ = mã hoá flash BẬT, CHẴN = TẮT&#92;n");
    efuse_t c = {0, 0};
    for (int lan = 0; lan &lt;= 4; lan++) {
        int n = dem_bit1(c.bits);
        printf("  đã đốt %d bit -&gt; mã hoá flash %s&#92;n", n, (n % 2) ? "BẬT" : "TẮT");
        c.bits = (c.bits &lt;&lt; 1) | 1u;   // đốt bit kế tiếp
    }
    printf("  Mỗi lần đổi trạng thái tốn thêm một bit. Hết bit là hết lần đổi (ESP32 có 7 bit cho trường này).&#92;n&#92;n");

    printf("[4] Số phiên bản bảo mật (anti-rollback) = SỐ BIT 1 đã đốt&#92;n");
    efuse_t v = {0, 0};
    uint32_t phien_ban_chip = 0;
    for (int len = 1; len &lt;= 3; len++) {
        efuse_ghi(&amp;v, 1u &lt;&lt; (len - 1));
        phien_ban_chip = (uint32_t)dem_bit1(v.bits);
        in_nhi_phan("ô secure_version", v.bits, 8);
        printf("    =&gt; chip nhớ secure_version = %u&#92;n", phien_ban_chip);
    }
    uint32_t ung_vien[] = {1, 3, 4};
    for (int i = 0; i &lt; 3; i++)
        printf("  app có secure_version=%u: %s&#92;n", ung_vien[i], ung_vien[i] &gt;= phien_ban_chip ? "ĐƯỢC CHẠY" : "BỊ TỪ CHỐI (thấp hơn chip nhớ)");
    printf("  Ô 32 bit chỉ cho tối đa 32 lần nâng bậc. Hết bit là hết lần nâng.&#92;n");
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 02-efuse 02-efuse.c
./02-efuse</code></pre>
<div class="out">=== 02. eFuse: CHỈ ĐỐT THÊM, KHÔNG XOÁ ===

[1] Ghi 0b0101, rồi 'ghi' 0b0001 (ý định: xoá bit 2)
  sau khi ghi 0b0101     = 0101
  sau khi ghi 0b0001     = 0101
  Bit 2 vẫn là 1: ghi 0 không xoá được bit đã đốt.

[2] Bit khoá ghi (write-protect): đốt xong rồi khoá, ai cũng không ghi thêm được
  giá trị cuối      = 1010
  Lệnh ghi thêm 0b0100 trả về -1 (-1 = bị từ chối)

[3] Đếm bit: cách lưu 'bật/tắt nhiều lần' khi chỉ đốt được một chiều
  Quy tắc (giống FLASH_CRYPT_CNT của ESP32): số bit 1 LẺ = mã hoá flash BẬT, CHẴN = TẮT
  đã đốt 0 bit -&gt; mã hoá flash TẮT
  đã đốt 1 bit -&gt; mã hoá flash BẬT
  đã đốt 2 bit -&gt; mã hoá flash TẮT
  đã đốt 3 bit -&gt; mã hoá flash BẬT
  đã đốt 4 bit -&gt; mã hoá flash TẮT
  Mỗi lần đổi trạng thái tốn thêm một bit. Hết bit là hết lần đổi (ESP32 có 7 bit cho trường này).

[4] Số phiên bản bảo mật (anti-rollback) = SỐ BIT 1 đã đốt
  ô secure_version      = 00000001
    =&gt; chip nhớ secure_version = 1
  ô secure_version      = 00000011
    =&gt; chip nhớ secure_version = 2
  ô secure_version      = 00000111
    =&gt; chip nhớ secure_version = 3
  app có secure_version=1: BỊ TỪ CHỐI (thấp hơn chip nhớ)
  app có secure_version=3: ĐƯỢC CHẠY
  app có secure_version=4: ĐƯỢC CHẠY
  Ô 32 bit chỉ cho tối đa 32 lần nâng bậc. Hết bit là hết lần nâng.</div>
<p><strong>Reading the result.</strong> Part [1]: you "write 0" over a burned bit and it stays 1. Part [2]: add a <strong>write-protect bit</strong>; once set, every write is refused. Parts [3] and [4] are two tricks for storing information when you can only burn one way: <strong>count the 1 bits</strong>. The ESP-IDF documentation says that on the ESP32 the <code>FLASH_CRYPT_CNT</code> field (7 bits) with an odd number of 1 bits means flash encryption is on, and each state change burns one more bit; and the "security version" used by anti-rollback is simply the <strong>number of 1 bits</strong> in an eFuse field, with at most 32 upgrades. (The demo is an illustrative model, not the real registers.)</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Write-protect / read-protect bits</span><span class="lz-v">Flags in eFuse: forbid further writes to a block, or forbid software from reading it (the flash-encryption key block is read-protected: only the AES hardware can use it).</span></div>
<div class="lz-layer"><span class="lz-k">Public-key hash</span><span class="lz-v">The trust anchor of secure boot. It must stay readable (if it is read-protected software sees all zeros and signature checking fails, per ESP-IDF).</span></div>
<div class="lz-layer"><span class="lz-k">Flash-encryption key</span><span class="lz-v">Generated randomly when encryption is first enabled (or burned by you beforehand). Software cannot read it.</span></div>
<div class="lz-layer"><span class="lz-k">Counters (counting 1 bits)</span><span class="lz-v">Turn flash encryption on/off; the anti-rollback security version. The more you use them, the fewer remain.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Treating eFuse like an ordinary config variable.</strong> An eFuse burn command has no Undo, and many of them also lock further writes. One mistyped command on real hardware costs you a chip (or a feature) forever. Always try on a simulation or a sacrificial board first (see section 6).</p></div>
<p><strong>Inside the chip.</strong> Each eFuse bit is a storage element that can change state only once; the CPU does not read it like RAM but through an eFuse controller with its own registers. The physical details differ between vendors, so this lesson does not state them. What to remember is the consequence: there is no "erase" command, so every design must treat burning as a final decision.</p>

<h3>3. Signing firmware and secure boot v2 on the ESP32</h3>
<p>The ESP-IDF framework calls this mechanism <strong>Secure Boot v2</strong>. The main points from the official documentation:</p>
<ul>
<li><strong>Algorithm:</strong> RSA-PSS signature, RSA-3072 key, SHA-256 hash.</li>
<li>A 4 KB <strong>signature block</strong> is appended to the end of the image; it holds the public key and the signature of the preceding image.</li>
<li>The <strong>hash of the public key</strong> lives in eFuse. On ESP32 chip revision v3.0 and later it sits in block BLK2 and the write-protect bit for that block must be set.</li>
<li><strong>Who checks whom:</strong> the ROM checks the second stage bootloader; the bootloader checks each application, on every boot and every OTA.</li>
<li><strong>Chip revision:</strong> Secure Boot v2 on the ESP32 exists only from chip revision v3.0; older chips use Secure Boot v1 (the earlier, less flexible scheme). The ESP32-S3 supports up to <strong>three</strong> keys and lets you <em>revoke</em> each one.</li>
<li><strong>Classic ESP32 has ONE key and no revoke.</strong> The classic ESP32 (the Wokwi board and most student boards) has a single slot for the key hash (BLK2), and it cannot be revoked. ESP32 revision v3.0 has only one key and cannot revoke, so a leaked signing key means losing the whole fleet. If you want a spare key you must choose a chip such as the ESP32-S3 at design time. Do not assume every ESP32 has three keys: only newer chips like the S3 do, and demo 05 below models the S3, not the classic ESP32.</li>
</ul>
<table>
<thead><tr><th>Part of the image</th><th>Example from the ESP-IDF documentation</th></tr></thead>
<tbody>
<tr><td>Unsigned application</td><td>580 KB (example)</td></tr>
<tr><td>Secure padding, aligned to a 64 KB boundary</td><td>60 KB (example)</td></tr>
<tr><td>Signature block</td><td>4 KB</td></tr>
</tbody>
</table>
<p><strong>The real workflow on a machine with a chip</strong> (the commands below run in ESP-IDF, not on Wokwi; command names can differ slightly between versions, so read the documentation for the version you use):</p>
<pre><code class="language-bash"># 1) Create an RSA-3072 signing key (production advice: generate it with OpenSSL or a dedicated device, on a machine with good randomness)
idf.py secure-generate-signing-key --version 2 secure_boot_signing_key.pem
# or: openssl genrsa -out my_secure_boot_signing_key.pem 3072

# 2) Enable Secure Boot v2 in menuconfig (Security features) and choose the key path
idf.py menuconfig

# 3) Build a bootloader with secure boot support, then flash it (you type the flash command yourself, following the hint it prints)
idf.py bootloader

# 4) Build and flash the app: the app is signed with the key from step 1
idf.py flash</code></pre>
<p>On the first boot after flashing, the bootloader enables secure boot on the chip <em>by itself</em>: it burns eFuse. The documentation states that this only happens after a valid partition table and a valid app have been flashed, "to prevent accidents before everything is configured". Once enabled, the JTAG debug port is turned off by default through eFuse (as learned in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1</a>), and from then on <strong>every new bootloader or app must be signed with a key that matches the hash already burned</strong>.</p>
<div class="callout warn"><p><strong>UART download mode.</strong> According to the documentation, the ROM's UART download mode is left enabled by default during development (so you do not lock yourself out), but in production it should be disabled permanently if the chip supports it. An attacker plugging a wire into exactly this port is the scenario from lesson 14.1. Disabling it is also a one-way burn.</p></div>
<p><strong>The signing key is worth more than the chip.</strong> The secret of the whole system is the private key. Two real events show how serious a leaked signing key is: (1) <strong>Stuxnet (discovered in 2010)</strong>: this computer worm used drivers signed with digital certificates stolen from the hardware makers Realtek and JMicron, so the operating system trusted the drivers as "valid" (per Symantec's analysis report). (2) <strong>PlayStation 3 (announced December 2010)</strong>: the group fail0verflow showed at the 27C3 conference that Sony signed with ECDSA but used <em>one fixed random number</em> for every signature, which let them compute the private key. Lesson: a signature is only as strong as the care taken to protect the private key and to use the algorithm correctly; do not write your own signing function, and keep the signing key in an <strong>HSM</strong> (Hardware Security Module: a dedicated hardware device that holds keys and signs but never lets the key out) or a key-management service, as the ESP-IDF documentation itself recommends when it mentions HSMs.</p>
<p><strong>What if the key leaks?</strong> The next demo models three hash slots and a revoke bit as on the ESP32-S3 (not the classic ESP32, which has one key): three factory configurations, running real signatures (ECDSA for speed, the meaning is the same as RSA).</p>
<pre><code class="language-javascript">// 05 — Ba ô mã băm khoá + bit thu hồi (revoke). Mô hình theo tinh thần Secure Boot v2 của chip ESP32 đời mới (tối đa 3 khoá).
// Chữ ký ECDSA P-256 chỉ để chạy nhanh trong demo; ý nghĩa giống với RSA.
import crypto from 'node:crypto';
const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest('hex');
const khoa = () =&gt; crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pubDer = (k) =&gt; k.publicKey.export({ type: 'spki', format: 'der' });
const ky = (nd, k) =&gt; ({ nd, pub: pubDer(k), sig: crypto.sign('sha256', Buffer.from(nd), k.privateKey) });
function kiem(anh, chip) {
  const h = sha(anh.pub);
  for (let i = 0; i &lt; 3; i++) {
    if (chip.digest[i] === h) {
      if (chip.revoke[i]) return &#96;TỪ CHỐI (khoá #&#36;{i} đã bị thu hồi)&#96;;
      const ok = crypto.verify('sha256', Buffer.from(anh.nd), crypto.createPublicKey({ key: anh.pub, format: 'der', type: 'spki' }), anh.sig);
      return ok ? &#96;CHO CHẠY (ký bằng khoá #&#36;{i})&#96; : 'TỪ CHỐI (chữ ký sai)';
    }
  }
  return 'TỪ CHỐI (khoá không có trong eFuse)';
}
const k0 = khoa(), k1 = khoa(), k2 = khoa();
console.log('=== 05. THU HỒI KHOÁ KÝ ===&#92;n');

console.log('[1] Cấu hình xuất xưởng A: chỉ đốt 1 mã băm khoá (ô #0); ô #1, #2 để trống');
const chipA = { digest: [sha(pubDer(k0)), null, null], revoke: [0, 0, 0] };
console.log('  firmware ký bằng khoá #0 :', kiem(ky('firmware v1', k0), chipA));
console.log('  Khoá #0 bị lộ. Kẻ xấu có khoá riêng, tự ký bản độc:', kiem(ky('firmware doc hai', k0), chipA));
console.log('  Chip A không còn khoá dự phòng: không thu hồi được mà vẫn dùng được =&gt; cả đội thiết bị phơi ra.&#92;n');

console.log('[2] Cấu hình xuất xưởng B: đốt sẵn 2 mã băm (khoá #0 đang dùng, khoá #1 dự phòng cất kỹ)');
const chipB = { digest: [sha(pubDer(k0)), sha(pubDer(k1)), null], revoke: [0, 0, 0] };
console.log('  firmware ký khoá #0 :', kiem(ky('firmware v1', k0), chipB));
console.log('  Khoá #0 bị lộ. Hãng phát bản OTA ký bằng khoá #1:', kiem(ky('firmware v2', k1), chipB));
console.log('  Bản v2 chạy ổn rồi, chạy lệnh thu hồi khoá #0 (đốt bit revoke #0)');
chipB.revoke[0] = 1;
console.log('  Kẻ xấu cầm khoá riêng #0 ký bản độc:', kiem(ky('firmware doc hai', k0), chipB));
console.log('  Bản v2 (khoá #1) vẫn chạy:', kiem(ky('firmware v2', k1), chipB));
console.log('  Ô #2 chưa dùng: nên đốt bit revoke cho nó trước khi xuất xưởng, kẻo kẻ xấu ghi khoá của hắn vào.&#92;n');

console.log('[3] Nếu ô #2 để trống và chưa khoá ghi, kẻ có truy cập vật lý có thể làm gì?');
const chipC = { digest: [sha(pubDer(k0)), null, null], revoke: [0, 0, 0] };
const keXau = khoa();
chipC.digest[2] = sha(pubDer(keXau));   // mô hình: ô trống còn ghi được
console.log('  Sau khi kẻ xấu đốt mã băm khoá của hắn vào ô #2:', kiem(ky('firmware doc hai', keXau), chipC));
console.log('  Bài học: ô không dùng phải bị vô hiệu (revoke) hoặc khoá ghi trước khi giao máy.');</code></pre>
<pre><code class="language-bash">node 05-thu-hoi-khoa.mjs</code></pre>
<div class="out">=== 05. THU HỒI KHOÁ KÝ ===

[1] Cấu hình xuất xưởng A: chỉ đốt 1 mã băm khoá (ô #0); ô #1, #2 để trống
  firmware ký bằng khoá #0 : CHO CHẠY (ký bằng khoá #0)
  Khoá #0 bị lộ. Kẻ xấu có khoá riêng, tự ký bản độc: CHO CHẠY (ký bằng khoá #0)
  Chip A không còn khoá dự phòng: không thu hồi được mà vẫn dùng được =&gt; cả đội thiết bị phơi ra.

[2] Cấu hình xuất xưởng B: đốt sẵn 2 mã băm (khoá #0 đang dùng, khoá #1 dự phòng cất kỹ)
  firmware ký khoá #0 : CHO CHẠY (ký bằng khoá #0)
  Khoá #0 bị lộ. Hãng phát bản OTA ký bằng khoá #1: CHO CHẠY (ký bằng khoá #1)
  Bản v2 chạy ổn rồi, chạy lệnh thu hồi khoá #0 (đốt bit revoke #0)
  Kẻ xấu cầm khoá riêng #0 ký bản độc: TỪ CHỐI (khoá #0 đã bị thu hồi)
  Bản v2 (khoá #1) vẫn chạy: CHO CHẠY (ký bằng khoá #1)
  Ô #2 chưa dùng: nên đốt bit revoke cho nó trước khi xuất xưởng, kẻo kẻ xấu ghi khoá của hắn vào.

[3] Nếu ô #2 để trống và chưa khoá ghi, kẻ có truy cập vật lý có thể làm gì?
  Sau khi kẻ xấu đốt mã băm khoá của hắn vào ô #2: CHO CHẠY (ký bằng khoá #2)
  Bài học: ô không dùng phải bị vô hiệu (revoke) hoặc khoá ghi trước khi giao máy.</div>
<p><strong>Reading the result.</strong> A device with only <em>one</em> key has no way out when that key leaks: everything the attacker signs will run. A device with a spare key lets the vendor sign the new version with key #1, wait until devices run it fine, then revoke key #0. Part [3] is the warning: if an empty slot is still writable, the attacker burns his own key into it. The ESP-IDF documentation requires unused slots to be revoked before the device leaves the factory, and the slots must be used in order starting from #0.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Burn exactly one key and "decide later".</strong> Later means the day the key has leaked: devices in the field cannot gain a spare key, and you are left with two bad choices (leave the hole open, or lose the whole fleet). The number of keys must be decided when the product is designed.</p></div>

<h3>4. Flash encryption: anyone who reads the flash sees only noise</h3>
<p>Secure boot answers "is this really our code?". It does <em>not</em> hide the code. Anyone who desolders the flash chip or reads it over UART can still copy the whole firmware, including the Wi-Fi password or API key inside it (shown in 14.1). <strong>Flash encryption</strong> answers the other question. On the ESP32 the documentation says flash is encrypted with <strong>AES-256</strong>, the key lives in eFuse and is <em>by default not accessible to software</em>. When the CPU reads flash through the chip's cache, the hardware decrypts "transparently" on the read path; your application does nothing special. The ESP32-S3 uses XTS-AES with a 128-bit or 256-bit key.</p>
<p>The important word is <strong>XTS</strong> (the name of an AES mode designed for storage). Its key idea: every 16-byte block is encrypted with an adjustment value (the "<strong>tweak</strong>") derived from the block's <em>address</em>. The same content at two places gives two different ciphertexts, so the attacker cannot see which parts repeat, and moving a block from one place to another does not decrypt to anything meaningful. The demo below uses Node's <code>aes-256-xts</code> as a conceptual model (not every detail of the ESP32 hardware):</p>
<pre><code class="language-javascript">// 04 — Mã hoá flash kiểu XTS-AES: mỗi khối 16 byte được mã hoá với "tweak" = địa chỉ của khối.
// Mô hình khái niệm bằng aes-256-xts của Node (OpenSSL). Không phải đúng từng chi tiết phần cứng ESP32.
import crypto from 'node:crypto';
const KHOA = Buffer.alloc(64); for (let i = 0; i &lt; 64; i++) KHOA[i] = (i * 37 + 11) &amp; 255;   // ví dụ: khoá cố định cho demo
const tweak = (diaChi) =&gt; { const iv = Buffer.alloc(16); iv.writeUInt32LE(diaChi, 0); return iv; };
function maHoaKhoi(khoi, diaChi) { const c = crypto.createCipheriv('aes-256-xts', KHOA, tweak(diaChi)); return Buffer.concat([c.update(khoi), c.final()]); }
function giaiMaKhoi(khoi, diaChi) { const d = crypto.createDecipheriv('aes-256-xts', KHOA, tweak(diaChi)); return Buffer.concat([d.update(khoi), d.final()]); }
function maHoaFlash(plain, goc) { const out = Buffer.alloc(plain.length); for (let o = 0; o &lt; plain.length; o += 16) maHoaKhoi(plain.subarray(o, o + 16), goc + o).copy(out, o); return out; }
function giaiMaFlash(ct, goc) { const out = Buffer.alloc(ct.length); for (let o = 0; o &lt; ct.length; o += 16) giaiMaKhoi(ct.subarray(o, o + 16), goc + o).copy(out, o); return out; }
const hex = (b) =&gt; b.toString('hex').match(/.{1,8}/g).join(' ');

const GOC = 0x10000;   // địa chỉ flash ví dụ của phân vùng
const cauHinh = 'wifi_ssid=NhaCuong;wifi_pass=Mat-Khau-Wifi-42;api_key=KEY123456789ABC;'.padEnd(80, ' ');
const flash = Buffer.from(cauHinh, 'utf8');

console.log('=== 04. MÃ HOÁ FLASH (XTS-AES-256, tweak = địa chỉ) ===&#92;n');
console.log('[1] Kẻ đọc trộm dùng esptool đọc nguyên flash. Có gì trong đó?');
const ct = maHoaFlash(flash, GOC);
console.log(&#96;  Bản chưa mã hoá  chứa "wifi_pass": &#36;{flash.includes('wifi_pass')}   chứa "api_key": &#36;{flash.includes('api_key')}&#96;);
console.log(&#96;  Bản đã mã hoá    chứa "wifi_pass": &#36;{ct.includes('wifi_pass')}  chứa "api_key": &#36;{ct.includes('api_key')}&#96;);
console.log('  16 byte đầu, bản gốc : ' + hex(flash.subarray(0, 16)));
console.log('  16 byte đầu, đã mã hoá: ' + hex(ct.subarray(0, 16)) + '&#92;n');

console.log('[2] Vì sao cần tweak (địa chỉ)? Cùng nội dung ở hai địa chỉ khác nhau');
const khoi = Buffer.from('LAP LAI LAP LAI!', 'utf8');
const x = maHoaKhoi(khoi, 0x1000), y = maHoaKhoi(khoi, 0x2000);
// ECB không có tham số địa chỉ: hàm nhận &#96;diaChi&#96; chỉ để so sánh công bằng, nhưng KHÔNG dùng nó.
const maHoaEcb = (khoi, diaChi) =&gt; { const c = crypto.createCipheriv('aes-256-ecb', KHOA.subarray(0, 32), null); c.setAutoPadding(false); return Buffer.concat([c.update(khoi), c.final()]); };
const ecb1 = maHoaEcb(khoi, 0x1000), ecb2 = maHoaEcb(khoi, 0x2000);
console.log(&#96;  Cùng khối '&#36;{khoi.toString()}' đặt ở 0x1000 và 0x2000:&#96;);
console.log(&#96;  Mã hoá KHÔNG tweak (kiểu ECB): bản mã ở hai địa chỉ giống nhau? &#36;{ecb1.equals(ecb2)}  (ECB không có tham số địa chỉ ⇒ kẻ xấu thấy chỗ nào lặp lại)&#96;);
console.log(&#96;  Mã hoá CÓ tweak địa chỉ      : bản mã ở hai địa chỉ giống nhau? &#36;{x.equals(y)}&#92;n&#96;);

console.log('[3] Mã hoá KHÔNG phải là chữ ký: kẻ xấu lật 1 byte của bản mã (không cần khoá)');
const ct2 = Buffer.from(ct); ct2[20] ^= 0xff;
const sau = giaiMaFlash(ct2, GOC);
console.log('  Khối 0 (byte 0–15)  : ' + JSON.stringify(sau.subarray(0, 16).toString('latin1')));
console.log('  Khối 1 (byte 16–31) : ' + JSON.stringify(sau.subarray(16, 32).toString('latin1').replace(/[^&#92;x20-&#92;x7e]/g, '?')) + '   &lt;- bị hỏng thành rác');
console.log('  Khối 2 (byte 32–47) : ' + JSON.stringify(sau.subarray(32, 48).toString('latin1')));
const hong = []; for (let o = 0; o &lt; 80; o += 16) if (!sau.subarray(o, o + 16).equals(flash.subarray(o, o + 16))) hong.push(o / 16);
console.log(&#96;  Số khối bị hỏng: &#36;{hong.length} (khối số &#36;{hong.join(', ')}), còn lại nguyên vẹn.&#96;);
console.log('  Không có thông báo lỗi nào: CPU cứ nhận rác. Muốn phát hiện thì phải có chữ ký (secure boot).&#92;n');

console.log('[4] Chép bản mã sang địa chỉ khác (tráo khối) không giải mã ra gì có nghĩa');
const khoiA = maHoaKhoi(Buffer.from('lenh=mo-khoa-cua;', 'utf8').subarray(0, 16), 0x3000);
const saiDiaChi = giaiMaKhoi(khoiA, 0x4000);
console.log('  Giải mã đúng địa chỉ : ' + JSON.stringify(giaiMaKhoi(khoiA, 0x3000).toString('utf8')));
console.log('  Giải mã sai địa chỉ  : ' + JSON.stringify(saiDiaChi.toString('latin1').replace(/[^&#92;x20-&#92;x7e]/g, '?')));</code></pre>
<pre><code class="language-bash">node 04-ma-hoa-flash.mjs</code></pre>
<div class="out">=== 04. MÃ HOÁ FLASH (XTS-AES-256, tweak = địa chỉ) ===

[1] Kẻ đọc trộm dùng esptool đọc nguyên flash. Có gì trong đó?
  Bản chưa mã hoá  chứa "wifi_pass": true   chứa "api_key": true
  Bản đã mã hoá    chứa "wifi_pass": false  chứa "api_key": false
  16 byte đầu, bản gốc : 77696669 5f737369 643d4e68 6143756f
  16 byte đầu, đã mã hoá: 83056875 4a417c55 dffda66c dc0e99ac

[2] Vì sao cần tweak (địa chỉ)? Cùng nội dung ở hai địa chỉ khác nhau
  Cùng khối 'LAP LAI LAP LAI!' đặt ở 0x1000 và 0x2000:
  Mã hoá KHÔNG tweak (kiểu ECB): bản mã ở hai địa chỉ giống nhau? true  (ECB không có tham số địa chỉ ⇒ kẻ xấu thấy chỗ nào lặp lại)
  Mã hoá CÓ tweak địa chỉ      : bản mã ở hai địa chỉ giống nhau? false

[3] Mã hoá KHÔNG phải là chữ ký: kẻ xấu lật 1 byte của bản mã (không cần khoá)
  Khối 0 (byte 0–15)  : "wifi_ssid=NhaCuo"
  Khối 1 (byte 16–31) : "??I?D???8?!}WZ8N"   &lt;- bị hỏng thành rác
  Khối 2 (byte 32–47) : "-Khau-Wifi-42;ap"
  Số khối bị hỏng: 1 (khối số 1), còn lại nguyên vẹn.
  Không có thông báo lỗi nào: CPU cứ nhận rác. Muốn phát hiện thì phải có chữ ký (secure boot).

[4] Chép bản mã sang địa chỉ khác (tráo khối) không giải mã ra gì có nghĩa
  Giải mã đúng địa chỉ : "lenh=mo-khoa-cua"
  Giải mã sai địa chỉ  : "|d|??O????3r!??k"</div>
<p><strong>Reading the result.</strong> [1] Searching the ciphertext for the string <code>wifi_pass</code>: not found. [2] ECB has no address parameter, so the same content always gives the same ciphertext wherever it sits: we encrypt the same block twice (once "at 0x1000", once "at 0x2000", the address is simply ignored) and get identical output, exposing repetition. With the address tweak the same block at two addresses gives different ciphertext. [3] The most important one: the attacker <strong>does not need the key</strong> to flip a byte in the ciphertext, and exactly one 16-byte block turns into garbage while the others stay intact. No error is reported; the CPU takes the garbage as real data. So encryption <em>cannot replace</em> a signature; the two go together, and ESP-IDF also advises using secure boot together with flash encryption.</p>
<table>
<thead><tr><th></th><th>Development mode</th><th>Release mode</th></tr></thead>
<tbody>
<tr><td>Purpose</td><td>While programming: you can still flash unencrypted images</td><td>Production units</td></tr>
<tr><td>Flash an unencrypted image over UART</td><td>Allowed: the bootloader encrypts it for you (which indirectly exposes the content)</td><td>No. New images arrive only through OTA (the device encrypts them before writing flash), or as pre-encrypted images if you keep the key</td></tr>
<tr><td>Lock the <code>FLASH_CRYPT_CNT</code> counter</td><td>Not locked. Per the documentation, turning encryption off by burning <code>FLASH_CRYPT_CNT</code> can only be done three times per chip</td><td>Locked (write-protected): cannot be turned off</td></tr>
</tbody>
</table>
<p>If you <strong>enable flash encryption and then flash an unencrypted image</strong>, the documentation warns that the device will reboot in a loop with errors like <code>flash read err, 1000</code> or <code>invalid header</code> (called a "soft brick"). In development mode it can be recovered by burning <code>FLASH_CRYPT_CNT</code>, but only a few times. Another reason not to experiment on your only board.</p>
<div class="callout ok"><p><strong>A design tip.</strong> The key sits in eFuse, so flash encryption protects even a Wi-Fi password or API key stored in flash, but whoever holds the <em>running device itself</em> gets it decrypted by the device. So a secret shared across a whole fleet (one key for all) remains a bad design, as lesson 14.1 warned.</p></div>

<h3>5. Signed OTA and anti-rollback</h3>
<p>A real situation: you release firmware 1.2 with a vulnerability. You fix it in 1.3. An attacker makes the device download <strong>1.2</strong> again: the genuine release, a <em>real</em> signature, the same bug. A signature cannot save you, because it only says "the vendor signed this", not "this is still current". This is a <strong>rollback (downgrade) attack</strong>. The ESP32 defence is <strong>anti-rollback</strong>: each app carries a "<code>secure_version</code>" (security version number); the chip remembers the highest number it has run in eFuse (as a count of 1 bits, like section 2); the bootloader selects only an app whose number is greater than or equal to it. Per ESP-IDF it is enabled with the option <code>CONFIG_BOOTLOADER_APP_ANTI_ROLLBACK</code>; the number is set in <code>CONFIG_BOOTLOADER_APP_SECURE_VERSION</code>; the new app must "confirm" itself (<code>esp_ota_mark_app_valid_cancel_rollback()</code>) after its own self-test before the chip raises the number in eFuse; and there are at most 32 upgrades. You must also enable <code>CONFIG_BOOTLOADER_APP_ROLLBACK_ENABLE</code> (see lesson 11.5): without it the app never enters the "pending verification" state, so the "confirm" call has no effect and the step is meaningless.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Download to the spare slot</span><span class="lz-d">Write only to the OTA slot that is not running (lesson 11.5). The device running the old version survives a network drop.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Cheap checks first</span><span class="lz-d">The identifying marker (magic), size, secure_version versus eFuse. If wrong, drop it immediately and save the rest of the download.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Hash, then signature</span><span class="lz-d">Does the SHA-256 of the image match the header; is the signature valid for the key anchored in eFuse.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Switch slot, run, self-test, confirm</span><span class="lz-d">If it passes, mark valid and raise the number in eFuse. If not, go back to the old slot.</span></div>
</div>
<p>Where does the signature check happen? Per the flow above, step 1 writes the whole image into the spare slot; step 3 checks the signature on that finished image. While it sits in the spare slot the image is <strong>not allowed to run</strong>: the device keeps booting the old slot until the image passes the gate. The caller (your OTA code) checks the RSA-PSS signature (mbedTLS or hardware) on the downloaded image and passes the result in as <code>chu_ky_dung</code>; the bootloader checks again at every boot.</p>
<p>This is the gate in plain C. It lives in <code>ota_gate.h</code>: a hand-written SHA-256 (checked against a standard vector) and the function <code>ota_cong_kiem</code>, which returns the reason for a refusal. <strong>This very file is pasted unchanged into the ESP32 sketch in the 🔌 section</strong>: the same code runs in two places, which is how professional firmware people test logic on a computer before putting it into a chip. What you need to know: <code>static</code> means the function is used only in this file; <code>uint32_t</code> is a 32-bit unsigned integer; <code>memcmp</code> compares two memory regions byte by byte; <code>enum</code> is a set of names with numeric values.</p>
<pre><code class="language-c">// ota_gate.h — "cổng kiểm" trước khi chấp nhận một bản OTA. C thuần, chạy được trên máy tính VÀ trong sketch ESP32.
#ifndef OTA_GATE_H
#define OTA_GATE_H
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct { uint32_t tong[8]; uint8_t khoi[64]; uint32_t n_khoi; uint64_t tong_byte; } sha256_t;

static const uint32_t SHA_K[64] = {
 0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
 0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
 0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
 0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2 };
#define ROR(x, n) (((x) &gt;&gt; (n)) | ((x) &lt;&lt; (32 - (n))))

static void sha256_khoi(sha256_t *s) {
    uint32_t w[64], a, b, c, d, e, f, g, h;
    for (int i = 0; i &lt; 16; i++)
        w[i] = ((uint32_t)s-&gt;khoi[4*i] &lt;&lt; 24) | ((uint32_t)s-&gt;khoi[4*i+1] &lt;&lt; 16) | ((uint32_t)s-&gt;khoi[4*i+2] &lt;&lt; 8) | s-&gt;khoi[4*i+3];
    for (int i = 16; i &lt; 64; i++) {
        uint32_t s0 = ROR(w[i-15], 7) ^ ROR(w[i-15], 18) ^ (w[i-15] &gt;&gt; 3);
        uint32_t s1 = ROR(w[i-2], 17) ^ ROR(w[i-2], 19) ^ (w[i-2] &gt;&gt; 10);
        w[i] = w[i-16] + s0 + w[i-7] + s1;
    }
    a = s-&gt;tong[0]; b = s-&gt;tong[1]; c = s-&gt;tong[2]; d = s-&gt;tong[3]; e = s-&gt;tong[4]; f = s-&gt;tong[5]; g = s-&gt;tong[6]; h = s-&gt;tong[7];
    for (int i = 0; i &lt; 64; i++) {
        uint32_t t1 = h + (ROR(e, 6) ^ ROR(e, 11) ^ ROR(e, 25)) + ((e &amp; f) ^ (~e &amp; g)) + SHA_K[i] + w[i];
        uint32_t t2 = (ROR(a, 2) ^ ROR(a, 13) ^ ROR(a, 22)) + ((a &amp; b) ^ (a &amp; c) ^ (b &amp; c));
        h = g; g = f; f = e; e = d + t1; d = c; c = b; b = a; a = t1 + t2;
    }
    s-&gt;tong[0] += a; s-&gt;tong[1] += b; s-&gt;tong[2] += c; s-&gt;tong[3] += d; s-&gt;tong[4] += e; s-&gt;tong[5] += f; s-&gt;tong[6] += g; s-&gt;tong[7] += h;
}
static void sha256_bat_dau(sha256_t *s) {
    static const uint32_t H0[8] = {0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19};
    memcpy(s-&gt;tong, H0, sizeof H0); s-&gt;n_khoi = 0; s-&gt;tong_byte = 0;
}
static void sha256_them(sha256_t *s, const uint8_t *p, uint32_t n) {
    for (uint32_t i = 0; i &lt; n; i++) {
        s-&gt;khoi[s-&gt;n_khoi++] = p[i]; s-&gt;tong_byte++;
        if (s-&gt;n_khoi == 64) { sha256_khoi(s); s-&gt;n_khoi = 0; }
    }
}
static void sha256_xong(sha256_t *s, uint8_t out[32]) {
    uint64_t bit = s-&gt;tong_byte * 8;
    uint8_t d = 0x80; sha256_them(s, &amp;d, 1);
    d = 0; while (s-&gt;n_khoi != 56) sha256_them(s, &amp;d, 1);
    for (int i = 7; i &gt;= 0; i--) { uint8_t b = (uint8_t)(bit &gt;&gt; (8 * i)); sha256_them(s, &amp;b, 1); }
    for (int i = 0; i &lt; 8; i++) { out[4*i] = (uint8_t)(s-&gt;tong[i] &gt;&gt; 24); out[4*i+1] = (uint8_t)(s-&gt;tong[i] &gt;&gt; 16); out[4*i+2] = (uint8_t)(s-&gt;tong[i] &gt;&gt; 8); out[4*i+3] = (uint8_t)s-&gt;tong[i]; }
}

// ---- Tiêu đề bản OTA (mô hình) ----
typedef struct { uint32_t magic; uint32_t secure_version; uint32_t size; uint8_t sha256[32]; } ota_hdr_t;
#define OTA_MAGIC 0x4F544131u   /* "OTA1" */

typedef enum { OTA_OK = 0, OTA_SAI_MAGIC, OTA_SAI_KICH_THUOC, OTA_SAI_MA_BAM, OTA_SAI_CHU_KY, OTA_HA_CAP } ota_kq_t;

// anh = ảnh ĐÃ TẢI XONG vào khe OTA phụ (chưa được chạy; chỉ chạy sau khi qua cổng này).
// chu_ky_dung: bên gọi kiểm chữ ký RSA-PSS (mbedtls/phần cứng) trên ảnh đã tải xong ở khe OTA rồi truyền kết quả vào đây;
//   bootloader còn kiểm lại chữ ký mỗi lần khởi động.
// secure_version_chip: số bit 1 đã đốt trong eFuse. Thứ tự kiểm: rẻ trước (magic, kích thước, phiên bản), đắt sau (mã băm, chữ ký).
static ota_kq_t ota_cong_kiem(const ota_hdr_t *h, const uint8_t *anh, uint32_t anh_len, int chu_ky_dung, uint32_t secure_version_chip, uint32_t kich_thuoc_khe_toi_da) {
    if (h-&gt;magic != OTA_MAGIC) return OTA_SAI_MAGIC;
    if (h-&gt;size != anh_len || h-&gt;size &gt; kich_thuoc_khe_toi_da) return OTA_SAI_KICH_THUOC;
    if (h-&gt;secure_version &lt; secure_version_chip) return OTA_HA_CAP;
    sha256_t s; uint8_t dg[32]; sha256_bat_dau(&amp;s); sha256_them(&amp;s, anh, anh_len); sha256_xong(&amp;s, dg);
    if (memcmp(dg, h-&gt;sha256, 32) != 0) return OTA_SAI_MA_BAM;
    if (!chu_ky_dung) return OTA_SAI_CHU_KY;
    return OTA_OK;
}
static const char *ota_ten(ota_kq_t k) {
    switch (k) { case OTA_OK: return "CHAP NHAN"; case OTA_SAI_MAGIC: return "TU CHOI: sai magic"; case OTA_SAI_KICH_THUOC: return "TU CHOI: sai kich thuoc";
                 case OTA_SAI_MA_BAM: return "TU CHOI: ma bam khong khop"; case OTA_SAI_CHU_KY: return "TU CHOI: chu ky sai"; default: return "TU CHOI: ha cap (secure_version thap hon chip)"; }
}
#endif</code></pre>
<p>The main function prints the scenarios. Note <code>chu_ky_dung</code> ("signature is valid"): the RSA-PSS check is heavy, so in the chip it is done by the mbedTLS library or hardware; here we take its result as given to focus on the decision <em>policy</em>:</p>
<pre><code class="language-c">// 03 — Cổng kiểm OTA: chạy ĐÚNG hàm ota_cong_kiem() trong ota_gate.h (cùng mã sẽ dán vào sketch ESP32).
#include &lt;stdio.h&gt;
#include "ota_gate.h"

static void in_hex(const uint8_t *p, int n) { for (int i = 0; i &lt; n; i++) printf("%02x", p[i]); }
static ota_hdr_t lam_hdr(uint32_t sv, const uint8_t *anh, uint32_t n) {
    ota_hdr_t h; h.magic = OTA_MAGIC; h.secure_version = sv; h.size = n;
    sha256_t s; sha256_bat_dau(&amp;s); sha256_them(&amp;s, anh, n); sha256_xong(&amp;s, h.sha256); return h;
}

int main(void) {
    printf("=== 03. CỔNG KIỂM OTA ===&#92;n&#92;n");
    printf("[0] Tự kiểm SHA-256 với vector chuẩn (so với: printf abc | shasum -a 256)&#92;n");
    { sha256_t s; uint8_t d[32]; sha256_bat_dau(&amp;s); sha256_them(&amp;s, (const uint8_t *)"abc", 3); sha256_xong(&amp;s, d); printf("  sha256(&#92;"abc&#92;") = "); in_hex(d, 32); printf("&#92;n&#92;n"); }

    const uint32_t KHE = 1310720;          // ví dụ: khe OTA 1,25 MB
    uint8_t anh[200]; for (int i = 0; i &lt; 200; i++) anh[i] = (uint8_t)(i * 7 + 3);
    uint32_t chip = 3;                      // chip đã đốt 3 bit: secure_version = 3
    printf("Chip đang nhớ secure_version = %u&#92;n&#92;n", chip);

    printf("[1] Các tình huống (chữ ký coi như đã kiểm xong ở bước khác, cờ chu_ky_dung)&#92;n");
    ota_hdr_t ok = lam_hdr(4, anh, 200);
    printf("  a) bản hợp lệ, secure_version=4, chữ ký đúng     : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 200, 1, chip, KHE)));

    uint8_t hong[200]; memcpy(hong, anh, 200); hong[100] ^= 0x01;
    printf("  b) tải lỗi: đổi 1 bit ở byte 100                 : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, hong, 200, 1, chip, KHE)));

    printf("  c) tải thiếu (chỉ nhận 150 trên 200 byte)         : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 150, 1, chip, KHE)));

    printf("  d) chữ ký sai (kẻ xấu ký bằng khoá lạ)           : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 200, 0, chip, KHE)));

    ota_hdr_t cu = lam_hdr(2, anh, 200);
    printf("  e) bản CŨ có chữ ký THẬT, secure_version=2        : %s&#92;n", ota_ten(ota_cong_kiem(&amp;cu, anh, 200, 1, chip, KHE)));

    printf("  f) cùng bản cũ, nhưng chip chưa bật anti-rollback (chip=0): %s&#92;n", ota_ten(ota_cong_kiem(&amp;cu, anh, 200, 1, 0, KHE)));

    ota_hdr_t lon = lam_hdr(4, anh, 200); lon.size = KHE + 1;
    printf("  g) tiêu đề khai kích thước vượt khe OTA            : %s&#92;n", ota_ten(ota_cong_kiem(&amp;lon, anh, 200, 1, chip, KHE)));

    ota_hdr_t lam = ok; lam.magic = 0x12345678u;
    printf("  h) sai magic (không phải gói OTA)                  : %s&#92;n", ota_ten(ota_cong_kiem(&amp;lam, anh, 200, 1, chip, KHE)));
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o 03-cong-ota 03-cong-ota.c
./03-cong-ota</code></pre>
<div class="out">=== 03. CỔNG KIỂM OTA ===

[0] Tự kiểm SHA-256 với vector chuẩn (so với: printf abc | shasum -a 256)
  sha256("abc") = ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad

Chip đang nhớ secure_version = 3

[1] Các tình huống (chữ ký coi như đã kiểm xong ở bước khác, cờ chu_ky_dung)
  a) bản hợp lệ, secure_version=4, chữ ký đúng     : CHAP NHAN
  b) tải lỗi: đổi 1 bit ở byte 100                 : TU CHOI: ma bam khong khop
  c) tải thiếu (chỉ nhận 150 trên 200 byte)         : TU CHOI: sai kich thuoc
  d) chữ ký sai (kẻ xấu ký bằng khoá lạ)           : TU CHOI: chu ky sai
  e) bản CŨ có chữ ký THẬT, secure_version=2        : TU CHOI: ha cap (secure_version thap hon chip)
  f) cùng bản cũ, nhưng chip chưa bật anti-rollback (chip=0): CHAP NHAN
  g) tiêu đề khai kích thước vượt khe OTA            : TU CHOI: sai kich thuoc
  h) sai magic (không phải gói OTA)                  : TU CHOI: sai magic</div>
<p><strong>Reading the result.</strong> Part [0] gives the hash of the string "abc", matching the standard value (compare with <code>printf abc | shasum -a 256</code>). a: a valid image runs. b, c: a corrupted or truncated download is caught by the hash/size. d: bad signature. <strong>e: an old version with a real signature is blocked by comparing with the number in the chip. f: the same image on a chip without anti-rollback is accepted</strong>: a valid signature alone is not enough. g, h: dirty headers.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Writing the new image over the running slot to save space.</strong> A power cut halfway leaves the device with neither the old nor the new version. Always write to the other slot (lesson 11.5) and switch the boot slot only after verification. And remember that raising <code>secure_version</code> is irreversible, so raise it only after the new version has been confirmed healthy.</p></div>
<div class="callout warn"><p><strong>Related, and one real case.</strong> For the practice of managing updates (staged rollout, canary), revisit <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">lesson 11.5</a>. For a backend that serves signed images, see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">lesson 13.2</a>. The Jeep Cherokee case (2015) shows why: the researchers Charlie Miller and Chris Valasek controlled a car remotely through its Uconnect infotainment system, and Fiat Chrysler recalled about 1.4 million vehicles; according to their presentation they were also able to load modified firmware into a secondary chip in the head unit. Lesson: a firmware update path that does not check origin is also a way in.</p></div>

<h3>6. No way back: how to pass through one-way decisions</h3>
<p>Putting it all together: most of the security switches are eFuse burns. This table is the lesson's "minefield map":</p>
<table>
<thead><tr><th>Decision</th><th>Reversible?</th><th>Cost of getting it wrong</th></tr></thead>
<tbody>
<tr><td>Enable secure boot v2 (burn the key hash)</td><td>No</td><td>Lose the private key (or sign with the wrong one) and the device can no longer accept any update</td></tr>
<tr><td>Revoke a key</td><td>No</td><td>Revoke before the new version runs reliably ⇒ the device cannot boot</td></tr>
<tr><td>Flash encryption in release mode</td><td>No</td><td>Flash an unencrypted image by mistake ⇒ the device boot-loops</td></tr>
<tr><td>Disable UART download mode</td><td>No</td><td>No rescue port over UART any more</td></tr>
<tr><td>Raise <code>secure_version</code></td><td>No (you can only raise it further, at most 32 times)</td><td>A buggy version that was already confirmed cannot be rolled back to the old one</td></tr>
<tr><td>Top-level debug lock (like STM32 RDP level 2, mentioned in 14.1)</td><td>No</td><td>You cannot debug the device yourself any more</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sacrificial boards + development mode</div><div class="lz-nsub">Try the full signing, flashing and OTA workflow on 2–3 boards you can afford to lose. Burn nothing on a product unit yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Keys: generate, back up, test the restore</div><div class="lz-nsub">Two offline copies in two places. Actually test that the backup can sign a new version.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Burn on one product unit first</div><div class="lz-nsub">Run it all: signing, OTA to the next version, a trial revoke (if used). Only then go to volume.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mass burn at the factory with one script</div><div class="lz-nsub">A single script that logs each serial number's eFuse state. Never typed by hand.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Final check + ship</div><div class="lz-nsub">Read eFuse back, confirm the intended bits are burned and unused slots are revoked/locked, then box the units.</div></div></div>
</div>
<div class="note-ct"><p><strong>From your own project.</strong> Your cuongthai.com site runs on a VPS: if it breaks you restore a backup and redeploy, a few hours' work. A device that has been sold has no "restore". That is why, in a hardware company, the decisions in this table are written down and a second person reviews them before anyone runs a burn command.</p></div>

<h3>🔌 Try it in a simulator</h3>
<p>Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi, a new ESP32 project</a> (it runs without signing in). <strong>Note:</strong> you cannot turn on real secure boot here (that belongs to a physical chip with eFuse). What can be simulated is the <strong>decision logic for accepting an OTA image</strong>: exactly the function <code>ota_cong_kiem</code> you ran in section 5.</p>
<table>
<thead><tr><th>Component</th><th>Pin ⇒ pin</th></tr></thead>
<tbody>
<tr><td>ESP32 DevKit (already in a new project)</td><td>No external wiring needed. Only the Serial Monitor (virtual serial port) is used.</td></tr>
</tbody>
</table>
<p>Add one more file named <code>ota_gate.h</code> in Wokwi (the plus button next to the <code>sketch.ino</code> tab) and paste the <code>ota_gate.h</code> from section 5 into it. Then paste this code into <code>sketch.ino</code> and press ▶:</p>
<pre><code class="language-cpp">// sketch.ino (ESP32, Wokwi): runs the lesson's OTA gate on the (simulated) chip.
// Create one more file named ota_gate.h in the Wokwi project and paste the contents of ota_gate.h into it.
#include &lt;Arduino.h&gt;
#include "esp_ota_ops.h"
#include "ota_gate.h"

static ota_hdr_t lamHdr(uint32_t sv, const uint8_t *anh, uint32_t n) {
  ota_hdr_t h;
  h.magic = OTA_MAGIC; h.secure_version = sv; h.size = n;
  sha256_t s; sha256_bat_dau(&amp;s); sha256_them(&amp;s, anh, n); sha256_xong(&amp;s, h.sha256);
  return h;
}

void setup() {
  Serial.begin(115200);
  delay(500);
  const esp_partition_t *p = esp_ota_get_running_partition();   // the partition currently running (see 11.5)
  Serial.printf("Chip: %s, phan vung dang chay: %s @ 0x%x&#92;n", ESP.getChipModel(), p-&gt;label, (unsigned)p-&gt;address);

  uint8_t anh[200];
  for (int i = 0; i &lt; 200; i++) anh[i] = (uint8_t)(i * 7 + 3);
  const uint32_t chip = 3, KHE = 1310720;

  ota_hdr_t ok = lamHdr(4, anh, 200);
  ota_hdr_t cu = lamHdr(2, anh, 200);
  uint8_t hong[200]; memcpy(hong, anh, 200); hong[100] ^= 1;

  Serial.printf("a) hop le        : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 200, 1, chip, KHE)));
  Serial.printf("b) tai loi 1 bit : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, hong, 200, 1, chip, KHE)));
  Serial.printf("e) ban cu co ky  : %s&#92;n", ota_ten(ota_cong_kiem(&amp;cu, anh, 200, 1, chip, KHE)));
}
void loop() {}</code></pre>
<p><strong>You will see</strong> (a description of what to expect, not output that was run here): the first line prints the chip name and the running partition name (usually <code>app0</code>, depending on the partition table); the next three lines are <code>CHAP NHAN</code>, <code>TU CHOI: ma bam khong khop</code> and <code>TU CHOI: ha cap (secure_version thap hon chip)</code>, the same as lines a, b, e of demo 03.</p>
<p>(This snippet runs on Wokwi/a real board — see 🔌; the logic is the same as demo 03 above.) If you own a real ESP32 board: <strong>do not</strong> burn eFuse on your only board. Read the Security part of the ESP-IDF documentation first (links at the end), and if you do experiment, follow the order in section 6.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>The signing key is not on anyone's laptop.</strong> It sits in an HSM or a key-management service; the build machine sends the image to be signed and receives the signature. Signing a release usually needs two approvers.</li>
<li><strong>Two kinds of units:</strong> development units (development mode, still re-flashable) and production units (burned and locked). Never mix them.</li>
<li><strong>The factory has an "eFuse burning station"</strong>: one script that burns, reads back, and logs by serial number (which lot, which key, what time). When an incident happens you know exactly which units are affected.</li>
<li><strong>Staged releases:</strong> a security patch goes to a small group first (canary, lesson 11.5), then to the fleet; raise <code>secure_version</code> only when the version is confirmed healthy.</li>
<li><strong>Documents and standards:</strong> consumer IoT devices are often assessed against security baselines (for example ETSI EN 303 645, which includes a requirement to keep software securely updated). "A signed update mechanism" is an item that gets asked about.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"How is secure boot different from flash encryption?"</strong> Secure boot answers "is this really the vendor's code?" (authenticity and integrity, with a signature); flash encryption answers "can someone who reads the flash understand it?" (confidentiality). Encryption does not tell you whether it was altered (demo 04: flip one byte and you get garbage with no error); a signature does not hide content. You need both.</li>
<li><strong>"An old version has a valid signature but a vulnerability. How do you stop an attacker reinstalling it?"</strong> Anti-rollback: each app carries a security version number, the chip remembers the highest confirmed number in eFuse (as a count of 1 bits, because eFuse is one-way), and the bootloader refuses a lower app. A signature proves origin, not freshness.</li>
<li><strong>"What if the signing key leaks?"</strong> If the chip supports several keys (for example the ESP32-S3 with up to three) and a spare key was burned in advance, sign an OTA with the new key and then revoke the old one. If there is only one key there is no way to revoke: this is the case for the classic ESP32 (revision v3.0 has a single key hash and no revoke), where a leaked key means losing the whole fleet. So decide the number of keys at design time, keep the private key in an HSM, and revoke unused slots before shipping.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-chuoi-tin-cay.mjs</code>. Add <strong>Case 6</strong> at the end of the file: a genuine app with its last 10 bytes cut off (<code>const appCat = kyAnh(app, hang); appCat.noiDung = app.subarray(0, app.length - 10); khoiDong('ca 6', kyAnh(boot, hang), appCat, efuse);</code>). Predict, then run.</li>
<li>Open <code>02-efuse.c</code>, change the array to <code>ung_vien[] = {1, 2, 3, 4, 5}</code> and the loop condition <code>i &lt; 3</code> to <code>i &lt; 5</code>. Compile and run.</li>
<li>Open <code>03-cong-ota.c</code>, change <code>uint32_t chip = 3;</code> to <code>chip = 5;</code>, run again, then explain why line a) changes.</li>
<li>In <code>05-thu-hoi-khoa.mjs</code>, in configuration B remove the line <code>chipB.revoke[0] = 1;</code> and run again. What happens to an image signed with the leaked key #0?</li>
</ol><p><strong>Done when:</strong> (1) Case 6 prints a rejection saying the signature does not match the content; (2) the <code>secure_version=2</code> line is rejected and the line for 5 is accepted; (3) with <code>chip = 5</code> line a) prints <code>TU CHOI: ha cap</code>; (4) the attacker holding key #0 is allowed to run again, which proves that the revoke bit is what blocked him.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Chain of trust</span><span class="v">Each boot stage runs the next stage only after checking it.</span></div>
<div class="kv"><span class="k">Root of trust</span><span class="v">The part that cannot be changed (ROM + eFuse) and starts the chain.</span></div>
<div class="kv"><span class="k">eFuse</span><span class="v">Write-once memory: bits go only from 0 to 1 and are never erased.</span></div>
<div class="kv"><span class="k">Digital signature</span><span class="v">Created with a private key, checked with a public key; proves origin and intact content.</span></div>
<div class="kv"><span class="k">Hash / digest</span><span class="v">A fixed-length "fingerprint" of a byte sequence; change one bit and it changes entirely.</span></div>
<div class="kv"><span class="k">Flash encryption</span><span class="v">Encrypts the flash contents with a key in eFuse, decrypted transparently while running.</span></div>
<div class="kv"><span class="k">Anti-rollback</span><span class="v">The chip remembers the highest security version and refuses lower ones even with a valid signature.</span></div>
<div class="kv"><span class="k">Revoke</span><span class="v">Burn a bit that permanently disables a leaked or retired signing key.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The chain of trust starts at what cannot be changed (ROM + eFuse); every stage checks the next before running it.</li>
<li>eFuse is one-way (0 to 1): that is both its strength (an attacker cannot change the trust anchor) and the source of the "no way back" decisions.</li>
<li>Secure boot v2 on the ESP32: RSA-3072 PSS signatures, the chip keeps only the hash of the public key in eFuse; a foreign key or edited content is rejected.</li>
<li>Flash encryption hides content but does not detect modification; use it together with signatures.</li>
<li>A signed OTA is not enough: add anti-rollback with a security version stored in eFuse.</li>
<li>The signing key is the most precious secret: keep it in an HSM, have a spare, revoke unused slots, and try every step on a sacrificial board before burning.</li>
</ul>

<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/secure-boot-v2.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Secure Boot v2 (ESP32)</span><span class="lc-sub">Official docs: the signature-check chain, signature block, eFuse, key generation.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/flash-encryption.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Flash Encryption (ESP32)</span><span class="lc-sub">Development and release modes, how to enable it, and the errors you get after flashing the wrong image.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/ota.html" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — OTA and anti-rollback</span><span class="lc-sub">Firmware update API, the security version in eFuse, confirming a new version.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/efuse.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — eFuse Manager</span><span class="lc-sub">How to read and write eFuse fields with the API and tools, with the warnings.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new ESP32 project</span><span class="lc-sub">Paste the code from the 🔌 section to run the OTA gate, no sign-in needed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.3 · Bảo mật và độ tin cậy thiết bị IoT</span>
<h2>Thiết bị chỉ chạy mã mà nó chứng minh được là của bạn, và vài quyết định ở đây không có nút Hoàn tác</h2>
<p class="lead">Bài 14.1 cho thấy kẻ xấu có thể cắm dây vào thiết bị và đọc hay nạp firmware (chương trình chạy trong chip). Bài 14.2 bảo vệ dữ liệu trên đường truyền. Bài này bảo vệ chính <strong>mã chạy trong chip</strong>: ba lớp (<strong>khởi động an toàn</strong> kiểm chữ ký, <strong>mã hoá flash</strong> chống đọc trộm, <strong>OTA có chữ ký + chống hạ cấp</strong>) cùng một "kho một chiều" tên là <strong>eFuse</strong>. Bạn sẽ chạy thật từng cơ chế trên máy tính (chữ ký RSA-3072 thật, mã hoá XTS-AES thật, mô hình eFuse bằng thao tác bit), rồi đưa phần logic quyết định vào ESP32 trên Wokwi.</p>

<h3>0. Chuỗi tin cậy: mỗi mắt xích chỉ chạy mắt xích sau khi đã kiểm tra nó</h3>
<p>↪ <strong>Đã học ở IOT102 10.2:</strong> danh sách biện pháp phòng vệ, trong đó có "hỗ trợ cập nhật firmware" và "đừng để bí mật trong flash dạng chữ rõ" (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-bao-mat-phong-ve">bài 10.2</a>). Bài này đi sâu: <em>bằng cách nào</em> chip tự từ chối mã lạ, bên trong chip có gì, và đâu là điểm không quay đầu được. Bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1</a> đã chỉ ra cổng UART, JTAG và việc đổ firmware; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">14.2</a> lo phần dữ liệu trên dây; bài <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">11.5</a> dạy cách OTA (Over-The-Air: cập nhật firmware qua mạng) chia flash thành hai khe A/B và tự quay về bản cũ khi lỗi.</p>
<p><strong>Liên tưởng đời thường.</strong> Hãy hình dung một toà nhà có ba cổng liên tiếp. Bảo vệ cổng 1 là người gác cố định, <em>không thể bị thay</em> (đó là mã ROM nằm sẵn trong chip). Anh ta chỉ cho vào người mang thẻ có chữ ký đúng của công ty, rồi người đó (bootloader, chương trình khởi động) lại làm bảo vệ cổng 2, kiểm thẻ của khách cuối (ứng dụng của bạn). Nếu cổng 1 đáng tin thì toàn chuỗi đáng tin. Đó là <strong>chuỗi tin cậy</strong> (chain of trust), và điểm xuất phát bất biến gọi là <strong>gốc tin cậy</strong> (root of trust).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gốc</span><span class="lz-t">ROM + eFuse</span><span class="lz-d">Mã nằm cứng trong chip và một ô nhớ ghi một lần. Không ai sửa được sau khi xuất xưởng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">ROM kiểm bootloader</span><span class="lz-d">Chữ ký đúng và khoá công khai khớp mã băm trong eFuse thì mới nhảy vào bootloader.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bootloader kiểm app</span><span class="lz-d">Cùng cách kiểm. Không đạt thì không chạy app, có thể thử bản app khác đã ký đúng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">App chạy</span><span class="lz-d">App nhận OTA mới thì lại kiểm chữ ký trước khi chấp nhận. Chuỗi nối dài sang các bản sau.</span></div>
</div>
<p>Theo tài liệu ESP-IDF (bộ phát triển chính thức của Espressif), trên ESP32 thì mã ROM <em>không cần ký</em> vì nó là mã chỉ đọc, không thể thay; bootloader tầng hai và từng ứng dụng đều phải có chữ ký, và <strong>ảnh được kiểm trên mỗi lần khởi động lẫn mỗi lần OTA</strong>. Dưới đây là năm mối đe doạ và cơ chế đối phó, mỗi cái có một mục trong bài:</p>
<table>
<thead><tr><th>Kẻ xấu muốn…</th><th>Cơ chế chặn</th><th>Mục</th></tr></thead>
<tbody>
<tr><td>Cắm cáp và nạp firmware lạ vào máy</td><td>Khởi động an toàn: mã không có chữ ký đúng không chạy</td><td>3</td></tr>
<tr><td>Đổ firmware ra để lấy khoá, mật khẩu Wi-Fi</td><td>Mã hoá flash: đọc ra chỉ thấy byte vô nghĩa</td><td>4</td></tr>
<tr><td>Giả mạo bản OTA trên đường tải về</td><td>OTA có chữ ký (cộng TLS ở bài 14.2)</td><td>5</td></tr>
<tr><td>Ép máy về bản cũ có lỗ hổng đã biết (chữ ký bản cũ vẫn <em>đúng</em>)</td><td>Chống hạ cấp (anti-rollback) bằng số trong eFuse</td><td>5</td></tr>
<tr><td>Đánh cắp khoá ký của hãng</td><td>Giữ khoá ở nơi kín, thu hồi khoá, khoá dự phòng</td><td>3 và 6</td></tr>
</tbody>
</table>
<div class="kv-grid">
<div class="kv"><span class="k">Mã hoá (confidentiality: bí mật)</span><span class="v">Người ngoài đọc không hiểu. Không cho biết nội dung có bị sửa hay không.</span></div>
<div class="kv"><span class="k">Chữ ký (authenticity: xác thực nguồn gốc, integrity: toàn vẹn)</span><span class="v">Biết chắc nội dung do đúng người ký và không bị đổi. Không giấu nội dung.</span></div>
</div>
<p>Hai thứ này hay bị lẫn. Cuối bài có demo cho thấy mã hoá mà không có chữ ký vẫn bị kẻ xấu làm hỏng một cách lặng lẽ. Cần <strong>cả hai</strong>.</p>

<h3>1. Chạy thử từng bước: mã băm, chữ ký số và chuỗi tin cậy</h3>
<p><strong>Chuẩn bị.</strong> Máy Mac hoặc Windows có Node 22 trở lên (kiểm bằng <code>node -v</code>) và một trình biên dịch C (<code>cc --version</code>; Windows dùng WSL hoặc MinGW). Tạo thư mục <code>secure-lab</code> và lưu vào đó năm đoạn mã của bài theo tên tệp ghi trong chú thích đầu mỗi đoạn: <code>01-chuoi-tin-cay.mjs</code>, <code>02-efuse.c</code>, <code>ota_gate.h</code> cùng <code>03-cong-ota.c</code>, <code>04-ma-hoa-flash.mjs</code>, <code>05-thu-hoi-khoa.mjs</code>. Không cần cài gói nào.</p>
<p>Đọc đoạn này kỹ vì mọi thứ sau đều dựa vào nó. <strong>Mã băm</strong> (hash, ở đây là SHA-256) là "vân tay" của một đống byte: ra đúng 32 byte, đổi <em>một bit</em> ở đầu vào thì vân tay đổi hoàn toàn, và không suy ngược được ra nội dung. <strong>Chữ ký số</strong> dùng hai khoá đi cặp: <strong>khoá riêng</strong> (private key) chỉ nằm ở nơi ký, dùng để tạo chữ ký; <strong>khoá công khai</strong> (public key) ai cũng được biết, chỉ dùng để <em>kiểm</em> chữ ký. Ví như con dấu của công ty: con dấu thật khoá trong két (khoá riêng), còn mẫu dấu đăng ký ở ngân hàng (khoá công khai) cho ai cũng đối chiếu được. Không có con dấu thì không đóng được dấu khớp mẫu. Chi tiết toán học nằm ở khoá <a href="/courses/applied-cryptography">Mật mã ứng dụng</a> (đọc thêm, không bắt buộc).</p>
<p>Cách dùng trong chip: thiết bị không cần giữ cả khoá công khai (RSA-3072 dài hàng trăm byte). Nó giữ <strong>mã băm 32 byte của khoá công khai trong eFuse</strong>, còn khoá công khai đầy đủ đi kèm ảnh firmware. Bước kiểm có hai ý: (1) khoá đi kèm có băm ra đúng mã trong eFuse không; (2) chữ ký đúng với nội dung không. Kẻ xấu đưa khoá của hắn thì vướng (1); sửa nội dung thì vướng (2). Chạy demo để thấy cả năm ca. Lưu tệp sau rồi chạy:</p>
<pre><code class="language-javascript">// 01 — Chuỗi tin cậy: ROM tin eFuse → eFuse tin khoá công khai → khoá ký bootloader → bootloader ký app.
// Chữ ký THẬT: RSA-3072 + PSS (SHA-256, salt 32 byte) giống Secure Boot v2 của ESP32 (theo ESP-IDF).
// Định dạng "ảnh" ở đây là mô hình đơn giản hoá: [nội dung][khối chữ ký = khoá công khai + chữ ký].
import crypto from 'node:crypto';
const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest();
const PSS = { padding: crypto.constants.RSA_PKCS1_PSS_PADDING, saltLength: 32 };
const taoKhoa = () =&gt; crypto.generateKeyPairSync('rsa', { modulusLength: 3072, publicExponent: 65537 });
const pubDer = (k) =&gt; k.publicKey.export({ type: 'spki', format: 'der' });

function kyAnh(noiDung, khoa) {
  const sig = crypto.sign('sha256', noiDung, { key: khoa.privateKey, ...PSS });
  return { noiDung, pub: pubDer(khoa), sig };
}
// "Phần cứng": chỉ có hàm kiểm. eFuse chỉ giữ SHA-256 của khoá công khai (32 byte), không giữ cả khoá.
function kiemAnh(anh, efuseDigest) {
  if (!sha(anh.pub).equals(efuseDigest)) return 'TỪ CHỐI: khoá công khai trong ảnh không khớp mã băm trong eFuse';
  const pub = crypto.createPublicKey({ key: anh.pub, format: 'der', type: 'spki' });
  const ok = crypto.verify('sha256', anh.noiDung, { key: pub, ...PSS }, anh.sig);
  return ok ? 'CHO CHẠY: chữ ký đúng' : 'TỪ CHỐI: chữ ký không khớp nội dung';
}
function khoiDong(ten, boot, app, efuse) {
  const r1 = kiemAnh(boot, efuse);
  console.log(&#96;  [ROM → bootloader] &#36;{r1}&#96;);
  if (!r1.startsWith('CHO')) { console.log(&#96;  ⇒ &#36;{ten}: DỪNG, không chạy gì cả&#92;n&#96;); return; }
  const r2 = kiemAnh(app, efuse);
  console.log(&#96;  [bootloader → app] &#36;{r2}&#96;);
  console.log(&#96;  ⇒ &#36;{ten}: &#36;{r2.startsWith('CHO') ? 'app chạy' : 'DỪNG, không chạy app'}&#92;n&#96;);
}

const hang = taoKhoa();          // khoá của hãng (khoá riêng nằm ở máy ký, KHÔNG ở trong thiết bị)
const keXau = taoKhoa();         // khoá của kẻ tấn công
const efuse = sha(pubDer(hang)); // lúc xuất xưởng: đốt mã băm của khoá công khai hãng vào eFuse
console.log('=== 01. CHUỖI TIN CẬY (RSA-3072 + PSS, SHA-256) ===');
console.log(&#96;Độ dài mã băm trong eFuse: &#36;{efuse.length} byte (đủ để nhận ra khoá, không đủ để làm lại khoá)&#96;);
console.log(&#96;Độ dài khoá công khai trong khối chữ ký: &#36;{pubDer(hang).length} byte (DER), chữ ký: &#36;{kyAnh(Buffer.from('x'), hang).sig.length} byte&#92;n&#96;);

const boot = Buffer.from('BOOTLOADER v1: doc bang phan vung, kiem chu ky app, nhay vao app');
const app = Buffer.from('APP v1.0: doc cam bien, gui MQTT qua TLS, nhan lenh OTA');

console.log('Ca 1: ảnh chính hãng');
khoiDong('ca 1', kyAnh(boot, hang), kyAnh(app, hang), efuse);

console.log('Ca 2: kẻ xấu sửa 1 byte trong app (đổi "v1.0" thành "v1.1") nhưng giữ nguyên chữ ký cũ');
const appSua = kyAnh(app, hang); appSua.noiDung = Buffer.from(app.toString().replace('v1.0', 'v1.1'));
khoiDong('ca 2', kyAnh(boot, hang), appSua, efuse);

console.log('Ca 3: kẻ xấu tự ký app độc hại bằng khoá của chính hắn, kèm khoá công khai của hắn');
khoiDong('ca 3', kyAnh(boot, hang), kyAnh(Buffer.from('APP gia: gui mat khau ra ngoai'), keXau), efuse);

console.log('Ca 4: kẻ xấu thay luôn bootloader bằng bản của hắn (ký bằng khoá hắn)');
khoiDong('ca 4', kyAnh(Buffer.from('BOOTLOADER gia: bo qua kiem tra'), keXau), kyAnh(app, hang), efuse);

console.log('Ca 5: kẻ xấu chép chữ ký chính hãng của app sang một app khác');
const appKhac = kyAnh(app, hang); appKhac.noiDung = Buffer.from('APP doc hai khac hoan toan');
khoiDong('ca 5', kyAnh(boot, hang), appKhac, efuse);</code></pre>
<p>Giải thích những dòng lạ: <code>Buffer</code> là mảng byte của Node. <code>crypto.sign('sha256', noiDung, {key, ...PSS})</code> tính SHA-256 của nội dung rồi ký bằng khoá riêng; dấu <code>...PSS</code> chép các thuộc tính của đối tượng <code>PSS</code> vào chỗ đó (kiểu <code>{padding, saltLength}</code>). PSS là cách đệm có muối ngẫu nhiên chuẩn trước khi ký RSA; bạn chỉ cần biết ESP32 (theo ESP-IDF) cũng dùng RSA-PSS với SHA-256 và muối 32 byte. Hàm <code>kiemAnh</code> chính là hai ý kiểm ở trên. Chạy:</p>
<pre><code class="language-bash">node 01-chuoi-tin-cay.mjs</code></pre>
<div class="out">=== 01. CHUỖI TIN CẬY (RSA-3072 + PSS, SHA-256) ===
Độ dài mã băm trong eFuse: 32 byte (đủ để nhận ra khoá, không đủ để làm lại khoá)
Độ dài khoá công khai trong khối chữ ký: 422 byte (DER), chữ ký: 384 byte

Ca 1: ảnh chính hãng
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] CHO CHẠY: chữ ký đúng
  ⇒ ca 1: app chạy

Ca 2: kẻ xấu sửa 1 byte trong app (đổi "v1.0" thành "v1.1") nhưng giữ nguyên chữ ký cũ
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] TỪ CHỐI: chữ ký không khớp nội dung
  ⇒ ca 2: DỪNG, không chạy app

Ca 3: kẻ xấu tự ký app độc hại bằng khoá của chính hắn, kèm khoá công khai của hắn
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] TỪ CHỐI: khoá công khai trong ảnh không khớp mã băm trong eFuse
  ⇒ ca 3: DỪNG, không chạy app

Ca 4: kẻ xấu thay luôn bootloader bằng bản của hắn (ký bằng khoá hắn)
  [ROM → bootloader] TỪ CHỐI: khoá công khai trong ảnh không khớp mã băm trong eFuse
  ⇒ ca 4: DỪNG, không chạy gì cả

Ca 5: kẻ xấu chép chữ ký chính hãng của app sang một app khác
  [ROM → bootloader] CHO CHẠY: chữ ký đúng
  [bootloader → app] TỪ CHỐI: chữ ký không khớp nội dung
  ⇒ ca 5: DỪNG, không chạy app</div>
<p><strong>Đọc kết quả.</strong> Ca 2 và ca 5: chữ ký thật nhưng gắn vào nội dung khác ⇒ bị chặn ở ý (2). Ca 3 và ca 4: kẻ xấu ký rất đúng bằng khoá của hắn, chữ ký hợp lệ về mặt toán, nhưng khoá của hắn không băm ra mã trong eFuse ⇒ bị chặn ở ý (1). Hai dòng đầu cho thấy kích thước: mã băm 32 byte, khoá công khai 422 byte (dạng DER), chữ ký 384 byte. Giá trị hex của khoá thay đổi mỗi lần chạy vì khoá sinh ngẫu nhiên, nhưng các kích thước này cố định cho RSA-3072.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Chữ ký hợp lệ" chưa có nghĩa là "chữ ký của mình".</strong> Nếu code chỉ gọi <code>verify</code> bằng khoá công khai nằm <em>trong chính ảnh</em> mà không đối chiếu với mã băm đã khoá chặt trong eFuse, kẻ xấu tự ký bằng khoá của hắn rồi nhét khoá của hắn vào ảnh, và mọi thứ "hợp lệ". Điểm neo tin cậy phải nằm ở nơi kẻ xấu không ghi được (ROM + eFuse), không phải trong tệp hắn đưa.</p></div>
<p><strong>Bên trong chip.</strong> Khi chip bật nguồn, CPU chạy mã ROM tại địa chỉ cố định (mã này được ghi vào chip lúc sản xuất; xem lại cấu trúc bộ nhớ chip ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-1-cau-truc-mcu">bài 5.1</a>). Mã ROM đọc <strong>một bit trong eFuse</strong> cho biết "khởi động an toàn đã bật chưa". Nếu chưa, nó nạp bootloader như thường. Nếu rồi, nó đọc mã băm khoá trong eFuse, băm khoá đi kèm bootloader, so sánh, rồi tính SHA-256 của ảnh và kiểm chữ ký (tài liệu ESP-IDF mô tả chính xác chuỗi này). Phần cứng ESP32 có khối tăng tốc SHA và số lớn để việc này nhanh; bạn không cần biết chi tiết mạch.</p>

<h3>2. eFuse: ô nhớ chỉ ghi được một chiều</h3>
<p><strong>Liên tưởng.</strong> Viết bằng bút bi lên giấy: thêm chữ được, tẩy thì không. eFuse (electronic fuse, "cầu chì điện tử") cũng là loại nhớ <strong>OTP</strong> (One-Time Programmable: chỉ lập trình được một lần): mỗi bit ban đầu là 0; khi "đốt" thì thành 1 và <strong>không bao giờ về 0</strong>. Khác flash, nơi bạn ghi lại bao nhiêu lần cũng được.</p>
<p><strong>Kiến thức C cần cho phần này</strong> (đã dạy ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-3-nhi-phan-bit">5.3</a>, nhắc lại 3 dòng): <code>x |= m;</code> bật các bit có trong mặt nạ <code>m</code> mà không đụng bit khác (ví dụ <code>0b0101 | 0b0001</code> vẫn là <code>0b0101</code>). <code>x &amp;= ~m;</code> xoá các bit ở <code>m</code>. <code>(x &gt;&gt; i) &amp; 1</code> lấy bit thứ i. eFuse chỉ cho phép phép <em>|=</em>; phép xoá không tồn tại. Dưới đây là mô hình: hàm <code>efuse_ghi</code> chỉ có <code>|=</code>, cộng với cờ khoá ghi, cộng với hai cách dùng "số đếm" mà ESP32 thật dùng.</p>
<pre><code class="language-c">// 02 — Mô hình eFuse: chỉ ghi được 0 → 1, không bao giờ 1 → 0.
// Mô hình ví dụ (không phải thanh ghi thật của ESP32); cách đếm bit và cờ khoá ghi theo tinh thần tài liệu ESP-IDF.
#include &lt;stdint.h&gt;
#include &lt;stdio.h&gt;

typedef struct { uint32_t bits; int khoa_ghi; } efuse_t;   // khoa_ghi = bit "write-protect"

static void in_nhi_phan(const char *ten, uint32_t v, int n) {
    printf("  %-22s = ", ten);
    for (int i = n - 1; i &gt;= 0; i--) putchar((v &gt;&gt; i) &amp; 1 ? '1' : '0');
    printf("&#92;n");
}

// Ghi vào eFuse: phần cứng chỉ có thể "đốt" thêm bit 1. Ghi 0 lên bit đã là 1 thì bit vẫn là 1.
static int efuse_ghi(efuse_t *e, uint32_t gia_tri) {
    if (e-&gt;khoa_ghi) return -1;            // đã khoá ghi: lệnh bị bỏ qua
    e-&gt;bits |= gia_tri;                    // |= chỉ thêm bit 1, không bao giờ xoá
    return 0;
}
static int dem_bit1(uint32_t v) { int n = 0; while (v) { n += v &amp; 1u; v &gt;&gt;= 1; } return n; }

int main(void) {
    printf("=== 02. eFuse: CHỈ ĐỐT THÊM, KHÔNG XOÁ ===&#92;n&#92;n");

    printf("[1] Ghi 0b0101, rồi 'ghi' 0b0001 (ý định: xoá bit 2)&#92;n");
    efuse_t a = {0, 0};
    efuse_ghi(&amp;a, 0x05); in_nhi_phan("sau khi ghi 0b0101", a.bits, 4);
    efuse_ghi(&amp;a, 0x01); in_nhi_phan("sau khi ghi 0b0001", a.bits, 4);
    printf("  Bit 2 vẫn là 1: ghi 0 không xoá được bit đã đốt.&#92;n&#92;n");

    printf("[2] Bit khoá ghi (write-protect): đốt xong rồi khoá, ai cũng không ghi thêm được&#92;n");
    efuse_t d = {0, 0};
    efuse_ghi(&amp;d, 0x0A); d.khoa_ghi = 1;
    int kq = efuse_ghi(&amp;d, 0x04);
    in_nhi_phan("giá trị cuối", d.bits, 4);
    printf("  Lệnh ghi thêm 0b0100 trả về %d (-1 = bị từ chối)&#92;n&#92;n", kq);

    printf("[3] Đếm bit: cách lưu 'bật/tắt nhiều lần' khi chỉ đốt được một chiều&#92;n");
    printf("  Quy tắc (giống FLASH_CRYPT_CNT của ESP32): số bit 1 LẺ = mã hoá flash BẬT, CHẴN = TẮT&#92;n");
    efuse_t c = {0, 0};
    for (int lan = 0; lan &lt;= 4; lan++) {
        int n = dem_bit1(c.bits);
        printf("  đã đốt %d bit -&gt; mã hoá flash %s&#92;n", n, (n % 2) ? "BẬT" : "TẮT");
        c.bits = (c.bits &lt;&lt; 1) | 1u;   // đốt bit kế tiếp
    }
    printf("  Mỗi lần đổi trạng thái tốn thêm một bit. Hết bit là hết lần đổi (ESP32 có 7 bit cho trường này).&#92;n&#92;n");

    printf("[4] Số phiên bản bảo mật (anti-rollback) = SỐ BIT 1 đã đốt&#92;n");
    efuse_t v = {0, 0};
    uint32_t phien_ban_chip = 0;
    for (int len = 1; len &lt;= 3; len++) {
        efuse_ghi(&amp;v, 1u &lt;&lt; (len - 1));
        phien_ban_chip = (uint32_t)dem_bit1(v.bits);
        in_nhi_phan("ô secure_version", v.bits, 8);
        printf("    =&gt; chip nhớ secure_version = %u&#92;n", phien_ban_chip);
    }
    uint32_t ung_vien[] = {1, 3, 4};
    for (int i = 0; i &lt; 3; i++)
        printf("  app có secure_version=%u: %s&#92;n", ung_vien[i], ung_vien[i] &gt;= phien_ban_chip ? "ĐƯỢC CHẠY" : "BỊ TỪ CHỐI (thấp hơn chip nhớ)");
    printf("  Ô 32 bit chỉ cho tối đa 32 lần nâng bậc. Hết bit là hết lần nâng.&#92;n");
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 02-efuse 02-efuse.c
./02-efuse</code></pre>
<div class="out">=== 02. eFuse: CHỈ ĐỐT THÊM, KHÔNG XOÁ ===

[1] Ghi 0b0101, rồi 'ghi' 0b0001 (ý định: xoá bit 2)
  sau khi ghi 0b0101     = 0101
  sau khi ghi 0b0001     = 0101
  Bit 2 vẫn là 1: ghi 0 không xoá được bit đã đốt.

[2] Bit khoá ghi (write-protect): đốt xong rồi khoá, ai cũng không ghi thêm được
  giá trị cuối      = 1010
  Lệnh ghi thêm 0b0100 trả về -1 (-1 = bị từ chối)

[3] Đếm bit: cách lưu 'bật/tắt nhiều lần' khi chỉ đốt được một chiều
  Quy tắc (giống FLASH_CRYPT_CNT của ESP32): số bit 1 LẺ = mã hoá flash BẬT, CHẴN = TẮT
  đã đốt 0 bit -&gt; mã hoá flash TẮT
  đã đốt 1 bit -&gt; mã hoá flash BẬT
  đã đốt 2 bit -&gt; mã hoá flash TẮT
  đã đốt 3 bit -&gt; mã hoá flash BẬT
  đã đốt 4 bit -&gt; mã hoá flash TẮT
  Mỗi lần đổi trạng thái tốn thêm một bit. Hết bit là hết lần đổi (ESP32 có 7 bit cho trường này).

[4] Số phiên bản bảo mật (anti-rollback) = SỐ BIT 1 đã đốt
  ô secure_version      = 00000001
    =&gt; chip nhớ secure_version = 1
  ô secure_version      = 00000011
    =&gt; chip nhớ secure_version = 2
  ô secure_version      = 00000111
    =&gt; chip nhớ secure_version = 3
  app có secure_version=1: BỊ TỪ CHỐI (thấp hơn chip nhớ)
  app có secure_version=3: ĐƯỢC CHẠY
  app có secure_version=4: ĐƯỢC CHẠY
  Ô 32 bit chỉ cho tối đa 32 lần nâng bậc. Hết bit là hết lần nâng.</div>
<p><strong>Đọc kết quả.</strong> Mục [1]: bạn "ghi 0" lên bit đã đốt thì bit vẫn là 1. Mục [2]: thêm <strong>bit khoá ghi</strong> (write-protect): sau khi khoá, mọi lệnh ghi bị từ chối. Mục [3] và [4] là hai mẹo lưu thông tin khi chỉ đốt được một chiều: <strong>đếm số bit 1</strong>. Tài liệu ESP-IDF viết rằng với ESP32, trường <code>FLASH_CRYPT_CNT</code> (7 bit) có số bit 1 lẻ nghĩa là mã hoá flash đang bật, và mỗi lần đổi trạng thái đốt thêm một bit; còn "số phiên bản bảo mật" của chống hạ cấp chính là <strong>số bit 1</strong> trong một ô eFuse, tối đa 32 lần nâng. (Mô hình trong demo là ví dụ, không phải thanh ghi thật.)</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bit khoá ghi / khoá đọc</span><span class="lz-v">Cờ trong eFuse: cấm ghi thêm vào một khối, hoặc cấm phần mềm đọc khối đó (khối khoá mã hoá flash thuộc loại cấm đọc, chỉ phần cứng AES dùng được).</span></div>
<div class="lz-layer"><span class="lz-k">Mã băm khoá công khai</span><span class="lz-v">Neo tin cậy của khởi động an toàn. Phải đọc được (nếu bị cấm đọc thì phần mềm thấy toàn số 0 và kiểm chữ ký sẽ hỏng, theo ESP-IDF).</span></div>
<div class="lz-layer"><span class="lz-k">Khoá mã hoá flash</span><span class="lz-v">Tạo ngẫu nhiên lúc bật mã hoá lần đầu (hoặc bạn nạp sẵn). Phần mềm không đọc ra được.</span></div>
<div class="lz-layer"><span class="lz-k">Số đếm (đếm bit 1)</span><span class="lz-v">Bật/tắt mã hoá flash; phiên bản bảo mật chống hạ cấp. Càng dùng càng cạn.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi eFuse như một biến cấu hình bình thường.</strong> Lệnh đốt eFuse không có Hoàn tác, và nhiều lệnh còn khoá luôn khả năng ghi tiếp. Gõ nhầm một lệnh trên máy thật là mất một chip (hoặc mất một tính năng) vĩnh viễn. Luôn thử trên bản mô phỏng/board hy sinh trước (xem mục 6).</p></div>
<p><strong>Bên trong chip.</strong> Mỗi bit eFuse là một phần tử nhớ chỉ đổi trạng thái được một lần; CPU không đọc nó như RAM mà qua bộ điều khiển eFuse (eFuse controller) có các thanh ghi riêng. Chi tiết vật lý khác nhau theo hãng, nên bài này không nêu. Điều cần nhớ là hệ quả: không có lệnh "xoá", nên mọi thiết kế phải coi việc đốt là quyết định cuối cùng.</p>

<h3>3. Ký firmware và khởi động an toàn v2 trên ESP32</h3>
<p>Bộ phát triển ESP-IDF gọi cơ chế này là <strong>Secure Boot v2</strong>. Các điểm chính theo tài liệu chính thức:</p>
<ul>
<li><strong>Thuật toán:</strong> chữ ký RSA-PSS, khoá RSA-3072, băm SHA-256.</li>
<li><strong>Khối chữ ký</strong> (signature block) dài 4 KB được nối vào cuối ảnh; trong đó có khoá công khai và chữ ký của ảnh đứng trước.</li>
<li><strong>Mã băm khoá công khai</strong> nằm trong eFuse. Với ESP32 bản v3.0 trở đi, nó nằm ở khối BLK2 và bắt buộc phải bật khoá ghi cho khối đó.</li>
<li><strong>Ai kiểm ai:</strong> ROM kiểm bootloader tầng hai; bootloader kiểm từng ứng dụng, mỗi lần khởi động và mỗi lần OTA.</li>
<li><strong>Phiên bản chip:</strong> Secure Boot v2 trên ESP32 chỉ có từ chip revision v3.0 trở đi; chip cũ hơn dùng Secure Boot v1 (đời trước, kém linh hoạt hơn). Trên ESP32-S3 thì có tới <strong>ba</strong> khoá và có thể <em>thu hồi</em> từng khoá.</li>
<li><strong>ESP32 cổ điển chỉ có MỘT khoá, không thu hồi được.</strong> ESP32 cổ điển (board Wokwi và phần lớn board sinh viên) chỉ có một ô cho mã băm khoá (BLK2) và không thu hồi được. ESP32 revision v3.0 chỉ có 1 khoá, không revoke được, nên khoá ký hỏng là mất cả đội máy. Muốn có khoá dự phòng phải chọn chip như ESP32-S3 ngay từ lúc thiết kế. Đừng tưởng ESP32 nào cũng có ba khoá: chỉ chip đời mới như S3 mới có, và demo 05 bên dưới mô hình hoá S3, không phải ESP32 cổ điển.</li>
</ul>
<table>
<thead><tr><th>Phần của ảnh</th><th>Ví dụ trong tài liệu ESP-IDF</th></tr></thead>
<tbody>
<tr><td>Ứng dụng chưa ký</td><td>580 KB (ví dụ)</td></tr>
<tr><td>Đệm bảo mật (secure padding), căn tới biên 64 KB</td><td>60 KB (ví dụ)</td></tr>
<tr><td>Khối chữ ký</td><td>4 KB</td></tr>
</tbody>
</table>
<p><strong>Quy trình thật trên máy có chip</strong> (các lệnh bên dưới chạy trong ESP-IDF, không chạy trên Wokwi; tên lệnh có thể khác chút giữa các phiên bản, hãy đọc tài liệu bản bạn dùng):</p>
<pre><code class="language-bash"># 1) Tạo khoá ký RSA-3072 (khuyến cáo sản xuất: tạo bằng OpenSSL hoặc thiết bị chuyên dụng, trên máy có nguồn ngẫu nhiên tốt)
idf.py secure-generate-signing-key --version 2 secure_boot_signing_key.pem
# hoặc: openssl genrsa -out my_secure_boot_signing_key.pem 3072

# 2) Bật tuỳ chọn Secure Boot v2 trong menuconfig (Security features), chọn đường dẫn khoá
idf.py menuconfig

# 3) Dựng bootloader có hỗ trợ khởi động an toàn, rồi nạp (lệnh nạp do bạn tự gõ theo gợi ý in ra)
idf.py bootloader

# 4) Dựng và nạp app: app được ký bằng khoá ở bước 1
idf.py flash</code></pre>
<p>Lần khởi động đầu tiên sau khi nạp, bootloader <em>tự</em> bật khởi động an toàn trên chip: nó đốt eFuse. Tài liệu ghi rõ cơ chế chỉ bật sau khi đã có bảng phân vùng hợp lệ và một app hợp lệ, "để tránh tai nạn khi chưa cấu hình xong". Khi nó bật, cổng gỡ lỗi JTAG bị tắt theo mặc định bằng eFuse (đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">14.1</a>), và từ đó <strong>mọi bootloader/app mới đều phải ký bằng khoá khớp với mã băm đã đốt</strong>.</p>
<div class="callout warn"><p><strong>UART download mode.</strong> Theo tài liệu, chế độ nạp qua UART của ROM được để bật mặc định lúc phát triển (để khỏi tự khoá mình), nhưng ở sản xuất nên tắt vĩnh viễn nếu chip hỗ trợ. Kẻ xấu cắm dây vào đúng cổng này là kịch bản của bài 14.1. Việc tắt cũng là một lần đốt không quay lại.</p></div>
<p><strong>Khoá ký quý hơn cả chip.</strong> Bí mật của toàn hệ thống là khoá riêng. Hai chuyện thật cho thấy khoá ký bị lộ nghiêm trọng thế nào: (1) <strong>Stuxnet (phát hiện năm 2010)</strong>: sâu máy tính này dùng driver ký bằng chứng chỉ số lấy cắp của các hãng phần cứng Realtek và JMicron, nên hệ điều hành tin driver "hợp lệ" (theo báo cáo phân tích của Symantec). (2) <strong>PlayStation 3 (công bố tháng 12/2010)</strong>: nhóm fail0verflow trình bày ở hội nghị 27C3 rằng Sony ký bằng ECDSA nhưng dùng <em>một số ngẫu nhiên cố định</em> cho mọi chữ ký, nên tính ngược ra được khoá riêng. Bài học: chữ ký chỉ mạnh bằng việc giữ khoá riêng và dùng đúng thuật toán; đừng tự cài hàm ký của riêng mình, và khoá ký nên nằm trong <strong>HSM</strong> (Hardware Security Module: thiết bị phần cứng chuyên giữ khoá, chỉ cho ký chứ không cho đọc khoá ra) hoặc dịch vụ quản lý khoá, như chính tài liệu ESP-IDF khuyến cáo khi nói về HSM.</p>
<p><strong>Nếu khoá bị lộ thì sao?</strong> Demo sau mô hình ba ô mã băm và bit thu hồi (revoke) như trên ESP32-S3 (không phải ESP32 cổ điển, vốn chỉ có một khoá): ba cấu hình xuất xưởng khác nhau, chạy chữ ký thật (ECDSA cho nhanh, ý nghĩa như RSA).</p>
<pre><code class="language-javascript">// 05 — Ba ô mã băm khoá + bit thu hồi (revoke). Mô hình theo tinh thần Secure Boot v2 của chip ESP32 đời mới (tối đa 3 khoá).
// Chữ ký ECDSA P-256 chỉ để chạy nhanh trong demo; ý nghĩa giống với RSA.
import crypto from 'node:crypto';
const sha = (b) =&gt; crypto.createHash('sha256').update(b).digest('hex');
const khoa = () =&gt; crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pubDer = (k) =&gt; k.publicKey.export({ type: 'spki', format: 'der' });
const ky = (nd, k) =&gt; ({ nd, pub: pubDer(k), sig: crypto.sign('sha256', Buffer.from(nd), k.privateKey) });
function kiem(anh, chip) {
  const h = sha(anh.pub);
  for (let i = 0; i &lt; 3; i++) {
    if (chip.digest[i] === h) {
      if (chip.revoke[i]) return &#96;TỪ CHỐI (khoá #&#36;{i} đã bị thu hồi)&#96;;
      const ok = crypto.verify('sha256', Buffer.from(anh.nd), crypto.createPublicKey({ key: anh.pub, format: 'der', type: 'spki' }), anh.sig);
      return ok ? &#96;CHO CHẠY (ký bằng khoá #&#36;{i})&#96; : 'TỪ CHỐI (chữ ký sai)';
    }
  }
  return 'TỪ CHỐI (khoá không có trong eFuse)';
}
const k0 = khoa(), k1 = khoa(), k2 = khoa();
console.log('=== 05. THU HỒI KHOÁ KÝ ===&#92;n');

console.log('[1] Cấu hình xuất xưởng A: chỉ đốt 1 mã băm khoá (ô #0); ô #1, #2 để trống');
const chipA = { digest: [sha(pubDer(k0)), null, null], revoke: [0, 0, 0] };
console.log('  firmware ký bằng khoá #0 :', kiem(ky('firmware v1', k0), chipA));
console.log('  Khoá #0 bị lộ. Kẻ xấu có khoá riêng, tự ký bản độc:', kiem(ky('firmware doc hai', k0), chipA));
console.log('  Chip A không còn khoá dự phòng: không thu hồi được mà vẫn dùng được =&gt; cả đội thiết bị phơi ra.&#92;n');

console.log('[2] Cấu hình xuất xưởng B: đốt sẵn 2 mã băm (khoá #0 đang dùng, khoá #1 dự phòng cất kỹ)');
const chipB = { digest: [sha(pubDer(k0)), sha(pubDer(k1)), null], revoke: [0, 0, 0] };
console.log('  firmware ký khoá #0 :', kiem(ky('firmware v1', k0), chipB));
console.log('  Khoá #0 bị lộ. Hãng phát bản OTA ký bằng khoá #1:', kiem(ky('firmware v2', k1), chipB));
console.log('  Bản v2 chạy ổn rồi, chạy lệnh thu hồi khoá #0 (đốt bit revoke #0)');
chipB.revoke[0] = 1;
console.log('  Kẻ xấu cầm khoá riêng #0 ký bản độc:', kiem(ky('firmware doc hai', k0), chipB));
console.log('  Bản v2 (khoá #1) vẫn chạy:', kiem(ky('firmware v2', k1), chipB));
console.log('  Ô #2 chưa dùng: nên đốt bit revoke cho nó trước khi xuất xưởng, kẻo kẻ xấu ghi khoá của hắn vào.&#92;n');

console.log('[3] Nếu ô #2 để trống và chưa khoá ghi, kẻ có truy cập vật lý có thể làm gì?');
const chipC = { digest: [sha(pubDer(k0)), null, null], revoke: [0, 0, 0] };
const keXau = khoa();
chipC.digest[2] = sha(pubDer(keXau));   // mô hình: ô trống còn ghi được
console.log('  Sau khi kẻ xấu đốt mã băm khoá của hắn vào ô #2:', kiem(ky('firmware doc hai', keXau), chipC));
console.log('  Bài học: ô không dùng phải bị vô hiệu (revoke) hoặc khoá ghi trước khi giao máy.');</code></pre>
<pre><code class="language-bash">node 05-thu-hoi-khoa.mjs</code></pre>
<div class="out">=== 05. THU HỒI KHOÁ KÝ ===

[1] Cấu hình xuất xưởng A: chỉ đốt 1 mã băm khoá (ô #0); ô #1, #2 để trống
  firmware ký bằng khoá #0 : CHO CHẠY (ký bằng khoá #0)
  Khoá #0 bị lộ. Kẻ xấu có khoá riêng, tự ký bản độc: CHO CHẠY (ký bằng khoá #0)
  Chip A không còn khoá dự phòng: không thu hồi được mà vẫn dùng được =&gt; cả đội thiết bị phơi ra.

[2] Cấu hình xuất xưởng B: đốt sẵn 2 mã băm (khoá #0 đang dùng, khoá #1 dự phòng cất kỹ)
  firmware ký khoá #0 : CHO CHẠY (ký bằng khoá #0)
  Khoá #0 bị lộ. Hãng phát bản OTA ký bằng khoá #1: CHO CHẠY (ký bằng khoá #1)
  Bản v2 chạy ổn rồi, chạy lệnh thu hồi khoá #0 (đốt bit revoke #0)
  Kẻ xấu cầm khoá riêng #0 ký bản độc: TỪ CHỐI (khoá #0 đã bị thu hồi)
  Bản v2 (khoá #1) vẫn chạy: CHO CHẠY (ký bằng khoá #1)
  Ô #2 chưa dùng: nên đốt bit revoke cho nó trước khi xuất xưởng, kẻo kẻ xấu ghi khoá của hắn vào.

[3] Nếu ô #2 để trống và chưa khoá ghi, kẻ có truy cập vật lý có thể làm gì?
  Sau khi kẻ xấu đốt mã băm khoá của hắn vào ô #2: CHO CHẠY (ký bằng khoá #2)
  Bài học: ô không dùng phải bị vô hiệu (revoke) hoặc khoá ghi trước khi giao máy.</div>
<p><strong>Đọc kết quả.</strong> Máy chỉ có <em>một</em> khoá thì khoá lộ là hết cách: mọi thứ kẻ xấu ký đều được chạy. Máy có khoá dự phòng thì hãng ký bản mới bằng khoá #1, đợi máy chạy ổn rồi thu hồi khoá #0. Mục [3] là cảnh báo: ô trống nếu còn ghi được thì chính kẻ xấu đốt khoá của hắn vào. Tài liệu ESP-IDF yêu cầu ô không dùng phải được thu hồi trước khi máy rời nhà máy, và các ô phải dùng tuần tự từ #0.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ đốt đúng một khoá, "sau này tính".</strong> Sau này tức là lúc khoá đã lộ: máy ngoài hiện trường không thêm được khoá dự phòng, và bạn đứng giữa hai lựa chọn tệ (để nguyên lỗ hổng, hoặc mất cả đội máy). Quyết định số khoá phải được chốt ở lúc thiết kế sản phẩm.</p></div>

<h3>4. Mã hoá flash: ai đọc được flash cũng chỉ thấy rác</h3>
<p>Khởi động an toàn trả lời "mã có đúng của mình không". Nó <em>không</em> giấu mã. Ai gỡ chip flash ra hoặc đọc qua UART vẫn chép được nguyên firmware, kể cả mật khẩu Wi-Fi hay khoá API trong đó (đã minh hoạ ở 14.1). <strong>Mã hoá flash</strong> (flash encryption) trả lời câu hỏi kia. Trên ESP32, tài liệu nói flash được mã hoá bằng <strong>AES-256</strong>, khoá nằm trong eFuse và <em>mặc định phần mềm không truy cập được</em>. Khi CPU đọc flash qua bộ đệm của chip, phần cứng giải mã "trong suốt" ngay trên đường đọc; ứng dụng của bạn không phải làm gì. ESP32-S3 dùng chế độ XTS-AES với khoá 128 hoặc 256 bit.</p>
<p>Cụm quan trọng là <strong>XTS</strong> (tên một chế độ của AES cho ổ lưu trữ). Điểm đáng nhớ của nó là mỗi khối 16 byte được mã hoá cùng một "<strong>hệ số điều chỉnh</strong>" (tweak) lấy từ <em>địa chỉ</em> của khối. Cùng nội dung ở hai nơi sẽ ra hai bản mã khác nhau, nên kẻ xấu không "thấy" được chỗ nào lặp lại, và bê khối từ nơi này sang nơi khác không giải ra được gì có nghĩa. Demo dưới dùng <code>aes-256-xts</code> của Node để mô hình khái niệm (không phải từng chi tiết của phần cứng ESP32):</p>
<pre><code class="language-javascript">// 04 — Mã hoá flash kiểu XTS-AES: mỗi khối 16 byte được mã hoá với "tweak" = địa chỉ của khối.
// Mô hình khái niệm bằng aes-256-xts của Node (OpenSSL). Không phải đúng từng chi tiết phần cứng ESP32.
import crypto from 'node:crypto';
const KHOA = Buffer.alloc(64); for (let i = 0; i &lt; 64; i++) KHOA[i] = (i * 37 + 11) &amp; 255;   // ví dụ: khoá cố định cho demo
const tweak = (diaChi) =&gt; { const iv = Buffer.alloc(16); iv.writeUInt32LE(diaChi, 0); return iv; };
function maHoaKhoi(khoi, diaChi) { const c = crypto.createCipheriv('aes-256-xts', KHOA, tweak(diaChi)); return Buffer.concat([c.update(khoi), c.final()]); }
function giaiMaKhoi(khoi, diaChi) { const d = crypto.createDecipheriv('aes-256-xts', KHOA, tweak(diaChi)); return Buffer.concat([d.update(khoi), d.final()]); }
function maHoaFlash(plain, goc) { const out = Buffer.alloc(plain.length); for (let o = 0; o &lt; plain.length; o += 16) maHoaKhoi(plain.subarray(o, o + 16), goc + o).copy(out, o); return out; }
function giaiMaFlash(ct, goc) { const out = Buffer.alloc(ct.length); for (let o = 0; o &lt; ct.length; o += 16) giaiMaKhoi(ct.subarray(o, o + 16), goc + o).copy(out, o); return out; }
const hex = (b) =&gt; b.toString('hex').match(/.{1,8}/g).join(' ');

const GOC = 0x10000;   // địa chỉ flash ví dụ của phân vùng
const cauHinh = 'wifi_ssid=NhaCuong;wifi_pass=Mat-Khau-Wifi-42;api_key=KEY123456789ABC;'.padEnd(80, ' ');
const flash = Buffer.from(cauHinh, 'utf8');

console.log('=== 04. MÃ HOÁ FLASH (XTS-AES-256, tweak = địa chỉ) ===&#92;n');
console.log('[1] Kẻ đọc trộm dùng esptool đọc nguyên flash. Có gì trong đó?');
const ct = maHoaFlash(flash, GOC);
console.log(&#96;  Bản chưa mã hoá  chứa "wifi_pass": &#36;{flash.includes('wifi_pass')}   chứa "api_key": &#36;{flash.includes('api_key')}&#96;);
console.log(&#96;  Bản đã mã hoá    chứa "wifi_pass": &#36;{ct.includes('wifi_pass')}  chứa "api_key": &#36;{ct.includes('api_key')}&#96;);
console.log('  16 byte đầu, bản gốc : ' + hex(flash.subarray(0, 16)));
console.log('  16 byte đầu, đã mã hoá: ' + hex(ct.subarray(0, 16)) + '&#92;n');

console.log('[2] Vì sao cần tweak (địa chỉ)? Cùng nội dung ở hai địa chỉ khác nhau');
const khoi = Buffer.from('LAP LAI LAP LAI!', 'utf8');
const x = maHoaKhoi(khoi, 0x1000), y = maHoaKhoi(khoi, 0x2000);
// ECB không có tham số địa chỉ: hàm nhận &#96;diaChi&#96; chỉ để so sánh công bằng, nhưng KHÔNG dùng nó.
const maHoaEcb = (khoi, diaChi) =&gt; { const c = crypto.createCipheriv('aes-256-ecb', KHOA.subarray(0, 32), null); c.setAutoPadding(false); return Buffer.concat([c.update(khoi), c.final()]); };
const ecb1 = maHoaEcb(khoi, 0x1000), ecb2 = maHoaEcb(khoi, 0x2000);
console.log(&#96;  Cùng khối '&#36;{khoi.toString()}' đặt ở 0x1000 và 0x2000:&#96;);
console.log(&#96;  Mã hoá KHÔNG tweak (kiểu ECB): bản mã ở hai địa chỉ giống nhau? &#36;{ecb1.equals(ecb2)}  (ECB không có tham số địa chỉ ⇒ kẻ xấu thấy chỗ nào lặp lại)&#96;);
console.log(&#96;  Mã hoá CÓ tweak địa chỉ      : bản mã ở hai địa chỉ giống nhau? &#36;{x.equals(y)}&#92;n&#96;);

console.log('[3] Mã hoá KHÔNG phải là chữ ký: kẻ xấu lật 1 byte của bản mã (không cần khoá)');
const ct2 = Buffer.from(ct); ct2[20] ^= 0xff;
const sau = giaiMaFlash(ct2, GOC);
console.log('  Khối 0 (byte 0–15)  : ' + JSON.stringify(sau.subarray(0, 16).toString('latin1')));
console.log('  Khối 1 (byte 16–31) : ' + JSON.stringify(sau.subarray(16, 32).toString('latin1').replace(/[^&#92;x20-&#92;x7e]/g, '?')) + '   &lt;- bị hỏng thành rác');
console.log('  Khối 2 (byte 32–47) : ' + JSON.stringify(sau.subarray(32, 48).toString('latin1')));
const hong = []; for (let o = 0; o &lt; 80; o += 16) if (!sau.subarray(o, o + 16).equals(flash.subarray(o, o + 16))) hong.push(o / 16);
console.log(&#96;  Số khối bị hỏng: &#36;{hong.length} (khối số &#36;{hong.join(', ')}), còn lại nguyên vẹn.&#96;);
console.log('  Không có thông báo lỗi nào: CPU cứ nhận rác. Muốn phát hiện thì phải có chữ ký (secure boot).&#92;n');

console.log('[4] Chép bản mã sang địa chỉ khác (tráo khối) không giải mã ra gì có nghĩa');
const khoiA = maHoaKhoi(Buffer.from('lenh=mo-khoa-cua;', 'utf8').subarray(0, 16), 0x3000);
const saiDiaChi = giaiMaKhoi(khoiA, 0x4000);
console.log('  Giải mã đúng địa chỉ : ' + JSON.stringify(giaiMaKhoi(khoiA, 0x3000).toString('utf8')));
console.log('  Giải mã sai địa chỉ  : ' + JSON.stringify(saiDiaChi.toString('latin1').replace(/[^&#92;x20-&#92;x7e]/g, '?')));</code></pre>
<pre><code class="language-bash">node 04-ma-hoa-flash.mjs</code></pre>
<div class="out">=== 04. MÃ HOÁ FLASH (XTS-AES-256, tweak = địa chỉ) ===

[1] Kẻ đọc trộm dùng esptool đọc nguyên flash. Có gì trong đó?
  Bản chưa mã hoá  chứa "wifi_pass": true   chứa "api_key": true
  Bản đã mã hoá    chứa "wifi_pass": false  chứa "api_key": false
  16 byte đầu, bản gốc : 77696669 5f737369 643d4e68 6143756f
  16 byte đầu, đã mã hoá: 83056875 4a417c55 dffda66c dc0e99ac

[2] Vì sao cần tweak (địa chỉ)? Cùng nội dung ở hai địa chỉ khác nhau
  Cùng khối 'LAP LAI LAP LAI!' đặt ở 0x1000 và 0x2000:
  Mã hoá KHÔNG tweak (kiểu ECB): bản mã ở hai địa chỉ giống nhau? true  (ECB không có tham số địa chỉ ⇒ kẻ xấu thấy chỗ nào lặp lại)
  Mã hoá CÓ tweak địa chỉ      : bản mã ở hai địa chỉ giống nhau? false

[3] Mã hoá KHÔNG phải là chữ ký: kẻ xấu lật 1 byte của bản mã (không cần khoá)
  Khối 0 (byte 0–15)  : "wifi_ssid=NhaCuo"
  Khối 1 (byte 16–31) : "??I?D???8?!}WZ8N"   &lt;- bị hỏng thành rác
  Khối 2 (byte 32–47) : "-Khau-Wifi-42;ap"
  Số khối bị hỏng: 1 (khối số 1), còn lại nguyên vẹn.
  Không có thông báo lỗi nào: CPU cứ nhận rác. Muốn phát hiện thì phải có chữ ký (secure boot).

[4] Chép bản mã sang địa chỉ khác (tráo khối) không giải mã ra gì có nghĩa
  Giải mã đúng địa chỉ : "lenh=mo-khoa-cua"
  Giải mã sai địa chỉ  : "|d|??O????3r!??k"</div>
<p><strong>Đọc kết quả.</strong> [1] Tìm chuỗi <code>wifi_pass</code> trong bản mã: không thấy. [2] ECB không có tham số địa chỉ nên cùng nội dung luôn ra cùng bản mã dù đặt ở đâu: ta mã hoá cùng một khối hai lần (một lần "ở 0x1000", một lần "ở 0x2000", địa chỉ bị bỏ qua) và ra kết quả y hệt, nên lộ chỗ lặp. Có tweak theo địa chỉ thì cùng khối ở hai địa chỉ cho bản mã khác nhau. [3] Quan trọng nhất: kẻ xấu <strong>không cần khoá</strong> vẫn lật được một byte trong bản mã, và đúng một khối 16 byte biến thành rác, còn các khối khác nguyên vẹn. Không có lỗi báo, CPU nhận rác như dữ liệu thật. Vì vậy mã hoá <em>không thay</em> được chữ ký; hai thứ đi cùng nhau, và ESP-IDF cũng khuyên dùng khởi động an toàn cùng mã hoá flash.</p>
<table>
<thead><tr><th></th><th>Chế độ phát triển (Development)</th><th>Chế độ phát hành (Release)</th></tr></thead>
<tbody>
<tr><td>Mục đích</td><td>Lúc đang lập trình: vẫn nạp lại bản chưa mã hoá được</td><td>Hàng sản xuất</td></tr>
<tr><td>Nạp bản chưa mã hoá qua UART</td><td>Được: bootloader sẽ mã hoá giúp (gián tiếp lộ được nội dung)</td><td>Không. Bản mới chỉ đi qua OTA (máy tự mã hoá trước khi ghi flash) hoặc nạp bản đã mã hoá sẵn nếu bạn giữ khoá</td></tr>
<tr><td>Đóng khoá đếm <code>FLASH_CRYPT_CNT</code></td><td>Không đóng. Theo tài liệu, tắt mã hoá bằng cách đốt <code>FLASH_CRYPT_CNT</code> chỉ làm được ba lần mỗi chip</td><td>Đóng (khoá ghi): không tắt được</td></tr>
</tbody>
</table>
<p>Nếu <strong>bật mã hoá flash rồi lại nạp bản chưa mã hoá</strong>, tài liệu cảnh báo thiết bị sẽ khởi động lặp lại với lỗi kiểu <code>flash read err, 1000</code> hoặc <code>invalid header</code> (gọi là soft-brick: "cục gạch mềm"). Ở chế độ phát triển có thể gỡ bằng cách đốt <code>FLASH_CRYPT_CNT</code>, nhưng chỉ được vài lần. Một lý do nữa để đừng thử trực tiếp trên máy duy nhất của bạn.</p>
<div class="callout ok"><p><strong>Một mẹo thiết kế.</strong> Khoá nằm trong eFuse nên mã hoá flash bảo vệ cả mật khẩu Wi-Fi hay khoá API lưu trong flash, nhưng kẻ có <em>chính thiết bị đang chạy</em> thì thiết bị tự giải mã khi chạy. Nên bí mật dùng chung cả đội máy (một khoá cho tất cả) vẫn là thiết kế tồi, đúng như bài 14.1 đã cảnh báo.</p></div>

<h3>5. OTA có chữ ký và chống hạ cấp</h3>
<p>Tình huống thật: bạn phát hành firmware 1.2 có lỗ hổng. Bạn vá ở 1.3. Kẻ xấu cho máy tải về lại <strong>1.2</strong>: bản chính chủ, chữ ký <em>thật</em>, lỗi y nguyên. Chữ ký không cứu được, vì chữ ký chỉ nói "bản này do hãng ký", không nói "bản này còn mới". Đó là <strong>tấn công hạ cấp</strong> (rollback/downgrade attack). Cách chặn trên ESP32 là <strong>chống hạ cấp</strong> (anti-rollback): mỗi app mang một "<code>secure_version</code>" (số phiên bản bảo mật); chip nhớ số lớn nhất từng chạy trong eFuse (bằng số bit 1 như mục 2); bootloader chỉ chọn app có số lớn hơn hoặc bằng. Theo ESP-IDF, bật bằng tuỳ chọn <code>CONFIG_BOOTLOADER_APP_ANTI_ROLLBACK</code>; số phiên bản đặt ở <code>CONFIG_BOOTLOADER_APP_SECURE_VERSION</code>; app mới phải tự "xác nhận" (<code>esp_ota_mark_app_valid_cancel_rollback()</code>) sau khi tự kiểm xong thì chip mới nâng số trong eFuse; và tối đa 32 lần nâng. Cần bật cả <code>CONFIG_BOOTLOADER_APP_ROLLBACK_ENABLE</code> (xem bài 11.5) thì bước "xác nhận" mới có nghĩa: không bật thì app không có trạng thái "chờ xác nhận", nên lời gọi xác nhận không có tác dụng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tải về khe trống</span><span class="lz-d">Chỉ ghi vào khe OTA không chạy (bài 11.5). Máy đang chạy bản cũ vẫn sống nếu rớt mạng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm rẻ trước</span><span class="lz-d">Dấu nhận diện (magic), kích thước, secure_version so với eFuse. Sai thì bỏ ngay, đỡ tải tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm mã băm rồi chữ ký</span><span class="lz-d">SHA-256 của ảnh có khớp tiêu đề không; chữ ký có đúng khoá đã neo trong eFuse không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi khe, chạy, tự kiểm, xác nhận</span><span class="lz-d">Đạt thì đánh dấu hợp lệ và nâng số trong eFuse. Không đạt thì quay về khe cũ.</span></div>
</div>
<p>Chữ ký được kiểm lúc nào? Theo sơ đồ trên, bước 1 ghi cả ảnh vào khe phụ; bước 3 mới kiểm chữ ký trên ảnh đã tải xong đó. Trong lúc nằm ở khe phụ, ảnh <strong>chưa được phép chạy</strong>: máy vẫn khởi động từ khe cũ cho tới khi ảnh qua cổng kiểm. Bên gọi (mã OTA của bạn) kiểm chữ ký RSA-PSS (mbedTLS hoặc phần cứng) trên ảnh đã tải xong rồi truyền kết quả vào <code>chu_ky_dung</code>; bootloader còn kiểm lại mỗi lần khởi động.</p>
<p>Đây là cổng kiểm bằng C thuần. Nó nằm trong <code>ota_gate.h</code>, gồm SHA-256 tự viết (đối chiếu với vector chuẩn) và hàm <code>ota_cong_kiem</code> trả về lý do từ chối. <strong>Chính tệp này sẽ được dán nguyên vào sketch ESP32 ở mục 🔌</strong>: cùng một mã chạy ở hai nơi, đúng cách người làm firmware chuyên nghiệp kiểm thử logic trên máy tính trước khi nạp vào chip. Các phần cần biết: <code>static</code> là hàm chỉ dùng trong tệp này; <code>uint32_t</code> là số nguyên không dấu 32 bit; <code>memcmp</code> so hai vùng nhớ từng byte; <code>enum</code> là tập tên có giá trị số.</p>
<pre><code class="language-c">// ota_gate.h — "cổng kiểm" trước khi chấp nhận một bản OTA. C thuần, chạy được trên máy tính VÀ trong sketch ESP32.
#ifndef OTA_GATE_H
#define OTA_GATE_H
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct { uint32_t tong[8]; uint8_t khoi[64]; uint32_t n_khoi; uint64_t tong_byte; } sha256_t;

static const uint32_t SHA_K[64] = {
 0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
 0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
 0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
 0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2 };
#define ROR(x, n) (((x) &gt;&gt; (n)) | ((x) &lt;&lt; (32 - (n))))

static void sha256_khoi(sha256_t *s) {
    uint32_t w[64], a, b, c, d, e, f, g, h;
    for (int i = 0; i &lt; 16; i++)
        w[i] = ((uint32_t)s-&gt;khoi[4*i] &lt;&lt; 24) | ((uint32_t)s-&gt;khoi[4*i+1] &lt;&lt; 16) | ((uint32_t)s-&gt;khoi[4*i+2] &lt;&lt; 8) | s-&gt;khoi[4*i+3];
    for (int i = 16; i &lt; 64; i++) {
        uint32_t s0 = ROR(w[i-15], 7) ^ ROR(w[i-15], 18) ^ (w[i-15] &gt;&gt; 3);
        uint32_t s1 = ROR(w[i-2], 17) ^ ROR(w[i-2], 19) ^ (w[i-2] &gt;&gt; 10);
        w[i] = w[i-16] + s0 + w[i-7] + s1;
    }
    a = s-&gt;tong[0]; b = s-&gt;tong[1]; c = s-&gt;tong[2]; d = s-&gt;tong[3]; e = s-&gt;tong[4]; f = s-&gt;tong[5]; g = s-&gt;tong[6]; h = s-&gt;tong[7];
    for (int i = 0; i &lt; 64; i++) {
        uint32_t t1 = h + (ROR(e, 6) ^ ROR(e, 11) ^ ROR(e, 25)) + ((e &amp; f) ^ (~e &amp; g)) + SHA_K[i] + w[i];
        uint32_t t2 = (ROR(a, 2) ^ ROR(a, 13) ^ ROR(a, 22)) + ((a &amp; b) ^ (a &amp; c) ^ (b &amp; c));
        h = g; g = f; f = e; e = d + t1; d = c; c = b; b = a; a = t1 + t2;
    }
    s-&gt;tong[0] += a; s-&gt;tong[1] += b; s-&gt;tong[2] += c; s-&gt;tong[3] += d; s-&gt;tong[4] += e; s-&gt;tong[5] += f; s-&gt;tong[6] += g; s-&gt;tong[7] += h;
}
static void sha256_bat_dau(sha256_t *s) {
    static const uint32_t H0[8] = {0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19};
    memcpy(s-&gt;tong, H0, sizeof H0); s-&gt;n_khoi = 0; s-&gt;tong_byte = 0;
}
static void sha256_them(sha256_t *s, const uint8_t *p, uint32_t n) {
    for (uint32_t i = 0; i &lt; n; i++) {
        s-&gt;khoi[s-&gt;n_khoi++] = p[i]; s-&gt;tong_byte++;
        if (s-&gt;n_khoi == 64) { sha256_khoi(s); s-&gt;n_khoi = 0; }
    }
}
static void sha256_xong(sha256_t *s, uint8_t out[32]) {
    uint64_t bit = s-&gt;tong_byte * 8;
    uint8_t d = 0x80; sha256_them(s, &amp;d, 1);
    d = 0; while (s-&gt;n_khoi != 56) sha256_them(s, &amp;d, 1);
    for (int i = 7; i &gt;= 0; i--) { uint8_t b = (uint8_t)(bit &gt;&gt; (8 * i)); sha256_them(s, &amp;b, 1); }
    for (int i = 0; i &lt; 8; i++) { out[4*i] = (uint8_t)(s-&gt;tong[i] &gt;&gt; 24); out[4*i+1] = (uint8_t)(s-&gt;tong[i] &gt;&gt; 16); out[4*i+2] = (uint8_t)(s-&gt;tong[i] &gt;&gt; 8); out[4*i+3] = (uint8_t)s-&gt;tong[i]; }
}

// ---- Tiêu đề bản OTA (mô hình) ----
typedef struct { uint32_t magic; uint32_t secure_version; uint32_t size; uint8_t sha256[32]; } ota_hdr_t;
#define OTA_MAGIC 0x4F544131u   /* "OTA1" */

typedef enum { OTA_OK = 0, OTA_SAI_MAGIC, OTA_SAI_KICH_THUOC, OTA_SAI_MA_BAM, OTA_SAI_CHU_KY, OTA_HA_CAP } ota_kq_t;

// anh = ảnh ĐÃ TẢI XONG vào khe OTA phụ (chưa được chạy; chỉ chạy sau khi qua cổng này).
// chu_ky_dung: bên gọi kiểm chữ ký RSA-PSS (mbedtls/phần cứng) trên ảnh đã tải xong ở khe OTA rồi truyền kết quả vào đây;
//   bootloader còn kiểm lại chữ ký mỗi lần khởi động.
// secure_version_chip: số bit 1 đã đốt trong eFuse. Thứ tự kiểm: rẻ trước (magic, kích thước, phiên bản), đắt sau (mã băm, chữ ký).
static ota_kq_t ota_cong_kiem(const ota_hdr_t *h, const uint8_t *anh, uint32_t anh_len, int chu_ky_dung, uint32_t secure_version_chip, uint32_t kich_thuoc_khe_toi_da) {
    if (h-&gt;magic != OTA_MAGIC) return OTA_SAI_MAGIC;
    if (h-&gt;size != anh_len || h-&gt;size &gt; kich_thuoc_khe_toi_da) return OTA_SAI_KICH_THUOC;
    if (h-&gt;secure_version &lt; secure_version_chip) return OTA_HA_CAP;
    sha256_t s; uint8_t dg[32]; sha256_bat_dau(&amp;s); sha256_them(&amp;s, anh, anh_len); sha256_xong(&amp;s, dg);
    if (memcmp(dg, h-&gt;sha256, 32) != 0) return OTA_SAI_MA_BAM;
    if (!chu_ky_dung) return OTA_SAI_CHU_KY;
    return OTA_OK;
}
static const char *ota_ten(ota_kq_t k) {
    switch (k) { case OTA_OK: return "CHAP NHAN"; case OTA_SAI_MAGIC: return "TU CHOI: sai magic"; case OTA_SAI_KICH_THUOC: return "TU CHOI: sai kich thuoc";
                 case OTA_SAI_MA_BAM: return "TU CHOI: ma bam khong khop"; case OTA_SAI_CHU_KY: return "TU CHOI: chu ky sai"; default: return "TU CHOI: ha cap (secure_version thap hon chip)"; }
}
#endif</code></pre>
<p>Hàm chính in các tình huống. Lưu ý <code>chu_ky_dung</code>: việc kiểm RSA-PSS nặng nên trong chip nó do thư viện mbedTLS hoặc phần cứng làm; ở đây ta coi như đã có kết quả để tập trung vào <em>chính sách</em> quyết định:</p>
<pre><code class="language-c">// 03 — Cổng kiểm OTA: chạy ĐÚNG hàm ota_cong_kiem() trong ota_gate.h (cùng mã sẽ dán vào sketch ESP32).
#include &lt;stdio.h&gt;
#include "ota_gate.h"

static void in_hex(const uint8_t *p, int n) { for (int i = 0; i &lt; n; i++) printf("%02x", p[i]); }
static ota_hdr_t lam_hdr(uint32_t sv, const uint8_t *anh, uint32_t n) {
    ota_hdr_t h; h.magic = OTA_MAGIC; h.secure_version = sv; h.size = n;
    sha256_t s; sha256_bat_dau(&amp;s); sha256_them(&amp;s, anh, n); sha256_xong(&amp;s, h.sha256); return h;
}

int main(void) {
    printf("=== 03. CỔNG KIỂM OTA ===&#92;n&#92;n");
    printf("[0] Tự kiểm SHA-256 với vector chuẩn (so với: printf abc | shasum -a 256)&#92;n");
    { sha256_t s; uint8_t d[32]; sha256_bat_dau(&amp;s); sha256_them(&amp;s, (const uint8_t *)"abc", 3); sha256_xong(&amp;s, d); printf("  sha256(&#92;"abc&#92;") = "); in_hex(d, 32); printf("&#92;n&#92;n"); }

    const uint32_t KHE = 1310720;          // ví dụ: khe OTA 1,25 MB
    uint8_t anh[200]; for (int i = 0; i &lt; 200; i++) anh[i] = (uint8_t)(i * 7 + 3);
    uint32_t chip = 3;                      // chip đã đốt 3 bit: secure_version = 3
    printf("Chip đang nhớ secure_version = %u&#92;n&#92;n", chip);

    printf("[1] Các tình huống (chữ ký coi như đã kiểm xong ở bước khác, cờ chu_ky_dung)&#92;n");
    ota_hdr_t ok = lam_hdr(4, anh, 200);
    printf("  a) bản hợp lệ, secure_version=4, chữ ký đúng     : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 200, 1, chip, KHE)));

    uint8_t hong[200]; memcpy(hong, anh, 200); hong[100] ^= 0x01;
    printf("  b) tải lỗi: đổi 1 bit ở byte 100                 : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, hong, 200, 1, chip, KHE)));

    printf("  c) tải thiếu (chỉ nhận 150 trên 200 byte)         : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 150, 1, chip, KHE)));

    printf("  d) chữ ký sai (kẻ xấu ký bằng khoá lạ)           : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 200, 0, chip, KHE)));

    ota_hdr_t cu = lam_hdr(2, anh, 200);
    printf("  e) bản CŨ có chữ ký THẬT, secure_version=2        : %s&#92;n", ota_ten(ota_cong_kiem(&amp;cu, anh, 200, 1, chip, KHE)));

    printf("  f) cùng bản cũ, nhưng chip chưa bật anti-rollback (chip=0): %s&#92;n", ota_ten(ota_cong_kiem(&amp;cu, anh, 200, 1, 0, KHE)));

    ota_hdr_t lon = lam_hdr(4, anh, 200); lon.size = KHE + 1;
    printf("  g) tiêu đề khai kích thước vượt khe OTA            : %s&#92;n", ota_ten(ota_cong_kiem(&amp;lon, anh, 200, 1, chip, KHE)));

    ota_hdr_t lam = ok; lam.magic = 0x12345678u;
    printf("  h) sai magic (không phải gói OTA)                  : %s&#92;n", ota_ten(ota_cong_kiem(&amp;lam, anh, 200, 1, chip, KHE)));
    return 0;
}</code></pre>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o 03-cong-ota 03-cong-ota.c
./03-cong-ota</code></pre>
<div class="out">=== 03. CỔNG KIỂM OTA ===

[0] Tự kiểm SHA-256 với vector chuẩn (so với: printf abc | shasum -a 256)
  sha256("abc") = ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad

Chip đang nhớ secure_version = 3

[1] Các tình huống (chữ ký coi như đã kiểm xong ở bước khác, cờ chu_ky_dung)
  a) bản hợp lệ, secure_version=4, chữ ký đúng     : CHAP NHAN
  b) tải lỗi: đổi 1 bit ở byte 100                 : TU CHOI: ma bam khong khop
  c) tải thiếu (chỉ nhận 150 trên 200 byte)         : TU CHOI: sai kich thuoc
  d) chữ ký sai (kẻ xấu ký bằng khoá lạ)           : TU CHOI: chu ky sai
  e) bản CŨ có chữ ký THẬT, secure_version=2        : TU CHOI: ha cap (secure_version thap hon chip)
  f) cùng bản cũ, nhưng chip chưa bật anti-rollback (chip=0): CHAP NHAN
  g) tiêu đề khai kích thước vượt khe OTA            : TU CHOI: sai kich thuoc
  h) sai magic (không phải gói OTA)                  : TU CHOI: sai magic</div>
<p><strong>Đọc kết quả.</strong> Mục [0] cho mã băm của chuỗi "abc" khớp giá trị chuẩn (bạn so bằng lệnh <code>printf abc | shasum -a 256</code>). a: bản hợp lệ chạy. b, c: tải lỗi hay thiếu bị phát hiện bằng mã băm/kích thước. d: chữ ký sai. <strong>e: bản cũ có chữ ký thật bị chặn nhờ so với số trong chip. f: cùng bản đó nhưng chip chưa bật chống hạ cấp thì được nhận</strong>: chữ ký đúng vẫn không đủ. g, h: tiêu đề bẩn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ghi bản mới đè lên khe đang chạy để tiết kiệm bộ nhớ.</strong> Rớt điện giữa chừng là máy mất cả bản cũ lẫn bản mới. Luôn ghi vào khe còn lại (bài 11.5), kiểm xong mới đổi khe khởi động. Và nhớ: nâng <code>secure_version</code> là không quay lại, nên chỉ nâng khi bản mới đã được xác nhận chạy tốt.</p></div>
<div class="callout warn"><p><strong>Liên quan và một vụ việc thật.</strong> Muốn xem chi tiết quản lý bản cập nhật trong thực tế (rollout từng đợt, canary), xem lại <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">bài 11.5</a>. Muốn phía backend phát bản có ký, xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-2-backend-node">bài 13.2</a>. Ca xe Jeep Cherokee (2015) cho thấy tại sao: hai nhà nghiên cứu Charlie Miller và Chris Valasek điều khiển xe từ xa qua hệ giải trí Uconnect, và Fiat Chrysler thu hồi khoảng 1,4 triệu xe; theo bài trình bày của hai người, họ còn nạp được firmware đã sửa vào một chip phụ trong đầu máy. Bài học: đường cập nhật firmware mà không kiểm nguồn gốc thì cũng là một đường vào.</p></div>

<h3>6. Không thể quay lại: cách đi qua những quyết định một chiều</h3>
<p>Gom mọi thứ ở trên: phần lớn nút bật bảo mật là đốt eFuse. Bảng này là "bản đồ mìn" của bài:</p>
<table>
<thead><tr><th>Quyết định</th><th>Đảo lại được không</th><th>Cái giá khi làm sai</th></tr></thead>
<tbody>
<tr><td>Bật khởi động an toàn v2 (đốt mã băm khoá)</td><td>Không</td><td>Mất khoá riêng (hoặc ký nhầm khoá) thì thiết bị không nhận được cập nhật nào nữa</td></tr>
<tr><td>Thu hồi một khoá</td><td>Không</td><td>Thu hồi khi bản mới chưa chạy ổn ⇒ máy không khởi động được</td></tr>
<tr><td>Mã hoá flash ở chế độ phát hành</td><td>Không</td><td>Nạp nhầm bản chưa mã hoá ⇒ máy lặp khởi động</td></tr>
<tr><td>Tắt UART download mode</td><td>Không</td><td>Không còn cổng nạp cứu hộ qua UART</td></tr>
<tr><td>Nâng <code>secure_version</code></td><td>Không (chỉ nâng tiếp tối đa 32 lần)</td><td>Bản có lỗi nhưng đã được xác nhận thì không quay về bản cũ được</td></tr>
<tr><td>Khoá cổng gỡ lỗi mức cao nhất (như RDP mức 2 của STM32, nhắc ở 14.1)</td><td>Không</td><td>Chính bạn cũng không gỡ lỗi được nữa</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy hy sinh + chế độ phát triển</div><div class="lz-nsub">Thử toàn bộ quy trình ký, nạp, OTA trên 2–3 board hỏng được. Chưa đốt gì trên máy sản phẩm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khoá: sinh, sao lưu, kiểm khôi phục</div><div class="lz-nsub">Hai bản sao ngoại tuyến ở hai nơi. Thử thật rằng sao lưu ký được bản mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đốt thử trên 1 máy sản phẩm</div><div class="lz-nsub">Chạy toàn bộ: ký, OTA lên bản kế tiếp, thu hồi khoá thử (nếu có). Chỉ rồi mới làm hàng loạt.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đốt hàng loạt ở nhà máy bằng script</div><div class="lz-nsub">Một script duy nhất, ghi lại trạng thái eFuse của từng số serial. Không gõ tay.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm cuối + giao</div><div class="lz-nsub">Đọc lại eFuse, kiểm bit đã đốt đúng ý, ô không dùng đã thu hồi/khoá, rồi mới đóng thùng.</div></div></div>
</div>
<div class="note-ct"><p><strong>Lấy từ chính dự án của bạn.</strong> Web cuongthai.com chạy trên VPS: nếu hỏng thì bạn khôi phục bản sao lưu và triển khai lại, tốn vài giờ. Thiết bị đã bán thì không có "khôi phục". Đó là lý do ở công ty phần cứng, các quyết định ở bảng trên được viết thành tài liệu và có người thứ hai duyệt trước khi chạy lệnh đốt.</p></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">Wokwi, dự án ESP32 mới</a> (chạy không cần đăng nhập). <strong>Lưu ý:</strong> bạn không thể thử bật khởi động an toàn thật ở đây (đó là việc của chip thật có eFuse). Phần mô phỏng được là <strong>logic quyết định chấp nhận bản OTA</strong>, chính là hàm <code>ota_cong_kiem</code> đã chạy ở mục 5.</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân ⇒ chân</th></tr></thead>
<tbody>
<tr><td>ESP32 DevKit (có sẵn trong dự án mới)</td><td>Không cần nối dây ngoài. Chỉ dùng Serial Monitor (cổng nối tiếp ảo).</td></tr>
</tbody>
</table>
<p>Tạo thêm một tệp tên <code>ota_gate.h</code> trong Wokwi (nút dấu cộng cạnh tab <code>sketch.ino</code>), dán nội dung <code>ota_gate.h</code> ở mục 5 vào đó. Rồi dán mã sau vào <code>sketch.ino</code> và bấm ▶:</p>
<pre><code class="language-cpp">// sketch.ino (ESP32, Wokwi): chạy cổng kiểm OTA của bài trên chip thật (đã mô phỏng).
// Tạo thêm một tệp tên ota_gate.h trong dự án Wokwi và dán nội dung ota_gate.h vào đó.
#include &lt;Arduino.h&gt;
#include "esp_ota_ops.h"
#include "ota_gate.h"

static ota_hdr_t lamHdr(uint32_t sv, const uint8_t *anh, uint32_t n) {
  ota_hdr_t h;
  h.magic = OTA_MAGIC; h.secure_version = sv; h.size = n;
  sha256_t s; sha256_bat_dau(&amp;s); sha256_them(&amp;s, anh, n); sha256_xong(&amp;s, h.sha256);
  return h;
}

void setup() {
  Serial.begin(115200);
  delay(500);
  const esp_partition_t *p = esp_ota_get_running_partition();   // phân vùng đang chạy (xem 11.5)
  Serial.printf("Chip: %s, phan vung dang chay: %s @ 0x%x&#92;n", ESP.getChipModel(), p-&gt;label, (unsigned)p-&gt;address);

  uint8_t anh[200];
  for (int i = 0; i &lt; 200; i++) anh[i] = (uint8_t)(i * 7 + 3);
  const uint32_t chip = 3, KHE = 1310720;

  ota_hdr_t ok = lamHdr(4, anh, 200);
  ota_hdr_t cu = lamHdr(2, anh, 200);
  uint8_t hong[200]; memcpy(hong, anh, 200); hong[100] ^= 1;

  Serial.printf("a) hop le        : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, anh, 200, 1, chip, KHE)));
  Serial.printf("b) tai loi 1 bit : %s&#92;n", ota_ten(ota_cong_kiem(&amp;ok, hong, 200, 1, chip, KHE)));
  Serial.printf("e) ban cu co ky  : %s&#92;n", ota_ten(ota_cong_kiem(&amp;cu, anh, 200, 1, chip, KHE)));
}
void loop() {}</code></pre>
<p><strong>Bạn sẽ thấy</strong> (mô tả kỳ vọng, không phải kết quả đã chạy ở đây): dòng đầu in tên chip và tên phân vùng đang chạy (thường là <code>app0</code>, tuỳ bảng phân vùng); ba dòng sau lần lượt là <code>CHAP NHAN</code>, <code>TU CHOI: ma bam khong khop</code> và <code>TU CHOI: ha cap (secure_version thap hon chip)</code>, giống các dòng a, b, e của demo 03.</p>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống demo 03 ở trên.) Nếu có board ESP32 thật: <strong>đừng</strong> đốt eFuse trên board duy nhất của bạn. Hãy đọc trước phần Security của tài liệu ESP-IDF (link ở cuối bài), và nếu thử thì làm theo thứ tự ở mục 6.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Khoá ký không nằm trên laptop của ai.</strong> Nó nằm trong HSM hoặc dịch vụ quản lý khoá; máy build gửi bản cần ký lên, nhận lại chữ ký. Quyền ký bản phát hành thường cần hai người duyệt.</li>
<li><strong>Hai loại máy:</strong> máy phát triển (chế độ phát triển, vẫn nạp lại được) và máy sản xuất (đã đốt, đã khoá). Cấm lẫn hai loại.</li>
<li><strong>Nhà máy có "trạm đốt eFuse"</strong>: một script duy nhất đốt, kiểm lại, và ghi nhật ký theo số serial (lô nào, khoá nào, thời điểm nào). Khi có sự cố thì biết đúng những máy bị ảnh hưởng.</li>
<li><strong>Phát hành theo đợt:</strong> bản vá bảo mật đi qua nhóm nhỏ trước (canary, bài 11.5) rồi mới đến cả đội; chỉ nâng <code>secure_version</code> khi bản đã được xác nhận ổn.</li>
<li><strong>Tài liệu và quy chuẩn:</strong> thiết bị IoT tiêu dùng thường được đánh giá theo các bộ yêu cầu bảo mật (ví dụ ETSI EN 303 645, trong đó có yêu cầu giữ phần mềm được cập nhật an toàn). Ở đó, "có cơ chế cập nhật có ký" là hạng mục được hỏi.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Secure boot khác mã hoá flash ở chỗ nào?"</strong> Secure boot trả lời "đây có đúng mã của hãng không" (xác thực + toàn vẹn, bằng chữ ký), mã hoá flash trả lời "ai đọc được flash có hiểu gì không" (bí mật). Mã hoá không cho biết có bị sửa không (demo 04: lật một byte vẫn ra rác không báo lỗi); chữ ký không giấu nội dung. Cần cả hai.</li>
<li><strong>"Bản cũ có chữ ký hợp lệ nhưng có lỗ hổng. Làm sao ngăn kẻ xấu cài lại?"</strong> Chống hạ cấp: mỗi app mang số phiên bản bảo mật, chip nhớ số lớn nhất đã xác nhận trong eFuse (bằng số bit 1, vì eFuse chỉ ghi một chiều), bootloader từ chối app nhỏ hơn. Chữ ký chỉ chứng minh nguồn gốc, không chứng minh độ mới.</li>
<li><strong>"Khoá ký bị lộ thì sao?"</strong> Nếu chip hỗ trợ nhiều khoá (ví dụ ESP32-S3 tới ba khoá) và đã đốt sẵn khoá dự phòng thì ký bản OTA bằng khoá mới, rồi thu hồi khoá cũ. Nếu chỉ có một khoá thì không có cách thu hồi: ESP32 cổ điển (revision v3.0) chỉ có một ô mã băm khoá và không revoke được, nên khoá ký hỏng là mất cả đội máy; muốn có khoá dự phòng phải chọn chip như ESP32-S3 từ đầu. Vì thế phải chốt số khoá từ lúc thiết kế, lưu khoá riêng ở HSM, và thu hồi các ô không dùng trước khi giao máy.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-chuoi-tin-cay.mjs</code>. Thêm <strong>Ca 6</strong> cuối tệp: app chính hãng nhưng cắt mất 10 byte cuối (<code>const appCat = kyAnh(app, hang); appCat.noiDung = app.subarray(0, app.length - 10); khoiDong('ca 6', kyAnh(boot, hang), appCat, efuse);</code>). Dự đoán rồi chạy.</li>
<li>Mở <code>02-efuse.c</code>, đổi mảng thành <code>ung_vien[] = {1, 2, 3, 4, 5}</code> và điều kiện vòng lặp <code>i &lt; 3</code> thành <code>i &lt; 5</code>. Biên dịch và chạy.</li>
<li>Mở <code>03-cong-ota.c</code>, đổi <code>uint32_t chip = 3;</code> thành <code>chip = 5;</code>, chạy lại, rồi giải thích vì sao dòng a) đổi kết quả.</li>
<li>Trong <code>05-thu-hoi-khoa.mjs</code>, ở cấu hình B bỏ dòng <code>chipB.revoke[0] = 1;</code>, chạy lại. Điều gì xảy ra với bản ký bằng khoá #0 lộ?</li>
</ol><p><strong>Đạt khi:</strong> (1) Ca 6 in <code>TỪ CHỐI: chữ ký không khớp nội dung</code>; (2) dòng <code>app có secure_version=2</code> in <code>BỊ TỪ CHỐI</code> và dòng với 5 in <code>ĐƯỢC CHẠY</code>; (3) với <code>chip = 5</code> dòng a) in <code>TU CHOI: ha cap</code>; (4) kẻ xấu cầm khoá #0 lại <code>CHO CHẠY</code>, chứng tỏ bit thu hồi mới là thứ chặn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Chain of trust (chuỗi tin cậy)</span><span class="v">Mỗi giai đoạn khởi động chỉ chạy giai đoạn sau khi đã kiểm tra nó.</span></div>
<div class="kv"><span class="k">Root of trust (gốc tin cậy)</span><span class="v">Phần không sửa được (ROM + eFuse) làm điểm xuất phát của chuỗi.</span></div>
<div class="kv"><span class="k">eFuse (cầu chì điện tử)</span><span class="v">Bộ nhớ ghi một lần: bit chỉ đi từ 0 lên 1, không xoá.</span></div>
<div class="kv"><span class="k">Digital signature (chữ ký số)</span><span class="v">Tạo bằng khoá riêng, kiểm bằng khoá công khai; chứng minh nguồn gốc và nội dung nguyên vẹn.</span></div>
<div class="kv"><span class="k">Hash / digest (mã băm)</span><span class="v">"Vân tay" độ dài cố định của một dãy byte; đổi một bit là đổi hẳn.</span></div>
<div class="kv"><span class="k">Flash encryption (mã hoá flash)</span><span class="v">Mã hoá nội dung flash bằng khoá trong eFuse, giải mã trong suốt khi chạy.</span></div>
<div class="kv"><span class="k">Anti-rollback (chống hạ cấp)</span><span class="v">Chip nhớ phiên bản bảo mật lớn nhất; từ chối bản có số thấp hơn dù chữ ký đúng.</span></div>
<div class="kv"><span class="k">Revoke (thu hồi khoá)</span><span class="v">Đốt bit vô hiệu hoá vĩnh viễn một khoá ký đã lộ hoặc hết dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chuỗi tin cậy bắt đầu từ thứ không sửa được (ROM + eFuse); mỗi tầng kiểm tầng sau trước khi chạy.</li>
<li>eFuse chỉ ghi một chiều (0 lên 1): đó vừa là điểm mạnh (kẻ xấu không đổi được neo tin cậy) vừa là nguồn của các quyết định "không quay lại".</li>
<li>Khởi động an toàn v2 trên ESP32: chữ ký RSA-3072 PSS, chip chỉ giữ mã băm khoá công khai trong eFuse; khoá lạ hay nội dung bị sửa đều bị từ chối.</li>
<li>Mã hoá flash giấu nội dung nhưng không phát hiện sửa đổi; cần dùng cùng chữ ký.</li>
<li>OTA có chữ ký chưa đủ: phải thêm chống hạ cấp bằng số phiên bản bảo mật lưu trong eFuse.</li>
<li>Khoá ký là bí mật quý nhất: giữ ở HSM, có khoá dự phòng, thu hồi ô không dùng, và thử mọi bước trên máy hy sinh trước khi đốt.</li>
</ul>

<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/secure-boot-v2.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Secure Boot v2 (ESP32)</span><span class="lc-sub">Tài liệu chính thức: chuỗi kiểm chữ ký, khối chữ ký, eFuse, khởi tạo khoá.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/flash-encryption.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Flash Encryption (ESP32)</span><span class="lc-sub">Chế độ phát triển và phát hành, cách bật, các lỗi thường gặp khi nạp nhầm.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/ota.html" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — OTA và chống hạ cấp</span><span class="lc-sub">API cập nhật firmware, phiên bản bảo mật trong eFuse, xác nhận bản mới.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/efuse.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — eFuse Manager</span><span class="lc-sub">Cách đọc/ghi các trường eFuse bằng API và công cụ, kèm các cảnh báo.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án ESP32 mới</span><span class="lc-sub">Dán mã ở mục 🔌 để chạy cổng kiểm OTA, không cần đăng nhập.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.4 — Reliability in the field: brown-out, watchdog, remote logs|||14.4 — Độ tin cậy ngoài hiện trường: sụt áp, watchdog, log từ xa",
      slug: "emb-14-4-do-tin-cay",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu sụt áp làm chip hỏng thế nào, đọc lý do reset, lưu nhật ký sự cố sống sót khi mất điện, gửi log tối thiểu về server Node.js và thử nghiệm dài ngày bằng cách tua nhanh thời gian.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.4 · Reliability in the field</span>
<h2>A device out in the field has nobody to press Reset: to run for years it must detect faults, record them, recover and report by itself</h2>
<p class="lead">A circuit that works on your desk one evening says nothing about whether it will survive two years on a roof. This lesson teaches four things: how <strong>brown-out</strong> (a sag in supply voltage) harms a chip and how the chip protects itself; how to read the <strong>reset reason</strong> on every boot; how to <strong>store crash records</strong> so they survive even a power cut in the middle of the write; and how to <strong>send minimal logs</strong> to your Node.js server — then check all of it with <strong>long-running tests</strong> right on your computer.</p>

<h3>0. Devices that run for years: rare events will happen</h3>
<p>↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">Lesson 7.4</a> taught the <strong>watchdog</strong> (a countdown guard: if it is not “fed” in time it pulls the RESET pin) and the <code>.noinit</code> black box; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">lesson 5.5</a> showed the reset flags in <code>MCUSR</code>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">lesson 11.5</a> taught OTA (over-the-air firmware update) with rollback; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a> taught secure boot. This lesson combines them into one operator’s question: <em>“About 1,000 devices are running in customers’ homes — how do I know which one is healthy, which one is about to die, and why?”</em></p>
<p><strong>Everyday analogy.</strong> Nobody watches the corridor light bulb in an apartment block. It is “good enough” because people pass by every day and tell the guard when it is dead. A field IoT device has <em>nobody passing by</em>: if it does not report “I am broken”, nobody knows until the customer calls to complain. Reliability in the field means turning a “silent bulb” into a “bulb that calls out”.</p>
<p>One more point about scale: a fault that a single device meets once in ten years will, across thousands of devices, show up somewhere in the fleet every few days. For a fleet, “rare” means “certain to happen, just not yet known to which unit”.</p>
<p>Your real situation: in the IOT102 school lab, a servo (a motor that turns to an exact angle, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">IOT102 6.3</a>) starts moving and the whole Arduino board restarts. That is a small brown-out — you will understand it fully in section 1.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Detect</span><span class="lz-d">The chip notices something wrong: low voltage (BOD), a hung program (watchdog), a fatal error (panic).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Record</span><span class="lz-d">The reset reason and a little diagnostic data go to a place that survives restart (sections 2 and 3).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Recover</span><span class="lz-d">Restart cleanly, and if the fault keeps repeating, enter a safe mode instead of looping forever.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Report</span><span class="lz-d">Send a small boot report and a heartbeat to the server (section 4).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Patch</span><span class="lz-d">The server shows a common failure pattern → you fix it → OTA in small waves, with rollback (lessons 11.5, 14.3).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 3 · Cloud</span><span class="lz-v">Receives logs, counts reset reasons per device, raises alerts, drives OTA. Runs on your Node.js + PostgreSQL server.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Firmware</span><span class="lz-v">Reads the reset reason, writes the crash log, applies the “repeated failure → safe mode” policy, sends logs.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Hardware inside the chip</span><span class="lz-v">BOD (watches voltage), watchdog (watches the program), reset-reason flags. Works even when the firmware is broken.</span></div>
</div>
<p>How the outline maps to the sections:</p>
<table>
<thead><tr><th>Main idea</th><th>Section</th></tr></thead>
<tbody>
<tr><td>Devices that run for years</td><td>Section 0 (scale), section 1 (brown-out), section 6 (real incident)</td></tr>
<tr><td>Storing crashes</td><td>Section 2 (reset reason), section 3 (log in flash)</td></tr>
<tr><td>Minimal remote logs</td><td>Section 4</td></tr>
<tr><td>Long-running tests</td><td>Section 5</td></tr>
</tbody>
</table>

<h3>1. Brown-out: the water in the tank drops just when you start sprinkling</h3>
<p><strong>Analogy.</strong> Voltage is like the water level in a tank up on the roof; current is like the flow coming out. The pipe has some narrowness (internal resistance): open many taps at once and the water level at the end of the pipe <em>drops</em> even though the tank is full. A chip meets exactly that: a battery or power supply has an <strong>internal resistance</strong> R (the resistance inside it, plus the wires). When the load draws a large current I, the voltage at the chip pin drops by exactly <code>I × R</code> — Ohm’s law, which you learned in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">lesson 1.2</a>:</p>
<div class="callout ok"><code>V_chip_pin = V_supply − I × R_internal</code>. The larger the current and the resistance, the lower the voltage.</div>
<p><strong>What does “brown-out” mean?</strong> A brown-out is when the supply voltage falls below the minimum the chip needs to compute correctly, but has not reached zero (unlike a total black-out). Because it is “low but not off”, it is the most dangerous zone: the chip still runs, but runs wrongly.</p>
<h4>1.1 Why does it run wrongly? Inside the chip</h4>
<p>Transistors (semiconductor switches, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">lesson 3.5</a>) need enough voltage to change state fast enough. At low voltage every logic gate becomes slower, yet the clock keeps ticking at the same rate. Result: a calculation is latched before it has finished, the CPU reads a wrong instruction, writes a wrong memory cell. The ATmega328P datasheet (section “Speed Grades”) says it plainly: the maximum frequency depends on voltage — 20 MHz is guaranteed only at 4.5–5.5 V, 10 MHz is allowed from 2.7 V, and down at 1.8 V only up to 4 MHz. That is why the Arduino UNO (16 MHz) needs 5 V, and why 3.3 V AVR boards usually run the chip slower. Writing flash/EEPROM at low voltage is even worse: a cell may be half-written and the content corrupted with no error reported.</p>
<p>The chip has a built-in hardware “fire alarm”: the <strong>BOD — Brown-Out Detector</strong>. It is a comparator: one input receives the supply voltage divided down, the other receives a very stable reference level generated inside the chip (a bandgap reference — an on-chip voltage standard). When the supply falls through the threshold, the BOD <em>holds the chip in reset</em> — the CPU does not run, cannot write garbage — until the voltage rises a little above the threshold (this gap is called <strong>hysteresis</strong>, so that the chip does not flicker on and off around the threshold). Then the chip starts cleanly.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ATmega328P</span><span class="lz-v">The threshold is chosen with the <code>BODLEVEL</code> fuse bits; the datasheet lists three nominal levels: 1.8 V · 2.7 V · 4.3 V. When it trips, the <code>BORF</code> flag (bit 2 of <code>MCUSR</code>) is set so firmware can read it after the restart.</span></div>
<div class="lz-layer"><span class="lz-k">ESP32</span><span class="lz-v">Has a built-in brown-out detector, enabled by default; when it fires the chip resets and the reset reason reads <code>ESP_RST_BROWNOUT</code>; the serial port usually prints “Brownout detector was triggered”. The threshold is chosen in the project configuration (see <code>sdkconfig</code>).</span></div>
<div class="lz-layer"><span class="lz-k">In common</span><span class="lz-v">Hardware holds the chip in reset <em>before</em> the firmware can do anything wrong; firmware only learns about it through the reset-reason flag on the next boot. Note: if the voltage collapses very deep (or disappears entirely) below the power-on-reset threshold, the chip restarts as if power had just been applied and the flag reads POWERON, not BROWNOUT — see section 2.</span></div>
</div>

<h4>1.2 Run it: how far does one radio burst pull the voltage down?</h4>
<p>We simulate in C a hypothetical battery with internal resistance, a filter capacitor in parallel with the load, and a radio burst that draws a large current for a short time. This is an <strong>example with assumptions</strong> (not measurements of any real battery or chip): 3.00 V supply, 2.0 Ω internal resistance, 20 mA idle load, 300 mA burst, 2.70 V BOD threshold. The capacitor follows <code>dV/dt = ((Vs − V)/R − I_load) / C</code> in steps of 10 microseconds. The formula is just two ideas glued together: (1) the current the supply pushes through the internal resistance is <code>(Vs − V)/R</code> (Ohm’s law across that resistance); (2) the current flowing <em>into</em> the capacitor is the supply current minus the load current, and for a capacitor <code>i_C = C · dV/dt</code> (the capacitor lesson, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">lesson 2.2</a>) — so <code>dV/dt = (current_into_cap) / C</code>. If the notation is unfamiliar: the capacitor is a water bucket and <code>C</code> is the width of its base; the same surplus of water (current in − current out) raises or lowers the level (V) more slowly in a wide bucket (large C) than in a narrow one. Code excerpt from <code>01-sut-ap-bod.c</code>:</p>
<pre><code class="language-c">// one simulation step: voltage at the capacitor node
double dong_vao = (VS - V) / R_NOITRO;   // current the supply pushes in through its internal resistance
V += (dong_vao - I_PHAT) / C * DT;       // capacitor charges/discharges by (current in - load current)
if (V &lt; vmin) vmin = V;                  // remember the deepest dip</code></pre>
<p>Explaining the 3 lines: <code>V += x</code> means “V = V + x”; the capacitor is like a small bucket of water right next to the load — if the incoming current is larger than the load current the bucket fills, if smaller it drains and the voltage sags.</p>
<div class="out">=== 01. SỤT ÁP KHI PHÁT VÔ TUYẾN (mô hình ví dụ) ===
Giả định: Vs=3.00 V, R=2.0 ohm, nghỉ 20 mA, phát 300 mA, BOD=2.70 V
Áp lúc nghỉ = 2.96 V ; áp khi phát (không tụ) = 2.40 V

tu(uF)       cu phat(ms)  Vmin(V)      ket qua
0            0.4          2.400        BOD RESET
100          0.4          2.472        BOD RESET
470          0.4          2.765        song sot
1000         0.4          2.858        song sot
0            2.0          2.400        BOD RESET
100          2.0          2.400        BOD RESET
470          2.0          2.466        BOD RESET
1000         2.0          2.605        BOD RESET</div>
<p>Reading the result: <strong>with no capacitor</strong> the voltage drops at once to 2.40 V (below the 2.70 V threshold → reset). A 470 µF capacitor saves the <em>short</em> burst (0.4 ms) but <em>cannot save</em> the long one (2 ms), because the small bucket runs dry before the burst ends. Design lesson: a capacitor only covers very short current peaks; to ride through a long load you must lower the internal resistance (a stronger supply, shorter and thicker wires) or have the <em>software</em> avoid drawing heavy loads at the same time.</p>
<h4>1.3 The brown-out loop: dying and reviving forever</h4>
<p>More frightening than one reset is a <strong>loop</strong>: boot finishes → heavy load switches on → voltage sags → BOD holds reset → the load disappears so the voltage recovers → boot again → heavy load again… From the outside the device “works sometimes”, and never finishes its job.</p>
<div class="out">=== Vòng brown-out (không tụ, nguồn yếu) ===
lan    su kien                V(V)     trang thai
1      khoi dong xong         2.96     RUN
1      bat phat vo tuyen      2.40     BOD GIU RESET
1      tai mat, ap hoi        3.00     THOAT RESET
2      khoi dong xong         2.96     RUN
2      bat phat vo tuyen      2.40     BOD GIU RESET
2      tai mat, ap hoi        3.00     THOAT RESET
…
Tong so lan reset do sut ap: 4 / 4 lan thu</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — switching the brown-out detector off to silence the warning.</strong> ESP32 forums offer a tip: write <code>WRITE_PERI_REG(RTC_CNTL_BROWN_OUT_REG, 0)</code> to “stop the resets”. It only <em>muffles the fire alarm</em>: the power problem is still there, but now the chip runs on too little voltage — it can hang, corrupt flash, or read sensors wrongly with no warning at all. The right way: fix the supply (capacitors, wiring, a separate supply for motors/relays, a source rated for enough current), reduce transmit power, or serialize heavy loads.</p></div>
<div class="callout danger"><strong>Electrical safety.</strong> LiPo (lithium-polymer) batteries must never be short-circuited, punctured, charged with the wrong circuit or overheated — they can catch fire. Without someone to guide you, simulate only. For motors and relays: never connect them straight to a microcontroller pin (see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">lesson 7.1</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">lesson 9.4</a>), and use a separate supply (or a common ground with a filter capacitor) so the motor’s start-up current does not pull the chip’s voltage down. Do not touch 220 V mains by yourself.</div>
<p><strong>What if…?</strong> If you wire a servo straight to the 5 V pin of a board on a weak USB supply, when the servo starts to move it draws a current peak, the 5 V sags, the chip resets — and you see “the board restarts every time the servo jerks”. The proper fix is a separate supply for the servo, a common GND, and a large capacitor close to the servo.</p>
<p><strong>What if the internal resistance is not constant?</strong> The 2 Ω in the model above is not a constant of nature. A cold or nearly empty battery has an internal resistance several times that of a fresh battery at room temperature; long wires, oxidised connectors or poor solder joints add resistance over the years too. Real consequence in the field: a device that ran happily all summer starts resetting in winter (or at the end of the battery’s life) because the same radio burst now pulls the voltage below the BOD threshold. So size the capacitor and pick the BOD threshold for the <em>worst case</em> (cold, weak battery, biggest current peak), not for your workbench. Try changing <code>R_NOITRO</code> in <code>01-sut-ap-bod.c</code> from 2.0 to 4.0 and watch the same capacitor stop saving the device.</p>

<h3>2. On every boot, read the “birth certificate”: the reset reason</h3>
<p>Every microcontroller knows <em>why</em> it has just restarted. The information sits in a register of the reset-control block, and is not erased by that very reset (otherwise it would be useless). Professional firmware reads it on the first line of <code>setup()</code> — like an emergency doctor asking “why did you faint” before treating.</p>
<table>
<thead><tr><th>Reason</th><th>AVR (ATmega328P)</th><th>ESP32 (<code>esp_reset_reason()</code>)</th><th>Usually means</th></tr></thead>
<tbody>
<tr><td>First power-up</td><td><code>PORF</code> flag</td><td><code>ESP_RST_POWERON</code></td><td>Normal</td></tr>
<tr><td>RESET button/pin</td><td><code>EXTRF</code> flag</td><td><code>ESP_RST_EXT</code> (if the chip has it)</td><td>A person pressed it, or an external circuit pulled it</td></tr>
<tr><td>Brown-out</td><td><code>BORF</code> flag</td><td><code>ESP_RST_BROWNOUT</code></td><td>Weak supply / load peak (section 1)</td></tr>
<tr><td>Watchdog</td><td><code>WDRF</code> flag</td><td><code>ESP_RST_INT_WDT</code>, <code>ESP_RST_TASK_WDT</code>, <code>ESP_RST_WDT</code></td><td>Program hung (lesson 7.4)</td></tr>
<tr><td>Software restart</td><td>(no dedicated flag)</td><td><code>ESP_RST_SW</code></td><td>The firmware itself called <code>esp_restart()</code>, e.g. after OTA</td></tr>
<tr><td>Fatal error</td><td>(none)</td><td><code>ESP_RST_PANIC</code></td><td>Bad memory access, an <code>abort()</code> call…</td></tr>
<tr><td>Wake from deep sleep</td><td>(none)</td><td><code>ESP_RST_DEEPSLEEP</code></td><td>Normal (lesson 7.5)</td></tr>
</tbody>
</table>
<p><strong>Reading the flag on AVR.</strong> On the ATmega328P the flag lives in the <code>MCUSR</code> register. Two things must be done right: <em>read</em> it, then <em>clear</em> it, and <strong>disable the watchdog at the very start of the program</strong>. Put the code below in the <code>.init3</code> section (which runs even before <code>main()</code>) or at least on the first line of <code>setup()</code>:</p>
<pre><code class="language-c">#include &lt;avr/wdt.h&gt;
uint8_t mcusr_copy __attribute__((section(".noinit")));   // keep a copy of the flags to read later
void doc_mcusr(void) __attribute__((naked, section(".init3")));
void doc_mcusr(void) { mcusr_copy = MCUSR; MCUSR = 0; wdt_disable(); }</code></pre>
<div class="callout warn"><strong>Careful.</strong> After a watchdog reset the AVR hardware leaves the <code>WDE</code> bit on and the watchdog period at its shortest. If the firmware does not clear <code>MCUSR</code> and call <code>wdt_disable()</code> very early, the watchdog expires again before the program can “feed” it and the chip resets over and over — a classic interview trap.</div>
<div class="callout warn"><strong>The flag does not always tell the truth.</strong> If the voltage collapses very deep or the supply disappears entirely, the chip restarts as if just plugged in: <code>PORF</code>/<code>ESP_RST_POWERON</code> is set, <code>BORF</code> is cleared, and the log wrongly says “power on”. So a device that is “re-plugged” many times and always shows POWERON can still have a power fault. Cross-check two other boot-report fields: an abnormally short <code>up</code> (uptime) and a fast-growing <code>n</code> (boot count).</div>
<p>One reset alone proves little. A battery device may reset once from noise and be fine; but <em>three brown-outs in a row</em> are certainly a power problem. So we need a <strong>history</strong> of the last few resets and a decision policy. A good habit for firmware people: write the policy as a pure C function (touching no hardware) so you can test it on your laptop — the spirit of <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">lesson 6.6</a>:</p>
<pre><code class="language-c">typedef enum { RR_POWERON, RR_SW, RR_BROWNOUT, RR_WDT, RR_PANIC, RR_DEEPSLEEP } Reason;
typedef enum { ACT_NORMAL, ACT_LOW_POWER, ACT_SAFE_MODE } Action;
#define HIST 5

static int bat_thuong(Reason r) { return r == RR_BROWNOUT || r == RR_WDT || r == RR_PANIC; }

// hist[0] = newest. n = number of real entries (at most HIST)
Action quyet_dinh(const Reason *hist, int n) {
    int brown = 0, bt = 0;
    for (int i = 0; i &lt; n &amp;&amp; i &lt; HIST; i++) {
        if (hist[i] == RR_BROWNOUT) brown++;
        if (bat_thuong(hist[i])) bt++;
    }
    if (bt &gt;= 4) return ACT_SAFE_MODE;     // too many repeated failures: keep only OTA + reporting
    if (brown &gt;= 3) return ACT_LOW_POWER;  // suspect the supply: lower power, postpone heavy work
    return ACT_NORMAL;
}</code></pre>
<p>Syntax notes: <code>enum</code> is a list of names tied to numbers 0,1,2… so code is readable (<code>RR_BROWNOUT</code> instead of the number 2); <code>const Reason *hist</code> is “a pointer to the history array, read-only” — the function receives the address of the first element so nothing needs copying. The full function, together with a <code>main()</code> holding the 6 test cases, is in <code>05-chinh-sach-reset.c</code>; the excerpt above is the core and is readable on its own. Running 6 test cases:</p>
<div class="out">=== 05. CHÍNH SÁCH THEO LỊCH SỬ RESET (kiểm thử trên máy tính) ===
bat dien lan dau                   lich su=[POWERON] -&gt; NORMAL 
khoi dong lai mem (OTA xong)       lich su=[SW,POWERON] -&gt; NORMAL 
3 lan sut ap lien tiep             lich su=[BROWNOUT,BROWNOUT,BROWNOUT,POWERON] -&gt; LOW_POWER (giam cong suat phat, hoan tac vu nang) 
treo/lỗi/sut ap lap lai          lich su=[BROWNOUT,WDT,PANIC,BROWNOUT,POWERON] -&gt; SAFE_MODE (chi giu OTA + bao cao) 
ngu sau roi tinh day (binh thuong) lich su=[DEEPSLEEP,DEEPSLEEP,DEEPSLEEP,DEEPSLEEP,DEEPSLEEP] -&gt; NORMAL 
sut ap xen ke khoi dong mem        lich su=[BROWNOUT,SW,BROWNOUT,SW,BROWNOUT] -&gt; LOW_POWER (giam cong suat phat, hoan tac vu nang) 
Ket qua: tat ca 6 ca dung ky vong</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Boot</span><span class="lz-t">Read the reason</span><span class="lz-d">Get the current reset reason from the chip’s register/function.</span></div>
<div class="lz-step"><span class="lz-k">Update</span><span class="lz-t">Add to the history</span><span class="lz-d">Push into the list of the last 5 resets and store it somewhere durable (section 3).</span></div>
<div class="lz-step"><span class="lz-k">Decide</span><span class="lz-t"><code>quyet_dinh()</code></span><span class="lz-d">Normal / reduce load / safe mode.</span></div>
<div class="lz-step"><span class="lz-k">Report</span><span class="lz-t">Boot report</span><span class="lz-d">Send the reason + chosen action to the server (section 4).</span></div>
</div>
<p>(This part runs on Wokwi/a real board — see section 🔌; the logic is identical to <code>05-chinh-sach-reset.c</code> above.)</p>

<h3>3. Storing crashes: RAM is not enough — write to durable memory, and survive a power cut mid-write</h3>
<p>In lesson 7.4 you wrote a “black box” into the <code>.noinit</code> region of SRAM: it survives a watchdog reset. But SRAM loses its data when the voltage is low or the power is gone — nothing guarantees that <code>.noinit</code> content survives a <em>brown-out</em>. To make a crash record survive a power loss you must write to non-volatile memory: EEPROM (AVR chips) or flash (the ESP32 has the NVS library for key–value pairs, and also a <em>core dump</em> feature that saves the program state at a fatal error into a dedicated flash partition).</p>
<p>But writing to flash creates a new risk: <strong>power can be cut exactly while writing.</strong> If there is only one cell and you overwrite it, a power cut in the middle corrupts <em>both the old record and the new one</em>. The durable approach is a <strong>ring buffer of several cells</strong>, each record carrying a <strong>sequence number</strong> (always increasing) and a <strong>CRC</strong> (a check code: a number computed from the data — change one bit and the CRC changes). On read: skip any cell whose CRC is wrong, pick the valid cell with the largest sequence number.</p>
<h4>3.1 Inside flash: why “erase first, then write”</h4>
<p><strong>NOR flash (ESP32, many ARM chips)</strong> obeys one rule: <em>erase</em> sets a whole block (a sector, typically about 4 KB on the ESP32) to all 1 bits (<code>0xFF</code>); <em>programming</em> can only turn 1 into 0, never the other way. To turn a 0 back into 1 you must erase the whole sector. Each sector survives only a finite number of erases (differs per chip).</p>
<p><strong>AVR EEPROM is different:</strong> it can be erased or written <em>one byte at a time</em>, not by whole blocks, and the ATmega328P datasheet quotes about 100,000 write/erase cycles per cell. The rule “erase to 0xFF, then only write 1→0” above belongs to NOR flash and does not apply to AVR EEPROM.</p>
<p>Either way the ring buffer helps: it <em>spreads</em> erases/writes over several cells instead of wearing out one, and it survives a power cut mid-write (the older cell stays intact).</p>
<p>The code below is excerpted from <code>02-nhat-ky-vong-flash.c</code>, where <code>flash</code> is a 4×16-byte array (<code>static uint8_t flash[4][16]</code>) simulating flash, and <code>crc32()</code> is a CRC-32 function written in the same file (lines 22–25).</p>
<pre><code class="language-c">typedef struct {            // struct = bundle several fields into one contiguous block of memory
    uint32_t seq;           // increasing sequence number (0xFFFFFFFF = empty cell, since a fresh-erased cell is all 1s)
    uint8_t  ly_do;         // reset reason
    uint8_t  pc_lo, pc_hi;  // a couple of bytes of the faulting instruction address
    uint8_t  rsv[5];
    uint32_t crc;           // CRC-32 of the first 12 bytes
} Rec;                       // 16 bytes in total

static int hop_le(int s, uint32_t *seq) {
    Rec r; memcpy(&amp;r, flash[s], sizeof r);
    if (r.seq == 0xFFFFFFFFu) return 0;                  // empty cell
    if (crc32(flash[s], 12) != r.crc) return 0;          // wrong CRC: half-written because of a power cut
    *seq = r.seq; return 1;
}</code></pre>
<p>Explanation: <code>&amp;r</code> is the address of variable <code>r</code>; <code>memcpy</code> copies a whole block of bytes from the flash cell into the variable so we can read each field; <code>*seq = …</code> writes into the caller’s variable through the pointer.</p>
<p>The <strong>write</strong> step is the function <code>ghi_ban_ghi()</code> (lines 41–53 of the same file): pick the next cell, compute the CRC, <em>erase the cell</em>, then write byte by byte — and if “power is cut” it stops halfway:</p>
<pre><code class="language-c">static void ghi_ban_ghi(uint32_t seq, uint8_t ly_do, uint8_t lo, uint8_t hi, int ring) {
    int s = 0;
    if (ring) { uint32_t m; int b = slot_moi_nhat(&amp;m); s = (b &lt; 0) ? 0 : (b + 1) % SLOTS; }
    Rec r; memset(&amp;r, 0xFF, sizeof r);
    r.seq = seq; r.ly_do = ly_do; r.pc_lo = lo; r.pc_hi = hi; memset(r.rsv, 0, 5);
    uint8_t tmp[SLOT_BYTES]; memcpy(tmp, &amp;r, sizeof r);
    r.crc = crc32(tmp, 12); memcpy(tmp, &amp;r, sizeof r);
    xoa(s);                                          // xoá ô rồi mới ghi
    for (int i = 0; i &lt; SLOT_BYTES; i++) {
        if (cat_dien_sau_byte &gt;= 0 &amp;&amp; i &gt;= cat_dien_sau_byte) { cat_dien_sau_byte = -1; return; } // MẤT ĐIỆN
        ghi_byte(s, i, tmp[i]);
    }
}</code></pre>
<p>The program <code>02-nhat-ky-vong-flash.c</code> uses a “fake flash” of 4 cells × 16 bytes and deliberately <strong>cuts power after 7 bytes</strong> during a write, to see how two designs withstand the blow:</p>
<div class="out">=== 02. NHẬT KÝ SỰ CỐ TRÊN FLASH (mô phỏng) ===
1 o, truoc khi ghi lan 2           -&gt; slot 0, seq=1, ly_do=3
1 o, sau khi mat dien giua chung   -&gt; KHONG doc duoc ban ghi nao
vong 4 o, sau 3 ban ghi            -&gt; slot 2, seq=3, ly_do=3
vong 4 o, mat dien khi ghi #4      -&gt; slot 2, seq=3, ly_do=3

Sau 1000 ban ghi, so lan xoa moi o (vong 4 o): 250 250 250 250
Cung 1000 ban ghi nhung chi dung 1 o: 1000 lan xoa tren o do</div>
<p>With a single cell: before the second write, record 1 can still be read; after the power cut it is <em>completely lost</em> (the log vanishes exactly when you need it most!). With the ring buffer: the fourth write is cut halfway, but the older cell (number 3) is intact and readable. The lower part of the output shows the side benefit: 1,000 records spread as 250 erases per cell instead of 1,000 erases piled on one cell.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Write</span><span class="lz-t">Pick the next cell</span><span class="lz-d">Newest cell + 1, wrapping around. Older cells stay intact.</span></div>
<div class="lz-step"><span class="lz-k">Write</span><span class="lz-t">Erase cell → write byte by byte</span><span class="lz-d">The CRC is at the end: the record is “valid only when its last byte has arrived”.</span></div>
<div class="lz-step"><span class="lz-k">Power cut?</span><span class="lz-t">Half cell has a bad CRC</span><span class="lz-d">The next boot ignores it and uses the largest valid cell.</span></div>
<div class="lz-step"><span class="lz-k">Read</span><span class="lz-t">Largest sequence number</span><span class="lz-d">That is the latest trustworthy crash.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the log just as the power is collapsing.</strong> Writing flash while the voltage is falling is the most failure-prone moment, and it may pull the supply down further (flash program/erase also draws current). A good design does not try to write while the supply is collapsing: it <em>reads the reset reason on the next boot</em> (the flag is usually still there, unless the voltage collapsed so deep that the chip restarted as if freshly powered — see section 2) and writes the record once the supply is stable. If you truly must write as power is failing, you need a reserve capacitor with enough energy to finish one small record, and the record must carry a CRC as above.</p></div>
<p><strong>On the ESP32.</strong> Use <code>Preferences</code>/NVS to store counters and the reset-reason history (code in section 🔌 below), and use core dump when you need the full stack. Both are part of ESP-IDF — see the links at the end.</p>

<h3>4. Minimal remote logs: little, but enough to answer “what, when, which version”</h3>
<p>There are three temptations when building remote logs: send everything (drains battery and bandwidth, floods the server), send nothing (blind), or send secrets (leaked keys). The right direction is a <strong>small boot report</strong> on every start and a slow <strong>heartbeat</strong>; error events are sent with a rate limit.</p>
<table>
<thead><tr><th>Field</th><th>Why it is needed</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td>Which device</td></tr>
<tr><td><code>fw</code> (firmware version)</td><td>Only broken in 1.4.2? Then you know which version to patch or roll back</td></tr>
<tr><td><code>rr</code> (reset reason)</td><td>Classify: power, hang, panic…</td></tr>
<tr><td><code>up</code> (uptime — time since the last start)</td><td>How long until it dies? “always 49 days” immediately suggests a <code>millis()</code> overflow</td></tr>
<tr><td><code>heapMin</code> (lowest free memory)</td><td>Spot leaks before death</td></tr>
<tr><td><code>rssi</code> (Wi-Fi signal strength)</td><td>Tell power faults from radio faults</td></tr>
<tr><td><code>n</code> (boot count)</td><td>Detect reset storms</td></tr>
</tbody>
</table>
<p>Do not send: Wi-Fi passwords, API tokens, private keys, or personal data. This is a lesson from <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">lesson 14.1</a>: logs pass through many hands, and the channel must be encrypted (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">lesson 14.2</a>).</p>
<h4>4.1 How small, and how much is a flood?</h4>
<p>The program <code>03-log-toi-thieu.mjs</code> (Node.js) compares the same boot report as JSON text and as a 16-byte binary record, then computes an assumed example for 1,000 devices:</p>
<div class="out">=== 03A. BẢN TIN BOOT: JSON so với nhị phân ===
JSON: 91 byte -&gt; {"id":"esp-0007","fw":"1.4.2","rr":"BROWNOUT","up":86400,"heapMin":41232,"rssi":-71,"n":12}
Nhị phân: 16 byte -&gt; 0107001402028051010010a10000b90c
Ví dụ giả định: 1000 thiết bị, 1 heartbeat mỗi 5 phút = 288 bản tin/ngày/thiết bị
  Tổng: 288000 bản tin/ngày; nếu mỗi bản 91 byte -&gt; 26208000 byte/ngày (chưa tính phần đầu gói MQTT/TCP)</div>
<p>JSON is readable but several times longer; binary is compact but needs a document describing every byte. Choose by problem: few devices, few messages → JSON for easy debugging; a big battery-powered fleet → binary (protocol comparison in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">lesson 13.4</a>).</p>
<h4>4.2 Preventing a “log storm”</h4>
<p>When the radio signal flickers or a sensor fails, a loop can generate hundreds of identical lines per second. Two cheap techniques: <strong>merge repeats</strong> (same content is only counted, then one “repeated N more times” line is sent) and a <strong>token bucket</strong> (each message sent spends one token; tokens refill slowly with time; when empty, drop). In the output, 20 events shrink to 4 lines:</p>
<div class="out">=== 03B. CHỐNG NGẬP LOG: gộp lặp + token bucket ===
t=0.0s gửi: I2C timeout addr=0x76
t=2.4s gửi: (tóm tắt) "I2C timeout addr=0x76" lặp thêm 11 lần
t=2.4s gửi: I2C hồi phục
t=2.6s gửi: Wi-Fi mất sóng
Sinh ra 20 sự kiện, gửi 4 dòng</div>
<h4>4.3 A Node.js server that notices a dead device</h4>
<p>A dead device cannot say “I died”. MQTT solves this with <strong>Last Will</strong> (a “testament”: the broker publishes a message on the device’s behalf when it loses the connection abnormally — see <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">lesson 13.1</a>). The demo uses a home-made line-text protocol (not real MQTT) so you can see the idea: the server opens port 18741 on 127.0.0.1, three fake devices connect; a device that shuts down properly sends <code>BYE</code>, a device that drops abruptly is noticed by the server, and finally the server summarizes reset reasons per device:</p>
<div class="out">=== 03C. SERVER NODE NHẬN LOG VÀ PHÁT HIỆN THIẾT BỊ CHẾT ===
esp-0001 tắt sạch (BYE)
esp-0002 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0002 tắt sạch (BYE)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)

Tổng hợp lý do reset theo thiết bị:
esp-0001: {"POWERON":1}
esp-0002: {"POWERON":1,"SW":1}
esp-0007: {"POWERON":1,"BROWNOUT":4}  &lt;-- CẢNH BÁO: sụt áp lặp lại, kiểm nguồn/tụ

Server đã đóng.</div>
<p>How to read the output: every time a device resets, its TCP connection is cut, so the server sees one “abnormal disconnect”. <code>esp-0007</code> has 1 POWERON and 4 BROWNOUT, i.e. 5 boots and 5 connections, hence 5 disconnect lines (4 mid-way and 1 at the end when the device dies for good without sending <code>BYE</code>). <code>esp-0002</code> has one soft reset (<code>SW</code>) that cuts the first connection, then its second run shuts down cleanly with <code>BYE</code>; <code>esp-0001</code> runs once and shuts down cleanly. A “clean shutdown” line means the device announced it in advance, so it is not treated as an incident.</p>
<p>Device <code>esp-0007</code> browned out 4 times so it is flagged to check its supply/capacitor — exactly the situation of section 1.3. In a real product you store this in PostgreSQL and chart it with Grafana (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-3-du-lieu-chuoi-thoi-gian">lesson 13.3</a>, the <a href="/courses/postgresql">PostgreSQL</a> course, the <a href="/courses/observability-monitoring">monitoring</a> course):</p>
<pre><code class="language-sql">CREATE TABLE device_boot (
  device_id text NOT NULL,
  fw        text NOT NULL,
  reason    text NOT NULL,
  uptime_s  integer,
  heap_min  integer,
  boot_n    integer,
  at        timestamptz NOT NULL DEFAULT now()
);
-- Which devices browned out 3 or more times in the last 7 days?
SELECT device_id, count(*) AS n
FROM device_boot
WHERE reason = 'BROWNOUT' AND at &gt; now() - interval '7 days'
GROUP BY device_id
HAVING count(*) &gt;= 3
ORDER BY n DESC;</code></pre>
<p>(This SQL runs on your own PostgreSQL; it has no output here.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — devices sending logs the instant the network returns.</strong> The network drops for 2 hours, devices pile up logs and dump them all when the signal returns — thousands of devices doing so after a neighbourhood power cut will flatten the broker, and worse, connecting to the network draws a current peak that can brown the device out again (the loop of section 1.3!). Avoid it: merge repeats, limit the rate, and add a random delay (jitter) before sending.</p></div>

<h3>5. Long-running tests: fast-forwarding time on your laptop</h3>
<p>A <strong>soak test</strong> (running continuously for days under near-real conditions) catches faults that only appear after a long time. But you cannot wait 50 days after every code change. The firmware trick: pull the logic into a pure C function, then <strong>fast-forward time</strong> — set a fake clock right next to the overflow point, or run thousands of “hours” in a few milliseconds.</p>
<p><strong>Classic fault number 1: <code>millis()</code> overflow.</strong> The function <code>millis()</code> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a>) returns the millisecond count as a <code>uint32_t</code> (a 32-bit unsigned integer, maximum 4,294,967,295). Past that it wraps to 0. The time to count that far is 2<sup>32</sup> milliseconds, roughly 49.7 days. The program <code>04-thu-dai-ngay.c</code> compares two ways of writing a deadline check just as the clock wraps:</p>
<pre><code class="language-c">// WRONG way: compare directly against an absolute deadline
static int het_han_sai(uint32_t now, uint32_t deadline) { return now &gt;= deadline; }
// RIGHT way: subtract, then cast to a signed 32-bit number (valid while the gap is &lt; 2^31 ms)
static int het_han_dung(uint32_t now, uint32_t deadline) { return (int32_t)(now - deadline) &gt;= 0; }</code></pre>
<p>Why the right way works: <code>now - deadline</code> with unsigned numbers always gives the true distance modulo 2<sup>32</sup>, and the cast to <code>int32_t</code> turns a “huge distance” (a wrapped one) into a negative number, meaning “not yet due”.</p>
<div class="out">=== 04A. millis() TRÀN SAU 49.71 NGÀY ===
Hom nay: now=4294967040, deadline=744 (da quan vong)
now(ms)      troi qua(ms) cach SAI   cach DUNG
4294967040   0            HET HAN    chua
4294967290   250          HET HAN    chua
244          500          chua       chua
494          750          chua       chua
744          1000         HET HAN    HET HAN
994          1250         HET HAN    HET HAN
1244         1500         HET HAN    HET HAN</div>
<p>The WRONG way says “EXPIRED” immediately (because the deadline wrapped to the small number 744 while <code>now</code> is a huge number), then flips to “not yet”, then to “EXPIRED” when <code>now</code> wraps past it. The RIGHT way expires exactly at 1,000 ms. You will never find this fault by ordinary testing because it appears only after almost 50 days — but fast-forwarding exposes it at once.</p>
<p><strong>Classic fault number 2: a slow leak.</strong> A rare error branch forgets to free a few bytes each time. On your desk you run for an hour and see nothing; in the field it is a time bomb. Assume a 200,000-byte heap, 6 error events per hour, and 24 bytes forgotten each time:</p>
<div class="out">=== 04B. RÒ RỈ HEAP CHẬM: TUA NHANH ĐỂ BIẾT NGÀY HẾT BỘ NHỚ ===
Gio thu 1112 (~46.3 ngay): heap con 39872 byte -&gt; duoi nguong canh bao 40000
Gio thu 1389 (~57.9 ngay): HET HEAP -&gt; thiet bi treo/reset
Thu 1 tieng tren ban lam viec: heap giam chi 144 byte -&gt; mat thuong khong thay.</div>
<p>For more than a month and a half the device looks healthy, then it dies. That is why the boot report has a <code>heapMin</code> field (section 4): you see the downward trend before the death.</p>
<table>
<thead><tr><th>What to test</th><th>How</th><th>Sign of failure</th></tr></thead>
<tbody>
<tr><td>Time-counter overflow</td><td>Put a fake clock right next to the overflow point (like 04A)</td><td>Early/late expiry, loop stops running</td></tr>
<tr><td>Memory leak</td><td>Fast-forward or run long, watch <code>heapMin</code></td><td>Free heap shrinks steadily</td></tr>
<tr><td>Power cut mid-write</td><td>Fault injection — cut power after byte k like demo 02</td><td>Corrupt log/configuration</td></tr>
<tr><td>Long network loss</td><td>Switch Wi-Fi off for 30 minutes, then on</td><td>Log storm, cannot reconnect</td></tr>
<tr><td>Fluctuating supply</td><td>Lower the supply voltage step by step (on a bench with someone guiding you)</td><td>Brown-out resets, odd behaviour</td></tr>
<tr><td>Repeated OTA updates</td><td>Run OTA many times, sometimes pull power midway</td><td>Cannot roll back to the old version (lesson 11.5)</td></tr>
</tbody>
</table>
<div class="note-ct">Real engineering adds one more insurance layer: release the new version to a <em>small group</em> of devices first (a canary — “the canary in the coal mine”), watch the logs for a few days, then widen. With remote logs you see at once whether that small group resets more; without logs, a “canary” is just hoping.</div>

<h3>6. A real incident: Mars Pathfinder (1997) — recorded traces made a remote fix possible</h3>
<p>The Mars Pathfinder spacecraft reset itself several times in the middle of its work on Mars because of <strong>priority inversion</strong> in the VxWorks real-time operating system — you read the mechanism in lesson 7.4. The lesson specific to this lesson is the next part: because the craft carried VxWorks’ event-trace facility, the ground team had <strong>diagnostic data</strong> from the craft itself, which let them find the fault and switch on <em>priority inheritance</em> <em>remotely</em>, without touching the craft. The same holds for your devices: without the reset reason and logs you can only guess; with them you have a cause and an OTA patch. (Source: the public account by Glenn Reeves and Mike Jones of JPL, 1997, “What really happened on Mars”.)</p>

<h3>Step-by-step on your computer</h3>
<p>You need a C compiler (<code>cc</code>/<code>gcc</code>/<code>clang</code>) and Node.js 22 or newer. The files are in the folder <code>chay/emb-14-4-do-tin-cay/</code>.</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-sut-ap-bod 01-sut-ap-bod.c -lm &amp;&amp; ./01-sut-ap-bod
cc -std=c11 -Wall -O2 -o 02-nhat-ky-vong-flash 02-nhat-ky-vong-flash.c &amp;&amp; ./02-nhat-ky-vong-flash
node 03-log-toi-thieu.mjs
cc -std=c11 -Wall -O2 -o 04-thu-dai-ngay 04-thu-dai-ngay.c &amp;&amp; ./04-thu-dai-ngay
cc -std=c11 -Wall -O2 -o 05-chinh-sach-reset 05-chinh-sach-reset.c &amp;&amp; ./05-chinh-sach-reset</code></pre>
<p>Expected result: each program prints blocks identical to the outputs above (the simulation numbers are fixed, not random). If you change the parameters (see 🧪), the numbers will differ — which is exactly what you should do.</p>

<h3>🔌 Try it in a simulator</h3>
<p><strong>Part A — Read the reset reason on an ESP32 (Wokwi).</strong> Open <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a> (Wokwi runs a new project immediately, no sign-in needed). Add two pushbuttons and wire:</p>
<table>
<thead><tr><th>Part</th><th>Pin</th><th>⇒</th><th>Connect to</th></tr></thead>
<tbody>
<tr><td>Button A</td><td>one pin</td><td>⇒</td><td>ESP32 GPIO 4</td></tr>
<tr><td>Button A</td><td>other pin</td><td>⇒</td><td>GND</td></tr>
<tr><td>Button B</td><td>one pin</td><td>⇒</td><td>ESP32 GPIO 5</td></tr>
<tr><td>Button B</td><td>other pin</td><td>⇒</td><td>GND</td></tr>
</tbody>
</table>
<p>The two pins are set to <code>INPUT_PULLUP</code> (an internal pull-up resistor: released = high, pressed = connected to GND = low). Paste this code into <code>sketch.ino</code> and press run (▶):</p>
<pre><code class="language-cpp">#include &lt;Arduino.h&gt;
#include &lt;Preferences.h&gt;
#include &lt;esp_system.h&gt;

Preferences prefs;
const int PIN_RESTART = 4;   // button A: software restart
const int PIN_CRASH   = 5;   // button B: deliberately cause a fatal error (panic)

// one letter per reason so the 5-boot history fits in one string
char maLyDo(esp_reset_reason_t r) {
  switch (r) {
    case ESP_RST_POWERON:   return 'P';
    case ESP_RST_SW:        return 'S';
    case ESP_RST_PANIC:     return 'C';
    case ESP_RST_INT_WDT:
    case ESP_RST_TASK_WDT:
    case ESP_RST_WDT:       return 'W';
    case ESP_RST_BROWNOUT:  return 'B';
    case ESP_RST_DEEPSLEEP: return 'D';
    default:                return '?';
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RESTART, INPUT_PULLUP);
  pinMode(PIN_CRASH, INPUT_PULLUP);

  prefs.begin("rel", false);                       // NVS namespace "rel"
  uint32_t boots = prefs.getUInt("boots", 0) + 1;  // count boots
  prefs.putUInt("boots", boots);

  String hist = prefs.getString("hist", "");       // history, newest first
  hist = String(maLyDo(esp_reset_reason())) + hist;
  if (hist.length() &gt; 5) hist = hist.substring(0, 5);
  prefs.putString("hist", hist);

  int brown = 0;
  for (size_t i = 0; i &lt; hist.length(); i++) if (hist[i] == 'B') brown++;

  // minimal boot report (step 4 of the lesson)
  Serial.print("{&#92;"boot&#92;":"); Serial.print(boots);
  Serial.print(",&#92;"hist&#92;":&#92;""); Serial.print(hist);
  Serial.print("&#92;",&#92;"brownouts&#92;":"); Serial.print(brown);
  Serial.println("}");
}

void loop() {
  if (digitalRead(PIN_RESTART) == LOW) {
    Serial.println("Nut A: esp_restart()");
    delay(100);
    esp_restart();                                 // next reset reason: SW
  }
  if (digitalRead(PIN_CRASH) == LOW) {
    Serial.println("Nut B: ghi vao dia chi 0 -&gt; panic");
    delay(100);
    *(volatile int *)0 = 1;                        // next reset reason: PANIC
  }
  static uint32_t lastBeat = 0;
  if (millis() - lastBeat &gt;= 3000) {               // heartbeat every 3 s
    lastBeat = millis();
    Serial.println("heartbeat");
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board; the brown-out counting and reset-reason logic is the same as <code>05-chinh-sach-reset.c</code> above.)</p>
<div class="callout ok"><strong>You will see</strong> (a description of the expected result, not output run here): in the Serial Monitor the first run prints one JSON line with <code>"boot":1</code> and a history that starts with the letter <code>P</code> (power-on). Press button A: the board restarts, boot rises to 2, and the history gains an <code>S</code> at the front. Press button B: Serial prints the ESP32’s fatal-error message (a “Guru Meditation Error” style report), the board restarts itself, and the history gains a <code>C</code>. Stopping and re-running the simulation may erase the simulated NVS memory — a limit of the simulator; a real board keeps it across power cuts. A real brown-out cannot be created in this simulation; use Part B to see its physics.</div>
<p><strong>Part B — See the sag in Falstad.</strong> Open <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (runs in the browser, no account). Build: a 3 V voltage source → a 2 Ω series resistor → one node. From the node: a 470 µF capacitor to GND, and a switch in series with an 8 Ω resistor to GND (switch closed = load of about 300 mA). Right-click the node → add a Scope. Close the switch while the simulation runs.</p>
<div class="callout ok"><strong>You will see</strong>: when you close the switch, the voltage graph at the node drops and then settles to a level lower than the starting one; the larger the capacitor, the slower the drop. Try a smaller capacitor: the sag is faster. Try raising the 2 Ω internal resistance: the sag is deeper. That is the picture behind program 01.</div>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Power review in hardware design.</strong> Before ordering the PCB, the hardware engineer estimates peak currents (radio, motor, relay), picks filter capacitors, checks the supply path and chooses a BOD threshold that suits the battery; the firmware engineer reads the chip datasheet to know the minimum operating voltage per frequency.</li>
<li><strong>Record the reset reason in the first line of firmware</strong> and put it in every boot report; every abnormal reset is treated as a bug to trace to its root cause, never ignored.</li>
<li><strong>A reliability test plan</strong>: long runs, temperature changes, supply fluctuation, network loss, random power cuts during flash writes; results are recorded to compare firmware versions.</li>
<li><strong>Safe-coding rules</strong>: in automotive/industrial companies, embedded C usually follows rule sets such as <strong>MISRA C</strong> (a rule set for writing safe C) to avoid undefined behaviour and overflow; static-analysis tools run in CI.</li>
<li><strong>Fleet observability</strong>: dashboards (Grafana) by reset reason and by firmware version; alerts when one version raises resets; OTA in small waves with rollback (lessons 11.5, 14.3); after an incident, a blameless post-mortem.</li>
</ul>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>“How do BOD and watchdog differ?”</strong> — BOD watches the <em>voltage</em> (hardware compares the supply against a reference and holds the chip in reset when low); the watchdog watches the <em>program</em> (a countdown that resets if it is not “fed” regularly). One catches power faults, the other catches hangs; a serious device uses both.</li>
<li><strong>“A field device resets randomly — what do you do?”</strong> — Look at the reset reason in the logs: if brown-out, investigate supply/capacitors/peak loads; if watchdog, find the hang; if panic, get the core dump. Group by firmware version to see whether a new release causes it. Never switch off BOD just to “stop the resets”.</li>
<li><strong>“How do you keep the crash log from being corrupted if power is cut mid-write?”</strong> — A ring buffer of several cells, each record with a sequence number and a CRC; on read, skip records with a bad CRC and pick the newest valid one. Write on the next boot, not while the supply is collapsing.</li>
</ul>

<h3>Related lessons</h3>
<ul>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">Lesson 7.4 — Watchdog</a>: the inner mechanism and the <code>.noinit</code> black box.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">Lesson 7.5 — Sleep and battery life</a>: sending logs cheaply.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">Lesson 11.5 — OTA</a> and <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">lesson 14.3</a>: shipping the fix you found.</li>
<li><a href="/courses/debug-co-phuong-phap">Methodical Debugging course</a>: finding root causes from traces.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compile and run <code>01-sut-ap-bod.c</code>. Open the file and change the value <code>470e-6</code> in the array <code>Cs[]</code> to <code>220e-6</code>, run again. Note whether the 0.4 ms burst survives or is reset by the BOD.</li>
<li>In <code>01-sut-ap-bod.c</code> change <code>R_NOITRO</code> from 2.00 to 1.00 and run again. Look at the no-capacitor row (0 µF): the voltage during the burst is 2.700 V, exactly on the threshold; the program prints “song sot” (survives) because BOD resets only when the voltage is <em>below</em> the threshold. Use <code>V = Vs − I × R</code> to explain why that number comes out as 2.70, and why a real design never leaves the voltage sitting on the threshold (a slightly weaker supply resets it).</li>
<li>Run <code>02-nhat-ky-vong-flash.c</code>, change <code>cat_dien_sau_byte = 7</code> (the line just before <code>ghi_ban_ghi(4, …)</code>) to 15, then to 0. Which record can still be read?</li>
<li>Run <code>03-log-toi-thieu.mjs</code>; change the condition <code>bo &gt;= 3</code> to <code>bo &gt;= 5</code> and see whether the warning remains.</li>
<li>In <code>04-thu-dai-ngay.c</code> change <code>moi_gio_loi</code> from 6 to 2. After how many days does the heap run out? Then add a new test case to <code>05-chinh-sach-reset.c</code>: declare another array <code>g[]</code> and one more <code>thu(...)</code> line, run again.</li>
</ol>
<p><strong>Done when:</strong> you can read each program’s new output and explain why it differs from the original — especially step 2 (lower internal resistance → smaller sag, yet sitting on the threshold is still unsafe) and step 3 (a half-written record has a bad CRC so it is ignored).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Brown-out</span><span class="v">Supply voltage falls below what the chip needs to compute correctly, but has not reached 0.</span></div>
<div class="kv"><span class="k">BOD — Brown-Out Detector</span><span class="v">A comparator in the chip that holds it in reset while the supply is below the threshold.</span></div>
<div class="kv"><span class="k">Hysteresis</span><span class="v">The gap between the enter-reset and leave-reset thresholds so the chip does not flicker.</span></div>
<div class="kv"><span class="k">Reset reason</span><span class="v">A flag in the chip saying whether this boot was due to power, watchdog, software or a fault.</span></div>
<div class="kv"><span class="k">Ring buffer</span><span class="v">Several cells written in rotation; old cells stay intact when the new one is half-written.</span></div>
<div class="kv"><span class="k">CRC</span><span class="v">A number computed from the data to detect corruption.</span></div>
<div class="kv"><span class="k">Heartbeat</span><span class="v">A small message sent regularly so the server knows the device is alive.</span></div>
<div class="kv"><span class="k">Soak test</span><span class="v">Running continuously for days to catch faults that only appear after a long time.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>In the field nobody presses Reset: a device must detect, record, recover and report by itself.</li>
<li>Brown-out happens when a large load current pulls the voltage down by <code>V = Vs − I × R</code>; the BOD holds the chip in reset instead of letting it run wrongly, and never switch BOD off to “remove the error”.</li>
<li>A capacitor only covers very short current peaks; a long load needs a stronger supply or software that serializes heavy loads.</li>
<li>Read the reset reason on the first line, keep a short history, and use a pure-C policy (testable on a laptop) to choose normal, reduced load or safe mode.</li>
<li>Crash records must survive a power cut mid-write: ring buffer, sequence number, CRC; write on the next boot.</li>
<li>Send minimal logs (boot report + heartbeat) and prevent log storms; test long runs by fast-forwarding time (<code>millis()</code> wraps after about 49.7 days, slow leaks).</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ATmega328P datasheet (Atmel-7810 rev. 7810D)</span><span class="lc-sub">BOD section (BODLEVEL fuses), the MCUSR register and the speed-versus-voltage table — the source for sections 1 and 2.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/fatal-errors.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Fatal Errors</span><span class="lc-sub">How panic, watchdog and brown-out are handled and what the chip prints when they occur.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/core_dump.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Core Dump</span><span class="lc-sub">Save the program state at a fatal error into flash for later analysis.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/wdts.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Watchdog Timers</span><span class="lc-sub">The task watchdog and interrupt watchdog on the ESP32, and how to enable and feed them.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new ESP32 project</span><span class="lc-sub">Paste the sketch from section 🔌 and try the two buttons.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.4 · Độ tin cậy ngoài hiện trường</span>
<h2>Thiết bị đặt ngoài hiện trường không có ai bấm Reset: muốn chạy nhiều năm, nó phải biết tự phát hiện lỗi, tự ghi lại, tự hồi phục và tự báo cáo</h2>
<p class="lead">Một mạch chạy ngon trên bàn bạn một buổi tối chưa nói lên điều gì về việc nó có sống nổi hai năm trên mái nhà hay không. Bài này dạy bốn việc: hiểu <strong>sụt áp (brown-out)</strong> làm chip hỏng thế nào và chip tự bảo vệ ra sao; đọc <strong>lý do reset</strong> mỗi lần khởi động; <strong>lưu sự cố</strong> xuống bộ nhớ sao cho không mất kể cả khi điện cắt giữa lúc ghi; và <strong>gửi log tối thiểu</strong> về server Node.js của bạn, rồi kiểm tất cả bằng <strong>thử nghiệm dài ngày</strong> ngay trên máy tính.</p>

<h3>0. Thiết bị chạy nhiều năm: chuyện hiếm cũng sẽ xảy ra</h3>
<p>↪ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">Bài 7.4</a> đã dạy <strong>watchdog</strong> (bộ canh chừng: đếm ngược, không được "cho ăn" thì kéo chân RESET) và hộp đen <code>.noinit</code>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-5-5-khoi-dong">bài 5.5</a> đã chỉ cờ reset trong <code>MCUSR</code>; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">bài 11.5</a> dạy OTA (cập nhật firmware qua mạng) có quay lại bản cũ; <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a> dạy khởi động an toàn. Bài này ghép chúng lại thành một câu hỏi của người vận hành: <em>"Khoảng 1.000 thiết bị đang chạy ở nhà khách hàng — làm sao tôi biết cái nào đang khoẻ, cái nào sắp chết, và vì sao?"</em></p>
<p><strong>Liên tưởng đời thường.</strong> Bóng đèn hành lang chung cư không có ai canh. Nó "đủ tốt" khi có người đi qua mỗi ngày thấy hỏng thì báo bảo vệ. Thiết bị IoT ngoài hiện trường thì <em>không ai đi qua</em>: nếu nó không tự báo "tôi hỏng", thì không ai biết cho đến khi khách hàng gọi điện phàn nàn. Độ tin cậy ngoài hiện trường chính là biến thiết bị từ "bóng đèn câm" thành "bóng đèn biết kêu".</p>
<p>Còn một điều về số lượng nữa: lỗi mà một thiết bị mười năm mới gặp một lần, khi bạn có hàng nghìn thiết bị, sẽ xuất hiện đều đặn đâu đó trong đội máy cứ vài ngày một lần. Với đội thiết bị, "hiếm" nghĩa là "chắc chắn sẽ xảy ra, chỉ là chưa biết cái nào".</p>
<p>Tình huống thật của bạn: lab IOT102 ở trường, servo (động cơ tự quay đúng góc, <a href="/courses/internet-of-things/learn?lessonSlug=iot102-servo">IOT102 6.3</a>) vừa quay là cả board Arduino khởi động lại. Đó chính là một ca sụt áp thu nhỏ — bạn sẽ hiểu tận gốc ở mục 1.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phát hiện</span><span class="lz-d">Chip tự nhận ra điều bất thường: điện áp thấp (BOD), chương trình treo (watchdog), lỗi nghiêm trọng (panic).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi lại</span><span class="lz-d">Lý do reset + vài thông tin chẩn đoán được ghi vào nơi sống sót qua khởi động lại (mục 2 và 3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hồi phục</span><span class="lz-d">Khởi động lại sạch, và nếu cứ lỗi lặp lại thì chuyển sang chế độ an toàn thay vì lặp mãi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Báo cáo</span><span class="lz-d">Gửi một bản tin boot nhỏ và nhịp tim (heartbeat) về server (mục 4).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Vá</span><span class="lz-d">Server thấy mẫu lỗi chung → bạn sửa → OTA từng đợt nhỏ, có quay lại bản cũ (bài 11.5, 14.3).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 3 · Đám mây</span><span class="lz-v">Nhận log, đếm lý do reset theo thiết bị, cảnh báo, điều phối OTA. Chạy trên server Node.js + PostgreSQL của bạn.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 · Firmware</span><span class="lz-v">Đọc lý do reset, ghi nhật ký sự cố, chính sách "lỗi lặp thì vào chế độ an toàn", tự gửi log.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 1 · Phần cứng trong chip</span><span class="lz-v">BOD (canh điện áp), watchdog (canh chương trình), cờ lý do reset. Hoạt động ngay cả khi firmware đã hỏng.</span></div>
</div>
<p>Bảng nối đề cương với các mục bài:</p>
<table>
<thead><tr><th>Ý chính</th><th>Mục trong bài</th></tr></thead>
<tbody>
<tr><td>Thiết bị chạy nhiều năm</td><td>Mục 0 (quy mô), mục 1 (sụt áp), mục 6 (sự cố thật)</td></tr>
<tr><td>Lưu sự cố</td><td>Mục 2 (lý do reset), mục 3 (nhật ký trên flash)</td></tr>
<tr><td>Gửi log tối thiểu</td><td>Mục 4</td></tr>
<tr><td>Thử nghiệm dài ngày</td><td>Mục 5</td></tr>
</tbody>
</table>

<h3>1. Sụt áp (brown-out): nước trong bể tụt đúng lúc đang tưới</h3>
<p><strong>Liên tưởng.</strong> Điện áp giống mực nước trong bể trên cao, dòng điện giống lưu lượng nước chảy ra. Bể có thành ống nhỏ (nội trở): khi bạn mở cùng lúc nhiều vòi, mực nước ở đầu ống <em>tụt xuống</em> dù bể vẫn đầy. Chip gặp đúng chuyện đó: pin hay bộ nguồn có <strong>nội trở</strong> R (điện trở bên trong, kèm điện trở dây dẫn). Khi tải kéo dòng I lớn, điện áp tại chân chip bị tụt đúng bằng <code>I × R</code> — là định luật Ohm bạn đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-1-2-dinh-luat-ohm">bài 1.2</a>:</p>
<div class="callout ok"><code>V_chân_chip = V_nguồn − I × R_nội</code>. Dòng càng lớn, điện trở càng lớn, điện áp càng tụt.</div>
<p><strong>"Sụt áp" nghĩa là gì?</strong> Brown-out là điện áp nguồn tụt xuống dưới mức tối thiểu để chip tính đúng, nhưng chưa về 0 (khác với mất điện hẳn, black-out). Vì "tụt nhưng chưa tắt" nên đây là vùng nguy hiểm nhất: chip vẫn chạy mà chạy sai.</p>
<h4>1.1 Vì sao chạy sai? Bên trong chip</h4>
<p>Transistor (công tắc bán dẫn, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-3-5-cong-logic-cmos">bài 3.5</a>) cần điện áp đủ cao mới đổi trạng thái đủ nhanh. Điện áp thấp thì mỗi cổng logic chậm đi, nhưng xung nhịp vẫn đập đều. Kết quả: một phép tính chưa kịp xong đã bị chốt kết quả cũ, CPU đọc sai lệnh, ghi sai ô nhớ. Datasheet ATmega328P (mục "Speed Grades") ghi rõ: tần số tối đa phụ thuộc điện áp — chip chạy 20 MHz chỉ được bảo đảm ở 4,5–5,5 V, chạy 10 MHz được ở từ 2,7 V, còn xuống 1,8 V thì chỉ tới 4 MHz. Vì vậy Arduino UNO (16 MHz) cần 5 V, và các board họ AVR dùng 3,3 V thường cho chip chạy chậm hơn. Ghi flash/EEPROM lúc áp thấp còn nguy hiểm hơn: ô nhớ có thể ghi dở, nội dung hỏng mà không có lỗi nào báo.</p>
<p>Chip có một cái "còi báo cháy" tích hợp phần cứng: <strong>BOD — Brown-Out Detector</strong> (bộ phát hiện sụt áp). Nó là một mạch so sánh (comparator): một đầu nhận điện áp nguồn đã chia nhỏ, đầu kia nhận một mức chuẩn rất ổn định tạo ngay trong chip (gọi là bandgap reference — nguồn chuẩn điện áp). Khi điện áp nguồn tụt qua ngưỡng, BOD <em>giữ chip ở trạng thái reset</em> — CPU không chạy, không ghi bậy — cho tới khi điện áp hồi lên trên ngưỡng một chút (gọi là <strong>độ trễ — hysteresis</strong>, để chip không chớp tắt liên tục quanh ngưỡng). Rồi chip khởi động lại sạch sẽ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">ATmega328P</span><span class="lz-v">Ngưỡng chọn bằng các bit cầu chì (fuse) <code>BODLEVEL</code>; theo datasheet có ba mức danh định 1,8 V · 2,7 V · 4,3 V. Khi tụt, cờ <code>BORF</code> (bit 2 của <code>MCUSR</code>) được bật để firmware đọc lại sau khi khởi động.</span></div>
<div class="lz-layer"><span class="lz-k">ESP32</span><span class="lz-v">Có bộ phát hiện sụt áp tích hợp, bật sẵn mặc định; khi kích hoạt, chip reset và lý do reset đọc được là <code>ESP_RST_BROWNOUT</code>; cổng nối tiếp thường in dòng "Brownout detector was triggered". Mức ngưỡng chọn khi cấu hình dự án (xem <code>sdkconfig</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Điểm chung</span><span class="lz-v">Phần cứng giữ chip ở reset <em>trước khi</em> firmware kịp làm điều sai; firmware chỉ biết chuyện qua cờ lý do reset ở lần khởi động kế tiếp. Lưu ý: nếu áp tụt rất sâu (hoặc mất hẳn) xuống dưới ngưỡng power-on-reset, chip chạy lại như vừa cấp điện lần đầu và cờ sẽ là POWERON chứ không phải BROWNOUT — xem mục 2.</span></div>
</div>

<h4>1.2 Chạy thử: một cú phát vô tuyến làm tụt áp bao nhiêu?</h4>
<p>Ta mô phỏng bằng chương trình C một pin giả định có nội trở, một tụ lọc đặt song song với tải, và một cú phát vô tuyến kéo dòng lớn trong thời gian ngắn. Đây là <strong>ví dụ với giả định</strong> (không phải số đo của pin hay chip thật): nguồn 3,00 V, nội trở 2,0 Ω, tải nghỉ 20 mA, cú phát 300 mA, ngưỡng BOD 2,70 V. Tụ được tính bằng phương trình <code>dV/dt = ((Vs − V)/R − I_tải) / C</code> theo từng bước 10 micro giây. Công thức này chỉ là hai ý ghép lại: (1) dòng nguồn đẩy qua nội trở là <code>(Vs − V)/R</code> (định luật Ohm với hiệu điện thế hai đầu nội trở); (2) dòng chảy <em>vào</em> tụ bằng dòng nguồn trừ dòng tải, và với tụ thì <code>i_C = C · dV/dt</code> (bài về tụ điện, <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-2-2-tu-dien">bài 2.2</a>) — suy ra <code>dV/dt = (dòng_vào_tụ) / C</code>. Nếu chưa quen ký hiệu: tụ là cái xô nước, <code>C</code> là độ rộng đáy xô; cùng lượng nước chênh (dòng vào − dòng ra) thì xô rộng (C lớn) dâng/hạ mực nước (V) chậm hơn xô hẹp. Mã trích từ <code>01-sut-ap-bod.c</code>:</p>
<pre><code class="language-c">// một bước mô phỏng: điện áp tại nút tụ
double dong_vao = (VS - V) / R_NOITRO;   // dòng nguồn đẩy vào qua nội trở
V += (dong_vao - I_PHAT) / C * DT;       // tụ nạp/xả theo chênh lệch dòng vào - dòng tải
if (V &lt; vmin) vmin = V;                  // ghi lại điểm tụt sâu nhất</code></pre>
<p>Giải thích 3 dòng: <code>V += x</code> nghĩa là "V = V + x"; tụ giống một chiếc xô nước nhỏ ngay cạnh tải — dòng vào lớn hơn dòng tải thì xô đầy lên, nhỏ hơn thì xô vơi đi và điện áp tụt dần.</p>
<div class="out">=== 01. SỤT ÁP KHI PHÁT VÔ TUYẾN (mô hình ví dụ) ===
Giả định: Vs=3.00 V, R=2.0 ohm, nghỉ 20 mA, phát 300 mA, BOD=2.70 V
Áp lúc nghỉ = 2.96 V ; áp khi phát (không tụ) = 2.40 V

tu(uF)       cu phat(ms)  Vmin(V)      ket qua
0            0.4          2.400        BOD RESET
100          0.4          2.472        BOD RESET
470          0.4          2.765        song sot
1000         0.4          2.858        song sot
0            2.0          2.400        BOD RESET
100          2.0          2.400        BOD RESET
470          2.0          2.466        BOD RESET
1000         2.0          2.605        BOD RESET</div>
<p>Đọc kết quả: <strong>không có tụ</strong> thì áp tụt ngay xuống 2,40 V (dưới ngưỡng 2,70 V → reset). Tụ 470 µF cứu được cú phát <em>ngắn</em> (0,4 ms) nhưng <em>không cứu được</em> cú phát dài (2 ms), vì xô nhỏ cạn trước khi cú phát kết thúc. Bài học thiết kế: tụ chỉ che được dòng đỉnh rất ngắn; muốn vượt cú tải kéo dài phải giảm nội trở (nguồn khoẻ hơn, dây ngắn và dày hơn), hoặc <em>phần mềm</em> không kéo tải nặng cùng lúc.</p>
<h4>1.3 Vòng brown-out: chết đi sống lại mãi</h4>
<p>Điều đáng sợ hơn một lần reset là <strong>vòng lặp</strong>: khởi động xong → bật tải nặng → tụt áp → BOD giữ reset → tải biến mất nên áp hồi lên → khởi động lại → bật tải nặng… Từ ngoài nhìn vào, thiết bị "lúc được lúc không" và không bao giờ làm xong việc.</p>
<div class="out">=== Vòng brown-out (không tụ, nguồn yếu) ===
lan    su kien                V(V)     trang thai
1      khoi dong xong         2.96     RUN
1      bat phat vo tuyen      2.40     BOD GIU RESET
1      tai mat, ap hoi        3.00     THOAT RESET
2      khoi dong xong         2.96     RUN
2      bat phat vo tuyen      2.40     BOD GIU RESET
2      tai mat, ap hoi        3.00     THOAT RESET
…
Tong so lan reset do sut ap: 4 / 4 lan thu</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tắt brown-out detector để hết dòng cảnh báo.</strong> Trên diễn đàn ESP32 có mẹo ghi <code>WRITE_PERI_REG(RTC_CNTL_BROWN_OUT_REG, 0)</code> để "hết reset". Nó chỉ <em>bịt còi báo cháy</em>: lỗi nguồn vẫn còn, nhưng giờ chip chạy với điện áp thiếu — lúc đó dễ treo, ghi flash hỏng, đọc cảm biến sai mà không lời cảnh báo nào. Đúng cách: sửa nguồn (tụ, dây, cấp riêng cho động cơ/relay, bộ nguồn đủ dòng), giảm công suất phát, hoặc tuần tự hoá tải nặng.</p></div>
<div class="callout danger"><strong>An toàn điện.</strong> Pin LiPo (lithium-polymer) không được đoản mạch, đâm thủng, nạp sai mạch hoặc để quá nóng — có thể cháy. Khi chưa có người hướng dẫn, chỉ mô phỏng. Mạch có động cơ hay relay: không nối thẳng vào chân vi điều khiển (đã học ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-1-gpio-dien">bài 7.1</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-9-4-dong-co-dc">bài 9.4</a>), và dùng nguồn riêng hoặc nối đất chung có tụ lọc để dòng khởi động của động cơ không kéo áp của chip xuống. Điện lưới 220 V thì không tự đụng vào.</div>
<p><strong>Nếu… thì sao?</strong> Nếu bạn nối servo trực tiếp vào chân 5 V của board cùng nguồn USB yếu, lúc servo bắt đầu quay nó kéo dòng đỉnh, áp 5 V tụt, chip reset — bạn nhìn thấy "board tự khởi động lại mỗi lần servo giật". Cách xử lý đúng là cấp nguồn riêng cho servo, nối GND chung, và đặt tụ lớn gần servo.</p>
<p><strong>Nếu… nội trở không cố định thì sao?</strong> Mô hình 2 Ω ở trên không phải hằng số của tự nhiên. Pin lạnh hoặc gần hết điện có nội trở lớn hơn nhiều lần pin mới ở nhiệt độ phòng; dây dài, đầu nối oxy hoá hay mối hàn kém cũng cộng thêm điện trở theo năm tháng. Hệ quả thật ngoài hiện trường: thiết bị chạy êm cả mùa hè, sang mùa đông (hoặc cuối đời pin) cùng một cú phát vô tuyến lại kéo áp xuống dưới ngưỡng BOD và thiết bị bắt đầu reset. Vì vậy hãy tính tụ và chọn ngưỡng BOD cho <em>trường hợp xấu nhất</em> (pin lạnh, pin yếu, dòng đỉnh lớn nhất), không phải cho cái bàn làm việc của bạn. Thử đổi <code>R_NOITRO</code> trong <code>01-sut-ap-bod.c</code> từ 2,0 lên 4,0 để thấy cùng tụ đó hết cứu được.</p>

<h3>2. Mỗi lần khởi động, hãy đọc "giấy khai sinh": lý do reset</h3>
<p>Mọi vi điều khiển đều biết <em>vì sao</em> nó vừa khởi động lại. Thông tin nằm ở một thanh ghi của khối điều khiển reset, và không bị xoá bởi chính lần reset đó (nếu không thì chẳng còn ý nghĩa). Firmware chuyên nghiệp đọc nó ở dòng đầu tiên của <code>setup()</code> — như bác sĩ cấp cứu hỏi "bạn ngất vì sao" trước khi chữa.</p>
<table>
<thead><tr><th>Lý do</th><th>AVR (ATmega328P)</th><th>ESP32 (<code>esp_reset_reason()</code>)</th><th>Thường nghĩa là</th></tr></thead>
<tbody>
<tr><td>Cấp điện lần đầu</td><td>cờ <code>PORF</code></td><td><code>ESP_RST_POWERON</code></td><td>Bình thường</td></tr>
<tr><td>Nút/chân RESET</td><td>cờ <code>EXTRF</code></td><td><code>ESP_RST_EXT</code> (nếu chip có)</td><td>Người bấm hoặc mạch ngoài kéo</td></tr>
<tr><td>Sụt áp</td><td>cờ <code>BORF</code></td><td><code>ESP_RST_BROWNOUT</code></td><td>Nguồn yếu / tải đỉnh (mục 1)</td></tr>
<tr><td>Watchdog</td><td>cờ <code>WDRF</code></td><td><code>ESP_RST_INT_WDT</code>, <code>ESP_RST_TASK_WDT</code>, <code>ESP_RST_WDT</code></td><td>Chương trình treo (bài 7.4)</td></tr>
<tr><td>Khởi động lại do phần mềm</td><td>(không có cờ riêng)</td><td><code>ESP_RST_SW</code></td><td>Chính firmware gọi <code>esp_restart()</code>, ví dụ sau OTA</td></tr>
<tr><td>Lỗi nghiêm trọng</td><td>(không có)</td><td><code>ESP_RST_PANIC</code></td><td>Chương trình truy cập bộ nhớ sai, hàm <code>abort()</code>…</td></tr>
<tr><td>Dậy sau ngủ sâu</td><td>(không có)</td><td><code>ESP_RST_DEEPSLEEP</code></td><td>Bình thường (bài 7.5)</td></tr>
</tbody>
</table>
<p><strong>Đọc cờ trên AVR.</strong> Trên ATmega328P cờ nằm ở thanh ghi <code>MCUSR</code>. Phải làm đúng hai việc: <em>đọc</em> nó, rồi <em>xoá</em> nó, và <strong>tắt watchdog ngay đầu chương trình</strong>. Đặt đoạn sau ở section <code>.init3</code> (chạy trước cả <code>main()</code>) hoặc ít nhất ở dòng đầu của <code>setup()</code>:</p>
<pre><code class="language-c">#include &lt;avr/wdt.h&gt;
uint8_t mcusr_copy __attribute__((section(".noinit")));   // giữ bản sao cờ để đọc sau
void doc_mcusr(void) __attribute__((naked, section(".init3")));
void doc_mcusr(void) { mcusr_copy = MCUSR; MCUSR = 0; wdt_disable(); }</code></pre>
<div class="callout warn"><strong>Cẩn thận.</strong> Sau một lần reset do watchdog, phần cứng AVR giữ bit <code>WDE</code> bật và chu kỳ watchdog ở mức ngắn nhất. Nếu firmware không xoá <code>MCUSR</code> và gọi <code>wdt_disable()</code> thật sớm, watchdog hết hạn lần nữa trước khi chương trình kịp "cho ăn" và chip reset đi reset lại mãi — một bẫy quen thuộc trong phỏng vấn.</div>
<div class="callout warn"><strong>Cờ không phải lúc nào cũng nói thật.</strong> Nếu áp tụt rất sâu hoặc mất hẳn nguồn, chip chạy lại như vừa cắm điện lần đầu: <code>PORF</code>/<code>ESP_RST_POWERON</code> bật, <code>BORF</code> bị xoá, và log ghi nhầm là "bật nguồn". Vì vậy một thiết bị bị "cắm điện lại" nhiều lần mà lý do luôn là POWERON vẫn có thể là lỗi nguồn. Hãy đối chiếu hai trường khác trong bản tin boot: <code>up</code> (uptime) ngắn bất thường và <code>n</code> (số lần boot) tăng nhanh.</div>
<p>Chỉ riêng một lần reset thì chưa kết luận được. Thiết bị chạy pin có thể ngẫu nhiên reset một lần do nhiễu mà chẳng sao; nhưng <em>ba lần sụt áp liên tiếp</em> thì chắc chắn là chuyện nguồn. Vì thế ta cần <strong>lịch sử</strong> vài lần gần nhất và một chính sách quyết định. Ý hay của người làm firmware: viết chính sách thành hàm C thuần (không đụng phần cứng) để chạy kiểm thử ngay trên laptop — đúng tinh thần <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-6-6-kiem-thu-firmware">bài 6.6</a>:</p>
<pre><code class="language-c">typedef enum { RR_POWERON, RR_SW, RR_BROWNOUT, RR_WDT, RR_PANIC, RR_DEEPSLEEP } Reason;
typedef enum { ACT_NORMAL, ACT_LOW_POWER, ACT_SAFE_MODE } Action;
#define HIST 5

static int bat_thuong(Reason r) { return r == RR_BROWNOUT || r == RR_WDT || r == RR_PANIC; }

// hist[0] = lần mới nhất. n = số phần tử có thật (tối đa HIST)
Action quyet_dinh(const Reason *hist, int n) {
    int brown = 0, bt = 0;
    for (int i = 0; i &lt; n &amp;&amp; i &lt; HIST; i++) {
        if (hist[i] == RR_BROWNOUT) brown++;
        if (bat_thuong(hist[i])) bt++;
    }
    if (bt &gt;= 4) return ACT_SAFE_MODE;     // lỗi lặp lại quá nhiều: chỉ giữ OTA + báo cáo
    if (brown &gt;= 3) return ACT_LOW_POWER;  // nghi nguồn: giảm công suất, hoãn việc nặng
    return ACT_NORMAL;
}</code></pre>
<p>Giải thích cú pháp: <code>enum</code> là danh sách tên gắn với số 0,1,2… để mã dễ đọc (<code>RR_BROWNOUT</code> thay vì số 2); <code>const Reason *hist</code> là "con trỏ tới mảng lịch sử, chỉ đọc, không sửa" — hàm nhận địa chỉ đầu mảng nên không phải sao chép. Toàn bộ hàm này, kèm hàm <code>main()</code> chứa 6 ca kiểm thử, nằm trong <code>05-chinh-sach-reset.c</code>; đoạn trên là phần cốt lõi, tự đủ để đọc hiểu. Chạy 6 ca kiểm thử:</p>
<div class="out">=== 05. CHÍNH SÁCH THEO LỊCH SỬ RESET (kiểm thử trên máy tính) ===
bat dien lan dau                   lich su=[POWERON] -&gt; NORMAL 
khoi dong lai mem (OTA xong)       lich su=[SW,POWERON] -&gt; NORMAL 
3 lan sut ap lien tiep             lich su=[BROWNOUT,BROWNOUT,BROWNOUT,POWERON] -&gt; LOW_POWER (giam cong suat phat, hoan tac vu nang) 
treo/lỗi/sut ap lap lai          lich su=[BROWNOUT,WDT,PANIC,BROWNOUT,POWERON] -&gt; SAFE_MODE (chi giu OTA + bao cao) 
ngu sau roi tinh day (binh thuong) lich su=[DEEPSLEEP,DEEPSLEEP,DEEPSLEEP,DEEPSLEEP,DEEPSLEEP] -&gt; NORMAL 
sut ap xen ke khoi dong mem        lich su=[BROWNOUT,SW,BROWNOUT,SW,BROWNOUT] -&gt; LOW_POWER (giam cong suat phat, hoan tac vu nang) 
Ket qua: tat ca 6 ca dung ky vong</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Khởi động</span><span class="lz-t">Đọc lý do</span><span class="lz-d">Lấy lý do reset hiện tại từ thanh ghi/hàm của chip.</span></div>
<div class="lz-step"><span class="lz-k">Cập nhật</span><span class="lz-t">Thêm vào lịch sử</span><span class="lz-d">Đẩy vào danh sách 5 lần gần nhất, lưu xuống nơi bền (mục 3).</span></div>
<div class="lz-step"><span class="lz-k">Quyết định</span><span class="lz-t"><code>quyet_dinh()</code></span><span class="lz-d">Bình thường / giảm tải / chế độ an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Báo cáo</span><span class="lz-t">Bản tin boot</span><span class="lz-d">Gửi lý do + hành động đã chọn lên server (mục 4).</span></div>
</div>
<p>(Đoạn này chạy trên Wokwi/board thật — xem mục 🔌; logic giống hệt <code>05-chinh-sach-reset.c</code> ở trên.)</p>

<h3>3. Lưu sự cố: RAM không đủ — phải ghi xuống bộ nhớ bền, và phải sống sót khi điện cắt giữa chừng</h3>
<p>Ở bài 7.4 bạn đã ghi "hộp đen" vào vùng <code>.noinit</code> của SRAM: nó còn nguyên qua một lần reset do watchdog. Nhưng SRAM mất dữ liệu khi áp xuống thấp hoặc khi mất điện — không có gì bảo đảm nội dung <code>.noinit</code> còn nguyên sau một lần <em>brown-out</em>. Muốn sự cố sống sót qua mất điện, phải ghi vào bộ nhớ không bay hơi: EEPROM (chip AVR) hoặc flash (ESP32 có thư viện NVS cho cặp khoá–giá trị, và còn tính năng <em>core dump</em> ghi trạng thái chương trình lúc lỗi nặng vào một phân vùng flash riêng).</p>
<p>Nhưng ghi xuống flash lại sinh ra rủi ro mới: <strong>điện có thể cắt đúng lúc đang ghi.</strong> Nếu chỉ có một ô duy nhất và bạn ghi đè lên nó, một lần cắt điện giữa chừng làm hỏng <em>cả bản ghi cũ lẫn bản mới</em>. Cách làm bền vững là <strong>vòng đệm (ring buffer) nhiều ô</strong>, mỗi bản ghi mang <strong>số thứ tự</strong> (tăng dần) và <strong>CRC</strong> (mã kiểm tra: một con số tính từ dữ liệu — đổi một bit thì CRC đổi). Khi đọc lại: bỏ ô có CRC sai, chọn ô hợp lệ có số thứ tự lớn nhất.</p>
<h4>3.1 Bên trong flash: vì sao "xoá rồi mới ghi"</h4>
<p><strong>Flash NOR (ESP32, nhiều chip ARM)</strong> hoạt động theo luật: <em>xoá</em> đưa cả một khối (sector, thường khoảng 4 KB trên ESP32) về toàn bit 1 (<code>0xFF</code>); <em>ghi</em> chỉ có thể đổi bit 1 thành 0, không đổi ngược lại. Muốn đổi 0 thành 1 phải xoá cả sector. Mỗi sector chỉ chịu được số lần xoá hữu hạn (khác nhau tuỳ chip).</p>
<p><strong>EEPROM của AVR thì khác:</strong> nó cho xoá hoặc ghi <em>từng byte</em>, không phải xoá cả khối, và datasheet ATmega328P nêu khoảng 100.000 chu kỳ ghi/xoá cho mỗi ô. Luật "xoá về 0xFF rồi chỉ ghi 1→0" ở trên là của NOR flash, không áp dụng cho EEPROM AVR.</p>
<p>Dù loại nào, vòng đệm đều có ích: nó <em>dàn đều</em> số lần xoá/ghi lên nhiều ô thay vì mài mòn một ô, và chịu được mất điện giữa chừng (ô cũ còn nguyên).</p>
<p>Mã dưới đây trích từ <code>02-nhat-ky-vong-flash.c</code>, nơi <code>flash</code> là mảng 4×16 byte (<code>static uint8_t flash[4][16]</code>) giả lập flash, còn <code>crc32()</code> là hàm tính CRC-32 viết sẵn ngay trong tệp đó (dòng 22–25).</p>
<pre><code class="language-c">typedef struct {            // struct = gộp nhiều trường thành một khối bộ nhớ liền nhau
    uint32_t seq;           // số thứ tự tăng dần (0xFFFFFFFF = ô trống, vì ô vừa xoá toàn bit 1)
    uint8_t  ly_do;         // lý do reset
    uint8_t  pc_lo, pc_hi;  // vài byte địa chỉ lệnh gây lỗi
    uint8_t  rsv[5];
    uint32_t crc;           // CRC-32 của 12 byte đầu
} Rec;                       // tổng cộng 16 byte

static int hop_le(int s, uint32_t *seq) {
    Rec r; memcpy(&amp;r, flash[s], sizeof r);
    if (r.seq == 0xFFFFFFFFu) return 0;                  // ô trống
    if (crc32(flash[s], 12) != r.crc) return 0;          // CRC sai: ghi dở do mất điện
    *seq = r.seq; return 1;
}</code></pre>
<p>Giải thích: <code>&amp;r</code> là địa chỉ của biến <code>r</code>; <code>memcpy</code> sao chép nguyên khối byte từ ô flash vào biến để đọc từng trường; <code>*seq = …</code> ghi vào biến của bên gọi qua con trỏ.</p>
<p>Bước <strong>ghi</strong> là hàm <code>ghi_ban_ghi()</code> (dòng 41–53 của cùng tệp): chọn ô kế tiếp, tính CRC, <em>xoá ô</em>, rồi ghi từng byte — và nếu "cắt điện" thì dừng giữa chừng:</p>
<pre><code class="language-c">static void ghi_ban_ghi(uint32_t seq, uint8_t ly_do, uint8_t lo, uint8_t hi, int ring) {
    int s = 0;
    if (ring) { uint32_t m; int b = slot_moi_nhat(&amp;m); s = (b &lt; 0) ? 0 : (b + 1) % SLOTS; }
    Rec r; memset(&amp;r, 0xFF, sizeof r);
    r.seq = seq; r.ly_do = ly_do; r.pc_lo = lo; r.pc_hi = hi; memset(r.rsv, 0, 5);
    uint8_t tmp[SLOT_BYTES]; memcpy(tmp, &amp;r, sizeof r);
    r.crc = crc32(tmp, 12); memcpy(tmp, &amp;r, sizeof r);
    xoa(s);                                          // xoá ô rồi mới ghi
    for (int i = 0; i &lt; SLOT_BYTES; i++) {
        if (cat_dien_sau_byte &gt;= 0 &amp;&amp; i &gt;= cat_dien_sau_byte) { cat_dien_sau_byte = -1; return; } // MẤT ĐIỆN
        ghi_byte(s, i, tmp[i]);
    }
}</code></pre>
<p>Chương trình <code>02-nhat-ky-vong-flash.c</code> dùng một "flash giả" 4 ô × 16 byte, cố ý <strong>cắt điện sau 7 byte</strong> trong lúc ghi, để xem hai thiết kế khác nhau chịu đòn thế nào:</p>
<div class="out">=== 02. NHẬT KÝ SỰ CỐ TRÊN FLASH (mô phỏng) ===
1 o, truoc khi ghi lan 2           -&gt; slot 0, seq=1, ly_do=3
1 o, sau khi mat dien giua chung   -&gt; KHONG doc duoc ban ghi nao
vong 4 o, sau 3 ban ghi            -&gt; slot 2, seq=3, ly_do=3
vong 4 o, mat dien khi ghi #4      -&gt; slot 2, seq=3, ly_do=3

Sau 1000 ban ghi, so lan xoa moi o (vong 4 o): 250 250 250 250
Cung 1000 ban ghi nhung chi dung 1 o: 1000 lan xoa tren o do</div>
<p>Với một ô duy nhất: trước lần ghi thứ hai còn đọc được bản ghi số 1; sau lần cắt điện thì <em>mất sạch</em> (nhật ký đúng vào lúc bạn cần nó nhất!). Với vòng đệm: lần ghi thứ tư bị cắt giữa chừng, nhưng ô cũ (số 3) vẫn nguyên và vẫn đọc được. Phần dưới của output cho thấy lợi ích phụ: 1.000 bản ghi chia đều 250 lần xoá cho mỗi ô thay vì dồn 1.000 lần lên một ô.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ghi</span><span class="lz-t">Chọn ô kế tiếp</span><span class="lz-d">Ô mới nhất + 1, quay vòng. Ô cũ vẫn còn nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Ghi</span><span class="lz-t">Xoá ô → ghi từng byte</span><span class="lz-d">CRC nằm ở cuối: bản ghi "chỉ hợp lệ khi byte cuối đã tới nơi".</span></div>
<div class="lz-step"><span class="lz-k">Mất điện?</span><span class="lz-t">Ô dở có CRC sai</span><span class="lz-d">Lần khởi động sau bỏ nó đi, dùng ô hợp lệ lớn nhất.</span></div>
<div class="lz-step"><span class="lz-k">Đọc</span><span class="lz-t">Số thứ tự lớn nhất</span><span class="lz-d">Đó là sự cố gần nhất đáng tin.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi nhật ký đúng lúc điện đang sụp.</strong> Ghi flash lúc điện áp đang tụt là lúc dễ hỏng nhất, và có thể đang làm chip tụt thêm (ghi/xoá flash cũng tốn dòng). Thiết kế tốt không cố ghi lúc nguồn đang sụp: nó <em>đọc lý do reset ở lần khởi động tiếp theo</em> (cờ thường vẫn còn, trừ khi áp tụt sâu đến mức chip chạy lại như bật nguồn, xem mục 2) và ghi bản ghi lúc nguồn đã ổn. Nếu thật sự cần ghi lúc sắp mất điện thì phải có tụ dự phòng đủ năng lượng để ghi xong bản ghi nhỏ, và bản ghi phải có CRC như trên.</p></div>
<p><strong>Ở ESP32.</strong> Dùng <code>Preferences</code>/NVS để lưu bộ đếm và lịch sử lý do reset (đoạn code ở mục 🔌 bên dưới), và dùng core dump khi cần ngăn xếp đầy đủ. Hai tính năng này là phần của ESP-IDF — xem link cuối bài.</p>

<h3>4. Gửi log tối thiểu: ít nhưng đủ để trả lời "chuyện gì, khi nào, ở phiên bản nào"</h3>
<p>Có ba cám dỗ khi làm log từ xa: gửi mọi thứ (tốn pin, tốn băng thông, ngập server), không gửi gì (mù), hoặc gửi bí mật (lộ khoá). Hướng đi đúng là <strong>bản tin boot nhỏ</strong> mỗi lần khởi động và <strong>nhịp tim (heartbeat)</strong> chậm; còn sự kiện lỗi thì gửi có giới hạn tốc độ.</p>
<table>
<thead><tr><th>Trường</th><th>Vì sao cần</th></tr></thead>
<tbody>
<tr><td><code>id</code></td><td>Biết thiết bị nào</td></tr>
<tr><td><code>fw</code> (phiên bản firmware)</td><td>Lỗi chỉ ở bản 1.4.2? thì biết ngay bản nào cần vá/quay lại</td></tr>
<tr><td><code>rr</code> (lý do reset)</td><td>Phân loại: nguồn, treo, panic…</td></tr>
<tr><td><code>up</code> (uptime — thời gian đã chạy liên tục)</td><td>Chết sau bao lâu? "luôn 49 ngày" gợi ngay lỗi tràn <code>millis()</code></td></tr>
<tr><td><code>heapMin</code> (bộ nhớ trống thấp nhất)</td><td>Phát hiện rò rỉ trước khi chết</td></tr>
<tr><td><code>rssi</code> (cường độ sóng Wi-Fi)</td><td>Phân biệt lỗi nguồn với lỗi sóng</td></tr>
<tr><td><code>n</code> (số lần boot)</td><td>Thấy bão reset</td></tr>
</tbody>
</table>
<p>Không gửi: mật khẩu Wi-Fi, token API, khoá riêng, hay dữ liệu cá nhân. Đây là bài học từ <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-1-be-mat-tan-cong">bài 14.1</a>: log đi qua nhiều tay, và đường truyền phải được mã hoá (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-2-tls-thiet-bi">bài 14.2</a>).</p>
<h4>4.1 Nhỏ gọn đến mức nào, và bao nhiêu thì ngập?</h4>
<p>Chương trình <code>03-log-toi-thieu.mjs</code> (Node.js) so cùng một bản tin boot dạng chữ JSON với dạng nhị phân 16 byte, rồi tính một ví dụ giả định cho 1.000 thiết bị:</p>
<div class="out">=== 03A. BẢN TIN BOOT: JSON so với nhị phân ===
JSON: 91 byte -&gt; {"id":"esp-0007","fw":"1.4.2","rr":"BROWNOUT","up":86400,"heapMin":41232,"rssi":-71,"n":12}
Nhị phân: 16 byte -&gt; 0107001402028051010010a10000b90c
Ví dụ giả định: 1000 thiết bị, 1 heartbeat mỗi 5 phút = 288 bản tin/ngày/thiết bị
  Tổng: 288000 bản tin/ngày; nếu mỗi bản 91 byte -&gt; 26208000 byte/ngày (chưa tính phần đầu gói MQTT/TCP)</div>
<p>JSON dễ đọc nhưng dài gấp nhiều lần; nhị phân gọn nhưng phải có tài liệu mô tả từng byte. Chọn theo bài toán: ít thiết bị, ít bản tin → JSON cho dễ gỡ lỗi; đội máy lớn chạy pin → nhị phân (so sánh giao thức ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-4-http-mqtt-coap">bài 13.4</a>).</p>
<h4>4.2 Chống "bão log"</h4>
<p>Khi sóng chập chờn hoặc cảm biến lỗi, vòng lặp có thể sinh ra hàng trăm dòng giống nhau mỗi giây. Hai kỹ thuật rẻ: <strong>gộp lặp</strong> (cùng nội dung thì chỉ đếm, rồi gửi "lặp thêm N lần" một lần) và <strong>token bucket</strong> (xô thẻ: mỗi tin gửi tiêu một thẻ, thẻ được nạp lại chậm theo thời gian; hết thẻ thì bỏ). Trong output, 20 sự kiện chỉ còn 4 dòng:</p>
<div class="out">=== 03B. CHỐNG NGẬP LOG: gộp lặp + token bucket ===
t=0.0s gửi: I2C timeout addr=0x76
t=2.4s gửi: (tóm tắt) "I2C timeout addr=0x76" lặp thêm 11 lần
t=2.4s gửi: I2C hồi phục
t=2.6s gửi: Wi-Fi mất sóng
Sinh ra 20 sự kiện, gửi 4 dòng</div>
<h4>4.3 Server Node.js phát hiện thiết bị chết</h4>
<p>Thiết bị đã chết thì không thể tự báo "tôi chết". MQTT giải quyết bằng <strong>Last Will</strong> (di chúc: broker tự phát một tin nhắn thay thiết bị khi nó mất kết nối bất thường — xem <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-1-mqtt">bài 13.1</a>). Demo dùng giao thức dòng chữ tự chế (không phải MQTT thật) để bạn nhìn thấy ý tưởng: server mở cổng 18741 trên 127.0.0.1, ba thiết bị giả kết nối; thiết bị tắt đàng hoàng gửi <code>BYE</code>, thiết bị ngắt đột ngột thì server tự nhận ra, và cuối cùng server tổng hợp lý do reset theo từng thiết bị:</p>
<div class="out">=== 03C. SERVER NODE NHẬN LOG VÀ PHÁT HIỆN THIẾT BỊ CHẾT ===
esp-0001 tắt sạch (BYE)
esp-0002 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0002 tắt sạch (BYE)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)
esp-0007 NGẮT BẤT THƯỜNG -&gt; phát "offline" (giống Last Will)

Tổng hợp lý do reset theo thiết bị:
esp-0001: {"POWERON":1}
esp-0002: {"POWERON":1,"SW":1}
esp-0007: {"POWERON":1,"BROWNOUT":4}  &lt;-- CẢNH BÁO: sụt áp lặp lại, kiểm nguồn/tụ

Server đã đóng.</div>
<p>Cách đọc output: mỗi lần thiết bị reset thì kết nối TCP của nó bị đứt, nên server thấy một lần "ngắt bất thường". <code>esp-0007</code> có 1 lần POWERON và 4 lần BROWNOUT, tức 5 lần khởi động và 5 kết nối, nên có 5 dòng ngắt (4 lần giữa chừng và 1 lần cuối cùng khi thiết bị chết hẳn, không gửi <code>BYE</code>). <code>esp-0002</code> có 1 lần reset mềm (<code>SW</code>) làm đứt kết nối thứ nhất, rồi lần chạy thứ hai tắt sạch bằng <code>BYE</code>; <code>esp-0001</code> chỉ chạy một lần và tắt sạch. Dòng "tắt sạch" nghĩa là thiết bị chủ động báo trước, nên không bị coi là sự cố.</p>
<p>Thiết bị <code>esp-0007</code> bị sụt áp 4 lần nên được cảnh báo kiểm nguồn/tụ — giống đúng tình huống mục 1.3. Ở sản phẩm thật bạn lưu vào PostgreSQL và vẽ bằng Grafana (<a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-13-3-du-lieu-chuoi-thoi-gian">bài 13.3</a>, khoá <a href="/courses/postgresql">PostgreSQL</a>, khoá <a href="/courses/observability-monitoring">giám sát</a>):</p>
<pre><code class="language-sql">CREATE TABLE device_boot (
  device_id text NOT NULL,
  fw        text NOT NULL,
  reason    text NOT NULL,
  uptime_s  integer,
  heap_min  integer,
  boot_n    integer,
  at        timestamptz NOT NULL DEFAULT now()
);
-- Thiết bị nào sụt áp từ 3 lần trở lên trong 7 ngày qua?
SELECT device_id, count(*) AS n
FROM device_boot
WHERE reason = 'BROWNOUT' AND at &gt; now() - interval '7 days'
GROUP BY device_id
HAVING count(*) &gt;= 3
ORDER BY n DESC;</code></pre>
<p>(Đoạn SQL này chạy trên PostgreSQL của bạn, không có output ở đây.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thiết bị gửi log đúng lúc mạng vừa trở lại.</strong> Mạng rớt 2 giờ, thiết bị dồn log lại rồi xả cùng lúc khi có sóng — nghìn thiết bị cùng làm điều đó sau mất điện cả khu phố sẽ đè sập broker, và tệ hơn, việc nối mạng tốn dòng đỉnh có thể gây sụt áp lần nữa (vòng lặp mục 1.3!). Cách tránh: gộp lặp, giới hạn tốc độ, thêm độ trễ ngẫu nhiên (jitter) trước khi gửi.</p></div>

<h3>5. Thử nghiệm dài ngày: tua nhanh thời gian ngay trên laptop</h3>
<p><strong>Soak test</strong> (thử "ngâm": chạy liên tục nhiều ngày ở điều kiện gần thật) là cách bắt các lỗi chỉ lộ ra sau thời gian dài. Nhưng bạn không thể đợi 50 ngày mỗi lần sửa mã. Mẹo của dân firmware: tách logic ra hàm C thuần, rồi <strong>tua nhanh thời gian</strong> — đặt đồng hồ giả sát điểm tràn, hay cho chạy hàng nghìn "giờ" trong vài mili giây.</p>
<p><strong>Lỗi kinh điển số 1: <code>millis()</code> tràn.</strong> Hàm <code>millis()</code> (<a href="/courses/internet-of-things/learn?lessonSlug=iot102-millis">IOT102 8.1</a>) trả số đếm mili giây dạng <code>uint32_t</code> (số nguyên 32 bit không dấu, tối đa 4.294.967.295). Đến đó nó quay về 0. Thời gian để đếm hết là 2<sup>32</sup> mili giây, tức khoảng 49,7 ngày. Chương trình <code>04-thu-dai-ngay.c</code> so hai cách viết kiểm tra hết hạn khi đồng hồ vừa tràn:</p>
<pre><code class="language-c">// Cách SAI: so sánh trực tiếp với mốc tuyệt đối
static int het_han_sai(uint32_t now, uint32_t deadline) { return now &gt;= deadline; }
// Cách ĐÚNG: trừ rồi ép sang số có dấu 32 bit (đúng khi khoảng cách &lt; 2^31 ms)
static int het_han_dung(uint32_t now, uint32_t deadline) { return (int32_t)(now - deadline) &gt;= 0; }</code></pre>
<p>Vì sao cách đúng chạy được: <code>now - deadline</code> với số không dấu luôn cho đúng khoảng cách mod 2<sup>32</sup>, và ép sang <code>int32_t</code> biến "khoảng cách rất lớn" (đã quấn vòng) thành số âm, tức "chưa tới hạn".</p>
<div class="out">=== 04A. millis() TRÀN SAU 49.71 NGÀY ===
Hom nay: now=4294967040, deadline=744 (da quan vong)
now(ms)      troi qua(ms) cach SAI   cach DUNG
4294967040   0            HET HAN    chua
4294967290   250          HET HAN    chua
244          500          chua       chua
494          750          chua       chua
744          1000         HET HAN    HET HAN
994          1250         HET HAN    HET HAN
1244         1500         HET HAN    HET HAN</div>
<p>Cách SAI báo "HẾT HẠN" ngay lập tức (vì mốc đã quấn thành số nhỏ 744 còn <code>now</code> là số rất lớn), rồi đổi thành "chưa" rồi lại "HẾT HẠN" lúc <code>now</code> quấn qua. Cách ĐÚNG hết hạn đúng ở mốc 1.000 ms. Bạn sẽ không bao giờ phát hiện lỗi này bằng thử nghiệm bình thường vì nó chỉ lộ ra sau gần 50 ngày — nhưng tua nhanh thì lộ ngay.</p>
<p><strong>Lỗi kinh điển số 2: rò rỉ chậm.</strong> Mỗi lần một nhánh lỗi hiếm quên giải phóng vài byte. Trên bàn làm việc bạn chạy một giờ chẳng thấy gì; ngoài hiện trường, nó là quả bom hẹn giờ. Giả định heap 200.000 byte, 6 lần lỗi mỗi giờ, mỗi lần quên 24 byte:</p>
<div class="out">=== 04B. RÒ RỈ HEAP CHẬM: TUA NHANH ĐỂ BIẾT NGÀY HẾT BỘ NHỚ ===
Gio thu 1112 (~46.3 ngay): heap con 39872 byte -&gt; duoi nguong canh bao 40000
Gio thu 1389 (~57.9 ngay): HET HEAP -&gt; thiet bi treo/reset
Thu 1 tieng tren ban lam viec: heap giam chi 144 byte -&gt; mat thuong khong thay.</div>
<p>Hơn một tháng rưỡi thiết bị vẫn trông khoẻ, rồi chết. Đây là lý do bản tin boot có trường <code>heapMin</code> (mục 4): nhìn xu hướng thấy dốc xuống trước khi chết.</p>
<table>
<thead><tr><th>Thử gì</th><th>Cách thực hiện</th><th>Dấu hiệu lỗi</th></tr></thead>
<tbody>
<tr><td>Tràn bộ đếm thời gian</td><td>Đặt đồng hồ giả sát điểm tràn (như 04A)</td><td>Hết hạn sớm/muộn, vòng lặp ngừng chạy</td></tr>
<tr><td>Rò bộ nhớ</td><td>Tua nhanh hoặc chạy lâu, theo dõi <code>heapMin</code></td><td>Heap trống giảm đều</td></tr>
<tr><td>Mất điện giữa lúc ghi</td><td>Chèn lỗi (fault injection) — cắt điện sau byte thứ k như demo 02</td><td>Nhật ký/cấu hình hỏng</td></tr>
<tr><td>Mất mạng dài</td><td>Tắt Wi-Fi 30 phút rồi bật lại</td><td>Bão log, không nối lại được</td></tr>
<tr><td>Nguồn dao động</td><td>Đổi điện áp nguồn từ cao xuống thấp (trên bàn thí nghiệm có người hướng dẫn)</td><td>Reset sụt áp, hành vi lạ</td></tr>
<tr><td>Cập nhật OTA lặp</td><td>Nạp OTA nhiều lần, thỉnh thoảng rút nguồn giữa chừng</td><td>Không quay lại được bản cũ (bài 11.5)</td></tr>
</tbody>
</table>
<div class="note-ct">Nghề thật còn thêm một lớp bảo hiểm: phát hành bản mới cho một <em>nhóm nhỏ</em> thiết bị trước (canary — "chim hoàng yến trong mỏ"), theo dõi log vài ngày, rồi mới mở rộng. Có log từ xa thì bạn thấy ngay nhóm nhỏ ấy có tăng reset hay không; không có log thì "canary" chỉ là cầu may.</div>

<h3>6. Sự cố thật: Mars Pathfinder (1997) — nhờ có dấu vết ghi lại mà sửa được từ xa</h3>
<p>Tàu Mars Pathfinder tự reset nhiều lần giữa lúc làm việc trên Sao Hoả do <strong>đảo ngược ưu tiên (priority inversion)</strong> trong hệ điều hành thời gian thực VxWorks — chi tiết cơ chế bạn đã đọc ở bài 7.4. Bài học riêng cho bài này là phần sau: vì con tàu có bộ ghi vết sự kiện (<em>trace</em>) của VxWorks, đội mặt đất có <strong>dữ liệu chẩn đoán</strong> từ chính con tàu, nhờ đó tìm ra lỗi và bật <em>priority inheritance</em> (thừa kế ưu tiên) <em>từ xa</em>, không cần chạm vào tàu. Đúng với thiết bị của bạn: nếu không có lý do reset và log, bạn chỉ có đoán mò; có thì bạn có nguyên nhân và một bản vá OTA. (Nguồn: bản kể công khai của Glenn Reeves và Mike Jones, JPL, 1997, "What really happened on Mars".)</p>

<h3>Chạy thử từng bước trên máy tính của bạn</h3>
<p>Bạn cần một trình biên dịch C (<code>cc</code>/<code>gcc</code>/<code>clang</code>) và Node.js 22 trở lên. Các tệp nằm trong thư mục <code>chay/emb-14-4-do-tin-cay/</code>.</p>
<pre><code class="language-bash">cc -std=c11 -Wall -O2 -o 01-sut-ap-bod 01-sut-ap-bod.c -lm &amp;&amp; ./01-sut-ap-bod
cc -std=c11 -Wall -O2 -o 02-nhat-ky-vong-flash 02-nhat-ky-vong-flash.c &amp;&amp; ./02-nhat-ky-vong-flash
node 03-log-toi-thieu.mjs
cc -std=c11 -Wall -O2 -o 04-thu-dai-ngay 04-thu-dai-ngay.c &amp;&amp; ./04-thu-dai-ngay
cc -std=c11 -Wall -O2 -o 05-chinh-sach-reset 05-chinh-sach-reset.c &amp;&amp; ./05-chinh-sach-reset</code></pre>
<p>Kết quả mong đợi: mỗi chương trình in các khối giống hệt output ở trên (số liệu mô phỏng cố định, không ngẫu nhiên). Nếu bạn đổi tham số (xem phần 🧪), số sẽ khác — đó là điều nên làm.</p>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p><strong>Phần A — Đọc lý do reset trên ESP32 (Wokwi).</strong> Mở <a href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">wokwi.com/projects/new/esp32</a> (Wokwi chạy dự án mới ngay, không cần đăng nhập). Thêm hai nút nhấn (pushbutton) và nối:</p>
<table>
<thead><tr><th>Linh kiện</th><th>Chân</th><th>⇒</th><th>Nối tới</th></tr></thead>
<tbody>
<tr><td>Nút A</td><td>một chân</td><td>⇒</td><td>GPIO 4 của ESP32</td></tr>
<tr><td>Nút A</td><td>chân còn lại</td><td>⇒</td><td>GND</td></tr>
<tr><td>Nút B</td><td>một chân</td><td>⇒</td><td>GPIO 5 của ESP32</td></tr>
<tr><td>Nút B</td><td>chân còn lại</td><td>⇒</td><td>GND</td></tr>
</tbody>
</table>
<p>Hai chân được cấu hình <code>INPUT_PULLUP</code> (điện trở kéo lên nội bộ, nhả nút = mức cao, bấm nút = nối xuống GND = mức thấp). Dán mã sau vào <code>sketch.ino</code> rồi bấm nút chạy (▶):</p>
<pre><code class="language-cpp">#include &lt;Arduino.h&gt;
#include &lt;Preferences.h&gt;
#include &lt;esp_system.h&gt;

Preferences prefs;
const int PIN_RESTART = 4;   // nút A: khởi động lại bằng phần mềm
const int PIN_CRASH   = 5;   // nút B: cố ý gây lỗi nghiêm trọng (panic)

// một chữ cái cho mỗi lý do, để lịch sử 5 lần gọn trong một chuỗi
char maLyDo(esp_reset_reason_t r) {
  switch (r) {
    case ESP_RST_POWERON:   return 'P';
    case ESP_RST_SW:        return 'S';
    case ESP_RST_PANIC:     return 'C';
    case ESP_RST_INT_WDT:
    case ESP_RST_TASK_WDT:
    case ESP_RST_WDT:       return 'W';
    case ESP_RST_BROWNOUT:  return 'B';
    case ESP_RST_DEEPSLEEP: return 'D';
    default:                return '?';
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RESTART, INPUT_PULLUP);
  pinMode(PIN_CRASH, INPUT_PULLUP);

  prefs.begin("rel", false);                       // vùng NVS tên "rel"
  uint32_t boots = prefs.getUInt("boots", 0) + 1;  // đếm số lần boot
  prefs.putUInt("boots", boots);

  String hist = prefs.getString("hist", "");       // lịch sử, lần mới nhất ở đầu
  hist = String(maLyDo(esp_reset_reason())) + hist;
  if (hist.length() &gt; 5) hist = hist.substring(0, 5);
  prefs.putString("hist", hist);

  int brown = 0;
  for (size_t i = 0; i &lt; hist.length(); i++) if (hist[i] == 'B') brown++;

  // bản tin boot tối thiểu (giống bước 4 của bài)
  Serial.print("{&#92;"boot&#92;":"); Serial.print(boots);
  Serial.print(",&#92;"hist&#92;":&#92;""); Serial.print(hist);
  Serial.print("&#92;",&#92;"brownouts&#92;":"); Serial.print(brown);
  Serial.println("}");
}

void loop() {
  if (digitalRead(PIN_RESTART) == LOW) {
    Serial.println("Nut A: esp_restart()");
    delay(100);
    esp_restart();                                 // lý do kế tiếp: SW
  }
  if (digitalRead(PIN_CRASH) == LOW) {
    Serial.println("Nut B: ghi vao dia chi 0 -&gt; panic");
    delay(100);
    *(volatile int *)0 = 1;                        // lý do kế tiếp: PANIC
  }
  static uint32_t lastBeat = 0;
  if (millis() - lastBeat &gt;= 3000) {               // nhịp tim mỗi 3 giây
    lastBeat = millis();
    Serial.println("heartbeat");
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật; logic đếm sụt áp và lý do reset giống <code>05-chinh-sach-reset.c</code> ở trên.)</p>
<div class="callout ok"><strong>Bạn sẽ thấy</strong> (mô tả kết quả mong đợi, không phải output đã chạy ở đây): ở Serial Monitor, lần chạy đầu in một dòng JSON có <code>"boot":1</code> và lịch sử bắt đầu bằng chữ <code>P</code> (cấp điện). Bấm nút A: board khởi động lại, boot tăng lên 2, lịch sử thêm chữ <code>S</code> ở đầu. Bấm nút B: Serial in thông báo lỗi nghiêm trọng của ESP32 (kiểu "Guru Meditation Error"), board tự khởi động lại, lịch sử thêm chữ <code>C</code>. Dừng và chạy lại mô phỏng có thể xoá bộ nhớ NVS giả lập — đó là hạn chế của mô phỏng, board thật giữ nguyên qua cắt điện. Sụt áp thật thì mô phỏng trong bài này không tạo được; hãy dùng Phần B để thấy vật lý của nó.</div>
<p><strong>Phần B — Nhìn sụt áp bằng Falstad.</strong> Mở <a href="https://www.falstad.com/circuit/" target="_blank" rel="noopener">falstad.com/circuit</a> (chạy trên trình duyệt, không cần tài khoản). Dựng: nguồn điện áp 3 V → điện trở 2 Ω nối tiếp → một nút. Từ nút: tụ 470 µF xuống GND, và một công tắc nối tiếp điện trở 8 Ω xuống GND (đóng công tắc = bật tải khoảng 300 mA). Nhấp phải vào nút → thêm Scope (máy hiện sóng). Đóng công tắc khi mô phỏng chạy.</p>
<div class="callout ok"><strong>Bạn sẽ thấy</strong>: khi đóng công tắc, đồ thị điện áp tại nút tụt xuống rồi chùng dần về mức thấp hơn mức ban đầu; tụ càng lớn thì đoạn tụt càng chậm. Thử đổi tụ nhỏ hơn: sụt nhanh hơn. Thử tăng điện trở nội 2 Ω: sụt sâu hơn. Đó chính là hình ảnh của chương trình 01.</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review nguồn trong thiết kế phần cứng.</strong> Trước khi đặt PCB, kỹ sư phần cứng ước lượng dòng đỉnh (vô tuyến, động cơ, relay), chọn tụ lọc, kiểm đường nguồn và đặt ngưỡng BOD phù hợp pin; firmware engineer đọc datasheet chip để biết điện áp vận hành tối thiểu theo tần số.</li>
<li><strong>Ghi lý do reset ngay dòng đầu của firmware</strong> và đưa vào mọi bản tin boot; mọi lần reset bất thường coi là lỗi cần truy nguyên nhân, không bỏ qua.</li>
<li><strong>Kế hoạch thử nghiệm độ tin cậy</strong>: chạy dài ngày, đổi nhiệt độ, dao động nguồn, mất mạng, cắt điện ngẫu nhiên giữa lúc ghi flash; ghi kết quả để so sánh giữa các bản firmware.</li>
<li><strong>Quy ước viết mã an toàn</strong>: ở công ty ô tô/công nghiệp, mã C nhúng thường tuân theo bộ quy tắc như <strong>MISRA C</strong> (tập quy tắc viết C an toàn) để tránh hành vi không xác định, tràn số; công cụ phân tích tĩnh được chạy trong CI.</li>
<li><strong>Quan sát đội thiết bị</strong>: dashboard (Grafana) theo lý do reset, theo phiên bản firmware; cảnh báo khi một phiên bản tăng reset; phát hành OTA từng đợt nhỏ có quay lại bản cũ (bài 11.5, 14.3); sau sự cố viết biên bản rút kinh nghiệm (post-mortem) không đổ lỗi cho cá nhân.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"BOD và watchdog khác nhau thế nào?"</strong> — BOD canh <em>điện áp</em> (phần cứng so sánh nguồn với mức chuẩn, giữ chip ở reset khi nguồn thấp); watchdog canh <em>chương trình</em> (bộ đếm ngược, không được "cho ăn" định kỳ thì reset). Một cái bắt lỗi nguồn, một cái bắt lỗi treo; thiết bị nghiêm túc dùng cả hai.</li>
<li><strong>"Thiết bị ngoài hiện trường reset lung tung, bạn làm gì?"</strong> — Xem lý do reset trong log: nếu sụt áp thì điều tra nguồn/tụ/tải đỉnh; nếu watchdog thì tìm chỗ treo; nếu panic thì lấy core dump. Gom theo phiên bản firmware để xem có phải bản mới sinh lỗi. Không tắt BOD để "hết reset".</li>
<li><strong>"Làm sao nhật ký sự cố không hỏng nếu mất điện giữa lúc ghi?"</strong> — Vòng đệm nhiều ô, mỗi bản ghi có số thứ tự và CRC; lúc đọc bỏ bản có CRC sai và chọn bản hợp lệ mới nhất. Ghi lúc khởi động sau, không ghi lúc nguồn đang sụp.</li>
</ul>

<h3>Kiến thức liên quan</h3>
<ul>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-4-watchdog">Bài 7.4 — Watchdog</a>: cơ chế bên trong và hộp đen <code>.noinit</code>.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-7-5-tiet-kiem-dien">Bài 7.5 — Ngủ và tuổi thọ pin</a>: gửi log tiết kiệm.</li>
<li><a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-11-5-ota">Bài 11.5 — OTA</a> và <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-3-secure-boot">bài 14.3</a>: vá lỗi đã tìm ra.</li>
<li><a href="/courses/debug-co-phuong-phap">Khoá Gỡ lỗi có phương pháp</a>: tìm nguyên nhân gốc từ dấu vết.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Biên dịch và chạy <code>01-sut-ap-bod.c</code>. Mở tệp, đổi trong mảng <code>Cs[]</code> giá trị <code>470e-6</code> thành <code>220e-6</code>, chạy lại. Ghi lại cú phát 0,4 ms còn sống hay bị BOD reset.</li>
<li>Trong <code>01-sut-ap-bod.c</code> đổi <code>R_NOITRO</code> từ 2.00 xuống 1.00 rồi chạy lại. Nhìn hàng không tụ (0 µF): áp khi phát là 2,700 V, chạm đúng ngưỡng; chương trình ghi "song sot" vì BOD chỉ reset khi áp <em>thấp hơn</em> ngưỡng. Giải thích bằng <code>V = Vs − I × R</code> vì sao con số đó ra 2,70, và vì sao thiết kế thật không bao giờ để áp sát ngưỡng như vậy (nguồn lệch một chút là reset).</li>
<li>Chạy <code>02-nhat-ky-vong-flash.c</code>, đổi <code>cat_dien_sau_byte = 7</code> (dòng ngay trước <code>ghi_ban_ghi(4, …)</code>) thành 15 rồi thành 0. Bản ghi nào còn đọc được?</li>
<li>Chạy <code>03-log-toi-thieu.mjs</code>; đổi điều kiện <code>bo &gt;= 3</code> thành <code>bo &gt;= 5</code> và xem còn cảnh báo không.</li>
<li>Trong <code>04-thu-dai-ngay.c</code> đổi <code>moi_gio_loi</code> từ 6 xuống 2. Heap hết sau bao nhiêu ngày? Rồi thêm một ca kiểm thử mới vào <code>05-chinh-sach-reset.c</code>: khai báo thêm mảng <code>g[]</code> và một dòng <code>thu(...)</code>, chạy lại.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đọc được output mới của từng chương trình và giải thích được vì sao nó khác output gốc — đặc biệt ở bước 2 (nội trở giảm → áp tụt ít hơn, nhưng vẫn sát ngưỡng thì không an toàn) và bước 3 (bản ghi dở có CRC sai nên bị bỏ).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Brown-out (sụt áp)</span><span class="v">Điện áp nguồn tụt dưới mức chip cần để tính đúng nhưng chưa về 0.</span></div>
<div class="kv"><span class="k">BOD — Brown-Out Detector (bộ phát hiện sụt áp)</span><span class="v">Mạch so sánh trong chip, giữ chip ở reset khi nguồn dưới ngưỡng.</span></div>
<div class="kv"><span class="k">Hysteresis (độ trễ)</span><span class="v">Chênh lệch giữa ngưỡng vào và ngưỡng ra khỏi reset để không chớp tắt liên tục.</span></div>
<div class="kv"><span class="k">Reset reason (lý do reset)</span><span class="v">Cờ trong chip cho biết lần khởi động này do nguồn, watchdog, phần mềm hay lỗi.</span></div>
<div class="kv"><span class="k">Ring buffer (vòng đệm)</span><span class="v">Nhiều ô ghi quay vòng; ô cũ còn nguyên khi ô mới bị ghi dở.</span></div>
<div class="kv"><span class="k">CRC (mã kiểm tra vòng)</span><span class="v">Con số tính từ dữ liệu để phát hiện dữ liệu bị hỏng.</span></div>
<div class="kv"><span class="k">Heartbeat (nhịp tim)</span><span class="v">Tin nhắn nhỏ gửi đều để server biết thiết bị còn sống.</span></div>
<div class="kv"><span class="k">Soak test (thử ngâm)</span><span class="v">Chạy liên tục nhiều ngày để bắt lỗi chỉ lộ ra sau thời gian dài.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Ngoài hiện trường không ai bấm Reset: thiết bị phải tự phát hiện, ghi lại, hồi phục và báo cáo.</li>
<li>Sụt áp xảy ra khi dòng tải lớn kéo điện áp xuống theo <code>V = Vs − I × R</code>; BOD giữ chip ở reset thay vì để nó chạy sai, và đừng bao giờ tắt BOD để "hết lỗi".</li>
<li>Tụ chỉ che được dòng đỉnh rất ngắn; cú tải kéo dài cần nguồn khoẻ hơn hoặc phần mềm tuần tự hoá tải.</li>
<li>Đọc lý do reset ngay dòng đầu, giữ lịch sử vài lần, và dùng chính sách thuần C (kiểm thử được trên laptop) để quyết định bình thường, giảm tải hay chế độ an toàn.</li>
<li>Nhật ký sự cố phải chịu được mất điện giữa chừng: vòng đệm, số thứ tự, CRC; ghi ở lần khởi động sau.</li>
<li>Log tối thiểu (boot report + heartbeat) và chống bão log; thử dài ngày bằng cách tua nhanh thời gian (tràn <code>millis()</code> sau khoảng 49,7 ngày, rò rỉ chậm).</li>
</ul>

<a class="link-card" href="https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datasheet ATmega328P (Atmel-7810 rev. 7810D)</span><span class="lc-sub">Mục BOD (cầu chì BODLEVEL), thanh ghi MCUSR và bảng tốc độ theo điện áp — nguồn gốc cho mục 1 và 2.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/fatal-errors.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Fatal Errors (lỗi nghiêm trọng)</span><span class="lc-sub">Panic, watchdog, brownout xử lý ra sao và chip in gì khi gặp chúng.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-guides/core_dump.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Core Dump</span><span class="lc-sub">Lưu trạng thái chương trình lúc lỗi nặng vào flash để phân tích sau.</span></span>
</a>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/wdts.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Watchdog Timers</span><span class="lc-sub">Watchdog tác vụ và watchdog ngắt trên ESP32, cách bật và cho ăn.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/esp32" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án ESP32 mới</span><span class="lc-sub">Dán sketch ở mục 🔌 và thử hai nút nhấn.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.5 — 🧪 Lab 14: Five holes in one security review + 🛠 Project milestone 14|||14.5 — 🧪 Lab 14: Năm lỗ hổng trong một buổi review bảo mật + 🛠 Mốc dự án 14",
      slug: "emb-14-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 14 chạy được trên máy tính: sửa năm đoạn mã (khoá PIN, chứng chỉ, cổng OTA, nhật ký sự cố, cổng log backend) từ ĐỎ sang XANH rồi làm Mốc dự án 14 lập bảng mối đe doạ cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.5 · Lab + Project milestone 14</span>
<h2>Five code snippets with holes, found in one security review: turn them from RED to GREEN, then build a threat table for your own project</h2>
<p class="lead">The previous four lessons showed how attackers get into a device and how a device keeps itself running for years. This lesson makes you do it: you receive five pieces of code with real bugs (a PIN lock, certificate checks, an OTA gate, a crash log, the backend's log gate), run them to see RED, fix them until they turn GREEN, then apply the same skills to your own project topic. Everything runs on a computer; the firmware part runs on Wokwi, so no real board is needed.</p>

<h3>🎯 Context: a team project's "smart lock box" goes through a security review and gets five red marks</h3>
<p>Imagine your IOT102 team builds a smart lock box: a keypad for a PIN, an ESP32 sending reports to an MQTT broker, and a Node.js backend saving logs into PostgreSQL (the same path you built in chapter 13). On demo day a senior student who already works at a hardware company comes to look. They do not ask "does it run?", they ask: "How many PIN guesses can anyone make?", "Does the chip even know the time before it trusts a certificate?", "What if someone sends back an old update that has a hole?", "After a brown-out, what does the box remember?", "Does the backend believe everything a device sends?" Those five questions are exactly the five challenges of this lesson.</p>
<p>This is not far-fetched. In 2016 the Mirai malware spread through cameras and recorders using default passwords over Telnet, then launched a DDoS attack on Dyn on 21 October 2016 that made many large sites hard to reach. In 2015 Charlie Miller and Chris Valasek remotely controlled a Jeep Cherokee through its Uconnect infotainment system, and Fiat Chrysler recalled about 1.4 million vehicles. Both stories started from small mistakes that a review like the one above would catch. On the reliability side: in 1997 the Mars Pathfinder lander reset itself several times because of priority inversion, and engineers fixed it remotely thanks to recorded traces, the same spirit as Challenge 4.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The front door: passwords, PIN, lockout (lesson 14.1)</div><div class="lz-nsub">pass_ok, pin_equal, lockout_ms — stop password guessing and PIN brute force</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Certificates and pinning (lesson 14.2)</div><div class="lz-nsub">cert_time_ok, pin_match — trust the right party at the right time</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The OTA gate and the eFuse counter (lesson 14.3)</div><div class="lz-nsub">ota_check, efuse_burn_to — accept only the right image, never allow a downgrade</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Crash log and reset policy (lesson 14.4)</div><div class="lz-nsub">newest_valid, next_slot, decide — survive a power cut in the middle of a write</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The Node.js backend's log gate (lessons 13.2 + 14.1)</div><div class="lz-nsub">accept — trust nothing from a device: size, type, device list, repeats, rate</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking "security" is a feature added at the end.</strong> In all five challenges the bug is not a clever algorithm but one wrong comparison, one wrong order of checks, one missing cap. Security is discipline in every small function, and the only way to know it is right is to write a test for each rule, as you will do below.</p></div>

<h3>🛠 Setup and method: run RED first, fix until GREEN</h3>
<p>You need a Mac or Windows computer with a C compiler (the <code>cc</code> or <code>gcc</code> command) and Node.js 22 or newer. No packages to install, no network, no board. For every challenge the routine is the same:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy the starter code</span><span class="lz-d">Paste it into a file such as 01-khoi-dau.c in a folder of its own.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run it: see RED</span><span class="lz-d">Compile and run; each FAIL line tells you which rule is still wrong.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read the FAIL lines</span><span class="lz-d">The test name is a one-sentence specification: what the function MUST do.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix exactly one function</span><span class="lz-d">Run again after each fix; the "green" count must keep rising.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">All GREEN, only then read the solution</span><span class="lz-d">Compare with the reference, then explain to yourself why it works.</span></div>
</div>
<p>The compile-and-run commands for the C files (change the file name for each challenge), and the command for the Node.js file:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c
./01-khoi-dau
node 05-khoi-dau.mjs</code></pre>
<p>A few C constructs appear in the lab; here is a short explanation so you do not get stuck:</p>
<ul>
<li><code>uint8_t</code> is an unsigned 8-bit integer (0 to 255), exactly one byte; <code>uint32_t</code> is 32 bits. Small chips need exact widths, so firmware uses these types instead of <code>int</code>.</li>
<li><code>a ^ b</code> is bitwise XOR: any bit where the two numbers differ becomes 1. <code>khac |= x</code> means <code>khac = khac | x</code>: it collects 1 bits, and once a bit is 1 it never drops back. Example: <code>0x34 ^ 0x34</code> is 0, but <code>0x34 ^ 0x35</code> is 1.</li>
<li><code>struct</code> groups a few fields into one block of memory; <code>enum</code> gives names to a run of numbers (OTA_OK is 0, OTA_BAD_MAGIC is 1…).</li>
<li><code>CHECK(name, condition)</code> is a macro (text the compiler substitutes before compiling) that prints <code>ok</code> or <code>FAIL</code> and keeps score. That is the whole "test framework" of the lab: no library needed.</li>
</ul>
<div class="callout warn"><p><strong>Safety scope.</strong> This lab only handles numbers and code on a computer, and the Wokwi part uses just a small LED. The attack techniques in the 14.x lessons are taught so you can defend your own devices; never try them on someone else's device or network. If your project later switches 220 V mains, do it only with a qualified person guiding you, use an isolated relay module or simulate only, and never wire a relay or motor straight to a microcontroller pin.</p></div>

<h3>1️⃣ Challenge 1 — The front door: passwords, PIN and lockout (lesson 14.1)</h3>
<p>Mirai won not by magic but by a list of default passwords. You fix three small functions that stop exactly that kind of attack:</p>
<ol>
<li><code>pass_ok</code>: accept an admin password when it is at least 10 characters long and not on the blacklist (<code>1234567890</code>, <code>password123</code>, <code>adminadmin</code>).</li>
<li><code>pin_equal</code>: compare a 4-character PIN so that the loop count is always 4 wherever the mismatch is. If the function leaves early at the first wrong digit, the running time tells how many digits were guessed right (someone with measuring equipment next to the chip can exploit that).</li>
<li><code>lockout_ms</code>: fewer than 3 wrong tries means no wait; from the 3rd, wait 1000 ms, doubling with each extra miss, capped at 60000 ms.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Challenge 1 (lesson 14.1) — STARTER code: three functions are still wrong. Running it shows RED (FAIL).</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

<span class="tok-comment">// 1a. Admin password: accept when length &gt;= 10 AND it is not on the blacklist.</span>
static const char *BLACKLIST[] = { "1234567890", "password123", "adminadmin" };
int pass_ok(const char *p) {
  return p[0] != '&#92;0';
}

<span class="tok-comment">// 1b. Compare a 4-character PIN. *buoc = loop iterations executed. Timing must NOT depend on where the mismatch is.</span>
int pin_equal(const char *a, const char *b, int *buoc) {
  *buoc = 0;
  for (int i = 0; i &lt; 4; i++) {
    (*buoc)++;
    if (a[i] != b[i]) return 0;
  }
  return 1;
}

<span class="tok-comment">// 1c. Lockout (ms) after &#96;fails&#96; wrong tries in a row: &lt;3 -&gt; 0; from the 3rd: 1000 ms, doubling with each extra miss, capped at 60000 ms.</span>
uint32_t lockout_ms(uint8_t fails) {
  return (uint32_t)fails * 1000u;
}

<span class="tok-comment">// ---------------- bộ thử / test harness ----------------</span>
static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  int b;
  printf("== Challenge 1: front door ==&#92;n");
  CHECK("1a pass_ok(&#92;"admin&#92;") rejected",           !pass_ok("admin"));
  CHECK("1a pass_ok(&#92;"1234567890&#92;") rejected",      !pass_ok("1234567890"));
  CHECK("1a pass_ok(&#92;"password123&#92;") rejected",     !pass_ok("password123"));
  CHECK("1a pass_ok(&#92;"mua-xuan-2026&#92;") accepted",    pass_ok("mua-xuan-2026"));
  CHECK("1b pin_equal same PIN",                     pin_equal("4821", "4821", &amp;b) == 1);
  CHECK("1b wrong first digit  -&gt; 4 steps",          (pin_equal("0821", "4821", &amp;b), b == 4));
  CHECK("1b wrong last digit   -&gt; 4 steps",          (pin_equal("4820", "4821", &amp;b), b == 4));
  CHECK("1b wrong PIN returns 0",                    pin_equal("4000", "4821", &amp;b) == 0);
  CHECK("1c lockout_ms(2) == 0",                     lockout_ms(2) == 0);
  CHECK("1c lockout_ms(3) == 1000",                  lockout_ms(3) == 1000);
  CHECK("1c lockout_ms(5) == 4000",                  lockout_ms(5) == 4000);
  CHECK("1c lockout_ms(8) == 32000",                 lockout_ms(8) == 32000);
  CHECK("1c lockout_ms(9) == 60000 (cap)",           lockout_ms(9) == 60000);
  CHECK("1c lockout_ms(255) == 60000 (cap)",         lockout_ms(255) == 60000);
  (void)BLACKLIST;
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<p>Run the starter and you will see RED like this (this is the real output of exactly the code above):</p>
<div class="out">== Challenge 1: front door ==
  FAIL  1a pass_ok("admin") rejected
  FAIL  1a pass_ok("1234567890") rejected
  FAIL  1a pass_ok("password123") rejected
  ok    1a pass_ok("mua-xuan-2026") accepted
  ok    1b pin_equal same PIN
  FAIL  1b wrong first digit  -&gt; 4 steps
  ok    1b wrong last digit   -&gt; 4 steps
  ok    1b wrong PIN returns 0
  FAIL  1c lockout_ms(2) == 0
  FAIL  1c lockout_ms(3) == 1000
  FAIL  1c lockout_ms(5) == 4000
  FAIL  1c lockout_ms(8) == 32000
  FAIL  1c lockout_ms(9) == 60000 (cap)
  FAIL  1c lockout_ms(255) == 60000 (cap)
RESULT: 4/14 green</div>
<p>Notice that "wrong last digit → 4 steps" is already GREEN at the start: a mismatch at the last digit makes the loop run all 4 times either way. Only a mismatch at the first digit exposes the early exit. A good test picks the case that makes the bug show.</p>

<h3>2️⃣ Challenge 2 — Certificate validity and the pinned fingerprint (lesson 14.2)</h3>
<p>A chip that has just powered on without a real-time clock (RTC) usually thinks it is 1970. Comparing that time with a certificate either rejects wrongly or, worse, accepts wrongly. Time here is counted in seconds since 1 January 1970 (also called Unix time) and stored as a 32-bit unsigned number. A rule specific to this lab: if the time is earlier than the firmware's build time (<code>BUILD_TIME</code>, 1 January 2025) the clock counts as not synchronised and no certificate is trusted.</p>
<ol>
<li><code>cert_time_ok(now, nb, na)</code>: return 1 when the clock is synchronised and <code>nb ≤ now ≤ na</code> (both ends included); otherwise 0.</li>
<li><code>pin_match(a, b)</code>: compare all 32 bytes of the SHA-256 fingerprint (the hash of the certificate) with the pinned value, in constant time. Pinning means the device trusts exactly one certificate known in advance, not the whole world. A distinction: PINs, MACs and tokens are secrets, so they need constant-time comparison (a timing leak reveals the secret). A certificate fingerprint is public data, so a timing leak here is far less dangerous; what is mandatory is comparing all 32 bytes, because a partial comparison lets an attacker get away with matching only part of the fingerprint.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Challenge 2 (lesson 14.2) — STARTER code: certificate time and pinning are still wrong. Running it shows RED.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

<span class="tok-comment">// The "earliest believable time": the firmware build time (1 Jan 2025 00:00 UTC, in seconds since 1 Jan 1970).</span>
#define BUILD_TIME 1735689600u

<span class="tok-comment">// 2a. A certificate is usable when: the clock is synchronised (now &gt;= BUILD_TIME) AND nb &lt;= now &lt;= na (both ends included).</span>
int cert_time_ok(uint32_t now, uint32_t nb, uint32_t na) {
  return now &gt;= nb || now &lt;= na;
}

<span class="tok-comment">// 2b. Pinning: compare ALL 32 bytes of the fingerprint (SHA-256) with the pinned value, in constant time.</span>
int pin_match(const uint8_t a[32], const uint8_t b[32]) {
  return memcmp(a, b, 4) == 0;
}

static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  const uint32_t NB = 1735689600u, NA = 1767225600u;
  <span class="tok-comment">// valid 1 Jan 2025 .. 1 Jan 2026</span>
  uint8_t fp[32], pinned[32], other[32];
  for (int i = 0; i &lt; 32; i++) fp[i] = pinned[i] = other[i] = (uint8_t)(i * 7 + 3);
  other[31] ^= 1;
  <span class="tok-comment">// differs by exactly one bit in the last byte</span>
  printf("== Challenge 2: certificate and pin ==&#92;n");
  CHECK("2a clock at 1970 (now=0) rejected",          !cert_time_ok(0, NB, NA));
  CHECK("2a now just before build time rejected",     !cert_time_ok(BUILD_TIME - 1, NB, NA));
  CHECK("2a stale clock (Nov 2023) with a year-2000 cert rejected", !cert_time_ok(1700000000u, 946684800u, NA));
  CHECK("2a 1 June 2025 accepted",                   cert_time_ok(1748736000u, NB, NA));
  CHECK("2a exactly at not-before accepted",           cert_time_ok(NB, NB, NA));
  CHECK("2a exactly at not-after accepted",            cert_time_ok(NA, NB, NA));
  CHECK("2a one second after expiry rejected",        !cert_time_ok(NA + 1, NB, NA));
  CHECK("2b identical fingerprints match",             pin_match(fp, pinned));
  CHECK("2b last byte differs by 1 bit -&gt; no match",  !pin_match(fp, other));
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<div class="out">== Challenge 2: certificate and pin ==
  FAIL  2a clock at 1970 (now=0) rejected
  FAIL  2a now just before build time rejected
  FAIL  2a stale clock (Nov 2023) with a year-2000 cert rejected
  ok    2a 1 June 2025 accepted
  ok    2a exactly at not-before accepted
  ok    2a exactly at not-after accepted
  FAIL  2a one second after expiry rejected
  ok    2b identical fingerprints match
  FAIL  2b last byte differs by 1 bit -&gt; no match
RESULT: 4/9 green</div>
<p>Notice: there is a test where, if you forget to check <code>BUILD_TIME</code>, the function still passes the easy cases and only the "stale clock + year-2000 certificate" case exposes it. Security testing means choosing the cases where a forgotten rule breaks the result.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>||</code> where <code>&amp;&amp;</code> belongs (or the reverse) in a range check.</strong> <code>now &gt;= nb || now &lt;= na</code> is true for EVERY value of now (every number is either above nb or below na), so an expired certificate is still accepted. The bug is silent: every everyday case still "works". Only a test outside the range catches it.</p></div>

<h3>3️⃣ Challenge 3 — The OTA gate and an eFuse counter that never turns back (lesson 14.3)</h3>
<p>Over-the-air (OTA) updating is a door attackers badly want to walk through. Your gate checks in "cheap first, expensive last" order: the identifying marker (<code>magic</code>), the size, the version, and only at the end the signature (the check that costs the most time and energy). The anti-rollback version counter lives in eFuse: memory cells that can only change from 0 to 1, like a bulb whose filament has burnt out and cannot be mended. The version is simply the NUMBER OF 1 BITS. Note: this is a conceptual MODEL for teaching. In ESP-IDF the <code>secure_version</code> counter is smaller (16 bits on newer ESP32 chips); the 32 here is only there to keep the exercise short and easy to test.</p>
<ol>
<li><code>ota_check</code>: wrong magic → <code>OTA_BAD_MAGIC</code>; size larger than the slot → <code>OTA_TOO_BIG</code>; new image version lower than the chip's version → <code>OTA_ROLLBACK</code> (equal is allowed); finally a bad signature → <code>OTA_BAD_SIG</code>.</li>
<li><code>efuse_burn_to(f, v)</code>: burn more bits until the version equals v; refuse (return -1, change nothing) if v is lower than the current value or greater than 32.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Challenge 3 (lesson 14.3) — STARTER code: the OTA gate and the eFuse counter are still wrong. Running it shows RED.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct { uint32_t magic; uint32_t secure_version; uint32_t size; } ota_hdr_t;
typedef enum { OTA_OK = 0, OTA_BAD_MAGIC, OTA_TOO_BIG, OTA_ROLLBACK, OTA_BAD_SIG } ota_res_t;
#define OTA_MAGIC 0x4F544131u   /* "OTA1" */

<span class="tok-comment">// 3a. The OTA gate. Check order: CHEAP first (magic, size, version), EXPENSIVE last (signature).</span>
<span class="tok-comment">//     The new image's version must be &gt;= the chip's version (equal is fine); lower means rollback.</span>
ota_res_t ota_check(const ota_hdr_t *h, uint32_t chip_ver, uint32_t slot_size, int sig_ok) {
  if (!sig_ok) return OTA_BAD_SIG;
  if (h-&gt;magic != OTA_MAGIC) return OTA_BAD_MAGIC;
  if (h-&gt;size &gt; slot_size) return OTA_TOO_BIG;
  if (h-&gt;secure_version &gt; chip_ver) return OTA_ROLLBACK;
  return OTA_OK;
}

<span class="tok-comment">// 3b. A model eFuse: 32 bits, a bit can only change 0 -&gt; 1. The version = the NUMBER OF 1 bits. efuse_version counts the 1 bits.</span>
uint32_t efuse_version(const uint8_t f[4]) {
  uint32_t n = 0;
  for (int i = 0; i &lt; 4; i++) for (int k = 0; k &lt; 8; k++) n += (f[i] &gt;&gt; k) &amp; 1u;
  return n;
}
<span class="tok-comment">// efuse_burn_to(f, v): burn more bits until the version = v. Returns 0 on success; -1 if v is lower than the current value or v &gt; 32 (changes nothing).</span>
int efuse_burn_to(uint8_t f[4], uint32_t v) {
  if (v &gt; 32) return -1;
  memset(f, 0, 4);
  for (uint32_t i = 0; i &lt; v; i++) f[i / 8] |= (uint8_t)(1u &lt;&lt; (i % 8));
  return 0;
}

static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  ota_hdr_t ok = { OTA_MAGIC, 3, 900000, }, old = { OTA_MAGIC, 2, 900000 }, big = { OTA_MAGIC, 3, 2000000 }, bad = { 0xDEADBEEFu, 3, 900000 };
  uint8_t f[4] = { 0, 0, 0, 0 };
  printf("== Challenge 3: OTA gate and eFuse counter ==&#92;n");
  CHECK("3a good image, chip v3 -&gt; OK",               ota_check(&amp;ok, 3, 1500000, 1) == OTA_OK);
  CHECK("3a newer image v3 on chip v2 -&gt; OK",         ota_check(&amp;ok, 2, 1500000, 1) == OTA_OK);
  CHECK("3a image v2 on chip v3 -&gt; ROLLBACK",         ota_check(&amp;old, 3, 1500000, 1) == OTA_ROLLBACK);
  CHECK("3a image bigger than slot -&gt; TOO_BIG",       ota_check(&amp;big, 3, 1500000, 1) == OTA_TOO_BIG);
  CHECK("3a bad magic + bad sig -&gt; BAD_MAGIC (cheap first)", ota_check(&amp;bad, 3, 1500000, 0) == OTA_BAD_MAGIC);
  CHECK("3a good header, bad signature -&gt; BAD_SIG",   ota_check(&amp;ok, 3, 1500000, 0) == OTA_BAD_SIG);
  CHECK("3b fresh chip: version 0",                   efuse_version(f) == 0);
  CHECK("3b burn to 5 works, version 5",              efuse_burn_to(f, 5) == 0 &amp;&amp; efuse_version(f) == 5);
  CHECK("3b burn to 3 refused, version still 5",      efuse_burn_to(f, 3) == -1 &amp;&amp; efuse_version(f) == 5);
  CHECK("3b burn to 33 refused",                      efuse_burn_to(f, 33) == -1);
  CHECK("3b burn to 9 works, version 9",              efuse_burn_to(f, 9) == 0 &amp;&amp; efuse_version(f) == 9);
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<div class="out">== Challenge 3: OTA gate and eFuse counter ==
  ok    3a good image, chip v3 -&gt; OK
  FAIL  3a newer image v3 on chip v2 -&gt; OK
  FAIL  3a image v2 on chip v3 -&gt; ROLLBACK
  ok    3a image bigger than slot -&gt; TOO_BIG
  FAIL  3a bad magic + bad sig -&gt; BAD_MAGIC (cheap first)
  ok    3a good header, bad signature -&gt; BAD_SIG
  ok    3b fresh chip: version 0
  ok    3b burn to 5 works, version 5
  FAIL  3b burn to 3 refused, version still 5
  ok    3b burn to 33 refused
  ok    3b burn to 9 works, version 9
RESULT: 7/11 green</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · cheap</span><span class="lz-t">magic</span><span class="lz-d">Do the first four bytes carry the "OTA1" marker?</span></div>
<div class="lz-step"><span class="lz-k">2 · cheap</span><span class="lz-t">size</span><span class="lz-d">Does the image fit the OTA slot?</span></div>
<div class="lz-step"><span class="lz-k">3 · cheap</span><span class="lz-t">version</span><span class="lz-d">Is it lower than the chip's eFuse counter (a downgrade)?</span></div>
<div class="lz-step"><span class="lz-k">4 · expensive</span><span class="lz-t">signature</span><span class="lz-d">Checked only after the three doors above: saves energy and time.</span></div>
</div>

<h3>4️⃣ Challenge 4 — The crash log and the reset policy (lesson 14.4)</h3>
<p>A device in the field can lose power at any moment, even while writing its log to flash. A half-written record looks real but holds garbage. The defence: each record carries a check code (CRC-8, already in the code) computed over its first 7 bytes, and when reading back you must skip every record whose check code is wrong. The log is a ring of 4 slots, written in rotation so one slot does not wear out.</p>
<ol>
<li><code>newest_valid</code>: return the index of the slot holding the newest valid record (largest seq; valid means seq is not <code>0xFFFFFFFF</code> and the CRC matches); return -1 when there is none.</li>
<li><code>next_slot</code>: the slot to write next is the one right after the newest valid slot, wrapping around; with no record yet, slot 0.</li>
<li><code>decide</code>: among the last 5 resets, abnormal means BROWNOUT, WDT or PANIC. At least 4 abnormal → SAFE_MODE; otherwise at least 3 BROWNOUT → LOW_POWER; otherwise NORMAL.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Challenge 4 (lesson 14.4) — STARTER code: the crash log and the reset policy are still wrong. Running it shows RED.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

#define SLOTS 4
typedef struct { uint32_t seq; uint8_t reason; uint8_t pad[2]; uint8_t crc; } rec_t;
<span class="tok-comment">// 8 bytes; seq = 0xFFFFFFFF means an empty slot</span>
typedef enum { RR_POWERON, RR_SW, RR_BROWNOUT, RR_WDT, RR_PANIC } reason_t;
typedef enum { ACT_NORMAL, ACT_LOW_POWER, ACT_SAFE_MODE } action_t;

<span class="tok-comment">// CRC-8 (polynomial 0x07) of n bytes — provided, no need to change.</span>
static uint8_t crc8(const uint8_t *p, int n) {
  uint8_t c = 0;
  for (int i = 0; i &lt; n; i++) { c ^= p[i]; for (int k = 0; k &lt; 8; k++) c = (uint8_t)((c &amp; 0x80) ? (c &lt;&lt; 1) ^ 0x07 : (c &lt;&lt; 1)); }
  return c;
}
static void make_rec(rec_t *r, uint32_t seq, uint8_t reason) {
  memset(r, 0, sizeof *r); r-&gt;seq = seq; r-&gt;reason = reason;
  r-&gt;crc = crc8((const uint8_t *)r, 7);
}

<span class="tok-comment">// 4a. Index of the slot holding the newest VALID record (largest seq). Valid = seq != 0xFFFFFFFF AND the crc matches. None -&gt; -1.</span>
int newest_valid(const rec_t s[SLOTS]) {
  int best = -1;
  for (int i = 0; i &lt; SLOTS; i++) {
    if (s[i].seq == 0xFFFFFFFFu) continue;
    if (best &lt; 0 || s[i].seq &gt; s[best].seq) best = i;
  }
  return best;
}

<span class="tok-comment">// 4b. The slot to write next: right after the newest valid one, wrapping around; if there is no valid record, slot 0.</span>
int next_slot(const rec_t s[SLOTS]) {
  (void)s; return 0;
}

<span class="tok-comment">// 4c. Policy from the last 5 resets (hist[0] = newest, n &lt;= 5):</span>
<span class="tok-comment">//     abnormal = BROWNOUT, WDT or PANIC. &gt;= 4 abnormal -&gt; SAFE_MODE; otherwise &gt;= 3 BROWNOUT -&gt; LOW_POWER; otherwise NORMAL.</span>
action_t decide(const reason_t *hist, int n) {
  int brown = 0, bt = 0;
  for (int i = 0; i &lt; n &amp;&amp; i &lt; 5; i++) {
    if (hist[i] == RR_BROWNOUT) brown++;
    if (hist[i] == RR_BROWNOUT || hist[i] == RR_WDT || hist[i] == RR_PANIC) bt++;
  }
  (void)bt;
  if (brown &gt;= 3) return ACT_LOW_POWER;
  return ACT_NORMAL;
}

static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  rec_t s[SLOTS];
  printf("== Challenge 4: crash log and reset policy ==&#92;n");
  memset(s, 0xFF, sizeof s);
  CHECK("4a empty log -&gt; -1",                          newest_valid(s) == -1);
  CHECK("4b empty log -&gt; next slot 0",                 next_slot(s) == 0);
  make_rec(&amp;s[0], 1, RR_WDT); make_rec(&amp;s[1], 2, RR_BROWNOUT); make_rec(&amp;s[2], 3, RR_WDT);
  CHECK("4a three records -&gt; newest in slot 2",        newest_valid(s) == 2);
  CHECK("4b three records -&gt; next slot 3",             next_slot(s) == 3);
  make_rec(&amp;s[3], 4, RR_PANIC);
  s[3].reason = RR_SW;
  <span class="tok-comment">// simulate a torn write: data changed but the old crc stayed</span>
  CHECK("4a torn newest (seq 4) skipped -&gt; slot 2",    newest_valid(s) == 2);
  make_rec(&amp;s[3], 4, RR_PANIC); make_rec(&amp;s[0], 5, RR_WDT);
  CHECK("4a after wrap newest is slot 0 (seq 5)",      newest_valid(s) == 0);
  CHECK("4b after wrap next slot is 1",                next_slot(s) == 1);
  reason_t h1[] = { RR_POWERON };
  reason_t h2[] = { RR_BROWNOUT, RR_BROWNOUT, RR_BROWNOUT, RR_POWERON };
  reason_t h3[] = { RR_BROWNOUT, RR_WDT, RR_PANIC, RR_BROWNOUT, RR_POWERON };
  reason_t h4[] = { RR_BROWNOUT, RR_SW, RR_BROWNOUT, RR_SW, RR_BROWNOUT };
  CHECK("4c first power-on -&gt; NORMAL",                 decide(h1, 1) == ACT_NORMAL);
  CHECK("4c 3 brown-outs -&gt; LOW_POWER",                decide(h2, 4) == ACT_LOW_POWER);
  CHECK("4c 4 abnormal of 5 -&gt; SAFE_MODE",             decide(h3, 5) == ACT_SAFE_MODE);
  CHECK("4c brown-outs mixed with soft resets -&gt; LOW_POWER", decide(h4, 5) == ACT_LOW_POWER);
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<div class="out">== Challenge 4: crash log and reset policy ==
  ok    4a empty log -&gt; -1
  ok    4b empty log -&gt; next slot 0
  ok    4a three records -&gt; newest in slot 2
  FAIL  4b three records -&gt; next slot 3
  FAIL  4a torn newest (seq 4) skipped -&gt; slot 2
  ok    4a after wrap newest is slot 0 (seq 5)
  FAIL  4b after wrap next slot is 1
  ok    4c first power-on -&gt; NORMAL
  ok    4c 3 brown-outs -&gt; LOW_POWER
  FAIL  4c 4 abnormal of 5 -&gt; SAFE_MODE
  ok    4c brown-outs mixed with soft resets -&gt; LOW_POWER
RESULT: 7/11 green</div>

<h3>5️⃣ Challenge 5 — The backend's log gate: trust nothing from a device (lessons 13.2 + 14.1)</h3>
<p>Your Node.js backend receives logs from devices. A device may be taken over, impersonated, or just send garbage. The function <code>accept(raw, state, nowMs)</code> must check in turn: more than 200 bytes (<code>too_big</code>), not JSON (<code>bad_json</code>), wrong field or type (<code>bad_field</code>), unregistered device (<code>unknown_device</code>), a repeated or older (boot, seq) pair (<code>replay</code>), and more than 5 messages already accepted in the last 10 seconds (<code>rate_limited</code>). Only an accepted message may update <code>state</code>. What counts as a valid field set (<code>bad_field</code>): the message must be a JSON object; <code>dev</code> is a string; <code>boot</code> and <code>seq</code> are integers from 0 to 2³²−1 (4294967295); <code>level</code> is in <code>LEVELS</code> (<code>info</code>, <code>warn</code>, <code>error</code>); <code>msg</code> is a string of at most 80 characters. A missing field, or breaking any rule above, is <code>bad_field</code>. The (boot, seq) pair works like this: <code>boot</code> grows each time the device restarts and <code>seq</code> grows with each message, so after a reset seq may go back to 0 as long as boot is higher.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Challenge 5 (lessons 13.2 + 14.1) — STARTER code: the Node.js log gate checks nothing yet. Running it shows RED.</span>
<span class="tok-comment">// Run: node 05-khoi-dau.mjs  (nothing to install, no network)</span>

const REGISTRY = new Set(['dev-001', 'dev-002']);
<span class="tok-comment">// registered devices</span>
const MAX_BYTES = 200, RATE_MAX = 5, RATE_WINDOW_MS = 10000;
const LEVELS = new Set(['info', 'warn', 'error']);

<span class="tok-comment">// accept(raw, state, nowMs) -&gt; { ok: true } or { ok: false, reason }. Check order (each step stops at the first failure):</span>
<span class="tok-comment">//   1 too_big (over 200 bytes)  2 bad_json  3 bad_field (dev, boot, seq, level, msg of wrong type/range)  4 unknown_device</span>
<span class="tok-comment">//   5 replay ((boot, seq) not greater than the last accepted)  6 rate_limited (5 messages already accepted in the last 10 s)</span>
<span class="tok-comment">// state may only change when the message is ACCEPTED.</span>
export function accept(raw, state, nowMs) {
  try { JSON.parse(raw); } catch { return { ok: false, reason: 'bad_json' }; }
  return { ok: true };
}

<span class="tok-comment">// ---------------- bộ thử / test harness ----------------</span>
let tong = 0, xanh = 0;
function check(ten, got, want) {
  tong++; const dung = got.ok === want.ok &amp;&amp; got.reason === want.reason;
  if (dung) xanh++;
  console.log(&#96;  &#36;{dung ? 'ok  ' : 'FAIL'}  &#36;{ten}&#36;{dung ? '' : '  (got ' + JSON.stringify(got) + ')'}&#96;);
}
const msg = (o) =&gt; JSON.stringify({ dev: 'dev-001', boot: 1, seq: 1, level: 'info', msg: 'boot ok', ...o });
console.log('== Challenge 5: the backend log gate ==');
const st = {};
check('first good message',                  accept(msg({}), st, 0),                            { ok: true });
check('same (boot, seq) again = replay',     accept(msg({}), st, 100),                          { ok: false, reason: 'replay' });
check('older seq = replay',                  accept(msg({ seq: 0 }), st, 200),                  { ok: false, reason: 'replay' });
check('newer seq accepted',                  accept(msg({ seq: 2 }), st, 300),                  { ok: true });
check('device rebooted: boot 2, seq 0 ok',   accept(msg({ boot: 2, seq: 0 }), st, 400),         { ok: true });
check('old boot number = replay',            accept(msg({ boot: 1, seq: 99 }), st, 500),        { ok: false, reason: 'replay' });
check('unknown device rejected',             accept(msg({ dev: 'dev-999' }), st, 600),          { ok: false, reason: 'unknown_device' });
check('oversized (300 bytes) rejected',      accept(msg({ msg: 'x'.repeat(300) }), st, 700),    { ok: false, reason: 'too_big' });
check('not JSON rejected',                   accept('{"dev":"dev-001",', st, 800),              { ok: false, reason: 'bad_json' });
check('bad level rejected',                  accept(msg({ seq: 3, level: 'debug' }), st, 900),  { ok: false, reason: 'bad_field' });
check('msg longer than 80 chars rejected',   accept(msg({ seq: 3, msg: 'y'.repeat(81) }), st, 950), { ok: false, reason: 'bad_field' });
const st2 = {};
for (let i = 0; i &lt; 5; i++) accept(msg({ seq: i }), st2, i * 1000);
check('6th message within 10 s rate-limited', accept(msg({ seq: 5 }), st2, 5000),              { ok: false, reason: 'rate_limited' });
check('still limited 1 ms later (rejects add nothing)',   accept(msg({ seq: 5 }), st2, 5001),              { ok: false, reason: 'rate_limited' });
check('after the window it is accepted again', accept(msg({ seq: 5 }), st2, 10001),            { ok: true });
console.log(&#96;RESULT: &#36;{xanh}/&#36;{tong} green&#96;);
process.exitCode = xanh === tong ? 0 : 1;</code></pre>
<div class="out">== Challenge 5: the backend log gate ==
  ok    first good message
  FAIL  same (boot, seq) again = replay  (got {"ok":true})
  FAIL  older seq = replay  (got {"ok":true})
  ok    newer seq accepted
  ok    device rebooted: boot 2, seq 0 ok
  FAIL  old boot number = replay  (got {"ok":true})
  FAIL  unknown device rejected  (got {"ok":true})
  FAIL  oversized (300 bytes) rejected  (got {"ok":true})
  ok    not JSON rejected
  FAIL  bad level rejected  (got {"ok":true})
  FAIL  msg longer than 80 chars rejected  (got {"ok":true})
  FAIL  6th message within 10 s rate-limited  (got {"ok":true})
  FAIL  still limited 1 ms later (rejects add nothing)  (got {"ok":true})
  ok    after the window it is accepted again
RESULT: 5/14 green</div>
<p>Note: the starter only knows how to parse JSON; every other fault slips through. That is a true picture of a backend that "works" but believes the device completely.</p>

<h3>💡 Hints — open one level at a time</h3>
<p>Try each challenge on your own for at least 10 minutes. Read level 1 only when stuck, then level 2, then level 3 (closest to the solution).</p>
<ul>
<li><strong>Challenge 1.</strong> Level 1: read each FAIL line's name; they are the specification. Level 2: in <code>pin_equal</code>, remove the <code>return</code> inside the loop and collect differences into one variable with <code>|=</code>. Level 3: <code>lockout_ms</code> uses the shift <code>1000u &lt;&lt; s</code> with <code>s = fails - 3</code>, limits s to at most 6, then compares with the 60000 cap.</li>
<li><strong>Challenge 2.</strong> Level 1: write the valid range in words on paper, then turn it into a condition. Level 2: "and" is <code>&amp;&amp;</code>; a clock below <code>BUILD_TIME</code> returns early. Level 3: pinning is a <code>for</code> loop of 32 rounds collecting <code>a[i] ^ b[i]</code> with <code>|=</code> and testing for 0.</li>
<li><strong>Challenge 3.</strong> Level 1: reorder the <code>if</code> lines "cheap first". Level 2: a downgrade is when the new image's version is <em>lower than</em> the chip's counter. Level 3: <code>efuse_burn_to</code> must not <code>memset</code> to 0; it only sets bits with <code>|=</code> and refuses when v is below <code>efuse_version(f)</code>.</li>
<li><strong>Challenge 4.</strong> Level 1: a half-written record is one whose recomputed CRC differs from the stored CRC. Level 2: in <code>newest_valid</code>, add one <code>continue</code> for a record with a wrong CRC using <code>crc8((const uint8_t *)&amp;s[i], 7)</code>. Level 3: in <code>decide</code>, SAFE_MODE is tested first, LOW_POWER second.</li>
<li><strong>Challenge 5.</strong> Level 1: check in exactly the order of the task, one <code>return</code> per fault. Level 2: <code>Number.isInteger(x)</code> checks for an integer (then compare with 0 and 4294967295); <code>Buffer.byteLength(raw)</code> counts bytes (different from string length for accented letters); read <code>state[m.dev]</code> or an empty record. Level 3: keep an array <code>times</code> of accepted moments, filter those within 10 seconds, and write to <code>state</code> only at the end of the function.</li>
</ul>

<h3>📊 Grading rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Challenge 1 — front door</td><td>2</td><td>The last line prints <code>RESULT: 14/14 green</code>; <code>pin_equal</code> never leaves early</td></tr>
<tr><td>Challenge 2 — certificate, pin</td><td>1.5</td><td><code>RESULT: 9/9 green</code>; you can explain why the <code>BUILD_TIME</code> floor is needed</td></tr>
<tr><td>Challenge 3 — OTA, eFuse</td><td>2</td><td><code>RESULT: 11/11 green</code>; the "cheap first, expensive last" order is right</td></tr>
<tr><td>Challenge 4 — log, policy</td><td>2</td><td><code>RESULT: 11/11 green</code>; a half-written record is skipped</td></tr>
<tr><td>Challenge 5 — backend gate</td><td>1.5</td><td><code>RESULT: 14/14 green</code>; a rejected message never changes <code>state</code></td></tr>
<tr><td>Explanation</td><td>1</td><td>Each challenge has 2–3 sentences in your own words: what the bug was and which attacker or incident exploits it</td></tr>
</tbody></table>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Below only the fixed functions are printed (the test part stays the same as in the starter). After each solution comes the real output of running the whole file.</p>
<h4>Solution 1 — passwords, PIN, lockout</h4>
<pre><code class="language-c"><span class="tok-comment">// Challenge 1 (lesson 14.1) — REFERENCE SOLUTION: same tests, three functions fixed.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

static const char *BLACKLIST[] = { "1234567890", "password123", "adminadmin" };
int pass_ok(const char *p) {
  if (strlen(p) &lt; 10) return 0;
  for (unsigned i = 0; i &lt; sizeof BLACKLIST / sizeof BLACKLIST[0]; i++)
    if (strcmp(p, BLACKLIST[i]) == 0) return 0;
  return 1;
}

int pin_equal(const char *a, const char *b, int *buoc) {
  uint8_t khac = 0;
  <span class="tok-comment">// collect every difference with XOR then OR; never leave early</span>
  *buoc = 0;
  for (int i = 0; i &lt; 4; i++) {
    (*buoc)++;
    khac |= (uint8_t)(a[i] ^ b[i]);
  }
  return khac == 0;
}

uint32_t lockout_ms(uint8_t fails) {
  if (fails &lt; 3) return 0;
  uint8_t s = (uint8_t)(fails - 3);
  if (s &gt; 6) s = 6;
  <span class="tok-comment">// 1000 &lt;&lt; 6 = 64000 &gt; 60000 so the cap is already reached; limit the shift to avoid overflow</span>
  uint32_t d = 1000u &lt;&lt; s;
  return d &gt; 60000u ? 60000u : d;
}</code></pre>
<div class="out">== Challenge 1: front door ==
  ok    1a pass_ok("admin") rejected
  ok    1a pass_ok("1234567890") rejected
  ok    1a pass_ok("password123") rejected
  ok    1a pass_ok("mua-xuan-2026") accepted
  ok    1b pin_equal same PIN
  ok    1b wrong first digit  -&gt; 4 steps
  ok    1b wrong last digit   -&gt; 4 steps
  ok    1b wrong PIN returns 0
  ok    1c lockout_ms(2) == 0
  ok    1c lockout_ms(3) == 1000
  ok    1c lockout_ms(5) == 4000
  ok    1c lockout_ms(8) == 32000
  ok    1c lockout_ms(9) == 60000 (cap)
  ok    1c lockout_ms(255) == 60000 (cap)
RESULT: 14/14 green</div>
<p>Key idea: <code>pin_equal</code> has no early <code>return</code>, every difference is gathered with XOR then OR, so the step count is always 4. <code>lockout_ms</code> limits the shift to 6 because <code>1000 &lt;&lt; 6 = 64000</code> already passes the cap; without the limit a large <code>fails</code> would shift beyond the width of a 32-bit type and the result would be undefined.</p>
<div class="callout ok"><p><strong>Inside the chip.</strong> On an Arduino UNO (an ATmega328P at 16 MHz) one clock cycle lasts 1/16,000,000 s = 62.5 ns. Each extra loop round adds a few such cycles. A function that leaves early makes the running time depend on the number of correct digits; the XOR-collecting function always follows the same instruction path. Inside the CPU, XOR is an operation of the arithmetic and logic unit (ALU) on registers, with no branch that depends on secret data.</p></div>
<h4>Solution 2 — certificate and pinning</h4>
<pre><code class="language-c"><span class="tok-comment">// Challenge 2 (lesson 14.2) — REFERENCE SOLUTION.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

<span class="tok-comment">// The "earliest believable time": the firmware build time (1 Jan 2025 00:00 UTC, in seconds since 1 Jan 1970).</span>
#define BUILD_TIME 1735689600u

<span class="tok-comment">// 2a. A certificate is usable when: the clock is synchronised (now &gt;= BUILD_TIME) AND nb &lt;= now &lt;= na (both ends included).</span>
int cert_time_ok(uint32_t now, uint32_t nb, uint32_t na) {
  if (now &lt; BUILD_TIME) return 0;
  <span class="tok-comment">// the clock is not synchronised (right after power-up it is often 1970): do not trust it</span>
  return now &gt;= nb &amp;&amp; now &lt;= na;
}

<span class="tok-comment">// 2b. Pinning: compare ALL 32 bytes of the fingerprint (SHA-256) with the pinned value, in constant time.</span>
int pin_match(const uint8_t a[32], const uint8_t b[32]) {
  uint8_t khac = 0;
  for (int i = 0; i &lt; 32; i++) khac |= (uint8_t)(a[i] ^ b[i]);
  return khac == 0;
}</code></pre>
<div class="out">== Challenge 2: certificate and pin ==
  ok    2a clock at 1970 (now=0) rejected
  ok    2a now just before build time rejected
  ok    2a stale clock (Nov 2023) with a year-2000 cert rejected
  ok    2a 1 June 2025 accepted
  ok    2a exactly at not-before accepted
  ok    2a exactly at not-after accepted
  ok    2a one second after expiry rejected
  ok    2b identical fingerprints match
  ok    2b last byte differs by 1 bit -&gt; no match
RESULT: 9/9 green</div>
<p>Key idea: a wrong time is an untrustworthy input, so check it before using it to trust anything else. Pinning compares all 32 bytes; comparing only the first 4 means the attacker only needs a certificate whose fingerprint starts with the same 32 bits, which is far cheaper to compute than matching all 256 bits.</p>
<h4>Solution 3 — the OTA gate and eFuse</h4>
<pre><code class="language-c"><span class="tok-comment">// Challenge 3 (lesson 14.3) — REFERENCE SOLUTION.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct { uint32_t magic; uint32_t secure_version; uint32_t size; } ota_hdr_t;
typedef enum { OTA_OK = 0, OTA_BAD_MAGIC, OTA_TOO_BIG, OTA_ROLLBACK, OTA_BAD_SIG } ota_res_t;
#define OTA_MAGIC 0x4F544131u   /* "OTA1" */

<span class="tok-comment">// 3a. The OTA gate. Check order: CHEAP first (magic, size, version), EXPENSIVE last (signature).</span>
<span class="tok-comment">//     The new image's version must be &gt;= the chip's version (equal is fine); lower means rollback.</span>
ota_res_t ota_check(const ota_hdr_t *h, uint32_t chip_ver, uint32_t slot_size, int sig_ok) {
  if (h-&gt;magic != OTA_MAGIC) return OTA_BAD_MAGIC;
  if (h-&gt;size &gt; slot_size) return OTA_TOO_BIG;
  if (h-&gt;secure_version &lt; chip_ver) return OTA_ROLLBACK;
  if (!sig_ok) return OTA_BAD_SIG;
  return OTA_OK;
}

<span class="tok-comment">// 3b. A model eFuse: 32 bits, a bit can only change 0 -&gt; 1. The version = the NUMBER OF 1 bits. efuse_version counts the 1 bits.</span>
uint32_t efuse_version(const uint8_t f[4]) {
  uint32_t n = 0;
  for (int i = 0; i &lt; 4; i++) for (int k = 0; k &lt; 8; k++) n += (f[i] &gt;&gt; k) &amp; 1u;
  return n;
}
<span class="tok-comment">// efuse_burn_to(f, v): burn more bits until the version = v. Returns 0 on success; -1 if v is lower than the current value or v &gt; 32 (changes nothing).</span>
int efuse_burn_to(uint8_t f[4], uint32_t v) {
  if (v &gt; 32 || v &lt; efuse_version(f)) return -1;
  for (uint32_t i = 0; i &lt; v; i++) f[i / 8] |= (uint8_t)(1u &lt;&lt; (i % 8));
  <span class="tok-comment">// only ever sets bits, never clears</span>
  return 0;
}</code></pre>
<div class="out">== Challenge 3: OTA gate and eFuse counter ==
  ok    3a good image, chip v3 -&gt; OK
  ok    3a newer image v3 on chip v2 -&gt; OK
  ok    3a image v2 on chip v3 -&gt; ROLLBACK
  ok    3a image bigger than slot -&gt; TOO_BIG
  ok    3a bad magic + bad sig -&gt; BAD_MAGIC (cheap first)
  ok    3a good header, bad signature -&gt; BAD_SIG
  ok    3b fresh chip: version 0
  ok    3b burn to 5 works, version 5
  ok    3b burn to 3 refused, version still 5
  ok    3b burn to 33 refused
  ok    3b burn to 9 works, version 9
RESULT: 11/11 green</div>
<p>Key idea: the signature comes last because verifying it costs the most time and energy; a battery device would be drained by an attacker sending junk images if the signature were checked first. The eFuse counter only sets bits (<code>|=</code>) and never clears them, matching the one-way nature of the cell.</p>
<h4>Solution 4 — crash log and reset policy</h4>
<pre><code class="language-c"><span class="tok-comment">// Challenge 4 (lesson 14.4) — REFERENCE SOLUTION.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

#define SLOTS 4
typedef struct { uint32_t seq; uint8_t reason; uint8_t pad[2]; uint8_t crc; } rec_t;
<span class="tok-comment">// 8 bytes; seq = 0xFFFFFFFF means an empty slot</span>
typedef enum { RR_POWERON, RR_SW, RR_BROWNOUT, RR_WDT, RR_PANIC } reason_t;
typedef enum { ACT_NORMAL, ACT_LOW_POWER, ACT_SAFE_MODE } action_t;

<span class="tok-comment">// CRC-8 (polynomial 0x07) of n bytes — provided, no need to change.</span>
static uint8_t crc8(const uint8_t *p, int n) {
  uint8_t c = 0;
  for (int i = 0; i &lt; n; i++) { c ^= p[i]; for (int k = 0; k &lt; 8; k++) c = (uint8_t)((c &amp; 0x80) ? (c &lt;&lt; 1) ^ 0x07 : (c &lt;&lt; 1)); }
  return c;
}
static void make_rec(rec_t *r, uint32_t seq, uint8_t reason) {
  memset(r, 0, sizeof *r); r-&gt;seq = seq; r-&gt;reason = reason;
  r-&gt;crc = crc8((const uint8_t *)r, 7);
}

<span class="tok-comment">// 4a. Index of the slot holding the newest VALID record (largest seq). Valid = seq != 0xFFFFFFFF AND the crc matches. None -&gt; -1.</span>
int newest_valid(const rec_t s[SLOTS]) {
  int best = -1;
  for (int i = 0; i &lt; SLOTS; i++) {
    if (s[i].seq == 0xFFFFFFFFu) continue;
    if (crc8((const uint8_t *)&amp;s[i], 7) != s[i].crc) continue;
    <span class="tok-comment">// a torn record (power cut mid-write) is skipped</span>
    if (best &lt; 0 || s[i].seq &gt; s[best].seq) best = i;
  }
  return best;
}

<span class="tok-comment">// 4b. The slot to write next: right after the newest valid one, wrapping around; if there is no valid record, slot 0.</span>
int next_slot(const rec_t s[SLOTS]) {
  int b = newest_valid(s);
  return b &lt; 0 ? 0 : (b + 1) % SLOTS;
}

<span class="tok-comment">// 4c. Policy from the last 5 resets (hist[0] = newest, n &lt;= 5):</span>
<span class="tok-comment">//     abnormal = BROWNOUT, WDT or PANIC. &gt;= 4 abnormal -&gt; SAFE_MODE; otherwise &gt;= 3 BROWNOUT -&gt; LOW_POWER; otherwise NORMAL.</span>
action_t decide(const reason_t *hist, int n) {
  int brown = 0, bt = 0;
  for (int i = 0; i &lt; n &amp;&amp; i &lt; 5; i++) {
    if (hist[i] == RR_BROWNOUT) brown++;
    if (hist[i] == RR_BROWNOUT || hist[i] == RR_WDT || hist[i] == RR_PANIC) bt++;
  }
  if (bt &gt;= 4) return ACT_SAFE_MODE;
  if (brown &gt;= 3) return ACT_LOW_POWER;
  return ACT_NORMAL;
}</code></pre>
<div class="out">== Challenge 4: crash log and reset policy ==
  ok    4a empty log -&gt; -1
  ok    4b empty log -&gt; next slot 0
  ok    4a three records -&gt; newest in slot 2
  ok    4b three records -&gt; next slot 3
  ok    4a torn newest (seq 4) skipped -&gt; slot 2
  ok    4a after wrap newest is slot 0 (seq 5)
  ok    4b after wrap next slot is 1
  ok    4c first power-on -&gt; NORMAL
  ok    4c 3 brown-outs -&gt; LOW_POWER
  ok    4c 4 abnormal of 5 -&gt; SAFE_MODE
  ok    4c brown-outs mixed with soft resets -&gt; LOW_POWER
RESULT: 11/11 green</div>
<p>Key idea: without a CRC a half-written record (power cut in the middle) is believed to be "newest" and skews the whole policy built on it. Writing in rotation means each slot is erased far less often than writing one slot forever.</p>
<h4>Solution 5 — the backend log gate</h4>
<pre><code class="language-javascript"><span class="tok-comment">// Challenge 5 — REFERENCE SOLUTION.</span>
<span class="tok-comment">// Run: node 05b-loi-giai.mjs  (nothing to install, no network)</span>

const REGISTRY = new Set(['dev-001', 'dev-002']);
<span class="tok-comment">// registered devices</span>
const MAX_BYTES = 200, RATE_MAX = 5, RATE_WINDOW_MS = 10000;
const LEVELS = new Set(['info', 'warn', 'error']);

<span class="tok-comment">// accept(raw, state, nowMs) -&gt; { ok: true } or { ok: false, reason }. Check order (each step stops at the first failure):</span>
<span class="tok-comment">//   1 too_big (over 200 bytes)  2 bad_json  3 bad_field (dev, boot, seq, level, msg of wrong type/range)  4 unknown_device</span>
<span class="tok-comment">//   5 replay ((boot, seq) not greater than the last accepted)  6 rate_limited (5 messages already accepted in the last 10 s)</span>
<span class="tok-comment">// state may only change when the message is ACCEPTED.</span>
export function accept(raw, state, nowMs) {
  if (Buffer.byteLength(raw) &gt; MAX_BYTES) return { ok: false, reason: 'too_big' };
  let m; try { m = JSON.parse(raw); } catch { return { ok: false, reason: 'bad_json' }; }
  const uint = (x) =&gt; Number.isInteger(x) &amp;&amp; x &gt;= 0 &amp;&amp; x &lt;= 4294967295;
  if (typeof m !== 'object' || m === null || typeof m.dev !== 'string' || !uint(m.boot) || !uint(m.seq)
      || !LEVELS.has(m.level) || typeof m.msg !== 'string' || m.msg.length &gt; 80) return { ok: false, reason: 'bad_field' };
  if (!REGISTRY.has(m.dev)) return { ok: false, reason: 'unknown_device' };
  const s = state[m.dev] ?? { boot: -1, seq: -1, times: [] };
  if (m.boot &lt; s.boot || (m.boot === s.boot &amp;&amp; m.seq &lt;= s.seq)) return { ok: false, reason: 'replay' };
  const recent = s.times.filter((t) =&gt; nowMs - t &lt; RATE_WINDOW_MS);
  if (recent.length &gt;= RATE_MAX) return { ok: false, reason: 'rate_limited' };
  state[m.dev] = { boot: m.boot, seq: m.seq, times: [...recent, nowMs] };
  <span class="tok-comment">// update only on accept</span>
  return { ok: true };
}</code></pre>
<div class="out">== Challenge 5: the backend log gate ==
  ok    first good message
  ok    same (boot, seq) again = replay
  ok    older seq = replay
  ok    newer seq accepted
  ok    device rebooted: boot 2, seq 0 ok
  ok    old boot number = replay
  ok    unknown device rejected
  ok    oversized (300 bytes) rejected
  ok    not JSON rejected
  ok    bad level rejected
  ok    msg longer than 80 chars rejected
  ok    6th message within 10 s rate-limited
  ok    still limited 1 ms later (rejects add nothing)
  ok    after the window it is accepted again
RESULT: 14/14 green</div>
<p>Key idea: the checks go from cheap to expensive and from "form" to "meaning"; state changes only on accept, so someone sending junk cannot corrupt the books of a real device. The registered-device list and the rate limit are two layers against a taken-over device flooding the backend with logs.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Form</span><span class="lz-t">size → JSON → fields</span><span class="lz-d">Cheapest; throws away junk and oversized messages at once.</span></div>
<div class="lz-step"><span class="lz-k">Identity</span><span class="lz-t">registered device?</span><span class="lz-d">A message from an unknown device must not touch the books.</span></div>
<div class="lz-step"><span class="lz-k">Context</span><span class="lz-t">repeated / old?</span><span class="lz-d">(boot, seq) must grow: blocks replay of old messages.</span></div>
<div class="lz-step"><span class="lz-k">Rate</span><span class="lz-t">more than 5 per 10 s?</span><span class="lz-d">A faulty or hijacked device cannot drown the backend.</span></div>
</div>

<h3>🚀 Extra challenges (for those who want to go further)</h3>
<ul>
<li>Challenge 1: store the <code>fails</code> counter in EEPROM or NVS so a power cut cannot erase it; work out how it wears the memory and use the ring from Challenge 4 to reduce wear.</li>
<li>Challenge 3: add a check "a new OTA image must not have a <code>secure_version</code> more than 1 above the chip" (preventing accidentally burning all 32 bits) and write a test for it.</li>
<li>Challenge 5: replace the fixed <code>REGISTRY</code> list with a PostgreSQL query using the parameter <code>$1</code>, and keep the tests unchanged by passing a lookup function into <code>accept</code>.</li>
</ul>

<h3>🛠 Project milestone 14 — A threat table and four protections for your topic</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">lesson 0.8</a>. The table below says what it means for each topic on the project ladder; a self-chosen topic follows the same general requirements — if one does not fit, write in the README which part of your topic practises that skill instead. No board yet? That is fine: everything below runs on a computer, and the firmware part runs on Wokwi.</p>
<h4>✅ Required</h4>
<ol>
<li><code>docs/de-doa.md</code>: your topic's threat table, at least 6 rows, each with the threat, the lesson that answers it (14.1 to 14.4), the concrete protection and the name of the test that proves it works.</li>
<li><code>src/security.c</code> (or <code>security.mjs</code>) holding at least three functions taken from this lab and adapted to your topic: lockout or password policy, an OTA gate or an input gate, a crash log or a reset policy.</li>
<li><code>test/security-test.c</code> (or <code>.mjs</code>) with at least 10 <code>CHECK</code>-style tests printing a line <code>RESULT: X/X green</code>; paste the real output into the README.</li>
<li><code>docs/so-tinh.md</code>: at least one figure you computed with a program (for example the time to try every PIN, or the days a flash slot lasts), with the assumptions stated.</li>
<li><code>docs/khong-lam.md</code>: three things you deliberately did not do (for example no real secure boot yet) and why, with the step you would take for production.</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul>
<li>Run the Wokwi sketch in the 🔌 section, then wire the PIN lock into your topic.</li>
<li>Write a test that deliberately attacks (PIN brute force, replaying an old message) and prove your protection stops it.</li>
<li>Add a column "who fixes it if it breaks" to prepare for an incident-response process.</li>
</ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody>
<tr><td>Smart traffic light</td><td>Mode-change commands accepted only from a whitelist and carrying a seq against replay; falls back to a safe flashing mode when abnormal resets repeat</td></tr>
<tr><td>Mini elevator</td><td>Floor calls pass a size/type/rate gate; limit switches and a crash log recording reset reasons</td></tr>
<tr><td>Door lock with code + card</td><td>Challenges 1 and 2 on the real topic: persistent lockout, PIN comparison without early exit, remote unlock with an expiry</td></tr>
<tr><td>Weather / air-quality station</td><td>MQTT over TLS, checking the time before trusting a certificate; a brown-out log when running on battery</td></tr>
<tr><td>Smart home</td><td>A separate password per device, a command gate with a whitelist; relays simulated only or through an isolated module with someone guiding you</td></tr>
<tr><td>Line-following / obstacle-avoiding car</td><td>The emergency-stop command is always accepted; the reset policy puts the car into a safe mode (wheels stopped) when abnormal resets repeat</td></tr>
<tr><td>Two-wheel self-balancing robot</td><td>The cloud may only set PID parameters inside an allowed range through a gate; a watchdog and a safe mode cut the motors on a fault</td></tr>
<tr><td>Mini self-driving car</td><td>Keep the infotainment network apart from the control network (the lesson of the 2015 Jeep); emergency stop has priority; a durable trip log</td></tr>
<tr><td>IoT fleet with OTA</td><td>A signed OTA gate, an anti-rollback counter, a crash log and minimal logs; a version table for the whole fleet</td></tr>
<tr><td>Self-chosen topic</td><td>Pick one asset to protect and one fault to survive; do all five requirements above for those two</td></tr>
</tbody></table>
<h4>▶️ A minimal working example — sample topic “Smart mailbox”</h4>
<p class="note-ct">The sample topic is deliberately not one of the topics above: it shows the moves, not the answer for yours. The code below was run for real on a computer (Node.js); the output is pasted unchanged. Example assumptions: a 6-digit PIN (1,000,000 possibilities), 50 ms per try, 2000 ms to restart the device, and an attacker who tries every PIN (the worst case); the lockout formula is the same as <code>lockout_ms</code> in Challenge 1.</p>
<p>The sample's threat table is arranged in the layers below, from the attacker's entrance down to recovery after a fault:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Fault recovery</span><span class="lz-v">A reset-reason log in a flash ring with CRC; after 4 abnormal resets, safe mode (T6).</span></div>
<div class="lz-layer"><span class="lz-k">Updates</span><span class="lz-v">Signed OTA and an anti-rollback counter (T5).</span></div>
<div class="lz-layer"><span class="lz-k">Transport</span><span class="lz-v">MQTT over TLS on port 8883, trusting a certificate only once the clock is synchronised (T4).</span></div>
<div class="lz-layer"><span class="lz-k">Physical door</span><span class="lz-v">PIN lockout with a persistent counter; UART console off in the release build (T2, T3).</span></div>
<div class="lz-layer"><span class="lz-k">Admin door</span><span class="lz-v">A separate password per unit, printed on the label; no shared default password (T1).</span></div>
</div>
<pre><code class="language-javascript"><span class="tok-comment">// Project milestone 14 — SAMPLE topic "Smart mailbox": (1) a threat table checked for completeness, (2) time to brute-force a 6-digit PIN with and without lockout.</span>
<span class="tok-comment">// Run: node 06-mau-moc.mjs  (no network, nothing to install). Every time figure is an EXAMPLE MODEL with the assumptions printed in the output.</span>

const THREATS = [
  { id: 'T1', threat: 'default password on the web page',        lesson: '14.1', control: 'unique random password per unit, printed on the label', test: 'pass_ok rejects blacklist and short passwords' },
  { id: 'T2', threat: 'UART header left open on the board',      lesson: '14.1', control: 'disable the console in release build, no login-free shell', test: 'release build prints no shell prompt' },
  { id: 'T3', threat: 'guessing the 6-digit PIN at the keypad',  lesson: '14.1', control: 'lockout_ms with counter kept in non-volatile memory',       test: 'lockout_ms(3)=1000, cap 60000' },
  { id: 'T4', threat: 'eavesdropping MQTT on the home Wi-Fi',    lesson: '14.2', control: 'MQTT over TLS, port 8883, certificate checked with clock',  test: 'cert_time_ok rejects clock at 1970' },
  { id: 'T5', threat: 'fake firmware pushed as an "update"',     lesson: '14.3', control: 'signed OTA, anti-rollback counter',                         test: 'ota_check order and ROLLBACK case' },
  { id: 'T6', threat: 'unit resets in a loop after a brown-out', lesson: '14.4', control: 'reset reason log in a flash ring, safe mode after 4 faults', test: 'decide() returns SAFE_MODE' },
];
console.log('== Threat model: smart mailbox (sample topic) ==');
for (const t of THREATS) console.log(&#96;&#36;{t.id} [&#36;{t.lesson}] &#36;{t.threat} -&gt; &#36;{t.control} | test: &#36;{t.test}&#96;);
const thieu = THREATS.filter((t) =&gt; !t.control || !t.test);
console.log(&#96;Coverage: &#36;{THREATS.length - thieu.length}/&#36;{THREATS.length} threats have a control and a test&#96;);

function lockoutMs(fails) {
  <span class="tok-comment">// same formula as lockout_ms in 01b-loi-giai.c</span>
  if (fails &lt; 3) return 0;
  return Math.min(60000, 1000 * 2 ** Math.min(fails - 3, 6));
}
const PIN_SPACE = 1000000, TRY_MS = 50, REBOOT_MS = 2000;
console.log('&#92;n== Brute-forcing a 6-digit PIN (example model) ==');
console.log(&#96;Assumptions: &#36;{PIN_SPACE} possible PINs, &#36;{TRY_MS} ms per try, &#36;{REBOOT_MS} ms to reboot the unit, worst case = attacker tries every PIN&#96;);
const khong = PIN_SPACE * TRY_MS / 1000;
console.log(&#96;No lockout                         : &#36;{khong} s = &#36;{(khong / 3600).toFixed(1)} hours&#96;);
let co = 0; for (let k = 1; k &lt;= PIN_SPACE; k++) co += (TRY_MS + lockoutMs(k)) / 1000;
console.log(&#96;Lockout, counter kept in flash/NVS : &#36;{Math.round(co)} s = &#36;{(co / 86400).toFixed(0)} days&#96;);
<span class="tok-comment">// If the failure counter lives only in RAM and the attacker cuts power after every 2 tries (before the 3rd):</span>
const chuKy = 2 * TRY_MS + REBOOT_MS, soChuKy = PIN_SPACE / 2, ram = soChuKy * chuKy / 1000;
console.log(&#96;Lockout, counter only in RAM       : &#36;{ram} s = &#36;{(ram / 86400).toFixed(1)} days (the lockout never triggers)&#96;);</code></pre>
<div class="out">== Threat model: smart mailbox (sample topic) ==
T1 [14.1] default password on the web page -&gt; unique random password per unit, printed on the label | test: pass_ok rejects blacklist and short passwords
T2 [14.1] UART header left open on the board -&gt; disable the console in release build, no login-free shell | test: release build prints no shell prompt
T3 [14.1] guessing the 6-digit PIN at the keypad -&gt; lockout_ms with counter kept in non-volatile memory | test: lockout_ms(3)=1000, cap 60000
T4 [14.2] eavesdropping MQTT on the home Wi-Fi -&gt; MQTT over TLS, port 8883, certificate checked with clock | test: cert_time_ok rejects clock at 1970
T5 [14.3] fake firmware pushed as an "update" -&gt; signed OTA, anti-rollback counter | test: ota_check order and ROLLBACK case
T6 [14.4] unit resets in a loop after a brown-out -&gt; reset reason log in a flash ring, safe mode after 4 faults | test: decide() returns SAFE_MODE
Coverage: 6/6 threats have a control and a test

== Brute-forcing a 6-digit PIN (example model) ==
Assumptions: 1000000 possible PINs, 50 ms per try, 2000 ms to reboot the unit, worst case = attacker tries every PIN
No lockout                         : 50000 s = 13.9 hours
Lockout, counter kept in flash/NVS : 60049583 s = 695 days
Lockout, counter only in RAM       : 1050000 s = 12.2 days (the lockout never triggers)</div>
<p>The last two lines of the output are the example's biggest lesson: lockout turns PIN guessing from about fourteen hours into roughly two years, but if the failure counter lives only in RAM the attacker cuts power after every two tries and still finishes in a few days. A protection is only as strong as the place where it keeps its state.</p>
<h4>📤 Submit</h4>
<ul><li>repository link + commit/tag of this milestone</li><li>screenshot of the <code>RESULT: X/X green</code> output and of your <code>docs/de-doa.md</code> table</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the “Done when” items, then mark the milestone as done.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>All five lab challenges print the full <code>green</code> line (14/14, 9/9, 11/11, 11/11, 14/14) with your code</li><li>Your topic has a threat table of ≥ 6 rows, each with a protection and a test, and <code>security-test</code> prints <code>RESULT: X/X green</code></li></ul></div>

<h3>🔌 Try it in a simulator</h3>
<p>The firmware part: a 4-digit PIN lock with lockout running on Wokwi's simulated Arduino UNO. The functions <code>pin_equal</code> and <code>lockout_ms</code> in the sketch are the two you fixed in Challenge 1, so the logic is identical to what you ran on the computer. Open <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a> (a new project runs without signing in), add an LED and a resistor as in the table, then paste the code into <code>sketch.ino</code>. If your school uses Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>) you can wire it the same way, as long as you use its Serial Monitor.</p>
<table><thead><tr><th>Part</th><th>Pin</th><th>Connect to</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>D8</td><td>⇒ LED anode (the long leg)</td></tr>
<tr><td>LED</td><td>cathode (the short leg)</td><td>⇒ one end of the 220 Ω resistor</td></tr>
<tr><td>220 Ω resistor</td><td>other end</td><td>⇒ GND of the UNO</td></tr>
</tbody></table>
<p>The 220 Ω resistor keeps the LED current safe: from a 5 V supply a red LED drops about 2 V (approximate, depends on the LED), so the current is about (5 − 2) / 220 ≈ 13.6 mA, far below the absolute maximum of 40 mA per I/O pin of the ATmega328P (datasheet Atmel-7810, section 28.1). Leaving the resistor out is wrong: the current is then limited only by the chip pin and the LED themselves, so the chip or the LED soon fails.</p>
<pre><code class="language-cpp"><span class="tok-comment">// 4-digit PIN lock with lockout — Arduino UNO on Wokwi. Logic = the Challenge 1 functions (solution) that you ran on your computer.</span>
<span class="tok-comment">// Usage: open the Serial Monitor, type 4 digits and press Enter. The right PIN is 4821.</span>
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

const uint8_t LED_OPEN = 8;               // external LED through a 220 ohm resistor to GND: lights for 2 s when unlocked
const char SECRET[] = "4821";

int pin_equal(const char *a, const char *b, int *steps) {
  uint8_t diff = 0;                       // no early exit: timing does not reveal correct digits
  *steps = 0;
  for (int i = 0; i &lt; 4; i++) { (*steps)++; diff |= (uint8_t)(a[i] ^ b[i]); }
  return diff == 0;
}
uint32_t lockout_ms(uint8_t fails) {
  if (fails &lt; 3) return 0;
  uint8_t s = (uint8_t)(fails - 3);
  if (s &gt; 6) s = 6;
  uint32_t d = 1000UL &lt;&lt; s;
  return d &gt; 60000UL ? 60000UL : d;
}

uint8_t fails = 0;                        // On a real unit: keep it in EEPROM/NVS so a power cut cannot erase it (see lessons 14.1 and 14.4)
uint32_t locked_until = 0;
bool locked = false;
char buf[8]; uint8_t n = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_OPEN, OUTPUT);
  Serial.println(F("PIN lock ready. Type 4 digits + Enter."));
}

void loop() {
  <span class="tok-comment">// The lock ends once now has passed locked_until. Checked on every loop pass (not only when someone types) so the sign never flips.</span>
  <span class="tok-comment">// (int32_t)(now - locked_until) is right if the two instants are less than ~24.8 days apart; the lock lasts at most 60 s, so it always is.</span>
  if (locked &amp;&amp; (int32_t)(millis() - locked_until) &gt;= 0) locked = false;
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '&#92;r') continue;
    if (c != '&#92;n') { if (n &lt; 7) buf[n++] = c; continue; }
    buf[n] = 0;
    uint32_t now = millis();
    if (locked) {                                      // compare only while the locked flag is set
      Serial.print(F("LOCKED, wait ms: ")); Serial.println(locked_until - now);
    } else if (n == 4) {
      int steps;
      if (pin_equal(buf, SECRET, &amp;steps)) {
        fails = 0; Serial.println(F("OPEN"));
        digitalWrite(LED_OPEN, HIGH); delay(2000); digitalWrite(LED_OPEN, LOW);
      } else {
        if (fails &lt; 255) fails++;
        locked_until = now + lockout_ms(fails);
        locked = lockout_ms(fails) &gt; 0;
        Serial.print(F("WRONG, fails=")); Serial.print(fails);
        Serial.print(F(", lock ms=")); Serial.println(lockout_ms(fails));
      }
    } else Serial.println(F("need exactly 4 characters"));
    n = 0;
  }
}</code></pre>
<p>(This part runs on Wokwi/a real board — see 🔌; the logic is the same as Challenge 1 above.)</p>
<p><strong>You will see:</strong> the Serial Monitor shows the line "PIN lock ready. Type 4 digits + Enter.". Type <code>1111</code> and Enter and you see "WRONG, fails=1, lock ms=0"; the second time is the same with fails=2; on the third wrong try the line says "fails=3, lock ms=1000" and for about one second afterwards every entry gets "LOCKED, wait ms: …". Type <code>4821</code> once the lock has expired and you see "OPEN" and the LED lights for about 2 seconds. If the Serial Monitor shows no response when you type, check the "Newline" setting (it must send a newline when you press Enter) and the 115200 baud rate. (When you run the sketch the wait values may differ slightly because they depend on when you type.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a failure counter that lives in RAM.</strong> In the sketch above <code>fails</code> is an ordinary variable, so pressing Stop then Start (a simulated restart, like pulling the plug in that RAM is lost) returns it to 0 and the lockout means nothing, exactly like the last line of the sample example. A real product must store it in durable memory (EEPROM or NVS) and write it in a ring as in Challenge 4.</p></div>

<h3>How it is done at a company</h3>
<p>In a company that builds hardware and firmware, what you just did is split into named steps:</p>
<ul>
<li><strong>Threat modeling</strong> during the schematic review: list the assets, who can attack from where, and only then choose protections. The table of Project milestone 14 is a small version of exactly that.</li>
<li><strong>A pre-release checklist</strong>: UART console off, shared default passwords forbidden, firmware signing on, the signing key kept on a separate machine or a dedicated security device (an HSM), the crash log on.</li>
<li><strong>Automated tests for every rule</strong>, like the lab's <code>CHECK</code> suite: a rule without a test counts as not existing. Pure C functions that run both on a computer and on the chip are how professional firmware teams work.</li>
<li><strong>Code review against safe-C rules</strong> (for example MISRA C in automotive) and a penetration test done by a group other than the authors before the product ships.</li>
</ul>
<h3>What an interviewer will ask</h3>
<ul>
<li><strong>"Why should a PIN or hash comparison not use an early-exit <code>memcmp</code>?"</strong> Because the running time depends on how many leading bytes are correct, which leaks information to anyone who can measure time. Use a constant-time comparison: XOR each byte, OR the results together, test for 0 at the end.</li>
<li><strong>"In what order should an OTA gate check, and why?"</strong> Cheap first, expensive last: magic, size, version, then signature. Checking the signature first lets someone sending junk drain battery and CPU; the version is checked against an eFuse counter so downgrades are impossible.</li>
<li><strong>"What should a backend that receives logs from thousands of devices defend against?"</strong> A message size limit, a type check per field, a registered-device list, replay protection with (boot, seq), a per-device rate limit, and writing state only when a message is accepted.</li>
</ul>
<h3>Related knowledge and next lessons</h3>
<ul>
<li>Cryptography underlies signatures, hashes and TLS: the <a href="/courses/applied-cryptography">Applied Cryptography</a> course.</li>
<li>The same "never trust input" thinking on the web side: the <a href="/courses/web-security">Web Security</a> course; on the network side: the <a href="/courses/network-security">Network Security</a> course.</li>
<li>Seeing firmware from the attacker's side (reading only, to defend): the <a href="/courses/reverse-engineering">Reverse Engineering</a> course.</li>
<li>Monitoring a fleet with dashboards and alerts: the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course.</li>
<li>The next lesson in this chapter is <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-6-quiz">lesson 14.6 — Chapter 14 quiz</a>; after that the project ladder starts at <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-1-den-giao-thong">lesson 15.1 — Traffic light with a pedestrian button</a>, where you will use exactly this style of test.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>01-khoi-dau.c</code> in a folder, compile and run it; note the <code>RESULT</code> line (expect <code>4/14 green</code>).</li>
<li>Fix only the <code>lockout_ms</code> function and run again: expect <code>10/14 green</code> (the six 1c lines turn <code>ok</code>). Then fix <code>pass_ok</code> and <code>pin_equal</code> up to <code>14/14 green</code>.</li>
<li>Open <code>05b-loi-giai.mjs</code>, delete the line <code>if (m.boot &lt; s.boot …) return { ok: false, reason: 'replay' }</code> and run again: three replay tests must turn <code>FAIL</code>. Paste the line back to return to GREEN.</li>
<li>In <code>03b-loi-giai.c</code> change <code>h-&gt;secure_version &lt; chip_ver</code> to <code>&lt;=</code>: two tests must turn <code>FAIL</code> (<code>3a good image, chip v3 -> OK</code> and <code>3a good header, bad signature -> BAD_SIG</code>). Explain in one sentence why equal versions must still be accepted.</li>
</ol><p><strong>Done when:</strong> you see exactly these <code>RESULT</code> lines: <code>4/14</code> (step 1), <code>10/14</code> then <code>14/14</code> (step 2), <code>11/14</code> (step 3), <code>9/11</code> (step 4); and you can say why each change turned exactly those tests red.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Threat model</span><span class="v">A table of what to protect, who attacks from where, and the protection against each.</span></div>
<div class="kv"><span class="k">Lockout</span><span class="v">Forcing a longer and longer wait after each wrong entry so PIN guessing becomes far too slow.</span></div>
<div class="kv"><span class="k">Constant-time compare</span><span class="v">Comparing two strings so the running time does not depend on where they differ.</span></div>
<div class="kv"><span class="k">Pinning</span><span class="v">The device trusts one certificate known in advance, compared by its fingerprint.</span></div>
<div class="kv"><span class="k">Anti-rollback</span><span class="v">A mechanism that refuses to reinstall older firmware that has known holes.</span></div>
<div class="kv"><span class="k">eFuse</span><span class="v">A one-way memory cell, 0 to 1 only, used for flags and counters that cannot be reversed.</span></div>
<div class="kv"><span class="k">CRC (cyclic redundancy check)</span><span class="v">A number computed from data to detect corrupted or half-written data.</span></div>
<div class="kv"><span class="k">Replay</span><span class="v">Sending an old valid message again to cheat the receiver; blocked with an ever-growing sequence number.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Security bugs often sit in one wrong comparison, one wrong order of checks or one missing cap; only a test for each rule catches them.</li>
<li>"Cheap first, expensive last" applies to the OTA gate and to the log gate alike: throw junk away early to save battery and CPU.</li>
<li>A certificate only means something if the clock is right; an unsynchronised clock is an untrustworthy input.</li>
<li>The anti-rollback counter is an eFuse that only goes from 0 to 1, so your own function must never allow a decrease either.</li>
<li>A crash log must survive a power cut mid-write: a ring of slots, a sequence number and a CRC for each record.</li>
<li>A protection is only as strong as the place it stores its state: a lockout whose counter lives in RAM dies when the power is pulled.</li>
</ul>

<h3>📚 Read and try more</h3>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Security (Espressif)</span><span class="lc-sub">The overview of secure boot, flash encryption and secure OTA on the ESP32; read the version that matches your ESP-IDF.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP — Internet of Things Project</span><span class="lc-sub">A catalogue of common IoT device risks, handy as a frame when you build a threat table.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi documentation</span><span class="lc-sub">How to use the Serial Monitor, add parts and run simulated projects in the browser.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.5 · Lab + Mốc dự án 14</span>
<h2>Năm đoạn mã còn lỗ hổng trong một buổi review bảo mật: sửa từ ĐỎ sang XANH, rồi dựng bảng mối đe doạ cho đề tài của bạn</h2>
<p class="lead">Bốn bài trước dạy bạn cách kẻ xấu vào thiết bị và cách thiết bị tự giữ mình chạy bền. Bài này bắt bạn làm: bạn nhận năm đoạn mã có lỗi thật (khoá PIN, chứng chỉ, cổng OTA, nhật ký sự cố, cổng nhận log của backend), chạy ra màu ĐỎ, sửa tới khi XANH, rồi áp đúng những kỹ năng đó vào đề tài dự án của mình. Mọi thứ chạy được trên máy tính; phần firmware chạy trên Wokwi, không cần board thật.</p>

<h3>🎯 Bối cảnh: nhóm đồ án đưa "hộp khoá thông minh" qua buổi review bảo mật và bị gạch năm chỗ</h3>
<p>Hãy hình dung nhóm đồ án IOT102 của bạn làm một hộp khoá thông minh: bàn phím nhập PIN, một chip ESP32 gửi báo cáo lên broker MQTT, backend Node.js lưu log vào PostgreSQL (đúng đường đi bạn đã dựng ở chương 13). Hôm demo, có một anh khoá trên đã đi làm ở công ty phần cứng đến xem. Anh không hỏi "chạy chưa", anh hỏi: "Ai cũng thử được PIN bao nhiêu lần?", "Chip biết giờ chưa mà dám tin chứng chỉ?", "Nếu ai đó gửi lại bản cập nhật cũ có lỗ hổng thì sao?", "Sau khi sụt áp thì máy ghi lại được gì?", "Backend có tin mọi thứ thiết bị gửi không?". Năm câu hỏi đó chính là năm thử thách của bài này.</p>
<p>Đây không phải chuyện xa xôi. Năm 2016, mã độc Mirai lây qua camera và đầu ghi dùng mật khẩu mặc định qua Telnet, rồi tấn công DDoS vào Dyn ngày 21/10/2016 làm nhiều trang lớn khó truy cập. Năm 2015, Charlie Miller và Chris Valasek điều khiển từ xa một chiếc Jeep Cherokee qua hệ thống giải trí Uconnect, và Fiat Chrysler thu hồi khoảng 1,4 triệu xe. Cả hai chuyện đều bắt đầu từ những lỗi nhỏ mà một buổi review như trên bắt được. Còn chuyện tin cậy: năm 1997 tàu Mars Pathfinder tự reset nhiều lần vì đảo ngược ưu tiên (priority inversion), và các kỹ sư sửa được từ xa nhờ có dấu vết ghi lại, đúng tinh thần Thử thách 4.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cửa trước: mật khẩu, PIN, khoá tạm (bài 14.1)</div><div class="lz-nsub">pass_ok, pin_equal, lockout_ms — chống đoán mật khẩu và dò PIN</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chứng chỉ và ghim (bài 14.2)</div><div class="lz-nsub">cert_time_ok, pin_match — tin đúng người, đúng lúc</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cổng OTA và bộ đếm eFuse (bài 14.3)</div><div class="lz-nsub">ota_check, efuse_burn_to — chỉ nhận bản đúng, không cho hạ cấp</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhật ký sự cố và chính sách reset (bài 14.4)</div><div class="lz-nsub">newest_valid, next_slot, decide — sống sót khi mất điện giữa chừng</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cổng nhận log của backend Node.js (bài 13.2 + 14.1)</div><div class="lz-nsub">accept — không tin gì từ thiết bị: cỡ, kiểu, danh sách thiết bị, tin lặp, tốc độ</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ "bảo mật" là một tính năng thêm vào cuối.</strong> Ở cả năm thử thách, lỗi không nằm ở một thuật toán cao siêu mà ở một dòng so sánh sai, một thứ tự kiểm sai, một con số thiếu trần. Bảo mật là kỷ luật trong từng hàm nhỏ, và cách duy nhất biết nó đúng là viết phép thử cho từng quy tắc, như bạn sẽ làm dưới đây.</p></div>

<h3>🛠 Chuẩn bị và cách làm: chạy ĐỎ trước, sửa tới khi XANH</h3>
<p>Bạn cần một máy Mac hoặc Windows có trình biên dịch C (lệnh <code>cc</code> hoặc <code>gcc</code>) và Node.js 22 trở lên. Không cần cài thêm gói nào, không cần mạng, không cần board. Với mỗi thử thách, quy trình giống hệt nhau:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép mã khởi đầu</span><span class="lz-d">Dán vào tệp, ví dụ 01-khoi-dau.c, trong một thư mục riêng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy: thấy ĐỎ</span><span class="lz-d">Biên dịch và chạy; dòng FAIL cho biết quy tắc nào chưa đúng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc dòng FAIL</span><span class="lz-d">Tên phép thử chính là một câu đặc tả: nó nói hàm PHẢI làm gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa đúng một hàm</span><span class="lz-d">Chạy lại sau mỗi sửa; số "green" phải tăng dần.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">XANH hết, mới đọc lời giải</span><span class="lz-d">So lời giải của bạn với bản tham khảo, rồi tự giải thích vì sao.</span></div>
</div>
<p>Lệnh biên dịch và chạy cho mã C (thay tên tệp cho từng thử thách), và lệnh cho mã Node.js:</p>
<pre><code class="language-bash">cc -std=c11 -Wall -Wextra -O2 -o 01-khoi-dau 01-khoi-dau.c
./01-khoi-dau
node 05-khoi-dau.mjs</code></pre>
<p>Vài chỗ cú pháp C xuất hiện trong lab, giải thích ngắn để bạn khỏi vấp:</p>
<ul>
<li><code>uint8_t</code> là số nguyên không dấu 8 bit (0 đến 255), đúng bằng một byte; <code>uint32_t</code> là 32 bit. Chip nhỏ cần biết chính xác bề rộng nên firmware dùng kiểu này thay cho <code>int</code>.</li>
<li><code>a ^ b</code> là XOR từng bit: bit nào hai số khác nhau thì kết quả là 1. <code>khac |= x</code> nghĩa là <code>khac = khac | x</code>: gom các bit 1 lại, một khi đã lên 1 thì không tụt xuống. Ví dụ: <code>0x34 ^ 0x34</code> bằng 0, còn <code>0x34 ^ 0x35</code> bằng 1.</li>
<li><code>struct</code> gộp vài trường thành một khối bộ nhớ; <code>enum</code> đặt tên cho một dãy số (OTA_OK là 0, OTA_BAD_MAGIC là 1…).</li>
<li><code>CHECK(tên, điều kiện)</code> là macro (đoạn văn bản được trình biên dịch thay vào trước khi dịch) in <code>ok</code> hoặc <code>FAIL</code> rồi đếm điểm. Đó là toàn bộ "khung kiểm thử" của lab: không cần thư viện nào.</li>
</ul>
<div class="callout warn"><p><strong>Phạm vi an toàn.</strong> Lab này chỉ làm việc với số liệu và mã trên máy tính, và phần Wokwi chỉ dùng LED nhỏ. Những kỹ thuật tấn công trong các bài 14.x được dạy để bạn phòng thủ thiết bị của chính mình; không thử trên thiết bị hay mạng của người khác. Nếu sau này đề tài của bạn đóng cắt điện lưới 220 V, chỉ làm khi có người có chuyên môn hướng dẫn, dùng relay module cách ly hoặc chỉ mô phỏng, và không bao giờ nối relay hay động cơ thẳng vào chân của vi điều khiển.</p></div>

<h3>1️⃣ Thử thách 1 — Cửa trước: mật khẩu, PIN và khoá tạm (bài 14.1)</h3>
<p>Mirai thắng không nhờ phép thuật mà nhờ danh sách mật khẩu mặc định. Bạn sửa ba hàm nhỏ chặn đúng kiểu đó:</p>
<ol>
<li><code>pass_ok</code>: chấp nhận mật khẩu quản trị khi dài ít nhất 10 ký tự và không nằm trong danh sách đen (<code>1234567890</code>, <code>password123</code>, <code>adminadmin</code>).</li>
<li><code>pin_equal</code>: so PIN 4 ký tự mà số vòng lặp luôn bằng 4 dù sai ở chữ số nào. Nếu hàm thoát sớm ở chữ số sai đầu tiên, thời gian chạy tiết lộ bạn đã đoán đúng bao nhiêu chữ số (người có thiết bị đo gần chip có thể khai thác điều đó).</li>
<li><code>lockout_ms</code>: sai dưới 3 lần thì không chờ; từ lần thứ 3 chờ 1000 ms, gấp đôi mỗi lần sai thêm, tối đa 60000 ms.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 1 (bài 14.1) — mã KHỞI ĐẦU: ba hàm còn sai. Chạy sẽ thấy ĐỎ (FAIL).</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

<span class="tok-comment">// 1a. Mật khẩu quản trị: chấp nhận khi dài &gt;= 10 ký tự VÀ không nằm trong danh sách đen.</span>
static const char *BLACKLIST[] = { "1234567890", "password123", "adminadmin" };
int pass_ok(const char *p) {
  return p[0] != '&#92;0';
}

<span class="tok-comment">// 1b. So PIN 4 ký tự. *buoc = số vòng lặp đã chạy. Thời gian phải KHÔNG phụ thuộc vị trí sai.</span>
int pin_equal(const char *a, const char *b, int *buoc) {
  *buoc = 0;
  for (int i = 0; i &lt; 4; i++) {
    (*buoc)++;
    if (a[i] != b[i]) return 0;
  }
  return 1;
}

<span class="tok-comment">// 1c. Khoá tạm (ms) sau &#96;fails&#96; lần sai liên tiếp: &lt;3 lần -&gt; 0; từ lần 3: 1000 ms, gấp đôi mỗi lần sai thêm, tối đa 60000 ms.</span>
uint32_t lockout_ms(uint8_t fails) {
  return (uint32_t)fails * 1000u;
}

<span class="tok-comment">// ---------------- bộ thử / test harness ----------------</span>
static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  int b;
  printf("== Challenge 1: front door ==&#92;n");
  CHECK("1a pass_ok(&#92;"admin&#92;") rejected",           !pass_ok("admin"));
  CHECK("1a pass_ok(&#92;"1234567890&#92;") rejected",      !pass_ok("1234567890"));
  CHECK("1a pass_ok(&#92;"password123&#92;") rejected",     !pass_ok("password123"));
  CHECK("1a pass_ok(&#92;"mua-xuan-2026&#92;") accepted",    pass_ok("mua-xuan-2026"));
  CHECK("1b pin_equal same PIN",                     pin_equal("4821", "4821", &amp;b) == 1);
  CHECK("1b wrong first digit  -&gt; 4 steps",          (pin_equal("0821", "4821", &amp;b), b == 4));
  CHECK("1b wrong last digit   -&gt; 4 steps",          (pin_equal("4820", "4821", &amp;b), b == 4));
  CHECK("1b wrong PIN returns 0",                    pin_equal("4000", "4821", &amp;b) == 0);
  CHECK("1c lockout_ms(2) == 0",                     lockout_ms(2) == 0);
  CHECK("1c lockout_ms(3) == 1000",                  lockout_ms(3) == 1000);
  CHECK("1c lockout_ms(5) == 4000",                  lockout_ms(5) == 4000);
  CHECK("1c lockout_ms(8) == 32000",                 lockout_ms(8) == 32000);
  CHECK("1c lockout_ms(9) == 60000 (cap)",           lockout_ms(9) == 60000);
  CHECK("1c lockout_ms(255) == 60000 (cap)",         lockout_ms(255) == 60000);
  (void)BLACKLIST;
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<p>Chạy mã khởi đầu bạn sẽ thấy ĐỎ như sau (đây là output thật của đúng đoạn mã trên):</p>
<div class="out">== Challenge 1: front door ==
  FAIL  1a pass_ok("admin") rejected
  FAIL  1a pass_ok("1234567890") rejected
  FAIL  1a pass_ok("password123") rejected
  ok    1a pass_ok("mua-xuan-2026") accepted
  ok    1b pin_equal same PIN
  FAIL  1b wrong first digit  -&gt; 4 steps
  ok    1b wrong last digit   -&gt; 4 steps
  ok    1b wrong PIN returns 0
  FAIL  1c lockout_ms(2) == 0
  FAIL  1c lockout_ms(3) == 1000
  FAIL  1c lockout_ms(5) == 4000
  FAIL  1c lockout_ms(8) == 32000
  FAIL  1c lockout_ms(9) == 60000 (cap)
  FAIL  1c lockout_ms(255) == 60000 (cap)
RESULT: 4/14 green</div>
<p>Chú ý dòng "wrong last digit → 4 steps" đã XANH ngay từ đầu: sai ở chữ số cuối thì vòng lặp phải chạy hết 4 lần dù thoát sớm hay không. Chỉ khi sai ở chữ số đầu mới lộ ra thoát sớm. Phép thử tốt chọn đúng ca làm lỗi lộ ra.</p>

<h3>2️⃣ Thử thách 2 — Chứng chỉ có hạn dùng và vân tay ghim (bài 14.2)</h3>
<p>Chip vừa bật nguồn mà chưa có đồng hồ thời gian thực (RTC) thì thường nghĩ giờ là năm 1970. Đem giờ đó so với chứng chỉ thì hoặc từ chối nhầm hoặc, tệ hơn, chấp nhận nhầm. Thời gian ở đây tính bằng giây từ 1/1/1970 (còn gọi là Unix time) và là số 32 bit không dấu. Quy ước riêng của lab này: nếu giờ nhỏ hơn thời điểm biên dịch firmware (<code>BUILD_TIME</code>, 1/1/2025) thì coi như đồng hồ chưa đồng bộ và không tin chứng chỉ nào.</p>
<ol>
<li><code>cert_time_ok(now, nb, na)</code>: trả 1 khi đồng hồ đã đồng bộ và <code>nb ≤ now ≤ na</code> (hai đầu đều tính); ngược lại trả 0.</li>
<li><code>pin_match(a, b)</code>: so toàn bộ 32 byte vân tay SHA-256 (mã băm của chứng chỉ) với giá trị đã ghim, thời gian không đổi. Ghim nghĩa là thiết bị chỉ tin đúng một chứng chỉ đã biết trước, không tin cả thế giới. Phân biệt: PIN, MAC, token là bí mật nên bắt buộc so hằng thời gian (rò thời gian là lộ bí mật). Vân tay chứng chỉ là dữ liệu công khai, rò thời gian ở đây ít nguy hiểm hơn nhiều; điều bắt buộc là so đủ 32 byte, vì so thiếu thì kẻ tấn công chỉ cần trùng một phần vân tay.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 2 (bài 14.2) — mã KHỞI ĐẦU: chứng chỉ và ghim còn sai. Chạy sẽ thấy ĐỎ.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

<span class="tok-comment">// Mốc "sớm nhất có thể là giờ thật": thời điểm biên dịch firmware (1/1/2025 00:00 UTC, tính bằng giây từ 1/1/1970).</span>
#define BUILD_TIME 1735689600u

<span class="tok-comment">// 2a. Chứng chỉ dùng được khi: đồng hồ đã đồng bộ (now &gt;= BUILD_TIME) VÀ nb &lt;= now &lt;= na (hai đầu đều tính).</span>
int cert_time_ok(uint32_t now, uint32_t nb, uint32_t na) {
  return now &gt;= nb || now &lt;= na;
}

<span class="tok-comment">// 2b. Ghim: so TOÀN BỘ 32 byte vân tay (SHA-256) với giá trị đã ghim, thời gian không đổi.</span>
int pin_match(const uint8_t a[32], const uint8_t b[32]) {
  return memcmp(a, b, 4) == 0;
}

static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  const uint32_t NB = 1735689600u, NA = 1767225600u;  // hiệu lực 1/1/2025 .. 1/1/2026
  uint8_t fp[32], pinned[32], other[32];
  for (int i = 0; i &lt; 32; i++) fp[i] = pinned[i] = other[i] = (uint8_t)(i * 7 + 3);
  other[31] ^= 1;  // lệch đúng một bit ở byte cuối
  printf("== Challenge 2: certificate and pin ==&#92;n");
  CHECK("2a clock at 1970 (now=0) rejected",          !cert_time_ok(0, NB, NA));
  CHECK("2a now just before build time rejected",     !cert_time_ok(BUILD_TIME - 1, NB, NA));
  CHECK("2a stale clock (Nov 2023) with a year-2000 cert rejected", !cert_time_ok(1700000000u, 946684800u, NA));
  CHECK("2a 1 June 2025 accepted",                   cert_time_ok(1748736000u, NB, NA));
  CHECK("2a exactly at not-before accepted",           cert_time_ok(NB, NB, NA));
  CHECK("2a exactly at not-after accepted",            cert_time_ok(NA, NB, NA));
  CHECK("2a one second after expiry rejected",        !cert_time_ok(NA + 1, NB, NA));
  CHECK("2b identical fingerprints match",             pin_match(fp, pinned));
  CHECK("2b last byte differs by 1 bit -&gt; no match",  !pin_match(fp, other));
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<div class="out">== Challenge 2: certificate and pin ==
  FAIL  2a clock at 1970 (now=0) rejected
  FAIL  2a now just before build time rejected
  FAIL  2a stale clock (Nov 2023) with a year-2000 cert rejected
  ok    2a 1 June 2025 accepted
  ok    2a exactly at not-before accepted
  ok    2a exactly at not-after accepted
  FAIL  2a one second after expiry rejected
  ok    2b identical fingerprints match
  FAIL  2b last byte differs by 1 bit -&gt; no match
RESULT: 4/9 green</div>
<p>Hãy để ý: có phép thử mà nếu bạn quên kiểm <code>BUILD_TIME</code> thì hàm vẫn qua được các ca dễ, và chỉ ca "đồng hồ cũ + chứng chỉ năm 2000" mới lộ ra. Kiểm thử bảo mật là chọn những ca mà quy tắc bị bỏ quên mới làm hỏng kết quả.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>||</code> thay <code>&amp;&amp;</code> (hoặc ngược lại) trong kiểm khoảng.</strong> <code>now &gt;= nb || now &lt;= na</code> đúng với MỌI giá trị now (vì mọi số hoặc lớn hơn nb hoặc nhỏ hơn na), nên chứng chỉ hết hạn vẫn được chấp nhận. Lỗi này im lặng: mọi ca thường ngày vẫn chạy "đúng". Chỉ phép thử ngoài khoảng mới bắt được.</p></div>

<h3>3️⃣ Thử thách 3 — Cổng OTA và bộ đếm eFuse không quay đầu (bài 14.3)</h3>
<p>Cập nhật qua mạng (OTA) là cánh cửa kẻ tấn công rất muốn đi qua. Cổng của bạn kiểm theo thứ tự "rẻ trước, đắt sau": dấu hiệu nhận dạng (<code>magic</code>), kích thước, phiên bản, và cuối cùng mới tới chữ ký (phép kiểm tốn nhiều thời gian và điện nhất). Bộ đếm phiên bản chống hạ cấp (anti-rollback) nằm trong eFuse: ô nhớ chỉ đổi được từ 0 sang 1, như bóng đèn đã cháy dây tóc, không hàn lại được. Phiên bản chính là SỐ BIT 1. Lưu ý: đây là MÔ HÌNH khái niệm để dạy. Trong ESP-IDF, bộ đếm <code>secure_version</code> nhỏ hơn (16 bit trên các dòng ESP32 thế hệ mới), còn con số 32 ở đây chỉ để bài tập gọn và dễ kiểm.</p>
<ol>
<li><code>ota_check</code>: sai magic → <code>OTA_BAD_MAGIC</code>; kích thước lớn hơn khe → <code>OTA_TOO_BIG</code>; phiên bản bản mới nhỏ hơn phiên bản chip → <code>OTA_ROLLBACK</code> (bằng nhau thì được); cuối cùng chữ ký sai → <code>OTA_BAD_SIG</code>.</li>
<li><code>efuse_burn_to(f, v)</code>: đốt thêm bit cho tới khi phiên bản bằng v; từ chối (trả -1, không đổi gì) nếu v nhỏ hơn hiện tại hoặc v lớn hơn 32.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 3 (bài 14.3) — mã KHỞI ĐẦU: cổng OTA và bộ đếm eFuse còn sai. Chạy sẽ thấy ĐỎ.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct { uint32_t magic; uint32_t secure_version; uint32_t size; } ota_hdr_t;
typedef enum { OTA_OK = 0, OTA_BAD_MAGIC, OTA_TOO_BIG, OTA_ROLLBACK, OTA_BAD_SIG } ota_res_t;
#define OTA_MAGIC 0x4F544131u   /* "OTA1" */

<span class="tok-comment">// 3a. Cổng OTA. Thứ tự kiểm: RẺ trước (magic, kích thước, phiên bản), ĐẮT sau (chữ ký).</span>
<span class="tok-comment">//     Phiên bản của bản mới phải &gt;= phiên bản chip (bằng nhau thì được); nhỏ hơn là hạ cấp.</span>
ota_res_t ota_check(const ota_hdr_t *h, uint32_t chip_ver, uint32_t slot_size, int sig_ok) {
  if (!sig_ok) return OTA_BAD_SIG;
  if (h-&gt;magic != OTA_MAGIC) return OTA_BAD_MAGIC;
  if (h-&gt;size &gt; slot_size) return OTA_TOO_BIG;
  if (h-&gt;secure_version &gt; chip_ver) return OTA_ROLLBACK;
  return OTA_OK;
}

<span class="tok-comment">// 3b. eFuse mô hình: 32 bit, bit chỉ đổi được 0 -&gt; 1. Phiên bản = SỐ BIT 1. efuse_version đếm bit 1.</span>
uint32_t efuse_version(const uint8_t f[4]) {
  uint32_t n = 0;
  for (int i = 0; i &lt; 4; i++) for (int k = 0; k &lt; 8; k++) n += (f[i] &gt;&gt; k) &amp; 1u;
  return n;
}
<span class="tok-comment">// efuse_burn_to(f, v): đốt thêm bit cho tới khi phiên bản = v. Trả 0 nếu được; trả -1 nếu v nhỏ hơn hiện tại hoặc v &gt; 32 (không đổi gì).</span>
int efuse_burn_to(uint8_t f[4], uint32_t v) {
  if (v &gt; 32) return -1;
  memset(f, 0, 4);
  for (uint32_t i = 0; i &lt; v; i++) f[i / 8] |= (uint8_t)(1u &lt;&lt; (i % 8));
  return 0;
}

static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  ota_hdr_t ok = { OTA_MAGIC, 3, 900000, }, old = { OTA_MAGIC, 2, 900000 }, big = { OTA_MAGIC, 3, 2000000 }, bad = { 0xDEADBEEFu, 3, 900000 };
  uint8_t f[4] = { 0, 0, 0, 0 };
  printf("== Challenge 3: OTA gate and eFuse counter ==&#92;n");
  CHECK("3a good image, chip v3 -&gt; OK",               ota_check(&amp;ok, 3, 1500000, 1) == OTA_OK);
  CHECK("3a newer image v3 on chip v2 -&gt; OK",         ota_check(&amp;ok, 2, 1500000, 1) == OTA_OK);
  CHECK("3a image v2 on chip v3 -&gt; ROLLBACK",         ota_check(&amp;old, 3, 1500000, 1) == OTA_ROLLBACK);
  CHECK("3a image bigger than slot -&gt; TOO_BIG",       ota_check(&amp;big, 3, 1500000, 1) == OTA_TOO_BIG);
  CHECK("3a bad magic + bad sig -&gt; BAD_MAGIC (cheap first)", ota_check(&amp;bad, 3, 1500000, 0) == OTA_BAD_MAGIC);
  CHECK("3a good header, bad signature -&gt; BAD_SIG",   ota_check(&amp;ok, 3, 1500000, 0) == OTA_BAD_SIG);
  CHECK("3b fresh chip: version 0",                   efuse_version(f) == 0);
  CHECK("3b burn to 5 works, version 5",              efuse_burn_to(f, 5) == 0 &amp;&amp; efuse_version(f) == 5);
  CHECK("3b burn to 3 refused, version still 5",      efuse_burn_to(f, 3) == -1 &amp;&amp; efuse_version(f) == 5);
  CHECK("3b burn to 33 refused",                      efuse_burn_to(f, 33) == -1);
  CHECK("3b burn to 9 works, version 9",              efuse_burn_to(f, 9) == 0 &amp;&amp; efuse_version(f) == 9);
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<div class="out">== Challenge 3: OTA gate and eFuse counter ==
  ok    3a good image, chip v3 -&gt; OK
  FAIL  3a newer image v3 on chip v2 -&gt; OK
  FAIL  3a image v2 on chip v3 -&gt; ROLLBACK
  ok    3a image bigger than slot -&gt; TOO_BIG
  FAIL  3a bad magic + bad sig -&gt; BAD_MAGIC (cheap first)
  ok    3a good header, bad signature -&gt; BAD_SIG
  ok    3b fresh chip: version 0
  ok    3b burn to 5 works, version 5
  FAIL  3b burn to 3 refused, version still 5
  ok    3b burn to 33 refused
  ok    3b burn to 9 works, version 9
RESULT: 7/11 green</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · rẻ</span><span class="lz-t">magic</span><span class="lz-d">Bốn byte đầu có đúng dấu hiệu "OTA1" không?</span></div>
<div class="lz-step"><span class="lz-k">2 · rẻ</span><span class="lz-t">kích thước</span><span class="lz-d">Ảnh có vừa khe OTA không?</span></div>
<div class="lz-step"><span class="lz-k">3 · rẻ</span><span class="lz-t">phiên bản</span><span class="lz-d">Có nhỏ hơn bộ đếm eFuse của chip (hạ cấp) không?</span></div>
<div class="lz-step"><span class="lz-k">4 · đắt</span><span class="lz-t">chữ ký</span><span class="lz-d">Chỉ kiểm khi ba cửa trên đã qua: tiết kiệm điện và thời gian.</span></div>
</div>

<h3>4️⃣ Thử thách 4 — Nhật ký sự cố và chính sách reset (bài 14.4)</h3>
<p>Thiết bị ngoài hiện trường bị mất điện bất cứ lúc nào, kể cả đúng lúc đang ghi nhật ký xuống flash. Bản ghi dở dang trông như thật nhưng dữ liệu rác. Cách chống: mỗi bản ghi có một mã kiểm (CRC-8, có sẵn trong mã) tính trên 7 byte đầu, và khi đọc lại phải bỏ qua mọi bản ghi sai mã kiểm. Nhật ký là một vòng 4 ô, ghi quay vòng để không mòn một ô.</p>
<ol>
<li><code>newest_valid</code>: trả chỉ số ô có bản ghi hợp lệ mới nhất (seq lớn nhất; hợp lệ là seq khác <code>0xFFFFFFFF</code> và CRC khớp); không có thì trả -1.</li>
<li><code>next_slot</code>: ô để ghi tiếp là ô ngay sau ô hợp lệ mới nhất, quay vòng; chưa có bản ghi nào thì ô 0.</li>
<li><code>decide</code>: trong 5 lần reset gần nhất, bất thường là BROWNOUT, WDT hoặc PANIC. Từ 4 lần bất thường trở lên chọn SAFE_MODE; ngược lại từ 3 lần BROWNOUT trở lên chọn LOW_POWER; còn lại NORMAL.</li>
</ol>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 4 (bài 14.4) — mã KHỞI ĐẦU: nhật ký sự cố và chính sách reset còn sai. Chạy sẽ thấy ĐỎ.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

#define SLOTS 4
typedef struct { uint32_t seq; uint8_t reason; uint8_t pad[2]; uint8_t crc; } rec_t;  // 8 byte; seq = 0xFFFFFFFF nghĩa là ô trống
typedef enum { RR_POWERON, RR_SW, RR_BROWNOUT, RR_WDT, RR_PANIC } reason_t;
typedef enum { ACT_NORMAL, ACT_LOW_POWER, ACT_SAFE_MODE } action_t;

<span class="tok-comment">// CRC-8 (đa thức 0x07) của n byte — có sẵn, không cần sửa.</span>
static uint8_t crc8(const uint8_t *p, int n) {
  uint8_t c = 0;
  for (int i = 0; i &lt; n; i++) { c ^= p[i]; for (int k = 0; k &lt; 8; k++) c = (uint8_t)((c &amp; 0x80) ? (c &lt;&lt; 1) ^ 0x07 : (c &lt;&lt; 1)); }
  return c;
}
static void make_rec(rec_t *r, uint32_t seq, uint8_t reason) {
  memset(r, 0, sizeof *r); r-&gt;seq = seq; r-&gt;reason = reason;
  r-&gt;crc = crc8((const uint8_t *)r, 7);
}

<span class="tok-comment">// 4a. Chỉ số ô có bản ghi HỢP LỆ mới nhất (seq lớn nhất). Hợp lệ = seq != 0xFFFFFFFF VÀ crc khớp. Không có -&gt; -1.</span>
int newest_valid(const rec_t s[SLOTS]) {
  int best = -1;
  for (int i = 0; i &lt; SLOTS; i++) {
    if (s[i].seq == 0xFFFFFFFFu) continue;
    if (best &lt; 0 || s[i].seq &gt; s[best].seq) best = i;
  }
  return best;
}

<span class="tok-comment">// 4b. Ô để ghi tiếp: ngay sau ô hợp lệ mới nhất, quay vòng; nếu chưa có bản ghi hợp lệ thì ô 0.</span>
int next_slot(const rec_t s[SLOTS]) {
  (void)s; return 0;
}

<span class="tok-comment">// 4c. Chính sách theo 5 lần reset gần nhất (hist[0] = mới nhất, n &lt;= 5):</span>
<span class="tok-comment">//     bất thường = BROWNOUT, WDT hoặc PANIC. Có &gt;= 4 lần bất thường -&gt; SAFE_MODE; ngược lại có &gt;= 3 lần BROWNOUT -&gt; LOW_POWER; ngược lại NORMAL.</span>
action_t decide(const reason_t *hist, int n) {
  int brown = 0, bt = 0;
  for (int i = 0; i &lt; n &amp;&amp; i &lt; 5; i++) {
    if (hist[i] == RR_BROWNOUT) brown++;
    if (hist[i] == RR_BROWNOUT || hist[i] == RR_WDT || hist[i] == RR_PANIC) bt++;
  }
  (void)bt;
  if (brown &gt;= 3) return ACT_LOW_POWER;
  return ACT_NORMAL;
}

static int tong = 0, xanh = 0;
#define CHECK(ten, cond) do { tong++; if (cond) { xanh++; printf("  ok    %s&#92;n", ten); } else printf("  FAIL  %s&#92;n", ten); } while (0)

int main(void) {
  rec_t s[SLOTS];
  printf("== Challenge 4: crash log and reset policy ==&#92;n");
  memset(s, 0xFF, sizeof s);
  CHECK("4a empty log -&gt; -1",                          newest_valid(s) == -1);
  CHECK("4b empty log -&gt; next slot 0",                 next_slot(s) == 0);
  make_rec(&amp;s[0], 1, RR_WDT); make_rec(&amp;s[1], 2, RR_BROWNOUT); make_rec(&amp;s[2], 3, RR_WDT);
  CHECK("4a three records -&gt; newest in slot 2",        newest_valid(s) == 2);
  CHECK("4b three records -&gt; next slot 3",             next_slot(s) == 3);
  make_rec(&amp;s[3], 4, RR_PANIC);
  s[3].reason = RR_SW;  // mô phỏng ghi dở: dữ liệu đổi mà crc cũ
  CHECK("4a torn newest (seq 4) skipped -&gt; slot 2",    newest_valid(s) == 2);
  make_rec(&amp;s[3], 4, RR_PANIC); make_rec(&amp;s[0], 5, RR_WDT);
  CHECK("4a after wrap newest is slot 0 (seq 5)",      newest_valid(s) == 0);
  CHECK("4b after wrap next slot is 1",                next_slot(s) == 1);
  reason_t h1[] = { RR_POWERON };
  reason_t h2[] = { RR_BROWNOUT, RR_BROWNOUT, RR_BROWNOUT, RR_POWERON };
  reason_t h3[] = { RR_BROWNOUT, RR_WDT, RR_PANIC, RR_BROWNOUT, RR_POWERON };
  reason_t h4[] = { RR_BROWNOUT, RR_SW, RR_BROWNOUT, RR_SW, RR_BROWNOUT };
  CHECK("4c first power-on -&gt; NORMAL",                 decide(h1, 1) == ACT_NORMAL);
  CHECK("4c 3 brown-outs -&gt; LOW_POWER",                decide(h2, 4) == ACT_LOW_POWER);
  CHECK("4c 4 abnormal of 5 -&gt; SAFE_MODE",             decide(h3, 5) == ACT_SAFE_MODE);
  CHECK("4c brown-outs mixed with soft resets -&gt; LOW_POWER", decide(h4, 5) == ACT_LOW_POWER);
  printf("RESULT: %d/%d green&#92;n", xanh, tong);
  return xanh == tong ? 0 : 1;
}</code></pre>
<div class="out">== Challenge 4: crash log and reset policy ==
  ok    4a empty log -&gt; -1
  ok    4b empty log -&gt; next slot 0
  ok    4a three records -&gt; newest in slot 2
  FAIL  4b three records -&gt; next slot 3
  FAIL  4a torn newest (seq 4) skipped -&gt; slot 2
  ok    4a after wrap newest is slot 0 (seq 5)
  FAIL  4b after wrap next slot is 1
  ok    4c first power-on -&gt; NORMAL
  ok    4c 3 brown-outs -&gt; LOW_POWER
  FAIL  4c 4 abnormal of 5 -&gt; SAFE_MODE
  ok    4c brown-outs mixed with soft resets -&gt; LOW_POWER
RESULT: 7/11 green</div>

<h3>5️⃣ Thử thách 5 — Cổng nhận log của backend: đừng tin gì từ thiết bị (bài 13.2 + 14.1)</h3>
<p>Backend Node.js của bạn nhận log từ thiết bị. Thiết bị có thể bị chiếm, có thể bị giả, hay đơn giản là gửi rác. Hàm <code>accept(raw, state, nowMs)</code> phải kiểm lần lượt: quá 200 byte (<code>too_big</code>), không phải JSON (<code>bad_json</code>), sai trường hoặc sai kiểu (<code>bad_field</code>), thiết bị chưa đăng ký (<code>unknown_device</code>), tin lặp hoặc cũ theo cặp (boot, seq) (<code>replay</code>), và quá 5 tin được nhận trong 10 giây gần nhất (<code>rate_limited</code>). Chỉ khi tin được chấp nhận mới cập nhật <code>state</code>. Thế nào là "đúng trường" (<code>bad_field</code>): tin phải là một đối tượng JSON; <code>dev</code> là chuỗi; <code>boot</code> và <code>seq</code> là số nguyên từ 0 đến 2³²−1 (4294967295); <code>level</code> thuộc <code>LEVELS</code> (<code>info</code>, <code>warn</code>, <code>error</code>); <code>msg</code> là chuỗi dài tối đa 80 ký tự. Thiếu trường hay sai một điều nào ở trên là <code>bad_field</code>. Cặp (boot, seq) nghĩa là: <code>boot</code> tăng mỗi lần thiết bị khởi động lại, <code>seq</code> tăng theo từng tin, nên sau khi reset seq về 0 vẫn hợp lệ nếu boot đã lớn hơn.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Thử thách 5 (bài 13.2 + 14.1) — mã KHỞI ĐẦU: cổng nhận log của backend Node.js chưa kiểm gì. Chạy sẽ thấy ĐỎ.</span>
<span class="tok-comment">// Chạy: node 05-khoi-dau.mjs  (không cần cài gì, không dùng mạng)</span>

const REGISTRY = new Set(['dev-001', 'dev-002']);  // thiết bị đã đăng ký
const MAX_BYTES = 200, RATE_MAX = 5, RATE_WINDOW_MS = 10000;
const LEVELS = new Set(['info', 'warn', 'error']);

<span class="tok-comment">// accept(raw, state, nowMs) -&gt; { ok: true } hoặc { ok: false, reason }. Thứ tự kiểm (mỗi bước dừng ngay khi sai):</span>
<span class="tok-comment">//   1 too_big (hơn 200 byte)  2 bad_json  3 bad_field (dev, boot, seq, level, msg sai kiểu/khoảng)  4 unknown_device</span>
<span class="tok-comment">//   5 replay (boot, seq) không lớn hơn bản đã nhận  6 rate_limited (đã nhận 5 tin trong 10 s gần nhất)</span>
<span class="tok-comment">// state chỉ được thay đổi khi tin được CHẤP NHẬN.</span>
export function accept(raw, state, nowMs) {
  try { JSON.parse(raw); } catch { return { ok: false, reason: 'bad_json' }; }
  return { ok: true };
}

<span class="tok-comment">// ---------------- bộ thử / test harness ----------------</span>
let tong = 0, xanh = 0;
function check(ten, got, want) {
  tong++; const dung = got.ok === want.ok &amp;&amp; got.reason === want.reason;
  if (dung) xanh++;
  console.log(&#96;  &#36;{dung ? 'ok  ' : 'FAIL'}  &#36;{ten}&#36;{dung ? '' : '  (got ' + JSON.stringify(got) + ')'}&#96;);
}
const msg = (o) =&gt; JSON.stringify({ dev: 'dev-001', boot: 1, seq: 1, level: 'info', msg: 'boot ok', ...o });
console.log('== Challenge 5: the backend log gate ==');
const st = {};
check('first good message',                  accept(msg({}), st, 0),                            { ok: true });
check('same (boot, seq) again = replay',     accept(msg({}), st, 100),                          { ok: false, reason: 'replay' });
check('older seq = replay',                  accept(msg({ seq: 0 }), st, 200),                  { ok: false, reason: 'replay' });
check('newer seq accepted',                  accept(msg({ seq: 2 }), st, 300),                  { ok: true });
check('device rebooted: boot 2, seq 0 ok',   accept(msg({ boot: 2, seq: 0 }), st, 400),         { ok: true });
check('old boot number = replay',            accept(msg({ boot: 1, seq: 99 }), st, 500),        { ok: false, reason: 'replay' });
check('unknown device rejected',             accept(msg({ dev: 'dev-999' }), st, 600),          { ok: false, reason: 'unknown_device' });
check('oversized (300 bytes) rejected',      accept(msg({ msg: 'x'.repeat(300) }), st, 700),    { ok: false, reason: 'too_big' });
check('not JSON rejected',                   accept('{"dev":"dev-001",', st, 800),              { ok: false, reason: 'bad_json' });
check('bad level rejected',                  accept(msg({ seq: 3, level: 'debug' }), st, 900),  { ok: false, reason: 'bad_field' });
check('msg longer than 80 chars rejected',   accept(msg({ seq: 3, msg: 'y'.repeat(81) }), st, 950), { ok: false, reason: 'bad_field' });
const st2 = {};
for (let i = 0; i &lt; 5; i++) accept(msg({ seq: i }), st2, i * 1000);
check('6th message within 10 s rate-limited', accept(msg({ seq: 5 }), st2, 5000),              { ok: false, reason: 'rate_limited' });
check('still limited 1 ms later (rejects add nothing)',   accept(msg({ seq: 5 }), st2, 5001),              { ok: false, reason: 'rate_limited' });
check('after the window it is accepted again', accept(msg({ seq: 5 }), st2, 10001),            { ok: true });
console.log(&#96;RESULT: &#36;{xanh}/&#36;{tong} green&#96;);
process.exitCode = xanh === tong ? 0 : 1;</code></pre>
<div class="out">== Challenge 5: the backend log gate ==
  ok    first good message
  FAIL  same (boot, seq) again = replay  (got {"ok":true})
  FAIL  older seq = replay  (got {"ok":true})
  ok    newer seq accepted
  ok    device rebooted: boot 2, seq 0 ok
  FAIL  old boot number = replay  (got {"ok":true})
  FAIL  unknown device rejected  (got {"ok":true})
  FAIL  oversized (300 bytes) rejected  (got {"ok":true})
  ok    not JSON rejected
  FAIL  bad level rejected  (got {"ok":true})
  FAIL  msg longer than 80 chars rejected  (got {"ok":true})
  FAIL  6th message within 10 s rate-limited  (got {"ok":true})
  FAIL  still limited 1 ms later (rejects add nothing)  (got {"ok":true})
  ok    after the window it is accepted again
RESULT: 5/14 green</div>
<p>Lưu ý: mã khởi đầu chỉ biết phân tích JSON; mọi lỗi còn lại lọt qua. Đây là hình ảnh thật của một backend "chạy được" nhưng tin tuyệt đối vào thiết bị.</p>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Tự làm trước ít nhất 10 phút cho mỗi thử thách. Kẹt mới đọc bậc 1, vẫn kẹt mới sang bậc 2, rồi bậc 3 (gần lời giải nhất).</p>
<ul>
<li><strong>Thử thách 1.</strong> Bậc 1: đọc tên từng dòng FAIL, chúng là đặc tả. Bậc 2: <code>pin_equal</code> hãy bỏ lệnh <code>return</code> giữa vòng lặp và gom sai khác vào một biến bằng <code>|=</code>. Bậc 3: <code>lockout_ms</code> dùng dịch bit <code>1000u &lt;&lt; s</code> với <code>s = fails - 3</code>, chặn s tối đa 6, rồi so với trần 60000.</li>
<li><strong>Thử thách 2.</strong> Bậc 1: viết ra giấy khoảng hợp lệ bằng lời rồi dịch thành điều kiện. Bậc 2: "và" là <code>&amp;&amp;</code>; đồng hồ nhỏ hơn <code>BUILD_TIME</code> thì dừng sớm. Bậc 3: ghim là vòng <code>for</code> 32 lần gom <code>a[i] ^ b[i]</code> bằng <code>|=</code> rồi kiểm bằng 0.</li>
<li><strong>Thử thách 3.</strong> Bậc 1: sắp lại thứ tự các dòng <code>if</code> theo "rẻ trước". Bậc 2: hạ cấp là phiên bản bản mới <em>nhỏ hơn</em> bộ đếm chip. Bậc 3: <code>efuse_burn_to</code> không được <code>memset</code> về 0; chỉ đặt bit bằng <code>|=</code> và từ chối khi v nhỏ hơn <code>efuse_version(f)</code>.</li>
<li><strong>Thử thách 4.</strong> Bậc 1: bản ghi dở dang là bản ghi mà CRC tính lại không bằng CRC lưu. Bậc 2: trong <code>newest_valid</code>, thêm một dòng <code>continue</code> cho bản ghi sai CRC bằng <code>crc8((const uint8_t *)&amp;s[i], 7)</code>. Bậc 3: thứ tự trong <code>decide</code> là SAFE_MODE trước, LOW_POWER sau.</li>
<li><strong>Thử thách 5.</strong> Bậc 1: kiểm theo đúng thứ tự đề bài, mỗi lỗi một <code>return</code>. Bậc 2: <code>Number.isInteger(x)</code> kiểm số nguyên (rồi so với 0 và 4294967295); <code>Buffer.byteLength(raw)</code> đếm byte (khác độ dài chuỗi với chữ có dấu); lấy <code>state[m.dev]</code> hoặc trạng thái rỗng. Bậc 3: giữ mảng <code>times</code> của các lần được nhận, lọc những lần còn trong 10 giây, và chỉ ghi vào <code>state</code> ở cuối hàm.</li>
</ul>

<h3>📊 Rubric chấm điểm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Thử thách 1 — cửa trước</td><td>2</td><td>Dòng cuối in <code>RESULT: 14/14 green</code>; <code>pin_equal</code> không thoát sớm</td></tr>
<tr><td>Thử thách 2 — chứng chỉ, ghim</td><td>1,5</td><td><code>RESULT: 9/9 green</code>; giải thích được vì sao cần mốc <code>BUILD_TIME</code></td></tr>
<tr><td>Thử thách 3 — OTA, eFuse</td><td>2</td><td><code>RESULT: 11/11 green</code>; thứ tự kiểm "rẻ trước, đắt sau" đúng</td></tr>
<tr><td>Thử thách 4 — nhật ký, chính sách</td><td>2</td><td><code>RESULT: 11/11 green</code>; bản ghi dở dang bị bỏ qua</td></tr>
<tr><td>Thử thách 5 — cổng backend</td><td>1,5</td><td><code>RESULT: 14/14 green</code>; tin bị từ chối không làm đổi <code>state</code></td></tr>
<tr><td>Giải thích</td><td>1</td><td>Mỗi thử thách có 2–3 câu tiếng Việt của bạn: lỗi gì, kẻ xấu hoặc sự cố nào khai thác nó</td></tr>
</tbody></table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây chỉ in các hàm đã sửa (phần kiểm thử giữ nguyên như mã khởi đầu). Sau mỗi lời giải là output thật khi chạy toàn bộ tệp.</p>
<h4>Lời giải 1 — mật khẩu, PIN, khoá tạm</h4>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 1 (bài 14.1) — LỜI GIẢI tham khảo: cùng bộ thử, ba hàm đã sửa.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

static const char *BLACKLIST[] = { "1234567890", "password123", "adminadmin" };
int pass_ok(const char *p) {
  if (strlen(p) &lt; 10) return 0;
  for (unsigned i = 0; i &lt; sizeof BLACKLIST / sizeof BLACKLIST[0]; i++)
    if (strcmp(p, BLACKLIST[i]) == 0) return 0;
  return 1;
}

int pin_equal(const char *a, const char *b, int *buoc) {
  uint8_t khac = 0;  // gom mọi chỗ khác nhau bằng XOR rồi OR; không bao giờ thoát sớm
  *buoc = 0;
  for (int i = 0; i &lt; 4; i++) {
    (*buoc)++;
    khac |= (uint8_t)(a[i] ^ b[i]);
  }
  return khac == 0;
}

uint32_t lockout_ms(uint8_t fails) {
  if (fails &lt; 3) return 0;
  uint8_t s = (uint8_t)(fails - 3);
  if (s &gt; 6) s = 6;  // 1000 &lt;&lt; 6 = 64000 &gt; 60000 nên đã chạm trần; chặn dịch bit để khỏi tràn
  uint32_t d = 1000u &lt;&lt; s;
  return d &gt; 60000u ? 60000u : d;
}</code></pre>
<div class="out">== Challenge 1: front door ==
  ok    1a pass_ok("admin") rejected
  ok    1a pass_ok("1234567890") rejected
  ok    1a pass_ok("password123") rejected
  ok    1a pass_ok("mua-xuan-2026") accepted
  ok    1b pin_equal same PIN
  ok    1b wrong first digit  -&gt; 4 steps
  ok    1b wrong last digit   -&gt; 4 steps
  ok    1b wrong PIN returns 0
  ok    1c lockout_ms(2) == 0
  ok    1c lockout_ms(3) == 1000
  ok    1c lockout_ms(5) == 4000
  ok    1c lockout_ms(8) == 32000
  ok    1c lockout_ms(9) == 60000 (cap)
  ok    1c lockout_ms(255) == 60000 (cap)
RESULT: 14/14 green</div>
<p>Ý chính: <code>pin_equal</code> không có <code>return</code> sớm, mọi sai khác gom bằng XOR rồi OR, nên số vòng luôn là 4. <code>lockout_ms</code> chặn độ dịch ở 6 vì <code>1000 &lt;&lt; 6 = 64000</code> đã vượt trần; không chặn thì <code>fails</code> lớn làm dịch bit quá bề rộng của kiểu 32 bit, kết quả không còn xác định.</p>
<div class="callout ok"><p><strong>Bên trong chip.</strong> Trên Arduino UNO (ATmega328P chạy 16 MHz), một chu kỳ xung nhịp dài 1/16.000.000 giây = 62,5 ns. Mỗi vòng lặp thêm là thêm vài chu kỳ như thế. Hàm so sánh thoát sớm khiến thời gian chạy phụ thuộc số chữ số đúng; hàm gom XOR luôn chạy cùng một đường lệnh. Trong CPU, XOR là một phép của khối tính toán số học và logic (ALU) trên thanh ghi, không có nhánh nhảy nào phụ thuộc dữ liệu bí mật.</p></div>
<h4>Lời giải 2 — chứng chỉ và ghim</h4>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 2 (bài 14.2) — LỜI GIẢI tham khảo.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

<span class="tok-comment">// Mốc "sớm nhất có thể là giờ thật": thời điểm biên dịch firmware (1/1/2025 00:00 UTC, tính bằng giây từ 1/1/1970).</span>
#define BUILD_TIME 1735689600u

<span class="tok-comment">// 2a. Chứng chỉ dùng được khi: đồng hồ đã đồng bộ (now &gt;= BUILD_TIME) VÀ nb &lt;= now &lt;= na (hai đầu đều tính).</span>
int cert_time_ok(uint32_t now, uint32_t nb, uint32_t na) {
  if (now &lt; BUILD_TIME) return 0;  // đồng hồ chưa đồng bộ (vừa bật nguồn thường là 1970): không tin
  return now &gt;= nb &amp;&amp; now &lt;= na;
}

<span class="tok-comment">// 2b. Ghim: so TOÀN BỘ 32 byte vân tay (SHA-256) với giá trị đã ghim, thời gian không đổi.</span>
int pin_match(const uint8_t a[32], const uint8_t b[32]) {
  uint8_t khac = 0;
  for (int i = 0; i &lt; 32; i++) khac |= (uint8_t)(a[i] ^ b[i]);
  return khac == 0;
}</code></pre>
<div class="out">== Challenge 2: certificate and pin ==
  ok    2a clock at 1970 (now=0) rejected
  ok    2a now just before build time rejected
  ok    2a stale clock (Nov 2023) with a year-2000 cert rejected
  ok    2a 1 June 2025 accepted
  ok    2a exactly at not-before accepted
  ok    2a exactly at not-after accepted
  ok    2a one second after expiry rejected
  ok    2b identical fingerprints match
  ok    2b last byte differs by 1 bit -&gt; no match
RESULT: 9/9 green</div>
<p>Ý chính: giờ sai là một đầu vào không đáng tin, nên phải kiểm nó trước khi dùng để tin thứ khác. Ghim so cả 32 byte; so 4 byte đầu nghĩa là kẻ tấn công chỉ cần tạo được chứng chỉ có 32 bit đầu của vân tay trùng, việc tính toán nhẹ hơn rất nhiều so với trùng cả 256 bit.</p>
<h4>Lời giải 3 — cổng OTA và eFuse</h4>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 3 (bài 14.3) — LỜI GIẢI tham khảo.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

typedef struct { uint32_t magic; uint32_t secure_version; uint32_t size; } ota_hdr_t;
typedef enum { OTA_OK = 0, OTA_BAD_MAGIC, OTA_TOO_BIG, OTA_ROLLBACK, OTA_BAD_SIG } ota_res_t;
#define OTA_MAGIC 0x4F544131u   /* "OTA1" */

<span class="tok-comment">// 3a. Cổng OTA. Thứ tự kiểm: RẺ trước (magic, kích thước, phiên bản), ĐẮT sau (chữ ký).</span>
<span class="tok-comment">//     Phiên bản của bản mới phải &gt;= phiên bản chip (bằng nhau thì được); nhỏ hơn là hạ cấp.</span>
ota_res_t ota_check(const ota_hdr_t *h, uint32_t chip_ver, uint32_t slot_size, int sig_ok) {
  if (h-&gt;magic != OTA_MAGIC) return OTA_BAD_MAGIC;
  if (h-&gt;size &gt; slot_size) return OTA_TOO_BIG;
  if (h-&gt;secure_version &lt; chip_ver) return OTA_ROLLBACK;
  if (!sig_ok) return OTA_BAD_SIG;
  return OTA_OK;
}

<span class="tok-comment">// 3b. eFuse mô hình: 32 bit, bit chỉ đổi được 0 -&gt; 1. Phiên bản = SỐ BIT 1. efuse_version đếm bit 1.</span>
uint32_t efuse_version(const uint8_t f[4]) {
  uint32_t n = 0;
  for (int i = 0; i &lt; 4; i++) for (int k = 0; k &lt; 8; k++) n += (f[i] &gt;&gt; k) &amp; 1u;
  return n;
}
<span class="tok-comment">// efuse_burn_to(f, v): đốt thêm bit cho tới khi phiên bản = v. Trả 0 nếu được; trả -1 nếu v nhỏ hơn hiện tại hoặc v &gt; 32 (không đổi gì).</span>
int efuse_burn_to(uint8_t f[4], uint32_t v) {
  if (v &gt; 32 || v &lt; efuse_version(f)) return -1;
  for (uint32_t i = 0; i &lt; v; i++) f[i / 8] |= (uint8_t)(1u &lt;&lt; (i % 8));  // chỉ đặt bit, không bao giờ xoá
  return 0;
}</code></pre>
<div class="out">== Challenge 3: OTA gate and eFuse counter ==
  ok    3a good image, chip v3 -&gt; OK
  ok    3a newer image v3 on chip v2 -&gt; OK
  ok    3a image v2 on chip v3 -&gt; ROLLBACK
  ok    3a image bigger than slot -&gt; TOO_BIG
  ok    3a bad magic + bad sig -&gt; BAD_MAGIC (cheap first)
  ok    3a good header, bad signature -&gt; BAD_SIG
  ok    3b fresh chip: version 0
  ok    3b burn to 5 works, version 5
  ok    3b burn to 3 refused, version still 5
  ok    3b burn to 33 refused
  ok    3b burn to 9 works, version 9
RESULT: 11/11 green</div>
<p>Ý chính: chữ ký đứng cuối vì kiểm chữ ký tốn nhiều thời gian và điện nhất; thiết bị chạy pin sẽ bị kẻ xấu làm cạn pin bằng cách gửi ảnh rác nếu kiểm chữ ký trước. Bộ đếm eFuse chỉ đặt bit (<code>|=</code>), không bao giờ xoá, đúng bản chất ô nhớ chỉ ghi một chiều.</p>
<h4>Lời giải 4 — nhật ký và chính sách reset</h4>
<pre><code class="language-c"><span class="tok-comment">// Thử thách 4 (bài 14.4) — LỜI GIẢI tham khảo.</span>
#include &lt;stdio.h&gt;
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

#define SLOTS 4
typedef struct { uint32_t seq; uint8_t reason; uint8_t pad[2]; uint8_t crc; } rec_t;  // 8 byte; seq = 0xFFFFFFFF nghĩa là ô trống
typedef enum { RR_POWERON, RR_SW, RR_BROWNOUT, RR_WDT, RR_PANIC } reason_t;
typedef enum { ACT_NORMAL, ACT_LOW_POWER, ACT_SAFE_MODE } action_t;

<span class="tok-comment">// CRC-8 (đa thức 0x07) của n byte — có sẵn, không cần sửa.</span>
static uint8_t crc8(const uint8_t *p, int n) {
  uint8_t c = 0;
  for (int i = 0; i &lt; n; i++) { c ^= p[i]; for (int k = 0; k &lt; 8; k++) c = (uint8_t)((c &amp; 0x80) ? (c &lt;&lt; 1) ^ 0x07 : (c &lt;&lt; 1)); }
  return c;
}
static void make_rec(rec_t *r, uint32_t seq, uint8_t reason) {
  memset(r, 0, sizeof *r); r-&gt;seq = seq; r-&gt;reason = reason;
  r-&gt;crc = crc8((const uint8_t *)r, 7);
}

<span class="tok-comment">// 4a. Chỉ số ô có bản ghi HỢP LỆ mới nhất (seq lớn nhất). Hợp lệ = seq != 0xFFFFFFFF VÀ crc khớp. Không có -&gt; -1.</span>
int newest_valid(const rec_t s[SLOTS]) {
  int best = -1;
  for (int i = 0; i &lt; SLOTS; i++) {
    if (s[i].seq == 0xFFFFFFFFu) continue;
    if (crc8((const uint8_t *)&amp;s[i], 7) != s[i].crc) continue;  // bản ghi dở dang (mất điện giữa chừng) bị bỏ
    if (best &lt; 0 || s[i].seq &gt; s[best].seq) best = i;
  }
  return best;
}

<span class="tok-comment">// 4b. Ô để ghi tiếp: ngay sau ô hợp lệ mới nhất, quay vòng; nếu chưa có bản ghi hợp lệ thì ô 0.</span>
int next_slot(const rec_t s[SLOTS]) {
  int b = newest_valid(s);
  return b &lt; 0 ? 0 : (b + 1) % SLOTS;
}

<span class="tok-comment">// 4c. Chính sách theo 5 lần reset gần nhất (hist[0] = mới nhất, n &lt;= 5):</span>
<span class="tok-comment">//     bất thường = BROWNOUT, WDT hoặc PANIC. Có &gt;= 4 lần bất thường -&gt; SAFE_MODE; ngược lại có &gt;= 3 lần BROWNOUT -&gt; LOW_POWER; ngược lại NORMAL.</span>
action_t decide(const reason_t *hist, int n) {
  int brown = 0, bt = 0;
  for (int i = 0; i &lt; n &amp;&amp; i &lt; 5; i++) {
    if (hist[i] == RR_BROWNOUT) brown++;
    if (hist[i] == RR_BROWNOUT || hist[i] == RR_WDT || hist[i] == RR_PANIC) bt++;
  }
  if (bt &gt;= 4) return ACT_SAFE_MODE;
  if (brown &gt;= 3) return ACT_LOW_POWER;
  return ACT_NORMAL;
}</code></pre>
<div class="out">== Challenge 4: crash log and reset policy ==
  ok    4a empty log -&gt; -1
  ok    4b empty log -&gt; next slot 0
  ok    4a three records -&gt; newest in slot 2
  ok    4b three records -&gt; next slot 3
  ok    4a torn newest (seq 4) skipped -&gt; slot 2
  ok    4a after wrap newest is slot 0 (seq 5)
  ok    4b after wrap next slot is 1
  ok    4c first power-on -&gt; NORMAL
  ok    4c 3 brown-outs -&gt; LOW_POWER
  ok    4c 4 abnormal of 5 -&gt; SAFE_MODE
  ok    4c brown-outs mixed with soft resets -&gt; LOW_POWER
RESULT: 11/11 green</div>
<p>Ý chính: không có CRC thì bản ghi dở dang (mất điện giữa chừng) sẽ bị tin là "mới nhất" và làm lệch cả chính sách phía sau. Ghi quay vòng bảo đảm mỗi ô bị xoá ít hơn nhiều so với ghi mãi một ô.</p>
<h4>Lời giải 5 — cổng nhận log của backend</h4>
<pre><code class="language-javascript"><span class="tok-comment">// Thử thách 5 — LỜI GIẢI tham khảo.</span>
<span class="tok-comment">// Chạy: node 05b-loi-giai.mjs  (không cần cài gì, không dùng mạng)</span>

const REGISTRY = new Set(['dev-001', 'dev-002']);  // thiết bị đã đăng ký
const MAX_BYTES = 200, RATE_MAX = 5, RATE_WINDOW_MS = 10000;
const LEVELS = new Set(['info', 'warn', 'error']);

<span class="tok-comment">// accept(raw, state, nowMs) -&gt; { ok: true } hoặc { ok: false, reason }. Thứ tự kiểm (mỗi bước dừng ngay khi sai):</span>
<span class="tok-comment">//   1 too_big (hơn 200 byte)  2 bad_json  3 bad_field (dev, boot, seq, level, msg sai kiểu/khoảng)  4 unknown_device</span>
<span class="tok-comment">//   5 replay (boot, seq) không lớn hơn bản đã nhận  6 rate_limited (đã nhận 5 tin trong 10 s gần nhất)</span>
<span class="tok-comment">// state chỉ được thay đổi khi tin được CHẤP NHẬN.</span>
export function accept(raw, state, nowMs) {
  if (Buffer.byteLength(raw) &gt; MAX_BYTES) return { ok: false, reason: 'too_big' };
  let m; try { m = JSON.parse(raw); } catch { return { ok: false, reason: 'bad_json' }; }
  const uint = (x) =&gt; Number.isInteger(x) &amp;&amp; x &gt;= 0 &amp;&amp; x &lt;= 4294967295;
  if (typeof m !== 'object' || m === null || typeof m.dev !== 'string' || !uint(m.boot) || !uint(m.seq)
      || !LEVELS.has(m.level) || typeof m.msg !== 'string' || m.msg.length &gt; 80) return { ok: false, reason: 'bad_field' };
  if (!REGISTRY.has(m.dev)) return { ok: false, reason: 'unknown_device' };
  const s = state[m.dev] ?? { boot: -1, seq: -1, times: [] };
  if (m.boot &lt; s.boot || (m.boot === s.boot &amp;&amp; m.seq &lt;= s.seq)) return { ok: false, reason: 'replay' };
  const recent = s.times.filter((t) =&gt; nowMs - t &lt; RATE_WINDOW_MS);
  if (recent.length &gt;= RATE_MAX) return { ok: false, reason: 'rate_limited' };
  state[m.dev] = { boot: m.boot, seq: m.seq, times: [...recent, nowMs] };  // cập nhật chỉ khi chấp nhận
  return { ok: true };
}</code></pre>
<div class="out">== Challenge 5: the backend log gate ==
  ok    first good message
  ok    same (boot, seq) again = replay
  ok    older seq = replay
  ok    newer seq accepted
  ok    device rebooted: boot 2, seq 0 ok
  ok    old boot number = replay
  ok    unknown device rejected
  ok    oversized (300 bytes) rejected
  ok    not JSON rejected
  ok    bad level rejected
  ok    msg longer than 80 chars rejected
  ok    6th message within 10 s rate-limited
  ok    still limited 1 ms later (rejects add nothing)
  ok    after the window it is accepted again
RESULT: 14/14 green</div>
<p>Ý chính: thứ tự kiểm đi từ rẻ tới đắt và từ "hình thức" tới "ngữ nghĩa"; trạng thái chỉ đổi khi chấp nhận, nên kẻ gửi rác không làm hỏng sổ sách của thiết bị thật. Danh sách thiết bị đăng ký và giới hạn tốc độ là hai lớp chặn thiết bị bị chiếm gửi bão log.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hình thức</span><span class="lz-t">cỡ → JSON → trường</span><span class="lz-d">Rẻ nhất, loại ngay rác và tin quá khổ.</span></div>
<div class="lz-step"><span class="lz-k">Danh tính</span><span class="lz-t">thiết bị có đăng ký?</span><span class="lz-d">Tin từ thiết bị lạ không được động vào sổ sách.</span></div>
<div class="lz-step"><span class="lz-k">Ngữ cảnh</span><span class="lz-t">tin lặp / cũ?</span><span class="lz-d">(boot, seq) phải tăng: chặn phát lại tin cũ.</span></div>
<div class="lz-step"><span class="lz-k">Tốc độ</span><span class="lz-t">quá 5 tin / 10 s?</span><span class="lz-d">Thiết bị lỗi hoặc bị chiếm không nhấn chìm backend.</span></div>
</div>

<h3>🚀 Thử thách thêm (dành cho người muốn đi xa hơn)</h3>
<ul>
<li>Thử thách 1: lưu bộ đếm <code>fails</code> vào EEPROM hoặc NVS để rút nguồn không xoá được; tính nó mòn ô nhớ thế nào và dùng vòng ghi của Thử thách 4 để giảm mòn.</li>
<li>Thử thách 3: thêm bước kiểm "bản OTA mới phải có <code>secure_version</code> không vượt chip quá 1" (chặn việc vô tình đốt hết 32 bit) và viết phép thử cho nó.</li>
<li>Thử thách 5: thay danh sách <code>REGISTRY</code> cố định bằng truy vấn PostgreSQL có tham số <code>$1</code>, và giữ nguyên các phép thử bằng cách truyền hàm tra cứu vào <code>accept</code>.</li>
</ul>

<h3>🛠 Mốc dự án 14 — Bảng mối đe doạ và bốn biện pháp bảo vệ cho đề tài của bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-0-8-bat-dau-tai-day">bài 0.8</a>. Bảng bên dưới cho biết với từng đề tài trên thang dự án thì mốc này nghĩa là gì; đề tài tự chọn làm theo đúng các yêu cầu chung — yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế. Chưa có board thì không sao: mọi thứ chạy được trên máy tính, và phần firmware chạy trên Wokwi.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li><code>docs/de-doa.md</code>: bảng mối đe doạ của đề tài, ít nhất 6 dòng, mỗi dòng gồm mối đe doạ, bài học đối phó (14.1 đến 14.4), biện pháp cụ thể và tên phép thử chứng minh biện pháp đó chạy.</li>
<li><code>src/security.c</code> (hoặc <code>security.mjs</code>) chứa ít nhất ba hàm lấy từ lab này và chỉnh cho đề tài: khoá tạm hoặc chính sách mật khẩu, cổng OTA hoặc cổng nhận tin, nhật ký sự cố hoặc chính sách reset.</li>
<li><code>test/security-test.c</code> (hoặc <code>.mjs</code>) với ít nhất 10 phép thử theo kiểu <code>CHECK</code>, in dòng <code>RESULT: X/X green</code>; dán output thật vào README.</li>
<li><code>docs/so-tinh.md</code>: ít nhất một con số bạn tự tính bằng chương trình (ví dụ thời gian dò hết PIN, hay số ngày một ô flash mòn), ghi rõ giả định.</li>
<li><code>docs/khong-lam.md</code>: ba điều bạn cố ý chưa làm (ví dụ chưa bật secure boot thật) và vì sao, kèm bước sẽ làm nếu đem ra sản xuất.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul>
<li>Chạy sketch Wokwi ở mục 🔌 rồi nối khoá PIN vào đề tài của bạn.</li>
<li>Viết một phép thử cố ý tấn công (dò PIN, phát lại tin cũ) rồi chứng minh biện pháp chặn được.</li>
<li>Thêm cột "ai sửa nếu hỏng" để chuẩn bị cho quy trình ứng phó sự cố.</li>
</ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody>
<tr><td>Đèn giao thông thông minh</td><td>Lệnh đổi chế độ chỉ nhận từ danh sách trắng và có seq chống phát lại; tự về chế độ đèn nhấp nháy an toàn khi reset bất thường lặp lại</td></tr>
<tr><td>Thang máy mini</td><td>Lệnh gọi tầng qua cổng kiểm cỡ/kiểu/tốc độ; công tắc hành trình và nhật ký sự cố ghi lý do reset</td></tr>
<tr><td>Khoá cửa mã + thẻ</td><td>Chính là Thử thách 1 và 2 trên đề tài thật: khoá tạm lưu bền, so PIN không thoát sớm, mở từ xa có hạn dùng</td></tr>
<tr><td>Trạm thời tiết / chất lượng không khí</td><td>MQTT qua TLS, kiểm giờ trước khi tin chứng chỉ; nhật ký sụt áp khi chạy pin</td></tr>
<tr><td>Nhà thông minh</td><td>Mật khẩu riêng từng thiết bị, cổng nhận lệnh có danh sách trắng; relay chỉ mô phỏng hoặc qua module cách ly có người hướng dẫn</td></tr>
<tr><td>Xe dò line / xe tránh vật cản</td><td>Lệnh dừng khẩn luôn được nhận; chính sách reset đưa xe về chế độ an toàn (dừng bánh) khi bất thường lặp lại</td></tr>
<tr><td>Robot hai bánh tự cân bằng</td><td>Cloud chỉ được đặt tham số PID trong khoảng cho phép, qua cổng kiểm; watchdog và chế độ an toàn tắt động cơ khi lỗi</td></tr>
<tr><td>Ô tô tự lái mini</td><td>Tách mạng giải trí khỏi mạng điều khiển (bài học Jeep 2015); lệnh dừng khẩn ưu tiên; nhật ký hành trình bền</td></tr>
<tr><td>Đội thiết bị IoT có OTA</td><td>Cổng OTA có chữ ký, bộ đếm chống hạ cấp, nhật ký sự cố và log tối thiểu; bảng phiên bản của cả đội</td></tr>
<tr><td>Đề tài tự chọn</td><td>Chọn một tài sản cần giữ và một sự cố cần chịu được; làm đủ năm yêu cầu trên cho hai thứ đó</td></tr>
</tbody></table>
<h4>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Hộp thư thông minh”</h4>
<p class="note-ct">Đề tài mẫu cố ý không nằm trong danh sách trên: nó cho thấy các bước đi, không phải lời giải cho đề tài của bạn. Đoạn dưới đã chạy THẬT trên máy tính (Node.js); output dán nguyên văn. Giả định ví dụ: PIN 6 chữ số (1.000.000 khả năng), mỗi lần thử mất 50 ms, khởi động lại thiết bị mất 2000 ms, kẻ tấn công thử hết mọi PIN (trường hợp xấu nhất); công thức khoá tạm giống <code>lockout_ms</code> ở Thử thách 1.</p>
<p>Bảng mối đe doạ của ví dụ được xếp thành các tầng sau, từ cửa vào của kẻ xấu xuống tới hồi phục sau sự cố:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hồi phục sự cố</span><span class="lz-v">Nhật ký lý do reset trong vòng flash có CRC; sau 4 lần bất thường vào chế độ an toàn (T6).</span></div>
<div class="lz-layer"><span class="lz-k">Cập nhật</span><span class="lz-v">OTA có chữ ký và bộ đếm chống hạ cấp (T5).</span></div>
<div class="lz-layer"><span class="lz-k">Đường truyền</span><span class="lz-v">MQTT qua TLS cổng 8883, chỉ tin chứng chỉ khi đồng hồ đã đồng bộ (T4).</span></div>
<div class="lz-layer"><span class="lz-k">Cửa vật lý</span><span class="lz-v">Khoá tạm cho PIN, bộ đếm lưu bền; tắt console UART ở bản phát hành (T2, T3).</span></div>
<div class="lz-layer"><span class="lz-k">Cửa quản trị</span><span class="lz-v">Mật khẩu riêng từng máy, in trên tem; không dùng mật khẩu mặc định chung (T1).</span></div>
</div>
<pre><code class="language-javascript"><span class="tok-comment">// Mốc dự án 14 — đề tài MẪU "Hộp thư thông minh": (1) bảng mối đe doạ có kiểm đủ cột, (2) tính thời gian dò PIN 6 chữ số có/không khoá tạm.</span>
<span class="tok-comment">// Chạy: node 06-mau-moc.mjs  (không mạng, không cài gì). Mọi con số thời gian là MÔ HÌNH VÍ DỤ với giả định in ngay trong output.</span>

const THREATS = [
  { id: 'T1', threat: 'default password on the web page',        lesson: '14.1', control: 'unique random password per unit, printed on the label', test: 'pass_ok rejects blacklist and short passwords' },
  { id: 'T2', threat: 'UART header left open on the board',      lesson: '14.1', control: 'disable the console in release build, no login-free shell', test: 'release build prints no shell prompt' },
  { id: 'T3', threat: 'guessing the 6-digit PIN at the keypad',  lesson: '14.1', control: 'lockout_ms with counter kept in non-volatile memory',       test: 'lockout_ms(3)=1000, cap 60000' },
  { id: 'T4', threat: 'eavesdropping MQTT on the home Wi-Fi',    lesson: '14.2', control: 'MQTT over TLS, port 8883, certificate checked with clock',  test: 'cert_time_ok rejects clock at 1970' },
  { id: 'T5', threat: 'fake firmware pushed as an "update"',     lesson: '14.3', control: 'signed OTA, anti-rollback counter',                         test: 'ota_check order and ROLLBACK case' },
  { id: 'T6', threat: 'unit resets in a loop after a brown-out', lesson: '14.4', control: 'reset reason log in a flash ring, safe mode after 4 faults', test: 'decide() returns SAFE_MODE' },
];
console.log('== Threat model: smart mailbox (sample topic) ==');
for (const t of THREATS) console.log(&#96;&#36;{t.id} [&#36;{t.lesson}] &#36;{t.threat} -&gt; &#36;{t.control} | test: &#36;{t.test}&#96;);
const thieu = THREATS.filter((t) =&gt; !t.control || !t.test);
console.log(&#96;Coverage: &#36;{THREATS.length - thieu.length}/&#36;{THREATS.length} threats have a control and a test&#96;);

function lockoutMs(fails) {  // cùng công thức với lockout_ms trong 01b-loi-giai.c
  if (fails &lt; 3) return 0;
  return Math.min(60000, 1000 * 2 ** Math.min(fails - 3, 6));
}
const PIN_SPACE = 1000000, TRY_MS = 50, REBOOT_MS = 2000;
console.log('&#92;n== Brute-forcing a 6-digit PIN (example model) ==');
console.log(&#96;Assumptions: &#36;{PIN_SPACE} possible PINs, &#36;{TRY_MS} ms per try, &#36;{REBOOT_MS} ms to reboot the unit, worst case = attacker tries every PIN&#96;);
const khong = PIN_SPACE * TRY_MS / 1000;
console.log(&#96;No lockout                         : &#36;{khong} s = &#36;{(khong / 3600).toFixed(1)} hours&#96;);
let co = 0; for (let k = 1; k &lt;= PIN_SPACE; k++) co += (TRY_MS + lockoutMs(k)) / 1000;
console.log(&#96;Lockout, counter kept in flash/NVS : &#36;{Math.round(co)} s = &#36;{(co / 86400).toFixed(0)} days&#96;);
<span class="tok-comment">// Nếu bộ đếm sai chỉ nằm trong RAM và kẻ tấn công rút nguồn sau mỗi 2 lần thử (trước khi tới lần thứ 3):</span>
const chuKy = 2 * TRY_MS + REBOOT_MS, soChuKy = PIN_SPACE / 2, ram = soChuKy * chuKy / 1000;
console.log(&#96;Lockout, counter only in RAM       : &#36;{ram} s = &#36;{(ram / 86400).toFixed(1)} days (the lockout never triggers)&#96;);</code></pre>
<div class="out">== Threat model: smart mailbox (sample topic) ==
T1 [14.1] default password on the web page -&gt; unique random password per unit, printed on the label | test: pass_ok rejects blacklist and short passwords
T2 [14.1] UART header left open on the board -&gt; disable the console in release build, no login-free shell | test: release build prints no shell prompt
T3 [14.1] guessing the 6-digit PIN at the keypad -&gt; lockout_ms with counter kept in non-volatile memory | test: lockout_ms(3)=1000, cap 60000
T4 [14.2] eavesdropping MQTT on the home Wi-Fi -&gt; MQTT over TLS, port 8883, certificate checked with clock | test: cert_time_ok rejects clock at 1970
T5 [14.3] fake firmware pushed as an "update" -&gt; signed OTA, anti-rollback counter | test: ota_check order and ROLLBACK case
T6 [14.4] unit resets in a loop after a brown-out -&gt; reset reason log in a flash ring, safe mode after 4 faults | test: decide() returns SAFE_MODE
Coverage: 6/6 threats have a control and a test

== Brute-forcing a 6-digit PIN (example model) ==
Assumptions: 1000000 possible PINs, 50 ms per try, 2000 ms to reboot the unit, worst case = attacker tries every PIN
No lockout                         : 50000 s = 13.9 hours
Lockout, counter kept in flash/NVS : 60049583 s = 695 days
Lockout, counter only in RAM       : 1050000 s = 12.2 days (the lockout never triggers)</div>
<p>Hai dòng cuối của output là bài học lớn nhất của ví dụ: khoá tạm biến mức dò PIN từ mười mấy giờ thành khoảng hai năm, nhưng nếu bộ đếm sai chỉ nằm trong RAM thì kẻ tấn công rút nguồn sau mỗi hai lần thử và vẫn dò hết trong vài ngày. Biện pháp chỉ có giá trị khi chỗ lưu của nó cũng được bảo vệ.</p>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này</li><li>ảnh chụp output <code>RESULT: X/X green</code> và bảng <code>docs/de-doa.md</code></li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục “Đạt khi”, rồi đánh dấu mốc đã xong.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Cả năm thử thách của lab in dòng <code>green</code> đủ (14/14, 9/9, 11/11, 11/11, 14/14) với mã của bạn</li><li>Đề tài của bạn có bảng mối đe doạ ≥ 6 dòng, mỗi dòng có biện pháp và phép thử, và <code>security-test</code> in <code>RESULT: X/X green</code></li></ul></div>

<h3>🔌 Lắp thử trên mô phỏng</h3>
<p>Phần firmware: khoá PIN 4 chữ số với khoá tạm chạy trên Arduino UNO giả lập của Wokwi. Các hàm <code>pin_equal</code> và <code>lockout_ms</code> trong sketch là hai hàm bạn vừa sửa ở Thử thách 1, nên logic giống hệt bản đã chạy trên máy tính. Mở <a href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">wokwi.com/projects/new/arduino-uno</a> (dự án mới chạy được không cần đăng nhập), thêm một LED và một điện trở theo bảng, rồi dán mã vào <code>sketch.ino</code>. Nếu trường bạn dùng Tinkercad Circuits (<a href="https://www.tinkercad.com/circuits" target="_blank" rel="noopener">tinkercad.com/circuits</a>) thì cũng nối được y hệt, miễn bạn dùng Serial Monitor của nó.</p>
<table><thead><tr><th>Linh kiện</th><th>Chân</th><th>Nối tới</th></tr></thead><tbody>
<tr><td>Arduino UNO</td><td>D8</td><td>⇒ chân anode (chân dài) của LED</td></tr>
<tr><td>LED</td><td>cathode (chân ngắn)</td><td>⇒ một đầu điện trở 220 Ω</td></tr>
<tr><td>Điện trở 220 Ω</td><td>đầu còn lại</td><td>⇒ GND của UNO</td></tr>
</tbody></table>
<p>Điện trở 220 Ω giữ dòng LED ở mức an toàn: với nguồn 5 V, LED đỏ rơi khoảng 2 V (giá trị gần đúng, tuỳ LED), dòng cỡ (5 − 2) / 220 ≈ 13,6 mA, thấp hơn nhiều so với mức tối đa tuyệt đối 40 mA mỗi chân I/O của ATmega328P (datasheet Atmel-7810, mục 28.1). Thiếu điện trở là sai: dòng chỉ còn bị giới hạn bởi chính chân chip và LED, nên chip hoặc LED chóng hỏng.</p>
<pre><code class="language-cpp"><span class="tok-comment">// Khoá PIN 4 chữ số với khoá tạm — Arduino UNO trên Wokwi. Logic = hàm của Thử thách 1 (lời giải) chạy trên máy tính.</span>
<span class="tok-comment">// Cách dùng: mở Serial Monitor, gõ 4 chữ số rồi Enter. PIN đúng là 4821.</span>
#include &lt;stdint.h&gt;
#include &lt;string.h&gt;

const uint8_t LED_OPEN = 8;               // LED ngoài qua điện trở 220 Ω xuống GND: sáng 2 giây khi mở khoá
const char SECRET[] = "4821";

int pin_equal(const char *a, const char *b, int *steps) {
  uint8_t diff = 0;                       // không thoát sớm: thời gian không lộ chữ số đúng
  *steps = 0;
  for (int i = 0; i &lt; 4; i++) { (*steps)++; diff |= (uint8_t)(a[i] ^ b[i]); }
  return diff == 0;
}
uint32_t lockout_ms(uint8_t fails) {
  if (fails &lt; 3) return 0;
  uint8_t s = (uint8_t)(fails - 3);
  if (s &gt; 6) s = 6;
  uint32_t d = 1000UL &lt;&lt; s;
  return d &gt; 60000UL ? 60000UL : d;
}

uint8_t fails = 0;                        // Ở bản thật: lưu vào EEPROM/NVS để rút nguồn không xoá được (xem bài 14.1 và 14.4)
uint32_t locked_until = 0;
bool locked = false;
char buf[8]; uint8_t n = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED_OPEN, OUTPUT);
  Serial.println(F("PIN lock ready. Type 4 digits + Enter."));
}

void loop() {
  <span class="tok-comment">// Hết khoá khi now đã qua locked_until. Kiểm mỗi vòng loop (không chờ người gõ) để phép so không bị lệch dấu.</span>
  <span class="tok-comment">// (int32_t)(now - locked_until) đúng nếu hai mốc cách nhau dưới ~24,8 ngày; khoá tối đa 60 s nên luôn đúng.</span>
  if (locked &amp;&amp; (int32_t)(millis() - locked_until) &gt;= 0) locked = false;
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '&#92;r') continue;
    if (c != '&#92;n') { if (n &lt; 7) buf[n++] = c; continue; }
    buf[n] = 0;
    uint32_t now = millis();
    if (locked) {                                      // chỉ so sánh khi cờ locked đang bật
      Serial.print(F("LOCKED, wait ms: ")); Serial.println(locked_until - now);
    } else if (n == 4) {
      int steps;
      if (pin_equal(buf, SECRET, &amp;steps)) {
        fails = 0; Serial.println(F("OPEN"));
        digitalWrite(LED_OPEN, HIGH); delay(2000); digitalWrite(LED_OPEN, LOW);
      } else {
        if (fails &lt; 255) fails++;
        locked_until = now + lockout_ms(fails);
        locked = lockout_ms(fails) &gt; 0;
        Serial.print(F("WRONG, fails=")); Serial.print(fails);
        Serial.print(F(", lock ms=")); Serial.println(lockout_ms(fails));
      }
    } else Serial.println(F("need exactly 4 characters"));
    n = 0;
  }
}</code></pre>
<p>(Đoạn này chạy trên Wokwi/board thật — xem 🔌; logic giống Thử thách 1 ở trên.)</p>
<p><strong>Bạn sẽ thấy:</strong> trong Serial Monitor có dòng "PIN lock ready. Type 4 digits + Enter.". Gõ <code>1111</code> rồi Enter, bạn thấy "WRONG, fails=1, lock ms=0"; lần 2 cũng vậy với fails=2; lần thứ 3 sai, dòng báo "fails=3, lock ms=1000" và trong khoảng một giây sau đó mọi lần gõ đều nhận "LOCKED, wait ms: …". Gõ <code>4821</code> khi hết khoá thì thấy "OPEN" và LED sáng khoảng 2 giây. Nếu Serial Monitor không phản hồi khi bạn gõ, kiểm tra ô "Newline" (phải gửi ký tự xuống dòng khi bấm Enter) và tốc độ baud 115200. (Khi chạy sketch, thời gian chờ có thể hơi khác vì phụ thuộc lúc bạn gõ.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bộ đếm sai nằm trong RAM.</strong> Trong sketch trên, <code>fails</code> là biến thường, nên bấm Stop rồi Start (mô phỏng khởi động lại, giống rút nguồn ở chỗ RAM bị mất) là về 0 và khoá tạm vô nghĩa, đúng như dòng cuối của ví dụ mẫu. Ở sản phẩm thật phải lưu nó vào bộ nhớ bền (EEPROM hoặc NVS) và ghi theo vòng như Thử thách 4.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở công ty làm phần cứng và firmware, những thứ bạn vừa làm chia thành các bước có tên:</p>
<ul>
<li><strong>Mô hình hoá mối đe doạ (threat modeling)</strong> ngay khi review sơ đồ: liệt kê tài sản, ai tấn công được từ đâu, rồi mới chọn biện pháp. Bảng của Mốc dự án 14 chính là bản thu nhỏ của việc đó.</li>
<li><strong>Danh sách kiểm trước khi phát hành</strong>: console UART tắt, mật khẩu mặc định chung bị cấm, chữ ký firmware bật, khoá ký giữ ở máy riêng hoặc thiết bị bảo mật chuyên dụng (HSM), nhật ký sự cố bật.</li>
<li><strong>Kiểm thử tự động cho từng quy tắc</strong> như bộ <code>CHECK</code> của lab: quy tắc nào không có phép thử thì coi như chưa có. Hàm C thuần chạy được trên máy tính và trên chip là cách đội firmware chuyên nghiệp làm.</li>
<li><strong>Review mã theo quy tắc viết C an toàn</strong> (ví dụ bộ MISRA C trong ô tô) và thử xâm nhập (penetration test) do một nhóm không phải tác giả thực hiện trước khi bán.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao so sánh PIN hoặc mã băm không nên dùng <code>memcmp</code> thoát sớm?"</strong> Vì thời gian chạy phụ thuộc số byte đúng liên tiếp, tức là rò rỉ thông tin cho người đo được thời gian. Dùng so sánh thời gian không đổi: XOR từng byte rồi OR gom lại, kiểm bằng 0 ở cuối.</li>
<li><strong>"Cổng OTA nên kiểm theo thứ tự nào, và vì sao?"</strong> Rẻ trước, đắt sau: magic, kích thước, phiên bản, rồi chữ ký. Kiểm chữ ký trước thì kẻ gửi rác làm cạn pin và CPU; phiên bản kiểm bằng bộ đếm eFuse để không hạ cấp được.</li>
<li><strong>"Backend nhận log của hàng nghìn thiết bị cần phòng gì?"</strong> Giới hạn cỡ tin, kiểm kiểu từng trường, danh sách thiết bị đăng ký, chống phát lại bằng (boot, seq), giới hạn tốc độ theo thiết bị, và chỉ ghi trạng thái khi tin được chấp nhận.</li>
</ul>
<h3>Kiến thức liên quan và các bài học tiếp theo</h3>
<ul>
<li>Mật mã nằm dưới chữ ký, mã băm và TLS: khoá <a href="/courses/applied-cryptography">Mật mã ứng dụng</a>.</li>
<li>Cùng tư duy "đừng tin đầu vào" ở phía web: khoá <a href="/courses/web-security">Bảo mật web</a>; phía mạng: khoá <a href="/courses/network-security">An ninh mạng</a>.</li>
<li>Nhìn firmware từ góc kẻ tấn công (chỉ ở mức đọc để phòng thủ): khoá <a href="/courses/reverse-engineering">Dịch ngược</a>.</li>
<li>Giám sát đội thiết bị bằng dashboard và cảnh báo: khoá <a href="/courses/observability-monitoring">Giám sát</a>.</li>
<li>Bài tiếp theo của chương này là <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-6-quiz">bài 14.6 — Kiểm tra chương 14</a>; sau đó thang dự án bắt đầu ở <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-1-den-giao-thong">bài 15.1 — Đèn giao thông có nút người đi bộ</a>, nơi bạn sẽ dùng chính các hàm kiểm thử kiểu này.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>01-khoi-dau.c</code> vào một thư mục, biên dịch và chạy; ghi lại dòng <code>RESULT</code> (kỳ vọng <code>4/14 green</code>).</li>
<li>Chỉ sửa hàm <code>lockout_ms</code> rồi chạy lại: kỳ vọng <code>10/14 green</code> (sáu dòng của 1c chuyển sang <code>ok</code>). Sau đó sửa nốt <code>pass_ok</code> và <code>pin_equal</code> tới <code>14/14 green</code>.</li>
<li>Mở <code>05b-loi-giai.mjs</code>, xoá dòng <code>if (m.boot &lt; s.boot …) return { ok: false, reason: 'replay' }</code>, chạy lại: ba phép thử replay phải chuyển sang <code>FAIL</code>. Dán lại dòng đó để về XANH.</li>
<li>Trong <code>03b-loi-giai.c</code> đổi <code>h-&gt;secure_version &lt; chip_ver</code> thành <code>&lt;=</code>: hai phép thử phải chuyển <code>FAIL</code> (<code>3a good image, chip v3 -> OK</code> và <code>3a good header, bad signature -> BAD_SIG</code>). Giải thích bằng một câu vì sao bằng nhau vẫn phải được chấp nhận.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy đúng các dòng <code>RESULT</code> này: <code>4/14</code> (bước 1), <code>10/14</code> rồi <code>14/14</code> (bước 2), <code>11/14</code> (bước 3), <code>9/11</code> (bước 4); và viết được vì sao mỗi thay đổi làm đúng những phép thử đó chuyển đỏ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Threat model (mô hình mối đe doạ)</span><span class="v">Bảng liệt kê cái cần bảo vệ, ai tấn công từ đâu và biện pháp đối phó.</span></div>
<div class="kv"><span class="k">Lockout (khoá tạm)</span><span class="v">Bắt chờ ngày càng lâu sau mỗi lần nhập sai để việc dò PIN trở nên quá chậm.</span></div>
<div class="kv"><span class="k">Constant-time compare (so sánh thời gian không đổi)</span><span class="v">So hai chuỗi mà thời gian chạy không phụ thuộc vị trí khác nhau.</span></div>
<div class="kv"><span class="k">Pinning (ghim chứng chỉ)</span><span class="v">Thiết bị chỉ tin một chứng chỉ đã biết trước, so bằng vân tay của nó.</span></div>
<div class="kv"><span class="k">Anti-rollback (chống hạ cấp)</span><span class="v">Cơ chế không cho cài lại bản firmware cũ có lỗ hổng.</span></div>
<div class="kv"><span class="k">eFuse (cầu chì điện tử)</span><span class="v">Ô nhớ chỉ ghi được một chiều từ 0 sang 1, dùng lưu cờ và bộ đếm không đảo ngược được.</span></div>
<div class="kv"><span class="k">CRC (mã kiểm dư vòng)</span><span class="v">Con số tính từ dữ liệu để phát hiện dữ liệu bị hỏng hoặc ghi dở.</span></div>
<div class="kv"><span class="k">Replay (phát lại)</span><span class="v">Gửi lại một tin cũ hợp lệ để đánh lừa; chặn bằng số thứ tự tăng dần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lỗi bảo mật hay nằm ở một dòng so sánh sai, một thứ tự kiểm sai hoặc một con số thiếu trần; phép thử cho từng quy tắc mới bắt được chúng.</li>
<li>Quy tắc "rẻ trước, đắt sau" áp cho cả cổng OTA lẫn cổng nhận log: loại rác sớm để khỏi tốn pin và CPU.</li>
<li>Chứng chỉ chỉ có nghĩa khi đồng hồ đúng; đồng hồ chưa đồng bộ là đầu vào không đáng tin.</li>
<li>Bộ đếm chống hạ cấp là eFuse chỉ đổi được 0 sang 1, nên chính hàm của bạn cũng không được cho phép giảm.</li>
<li>Nhật ký sự cố phải sống sót khi mất điện giữa chừng: vòng nhiều ô, số thứ tự và CRC cho từng bản ghi.</li>
<li>Biện pháp chỉ mạnh bằng chỗ lưu của nó: khoá tạm có bộ đếm nằm trong RAM bị rút nguồn là hết tác dụng.</li>
</ul>

<h3>📚 Đọc và thử thêm</h3>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Security (Espressif)</span><span class="lc-sub">Trang tổng quan về secure boot, mã hoá flash, OTA an toàn trên ESP32; đọc bản đúng với phiên bản ESP-IDF bạn dùng.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP — Internet of Things Project</span><span class="lc-sub">Danh mục rủi ro hay gặp của thiết bị IoT, dùng làm khung khi lập bảng mối đe doạ.</span></span>
</a>
<a class="link-card" href="https://docs.wokwi.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Wokwi</span><span class="lc-sub">Cách dùng Serial Monitor, thêm linh kiện và chạy dự án mô phỏng trên trình duyệt.</span></span>
</a>
</div>
`,
    },
    {
      title: "14.6 — Chapter 14 quiz|||14.6 — Kiểm tra Chương 14",
      slug: "emb-14-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 14: khoá dùng chung, bộ đếm PIN, đồng hồ chứng chỉ, ghim, chống hạ cấp, mã hoá flash, sụt áp và cổng nhận log.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.6 · Quiz</span>
<h2>Check what stuck: from a default password to a device that survives for years, in eight questions</h2>
<p class="lead">Eight situation questions that follow chapter 14: a shared key, a PIN counter, a certificate clock, pinning, anti-rollback, flash encryption, a brown-out and a log gate. Answer from memory, then read every explanation, including those of the answers you got right.</p>
<p>Why it matters: in 2016 the Mirai malware took over hundreds of thousands of cameras and routers just by trying factory default passwords over Telnet, and the botnet was used for the DDoS attack on the DNS provider Dyn on 21 October 2016. No clever exploit was needed, only a key left under the doormat. Questions 1 and 2 test that habit; the rest of the quiz covers what comes after the front door. Source: <a href="https://www.usenix.org/system/files/conference/usenixsecurity17/sec17-antonakakis.pdf" target="_blank" rel="noopener">Understanding the Mirai Botnet (USENIX Security 2017)</a>.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why one key shared by the whole fleet is worse than a key per device (lesson 14.1).</li>
<li>I know why a wrong-try counter must survive a power cut, and why the PIN lock is only as strong as that counter (lessons 14.1 and 14.5).</li>
<li>I can say why a device with no real-time clock must sync the time before TLS, and what to pin so a renewal does not cut the fleet off (lesson 14.2).</li>
<li>I can tell a signature (secure boot, anti-rollback) from encryption (flash encryption) and say what each one stops (lesson 14.3).</li>
<li>I can read a reset reason such as BROWNOUT and think "power" before "software" (lesson 14.4).</li>
<li>I can explain why a log gate compares the pair (boot, seq) and not seq alone (lesson 14.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "encrypted means protected".</strong> Encryption hides the content; it does not say whether anyone changed it. A flipped bit in encrypted flash turns one block into garbage and the CPU receives it with no error. Detecting a change is the job of a signature. The most common wrong answer in this chapter comes from mixing the two up.</p></div>
<div class="callout warn">Everything here is practised on a computer or in a simulator. Do the 🧪 exercises only on devices and networks you own, never on someone else&#39;s. Mains electricity (220 V) is never a practice target; use an isolated relay module with a qualified person next to you, or only simulate it.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">14.1</span><span class="lz-t">Attack surface</span><span class="lz-d">Default passwords, open UART, keys inside the firmware, a lock that counts.</span></div>
<div class="lz-step"><span class="lz-k">14.2</span><span class="lz-t">TLS and certificates</span><span class="lz-d">Clock before TLS, hostname and expiry checks, pinning with a backup key.</span></div>
<div class="lz-step"><span class="lz-k">14.3</span><span class="lz-t">Secure boot and OTA</span><span class="lz-d">Chain of trust, eFuse one-way, signed OTA, anti-rollback, flash encryption.</span></div>
<div class="lz-step"><span class="lz-k">14.4</span><span class="lz-t">Reliability</span><span class="lz-d">Brown-out, reset reason, ring log, minimal remote logs, soak tests.</span></div>
<div class="lz-step"><span class="lz-k">14.5</span><span class="lz-t">Lab 14</span><span class="lz-d">Five red tests turned green, then a threat table for your project.</span></div>
</div>
<h3>Read your result: which lesson to review</h3>
<table><thead><tr><th>Wrong answers</th><th>Review</th><th>Topic</th></tr></thead><tbody>
<tr><td>Questions 1–2</td><td>Lesson 14.1</td><td>Shared keys, PIN counter in RAM</td></tr>
<tr><td>Questions 3–4</td><td>Lesson 14.2</td><td>Clock before TLS, certificate pinning</td></tr>
<tr><td>Questions 5–6</td><td>Lesson 14.3</td><td>Anti-rollback, flash encryption vs signature</td></tr>
<tr><td>Question 7</td><td>Lesson 14.4</td><td>Brown-out and reset reason</td></tr>
<tr><td>Question 8</td><td>Lab 14.5</td><td>Log gate with (boot, seq)</td></tr>
</tbody></table>
<h3>Interviewers will ask</h3>
<ul>
<li><strong>"Why is flash encryption not enough without secure boot?"</strong> Encryption hides the content but cannot tell you it was changed; a flipped bit becomes one garbage block that still runs. Only a signature checked at boot detects tampering (questions 5–6).</li>
<li><strong>"A device keeps resetting with BROWNOUT every time the Wi-Fi transmits. What do you check first?"</strong> The power, not the code: measure the supply rail during the transmit burst, check battery internal resistance, regulator and the bulk capacitor next to the chip; never just switch the detector off (question 7).</li>
<li><strong>"You added a lockout after 3 wrong PINs and an attacker still got in within hours. How?"</strong> The failure counter lived in RAM, so cutting power reset it; keep the counter in non-volatile memory and update it before comparing the PIN (question 2).</li>
</ul>
<p>To check the numbers behind the questions, run <code>node chay/emb-14-6-quiz/01-dap-an.mjs</code> (Node 22 or newer, nothing to install). A few real lines from its output; all numbers are examples under the assumptions stated in each question:</p>
<div class="out">== Q2: PIN 4 so, 50 ms moi lan thu (gia dinh vi du; lab 14.5 dung PIN 6 so nen con so lon hon) ==
khong khoa tam           : 500 s
khoa tam, dem trong RAM  : 10500 s = 2.9 gio (tat nguon sau moi 2 lan thu, mat 2000 ms moi lan khoi dong)
khoa tam, dem khong mat  : 600083 s = 6.9 ngay
== Q4: ghim qua cac lan gia han ==
kieu ghim            | V1 (khoa A) | V2 (khoa A, gia han) | V3 (doi sang khoa B)
ghim ca chung chi    | CHAP NHAN   | TU CHOI              | TU CHOI
ghim khoa cong khai  | CHAP NHAN   | CHAP NHAN            | TU CHOI
ghim khoa + du phong | CHAP NHAN   | CHAP NHAN            | CHAP NHAN
== Q8: chong phat lai: chi so seq hay cap (boot, seq) ==
boot=2 seq= 0 | chi seq: tu choi | (boot,seq): nhan </div>
<p>Practice tools: the <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-5-lab">lab 14.5</a> for the code, and Wokwi (link card at the end) to rebuild its PIN-lock sketch with the status LED and press Stop/Start to see the RAM counter return to 0. Chapter 15 starts the project ladder with <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-1-den-giao-thong">lesson 15.1 — Traffic light</a>.</p>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Security</span><span class="lc-sub">Re-read secure boot, flash encryption and anti-rollback in the official guide before questions 5 and 6.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — Internet of Things project</span><span class="lc-sub">The list of typical IoT weaknesses; compare it with questions 1 and 2.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — new Arduino UNO project</span><span class="lc-sub">Rebuild the PIN-lock sketch from lab 14.5 (status LED) and press Stop/Start to see the RAM counter return to 0. It runs without signing in.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: từ mật khẩu mặc định tới thiết bị chạy bền nhiều năm trong tám câu</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 14: khoá dùng chung, bộ đếm PIN, đồng hồ của chứng chỉ, ghim chứng chỉ, chống hạ cấp, mã hoá flash, sụt áp và cổng nhận log. Trả lời bằng trí nhớ, rồi đọc MỌI lời giải thích, kể cả câu bạn đã làm đúng.</p>
<p>Vì sao điều này quan trọng: năm 2016, mã độc Mirai chiếm hàng trăm nghìn camera và router chỉ bằng cách thử mật khẩu mặc định của nhà sản xuất qua Telnet, và botnet đó được dùng để tấn công DDoS nhà cung cấp DNS Dyn ngày 21/10/2016. Không cần lỗ hổng cao siêu nào, chỉ cần một chiếc chìa khoá để dưới thảm. Câu 1 và 2 kiểm đúng thói quen đó; phần còn lại của bài kiểm tra nói về những gì xảy ra sau cánh cửa chính. Nguồn: <a href="https://www.usenix.org/system/files/conference/usenixsecurity17/sec17-antonakakis.pdf" target="_blank" rel="noopener">Understanding the Mirai Botnet (USENIX Security 2017)</a>.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao một khoá dùng chung cho cả đội thiết bị tệ hơn khoá riêng từng máy (bài 14.1).</li>
<li>Tôi biết vì sao bộ đếm lần sai phải sống qua lúc cắt nguồn, và khoá PIN chỉ mạnh bằng bộ đếm đó (bài 14.1 và 14.5).</li>
<li>Tôi nói được vì sao thiết bị không có đồng hồ thời gian thực (RTC, real-time clock) phải đồng bộ giờ trước khi TLS, và nên ghim (pin) cái gì để gia hạn không cắt cả đội (bài 14.2).</li>
<li>Tôi phân biệt được chữ ký (secure boot, anti-rollback là chống hạ cấp) với mã hoá (flash encryption) và nói được mỗi thứ chặn cái gì (bài 14.3).</li>
<li>Tôi đọc được lý do reset như BROWNOUT (sụt áp) và nghĩ tới "nguồn điện" trước "phần mềm" (bài 14.4).</li>
<li>Tôi giải thích được vì sao cổng nhận log so cặp (boot, seq) chứ không chỉ seq (bài 14.5).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã mã hoá là được bảo vệ".</strong> Mã hoá giấu nội dung; nó không cho biết có ai sửa hay chưa. Lật một bit trong flash đã mã hoá làm một khối thành rác và CPU nhận nó mà không có lỗi nào. Phát hiện sửa đổi là việc của chữ ký. Câu sai nhiều nhất của chương này đến từ việc lẫn hai thứ đó.</p></div>
<div class="callout warn">Mọi thứ ở đây được tập trên máy tính hoặc trình mô phỏng. Chỉ làm các bài 🧪 trên thiết bị và mạng của chính bạn, không bao giờ trên của người khác. Điện lưới 220 V không bao giờ là đối tượng để tập; dùng module relay cách ly với người có chuyên môn đứng cạnh, hoặc chỉ mô phỏng.</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">14.1</span><span class="lz-t">Bề mặt tấn công</span><span class="lz-d">Mật khẩu mặc định, UART bỏ ngỏ, khoá nằm trong firmware, khoá bấm phím có đếm lần sai.</span></div>
<div class="lz-step"><span class="lz-k">14.2</span><span class="lz-t">TLS và chứng chỉ</span><span class="lz-d">Đồng hồ trước TLS, kiểm tên máy và hạn, ghim kèm khoá dự phòng.</span></div>
<div class="lz-step"><span class="lz-k">14.3</span><span class="lz-t">Secure boot và OTA</span><span class="lz-d">Chuỗi tin cậy, eFuse một chiều, OTA có chữ ký, chống hạ cấp, mã hoá flash.</span></div>
<div class="lz-step"><span class="lz-k">14.4</span><span class="lz-t">Độ tin cậy</span><span class="lz-d">Sụt áp, lý do reset, nhật ký vòng, log từ xa tối thiểu, thử dài ngày.</span></div>
<div class="lz-step"><span class="lz-k">14.5</span><span class="lz-t">Lab 14</span><span class="lz-d">Năm phép thử ĐỎ thành XANH, rồi bảng mối đe doạ cho dự án của bạn.</span></div>
</div>
<h3>Đọc kết quả: ôn lại bài nào</h3>
<table><thead><tr><th>Sai câu</th><th>Ôn lại</th><th>Chủ đề</th></tr></thead><tbody>
<tr><td>Câu 1–2</td><td>Bài 14.1</td><td>Khoá dùng chung, bộ đếm PIN nằm trong RAM</td></tr>
<tr><td>Câu 3–4</td><td>Bài 14.2</td><td>Đồng hồ trước TLS, ghim chứng chỉ</td></tr>
<tr><td>Câu 5–6</td><td>Bài 14.3</td><td>Chống hạ cấp, mã hoá flash khác chữ ký</td></tr>
<tr><td>Câu 7</td><td>Bài 14.4</td><td>Sụt áp (brown-out) và lý do reset</td></tr>
<tr><td>Câu 8</td><td>Lab 14.5</td><td>Cổng nhận log theo cặp (boot, seq)</td></tr>
</tbody></table>
<h3>Ở công ty / Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao mã hoá flash chưa đủ nếu không có secure boot?"</strong> Mã hoá giấu nội dung nhưng không cho biết nó đã bị sửa; lật một bit chỉ làm một khối thành rác mà vẫn chạy. Chỉ chữ ký được kiểm lúc khởi động mới phát hiện sửa đổi (câu 5–6).</li>
<li><strong>"Thiết bị cứ reset với lý do BROWNOUT mỗi khi phát Wi-Fi. Kiểm gì trước?"</strong> Kiểm nguồn trước, không phải mã: đo đường nguồn đúng lúc phát, xem nội trở pin, ổn áp và tụ lọc gần chip; không chỉ tắt bộ phát hiện đi cho xong (câu 7).</li>
<li><strong>"Bạn đã thêm khoá tạm sau 3 lần sai PIN mà kẻ tấn công vẫn vào được trong vài giờ. Bằng cách nào?"</strong> Bộ đếm lần sai nằm trong RAM nên rút nguồn là về 0; hãy giữ bộ đếm trong bộ nhớ không mất điện và cập nhật nó trước khi so PIN (câu 2).</li>
</ul>
<p>Muốn kiểm các con số đằng sau câu hỏi, hãy chạy <code>node chay/emb-14-6-quiz/01-dap-an.mjs</code> (Node 22 trở lên, không cần cài gì). Vài dòng thật trong output của nó; mọi con số là ví dụ với giả định ghi trong từng câu hỏi:</p>
<div class="out">== Q2: PIN 4 so, 50 ms moi lan thu (gia dinh vi du; lab 14.5 dung PIN 6 so nen con so lon hon) ==
khong khoa tam           : 500 s
khoa tam, dem trong RAM  : 10500 s = 2.9 gio (tat nguon sau moi 2 lan thu, mat 2000 ms moi lan khoi dong)
khoa tam, dem khong mat  : 600083 s = 6.9 ngay
== Q4: ghim qua cac lan gia han ==
kieu ghim            | V1 (khoa A) | V2 (khoa A, gia han) | V3 (doi sang khoa B)
ghim ca chung chi    | CHAP NHAN   | TU CHOI              | TU CHOI
ghim khoa cong khai  | CHAP NHAN   | CHAP NHAN            | TU CHOI
ghim khoa + du phong | CHAP NHAN   | CHAP NHAN            | CHAP NHAN
== Q8: chong phat lai: chi so seq hay cap (boot, seq) ==
boot=2 seq= 0 | chi seq: tu choi | (boot,seq): nhan </div>
<p>Công cụ để tự thử: <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-14-5-lab">lab 14.5</a> cho phần mã, và Wokwi (thẻ link ở cuối bài) để dựng lại sketch khoá PIN của lab 14.5 (có LED báo trạng thái), bấm Stop/Start để thấy bộ đếm trong RAM về 0. Chương 15 mở đầu thang dự án bằng <a href="/courses/nhung-iot-chuyen-sau/learn?lessonSlug=emb-15-1-den-giao-thong">bài 15.1 — Đèn giao thông</a>.</p>
<a class="link-card" href="https://docs.espressif.com/projects/esp-idf/en/latest/esp32/security/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">ESP-IDF — Bảo mật (Security)</span><span class="lc-sub">Đọc lại secure boot, mã hoá flash và chống hạ cấp trong tài liệu chính thức trước khi làm câu 5 và 6.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-internet-of-things/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — dự án Internet of Things</span><span class="lc-sub">Danh sách điểm yếu điển hình của IoT; đối chiếu với câu 1 và 2.</span></span>
</a>
<a class="link-card" href="https://wokwi.com/projects/new/arduino-uno" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Wokwi — dự án Arduino UNO mới</span><span class="lc-sub">Dựng lại sketch khoá PIN của lab 14.5 (LED báo trạng thái), bấm Stop/Start để thấy bộ đếm RAM về 0. Chạy không cần đăng nhập.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A security researcher dumps the firmware of ONE of your 2,000 deployed smart plugs and finds the key that signs cloud commands. Which design keeps the other 1,999 plugs safe?|||Một nhà nghiên cứu bảo mật đổ firmware của MỘT trong 2.000 ổ cắm thông minh bạn đã bán và tìm thấy khoá ký lệnh từ cloud. Thiết kế nào giữ an toàn cho 1.999 ổ còn lại?",
            "options": [
              "One strong key, 32 random bytes, written into the firmware image of every plug|||Một khoá mạnh 32 byte ngẫu nhiên, ghi vào ảnh firmware của mọi ổ cắm",
              "One key, hidden by renaming the variable and removing debug symbols from the binary|||Một khoá chung, giấu bằng cách đổi tên biến và bỏ ký hiệu gỡ lỗi khỏi bản nhị phân",
              "A per-device key = HMAC(master key kept on the server, device ID), so each plug holds a different key|||Khoá riêng từng máy = HMAC(khoá gốc cất trên server, mã máy), nên mỗi ổ giữ một khoá khác nhau",
              "One key, but the plug refuses commands more often than once per minute|||Một khoá chung, nhưng ổ cắm từ chối lệnh nếu đến dày hơn một lần mỗi phút"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in the lesson 14.1 demo a fake command made with the shared key was accepted by device B, while a command signed with device A's own key was REFUSED by device B. Losing one plug then costs one plug, and the server can recompute any device key from its ID, so it stores nothing per device. Option A is the tempting one, but \"strong\" does not help when every copy of the key sits in a firmware anyone can read with a USB cable: strength protects against guessing, not against copying. B only hides the key from a casual glance, and D limits speed, not who can sign.|||C đúng: ở demo bài 14.1, lệnh giả làm bằng khoá chung được máy B CHẤP NHẬN, còn lệnh ký bằng khoá riêng của máy A bị máy B TỪ CHỐI. Mất một ổ chỉ mất một ổ, và server tự tính lại khoá của bất kỳ máy nào từ mã máy nên không phải lưu gì theo từng máy. Phương án A hấp dẫn nhất, nhưng khoá \"mạnh\" không cứu được khi mọi bản sao của nó nằm trong firmware mà ai cũng đọc được bằng một sợi cáp USB: độ mạnh chống đoán mò, không chống sao chép. B chỉ giấu khỏi cái nhìn lướt qua, còn D hạn chế tốc độ chứ không hạn chế ai được ký."
          },
          {
            "question": "A keypad lock gives 2 free tries, then waits 1 s, 2 s, 4 s … up to 60 s. The wrong-try counter is a plain variable in RAM. The PIN has 4 digits (lab 14.5 uses a 6-digit PIN, so its numbers are far larger; 4 digits here keeps the arithmetic easy). How can an attacker still finish in hours instead of days?|||Khoá bấm phím cho 2 lần thử miễn phí, rồi bắt chờ 1 s, 2 s, 4 s … tối đa 60 s. Bộ đếm lần sai là một biến thường nằm trong RAM. PIN có 4 chữ số (lab 14.5 dùng PIN 6 số nên con số lớn hơn nhiều; ở đây dùng 4 số cho dễ tính). Làm sao kẻ tấn công vẫn xong trong vài giờ thay vì vài ngày?",
            "options": [
              "Cut the power after every two wrong tries: the RAM counter returns to 0, so the lockout never starts|||Rút nguồn sau mỗi hai lần sai: bộ đếm trong RAM về 0 nên khoá tạm không bao giờ bắt đầu",
              "Read the PIN from the keypad with a faster scanner, since the lockout only slows the display|||Đọc PIN bằng bộ quét phím nhanh hơn, vì khoá tạm chỉ làm chậm màn hình",
              "Try the PINs in random order, because the lockout is longer for sequential guesses|||Thử PIN theo thứ tự ngẫu nhiên, vì khoá tạm dài hơn khi đoán tuần tự",
              "Wait for millis() to overflow after 49.7 days, which resets the lockout|||Chờ millis() tràn sau 49,7 ngày, việc đó xoá khoá tạm"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. In the example model (50 ms per try, 2 s to boot after each power cut) the RAM-counter lock falls from 6.9 days to about 2.9 hours, close to the 500 s of having no lock at all. The fix is to keep the counter in non-volatile memory (EEPROM / NVS) and update it BEFORE comparing the PIN, using a wear-friendly scheme. Option B is wrong because the delay is enforced by the firmware, not by the display. C is wrong because the order of guesses does not change the count of failures. D describes a timer wrap, which has nothing to do with the stored counter.|||A đúng. Trong mô hình ví dụ (50 ms mỗi lần thử, 2 s khởi động sau mỗi lần cắt nguồn), khoá tạm dùng bộ đếm RAM tụt từ 6,9 ngày xuống khoảng 2,9 giờ, gần với 500 s khi không có khoá nào. Cách sửa: giữ bộ đếm trong bộ nhớ không mất điện (EEPROM / NVS) và cập nhật NÓ TRƯỚC khi so PIN, có cách ghi tránh mòn ô nhớ. B sai vì độ trễ do firmware ép, không phải do màn hình. C sai vì thứ tự đoán không đổi số lần sai. D nói về đồng hồ tràn, không liên quan tới bộ đếm đã lưu."
          },
          {
            "question": "A battery sensor with no real-time clock boots and logs \"certificate verify failed: certificate is not yet valid\". The broker certificate is genuine and valid since 2026-10-01. What is the cause and the right fix?|||Một cảm biến chạy pin không có đồng hồ thời gian thực khởi động và ghi log \"certificate verify failed: certificate is not yet valid\". Chứng chỉ của broker là thật, có hiệu lực từ 01/10/2026. Nguyên nhân và cách sửa đúng là gì?",
            "options": [
              "The broker clock is wrong; restart the broker and wait one hour|||Đồng hồ của broker sai; khởi động lại broker và chờ một giờ",
              "The CA is unknown; add the broker certificate hash to the device so any date is accepted|||CA lạ; nạp mã băm chứng chỉ broker vào thiết bị để mọi ngày đều được chấp nhận",
              "TLS is too heavy for this chip; switch to plain MQTT on port 1883 for this device|||TLS quá nặng cho chip này; chuyển thiết bị này sang MQTT thường ở cổng 1883",
              "The device clock still reads 1970; sync the time (NTP) BEFORE opening the TLS connection and keep verification on|||Đồng hồ thiết bị còn ghi năm 1970; đồng bộ giờ (NTP) TRƯỚC khi mở kết nối TLS và vẫn giữ bật kiểm tra"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: the demo shows that with the clock at 0 (1970-01-01) a certificate valid from 2026-10-01 is \"not yet valid\", and after an NTP sync the same certificate is OK. The fix keeps the check, because a check that is switched off (setInsecure) lets a forged server in (lesson 14.2 demo 03, case 7). Option C is the tempting one since it makes the log message vanish, but it sends the password and values in readable form to anyone on the path. A blames the wrong side, and B would not change the date test.|||D đúng: demo cho thấy khi đồng hồ ở 0 (01/01/1970) thì chứng chỉ có hiệu lực từ 01/10/2026 là \"chưa tới hạn\", và sau khi đồng bộ NTP thì cùng chứng chỉ đó OK. Cách sửa giữ nguyên việc kiểm tra, vì tắt kiểm (setInsecure) sẽ cho máy chủ giả lọt vào (bài 14.2, demo 03, ca 7). Phương án C hấp dẫn nhất vì dòng log biến mất, nhưng nó gửi mật khẩu và số liệu dạng đọc được cho bất kỳ ai nằm trên đường truyền. A đổ lỗi nhầm phía, còn B không đổi được phép thử ngày tháng."
          },
          {
            "question": "Your fleet pins the whole server certificate. The certificate is renewed on schedule (for example every 60–90 days) with the SAME private key, and every device disconnects. Which pin would have survived this renewal AND a later key change?|||Đội thiết bị của bạn ghim cả chứng chỉ máy chủ. Chứng chỉ được gia hạn định kỳ (ví dụ mỗi 60–90 ngày) với CÙNG khoá riêng, và mọi thiết bị mất kết nối. Kiểu ghim nào sống sót qua lần gia hạn này VÀ cả lần đổi khoá sau đó?",
            "options": [
              "Pin the certificate hash and also pin the CA's name in plain text|||Ghim mã băm chứng chỉ và ghim thêm tên CA dạng chữ",
              "Pin the hash of the public key, and ship a second pin for a backup key generated in advance|||Ghim mã băm khoá công khai, và nạp thêm một ghim cho khoá dự phòng đã sinh sẵn",
              "Pin only the public key of the current certificate, with no backup|||Chỉ ghim khoá công khai của chứng chỉ hiện tại, không có dự phòng",
              "Do not pin; use setInsecure() so renewals never matter|||Không ghim; dùng setInsecure() để gia hạn không còn quan trọng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: in the lesson 14.2 pinning demo the whole-certificate pin fails at V2 (new serial, same key), the public-key pin survives V2 but fails at V3 (new key), and only \"key + backup key\" accepts V1, V2 and V3. Option C is the tempting one: it survives the renewal in the question, but the next key change disconnects the whole fleet. A still contains the certificate hash, so it breaks at V2; a CA name is not a secret. D removes the protection altogether.|||B đúng: ở demo ghim của bài 14.2, ghim cả chứng chỉ hỏng ngay ở V2 (số sê-ri mới, khoá cũ), ghim khoá công khai sống qua V2 nhưng hỏng ở V3 (khoá mới), và chỉ \"khoá + khoá dự phòng\" mới nhận cả V1, V2, V3. Phương án C hấp dẫn nhất: nó sống qua lần gia hạn trong đề, nhưng lần đổi khoá tiếp theo làm cả đội mất kết nối. A vẫn có mã băm chứng chỉ nên hỏng ở V2; tên CA không phải bí mật. D bỏ hẳn lớp bảo vệ."
          },
          {
            "question": "Secure Boot is on and the chip remembers secure_version = 3 in its eFuses. An attacker flashes the real, correctly signed v2 firmware (secure_version = 2) that had a known bug. What happens?|||Secure Boot (khởi động an toàn) đã bật và chip nhớ secure_version = 3 trong eFuse. Kẻ tấn công nạp lại bản firmware v2 thật, ký đúng (secure_version = 2) vốn có lỗi đã biết. Chuyện gì xảy ra?",
            "options": [
              "It is refused: the signature is valid, but the version is lower than the one the chip remembers (anti-rollback)|||Bị từ chối: chữ ký đúng, nhưng phiên bản thấp hơn bản chip đã nhớ (chống hạ cấp)",
              "It runs, because a valid signature is the only thing Secure Boot checks|||Nó chạy, vì chữ ký đúng là thứ duy nhất Secure Boot kiểm",
              "It is refused only if the attacker also changes one bit of the image|||Nó chỉ bị từ chối nếu kẻ tấn công còn đổi thêm một bit của ảnh",
              "It runs once, then the chip erases the eFuse to go back to version 2|||Nó chạy một lần, rồi chip xoá eFuse để quay về phiên bản 2"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: in demo \"ban v2 (sv=2), chu ky dung\" is refused for downgrade, while v4 with a good signature is accepted; case \"f\" of lesson 14.3 shows the same old image runs if anti-rollback is not enabled. B is the tempting one, because it is how a bare signature check behaves, which is exactly why anti-rollback exists. C mixes up the checks: a flipped bit fails the signature, a lower version fails the version rule. D is impossible, since an eFuse can only be burned from 0 to 1, never erased.|||A đúng: trong demo, \"ban v2 (sv=2), chu ky dung\" bị từ chối vì hạ cấp, còn v4 chữ ký tốt thì được nhận; ca \"f\" của bài 14.3 cho thấy chính ảnh cũ đó vẫn chạy nếu chưa bật anti-rollback. B hấp dẫn nhất, vì đó là cách một phép kiểm chữ ký trần hành xử, và cũng là lý do anti-rollback tồn tại. C lẫn hai phép kiểm: lật một bit làm hỏng chữ ký, còn phiên bản thấp vi phạm luật phiên bản. D bất khả: eFuse chỉ đốt được từ 0 lên 1, không xoá được."
          },
          {
            "question": "A product has flash encryption but NO secure boot. An attacker with a flash programmer flips one bit of the encrypted image. What do you expect on the next boot?|||Một sản phẩm có mã hoá flash nhưng KHÔNG có secure boot. Kẻ tấn công có đầu nạp flash lật một bit của ảnh đã mã hoá. Lần khởi động sau bạn kỳ vọng gì?",
            "options": [
              "The chip detects the change and refuses to start, because encryption includes a check value|||Chip phát hiện thay đổi và từ chối chạy, vì mã hoá đã gồm giá trị kiểm",
              "Nothing changes: the decrypted code is identical because AES ignores single-bit changes|||Không gì đổi: mã giải ra y hệt vì AES bỏ qua thay đổi một bit",
              "The whole firmware turns to garbage and the chip permanently locks itself|||Toàn bộ firmware thành rác và chip tự khoá vĩnh viễn",
              "One 16-byte block decrypts to garbage and the CPU receives it with no error, because encryption is not a signature|||Một khối 16 byte giải ra thành rác và CPU nhận nó mà không báo lỗi, vì mã hoá không phải chữ ký"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: the lesson 14.3 demo 04 flips one bit of the ciphertext and exactly 1 of 3 blocks becomes garbage while the others stay intact, with no error message. Detecting tampering is the job of a signature (secure boot). Option A is the tempting one, since people expect \"encrypted means protected\"; but XTS has no integrity check. (Chips such as the ESP32-S3 / C3 use XTS-AES; the original ESP32 uses a different AES mode with its own tweak, but it also has no integrity check. The quiz demo models XTS as a concept, not any one chip.) B is wrong because a changed ciphertext block does not decrypt to the same plaintext. C overstates the damage: only the affected block breaks, and nothing locks the chip.|||D đúng: demo 04 của bài 14.3 lật một bit của bản mã và đúng 1 trong 3 khối thành rác, các khối khác nguyên vẹn, không có thông báo lỗi. Phát hiện sửa đổi là việc của chữ ký (secure boot). Phương án A hấp dẫn nhất vì ai cũng nghĩ \"đã mã hoá là được bảo vệ\"; nhưng XTS không có kiểm toàn vẹn. (Chip như ESP32-S3 / C3 dùng XTS-AES; ESP32 gốc dùng chế độ khác với cơ chế tweak riêng, nhưng cũng không có kiểm toàn vẹn. Demo của bài chỉ mô hình XTS như một khái niệm, không phải đúng một con chip nào.) B sai vì khối bản mã đã đổi không giải ra cùng bản rõ. C nói quá: chỉ khối bị chạm hỏng, và không có gì khoá chip."
          },
          {
            "question": "Your dashboard shows device esp-0007 reporting reset reason BROWNOUT four times in a day, always right after the Wi-Fi radio starts transmitting on a worn battery. What is the best first move? (Voltage figures in the explanation are example values; for a real ESP32 read the datasheet / menuconfig brown-out levels.)|||Bảng điều khiển cho thấy thiết bị esp-0007 báo lý do reset BROWNOUT bốn lần trong ngày, luôn ngay sau khi sóng Wi-Fi bắt đầu phát trên một viên pin đã yếu. Việc đầu tiên tốt nhất là gì? (Các con số điện áp trong lời giải là ngưỡng ví dụ; ESP32 thật xem datasheet/menuconfig để biết các mức brown-out.)",
            "options": [
              "Turn off the brown-out detector in the firmware so the resets stop|||Tắt bộ phát hiện sụt áp trong firmware để hết reset",
              "Treat it as a power problem: add or enlarge a bulk capacitor next to the chip, check the battery and regulator, and lower transmit power meanwhile|||Coi đây là lỗi nguồn: thêm hoặc tăng tụ lọc gần chip, kiểm pin và ổn áp, và tạm giảm công suất phát",
              "Add a watchdog timer, because the chip is hanging|||Thêm watchdog timer, vì chip đang bị treo",
              "Reinstall the firmware over OTA, since a corrupted image causes brown-outs|||Nạp lại firmware qua OTA, vì ảnh bị hỏng gây ra brown-out"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: in the example model (3.00 V battery, 2.0 Ω internal resistance, 300 mA burst, 2.70 V example detector threshold; a real ESP32 lets you choose among several levels, see its datasheet) the supply dips to 2.400 V with no capacitor, 2.765 V with 470 µF for a 0.4 ms burst, but 2.466 V when the burst lasts 2 ms. So size the capacitor for the real burst and fix the source. Option A is the tempting one, because the resets vanish; but the chip then runs below the voltage it is guaranteed for and can corrupt flash writes. C is wrong: the reset reason says BROWNOUT, not WDT. D is wrong: a voltage dip is not a data fault.|||B đúng: trong mô hình ví dụ (pin 3,00 V, nội trở 2,0 Ω, cú phát 300 mA, ngưỡng ví dụ 2,70 V; ESP32 thật cho chọn nhiều mức, xem datasheet) nguồn tụt xuống 2,400 V khi không có tụ, 2,765 V với tụ 470 µF cho cú phát 0,4 ms, nhưng chỉ còn 2,466 V khi cú phát kéo dài 2 ms. Vậy phải chọn tụ theo cú phát thật và chữa gốc ở nguồn. Phương án A hấp dẫn nhất vì reset biến mất; nhưng khi đó chip chạy dưới mức điện áp được đảm bảo và có thể làm hỏng lệnh ghi flash. C sai: lý do reset là BROWNOUT chứ không phải WDT. D sai: sụt áp không phải lỗi dữ liệu."
          },
          {
            "question": "A device sends logs {\"dev\",\"boot\",\"seq\"}. It last sent boot=1, seq=57. After a reboot it sends boot=2, seq=0. The backend accepts a message only if seq is greater than the last seq. What goes wrong, and what is the fix?|||Một thiết bị gửi log {\"dev\",\"boot\",\"seq\"}. Lần cuối nó gửi boot=1, seq=57. Sau khi khởi động lại nó gửi boot=2, seq=0. Backend chỉ nhận tin khi seq lớn hơn seq cuối. Chuyện gì sai và cách sửa là gì?",
            "options": [
              "Nothing is wrong; the device should keep seq in RAM so it continues from 58|||Không sai gì; thiết bị nên giữ seq trong RAM để tiếp tục từ 58",
              "The backend should drop the seq check, because replay is impossible over TLS|||Backend nên bỏ kiểm seq, vì đã có TLS thì không thể phát lại",
              "Every legitimate message after the reboot is refused until seq passes 57; compare the pair (boot, seq) in order, with boot kept in non-volatile memory and raised at every start|||Mọi tin hợp lệ sau khi khởi động lại bị từ chối cho tới khi seq vượt 57; hãy so cặp (boot, seq) theo thứ tự, với boot lưu bộ nhớ không mất điện và tăng ở mỗi lần khởi động",
              "Use the device clock as seq, since time always grows|||Dùng đồng hồ thiết bị làm seq, vì thời gian luôn tăng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in the demo the seq-only rule refuses boot=2 seq=0 and boot=2 seq=1 (legitimate), while the pair rule accepts them and still refuses the replayed boot=1 seq=57. Option D is the tempting one, but a device without a reliable clock (see 14.2: it can read 1970) would break the order. A is wrong because RAM is lost at reboot, which is the very cause. B is wrong: TLS protects the channel, but a recorded old message can still be re-sent by a compromised client or a faulty gateway, so the backend must validate it.|||C đúng: trong demo, luật chỉ-seq từ chối boot=2 seq=0 và boot=2 seq=1 (hợp lệ), còn luật theo cặp thì nhận chúng và vẫn từ chối tin phát lại boot=1 seq=57. Phương án D hấp dẫn nhất, nhưng thiết bị không có đồng hồ tin cậy (bài 14.2: nó có thể đọc ra năm 1970) sẽ làm hỏng thứ tự. A sai vì RAM mất khi khởi động lại, chính là nguyên nhân. B sai: TLS bảo vệ đường truyền, nhưng tin cũ đã ghi lại vẫn có thể bị client bị chiếm hoặc cổng lỗi gửi lại, nên backend phải tự kiểm."
          }
        ]
      },
    },
  ],
};
